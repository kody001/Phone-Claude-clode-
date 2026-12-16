// shotkit.js — building blocks for the shot list: 3D set shots, void/chalk shots (Owen against the dark
// board like the reference mascot explainers), insert shots, camera helpers, actor helpers, story state.
'use strict';
const OWEN_FACE = 1.35, OWEN_CHEST = 1.0, OWEN_HIP = 0.52; // metres (Owen standing)
const PFACE = (h = 1) => 1.61 * h; // a cast member's eye line

// ---------- camera helpers (3D) ----------
// look at p; camera d metres away at heading yaw (0 = from -z), h metres above p. push = fraction moved in.
function cv(p, o = {}) {
  const mk = (d, yaw, h, fov, roll, tx) => [[p[0] + Math.sin(yaw) * d + (tx || 0), p[1] + h, p[2] - Math.cos(yaw) * d], [p[0] + (tx || 0), p[1] + (o.ty || 0), p[2]], fov, roll];
  const d0 = o.d || 3, yaw0 = o.yaw || 0, h0 = o.h != null ? o.h : 0, fov = o.fov || 42;
  return { a: mk(d0, yaw0, h0, fov, o.roll || 0, o.tx0), b: mk(d0 * (1 - (o.push != null ? o.push : 0.1)), yaw0 + (o.drift || 0), h0 + (o.rise || 0), o.fov1 || fov, o.roll1 != null ? o.roll1 : (o.roll || 0), o.tx1),
    e: o.e || 'sine', hand: o.hand, p: o.ep };
}
// two explicit camera keys
function cab(pa, ta, pb, tb, fov = 42, o = {}) { return { a: [pa, ta, fov, o.roll || 0], b: [pb, tb, o.fov1 || fov, o.roll1 != null ? o.roll1 : (o.roll || 0)], e: o.e || 'sine', hand: o.hand }; }

// ---------- story state for Owen (grows over the years) ----------
const OY = {
  pre:   { outfit: 'tank', calf: 0, arm: 0.5, bands: false },
  y0:    { outfit: 'tankRoll', calf: 0, arm: 0.5 },
  y1:    { outfit: 'tankRoll', calf: 0.45, arm: 0.85 },
  y3:    { outfit: 'tankRoll', calf: 0.7, arm: 0.95 },
  y5:    { outfit: 'tankRoll', calf: 0.85, arm: 1 },
  y7:    { outfit: 'wet', calf: 0.9, arm: 1 },
  y9:    { outfit: 'tankRoll', calf: 1, arm: 1 },
  grad:  { outfit: 'grad', calf: 1, arm: 1 },
  free:  { outfit: 'tankRoll', calf: 1, arm: 1, bands: false },
};
// actor helpers (3D billboards). Owen: o = {st: OY.x, pose, expr, face, ...}
function OW(S, p, o = {}) { return actor(p, 'owen', Object.assign({ t: S.T, seed: 1 }, o.st || OY.y0, o)); }
function PP(S, who, p, o = {}) { return actor(p, who, Object.assign({ t: S.T }, o)); }
const step2 = (S, r = 2) => Math.floor(S.T * r) % 2; // alternating poses on twos

// ---------- shot constructors ----------
const SETFN = {};
function SET(name, st, c3, actors, o = {}) {
  return Object.assign({ cam: { a: [960, 540, 1], hand: 0 }, draw: (x, S) => {
    const fn = SETFN[name];
    const c = cam3At(S, typeof c3 === 'function' ? c3(S) : c3);
    const stv = (typeof st === 'function' ? st(S) : st) || {};
    const items = actors ? actors(S, c) : [];
    if (o.pre) o.pre(x, S, c);
    fn(x, c, S, stv, items);
    if (o.over) o.over(x, S, c);
  } }, o);
}
// Owen in the dark explainer space (reference: mascot + chalk diagrams). fn(x, S) draws in screen px.
function VOID(fn, o = {}) {
  return Object.assign({ cam: CAMS.push(0.05), amb: 'void', draw: (x, S) => { boardBG(x, S, o.bg || {}); S.L(1, (x) => fn(x, S)); if (o.over) o.over(x, S); } }, o);
}
function INS(fn, prm = {}, o = {}) { return Object.assign({ cam: CAMS.push(0.07), draw: (x, S) => fn(x, S, typeof prm === 'function' ? prm(S) : prm) }, o); }
// Owen drawn directly in screen space (void shots): y = floor line
function owen2(x, S, o) {
  const st = o.st || OY.y0;
  if (o.shadow !== false) { x.save(); x.fillStyle = 'rgba(0,0,0,0.35)'; ell(x, o.x, o.y + 4, o.s * 1.4, o.s * 0.22); x.fill(); x.restore(); }
  drawOwen(x, Object.assign({ t: S.T, seed: 1, light: -1.1, rim: 0.4 }, st, o));
}
function person2(x, S, who, o) {
  if (o.shadow !== false) { x.save(); x.fillStyle = 'rgba(0,0,0,0.3)'; ell(x, o.x, o.y + 4, o.s * 2.2, o.s * 0.35); x.fill(); x.restore(); }
  drawPerson(x, Object.assign({ who, t: S.T }, o));
}
// spot light on the board behind a void subject
function spot(x, X, Y, r, col = '#8a7ab8', a = 0.25) { glowSpot(x, X, Y, r, col, a); }
// big title-like chalk number used across explainers
function bigNum(x, S, s, X, Y, at = 0, o = {}) { callout(x, s, X, Y, S.t - at, Object.assign({ size: 150, font: FONTS.script }, o)); }
// grades
const GR = {
  memory: { tint: '#d8a870', tintA: 0.55, tintMode: 'color', lift: 0.08, liftCol: '#5a3a2a', vignette: 1.2, grain: 0.75 },
  night: { tint: '#3a4a9a', tintA: 0.35, leak: 0 },
  warm: { leak: 0.24, leakCol: '#ffb070' },
  cold: { tint: '#5a7aa8', tintA: 0.3, leak: 0.05 },
  storm: { tint: '#4a6a8a', tintA: 0.35, leak: 0, vignette: 1.2 },
  dawn: { leak: 0.3, leakCol: '#ffc890', tint: '#ffb080', tintA: 0.12 },
};

// ---------- extra sets ----------
// ancient pasture / hillside at dawn (the wrestler and the calf)
SETFN.pasture = function (x, c, S, st = {}, extra = []) {
  const L = skyLight('ancient');
  drawSky(x, c, 'ancient', S.T, { sunYaw: st.sunYaw != null ? st.sunYaw : 0.25, sunH: 0.05, hillCol: '#5a3e52' });
  groundQuad(x, c, -300, -300, 300, 300, '#7a7a4a', L);
  const items = [];
  // stone wall + olive trees + temple ruin far away
  for (let i = -12; i < 12; i++) items.push(meshItem(mesh(mBox([-0.9, 0, -0.25], [0.9, 0.55 + ((i * 7) % 3) * 0.06, 0.25], { top: '#b8a888', front: '#9a8a6a', side: '#8a7a5a' }), { pos: [i * 1.85, 0, 9 + Math.sin(i) * 0.4], yaw: Math.sin(i * 3) * 0.08 }), L));
  [[-9, 14, 4, 3], [7, 16, 4.5, 8], [-16, 22, 5, 11], [15, 25, 5, 4], [3, 30, 4, 9]].forEach(([tx, tz, th, sd]) => items.push(treeBill([tx, 0, tz], th, sd, '#5a6a40')));
  for (let i = 0; i < 5; i++) items.push(meshItem(mesh([...mBox([-0.4, 0, -0.4], [0.4, 5, 0.4], { top: '#e8dcc0', front: '#d8c8a8', side: '#c8b898' })], { pos: [-30 + i * 3.2, 0, 70] }), L));
  items.push(meshItem(mesh([...mBox([-31, 5, -1], [-16, 6, 1], { top: '#e8dcc0', front: '#d8c8a8', side: '#c8b898' })], { pos: [0, 0, 70] }), L));
  for (const it of extra) items.push(it);
  drawSorted(x, c, items);
};
Object.assign(SETFN, { basement: drawBasement, bedroom: drawBedroom, kitchen: drawKitchen, elevator: drawElevator, street: drawStreet, town: drawTown, stadium: drawStadium, cemetery: drawCemetery, bridge: drawBridge });

// wrestler carrying a calf/bull across his shoulders (billboard). age 0 calf .. 1 bull
function carrier(S, p, age, o = {}) {
  return { p, bias: o.bias || 0, draw: (x, c) => {
    const P = proj(c, p); if (!P) return; const s = c.f * PERSON_U / P[2];
    const hgt = s * 9 * 1.1, len = s * (5.5 + age * 6.5);
    const walk = o.walk ? step2(S, 3) : -1;
    // shadow
    const sh = circ3([p[0], p[1] + 0.003, p[2]], 0.45 + age * 0.4, [1, 0, 0], [0, 0, 1], 16); if (polyPath(x, c, sh)) { x.fillStyle = 'rgba(12,8,20,0.35)'; x.fill(); }
    drawBovine(x, P[0] - len * 0.02 * (o.flip ? -1 : 1), P[1] - hgt * 0.84 - len * 0.33, len, { age, carried: true, t: S.T, flip: o.flip });
    drawPerson(x, { who: 'wrestler', x: P[0], y: P[1], s, pose: walk < 0 ? 'bull' : Object.assign({}, PPOSE.bull, walk ? { legL: [0.26, 0.1], legR: [-0.24, 0.3] } : { legL: [-0.24, 0.3], legR: [0.26, 0.1] }), expr: o.expr || (age > 0.8 ? 'determined' : 'neutral'), t: S.T, yaw: o.yaw || 0, light: -1 });
  } };
}
// forklift (mesh) for the crate delivery
function meshForklift() {
  return [...mBox([-0.7, 0.3, -1.2], [0.7, 1.3, 0.9], { top: '#e8b020', front: '#d8a018', side: '#c09010' }), ...mBox([-0.6, 1.3, -0.6], [0.6, 2.3, 0.7], { top: '#2a2a30', front: '#3a3a44', side: '#34343c' }),
    ...mBox([-0.6, 0, 1.0], [-0.5, 2.6, 1.1], '#3a3a40'), ...mBox([0.5, 0, 1.0], [0.6, 2.6, 1.1], '#3a3a40'), ...mBox([-0.45, 0.08, 1.1], [-0.3, 0.14, 2.3], '#5a5a62'), ...mBox([0.3, 0.08, 1.1], [0.45, 0.14, 2.3], '#5a5a62'),
    ...mBox([-0.75, 0, -1.0], [-0.55, 0.45, -0.5], '#1a1a1e'), ...mBox([0.55, 0, -1.0], [0.75, 0.45, -0.5], '#1a1a1e'), ...mBox([-0.75, 0, 0.4], [-0.55, 0.45, 0.9], '#1a1a1e'), ...mBox([0.55, 0, 0.4], [0.75, 0.45, 0.9], '#1a1a1e')];
}
// a band lying in the grass / on the floor (3D billboard, open or closed)
function bandItem(p, o = {}) {
  return { p, bias: o.bias || 0, draw: (x, c) => { const P = proj(c, p); if (!P) return; const s = c.f / P[2];
    const sink = o.sink || 0;
    if (o.open) { drawHalfBand(x, P[0] - s * 0.03, P[1] + s * sink * 0.05, s * 0.13, s * 0.045, PI * 0.55, PI * 1.45, { k: 0.45, lw: Math.max(2, s * 0.008) }); drawHalfBand(x, P[0] + s * 0.03, P[1] + s * sink * 0.05, s * 0.13, s * 0.045, -PI * 0.45, PI * 0.45, { k: 0.45, lw: Math.max(2, s * 0.008) }); }
    else drawIronBand(x, P[0], P[1] - s * 0.06 + s * sink * 0.05, s * 0.13, s * 0.06, 0.45, { lw: Math.max(2, s * 0.008), glow: o.glow || 0 });
    if (sink) { x.save(); x.fillStyle = o.ground || '#4a5a30'; x.beginPath(); x.ellipse(P[0], P[1] + s * 0.02, s * 0.2, s * 0.05, 0, 0, PI); x.fill(); x.restore(); }
  } };
}
// screen-space chalk helpers for explainers
function chalkLabel(x, S, s, X, Y, at = 0, o = {}) { chalkText(x, s, X, Y, clamp((S.t - at) / (o.dur || 0.6)), Object.assign({ size: 72 }, o)); }
function chalkArrow(x, S, x0, y0, x1, y1, at = 0, o = {}) { chalkSet(x, SHAPE.arrow(x0, y0, x1, y1, o.hd || 30), clamp((S.t - at) / (o.dur || 0.5)), Object.assign({ lw: 5 }, o)); }
function chalkShape(x, S, strokes, at = 0, o = {}) { chalkSet(x, strokes, clamp((S.t - at) / (o.dur || 0.8)), Object.assign({ lw: 5 }, o)); }
function crossOut(x, S, X, Y, w, at = 0) { const p = clamp((S.t - at) / 0.35); if (p <= 0) return; chalk(x, [[X - w / 2, Y - 20], [X + w / 2, Y + 20]], p, { lw: 8, col: '#ff6a5a', seed: 3 }); }
