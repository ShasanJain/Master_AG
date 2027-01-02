---
name: dither-and-pixel-effects
description: Build dithered and pixel-grid visuals that read as print, not as blur. Ordered Bayer dithering of moving fields into 1-bit ink on transparent paper, error diffusion (Floyd–Steinberg, Atkinson, Jarvis, Stucki) for stills, halftone screens, palette dithering, pixel reveal and dissolve transitions, flicker grids, dot-matrix numerals and counters, text or images sampled into dots that burst in and dodge the cursor, and a dither post-pass shader. Rendered at low resolution and scaled up once with smoothing off, so it stays crisp at any DPR, follows the theme, and is cheap. Includes a dependency-free JS runtime (lib/pixel.js), a GLSL pass (lib/dither.frag) and a Python tool for dithering photos and video (scripts/dither_media.py). Use whenever you build a dithered hero or background, a 1-bit, retro-print, Game Boy or riso look, a pixelated reveal or dissolve, a flickering dot grid, a dot-matrix counter or scoreboard, a particle logo or image, a dither shader, or a dithered photo or video.
---

# Dither & Pixel Effects

Dithering spends a pattern of on/off cells to carry tone. Done well it looks printed: two colours, a grid you can see, and gradients that still feel smooth from a step back. Done badly it is soft scaled pixels, shimmering noise, or a full-resolution canvas recomputed sixty times a second for nothing. Three decisions carry the craft: **the threshold pattern, the cell size, and drawing small then scaling up once with no smoothing.**

Files:
- `lib/pixel.js` — runtime. `PX.field` (animated dither + reveal/dissolve), `PX.ditherImage`, `PX.flicker`, `PX.dotMatrix`, `PX.particles`, `PX.bayer`, `PX.revealOrder`. Every effect reads ink from CSS, keeps paper transparent, pauses offscreen, and renders one still under reduced motion.
- `lib/dither.frag` — the same ordered dither as a WebGL/three.js post pass.
- `scripts/dither_media.py` — photos and video → dithered PNG/MP4; `--sheet` makes a contact sheet of every method.
- `demo/index.html` — every effect on one page; open it to check a change and to copy a starting point.

---

## 1. Bayer matrices

An ordered-dither matrix is a tile of thresholds spread so that, as tone rises, cells switch on as evenly as possible. Bayer matrices are built recursively: `M(2n) = [[4M, 4M+2], [4M+3, 4M+1]]`, starting from `[[0]]`. Normalise as `(v + 0.5) / n²` so thresholds sit strictly inside (0, 1): pure black stays fully off and pure white fully on.

| Size | Tone levels | Read | Use |
|---|---|---|---|
| 2×2 | 5 | chunky, posterised | icons, tiny badges, deliberate crudeness |
| 4×4 | 17 | classic cross-hatch | small UI surfaces, retro game look |
| **8×8** | **65** | smooth gradient, still visibly patterned | **default for heroes, backgrounds, fields** |
| 16×16 | 257 | very smooth, pattern fades | large slow gradients where banding shows |

The pattern is the look. Don't add random noise to the threshold ("blue-noise-ish" jitter) unless you want grain; it destroys the crosshatch that makes ordered dither read as designed.

## 2. Ordered vs error diffusion

| | Ordered (Bayer) | Error diffusion |
|---|---|---|
| How | compare each cell to a fixed tile | quantise, push the error onto unvisited neighbours |
| Look | regular crosshatch, graphic | organic, photographic, detail-preserving |
| Animation | **stable**: a cell flips only when its own tone crosses its threshold | **shimmers**: one change ripples through every later pixel |
| Cost | one compare per cell, parallel, shader-friendly | serial scan, CPU only |
| Use for | anything that moves, any shader, backgrounds, reveals | photos, portraits, posters, still product shots |

Error-diffusion kernels: **Floyd–Steinberg** (balanced, the default for photos), **Atkinson** (throws away 2/8 of the error, so highlights blow out and shadows block up: high contrast, the 1984 Mac look, best on dark UIs), **Jarvis–Judice–Ninke / Stucki** (wider kernel, smoother, less worm artefact, slower). Always scan **serpentine** (alternate row direction) or you get diagonal worms.

Rule: **if it moves, ordered. If it's a still photo, diffusion.** For video use ordered, or diffusion at a coarse cell with the shimmer accepted as texture.

## 3. Quantise to ink and paper

- Work in luminance: `0.2126 R + 0.7152 G + 0.0722 B`. Before thresholding apply **contrast ~1.1–1.3** around mid-grey; dither flattens contrast, so pre-boost it. Use gamma <1 to open shadows, >1 to deepen them.
- Two colours: **ink** and **paper**. Paper is **transparent** by default so the effect sits on any surface. Ink comes from the theme (`color` or `--px-ink`), never hard-coded white.
- Off-white on near-black (`#F2F0EA` on `#0B0B0C`) reads as print. Pure `#fff` on `#000` looks like a terminal error.
- **One accent at most** and only on meaning: the `%` of a counter, the active cell, the cursor. Never dither in two hues that fight.
- More than two colours: ordered **palette dither**. Offset each pixel by `(bayer − 0.5) × (255 / (N − 1))`, then snap to the nearest palette colour. Named palettes in the script: `gameboy`, `cga`, `pico`, `mono4`, `riso`.

## 4. Cell size and crisp pixels

- **Cell size is set in CSS px and rounded to whole device px**: `cellDev = round(cell × devicePixelRatio)`. Fractional cells give uneven columns and moiré.
- Defaults: **3 px** for heroes and fields (65 tones read as gradient at arm's length); 2 px for photos; 4–6 px for retro/game; 1 px only on a big hi-DPR still, where it reads as grey and you've lost the point.
- **Draw one pixel per cell** into a small offscreen canvas (`cols = ceil(W / cellDev)`), then `drawImage` it up to the visible canvas **once** with `imageSmoothingEnabled = false`. The visible canvas is sized in device px (`width = cssW × dpr`).
- Never let CSS scale a canvas (`width: 100%` on a smaller backing store): the browser smooths it. If you must, add `image-rendering: pixelated`.
- For exported images and video: render at the cell resolution, upscale with **nearest neighbour**, by an integer factor.

## 5. Writing pixels fast

- One `ImageData` per resize, viewed as a `Uint32Array`; write packed ABGR ints (`(a<<24)|(b<<16)|(g<<8)|r`). This is ~10× faster than per-pixel `fillRect` and ~4× faster than writing RGBA bytes.
- Paper transparent means `0`, so clearing is `buf.fill(0)` or just writing every cell.
- Precompute what doesn't change: the Bayer tile, the reveal order, the per-cell coordinates. Inside the loop: one field evaluation, one compare, one write.
- A 1440×900 hero at 3 px is 480×300 = 144k cells: well under 2 ms a frame in JS. If your field function is heavy (multiple noise octaves), evaluate it at half the cell resolution and interpolate, or move to the shader.

## 6. Animated dither

- Animate the **field**, not the dither: the matrix stays fixed in screen space, and tone flows through it. Moving the matrix itself causes crawling.
- Fields that work: two or three drifting gaussian blobs plus slow fbm ("signal field"); domain-warped sine waves; clouds (fbm minus a floor so there's empty paper). Slow: blobs drift at 0.25–0.4 rad/s. Fast motion turns dither into noise.
- Cap at **24–30 fps**. Dither is a print idiom, and 60 fps buys nothing but heat. Use rAF, but skip frames under the cap.
- Pause when offscreen (`IntersectionObserver`) and in hidden tabs (`visibilitychange`). Resize with `ResizeObserver` and rebuild the buffer and order.
- `prefers-reduced-motion: reduce` → render **one still frame** at a chosen time (pick a composed moment, not t = 0), no loop.

```js
PX.field(canvas, { cell: 3, matrix: 8, field: "signal", fps: 30, contrast: 1.15,
  reveal: { duration: 1.4, origin: [0.62, 0.42], jitter: 0.35, edge: 0.06 } });
```

## 7. Pixel reveals and dissolves

- Give every cell a **rank** from 0 (first in) to 1 (last in): `rank = dist(cell, origin)/maxDist × (1 − jitter) + rand(seed) × jitter`. Radial plus noise reads as organic; `jitter` 0.25–0.45. `mode: "wipe"` for a directional sweep, `"random"` for a pure scatter.
- **Seed** the random so the reveal is identical on every load and in every render (video, screenshot tests).
- At progress `p`, a cell is visible if `rank < p`. Add a thin **edge band** (`edge` ≈ 0.06) where tone is scaled down, so the front thins out in dither instead of a hard pixel staircase.
- **Dissolve** = the same order with `p` running 1 → 0. Out-transitions are faster than ins (0.8–1.0 s vs 1.2–1.6 s).
- Reveal the dithered field itself, not a fade on top of it. Opacity on a 1-bit image makes grey, which breaks the idiom.
- Image reveal: run `ditherImage` once into the buffer, then mask cells by rank; a cell turns on fully or not at all.

## 8. Flicker grids, dot matrices and particle images

**Flicker grid** — a field of small squares (`cell` 3–4 px, `gap` 2 px) each at a random low opacity (max 0.25–0.4). Each tick only a fraction re-rolls (`rate` 0.08–0.15) so it shimmers instead of strobing. 15–20 fps. Mask it with a radial falloff so it fades at the edges. It's a background texture: keep it under the content, never behind body text at full strength.

**Dot-matrix numerals** — a 5×7 grid per glyph, one column of space between. Draw unlit dots at 6–10% alpha so the grid is always visible, which is what makes it read as a display rather than a pixel font. Square dots for LCD and scoreboard, round dots for LED. Put the accent on the unit (`%`, `$`, `k`) only. For counters, ease the value (cubic-out, 1.2–1.8 s) and redraw per frame; digits snap per value, nothing tweens between glyph shapes. Tabular by construction: every glyph is 5 wide, so numbers don't jitter.

**Glyph outlines and particle images** — draw the text or image to an offscreen canvas at CSS size, sample every `step` px (5–8), keep points above the threshold (text: alpha > 0.5; images: ordered-dither the luminance into dot density so tone survives). Each particle springs to its home: `v = (v + (home − p) × k) × damping` with `k` ≈ 0.05–0.08, damping 0.8–0.86. Cursor: push away within a radius of 80–110 px with force falling off to the edge. Enter with a **burst**: start particles scattered and let the spring bring them home (about 1 s). Cap at 4–6k particles; draw squares with `fillRect`, not arcs.

## 9. In a shader

Use the shader when the source is already on the GPU (three.js scene, video texture, WebGL gradient) or when the field is too heavy for JS. `lib/dither.frag`:

- Compute the **cell** from `gl_FragCoord` (device px), sample the source **once at the cell centre**, threshold against `bayer8(cell)`. Sampling per fragment gives soft-edged cells.
- Texture-free Bayer: `bayer2(a) = fract(a.x/2 + a.y²·0.75)`, `bayer4(a) = bayer2(a/2)/4 + bayer2(a)`, `bayer8(a) = bayer4(a/2)/4 + bayer2(a)`.
- Output ink or paper RGBA; paper alpha 0 and premultiplied alpha off for transparent overlays.
- In three.js: render the scene to a render target, then a fullscreen pass with this material (or an `EffectComposer` `ShaderPass`). Set `uCell = round(cssCell × renderer.getPixelRatio())`.
- Post-dither destroys anti-aliasing on purpose. Turn off MSAA and FXAA after the dither pass.

## 10. Theme, motion, performance, accessibility

- **Theme**: read ink from `getComputedStyle(el).color` / `--px-ink`; re-read on `<html>` class / `data-theme` changes and on `prefers-color-scheme`. The runtime does this already. In light mode ink is near-black on transparent; the pattern works identically.
- **Motion**: honour `prefers-reduced-motion` with a still. No flashing above 3 Hz at large area; flicker grids stay low-opacity, and dissolves are one-way, not looping blinks.
- **Performance**: low-res buffer, one scale-up, 30 fps cap, offscreen pause, no per-frame allocation. Budget ≤ 2 ms per frame per effect; check in the Performance panel.
- **Accessibility**: dithered canvases are decorative. Use `aria-hidden="true"` on the canvas, put real text in the DOM, and never dither body copy or anything that must be read. Dot-matrix counters get a visually hidden live value (`aria-live="polite"` once, at the end).
- **Contrast**: content over a dithered field needs a solid or blurred backing plate, or a field that is empty (paper) behind the text. Design the field's composition around the copy.

## 11. Examples

| Before (generic) | After (this skill) |
|---|---|
| Hero: blurred radial gradient fading in with `opacity` | Signal field dithered through 8×8 Bayer at 3 px, revealed radially from the focal point in 1.4 s, ink from theme |
| Loading: spinner + "100%" in Inter | Dot-matrix `100%` counting up over 1.6 s, unlit dots at 8%, accent on `%` |
| Photo: `filter: grayscale(1) contrast(1.4)` | Atkinson at 2 px, contrast 1.2, ink `#F2F0EA` on transparent, upscaled nearest |
| Section change: crossfade | Seeded pixel dissolve (0.9 s) out, radial reveal in |
| Background: CSS dot pattern with `radial-gradient` | Flicker grid, 3 px cells, 2 px gap, max 0.3, 12% re-roll at 18 fps, radial mask |
| Logo: static SVG | Wordmark sampled at 6 px into dots, bursts in on load, dodges the cursor |
| three.js scene: default render | Scene → render target → dither.frag at 3 px, two-tone |
| Video B-roll: grade + grain | `dither_media.py --method bayer --cell 4 --palette mono4` |

Recipes:

```html
<canvas class="hero-dither" aria-hidden="true" style="width:100%;height:520px;color:var(--fg)"></canvas>
<script src="pixel.js"></script>
<script>
  PX.field(document.querySelector(".hero-dither"), { cell: 3, field: "signal",
    reveal: { duration: 1.4, origin: [0.65, 0.4], jitter: 0.35 } });
  PX.dotMatrix(document.querySelector("#pct"), { from: 0, to: 100, dot: 6, accent: "#6E6BFF" });
</script>
```

```bash
python skills/media-and-video/dither-and-pixel-effects/scripts/dither_media.py photo.jpg out.png --method atkinson --cell 2 --contrast 1.2
python skills/media-and-video/dither-and-pixel-effects/scripts/dither_media.py clip.mp4 out.mp4 --method bayer --cell 4 --palette gameboy --width 960
python skills/media-and-video/dither-and-pixel-effects/scripts/dither_media.py photo.jpg sheet.jpg --sheet
```

## 12. Checklist

- [ ] Ordered for anything that moves; diffusion only for stills (serpentine).
- [ ] 8×8 matrix unless there's a reason; cell size an integer number of device px (default 3 CSS px).
- [ ] One pixel per cell offscreen → one scale-up with smoothing off. No CSS scaling of a smaller canvas.
- [ ] `Uint32Array` writes, no per-frame allocation, field animated (not the matrix).
- [ ] Contrast pre-boost (1.1–1.3); two colours; paper transparent; ink from the theme; ≤ 1 accent.
- [ ] Reveal/dissolve by seeded radial-plus-noise rank with a thin edge band; no opacity fades on 1-bit.
- [ ] 24–30 fps cap, offscreen and hidden-tab pause, ResizeObserver rebuild.
- [ ] Reduced motion → a composed still frame.
- [ ] Canvas `aria-hidden`; real text in the DOM; text over fields has a plate or empty paper behind it.
- [ ] Checked at DPR 1, 2 and 3, in light and dark themes, and with reduced motion on.
- [ ] Exports: nearest-neighbour, integer upscale; video encoded with `-tune grain` and a low CRF so the pattern survives.
