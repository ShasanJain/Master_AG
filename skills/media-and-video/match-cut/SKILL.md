---
name: match-cut
description: Make match-cut videos from public-domain and CC0 images only - shape rhymes (circles, triangles, stars...) or themed runs of museum objects and faces that each land in exactly the same spot. Searches open museum and archive libraries (The Met, Wikimedia Commons, NASA, Internet Archive, Europeana, Smithsonian), segments objects off plain backgrounds, aligns faces on the eyes or detects geometric shapes with OpenCV, copies a reference video's exact cut rhythm, renders the MP4 and writes a credits file. Use when someone asks for a match cut, a shape montage, "circles/triangles/stars from archive images", a public-domain or stock-free montage, or a rapid-cut visual rhyme for a reel, intro or transition.
---

# Match cut from public-domain images

A match cut lines up the same shape across many unrelated images so the eye stays locked on one spot while the world behind it changes. This skill makes one end to end with zero stock fees: every image comes from a library that marks it public domain or CC0, and every frame is credited.

Scripts live in `skills/media-and-video/match-cut/scripts/` next to this file. They need Python 3 with `opencv-python` and `numpy`; rendering uses `ffmpeg` from `$FFMPEG`, `PATH`, or `imageio-ffmpeg` (falls back to an OpenCV `mp4v` file). Use `--paced` workflows via `render_paced.py` for centred push zooms (`--push`), run transitions (`--run-hold`), and SFX mixing (`--tick`, `--accent-map`, `--boom`, `--bed`).

## 1. Brief (ask only what is missing)

- **Shape**: circle (default), triangle, square, pentagon, hexagon or star.
- **Length and format**: default 5 s, 1080x1080. Reels: `--size 1080x1920`; 4:5 carousel: `1080x1350`.
- **Mood or theme** (optional): "space", "kitchen", "machines", "Victorian". It steers the search terms, not the shape.

## 2a. The structure that works: themed runs

The strongest match cuts are not one random shape search. They are **runs of one kind of thing** (8–15 images each), chained by shape so each run hands off to the next: sword guards → bronze mirrors → coins → plates → portrait faces → moon phases → folding fans → butterflies → watches. Inside a run, order images so something progresses (the moon from crescent to full, colours from dark to light).

- Museum object photos (one object on a plain grey or white background, The Met is best) use `--shape object`: the object is cut off its background, centred and scaled so it fills the same share of the frame every time.
- Portraits use `--shape face` with `--hires` downloads: eyes are levelled, spaced the same and placed at the same height.
- Natural round things (moon, sun, planets) work with `--shape object` on a black background, or `--shape circle`.

## 2b. Search terms: think in objects that ARE the shape

The shape detector needs the shape to be big, clean and fully in frame, so search for objects that are that shape, seen straight on. Use 6–10 terms across very different worlds; variety is what makes a match cut sing.

| Shape | Good terms |
|---|---|
| circle | full moon, clock face, wheel, plate, coin, porthole, drum, globe, rose window, lens, sun, bowl from above, astronomical plate, medal |
| triangle | pyramid, gable roof, warning sign, sail, mountain peak, pennant, triangle instrument, pediment |
| square | window, tile, picture frame, stamp, chessboard, crate, quilt block |
| hexagon | honeycomb, hex nut, snowflake, basalt column, bolt head, hexagonal tile |
| star | starfish, star badge, sheriff star, star anise, star map, compass rose |

## 3. Run it

```powershell
# PowerShell (Windows) — swap bash S="..." cleanly
$S = "skills/media-and-video/match-cut/scripts"
python "$S/search_pd.py" "full moon" "clock face" "wheel" "coin" "porthole" "plate" --out work/raw --per-source 10
python "$S/align.py" work/raw --shape circle --out work/aligned --size 1080x1080 --fill 0.30
```

`search_pd.py` keeps only items the library itself marks public domain, CC0 or "no restrictions" (CC BY / BY-SA are dropped) and writes `manifest.json` with title, source page and licence per file. Keys are optional: `EUROPEANA_KEY` and `SMITHSONIAN_KEY` replace the shared demo keys if those get rate-limited.

Not scripted (add files by hand into `work/raw` if the user wants them, and add their credit to `manifest.json`): Library of Congress (serves a bot check to scripts), Rijksmuseum (multi-hop API), New York Public Library (needs a token), National Gallery of Art (bulk CSV dump).

Run one search and one align per theme (`themes/<name>/raw` → `themes/<name>/aligned`), sequentially: The Met and Smithsonian rate-limit bursts (403/429). The script backs off and retries, but ten parallel searches will still get blocked.

```powershell
python "$S/search_pd.py" "tsuba" "sword guard" --out themes/tsuba/raw --sources met --per-source 25
python "$S/align.py" themes/tsuba/raw --shape object --out themes/tsuba/aligned --size 1080x864 --fill 0.46
python "$S/search_pd.py" "portrait of a woman" --out themes/face/raw --sources met --hires --per-source 30
python "$S/align.py" themes/face/raw --shape face --out themes/face/aligned --size 1080x864 --fill 0.19
```

## 3b. Copy a reference's pacing

```bash
python3 "$S/pacing.py" reference.mp4 --out pacing.json   # e.g. 170 frames @30fps, 97 images, holds {1:31, 2:59, 3:7}
```

Fast match cuts hold each image 2 frames at 30 fps (15 a second), with 1-frame flickers and 3-frame beats where a run changes. `render.py --pacing pacing.json` reuses those holds frame for frame, so gather at least as many good images as the reference has holds.

## 4. Look before you render (required)

Open `work/aligned/contact.jpg` and actually look. The target outline is drawn on every frame; each frame is numbered with its edge-support score. Reject any frame where:
- the outlined spot is not the hero shape (a stray rim, a shadow, a detail inside a bigger object);
- the shape is cropped, tilted in depth (an ellipse, not a circle) or soft from upscaling;
- the image is a near-duplicate of another, or text/watermarks dominate;
- the image is anything you would not publish (gore, slurs, identifiable private people).

Aim for 25–40 good frames for 5 s. If fewer survive, search more terms rather than lowering the bar.

## 5. Render

Themed runs in order, with the reference's rhythm:

```bash
python3 "$S/render.py" --out matchcut.mp4 --pacing pacing.json \
  --runs "themes/tsuba/aligned:10;themes/mirror/aligned:8:0;themes/face/aligned:12;themes/moon/aligned:14"
```

`dir:count:rejects` takes the first `count` frames of a run after dropping the rejected indexes. Single-shape mode:

```bash
python3 "$S/render.py" work/aligned --out matchcut.mp4 --duration 5 --fps 30 --hold 4 --reject 3,9,14
```

- `--hold 4` at 30 fps is 7.5 cuts a second, the classic rhythm. 3 is frantic, 6 is calm.
- The first and last images hold longer (`--first-hold`, `--last-hold`) so the cut has a start and an end: put the strongest image first and the most surprising last (reorder by renaming files in `work/aligned` before rendering, or reject and re-run).
- `--tick click.wav` drops a short click on every cut. Use a tiny dry tick, never a long whoosh.

Then check the file: sample a few frames (`ffmpeg -ss 1 -i matchcut.mp4 -frames:v 1 f.png`) and confirm the shape sits in the same spot every time.

## 6. Deliver

Give the MP4 and `matchcut-CREDITS.md` (written next to it). Say how many images and which libraries they came from, and note any NASA images: NASA media is generally not copyrighted but can contain third-party material or NASA insignia, which have use rules. Never claim an image is public domain if the library did not say so.

## Audio Beds & Cut SFX (Master_AG Wiring)

Generate sharp clicks (`--tick`), run-transition accents (`--accent` / `--accent-map`), final impact (`--boom`), and ambient bed (`--bed`) via local `sound-studio` / `elevenlabs` / `acestep` skills, then mix directly in `render_paced.py`:

```powershell
python "$S/render_paced.py" work/aligned --out matchcut_paced.mp4 --hold 5 --run-hold 10 --push 0.035 --tick sfx/tick.wav --boom sfx/boom.wav --bed audio/bed.mp3
```
