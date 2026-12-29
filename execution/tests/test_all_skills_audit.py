import json
import os
import py_compile
import sqlite3
import subprocess
import sys

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
EXEC_DIR = os.path.join(BASE_DIR, "execution")
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)
if EXEC_DIR not in sys.path:
    sys.path.insert(0, EXEC_DIR)


def check_skill_markdown_trees():
    home = os.environ.get("USERPROFILE") or os.environ.get("HOME") or ""
    roots = [
        ("repo_skills", os.path.join(BASE_DIR, "skills")),
        ("repo_agent_skills", os.path.join(BASE_DIR, ".agent", "skills")),
        ("repo_agents_skills", os.path.join(BASE_DIR, ".agents", "skills")),
        ("repo_claude_skills", os.path.join(BASE_DIR, ".claude", "skills")),
        ("global_gemini_skills", os.path.join(home, ".gemini", "skills")),
        ("global_agents_skills", os.path.join(home, ".agents", "skills")),
    ]

    summary = {}
    empty_or_unreadable = []
    total_md_files = 0
    total_top_folders = 0

    for label, root in roots:
        if not root or not os.path.exists(root):
            summary[label] = {"exists": False, "top_folders": 0, "md_files": 0}
            continue
        try:
            top_dirs = [d for d in sorted(os.listdir(root)) if os.path.isdir(os.path.join(root, d))]
            md_files = []
            for r, _, files in os.walk(root):
                for fname in files:
                    if fname.endswith(".md"):
                        fpath = os.path.join(r, fname)
                        md_files.append(fpath)
                        try:
                            size = os.path.getsize(fpath)
                            if size < 20:
                                empty_or_unreadable.append({"root": label, "file": os.path.relpath(fpath, root), "issue": f"too_small ({size}B)"})
                        except OSError as exc:
                            empty_or_unreadable.append({"root": label, "file": fname, "issue": str(exc)})
            total_top_folders += len(top_dirs)
            total_md_files += len(md_files)
            summary[label] = {
                "exists": True,
                "top_folders": len(top_dirs),
                "md_files": len(md_files),
                "sample_folders": top_dirs[:10],
            }
        except PermissionError as exc:
            summary[label] = {"exists": True, "accessible": False, "error": str(exc)}

    return {
        "roots": summary,
        "total_top_folders": total_top_folders,
        "total_md_files": total_md_files,
        "empty_or_unreadable": empty_or_unreadable,
    }


def check_memory_index():
    db_path = os.path.join(BASE_DIR, "openmemory.db")
    conn = sqlite3.connect(db_path)
    try:
        total = conn.execute("SELECT COUNT(*) FROM memories").fetchone()[0]
        sectors = dict(
            conn.execute(
                "SELECT COALESCE(primary_sector, 'unknown'), COUNT(*) FROM memories GROUP BY primary_sector"
            ).fetchall()
        )
        skill_like = conn.execute(
            "SELECT COUNT(*) FROM memories WHERE primary_sector = 'procedural' OR LOWER(meta) LIKE '%skill%'"
        ).fetchone()[0]
    finally:
        conn.close()
    return {"total_memories": total, "sectors": sectors, "skill_indexed_memories": skill_like}


def compile_check_execution_python():
    checked = 0
    errors = []
    for root, _, files in os.walk(EXEC_DIR):
        for fname in sorted(files):
            if not fname.endswith(".py"):
                continue
            fpath = os.path.join(root, fname)
            checked += 1
            try:
                py_compile.compile(fpath, doraise=True)
            except py_compile.PyCompileError as exc:
                errors.append({"file": os.path.relpath(fpath, BASE_DIR), "error": str(exc)})
    return {"python_files_checked": checked, "compile_errors": errors}


def syntax_check_animate_mjs():
    tools_dir = os.path.join(BASE_DIR, "skills", "media-and-video", "animate", "tools")
    checked = []
    errors = []
    for fname in sorted(os.listdir(tools_dir)):
        if not fname.endswith((".mjs", ".js")):
            continue
        fpath = os.path.join(tools_dir, fname)
        checked.append(fname)
        proc = subprocess.run(["node", "--check", fpath], capture_output=True, text=True, check=False)
        if proc.returncode != 0:
            errors.append({"file": fname, "stderr": proc.stderr.strip()})
    return {"animate_tools_checked": checked, "syntax_errors": errors}


def check_lock_and_diagnostics():
    lock_proc = subprocess.run(
        [sys.executable, os.path.join(EXEC_DIR, "skills_lock_verify.py"), "--quiet"],
        capture_output=True,
        text=True,
        check=False,
    )
    lines = [ln for ln in lock_proc.stdout.strip().splitlines() if ln.strip()]
    lock_summary = json.loads(lines[-1]) if lines else {"status": "unknown"}

    diag_proc = subprocess.run(
        [sys.executable, os.path.join(EXEC_DIR, "run_diagnostics.py")],
        capture_output=True,
        text=True,
        check=False,
    )
    diag_data = json.loads(diag_proc.stdout) if diag_proc.stdout.strip() else {}
    return {"skills_lock": lock_summary, "capabilities": diag_data}


def main():
    report = {
        "skill_trees": check_skill_markdown_trees(),
        "memory_index": check_memory_index(),
        "python_execution": compile_check_execution_python(),
        "animate_tooling": syntax_check_animate_mjs(),
    }
    report.update(check_lock_and_diagnostics())
    print(json.dumps(report, indent=2))

    assert len(report["python_execution"]["compile_errors"]) == 0, report["python_execution"]["compile_errors"]
    assert len(report["animate_tooling"]["syntax_errors"]) == 0, report["animate_tooling"]["syntax_errors"]
    assert report["skills_lock"].get("status") == "ok", report["skills_lock"]


if __name__ == "__main__":
    main()
