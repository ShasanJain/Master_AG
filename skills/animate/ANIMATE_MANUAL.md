# 🎬 `animate`: Procedural Canvas Animation & Algorithmic Scoring Engine

The `animate` skill enables autonomous procedural video generation entirely from code. It produces broadcast-ready explainer animations, visual essays, and technical narratives rendered to deterministic, single-file HTML5 `<canvas>` containers and exported to MP4 via headless Playwright and ffmpeg.

---

## 🛑 Pre-Production Sign-off Gate (Mandatory)

To prevent compute waste and unintended renders, never animate or export a full video before presenting:
1. **Fact-checked Research & Production Plan**: Formats, core claims, sources, and transition structure.
2. **Voice Script**: Line-by-line script with target durations and speech rate ($2.5 - 3.2\text{ words/sec}$).
3. **Rendered Keyframe Stills**: 2–4 full-resolution style keyframe stills showing the exact visual look on canvas.

Full video rendering proceeds **only after** user confirmation of the plan, script, and stills.

---

## 🏃 Multi-Frame Kinematic Locomotion Standards

Never animate living subjects or mechanical vehicles as static sliding graphics with simple translation:
1. **Kinematic Locomotion Cycles ($N \ge 4$)**:
   - Animals (horses, dogs, beasts) and humans must be animated through cyclic kinematic phase state machines:
     $$\text{frame} = \lfloor ((t \times \text{strideRate}) \bmod 1.0) \times N \rfloor$$
   - A horse gallop cycle must represent all 4 true anatomical phases: *Contact/Impact*, *Drive/Push-off*, *Full Airborne Suspension*, and *Landing Reach*.
2. **Dynamic Gait Absorption & Waves**:
   - Riders and vehicles must absorb movement rhythmically ($\Delta y = \sin(\text{phase} \times 2\pi) \times A$).
   - Cloth, cloaks, and hair must propagate multi-point wave physics ($\Delta y = \sin(k \cdot x + \omega t) \times A$).
3. **Organic Micro-Physics**:
   - Resting figures must breathe with ribcage scale dilation ($\Delta h = \sin(\omega t) \times \text{px}$).
   - Hanging lanterns/signs must oscillate on pendulum arcs ($\theta = \sin(\omega t) \times \text{rad}$).
   - Smoke and fire must use multi-octave turbulence and flame-tongue frame cycles.

---

## 🎭 Multi-Role Character Voice Casting System

Monotone single-narrator reads diminish narrative drama:
1. **Distinct Character Casts in `voice/script.json`**:
   - Assign dedicated neural voice actors per dramatic role:
     - `narrator`: Resonant, antique chronicler (e.g. `en-US-ChristopherNeural` at $-4\%$ rate, $-2\text{Hz}$ pitch).
     - `servant / protagonist`: Breathless, hurried, anxious (e.g. `en-GB-RyanNeural` at $+4\%$ rate).
     - `master / authority`: Booming, dignified, commanding (e.g. `en-GB-ThomasNeural`).
     - `antagonist / supernatural`: Eerie, quiet, cold whisper (e.g. `en-GB-SoniaNeural` at $-6\%$ rate).
2. **Per-Line TTS Schema**:
   ```json
   {
     "id": "line_id",
     "role": "death",
     "voice": "en-GB-SoniaNeural",
     "rate": "-6%",
     "pitch": "-2Hz",
     "text": "Dialogue text...",
     "after": 0.45
   }
   ```

---

## ⏱️ Punctuation-Clause Synchronized Live Subtitles (Zero-Spoiler Protocol)

1. **Strict Clause Boundaries**:
   - Subtitle chunks must NEVER break on arbitrary word counts. Chunks must break strictly on **punctuation clause boundaries** (commas, periods, ellipses, quotes, question marks) or audible speech pauses ($>250\text{ms}$).
2. **Zero-Spoiler Guarantee**:
   - Never render full-scene static text cards that reveal narrative surprises ahead of spoken dialogue.
   - Live subtitles appear on screen strictly while the clause is being spoken ($t_0$ to $t_1$) and disappear during dramatic silences. Climax revelations (e.g. *"in Samarra"*) must pop up at their exact audio millisecond.

---

## 🏛️ Scene Identity & Illustrated Setting Invariant

Every scene must immediately establish its setting through a fully illustrated, self-explanatory background on visual merit alone:
1. **Self-Explanatory Illustrated Worlds**:
   - The background must never be a flat solid-color card or wall with a few isolated floating objects.
   - If a scene is a King's Court, draw the full royal palace: stone vaulted arches, receding perspective colonnades, royal wall frescoes, mosaic floors with royal runners, and standing guards. If a market, draw the market stalls, awnings, and hanging wares.
2. **Architectural & Environmental Depth**:
   - Every scene must feature multi-layer static environment art: distant skies/vistas through colonnades or arched windows, structural architecture (fluted columns, coffered ceilings, archways, painted friezes), and textured flooring (mosaic tiles, stone flags, wood grain).
3. **Contextual Set Dressing & Secondary Figures**:
   - Populate the environment with location-specific props and bystanders before foreground characters act:
     - Palaces: gilded furniture, tripod braziers with glowing embers, amphoras, urns, fruit bowls, draperies, wall sconces, standing guards with spears.
     - Street/Bazaar: market stalls, woven baskets, hanging goods, awnings, pottery, cobblestone details.
4. **Contact Sheet Identifiability**:
   - An art director scanning the contact sheet must be able to tell what each shot is without reading the labels. If two scenes share the same plain background, the composition fails review.

---

## 💬 Character-Anchored Speech Bubble System vs. Subtitles

When dialogue is present in a script, provide the user with the option during intake:
1. **Dialogue Style Selection**:
   - **Speech Bubble Dialogue:** Tactile, cut-paper speech bubbles with directional tails pointing directly to the speaker's mouth/silhouette.
   - **Synchronized Subtitle Scroll Banner:** Clean cream-parchment cards placed at the lower third ($y \approx 1400–1420\text{px}$).
2. **Character-Specific Bubble Palettes**:
   - Assign distinct paper cards, borders, and typography per character (e.g. courtier: warm gold card `#f7edd0` with dark ink `#1a140a`; ruler: Tyrian purple card `#3a1030` with gold border `#d4af37` and white text `#ffffff`).
3. **Emotional Micro-Jitter (Terror / Shouting / Shock)**:
   - Apply high-frequency coordinate jitter ($\pm 4\text{ to }6\text{px}$) to the card and pointer tail during moments of panic or high tension.
4. **Dynamic Word-Wrapping**:
   - Measure string width dynamically with `ctx.measureText(testLine).width > maxWidth` and break clauses across multiple lines so speech cards never clip beyond canvas bounds or phone UI safe zones.

---

## ✨ Specular Details, Glistening, Sparks & Secondary Moving Props

Never leave hero props as inert, flat shapes:
1. **Secondary Moving Props**:
   - Animate continuous environmental movement: swaying ceiling chandeliers, swinging chain rigs, oscillating hanging signs, flickering torch fire with rising smoke particles, steaming food dishes, tumbling chalices, and flying wine droplets.
2. **Specular Accents & Blade Glistening**:
   - Weapons and metallic surfaces (broadswords, daggers, armor cuirasses, golden crowns, chalices) must feature traveling metallic sheens/shimmers catching ambient light.
3. **Starburst Twinkle Sparks**:
   - Gems, jewelry, gold coins, and sharp blades must emit 4-point starburst twinkle sparks that pulse periodically.
4. **Gaze Tracking & Eye Speculars**:
   - Characters must feature animated pupils and white corneal specular highlights that shift toward the active point of focus (e.g. looking up in terror at a suspended sword).

---

## 🎥 Cinematic Camera Choreography & Interactive Motion Grammar

A locked-off camera makes animated videos look like static slideshows. The camera in `animate` operates as a virtual 2D director with zoom, panning, screen shake, and handheld breathing:

1. **Camera Helper Primitives (`kit/morph.js`)**:
   - **Smooth Panning (`pan(t, a, b, p0, p1, z, to)`):** Sweeps the viewpoint from world coordinates `p0` to `p1` over `[a, b]`, ideal for following moving characters or tracking across expansive palace architecture.
   - **Continuous Zoom (`zoom(t, a, b, z0, z1, p, to)` / `push(t, a, b, cam, oa, ob)`):** Pushes in ($1.25–1.4\times$) on emotional character beats or focal props (swords, faces) and pulls back to re-establish the environment.
   - **Impact & Panic Trauma Shake (`shake(t, t0, d, amt, decay)`):** Generates high-frequency decaying screen shake on narrative impacts (shouts, crashes, sword drops).
   - **Organic Handheld Drift (`drift(t, amt, speed)`):** Injects subtle continuous handheld float ($\pm 4\text{ to }6\text{px}$) during dialogue so held shots feel alive and cinematic.
   - **Beat Bumps (`bump(t, t0, p, amt, every)`):** Rhythmic zoom pulses synchronized to musical downbeats or footsteps.
   - **Composite Camera (`camAdd(baseCam, ...modifiers)`):** Combines a base camera position with shake, drift, and zooms into a single transform.

2. **`pieceCam(era, t)` Implementation Recipe**:
   ```javascript
   function pieceCam(era, t) {
     // Act 1: Subtle handheld drift while introducing Syracuse Court
     if (era === 0) {
       return camAdd(CAM0, drift(t, 4, 0.8));
     }
     // Act 2: Smooth pan tracking Damocles walking to banquet throne
     if (era === 1) {
       const base = pan(t, 11.2, 17.5, [300, 960], [540, 960], 1.15);
       return camAdd(base, drift(t, 3, 1.0));
     }
     // Act 3: Dramatic push-in on the suspended razor sword
     if (era === 2) {
       return zoom(t, 22.2, 28.0, 1.0, 1.38, [540, 520], [540, 750]);
     }
     // Act 4: Terrified panic screen shake on climax scream
     if (era === 3) {
       const shk = shake(t, 31.11, 0.65, 28, 7);
       return camAdd(camOf({ z: 1.2, p: [540, 900], to: [540, 850] }), shk, drift(t, 6, 1.4));
     }
     return CAM0;
   }
   ```

3. **Camera Return Invariant**:
   - `pieceCam` must **ALWAYS** return an object with `{ z, tx, ty }` (produced by `camOf`, `push`, `pan`, `zoom`, `bump`, or `camAdd`). Returning raw `{ z, p }` produces `NaN`s in `camPts` and crashes geometry helpers.

---

## ⚙️ Engine Invariants & Headless Browser Safety

1. **`window.VOICE` Puppeteer Scope**:
   - `build.mjs` generates an inline `<script>` containing `const VOICE = { ... };`. In ES6/modern browser script scopes, `const` at top level does NOT attach to `window`.
   - **Invariant:** Always explicitly assign `if (typeof VOICE !== 'undefined') window.VOICE = VOICE;` in `head.html`, and in scene code resolve via:
     ```javascript
     const V = (typeof VOICE !== 'undefined') ? VOICE : (typeof window !== 'undefined' ? window.VOICE : null);
     ```
2. **Camera Return Signature (`camOf` vs Raw Objects)**:
   - In `kit/morph.js`, `camPts(P, cam)` performs `[c.z * x + c.tx, c.z * y + c.ty]`.
   - If a scene defines a custom `pieceCam(era, t)` returning `{ z, p }`, `tx` and `ty` are undefined, creating `NaN`s and crashing `byAngle()`.
   - **Invariant:** Every custom camera function must return `{ z, tx, ty }` wrapped in `camOf({ z, p, to })`.
3. **Mobile 9:16 UI Safe Zone Margins**:
   - Platform overlays cover the top 240px and bottom 420px. Keep subtitle cards centered at $y \approx 1400–1420\text{px}$ so the lower margin remains $\le 1480\text{px}$.
4. **Dedicated Score Ducking & Mix Balance**:
   - Dedicated score tracks in `piece.json` (`"music": { "file": "audio/track.wav", ... }`) must duck by $-14\text{ to }-16\text{dB}$ under voiceover and normalize to $-16\text{ to }-14\text{ LUFS}$ integrated and $\le -1.0\text{ dBFS}$ true peak.
5. **Dashboard Live Mirroring**:
   - Automatically copy `renders/final.mp4` to `dashboard/public/pieces/<name>/` immediately upon export.
6. **Dynamic Text Container Auto-Padding Invariant**:
   - Never render text inside a fixed-width bounding box or badge. Calculate container width dynamically:
     ```javascript
     const textW = ctx.measureText(str).width;
     const bW = textW + padX * 2; // padX >= 24px
     ```
   - This guarantees text will mathematically never overflow or clip the container borders.

---

## 🏛️ Core Architectural Paradigm

Unlike standard DOM-based presentation tools (e.g., GSAP/HTML slide decks) or heavy timeline video editors, `animate` operates on **pure algorithmic canvas graphics** combined with **procedural WebAudio sound synthesis**.

```mermaid
flowchart TD
    subgraph Authoring ["1. Authoring & Composition"]
        Brief["brief.md / piece.json"]
        Scenes["src/scenes.js<br/>(Algorithmic Frame Draw)"]
        Bridges["src/bridges.js<br/>(Era-to-Era Morph Transitions)"]
        Score["src/score.js<br/>(Algorithmic WebAudio Synth)"]
    end

    subgraph Assembly ["2. Deterministic Assembly (tools/build.mjs)"]
        Kit["kit/core.js + kit/morph.js + kit/board.js"]
        StyleKit["styles/<style>/kit.js<br/>(Crosshatch, Riso, Math, etc.)"]
        Index["Compiled Single-File index.html<br/>(Zero External Assets, Zero Network)"]
    end

    subgraph Rendering ["3. Headless Capture & Export"]
        Chromium["Headless Chromium (Playwright)<br/>Deterministic Per-Frame Stepping"]
        FFmpeg["FFmpeg Pipeline<br/>Video (libx264) + Muxed Audio"]
        MP4["Final Artifact: output.mp4"]
    end

    Authoring --> Assembly
    Kit --> Index
    StyleKit --> Index
    Scenes --> Index
    Bridges --> Index
    Score --> Index
    Index --> Chromium
    Chromium --> FFmpeg
    FFmpeg --> MP4
```

---

## 🎨 The 7 Native Art Styles

Every piece inherits a specialized aesthetic kit from `styles/<name>/`:

| Style Name | Aesthetic Character | Ideal Use Case | Visual Characteristics |
| :--- | :--- | :--- | :--- |
| **`cut-paper`** | Layered silhouette cutouts | Histories, conceptual essays, children's fables | Flat vector shapes, organic paper edges, subtle drop shadows, clean silhouettes. |
| **`crosshatch`** | Hand-inked editorial engraving | Documentary explainers, historical retrospectives | Fine directional hatching, line density gradients, parchment background texture. |
| **`riso`** | Multi-pass Risograph spot color | Indie culture, design manifestos, modern tech shorts | Dual spot-color inks, intentional misregistration, screen halftone grain, bold typography. |
| **`math`** | Manim-style vector coordinate plane | Educational lectures, mathematical proofs, physics | Coordinate grids, LaTeX formulas, parametric curve drawing, glowing vector paths. |
| **`pixel`** | 8-bit / 16-bit retro computing | Gaming history, software engineering stories | Strict pixel grid snapping, retro color palettes, dithered shading. |
| **`isometric`** | Axonometric architectural line art | System architecture, infrastructure, mechanical explainers | 30-degree isometric grid, isometric cubes, conveyor belts, mechanical flow. |
| **`sketchbook`** | Rough pencil and ink journal | Ideation logs, biographical notes, architectural sketches | Controlled line wobble, pencil lead texture, loose gesture fills. |

---

## 🛠️ The Deterministic Tool Suite

The skill is powered by high-density Node.js/Python CLI scripts located in `tools/`:

```
skills/animate/tools/
├── build.mjs        # Compiles piece source parts + kit + style into single index.html
├── still.mjs        # Renders single frames or multi-frame contact sheets to PNG
├── storyboard.mjs   # Generates 3x3 or 4x4 storyboard overview images
├── review.mjs       # Automated QA suite: checks contrast, duration, readability, and FPS
├── beats.mjs        # Analyzes audio transients and generates beat grids (BPM map)
├── voice.mjs        # Formats and synchronizes voice-over cues
├── export.mjs       # Headless Chromium frame recorder + FFmpeg MP4 encoder
└── gallery.mjs      # Compiles style preview tiles from all installed art kits
```

---

## ⚙️ Step-by-Step Creation Flow

```mermaid
flowchart LR
    S0["Step 0: Intake<br/>(Brief & Reference)"] --> S1["Step 1: Story Check<br/>(Beats & Format)"]
    S1 --> S2["Step 2: Look Check<br/>(2-4 Style Frames)"]
    S2 --> S3["Step 3: Storyboard<br/>(Keyframe Grid)"]
    S3 --> S4["Step 4: Build<br/>(tools/build.mjs)"]
    S4 --> S5["Step 5: Review & Export<br/>(tools/review.mjs -> MP4)"]
```

### 1. Project Scaffolding
Scaffold a piece with the unified CLI:
```bash
node skills/animate/tools/new.mjs pieces/<name> --style cut-paper --duration 50 --title "Piece Title"
```
This generates the full directory and validates immediate compilation:
```
pieces/<name>/
├── piece.json       # Metadata, selected style, dimensions, and FPS
├── brief.md         # Narrative premise, research facts, and core visual metaphor
├── LOG.md           # Engineering log and change tracking
├── voice/           # Voiceover directory (script.json and takes)
└── src/
    ├── head.html    # Timeline, acts, safe areas, canvas
    ├── scenes.js    # Scene drawing definitions
    ├── bridges.js   # Morph bridges between scenes
    └── score.js     # Procedural synthesizer notes and BPM timing
```

### 2. Neural Voiceover & Karaoke Timing
Generate studio-grade neural voice takes directly from `script.json` and time words via local Whisper:
```bash
node skills/animate/tools/tts.mjs pieces/<name> --voice en-US-ChristopherNeural --rate +6%
```
- Automatically generates 48kHz mono takes via Edge-TTS.
- Extracts millisecond-accurate word boundaries using dual Whisper fallback (`faster-whisper` -> `openai-whisper` -> heuristic).
- Assembles `voice/voice.wav` and `voice.json`.

### 3. Assembly & Verification
```bash
# 1. Compile into single standalone index.html
node skills/animate/tools/build.mjs pieces/<name>

# 2. Check text boundaries, safe-zones, and UI overlaps (0 errors required)
node skills/animate/tools/textcheck.mjs pieces/<name>

# 3. Render test still frames at 2.5s, 8.0s, and 15.0s
node skills/animate/tools/still.mjs pieces/<name> 2.5,8.0,15.0 preview.png

# 4. Export broadcast master with Direct3D 11 GPU acceleration and kinetic karaoke subtitles
node skills/animate/tools/export.mjs pieces/<name> --gpu

# 5. Rapid audio / caption re-mix without re-rendering frames (takes ~2 seconds)
node skills/animate/tools/export.mjs pieces/<name> --skip-frames
```

---

## 📐 Safe Zone & Vertical Layout Standards (9:16)

1. **Phone UI Safe Boundaries**:
   - `SAFE = { top: 240, bottom: 420, right: 140 }`
   - Top banner zone: $y \ge 240$ (below status bar and search icons).
   - Bottom UI zone: $y \le 1480$ (above account tags, sound discs, and progress scrubbers).
   - Right action column: $x \le 940$ (away from like, comment, and share buttons).
2. **Kinetic Caption Channel**:
   - Captions are chunked to 2–4 words per phrase (max 22 characters), centered at $y \approx 1373$ (`MarginV: 0.285 * H`).
   - Sits cleanly on a single line, highlighted in active gold/yellow with dark outline.
3. **Elevated Focal Geometry**:
   - Keep primary character and landscape focal points centered at $y \approx 750–1050$.
   - Keep camera push zoom conservative ($z \le 1.02$) to prevent perspective transforms from pushing edges into UI gutters.

---

## 🔒 Safety & Validation Rules

1. **Zero External Assets**: All visual rendering must execute inside standard Canvas 2D / WebGL contexts without relying on CDN font links or remote unverified image URLs.
2. **Deterministic Seeded Randomness**: Use the internal `RNG(seed)` and the boil index `B` for line jitter. Never call native unseeded `Math.random()`.
3. **Audio-Video Lockstep**: Frame step `T` drives both visual canvas draw routines and WebAudio buffer evaluation, ensuring zero drift during headless export.
4. **Integrity Baseline**: Any updates to `skills/animate/` are verified against `skills-lock.json` and audited to maintain 100/100 quality compliance.
