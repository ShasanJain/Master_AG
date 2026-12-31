"""AEO/GEO extractability, citation-worthiness, and CSR shell detection."""

from __future__ import annotations

import re
from typing import Any
from urllib.parse import urlparse
from bs4 import BeautifulSoup

QUESTION_WORDS = (
    "what ", "why ", "how ", "when ", "where ", "who ", "which ",
    "can ", "does ", "do ", "is ", "are ", "should ",
)


def _sentence_count(text: str) -> int:
    parts = [s.strip() for s in re.split(r"[.!?]+(?:\s+|$)", text or "") if len(s.strip()) > 3]
    return len(parts)


def analyze_extractability_and_citations(soup: BeautifulSoup, raw_html: str, page_url: str) -> dict[str, Any]:
    """Evaluate Layer 1 (Extractability), Layer 2 (Citation Worthiness), and CSR shell risk."""
    work = BeautifulSoup(raw_html, "html.parser")
    script_tags = work.find_all("script")
    total_script_chars = sum(len(s.get_text() or "") for s in script_tags)
    body_tag = work.find("body")
    raw_body_len = len(str(body_tag)) if body_tag else len(raw_html)

    for noisy in work(["script", "style", "noscript", "svg"]):
        noisy.decompose()

    main_node = work.find("main") or work.find("article") or work.find("body") or work
    main_text = main_node.get_text(separator=" ", strip=True)
    words = re.findall(r"\b\w+\b", main_text)
    word_count = len(words)

    # CSR / SPA empty shell risk
    has_app_mount = bool(soup.find(id=re.compile(r"^(__next|root|app)$")))
    csr_shell_risk = (word_count < 100 and (total_script_chars > 5000 or has_app_mount))

    # Headings & question-header ratio + direct answers after H2/H3
    headings = main_node.find_all(["h2", "h3"])
    heading_texts = [h.get_text(" ", strip=True) for h in headings if h.get_text(strip=True)]
    question_headers = [
        h for h in heading_texts
        if h.endswith("?") or h.lower().startswith(QUESTION_WORDS)
    ]

    direct_answer_sections = 0
    for h in headings:
        sib = h.find_next_sibling()
        while sib and getattr(sib, "name", None) not in ("p", "ul", "ol", "table", "h2", "h3"):
            sib = sib.find_next_sibling()
        if sib and sib.name == "p":
            txt = sib.get_text(" ", strip=True)
            wc = len(txt.split())
            if 12 <= wc <= 85 and _sentence_count(txt) <= 4:
                direct_answer_sections += 1

    tables_count = len(main_node.find_all("table"))
    lists_count = len(main_node.find_all(["ul", "ol"]))
    stat_matches = re.findall(
        r"\b\d+(?:\.\d+)?%|\$\d[\d,.]*|\b\d+(?:\.\d+)?\s*(?:ms|s|kb|mb|gb|x|times|users|pages)\b",
        main_text,
        re.IGNORECASE,
    )
    definition_matches = re.findall(
        r"\b(?:is defined as|refers to|means that|stands for)\b",
        main_text,
        re.IGNORECASE,
    )

    # Layer 1 Score (0..100)
    l1 = 0
    if word_count >= 300:
        l1 += 25
    elif word_count >= 120:
        l1 += 15
    if heading_texts:
        l1 += 15
        if direct_answer_sections >= 2 or (direct_answer_sections / max(1, len(heading_texts))) >= 0.35:
            l1 += 20
        elif direct_answer_sections >= 1:
            l1 += 10
        if question_headers:
            l1 += 15
    if tables_count > 0 or lists_count >= 2:
        l1 += 15
    if definition_matches or len(stat_matches) >= 2:
        l1 += 10
    if csr_shell_risk:
        l1 = max(0, l1 - 35)
    l1 = max(0, min(100, l1))

    # Layer 2: Citation Worthiness (dates, author, external citations, numbers)
    page_domain = urlparse(page_url).netloc.lower()
    date_meta = soup.find("meta", attrs={"property": re.compile(r"article:(published|modified)_time", re.I)}) or soup.find(
        "meta", attrs={"name": re.compile(r"(date|last-modified|pubdate)", re.I)}
    )
    has_time_tag = bool(soup.find("time"))
    visible_date = bool(
        re.search(r"\b(?:updated|published|reviewed)\b.*\b20\d{2}\b", main_text, re.I) or has_time_tag or date_meta
    )

    author_meta = soup.find("meta", attrs={"name": re.compile(r"author", re.I)})
    author_dom = bool(soup.find(attrs={"rel": "author"}) or re.search(r"\bby\s+[A-Z][a-z]+\s+[A-Z][a-z]+\b", main_text))
    has_author = bool(author_meta or author_dom)

    external_citations = []
    for a in main_node.find_all("a", href=True):
        href = a["href"].strip()
        if href.startswith(("http://", "https://")):
            dom = urlparse(href).netloc.lower()
            if dom and dom != page_domain:
                external_citations.append(href)

    l2 = 0
    if len(stat_matches) >= 3:
        l2 += 30
    elif len(stat_matches) >= 1:
        l2 += 15
    if visible_date:
        l2 += 25
    if has_author:
        l2 += 20
    if len(set(external_citations)) >= 2:
        l2 += 15
    elif len(set(external_citations)) == 1:
        l2 += 8
    if tables_count > 0 or re.search(r"\b(?:methodology|benchmark|dataset|sample size)\b", main_text, re.I):
        l2 += 10
    l2 = max(0, min(100, l2))

    return {
        "word_count": word_count,
        "csr_shell_risk": csr_shell_risk,
        "script_to_body_ratio": round(total_script_chars / max(1, raw_body_len), 2),
        "extractability": {
            "score": l1,
            "h2_h3_count": len(heading_texts),
            "question_header_count": len(question_headers),
            "direct_answer_sections": direct_answer_sections,
            "tables_count": tables_count,
            "lists_count": lists_count,
            "atomic_stats_count": len(stat_matches),
            "definitions_count": len(definition_matches),
        },
        "citation_worthiness": {
            "score": l2,
            "has_visible_date": visible_date,
            "has_author": has_author,
            "external_citations_count": len(set(external_citations)),
            "specific_stats_count": len(stat_matches),
        },
    }
