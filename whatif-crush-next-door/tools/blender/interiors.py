"""Other locations: Marcus's room, school hallway, cafeteria, library, gym (formal), parking lot.
Usage: TEXDIR=... python3 interiors.py OUTDIR [tags...]"""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(__file__))
import bpy
from lib import *

OUT = sys.argv[1]
ONLY = sys.argv[2:]
os.makedirs(OUT, exist_ok=True)


def room_shell(pref, x0, x1, y0, y1, h, floor_m, wall_m, ceil_m, holes=None):
    holes = holes or {}
    box2(pref + '_floor', x0, y0, -0.05, x1, y1, 0.0, floor_m)
    box2(pref + '_ceil', x0, y0, h, x1, y1, h + 0.05, ceil_m)
    wall_with_holes(pref + '_wS', 'x', y0, x0, x1, 0, h, holes.get('S', []), wall_m, 0.1)
    wall_with_holes(pref + '_wN', 'x', y1, x0, x1, 0, h, holes.get('N', []), wall_m, 0.1)
    wall_with_holes(pref + '_wW', 'y', x0, y0, y1, 0, h, holes.get('W', []), wall_m, 0.1)
    wall_with_holes(pref + '_wE', 'y', x1, y0, y1, 0, h, holes.get('E', []), wall_m, 0.1)


def marcus():
    reset(samples=int(os.environ.get('SAMPLES', 48)))
    floor = mat('mfloor', tex='wood_floor', tex_scale=2.0, rough=0.5)
    wall = mat('mwall', tex='wall_marcus', tex_scale=2.0, rough=0.9)
    ceil = mat('mceil', '#cfd0da')
    dark = mat('dark', '#1f2026', rough=0.4)
    room_shell('mr', 0, 4.2, 0, 4.0, 2.6, floor, wall, ceil, {'N': [(2.6, 3.8, 1.0, 2.2)]})
    box2('mr_outside', -5, 4.3, 0, 9, 4.4, 4, mat('night', '#0d1630', emit='#13214a', emit_strength=0.6))
    window('mr_win', 'x', 4.0, 3.2, 1.6, 1.2, 1.2, mat('mtrim', '#e8e8ee'))
    # desk with two monitors along south wall
    wood = mat('mdesk', '#2b2b33', rough=0.4)
    box2('mr_desk', 0.6, 0.1, 0.74, 2.6, 0.8, 0.78, wood, bevel=0.01)
    for x in (0.65, 2.5):
        box2('mr_deskleg', x, 0.15, 0, x + 0.06, 0.75, 0.74, dark)
    for i, x in enumerate((1.05, 1.95)):
        box2(f'mr_mon{i}', x - 0.38, 0.15, 0.86, x + 0.38, 0.2, 1.3, dark, bevel=0.01)
        box2(f'mr_scr{i}', x - 0.35, 0.205, 0.89, x + 0.35, 0.21, 1.27, emit_mat(f'mscr{i}', ['#6fd3ff', '#ff6fd8'][i], 2.0))
    box2('mr_kb', 1.2, 0.35, 0.78, 1.8, 0.5, 0.8, emit_mat('kbglow', '#9a6bff', 1.2))
    # LED strip along ceiling
    for wall_y in (0.06, 3.94):
        box2(f'mr_led{wall_y}', 0.1, wall_y - 0.02, 2.5, 4.1, wall_y + 0.02, 2.53, emit_mat('led', '#8a4dff', 8.0))
    box2('mr_ledW', 0.06, 0.1, 2.5, 0.1, 3.9, 2.53, emit_mat('led2', '#3fa0ff', 8.0))
    # gaming chair
    red = mat('mchair', '#1f9e8f', rough=0.5)
    box2('mr_chair_seat', 1.25, 1.1, 0.45, 1.85, 1.65, 0.55, red, bevel=0.03)
    box2('mr_chair_back', 1.25, 1.6, 0.55, 1.85, 1.72, 1.45, red, bevel=0.04)
    cyl('mr_chair_post', (1.55, 1.38, 0.25), 0.04, 0.4, dark)
    # bed along east wall
    box2('mr_bed', 2.9, 1.2, 0, 4.15, 3.2, 0.5, mat('mbedframe', '#3a2f2a'), bevel=0.02)
    box2('mr_blanket', 2.88, 1.18, 0.45, 4.15, 2.6, 0.62, mat('mblanket', '#e07a2f', rough=0.95), bevel=0.06)
    box2('mr_pillow', 3.1, 2.7, 0.5, 4.0, 3.15, 0.68, mat('mpillow', '#f0f0f0'), bevel=0.06)
    # posters, shelf, beanbag
    poster('mr_p1', (0.06, 2.0, 1.6), (0.6, 0.84), 'poster_game', '+x', emit=0.2)
    poster('mr_p2', (0.06, 3.0, 1.6), (0.5, 0.7), 'poster_space', '+x', emit=0.2)
    poster('mr_p3', (1.5, 3.94, 1.7), (0.5, 0.7), 'poster_soccer', '-y', emit=0.2)
    sphere('mr_beanbag', (0.6, 3.2, 0.3), 0.45, mat('bean', '#f08a24', rough=0.9), scale=(1, 1, 0.65))
    box2('mr_door', 0.0, 0.9, 0, 0.08, 1.8, 2.1, mat('mdoor', '#d8d8e0'))
    for i in range(6):
        sphere(f'mr_can{i}', (0.8 + i * 0.25, 0.6, 0.83), 0.035, mat('can', ['#2ecc71', '#e74c3c'][i % 2], metal=0.6, rough=0.3), scale=(1, 1, 1.6))
    area('mr_fill', (2.1, 2.0, 2.5), 2.0, 70, '#b9a8ff')
    point('mr_monlight', (1.5, 0.6, 1.1), 40, '#7fd0ff', 0.3)
    point('mr_lamp', (3.8, 3.5, 1.2), 25, '#ffb070', 0.1)
    world('#0d1630', '#1b2a58', 0.4)
    camera('mr_main', (1.45, 0.28, 1.3), (1.7, 3.6, 1.0), 22)
    camera('mr_wide', (3.9, 0.3, 2.0), (1.2, 3.0, 0.9), 20)


def school():
    reset(samples=int(os.environ.get('SAMPLES', 48)))
    tile = mat('tile', tex='tiles_school', tex_scale=2.4, rough=0.25)
    wall = mat('swall', tex='wall_school', tex_scale=3.0, rough=0.8)
    ceil = mat('sceil', '#ecebe6', rough=0.9)
    teal = mat('locker_teal', '#2a8c96', rough=0.35, metal=0.3)
    orange = mat('locker_or', '#e39a3b', rough=0.35, metal=0.3)
    dark = mat('dark', '#26262c', rough=0.5)
    vent = mat('vent', '#1d3c42', rough=0.6)
    W, L, H = 3.8, 34.0, 3.2
    box2('sh_floor', -W / 2, 0, -0.05, W / 2, L, 0.0, tile)
    box2('sh_ceil', -W / 2, 0, H, W / 2, L, H + 0.05, ceil)
    box2('sh_wallW', -W / 2 - 0.1, 0, 0, -W / 2, L, H, wall)
    box2('sh_wallE', W / 2, 0, 0, W / 2 + 0.1, L, H, wall)
    box2('sh_end', -W / 2, L, 0, W / 2, L + 0.1, H, mat('endwall', '#cfd9e6', emit='#ffffff', emit_strength=0.4))
    # lockers both sides
    rng = random.Random(3)
    for side, m in ((-1, teal), (1, orange)):
        x = side * (W / 2 - 0.25)
        for i in range(52):
            y = 1.0 + i * 0.42
            if 8.0 < y < 10.6 and side == 1:
                continue  # gap for vending machine / posters
            box2(f'sh_lock{side}_{i}', x - 0.25, y, 0.15, x + 0.25, y + 0.4, 2.0, m)
            for k in range(3):
                zz = 1.55 + k * 0.08
                xf = x - side * 0.255
                box2(f'sh_vent{side}_{i}_{k}', xf - 0.006, y + 0.08, zz, xf + 0.006, y + 0.32, zz + 0.025, vent)
            box2(f'sh_handle{side}_{i}', x - side * 0.26 - 0.01, y + 0.3, 1.0, x - side * 0.26 + 0.01, y + 0.34, 1.15, mat('chrome', '#cfd3da', rough=0.2, metal=1.0))
        box2(f'sh_lockbase{side}', x - 0.25, 1.0, 0, x + 0.25, 1.0 + 52 * 0.42, 0.15, dark)
        box2(f'sh_locktop{side}', x - 0.27, 1.0, 2.0, x + 0.27, 1.0 + 52 * 0.42, 2.06, m)
    # vending machine + posters in the gap on east side
    box2('sh_vend', W / 2 - 0.85, 8.4, 0, W / 2 - 0.05, 9.5, 1.95, mat('vend', '#c0392b', rough=0.3), bevel=0.02)
    box2('sh_vend_glass', W / 2 - 0.86, 8.5, 0.6, W / 2 - 0.85, 9.2, 1.8, emit_mat('vendglow', '#e8f4ff', 1.5))
    poster('sh_poster_v', (W / 2 - 0.87, 9.35, 1.2), (0.25, 0.35), 'poster_formal', '-x')
    poster('sh_poster1', (W / 2 - 0.02, 9.95, 1.5), (0.5, 0.7), 'poster_formal2', '-x')
    poster('sh_poster2', (W / 2 - 0.02, 10.35, 1.5), (0.35, 0.5), 'poster_formal', '-x')
    for i in range(10):
        side = -1 if i % 2 else 1
        y = 2.0 + i * 3.1 + rng.uniform(-0.3, 0.3)
        poster(f'sh_lposter{i}', (side * (W / 2 - 0.505), y, 1.55 + rng.uniform(-0.1, 0.1)), (0.32, 0.45), ['poster_formal', 'poster_formal2'][i % 2], '+x' if side < 0 else '-x')
    # ceiling lights
    for i in range(10):
        y = 2.0 + i * 3.4
        box2(f'sh_lightpanel{i}', -0.6, y - 0.3, H - 0.03, 0.6, y + 0.3, H, emit_mat('panel', '#fffaf0', 6.0))
        area(f'sh_light{i}', (0, y, H - 0.1), 1.0, 220, '#fff6e8', rot=(0, 0, 0))
    # banners (pennants) like the reference hallway
    pen = ['#2a4d8f', '#f2b134', '#ffffff', '#2a8c96', '#e76f51']
    for i in range(40):
        y = 3.0 + i * 0.55
        from lib import _obj
        _obj(f'sh_pen{i}', [(-0.12, 0, 0), (0.12, 0, 0), (0, 0, -0.3)], [(0, 1, 2)], mat('pen' + pen[i % 5], pen[i % 5], rough=0.8), (rng.uniform(-1.2, 1.2), y, H - 0.35))
    # trophy case on west wall near camera
    world('#dfe8f0', '#ffffff', 0.5)
    camera('sh_hall', (0.3, 0.6, 1.6), (0.0, 20, 1.3), 24)
    camera('sh_lockers', (-0.9, 3.2, 1.5), (1.9, 6.0, 1.25), 26)
    camera('sh_posters', (-1.2, 7.0, 1.5), (1.9, 9.8, 1.3), 26)


def cafeteria():
    reset(samples=int(os.environ.get('SAMPLES', 48)))
    tile = mat('ctile', tex='tiles_cafe', tex_scale=3.0, rough=0.3)
    wall = mat('cwall', tex='wall_school', tex_scale=3.0, rough=0.8)
    room_shell('caf', -8, 8, 0, 16, 3.6, tile, wall, mat('cceil', '#efeee8'), {'N': [(-6, -3, 1.0, 2.8), (-1.5, 1.5, 1.0, 2.8), (3, 6, 1.0, 2.8)]})
    for c in (-4.5, 0, 4.5):
        window(f'caf_win{c}', 'x', 16, c, 1.9, 3.0, 1.8, mat('ctrim', '#f0f0f0'))
    box2('caf_outside', -20, 17, -1, 20, 17.2, 8, mat('sky', '#bfe0ff', emit='#cfe8ff', emit_strength=1.5))
    top = mat('table', '#e9e4d8', rough=0.35)
    bench = mat('bench', '#2f6fb3', rough=0.4)
    leg = mat('leg', '#5a5f68', metal=0.6, rough=0.4)
    for row in range(3):
        for col in range(2):
            cx, cy = -3.5 + col * 7.0, 4 + row * 3.6
            pref = 'caft' if (row == 0 and col == 0) else f'caf_t{row}{col}'
            box2(pref + '_top', cx - 2.2, cy - 0.45, 0.72, cx + 2.2, cy + 0.45, 0.76, top, bevel=0.01)
            for s in (-1, 1):
                box2(f'{pref}_bench{s}', cx - 2.1, cy + s * 0.85 - 0.18, 0.42, cx + 2.1, cy + s * 0.85 + 0.18, 0.47, bench, bevel=0.01)
            box2(f'{pref}_leg', cx - 0.05, cy - 0.9, 0, cx + 0.05, cy + 0.9, 0.72, leg)
    # trays & food on main table
    for i, x in enumerate((-4.6, -3.0, -1.8)):
        box2(f'caft_tray{i}', x - 0.25, 3.65, 0.76, x + 0.25, 3.95, 0.78, mat('tray', ['#e74c3c', '#3498db', '#2ecc71'][i]))
        sphere(f'caft_food{i}', (x, 3.8, 0.8), 0.07, mat('mash', '#f4ecd0'), scale=(1.4, 1, 0.5))
    # serving counter at back
    box2('caf_counter', -7.5, 14.6, 0, -1.0, 15.6, 1.0, mat('steel', '#b8bec6', metal=0.8, rough=0.3))
    for i in range(6):
        area(f'caf_light{i}', (-4 + (i % 3) * 4, 4 + (i // 3) * 7, 3.5), 1.4, 300, '#fff6ea')
    world('#cfe8ff', '#ffffff', 0.6)
    sun('csun', (55, 0, 180), 2.5, '#fff1d6')
    camera('caf_table', (-3.5, 2.2, 1.12), (-3.5, 6.0, 0.95), 30, fg=['caft_top', 'caft_tray', 'caft_food'])
    camera('caf_wide', (6.5, 1.2, 2.2), (-2.0, 9.0, 0.8), 22)


def library():
    reset(samples=int(os.environ.get('SAMPLES', 48)))
    floor = mat('lcarpet', tex='carpet_beige', tex_scale=1.0, rough=1.0)
    wall = mat('lwall', '#d8c9a8', rough=0.9)
    room_shell('lib', -6, 6, 0, 12, 3.2, floor, wall, mat('lceil', '#efe9dd'))
    wood = mat('lwood', '#7a4f32', rough=0.5)
    rng = random.Random(9)
    for i, x in enumerate((-4.5, -2.0, 2.0, 4.5)):
        for y0 in (3.0, 7.0):
            # open double-sided bookcase: back panel, end panels, top and shelf boards, books facing both aisles
            box2(f'lib_shelf{i}_{y0}_back', x - 0.02, y0, 0, x + 0.02, y0 + 3.0, 2.2, wood)
            for ye in (y0, y0 + 2.95):
                box2(f'lib_shelf{i}_{y0}_end{ye}', x - 0.26, ye, 0, x + 0.26, ye + 0.05, 2.2, wood, bevel=0.005)
            for k in range(6):
                box2(f'lib_shelf{i}_{y0}_board{k}', x - 0.26, y0 + 0.05, k * 0.43, x + 0.26, y0 + 2.95, k * 0.43 + 0.04, wood)
            box2(f'lib_shelf{i}_{y0}_top', x - 0.27, y0 - 0.01, 2.16, x + 0.27, y0 + 3.01, 2.2, wood, bevel=0.005)
            for k in range(5):
                for sd in (-1, 1):
                    books(f'lib_b{i}_{y0}_{k}_{sd}', y0 + 0.07, y0 + 2.93, x + sd * 0.13, 0.04 + k * 0.43, 0.2, rng, 'y', 0.36)
    box2('lib_table', -1.2, 1.5, 0.74, 1.2, 2.5, 0.78, mat('ltable', '#a0703f', rough=0.45), bevel=0.01)
    for x in (-1.1, 1.05):
        box2('lib_tleg', x, 1.6, 0, x + 0.05, 2.4, 0.74, wood)
    point('lib_lamp', (0.4, 2.0, 1.2), 20, '#ffd28a', 0.1)
    cyl('lib_lampshade', (0.4, 2.0, 1.15), 0.12, 0.15, mat('lshade', '#2e7d32', emit='#ffd28a', emit_strength=0.5), r2=0.06)
    for i in range(4):
        area(f'lib_light{i}', (-3 + (i % 2) * 6, 3 + (i // 2) * 5, 3.1), 1.2, 180, '#ffe9c8')
    world('#fff4e0', '#ffffff', 0.3)
    camera('lib_main', (-3.25, 1.2, 1.5), (-3.1, 8.0, 1.2), 22)


def gym():
    reset(samples=int(os.environ.get('SAMPLES', 48)))
    floor = mat('gfloor', tex='gym_floor', tex_scale=3.0, rough=0.25)
    wall = mat('gwall', tex='brick', tex_scale=2.5, rough=0.85, tex_tint='#8a8aa0')
    room_shell('gym', -14, 14, 0, 24, 8.0, floor, wall, mat('gceil', '#2a2a35'))
    # court lines
    for y in (4, 12, 20):
        box2(f'gym_line{y}', -12, y - 0.04, 0.0, 12, y + 0.04, 0.004, mat('gline', '#f4f4f4'))
    # bleachers folded on west wall
    for k in range(6):
        box2(f'gym_bleach{k}', -13.9, 3, 0.3 + k * 0.45, -13.9 + 0.3 + k * 0.05, 21, 0.75 + k * 0.45, mat('bleach', '#8a6a4a'))
    # string lights (catenaries)
    cols = ['#ffd27a', '#ff9ad5', '#9ad5ff', '#c6ff9a']
    for line in range(9):
        y = 3 + line * 2.4
        for k in range(30):
            t = k / 29
            x = -13 + t * 26
            z = 6.6 - math.sin(t * math.pi) * 1.4
            sphere(f'gym_bulb{line}_{k}', (x, y, z), 0.05, emit_mat('bulb' + cols[(line + k) % 4], cols[(line + k) % 4], 20.0), sub=1)
    # balloons
    rng = random.Random(4)
    bc = ['#e84a8a', '#6a5acd', '#ffffff', '#4ab0e8', '#f2c14e']
    for i in range(70):
        x = rng.choice([-13.3, 13.3]) if i % 3 else rng.uniform(-13, 13)
        y = rng.uniform(1, 23) if i % 3 else rng.choice([23.3])
        sphere(f'gym_ball{i}', (x, y, rng.uniform(0.3, 2.6)), 0.25, mat('bal' + bc[i % 5], bc[i % 5], rough=0.2), scale=(1, 1, 1.2), sub=2)
    # DJ booth + banner
    box2('gym_dj', -2.5, 21.5, 0, 2.5, 22.6, 1.1, mat('dj', '#1d1d26', rough=0.3), bevel=0.02)
    box2('gym_dj_front', -2.5, 21.48, 0.2, 2.5, 21.5, 0.9, emit_mat('djglow', '#7f5cff', 3.0))
    poster('gym_banner', (0, 23.94, 4.2), (6.0, 1.6), 'poster_formal2', '-y', emit=0.6)
    # colored lights
    spot('gym_spot1', (-8, 4, 7.5), (-2, 12, 0), 4000, '#8a5cff', 50, 0.4)
    spot('gym_spot2', (8, 4, 7.5), (2, 12, 0), 4000, '#ff5ca8', 50, 0.4)
    spot('gym_spot3', (0, 20, 7.5), (0, 10, 0), 3500, '#5cc8ff', 60, 0.4)
    area('gym_fill', (0, 12, 7.5), 8.0, 900, '#ffd8b0')
    world('#05050a', '#0a0a14', 0.2)
    camera('gym_dance', (1.5, 3.0, 1.55), (0.0, 14.0, 1.6), 26)
    camera('gym_wide', (-9.5, 1.0, 3.2), (2.0, 16.0, 1.0), 20)


def lot():
    reset(samples=int(os.environ.get('SAMPLES', 48)))
    asph = mat('asphalt', tex='asphalt', tex_scale=4.0, rough=0.85)
    box2('lot_ground', -40, -30, -0.1, 40, 30, 0.0, asph)
    for i in range(10):
        box2(f'lot_line{i}', -12 + i * 3, -6, 0.0, -11.9 + i * 3, -1, 0.01, mat('lline', '#f0f0f0'))
    brick = mat('brick', tex='brick', tex_scale=2.4, rough=0.85)
    box2('lot_school', -30, 4, 0, 30, 14, 9, brick)
    for i in range(12):
        x = -22 + i * 4
        box2(f'lot_win{i}', x - 1.0, 3.95, 1.4, x + 1.0, 4.0, 3.0, emit_mat('swin', '#ffd9a0', 2.0 if i % 3 else 0.2))
        box2(f'lot_win2{i}', x - 1.0, 3.95, 5.0, x + 1.0, 4.0, 6.6, emit_mat('swin2', '#ffd9a0', 1.5 if i % 4 == 1 else 0.1))
    box2('lot_door', -1.5, 3.9, 0, 1.5, 4.0, 2.6, emit_mat('sdoor', '#ffe2b0', 1.2))
    box2('lot_awning', -2.5, 2.5, 2.7, 2.5, 4.0, 2.9, mat('awn', '#2a3a6a'))
    point('lot_doorlight', (0, 3.2, 2.5), 200, '#ffd09a', 0.2)
    for i, x in enumerate((-12, 0, 12)):
        cyl(f'lot_pole{i}', (x, -3.5, 3.0), 0.08, 6.0, mat('dark', '#26262c'))
        box2(f'lot_head{i}', x - 0.3, -3.8, 5.9, x + 0.3, -3.2, 6.05, emit_mat('lhead', '#fff0d0', 8.0))
        spot(f'lot_spot{i}', (x, -3.5, 5.85), (x, -3.5, 0), 1500, '#ffe2b8', 100, 0.3)
    car('lot_car1', -9, -3.5, math.pi / 2, '#9b2335')
    car('lot_car2', 6, -3.5, math.pi / 2, '#d7d9dd')
    car('lot_car3', 9, -3.5, math.pi / 2, '#2c3e50')
    # snow-ish frost: pale bluish world
    world('#0f1d40', '#26386a', 2.0)
    sun('lot_moon', (50, 0, 200), 0.8, '#a8bcff')
    camera('lot_night', (3.0, -10.5, 1.6), (1.0, 3.0, 1.6), 24)


SETS = {
    'mr_main': (marcus, 'mr_main'), 'mr_wide': (marcus, 'mr_wide'),
    'sh_hall': (school, 'sh_hall'), 'sh_lockers': (school, 'sh_lockers'), 'sh_posters': (school, 'sh_posters'),
    'caf_table': (cafeteria, 'caf_table'), 'caf_wide': (cafeteria, 'caf_wide'),
    'lib_main': (library, 'lib_main'),
    'gym_dance': (gym, 'gym_dance'), 'gym_wide': (gym, 'gym_wide'),
    'lot_night': (lot, 'lot_night'),
}

if __name__ == '__main__':
    todo = ONLY or list(SETS)
    built = None
    for tag in todo:
        fn, cam = SETS[tag]
        if built is not fn:
            fn()
            built = fn
        render_cam(cam, OUT, tag)
        print('RENDERED', tag, flush=True)
