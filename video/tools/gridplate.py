# Overlay a labelled world floor grid on a baked plate, to pick character spots.
# usage: python3 tools/gridplate.py key [xmin xmax zmin zmax step] out.jpg
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
key = sys.argv[1]
xmin, xmax, zmin, zmax, step = map(float, sys.argv[2:7])
out = sys.argv[7]
y0 = float(sys.argv[8]) if len(sys.argv) > 8 else 0.0
cams = json.load(open('build/bg/cameras.json'))
c = cams[key]
m = np.array(c['vp']).reshape(4, 4).T  # column-major
W, H = c['W'], c['H']
import os
src = f'build/bg/{key}.jpg'
src = src if os.path.exists(src) else src[:-4] + '.png'
img = Image.open(src).convert('RGB').resize((1440, 810))
sx, sy = 1440 / W, 810 / H
d = ImageDraw.Draw(img)
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13) if __import__('os').path.exists('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf') else None
def P(x, y, z):
    v = m @ np.array([x, y, z, 1.0])
    if v[3] <= 0.05: return None
    return ((v[0] / v[3] + 1) / 2 * W * sx, (1 - v[1] / v[3]) / 2 * H * sy)
xs = np.arange(xmin, xmax + 1e-6, step); zs = np.arange(zmin, zmax + 1e-6, step)
for x in xs:
    for z in zs:
        p = P(x, y0, z)
        if p and 0 <= p[0] < 1440 and 0 <= p[1] < 810:
            d.ellipse([p[0]-3, p[1]-3, p[0]+3, p[1]+3], fill=(255, 40, 40))
            d.text((p[0]+4, p[1]-14), f'{x:g},{z:g}', fill=(255, 255, 0), font=font)
            # 1.65m pole
            q = P(x, y0 + 1.65, z)
            if q: d.line([p, q], fill=(80, 200, 255), width=1)
img.save(out, quality=85)
