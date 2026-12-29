import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if BASE_DIR not in sys.path:
    sys.path.append(BASE_DIR)

from execution.import_git_skill import _discover_skill_files, analyze_from_git, apply_from_staging
from execution.skill_audit import audit_skill_content
from execution.skill_overlap import (
    _name_similarity,
    _query_openmemory_skills,
    extract_net_new_sections,
    find_overlapping_skills,
    inspect_repo_context,
    merge_skill_content,
)


class TestSkillOverlapAndImport(unittest.TestCase):
    def setUp(self):
        self.tmp_dir = tempfile.mkdtemp(prefix="jack_skill_test_")
        self.fake_skills = os.path.join(self.tmp_dir, "skills")
        os.makedirs(self.fake_skills, exist_ok=True)

        existing_dir = os.path.join(self.fake_skills, "alpha-scraper")
        os.makedirs(existing_dir, exist_ok=True)
        with open(os.path.join(existing_dir, "SKILL.md"), "w", encoding="utf-8") as f:
            f.write(
                "---\nname: alpha-scraper\ndescription: Scrapes web pages via headless playwright and exports clean JSON.\n---\n\n"
                "# Alpha Scraper\n\n"
                "Playwright extraction tool for websites.\n\n"
                "## Existing Steps\n"
                "- Open headless browser and fetch DOM\n"
                "- Export extracted records to JSON\n"
            )

    def tearDown(self):
        shutil.rmtree(self.tmp_dir, ignore_errors=True)

    def test_overlap_detection_skip_and_new(self):
        roots = [("workspace", self.fake_skills)]
        exact = find_overlapping_skills(
            query_text="Scrapes web pages via headless playwright and exports clean JSON",
            candidate_name="alpha-scraper",
            candidate_content="Open headless browser and fetch DOM\nExport extracted records to JSON",
            roots=roots,
        )
        self.assertEqual(exact["matches"][0]["name"], "alpha-scraper")
        self.assertIn(exact["recommended_action"], ("SKIP", "MERGE"))
        self.assertGreaterEqual(exact["matches"][0]["similarity"], 80)

        novel = find_overlapping_skills(
            query_text="Kubernetes GPU cluster autoscaling telemetry exporter for bare-metal nodes",
            candidate_name="kube-gpu-autoscaler",
            roots=roots,
        )
        self.assertEqual(novel["recommended_action"], "IMPORT_NEW")

    def test_net_new_extraction_and_deep_merge(self):
        existing_md = (
            "# Alpha Scraper\n\n"
            "## Existing Steps\n\n"
            "- Open headless browser and fetch DOM\n"
            "- Export extracted records to JSON\n"
        )
        incoming_md = (
            "# Incoming Scraper\n\n"
            "## Existing Steps\n\n"
            "- Open headless browser and fetch DOM\n\n"
            "## Proxy Rotation\n\n"
            "- Rotate residential proxies on HTTP 429 rate limits\n"
            "- Respect Retry-After response headers\n"
        )
        sections = extract_net_new_sections(incoming_md, existing_md)
        headings = [s["heading"] for s in sections]
        self.assertIn("Proxy Rotation", headings)

        merged_md, merged_headings = merge_skill_content(existing_md, incoming_md, "https://github.com/test/repo")
        self.assertIn("## Merged Capabilities (https://github.com/test/repo)", merged_md)
        self.assertIn("Rotate residential proxies on HTTP 429 rate limits", merged_md)
        self.assertIn("Export extracted records to JSON", merged_md)
        self.assertIn("Proxy Rotation", merged_headings)

    def test_repo_context_security_and_deps(self):
        repo_dir = os.path.join(self.tmp_dir, "sample_repo")
        os.makedirs(repo_dir, exist_ok=True)
        with open(os.path.join(repo_dir, "requirements.txt"), "w", encoding="utf-8") as f:
            f.write("playwright==1.48.0\nhttpx>=0.27\n")
        with open(os.path.join(repo_dir, "setup.py"), "w", encoding="utf-8") as f:
            f.write('TOKEN = "ghp_1234567890abcdefghij1234567890"\n')

        ctx = inspect_repo_context(repo_dir)
        self.assertTrue(ctx["windows_compatible"])
        self.assertIn("playwright", ctx["dependencies"])
        self.assertEqual(len(ctx["security_warnings"]), 1)
        self.assertEqual(ctx["security_warnings"][0]["severity"], "HIGH")

    def test_repo_analyzer_skill_passes_100_audit(self):
        path = os.path.join(BASE_DIR, "skills", "engineering-and-security", "repo-analyzer", "SKILL.md")
        with open(path, "r", encoding="utf-8") as f:
            score, reasons = audit_skill_content(f.read())
        self.assertEqual(score, 100, f"Expected 100/100 score, got {score}: {reasons}")

    def test_local_git_analyze_and_skip_cleanup(self):
        local_repo = os.path.join(self.tmp_dir, "local-test-skill")
        os.makedirs(local_repo, exist_ok=True)
        with open(os.path.join(local_repo, "SKILL.md"), "w", encoding="utf-8") as f:
            f.write(
                "---\nname: local-test-skill\ndescription: Unique unit test skill for git staging pipeline.\n---\n\n"
                "# Local Test Skill\n\n"
                "Verifies deterministic staged cloning, security scanning, cross-root overlap detection across all local skill folders, and non-destructive temporary cleanup for Master_AG automation.\n\n"
                "## Steps\n- Step 1: One\n- Step 2: Two\n- Step 3: Three\n- Step 4: Four\n- Step 5: Five\n"
            )

        from unittest.mock import patch

        def _fake_clone(_url, _branch, clone_target):
            shutil.copytree(local_repo, clone_target)
            return True, None

        with patch("execution.import_git_skill._clone_repo", side_effect=_fake_clone):
            analyzed = analyze_from_git("https://github.com/test/local-test-skill")

        self.assertEqual(analyzed.get("status"), "analyzed", json.dumps(analyzed))
        self.assertEqual(analyzed["skills"][0]["raw_score"], 100)

        staging_id = analyzed["staging_id"]
        skipped = apply_from_staging(staging_id, mode="skip")
        self.assertEqual(skipped["status"], "skipped")
        self.assertFalse(os.path.exists(os.path.join(BASE_DIR, ".tmp", "staging", "git_imports", staging_id)))

    def test_vector_cosine_and_prefix_name_similarity(self):
        import numpy as np
        from unittest.mock import patch

        self.assertGreater(_name_similarity("offensive-active-directory", "active-directory-attacks"), 0.55)

        fake_index = {
            "vec_names": ["skill-a", "skill-b"],
            "vec_matrix": np.asarray([[1.0, 0.0], [0.0, 1.0]], dtype=np.float32),
            "lexical_rows": [],
        }
        with patch("execution.skill_overlap._get_query_embedding", return_value=np.asarray([0.9, 0.1], dtype=np.float32)):
            scores, backend = _query_openmemory_skills("anything", limit=2, preloaded_index=fake_index)

        self.assertEqual(backend, "vector")
        self.assertGreater(scores.get("skill-a", 0), 0.85)
        self.assertNotIn("skill-b", scores)

    def test_discover_mirror_dedup_requires_matching_hash(self):
        repo = os.path.join(self.tmp_dir, "mirror_repo")
        p1 = os.path.join(repo, ".claude", "skills", "same-skill", "SKILL.md")
        p2 = os.path.join(repo, "cli", "assets", "skills", "same-skill", "SKILL.md")
        p3 = os.path.join(repo, ".claude", "skills", "diff-skill", "SKILL.md")
        p4 = os.path.join(repo, "cli", "assets", "skills", "diff-skill", "SKILL.md")
        for p, text in [
            (p1, "# Same Skill\nIdentical content.\n"),
            (p2, "# Same Skill\r\nIdentical content.\r\n"),
            (p3, "# Diff Skill\nPrimary version.\n"),
            (p4, "# Diff Skill\nMirror has extra v2 rules.\n"),
        ]:
            os.makedirs(os.path.dirname(p), exist_ok=True)
            with open(p, "w", encoding="utf-8", newline="") as f:
                f.write(text)

        found = _discover_skill_files(repo)
        norm_found = {os.path.relpath(x, repo).replace("\\", "/") for x in found}
        self.assertEqual(norm_found, {
            ".claude/skills/same-skill/SKILL.md",
            ".claude/skills/diff-skill/SKILL.md",
            "cli/assets/skills/diff-skill/SKILL.md",
        })


if __name__ == "__main__":
    unittest.main()
