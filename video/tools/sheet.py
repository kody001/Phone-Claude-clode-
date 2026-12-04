# python3 tools/sheet.py dir [cols] -> dir/sheet_N.jpg grids of the stills (labelled)
import sys, os, glob
from PIL import Image, ImageDraw
d = sys.argv[1]; cols = int(sys.argv[2]) if len(sys.argv) > 2 else 3
files = sorted(glob.glob(os.path.join(d, 't*.jpg')))
W, H = 800, 450
per = cols * 3
for k in range(0, len(files), per):
    chunk = files[k:k + per]
    rows = (len(chunk) + cols - 1) // cols
    out = Image.new('RGB', (W * cols, H * rows))
    for i, f in enumerate(chunk):
        im = Image.open(f).convert('RGB').resize((W, H))
        ImageDraw.Draw(im).text((8, 8), os.path.basename(f), fill=(255, 0, 255))
        out.paste(im, ((i % cols) * W, (i // cols) * H))
    p = os.path.join(d, f'sheet_{k // per}.jpg'); out.save(p, quality=82); print(p)
