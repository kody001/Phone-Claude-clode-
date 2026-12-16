// rooms.js — meshes + interior locations (basement, bedroom, kitchen, elevator).
'use strict';
// ---------- meshes: lists of polygons in local space, placed with pos + yaw, culled + depth sorted ----------
function mesh(polys, o = {}) { return { polys, pos: o.pos || [0, 0, 0], yaw: o.yaw || 0, sc: o.sc || 1, line: o.line, lineA: o.lineA, lw: o.lw, twoSided: o.twoSided }; }
function mPoly(P, col, o = {}) { return Object.assign({ P, col }, o); }
function mBox(a, b, col, o = {}) {
  const [x0, y0, z0] = a, [x1, y1, z1] = b, C = k => typeof col === 'string' ? col : (col[k] || col.side);
  const out = [
    mPoly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], C('top'), o),
    mPoly([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], C('front'), o),
    mPoly([[x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1]], C('back') || C('front'), o),
    mPoly([[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]], C('side'), o),
    mPoly([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], C('side'), o),
  ];
  if (o.bottom) out.push(mPoly([[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]], C('side'), o));
  return out;
}
function meshWorld(m, p) { const cy = Math.cos(m.yaw), sy = Math.sin(m.yaw), s = m.sc; return [m.pos[0] + (p[0] * cy + p[2] * sy) * s, m.pos[1] + p[1] * s, m.pos[2] + (-p[0] * sy + p[2] * cy) * s]; }
function drawMesh(x, c, m, L) {
  const items = [];
  for (const pl of m.polys) {
    const P = pl.P.map(p => meshWorld(m, p));
    const n = v3.norm(v3.cross(v3.sub(P[P.length - 1], P[0]), v3.sub(P[1], P[0])));
    const ctr = P.reduce((a, p) => v3.add(a, v3.mul(p, 1 / P.length)), [0, 0, 0]);
    const facing = v3.dot(n, v3.sub(c.pos, ctr));
    if (facing <= 0 && !(pl.two || m.twoSided)) continue;
    items.push({ P, n: facing > 0 ? n : v3.mul(n, -1), z: toCam(c, ctr)[2], pl });
  }
  items.sort((a, b) => b.z - a.z);
  for (const it of items) {
    const pl = it.pl;
    if (pl.glow) { if (poly3(x, c, it.P, pl.col)) { x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = rgba(pl.glow, pl.glowA || 0.5); x.fill(); x.restore(); } }
    else if (it.P.length === 4 && !pl.flat) litQuad(x, c, it.P, pl.col, L, { n: it.n, pools: pl.pools || false });
    else { if (!polyPath(x, c, it.P)) continue; x.fillStyle = shadeCol(pl.col, it.n, it.P[0], L); x.fill(); }
    if (pl.detail) pl.detail(x, c, it.P, it.n);
    if ((pl.line != null ? pl.line : m.line) !== false) { if (polyPath(x, c, it.P)) { x.strokeStyle = rgba('#14101a', pl.lineA || m.lineA || 0.55); x.lineWidth = pl.lw || m.lw || 1.4; x.lineJoin = 'round'; x.stroke(); } }
  }
}
function meshItem(m, L, o = {}) { const ctr = meshWorld(m, o.sortP || [0, 0.3, 0]); return { p: ctr, bias: o.bias || 0, draw: (x, c) => drawMesh(x, c, m, L) }; }

// image decal mapped onto a 3D parallelogram (p0 = top-left, p1 = top-right, p3 = bottom-left)
function decal(x, c, p0, p1, p3, img, a = 1, comp) {
  const A = proj(c, p0), B = proj(c, p1), D = proj(c, p3); if (!A || !B || !D) return;
  x.save(); x.globalAlpha *= a; if (comp) x.globalCompositeOperation = comp;
  x.setTransform((B[0] - A[0]) / img.width, (B[1] - A[1]) / img.width, (D[0] - A[0]) / img.height, (D[1] - A[1]) / img.height, A[0], A[1]);
  x.drawImage(img, 0, 0); x.restore();
}
// handwriting decal canvas (cached)
function writing(key, lines, o = {}) {
  const w = o.w || 512, h = o.h || 256;
  return cached('wr:' + key, w, h, (x) => { lines.forEach((l, i) => { txt(x, l[0], l[1] * w, l[2] * h, { size: l[3] || 60, font: l[4] || FONTS.script, col: l[5] || o.col || 'rgba(30,24,40,0.85)', align: l[6] || 'left' }); }); });
}

// ======================================================================================
// BASEMENT  (x -3..3, z 0..5, h 2.3). Owen's spot under the ceiling hole at (0.9, 3.1).
// st: {day:0 rubble, mattress, rope, lamp, marks:n, wall:[...], bench, laptop, night, dent, ramp, yearsLater}
const BASE = { x0: -3, x1: 3, z0: 0, z1: 5, h: 2.3, spot: [0.9, 0, 3.1] };
function basementLight(st = {}) {
  const L = { amb: st.night ? '#4a4878' : '#6c6694', ambK: st.night ? 0.34 : 0.42, lights: [] };
  L.lights.push({ p: [-2.5, 2.6, 4.4], col: '#ffc98a', I: st.night ? 0.55 : 0.75, r: 2.2, pool: 0.25, poolR: 1.4 }); // stairwell door
  if (!st.night) L.lights.push({ p: [3.4, 2.4, 2.5], col: '#b8d0ff', I: 0.55, r: 3.0, pool: 0.18, poolR: 1.5 }); // high window
  if (st.day0) L.lights.push({ p: [0.9, 3.4, 3.1], col: '#ffd9a0', I: 1.1, r: 2.4, pool: 0.45, poolR: 1.6 }); // through the hole
  if (st.lamp) L.lights.push({ p: [2.1, 0.75, 2.6], col: '#ffb45c', I: st.night ? 1.1 : 0.7, r: 1.6, pool: 0.5, poolR: 1.1 });
  if (st.bulb) L.lights.push({ p: [0, 2.1, 2.5], col: '#ffd59a', I: 0.9, r: 2.6, pool: 0.3, poolR: 2 });
  return L;
}
function drawBasement(x, c, S, st = {}, extra = []) {
  const B = BASE, L = st.L || basementLight(st), h = B.h;
  const floorQ = [[B.x0, 0, B.z1], [B.x1, 0, B.z1], [B.x1, 0, B.z0], [B.x0, 0, B.z0]];
  const ceilQ = [[B.x0, h, B.z0], [B.x1, h, B.z0], [B.x1, h, B.z1], [B.x0, h, B.z1]];
  const back = [[B.x1, 0, B.z1], [B.x0, 0, B.z1], [B.x0, h, B.z1], [B.x1, h, B.z1]];
  const front = [[B.x0, 0, B.z0], [B.x1, 0, B.z0], [B.x1, h, B.z0], [B.x0, h, B.z0]];
  const left = [[B.x0, 0, B.z1], [B.x0, 0, B.z0], [B.x0, h, B.z0], [B.x0, h, B.z1]];
  const right = [[B.x1, 0, B.z0], [B.x1, 0, B.z1], [B.x1, h, B.z1], [B.x1, h, B.z0]];
  // ceiling (joists drawn as boxes later)
  matFlat(x, c, ceilQ, L, { col: '#5a4a3e' });
  poly3(x, c, [[B.x0 + 0.02, h - 0.003, 3.3], [B.x0 + 0.97, h - 0.003, 3.3], [B.x0 + 0.97, h - 0.003, 4.4], [B.x0 + 0.02, h - 0.003, 4.4]], st.night ? '#5a4030' : '#f0c890', '#140e12', 2);
  const cracks = [[[0.55, 0.58], [0.5, 0.66], [0.53, 0.72], [0.47, 0.83]], [[0.62, 0.6], [0.7, 0.66], [0.78, 0.64], [0.86, 0.7]], [[0.6, 0.66], [0.62, 0.52], [0.7, 0.45]]];
  matConcrete(x, c, floorQ, L, { col: '#8b867c', seed: 21, joints: [0.33, 0.66], cracks: st.dent ? cracks : null, stains: 18 });
  for (const [Q, s] of [[back, 31], [left, 32], [right, 33], [front, 34]]) { if (v3.dot(qnorm(Q), v3.sub(c.pos, qpt(Q, 0.5, 0.5))) > 0) { matBlock(x, c, Q, L, { seed: s, col: '#8f909c', stains: 9 }); aoEdge(x, c, Q, 0.35, 0.4); } }
  // floor AO along walls
  for (const Q of [[[B.x0, 0, B.z1], [B.x1, 0, B.z1], [B.x1, 0, B.z1 - 1], [B.x0, 0, B.z1 - 1]], [[B.x0, 0, B.z0], [B.x0, 0, B.z1], [B.x0 + 1, 0, B.z1], [B.x0 + 1, 0, B.z0]], [[B.x1, 0, B.z1], [B.x1, 0, B.z0], [B.x1 - 1, 0, B.z0], [B.x1 - 1, 0, B.z1]]]) aoEdge(x, c, Q, 0.5, 0.35);
  // high window on the right wall
  const win = [[B.x1 - 0.005, 1.72, 2.0], [B.x1 - 0.005, 1.72, 3.0], [B.x1 - 0.005, 2.12, 3.0], [B.x1 - 0.005, 2.12, 2.0]];
  poly3(x, c, win, st.night ? '#1a2240' : '#c8dcf0', '#1a1420', 2.5);
  if (!st.night) { x.save(); polyPath(x, c, win); x.clip(); x.globalCompositeOperation = 'screen'; poly3(x, c, [[B.x1 - 0.01, 1.72, 2.5], [B.x1 - 0.01, 1.72, 3.0], [B.x1 - 0.01, 1.9, 3.0], [B.x1 - 0.01, 1.9, 2.5]], 'rgba(120,170,90,0.6)'); x.restore();
    x.beginPath(); seg3(x, c, [B.x1 - 0.01, 1.72, 2.5], [B.x1 - 0.01, 2.12, 2.5]); x.strokeStyle = '#1a1420'; x.lineWidth = 2; x.stroke(); }
  // stairs along the left wall: bottom at z=1.1, top at z=4.1
  const n = 11, run = 0.27, rise = h / n, sx0 = B.x0, sx1 = B.x0 + 0.95;
  const stairs = [];
  for (let i = 0; i < n; i++) { const z0 = 1.1 + i * run; stairs.push(mBox([sx0, 0, z0], [sx1, (i + 1) * rise, z0 + run], { top: '#8a6448', front: '#6e4c34', side: '#4c3424' })); }
  const stairMesh = mesh(stairs.flat(), { line: true, lineA: 0.4 });
  // stair stringer + railing posts
  const rail = mesh([...mBox([sx1, 0, 1.0], [sx1 + 0.06, 0.95, 1.06], '#6a4a32'), ...mBox([sx1, h - 0.1, 4.0], [sx1 + 0.06, h + 0.8, 4.06], '#6a4a32')]);
  // stairwell door glow at the top (the light everyone stands in)
  const doorQ = [[sx0 + 0.02, h, 4.45], [sx1, h, 4.45], [sx1, h + 0.8, 4.45], [sx0 + 0.02, h + 0.8, 4.45]];
  // ceiling joists
  const joists = []; for (let k = 0; k < 15; k++) { const xx = B.x0 + 0.2 + k * 0.4; joists.push(...mBox([xx, h - 0.2, B.z0], [xx + 0.08, h, B.z1], { top: '#6e5640', front: '#5a4532', side: '#4e3a2a' })); }
  const items = [meshItem(mesh(joists, { lineA: 0.35 }), L, { sortP: [0, h - 0.1, 2.5], bias: 20 })];
  items.push({ p: [sx0 + 0.4, 1.2, 2.6], bias: 0.5, draw: (x, c) => { drawMesh(x, c, stairMesh, L); drawMesh(x, c, rail, L); } });
  // ceiling hole + broken planks (the bedroom floor came through here)
  if (st.hole !== false) items.push({ p: [0.9, h, 3.1], bias: 19, draw: (x, c) => {
    const P = []; const R = rng(9); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; const r = 0.62 + R() * 0.22; P.push([0.9 + Math.cos(a) * r * 1.15, h - 0.001, 3.1 + Math.sin(a) * r]); }
    poly3(x, c, P, st.holeFixed ? '#4a3a2c' : (st.night ? '#241c26' : '#c99a64'), '#140e12', 3);
    if (!st.holeFixed && !st.night) { const Pi = P.map(p => [lerp(p[0], 0.9, 0.3), h - 0.002, lerp(p[2], 3.1, 0.3)]); poly3(x, c, Pi, '#f4dcae'); }
    if (!st.holeFixed) { // jagged planks hanging down
      x.beginPath(); for (let i = 0; i < 16; i += 2) { const p = P[i], q = [lerp(p[0], 0.9, 0.12), h - 0.25 - R() * 0.3, lerp(p[2], 3.1, 0.12)]; seg3(x, c, p, q); }
      x.strokeStyle = '#4a3020'; x.lineWidth = Math.max(2, pxScale(c, [0.9, h, 3.1]) * 0.05); x.stroke();
    } else { x.beginPath(); for (let k = -3; k <= 3; k++) seg3(x, c, [0.9 + k * 0.18, h - 0.002, 2.3], [0.9 + k * 0.18, h - 0.002, 3.9]); x.strokeStyle = rgba('#1a120e', 0.6); x.lineWidth = 1.5; x.stroke(); }
  } });
  // water heater (corner) + shelves on the back wall
  items.push(meshItem(mesh([...mBox([2.2, 0, 4.3], [2.85, 1.55, 4.9], { top: '#c9c6bc', front: '#b4b1a8', side: '#9c998f' })]), L, { sortP: [2.5, 0.8, 4.6] }));
  items.push(meshItem(mesh([...mBox([-1.9, 0, 4.6], [-0.6, 1.9, 4.95], { top: '#6e5a48', front: '#3a2e26', side: '#5a4838' }),
    ...mBox([-1.85, 0.6, 4.62], [-0.65, 0.64, 4.95], '#7a6450'), ...mBox([-1.85, 1.2, 4.62], [-0.65, 1.24, 4.95], '#7a6450'),
    ...mBox([-1.7, 0.64, 4.7], [-1.3, 0.9, 4.92], '#a08a62'), ...mBox([-1.2, 1.24, 4.68], [-0.8, 1.5, 4.92], '#8a6e52'), ...mBox([-1.1, 0.64, 4.72], [-0.75, 0.82, 4.92], '#6c7c8a')]), L, { sortP: [-1.2, 0.9, 4.8] }));
  if (st.bench) items.push(meshItem(mesh([...mBox([-0.2, 0.82, 4.35], [1.6, 0.9, 4.95], { top: '#9a7452', front: '#7a5a3e', side: '#6a4c34' }), ...mBox([-0.15, 0, 4.4], [-0.05, 0.82, 4.5], '#5a4030'), ...mBox([1.45, 0, 4.4], [1.55, 0.82, 4.5], '#5a4030'), ...mBox([-0.1, 0.9, 4.6], [0.4, 1.12, 4.9], '#b5523a')]), L, { sortP: [0.7, 0.5, 4.6] }));
  // mattress + blankets
  if (st.mattress) items.push(meshItem(mesh([...mBox([0.1, 0, 2.55], [2.0, 0.2, 3.55], { top: '#d7d2c4', front: '#b8b2a2', side: '#a8a292' }), ...mBox([0.15, 0.2, 2.6], [1.3, 0.27, 3.5], { top: '#7a5a8a', front: '#5e4470', side: '#5e4470' }), ...mBox([1.5, 0.2, 2.7], [1.95, 0.32, 3.4], { top: '#efe9dc', front: '#d6cfc0', side: '#d6cfc0' })]), L, { sortP: [1.0, 0.1, 3.05], bias: 0.6 }));
  if (st.lamp) items.push({ p: [2.15, 0.3, 2.6], draw: (x, c) => {
    drawMesh(x, c, mesh([...mBox([2.0, 0, 2.45], [2.3, 0.35, 2.75], { top: '#4e6a7a', front: '#3c5464', side: '#3c5464' })]), L);
    const P = proj(c, [2.15, 0.62, 2.6]); if (!P) return; const s = c.f / P[2];
    x.save(); x.translate(P[0], P[1]); x.scale(s, s);
    x.strokeStyle = '#2a2226'; x.lineWidth = 0.025; x.beginPath(); x.moveTo(0, 0.27); x.lineTo(0, 0.05); x.stroke();
    x.beginPath(); x.moveTo(-0.13, 0.06); x.lineTo(0.13, 0.06); x.lineTo(0.08, -0.12); x.lineTo(-0.08, -0.12); x.closePath(); x.fillStyle = '#e8c890'; x.fill(); x.lineWidth = 0.012; x.stroke();
    x.globalCompositeOperation = 'screen'; x.fillStyle = rgrad(x, 0, 0.05, 0, 0.6, [[0, 'rgba(255,190,110,0.55)'], [1, 'rgba(255,190,110,0)']]); x.fillRect(-0.6, -0.6, 1.2, 1.2);
    x.restore(); } });
  if (st.rope) items.push({ p: [1.25, 1.2, 3.0], bias: -0.2, draw: (x, c) => {
    const sway = Math.sin(S.T * 0.8) * 0.03 * (st.ropeSway != null ? st.ropeSway : 1);
    const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(proj(c, [1.25 + sway * u, h - 0.2 - u * (h - 0.2 - (st.ropeEnd != null ? st.ropeEnd : 0.55)), 3.0])); }
    if (pts.some(p => !p)) return; const w = Math.max(2, pxScale(c, [1.25, 1.2, 3]) * 0.03);
    x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.strokeStyle = '#3a2a1c'; x.lineWidth = w + 2; x.lineCap = 'round'; x.stroke(); x.strokeStyle = '#c9a870'; x.lineWidth = w; x.stroke();
    x.setLineDash([w * 0.8, w * 1.2]); x.strokeStyle = '#8a6a40'; x.lineWidth = w * 0.6; x.stroke(); x.setLineDash([]);
    const top = proj(c, [1.25, h - 0.2, 3.0]); if (top) { x.fillStyle = '#c9a870'; x.beginPath(); x.ellipse(top[0], top[1], w * 2, w * 1.2, 0, 0, TAU); x.fill(); } } });
  if (st.laptop) items.push(meshItem(mesh([...mBox([-0.6, 0, 2.3], [-0.3, 0.38, 2.6], { top: '#6a7080', front: '#9aa0ae', side: '#7a8090' }), ...mBox([-0.68, 0.38, 2.28], [-0.22, 0.4, 2.6], '#3a3c44'), mPoly([[-0.66, 0.4, 2.58], [-0.24, 0.4, 2.58], [-0.24, 0.66, 2.62], [-0.66, 0.66, 2.62]], '#2a2e3a', { two: true, glow: '#9ac8ff', glowA: 0.35 })]), L, { sortP: [-0.45, 0.2, 2.45] }));
  // pencil marks on the floor (heel progress) beside the mattress
  if (st.marks) items.push({ p: [0.8, 0, 2.2], bias: 30, draw: (x, c) => {
    x.beginPath(); for (let i = 0; i < st.marks; i++) { const zz = 2.45 - i * 0.012 * (st.markGap || 1); seg3(x, c, [0.55, 0.002, zz], [0.75, 0.002, zz]); }
    x.strokeStyle = rgba('#2a2430', 0.85); x.lineWidth = Math.max(1, pxScale(c, [0.65, 0, 2.3]) * 0.006); x.stroke(); } });
  // wall writing (Maya's measurements, Mom's "9 SEC")
  if (st.wall && st.wall.length) items.push({ p: [0, 1.4, B.z1], bias: 40, draw: (x, c) => {
    const img = writing('wall' + st.wall.join('|'), st.wall.map((s, i) => [s, 0.04 + (i % 3) * 0.33, 0.2 + Math.floor(i / 3) * 0.3, 58]), { w: 900, h: 400, col: 'rgba(40,30,50,0.8)' });
    decal(x, c, [-0.4, 1.75, B.z1 - 0.01], [1.9, 1.75, B.z1 - 0.01], [-0.4, 0.75, B.z1 - 0.01], img, 1);
  } });
  // rubble from the collapse
  if (st.day0) { const R = rng(41); const rub = []; for (let i = 0; i < 26; i++) { const a = R() * TAU, r = 0.3 + R() * 1.3, px = 0.9 + Math.cos(a) * r, pz = 3.1 + Math.sin(a) * r * 0.8, ww = 0.08 + R() * 0.5, hh = 0.03 + R() * 0.05, d = 0.08 + R() * 0.1; rub.push(mesh(mBox([-ww / 2, 0, -d / 2], [ww / 2, hh, d / 2], { top: '#9a6e48', front: '#6e4a30', side: '#5a3c26' }), { pos: [px, 0, pz], yaw: R() * PI })); }
    rub.forEach(m => items.push(meshItem(m, L, { sortP: [0, 0, 0] }))); }
  for (const it of extra) items.push(it);
  drawSorted(x, c, items);
  // window beam + dust
  if (!st.night && st.beam !== false) { lightBeam(x, c, [[B.x1, 2.12, 2.0], [B.x1, 2.12, 3.0], [0.9, 0, 3.4], [1.3, 0, 2.2]], '#cfe0ff', 0.13); }
  if (st.day0 && st.beam !== false) lightBeam(x, c, [[0.2, h, 2.6], [1.6, h, 2.6], [1.7, 0, 3.6], [0.1, 0, 3.6]], '#ffe0a8', 0.16);
  dustMotes(x, c, [[-1, 0.2, 1.5], [2.5, 2.2, 4.5]], st.day0 ? 90 : 45, S.T, '#fff0d0', st.day0 ? 0.75 : 0.45, 3);
}

// ======================================================================================
// BEDROOM (x -2..2, z 0..3.6, h 2.5). Bed on the left wall, window on the back wall.
const BED = { x0: -2, x1: 2, z0: 0, z1: 3.6, h: 2.5 };
function bedroomLight(st = {}) {
  return { amb: st.night ? '#4c4a82' : '#8a7aa8', ambK: st.night ? 0.36 : 0.46, lights: [
    { p: [0.8, 1.6, 3.9], col: st.night ? '#7aa0ff' : '#ffb27a', I: st.night ? 0.5 : 0.9, r: 3.0, pool: 0.25, poolR: 1.5 },
    { p: [1.4, 1.2, 1.2], col: '#ffc070', I: st.lampOff ? 0 : 0.8, r: 1.6, pool: 0.35, poolR: 1.0 },
  ] };
}
function drawBedroom(x, c, S, st = {}, extra = []) {
  const B = BED, L = st.L || bedroomLight(st), h = B.h;
  const floorQ = [[B.x0, 0, B.z1], [B.x1, 0, B.z1], [B.x1, 0, B.z0], [B.x0, 0, B.z0]];
  matFlat(x, c, [[B.x0, h, B.z0], [B.x1, h, B.z0], [B.x1, h, B.z1], [B.x0, h, B.z1]], L, { col: '#d8d0c6' });
  matPlank(x, c, floorQ, L, { col: '#a7764f', seed: 6, pw: 0.15 });
  const walls = [[[B.x1, 0, B.z1], [B.x0, 0, B.z1], [B.x0, h, B.z1], [B.x1, h, B.z1]], [[B.x0, 0, B.z1], [B.x0, 0, B.z0], [B.x0, h, B.z0], [B.x0, h, B.z1]], [[B.x1, 0, B.z0], [B.x1, 0, B.z1], [B.x1, h, B.z1], [B.x1, h, B.z0]], [[B.x0, 0, B.z0], [B.x1, 0, B.z0], [B.x1, h, B.z0], [B.x0, h, B.z0]]];
  walls.forEach((Q, i) => { if (v3.dot(qnorm(Q), v3.sub(c.pos, qpt(Q, 0.5, 0.5))) > 0) { matPaint(x, c, Q, L, { col: '#5d6a88' }); aoEdge(x, c, Q, 0.3, 0.3); } });
  // floor damage: cracks + sag (st.crack 0..1), hole (st.hole)
  if (st.crack) { x.save(); polyPath(x, c, floorQ); x.clip(); const R = rng(77); x.beginPath(); const ctr = [-0.6, 0, 1.6];
    for (let k = 0; k < 9; k++) { let p = ctr, a = R() * TAU; const len = 0.4 + st.crack * (0.6 + R() * 1.2); for (let s = 0; s < 6; s++) { a += (R() - 0.5) * 0.9; const q = [p[0] + Math.cos(a) * len / 6, 0.003, p[2] + Math.sin(a) * len / 6]; seg3(x, c, p, q); p = q; } }
    x.strokeStyle = '#140c08'; x.lineWidth = 2 + st.crack * 2; x.stroke(); x.restore(); }
  if (st.hole) { const R = rng(12); const P = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = (0.55 + R() * 0.25) * st.hole; P.push([-0.6 + Math.cos(a) * r * 1.2, 0.002, 1.6 + Math.sin(a) * r]); } poly3(x, c, P, '#120c10', '#060406', 3); }
  // window (dusk sky)
  const win = [[0.3, 1.0, B.z1 - 0.01], [1.4, 1.0, B.z1 - 0.01], [1.4, 2.05, B.z1 - 0.01], [0.3, 2.05, B.z1 - 0.01]];
  const top = proj(c, win[3]), bot = proj(c, win[0]);
  if (polyPath(x, c, win) && top && bot) { x.fillStyle = lgrad(x, 0, top[1], 0, bot[1], st.night ? [[0, '#141a3a'], [1, '#2c3266']] : [[0, '#4a3c7a'], [0.6, '#c27a8a'], [1, '#f2b27a']]); x.fill(); x.strokeStyle = '#efe8e0'; x.lineWidth = Math.max(3, pxScale(c, win[0]) * 0.05); x.stroke(); }
  x.beginPath(); seg3(x, c, [0.85, 1.0, B.z1 - 0.012], [0.85, 2.05, B.z1 - 0.012]); seg3(x, c, [0.3, 1.52, B.z1 - 0.012], [1.4, 1.52, B.z1 - 0.012]); x.strokeStyle = '#efe8e0'; x.lineWidth = Math.max(2, pxScale(c, win[0]) * 0.03); x.stroke();
  // posters
  const poster = (cx, cy, w, hh, col, z = B.z1 - 0.01) => { const Q = [[cx - w / 2, cy - hh / 2, z], [cx + w / 2, cy - hh / 2, z], [cx + w / 2, cy + hh / 2, z], [cx - w / 2, cy + hh / 2, z]]; poly3(x, c, Q, shadeCol(col, [0, 0, -1], [cx, cy, z], L), '#1a1420', 1.5); };
  poster(-1.0, 1.65, 0.6, 0.85, '#c8553a'); poster(-0.25, 1.75, 0.45, 0.6, '#3a7a8a');
  const items = [];
  // bed against left wall
  items.push(meshItem(mesh([...mBox([-2, 0, 1.2], [-0.95, 0.38, 3.5], { top: '#5a3e2c', front: '#4a3222', side: '#4a3222' }), ...mBox([-1.97, 0.38, 1.25], [-0.98, 0.56, 3.45], { top: '#e2ddd2', front: '#c4beb2', side: '#c4beb2' }),
    ...mBox([-1.97, 0.56, 1.3], [-0.96, 0.62, 2.9], { top: '#3e5a8a', front: '#2e4470', side: '#2e4470' }), ...mBox([-1.85, 0.56, 3.0], [-1.1, 0.7, 3.4], { top: '#f4f0e8', front: '#dcd6ca', side: '#dcd6ca' }), ...mBox([-2, 0, 3.45], [-0.95, 1.05, 3.55], '#4a3222')]), L, { sortP: [-1.5, 0.3, 2.3] }));
  // desk + lamp on the right
  items.push(meshItem(mesh([...mBox([1.1, 0.72, 0.6], [1.98, 0.78, 1.8], { top: '#b48a5a', front: '#8a6640', side: '#8a6640' }), ...mBox([1.15, 0, 0.65], [1.22, 0.72, 0.72], '#6a4c30'), ...mBox([1.15, 0, 1.68], [1.22, 0.72, 1.75], '#6a4c30'), ...mBox([1.9, 0, 0.65], [1.97, 0.72, 1.75], '#6a4c30'), ...mBox([1.5, 0.78, 1.1], [1.7, 1.18, 1.3], { top: '#ffe0a0', front: '#e8a848', side: '#c88a30' })]), L, { sortP: [1.5, 0.5, 1.2] }));
  items.push(meshItem(mesh([...mBox([0.55, 0, 0.8], [0.95, 0.45, 1.2], { top: '#3a3a48', front: '#2a2a36', side: '#2a2a36' }), ...mBox([0.55, 0.45, 1.15], [0.95, 0.95, 1.2], '#2a2a36')]), L, { sortP: [0.75, 0.4, 1.0] }));
  // birthday stuff
  if (st.cards) items.push(meshItem(mesh([...mBox([1.3, 0.78, 1.45], [1.45, 0.95, 1.47], '#e86a8a'), ...mBox([1.25, 0.78, 0.8], [1.42, 0.92, 0.82], '#6ab0e8')]), L, { sortP: [1.35, 0.85, 1.2] }));
  for (const it of extra) items.push(it);
  drawSorted(x, c, items);
  lightBeam(x, c, [[0.3, 2.05, B.z1], [1.4, 2.05, B.z1], [1.6, 0, 1.6], [0.2, 0, 1.9]], st.night ? '#8aa8ff' : '#ffc89a', st.night ? 0.07 : 0.12);
  dustMotes(x, c, [[-1, 0.3, 0.5], [1.8, 2.2, 3.4]], 30, S.T, '#ffe8d0', 0.35, 5);
}

// ======================================================================================
// KITCHEN at night (cake on the table, nobody lights the candles)
function drawKitchen(x, c, S, st = {}, extra = []) {
  const L = { amb: '#40467a', ambK: 0.38, lights: [{ p: [0, 2.6, 1.5], col: '#9ab0ff', I: 0.35, r: 2, pool: 0.1 }, { p: [1.6, 1.0, 2.8], col: '#ffcf8a', I: 0.6, r: 1.1, pool: 0.3, poolR: 0.8 }] };
  const h = 2.5;
  matFlat(x, c, [[-2.5, 0, 3.5], [2.5, 0, 3.5], [2.5, 0, 0], [-2.5, 0, 0]], L, { col: '#9a8a7a' });
  x.save(); polyPath(x, c, [[-2.5, 0, 0], [2.5, 0, 0], [2.5, 0, 3.5], [-2.5, 0, 3.5]]); x.clip(); x.beginPath(); for (let i = -10; i <= 10; i++) { seg3(x, c, [i * 0.3, 0.002, 0], [i * 0.3, 0.002, 3.5]); seg3(x, c, [-2.5, 0.002, i * 0.3 + 1.5], [2.5, 0.002, i * 0.3 + 1.5]); } x.strokeStyle = rgba('#1a1420', 0.25); x.lineWidth = 1.2; x.stroke(); x.restore();
  for (const Q of [[[2.5, 0, 3.5], [-2.5, 0, 3.5], [-2.5, h, 3.5], [2.5, h, 3.5]], [[-2.5, 0, 3.5], [-2.5, 0, 0], [-2.5, h, 0], [-2.5, h, 3.5]], [[2.5, 0, 0], [2.5, 0, 3.5], [2.5, h, 3.5], [2.5, h, 0]]]) matPaint(x, c, Q, L, { col: '#b8a888', base: false });
  const win = [[-0.9, 1.1, 3.49], [0.5, 1.1, 3.49], [0.5, 2.0, 3.49], [-0.9, 2.0, 3.49]]; poly3(x, c, win, '#1c2650', '#e8e0d8', 4);
  const items = [];
  items.push(meshItem(mesh([...mBox([-2.5, 0, 2.9], [2.5, 0.9, 3.5], { top: '#d8d0c0', front: '#6a7a8a', side: '#5a6a7a' }), ...mBox([1.7, 0, 2.6], [2.45, 1.9, 3.45], { top: '#e8e8ee', front: '#d8d8e0', side: '#c0c0ca' })]), L, { sortP: [0, 0.5, 3.2] }));
  items.push(meshItem(mesh([...mBox([-0.9, 0.72, 1.2], [0.9, 0.78, 2.1], { top: '#8a5a3a', front: '#6a4228', side: '#6a4228' }), ...mBox([-0.85, 0, 1.25], [-0.78, 0.72, 1.32], '#5a3a24'), ...mBox([0.78, 0, 1.25], [0.85, 0.72, 1.32], '#5a3a24'), ...mBox([-0.85, 0, 1.98], [-0.78, 0.72, 2.05], '#5a3a24'), ...mBox([0.78, 0, 1.98], [0.85, 0.72, 2.05], '#5a3a24')]), L, { sortP: [0, 0.5, 1.6] }));
  items.push(bill([0, 0.78, 1.62], (x) => drawCake(x, st.candles != null ? st.candles : 14, st.lit || 0, S.T), { bias: -0.1 }));
  for (const it of extra) items.push(it);
  drawSorted(x, c, items);
  lightBeam(x, c, [[-0.9, 2.0, 3.5], [0.5, 2.0, 3.5], [0.8, 0.78, 1.4], [-0.6, 0.78, 1.6]], '#8aa0ff', 0.08);
}

// ======================================================================================
// ELEVATOR interior (1.5 x 1.5 x 2.3), doors at z=0
function drawElevator(x, c, S, st = {}, extra = []) {
  const L = { amb: '#7a7aa0', ambK: 0.5, lights: [{ p: [0, 2.2, 0.75], col: '#fff0d8', I: 0.9, r: 1.8, pool: 0.3 }] };
  const h = 2.3;
  matFlat(x, c, [[-0.75, 0, 1.5], [0.75, 0, 1.5], [0.75, 0, 0], [-0.75, 0, 0]], L, { col: '#4a4a52' });
  const steel = (Q) => { matFlat(x, c, Q, L, { col: '#9a9cac' }); x.save(); polyPath(x, c, Q); x.clip(); x.beginPath(); for (let k = 1; k < 4; k++) seg3(x, c, qpt(Q, k / 4, 0), qpt(Q, k / 4, 1)); x.strokeStyle = rgba('#3a3a48', 0.5); x.lineWidth = 1.5; x.stroke(); x.restore(); };
  steel([[0.75, 0, 1.5], [-0.75, 0, 1.5], [-0.75, h, 1.5], [0.75, h, 1.5]]); steel([[-0.75, 0, 1.5], [-0.75, 0, 0], [-0.75, h, 0], [-0.75, h, 1.5]]); steel([[0.75, 0, 0], [0.75, 0, 1.5], [0.75, h, 1.5], [0.75, h, 0]]);
  matFlat(x, c, [[-0.75, h, 0], [0.75, h, 0], [0.75, h, 1.5], [-0.75, h, 1.5]], L, { col: '#d8d8e0' });
  // button panel + display on the right wall
  poly3(x, c, [[0.74, 0.9, 0.2], [0.74, 0.9, 0.45], [0.74, 1.5, 0.45], [0.74, 1.5, 0.2]], '#2a2a34', '#111', 1.5);
  const disp = st.overload ? (Math.floor(S.T * 3) % 2 ? '#ff3a3a' : '#5a1010') : '#3aff8a';
  poly3(x, c, [[0.735, 1.38, 0.24], [0.735, 1.38, 0.41], [0.735, 1.47, 0.41], [0.735, 1.47, 0.24]], disp);
  drawSorted(x, c, extra);
}

// ======================================================================================
// props drawn as 2D billboards (units: metres, origin at base, y down)
function drawCake(x, n, lit, t) {
  x.save();
  x.fillStyle = '#e8e4ec'; x.beginPath(); x.ellipse(0, 0, 0.22, 0.05, 0, 0, TAU); x.fill(); x.lineWidth = 0.006; x.strokeStyle = '#1a1420'; x.stroke();
  x.fillStyle = '#f4dce4'; x.fillRect(-0.15, -0.13, 0.3, 0.13); x.strokeRect(-0.15, -0.13, 0.3, 0.13);
  x.beginPath(); x.ellipse(0, -0.13, 0.15, 0.035, 0, 0, TAU); x.fillStyle = '#fff0f4'; x.fill(); x.stroke();
  x.fillStyle = '#e87a9a'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(-0.13 + i * 0.0325, -0.1, 0.012, 0, PI); x.fill(); }
  for (let i = 0; i < n; i++) { const a = i / n * TAU, cx = Math.cos(a) * 0.11, cy = -0.13 + Math.sin(a) * 0.025; x.fillStyle = i % 2 ? '#7ab8e8' : '#f0d060'; x.fillRect(cx - 0.005, cy - 0.07, 0.01, 0.07);
    if (lit) { x.fillStyle = 'rgba(255,200,90,0.9)'; x.beginPath(); x.ellipse(cx, cy - 0.085, 0.007, 0.016 + Math.sin(t * 13 + i) * 0.003, 0, 0, TAU); x.fill(); } }
  x.restore();
}
