---
name: web-architect
description: Build, audit, or preview bespoke 3D and scroll-choreographed websites using Master_AG's 53 web skills, Dashboard Web Studio (/web-studio), and the website-builder agent. Use when generating landing pages, 3D showcases, or running Hallmark/Awwwards/Impeccable anti-slop QA.
---

# Web Architect Workflow

Use this skill whenever building or upgrading a website in Master_AG.

## Execution Paths

1. **Interactive Dashboard Tool (`/web-studio`)**
   - Engine: `execution/web_studio_engine.py` (`catalog`, `generate`, `qa`)
   - UI: `http://localhost:3000/web-studio` (select archetypes from `cinematic-scroll-websites` + `walk-in`, toggle 5-layer skills, pick Deterministic Tandem or Gemini 2.5 Pro/Flash, preview inline via `/api/web-studio/serve/<slug>/index.html`, inspect QA gates).

2. **Autonomous Subagent (`website-builder` on Gemini Hydrogen)**
   - For flagship bespoke WebGL2 / 3D experiences, invoke `@website-builder` (or `define_subagent` / `invoke_subagent` using `.agents/plugins/web-architect/agents/website-builder.md`) with `Model: "Gemini Hydrogen (High)"`.
   - Always pass the target output folder under `apps/<slug>/`.

3. **CLI Pipeline, Jury Benchmark & Vision Critic Gate**
   - List full catalog: `python execution/web_studio_engine.py catalog`
   - Run unified anti-slop QA: `python execution/web_studio_engine.py qa --dir apps/<slug>`
   - Run Jury benchmark + Gemini Vision Critic: `python execution/web_studio_engine.py jury --dir apps/<slug>`
   - Capture desktop/phone verification screenshots: `python execution/cinematic_scroll_pipeline.py --qa --dir apps/<slug> --screenshots <dir>`
