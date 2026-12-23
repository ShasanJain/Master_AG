import os
import sqlite3
import sys
import tempfile
import unittest
from unittest import mock

EXEC_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if EXEC_DIR not in sys.path:
    sys.path.insert(0, EXEC_DIR)

import llm_router
import token_tracker
import vector_memory


class TestEfficiencyAndRouter(unittest.TestCase):
    def setUp(self):
        self.tmp_dir = tempfile.TemporaryDirectory()
        self.tokens_db = os.path.join(self.tmp_dir.name, "tokens.db")
        self.mem_db = os.path.join(self.tmp_dir.name, "openmemory.db")
        self.orig_mem_db = vector_memory.DB_PATH
        vector_memory.DB_PATH = self.mem_db

    def tearDown(self):
        vector_memory.DB_PATH = self.orig_mem_db
        self.tmp_dir.cleanup()

    def test_llm_router_gemini_openai_fallback_and_rate_card_cost(self):
        with mock.patch.dict(
            os.environ,
            {"GEMINI_API_KEY": "test-gemini-key", "OPENAI_API_KEY": "test-openai-key"},
            clear=False,
        ):
            def fake_http(url, payload, headers=None, timeout=60, bypass_proxy=False):
                if "generativelanguage.googleapis.com" in url:
                    raise RuntimeError("Simulated primary failure")
                return {
                    "model": "gpt-4o-mini",
                    "choices": [{"message": {"content": "Router reply ok"}}],
                    "usage": {"prompt_tokens": 1000, "completion_tokens": 500},
                }

            with mock.patch.object(llm_router, "_http_json", side_effect=fake_http):
                res = llm_router.chat_complete(
                    [{"role": "user", "content": "hi"}],
                    provider="gemini",
                    model="gemini-2.5-flash",
                    fallback_providers=["openai"],
                    execution_id="exec_router_1",
                    db_path=self.tokens_db,
                )

        self.assertTrue(res["ok"])
        self.assertEqual(res["provider"], "openai")
        self.assertTrue(res["fallback_used"])
        self.assertEqual(res["prompt_tokens"], 1000)
        self.assertEqual(res["completion_tokens"], 500)

        # Without rate card: cost_usd stays None and cost_tracking unavailable
        tel_unpriced = token_tracker.query_token_telemetry(range_key="all", db_path=self.tokens_db)
        self.assertFalse(tel_unpriced["cost_tracking"]["available"])
        self.assertIsNone(tel_unpriced["by_model"][0]["cost_usd"])

        # With explicit rate card: cost_usd calculates deterministically
        token_tracker.set_rate_card("openai", "gpt-4o-mini", 0.15, 0.60, source_note="verified", db_path=self.tokens_db)
        tel_priced = token_tracker.query_token_telemetry(range_key="all", db_path=self.tokens_db)
        self.assertTrue(tel_priced["cost_tracking"]["available"])
        # (1000/1e6)*0.15 + (500/1e6)*0.60 = 0.00015 + 0.00030 = 0.00045
        self.assertAlmostEqual(tel_priced["by_model"][0]["cost_usd"], 0.00045, places=6)

    def test_vector_memory_lexical_fallback_and_exact_dedupe(self):
        conn = sqlite3.connect(self.mem_db)
        conn.execute(
            "CREATE TABLE memories (id TEXT PRIMARY KEY, user_id TEXT, content TEXT, primary_sector TEXT, meta TEXT, created_at REAL)"
        )
        conn.execute("CREATE TABLE vectors (id TEXT PRIMARY KEY, sector TEXT, v BLOB)")
        conn.execute(
            "INSERT INTO memories VALUES (?, ?, ?, ?, ?, ?)",
            ("m1", "jack", "Telemetry dashboard Playwright test rule", "procedural", '{"skill_name":"qa-test"}', 100.0),
        )
        conn.execute(
            "INSERT INTO memories VALUES (?, ?, ?, ?, ?, ?)",
            ("m2", "jack", "Telemetry dashboard Playwright test rule", "procedural", '{"skill_name":"qa-test"}', 90.0),
        )
        conn.execute("INSERT INTO vectors VALUES ('m1', 'procedural', X'00')")
        conn.execute("INSERT INTO vectors VALUES ('m2', 'procedural', X'00')")
        conn.commit()
        conn.close()

        hits = vector_memory._lexical_fallback_search("Playwright telemetry", user_id="jack", limit=5)
        self.assertEqual(len(hits), 2)
        self.assertEqual(hits[0]["meta"]["skill_name"], "qa-test")

        rep = vector_memory.dedupe_memories(apply=True, user_id="jack")
        self.assertEqual(rep["duplicates"], 1)
        self.assertEqual(rep["removed"], 1)

        conn = sqlite3.connect(self.mem_db)
        remaining = conn.execute("SELECT id FROM memories").fetchall()
        conn.close()
        self.assertEqual(remaining, [("m1",)])


if __name__ == "__main__":
    unittest.main(verbosity=2)
