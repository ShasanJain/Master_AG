import argparse
import json
import os
import sqlite3
import time
from typing import Any, Dict, List, Optional

from execution_ledger import init_execution_db, update_execution
from token_tracker import DEFAULT_DB_PATH


def init_qa_db(db_path: Optional[str] = None) -> str:
    path = init_execution_db(db_path, import_legacy=False)
    conn = sqlite3.connect(path)
    try:
        cur = conn.cursor()
        cur.execute("""
            CREATE TABLE IF NOT EXISTS qa_reviews (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                piece TEXT NOT NULL,
                execution_id TEXT,
                reviewed_at TEXT NOT NULL,
                reviewed_epoch REAL NOT NULL,
                overall_pass INTEGER NOT NULL,
                overall_result TEXT NOT NULL,
                cut_pass INTEGER,
                text_pass INTEGER,
                flat_frames_pass INTEGER,
                dead_beats_status TEXT,
                safe_zone_warnings INTEGER NOT NULL DEFAULT 0,
                cut_off_count INTEGER NOT NULL DEFAULT 0,
                overlap_count INTEGER NOT NULL DEFAULT 0,
                lufs_integrated REAL,
                true_peak_dbfs REAL,
                silence_before_payoff_s REAL,
                ms_per_frame REAL,
                export_duration_s REAL,
                failure_reasons TEXT,
                report_json TEXT NOT NULL,
                UNIQUE(piece, reviewed_at)
            )
        """)
        cur.execute("CREATE INDEX IF NOT EXISTS idx_qa_piece ON qa_reviews(piece)")
        cur.execute("CREATE INDEX IF NOT EXISTS idx_qa_epoch ON qa_reviews(reviewed_epoch)")
        conn.commit()
    finally:
        conn.close()
    return path


def _extract_failures(report: Dict[str, Any]) -> List[str]:
    reasons: List[str] = []
    checks = report.get("checks", {})
    if checks.get("cuts", {}).get("pass") is False:
        reasons.append("cut_timing_off_grid")
    text = checks.get("text", {})
    if text.get("cut_off_count", 0) > 0:
        reasons.append("text_cut_off")
    if text.get("overlap_count", 0) > 0:
        reasons.append("text_overlap")
    if text.get("safe_zone_warning_count", 0) > 0:
        reasons.append("safe_zone_warning")
    if checks.get("flat_frames", {}).get("pass") is False:
        reasons.append("flat_frames")
    if checks.get("dead_beats", {}).get("status") == "WARN":
        reasons.append("dead_beats_warning")
    if checks.get("story_arc", {}).get("pass") is False:
        reasons.append("story_arc_failed")
    if checks.get("anchor", {}).get("pass") is False:
        reasons.append("anchor_drift")
    if checks.get("format", {}).get("pass") is False:
        reasons.append("format_check_failed")
    return reasons


def ingest_report(
    report: Dict[str, Any],
    execution_id: Optional[str] = None,
    db_path: Optional[str] = None,
) -> Dict[str, Any]:
    path = init_qa_db(db_path)
    piece = str(report.get("piece") or "unknown")
    reviewed_at = str(report.get("reviewed_at") or time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()))
    overall_pass = bool(report.get("overall_pass"))
    overall_result = "PASS" if overall_pass else "FAIL"

    checks = report.get("checks", {})
    cuts = checks.get("cuts", {})
    text = checks.get("text", {})
    flat = checks.get("flat_frames", {})
    dead = checks.get("dead_beats", {})
    sound = checks.get("sound", {})
    perf = report.get("render_performance") or {}
    reasons = _extract_failures(report)

    eid = execution_id or report.get("execution_id")
    now = time.time()

    conn = sqlite3.connect(path)
    try:
        cur = conn.cursor()
        cur.execute(
            """
            INSERT OR IGNORE INTO qa_reviews (
                piece, execution_id, reviewed_at, reviewed_epoch, overall_pass, overall_result,
                cut_pass, text_pass, flat_frames_pass, dead_beats_status,
                safe_zone_warnings, cut_off_count, overlap_count,
                lufs_integrated, true_peak_dbfs, silence_before_payoff_s,
                ms_per_frame, export_duration_s, failure_reasons, report_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                piece,
                eid,
                reviewed_at,
                now,
                1 if overall_pass else 0,
                overall_result,
                1 if cuts.get("pass") else (0 if cuts.get("pass") is False else None),
                1 if text.get("pass") else (0 if text.get("pass") is False else None),
                1 if flat.get("pass") else (0 if flat.get("pass") is False else None),
                dead.get("status"),
                int(text.get("safe_zone_warning_count") or 0),
                int(text.get("cut_off_count") or 0),
                int(text.get("overlap_count") or 0),
                sound.get("lufs_integrated"),
                sound.get("true_peak_dbfs"),
                sound.get("silence_before_payoff_s"),
                perf.get("ms_per_frame"),
                perf.get("export_duration_s"),
                json.dumps(reasons),
                json.dumps(report),
            ),
        )
        conn.commit()
    finally:
        conn.close()

    if eid:
        update_execution(
            eid,
            validation_status="PASS" if overall_pass else "FAIL",
            output_location=f"pieces/{piece}/renders/final.mp4",
            event_type="VALIDATION_PASSED" if overall_pass else "VALIDATION_FAILED",
            error_message=None if overall_pass else f"QA checks failed: {', '.join(reasons) or 'see report.json'}",
            db_path=path,
            import_legacy=False,
        )

    return {"ok": True, "piece": piece, "overall_result": overall_result, "execution_id": eid, "reasons": reasons}


def query_qa_history(limit: int = 100, db_path: Optional[str] = None) -> Dict[str, Any]:
    path = init_qa_db(db_path)
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    try:
        cur = conn.cursor()
        cur.execute("SELECT * FROM qa_reviews ORDER BY reviewed_epoch DESC, id DESC LIMIT ?", (limit,))
        rows = []
        failure_freq: Dict[str, int] = {}
        passed = 0
        failed = 0

        for r in cur.fetchall():
            d = dict(r)
            if d["overall_pass"] == 1:
                passed += 1
            else:
                failed += 1
            reasons = []
            if d.get("failure_reasons"):
                try:
                    reasons = json.loads(d["failure_reasons"])
                except Exception:
                    reasons = []
            for reason in reasons:
                failure_freq[reason] = failure_freq.get(reason, 0) + 1
            report_parsed = None
            if d.get("report_json"):
                try:
                    report_parsed = json.loads(d["report_json"])
                except Exception:
                    report_parsed = None
            rows.append({
                "id": d["id"],
                "piece": d["piece"],
                "execution_id": d["execution_id"],
                "reviewed_at": d["reviewed_at"],
                "overall_pass": bool(d["overall_pass"]),
                "overall_result": d["overall_result"],
                "cut_pass": bool(d["cut_pass"]) if d["cut_pass"] is not None else None,
                "text_pass": bool(d["text_pass"]) if d["text_pass"] is not None else None,
                "flat_frames_pass": bool(d["flat_frames_pass"]) if d["flat_frames_pass"] is not None else None,
                "dead_beats_status": d["dead_beats_status"],
                "safe_zone_warnings": d["safe_zone_warnings"],
                "cut_off_count": d["cut_off_count"],
                "overlap_count": d["overlap_count"],
                "lufs_integrated": d["lufs_integrated"],
                "true_peak_dbfs": d["true_peak_dbfs"],
                "silence_before_payoff_s": d["silence_before_payoff_s"],
                "ms_per_frame": d["ms_per_frame"],
                "export_duration_s": d["export_duration_s"],
                "failure_reasons": reasons,
                "report": report_parsed,
            })

        return {
            "total_reviews": len(rows),
            "passed_reviews": passed,
            "failed_reviews": failed,
            "failure_frequencies": [
                {"reason": k, "count": v}
                for k, v in sorted(failure_freq.items(), key=lambda x: x[1], reverse=True)
            ],
            "history": rows,
        }
    finally:
        conn.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Ingest structured animate QA report into tokens.db")
    parser.add_argument("--report", required=True, help="Path to review/report.json")
    parser.add_argument("--execution-id", default=None)
    parser.add_argument("--db", default=None)
    args = parser.parse_args()

    with open(args.report, "r", encoding="utf-8") as f:
        rep = json.load(f)

    out = ingest_report(rep, execution_id=args.execution_id, db_path=args.db or DEFAULT_DB_PATH)
    print(json.dumps(out))
