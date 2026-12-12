# Jack (`Master_AG`) — Execution Intelligence Audit & Baseline Report (Phase 0)

**Audit Scope:** Full read-only inspection of `dashboard/`, `execution/`, `skills/animate/`, `directives/`, SQLite databases, JSON logs, and runtime baseline before code changes.  
**Audit Date:** 2026-12-10  
**Target Environment:** Windows (`Python 3.12.10`, `Node v24.13.0`, global `playwright@1.65.0`, `ffmpeg 9.0.2`).

---

## 1. Executive Architecture Map

Jack operates on a 3-layer separation defined in `AGENTS.md`:
1. **Directives & Skills (`directives/`, `skills/`, `.agent/skills/`):** SOPs and rules (`repo-analysis-workflow.md`, `task_scheduler.md`, `ui-guidelines.md`, plus `skills/animate/SKILL.md` and `skills/animate/tools/`).
2. **Orchestration & Routing (`dashboard/src/app/`, `execution/find_skills.py`, `graphify-out/`):** Next.js 16 frontend (`28` pages, `44` API route handlers, `4` server action files, `11` shared components) dispatching commands to Python scripts (`execution/*.py`) and local Ollama HTTP endpoints (`localhost:11434`).
3. **Execution & Storage (`execution/`, SQLite DBs, `pieces/`):** `88` Python scripts in `execution/`, `4` active SQLite databases (`openmemory.db`, `execution/openmemory.db`, `dashboard/openmemory.db`, `tokens.db`), fragmented JSON logs (`dashboard/data/`, `dashboard/src/app/incubator/data/`), and `10` rendered animation productions (`pieces/*/renders/final.mp4`).

### Canonical vs Split Data Flow Diagram
```text
Dashboard UI
 ├── / (Home) ───────> /api/stats ───────> stats_engine.py ──> Master_AG/openmemory.db (1444 rows)
 │                                                          ├── tokens.db (150 mock rows)
 │                                                          └── Master_AG/data/mission_logs.json (MISSING)
 ├── /logs ──────────> /api/logs ────────> log_manager.py ───> Master_AG/data/mission_logs.json (MISSING)
 ├── /chat ──────────> actions/chat.ts ──────────────────────> dashboard/data/mission_logs.json + token_usage.json
 ├── /memory ────────> actions/memory.ts ─> vector_memory.py ─> Master_AG/openmemory.db (1444 rows)
 ├── /diagnostics ───> /api/diagnostics ─> run_diagnostics.py ─> Master_AG/.env
 ├── /settings ──────> actions/config.ts ────────────────────> dashboard/.env
 └── /telemetry ─────> [NO BACKEND: 100% hardcoded KPIs + HTML bars]

Disconnected / Duplicate Stores on Disk:
 ├── dashboard/openmemory.db (8,619 memories)  [orphaned/separate copy]
 ├── execution/openmemory.db (731 memories)    [checked by execution/db_health.py]
 └── dashboard/src/app/incubator/data/mission_logs.json [unused by /api/logs]
```

---

## 2. Classification of Existing Dashboard UI & Metrics

Every page and shared widget in `dashboard/src/app/` was audited line-by-line. **None** of the primary telemetry indicators distinguish consistently across all five required states (`actual zero` vs `no data` vs `unavailable` vs `loading` vs `error`).

### 2.1 Primary Telemetry & Operations Pages

| Route / Component | Displayed Metric / Chart / Indicator | Classification | Backing Source | Reliable? | What Must Change |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`/telemetry`** (`telemetry/page.tsx`) | `LIVE ARTIFACT` badge; `Active Clusters: 12`, `Tokens Streamed: 2.4M`, `Avg Latency: 142ms`, `Error Rate: 0.04%`; `Inference Volume` 12-bar chart; `Recent Deployments` (4 static rows); `Tweaks Panel`; `24h/7d/30d/all` buttons (no effect) | **100% Hardcoded / Placeholder** | None (0 API or action calls) | No | Wire to canonical `/api/telemetry/*` endpoints; replace raw HTML bars with Recharts; preserve dark glass UI. |
| **`/` (`page.tsx`)** | `OPTIMAL` `StatusBadge`; `Mobile Gateway Bot: ONLINE (Polling)` + hardcoded phone ID `8828424379`; 11 `SkillCard`s (`10 OPTIMAL, 1 ACTIVE`) | **Hardcoded** | Static JSX (`L171`, `L253-300`) | No | Derive status from `/api/telemetry/health` & skill execution records. |
| **`/` (`page.tsx`)** | `CPU Load` & `Memory Load` bars (`L71-72`, `L206-218`) | **Random / Simulated** | Client `Math.random()` walk + raw HTML `div` | No | Replace with `/api/telemetry/resources` backed by `psutil`. |
| **`/` (`page.tsx`)** | `StatCard`s: `Registry`, `Missions`, `Token Eff.`, `Memory Nodes` | **Backend API (flawed)** | `GET /api/stats` -> `stats_engine.py` | Partial | `catch` leaves `0`s indistinguishable from real zero; `efficiency` (`98.4`) & `uptime` (`"12"`) fall back silently; `missions` is `0` due to missing `Master_AG/data/mission_logs.json`. |
| **`/` (`NeuralGraph3D.tsx`)** | `System Telemetry` 3D graph | **Random / Simulated** | `N = 30` hardcoded random links (`L15-24`) | No | Feed from `/api/neural` or remove telemetry title confusion. |
| **`/` (`DataMatrix.tsx`)** | `Telemetry Data Matrix` volume chart & 15-row transactions | **Random / Hardcoded** | `MOCK_DATA` + `Math.random()` + `((i * 17) % 80) + 20` raw bars | No | Replace with live execution history stream or telemetry matrix. |
| **`TokenWidget.tsx`** | `LIVE` pill; `Tokens / 24h`; per-model counts; 7-day bar strip | **Backend API (seeded mock)** | `GET /api/tokens` -> `token_tracker.py` -> `tokens.db` | No | Remove `150`-row auto-seeder in `token_tracker.py`; distinguish `error`/`unavailable` from `"No usage data recorded yet"`. |
| **`/logs` (`logs/page.tsx`)** | `SYNCED` badge; `System Optimization: 94%` dot meter; KPIs (`Total Missions`, `Fulfillment Rate`, `Error Rate`, `Primary Engine`); `Skill Invocation Distribution` raw bars | **Mixed: Backend + Hardcoded** | `GET /api/logs` + hardcoded `94%` (`L138-145`) + unused `efficiency: 98.4` (`L76`) | Partial | Reads `Master_AG/data/mission_logs.json` (currently empty/missing); initial fetch error hangs `isLoading` forever. Add filters, duration, retry count, model, validation state. |
| **`SovereigntyPanel.tsx`** | `LIVE / PAUSED` stream badge; stdout terminal log | **Backend API** | `GET /api/terminal` (3s poll) | Partial | Swallows fetch failures; returns HTTP 200 error string instead of HTTP 500 on failure. |
| **`FloatingJack.tsx`** | `Live Diagnostics` logs tab; simulated `Chat` tab (`PROTOCOL_ACK`) | **Mixed: API + Simulated** | `GET /api/logs` + `setTimeout` mock reply (`L40-48`) | Partial | Wire chat tab or label clearly; handle error states. |
| **`/diagnostics`** | `acestep`, `runpod`, `ltx2`, `moviepy`, `playwright` checks | **Backend API** | `GET /api/diagnostics` -> `run_diagnostics.py` | Yes (with gap) | Real env/import checks against `Master_AG/.env`. If fetch throws, renders empty (`null`); lacks SQLite/Ollama/Node checks. |
| **`/billing`** | `Free`/`Pro $29`/`Enterprise $149`, prefilled card `4242...` / `Swayam Jain`, `setTimeout` checkout, `#INV-JACK-{Math.random()}` | **Simulated / Demo (`localStorage`)** | `localStorage` (`jack-subscription-tier`) | No | Strip prefilled card/PII, label clearly as local demo or convert to real resource/provider cost view. |

### 2.2 Domain & Studio Pages Inventory

| Route | Data Source & Status Summary | Key Defects Found |
| :--- | :--- | :--- |
| **`/fincept`** | `/api/fincept?action=full` (30s poll) -> `execution/fincept_bridge.py` + `Recharts` + raw HTML bars + `localStorage` | `fincept_bridge.py` returns hardcoded mock portfolios with `random.uniform` jitter; UI header shows hardcoded `LIVE` / `FEEDS: LIVE`; `PortfolioTab` 30D chart, `WatchlistTab`, and `DrillTab` inject client `Math.random()` jitter. |
| **`/memory` & `MemoryStats.tsx`** | `actions/memory.ts` -> `vector_memory.py` -> `Master_AG/openmemory.db`; hardcoded `LIVE` pill (`MemoryStats.tsx:44`) | `purgeMemory` uses `execSync` interpolation and swallows errors silently; `syncSystemMemory` duplicates `/api/sync`. |
| **`/neural`** | `GET /api/neural` (`get_neural_map.py`) + `GET /api/logs` | `get_neural_map.py` catches errors and exits `0` with `{nodes:[], links:[]}`; UI renders `0` Nodes/`0` Links silently on error. |
| **`/chat`** | `actions/chat.ts` -> Ollama (`localhost:11434`), `ollama_inference.py`, `vector_memory.py` | `actions/chat.ts:131` posts to non-existent `/api/neural/ping`; `executeSwarmCommand()` writes mock schema `{command, skill, timestamp}` to `dashboard/data/mission_logs.json` and increments mock `dashboard/data/token_usage.json`. |
| **`/incubator` & `/incubator/[id]`** | `localStorage` (`ag_drafts`, `ag_active`, `ag_deleted`) + `/api/incubator/{draft,council,pivot,similar-skills}` | `IncubatorStats` hardcodes `Neural Network: Llama 3.2`; `pivot`/`similar-skills`/`compete` fall back to HTTP 200 mock payloads when Ollama is down; `similar-skills` uses hardcoded `VAULT_SKILLS` array instead of filesystem/registry. |
| **`/incubator/council`** | `POST /api/incubator/council` -> `council_engine.py`; hardcoded `ACTIVE` badge | `council_engine.py` silently returns heuristic mock prose on Ollama timeout; API uses unsafe `exec` shell interpolation. |
| **`/incubator/sandbox`** | Client `fetch('http://localhost:{port}/', { mode: 'no-cors' })` for 6 hardcoded apps; hardcoded `ACTIVE` badge | Properly distinguishes `checking` / `online` / `offline` TCP listeners (limited by `no-cors` opacity). |
| **`/skills`** | `actions/skills.ts` filesystem scan + 13 hardcoded `coreTools`; hardcoded `PLATINUM-DENSITY` badge | `openInEditor` passes `filePath` into unsanitized `exec('code "..."')`. |
| **`/skill-studio`** | 6 endpoints via `api/skill-studio/engine.ts` -> `execFile` `skill_studio_engine.py` | `engine.ts` contains hardcoded Windows Python fallback `C:\Users\swaya\...`. |
| **`/audio-studio` & `/reel-studio`** | Backend APIs (`/api/audio-studio/process`, `/api/generate-voice`, `/api/render`, `/api/process-media`, `/api/history/*`, `/api/timeline`, `/api/trending`, `/api/assets`, `/api/upload`, `/api/video`) | Audio waveform (`50` bars) is `Math.random()`; `/audio-studio` hardcodes `OPTIMAL`; `/reel-studio` hardcodes `Online` dot; APIs contain critical `exec()` shell injections and unvalidated file paths. |
| **`/seo-analyzer`** | `POST /api/seo/analyze` -> `seo_analyzer.py`; hardcoded `OPTIMAL` badge | Route interpolates `url` unsafely into `exec(...)`. |
| **`/video-generator`** | **100% Mocked / Static** (`✓ Ready`, `✓ Generated`, `● Active`, `alert()` handlers) | Zero backend calls; `isRendering` set `true` at `L190` and never reset. |
| **`/open-design`** | **100% Static UI replica** | Send button has no handler; no API calls. |
| **`/academic`, `/browser-bot`, `/journalist`, `/openwiki`, `/trading-agents`, `/scheduler`** | Live `spawn` / SSE / polling execution routes + `.py` scripts | `openwiki` duplicates `~/.openwiki/.env` R/W between Node & Python; `/api/trading-agents/stop` uses Windows-only `wmic` and returns fake `success: true` ignoring errors; `openwiki/status` & `trading-agents/logs` swallow JSON parse errors returning `'running'`. |

---

## 3. Explicit Defect Catalogue

### 3.1 Critical Data Integrity & Architectural Flaws
1. **Duplicate / Split Databases (`openmemory.db` × 3):**
   * `Master_AG/openmemory.db`: `17.96 MB`, **`1,444` memories** (used by `vector_memory.py`, `stats_engine.py`, `get_neural_map.py`).
   * `dashboard/openmemory.db`: `81.71 MB`, **`8,619` memories** (stale/divergent copy).
   * `execution/openmemory.db`: `8.34 MB`, **`731` memories** (checked by `execution/db_health.py:27`, meaning health checks do NOT inspect the DB used by the dashboard!).
2. **Automatic Mock Seeding in `execution/token_tracker.py` (L64-81):**
   * When `token_usage` is empty (`count == 0`), running `--json` inserts `150` random records across `claude-3-5` (`35`), `gemini-1.5-flash` (`39`), `gemini-1.5-pro` (`42`), and `nomic-embed-text` (`34`). Current `tokens.db` contains **only** these `150` synthetic rows (`376,534` prompt + `58,855` completion). No production execution path calls `log_tokens()`.
3. **Duplicate & Incompatible Mission Log Schemas:**
   * `execution/log_manager.py` & `execution/stats_engine.py` target `Master_AG/data/mission_logs.json` (which **does not exist**, causing `stats_engine.py` to report `missions: 0`). Expected schema: `{id, timestamp, agent, skill, status, details}`.
   * `dashboard/src/app/actions/chat.ts:179` (`executeSwarmCommand`) reads/writes `dashboard/data/mission_logs.json` with incompatible schema `{command, skill, timestamp}` **and** adds fake increments (`+120` prompt, `+45` completion) to `dashboard/data/token_usage.json`.
   * A third file `dashboard/src/app/incubator/data/mission_logs.json` also exists in source control.
4. **Silent Failure & Fake Success Responses:**
   * `/api/stats`: HTTP 500 catch resolves with zeroed `{registry: 0, missions: 0, efficiency: 0, uptime: "0", topSkills: [], memoryNodes: 0}` and home page swallows errors.
   * `/api/sync`: fires `exec` asynchronously and immediately returns HTTP 200 `{status: 'SUCCESS'}`.
   * `/api/trading-agents/stop`: ignores `exec` callback `error` and always returns HTTP 200 `{success: true}`.
   * `/api/terminal`: returns HTTP 200 on Python execution/parse failure.
   * `/api/incubator/compete`, `pivot`, `similar-skills`: return mock responses on Ollama failure (`ollamaAvailable: false`) instead of explicit degraded/error status in UI.
   * `/api/neural/ping` (`actions/chat.ts:131`): points to a non-existent route (`404`).
   * Unused route: `dashboard/src/app/api/incubator/compete/route.ts` has zero callers.
5. **Disconnected Quality Assurance System (`skills/animate/tools/`):**
   * `review.mjs`, `textcheck.mjs`, `export.mjs`, and `produce.mjs` perform real measurements (beat-grid frame error, LUFS, true peak, pixel diff dead beats, text clipping & 9:16 phone safe zones, GPU `ms/frame`), but **only output stdout + JPG sheets (`pieces/*/review/*.jpg`)**. No structured JSON report is emitted, and no dashboard route or UI reads piece QA status (`10` rendered pieces currently invisible to telemetry).

### 3.2 Machine-Specific Paths, Secrets & Security Issues
1. **Hardcoded User Windows Python Path (`C:\Users\swaya\AppData\Local\Programs\Python\Python312\python.exe`):**
   * `dashboard/src/app/api/academic/route.ts:7`
   * `dashboard/src/app/api/fincept/route.ts:5`
   * `dashboard/src/app/api/logs/route.ts:8`
   * `dashboard/src/app/api/skill-studio/engine.ts:8`
   * `dashboard/src/app/api/stats/route.ts:19`
   * Meanwhile other routes invoke bare `python` without checking `.venv` or env config.
2. **Split `.env` Configuration:**
   * `dashboard/src/app/actions/config.ts` reads/writes `dashboard/.env` (containing `OLLAMA_MODEL_ADVISOR`, `OLLAMA_MODEL_SYNTHESIS`), while `execution/run_diagnostics.py` and Python scripts read `Master_AG/.env` (`ACEMUSIC_API_KEY`, `GHOST_ADMIN_API_KEY`, `GEMINI_API_KEY`, `TELEGRAM_BOT_TOKEN`, etc.).
3. **Shell Injection Risks (`child_process.exec` / `execSync` with string interpolation):**
   * `api/audio-studio/process/route.ts:38-39` (`inputPath`, `volumeChange` + unvalidated `fetch(inputFile)` SSRF)
   * `api/generate-voice/route.ts:29-34` (`script`, `topic`, `viralTopic`, `engine`, `voice`, `speed`)
   * `api/incubator/council/route.ts:17` & `draft/route.ts:15` (`title`, `desc`, `prompt`)
   * `api/logs/route.ts:43` (`safePayload`)
   * `api/process-media/route.ts:17` (`filePath`, `rotate`, `brightness`)
   * `api/render/route.ts:10,15` (`profile`, `avatarImagePath`)
   * `api/seo/analyze/route.ts:17` (`url`)
   * `api/skills/import-git/route.ts:21-27` (`url`, `name`)
   * `actions/chat.ts:61,145,155,165` (`query`, `id`, `pinned`, `archived`)
   * `actions/memory.ts:22` (`targetId` in `execSync`)
   * `actions/skills.ts:28` (`filePath` in `code "${filePath}"`)
4. **Arbitrary Local File Read / Path Traversal:**
   * `api/video/route.ts:14` resolves `path.resolve(filePathParam)` with zero root allowlist or containment check.
   * `api/history/pin/route.ts:10` and `api/history/restore/route.ts:11` join raw `id` directly into path segments without traversal sanitization.
5. **Hardcoded Personal Identifiers:**
   * `dashboard/src/app/LayoutClientWrapper.tsx:111,118` (`SJ`, `Swayam Jain`)
   * `dashboard/src/app/billing/page.tsx:27` (`Swayam Jain`)
   * `dashboard/src/app/page.tsx:254` (`8828424379` Telegram ID)
6. **Zero Authentication on Mutating Local APIs:** All `GET`/`POST` endpoints run unauthenticated on Next.js (`-H` / LAN URL `192.168.1.93:3000` exposed during `next dev` bind).

---

## 4. Baseline Verification Results (Pre-Edit Snapshot)

| Check | Command | Exit | Observed Result & Failures |
| :--- | :--- | :--- | :--- |
| **ESLint** | `cmd.exe /c "cd dashboard && npm run lint"` | **1 (FAIL)** | **19 problems (4 errors, 15 warnings):**<br>- `billing/page.tsx:334` (`Math.random()` impure call in render)<br>- `fincept/page.tsx:374` (`Math.random()` impure call in render)<br>- `fincept/page.tsx:2237` (`Date.now()` impure call in render)<br>- `skill-studio/page.tsx:142` (`loadBrainstormRound` accessed before declaration)<br>- 15 warnings across `chat/page.tsx`, `FloatingJack.tsx`, `SovereigntyPanel.tsx`, `reel-studio/page.tsx`, `settings/page.tsx`, `skill-studio/page.tsx`, `SkillsClient.tsx`. |
| **TypeScript** | `cmd.exe /c "cd dashboard && npx tsc --noEmit"` | **0 (PASS)** | Zero type errors. |
| **Production Build** | `cmd.exe /c "cd dashboard && npm run build"` | **1 (FAIL)** | **2 Turbopack errors + 1 NFT warning:**<br>- `next/font/google` failed fetching `Fira Code` and `Fira Sans` from `fonts.googleapis.com` in `src/app/layout.tsx` (both sandboxed and unsandboxed failed to connect).<br>- NFT file-tracing warning on `src/app/api/fincept/route.ts`. |
| **Playwright E2E** | `cmd.exe /c "cd dashboard && npx playwright test"` | **1 (FAIL)** | **`0/1` passed:** Only `dashboard/tests/villageos.spec.ts` exists. Navigates to `/villageos` (route removed/404), failing `locator('text=Capital 01')` timeout. Zero test coverage on `/`, `/telemetry`, `/logs`, `/diagnostics`, `/billing`, `/memory`, `/skills`. |
| **Python Deps** | Python `3.12.10` `importlib.util.find_spec` | **PARTIAL** | Present: `sqlite3`, `dotenv`, `openmemory`, `moviepy`, `PIL`, `playwright`, `edge_tts`.<br>**Missing:** **`psutil`**, **`faster_whisper`**. |
| **Node / Media Tools** | `node`, `npm`, `ffmpeg`, `playwright` | **PASS** | `Node v24.13.0`, global `playwright@1.65.0`, `ffmpeg 9.0.2`. (Note: PowerShell execution policy requires `cmd.exe /c npm`). |
| **DB Health** | `python execution/db_health.py` | **0 (PASS)** | Checks `execution/openmemory.db` (`731` memories, `0` orphans, `PRAGMA integrity_check = ok`). Does not check `Master_AG/openmemory.db` (`1444`) or `tokens.db` (`150`). |
| **Stats Engine** | `python execution/stats_engine.py --json` | **0 (OUTPUT DEGRADED)** | `{"registry": 88, "missions": 0, "efficiency": 98.4, "uptime": "12", "topSkills": [], "memoryNodes": 1444}` (`missions` 0 from missing file; `efficiency`/`uptime` hardcoded fallbacks). |
| **Diagnostics** | `python execution/run_diagnostics.py` | **0 (PASS)** | `acestep`, `moviepy`, `playwright`: `OK`; `runpod`, `ltx2`: `NOT_CONFIGURED` (expected without paid keys). |
| **Skill Lock Audit** | `python execution/skills_lock_verify.py` | **1 (FAIL)** | `11/12` OK; `animate` flagged `TAMPERED` (`.claude/skills/animate/SKILL.md` hash modified vs `skills-lock.json`). |

---

## 5. Recommended Phase Execution Order (Starting Phase 1)

1. **Phase 1 (Telemetry Foundation & Security Baseline First):**
   - Replace hardcoded `PYTHON_BIN` paths and `exec` string interpolations with a shared `execPython` helper (`execFile` + Python resolver) & path containment guardrails.
   - Install `psutil` (or document graceful native OS fallback without inventing metrics) + fix `token_tracker.py` (disable auto-seeding mock rows, add `execution_id`, `total_tokens`, `provider`, `usage_source` `reported|estimated|unavailable`).
   - Consolidate canonical data-source map (`Master_AG/openmemory.db`, `tokens.db`, unified mission/execution store) without losing historical rows, and stand up `/api/telemetry/{overview,tokens,executions,resources,quality,health}` with strict availability/error metadata.
2. **Phase 2 (Unified Execution & Mission History):**
   - Replace `executeSwarmCommand()` mock writer in `actions/chat.ts` and unify `dashboard/data/mission_logs.json` + `log_manager.py` into canonical execution records tracking lifecycle status + validation separation.
3. **Phase 3 (`/telemetry` Execution Intelligence + `/` Home Widgets):**
   - Rewire `/telemetry` KPIs, Recharts series, model/agent/skill analytics, and `/` CPU/RAM/StatCards/TokenWidget to genuine APIs with explicit zero/no-data/unavailable/loading/error UI states.
4. **Phase 4–6 (QA JSON Emission, Recovery/Improvement Log, Real Health Panel):**
   - Emit structured `review/report.json` & `review/textcheck.json` from `skills/animate/tools/{review,textcheck}.mjs` and ingest into `/api/telemetry/quality`.
5. **Phase 7–9 (`/billing` Honest Scope Cleanup & Full Unit/Integration/Playwright Suite):**
   - Fix existing ESLint & `next/font/google` build issues, remove simulated checkout/PII in `/billing`, and land unit, integration, integrity, and Playwright regression tests.
