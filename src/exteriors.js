// exteriors.js — sky, neighbourhood street + Owen's house, vehicles, flood water, town aerial,
// ancient stadium, cemetery hill, creek footbridge.
'use strict';
const SKIES = {
  dusk:   { stops: [[0, '#2c2752'], [0.45, '#6a4e86'], [0.78, '#c98a8e'], [1, '#f2c08a']], sun: '#ffd9a0', amb: '#9a86b8', ambK: 0.62, sunI: 0.75, cloud: '#7a5e8e', cloudHi: '#f0b08e' },
  day:    { stops: [[0, '#5a86c8'], [0.6, '#9ec0e6'], [1, '#e8eef2']], sun: '#fff4dc', amb: '#c0c8e8', ambK: 0.72, sunI: 0.75, cloud: '#e8eef6', cloudHi: '#ffffff' },
  golden: { stops: [[0, '#4a5a9a'], [0.5, '#c48a7a'], [0.85, '#f4b070'], [1, '#ffd890']], sun: '#ffc070', amb: '#c8a0a0', ambK: 0.62, sunI: 0.9, cloud: '#b07a80', cloudHi: '#ffd0a0' },
  night:  { stops: [[0, '#0a0c1e'], [0.6, '#1a1e40'], [1, '#2e2c58']], sun: '#8aa0ff', amb: '#5a62a0', ambK: 0.4, sunI: 0.2, cloud: '#22264a', cloudHi: '#3a3e6a' },
  storm:  { stops: [[0, '#14161e'], [0.6, '#262a3a'], [1, '#3a3c4e']], sun: '#9aa8c8', amb: '#5a6078', ambK: 0.42, sunI: 0.18, cloud: '#1c1e2a', cloudHi: '#3e4258' },
  ancient:{ stops: [[0, '#3a2a52'], [0.5, '#9a5a6a'], [0.85, '#e8946a'], [1, '#ffcf8a']], sun: '#ffcf8a', amb: '#b08a90', ambK: 0.6, sunI: 0.85, cloud: '#8a5a6e', cloudHi: '#ffb88a' },
};
function skyLight(name, extra = []) { const K = SKIES[name]; return { amb: K.amb, ambK: K.ambK, lights: [{ p: [-300, 400, 600], col: K.sun, I: K.sunI, r: 1e6 }, ...extra] }; }
// sky drawn in screen space from camera pitch/yaw (clouds parallax with yaw)
function drawSky(x, c, name, t, o = {}) {
  const K = SKIES[name];
  const hy = H / 2 - c.f * Math.tan(c.pitch); // horizon y (no roll)
  x.save(); x.translate(W / 2, H / 2); x.rotate(c.roll || 0); x.translate(-W / 2, -H / 2);
  const top = hy - c.f * 1.2, bot = hy + 40;
  x.fillStyle = vgrad(x, top, bot, K.stops); x.fillRect(-400, Math.min(top, -400), W + 800, Math.max(bot, H + 400) - Math.min(top, -400) + 400);
  x.fillStyle = K.stops[K.stops.length - 1][1]; x.fillRect(-400, bot, W + 800, H + 800);
  // sun / moon
  if (o.sun !== false) { const sx = W / 2 + (o.sunYaw != null ? o.sunYaw : -0.4) * c.f - c.yaw * c.f, sy = hy - (o.sunH != null ? o.sunH : 0.08) * c.f;
    x.globalCompositeOperation = 'screen'; x.fillStyle = rgrad(x, sx, sy, 0, c.f * 0.5, [[0, rgba(K.sun, 0.55)], [0.25, rgba(K.sun, 0.18)], [1, 'rgba(0,0,0,0)']]); x.fillRect(sx - c.f, sy - c.f, c.f * 2, c.f * 2);
    x.globalCompositeOperation = 'source-over'; x.fillStyle = name === 'night' ? '#e8ecff' : lt(K.sun, 0.4); x.beginPath(); x.arc(sx, sy, c.f * 0.025, 0, TAU); x.fill(); }
  if (name === 'night' || name === 'storm') { const R = rng(4); x.fillStyle = '#ffffff'; for (let i = 0; i < 160; i++) { const px = ((R() * 4000 - c.yaw * c.f) % 2400 + 2400) % 2400 - 240, py = top + R() * (hy - top); x.globalAlpha = (name === 'storm' ? 0.15 : 0.6) * R(); x.fillRect(px, py, 2, 2); } x.globalAlpha = 1; }
  // painterly cloud bands
  const R = rng(o.seed || 17);
  for (let i = 0; i < 14; i++) {
    const depth = 0.3 + R() * 0.7, cy = hy - c.f * (0.05 + R() * 0.45) * depth, cx = ((R() * 3600 - c.yaw * c.f * depth + t * 6 * depth) % 3000 + 3000) % 3000 - 500;
    const w = 300 + R() * 600, hh = 30 + R() * 60;
    x.globalAlpha = 0.55 + R() * 0.3; x.fillStyle = K.cloud;
    blob(x, cx, cy, w / 2, hh / 2, 50 + i, 0.25, 12); x.fill();
    x.globalAlpha *= 0.6; x.fillStyle = K.cloudHi; blob(x, cx + 20, cy + hh * 0.25, w * 0.4, hh * 0.25, 80 + i, 0.3, 10); x.fill();
  }
  x.globalAlpha = 1;
  // far hills silhouette at the horizon
  if (o.hills !== false) { const hc = o.hillCol || mix(K.stops[K.stops.length - 1][1], '#2a2440', 0.55);
    for (let layer = 0; layer < 2; layer++) { x.fillStyle = layer ? mix(hc, '#1a1428', 0.35) : hc; x.beginPath(); x.moveTo(-400, hy + 50); for (let px = -400; px <= W + 400; px += 40) { const u = (px + c.yaw * c.f * (0.2 + layer * 0.2)) / 400; x.lineTo(px, hy - (18 + layer * 10 + fbm1(u + layer * 7, 3 + layer) * 40) * c.f / 1200); } x.lineTo(W + 400, hy + 50); x.closePath(); x.fill(); } }
  x.restore();
  return hy;
}
// ground quad helper (lit, with optional texture)
function groundQuad(x, c, x0, z0, x1, z1, col, L, o = {}) { const Q = [[x0, o.y || 0, z1], [x1, o.y || 0, z1], [x1, o.y || 0, z0], [x0, o.y || 0, z0]]; litQuad(x, c, Q, col, L, { pools: o.pools }); if (o.tex) o.tex(Q); return Q; }

// ---------- vehicles (local: x lateral, z forward, y up; metres) ----------
function meshCar(col = '#c8ccd4', o = {}) {
  const P = [], dk_ = dk(col, 0.25), glass = '#22283a';
  P.push(...mBox([-0.85, 0.28, -1.95], [0.85, 0.82, 1.95], { top: col, front: dk_, side: col, back: dk_ }));
  // cabin (slanted windshield + hatch)
  const y0 = 0.82, y1 = 1.42;
  P.push(mPoly([[-0.78, y0, 0.95], [0.78, y0, 0.95], [0.68, y1, 0.2], [-0.68, y1, 0.2]], glass, { two: false }));
  P.push(mPoly([[0.78, y0, -1.75], [-0.78, y0, -1.75], [-0.68, y1, -1.35], [0.68, y1, -1.35]], glass));
  P.push(mPoly([[-0.68, y1, 0.2], [0.68, y1, 0.2], [0.68, y1, -1.35], [-0.68, y1, -1.35]], col));
  P.push(mPoly([[-0.78, y0, -1.75], [-0.78, y0, 0.95], [-0.68, y1, 0.2], [-0.68, y1, -1.35]], glass));
  P.push(mPoly([[0.78, y0, 0.95], [0.78, y0, -1.75], [0.68, y1, -1.35], [0.68, y1, 0.2]], glass));
  // wheels (dark boxes) + lights
  for (const [wx, wz] of [[-0.88, 1.25], [0.78, 1.25], [-0.88, -1.25], [0.78, -1.25]]) P.push(...mBox([wx, 0, wz - 0.33], [wx + 0.1, 0.62, wz + 0.33], '#16161c'));
  P.push(mPoly([[-0.75, 0.55, 1.96], [-0.4, 0.55, 1.96], [-0.4, 0.72, 1.96], [-0.75, 0.72, 1.96]], o.lightsOn ? '#fff8d0' : '#e8e8d8', o.lightsOn ? { glow: '#fff4c0', glowA: 0.8 } : {}));
  P.push(mPoly([[0.4, 0.55, 1.96], [0.75, 0.55, 1.96], [0.75, 0.72, 1.96], [0.4, 0.72, 1.96]], o.lightsOn ? '#fff8d0' : '#e8e8d8', o.lightsOn ? { glow: '#fff4c0', glowA: 0.8 } : {}));
  P.push(mPoly([[0.75, 0.55, -1.96], [0.45, 0.55, -1.96], [0.45, 0.72, -1.96], [0.75, 0.72, -1.96]], '#c8282a'));
  P.push(mPoly([[-0.45, 0.55, -1.96], [-0.75, 0.55, -1.96], [-0.75, 0.72, -1.96], [-0.45, 0.72, -1.96]], '#c8282a'));
  return P;
}
function meshPickup(col = '#7a2a24', squat = 0) {
  const P = [], d = dk(col, 0.25), g = '#22283a', s = squat;
  P.push(...mBox([-0.95, 0.35 - s * 0.12, -2.8], [0.95, 0.95 - s * 0.15, 2.6], { top: col, front: d, side: col }));
  P.push(...mBox([-0.88, 0.95 - s * 0.15, 0.4], [0.88, 1.75 - s * 0.15, 1.9], { top: col, front: g, side: col, back: g }));
  P.push(...mBox([-0.95, 0.95 - s * 0.15, -2.8], [-0.85, 1.3 - s * 0.15, 0.3], d), ...mBox([0.85, 0.95 - s * 0.15, -2.8], [0.95, 1.3 - s * 0.15, 0.3], d), ...mBox([-0.95, 0.95 - s * 0.15, -2.8], [0.95, 1.3 - s * 0.15, -2.7], d));
  for (const [wx, wz] of [[-1.0, 1.8], [0.9, 1.8], [-1.0, -1.9], [0.9, -1.9]]) P.push(...mBox([wx, 0, wz - 0.4], [wx + 0.12, 0.78, wz + 0.4], '#141418'));
  return P;
}
function meshVan(col = '#e8e8ec', o = {}) {
  const P = [], d = dk(col, 0.2);
  P.push(...mBox([-1.0, 0.35, -2.9], [1.0, 2.5, 2.2], { top: col, front: d, side: col }));
  P.push(...mBox([-0.95, 0.35, 2.2], [0.95, 1.5, 3.0], { top: col, front: d, side: col }));
  P.push(mPoly([[-0.9, 1.5, 2.2], [0.9, 1.5, 2.2], [0.9, 2.3, 2.21], [-0.9, 2.3, 2.21]], '#22283a'));
  P.push(...mBox([-0.06, 2.5, -1.2], [0.06, 3.1, -1.08], '#5a5a62'));
  if (o.stripe) P.push(mPoly([[1.005, 1.0, -2.8], [1.005, 1.0, 2.1], [1.005, 1.5, 2.1], [1.005, 1.5, -2.8]], o.stripe), mPoly([[-1.005, 1.0, 2.1], [-1.005, 1.0, -2.8], [-1.005, 1.5, -2.8], [-1.005, 1.5, 2.1]], o.stripe));
  for (const [wx, wz] of [[-1.05, 2.1], [0.95, 2.1], [-1.05, -2.0], [0.95, -2.0]]) P.push(...mBox([wx, 0, wz - 0.4], [wx + 0.1, 0.75, wz + 0.4], '#141418'));
  return P;
}
function meshTruck(col = '#d0d2d8') { // flatbed delivery truck
  const P = [];
  P.push(...mBox([-1.2, 0.6, 2.4], [1.2, 2.8, 4.4], { top: '#c03a2a', front: '#22283a', side: '#c03a2a', back: '#8a2a1e' }));
  P.push(...mBox([-1.25, 0.6, -4.5], [1.25, 1.05, 2.4], { top: '#6a6a72', front: '#4a4a52', side: '#5a5a62' }));
  for (const [wx, wz] of [[-1.3, 3.4], [1.2, 3.4], [-1.3, -1.0], [1.2, -1.0], [-1.3, -3.4], [1.2, -3.4]]) P.push(...mBox([wx, 0, wz - 0.45], [wx + 0.12, 0.9, wz + 0.45], '#141418'));
  return P;
}
function meshCrate(open = 0) {
  const P = [], wood = { top: '#b48a56', front: '#9a7244', side: '#8a6438' };
  P.push(...mBox([-0.8, 0, -0.55], [0.8, 0.9, 0.55], wood, { detail: (x, c, Q) => { x.save(); polyPath(x, c, Q); x.clip(); x.beginPath(); for (let k = 1; k < 4; k++) seg3(x, c, qpt(Q, 0, k / 4), qpt(Q, 1, k / 4)); x.strokeStyle = rgba('#3a2412', 0.45); x.lineWidth = 1.4; x.stroke(); x.restore(); } }));
  if (!open) P.push(...mBox([-0.82, 0.9, -0.57], [0.82, 0.96, 0.57], '#a07a4a'));
  return P;
}
function meshHouse(o = {}) { // footprint w x d, wall height h, gable roof along x
  const w = o.w || 9, d = o.d || 8, h = o.h || 5.4, rh = o.rh || 2.4, col = o.col || '#c9bfa8', roof = o.roof || '#4a3a48', trim = '#efe8dc';
  const P = [];
  const sid = (x, c, Q) => { x.save(); polyPath(x, c, Q); x.clip(); x.beginPath(); const n = Math.round(h / 0.2); for (let i = 1; i < n; i++) seg3(x, c, qpt(Q, 0, i / n), qpt(Q, 1, i / n)); x.strokeStyle = rgba('#2a2430', 0.16); x.lineWidth = 1; x.stroke(); x.restore(); };
  P.push(...mBox([-w / 2, 0, -d / 2], [w / 2, h, d / 2], { top: col, front: col, side: dk(col, 0.06), back: col }, { detail: sid }));
  // gable ends + roof planes
  P.push(mPoly([[-w / 2, h, -d / 2 - 0.4], [-w / 2, h, d / 2 + 0.4], [-w / 2, h + rh, 0]].reverse(), dk(col, 0.04), { flat: true }));
  P.push(mPoly([[w / 2, h, d / 2 + 0.4], [w / 2, h, -d / 2 - 0.4], [w / 2, h + rh, 0]].reverse(), dk(col, 0.04), { flat: true }));
  P.push(mPoly([[-w / 2 - 0.4, h - 0.1, -d / 2 - 0.5], [w / 2 + 0.4, h - 0.1, -d / 2 - 0.5], [w / 2 + 0.4, h + rh, 0], [-w / 2 - 0.4, h + rh, 0]], roof, { detail: (x, c, Q) => { x.save(); polyPath(x, c, Q); x.clip(); x.beginPath(); for (let i = 1; i < 9; i++) seg3(x, c, qpt(Q, 0, i / 9), qpt(Q, 1, i / 9)); x.strokeStyle = rgba('#120e18', 0.25); x.lineWidth = 1; x.stroke(); x.restore(); } }));
  P.push(mPoly([[w / 2 + 0.4, h - 0.1, d / 2 + 0.5], [-w / 2 - 0.4, h - 0.1, d / 2 + 0.5], [-w / 2 - 0.4, h + rh, 0], [w / 2 + 0.4, h + rh, 0]], roof));
  // front windows (two floors) + door, on the -z face
  const lit = o.lit || 0, fz = -d / 2 - 0.02;
  const win = (cx, cy, ww, hh, on) => P.push(mPoly([[cx - ww / 2, cy - hh / 2, fz], [cx + ww / 2, cy - hh / 2, fz], [cx + ww / 2, cy + hh / 2, fz], [cx - ww / 2, cy + hh / 2, fz]], on ? '#ffd890' : '#3a4660', on ? { glow: '#ffcf80', glowA: 0.6, lw: 2.5 } : { lw: 2.5 }));
  win(-w * 0.3, 1.6, 1.3, 1.3, lit > 0.3); win(w * 0.3, 1.6, 1.3, 1.3, lit > 0.6); win(-w * 0.3, 4.0, 1.1, 1.1, lit > 0.8); win(w * 0.3, 4.0, 1.1, 1.1, false); win(0, 4.0, 0.9, 1.1, lit > 0.5);
  P.push(mPoly([[-0.55, 0, fz - 0.01], [0.55, 0, fz - 0.01], [0.55, 2.2, fz - 0.01], [-0.55, 2.2, fz - 0.01]], o.door || '#6a2a2a', { lw: 2.5 }));
  // porch step + basement windows at ground level
  P.push(...mBox([-1.2, 0, -d / 2 - 1.1], [1.2, 0.35, -d / 2], { top: '#b8b2a8', front: '#9a948a', side: '#8a847a' }));
  if (o.basementWin) for (const bx of [-w * 0.32, w * 0.32]) P.push(mPoly([[bx - 0.5, 0.05, fz - 0.01], [bx + 0.5, 0.05, fz - 0.01], [bx + 0.5, 0.42, fz - 0.01], [bx - 0.5, 0.42, fz - 0.01]], o.basementLit ? '#ffcf80' : '#2a2e40', o.basementLit ? { glow: '#ffb060', glowA: 0.7 } : {}));
  return P;
}
// painterly tree billboard
function treeBill(p, hgt = 6, seed = 1, col = '#4a5a3a', o = {}) {
  return bill(p, (x, s) => {
    const R = rng(seed);
    x.fillStyle = '#3a2a22'; x.beginPath(); x.moveTo(-0.12 * hgt / 6, 0); x.lineTo(-0.06, -hgt * 0.5); x.lineTo(0.06, -hgt * 0.5); x.lineTo(0.12 * hgt / 6, 0); x.fill();
    for (let i = 0; i < 9; i++) { const a = R() * TAU, r = R() * hgt * 0.22; const cx = Math.cos(a) * r * 1.1, cy = -hgt * 0.62 + Math.sin(a) * r * 0.9; x.fillStyle = i < 3 ? dk(col, 0.25) : (i > 6 ? lt(col, o.hi || 0.18) : col); blob(x, cx, cy, hgt * (0.18 + R() * 0.12), hgt * (0.15 + R() * 0.1), seed * 10 + i, 0.3, 9); x.fill(); }
    if (o.tint) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = o.tint; x.fillRect(-hgt, -hgt * 1.2, hgt * 2, hgt * 1.3); x.globalCompositeOperation = 'source-over'; }
  }, { bias: o.bias || 0 });
}
function fenceItems(x0, x1, z, L, col = '#ece6da', h = 1.0) {
  const P = []; for (let xx = x0; xx <= x1; xx += 0.22) P.push(...mBox([xx, 0, z], [xx + 0.09, h, z + 0.04], col));
  P.push(...mBox([x0, h * 0.3, z + 0.04], [x1, h * 0.38, z + 0.08], col), ...mBox([x0, h * 0.72, z + 0.04], [x1, h * 0.8, z + 0.08], col));
  return meshItem(mesh(P, { lineA: 0.35, lw: 1 }), L, { sortP: [(x0 + x1) / 2, 0.5, z] });
}
function lampPost(p, on, L) { return { p, draw: (x, c) => { drawMesh(x, c, mesh([...mBox([-0.06, 0, -0.06], [0.06, 4.2, 0.06], '#2a2a30'), ...mBox([-0.06, 4.1, -0.06], [0.9, 4.2, 0.06], '#2a2a30')], { pos: p }), L); if (on) { const P = proj(c, v3.add(p, [0.85, 4.05, 0])); if (P) { const r = c.f * 1.6 / P[2]; x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = rgrad(x, P[0], P[1], 0, r, [[0, 'rgba(255,214,140,0.9)'], [0.1, 'rgba(255,200,120,0.5)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(P[0] - r, P[1] - r, r * 2, r * 2); x.restore(); } } } }; }

// ======================================================================================
// STREET: Owen's house north of the road. st: {sky, lit, ramp, holes:n, van, truck, crate, pickup, fence, crowd, night, rain, flood}
const HOUSE = { pos: [0, 0, 18], door: [0, 0, 12.9], lawn: [0, 0, 9], ramp: [6.0, 0, 13.0] };
function drawStreet(x, c, S, st = {}, extra = []) {
  const skyN = st.sky || 'dusk', K = SKIES[skyN];
  const L = st.L || skyLight(skyN, st.lights || []);
  drawSky(x, c, skyN, S.T, { sunYaw: st.sunYaw, sunH: st.sunH, sun: st.sunOff ? false : true });
  // ground: road, sidewalks, lawns
  const grass = st.grass || (skyN === 'night' || skyN === 'storm' ? '#3a4a3a' : '#6a8a4a');
  groundQuad(x, c, -80, 14, 80, 120, dk(grass, 0.08), L); groundQuad(x, c, -80, -120, 80, -6, dk(grass, 0.1), L);
  groundQuad(x, c, -80, 5.5, 80, 14, grass, L, { tex: (Q) => { x.save(); polyPath(x, c, Q); x.clip(); const R = rng(3); for (let i = 0; i < 80; i++) { const px = -30 + R() * 60, pz = 5.6 + R() * 8.3, s = 0.3 + R() * 0.8; poly3(x, c, circ3([px, 0.002, pz], s, [1, 0, 0], [0, 0, 1], 8), rgba(R() < 0.5 ? '#2a3a20' : '#a8c870', 0.08 + R() * 0.08)); } x.restore(); } });
  groundQuad(x, c, -80, 4, 80, 5.5, '#a8a49c', L); groundQuad(x, c, -80, -6, 80, -4.5, '#a8a49c', L);
  groundQuad(x, c, -80, -4.5, 80, 4, st.road || '#46464e', L, { tex: (Q) => { x.beginPath(); for (let xx = -80; xx < 80; xx += 4) seg3(x, c, [xx, 0.003, -0.25], [xx + 2, 0.003, -0.25]); x.strokeStyle = rgba('#e8d890', 0.75); x.lineWidth = Math.max(1.5, pxScale(c, [c.pos[0], 0, 0]) * 0.12); x.stroke(); } });
  groundQuad(x, c, 5.5, 4, 8.5, 14, '#9a968e', L); // driveway
  // lawn holes (footprints like fence-post holes) along Owen's path
  if (st.holes) { for (let i = 0; i < st.holes; i++) { const hp = st.holePath ? st.holePath(i) : [6.6 - i * 0.55 * ((i % 2) ? 1 : 1), 0, 12 - i * 0.7]; poly3(x, c, circ3([hp[0] + ((i % 2) ? 0.18 : -0.18), 0.004, hp[2]], 0.17, [1, 0, 0], [0, 0, 1], 10), '#1a120e', '#0a0806', 1); } }
  const items = [];
  items.push(meshItem(mesh(meshHouse({ lit: st.lit || 0, basementWin: 1, basementLit: st.basementLit, col: st.houseCol || '#cfc2a6', roof: '#4c3a4c', door: '#7a2a2c' }), { pos: HOUSE.pos }), L, { sortP: [0, 3, 0] }));
  const nb = [[-17, 18, '#a9b6c4', '#3a3a4a'], [17, 18, '#c4a99a', '#4a3030'], [-14, -14, '#b8c4a8', '#3a4030'], [0, -14, '#d0c8b8', '#4a3a3a'], [14, -14, '#a8a0b8', '#3a3048'], [-30, -14, '#c8b898', '#40302a'], [30, 18, '#b0b8c0', '#38383e']];
  nb.forEach(([hx, hz, col, roof], i) => items.push(meshItem(mesh(meshHouse({ col, roof, lit: st.lit ? (i % 3 ? st.lit : 0) : 0, w: 8, d: 7 }), { pos: [hx, 0, hz], yaw: hz < 0 ? PI : 0 }), L, { sortP: [0, 3, 0] })));
  if (st.fence !== false) { items.push(fenceItems(-9, -1.2, 5.7, L)); items.push(fenceItems(1.2, 5.3, 5.7, L)); }
  [[-9, 9, 7, 2], [10.5, 10, 6, 5], [-24, 8, 8, 9], [22, 6, 7, 11], [-8, -10, 6, 13], [7, -10, 7, 15], [-22, -9, 7, 19]].forEach(([tx, tz, th, sd]) => items.push(treeBill([tx, 0, tz], th, sd, skyN === 'night' || skyN === 'storm' ? '#1e2a24' : (skyN === 'dusk' ? '#4a4a40' : '#4a6a3a'))));
  items.push(lampPost([-6, 0, 4.6], !!st.lampsOn, L), lampPost([12, 0, 4.6], !!st.lampsOn, L), lampPost([3, 0, -5], !!st.lampsOn, L));
  if (st.ramp) items.push(meshItem(mesh([mPoly([[5.3, -1.3, 17.6], [6.7, -1.3, 17.6], [6.7, 0.01, 13.8], [5.3, 0.01, 13.8]].reverse(), '#a8a49a'), ...mBox([5.15, -1.3, 13.8], [5.3, 0.25, 17.8], '#8a867e'), ...mBox([6.7, -1.3, 13.8], [6.85, 0.25, 17.8], '#8a867e'), mPoly([[5.3, -1.3, 17.58], [6.7, -1.3, 17.58], [6.7, 0.9, 17.58], [5.3, 0.9, 17.58]], "#2a2020")]), L, { sortP: [6, 0, 15.5] }));
  if (st.truck) items.push(meshItem(mesh(meshTruck(), { pos: st.truckPos || [3, 0, 1.5], yaw: PI / 2 }), L, { sortP: [0, 1, 0] }));
  if (st.crate) items.push(meshItem(mesh(meshCrate(st.crateOpen), { pos: st.cratePos || [7, 0, 9], yaw: 0.2 }), L, { sortP: [0, 0.4, 0] }));
  if (st.van) items.push(meshItem(mesh(meshVan('#e8e8ec', { stripe: '#c83a3a' }), { pos: st.vanPos || [-5, 0, -2.2], yaw: PI / 2 }), L, { sortP: [0, 1, 0] }));
  if (st.pickup) items.push(meshItem(mesh(meshPickup('#7a2a24', st.squat || 0), { pos: st.pickupPos || [7, 0, 8], yaw: st.pickupYaw || 0 }), L, { sortP: [0, 1, 0] }));
  if (st.cars) st.cars.forEach(cr => items.push(meshItem(mesh(meshCar(cr.col, cr), { pos: cr.p, yaw: cr.yaw || 0 }), L, { sortP: [0, 0.6, 0] })));
  for (const it of extra) items.push(it);
  if (st.flood) drawFloodItems(x, c, S, items, st);
  else drawSorted(x, c, items);
  if (st.rain) drawRain(x, c, S, st.rain);
}
// flood: opaque murky water at height wy; each item is drawn, then the water strip in front of it
function clipFar(c, P, d) { const out = [], n = P.length; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], ai = a[2] <= d, bi = b[2] <= d; if (ai) out.push(a); if (ai !== bi) { const t = (d - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, d]); } } return out; }
function waterStrip(x, c, wy, d, S, st) {
  const Pw = [[-120, wy, -120], [120, wy, -120], [120, wy, 140], [-120, wy, 140]].map(p => toCam(c, p));
  let q = clipPolyC(c, Pw); if (d != null) q = clipFar(c, q, d); if (q.length < 3) return;
  const pts = q.map(p => projC(c, p));
  x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath();
  const hy = H / 2 - c.f * Math.tan(c.pitch);
  x.fillStyle = vgrad(x, hy, H + 200, [[0, st.waterFar || '#3a4258'], [1, st.waterNear || '#1e2230']]); x.fill();
}
function drawFloodItems(x, c, S, items, st) {
  const wy = st.flood;
  const L = items.map(it => ({ it, z: toCam(c, it.p)[2] + (it.bias || 0) })).sort((a, b) => b.z - a.z);
  waterStrip(x, c, wy, null, S, st);
  for (const o of L) { o.it.draw(x, c); if (o.it.wet !== false) waterStrip(x, c, wy, Math.max(c.near + 0.01, o.z - 0.25), S, st); }
  // moving surface streaks (current) + light reflections
  x.save(); x.beginPath(); const R = rng(8);
  for (let i = 0; i < 160; i++) { const px = -30 + R() * 60 + ((S.T * (st.current || 2.5) * (0.6 + R())) % 60) - 30, pz = -6 + R() * 22; const len = 0.6 + R() * 1.8; seg3(x, c, [px, wy + 0.01, pz], [px + len, wy + 0.01, pz + (R() - 0.5) * 0.2]); }
  x.strokeStyle = rgba('#b8c4e0', 0.22); x.lineWidth = 1.5; x.stroke(); x.restore();
}
function drawRain(x, c, S, k = 1) {
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.strokeStyle = 'rgba(200,210,240,0.28)'; x.lineWidth = 1.4; x.beginPath();
  const R = rng(Math.floor(S.T * 30));
  for (let i = 0; i < 260 * k; i++) { const px = R() * (W + 200) - 100, py = R() * H, l = 20 + R() * 40; x.moveTo(px, py); x.lineTo(px - l * 0.25, py + l); }
  x.stroke(); x.restore();
}
// headlight glow under water (green)
function underGlow(x, c, p, col = '#6aff9a', a = 0.7, r = 1.4) { const P = proj(c, p); if (!P) return; const rr = c.f * r / P[2]; x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = rgrad(x, P[0], P[1], 0, rr, [[0, rgba(col, a)], [0.3, rgba(col, a * 0.4)], [1, 'rgba(0,0,0,0)']]); x.fillRect(P[0] - rr, P[1] - rr, rr * 2, rr * 2); x.restore(); }

// ======================================================================================
// TOWN aerial (launch): grid of houses, river, hill with cemetery
function drawTown(x, c, S, st = {}, extra = []) {
  const skyN = st.sky || 'golden', L = skyLight(skyN);
  drawSky(x, c, skyN, S.T, { sunYaw: -0.6, sunH: 0.05 });
  groundQuad(x, c, -400, -400, 400, 400, '#6a7a4a', L);
  // river
  const rv = []; for (let i = 0; i <= 40; i++) { const z = -200 + i * 10; rv.push([60 + Math.sin(z * 0.02) * 30, 0.01, z]); }
  const rv2 = rv.slice().reverse().map(p => [p[0] + 18, p[1], p[2]]);
  poly3(x, c, [...rv, ...rv2], '#4a6a9a');
  // roads
  groundQuad(x, c, -200, -4.5, 200, 4, '#55555c', L, { y: 0.01 }); groundQuad(x, c, -24, -200, -18, 200, '#55555c', L, { y: 0.012 });
  const items = []; const R = rng(5);
  for (let gx = -6; gx <= 6; gx++) for (let gz = -5; gz <= 6; gz++) {
    if (gx === 0 && (gz === 1 || gz === -1)) continue;
    const hx = gx * 16 + (R() - 0.5) * 3, hz = gz * 16 + 8 * Math.sign(gz || 1) + (R() - 0.5) * 2; if (hx > 50 && hx < 90) continue;
    const cols = ['#cfc2a6', '#a9b6c4', '#c4a99a', '#b8c4a8', '#d0c8b8', '#a8a0b8'];
    items.push(meshItem(mesh(meshHouse({ col: cols[Math.floor(R() * cols.length)], roof: R() < 0.5 ? '#4a3a48' : '#5a3a30', w: 7 + R() * 3, d: 6 + R() * 2 }), { pos: [hx, 0, hz], yaw: gz < 0 ? PI : 0 }), L, { sortP: [0, 3, 0] }));
    if (R() < 0.6) items.push(treeBill([hx + 6, 0, hz + 3], 5 + R() * 3, gx * 31 + gz, '#4a6a3a'));
  }
  // hill + cemetery
  items.push(meshItem(mesh([mPoly([[-180, 0, 150], [-60, 0, 150], [-90, 28, 210], [-150, 28, 210]], '#5a6e42'), mPoly([[-150, 28, 210], [-90, 28, 210], [-60, 0, 260], [-180, 0, 260]], '#4e603a')]), L, { sortP: [-120, 10, 200], bias: 40 }));
  for (let i = 0; i < 30; i++) items.push(meshItem(mesh(mBox([-0.4, 0, -0.1], [0.4, 1.0, 0.1], '#b8b4ac'), { pos: [-140 + (i % 10) * 5, 0 + 24, 196 + Math.floor(i / 10) * 4] }), L));
  for (const it of extra) items.push(it);
  drawSorted(x, c, items);
}

// ======================================================================================
// OLYMPIA — ancient stadium at sunset (the ancient wrestler carrying the bull)
function drawStadium(x, c, S, st = {}, extra = []) {
  const L = skyLight('ancient');
  drawSky(x, c, 'ancient', S.T, { sunYaw: 0.2, sunH: 0.06, hillCol: '#5a3e52' });
  groundQuad(x, c, -200, -200, 200, 200, '#9a7a5a', L);
  groundQuad(x, c, -6, -100, 6, 100, '#c8a478', L, { y: 0.01 }); // track
  const items = [];
  for (const side of [-1, 1]) {
    items.push(meshItem(mesh([mPoly(side < 0 ? [[-6, 0, -100], [-6, 0, 100], [-22, 9, 100], [-22, 9, -100]] : [[6, 0, 100], [6, 0, -100], [22, 9, -100], [22, 9, 100]], '#8a7a52')]), L, { sortP: [side * 14, 4, 0], bias: 60 }));
    // crowd: rows of tiny silhouettes on the embankment
    items.push({ p: [side * 14, 4, 20], bias: 59, draw: (x, c) => { const R = rng(side + 9); for (let row = 0; row < 7; row++) for (let k = 0; k < 60; k++) { const zz = -40 + k * 1.6 + (R() - 0.5), xx = side * (8 + row * 2.1), yy = (Math.abs(xx) - 6) * 9 / 16; const P = proj(c, [xx, yy, zz]); if (!P) continue; const s = c.f / P[2]; if (s < 2) continue; const bob = Math.sin(S.T * 6 + k + row) * 0.04 * (st.cheer || 0);
      x.fillStyle = ['#5a3a3a', '#7a5a4a', '#e8dcc0', '#8a4a3a', '#4a3a4a'][Math.floor(R() * 5)]; x.beginPath(); x.ellipse(P[0], P[1] - s * (0.55 + bob), s * 0.22, s * 0.42, 0, 0, TAU); x.fill(); x.fillStyle = '#c8956a'; x.beginPath(); x.arc(P[0], P[1] - s * (1.1 + bob), s * 0.13, 0, TAU); x.fill(); } } });
  }
  for (let i = 0; i < 6; i++) items.push(meshItem(mesh([...mBox([-0.35, 0, -0.35], [0.35, 6, 0.35], { top: '#e8dcc0', front: '#d8c8a8', side: '#c8b898' }), ...mBox([-0.5, 6, -0.5], [0.5, 6.4, 0.5], '#e8dcc0')]), { pos: [(i % 2 ? 8 : -8), 0, 60 + Math.floor(i / 2) * 6] }), L));
  for (const it of extra) items.push(it);
  drawSorted(x, c, items);
}

// ======================================================================================
// CEMETERY hill at golden hour
function drawCemetery(x, c, S, st = {}, extra = []) {
  const L = skyLight('golden');
  drawSky(x, c, 'golden', S.T, { sunYaw: 0.5, sunH: 0.04 });
  groundQuad(x, c, -200, -200, 200, 200, '#6a7a44', L);
  const items = []; const R = rng(21);
  for (let i = 0; i < 40; i++) { const gx = -12 + (i % 8) * 3.2 + (R() - 0.5), gz = 6 + Math.floor(i / 8) * 3.5 + (R() - 0.5); if (Math.abs(gx) < 1.5 && gz < 12) continue;
    items.push(bill([gx, 0, gz], (x) => { x.fillStyle = '#b8b2a8'; x.beginPath(); x.moveTo(-0.3, 0); x.lineTo(-0.3, -0.7); x.arc(0, -0.7, 0.3, PI, 0); x.lineTo(0.3, 0); x.closePath(); x.fill(); x.lineWidth = 0.02; x.strokeStyle = '#4a4440'; x.stroke(); x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(-0.3, -0.25, 0.6, 0.25); })); }
  [[-16, 14, 9, 3], [15, 18, 8, 4], [-4, 26, 10, 6]].forEach(([tx, tz, th, sd]) => items.push(treeBill([tx, 0, tz], th, sd, '#4a5a34')));
  if (st.grave) items.push(bill(st.grave, (x) => { x.fillStyle = '#c8c2b6'; x.beginPath(); x.moveTo(-0.45, 0); x.lineTo(-0.45, -0.9); x.arc(0, -0.9, 0.45, PI, 0); x.lineTo(0.45, 0); x.closePath(); x.fill(); x.lineWidth = 0.02; x.strokeStyle = '#3a3430'; x.stroke(); txt(x, 'GRANDPA', 0, -0.95, { size: 0.12, font: FONTS.newsB, col: '#4a4440' }); txt(x, '1946 - 2016', 0, -0.75, { size: 0.09, font: FONTS.news, col: '#4a4440' }); }));
  for (const it of extra) items.push(it);
  drawSorted(x, c, items);
}

// ======================================================================================
// CREEK + 5-TON FOOTBRIDGE
function drawBridge(x, c, S, st = {}, extra = []) {
  const L = skyLight(st.sky || 'day');
  drawSky(x, c, st.sky || 'day', S.T, { sunYaw: -0.3, sunH: 0.3 });
  groundQuad(x, c, -200, 4, 200, 200, '#6a8a4a', L); groundQuad(x, c, -200, -200, 200, -4, '#6a8a4a', L);
  groundQuad(x, c, -200, -4, 200, 4, '#4a6a88', L, { y: -0.8 });
  x.save(); x.beginPath(); const R = rng(2); for (let i = 0; i < 60; i++) { const px = -20 + R() * 40 + (S.T * 1.2) % 4, pz = -3.8 + R() * 7.6; seg3(x, c, [px, -0.79, pz], [px + 0.8, -0.79, pz]); } x.strokeStyle = 'rgba(220,235,255,0.35)'; x.lineWidth = 1.5; x.stroke(); x.restore();
  const items = [];
  items.push(meshItem(mesh([...mBox([-1.1, 0, -5], [1.1, 0.25, 5], { top: '#9a7a5a', front: '#6a4a34', side: '#7a5a40' }), ...mBox([-1.1, 0.25, -5], [-1.0, 1.1, 5], '#6a4a34'), ...mBox([1.0, 0.25, -5], [1.1, 1.1, 5], '#6a4a34')]), L, { sortP: [0, 0.3, 0] }));
  items.push(bill([1.6, 0, -6], (x) => { x.fillStyle = '#5a5a5a'; x.fillRect(-0.04, -1.6, 0.08, 1.6); x.fillStyle = '#f4f4ee'; x.fillRect(-0.45, -2.3, 0.9, 0.75); x.lineWidth = 0.03; x.strokeStyle = '#111'; x.strokeRect(-0.45, -2.3, 0.9, 0.75); txt(x, 'WEIGHT', 0, -2.12, { size: 0.15, font: FONTS.bold, col: '#111' }); txt(x, 'LIMIT', 0, -1.95, { size: 0.15, font: FONTS.bold, col: '#111' }); txt(x, '5 TONS', 0, -1.72, { size: 0.2, font: FONTS.bold, col: '#111' }); }));
  [[-8, 10, 8, 3], [9, 12, 7, 5], [-10, -10, 7, 7]].forEach(([tx, tz, th, sd]) => items.push(treeBill([tx, 0, tz], th, sd, '#4a6a3a')));
  for (const it of extra) items.push(it);
  drawSorted(x, c, items);
}
