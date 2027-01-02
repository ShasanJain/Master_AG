#!/usr/bin/env python3
"""Render aligned frames into a match-cut video and write CREDITS.md.

usage: render.py work/aligned --out matchcut.mp4 [--duration 5] [--fps 30] [--hold 4] [--reject 3,7,12]
                 [--first-hold 12] [--last-hold 18] [--tick path/to/click.wav]
       render.py --runs "a/aligned:8:3,5;b/aligned:10" --pacing pacing.json --out matchcut.mp4
         (themed runs in order: dir:how-many[:rejected,indexes]; --pacing copies a reference's exact holds)

Each image is held --hold frames (4 at 30 fps = 7.5 cuts/s); the first and last frames hold longer so the
cut has an in and an out. --duration trims or loops the sequence to the exact length.
Finds ffmpeg from $FFMPEG, PATH or imageio-ffmpeg; without one it writes an mp4v file with OpenCV.
"""
import argparse, json, os, shutil, subprocess, tempfile
import cv2

def find_ffmpeg():
    for c in (os.environ.get("FFMPEG"), shutil.which("ffmpeg")):
        if c and os.path.exists(c):
            return c
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return None

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("aligned", nargs="?"); ap.add_argument("--out", required=True)
    ap.add_argument("--runs", help='themed runs in order: "dirA:count[:rej,rej];dirB:count"')
    ap.add_argument("--pacing", help="pacing.json from pacing.py: copy a reference's frame-exact holds")
    ap.add_argument("--duration", type=float, default=5.0); ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--hold", type=int, default=4); ap.add_argument("--first-hold", type=int, default=12)
    ap.add_argument("--last-hold", type=int, default=18); ap.add_argument("--reject", default="")
    ap.add_argument("--tick", help="optional short click/tick audio placed on every cut")
    a = ap.parse_args()
    if a.runs:
        frames = []; meta = None
        for part in [p for p in a.runs.split(";") if p.strip()]:
            bits = part.strip().split(":")
            d, cnt = bits[0], int(bits[1]) if len(bits) > 1 and bits[1] else 999
            rj = {int(x) for x in (bits[2].split(",") if len(bits) > 2 and bits[2] else [])}
            with open(os.path.join(d, "align.json"), "r", encoding="utf-8") as af:
                m = json.load(af)
            meta = meta or m
            sel = [dict(f, frame=os.path.join(d, f["frame"])) for i, f in enumerate(m["frames"]) if i not in rj][:cnt]
            frames += sel
        a.aligned = ""
    else:
        with open(os.path.join(a.aligned, "align.json"), "r", encoding="utf-8") as af:
            meta = json.load(af)
        rej = {int(x) for x in a.reject.replace(" ", "").split(",") if x}
        frames = [f for i, f in enumerate(meta["frames"]) if i not in rej]
    total = int(round(a.duration * a.fps))
    if not frames:
        raise SystemExit("no frames left")
    # build the frame plan
    if a.pacing:
        with open(a.pacing, "r", encoding="utf-8") as pf:
            pj = json.load(pf)
        a.fps = int(round(pj["fps"])); segs = pj["segments"]
        if len(frames) < len(segs):
            print(f"note: {len(frames)} images for {len(segs)} reference holds; the sequence will repeat images")
        plan = [(frames[i % len(frames)], h) for i, h in enumerate(segs)]
        cuts = []; acc = 0
        for _, h in plan:
            cuts.append(acc); acc += h
        total = acc
    if not a.pacing:
      middle = max(0, total - a.first_hold - a.last_hold)
      n_mid = max(0, len(frames) - 2)
      plan = [(frames[0], a.first_hold)]
      cuts = [0]
      if n_mid:
          need = max(1, middle // a.hold)
          seq = [frames[1 + (i % n_mid)] for i in range(need)]
          for f in seq:
              cuts.append(sum(h for _, h in plan)); plan.append((f, a.hold))
      cuts.append(sum(h for _, h in plan)); plan.append((frames[-1] if len(frames) > 1 else frames[0], a.last_hold))
      while sum(h for _, h in plan) > total and len(plan) > 2:
          plan.pop(-2); cuts.pop(-2)
    W, H = meta["size"]
    ff = find_ffmpeg()
    tmp = tempfile.mkdtemp(prefix="matchcut-")
    idx = 0
    for f, h in plan:
        im = cv2.imread(os.path.join(a.aligned, f["frame"]) if a.aligned else f["frame"])
        for _ in range(h):
            cv2.imwrite(os.path.join(tmp, f"{idx:05d}.png"), im); idx += 1
    if ff:
        cmd = [ff, "-y", "-v", "error", "-framerate", str(a.fps), "-i", os.path.join(tmp, "%05d.png")]
        if a.tick:
            delays = "|".join(str(int(1000 * c / a.fps)) for c in cuts)
            cmd += ["-i", a.tick, "-filter_complex",
                    f"[1:a]asplit={len(cuts)}" + "".join(f"[t{i}]" for i in range(len(cuts))) + ";" +
                    ";".join(f"[t{i}]adelay={int(1000*c/a.fps)}|{int(1000*c/a.fps)}[d{i}]" for i, c in enumerate(cuts)) + ";" +
                    "".join(f"[d{i}]" for i in range(len(cuts))) + f"amix=inputs={len(cuts)}:normalize=0[a]",
                    "-map", "0:v", "-map", "[a]", "-c:a", "aac", "-b:a", "160k", "-shortest"]
        cmd += ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "16", "-preset", "slow", a.out]
        subprocess.run(cmd, check=True)
    else:
        vw = cv2.VideoWriter(a.out, cv2.VideoWriter_fourcc(*"mp4v"), a.fps, (W, H))
        for i in range(idx):
            vw.write(cv2.imread(os.path.join(tmp, f"{i:05d}.png")))
        vw.release()
    shutil.rmtree(tmp, ignore_errors=True)
    used = []
    for f, _ in plan:
        if f["frame"] not in [u["frame"] for u in used]:
            used.append(f)
    with open(os.path.splitext(a.out)[0] + "-CREDITS.md", "w", encoding="utf-8") as fh:
        fh.write(f"# Credits: {os.path.basename(a.out)}\n\nAll images are public domain or CC0 as marked by their library.\n\n")
        for u in used:
            c = u.get("credit") or {}
            fh.write(f"- **{c.get('title', u['file'])}** · {c.get('source', '?')} · {c.get('licence', '?')} · {c.get('page', '')}\n")
    print(f"wrote {a.out}  ({idx} frames, {idx/a.fps:.2f} s, {len(used)} images, {len(cuts)} cuts{'' if ff else ', OpenCV mp4v fallback'})")

if __name__ == "__main__":
    main()
