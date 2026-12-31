"""SQLite persistence layer for AEO-Pulse audits & historical score deltas."""

from __future__ import annotations

from contextlib import closing
import json
import os
import sqlite3
from typing import Any

DEFAULT_DB_PATH = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "data", "aeo_pulse.db")
)


def _connect(db_path: str = DEFAULT_DB_PATH) -> sqlite3.Connection:
    os.makedirs(os.path.dirname(db_path), exist_ok=True)
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    return conn


def init_db(db_path: str = DEFAULT_DB_PATH) -> None:
    with closing(_connect(db_path)) as conn:
        with conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS audits (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    url TEXT NOT NULL,
                    audited_at TEXT NOT NULL,
                    overall_score INTEGER NOT NULL,
                    grade TEXT NOT NULL,
                    extractability INTEGER NOT NULL,
                    citation_worthiness INTEGER NOT NULL,
                    structured_data INTEGER NOT NULL,
                    ai_accessibility INTEGER NOT NULL,
                    technical_seo INTEGER NOT NULL,
                    llms_valid INTEGER NOT NULL,
                    csr_risk INTEGER NOT NULL,
                    report_json TEXT NOT NULL
                )
                """
            )
            conn.execute("CREATE INDEX IF NOT EXISTS idx_audits_url ON audits(url)")


def save_audit(report: dict[str, Any], db_path: str = DEFAULT_DB_PATH) -> dict[str, Any]:
    init_db(db_path)
    layers = report["layer_scores"]
    with closing(_connect(db_path)) as conn:
        with conn:
            prev = conn.execute(
                "SELECT overall_score FROM audits WHERE url = ? ORDER BY id DESC LIMIT 1",
                (report["url"],),
            ).fetchone()
            prev_score = int(prev["overall_score"]) if prev else None
            cur = conn.execute(
                """
                INSERT INTO audits (
                    url, audited_at, overall_score, grade,
                    extractability, citation_worthiness, structured_data,
                    ai_accessibility, technical_seo, llms_valid, csr_risk, report_json
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    report["url"],
                    report["audited_at"],
                    int(report["overall_score"]),
                    report["grade"],
                    int(layers["extractability"]),
                    int(layers["citation_worthiness"]),
                    int(layers["structured_data"]),
                    int(layers["ai_accessibility"]),
                    int(layers["technical_seo"]),
                    1 if report["ai_accessibility"]["llms_txt"].get("valid") else 0,
                    1 if report.get("csr_shell_risk") else 0,
                    json.dumps(report),
                ),
            )
            audit_id = cur.lastrowid

    return {
        "audit_id": audit_id,
        "previous_score": prev_score,
        "score_delta": (int(report["overall_score"]) - prev_score) if prev_score is not None else None,
    }


def list_audits(limit: int = 30, db_path: str = DEFAULT_DB_PATH) -> list[dict[str, Any]]:
    init_db(db_path)
    with closing(_connect(db_path)) as conn:
        rows = conn.execute(
            """
            SELECT id, url, audited_at, overall_score, grade,
                   extractability, citation_worthiness, structured_data,
                   ai_accessibility, technical_seo, llms_valid, csr_risk
            FROM audits
            ORDER BY id DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()
    return [dict(r) for r in rows]


def get_audit(audit_id: int, db_path: str = DEFAULT_DB_PATH) -> dict[str, Any] | None:
    init_db(db_path)
    with closing(_connect(db_path)) as conn:
        row = conn.execute("SELECT id, report_json FROM audits WHERE id = ?", (audit_id,)).fetchone()
    if not row:
        return None
    report = json.loads(row["report_json"])
    report["audit_id"] = row["id"]
    return report


def delete_audit(audit_id: int, db_path: str = DEFAULT_DB_PATH) -> bool:
    init_db(db_path)
    with closing(_connect(db_path)) as conn:
        with conn:
            cur = conn.execute("DELETE FROM audits WHERE id = ?", (audit_id,))
            return cur.rowcount > 0
