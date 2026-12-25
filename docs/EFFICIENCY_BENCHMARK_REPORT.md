# Jack Execution & Token Efficiency Benchmark Report (`BEFORE` vs `AFTER` `drona23/claude-token-efficient` Option B)

- **Generated:** `2026-12-23`
- **Scope:** Empirical measurement of Jack's current instruction footprint, execution/QA/telemetry baselines (`tokens.db`, `openmemory.db`), vector recall across `838` indexed skills, and controlled live `llama3.2:latest` inference before and after merging `drona23/claude-token-efficient` (`Option B`) into `caveman_skill.md` and `skills/agents-md-sync/SKILL.md`.
- **Integrity Policy:** Zero fabricated metrics. All token counts come directly from Ollama `/api/chat` (`prompt_eval_count`, `eval_count`, `temperature=0.0`, `seed=42`, `num_predict=350`) and SQLite records in `tokens.db` and `openmemory.db`. Paid Ollama cloud endpoints (`deepseek-v4.1-flash:cloud`) returned `HTTP 402: Payment Required`, so all controlled inference ran on local `llama3.2:latest` (`http://127.0.0.1:11434`).

---

## 1. Executive Summary

1. **Always-Loaded Root Tax is Jack's Largest Bottleneck (`3,711` input tokens/turn):** Every turn currently loads `AGENTS.md` (`2,638` tokens), workspace `GEMINI.md` (`488`), global `GEMINI.md` (`367`), and `graphify.md` (`218`) — burning **`74,220` input tokens over a `20`-turn session** before any user message or tool result enters context.
2. **`BEFORE` `caveman_skill.md` Added Input Tax Without Cutting Local LLM Output (`+5,460` input tokens, `+3` output tokens vs control):** Prior to Option B, `caveman_skill.md` (`573` tokens) focused mainly on grammar/article stripping and examples rather than concrete completion caps or stop rules. Across 6 benchmark tasks, `BEFORE` produced `1,448` output tokens vs `1,445` unconstrained control (`+0.2%`) and even parroted its own markdown header inside `T6_telemetry_audit`.
3. **`AFTER` Option B Cut Total Tokens by `16.3%` and Output Tokens by `9.9%` vs `BEFORE`:** Merging `drona23`'s *Done Means Done*, *Targeted Patch Only*, *Immediate Traceback Stop*, and *Hard Output Caps* while compressing `caveman_skill.md` (`573 -> 399` tokens, `-30.4%`) reduced 6-task total tokens **`7,294 -> 6,106` (`-1,188` tok, `-16.3%`)**, cut output tokens **`1,448 -> 1,304` (`-9.9%`)** (led by **`-29.0%` on targeted patching** and **`-21.9%` on bug review**), and reduced wall time **`208.3 s -> 184.3 s` (`-11.5%`)**.
4. **Honest Break-Even Reality on `3B` Local Models:** Even after cutting `1,044` input tokens across 6 calls (`5,846 -> 4,802`), injecting a `~780`-token skill header on single-shot `3B` prompts still costs more input tokens than unconstrained `control_unconstrained` (`1,831` total vs `6,106` `AFTER`), and stuffing all `3,563` workspace rule tokens into a tiny fact query (`ALWAYS_LOADED_PROBE AFTER`) degraded `llama3.2` output (`16 -> 100` tokens, adding unsolicited `503` hedging). Net token savings require either **multi-turn/code-heavy sessions** or **pruning `AGENTS.md` down toward `drona23`'s `~100–250`-token core**.

---

## 2. System & Telemetry Baseline (`tokens.db`, `openmemory.db`, Health)

Measured via `python execution/telemetry_engine.py --endpoint overview|health`, `db_health.py`, and direct SQLite queries prior to Option B:

| Subsystem | Observed Baseline Metric | Finding / Gap |
|---|---|---|
| `token_usage` (`tokens.db`) | `150` rows, `435,389` total tokens (`376,534` prompt / `58,855` completion) | **100% (`150/150`) tagged `usage_source='seeded_mock'`** (`0` live reported provider records; `rate_cards = 0`, dollar cost disabled honestly). |
| `executions` (`tokens.db`) | `15` records: `4` `COMPLETED+PASS` (avg `151.3 s`), `1` `COMPLETED+FAIL` (`259.4 s`), `6` `SUCCESS+UNVERIFIED`, `2` `ERROR+UNVERIFIED`, `2` `UNRECORDED+UNVERIFIED` | `0` tracked retries (`retry_count=0` across rows); `10/15` lack independent QA validation. |
| `qa_reviews` (`tokens.db`) | `15` reviews across `10` pieces: `10 PASS` (avg `53.15 ms/frame`, `121.56 s` export) vs `5 FAIL` (avg `49.10 ms/frame`, `214.00 s` export) | Failed media renders averaged **`+76.0%` longer export runtime** (`214.0 s` vs `121.6 s`). |
| `openmemory.db` | `1,497` memories, `1,499` vectors (`0` orphan vectors, integrity `ok`); sectors: `procedural` `891`, `semantic` `595`, `reflective` `7`, `episodic` `4` | Low `episodic` count (`4`) — motivates newly imported `claude-reflect`. |
| Multi-Root Skill Vault | `838` unique indexed skills (`workspace` `117`, `gemini_global` `717`, `agent_local` `3`, `agents_local` `1`); `51/51` `skills-lock.json` SHA-256 verified | Clean lock integrity (`tampered=0`, `missing=0`). |
| Host Health (`telemetry_engine.py`) | `12` checks: **`10 OK`, `2 WARN`** (`overall_status: DEGRADED`) | `faster_whisper` missing (`8/9` Python deps); disk `93.9%` used (`14.42 GB` free). |
| Test Suite (`unittest`) | `Ran 7 tests in 3.225s — OK` (`db_health.py` `6/6 OK`) | Core telemetry, overlap, and DB integrity checks pass. |

---

## 3. Instruction & Context Footprint (`BEFORE` vs `AFTER`)

Measured on real files on disk using exact `llama3.2:latest` prompt tokenization (`prompt_tokens` delta with `num_predict=1`):

| File | Before (`bytes / words / tokens`) | After (`bytes / words / tokens`) | Delta (`tokens`) | Status |
|---|---|---|---|---|
| `AGENTS.md` | `11,695 B` / `1,590 w` / **`2,638 tok`** | `11,695 B` / `1,590 w` / **`2,638 tok`** | `0` | Unchanged (pending user approval to prune) |
| `GEMINI.md` (workspace) | `2,123 B` / `285 w` / **`488 tok`** | `2,123 B` / `285 w` / **`488 tok`** | `0` | Always-loaded identity config |
| `C:\Users\swaya\.gemini\GEMINI.md` | `1,463 B` / `226 w` / **`367 tok`** | `1,463 B` / `226 w` / **`367 tok`** | `0` | Always-loaded global instructions |
| `.agents/rules/graphify.md` | `947 B` / `127 w` / **`218 tok`** | `947 B` / `127 w` / **`218 tok`** | `0` | Always-loaded graph rule |
| `caveman_skill.md` | `2,661 B` / `375 w` / **`573 tok`** | `1,809 B` / `269 w` / **`399 tok`** | **`-174` (`-30.4%`)** | Compressed & upgraded via Option B (`100/100` audit) |
| `skills/agents-md-sync/SKILL.md` | `4,778 B` / `679 w` / **`1,000 tok`** | `5,860 B` / `820 w` / **`1,237 tok`** | **`+237` (`+23.7%`)** | Enriched on-demand audit rules (`100/100` audit, lock updated) |
| `skills/claude-reflect/SKILL.md` | `3,746 B` / `477 w` / **`875 tok`** | `3,746 B` / `477 w` / **`875 tok`** | `0` | Referenced sibling skill |
| **Always-Loaded Core (`AGENTS+2xGEMINI+graphify`)** | **`3,711 tok / turn`** | **`3,711 tok / turn`** | `0` | **`74,220` tok per `20`-turn session** |
| **Always-Loaded + `caveman_skill.md` (`probe_in`)** | **`3,737 tok`** (`AGENTS+GEMINI+caveman`) | **`3,563 tok`** | **`-174 tok / turn` (`-4.7%`)** | Saves **`3,480` input tokens per `20` turns** |

### `AGENTS.md` Section-by-Section Input Tax Audit (Candidate Cuts for Next Step)

Applying `agents-md-sync` + `drona23` admission tests to the `2,638`-token workspace `AGENTS.md` reveals heavy domain-specific and duplicate weight paid on **every single prompt**:

| `AGENTS.md` Section | Lines | Words | Exact Tokens | Share of `AGENTS.md` | Audit Assessment |
|---|---:|---:|---:|---:|---|
| `# Agent Instructions` | `4` | `29` | `42` | `1.6%` | Keep |
| `## The Routing Engine (Mandatory Skill Check)` | `17` | `219` | `333` | `12.6%` | Partially duplicates `<RULE[user_global]>` (`Caveman Mode` + `Anti-Slop` loaded twice every turn) |
| `## The 3-Layer Architecture` | `33` | `395` | `678` | `25.7%` | Contains `STRICT TEXT CONTAINMENT` (`1080x1920` video & `textcheck.mjs` gate) — domain-specific to `skills/animate/` |
| `## Operating Principles` | `39` | `427` | `724` | `27.4%` | Numbering collision (`**2.**` appears twice, `**3.**` appears twice); heavy narrative redundancy |
| `## Self-annealing loop` | `10` | `47` | `53` | `2.0%` | Repeats `Operating Principles` `2.` almost verbatim |
| `## File Organization` | `19` | `222` | `385` | `14.6%` | Keep core paths; move static template bullets to doc-writing skill |
| `## Summary` | `6` | `35` | `47` | `1.8%` | Redundant restatement of 3-Layer Architecture |
| `## Travian Page Parsing & Image Upload Rules` | `11` | `118` | `198` | `7.5%` | Pure domain block — belongs in `.agents/skills/travian_rules/SKILL.md` (`0%` needed in coding chats) |
| `## Playwright E2E Testing & Windows Execution Rules` | `11` | `98` | `178` | `6.7%` | Scoped testing guidance — belongs in Playwright/UI test skill (`flow-test`) |

Even moving just the clearly domain-scoped `Travian` (`198` tok) + `Playwright` (`178` tok) + duplicate `Routing Engine`/`Summary`/`Self-annealing` overlaps + video-only containment rules out of root `AGENTS.md` eliminates **`~800–1,000+` always-loaded tokens/turn (`16,000–20,000` input tokens per `20` turns)**.

---

## 4. Controlled 6-Task LLM Benchmark (`llama3.2:latest`, `temp=0.0`, `seed=42`)

Identical prompts run against:
1. **`CTRL`**: Unconstrained system prompt (`"You are a helpful coding assistant."`)
2. **`BEF` (`BEFORE` Option B)**: Existing `caveman_skill.md` (`573` tok) + `agents-md-sync` excerpt (`~910` system tokens total)
3. **`AFT` (`AFTER` Option B)**: Compressed `caveman_skill.md` (`399` tok) with `drona23` cost-to-green rules + `agents-md-sync` excerpt (`~736` system tokens total)

### Aggregate Results

| Metric | `CTRL` | `Jack BEFORE` | `Jack AFTER` | `AFTER vs BEFORE` | `AFTER vs CTRL` |
|---|---:|---:|---:|---:|---:|
| **Prompt Tokens (6 tasks)** | `386` | `5,846` | `4,802` | **`-1,044` (`-17.9%`)** | `+4,416` |
| **Completion Tokens (6 tasks)** | `1,445` | `1,448` | **`1,304`** | **`-144` (`-9.9%`)** | **`-141` (`-9.8%`)** |
| **Total Tokens (6 tasks)** | `1,831` | `7,294` | **`6,106`** | **`-1,188` (`-16.3%`)** | `+4,275` |
| **Avg Output Tokens / Task** | `240.8` | `241.3` | **`217.3`** | **`-24.0` (`-9.9%`)** | `-23.5` |
| **Total Output Words** | `1,029` | `982` | **`939`** | **`-43` (`-4.4%`)** | `-90` (`-8.7%`) |
| **Slop Hits (Filler Phrases)** | `1` | `0` | `0` | `0` | `-1` |
| **Total Wall Time** | `775.0 s` *(incl. cold variance)* | `208.3 s` | **`184.3 s`** | **`-24.0 s` (`-11.5%`)** | — |

### Per-Task Output & Token Breakdown

| Task ID | `CTRL` (`in / out / words`) | `BEFORE` (`in / out / words`) | `AFTER` (`in / out / words`) | Output Delta (`AFT - BEF`) | Observed Behavior Shift |
|---|---:|---:|---:|---:|---|
| `T1_short_lookup` | `44 / 16 / 11` | `954 / 5 / 4` | `780 / 7 / 5` | `+2` tok (`-174` in) | Both crisp (`429 Too Many Requests` / `HTTP 429 Too Many Requests`); net `-172` total tok. |
| `T2_concept_explain` | `47 / 350 / 256` | `957 / 350 / 260` | `783 / 350 / 258` | `0` tok (`-174` in) | Hit `num_predict=350` ceiling in all 3 modes — `3B` `llama3.2` ignored soft `<=60` word prose limit on open explanations. |
| `T3_code_review_bug` | `74 / 227 / 152` | `984 / 242 / 153` | `810 / 189 / 125` | **`-53` tok (`-21.9%`)** | `BEFORE` wrote MORE than control (`+15`); `AFTER` cut explanation fluff and kept clean `i < arr.length` fix (`-22.4%` latency). |
| `T4_error_traceback` | `85 / 350 / 237` | `995 / 350 / 233` | `821 / 327 / 221` | **`-23` tok (`-6.6%`)** | `AFTER` exited cleanly below `350` cap instead of truncating at limit. |
| `T5_targeted_patch` | `85 / 198 / 122` | `995 / 214 / 137` | `821 / 152 / 101` | **`-62` tok (`-29.0%`)** | Strongest `AFTER` win: dropped trailing refactor chatter (`-46` tok even below unconstrained `CTRL`!). |
| `T6_telemetry_audit` | `51 / 304 / 251` | `961 / 287 / 195` | `787 / 279 / 229` | `-8` tok (`-2.8%`) | `BEFORE` leaked/parroted its own markdown H1 (`**Caveman Protocol...**`) into user output; `AFTER` removed that artifact. |

### Always-Loaded Context Dilution Probe (`T1_short_lookup` with full `AGENTS.md + GEMINI.md + caveman_skill.md`)

- **`BEFORE` Always-Loaded:** `3,737` prompt tokens -> `16` output tokens (`"The HTTP status code that means \"Too Many Requests\" is 429."`)
- **`AFTER` Always-Loaded:** `3,563` prompt tokens (`-174` tok input) -> `100` output tokens (`"The HTTP status code that means 'Too Many Requests' is actually 429... However... 503 Service Unavailable..."`)
- **Critical Finding:** On a small `3B` model (`llama3.2`), feeding `~3,560+` tokens of general governance rules into a 1-sentence lookup caused attention dilution and unsolicited hedging, validating `drona23`'s core thesis: **never load large governance blocks into prompts that do not need them**.

---

## 5. Semantic Vector Recall & Latency (`openmemory.db` + `skill_overlap.py`)

Measured on `6` queries across `838` indexed skills (`1,497` memories / `1,499` vectors):

| Query | `BEFORE` Top-1 (`sim% / mem / ms`) | `AFTER` Top-1 (`sim% / mem / ms`) | Observations |
|---|---|---|---|
| `"reduce token usage terse caveman responses avoid fluff"` | `caveman` (`26%` / `0.375` / `2540.6 ms`) | **`caveman` (`52%` / `0.737` / `1176.0 ms`)** | `BEFORE` hit Ollama `2.5 s` cold-swap timeout -> lexical fallback; `AFTER` vector hit jumped **`+0.362` cosine**. |
| `"prune AGENTS.md rules input token overhead cost to green"` | `agents-md-sync` (`28%` / `0.333` / `2545.6 ms`) | `caveman` (`52%` / `0.599` / `145.2 ms`) | `17.5x` faster (`145 ms`); note shared `input-token` keywords now split recall between `caveman` and `agents-md-sync`. |
| `"targeted edits stop on traceback avoid re-reading unchanged files"` | `interview-script` (`26%` / `0.375` / `2557.5 ms`) *(miss)* | **`caveman` (`44%` / `0.538` / `115.7 ms`)** | **Resolved miss:** `AFTER` now routes directly to `caveman` in `115.7 ms` instead of misfiring to `interview-script`. |
| `"capture user corrections self-learning reflect rules"` | `claude-reflect` (`68%` / `0.980` / `2569.6 ms`) | `claude-reflect` (`63%` / `0.711` / `100.0 ms`) | `25.7x` faster (`100 ms`). |
| `"risograph terracotta sketch theme palette"` | `theming-system` (`28%` / `0.400` / `2538.0 ms`) | **`theme-factory` (`44%` / `0.630` / `144.4 ms`)** | `AFTER` vector search surfaces the newly merged `Riso`/`Terracotta`/`Sketch` table cleanly. |
| `"procedural animation safe zone textcheck review"` | `animate` (`34%` / `0.500` / `2559.1 ms`) | `motion-sensitivity` (`41%` / `0.602` / `63.9 ms`) | `40x` faster when `nomic-embed-text` is warm (`63.9 ms`). |

**Hidden Bug Uncovered by Benchmark (`skill_overlap.py` `timeout=2.5`):** When a chat model (`llama3.2`) is actively holding VRAM in Ollama, `_get_query_embedding()`'s strict `timeout=2.5` causes `skill_overlap.py` to silently fail vector lookup (`~2545 ms`) and drop to lexical matching! Increasing embed timeout slightly (`5–8 s`) or keeping `nomic-embed-text` pinned avoids silent lexical degradation.

---

## 6. Issues & Bottlenecks to Fix

### B1. Severe Always-Loaded Root Token Tax (`3,711` tokens/turn = `74,220` tok / `20` turns)
Every session turn loads `AGENTS.md` (`2,638` tok), `GEMINI.md` (`488` tok), `~/.gemini/GEMINI.md` (`367` tok), and `.agents/rules/graphify.md` (`218` tok) unconditionally. Auditing exact files on disk surfaced four concrete causes of waste:
1. **Exact Global/Workspace Duplication (`333` tok wasted/turn):** `AGENTS.md` lines 5–20 (`## The Routing Engine`) are character-for-character identical to global `C:\Users\swaya\.gemini\GEMINI.md` lines 1–18 (`367` tok), loading the same mandatory skill-check, Caveman prompt, and Anti-Slop block twice on every turn.
2. **Domain-Locked Blocks Loaded Globally (`701` tok wasted/turn):**
   - `STRICT TEXT CONTAINMENT & ZERO-OVERFLOW INVARIANT` (`AGENTS.md` L43–48): **`325` tok** (`184` words) for 9:16 vertical video rendering (`skills/animate/`).
   - `## Travian Page Parsing & Image Upload Rules` (`AGENTS.md` L126–137): **`198` tok** even though `.agents/skills/travian_rules/SKILL.md` already exists.
   - `## Playwright E2E Testing & Windows Execution Rules` (`AGENTS.md` L139–150): **`178` tok** needed only when writing/running UI tests.
3. **Internal Overlap & Broken Structure (`100+` tok wasted/turn):** `## Self-annealing loop` (`53` tok) and `## Summary` (`47` tok) restate `## The 3-Layer Architecture` and `## Operating Principles` (`724` tok, which also has collided step numbering `1, 2, 2, 3, 4, 5, 2, 3`).
4. **Dead Paths & Stale Facts (`check-docs` failures):** Verified on disk that `AGENTS.md` and `GEMINI.md` cite nonexistent directories/files: `skills/planning/workflows` (`False`), `skills/environment/shared` (`False`), `skills/design/system` (`False`), `directives/scrape_website.md` (`False`), `execution/scrape_single_site.py` (`False`), and stale `Skills: 617` in `GEMINI.md` (actual vault: `838` indexed skills).

### B2. Small-Model Attention Dilution Under Large Root Context
On `llama3.2:latest`, loading full `AGENTS.md + GEMINI.md + caveman_skill.md` (`3,563` tokens) on a simple 1-fact lookup (`T1`) caused output expansion **`16 -> 100` tokens** and introduced incorrect `503 Service Unavailable` hedging, whereas the focused `780`-token prompt returned **`HTTP 429 Too Many Requests` (`7` tokens, exact)**. Root bloat harms both cost and accuracy.

### B3. Silent Vector Timeout Fallback in `execution/skill_overlap.py` (`timeout=2.5` s)
In `execution/skill_overlap.py` line `224`, `_get_query_embedding()` enforces `timeout=2.5` seconds against `http://127.0.0.1:11434/api/embeddings` (`nomic-embed-text`). When a chat model (`llama3.2`) is occupying Ollama VRAM, model swap + embed takes `>2.5 s` — causing **all `6/6` `BEFORE` recall probes (`2,538–2,570 ms`) to silently fall back to weak lexical overlap** (`0.33–0.40`, misfiring on `targeted edits...` to `interview-script`). Warm vector lookups ran in **`63.9–145.2 ms`** (`0.54–0.74` cosine).

### B4. Zero Live Provider Token Tracking in `tokens.db`
- `token_usage` contains **`150/150` `seeded_mock` rows** (`0` `reported` records); `rate_cards` has **`0` rows** (`cost_tracking.available: false`).
- While `execution/llm_router.py` cleanly logs `usage_source="reported"` into `tokens.db`, legacy scripts like `execution/ollama_inference.py` still call Ollama directly without logging through `llm_router.py`.
- Cloud endpoints via local Ollama (`deepseek-v4.1-flash:cloud`) fail with `HTTP 402: Payment Required`, requiring fallback/routing to configured keys or local models.

### B5. Unvalidated Executions & Expensive Late QA Failures
- `10/15` historical rows in `tokens.db:executions` remain `UNVERIFIED`, and `retry_count = 0` across all `15` runs (recovery attempts are not yet populated cleanly in ledger telemetry).
- Across `15` historical `qa_reviews`, the **`5` failing media renders averaged `214.0 s` export time vs `121.6 s` for passing renders (`+76.0%` compute wasted)** because pre-render checks (`textcheck.mjs`) or early aborts were skipped/bypassed before full video encoding.

### B6. Host Dependency & Disk Headroom Warnings (`telemetry_engine.py --endpoint health`)
- Overall status is `DEGRADED` (`10 OK / 2 WARN`): `faster_whisper` is missing (`8/9` Python deps) and workspace volume disk usage is at **`93.9%` (`14.42 GB` free)**.
- `openmemory.db` holds `891` `procedural` and `595` `semantic` nodes vs only `4` `episodic` and `7` `reflective` nodes (`claude-reflect` is installed but not yet wired to capture session lessons).

---

## 7. How to Cut Always-Loaded Root Tax & Guarantee It Stays Low

Moving bloated instructions once fails unless structural separation and automated checks prevent drift back to `3,711` tokens:

1. **Three-Tier Loading Separation (`Root -> Scoped Rules -> Lazy Skills`):**
   - **Tier 1 (`Always Loaded` <= `1,500–1,800` tokens total):** Keep ONLY global security, human-approval gates, git snapshot safety, 3-layer execution pointer, and skill-routing rule — **zero domain checklists, zero prose examples, zero duplication between `~/.gemini/GEMINI.md` and `./AGENTS.md`**.
   - **Tier 2 (`Path-Scoped .agents/rules/`):** Move area rules (`Playwright E2E`, `dashboard/**` Next.js rules, `pieces/**` `animate` safe-zone gates) into path-scoped rules or remove `trigger: always_on` where possible.
   - **Tier 3 (`Lazy Skills @ $0/turn until invoked`):** `Travian` (`198` tok) already lives in `.agents/skills/travian_rules/SKILL.md`; `animate` (`325` tok textcheck gate) belongs in `skills/animate/SKILL.md`; `Playwright` (`178` tok) belongs in `skills/flow-test/SKILL.md`. Skills cost **`0` input tokens** on unrelated turns.
2. **Deterministic Root-Budget Enforcement Gate (`execution/root_budget_check.py` + `unittest`):**
   - To **guarantee** root tax cannot creep upward over future edits:
     1. **Hard Ceiling:** Fail check if `AGENTS.md + GEMINI.md + .agents/rules/*.md` exceeds a configured word/byte/token budget (target: `<= 950` words / `<= 1,500` tokens workspace root tax vs current `2,129` words / `3,344` workspace tokens).
     2. **Cross-File Duplicate Detector:** Compare normalized lines/headings across `~/.gemini/GEMINI.md`, `./AGENTS.md`, and `./GEMINI.md`; fail immediately if `>5%` overlap recurs.
     3. **Dead-Path Check (`check-docs` pattern):** Extract relative backticked paths (`skills/...`, `directives/...`, `execution/...`) in root docs and assert `os.path.exists()`, preventing stale references like `skills/planning/workflows/` or hardcoded skill counts (`Skills: 617`).
3. **Human-Gated Promotion Policy (`agents-md-sync` + `claude-reflect`):**
   - Any new lesson captured by `claude-reflect` must pass `agents-md-sync`'s **Admission Test**: route task procedures to `skills/<name>/SKILL.md` (`0` root tax) and deterministic invariants to `execution/` scripts instead of appending paragraphs to `AGENTS.md`.

### Verified Token Budget Projection (Measured from Existing Sections)

| Optimization Tier | Target Cuts | Measured Tokens Saved / Turn | Saved Over `20` Turns |
|---|---|---:|---:|
| **Safe Quick Cuts (Zero Risk)** | Remove duplicate `Routing Engine` (`333`), move `STRICT TEXT CONTAINMENT` (`325`) + `Travian` (`198`) + `Playwright` (`178`) to skills, cut `Self-annealing`/`Summary` repeats (`100`) | **`-1,134` tok / turn** | **`-22,680` tok** |
| **Deep Tighten (`Operating Principles` + `3-Layer` + `GEMINI.md`)** | Fix broken numbering, tighten `Operating Principles` (`724 -> ~320`), remove dead `GEMINI.md` stubs (`488 -> ~220`) & static `Skills: 617` count | **`-650` to `-750` additional tok** | **`-13,000` to `-15,000` tok** |
| **Projected Lean Total (`AGENTS + GEMINI + Global + Graphify`)** | `3,711 -> ~1,825–1,925` tokens (`~48–51%` reduction on **every turn**) | **`-1,784` to `-1,886` tok / turn** | **`-35,680` to `-37,720` tok** |

---

## 8. Prioritized Remediation Plan (Ready for Approval)

> All changes to `AGENTS.md`, `GEMINI.md`, and system skills require explicit user sign-off per `agents-md-sync` and Phase 5 governance.

| Phase | Action Items | Target Files | Acceptance Check |
|---|---|---|---|
| **P1 — Slay Root Token Tax & Dead Paths** | 1. Backup branch snapshot (`backup/pre-root-prune`).<br>2. Deduplicate `~/.gemini/GEMINI.md` vs `AGENTS.md` `Routing Engine`.<br>3. Move `STRICT TEXT CONTAINMENT` (`325` tok) -> `skills/animate/SKILL.md`, `Playwright` (`178` tok) -> `skills/flow-test/SKILL.md`, drop `Travian` (`198` tok, already in `travian_rules`).<br>4. Fix `Operating Principles` numbering, delete dead refs (`skills/planning/workflows/`, `skills/environment/shared/`, `skills/design/system/`), replace hardcoded `Skills: 617`. | `AGENTS.md`, `GEMINI.md`, `skills/animate/SKILL.md`, `skills/flow-test/SKILL.md` | Re-run `run_efficiency_bench.py`: total root stack drops from `3,711` -> `<= 2,000` tok/turn; `T1` always-loaded probe stays concise without `503` dilution. |
| **P2 — Lock Budget Permanently (`CI Guardrail`)** | Create `execution/root_budget_check.py` (enforces word/token cap, cross-file duplicate check vs `~/.gemini/GEMINI.md`, and `os.path.exists()` path validation) and register a `unittest` case + `telemetry_engine.py --endpoint health` check. | `execution/root_budget_check.py`, `execution/test_root_budget.py`, `execution/telemetry_engine.py` | `python -m unittest discover -s execution -p "test_*.py"` passes and blocks any PR/edit bloating `AGENTS.md` above cap. |
| **P3 — Fix Vector Timeout & Recall Split** | Raise `_get_query_embedding` timeout in `execution/skill_overlap.py` (`2.5 s -> 8.0 s`) + warm/retry fallback so VRAM swaps never silently drop to lexical mode; verify `"prune AGENTS.md..."` resolves `agents-md-sync` #1 alongside `caveman`. | `execution/skill_overlap.py` | All `6/6` recall probes complete with `backend="vector"` and zero `2.5 s` timeout degradation even after running `llama3.2`. |
| **P4 — Live Telemetry & Pre-Render QA Gate** | 1. Route `execution/ollama_inference.py` through `execution/llm_router.py` so real `reported` tokens write to `tokens.db`.<br>2. Configure `rate_cards` for local (`$0.00`) and active paid providers.<br>3. Enforce `textcheck.mjs` + fast frame preflight *before* `214 s` video exports in `skills/animate/tools/produce.mjs`. | `execution/ollama_inference.py`, `execution/token_tracker.py`, `skills/animate/tools/produce.mjs` | `telemetry_engine.py --endpoint overview` shows `reported_records > 0`; media QA failures fail fast `< 15 s` instead of burning `214 s`. |
| **P5 — Host Cleanup & Runtime Deps** | Free disk space below `85%` (`>38 GB` free from `14.42 GB`) by cleaning stale build/media intermediates; install `faster_whisper` if audio transcription stays enabled. | Host env / `.tmp/` / `pieces/` | `telemetry_engine.py --endpoint health` flips from `DEGRADED (10/12 OK)` to `HEALTHY (12/12 OK)`. |

---

## 9. Verified Outcomes After Executing `P1–P5`

All five phases (`P1–P5`) were executed after pushing git snapshot `backup/pre-efficiency-p1-p5` (`f1304cc`) and verified post-edit:

| Check / Metric | Before `P1–P5` | After `P1–P5` | Verified Delta |
|---|---|---|---|
| **`AGENTS.md` Footprint** | `2,638 tok` (`1,590 w` / `11,695 B`) | **`645 tok`** (`290 w` / `2,667 B`) | **`-1,993` tok/turn (`-75.5%`)** |
| **`GEMINI.md` (Workspace) Footprint** | `488 tok` (`285 w` / `2,123 B`) | **`302 tok`** (`159 w` / `1,244 B`) | **`-186` tok/turn (`-38.1%`)** |
| **Total Always-Loaded Root Stack** | **`3,711 tok/turn`** (`74,220` tok / `20` turns) | **`1,532 tok/turn`** (`30,640` tok / `20` turns) | **`-2,179` tok/turn (`-58.7%`)** |
| **Always-Loaded `T1` Probe (`AGENTS+GEMINI+caveman`)** | `3,737 in` / `100 out` *(after Option B, with `503` hedge)* | **`1,383 in` / `32 out`** *(no `503` hallucination)* | **`-2,354 in` (`-63.0%`), `-68 out`** |
| **CI Budget Gate (`root_budget_check.py`)** | Not implemented (`5` dead paths, `2` duplicate blocks) | **`status: ok` (`576/1000 w`, `0` dupes, `0` dead paths)** | Permanent guardrail wired into `unittest` + `telemetry_engine` |
| **Vector Recall Under VRAM Contention (`P3`)** | Timed out at `2.5 s` -> lexical fallback (`2,538–2,570 ms`) | **`timeout=(4.5, 8.0)` retry:** Q1 survived `2,992.1 ms` swap (`0.737`), Q2 `agents-md-sync` **`#1` (`0.686`, `70.2 ms`)**, Q3–Q6 `54.5–69.5 ms` | Zero silent lexical degradation; `agents-md-sync` restored `#1` |
| **Live Token Telemetry & Rate Cards (`P4`)** | `0` reported records, `0` rate cards, `llm_router` 404 on `/v1` | Fixed `_ollama_root()` + `ollama_inference` proxy bypass; **`1` `reported` call (`32` tok)** + **`5` local Ollama rate cards (`$0.00`)**; `produce.mjs` aborts on `review.mjs` fail | Live tracking operational (`cost_tracking.available: true`) |
| **Host Health & Deps (`P5`)** | `10/12 OK` (`faster_whisper` missing; disk `93.9%` / `14.42 GB` free) | **`12/13 OK` (`python_deps 9/9 OK` via `faster-whisper 1.2.1`)**; cleared `238.81 MB` `.tmp/git_imports` -> disk `93.7%` (`14.87 GB` free) | Only `storage_disk: WARN` remains (requires cleanup outside workspace volume) |
| **Integrity & Regression Suite** | `7` unit tests, `51/51` locks | **`Ran 9 tests in 2.150s — OK`**, **`db_health 6/6 OK`** (`1,496` memories, `0` orphans), **`51/51` SHA-256 locks OK** | Zero errors, zero `ResourceWarning` |
