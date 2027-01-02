#!/usr/bin/env python3
"""dither_media.py — dither a still or a video into crisp low-res pixel art, scaled up with nearest neighbour.

  python3 dither_media.py in.jpg out.png --method atkinson --cell 3 --ink "#F2F0EA" --paper "#0B0B0C"
  python3 dither_media.py in.mp4 out.mp4 --method bayer --cell 4 --palette gameboy --fps 24
  python3 dither_media.py in.jpg out.png --method halftone --cell 10
  python3 dither_media.py in.jpg sheet.jpg --sheet           # contact sheet of every method, to choose from

Methods: bayer (ordered 2/4/8/16; stable across video frames: use it for motion),
         floyd-steinberg | atkinson | jarvis | stucki (error diffusion; best for stills; shimmers on video),
         halftone (rotated dot screen), threshold (1-bit cut, for silhouettes).
Palettes: 2 colours (--ink/--paper) or a named list (gameboy, cga, pico, mono4, riso) → nearest-colour with ordered offsets.
Needs numpy + Pillow; video needs ffmpeg on PATH or $FFMPEG.
"""
import argparse, os, shutil, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw

PALETTES = {
    "gameboy": ["#0F380F", "#306230", "#8BAC0F", "#9BBC0F"],
    "cga": ["#000000", "#55FFFF", "#FF55FF", "#FFFFFF"],
    "pico": ["#000000", "#1D2B53", "#7E2553", "#008751", "#AB5236", "#5F574F", "#C2C3C7", "#FFF1E8", "#FF004D", "#FFA300", "#FFEC27", "#00E436", "#29ADFF", "#83769C", "#FF77A8", "#FFCCAA"],
    "mono4": ["#0B0B0C", "#5A5A5E", "#B4B4B8", "#F2F0EA"],
    "riso": ["#F4EFE6", "#FF48B0", "#0078BF", "#1A1A1A"],
}
KERNELS = {
    "floyd-steinberg": ([(1, 0, 7), (-1, 1, 3), (0, 1, 5), (1, 1, 1)], 16),
    "atkinson": ([(1, 0, 1), (2, 0, 1), (-1, 1, 1), (0, 1, 1), (1, 1, 1), (0, 2, 1)], 8),
    "jarvis": ([(1, 0, 7), (2, 0, 5), (-2, 1, 3), (-1, 1, 5), (0, 1, 7), (1, 1, 5), (2, 1, 3), (-2, 2, 1), (-1, 2, 3), (0, 2, 5), (1, 2, 3), (2, 2, 1)], 48),
    "stucki": ([(1, 0, 8), (2, 0, 4), (-2, 1, 2), (-1, 1, 4), (0, 1, 8), (1, 1, 4), (2, 1, 2), (-2, 2, 1), (-1, 2, 2), (0, 2, 4), (1, 2, 2), (2, 2, 1)], 42),
}

def hexrgb(h): h = h.lstrip("#"); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32)

def bayer(n):
    m = np.zeros((1, 1))
    while m.shape[0] < n:
        m = np.block([[4 * m, 4 * m + 2], [4 * m + 3, 4 * m + 1]])
    return (m + 0.5) / (n * n)

def luma(rgb, contrast, brightness, gamma):
    l = (rgb[..., 0] * 0.2126 + rgb[..., 1] * 0.7152 + rgb[..., 2] * 0.0722) / 255.0
    return np.clip((l - 0.5) * contrast + 0.5 + brightness, 0, 1) ** gamma

def ordered(l, n):
    M = bayer(n); h, w = l.shape
    return l > np.tile(M, (h // n + 1, w // n + 1))[:h, :w]

def diffuse(l, method, serpentine=True):
    K, div = KERNELS[method]; h, w = l.shape; L = l.astype(np.float32).copy(); out = np.zeros((h, w), bool)
    for y in range(h):
        rtl = serpentine and (y & 1); xs = range(w - 1, -1, -1) if rtl else range(w)
        row = L[y]
        for x in xs:
            v = row[x]; on = v > 0.5; out[y, x] = on; e = v - (1.0 if on else 0.0)
            if e == 0: continue
            for dx, dy, wt in K:
                xx = x - dx if rtl else x + dx; yy = y + dy
                if 0 <= xx < w and yy < h: L[yy, xx] += e * wt / div
    return out

def halftone(l, cell, angle=45):
    """Rotated AM screen: dot area tracks tone. Returns a full-res bool mask (no further upscale)."""
    h, w = l.shape; a = np.deg2rad(angle); yy, xx = np.mgrid[0:h * cell, 0:w * cell].astype(np.float32)
    u = (xx * np.cos(a) + yy * np.sin(a)) / cell; v = (-xx * np.sin(a) + yy * np.cos(a)) / cell
    du, dv = u - np.floor(u) - 0.5, v - np.floor(v) - 0.5
    src = np.kron(l, np.ones((cell, cell)))
    r = np.sqrt(np.clip(src, 0, 1) / np.pi)               # dot radius so that area = tone
    return np.sqrt(du * du + dv * dv) < r

def palette_dither(rgb, pal, n):
    """Ordered dither into an N-colour palette: offset each pixel by the Bayer value, then nearest colour."""
    P = np.stack([hexrgb(c) for c in pal]); h, w, _ = rgb.shape
    M = np.tile(bayer(n), (h // n + 1, w // n + 1))[:h, :w] - 0.5
    spread = 255.0 / max(1, len(pal) - 1)
    x = rgb.astype(np.float32) + M[..., None] * spread
    d = ((x[:, :, None, :] - P[None, None]) ** 2).sum(-1)
    return P[d.argmin(-1)].astype(np.uint8)

def process(im, a, wh=None):
    W, H = wh or im.size
    cols, rows = max(1, W // a.cell), max(1, H // a.cell)
    small = np.asarray(im.convert("RGB").resize((cols, rows), Image.LANCZOS), np.float32)
    if a.palette:
        out = palette_dither(small, PALETTES.get(a.palette, a.palette.split(",")), a.matrix)
        return Image.fromarray(out).resize((cols * a.cell, rows * a.cell), Image.NEAREST)
    l = luma(small, a.contrast, a.brightness, a.gamma)
    if a.invert: l = 1 - l
    if a.method == "halftone":
        mask = halftone(l, a.cell, a.angle)
    else:
        mask = {"bayer": lambda: ordered(l, a.matrix), "threshold": lambda: l > 0.5}.get(a.method, lambda: diffuse(l, a.method))()
        mask = np.kron(mask, np.ones((a.cell, a.cell), bool))
    ink, paper = hexrgb(a.ink), hexrgb(a.paper)
    return Image.fromarray(np.where(mask[..., None], ink, paper).astype(np.uint8))

def ff():
    return os.environ.get("FFMPEG") or shutil.which("ffmpeg") or sys.exit("ffmpeg not found: set $FFMPEG")

def video(a):
    probe = subprocess.run([ff(), "-i", a.src], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    import re
    m = re.search(r", (\d{2,5})x(\d{2,5})", probe); W, H = (int(m[1]), int(m[2])) if m else (1280, 720)
    if a.width: H = int(H * a.width / W) // 2 * 2; W = a.width
    W, H = W // a.cell * a.cell, H // a.cell * a.cell
    dec = subprocess.Popen([ff(), "-v", "error", "-i", a.src, "-vf", f"fps={a.fps},scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    enc = subprocess.Popen([ff(), "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(a.fps), "-i", "-",
                            "-i", a.src, "-map", "0:v", "-map", "1:a?", "-c:v", "libx264", "-crf", "16", "-preset", "slow", "-tune", "grain",
                            "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", a.dst], stdin=subprocess.PIPE)
    n = 0
    while True:
        buf = dec.stdout.read(W * H * 3)
        if len(buf) < W * H * 3: break
        enc.stdin.write(np.asarray(process(Image.frombytes("RGB", (W, H), buf), a, (W, H))).tobytes()); n += 1
    enc.stdin.close(); enc.wait(); print(f"{n} frames → {a.dst}")

def sheet(a):
    im = Image.open(a.src); im.thumbnail((640, 640)); tiles = []
    for meth in ["bayer", "floyd-steinberg", "atkinson", "jarvis", "halftone", "threshold"]:
        b = argparse.Namespace(**{**vars(a), "method": meth, "palette": None, "cell": 2 if meth != "halftone" else 6})
        t = process(im, b).convert("RGB"); ImageDraw.Draw(t).rectangle([0, 0, 170, 26], fill=(0, 0, 0)); ImageDraw.Draw(t).text((6, 6), meth, fill=(255, 255, 255)); tiles.append(t)
    w, h = tiles[0].size; out = Image.new("RGB", (w * 3, h * 2))
    for i, t in enumerate(tiles): out.paste(t.resize((w, h)), ((i % 3) * w, (i // 3) * h))
    out.save(a.dst); print("sheet →", a.dst)

if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("src"); p.add_argument("dst")
    p.add_argument("--method", default="atkinson", choices=["bayer", "threshold", "halftone", *KERNELS])
    p.add_argument("--cell", type=int, default=3, help="output px per dither cell (integer)")
    p.add_argument("--matrix", type=int, default=8, choices=[2, 4, 8, 16])
    p.add_argument("--ink", default="#F2F0EA"); p.add_argument("--paper", default="#0B0B0C")
    p.add_argument("--palette", default=None, help="name or comma list of hex colours")
    p.add_argument("--contrast", type=float, default=1.15); p.add_argument("--brightness", type=float, default=0.0)
    p.add_argument("--gamma", type=float, default=1.0); p.add_argument("--invert", action="store_true")
    p.add_argument("--angle", type=float, default=45); p.add_argument("--fps", type=int, default=24); p.add_argument("--width", type=int, default=0)
    p.add_argument("--sheet", action="store_true")
    a = p.parse_args()
    if a.sheet: sheet(a)
    elif a.src.lower().endswith((".mp4", ".mov", ".webm", ".mkv", ".gif")):
        if a.method not in ("bayer", "threshold", "halftone") and not a.palette: print("note: error diffusion shimmers frame-to-frame; bayer is steadier for motion")
        video(a)
    else:
        im = Image.open(a.src)
        if a.width: im = im.resize((a.width, int(im.height * a.width / im.width)))
        process(im, a).save(a.dst); print("→", a.dst)
