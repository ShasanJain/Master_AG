import os
import sys
import tempfile
import unittest

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from execution.root_budget_check import check_root_budget


class TestRootBudgetCheck(unittest.TestCase):
    def test_workspace_root_within_budget_and_clean(self):
        report = check_root_budget(base_dir=BASE_DIR)
        self.assertEqual(report["status"], "ok", f"Violations: {report['violations']}")
        self.assertEqual(report["dead_paths"], [])
        self.assertEqual(report["stale_hits"], [])
        self.assertLessEqual(report["combined_words"], report["max_combined_words"])

    def test_detects_budget_overflow_duplicate_and_dead_path(self):
        with tempfile.TemporaryDirectory() as tmp:
            global_gem = os.path.join(tmp, "global_GEMINI.md")
            with open(global_gem, "w", encoding="utf-8") as gf:
                gf.write(
                    "# Global\n"
                    "Before answering any question you MUST scan skills directory carefully.\n"
                    "Never include filler words or sycophancy in output text.\n"
                )

            with open(os.path.join(tmp, "AGENTS.md"), "w", encoding="utf-8") as af:
                af.write(
                    "# Agents\n"
                    "Before answering any question you MUST scan skills directory carefully.\n"
                    "Never include filler words or sycophancy in output text.\n"
                    "See `directives/nonexistent_guide.md` and Skills: 617.\n"
                    + ("extra word " * 700)
                )

            report = check_root_budget(base_dir=tmp, global_gemini_path=global_gem)
            self.assertEqual(report["status"], "fail")
            self.assertTrue(any("exceeds word budget" in v for v in report["violations"]))
            self.assertTrue(any("Dead reference" in v for v in report["violations"]))
            self.assertTrue(any("Skills: 617" in v for v in report["violations"]))
            self.assertGreaterEqual(len(report["duplicates"]), 2)


if __name__ == "__main__":
    unittest.main()
