"""AI crawler robots.txt evaluator & llms.txt / llms-full.txt parser."""

from __future__ import annotations

import re
from typing import Any
from urllib.parse import urlparse

from .ssrf import safe_get

AI_CRAWLERS = [
    {"bot": "GPTBot", "vendor": "OpenAI", "role": "Model training + search"},
    {"bot": "OAI-SearchBot", "vendor": "OpenAI", "role": "ChatGPT Search indexing"},
    {"bot": "ChatGPT-User", "vendor": "OpenAI", "role": "Live user-triggered fetch"},
    {"bot": "ClaudeBot", "vendor": "Anthropic", "role": "Claude web retrieval"},
    {"bot": "Claude-User", "vendor": "Anthropic", "role": "Live user citation fetch"},
    {"bot": "PerplexityBot", "vendor": "Perplexity", "role": "Answer engine indexing"},
    {"bot": "Google-Extended", "vendor": "Google", "role": "Gemini & AI training opt-in"},
    {"bot": "Applebot-Extended", "vendor": "Apple", "role": "Apple Intelligence"},
    {"bot": "CCBot", "vendor": "Common Crawl", "role": "Open web training corpus"},
]


def parse_robots_txt(content: str) -> list[dict[str, Any]]:
    """Parse robots.txt into ordered groups of user-agents and Allow/Disallow rules."""
    groups: list[dict[str, Any]] = []
    current_agents: list[str] = []
    current_rules: list[tuple[str, str]] = []
    saw_rule = False

    for raw in (content or "").splitlines():
        line = raw.split("#", 1)[0].strip()
        if not line or ":" not in line:
            continue
        field, val = [x.strip() for x in line.split(":", 1)]
        low = field.lower()
        if low == "user-agent":
            if saw_rule and current_agents:
                groups.append({"agents": current_agents, "rules": current_rules})
                current_agents = []
                current_rules = []
                saw_rule = False
            if val:
                current_agents.append(val)
        elif low in ("allow", "disallow"):
            saw_rule = True
            current_rules.append((low, val))

    if current_agents:
        groups.append({"agents": current_agents, "rules": current_rules})
    return groups


def evaluate_bot_access(groups: list[dict[str, Any]], bot_name: str, target_path: str = "/") -> str:
    """Apply RFC-9309 specificity matching (exact user-agent before '*', longest path wins)."""
    bot_low = bot_name.lower()
    exact_groups = [g for g in groups if any(a.lower() == bot_low for a in g["agents"])]
    selected = exact_groups if exact_groups else [g for g in groups if any(a == "*" for a in g["agents"])]
    if not selected:
        return "allowed"

    best_len = -1
    best_action = "allowed"
    for grp in selected:
        for action, pattern in grp["rules"]:
            if not pattern:
                continue
            regex_pat = "^" + re.escape(pattern).replace(r"\*", ".*").replace(r"\$", "$")
            if re.search(regex_pat, target_path):
                if len(pattern) > best_len or (len(pattern) == best_len and action == "allow"):
                    best_len = len(pattern)
                    best_action = "allowed" if action == "allow" else "blocked"
    return best_action


def analyze_robots_and_llms(base_url: str, resolve_dns: bool = True) -> dict[str, Any]:
    """Fetch and evaluate /robots.txt, /llms.txt, and /llms-full.txt for AI accessibility."""
    parsed = urlparse(base_url)
    origin = f"{parsed.scheme}://{parsed.netloc}"
    path = parsed.path or "/"

    robots_info: dict[str, Any] = {
        "url": f"{origin}/robots.txt",
        "present": False,
        "status": None,
        "bots": [],
        "allowed_count": 0,
        "blocked_count": 0,
    }
    try:
        res, _ = safe_get(robots_info["url"], timeout=8, resolve_dns=resolve_dns)
        robots_info["status"] = res.status_code
        if res.status_code == 200:
            robots_info["present"] = True
            groups = parse_robots_txt(res.text)
            for item in AI_CRAWLERS:
                verdict = evaluate_bot_access(groups, item["bot"], path)
                robots_info["bots"].append({**item, "status": verdict})
        else:
            robots_info["bots"] = [{**item, "status": "allowed"} for item in AI_CRAWLERS]
    except Exception:
        robots_info["bots"] = [{**item, "status": "unknown"} for item in AI_CRAWLERS]

    robots_info["allowed_count"] = sum(1 for b in robots_info["bots"] if b["status"] == "allowed")
    robots_info["blocked_count"] = sum(1 for b in robots_info["bots"] if b["status"] == "blocked")

    llms = validate_llms_txt_remote(f"{origin}/llms.txt", resolve_dns=resolve_dns)
    llms_full_present = False
    try:
        rf, _ = safe_get(f"{origin}/llms-full.txt", timeout=6, resolve_dns=resolve_dns)
        llms_full_present = rf.status_code == 200 and len(rf.text.strip()) > 50
    except Exception:
        pass

    return {
        "robots": robots_info,
        "llms_txt": llms,
        "llms_full_present": llms_full_present,
    }


def validate_llms_txt_content(text: str, url: str = "") -> dict[str, Any]:
    """Validate /llms.txt structure per llmstxt.org spec (H1 title, blockquote summary, H2 link sections)."""
    clean = (text or "").strip()
    lines = [ln.strip() for ln in clean.splitlines() if ln.strip()]
    has_h1 = any(ln.startswith("# ") for ln in lines)
    has_summary = any(ln.startswith("> ") for ln in lines)
    sections = [ln[3:].strip() for ln in lines if ln.startswith("## ")]
    links = re.findall(r"\[([^\]]+)\]\((https?://[^)]+|/[^)]+)\)", clean)
    looks_like_html = clean.lower().startswith("<!doctype") or "<html" in clean[:300].lower()

    valid = bool(clean and not looks_like_html and has_h1 and len(links) >= 1)
    issues = []
    if not clean:
        issues.append("Empty llms.txt file")
    elif looks_like_html:
        issues.append("Returned HTML instead of plain text Markdown (catch-all route)")
    else:
        if not has_h1:
            issues.append("Missing H1 site/project title (# Name)")
        if not has_summary:
            issues.append("Missing blockquote summary (> concise description)")
        if not sections:
            issues.append("Missing H2 topic sections (## Docs, ## Guides, etc.)")
        if not links:
            issues.append("No Markdown links ([Title](url)) found")

    return {
        "url": url,
        "present": bool(clean and not looks_like_html),
        "valid": valid,
        "has_h1": has_h1,
        "has_summary": has_summary,
        "section_count": len(sections),
        "link_count": len(links),
        "issues": issues,
    }


def validate_llms_txt_remote(url: str, resolve_dns: bool = True) -> dict[str, Any]:
    try:
        res, _ = safe_get(url, timeout=6, resolve_dns=resolve_dns)
        if res.status_code != 200:
            return {
                "url": url,
                "present": False,
                "valid": False,
                "status": res.status_code,
                "has_h1": False,
                "has_summary": False,
                "section_count": 0,
                "link_count": 0,
                "issues": [f"HTTP {res.status_code} at /llms.txt"],
            }
        data = validate_llms_txt_content(res.text, url=url)
        data["status"] = res.status_code
        return data
    except Exception as exc:
        return {
            "url": url,
            "present": False,
            "valid": False,
            "status": None,
            "has_h1": False,
            "has_summary": False,
            "section_count": 0,
            "link_count": 0,
            "issues": [f"Fetch error: {exc}"],
        }
