import argparse
import json
import os
import sqlite3
import time
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DEFAULT_DB_PATH = os.environ.get("JACK_TOKENS_DB", os.path.join(BASE_DIR, "tokens.db"))
VALID_USAGE_SOURCES = {"reported", "estimated", "unavailable", "seeded_mock"}


def _get_db_path(db_path: Optional[str] = None) -> str:
    return os.path.abspath(db_path or DEFAULT_DB_PATH)


def init_db(db_path: Optional[str] = None) -> str:
    """Initialize tokens.db and run idempotent migrations without altering historical usage counts."""
    path = _get_db_path(db_path)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    conn = sqlite3.connect(path)
    try:
        cur = conn.cursor()
        cur.execute("""
            CREATE TABLE IF NOT EXISTS schema_migrations (
                name TEXT PRIMARY KEY,
                applied_at REAL NOT NULL
            )
        """)
        cur.execute("""
            CREATE TABLE IF NOT EXISTS token_usage (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                model TEXT NOT NULL,
                prompt_tokens INTEGER NOT NULL DEFAULT 0,
                completion_tokens INTEGER NOT NULL DEFAULT 0,
                total_tokens INTEGER,
                timestamp REAL NOT NULL,
                execution_id TEXT,
                mission_id TEXT,
                provider TEXT,
                usage_source TEXT NOT NULL DEFAULT 'reported',
                model_metadata TEXT
            )
        """)

        cur.execute("PRAGMA table_info(token_usage)")
        existing_cols = {row[1] for row in cur.fetchall()}

        add_cols = [
            ("total_tokens", "INTEGER"),
            ("execution_id", "TEXT"),
            ("mission_id", "TEXT"),
            ("provider", "TEXT"),
            ("usage_source", "TEXT NOT NULL DEFAULT 'reported'"),
            ("model_metadata", "TEXT"),
        ]
        for col_name, col_def in add_cols:
            if col_name not in existing_cols:
                cur.execute(f"ALTER TABLE token_usage ADD COLUMN {col_name} {col_def}")

        cur.execute("SELECT 1 FROM schema_migrations WHERE name = ?", ("v2_telemetry_columns",))
        migrated = cur.fetchone() is not None
        if not migrated:
            # Preserve pre-existing legacy rows cleanly while tagging the old synthetic seed batch
            # so live metrics exclude fabricated counts without deleting historical data.
            cur.execute("""
                UPDATE token_usage
                SET total_tokens = COALESCE(prompt_tokens, 0) + COALESCE(completion_tokens, 0)
                WHERE total_tokens IS NULL
            """)
            cur.execute("""
                UPDATE token_usage
                SET usage_source = 'seeded_mock'
                WHERE execution_id IS NULL
                  AND mission_id IS NULL
                  AND provider IS NULL
                  AND usage_source = 'reported'
                  AND timestamp < 1790000000
                  AND model IN ('claude-3-5', 'gemini-1.5-flash', 'gemini-1.5-pro', 'nomic-embed-text')
            """)
            cur.execute(
                "INSERT INTO schema_migrations (name, applied_at) VALUES (?, ?)",
                ("v2_telemetry_columns", time.time()),
            )

        cur.execute("""
            CREATE TABLE IF NOT EXISTS rate_cards (
                provider TEXT NOT NULL,
                model TEXT NOT NULL,
                input_per_1m_usd REAL NOT NULL,
                output_per_1m_usd REAL NOT NULL,
                source_note TEXT,
                updated_at REAL NOT NULL,
                PRIMARY KEY (provider, model)
            )
        """)
        cur.execute("CREATE INDEX IF NOT EXISTS idx_token_usage_ts ON token_usage(timestamp)")
        cur.execute("CREATE INDEX IF NOT EXISTS idx_token_usage_model ON token_usage(model)")
        cur.execute("CREATE INDEX IF NOT EXISTS idx_token_usage_mission ON token_usage(mission_id)")
        cur.execute("CREATE INDEX IF NOT EXISTS idx_token_usage_source ON token_usage(usage_source)")
        conn.commit()
    finally:
        conn.close()
    return path


def set_rate_card(
    provider: str,
    model: str,
    input_per_1m_usd: float,
    output_per_1m_usd: float,
    source_note: Optional[str] = None,
    db_path: Optional[str] = None,
) -> Dict[str, Any]:
    path = init_db(db_path)
    now = time.time()
    conn = sqlite3.connect(path)
    try:
        conn.execute(
            """
            INSERT OR REPLACE INTO rate_cards (provider, model, input_per_1m_usd, output_per_1m_usd, source_note, updated_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (provider.lower(), model, float(input_per_1m_usd), float(output_per_1m_usd), source_note, now),
        )
        conn.commit()
        return {
            "provider": provider.lower(),
            "model": model,
            "input_per_1m_usd": float(input_per_1m_usd),
            "output_per_1m_usd": float(output_per_1m_usd),
            "source_note": source_note,
        }
    finally:
        conn.close()


def _load_rate_cards(conn: sqlite3.Connection) -> Dict[tuple, Dict[str, Any]]:
    try:
        cur = conn.execute("SELECT provider, model, input_per_1m_usd, output_per_1m_usd, source_note FROM rate_cards")
        return {
            (str(r["provider"]).lower(), str(r["model"])): {
                "input_per_1m_usd": float(r["input_per_1m_usd"]),
                "output_per_1m_usd": float(r["output_per_1m_usd"]),
                "source_note": r["source_note"],
            }
            for r in cur.fetchall()
        }
    except sqlite3.OperationalError:
        return {}


def log_tokens(
    model: str,
    prompt_tokens: Optional[int] = None,
    completion_tokens: Optional[int] = None,
    total_tokens: Optional[int] = None,
    execution_id: Optional[str] = None,
    mission_id: Optional[str] = None,
    provider: Optional[str] = None,
    usage_source: str = "reported",
    model_metadata: Optional[Dict[str, Any]] = None,
    timestamp: Optional[float] = None,
    db_path: Optional[str] = None,
) -> int:
    """Record a single token ledger entry. Never auto-fabricates usage."""
    if usage_source not in VALID_USAGE_SOURCES:
        raise ValueError(f"Invalid usage_source: {usage_source}")

    path = init_db(db_path)

    # Preserve non-fabricated semantics when a provider omits token counts
    if prompt_tokens is None and completion_tokens is None and total_tokens is None:
        if usage_source == "reported":
            usage_source = "unavailable"
        pt = 0
        ct = 0
        tt = None
    else:
        pt = max(0, int(prompt_tokens or 0))
        ct = max(0, int(completion_tokens or 0))
        tt = max(0, int(total_tokens)) if total_tokens is not None else (pt + ct)

    ts = float(timestamp if timestamp is not None else time.time())
    meta_json = json.dumps(model_metadata) if model_metadata else None

    conn = sqlite3.connect(path)
    try:
        cur = conn.cursor()
        cur.execute(
            """
            INSERT INTO token_usage (
                model, prompt_tokens, completion_tokens, total_tokens,
                timestamp, execution_id, mission_id, provider, usage_source, model_metadata
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (model, pt, ct, tt, ts, execution_id, mission_id, provider, usage_source, meta_json),
        )
        row_id = cur.lastrowid
        conn.commit()
        return int(row_id or 0)
    finally:
        conn.close()


def _cutoff_for_range(range_key: str) -> Optional[float]:
    now = time.time()
    if range_key == "24h":
        return now - 24 * 3600
    if range_key == "7d":
        return now - 7 * 24 * 3600
    if range_key == "30d":
        return now - 30 * 24 * 3600
    return None


def _build_where(
    range_key: str = "all",
    model: Optional[str] = None,
    mission_id: Optional[str] = None,
    execution_id: Optional[str] = None,
    include_mock: bool = False,
) -> tuple[str, List[Any]]:
    clauses: List[str] = []
    params: List[Any] = []

    if not include_mock:
        clauses.append("usage_source != 'seeded_mock'")

    cutoff = _cutoff_for_range(range_key)
    if cutoff is not None:
        clauses.append("timestamp >= ?")
        params.append(cutoff)

    if model:
        clauses.append("model = ?")
        params.append(model)

    if mission_id:
        clauses.append("mission_id = ?")
        params.append(mission_id)

    if execution_id:
        clauses.append("execution_id = ?")
        params.append(execution_id)

    where_sql = ("WHERE " + " AND ".join(clauses)) if clauses else ""
    return where_sql, params


def get_recent_usage(
    days: Optional[int] = 7,
    model: Optional[str] = None,
    mission_id: Optional[str] = None,
    include_mock: bool = False,
    limit: int = 200,
    db_path: Optional[str] = None,
) -> List[Dict[str, Any]]:
    path = init_db(db_path)
    clauses: List[str] = []
    params: List[Any] = []

    if not include_mock:
        clauses.append("usage_source != 'seeded_mock'")
    if days is not None:
        clauses.append("timestamp >= ?")
        params.append(time.time() - days * 24 * 3600)
    if model:
        clauses.append("model = ?")
        params.append(model)
    if mission_id:
        clauses.append("mission_id = ?")
        params.append(mission_id)

    where_sql = ("WHERE " + " AND ".join(clauses)) if clauses else ""
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    try:
        cur = conn.cursor()
        cur.execute(
            f"""
            SELECT id, model, prompt_tokens, completion_tokens,
                   COALESCE(total_tokens, prompt_tokens + completion_tokens) AS total_tokens,
                   timestamp, execution_id, mission_id, provider, usage_source, model_metadata
            FROM token_usage
            {where_sql}
            ORDER BY timestamp DESC
            LIMIT ?
            """,
            (*params, limit),
        )
        rows = []
        for r in cur.fetchall():
            item = dict(r)
            if item.get("model_metadata"):
                try:
                    item["model_metadata"] = json.loads(item["model_metadata"])
                except Exception:
                    pass
            rows.append(item)
        return rows
    finally:
        conn.close()


def query_token_telemetry(
    range_key: str = "7d",
    model: Optional[str] = None,
    mission_id: Optional[str] = None,
    execution_id: Optional[str] = None,
    include_mock: bool = False,
    db_path: Optional[str] = None,
) -> Dict[str, Any]:
    """Return full aggregated token usage with strict distinction between reported, estimated, and unavailable records."""
    path = init_db(db_path)
    where_sql, params = _build_where(
        range_key=range_key,
        model=model,
        mission_id=mission_id,
        execution_id=execution_id,
        include_mock=include_mock,
    )

    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    try:
        cur = conn.cursor()

        cur.execute("SELECT COUNT(*) FROM token_usage WHERE usage_source = 'seeded_mock'")
        mock_excluded = int(cur.fetchone()[0] or 0)

        cur.execute(
            f"""
            SELECT
                COUNT(*) AS total_records,
                SUM(CASE WHEN usage_source = 'reported' THEN 1 ELSE 0 END) AS reported_records,
                SUM(CASE WHEN usage_source = 'estimated' THEN 1 ELSE 0 END) AS estimated_records,
                SUM(CASE WHEN usage_source = 'unavailable' THEN 1 ELSE 0 END) AS unavailable_records,
                COALESCE(SUM(CASE WHEN usage_source != 'unavailable' THEN prompt_tokens ELSE 0 END), 0) AS prompt_tokens,
                COALESCE(SUM(CASE WHEN usage_source != 'unavailable' THEN completion_tokens ELSE 0 END), 0) AS completion_tokens,
                COALESCE(SUM(CASE WHEN usage_source != 'unavailable' THEN COALESCE(total_tokens, prompt_tokens + completion_tokens) ELSE 0 END), 0) AS total_tokens,
                COALESCE(SUM(CASE WHEN usage_source = 'reported' THEN COALESCE(total_tokens, prompt_tokens + completion_tokens) ELSE 0 END), 0) AS reported_tokens,
                COALESCE(SUM(CASE WHEN usage_source = 'estimated' THEN COALESCE(total_tokens, prompt_tokens + completion_tokens) ELSE 0 END), 0) AS estimated_tokens
            FROM token_usage
            {where_sql}
            """,
            params,
        )
        s = dict(cur.fetchone() or {})
        summary = {
            "total_records": int(s.get("total_records") or 0),
            "reported_records": int(s.get("reported_records") or 0),
            "estimated_records": int(s.get("estimated_records") or 0),
            "unavailable_records": int(s.get("unavailable_records") or 0),
            "legacy_mock_records_excluded": mock_excluded if not include_mock else 0,
            "prompt_tokens": int(s.get("prompt_tokens") or 0),
            "completion_tokens": int(s.get("completion_tokens") or 0),
            "total_tokens": int(s.get("total_tokens") or 0),
            "reported_tokens": int(s.get("reported_tokens") or 0),
            "estimated_tokens": int(s.get("estimated_tokens") or 0),
        }

        cur.execute(
            f"""
            SELECT
                model,
                COALESCE(MAX(provider), 'unknown') AS provider,
                COUNT(*) AS executions,
                SUM(CASE WHEN usage_source = 'reported' THEN 1 ELSE 0 END) AS reported_records,
                SUM(CASE WHEN usage_source = 'estimated' THEN 1 ELSE 0 END) AS estimated_records,
                SUM(CASE WHEN usage_source = 'unavailable' THEN 1 ELSE 0 END) AS unavailable_records,
                COALESCE(SUM(CASE WHEN usage_source != 'unavailable' THEN prompt_tokens ELSE 0 END), 0) AS prompt_tokens,
                COALESCE(SUM(CASE WHEN usage_source != 'unavailable' THEN completion_tokens ELSE 0 END), 0) AS completion_tokens,
                COALESCE(SUM(CASE WHEN usage_source != 'unavailable' THEN COALESCE(total_tokens, prompt_tokens + completion_tokens) ELSE 0 END), 0) AS total_tokens,
                COALESCE(SUM(CASE WHEN usage_source = 'reported' THEN COALESCE(total_tokens, prompt_tokens + completion_tokens) ELSE 0 END), 0) AS reported_tokens,
                COALESCE(SUM(CASE WHEN usage_source = 'estimated' THEN COALESCE(total_tokens, prompt_tokens + completion_tokens) ELSE 0 END), 0) AS estimated_tokens
            FROM token_usage
            {where_sql}
            GROUP BY model
            ORDER BY total_tokens DESC, executions DESC
            """,
            params,
        )
        rate_map = _load_rate_cards(conn)
        by_model = []
        any_priced = False
        total_cost_usd = 0.0
        for row in cur.fetchall():
            d = dict(row)
            countable_execs = int(d["executions"] or 0) - int(d["unavailable_records"] or 0)
            d["avg_tokens_per_execution"] = (
                round(d["total_tokens"] / countable_execs, 1) if countable_execs > 0 else None
            )
            prov_key = str(d.get("provider") or "").lower()
            rc = rate_map.get((prov_key, d["model"]))
            if rc and countable_execs > 0:
                cost = (d["prompt_tokens"] / 1_000_000.0) * rc["input_per_1m_usd"] + (
                    d["completion_tokens"] / 1_000_000.0
                ) * rc["output_per_1m_usd"]
                d["cost_usd"] = round(cost, 6)
                any_priced = True
                total_cost_usd += cost
            else:
                d["cost_usd"] = None
            by_model.append(d)

        cur.execute(
            f"""
            SELECT
                prompt_tokens, completion_tokens,
                COALESCE(total_tokens, prompt_tokens + completion_tokens) AS total_tokens,
                timestamp, usage_source
            FROM token_usage
            {where_sql}
            ORDER BY timestamp ASC
            """,
            params,
        )
        daily_map: Dict[str, Dict[str, Any]] = {}
        monthly_map: Dict[str, Dict[str, Any]] = {}

        for row in cur.fetchall():
            dt = datetime.fromtimestamp(float(row["timestamp"]), tz=timezone.utc)
            day_key = dt.strftime("%Y-%m-%d")
            month_key = dt.strftime("%Y-%m")
            src = row["usage_source"]
            is_unavail = src == "unavailable"
            pt = 0 if is_unavail else int(row["prompt_tokens"] or 0)
            ct = 0 if is_unavail else int(row["completion_tokens"] or 0)
            tt = 0 if is_unavail else int(row["total_tokens"] or 0)

            for bucket_map, bkey in ((daily_map, day_key), (monthly_map, month_key)):
                if bkey not in bucket_map:
                    bucket_map[bkey] = {
                        "period": bkey,
                        "executions": 0,
                        "prompt_tokens": 0,
                        "completion_tokens": 0,
                        "total_tokens": 0,
                        "reported_tokens": 0,
                        "estimated_tokens": 0,
                        "unavailable_records": 0,
                    }
                b = bucket_map[bkey]
                b["executions"] += 1
                b["prompt_tokens"] += pt
                b["completion_tokens"] += ct
                b["total_tokens"] += tt
                if src == "reported":
                    b["reported_tokens"] += tt
                elif src == "estimated":
                    b["estimated_tokens"] += tt
                elif src == "unavailable":
                    b["unavailable_records"] += 1

        recent_days = None if range_key == "all" else (1 if range_key == "24h" else (30 if range_key == "30d" else 7))
        recent = get_recent_usage(
            days=recent_days,
            model=model,
            mission_id=mission_id,
            include_mock=include_mock,
            limit=50,
            db_path=path,
        )

        # Backwards-compatible summary buckets for existing /api/tokens consumers
        today_telemetry = query_today_models(path, include_mock=include_mock)

        return {
            "range": range_key,
            "filters": {"model": model, "mission_id": mission_id, "execution_id": execution_id},
            "summary": summary,
            "by_model": by_model,
            "daily": [daily_map[k] for k in sorted(daily_map.keys())],
            "monthly": [monthly_map[k] for k in sorted(monthly_map.keys())],
            "recent": recent,
            "today_models": today_telemetry,
            "cost_tracking": {
                "available": len(rate_map) > 0 and any_priced,
                "configured_rate_cards": len(rate_map),
                "total_cost_usd": round(total_cost_usd, 6) if any_priced else None,
                "reason": (
                    f"{len(rate_map)} provider rate card(s) configured"
                    if len(rate_map) > 0
                    else "Provider billing rate cards not configured; dollar cost is not invented from token counts."
                ),
            },
        }
    finally:
        conn.close()


def query_today_models(db_path: Optional[str] = None, include_mock: bool = False) -> List[Dict[str, Any]]:
    path = init_db(db_path)
    cutoff = time.time() - 24 * 3600
    clauses = ["timestamp >= ?", "usage_source != 'unavailable'"]
    if not include_mock:
        clauses.append("usage_source != 'seeded_mock'")
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    try:
        cur = conn.cursor()
        cur.execute(
            f"""
            SELECT model,
                   COALESCE(SUM(prompt_tokens), 0) AS prompt_tokens,
                   COALESCE(SUM(completion_tokens), 0) AS completion_tokens
            FROM token_usage
            WHERE {' AND '.join(clauses)}
            GROUP BY model
            ORDER BY (SUM(prompt_tokens) + SUM(completion_tokens)) DESC
            """,
            (cutoff,),
        )
        return [dict(r) for r in cur.fetchall()]
    finally:
        conn.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Jack Canonical Token Tracker")
    parser.add_argument("--json", action="store_true", help="Output legacy TokenWidget JSON")
    parser.add_argument("--telemetry", action="store_true", help="Output full structured telemetry JSON")
    parser.add_argument("--range", default="7d", choices=["24h", "7d", "30d", "all"])
    parser.add_argument("--model", default=None)
    parser.add_argument("--mission", default=None)
    parser.add_argument("--include-mock", action="store_true")
    parser.add_argument("--set-rate", nargs=4, metavar=("PROVIDER", "MODEL", "IN_PER_1M", "OUT_PER_1M"))
    parser.add_argument("--db", default=None)
    args = parser.parse_args()

    db = init_db(args.db)

    if args.set_rate:
        prov, mod, in_rate, out_rate = args.set_rate
        print(json.dumps(set_rate_card(prov, mod, float(in_rate), float(out_rate), source_note="cli", db_path=db)))
    elif args.telemetry:
        print(
            json.dumps(
                query_token_telemetry(
                    range_key=args.range,
                    model=args.model,
                    mission_id=args.mission,
                    include_mock=args.include_mock,
                    db_path=db,
                )
            )
        )
    elif args.json:
        tel = query_token_telemetry(range_key="7d", include_mock=args.include_mock, db_path=db)
        total_models = [
            {
                "model": m["model"],
                "prompt_tokens": m["prompt_tokens"],
                "completion_tokens": m["completion_tokens"],
            }
            for m in tel["by_model"]
        ]
        result = {
            "today": tel["today_models"],
            "total": total_models,
            "history": [d["total_tokens"] for d in tel["daily"]],
            "summary": tel["summary"],
        }
        print(json.dumps(result))
    else:
        tel = query_token_telemetry(range_key="all", include_mock=args.include_mock, db_path=db)
        s = tel["summary"]
        print(
            f"tokens.db ready ({db}). Live records: {s['total_records']}, "
            f"Legacy seeded_mock excluded: {s['legacy_mock_records_excluded']}"
        )
