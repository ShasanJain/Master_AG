"""Main AEO/GEO + Technical SEO audit orchestrator & competitor diff engine."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any
from bs4 import BeautifulSoup

from .extractability import analyze_extractability_and_citations
from .fix_generator import generate_fixes
from .robots_llms import analyze_robots_and_llms
from .schema_validator import analyze_structured_data
from .ssrf import safe_get
from .technical_seo import analyze_technical_seo

LAYER_WEIGHTS = {
    "extractability": 0.25,
    "citation_worthiness": 0.20,
    "structured_data": 0.20,
    "ai_accessibility": 0.20,
    "technical_seo": 0.15,
}


def compute_ai_accessibility_score(ai_acc: dict[str, Any], technical: dict[str, Any], csr_risk: bool) -> int:
    score = 0
    bots = ai_acc["robots"].get("bots", [])
    search_bots = {"OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "PerplexityBot", "Google-Extended"}
    search_allowed = sum(1 for b in bots if b["bot"] in search_bots and b["status"] == "allowed")
    if bots:
        score += int((search_allowed / len(search_bots)) * 30)
    if ai_acc["llms_txt"].get("valid"):
        score += 35
    elif ai_acc["llms_txt"].get("present"):
        score += 18
    if ai_acc.get("llms_full_present"):
        score += 10
    if technical["sitemap"].get("present"):
        score += 10
    if not csr_risk:
        score += 15
    return max(0, min(100, score))


def grade_from_score(score: int) -> str:
    if score >= 90:
        return "A"
    if score >= 80:
        return "B"
    if score >= 65:
        return "C"
    if score >= 50:
        return "D"
    return "F"


def audit_html_bundle(
    url: str,
    html: str,
    response_headers: dict[str, str] | None = None,
    redirect_chain: list[str] | None = None,
    ai_accessibility: dict[str, Any] | None = None,
    resolve_dns: bool = True,
    check_cwv: bool = False,
    check_links: bool = True,
) -> dict[str, Any]:
    """Run all 5 AEO/GEO layers deterministically on a fetched HTML document (also unit-testable offline)."""
    soup = BeautifulSoup(html or "", "html.parser")
    headers = response_headers or {}
    chain = redirect_chain or [url]

    ext_cit = analyze_extractability_and_citations(soup, html, url)
    schema = analyze_structured_data(soup)
    tech = analyze_technical_seo(
        soup,
        url,
        headers,
        chain,
        resolve_dns=resolve_dns,
        check_cwv=check_cwv,
        check_links=check_links,
    )
    ai_acc = ai_accessibility or {
        "robots": {"url": "", "present": False, "status": None, "bots": [], "allowed_count": 0, "blocked_count": 0},
        "llms_txt": {"url": "", "present": False, "valid": False, "issues": ["Skipped offline"]},
        "llms_full_present": False,
    }

    ai_acc_score = compute_ai_accessibility_score(ai_acc, tech, ext_cit["csr_shell_risk"])

    layers = {
        "extractability": ext_cit["extractability"]["score"],
        "citation_worthiness": ext_cit["citation_worthiness"]["score"],
        "structured_data": schema["score"],
        "ai_accessibility": ai_acc_score,
        "technical_seo": tech["score"],
    }
    overall = round(sum(layers[k] * LAYER_WEIGHTS[k] for k in LAYER_WEIGHTS))
    if tech.get("is_noindex"):
        overall = min(overall, 25)

    report = {
        "url": url,
        "audited_at": datetime.now(timezone.utc).isoformat(),
        "overall_score": overall,
        "grade": grade_from_score(overall),
        "layer_scores": layers,
        "layer_weights": LAYER_WEIGHTS,
        "word_count": ext_cit["word_count"],
        "csr_shell_risk": ext_cit["csr_shell_risk"],
        "script_to_body_ratio": ext_cit["script_to_body_ratio"],
        "extractability": ext_cit["extractability"],
        "citation_worthiness": ext_cit["citation_worthiness"],
        "structured_data": schema,
        "ai_accessibility": ai_acc,
        "technical": tech,
    }
    report["remediation"] = generate_fixes(report)
    return report


def run_audit(url: str, check_cwv: bool = False, check_links: bool = True) -> dict[str, Any]:
    """Fetch a live public URL and produce a full 5-layer AEO/GEO + Technical SEO report."""
    resp, chain = safe_get(url, timeout=15, resolve_dns=True)
    resp.raise_for_status()
    final_url = chain[-1]
    ai_acc = analyze_robots_and_llms(final_url, resolve_dns=True)
    return audit_html_bundle(
        url=final_url,
        html=resp.text,
        response_headers=dict(resp.headers),
        redirect_chain=chain,
        ai_accessibility=ai_acc,
        resolve_dns=True,
        check_cwv=check_cwv,
        check_links=check_links,
    )


def compare_reports(primary: dict[str, Any], competitor: dict[str, Any]) -> dict[str, Any]:
    """Compute layer-by-layer AEO/GEO and technical deltas between primary URL and competitor URL."""
    deltas = {
        k: primary["layer_scores"][k] - competitor["layer_scores"][k]
        for k in LAYER_WEIGHTS
    }
    overall_delta = primary["overall_score"] - competitor["overall_score"]
    gaps = [
        {"layer": k, "gap": v, "primary": primary["layer_scores"][k], "competitor": competitor["layer_scores"][k]}
        for k, v in deltas.items()
        if v < 0
    ]
    gaps.sort(key=lambda item: item["gap"])

    return {
        "primary_url": primary["url"],
        "competitor_url": competitor["url"],
        "overall_delta": overall_delta,
        "winner": primary["url"] if overall_delta > 0 else (competitor["url"] if overall_delta < 0 else "tie"),
        "layer_deltas": deltas,
        "priority_gaps": gaps,
        "primary": primary,
        "competitor": competitor,
    }
