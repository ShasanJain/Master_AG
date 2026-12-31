"""Deterministic unit tests for the AEO-Pulse Python engine."""

import os
import sys
import tempfile
import unittest
from bs4 import BeautifulSoup

APP_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if APP_ROOT not in sys.path:
    sys.path.insert(0, APP_ROOT)

from engine.analyzer import audit_html_bundle, compare_reports
from engine.robots_llms import evaluate_bot_access, parse_robots_txt, validate_llms_txt_content
from engine.schema_validator import analyze_structured_data
from engine.ssrf import UnsafeUrlError, validate_public_url
from engine.store import delete_audit, get_audit, list_audits, save_audit


RICH_HTML = """<!doctype html>
<html lang="en">
<head>
  <title>What Is Answer Engine Optimization? Complete Engineering Guide</title>
  <meta name="description" content="Engineering guide to AEO/GEO extractability, JSON-LD entity graphs, llms.txt formatting, and AI crawler control." />
  <meta name="author" content="Jane Doe" />
  <meta property="og:title" content="AEO Engineering Guide" />
  <meta property="og:description" content="Practical AEO guide" />
  <meta property="og:type" content="article" />
  <link rel="canonical" href="https://example.com/aeo-guide" />
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "name": "Example Labs",
        "url": "https://example.com",
        "logo": "https://example.com/logo.png",
        "sameAs": ["https://github.com/example"]
      },
      {
        "@type": "Article",
        "headline": "AEO Engineering Guide",
        "author": {"@type": "Person", "name": "Jane Doe"},
        "datePublished": "2026-06-01",
        "dateModified": "2026-12-01"
      }
    ]
  }
  </script>
</head>
<body>
  <main>
    <article>
      <h1>Answer Engine Optimization Architecture</h1>
      <p>Updated <time datetime="2026-12-01">2026-12-01</time> by Jane Doe.</p>
      <h2>What is Answer Engine Optimization?</h2>
      <p>Answer Engine Optimization is defined as structuring public pages so AI systems extract direct factual answers and cite canonical sources accurately.</p>
      <h2>How much does structured data improve AI citation rate?</h2>
      <p>In our 2026 benchmark of 500 pages, valid JSON-LD and concise answer blocks increased citation inclusion by 42% within 14 days.</p>
      <table><tr><th>Layer</th><th>Weight</th></tr><tr><td>Extractability</td><td>25%</td></tr></table>
      <ol><li>Publish /llms.txt</li><li>Allow OAI-SearchBot</li></ol>
      <p>References: <a href="https://llmstxt.org/">llms.txt spec</a> and <a href="https://schema.org/">Schema.org</a>.</p>
      <p>Additional technical engineering notes explain server-side rendering, canonical URLs, crawl budget control, semantic headings, atomic fact blocks, and reproducible benchmarks across production documentation portals to satisfy retrieval thresholds without relying on fragile client-side JavaScript hydration paths.</p>
    </article>
  </main>
</body>
</html>"""

WEAK_SPA_HTML = """<!doctype html>
<html>
<head><title>App</title><meta name="robots" content="noindex" /></head>
<body><div id="__next"></div><script>""" + ("x" * 6000) + """</script></body>
</html>"""


class TestAeoPulseEngine(unittest.TestCase):
    def test_ssrf_blocks_private_and_local_hosts(self):
        for bad in ("http://127.0.0.1/admin", "http://169.254.169.254/latest/meta-data/", "http://localhost:3000", "ftp://example.com"):
            with self.assertRaises(UnsafeUrlError):
                validate_public_url(bad, resolve_dns=False)
        self.assertEqual(validate_public_url("example.com/docs", resolve_dns=False), "https://example.com/docs")

    def test_robots_rfc_precedence(self):
        robots = """
        User-agent: *
        Disallow: /private/

        User-agent: GPTBot
        Disallow: /

        User-agent: OAI-SearchBot
        Disallow: /
        Allow: /docs/
        """
        groups = parse_robots_txt(robots)
        self.assertEqual(evaluate_bot_access(groups, "GPTBot", "/docs/api"), "blocked")
        self.assertEqual(evaluate_bot_access(groups, "OAI-SearchBot", "/docs/api"), "allowed")
        self.assertEqual(evaluate_bot_access(groups, "OAI-SearchBot", "/blog"), "blocked")
        self.assertEqual(evaluate_bot_access(groups, "PerplexityBot", "/blog"), "allowed")

    def test_llms_txt_validator(self):
        good = "# AEO Pulse\n\n> Open AEO/GEO auditing engine.\n\n## Docs\n- [Guide](https://example.com/guide)\n"
        res_good = validate_llms_txt_content(good)
        self.assertTrue(res_good["valid"])
        self.assertEqual(res_good["link_count"], 1)

        res_html = validate_llms_txt_content("<!doctype html><html><body>Not found</body></html>")
        self.assertFalse(res_html["valid"])
        self.assertFalse(res_html["present"])

    def test_jsonld_schema_depth(self):
        res = analyze_structured_data(BeautifulSoup(RICH_HTML, "html.parser"))
        self.assertIn("Organization", res["types"])
        self.assertIn("Article", res["types"])
        self.assertTrue(res["has_same_as"])
        self.assertTrue(res["has_schema_dates"])
        self.assertGreaterEqual(res["score"], 85)

    def test_full_bundle_compare_and_sqlite_history(self):
        ai_ok = {
            "robots": {
                "url": "https://example.com/robots.txt",
                "present": True,
                "status": 200,
                "bots": [
                    {"bot": "OAI-SearchBot", "status": "allowed"},
                    {"bot": "ChatGPT-User", "status": "allowed"},
                    {"bot": "ClaudeBot", "status": "allowed"},
                    {"bot": "PerplexityBot", "status": "allowed"},
                    {"bot": "Google-Extended", "status": "allowed"},
                ],
                "allowed_count": 5,
                "blocked_count": 0,
            },
            "llms_txt": {"url": "https://example.com/llms.txt", "present": True, "valid": True, "issues": []},
            "llms_full_present": True,
        }
        strong = audit_html_bundle(
            "https://example.com/aeo-guide",
            RICH_HTML,
            ai_accessibility=ai_ok,
            resolve_dns=False,
            check_links=False,
        )
        weak = audit_html_bundle(
            "https://weak.example.com/",
            WEAK_SPA_HTML,
            resolve_dns=False,
            check_links=False,
        )
        self.assertGreaterEqual(strong["overall_score"], 75)
        self.assertLessEqual(weak["overall_score"], 25)
        self.assertTrue(weak["csr_shell_risk"])
        self.assertTrue(weak["technical"]["is_noindex"])

        diff = compare_reports(strong, weak)
        self.assertGreater(diff["overall_delta"], 45)
        self.assertEqual(diff["winner"], strong["url"])

        with tempfile.TemporaryDirectory() as tmp:
            db = os.path.join(tmp, "test.db")
            m1 = save_audit(weak, db_path=db)
            m2 = save_audit({**strong, "url": weak["url"]}, db_path=db)
            self.assertIsNone(m1["score_delta"])
            self.assertGreater(m2["score_delta"], 40)
            rows = list_audits(db_path=db)
            self.assertEqual(len(rows), 2)
            loaded = get_audit(m2["audit_id"], db_path=db)
            self.assertEqual(loaded["overall_score"], strong["overall_score"])
            self.assertTrue(delete_audit(m1["audit_id"], db_path=db))
            self.assertEqual(len(list_audits(db_path=db)), 1)


if __name__ == "__main__":
    unittest.main(verbosity=2)
