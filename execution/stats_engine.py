import argparse
import json
import os
import sqlite3
import time

from execution_ledger import query_executions
from token_tracker import DEFAULT_DB_PATH, query_token_telemetry

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DB_PATH = DEFAULT_DB_PATH


def get_stats():
    # 1. Missions and Top Skills from canonical execution ledger (tokens.db:executions)
    exec_data = query_executions(range_key="all", limit=500, db_path=DB_PATH)
    missions_count = exec_data["total"]
    top_skills = [s["skill"] for s in exec_data["top_skills"][:3]]

    # 2. Live Token Efficiency from tokens.db (excluding legacy seeded_mock)
    token_eff = None
    live_tokens_24h = 0
    if os.path.exists(DB_PATH):
        try:
            tel = query_token_telemetry(range_key="24h", include_mock=False, db_path=DB_PATH)
            s = tel["summary"]
            pt = s.get("prompt_tokens", 0)
            ct = s.get("completion_tokens", 0)
            live_tokens_24h = s.get("total_tokens", 0)
            if s.get("total_records", 0) > 0 and pt > 0:
                token_eff = round(min(100.0, (ct / max(pt + ct, 1)) * 100.0), 1)
        except Exception:
            token_eff = None

    # 3. Host Uptime via psutil (honest null when psutil missing)
    display_uptime = None
    try:
        import psutil
        uptime_sec = max(0, time.time() - psutil.boot_time())
        uptime_hrs = int(uptime_sec / 3600)
        display_uptime = "< 1" if uptime_hrs < 1 else str(uptime_hrs)
    except Exception:
        display_uptime = None

    # 4. Registry Count (Python modules in execution folder)
    registry_count = 0
    execution_dir = os.path.join(BASE_DIR, "execution")
    if os.path.exists(execution_dir):
        registry_count = len([f for f in os.listdir(execution_dir) if f.endswith(".py")])

    # 5. Memory Node Count from canonical Master_AG/openmemory.db
    memory_nodes = None
    db_path_om = os.environ.get("JACK_OPENMEMORY_DB", os.path.join(BASE_DIR, "openmemory.db"))
    if os.path.exists(db_path_om):
        try:
            conn = sqlite3.connect(db_path_om)
            cur = conn.cursor()
            cur.execute("SELECT COUNT(*) FROM memories")
            memory_nodes = int(cur.fetchone()[0])
            conn.close()
        except Exception:
            memory_nodes = None

    return {
        "registry": registry_count,
        "missions": missions_count,
        "efficiency": token_eff,
        "liveTokens24h": live_tokens_24h,
        "uptime": display_uptime,
        "topSkills": top_skills,
        "memoryNodes": memory_nodes,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--json", action="store_true", help="Output JSON")
    args = parser.parse_args()

    stats = get_stats()
    if args.json:
        print(json.dumps(stats))
    else:
        import pprint
        pprint.pprint(stats)
