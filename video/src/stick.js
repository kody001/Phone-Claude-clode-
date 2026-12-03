// Extra characters: hand-drawn, intentionally imperfect stickmen in the reference-video style
// (round peach head, dot eyes, thin black limbs). Each one gets its own look via `cfg`.
import { line, circle, ellipse, shape, ellipsePts, rect, text, INK, COL, FONT } from './draw.js';
import { noise1, clamp } from './core.js';

const D = Math.PI / 180;
// cfg: {skin, hair, hairColor, tie, glasses, hat, hatColor, beard, mustache, shirt, dress, bow, earrings, headR, body}
// pose: {x, y (ground), s, lean, tilt, armL:[a1,a2], armR:[a1,a2] (deg from straight down, + = outward), legL, legR,
//        expr, talk (0..1), look (-1..1), hold: {l|r: fn(ctx, hx, hy, angle)}, t}
export function drawStick(ctx, cfg, pose) {
  const s = pose.s ?? 1;
  const t = pose.t || 0;
  const id = cfg.id || 'st';
  const nz = noise1(id + 'idle');
  const R = cfg.headR || 48;
  const body = cfg.body || 120;
  const leg = cfg.leg || 112;
  const arm = cfg.arm || 92;
  const lw = cfg.lw || 6.5;
  ctx.save();
  ctx.translate(pose.x, pose.y - (pose.jump || 0));
  ctx.scale(s * (pose.flip ? -1 : 1), s);
  const bob = Math.sin(t * 2 * Math.PI / 3.2) * 1.2 + (pose.still ? 0 : nz(t * 0.6) * 1.5);
  const hipY = -leg;
  const neckY = hipY - body + bob;
  const lean = (pose.lean || 0) * D;
  const neck = [Math.sin(lean) * body, neckY];
  const seed = id;

  // legs: angles in degrees from straight down, positive = towards screen-right
  const legPts = (a1, a2, footDir) => {
    const ang1 = a1 * D, ang2 = (a1 + a2) * D;
    const kx = Math.sin(ang1) * leg * 0.52, ky = hipY + Math.cos(ang1) * leg * 0.52;
    const fx = kx + Math.sin(ang2) * leg * 0.5, fy = ky + Math.cos(ang2) * leg * 0.5;
    return [[0, hipY], [kx, ky], [fx, fy], [fx + footDir * 16, fy + 1]];
  };
  const lL = pose.legL || [-10, 4], lR = pose.legR || [10, -4];
  const dressPts = cfg.dress ? [[neck[0] - 4, neckY + 30], [neck[0] + 4, neckY + 30], [42, hipY + 12], [-42, hipY + 12]] : null;
  line(ctx, legPts(lL[0], lL[1], -1).map(([x, y]) => [x - 2, y]), { w: lw, seed: seed + 'll' });
  line(ctx, legPts(lR[0], lR[1], 1).map(([x, y]) => [x + 2, y]), { w: lw, seed: seed + 'lr' });
  // body
  if (cfg.dress) shape(ctx, dressPts, { fill: cfg.dress, w: lw - 1.5, seed: seed + 'dr' });
  else line(ctx, [neck, [0, hipY]], { w: lw, seed: seed + 'b' });
  if (cfg.shirt) shape(ctx, [[neck[0] - 26, neckY + 6], [neck[0] + 26, neckY + 6], [22, hipY], [-22, hipY]], { fill: cfg.shirt, w: lw - 1.5, seed: seed + 'sh' });
  if (cfg.apron) shape(ctx, [[neck[0] - 16, neckY + 28], [neck[0] + 16, neckY + 28], [26, hipY + 14], [-26, hipY + 14]], { fill: cfg.apron, w: lw - 2, seed: seed + 'ap' });
  if (cfg.tie) {
    const tx = neck[0] * 0.9, ty = neckY + 4;
    shape(ctx, [[tx - 7, ty], [tx + 7, ty], [tx + 4, ty + 12], [tx + 11, ty + 58], [tx, ty + 72], [tx - 11, ty + 58], [tx - 4, ty + 12]], { fill: cfg.tie, w: 3.5, seed: seed + 'tie' });
  }
  if (cfg.badge) { rect(ctx, neck[0] + 8, neckY + 40, 30, 20, { fill: '#fff', w: 3, r: 3, seed: seed + 'bd' }); }

  // arms: [a1 upper (deg from down, + outward), a2 forearm extra]
  const shoulder = [neck[0] + Math.sin(lean) * -18, neckY + 22];
  const armPts = (a) => {
    const ang1 = a[0] * D, ang2 = (a[0] + a[1]) * D;
    const ex = shoulder[0] + Math.sin(ang1) * arm * 0.52, ey = shoulder[1] + Math.cos(ang1) * arm * 0.52;
    const hx = ex + Math.sin(ang2) * arm * 0.5, hy = ey + Math.cos(ang2) * arm * 0.5;
    return { pts: [shoulder, [ex, ey], [hx, hy]], hand: [hx, hy], ang: Math.atan2(hy - ey, hx - ex) };
  };
  const aL = armPts(pose.armL || [-18, -6]), aR = armPts(pose.armR || [18, 6]);
  const drawArm = (a, k) => {
    line(ctx, a.pts, { w: lw, seed: seed + 'a' + k });
    // little hand: short fork
    const [hx, hy] = a.hand, an = a.ang;
    line(ctx, [[hx, hy], [hx + Math.cos(an - 0.5) * 11, hy + Math.sin(an - 0.5) * 11]], { w: lw - 1.5, seed: seed + 'h1' + k, amp: 0 });
    line(ctx, [[hx, hy], [hx + Math.cos(an + 0.4) * 9, hy + Math.sin(an + 0.4) * 9]], { w: lw - 1.5, seed: seed + 'h2' + k, amp: 0 });
    if (pose.hold && pose.hold[k]) pose.hold[k](ctx, hx, hy, an);
  };
  drawArm(aL, 'l'); drawArm(aR, 'r');

  // head
  const hx = neck[0] + Math.sin(lean) * R, hy = neckY - R + 4;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(((pose.tilt || 0) + (pose.still ? 0 : nz(t * 0.4 + 5) * 2)) * D);
  const hairBack = cfg.hair === 'long' || cfg.hair === 'curly' || cfg.hair === 'bun';
  if (hairBack) drawHair(ctx, cfg, R, true, seed);
  const hs = ellipsePts(0, 0, R * (cfg.headW || 1), R, seed + 'head', 0.04, 44);
  shape(ctx, hs, { fill: cfg.skin || COL.skin, w: 5, seed: seed + 'hd', amp: 0.8 });
  drawFace(ctx, cfg, pose, R, seed, t);
  drawHair(ctx, cfg, R, false, seed);
  ctx.restore();
  ctx.restore();
  return { head: [pose.x + hx * s, pose.y + hy * s], handL: aL.hand, handR: aR.hand };
}

function drawFace(ctx, cfg, pose, R, seed, t) {
  const look = (pose.look || 0) * R * 0.18;
  const ex = pose.expr || 'neutral';
  const ey = -R * 0.08, sep = R * 0.36;
  const blink = pose.blink;
  // eyes
  ctx.fillStyle = INK;
  for (const sx of [-1, 1]) {
    const x = sx * sep + look, y = ey;
    if (blink || ex === 'laugh' || ex === 'smug') {
      line(ctx, [[x - 7, y + (ex === 'laugh' ? 3 : 0)], [x, y - (ex === 'laugh' ? 4 : -1)], [x + 7, y + (ex === 'laugh' ? 3 : 0)]], { w: 3.5, amp: 0, seed: seed + 'ey' + sx });
    } else if (ex === 'shock' || ex === 'surprised') {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, 3.6, 0, 7); ctx.fill();
    } else {
      ctx.beginPath(); ctx.ellipse(x, y, 4.8, 6, 0, 0, 7); ctx.fill();
    }
  }
  // brows
  const browY = ey - R * 0.27;
  const brow = { angry: [8, 1], sad: [-6, -1], worried: [-6, -1], confused: [6, 0], skeptical: [5, 0], shock: [-6, 0], surprised: [-6, 0] }[ex];
  if (brow || cfg.brows) {
    const [dy, kind] = brow || [0, 0];
    for (const sx of [-1, 1]) {
      const x = sx * sep;
      let a = 0; if (kind === 1) a = sx * -0.35; if (kind === -1) a = sx * 0.35;
      if (ex === 'confused' || ex === 'skeptical') a = sx === -1 ? 0.25 : -0.05;
      const yy = browY + (ex === 'confused' && sx === 1 ? -8 : 0) + (dy > 0 ? 4 : dy < 0 ? -4 : 0);
      line(ctx, [[x - 10 * Math.cos(a), yy - 10 * Math.sin(a)], [x + 10 * Math.cos(a), yy + 10 * Math.sin(a)]], { w: 4, amp: 0, seed: seed + 'br' + sx });
    }
  }
  if (cfg.glasses) {
    ctx.save(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.fillStyle = 'rgba(255,255,255,0.15)';
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.roundRect(sx * sep - 15 + look, ey - 12, 30, 24, 6); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-sep + 15 + look, ey - 2); ctx.lineTo(sep - 15 + look, ey - 2); ctx.stroke(); ctx.restore();
  }
  // mouth
  const my = R * 0.38, talk = clamp(pose.talk || 0);
  const mx = look * 0.6;
  ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 3.6; ctx.lineCap = 'round'; ctx.fillStyle = '#5a1f1a';
  if (talk > 0.12 || ex === 'shock' || ex === 'surprised') {
    const o = ex === 'shock' || ex === 'surprised' ? Math.max(0.8, talk) : talk;
    ctx.beginPath(); ctx.ellipse(mx, my, 9 + o * 4, 3 + o * 10, 0, 0, 7); ctx.fill(); ctx.stroke();
  } else {
    ctx.beginPath();
    switch (ex) {
      case 'happy': case 'laugh': ctx.moveTo(mx - 16, my - 4); ctx.quadraticCurveTo(mx, my + 14, mx + 16, my - 4); break;
      case 'sad': case 'worried': case 'angry': ctx.moveTo(mx - 13, my + 5); ctx.quadraticCurveTo(mx, my - 7, mx + 13, my + 5); break;
      case 'smug': ctx.moveTo(mx - 12, my + 2); ctx.quadraticCurveTo(mx + 6, my + 6, mx + 15, my - 6); break;
      case 'confused': ctx.moveTo(mx - 12, my); ctx.bezierCurveTo(mx - 4, my - 7, mx + 3, my + 7, mx + 12, my - 1); break;
      case 'neutral': ctx.moveTo(mx - 11, my + 1); ctx.lineTo(mx + 11, my); break;
      default: ctx.moveTo(mx - 13, my - 2); ctx.quadraticCurveTo(mx, my + 8, mx + 13, my - 2);
    }
    ctx.stroke();
  }
  ctx.restore();
  if (cfg.mustache) { ctx.save(); ctx.fillStyle = cfg.hairColor || INK; ctx.beginPath(); ctx.ellipse(mx - 9, my - 8, 10, 4, 0.2, 0, 7); ctx.ellipse(mx + 9, my - 8, 10, 4, -0.2, 0, 7); ctx.fill(); ctx.restore(); }
  if (cfg.beard) { shape(ctx, [[-R * 0.8, R * 0.15], [-R * 0.6, R * 0.75], [0, R * 1.02], [R * 0.6, R * 0.75], [R * 0.8, R * 0.15], [R * 0.4, R * 0.55], [-R * 0.4, R * 0.55]], { fill: cfg.hairColor || '#3b2a1a', w: 3, seed: seed + 'bd' }); }
  if (cfg.blush) { ctx.save(); ctx.fillStyle = 'rgba(255,120,120,0.35)'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * R * 0.55, R * 0.22, 9, 5, 0, 0, 7); ctx.fill(); } ctx.restore(); }
  if (cfg.earrings) { ctx.save(); ctx.fillStyle = COL.gold; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * R * 0.98, R * 0.3, 5, 0, 7); ctx.fill(); } ctx.restore(); }
}

function drawHair(ctx, cfg, R, back, seed) {
  const hc = cfg.hairColor || INK;
  const k = cfg.hair;
  if (!k || k === 'bald') { if (k === 'bald' && !back) { ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(-R * 0.35, -R * 0.6, 10, 5, -0.5, 0, 7); ctx.fill(); ctx.restore(); } }
  if (back) {
    if (k === 'long') shape(ctx, [[-R * 1.05, -R * 0.2], [-R * 1.15, R * 1.2], [R * 1.15, R * 1.2], [R * 1.05, -R * 0.2], [0, -R * 1.15]], { fill: hc, w: 4, seed: seed + 'hb' });
    if (k === 'curly') for (let i = 0; i < 9; i++) { const a = Math.PI * 0.9 + i * 0.16 * Math.PI; circle(ctx, Math.cos(a) * R * 1.0, Math.sin(a) * R * 0.95 + R * 0.25, R * 0.38, { fill: hc, w: 3.5, seed: seed + 'cb' + i }); }
    if (k === 'bun') circle(ctx, 0, -R * 1.15, R * 0.42, { fill: hc, w: 4, seed: seed + 'bun' });
    return;
  }
  switch (k) {
    case 'spiky': {
      ctx.save(); ctx.fillStyle = hc; ctx.strokeStyle = hc; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-R * 0.95, -R * 0.25);
      const n = 9;
      for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI; const r1 = R * (1.0 + (i % 2 ? 0.28 : 0.02)); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1 * 0.95 + (i % 2 ? 0 : 4)); }
      ctx.lineTo(R * 0.95, -R * 0.25); ctx.quadraticCurveTo(0, -R * 0.55, -R * 0.95, -R * 0.25); ctx.fill(); ctx.restore();
      break;
    }
    case 'slick': shape(ctx, [[-R * 0.98, -R * 0.1], [-R * 0.9, -R * 0.75], [-R * 0.2, -R * 1.08], [R * 0.7, -R * 0.9], [R * 1.0, -R * 0.2], [R * 0.6, -R * 0.55], [-R * 0.3, -R * 0.62]], { fill: hc, w: 4, seed: seed + 'sl' }); break;
    case 'side': shape(ctx, [[-R * 1.0, -R * 0.05], [-R * 0.85, -R * 0.8], [0, -R * 1.1], [R * 0.85, -R * 0.8], [R * 1.0, -R * 0.05], [R * 0.75, -R * 0.5], [-R * 0.1, -R * 0.62], [-R * 0.55, -R * 0.35]], { fill: hc, w: 4, seed: seed + 'sd' }); break;
    case 'long': case 'bun': shape(ctx, [[-R * 1.02, -R * 0.05], [-R * 0.8, -R * 0.85], [0, -R * 1.1], [R * 0.8, -R * 0.85], [R * 1.02, -R * 0.05], [R * 0.55, -R * 0.62], [0, -R * 0.48], [-R * 0.55, -R * 0.62]], { fill: hc, w: 4, seed: seed + 'lf' }); break;
    case 'curly': for (let i = 0; i < 8; i++) { const a = Math.PI * 1.05 + i * 0.13 * Math.PI; circle(ctx, Math.cos(a) * R * 0.82, Math.sin(a) * R * 0.82, R * 0.33, { fill: hc, w: 3.5, seed: seed + 'cf' + i }); } break;
    case 'afro': for (let i = 0; i < 11; i++) { const a = Math.PI * 0.95 + i * 0.11 * Math.PI; circle(ctx, Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.85 - R * 0.1, R * 0.42, { fill: hc, w: 3.5, seed: seed + 'af' + i }); } break;
    case 'mohawk': shape(ctx, [[-R * 0.2, -R * 0.9], [-R * 0.1, -R * 1.5], [R * 0.15, -R * 1.45], [R * 0.25, -R * 0.9]], { fill: hc, w: 3.5, seed: seed + 'mh' }); break;
    case 'messy': for (let i = 0; i < 7; i++) { const a = Math.PI * 1.08 + i * 0.14 * Math.PI; line(ctx, [[Math.cos(a) * R * 0.85, Math.sin(a) * R * 0.85], [Math.cos(a) * R * 1.25, Math.sin(a) * R * 1.2 - 4]], { w: 5, color: hc, seed: seed + 'ms' + i }); } break;
  }
  switch (cfg.hat) {
    case 'cap': shape(ctx, [[-R * 0.95, -R * 0.35], [-R * 0.8, -R * 0.95], [0, -R * 1.15], [R * 0.8, -R * 0.95], [R * 0.95, -R * 0.35]], { fill: cfg.hatColor || COL.red, w: 4, seed: seed + 'cap' }); shape(ctx, [[R * 0.2, -R * 0.42], [R * 1.55, -R * 0.36], [R * 1.5, -R * 0.22], [R * 0.2, -R * 0.24]], { fill: cfg.hatColor || COL.red, w: 4, seed: seed + 'brim' }); break;
    case 'top': rect(ctx, -R * 0.6, -R * 1.9, R * 1.2, R * 1.05, { fill: '#222', w: 4, r: 3, seed: seed + 'top' }); rect(ctx, -R * 0.95, -R * 0.92, R * 1.9, R * 0.16, { fill: '#222', w: 4, r: 3, seed: seed + 'tb' }); rect(ctx, -R * 0.6, -R * 1.1, R * 1.2, R * 0.16, { fill: COL.red, w: 0, r: 0, seed: seed + 'tr' }); break;
    case 'visor': shape(ctx, [[-R * 0.95, -R * 0.45], [R * 0.95, -R * 0.45], [R * 1.1, -R * 0.25], [-R * 1.1, -R * 0.25]], { fill: cfg.hatColor || COL.green, w: 3.5, seed: seed + 'vz' }); break;
    case 'detective': shape(ctx, [[-R * 1.2, -R * 0.45], [-R * 0.75, -R * 1.1], [R * 0.75, -R * 1.1], [R * 1.2, -R * 0.45]], { fill: '#8b6b45', w: 4, seed: seed + 'dt' }); break;
  }
}

// convenience: a small crowd of tiny identical-ish stick people (for "regular investors")
export function crowd(ctx, x, y, n, { s = 0.5, gap = 70, seed = 'crowd', expr = 'neutral', t = 0, palette = ['#f6c79c', '#e7b07e', '#c98d5c', '#8d5a3b'] } = {}) {
  for (let i = 0; i < n; i++) {
    drawStick(ctx, { id: seed + i, skin: palette[i % palette.length], hair: ['spiky', 'side', 'long', 'curly', 'bald', 'messy'][i % 6], hairColor: ['#222', '#6b3e1f', '#c9a13b', '#3a2a1a'][i % 4] },
      { x: x + i * gap, y, s, expr, t: t + i * 0.37 });
  }
}
