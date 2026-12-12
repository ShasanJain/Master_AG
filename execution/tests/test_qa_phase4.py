import os
import sys
import tempfile
import unittest

EXEC_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if EXEC_DIR not in sys.path:
    sys.path.insert(0, EXEC_DIR)

import execution_ledger
import qa_ingest


class TestQualityAssurancePhase4(unittest.TestCase):
    def setUp(self):
        self.tmp_dir = tempfile.TemporaryDirectory()
        self.db_path = os.path.join(self.tmp_dir.name, "qa_test.db")

    def tearDown(self):
        self.tmp_dir.cleanup()

    def test_qa_failure_updates_execution_validation_without_marking_pass(self):
        rec = execution_ledger.create_execution(
            mission_name="Produce Test Short",
            agent_name="AnimateProducer",
            skill_name="animate",
            status="COMPLETED",
            validation_status="PENDING",
            db_path=self.db_path,
            import_legacy=False,
        )
        eid = rec["execution_id"]

        bad_report = {
            "piece": "test_piece",
            "reviewed_at": "2026-12-10T08:00:00Z",
            "overall_pass": False,
            "checks": {
                "cuts": {"pass": True, "total": 3, "on_grid_count": 3, "max_err_frames": 0},
                "text": {"pass": False, "cut_off_count": 2, "overlap_count": 0, "safe_zone_warning_count": 1},
                "flat_frames": {"pass": True, "count": 0},
                "dead_beats": {"status": "WARN", "pass": False},
                "sound": {"lufs_integrated": -14.2, "true_peak_dbfs": -1.5, "silence_before_payoff_s": 0.6},
            },
            "render_performance": {"ms_per_frame": 42.1, "export_duration_s": 19.5},
        }
        res = qa_ingest.ingest_report(bad_report, execution_id=eid, db_path=self.db_path)
        self.assertEqual(res["overall_result"], "FAIL")
        self.assertIn("text_cut_off", res["reasons"])
        self.assertIn("safe_zone_warning", res["reasons"])
        self.assertIn("dead_beats_warning", res["reasons"])

        ex = execution_ledger.get_execution(eid, db_path=self.db_path)
        self.assertEqual(ex["status"], "COMPLETED")
        self.assertEqual(ex["validation_status"], "FAIL")

        hist = qa_ingest.query_qa_history(db_path=self.db_path)
        self.assertEqual(hist["total_reviews"], 1)
        self.assertEqual(hist["failed_reviews"], 1)
        self.assertEqual(hist["passed_reviews"], 0)
        self.assertEqual(hist["history"][0]["cut_off_count"], 2)

    def test_qa_pass_records_historical_trend(self):
        good_report = {
            "piece": "test_piece",
            "reviewed_at": "2026-12-10T09:00:00Z",
            "overall_pass": True,
            "checks": {
                "cuts": {"pass": True, "total": 3, "on_grid_count": 3, "max_err_frames": 0},
                "text": {"pass": True, "cut_off_count": 0, "overlap_count": 0, "safe_zone_warning_count": 0},
                "flat_frames": {"pass": True, "count": 0},
                "dead_beats": {"status": "PASS", "pass": True},
                "sound": {"lufs_integrated": -14.5, "true_peak_dbfs": -1.5, "silence_before_payoff_s": 0.5},
            },
        }
        qa_ingest.ingest_report(good_report, db_path=self.db_path)
        # Idempotent re-ingest of identical timestamp should not duplicate row
        qa_ingest.ingest_report(good_report, db_path=self.db_path)
        hist = qa_ingest.query_qa_history(db_path=self.db_path)
        self.assertEqual(hist["total_reviews"], 1)
        self.assertEqual(hist["passed_reviews"], 1)


if __name__ == "__main__":
    unittest.main(verbosity=2)
