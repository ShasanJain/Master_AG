"""
Fast Multi-Root Skill Embedder & Vector Backfill
==============================================
Indexes one canonical markdown file per unique skill across all skill roots
into openmemory.db with dense structured summaries, prunes duplicate skill
rows, replaces stale hashes in-place, and backfills missing vector rows.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import sqlite3
import sys
import time
import uuid

import numpy as np
import requests

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if BASE_DIR not in sys.path:
    sys.path.append(BASE_DIR)

from execution.skill_overlap import save_skill_index_cache, scan_all_skill_roots

OPENMEMORY_DB = os.path.join(BASE_DIR, "openmemory.db")
OLLAMA_BASE = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434").rstrip("/")
OLLAMA_EMBED_URL = f"{OLLAMA_BASE}/api/embeddings"
OLLAMA_BATCH_EMBED_URL = f"{OLLAMA_BASE}/api/embed"
EMBED_MODEL = os.getenv("OM_OLLAMA_EMBEDDING_MODEL", "nomic-embed-text")

_SESSION = requests.Session()
_SESSION.trust_env = False


def get_hash(content: str) -> str:
    return hashlib.md5(content.encode("utf-8", errors="ignore")).hexdigest()


def _simhash(text: str) -> str:
    """Compute 64-bit token simhash formatted as 16 lowercase hex chars."""
    bits = [0] * 64
    for tok in re.findall(r"[a-z0-9]{2,}", (text or "").lower())[:250]:
        digest = hashlib.md5(tok.encode("utf-8")).digest()
        val = int.from_bytes(digest[:8], "little")
        for i in range(64):
            bits[i] += 1 if ((val >> i) & 1) else -1
    out = 0
    for i, w in enumerate(bits):
        if w > 0:
            out |= (1 << i)
    return f"{out:016x}"


def _fetch_embedding(text: str) -> np.ndarray | None:
    try:
        resp = _SESSION.post(
            OLLAMA_EMBED_URL,
            json={"model": EMBED_MODEL, "prompt": text[:5500]},
            timeout=15.0,
        )
        if not resp.ok:
            return None
        emb = resp.json().get("embedding")
        if not emb:
            return None
        arr = np.asarray(emb, dtype="<f4")
        norm = float(np.linalg.norm(arr))
        return (arr / norm).astype("<f4") if norm > 0.0 else arr
    except Exception:
        return None


def _fetch_embeddings_batch(texts: list[str], batch_size: int = 24) -> list[np.ndarray | None]:
    """Use Ollama batch /api/embed endpoint when available; falls back to per-item cleanly."""
    results: list[np.ndarray | None] = []
    for i in range(0, len(texts), batch_size):
        chunk = [t[:5500] for t in texts[i:i + batch_size]]
        try:
            resp = _SESSION.post(
                OLLAMA_BATCH_EMBED_URL,
                json={"model": EMBED_MODEL, "input": chunk},
                timeout=30.0,
            )
            if resp.ok:
                embs = resp.json().get("embeddings") or []
                if len(embs) == len(chunk):
                    for emb in embs:
                        arr = np.asarray(emb, dtype="<f4")
                        norm = float(np.linalg.norm(arr))
                        results.append((arr / norm).astype("<f4") if norm > 0.0 else arr)
                    continue
        except Exception:
            pass
        for t in chunk:
            results.append(_fetch_embedding(t))
    return results


def _build_dense_skill_text(item: dict) -> str:
    headings = " | ".join(item.get("headings", [])[:12])
    return (
        f"Skill: {item['name']}\n"
        f"Category: {item.get('category', 'GENERAL')}\n"
        f"Description: {item.get('description', '')}\n"
        f"Sections: {headings}\n\n"
        f"{item.get('body_preview', '')[:3200]}"
    ).strip()


def _delete_memory_rows(cur: sqlite3.Cursor, mem_ids: list[str]) -> int:
    if not mem_ids:
        return 0
    placeholders = ",".join("?" * len(mem_ids))
    cur.execute(f"DELETE FROM vectors WHERE id IN ({placeholders})", mem_ids)
    cur.execute(f"DELETE FROM memories WHERE id IN ({placeholders})", mem_ids)
    return len(mem_ids)


def sync_skills_and_vectors(all_roots: bool = True, backfill_missing: bool = True, prune_duplicates: bool = True) -> dict:
    if not os.path.exists(OPENMEMORY_DB):
        return {"status": "error", "message": f"openmemory.db missing at {OPENMEMORY_DB}"}

    # Scan workspace-only or all 5 roots using canonical 1-file-per-skill selection
    if all_roots:
        skills = scan_all_skill_roots()
    else:
        skills = scan_all_skill_roots(roots=[("workspace", os.path.join(BASE_DIR, "skills"))])

    conn = sqlite3.connect(OPENMEMORY_DB)
    cur = conn.cursor()

    existing_by_skill: dict[str, list[tuple[str, str | None, int]]] = {}
    has_vector_ids = {row[0] for row in cur.execute("SELECT id FROM vectors").fetchall()}

    rows = cur.execute(
        """
        SELECT id, meta, COALESCE(updated_at, created_at, 0)
        FROM memories
        WHERE user_id = 'jack' AND (primary_sector = 'procedural' OR meta LIKE '%skill_name%')
        ORDER BY COALESCE(updated_at, created_at, 0) DESC, rowid DESC
        """
    ).fetchall()

    for mid, meta_raw, ts in rows:
        try:
            meta = json.loads(meta_raw) if meta_raw else {}
        except Exception:
            meta = {}
        sname = meta.get("skill_name")
        if sname:
            existing_by_skill.setdefault(sname.lower(), []).append((mid, meta.get("content_hash"), ts or 0))

    dups_removed = 0
    to_delete_ids: list[str] = []
    active_skill_map: dict[str, tuple[str, str | None]] = {}

    for sname_key, entries in existing_by_skill.items():
        # Prefer newest row that already has a vector
        entries.sort(key=lambda e: (1 if e[0] in has_vector_ids else 0, e[2]), reverse=True)
        keep_id, keep_hash, _ = entries[0]
        active_skill_map[sname_key] = (keep_id, keep_hash)
        if prune_duplicates and len(entries) > 1:
            to_delete_ids.extend(e[0] for e in entries[1:])

    if to_delete_ids:
        dups_removed = _delete_memory_rows(cur, to_delete_ids)

    added = 0
    updated = 0
    skipped = 0
    ollama_offline = False

    now_ms = int(time.time() * 1000)
    seen_skill_keys: set[str] = set()
    pending_upserts: list[tuple[dict, str, str, tuple[str, str | None] | None]] = []

    for item in skills:
        skill_key = item["name"].lower()
        if skill_key in seen_skill_keys:
            continue
        seen_skill_keys.add(skill_key)
        dense_text = _build_dense_skill_text(item)
        c_hash = get_hash(dense_text)

        existing = active_skill_map.get(skill_key)
        if existing and existing[1] == c_hash and existing[0] in has_vector_ids:
            skipped += 1
            continue
        pending_upserts.append((item, dense_text, c_hash, existing))

    if pending_upserts:
        batch_vecs = _fetch_embeddings_batch([p[1] for p in pending_upserts])
        for (item, dense_text, c_hash, existing), vec in zip(pending_upserts, batch_vecs):
            if vec is None:
                ollama_offline = True
                continue
            vec_bytes = vec.tobytes()
            dim = int(vec.shape[0])
            meta_obj = {
                "sector": "procedural",
                "content_hash": c_hash,
                "skill_name": item["name"],
                "root": item["root"],
                "category": item.get("category", "GENERAL"),
                "rel_path": item["rel_path"],
                "tags": ["skill", "procedural", item["root"]],
                "ingested_at": now_ms,
            }
            if existing:
                _delete_memory_rows(cur, [existing[0]])
                updated += 1
            else:
                added += 1

            new_id = str(uuid.uuid4())
            cur.execute(
                """
                INSERT INTO memories (
                    id, content, primary_sector, sectors, tags, simhash, meta, user_id,
                    created_at, updated_at, last_seen_at, salience, decay_lambda, version, mean_dim, mean_vec
                ) VALUES (?, ?, 'procedural', NULL, '[]', ?, ?, 'jack', ?, ?, ?, 0.4, 0.008, 1, ?, ?)
                """,
                (new_id, dense_text, _simhash(dense_text), json.dumps(meta_obj), now_ms, now_ms, now_ms, dim, vec_bytes),
            )
            cur.execute(
                "INSERT OR REPLACE INTO vectors (id, v, dim, sector, user_id) VALUES (?, ?, ?, 'procedural', 'jack')",
                (new_id, vec_bytes, dim),
            )
            has_vector_ids.add(new_id)

    backfilled = 0
    if backfill_missing and not ollama_offline:
        missing_rows = cur.execute(
            """
            SELECT id, content, COALESCE(primary_sector, 'semantic'), user_id
            FROM memories
            WHERE id NOT IN (SELECT id FROM vectors)
            LIMIT 300
            """
        ).fetchall()
        valid_missing = [(mid, content, sector, uid) for mid, content, sector, uid in missing_rows if (content or "").strip()]
        if valid_missing:
            backfill_vecs = _fetch_embeddings_batch([r[1] for r in valid_missing])
            for (mid, _, sector, uid), vec in zip(valid_missing, backfill_vecs):
                if vec is None:
                    ollama_offline = True
                    continue
                vec_bytes = vec.tobytes()
                dim = int(vec.shape[0])
                cur.execute(
                    "INSERT OR REPLACE INTO vectors (id, v, dim, sector, user_id) VALUES (?, ?, ?, ?, ?)",
                    (mid, vec_bytes, dim, sector, uid or "jack"),
                )
                cur.execute(
                    "UPDATE memories SET mean_dim = ?, mean_vec = ? WHERE id = ? AND mean_vec IS NULL",
                    (dim, vec_bytes, mid),
                )
                backfilled += 1

    conn.commit()
    total_mem = cur.execute("SELECT COUNT(*) FROM memories").fetchone()[0]
    total_vec = cur.execute("SELECT COUNT(*) FROM vectors").fetchone()[0]
    conn.close()
    if all_roots:
        save_skill_index_cache(skills)

    return {
        "status": "partial" if ollama_offline else "ok",
        "skills_scanned": len(skills),
        "added": added,
        "updated": updated,
        "skipped_unchanged": skipped,
        "duplicate_skill_rows_removed": dups_removed,
        "missing_vectors_backfilled": backfilled,
        "total_memories": total_mem,
        "total_vectors": total_vec,
    }


def main():
    parser = argparse.ArgumentParser(description="Multi-root deduplicated skill embedder & vector backfill")
    parser.add_argument("--workspace-only", action="store_true", help="Only scan Master_AG/skills/")
    parser.add_argument("--no-backfill", action="store_true", help="Skip backfilling non-skill missing vectors")
    parser.add_argument("--keep-duplicates", action="store_true", help="Do not prune duplicate skill_name rows")
    args = parser.parse_args()

    result = sync_skills_and_vectors(
        all_roots=not args.workspace_only,
        backfill_missing=not args.no_backfill,
        prune_duplicates=not args.keep_duplicates,
    )
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
