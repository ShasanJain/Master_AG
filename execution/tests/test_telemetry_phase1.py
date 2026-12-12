import json
import os
import sqlite3
import sys
import tempfile
import time
import unittest
from unittest import mock

EXEC_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if EXEC_DIR not in sys.path:
    sys.path.insert(0, EXEC_DIR)

import system_metrics
import telemetry_engine
import token_tracker


class TestTokenTrackerPhase1(unittest.TestCase):
    def setUp(self):
        self.tmp_dir = tempfile.TemporaryDirectory()
        self.db_path = os.path.join(self.tmp_dir.name, "tokens_test.db")

    def tearDown(self):
        self.tmp_dir.cleanup()

    def test_empty_db_never_auto_seeds_mock_data(self):
        token_tracker.init_db(self.db_path)
        tel = token_tracker.query_token_telemetry(range_key="all", db_path=self.db_path)
        self.assertEqual(tel["summary"]["total_records"], 0)
        self.assertEqual(tel["summary"]["total_tokens"], 0)
        self.assertEqual(tel["by_model"], [])
        self.assertEqual(tel["daily"], [])

    def test_migration_preserves_legacy_mock_rows_and_excludes_from_live_sums(self):
        # Simulate pre-v2 tokens.db schema containing historical mock rows
        conn = sqlite3.connect(self.db_path)
        conn.execute("""
            CREATE TABLE token_usage (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                model TEXT NOT NULL,
                prompt_tokens INTEGER NOT NULL,
                completion_tokens INTEGER NOT NULL,
                timestamp REAL NOT NULL
            )
        """)
        conn.execute(
            "INSERT INTO token_usage (model, prompt_tokens, completion_tokens, timestamp) VALUES (?, ?, ?, ?)",
            ("claude-3-5", 1000, 250, 1780728170.0),
        )
        conn.commit()
        conn.close()

        token_tracker.init_db(self.db_path)

        # Row stays preserved in DB, tagged as seeded_mock
        conn = sqlite3.connect(self.db_path)
        row = conn.execute("SELECT total_tokens, usage_source FROM token_usage").fetchone()
        conn.close()
        self.assertEqual(row, (1250, "seeded_mock"))

        live = token_tracker.query_token_telemetry(range_key="all", include_mock=False, db_path=self.db_path)
        self.assertEqual(live["summary"]["total_records"], 0)
        self.assertEqual(live["summary"]["legacy_mock_records_excluded"], 1)

        with_mock = token_tracker.query_token_telemetry(range_key="all", include_mock=True, db_path=self.db_path)
        self.assertEqual(with_mock["summary"]["total_records"], 1)
        self.assertEqual(with_mock["summary"]["total_tokens"], 1250)

    def test_reported_estimated_unavailable_and_aggregations(self):
        now = time.time()
        token_tracker.log_tokens(
            model="gemma4:latest",
            prompt_tokens=400,
            completion_tokens=100,
            execution_id="exec-1",
            mission_id="mission-alpha",
            provider="ollama",
            usage_source="reported",
            model_metadata={"temperature": 0.2},
            timestamp=now - 100,
            db_path=self.db_path,
        )
        token_tracker.log_tokens(
            model="llama3.2:latest",
            prompt_tokens=200,
            completion_tokens=50,
            execution_id="exec-2",
            mission_id="mission-beta",
            provider="ollama",
            usage_source="estimated",
            timestamp=now - 50,
            db_path=self.db_path,
        )
        token_tracker.log_tokens(
            model="external-unknown",
            prompt_tokens=None,
            completion_tokens=None,
            total_tokens=None,
            execution_id="exec-3",
            mission_id="mission-alpha",
            provider="custom",
            usage_source="reported",  # Must downgrade automatically to unavailable
            timestamp=now - 10,
            db_path=self.db_path,
        )

        tel = token_tracker.query_token_telemetry(range_key="24h", db_path=self.db_path)
        s = tel["summary"]
        self.assertEqual(s["total_records"], 3)
        self.assertEqual(s["reported_records"], 1)
        self.assertEqual(s["estimated_records"], 1)
        self.assertEqual(s["unavailable_records"], 1)
        self.assertEqual(s["prompt_tokens"], 600)
        self.assertEqual(s["completion_tokens"], 150)
        self.assertEqual(s["total_tokens"], 750)
        self.assertEqual(s["reported_tokens"], 500)
        self.assertEqual(s["estimated_tokens"], 250)
        self.assertFalse(tel["cost_tracking"]["available"])
        self.assertEqual(len(tel["daily"]), 1)
        self.assertEqual(len(tel["monthly"]), 1)

        # Model filter
        only_gemma = token_tracker.query_token_telemetry(
            range_key="all", model="gemma4:latest", db_path=self.db_path
        )
        self.assertEqual(only_gemma["summary"]["total_records"], 1)
        self.assertEqual(only_gemma["summary"]["total_tokens"], 500)

        # Mission filter
        alpha = token_tracker.query_token_telemetry(
            range_key="all", mission_id="mission-alpha", db_path=self.db_path
        )
        self.assertEqual(alpha["summary"]["total_records"], 2)
        self.assertEqual(alpha["summary"]["reported_records"], 1)
        self.assertEqual(alpha["summary"]["unavailable_records"], 1)


class TestSystemMetricsPhase1(unittest.TestCase):
    def test_collect_system_metrics_real_psutil(self):
        data = system_metrics.collect_system_metrics()
        self.assertIn("cpu", data)
        self.assertGreaterEqual(data["cpu"]["percent"], 0.0)
        self.assertGreater(data["memory"]["total_bytes"], 0)
        self.assertGreater(data["disk"]["total_bytes"], 0)
        self.assertIsInstance(data["uptime_seconds"], int)
        self.assertIn("gpu", data)
        self.assertIn("services", data)

    def test_gpu_unavailable_honest_when_no_nvidia_smi(self):
        with mock.patch("system_metrics.shutil.which", return_value=None):
            gpu = system_metrics._read_gpu_metrics()
        self.assertFalse(gpu["available"])
        self.assertEqual(gpu["availability"], "unavailable")
        self.assertEqual(gpu["devices"], [])


class TestTelemetryEnginePhase1(unittest.TestCase):
    def test_executions_missing_canonical_log_does_not_fabricate(self):
        with tempfile.TemporaryDirectory() as tmp:
            empty_db = os.path.join(tmp, "empty_tokens.db")
            res = telemetry_engine.query_executions(range_key="24h", db_path=empty_db, import_legacy=False)
            self.assertEqual(res["total"], 0)
            self.assertIsNone(res["success_rate"])
            self.assertEqual(res["records"], [])

    def test_quality_scan_finds_existing_pieces(self):
        q = telemetry_engine.get_quality_telemetry()
        self.assertGreaterEqual(q["summary"]["total_pieces"], 1)
        self.assertGreaterEqual(q["summary"]["structured_reports"], 1)
        for piece in q["pieces"]:
            if piece["structured_report_available"]:
                self.assertIn(piece["overall_result"], ("PASS", "FAIL"))
            elif piece["review_sheets"]:
                self.assertEqual(piece["overall_result"], "UNPARSED_REVIEW_ARTIFACTS")


if __name__ == "__main__":
    unittest.main(verbosity=2)
