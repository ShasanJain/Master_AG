import os
import sys
import tempfile
import unittest

EXEC_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if EXEC_DIR not in sys.path:
    sys.path.insert(0, EXEC_DIR)

import execution_ledger
import recovery_engine


class TestRecoveryAndImprovementsPhase5(unittest.TestCase):
    def setUp(self):
        self.tmp_dir = tempfile.TemporaryDirectory()
        self.db_path = os.path.join(self.tmp_dir.name, "recovery_test.db")

    def tearDown(self):
        self.tmp_dir.cleanup()

    def test_retry_chain_tracks_attempts_and_correction_without_auto_spawning(self):
        root = execution_ledger.create_execution(
            mission_name="Synthesize Audio Track",
            agent_name="AudioAgent",
            skill_name="audio-studio",
            model="gemma4:latest",
            status="FAILED",
            validation_status="FAIL",
            db_path=self.db_path,
            import_legacy=False,
        )
        eid = root["execution_id"]

        retry = recovery_engine.record_retry_attempt(
            parent_execution_id=eid,
            failure_reason="Connection timeout to audio engine",
            correction_instruction="Use local fallback sample rate 48000",
            status="COMPLETED",
            validation_status="PASS",
            duration_ms=820.0,
            db_path=self.db_path,
            import_legacy=False,
        )
        self.assertEqual(retry["attempt_number"], 2)
        self.assertEqual(retry["retry_count"], 1)

        intel = recovery_engine.get_recovery_intelligence(db_path=self.db_path, import_legacy=False)
        self.assertEqual(intel["failure_analysis"]["avg_attempts_to_completion"], 2.0)
        self.assertEqual(len(intel["retry_chains"]), 1)
        chain = intel["retry_chains"][0]
        self.assertEqual(chain["attempts_count"], 2)
        self.assertEqual(chain["attempts"][1]["correction_instruction"], "Use local fallback sample rate 48000")
        self.assertIn("causation", intel["failure_analysis"]["causation_disclaimer"])

    def test_improvement_log_enforces_human_approval_before_applied(self):
        prop = recovery_engine.propose_improvement(
            observation="Safe-zone warning occurred at y=1800",
            evidence="textcheck.mjs flagged 11 frames",
            proposed_change="Clamp caption baseline <= 1450px",
            target_scope="skill",
            baseline_metric="1 safe-zone warning",
            db_path=self.db_path,
            import_legacy=False,
        )
        pid = prop["id"]
        self.assertEqual(prop["approval_status"], "PENDING_APPROVAL")

        # Agent self-approval must raise ValueError
        with self.assertRaises(ValueError):
            recovery_engine.review_improvement(pid, "approve", approved_by="auto", db_path=self.db_path, import_legacy=False)

        # Marking APPLIED before approval must raise ValueError
        with self.assertRaises(ValueError):
            recovery_engine.record_improvement_result(
                pid, measured_result="0 warnings", mark_applied=True, db_path=self.db_path, import_legacy=False
            )

        # Human approval then measured result works cleanly
        approved = recovery_engine.review_improvement(
            pid, "approve", approved_by="Swayam", approved_action="Updated drawSceneCaption y=1450",
            db_path=self.db_path, import_legacy=False
        )
        self.assertEqual(approved["approval_status"], "APPROVED")

        applied = recovery_engine.record_improvement_result(
            pid, measured_result="0 warnings on re-check", post_metric="0 safe-zone warnings",
            mark_applied=True, db_path=self.db_path, import_legacy=False
        )
        self.assertEqual(applied["approval_status"], "APPLIED")
        self.assertEqual(applied["post_metric"], "0 safe-zone warnings")


if __name__ == "__main__":
    unittest.main(verbosity=2)
