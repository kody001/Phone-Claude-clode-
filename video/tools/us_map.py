# Decode the us-atlas "nation-albers-10m.json" TopoJSON (read as plain data) into simplified polygon rings.
# Usage: python3 -I tools/us_map.py nation-albers-10m.json assets/us_map.json
import json, sys, math
src, out = sys.argv[1], sys.argv[2]
topo = json.load(open(src))
tr = topo.get('transform')
arcs = []
for arc in topo['arcs']:
    x = y = 0; pts = []
    for p in arc:
        if tr:
            x += p[0]; y += p[1]
            pts.append([x * tr['scale'][0] + tr['translate'][0], y * tr['scale'][1] + tr['translate'][1]])
        else:
            pts.append(p[:2])
    arcs.append(pts)

def ring(idx):
    pts = []
    for i in idx:
        a = arcs[i] if i >= 0 else arcs[~i][::-1]
        pts.extend(a if not pts else a[1:])
    return pts

def polys_of(g):
    if g['type'] == 'GeometryCollection':
        for gg in g['geometries']:
            yield from polys_of(gg)
    elif g['type'] == 'Polygon':
        yield [ring(r) for r in g['arcs']]
    elif g['type'] == 'MultiPolygon':
        for p in g['arcs']:
            yield [ring(r) for r in p]

def area(r):
    return abs(sum(r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1] for i in range(len(r) - 1))) / 2

def dp(pts, eps):
    if len(pts) < 3:
        return pts
    a, b = pts[0], pts[-1]
    dx, dy = b[0] - a[0], b[1] - a[1]
    L = math.hypot(dx, dy) or 1
    dmax, idx = 0, 0
    for i in range(1, len(pts) - 1):
        d = abs(dy * pts[i][0] - dx * pts[i][1] + b[0] * a[1] - b[1] * a[0]) / L
        if d > dmax:
            dmax, idx = d, i
    if dmax > eps:
        return dp(pts[:idx + 1], eps)[:-1] + dp(pts[idx:], eps)
    return [a, b]

rings = []
for p in polys_of(topo['objects']['nation']):
    r = p[0]
    A = area(r)
    if A < 25:
        continue
    h = len(r) // 2
    simp = dp(r[:h + 1], 0.9)[:-1] + dp(r[h:], 0.9)
    rings.append((A, [[round(x, 1), round(y, 1)] for x, y in simp]))
rings.sort(key=lambda t: -t[0])
json.dump([r for _, r in rings], open(out, 'w'))
print(len(rings), 'rings', ' '.join(f'{int(A)}:{len(r)}' for A, r in rings))
xs = [p[0] for _, r in rings for p in r]
ys = [p[1] for _, r in rings for p in r]
print('bbox', min(xs), min(ys), max(xs), max(ys))
