"""Cut the reference characters into animation layers. Every pixel comes from the reference images:
heads/hands are copied as-is; brows, eyes and lower lip are cut out as separate layers so they can move.
The neutral composite reproduces the original face."""
import cv2, numpy as np, json
OUT = 'assets/chars/'; meta = {}
def interp_curve(pts, xs):
    p = np.array(pts, float); return np.interp(xs, p[:, 0], p[:, 1])
def save(name, rgba, x0, y0):
    """crop to content, save, return placement in head coords"""
    a = rgba[..., 3]; ys, xs = np.nonzero(a > 3)
    if len(xs) == 0: raise SystemExit('empty ' + name)
    X0, X1, Y0, Y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    cv2.imwrite(OUT + name + '.png', rgba[Y0:Y1, X0:X1])
    return [int(X0 + x0), int(Y0 + y0), int(X1 - X0), int(Y1 - Y0)]
def lum(img): return 0.299 * img[..., 2] + 0.587 * img[..., 1] + 0.114 * img[..., 0]
def feather(m, r=1.2): return cv2.GaussianBlur(m.astype(np.float32), (0, 0), r)

def clay(name, src, chin, side_cut, face_x, brows, eyes, lips_box, seam, hand_box, hand_cut, lipthr, head_x, skin_pts, lip_poly, face_ell):
    im = cv2.imread(src, cv2.IMREAD_UNCHANGED).astype(np.float32); H, W = im.shape[:2]
    bgr, al = im[..., :3], im[..., 3] / 255.0
    yy, xx = np.mgrid[0:H, 0:W]
    L = lum(bgr)
    # ---- head mask: above the chin across the face, hair (not skin) beside it
    cy = interp_curve(chin, np.arange(W))
    inface = (xx >= face_x[0]) & (xx <= face_x[1])
    fade = np.clip((side_cut[1] - yy) / 28.0, 0, 1)
    keep = np.where(inface, (yy < cy[xx]).astype(np.float32), np.maximum((yy < side_cut[0]).astype(np.float32), ((yy < side_cut[1]) & (L < side_cut[2])) * fade))
    keep = keep * ((xx >= head_x[0]) & (xx <= head_x[1]))
    keep = feather(keep, 1.0)
    ha = al * keep
    # ---- feature masks
    fm = np.zeros((H, W), np.uint8)
    for (x0, y0, x1, y1) in brows: fm[y0:y1, x0:x1] = 255
    for (cx, cy_, r) in eyes: cv2.circle(fm, (cx, cy_), r, 255, -1)
    # brows: dark-ish clay pieces inside their boxes (vs light skin)
    brow_m = np.zeros((H, W), np.float32)
    for (x0, y0, x1, y1) in brows:
        sub = L[y0:y1, x0:x1]; thr = (sub.max() + sub.min()) / 2
        brow_m[y0:y1, x0:x1] = (sub < thr).astype(np.float32)
    brow_m = cv2.dilate(brow_m, np.ones((3, 3), np.uint8)); brow_m = feather(brow_m, 0.8)
    eye_m = np.zeros((H, W), np.float32)
    for (cx, cy_, r) in eyes: cv2.circle(eye_m, (cx, cy_), r, 1.0, -1, cv2.LINE_AA)
    eye_m = feather(eye_m, 0.7)
    # base = inpaint brows + eyes with surrounding skin
    hole = ((brow_m > 0.05) | (eye_m > 0.05)).astype(np.uint8) * 255
    hole = cv2.dilate(hole, np.ones((5, 5), np.uint8))
    base = cv2.inpaint(np.clip(bgr, 0, 255).astype(np.uint8), hole, 7, cv2.INPAINT_TELEA).astype(np.float32)
    # lips: darker than skin inside the box; lower lip = below the seam curve
    x0, y0, x1, y1 = lips_box
    lip = np.zeros((H, W), np.float32)
    sub = bgr[y0:y1, x0:x1]; Ls = lum(sub)
    skin = np.median(L[y0 - 30:y0 - 10, x0 + 40:x1 - 40]); lipthr_v = skin - lipthr
    m = (Ls < lipthr_v).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    big = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]); m = (lab == big).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    cnts, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    m2 = np.zeros_like(m); cv2.drawContours(m2, cnts, -1, 1, -1)
    lip[y0:y1, x0:x1] = m2
    pm = np.zeros((H, W), np.uint8); cv2.fillPoly(pm, [np.array(lip_poly, np.int32)], 1)
    lip = lip * pm
    sy = interp_curve(seam, np.arange(W))
    low = lip * (yy > sy[xx]); low = feather(low, 0.8)
    O = (0, 0)
    head = np.dstack([base, ha * 255]).clip(0, 255).astype(np.uint8)
    hb = save(f'{name}_head', head, 0, 0)
    ox, oy = hb[0], hb[1]
    rel = lambda r: [r[0] - ox, r[1] - oy, r[2], r[3]]
    parts = {}
    def layer(nm, mask):
        rgba = np.dstack([bgr, mask * al * 255]).clip(0, 255).astype(np.uint8)
        parts[nm] = rel(save(f'{name}_{nm}', rgba, 0, 0))
    bm = brow_m.copy()
    for i, (bx0, by0, bx1, by1) in enumerate(brows):
        one = np.zeros_like(bm); one[by0 - 3:by1 + 3, bx0 - 3:bx1 + 3] = bm[by0 - 3:by1 + 3, bx0 - 3:bx1 + 3]
        layer(f'brow{i}', one)
    for i, (cx, cy_, r) in enumerate(eyes):
        one = np.zeros_like(eye_m); one[cy_ - r - 3:cy_ + r + 3, cx - r - 3:cx + r + 3] = eye_m[cy_ - r - 3:cy_ + r + 3, cx - r - 3:cx + r + 3]
        layer(f'eye{i}', one)
    layer('lowlip', low)
    # mouth cavity: the lower-lip shape filled with a dark mouth colour (drawn under the moved lip)
    cav = np.dstack([np.full((H, W), 28.), np.full((H, W), 22.), np.full((H, W), 58.), low * 255]).astype(np.uint8)
    parts['cavity'] = rel(save(f'{name}_cavity', cav, 0, 0))
    # skin colour samples for eyelids (blink) around each eye
    lids = []
    for (cx, cy_, r) in eyes:
        ring = base[cy_ - r - 2:cy_ + r + 3, cx - r - 2:cx + r + 3].reshape(-1, 3).mean(0)
        lids.append('#%02x%02x%02x' % (int(ring[2]), int(ring[1]), int(ring[0])))
    # hand
    hx0, hy0, hx1, hy1 = hand_box
    hm = np.zeros((H, W), np.float32); hm[hy0:hy1, hx0:hx1] = 1; hm[:hand_cut[1], :] = 0
    hand = np.dstack([bgr, al * feather(hm, 0.8) * 255]).clip(0, 255).astype(np.uint8)
    hbx = save(f'{name}_hand', hand, 0, 0)
    fe = np.zeros((H, W), np.uint8); cv2.ellipse(fe, face_ell[0], face_ell[1], 0, 0, 360, 1, -1)
    fe = fe.astype(bool) & (hole == 0) & (lip == 0) & (al > 0.9)
    sk = np.median(base[fe], 0)
    seam_rel = [[int(x - ox), int(y - oy)] for x, y in seam]
    lx = np.nonzero(lip.max(0) > 0.5)[0]
    meta[name] = dict(seam=seam_rel, lipx=[int(lx.min() - ox), int(lx.max() - ox)], skin='#%02x%02x%02x' % (int(sk[2]), int(sk[1]), int(sk[0])), head=hb, parts=parts, eyes=[[e[0] - ox, e[1] - oy, e[2]] for e in eyes], lids=lids,
                      chin=[int(np.mean([p[0] for p in chin])) - ox, int(max(p[1] for p in chin)) - oy],
                      hand=hbx, wrist=[hand_cut[0] - hbx[0], hand_cut[1] - hbx[1]])

clay('cody', 'assets/cut/cody_full.png',
     chin=[(150, 560), (200, 590), (220, 600), (270, 625), (330, 637), (380, 640), (440, 632), (480, 615), (520, 585), (560, 560)],
     side_cut=(600, 672, 150), face_x=(190, 545),
     brows=[(274, 321, 316, 349), (375, 319, 418, 340)], eyes=[(312, 357, 12), (403, 356, 12)],
     lips_box=(232, 450, 482, 572), seam=[(240, 530), (263, 527), (350, 518), (443, 513), (480, 512)],
     hand_box=(470, 836, 585, 925), hand_cut=(522, 842), lipthr=35, head_x=(100, 620), skin_pts=[], lip_poly=[(242,520),(250,485),(290,460),(360,456),(430,460),(466,480),(476,515),(468,548),(430,566),(360,568),(285,566),(250,550)], face_ell=((370,420),(150,150)))
clay('longface', 'assets/cut/longface_full.png',
     chin=[(720, 580), (755, 595), (790, 620), (850, 633), (900, 631), (950, 616), (975, 592), (1000, 580)],
     side_cut=(600, 660, 105), face_x=(740, 990),
     brows=[(864, 196, 932, 214)], eyes=[(881, 230, 11), (919, 228, 11)],
     lips_box=(778, 492, 992, 606), seam=[(786, 523), (815, 527), (880, 545), (935, 557), (985, 561)],
     hand_box=(640, 966, 760, 1060), hand_cut=(694, 970), lipthr=30, head_x=(585, 1068), skin_pts=[], lip_poly=[(788,512),(800,500),(830,496),(900,503),(952,514),(980,530),(988,560),(982,588),(960,601),(900,603),(840,598),(800,584),(786,555)], face_ell=((880,380),(110,170)))
json.dump(meta, open('assets/chars/meta_clay.json', 'w'), indent=1)
print({k: (v['skin'], v['head']) for k, v in meta.items()})
