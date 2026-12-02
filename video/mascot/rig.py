"""Split the mascot into an animatable rig WITHOUT redrawing anything.
body.png       = head + suit + legs exactly as drawn (arms lifted off; eyes/brows/mouth lifted off as sprites)
armL/R_up.png  = original upper arm pixels      armL/R_lo.png = original forearm + hand pixels (hand untouched)
feat_*.png     = original eye / brow / mouth artwork
rig.json       = pivots measured from the drawing (shoulder, elbow), sprite offsets."""
import cv2, numpy as np, json
src = cv2.imread('/tmp/claude-0/-home-user-Phone-Claude-clode-/4bdeeb00-afc9-552e-ba0a-3cd72572a6ba/scratchpad/mascot_src.jpg')
rgba = cv2.imread('mascot_rgba.png', cv2.IMREAD_UNCHANGED)
H, W = src.shape[:2]
fg = rgba[..., 3] > 0

# ---- arms: everything left/right of the suit from the shoulder down to the hands
arm = np.zeros((H, W), bool)
for y in range(430, 668):
    row = fg[y]
    xs = np.flatnonzero(np.diff(np.concatenate([[0], row.astype(int), [0]])))
    for a, b in zip(xs[::2], xs[1::2]):
        if b <= 612 or a >= 786:
            arm[y, a:b] = True
    if y < 468:  # where the arm runs over the shoulder line
        t = (468 - y) / 38.0
        L = int(round(613 + 6 * t)); R = int(round(784 - 6 * t))
        arm[y, :L] |= fg[y, :L]; arm[y, R:] |= fg[y, R:]
# soft alpha edge pixels just outside the hard mask belong to the arm too
arm_soft = cv2.dilate(arm.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & (rgba[..., 3] > 0)
body_mask = fg & ~arm
body = rgba.copy()
body[..., 3] = np.where(arm & ~body_mask, 0, body[..., 3])
body[..., 3] = np.where(arm, 0, body[..., 3])

CX0, CY0, CX1, CY1 = 540, 110, 860, 768   # crop of the whole figure (feet meet the bottom edge exactly as in the source)
SH = {'L': (607, 452), 'R': (790, 452)}       # shoulder pivots
EL = {'L': (581, 548), 'R': (815, 548)}       # elbow pivots (arm centre line at y=548)
meta = {}
for side in 'LR':
    half = np.zeros((H, W), bool)
    if side == 'L': half[:, :698] = True
    else: half[:, 698:] = True
    m = arm & half
    ey = EL[side][1]
    for part, rows in (('up', slice(0, ey + 3)), ('lo', slice(ey - 3, H))):
        mm = np.zeros((H, W), bool); mm[rows] = m[rows]
        ys, xs = np.nonzero(mm)
        x0, x1, y0, y1 = xs.min() - 2, xs.max() + 3, ys.min() - 2, ys.max() + 3
        spr = rgba[y0:y1, x0:x1].copy()
        spr[..., 3] = np.where(mm[y0:y1, x0:x1], spr[..., 3], 0)
        cv2.imwrite(f'arm{side}_{part}.png', spr)
        meta[f'arm{side}_{part}'] = {'x': int(x0 - CX0), 'y': int(y0 - CY0), 'w': int(x1 - x0), 'h': int(y1 - y0)}

# ---- facial features
boxes = {'eyeL': (636, 262, 679, 292), 'eyeR': (709, 261, 753, 292), 'browL': (629, 245, 677, 263),
         'browR': (711, 244, 761, 263), 'mouth': (652, 330, 746, 365)}
rgb = src[..., ::-1].astype(int)
skinlike = (np.abs(rgb[..., 0] - 233) < 22) & (np.abs(rgb[..., 1] - 182) < 26) & (np.abs(rgb[..., 2] - 150) < 30)
inpaint_mask = np.zeros((H, W), np.uint8)
for name, (x0, y0, x1, y1) in boxes.items():
    m = np.zeros((H, W), np.uint8)
    m[y0:y1, x0:x1] = (~skinlike[y0:y1, x0:x1]).astype(np.uint8)
    m = cv2.dilate(m, np.ones((5, 5), np.uint8))
    inpaint_mask |= m
    a = np.clip(cv2.GaussianBlur(cv2.dilate(m, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1.0) * 1.4, 0, 1)
    pad = 6; X0, Y0, X1, Y1 = x0 - pad, y0 - pad, x1 + pad, y1 + pad
    cv2.imwrite(f'feat_{name}.png', np.dstack([src[Y0:Y1, X0:X1], (a[Y0:Y1, X0:X1] * 255).astype(np.uint8)]))
    meta[name] = {'x': X0 - CX0, 'y': Y0 - CY0, 'w': X1 - X0, 'h': Y1 - Y0, 'cx': (x0 + x1) / 2 - CX0, 'cy': (y0 + y1) / 2 - CY0}
blank = cv2.inpaint(src, inpaint_mask, 4, cv2.INPAINT_TELEA)
body[..., :3] = np.where(inpaint_mask[..., None] > 0, blank, body[..., :3])
cv2.imwrite('body.png', body[CY0:CY1, CX0:CX1])

rig = {'size': [CX1 - CX0, CY1 - CY0], 'sprites': meta,
       'shoulderL': [SH['L'][0] - CX0, SH['L'][1] - CY0], 'shoulderR': [SH['R'][0] - CX0, SH['R'][1] - CY0],
       'elbowL': [EL['L'][0] - CX0, EL['L'][1] - CY0], 'elbowR': [EL['R'][0] - CX0, EL['R'][1] - CY0],
       'handL': [579 - CX0, 640 - CY0], 'handR': [817 - CX0, 640 - CY0],
       'armWidth': 12.0, 'armColor': '#03030b', 'lineColor': '#2b1a14', 'skin': '#e9b696'}
json.dump(rig, open('rig.json', 'w'), indent=1)
print(json.dumps({k: v for k, v in meta.items() if k.startswith('arm')}))
