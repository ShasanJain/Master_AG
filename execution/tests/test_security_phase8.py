import os
import re
import sys

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DASH_SRC = os.path.join(BASE_DIR, "dashboard", "src")


def scan_dashboard_security():
    unsafe_exec_hits = []
    pii_hits = []
    hardcoded_user_python = []

    exec_pattern = re.compile(r"(?<!\.)\bexec(?:Sync|Async)?\s*\(")
    import_exec_pattern = re.compile(r"import\s*\{[^}]*\bexec\b[^}]*\}\s*from\s*['\"]child_process['\"]")
    user_py_pattern = re.compile(r"C:\\+Users\\+[^\\\s'\"]+.*python\.exe", re.IGNORECASE)

    for root, _, files in os.walk(DASH_SRC):
        for fname in files:
            if not fname.endswith((".ts", ".tsx")):
                continue
            fpath = os.path.join(root, fname)
            rel = os.path.relpath(fpath, BASE_DIR)
            with open(fpath, "r", encoding="utf-8") as f:
                text = f.read()

            if import_exec_pattern.search(text) or exec_pattern.search(text):
                unsafe_exec_hits.append(rel)
            if "Swayam Jain" in text or "8828424379" in text:
                pii_hits.append(rel)
            if user_py_pattern.search(text):
                hardcoded_user_python.append(rel)

    assert not unsafe_exec_hits, f"Unsafe shell exec left in: {unsafe_exec_hits}"
    assert not pii_hits, f"Personal identifiers exposed in UI/code: {pii_hits}"
    assert not hardcoded_user_python, f"Machine-specific python path left in: {hardcoded_user_python}"

    # Verify path jail and SSRF helpers are referenced by critical routes
    with open(os.path.join(DASH_SRC, "app", "api", "video", "route.ts"), "r", encoding="utf-8") as f:
        assert "resolveWorkspacePath" in f.read()
    with open(os.path.join(DASH_SRC, "app", "api", "history", "pin", "route.ts"), "r", encoding="utf-8") as f:
        assert "assertSafeId" in f.read()
    with open(os.path.join(DASH_SRC, "app", "api", "history", "restore", "route.ts"), "r", encoding="utf-8") as f:
        assert "assertSafeId" in f.read()
    with open(os.path.join(DASH_SRC, "app", "api", "audio-studio", "process", "route.ts"), "r", encoding="utf-8") as f:
        assert "isSafeExternalHttpUrl" in f.read()


if __name__ == "__main__":
    scan_dashboard_security()
    print("test_security_phase8: PASS (zero shell exec, zero PII, zero hardcoded python paths)")
