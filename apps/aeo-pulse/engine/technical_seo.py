"""Technical SEO & entity signal foundation audit."""

from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor
from typing import Any
from urllib.parse import urljoin, urlparse
from bs4 import BeautifulSoup
import requests

from .ssrf import USER_AGENT, safe_get, validate_public_url

SECURITY_HEADERS = [
    "Strict-Transport-Security",
    "Content-Security-Policy",
    "X-Frame-Options",
    "X-Content-Type-Options",
    "Referrer-Policy",
]


def _check_single_link(target: str) -> tuple[str, int] | None:
    try:
        validate_public_url(target, resolve_dns=True)
        headers = {"User-Agent": USER_AGENT}
        r = requests.head(target, headers=headers, timeout=4, allow_redirects=True)
        if r.status_code in (403, 405, 501):
            r = requests.get(target, headers=headers, timeout=5, allow_redirects=True, stream=True)
            r.close()
        if r.status_code >= 400:
            return (target, r.status_code)
    except Exception:
        return (target, 999)
    return None


def fetch_pagespeed_mobile(url: str) -> dict[str, Any]:
    """Optional Google PageSpeed Insights mobile lookup; marks unavailable cleanly on rate limit/offline."""
    endpoint = f"https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url={url}&strategy=mobile"
    try:
        r = requests.get(endpoint, timeout=10)
        if r.status_code != 200:
            return {"available": False, "reason": f"PageSpeed API HTTP {r.status_code}"}
        lh = r.json().get("lighthouseResult", {})
        cats = lh.get("categories", {})
        audits = lh.get("audits", {})
        perf = cats.get("performance", {}).get("score")
        return {
            "available": True,
            "performance_score": int(perf * 100) if perf is not None else None,
            "lcp": audits.get("largest-contentful-paint", {}).get("displayValue", "N/A"),
            "cls": audits.get("cumulative-layout-shift", {}).get("displayValue", "N/A"),
            "inp": audits.get("interaction-to-next-paint", {}).get("displayValue")
            or audits.get("interactive", {}).get("displayValue", "N/A"),
        }
    except Exception as exc:
        return {"available": False, "reason": str(exc)}


def analyze_technical_seo(
    soup: BeautifulSoup,
    url: str,
    response_headers: dict[str, str],
    redirect_chain: list[str],
    resolve_dns: bool = True,
    check_cwv: bool = False,
    check_links: bool = True,
) -> dict[str, Any]:
    """Evaluate technical SEO hygiene: canonical, noindex, hreflang, OG/Twitter, H1/meta, links, sitemap, headers."""
    parsed = urlparse(url)
    origin = f"{parsed.scheme}://{parsed.netloc}"

    title_tag = soup.find("title")
    title = title_tag.get_text(" ", strip=True) if title_tag else None

    meta_desc = None
    meta_robots = None
    og_tags: dict[str, str] = {}
    twitter_tags: dict[str, str] = {}
    for m in soup.find_all("meta"):
        name = (m.get("name") or "").lower().strip()
        prop = (m.get("property") or "").lower().strip()
        content = (m.get("content") or "").strip()
        if name == "description" and content:
            meta_desc = content
        elif name == "robots" and content:
            meta_robots = content
        elif prop.startswith("og:") and content:
            og_tags[prop] = content
        elif name.startswith("twitter:") and content:
            twitter_tags[name] = content

    canonical_tag = soup.find("link", rel=lambda v: v and "canonical" in [x.lower() for x in (v if isinstance(v, list) else [v])])
    canonical_url = canonical_tag.get("href", "").strip() if canonical_tag else None

    hreflangs = [
        {"lang": ln.get("hreflang"), "href": ln.get("href")}
        for ln in soup.find_all("link", rel=lambda v: v and "alternate" in [x.lower() for x in (v if isinstance(v, list) else [v])])
        if ln.get("hreflang")
    ]

    x_robots = response_headers.get("X-Robots-Tag") or response_headers.get("x-robots-tag") or ""
    combined_robots = f"{meta_robots or ''} {x_robots}".lower()
    is_noindex = "noindex" in combined_robots

    h1_list = [h.get_text(" ", strip=True) for h in soup.find_all("h1") if h.get_text(strip=True)]
    imgs = soup.find_all("img")
    missing_alt = sum(1 for img in imgs if not (img.get("alt") or "").strip())

    # Sitemap check
    sitemap_url = f"{origin}/sitemap.xml"
    sitemap_present = False
    try:
        sm_res, _ = safe_get(sitemap_url, timeout=6, resolve_dns=resolve_dns)
        sitemap_present = sm_res.status_code == 200 and ("<urlset" in sm_res.text or "<sitemapindex" in sm_res.text)
    except Exception:
        pass

    # Link sampling
    anchors = soup.find_all("a", href=True)
    internal = 0
    external = 0
    unique_http = []
    seen = set()
    for a in anchors:
        href = a["href"].strip()
        if not href or href.startswith(("#", "javascript:", "mailto:", "tel:")):
            continue
        abs_url = urljoin(url, href)
        p = urlparse(abs_url)
        if p.scheme in ("http", "https"):
            if p.netloc.lower() == parsed.netloc.lower():
                internal += 1
            else:
                external += 1
            if abs_url not in seen:
                seen.add(abs_url)
                unique_http.append(abs_url)

    broken_links = []
    if check_links and unique_http:
        with ThreadPoolExecutor(max_workers=4) as pool:
            for item in pool.map(_check_single_link, unique_http[:8]):
                if item:
                    broken_links.append({"url": item[0], "status": item[1]})

    lower_headers = {k.lower(): v for k, v in response_headers.items()}
    sec = {h: (h.lower() in lower_headers) for h in SECURITY_HEADERS}
    semantic_tags = {tag: len(soup.find_all(tag)) for tag in ("main", "article", "section", "nav", "header")}

    # Technical SEO Score (0..100)
    score = 0
    if url.startswith("https://"):
        score += 15
    if not is_noindex:
        score += 15
    if title and 20 <= len(title) <= 68:
        score += 15
    elif title:
        score += 8
    if meta_desc and 50 <= len(meta_desc) <= 165:
        score += 15
    elif meta_desc:
        score += 8
    if len(h1_list) == 1:
        score += 10
    elif h1_list:
        score += 5
    if canonical_url:
        score += 10
    if sitemap_present:
        score += 10
    if len(og_tags) >= 3:
        score += 5
    if semantic_tags["main"] > 0 or semantic_tags["article"] > 0:
        score += 5
    if broken_links:
        score = max(0, score - min(15, len(broken_links) * 5))
    score = max(0, min(100, score))

    return {
        "score": score,
        "https": url.startswith("https://"),
        "redirect_chain": redirect_chain,
        "title": title,
        "title_length": len(title) if title else 0,
        "meta_description": meta_desc,
        "meta_description_length": len(meta_desc) if meta_desc else 0,
        "canonical_url": canonical_url,
        "meta_robots": meta_robots,
        "is_noindex": is_noindex,
        "hreflang_count": len(hreflangs),
        "og_tags": og_tags,
        "twitter_tags": twitter_tags,
        "h1": h1_list,
        "images": {"total": len(imgs), "missing_alt": missing_alt},
        "links": {
            "total": len(anchors),
            "internal": internal,
            "external": external,
            "sampled_broken_count": len(broken_links),
            "broken_links": broken_links,
        },
        "sitemap": {"present": sitemap_present, "url": sitemap_url},
        "security_headers": sec,
        "semantic_tags": semantic_tags,
        "cwv": fetch_pagespeed_mobile(url) if check_cwv else {"available": False, "reason": "Skipped (enable CWV check to query PageSpeed)"},
    }
