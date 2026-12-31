"""Copy-ready remediation snippets & prioritized AEO/GEO action plan generator."""

from __future__ import annotations

from typing import Any
from urllib.parse import urlparse


def generate_fixes(report: dict[str, Any]) -> dict[str, Any]:
    """Build prioritized action items and copy-ready configuration snippets from an audit report."""
    url = report["url"]
    parsed = urlparse(url)
    origin = f"{parsed.scheme}://{parsed.netloc}"
    site_name = (report["technical"].get("title") or parsed.netloc).split("|")[0].split("-")[0].strip()

    actions: list[dict[str, str]] = []
    tech = report["technical"]
    ai_acc = report["ai_accessibility"]
    ext = report["extractability"]
    cit = report["citation_worthiness"]
    sd = report["structured_data"]

    if tech.get("is_noindex"):
        actions.append({
            "priority": "P0",
            "layer": "Technical SEO",
            "title": "Remove noindex directive",
            "impact": "Critical: search and AI engines exclude noindex pages entirely.",
            "fix": "Remove 'noindex' from <meta name=\"robots\"> and X-Robots-Tag headers.",
        })

    if report.get("csr_shell_risk"):
        actions.append({
            "priority": "P0",
            "layer": "AI Accessibility",
            "title": "Enable SSR / static pre-rendering",
            "impact": "HTML contains <100 visible words with heavy JS bundle; many AI crawlers skip client-only hydration.",
            "fix": "Render core copy, headings, and JSON-LD on the server (Next.js RSC / SSG / pre-render).",
        })

    if not ai_acc["llms_txt"].get("valid"):
        actions.append({
            "priority": "P1",
            "layer": "AI Accessibility",
            "title": "Publish compliant /llms.txt",
            "impact": "Gives AI assistants a curated Markdown index of key canonical pages.",
            "fix": f"Serve plain-text Markdown at {origin}/llms.txt with an H1 title, blockquote summary, and H2 link sections.",
        })

    blocked_ai = [b["bot"] for b in ai_acc["robots"].get("bots", []) if b["status"] == "blocked"]
    if blocked_ai:
        actions.append({
            "priority": "P1",
            "layer": "AI Accessibility",
            "title": f"Review blocked AI crawlers ({len(blocked_ai)})",
            "impact": f"Blocked bots ({', '.join(blocked_ai[:4])}) cannot index or cite pages in answer engines.",
            "fix": "Allow search/citation bots (OAI-SearchBot, ChatGPT-User, Claude-User, PerplexityBot) in /robots.txt while selectively gating training bots if desired.",
        })

    if not sd.get("types"):
        actions.append({
            "priority": "P1",
            "layer": "Structured Data",
            "title": "Add Schema.org JSON-LD entity graph",
            "impact": "Zero machine-readable JSON-LD detected; entities rely purely on unstructured HTML inference.",
            "fix": "Embed Organization/WebSite JSON-LD with verified sameAs links plus Article/Product schema where applicable.",
        })
    elif not sd.get("has_same_as"):
        actions.append({
            "priority": "P2",
            "layer": "Structured Data",
            "title": "Add sameAs entity links to JSON-LD",
            "impact": "Links your site entity to authoritative external profiles (GitHub, LinkedIn, Wikidata).",
            "fix": "Populate 'sameAs' array on Organization or Person schema.",
        })

    if ext["direct_answer_sections"] < 2:
        actions.append({
            "priority": "P1",
            "layer": "Extractability",
            "title": "Add concise direct answers below H2/H3 headings",
            "impact": "Answer engines extract the first 1-3 sentence standalone summary after subheadings.",
            "fix": "Follow major H2/H3 headings with a self-contained 20-60 word answer paragraph, tables, or numbered steps.",
        })

    if ext["question_header_count"] == 0:
        actions.append({
            "priority": "P2",
            "layer": "Extractability",
            "title": "Use natural question-style subheadings",
            "impact": "Question-phrased H2/H3 tags align directly with conversational AI prompts.",
            "fix": "Convert vague section titles into clear user questions (e.g., 'How does X work?').",
        })

    if not cit["has_visible_date"] or not cit["has_author"]:
        actions.append({
            "priority": "P2",
            "layer": "Citation Worthiness",
            "title": "Add visible author attribution & updated date",
            "impact": "Missing date stamps and author credentials reduce AI citation trust.",
            "fix": "Expose visible author byline + <time datetime=\"...\"> updated date matching JSON-LD dateModified.",
        })

    if not tech.get("canonical_url"):
        actions.append({
            "priority": "P2",
            "layer": "Technical SEO",
            "title": "Add self-referencing rel=\"canonical\" link",
            "impact": "Prevents duplicate URL fragmentation across query parameters and trailing slashes.",
            "fix": f'Add <link rel="canonical" href="{url}" /> inside <head>.',
        })

    if tech["images"]["missing_alt"] > 0:
        actions.append({
            "priority": "P3",
            "layer": "Technical SEO",
            "title": f"Fill {tech['images']['missing_alt']} missing image alt attribute(s)",
            "impact": "Improves accessibility and multimodal search image indexing.",
            "fix": "Describe visual content concisely in alt attributes for non-decorative <img> elements.",
        })

    h2_links = "\n".join(
        f"- [{h}]({url}#{h.lower().replace(' ', '-')})"
        for h in [x for x in []]  # populated below from safe anchors if any
    )
    llms_snippet = (
        f"# {site_name}\n\n"
        f"> Official documentation and canonical resources for {site_name} ({origin}).\n\n"
        f"## Key Pages\n"
        f"- [Home & Overview]({url}): Core product overview, capabilities, and architecture\n"
        f"- [Sitemap]({origin}/sitemap.xml): Full index of public URLs\n"
    )
    if h2_links:
        llms_snippet += f"\n## Sections\n{h2_links}\n"

    robots_snippet = (
        "# Allow search & AI answer-engine retrieval\n"
        "User-agent: OAI-SearchBot\nAllow: /\n\n"
        "User-agent: ChatGPT-User\nAllow: /\n\n"
        "User-agent: ClaudeBot\nAllow: /\n\n"
        "User-agent: PerplexityBot\nAllow: /\n\n"
        f"Sitemap: {origin}/sitemap.xml\n"
    )

    jsonld_snippet = (
        '{\n'
        '  "@context": "https://schema.org",\n'
        '  "@type": "Organization",\n'
        f'  "name": "{site_name}",\n'
        f'  "url": "{origin}",\n'
        '  "sameAs": [\n'
        '    "https://github.com/your-org",\n'
        '    "https://www.linkedin.com/company/your-org"\n'
        '  ]\n'
        '}'
    )

    head_snippet = (
        f'<link rel="canonical" href="{url}" />\n'
        f'<meta name="description" content="{tech.get("meta_description") or f"{site_name} concise summary (120-155 chars)."}" />\n'
        f'<meta property="og:title" content="{tech.get("title") or site_name}" />\n'
        f'<meta property="og:url" content="{url}" />'
    )

    return {
        "actions": actions,
        "snippets": {
            "llms_txt": llms_snippet,
            "robots_txt": robots_snippet,
            "json_ld": jsonld_snippet,
            "head_meta": head_snippet,
        },
    }
