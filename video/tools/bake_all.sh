#!/bin/bash
# Bake every environment plate at full resolution, then convert to JPEG.
cd "$(dirname "$0")/.."
OUT=build/bg
mkdir -p "$OUT"
for a in "airport day" "apartment day" "apartment night" "apartment evening" "apartment frontopen" "apartment dooropen" \
         "bedroom cody" "bedroom ethan" "bedroom ivy" "car night" "rooftop night" "restaurant evening" "bakery day" \
         "street london" "street evening"; do
  set -- $a
  node tools/bake.js $1 $2 2880 1620 "" "$OUT" 2>&1 | grep -v -E "GPU stall|^baked"
done
python3 - <<'PY'
import glob, os
from PIL import Image
for f in glob.glob('build/bg/*.png'):
    if f.endswith('.fg.png'): continue
    Image.open(f).convert('RGB').save(f[:-4] + '.jpg', quality=93)
    os.remove(f)
print('converted')
PY
