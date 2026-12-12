import os
import sqlite3
import sys
import tempfile
import time
import unittest

EXEC_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if EXEC_DIR not in sys.path:
    sys.path.insert(0, EXEC_DIR)

import execution_ledger
import qa_ingest
import stats_engine
import telemetry_engine
import token_tracker


class TestDataIntegrityPhase9(unittest.TestCase):
    def setUp(self):
        self.tmp_dir = tempfile.TemporaryDirectory()
        self.db_path = os.path.join(self.tmp_dir.name, "integrity_test.db")
        self.orig_tokens_db = os.environ.get("JACK_TOKENS_DB")
        self.orig_stats_db = stats_engine.DB_PATH
        os.environ["JACK_TOKENS_DB"] = self.db_path
        telemetry_engine.DEFAULT_TOKENS_DB = self.db_path
        stats_engine.DB_PATH = self.db_path

    def tearDown(self):
        if self.orig_tokens_db is None:
            os.environ.pop("JACK_TOKENS_DB", None)
        else:
            os.environ["JACK_TOKENS_DB"] = self.orig_tokens_db
        telemetry_engine.DEFAULT_TOKENS_DB = telemetry_engine._env_path("JACK_TOKENS_DB", "tokens.db")
        stats_engine.DB_PATH = self.orig_stats_db
        self.tmp_dir.cleanup()

    def test_01_no_mock_data_silently_inserted(self):
        token_tracker.init_db(self.db_path)
        execution_ledger.init_execution_db(self.db_path, import_legacy=False)
        tok = token_tracker.query_token_telemetry(range_key="all", db_path=self.db_path)
        exe = execution_ledger.query_executions(limit=50, db_path=self.db_path, import_legacy=False)
        self.assertEqual(tok["summary"]["total_records"], 0)
        self.assertEqual(tok["summary"]["total_tokens"], 0)
        self.assertEqual(exe["total"], 0)

    def test_02_historical_records_never_overwritten(self):
        conn = sqlite3.connect(self.db_path)
        conn.execute(
            """
            CREATE TABLE token_usage (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                model TEXT NOT NULL,
                prompt_tokens INTEGER NOT NULL,
                completion_tokens INTEGER NOT NULL,
                timestamp REAL NOT NULL
            )
            """
        )
        conn.execute(
            "INSERT INTO token_usage (model, prompt_tokens, completion_tokens, timestamp) VALUES (?, ?, ?, ?)",
            ("claude-3-5", 100, 50, 1780728170.0),
        )
        conn.commit()
        conn.close()

        token_tracker.init_db(self.db_path)
        token_tracker.log_tokens(
            model="gemma4:latest",
            prompt_tokens=20,
            completion_tokens=10,
            provider="ollama",
            usage_source="reported",
            db_path=self.db_path,
        )
        conn = sqlite3.connect(self.db_path)
        rows = conn.execute(
            "SELECT model, prompt_tokens, completion_tokens, usage_source FROM token_usage ORDER BY id"
        ).fetchall()
        conn.close()
        self.assertEqual(len(rows), 2)
        self.assertEqual(rows[0], ("claude-3-5", 100, 50, "seeded_mock"))
        self.assertEqual(rows[1], ("gemma4:latest", 20, 10, "reported"))

    def test_03_failed_tasks_not_counted_as_successful(self):
        execution_ledger.create_execution(mission_name="M1", status="COMPLETED", db_path=self.db_path, import_legacy=False)
        execution_ledger.create_execution(mission_name="M2", status="FAILED", db_path=self.db_path, import_legacy=False)
        execution_ledger.create_execution(mission_name="M3", status="ERROR", db_path=self.db_path, import_legacy=False)

        exe = execution_ledger.query_executions(limit=50, db_path=self.db_path, import_legacy=False)
        self.assertEqual(exe["total"], 3)
        self.assertEqual(exe["success_count"], 1)
        self.assertEqual(exe["failed_count"], 2)
        self.assertEqual(exe["success_rate"], 33.3)

    def test_04_missing_telemetry_not_displayed_as_zero(self):
        token_tracker.init_db(self.db_path)
        execution_ledger.init_execution_db(self.db_path, import_legacy=False)
        exe = execution_ledger.query_executions(limit=50, db_path=self.db_path, import_legacy=False)
        self.assertIsNone(exe["success_rate"])
        self.assertIsNone(exe["avg_duration_ms"])

        stats = stats_engine.get_stats()
        self.assertIsNone(stats["efficiency"])

    def test_05_token_usage_not_artificially_incremented(self):
        token_tracker.log_tokens(
            model="ollama-local",
            prompt_tokens=None,
            completion_tokens=None,
            provider="ollama",
            usage_source="unavailable",
            db_path=self.db_path,
        )
        t1 = token_tracker.query_token_telemetry(range_key="all", db_path=self.db_path)
        t2 = token_tracker.query_token_telemetry(range_key="all", db_path=self.db_path)
        self.assertEqual(t1["summary"]["unavailable_records"], 1)
        self.assertEqual(t1["summary"]["total_tokens"], 0)
        self.assertEqual(t2["summary"]["total_tokens"], 0)
        self.assertEqual(t2["summary"]["total_records"], 1)

    def test_06_submitted_command_not_automatically_completed(self):
        rec = execution_ledger.create_execution(
            mission_name="Command Handoff: /deploy",
            user_command="/deploy",
            status="QUEUED",
            db_path=self.db_path,
            import_legacy=False,
        )
        self.assertEqual(rec["status"], "QUEUED")
        exe = execution_ledger.query_executions(limit=50, db_path=self.db_path, import_legacy=False)
        self.assertEqual(exe["success_count"], 0)
        self.assertEqual(exe["total"], 1)

    def test_07_qa_failure_cannot_be_validated_success(self):
        rec = execution_ledger.create_execution(
            mission_name="Short Clip",
            status="COMPLETED",
            validation_status="PENDING",
            db_path=self.db_path,
            import_legacy=False,
        )
        eid = rec["execution_id"]
        bad_report = {
            "piece": "clip_bad",
            "reviewed_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            "overall_pass": False,
            "checks": {
                "cuts": {"pass": True, "total": 1, "on_grid_count": 1, "max_err_frames": 0},
                "text": {"pass": False, "cut_off_count": 1, "overlap_count": 0, "safe_zone_warning_count": 0},
                "flat_frames": {"pass": True, "count": 0},
                "dead_beats": {"status": "PASS", "pass": True},
            },
        }
        res = qa_ingest.ingest_report(bad_report, execution_id=eid, db_path=self.db_path)
        self.assertEqual(res["overall_result"], "FAIL")

        ex = execution_ledger.get_execution(eid, db_path=self.db_path)
        self.assertEqual(ex["status"], "COMPLETED")
        self.assertEqual(ex["validation_status"], "FAIL")


if __name__ == "__main__":
    unittest.main(verbosity=2)
