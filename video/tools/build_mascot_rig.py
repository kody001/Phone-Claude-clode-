"""Cut the channel mascot (Elon stickman) into animatable layers WITHOUT redrawing him.

Head, hair, face and suit are the original pixels (blue background keyed out).
Arms, hands and legs are thin black strokes in the original; they are re-drawn as
strokes that trace the original centre-lines exactly, so they can bend while the
hands stay attached. Face parts (brows, mouth, eyes) get their own patches so the
mascot can blink, raise/lower brows and change mouth shape; the neutral face uses
the untouched original pixels.
"""
import json, sys, numpy as np, cv2
from PIL import Image

SRC = sys.argv[1]
OUT = sys.argv[2]
im = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32)
H, W, _ = im.shape
OX, OY = 698, 766          # rig origin: between the feet, on the ground

# ---------- 1. key out the blue background (with colour un-mixing) ----------
b = im[..., 2] - np.maximum(im[..., 0], im[..., 1])
bgm = b > 30
mask = cv2.dilate((~bgm).astype(np.uint8) * 255, np.ones((7, 7), np.uint8))
bg = cv2.inpaint(im.astype(np.uint8), mask, 9, cv2.INPAINT_TELEA).astype(np.float32)
bg = cv2.GaussianBlur(bg, (0, 0), 5)
bb = bg[..., 2] - np.maximum(bg[..., 0], bg[..., 1])
alpha = 1 - np.clip(b / np.maximum(bb, 1), 0, 1)
alpha = np.clip((alpha - 0.06) / 0.88, 0, 1)
a3 = alpha[..., None]
fg = np.clip((im - (1 - a3) * bg) / np.maximum(a3, 1e-3), 0, 255)
fg[alpha < 0.02] = 0
# keep only the character (largest connected blob) - drops JPEG noise in the background
blob = (alpha > 0.25).astype(np.uint8)
n, lab, stats, _ = cv2.connectedComponentsWithStats(blob, 8)
main = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
keep = cv2.dilate((lab == main).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
alpha = alpha * keep
alpha[alpha < 0.03] = 0
# crisper silhouette edges (the source is a soft JPEG)
alpha = np.clip((alpha - 0.12) / 0.7, 0, 1)
alpha = alpha * alpha * (3 - 2 * alpha)

yy, xx = np.mgrid[0:H, 0:W]

# ---------- 2. masks for head / torso ----------
chin = 404 - 0.00356 * (xx - 697) ** 2          # lower edge of the head outline
head_mask = (yy < np.maximum(chin, 0) + 1) & (yy < 405)
head_mask &= ~((yy > 385) & ((xx < 628) | (xx > 768)))   # shoulders belong to torso

dark = alpha > 0.35
torso_mask = ((~head_mask) | ((yy > chin - 4) & (xx > 630) & (xx < 765))) & (yy < 652)
# remove free-hanging arm pixels (left of / right of the jacket edge)
for y in range(440, 660):
    row = dark[y]
    # left: find jacket left edge = start of the run that reaches x=650
    xs = np.where(row[540:700])[0] + 540
    if len(xs) == 0:
        continue
    # runs
    runs = []
    s = xs[0]; p = xs[0]
    for x in xs[1:]:
        if x != p + 1:
            runs.append((s, p)); s = x
        p = x
    runs.append((s, p))
    jacket = [r for r in runs if r[1] >= 640]
    if jacket and len(runs) > 1:
        jl = jacket[0][0]
        torso_mask[y, :max(jl - 1, 0)] = False
    xs = np.where(row[700:860])[0] + 700
    if len(xs) == 0:
        continue
    runs = []
    s = xs[0]; p = xs[0]
    for x in xs[1:]:
        if x != p + 1:
            runs.append((s, p)); s = x
        p = x
    runs.append((s, p))
    jacket = [r for r in runs if r[0] <= 760]
    if jacket and len(runs) > 1:
        jr = jacket[0][1]
        torso_mask[y, jr + 2:] = False
# legs below the jacket hem
hem = np.full(W, 649)
torso_mask &= ~((yy > 646) & (((xx > 648) & (xx < 676)) | ((xx > 720) & (xx < 748))))
torso_mask &= (yy <= 650)

def save_layer(mask, name, rgb=fg, extra_alpha=None):
    a = alpha * mask
    if extra_alpha is not None:
        a = a * extra_alpha
    ys, xs = np.where(a > 0.004)
    x0, x1, y0, y1 = xs.min() - 2, xs.max() + 3, ys.min() - 2, ys.max() + 3
    rgba = np.dstack([rgb, a * 255])[y0:y1, x0:x1].astype(np.uint8)
    Image.fromarray(rgba).save(f'{OUT}/{name}.png')
    return {'file': f'{name}.png', 'x': int(x0 - OX), 'y': int(y0 - OY), 'w': int(x1 - x0), 'h': int(y1 - y0)}

layers = {}

# neck filler (skin) in the torso layer, hidden under the chin; shows only when the head tilts
skin = np.array([236, 190, 160], np.float32)
torso_rgb = fg.copy()
neck = (yy > chin - 18) & (yy <= chin - 4) & (xx > 648) & (xx < 748) & (yy < 402)
torso_rgb[neck] = skin
alpha_t = alpha.copy()
alpha[neck] = np.maximum(alpha[neck], 1.0)
layers['torso'] = save_layer(torso_mask | neck, 'torso', rgb=torso_rgb)
alpha = alpha_t

# ---------- 3. head with face parts removed (for expressions) ----------
head_rgb = fg.copy()
def inpaint(rgb, m, r=5):
    return cv2.inpaint(np.clip(rgb, 0, 255).astype(np.uint8), m.astype(np.uint8) * 255, r, cv2.INPAINT_TELEA).astype(np.float32)

mouth_box = (648, 329, 750, 368)
browL_box = (626, 240, 682, 263)
browR_box = (706, 240, 765, 263)
eyeL_box = (636, 262, 679, 287)
eyeR_box = (709, 262, 752, 287)

def box_mask(bx, pad=0):
    x0, y0, x1, y1 = bx
    return (xx >= x0 - pad) & (xx < x1 + pad) & (yy >= y0 - pad) & (yy < y1 + pad)

# "clean" face: only the mouth / brow STROKES are painted over with skin (stroke-shaped masks,
# so nose shading and cheek colour around them are untouched)
skin_ref = cv2.GaussianBlur(head_rgb, (0, 0), 9)
lum = head_rgb.mean(-1)
dark_rel = (skin_ref.mean(-1) - lum) > 14          # noticeably darker than local skin
def stroke_mask(bx, grow=3):
    m = box_mask(bx) & dark_rel
    m = cv2.dilate(m.astype(np.uint8), np.ones((2 * grow + 1, 2 * grow + 1), np.uint8)) > 0
    return m & box_mask(bx, pad=grow)
mouth_m = stroke_mask(mouth_box, 4)
brow_m = stroke_mask(browL_box, 4) | stroke_mask(browR_box, 4)
clean_m = mouth_m | brow_m
clean_rgb = inpaint(head_rgb, clean_m, 9)
clean_rgb = cv2.GaussianBlur(clean_rgb, (0, 0), 1.2) * clean_m[..., None] + head_rgb * (~clean_m[..., None])
layers['head'] = save_layer(head_mask, 'head_clean', rgb=clean_rgb)
layers['head_original'] = save_layer(head_mask, 'head_original', rgb=head_rgb)

def feather(bx, f=4):
    x0, y0, x1, y1 = bx
    d = np.minimum.reduce([xx - x0, x1 - 1 - xx, yy - y0, y1 - 1 - yy]).astype(np.float32)
    return np.clip(d / f, 0, 1)

def patch(bx, rgb, name, f=4, a=None):
    x0, y0, x1, y1 = bx
    fa = feather(bx, f) if a is None else a
    sub = np.dstack([rgb, fa * 255])[y0:y1, x0:x1]
    Image.fromarray(np.clip(sub, 0, 255).astype(np.uint8)).save(f'{OUT}/{name}.png')
    return {'file': f'{name}.png', 'x': int(x0 - OX), 'y': int(y0 - OY), 'w': int(x1 - x0), 'h': int(y1 - y0)}

# original mouth patch (neutral smile) blended back over the clean face
layers['mouth_original'] = patch(mouth_box, head_rgb, 'mouth_original', 5)

# brows as cut-outs: alpha = how far the pixel is from the skin underneath
def cutout(bx, name, core):
    x0, y0, x1, y1 = bx
    S = clean_rgb
    d = np.linalg.norm(head_rgb - S, axis=-1)
    dc = np.linalg.norm(np.array(core, np.float32) - S, axis=-1)
    a = np.clip(d / np.maximum(dc, 1), 0, 1)
    a = np.clip((a - 0.08) / 0.8, 0, 1) * box_mask(bx)
    F = np.clip((head_rgb - (1 - a[..., None]) * S) / np.maximum(a[..., None], 1e-3), 0, 255)
    sub = np.dstack([F, a * 255])[y0:y1, x0:x1]
    Image.fromarray(sub.astype(np.uint8)).save(f'{OUT}/{name}.png')
    return {'file': f'{name}.png', 'x': int(x0 - OX), 'y': int(y0 - OY), 'w': int(x1 - x0), 'h': int(y1 - y0)}

layers['brow_l'] = cutout(browL_box, 'brow_l', (115, 72, 40))
layers['brow_r'] = cutout(browR_box, 'brow_r', (115, 72, 40))

# closed-eye skin patches (eye painted over with skin; lid line drawn in code)
eyes_m = box_mask(eyeL_box) | box_mask(eyeR_box)
eyes_clean = inpaint(clean_rgb, eyes_m, 6)
layers['eyelid_l'] = patch(eyeL_box, eyes_clean, 'eyelid_l', 3)
layers['eyelid_r'] = patch(eyeR_box, eyes_clean, 'eyelid_r', 3)

# ---------- 4. limb centre-lines traced from the original (rig coordinates) ----------
def P(pts):
    return [[round(x - OX, 1), round(y - OY, 1)] for x, y in pts]

rig = {
    'source': 'elon_reference.jpg',
    'origin': [OX, OY],
    'layers': layers,
    'stroke': {'color': '#0d0d12', 'arm': 9.0, 'leg': 9.5, 'thumb': 7.0},
    'skin': '#ecbea0',
    'lidColor': '#4a2c20',
    'headPivot': [697 - OX, 398 - OY],
    'hip': [697 - OX, 640 - OY],
    'arms': {
        'l': {'shoulder': [622 - OX, 422 - OY],
              'neutral': P([(622, 422), (611, 444), (603, 462), (597, 477), (591, 493), (586, 510), (582, 528),
                            (579, 546), (577, 564), (576, 582), (575.5, 600), (575, 618), (575, 636), (576, 648)]),
              'thumb': P([(579, 606), (583, 617), (585, 628)])},
        'r': {'shoulder': [772 - OX, 422 - OY],
              'neutral': P([(772, 422), (782, 442), (790, 460), (797, 476), (802, 492), (807, 510), (811, 528),
                            (814, 546), (816, 564), (817.5, 582), (818.5, 600), (819, 618), (818, 636), (814, 650)]),
              'thumb': P([(815, 606), (810, 617), (807.5, 628)])},
    },
    'legs': {
        'l': {'hip': [664 - OX, 638 - OY],
              'neutral': P([(664, 638), (663, 650), (660, 668), (657, 690), (655.5, 710), (655, 730), (656, 750), (655, 757)]),
              'foot': P([(655, 757), (636, 762), (617, 765)])},
        'r': {'hip': [729 - OX, 638 - OY],
              'neutral': P([(729, 638), (731, 650), (734, 668), (737, 690), (739.5, 710), (740, 730), (740, 750), (741, 757)]),
              'foot': P([(741, 757), (760, 762), (779, 765)])},
    },
    'face': {
        'mouth': [697 - OX, 347 - OY], 'mouthW': 76, 'mouthColor': '#4a2a1e',
        'eyeL': [658 - OX, 275 - OY], 'eyeR': [731 - OX, 275 - OY], 'eyeW': 36,
        'browL': [654 - OX, 254 - OY], 'browR': [735 - OX, 254 - OY],
    },
}
json.dump(rig, open(f'{OUT}/rig.json', 'w'), indent=1)
print(json.dumps(layers, indent=0))
