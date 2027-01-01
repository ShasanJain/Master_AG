"""Automated pipeline for building, prepping media, and QA-testing cinematic scroll websites."""

from __future__ import annotations

import argparse
import functools
import http.server
import json
import os
import re
import shutil
import socketserver
import subprocess
import sys
import threading
from pathlib import Path
from typing import Any

if sys.platform == "win32":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")

ROOT_DIR = Path(__file__).resolve().parent.parent
SKILL_DIR = ROOT_DIR / "skills" / "design-and-ui" / "cinematic-scroll-websites"
HALLMARK_LINT = ROOT_DIR / "skills" / "design-and-ui" / "hallmark" / "scripts" / "sloplint.mjs"
AWWWARDS_AUDIT = ROOT_DIR / "skills" / "design-and-ui" / "awwwards" / "scripts" / "audit.mjs"
IMPECCABLE_CMD = ROOT_DIR / ".agent" / "skills" / "impeccable" / "scripts" / "impeccable.cmd"
SCRUB_SOURCE = SKILL_DIR / "assets" / "scrub.js"

ARCHETYPES: list[dict[str, Any]] = [
    {
        "id": "ambrel",
        "name": "Ambrel",
        "prompt": "references/prompts/energy-fibres.md",
        "mode": "code",
        "best_for": ["software", "saas", "ai", "energy", "finance", "data", "analytics", "platform", "cloud", "devtools"],
        "scroll_story": "Continuous coded vector strands/particles morph across scenes into an interactive product overview.",
        "palette": {"bg": "#0e0904", "surface": "#17120c", "fg": "#f5f4f7", "muted": "#b8b3ad", "accent": "#e7bd64", "accent_fg": "#120c04"},
    },
    {
        "id": "emberbun",
        "name": "Emberbun",
        "prompt": "references/prompts/burger-stack.md",
        "mode": "hybrid",
        "best_for": ["food", "burger", "hardware", "device", "modular", "ingredients", "components", "assembly"],
        "scroll_story": "Layered subject separates smoothly into annotated parts, re-closes, and lands on the catalog.",
        "palette": {"bg": "#120d0a", "surface": "#1c1510", "fg": "#f8f4ee", "muted": "#bcae9e", "accent": "#e5893c", "accent_fg": "#140b04"},
    },
    {
        "id": "coffee-spiral",
        "name": "Coffee Spiral",
        "prompt": "references/prompts/coffee-spiral-scroll.md",
        "mode": "video",
        "best_for": ["coffee", "drinks", "beverage", "beauty", "skincare", "serum", "fragrance", "liquid"],
        "scroll_story": "Macro orbital dive into rich texture, transitioning into full product lineup.",
        "palette": {"bg": "#120c09", "surface": "#1d140f", "fg": "#f6efe8", "muted": "#baa89a", "accent": "#c88a4b", "accent_fg": "#120c09"},
    },
    {
        "id": "stone-mill-matcha",
        "name": "Stone Mill Matcha",
        "prompt": "references/prompts/stone-mill-matcha.md",
        "mode": "video",
        "best_for": ["tea", "matcha", "craft", "bakery", "kitchen", "artisan", "ceramics", "process"],
        "scroll_story": "Step-by-step preparation craft, one tactile transformation per scroll beat, ending in the shop.",
        "palette": {"bg": "#0f1410", "surface": "#182019", "fg": "#f2f5ef", "muted": "#a8b5a6", "accent": "#87b56b", "accent_fg": "#0d120d"},
    },
    {
        "id": "knitwear",
        "name": "Knitwear",
        "prompt": "references/prompts/knitwear.md",
        "mode": "video",
        "best_for": ["fashion", "apparel", "knit", "home", "toys", "travel", "playful"],
        "scroll_story": "Traveling silhouette moves through a landscape that resolves into the woven product itself.",
        "palette": {"bg": "#141210", "surface": "#1e1b18", "fg": "#f5f1eb", "muted": "#b4aba1", "accent": "#d97b54", "accent_fg": "#160d09"},
    },
    {
        "id": "stride",
        "name": "Stride",
        "prompt": "references/prompts/protein-bars.md",
        "mode": "hybrid",
        "best_for": ["snack", "protein", "nutrition", "cpg", "packaging", "variants", "flavors"],
        "scroll_story": "Hero 3D package rotates down the page, splitting cleanly across SKUs and pack selectors.",
        "palette": {"bg": "#101214", "surface": "#191c20", "fg": "#f4f6f8", "muted": "#a7b0ba", "accent": "#5ec28f", "accent_fg": "#09150f"},
    },
    {
        "id": "haulpoint",
        "name": "Haulpoint",
        "prompt": "references/prompts/freight-services-hero.md",
        "mode": "hybrid",
        "best_for": ["logistics", "freight", "shipping", "repair", "trades", "fleet", "service", "operations"],
        "scroll_story": "Workflow progresses end-to-end as scroll unfolds, then transitions to service capabilities.",
        "palette": {"bg": "#0d1117", "surface": "#161c26", "fg": "#f2f5f9", "muted": "#9fb0c4", "accent": "#f0a943", "accent_fg": "#171004"},
    },
    {
        "id": "novu",
        "name": "Novu",
        "prompt": "references/prompts/fox-couture.md",
        "mode": "video",
        "best_for": ["couture", "luxury", "mascot", "character", "watch", "jewelry", "flagship"],
        "scroll_story": "Continuous camera orbit around one signature centerpiece before pulling back to reveal details.",
        "palette": {"bg": "#110f12", "surface": "#1b181d", "fg": "#f6f3f8", "muted": "#b2abb7", "accent": "#dfb36c", "accent_fg": "#140f06"},
    },
    {
        "id": "mossline",
        "name": "Mossline",
        "prompt": "references/prompts/moss-island.md",
        "mode": "video",
        "best_for": ["nature", "climate", "eco", "travel", "property", "architecture", "science", "biotech"],
        "scroll_story": "Continuous aerial fly-in over terrain settling cleanly over structured environmental zones.",
        "palette": {"bg": "#0c1311", "surface": "#151f1c", "fg": "#eff5f2", "muted": "#9db2ab", "accent": "#62bfa3", "accent_fg": "#071410"},
    },
    {
        "id": "renaissance-film",
        "name": "Renaissance Film",
        "skill": "cinematic-scroll-websites",
        "prompt": "references/prompts/renaissance-film.md",
        "mode": "video",
        "best_for": ["studio", "film", "culture", "museum", "events", "editorial", "heritage"],
        "scroll_story": "Continuous pullback revealing each frame nested inside a larger compositional world.",
        "palette": {"bg": "#14100d", "surface": "#1e1914", "fg": "#f7f1e8", "muted": "#b5a998", "accent": "#d9a45b", "accent_fg": "#150e04"},
    },
    {
        "id": "barbershop-walk-in",
        "name": "Barbershop Walk-In",
        "skill": "walk-in",
        "prompt": "skills/design-and-ui/walk-in/references/prompts/barbershop-walk-in.md",
        "mode": "video",
        "best_for": ["barbershop", "salon", "clinic", "studio", "shop", "venue", "hair", "booking", "local"],
        "scroll_story": "Street exterior through threshold doors into main chair, followed by service menu and booking action.",
        "palette": {"bg": "#12100e", "surface": "#1c1815", "fg": "#f5efe7", "muted": "#b7aba0", "accent": "#d49b54", "accent_fg": "#140d04"},
    },
    {
        "id": "gym-flythrough",
        "name": "Gym Flythrough",
        "skill": "walk-in",
        "prompt": "skills/design-and-ui/walk-in/references/prompts/gym-flythrough.md",
        "mode": "video",
        "best_for": ["gym", "fitness", "wellness", "office", "coworking", "showroom", "club", "flythrough"],
        "scroll_story": "Single camera flythrough across main floor holding for membership tiers before rising overhead.",
        "palette": {"bg": "#0e1114", "surface": "#171c22", "fg": "#f2f5f8", "muted": "#9fb0c0", "accent": "#58c492", "accent_fg": "#08140e"},
    },
    {
        "id": "alpine-tower-ride",
        "name": "Alpine Tower Ride",
        "skill": "walk-in",
        "prompt": "skills/design-and-ui/walk-in/references/prompts/alpine-tower-ride.md",
        "mode": "video",
        "best_for": ["hotel", "tower", "building", "realestate", "property", "floors", "penthouse", "architecture"],
        "scroll_story": "Multi-stop architectural ascent from street level through lobby and upper floors to summit view.",
        "palette": {"bg": "#101318", "surface": "#191e26", "fg": "#f4f6fa", "muted": "#a8b3c2", "accent": "#e0b060", "accent_fg": "#161004"},
    },
    {
        "id": "chaverse-tea-house",
        "name": "Chaverse Tea House",
        "skill": "walk-in",
        "prompt": "skills/design-and-ui/walk-in/references/prompts/chaverse-tea-house.md",
        "mode": "hybrid",
        "best_for": ["cafe", "restaurant", "bistro", "teahouse", "bar", "lounge", "dining"],
        "scroll_story": "Threshold entrance film settling into signature menu and reservation section.",
        "palette": {"bg": "#111410", "surface": "#1a2018", "fg": "#f3f5ef", "muted": "#abb5a5", "accent": "#9ac26a", "accent_fg": "#0f1407"},
    },
    {
        "id": "ghost-gallery",
        "name": "Ghost Gallery",
        "skill": "walk-in",
        "prompt": "skills/design-and-ui/walk-in/references/prompts/ghost-gallery.md",
        "mode": "code",
        "best_for": ["gallery", "exhibition", "prints", "art", "curated", "hall", "walkthrough", "walk-in"],
        "scroll_story": "3D curved gallery corridor passage where scrolling moves past illuminated alcoves to collection CTA.",
        "palette": {"bg": "#18151d", "surface": "#231f29", "fg": "#f2ece2", "muted": "#b7afa4", "accent": "#f3b562", "accent_fg": "#1f1d24"},
    },
    {
        "id": "bakery-tour",
        "name": "Bakery Tour",
        "skill": "walk-in",
        "prompt": "skills/design-and-ui/walk-in/references/prompts/bakery-tour.md",
        "mode": "code",
        "best_for": ["bakery", "pastry", "roastery", "workshop", "rooms", "minimap", "tour"],
        "scroll_story": "Spatial tour connecting exterior window, oven room, and tasting counter.",
        "palette": {"bg": "#16110d", "surface": "#211913", "fg": "#f6f0e8", "muted": "#b8ab9d", "accent": "#e8a556", "accent_fg": "#170d04"},
    },
    {
        "id": "climbing-gym",
        "name": "Climbing Gym",
        "skill": "walk-in",
        "prompt": "skills/design-and-ui/walk-in/references/prompts/climbing-gym.md",
        "mode": "code",
        "best_for": ["climbing", "bouldering", "arena", "sports", "passes", "interactive"],
        "scroll_story": "Cutaway architectural hall walking through five activity zones toward pass booking.",
        "palette": {"bg": "#101418", "surface": "#181f26", "fg": "#f3f6f8", "muted": "#a3b1bf", "accent": "#eb944d", "accent_fg": "#170b03"},
    },
]


def select_archetype(brief: str, explicit_id: str | None = None) -> dict[str, Any]:
    """Match a brief string to the closest MotionSites archetype cleanly."""
    if explicit_id and explicit_id != "auto":
        for arch in ARCHETYPES:
            if arch["id"] == explicit_id.lower().strip():
                return arch
        raise ValueError(f"Unknown archetype '{explicit_id}'. Use --list-archetypes to see valid IDs.")

    tokens = set(re.findall(r"[a-z0-9]+", brief.lower()))
    best_arch = ARCHETYPES[0]
    best_hits = -1
    for arch in ARCHETYPES:
        hits = sum(1 for kw in arch["best_for"] if kw in tokens or kw in brief.lower())
        if hits > best_hits:
            best_hits = hits
            best_arch = arch
    return best_arch


def tandem_plan(archetype: dict[str, Any]) -> list[str]:
    """Return ordered cross-skill pipeline stages matching the chosen archetype."""
    is_walkin = archetype.get("skill") == "walk-in"
    lead_step = (
        f"walk-in: read {archetype['prompt']} + references/scrub.md (continuous spatial stops + destination CTA)"
        if is_walkin
        else f"cinematic-scroll-websites: read {archetype['prompt']} + references/craft.md (plateau curve + sticky 100svh stage)"
    )
    steps = [
        lead_step,
        "hallmark: enforce CSS :root tokens, overflow-x clip, prefers-reduced-motion, and sloplint check",
        "impeccable: enforce >= 1.25x modular heading/body scale, text-wrap pretty, and anti-pattern sweep",
        "3d-websites: layer interactive WebGL/canvas particles + cursor card spotlight on CTA/overview cards",
        "awwwards: audit canonical, OG/Twitter tags, 404/sitemap/robots, and desktop/phone breakpoints",
        "seo-aeo-geo: generate LocalBusiness/Organization JSON-LD schema and llms.txt",
    ]
    if archetype["mode"] in ("video", "hybrid"):
        steps.insert(1, f"{archetype.get('skill', 'cinematic-scroll-websites')} + animate: prepare joint stills -> transition clips via ffmpeg (assets/scrub.js)")
    return steps


def _render_html(
    brand: str,
    tagline: str,
    cta: str,
    archetype: dict[str, Any],
    accent_override: str | None,
    media_mode: str,
) -> str:
    pal = dict(archetype["palette"])
    if accent_override and re.fullmatch(r"#[0-9a-fA-F]{6}", accent_override.strip()):
        pal["accent"] = accent_override.strip()

    use_scrub = media_mode in ("video", "hybrid") or (media_mode == "auto" and archetype["mode"] in ("video", "hybrid"))
    is_walkin = archetype.get("skill") == "walk-in"
    slug = re.sub(r"[^a-z0-9]+", "-", brand.lower()).strip("-") or "scroll-story"
    site_url = f"https://{slug}.local/"
    json_ld = json.dumps(
        {
            "@context": "https://schema.org",
            "@type": "Place" if is_walkin else "Organization",
            "name": brand,
            "description": tagline,
            "url": site_url,
        },
        ensure_ascii=False,
    )

    scrub_hook = (
        """import { createFilm } from './assets/scrub.js';"""
        if use_scrub
        else """// Coded WebGL/Canvas scroll engine mode (no external video clips required)."""
    )
    scrub_init = (
        """
      // Attach assets/clip-1.mp4 .. clip-N.mp4 and assets/still-1.webp .. to scrub real film:
      const film = (window.__USE_SCRUB_MEDIA__ ? createFilm(canvas, { clips: [], stills: [] }) : null);
      """
        if use_scrub
        else """const film = null;"""
    )

    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{brand}: Scroll Story</title>
  <meta name="description" content="{tagline}" />
  <link rel="canonical" href="{site_url}" />
  <link rel="icon" type="image/svg+xml" href="./favicon.svg" />
  <meta property="og:title" content="{brand}" />
  <meta property="og:description" content="{tagline}" />
  <meta property="og:image" content="./og-preview.svg" />
  <meta property="og:type" content="website" />
  <meta name="twitter:card" content="summary_large_image" />
  <script type="application/ld+json">{json_ld}</script>
  <style>
    /* Hallmark · genre: atmospheric · theme: {archetype['id']} */
    :root {{
      --bg: {pal['bg']};
      --surface: {pal['surface']};
      --fg: {pal['fg']};
      --muted: {pal['muted']};
      --accent: {pal['accent']};
      --accent-fg: {pal['accent_fg']};
      --border: rgba(255, 255, 255, 0.14);
      --font-display: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
      --font-body: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
      --radius: 14px;
    }}

    *, *::before, *::after {{ box-sizing: border-box; }}
    html, body {{
      margin: 0;
      padding: 0;
      background: var(--bg);
      color: var(--fg);
      font-family: var(--font-body);
      overflow-x: clip;
      line-height: 1.5;
    }}

    a, button {{
      font-family: inherit;
      cursor: pointer;
    }}
    a:focus-visible, button:focus-visible {{
      outline: 2px solid var(--accent);
      outline-offset: 3px;
    }}
    a:active, button:active {{
      transform: scale(0.98);
    }}

    header.site-nav {{
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 30;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px clamp(20px, 4vw, 56px);
      background: linear-gradient(to bottom, var(--bg), transparent);
    }}
    .brand-mark {{
      font-weight: 700;
      font-size: 1rem;
      color: var(--fg);
      text-decoration: none;
    }}
    .nav-links {{
      display: flex;
      gap: 20px;
      align-items: center;
    }}
    .nav-links a {{
      color: var(--muted);
      text-decoration: none;
      font-size: 0.9rem;
      transition: color 180ms ease;
    }}
    .nav-links a:hover {{ color: var(--fg); }}
    .nav-links a.btn-primary {{
      color: var(--accent-fg);
    }}

    .btn-primary {{
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 44px;
      padding: 12px 24px;
      border-radius: 999px;
      border: 1px solid var(--accent);
      background: var(--accent);
      color: var(--accent-fg);
      font-weight: 600;
      font-size: 0.95rem;
      text-decoration: none;
      transition: transform 180ms ease, opacity 180ms ease;
    }}
    .btn-primary:hover {{ transform: translateY(-1px); }}

    .story-track {{
      position: relative;
      height: 420vh;
    }}
    .stage {{
      position: sticky;
      top: 0;
      height: 100svh;
      display: grid;
      place-items: center;
      overflow: clip;
    }}
    canvas#story-canvas {{
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }}

    .scene-overlay {{
      position: relative;
      z-index: 10;
      width: min(1160px, 100% - 40px);
      min-height: 70svh;
      display: flex;
      align-items: center;
    }}
    .scene {{
      position: absolute;
      max-width: 560px;
      min-width: 0;
      transition: opacity 240ms ease, transform 240ms ease;
    }}
    .scene[data-pos="left"] {{ left: 0; }}
    .scene[data-pos="right"] {{ right: 0; text-align: left; }}
    .scene[data-pos="center"] {{ left: 0; right: 0; margin-inline: auto; text-align: center; }}
    .js .scene[data-active="false"] {{
      opacity: 0;
      pointer-events: none;
      transform: translateY(16px);
    }}
    .js .scene[data-active="true"] {{
      opacity: 1;
      transform: translateY(0);
    }}
    .scene h1, .scene h2 {{
      font-family: var(--font-display);
      font-size: clamp(2.1rem, 5vw, 4.2rem);
      line-height: 1.06;
      margin: 0 0 16px;
      letter-spacing: -0.025em;
      overflow-wrap: break-word;
      text-wrap: balance;
      min-width: 0;
    }}
    .scene p {{
      color: var(--muted);
      font-size: clamp(1rem, 1.3vw, 1.15rem);
      margin: 0 0 24px;
      max-width: 46ch;
      text-wrap: pretty;
    }}
    .scene-label {{
      display: inline-block;
      color: var(--accent);
      font-size: 0.9rem;
      font-weight: 600;
      margin-bottom: 12px;
    }}

    .progress-rail {{
      position: absolute;
      bottom: 24px;
      left: clamp(20px, 4vw, 56px);
      right: clamp(20px, 4vw, 56px);
      z-index: 15;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.85rem;
      color: var(--muted);
      pointer-events: none;
    }}
    .progress-bar-wrap {{
      width: min(220px, 40vw);
      height: 3px;
      background: var(--border);
      border-radius: 99px;
      overflow: hidden;
    }}
    .progress-bar-fill {{
      height: 100%;
      width: 100%;
      background: var(--accent);
      transform-origin: left center;
      transform: scaleX(0);
    }}

    section#details {{
      padding: 88px clamp(20px, 4vw, 56px);
      max-width: 1160px;
      margin-inline: auto;
    }}
    .details-grid {{
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 20px;
      margin-top: 28px;
    }}
    .detail-card {{
      position: relative;
      padding: 24px;
      border-radius: var(--radius);
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--fg);
      overflow: hidden;
    }}
    .detail-card h3 {{
      margin: 0 0 8px;
      font-size: 1.3rem;
      color: var(--fg);
    }}
    .detail-card p {{
      margin: 0;
      color: var(--muted);
      font-size: 1rem;
    }}

    footer {{
      padding: 36px clamp(20px, 4vw, 56px);
      border-top: 1px solid var(--border);
      max-width: 1160px;
      margin-inline: auto;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 16px;
      color: var(--muted);
      font-size: 0.9rem;
    }}

    @media (max-width: 768px) {{
      .scene[data-pos="left"],
      .scene[data-pos="right"],
      .scene[data-pos="center"] {{
        left: 0;
        right: 0;
        top: auto;
        bottom: 58px;
        text-align: left;
      }}
    }}

    @media (prefers-reduced-motion: reduce) {{
      .story-track {{ height: auto; }}
      .stage {{ position: relative; height: auto; min-height: 70svh; padding-block: 96px 48px; }}
      .scene-overlay {{ position: static; display: grid; gap: 36px; min-height: auto; }}
      .scene {{ position: static; opacity: 1 !important; pointer-events: auto !important; transform: none !important; }}
    }}
  </style>
</head>
<body>
  <header class="site-nav">
    <a class="brand-mark" href="#top">{brand}</a>
    <nav class="nav-links" aria-label="Primary navigation">
      <a href="#details">Architecture</a>
      <a href="#contact" class="btn-primary">{cta}</a>
    </nav>
  </header>

  <main id="top">
    <div class="story-track" id="story-track">
      <div class="stage">
        <canvas id="story-canvas" aria-hidden="true"></canvas>

        <div class="scene-overlay">
          <article class="scene" data-scene="0" data-in="0.00" data-out="0.30" data-pos="left" data-active="true">
            <span class="scene-label">Scene 01 of 03</span>
            <h1>{brand}</h1>
            <p>{tagline}</p>
            <a href="#details" class="btn-primary">{cta}</a>
          </article>

          <article class="scene" data-scene="1" data-in="0.33" data-out="0.66" data-pos="right" data-active="false">
            <span class="scene-label">Scene 02 of 03</span>
            <h2>Continuous scroll timing</h2>
            <p>Motion slows down inside every reading plateau and accelerates cleanly between camera transitions.</p>
          </article>

          <article class="scene" data-scene="2" data-in="0.69" data-out="1.05" data-pos="center" data-active="false">
            <span class="scene-label">Scene 03 of 03</span>
            <h2>Reversible by design</h2>
            <p>Every transition and headline reads a single eased scroll variable, playing cleanly in either direction.</p>
            <a href="#contact" class="btn-primary">{cta}</a>
          </article>
        </div>

        <div class="progress-rail">
          <span id="scene-indicator">Scene 1 / 3</span>
          <div class="progress-bar-wrap" aria-hidden="true">
            <div class="progress-bar-fill" id="progress-fill"></div>
          </div>
        </div>
      </div>
    </div>

    <section id="details" aria-labelledby="details-heading">
      <h2 id="details-heading">How {brand} works</h2>
      <p>Pattern baseline: {archetype['name']} ({archetype['mode']} driver). Built cleanly for mobile and desktop viewports.</p>
      <div class="details-grid">
        <div class="detail-card">
          <h3>Plateau timing table</h3>
          <p>Scroll progress maps nonlinearly onto scene time so visitors read comfortably without rushing frames.</p>
        </div>
        <div class="detail-card">
          <h3>Single-loop synchronization</h3>
          <p>Canvas geometry, scene opacity, and progress indicator update from one shared eased scroll state.</p>
        </div>
        <div class="detail-card">
          <h3>Accessible by default</h3>
          <p>Semantic headings, visible keyboard focus, structured JSON-LD metadata, and reduced-motion fallbacks.</p>
        </div>
      </div>
    </section>
  </main>

  <footer id="contact">
    <span>{brand}, built with {archetype['name']} scroll blueprint</span>
    <a href="#top">Back to top</a>
  </footer>

  <script type="module">
    {scrub_hook}
    (() => {{
      document.documentElement.classList.add('js');
      const track = document.getElementById('story-track');
      const canvas = document.getElementById('story-canvas');
      const ctx = canvas.getContext('2d');
      const scenes = [...document.querySelectorAll('.scene')];
      const indicator = document.getElementById('scene-indicator');
      const fill = document.getElementById('progress-fill');
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '{pal['accent']}';
      const bgColor = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '{pal['bg']}';
      {scrub_init}

      // Piecewise nonlinear plateau table: flat where people read, steeper between scenes
      const KNOTS = [
        [0.00, 0.00],
        [0.18, 0.12],
        [0.34, 0.44],
        [0.54, 0.52],
        [0.70, 0.84],
        [0.88, 0.92],
        [1.00, 1.00],
      ];

      function mapPlateau(s) {{
        if (s <= KNOTS[0][0]) return KNOTS[0][1];
        for (let i = 1; i < KNOTS.length; i++) {{
          const [s0, t0] = KNOTS[i - 1];
          const [s1, t1] = KNOTS[i];
          if (s <= s1) {{
            const u = (s - s0) / Math.max(1e-5, s1 - s0);
            return t0 + (t1 - t0) * u;
          }}
        }}
        return 1.0;
      }}

      function getTargetProgress() {{
        const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
        const y = Math.min(maxScroll, Math.max(0, window.scrollY - track.offsetTop));
        return y / maxScroll;
      }}

      let currentS = getTargetProgress();
      let lastTime = performance.now();

      const isWalkIn = {'true' if archetype.get('skill') == 'walk-in' else 'false'};

      function renderCanvas(t, w, h) {{
        if (film && film.ready) {{
          film.draw(t * Math.max(1, film.clips.length));
          return;
        }}
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, w, h);

        if (isWalkIn) {{
          // 3D Perspective Architectural Corridor / Alcove Walkthrough driven by plateau time t
          const vpX = w * (w < 760 ? 0.5 : 0.60 - Math.sin(t * Math.PI) * 0.14);
          const vpY = h * (w < 760 ? 0.34 : 0.48);
          const portals = 10;
          ctx.save();
          // Floor perspective rays
          ctx.strokeStyle = accentColor;
          for (let r = -4; r <= 4; r++) {{
            ctx.beginPath();
            ctx.moveTo(vpX, vpY);
            ctx.lineTo(vpX + r * w * 0.22, h);
            ctx.globalAlpha = 0.10;
            ctx.lineWidth = 1;
            ctx.stroke();
          }}
          // Receding architectural arches + gallery alcoves moving toward camera as t rises
          for (let i = 0; i < portals; i++) {{
            const rawZ = (i / portals + t * 0.85) % 1.0;
            const depth = Math.pow(rawZ, 2.1);
            const boxW = w * (0.06 + depth * 0.92);
            const boxH = h * (0.08 + depth * 0.86);
            const x = vpX - boxW * 0.5;
            const y = vpY - boxH * 0.5;
            ctx.globalAlpha = 0.08 + 0.52 * depth * (1.0 - Math.pow(rawZ, 4.0));
            ctx.lineWidth = Math.max(1, depth * 2.6);
            ctx.strokeRect(x, y, boxW, boxH);
            // Left & right warm alcove sconces
            const pad = boxW * 0.08;
            ctx.globalAlpha *= 0.6;
            ctx.strokeRect(x + pad, y + boxH * 0.28, boxW * 0.12, boxH * 0.42);
            ctx.strokeRect(x + boxW - pad - boxW * 0.12, y + boxH * 0.28, boxW * 0.12, boxH * 0.42);
          }}
          ctx.restore();
          return;
        }}

        // Procedural multi-strand kinetic wave calibrated to plateau progress t
        const strands = 18;
        const isMobile = w < 760;
        const cx = w * (isMobile ? 0.5 : 0.62 - t * 0.22);
        const cy = h * (isMobile ? 0.33 : 0.5);
        const radius = Math.min(w, h) * ((isMobile ? 0.19 : 0.24) + 0.08 * Math.sin(t * Math.PI));

        ctx.save();
        ctx.lineWidth = Math.max(1.25, Math.min(w, h) * 0.0022);
        for (let i = 0; i < strands; i++) {{
          const frac = i / strands;
          const phase = t * Math.PI * 2.2 + frac * Math.PI * 1.6;
          ctx.beginPath();
          for (let step = 0; step <= 48; step++) {{
            const p = step / 48;
            const angle = phase + p * Math.PI * 2;
            const x = cx + Math.cos(angle) * radius * (0.4 + 0.85 * frac) + Math.sin(p * 6 + t * 5) * 28;
            const y = cy + Math.sin(angle * (1.2 + frac * 0.4)) * radius * (0.5 + 0.4 * Math.cos(t * 4 + frac));
            if (step === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }}
          ctx.globalAlpha = 0.14 + 0.55 * (1 - frac);
          ctx.strokeStyle = accentColor;
          ctx.stroke();
        }}
        ctx.restore();
      }}

      function tick(now) {{
        const dt = Math.min(64, Math.max(1, now - lastTime));
        lastTime = now;
        const goal = getTargetProgress();
        if (reduceMotion) currentS = goal;
        else currentS += (goal - currentS) * (1 - Math.exp(-dt / 120));

        const t = mapPlateau(currentS);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const W = Math.max(1, Math.round(canvas.clientWidth * dpr));
        const H = Math.max(1, Math.round(canvas.clientHeight * dpr));
        if (canvas.width !== W || canvas.height !== H) {{
          canvas.width = W;
          canvas.height = H;
        }}
        renderCanvas(t, W, H);

        let activeIndex = 0;
        scenes.forEach((el, idx) => {{
          const inAt = parseFloat(el.dataset.in || '0');
          const outAt = parseFloat(el.dataset.out || '1');
          const isActive = reduceMotion || (currentS >= inAt && currentS <= outAt);
          if (!reduceMotion && currentS >= inAt && currentS <= outAt) activeIndex = idx;
          el.dataset.active = isActive ? 'true' : 'false';
        }});

        if (indicator) indicator.textContent = `Scene ${{activeIndex + 1}} / ${{scenes.length}}`;
        if (fill) fill.style.transform = `scaleX(${{currentS.toFixed(4)}})`;
        window.__CINEMATIC_STATE__ = {{ s: Number(currentS.toFixed(4)), t: Number(t.toFixed(4)), scene: activeIndex + 1 }};
        requestAnimationFrame(tick);
      }}
      tick(performance.now());
    }})();
  </script>
</body>
</html>
"""


def scaffold_site(
    out_dir: Path,
    brand: str,
    domain: str,
    tagline: str,
    cta: str,
    archetype_id: str | None,
    accent: str | None,
    media_mode: str,
) -> dict[str, Any]:
    """Generate a working scroll-story site wired to workspace design & SEO standards."""
    arch = select_archetype(domain or tagline or brand, archetype_id)
    out_dir.mkdir(parents=True, exist_ok=True)
    assets_dir = out_dir / "assets"
    assets_dir.mkdir(parents=True, exist_ok=True)

    if SCRUB_SOURCE.exists():
        shutil.copy2(SCRUB_SOURCE, assets_dir / "scrub.js")

    html = _render_html(brand=brand, tagline=tagline, cta=cta, archetype=arch, accent_override=accent, media_mode=media_mode)
    index_path = out_dir / "index.html"
    index_path.write_text(html, encoding="utf-8")

    llms_txt = (
        f"# {brand}\n\n"
        f"> {tagline}\n\n"
        f"- Archetype: {arch['name']} ({arch['id']})\n"
        f"- Driver Mode: {media_mode if media_mode != 'auto' else arch['mode']}\n"
        f"- Prompt Blueprint: {arch['prompt']}\n"
        f"- Primary CTA: {cta}\n"
    )
    (out_dir / "llms.txt").write_text(llms_txt, encoding="utf-8")

    pal = arch["palette"]
    slug = re.sub(r"[^a-z0-9]+", "-", brand.lower()).strip("-") or "scroll-story"
    site_url = f"https://{slug}.local/"
    (out_dir / "favicon.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="{pal["bg"]}"/><path d="M7 24L12 8h4l-5 16zm7 0l5-16h4l-5 16z" fill="{pal["accent"]}"/></svg>\n',
        encoding="utf-8",
    )
    (out_dir / "og-preview.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="{pal["bg"]}"/><text x="80" y="290" fill="{pal["fg"]}" font-family="sans-serif" font-size="72" font-weight="700">{brand}</text><text x="80" y="360" fill="{pal["accent"]}" font-family="sans-serif" font-size="32">{arch["name"]} Scroll Story</text></svg>\n',
        encoding="utf-8",
    )
    (out_dir / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {site_url}sitemap.xml\n", encoding="utf-8")
    (out_dir / "sitemap.xml").write_text(
        f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>{site_url}</loc></url>\n</urlset>\n',
        encoding="utf-8",
    )
    (out_dir / "404.html").write_text(
        f'<!doctype html><html lang="en"><head><meta charset="utf-8"/><title>Not Found: {brand}</title><style>/* Hallmark · genre: atmospheric · theme: {arch["id"]} */\n:root{{--bg:{pal["bg"]};--fg:{pal["fg"]};--accent:{pal["accent"]};--accent-fg:{pal["accent_fg"]};}}body{{margin:0;min-height:100vh;display:grid;place-items:center;background:var(--bg);color:var(--fg);font-family:sans-serif;text-align:center}}a{{display:inline-block;margin-top:16px;padding:12px 24px;border-radius:999px;background:var(--accent);color:var(--accent-fg);font-weight:700;text-decoration:none}}</style></head><body><main><h1>Page not found</h1><p>This route does not exist on {brand}.</p><a href="./index.html">Return home</a></main></body></html>\n',
        encoding="utf-8",
    )

    return {
        "status": "scaffolded",
        "out_dir": str(out_dir),
        "index_html": str(index_path),
        "archetype": arch["id"],
        "mode": arch["mode"],
        "tandem_pipeline": tandem_plan(arch),
    }


def prepare_media(clips: list[str], out_dir: Path) -> dict[str, Any]:
    """Transcode desktop (1920px) + mobile (1280px) web clips via ffmpeg and extract verification stills."""
    ffmpeg_bin = shutil.which("ffmpeg")
    if not ffmpeg_bin:
        return {"status": "error", "error": "ffmpeg not found on PATH"}

    out_dir.mkdir(parents=True, exist_ok=True)
    processed = []
    total_bytes = 0
    for idx, src in enumerate(clips, start=1):
        src_path = Path(src)
        if not src_path.exists():
            return {"status": "error", "error": f"Clip not found: {src}"}
        desktop_out = out_dir / f"clip-{idx}.mp4"
        mobile_out = out_dir / f"clip-{idx}-mobile.mp4"
        still_first = out_dir / f"still-{idx}.jpg"
        for cmd in (
            [ffmpeg_bin, "-y", "-i", str(src_path), "-an", "-c:v", "libx264", "-crf", "22", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(desktop_out)],
            [ffmpeg_bin, "-y", "-i", str(src_path), "-an", "-vf", "scale=1280:-2", "-c:v", "libx264", "-crf", "22", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(mobile_out)],
            [ffmpeg_bin, "-y", "-i", str(desktop_out), "-frames:v", "1", str(still_first)],
        ):
            res = subprocess.run(cmd, capture_output=True, text=True)
            if res.returncode != 0:
                return {"status": "error", "error": res.stderr[-500:]}
        total_bytes += desktop_out.stat().st_size
        processed.append({"desktop": str(desktop_out), "mobile": str(mobile_out), "still": str(still_first)})

    return {
        "status": "ok",
        "clips": processed,
        "desktop_total_mb": round(total_bytes / (1024 * 1024), 2),
        "within_15mb_budget": total_bytes <= 15 * 1024 * 1024,
    }


def run_qa(site_dir: Path, screenshots_dir: Path | None = None) -> dict[str, Any]:
    """Serve scaffolded site on localhost and verify desktop/mobile scroll & reverse playback in Playwright."""
    from playwright.sync_api import sync_playwright

    index_file = site_dir / "index.html"
    if not index_file.exists():
        raise FileNotFoundError(f"Missing {index_file}")

    class _QuietHandler(http.server.SimpleHTTPRequestHandler):
        def log_message(self, format: str, *args: Any) -> None:
            return

    handler = functools.partial(_QuietHandler, directory=str(site_dir))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    httpd.daemon_threads = True
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()

    results: dict[str, Any] = {
        "url": f"http://127.0.0.1:{port}/index.html",
        "viewports": {},
        "reduced_motion_ok": False,
        "sloplint": None,
        "awwwards_audit": None,
        "impeccable_detect": None,
        "anti_slop_passed": False,
    }
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            for label, vp in (("desktop", {"width": 1280, "height": 800}), ("phone", {"width": 390, "height": 844})):
                page = browser.new_page(viewport=vp)
                errors: list[str] = []
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)

                resp = page.goto(results["url"], wait_until="domcontentloaded")
                page.wait_for_timeout(450)
                metrics = page.evaluate(
                    """() => {
                      const cv = document.getElementById('story-canvas') || document.querySelector('canvas');
                      const h1 = document.querySelector('h1');
                      const h2 = document.querySelector('h2');
                      const h3 = document.querySelector('h3');
                      const pEl = document.querySelector('p');
                      const ld = document.querySelector('script[type="application/ld+json"]');
                      let ldValid = false;
                      try { JSON.parse(ld?.textContent || ''); ldValid = true; } catch {}
                      const fs = (el) => el ? parseFloat(getComputedStyle(el).fontSize) : null;
                      return {
                        overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
                        canvasW: cv ? cv.width : 0,
                        canvasH: cv ? cv.height : 0,
                        h1Visible: !!h1 && h1.getBoundingClientRect().height > 0,
                        jsonLdValid: ldValid,
                        typeSizesPx: { h1: fs(h1), h2: fs(h2), h3: fs(h3), body: fs(pEl) },
                        initialState: window.__CINEMATIC_STATE__ || null,
                      };
                    }"""
                )

                scroll_trace = []
                for frac in (0.45, 0.85, 0.0):
                    page.evaluate(
                        "(f) => { const h = document.getElementById('story-track')?.offsetHeight ?? document.documentElement.scrollHeight; window.scrollTo(0, Math.max(0, h - window.innerHeight) * f); }",
                        frac,
                    )
                    page.wait_for_timeout(650)
                    st = page.evaluate("() => window.__CINEMATIC_STATE__ || { scrollY: window.scrollY }")
                    scroll_trace.append({"targetFrac": frac, "state": st})
                    if screenshots_dir:
                        screenshots_dir.mkdir(parents=True, exist_ok=True)
                        page.screenshot(path=str(screenshots_dir / f"{label}_{int(frac * 100)}.png"))

                results["viewports"][label] = {
                    "http_status": resp.status if resp else None,
                    "errors": errors,
                    **metrics,
                    "scroll_trace": scroll_trace,
                }
                page.close()

            # Verify prefers-reduced-motion: all scenes visible without hidden opacity
            rm_page = browser.new_page(viewport={"width": 1280, "height": 800})
            rm_page.emulate_media(reduced_motion="reduce")
            rm_page.goto(results["url"], wait_until="domcontentloaded")
            rm_page.wait_for_timeout(250)
            results["reduced_motion_ok"] = bool(
                rm_page.evaluate("() => [...document.querySelectorAll('.scene')].every((el) => parseFloat(getComputedStyle(el).opacity) > 0.9)")
            )
            rm_page.close()
            browser.close()
    finally:
        httpd.shutdown()
        httpd.server_close()

    if HALLMARK_LINT.exists() and shutil.which("node"):
        proc = subprocess.run(["node", str(HALLMARK_LINT), str(index_file), "--render"], capture_output=True, text=True, encoding="utf-8", errors="replace")
        results["sloplint"] = {"exit_code": proc.returncode, "output": (proc.stdout + proc.stderr).strip()[:1200]}

    if AWWWARDS_AUDIT.exists() and shutil.which("node"):
        proc = subprocess.run(["node", str(AWWWARDS_AUDIT), str(site_dir)], capture_output=True, text=True, encoding="utf-8", errors="replace")
        results["awwwards_audit"] = {"exit_code": proc.returncode, "output": (proc.stdout + proc.stderr).strip()[:1200]}

    if IMPECCABLE_CMD.exists():
        proc = subprocess.run(["cmd.exe", "/c", str(IMPECCABLE_CMD), "detect", str(site_dir)], capture_output=True, text=True, encoding="utf-8", errors="replace")
        results["impeccable_detect"] = {"exit_code": proc.returncode, "output": (proc.stdout + proc.stderr).strip()[:1200]}

    slop_ok = bool(results["sloplint"] and results["sloplint"]["exit_code"] == 0)
    awww_ok = bool(results["awwwards_audit"] and results["awwwards_audit"]["exit_code"] == 0 and "0 WARN" in results["awwwards_audit"]["output"])
    imp_ok = bool(results["impeccable_detect"] and results["impeccable_detect"]["exit_code"] == 0)
    vp_ok = all(
        v.get("http_status") == 200 and not v.get("errors") and not v.get("overflowX") and v.get("h1Visible")
        for v in results["viewports"].values()
    )
    results["anti_slop_passed"] = bool(slop_ok and awww_ok and imp_ok and vp_ok and results["reduced_motion_ok"])

    return results


def main() -> None:
    parser = argparse.ArgumentParser(description="Automated Cinematic Scroll Builder & QA Pipeline")
    parser.add_argument("--list-archetypes", action="store_true", help="List all 10 scroll archetypes")
    parser.add_argument("--select-archetype", type=str, help="Match brief to best archetype + tandem stack")
    parser.add_argument("--scaffold", action="store_true", help="Generate starter scroll-story project")
    parser.add_argument("--out", type=str, help="Output directory")
    parser.add_argument("--brand", type=str, default="Aether Grid")
    parser.add_argument("--domain", type=str, default="")
    parser.add_argument("--tagline", type=str, default="Scroll-driven narrative architecture.")
    parser.add_argument("--cta", type=str, default="Get started")
    parser.add_argument("--archetype", type=str, default="auto")
    parser.add_argument("--accent", type=str, default=None)
    parser.add_argument("--media-mode", choices=["auto", "code", "video", "hybrid"], default="auto")
    parser.add_argument("--prepare-media", nargs="+", help="MP4 files to encode and still-extract")
    parser.add_argument("--qa", action="store_true", help="Run live HTTP + Playwright + sloplint QA")
    parser.add_argument("--dir", type=str, help="Directory to QA")
    parser.add_argument("--screenshots", type=str, default=None)
    args = parser.parse_args()

    if args.list_archetypes:
        print(json.dumps(ARCHETYPES, indent=2))
        return
    if args.select_archetype:
        arch = select_archetype(args.select_archetype)
        print(json.dumps({"archetype": arch, "tandem_pipeline": tandem_plan(arch)}, indent=2))
        return
    if args.scaffold:
        if not args.out:
            raise SystemExit("--scaffold requires --out <dir>")
        res = scaffold_site(Path(args.out), args.brand, args.domain, args.tagline, args.cta, args.archetype, args.accent, args.media_mode)
        print(json.dumps(res, indent=2))
        return
    if args.prepare_media:
        if not args.out:
            raise SystemExit("--prepare-media requires --out <assets_dir>")
        print(json.dumps(prepare_media(args.prepare_media, Path(args.out)), indent=2))
        return
    if args.qa:
        if not args.dir:
            raise SystemExit("--qa requires --dir <site_dir>")
        shot_dir = Path(args.screenshots) if args.screenshots else None
        print(json.dumps(run_qa(Path(args.dir), shot_dir), indent=2))
        return

    parser.print_help()


if __name__ == "__main__":
    main()
