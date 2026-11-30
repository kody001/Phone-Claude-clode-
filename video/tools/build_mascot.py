"""Cut the user's mascot image into animatable layers WITHOUT redrawing the head or suit.
Head + suit pixels come straight from the source; only thin arm/leg lines are re-drawn live in JS."""
import json, numpy as np, cv2
from PIL import Image, ImageFilter
SRC = '/home/user/Phone-Claude-clode-/video/assets/mascot_source.jpg'
OUT = '/home/user/Phone-Claude-clode-/video/assets/mascot/'
SC = 2  # upscale factor for crisper close-ups
im = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32)
H, W, _ = im.shape
# --- background (blue) -> alpha, with edge colour decontamination
bgc = cv2.GaussianBlur(im, (0, 0), 25)  # local bg estimate (bg is slightly textured)
# estimate bg only from bg-ish pixels: use median blue where far from character
blue = np.array([63, 128, 176], np.float32)
d = np.sqrt(((im - blue) ** 2).sum(-1))
bgmask = d < 45
bgfill = im.copy(); bgfill[~bgmask] = blue
bgc = cv2.blur(cv2.blur(bgfill, (31, 31)), (31, 31))
dist = np.sqrt(((im - bgc) ** 2).sum(-1))
alpha = np.clip((dist - 22) / 55, 0, 1)
# fill holes: character interior is fully opaque (flood fill background from border)
hard = (alpha > 0.5).astype(np.uint8)
ff = hard.copy(); h2 = np.zeros((H + 2, W + 2), np.uint8)
cv2.floodFill(ff, h2, (0, 0), 2)
interior = ff != 2
alpha = np.where(interior & (alpha < 1), np.maximum(alpha, (cv2.erode(interior.astype(np.uint8), np.ones((3, 3))) > 0)), alpha)
# kill leftover blue background (bright, blue-dominant pixels) without touching dark outlines
bdom = im[..., 2] - np.maximum(im[..., 0], im[..., 1])
blueish = (im[..., 2] > 95) & (bdom > 28)
alpha = np.where(blueish, alpha * np.clip(1 - (bdom - 28) / 25, 0, 1), alpha)
a3 = alpha[..., None]
fgc = np.where(a3 > 0.02, (im - (1 - a3) * bgc) / np.maximum(a3, 0.02), im)
fgc = np.clip(fgc, 0, 255)

def save_layer(name, mask, box):
    x0, y0, x1, y1 = box
    a = (alpha * mask)[y0:y1, x0:x1]
    c = fgc[y0:y1, x0:x1]
    rgba = np.dstack([c * a[..., None], a * 255]).astype(np.float32)  # premultiplied for resize
    img = Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8), 'RGBA')
    big = img.resize(((x1 - x0) * SC, (y1 - y0) * SC), Image.LANCZOS)
    arr = np.asarray(big).astype(np.float32)
    aa = arr[..., 3:4] / 255
    col = np.where(aa > 0.004, arr[..., :3] / np.maximum(aa, 0.004), 0)
    out = Image.fromarray(np.clip(np.dstack([col, arr[..., 3]]), 0, 255).astype(np.uint8), 'RGBA')
    rgb = out.convert('RGB').filter(ImageFilter.UnsharpMask(radius=1.6, percent=60, threshold=2))
    out = Image.merge('RGBA', (*rgb.split(), out.split()[3]))
    out.save(OUT + name + '.png')
    return dict(x=x0 * SC, y=y0 * SC, w=(x1 - x0) * SC, h=(y1 - y0) * SC)

yy, xx = np.mgrid[0:H, 0:W]
skin = np.array([235, 185, 158], np.float32)
# --- head: everything above the chin line. chin = lowest face (skin/outline) pixel per column near y 380-405
isskin = np.sqrt(((im - skin) ** 2).sum(-1)) < 40
chin = np.full(W, 379)
for x in range(600, 800):
    ys = np.where(isskin[360:410, x])[0]
    if len(ys): chin[x] = max(379, 360 + ys.max() + 6)  # include dark outline under chin
head_mask = (yy <= chin[None, :]) & (yy < 410)
# avoid grabbing collar/jacket pixels beside the chin: those are below the jaw outline
headbox = (560, 118, 840, 412)
rig = {'scale': SC, 'srcW': W, 'srcH': H}
# --- facial features (in source px)
def feature_alpha(box, thr=18, span=50, ref=None):
    x0, y0, x1, y1 = box
    patch = im[y0:y1, x0:x1]
    r = skin if ref is None else ref
    dd = np.sqrt(((patch - r) ** 2).sum(-1))
    return np.clip((dd - thr) / span, 0, 1)
browL = (622, 240, 680, 266); browR = (706, 240, 765, 266)
mouth = (649, 330, 748, 370)
face_inpaint = np.zeros((H, W), np.uint8)
feat = {}
for name, box in [('brow_l', browL), ('brow_r', browR), ('mouth', mouth)]:
    x0, y0, x1, y1 = box
    a = feature_alpha(box)
    m = np.zeros((H, W), np.float32); m[y0:y1, x0:x1] = a
    face_inpaint[y0:y1, x0:x1] |= (cv2.dilate((a > 0.03).astype(np.uint8), np.ones((9, 9))) > 0).astype(np.uint8)
    # feature layer colour = decontaminated against skin
    c = im[y0:y1, x0:x1]; aa = np.maximum(a[..., None], 0.02)
    col = np.clip((c - (1 - a[..., None]) * skin) / aa, 0, 255)
    rgba = np.dstack([col * a[..., None], a * 255])
    img = Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8), 'RGBA').resize(((x1 - x0) * SC, (y1 - y0) * SC), Image.LANCZOS)
    arr = np.asarray(img).astype(np.float32); A = arr[..., 3:4] / 255
    colr = np.where(A > 0.004, arr[..., :3] / np.maximum(A, 0.004), 0)
    Image.fromarray(np.clip(np.dstack([colr, arr[..., 3]]), 0, 255).astype(np.uint8), 'RGBA').save(OUT + name + '.png')
    feat[name] = dict(x=x0 * SC, y=y0 * SC, w=(x1 - x0) * SC, h=(y1 - y0) * SC)
rig['features'] = feat
# base head with brows + mouth inpainted to skin
im8 = np.clip(fgc, 0, 255).astype(np.uint8)
base = cv2.inpaint(im8, face_inpaint, 9, cv2.INPAINT_TELEA).astype(np.float32)
sm = cv2.GaussianBlur(base, (0, 0), 4)
mk = cv2.GaussianBlur(face_inpaint.astype(np.float32), (0, 0), 2)[..., None]
base = base * (1 - mk) + sm * mk
fgc_saved = fgc.copy(); fgc = base
rig['head_base'] = save_layer('head_base', head_mask.astype(np.float32), headbox)
fgc = fgc_saved
rig['head_full'] = save_layer('head_full', head_mask.astype(np.float32), headbox)
# --- torso (jacket + shirt + tie), arms and legs removed
def left_edge(y):
    return 0 if y < 455 else 611 + (602 - 611) * (y - 455) / (640 - 455)
def right_edge(y):
    return 9999 if y < 455 else 782 + (795 - 782) * (y - 455) / (640 - 455)
le = np.array([left_edge(y) for y in range(H)])[:, None]; re_ = np.array([right_edge(y) for y in range(H)])[:, None]
torso_mask = (yy >= 380) & (yy <= 652) & (xx >= le - 1) & (xx <= re_ + 1)
# below the jacket hem only keep pixels attached to the jacket body (remove leg tops)
hem = (yy > 646) & ((xx < 610) | (xx > 790) | True)
torso_mask &= ~((yy > 647))
rig['torso'] = save_layer('torso', torso_mask.astype(np.float32), (590, 380, 805, 654))
# --- eyes (for blink lids) : find eye-white clusters
white = (im.min(-1) > 205) & (yy > 255) & (yy < 295) & (xx > 625) & (xx < 765)
eyes = []
for (x0, x1) in [(625, 695), (700, 765)]:
    ys, xs = np.where(white[:, x0:x1]); xs = xs + x0
    eyes.append(dict(cx=float(xs.mean()) * SC, cy=float(ys.mean()) * SC, rx=float(xs.max() - xs.min() + 10) / 2 * SC, ry=float(ys.max() - ys.min() + 8) / 2 * SC))
rig['eyes'] = eyes
rig['skin'] = [int(v) for v in np.median(im[300:320, 660:730].reshape(-1, 3), axis=0)]
rig['line'] = [22, 22, 22]
# skeleton anchor points (source px * SC)
P = lambda x, y: [x * SC, y * SC]
rig['pts'] = dict(neck=P(697, 398), shoulderL=P(609, 456), shoulderR=P(786, 460),
                  handL=P(576, 641), handR=P(820, 641), elbowL=P(579, 540), elbowR=P(813, 540),
                  hipL=P(664, 648), hipR=P(731, 648), footL=P(651, 760), footR=P(742, 760), toeL=P(616, 762), toeR=P(781, 762))
rig['limbWidth'] = 10.2 * SC
json.dump(rig, open(OUT + 'rig.json', 'w'), indent=1)
print(json.dumps(rig, indent=0)[:1500])
