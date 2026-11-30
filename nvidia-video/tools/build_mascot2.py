"""Rig v2: cut the ORIGINAL arms (with hands) out of the artwork as pieces; body+head+legs stay original pixels."""
import numpy as np, cv2, json
from PIL import Image
full = np.asarray(Image.open('assets/mascot/cutout_full.png')).astype(np.float32)  # RGBA, background removed
H, W = full.shape[:2]
a = full[..., 3] / 255.0
solid = (a > 0.5).astype(np.uint8)
SPLIT = 471
# components below the shoulder split: arms separate from the suit there
lowr = solid.copy(); lowr[:SPLIT] = 0
n, lab, st, _ = cv2.connectedComponentsWithStats(lowr, 8)
def comp_at(x, y):
    l = lab[y, x]
    if l == 0:
        ys, xs = np.where(lab > 0); d = (xs - x) ** 2 + (ys - y) ** 2; i = d.argmin(); l = lab[ys[i], xs[i]]
    return l
lL, lR = comp_at(578, 560), comp_at(817, 560)
suit_lab = comp_at(700, 560)
assert lL != suit_lab and lR != suit_lab and lL != lR, (lL, lR, suit_lab)
armL = (lab == lL); armR = (lab == lR); body_core = (solid > 0) & ~armL & ~armR
# assign soft-edge pixels (alpha>0) to nearest of arm/body by distance
dL = cv2.distanceTransform((~armL).astype(np.uint8), cv2.DIST_L2, 3)
dR = cv2.distanceTransform((~armR).astype(np.uint8), cv2.DIST_L2, 3)
dB = cv2.distanceTransform((~body_core).astype(np.uint8), cv2.DIST_L2, 3)
yy, xx = np.mgrid[0:H, 0:W]
region = (a > 0) & (yy >= SPLIT - 1)
toL = region & (dL < dB) & (dL < dR) & (dL < 3)
toR = region & (dR < dB) & (dR < dL) & (dR < 3)
def save_piece(mask, name, y0=None, y1=None):
    m = mask.copy()
    if y0 is not None: m[:y0] = False
    if y1 is not None: m[y1:] = False
    ys, xs = np.where(m)
    bx0, by0, bx1, by1 = xs.min() - 1, ys.min() - 1, xs.max() + 2, ys.max() + 2
    out = full.copy(); out[..., 3] = np.where(m, full[..., 3], 0)
    Image.fromarray(out[by0:by1, bx0:bx1].astype(np.uint8), 'RGBA').save(f'assets/mascot/{name}.png')
    return [int(bx0), int(by0)]
# centerline helper
def center(mask, y):
    xs = np.where(mask[y])[0]
    return [float(xs.mean()), float(y)] if len(xs) else None
info = {}
for side, core, soft in (('L', armL, toL), ('R', armR, toR)):
    m = soft | core
    ys = np.where(m.any(1))[0]; top, bot = ys.min(), ys.max()
    # wrist: last row before the thumb splits off (two runs) scanning up from the hand
    wrist = None
    for y in range(bot, top, -1):
        xs = np.where(core[y])[0]
        if len(xs) and (np.diff(xs) > 1).sum() >= 1: wrist = y
    wrist = (wrist or bot - 50) - 2
    elbow = int(round(top + (wrist - top) * 0.47))
    P0 = center(core, top + 2); E0 = center(core, elbow); W0 = center(core, wrist)
    widths = [len(np.where(core[y])[0]) for y in range(top + 5, wrist - 5)]
    up = save_piece(m, f'arm{side}_up', None, elbow); lo = save_piece(m, f'arm{side}_lo', elbow, None)
    col = full[core][:, :3].mean(0)
    info[side] = {'P0': P0, 'E0': E0, 'W0': W0, 'top': int(top), 'bot': int(bot), 'elbow': elbow, 'wrist': int(wrist),
                  'up': up, 'lo': lo, 'width': float(np.median(widths)), 'color': '#%02x%02x%02x' % tuple(int(c) for c in col)}
body = full.copy(); body[..., 3] = np.where(toL | toR | armL | armR, 0, full[..., 3])
ys, xs = np.where(body[..., 3] > 0)
bb = [int(xs.min()) - 1, int(ys.min()) - 1, int(xs.max()) + 2, int(ys.max()) + 2]
Image.fromarray(body[bb[1]:bb[3], bb[0]:bb[2]].astype(np.uint8), 'RGBA').save('assets/mascot/body.png')
info['body'] = bb[:2]
json.dump(info, open('assets/mascot/rig2.json', 'w'), indent=1)
print(json.dumps(info, indent=1))
# verification: recomposite must equal the cutout exactly
comp = np.zeros_like(full)
def paste(img, off):
    im = np.asarray(Image.open(img)).astype(np.float32); h, w = im.shape[:2]
    reg = comp[off[1]:off[1] + h, off[0]:off[0] + w]
    al = im[..., 3:4] / 255.0
    reg[..., :3] = im[..., :3] * al + reg[..., :3] * (1 - al); reg[..., 3:4] = 255 * (al + reg[..., 3:4] / 255 * (1 - al))
paste('assets/mascot/body.png', bb)
for s in 'LR':
    paste(f'assets/mascot/arm{s}_up.png', info[s]['up']); paste(f'assets/mascot/arm{s}_lo.png', info[s]['lo'])
diff = np.abs(comp[..., 3] - full[..., 3]).max()
print('max alpha diff vs original cutout:', diff)
