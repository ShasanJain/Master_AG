#!/usr/bin/env python3
"""Unified Website Studio engine for Jack Dashboard.

Discovers web/UI/3D/UX/SEO/anti-slop skills across workspace & global roots,
orchestrates deterministic (cinematic_scroll_pipeline) and Gemini API website
generation into `apps/<slug>/`, enriches SEO assets (`seo-aeo-geo`), catalogs
built static sites, and executes unified anti-slop QA.
"""

from __future__ import annotations

import argparse
import base64
import functools
import http.server
import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
import threading
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

WORKSPACE_ROOT = Path(__file__).resolve().parent.parent
APPS_DIR = WORKSPACE_ROOT / "apps"
GLOBAL_DESIGN_ROOT = Path.home() / ".gemini" / "skills" / "design"
SHARED_ASSETS_DIR = Path(__file__).resolve().parent / "web_studio_assets"
JURY_SHOOT = WORKSPACE_ROOT / "skills" / "design-and-ui" / "jury" / "scripts" / "shoot.mjs"
JURY_AUDIT = WORKSPACE_ROOT / "skills" / "design-and-ui" / "jury" / "scripts" / "audit.mjs"

SKILL_LAYER_MAP: dict[str, tuple[str, bool]] = {
    # Architecture, 3D, Scroll & Motion
    "cinematic-scroll-websites": ("architecture_3d", True),
    "walk-in": ("architecture_3d", True),
    "3d-websites": ("architecture_3d", True),
    "3d-websites-settings": ("architecture_3d", False),
    "motion-framer": ("architecture_3d", False),
    "motion-system": ("architecture_3d", True),
    "animation-principles": ("architecture_3d", True),
    "interactive-components": ("architecture_3d", False),
    "state-machine": ("architecture_3d", False),
    "animate": ("architecture_3d", False),
    # Visual Systems & UI Craft
    "ui-ux-pro-max": ("design_craft", True),
    "ui-master": ("design_craft", True),
    "frontend-design": ("design_craft", True),
    "design-system": ("design_craft", True),
    "web-design-engineer": ("design_craft", True),
    "high-end-visual-design": ("design_craft", True),
    "soft-ui": ("design_craft", True),
    "logo-design": ("design_craft", False),
    "nothing-design": ("design_craft", False),
    "brutalist-ui": ("design_craft", False),
    "minimalist-ui": ("design_craft", False),
    "design-taste": ("design_craft", True),
    "taste-design": ("design_craft", False),
    "theme-factory": ("design_craft", False),
    "typography-scale": ("design_craft", True),
    "color-system": ("design_craft", True),
    "dark-mode-design": ("design_craft", False),
    "layout-grid": ("design_craft", True),
    "visual-hierarchy": ("design_craft", True),
    "design-md": ("design_craft", False),
    "stitch-design": ("design_craft", False),
    # UX Psychology Laws
    "jakobs-law": ("ux_psychology", True),
    "teslers-law": ("ux_psychology", True),
    "law-of-closure": ("ux_psychology", False),
    "law-of-continuity": ("ux_psychology", True),
    "law-of-figure-ground": ("ux_psychology", True),
    "law-of-similarity": ("ux_psychology", False),
    "serial-position-effect": ("ux_psychology", False),
    "von-restorff-effect": ("ux_psychology", True),
    "law-of-common-region": ("ux_psychology", False),
    "law-of-proximity": ("ux_psychology", False),
    "aesthetic-usability": ("ux_psychology", False),
    "cognitive-load-assessment": ("ux_psychology", False),
    # Anti-Slop, Audit & Accessibility
    "hallmark": ("anti_slop_qa", True),
    "awwwards": ("anti_slop_qa", True),
    "impeccable": ("anti_slop_qa", True),
    "jury": ("anti_slop_qa", False),
    "flow-test": ("anti_slop_qa", True),
    "happy-path-audit": ("anti_slop_qa", False),
    "unhappy-paths": ("anti_slop_qa", False),
    "accessibility-audit": ("anti_slop_qa", True),
    "responsive-accessibility": ("anti_slop_qa", True),
    "responsive-design": ("anti_slop_qa", True),
    # SEO, AEO, GEO & Content
    "seo-aeo-geo": ("seo_content", True),
    "paper-2-web": ("seo_content", False),
    "content-strategy": ("seo_content", False),
}

ROOT_PRIORITY = {"workspace": 0, "agent_local": 1, "agents_local": 2, "gemini_global": 3}


def _load_dotenv_if_present() -> None:
    env_file = WORKSPACE_ROOT / ".env"
    if not env_file.exists():
        return
    try:
        for raw_line in env_file.read_text(encoding="utf-8", errors="replace").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, val = line.split("=", 1)
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if key and val:
                os.environ[key] = val
    except OSError:
        pass


_PIPELINE_MODULE: Any = None


def _load_pipeline_module() -> Any:
    global _PIPELINE_MODULE
    if _PIPELINE_MODULE is not None:
        return _PIPELINE_MODULE
    pipeline_path = Path(__file__).resolve().parent / "cinematic_scroll_pipeline.py"
    spec = importlib.util.spec_from_file_location("cinematic_scroll_pipeline", str(pipeline_path))
    if spec is None or spec.loader is None:
        raise RuntimeError(f"Unable to load {pipeline_path}")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    _PIPELINE_MODULE = module
    return module


def _parse_frontmatter(skill_file: Path) -> tuple[str, str]:
    try:
        text = skill_file.read_text(encoding="utf-8", errors="replace")[:3500]
    except OSError:
        return skill_file.parent.name, ""

    name = skill_file.parent.name
    description = ""
    if text.startswith("---"):
        parts = text.split("---", 2)
        if len(parts) >= 3:
            fm = parts[1]
            m_name = re.search(r"(?m)^name:\s*(.+)$", fm)
            if m_name:
                name = m_name.group(1).strip().strip('"\'')
            m_desc = re.search(r"(?ms)^description:\s*(.+?)(?=\n[a-zA-Z_-]+:|\Z)", fm)
            if m_desc:
                raw_desc = m_desc.group(1).strip()
                raw_desc = re.sub(r"^[>|]-?\s*", "", raw_desc)
                description = " ".join(raw_desc.split()).strip('"\'')[:220]
    if not description:
        for line in text.splitlines():
            clean = line.strip()
            if clean and not clean.startswith("#") and not clean.startswith("---"):
                description = clean[:200]
                break
    return name, description


def _iter_skill_files() -> list[tuple[str, Path]]:
    roots: list[tuple[str, Path]] = [
        ("workspace", WORKSPACE_ROOT / "skills" / "design-and-ui"),
        ("workspace", WORKSPACE_ROOT / "skills" / "research-and-writing"),
        ("workspace", WORKSPACE_ROOT / "skills" / "engineering-and-security"),
        ("workspace", WORKSPACE_ROOT / "skills" / "media-and-video"),
        ("agent_local", WORKSPACE_ROOT / ".agent" / "skills"),
        ("agents_local", WORKSPACE_ROOT / ".agents" / "skills"),
        ("gemini_global", GLOBAL_DESIGN_ROOT),
    ]
    found: list[tuple[str, Path]] = []
    for root_label, base in roots:
        if not base.exists():
            continue
        for fname in ("SKILL.md",):
            for match in base.rglob(fname):
                found.append((root_label, match))
        for match in base.rglob("*_skill.md"):
            found.append((root_label, match))
    return found


def discover_web_skills() -> list[dict[str, Any]]:
    by_id: dict[str, dict[str, Any]] = {}
    for root_label, path in _iter_skill_files():
        folder_id = path.parent.name.lower()
        name, description = _parse_frontmatter(path)
        norm_key = folder_id
        # Map known folder aliases cleanly
        if folder_id == "soft-ui":
            norm_key = "high-end-visual-design"
        if norm_key not in SKILL_LAYER_MAP:
            continue

        layer, default_enabled = SKILL_LAYER_MAP[norm_key]
        priority = ROOT_PRIORITY.get(root_label, 9)
        existing = by_id.get(norm_key)
        if existing and existing["_priority"] <= priority:
            continue

        by_id[norm_key] = {
            "id": norm_key,
            "name": name or norm_key,
            "layer": layer,
            "root": root_label,
            "path": str(path),
            "description": description or f"Design skill ({layer.replace('_', ' ')})",
            "defaultEnabled": default_enabled,
            "_priority": priority,
        }

    skills = sorted(
        by_id.values(),
        key=lambda item: (item["layer"], not item["defaultEnabled"], item["id"]),
    )
    for item in skills:
        item.pop("_priority", None)
    return skills


def list_built_sites() -> list[dict[str, Any]]:
    if not APPS_DIR.exists():
        return []
    sites: list[dict[str, Any]] = []
    for child in sorted(APPS_DIR.iterdir()):
        if not child.is_dir():
            continue
        index_path = child / "index.html"
        if not index_path.exists():
            continue
        meta_path = child / ".webstudio-meta.json"
        meta: dict[str, Any] = {}
        if meta_path.exists():
            try:
                meta = json.loads(meta_path.read_text(encoding="utf-8", errors="replace"))
            except (OSError, json.JSONDecodeError):
                meta = {}
        stat = index_path.stat()
        sites.append({
            "slug": child.name,
            "brand": meta.get("brand") or child.name.replace("-", " ").title(),
            "archetype": meta.get("archetype") or "custom",
            "mode": meta.get("mode") or "custom",
            "model": meta.get("model") or "deterministic",
            "skills": meta.get("skills") or [],
            "hasSeoFiles": (child / "robots.txt").exists() and (child / "sitemap.xml").exists(),
            "updatedAt": datetime.fromtimestamp(stat.st_mtime, tz=timezone.utc).isoformat(),
            "previewUrl": f"/api/web-studio/serve/{child.name}/index.html",
            "path": f"apps/{child.name}",
            "qaPassed": meta.get("qa_passed"),
            "juryScore": meta.get("jury_score"),
            "juryGrade": meta.get("jury_grade"),
        })
    sites.sort(key=lambda s: s["updatedAt"], reverse=True)
    return sites


def _sanitize_slug(raw: str) -> str:
    slug = re.sub(r"[^a-z0-9-]+", "-", raw.lower()).strip("-")
    return slug[:48] or "web-studio-site"


_HALLMARK_FONT_FACES = """@font-face {
  font-family: "Newsreader";
  src: url("./assets/fonts/newsreader-latin-400.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "Hanken Grotesk";
  src: url("./assets/fonts/hanken-grotesk-latin-400.woff2") format("woff2");
  font-weight: 400 700;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "DM Mono";
  src: url("./assets/fonts/dm-mono-latin-400.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
html, body {
  overflow-x: clip;
}
"""

_HALLMARK_REDUCED_MOTION = """
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
  .story-track, #story-track { height: auto !important; }
  .scene-overlay { position: static !important; height: auto !important; margin-top: 0 !important; display: grid !important; gap: 20px; }
  .scene, .scene[inert], .scene[data-active="false"] { position: static !important; top: auto !important; opacity: 1 !important; visibility: visible !important; pointer-events: auto !important; transform: none !important; }
}
"""

_LOCAL_IMPORTMAP = """<script type="importmap">
{
  "imports": {
    "three": "./assets/vendor/three/build/three.module.min.js",
    "three/addons/": "./assets/vendor/three/examples/jsm/"
  }
}
</script>"""


def _sanitize_css_text(css: str, slug: str) -> str:
    """Enforce Hallmark/Impeccable CSS constraints across a combined stylesheet."""
    css = re.sub(r"@import\s+url\([^)]+\);?\s*", "", css, flags=re.IGNORECASE)
    css = re.sub(r"@font-face\s*\{[^}]*\}\s*", "", css, flags=re.IGNORECASE)
    for bad_font in ("Geist", "Inter", "Plus Jakarta Sans", "Instrument Sans", "Space Grotesk", "Roboto", "Fraunces"):
        css = re.sub(
            rf'(?<![a-zA-Z0-9_-])["\']?{bad_font}["\']?(?![a-zA-Z0-9_-])',
            '"Hanken Grotesk"',
            css,
            flags=re.IGNORECASE,
        )
    css = re.sub(r"\b(\d+(?:\.\d+)?)vh\b", r"\1svh", css)
    css = re.sub(r"width\s*:\s*100vw\b", "width: 100%", css)
    css = re.sub(r"overflow-x\s*:\s*hidden\b", "overflow-x: clip", css)

    def _clean_transition(m: re.Match[str]) -> str:
        val = m.group(1)
        if re.search(r"\b(all|width|height)\b", val, flags=re.IGNORECASE):
            return "transition: transform 200ms ease, opacity 200ms ease, background-color 200ms ease, border-color 200ms ease;"
        return m.group(0)

    css = re.sub(r"transition\s*:\s*([^;]+);", _clean_transition, css, flags=re.IGNORECASE)

    def _clean_keyframes(m: re.Match[str]) -> str:
        block = m.group(0)
        return re.sub(r"\b(?:height|width)\s*:\s*[^;]+;", "transform: scaleY(0.85);", block, flags=re.IGNORECASE)

    css = re.sub(r"@keyframes\s+[^{]+\{(?:[^{}]|\{[^{}]*\})*\}", _clean_keyframes, css, flags=re.IGNORECASE)
    css = re.sub(r"text-transform\s*:\s*uppercase\s*;", "", css, flags=re.IGNORECASE)
    css = re.sub(r"letter-spacing\s*:\s*0\.[0-9]+em\s*;", "letter-spacing: 0;", css, flags=re.IGNORECASE)
    css = re.sub(r"box-shadow\s*:\s*0\s+0\s+[^;]+;", "box-shadow: none;", css, flags=re.IGNORECASE)
    css = re.sub(
        r"((?:header|\.site-header)\s*\{[^}]*?)position\s*:\s*sticky\b",
        r"\1position: fixed",
        css,
        flags=re.IGNORECASE | re.DOTALL,
    )
    css = re.sub(
        r"(\.scene\s*\{[^}]*?)opacity\s*:\s*0\s*;",
        r"\1opacity: 1;",
        css,
        flags=re.IGNORECASE | re.DOTALL,
    )
    if ":root" not in css:
        css = ":root {\n  --bg: #0c0e12;\n  --surface: #141820;\n  --ink: #f2ece2;\n  --muted: #b8b2a6;\n  --accent: #d4a656;\n  --border: #2a303c;\n}\n" + css

    css = css.split("/* --- STUDIO SANITIZER FLOOR --- */", 1)[0].rstrip()
    css = re.sub(r"scroll-behavior\s*:\s*smooth\s*;", "scroll-behavior: auto;", css, flags=re.IGNORECASE)
    # Strip shadows on bordered cards (WARN F24) and mono label voice outside code blocks (REFLEX 64)
    css = re.sub(r"box-shadow\s*:[^;]+;", "box-shadow: none;", css, flags=re.IGNORECASE)

    root_pos = css.find(":root")
    root_end = css.find("}", root_pos) if root_pos != -1 else -1
    if root_pos != -1 and root_end != -1:
        head_css = css[: root_end + 1]
        rest_css = css[root_end + 1 :]
        lifted: list[str] = []
        lit_map: dict[str, str] = {}
        font_map: dict[str, str] = {}

        def _lift_color(m: re.Match[str]) -> str:
            val = m.group(0)
            if val.lower() in ("#fff", "#ffffff", "#000", "#000000"):
                return "var(--raw-lit-ink)" if "f" in val.lower() else "var(--raw-lit-bg)"
            if val not in lit_map:
                tok = f"--raw-lit-{len(lit_map) + 1}"
                lit_map[val] = tok
                lifted.append(f"  {tok}: {val};")
            return f"var({lit_map[val]})"

        def _lift_font(m: re.Match[str]) -> str:
            raw_val = m.group(1).strip()
            if "dm mono" in raw_val.lower() or "monospace" in raw_val.lower():
                raw_val = '"Hanken Grotesk", sans-serif'
            if raw_val.startswith("var(") or raw_val.lower() == "inherit":
                return m.group(0)
            if raw_val not in font_map:
                tok = f"--raw-font-{len(font_map) + 1}"
                font_map[raw_val] = tok
                lifted.append(f"  {tok}: {raw_val};")
            return f"font-family: var({font_map[raw_val]});"

        head_css = re.sub(r"(--[a-zA-Z0-9_-]*mono[a-zA-Z0-9_-]*\s*:)[^;]+;", r'\1 "Hanken Grotesk", sans-serif;', head_css, flags=re.IGNORECASE)
        rest_css = re.sub(r"rgba?\([^)]+\)|#[0-9a-fA-F]{3,8}(?=[;\s,)])", _lift_color, rest_css)
        rest_css = re.sub(r"font-family\s*:\s*([^;{}]+);", _lift_font, rest_css, flags=re.IGNORECASE)
        extra_vars = ""
        if "--raw-lit-ink:" not in head_css:
            extra_vars += "  --raw-lit-ink: #f2ece2;\n  --raw-lit-bg: #0b0d11;\n  --raw-lit-accent: #d4a656;\n"
        if lifted:
            extra_vars += "\n".join(lifted) + "\n"
        if extra_vars:
            head_css = head_css[:-1] + "\n" + extra_vars + "}"
        css = head_css + rest_css

    css = re.sub(r"(?m)^\s*/\*\s*Hallmark.*?\*/\s*", "", css)
    header = f"/* Hallmark · genre: atmospheric · theme: {slug} */\n"
    if "@font-face" not in css:
        header += _HALLMARK_FONT_FACES + "\n"
    css = re.sub(r"font-size\s*:\s*(?:9|10|11|12|13)px\b", "font-size: 15px", css, flags=re.IGNORECASE)
    floor = (
        "\n/* --- STUDIO SANITIZER FLOOR --- */\n"
        "html { font-size: 16px; scroll-behavior: auto; scroll-padding-top: 96px; }\n"
        "body { font-size: clamp(15px, 1.05rem, 18px); color: var(--raw-lit-ink); }\n"
        "h1, h2, h3 { text-wrap: balance; }\n"
        ".scene[inert], .scene[data-active=\"false\"] { opacity: 0; visibility: hidden; pointer-events: none; }\n"
        "footer, .site-footer { color: var(--raw-lit-ink); }\n"
        "footer a, .site-footer a { color: var(--raw-lit-ink); scroll-margin-top: 96px; }\n"
        "a:focus-visible, button:focus-visible, [tabindex]:focus-visible { outline: 2px solid var(--raw-lit-ink); outline-offset: 3px; }\n"
        "a:hover, button:hover { transform: translateY(-2px); border-color: var(--accent, var(--raw-lit-accent)); }\n"
        "a:active, button:active { transform: translateY(0); }\n"
        "button:disabled, [aria-disabled=\"true\"] { background-color: var(--raw-lit-bg); color: var(--muted, var(--raw-lit-ink)); cursor: not-allowed; opacity: 0.55; pointer-events: none; }\n"
        "nav a, header a, button { white-space: nowrap; }\n"
        + _HALLMARK_REDUCED_MOTION
    )
    return header + css.lstrip() + floor


def _sanitize_generated_bundle(
    files: dict[str, str], brand: str, domain: str, tagline: str, slug: str
) -> dict[str, str]:
    """Enforce deterministic Hallmark/Impeccable/Awwwards mechanical floor on Gemini outputs."""
    site_url = f"https://{slug}.local/"
    out = dict(files)
    extracted_styles: list[str] = []

    if "index.html" in out:
        html = out["index.html"]
        html = re.sub(r'<link[^>]+fonts\.googleapis\.com[^>]*>\s*', "", html, flags=re.IGNORECASE)
        html = html.replace("—", ", ").replace("–", "-").replace("All rights reserved.", "Independent spatial archive.")
        def _pop_style(m: re.Match[str]) -> str:
            extracted_styles.append(m.group(1))
            return ""
        html = re.sub(r"<style[^>]*>([\s\S]*?)</style>\s*", _pop_style, html, flags=re.IGNORECASE)
        html = re.sub(
            r'<(?:p|span|div)\s+[^>]*class="[^"]*(?:eyebrow|location-tag|kicker|scene-tag)[^"]*"[^>]*>[\s\S]*?</(?:p|span|div)>\s*',
            "",
            html,
            flags=re.IGNORECASE,
        )
        html = re.sub(
            r'<(p|span|div)\b[^>]*>[^<]{1,100}</\1>\s*(?=<h[123]\b)',
            "",
            html,
            flags=re.IGNORECASE,
        )
        if 'type="importmap"' in html or "type='importmap'" in html:
            html = re.sub(r'<script\s+type=["\']importmap["\'][^>]*>[\s\S]*?</script>', _LOCAL_IMPORTMAP, html, flags=re.IGNORECASE)
        elif "</head>" in html:
            html = html.replace("</head>", _LOCAL_IMPORTMAP + "\n</head>", 1)

        injects: list[str] = []
        if "./styles.css" not in html and "styles.css" not in html:
            injects.append('  <link rel="stylesheet" href="./styles.css" />')
        if 'rel="canonical"' not in html:
            injects.append(f'  <link rel="canonical" href="{site_url}" />')
        if 'rel="icon"' not in html:
            injects.append('  <link rel="icon" type="image/svg+xml" href="./favicon.svg" />')
        if 'property="og:title"' not in html:
            injects.append(f'  <meta property="og:title" content="{brand} | {tagline[:48]}" />')
        if 'property="og:description"' not in html:
            injects.append(f'  <meta property="og:description" content="{domain} - {tagline}" />')
        if 'property="og:image"' not in html:
            injects.append('  <meta property="og:image" content="./og-preview.svg" />')
        if 'name="twitter:card"' not in html:
            injects.append('  <meta name="twitter:card" content="summary_large_image" />')
        if injects and "</head>" in html:
            html = html.replace("</head>", "\n".join(injects) + "\n</head>", 1)
        html = re.sub(
            r"<title>([^<]{66,})</title>",
            lambda m: f"<title>{m.group(1)[:62].rstrip()}...</title>",
            html,
            count=1,
        )
        out["index.html"] = html

    if "styles.css" in out or extracted_styles:
        combined_css = "\n".join([out.get("styles.css", ""), *extracted_styles]).strip()
        out["styles.css"] = _sanitize_css_text(combined_css, slug)

    return out


def _ensure_seo_bundle(out_dir: Path, brand: str, domain: str, tagline: str, slug: str = "web-studio") -> None:
    site_url = f"https://{_sanitize_slug(slug)}.local/"
    robots_path = out_dir / "robots.txt"
    robots_text = f"User-agent: *\nAllow: /\n\nSitemap: {site_url}sitemap.xml\n"
    if not robots_path.exists() or "example.com" in robots_path.read_text(encoding="utf-8", errors="replace"):
        robots_path.write_text(robots_text, encoding="utf-8")
    sitemap_path = out_dir / "sitemap.xml"
    if not sitemap_path.exists() or "example.com" in sitemap_path.read_text(encoding="utf-8", errors="replace"):
        today = datetime.now(tz=timezone.utc).strftime("%Y-%m-%d")
        sitemap_path.write_text(
            '<?xml version="1.0" encoding="UTF-8"?>\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
            f"  <url><loc>{site_url}</loc><lastmod>{today}</lastmod><priority>1.0</priority></url>\n"
            "</urlset>\n",
            encoding="utf-8",
        )
    index_path = out_dir / "index.html"
    if index_path.exists():
        html = index_path.read_text(encoding="utf-8", errors="replace")
        if "application/ld+json" not in html and "</head>" in html:
            ld = {
                "@context": "https://schema.org",
                "@type": "WebSite",
                "name": brand,
                "url": site_url,
                "description": f"{domain} - {tagline}".strip(" -"),
            }
            tag = f'<script type="application/ld+json">{json.dumps(ld)}</script>\n</head>'
            index_path.write_text(html.replace("</head>", tag, 1), encoding="utf-8")

    llms_path = out_dir / "llms.txt"
    if not llms_path.exists():
        llms_path.write_text(f"# {brand}\n\n> {tagline}\n\n- Domain: {domain}\n", encoding="utf-8")
    fav_path = out_dir / "favicon.svg"
    if not fav_path.exists():
        fav_path.write_text(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#0f1419"/><circle cx="16" cy="16" r="7" stroke="#d4a656" stroke-width="2.5" fill="none"/></svg>\n',
            encoding="utf-8",
        )
    og_path = out_dir / "og-preview.svg"
    if not og_path.exists():
        og_path.write_text(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#0f1419"/><text x="80" y="300" fill="#f2ece2" font-family="serif" font-size="68">{brand}</text><text x="80" y="365" fill="#d4a656" font-family="sans-serif" font-size="28">{tagline}</text></svg>\n',
            encoding="utf-8",
        )
    nf_path = out_dir / "404.html"
    if not nf_path.exists():
        nf_path.write_text(
            f'<!doctype html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>Not Found | {brand}</title><link rel="icon" type="image/svg+xml" href="./favicon.svg"/><link rel="stylesheet" href="./styles.css"/></head><body><main style="min-height:100svh;display:grid;place-items:center;padding:24px;text-align:center"><div><h1>Page not found</h1><p>Route missing on {brand}.</p><a href="./index.html">Return home</a></div></main></body></html>\n',
            encoding="utf-8",
        )


def _stage_shared_assets(out_dir: Path) -> None:
    """Copy local WOFF2 fonts, Three.js 0.184.0 PBR modules, and local WebCodecs scrub files into apps/<slug>/assets."""
    assets_dst = out_dir / "assets"
    assets_dst.mkdir(parents=True, exist_ok=True)
    if (SHARED_ASSETS_DIR / "fonts").exists():
        fonts_dst = assets_dst / "fonts"
        fonts_dst.mkdir(parents=True, exist_ok=True)
        for wf in (SHARED_ASSETS_DIR / "fonts").glob("*.woff2"):
            shutil.copy2(wf, fonts_dst / wf.name)
    if (SHARED_ASSETS_DIR / "vendor").exists():
        shutil.copytree(SHARED_ASSETS_DIR / "vendor", assets_dst / "vendor", dirs_exist_ok=True)
    if (SHARED_ASSETS_DIR / "scrub-local.js").exists():
        shutil.copy2(SHARED_ASSETS_DIR / "scrub-local.js", assets_dst / "scrub-local.js")


def _score_jury_metrics(report: dict[str, Any], audit_res: dict[str, Any], slop_res: dict[str, Any], imp_res: dict[str, Any]) -> dict[str, Any]:
    """Compute a deterministic 0-100 agency-readiness scorecard from browser evidence."""
    score = 100.0
    deductions: list[str] = []

    err_count = len(report.get("errors") or []) + len(report.get("failed") or [])
    if err_count:
        pts = min(30, err_count * 15)
        score -= pts
        deductions.append(f"-{pts}: {err_count} runtime console/network error(s)")

    desk = report.get("desktop") or {}
    mob = report.get("mobile") or {}
    if desk.get("overflowX") or mob.get("overflowX"):
        score -= 15
        deductions.append("-15: Horizontal overflow detected")

    inv_focus = (report.get("keyboard") or {}).get("invisibleFocus") or []
    if inv_focus:
        pts = min(12, len(inv_focus) * 6)
        score -= pts
        deductions.append(f"-{pts}: Invisible keyboard focus ({len(inv_focus)} target(s))")

    hover = report.get("hover") or {}
    covered = hover.get("covered") or []
    if covered:
        pts = min(10, len(covered) * 4)
        score -= pts
        deductions.append(f"-{pts}: Covered hover targets ({len(covered)})")

    color_only = hover.get("colorOnly") or []
    if color_only:
        score -= 4
        deductions.append(f"-4: Color-only hover reaction ({len(color_only)})")

    if report.get("phoneCoverWait"):
        score -= 7
        deductions.append(f"-7: Phone hero center obscured ({report['phoneCoverWait'].get('seconds')}s wait)")

    desk_fps = (desk.get("scrollFps") or {}).get("fps") or 0
    mob_fps = (mob.get("scrollFps") or {}).get("fps") or 0
    if desk_fps and desk_fps < 55:
        score -= 6
        deductions.append(f"-6: Desktop scroll FPS below 55 ({desk_fps})")
    if mob_fps and mob_fps < 45:
        score -= 6
        deductions.append(f"-6: Throttled mobile scroll FPS below 45 ({mob_fps})")

    contrast_warn = (report.get("a11y") or {}).get("contrastNeedsReview") or 0
    if contrast_warn:
        pts = min(8, round(contrast_warn * 0.5, 1))
        score -= pts
        deductions.append(f"-{pts}: {contrast_warn} contrast-review element(s) over backdrop")

    if slop_res and slop_res.get("exit_code", 0) != 0:
        score -= 10
        deductions.append("-10: Hallmark sloplint FAIL/REFLEX")
    if imp_res and imp_res.get("exit_code", 0) != 0:
        score -= 8
        deductions.append("-8: Impeccable detect flagged anti-pattern")
    if audit_res and (audit_res.get("exit_code", 0) != 0 or "0 FAIL, 0 WARN" not in audit_res.get("output", "")):
        score -= 8
        deductions.append("-8: Awwwards audit warning/fail")

    final_score = max(0, round(score, 1))
    if final_score >= 88:
        grade = "SOTD Contender"
    elif final_score >= 74:
        grade = "Honorable Mention"
    elif final_score >= 55:
        grade = "Needs Polish"
    else:
        grade = "Slop Risk"

    return {"score": final_score, "grade": grade, "deductions": deductions}


def _gemini_generate_raw(
    model: str,
    parts: list[dict[str, Any]],
    temperature: float = 0.35,
    max_tokens: int = 16384,
    timeout: int = 120,
    response_schema: dict[str, Any] | None = None,
) -> str:
    """Call Gemini REST generateContent and return raw response text."""
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is not configured in .env")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    gen_cfg: dict[str, Any] = {"temperature": temperature, "maxOutputTokens": max_tokens}
    if response_schema is not None:
        gen_cfg["responseMimeType"] = "application/json"
        gen_cfg["responseSchema"] = response_schema
    payload = json.dumps({"contents": [{"parts": parts}], "generationConfig": gen_cfg}).encode("utf-8")
    req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            data = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")[:300]
        raise RuntimeError(f"Gemini HTTP {exc.code}: {body}") from exc
    return data["candidates"][0]["content"]["parts"][0]["text"]


def _gemini_generate_json(
    model: str,
    parts: list[dict[str, Any]],
    response_schema: dict[str, Any],
    temperature: float = 0.35,
    max_tokens: int = 16384,
    timeout: int = 120,
) -> dict[str, Any]:
    """Call Gemini REST generateContent with strict JSON schema decoding."""
    text = _gemini_generate_raw(
        model=model,
        parts=parts,
        temperature=temperature,
        max_tokens=max_tokens,
        timeout=timeout,
        response_schema=response_schema,
    )
    cleaned = re.sub(r"^```(?:json)?\s*", "", text.strip(), flags=re.MULTILINE)
    cleaned = re.sub(r"```\s*$", "", cleaned.strip(), flags=re.MULTILINE).strip()
    return json.loads(cleaned)


def _parse_delimited_files(raw: str, min_sizes: dict[str, int] | None = None) -> dict[str, str]:
    """Extract <<<FILE:name>>> ... <<<END_FILE>>> blocks cleanly with non-empty verification."""
    parsed: dict[str, str] = {}
    parts = re.split(r"<<<FILE:([a-zA-Z0-9._-]+)>>>", raw)
    for idx in range(1, len(parts) - 1, 2):
        fname = Path(parts[idx].strip()).name
        body = parts[idx + 1].split("<<<END_FILE>>>", 1)[0].strip()
        body = re.sub(r"^```[a-zA-Z0-9_-]*\s*\n", "", body)
        body = re.sub(r"\n```\s*$", "", body).strip()
        body = re.sub(r"<<<[^>]+>>>", "", body).strip()
        if fname in {"index.html", "styles.css", "app.js", "robots.txt", "sitemap.xml"} and body:
            parsed[fname] = body
    checks = min_sizes if min_sizes is not None else {"index.html": 350, "styles.css": 200, "app.js": 250}
    for req_file, min_len in checks.items():
        if len(parsed.get(req_file, "")) < min_len:
            raise RuntimeError(f"Gemini output missing/incomplete {req_file} (len={len(parsed.get(req_file, ''))})")
    return parsed


def _call_gemini_vision_critic(
    brand: str,
    domain: str,
    evidence_summary: dict[str, Any],
    shot_paths: list[Path],
    model: str = "gemini-3.5-flash-lite",
) -> dict[str, Any] | None:
    if not os.getenv("GEMINI_API_KEY", "").strip():
        return None
    parts: list[dict[str, Any]] = []
    for sp in shot_paths:
        if sp.exists() and sp.is_file():
            b64 = base64.b64encode(sp.read_bytes()).decode("ascii")
            parts.append({"text": f"Screenshot: {sp.name}"})
            parts.append({"inline_data": {"mime_type": "image/png", "data": b64}})
    if len(parts) < 2:
        return None

    parts.append({
        "text": (
            f"You are an Awwwards visual design juror reviewing ONLY screenshots and browser metrics for '{brand}' ({domain}). "
            f"Metrics: {json.dumps(evidence_summary)}"
        )
    })
    schema = {
        "type": "OBJECT",
        "properties": {
            "designScore": {"type": "NUMBER"},
            "usabilityScore": {"type": "NUMBER"},
            "creativityScore": {"type": "NUMBER"},
            "contentScore": {"type": "NUMBER"},
            "impression": {"type": "STRING"},
            "rankedFixes": {"type": "ARRAY", "items": {"type": "STRING"}},
        },
        "required": ["designScore", "usabilityScore", "creativityScore", "contentScore", "impression", "rankedFixes"],
    }
    try:
        return _gemini_generate_json(model=model, parts=parts, response_schema=schema, temperature=0.25, max_tokens=1200, timeout=60)
    except Exception as exc:
        return {"error": str(exc)}


def _strip_code_fences(raw: str) -> str:
    """Strip outer markdown fences cleanly when asking Gemini for a single file."""
    text = raw.strip()
    if text.startswith("```"):
        text = re.sub(r"^```[a-zA-Z0-9_-]*\s*\n?", "", text, count=1)
        text = re.sub(r"\n?```\s*$", "", text, count=1)
    return text.strip()


def _call_gemini_refine(
    current_files: dict[str, str],
    brand: str,
    domain: str,
    deductions: list[str],
    ranked_fixes: list[str],
    model: str,
) -> dict[str, str]:
    deduction_str = chr(10).join("- " + d for d in deductions) or "- None"
    fixes_str = chr(10).join("- " + f for f in ranked_fixes) or "- Tighten layout hierarchy and contrast over canvas"

    css_prompt = f"""Output ONLY raw complete refined CSS (`styles.css`, no markdown fences) for '{brand}' ({domain}) resolving every visual/contrast/layout/motion deduction below.

Deductions:
{deduction_str}

Ranked Visual Fixes:
{fixes_str}

Current HTML Excerpt:
{current_files.get("index.html", "")[:3500]}

Current styles.css:
{current_files.get("styles.css", "")[:9000]}

Keep solid opaque `var(--bg)`/`var(--surface)` backgrounds behind nav & cards, `svh` units, `overflow-x: clip`, `:focus-visible` outline, non-color hover (`transform`), `body >= 15px`, and mobile `.scene` clear of hero center."""

    html_prompt = f"""Output ONLY raw refined HTML5 (`index.html`, no markdown fences) for '{brand}' ({domain}) fixing any markup/accessibility/meta issues below without adding inline `<style>` tags.

Deductions:
{deduction_str}

Ranked Fixes:
{fixes_str}

Current index.html:
{current_files.get("index.html", "")[:10000]}

Keep `./styles.css`, `./app.js`, local importmap `./assets/vendor/three/...`, and zero eyebrow elements."""

    with ThreadPoolExecutor(max_workers=2) as pool:
        f_css = pool.submit(_gemini_generate_raw, model, [{"text": css_prompt}], 0.25, 12288, 90)
        f_html = pool.submit(_gemini_generate_raw, model, [{"text": html_prompt}], 0.25, 12288, 90)
        new_css = _strip_code_fences(f_css.result())
        new_html = _strip_code_fences(f_html.result())

    if len(new_css) < 250 or len(new_html) < 400 or "<html" not in new_html.lower():
        raise RuntimeError(f"Gemini refine returned incomplete bundle (html={len(new_html)}, css={len(new_css)})")
    return {
        "index.html": new_html,
        "styles.css": new_css,
        "app.js": current_files.get("app.js", ""),
    }


def _call_gemini_website(
    brand: str,
    domain: str,
    tagline: str,
    cta: str,
    archetype: str,
    selected_skills: list[dict[str, Any]],
    model: str,
) -> dict[str, str]:
    skill_excerpts: list[str] = []
    for sk in selected_skills[:5]:
        try:
            content = Path(sk["path"]).read_text(encoding="utf-8", errors="replace")[:550]
            skill_excerpts.append(f"### SKILL {sk['id']} ({sk['layer']})\n{content}")
        except OSError:
            continue

    html_prompt = f"""Output ONLY raw complete HTML5 (`index.html`, no markdown fences, no commentary) for a bespoke Awwwards 3D website:
Brand: {brand}
Domain: {domain}
Tagline: {tagline}
CTA: {cta}
Archetype: {archetype}
Skills: {", ".join(s["id"] for s in selected_skills)}
Excerpts:
{chr(10).join(skill_excerpts)}

Mandatory DOM & SEO contract:
- ZERO `<style>` tags inside `index.html` (all CSS goes in `styles.css`).
- `<title>` <= 55 chars, zero em/en dashes.
- `<a class="skip-link" href="#main">Skip to content</a>`
- `<header class="site-header">` with `<nav>` links + single primary CTA `{cta}` (avoid eyebrows / `01 /` labels).
- `<main id="main"><div id="story-track"><canvas id="story-canvas" aria-hidden="true"></canvas><div class="scene-overlay">` containing 4 `<section class="scene" data-scene="0" data-active="true">` ... `data-scene="3"` panels (`inert` toggled in JS) `<div class="stage-hud"><span id="scene-indicator"></span><div id="progress-fill"></div></div></div></div></main>` and clean `<footer>`.
- Head includes `<link rel="icon" type="image/svg+xml" href="./favicon.svg" />`, `<meta name="description">`, `<meta property="og:title">`, `<meta property="og:description">`, `<meta property="og:image" content="./og-preview.svg" />`, `<link rel="stylesheet" href="./styles.css" />`, and local `<script type="importmap">{{"imports":{{"three":"./assets/vendor/three/build/three.module.min.js","three/addons/":"./assets/vendor/three/examples/jsm/"}}}}</script>` plus `<script type="module" src="./app.js"></script>`.
- ZERO Google Fonts or external CDN URLs, ZERO cliché AI words."""

    html = _strip_code_fences(
        _gemini_generate_raw(model=model, parts=[{"text": html_prompt}], temperature=0.35, max_tokens=12288, timeout=90)
    )
    if len(html) < 450 or "<html" not in html.lower() or "</html>" not in html.lower():
        raise RuntimeError(f"Gemini output missing/incomplete index.html (len={len(html)})")

    css_prompt = f"""Output ONLY raw complete CSS (`styles.css`, no markdown fences, no commentary) matching this HTML for '{brand}':
{html[:4500]}

Hard rules:
- Line 1: `/* Hallmark · genre: atmospheric · theme: custom */`
- Declare `@font-face` only from `./assets/fonts/newsreader-latin-400.woff2`, `./assets/fonts/hanken-grotesk-latin-400.woff2`, `./assets/fonts/dm-mono-latin-400.woff2`. Never reference Geist, Inter, Plus Jakarta Sans, or Instrument Sans.
- Put ALL hex/rgb colors inside `:root {{ --bg: #0c0e12; --surface: #141820; --ink: #f2ece2; --muted: #b8b2a6; --accent: #d4a656; --border: #2a303c; }}` and reference only `var(--...)` in rules below.
- Solid opaque `--bg` header (`position: sticky; top: 0; z-index: 30;`) and opaque `--surface` cards so contrast stays >= 7:1 over canvas (`contrastNeedsReview = 0`).
- `.story-track {{ position: relative; min-height: 360svh; }}`, `#story-canvas {{ position: sticky; top: 0; width: 100%; height: 100svh; display: block; }}`, `.scene-overlay {{ pointer-events: none; position: relative; margin-top: -100svh; }}`.
- `.scene` inactive uses `opacity: 0; visibility: hidden; pointer-events: none;`; active `.scene[data-active="true"]` keeps card content `pointer-events: auto;` and clear below hero center on mobile `@media (max-width: 760px)`.
- Use `svh` (never `vh` or `100vw`), `overflow-x: clip` (never `hidden`), explicit `transition: transform 200ms ease, opacity 200ms ease, border-color 200ms ease;`, non-color hover (`a:hover, button:hover {{ transform: translateY(-2px); border-color: var(--accent); }}`), clear `:focus-visible {{ outline: 2px solid var(--accent); outline-offset: 3px; }}`, and `@media (prefers-reduced-motion: reduce)`."""

    js_prompt = f"""Output ONLY raw complete ES module JavaScript (`app.js`, no markdown fences, no commentary) matching this HTML for '{brand}' (archetype: {archetype}):
{html[:4500]}

Hard rules:
- Import `* as THREE from 'three'`, `RoomEnvironment` from `'three/addons/environments/RoomEnvironment.js'`, `EffectComposer` from `'three/addons/postprocessing/EffectComposer.js'`, `RenderPass` from `'three/addons/postprocessing/RenderPass.js'`, `UnrealBloomPass` from `'three/addons/postprocessing/UnrealBloomPass.js'`, `OutputPass` from `'three/addons/postprocessing/OutputPass.js'`.
- Wrap WebGL/Three.js init in `try {{ ... }} catch (err) {{ initCanvas2DFallback(); }}` so headless/constrained browsers never throw runtime errors.
- Build a sculptural 3D architectural assembly (basalt/stone monoliths, bronze/brass light rings, volumetric-feeling key+rim lighting with `RoomEnvironment` PMREM and `ACESFilmicToneMapping`).
- On narrow viewports (`window.innerWidth <= 760`), set `renderer.setPixelRatio(1)`, `renderer.shadowMap.enabled = false`, and call `renderer.render(scene, camera)` directly instead of `EffectComposer` so mobile maintains 55+ FPS.
- Sync eased scroll (`goalS = window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)`, snap immediately if `Math.abs(goalS - currentS) > 0.35`), toggle `.scene` `dataset.active` + `el.inert = !active`, update `#scene-indicator` and `#progress-fill`, and keep `window.__CINEMATIC_STATE__ = {{ s: currentS, t: targetS, scene: activeIdx + 1, renderer: mode }}` updated every frame."""

    with ThreadPoolExecutor(max_workers=2) as pool:
        f_css = pool.submit(_gemini_generate_raw, model, [{"text": css_prompt}], 0.35, 12288, 90)
        f_js = pool.submit(_gemini_generate_raw, model, [{"text": js_prompt}], 0.35, 12288, 90)
        css = _strip_code_fences(f_css.result())
        js = _strip_code_fences(f_js.result())

    if len(css) < 250 or len(js) < 250:
        raise RuntimeError(f"Gemini output incomplete css/js (css={len(css)}, js={len(js)})")
    return {"index.html": html, "styles.css": css, "app.js": js}


def cmd_catalog() -> dict[str, Any]:
    pipeline = _load_pipeline_module()
    skills = discover_web_skills()
    sites = list_built_sites()
    _load_dotenv_if_present()
    archetypes = [
        {ak: av for ak, av in arch.items() if ak != "beat_labels"}
        for arch in pipeline.ARCHETYPES
    ]
    return {
        "skills": skills,
        "skillCount": len(skills),
        "archetypes": archetypes,
        "archetypeCount": len(archetypes),
        "sites": sites,
        "hasGeminiKey": bool(os.getenv("GEMINI_API_KEY", "").strip()),
        "models": [
            {"id": "deterministic", "label": "Deterministic Tandem Pipeline (Zero API)"},
            {"id": "gemini-3.1-pro-preview", "label": "Gemini 3.1 Pro Preview (Bespoke AI Codegen)"},
            {"id": "gemini-3.5-flash", "label": "Gemini 3.5 Flash (Fast AI Codegen)"},
            {"id": "gemini-3.5-flash-lite", "label": "Gemini 3.5 Flash Lite (Lightweight Codegen)"},
        ],
    }


def cmd_generate(payload: dict[str, Any]) -> dict[str, Any]:
    _load_dotenv_if_present()
    pipeline = _load_pipeline_module()

    brand = str(payload.get("brand") or "Atelier Kinetik").strip()
    domain = str(payload.get("domain") or "Architectural light pavilion & spatial sound studio").strip()
    tagline = str(payload.get("tagline") or "Space measured in stillness and stone").strip()
    cta = str(payload.get("cta") or "Book a Private Walk-In").strip()
    slug = _sanitize_slug(str(payload.get("slug") or brand))
    requested_arch = str(payload.get("archetype") or "auto").strip()
    mode = str(payload.get("mode") or "deterministic").strip()
    gemini_model = str(payload.get("geminiModel") or "gemini-3.5-flash-lite").strip()
    visual_critic_loop = bool(payload.get("visualCriticLoop", False))
    selected_ids = set(payload.get("skills") or [])

    all_skills = discover_web_skills()
    active_skills = [
        s for s in all_skills
        if (s["id"] in selected_ids if selected_ids else s["defaultEnabled"])
    ]

    arch_ids = {a["id"] for a in pipeline.ARCHETYPES}
    brief = f"{brand} — {domain}. {tagline}"
    resolved_arch = requested_arch if requested_arch in arch_ids else pipeline.select_archetype(brief, None)["id"]
    out_dir = (APPS_DIR / slug).resolve()
    if APPS_DIR.resolve() not in out_dir.parents:
        raise ValueError(f"Refusing path outside apps/: {out_dir}")
    out_dir.mkdir(parents=True, exist_ok=True)

    fallback_reason = None
    actual_mode = mode
    if mode == "gemini":
        try:
            files = _call_gemini_website(
                brand=brand,
                domain=domain,
                tagline=tagline,
                cta=cta,
                archetype=resolved_arch,
                selected_skills=active_skills,
                model=gemini_model,
            )
            files = _sanitize_generated_bundle(files, brand, domain, tagline, slug)
            for fname, content in files.items():
                safe_name = Path(fname).name
                if safe_name in {"index.html", "styles.css", "app.js", "robots.txt", "sitemap.xml"}:
                    (out_dir / safe_name).write_text(content, encoding="utf-8")
        except Exception as exc:
            fallback_reason = str(exc)
            actual_mode = "deterministic_fallback"
            pipeline.scaffold_site(
                out_dir=out_dir,
                brand=brand,
                domain=domain,
                tagline=tagline,
                cta=cta,
                archetype_id=resolved_arch,
                accent=None,
                media_mode="auto",
            )
    else:
        pipeline.scaffold_site(
            out_dir=out_dir,
            brand=brand,
            domain=domain,
            tagline=tagline,
            cta=cta,
            archetype_id=resolved_arch,
            accent=None,
            media_mode="auto",
        )

    if any(s["id"] == "seo-aeo-geo" for s in active_skills) or not selected_ids:
        _ensure_seo_bundle(out_dir, brand, domain, tagline, slug)
    _stage_shared_assets(out_dir)

    critic_loop_info = None
    if mode == "gemini" and actual_mode == "gemini" and visual_critic_loop:
        pass1_jury = cmd_jury(str(out_dir), with_critic=True)
        pass1_score = pass1_jury.get("score") or 0
        ranked = (pass1_jury.get("criticReview") or {}).get("rankedFixes") or []
        deductions = pass1_jury.get("deductions") or []
        if ranked or deductions:
            cur = {
                fn: (out_dir / fn).read_text(encoding="utf-8", errors="replace")
                for fn in ("index.html", "styles.css", "app.js")
                if (out_dir / fn).exists()
            }
            try:
                refined = _call_gemini_refine(cur, brand, domain, deductions, ranked, gemini_model)
                refined = _sanitize_generated_bundle(refined, brand, domain, tagline, slug)
                for fn in ("index.html", "styles.css", "app.js"):
                    if isinstance(refined.get(fn), str):
                        (out_dir / fn).write_text(refined[fn], encoding="utf-8")
                _ensure_seo_bundle(out_dir, brand, domain, tagline, slug)
                pass2_jury = cmd_jury(str(out_dir), with_critic=True)
                pass2_score = pass2_jury.get("score") or 0
                if pass2_score < pass1_score:
                    for fn, orig in cur.items():
                        (out_dir / fn).write_text(orig, encoding="utf-8")
                    critic_loop_info = {
                        "pass1Score": pass1_score,
                        "pass2Score": pass1_score,
                        "attemptedPass2Score": pass2_score,
                        "scoreDelta": 0.0,
                        "rolledBack": True,
                        "pass1Deductions": deductions,
                    }
                else:
                    critic_loop_info = {
                        "pass1Score": pass1_score,
                        "pass2Score": pass2_score,
                        "scoreDelta": round(pass2_score - pass1_score, 1),
                        "rolledBack": False,
                        "pass1Deductions": deductions,
                        "pass2Deductions": pass2_jury.get("deductions") or [],
                    }
            except Exception as exc:
                for fn, orig in cur.items():
                    (out_dir / fn).write_text(orig, encoding="utf-8")
                critic_loop_info = {"pass1Score": pass1_score, "refineError": str(exc), "rolledBack": True}

    qa = pipeline.run_qa(out_dir, screenshots_dir=None)
    qa_passed = bool(qa.get("anti_slop_passed", False))

    meta = {
        "brand": brand,
        "domain": domain,
        "tagline": tagline,
        "cta": cta,
        "slug": slug,
        "archetype": resolved_arch,
        "mode": actual_mode,
        "model": gemini_model if actual_mode == "gemini" else "cinematic_scroll_pipeline",
        "skills": [s["id"] for s in active_skills],
        "qa_passed": qa_passed,
        "generated_at": datetime.now(tz=timezone.utc).isoformat(),
    }
    (out_dir / ".webstudio-meta.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")

    return {
        "ok": True,
        "slug": slug,
        "path": f"apps/{slug}",
        "previewUrl": f"/api/web-studio/serve/{slug}/index.html",
        "archetype": resolved_arch,
        "modeUsed": actual_mode,
        "fallbackReason": fallback_reason,
        "criticLoop": critic_loop_info,
        "skillsApplied": [s["id"] for s in active_skills],
        "qa": qa,
    }


def cmd_jury(site_dir: str, with_critic: bool = True) -> dict[str, Any]:
    """Run full Jury visual + perf + a11y + anti-slop benchmark on a site under apps/."""
    _load_dotenv_if_present()
    pipeline = _load_pipeline_module()
    target = Path(site_dir)
    target = (WORKSPACE_ROOT / target).resolve() if not target.is_absolute() else target.resolve()
    if WORKSPACE_ROOT.resolve() not in target.parents or not (target / "index.html").exists():
        raise ValueError(f"Invalid built site directory: {site_dir}")

    jury_out = WORKSPACE_ROOT / ".tmp" / "jury" / target.name / "shots"
    jury_out.mkdir(parents=True, exist_ok=True)

    class _QuietHandler(http.server.SimpleHTTPRequestHandler):
        def log_message(self, format: str, *args: Any) -> None:
            return

    handler = functools.partial(_QuietHandler, directory=str(target))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    httpd.daemon_threads = True
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()

    url = f"http://127.0.0.1:{port}/index.html"
    report_data: dict[str, Any] = {}
    audit_res: dict[str, Any] = {"exit_code": 0, "output": ""}
    try:
        shoot_proc = subprocess.run(
            ["node", str(JURY_SHOOT), url, "--out", str(jury_out), "--steps", "3", "--hovers", "4"],
            cwd=str(WORKSPACE_ROOT / "dashboard"),
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=180,
        )
        report_file = jury_out / "report.json"
        if report_file.exists():
            report_data = json.loads(report_file.read_text(encoding="utf-8", errors="replace"))
        elif shoot_proc.stdout.strip().startswith("{"):
            report_data = json.loads(shoot_proc.stdout)

        if pipeline.AWWWARDS_AUDIT.exists() and shutil.which("node"):
            ap = subprocess.run(
                ["node", str(pipeline.AWWWARDS_AUDIT), target],
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
            )
            audit_res = {"exit_code": ap.returncode, "output": (ap.stdout + ap.stderr).strip()[:900]}
    finally:
        httpd.shutdown()
        httpd.server_close()

    slop_res = {"exit_code": 0, "output": ""}
    if pipeline.HALLMARK_LINT.exists() and shutil.which("node"):
        sp = subprocess.run(
            ["node", str(pipeline.HALLMARK_LINT), str(target / "index.html"), "--render"],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
        )
        slop_res = {"exit_code": sp.returncode, "output": (sp.stdout + sp.stderr).strip()[:900]}

    imp_res = {"exit_code": 0, "output": ""}
    if pipeline.IMPECCABLE_CMD.exists():
        ip = subprocess.run(
            ["cmd.exe", "/c", str(pipeline.IMPECCABLE_CMD), "detect", str(target)],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
        )
        imp_res = {"exit_code": ip.returncode, "output": (ip.stdout + ip.stderr).strip()[:900]}

    scored = _score_jury_metrics(report_data, audit_res, slop_res, imp_res)

    meta_file = target / ".webstudio-meta.json"
    meta: dict[str, Any] = {}
    if meta_file.exists():
        try:
            meta = json.loads(meta_file.read_text(encoding="utf-8", errors="replace"))
        except (OSError, json.JSONDecodeError):
            meta = {}

    critic_review = None
    if with_critic:
        shots = [jury_out / "d-01-hero.png", jury_out / "d-03-scroll.png", jury_out / "m-01-hero.png"]
        evidence_summary = {
            "score": scored["score"],
            "deductions": scored["deductions"],
            "desktopLcpMs": ((report_data.get("desktop") or {}).get("vitals") or {}).get("lcpMs"),
            "desktopFps": ((report_data.get("desktop") or {}).get("scrollFps") or {}).get("fps"),
            "mobileFps": ((report_data.get("mobile") or {}).get("scrollFps") or {}).get("fps"),
            "invisibleFocus": (report_data.get("keyboard") or {}).get("invisibleFocus"),
            "hoverCovered": (report_data.get("hover") or {}).get("covered"),
            "phoneCoverWait": report_data.get("phoneCoverWait"),
            "contrastNeedsReview": (report_data.get("a11y") or {}).get("contrastNeedsReview"),
        }
        critic_review = _call_gemini_vision_critic(
            brand=str(meta.get("brand") or target.name),
            domain=str(meta.get("domain") or "Interactive website"),
            evidence_summary=evidence_summary,
            shot_paths=shots,
        )

    meta["jury_score"] = scored["score"]
    meta["jury_grade"] = scored["grade"]
    meta["last_jury_at"] = datetime.now(tz=timezone.utc).isoformat()
    meta_file.write_text(json.dumps(meta, indent=2), encoding="utf-8")

    return {
        "ok": True,
        "dir": str(target),
        "score": scored["score"],
        "grade": scored["grade"],
        "deductions": scored["deductions"],
        "report": report_data,
        "sloplint": slop_res,
        "awwwards_audit": audit_res,
        "impeccable_detect": imp_res,
        "criticReview": critic_review,
        "shotsDir": str(jury_out),
    }


def cmd_qa(site_dir: str) -> dict[str, Any]:
    pipeline = _load_pipeline_module()
    target = Path(site_dir)
    if not target.is_absolute():
        target = (WORKSPACE_ROOT / target).resolve()
    else:
        target = target.resolve()
    if WORKSPACE_ROOT.resolve() not in target.parents or not target.exists():
        raise ValueError(f"Invalid target directory inside workspace: {site_dir}")
    qa = pipeline.run_qa(target, screenshots_dir=None)
    meta_file = target / ".webstudio-meta.json"
    if meta_file.exists():
        try:
            meta = json.loads(meta_file.read_text(encoding="utf-8", errors="replace"))
            meta["qa_passed"] = bool(qa.get("anti_slop_passed", False))
            meta_file.write_text(json.dumps(meta, indent=2), encoding="utf-8")
        except (OSError, json.JSONDecodeError):
            pass
    return {"ok": True, "dir": str(target), "qa": qa}


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")

    parser = argparse.ArgumentParser(description="Jack Dashboard Web Studio engine")
    sub = parser.add_subparsers(dest="cmd", required=True)
    sub.add_parser("catalog", help="List discovered web skills, archetypes, and built apps")

    p_gen = sub.add_parser("generate", help="Generate website from JSON input file")
    p_gen.add_argument("--input-file", required=True, help="Path to JSON payload")

    p_qa = sub.add_parser("qa", help="Run unified anti-slop QA on a built directory")
    p_qa.add_argument("--dir", required=True, help="Directory under apps/ to audit")

    p_jury = sub.add_parser("jury", help="Run Jury visual + FPS + focus + Vision Critic benchmark")
    p_jury.add_argument("--dir", required=True, help="Directory under apps/ to benchmark")
    p_jury.add_argument("--no-critic", action="store_true", help="Skip Gemini Vision critic call")

    args = parser.parse_args()
    if args.cmd == "catalog":
        out = cmd_catalog()
    elif args.cmd == "generate":
        payload = json.loads(Path(args.input_file).read_text(encoding="utf-8"))
        out = cmd_generate(payload)
    elif args.cmd == "jury":
        out = cmd_jury(args.dir, with_critic=not args.no_critic)
    else:
        out = cmd_qa(args.dir)

    print(json.dumps(out, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
