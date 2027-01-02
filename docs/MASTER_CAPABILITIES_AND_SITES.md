# Master_AG Built Websites & Media Capabilities Registry

Last verified: 2027-01-02 (`origin/main` base `e910a7c`, plus uncommitted 5-skill media expansion).
All built static 3D websites are previewable through Jack Dashboard (`/web-studio`) at `http://localhost:3000`.

---

## 1. Built Websites & Web Apps

### Web Studio Static 3D Sites (`apps/<slug>/`)

| Slug | Brand | Mode / Model | Jury Score / Grade | Live Dashboard Serve Path (`:3000`) |
|---|---|---|---|---|
| `hydrogen-site` | Solvik Observatory | Custom PBR + Scrub (`gemini-hydrogen-high`) | **`100.0 / 100` (`SOTD Contender`, `qaPassed: true`)** | `/api/web-studio/serve/hydrogen-site/index.html` |
| `cinematic-scroll-sample` | Cinematic Scroll Sample | `deterministic` (`cinematic-scroll-websites`) | — (`hasSeoFiles: true`) | `/api/web-studio/serve/cinematic-scroll-sample/index.html` |
| `walk-in-sample` | Walk In Sample | `deterministic` (`walk-in`) | — (`hasSeoFiles: true`) | `/api/web-studio/serve/walk-in-sample/index.html` |
| `3d-fusion-demo` | 3D Fusion Demo | `deterministic` (3D fusion) | — (`hasSeoFiles: true`) | `/api/web-studio/serve/3d-fusion-demo/index.html` |
| `FinSwipe` | Finswipe | `custom` | — | `/api/web-studio/serve/FinSwipe/index.html` |

**Web Studio Engine (`execution/web_studio_engine.py`):**
- Models: `deterministic` (zero API), `gemini-3.1-pro-preview`, `gemini-3.5-flash`, `gemini-3.5-flash-lite` + Vision Critic Pass 2 refine loop (`90.0 / 100` benchmark verified on `kora-monolith`).
- Built-in gates: `sloplint` (Hallmark), `awwwards` `audit.mjs`, `impeccable` `detect`, `jury` `shoot.mjs` (desktop + 4x CPU phone + keyboard focus + hover + axe contrast).

### Workspace Full-Stack & Domain Apps (`apps/`)
- `dashboard/` (Next.js Jack Dashboard `:3000` — includes `/web-studio`, skills, telemetry, scheduler)
- `apps/aeo-pulse/` (Next.js + Python FastAPI SEO/AEO analyzer)
- `apps/opencut-web/` (local browser timeline video editor)
- `apps/ComfyUI/` (local node-based generative image/video server)
- `apps/openwiki/`, `apps/VillageOS/`, `apps/tradingagents/`, `apps/finbuddy/`, `apps/FinBuddy_PromptWarsMUM/`, `apps/gcp-promptwars-hvt-finlit-agent/`, `apps/CareSync-AI/`, `apps/EcoPulse-AI/`, `apps/hackkit/`, `apps/extension/`

---

## 2. Media Generation & Video Capabilities (`skills/media-and-video/`)

19 workspace media skills (`100/100` audit floor) + `OpenMemory` (`916` indexed skills, `1,574` memories):

### Code-Authored Video & Narrative Documentary
- **`animate`** — Procedural HTML5 `<canvas>` + Puppeteer Chromium explainers/reels with `9` styles (`cut-paper`, `crosshatch`, `explainer_2d`, `isometric`, `math`, `pixel`, `riso`, `sketchbook`, `tech_cad_3d`), `VOICE`/`BEATS` word sync, `textcheck.mjs` 9:16 gates.
- **`video-explainer`** — Markdown-driven 60–75s `HyperFrames` explainer pipeline with `Motion` (2D kinetic), `Illustrated` (10 fps boil), and `3D` (`studio3d.js` + Blender) modes, `qa.py` upper-canvas motion-liveliness checker, `:8791` frame-pinned browser review UI (`review.py`), wired to `execution/tts_engine.py` (`kokoro` + GTX 1650 `faster-whisper`) and Windows `npx.cmd`.
- **`cinematic-film`** — Python `skia-python` board/map/evidence documentary engine, Windows COM `SAPI.SpVoice` scratch TTS, Wikimedia Commons archive fetcher, map shapefile projector, parallel worker MP4 render, procedural SFX, loudness mix, and `.srt` burned captions.
- **`launch-video`** — `HyperFrames 0.8.152` + GSAP `kit2.js` 10/20/30s SaaS/app launch promos on a 126 BPM beat grid + 4 themes + procedural `-14 LUFS` SFX mixer (`new_launch.py`, `ship.py`, `--music` bed bridge).
- **`motion-showreel`** — Code-driven Canvas/SVG/WebGL explainers & showreels (up to 20 min).
- **`html-to-video-orchestrator`** — General HTML/GSAP-to-MP4 pipeline via headless Chromium + FFmpeg.
- **`web-video-presentation`** — Vite + React + TS click-driven 16:9 interactive presentation decks.
- **`remotion` / `remotion-official`** — React programmatic video compositions.

### Visual Style, Archive Montage & Effects
- **`match-cut`** — Public-domain/CC0 image fetcher (Wikimedia, The Met, NASA, Internet Archive, Europeana, Smithsonian), OpenCV contour/polygon/object/face alignment (`align.py`), reference video cut pacing (`pacing.py`), render + `CREDITS.md`.
- **`dither-and-pixel-effects`** — Ordered Bayer & error diffusion (`Floyd-Steinberg`, `Atkinson`, `Jarvis`, `Stucki`), halftone, retro palettes (`gameboy`, `cga`, `pico`, `mono4`, `riso`), live Canvas2D `pixel.js` (`<=2 ms/frame`), GLSL Three.js `dither.frag`, Python photo/MP4 dithering (`dither_media.py`).
- **`ascii-video`** — Vectorized NumPy/PIL colored ASCII & terminal-art MP4/GIF pipeline (`38` shaders, `20` blend modes, audio FFT, adaptive `tonemap()`, TTS quotes).

### Audio, Editing & Generative Model Skills
- **`audio-master`** (plus **`execution/tts_engine.py`** & **`execution/audio_engine.py`**) — Unified audio hub combining local offline `kokoro-onnx` (`54` voices), free-tier `gemini` TTS, `edge-tts`, `faster-whisper` (`small.en`) alignment, FFmpeg vocal restoration + `noisereduce` + `pedalboard`, `launch-video` convolution reverb (`mixlib`), `sound-studio` procedural SFX/LUFS verification, and `D:\audio-assets` sample routing.
- **`openmontage`** — Multi-provider selector architecture, prompting specs (Seedance 2.0, LTX-2, Sora 2, VEO 3.1, Hunyuan, Wan, Grok), virtual camera/lens/aperture taxonomy, dual-mode Lip Sync routing, local `sd.cpp`/`Wan2GP` specs, cross-index to all media pipelines.
- **`sound-studio` / `acestep` / `elevenlabs`** — Procedural SFX, music generation, and voice synthesis.
- **`gpt-image-2` / `qwen-edit` / `ltx2`** — AI image synthesis, image editing, and LTX-2.3 video generation.
- **`ffmpeg` / `moviepy`** — CLI/Python post-production, muxing, encoding, and slicing.

### 2D Game Sprites, Tilemaps & Playable Worlds (`skills/game-design/`)
- **`generate2dsprite` / `video2dsprite`** — Master still framing, sheet slicing, hi-bit/pixel quantization, soft-matted animation keying, foot-locked loop cutting, and Aseprite/Godot/SpriteFrames packaging.
- **`generate2dmap`** — Top-down, side-scroll, and HD-2D maps with collision/reachability validation, playable HTML previews, and **Tiled / Godot 4 / LDtk** exports.
- **`codeart2d` / `generate2dmedia`** — Offline zero-API `PixelSpec` + SVG rig renderer (`resvg-py 0.5.0`), Wang-16/blob-47 autotiles, and multi-provider media router (`GEMINI_API_KEY` active).
- **`wet-pixels`** — Deterministic pixel-art compiler, cloth/wind/water physics animator, `25` procedural VFX families, OpenRaster/ZIP pack workflow (`--no-godot` offline HTML/sheets), and Godot 4.8 dynamic 3D lighting/weather/puddle addon.

---

## 3. Existing Saved Visual & Video Samples on Disk

- **Rendered Showcase Videos (`dashboard/public/pieces/` — playable at `http://localhost:3000/pieces/<name>/final.mp4`):**
  `abraham_explainer`, `abs-crosshatch`, `abs-cut-paper`, `abs-isometric`, `abs-math`, `abs-pixel`, `abs-riso`, `abs-sketchbook`, `beehive_fence`, `big_ben_creation`, `damocles`, `galveston_lift`, `great_stink_1858`, `hybrid-india`, `iphone_duo`, `liberty_bell`, `samarra`, `titanic_bulkheads` (plus `dashboard/public/ltx2_test.mp4`, `dashboard/public/final_e2e_test.mp4`, `output/media/TSLA_verdict_20260708.mp4`).
- **Animate Style Previews:** `skills/media-and-video/animate/styles/<style>/sample.png`.
- **Dither Live Demo Page:** `skills/media-and-video/dither-and-pixel-effects/demo/index.html`.
- **3D Web Previews (via `:3000/web-studio`):** `apps/hydrogen-site`, `apps/3d-fusion-demo`, `apps/walk-in-sample`, `apps/cinematic-scroll-sample`.
