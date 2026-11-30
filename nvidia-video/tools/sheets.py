from PIL import Image, ImageDraw
import json, sys
d = sys.argv[1]; prefix = sys.argv[2]
times = open('/home/user/Phone-Claude-clode-/nvidia-video/work/review_times.txt').read().split(',')
shots = json.load(open('/home/user/Phone-Claude-clode-/nvidia-video/work/shots.json'))
S = '/tmp/claude-0/-home-user-Phone-Claude-clode-/81d943c8-a191-5e66-ac3e-93b6f238b833/scratchpad/'
per = 12
for k in range(0, len(times), per):
    sheet = Image.new('RGB', (4 * 480, 3 * 270), (40, 40, 40))
    for j, t in enumerate(times[k:k + per]):
        im = Image.open(f'{d}/f_{float(t):.2f}.jpg').resize((480, 270))
        dr = ImageDraw.Draw(im); dr.rectangle([0, 0, 480, 22], fill=(0, 0, 0)); dr.text((4, 4), f'{k+j}: {str(shots[k+j][1])[:40]} @{t}', fill=(255, 255, 0))
        sheet.paste(im, ((j % 4) * 480, (j // 4) * 270))
    sheet.save(S + f'{prefix}_{k//per:02d}.jpg', quality=85)
print('sheets', (len(times) + per - 1) // per)
