"""Girl reference -> layers. The flower in the original covers part of her lower-left face; that part is filled
from her own right side (mirror image about the face's centre line), so every pixel is still her own."""
import cv2, numpy as np, json
OUT = 'assets/chars/'; AX = 589
im = cv2.imread('assets/cut/girl_full.png', cv2.IMREAD_UNCHANGED).astype(np.float32); H, W = im.shape[:2]
yy, xx = np.mgrid[0:H, 0:W]
mir = im[:, ::-1]; shift = 2 * AX - (W - 1)       # mirrored image, aligned so x -> 2*AX - x
mir = np.roll(mir, shift, axis=1)
poly = np.array([(90, 790), (240, 782), (300, 768), (395, 770), (418, 795), (428, 826), (462, 824), (484, 838), (487, 905),
                 (483, 960), (470, 1005), (460, 1060), (90, 1060)], np.int32)
fl = np.zeros((H, W), np.uint8); cv2.fillPoly(fl, [poly], 255)
flm = cv2.GaussianBlur(fl.astype(np.float32) / 255, (0, 0), 2.5)[..., None]
rep = im * (1 - flm) + mir * flm
bgr, al = rep[..., :3], rep[..., 3] / 255
# remove the yellow sunset glow from her face skin (keeps lines, blush, eyes, lips: only yellow-shifted skin is corrected)
_lab = cv2.cvtColor(np.clip(bgr, 0, 255).astype(np.uint8), cv2.COLOR_BGR2LAB).astype(np.float32)
_hsv = cv2.cvtColor(np.clip(bgr, 0, 255).astype(np.uint8), cv2.COLOR_BGR2HSV).astype(np.float32)
Lb, Ab, Bb = _lab[..., 0], _lab[..., 1], _lab[..., 2]
fo = np.zeros((H, W), np.float32); cv2.ellipse(fo, (589, 748), (300, 318), 0, 0, 360, 1.0, -1); fo = cv2.GaussianBlur(fo, (0, 0), 4)
w = np.clip((Bb - 160) / 20, 0, 1) * (Lb > 120) * (_hsv[..., 1] < 178) * fo
w = cv2.GaussianBlur(w, (0, 0), 1.5)
_lab[..., 2] = Bb - (Bb - 158) * w
_lab[..., 1] = Ab + (146 - Ab) * w * 0.9
_lab[..., 0] = Lb - (Lb - 188) * w * 0.85
bgr = cv2.cvtColor(np.clip(_lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR).astype(np.float32)
# chin / bottom contour (right side measured, left mirrored)
R = [(589, 1000), (620, 996), (650, 985), (700, 968), (750, 953), (800, 943), (840, 931), (870, 936), (900, 946), (935, 952)]
pts = sorted([(2 * AX - x, y) for x, y in R] + R)
cy = np.interp(np.arange(W), [p[0] for p in pts], [p[1] for p in pts])
keep = (yy < cy[xx]) & (xx > 232) & (xx < 946) & (yy > 352)
keep = cv2.GaussianBlur(keep.astype(np.float32), (0, 0), 1.0)
# hair clip (yellow flower on top) as its own layer
clip = np.zeros((H, W), np.float32); clip[352:418, 612:700] = 1
clip = clip * (yy < 412)
hsv = cv2.cvtColor(np.clip(bgr, 0, 255).astype(np.uint8), cv2.COLOR_BGR2HSV).astype(np.float32)
Hh, S, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]
L = 0.299 * bgr[..., 2] + 0.587 * bgr[..., 1] + 0.114 * bgr[..., 0]
headA = al * keep * (1 - clip * (yy < 405))
def save(name, rgba):
    a = rgba[..., 3]; ys, xs = np.nonzero(a > 3); X0, X1, Y0, Y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    cv2.imwrite(OUT + name + '.png', rgba[Y0:Y1, X0:X1]); return [int(X0), int(Y0), int(X1 - X0), int(Y1 - Y0)]
# features
brows = [(476, 503, 534, 536), (646, 502, 702, 536)]
brow_m = np.zeros((H, W), np.float32)
for (x0, y0, x1, y1) in brows: brow_m[y0:y1, x0:x1] = (L[y0:y1, x0:x1] < 110)
brow_m = cv2.GaussianBlur(cv2.dilate(brow_m, np.ones((5, 5), np.uint8)), (0, 0), 0.8)
eyes = [(362, 655, 515, 724), (662, 650, 826, 724)]
skinL = np.median(L[600:640, 450:720])
eye_m = np.zeros((H, W), np.float32)
for (x0, y0, x1, y1) in eyes:
    sub = bgr[y0:y1, x0:x1]; d = np.abs(L[y0:y1, x0:x1] - skinL)
    m = (d > 38).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    cnts, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    m2 = np.zeros_like(m); cv2.drawContours(m2, [c for c in cnts if cv2.contourArea(c) > 15], -1, 1, -1)
    eye_m[y0:y1, x0:x1] = m2
eye_m = cv2.GaussianBlur(cv2.dilate(eye_m, np.ones((5, 5), np.uint8)), (0, 0), 0.8)
hole = cv2.dilate(((brow_m > 0.05) | (eye_m > 0.05)).astype(np.uint8) * 255, np.ones((7, 7), np.uint8))
base = cv2.inpaint(np.clip(bgr, 0, 255).astype(np.uint8), hole, 9, cv2.INPAINT_TELEA).astype(np.float32)
# lips: red or dark outline inside the box
x0, y0, x1, y1 = 452, 770, 738, 952
R_, G_ = bgr[y0:y1, x0:x1, 2], bgr[y0:y1, x0:x1, 1]
m = (((R_ - G_) > 75) | (L[y0:y1, x0:x1] < 70)).astype(np.uint8)
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(m); big = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]); m = (lab == big).astype(np.uint8)
cnts, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); m2 = np.zeros_like(m); cv2.drawContours(m2, cnts, -1, 1, -1)
lip = np.zeros((H, W), np.float32); lip[y0:y1, x0:x1] = m2
low = lip * (yy > 862); low = cv2.GaussianBlur(low, (0, 0), 0.8)
# hair mask (for recolouring): everything on the head outside her face outline (measured on her right side, mirrored),
# except the ears; plus the dark fringe tufts on the forehead
RB = [(640, 476), (700, 486), (760, 503), (800, 532), (825, 575), (838, 620), (848, 660), (855, 700), (866, 760), (870, 800),
      (872, 840), (868, 880), (856, 910), (840, 928), (800, 943), (750, 953), (700, 968), (650, 985), (620, 996)]
fpoly = [(589, 474)] + RB + [(589, 1000)] + [(2 * AX - x, y) for x, y in reversed(RB)]
facep = np.zeros((H, W), np.uint8); cv2.fillPoly(facep, [np.array(fpoly, np.int32)], 1)
ears = np.zeros((H, W), np.uint8)
for ex in (878, 2 * AX - 878): cv2.ellipse(ears, (ex, 709), (27, 47), 0, 0, 360, 1, -1)
tufts = (S > 150) & (L < 200) & (yy < 492)
hair = ((facep == 0) & (ears == 0)) | tufts
hair = cv2.morphologyEx(hair.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)).astype(np.float32)
hair = cv2.GaussianBlur(hair, (0, 0), 1.2) * headA
pack = lambda img, a: np.dstack([img, np.clip(a, 0, 1) * 255]).clip(0, 255).astype(np.uint8)
# second pass: the leftover sunset rim light (bright / cream streaks on the temple, cheek edge and ears) is replaced by
# her surrounding skin colour (a local average of the normal skin around it), so the face reads as one even tone
_b = np.clip(base, 0, 255).astype(np.uint8); _l = cv2.cvtColor(_b, cv2.COLOR_BGR2LAB).astype(np.float32)
_sk = cv2.cvtColor(np.uint8([[[123, 167, 228]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
nothair = 1 - cv2.dilate((hair > 0.3).astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32)
lipz = np.zeros((H, W), np.float32); lipz[750:965, 432:758] = 1; lipz = cv2.GaussianBlur(lipz, (0, 0), 3)
wl = np.maximum(np.clip((_l[..., 0] - 186) / 10, 0, 1), np.clip((_l[..., 2] - _sk[2] - 4) / 8, 0, 1) * (_l[..., 0] > 150))
wl = cv2.GaussianBlur(wl * (hair < 0.97) * (1 - lipz) * (headA > 0.02), (0, 0), 1.0)  # reaches under the soft hair edge too
good = ((wl < 0.03) & (_l[..., 0] > 150) & (_l[..., 0] < 192) & (nothair > 0.5) & (headA > 0.5)).astype(np.float32)
fld = np.dstack([cv2.GaussianBlur(_l[..., c] * good, (0, 0), 14) for c in range(3)]) / (cv2.GaussianBlur(good, (0, 0), 14)[..., None] + 1e-4)
fld[cv2.GaussianBlur(good, (0, 0), 14) < 0.02] = _sk
_l = _l * (1 - wl[..., None]) + fld * wl[..., None]
base = cv2.cvtColor(np.clip(_l, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR).astype(np.float32)
hb = save('girl_head', pack(base, headA)); ox, oy = hb[0], hb[1]
rel = lambda r: [r[0] - ox, r[1] - oy, r[2], r[3]]
parts = {}
for i, (bx0, by0, bx1, by1) in enumerate(brows):
    one = np.zeros_like(brow_m); one[by0 - 4:by1 + 4, bx0 - 4:bx1 + 4] = brow_m[by0 - 4:by1 + 4, bx0 - 4:bx1 + 4]
    parts[f'brow{i}'] = rel(save(f'girl_brow{i}', pack(bgr, one * al)))
for i, (ex0, ey0, ex1, ey1) in enumerate(eyes):
    one = np.zeros_like(eye_m); one[ey0 - 4:ey1 + 4, ex0 - 4:ex1 + 4] = eye_m[ey0 - 4:ey1 + 4, ex0 - 4:ex1 + 4]
    parts[f'eye{i}'] = rel(save(f'girl_eye{i}', pack(bgr, one * al)))
parts['lowlip'] = rel(save('girl_lowlip', pack(bgr, low * al)))
cav = np.dstack([np.full((H, W), 40.), np.full((H, W), 30.), np.full((H, W), 95.)])
parts['cavity'] = rel(save('girl_cavity', pack(cav, low)))
hairbox = save('girl_hair', pack(base, hair)); parts['hair'] = rel(hairbox)
parts['clip'] = rel(save('girl_clip', pack(bgr, clip * al)))
sk = np.array([bgr[y, x] for (x, y) in [(589, 610), (500, 600), (680, 600), (600, 760), (420, 640), (760, 640)]]).mean(0)
skin = '#%02x%02x%02x' % (int(sk[2]), int(sk[1]), int(sk[0]))
meta = dict(head=hb, parts=parts, skin=skin, chin=[589 - ox, 1000 - oy],
            eyes=[[int((e[0] + e[2]) / 2) - ox, int((e[1] + e[3]) / 2) - oy] for e in eyes])
# free (open) hand for the women: the long-face man's relaxed hand, recoloured to her skin tone
hand = cv2.imread('assets/chars/longface_hand.png', cv2.IMREAD_UNCHANGED).astype(np.float32)
hl = 0.299 * hand[..., 2] + 0.587 * hand[..., 1] + 0.114 * hand[..., 0]
ref = np.median(hl[hand[..., 3] > 200]); k = (hl / ref)[..., None]
tint = np.clip(sk[None, None, :] * k, 0, 255)
a = hand[..., 3:4] / 255
ol = cv2.dilate((hand[..., 3] > 128).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32)
ol = cv2.GaussianBlur(ol, (0, 0), 0.7)[..., None]
line = np.array([30, 40, 90], np.float32)  # dark red-brown outline like her drawing
rgb = tint * a + line * (1 - a); A = np.maximum(a, ol)
cv2.imwrite(OUT + 'girl_hand.png', np.dstack([rgb, A * 255]).clip(0, 255).astype(np.uint8))
lm = json.load(open('assets/chars/meta_clay.json'))
meta['hand'] = lm['longface']['hand']; meta['wrist'] = [lm['longface']['wrist'][0] + 2, lm['longface']['wrist'][1] + 2]
json.dump(meta, open('assets/chars/meta_girl.json', 'w'), indent=1)
print(meta['head'], skin, parts)
