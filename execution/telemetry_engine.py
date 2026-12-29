import argparse
import importlib.util
import json
import os
import shutil
import sqlite3
import subprocess
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

from execution_ledger import init_execution_db, query_executions
from qa_ingest import ingest_report, query_qa_history
from system_metrics import collect_system_metrics
from token_tracker import DEFAULT_DB_PATH as DEFAULT_TOKENS_DB, query_token_telemetry

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))


def _env_path(key: str, default_rel: str) -> str:
    return os.path.abspath(os.environ.get(key) or os.path.join(BASE_DIR, default_rel))


def _load_dotenv_file(path: str) -> Dict[str, str]:
    vals: Dict[str, str] = {}
    if not os.path.exists(path):
        return vals
    try:
        with open(path, "r", encoding="utf-8") as f:
            for line in f:
                s = line.strip()
                if not s or s.startswith("#") or "=" not in s:
                    continue
                k, v = s.split("=", 1)
                vals[k.strip()] = v.strip()
    except Exception:
        pass
    return vals


def _parse_iso_or_epoch(val: Any) -> Optional[float]:
    if val is None:
        return None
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
            return None
    return None


def _cutoff(range_key: str) -> Optional[float]:
    now = time.time()
    if range_key == "24h":
        return now - 24 * 3600
    if range_key == "7d":
        return now - 7 * 24 * 3600
    if range_key == "30d":
        return now - 30 * 24 * 3600
    return None


def _read_execution_records(range_key: str = "all") -> Dict[str, Any]:
    """Read canonical execution records from tokens.db:executions."""
    return query_executions(range_key=range_key, limit=100, db_path=DEFAULT_TOKENS_DB)


def get_quality_telemetry() -> Dict[str, Any]:
    """Scan pieces/*/ for structured QA reports and merge with historical qa_reviews trends."""
    pieces_dir = Path(_env_path("JACK_PIECES_DIR", "pieces"))
    if not pieces_dir.exists():
        return {
            "pieces": [],
            "history": [],
            "failure_frequencies": [],
            "summary": {"total_pieces": 0, "structured_reports": 0, "rendered_videos": 0, "passed_reviews": 0, "failed_reviews": 0, "total_historical_reviews": 0},
        }

    items: List[Dict[str, Any]] = []
    structured_count = 0
    rendered_count = 0
    passed_count = 0
    failed_count = 0

    for entry in sorted(pieces_dir.iterdir()):
        if not entry.is_dir():
            continue
        piece_json = entry / "piece.json"
        final_mp4 = entry / "renders" / "final.mp4"
        export_meta_json = entry / "renders" / "export-meta.json"
        review_dir = entry / "review"
        report_json = review_dir / "report.json"
        textcheck_json = review_dir / "textcheck.json"

        piece_meta: Dict[str, Any] = {}
        if piece_json.exists():
            try:
                piece_meta = json.loads(piece_json.read_text(encoding="utf-8"))
            except Exception:
                pass

        review_images = (
            sorted([p.name for p in review_dir.glob("*.jpg")]) if review_dir.exists() else []
        )
        has_render = final_mp4.exists()
        if has_render:
            rendered_count += 1

        report_data: Optional[Dict[str, Any]] = None
        if report_json.exists():
            try:
                report_data = json.loads(report_json.read_text(encoding="utf-8"))
                structured_count += 1
                if report_data.get("overall_pass") is True:
                    passed_count += 1
                elif report_data.get("overall_pass") is False:
                    failed_count += 1
                # Idempotently index on-disk report into qa_reviews history if not yet persisted
                ingest_report(report_data, db_path=DEFAULT_TOKENS_DB)
            except Exception:
                report_data = None

        textcheck_data: Optional[Dict[str, Any]] = None
        if textcheck_json.exists():
            try:
                textcheck_data = json.loads(textcheck_json.read_text(encoding="utf-8"))
            except Exception:
                textcheck_data = None

        export_meta: Optional[Dict[str, Any]] = None
        if export_meta_json.exists():
            try:
                export_meta = json.loads(export_meta_json.read_text(encoding="utf-8"))
            except Exception:
                export_meta = None

        # Check public asset availability for direct links
        pub_dir = Path(BASE_DIR) / "dashboard" / "public" / "pieces" / entry.name
        has_public_video = (pub_dir / "final.mp4").exists()
        has_public_phone = (pub_dir / "phone.jpg").exists()

        items.append({
            "piece": entry.name,
            "title": piece_meta.get("title") or entry.name,
            "style": piece_meta.get("style"),
            "duration": piece_meta.get("duration"),
            "has_render": has_render,
            "render_size_bytes": final_mp4.stat().st_size if has_render else None,
            "render_updated_at": final_mp4.stat().st_mtime if has_render else None,
            "review_sheets": review_images,
            "structured_report_available": report_data is not None,
            "structured_textcheck_available": textcheck_data is not None,
            "overall_result": (
                "PASS" if (report_data and report_data.get("overall_pass") is True)
                else ("FAIL" if (report_data and report_data.get("overall_pass") is False) else "UNPARSED_REVIEW_ARTIFACTS" if review_images else "NOT_REVIEWED")
            ),
            "report": report_data,
            "textcheck": textcheck_data,
            "export_meta": export_meta,
            "links": {
                "video": f"/pieces/{entry.name}/final.mp4" if has_public_video else None,
                "phone_sheet": f"/pieces/{entry.name}/phone.jpg" if has_public_phone else None,
            },
        })

    qa_hist = query_qa_history(limit=100, db_path=DEFAULT_TOKENS_DB)

    return {
        "pieces": items,
        "history": qa_hist["history"],
        "failure_frequencies": qa_hist["failure_frequencies"],
        "summary": {
            "total_pieces": len(items),
            "rendered_videos": rendered_count,
            "with_review_sheets": sum(1 for i in items if i["review_sheets"]),
            "structured_reports": structured_count,
            "passed_reviews": passed_count,
            "failed_reviews": failed_count,
            "total_historical_reviews": qa_hist["total_reviews"],
            "historical_passed": qa_hist["passed_reviews"],
            "historical_failed": qa_hist["failed_reviews"],
        },
    }


def _check_sqlite_db(db_path: str, required_tables: set[str]) -> Dict[str, Any]:
    if not os.path.exists(db_path):
        return {"status": "unavailable", "exists": False, "path": os.path.relpath(db_path, BASE_DIR), "detail": "File missing"}
    try:
        conn = sqlite3.connect(db_path)
        cur = conn.cursor()
        cur.execute("PRAGMA integrity_check")
        integrity = cur.fetchone()[0]
        cur.execute("SELECT name FROM sqlite_master WHERE type='table'")
        tables = {r[0] for r in cur.fetchall()}
        missing = sorted(required_tables - tables)
        counts = {}
        for t in sorted(required_tables & tables):
            cur.execute(f"SELECT COUNT(*) FROM [{t}]")
            counts[t] = cur.fetchone()[0]
        orphan_vectors = None
        if "vectors" in tables and "memories" in tables:
            cur.execute("PRAGMA table_info(vectors)")
            vcols = {r[1] for r in cur.fetchall()}
            fk = next((c for c in ("memory_id", "mem_id", "id") if c in vcols), None)
            if fk:
                cur.execute(f"SELECT COUNT(*) FROM vectors v LEFT JOIN memories m ON v.{fk} = m.id WHERE m.id IS NULL")
                orphan_vectors = int(cur.fetchone()[0])
        conn.close()
        ok = (integrity == "ok") and not missing and (orphan_vectors in (None, 0))
        return {
            "status": "ok" if ok else "degraded",
            "exists": True,
            "path": os.path.relpath(db_path, BASE_DIR),
            "integrity": integrity,
            "missing_tables": missing,
            "row_counts": counts,
            "orphan_vectors": orphan_vectors,
        }
    except Exception as exc:
        return {"status": "error", "exists": True, "path": os.path.relpath(db_path, BASE_DIR), "detail": str(exc)}


def get_health_telemetry() -> Dict[str, Any]:
    checked_ts = time.time()
    checked_iso = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(checked_ts))

    mem_db = _env_path("JACK_OPENMEMORY_DB", "openmemory.db")
    tokens_db = _env_path("JACK_TOKENS_DB", "tokens.db")
    exec_dir = _env_path("JACK_EXECUTION_DIR", "execution")
    root_env = _load_dotenv_file(os.path.join(BASE_DIR, ".env"))
    dash_env = _load_dotenv_file(os.path.join(BASE_DIR, "dashboard", ".env"))

    py_modules = ["psutil", "sqlite3", "dotenv", "openmemory", "moviepy", "PIL", "playwright", "edge_tts", "faster_whisper"]
    python_deps = {m: (importlib.util.find_spec(m) is not None) for m in py_modules}

    ffmpeg_bin = shutil.which("ffmpeg")
    node_bin = shutil.which("node")
    dash_node_modules = os.path.isdir(os.path.join(BASE_DIR, "dashboard", "node_modules"))
    skills_dir = os.path.join(BASE_DIR, "skills")
    animate_tools_dir = os.path.join(skills_dir, "media-and-video", "animate", "tools")

    lock_result: Dict[str, Any] = {"status": "unavailable"}
    lock_file = os.path.join(BASE_DIR, "skills-lock.json")
    tampered_skills: list[str] = []
    if os.path.exists(lock_file):
        try:
            proc = subprocess.run(
                [os.sys.executable, os.path.join(BASE_DIR, "execution", "skills_lock_verify.py")],
                capture_output=True,
                text=True,
                timeout=22,
                check=False,
            )
            lines = [ln for ln in proc.stdout.strip().splitlines() if ln.strip()]
            for ln in lines[:-1]:
                try:
                    entry = json.loads(ln)
                    if entry.get("status") == "TAMPERED" and entry.get("skill"):
                        tampered_skills.append(str(entry["skill"]))
                except json.JSONDecodeError:
                    pass
            summary_obj = json.loads(lines[-1]) if lines else {}
            lock_result = {
                "status": "ok" if proc.returncode == 0 else "fail",
                "summary": summary_obj.get("data"),
                "tampered_skills": tampered_skills,
            }
        except Exception as exc:
            lock_result = {"status": "error", "detail": str(exc)}

    openmem_check = _check_sqlite_db(mem_db, {"memories", "vectors"})
    tokens_check = _check_sqlite_db(tokens_db, {"token_usage", "executions", "qa_reviews"})
    exec_py_count = len([f for f in os.listdir(exec_dir) if f.endswith(".py")]) if os.path.isdir(exec_dir) else 0
    root_data_dir = os.path.isdir(os.path.join(BASE_DIR, "data"))
    dash_data_dir = os.path.isdir(os.path.join(BASE_DIR, "dashboard", "data"))
    skill_dir_count = (
        sum(
            1
            for r, _, fs in os.walk(skills_dir)
            if f"{os.sep}sub-skills" not in r
            and f"{os.sep}examples" not in r
            and any(f == "SKILL.md" or f.endswith("_skill.md") for f in fs)
        )
        if os.path.isdir(skills_dir)
        else 0
    )

    sys_info = collect_system_metrics()
    ollama = sys_info["services"].get("ollama", {})
    disk = sys_info["disk"]

    # Build structured per-check diagnostics without synthetic "OPTIMAL" labels.
    checks: list[Dict[str, Any]] = []

    checks.append({
        "id": "sqlite_openmemory",
        "name": "SQLite Integrity (openmemory.db)",
        "category": "Database",
        "status": "OK" if openmem_check.get("status") == "ok" else "FAIL",
        "last_checked": checked_iso,
        "details": f"integrity={openmem_check.get('integrity')}, missing_tables={len(openmem_check.get('missing_tables') or [])}",
        "remediation": "None required." if openmem_check.get("status") == "ok" else "Run python execution/db_health.py and verify SQLite file permissions.",
    })

    checks.append({
        "id": "sqlite_tokens",
        "name": "SQLite Integrity (tokens.db)",
        "category": "Database",
        "status": "OK" if tokens_check.get("status") == "ok" else "FAIL",
        "last_checked": checked_iso,
        "details": f"integrity={tokens_check.get('integrity')}, tables_checked=token_usage/executions/qa_reviews",
        "remediation": "None required." if tokens_check.get("status") == "ok" else "Run python execution/execution_ledger.py --migrate to initialize tables.",
    })

    orphans = openmem_check.get("orphan_vectors")
    vec_count = (openmem_check.get("row_counts") or {}).get("vectors", 0)
    checks.append({
        "id": "vector_database",
        "name": "Vector Database Health",
        "category": "Memory",
        "status": "OK" if openmem_check.get("status") == "ok" and orphans == 0 else ("WARN" if openmem_check.get("exists") else "FAIL"),
        "last_checked": checked_iso,
        "details": f"{vec_count} vectors indexed, {orphans if orphans is not None else 'unknown'} orphan vectors",
        "remediation": "None required." if orphans == 0 else "Run python execution/db_health.py --fix-orphans to clean orphan vectors.",
    })

    mem_count = (openmem_check.get("row_counts") or {}).get("memories", 0)
    checks.append({
        "id": "memory_nodes",
        "name": "Memory Node Availability",
        "category": "Memory",
        "status": "OK" if openmem_check.get("status") == "ok" and mem_count > 0 else ("WARN" if openmem_check.get("exists") else "UNAVAILABLE"),
        "last_checked": checked_iso,
        "details": f"{mem_count} memory nodes stored in openmemory.db",
        "remediation": "None required." if mem_count > 0 else "Run python execution/sync_neural_memory.py to index repository knowledge.",
    })

    checks.append({
        "id": "skill_registry",
        "name": "Skill Registry Integrity",
        "category": "Skills",
        "status": "OK" if skill_dir_count > 0 and os.path.isdir(animate_tools_dir) else "WARN",
        "last_checked": checked_iso,
        "details": f"{skill_dir_count} skill categories in skills/, animate tools present={os.path.isdir(animate_tools_dir)}",
        "remediation": "None required." if skill_dir_count > 0 else "Restore workspace skills/ directory.",
    })

    try:
        from root_budget_check import check_root_budget
        rb = check_root_budget(base_dir=BASE_DIR)
        checks.append({
            "id": "root_instruction_budget",
            "name": "Always-Loaded Root Token Budget",
            "category": "Efficiency",
            "status": "OK" if rb["status"] == "ok" else "WARN",
            "last_checked": checked_iso,
            "details": f"{rb['combined_words']}/{rb['max_combined_words']} words, duplicates={len(rb['duplicates'])}, dead_paths={len(rb['dead_paths'])}",
            "remediation": "None required." if rb["status"] == "ok" else "; ".join(rb["violations"][:3]),
        })
    except Exception as exc:
        checks.append({
            "id": "root_instruction_budget",
            "name": "Always-Loaded Root Token Budget",
            "category": "Efficiency",
            "status": "UNAVAILABLE",
            "last_checked": checked_iso,
            "details": f"root_budget_check unavailable: {exc}",
            "remediation": "Ensure execution/root_budget_check.py is present.",
        })

    lock_sum = lock_result.get("summary") or {}
    if lock_result.get("status") == "ok":
        lock_status = "OK"
        lock_detail = f"{lock_sum.get('ok', 0)}/{lock_sum.get('total', 0)} locked skills verified (SHA-256 match)"
        lock_rem = "None required."
    elif lock_result.get("status") == "fail":
        lock_status = "WARN" if lock_sum.get("tampered", 0) > 0 and lock_sum.get("missing", 0) == 0 else "FAIL"
        drift_note = f" (drifted: {', '.join(tampered_skills)})" if tampered_skills else ""
        lock_detail = f"ok={lock_sum.get('ok', 0)}, tampered={lock_sum.get('tampered', 0)}, missing={lock_sum.get('missing', 0)}{drift_note}"
        first_drift = tampered_skills[0] if tampered_skills else "<skill>"
        lock_rem = f"Review diff then run: python execution/skills_lock_verify.py --approve {first_drift}"
    elif lock_result.get("status") == "unavailable":
        lock_status = "UNAVAILABLE"
        lock_detail = "skills-lock.json not present"
        lock_rem = "Add skills-lock.json baseline if hash enforcement is desired."
    else:
        lock_status = "FAIL"
        lock_detail = str(lock_result.get("detail") or "Verification failed")
        lock_rem = "Run python execution/skills_lock_verify.py manually to inspect failure."

    checks.append({
        "id": "skills_lock",
        "name": "SHA-256 Lock Verification",
        "category": "Integrity",
        "status": lock_status,
        "last_checked": checked_iso,
        "details": lock_detail,
        "remediation": lock_rem,
    })

    missing_py = [k for k, v in python_deps.items() if not v]
    core_py_ok = all(python_deps.get(k, False) for k in ("psutil", "sqlite3", "dotenv"))
    checks.append({
        "id": "python_deps",
        "name": "Python Dependency Readiness",
        "category": "Runtime",
        "status": "OK" if not missing_py else ("WARN" if core_py_ok else "FAIL"),
        "last_checked": checked_iso,
        "details": f"{len(py_modules) - len(missing_py)}/{len(py_modules)} modules available" + (f" (missing: {', '.join(missing_py)})" if missing_py else ""),
        "remediation": "None required." if not missing_py else f"Install missing packages into the active venv: pip install {' '.join(missing_py)}",
    })

    node_ok = node_bin is not None and dash_node_modules
    checks.append({
        "id": "node_deps",
        "name": "Node & Media Tooling Readiness",
        "category": "Runtime",
        "status": "OK" if node_ok and ffmpeg_bin else ("WARN" if node_ok else "FAIL"),
        "last_checked": checked_iso,
        "details": f"node={'yes' if node_bin else 'no'}, dashboard/node_modules={'yes' if dash_node_modules else 'no'}, ffmpeg={'yes' if ffmpeg_bin else 'no'}",
        "remediation": "None required." if node_ok and ffmpeg_bin else "Run npm install inside dashboard/ and ensure node + ffmpeg are on PATH.",
    })

    ollama_online = bool(ollama.get("online"))
    checks.append({
        "id": "local_llm",
        "name": "Local LLM Connectivity (Ollama)",
        "category": "Inference",
        "status": "OK" if ollama_online else "WARN",
        "last_checked": checked_iso,
        "details": f"online={ollama_online}, url={ollama.get('url')}, models={len(ollama.get('models') or [])}",
        "remediation": "None required." if ollama_online else "Start Ollama daemon (ollama serve) on 127.0.0.1:11434.",
    })

    all_keys = sorted(set(root_env.keys()) | set(dash_env.keys()))
    api_key_names = [k for k in all_keys if "API_KEY" in k or "TOKEN" in k]
    checks.append({
        "id": "api_availability",
        "name": "API Key Configuration",
        "category": "Environment",
        "status": "OK" if len(api_key_names) > 0 else "WARN",
        "last_checked": checked_iso,
        "details": f"{len(api_key_names)} credential keys present ({len(all_keys)} total env keys configured; values redacted)",
        "remediation": "None required." if api_key_names else "Configure provider API keys in .env or dashboard/.env.",
    })

    checks.append({
        "id": "execution_dir",
        "name": "Execution & Data Directory Availability",
        "category": "Workspace",
        "status": "OK" if os.path.isdir(exec_dir) and (root_data_dir or dash_data_dir) else "WARN",
        "last_checked": checked_iso,
        "details": f"execution/={exec_py_count} scripts, data/={root_data_dir}, dashboard/data/={dash_data_dir}",
        "remediation": "None required." if os.path.isdir(exec_dir) else "Verify JACK_EXECUTION_DIR and repository root path.",
    })

    disk_pct = disk.get("percent")
    free_gb = round(disk["free_bytes"] / (1024 ** 3), 2) if disk.get("free_bytes") is not None else None
    disk_status = "UNAVAILABLE" if disk_pct is None else ("FAIL" if disk_pct >= 98 else ("WARN" if disk_pct >= 90 else "OK"))
    checks.append({
        "id": "storage_disk",
        "name": "Storage Availability",
        "category": "Host",
        "status": disk_status,
        "last_checked": checked_iso,
        "details": f"{disk_pct}% used, {free_gb} GB free on workspace volume" if disk_pct is not None else "Disk stats unavailable",
        "remediation": "None required." if disk_status == "OK" else "Free workspace disk space (clear temporary media/build caches).",
    })

    summary_counts = {
        "total": len(checks),
        "ok": sum(1 for c in checks if c["status"] == "OK"),
        "warn": sum(1 for c in checks if c["status"] == "WARN"),
        "fail": sum(1 for c in checks if c["status"] == "FAIL"),
        "unavailable": sum(1 for c in checks if c["status"] == "UNAVAILABLE"),
    }
    overall_status = (
        "FAIL" if summary_counts["fail"] > 0
        else ("DEGRADED" if summary_counts["warn"] > 0 or summary_counts["unavailable"] > 0 else "HEALTHY")
    )

    return {
        "checked_at": checked_ts,
        "checked_at_iso": checked_iso,
        "overall_status": overall_status,
        "summary": summary_counts,
        "checks": checks,
        "databases": {
            "openmemory": openmem_check,
            "tokens": tokens_check,
        },
        "directories": {
            "execution_exists": os.path.isdir(exec_dir),
            "execution_py_count": exec_py_count,
            "canonical_data_dir_exists": root_data_dir or dash_data_dir,
            "root_data_dir_exists": root_data_dir,
            "dashboard_data_dir_exists": dash_data_dir,
        },
        "environment": {
            "root_env_present": os.path.exists(os.path.join(BASE_DIR, ".env")),
            "dashboard_env_present": os.path.exists(os.path.join(BASE_DIR, "dashboard", ".env")),
            "root_env_keys_configured": sorted(root_env.keys()),
            "dashboard_env_keys_configured": sorted(dash_env.keys()),
        },
        "dependencies": {
            "python": python_deps,
            "node_present": node_bin is not None,
            "ffmpeg_present": ffmpeg_bin is not None,
        },
        "skills_lock": lock_result,
        "services": sys_info["services"],
        "storage": disk,
    }


def get_overview_telemetry(range_key: str = "7d") -> Dict[str, Any]:
    tokens = query_token_telemetry(range_key=range_key, db_path=DEFAULT_TOKENS_DB)
    execs = _read_execution_records(range_key=range_key)
    sys_info = collect_system_metrics()
    quality = get_quality_telemetry()
    mem_db = _check_sqlite_db(_env_path("JACK_OPENMEMORY_DB", "openmemory.db"), {"memories"})
    exec_dir = _env_path("JACK_EXECUTION_DIR", "execution")

    return {
        "range": range_key,
        "executions": {
            "total": execs["total"],
            "successful": execs["success_count"],
            "failed": execs["failed_count"],
            "success_rate": execs["success_rate"],
            "avg_duration_ms": execs["avg_duration_ms"],
        },
        "tokens": tokens["summary"],
        "memory": {
            "nodes": mem_db.get("row_counts", {}).get("memories"),
            "status": mem_db.get("status"),
        },
        "registry": {
            "python_scripts": len([f for f in os.listdir(exec_dir) if f.endswith(".py")]) if os.path.isdir(exec_dir) else 0,
        },
        "quality": quality["summary"],
        "resources": {
            "cpu_percent": sys_info["cpu"]["percent"],
            "memory_percent": sys_info["memory"]["percent"],
            "disk_percent": sys_info["disk"]["percent"],
            "uptime_seconds": sys_info["uptime_seconds"],
            "gpu_available": sys_info["gpu"]["available"],
            "ollama_online": sys_info["services"]["ollama"]["online"],
            "ollama_models": sys_info["services"]["ollama"]["model_count"],
        },
        "cost_tracking": tokens["cost_tracking"],
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Jack Canonical Telemetry Engine")
    parser.add_argument("--endpoint", required=True, choices=["overview", "executions", "quality", "health"])
    parser.add_argument("--range", default="7d", choices=["24h", "7d", "30d", "all"])
    args = parser.parse_args()

    if args.endpoint == "overview":
        payload = get_overview_telemetry(args.range)
    elif args.endpoint == "executions":
        payload = _read_execution_records(args.range)
    elif args.endpoint == "quality":
        payload = get_quality_telemetry()
    else:
        payload = get_health_telemetry()

    print(json.dumps(payload))
