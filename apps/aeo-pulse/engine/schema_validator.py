"""JSON-LD structured data depth & Schema.org property validator."""

from __future__ import annotations

import json
from typing import Any
from bs4 import BeautifulSoup

SCHEMA_SPEC: dict[str, dict[str, list[str]]] = {
    "Organization": {
        "required": ["name", "url"],
        "recommended": ["logo", "sameAs", "contactPoint"],
    },
    "WebSite": {
        "required": ["name", "url"],
        "recommended": ["potentialAction", "publisher"],
    },
    "Person": {
        "required": ["name"],
        "recommended": ["url", "jobTitle", "sameAs", "worksFor"],
    },
    "Article": {
        "required": ["headline", "author", "datePublished"],
        "recommended": ["dateModified", "image", "publisher", "description"],
    },
    "BlogPosting": {
        "required": ["headline", "author", "datePublished"],
        "recommended": ["dateModified", "image", "publisher", "description"],
    },
    "NewsArticle": {
        "required": ["headline", "author", "datePublished"],
        "recommended": ["dateModified", "image", "publisher"],
    },
    "Product": {
        "required": ["name"],
        "recommended": ["description", "image", "offers", "aggregateRating"],
    },
    "BreadcrumbList": {
        "required": ["itemListElement"],
        "recommended": [],
    },
    "FAQPage": {
        "required": ["mainEntity"],
        "recommended": [],
    },
    "HowTo": {
        "required": ["name", "step"],
        "recommended": ["totalTime", "tool"],
    },
    "SoftwareApplication": {
        "required": ["name", "applicationCategory"],
        "recommended": ["operatingSystem", "offers", "aggregateRating"],
    },
}

RESTRICTED_TYPES = {"FAQPage", "HowTo"}


def _collect_entities(node: Any, out: list[dict[str, Any]]) -> None:
    if isinstance(node, dict):
        if "@graph" in node and isinstance(node["@graph"], list):
            for child in node["@graph"]:
                _collect_entities(child, out)
        if "@type" in node:
            out.append(node)
        for key, val in node.items():
            if key == "@graph":
                continue
            if isinstance(val, (dict, list)):
                _collect_entities(val, out)
    elif isinstance(node, list):
        for item in node:
            _collect_entities(item, out)


def analyze_structured_data(soup: BeautifulSoup) -> dict[str, Any]:
    """Extract JSON-LD blocks, validate required & recommended properties, and inspect entity signals."""
    scripts = soup.find_all("script", type="application/ld+json")
    parse_errors: list[str] = []
    entities: list[dict[str, Any]] = []

    for idx, tag in enumerate(scripts, 1):
        raw = tag.string or tag.get_text() or ""
        if not raw.strip():
            continue
        try:
            parsed = json.loads(raw)
            _collect_entities(parsed, entities)
        except Exception as exc:
            parse_errors.append(f"JSON-LD block #{idx} invalid JSON: {exc}")

    seen_types: list[str] = []
    restricted_found: list[str] = []
    audited_entities: list[dict[str, Any]] = []
    has_same_as = False
    has_org_or_person = False
    has_dates_in_schema = False

    for ent in entities:
        raw_type = ent.get("@type")
        types = raw_type if isinstance(raw_type, list) else [raw_type]
        for t in types:
            if not isinstance(t, str):
                continue
            if t not in seen_types:
                seen_types.append(t)
            if t in RESTRICTED_TYPES and t not in restricted_found:
                restricted_found.append(t)
            if t in ("Organization", "Person", "LocalBusiness"):
                has_org_or_person = True
            if ent.get("sameAs"):
                has_same_as = True
            if ent.get("datePublished") or ent.get("dateModified"):
                has_dates_in_schema = True

            spec = SCHEMA_SPEC.get(t)
            missing_req = [p for p in spec["required"] if not ent.get(p)] if spec else []
            missing_rec = [p for p in spec["recommended"] if not ent.get(p)] if spec else []
            audited_entities.append({
                "type": t,
                "missing_required": missing_req,
                "missing_recommended": missing_rec,
                "has_same_as": bool(ent.get("sameAs")),
            })

    total_req_missing = sum(len(e["missing_required"]) for e in audited_entities)
    total_rec_missing = sum(len(e["missing_recommended"]) for e in audited_entities)

    # Layer 3 Structured Data Depth score (0..100)
    score = 0
    if audited_entities:
        score += 40
        if has_org_or_person:
            score += 20
        if has_same_as:
            score += 15
        if has_dates_in_schema:
            score += 10
        if total_req_missing == 0:
            score += 10
        if total_rec_missing == 0:
            score += 5
    score -= len(parse_errors) * 15
    score = max(0, min(100, score))

    return {
        "score": score,
        "block_count": len(scripts),
        "entity_count": len(audited_entities),
        "types": seen_types,
        "restricted_types": restricted_found,
        "has_entity_schema": has_org_or_person,
        "has_same_as": has_same_as,
        "has_schema_dates": has_dates_in_schema,
        "parse_errors": parse_errors,
        "entities": audited_entities[:20],
    }
