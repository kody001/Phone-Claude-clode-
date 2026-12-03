// The channel mascot (Elon stickman). Head, hair, face and suit are the ORIGINAL pixels of
// the reference image; arms/hands/legs are the original black strokes re-traced point for
// point so they can bend without ever detaching or cutting the hands. With every pose value
// at 0 and the original mouth, the mascot renders exactly as in the reference image.
import { images, clamp, lerp, ease, noise1, rng } from './core.js';

let RIG = null;
export async function loadMascot(base, loadImage) {
  RIG = await (await fetch(base + 'rig.json')).json();
  const L = RIG.layers;
  await Promise.all(Object.entries(L).map(([k, v]) => loadImage('m_' + k, base + v.file)));
  // derived limb data
  for (const side of ['l', 'r']) {
    const a = RIG.arms[side];
    const pts = a.neutral;
    // split points: shoulder [0], elbow (index 5, half-way to the wrist), wrist (index 10), tip (last)
    a.iE = 5; a.iW = 10;
    a.S = pts[0]; a.E = pts[a.iE]; a.Wr = pts[a.iW];
    a.l1 = Math.hypot(a.E[0] - a.S[0], a.E[1] - a.S[1]);
    a.l2 = Math.hypot(a.Wr[0] - a.E[0], a.Wr[1] - a.E[1]);
    const lg = RIG.legs[side];
    lg.iK = 3; lg.H = lg.neutral[0]; lg.K = lg.neutral[3]; lg.A = lg.neutral[lg.neutral.length - 1];
  }
  // gestures that must touch the face/body are solved with two-bone IK per side so the hand
  // really lands on the chin / face / chest. tip = where the fingertips go, hand = finger direction
  // (screen degrees, 0 = pointing right, -90 = up), given for the screen-left arm and mirrored.
  const touch = {
    think: { tip: [-8, -390], hand: -62, bend: 'down' },
    facepalm: { tip: [6, -486], hand: -64, bend: 'out' },
    chest: { tip: [-6, -286], hand: -14, bend: 'down' },
    chin: { tip: [-14, -384], hand: -40, bend: 'down' },
    mouth: { tip: [-2, -414], hand: -30, bend: 'down' },
    head: { tip: [-66, -566], hand: -104, bend: 'out' },
  };
  for (const [name, g] of Object.entries(touch)) {
    for (const side of ['l', 'r']) {
      const m = side === 'l' ? 1 : -1;
      ARM[name + '_' + side] = armIK(side, [g.tip[0] * m, g.tip[1]], 180 * (side === 'r') + m * g.hand, true, g.bend);
    }
  }
  return RIG;
}
export const rig = () => RIG;

const D2R = Math.PI / 180;
const rot = ([x, y], [cx, cy], a) => { const c = Math.cos(a), s = Math.sin(a); return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]; };

// ---------- gesture library (degrees; positive "up" lifts the arm outward/up) ----------
// u = upper-arm rotation, l = extra forearm bend, h = extra hand bend, front = draw in front of the suit
export const ARM = {
  rest: { u: 0, l: 0, h: 0 },
  relax: { u: 4, l: -4, h: 0 },
  out: { u: 30, l: 8, h: 0 },
  point: { u: 76, l: 8, h: 0 },            // straight out to the side
  pointUp: { u: 118, l: 6, h: 0 },
  pointDown: { u: 42, l: -6, h: 0 },
  raise: { u: 142, l: -8, h: 0 },          // arm up high and out (celebrate / question)
  wave: { u: 128, l: 30, h: 0 },
  shrug: { u: 22, l: 92, h: 8 },
  present: { u: 48, l: 30, h: 12 },        // open hand presenting something to the side
  hip: { u: 52, l: -112, h: -20 },         // hand on hip
  think: { u: -16, l: -158, h: -10, front: true },  // hand up to the chin
  chest: { u: -10, l: -125, h: -20, front: true },  // hand on chest ("me")
  forward: { u: -8, l: -78, h: 0, front: true },    // hand out in front of the body
  count: { u: 40, l: 80, h: 0 },
  facepalm: { u: -20, l: -168, h: -15, front: true },
  stick: { u: 58, l: 20, h: 6 },           // holding a pointer stick up and out
};
export const LEG = {
  stand: { u: 0, l: 0 }, stepA: { u: 14, l: -6 }, stepB: { u: -14, l: 18 }, kneeUp: { u: 60, l: -80 }, wide: { u: 10, l: -4 },
};

// ---------- expressions ----------
// brows: [dy, rotDeg] for screen-left and screen-right brow (negative dy = up), mouth shape, eyes
export const EXPR = {
  neutral: { bl: [0, 0], br: [0, 0], mouth: 'orig', eyes: 'open' },
  happy: { bl: [-3, 0], br: [-3, 0], mouth: 'grin', eyes: 'open' },
  laugh: { bl: [-4, 0], br: [-4, 0], mouth: 'grin', eyes: 'happy' },
  surprised: { bl: [-9, 0], br: [-9, 0], mouth: 'O', eyes: 'open' },
  awe: { bl: [-8, 0], br: [-8, 0], mouth: 'o', eyes: 'open' },
  confused: { bl: [-8, -6], br: [3, -8], mouth: 'wavy', eyes: 'open' },
  skeptical: { bl: [2, 6], br: [-7, 0], mouth: 'flat', eyes: 'open' },
  angry: { bl: [4, 16], br: [4, -16], mouth: 'frown', eyes: 'open' },
  sad: { bl: [-2, -14], br: [-2, 14], mouth: 'frown', eyes: 'open' },
  smug: { bl: [-2, 0], br: [-6, 0], mouth: 'smirk', eyes: 'open' },
  serious: { bl: [2, 6], br: [2, -6], mouth: 'flat', eyes: 'open' },
  worried: { bl: [-4, -12], br: [-4, 12], mouth: 'grimace', eyes: 'open' },
  determined: { bl: [3, 10], br: [3, -10], mouth: 'smirk', eyes: 'open' },
  relief: { bl: [-3, -6], br: [-3, 6], mouth: 'smile', eyes: 'happy' },
  smile: { bl: [-2, 0], br: [-2, 0], mouth: 'smile', eyes: 'open' },
};

// ---------- pose blending ----------
// a "pose track" is an array of keys {t, arms:{l,r}, legs, expr, tilt, lean, dx, dy, look} — values held until the next key
export function poseAt(keys, t, dur = 0.28) {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].t <= t) i++;
  const cur = keys[i], prev = keys[Math.max(0, i - 1)];
  const k = i === 0 ? 1 : ease.inOut(clamp((t - cur.t) / (cur.dur || dur)));
  return { cur, prev, k };
}
const armVal = (a, side) => (typeof a === 'string' ? (side && ARM[a + '_' + side]) || ARM[a] : a) || ARM.rest;
const legVal = (a) => (typeof a === 'string' ? LEG[a] : a) || LEG.stand;
export function blendArm(a, b, k, side) { a = armVal(a, side); b = armVal(b, side); return { u: lerp(a.u, b.u, k), l: lerp(a.l, b.l, k), h: lerp(a.h || 0, b.h || 0, k), front: k > 0.5 ? b.front : a.front }; }
export function blendExpr(a, b, k) {
  a = EXPR[a] || EXPR.neutral; b = EXPR[b] || EXPR.neutral;
  return {
    bl: [lerp(a.bl[0], b.bl[0], k), lerp(a.bl[1], b.bl[1], k)], br: [lerp(a.br[0], b.br[0], k), lerp(a.br[1], b.br[1], k)],
    mouth: k > 0.5 ? b.mouth : a.mouth, eyes: k > 0.5 ? b.eyes : a.eyes,
  };
}

// ---------- two-bone IK ----------
const wrapA = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a <= -Math.PI) a += 2 * Math.PI; return a; };
const wrapD = a => { while (a > 180) a -= 360; while (a <= -180) a += 360; return a; };
// returns an arm pose {u,l,h,front} that puts the fingertips at `tip` (rig coords) with the hand
// pointing along `handDeg` (screen degrees). bend 'down' keeps the elbow low, 'out' pushes it outward.
export function armIK(side, tip, handDeg, front = true, bend = 'down') {
  const a = RIG.arms[side], sgn = side === 'l' ? 1 : -1, pts = a.neutral;
  const T0 = pts[pts.length - 1];
  const hAng = Math.atan2(T0[1] - a.Wr[1], T0[0] - a.Wr[0]);            // neutral hand direction
  const hLen = Math.hypot(T0[0] - a.Wr[0], T0[1] - a.Wr[1]);
  const hd = handDeg * D2R;
  const wr = [tip[0] - Math.cos(hd) * hLen, tip[1] - Math.sin(hd) * hLen];
  const dx = wr[0] - a.S[0], dy = wr[1] - a.S[1];
  const d = clamp(Math.hypot(dx, dy), Math.abs(a.l1 - a.l2) + 2, a.l1 + a.l2 - 2);
  const base = Math.atan2(dy, dx);
  const al = Math.acos(clamp((a.l1 * a.l1 + d * d - a.l2 * a.l2) / (2 * a.l1 * d), -1, 1));
  const cands = [base + al, base - al].map(g => [g, a.S[0] + Math.cos(g) * a.l1, a.S[1] + Math.sin(g) * a.l1]);
  if (bend === 'out') cands.sort((p, q) => sgn * (p[1] - q[1]));         // most outward elbow first
  else cands.sort((p, q) => q[2] - p[2]);                                 // lowest elbow first
  const g1 = cands[0][0];
  const E = [a.S[0] + Math.cos(g1) * a.l1, a.S[1] + Math.sin(g1) * a.l1];
  const g2 = Math.atan2(wr[1] - E[1], wr[0] - E[0]);
  const tu = wrapA(g1 - Math.atan2(a.E[1] - a.S[1], a.E[0] - a.S[0]));
  const tl = wrapA(g2 - Math.atan2(a.Wr[1] - a.E[1], a.Wr[0] - a.E[0]));
  const th = wrapA(hd - hAng);
  const u = sgn * tu / D2R, ul = sgn * tl / D2R, ulh = sgn * th / D2R;
  return { u, l: wrapD(ul - u), h: wrapD(ulh - ul), front };
}

// ---------- limb geometry ----------
function armPolylines(side, pose) {
  const a = RIG.arms[side];
  const sgn = side === 'l' ? 1 : -1;     // screen-left arm lifts outward with clockwise rotation
  const tu = sgn * pose.u * D2R, tl = sgn * (pose.u + pose.l) * D2R, th = sgn * (pose.u + pose.l + (pose.h || 0)) * D2R;
  const S = a.S;
  const E = rot(a.E, S, tu);                       // new elbow
  const lower = p => rot([p[0] - a.E[0] + E[0], p[1] - a.E[1] + E[1]], E, tl);
  const Wr = lower(a.Wr);                          // new wrist
  const hand = p => rot(lower(p), Wr, th - tl);
  const pts = a.neutral.map((p, i) => i <= a.iE ? rot(p, S, tu) : i <= a.iW ? lower(p) : hand(p));
  const thumb = a.thumb.map(hand);
  return { pts, thumb, wrist: Wr, tip: pts[pts.length - 1], dir: th };
}
function legPolylines(side, pose) {
  const g = RIG.legs[side];
  const sgn = side === 'l' ? 1 : -1;
  const tu = sgn * pose.u * D2R, tl = sgn * (pose.u + pose.l) * D2R;
  const K = rot(g.K, g.H, tu);
  const lower = p => rot([p[0] - g.K[0] + K[0], p[1] - g.K[1] + K[1]], K, tl);
  const pts = g.neutral.map((p, i) => i <= g.iK ? rot(p, g.H, tu) : lower(p));
  return { pts, foot: g.foot.map(lower), ankle: lower(g.A) };
}
function strokePoly(ctx, pts, w, color) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = w; ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  ctx.lineTo(...pts[pts.length - 1]);
  ctx.stroke();
}

function layer(ctx, key) {
  const L = RIG.layers[key];
  ctx.drawImage(images['m_' + key], L.x, L.y, L.w, L.h);
}

// ---------- face ----------
const MOUTH_C = () => RIG.face.mouth;
function drawMouth(ctx, shape, open, talkPhase) {
  const [mx, my] = MOUTH_C();
  const col = RIG.face.mouthColor;
  ctx.save();
  ctx.translate(mx, my);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = col; ctx.lineWidth = 4.2;
  const dark = '#4a1d16', tongue = '#c8605a', teeth = '#fbf7f0';
  const openShape = (wHalf, upY, downY, smile) => {
    // filled open mouth: upper lip curve and lower lip curve (lowest point of a quadratic = half the control depth)
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(-wHalf, -smile);
      ctx.quadraticCurveTo(0, upY * 2 + smile, wHalf, -smile - 2);
      ctx.quadraticCurveTo(0, downY * 2 + smile, -wHalf, -smile);
      ctx.closePath();
    };
    path(); ctx.fillStyle = dark; ctx.fill();
    ctx.save(); path(); ctx.clip();
    const depth = downY - upY;
    ctx.fillStyle = teeth; ctx.fillRect(-wHalf, upY - 40, wHalf * 2, 40 + Math.min(8, depth * 0.3));
    ctx.fillStyle = tongue; ctx.beginPath(); ctx.ellipse(0, downY + depth * 0.1, wHalf * 0.6, depth * 0.38 + 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    path(); ctx.stroke();
  };
  switch (shape) {
    case 'talk': {
      const o = clamp(open);
      if (o < 0.08) { // closed smile, close to the original drawing
        ctx.beginPath(); ctx.moveTo(-36, -2); ctx.quadraticCurveTo(-2, 9, 36, -8); ctx.stroke();
      } else {
        const wHalf = 30 - o * 6 + Math.sin(talkPhase) * 2;
        openShape(wHalf, 1 - o * 2, 6 + o * 14, 1);
      }
      break;
    }
    case 'grin': openShape(36, 2, 17, 4); break;
    case 'smile': ctx.beginPath(); ctx.moveTo(-36, -4); ctx.quadraticCurveTo(-2, 12, 36, -10); ctx.stroke(); break;
    case 'O': ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(0, 4, 13, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); break;
    case 'o': ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(0, 3, 9, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); break;
    case 'frown': ctx.beginPath(); ctx.moveTo(-26, 8); ctx.quadraticCurveTo(0, -8, 26, 8); ctx.stroke(); break;
    case 'flat': ctx.beginPath(); ctx.moveTo(-24, 2); ctx.lineTo(24, 0); ctx.stroke(); break;
    case 'smirk': ctx.beginPath(); ctx.moveTo(-24, 3); ctx.quadraticCurveTo(8, 6, 30, -9); ctx.stroke(); break;
    case 'wavy': ctx.beginPath(); ctx.moveTo(-24, 2); ctx.bezierCurveTo(-12, -7, -4, 9, 6, 0); ctx.bezierCurveTo(12, -6, 20, 4, 26, -2); ctx.stroke(); break;
    case 'grimace': {
      ctx.fillStyle = teeth; ctx.beginPath(); ctx.moveTo(-28, -4); ctx.lineTo(28, -6); ctx.lineTo(26, 10); ctx.lineTo(-26, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-27, 3); ctx.lineTo(27, 2); for (const x of [-14, 0, 14]) { ctx.moveTo(x, -5); ctx.lineTo(x, 10); } ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

function drawEyesClosed(ctx, kind) {
  layer(ctx, 'eyelid_l'); layer(ctx, 'eyelid_r');
  const col = RIG.lidColor;
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
  for (const c of [RIG.face.eyeL, RIG.face.eyeR]) {
    ctx.beginPath();
    if (kind === 'happy') { ctx.moveTo(c[0] - 16, c[1] + 4); ctx.quadraticCurveTo(c[0], c[1] - 12, c[0] + 16, c[1] + 4); }
    else { ctx.moveTo(c[0] - 17, c[1] - 1); ctx.quadraticCurveTo(c[0], c[1] + 7, c[0] + 17, c[1] - 1); }
    ctx.stroke();
  }
  ctx.restore();
}

function drawBrow(ctx, key, center, dy, rdeg) {
  const L = RIG.layers[key];
  ctx.save();
  ctx.translate(center[0], center[1] + dy);
  ctx.rotate(rdeg * D2R);
  ctx.translate(-center[0], -center[1]);
  ctx.drawImage(images['m_' + key], L.x, L.y, L.w, L.h);
  ctx.restore();
}

// ---------- main draw ----------
// opts: {x, y, s, t, arms:{l,r}, legs:{l,r}, expr (blended object or name), tilt, lean, talk (0..1), blink (bool), stick (screen side 'l'|'r'), stickLen, hold: fn(ctx, handInfo)}
export function drawMascot(ctx, o) {
  if (!RIG) return;
  const t = o.t || 0;
  const s = o.s ?? 1;
  const seed = o.seed || 'elon';
  const nz = noise1(seed + 'idle');
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(s, s);
  if (o.flipX) ctx.scale(-1, 1);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';

  const breathe = Math.sin(t * 2 * Math.PI / 3.6) * 0.5 + 0.5;
  const idleSway = o.still ? 0 : nz(t * 0.5) * 1.2;
  const jumpY = o.jump || 0;
  ctx.translate(0, -jumpY);

  const legs = o.legs || {};
  const arms = o.arms || {};
  const stroke = RIG.stroke;

  // legs (behind the jacket)
  for (const side of ['l', 'r']) {
    const lp = legPolylines(side, legVal(legs[side]));
    ctx.save();
    strokePoly(ctx, lp.pts, stroke.leg, stroke.color);
    strokePoly(ctx, [lp.ankle, ...lp.foot.slice(1)], stroke.leg, stroke.color);
    ctx.restore();
  }

  // upper body transform: lean around hip + breathing
  const hip = RIG.hip;
  ctx.save();
  ctx.translate(hip[0], hip[1]);
  ctx.rotate(((o.lean || 0) + idleSway * 0.6) * D2R);
  ctx.scale(1, 1 + breathe * 0.006);
  ctx.translate(-hip[0], -hip[1]);

  const armGeo = {};
  for (const side of ['l', 'r']) armGeo[side] = armPolylines(side, armVal(arms[side], side));
  const drawArm = (side) => {
    const g = armGeo[side];
    if (o.stick === side) {
      const len = o.stickLen || 230;
      const a = Math.atan2(g.tip[1] - g.wrist[1], g.tip[0] - g.wrist[0]);
      const sx = g.wrist[0] + Math.cos(a) * 14, sy = g.wrist[1] + Math.sin(a) * 14;
      ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(sx - Math.cos(a) * 30, sy - Math.sin(a) * 30); ctx.lineTo(sx + Math.cos(a) * len, sy + Math.sin(a) * len); ctx.stroke();
      ctx.strokeStyle = '#151515'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    }
    if (armVal(arms[side], side).front) {
      // a thin light edge so the black arm stays readable where it crosses the black suit
      strokePoly(ctx, g.pts, stroke.arm + 7, 'rgba(255,255,255,0.92)');
      strokePoly(ctx, g.thumb, stroke.thumb + 7, 'rgba(255,255,255,0.92)');
    }
    strokePoly(ctx, g.pts, stroke.arm, stroke.color);
    strokePoly(ctx, g.thumb, stroke.thumb, stroke.color);
    if (o.hold && o.hold[side]) o.hold[side](ctx, g);
  };
  for (const side of ['l', 'r']) if (!armVal(arms[side], side).front) drawArm(side);

  layer(ctx, 'torso');

  // head
  const hp = RIG.headPivot;
  ctx.save();
  ctx.translate(hp[0] + (o.headDx || 0), hp[1] + (o.headDy || 0) - breathe * 1.2);
  ctx.rotate(((o.tilt || 0) + (o.still ? 0 : nz(t * 0.37 + 9) * 1.4)) * D2R);
  ctx.translate(-hp[0], -hp[1]);
  layer(ctx, 'head');
  const ex = typeof o.expr === 'string' ? blendExpr(o.expr, o.expr, 1) : (o.expr || blendExpr('neutral', 'neutral', 1));
  // eyes
  const blink = o.blink;
  if (blink || ex.eyes === 'happy') drawEyesClosed(ctx, ex.eyes === 'happy' ? 'happy' : 'blink');
  // brows
  drawBrow(ctx, 'brow_l', RIG.face.browL, ex.bl[0], ex.bl[1]);
  drawBrow(ctx, 'brow_r', RIG.face.browR, ex.br[0], ex.br[1]);
  // mouth
  const talk = o.talk || 0;
  if (o.talking && (ex.mouth === 'orig' || ex.mouth === 'smile' || ex.mouth === 'talk')) drawMouth(ctx, 'talk', talk, t * 17);
  else if (ex.mouth === 'orig') layer(ctx, 'mouth_original');
  else if (o.talking && talk > 0.15 && (ex.mouth === 'grin' || ex.mouth === 'O' || ex.mouth === 'o')) drawMouth(ctx, ex.mouth, talk, t * 17);
  else if (o.talking && talk > 0.1) drawMouth(ctx, 'talk', talk, t * 17);
  else drawMouth(ctx, ex.mouth, talk, t * 17);
  ctx.restore();

  for (const side of ['l', 'r']) if (armVal(arms[side], side).front) drawArm(side);
  ctx.restore();
  ctx.restore();
  return armGeo;
}

// automatic blinking: deterministic schedule
export function blinkAt(t, seed = 'b') {
  const r = rng(seed);
  let tt = 0.7 + r() * 2;
  while (tt < t + 1) {
    if (t >= tt && t < tt + 0.11) return true;
    tt += 2.2 + r() * 3.2;
    if (tt > 4000) break;
  }
  return false;
}
