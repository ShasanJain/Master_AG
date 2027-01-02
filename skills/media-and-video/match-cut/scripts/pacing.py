#!/usr/bin/env python3
"""Measure a reference match cut's rhythm: how many frames each image is held.

usage: pacing.py reference.mp4 --out pacing.json [--threshold 4]

Writes {"fps", "frames", "width", "height", "segments": [hold frames per image ...]} for render.py --pacing.
A cut is any frame whose mean pixel change from the previous frame is above --threshold (stills held
on screen give ~0 change, so cuts stand out sharply).
"""
import argparse, json
import cv2, numpy as np

ap = argparse.ArgumentParser(); ap.add_argument("video"); ap.add_argument("--out", required=True)
ap.add_argument("--threshold", type=float, default=4.0)
a = ap.parse_args()
cap = cv2.VideoCapture(a.video); fps = cap.get(cv2.CAP_PROP_FPS) or 30
W, H = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
prev = None; diffs = []; n = 0
while True:
    ok, f = cap.read()
    if not ok:
        break
    g = cv2.resize(f, (160, int(160 * H / max(1, W)))).astype(np.float32)
    if prev is not None:
        diffs.append(float(np.abs(g - prev).mean()))
    prev = g; n += 1
cuts = [i + 1 for i, d in enumerate(diffs) if d > a.threshold]
seg = np.diff([0] + cuts + [n]).astype(int).tolist()
with open(a.out, "w", encoding="utf-8") as pf:
    json.dump(dict(fps=round(fps, 3), frames=n, width=W, height=H, segments=seg), pf)
print(f"{n} frames @ {fps:.2f} fps, {W}x{H}: {len(seg)} images, holds {dict((k, seg.count(k)) for k in sorted(set(seg)))}")
