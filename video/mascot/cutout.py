"""Step 1: remove the blue background from the mascot image (soft alpha on the black outline)."""
import cv2, numpy as np, sys
src = cv2.imread(sys.argv[1])  # BGR
h, w = src.shape[:2]
hsv = cv2.cvtColor(src, cv2.COLOR_BGR2HSV)
blue = (hsv[..., 0] > 92) & (hsv[..., 0] < 118) & (hsv[..., 1] > 70) & (hsv[..., 2] > 90)
# background = blue region connected to the image border
ff = blue.astype(np.uint8)
n, lab = cv2.connectedComponents(ff)
border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(border))
# smooth local background colour (median of bg pixels, inpaint over the figure)
bgcol = cv2.inpaint(src, (~bg).astype(np.uint8) * 255, 5, cv2.INPAINT_TELEA)
bgcol = cv2.GaussianBlur(bgcol, (0, 0), 6)
fg = ~bg
dist = cv2.distanceTransform(fg.astype(np.uint8), cv2.DIST_L2, 3)
band = fg & (dist <= 3.5)
# grow band outward by 2px into bg too (anti-aliased fringe was classified as blue)
grow = cv2.dilate(fg.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & bg
edge = band | grow
F = np.array([27, 25, 25], np.float32)  # outline colour (BGR)
I = src.astype(np.float32); B = bgcol.astype(np.float32)
d = B - F
a = 1 - ((I - F) * d).sum(-1) / np.maximum((d * d).sum(-1), 1)
a = np.clip(a, 0, 1)
alpha = np.where(fg, 1.0, 0.0)
alpha[edge] = a[edge]
alpha[fg & (dist > 3.5)] = 1.0
# colour: in the edge band use the outline colour where alpha < 1
out = src.copy()
m = edge & (alpha < 0.98)
out[m] = F.astype(np.uint8)
rgba = np.dstack([out, (alpha * 255).astype(np.uint8)])
cv2.imwrite(sys.argv[2], rgba)
cv2.imwrite('fgmask.png', (fg * 255).astype(np.uint8))
print('saved', rgba.shape)
