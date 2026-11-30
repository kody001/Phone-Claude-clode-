"""Cut the channel mascot out of the uploaded image (unchanged pixels) into rig layers."""
import numpy as np, cv2, json
from PIL import Image

src = np.asarray(Image.open('assets/mascot/original.jpg').convert('RGB')).astype(np.float32)
H, W, _ = src.shape
r, g, b = src[..., 0], src[..., 1], src[..., 2]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

# 1) background model: quadratic surface fit over clearly-blue pixels
cand = (b > 150) & (b - r > 70) & (g > 100) & (g < 160)
idx = np.argwhere(cand)[::37]
X = np.stack([np.ones(len(idx)), idx[:, 1], idx[:, 0], idx[:, 1] ** 2, idx[:, 0] ** 2, idx[:, 0] * idx[:, 1]], 1) / 1.0
Xn = X / np.array([1, W, H, W * W, H * H, W * H])
bg = np.zeros_like(src)
A_full = np.stack([np.ones(H * W), xx.ravel() / W, yy.ravel() / H, (xx.ravel() / W) ** 2, (yy.ravel() / H) ** 2, xx.ravel() * yy.ravel() / (W * H)], 1)
for c in range(3):
    coef, *_ = np.linalg.lstsq(Xn, src[idx[:, 0], idx[:, 1], c], rcond=None)
    bg[..., c] = (A_full @ coef).reshape(H, W)

# 2) alpha from distance to background (denoised)
d = np.linalg.norm(cv2.GaussianBlur(src, (3, 3), 0) - bg, axis=2)
alpha = np.clip((d - 22) / (75 - 22), 0, 1)
# keep the main character component only
m = (alpha > 0.5).astype(np.uint8)
n, lab, stats, _ = cv2.connectedComponentsWithStats(m, 8)
keep = np.zeros_like(m)
for i in range(1, n):
    if stats[i, cv2.CC_STAT_AREA] > 400:
        keep[lab == i] = 1
keep = cv2.dilate(keep, np.ones((5, 5), np.uint8))
alpha = alpha * keep
# un-mix background from edge pixels
a3 = np.maximum(alpha[..., None], 1e-3)
fg = np.clip((src - (1 - alpha[..., None]) * bg) / a3, 0, 255)
fg = np.where(alpha[..., None] > 0.97, src, fg)

def skin(px):
    return (px[..., 0] > 170) & (px[..., 1] > 120) & (px[..., 0] - px[..., 2] > 45)

# 3) head mask: everything above the shoulders + chin down to its outline per column
head = np.zeros((H, W), bool)
head[:387, :] = True
sk = skin(src)
for x in range(600, 800):
    col = np.where(sk[360:406, x])[0]
    if len(col):
        head[:360 + col.max() + 5, x] = True
head &= alpha > 0.02

# 4) torso: rows 384..652, keep wide runs (drops the separate arm/leg strokes)
torso = np.zeros((H, W), bool)
solid = alpha > 0.35
for y in range(380, 656):
    row = solid[y]
    xs = np.where(row)[0]
    if not len(xs):
        continue
    runs = np.split(xs, np.where(np.diff(xs) > 1)[0] + 1)
    for run in runs:
        if run[-1] - run[0] > 22:
            torso[y, run[0]:run[-1] + 1] = True
torso = cv2.morphologyEx(torso.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)).astype(bool)
torso_soft = cv2.GaussianBlur(torso.astype(np.float32), (3, 3), 0)
torso_alpha = np.minimum(alpha, torso_soft)
# fill the region hidden under the chin so small head moves don't open a hole
under = head & (yy >= 380) & (xx > 612) & (xx < 790)
torso_rgb = src.copy()
for x in range(613, 790):
    ys = np.where(under[:, x])[0]
    if not len(ys):
        continue
    yb = ys.max() + 6
    torso_rgb[ys.min():yb, x] = src[yb, x]
torso_rgb = np.where(under[..., None], cv2.GaussianBlur(torso_rgb, (0, 0), 1.0), torso_rgb)
torso_rgb = np.where(torso_alpha[..., None] > 0.97, torso_rgb, fg)
torso_alpha = np.where(under, 1.0, torso_alpha)
torso_alpha[:378] = 0
torso_alpha[:, :598] = 0
torso_alpha[:, 801:] = 0
torso_alpha[650:, :] = np.where(torso_alpha[650:] > 0, torso_alpha[650:], 0)

head_alpha = np.where(head, alpha, 0)

def save(rgb, a, box, name):
    x0, y0, x1, y1 = box
    out = np.dstack([rgb[y0:y1, x0:x1], a[y0:y1, x0:x1, None] * 255]).astype(np.uint8)
    Image.fromarray(out, 'RGBA').save(f'assets/mascot/{name}.png')

HB = (585, 110, 815, 410)
TB = (585, 375, 815, 660)

# 5) clean-face variants (inpaint features so new ones can be drawn in the same style)
keepskin = (sk & ~cv2.dilate((np.linalg.norm(src - cv2.GaussianBlur(src, (0, 0), 6), axis=2) > 18).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)).astype(np.float32)
num = cv2.GaussianBlur(src * keepskin[..., None], (0, 0), 9)
den = cv2.GaussianBlur(keepskin, (0, 0), 9)[..., None]
smooth_skin = num / np.maximum(den, 1e-4)
def inpaint_rects(img, rects, rad=5):
    mask = np.zeros((H, W), np.float32)
    for (x0, y0, x1, y1) in rects:
        cv2.ellipse(mask, ((x0 + x1) // 2, (y0 + y1) // 2), ((x1 - x0) // 2, (y1 - y0) // 2), 0, 0, 360, 1.0, -1)
    mask = cv2.GaussianBlur(mask, (0, 0), 2.0)[..., None]
    return img * (1 - mask) + smooth_skin * mask

MOUTH = [(646, 325, 766, 370)]
BROWS = [(626, 242, 682, 265), (710, 242, 764, 265)]
EYES = [(633, 259, 682, 283), (705, 259, 754, 283)]
variants = {
    'head': [],
    'head_nomouth': MOUTH,
    'head_nobrows': BROWS,
    'head_nofeat': MOUTH + BROWS,
    'head_noeyes': EYES,
    'head_blank': MOUTH + BROWS + EYES,
}
for name, rects in variants.items():
    rgb = inpaint_rects(src, rects, 7) if rects else src.copy()
    rgb = np.where(alpha[..., None] > 0.97, rgb, fg)
    save(rgb, head_alpha, HB, name)
save(torso_rgb, torso_alpha, TB, 'torso')
Image.fromarray(np.dstack([fg, alpha[..., None] * 255]).astype(np.uint8), 'RGBA').save('assets/mascot/cutout_full.png')

skin_col = src[300:320, 640:655].reshape(-1, 3).mean(0)
rig = {
    'head': {'file': 'head.png', 'x': HB[0], 'y': HB[1]},
    'torso': {'file': 'torso.png', 'x': TB[0], 'y': TB[1]},
    'neck': [700, 396], 'shoulderL': [613, 416], 'shoulderR': [788, 416],
    'hipL': [663, 640], 'hipR': [734, 640],
    'eyeL': [660, 273], 'eyeR': [730, 273], 'browL': [652, 253], 'browR': [737, 253],
    'mouth': [698, 346], 'skin': [int(v) for v in skin_col],
    'line': '#0b1220', 'limbWidth': 7.5,
    'armLen': [118, 112], 'legLen': 112,
}
json.dump(rig, open('assets/mascot/rig.json', 'w'), indent=1)
print('skin', skin_col, 'done')
