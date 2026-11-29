// Core 2D engine: deterministic renderAt(t) for a 1920x1080 hand-drawn finance explainer.
(function () {
'use strict';
const W = 1920, H = 1080;
const E = (window.E = {});
E.W = W; E.H = H;
const D = window.VDATA;
E.fps = D.fps; E.total = D.total;
const INK = '#1b1b1f';
E.INK = INK;
E.C = {
  ink: INK, red: '#d7263d', green: '#2f9e44', nv: '#76b900', nvDark: '#4f7d00', blue: '#2b6cb0', sky: '#8ecae6',
  gold: '#f2b705', orange: '#f08c00', grey: '#8d8d95', light: '#f1f1f4', paper: '#fffdf7', brown: '#8b5a2b',
  money: '#7cc47f', moneyDark: '#3f8f46', skin1: '#f6c9a3', skin2: '#e8b48d', skin3: '#c98e65', skin4: '#9c6a48', skin5: '#f3d2b8',
  chinaRed: '#de2910', chinaYel: '#ffde00', board: '#2f6b3c', wood: '#6b4226',
  hlY: 'rgba(255,226,0,0.55)', hlO: 'rgba(255,145,0,0.5)', hlG: 'rgba(60,230,120,0.45)', hlP: 'rgba(255,70,200,0.40)'
};
const C = E.C;

// ---------- math / easing ----------
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
E.clamp = clamp; E.lerp = lerp;
const ease = {
  lin: t => t,
  out: t => 1 - Math.pow(1 - t, 3),
  in: t => t * t * t,
  io: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  back: t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  el: t => (t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI) / 3) + 1)
};
E.ease = ease;
E.p = (t, t0, d = 0.4, e = 'out') => ease[e](clamp((t - t0) / d, 0, 1));
function hash(n) { n = (n << 13) ^ n; return 1.0 - ((n * (n * n * 15731 + 789221) + 1376312589) & 0x7fffffff) / 1073741824.0; }
function noise1(x, seed) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i + seed * 131), hash(i + 1 + seed * 131), u); }
E.noise = noise1; E.hash = hash;
E.rand = (i, seed = 1) => (hash(i * 7 + seed * 977) + 1) / 2;

// ---------- hand-drawn primitives ----------
function wob(pts, seed, amp, closed) {
  const out = []; let k = 0; const n = pts.length; const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    const m = Math.max(1, Math.round(L / 28)); const nx = -dy / L, ny = dx / L;
    for (let j = 0; j < m; j++) {
      const t = j / m; const o = (j === 0 && !closed && i === 0) ? 0 : noise1(k * 0.73, seed) * amp; k++;
      out.push([a[0] + dx * t + nx * o, a[1] + dy * t + ny * o]);
    }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}
function smooth(ctx, p, closed) {
  if (p.length < 2) return;
  if (closed) {
    const m0 = [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2];
    ctx.moveTo(m0[0], m0[1]);
    for (let i = 1; i <= p.length; i++) {
      const a = p[i % p.length], b = p[(i + 1) % p.length];
      ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    }
    ctx.closePath();
  } else {
    ctx.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length - 1; i++) ctx.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
    ctx.lineTo(p[p.length - 1][0], p[p.length - 1][1]);
  }
}
function sharp(ctx, p, closed) { ctx.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]); if (closed) ctx.closePath(); }
function stroke(ctx, o) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (o.fill) { ctx.fillStyle = o.fill; ctx.fill(); }
  if (o.w !== 0) { ctx.lineWidth = o.w || 5; ctx.strokeStyle = o.c || INK; ctx.stroke(); }
}
// open polyline
E.line = (ctx, pts, o = {}) => {
  const prog = o.prog === undefined ? 1 : o.prog; if (prog <= 0) return;
  let p = wob(pts, o.seed || 3, o.amp === undefined ? 1.4 : o.amp, false);
  if (prog < 1) { const n = Math.max(2, Math.ceil(p.length * prog)); p = p.slice(0, n); }
  ctx.beginPath(); (o.sharp ? sharp : smooth)(ctx, p, false); stroke(ctx, { w: o.w || 5, c: o.c });
};
// closed shape
E.shape = (ctx, pts, o = {}) => {
  const p = wob(pts, o.seed || 5, o.amp === undefined ? 1.4 : o.amp, true);
  ctx.beginPath(); (o.round ? smooth : sharp)(ctx, p, true); stroke(ctx, o);
};
E.rect = (ctx, x, y, w, h, o = {}) => E.shape(ctx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], o);
E.circ = (ctx, cx, cy, r, o = {}) => {
  const n = Math.max(14, Math.round(r / 3)); const pts = []; const sd = o.seed || 7; const ry = o.ry || r;
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const j = 1 + noise1(i * 0.9, sd) * (o.amp === undefined ? 0.025 : o.amp); pts.push([cx + Math.cos(a) * r * j, cy + Math.sin(a) * ry * j]); }
  ctx.beginPath(); smooth(ctx, pts, true); stroke(ctx, o);
};
E.ell = (ctx, cx, cy, rx, ry, o = {}) => E.circ(ctx, cx, cy, rx, Object.assign({ ry }, o));
E.arc = (ctx, cx, cy, r, a0, a1, o = {}) => {
  const n = 18, pts = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * (o.ry || r)]); }
  E.line(ctx, pts, o);
};
// curved arrow from a to b with bend
E.arrow = (ctx, a, b, o = {}) => {
  const bend = o.bend || 0; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; const dx = b[0] - a[0], dy = b[1] - a[1]; const L = Math.hypot(dx, dy) || 1;
  const cx = mx - dy / L * bend, cy = my + dx / L * bend; const pts = [];
  for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push([(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * cx + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * cy + t * t * b[1]]); }
  const prog = o.prog === undefined ? 1 : o.prog; if (prog <= 0) return;
  const n = Math.max(2, Math.ceil(pts.length * prog)); const P = pts.slice(0, n);
  const w = o.w || 7, c = o.c || C.red;
  E.line(ctx, P, { w, c, amp: 0.8, seed: o.seed || 9 });
  if (prog >= 0.98) {
    const e = P[P.length - 1], f = P[P.length - 3] || P[0]; const ang = Math.atan2(e[1] - f[1], e[0] - f[0]); const hs = o.head || w * 4;
    E.line(ctx, [[e[0] - Math.cos(ang - 0.5) * hs, e[1] - Math.sin(ang - 0.5) * hs], e, [e[0] - Math.cos(ang + 0.5) * hs, e[1] - Math.sin(ang + 0.5) * hs]], { w, c, amp: 0.3, sharp: true });
  }
};
// hand-drawn circle annotation (scribble ellipse)
E.ring = (ctx, cx, cy, rx, ry, o = {}) => {
  const prog = o.prog === undefined ? 1 : o.prog; const pts = []; const n = 40; const tot = Math.PI * 2 * 1.12;
  for (let i = 0; i <= n * prog; i++) { const a = -2.2 + tot * i / n; const k = 1 + 0.06 * i / n; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
  if (pts.length > 1) E.line(ctx, pts, { w: o.w || 6, c: o.c || C.red, amp: 0.8, seed: o.seed || 4 });
};
E.cross = (ctx, cx, cy, s, o = {}) => {
  const p = o.prog === undefined ? 1 : o.prog; const w = o.w || 12, c = o.c || C.red;
  E.line(ctx, [[cx - s, cy - s], [cx - s + 2 * s * clamp(p * 2, 0, 1), cy - s + 2 * s * clamp(p * 2, 0, 1)]], { w, c, seed: 2 });
  if (p > 0.5) E.line(ctx, [[cx + s, cy - s], [cx + s - 2 * s * clamp(p * 2 - 1, 0, 1), cy - s + 2 * s * clamp(p * 2 - 1, 0, 1)]], { w, c, seed: 3 });
};
E.check = (ctx, cx, cy, s, o = {}) => {
  const p = o.prog === undefined ? 1 : o.prog; if (p <= 0) return;
  E.line(ctx, [[cx - s, cy], [cx - s * 0.3, cy + s * 0.7], [cx + s, cy - s * 0.8]], { w: o.w || 10, c: o.c || C.green, prog: p, sharp: true });
};

// ---------- text ----------
const FONTS = { hand: "'Patrick Hand'", marker: "'Gochi Hand'", kalam: "'Kalam'", serif: "'Merriweather'", sans: "'Inter'", cap: "'Poppins'" };
E.font = (f, sz, wt) => `${wt || (f === 'kalam' ? 700 : f === 'serif' ? 900 : f === 'cap' ? 800 : 400)} ${sz}px ${FONTS[f] || FONTS.hand}`;
E.txt = (ctx, s, x, y, o = {}) => {
  ctx.save();
  ctx.font = E.font(o.f || 'hand', o.sz || 48, o.wt);
  ctx.textAlign = o.al || 'center'; ctx.textBaseline = o.bl || 'middle';
  ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot);
  const reveal = o.reveal === undefined ? 1 : o.reveal;
  if (reveal < 1) {
    const w = ctx.measureText(s).width; const x0 = o.al === 'left' ? 0 : o.al === 'right' ? -w : -w / 2;
    ctx.beginPath(); ctx.rect(x0 - 10, -o.sz * 2, (w + 20) * reveal, o.sz * 4); ctx.clip();
  }
  if (o.stroke) { ctx.lineWidth = o.sw || 8; ctx.strokeStyle = o.stroke; ctx.lineJoin = 'round'; ctx.strokeText(s, 0, 0); }
  ctx.fillStyle = o.c || INK; ctx.fillText(s, 0, 0);
  ctx.restore();
};
E.measure = (ctx, s, f, sz, wt) => { ctx.save(); ctx.font = E.font(f, sz, wt); const w = ctx.measureText(s).width; ctx.restore(); return w; };
// wrap text to lines
E.wrap = (ctx, s, f, sz, maxW, wt) => {
  ctx.save(); ctx.font = E.font(f, sz, wt); const words = s.split(' '); const lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); ctx.restore(); return lines;
};
// highlighter sweep behind a text box
E.hl = (ctx, x, y, w, h, color, prog = 1) => {
  if (prog <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = color;
  ctx.beginPath(); const ww = w * clamp(prog, 0, 1); ctx.moveTo(x - 4, y + 3); ctx.lineTo(x + ww + 4, y); ctx.lineTo(x + ww + 2, y + h); ctx.lineTo(x - 2, y + h - 2); ctx.closePath(); ctx.fill(); ctx.restore();
};

// ---------- transforms & pop helpers ----------
E.pop = (ctx, x, y, t, t0, fn, o = {}) => {
  if (t < t0) return; const d = o.d || 0.35; const k = ease[o.e || 'back'](clamp((t - t0) / d, 0, 1));
  let s = o.from === undefined ? k : lerp(o.from, 1, k);
  let a = 1;
  if (o.out !== undefined && t > o.out) { const q = clamp((t - o.out) / (o.od || 0.3), 0, 1); s *= 1 - ease.in(q) * (o.outScale === undefined ? 1 : o.outScale); a = 1 - q; if (q >= 1) return; }
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale(s * (o.s || 1), s * (o.s || 1)); ctx.globalAlpha *= a; fn(ctx); ctx.restore();
};
E.slideIn = (ctx, x0, y0, x1, y1, t, t0, fn, d = 0.5) => {
  if (t < t0) return; const k = ease.out(clamp((t - t0) / d, 0, 1)); ctx.save(); ctx.translate(lerp(x0, x1, k), lerp(y0, y1, k)); fn(ctx); ctx.restore();
};
E.fadeIn = (ctx, t, t0, fn, d = 0.4) => { if (t < t0) return; ctx.save(); ctx.globalAlpha *= clamp((t - t0) / d, 0, 1); fn(ctx); ctx.restore(); };
E.shake = (t, t0, d = 0.5, amp = 8) => { if (t < t0 || t > t0 + d) return [0, 0]; const k = 1 - (t - t0) / d; return [Math.sin(t * 90) * amp * k, Math.cos(t * 77) * amp * k * 0.6]; };
E.counter = (t, t0, d, v0, v1) => lerp(v0, v1, ease.out(clamp((t - t0) / d, 0, 1)));

// ---------- timing helpers keyed to the voiceover ----------
const TOK = D.tokens.map(k => ({ t: k[0], s: k[1], e: k[2], line: k[3], n: k[0].toLowerCase().replace(/[^a-z0-9$%.]/g, '').replace(/\.+$/, '') }));
E.TOK = TOK;
E.LINES = D.lines.map(l => ({ s: l[0], e: l[1], tag: l[2] }));
function findPhrase(line, phrase, occ) {
  const words = phrase.toLowerCase().split(/\s+/).map(w => w.replace(/[^a-z0-9$%.]/g, '').replace(/\.+$/, ''));
  const idx = []; TOK.forEach((k, i) => { if (k.line === line) idx.push(i); });
  let found = 0;
  for (let a = 0; a < idx.length; a++) {
    let ok = true;
    for (let b = 0; b < words.length; b++) { const k = TOK[idx[a + b]]; if (!k || k.n !== words[b]) { ok = false; break; } }
    if (ok) { if (found === (occ || 0)) return [idx[a], idx[a + words.length - 1]]; found++; }
  }
  throw new Error(`phrase not found: line ${line} "${phrase}"`);
}
E.T = (line, phrase, occ) => (phrase ? TOK[findPhrase(line, phrase, occ)[0]].s : E.LINES[line].s);
E.TE = (line, phrase, occ) => (phrase ? TOK[findPhrase(line, phrase, occ)[1]].e : E.LINES[line].e);
E.env = t => { const i = Math.round(t * E.fps); return D.env[clamp(i, 0, D.env.length - 1)] || 0; };

// ---------- poses ----------
// angles in degrees: upper/lower arm absolute angle from straight-down, positive = outward. [uL, lL, uR, lR]
const POSES = {
  idle: [17, 6, 17, 6], rest: [14, 8, 14, 8], shrug: [52, 128, 52, 128], cheer: [150, 168, 150, 168], hips: [48, -40, 48, -40],
  think: [17, 6, 28, -150], chinL: [28, -150, 17, 6], wave: [17, 6, 125, 165], present: [17, 6, 75, 100], presentL: [75, 100, 17, 6],
  facepalm: [17, 6, 8, -168], holdUp: [105, 165, 105, 165], hold: [35, 95, 35, 95], cross: [30, -70, 30, -70], scratch: [17, 6, 140, -120],
  fist: [17, 6, 140, 175], stop: [17, 6, 80, 160], wideOpen: [80, 95, 80, 95], panic: [140, 200, 140, 200], down: [5, 0, 5, 0], sign: [60, 150, 60, 150],
  pointUpR: [17, 6, 150, 172], pointUpL: [150, 172, 17, 6], halfOpen: [40, 60, 40, 60], typing: [40, -60, 40, -60]
};
E.POSES = POSES;
function ik(sx, sy, tx, ty, L1, L2, side) {
  // straight arm toward target: returns absolute angles (deg) in our convention
  const dx = tx - sx, dy = ty - sy; const ang = Math.atan2(side * dx, dy) * 180 / Math.PI; // 0=down, + outward
  return [ang, ang];
}
function resolvePose(p, sh, L1, L2) {
  // p: name | array | {point:[x,y], side:'R'|'L', base:'idle'}
  if (typeof p === 'string') return POSES[p].slice();
  if (Array.isArray(p)) return p.slice();
  const base = (POSES[p.base] || POSES.idle).slice();
  if (p.point) {
    const side = p.side || 'R'; const s = side === 'R' ? sh.R : sh.L; const sg = side === 'R' ? 1 : -1;
    const a = ik(s[0], s[1], p.point[0], p.point[1], L1, L2, sg);
    if (side === 'R') { base[2] = a[0] - (p.bend || 8); base[3] = a[1] + (p.bend ? 0 : 4); } else { base[0] = a[0] - (p.bend || 8); base[1] = a[1] + (p.bend ? 0 : 4); }
  }
  return base;
}
// pose keys: [[t, pose], ...] -> blended angles
E.poseAt = (t, keys, sh, L1, L2) => {
  if (!Array.isArray(keys) || typeof keys[0] === 'number' || typeof keys[0] === 'string' || (keys.length && !Array.isArray(keys[0]))) return resolvePose(keys, sh, L1, L2);
  let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
  const cur = resolvePose(keys[i][1], sh, L1, L2);
  if (i === 0 || t < keys[i][0]) return t < keys[0][0] ? cur : cur;
  const prev = resolvePose(keys[i - 1][1], sh, L1, L2); const k = ease.io(clamp((t - keys[i][0]) / 0.32, 0, 1));
  return cur.map((v, j) => lerp(prev[j], v, k));
};
E.keyAt = (t, keys, def) => { if (!Array.isArray(keys)) return keys === undefined ? def : keys; let v = def; for (const k of keys) if (t >= k[0]) v = k[1]; return v; };
function armDir(a, side) { const r = a * Math.PI / 180; return [side * Math.sin(r), Math.cos(r)]; }

// ---------- images ----------
E.img = {};
E.loadImages = (list) => Promise.all(list.map(([k, src]) => new Promise((res, rej) => { const im = new Image(); im.onload = () => { E.img[k] = im; res(); }; im.onerror = rej; im.src = src; })));

// ---------- the channel mascot (rigged from the original artwork, never redrawn) ----------
const RIG = { anchor: [697, 767], neck: [697, 402], shL: [613, 442], shR: [781, 442], hipL: [663, 646], hipR: [734, 646], L1: 100, L2: 110, limbW: 11.5, limb: '#06090f' };
E.RIG = RIG;
function drawHand(ctx, hx, hy, dir, side, w) {
  // original style: line ends, a short thumb stroke branches inward ~24px above the tip
  const bx = hx - dir[0] * 24, by = hy - dir[1] * 24; const inward = -side;
  const ang = Math.atan2(dir[1], dir[0]) + inward * 0.75;
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(ang) * 17, by + Math.sin(ang) * 17); ctx.lineWidth = w * 0.92; ctx.stroke();
}
function limbPath(ctx, a, b, c) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(b[0], b[1], c[0], c[1]); ctx.stroke(); }
E.mascot = (ctx, x, y, s, o = {}, t = 0) => {
  const im = E.img;
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale(s, s); ctx.translate(-RIG.anchor[0], -RIG.anchor[1]);
  const breath = Math.sin(t * 2.2 + (o.ph || 0)) * 1.8;
  let bob = 0; if (o.jump) bob = -Math.abs(Math.sin((t - o.jump) * 7)) * 40 * clamp(1 - (t - o.jump) / 1.6, 0, 1) * (t > o.jump ? 1 : 0);
  if (o.bounce) bob += -Math.abs(Math.sin(t * 6)) * o.bounce;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = RIG.limb; ctx.lineWidth = RIG.limbW;
  // legs
  const walk = o.walk ? Math.sin(t * 9) : 0;
  const legs = [[RIG.hipL, -1, walk], [RIG.hipR, 1, -walk]];
  for (const [hp, sd, w] of legs) {
    const hx = hp[0], hy = hp[1] + bob * 0.3;
    const ax = hx - sd * 6 + w * 26 * -1, ay = 757 + Math.min(0, w) * 10 + bob;
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(hx - sd * 3 + w * 10, (hy + ay) / 2, ax, ay);
    ctx.quadraticCurveTo(ax + sd * 2, ay + 7, ax + sd * 42, ay + 7); ctx.stroke();
  }
  ctx.translate(0, breath * 0.5 + bob);
  // torso
  ctx.drawImage(im.m_torso, 598, 372);
  // arms (resolve pose)
  const sh = { L: [x + (RIG.shL[0] - 697) * s, y + (RIG.shL[1] - 767) * s], R: [x + (RIG.shR[0] - 697) * s, y + (RIG.shR[1] - 767) * s] };
  const ang = E.poseAt(t, o.pose || 'idle', sh, RIG.L1, RIG.L2);
  const hands = {};
  const drawArm = (shp, uA, lA, side) => {
    const d1 = armDir(uA, side), d2 = armDir(lA, side);
    const el = [shp[0] + d1[0] * RIG.L1, shp[1] + d1[1] * RIG.L1]; const hd = [el[0] + d2[0] * RIG.L2, el[1] + d2[1] * RIG.L2];
    // smooth noodle arm: control point pushed to elbow
    ctx.strokeStyle = RIG.limb; ctx.lineWidth = RIG.limbW;
    limbPath(ctx, shp, [el[0] * 1.0, el[1]], hd);
    drawHand(ctx, hd[0], hd[1], d2, side, RIG.limbW);
    return { hd, d2 };
  };
  const swing = (o.idleArms === false) ? 0 : Math.sin(t * 1.7 + (o.ph || 0)) * 1.5;
  const L = drawArm(RIG.shL, ang[0] + swing, ang[1] + swing, -1);
  // head group
  ctx.save();
  const tilt = (o.tilt || 0) + Math.sin(t * 1.3 + (o.ph || 0)) * 1.2 + (o.nod ? Math.sin(t * 8) * 3 * o.nod : 0);
  ctx.translate(RIG.neck[0], RIG.neck[1]); ctx.rotate(tilt * Math.PI / 180); ctx.translate(-RIG.neck[0], -RIG.neck[1]);
  ctx.drawImage(im.m_head, 591, 128);
  drawFace(ctx, o, t);
  ctx.restore();
  const R = drawArm(RIG.shR, ang[2] - swing, ang[3] - swing, 1);
  // held items
  const item = E.keyAt(t, o.item, null);
  if (item === 'stick') { const hd = (o.stickSide === 'L') ? L : R; ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(hd.hd[0] - hd.d2[0] * 30, hd.hd[1] - hd.d2[1] * 30); ctx.lineTo(hd.hd[0] + hd.d2[0] * 260, hd.hd[1] + hd.d2[1] * 260); ctx.stroke(); }
  if (item === 'book') { ctx.save(); ctx.translate(697, 560); E.book(ctx); ctx.restore(); }
  if (item === 'mag') { ctx.save(); ctx.translate(R.hd[0], R.hd[1] - 30); E.icon.mag(ctx, 0, -20, 0.9); ctx.restore(); }
  if (item === 'phone') { ctx.save(); ctx.translate(R.hd[0] - 5, R.hd[1] - 40); ctx.rotate(-0.15); E.rect(ctx, -28, -48, 56, 96, { fill: '#222', w: 4, seed: 3 }); E.rect(ctx, -22, -40, 44, 76, { fill: '#9fd3ff', w: 0 }); ctx.restore(); }
  if (item === 'pen') { ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(R.hd[0], R.hd[1]); ctx.lineTo(R.hd[0] - 30, R.hd[1] + 40); ctx.stroke(); }
  hands.L = L.hd; hands.R = R.hd;
  ctx.restore();
  return hands;
};
function spr(ctx, k, dx = 0, dy = 0, sx = 1, sy = 1, rot = 0) {
  const b = SPR[k]; const im = E.img['m_' + k]; const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  ctx.save(); ctx.translate(cx + dx, cy + dy); if (rot) ctx.rotate(rot * Math.PI / 180); ctx.scale(sx, sy); ctx.drawImage(im, -b.w / 2, -b.h / 2); ctx.restore();
}
const SPR = { brow_l: { x: 626, y: 240, w: 55, h: 23 }, brow_r: { x: 708, y: 240, w: 56, h: 23 }, eye_l: { x: 624, y: 262, w: 57, h: 32 }, eye_r: { x: 708, y: 262, w: 58, h: 32 }, mouth: { x: 650, y: 328, w: 98, h: 38 } };
E.SPR = SPR;
function drawFace(ctx, o, t) {
  const exp = E.keyAt(t, o.exp, 'n');
  const X = EXPS[exp] || EXPS.n;
  // eyes (blink every few seconds)
  const bp = ((t + (o.ph || 0) * 1.7) % 3.9); let blink = bp < 0.14 ? 1 - Math.abs(bp - 0.07) / 0.07 : 0;
  let ey = X.eye === 'closed' ? 0.12 : X.eye === 'squint' ? 0.6 : 1; const es = X.eye === 'wide' ? 1.16 : 1;
  ey = Math.min(ey, 1 - blink * 0.88);
  spr(ctx, 'eye_l', 0, X.eye === 'wide' ? -1 : 0, es, es * ey); spr(ctx, 'eye_r', 0, X.eye === 'wide' ? -1 : 0, es, es * ey);
  // brows
  const b = X.brow; spr(ctx, 'brow_l', b[0], b[1], 1, 1, b[2]); spr(ctx, 'brow_r', b[3], b[4], 1, 1, b[5]);
  // mouth
  let talk = 0; if (o.talk) { const v = E.env(t) * (o.talk === true ? 1 : o.talk); talk = v > 0.14 ? v : 0; }
  const m = X.mouth;
  ctx.lineCap = 'round';
  if (m === 'orig' || m === 'open') {
    spr(ctx, 'mouth');
    const open = Math.max(m === 'open' ? 0.55 : 0, talk * 0.85);
    if (open > 0) mouthOpen(ctx, open);
  } else if (m === 'frown') {
    spr(ctx, 'mouth', 0, 4, 0.9, -0.85);
    if (talk) mouthOpen(ctx, talk * 0.5, true);
  } else if (m === 'o') {
    ctx.fillStyle = '#4a1610'; ctx.strokeStyle = '#3b1d12'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(699, 347, 13 + talk * 3, 15 + talk * 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (m === 'bigO') {
    ctx.fillStyle = '#4a1610'; ctx.strokeStyle = '#3b1d12'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(699, 350, 20, 25, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c85a5a'; ctx.beginPath(); ctx.ellipse(699, 364, 11, 7, 0, 0, Math.PI * 2); ctx.fill();
  } else if (m === 'flat') {
    ctx.strokeStyle = '#4a2414'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(672, 346); ctx.lineTo(726, 345); ctx.stroke();
    if (talk) mouthOpen(ctx, talk * 0.6, false, true);
  } else if (m === 'wavy') {
    ctx.strokeStyle = '#4a2414'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(668, 348);
    for (let i = 0; i <= 8; i++) ctx.lineTo(668 + i * 8, 346 + (i % 2 ? -4 : 3)); ctx.stroke();
  } else if (m === 'grin') {
    spr(ctx, 'mouth');
    ctx.fillStyle = '#4a1610'; ctx.beginPath(); ctx.moveTo(664, 345); ctx.quadraticCurveTo(697, 352, 735, 338); ctx.quadraticCurveTo(708, 380, 664, 345); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(666, 346); ctx.quadraticCurveTo(697, 353, 732, 340); ctx.quadraticCurveTo(700, 360, 666, 346); ctx.fill();
    ctx.strokeStyle = '#3b1d12'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(664, 345); ctx.quadraticCurveTo(697, 352, 735, 338); ctx.quadraticCurveTo(708, 380, 664, 345); ctx.stroke();
  } else if (m === 'smirk') {
    ctx.strokeStyle = '#4a2414'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(672, 349); ctx.quadraticCurveTo(700, 351, 730, 337); ctx.stroke();
  }
  if (X.sweat) { ctx.fillStyle = '#7cc8ff'; ctx.strokeStyle = '#2a7fc0'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(785, 210); ctx.quadraticCurveTo(796, 232, 785, 240); ctx.quadraticCurveTo(774, 232, 785, 210); ctx.fill(); ctx.stroke(); }
}
function mouthOpen(ctx, open, inverted, flat) {
  // open shape hangs under the original smile line, keeping its corners
  const h = 6 + open * 26;
  ctx.save(); ctx.fillStyle = '#4a1610'; ctx.strokeStyle = '#3b1d12'; ctx.lineWidth = 3;
  ctx.beginPath();
  if (flat) { ctx.moveTo(674, 346); ctx.lineTo(724, 345); ctx.quadraticCurveTo(700, 346 + h * 1.6, 674, 346); }
  else if (inverted) { ctx.moveTo(668, 352); ctx.quadraticCurveTo(699, 340, 730, 352); ctx.quadraticCurveTo(699, 352 + h, 668, 352); }
  else { ctx.moveTo(664, 346); ctx.quadraticCurveTo(697, 353, 735, 340); ctx.quadraticCurveTo(708, 352 + h * 1.5, 664, 346); }
  ctx.fill(); ctx.stroke();
  if (open > 0.45 && !flat) { ctx.fillStyle = '#d86b6b'; ctx.beginPath(); ctx.ellipse(702, 350 + h * 0.62, 13, 5 + open * 3, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
// expressions: brow = [dxL, dyL, rotL, dxR, dyR, rotR]
const EXPS = {
  n: { eye: 'open', brow: [0, 0, 0, 0, 0, 0], mouth: 'orig' },
  happy: { eye: 'open', brow: [0, -3, -3, 0, -3, 3], mouth: 'orig' },
  grin: { eye: 'squint', brow: [0, -4, -4, 0, -4, 4], mouth: 'grin' },
  laugh: { eye: 'closed', brow: [0, -5, -4, 0, -5, 4], mouth: 'grin' },
  surprised: { eye: 'wide', brow: [0, -9, 0, 0, -9, 0], mouth: 'o' },
  shock: { eye: 'wide', brow: [0, -11, 0, 0, -11, 0], mouth: 'bigO' },
  confused: { eye: 'open', brow: [0, -9, -6, 0, 2, -8], mouth: 'wavy' },
  skeptic: { eye: 'open', brow: [0, 2, 6, 0, -9, -4], mouth: 'flat' },
  sad: { eye: 'open', brow: [0, -2, -10, 0, -2, 10], mouth: 'frown' },
  worried: { eye: 'wide', brow: [0, -4, -12, 0, -4, 12], mouth: 'wavy', sweat: true },
  angry: { eye: 'squint', brow: [2, 3, 14, -2, 3, -14], mouth: 'frown' },
  serious: { eye: 'open', brow: [1, 2, 7, -1, 2, -7], mouth: 'flat' },
  determined: { eye: 'squint', brow: [1, 2, 9, -1, 2, -9], mouth: 'smirk' },
  smirk: { eye: 'open', brow: [0, -2, 0, 0, -7, -3], mouth: 'smirk' },
  talk: { eye: 'open', brow: [0, -2, 0, 0, -2, 0], mouth: 'open' },
  awkward: { eye: 'open', brow: [0, -3, -8, 0, -3, 8], mouth: 'flat', sweat: true },
  wink: { eye: 'open', brow: [0, -3, 0, 0, -3, 0], mouth: 'smirk' }
};
E.EXPS = EXPS;
E.book = (ctx) => { E.rect(ctx, -70, -50, 140, 100, { fill: '#c0392b', w: 5, seed: 8 }); E.line(ctx, [[0, -50], [0, 50]], { w: 4 }); E.line(ctx, [[-50, -20], [-15, -20]], { w: 3, c: '#fff' }); E.line(ctx, [[15, -20], [50, -20]], { w: 3, c: '#fff' }); };

// ---------- hand-drawn stickmen (extra characters) ----------
// o: {skin, hair:{style,color}, glasses, beard, outfit:{type,color,tie}, exp, pose, talk, seed, look}
E.stick = (ctx, x, y, s, o = {}, t = 0) => {
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale(s * (o.flip ? -1 : 1), s);
  const sd = o.seed || 11; const breath = Math.sin(t * 2.4 + sd) * 1.5;
  let bob = 0; if (o.jump) { const q = t - o.jump; if (q > 0 && q < 1.4) bob = -Math.abs(Math.sin(q * 7)) * 35 * (1 - q / 1.4); }
  if (o.bounce) bob -= Math.abs(Math.sin(t * 7 + sd)) * o.bounce;
  const lw = 6.5; const hipY = -125 + bob, neckY = -235 + breath + bob, headR = o.headR || 56, headY = neckY - headR + 6;
  const walk = o.walk ? Math.sin(t * 10 + sd) : 0;
  // legs
  const legW = o.outfit && o.outfit.type === 'dress' ? 14 : 22;
  E.line(ctx, [[0, hipY], [-legW - walk * 22, -60 + bob * 0.5], [-legW - 6 - walk * 30, 0]], { w: lw, seed: sd + 1, amp: 1 });
  E.line(ctx, [[0, hipY], [legW + walk * 22, -60 + bob * 0.5], [legW + 6 + walk * 30, 0]], { w: lw, seed: sd + 2, amp: 1 });
  E.line(ctx, [[-legW - 6 - walk * 30, 0], [-legW - 24 - walk * 30, 1]], { w: lw, seed: sd + 3, amp: 0.4 });
  E.line(ctx, [[legW + 6 + walk * 30, 0], [legW + 24 + walk * 30, 1]], { w: lw, seed: sd + 4, amp: 0.4 });
  // body
  const of = o.outfit || {};
  if (of.type === 'jacket' || of.type === 'leather' || of.type === 'blazer' || of.type === 'trench') {
    const col = of.type === 'leather' ? '#151515' : of.color || '#2d3748';
    const wTop = of.type === 'trench' ? 30 : 27, wBot = of.type === 'trench' ? 42 : 33, bot = of.type === 'trench' ? hipY + 45 : hipY + 6;
    E.shape(ctx, [[-wTop, neckY + 14], [wTop, neckY + 14], [wBot, bot], [-wBot, bot]], { fill: col, w: 5, seed: sd + 5, round: false });
    if (of.shirt !== false) E.shape(ctx, [[-9, neckY + 12], [9, neckY + 12], [0, neckY + 48]], { fill: of.shirt || '#fff', w: 3, seed: sd + 6 });
    if (of.tie) E.shape(ctx, [[-5, neckY + 16], [5, neckY + 16], [7, neckY + 62], [0, neckY + 72], [-7, neckY + 62]], { fill: of.tie, w: 3, seed: sd + 7 });
    if (of.type === 'leather') { E.line(ctx, [[-2, neckY + 40], [-6, bot - 4]], { w: 3, c: '#555' }); E.line(ctx, [[-14, neckY + 16], [-4, neckY + 44]], { w: 3, c: '#555' }); E.line(ctx, [[14, neckY + 16], [4, neckY + 44]], { w: 3, c: '#555' }); }
  } else if (of.type === 'dress') {
    E.shape(ctx, [[-14, neckY + 12], [14, neckY + 12], [40, hipY + 40], [-40, hipY + 40]], { fill: of.color || '#9b59b6', w: 5, seed: sd + 5 });
  } else if (of.type === 'shirt') {
    E.shape(ctx, [[-22, neckY + 12], [22, neckY + 12], [26, hipY + 4], [-26, hipY + 4]], { fill: of.color || '#4a90d9', w: 5, seed: sd + 5 });
  } else {
    E.line(ctx, [[0, neckY], [0, hipY]], { w: lw, seed: sd + 5, amp: 1.2 });
    if (of.tie) E.shape(ctx, [[-6, neckY + 8], [6, neckY + 8], [9, neckY + 62], [0, neckY + 74], [-9, neckY + 62]], { fill: of.tie, w: 3.5, seed: sd + 7 });
  }
  // arms
  const jx = (of.type === 'jacket' || of.type === 'leather' || of.type === 'blazer') ? 24 : of.type === 'trench' ? 27 : of.type === 'shirt' ? 19 : of.type === 'dress' ? 11 : 3;
  const sh = { L: [x - jx * s, y + (neckY + 22) * s], R: [x + jx * s, y + (neckY + 22) * s] };
  const ang = E.poseAt(t, o.pose || 'rest', sh, 62, 62);
  const sw = Math.sin(t * 1.9 + sd) * 2;
  const hands = {};
  const jk = (of.type === 'jacket' || of.type === 'leather' || of.type === 'blazer') ? 24 : of.type === 'trench' ? 27 : of.type === 'shirt' ? 19 : of.type === 'dress' ? 11 : 3;
  const arm = (side, uA, lA) => {
    const d1 = armDir(uA, side), d2 = armDir(lA, side); const sx = side * jk, sy = neckY + 22;
    const el = [sx + d1[0] * 62, sy + d1[1] * 62], hd = [el[0] + d2[0] * 60, el[1] + d2[1] * 60];
    E.line(ctx, [[sx, sy], el, hd], { w: lw, seed: sd + 9 + side, amp: 0.9 });
    return { hd: [hd[0], hd[1]], d2 };
  };
  const AL = arm(-1, ang[0] + sw, ang[1] + sw), AR = arm(1, ang[2] - sw, ang[3] - sw);
  if (o.stick) { const A = o.stickSide === 'L' ? AL : AR; E.line(ctx, [[A.hd[0] - A.d2[0] * 14, A.hd[1] - A.d2[1] * 14], [A.hd[0] + A.d2[0] * 150, A.hd[1] + A.d2[1] * 150]], { w: 5, c: '#7a4a22', amp: 0.3 }); }
  // head
  ctx.save(); ctx.translate(0, headY); ctx.rotate(((o.tilt || 0) + Math.sin(t * 1.4 + sd) * 1.5) * Math.PI / 180);
  E.stickHead(ctx, headR, o, t);
  ctx.restore();
  ctx.restore();
  hands.L = [x + AL.hd[0] * s * (o.flip ? -1 : 1), y + AL.hd[1] * s]; hands.R = [x + AR.hd[0] * s * (o.flip ? -1 : 1), y + AR.hd[1] * s];
  hands.head = [x, y + headY * s];
  return hands;
};
E.stickHead = (ctx, r, o, t) => {
  const sd = o.seed || 11; const hair = o.hair || {}; const hc = hair.color || '#1b1b1f';
  // back hair layers
  if (hair.style === 'bob' || hair.style === 'long') { E.shape(ctx, [[-r * 1.12, -r * 0.2], [-r * 1.0, -r * 1.05], [0, -r * 1.3], [r * 1.0, -r * 1.05], [r * 1.12, -r * 0.2], [r * 1.05, hair.style === 'long' ? r * 1.25 : r * 0.75], [-r * 1.05, hair.style === 'long' ? r * 1.25 : r * 0.75]], { fill: hc, w: 4.5, seed: sd + 20, round: true }); }
  if (hair.style === 'bun') { E.circ(ctx, 0, -r * 1.12, r * 0.38, { fill: hc, w: 4.5, seed: sd + 21 }); }
  if (hair.style === 'curly') { for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; E.circ(ctx, Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95 - 6, r * 0.32, { fill: hc, w: 4, seed: sd + 30 + i }); } }
  // face
  E.circ(ctx, 0, 0, r, { fill: o.skin || C.skin1, w: 5.5, seed: sd + 22, ry: r * (o.headSquash || 1.02) });
  // front hair
  if (hair.style === 'spiky' || hair.style === 'messy' || !hair.style) {
    for (let i = 0; i < 9; i++) { const a = -2.6 + i * 0.27; const bx = Math.cos(a) * r * 0.92, by = Math.sin(a) * r * 0.92; E.line(ctx, [[bx, by], [bx * 1.18 + (E.rand(i, sd) - 0.5) * 12, by * 1.2 - 10 - E.rand(i + 9, sd) * 10]], { w: 7, c: hc, seed: sd + i }); }
    E.shape(ctx, [[-r * 0.85, -r * 0.45], [-r * 0.5, -r * 0.95], [r * 0.4, -r * 1.0], [r * 0.9, -r * 0.5], [r * 0.3, -r * 0.7], [-r * 0.2, -r * 0.62]], { fill: hc, w: 3, c: hc, seed: sd + 23, round: true });
  } else if (hair.style === 'side' || hair.style === 'grey') {
    E.shape(ctx, [[-r * 0.98, -r * 0.1], [-r * 0.9, -r * 0.75], [-r * 0.2, -r * 1.07], [r * 0.7, -r * 0.85], [r * 0.98, -r * 0.25], [r * 0.6, -r * 0.6], [-r * 0.3, -r * 0.65], [-r * 0.75, -r * 0.35]], { fill: hc, w: 4, seed: sd + 24, round: true });
  } else if (hair.style === 'swoop') {
    E.shape(ctx, [[-r * 1.05, -r * 0.2], [-r * 0.95, -r * 0.8], [-r * 0.1, -r * 1.15], [r * 0.9, -r * 0.95], [r * 1.25, -r * 0.55], [r * 0.85, -r * 0.5], [r * 0.2, -r * 0.62], [-r * 0.55, -r * 0.45], [-r * 0.85, -r * 0.05]], { fill: hc, w: 4, seed: sd + 25, round: true });
  } else if (hair.style === 'bald') {
    E.shape(ctx, [[-r * 1.0, -r * 0.05], [-r * 0.98, -r * 0.5], [-r * 0.75, -r * 0.45], [-r * 0.82, 0.05 * r]], { fill: hc, w: 3, seed: sd + 26, round: true });
    E.shape(ctx, [[r * 1.0, -r * 0.05], [r * 0.98, -r * 0.5], [r * 0.75, -r * 0.45], [r * 0.82, 0.05 * r]], { fill: hc, w: 3, seed: sd + 27, round: true });
  } else if (hair.style === 'buzz') {
    E.arc(ctx, 0, 0, r * 0.97, Math.PI * 1.08, Math.PI * 1.92, { w: 10, c: hc });
  } else if (hair.style === 'bob' || hair.style === 'long') {
    E.shape(ctx, [[-r * 0.95, -r * 0.2], [-r * 0.6, -r * 0.95], [r * 0.3, -r * 1.02], [r * 0.95, -r * 0.35], [r * 0.4, -r * 0.62], [-r * 0.3, -r * 0.55]], { fill: hc, w: 3, seed: sd + 28, round: true });
  } else if (hair.style === 'bun') {
    E.arc(ctx, 0, 0, r * 0.96, Math.PI * 1.05, Math.PI * 1.95, { w: 11, c: hc });
  } else if (hair.style === 'cap') {
    E.shape(ctx, [[-r * 0.95, -r * 0.35], [-r * 0.7, -r * 1.0], [r * 0.7, -r * 1.0], [r * 0.95, -r * 0.35]], { fill: hair.color || '#2b4c7e', w: 4.5, seed: sd + 29, round: true });
    E.shape(ctx, [[-r * 0.2, -r * 0.4], [r * 1.35, -r * 0.42], [r * 1.3, -r * 0.28], [-r * 0.2, -r * 0.3]], { fill: hair.color || '#2b4c7e', w: 4, seed: sd + 31 });
    if (hair.badge) E.circ(ctx, 0, -r * 0.7, r * 0.15, { fill: hair.badge, w: 2.5 });
  }
  if (o.hat === 'fedora') { E.shape(ctx, [[-r * 1.35, -r * 0.55], [r * 1.35, -r * 0.55], [r * 1.2, -r * 0.42], [-r * 1.2, -r * 0.42]], { fill: '#3a2f28', w: 4 }); E.shape(ctx, [[-r * 0.75, -r * 0.55], [-r * 0.65, -r * 1.25], [r * 0.65, -r * 1.25], [r * 0.75, -r * 0.55]], { fill: '#3a2f28', w: 4, round: true }); }
  // face features
  const exp = E.keyAt(t, o.exp, 'n'); const lx = (o.look || 0) * 6;
  const bp = ((t + sd * 0.37) % 4.3); const blink = bp < 0.13;
  const ey = -r * 0.05, ex = r * 0.34;
  if (exp === 'shock' || exp === 'surprised' || exp === 'wide' || exp === 'worried') {
    for (const sx of [-1, 1]) { E.circ(ctx, sx * ex + lx, ey, r * 0.22, { fill: '#fff', w: 3.5, seed: sd + sx }); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(sx * ex + lx, ey + 2, r * 0.08, 0, 7); ctx.fill(); }
  } else if (exp === 'happy' || exp === 'laugh' || blink) {
    for (const sx of [-1, 1]) E.arc(ctx, sx * ex, ey + (blink ? 0 : 3), r * 0.13, Math.PI * (blink ? 0.1 : 1.15), Math.PI * (blink ? 0.9 : 1.85), { w: 4.5 });
  } else {
    ctx.fillStyle = INK; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * ex + lx, ey, r * 0.085, r * 0.105, 0, 0, 7); ctx.fill(); }
  }
  // brows
  const bt = { n: [0, 0], angry: [0.35, 4], sad: [-0.35, 0], worried: [-0.35, -6], surprised: [0, -10], shock: [0, -12], skeptic: [0.25, 0], confused: [-0.2, -6], happy: [0, -4] }[exp] || [0, 0];
  if (exp !== 'n' || o.brows) for (const sx of [-1, 1]) { const by = ey - r * 0.32 + bt[1] + (exp === 'skeptic' && sx > 0 ? -8 : 0); const tilt = bt[0] * sx; E.line(ctx, [[sx * ex - 11, by - tilt * 14 * -1], [sx * ex + 11, by + tilt * 14 * -1]].map(p => [p[0], p[1]]), { w: 4.5, seed: sd + 40 + sx }); }
  // glasses / beard
  if (o.glasses === 'round' || o.glasses === 'square') { for (const sx of [-1, 1]) { if (o.glasses === 'round') E.circ(ctx, sx * ex, ey, r * 0.25, { w: 3.5, seed: sd + 50 + sx }); else E.rect(ctx, sx * ex - r * 0.26, ey - r * 0.18, r * 0.52, r * 0.36, { w: 3.5, seed: sd + 50 + sx }); } E.line(ctx, [[-ex + r * 0.25, ey], [ex - r * 0.25, ey]], { w: 3 }); }
  if (o.glasses === 'shades') { for (const sx of [-1, 1]) E.shape(ctx, [[sx * ex - r * 0.3, ey - r * 0.14], [sx * ex + r * 0.3, ey - r * 0.14], [sx * ex + r * 0.24, ey + r * 0.16], [sx * ex - r * 0.24, ey + r * 0.16]], { fill: '#111', w: 3, round: true }); E.line(ctx, [[-ex + r * 0.3, ey - 4], [ex - r * 0.3, ey - 4]], { w: 4 }); }
  if (o.beard) E.shape(ctx, [[-r * 0.8, r * 0.15], [-r * 0.55, r * 0.75], [0, r * 1.02], [r * 0.55, r * 0.75], [r * 0.8, r * 0.15], [r * 0.4, r * 0.5], [-r * 0.4, r * 0.5]], { fill: o.beard, w: 3.5, round: true, seed: sd + 60 });
  if (o.blush) { ctx.fillStyle = 'rgba(255,120,120,0.35)'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * r * 0.55, r * 0.25, r * 0.14, r * 0.08, 0, 0, 7); ctx.fill(); } }
  // mouth
  let talk = 0; if (o.talk) { const v = E.env(t) * (o.talk === true ? 1 : o.talk); talk = v > 0.15 ? v : 0; }
  const my = r * 0.42 + (o.beard ? -4 : 0);
  if (talk > 0 || exp === 'shock' || exp === 'surprised' || exp === 'laugh') {
    const h = exp === 'shock' ? r * 0.28 : exp === 'surprised' ? r * 0.18 : 4 + talk * r * 0.3;
    E.ell(ctx, 0, my, exp === 'laugh' ? r * 0.3 : r * 0.17, h, { fill: '#5a1a14', w: 4, seed: sd + 70 });
  } else if (exp === 'sad' || exp === 'angry' || exp === 'worried') {
    E.arc(ctx, 0, my + r * 0.18, r * 0.24, Math.PI * 1.2, Math.PI * 1.8, { w: 4.5 });
  } else if (exp === 'skeptic' || exp === 'flat' || exp === 'confused') {
    E.line(ctx, [[-r * 0.2, my], [r * 0.2, my + (exp === 'confused' ? 5 : 0)]], { w: 4.5, amp: exp === 'confused' ? 3 : 0.5 });
  } else {
    E.arc(ctx, 0, my - r * 0.18, r * 0.3, Math.PI * 0.2, Math.PI * 0.8, { w: 4.5 });
  }
};
// Named cast (unique looks, consistent through the video)
E.CAST = {
  jensen: { skin: '#e9c09a', hair: { style: 'side', color: '#2a2a2a' }, outfit: { type: 'leather', shirt: '#151515' }, seed: 21, glasses: null },
  kress: { skin: '#f4cfb0', hair: { style: 'bob', color: '#c9a25b' }, outfit: { type: 'blazer', color: '#5b4b8a', shirt: '#fff' }, seed: 33 },
  jones: { skin: '#f0c8a8', hair: { style: 'bald', color: '#e6e6e6' }, glasses: 'round', outfit: { type: 'jacket', color: '#6b7280', tie: '#1e3a8a' }, seed: 44 },
  trump: { skin: '#f4b27c', hair: { style: 'swoop', color: '#f2c94c' }, outfit: { type: 'jacket', color: '#1f2a5a', tie: '#d7263d' }, seed: 55 },
  bessent: { skin: '#f2cfb3', hair: { style: 'grey', color: '#b8b8b8' }, glasses: 'square', outfit: { type: 'jacket', color: '#1e40af', tie: '#9ca3af' }, seed: 66 },
  vance: { skin: '#f1c7a5', hair: { style: 'side', color: '#3b2a1e' }, beard: '#3b2a1e', outfit: { type: 'jacket', color: '#1f2937', tie: '#2563eb' }, seed: 77 },
  ives: { skin: '#f1c7a5', hair: { style: 'spiky', color: '#5b3a1e' }, outfit: { type: 'jacket', color: '#111827', tie: '#f59e0b' }, glasses: null, seed: 88 },
  analyst: { skin: '#d9a77f', hair: { style: 'buzz', color: '#222' }, glasses: 'square', outfit: { type: 'shirt', color: '#60a5fa' }, seed: 99 },
  spy: { skin: '#f0cfb5', hair: { style: 'long', color: '#111' }, glasses: 'shades', outfit: { type: 'trench', color: '#a3876a' }, seed: 101 },
  customs: { skin: '#e7bf98', hair: { style: 'cap', color: '#2f5d3a', badge: '#ffde00' }, outfit: { type: 'shirt', color: '#4d7c57' }, seed: 111 },
  trader: { skin: '#e2b68e', hair: { style: 'messy', color: '#1f1f1f' }, outfit: { type: 'shirt', color: '#f97316' }, seed: 121 },
  lawyer: { skin: '#c98e65', hair: { style: 'grey', color: '#2b2b2b' }, glasses: 'round', outfit: { type: 'jacket', color: '#374151', tie: '#7c3aed' }, seed: 131 },
  investor: { skin: '#f6c9a3', hair: { style: 'spiky', color: '#3a2a1a' }, outfit: { tie: '#2f9e44' }, seed: 141 },
  investor2: { skin: '#9c6a48', hair: { style: 'curly', color: '#1b1b1b' }, outfit: { tie: '#d7263d' }, seed: 151 },
  investor3: { skin: '#f3d2b8', hair: { style: 'bun', color: '#a0522d' }, outfit: { type: 'dress', color: '#e76f51' }, seed: 161 },
  employee: { skin: '#e8b48d', hair: { style: 'messy', color: '#222' }, outfit: { type: 'shirt', color: '#76b900' }, seed: 171 },
  pm: { skin: '#e9c4a0', hair: { style: 'side', color: '#7a5230' }, glasses: 'round', outfit: { type: 'jacket', color: '#14532d', tie: '#fbbf24' }, seed: 181 },
  official: { skin: '#f0c9a6', hair: { style: 'side', color: '#555' }, outfit: { type: 'jacket', color: '#334155', tie: '#b91c1c' }, seed: 191 },
  board1: { skin: '#f2cdb0', hair: { style: 'grey', color: '#9ca3af' }, outfit: { type: 'jacket', color: '#374151', tie: '#1d4ed8' }, seed: 201 },
  board2: { skin: '#c98e65', hair: { style: 'bun', color: '#222' }, outfit: { type: 'blazer', color: '#7f1d1d' }, glasses: 'round', seed: 211 },
  board3: { skin: '#e8b48d', hair: { style: 'buzz', color: '#444' }, outfit: { type: 'jacket', color: '#1e293b', tie: '#16a34a' }, seed: 221 },
  board4: { skin: '#f6d5bd', hair: { style: 'bob', color: '#6b4226' }, outfit: { type: 'blazer', color: '#0e7490' }, seed: 231 },
  fan: { skin: '#f0c08f', hair: { style: 'spiky', color: '#8b4513' }, outfit: { type: 'shirt', color: '#e11d48' }, seed: 241 }
};
E.cast = (ctx, name, x, y, s, extra, t) => E.stick(ctx, x, y, s, Object.assign({}, E.CAST[name], extra || {}), t);

// name tag (hand-drawn label under/over characters)
E.tag = (ctx, s, x, y, o = {}) => {
  const sz = o.sz || 34; const w = E.measure(ctx, s, 'hand', sz) + 30;
  E.rect(ctx, x - w / 2, y - sz * 0.75, w, sz * 1.5, { fill: o.fill || '#fff', w: 3.5, seed: (s.length * 7) | 0 });
  E.txt(ctx, s, x, y + 2, { sz, c: o.c || INK });
};
// speech bubble
E.bubble = (ctx, x, y, w, h, tx, ty, lines, o = {}) => {
  ctx.save();
  const pts = [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]];
  E.ell(ctx, x, y, w / 2, h / 2, { fill: o.fill || '#fff', w: 4.5, seed: o.seed || 13 });
  const bx = lerp(x, tx, 0.0), by = y + h / 2 * 0.8; const dx = tx - x;
  ctx.beginPath(); ctx.moveTo(x + dx * 0.18 - 16, y + h * 0.42); ctx.lineTo(tx, ty); ctx.lineTo(x + dx * 0.18 + 16, y + h * 0.42); ctx.fillStyle = o.fill || '#fff'; ctx.fill(); ctx.lineWidth = 4.5; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.fillStyle = o.fill || '#fff'; ctx.beginPath(); ctx.ellipse(x + dx * 0.18, y + h * 0.36, 22, 9, 0, 0, 7); ctx.fill();
  const L = Array.isArray(lines) ? lines : [lines]; const sz = o.sz || 40;
  L.forEach((s, i) => E.txt(ctx, s, x, y + (i - (L.length - 1) / 2) * sz * 1.05, { sz, f: o.f || 'hand', c: o.c || INK, reveal: o.reveal }));
  ctx.restore();
};
// chalkboard
E.board = (ctx, x, y, w, h, o = {}) => {
  E.rect(ctx, x - 22, y - 22, w + 44, h + 44, { fill: C.wood, w: 5, seed: 15 });
  E.rect(ctx, x, y, w, h, { fill: o.color || C.board, w: 4, seed: 16 });
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.globalAlpha = 0.07; ctx.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(x + w * E.rand(i, 3), y + h * E.rand(i, 4), 90, 22, 0.3, 0, 7); ctx.fill(); } ctx.restore();
};
E.chalk = (ctx, s, x, y, o = {}) => E.txt(ctx, s, x, y, Object.assign({ f: 'hand', c: '#f8f8f0', sz: 64 }, o));

// generic "document / article card" (clean, sourced, not mimicking any outlet's branding)
E.doc = (ctx, x, y, w, h, o, t) => {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(x + 8, y + 10, w, h);
  ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = '#d4d4d8'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
  let cy = y + 46;
  if (o.source) { ctx.fillStyle = o.srcColor || '#b91c1c'; ctx.fillRect(x + 36, y + 28, 8, 30); E.txt(ctx, o.source, x + 56, y + 44, { f: 'sans', sz: 24, wt: 800, al: 'left', c: '#27272a' }); if (o.date) E.txt(ctx, o.date, x + w - 36, y + 44, { f: 'sans', sz: 20, wt: 400, al: 'right', c: '#71717a' }); cy = y + 96; ctx.fillStyle = '#e4e4e7'; ctx.fillRect(x + 36, y + 72, w - 72, 2); }
  if (o.title) { const tl = E.wrap(ctx, o.title, 'serif', o.tsz || 40, w - 72, 900); tl.forEach((s, i) => E.txt(ctx, s, x + 36, cy + 22 + i * (o.tsz || 40) * 1.25, { f: 'serif', sz: o.tsz || 40, wt: 900, al: 'left', c: '#18181b' })); cy += tl.length * (o.tsz || 40) * 1.25 + 30; }
  const bs = o.bsz || 27;
  (o.lines || []).forEach((ln) => {
    const txt = typeof ln === 'string' ? ln : ln.text; const parts = E.wrap(ctx, txt, 'sans', bs, w - 72 - (ln.bullet ? 30 : 0), ln.bold ? 600 : 400);
    parts.forEach((p, j) => {
      const lx = x + 36 + (ln.bullet ? 30 : 0);
      if (ln.hl && t !== undefined) {
        const pw = E.measure(ctx, p, 'sans', bs, ln.bold ? 600 : 400);
        const t0 = ln.hl[1] + j * 0.35; E.hl(ctx, lx - 3, cy - bs * 0.72, pw + 6, bs * 1.38, ln.hl[0], clamp((t - t0) / 0.45, 0, 1));
      }
      if (ln.bullet && j === 0) { ctx.fillStyle = '#3f3f46'; ctx.beginPath(); ctx.arc(x + 46, cy, 5, 0, 7); ctx.fill(); }
      E.txt(ctx, p, lx, cy, { f: 'sans', sz: bs, wt: ln.bold ? 600 : 400, al: 'left', c: ln.c || '#27272a' });
      cy += bs * 1.45;
    });
    cy += ln.gap || 10;
  });
  if (o.foot) E.txt(ctx, o.foot, x + 36, y + h - 26, { f: 'sans', sz: 18, al: 'left', c: '#a1a1aa' });
  ctx.restore();
};
// quote card
E.quote = (ctx, x, y, w, who, text, t, t0, o = {}) => {
  const sz = o.sz || 44; const lines = E.wrap(ctx, text, 'serif', sz, w - 110, 700); const h = lines.length * sz * 1.35 + 120 + (who ? 30 : 0);
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(x + 8, y + 10, w, h); ctx.fillStyle = o.bg || '#fff'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = '#d4d4d8'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = o.accent || C.nv; ctx.fillRect(x, y, 10, h);
  E.txt(ctx, '“', x + 52, y + 62, { f: 'serif', sz: 110, c: o.accent || C.nv });
  lines.forEach((s, i) => { const ly = y + 82 + i * sz * 1.35; if (o.hl !== false && t !== undefined) { const pw = E.measure(ctx, s, 'serif', sz, 700); E.hl(ctx, x + 80, ly - sz * 0.7, pw + 8, sz * 1.35, o.hlc || C.hlY, clamp((t - t0 - 0.3 - i * 0.45) / 0.5, 0, 1)); } E.txt(ctx, s, x + 84, ly, { f: 'serif', sz, wt: 700, al: 'left', c: '#18181b' }); });
  if (who) E.txt(ctx, '— ' + who, x + w - 40, y + h - 40, { f: 'sans', sz: 26, wt: 600, al: 'right', c: '#52525b' });
  ctx.restore(); return h;
};
// stamp
E.stamp = (ctx, s, x, y, t, t0, o = {}) => {
  if (t < t0) return; const k = clamp((t - t0) / 0.22, 0, 1); const sc = lerp(2.2, 1, ease.out(k)); const sz = o.sz || 70; const col = o.c || C.red;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot === undefined ? -0.12 : o.rot); ctx.scale(sc, sc); ctx.globalAlpha *= k;
  const w = E.measure(ctx, s, 'kalam', sz) + 50; E.rect(ctx, -w / 2, -sz * 0.75, w, sz * 1.45, { w: 7, c: col, seed: 17, fill: o.fill });
  E.txt(ctx, s, 0, 4, { f: 'kalam', sz, c: col }); ctx.restore();
};

// ---------- charts ----------
E.chartFrame = (ctx, x, y, w, h, o = {}) => {
  ctx.save(); ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = '#d4d4d8'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
  if (o.title) E.txt(ctx, o.title, x + 30, y + 40, { f: 'sans', sz: 28, wt: 800, al: 'left', c: '#18181b' });
  if (o.sub) E.txt(ctx, o.sub, x + 30, y + 74, { f: 'sans', sz: 20, al: 'left', c: '#71717a' });
  const px = x + 90, py = y + (o.title ? 110 : 40), pw = w - 130, ph = h - (o.title ? 110 : 40) - 60;
  ctx.strokeStyle = '#ececf0'; ctx.lineWidth = 1.5;
  const n = o.grid || 4; for (let i = 0; i <= n; i++) { const gy = py + ph * i / n; ctx.beginPath(); ctx.moveTo(px, gy); ctx.lineTo(px + pw, gy); ctx.stroke(); if (o.ymax !== undefined) E.txt(ctx, (o.yfmt || (v => v))(lerp(o.ymax, o.ymin || 0, i / n)), px - 14, gy, { f: 'sans', sz: 18, al: 'right', c: '#71717a' }); }
  (o.xlabels || []).forEach((l, i, arr) => E.txt(ctx, l, px + pw * (arr.length === 1 ? 0.5 : i / (arr.length - 1)), py + ph + 30, { f: 'sans', sz: 18, c: '#71717a' }));
  if (o.foot) E.txt(ctx, o.foot, x + 30, y + h - 18, { f: 'sans', sz: 15, al: 'left', c: '#a1a1aa' });
  ctx.restore(); return { px, py, pw, ph };
};
E.series = (ctx, R, data, o = {}) => {
  // data: [[x01,y(value)],...]; o.ymin,o.ymax
  const prog = o.prog === undefined ? 1 : o.prog; const pts = data.map(d => [R.px + d[0] * R.pw, R.py + R.ph * (1 - (d[1] - o.ymin) / (o.ymax - o.ymin))]);
  const n = pts.length; const cut = prog * (n - 1); const out = [];
  for (let i = 0; i < n; i++) { if (i <= cut) out.push(pts[i]); else { const a = pts[i - 1], b = pts[i], f = cut - (i - 1); out.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f)]); break; } }
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = o.c || C.green; ctx.lineWidth = o.w || 5; ctx.beginPath(); out.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); ctx.restore();
  return { pts, end: out[out.length - 1] };
};
E.ptAt = (R, x01, v, o) => [R.px + x01 * R.pw, R.py + R.ph * (1 - (v - o.ymin) / (o.ymax - o.ymin))];
// hand-drawn bar
E.bar = (ctx, x, base, w, h, o = {}) => { if (h <= 0.5) { E.line(ctx, [[x, base], [x + w, base]], { w: 5 }); return; } E.rect(ctx, x, base - h, w, h, { fill: o.fill || C.nv, w: 5, seed: o.seed || 19 }); };

// ---------- shots & rendering ----------
E.shots = [];
E.shot = (t0, fn, o = {}) => { E.shots.push(Object.assign({ t0, fn }, o)); };
let sorted = false;
function shotIndex(t) { let lo = 0, hi = E.shots.length - 1, r = 0; while (lo <= hi) { const m = (lo + hi) >> 1; if (E.shots[m].t0 <= t) { r = m; lo = m + 1; } else hi = m - 1; } return r; }
function drawShot(ctx, i, t) {
  const sh = E.shots[i]; const t1 = i + 1 < E.shots.length ? E.shots[i + 1].t0 : E.total + 1; const lt = t - sh.t0; const dur = t1 - sh.t0;
  ctx.save();
  ctx.fillStyle = sh.bg || '#fff'; ctx.fillRect(-10, -10, W + 20, H + 20);
  const z = sh.zoom || [1, 1.04]; const k = clamp(lt / Math.max(dur, 0.1), 0, 1); const zz = lerp(z[0], z[1], ease.io(k));
  const cx = sh.cx === undefined ? W / 2 : sh.cx, cy = sh.cy === undefined ? H / 2 : sh.cy;
  const sk = sh.shakeAt ? E.shake(t, sh.shakeAt, 0.6, 10) : [0, 0];
  ctx.translate(cx + sk[0], cy + sk[1]); ctx.scale(zz, zz); ctx.translate(-cx, -cy);
  sh.fn(ctx, t, lt, dur);
  ctx.restore();
  if (sh.vignette) { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${sh.vignette})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
}
E.render = (ctx, t) => {
  if (!sorted) { E.shots.sort((a, b) => a.t0 - b.t0); sorted = true; }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  const i = shotIndex(t); const sh = E.shots[i]; const lt = t - sh.t0;
  const tr = sh.tr; const td = sh.trd || 0.45;
  if (tr && lt < td && i > 0) {
    const k = ease.io(clamp(lt / td, 0, 1));
    if (tr === 'slide' || tr === 'slideR') { const dir = tr === 'slide' ? 1 : -1; ctx.save(); ctx.translate(-k * W * dir, 0); drawShot(ctx, i - 1, t); ctx.restore(); ctx.save(); ctx.translate((1 - k) * W * dir, 0); drawShot(ctx, i, t); ctx.restore(); }
    else if (tr === 'up') { ctx.save(); ctx.translate(0, -k * H); drawShot(ctx, i - 1, t); ctx.restore(); ctx.save(); ctx.translate(0, (1 - k) * H); drawShot(ctx, i, t); ctx.restore(); }
    else if (tr === 'fade') { drawShot(ctx, i - 1, t); ctx.save(); ctx.globalAlpha = k; drawShot(ctx, i, t); ctx.restore(); }
    else if (tr === 'zoom') { ctx.save(); const s = lerp(1.25, 1, k); ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-W / 2, -H / 2); ctx.globalAlpha = k; drawShot(ctx, i - 1 >= 0 ? i : i, t); ctx.restore(); }
    else drawShot(ctx, i, t);
  } else drawShot(ctx, i, t);
  E.captions(ctx, t);
};

// ---------- captions (word-synced, highlighted like the marker highlights in the doc shots) ----------
const CH = [];
(function buildChunks() {
  let cur = [];
  const flush = () => { if (cur.length) CH.push(cur); cur = []; };
  for (let i = 0; i < TOK.length; i++) {
    const k = TOK[i]; cur.push(i);
    const txt = cur.map(j => TOK[j].t).join(' ');
    const nx = TOK[i + 1];
    const endP = /[.?!,…:;]["”]?$|\.\.\.["”]?$/.test(k.t);
    const gap = nx ? nx.s - k.e : 9;
    const sentEnd = /[.?!]["”]?$/.test(k.t);
    if (!nx || nx.line !== k.line || sentEnd || endP && cur.length >= 2 || cur.length >= 6 || txt.length >= 30 || gap > 0.42 || (/\.\.\.$/.test(k.t))) flush();
  }
  flush();
  CH.forEach((c, i) => { c.s = TOK[c[0]].s - 0.04; const nx = CH[i + 1]; const e = TOK[c[c.length - 1]].e + 0.35; c.e = nx ? Math.min(e, TOK[nx[0]].s - 0.04) : e; });
})();
E.CH = CH;
let chIdx = 0;
E.captions = (ctx, t) => {
  if (E.noCaptions) return;
  let lo = 0, hi = CH.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (CH[m].s <= t) { r = m; lo = m + 1; } else hi = m - 1; }
  if (r < 0) return; const c = CH[r]; if (t > c.e) return;
  const sz = 54; ctx.save(); ctx.font = E.font('cap', sz, 800); ctx.textBaseline = 'middle';
  const words = c.map(j => { let s = TOK[j].t.replace(/\.\.\.$/, '').replace(/…$/, ''); return { s, j }; });
  const sp = ctx.measureText(' ').width; let total = 0; words.forEach(w => { w.w = ctx.measureText(w.s).width; total += w.w; }); total += sp * (words.length - 1);
  let x = W / 2 - total / 2; const y = 1002;
  const k = clamp((t - c.s) / 0.12, 0, 1); ctx.globalAlpha = k;
  for (const w of words) {
    const tk = TOK[w.j]; const active = t >= tk.s - 0.02 && t <= tk.e + 0.05;
    if (active) { ctx.fillStyle = '#ffe14d'; const pad = 8; ctx.beginPath(); ctx.moveTo(x - pad, y - sz * 0.62); ctx.lineTo(x + w.w + pad, y - sz * 0.66); ctx.lineTo(x + w.w + pad - 2, y + sz * 0.6); ctx.lineTo(x - pad + 2, y + sz * 0.62); ctx.closePath(); ctx.fill(); }
    const caps = /[A-Z]{2,}/.test(w.s) && w.s === w.s.toUpperCase() && !/^(CEO|AI|U\.S\.|H20|H200|UPS|CFO|AMD|IDC|S&P|DC)[.,]*$/.test(w.s);
    ctx.lineJoin = 'round'; ctx.lineWidth = 11; ctx.strokeStyle = '#fff'; if (!active) ctx.strokeText(w.s, x, y + 2);
    ctx.fillStyle = caps ? '#d7263d' : '#141414'; ctx.fillText(w.s, x, y + 2);
    x += w.w + sp;
  }
  ctx.restore();
};
})();
