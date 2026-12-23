---
name: repo-analyzer
description: >
  Standardized repository analysis workflow to evaluate GitHub/GitLab repositories, check Windows feasibility and security risks, detect overlaps against all workspace skill roots and openmemory.db, and guide non-destructive staging or deep merges.
---

# Repository Analysis & Overlap Evaluation Skill

Use this skill when the user requests a "repository analysis report", "analyze repo", "feasibility check on repo", or wants to evaluate/import a GitHub repository into Jack's skill vault cleanly without duplicating existing skills.

## 1. Output Format Contract

Every repository analysis must include a concise **5-Part Evaluation Brief** covering:
- **What is it similar to:** Existing local skills matched across all roots + `openmemory.db`.
- **Task achieved:** What workflow or capability the repo unlocks.
- **New & important vs. already exists:** Net-new value separated from overlapping coverage, noting Windows/security risks.
- **Different approaches moving forward:** Option paths (`SKIP` / selective `IMPORT_NEW` / `MERGE` net-new).
- **Recommended approach:** Best single path plus a brief explanation of the logic behind that recommendation (utility vs. bloat, overlap, and maintainability), and a **Value Rating (`X/10`)** on each option (`0–2/10` if complete duplicate/already integrated, `3–6/10` for selective merge/niche gaps, `7–10/10` for high-impact net-new capability).

Full structured report template:

```markdown
# Repository Analysis: [Repo Name]

## 1. What it does & What it is similar to
[Summary of purpose, task achieved, and matching local skills across all roots + openmemory.db.]

## 2. Compatibility, Dependencies & Security
- **OS/Hardware:** [Compatible OS, architectures, GPU/runtime requirements]
- **Dependencies:** [Detected Python/Node/system packages from requirements.txt / package.json / pyproject.toml]
- **Windows Feasibility:** [Native Windows CMD/PowerShell support vs Linux/Docker-only blockers]
- **Security Scan:** [Findings from static security pattern scan or 0 warnings confirmed]

## 3. New & Important vs. Already Exists
- **Already Covered:** [Existing workspace/global skills and overlapping coverage]
- **New & Important:** [Net-new headings, checklists, or domains not yet in vault]

## 4. Moving Forward & Recommendation
- **Options:** [Selective import vs. Deep Merge vs. Skip/Purge]
- **Recommended Approach:** [Chosen path and concrete next command]
```

### Detailed Extension (for large repos)
When asked for a detailed architecture breakdown, append:
- **Architecture & Data Flow:** Entry points, module relationships, and runtime flow.
- **Implementation Roadmap:** Setup/validation -> `execution/` script integration -> automated testing.
- **Risks & Limitations:** Licensing, rate limits, platform assumptions, and maintenance burden.

## 2. Execution SOP (Deterministic Pipeline)

- **Step 1: Stage & Preflight (`--analyze`)**: Run `python execution/import_git_skill.py "<URL>" --analyze` to clone into `.tmp/git_imports/`, inspect dependencies, run the static security scan, and copy candidate skills into `.tmp/staging/git_imports/<staging_id>/` without modifying `skills/`.
- **Step 2: Overlap Sweep Across All Roots + Vector Memory**: Run `python execution/skill_overlap.py --query "<summary>" --name "<candidate>" --top 5 --json` to score overlaps against every indexed local root and `openmemory.db` instead of relying only on `skills/skills.json`.
- **Step 3: Review Net-New Concepts & Approval Gate**: Present findings (including `SKIP | MERGE | IMPORT_NEW` recommendation and net-new headings) to the user before mutating production files.
- **Step 4: Apply Safely From Staging**: After approval, execute `python execution/import_git_skill.py --apply --staging-id <id> --mode <import_new|merge|skip> [--merge-target <name>]` so merges weave only net-new sections cleanly.
- **Step 5: Lock, Embed & Graph Sync**: Confirm 100/100 skill audit compliance, update `skills-lock.json` SHA-256 baseline, run `python execution/embed_local_skills.py`, and run `graphify update .` when code files changed.
