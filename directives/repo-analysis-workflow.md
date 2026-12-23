# Repo Analysis & Git Skill Ingestion Workflow

**Trigger:** When a user links or pastes a GitHub/GitLab repository URL and requests analysis or skill integration.

## Phase 1: Deterministic Ingestion & Security Preflight

1. **Never clone directly into `skills/`.** Run the deterministic Layer-3 analyzer so the repo clones into `.tmp/git_imports/` and copies candidate skills into `.tmp/staging/git_imports/<staging_id>/`:
   ```bash
   python execution/import_git_skill.py "<URL>" --analyze
   ```
2. This single pass automatically extracts:
   - Manifest & dependency inventory (`README.md`, `package.json`, `requirements.txt`, `pyproject.toml`).
   - Native Windows compatibility assessment (`windows_compatible`, `portability_notes`).
   - Static security scan (`security_warnings` for shell pipes, destructive deletes, `eval`/`exec`, or hardcoded secrets).

## Phase 2: Multi-Root Overlap & Semantic Matching

Do NOT rely solely on `skills/skills.json`. Run overlap detection across **all 4 skill roots** (`skills/`, `.agent/skills/`, `.agents/skills/`, `~/.gemini/skills/`) **plus `openmemory.db`**:

```bash
python execution/skill_overlap.py --query "<purpose + description>" --name "<candidate>" --top 5 --json
```

Evaluate the returned `similarity`, `match_type`, and `net_new_sections`:

- **`SKIP` (`EXACT_MATCH` / >=85%):** Already covered in vault; avoid duplicate bloat.
- **`MERGE` (`NAME_COLLISION` / `HIGH_OVERLAP` >=50%):** Incremental enhancement to an existing workspace skill.
- **`IMPORT_NEW` (<50%):** Distinct capability not yet covered.

## Phase 3: Reporting & Human Approval Gate

Present a concise **5-Part Evaluation Brief** to the user (or save as `repo_analysis_<name>.md`, or review in `/skills` -> **Import External Skill**):

1. **What it is similar to:** Top overlapping skills across `skills/`, `.agent/skills/`, `.agents/skills/`, `~/.gemini/skills/`, and `openmemory.db`.
2. **Task it achieves:** Core capabilities, workflows, and deliverables of the repo/skill.
3. **New & important vs. already exists:** Explicit split between redundant domains vs. genuinely net-new techniques, scripts, or headings (plus host OS/AV or security flags).
4. **Different approaches moving forward:** `IMPORT_NEW` (full or selective), `MERGE` (net-new sections into existing skills), or `SKIP` (purge staging).
5. **Recommended approach:** Clear recommendation with a brief rationale explaining the logic behind it (weighing overlap, utility gain vs. workspace/memory bloat, and platform fit) plus a **Value Rating (`X/10`)** per option (`0–2/10` for duplicates/already integrated, `3–6/10` for selective merges/niche utility, `7–10/10` for high-impact net-new gaps).

Do NOT mutate `skills/` or merge code until the user explicitly chooses `IMPORT_NEW`, `MERGE`, or `SKIP`.

## Phase 4: Meticulous Merge & Lock Sync

1. **Apply from staging (no lazy overwrites):**
   - For **New Skill:**
     ```bash
     python execution/import_git_skill.py --apply --staging-id <id> --mode import_new
     ```
   - For **Deep Merge (extracts ONLY net-new headings/bullets into existing workspace skill and keeps non-colliding helpers):**
     ```bash
     python execution/import_git_skill.py --apply --staging-id <id> --mode merge --merge-target <existing-skill>
     ```
   - For **Cancel / Duplicate:**
     ```bash
     python execution/import_git_skill.py --apply --staging-id <id> --mode skip
     ```
2. **Post-Merge Sync:** Ensure `100/100` audit score via `execution/skill_audit.py`, SHA-256 baseline lock in `skills-lock.json`, vector re-embedding via `python execution/embed_local_skills.py`, and knowledge-graph refresh via `graphify update .`.
3. **Every-3-Skills Functional Diagnostic Gate:** After every ~3 added/upgraded skills, run functional smoke tests on newly added scripts (where executable) + `python execution/skills_lock_verify.py` + `python execution/db_health.py` + `python -m unittest discover -s execution -p "test_*.py"`.

