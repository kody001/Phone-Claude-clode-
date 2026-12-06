"""Convert Blender renders -> assets/bg/*.jpg (+ *_fg.png occluder layers) and js/data/cams.js"""
import os, sys, json, glob
from PIL import Image, ImageChops, ImageFilter
src, dst, camjs = sys.argv[1:4]
os.makedirs(dst, exist_ok=True)
cams = {}
if os.path.exists(camjs):
    txt = open(camjs).read()
    cams = json.loads(txt[txt.index('=') + 1:].rstrip().rstrip(';'))
for js in sorted(glob.glob(os.path.join(src, '*.json'))):
    tag = os.path.basename(js)[:-5]
    png = os.path.join(src, tag + '.png')
    if not os.path.exists(png):
        continue
    meta = json.load(open(js))
    out = os.path.join(dst, tag + '.jpg')
    if not os.path.exists(out) or os.path.getmtime(out) < os.path.getmtime(png):
        im = Image.open(png).convert('RGB')
        im.save(out, quality=90, optimize=True)
        mpath = os.path.join(src, tag + '__mask.png')
        if meta.get('fg') and os.path.exists(mpath):
            m = Image.open(mpath).convert('L')
            m = m.point(lambda v: min(255, int(v * 1.0)))
            fg = im.copy(); fg.putalpha(m)
            fg.save(os.path.join(dst, tag + '_fg.png'), optimize=True)
        print('prepared', tag)
    cams[tag] = dict(loc=meta['loc'], rot=meta['rot'], lens=meta['lens'], sensor=meta['sensor'], fg=bool(meta.get('fg')))
open(camjs, 'w').write('window.CAMS=' + json.dumps(cams, separators=(',', ':')) + ';\n')
print(len(cams), 'cameras')
