# Agent Instructions

3-layer architecture: **Directives (`directives/`)** define goals/edge cases -> **Orchestration (Agent)** routes, validates, and updates directives -> **Execution (`execution/`)** runs deterministic Python scripts. Example: read `directives/repo-analysis-workflow.md`, invoke `execution/import_git_skill.py`.

**(Global skill routing, Caveman Prompt, and Anti-Slop rules live in `C:\Users\swaya\.gemini\GEMINI.md` and are not repeated here.)**

## Core Execution & Validation Gates

1. **Snapshot Before Action**: Before major refactors, mass file ops, or architectural changes, create a Git backup branch (e.g. `backup/pre-feature-name`), commit, and push stable state.
2. **Execution Paradigm Gate**: Before major implementations (>100 LOC, new projects, heavy refactors), ask USER for **Cursor Method** (autonomous self-annealing, max 2 retries; default) vs **Cline Method** (step-by-step approval).
3. **Check `execution/` First**: Reuse existing scripts before writing new ones. On script failure, inspect traceback, fix/test (check user before paid API calls), and ask user before overwriting `directives/`.
4. **Semantic Toolkit Retrieval**: Before complex feature builds or fixes, run `python execution/find_skills.py "<task>"` and read matching `skills/` / global skills.
5. **Layered Implementation**: For complex features, follow [layered-implementation.md](file:///C:/Users/swaya/.gemini/skills/meta/agent/behavioral-modes/sub-skills/layered-implementation.md) in 3 passes (Logic -> UI Skeleton -> Aesthetic Polish) using presets from `C:\Users\swaya\.gemini\skills\design\system`.
6. **STRICT VALIDATION GATE**: Never declare code/artifacts complete without running native verification (`npm run build`, `npm run lint`, or unit tests) with zero errors.
   - Domain gates live in skills: `skills/media-and-video/animate/SKILL.md` (`textcheck.mjs` & 9:16 bounds), `skills/engineering-and-security/flow-test/SKILL.md` (Playwright Windows/locator rules), `.agents/skills/travian_rules/SKILL.md` (Travian parsing).

## Workspace Structure & Slash Commands

- `directives/` — Markdown SOPs (preserve unless user asks to edit).
- `execution/` — Deterministic Python tools; `.env`, `credentials.json`, `token.json` stay gitignored.
- `skills/` — Modular capabilities (`SKILL.md` / `*_skill.md`); templates in `C:\Users\swaya\.gemini\skills\meta\templates\` (`prd-guide.md`, `runbooks-guide.md`, `incident-response-guide.md`, `system-architecture-guide.md`).
- `.tmp/` — Regenerable intermediates only; deliverables live in repo/cloud outputs.
- Commands starting with `/` map to active workflow docs in `directives/` or installed Antigravity skills.
