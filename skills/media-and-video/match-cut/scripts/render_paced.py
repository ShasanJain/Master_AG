#!/usr/bin/env python3
"""Watchable match-cut render: readable pace, a slow centred push on every image, a longer beat at each
run change, and sound on every cut.

usage: render_paced.py final/ --out matchcut.mp4 [--hold 5] [--run-hold 10] [--first-hold 14] [--last-hold 24]
                       [--push 0.035] [--tick tick.mp3] [--accent whoosh.mp3] [--boom impact.mp3]
                       [--per-theme 6] [--fps 30]

final/align.json frames may carry a "theme" field (themed runs). --per-theme N keeps the first N of each run.
Pace guide at 30 fps: --hold 4 = 7.5 cuts/s (energetic), 5 = 6/s (default, readable), 6-8 = calm.
The push scales each image around the frame centre (where the shape is locked), so the match point never moves.
"""
import argparse, json, os, shutil, subprocess, tempfile
import cv2, numpy as np

def find_ffmpeg():
    for c in (os.environ.get("FFMPEG"), shutil.which("ffmpeg")):
        if c and os.path.exists(c):
            return c
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return None

ap = argparse.ArgumentParser()
ap.add_argument("aligned"); ap.add_argument("--out", required=True)
ap.add_argument("--fps", type=int, default=30); ap.add_argument("--hold", type=int, default=5)
ap.add_argument("--run-hold", type=int, default=10); ap.add_argument("--first-hold", type=int, default=14)
ap.add_argument("--last-hold", type=int, default=24); ap.add_argument("--push", type=float, default=0.035)
ap.add_argument("--per-theme", type=int, default=0); ap.add_argument("--reject", default="")
ap.add_argument("--tick"); ap.add_argument("--accent"); ap.add_argument("--boom")
ap.add_argument("--accent-map", default="", help="theme=file,... a sound per run, played as each run starts")
ap.add_argument("--bed", help="ambient bed under the whole cut (looped, faded)"); ap.add_argument("--bed-vol", type=float, default=0.6)
ap.add_argument("--tick-vol", type=float, default=0.55); ap.add_argument("--accent-vol", type=float, default=0.5)
a = ap.parse_args()

with open(os.path.join(a.aligned, "align.json"), "r", encoding="utf-8") as af:
    meta = json.load(af)
W, H = meta["size"]
rej = {int(x) for x in a.reject.split(",") if x.strip()}
frames = [f for i, f in enumerate(meta["frames"]) if i not in rej]
if a.per_theme:
    seen = {}; kept = []
    for f in frames:
        t = f.get("theme", "")
        if seen.get(t, 0) < a.per_theme:
            kept.append(f); seen[t] = seen.get(t, 0) + 1
    frames = kept

plan = []  # (frame, hold, is_run_start)
for i, f in enumerate(frames):
    run_start = i > 0 and f.get("theme") != frames[i - 1].get("theme")
    last_in_run = i + 1 < len(frames) and frames[i + 1].get("theme") != f.get("theme")
    h = a.first_hold if i == 0 else a.last_hold if i == len(frames) - 1 else a.run_hold if last_in_run else a.hold
    plan.append((f, h, run_start))

ff = find_ffmpeg()
if not ff:
    raise SystemExit("ffmpeg is needed (set $FFMPEG or pip install imageio-ffmpeg)")
tmp = tempfile.mkdtemp(prefix="matchcut-")
idx = 0; cuts = []; runs = []
for f, h, run_start in plan:
    cuts.append(idx)
    if run_start:
        runs.append(idx)
    im = cv2.imread(os.path.join(a.aligned, f["frame"]))
    for k in range(h):
        s = 1 + a.push * (k / max(1, h - 1))  # slow centred push, resets on every cut
        M = cv2.getRotationMatrix2D((W / 2, H / 2), 0, s)
        fr = cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
        cv2.imwrite(os.path.join(tmp, f"{idx:05d}.png"), fr); idx += 1
total_s = idx / a.fps

cmd = [ff, "-y", "-v", "error", "-framerate", str(a.fps), "-i", os.path.join(tmp, "%05d.png")]
sounds = []  # (file, time_s, volume)
if a.tick:
    for n, c in enumerate(cuts):
        if (c in runs or c == 0) and (a.accent or a.accent_map):
            continue
        sounds.append((a.tick, c / a.fps, a.tick_vol * (0.8 + 0.2 * ((n * 37) % 5) / 4)))  # small level variation
amap = dict(kv.split("=", 1) for kv in a.accent_map.split(",") if "=" in kv)
run_starts = [0] + runs
starts_theme = {}
acc = 0
for f, h, rs in plan:
    if acc in run_starts:
        starts_theme[acc] = f.get("theme", "")
    acc += h
if amap:
    for c, th in starts_theme.items():
        if th in amap:
            sounds.append((amap[th], c / a.fps, a.accent_vol))
elif a.accent:
    sounds += [(a.accent, max(0, c / a.fps - 0.06), a.accent_vol) for c in runs]
if a.boom:
    sounds.append((a.boom, cuts[-1] / a.fps, 0.7))
if sounds:
    files = sorted({s[0] for s in sounds})
    for fpath in files:
        cmd += ["-i", fpath]
    parts = []; labels = []
    for j, (fpath, ts, vol) in enumerate(sounds):
        src = 1 + files.index(fpath); ms = int(ts * 1000)
        parts.append(f"[{src}:a]volume={vol:.2f},adelay={ms}|{ms}[s{j}]"); labels.append(f"[s{j}]")
    if a.bed:
        cmd += ["-stream_loop", "-1", "-i", a.bed]; bi = 1 + len(files)
        parts.append(f"[{bi}:a]volume={a.bed_vol:.2f},atrim=0:{total_s:.3f},afade=t=out:st={max(0,total_s-1.2):.2f}:d=1.2[bed]"); labels.append("[bed]")
    flt = ";".join(parts) + ";" + "".join(labels) + f"amix=inputs={len(labels)}:normalize=0,alimiter=limit=0.85,atrim=0:{total_s:.3f}[a]"
    cmd += ["-filter_complex", flt, "-map", "0:v", "-map", "[a]", "-c:a", "aac", "-b:a", "192k"]
cmd += ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "16", "-preset", "slow", "-t", f"{total_s:.3f}", a.out]
subprocess.run(cmd, check=True)
shutil.rmtree(tmp, ignore_errors=True)
with open(os.path.splitext(a.out)[0] + "-CREDITS.md", "w", encoding="utf-8") as fh:
    fh.write(f"# Credits: {os.path.basename(a.out)}\n\n")
    for f, _, _ in plan:
        c = f.get("credit") or {}
        fh.write(f"- **{c.get('title', f.get('file'))}** · {c.get('source', '?')} · {c.get('licence', '?')} · {c.get('page', '')}\n")
print(f"wrote {a.out}: {total_s:.2f} s, {len(plan)} images, {len(cuts)} cuts ({len(cuts)/total_s:.1f}/s), {len(runs)} run changes, {len(sounds)} sounds")
