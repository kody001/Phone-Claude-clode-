"""Match neck / arm / hand skin to each face.

For every head type it measures the face's own skin tone (whole face and the
lower face just above the chin) from head.png, writes those colours into the
character meta, and recolours a hand sprite so it has the same tone as that
face (handfit.png).  The girl borrows the long-face hand shape (loose hand,
as requested) but gets her own skin colour and her 2-D outline.
"""
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = 'assets/chars'


def load(k, part):
    return np.array(Image.open(f'{ROOT}/{k}/{part}.png').convert('RGBA')).astype(np.float32)


def face_mask(k, m):
    head = load(k, 'head'); hm = np.array(Image.open(f'{ROOT}/{k}/hairmask.png').convert('L')).astype(np.float32)
    hx, hy = m['head']['x'], m['head']['y']
    H, W = head.shape[:2]
    ok = (head[..., 3] > 250) & (hm < 30)
    lum = head[..., :3].mean(-1)
    ok &= lum > 70
    for f in ['eyeL', 'eyeR', 'browL', 'browR', 'brow', 'lips']:
        if f in m:
            b = m[f]; pad = 14
            x0, y0 = max(0, b['x'] - hx - pad), max(0, b['y'] - hy - pad)
            ok[y0:b['y'] - hy + b['h'] + pad, x0:b['x'] - hx + b['w'] + pad] = False
    ok = ndi.binary_erosion(ok, iterations=4)
    return head, ok, hx, hy


def med(px):
    return [int(round(v)) for v in np.median(px, axis=0)]


def recolour(src, target, outline=False):
    """Lab transfer: hand takes the face's hue/chroma and mean lightness,
    keeping its own shading (scaled a little) so it still looks sculpted."""
    import cv2
    rgb, al = src[..., :3], src[..., 3]
    body = (al > 240) & (rgb.mean(-1) > 60)
    lab = cv2.cvtColor((rgb / 255).astype(np.float32), cv2.COLOR_RGB2Lab)
    tl = cv2.cvtColor((np.array(target, np.float32)[None, None] / 255), cv2.COLOR_RGB2Lab)[0, 0]
    ms = np.median(lab[body], axis=0)
    o = lab.copy()
    o[..., 0] = tl[0] + (lab[..., 0] - ms[0]) * 0.85
    o[..., 1] = tl[1] + (lab[..., 1] - ms[1]) * 0.6
    o[..., 2] = tl[2] + (lab[..., 2] - ms[2]) * 0.6
    out = np.clip(cv2.cvtColor(o, cv2.COLOR_Lab2RGB) * 255, 0, 255)
    res = np.dstack([out, al])
    if outline:
        a = al / 255.0
        grown = ndi.grey_dilation(a, size=(7, 7))
        grown = ndi.gaussian_filter(grown, 0.8)
        line = np.array([58, 26, 16], np.float32)
        comp_a = a + grown * (1 - a)
        comp = (out * a[..., None] + line * (grown * (1 - a))[..., None]) / np.maximum(comp_a[..., None], 1e-4)
        res = np.dstack([comp, comp_a * 255])
    return res


def main():
    metas = {k: json.load(open(f'{ROOT}/{k}/meta.json')) for k in ['cody', 'long', 'girl']}
    out = {}
    for k, m in metas.items():
        head, ok, hx, hy = face_mask(k, m)
        rgb = head[..., :3]
        face = med(rgb[ok])
        chin = m['neck'][1] - hy
        band = ok.copy(); band[:max(0, chin - 150)] = False; band[chin - 10:] = False
        lower = med(rgb[band]) if band.sum() > 2000 else [int(v * 0.93) for v in face]
        nx = m['neck'][0] - hx
        XX = np.arange(ok.shape[1])[None, :].repeat(ok.shape[0], 0)
        lb = band & (XX < nx - 30); rb = band & (XX > nx + 30)
        lo = med(rgb[lb]) if lb.sum() > 800 else lower
        hi = med(rgb[rb]) if rb.sum() > 800 else lower
        out[k] = {'face': face, 'lower': lower, 'neckL': lo, 'neckR': hi}
        print(k, out[k])
    for k, src in [('cody', 'cody'), ('long', 'long'), ('girl', 'long')]:
        hand = load(src, 'hand')
        res = recolour(hand, out[k]['face'], outline=(k == 'girl'))
        Image.fromarray(np.clip(res, 0, 255).astype(np.uint8)).save(f'{ROOT}/{k}/handfit.png')
    json.dump(out, open('build/skin.json', 'w'))
    with open('src/data/skin.js', 'w') as f:
        f.write('window.SKIN=' + json.dumps({k: {'face': v['face'], 'neck': v['lower'], 'neckL': v['neckL'], 'neckR': v['neckR']} for k, v in out.items()}) + ';\n')


if __name__ == '__main__':
    main()
