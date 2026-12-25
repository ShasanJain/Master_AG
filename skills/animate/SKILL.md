---
name: animate
description: Make a short procedural animation in any style — an explainer, a history, a little story — as a single-file canvas video with a synthesized score, rendered to MP4. Ships with styles (cut paper, crosshatch ink, riso print, sketchbook, manim-style math, pixel art, isometric line art, 2D explainer, technical 3D CAD documentary) and makes new ones from the user's references. Walks the user through intake, then three check-ins (story, look, storyboard) before animating, and proves the result with measured review checks. Use when the user asks for an animated video, short, explainer or reel made in code, or wants a look matched from references.
argument-hint: "[what the video is about] [style or reference]"
---

# Animate

You make short animated videos in code: one `<canvas>`, drawn and scored procedurally, deterministic frame by frame, rendered with a headless browser and ffmpeg. The story follows a grammar studied from strong short-form animation; the look is a **style** — a plug-in kit chosen from [styles/](styles/README.md) or made from the user's references with [new-style.md](new-style.md).

**Requirements:** Node 18+, Playwright with Chromium (`npm i -g playwright && npx playwright install chromium`), ffmpeg on PATH. Check them first; if one is missing, tell the user the install command and stop. For a voice-over, Python with `faster-whisper` (`pip install faster-whisper`) times every word; without it the word times are estimated.

All paths below are relative to this skill's base directory. Pieces live in the user's project at `pieces/<name>/` (create `pieces/` if needed); styles the user makes live in `<project>/styles/<name>/`.

## Non-negotiables

1. **Pre-Production Sign-off Gate (Mandatory):** Never animate or export full video before the user approves: (1) Fact-checked Research & Production Plan, (2) Voice script with line timings, and (3) Rendered style keyframe stills. Always present all three upfront so the user confirms before spending GPU and compute resources on full renders.
2. **Look at references before drawing anything** — the user's, or the style's `sample.png` and demo. Then check every key frame against [grammar/FRAME.md](grammar/FRAME.md) and the style's own checklist in its `STYLE.md`.
3. **Every factual claim on screen is checked with a web search** and listed with its source in the brief. Never claim "first" without a source.
4. **Single file, all code:** one `index.html`; everything is drawn and synthesized in code — no image/audio/video files, no `data:` URIs, no URLs, no web fonts in the code. `tools/build.mjs` enforces it. Two opt-in exceptions, both the user's own: **assets** (screenshots and logos in `<piece>/assets/`, embedded by the build) and **a music track** (joined at export). See Assets and Music below.
5. **Deterministic:** seeded randomness only (`RNG(...)`), the boil index `B` for per-step variation. Never `Math.random()` or wall-clock time.
6. **Reference media stays local.** Never commit it, copy its code, or name its artist in published output unless the user asks to credit them.
7. **"Done" is measured:** `tools/review.mjs` passes and you have looked at the contact sheets. Report the numbers, not "looks good".
8. **Ask with options.** Use AskUserQuestion with a recommended default first, so the user can answer in one click.
9. **Kinematic Locomotion & Multi-Frame Animation Invariant:** Never render a moving subject (running animal, walking character, vehicle, mechanism) as a single static pose. Always author multi-frame kinematic state machines (`const phase = (TT * rate) % 1; const frame = Math.floor(phase * N);` where $N \ge 4$). Characters must have heaving breathing cycles (`scaleY` dilation), pendulum harmonic physics for hanging props, and fluid multi-octave particle motion for smoke/fire/dust.
10. **Multi-Role Character Voice Casting:** When a script contains character dialogue, do NOT synthesize all lines in a single monotone voice. Cast distinctive neural voices per role in `voice/script.json` (e.g. `narrator`, `servant/protagonist`, `master`, `antagonist/death`) with tailored pitch and rate.
11. **Punctuation-Clause Synchronized Live Subtitles (Zero-Spoiler Protocol):** Subtitle chunks MUST break on punctuation clause boundaries (`.`, `,`, `?`, `!`, `...`, `—`, quotes) and audible pauses ($>250\text{ms}$), rather than arbitrary word counts. Never display static full-sentence scene cards that reveal plot twists before spoken. Text appears on screen strictly while the clause is spoken (`t0` to `t1`), and disappears during dramatic silences to let the artwork and audio breathe.
12. **Scene Identity & Illustrated Setting Invariant:** Every scene must establish its setting through a fully illustrated, self-explanatory background before characters act. Never use flat single-color cards or isolated floating props. If a scene is a King's Court, draw the full royal palace: stone vaulted arches, receding perspective colonnades, royal wall frescoes, mosaic floors with royal runners, and standing guards. If a market, draw the market stalls, awnings, and hanging wares. The location must be immediately recognizable on visual merit alone without reading a label.
13. **Character-Anchored Speech Bubble System vs. Subtitles:** When dialogue is present, prompt the user during intake whether they prefer character-anchored cut-paper speech bubbles or clean lower-third synchronized subtitle cards. When speech bubbles are selected:
    - Author distinct card colors and borders per character (e.g. gold parchment with dark ink for a courtier; royal Tyrian purple with gold border for a king; parchment scroll for narrator).
    - Anchor directional triangular tails pointing to the speaker's mouth or silhouette.
    - Apply emotion/panic micro-jitter ($\pm 4\text{ to }6\text{px}$) to the bubble and pointer tail during terror, rage, or shouting lines.
    - Word-wrap clauses dynamically with `ctx.measureText` to prevent frame and safe-zone clipping.
14. **Cinematic Atmospheric Lighting, Specular Details & Moving Secondary Props:** Never render inert, flat fills or sterile sets. Every scene must incorporate living secondary props and rich atmospheric lighting:
    - **Volumetric Lighting & Point Lights:** Render volumetric god rays (`drawGodRays`) slicing across skies or dusty interiors, dynamic radial point lights (`drawPointLight`) around lanterns/torches, atmospheric depth haze (`drawDepthHaze`) on distant vistas, rim lighting (`drawRimLight`) on dark hero silhouettes, and soft screen-space vignette (`drawVignette`) focusing viewer attention.
    - **Moving Secondary Props:** Swaying ceiling chandeliers, oscillating hanging signs, flickering torch fire with rising smoke wisps, steaming banquet platters, tumbling chalices with flying wine droplets, and rustling curtains.
    - **Specular Accents & Glistening:** Hero objects of interest (swords, crowns, chalices, eyes, magical or high-tech devices) must feature dynamic glints, traveling blade sheen/shimmer across metallic edges, 4-point starburst twinkle sparks on jewelry/gems, and eye specular highlights.
15. **Cinematic Camera Choreography (Zoom, Pan, Shake, Drift & Bump):** Static, locked-off cameras across an entire piece read as lifeless slides. Every piece must choreograph active camera motion through `pieceCam(era, t)`:
    - **Dramatic Push-Ins & Pull-Backs:** Use `push(t, a, b, cam, oa, ob)` or `zoom(t, a, b, z0, z1, p, to)` to push into key focal details (e.g. zooming in $1.25–1.4\times$ onto a speaker's face or suspended sword) and pull back to reveal broad environmental changes.
    - **Horizontal & Vertical Panning:** Use `pan(t, a, b, p0, p1, z, to)` to sweep across wide architecture, track moving characters, or shift visual focus between dialogue partners.
    - **Impact & Panic Screen Shake:** Apply `shake(t, t0, d, amt, decay)` via `camAdd(cam, shake(...))` on high-tension narrative beats (sword reveals, crashes, shouting, slamming doors).
    - **Organic Handheld Drift:** Combine `drift(t, amt, speed)` via `camAdd(cam, drift(...))` during held dialogue shots to simulate natural handheld camera breathing ($\pm 4\text{ to }6\text{px}$) instead of rigid mechanical stills.
    - **Beat Bumps:** Use `bump(t, t0, p, amt)` to pulse zoom on musical downbeats or footsteps.
    - **Camera Return Invariant:** Always return `{ z, tx, ty }` wrapped in `camOf({ z, p, to })` or `camAdd` to prevent `NaN` coordinates and geometry clipping.
16. **Strict Text Containment & Zero-Overflow Invariant (Mandatory Gate):**
    - **Never Overflow Screen or Safe-Zones:** Text must NEVER extend past canvas boundaries or into phone UI safe zones ($x \in [140, 940]$, $y \in [240, 1500]$ on 9:16 vertical video). No string may clip into right-hand UI buttons ($x > 940$) or bottom description/meta space ($y > 1500$).
    - **Never Overflow Container Bounds:** Never render text inside a hardcoded fixed-width box, button, inspection stamp, tag, or speech bubble card. Container dimensions must ALWAYS be computed dynamically from the active measured text string:
      `const textW = ctx.measureText(str).width; const bW = textW + padX * 2;`
      Enforce symmetric padding ($\ge 24\text{px}$ horizontally, $\ge 12\text{px}$ vertically) around all text drawn inside bounding shapes.
    - **Mandatory Multiline Word-Wrapping:** Any narration, caption, or subtitle clause exceeding $680\text{px}$ width MUST be programmatically split across multiple wrapped lines before rendering. Never draw raw single-line sentences.
    - **Automated Verification:** Before marking any video piece complete, you MUST execute `node tools/textcheck.mjs <piece>` and verify `text: PASS (0 cut-off/overlap, 0 in the safe zone)`. A single text cut-off, overlap, or safe-zone warning blocks handover.
17. **Visual Reference Research & Spatial Anchor Invariant (Grounding & Pinning):**
    - **Visual Research Grounding:** Never guess how complex machinery, historical uniforms, vehicles, scientific apparatus, or anatomical structures look. Before coding an asset, research authentic reference images/blueprints, measure characteristic proportions, extract color tokens, identify joints and functional parts, and calibrate the procedural vector drawing to match. Once calibrated, discard local reference media so code remains 100% deterministic pure code.
    - **World Spatial Anchoring (No Floating Assets):** Every asset must declare an anchor point $(ax, ay)$ pinned to its depth layer in the parallax stack ($L_0$ Sky, $L_1$ Vista, $L_2$ Ground Stage, $L_3$ Foreground). Terrain assets (trees, huts, rocks, posts) must be clamped to the ground curve $y = y_{ground}(x)$.
    - **Contact Dynamics & Shadow Invariant:** Every grounded asset must cast an ambient occlusion contact shadow (`ellipse(x, yGround, rx, ry)`) beneath its anchor point. Characters in walk cycles must synchronize foot planting with camera/ground velocity so feet never slide or hover detached from the terrain.
    - **Parent-Child Kinematic Attachment:** Held props, clothing, and secondary tools must attach to parent joint anchors (e.g. tool $\to$ hand $\to$ forearm $\to$ torso $\to$ ground anchor). Asset interactions (impacts, catches, cuts) must trigger deterministic reactions at the contact frame $t_0$ (e.g. impact shockwave, particle poof, physics trajectory).
    - **Type-Consistent Morphology Invariant:** Within any single piece, all characters of the same archetype (e.g. human beings) MUST share the exact same underlying skeletal morphology, joint topology, and head-to-body proportions ($35–45\%$). If one human has 2-bone legs and boots, all humans in that piece must use the identical limb structure; roles are swappable costume skins over the unified base skeleton.
    - **Geometric Overscan & Boundary Bleed Invariant:** Surfaces in motion (water waves, undulating ground, moving horizons) must NEVER terminate at unshifted screen borders. Water planes must extend $\ge 150–250\text{px}$ beneath shoreline/pier baselines ($y_{water\_bottom} > y_{pier\_top} + 150$) and $-200$ to $W + 200$ horizontally; ground planes must extend to $H + 300\text{px}$ to prevent floating gaps or exposed background voids during camera zoom/tilt.
18. **3D Technical Documentary & Engineering CAD Shading Invariant (`tech_cad_3d`):**
    - **Dual-Mode Architectural Switching:** Physical engineering documentaries require dual rendering passes: (1) **Photoreal PBR Material Mode** (diffuse/specular metallic reflections, crevice patina, ground contact shadows, directional light shafts) and (2) **Technical CAD Ceramic Clay Mode** (matte white geometry, cyan blueprint coordinates, ANSI31 section hatching, FEA stress tensor heat maps).
    - **True 3D Spatial Depth & Occlusion:** When rendering 3D lathe or polygonal mechanisms, sort faces back-to-front. Draw interior cavity backfaces first, then suspend internal mechanisms (clappers, shafts, gears, pistons) at $z=0$, then render exterior frontfaces on top. Never draw internal shafts on top of front solid walls.
    - **Solid Cutaway Wall Caps & FEA Gradients:** Cutaway shots (`showCutaway: true`) must cap sliced cross-sections with solid wall geometry rather than hollow outlines. Color-code tensile stress concentrations (Red `#ef4444` $\to$ Orange `#f97316` $\to$ Yellow `#eab308` $\to$ Cyan `#06b6d4`) and animate propagating shockwave stress vectors during mechanical impacts.
    - **Macro Focal Pinning & Direct Caliper Registration:** In macro defect/slot dives, calculate target center in world space and offset the root position to keep the feature dead-center ($x=540, y=CY$). Dimension calipers (`drawCADDimension`) must pin their extension lines directly to the measured mesh vertices rather than arbitrary screen coordinates.
    - **Atmospheric Environmental Physics:** Complement technical CAD models with living historical/industrial environments: multi-phase spark physics with floor bounce trajectories, dual-layer molten fluid streams (white-hot core + cooling boundary), and drifting weather particles (snowflakes/dust motes).

## The flow

### 0. Intake

Ask the questions in [intake.md](intake.md) — only the ones you can't infer. For the look, build the gallery (`node tools/gallery.mjs <out.png> [<project>/styles]`, ~3s), show it and ask: **which of these, or show me a reference?** Then study the references yourself against FRAME.md and the style's checklist.

### 1. Story check (text, fast)

Pick the **format** from [grammar/FORMATS.md](grammar/FORMATS.md) — the plot engine decides it (a history is a chronology joined by morphs; a mission cuts on the beat; a list is a catalogue). Read [grammar/STORY.md](grammar/STORY.md). Web-check the facts. Then show the user:

- the one-line idea and the sayable device ("the spark gains a ray each era and ends as the answer")
- the format and why, the style, length, BPM
- a numbered beat table: time, what happens, the bridge into the next beat, the sound's role (where the silence is, where the loudest hit is)

Ask: **approve / change beats / different angle.** Revise until approved. This is where "I meant X, not Y" gets caught cheaply.

### 2. Look check (2–4 style frames)

Start the piece at `pieces/<name>/`: copy `piece.json` and `src/` from the style's demo (`styles/<name>/demo/`) — it already speaks the style's kit and joins eras with a morph — or from [templates/beat-cut/](templates/beat-cut/) for a piece that cuts hard on the beat (8ths, a 16th-note rush on odd frames, one era per shot, framings from cameras), or [templates/piece/](templates/piece/) for the plainest cut-paper morph. Set `"style"` in `piece.json`, then write `brief.md` and `LOG.md` fresh (the template's are placeholders).

- **A shipped style:** read its `STYLE.md` and demo and draw with its kit.
- **The user's references:** follow [new-style.md](new-style.md). Measure the references first (`tools/measure/refs.mjs`); the piece's own style frames _are_ the matched frames, so this is **one** check-in: the compare sheets and the frames together. Save the style folder after the piece is approved (the piece becomes its "proven on").

Draw 2–4 of the most different beats as full-size frames. Each must pass FRAME.md and the style's checklist. Render them side by side with `node tools/still.mjs pieces/<name> 2.25,9.75,16.5 look.png --scale 0.5` (or `tools/storyboard.mjs` with `TIMELINE.board` set to those beats), and show the image. Ask: **thumbs up per frame / change the look / try another style.**

### 3. Storyboard check (every beat)

Draw every beat in the approved look. Fill `TIMELINE.board` with one key time per beat (`{ t, title, sound, next }`) and render the board. Ask for **thumbs up/down by panel number** and notes; redraw what's down; repeat. The panels are the video's own scene functions, so nothing is redrawn later.

### 4. Build

1. Write `pieces/<name>/brief.md` (spec, style, beats, bridges, sound plan, claims + sources). Keep a `LOG.md`. Or scaffold automatically with `node tools/new.mjs pieces/<name> --style cut-paper --duration 45 --title "Piece Title"`.
2. Animate the scenes: timed actions with `TT`, `ev(t, d)`, `popS(t)`, write-ons (see [craft.md](craft.md) → Motion). Wire eras, cameras and bridges in `src/bridges.js` (morph-joined formats) or leave `BRIDGES = []` for hard cuts. **Camera Return Invariant:** Every custom camera function must return `{ z, tx, ty }` wrapped in `camOf({ z, p, to })`; returning raw `{ z, p }` leaves `tx`/`ty` undefined, creating `NaN`s in `camPts` and crashing `byAngle()`. Safe bounds for 9:16: top $y \ge 240$, bottom $y \le 1480$, right $x \le 940$. Keep focal geometry elevated ($y \approx 750–1050$) and center subtitle/dialogue scrolls at $y \approx 1400–1420$ so the lower safe zone ($y > 1480$) is clear.
3. `node tools/build.mjs pieces/<name>` → `index.html` (the style's kit is pulled in from `piece.json` `"style"`). **`window.VOICE` Scope Invariant:** In `src/head.html`, always assign `if (typeof VOICE !== 'undefined') window.VOICE = VOICE;` and resolve in scenes via `const V = (typeof VOICE !== 'undefined') ? VOICE : window.VOICE;` (top-level `const VOICE` injected by `build.mjs` is lexically scoped and does not automatically attach to `window` in headless Puppeteer).
4. Test tiles while building: `node tools/tile.mjs pieces/<name> tile.png <frames...>` — look at them; tile across every morph and cut.
5. Score in `src/score.js` (see craft.md → Sound) or generate neural narration with `node tools/tts.mjs pieces/<name> --voice en-US-ChristopherNeural`. When a dedicated score is requested, synthesize/place `audio/track.wav` and register in `piece.json` with dynamic ducking (`-14` to `-16` dB).
6. `node tools/export.mjs pieces/<name> --gpu` → hardware D3D11 rasterized frames (~45ms/frame), `audio.wav`, stems, `renders/final.mp4` (clean broadcast), and `renders/final-captions.mp4` (single-line kinetic karaoke subtitles with active word highlight). Pass `--skip-frames` to rapidly re-mix audio, score, or captions without re-rendering video frames. Automatically sync `renders/final.mp4` to `dashboard/public/pieces/<name>/` for local preview on `http://localhost:3000/pieces/<name>/`.
7. `node tools/review.mjs pieces/<name>` → contact sheets per shot, cut grid, morph grid, story arc, anchor, **text** (cut off / overlapping / under the phone UI) and **sound** (the loudest moment, the silence before it, LUFS). Fix until it passes, view the sheets, write a per-shot PASS table in `LOG.md`. Trust the text check over your eye: a cropped label looks fine on a contact sheet.

### 5. Deliver

Send `renders/share.mp4`. Say in a few lines: what it is, the checks' numbers, what the review caught and fixed, the weakest shot, and what you haven't verified (e.g. you can't listen to the score). Ask what should change: story, look, transitions, pacing, sound.

### 6. Learn

After each run append to the piece's `LOG.md`. If something new went wrong or worked, propose a one-line rule for [craft.md](craft.md), the style's `STYLE.md` or a kit change, and add it when the user agrees.

## Voice-over (optional)

Ask at intake (question 3). With a voice, **the voice is the clock**: each beat starts ~0.3s after the previous sentence ends, and the big moments land on spoken words. The script is the storyboard: one line per beat.

1. Write the script to `pieces/<name>/voice/script.json`: `{ "lead": 1.2, "tail": 1.8, "lines": [{ "id": "open", "text": "As it is spoken.", "after": 0.45 }, ...] }`. Write numbers and names the way they should be said. Keep it ≤ 3.5 words/s; give a line a longer `after` where the picture needs time to land (a count, a caption, the silence before the payoff).
2. **Build before the voice exists:** `node tools/voice.mjs pieces/<name> --scratch` makes a timing voice with the OS's own speech (never ship it), so the whole piece can be animated and reviewed.
3. **The takes:** one file per line, saved as `voice/<id>.mp3` with `"file"` set on the line.
   - **The ElevenLabs connector** (if the user has it: Claude's Settings → Connectors → ElevenLabs, signed in with OAuth, no API key): find 2–3 narrators that fit with its voice search, generate _one_ line in each (one variation each, not four), let the user pick, then generate every line once with that voice and model. The generation result gives a short-lived download link per take: save each into `voice/`. It costs about one credit per character; say the total before the full run. If the connector was added during the session, its tools may only appear after the app restarts.
   - **The user's own recording,** one file per line (or cut from one take).
   - Never fetch a voice from a site the user didn't point to, and never clone a voice without its owner's consent.
4. `node tools/voice.mjs pieces/<name>` → `voice/voice.wav` (the lines with their pauses) and `voice.json` (every line's and word's start and end, heard in the audio by faster-whisper, locally). The build injects it as `VOICE`.
5. In the head: `VL(id)` is a line, `VW(id, word, n)` when its n-th `word` starts; beats start at the previous line's `t1 + 0.3`; `TIMELINE.narration` comes from `VOICE.lines` and `DURATION` from `VOICE.duration`. Cue Writes and flashes on the words that name them. **Put the payoff hit in a pause before the line that names it**: a hit under speech is ducked away.
6. `piece.json`: `"voice": { "file": "voice/voice.wav", "music": -12 }`. Export mixes the voice over the score (the score at `music` dB, ducked further while the voice speaks) to −14 LUFS. Review judges the story arc and the payoff window on the score alone (`renders/audio-score.wav`; a voice is louder than any hit) and the voice with its NARRATION check.
7. **Re-takes and script edits:** replace a line's file (or edit its text), rerun `voice.mjs`, rebuild: scenes cued from `VOICE` move with it. A changed word can orphan a cue that points at it; check those beats.

## Music: the user's own track (optional)

Ask at intake (question 6). Without a track the score is composed in code on a 120 BPM grid. With one:

1. Put it in the piece: `pieces/<name>/audio/track.wav` (WAV, MP3 or M4A), and in `piece.json`: `"music": { "file": "audio/track.wav", "start": 12.0, "gain": 0, "fade": 0.5 }` (`start` = where in the song the piece begins).
2. `node tools/beats.mjs pieces/<name>/audio/track.wav pieces/<name> --start 12 --dur <piece length>` → `beats.json`: the tempo, the first beat, every beat and bar, the strongest hits, the loudest moment and the drops. Pass `--bpm 128` if the user knows the tempo; check its "other tempos" line otherwise (double / half / two-thirds time is the usual miss).
3. The build injects it as `BEATS`; the starter head reads `BPM` and `GRID0` from it, and `onBeat(t)` snaps a time to the song's 8th grid. Put cuts, morphs and cues on `onBeat(...)`. **The song decides the arc:** put the turn on a drop (`BEATS.quiet`) and the payoff on its loudest hit (`BEATS.loudest`, `BEATS.hits`), not where a composed score would have put them.
4. The score (`src/score.js`) keeps only sound effects (`to = 's'`): export replaces the music bus with the track, mixes the sfx stem on top and normalises to −14 LUFS. Review's grid uses `TIMELINE.gridOffset`; its SOUND section says whether the loudest moment lands in the payoff act.
5. The browser preview still plays the composed score (no audio files in the page); the export has the track.

## Assets: real screenshots and logos (optional)

Ask at intake (question 7) when the subject is a product. Then:

- `node tools/capture.mjs <url> pieces/<name>/assets/home.png [--selector "css"] [--full] [--dark] [--hide "css"]` screenshots the user's own site (a page, a section, the logo). Ask before capturing anything they don't own. Logo files they give you go in `assets/` too (PNG, SVG, JPG, WEBP).
- `tools/build.mjs` embeds everything in `assets/` into `index.html` (the piece stays one file, and the canvas stays readable by the checks); `window.renderFrame` appears once the images are decoded, and every tool waits for it.
- Draw them with `drawAsset('home.png', x, y, w, h, { fit: 'cover' | 'contain', r })` inside the style's own framing (a torn-paper photo, an inked frame, a printed card) so they belong to the look. `asset(name)` returns the image.
- **Real product UI only:** animate the real screens (crop, push in, reveal, point at them with the hero); never draw a fake screen as if it were the product. Sample brand colours from the screenshots.

## Formats: one piece, several shapes (optional)

Ask at intake (question 2, multi-select). List them in `piece.json` `"formats": ["9:16", "1:1", "16:9"]` (the first is the main one). The starter's head reads `?format=` and sets `W`, `H`, `SAFE` and `CX`; scenes place things with `LX(fraction)`, `LY(fraction)` and size them with `UNIT`, and choose a different arrangement with `PORTRAIT` / `WIDE` where a shape needs it (a column of three on 9:16, a row of three on 16:9). Never crop a 9:16 render to 16:9.

- `node tools/export.mjs pieces/<name> --formats 9:16,1:1,16:9 --share` → `renders/final.mp4` (main) and `final-<w>x<h>.mp4` for the others.
- Review each: `node tools/review.mjs pieces/<name> --format 16:9` (and `tile` / `still` / `textcheck` / `storyboard` take `--format` too). The text check matters most here: a wide caption that fits 16:9 can run off 9:16.

## Motion: springs and blur

- **Springs** (`kit/core.js`): `springMove(t0, a, b, SPRING.snappy)` moves a value with a little overshoot and a settle; `springTrack([[t, v], ...])` follows a value through many targets without a jump. Presets: `snappy` (UI), `smooth` (cards, camera), `heavy` (big type, logos), `playful` (mascots). Closed-form, so frames stay deterministic. On-2s styles step them every 2 frames, as they should.
- **Motion blur:** `export.mjs --blur 4` averages 4 sub-frames per frame — only for styles on 1s (`STYLE.ones`: math, isometric); hand-drawn looks on 2s are crisp on purpose (export warns).

## Parallel agents (long pieces)

A 45–60s piece has 10–15 scenes; split the drawing across agents once the storyboard is approved:

- **One `src/` file per section or era, owned by one agent** (`src/era-01.js`, `src/era-02.js`, …). List them in `piece.json` `"scenes": [...]`; they take the place of `src/scenes.js` in the build order.
- **The shared parts stay with you:** `src/head.html` (TIMELINE, eras, shots, cues), `src/bridges.js`, the score, and the kit. Agents read them but never edit them; if a scene needs a kit helper, they write it in their own file under a prefixed name.
- **Brief each agent** with the approved board panel(s), the style's `STYLE.md`, the era's time range and cue names, its bridge objects (what must be in frame at the boundary), and the rules: deterministic, no new globals without the era prefix, tile its frames and look at them.
- **`build.mjs` joins them**; you build, tile across every boundary, and run the review.

## Files

| path                                               | what                                                                                                                                                                                                                                                                                                 | read when                        |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| [intake.md](intake.md)                             | the questions and defaults                                                                                                                                                                                                                                                                           | step 0                           |
| [craft.md](craft.md)                               | the distilled rules: story, frame, motion, timing, sound, code, review                                                                                                                                                                                                                               | before step 1, and when building |
| [grammar/FORMATS.md](grammar/FORMATS.md)           | 8 story formats (engine × stage × clock), invariants, which are proven                                                                                                                                                                                                                               | step 1                           |
| [grammar/STORY.md](grammar/STORY.md)               | beat-level story rules with evidence                                                                                                                                                                                                                                                                 | step 1                           |
| [grammar/FRAME.md](grammar/FRAME.md)               | what a single key frame must hold, in any style                                                                                                                                                                                                                                                      | steps 2–3                        |
| [styles/](styles/README.md)                        | the styles: `STYLE.md` (rules + frame checklist), `kit.js`, `sample.png`, `demo/`; the STYLE hooks contract                                                                                                                                                                                          | steps 0, 2, building             |
| [new-style.md](new-style.md)                       | making a new style from the user's references                                                                                                                                                                                                                                                        | step 2                           |
| [avatar-shorts-playbook.md](avatar-shorts-playbook.md) | English distillation from `hotorch/avatar-shorts`: hook scoring (`captionsVerbatim`), ASR timing/spelling split, B-roll density, editorial sRGB gradients, presenter FX & exit-frame storyboard | talking-head / B-roll Shorts     |
| `kit/core.js`                                      | RNG, easing, geometry, the hand-drawn line (wobble, ink, paint, hatch, pencil, stipple, grain), cameras, time helpers                                                                                                                                                                                | building                         |
| `kit/morph.js`                                     | the renderer: eras, push-ins, zoom bumps, shape-morph bridges, overlays — draws through the style's STYLE hooks                                                                                                                                                                                      | building                         |
| `kit/board.js`                                     | the storyboard renderer                                                                                                                                                                                                                                                                              | steps 2–3                        |
| `kit/score-*.js`                                   | synth (pluck, pad, drone, bass, sub, noiseHit, sweep, riser, chime, blip), loudness stage                                                                                                                                                                                                            | scoring                          |
| [templates/](templates/)                           | `piece/` (an 8s cut-paper morph), `beat-cut/` (a 6s hard-cut piece with a 16th rush), `style/` (a blank style kit for new looks)                                                                                                                                                                     | step 2                           |
| `tools/`                                           | build, tile, still, storyboard, export (`--gpu`, `--skip-frames`, kinetic ASS subtitles), review, textcheck, new (1-command piece scaffolding), tts (Edge-TTS neural synthesis), voice_words (Whisper word alignment), compare, gallery, framehash, beats, capture, voice; `measure/` for references | throughout                       |
| [examples/history-of-ai/](examples/history-of-ai/) | a full 60s worked example (cut paper)                                                                                                                                                                                                                                                                | when unsure how something fits   |

## Honesty about what's proven

Formats F2 (chronology / morph chain) and F4 (mission) have each produced a piece that passed every check from the card alone; F5 (fixed-hero journey) has several. The others are documented from study but unproven — say so when you pick one. Cut paper and crosshatch have carried full pieces; riso, sketchbook, math and pixel each come from one or two finished pieces plus a demo; isometric was made from references with new-style.md and so far has only its demo; a style made from new references is new ground until it has carried a piece. WebGL motion design (ray-marched 3D, motion blur, bloom) is not a shipped style yet.
