# Web Architect Plugin

Packages Master_AG's 3D/scroll/anti-slop website pipeline into one unit for Antigravity and Jack Dashboard.

## Contents
- `agents/website-builder.md`: Bespoke 3D & anti-slop builder agent (`Gemini Hydrogen (High)` recommended).
- `skills/web-architect/SKILL.md`: Orchestration SOP tying together `execution/web_studio_engine.py`, `cinematic_scroll_pipeline.py`, and Dashboard `/web-studio`.
- `rules/AGENTS.md`: Output directory (`apps/<slug>/`) and mandatory QA enforcement.
- `assets/logo.svg`: Plugin mark.

## CLI Quick Checks
- `python execution/web_studio_engine.py catalog`
- `python execution/web_studio_engine.py qa --dir apps/hydrogen-site`
