"""
Skill Overlap, Compatibility & Merge Engine
===========================================
Provides unified deterministic indexing, vector + lexical overlap detection,
repository compatibility & security scanning, and net-new Markdown diff
extraction across all Jack skill roots and openmemory.db.
"""

from __future__ import annotations

import argparse
import difflib
import json
import os
import re
import sqlite3
import sys
import time as _time
from pathlib import Path
from typing import Any

import numpy as np
import requests

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if BASE_DIR not in sys.path:
    sys.path.append(BASE_DIR)

OPENMEMORY_DB = os.path.join(BASE_DIR, "openmemory.db")
SKILL_INDEX_CACHE = os.path.join(BASE_DIR, ".tmp", "skill_index_cache.json")
CACHE_TTL_SECONDS = 300
OLLAMA_EMBED_URL = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434").rstrip("/") + "/api/embeddings"
EMBED_MODEL = os.getenv("OM_OLLAMA_EMBEDDING_MODEL", "nomic-embed-text")

# Keep local HTTP session proxy-free for ~10-20ms Ollama calls
_HTTP_SESSION = requests.Session()
_HTTP_SESSION.trust_env = False

STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "can", "do", "for",
    "from", "has", "have", "how", "if", "in", "into", "is", "it", "its",
    "not", "of", "on", "or", "should", "that", "the", "their", "then",
    "this", "to", "use", "used", "using", "when", "where", "which", "with",
    "you", "your", "skill", "skills", "step", "steps", "must", "only",
    # Template / skill-markdown boilerplate words
    "claude", "agent", "agents", "description", "context", "apply", "applied",
    "metadata", "trigger", "phrases", "workflow", "overview", "instructions",
    "recommended", "example", "examples", "active", "based", "comprehensive",
    "section", "phase", "default", "protocol", "standard", "output", "input",
    "build", "data", "system", "tools", "tool", "check", "mode",
}

NOISE_NAME_TOKENS = {"offensive", "skill", "skills", "protocol", "methods", "helper", "tool"}

SECURITY_PATTERNS: list[tuple[str, re.Pattern[str], str]] = [
    ("HIGH", re.compile(r"rm\s+-rf\s+/(?:\s|$|\*)"), "Destructive root filesystem delete command"),
    ("HIGH", re.compile(r"(?:curl|wget)[^\n|]{0,120}\|\s*(?:ba)?sh\b", re.IGNORECASE), "Remote script piped directly to shell"),
    ("HIGH", re.compile(r"\b(?:Invoke-Expression|IEX)\s*\(", re.IGNORECASE), "Dynamic PowerShell execution (IEX)"),
    ("HIGH", re.compile(r"\b(?:sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16})\b"), "Potential hardcoded API secret/token"),
    ("MEDIUM", re.compile(r"\b(?:os\.system|subprocess\.Popen\([^\n]*shell\s*=\s*True|eval\(|exec\()"), "Shell or dynamic code evaluation call"),
]

SKIP_DIRS = {".git", "node_modules", ".next", "staging", ".tmp", "__pycache__", "dist", "build"}


def get_skill_roots() -> list[tuple[str, str]]:
    """Return configured (label, path) skill directories."""
    user_home = os.path.expanduser("~")
    candidates = [
        ("workspace", os.path.join(BASE_DIR, "skills")),
        ("agent_local", os.path.join(BASE_DIR, ".agent", "skills")),
        ("agents_local", os.path.join(BASE_DIR, ".agents", "skills")),
        ("gemini_global", os.path.join(user_home, ".gemini", "skills")),
        ("claude_global", os.path.join(user_home, ".claude", "skills")),
    ]
    return [(label, path) for label, path in candidates if path and os.path.isdir(path)]


def _normalize_name(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", (name or "").strip().lower()).strip("-")


def _name_similarity(cand_norm: str, item_norm: str) -> float:
    """Blend sequence match and prefix-stripped token Jaccard so prefixes do not dilute true matches."""
    if not cand_norm or not item_norm:
        return 0.0
    if cand_norm == item_norm:
        return 1.0
    seq_ratio = difflib.SequenceMatcher(None, cand_norm, item_norm).ratio()
    t1 = {t for t in cand_norm.split("-") if len(t) >= 2 and t not in NOISE_NAME_TOKENS}
    t2 = {t for t in item_norm.split("-") if len(t) >= 2 and t not in NOISE_NAME_TOKENS}
    if not t1 or not t2:
        return seq_ratio
    inter = len(t1 & t2)
    token_jaccard = inter / len(t1 | t2)
    token_contain = inter / min(len(t1), len(t2))
    return max(seq_ratio, 0.55 * token_jaccard + 0.45 * token_contain)


def _tokenize(text: str) -> set[str]:
    words = re.findall(r"[a-z0-9]{3,}", (text or "").lower())
    return {w for w in words if w not in STOPWORDS}


def parse_skill_markdown(filepath: str) -> dict[str, Any]:
    """Extract frontmatter name/description, title, headings, and body tokens from a skill file."""
    with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
        content = f.read()

    name = ""
    description = ""
    category = ""
    fm_match = re.match(r"^---\s*\n([\s\S]*?)\n---", content)
    body = content
    if fm_match:
        fm_raw = fm_match.group(1)
        body = content[fm_match.end():]
        for line in fm_raw.splitlines():
            if ":" not in line or line.startswith(" "):
                continue
            k, v = line.split(":", 1)
            k = k.strip().lower()
            v = v.strip().strip('"').strip("'").lstrip(">|").strip()
            if k == "name" and v:
                name = v
            elif k == "description" and v:
                description = v
            elif k in ("category", "sector") and v:
                category = v

        if not description:
            desc_block = re.search(r"description:\s*[>|]-?\s*\n((?:\s{2,}.+\n?)+)", fm_raw)
            if desc_block:
                description = " ".join(l.strip() for l in desc_block.group(1).splitlines())

    h1_match = re.search(r"^#\s+(.+)$", body, re.MULTILINE)
    title = h1_match.group(1).strip() if h1_match else ""

    if not description:
        plain_lines = []
        for line in body.splitlines():
            s = line.strip()
            if not s or s.startswith(("#", "-", "*", "```", "|", ">")) or re.match(r"^\d+\.", s):
                continue
            plain_lines.append(s)
            if len(" ".join(plain_lines)) >= 220:
                break
        description = " ".join(plain_lines)[:260]

    parent_dir = os.path.basename(os.path.dirname(filepath))
    resolved_name = name or parent_dir or Path(filepath).stem
    headings = [m.group(1).strip() for m in re.finditer(r"^#{1,3}\s+(.+)$", body, re.MULTILINE)]
    preview = body[:3000]

    return {
        "name": resolved_name,
        "norm_name": _normalize_name(resolved_name),
        "title": title,
        "description": description,
        "category": category or "GENERAL",
        "path": filepath,
        "rel_path": os.path.relpath(filepath, BASE_DIR) if filepath.startswith(BASE_DIR) else filepath,
        "headings": headings,
        "body_preview": preview,
        "tokens": _tokenize(f"{resolved_name} {title} {description} {preview[:2500]}"),
        "content_len": len(content),
    }


def scan_all_skill_roots(roots: list[tuple[str, str]] | None = None) -> list[dict[str, Any]]:
    """Index unique skill markdown definitions across workspace and global skill roots."""
    roots = roots if roots is not None else get_skill_roots()
    indexed: list[dict[str, Any]] = []
    seen_paths: set[str] = set()
    seen_names: set[str] = set()

    for root_label, root_dir in roots:
        for dirpath, dirnames, filenames in os.walk(root_dir):
            dirnames[:] = [d for d in dirnames if d.lower() not in SKIP_DIRS]
            candidates = [
                f for f in filenames
                if f.lower() in ("skill.md", "skill.markdown") or f.lower().endswith("_skill.md")
            ]
            if not candidates:
                continue

            # Prefer SKILL.md when both SKILL.md and *_skill.md exist in the same folder
            candidates.sort(key=lambda fn: (0 if fn.lower() == "skill.md" else 1, fn))
            chosen = os.path.abspath(os.path.join(dirpath, candidates[0]))
            if chosen in seen_paths:
                continue
            seen_paths.add(chosen)

            try:
                parsed = parse_skill_markdown(chosen)
            except OSError:
                continue

            parsed["root"] = root_label
            if parsed["category"] == "GENERAL":
                rel_dir = os.path.relpath(dirpath, root_dir).replace("\\", "/")
                parts = [p for p in rel_dir.split("/") if p and p != "."]
                if len(parts) > 1:
                    parsed["category"] = parts[0].upper()

            key = f"{root_label}:{parsed['norm_name']}"
            if key in seen_names:
                continue
            seen_names.add(key)
            indexed.append(parsed)

    return indexed


def _get_query_embedding(text: str) -> np.ndarray | None:
    """Embed query text once via local Ollama; retries once cleanly if VRAM swaps models."""
    snippet = (text or "").strip()[:3000]
    if not snippet:
        return None
    for timeout_s in (4.5, 8.0):
        try:
            resp = _HTTP_SESSION.post(
                OLLAMA_EMBED_URL,
                json={"model": EMBED_MODEL, "prompt": snippet},
                timeout=timeout_s,
            )
            if not resp.ok:
                continue
            emb = resp.json().get("embedding")
            if not emb:
                continue
            arr = np.asarray(emb, dtype=np.float32)
            norm = float(np.linalg.norm(arr))
            if norm <= 0.0:
                return None
            return arr / norm
        except Exception:
            continue
    return None


def load_openmemory_skill_index() -> dict[str, Any]:
    """Pre-load normalized float32 skill vectors + lightweight lexical rows from openmemory.db once."""
    empty = {"vec_names": [], "vec_matrix": None, "lexical_rows": []}
    if not os.path.exists(OPENMEMORY_DB):
        return empty

    vec_names: list[str] = []
    vec_arrays: list[np.ndarray] = []
    lexical_rows: list[tuple[str, str]] = []

    try:
        conn = sqlite3.connect(OPENMEMORY_DB)
        cur = conn.cursor()
        cur.execute(
            """
            SELECT m.content, m.meta, COALESCE(v.v, m.mean_vec) as vec_blob
            FROM memories m
            LEFT JOIN vectors v ON m.id = v.id
            WHERE m.user_id = 'jack'
              AND (m.primary_sector = 'procedural' OR m.meta LIKE '%skill_name%')
            LIMIT 2500
            """
        )
        for content, meta_raw, vec_blob in cur.fetchall():
            try:
                meta = json.loads(meta_raw) if meta_raw else {}
            except Exception:
                meta = {}
            skill_name = meta.get("skill_name")
            if not skill_name:
                continue
            norm_name = _normalize_name(skill_name)
            lexical_rows.append((norm_name, f"{skill_name} {content[:1200] if content else ''}".lower()))

            if vec_blob and len(vec_blob) == 768 * 4:
                vec = np.frombuffer(vec_blob, dtype=np.float32)
                vec_norm = float(np.linalg.norm(vec))
                if vec_norm > 0.0:
                    vec_names.append(norm_name)
                    vec_arrays.append(vec / vec_norm)
        conn.close()
    except sqlite3.Error:
        return empty

    vec_matrix = np.vstack(vec_arrays) if vec_arrays else None
    return {
        "vec_names": vec_names,
        "vec_matrix": vec_matrix,
        "lexical_rows": lexical_rows,
    }


def _query_openmemory_skills(
    query_text: str,
    limit: int = 15,
    preloaded_index: dict[str, Any] | list[tuple[str, str]] | None = None,
) -> tuple[dict[str, float], str]:
    """Score query_text using single-pass float32 cosine matmul when vectors+Ollama are ready, else lexical SQLite."""
    scores: dict[str, float] = {}
    if not query_text.strip():
        return scores, "empty"

    if isinstance(preloaded_index, list):
        # Backwards-compatible legacy list format
        index = {"vec_names": [], "vec_matrix": None, "lexical_rows": preloaded_index}
    else:
        index = preloaded_index if preloaded_index is not None else load_openmemory_skill_index()

    vec_matrix = index.get("vec_matrix")
    vec_names = index.get("vec_names", [])

    if vec_matrix is not None and len(vec_names) > 0:
        q_vec = _get_query_embedding(query_text)
        if q_vec is not None and q_vec.shape[0] == vec_matrix.shape[1]:
            cos_sims = vec_matrix @ q_vec
            for norm_name, raw_sim in zip(vec_names, cos_sims.tolist()):
                if raw_sim <= 0.20:
                    continue
                sim = round(min(0.99, max(0.0, float(raw_sim))), 4)
                if sim > scores.get(norm_name, 0.0):
                    scores[norm_name] = sim
            top = dict(sorted(scores.items(), key=lambda kv: kv[1], reverse=True)[:limit])
            return top, "vector"

    terms = list(_tokenize(query_text))[:20]
    if not terms:
        return scores, "lexical"

    for norm, hay in index.get("lexical_rows", []):
        hits = sum(1 for t in terms if t in hay)
        if hits > 0:
            sim = min(0.98, hits / max(3, min(len(terms), 10)))
            if sim > scores.get(norm, 0.0):
                scores[norm] = round(sim, 4)

    top = dict(sorted(scores.items(), key=lambda kv: kv[1], reverse=True)[:limit])
    return top, "lexical"


def save_skill_index_cache(indexed: list[dict[str, Any]]) -> None:
    """Persist lightweight pre-tokenized skill metadata for sub-50ms overlap queries."""
    try:
        os.makedirs(os.path.dirname(SKILL_INDEX_CACHE), exist_ok=True)
        serializable = []
        for item in indexed:
            serializable.append({
                "name": item["name"],
                "norm_name": item["norm_name"],
                "title": item.get("title", ""),
                "description": item.get("description", ""),
                "category": item.get("category", "GENERAL"),
                "path": item["path"],
                "rel_path": item["rel_path"],
                "root": item.get("root", "workspace"),
                "tokens": sorted(item.get("tokens", ())),
            })
        with open(SKILL_INDEX_CACHE, "w", encoding="utf-8") as cf:
            json.dump({"generated_at": _time.time(), "skills": serializable}, cf)
    except OSError:
        pass


def load_skill_index_cached(
    roots: list[tuple[str, str]] | None = None,
    max_age_s: int = CACHE_TTL_SECONDS,
) -> list[dict[str, Any]]:
    """Return cached tokenized skill index when fresh and default roots are used; else scan disk."""
    if roots is not None:
        return scan_all_skill_roots(roots=roots)
    if os.path.isfile(SKILL_INDEX_CACHE):
        try:
            if (_time.time() - os.path.getmtime(SKILL_INDEX_CACHE)) <= max_age_s:
                with open(SKILL_INDEX_CACHE, "r", encoding="utf-8") as cf:
                    payload = json.load(cf)
                skills = payload.get("skills") or []
                if skills:
                    for s in skills:
                        s["tokens"] = set(s.get("tokens", []))
                    return skills
        except Exception:
            pass
    fresh = scan_all_skill_roots()
    save_skill_index_cache(fresh)
    return fresh


def find_overlapping_skills(
    query_text: str,
    candidate_name: str = "",
    candidate_content: str = "",
    limit: int = 5,
    roots: list[tuple[str, str]] | None = None,
    indexed_skills: list[dict[str, Any]] | None = None,
    preloaded_mem_rows: dict[str, Any] | list[tuple[str, str]] | None = None,
) -> dict[str, Any]:
    """Compare candidate text/name against all indexed local skills and openmemory.db."""
    indexed = indexed_skills if indexed_skills is not None else load_skill_index_cached(roots=roots)
    combined_text = f"{candidate_name} {query_text} {candidate_content[:2500]}"
    query_tokens = _tokenize(combined_text)
    cand_norm = _normalize_name(candidate_name)
    mem_scores, mem_backend = _query_openmemory_skills(combined_text, limit=25, preloaded_index=preloaded_mem_rows)

    scored: list[dict[str, Any]] = []
    for item in indexed:
        item_norm = item["norm_name"]
        name_sim = _name_similarity(cand_norm, item_norm)

        shared = sorted(query_tokens & item["tokens"])
        union_count = len(query_tokens | item["tokens"]) or 1
        jaccard = len(shared) / union_count
        q_denom = max(5, len(query_tokens))
        doc_denom = max(15, len(item["tokens"]))
        lexical_sim = 0.50 * (len(shared) / q_denom) + 0.25 * (len(shared) / doc_denom) + 0.25 * jaccard
        mem_sim = mem_scores.get(item_norm, 0.0)

        if mem_backend == "vector":
            blended = (0.25 * name_sim + 0.35 * lexical_sim + 0.40 * mem_sim) * 100.0 if cand_norm else (0.45 * lexical_sim + 0.55 * mem_sim) * 100.0
        else:
            blended = (0.30 * name_sim + 0.50 * lexical_sim + 0.20 * mem_sim) * 100.0 if cand_norm else (0.65 * lexical_sim + 0.35 * mem_sim) * 100.0

        raw_score = max(
            name_sim * 100.0 if name_sim >= 0.85 else 0.0,
            blended,
        )
        similarity = int(round(min(99.0 if name_sim < 1.0 else 100.0, max(0.0, raw_score))))

        if similarity < 20 and name_sim < 0.65:
            continue

        if (cand_norm and cand_norm == item_norm) and similarity >= 85:
            match_type = "EXACT_MATCH"
        elif cand_norm and cand_norm == item_norm:
            match_type = "NAME_COLLISION"
        elif similarity >= 68:
            match_type = "HIGH_OVERLAP"
        elif similarity >= 45:
            match_type = "PARTIAL_OVERLAP"
        else:
            match_type = "LOW_OVERLAP"

        if match_type == "EXACT_MATCH":
            action = "SKIP"
        elif match_type in ("NAME_COLLISION", "HIGH_OVERLAP") or similarity >= 50:
            action = "MERGE"
        else:
            action = "IMPORT_NEW"

        scored.append({
            "name": item["name"],
            "root": item["root"],
            "category": item["category"],
            "path": item["rel_path"],
            "abs_path": item["path"],
            "description": item["description"][:180],
            "similarity": similarity,
            "match_type": match_type,
            "action": action,
            "shared_terms": shared[:10],
            "openmemory_score": round(mem_sim, 3),
        })

    scored.sort(key=lambda r: (r["similarity"], r["openmemory_score"], len(r["shared_terms"])), reverse=True)
    top_matches = scored[:limit]

    best = top_matches[0] if top_matches else None
    overall_action = "IMPORT_NEW"
    if best:
        if best["match_type"] == "EXACT_MATCH" or best["similarity"] >= 85:
            overall_action = "SKIP"
        elif best["action"] == "MERGE" or best["similarity"] >= 50:
            overall_action = "MERGE"

    return {
        "indexed_count": len(indexed),
        "openmemory_hits": len(mem_scores),
        "openmemory_backend": mem_backend,
        "recommended_action": overall_action,
        "matches": top_matches,
    }


def extract_net_new_sections(incoming_md: str, existing_md: str) -> list[dict[str, Any]]:
    """Return incoming Markdown sections whose heading or content lines are net-new relative to existing_md."""
    existing_norm_lines = {
        re.sub(r"\s+", " ", line.strip().lower())
        for line in existing_md.splitlines()
        if len(line.strip()) >= 12
    }

    body = re.sub(r"^---\s*\n[\s\S]*?\n---\s*\n?", "", incoming_md).strip()
    parts = re.split(r"(?=^#{2,3}\s+)", body, flags=re.MULTILINE)

    net_new: list[dict[str, Any]] = []
    for block in parts:
        block = block.strip()
        if not block:
            continue
        lines = block.splitlines()
        heading = lines[0].lstrip("#").strip() if lines[0].startswith("#") else "Overview & Notes"
        content_lines = lines[1:] if lines[0].startswith("#") else lines

        new_lines = []
        for l in content_lines:
            norm_l = re.sub(r"\s+", " ", l.strip().lower())
            if not norm_l:
                if new_lines and new_lines[-1] != "":
                    new_lines.append("")
                continue
            if len(norm_l) < 12 or norm_l not in existing_norm_lines:
                new_lines.append(l)

        meaningful = [l for l in new_lines if l.strip()]
        if meaningful:
            net_new.append({
                "heading": heading,
                "line_count": len(meaningful),
                "content": "\n".join(new_lines).strip(),
            })

    return net_new


def merge_skill_content(existing_md: str, incoming_md: str, source_repo: str) -> tuple[str, list[str]]:
    """Weave only net-new Markdown sections from incoming_md into existing_md without losing existing guidance."""
    sections = extract_net_new_sections(incoming_md, existing_md)
    if not sections:
        return existing_md, []

    merged_headings = [s["heading"] for s in sections]
    rendered_blocks = [f"\n\n## Merged Capabilities ({source_repo})"]
    for sec in sections:
        rendered_blocks.append(f"\n### {sec['heading']}\n\n{sec['content']}")

    merged = existing_md.rstrip() + "\n" + "\n".join(rendered_blocks).rstrip() + "\n"
    return merged, merged_headings


def inspect_repo_context(repo_dir: str) -> dict[str, Any]:
    """Inspect repo dependencies, Windows feasibility, and potentially dangerous script patterns."""
    files_found: list[str] = []
    dependencies: list[str] = []
    security_warnings: list[dict[str, str]] = []
    has_scripts = False
    linux_only_hints: list[str] = []

    for root, dirs, files in os.walk(repo_dir):
        dirs[:] = [d for d in dirs if d not in {".git", "node_modules", "__pycache__", ".venv"}]
        for fn in files:
            full = os.path.join(root, fn)
            rel = os.path.relpath(full, repo_dir).replace("\\", "/")
            files_found.append(rel)
            lower = fn.lower()

            if lower.endswith((".py", ".js", ".ts", ".mjs", ".ps1", ".sh")):
                has_scripts = True
            if lower in ("dockerfile", "docker-compose.yml", "docker-compose.yaml") or lower.endswith(".sh"):
                linux_only_hints.append(rel)

            if lower == "requirements.txt":
                try:
                    with open(full, "r", encoding="utf-8", errors="ignore") as f:
                        for line in f:
                            pkg = line.strip()
                            if pkg and not pkg.startswith("#"):
                                dependencies.append(pkg.split("==")[0].split(">=")[0].strip())
                except OSError:
                    pass
            elif lower == "package.json":
                try:
                    with open(full, "r", encoding="utf-8", errors="ignore") as f:
                        pkg_json = json.load(f)
                        for dep in list((pkg_json.get("dependencies") or {}).keys())[:15]:
                            dependencies.append(dep)
                except Exception:
                    pass
            elif lower == "pyproject.toml":
                dependencies.append("pyproject.toml")

            if lower.endswith((".py", ".js", ".ts", ".mjs", ".sh", ".ps1", ".md", ".yaml", ".yml", ".json")):
                try:
                    if os.path.getsize(full) <= 150_000:
                        with open(full, "r", encoding="utf-8", errors="ignore") as f:
                            text = f.read()
                        for severity, pattern, reason in SECURITY_PATTERNS:
                            if pattern.search(text):
                                security_warnings.append({
                                    "severity": severity,
                                    "file": rel,
                                    "reason": reason,
                                })
                except OSError as read_err:
                    security_warnings.append({
                        "severity": "HIGH",
                        "file": rel,
                        "reason": f"Blocked by host security / AV or unreadable ({type(read_err).__name__}: {read_err})",
                    })

    has_ps_or_py = any(f.lower().endswith((".py", ".ps1", ".js", ".mjs", ".ts")) for f in files_found)
    sh_only = bool(linux_only_hints) and not has_ps_or_py
    windows_compatible = not sh_only

    return {
        "file_count": len(files_found),
        "has_scripts": has_scripts,
        "has_readme": any(f.lower() == "readme.md" for f in files_found),
        "dependencies": sorted(set(dependencies))[:20],
        "windows_compatible": windows_compatible,
        "portability_notes": (
            "Contains shell/Docker files without native Windows/Python/Node wrappers."
            if sh_only else
            "Compatible with Windows host (markdown or Python/Node/PowerShell)."
        ),
        "security_warnings": security_warnings[:20],
    }


def main():
    parser = argparse.ArgumentParser(description="Skill Overlap & Repository Feasibility Analyzer")
    parser.add_argument("--query", required=True, help="Query text (mission description, skill text, or topic)")
    parser.add_argument("--name", default="", help="Optional candidate skill name")
    parser.add_argument("--top", type=int, default=5, help="Max overlapping skills to return")
    parser.add_argument("--json", action="store_true", help="Emit JSON payload")
    args = parser.parse_args()

    result = find_overlapping_skills(
        query_text=args.query,
        candidate_name=args.name,
        limit=max(1, min(args.top, 20)),
    )

    if args.json:
        print(json.dumps(result, indent=2))
    else:
        print(
            f"Indexed: {result['indexed_count']} skills | Backend: {result['openmemory_backend']} "
            f"| Hits: {result['openmemory_hits']} | Action: {result['recommended_action']}"
        )
        for m in result["matches"]:
            print(f"- {m['name']} [{m['root']}] {m['similarity']}% (mem={m['openmemory_score']}) ({m['match_type']} -> {m['action']}) | {m['path']}")


if __name__ == "__main__":
    main()
