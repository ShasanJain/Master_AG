import os
import sys
import tempfile
import unittest

EXEC_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if EXEC_DIR not in sys.path:
    sys.path.insert(0, EXEC_DIR)

import execution_ledger


class TestExecutionLedgerPhase2(unittest.TestCase):
    def setUp(self):
        self.tmp_dir = tempfile.TemporaryDirectory()
        self.db_path = os.path.join(self.tmp_dir.name, "exec_test.db")

    def tearDown(self):
        self.tmp_dir.cleanup()

    def test_submitted_queued_command_is_not_marked_success(self):
        rec = execution_ledger.create_execution(
            mission_name="Command Handoff: /audit",
            user_command="/audit",
            agent_name="Jack-Command",
            skill_name="seo-analyzer",
            status="QUEUED",
            db_path=self.db_path,
            import_legacy=False,
        )
        self.assertEqual(rec["status"], "QUEUED")
        self.assertEqual(rec["validation_status"], "UNVERIFIED")
        event_types = [ev["event_type"] for ev in rec["events"]]
        self.assertIn("MISSION_CREATED", event_types)
        self.assertIn("COMMAND_QUEUED", event_types)

    def test_lifecycle_separates_execution_success_from_validation_failure(self):
        rec = execution_ledger.create_execution(
            mission_name="Render Test Piece",
            user_command="render test",
            agent_name="AnimateAgent",
            skill_name="animate",
            model="gemma4:latest",
            provider="ollama",
            status="RUNNING",
            db_path=self.db_path,
            import_legacy=False,
        )
        eid = rec["execution_id"]
        execution_ledger.record_event(eid, "EXECUTION_STARTED", actor="AnimateAgent", db_path=self.db_path, import_legacy=False)
        execution_ledger.update_execution(
            eid,
            status="COMPLETED",
            duration_ms=1450.5,
            output_location="pieces/test/renders/final.mp4",
            event_type="EXECUTION_COMPLETED",
            db_path=self.db_path,
            import_legacy=False,
        )
        updated = execution_ledger.update_execution(
            eid,
            validation_status="FAIL",
            error_message="Text cut-off detected in frame 120",
            event_type="VALIDATION_FAILED",
            db_path=self.db_path,
            import_legacy=False,
        )
        self.assertEqual(updated["status"], "COMPLETED")
        self.assertEqual(updated["validation_status"], "FAIL")
        self.assertEqual(updated["duration_ms"], 1450.5)
        event_types = [ev["event_type"] for ev in updated["events"]]
        self.assertEqual(
            event_types,
            ["MISSION_CREATED", "EXECUTION_STARTED", "EXECUTION_COMPLETED", "VALIDATION_FAILED"],
        )

    def test_query_filters_status_agent_skill_and_search(self):
        execution_ledger.create_execution(
            mission_name="Alpha Audit",
            agent_name="AgentA",
            skill_name="seo",
            status="COMPLETED",
            db_path=self.db_path,
            import_legacy=False,
        )
        execution_ledger.create_execution(
            mission_name="Beta Build",
            agent_name="AgentB",
            skill_name="animate",
            status="FAILED",
            db_path=self.db_path,
            import_legacy=False,
        )
        q_failed = execution_ledger.query_executions(status="FAILED", db_path=self.db_path, import_legacy=False)
        self.assertEqual(q_failed["total"], 1)
        self.assertEqual(q_failed["records"][0]["mission_name"], "Beta Build")

        q_search = execution_ledger.query_executions(search="Alpha", db_path=self.db_path, import_legacy=False)
        self.assertEqual(q_search["total"], 1)
        self.assertEqual(q_search["records"][0]["agent_name"], "AgentA")


if __name__ == "__main__":
    unittest.main(verbosity=2)
