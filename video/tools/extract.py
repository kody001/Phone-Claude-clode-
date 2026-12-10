"""Cut the three reference characters into animatable puppet parts.

Nothing is redrawn: every sprite is original pixels from the reference
images. Facial features are lifted onto their own layers and the skin under
them is filled from the surrounding skin so they can move (blink, talk...).
"""
import json, os
import numpy as np
import cv2
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF = os.path.join(ROOT, 'assets', 'ref')
SEG = os.path.join(ROOT, 'build', 'seg')
OUT = os.path.join(ROOT, 'assets', 'chars')
N = 1254
YY, XX = np.mgrid[0:N, 0:N]


def load(name):
    rgb = np.array(Image.open(f'{REF}/{name}.png').convert('RGB'))
    m = np.array(Image.open(f'{SEG}/{name}_isnet-general-use.png').convert('L'))
    return rgb, m


def largest(m):
    lab, n = ndi.label(m)
    if n == 0:
        return m
    sizes = ndi.sum(m, lab, range(1, n + 1))
    return ndi.binary_fill_holes(lab == (1 + int(np.argmax(sizes))))


def grabcut(rgb, box, iters=6):
    x0, y0, x1, y1 = box
    mask = np.zeros(rgb.shape[:2], np.uint8)
    bgd = np.zeros((1, 65), np.float64); fgd = np.zeros((1, 65), np.float64)
    cv2.grabCut(cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR), mask, (x0, y0, x1 - x0, y1 - y0), bgd, fgd, iters,
                cv2.GC_INIT_WITH_RECT)
    return largest((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD))


def lum(rgb):
    return rgb[..., :3].astype(np.float32) @ np.array([0.299, 0.587, 0.114], np.float32)


def dark_mask(rgb, box, thr):
    x0, y0, x1, y1 = box
    L = lum(rgb)
    m = np.zeros(rgb.shape[:2], bool)
    m[y0:y1, x0:x1] = L[y0:y1, x0:x1] < thr
    return ndi.binary_fill_holes(m)


def smooth_mask(m, close=3, dil=2):
    m = ndi.binary_closing(m, iterations=close)
    m = ndi.binary_opening(m, iterations=1)
    if dil:
        m = ndi.binary_dilation(m, iterations=dil)
    return m


def soft(m, blur=1.0):
    a = ndi.gaussian_filter(m.astype(np.float32), blur)
    return np.clip(a * 255, 0, 255).astype(np.uint8)


def fill_from_skin(rgb, hole, known, grain=1.3):
    """Fill `hole` using only `known` skin pixels (normalised convolution)."""
    img = rgb.astype(np.float32)
    k = known.astype(np.float32)
    out = img.copy()
    filled = np.zeros(hole.shape, bool)
    for s in (5, 9, 16, 28, 48):
        num = np.stack([ndi.gaussian_filter(img[..., c] * k, s) for c in range(3)], -1)
        den = ndi.gaussian_filter(k, s)
        ok = hole & ~filled & (den > 0.08)
        est = num / np.maximum(den, 1e-6)[..., None]
        out[ok] = est[ok]
        filled |= ok
    # soften the transition
    w = ndi.gaussian_filter(hole.astype(np.float32), 2.0)[..., None]
    sm = np.stack([ndi.gaussian_filter(out[..., c], 2.5) for c in range(3)], -1)
    out = np.where(hole[..., None], sm, out) * w + img * (1 - w)
    rng = np.random.default_rng(7)
    out += rng.normal(0, grain, out.shape[:2])[..., None] * hole[..., None]
    return np.clip(out, 0, 255).astype(np.uint8)


def clean_alpha(rgb, alpha, min_island=2500):
    """Remove stray fragments and background fringe around the cut-out."""
    a = alpha.astype(np.float32)
    solid = a > 110
    lab, n = ndi.label(solid)
    if n > 1:
        sizes = ndi.sum(solid, lab, range(1, n + 1))
        keep_ids = [i + 1 for i, sz in enumerate(sizes) if sz >= max(min_island, sizes.max() * 0.004)]
        keep = np.isin(lab, keep_ids)
        keep = ndi.binary_dilation(keep, iterations=3)
        a = a * keep
    # pull the edge in by ~1px so no cave/sky background halo survives
    a = np.minimum(a, ndi.grey_erosion(a, size=(3, 3)))
    a = ndi.gaussian_filter(a, 0.6)
    a[a < 12] = 0
    # colour decontamination: edge pixels take the colour of the nearest solid pixel
    interior = a >= 245
    if interior.any():
        idx = ndi.distance_transform_edt(~interior, return_distances=False, return_indices=True)
        edge = (a > 0) & ~interior
        rgb = rgb.copy()
        rgb[edge] = rgb[idx[0][edge], idx[1][edge]]
    return rgb, np.clip(a, 0, 255).astype(np.uint8)


def sprite(rgb, alpha, pad=4):
    ys, xs = np.where(alpha > 8)
    x0, y0 = max(xs.min() - pad, 0), max(ys.min() - pad, 0)
    x1, y1 = min(xs.max() + pad + 1, rgb.shape[1]), min(ys.max() + pad + 1, rgb.shape[0])
    im = np.dstack([rgb[y0:y1, x0:x1], alpha[y0:y1, x0:x1]])
    return Image.fromarray(im.astype(np.uint8), 'RGBA'), (int(x0), int(y0))


def save(img, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path, optimize=True)


def crease(rgb, lipmask):
    L = ndi.gaussian_filter(lum(rgb), 1.5)
    ys, xs = np.where(lipmask)
    pts = []
    for x in range(xs.min() + 2, xs.max() - 1, 2):
        col = np.where(lipmask[:, x])[0]
        if len(col) < 10:
            continue
        a, b = col.min(), col.max()
        lo, hi = a + int((b - a) * 0.3), a + int((b - a) * 0.72)
        pts.append((x, lo + int(np.argmin(L[lo:hi + 1, x]))))
    pts = np.array(pts, np.float32)
    pts[:, 1] = ndi.gaussian_filter1d(pts[:, 1], 4, mode='nearest')
    return pts


def split_lips(lipmask, cr):
    up = np.zeros_like(lipmask); lo = np.zeros_like(lipmask)
    rows = np.arange(lipmask.shape[0])
    for x in range(lipmask.shape[1]):
        col = lipmask[:, x]
        if not col.any():
            continue
        yc = np.interp(x, cr[:, 0], cr[:, 1])
        up[:, x] = col & (rows <= yc)
        lo[:, x] = col & (rows > yc)
    return up, lo


def ellipse(cx, cy, rx, ry):
    return ((XX - cx) / rx) ** 2 + ((YY - cy) / ry) ** 2 <= 1


def build(key, rgb, m, head, hair, feats, hand=None, neck=None, skin=None, extras=None, frgb=None, fm0=None, ring=6):
    meta = {'key': key, 'neck': list(neck)}
    frgb = rgb if frgb is None else frgb
    fm0 = m if fm0 is None else fm0
    layers = {}
    allf = np.zeros(m.shape, bool)
    for fname, spec in feats.items():
        kind, box = spec[0], spec[1]
        if kind == 'dark':
            fm = smooth_mask(dark_mask(frgb, box, spec[2]), close=2, dil=spec[3])
        elif kind == 'grabred':
            hsv0 = cv2.cvtColor(frgb, cv2.COLOR_RGB2HSV)
            red = ((hsv0[..., 0] < 8) | (hsv0[..., 0] > 165)) & (hsv0[..., 1] > 90)
            bx = np.zeros(red.shape, bool); bx[box[1]:box[3], box[0]:box[2]] = True
            fm = grabcut(frgb, box) | largest(red & bx)
            fm = smooth_mask(ndi.binary_fill_holes(fm), close=3, dil=spec[2])
        else:
            fm = smooth_mask(grabcut(frgb, box), close=3, dil=spec[2])
        fm &= fm0 > 60
        layers[fname] = fm
        allf |= fm
    hole = ndi.binary_dilation(allf, iterations=3)
    known = head & ~hair & ~ndi.binary_dilation(allf, iterations=ring) & (m > 200)
    L = lum(rgb)
    known &= L > np.percentile(L[known], 12)
    work = fill_from_skin(rgb, hole, known)

    head_a = np.minimum(np.where(head, m, 0), soft(head, 0.8)).astype(np.uint8)
    work, head_a = clean_alpha(work, head_a)
    img, off = sprite(work, head_a)
    save(img, f'{OUT}/{key}/head.png')
    meta['head'] = {'x': off[0], 'y': off[1], 'w': img.width, 'h': img.height}
    hx, hy = off
    hm = soft(ndi.binary_dilation(hair & head, iterations=3) & (head_a > 0), 1.0)[hy:hy + img.height, hx:hx + img.width]
    save(Image.fromarray(hm, 'L'), f'{OUT}/{key}/hairmask.png')

    for fname, fm in layers.items():
        if fname == 'lips':
            cr = crease(frgb, fm)
            up, lo = split_lips(fm, cr)
            for part, pm in (('lipU', up), ('lipL', lo)):
                pim, poff = sprite(frgb, np.minimum(soft(pm, 0.7), fm0), pad=3)
                save(pim, f'{OUT}/{key}/{part}.png')
                meta[part] = {'x': poff[0], 'y': poff[1], 'w': pim.width, 'h': pim.height}
            meta['crease'] = [[round(float(x), 1), round(float(y), 1)] for x, y in cr[::3]]
        fim, foff = sprite(frgb, np.minimum(soft(fm, 0.9), fm0), pad=3)
        save(fim, f'{OUT}/{key}/{fname}.png')
        meta[fname] = {'x': foff[0], 'y': foff[1], 'w': fim.width, 'h': fim.height}

    if hand:
        x0, y0, x1, y1 = hand['box']
        hmk = np.zeros(m.shape, bool)
        hmk[y0:y1, x0:x1] = m[y0:y1, x0:x1] > 60
        hmk &= YY > hand['cut_y']
        hmk = largest(hmk)
        him, hoff = sprite(rgb, np.minimum(soft(hmk, 0.8), m))
        save(him, f'{OUT}/{key}/hand.png')
        meta['hand'] = {'x': hoff[0], 'y': hoff[1], 'w': him.width, 'h': him.height, 'wrist': hand['wrist']}

    def samp(p):
        x, y = p
        return [int(v) for v in np.median(rgb[y - 4:y + 5, x - 4:x + 5].reshape(-1, 3), 0)]
    meta['skin'] = {k: samp(p) for k, p in (skin or {}).items()}
    hairpx = rgb[hair & head & (m > 200)]
    meta['hairColor'] = [int(v) for v in np.median(hairpx, 0)]
    if extras:
        extras(meta, rgb, m)
    json.dump(meta, open(f'{OUT}/{key}/meta.json', 'w'), indent=1)
    print(key, 'head', meta['head'])
    return meta


def hairish(rgb, skinref, thr):
    lab = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB).astype(np.float32)
    sl = cv2.cvtColor(np.array(skinref, np.uint8).reshape(1, 1, 3), cv2.COLOR_RGB2LAB).astype(np.float32)[0, 0]
    d = np.sqrt(((lab - sl) ** 2 * np.array([0.35, 1, 1])).sum(-1))
    return d > thr


def cody():
    rgb, m = load('cody_ref')
    chin = 632 - ((XX - 350) / 90.0) ** 2 * 12
    neck = (XX > 255) & (XX < 472) & (YY > chin + 2)
    faceE = ellipse(352, 452, 207, 182)
    ears = ellipse(145, 512, 44, 68) | ellipse(580, 498, 44, 68)
    hairc = (hairish(rgb, (233, 196, 170), 30) | (lum(rgb) < 150)) & ~faceE & ~ears
    head = (m > 20) & (YY < 668) & ~neck & (XX < 640)
    head &= (YY < 520) | faceE | ears | hairc
    face = faceE & (YY > 298)
    hsvc = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV).astype(int)
    Lc = lum(rgb)
    hairy = (Lc < 72) | ((hsvc[..., 1] < 135) & (Lc < 175))
    hair = head & ~ears & (~ellipse(352, 462, 190, 165) | (YY < 335)) & hairy & (YY < 662)
    hair = ndi.binary_opening(hair, iterations=1)
    hair &= ~neck & ~((YY > 596) & (XX > 250) & (XX < 470))
    return build('cody', rgb, m, head, hair, {
        'eyeL': ('dark', (298, 344, 324, 371), 70, 2),
        'eyeR': ('dark', (387, 344, 414, 371), 70, 2),
        'browL': ('grab', (276, 318, 324, 346), 1),
        'browR': ('grab', (372, 314, 422, 344), 1),
        'lips': ('grab', (232, 450, 484, 560), 1),
    }, hand={'box': (486, 800, 580, 925), 'wrist': [530, 812], 'cut_y': 806},
        neck=(352, 634), skin={'light': (300, 420), 'mid': (420, 600), 'dark': (470, 430), 'arm': (520, 760)})


def long():
    rgb, m = load('longface_ref')
    chin = 630 - ((XX - 890) / 90.0) ** 2 * 25
    neck = (XX > 785) & (XX < 1002) & (YY > chin + 2)
    faceS = ((np.abs(XX - 880) / 134.0) ** 4 + (np.abs(YY - 398) / 236.0) ** 4 <= 1) | ((np.abs(XX - 893) / 120.0) ** 4 + (np.abs(YY - 398) / 236.0) ** 4 <= 1)
    ears = ellipse(752, 295, 38, 64) | ellipse(1040, 305, 36, 54)
    hairc = (hairish(rgb, (225, 160, 135), 30) | (lum(rgb) < 110)) & ~faceS & ~ears
    head = (m > 20) & (YY < 664) & ~neck & (XX < 1082)
    head &= (YY < 470) | faceS | ears | hairc
    face = faceS & (YY > 172)
    hsvl = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV).astype(int)
    Ll = lum(rgb)
    faceIn = ((np.abs(XX - 880) / 131.0) ** 4 + (np.abs(YY - 398) / 234.0) ** 4 <= 1) | ((np.abs(XX - 893) / 121.0) ** 4 + (np.abs(YY - 398) / 236.0) ** 4 <= 1)
    hair = head & ~ears & ~faceIn & ((Ll < 75) | ((hsvl[..., 1] < 120) & (Ll < 150)))
    hair = ndi.binary_opening(hair, iterations=1)
    return build('long', rgb, m, head, hair, {
        'eyeL': ('dark', (868, 215, 893, 242), 70, 4),
        'eyeR': ('dark', (906, 215, 932, 242), 70, 4),
        'brow': ('dark', (862, 192, 934, 220), 120, 3),
        'lips': ('grab', (776, 490, 996, 600), 1),
    }, hand={'box': (636, 945, 752, 1065), 'wrist': [694, 955], 'cut_y': 950},
        ring=10, neck=(890, 632), skin={'light': (840, 400), 'mid': (900, 450), 'dark': (990, 420), 'arm': (690, 800)})


def girl():
    rgb, m = load('girl_ref')
    orig, m0 = rgb.copy(), m.copy()
    rgb = rgb.copy(); m = m.copy()
    cx = 634
    # 1) the held flower covers her lower-left: rebuild it from her mirrored right side
    zone = ellipse(333, 990, 200, 200) & (XX < 540)
    r, g, b = [rgb[..., i].astype(int) for i in range(3)]
    petal = (b > 138) & (r > 185) & (r - b < 85)
    centre = (r > 200) & (g > 70) & (g < 170) & (b < 90) & ellipse(330, 990, 70, 70)
    stem = (g > r - 20) & (YY > 1040)
    flower = zone & (petal | centre | stem)
    flower = ndi.binary_closing(flower, iterations=4)
    flower = ndi.binary_fill_holes(flower)
    flower = ndi.binary_opening(flower, iterations=2)
    flower = ndi.binary_dilation(largest(flower), iterations=5) & zone
    gc = grabcut(rgb, (140, 830, 528, 1110))
    flower |= ndi.binary_dilation(gc, iterations=4) & zone
    clip_m = ellipse(741, 392, 62, 60)
    clip_px = clip_m & (r > 180) & (g > 150) & (b < 120)
    clip_px = ndi.binary_dilation(clip_px, iterations=4)
    # keep the original clip as an accessory sprite
    ca = soft(clip_px & (m > 30), 0.8)
    cim, coff = sprite(rgb, np.minimum(ca, m))
    save(cim, f'{OUT}/girl/clip.png')
    Image.fromarray((flower * 255).astype(np.uint8)).save(f'{SEG}/girl_flowermask.png')
    quad = np.clip((YY - 832) / 26.0, 0, 1) * np.clip((cx + 6 - XX) / 22.0, 0, 1)
    clipw = ndi.gaussian_filter(clip_m.astype(np.float32), 3)
    for wmap in (quad, clipw):
        region = wmap > 0.001
        ys, xs = np.where(region)
        xm = np.clip(2 * cx - xs, 0, N - 1)
        w = wmap[ys, xs]
        rgb[ys, xs] = (rgb[ys, xm] * w[:, None] + rgb[ys, xs] * (1 - w[:, None])).astype(np.uint8)
        m[ys, xs] = (m[ys, xm] * w + m[ys, xs] * (1 - w)).astype(np.uint8)
    chin = 1042 - ((XX - 640) / 165.0) ** 2 * 55
    neck = (XX > 468) & (XX < 802) & (YY > chin + 1)
    shirt = (rgb[..., 0] > 170) & (rgb[..., 1] > 110) & (rgb[..., 2] < 110) & (YY > 990)
    head = (m > 20) & (YY < 1066) & ~neck & ~shirt
    head = largest(head)
    core = ellipse(634, 790, 285, 245)
    ears = ellipse(305, 756, 40, 70) | ellipse(962, 762, 40, 66)
    hair = head & ~core & ~ears & (lum(rgb) < 150) & hairish(rgb, (226, 170, 130), 26)
    hair = ndi.binary_closing(hair, iterations=2) & head & ~ears

    def extras(meta, rgb_, m_):
        meta['clip'] = {'x': coff[0], 'y': coff[1], 'w': cim.width, 'h': cim.height}
    meta = build('girl', rgb, m, head, hair, {
        'eyeL': ('grab', (392, 668, 558, 738), 5),
        'eyeR': ('grab', (720, 672, 884, 742), 5),
        'browL': ('dark', (508, 516, 580, 556), 105, 2),
        'browR': ('dark', (700, 516, 780, 556), 105, 2),
        'lips': ('grab', (488, 800, 786, 976), 1),
    }, neck=(640, 1040), skin={'light': (480, 620), 'mid': (640, 650), 'dark': (820, 900), 'arm': (640, 1060)},
        extras=extras, frgb=orig, fm0=m0)
    return meta




def girl2():
    """New 2D girl (replaces the clay girl)."""
    global N, YY, XX
    rgb = np.array(Image.open(f'{REF}/girl2_ref.jpg').convert('RGB'))
    m = np.array(Image.open(f'{SEG}/girl2_ref_isnet-general-use.png').convert('L'))
    N = rgb.shape[0]
    YY, XX = np.mgrid[0:N, 0:N]
    orig, m0 = rgb.copy(), m.copy()
    cx = 588
    # convex silhouette for the bob haircut (hair is as orange as the sky)
    clip_zone = (YY < 432) & (XX > 600) & (XX < 712)
    top = largest((m > 100) & (YY < 930) & ~clip_zone & (XX > 220) & (XX < 960))
    pts = np.column_stack(np.where(top))[:, ::-1].astype(np.int32)
    hull = cv2.convexHull(pts)
    hm = np.zeros(m.shape, np.uint8)
    cv2.fillPoly(hm, [hull.reshape(-1, 2)], 255)
    sil = (hm > 0) & (YY < 930)
    m = np.maximum(m, (sil * 255).astype(np.uint8))
    # flower clip kept as an accessory sprite
    cl = clip_zone & (YY > 350) & (m0 > 60)
    cim, coff = sprite(orig, np.minimum(soft(largest(cl), 0.7), m0))
    save(cim, f'{OUT}/girl/clip.png')
    # remove the clip from the head: copy mirrored hair-top region
    cw = ndi.gaussian_filter((clip_zone & (YY > 300)).astype(np.float32), 4)
    ys, xs = np.where(cw > 0.001)
    xm = np.clip(2 * cx - xs, 0, N - 1)
    w = cw[ys, xs]
    rgb[ys, xs] = (rgb[ys, xm] * w[:, None] + rgb[ys, xs] * (1 - w[:, None])).astype(np.uint8)
    m[ys, xs] = (m[ys, xm] * w + m[ys, xs] * (1 - w)).astype(np.uint8)
    # held flower hides her lower-left: rebuild it from her own right side (mirror)
    y0 = np.interp(XX, [0, 440, 500, N], [764, 764, 840, 840])
    wq = np.clip((YY - y0 + 8) / 16.0, 0, 1) * (XX < cx)
    ys, xs = np.where(wq > 0.001)
    xm = np.clip(2 * cx - xs, 0, N - 1)
    w = wq[ys, xs]
    rgb[ys, xs] = (rgb[ys, xm] * w[:, None] + rgb[ys, xs] * (1 - w[:, None])).astype(np.uint8)
    m[ys, xs] = (m[ys, xm] * w + m[ys, xs] * (1 - w)).astype(np.uint8)
    chin = 992 - ((XX - 600) / 125.0) ** 2 * 36
    neck = (XX > 470) & (XX < 730) & (YY > chin)
    head = (m > 30) & (YY < 948) & ~neck
    head |= (m > 30) & (YY >= 948) & (YY < 1000) & (XX > 470) & (XX < 730) & ~neck
    head = largest(head)
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
    core = ellipse(cx, 760, 262, 222) | ((YY > 760) & (XX > 440) & (XX < 750))
    ears = ellipse(304, 708, 30, 52) | ellipse(879, 715, 30, 52)
    H_, S_ = hsv[..., 0].astype(int), hsv[..., 1].astype(int)
    nonline = (lum(rgb) > 105) & head
    labf, _ = ndi.label(nonline)
    lim = (np.abs(XX - 590) / 274.0) ** 2.6 + (np.abs(YY - 748) / 262.0) ** 2.6 <= 1
    facec = ndi.binary_fill_holes((labf == labf[640, 588]) & lim) & head
    bangs = facec & (YY < 505)
    hair = (head & ~facec & ~ears) | bangs
    print('girl face px', int(facec.sum()), 'hair px', int(hair.sum()))

    hsv3 = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV).astype(np.float32)
    glow = head & ~ndi.binary_dilation(hair, iterations=2) & (hsv3[..., 0] >= 16) & (hsv3[..., 0] <= 34) & (hsv3[..., 1] > 60) & (lum(rgb) > 120)
    gw = np.clip(ndi.gaussian_filter(glow.astype(np.float32), 5.0) * 1.3, 0, 1)
    tgtH, tgtS = 12.0, 112.0
    hsv3[..., 0] = hsv3[..., 0] * (1 - gw) + tgtH * gw
    hsv3[..., 1] = hsv3[..., 1] * (1 - gw) + np.minimum(hsv3[..., 1], tgtS) * gw
    rgb = cv2.cvtColor(np.clip(hsv3, 0, 255).astype(np.uint8), cv2.COLOR_HSV2RGB)

    def extras(meta, rgb_, m_):
        meta['clip'] = {'x': coff[0], 'y': coff[1], 'w': cim.width, 'h': cim.height}
        meta['style'] = '2d'
    meta = build('girl', rgb, m, head, hair, {
        'eyeL': ('grab', (356, 652, 508, 718), 3),
        'eyeR': ('grab', (662, 652, 810, 718), 3),
        'browL': ('dark', (474, 500, 534, 538), 110, 2),
        'browR': ('dark', (644, 500, 714, 538), 110, 2),
        'lips': ('grabred', (448, 768, 742, 950), 3),
    }, neck=(600, 990), skin={'light': (600, 600), 'mid': (600, 955), 'dark': (820, 640), 'arm': (600, 955)},
        extras=extras, ring=5)
    # her own fist (the stem she holds is painted out with her skin tone)
    box = (298, 1040, 452, 1200)
    hm2 = np.zeros(m0.shape, bool)
    hm2[box[1]:box[3], box[0]:box[2]] = m0[box[1]:box[3], box[0]:box[2]] > 60
    r, g, b = [orig[..., i].astype(int) for i in range(3)]
    petal = (b > 150) & (r > 200) & (YY < 1060)
    hm2 &= ~petal
    hsv2 = cv2.cvtColor(orig, cv2.COLOR_RGB2HSV).astype(int)
    skinlike = (hsv2[..., 0] < 22) & (hsv2[..., 1] > 50) & (hsv2[..., 1] < 175) & (hsv2[..., 2] > 120)
    darkline = lum(orig) < 90
    hm2 &= skinlike | darkline
    hm2 = largest(ndi.binary_opening(ndi.binary_closing(hm2, iterations=3), iterations=3))
    hm2 = ndi.gaussian_filter(hm2.astype(np.float32), 3) > 0.5
    stem = hm2 & (g > r - 25) & (r < 150)
    stem = ndi.binary_dilation(stem, iterations=2) & hm2
    hand_rgb = orig.copy()
    skin = np.median(orig[hm2 & ~stem & (lum(orig) > 150)], 0)
    hand_rgb[stem] = skin
    him, hoff = sprite(hand_rgb, np.minimum(soft(hm2, 0.8), m0))
    save(him, f'{OUT}/girl/hand.png')
    meta['hand'] = {'x': hoff[0], 'y': hoff[1], 'w': him.width, 'h': him.height, 'wrist': [392, 1200], 'up': True}
    json.dump(meta, open(f'{OUT}/girl/meta.json', 'w'), indent=1)


if __name__ == '__main__':
    import sys
    os.makedirs(OUT + '/girl', exist_ok=True)
    which = sys.argv[1:] or ['cody', 'long', 'girl2']
    for w in which:
        globals()[w]()
