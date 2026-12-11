"""Flat 2D cartoon finish for the clay character images (thumbnails only).

Nothing is redrawn: every pixel stays where it is. The clay texture is smoothed away, colours are flattened
into a few cel-shaded tones, and the strong edges of the image's own features get bold ink lines.
    python3 tools/toon.py            -> assets/chars_toon/ (cody_* and longface_*; girl parts are copied as they are)
"""
import os, shutil, sys
import cv2
import numpy as np

SRC, DST = 'assets/chars', 'assets/chars_toon'
INK = np.array([24, 12, 20], np.float32)  # BGR, near-black plum


def toon(path_in, path_out, k=7, lines=True, line_w=2, hairlines=False):
    im = cv2.imread(path_in, cv2.IMREAD_UNCHANGED)
    if im is None or im.shape[2] != 4:
        shutil.copy(path_in, path_out); return
    bgr, a = im[:, :, :3].copy(), im[:, :, 3]
    h, w = a.shape
    up = 3 if max(h, w) < 200 else 2  # work larger so small parts keep clean lines
    bgr = cv2.resize(bgr, (w * up, h * up), interpolation=cv2.INTER_CUBIC); A = cv2.resize(a, (w * up, h * up), interpolation=cv2.INTER_CUBIC)
    m = A > 8
    # fill the transparent surround with nearby colour so smoothing doesn't drag in black edges
    fill = bgr.copy(); fill[~m] = 0
    if (~m).any() and m.any():
        fill = cv2.inpaint(fill, (~m).astype(np.uint8) * 255, 5, cv2.INPAINT_TELEA)
    # 1. wipe out the clay grain, keep the shapes
    s = fill
    for _ in range(4):
        s = cv2.bilateralFilter(s, 9, 38, 7)
    s = cv2.edgePreservingFilter(s, flags=1, sigma_s=40, sigma_r=0.35)
    # 2. cel shading: colour (a, b) stays per pixel, smoothed; lightness snaps to a few bands with crisp anti-aliased steps
    lab = cv2.cvtColor(s, cv2.COLOR_BGR2LAB).astype(np.float32)
    L = cv2.bilateralFilter(lab[:, :, 0], 9, 12, 9)
    for c in (1, 2):
        lab[:, :, c] = cv2.bilateralFilter(lab[:, :, c], 9, 10, 9)
    # even steps keep every area at its own brightness (skin stays skin-light, hair stays dark); steps are crisp but anti-aliased
    step = 20.0; f = L / step; base = np.floor(f); fr = f - base
    Lq = (base + np.clip((fr - 0.5) / 0.12 + 0.5, 0, 1)) * step
    lab[:, :, 0] = Lq * 0.8 + L * 0.2
    lab[:, :, 1:] = (lab[:, :, 1:] - 128) * 1.06 + 128  # a little more colour, like paint
    q = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    out = q.astype(np.float32)
    # 3. ink lines on the strong edges of the features (lips, nose, ears, hair strands); short specks dropped
    if lines:
        g = cv2.cvtColor(s, cv2.COLOR_BGR2LAB)
        e = cv2.Canny(cv2.GaussianBlur(g[:, :, 0], (5, 5), 0), 28, 70) | cv2.Canny(cv2.GaussianBlur(g[:, :, 1], (5, 5), 0), 10, 24)
        # hair strands: the grooves between locks are dark and long, so take them from the lightly smoothed image
        if hairlines:
            light = cv2.bilateralFilter(fill, 7, 30, 5); gl = cv2.cvtColor(light, cv2.COLOR_BGR2GRAY)
            hair = cv2.adaptiveThreshold(gl, 255, cv2.ADAPTIVE_THRESH_MEAN_C, cv2.THRESH_BINARY_INV, 25 * up | 1, 14)
            dark = gl < np.percentile(gl[m], 45) if m.any() else gl < 0
            hair[~dark] = 0
            hair = cv2.morphologyEx(hair, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
            nh, lh, sh, _ = cv2.connectedComponentsWithStats(hair, 8)
            kh = np.zeros(nh, bool); kh[1:] = (sh[1:, cv2.CC_STAT_AREA] >= 90 * up) & (np.maximum(sh[1:, cv2.CC_STAT_WIDTH], sh[1:, cv2.CC_STAT_HEIGHT]) >= 22 * up)
            e = e | (kh[lh] * 255).astype(np.uint8)
        e[~cv2.erode(m.astype(np.uint8), np.ones((7, 7), np.uint8)).astype(bool)] = 0  # silhouette outline is drawn by the thumbnail itself
        n, lbl, st, _ = cv2.connectedComponentsWithStats((e > 0).astype(np.uint8), 8)
        keep = np.zeros(n, bool); keep[1:] = st[1:, cv2.CC_STAT_AREA] >= 40 * up; e = (keep[lbl] * 255).astype(np.uint8)
        e = cv2.dilate(e, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (line_w * up + 1, line_w * up + 1)))
        e = cv2.GaussianBlur(e.astype(np.float32) / 255, (3, 3), 0)[:, :, None]
        out = out * (1 - e * 0.9) + INK * (e * 0.9)
    out = cv2.resize(np.clip(out, 0, 255).astype(np.uint8), (w, h), interpolation=cv2.INTER_AREA)
    cv2.imwrite(path_out, np.dstack([out, a]))


if __name__ == '__main__':
    os.makedirs(DST, exist_ok=True)
    for f in sorted(os.listdir(SRC)):
        src, dst = os.path.join(SRC, f), os.path.join(DST, f)
        if not f.endswith('.png') or f.startswith('girl'):
            shutil.copy(src, dst); continue
        part = f.split('_', 1)[1][:-4]
        if part in ('eye0', 'eye1'):
            shutil.copy(src, dst)  # dot eyes are already flat
        elif part == 'head':
            toon(src, dst, hairlines=True)
        else:
            toon(src, dst, k=5, line_w=2)
        print(f)
