"""Neighborhood: Cody's house + bedroom, Lily's house + bedroom (windows facing each other),
side yard / driveway, street, porch, bus stop.  Usage:
  TEXDIR=... python3 neighborhood.py OUTDIR [shot names...]"""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(__file__))
import bpy
from lib import *

OUT = sys.argv[1]
ONLY = sys.argv[2:]
os.makedirs(OUT, exist_ok=True)
R = random.Random(7)


def build():
    reset(samples=int(os.environ.get('SAMPLES', 48)))
    # ---------- materials ----------
    grass = mat('grass', tex='grass', tex_scale=3.0, rough=0.95)
    asph = mat('asphalt', tex='asphalt', tex_scale=4.0, rough=0.9)
    side = mat('sidewalk', tex='sidewalk', tex_scale=1.6, rough=0.9)
    conc = mat('concrete', tex='concrete', tex_scale=3.0, rough=0.9)
    sid_b = mat('siding_b', tex='siding_blue', tex_scale=2.2, rough=0.8)
    sid_c = mat('siding_c', tex='siding_cream', tex_scale=2.2, rough=0.8, tex_tint='#fff0d0')
    roof = mat('roof', tex='shingles', tex_scale=1.6, rough=0.9)
    trim = mat('trim', '#f4f1ea', rough=0.5)
    floorw = mat('floorw', tex='wood_floor', tex_scale=2.2, rough=0.45)
    carpet_b = mat('carpet_b', tex='carpet_blue', tex_scale=1.0, rough=1.0)
    rug = mat('rug', tex='rug_red', tex_scale=1.0, rough=1.0)
    wall_c = mat('wall_cody', tex='wall_cody', tex_scale=2.5, rough=0.9)
    wall_l = mat('wall_lily', tex='wall_lily', tex_scale=2.5, rough=0.9)
    wall_w = mat('wall_white', '#ece6dc', rough=0.9)
    ceil = mat('ceil', '#f3f0ea', rough=0.9)
    wood = mat('wood', '#8a5a3a', rough=0.55)
    wood_l = mat('wood_l', '#c89a6a', rough=0.55)
    white = mat('white', '#f5f5f2', rough=0.5)
    dark = mat('dark', '#26262c', rough=0.5)
    sheet_c = mat('sheet_c', '#3d5a8a', rough=0.9)
    sheet_w = mat('sheet_w', '#eef0f4', rough=0.9)
    sheet_l = mat('sheet_l', '#b9a2e0', rough=0.9)
    curt_c = mat('curtain_c', '#2f4f7a', rough=0.95, translucent=0.25)
    curt_l = mat('curtain_l', '#d6b4ea', rough=0.95, translucent=0.35)
    cardboard = mat('cardboard', '#c4935a', rough=0.9)
    metal = mat('metal', '#9aa1aa', rough=0.35, metal=0.8)
    lampsh = mat('lampshade', '#fff1d2', rough=0.8, emit='#ffd9a0', emit_strength=float(os.environ.get('LAMPGLOW', 0)), translucent=0.4)

    # ---------- ground / street ----------
    box2('ground', -80, -40, -0.1, 80, 60, 0.0, grass)
    box2('street', -80, -16, -0.05, 80, -8.2, 0.01, asph)
    for xx in range(-78, 80, 6):
        box2(f'lane_{xx}', xx, -12.15, 0.01, xx + 3, -12.05, 0.015, mat('lane', '#f0e6b0', rough=0.6))
    box2('curb', -80, -8.3, 0.0, 80, -8.05, 0.14, conc)
    box2('sidewalk', -80, -8.05, 0.0, 80, -6.3, 0.1, side)
    box2('curb2', -80, -16.2, 0.0, 80, -15.95, 0.14, conc)
    box2('sidewalk2', -80, -17.9, 0.0, 80, -16.2, 0.1, side)
    # driveway between houses
    box2('driveway', 0.0, -8.05, 0.0, 3.2, 9.0, 0.03, conc)
    box2('walk_lily', 7.9, -6.3, 0.0, 9.1, -2.2, 0.03, side)
    box2('walk_cody', -7.6, -6.3, 0.0, -6.4, -1.8, 0.03, side)

    # ---------- houses ----------
    def house(pref, x0, x1, y0, y1, siding, roofcol=roof, side_holes=None, side_x=None, front_holes=None, h=6.0):
        """exterior shell; side_holes on the wall at side_x"""
        t = 0.2
        # front (y0) and back (y1)
        wall_with_holes(pref + '_ext_front', 'x', y0, x0, x1, 0, h, front_holes or [], siding, t)
        wall_with_holes(pref + '_ext_back', 'x', y1, x0, x1, 0, h, [], siding, t)
        for xx in (x0, x1):
            holes = side_holes if (side_x is not None and abs(xx - side_x) < 0.01) else []
            wall_with_holes(f'{pref}_ext_side{int(xx)}', 'y', xx, y0, y1, 0, h, holes, siding, t)
        # gables (front/back triangles) + roof planes (ridge along y)
        midx, rh = (x0 + x1) / 2, 2.4
        for yy in (y0, y1):
            v = [(x0 - 0.1, yy - 0.1, h), (x1 + 0.1, yy - 0.1, h), (midx, yy - 0.1, h + rh), (x0 - 0.1, yy + 0.1, h), (x1 + 0.1, yy + 0.1, h), (midx, yy + 0.1, h + rh)]
            _f = [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]
            from lib import _obj
            _obj(f'{pref}_ext_gable{int(yy)}', v, _f, siding, (0, 0, 0))
        half = (x1 - x0) / 2 + 0.5
        slope = math.atan2(rh, (x1 - x0) / 2)
        ln = math.hypot(half, rh * half / ((x1 - x0) / 2))
        for sgn in (-1, 1):
            cx = midx + sgn * half / 2
            cz = h + rh / 2 - 0.12 * 0
            box(f'{pref}_ext_roof{sgn}', (cx, (y0 + y1) / 2, h + rh / 2 + 0.05), (ln, y1 - y0 + 1.0, 0.16), roofcol,
                rot=(0, sgn * slope, 0))
        # floor slab between floors (visible through windows)
        box2(pref + '_slab', x0 + 0.1, y0 + 0.1, 2.8, x1 - 0.1, y1 - 0.1, 2.96, mat('slab', '#d9d4cc'))
        box2(pref + '_ceilslab', x0 + 0.1, y0 + 0.1, 5.76, x1 - 0.1, y1 - 0.1, 5.9, ceil)
        # foundation
        box2(pref + '_found', x0 - 0.12, y0 - 0.12, 0, x1 + 0.12, y1 + 0.12, 0.3, conc)

    # Cody's house x -12..-2 ; Lily's house x 4..14
    WIN_Y, WIN_W, WIN_H, WIN_Z = 5.1, 1.3, 1.2, 4.35
    LOW_Z = 1.55
    house('cody', -12, -2, 0, 10, sid_b, side_x=-2,
          side_holes=[(WIN_Y - WIN_W / 2, WIN_Y + WIN_W / 2, WIN_Z - WIN_H / 2, WIN_Z + WIN_H / 2), (WIN_Y - 0.6, WIN_Y + 0.6, LOW_Z - 0.6, LOW_Z + 0.6)],
          front_holes=[(-9.9, -8.6, 0.95, 2.25), (-5.4, -4.1, 0.95, 2.25), (-7.5, -6.5, 0.35, 2.55), (-9.9, -8.6, 3.75, 4.95), (-5.4, -4.1, 3.75, 4.95)])
    house('lily', 4, 14, 0, 10, sid_c, side_x=4,
          side_holes=[(WIN_Y - WIN_W / 2, WIN_Y + WIN_W / 2, WIN_Z - WIN_H / 2, WIN_Z + WIN_H / 2), (WIN_Y - 0.65, WIN_Y + 0.65, LOW_Z - 0.6, LOW_Z + 0.6)],
          front_holes=[(5.0, 6.3, 0.95, 2.25), (11.2, 12.5, 0.95, 2.25), (8.0, 9.0, 0.45, 2.65), (5.0, 6.3, 3.75, 4.95), (11.2, 12.5, 3.75, 4.95), (8.0, 9.0, 3.75, 4.95)])
    # side windows (the important ones)
    window('cody_win', 'y', -2, WIN_Y, WIN_Z, WIN_W, WIN_H, trim, mullion=False)
    window('cody_win_low', 'y', -2, WIN_Y, LOW_Z, 1.2, 1.2, trim)
    window('lily_win', 'y', 4, WIN_Y, WIN_Z, WIN_W, WIN_H, trim, mullion=False)
    window('lily_win_low', 'y', 4, WIN_Y, LOW_Z, 1.3, 1.2, trim, mullion=False)
    # front windows (dark glass by day, glowing at night)
    night = os.environ.get('NIGHT') == '1'
    fw = emit_mat('lit_win', '#ffcf8a', 2.2) if night else mat('front_glass', '#2a3442', rough=0.1, metal=0.3)
    for i, (a, b, z0, z1) in enumerate([(-9.9, -8.6, 0.95, 2.25), (-5.4, -4.1, 0.95, 2.25), (-9.9, -8.6, 3.75, 4.95), (-5.4, -4.1, 3.75, 4.95)]):
        box2(f'codyfront_glass{i}', a, -0.02, z0, b, 0.02, z1, fw if (night and i % 2 == 0) else mat('front_glass', '#2a3442', rough=0.1, metal=0.3))
        window(f'codyfront_win{i}', 'x', 0, (a + b) / 2, (z0 + z1) / 2, b - a, z1 - z0, trim, glass=False)
    for i, (a, b, z0, z1) in enumerate([(5.0, 6.3, 0.95, 2.25), (11.2, 12.5, 0.95, 2.25), (5.0, 6.3, 3.75, 4.95), (11.2, 12.5, 3.75, 4.95), (8.0, 9.0, 3.75, 4.95)]):
        box2(f'lilyfront_glass{i}', a, -0.02, z0, b, 0.02, z1, fw if (night and i in (0, 1)) else mat('front_glass', '#2a3442', rough=0.1, metal=0.3))
        window(f'lilyfront_win{i}', 'x', 0, (a + b) / 2, (z0 + z1) / 2, b - a, z1 - z0, trim, glass=False)
    # doors
    door_m = mat('door_red', '#7a2a2a', rough=0.4)
    box2('cody_door', -7.5, -0.08, 0.35, -6.5, 0.0, 2.55, mat('door_navy', '#2c3e5c', rough=0.4))
    box2('lily_door', 8.0, -0.08, 0.45, 9.0, 0.0, 2.65, mat('door_green', '#355e4a', rough=0.4))
    sphere('lily_knob', (8.85, -0.12, 1.5), 0.04, metal)
    # Lily's porch
    box2('porch_floor', 6.4, -2.4, 0.0, 10.6, 0.0, 0.45, mat('porchwood', '#9b8068', rough=0.7))
    for i in range(3):
        box2(f'porch_step{i}', 7.8, -2.4 - (i + 1) * 0.32, 0, 9.2, -2.4 - i * 0.32, 0.45 - (i + 1) * 0.15 + 0.15 - 0.0, conc)
    for xx in (6.55, 10.45):
        box2(f'porch_post{xx}', xx - 0.08, -2.35, 0.45, xx + 0.08, -2.2, 3.0, trim)
    box2('porch_roof', 6.2, -2.7, 2.95, 10.8, 0.0, 3.1, trim)
    for xx in (6.6, 9.4):
        box2(f'porch_rail{xx}', xx, -2.32, 0.45, xx + 1.0 if xx < 8 else xx + 1.0, -2.24, 1.3, trim)
    # porch light
    box2('porch_lamp', 9.25, -0.16, 1.85, 9.45, -0.02, 2.15, emit_mat('porchlamp', '#ffe2a8', 6.0 if night and os.environ.get('PORCH', '1') == '1' else 0.3))
    if night and os.environ.get('PORCH', '1') == '1':
        point('porch_light', (9.35, -0.6, 2.2), 60, '#ffcf8a', 0.15)
    # Cody's porch steps
    box2('cody_stoop', -8.0, -1.4, 0, -6.0, 0, 0.35, conc)
    # mailbox, bushes, trees
    for i, (x, y) in enumerate([(-11, -1.2), (-3.2, -1.0), (5.0, -1.0), (12.8, -1.1)]):
        bush(f'bush{i}', x, y, 0.7, '#4f7f3c', random.Random(i))
    for i, (x, y, h) in enumerate([(-14.5, -4, 6), (16.5, -3.5, 6.5), (-6, 14, 7), (9, 14.5, 7.5), (1.5, 15, 6.5), (-20, 6, 6), (22, 8, 7)]):
        tree(f'tree{i}', x, y, 0, h, 2.0, random.Random(i * 3), leaf=['#4f8a3c', '#5a9442', '#46803a'][i % 3])
    # back fence
    fence = mat('fence', '#b08a64', rough=0.8)
    for xx in [x * 0.18 for x in range(-80, 110)]:
        box2(f'fence_{xx:.2f}', xx, 11.8, 0, xx + 0.15, 11.85, 1.6, fence)
    box2('fence_rail', -14.4, 11.85, 1.1, 19.8, 11.92, 1.2, fence)
    # neighbors (simple) along street, and houses across the street
    cols = [sid_b, sid_c, mat('siding_g', tex='siding_cream', tex_scale=2.2, tex_tint='#b8d8b0'), mat('siding_p', tex='siding_cream', tex_scale=2.2, tex_tint='#f0c8c0')]
    for i, xx in enumerate([-30, -18, 20, 32]):
        house(f'nb{i}', xx - 5, xx + 5, 0, 10, cols[i % 4], front_holes=[(xx - 3.5, xx - 2.2, 0.95, 2.25), (xx + 2.2, xx + 3.5, 0.95, 2.25), (xx - 0.5, xx + 0.5, 0.35, 2.55)])
        for j, a in enumerate([xx - 3.5, xx + 2.2]):
            box2(f'nb{i}_g{j}', a, -0.02, 0.95, a + 1.3, 0.02, 2.25, fw if (night and (i + j) % 2) else mat('front_glass', '#2a3442', rough=0.1, metal=0.3))
    for i, xx in enumerate([-24, -12, 0, 12, 24, 36]):
        house(f'ac{i}', xx - 4.5, xx + 4.5, -32, -24, cols[(i + 1) % 4], front_holes=[(xx - 3, xx - 1.8, 0.95, 2.25), (xx + 1.8, xx + 3, 0.95, 2.25)])
        for j, a in enumerate([xx - 3, xx + 1.8]):
            box2(f'ac{i}_g{j}', a, -24.02, 0.95, a + 1.2, -23.98, 2.25, fw if (night and (i + j) % 3 == 0) else mat('front_glass', '#2a3442', rough=0.1, metal=0.3))
    # street lights
    for i, xx in enumerate([-10, 10, 28]):
        cyl(f'pole{i}', (xx, -7.0, 2.6), 0.07, 5.2, dark, seg=10)
        box2(f'pole{i}_arm', xx - 0.05, -7.0, 5.1, xx + 0.05, -8.2, 5.2, dark)
        box2(f'pole{i}_head', xx - 0.22, -8.5, 5.0, xx + 0.22, -7.9, 5.15, emit_mat('streetlamp', '#ffd9a0', 8.0 if night else 0.2))
        if night:
            spot(f'streetlight{i}', (xx, -8.2, 4.95), (xx, -8.2, 0), 900, '#ffc98a', 110, 0.3)
    # bus stop (east)
    cyl('bus_pole', (24, -7.0, 1.4), 0.04, 2.8, metal, seg=10)
    box2('bus_sign', 23.7, -7.04, 2.35, 24.3, -6.98, 2.85, mat('bus_sign', '#1f6fd1', rough=0.4))
    box2('bus_sign_w', 23.8, -7.06, 2.45, 24.2, -7.04, 2.75, white)
    box2('bus_bench_seat', 25.0, -7.6, 0.45, 27.0, -7.1, 0.52, wood_l, bevel=0.01)
    box2('bus_bench_back', 25.0, -7.15, 0.55, 27.0, -7.08, 0.95, wood_l, bevel=0.01)
    for xx in (25.1, 26.9):
        box2(f'bus_leg{xx}', xx - 0.04, -7.55, 0.1, xx + 0.04, -7.15, 0.45, dark)
    # moving truck (east of Lily's house, on the street) + boxes on driveway (day)
    if os.environ.get('TRUCK') == '1':
        tw = mat('truck_white', '#f2f2f0', rough=0.4)
        box2('truck_box', 16.0, -11.2, 0.8, 21.0, -8.8, 4.0, tw, bevel=0.05)
        box2('truck_stripe', 16.0, -11.22, 2.2, 21.0, -8.78, 2.7, mat('truck_orange', '#f08a24', rough=0.4))
        box2('truck_cab', 23.0, -11.1, 0.7, 23.2, -8.9, 2.9, mat('truck_cabc', '#f08a24', rough=0.35), bevel=0.12)
        box2('truck_ws', 24.8, -10.9, 2.0, 25.22, -9.1, 2.75, mat('car_glass', '#1a2230', rough=0.1, metal=0.2))
        for xx in (17.2, 21.5, 24.3):
            for yy in (-11.2, -8.8):
                cyl('truck_wheel', (xx, yy, 0.5), 0.5, 0.35, mat('tire', '#1b1b1d', rough=0.8), rot=(math.pi / 2, 0, 0))
        box2('truck_ramp', 15.0, -10.6, 0.05, 16.0, -9.4, 0.25, metal)
        for i in range(9):
            x, y = 1.0 + (i % 3) * 0.62 + R.uniform(-0.05, 0.05), -4.5 + (i // 3) * 0.7
            hgt = 0.45 + (i % 2) * 0.1
            box2(f'mbox{i}', x - 0.28, y - 0.25, 0.03, x + 0.28, y + 0.25, 0.03 + hgt, cardboard, bevel=0.01)
            if i % 3 == 0:
                box2(f'mbox{i}b', x - 0.25, y - 0.22, 0.03 + hgt, x + 0.25, y + 0.22, 0.03 + hgt + 0.4, cardboard, bevel=0.01)
    # cars
    if os.environ.get('JAKE_DRIVE') == '1':
        car('jake', 1.6, -3.2, math.pi / 2, '#1e88e5')
    if os.environ.get('JAKE_STREET') == '1':
        car('jake', 8.5, -10.0, 0.0, '#1e88e5')
    car('parked', -16, -9.4, 0.0, '#9aa3ad')

    # ---------- Cody's bedroom (2nd floor, east side of his house) ----------
    X0, X1, Y0, Y1, Z0, Z1 = -6.2, -2.1, 3.0, 7.2, 3.0, 5.7
    box2('codyroom_floor', X0, Y0, Z0 - 0.02, X1, Y1, Z0, carpet_b)
    wall_with_holes('codyroom_wS', 'x', Y0, X0, X1, Z0, Z1, [(-5.6, -4.7, Z0, Z0 + 2.1)], wall_c, 0.1)
    wall_with_holes('codyroom_wN', 'x', Y1, X0, X1, Z0, Z1, [], wall_c, 0.1)
    wall_with_holes('codyroom_wW', 'y', X0, Y0, Y1, Z0, Z1, [], wall_c, 0.1)
    # inner face of the exterior wall (east) painted
    wall_with_holes('codyroom_wE', 'y', X1 - 0.025, Y0, Y1, Z0, Z1, [(WIN_Y - WIN_W / 2, WIN_Y + WIN_W / 2, WIN_Z - WIN_H / 2, WIN_Z + WIN_H / 2)], wall_c, 0.04)
    box2('codyroom_ceil', X0, Y0, Z1, X1, Y1, Z1 + 0.05, ceil)
    for (a, b, c, d) in [(X0, Y0 + 0.05, X1, Y0 + 0.07), (X0, Y1 - 0.07, X1, Y1 - 0.05)]:
        box2('codyroom_base', a, b, Z0, c, d, Z0 + 0.1, white)
    # door (open a bit) + frame
    box2('codyroom_doorframe', -5.68, Y0 - 0.06, Z0, -4.62, Y0 + 0.08, Z0 + 2.18, white)
    box2('codyroom_doorhole', -5.6, Y0 - 0.2, Z0, -4.7, Y0 + 0.09, Z0 + 2.1, mat('hall_dark', '#3a3530', rough=0.9))
    # bed against north wall
    bx0, bx1, by0, by1 = -5.25, -3.75, 5.15, 7.15
    box2('cbed_frame', bx0, by0, Z0, bx1, by1, Z0 + 0.38, wood, bevel=0.02)
    box2('cbed_head', bx0, by1 - 0.08, Z0, bx1, by1, Z0 + 1.0, wood, bevel=0.02)
    box2('cbed_mattress', bx0 + 0.04, by0 + 0.04, Z0 + 0.38, bx1 - 0.04, by1 - 0.1, Z0 + 0.58, sheet_w, bevel=0.05)
    box2('cbed_blanket', bx0 + 0.0, by0 + 0.0, Z0 + 0.5, bx1 + 0.0, by1 - 0.75, Z0 + 0.66, sheet_c, bevel=0.06)
    box2('cbed_pillow', bx0 + 0.25, by1 - 0.6, Z0 + 0.56, bx1 - 0.25, by1 - 0.15, Z0 + 0.74, sheet_w, bevel=0.07)
    # the shelf above the bed
    box2('cshelf', bx0 + 0.1, Y1 - 0.32, Z0 + 1.32, bx1 - 0.1, Y1 - 0.05, Z0 + 1.36, wood_l, bevel=0.005)
    books('cshelf_books', bx0 + 0.2, bx0 + 0.9, Y1 - 0.2, Z0 + 1.36, 0.18, random.Random(3), 'x', 0.22)
    box2('cshelf_trophy', bx1 - 0.5, Y1 - 0.22, Z0 + 1.36, bx1 - 0.38, Y1 - 0.1, Z0 + 1.56, mat('gold', '#d4a62a', rough=0.3, metal=1.0))
    # nightstand + lamp
    box2('cnight', -3.65, 6.65, Z0, -3.15, 7.12, Z0 + 0.55, wood_l, bevel=0.015)
    cyl('clamp_base', (-3.4, 6.9, Z0 + 0.62), 0.06, 0.14, dark)
    cyl('clamp_shade', (-3.4, 6.9, Z0 + 0.82), 0.14, 0.22, lampsh, r2=0.1)
    # desk + chair + monitor (south of window on east wall)
    box2('cdesk_top', -2.8, 3.25, Z0 + 0.74, -2.15, 4.35, Z0 + 0.78, wood_l, bevel=0.01)
    for (a, b) in [(-2.78, 3.27), (-2.78, 4.29), (-2.2, 3.27), (-2.2, 4.29)]:
        box2('cdesk_leg', a, b, Z0, a + 0.05, b + 0.05, Z0 + 0.74, dark)
    box2('cdesk_mon', -2.3, 3.45, Z0 + 0.86, -2.25, 4.15, Z0 + 1.28, dark, bevel=0.01)
    box2('cdesk_screen', -2.31, 3.48, Z0 + 0.89, -2.305, 4.12, Z0 + 1.25, emit_mat('screen', '#7fb0ff', 1.5 if night else 0.6))
    box2('cdesk_monstand', -2.3, 3.75, Z0 + 0.78, -2.25, 3.85, Z0 + 0.86, dark)
    box2('cdesk_kb', -2.6, 3.55, Z0 + 0.78, -2.45, 4.05, Z0 + 0.8, mat('kb', '#e9e9e9'))
    box2('cchair_seat', -3.35, 3.5, Z0 + 0.45, -2.85, 4.0, Z0 + 0.52, mat('chair_red', '#c0392b', rough=0.6), bevel=0.02)
    box2('cchair_back', -3.4, 3.5, Z0 + 0.52, -3.33, 4.0, Z0 + 1.1, mat('chair_red', '#c0392b', rough=0.6), bevel=0.02)
    cyl('cchair_post', (-3.1, 3.75, Z0 + 0.24), 0.03, 0.42, dark)
    # closet (west wall) + bookshelf + dresser
    box2('ccloset', X0 + 0.05, 3.55, Z0, X0 + 0.62, 5.0, Z0 + 2.2, white, bevel=0.01)
    box2('ccloset_split', X0 + 0.62, 4.27, Z0 + 0.05, X0 + 0.63, 4.28, Z0 + 2.15, dark)
    for yy in (4.15, 4.4):
        box2('ccloset_knob', X0 + 0.63, yy, Z0 + 1.05, X0 + 0.66, yy + 0.03, Z0 + 1.15, metal)
    box2('cbookcase', X0 + 0.05, 5.4, Z0, X0 + 0.4, 6.4, Z0 + 1.8, wood_l, bevel=0.01)
    for k in range(4):
        books(f'cbooks{k}', 5.45, 6.35, X0 + 0.24, Z0 + 0.06 + k * 0.45, 0.25, random.Random(10 + k), 'y', 0.3)
    box2('cdresser', -3.95, Y0 + 0.08, Z0, -2.6, Y0 + 0.55, Z0 + 0.9, wood, bevel=0.015)
    for k in range(3):
        box2(f'cdresser_d{k}', -3.9, Y0 + 0.55, Z0 + 0.1 + k * 0.27, -2.65, Y0 + 0.56, Z0 + 0.33 + k * 0.27, mat('wood_d', '#7a4a2e'))
    # rug
    box2('crug', -5.0, 3.6, Z0, -3.2, 5.0, Z0 + 0.012, rug)
    # posters
    poster('cposter1', (X0 + 0.06, 5.0 + 0.9, Z0 + 1.75), (0.5, 0.7), 'poster_game', '+x')
    poster('cposter2', (-4.2, Y0 + 0.06, Z0 + 1.7), (0.5, 0.7), 'poster_bolt', '+y')
    poster('cposter3', (-3.2, Y1 - 0.06, Z0 + 1.75), (0.45, 0.63), 'poster_pizza', '-y')
    poster('cposter4', (-2.12, 3.75, Z0 + 1.75), (0.45, 0.63), 'poster_space', '-x')
    # ceiling fan
    cyl('cfan_rod', (-4.1, 5.1, Z1 - 0.15), 0.02, 0.3, dark)
    cyl('cfan_hub', (-4.1, 5.1, Z1 - 0.32), 0.12, 0.12, white)
    for k in range(4):
        a = k * math.pi / 2 + 0.3
        box(f'cfan_blade{k}', (-4.1 + math.cos(a) * 0.42, 5.1 + math.sin(a) * 0.42, Z1 - 0.33), (0.62, 0.13, 0.015), wood_l, rot_z=a)
    # curtains (open / closed)
    if os.environ.get('CODY_CURTAINS') == 'closed':
        curtain('cody_curt_a', WIN_Y - 0.8, WIN_Y - 0.02, Z0 + 0.6, Z1 - 0.15, X1 - 0.12, curt_c, 8, 0.04, axis='y')
        curtain('cody_curt_b', WIN_Y + 0.02, WIN_Y + 0.8, Z0 + 0.6, Z1 - 0.15, X1 - 0.12, curt_c, 8, 0.04, axis='y')
    else:
        curtain('cody_curt_a', WIN_Y - 1.0, WIN_Y - 0.62, Z0 + 0.6, Z1 - 0.15, X1 - 0.12, curt_c, 4, 0.05, axis='y')
        curtain('cody_curt_b', WIN_Y + 0.62, WIN_Y + 1.0, Z0 + 0.6, Z1 - 0.15, X1 - 0.12, curt_c, 4, 0.05, axis='y')
    cyl('cody_curt_rod', (X1 - 0.12, WIN_Y, Z1 - 0.12), 0.015, 2.2, dark, rot=(math.pi / 2, 0, 0))
    # room lights
    if night:
        if os.environ.get('CODY_LIGHT', '1') == '1':
            area('codyroom_ceiling_light', (-4.1, 5.1, Z1 - 0.4), 0.6, 160, '#ffdcae')
            point('codyroom_lamp', (-3.4, 6.9, Z0 + 0.85), 25, '#ffc070', 0.08)
        point('codyroom_screen', (-2.4, 3.8, Z0 + 1.05), 6, '#86a8ff', 0.2)
    else:
        area('codyroom_fill', (-4.1, 5.1, Z1 - 0.1), 2.0, 380, '#fff4e6')
        area('codyroom_winlight', (X1 - 0.15, WIN_Y, WIN_Z), 1.3, 260, '#f4f7ff', rot=(0, -math.pi / 2, 0), size_y=1.2)
    # under-bed pizza box hint
    box2('cpizzabox', -4.9, 5.0, Z0 + 0.01, -4.45, 5.45, Z0 + 0.06, cardboard)

    # ---------- Lily's bedroom (2nd floor west side of her house) ----------
    LX0, LX1 = 4.1, 8.2
    box2('lilyroom_floor', LX0, Y0, Z0 - 0.02, LX1, Y1, Z0, floorw)
    wall_with_holes('lilyroom_wS', 'x', Y0, LX0, LX1, Z0, Z1, [], wall_l, 0.1)
    wall_with_holes('lilyroom_wN', 'x', Y1, LX0, LX1, Z0, Z1, [], wall_l, 0.1)
    wall_with_holes('lilyroom_wE', 'y', LX1, Y0, Y1, Z0, Z1, [], wall_l, 0.1)
    wall_with_holes('lilyroom_wW', 'y', LX0 + 0.025, Y0, Y1, Z0, Z1, [(WIN_Y - WIN_W / 2, WIN_Y + WIN_W / 2, WIN_Z - WIN_H / 2, WIN_Z + WIN_H / 2)], wall_l, 0.04)
    box2('lilyroom_ceil', LX0, Y0, Z1, LX1, Y1, Z1 + 0.05, ceil)
    # bed on east wall, desk, fairy lights, posters, boxes
    box2('lbed', 6.6, 5.6, Z0, 8.15, 7.15, Z0 + 0.5, mat('lbedf', '#f3e8f0'), bevel=0.04)
    box2('lbed_blanket', 6.55, 5.55, Z0 + 0.42, 8.15, 6.7, Z0 + 0.6, sheet_l, bevel=0.06)
    box2('lbed_pillow', 7.6, 6.6, Z0 + 0.5, 8.05, 7.1, Z0 + 0.7, sheet_w, bevel=0.06)
    box2('ldesk', 6.7, 3.15, Z0 + 0.72, 8.1, 3.75, Z0 + 0.76, white, bevel=0.01)
    box2('ldesk_leg1', 6.75, 3.2, Z0, 6.8, 3.7, Z0 + 0.72, white)
    box2('ldesk_leg2', 8.0, 3.2, Z0, 8.05, 3.7, Z0 + 0.72, white)
    poster('lposter1', (8.14, 4.6, Z0 + 1.65), (0.5, 0.7), 'poster_photo', '-x')
    poster('lposter2', (7.2, Y1 - 0.06, Z0 + 1.7), (0.45, 0.63), 'poster_band', '-y')
    poster('lposter3', (5.0, Y1 - 0.06, Z0 + 1.6), (0.45, 0.63), 'poster_space', '-y')
    fairy = emit_mat('fairy', '#ffd27a', 12.0 if night else 2.0)
    for k in range(26):
        t = k / 25
        yy = Y0 + 0.2 + t * 3.8
        sphere(f'lfairy{k}', (LX1 - 0.07, yy, Z1 - 0.25 - math.sin(t * math.pi * 3) ** 2 * 0.2), 0.025, fairy, sub=1)
    for k in range(16):
        t = k / 15
        xx = LX0 + 0.5 + t * 3.4
        sphere(f'lfairyN{k}', (xx, Y1 - 0.07, Z1 - 0.25 - math.sin(t * math.pi * 2) ** 2 * 0.2), 0.025, fairy, sub=1)
    box2('lplant_pot', 4.35, 3.25, Z0, 4.65, 3.55, Z0 + 0.3, mat('pot', '#d07a5a'))
    sphere('lplant', (4.5, 3.4, Z0 + 0.55), 0.28, mat('leafp', '#4f9a52', rough=0.8))
    if not night or os.environ.get('LILY_BOXES') == '1':
        for i in range(5):
            x, y = 5.0 + (i % 3) * 0.55, 3.3 + (i // 3) * 0.6
            box2(f'lmbox{i}', x - 0.25, y - 0.22, Z0, x + 0.25, y + 0.22, Z0 + 0.45 + (i % 2) * 0.1, cardboard, bevel=0.01)
    lamp_on = os.environ.get('LILY_LIGHT', '1') == '1'
    if night and lamp_on:
        area('lilyroom_light', (6.2, 5.1, Z1 - 0.35), 0.8, 190, '#ffd4b8')
        point('lilyroom_lamp', (7.9, 3.5, Z0 + 1.1), 30, '#ffbf8a', 0.1)
    elif not night:
        area('lilyroom_fill', (6.2, 5.1, Z1 - 0.1), 2.0, 260, '#fff2ea')
    # Lily's curtains
    curtain('lily_curt_a', WIN_Y - 1.0, WIN_Y - 0.62, Z0 + 0.6, Z1 - 0.15, LX0 + 0.12, curt_l, 4, 0.05, axis='y')
    curtain('lily_curt_b', WIN_Y + 0.62, WIN_Y + 1.0, Z0 + 0.6, Z1 - 0.15, LX0 + 0.12, curt_l, 4, 0.05, axis='y')
    # lower room (Mr. Parker), lit only on request
    box2('lowroom_floor', LX0, Y0, 0.2, LX1, Y1, 0.35, floorw)
    wall_with_holes('lowroom_wE', 'y', LX1, Y0, Y1, 0.35, 2.8, [], mat('wall_low', '#d9c9a8'), 0.1)
    wall_with_holes('lowroom_wN', 'x', Y1, LX0, LX1, 0.35, 2.8, [], mat('wall_low', '#d9c9a8'), 0.1)
    wall_with_holes('lowroom_wS', 'x', Y0, LX0, LX1, 0.35, 2.8, [], mat('wall_low', '#d9c9a8'), 0.1)
    box2('lowroom_shelf', 7.7, 4.2, 0.35, 8.15, 6.0, 2.2, wood, bevel=0.01)
    for k in range(3):
        books(f'lowbooks{k}', 4.25, 5.95, 7.92, 0.45 + k * 0.6, 0.3, random.Random(40 + k), 'y', 0.32)
    if night and os.environ.get('LOW_LIGHT') == '1':
        area('lowroom_light', (6.0, 5.1, 2.55), 0.7, 160, '#ffd2a0')
    # inside Cody's house ground floor (dim) to avoid void
    box2('codylow_floor', -11.9, 0.1, 0.2, -2.1, 9.9, 0.35, floorw)
    box2('lilylow_floor2', 4.1, 0.1, 0.2, 13.9, 9.9, 0.35, floorw)

    # ---------- lighting ----------
    if night:
        world('#0f1d40', '#26386a', 1.1)
        sun('moon', (55, 0, -150), 0.45, '#9fb4ff', 1.0)
    else:
        world('#7fb2ea', '#d8e6f2', 1.0)
        sun('sun', (50, 0, 32), 4.0, '#fff1d6', 2.5)

    # ---------- cameras ----------
    WFG = ['lily_ext', 'lily_win', 'lily_curt']
    CFG = ['cody_ext', 'cody_win', 'cody_curt']
    camera('cb_window', (-5.3, 5.1, 4.5), (-2.0, 5.1, 4.32), 24)
    camera('cb_wide', (-5.05, 3.25, 4.7), (-3.0, 6.3, 3.8), 18)
    camera('cb_bed', (-3.2, 3.9, 4.35), (-4.5, 6.6, 3.85), 24, fg=['cbed_blanket', 'cbed_frame', 'cbed_mattress'])
    camera('cb_door', (-2.55, 6.6, 4.65), (-5.0, 3.0, 3.95), 20)
    camera('cb_floor', (-4.1, 4.4, 5.62), (-4.1, 4.401, 3.0), 22)
    camera('lw_close', (-1.7, 5.1, 4.42), (4.0, 5.1, 4.3), 62, fg=WFG)
    camera('lw_med', (-1.75, 5.1, 4.38), (4.0, 5.1, 3.5), 34, fg=WFG)
    camera('pw_close', (-1.75, 5.1, 4.2), (4.0, 5.1, 1.7), 50, fg=WFG)
    camera('cw_close', (3.7, 5.1, 4.42), (-2.0, 5.1, 4.3), 70, fg=CFG)
    camera('cw_wide', (3.7, 5.1, 4.5), (-2.5, 5.1, 4.15), 30, fg=CFG)
    camera('yard', (1.2, 24, 8.5), (1.2, 5.0, 3.6), 30)
    camera('front', (9.5, -19.5, 1.7), (9.5, 0, 2.9), 22)
    camera('drive', (3.4, -10.5, 1.55), (3.0, -2.0, 1.25), 30)
    camera('porch', (8.5, -7.6, 1.6), (8.5, 0, 1.75), 30)
    camera('from_window', (-1.75, 5.1, 4.4), (8.0, -9.0, 0.6), 28)
    camera('bus_stop', (22.0, -21.5, 1.55), (25.0, -6.5, 1.4), 30)


SETS = {
    # tag: (env overrides, camera)
    'cb_window_day': ({}, 'cb_window'), 'cb_wide_day': ({}, 'cb_wide'), 'cb_door_day': ({}, 'cb_door'), 'cb_floor_day': ({}, 'cb_floor'),
    'lw_close_day': ({}, 'lw_close'), 'lw_med_day': ({}, 'lw_med'), 'yard_day': ({}, 'yard'),
    'front_day': ({'TRUCK': '1'}, 'front'), 'drive_day': ({'TRUCK': '1'}, 'drive'), 'porch_day': ({'TRUCK': '1'}, 'porch'),
    'from_window_day': ({'JAKE_STREET': '1'}, 'from_window'), 'bus_stop_day': ({}, 'bus_stop'),
    'cb_window_night': ({'NIGHT': '1', 'LAMPGLOW': '4'}, 'cb_window'), 'cb_wide_night': ({'NIGHT': '1', 'LAMPGLOW': '4'}, 'cb_wide'),
    'cb_bed_night': ({'NIGHT': '1', 'LAMPGLOW': '4'}, 'cb_bed'), 'cb_door_night': ({'NIGHT': '1', 'LAMPGLOW': '4'}, 'cb_door'),
    'cb_floor_night': ({'NIGHT': '1'}, 'cb_floor'), 'cb_window_closed': ({'NIGHT': '1', 'CODY_CURTAINS': 'closed', 'LAMPGLOW': '4'}, 'cb_window'),
    'cb_wide_closed': ({'NIGHT': '1', 'CODY_CURTAINS': 'closed', 'LAMPGLOW': '4'}, 'cb_wide'),
    'lw_close_night': ({'NIGHT': '1'}, 'lw_close'), 'lw_close_off': ({'NIGHT': '1', 'LILY_LIGHT': '0'}, 'lw_close'),
    'lw_med_night': ({'NIGHT': '1'}, 'lw_med'), 'lw_med_low': ({'NIGHT': '1', 'LOW_LIGHT': '1'}, 'lw_med'),
    'pw_close_night': ({'NIGHT': '1', 'LOW_LIGHT': '1'}, 'pw_close'),
    'cw_close_night': ({'NIGHT': '1', 'LAMPGLOW': '4'}, 'cw_close'), 'cw_wide_night': ({'NIGHT': '1', 'LAMPGLOW': '4'}, 'cw_wide'),
    'yard_night': ({'NIGHT': '1'}, 'yard'), 'porch_night': ({'NIGHT': '1'}, 'porch'),
    'from_window_night': ({'NIGHT': '1', 'JAKE_DRIVE': '1'}, 'from_window'),
}

if __name__ == '__main__':
    todo = ONLY or list(SETS)
    # group by env so the scene is rebuilt only when lighting/props change
    groups = {}
    for tag in todo:
        env, camname = SETS[tag]
        groups.setdefault(tuple(sorted(env.items())), []).append((tag, camname))
    base_env = {k: os.environ.get(k) for k in ['NIGHT', 'TRUCK', 'JAKE_DRIVE', 'JAKE_STREET', 'CODY_CURTAINS', 'LILY_LIGHT', 'LOW_LIGHT', 'LAMPGLOW', 'CODY_LIGHT', 'PORCH', 'LILY_BOXES']}
    for envkey, shots in groups.items():
        for k in base_env:
            os.environ.pop(k, None)
        for k, v in envkey:
            os.environ[k] = v
        build()
        for tag, camname in shots:
            render_cam(camname, OUT, tag)
            print('RENDERED', tag, flush=True)
