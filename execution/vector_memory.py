import os
import sys
import json
import logging
import asyncio
import io

# Fix Windows encoding issues
if sys.platform == "win32":
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

from dotenv import load_dotenv

# Load .env first
load_dotenv()

# Set environment variables
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DB_PATH = os.path.join(BASE_DIR, "openmemory.db")
os.environ["OM_EMBED_KIND"] = os.getenv("OM_EMBED_KIND", "ollama")
os.environ["OM_VEC_DIM"] = os.getenv("OM_VEC_DIM", "768")
os.environ["OM_DATABASE_URL"] = f"sqlite:///{DB_PATH}"

# Bypass HTTP proxy for local Ollama embedding calls
for _proxy_var in ("NO_PROXY", "no_proxy"):
    _cur = os.environ.get(_proxy_var, "")
    _parts = [p.strip() for p in _cur.split(",") if p.strip()]
    for _host in ("localhost", "127.0.0.1"):
        if _host not in _parts:
            _parts.append(_host)
    os.environ[_proxy_var] = ",".join(_parts)

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(message)s')

def _patch_httpx_timeout():
    """Raise OpenMemory's default 5s Ollama httpx timeout to prevent cold-load ReadTimeouts."""
    try:
        import httpx
        if not getattr(httpx.AsyncClient.__init__, "_jack_patched", False):
            _orig_init = httpx.AsyncClient.__init__
            def _patched_init(self, *args, **kwargs):
                if kwargs.get("timeout") is None:
                    kwargs["timeout"] = httpx.Timeout(30.0, connect=5.0)
                return _orig_init(self, *args, **kwargs)
            _patched_init._jack_patched = True
            httpx.AsyncClient.__init__ = _patched_init
    except Exception:
        pass


def get_memory():
    """Initialize OpenMemory client."""
    _patch_httpx_timeout()
    from openmemory.client import Memory
    return Memory()

def load_config():
    """Load memory configuration."""
    config_path = os.path.join(BASE_DIR, "config", "memory_config.json")
    if os.path.exists(config_path):
        with open(config_path, 'r') as f:
            return json.load(f)
    return {
        "embed_kind": os.getenv("OM_EMBED_KIND", "ollama"),
        "vec_dim": int(os.getenv("OM_VEC_DIM", 768)),
        "ollama_model": os.getenv("OM_OLLAMA_EMBEDDING_MODEL", "nomic-embed-text")
    }

async def store_memory(text: str, user_id: str = "jack", sector: str = "semantic", tags: list = None):
    """Store a memory with specific metadata."""
    mem = get_memory()
    metadata = {
        "sector": sector,
        "stored_at": asyncio.get_event_loop().time(),
        "source": "jack-cli",
        "tags": tags or []
    }
    result = await mem.add(text, user_id=user_id, meta=metadata)
    return result

async def forget_memory(memory_id: str):
    """Delete a memory."""
    mem = get_memory()
    await mem.delete(memory_id)

async def update_meta(memory_id: str, key: str, value: bool):
    """Patch metadata of an existing memory directly in sqlite."""
    import sqlite3
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute("SELECT meta FROM memories WHERE id = ?", (memory_id,))
        row = cursor.fetchone()
        if not row:
            conn.close()
            return False
            
        meta = {}
        if row[0]:
            try: meta = json.loads(row[0])
            except: pass
            
        meta[key] = value
        
        cursor.execute("UPDATE memories SET meta = ? WHERE id = ?", (json.dumps(meta), memory_id))
        conn.commit()
        conn.close()
        return True
    except Exception as e:
        import sys
        print(f"Update error: {e}", file=sys.stderr)
        return False

async def list_memories(user_id: str = "jack"):
    """List all memories for a user."""
    mem = get_memory()
    results = await mem.search("*", user_id=user_id, limit=100)
    return results

def _lexical_fallback_search(query: str, user_id: str = "jack", limit: int = 100):
    """Keyword scoring fallback over openmemory.db when Ollama embeddings are unavailable."""
    import sqlite3
    if not os.path.exists(DB_PATH):
        return []
    terms = [t.strip().lower() for t in query.split() if len(t.strip()) >= 2]
    conn = sqlite3.connect(DB_PATH)
    try:
        cur = conn.cursor()
        cur.execute(
            "SELECT id, content, primary_sector, meta FROM memories WHERE user_id = ? LIMIT 3000",
            (user_id,),
        )
        scored = []
        for mid, content, sector, meta_raw in cur.fetchall():
            hay_content = (content or "").lower()
            hay_meta = (meta_raw or "").lower()
            if not terms:
                score = 1
            else:
                score = sum((2 if t in hay_meta else 0) + (1 if t in hay_content else 0) for t in terms)
            if score > 0:
                try:
                    meta = json.loads(meta_raw) if meta_raw else {}
                except Exception:
                    meta = {}
                if "sector" not in meta and sector:
                    meta["sector"] = sector
                dist = round(max(0.05, 1.0 - min(0.95, score / max(1, len(terms) * 3))), 4)
                scored.append((score, {"id": mid, "content": content, "meta": meta, "metadata": meta, "distance": dist}))
        scored.sort(key=lambda x: x[0], reverse=True)
        return [item for _, item in scored[:limit]]
    finally:
        conn.close()


async def recall_memory(query: str, user_id: str = "jack", limit: int = 100):
    """Semantic search with retry on cold timeout and lexical SQLite fallback."""
    mem = get_memory()
    for attempt in range(2):
        try:
            return await mem.search(query, user_id=user_id, limit=limit)
        except Exception as exc:
            if attempt == 0 and "timeout" in type(exc).__name__.lower():
                continue
            logging.warning(f"Semantic search unavailable ({type(exc).__name__}); falling back to SQLite lexical index.")
            return _lexical_fallback_search(query, user_id=user_id, limit=limit)
    return _lexical_fallback_search(query, user_id=user_id, limit=limit)


def dedupe_memories(apply: bool = False, user_id: str = "jack"):
    """Identify or remove exact duplicate memory content rows in openmemory.db."""
    import sqlite3
    import hashlib
    if not os.path.exists(DB_PATH):
        return {"error": "openmemory.db missing", "duplicates": 0, "removed": 0}
    conn = sqlite3.connect(DB_PATH)
    try:
        cur = conn.cursor()
        rows = cur.execute(
            "SELECT id, content, created_at FROM memories WHERE user_id = ? ORDER BY created_at DESC, rowid DESC",
            (user_id,),
        ).fetchall()
        seen = {}
        dup_ids = []
        for mid, content, _ in rows:
            digest = hashlib.sha256((content or "").strip().encode("utf-8")).hexdigest()
            if digest in seen:
                dup_ids.append(mid)
            else:
                seen[digest] = mid
        removed = 0
        if apply and dup_ids:
            placeholders = ",".join("?" * len(dup_ids))
            cur.execute(f"DELETE FROM vectors WHERE id IN ({placeholders})", dup_ids)
            cur.execute(f"DELETE FROM memories WHERE id IN ({placeholders})", dup_ids)
            conn.commit()
            removed = len(dup_ids)
        return {"scanned": len(rows), "unique": len(seen), "duplicates": len(dup_ids), "removed": removed}
    finally:
        conn.close()

async def purge_memories(sector: str = None, user_id: str = "jack"):
    """Purge memories. If sector is None, purge all."""
    mem = get_memory()
    results = await mem.search("*", user_id=user_id, limit=1000)
    deleted_count = 0
    for r in results:
        sec = r.get('metadata', {}).get('sector') or r.get('primary_sector', 'unknown')
        if sector is None or sec == sector:
            await mem.delete(r['id'])
            deleted_count += 1
    return deleted_count

async def get_stats(user_id: str = "jack"):
    """Get memory statistics bypassing expensive embedding calls."""
    import sqlite3
    sectors = {}
    total = 0
    if os.path.exists(DB_PATH):
        try:
            conn = sqlite3.connect(DB_PATH)
            cursor = conn.cursor()
            cursor.execute("SELECT primary_sector, meta FROM memories WHERE user_id = ?", (user_id,))
            rows = cursor.fetchall()
            for row in rows:
                sec = row[0]
                meta_str = row[1]
                if meta_str:
                    try:
                        meta = json.loads(meta_str)
                        if meta.get('sector'):
                            sec = meta['sector']
                    except:
                        pass
                if not sec: sec = 'unknown'
                sectors[sec] = sectors.get(sec, 0) + 1
                total += 1
            conn.close()
        except Exception as e:
            pass
    return {"total": total, "sectors": sectors}

async def list_paginated(limit: int = 12, offset: int = 0, sector: str = None, search: str = None, user_id: str = "jack"):
    """Get paginated memories bypassing expensive embedding calls, directly from sqlite."""
    import sqlite3
    if not os.path.exists(DB_PATH):
        return {"items": [], "total": 0}
        
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        query = "SELECT id, content, meta, primary_sector FROM memories WHERE user_id = ?"
        count_query = "SELECT COUNT(*) FROM memories WHERE user_id = ?"
        params = [user_id]
        
        if sector and sector != 'all':
            query += " AND primary_sector = ?"
            count_query += " AND primary_sector = ?"
            params.append(sector)
            
        if search:
            query += " AND content LIKE ?"
            count_query += " AND content LIKE ?"
            params.append(f"%{search}%")
            
        query += " ORDER BY id DESC LIMIT ? OFFSET ?"
        
        cursor.execute(count_query, params)
        total = cursor.fetchone()[0]
        
        cursor.execute(query, params + [limit, offset])
        rows = cursor.fetchall()
        
        items = []
        for row in rows:
            meta = {}
            if row[2]:
                try:
                    meta = json.loads(row[2])
                except: pass
            items.append({
                "id": row[0],
                "content": row[1],
                "metadata": meta,
                "sector": row[3]
            })
            
        conn.close()
        return {"items": items, "total": total}
    except Exception as e:
        return {"error": str(e), "items": [], "total": 0}

if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    sub = parser.add_subparsers(dest="command")
    
    p_store = sub.add_parser("store")
    p_store.add_argument("text")
    p_store.add_argument("--sector", default="semantic")
    
    p_list = sub.add_parser("list")
    p_list.add_argument("--json", action="store_true")
    
    p_list_paginated = sub.add_parser("list_paginated")
    p_list_paginated.add_argument("--limit", type=int, default=12)
    p_list_paginated.add_argument("--offset", type=int, default=0)
    p_list_paginated.add_argument("--sector", default=None)
    p_list_paginated.add_argument("--search", default=None)
    
    p_stats = sub.add_parser("stats")
    
    p_forget = sub.add_parser("forget")
    p_forget.add_argument("memory_id")
    
    p_update = sub.add_parser("update")
    p_update.add_argument("memory_id")
    p_update.add_argument("key")
    p_update.add_argument("value")
    
    p_purge = sub.add_parser("purge")
    p_purge.add_argument("--sector", default=None)
    p_purge.add_argument("--all", action="store_true")
    
    p_recall = sub.add_parser("recall")
    p_recall.add_argument("query")
    p_recall.add_argument("--limit", type=int, default=100)
    
    # Add search alias mapping to recall
    p_search = sub.add_parser("search")
    p_search.add_argument("query")
    p_search.add_argument("--limit", type=int, default=100)

    p_dedupe = sub.add_parser("dedupe")
    p_dedupe.add_argument("--apply", action="store_true")
    
    args = parser.parse_args()
    
    if args.command == "store":
        asyncio.run(store_memory(args.text, sector=args.sector))
        print(f"Stored in {args.sector}.")
    elif args.command == "list":
        res = asyncio.run(list_memories())
        if args.json:
            print(json.dumps([{
                "id": r.get("id"),
                "content": r.get("content"),
                "metadata": r.get("metadata") or r.get("meta") or {}
            } for r in res]))
        else:
            for r in res:
                sec = r.get('metadata', {}).get('sector') or r.get('primary_sector', 'unknown')
                print(f"[{sec.upper()}] {r.get('content')}")
    elif args.command == "list_paginated":
        res = asyncio.run(list_paginated(limit=args.limit, offset=args.offset, sector=args.sector, search=args.search))
        print(json.dumps(res))
    elif args.command == "stats":
        res = asyncio.run(get_stats())
        print(json.dumps(res))
    elif args.command == "forget":
        asyncio.run(forget_memory(args.memory_id))
        print(f"Deleted memory {args.memory_id}")
    elif args.command == "update":
        val = args.value.lower() == 'true'
        success = asyncio.run(update_meta(args.memory_id, args.key, val))
        print(json.dumps({"success": success}))
    elif args.command == "purge":
        sec = args.sector if not args.all else None
        count = asyncio.run(purge_memories(sector=sec))
        print(f"Purged {count} memories.")
    elif args.command in ["recall", "search"]:
        res = asyncio.run(recall_memory(args.query, limit=args.limit))
        print(json.dumps([{
            "id": r.get("id"),
            "content": r.get("content"),
            "metadata": r.get("metadata") or r.get("meta") or {}
        } for r in res]))
    elif args.command == "dedupe":
        print(json.dumps(dedupe_memories(apply=args.apply)))
