"""Split each eye of the original artwork into: the eye opening (mask), the white of the eye with the pupil removed,
and the original pupil on its own — so the pupils can be shifted to make the mascot look somewhere."""
import cv2, numpy as np, json
src = cv2.imread('/tmp/claude-0/-home-user-Phone-Claude-clode-/4bdeeb00-afc9-552e-ba0a-3cd72572a6ba/scratchpad/mascot_src.jpg')
rgb = src[..., ::-1].astype(np.int32)
boxes = {'eyeL': (630, 256, 685, 298), 'eyeR': (703, 255, 759, 298)}   # same crop as feat_eyeL/R.png
meta = {}
for k, (x0, y0, x1, y1) in boxes.items():
    c = rgb[y0:y1, x0:x1]; s = c.sum(-1)
    white = (c.min(-1) > 185) & ((c.max(-1) - c.min(-1)) < 40)
    pupil = s < 170
    # the opening: white + pupil pixels in the eye's middle band, closed and hole-filled
    band = np.zeros_like(white); band[10:28, 8:48] = True
    op = ((white | pupil) & band).astype(np.uint8)
    op = cv2.morphologyEx(op, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(op, 8)
    keep = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]); op = (lab == keep).astype(np.uint8)
    cnts, _ = cv2.findContours(op, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); filled = np.zeros_like(op); cv2.drawContours(filled, cnts, -1, 1, -1)
    # trim the opening one pixel inside the lid line so the lids stay on top of the pupil
    opening = cv2.erode(filled, np.ones((2, 2), np.uint8)).astype(bool)
    pup = pupil & cv2.dilate(filled, np.ones((3, 3), np.uint8)).astype(bool)
    n2, lab2, st2, _ = cv2.connectedComponentsWithStats(pup.astype(np.uint8), 8)
    pup = lab2 == (1 + np.argmax(st2[1:, cv2.CC_STAT_AREA]))   # the pupil only (drop stray lid pixels)
    # white-of-eye fill: per-row median of the white pixels, so the soft shadow under the lid is kept
    fillc = np.zeros(c.shape, np.uint8); med_all = np.median(c[white & opening], axis=0)
    for y in range(c.shape[0]):
        row = white[y] & opening[y]
        fillc[y] = (np.median(c[y][row], axis=0) if row.sum() >= 2 else med_all).astype(np.uint8)
    white_img = np.dstack([fillc, (opening * 255).astype(np.uint8)])
    a = np.clip((200 - s) / 80.0, 0, 1) * pup
    a = cv2.GaussianBlur(a.astype(np.float32), (0, 0), 0.5)
    pupil_img = np.dstack([c.astype(np.uint8), (a * 255).astype(np.uint8)])
    mask_img = np.dstack([np.full(c.shape, 255, np.uint8), (cv2.dilate(opening.astype(np.uint8), np.ones((2, 2), np.uint8)) * 255).astype(np.uint8)])
    cv2.imwrite(f'{k}_white.png', cv2.cvtColor(white_img, cv2.COLOR_RGBA2BGRA))
    cv2.imwrite(f'{k}_pupil.png', cv2.cvtColor(pupil_img, cv2.COLOR_RGBA2BGRA))
    cv2.imwrite(f'{k}_mask.png', cv2.cvtColor(mask_img, cv2.COLOR_RGBA2BGRA))
    ys, xs = np.nonzero(opening); py, px = np.nonzero(pup)
    meta[k] = {'openW': int(xs.max() - xs.min() + 1), 'openH': int(ys.max() - ys.min() + 1), 'pupilW': int(px.max() - px.min() + 1), 'pupilH': int(py.max() - py.min() + 1),
               'maxDx': round(((xs.max() - xs.min()) - (px.max() - px.min())) / 2 * 0.8, 1), 'maxDy': 2.0}
json.dump(meta, open('eyes.json', 'w'), indent=1)
print(json.dumps(meta))
