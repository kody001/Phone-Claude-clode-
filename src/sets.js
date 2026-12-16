// sets.js — 3D set painter: perspective camera, near-plane clipping, lit procedural materials,
// depth-sorted props and characters. Lets the camera do the reference look: low angles, overheads,
// over-the-shoulder, slow orbits and pushes inside real rooms. World: x right, y up, z forward (metres).
'use strict';
const v3 = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: a => { const d = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / d, a[1] / d, a[2] / d]; },
  len: a => Math.hypot(a[0], a[1], a[2]),
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};
function Cam3(pos, yaw, pitch, fov = 50, roll = 0) {
  const cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw);
  const fwd = [sy * cp, sp, cy * cp], right = [cy, 0, -sy], up = v3.cross(fwd, right);
  const f = (H / 2) / Math.tan((fov * PI / 180) / 2);
  return { pos, fwd, right, up, f, roll, near: 0.06, yaw, pitch };
}
function camLook(pos, target, fov = 50, roll = 0) {
  const d = v3.sub(target, pos); return Cam3(pos, Math.atan2(d[0], d[2]), Math.atan2(d[1], Math.hypot(d[0], d[2])), fov, roll);
}
function toCam(c, p) { const d = v3.sub(p, c.pos); return [v3.dot(d, c.right), v3.dot(d, c.up), v3.dot(d, c.fwd)]; }
function projC(c, q) {
  let sx = c.f * q[0] / q[2], sy = -c.f * q[1] / q[2];
  if (c.roll) { const cr = Math.cos(c.roll), sr = Math.sin(c.roll); const tx = sx * cr - sy * sr; sy = sx * sr + sy * cr; sx = tx; }
  return [W / 2 + sx, H / 2 + sy];
}
function proj(c, p) { const q = toCam(c, p); if (q[2] < c.near) return null; const s = projC(c, q); s.push(q[2]); return s; }
function clipPolyC(c, P) {
  const out = [], n = P.length, N = c.near;
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], ai = a[2] >= N, bi = b[2] >= N;
    if (ai) out.push(a);
    if (ai !== bi) { const t = (N - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, N]); } }
  return out;
}
function polyPath(x, c, P, begin = true) {
  const q = clipPolyC(c, P.map(p => toCam(c, p))); if (q.length < 3) return false;
  if (begin) x.beginPath(); q.forEach((p, i) => { const s = projC(c, p); i ? x.lineTo(s[0], s[1]) : x.moveTo(s[0], s[1]); }); x.closePath(); return true;
}
function seg3(x, c, a, b) {
  let A = toCam(c, a), B = toCam(c, b); const N = c.near; if (A[2] < N && B[2] < N) return;
  if (A[2] < N) A = v3.lerp(A, B, (N - A[2]) / (B[2] - A[2])); else if (B[2] < N) B = v3.lerp(B, A, (N - B[2]) / (A[2] - B[2]));
  const s = projC(c, A), e = projC(c, B); x.moveTo(s[0], s[1]); x.lineTo(e[0], e[1]);
}
function poly3(x, c, P, fill, stroke, lw) { if (!polyPath(x, c, P)) return false; if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw || 1.5; x.lineJoin = 'round'; x.stroke(); } return true; }
// quad helpers. Q = [p0,p1,p2,p3]; u along p0->p1, v along p0->p3
function qpt(Q, u, v) { return [Q[0][0] + (Q[1][0] - Q[0][0]) * u + (Q[3][0] - Q[0][0]) * v, Q[0][1] + (Q[1][1] - Q[0][1]) * u + (Q[3][1] - Q[0][1]) * v, Q[0][2] + (Q[1][2] - Q[0][2]) * u + (Q[3][2] - Q[0][2]) * v]; }
function qsub(Q, u0, v0, u1, v1) { return [qpt(Q, u0, v0), qpt(Q, u1, v0), qpt(Q, u1, v1), qpt(Q, u0, v1)]; }
function qnorm(Q) { return v3.norm(v3.cross(v3.sub(Q[1], Q[0]), v3.sub(Q[3], Q[0]))); }
function circ3(ctr, r, axisA, axisB, n = 20) { const P = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; P.push(v3.add(ctr, v3.add(v3.mul(axisA, Math.cos(a) * r), v3.mul(axisB, Math.sin(a) * r)))); } return P; }
// scale (px per metre) at a world point
function pxScale(c, p) { const q = toCam(c, p); return q[2] > c.near ? c.f / q[2] : 0; }

// ---------- lighting ----------
// L = {amb:'#hex' ambient tint, ambK, lights:[{p:[x,y,z], col, I, r}], fog:'#hex', fogK}
function shadeCol(base, n, p, L) {
  let k = L.ambK != null ? L.ambK : 0.45;
  const add = [0, 0, 0];
  for (const l of L.lights || []) {
    const d = v3.sub(l.p, p), dist = v3.len(d), nd = Math.max(0, v3.dot(n, v3.mul(d, 1 / (dist || 1))));
    const fall = l.I / (1 + (dist * dist) / (l.r * l.r));
    const lc = rgb(l.col || '#ffffff'); const w = nd * 0.6 + 0.4;
    add[0] += lc[0] / 255 * fall * w; add[1] += lc[1] / 255 * fall * w; add[2] += lc[2] / 255 * fall * w;
  }
  const b = rgb(base), am = rgb(L.amb || '#8a86a8');
  const r = clamp(b[0] * (k * am[0] / 255 + add[0]), 0, 255), g = clamp(b[1] * (k * am[1] / 255 + add[1]), 0, 255), bb = clamp(b[2] * (k * am[2] / 255 + add[2]), 0, 255);
  return '#' + [r, g, bb].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
}
// paint a quad with per-corner lighting approximated by a gradient between its brightest & darkest corners
function litQuad(x, c, Q, base, L, opt = {}) {
  const n = opt.n || qnorm(Q);
  if (!polyPath(x, c, Q)) return false;
  const cols = Q.map(p => shadeCol(base, n, p, L));
  const lum = cols.map(h => { const v = rgb(h); return v[0] + v[1] + v[2]; });
  let hi = 0, lo = 0; lum.forEach((v, i) => { if (v > lum[hi]) hi = i; if (v < lum[lo]) lo = i; });
  // use mid-edge points for a smoother read
  const ctr = qpt(Q, 0.5, 0.5), pc = shadeCol(base, n, ctr, L);
  const A = proj(c, Q[hi]), B = proj(c, Q[lo]);
  if (A && B && Math.hypot(A[0] - B[0], A[1] - B[1]) > 4) x.fillStyle = lgrad(x, A[0], A[1], B[0], B[1], [[0, cols[hi]], [0.5, pc], [1, cols[lo]]]);
  else x.fillStyle = pc;
  x.fill();
  // light pools (point lights projected onto the plane)
  if (opt.pools !== false) for (const l of L.lights || []) {
    if (!l.pool) continue;
    const dpl = v3.dot(v3.sub(l.p, Q[0]), n); if (dpl <= 0.01) continue;
    const foot = v3.sub(l.p, v3.mul(n, dpl));
    const P0 = proj(c, foot); if (!P0) continue;
    const rr = (l.poolR || 1.2) * (0.6 + dpl * 0.5);
    const sc = pxScale(c, foot) * rr; if (sc < 2) continue;
    x.save(); polyPath(x, c, Q); x.clip();
    x.globalCompositeOperation = 'screen';
    x.fillStyle = rgrad(x, P0[0], P0[1], 0, sc, [[0, rgba(l.col || '#fff', (l.pool) * Math.min(1, 1.4 / (dpl + 0.4)))], [1, 'rgba(0,0,0,0)']]);
    x.fillRect(P0[0] - sc, P0[1] - sc, sc * 2, sc * 2);
    x.restore();
  }
  return true;
}
// soft ambient-occlusion strip along the edge p0->p1 of quad Q (fades toward p3)
function aoEdge(x, c, Q, depth, a = 0.45, col = '#0b0814') {
  const len = v3.len(v3.sub(Q[3], Q[0])) || 1, v = Math.min(1, depth / len);
  const S = [Q[0], Q[1], qpt(Q, 1, v), qpt(Q, 0, v)];
  const A = proj(c, qpt(Q, 0.5, 0)), B = proj(c, qpt(Q, 0.5, v));
  if (!A || !B || !polyPath(x, c, S)) return;
  x.fillStyle = lgrad(x, A[0], A[1], B[0], B[1], [[0, rgba(col, a)], [1, rgba(col, 0)]]); x.fill();
}

// ---------- materials (detail drawn in world space so it stays glued to the surface) ----------
function matBlock(x, c, Q, L, o = {}) { // cinderblock wall
  const base = o.col || '#8b8d99';
  litQuad(x, c, Q, base, L, o);
  const wU = v3.len(v3.sub(Q[1], Q[0])), hV = v3.len(v3.sub(Q[3], Q[0]));
  const bw = o.bw || 0.4, bh = o.bh || 0.2, rows = Math.round(hV / bh), cols = Math.ceil(wU / bw) + 1;
  x.save(); polyPath(x, c, Q); x.clip();
  x.beginPath();
  for (let r = 1; r < rows; r++) seg3(x, c, qpt(Q, 0, r / rows), qpt(Q, 1, r / rows));
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const u = (k * bw + (r % 2) * bw * 0.5) / wU; if (u <= 0 || u >= 1) continue; seg3(x, c, qpt(Q, u, r / rows), qpt(Q, u, (r + 1) / rows)); }
  x.strokeStyle = rgba(o.line || '#2a2838', o.lineA || 0.35); x.lineWidth = o.lw || 1.3; x.stroke();
  // grime + water stains, world-anchored
  const R = rng(o.seed || 7);
  for (let i = 0; i < (o.stains != null ? o.stains : 10); i++) {
    const u = R(), v = R() * 0.9, su = 0.04 + R() * 0.1, sv = 0.1 + R() * 0.35;
    const P = []; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; P.push(qpt(Q, clamp(u + Math.cos(a) * su * (0.7 + R() * 0.5)), clamp(v + Math.sin(a) * sv * (0.6 + R() * 0.5)))); }
    poly3(x, c, P, rgba(R() < 0.5 ? '#3a3020' : '#20202c', 0.07 + R() * 0.07));
  }
  x.restore();
}
function matConcrete(x, c, Q, L, o = {}) {
  litQuad(x, c, Q, o.col || '#8c877f', L, o);
  x.save(); polyPath(x, c, Q); x.clip();
  const R = rng(o.seed || 11);
  for (let i = 0; i < (o.stains || 14); i++) { const u = R(), v = R(), s = 0.03 + R() * 0.12; const P = []; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; P.push(qpt(Q, u + Math.cos(a) * s * (0.6 + R() * 0.6), v + Math.sin(a) * s * (0.6 + R() * 0.6))); } poly3(x, c, P, rgba(R() < 0.6 ? '#2a2620' : '#d8d0c0', 0.05 + R() * 0.06)); }
  // expansion joints
  x.beginPath(); for (const u of (o.joints || [0.5])) { seg3(x, c, qpt(Q, u, 0), qpt(Q, u, 1)); seg3(x, c, qpt(Q, 0, u), qpt(Q, 1, u)); }
  x.strokeStyle = rgba('#1a1820', 0.28); x.lineWidth = 1.6; x.stroke();
  // cracks
  if (o.cracks) { x.beginPath(); for (const cr of o.cracks) { for (let i = 0; i < cr.length - 1; i++) seg3(x, c, qpt(Q, cr[i][0], cr[i][1]), qpt(Q, cr[i + 1][0], cr[i + 1][1])); } x.strokeStyle = rgba('#120f16', 0.75); x.lineWidth = 2; x.stroke(); }
  x.restore();
}
function matPlank(x, c, Q, L, o = {}) {
  litQuad(x, c, Q, o.col || '#a87650', L, o);
  const wU = v3.len(v3.sub(Q[1], Q[0])), hV = v3.len(v3.sub(Q[3], Q[0])), pw = o.pw || 0.14, n = Math.round(wU / pw);
  x.save(); polyPath(x, c, Q); x.clip();
  const R = rng(o.seed || 5);
  for (let i = 0; i < n; i++) { if (R() < 0.5) continue; poly3(x, c, qsub(Q, i / n, 0, (i + 1) / n, 1), rgba(R() < 0.5 ? '#000000' : '#ffe0b0', 0.035 + R() * 0.04)); }
  x.beginPath(); for (let i = 1; i < n; i++) seg3(x, c, qpt(Q, i / n, 0), qpt(Q, i / n, 1));
  for (let i = 0; i < n; i++) { let v = R() * 0.5; while (v < 1) { seg3(x, c, qpt(Q, i / n, v), qpt(Q, (i + 1) / n, v)); v += 0.4 + R() * 0.5; } }
  x.strokeStyle = rgba(o.line || '#3a2212', 0.45); x.lineWidth = 1.2; x.stroke();
  x.restore();
}
function matPaint(x, c, Q, L, o = {}) {
  litQuad(x, c, Q, o.col || '#5e6c86', L, o);
  if (o.base !== false) { const B = qsub(Q, 0, 0, 1, 0.045); poly3(x, c, B, shadeCol(o.baseCol || '#e8e2d8', qnorm(Q), qpt(Q, 0.5, 0), L), rgba('#1a1626', 0.5), 1); }
}
function matSiding(x, c, Q, L, o = {}) {
  litQuad(x, c, Q, o.col || '#c9c2b0', L, o);
  const hV = v3.len(v3.sub(Q[3], Q[0])), n = Math.round(hV / (o.gap || 0.18));
  x.save(); polyPath(x, c, Q); x.clip(); x.beginPath(); for (let i = 1; i < n; i++) seg3(x, c, qpt(Q, 0, i / n), qpt(Q, 1, i / n)); x.strokeStyle = rgba('#2a2430', 0.22); x.lineWidth = 1.2; x.stroke(); x.restore();
}
function matFlat(x, c, Q, L, o = {}) { litQuad(x, c, Q, o.col || '#777', L, o); }
const MATS = { block: matBlock, concrete: matConcrete, plank: matPlank, paint: matPaint, siding: matSiding, flat: matFlat };

// ---------- props ----------
// axis-aligned box with back-face culling; cols: {top, side, front} or single colour
function box3(x, c, a, b, col, L, o = {}) {
  const [x0, y0, z0] = a, [x1, y1, z1] = b;
  const F = [
    { n: [0, 1, 0], P: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], k: 'top' },
    { n: [0, -1, 0], P: [[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]], k: 'bot' },
    { n: [0, 0, -1], P: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], k: 'front' },
    { n: [0, 0, 1], P: [[x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1]], k: 'back' },
    { n: [-1, 0, 0], P: [[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]], k: 'left' },
    { n: [1, 0, 0], P: [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], k: 'right' },
  ];
  for (const f of F) {
    const ctr = qpt(f.P, 0.5, 0.5); if (v3.dot(f.n, v3.sub(c.pos, ctr)) <= 0) continue;
    const base = typeof col === 'string' ? col : (col[f.k] || col.side || col.front || '#888');
    litQuad(x, c, f.P, base, L, { n: f.n, pools: o.pools });
    if (o.detail) o.detail(x, c, f);
    if (o.line !== false) { polyPath(x, c, f.P); x.strokeStyle = rgba(o.lineCol || '#16121c', o.lineA || 0.6); x.lineWidth = o.lw || 1.6; x.lineJoin = 'round'; x.stroke(); }
  }
}
function boxCenter(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; }

// ---------- scene graph: depth-sorted drawables ----------
// item: {p:[x,y,z] (sort point), draw:(x,c)=>{}}
function drawSorted(x, c, items) {
  const L = items.map(it => ({ it, z: toCam(c, it.p)[2] + (it.bias || 0) })).filter(o => o.z > -2).sort((a, b) => b.z - a.z);
  for (const o of L) o.it.draw(x, c);
}
// character billboard at a 3D foot point. who: 'owen' or a CAST key. o: draw options (pose, expr...).
// face: world heading the character faces (radians, 0 = toward -z i.e. toward a default camera at -z)
const OWEN_R = 0.245, PERSON_U = 0.19;
function actor(p, who, o = {}) {
  return { p, bias: o.bias || 0, draw: (x, c) => {
    const P = proj(c, p); if (!P) return;
    const unit = who === 'owen' ? OWEN_R : PERSON_U * ((CAST[who] && CAST[who].h) ? 1 : 1);
    const s = c.f * unit / P[2] * (o.k || 1);
    if (s < 1.2) return;
    // view angle: angle between the character's facing and the direction to the camera
    let yaw = o.yaw;
    if (yaw == null && o.face != null) { const toC = Math.atan2(c.pos[0] - p[0], -(c.pos[2] - p[2])); let d = toC - o.face; d = Math.atan2(Math.sin(d), Math.cos(d)); yaw = clamp(-d / 1.2, -1, 1); }
    const back = o.view === 'back' || (o.face != null && o.autoBack !== false && Math.abs(Math.atan2(Math.sin(Math.atan2(c.pos[0] - p[0], -(c.pos[2] - p[2])) - o.face), Math.cos(Math.atan2(c.pos[0] - p[0], -(c.pos[2] - p[2])) - o.face))) > 1.9);
    const tilt = (c.roll || 0) * -1;
    const opts = Object.assign({}, o, { x: P[0], y: P[1], s, yaw: yaw || 0, view: back ? 'back' : (o.view || 'front'), rot: (o.rot || 0) + tilt });
    if (o.shadow !== false) { // contact shadow on the floor
      const r = (who === 'owen' ? 0.32 : 0.3) * (o.shadowK || 1);
      const sh = circ3([p[0], p[1] + 0.003, p[2]], r, [1, 0, 0], [0, 0, 1], 16);
      if (polyPath(x, c, sh)) { x.fillStyle = rgba('#0c0814', o.shadowA || 0.35); x.fill(); }
    }
    if (who === 'owen') drawOwen(x, opts); else drawPerson(x, Object.assign(opts, { who }));
  } };
}
// generic billboard (2D drawing in metres, origin at foot point, +y up in metres → we flip)
function bill(p, fn, o = {}) {
  return { p, bias: o.bias || 0, draw: (x, c) => { const P = proj(c, p); if (!P) return; const s = c.f / P[2]; x.save(); x.translate(P[0], P[1]); x.rotate(-(c.roll || 0) * 0); x.scale(s, s); fn(x, s); x.restore(); } };
}
// interpolated 3D camera for a shot. spec: {a:[pos,target,fov,roll], b:[...], e, hand, orbit:{c, r0, r1, a0, a1, y}}
function cam3At(S, spec) {
  const e = ease(spec.e || 'sine', spec.p ? spec.p(S.p) : S.p);
  let pos, tgt, fov, roll;
  if (spec.orbit) {
    const O = spec.orbit, a = lerp(O.a0, O.a1, e), r = lerp(O.r0, O.r1 != null ? O.r1 : O.r0, e), y = lerp(O.y0 != null ? O.y0 : O.y, O.y1 != null ? O.y1 : (O.y0 != null ? O.y0 : O.y), e);
    pos = [O.c[0] + Math.sin(a) * r, y, O.c[2] - Math.cos(a) * r]; tgt = O.t || O.c; fov = lerp(O.fov0 || 45, O.fov1 || O.fov0 || 45, e); roll = O.roll || 0;
  } else {
    const A = spec.a, B = spec.b || spec.a;
    pos = v3.lerp(A[0], B[0], e); tgt = v3.lerp(A[1], B[1], e); fov = lerp(A[2] || 45, B[2] || A[2] || 45, e); roll = lerp(A[3] || 0, B[3] != null ? B[3] : (A[3] || 0), e);
  }
  const T = S.T, hh = spec.hand != null ? spec.hand : 1;
  pos = [pos[0] + fbm1(T * 0.3, 11) * 0.015 * hh, pos[1] + fbm1(T * 0.27, 12) * 0.012 * hh, pos[2]];
  tgt = [tgt[0] + fbm1(T * 0.33, 13) * 0.02 * hh, tgt[1] + fbm1(T * 0.29, 14) * 0.016 * hh, tgt[2]];
  let shk = 0;
  if (S.sh.shake) for (const [st, amp, dec] of S.sh.shake) { const dt = S.t - st; if (dt >= 0) shk += amp * Math.exp(-dt * (dec || 6)); }
  if (shk > 0.01) { tgt = [tgt[0] + noise1(T * 38, 5) * shk * 0.06, tgt[1] + noise1(T * 41, 6) * shk * 0.06, tgt[2]]; roll += noise1(T * 30, 7) * shk * 0.02; }
  return camLook(pos, tgt, fov, roll);
}

// ---------- painterly helpers ----------
function lightBeam(x, c, P4, col, a) { // volumetric beam: quad in 3D, additive gradient
  if (!polyPath(x, c, P4)) return;
  const A = proj(c, P4[0]), B = proj(c, P4[2]);
  x.save(); x.globalCompositeOperation = 'screen';
  x.fillStyle = A && B ? lgrad(x, A[0], A[1], B[0], B[1], [[0, rgba(col, a)], [1, rgba(col, 0)]]) : rgba(col, a * 0.5);
  x.fill(); x.restore();
}
function dustMotes(x, c, box, n, t, col = '#fff2d8', a = 0.6, seed = 3) {
  const R = rng(seed);
  x.save(); x.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) {
    const px = lerp(box[0][0], box[1][0], R()), py = lerp(box[0][1], box[1][1], (R() + t * (0.01 + R() * 0.02)) % 1), pz = lerp(box[0][2], box[1][2], R());
    const P = proj(c, [px + Math.sin(t * 0.7 + i) * 0.05, py, pz]); if (!P) continue;
    const s = Math.max(0.6, c.f * 0.004 / P[2]);
    x.globalAlpha = a * (0.4 + 0.6 * R()) * (0.6 + 0.4 * Math.sin(t * 2 + i));
    x.fillStyle = col; x.beginPath(); x.arc(P[0], P[1], s, 0, TAU); x.fill();
  }
  x.restore();
}
function screenTexture(x, a = 0.06, seed = 1) { // painterly brush texture over the frame
  const tex = cached('ptex' + seed, 960, 540, (cx) => { brushTexture(cx, 0, 0, 960, 540, seed, { n: 2200, size: 22, a: 0.18, cols: ['#ffffff', '#000000', '#b08070', '#506080'] }); });
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'overlay'; x.globalAlpha = a; x.drawImage(tex, 0, 0, W, H); x.restore();
}
