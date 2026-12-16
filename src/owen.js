// owen.js — Owen, the channel mascot.
// Built exactly on the reference channel's mascot rig: big round head, thin neck with tendons,
// sloped traps, lean defined arms, large white articulated hands, short legs, dark sneakers.
// Owen's only changes: three spiky hair strands, burgundy tank top, beige trousers.
// Units: head radius = 1. Local origin = hip centre (tank hem height). ~6.6 head-radii tall.
'use strict';
const OWEN_COL = {
  skin: '#f6f3f9', skinSh: '#c2b8d6', skinSh2: '#9e93b8', skinLn: '#958bae', line: '#1e1727',
  tank: '#6a0a22', tankSh: '#41051a', tankHi: '#86223c', tankLn: '#2a0310',
  pants: '#e3c39f', pantsSh: '#bf9b77', pantsLn: '#8d6c50',
  shoe: '#2b2a33', shoeSh: '#18171d', shoeHi: '#4b4a56', sole: '#e2dee8', soleSh: '#aaa5b8',
  band: '#2c2e35', bandHi: '#62666f', bandSh: '#141519', bandTrim: '#b08a4a',
  blush: '#f7a0b6', sweat: '#d4ecff',
};
const RIG = {
  hipX: 0.29, hipY: 0.1, TH: 0.98, SH: 0.9, ANK: 0.2,
  shX: 0.81, shY: -1.83, UA: 1.0, FA: 0.92,
  headY: -3.42,
};
const _BASE = { top: 'tank', topCol: OWEN_COL.tank, topSh: OWEN_COL.tankSh, pants: OWEN_COL.pants, pantsSh: OWEN_COL.pantsSh, shoes: 1, roll: 0 };
// Signature outfit = burgundy tank + beige trousers + sneakers. Story outfits change when the story says so.
const OUTFITS = {
  tank:         Object.assign({}, _BASE),
  tankRoll:     Object.assign({}, _BASE, { roll: 1 }),
  barefoot:     Object.assign({}, _BASE, { shoes: 0 }),
  barefootRoll: Object.assign({}, _BASE, { shoes: 0, roll: 1 }),
  hoodie:       Object.assign({}, _BASE, { top: 'hoodie', topCol: '#5b6b82', topSh: '#3d4a5e' }),
  hoodieRoll:   Object.assign({}, _BASE, { top: 'hoodie', topCol: '#5b6b82', topSh: '#3d4a5e', roll: 1, shoes: 0 }),
  tee:          Object.assign({}, _BASE, { top: 'tee', topCol: '#8d8f96', topSh: '#62646b', roll: 1, shoes: 0 }),
  rain:         Object.assign({}, _BASE, { top: 'rain', topCol: '#e0a92e', topSh: '#a8741a', roll: 1 }),
  gown:         Object.assign({}, _BASE, { top: 'gown', topCol: '#b9c9d6', topSh: '#8aa0b2', pants: null, shoes: 0, roll: 1 }),
  grad:         Object.assign({}, _BASE, { top: 'gown2', topCol: '#3a2a5e', topSh: '#24193d', cap: true }),
  jacket:       Object.assign({}, _BASE, { top: 'jacket', topCol: '#4f5a3a', topSh: '#353d26', under: OWEN_COL.tank }),
  wet:          Object.assign({}, _BASE, { topCol: '#55081b', topSh: '#2e030e', pants: '#b89c80', pantsSh: '#8d735b', wet: true }),
};

// brow: + = angry (inner end down). eye/mouth types drawn in drawFace.
const OWEN_EXPR = {
  determined: { brow: 0.4, browY: -0.36, eye: 'lid', mouth: 'flat' },
  neutral:    { brow: 0.0, browY: -0.42, eye: 'oval', mouth: 'flat' },
  calm:       { brow: -0.05, browY: -0.43, eye: 'oval', mouth: 'smallsmile' },
  worried:    { brow: -0.4, browY: -0.42, eye: 'oval', mouth: 'flat' },
  dread:      { brow: -0.42, browY: -0.44, eye: 'wide', mouth: 'flat', gloom: 1, sweat: 1 },
  shock:      { brow: -0.3, browY: -0.52, eye: 'wide', mouth: 'o' },
  surprised:  { brow: -0.2, browY: -0.5, eye: 'oval', mouth: 'smallo', eyeS: 1.12 },
  pain:       { brow: 0.3, browY: -0.36, eye: 'x', mouth: 'teeth', sweat: 1, blush: 1 },
  strain:     { brow: 0.5, browY: -0.34, eye: 'x', mouth: 'teeth', sweat: 1, blush: 0.8 },
  grit:       { brow: 0.5, browY: -0.34, eye: 'lid', mouth: 'teeth', sweat: 1 },
  happy:      { brow: -0.12, browY: -0.45, eye: 'arc', mouth: 'smile', blush: 0.7 },
  smile:      { brow: -0.08, browY: -0.43, eye: 'oval', mouth: 'smile' },
  sad:        { brow: -0.45, browY: -0.41, eye: 'oval', mouth: 'down', tear: 0.4 },
  cry:        { brow: -0.5, browY: -0.41, eye: 'tearful', mouth: 'down', tear: 1, blush: 0.5 },
  tired:      { brow: -0.05, browY: -0.38, eye: 'half', mouth: 'flat', sweat: 1 },
  awe:        { brow: -0.25, browY: -0.5, eye: 'sparkle', mouth: 'smallo', eyeS: 1.15 },
  sleep:      { brow: 0, browY: -0.4, eye: 'closed', mouth: 'flat' },
  laugh:      { brow: -0.2, browY: -0.46, eye: 'arc', mouth: 'open', blush: 0.8 },
  smirk:      { brow: 0.12, browY: -0.4, eye: 'half', mouth: 'smirk', blush: 0.45 },
  unimpressed:{ brow: 0.06, browY: -0.37, eye: 'half', mouth: 'flat', blush: 0.45 },
  focus:      { brow: 0.3, browY: -0.37, eye: 'lid', mouth: 'flat' },
  scared:     { brow: -0.48, browY: -0.48, eye: 'wide', mouth: 'wavy', sweat: 1 },
  yell:       { brow: 0.45, browY: -0.36, eye: 'lid', mouth: 'shout' },
  squeeze:    { brow: 0.4, browY: -0.36, eye: 'x', mouth: 'teeth', blush: 1, sweat: 1 },
};

// Arm: [shoulderAngle, elbowBend]; Leg: [hipAngle, kneeBend, thighScale, shinScale].
// Angle a points along (sin a, cos a): 0 = straight down, +PI/2 = screen right.
const POSES = {
  stand:    { lean: 0, armL: [-0.1, 0.08], armR: [0.1, -0.08], legL: [-0.03, 0], legR: [0.03, 0], handL: 'relax', handR: 'relax' },
  pockets:  { lean: 0, armL: [-0.32, 0.6], armR: [0.32, -0.6], legL: [-0.04, 0], legR: [0.04, 0], handL: 'pocket', handR: 'pocket' },
  sitEdge:  { lean: 0.04, armL: [-0.22, 0.25], armR: [0.22, -0.25], legL: [-1.5, 1.5], legR: [-1.4, 1.4], handL: 'flat', handR: 'flat' },
  kneel:    { lean: 0.08, armL: [-0.1, 0.1], armR: [0.2, -0.15], legL: [-0.12, 0, 1, 0.12], legR: [0.12, 0, 1, 0.12], handL: 'relax', handR: 'relax' },
  crawl:    { lean: 1.3, armL: [0.1, 0.05], armR: [0.25, -0.05], legL: [-1.5, 1.55], legR: [-1.4, 1.5], handL: 'flat', handR: 'flat' },
  strainUp: { lean: 0.16, armL: [-0.85, -0.6], armR: [-0.35, -1.0], legL: [-0.55, 1.2], legR: [0.25, 0.7], handL: 'grip', handR: 'grip' },
  point:    { lean: 0, armL: [-0.1, 0.08], armR: [1.5, 0.05], legL: [-0.03, 0], legR: [0.03, 0], handL: 'relax', handR: 'point' },
  armsUp:   { lean: 0, armL: [-2.6, -0.25], armR: [2.6, 0.25], legL: [-0.07, 0], legR: [0.07, 0], handL: 'open', handR: 'open' },
  crouch:   { lean: 0.14, armL: [0.3, 0.5], armR: [-0.3, -0.5], legL: [-0.95, 0.95, 0.6, 1], legR: [0.95, -0.95, 0.6, 1], handL: 'fist', handR: 'fist' },
  pull:     { lean: -0.04, armL: [-2.75, -0.6], armR: [2.75, 0.6], legL: [-0.08, 0.08], legR: [0.08, -0.08], handL: 'grip', handR: 'grip' },
  sitFloor: { lean: -0.12, armL: [0.45, 0.2], armR: [0.5, -0.2], legL: [-1.55, 0.12], legR: [-1.45, 0.2], handL: 'flat', handR: 'flat' },
  hugKnees: { lean: 0.12, armL: [0.55, 1.15], armR: [0.85, 0.95], legL: [-2.35, 2.75], legR: [-2.2, 2.65], handL: 'relax', handR: 'relax' },
  hug:      { lean: 0.05, armL: [-0.55, 1.75], armR: [0.55, -1.75], legL: [-0.04, 0], legR: [0.04, 0], handL: 'flat', handR: 'flat' },
  hold:     { lean: 0.05, armL: [-0.45, 1.35], armR: [0.45, -1.35], legL: [-0.06, 0], legR: [0.06, 0], handL: 'grip', handR: 'grip' },
  fistChest:{ lean: 0, armL: [-0.1, 0.08], armR: [0.3, -2.75], legL: [-0.03, 0], legR: [0.03, 0], handL: 'relax', handR: 'fist' },
  thinker:  { lean: 0, armL: [-0.12, 0.08], armR: [0.22, -2.85], legL: [-0.03, 0], legR: [0.03, 0], handL: 'relax', handR: 'fist' },
  handsKnees:{ lean: 0.55, armL: [0.25, -0.1], armR: [0.4, -0.15], legL: [-0.35, 0.55], legR: [0.15, 0.4], handL: 'flat', handR: 'flat' },
  reach:    { lean: 0.22, armL: [-0.2, 0.2], armR: [1.25, -0.1], legL: [-0.28, 0.28], legR: [0.22, 0], handL: 'relax', handR: 'open' },
  grabPull: { lean: -0.32, armL: [1.05, 0.35], armR: [1.2, 0.2], legL: [-0.35, 0.25], legR: [0.38, 0.05], handL: 'grip', handR: 'grip' },
  walkA:    { lean: 0.05, armL: [0.32, -0.25], armR: [-0.28, -0.2], legL: [0.3, 0.1], legR: [-0.28, 0.32], handL: 'relax', handR: 'relax' },
  walkB:    { lean: 0.05, armL: [-0.28, -0.2], armR: [0.32, -0.25], legL: [-0.28, 0.32], legR: [0.3, 0.1], handL: 'relax', handR: 'relax' },
  flail:    { lean: -0.35, armL: [-2.2, -0.6], armR: [2.4, 0.5], legL: [-0.2, 0.2], legR: [2.2, 0.1], handL: 'open', handR: 'open' },
  launch:   { lean: -0.04, armL: [-2.9, 0], armR: [2.9, 0], legL: [-0.04, 0], legR: [0.07, 0.05], handL: 'fist', handR: 'fist' },
  float:    { lean: 0, armL: [-1.9, -0.3], armR: [1.9, 0.3], legL: [-0.32, 0.55], legR: [0.24, 0.38], handL: 'open', handR: 'open' },
  slump:    { lean: 0.22, armL: [-0.04, 0.02], armR: [0.04, -0.02], legL: [-0.05, 0.05], legR: [0.05, -0.05], handL: 'relax', handR: 'relax' },
};
function lerpPose(a, b, t) {
  const o = {}; for (const k in a) { const va = a[k], vb = b[k] != null ? b[k] : va; if (Array.isArray(va)) o[k] = va.map((v, i) => lerp(v, vb[i] != null ? vb[i] : v, t)); else if (typeof va === 'number') o[k] = lerp(va, vb, t); else o[k] = t < 0.5 ? va : vb; } for (const k in b) if (o[k] == null) o[k] = b[k]; return o;
}
// smooth walk cycle (phase in cycles). Callers step time on twos for the reference "limited animation" feel.
function walkPose(ph, k = 1) {
  const a = Math.sin(ph * TAU), b = Math.cos(ph * TAU);
  return { lean: 0.05 * k, armL: [0.26 * a * k, -0.12], armR: [-0.26 * a * k, 0.12],
    legL: [-0.3 * a * k, 0.1 + 0.32 * Math.max(0, b) * k], legR: [0.3 * a * k, 0.1 + 0.32 * Math.max(0, -b) * k], handL: 'relax', handR: 'relax' };
}

const _lp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
// point at fraction u along a->b, pushed sideways by off (off>0 = left of travel direction when going down)
function _along(a, b, u, off) { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [a[0] + dx * u - (dy / d) * off, a[1] + dy * u + (dx / d) * off]; }
function _curve(x, p0, c, p1) { x.beginPath(); x.moveTo(p0[0], p0[1]); x.quadraticCurveTo(c[0], c[1], p1[0], p1[1]); x.stroke(); }

// ---------------------------------------------------------------------------------------------
// main draw. o: {x,y,s (px per head radius), pose, expr, exprOver, outfit, outfitOver, yaw(-1..1), pitch, tilt,
//  view:'front'|'back', light (radians, direction light comes FROM), shade, hard, rim, calf, arm, bands, glow, t,
//  blink, tint, tintA, ground, rot, flip, farLeg, farArm, armsBehind, footView, footDir, headX, headY, seed}
function drawOwen(x, o) {
  const s = o.s || 60, t = o.t || 0;
  const P = Object.assign({}, POSES.stand, typeof o.pose === 'string' ? POSES[o.pose] : o.pose || {});
  const out = Object.assign({}, OUTFITS[o.outfit || 'tank'], o.outfitOver || {});
  const back = o.view === 'back';
  const tintA = o.tintA || 0, tint = o.tint || '#2a2050';
  const C = c => (tintA ? mix(c, tint, tintA) : c);
  const LW = Math.max(0.042, 1.6 / s) * (o.lineK || 1);
  const FL = Math.max(0.018, 0.9 / s) * (o.lineK || 1);
  const calf = o.calf || 0, arm = o.arm != null ? o.arm : 0.5;
  const breath = Math.sin(t * 2.2) * 0.012;
  const yaw = clamp(o.yaw || 0, -1, 1);
  const bw = 1 - Math.abs(yaw) * 0.3;
  let la = o.light != null ? o.light : -1.0;
  if (o.flip) la = PI - la;
  const lv = [Math.cos(la), Math.sin(la)];
  const R = { C, LW, FL, lv, t, back, out, calf, arm, bw, yaw, shade: o.shade != null ? o.shade : 0.75 };

  const legPts = (side, ang) => {
    const hip = [(side * RIG.hipX + yaw * 0.05) * bw, RIG.hipY];
    const k1 = ang[2] != null ? ang[2] : 1, k2 = ang[3] != null ? ang[3] : 1;
    const a1 = ang[0], a2 = ang[0] + ang[1];
    const knee = [hip[0] + Math.sin(a1) * RIG.TH * k1, hip[1] + Math.cos(a1) * RIG.TH * k1];
    const ank = [knee[0] + Math.sin(a2) * RIG.SH * k2, knee[1] + Math.cos(a2) * RIG.SH * k2];
    return { hip, knee, ank, a1, a2, k2 };
  };
  const LL = legPts(-1, P.legL), LR = legPts(1, P.legR);
  x.save();
  x.translate(o.x, o.y);
  if (o.flip) x.scale(-1, 1);
  x.scale(s, s);
  if (o.rot) x.rotate(o.rot);
  if (o.ground !== false && !o.rot) {
    const low = Math.max(LL.ank[1] + RIG.ANK, LR.ank[1] + RIG.ANK, LL.knee[1] + 0.28, LR.knee[1] + 0.28);
    x.translate(0, -low);
  }
  x.lineJoin = 'round'; x.lineCap = 'round';

  // ---------- LEGS ----------
  const drawLeg = (L, side, far) => {
    const sh = far ? 0.16 : 0;
    const kv = [L.ank[0] - L.knee[0], L.ank[1] - L.knee[1]];
    const kl = Math.hypot(kv[0], kv[1]) || 1, ku = [kv[0] / kl, kv[1] / kl];
    const fv = o.footView || (back ? 'back' : (L.k2 < 0.5 ? 'sole' : 'front'));
    const fdir = o.footDir || side;
    const showShin = out.roll || !out.pants;
    if (showShin) {
      const k0 = [L.knee[0], L.knee[1]], mid = _lp(L.knee, L.ank, 0.4), a0 = [L.ank[0] - ku[0] * 0.02, L.ank[1] - ku[1] * 0.02];
      const ws = [0.4, 0.42 + calf * 0.42, 0.25 + calf * 0.07];
      _limb(x, [k0, mid, a0], ws, C(mix(OWEN_COL.skin, OWEN_COL.skinSh, sh)), R, side);
      x.strokeStyle = C(OWEN_COL.skinLn); x.lineWidth = FL;
      const out_ = -side; // outer side offset sign for a downward shin
      _curve(x, _along(L.knee, L.ank, 0.18, out_ * 0.12), _along(L.knee, L.ank, 0.4, out_ * (0.2 + calf * 0.12)), _along(L.knee, L.ank, 0.62, out_ * 0.06));
      if (calf > 0.4) _curve(x, _along(L.knee, L.ank, 0.2, -out_ * 0.1), _along(L.knee, L.ank, 0.38, -out_ * (0.16 + calf * 0.1)), _along(L.knee, L.ank, 0.55, -out_ * 0.05));
    }
    if (out.shoes) drawShoe(x, L.ank, fv, side, R, far, fdir); else drawFoot(x, L.ank, fv, side, R, far, fdir);
    if (out.pants) {
      const top = [L.hip[0] * 0.8, L.hip[1] - 0.32];
      const hemPt = out.roll ? _lp(L.knee, L.ank, 0.34) : [L.ank[0] - ku[0] * 0.08, L.ank[1] - ku[1] * 0.08];
      const pts = out.roll ? [top, L.hip, _lp(L.hip, L.knee, 0.5), L.knee, hemPt] : [top, L.hip, _lp(L.hip, L.knee, 0.5), L.knee, _lp(L.knee, hemPt, 0.5), hemPt];
      const ws = out.roll ? [0.62, 0.6 + calf * 0.08, 0.58 + calf * 0.12, 0.53 + calf * 0.14, 0.55 + calf * 0.2]
        : [0.62, 0.6 + calf * 0.08, 0.58 + calf * 0.12, 0.52 + calf * 0.14, 0.5 + calf * 0.3, 0.5 + calf * 0.14];
      const pc = C(mix(out.pants, out.pantsSh, sh));
      capsule(x, pts, ws); ink(x, pc, LW * 0.92, C(OWEN_COL.line));
      x.save(); capsule(x, pts, ws); x.clip();
      // cel shadow on the side away from the light
      capsule(x, pts.map(p => [p[0] - R.lv[0] * 0.36, p[1] + 0.03]), ws); x.fillStyle = C(rgba(out.pantsSh, 0.92)); x.fill();
      // folds: knee creases, thigh crease, hem bunching (straight-cut trousers like the reference jeans)
      x.strokeStyle = C(out.pantsLn || OWEN_COL.pantsLn); x.lineWidth = FL * 1.05;
      const o2 = -side;
      _curve(x, _along(L.hip, L.knee, 0.15, -o2 * 0.06), _along(L.hip, L.knee, 0.45, -o2 * 0.14), _along(L.hip, L.knee, 0.62, -o2 * 0.2));
      _curve(x, _along(L.knee, L.ank, -0.08, o2 * 0.18), _along(L.knee, L.ank, 0.0, o2 * 0.05), _along(L.knee, L.ank, 0.04, -o2 * 0.08));
      _curve(x, _along(L.knee, L.ank, 0.06, o2 * 0.16), _along(L.knee, L.ank, 0.12, o2 * 0.02), _along(L.knee, L.ank, 0.16, -o2 * 0.05));
      if (!out.roll) {
        _curve(x, _along(L.knee, L.ank, 0.78, o2 * 0.2), _along(L.knee, L.ank, 0.84, o2 * 0.05), _along(L.knee, L.ank, 0.8, -o2 * 0.12));
        _curve(x, _along(L.knee, L.ank, 0.88, -o2 * 0.2), _along(L.knee, L.ank, 0.92, -o2 * 0.06), _along(L.knee, L.ank, 0.9, o2 * 0.06));
      }
      if (out.wet) { x.globalAlpha = 0.3; x.fillStyle = C(dk(out.pants, 0.45)); x.fillRect(-3, L.knee[1] - 0.6, 6, 4); x.globalAlpha = 1; }
      x.restore();
      if (out.roll) { // rolled cuff
        const ang = Math.atan2(kv[1], kv[0]) - PI / 2;
        x.save(); x.translate(hemPt[0], hemPt[1]); x.rotate(ang);
        const cw = 0.6 + calf * 0.22;
        rrect(x, -cw / 2, -0.12, cw, 0.22, 0.09); ink(x, C(lt(out.pants, 0.08)), LW * 0.9, C(OWEN_COL.line));
        line(x, -cw / 2 + 0.07, 0.0, cw / 2 - 0.07, 0.0, FL, C(out.pantsSh));
        x.restore();
      }
    }
    if (o.bands !== false) {
      const legW = showShin ? 0.3 + calf * 0.08 : 0.52 + calf * 0.14;
      const bc = [L.ank[0] - ku[0] * 0.15, L.ank[1] - ku[1] * 0.15];
      drawBand(x, bc, L.a2, legW + 0.16, R, o.glow || 0, side);
    }
  };
  if (o.farLeg === 'L') { drawLeg(LL, -1, true); drawLeg(LR, 1, false); }
  else if (o.farLeg === 'R') { drawLeg(LR, 1, true); drawLeg(LL, -1, false); }
  else if (back) { drawLeg(LR, 1, false); drawLeg(LL, -1, false); }
  else { drawLeg(LL, -1, false); drawLeg(LR, 1, false); }
  // seat / crotch fill (hidden mostly under the tank hem)
  if (out.pants) {
    x.beginPath(); x.moveTo(-0.6 * bw, -0.4); x.lineTo(0.6 * bw, -0.4); x.lineTo(0.42 * bw, 0.28); x.lineTo(0, 0.4); x.lineTo(-0.42 * bw, 0.28); x.closePath();
    x.fillStyle = C(out.pants); x.fill();
    x.strokeStyle = C(OWEN_COL.line); x.lineWidth = LW * 0.6; x.beginPath(); x.moveTo(0, 0.12); x.quadraticCurveTo(0.01, 0.3, 0, 0.38); x.stroke();
  }

  // ---------- UPPER BODY (lean frame) ----------
  x.save();
  x.rotate(P.lean + breath * 0.3);
  const shY = RIG.shY + breath;
  const shL = [(-RIG.shX + yaw * 0.1) * bw, shY], shR = [(RIG.shX + yaw * 0.1) * bw, shY];
  const armPts = (sh, ang) => {
    const a1 = ang[0], a2 = ang[0] + ang[1];
    const el = [sh[0] + Math.sin(a1) * RIG.UA, sh[1] + Math.cos(a1) * RIG.UA];
    const wr = [el[0] + Math.sin(a2) * RIG.FA, el[1] + Math.cos(a2) * RIG.FA];
    return { sh, el, wr, a1, a2 };
  };
  const AL = armPts(shL, P.armL), AR = armPts(shR, P.armR);
  const doArm = (A, side, hand, far) => { if (hand === 'pocket') drawPocketArm(x, A, side, R); else drawArm(x, A, side, hand, far, R); };
  const behind = o.armsBehind || P.behind;
  if (o.farArm === 'L') doArm(AL, -1, P.handL, true);
  if (o.farArm === 'R') doArm(AR, 1, P.handR, true);
  if (behind) { if (o.farArm !== 'L') doArm(AL, -1, P.handL, false); if (o.farArm !== 'R') doArm(AR, 1, P.handR, false); }
  const nx = yaw * 0.08;
  drawBust(x, R, nx, breath);
  drawTop(x, R, nx, breath);
  if (!behind) { if (o.farArm !== 'L') doArm(AL, -1, P.handL, false); if (o.farArm !== 'R') doArm(AR, 1, P.handR, false); }
  // head
  x.save();
  x.translate((o.headX || 0) + nx * 0.6, RIG.headY + breath * 0.5 + (o.headY || 0));
  x.rotate(o.tilt || 0);
  drawOwenHead(x, { yaw, pitch: o.pitch || 0, expr: o.expr || 'neutral', exprOver: o.exprOver, back, LW, FL, C, t, light: la, shade: R.shade,
    hard: o.hard || 0, rim: o.rim || 0, blink: o.blink !== false, sweat: o.sweat, hairSway: o.hairSway != null ? o.hairSway : 1, cap: out.cap, seed: o.seed || 0 });
  x.restore();
  x.restore(); // lean
  x.restore();
}

// filled + inked limb with a cel shadow on the side away from the light
function _limb(x, pts, ws, fill, R, side) {
  const { C, LW, lv } = R;
  capsule(x, pts, ws); ink(x, fill, LW * 0.92, C(OWEN_COL.line));
  x.save(); capsule(x, pts, ws); x.clip();
  capsule(x, pts.map(p => [p[0] - lv[0] * 0.3, p[1] - lv[1] * 0.12]), ws); x.fillStyle = C(rgba(OWEN_COL.skinSh, 0.95)); x.fill();
  x.restore();
}

// neck + traps + chest skin (under the top)
function drawBust(x, R, nx, breath) {
  const { C, LW, FL, bw, back, lv } = R;
  const path = () => {
    x.beginPath();
    x.moveTo(-0.29 + nx, -2.8);
    x.lineTo(-0.34 + nx, -2.25);
    x.quadraticCurveTo(-0.4 + nx * 0.5, -2.1, -0.86 * bw, -2.06);
    x.quadraticCurveTo(-1.06 * bw, -2.01, -1.04 * bw, -1.74);
    x.lineTo(-0.8 * bw, -0.7);
    x.lineTo(0.8 * bw, -0.7);
    x.lineTo(1.04 * bw, -1.74);
    x.quadraticCurveTo(1.06 * bw, -2.01, 0.86 * bw, -2.06);
    x.quadraticCurveTo(0.4 + nx * 0.5, -2.1, 0.34 + nx, -2.25);
    x.lineTo(0.29 + nx, -2.8);
    x.closePath();
  };
  path(); ink(x, C(OWEN_COL.skin), LW * 0.92, C(OWEN_COL.line));
  x.save(); path(); x.clip();
  // head shadow on the neck + shadow side of neck/traps
  x.fillStyle = C(OWEN_COL.skinSh);
  ell(x, nx, -2.4, 0.44, 0.15); x.fill();
  x.beginPath(); x.moveTo(nx - lv[0] * 0.33, -2.5); x.lineTo(nx - lv[0] * 0.1, -2.5); x.quadraticCurveTo(nx - lv[0] * 0.13, -2.3, nx - lv[0] * 0.22, -2.17); x.lineTo(-lv[0] * 1.1, -2.02); x.lineTo(-lv[0] * 1.1, -2.5); x.closePath(); x.globalAlpha = 0.8; x.fill(); x.globalAlpha = 1;
  x.restore();
  x.strokeStyle = C(OWEN_COL.skinLn); x.lineWidth = FL;
  if (!back) {
    // neck tendons (V), sternum notch, collarbones
    _curve(x, [nx - 0.2, -2.32], [nx - 0.15, -2.2], [nx * 0.5 - 0.07, -2.12]);
    _curve(x, [nx + 0.2, -2.32], [nx + 0.15, -2.2], [nx * 0.5 + 0.07, -2.12]);
    _curve(x, [-0.08 * bw, -2.03], [-0.25 * bw, -1.99], [-0.44 * bw, -2.06]);
    _curve(x, [0.08 * bw, -2.03], [0.25 * bw, -1.99], [0.44 * bw, -2.06]);
    // pec hint above the neckline
    _curve(x, [-0.3 * bw, -1.9], [-0.15 * bw, -1.86], [-0.05 * bw, -1.88]);
    _curve(x, [0.3 * bw, -1.9], [0.15 * bw, -1.86], [0.05 * bw, -1.88]);
  } else {
    _curve(x, [nx, -2.4], [nx, -2.25], [nx, -2.08]); // spine
    _curve(x, [-0.5 * bw, -2.02], [-0.35 * bw, -1.82], [-0.42 * bw, -1.62]); // shoulder blades
    _curve(x, [0.5 * bw, -2.02], [0.35 * bw, -1.82], [0.42 * bw, -1.62]);
  }
  // trap lines

}

function drawTop(x, R, nx, breath) {
  const { C, LW, FL, bw, back, out, lv, t } = R;
  const top = out.top;
  const lw = LW * 0.92, lc = C(OWEN_COL.line);
  const col = C(out.topCol), shc = C(out.topSh);
  const longT = top === 'gown' || top === 'gown2' || top === 'rain';
  const hem = longT ? 1.35 : (top === 'hoodie' ? 0.14 : 0.06);
  const path = () => {
    x.beginPath();
    if (top === 'tank') {
      const dip = back ? -2.04 : -1.78;
      x.moveTo(-0.64 * bw, -2.12); x.lineTo(-0.45 * bw, -2.18);
      x.bezierCurveTo(-0.39 * bw + nx, dip, 0.39 * bw + nx, dip, 0.45 * bw, -2.18);
      x.lineTo(0.64 * bw, -2.12);
      x.bezierCurveTo(0.61 * bw, -1.66, 0.7 * bw, -1.36, 0.87 * bw, -1.22);
      x.bezierCurveTo(0.87 * bw, -0.72, 0.85 * bw, -0.3, 0.83 * bw, hem);
      x.quadraticCurveTo(0, hem + 0.1, -0.83 * bw, hem);
      x.bezierCurveTo(-0.85 * bw, -0.3, -0.87 * bw, -0.7, -0.87 * bw, -1.22);
      x.bezierCurveTo(-0.7 * bw, -1.36, -0.61 * bw, -1.66, -0.64 * bw, -2.12);
    } else {
      const nk = top === 'hoodie' ? -2.02 : top === 'jacket' ? -1.78 : -2.08;
      x.moveTo(-0.35 + nx, -2.28);
      x.bezierCurveTo(-0.2 + nx, nk, 0.2 + nx, nk, 0.35 + nx, -2.28);
      x.quadraticCurveTo(0.4, -2.12, 0.9 * bw, -2.07);
      x.quadraticCurveTo(1.08 * bw, -2.02, 1.06 * bw, -1.66);
      x.bezierCurveTo(0.95 * bw, -1.0, (0.9 + (longT ? 0.15 : 0)) * bw, -0.3, (0.88 + (longT ? 0.22 : 0)) * bw, hem);
      x.quadraticCurveTo(0, hem + 0.12, -(0.88 + (longT ? 0.22 : 0)) * bw, hem);
      x.bezierCurveTo(-(0.9 + (longT ? 0.15 : 0)) * bw, -0.3, -0.95 * bw, -1.0, -1.06 * bw, -1.6);
      x.quadraticCurveTo(-1.08 * bw, -2.02, -0.9 * bw, -2.07);
      x.quadraticCurveTo(-0.4, -2.12, -0.35 + nx, -2.28);
    }
    x.closePath();
  };
  path(); ink(x, col, lw, lc);
  x.save(); path(); x.clip();
  // cel shadow: side away from light + under-chest fold + hem folds
  x.fillStyle = shc;
  const sx = -Math.sign(lv[0] || -1);
  x.beginPath(); x.moveTo(sx * 1.3, -2.3); x.lineTo(sx * 0.5, -2.3); x.bezierCurveTo(sx * 0.42, -1.6, sx * 0.62, -0.9, sx * 0.48, hem + 0.2); x.lineTo(sx * 1.3, hem + 0.3); x.closePath(); x.globalAlpha = 0.9; x.fill();
  x.beginPath(); x.moveTo(-0.85, -1.3); x.quadraticCurveTo(-0.2, -1.12, 0.6, -1.32); x.quadraticCurveTo(-0.1, -1.2, -0.85, -1.18); x.closePath(); x.globalAlpha = 0.55; x.fill();
  x.beginPath(); x.moveTo(-0.8, hem - 0.42); x.quadraticCurveTo(-0.25, hem - 0.56, 0.35, hem - 0.36); x.quadraticCurveTo(-0.2, hem - 0.46, -0.8, hem - 0.32); x.closePath(); x.globalAlpha = 0.6; x.fill();
  x.globalAlpha = 1;
  // lit-side highlight
  x.fillStyle = rgrad(x, -sx * 0.25, -1.35, 0, 0.6, [[0, C(rgba(lt(out.topCol, 0.12), 0.5))], [1, C(rgba(lt(out.topCol, 0.12), 0))]]); x.fillRect(-1.2, -2.3, 2.4, 2.6);
  // fold lines
  x.strokeStyle = C(dk(out.topSh, 0.3)); x.lineWidth = FL * 1.1;
  _curve(x, [-0.82 * bw, -0.55], [-0.6 * bw, -0.5], [-0.42 * bw, -0.62]);
  _curve(x, [0.83 * bw, -0.3], [0.62 * bw, -0.22], [0.45 * bw, -0.34]);
  _curve(x, [-0.2, hem - 0.05], [-0.1, hem - 0.25], [0.05, hem - 0.32]);
  if (out.wet) { x.fillStyle = 'rgba(255,255,255,0.13)'; for (let k = 0; k < 6; k++) x.fillRect(-0.7 + k * 0.27, -1.6 + (k % 2) * 0.35, 0.045, 0.6); }
  if (top === 'hoodie') { x.fillStyle = shc; rrect(x, -0.48, -0.78, 0.96, 0.5, 0.14); x.fill(); x.strokeStyle = C(dk(out.topSh, 0.3)); x.lineWidth = FL * 1.2; x.stroke(); }
  if (top === 'rain') { x.strokeStyle = C(dk(out.topSh, 0.25)); x.lineWidth = FL * 1.3; x.beginPath(); x.moveTo(nx, -2.05); x.lineTo(nx, hem); x.stroke(); for (let k = 0; k < 4; k++) { circle(x, nx + 0.11, -1.7 + k * 0.6, 0.045); x.fillStyle = C('#3a2a10'); x.fill(); } }
  if (top === 'jacket') { x.fillStyle = C(out.under); x.beginPath(); x.moveTo(-0.3 + nx, -2.1); x.lineTo(0.3 + nx, -2.1); x.lineTo(0.2, hem); x.lineTo(-0.2, hem); x.closePath(); x.fill(); x.strokeStyle = C(dk(out.topCol, 0.45)); x.lineWidth = FL * 1.4; x.beginPath(); x.moveTo(-0.3 + nx, -2.1); x.lineTo(-0.2, hem); x.moveTo(0.3 + nx, -2.1); x.lineTo(0.2, hem); x.stroke(); }
  x.restore();
  // trims
  if (top === 'tank') {
    x.strokeStyle = C(dk(out.topCol, 0.38)); x.lineWidth = FL * 1.1;
    const dip = back ? -1.98 : -1.72;
    x.beginPath(); x.moveTo(-0.42 * bw, -2.12); x.bezierCurveTo(-0.36 * bw + nx, dip, 0.36 * bw + nx, dip, 0.42 * bw, -2.12); x.stroke();
    x.beginPath(); x.moveTo(0.69 * bw, -2.07); x.bezierCurveTo(0.67 * bw, -1.66, 0.75 * bw, -1.4, 0.85 * bw, -1.28); x.stroke();
    x.beginPath(); x.moveTo(-0.69 * bw, -2.07); x.bezierCurveTo(-0.67 * bw, -1.66, -0.75 * bw, -1.4, -0.85 * bw, -1.28); x.stroke();
  }
  if (top === 'hoodie' && !back) { x.beginPath(); x.moveTo(-0.4 + nx, -2.2); x.quadraticCurveTo(nx, -1.8, 0.4 + nx, -2.2); x.lineWidth = 0.16; x.strokeStyle = lc; x.stroke(); x.lineWidth = 0.09; x.strokeStyle = shc; x.stroke(); line(x, -0.1 + nx, -1.95, -0.12 + nx, -1.5, FL * 1.6, C('#e8e6ee')); line(x, 0.1 + nx, -1.95, 0.12 + nx, -1.5, FL * 1.6, C('#e8e6ee')); }
}

function drawArm(x, A, side, hand, far, R) {
  const { C, LW, FL, lv, arm, out } = R;
  const m = 0.92 + arm * 0.18;
  const sh = A.sh, el = A.el, wr = A.wr;
  const pts = [sh, _lp(sh, el, 0.3), _lp(sh, el, 0.66), el, _lp(el, wr, 0.28), _lp(el, wr, 0.72), wr];
  const ws = [0.48 * m, 0.47 * m, 0.42 * m, 0.31 * m, 0.37 * m, 0.29 * m, 0.25];
  const sleeve = out.top === 'hoodie' || out.top === 'jacket' || out.top === 'rain' || out.top === 'gown2' || out.top === 'tee';
  const shade = far ? 0.16 : 0;
  if (sleeve) {
    const full = out.top !== 'tee';
    const sp = full ? pts.slice(0, 6) : pts.slice(0, 3), sw = (full ? ws.slice(0, 6) : ws.slice(0, 3)).map(w => w + 0.1);
    if (!full) { // bare forearm under a tee sleeve
      _limb(x, pts.slice(2), ws.slice(2), C(mix(OWEN_COL.skin, OWEN_COL.skinSh, shade)), R, side);
    } else {
      _limb(x, pts.slice(4), ws.slice(4), C(mix(OWEN_COL.skin, OWEN_COL.skinSh, shade)), R, side);
    }
    capsule(x, sp, sw); ink(x, C(mix(out.topCol, out.topSh, shade)), LW * 0.92, C(OWEN_COL.line));
    x.save(); capsule(x, sp, sw); x.clip(); capsule(x, sp.map(p => [p[0] - lv[0] * 0.3, p[1] - lv[1] * 0.1]), sw); x.fillStyle = C(rgba(out.topSh, 0.92)); x.fill(); x.restore();
  } else {
    _limb(x, pts, ws, C(mix(OWEN_COL.skin, OWEN_COL.skinSh, shade)), R, side);
    // muscle definition (deltoid split, bicep edge, forearm lines, elbow)
    const os = -side; // outer side offset sign (for a downward arm)
    x.strokeStyle = C(OWEN_COL.skinLn); x.lineWidth = FL;
    _curve(x, _along(sh, el, 0.44, os * 0.25), _along(sh, el, 0.38, os * 0.04), _along(sh, el, 0.18, -os * 0.09));
    _curve(x, _along(sh, el, 0.48, -os * 0.17), _along(sh, el, 0.68, -os * 0.2), _along(sh, el, 0.86, -os * 0.12));
    if (arm > 0.35) _curve(x, _along(sh, el, 0.55, os * 0.2), _along(sh, el, 0.72, os * 0.14), _along(sh, el, 0.82, os * 0.16));
    _curve(x, _along(el, wr, 0.05, os * 0.15), _along(el, wr, 0.3, os * 0.1), _along(el, wr, 0.6, os * 0.03));
    _curve(x, _along(el, wr, 0.12, -os * 0.12), _along(el, wr, 0.26, -os * 0.16), _along(el, wr, 0.42, -os * 0.14));
    _curve(x, _along(sh, el, 0.98, os * 0.13), _along(sh, el, 1.02, os * 0.07), _along(sh, el, 1.0, os * 0.01));
  }
  drawHand(x, wr, A.a2, hand, side, R, far);
}

function drawPocketArm(x, A, side, R) {
  const { C } = R;
  const pocket = [side * 0.6 * R.bw, 0.16];
  const el = [side * 1.18 * R.bw, -0.78];
  const pts = [A.sh, _lp(A.sh, el, 0.3), _lp(A.sh, el, 0.66), el, _lp(el, pocket, 0.35), _lp(el, pocket, 0.75), pocket];
  _limb(x, pts, [0.52, 0.5, 0.44, 0.33, 0.37, 0.3, 0.27], C(OWEN_COL.skin), R, side);
  x.strokeStyle = C(OWEN_COL.line); x.lineWidth = R.LW * 0.8; x.beginPath(); x.moveTo(pocket[0] - 0.2, pocket[1] + 0.02); x.lineTo(pocket[0] + 0.2, pocket[1] - 0.02); x.stroke();
}

// articulated hand. local frame: +y from wrist toward fingertips; thumb on -side.
function drawHand(x, wr, a, type, side, R, far) {
  const { C, LW, FL } = R;
  const col = C(far ? OWEN_COL.skinSh : OWEN_COL.skin), sc = C(OWEN_COL.skinSh);
  const lw = LW * 0.85, lc = C(OWEN_COL.line);
  const th = -side;
  x.save(); x.translate(wr[0], wr[1]); x.rotate(-a);
  const finger = (bx, by, ang, l1, l2, curl, w) => {
    const a2 = ang + curl;
    const p1 = [bx + Math.sin(ang) * l1, by + Math.cos(ang) * l1];
    const p2 = [p1[0] + Math.sin(a2) * l2, p1[1] + Math.cos(a2) * l2];
    capsule(x, [[bx, by], _lp([bx, by], p1, 0.5), p1, p2], [w, w * 0.98, w * 0.92, w * 0.8]); ink(x, col, lw, lc);
    x.strokeStyle = C(OWEN_COL.skinLn); x.lineWidth = FL * 0.85;
    const n = [Math.cos(ang) * w * 0.28, -Math.sin(ang) * w * 0.28];
    x.beginPath(); x.moveTo(p1[0] - n[0], p1[1] - n[1]); x.lineTo(p1[0] + n[0], p1[1] + n[1]); x.stroke();
  };
  const palm = () => {
    x.beginPath(); x.moveTo(-0.125, -0.03); x.lineTo(0.125, -0.03);
    x.quadraticCurveTo(0.205, 0.13, 0.19, 0.31); x.quadraticCurveTo(0, 0.37, -0.19, 0.31);
    x.quadraticCurveTo(-0.205, 0.13, -0.125, -0.03); x.closePath(); ink(x, col, lw, lc);
  };
  const fingers = (angs, curl, lens) => {
    const bxs = [0.13, 0.045, -0.045, -0.13], L = lens || [[0.19, 0.17], [0.21, 0.18], [0.2, 0.17], [0.16, 0.14]], W = [0.105, 0.108, 0.1, 0.09];
    for (let i = 3; i >= 0; i--) finger(th * bxs[i], 0.26 + (i === 0 || i === 3 ? 0.01 : 0.03), th * angs[i], L[i][0], L[i][1], th * curl, W[i]);
  };
  const thumb = (ang, curl) => finger(th * 0.16, 0.05, th * ang, 0.16, 0.14, -th * curl, 0.115);
  if (type === 'fist' || type === 'grip') {
    rrect(x, -0.21, -0.02, 0.42, 0.4, 0.15); ink(x, col, lw, lc);
    x.save(); rrect(x, -0.21, -0.02, 0.42, 0.4, 0.15); x.clip(); x.fillStyle = sc; x.fillRect(-0.3 * th - 0.1, -0.1, 0.2, 0.6); x.restore();
    x.strokeStyle = C(OWEN_COL.skinLn); x.lineWidth = FL;
    for (let k = 1; k < 4; k++) { const fx = -0.19 + k * 0.095; x.beginPath(); x.moveTo(fx, 0.2); x.lineTo(fx, 0.33); x.stroke(); }
    x.beginPath(); x.moveTo(-0.17, 0.2); x.quadraticCurveTo(0, 0.15, 0.17, 0.2); x.stroke();
    capsule(x, [[th * 0.17, 0.04], [th * 0.12, 0.16], [th * 0.0, 0.2]], [0.12, 0.11, 0.1]); ink(x, col, lw * 0.9, lc);
  } else if (type === 'point') {
    rrect(x, -0.18, -0.02, 0.36, 0.33, 0.13); ink(x, col, lw, lc);
    x.strokeStyle = C(OWEN_COL.skinLn); x.lineWidth = FL; for (let k = 1; k < 3; k++) { const fx = -th * 0.18 + th * k * 0.09; x.beginPath(); x.moveTo(fx, 0.2); x.lineTo(fx, 0.31); x.stroke(); }
    finger(th * 0.11, 0.24, 0, 0.2, 0.17, 0, 0.1);
    capsule(x, [[th * 0.17, 0.04], [th * 0.13, 0.15], [th * 0.02, 0.19]], [0.12, 0.11, 0.1]); ink(x, col, lw * 0.9, lc);
  } else if (type === 'open') {
    fingers([0.3, 0.1, -0.1, -0.3], -0.05); palm(); thumb(1.05, 0.2);
  } else if (type === 'flat') {
    fingers([0.05, 0.015, -0.02, -0.06], 0); palm(); thumb(0.42, 0.15);
  } else { // relax — fingers gently spread and curled, like the reference mascot's hanging hands
    fingers([0.12, 0.035, -0.06, -0.16], 0.14); palm(); thumb(0.45, 0.3);
  }
  x.restore();
}

function drawShoe(x, ank, view, side, R, far, dir) {
  const { C, LW, FL } = R;
  const lw = LW * 0.9, lc = C(OWEN_COL.line);
  const col = C(far ? OWEN_COL.shoeSh : OWEN_COL.shoe), sole = C(far ? OWEN_COL.soleSh : OWEN_COL.sole);
  x.save(); x.translate(ank[0], ank[1]);
  if (view === 'side') {
    const d = dir;
    x.beginPath(); x.moveTo(-0.2 * d, -0.07); x.quadraticCurveTo(-0.29 * d, 0.04, -0.25 * d, 0.15); x.lineTo(0.52 * d, 0.15);
    x.quadraticCurveTo(0.64 * d, 0.13, 0.6 * d, 0.05); x.quadraticCurveTo(0.44 * d, -0.03, 0.17 * d, -0.08); x.closePath(); ink(x, col, lw, lc);
    x.beginPath(); x.moveTo(-0.27 * d, 0.12); x.lineTo(0.62 * d, 0.12); x.quadraticCurveTo(0.66 * d, 0.2, 0.58 * d, 0.21); x.lineTo(-0.24 * d, 0.21); x.quadraticCurveTo(-0.3 * d, 0.18, -0.27 * d, 0.12); x.closePath(); ink(x, sole, lw, lc);
    x.strokeStyle = C(OWEN_COL.shoeHi); x.lineWidth = FL * 1.2;
    for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo((0.12 + k * 0.08) * d, -0.06 + k * 0.025); x.lineTo((0.17 + k * 0.08) * d, -0.01 + k * 0.025); x.stroke(); }
  } else if (view === 'back') {
    x.beginPath(); x.moveTo(-0.2, -0.06); x.quadraticCurveTo(-0.27, 0.05, -0.24, 0.15); x.lineTo(0.24, 0.15); x.quadraticCurveTo(0.27, 0.05, 0.2, -0.06); x.closePath(); ink(x, col, lw, lc);
    rrect(x, -0.26, 0.11, 0.52, 0.1, 0.04); ink(x, sole, lw, lc);
    line(x, -0.08, 0.0, 0.08, 0.0, FL * 1.2, C(OWEN_COL.shoeHi));
  } else if (view === 'sole') { // foreshortened (kneeling / leg toward camera)
    rrect(x, -0.22, -0.04, 0.44, 0.24, 0.1); ink(x, sole, lw, lc);
  } else {
    const o = side * 0.04;
    x.beginPath(); x.moveTo(-0.22 + o, -0.06);
    x.bezierCurveTo(-0.32 + o, -0.01, -0.37 + o, 0.09, -0.34 + o, 0.16); x.lineTo(0.34 + o, 0.16);
    x.bezierCurveTo(0.37 + o, 0.09, 0.32 + o, -0.01, 0.22 + o, -0.06); x.closePath(); ink(x, col, lw, lc);
    // toe-cap sheen + laces
    x.fillStyle = C(rgba(OWEN_COL.shoeHi, 0.75)); ell(x, o + R.lv[0] * 0.1, 0.085, 0.15, 0.045); x.fill();
    x.strokeStyle = C('#d9d6e0'); x.lineWidth = FL * 1.1;
    x.beginPath(); x.moveTo(o - 0.08, -0.04); x.lineTo(o + 0.08, 0.0); x.moveTo(o + 0.08, -0.04); x.lineTo(o - 0.08, 0.0); x.stroke();
    x.beginPath(); x.moveTo(-0.37 + o, 0.12); x.lineTo(0.37 + o, 0.12); x.quadraticCurveTo(0.4 + o, 0.21, 0.34 + o, 0.22); x.lineTo(-0.34 + o, 0.22); x.quadraticCurveTo(-0.4 + o, 0.21, -0.37 + o, 0.12); x.closePath(); ink(x, sole, lw, lc);
  }
  x.restore();
}

function drawFoot(x, ank, view, side, R, far, dir) {
  const { C, LW, FL } = R;
  const lw = LW * 0.9, lc = C(OWEN_COL.line);
  const col = C(far ? OWEN_COL.skinSh : OWEN_COL.skin);
  x.save(); x.translate(ank[0], ank[1]);
  if (view === 'side') {
    const d = dir;
    x.beginPath(); x.moveTo(-0.14 * d, -0.08); x.quadraticCurveTo(-0.24 * d, 0.18, -0.12 * d, 0.2); x.lineTo(0.48 * d, 0.2);
    x.quadraticCurveTo(0.6 * d, 0.19, 0.56 * d, 0.1); x.quadraticCurveTo(0.34 * d, 0.0, 0.13 * d, -0.06); x.closePath(); ink(x, col, lw, lc);
    x.strokeStyle = C(OWEN_COL.skinLn); x.lineWidth = FL; for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo((0.4 + k * 0.05) * d, 0.2); x.lineTo((0.38 + k * 0.05) * d, 0.13); x.stroke(); }
  } else if (view === 'back' || view === 'sole') {
    rrect(x, -0.2, -0.05, 0.4, 0.26, 0.12); ink(x, col, lw, lc);
  } else {
    const o = side * 0.04;
    x.beginPath(); x.moveTo(-0.18 + o, -0.05); x.quadraticCurveTo(-0.3 + o, 0.05, -0.3 + o, 0.12);
    const toes = side > 0 ? [0.095, 0.07, 0.065, 0.06, 0.05] : [0.05, 0.06, 0.065, 0.07, 0.095];
    let tx = -0.3 + o; for (const r of toes) { x.arc(tx + r, 0.14, r, PI, 0, true); tx += 2 * r - 0.01; }
    x.quadraticCurveTo(0.3 + o, 0.05, 0.18 + o, -0.05); x.closePath(); ink(x, col, lw, lc);
  }
  x.restore();
}

// iron ankle band (1,000 lb). bc = band centre, a2 = shin angle, w = band width
function drawBand(x, bc, a2, w, R, glow, side) {
  const { C, LW, FL, lv, t } = R;
  x.save(); x.translate(bc[0], bc[1]); x.rotate(-a2);
  const h = 0.3, ww = w;
  rrect(x, -ww / 2, -h / 2, ww, h, 0.07);
  const g = x.createLinearGradient(-ww / 2, 0, ww / 2, 0);
  const hiX = clamp(0.5 + lv[0] * 0.3, 0.1, 0.9);
  g.addColorStop(0, C(OWEN_COL.bandSh)); g.addColorStop(hiX, C(OWEN_COL.bandHi)); g.addColorStop(1, C(OWEN_COL.bandSh));
  x.fillStyle = g; x.fill(); x.lineWidth = LW; x.strokeStyle = C(OWEN_COL.line); x.stroke();
  x.save(); rrect(x, -ww / 2, -h / 2, ww, h, 0.07); x.clip();
  x.fillStyle = C(rgba('#000000', 0.35)); x.fillRect(-ww / 2, h * 0.16, ww, h * 0.4);
  x.fillStyle = C(rgba('#ffffff', 0.12)); x.fillRect(-ww / 2, -h / 2, ww, h * 0.2);
  x.restore();
  line(x, -ww / 2 + 0.04, 0.0, ww / 2 - 0.04, 0.0, 0.032, C(OWEN_COL.bandTrim));
  if (glow > 0) {
    x.globalCompositeOperation = 'lighter';
    const gg = glow * (0.75 + 0.25 * Math.sin(t * 6));
    line(x, -ww / 2 + 0.04, 0.0, ww / 2 - 0.04, 0.0, 0.05, rgba('#ffb04a', gg));
    x.fillStyle = rgrad(x, 0, 0, 0, 0.75, [[0, rgba('#ff9a3a', 0.45 * gg)], [1, 'rgba(0,0,0,0)']]); x.fillRect(-0.8, -0.8, 1.6, 1.6);
    x.globalCompositeOperation = 'source-over';
  }
  for (const rx of [-ww / 2 + 0.08, ww / 2 - 0.08]) { circle(x, rx, -0.075, 0.026); x.fillStyle = C('#9a9ca4'); x.fill(); }
  x.restore();
}

// ---------- HEAD ----------
function drawOwenHead(x, h) {
  const { C, t } = h;
  const LW = h.LW || h.lw || 0.045, FL = h.FL || LW * 0.4;
  h.LW = LW; h.FL = FL;
  // Owen's three spiky strands (replace the reference mascot's single curl)
  const sw = (h.hairSway != null ? h.hairSway : 1) * 0.07;
  const s1 = fbm1(t * 0.9, 3) * sw, s2 = fbm1(t * 0.9, 7) * sw, s3 = fbm1(t * 0.9, 11) * sw;
  x.save(); x.lineCap = 'round'; x.strokeStyle = C(OWEN_COL.line); x.lineWidth = Math.max(LW * 1.05, 0.05);
  const bx = h.back ? 0 : (h.yaw || 0) * 0.06;
  x.beginPath(); x.moveTo(bx - 0.12, -0.9); x.bezierCurveTo(bx - 0.17, -1.38, bx - 0.4 + s1, -1.5, bx - 0.5 + s1, -1.26); x.stroke();
  x.beginPath(); x.moveTo(bx - 0.02, -0.92); x.bezierCurveTo(bx - 0.05, -1.48, bx + 0.03 + s2, -1.66, bx + 0.2 + s2, -1.58); x.stroke();
  x.beginPath(); x.moveTo(bx + 0.08, -0.9); x.bezierCurveTo(bx + 0.18, -1.36, bx + 0.42 + s3, -1.46, bx + 0.58 + s3, -1.3); x.stroke();
  x.restore();
  if (h.cap) { x.save(); x.translate(0, -0.85); x.rotate(-0.08); x.beginPath(); x.moveTo(-1.05, -0.1); x.lineTo(0, -0.42); x.lineTo(1.05, -0.1); x.lineTo(0, 0.2); x.closePath(); ink(x, C('#24193d'), LW, C(OWEN_COL.line)); rrect(x, -0.55, 0.0, 1.1, 0.3, 0.06); ink(x, C('#24193d'), LW, C(OWEN_COL.line)); line(x, 0, -0.12, 0.75, 0.35, LW * 0.8, C('#e0b84a')); x.restore(); }
  // skull
  circle(x, 0, 0, 1); x.fillStyle = C(OWEN_COL.skin); x.fill();
  x.save(); circle(x, 0, 0, 1); x.clip();
  const la = h.light != null ? h.light : -1.0, lx = Math.cos(la), ly = Math.sin(la);
  const hard = h.hard || 0, shade = h.shade != null ? h.shade : 0.62;
  const shC = C(mix(OWEN_COL.skinSh, OWEN_COL.skinSh2, 0.3 + hard * 0.35));
  const off = 0.5 + hard * 0.05, cx = lx * off, cy = ly * off;
  const soft = lerp(0.13, 0.012, hard);
  const g = x.createRadialGradient(cx, cy, Math.max(0.01, 1.0 - soft), cx, cy, 1.0 + soft * 0.15);
  g.addColorStop(0, rgba(shC, 0)); g.addColorStop(1, rgba(shC, shade));
  x.fillStyle = g; x.fillRect(-1.1, -1.1, 2.2, 2.2);
  // ambient darkening toward the bottom + soft sheen on the lit side
  const g2 = x.createLinearGradient(0, 0.35, 0, 1.0); g2.addColorStop(0, rgba(C(OWEN_COL.skinSh2), 0)); g2.addColorStop(1, rgba(C(OWEN_COL.skinSh2), 0.32 * shade));
  x.fillStyle = g2; x.fillRect(-1.1, 0.3, 2.2, 0.8);
  x.fillStyle = rgrad(x, lx * 0.45, ly * 0.45, 0, 0.42, [[0, 'rgba(255,255,255,0.5)'], [1, 'rgba(255,255,255,0)']]); x.fillRect(-1.1, -1.1, 2.2, 2.2);
  if (h.rim) { x.lineWidth = 0.09; x.strokeStyle = rgba('#fff4e0', 0.8 * h.rim); x.beginPath(); x.arc(0, 0, 0.98, la - 0.9, la + 0.9); x.stroke(); }
  x.restore();
  circle(x, 0, 0, 1); x.lineWidth = LW * 1.05; x.strokeStyle = C(OWEN_COL.line); x.stroke();
  if (h.back) return;
  drawFace(x, h);
}

function drawFace(x, h) {
  const { C, t } = h;
  const LW = h.LW || h.lw || 0.045, FL = h.FL || LW * 0.4;
  const ex = Object.assign({}, OWEN_EXPR[h.expr] || OWEN_EXPR.neutral, h.exprOver || {});
  const yaw = h.yaw || 0, pitch = h.pitch || 0;
  const fx = yaw * 0.46, fy = pitch * 0.34;
  const sp = 0.33 * (1 - Math.abs(yaw) * 0.22);
  const es = ex.eyeS || 1;
  let blink = 1;
  if (h.blink && ['oval', 'wide', 'sparkle', 'half', 'tearful', 'lid'].includes(ex.eye)) { const bt = (t + (h.seed || 0) * 1.7) % 3.7; if (bt < 0.1) blink = 0.12; }
  const ink2 = C(OWEN_COL.line);
  const eyes = [-1, 1];
  x.save(); circle(x, 0, 0, 0.975); x.clip();
  x.translate(fx, fy);
  // gloom lines (dread)
  if (ex.gloom) { x.strokeStyle = C(rgba(OWEN_COL.skinSh2, 0.9)); x.lineWidth = FL * 1.3; for (let k = 0; k < 5; k++) { const gx = -0.24 + k * 0.12; x.beginPath(); x.moveTo(gx, -0.9 + (k % 2) * 0.04); x.lineTo(gx, -0.62 + (k % 2) * 0.05); x.stroke(); } }
  const eyeX = s => s * sp * (1 - Math.max(0, s * yaw) * 0.18);
  const eyeSq = s => 1 - Math.max(0, s * yaw) * 0.42;
  // brows: thin strokes, angled by mood
  for (const s of eyes) {
    const sq = eyeSq(s);
    x.save(); x.translate(eyeX(s) * 1.02, ex.browY + (ex.eye === 'wide' ? -0.04 : 0)); x.rotate(-s * ex.brow * 0.72); x.scale(sq, 1);
    x.beginPath(); x.moveTo(-0.18, 0.01); x.quadraticCurveTo(0, -0.025, 0.18, 0.01);
    x.lineWidth = 0.06 * (ex.brow > 0.3 ? 1.15 : 1); x.strokeStyle = ink2; x.lineCap = 'round'; x.stroke();
    x.restore();
  }
  // eyes
  for (const s of eyes) {
    const sq = eyeSq(s);
    x.save(); x.translate(eyeX(s), -0.02); x.scale(sq, 1);
    const hi = (r, ox, oy) => { circle(x, ox, oy, r); x.fillStyle = '#ffffff'; x.fill(); };
    switch (ex.eye) {
      case 'oval': case 'tearful': {
        ell(x, 0, 0, 0.085 * es, 0.132 * es * blink); x.fillStyle = ink2; x.fill();
        if (blink > 0.5) hi(0.033 * es, 0.03 * es, -0.052 * es);
        if (ex.eye === 'tearful' && blink > 0.5) { x.save(); ell(x, 0, 0, 0.085, 0.132); x.clip(); ell(x, 0, 0.1, 0.09, 0.05); x.fillStyle = 'rgba(150,200,255,0.75)'; x.fill(); x.restore(); }
        break; }
      case 'lid': { // determined: oval cut by a slanted lid (inner corner low)
        x.save(); x.beginPath(); x.moveTo(-0.2, -0.2); x.lineTo(0.2, -0.2); x.lineTo(0.2, -0.06 + s * 0.045); x.lineTo(-0.2, -0.06 - s * 0.045); x.closePath();
        x.rect(-0.3, -0.3, 0.6, 0.6); x.clip('evenodd');
        ell(x, 0, 0.01, 0.088, 0.132 * blink); x.fillStyle = ink2; x.fill(); x.restore();
        if (blink > 0.5) hi(0.03, 0.028, -0.005);
        x.beginPath(); x.moveTo(-0.12, -0.06 - s * 0.055); x.lineTo(0.12, -0.06 + s * 0.055); x.lineWidth = 0.045; x.strokeStyle = ink2; x.stroke();
        break; }
      case 'wide': { // white eye with small pupil
        ell(x, 0, 0, 0.13, 0.15 * blink); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = LW * 0.8; x.strokeStyle = ink2; x.stroke();
        if (blink > 0.5) { circle(x, s * -0.01 + yaw * 0.03, 0.01, 0.05); x.fillStyle = ink2; x.fill(); hi(0.014, 0.012 + yaw * 0.03, -0.01); }
        break; }
      case 'sparkle': {
        ell(x, 0, 0, 0.1 * es, 0.15 * es * blink); x.fillStyle = ink2; x.fill();
        if (blink > 0.5) { hi(0.045, 0.03, -0.055); hi(0.02, -0.03, 0.05); hi(0.01, 0.04, 0.06); }
        break; }
      case 'half': { // heavy-lidded (unimpressed / tired)
        x.save(); ell(x, 0, 0.0, 0.088, 0.13); x.clip(); x.fillStyle = ink2; x.fillRect(-0.2, -0.015, 0.4, 0.3); hi(0.022, 0.022, 0.03); x.restore();
        x.beginPath(); x.moveTo(-0.12, -0.02); x.quadraticCurveTo(0, -0.05, 0.12, -0.02); x.lineWidth = 0.042; x.strokeStyle = ink2; x.stroke();
        break; }
      case 'x': { x.lineWidth = 0.05; x.strokeStyle = ink2; x.lineJoin = 'round'; x.beginPath(); x.moveTo(-s * 0.1, -0.085); x.lineTo(s * 0.08, 0); x.lineTo(-s * 0.1, 0.085); x.stroke(); break; }
      case 'squint': { x.lineWidth = 0.045; x.strokeStyle = ink2; x.beginPath(); x.moveTo(-0.11, 0.0 - s * 0.025); x.lineTo(0.11, 0.0 + s * 0.025); x.stroke(); break; }
      case 'arc': { x.lineWidth = 0.045; x.strokeStyle = ink2; x.beginPath(); x.arc(0, 0.06, 0.1, PI * 1.12, PI * 1.88); x.stroke(); break; }
      case 'closed': { x.lineWidth = 0.04; x.strokeStyle = ink2; x.beginPath(); x.arc(0, -0.05, 0.1, PI * 0.15, PI * 0.85); x.stroke(); break; }
    }
    x.restore();
  }
  // blush (soft)
  if (ex.blush) for (const s of eyes) {
    x.save(); x.translate(eyeX(s) + s * 0.07, 0.15); x.scale(1, 0.5);
    x.fillStyle = rgrad(x, 0, 0, 0, 0.13, [[0, rgba(OWEN_COL.blush, 0.7 * ex.blush)], [0.6, rgba(OWEN_COL.blush, 0.45 * ex.blush)], [1, rgba(OWEN_COL.blush, 0)]]);
    x.fillRect(-0.15, -0.15, 0.3, 0.3); x.restore();
  }
  // mouth
  x.save(); x.translate(yaw * 0.04, 0.38); x.lineWidth = 0.036; x.strokeStyle = ink2; x.fillStyle = ink2; x.lineCap = 'round';
  switch (ex.mouth) {
    case 'flat': line(x, -0.1, 0, 0.1, 0, 0.036, ink2); break;
    case 'frown': x.beginPath(); x.moveTo(-0.07, 0.025); x.quadraticCurveTo(0, -0.025, 0.07, 0.025); x.stroke(); break;
    case 'smallsmile': x.beginPath(); x.moveTo(-0.07, -0.01); x.quadraticCurveTo(0, 0.04, 0.07, -0.01); x.stroke(); break;
    case 'smile': x.beginPath(); x.moveTo(-0.11, -0.02); x.quadraticCurveTo(0, 0.09, 0.11, -0.02); x.stroke(); break;
    case 'down': x.beginPath(); x.moveTo(-0.08, 0.035); x.quadraticCurveTo(0, -0.035, 0.08, 0.035); x.stroke(); break;
    case 'wavy': x.beginPath(); x.moveTo(-0.1, 0.01); x.quadraticCurveTo(-0.05, -0.035, 0, 0.01); x.quadraticCurveTo(0.05, 0.05, 0.1, 0.0); x.stroke(); break;
    case 'o': ell(x, 0, 0.02, 0.05, 0.065); x.fill(); break;
    case 'smallo': ell(x, 0, 0.01, 0.028, 0.034); x.fill(); break;
    case 'open': x.beginPath(); x.moveTo(-0.1, -0.02); x.quadraticCurveTo(0, 0.0, 0.1, -0.02); x.quadraticCurveTo(0.08, 0.15, 0, 0.15); x.quadraticCurveTo(-0.08, 0.15, -0.1, -0.02); x.closePath(); x.fill(); ell(x, 0, 0.11, 0.045, 0.022); x.fillStyle = '#e8788a'; x.fill(); break;
    case 'shout': x.beginPath(); x.moveTo(-0.11, -0.04); x.lineTo(0.11, -0.04); x.quadraticCurveTo(0.09, 0.17, 0, 0.17); x.quadraticCurveTo(-0.09, 0.17, -0.11, -0.04); x.closePath(); x.fill(); x.fillStyle = '#fff'; x.fillRect(-0.09, -0.03, 0.18, 0.035); break;
    case 'teeth': { // grid-teeth grimace
      rrect(x, -0.075, -0.06, 0.15, 0.12, 0.035); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = 0.026; x.stroke();
      x.lineWidth = 0.016; x.beginPath(); x.moveTo(-0.075, 0.0); x.lineTo(0.075, 0.0); x.moveTo(-0.025, -0.06); x.lineTo(-0.025, 0.06); x.moveTo(0.025, -0.06); x.lineTo(0.025, 0.06); x.stroke(); break; }
    case 'smirk': x.beginPath(); x.moveTo(-0.06, 0.01); x.quadraticCurveTo(0.02, 0.025, 0.08, -0.025); x.stroke(); break;
  }
  x.restore();
  x.restore(); // face clip
  // tears + sweat outside the clip
  if (ex.tear) { x.save(); x.translate(fx, fy); x.fillStyle = 'rgba(150,200,255,0.85)'; x.strokeStyle = ink2; x.lineWidth = FL; for (const s of eyes) { const ex0 = eyeX(s), L = 0.22 + ex.tear * 0.3 + Math.sin(t * 3 + s) * 0.03; x.beginPath(); x.moveTo(ex0 - 0.03, 0.08); x.quadraticCurveTo(ex0 - 0.06, 0.08 + L * 0.6, ex0 - 0.015, 0.08 + L); x.quadraticCurveTo(ex0 + 0.04, 0.08 + L * 0.6, ex0 + 0.02, 0.08); x.closePath(); x.fill(); x.stroke(); } x.restore(); }
  if (ex.sweat || h.sweat) { const k = (h.sweat != null ? h.sweat : 1); x.save(); x.translate(0.66, -0.52 + Math.sin(t * 2) * 0.02); x.scale(k, k); x.beginPath(); x.moveTo(0, -0.13); x.quadraticCurveTo(0.085, 0.02, 0, 0.075); x.quadraticCurveTo(-0.085, 0.02, 0, -0.13); x.closePath(); x.fillStyle = C(OWEN_COL.sweat); x.fill(); x.lineWidth = LW * 0.7; x.strokeStyle = ink2; x.stroke(); circle(x, -0.02, 0.01, 0.02); x.fillStyle = '#fff'; x.fill(); x.restore(); }
}
