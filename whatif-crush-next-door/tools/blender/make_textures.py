"""Procedural textures (PIL) for the 3D backgrounds."""
import os, random, math, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
R = random.Random(4)

def noise_img(size, base, var, blur=1.0, seed=0):
    r = random.Random(seed)
    im = Image.new('RGB', (size, size))
    px = im.load()
    for y in range(size):
        for x in range(size):
            v = r.uniform(-var, var)
            px[x, y] = tuple(max(0, min(255, int(c + v))) for c in base)
    return im.filter(ImageFilter.GaussianBlur(blur)) if blur else im

def wood_floor(name, base=(176, 124, 82), plank_w=128, size=1024):
    im = Image.new('RGB', (size, size), base)
    d = ImageDraw.Draw(im)
    r = random.Random(11)
    for x in range(0, size, plank_w):
        y = -r.randint(0, 400)
        while y < size:
            ln = r.randint(300, 700)
            shade = r.uniform(-22, 18)
            col = tuple(int(max(0, min(255, c + shade))) for c in base)
            d.rectangle([x, y, x + plank_w - 3, y + ln - 3], fill=col)
            for g in range(18):  # grain
                gx = x + r.randint(4, plank_w - 6)
                gc = tuple(int(c * r.uniform(0.82, 0.95)) for c in col)
                d.line([gx, y + 2, gx + r.randint(-3, 3), y + ln - 4], fill=gc, width=r.randint(1, 2))
            d.line([x, y + ln - 2, x + plank_w, y + ln - 2], fill=tuple(int(c * 0.55) for c in base), width=3)
            y += ln
        d.line([x + plank_w - 2, 0, x + plank_w - 2, size], fill=tuple(int(c * 0.55) for c in base), width=3)
    im = im.filter(ImageFilter.GaussianBlur(0.6))
    im.save(f'{OUT}/{name}.png')

def carpet(name, base, seed=1):
    noise_img(512, base, 14, 0.8, seed).save(f'{OUT}/{name}.png')

def siding(name, base, size=512, board=40):
    im = Image.new('RGB', (size, size), base)
    d = ImageDraw.Draw(im)
    for y in range(0, size, board):
        d.rectangle([0, y, size, y + 5], fill=tuple(int(c * 0.78) for c in base))
        d.rectangle([0, y + 5, size, y + 9], fill=tuple(min(255, int(c * 1.05)) for c in base))
    im.filter(ImageFilter.GaussianBlur(0.7)).save(f'{OUT}/{name}.png')

def shingles(name, base=(70, 64, 72), size=512):
    im = Image.new('RGB', (size, size), base)
    d = ImageDraw.Draw(im)
    r = random.Random(5)
    for row, y in enumerate(range(0, size, 32)):
        off = (row % 2) * 24
        for x in range(-48 + off, size, 48):
            s = r.uniform(-14, 14)
            d.rectangle([x, y, x + 45, y + 30], fill=tuple(int(max(0, c + s)) for c in base))
        d.line([0, y + 30, size, y + 30], fill=tuple(int(c * 0.5) for c in base), width=3)
    im.save(f'{OUT}/{name}.png')

def grass(name):
    im = noise_img(512, (92, 140, 64), 26, 0.9, 3)
    d = ImageDraw.Draw(im)
    r = random.Random(9)
    for i in range(5000):
        x, y = r.randint(0, 511), r.randint(0, 511)
        c = (r.randint(70, 130), r.randint(120, 175), r.randint(50, 80))
        d.line([x, y, x + r.randint(-2, 2), y - r.randint(3, 8)], fill=c, width=1)
    im.save(f'{OUT}/{name}.png')

def asphalt(name):
    noise_img(512, (78, 80, 86), 22, 0.5, 4).save(f'{OUT}/{name}.png')

def concrete(name, base=(178, 176, 170)):
    im = noise_img(512, base, 10, 1.2, 6)
    d = ImageDraw.Draw(im)
    d.line([0, 0, 512, 0], fill=tuple(int(c * 0.7) for c in base), width=4)
    d.line([0, 0, 0, 512], fill=tuple(int(c * 0.7) for c in base), width=4)
    im.save(f'{OUT}/{name}.png')

def tiles(name, base=(222, 220, 212), n=8, line=(170, 168, 160)):
    size = 512
    im = noise_img(size, base, 6, 1.0, 7)
    d = ImageDraw.Draw(im)
    st = size // n
    for i in range(n + 1):
        d.line([i * st, 0, i * st, size], fill=line, width=3)
        d.line([0, i * st, size, i * st], fill=line, width=3)
    im.save(f'{OUT}/{name}.png')

def brick(name, base=(160, 82, 60)):
    size = 512
    im = Image.new('RGB', (size, size), (190, 180, 168))
    d = ImageDraw.Draw(im)
    r = random.Random(2)
    bh, bw = 32, 96
    for row, y in enumerate(range(0, size, bh)):
        off = (row % 2) * bw // 2
        for x in range(-bw + off, size, bw):
            s = r.uniform(-20, 20)
            d.rectangle([x + 3, y + 3, x + bw - 3, y + bh - 3], fill=tuple(int(max(0, min(255, c + s))) for c in base))
    im.filter(ImageFilter.GaussianBlur(0.6)).save(f'{OUT}/{name}.png')

def wallpaper(name, base, stripe=None):
    size = 512
    im = noise_img(size, base, 4, 1.5, 8)
    if stripe:
        d = ImageDraw.Draw(im)
        for x in range(0, size, 64):
            d.rectangle([x, 0, x + 24, size], fill=stripe)
        im = im.filter(ImageFilter.GaussianBlur(1))
    im.save(f'{OUT}/{name}.png')

def gymfloor(name):
    wood_floor(name, base=(214, 168, 108), plank_w=64)

def poster(name, bg, shapes, size=(400, 560)):
    im = Image.new('RGB', size, bg)
    d = ImageDraw.Draw(im)
    for kind, col, box in shapes:
        if kind == 'circle': d.ellipse(box, fill=col)
        elif kind == 'rect': d.rectangle(box, fill=col)
        elif kind == 'poly': d.polygon(box, fill=col)
        elif kind == 'text':
            try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', box[2])
            except Exception: f = ImageFont.load_default()
            d.text((box[0], box[1]), col[1], font=f, fill=col[0], anchor='mm')
    d.rectangle([0, 0, size[0] - 1, size[1] - 1], outline=(255, 255, 255), width=10)
    im.save(f'{OUT}/{name}.png')

wood_floor('wood_floor', (172, 120, 80))
wood_floor('wood_light', (196, 152, 106))
carpet('carpet_blue', (96, 112, 150), 1)
carpet('carpet_beige', (196, 182, 160), 2)
carpet('rug_red', (170, 62, 66), 3)
siding('siding_blue', (120, 152, 182))
siding('siding_cream', (226, 214, 188))
shingles('shingles')
grass('grass')
asphalt('asphalt')
concrete('concrete')
concrete('sidewalk', (196, 192, 184))
tiles('tiles_school', (226, 224, 216), 8, (180, 178, 170))
tiles('tiles_cafe', (214, 204, 186), 6, (160, 150, 136))
brick('brick')
wallpaper('wall_cody', (150, 170, 196))
wallpaper('wall_lily', (232, 196, 220), (238, 208, 228))
wallpaper('wall_marcus', (64, 66, 96))
wallpaper('wall_school', (232, 226, 210))
gymfloor('gym_floor')
poster('poster_pizza', (36, 54, 110), [('poly', (245, 190, 70), [(80, 120), (320, 120), (200, 440)]), ('circle', (210, 60, 50), (150, 170, 190, 210)), ('circle', (210, 60, 50), (220, 210, 260, 250)), ('circle', (210, 60, 50), (180, 280, 215, 315))])
poster('poster_bolt', (240, 200, 60), [('poly', (30, 30, 40), [(230, 60), (120, 300), (200, 300), (150, 500), (300, 230), (215, 230), (280, 60)])])
poster('poster_game', (120, 60, 160), [('rect', (40, 40, 50), (70, 220, 330, 340)), ('circle', (240, 80, 90), (240, 250, 280, 290)), ('circle', (80, 200, 120), (280, 280, 310, 310)), ('rect', (220, 220, 220), (110, 270, 170, 290)), ('rect', (220, 220, 220), (130, 250, 150, 310))])
poster('poster_space', (20, 24, 50), [('circle', (240, 140, 80), (90, 120, 310, 340)), ('rect', (240, 200, 120), (60, 220, 340, 240)), ('circle', (255, 255, 255), (60, 420, 66, 426)), ('circle', (255, 255, 255), (320, 80, 326, 86)), ('circle', (255, 255, 255), (300, 460, 305, 465))])
poster('poster_band', (230, 90, 120), [('circle', (40, 30, 60), (100, 140, 300, 340)), ('circle', (230, 90, 120), (180, 220, 220, 260)), ('text', ((255, 255, 255), 'ROCK'), (200, 450, 70))])
poster('poster_formal', (30, 40, 90), [('text', ((255, 255, 255), 'WINTER'), (200, 150, 64)), ('text', ((180, 220, 255), 'FORMAL'), (200, 230, 64)), ('poly', (220, 235, 255), [(200, 300), (215, 345), (262, 345), (224, 372), (238, 418), (200, 390), (162, 418), (176, 372), (138, 345), (185, 345)]), ('text', ((255, 220, 120), '2 WEEKS!'), (200, 480, 44))])
poster('poster_formal2', (90, 40, 110), [('text', ((255, 255, 255), 'WINTER'), (200, 130, 64)), ('text', ((255, 200, 230), 'FORMAL'), (200, 210, 64)), ('circle', (255, 255, 255), (150, 280, 250, 380)), ('text', ((255, 230, 130), 'DEC 20'), (200, 470, 52))])
poster('poster_photo', (240, 240, 236), [('rect', (90, 130, 170), (50, 60, 350, 300)), ('poly', (70, 110, 80), [(50, 300), (150, 160), (240, 300)]), ('poly', (60, 90, 70), [(160, 300), (260, 180), (350, 300)]), ('circle', (250, 220, 120), (260, 90, 310, 140))])
poster('poster_soccer', (40, 140, 80), [('circle', (255, 255, 255), (110, 160, 290, 340)), ('poly', (30, 30, 30), [(200, 210), (240, 240), (225, 285), (175, 285), (160, 240)]), ('text', ((255, 255, 255), 'GO TEAM'), (200, 450, 52))])
print('textures ok')
