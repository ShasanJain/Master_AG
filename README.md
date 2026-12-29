# Master_AG (Jack) — Local-First Agentic Workstation & Execution OS

**Master_AG (Jack)** is a Windows-native, multi-root AI engineering workstation built around a strict **3-layer architecture (`Directives -> Orchestration -> Execution`)**. It combines a **Next.js 16 Dashboard (`29` UI routes, `52` API endpoints)**, a **`136`-skill workspace vault (`908` skills indexed across 4 roots in `openmemory.db`)**, **`95` deterministic Python automation backends**, SHA-256 supply-chain skill locks, embedded browser video editing (`OpenCut`), automated Shorts/motion pipelines, security/skill auditing, and empirical token-efficiency guardrails.

| Subsystem | Live Workspace Metric | Source / Gate |
|---|---|---|
| **Workspace Skills** | `136` modular directories (`120` SHA-256 locked) | `skills/`, `skills-lock.json`, `execution/skills_lock_verify.py` |
| **Semantic Memory Vault** | `908` skills indexed across 4 roots (`1,566` memories, `1,568` vectors) | `openmemory.db` + `execution/embed_local_skills.py` |
| **Jack Dashboard** | `29` UI pages + `52` Next.js API routes (`localhost:3000`) | `dashboard/src/app/` |
| **Execution Engine** | `95` deterministic Python scripts + `5` unittest suites | `execution/` |
| **Always-Loaded Root Tax** | `576` combined words across root rule files (`<1,000` budget) | `execution/root_budget_check.py` |
| **Telemetry & QA Ledger** | Execution run tracking, token logs, media QA reports | `tokens.db` + `execution/telemetry_engine.py` |

---

## 3-Layer Architecture

```mermaid
flowchart LR
    D["1. Directives (directives/)\nSOPs & Workflow Gates"] --> O["2. Orchestration (Agent + Memory)\nAGENTS.md • GEMINI.md • openmemory.db • graphify-out/"]
    O --> E["3. Execution (execution/)\n95 Deterministic Python Tools • Next.js Cockpit • FFmpeg/OpenCut"]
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
  - `skills/skill-auditor/` — 25-criteria ISO 25010 + OpenSSF + Agent static and live-execution skill evaluator (`scripts/evaluate_skill.py`) with hard structural redlines.
  - `skills/security-audit/` — Multi-pass codebase security framework (`advise.cjs`, unit review, diff gate, lifecycle & AI/LLM attack-class playbooks).

### 3. Frontend Craft, Motion & Visual QA
- **Procedural Motion (`skills/animate/`):** Single-file canvas animations with synthesized audio, avatar-shorts workflow (`avatar-shorts-playbook.md`), and headless visual QA gates (`review.mjs` + `textcheck.mjs`).
- **Award-Grade Web & Blind QA (`skills/hallmark/`, `skills/awwwards/`, `skills/jury/`, `tools/design-md-chrome/`):** Enforces Floor CSS/layout rules (`sloplint.mjs`), GSAP + Lenis + OGL single-ticker motion, Chrome extension style extraction (`tools/design-md-chrome/`), and throttled-mobile Playwright critic scoring (`shoot.mjs`, `audit.mjs`).

### 4. Data Analysis, Research Writing & Behavioral Modes
- **Analysis & Research Pack:** Python-native exploratory analysis (`exploratory-data-analysis`, `statistical-analysis-advisor`, `data-transform`, `shap`, `scikit-survival`, `matplotlib`, `seaborn`, `plotly`), claim verification (`paper-to-claim-verifier`, `retraction-watcher`, `contradictory-findings-resolver`), and technical/research authoring tools.
- **Efficiency & Behavioral Modes:** Root-tax budget gate (`execution/root_budget_check.py`, benchmarked in `docs/EFFICIENCY_BENCHMARK_REPORT.md`), compressed communication (`caveman`), ADHD action-first formatting (`skills/i-have-adhd/`), minimal-diff engineering (`ponytail` + `ponytail-task-to-pr`), and self-reflection capture (`skills/claude-reflect/`).

### 5. Domain Subsystems
- **`VillageOS/`:** MMORTS Travian calculation engine, cropper/oasis finder (`execution/find_croppers.py`), and game-mechanics rules (`.agents/skills/travian_rules/`).
- **`tradingagents/`:** Multi-agent quantitative stock debate simulation (`execution/run_trading_agents.py`).

---

## Workspace Layout

```text
Master_AG/
├── AGENTS.md                 # Core execution, snapshot & validation gates
├── GEMINI.md                 # Jack orchestration profile & runtime standards
├── directives/               # 3 Layer-1 SOP workflows
├── execution/                # 95 Python automation scripts + 5 unittest suites
├── skills/                   # 136 workspace skill modules + scripts/references
├── skills-lock.json          # 120 SHA-256 skill integrity locks
├── dashboard/                # Next.js 16 Dashboard (29 pages, 52 API routes)
├── docs/                     # Efficiency benchmark reports & architecture docs
├── tools/                    # Utilities & design-md-chrome browser extension
├── .apps/opencut-web/        # Isolated OpenCut GUI sidecar (gitignored)
├── graphify-out/             # Codebase knowledge graph artifacts
├── openmemory.db             # Local SQLite + vector store for skills & memory
└── tokens.db                 # Telemetry, token usage, execution & QA database
```

---

## Setup & Verification

### Prerequisites
- **Python `3.10+`** (tested on Python `3.12`, with `ffmpeg`, `ffprobe`, and `faster-whisper`)
- **Node.js `20+`** (powers `dashboard/`, `.apps/opencut-web/`, and skill QA runners)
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
