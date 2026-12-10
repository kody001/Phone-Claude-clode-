import sys, json
from PIL import Image
key = sys.argv[1]
d = f'assets/chars/{key}'
meta = json.load(open(f'{d}/meta.json'))
h = Image.open(f'{d}/head.png')
W = h.width * 3 + 40
bg = Image.new('RGBA', (W, h.height + 20), (40, 160, 70, 255))
bg.alpha_composite(h, (10, 10))  # features removed
full = h.copy()
for f in ['eyeL', 'eyeR', 'browL', 'browR', 'brow', 'lipU', 'lipL']:
    if f in meta:
        s = Image.open(f'{d}/{f}.png'); m = meta[f]
        full.alpha_composite(s, (m['x'] - meta['head']['x'], m['y'] - meta['head']['y']))
bg.alpha_composite(full, (h.width + 20, 10))
try:
    hm = Image.open(f'{d}/hairmask.png')
    red = Image.new('RGBA', h.size, (255, 0, 0, 255)); red.putalpha(hm)
    t = h.copy(); t.alpha_composite(red)
    bg.alpha_composite(t, (2 * h.width + 30, 10))
except FileNotFoundError:
    pass
if 'hand' in meta:
    bg.alpha_composite(Image.open(f'{d}/hand.png'), (10, 10))
bg.convert('RGB').save(f'build/seg/parts_{key}.jpg', quality=88)
