---
name: claude-reflect
description: Self-learning reflection protocol (adapted from BayramAnnakov/claude-reflect) that captures mid-session user corrections and promotes approved, scoped rules into Jack's AGENTS.md, skills, directives, or openmemory.db. Use when corrected by the user or deciding where to persist recurring lessons.
---

# Reflect & Correction Capture Protocol

Two-stage human-gated workflow for turning mid-session user corrections into durable rules without silent instruction bloat or unapproved mutations.

## How It Works

1. **Stage 1 — Capture (Mid-Session):** Watch for high-confidence correction signals during work and either record candidate lessons in `.tmp/learnings-queue.json` / episodic memory (`python execution/vector_memory.py store "<lesson>" --sector episodic`) or surface them at task completion.
2. **Stage 2 — Human Review Gate (Before Mutation):** Never silently alter global/project rules (`AGENTS.md`, `GEMINI.md`, `directives/`, shared skills) on self-analysis alone. Present the candidate rule, evidence, and narrowest target file for explicit approval (or recommend `/learn`), then run `agents-md-sync` admission checks before editing.

## Correction Detection Patterns

High-confidence signals to capture immediately:
- **Tool/approach rejection:** User aborts an action and specifies why or provides a counter-pattern
- **Direct override:** `"no, use X"`, `"don't use Y"`, `"use X not Y"`, `"X instead of Y"`
- **Clarification / course-correct:** `"actually..."`, `"I meant..."`, `"always..."`, `"never..."`
- **Explicit persistence cue:** `"remember:"`, `"remember this"`, or recurring user correction across turns

## When to Surface Pending Learnings

Prompt for review or `/learn` when:
- A feature, bugfix, or multi-step workflow finishes cleanly after corrections occurred
- Context is nearing compaction and `.tmp/learnings-queue.json` holds unreviewed items
- A repeating pattern across sessions warrants extracting a new skill or tightening an existing `SKILL.md`

## Learning Destinations (Jack + Claude Code Mapping)

| Scope / Confidence | Jack / Antigravity Target | Claude Code Equivalent |
|---|---|---|
| Global cross-project rule | `C:\Users\swaya\.gemini\GEMINI.md` | `~/.claude/CLAUDE.md` |
| Project-wide invariant | `./AGENTS.md` or `./GEMINI.md` | `./CLAUDE.md` |
| Machine-local / untracked | `./.tmp/learnings-queue.json` (gitignored) | `./CLAUDE.local.md` |
| Path- or mode-scoped rule | `./.agents/rules/*.md` or `directives/*.md` | `./.claude/rules/*.md` |
| Skill / workflow fix | `./skills/<name>/SKILL.md` (with lock + embed sync) | `commands/*.md` |
| Exploratory / episodic fact | `openmemory.db` via `execution/vector_memory.py` | `~/.claude/projects/*/memory/*.md` |

Use `agents-md-sync`'s **Admission Test** before promoting any correction: prefer a targeted `SKILL.md` or deterministic code check over polluting root `AGENTS.md`.

## Legacy Claude Code Commands (If Running Claude Code Hooks)

| Command | Purpose |
|---|---|
| `/reflect` | Review and apply queued learnings interactively |
| `/reflect --dry-run` / `/view-queue` | Preview or inspect pending queue without mutating |
| `/reflect --scan-history` | Scan past Claude Code sessions for missed corrections |
| `/reflect-skills` | Surface recurring patterns as candidate skills |
| `/skip-reflect` | Discard queued learnings |

## Verification Gate

- Every rule promoted from this workflow includes explicit user approval before modifying `AGENTS.md`, `directives/`, or `skills/`.
- Whenever `skills/*/SKILL.md` changes, resync its companion alias, approve hash in `skills-lock.json`, and run `python execution/embed_local_skills.py`.
