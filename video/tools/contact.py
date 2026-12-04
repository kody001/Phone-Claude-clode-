# python3 contact.py outdir prefix1 prefix2 ... -> sheets of 3x3 with labels
import sys, os, glob
from PIL import Image, ImageDraw
d = sys.argv[1]; prefixes = sys.argv[2:]
files = []
for p in prefixes: files += sorted(f for f in glob.glob(os.path.join(d, p + '*.png')) if not f.endswith('.fg.png'))
W, H = 640, 360
for k in range(0, len(files), 9):
    out = Image.new('RGB', (W * 3, H * 3))
    for i, f in enumerate(files[k:k + 9]):
        im = Image.open(f).convert('RGB').resize((W, H))
        ImageDraw.Draw(im).text((8, 8), os.path.basename(f), fill=(255, 0, 255))
        out.paste(im, ((i % 3) * W, (i // 3) * H))
    out.save(os.path.join(d, f'contact_{k // 9}.png'))
    print(os.path.join(d, f'contact_{k // 9}.png'))
