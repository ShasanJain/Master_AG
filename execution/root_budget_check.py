"""Deterministic root instruction budget, duplicate, and dead-path checker."""

from __future__ import annotations

import argparse
import glob
import json
import os
import re
import sys
from typing import Any, Dict, List

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DEFAULT_GLOBAL_GEMINI = os.path.join(os.path.expanduser("~"), ".gemini", "GEMINI.md")

# Backticked workspace-relative paths to validate (ignore templates/wildcards)
_PATH_TOKEN_RE = re.compile(r"`((?:skills|directives|execution|\.agents)/[^`\s]+)`")
_STALE_PATTERNS = (
    (re.compile(r"\bSkills:\s*617\b"), "Hardcoded stale skill count 'Skills: 617'"),
)


def _normalize_line(line: str) -> str:
    cleaned = re.sub(r"[`*_>#-]+", " ", (line or "").strip().lower())
    return re.sub(r"\s+", " ", cleaned).strip()


def _extract_candidate_paths(text: str) -> List[str]:
    found: List[str] = []
    for match in _PATH_TOKEN_RE.finditer(text or ""):
        raw = match.group(1).rstrip(".,:;)'\"")
        if any(ch in raw for ch in ("<", ">", "[", "]", "*")):
            continue
        if raw not in found:
            found.append(raw)
    return found


def check_root_budget(
    base_dir: str = BASE_DIR,
    global_gemini_path: str = DEFAULT_GLOBAL_GEMINI,
    max_agents_words: int = 600,
    max_gemini_words: int = 300,
    max_rules_words: int = 250,
    max_combined_words: int = 1000,
) -> Dict[str, Any]:
    """Validate word budgets, cross-file duplication, and path references across always-loaded root docs."""
    agents_path = os.path.join(base_dir, "AGENTS.md")
    gemini_path = os.path.join(base_dir, "GEMINI.md")
    rules_paths = sorted(glob.glob(os.path.join(base_dir, ".agents", "rules", "*.md")))

    targets = [("AGENTS.md", agents_path, max_agents_words), ("GEMINI.md", gemini_path, max_gemini_words)]
    for rp in rules_paths:
        rel = os.path.relpath(rp, base_dir).replace("\\", "/")
        targets.append((rel, rp, max_rules_words))

    file_stats: List[Dict[str, Any]] = []
    violations: List[str] = []
    dead_paths: List[Dict[str, str]] = []
    stale_hits: List[Dict[str, str]] = []
    workspace_norm_lines: Dict[str, str] = {}

    combined_words = 0
    combined_bytes = 0

    for label, fpath, limit_words in targets:
        if not os.path.isfile(fpath):
            continue
        with open(fpath, "r", encoding="utf-8", errors="ignore") as f:
            raw = f.read()
        words = len(raw.split())
        nbytes = len(raw.encode("utf-8"))
        combined_words += words
        if label in ("AGENTS.md", "GEMINI.md") or label.startswith(".agents/rules/"):
            combined_bytes += nbytes

        over = words > limit_words
        if over:
            violations.append(f"{label} exceeds word budget ({words} > {limit_words})")

        file_stats.append({
            "file": label,
            "words": words,
            "bytes": nbytes,
            "word_limit": limit_words,
            "within_budget": not over,
        })

        for cand in _extract_candidate_paths(raw):
            resolved = os.path.join(base_dir, cand.rstrip("/"))
            if not os.path.exists(resolved):
                dead_paths.append({"file": label, "ref": cand})
                violations.append(f"Dead reference in {label}: {cand}")

        for pat, desc in _STALE_PATTERNS:
            if pat.search(raw):
                stale_hits.append({"file": label, "reason": desc})
                violations.append(f"{desc} in {label}")

        for line in raw.splitlines():
            norm = _normalize_line(line)
            if len(norm) >= 40:
                workspace_norm_lines.setdefault(norm, label)

    rules_total_words = sum(f["words"] for f in file_stats if f["file"].startswith(".agents/rules/"))
    if rules_total_words > max_rules_words:
        violations.append(f".agents/rules total exceeds budget ({rules_total_words} > {max_rules_words})")

    if combined_words > max_combined_words:
        violations.append(f"Combined workspace root words exceed budget ({combined_words} > {max_combined_words})")

    duplicates: List[Dict[str, str]] = []
    if global_gemini_path and os.path.isfile(global_gemini_path):
        with open(global_gemini_path, "r", encoding="utf-8", errors="ignore") as gf:
            g_raw = gf.read()
        for line in g_raw.splitlines():
            norm = _normalize_line(line)
            if len(norm) >= 40 and norm in workspace_norm_lines:
                duplicates.append({"workspace_file": workspace_norm_lines[norm], "line_preview": norm[:80]})
        if len(duplicates) >= 2:
            violations.append(f"{len(duplicates)} duplicate lines shared with global GEMINI.md")

    return {
        "status": "ok" if not violations else "fail",
        "combined_words": combined_words,
        "combined_bytes": combined_bytes,
        "max_combined_words": max_combined_words,
        "files": file_stats,
        "duplicates": duplicates,
        "dead_paths": dead_paths,
        "stale_hits": stale_hits,
        "violations": violations,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Check always-loaded root instruction budgets and references.")
    parser.add_argument("--json", action="store_true", help="Print JSON summary only.")
    args = parser.parse_args()
    report = check_root_budget()
    print(json.dumps(report, indent=2))
    return 0 if report["status"] == "ok" else 1


if __name__ == "__main__":
    sys.exit(main())
