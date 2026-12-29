# Master_AG (Jack) — Local-First Agentic Workstation & Execution OS

**Master_AG (Jack)** is a Windows-native, multi-root AI engineering workstation built around a strict **3-layer architecture (`Directives -> Orchestration -> Execution`)**. It combines a **Next.js 16 Dashboard (`29` UI routes, `52` API endpoints)**, a **`187`-skill domain-organized workspace vault (`916` skills scanned across 4 roots in `openmemory.db`)**, **`102` deterministic Python scripts**, SHA-256 supply-chain skill locks, embedded browser video editing (`OpenCut`), automated Shorts/motion pipelines, security/skill auditing, and empirical token-efficiency guardrails.

| Subsystem | Live Workspace Metric | Source / Gate |
|---|---|---|
| **Workspace Skills** | `6` domain buckets (`187` skills indexed, `120` SHA-256 locked) | `skills/`, `skills-lock.json`, `execution/skills_lock_verify.py` |
| **Semantic Memory Vault** | `916` skills scanned across 4 roots (`1,567` memories, `1,569` vectors) | `openmemory.db` + `execution/embed_local_skills.py` |
| **Jack Dashboard** | `29` UI pages + `52` Next.js API routes (`localhost:3000`) | `dashboard/src/app/` |
| **Execution Engine** | `102` Python scripts (incl. `5` unittest suites) | `execution/` |
| **Standalone Apps** | `13` isolated sidecar & subproject apps | `apps/` |
| **Always-Loaded Root Tax** | `576` combined words across root rule files (`<1,000` budget) | `execution/root_budget_check.py` |
| **Telemetry & QA Ledger** | Execution run tracking, token logs, media QA reports | `tokens.db` + `execution/telemetry_engine.py` |

---

## 3-Layer Architecture

```mermaid
flowchart LR
    D["1. Directives (directives/)\nSOPs & Workflow Gates"] --> O["2. Orchestration (Agent + Memory)\nAGENTS.md • GEMINI.md • openmemory.db • graphify-out/"]
    O --> E["3. Execution (execution/)\n102 Deterministic Python Tools • Next.js Cockpit • FFmpeg/OpenCut"]
    E --> V["Verification Gates\nskills_lock_verify • db_health • root_budget_check • unittest"]
```

1. **Directives (`directives/`):** Markdown SOPs governing repo ingestion (`repo-analysis-workflow.md`), scheduling (`task_scheduler.md`), and UI quality (`ui-guidelines.md`).
2. **Orchestration:** Token-budgeted root instructions (`AGENTS.md`, `GEMINI.md`, `.agents/rules/graphify.md`), semantic skill lookup via Ollama (`nomic-embed-text`) + `openmemory.db`, and codebase knowledge-graph queries (`graphify-out/`).
3. **Execution (`execution/`):** Deterministic Python tools for skill auditing, vector indexing, media rendering, voice synthesis, telemetry logging, and automated testing.

---

## Core Capabilities

### 1. Jack Dashboard Cockpit (`dashboard/`)
Next.js `16.2.6` + React `19` + Tailwind v4 command center serving `29` pages across four operational cockpits:

- **Command & Knowledge:** Overview (`/`), Skill Armory & Git Repo Staging (`/skills`), Skill Studio (`/skill-studio`), Ideas Incubator & AI Council (`/incubator`, `/incubator/council`, `/incubator/sandbox`), Browser Bot (`/browser-bot`), Academic Search (`/academic`), Journalist (`/journalist`), SEO Analyzer (`/seo-analyzer`), Task Scheduler (`/scheduler`), Fincept Bridge (`/fincept`), Neural 3D Graph (`/neural`), OpenMemory Explorer (`/memory`), OpenWiki (`/openwiki`), and Neural Chat (`/chat`).
- **Media, Design & Video Studio:**
  - **OpenCut NLE (`/opencut`):** Embedded browser timeline editor (`opencut-classic` isolated sidecar on `localhost:3001` with on-demand Start/Stop/Health controller via `/api/opencut`, IndexedDB + `opencut-wasm` local editing without Postgres/Docker).
  - **Reel & Video Pipelines (`/reel-studio`, `/video-generator`, `/audio-studio`):** Narration (`edge-tts`, offline ONNX `KittenTTS`), automated B-roll fetching, word-level caption compositing (`moviepy_renderer.py`), and dual-stack vertical split-screen rendering (`execution/dual_stack_video.py` + `faster-whisper`).
  - **Design Cockpits (`/ui-master`, `/open-design`):** Design-system synthesis (`DESIGN.md`) and interactive UI prototyping.
- **Monitoring & Quant Simulation:** Telemetry & Host Health (`/telemetry`), Mission Logs (`/logs`), Diagnostics (`/diagnostics`), and multi-analyst Trading Agent debates (`/trading-agents`).

### 2. Multi-Root Skill Vault & Supply-Chain Security
- **Non-Destructive Git Repo Ingestion (`execution/import_git_skill.py` + `execution/skill_overlap.py`):** Clones candidate repos into `.tmp/`, scans dependencies, static security risks, and Windows feasibility, checks semantic overlap against all 4 roots + `openmemory.db`, and stages `/10`-scored evaluation briefs before touching `skills/`.
- **Cryptographic Lock Verification (`skills-lock.json` + `execution/skills_lock_verify.py`):** Tracks SHA-256 checksums across `120` workspace and global skills to detect tampering or drift.
- **Automated Auditing & Security Review:**
  - `skills/engineering-and-security/skill-auditor/` — 25-criteria ISO 25010 + OpenSSF + Agent static and live-execution skill evaluator (`scripts/evaluate_skill.py`) with hard structural redlines.
  - `skills/engineering-and-security/security-audit/` — Multi-pass codebase security framework (`advise.cjs`, unit review, diff gate, lifecycle & AI/LLM attack-class playbooks).

### 3. Frontend Craft, Motion & Visual QA
- **Procedural Motion (`skills/media-and-video/animate/`):** Single-file canvas animations with synthesized audio, avatar-shorts workflow (`avatar-shorts-playbook.md`), and headless visual QA gates (`review.mjs` + `textcheck.mjs`).
- **Award-Grade Web & Blind QA (`skills/design-and-ui/hallmark/`, `skills/design-and-ui/awwwards/`, `skills/design-and-ui/jury/`, `tools/design-md-chrome/`):** Enforces Floor CSS/layout rules (`sloplint.mjs`), GSAP + Lenis + OGL single-ticker motion, Chrome extension style extraction (`tools/design-md-chrome/`), and throttled-mobile Playwright critic scoring (`shoot.mjs`, `audit.mjs`).

### 4. Data Analysis, Research Writing & Behavioral Modes
- **Analysis & Research Pack:** Python-native exploratory analysis (`skills/data-analysis-and-ml/`), claim verification & peer review (`skills/research-and-writing/`), and technical/research authoring tools.
- **Efficiency & Behavioral Modes:** Root-tax budget gate (`execution/root_budget_check.py`, benchmarked in `docs/EFFICIENCY_BENCHMARK_REPORT.md`), compressed communication (`caveman`), ADHD action-first formatting (`skills/engineering-and-security/i-have-adhd/`), minimal-diff engineering (`ponytail` + `ponytail-task-to-pr`), and self-reflection capture (`skills/engineering-and-security/claude-reflect/`).

### 5. Domain Subsystems (`apps/`)
- **`apps/VillageOS/`:** MMORTS Travian calculation engine, cropper/oasis finder (`execution/find_croppers.py`), and game-mechanics rules (`.agents/skills/travian_rules/`).
- **`apps/tradingagents/`:** Multi-agent quantitative stock debate simulation (`execution/run_trading_agents.py`).
- **`apps/ComfyUI/`, `apps/openwiki/`, `apps/opencut-web/`, `apps/extension/`, `apps/hackkit/`, Hackathon Apps:** Isolated out of workspace root into `apps/`.

---

## Folder Structure & What Each Part Does

```text
Master_AG/
├── AGENTS.md                 # Core execution, git snapshot & validation gates
├── CLAUDE.md                 # Claude Code system rules, commands & invariants
├── GEMINI.md                 # Jack orchestration persona & runtime defaults
├── README.md                 # Workspace overview, architecture & folder guide
├── .gitmodules               # Submodule URL mappings for apps/* & global_skills_backup
├── .graphifyignore           # Excludes apps/, node_modules/, venv/, scratch/ from graphify AST
├── .gitignore                # Ignores DBs, secrets, caches, .claude/, and sidecar apps
├── docker-compose.yml        # Containerized runtime definition
├── skills-lock.json          # 120 SHA-256 checksums for skill supply-chain verification
├── openmemory.db             # SQLite + vector store (1,567 memories, 1,569 vectors)
├── tokens.db                 # Execution runs, token spend & media QA ledger
│
├── apps/                     # 13 isolated standalone apps & embedded sidecars
│   ├── CareSync-AI/          # Hackathon healthcare app (git submodule)
│   ├── ComfyUI/              # Local diffusion backend for Wan2.1/video gen (submodule)
│   ├── EcoPulse-AI/          # Hackathon sustainability app (git submodule)
│   ├── FinBuddy_PromptWarsMUM/ # Vernacular finance hackathon app (submodule)
│   ├── FinSwipe/             # Fintech swipe app (git submodule)
│   ├── VillageOS/            # Travian Legends planner, sheets & Next.js web portal
│   ├── extension/            # Chrome extension bundle (manifest, popup, content script)
│   ├── finbuddy/             # FinBuddy core repo (git submodule)
│   ├── gcp-promptwars-hvt-finlit-agent/ # Flask FinLit agent app (git submodule)
│   ├── hackkit/              # Hackathon Next.js/Firebase starter kit
│   ├── opencut-web/          # Embedded OpenCut NLE video editor sidecar (localhost:3001)
│   ├── openwiki/             # OpenWiki documentation agent workspace (gitignored)
│   └── tradingagents/        # Multi-agent quantitative stock simulator (gitignored)
│
├── directives/               # Layer-1 Markdown SOPs (repo workflow, scheduler, UI rules)
├── execution/                # 102 deterministic Python scripts, skill tooling & 5 test suites
├── ops/                      # 5 dashboard-whitelisted helpers (B-roll, SFX, scraper, FigMirror, Viking)
├── scripts/                  # Shell/helper automation (incl. ralph/ autonomous loop)
├── tools/                    # Standalone utilities (design-md-chrome extraction extension)
│
├── skills/                   # 187 workspace skills organized across 6 domain directories
│   ├── media-and-video/      # 15 skills: animate, remotion, ffmpeg, moviepy, acestep, elevenlabs, ltx2, openmontage
│   ├── design-and-ui/        # 19 skills: awwwards, hallmark, jury, frontend-design, design-system, 3d-websites, UX laws
│   ├── data-analysis-and-ml/ # 18 skills: EDA, matplotlib, seaborn, plotly, shap, scikit-survival, figure-studio
│   ├── research-and-writing/ # 56 skills: paper readers/writers, claim/retraction/citation checks, seo-aeo-geo, ghost_cms
│   ├── engineering-and-security/ # 20 skills: skill-auditor, security-audit, offensive-*, repo-analyzer, flow-test, morning-dev-routine
│   └── game-design/          # 16 domain dirs/groups: core-loop, brainstorm, pillars & 59 unpacked game-design frameworks
│
├── dashboard/                # Next.js 16 Jack Cockpit UI (29 pages, 52 API routes)
├── design-system/            # Saved UI tokens, DESIGN.md specs & per-app design themes
├── docker/                   # Modal / container build definitions (modal-ltx2)
├── docs/                     # Core audits, benchmark reports & docs/reports/ (14 archived repo/SEO reports)
├── assets/                   # Shared audio & visual assets (background.mp3, broll/, sfx/)
├── styles/                   # Shared visual render kits & roadmaps (explainer_2d, tech_cad_3d)
├── pieces/                   # 10 rendered animation/video project workspaces
├── references/               # Sample reference frames & style benchmarks (2d_sample)
├── output/                   # Rendered media & onboarding output bundles
├── config/                   # Memory, schedule, hardware & JSON schema configs
├── graphify-out/             # Codebase knowledge graph (graph.json, GRAPH_REPORT.md, cache)
├── skill_vault/              # DeepLake vector storage shards synced with skill index
├── global_skills_backup/     # Mirror submodule of global (~/.gemini/skills) + workspace/ skills
├── logs/                     # Audit reports, vacuum history & scheduler logs
└── scratch/                  # Gitignored one-off test logs, intermediates & temporary scripts
```

### Folder Breakdown

| Directory | Purpose |
|---|---|
| `directives/` | Human-editable SOPs defining inputs, constraints, and decision trees before execution scripts run. |
| `execution/` | Core deterministic Layer-3 Python backend (skill analyzer/importer, vector embedder, SHA-256 lock verifier, budget checker, TTS/video scripts, unittests). |
| `ops/` & `scripts/` | Auxiliary runtime pipelines callable by Jack Dashboard (`dashboard/src/lib/python.ts`) and long-running loop helpers (`ralph/`). |
| `skills/` | Primary project skill library split into `6` domain buckets, mirrored live via `.claude/skills` Windows directory junction. |
| `.agent/`, `.agents/`, `.claude/` | Agent rules (`graphify.md`), cross-tool skills (`impeccable`, `llm-council`, `travian_rules`), and live junction links. |
| `apps/` | Isolates all `13` standalone web apps, submodules, extensions, and sidecar servers (`OpenCut`, `ComfyUI`, `VillageOS`, etc.) out of root. |
| `dashboard/` | Main operator web UI (`localhost:3000`) wrapping memory, telemetry, skills staging, video/audio studios, and OpenCut NLE. |
| `docs/` & `docs/reports/` | System architecture audits (`EFFICIENCY_BENCHMARK_REPORT.md`, `DATA_SOURCE_MAP.md`) and `14` archived repo/SEO analyses. |
| `assets/`, `styles/`, `pieces/`, `references/`, `output/` | Media production pipeline inputs, 2D/3D explainer kits, per-piece builds, reference shots, and exported renders. |
| `openmemory.db`, `tokens.db`, `skill_vault/` | Local SQLite/vector databases backing semantic skill retrieval, token telemetry, and QA trend history. |
| `graphify-out/` | Local AST codebase graph (`42k+` nodes) queried before broad file reads; updated via `graphify update . --force`. |
| `global_skills_backup/` | Synced backup repo combining `~/.gemini/skills` (`ShasanJain/skills-registry.git`) and `workspace/` skill snapshots. |

---

## Setup & Verification

### Prerequisites
- **Python `3.10+`** (tested on Python `3.12`, with `ffmpeg`, `ffprobe`, and `faster-whisper`)
- **Node.js `20+`** (powers `dashboard/`, `apps/opencut-web/`, and skill QA runners)
- **Ollama** (local embeddings & inference):
  ```bash
  ollama pull nomic-embed-text
  ollama pull llama3.2:latest
  ```

### Run Jack Dashboard
```bash
cmd.exe /c "cd dashboard && npm run dev"
# Open http://localhost:3000 (OpenCut Studio at http://localhost:3000/opencut)
```

### Run Verification Gates
```bash
# Integrity, lock, and root token-budget checks
python execution/skills_lock_verify.py
python execution/db_health.py
python execution/root_budget_check.py --json
python execution/embed_local_skills.py

# Python & Dashboard test/build checks
python -m unittest discover -s execution -p "test_*.py" -q
npm --prefix dashboard run lint
npm --prefix dashboard run build
```
