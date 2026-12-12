import argparse
import json
import os
import sqlite3
import time
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from execution_ledger import init_execution_db
from token_tracker import DEFAULT_DB_PATH

VALID_APPROVAL_STATUSES = {"PENDING_APPROVAL", "APPROVED", "REJECTED", "APPLIED"}
VALID_SCOPES = {"skill", "rule", "pipeline", "config", "dashboard", "other"}


def _to_iso(ts: Optional[float]) -> Optional[str]:
    if ts is None:
        return None
    return datetime.fromtimestamp(float(ts), tz=timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def _classify_failure(error_message: Optional[str], validation_status: Optional[str] = None) -> str:
    msg = (error_message or "").lower()
    if "context length" in msg or "token" in msg:
        return "context_limit"
    if "timeout" in msg or "timed out" in msg:
        return "timeout"
    if "connect" in msg or "ollama" in msg or "http" in msg:
        return "service_connectivity"
    if "cut-off" in msg or "overlap" in msg or "safe zone" in msg or "textcheck" in msg:
        return "qa_layout_gate"
    if "vulnerability" in msg or "security" in msg or "tampered" in msg:
        return "security_or_audit"
    if validation_status == "FAIL":
        return "validation_failure"
    if msg:
        return "runtime_error"
    return "unspecified_failure"


def init_recovery_db(db_path: Optional[str] = None, import_legacy: bool = True) -> str:
    path = init_execution_db(db_path, import_legacy=import_legacy)
    conn = sqlite3.connect(path)
    try:
        cur = conn.cursor()
        cur.execute("PRAGMA table_info(executions)")
        existing = {row[1] for row in cur.fetchall()}

        for col, ddl in [
            ("correction_instruction", "TEXT"),
            ("failure_category", "TEXT"),
            ("manual_intervention_required", "INTEGER NOT NULL DEFAULT 0"),
        ]:
            if col not in existing:
                cur.execute(f"ALTER TABLE executions ADD COLUMN {col} {ddl}")

        cur.execute("""
            CREATE TABLE IF NOT EXISTS improvement_proposals (
                id TEXT PRIMARY KEY,
                created_at REAL NOT NULL,
                updated_at REAL NOT NULL,
                target_scope TEXT NOT NULL,
                target_path TEXT,
                observation TEXT NOT NULL,
                evidence TEXT NOT NULL,
                proposed_change TEXT NOT NULL,
                approval_status TEXT NOT NULL DEFAULT 'PENDING_APPROVAL',
                approved_by TEXT,
                approved_at REAL,
                approved_action TEXT,
                measured_result TEXT,
                baseline_metric TEXT,
                post_metric TEXT,
                linked_execution_id TEXT
            )
        """)
        cur.execute("CREATE INDEX IF NOT EXISTS idx_imp_status ON improvement_proposals(approval_status)")
        cur.execute("CREATE INDEX IF NOT EXISTS idx_exec_parent ON executions(parent_execution_id)")
        conn.commit()
    finally:
        conn.close()
    return path


def record_retry_attempt(
    parent_execution_id: str,
    failure_reason: str,
    correction_instruction: str,
    status: str = "QUEUED",
    validation_status: str = "UNVERIFIED",
    duration_ms: Optional[float] = None,
    error_message: Optional[str] = None,
    model: Optional[str] = None,
    provider: Optional[str] = None,
    manual_intervention_required: bool = False,
    db_path: Optional[str] = None,
    import_legacy: bool = True,
) -> Dict[str, Any]:
    """Record a sequential retry attempt linked to parent_execution_id without auto-spawning hidden retries."""
    path = init_recovery_db(db_path, import_legacy=import_legacy)
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    try:
        cur = conn.cursor()
        cur.execute("SELECT * FROM executions WHERE execution_id = ?", (parent_execution_id,))
        parent = cur.fetchone()
        if not parent:
            raise ValueError(f"Parent execution not found: {parent_execution_id}")

        root_id = parent["parent_execution_id"] or parent["execution_id"]
        cur.execute(
            "SELECT MAX(attempt_number) FROM executions WHERE execution_id = ? OR parent_execution_id = ?",
            (root_id, root_id),
        )
        max_attempt = int(cur.fetchone()[0] or 1)
        next_attempt = max_attempt + 1
        retry_idx = next_attempt - 1

        now = time.time()
        new_eid = f"exec_{uuid.uuid4().hex[:12]}"
        norm_status = status.upper()
        fail_cat = _classify_failure(failure_reason, parent["validation_status"])

        # Preserve parent failure context if missing
        cur.execute(
            """
            UPDATE executions
            SET failure_category = COALESCE(failure_category, ?),
                error_message = COALESCE(error_message, ?),
                retry_count = MAX(retry_count, ?)
            WHERE execution_id = ?
            """,
            (fail_cat, failure_reason, retry_idx, parent_execution_id),
        )

        cur.execute(
            """
            INSERT INTO executions (
                execution_id, parent_execution_id, mission_name, user_command,
                agent_name, skill_name, model, provider, start_time, end_time, duration_ms,
                status, attempt_number, retry_count, prompt_tokens, completion_tokens,
                estimated_cost, error_message, output_location, validation_status,
                metadata, source_store, created_at, correction_instruction,
                failure_category, manual_intervention_required
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                new_eid,
                root_id,
                parent["mission_name"],
                parent["user_command"],
                parent["agent_name"],
                parent["skill_name"],
                model or parent["model"],
                provider or parent["provider"],
                now,
                now if norm_status in ("COMPLETED", "SUCCESS", "FAILED", "ERROR") else None,
                duration_ms,
                norm_status,
                next_attempt,
                retry_idx,
                None,
                None,
                None,
                error_message,
                parent["output_location"],
                validation_status.upper(),
                json.dumps({"parent_failure_reason": failure_reason, "retry_of": parent_execution_id}),
                "live",
                now,
                correction_instruction,
                _classify_failure(error_message, validation_status) if error_message else None,
                1 if manual_intervention_required else 0,
            ),
        )
        cur.execute(
            "INSERT INTO execution_events (execution_id, event_type, timestamp, actor, details) VALUES (?, ?, ?, ?, ?)",
            (
                new_eid,
                "RETRY_INITIATED",
                now,
                parent["agent_name"] or "system",
                json.dumps({
                    "parent_execution_id": parent_execution_id,
                    "attempt_number": next_attempt,
                    "failure_reason": failure_reason,
                    "correction_instruction": correction_instruction,
                }),
            ),
        )
        conn.commit()
        return {
            "execution_id": new_eid,
            "root_execution_id": root_id,
            "attempt_number": next_attempt,
            "retry_count": retry_idx,
            "status": norm_status,
            "validation_status": validation_status.upper(),
            "correction_instruction": correction_instruction,
        }
    finally:
        conn.close()


def propose_improvement(
    observation: str,
    evidence: str,
    proposed_change: str,
    target_scope: str = "pipeline",
    target_path: Optional[str] = None,
    baseline_metric: Optional[str] = None,
    linked_execution_id: Optional[str] = None,
    db_path: Optional[str] = None,
    import_legacy: bool = True,
) -> Dict[str, Any]:
    """Always lands in PENDING_APPROVAL. Agents must never silently approve/apply rule or skill edits."""
    if not observation.strip() or not evidence.strip() or not proposed_change.strip():
        raise ValueError("observation, evidence, and proposed_change are required")
    scope = target_scope if target_scope in VALID_SCOPES else "other"

    path = init_recovery_db(db_path, import_legacy=import_legacy)
    now = time.time()
    pid = f"imp_{uuid.uuid4().hex[:10]}"

    conn = sqlite3.connect(path)
    try:
        conn.execute(
            """
            INSERT INTO improvement_proposals (
                id, created_at, updated_at, target_scope, target_path,
                observation, evidence, proposed_change, approval_status,
                baseline_metric, linked_execution_id
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PENDING_APPROVAL', ?, ?)
            """,
            (
                pid,
                now,
                now,
                scope,
                target_path,
                observation.strip(),
                evidence.strip(),
                proposed_change.strip(),
                baseline_metric,
                linked_execution_id,
            ),
        )
        conn.commit()
    finally:
        conn.close()
    return get_proposal(pid, db_path=path) or {"id": pid, "approval_status": "PENDING_APPROVAL"}


def review_improvement(
    proposal_id: str,
    decision: str,
    approved_by: str,
    approved_action: Optional[str] = None,
    db_path: Optional[str] = None,
    import_legacy: bool = True,
) -> Dict[str, Any]:
    dec = decision.lower().strip()
    if dec not in ("approve", "reject"):
        raise ValueError("decision must be 'approve' or 'reject'")
    reviewer = (approved_by or "").strip()
    if not reviewer or reviewer.lower() in ("auto", "agent", "ai", "system"):
        raise ValueError("Human reviewer identifier required; automated self-approval is disallowed")

    path = init_recovery_db(db_path, import_legacy=import_legacy)
    now = time.time()
    new_status = "APPROVED" if dec == "approve" else "REJECTED"

    conn = sqlite3.connect(path)
    try:
        cur = conn.cursor()
        cur.execute("SELECT approval_status FROM improvement_proposals WHERE id = ?", (proposal_id,))
        row = cur.fetchone()
        if not row:
            raise ValueError(f"Proposal not found: {proposal_id}")
        cur.execute(
            """
            UPDATE improvement_proposals
            SET approval_status = ?, approved_by = ?, approved_at = ?, approved_action = ?, updated_at = ?
            WHERE id = ?
            """,
            (new_status, reviewer, now, approved_action, now, proposal_id),
        )
        conn.commit()
    finally:
        conn.close()
    return get_proposal(proposal_id, db_path=path) or {}


def record_improvement_result(
    proposal_id: str,
    measured_result: str,
    post_metric: Optional[str] = None,
    mark_applied: bool = True,
    db_path: Optional[str] = None,
    import_legacy: bool = True,
) -> Dict[str, Any]:
    if not measured_result.strip():
        raise ValueError("measured_result is required")
    path = init_recovery_db(db_path, import_legacy=import_legacy)
    now = time.time()
    conn = sqlite3.connect(path)
    try:
        cur = conn.cursor()
        cur.execute("SELECT approval_status FROM improvement_proposals WHERE id = ?", (proposal_id,))
        row = cur.fetchone()
        if not row:
            raise ValueError(f"Proposal not found: {proposal_id}")
        if mark_applied and row[0] not in ("APPROVED", "APPLIED"):
            raise ValueError("Cannot mark improvement APPLIED before human approval")
        next_status = "APPLIED" if mark_applied else row[0]
        cur.execute(
            """
            UPDATE improvement_proposals
            SET measured_result = ?, post_metric = COALESCE(?, post_metric), approval_status = ?, updated_at = ?
            WHERE id = ?
            """,
            (measured_result.strip(), post_metric, next_status, now, proposal_id),
        )
        conn.commit()
    finally:
        conn.close()
    return get_proposal(proposal_id, db_path=path) or {}


def get_proposal(proposal_id: str, db_path: Optional[str] = None) -> Optional[Dict[str, Any]]:
    path = init_recovery_db(db_path, import_legacy=False)
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    try:
        cur = conn.cursor()
        cur.execute("SELECT * FROM improvement_proposals WHERE id = ?", (proposal_id,))
        r = cur.fetchone()
        if not r:
            return None
        d = dict(r)
        d["created_at_iso"] = _to_iso(d["created_at"])
        d["updated_at_iso"] = _to_iso(d["updated_at"])
        d["approved_at_iso"] = _to_iso(d["approved_at"])
        return d
    finally:
        conn.close()


def get_recovery_intelligence(
    db_path: Optional[str] = None, import_legacy: bool = True
) -> Dict[str, Any]:
    path = init_recovery_db(db_path, import_legacy=import_legacy)
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    try:
        cur = conn.cursor()
        cur.execute("SELECT * FROM executions ORDER BY start_time DESC, attempt_number ASC")
        rows = [dict(r) for r in cur.fetchall()]

        categories: Dict[str, int] = {}
        skill_stats: Dict[str, Dict[str, Any]] = {}
        model_failures: Dict[str, Dict[str, Any]] = {}
        manual_tasks: List[Dict[str, Any]] = []
        chains_map: Dict[str, List[Dict[str, Any]]] = {}

        total_failures = 0

        for r in rows:
            st = (r.get("status") or "").upper()
            vs = (r.get("validation_status") or "").upper()
            is_fail = st in ("ERROR", "FAILED") or vs == "FAIL"
            retries = int(r.get("retry_count") or 0)
            needs_manual = bool(r.get("manual_intervention_required")) or (is_fail and retries >= 2)

            sk = r.get("skill_name") or "UNKNOWN"
            if sk not in skill_stats:
                skill_stats[sk] = {"skill": sk, "runs": 0, "failures": 0, "retries": 0}
            skill_stats[sk]["runs"] += 1
            skill_stats[sk]["retries"] += retries

            if is_fail:
                total_failures += 1
                skill_stats[sk]["failures"] += 1
                cat = r.get("failure_category") or _classify_failure(r.get("error_message"), vs)
                categories[cat] = categories.get(cat, 0) + 1

                mdl = r.get("model") or "Unattributed (model not logged)"
                if mdl not in model_failures:
                    model_failures[mdl] = {"model": mdl, "failures": 0, "categories": {}}
                model_failures[mdl]["failures"] += 1
                model_failures[mdl]["categories"][cat] = model_failures[mdl]["categories"].get(cat, 0) + 1

            if needs_manual:
                manual_tasks.append({
                    "execution_id": r["execution_id"],
                    "mission_name": r.get("mission_name") or r.get("user_command") or "Unnamed",
                    "skill_name": sk,
                    "status": st,
                    "validation_status": vs,
                    "retry_count": retries,
                    "error_message": r.get("error_message"),
                    "timestamp": _to_iso(r.get("start_time")),
                })

            root_id = r.get("parent_execution_id") or r["execution_id"]
            if r.get("parent_execution_id") or retries > 0 or int(r.get("attempt_number") or 1) > 1:
                chains_map.setdefault(root_id, []).append(r)

        # Include orphan roots if children appeared in chains_map
        rows_by_id = {r["execution_id"]: r for r in rows}
        for root_id in list(chains_map.keys()):
            if root_id in rows_by_id and not any(x["execution_id"] == root_id for x in chains_map[root_id]):
                chains_map[root_id].append(rows_by_id[root_id])

        retry_chains: List[Dict[str, Any]] = []
        completed_attempts_counts: List[int] = []

        for root_id, items in chains_map.items():
            ordered = sorted(items, key=lambda x: (int(x.get("attempt_number") or 1), float(x.get("start_time") or 0)))
            last = ordered[-1]
            final_st = (last.get("status") or "").upper()
            final_val = (last.get("validation_status") or "").upper()
            attempts_n = len(ordered)
            if final_st in ("SUCCESS", "COMPLETED") and final_val != "FAIL":
                completed_attempts_counts.append(attempts_n)

            retry_chains.append({
                "root_execution_id": root_id,
                "mission_name": ordered[0].get("mission_name") or ordered[0].get("user_command") or root_id,
                "skill_name": ordered[0].get("skill_name") or "UNKNOWN",
                "attempts_count": attempts_n,
                "final_status": final_st,
                "final_validation_status": final_val,
                "attempts": [
                    {
                        "execution_id": a["execution_id"],
                        "attempt_number": int(a.get("attempt_number") or 1),
                        "status": a.get("status"),
                        "validation_status": a.get("validation_status"),
                        "failure_reason": a.get("error_message"),
                        "correction_instruction": a.get("correction_instruction"),
                        "timestamp": _to_iso(a.get("start_time")),
                    }
                    for a in ordered
                ],
            })

        retry_chains.sort(key=lambda c: c["attempts"][-1].get("timestamp") or "", reverse=True)

        repeated_failure_skills = sorted(
            [s for s in skill_stats.values() if s["failures"] > 0 or s["retries"] > 0],
            key=lambda x: (x["failures"], x["retries"], x["runs"]),
            reverse=True,
        )

        # Load Improvement Proposals
        cur.execute("SELECT * FROM improvement_proposals ORDER BY created_at DESC")
        proposals = []
        for r in cur.fetchall():
            d = dict(r)
            d["created_at_iso"] = _to_iso(d["created_at"])
            d["updated_at_iso"] = _to_iso(d["updated_at"])
            d["approved_at_iso"] = _to_iso(d["approved_at"])
            proposals.append(d)

        return {
            "failure_analysis": {
                "total_failures_recorded": total_failures,
                "failure_categories": [
                    {"category": k, "count": v}
                    for k, v in sorted(categories.items(), key=lambda x: x[1], reverse=True)
                ],
                "repeated_failure_skills": repeated_failure_skills,
                "model_failures": sorted(model_failures.values(), key=lambda x: x["failures"], reverse=True),
                "avg_attempts_to_completion": (
                    round(sum(completed_attempts_counts) / len(completed_attempts_counts), 2)
                    if completed_attempts_counts
                    else None
                ),
                "manual_intervention_tasks": manual_tasks[:25],
                "causation_disclaimer": "Counts reflect recorded co-occurrences across execution logs; correlation does not establish model or skill causation without controlled comparison.",
            },
            "retry_chains": retry_chains[:50],
            "improvement_log": proposals,
        }
    finally:
        conn.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Jack Recovery & Improvement Intelligence Engine")
    parser.add_argument("--mode", choices=["read", "retry", "propose", "review", "measure"], default="read")
    parser.add_argument("--payload", type=str, default=None)
    parser.add_argument("--db", type=str, default=None)
    args = parser.parse_args()

    db = args.db or DEFAULT_DB_PATH
    if args.mode == "read":
        print(json.dumps(get_recovery_intelligence(db_path=db)))
    else:
        payload = json.loads(args.payload or "{}")
        if args.mode == "retry":
            print(json.dumps(record_retry_attempt(db_path=db, **payload)))
        elif args.mode == "propose":
            print(json.dumps(propose_improvement(db_path=db, **payload)))
        elif args.mode == "review":
            print(json.dumps(review_improvement(db_path=db, **payload)))
        elif args.mode == "measure":
            print(json.dumps(record_improvement_result(db_path=db, **payload)))
