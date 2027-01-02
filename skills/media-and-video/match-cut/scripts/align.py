#!/usr/bin/env python3
"""Find the target shape in every image and align it to one spot, one size (and one rotation).

usage: align.py work/raw --shape circle --out work/aligned [--size 1080x1080] [--fill 0.30] [--min-cover 0.9]

Shapes: circle, triangle, square, pentagon, hexagon, star; "object" (one object on a plain museum
background: segmented, centred, scaled to --fill of the frame's short side) and "face" (eyes level, same
spacing, same spot; --fill = eye spacing as a share of the short side, ~0.17).
Writes aligned frames (NNN.jpg), align.json (scores, source file, detected geometry) and contact.jpg
(a numbered sheet with the target outline drawn on every frame) so the agent can look and reject misses.
"""
import argparse, json, math, os, sys
import cv2, numpy as np

VERTS = dict(triangle=3, square=4, pentagon=5, hexagon=6, star=10)

def load(path, maxside=1400):
    im = cv2.imread(path, cv2.IMREAD_COLOR)
    if im is None:
        return None, 1.0
    h, w = im.shape[:2]; s = min(1.0, maxside / max(h, w))
    return (cv2.resize(im, (int(w * s), int(h * s)), interpolation=cv2.INTER_AREA) if s < 1 else im), s

def ring_support(edges, cx, cy, r, n=180):
    h, w = edges.shape; hit = 0; tot = 0
    for k in range(n):
        a = 2 * math.pi * k / n
        x, y = int(round(cx + r * math.cos(a))), int(round(cy + r * math.sin(a)))
        if 2 <= x < w - 2 and 2 <= y < h - 2:
            tot += 1
            if edges[y - 2:y + 3, x - 2:x + 3].any():
                hit += 1
    return hit / max(1, tot), tot / n

def find_circle(im):
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); g = cv2.medianBlur(g, 5)
    h, w = g.shape; m = min(h, w)
    edges = cv2.Canny(g, 60, 150)
    best = None
    for p2 in (70, 55, 42, 32):
        cs = cv2.HoughCircles(g, cv2.HOUGH_GRADIENT, dp=1.2, minDist=m * 0.25, param1=130, param2=p2,
                              minRadius=int(m * 0.12), maxRadius=int(m * 0.49))
        if cs is None:
            continue
        for cx, cy, r in cs[0][:12]:
            sup, inside = ring_support(edges, cx, cy, r)
            if inside < 0.85:  # circle must be (almost) fully inside the picture
                continue
            score = sup * (0.6 + 0.4 * r / (m * 0.49))
            if sup >= 0.42 and (best is None or score > best["score"]):
                best = dict(cx=float(cx), cy=float(cy), size=float(r), angle=0.0, score=float(score), support=float(sup))
        if best and best["support"] > 0.6:
            break
    return best

def find_polygon(im, shape):
    nv = VERTS[shape]
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); g = cv2.GaussianBlur(g, (5, 5), 0)
    h, w = g.shape; area_img = h * w
    best = None
    for lo, hi in ((40, 120), (80, 200), (20, 80)):
        e = cv2.dilate(cv2.Canny(g, lo, hi), np.ones((3, 3), np.uint8))
        cnts, _ = cv2.findContours(e, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
        for c in cnts:
            a = cv2.contourArea(c)
            if a < area_img * 0.04 or a > area_img * 0.85:
                continue
            peri = cv2.arcLength(c, True)
            ap = cv2.approxPolyDP(c, 0.025 * peri, True)
            if len(ap) != nv:
                continue
            hull_a = cv2.contourArea(cv2.convexHull(ap))
            convex = cv2.isContourConvex(ap)
            if shape == "star":
                if convex or hull_a == 0 or cv2.contourArea(ap) / hull_a > 0.75:
                    continue
            elif not convex:
                continue
            pts = ap.reshape(-1, 2).astype(float)
            if shape == "square":
                sides = [np.linalg.norm(pts[i] - pts[(i + 1) % 4]) for i in range(4)]
                if min(sides) / max(sides) < 0.75:
                    continue
            M = cv2.moments(ap); cx, cy = M["m10"] / M["m00"], M["m01"] / M["m00"]
            # orientation: angle that brings the vertex nearest "up" to straight up
            angs = [math.degrees(math.atan2(p[1] - cy, p[0] - cx)) for p in pts]
            up = min(angs, key=lambda t: abs(((t + 90) + 180) % 360 - 180))
            rot = up + 90
            if shape == "square":
                rot = ((angs[0] - 45) % 90 + 45) % 90 - 45  # square: snap to axis
            fit = cv2.matchShapes(c, ap, cv2.CONTOURS_MATCH_I1, 0)
            score = math.sqrt(a / area_img) * (1 / (1 + 4 * fit))
            if best is None or score > best["score"]:
                best = dict(cx=cx, cy=cy, size=math.sqrt(a), angle=rot, score=score, support=1 / (1 + 4 * fit))
    return best


def find_object(im):
    """Museum-style photo: one object on a plain background. Segment it, return its bbox centre and half-size."""
    h, w = im.shape[:2]; b = max(4, int(0.03 * min(h, w)))
    lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
    border = np.concatenate([lab[:b].reshape(-1, 3), lab[-b:].reshape(-1, 3), lab[:, :b].reshape(-1, 3), lab[:, -b:].reshape(-1, 3)])
    bg = np.median(border, axis=0); spread = float(np.median(np.linalg.norm(border - bg, axis=1)))
    if spread > 14:  # busy background: not a clean object shot
        return None
    dist = np.linalg.norm(lab - bg, axis=2)
    mask = (dist > max(16.0, spread * 4)).astype(np.uint8) * 255
    k = np.ones((7, 7), np.uint8)
    mask = cv2.morphologyEx(cv2.morphologyEx(mask, cv2.MORPH_CLOSE, k, iterations=2), cv2.MORPH_OPEN, k)
    n, lbl, stats, _ = cv2.connectedComponentsWithStats(mask)
    if n < 2:
        return None
    i = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA])); x, y, bw, bh, area = stats[i]
    if area < 0.06 * h * w:
        return None
    touches = (x <= 1) + (y <= 1) + (x + bw >= w - 1) + (y + bh >= h - 1)
    if touches >= 2:
        return None
    fill_ratio = area / float(bw * bh)
    bgr = cv2.cvtColor(np.uint8([[bg]]), cv2.COLOR_LAB2BGR)[0, 0].tolist()
    return dict(cx=x + bw / 2, cy=y + bh / 2, size=max(bw, bh) / 2, angle=0.0, score=float(fill_ratio * (area / (h * w)) ** 0.3),
                support=float(fill_ratio), bg=bgr)

_FACE = None; _EYE = None
def find_face(im):
    global _FACE, _EYE
    if _FACE is None:
        d = cv2.data.haarcascades
        _FACE = cv2.CascadeClassifier(d + "haarcascade_frontalface_default.xml"); _EYE = cv2.CascadeClassifier(d + "haarcascade_eye.xml")
    g = cv2.equalizeHist(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)); h, w = g.shape
    faces = _FACE.detectMultiScale(g, 1.1, 5, minSize=(int(min(h, w) * 0.10),) * 2)
    if len(faces) == 0:
        return None
    x, y, fw, fh = max(faces, key=lambda f: f[2] * f[3])
    roi = g[y:y + fh // 2 + fh // 8, x:x + fw]
    eyes = _EYE.detectMultiScale(roi, 1.08, 6, minSize=(fw // 9, fw // 9))
    eyes = sorted(eyes, key=lambda e: -e[2] * e[3])[:2]
    if len(eyes) == 2:
        (ax, ay, aw, ah), (bx, by, bw2, bh2) = sorted(eyes, key=lambda e: e[0])
        l = (x + ax + aw / 2, y + ay + ah / 2); r = (x + bx + bw2 / 2, y + by + bh2 / 2)
        iod = math.hypot(r[0] - l[0], r[1] - l[1])
        if 0.25 * fw < iod < 0.65 * fw:
            ang = math.degrees(math.atan2(r[1] - l[1], r[0] - l[0]))
            return dict(cx=(l[0] + r[0]) / 2, cy=(l[1] + r[1]) / 2, size=iod, angle=ang, score=float(fw / min(h, w)), support=1.0)
    return dict(cx=x + fw / 2, cy=y + fh * 0.42, size=fw * 0.42, angle=0.0, score=float(fw / min(h, w)) * 0.7, support=0.6)

def align(im, det, W, H, fill, shape):
    target = fill * min(W, H)  # circle: radius; polygon: sqrt(area)
    s = target / det["size"]
    M = cv2.getRotationMatrix2D((det["cx"], det["cy"]), det["angle"], s)
    ty = H * (0.44 if shape == "face" else 0.5)
    M[0, 2] += W / 2 - det["cx"]; M[1, 2] += ty - det["cy"]
    if shape == "object":
        out = cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=tuple(det["bg"]))
    elif shape == "face":
        out = cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    else:
        out = cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0))
    mask = cv2.warpAffine(np.full(im.shape[:2], 255, np.uint8), M, (W, H), flags=cv2.INTER_NEAREST, borderValue=0)
    cover = 1.0 if shape == "object" else float((mask > 0).mean())
    # never upscale too far: soft images ruin the cut
    upscale = s
    return out, cover, upscale

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("raw"); ap.add_argument("--out", required=True)
    ap.add_argument("--shape", default="circle", choices=["circle", "object", "face"] + list(VERTS))
    ap.add_argument("--size", default="1080x1080"); ap.add_argument("--fill", type=float, default=0.30)
    ap.add_argument("--min-cover", type=float, default=0.90); ap.add_argument("--max-upscale", type=float, default=2.2)
    a = ap.parse_args()
    W, H = map(int, a.size.lower().split("x"))
    os.makedirs(a.out, exist_ok=True)
    man_path = os.path.join(a.raw, "manifest.json")
    if os.path.exists(man_path):
        with open(man_path, "r", encoding="utf-8") as mf:
            manifest = {m["file"]: m for m in json.load(mf)}
    else:
        manifest = {}
    files = sorted(f for f in os.listdir(a.raw) if f.lower().endswith((".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff")))
    kept = []
    for f in files:
        im, sc = load(os.path.join(a.raw, f))
        if im is None:
            continue
        det = (find_circle(im) if a.shape == "circle" else find_object(im) if a.shape == "object"
               else find_face(im) if a.shape == "face" else find_polygon(im, a.shape))
        if not det:
            print(f"skip {f}: no {a.shape} found"); continue
        frame, cover, up = align(im, det, W, H, a.fill, a.shape)
        if cover < a.min_cover:
            print(f"skip {f}: shape too close to the edge (cover {cover:.2f})"); continue
        if up > a.max_upscale:
            print(f"skip {f}: would need {up:.1f}x upscale"); continue
        kept.append(dict(file=f, score=det["score"], support=det["support"], cover=cover, upscale=up, frame=frame,
                         credit=manifest.get(f, {})))
    kept.sort(key=lambda k: -k["score"])
    rec = []
    for i, k in enumerate(kept):
        name = f"{i:03d}.jpg"
        cv2.imwrite(os.path.join(a.out, name), k["frame"], [cv2.IMWRITE_JPEG_QUALITY, 94])
        rec.append({x: k[x] for x in ("file", "score", "support", "cover", "upscale")} | dict(frame=name, credit=k["credit"]))
    with open(os.path.join(a.out, "align.json"), "w", encoding="utf-8") as af:
        json.dump(dict(shape=a.shape, size=[W, H], fill=a.fill, frames=rec), af, indent=1, ensure_ascii=False)
    # contact sheet with the target outline, so misses are easy to spot
    if kept:
        cols = 8; th = 220; tw = int(th * W / H); rows = math.ceil(len(kept) / cols)
        sheet = np.full((rows * (th + 26), cols * tw, 3), 24, np.uint8)
        for i, k in enumerate(kept):
            t = cv2.resize(k["frame"], (tw, th)); cx, cy = tw // 2, th // 2; R = int(a.fill * min(tw, th))
            col = (80, 220, 255)
            if a.shape == "circle":
                cv2.circle(t, (cx, cy), R, col, 1, cv2.LINE_AA)
            else:
                cv2.drawMarker(t, (cx, cy), col, cv2.MARKER_CROSS, 16, 1)
            y0, x0 = (i // cols) * (th + 26), (i % cols) * tw
            sheet[y0:y0 + th, x0:x0 + tw] = t
            cv2.putText(sheet, f"{i:03d} {k['support']:.2f}", (x0 + 6, y0 + th + 19), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (220, 220, 220), 1, cv2.LINE_AA)
        cv2.imwrite(os.path.join(a.out, "contact.jpg"), sheet, [cv2.IMWRITE_JPEG_QUALITY, 88])
    print(f"aligned {len(kept)} of {len(files)} -> {a.out} (look at contact.jpg)")

if __name__ == "__main__":
    main()
