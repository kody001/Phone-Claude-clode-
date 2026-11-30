"""Face patches for expressions: only brow / mouth areas change (feathered); everything else stays original."""
import numpy as np, cv2, json
from PIL import Image
src = np.asarray(Image.open('assets/mascot/original.jpg').convert('RGB')).astype(np.float32)
H, W, _ = src.shape
r, g, b = src[..., 0], src[..., 1], src[..., 2]
sk = (r > 170) & (g > 120) & (r - b > 45)
lines = (np.linalg.norm(src - cv2.GaussianBlur(src, (0, 0), 6), axis=2) > 18).astype(np.uint8)
keep = (sk & ~cv2.dilate(lines, np.ones((5, 5), np.uint8)).astype(bool)).astype(np.float32)
smooth = cv2.GaussianBlur(src * keep[..., None], (0, 0), 9) / np.maximum(cv2.GaussianBlur(keep, (0, 0), 9)[..., None], 1e-4)
def mask(rects):
    m = np.zeros((H, W), np.float32)
    for (x0, y0, x1, y1) in rects:
        cv2.ellipse(m, ((x0 + x1) // 2, (y0 + y1) // 2), ((x1 - x0) // 2, (y1 - y0) // 2), 0, 0, 360, 1.0, -1)
    return np.clip(cv2.GaussianBlur(m, (0, 0), 2.2) * 1.15, 0, 1)
MOUTH = [(646, 325, 766, 370)]
BROWS = [(626, 240, 684, 266), (707, 240, 765, 266)]
out = {}
for name, rects in {'nomouth': MOUTH, 'nobrows': BROWS, 'nofeat': MOUTH + BROWS}.items():
    m = mask(rects)
    ys, xs = np.where(m > 0.004)
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    rgba = np.dstack([smooth[y0:y1, x0:x1], m[y0:y1, x0:x1, None] * 255]).clip(0, 255).astype(np.uint8)
    Image.fromarray(rgba, 'RGBA').save(f'assets/mascot/face_{name}.png')
    out[name] = [int(x0), int(y0)]
json.dump(out, open('assets/mascot/faces.json', 'w'))
print(out)
