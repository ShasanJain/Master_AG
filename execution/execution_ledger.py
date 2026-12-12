import json
import os
import sqlite3
import time
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from token_tracker import DEFAULT_DB_PATH, init_db as init_tokens_db

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
LEGACY_DASHBOARD_LOGS = os.path.join(BASE_DIR, "dashboard", "data", "mission_logs.json")
LEGACY_CANONICAL_LOGS = os.environ.get(
    "JACK_MISSION_LOGS_PATH", os.path.join(BASE_DIR, "data", "mission_logs.json")
)

VALID_LIFECYCLE_EVENTS = {
    "MISSION_CREATED",
    "AGENT_SELECTED",
    "SKILL_SELECTED",
    "EXECUTION_STARTED",
    "TOOL_INVOKED",
    "EXECUTION_COMPLETED",
    "EXECUTION_FAILED",
    "VALIDATION_STARTED",
    "VALIDATION_PASSED",
    "VALIDATION_FAILED",
    "RETRY_INITIATED",
    "RESULT_DELIVERED",
    "COMMAND_QUEUED",
}


def _parse_ts(val: Any) -> float:
    if val is None:
        return time.time()
    if isinstance(val, (int, float)):
        v = float(val)
        return v / 1000.0 if v > 1e12 else v
    if isinstance(val, str):
        try:
            s = val.strip()
            if s.endswith("Z"):
                s = s[:-1] + "+00:00"
            return datetime.fromisoformat(s).timestamp()
        except Exception:
            return time.time()
    return time.time()


def _to_iso(ts: Optional[float]) -> Optional[str]:
    if ts is None:
        return None
    return datetime.fromtimestamp(float(ts), tz=timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def init_execution_db(db_path: Optional[str] = None, import_legacy: bool = True) -> str:
    """Create executions & execution_events tables in tokens.db and idempotently import legacy JSON logs."""
    path = init_tokens_db(db_path)
    conn = sqlite3.connect(path)
    try:
        cur = conn.cursor()
        cur.execute("""
            CREATE TABLE IF NOT EXISTS executions (
                execution_id TEXT PRIMARY KEY,
                parent_execution_id TEXT,
                mission_name TEXT,
                user_command TEXT,
                agent_name TEXT,
                skill_name TEXT,
                model TEXT,
                provider TEXT,
                start_time REAL NOT NULL,
                end_time REAL,
                duration_ms REAL,
                status TEXT NOT NULL,
                attempt_number INTEGER NOT NULL DEFAULT 1,
                retry_count INTEGER NOT NULL DEFAULT 0,
                prompt_tokens INTEGER,
                completion_tokens INTEGER,
                estimated_cost REAL,
                error_message TEXT,
                output_location TEXT,
                validation_status TEXT NOT NULL DEFAULT 'UNVERIFIED',
                metadata TEXT,
                source_store TEXT NOT NULL DEFAULT 'live',
                created_at REAL NOT NULL
            )
        """)
        cur.execute("""
            CREATE TABLE IF NOT EXISTS execution_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                execution_id TEXT NOT NULL,
                event_type TEXT NOT NULL,
                timestamp REAL NOT NULL,
                actor TEXT,
                details TEXT,
                FOREIGN KEY (execution_id) REFERENCES executions(execution_id)
            )
        """)
        cur.execute("CREATE INDEX IF NOT EXISTS idx_exec_start ON executions(start_time)")
        cur.execute("CREATE INDEX IF NOT EXISTS idx_exec_status ON executions(status)")
        cur.execute("CREATE INDEX IF NOT EXISTS idx_exec_skill ON executions(skill_name)")
        cur.execute("CREATE INDEX IF NOT EXISTS idx_exec_agent ON executions(agent_name)")
        cur.execute("CREATE INDEX IF NOT EXISTS idx_exec_events_eid ON execution_events(execution_id)")

        if import_legacy:
            cur.execute("SELECT 1 FROM schema_migrations WHERE name = ?", ("v3_legacy_logs_imported",))
            if cur.fetchone() is None:
                _import_legacy_json_logs(cur, LEGACY_CANONICAL_LOGS, "legacy_canonical_json")
                _import_legacy_json_logs(cur, LEGACY_DASHBOARD_LOGS, "legacy_dashboard_json")
                cur.execute(
                    "INSERT INTO schema_migrations (name, applied_at) VALUES (?, ?)",
                    ("v3_legacy_logs_imported", time.time()),
                )

        conn.commit()
    finally:
        conn.close()
    return path


def _import_legacy_json_logs(cur: sqlite3.Cursor, json_path: str, source_tag: str) -> None:
    if not os.path.exists(json_path):
        return
    try:
        with open(json_path, "r", encoding="utf-8") as f:
            raw = json.load(f)
        if not isinstance(raw, list):
            return
    except Exception:
        return

    for idx, entry in enumerate(raw):
        if not isinstance(entry, dict):
            continue
        eid = str(entry.get("execution_id") or entry.get("id") or f"{source_tag}_{idx}")
        start_ts = _parse_ts(entry.get("start_time") or entry.get("timestamp"))
        raw_status = entry.get("status")
        status = str(raw_status).upper() if raw_status else "UNRECORDED"
        mission_name = entry.get("mission_name") or entry.get("mission") or entry.get("command")
        user_cmd = entry.get("user_command") or entry.get("command")
        agent_name = entry.get("agent_name") or entry.get("agent")
        skill_name = entry.get("skill_name") or entry.get("skill")
        details = entry.get("details")
        error_msg = entry.get("error_message")

        meta: Dict[str, Any] = {"imported_from": source_tag}
        if isinstance(details, str) and details.strip():
            try:
                parsed_det = json.loads(details)
                meta["legacy_details"] = parsed_det
                if not error_msg and isinstance(parsed_det, dict) and parsed_det.get("error"):
                    error_msg = str(parsed_det["error"])
            except Exception:
                meta["legacy_details"] = details
        elif isinstance(details, dict):
            meta["legacy_details"] = details

        cur.execute(
            """
            INSERT OR IGNORE INTO executions (
                execution_id, parent_execution_id, mission_name, user_command,
                agent_name, skill_name, model, provider, start_time, end_time, duration_ms,
                status, attempt_number, retry_count, prompt_tokens, completion_tokens,
                estimated_cost, error_message, output_location, validation_status,
                metadata, source_store, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                eid,
                entry.get("parent_execution_id"),
                mission_name,
                user_cmd,
                agent_name,
                skill_name,
                entry.get("model"),
                entry.get("provider"),
                start_ts,
                None,
                entry.get("duration_ms"),
                status,
                int(entry.get("attempt_number") or 1),
                int(entry.get("retry_count") or 0),
                entry.get("prompt_tokens"),
                entry.get("completion_tokens"),
                entry.get("estimated_cost"),
                error_msg,
                entry.get("output_location"),
                entry.get("validation_status") or "UNVERIFIED",
                json.dumps(meta),
                source_tag,
                time.time(),
            ),
        )


def create_execution(
    mission_name: Optional[str] = None,
    user_command: Optional[str] = None,
    agent_name: Optional[str] = None,
    skill_name: Optional[str] = None,
    model: Optional[str] = None,
    provider: Optional[str] = None,
    status: str = "QUEUED",
    parent_execution_id: Optional[str] = None,
    attempt_number: int = 1,
    retry_count: int = 0,
    validation_status: str = "UNVERIFIED",
    metadata: Optional[Dict[str, Any]] = None,
    execution_id: Optional[str] = None,
    db_path: Optional[str] = None,
    import_legacy: bool = True,
) -> Dict[str, Any]:
    path = init_execution_db(db_path, import_legacy=import_legacy)
    eid = execution_id or f"exec_{uuid.uuid4().hex[:12]}"
    now = time.time()
    norm_status = str(status or "QUEUED").upper()

    conn = sqlite3.connect(path)
    try:
        cur = conn.cursor()
        cur.execute(
            """
            INSERT INTO executions (
                execution_id, parent_execution_id, mission_name, user_command,
                agent_name, skill_name, model, provider, start_time, end_time, duration_ms,
                status, attempt_number, retry_count, prompt_tokens, completion_tokens,
                estimated_cost, error_message, output_location, validation_status,
                metadata, source_store, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                eid,
                parent_execution_id,
                mission_name,
                user_command,
                agent_name,
                skill_name,
                model,
                provider,
                now,
                None,
                None,
                norm_status,
                attempt_number,
                retry_count,
                None,
                None,
                None,
                None,
                None,
                validation_status,
                json.dumps(metadata) if metadata else None,
                "live",
                now,
            ),
        )
        cur.execute(
            "INSERT INTO execution_events (execution_id, event_type, timestamp, actor, details) VALUES (?, ?, ?, ?, ?)",
            (eid, "MISSION_CREATED", now, agent_name or "system", json.dumps({"status": norm_status})),
        )
        if norm_status == "QUEUED":
            cur.execute(
                "INSERT INTO execution_events (execution_id, event_type, timestamp, actor, details) VALUES (?, ?, ?, ?, ?)",
                (eid, "COMMAND_QUEUED", now, agent_name or "system", json.dumps({"command": user_command})),
            )
        conn.commit()
    finally:
        conn.close()

    return get_execution(eid, db_path=path) or {"execution_id": eid, "status": norm_status}


def record_event(
    execution_id: str,
    event_type: str,
    actor: Optional[str] = None,
    details: Optional[Dict[str, Any]] = None,
    db_path: Optional[str] = None,
    import_legacy: bool = True,
) -> None:
    path = init_execution_db(db_path, import_legacy=import_legacy)
    now = time.time()
    conn = sqlite3.connect(path)
    try:
        cur = conn.cursor()
        cur.execute(
            "INSERT INTO execution_events (execution_id, event_type, timestamp, actor, details) VALUES (?, ?, ?, ?, ?)",
            (execution_id, event_type, now, actor, json.dumps(details) if details else None),
        )
        conn.commit()
    finally:
        conn.close()


def update_execution(
    execution_id: str,
    status: Optional[str] = None,
    end_time: Optional[float] = None,
    duration_ms: Optional[float] = None,
    prompt_tokens: Optional[int] = None,
    completion_tokens: Optional[int] = None,
    model: Optional[str] = None,
    provider: Optional[str] = None,
    error_message: Optional[str] = None,
    output_location: Optional[str] = None,
    validation_status: Optional[str] = None,
    retry_count: Optional[int] = None,
    metadata: Optional[Dict[str, Any]] = None,
    event_type: Optional[str] = None,
    db_path: Optional[str] = None,
    import_legacy: bool = True,
) -> Optional[Dict[str, Any]]:
    path = init_execution_db(db_path, import_legacy=import_legacy)
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    try:
        cur = conn.cursor()
        cur.execute("SELECT * FROM executions WHERE execution_id = ?", (execution_id,))
        row = cur.fetchone()
        if not row:
            return None

        now = time.time()
        updates: List[str] = []
        params: List[Any] = []

        if status is not None:
            updates.append("status = ?")
            params.append(status.upper())
        if end_time is not None:
            updates.append("end_time = ?")
            params.append(end_time)
            if duration_ms is None:
                duration_ms = round((end_time - float(row["start_time"])) * 1000.0, 2)
        if duration_ms is not None:
            updates.append("duration_ms = ?")
            params.append(duration_ms)
        if prompt_tokens is not None:
            updates.append("prompt_tokens = ?")
            params.append(prompt_tokens)
        if completion_tokens is not None:
            updates.append("completion_tokens = ?")
            params.append(completion_tokens)
        if model is not None:
            updates.append("model = ?")
            params.append(model)
        if provider is not None:
            updates.append("provider = ?")
            params.append(provider)
        if error_message is not None:
            updates.append("error_message = ?")
            params.append(error_message)
        if output_location is not None:
            updates.append("output_location = ?")
            params.append(output_location)
        if validation_status is not None:
            updates.append("validation_status = ?")
            params.append(validation_status.upper())
        if retry_count is not None:
            updates.append("retry_count = ?")
            params.append(retry_count)
        if metadata is not None:
            existing_meta = {}
            if row["metadata"]:
                try:
                    existing_meta = json.loads(row["metadata"])
                except Exception:
                    existing_meta = {}
            existing_meta.update(metadata)
            updates.append("metadata = ?")
            params.append(json.dumps(existing_meta))

        if updates:
            params.append(execution_id)
            cur.execute(f"UPDATE executions SET {', '.join(updates)} WHERE execution_id = ?", params)

        if event_type:
            cur.execute(
                "INSERT INTO execution_events (execution_id, event_type, timestamp, actor, details) VALUES (?, ?, ?, ?, ?)",
                (
                    execution_id,
                    event_type,
                    now,
                    row["agent_name"] or "system",
                    json.dumps({"status": status, "validation_status": validation_status, "error": error_message}),
                ),
            )
        conn.commit()
    finally:
        conn.close()

    return get_execution(execution_id, db_path=path)


def _format_row(row: sqlite3.Row, events: Optional[List[Dict[str, Any]]] = None) -> Dict[str, Any]:
    d = dict(row)
    meta = None
    if d.get("metadata"):
        try:
            meta = json.loads(d["metadata"])
        except Exception:
            meta = d["metadata"]

    details_str = None
    if meta is not None:
        if isinstance(meta, dict) and "legacy_details" in meta:
            ld = meta["legacy_details"]
            details_str = json.dumps(ld, indent=2) if isinstance(ld, dict) else str(ld)
        else:
            details_str = json.dumps(meta, indent=2) if isinstance(meta, dict) else str(meta)

    return {
        "execution_id": d["execution_id"],
        "id": d["execution_id"],  # UI alias compatibility
        "parent_execution_id": d["parent_execution_id"],
        "mission_name": d["mission_name"],
        "mission": d["mission_name"] or d["user_command"] or "UNNAMED_MISSION",
        "user_command": d["user_command"],
        "agent_name": d["agent_name"],
        "agent": d["agent_name"] or "UNKNOWN",
        "skill_name": d["skill_name"],
        "skill": d["skill_name"] or "UNKNOWN",
        "model": d["model"],
        "provider": d["provider"],
        "start_time": d["start_time"],
        "end_time": d["end_time"],
        "timestamp": _to_iso(d["start_time"]),
        "duration_ms": d["duration_ms"],
        "status": d["status"],
        "attempt_number": d["attempt_number"],
        "retry_count": d["retry_count"],
        "prompt_tokens": d["prompt_tokens"],
        "completion_tokens": d["completion_tokens"],
        "estimated_cost": d["estimated_cost"],
        "error_message": d["error_message"],
        "output_location": d["output_location"],
        "validation_status": d["validation_status"],
        "metadata": meta,
        "details": details_str,
        "source_store": d["source_store"],
        "events": events if events is not None else [],
    }


def get_execution(execution_id: str, db_path: Optional[str] = None) -> Optional[Dict[str, Any]]:
    path = init_execution_db(db_path, import_legacy=False)
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    try:
        cur = conn.cursor()
        cur.execute("SELECT * FROM executions WHERE execution_id = ?", (execution_id,))
        row = cur.fetchone()
        if not row:
            return None
        cur.execute(
            "SELECT event_type, timestamp, actor, details FROM execution_events WHERE execution_id = ? ORDER BY id ASC",
            (execution_id,),
        )
        evs = []
        for ev in cur.fetchall():
            item = dict(ev)
            item["timestamp_iso"] = _to_iso(item["timestamp"])
            if item.get("details"):
                try:
                    item["details"] = json.loads(item["details"])
                except Exception:
                    pass
            evs.append(item)
        return _format_row(row, evs)
    finally:
        conn.close()


def _cutoff(range_key: str) -> Optional[float]:
    now = time.time()
    if range_key == "24h":
        return now - 24 * 3600
    if range_key == "7d":
        return now - 7 * 24 * 3600
    if range_key == "30d":
        return now - 30 * 24 * 3600
    return None


def query_executions(
    range_key: str = "all",
    status: Optional[str] = None,
    agent: Optional[str] = None,
    skill: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = 200,
    db_path: Optional[str] = None,
    import_legacy: bool = True,
) -> Dict[str, Any]:
    path = init_execution_db(db_path, import_legacy=import_legacy)
    clauses: List[str] = []
    params: List[Any] = []

    cutoff = _cutoff(range_key)
    if cutoff is not None:
        clauses.append("start_time >= ?")
        params.append(cutoff)
    if status and status.upper() != "ALL":
        clauses.append("UPPER(status) = ?")
        params.append(status.upper())
    if agent and agent.upper() != "ALL":
        clauses.append("agent_name = ?")
        params.append(agent)
    if skill and skill.upper() != "ALL":
        clauses.append("skill_name = ?")
        params.append(skill)
    if search:
        like = f"%{search.strip()}%"
        clauses.append(
            "(COALESCE(mission_name,'') LIKE ? OR COALESCE(user_command,'') LIKE ? "
            "OR COALESCE(agent_name,'') LIKE ? OR COALESCE(skill_name,'') LIKE ? "
            "OR COALESCE(model,'') LIKE ? OR COALESCE(error_message,'') LIKE ? OR execution_id LIKE ?)"
        )
        params.extend([like] * 7)

    where_sql = ("WHERE " + " AND ".join(clauses)) if clauses else ""
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    try:
        cur = conn.cursor()
        cur.execute(
            f"SELECT * FROM executions {where_sql} ORDER BY start_time DESC, created_at DESC LIMIT ?",
            (*params, limit),
        )
        rows = cur.fetchall()
        eids = [r["execution_id"] for r in rows]
        events_map: Dict[str, List[Dict[str, Any]]] = {eid: [] for eid in eids}
        if eids:
            placeholders = ",".join("?" * len(eids))
            cur.execute(
                f"SELECT execution_id, event_type, timestamp, actor, details FROM execution_events WHERE execution_id IN ({placeholders}) ORDER BY id ASC",
                eids,
            )
            for ev in cur.fetchall():
                item = {
                    "event_type": ev["event_type"],
                    "timestamp": ev["timestamp"],
                    "timestamp_iso": _to_iso(ev["timestamp"]),
                    "actor": ev["actor"],
                    "details": ev["details"],
                }
                if item["details"]:
                    try:
                        item["details"] = json.loads(item["details"])
                    except Exception:
                        pass
                events_map[ev["execution_id"]].append(item)

        records = [_format_row(r, events_map.get(r["execution_id"], [])) for r in rows]

        status_counts: Dict[str, int] = {}
        skill_counts: Dict[str, int] = {}
        agent_counts: Dict[str, int] = {}
        durations = []
        retries_total = 0

        for rec in records:
            st = rec["status"]
            status_counts[st] = status_counts.get(st, 0) + 1
            if rec.get("skill_name"):
                sk = str(rec["skill_name"])
                skill_counts[sk] = skill_counts.get(sk, 0) + 1
            if rec.get("agent_name"):
                ag = str(rec["agent_name"])
                agent_counts[ag] = agent_counts.get(ag, 0) + 1
            if isinstance(rec.get("duration_ms"), (int, float)):
                durations.append(float(rec["duration_ms"]))
            retries_total += int(rec.get("retry_count") or 0)

        success_count = status_counts.get("SUCCESS", 0) + status_counts.get("COMPLETED", 0)
        failed_count = status_counts.get("ERROR", 0) + status_counts.get("FAILED", 0)
        denom = success_count + failed_count

        return {
            "sources": ["tokens.db:executions"],
            "canonical_exists": True,
            "total": len(records),
            "status_counts": status_counts,
            "success_count": success_count,
            "failed_count": failed_count,
            "queued_count": status_counts.get("QUEUED", 0),
            "success_rate": round((success_count / denom) * 100, 1) if denom > 0 else None,
            "avg_duration_ms": round(sum(durations) / len(durations), 1) if durations else None,
            "total_retries": retries_total,
            "top_skills": [
                {"skill": k, "count": v}
                for k, v in sorted(skill_counts.items(), key=lambda x: x[1], reverse=True)[:10]
            ],
            "top_agents": [
                {"agent": k, "count": v}
                for k, v in sorted(agent_counts.items(), key=lambda x: x[1], reverse=True)[:10]
            ],
            "records": records,
        }
    finally:
        conn.close()
