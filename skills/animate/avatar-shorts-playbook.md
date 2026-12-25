# Avatar & Talking-Head Shorts Playbook

Translated and distilled into English from `hotorch/avatar-shorts` for procedural B-roll, caption alignment, hook ordering, and pre-render review inside `skills/animate/`.

> **Scope note:** These are pure creative/editorial rules usable directly in Jack's `animate` pipeline. `hotorch/avatar-shorts`'s external Remotion/Python runner scripts (`npm run fx`, `npm run edit`, `style/policy.json`) are not installed inside `skills/`.

---

## 1. Whisper Timing vs. Text Correction (`transcribe-ko` Pattern)

- **Trust ASR for timestamps, never for spelling:** Keep Whisper word-level timestamps (`t0`, `t1`), run an LLM/human pass to fix proper nouns, technical terms, and typos in the transcript, then re-align corrected tokens back onto the original timestamps before subtitle rendering.

## 2. Non-Destructive Hook-First Reordering (`viral-edit` Pattern)

- **`captionsVerbatim` invariant:** Never rewrite, summarize, or invent spoken lines — only trim dead silence and reorder existing segments cleanly.
- **Hook Scoring Rubric (`<= 3 s`, 1–2 subtitle chunks):**
  - `+2` Concrete outcome, twist, or negation (`"never opened once"`, `"in 3 days"`, `"wrong"`)
  - `+2` Standalone comprehension without prior context (`-2` if starting with dangling `"this"`, `"so"`)
  - `+1` Curiosity gap / open question
  - `+1` Specific spoken number
  - `-3` Greetings, self-intros, or meta preambles (`"today I'll show you..."`)
- **Minimum gate:** Only move a candidate hook to position 1 if its score is `>= 3`; if no line clears `3` or the opening line already hooks, keep original order and avoid duplicate lines. Place CTAs strictly at the end.

## 3. B-Roll Density & Timing Calibration (`broll-plan` Pattern)

| Density | Cadence | Best Spoken Lines to Illustrate | Keep Subject / Camera on Face |
|---|---|---|---|
| `low` | `2–4 / min` | Core claims, spoken numbers, lists | Opening `1 s` hook, opinions, emotions, questions, CTAs |
| `medium` | `4–7 / min` | Comparisons (`A vs B`), step sequences, tool demos | Transitions & breathing gaps (`>= 1.5 s` face return between inserts) |
| `high` | Most clauses | Heavy explainer/diagram sequences | Hook, emotional turn, final conclusion |

- **Timing rules:** Target `3–8 s` per insert (`>= 1.2 s` hard floor). Cue visual entry (`in`) `~0.1 s` before the clause's first word and reveal the primary visual element within `0.4 s` (never leave blank frames). Anchor internal animations directly to word `start` times.

## 4. Editorial Motion Design Rules (Translated from `design-rules.md`)

- **Subtle backdrop:** Solid base with low-contrast dotted grid (editorial/dark) or cross-grid (academic) + subtle paper grain. At most `2` slow, low-contrast translucent diagonal streaks behind all foreground elements.
- **Gradient surface discipline:** Use a clean 3-stop triad (dark top -> mid accent -> light bottom edge) interpolated in sRGB (`avoid oklab/oklch` muddy blurs here). Keep inner surface stationary (no shimmer/bloom); place white text strictly on the dark upper zone; max `1` gradient panel per scene.
- **Composition & color budget:** `1` clear focal hero + at most `2` secondary elements per shot (never repeat identical hero visuals back-to-back). **80% neutral / 20% single accent color** per video. Keep top/bottom vertical margin `>= 120 px` and side margin `>= 60 px` clear.

## 5. Six Presenter Overlay FX (`presenter-fx.md`, Subject-Cutout Videos Only)

Apply an overlay FX **only** when the speaker utters the exact matching trigger (`<= 1x` each per video, `source` file required for numbers, never fake data):

| FX | Spoken Trigger | Min Dur | Visual Spec |
|---|---|---|---|
| `freeze` | Naming / introducing a person | `2.0 s` | Flash at peak gesture -> `1.3 s` still sticker outline + name tag while audio keeps playing |
| `text-behind` | Naming a tool/product once (`1` word) | `1.5 s` | Large display word layered behind cutout hair (`>= 70%` unoccluded legibility) |
| `shoulder` | Comparing `A vs B` or handoff | `2.5 s` | Presenter scaled to `>= 0.74x–0.8x` with `2` side shoulder cards |
| `grade-wipe` | Visual / quality / color improvement | `1.5 s` | Vertical wipe from ungraded BEFORE -> graded AFTER |
| `tier` | Ranking `3+` items (`S` to `D`) | `3.0 s` | Stacked tier board (`D -> S` progressive reveal) |
| `glass-chart` | Logged numeric rise/drop (`source` JSON) | `2.0 s` | Translucent card over chest synced to spoken total |

## 6. Pre-Render Exit-Frame Storyboard & `Policy` vs `Taste` Split

- **Exit-moment storyboard:** Capture `1` still per scene *right before exit* (all elements populated) in one quick `~30 s` contact sheet before running full multi-minute video export; reject consecutive visually identical shots immediately.
- **Separate `policy` from `taste`:** Lock non-negotiable legibility, contrast (`>= 4.5:1`), safe zones, and data provenance (`policy`) away from swappable user aesthetic defaults (`taste`).
