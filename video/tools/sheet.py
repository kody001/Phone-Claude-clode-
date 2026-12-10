# usage: python3 tools/sheet.py out.jpg cols img1 img2 ...  (labels = time from filename)
import sys, re
from PIL import Image, ImageDraw
out, cols, files = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
w, h = 640, 360
rows = (len(files) + cols - 1) // cols
sh = Image.new('RGB', (cols * w, rows * h), 'black'); d = ImageDraw.Draw(sh)
for i, f in enumerate(files):
    im = Image.open(f).resize((w, h)); x, y = (i % cols) * w, (i // cols) * h
    sh.paste(im, (x, y)); d.rectangle([x, y, x + 90, y + 22], fill='black'); d.text((x + 4, y + 4), re.sub(r'.*_', '', f)[:-4], fill='yellow')
sh.save(out, quality=88)
