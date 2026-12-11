// Backgrounds for the story's places, painted in the reference film's look: deep perspective, painted skies with layered
// clouds, warm key light with lilac shadows, ink outlines, atmospheric haze, glow and brush texture.
// Each set is painted once (1.25x) and cached; `anim` draws moving parts per frame, `front` draws in front of actors.
import { W, H, mk, clamp, lerp, rng, shade, mix, rgba, rr, ell, poly, smooth, grain, TAU, hash, text } from './lib.js';
import { drawChar, POSE, FACE } from './chars.js';
import { CAST, CROWD } from './cast.js';

const SC = 1.25, INK = '#2b1a24', LILAC = '#5a4a8a';
const cache = new Map();
export function bgCanvas(id, o = {}, blur = false) {
  const key = id + JSON.stringify(o || {}) + (blur ? 'b' + blur : '');
  if (cache.has(key)) { const v = cache.get(key); cache.delete(key); cache.set(key, v); return v; }
  let c;
  if (blur) { const src = bgCanvas(id, o, false); c = mk(src.width, src.height); const x = c.getContext('2d'); x.filter = `blur(${typeof blur === 'number' ? blur : 7}px)`; x.drawImage(src, 0, 0); }
  else {
    c = mk(W * SC, H * SC); const x = c.getContext('2d'); x.scale(SC, SC);
    const B = BG[id] || BG.plain; VP = [960, 470];
    B.paint(x, o || {});
    finish(c, x, B, o || {});
  }
  cache.set(key, c); while (cache.size > 10) cache.delete(cache.keys().next().value);
  return c;
}

// ---------- finishing passes: the "painted" look ----------
function finish(c, x, B, o) {
  if (B.raw) return;
  mottle(x, B.seed ?? 5);
  painterly(c, B.seed ?? 5);
  x.setTransform(SC, 0, 0, SC, 0, 0);
  if (B.people) B.people(x, o); // the cast as extras: added after the brush pass so they are not smeared
  const tn = typeof B.tone === 'function' ? B.tone(o) : B.tone;
  const T = { sh: LILAC, sa: 0.16, lc: '#ffd8a8', la: 0.22, lx: 0.22, ly: 0.05, ...(tn || {}) };
  x.save(); x.globalCompositeOperation = 'soft-light'; x.fillStyle = rgba(T.sh, T.sa * 2); x.fillRect(0, 0, W, H); x.restore();
  if (T.la > 0) { const g = x.createRadialGradient(W * T.lx, H * T.ly, 0, W * T.lx, H * T.ly, W * 1.05); g.addColorStop(0, rgba(T.lc, T.la)); g.addColorStop(0.6, rgba(T.lc, T.la * 0.3)); g.addColorStop(1, rgba(T.lc, 0)); x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore(); }
  bloom(c, B.bloom ?? 0.45);
  x.setTransform(SC, 0, 0, SC, 0, 0);
  grain(x, 0, 0, W, H, 0.17, 'overlay');
}
function mottle(x, seed) {
  const r = rng(seed * 31 + 7); x.save(); x.globalCompositeOperation = 'soft-light';
  for (let i = 0; i < 90; i++) { const px = r() * W, py = r() * H, rad = 80 + r() * 260, light = r() < 0.5; const g = x.createRadialGradient(px, py, 0, px, py, rad); const c = light ? '#fff2d8' : '#3a2a5a'; g.addColorStop(0, rgba(c, 0.16)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2); }
  x.restore();
}
// short oriented brush dabs that sample the painting under them; edges and lettering are left crisp
function painterly(c, seed) {
  const x = c.getContext('2d'), w = c.width, h = c.height; x.setTransform(1, 0, 0, 1, 0, 0);
  const d = x.getImageData(0, 0, w, h).data, r = rng(seed * 17 + 3), n = Math.round((w * h) / 46);
  const L = (k) => d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11;
  for (let i = 0; i < n; i++) {
    const px = (r() * (w - 6)) | 0, py = (r() * (h - 6)) | 0, k = (py * w + px) * 4;
    const gx = L(k + 16) - L(k), gy = L(k + w * 16) - L(k), g = Math.hypot(gx, gy);
    if (g > 14) continue;
    const a = g > 2 ? Math.atan2(gy, gx) + Math.PI / 2 : -0.35 + (r() - 0.5) * 0.9, j = (r() - 0.5) * 18, len = 4 + r() * 9;
    x.fillStyle = `rgba(${clamp(d[k] + j, 0, 255) | 0},${clamp(d[k + 1] + j, 0, 255) | 0},${clamp(d[k + 2] + j * 1.15, 0, 255) | 0},0.5)`;
    x.beginPath(); x.ellipse(px, py, len, 1.6 + r() * 2.2, a, 0, TAU); x.fill();
  }
}
function bloom(c, amt) {
  if (!amt) return;
  const s = mk(c.width / 4, c.height / 4), sx = s.getContext('2d');
  sx.filter = 'brightness(0.62) contrast(2.7) blur(5px)'; sx.drawImage(c, 0, 0, s.width, s.height);
  const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.save(); x.globalCompositeOperation = 'screen'; x.globalAlpha = amt; x.filter = 'blur(6px)'; x.drawImage(s, 0, 0, c.width, c.height); x.restore();
}

// ---------- painting helpers ----------
let VP = [960, 470];
const vp = (x, y) => { VP = [x, y]; };
const toVP = (p, d) => [p[0] + (VP[0] - p[0]) * d, p[1] + (VP[1] - p[1]) * d];
function F(x, path, fill, o = {}) { x.save(); x.beginPath(); path(); x.fillStyle = fill; x.fill(); if (o.line !== false) { x.lineWidth = o.lw ?? 3; x.strokeStyle = o.ink ?? rgba(INK, 0.8); x.lineJoin = 'round'; x.stroke(); } x.restore(); }
function vgrad(x, x0, y0, w, h, stops) { const g = x.createLinearGradient(0, y0, 0, y0 + h); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); x.fillStyle = g; x.fillRect(x0, y0, w, h); }
function glow(x, cx, cy, r, c, a = 0.6, mode = 'screen') { x.save(); x.globalCompositeOperation = mode; const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); x.restore(); }
function mul(x, path, c, a) { x.save(); x.globalCompositeOperation = 'multiply'; x.beginPath(); path(); x.fillStyle = rgba(c, a); x.fill(); x.restore(); }
function strokes(x, x0, y0, w, h, c, n = 200, len = 30, a = 0.18, seed = 1, ang = 0) { const r = rng(seed); x.save(); x.strokeStyle = c; x.lineCap = 'round'; for (let i = 0; i < n; i++) { const px = x0 + r() * w, py = y0 + r() * h, an = ang + (r() - 0.5) * 0.5; x.globalAlpha = a * (0.4 + r() * 0.6); x.lineWidth = 2 + r() * 5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(an) * len * (0.5 + r()), py + Math.sin(an) * len * (0.5 + r()) * 0.6); x.stroke(); } x.restore(); }
// soft ambient-occlusion / contact shadow
function ao(x, cx, cy, rx, ry, a = 0.4) { x.save(); x.translate(cx, cy); x.scale(1, ry / rx); const g = x.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, rgba('#1e1030', a)); g.addColorStop(1, rgba('#1e1030', 0)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, rx, 0, TAU); x.fill(); x.restore(); }
// long cast shadow on the ground (light from the upper left by default)
function castShadow(x, pts, a = 0.3, c = '#2a1a4a') { x.save(); x.globalCompositeOperation = 'multiply'; poly(x, pts); const g = x.createLinearGradient(pts[0][0], pts[0][1], pts[2][0], pts[2][1]); g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, a * 0.35)); x.fillStyle = g; x.fill(); x.restore(); }
// a face lit by a vertical gradient (top lighter, base darker: ambient occlusion near the floor)
function lit(x, path, base, y0, y1, o = {}) { x.save(); x.beginPath(); path(); const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, shade(base, o.hi ?? 0.1)); g.addColorStop(0.55, base); g.addColorStop(1, shade(mix(base, LILAC, 0.15), -(o.lo ?? 0.16))); x.fillStyle = g; x.fill(); if (o.line !== false) { x.lineWidth = o.lw ?? 3; x.strokeStyle = rgba(INK, 0.8); x.lineJoin = 'round'; x.stroke(); } x.restore(); }
// 1-point-perspective box: front face [x0..x1]x[y0..y1], extruded back toward the vanishing point by d
function box(x, x0, y0, x1, y1, d, base, o = {}) {
  const P = (p) => toVP(p, d), tl = [x0, y0], tr = [x1, y0], br = [x1, y1], bl = [x0, y1];
  const top = o.top ?? shade(mix(base, '#ffe8c8', 0.2), 0.12), side = o.side ?? shade(mix(base, LILAC, 0.25), -0.25), bot = shade(mix(base, LILAC, 0.2), -0.35);
  const lw = o.lw ?? 3;
  if (d > 0) {
    if (y0 > VP[1] && o.noTop !== true) F(x, () => poly(x, [tl, tr, P(tr), P(tl)]), top, { lw });
    if (y1 < VP[1] && o.noBot !== true) F(x, () => poly(x, [bl, br, P(br), P(bl)]), bot, { lw });
    if (x1 < VP[0]) F(x, () => poly(x, [tr, br, P(br), P(tr)]), side, { lw });
    if (x0 > VP[0]) F(x, () => poly(x, [tl, bl, P(bl), P(tl)]), side, { lw });
  }
  if (o.front !== false) lit(x, () => x.rect(x0, y0, x1 - x0, y1 - y0), base, y0, y1, { lw, hi: o.hi, lo: o.lo });
}
// cylinder seen from the side (pipes)
function tube(x, x0, y0, x1, y1, base) { x.save(); rr(x, x0, y0, x1 - x0, y1 - y0, (y1 - y0) / 2); const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, shade(base, 0.25)); g.addColorStop(0.35, base); g.addColorStop(1, shade(mix(base, LILAC, 0.3), -0.4)); x.fillStyle = g; x.fill(); x.lineWidth = 3; x.strokeStyle = rgba(INK, 0.8); x.stroke(); x.restore(); }

// ---------- skies ----------
const SKY = {
  day: ['#8b9fd8', '#c9b9de', '#f3d2b4', '#ffe4bc'],
  gold: ['#9a8ad0', '#d8a8c0', '#f8c89a', '#ffe0a8'],
  dusk: ['#3e3478', '#7a5aa6', '#c886a8', '#ffc296'],
  night: ['#0d0b26', '#1d1846', '#3a2a66', '#5a3a78'],
};
const CLOUD = {
  day: ['#efd8e6', '#fff6ee', '#b8a0c8'], gold: ['#f0c0c8', '#fff0dc', '#a888b8'],
  dusk: ['#8a64a8', '#f4b8b8', '#4e3a7a'], night: ['#2e2858', '#5a5090', '#1a163a'],
};
function sky(x, kind, h = H, o = {}) {
  const st = SKY[kind] || kind;
  vgrad(x, 0, 0, W, h, st);
  if (o.sun) { glow(x, o.sun[0], o.sun[1], o.sunR ?? 520, o.sunC ?? '#fff0c8', 0.75); ell(x, o.sun[0], o.sun[1], o.sunS ?? 58, o.sunS ?? 58); x.fillStyle = rgba('#fff8e0', 0.95); x.fill(); }
  if (o.moon) { glow(x, o.moon[0], o.moon[1], 260, '#c8c0ff', 0.35); ell(x, o.moon[0], o.moon[1], 52, 52); x.fillStyle = '#f4f0dc'; x.fill(); ell(x, o.moon[0] + 14, o.moon[1] - 10, 12, 10); x.fillStyle = 'rgba(180,170,160,0.35)'; x.fill(); ell(x, o.moon[0] - 16, o.moon[1] + 14, 8, 7); x.fill(); }
  if (kind === 'night' || o.stars) { const r = rng(o.seed ?? 3); for (let i = 0; i < 140; i++) { ell(x, r() * W, r() * h * 0.8, 0.8 + r() * 1.6, 0.8 + r() * 1.6); x.fillStyle = rgba('#ffffff', 0.3 + r() * 0.6); x.fill(); } }
  if (o.clouds !== false) cloudBands(x, CLOUD[o.cloudKind || kind] || CLOUD.day, o.cloudH ?? h, o.seed ?? 3, o.cloudN ?? 9, o.cloudA ?? 1);
}
// stylized stratified clouds: flat bottoms, bumpy lit tops, a darker belly (reference look)
function cloud(x, cx, cy, w, h, cols, seed, a = 1) {
  const r = rng(seed), n = 4 + ((r() * 4) | 0), bumps = [];
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; bumps.push([cx - w / 2 + u * w + (r() - 0.5) * (w / n) * 0.5, cy - h * (0.2 + 0.6 * Math.sin(Math.PI * u)) * (0.65 + r() * 0.5), (w / n) * (0.6 + r() * 0.35)]); }
  const shape = (dx, dy) => { x.beginPath(); for (const [bx, by, br] of bumps) { x.moveTo(bx + dx + br, by + dy); x.ellipse(bx + dx, by + dy, br, br * 0.6, 0, 0, TAU); } x.rect(cx - w / 2 + dx, cy - h * 0.25 + dy, w, h * 0.5); };
  x.save(); x.globalAlpha = a; x.beginPath(); x.rect(cx - w, cy - h * 4, w * 2, h * 4 + h * 0.08); x.clip();
  shape(0, 0); x.fillStyle = cols[1]; x.fill();
  x.save(); shape(0, 0); x.clip(); shape(w * 0.015, h * 0.16); x.fillStyle = cols[0]; x.fill(); shape(w * 0.02, h * 0.5); x.fillStyle = cols[2]; x.fill(); x.restore();
  x.restore();
}
function cloudBands(x, cols, h, seed, n, a) { const r = rng(seed + 50); for (let i = 0; i < n; i++) { const cy = h * (0.12 + r() * 0.5), w = 260 + r() * 520; cloud(x, r() * W, cy, w, 40 + r() * 60 + w * 0.05, cols, seed + i * 7, a * (0.75 + r() * 0.25)); } }
function hills(x, y, c, amp = 60, seed = 2, step = 180, hz = null) {
  const r = rng(seed); x.save(); x.beginPath(); x.moveTo(0, H); x.lineTo(0, y);
  for (let px = 0; px <= W + step; px += step) x.quadraticCurveTo(px - step / 2, y - amp * r(), px, y - amp * 0.4 * r());
  x.lineTo(W, H); x.closePath(); x.fillStyle = c; x.fill();
  if (hz) { x.clip(); vgrad(x, 0, y - amp, W, amp * 2.2, [rgba(hz, 0.0), rgba(hz, 0.45)]); }
  x.restore();
}
function treeLine(x, y, c, seed, s = 1) { const r = rng(seed); x.save(); x.fillStyle = c; for (let px = -40; px < W + 40; px += 26 * s + r() * 40 * s) { const hh = (50 + r() * 70) * s; ell(x, px, y - hh * 0.5, hh * 0.45, hh * 0.6); x.fill(); } x.fillRect(0, y - 10, W, 40); x.restore(); }

// ---------- ground and floors ----------
function ground(x, y0, far, near, seed = 3, o = {}) {
  vgrad(x, 0, y0, W, H - y0, [far, near]);
  const r = rng(seed); x.save();
  for (let i = 0; i < 260; i++) { const py = y0 + Math.pow(r(), 0.8) * (H - y0), k = (py - y0) / (H - y0), px = r() * W, rw = (20 + r() * 90) * (0.3 + k * 1.4); ell(x, px, py, rw, rw * (0.12 + k * 0.18)); x.fillStyle = rgba(r() < 0.5 ? shade(near, 0.22) : shade(mix(near, LILAC, 0.4), -0.2), 0.16); x.fill(); }
  if (o.grass !== false) { // blades in tufts, larger toward the camera
    x.lineCap = 'round';
    for (let i = 0; i < (o.tufts ?? 170); i++) { const py = y0 + 8 + Math.pow(r(), 0.7) * (H - y0), k = (py - y0) / (H - y0), px = r() * W, hh = (8 + r() * 14) * (0.4 + k * 2.2); const c = r() < 0.5 ? shade(o.blade || near, 0.25) : shade(o.blade || near, -0.25); x.strokeStyle = c; x.lineWidth = 1 + k * 2.4; for (let b = 0; b < 5; b++) { const bx = px + (b - 2) * hh * 0.18; x.beginPath(); x.moveTo(bx, py); x.quadraticCurveTo(bx + (b - 2) * hh * 0.12, py - hh * 0.6, bx + (b - 2) * hh * 0.3 + (r() - 0.5) * hh * 0.3, py - hh); x.stroke(); } }
  }
  if (o.pebbles) for (let i = 0; i < 60; i++) { const py = y0 + r() * (H - y0), k = (py - y0) / (H - y0), px = r() * W, rw = (2 + r() * 5) * (0.5 + k * 2); ell(x, px, py, rw, rw * 0.6); x.fillStyle = rgba('#efe0d0', 0.5); x.fill(); }
  x.restore();
}
// perspective floor: planks or tiles converging on the vanishing point
function floorP(x, y0, c, kind = 'planks', o = {}) {
  vgrad(x, 0, y0, W, H - y0, [shade(mix(c, LILAC, 0.12), 0.06), c, shade(mix(c, LILAC, 0.2), -0.2)]);
  const ink = rgba(shade(c, -0.5), o.lineA ?? 0.4), step = o.step ?? (kind === 'planks' ? 120 : 170);
  const t0 = (y0 - VP[1]) / (H - VP[1]), r = rng(o.seed ?? 4);
  x.save(); x.beginPath(); x.rect(0, y0, W, H - y0); x.clip(); x.strokeStyle = ink; x.lineWidth = 2.5;
  const rays = []; for (let i = -24; i <= 24; i++) rays.push(VP[0] + i * step);
  for (const bx of rays) { x.beginPath(); x.moveTo(VP[0] + (bx - VP[0]) * t0, y0); x.lineTo(bx, H); x.stroke(); }
  const depthY = (z) => VP[1] + (H - VP[1]) / z;
  if (kind === 'tiles') for (let z = 1; z < 14; z *= 1.22) { const y = depthY(z); if (y <= y0) break; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
  else for (let i = 0; i < rays.length - 1; i++) for (let k = 0; k < 4; k++) { const z = 1 + r() * 7, y = depthY(z); if (y <= y0 + 4) continue; const u = (y - VP[1]) / (H - VP[1]); const xa = VP[0] + (rays[i] - VP[0]) * u, xb = VP[0] + (rays[i + 1] - VP[0]) * u; x.beginPath(); x.moveTo(xa, y); x.lineTo(xb, y); x.stroke(); }
  if (kind === 'planks') strokes(x, 0, y0, W, H - y0, shade(c, -0.3), 160, 50, 0.14, 4);
  if (o.gloss) { const g = x.createLinearGradient(0, y0, 0, H); g.addColorStop(0, 'rgba(255,255,255,0.18)'); g.addColorStop(0.4, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, y0, W, H - y0); }
  x.restore();
  vgrad(x, 0, y0, W, 26, [rgba('#1e1030', 0.32), rgba('#1e1030', 0)]);
}
function wallP(x, c, y0, y1, o = {}) {
  vgrad(x, 0, y0, W, y1 - y0, [shade(c, 0.05), c, shade(mix(c, LILAC, 0.2), -0.1)]);
  strokes(x, 0, y0, W, y1 - y0, shade(c, -0.15), 220, 60, 0.08, o.seed ?? 7, -0.2);
  if (o.stripes) { x.save(); x.fillStyle = rgba(shade(c, -0.12), 0.28); for (let px = 0; px < W; px += o.stripes) x.fillRect(px, y0, o.stripes * 0.38, y1 - y0); x.restore(); }
  if (o.wainscot) { box(x, -20, o.wainscot, W + 20, y1, 0, shade(c, -0.12), { lw: 2 }); x.save(); x.strokeStyle = rgba(INK, 0.35); x.lineWidth = 2; for (let px = 40; px < W; px += 140) x.strokeRect(px, o.wainscot + 30, 100, y1 - o.wainscot - 60); x.restore(); }
  F(x, () => x.rect(-10, y1 - 22, W + 20, 22), shade(c, -0.28), { lw: 2 });
}
function ceiling(x, y1, c) {
  vgrad(x, 0, 0, W, y1, [shade(mix(c, LILAC, 0.25), -0.25), shade(c, -0.05)]);
  x.save(); x.beginPath(); x.rect(0, 0, W, y1); x.clip(); x.strokeStyle = rgba(INK, 0.35); x.lineWidth = 3;
  for (let i = -8; i <= 8; i++) { const tx = VP[0] + i * 260; x.beginPath(); x.moveTo(tx, 0); x.lineTo(VP[0] + (tx - VP[0]) * (1 - y1 / VP[1]), y1); x.stroke(); }
  x.restore(); F(x, () => x.rect(-10, y1 - 4, W + 20, 16), shade(c, 0.12), { lw: 2 });
}

// ---------- props of the sets ----------
function win(x, x0, y0, w, h, view, frame = '#f2e6d2', o = {}) {
  F(x, () => rr(x, x0 - 18, y0 - 18, w + 36, h + 36, 6), frame, { lw: 3 });
  x.save(); rr(x, x0, y0, w, h, 2); x.clip();
  if (typeof view === 'function') view(x0, y0, w, h); else vgrad(x, x0, y0, w, h, view);
  x.globalCompositeOperation = 'screen'; x.fillStyle = 'rgba(255,255,255,0.12)'; poly(x, [[x0 + w * 0.15, y0], [x0 + w * 0.35, y0], [x0 + w * 0.05, y0 + h], [x0 - w * 0.15, y0 + h]]); x.fill();
  x.restore();
  F(x, () => poly(x, [[x0, y0], [x0 + w, y0], [x0 + w - 10, y0 + 10], [x0 + 10, y0 + 10]]), shade(frame, -0.22), { lw: 1.5 });
  x.save(); x.strokeStyle = frame; x.lineWidth = 11; x.beginPath(); x.moveTo(x0 + w / 2, y0); x.lineTo(x0 + w / 2, y0 + h); if (o.cross !== false) { x.moveTo(x0, y0 + h / 2); x.lineTo(x0 + w, y0 + h / 2); } x.stroke(); x.strokeStyle = rgba(INK, 0.5); x.lineWidth = 2; x.strokeRect(x0, y0, w, h); x.restore();
  box(x, x0 - 30, y0 + h + 6, x0 + w + 30, y0 + h + 26, 0.03, shade(frame, -0.05), { lw: 2 });
  if (o.curtain) for (const s of [0, 1]) { const cx = s ? x0 + w + 34 : x0 - 34; F(x, () => { x.beginPath(); x.moveTo(cx - 56, y0 - 44); x.lineTo(cx + 56, y0 - 44); x.quadraticCurveTo(cx + (s ? -14 : 34), y0 + h * 0.6, cx + 44, y0 + h + 50); x.lineTo(cx - 44, y0 + h + 50); x.quadraticCurveTo(cx - 14, y0 + h * 0.5, cx - 56, y0 - 44); }, o.curtain); x.save(); x.strokeStyle = rgba(shade(o.curtain, -0.35), 0.5); x.lineWidth = 3; for (let k = -2; k <= 2; k++) { x.beginPath(); x.moveTo(cx + k * 18, y0 - 30); x.quadraticCurveTo(cx + k * 14 + 6, y0 + h * 0.5, cx + k * 20, y0 + h + 40); x.stroke(); } x.restore(); }
  if (o.rod) F(x, () => rr(x, x0 - 110, y0 - 52, w + 220, 12, 6), '#4a3a3a', { lw: 2 });
}
// a view through glass: sky + distant trees in the given light
function viewOut(x, kind) { return (a, b, w, h) => { const k = kind || 'day'; vgrad(x, a, b, w, h, SKY[k].slice(1)); if (k === 'night') { const r = rng(9); for (let i = 0; i < 20; i++) { ell(x, a + r() * w, b + r() * h * 0.6, 1.4, 1.4); x.fillStyle = '#fff'; x.fill(); } } cloud(x, a + w * 0.4, b + h * 0.3, w * 0.7, 40, CLOUD[k] || CLOUD.day, 4, 0.9); const tc = k === 'night' ? '#1a1838' : k === 'dusk' ? '#5a3a6a' : '#6f9a5c'; treeP(x, a + w * 0.22, b + h + 40, 0.5, tc, '#4a3028', 3, { flat: true }); treeP(x, a + w * 0.8, b + h + 60, 0.62, tc, '#4a3028', 6, { flat: true }); }; }
function treeP(x, tx, ty, s, leaf = '#5f9a52', trunk = '#5e3e2e', seed = 5, o = {}) {
  const r = rng(seed), tw = 24 * s, th = 270 * s;
  F(x, () => { x.beginPath(); x.moveTo(tx - tw, ty); x.bezierCurveTo(tx - tw * 0.5, ty - th * 0.4, tx - tw * 0.9, ty - th * 0.7, tx - tw * 0.4, ty - th); x.lineTo(tx + tw * 0.4, ty - th); x.bezierCurveTo(tx + tw * 0.6, ty - th * 0.6, tx + tw * 0.4, ty - th * 0.3, tx + tw * 1.15, ty); x.closePath(); }, trunk, { lw: 2.5 * Math.max(0.6, s) });
  if (!o.flat) { x.save(); x.strokeStyle = rgba(shade(trunk, 0.3), 0.6); x.lineWidth = 3 * s; for (let i = 0; i < 6; i++) { const yy = ty - th * (0.1 + i * 0.13); x.beginPath(); x.moveTo(tx - tw * 0.6, yy); x.quadraticCurveTo(tx - tw * 0.2, yy - 12 * s, tx - tw * 0.4, yy - 30 * s); x.stroke(); } x.restore(); }
  for (const sg of [-1, 1]) F(x, () => { x.beginPath(); x.moveTo(tx + sg * tw * 0.2, ty - th * 0.62); x.quadraticCurveTo(tx + sg * 70 * s, ty - th * 0.85, tx + sg * 120 * s, ty - th * 0.98); x.lineTo(tx + sg * 112 * s, ty - th * 1.02); x.quadraticCurveTo(tx + sg * 60 * s, ty - th * 0.85, tx + sg * tw * 0.1, ty - th * 0.7); x.closePath(); }, trunk, { lw: 2 });
  const cl = [], cx = tx, cy = ty - th - 70 * s;
  for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU + r() * 0.5, d = (i === 0 ? 0 : 60 + r() * 90) * s; cl.push([cx + Math.cos(a) * d * 1.35, cy + Math.sin(a) * d * 0.72, (62 + r() * 46) * s]); }
  cl.sort((p, q) => q[1] - p[1]);
  const dark = shade(mix(leaf, LILAC, 0.3), -0.32), lite = shade(mix(leaf, '#ffe8a0', 0.35), 0.18);
  x.save(); x.fillStyle = rgba(INK, 0.85); for (const [bx, by, rad] of cl) { ell(x, bx, by, rad + 3, rad * 0.86 + 3); x.fill(); } x.restore();
  for (const [bx, by, rad] of cl) { ell(x, bx, by, rad, rad * 0.86); x.fillStyle = dark; x.fill(); }
  for (const [bx, by, rad] of cl) { ell(x, bx - rad * 0.12, by - rad * 0.16, rad * 0.82, rad * 0.68); x.fillStyle = leaf; x.fill(); }
  for (const [bx, by, rad] of cl) { ell(x, bx - rad * 0.3, by - rad * 0.34, rad * 0.46, rad * 0.36); x.fillStyle = lite; x.fill(); }
  if (!o.flat) { x.save(); for (let i = 0; i < 160 * Math.min(1.4, s + 0.3); i++) { const [bx, by, rad] = cl[(r() * cl.length) | 0], a = r() * TAU, d = r() * rad; const px = bx + Math.cos(a) * d, py = by + Math.sin(a) * d * 0.8; ell(x, px, py, 7 * s + 2, 4 * s + 1.5, a); x.fillStyle = py < by ? rgba(lite, 0.75) : rgba(dark, 0.6); x.fill(); } x.restore(); }
  if (o.blossom) { x.save(); for (let i = 0; i < 140; i++) { const [bx, by, rad] = cl[(r() * cl.length) | 0], a = r() * TAU, d = r() * rad; ell(x, bx + Math.cos(a) * d, by + Math.sin(a) * d * 0.8, 5 * s + 2, 3.5 * s + 1); x.fillStyle = rgba(o.blossom, 0.85); x.fill(); } x.restore(); }
}
function bush(x, bx, by, w, c = '#4f8a4a', seed = 9) {
  const r = rng(seed), cl = []; for (let i = 0; i < 7; i++) cl.push([bx - w / 2 + r() * w, by - r() * w * 0.22, w * (0.16 + r() * 0.12)]);
  const dark = shade(mix(c, LILAC, 0.3), -0.3), lite = shade(mix(c, '#ffe8a0', 0.3), 0.15);
  ao(x, bx, by + 6, w * 0.6, 18, 0.35);
  x.save(); x.fillStyle = rgba(INK, 0.85); for (const [px, py, rad] of cl) { ell(x, px, py, rad + 3, rad * 0.75 + 3); x.fill(); }
  for (const [px, py, rad] of cl) { ell(x, px, py, rad, rad * 0.75); x.fillStyle = dark; x.fill(); }
  for (const [px, py, rad] of cl) { ell(x, px - rad * 0.15, py - rad * 0.18, rad * 0.75, rad * 0.5); x.fillStyle = c; x.fill(); }
  for (const [px, py, rad] of cl) { ell(x, px - rad * 0.3, py - rad * 0.3, rad * 0.4, rad * 0.26); x.fillStyle = lite; x.fill(); }
  x.restore();
}
function flowers(x, y0, y1, n, seed, cols = ['#ff7a9a', '#ffd24a', '#b07aff', '#ff9a4a', '#ffffff']) { const r = rng(seed); for (let i = 0; i < n; i++) { const py = y0 + r() * (y1 - y0), k = (py - y0) / Math.max(1, y1 - y0), px = r() * W, s = 0.5 + k * 1.2; x.save(); x.strokeStyle = '#3a6a3a'; x.lineWidth = 3 * s; x.beginPath(); x.moveTo(px, py + 30 * s); x.lineTo(px, py); x.stroke(); const c = cols[(r() * cols.length) | 0]; for (let p = 0; p < 5; p++) { const a = (p / 5) * TAU; ell(x, px + Math.cos(a) * 7 * s, py + Math.sin(a) * 7 * s, 6 * s, 5 * s, a); x.fillStyle = c; x.fill(); } ell(x, px, py, 4 * s, 4 * s); x.fillStyle = '#f8c84a'; x.fill(); x.restore(); } }
function fence(x, y, h, c = '#d8c6a8', x0 = 0, x1 = W, o = {}) {
  castShadow(x, [[x0, y + h], [x1, y + h], [x1 + 60, y + h + 30], [x0 + 60, y + h + 30]], 0.25);
  for (let px = x0; px < x1; px += 54) { if (o.gate && px + 48 > o.gate[0] && px < o.gate[1]) continue; lit(x, () => poly(x, [[px, y], [px + 24, y - 18], [px + 48, y], [px + 48, y + h], [px, y + h]]), mix(c, '#8a7058', hash(px) * 0.2), y - 18, y + h, { lw: 2.5 }); }
  for (const yy of [y + 30 * h / 190, y + h - 46 * h / 190]) { if (o.gate) { F(x, () => x.rect(x0, yy, o.gate[0] - x0, 14), shade(c, -0.15), { lw: 2 }); F(x, () => x.rect(o.gate[1], yy, x1 - o.gate[1], 14), shade(c, -0.15), { lw: 2 }); } else F(x, () => x.rect(x0, yy, x1 - x0, 14), shade(c, -0.15), { lw: 2 }); }
  if (o.gate) { const [g0, g1] = o.gate; F(x, () => x.rect(g0, y - 6, g1 - g0, h + 6), shade(c, -0.06), { lw: 3 }); x.save(); x.strokeStyle = rgba(INK, 0.6); x.lineWidth = 3; for (let px = g0 + 20; px < g1; px += 26) { x.beginPath(); x.moveTo(px, y); x.lineTo(px, y + h); x.stroke(); } x.beginPath(); x.moveTo(g0, y + h); x.lineTo(g1, y); x.stroke(); x.restore(); ell(x, g1 - 14, y + h * 0.5, 5, 5); x.fillStyle = '#c8a040'; x.fill(); }
}
function sign(x, cx, cy, w, h, label, bg = '#3b2a4a', fg = '#ffe8b0', size = 46) { box(x, cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, 0.02, bg, { lw: 4 }); text(x, label, cx, cy + 2, { size, color: fg }); }
// pitched-roof house in 2.5D (front gable + side wall receding to the vanishing point)
function house(x, hx, hy, w, h, wallc, roofc, o = {}) {
  const d = o.d ?? 0.16, x1 = hx + w, yt = hy - h, ap = [hx + w / 2, yt - h * 0.52], P = (p) => toVP(p, d);
  if (o.shadow !== false) castShadow(x, [[x1, hy], [x1 + w * 0.5, hy + 40], [x1 + w * 0.55, hy + 70], [hx + 40, hy + 70], [hx, hy]], 0.28);
  for (const [edge, ok] of [[x1, x1 < VP[0]], [hx, hx > VP[0]]]) if (ok) { const eo = edge === x1 ? 24 : -24; F(x, () => poly(x, [[edge, yt], [edge, hy], P([edge, hy]), P([edge, yt])]), shade(mix(wallc, LILAC, 0.3), -0.25)); F(x, () => poly(x, [[edge + eo, yt + 6], ap, P(ap), P([edge + eo, yt + 6])]), shade(roofc, 0.08), { lw: 4 }); }
  lit(x, () => x.rect(hx, yt, w, h), wallc, yt, hy, { lw: 4 });
  x.save(); x.beginPath(); x.rect(hx, yt, w, h); x.clip(); x.strokeStyle = rgba(shade(wallc, -0.4), 0.25); x.lineWidth = 2; for (let py = yt + 18; py < hy; py += 22) { x.beginPath(); x.moveTo(hx, py); x.lineTo(x1, py); x.stroke(); } x.restore();
  lit(x, () => poly(x, [[hx + 10, yt], [ap[0], ap[1] + 26], [x1 - 10, yt]]), shade(wallc, -0.04), ap[1], yt, { lw: 3 });
  F(x, () => poly(x, [[hx - 30, yt + 8], ap, [x1 + 30, yt + 8], [x1 + 30, yt + 26], [ap[0], ap[1] + 20], [hx - 30, yt + 26]]), roofc, { lw: 4 });
  mul(x, () => x.rect(hx, yt + 26, w, 30), '#3a2a5a', 0.35);
  const L = o.lit ? (a, b, ww, hh) => { vgrad(x, a, b, ww, hh, ['#ffe2a0', '#ffb064']); } : (a, b, ww, hh) => { vgrad(x, a, b, ww, hh, ['#9ab0cc', '#e6d0bc', '#b8988a']); x.fillStyle = rgba('#ffffff', 0.25); x.fillRect(a, b, ww, hh * 0.35); for (const s of [0, 1]) F(x, () => rr(x, s ? a + ww * 0.78 : a, b - 4, ww * 0.22, hh + 8, 4), o.curtain || '#e8a0a0', { lw: 1.5 }); };
  if (o.windows !== false) { win(x, hx + w * 0.1, hy - h * 0.8, w * 0.24, h * 0.3, L, '#f4ead8'); win(x, hx + w * 0.66, hy - h * 0.8, w * 0.24, h * 0.3, L, '#f4ead8'); }
  box(x, hx + w * 0.4, hy - h * 0.5, hx + w * 0.6, hy, 0.02, o.door || '#7a3a2a', { lw: 3 });
  ell(x, hx + w * 0.565, hy - h * 0.25, 6, 6); x.fillStyle = '#e8c04a'; x.fill();
  box(x, hx + w * 0.36, hy - 6, hx + w * 0.64, hy + 14, 0.05, '#cfc2b4', { lw: 2 });
  if (o.lit) { glow(x, hx + w * 0.22, hy - h * 0.65, 160, '#ffc070', 0.4); glow(x, hx + w * 0.78, hy - h * 0.65, 160, '#ffc070', 0.4); }
}
// the story's people as distant crowds (the user's own characters, small), never new drawings
function crowd(x, y, n, seed, s = 0.28, o = {}) {
  const r = rng(seed), list = o.list || CROWD, rows = o.rows ?? 1;
  for (let row = 0; row < rows; row++) for (let i = 0; i < n; i++) {
    const ch = CAST[list[(r() * list.length) | 0]]; if (!ch) continue;
    const xa = o.x0 ?? 0, xb = o.x1 ?? W, px = xa + (i + 0.5 + (r() - 0.5) * 0.7) * ((xb - xa) / n), py = y + row * 60 + (r() - 0.5) * 10, ss = s * (1 + row * 0.18) * (0.9 + r() * 0.2);
    const pose = o.pose || ['cheer', 'stand', 'relax', 'stand', 'cheer'][(r() * 5) | 0], face = o.face || ['happy', 'calm', 'proud', 'happy'][(r() * 4) | 0];
    drawChar(x, ch, { x: px, y: py, s: ss, arms: (POSE[pose] || POSE.stand).arms, face: FACE[face] || {}, t: r() * 10, blink: false });
  }
}
// silhouettes of the cast seen from behind (audience in the foreground)
let AUD = null;
function audience() {
  if (AUD) return AUD;
  AUD = []; const r = rng(77);
  for (let i = 0; i < 14; i++) {
    const k = CROWD[i % CROWD.length], c = mk(260, 420), x = c.getContext('2d');
    drawChar(x, CAST[k], { x: 130, y: 410, s: 0.42, arms: (POSE[i % 3 ? 'stand' : 'cheer']).arms, face: FACE.neutral, t: 0 });
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#1a1026'; x.fillRect(0, 0, 260, 420);
    AUD.push({ c, x: (i + 0.5) * (W / 14) + (r() - 0.5) * 60, s: 1.0 + r() * 0.35, ph: r() * TAU });
  }
  return AUD;
}
function audienceLayer(x, t) { for (const a of audience()) { const bob = Math.sin(t * 5.5 + a.ph) * 8 + (Math.sin(t * 2 + a.ph) > 0.6 ? -14 : 0); x.drawImage(a.c, a.x - 130 * a.s, 1080 - 300 * a.s + bob + 120, 260 * a.s, 420 * a.s); } }
function stringLights(x, x0, y0, x1, y1, sag, c = '#ffd27a') { x.save(); x.strokeStyle = '#2a1a20'; x.lineWidth = 2; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag, x1, y1); x.stroke(); for (let i = 0; i <= 22; i++) { const u = i / 22, px = lerp(x0, x1, u), py = lerp(y0, y1, u) + sag * 2 * u * (1 - u); ell(x, px, py + 6, 6, 8); x.fillStyle = c; x.fill(); glow(x, px, py + 6, 30, c, 0.55); } x.restore(); }
function cabinets(x, x0, y0, w, h, c, n, d = 0.05) { const cw = w / n; for (let i = 0; i < n; i++) { box(x, x0 + i * cw + 3, y0, x0 + (i + 1) * cw - 3, y0 + h, d, c, { lw: 2.5 }); F(x, () => rr(x, x0 + i * cw + 18, y0 + 14, cw - 36, h - 28, 4), shade(c, 0.05), { lw: 1.5 }); F(x, () => rr(x, x0 + i * cw + cw / 2 - 30, y0 + (y0 < 400 ? h - 34 : 22), 60, 10, 5), '#d8c08a', { lw: 1.5 }); } }
function lightShaft(x, pts, c = '#fff0c0', a = 0.22) { x.save(); x.globalCompositeOperation = 'screen'; const g = x.createLinearGradient(pts[0][0], pts[0][1], pts[2][0], pts[2][1]); g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; poly(x, pts); x.fill(); x.restore(); }
function floorLight(x, pts, c = '#ffe8b8', a = 0.28) { x.save(); x.globalCompositeOperation = 'screen'; x.filter = 'blur(6px)'; poly(x, pts); x.fillStyle = rgba(c, a); x.fill(); x.restore(); }
function puddles(x, y0, n, seed, c = '#8aa8d8') { const r = rng(seed); for (let i = 0; i < n; i++) { const py = y0 + r() * (H - y0), k = (py - y0) / (H - y0), w = (60 + r() * 120) * (0.4 + k); ell(x, r() * W, py, w, w * 0.14); x.fillStyle = rgba(c, 0.35); x.fill(); } }

// ---------- the sets (every place the story visits) ----------
export const BG = {
  plain: { paint: (x) => { vgrad(x, 0, 0, W, H, ['#6e5aa8', '#b88ab8', '#f0c09a']); cloudBands(x, CLOUD.dusk, H * 0.8, 4, 6, 0.6); }, tone: { la: 0.1 } },
  // hook / outro backdrop: a low sun over hazy hills
  sunset: { paint: (x) => {
    sky(x, ['#e86a2a', '#f9a23a', '#ffd26a', '#fff0c0'], H, { sun: [W / 2, 420], sunR: 700, sunS: 90, cloudKind: 'gold', seed: 12, cloudN: 7 });
    x.save(); x.globalCompositeOperation = 'screen'; for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; x.fillStyle = rgba('#fff3c0', 0.08); poly(x, [[W / 2, 420], [W / 2 + Math.cos(a) * 1700, 420 + Math.sin(a) * 1700], [W / 2 + Math.cos(a + 0.1) * 1700, 420 + Math.sin(a + 0.1) * 1700]]); x.fill(); } x.restore();
    hills(x, 820, '#d0743a', 90, 3, 200, '#ffd8a0'); hills(x, 900, '#a84e2a', 70, 4, 160, '#ffb070'); hills(x, 980, '#6e3426', 50, 5, 140);
  }, tone: { sh: '#8a3a4a', sa: 0.1, la: 0.1 }, vig: 0.35 },
  globe: { paint: (x) => {
    vgrad(x, 0, 0, W, H, ['#120c30', '#2a1c5a', '#4a2c78']); const r = rng(5); for (let i = 0; i < 240; i++) { ell(x, r() * W, r() * H, r() * 2.2, r() * 2.2); x.fillStyle = rgba('#ffffff', 0.3 + r() * 0.7); x.fill(); }
    glow(x, W / 2, 560, 560, '#7ab8ff', 0.45);
    x.save(); ell(x, W / 2, 560, 340, 340); x.clip(); vgrad(x, W / 2 - 340, 220, 680, 680, ['#4a9ae0', '#2a6ab8', '#1a3a7a']);
    const q = rng(8); for (let i = 0; i < 10; i++) F(x, () => smooth(x, Array.from({ length: 8 }, (_, k) => [W / 2 - 280 + q() * 560 + Math.cos(k * 0.8) * 100, 300 + q() * 520 + Math.sin(k * 0.8) * 70])), ['#5aa860', '#78b86a', '#d8c070'][i % 3], { lw: 2 });
    for (let i = 0; i < 9; i++) cloud(x, W / 2 - 300 + q() * 600, 280 + q() * 560, 160 + q() * 160, 30, ['#f0f4ff', '#ffffff', '#c0c8e8'], i + 3, 0.7);
    const g = x.createRadialGradient(W / 2 - 140, 400, 40, W / 2, 560, 345); g.addColorStop(0, 'rgba(255,240,220,0.25)'); g.addColorStop(0.7, 'rgba(10,10,60,0.1)'); g.addColorStop(1, 'rgba(10,10,60,0.6)'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore();
    x.save(); ell(x, W / 2, 560, 342, 342); x.lineWidth = 8; x.strokeStyle = rgba('#a8d8ff', 0.7); x.stroke(); x.restore();
  }, tone: { la: 0.05, sa: 0.05 }, vig: 0.6 },

  // ---- Cody's house ----
  kitchen: { paint: (x, o) => {
    const night = o.night, eve = o.eve; vp(1000, 470);
    const wallc = night ? '#3c3c66' : eve ? '#d89a86' : '#f1d9a8', cab = night ? '#466a6c' : eve ? '#7a9a92' : '#8fb59e', light = night ? 'night' : eve ? 'dusk' : 'day';
    ceiling(x, 70, night ? '#2e2e52' : eve ? '#c89aa0' : '#f4e6c8');
    wallP(x, wallc, 70, 820);
    // the kitchen door, on the left wall
    F(x, () => poly(x, [[0, 0], [100, 70], [100, 820], [0, 1080]]), shade(mix(wallc, LILAC, 0.3), -0.2));
    F(x, () => poly(x, [[10, 230], [86, 250], [86, 815], [10, 880]]), night ? '#3a2c3a' : '#8a5a3e', { lw: 3 }); ell(x, 72, 560, 5, 7); x.fillStyle = '#e8c04a'; x.fill();
    vgrad(x, 430, 430, 1500, 130, [night ? '#5a6a90' : '#d4ece4', night ? '#4a5a80' : '#b8d8cf']);
    x.save(); x.strokeStyle = rgba('#ffffff', night ? 0.15 : 0.55); x.lineWidth = 2; for (let px = 430; px < W; px += 48) { x.beginPath(); x.moveTo(px, 430); x.lineTo(px, 560); x.stroke(); } for (let py = 430; py < 560; py += 26) { x.beginPath(); x.moveTo(430, py); x.lineTo(W, py); x.stroke(); } x.restore();
    win(x, 1060, 170, 400, 250, viewOut(x, light), '#f6efe2', { curtain: night ? '#6a5a8a' : '#e86a5a' });
    cabinets(x, 440, 110, 560, 230, cab, 3); cabinets(x, 1480, 110, 420, 230, cab, 2);
    mul(x, () => x.rect(440, 340, 560, 40), '#2a1a4a', 0.25); mul(x, () => x.rect(1480, 340, 420, 40), '#2a1a4a', 0.25);
    cabinets(x, 440, 590, 1480, 230, cab, 6, 0.0);
    box(x, 430, 560, 1940, 590, 0.07, night ? '#6a5040' : '#d09a5e', { lw: 3 });
    box(x, 1560, 470, 1860, 562, 0.02, '#3d3d46'); for (const bx of [1620, 1720, 1800]) F(x, () => ell(x, bx, 478, 34, 7), '#222', { lw: 2 });
    F(x, () => rr(x, 1580, 380, 110, 80, 18), '#e85a4a'); F(x, () => rr(x, 1570, 372, 130, 16, 8), shade('#e85a4a', -0.2)); F(x, () => rr(x, 1720, 406, 110, 56, 20), '#8a8a96'); F(x, () => rr(x, 1760, 390, 30, 16, 6), '#3a3a40');
    F(x, () => rr(x, 1100, 386, 70, 34, 6), '#c8673a'); bush(x, 1135, 384, 80, '#5aa050', 12);
    floorP(x, 820, night ? '#3a3e5e' : eve ? '#cfa898' : '#e9dcc4', 'tiles', { gloss: !night });
    box(x, 110, 140, 410, 830, 0.06, night ? '#aeb6cc' : '#f4f2ee', { lw: 4 });
    F(x, () => x.rect(110, 400, 300, 5), '#b8b8c0', { lw: 1 }); F(x, () => rr(x, 374, 200, 16, 150, 6), '#9a9aa6', { lw: 2 }); F(x, () => rr(x, 374, 440, 16, 200, 6), '#9a9aa6', { lw: 2 });
    for (const [mx, my, c] of [[170, 220, '#ff6a8a'], [250, 260, '#6ab0ff'], [200, 520, '#ffd24a'], [290, 560, '#7ad08a']]) F(x, () => rr(x, mx, my, 50, 36, 6), c, { lw: 2 });
    F(x, () => rr(x, 150, 290, 110, 140, 4), '#fffdf4', { lw: 2 }); x.save(); x.strokeStyle = '#e86a5a'; x.lineWidth = 4; x.beginPath(); x.arc(205, 350, 26, 0, TAU); x.stroke(); x.restore();
    ao(x, 260, 832, 200, 20, 0.45);
    if (!night) { lightShaft(x, [[1060, 420], [1460, 420], [1720, 1080], [880, 1080]], eve ? '#ffb070' : '#fff2c8', 0.22); floorLight(x, [[980, 860], [1380, 860], [1560, 1080], [860, 1080]], eve ? '#ffb070' : '#fff2c8', 0.25); }
    else glow(x, 1260, 300, 340, '#8aa0ff', 0.3);
  }, tone: (o) => (o.night ? { sh: '#2a2a6a', sa: 0.22, lc: '#8aa0ff', la: 0.12, lx: 0.65, ly: 0.25 } : o.eve ? { sh: '#5a2a6a', sa: 0.2, lc: '#ff9a5a', la: 0.36, lx: 0.66, ly: 0.32 } : { lx: 0.62, ly: 0.28 }) },
  bathroom: { paint: (x) => {
    vp(970, 450); ceiling(x, 50, '#e8f4f2');
    vgrad(x, 0, 50, W, 810, ['#c6e6e2', '#9ccdc6']);
    x.save(); x.strokeStyle = rgba('#ffffff', 0.5); x.lineWidth = 2; for (let px = 0; px < W; px += 64) { x.beginPath(); x.moveTo(px, 50); x.lineTo(px, 860); x.stroke(); } for (let py = 50; py < 860; py += 64) { x.beginPath(); x.moveTo(0, py); x.lineTo(W, py); x.stroke(); } x.restore();
    F(x, () => rr(x, 20, 48, 540, 12, 6), '#9a9aa6', { lw: 2 });
    for (let i = 0; i < 9; i++) lit(x, () => { const a = 40 + i * 56; x.beginPath(); x.moveTo(a, 60); x.quadraticCurveTo(a + 28, 460, a + 6, 860); x.lineTo(a + 62, 860); x.quadraticCurveTo(a + 80, 460, a + 56, 60); x.closePath(); }, i % 2 ? '#f4eeff' : '#cbb8ee', 60, 860, { lw: 1.5 });
    F(x, () => rr(x, 748, 158, 444, 354, 34), '#e8dcc8', { lw: 5 }); x.save(); rr(x, 770, 180, 400, 310, 26); x.clip(); vgrad(x, 770, 180, 400, 310, ['#eef8ff', '#b0d4e8']); x.fillStyle = rgba('#ffffff', 0.35); poly(x, [[830, 180], [910, 180], [800, 490], [770, 490], [770, 300]]); x.fill(); x.restore();
    box(x, 740, 620, 1200, 860, 0, '#d8a070'); F(x, () => x.rect(968, 640, 4, 200), '#8a5a3a', { line: false }); for (const hx of [920, 1020]) F(x, () => rr(x, hx, 720, 12, 50, 5), '#e8d0a0', { lw: 1.5 });
    box(x, 700, 560, 1240, 620, 0.06, '#f4f2ee'); F(x, () => ell(x, 970, 574, 150, 20), '#dde8ee', { lw: 2 }); F(x, () => rr(x, 960, 520, 20, 50, 6), '#c8c8d0', { lw: 2 });
    F(x, () => rr(x, 1250, 480, 70, 90, 14), '#ff8a9a'); F(x, () => rr(x, 1262, 420, 10, 70, 4), '#4ab0ff'); F(x, () => rr(x, 1290, 430, 10, 60, 4), '#ffd24a');
    F(x, () => rr(x, 1480, 310, 240, 16, 6), '#9a9aa6'); lit(x, () => rr(x, 1500, 326, 200, 300, 16), '#f6c85a', 326, 626);
    floorP(x, 860, '#e4ecf0', 'tiles', { gloss: true });
    ao(x, 970, 866, 300, 18, 0.4); glow(x, 970, 120, 420, '#fff8e8', 0.3);
  }, tone: { lc: '#fff4e0', la: 0.18, lx: 0.5, ly: 0 } },
  livingroom: { paint: (x) => {
    vp(900, 470); ceiling(x, 60, '#f0dcc4');
    wallP(x, '#e6c6a6', 60, 800, { stripes: 80 });
    win(x, 1300, 160, 420, 330, viewOut(x, 'day'), '#f4ead8', { curtain: '#7a5aa8', rod: true });
    for (const [fx, fy, c] of [[260, 200, '#6a8ad8'], [420, 250, '#e86a5a'], [560, 190, '#6ac08a']]) { box(x, fx, fy, fx + 110, fy + 90, 0.01, '#8a5a34', { lw: 3 }); F(x, () => x.rect(fx + 10, fy + 10, 90, 70), c, { lw: 1 }); }
    floorP(x, 800, '#a8744a', 'planks');
    F(x, () => ell(x, 960, 960, 600, 92), '#b85a6a', { lw: 3 }); F(x, () => ell(x, 960, 960, 520, 72), shade('#b85a6a', 0.12), { lw: 1.5 });
    floorLight(x, [[1160, 820], [1580, 820], [1760, 1060], [1240, 1060]], '#ffe8b0', 0.22);
    ao(x, 660, 832, 480, 26, 0.5);
    box(x, 280, 540, 1040, 680, 0.05, '#3aa0a0'); box(x, 240, 650, 1080, 830, 0.06, '#2f8a8a'); box(x, 220, 600, 320, 830, 0.04, '#2a7a7a'); box(x, 1000, 600, 1100, 830, 0.04, '#2a7a7a');
    F(x, () => rr(x, 340, 580, 120, 90, 30), '#ffd27a', { lw: 3 }); F(x, () => rr(x, 860, 580, 120, 90, 30), '#e87aa0', { lw: 3 });
    F(x, () => x.rect(1186, 380, 16, 420), '#2a2a2a'); F(x, () => poly(x, [[1130, 380], [1256, 380], [1226, 296], [1160, 296]]), '#f4e0b0'); glow(x, 1193, 380, 260, '#ffd08a', 0.35); ao(x, 1193, 805, 60, 10);
    box(x, 1350, 700, 1750, 820, 0.04, '#7a5034'); box(x, 1420, 520, 1680, 690, 0.02, '#1e1e26'); F(x, () => x.rect(1434, 532, 232, 146), '#2a3a5a', { lw: 1 }); F(x, () => x.rect(1530, 690, 40, 12), '#2a2a2a', { lw: 1 });
  }, tone: { lx: 0.78, ly: 0.2 } },
  bedroom: { paint: (x, o) => {
    const n = o.night; vp(900, 460);
    ceiling(x, 56, n ? '#2a2a52' : '#e4dcf4');
    wallP(x, n ? '#3a3a6a' : '#b8a8e0', 56, 800);
    win(x, 1220, 150, 380, 330, n ? (a, b, w, h) => { vgrad(x, a, b, w, h, SKY.night); const r = rng(4); for (let i = 0; i < 30; i++) { ell(x, a + r() * w, b + r() * h, 1.5, 1.5); x.fillStyle = '#fff'; x.fill(); } ell(x, a + 270, b + 80, 36, 36); x.fillStyle = '#f4f0d8'; x.fill(); glow(x, a + 270, b + 80, 120, '#d8d0ff', 0.4); treeP(x, a + 80, b + h + 60, 0.5, '#1a1838', '#14102a', 3, { flat: true }); } : viewOut(x, 'day'), n ? '#8a8ab0' : '#f4ead8', { curtain: n ? '#4a3a70' : '#e8c060', rod: true });
    box(x, 300, 190, 500, 460, 0.01, n ? '#4a4a8a' : '#ff8a5a', { lw: 3 }); text(x, 'ROAR', 400, 330, { size: 44, color: n ? '#8a8ad0' : '#fff4d0' });
    floorP(x, 800, n ? '#3a3050' : '#a87a5a', 'planks');
    F(x, () => ell(x, 760, 960, 420, 70), n ? '#4a3a6a' : '#e0a8c8', { lw: 2.5 });
    ao(x, 600, 866, 540, 26, 0.5);
    box(x, 120, 560, 168, 870, 0.25, n ? '#4a3a5a' : '#8a5a3a');
    box(x, 140, 770, 1060, 862, 0.25, n ? '#5a4a8a' : '#c8a8e8', { top: n ? '#6a5a9a' : '#dcc4f4' });
    F(x, () => rr(x, 215, 690, 185, 66, 28), n ? '#8a8ab8' : '#ffffff', { lw: 3 });
    F(x, () => poly(x, [[520, 772], [1060, 772], [1100, 686], [640, 686]]), n ? '#4a4a8a' : '#a888d8', { lw: 2.5 }); F(x, () => x.rect(520, 772, 540, 62), n ? '#42427a' : '#9a7ac8', { lw: 2.5 });
    x.save(); x.strokeStyle = rgba(INK, 0.3); x.lineWidth = 3; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(600 + i * 120, 700); x.quadraticCurveTo(620 + i * 120, 760, 600 + i * 120, 830); x.stroke(); } x.restore();
    box(x, 1350, 560, 1770, 596, 0.06, n ? '#4a3a5a' : '#9a6a44'); F(x, () => x.rect(1380, 596, 20, 230), '#6a4a34'); F(x, () => x.rect(1720, 596, 20, 230), '#6a4a34'); ao(x, 1560, 830, 240, 14, 0.4);
    F(x, () => x.rect(1630, 440, 10, 120), '#333'); F(x, () => poly(x, [[1586, 440], [1684, 440], [1662, 396], [1608, 396]]), n ? '#c8a860' : '#ffd27a');
    if (n) glow(x, 1635, 440, 220, '#ffcf80', 0.35);
    if (o.laundry) { for (let i = 0; i < 9; i++) F(x, () => ell(x, 1500 + (i % 3) * 70 - 70, 900 - ((i / 3) | 0) * 40, 70, 34), ['#6a8ad8', '#e86a5a', '#f4f0e8', '#c3a3dc', '#3a3a4a'][i % 5], { lw: 2 }); }
    if (o.dogbed) { F(x, () => ell(x, 560, 960, 170, 50), n ? '#7a5a5a' : '#e8a85a', { lw: 3 }); F(x, () => ell(x, 560, 950, 130, 32), n ? '#8a7a9a' : '#fff0d8', { lw: 2 }); }
    if (n) { lightShaft(x, [[1220, 480], [1600, 480], [1500, 1080], [900, 1080]], '#9aa8ff', 0.12); glow(x, 1410, 300, 420, '#7a8aff', 0.25); }
    else lightShaft(x, [[1220, 480], [1600, 480], [1640, 1080], [1000, 1080]], '#fff0c8', 0.18);
  }, tone: (o) => (o.night ? { sh: '#1a1a5a', sa: 0.26, lc: '#8a9aff', la: 0.1, lx: 0.7, ly: 0.2 } : { lx: 0.72, ly: 0.2 }) },
  hallDoor: { paint: (x, o) => {
    vp(960, 470); ceiling(x, 50, '#eadac4');
    wallP(x, '#d8c0a8', 50, 860, { wainscot: 600 });
    box(x, 640, 120, 1280, 900, 0, '#efe2cc', { lw: 4 });
    F(x, () => poly(x, [[660, 140], [1260, 140], [1240, 160], [680, 160]]), '#c8b49a', { lw: 1.5 });
    lit(x, () => rr(x, 680, 160, 560, 740, 6), '#9a6a44', 160, 900, { lw: 4 });
    F(x, () => rr(x, 710, 190, 500, 290, 8), '#a8784e', { lw: 2.5 }); F(x, () => rr(x, 710, 520, 500, 350, 8), '#a8784e', { lw: 2.5 }); F(x, () => ell(x, 1196, 560, 20, 20), '#e8c04a', { lw: 2 });
    sign(x, 960, 214, 240, 54, "CODY'S ROOM", '#f4ead8', '#5a3a2a', 24);
    const nd = o.drawings ?? 3; for (let i = 0; i < nd; i++) { const px = 740 + (i % 3) * 160, py = 280 + ((i / 3) | 0) * 230, rot = (hash(i) - 0.5) * 0.2; x.save(); x.translate(px + 60, py + 80); x.rotate(rot); F(x, () => x.rect(-60, -80, 120, 160), '#fffdf4', { lw: 2 }); x.strokeStyle = ['#e85a4a', '#4a9ad8', '#f2b03a', '#6ac08a'][i % 4]; x.lineWidth = 5; x.beginPath(); x.ellipse(0, 0, 34, 24, 0, 0, TAU); x.moveTo(-30, 20); x.lineTo(-38, 50); x.moveTo(30, 20); x.lineTo(38, 50); x.moveTo(28, -14); x.lineTo(50, -32); x.stroke(); F(x, () => x.rect(-14, -86, 28, 12), 'rgba(240,230,200,0.8)', { lw: 1 }); x.restore(); }
    floorP(x, 860, '#a8744a', 'planks');
    ao(x, 960, 864, 380, 18, 0.45); glow(x, 200, 300, 500, '#ffe0b0', 0.25);
  }, tone: { lx: 0.1, ly: 0.2 } },

  // ---- school ----
  schoolExt: { paint: (x) => {
    vp(960, 640);
    sky(x, 'gold', 720, { seed: 4, sun: [1700, 150], sunR: 420, sunS: 46 });
    hills(x, 640, '#9a8ab8', 40, 2, 180, '#f0c8c0'); treeLine(x, 660, '#7a7aa0', 5, 0.9);
    ground(x, 760, '#a8b070', '#6f9a50', 5, { tufts: 120 });
    castShadow(x, [[1660, 750], [1880, 800], [1900, 860], [300, 860], [260, 750]], 0.25);
    box(x, 260, 250, 1660, 750, 0, '#b85a44', { lw: 4 });
    x.save(); x.beginPath(); x.rect(260, 250, 1400, 500); x.clip(); x.strokeStyle = rgba('#6a2a1a', 0.3); x.lineWidth = 2; for (let py = 262; py < 750; py += 22) { x.beginPath(); x.moveTo(260, py); x.lineTo(1660, py); x.stroke(); for (let px = 260 + ((py / 22) % 2) * 30; px < 1660; px += 60) { x.beginPath(); x.moveTo(px, py); x.lineTo(px, py + 22); x.stroke(); } } x.restore();
    box(x, 230, 214, 1690, 252, 0.05, '#e8dcc8', { lw: 4 });
    F(x, () => poly(x, [[300, 214], [960, 100], [1620, 214]]), '#5a4a6a', { lw: 4 });
    sign(x, 960, 300, 760, 86, 'IFVENTURE HIGH SCHOOL', '#f4ead2', '#5a2a2a', 50);
    for (const wx of [330, 520, 1250, 1440]) { win(x, wx, 400, 150, 120, viewOut(x, 'gold'), '#f4ead8'); win(x, wx, 580, 150, 110, viewOut(x, 'gold'), '#f4ead8'); }
    box(x, 800, 420, 1120, 450, 0.06, '#e8dcc8'); for (const cx of [810, 1090]) box(x, cx, 450, cx + 22, 750, 0.06, '#efe6d6', { lw: 3 });
    box(x, 840, 470, 1080, 750, 0, '#3a6a8a', { lw: 4 }); F(x, () => x.rect(957, 470, 6, 280), '#2a4a6a'); for (const gx of [870, 980]) F(x, () => rr(x, gx, 500, 70, 120, 4), rgba('#bfe0f0', 0.85), { lw: 2 });
    for (let i = 0; i < 4; i++) box(x, 760 - i * 30, 750 + i * 22, 1160 + i * 30, 772 + i * 22, 0.04, '#d8ccc0', { lw: 2 });
    F(x, () => poly(x, [[830, 838], [1090, 838], [1340, 1080], [580, 1080]]), '#dccdb8', { lw: 3 }); strokes(x, 600, 840, 720, 240, '#a89888', 60, 40, 0.15, 3);
    castShadow(x, [[150, 870], [420, 900], [430, 930], [110, 900]], 0.3);
    treeP(x, 130, 870, 1.0, '#6aa652', '#5e3e2e', 3); treeP(x, 1800, 870, 1.05, '#6aa652', '#5e3e2e', 6);
    bush(x, 470, 760, 240, '#5a9a4a', 3); bush(x, 1460, 760, 240, '#5a9a4a', 4);
    F(x, () => x.rect(1560, 330, 10, 430), '#8a8a96', { lw: 2 }); F(x, () => poly(x, [[1570, 340], [1680, 360], [1570, 400]]), '#d84a4a', { lw: 2 });
  }, tone: { lx: 0.88, ly: 0.12, lc: '#ffd8a0', la: 0.26 } },
  classroom: { paint: (x) => {
    vp(900, 470); ceiling(x, 70, '#f0e4cc');
    for (const lx of [400, 960, 1520]) { F(x, () => poly(x, [[lx - 150, 8], [lx + 150, 8], [lx + 120, 40], [lx - 120, 40]]), '#fffbe8', { lw: 2 }); glow(x, lx, 30, 260, '#fff8e0', 0.35); }
    wallP(x, '#ecd6b0', 70, 840, { wainscot: 660 });
    box(x, 240, 180, 1240, 580, 0.01, '#7a4a2a', { lw: 4 }); lit(x, () => x.rect(262, 200, 956, 360), '#2f5a48', 200, 560, { lw: 2 });
    strokes(x, 262, 200, 956, 360, '#d8e8e0', 90, 40, 0.07, 3);
    text(x, 'HISTORY', 740, 260, { size: 56, color: rgba('#f4f4e8', 0.92) }); text(x, 'NAPOLEON  -  RUSSIA, 1812', 740, 350, { size: 40, color: rgba('#f4f4e8', 0.85) }); text(x, 'Why did the campaign fail?', 740, 430, { size: 38, color: rgba('#ffe8a0', 0.85) });
    box(x, 250, 580, 1230, 596, 0.06, '#9a6a40', { lw: 2 });
    win(x, 1380, 150, 460, 470, (a, b, w, h) => { vgrad(x, a, b, w, h, SKY.gold.slice(1)); cloud(x, a + 200, b + 120, 300, 50, CLOUD.gold, 6); hills(x, b + h - 60, '#9aa0b8', 20, 3); treeP(x, a + 120, b + h + 60, 0.7, '#62a04e', '#5e3e2e', 4, { flat: true }); bush(x, a + 360, b + h, 200, '#5a9a4a', 2); }, '#f2e8d8');
    box(x, 1350, 626, 1870, 656, 0.05, '#e0d0b8', { lw: 3 });
    box(x, 80, 300, 200, 460, 0.01, '#f4f0e0', { lw: 2 }); text(x, 'MAP', 140, 380, { size: 26, color: '#7a5a3a' });
    F(x, () => ell(x, 1290, 250, 46, 46), '#f4f0e8', { lw: 4 }); x.save(); x.strokeStyle = INK; x.lineWidth = 4; x.beginPath(); x.moveTo(1290, 250); x.lineTo(1290, 220); x.moveTo(1290, 250); x.lineTo(1310, 262); x.stroke(); x.restore();
    floorP(x, 840, '#b8865a', 'planks');
    lightShaft(x, [[1380, 620], [1840, 620], [1700, 1080], [1000, 1080]], '#fff0c8', 0.18); floorLight(x, [[1260, 860], [1660, 860], [1640, 1060], [1080, 1060]], '#ffe8b8', 0.22);
  }, tone: { lx: 0.85, ly: 0.3 } },
  classDesks: { paint: (x) => { BG.classroom.paint(x); }, tone: { lx: 0.85, ly: 0.3 }, front: (x) => { for (const dx of [140, 700, 1260]) { box(x, dx, 900, dx + 520, 940, 0, '#c8945a'); box(x, dx + 20, 940, dx + 500, 1100, 0, '#a87444'); } } },
  hallway: { paint: (x) => {
    vp(960, 480); ceiling(x, 80, '#ece0cc');
    for (const lx of [300, 960, 1620]) { F(x, () => poly(x, [[lx - 130, 10], [lx + 130, 10], [lx + 110, 44], [lx - 110, 44]]), '#fffbe8', { lw: 2 }); glow(x, lx, 30, 240, '#fff8e0', 0.35); }
    wallP(x, '#e8dcc8', 80, 820);
    sign(x, 960, 160, 520, 66, 'IFVENTURE HIGH', '#5a2a2a', '#ffe8b0', 38);
    for (let i = 0; i < 14; i++) { const lx = 60 + i * 132, c = i % 5 === 2 ? '#e8705a' : '#4a7ac8'; box(x, lx, 240, lx + 120, 800, 0.03, c, { lw: 3 }); for (let k = 0; k < 4; k++) F(x, () => x.rect(lx + 30, 280 + k * 12, 60, 5), shade(c, -0.3), { line: false }); F(x, () => rr(x, lx + 92, 480, 10, 40, 4), '#d8d8e0', { lw: 1.5 }); }
    floorP(x, 820, '#d8d0c8', 'tiles', { gloss: true });
    for (let i = 0; i < 14; i++) { x.save(); x.globalAlpha = 0.12; x.fillStyle = i % 5 === 2 ? '#e8705a' : '#4a7ac8'; x.fillRect(60 + i * 132, 830, 120, 90); x.restore(); }
  }, tone: { lx: 0.5, ly: 0 } },
  cafeteria: { paint: (x) => {
    vp(960, 460); ceiling(x, 70, '#f4e8cc');
    wallP(x, '#f0e0b8', 70, 760);
    for (const wx of [140, 700, 1260]) win(x, wx, 120, 460, 300, viewOut(x, 'gold'), '#f4ead8');
    box(x, -10, 500, W + 10, 760, 0, '#c8d8c0', { lw: 3 }); text(x, 'LUNCH', 960, 560, { size: 58, color: '#5a7a4a' });
    box(x, 200, 610, 1720, 640, 0.04, '#e0e4e8', { lw: 3 }); for (let i = 0; i < 8; i++) F(x, () => rr(x, 260 + i * 180, 590, 120, 24, 8), ['#e8b04a', '#e86a5a', '#7ad08a', '#f4e8c8'][i % 4], { lw: 2 });
    floorP(x, 760, '#e8dccc', 'tiles', { gloss: true });
    for (const [tx, ty, tw] of [[200, 720, 560], [1160, 720, 560]]) { ao(x, tx + tw / 2, ty + 160, tw * 0.55, 16, 0.35); box(x, tx, ty, tx + tw, ty + 40, 0.05, '#d8a868'); F(x, () => x.rect(tx + 40, ty + 40, 20, 120), '#666'); F(x, () => x.rect(tx + tw - 60, ty + 40, 20, 120), '#666'); }
    for (const wx of [140, 700, 1260]) floorLight(x, [[wx, 780], [wx + 460, 780], [wx + 560, 900], [wx + 60, 900]], '#fff0c8', 0.16);
  }, front: (x, t, o) => { if (o.table) { box(x, 260, 880, 1660, 940, 0, '#d8a868'); box(x, 280, 940, 1640, 1100, 0, '#b88848'); } }, tone: { lx: 0.5, ly: 0.1 } },

  // ---- neighbourhood ----
  street: { paint: (x, o) => {
    const night = o.night; vp(960, 620);
    sky(x, night ? 'night' : 'gold', 700, { seed: 8, moon: night ? [1600, 140] : null, sun: night ? null : [1600, 260], sunR: 380, sunS: 44 });
    treeLine(x, 640, night ? '#1c1a3a' : '#8a86a8', 7, 1);
    house(x, 120, 700, 660, 420, night ? '#5a5070' : '#f2cf74', night ? '#2a2038' : '#b8503a', { lit: night, door: '#6a3a8a', view: night ? 'night' : 'gold' });
    box(x, 800, 470, 1060, 700, 0.1, night ? '#4a4460' : '#e8c068', { lw: 3 }); box(x, 820, 520, 1040, 700, 0, night ? '#3a3448' : '#cfd2d8', { lw: 3 }); x.save(); x.strokeStyle = rgba(INK, 0.3); x.lineWidth = 2; for (let py = 545; py < 700; py += 30) { x.beginPath(); x.moveTo(820, py); x.lineTo(1040, py); x.stroke(); } x.restore();
    F(x, () => x.rect(905, 330, 10, 140), '#6a6a72', { lw: 2 }); box(x, 860, 300, 960, 360, 0.02, '#f4f4f4', { lw: 3 }); F(x, () => ell(x, 910, 372, 34, 8), '#e85a2a', { lw: 2 });
    house(x, 1220, 700, 600, 400, night ? '#3e4a5e' : '#8ea0b8', night ? '#20202e' : '#5a4a6a', { lit: night, door: '#4a5a7a', view: night ? 'night' : 'gold' });
    fence(x, 640, 60, night ? '#8a8098' : '#efe2cc', 40, 800, { gate: [560, 700] });
    box(x, -10, 700, W + 10, 770, 0, night ? '#4a4658' : '#d6cdc2', { lw: 2 }); x.save(); x.strokeStyle = rgba(INK, 0.25); x.lineWidth = 2; for (let px = 0; px < W; px += 120) { x.beginPath(); x.moveTo(px, 700); x.lineTo(px - 20, 770); x.stroke(); } x.restore();
    box(x, -10, 770, W + 10, 790, 0, night ? '#5a5668' : '#bdb4aa', { lw: 2 });
    vgrad(x, 0, 790, W, 290, night ? ['#2a2836', '#1c1a26'] : ['#6a6670', '#4e4c56']); strokes(x, 0, 790, W, 290, night ? '#3a3846' : '#7a7680', 260, 30, 0.2, 9);
    x.save(); x.strokeStyle = night ? '#8a8670' : '#f0e8c8'; x.lineWidth = 10; x.setLineDash([90, 70]); x.beginPath(); x.moveTo(0, 940); x.lineTo(W, 940); x.stroke(); x.restore();
    ell(x, 1500, 1010, 70, 14); x.fillStyle = '#3a3840'; x.fill();
    bush(x, 100, 700, 180, '#4f8a4a', 4); bush(x, 1180, 700, 140, '#4f8a4a', 5); bush(x, 1860, 700, 160, '#4f8a4a', 6);
    box(x, 1110, 600, 1160, 640, 0.02, '#3a5a8a', { lw: 2 }); F(x, () => x.rect(1131, 640, 8, 60), '#4a4a50', { lw: 1 });
    if (night) { F(x, () => x.rect(1260, 380, 14, 320), '#3a3a44'); F(x, () => rr(x, 1240, 364, 56, 26, 8), '#5a5a64'); glow(x, 1268, 390, 300, '#ffd88a', 0.55); floorLight(x, [[1100, 800], [1440, 800], [1560, 1080], [980, 1080]], '#ffd88a', 0.15); }
    else castShadow(x, [[780, 700], [120, 700], [-80, 790], [600, 790]], 0.22);
  }, tone: (o) => (o.night ? { sh: '#1a1a5a', sa: 0.25, lc: '#9a9aff', la: 0.12, lx: 0.83, ly: 0.12 } : { lx: 0.83, ly: 0.24, lc: '#ffd0a0', la: 0.28 }) },
  yard: { paint: (x, o) => {
    vp(960, 600);
    sky(x, 'gold', 620, { seed: 6, sun: [300, 180], sunR: 360, sunS: 40 });
    treeLine(x, 560, '#8a8aa8', 9, 0.9);
    house(x, 1080, 560, 560, 380, '#8ea0b8', '#5a4a6a', { door: '#4a5a7a', view: 'gold' });
    house(x, 1670, 560, 210, 220, '#9a7a5a', '#6a4a3a', { d: 0.06, door: '#5a3a24', shadow: false, windows: false });
    text(x, 'SHED', 1775, 395, { size: 22, color: '#f4e4c4' });
    treeP(x, 260, 610, 1.1, '#6aa652', '#5e3e2e', 3);
    fence(x, 520, 190, '#e2cfae');
    ground(x, 700, '#8ab060', '#5f9446', 8);
    flowers(x, 712, 760, 40, 5);
    castShadow(x, [[260, 700], [520, 730], [540, 760], [230, 740]], 0.3);
    if (o.junk) { ao(x, 1330, 900, 220, 20, 0.5); box(x, 1180, 760, 1480, 900, 0.06, '#8a6a8a'); box(x, 1200, 700, 1460, 780, 0.05, '#9a7a9a'); box(x, 1530, 760, 1700, 900, 0.05, '#a8784a'); box(x, 1560, 700, 1680, 760, 0.04, '#c8a070'); F(x, () => ell(x, 1100, 880, 60, 20), '#5a5a64', { lw: 2 }); }
  }, tone: { lx: 0.16, ly: 0.16, lc: '#ffd8a0', la: 0.28 } },
  garden: { paint: (x) => {
    vp(960, 520);
    sky(x, 'gold', 540, { seed: 14 });
    treeLine(x, 470, '#8a8aa8', 11, 0.9);
    fence(x, 300, 260, '#e6d4b0');
    bush(x, 300, 560, 600, '#5a9a4a', 5); bush(x, 1500, 560, 700, '#5a9a4a', 6);
    ground(x, 540, '#88aa5c', '#5a8c42', 15, { tufts: 120 });
    house(x, 840, 540, 240, 200, '#9a7a5a', '#6a4a3a', { d: 0.05, door: '#4a2e1e', shadow: false, windows: false });
    for (const [x0, x1, y0, y1] of [[180, 820, 640, 700], [1100, 1760, 640, 700], [80, 860, 820, 900], [1060, 1860, 820, 900]]) box(x, x0, y0, x1, y1, 0.05, '#9a6a44', { top: '#6a4a2e' });
    flowers(x, 600, 700, 50, 21); flowers(x, 770, 900, 60, 22);
  }, tone: { lx: 0.2, ly: 0.1 } },
  shed: { paint: (x) => {
    vp(960, 640);
    sky(x, 'gold', 560, { seed: 44, sun: [1650, 200], sunR: 400 });
    treeLine(x, 520, '#8a86a8', 12, 1);
    ground(x, 760, '#8ab060', '#5f9446', 45);
    castShadow(x, [[460, 860], [1460, 860], [1000, 980], [300, 980]], 0.3);
    house(x, 460, 860, 1000, 600, '#9a7a5a', '#6a4a3a', { d: 0.08, door: '#3a2418', shadow: false, windows: false });
    x.save(); x.strokeStyle = rgba('#5a4030', 0.45); x.lineWidth = 3; for (let px = 480; px < 1460; px += 50) { x.beginPath(); x.moveTo(px, 270); x.lineTo(px, 860); x.stroke(); } x.restore();
    box(x, 820, 480, 1100, 860, 0.02, '#3a2418', { lw: 4 });
    sign(x, 960, 330, 220, 60, 'DEREK', '#f4e4c4', '#5a3a2a', 36);
    flowers(x, 900, 1040, 30, 45);
  }, tone: { lx: 0.86, ly: 0.18, lc: '#ffd0a0', la: 0.3 } },
  alley: { paint: (x) => {
    vp(960, 560);
    vgrad(x, 0, 0, W, 360, ['#2e2458', '#8a5a8a']); cloudBands(x, CLOUD.dusk, 300, 7, 4, 0.8);
    box(x, 700, 160, 1220, 760, 0, '#5a3a50', { lw: 2 }); win(x, 800, 260, 120, 140, (a, b, w, h) => vgrad(x, a, b, w, h, ['#ffe2a0', '#ff9a5a']), '#4a2a30'); glow(x, 860, 330, 200, '#ffb060', 0.35);
    for (const s of [-1, 1]) { const xe = s < 0 ? 700 : 1220, xo = s < 0 ? -20 : W + 20, pts = [[xo, -40], [xe, 160], [xe, 760], [xo, 1080]]; F(x, () => poly(x, pts), s < 0 ? '#8a4a3a' : '#7a4a4a', { lw: 3 }); x.save(); poly(x, pts); x.clip(); x.strokeStyle = rgba('#3a1a14', 0.35); x.lineWidth = 2; for (let k = 0; k < 22; k++) { const u = k / 22; x.beginPath(); x.moveTo(xo, -40 + u * 1120); x.lineTo(xe, 160 + u * 600); x.stroke(); } x.restore(); }
    vgrad(x, 0, 760, W, 320, ['#5a5060', '#2a2430']); puddles(x, 800, 6, 3, '#9aa8e8');
    F(x, () => poly(x, [[120, 120], [300, 170], [300, 380], [120, 360]]), '#ffd88a', { lw: 3 }); glow(x, 210, 260, 220, '#ffb060', 0.4);
    F(x, () => x.rect(1300, 400, 16, 520), '#3a3a44'); F(x, () => rr(x, 1280, 388, 56, 24, 8), '#5a5a64'); glow(x, 1308, 410, 320, '#ffd27a', 0.5);
    for (const [bx, c] of [[880, '#4a7a5a'], [1060, '#5a6a8a']]) { ao(x, bx, 902, 110, 12, 0.5); box(x, bx - 80, 720, bx + 80, 900, 0.05, c, { lw: 3 }); box(x, bx - 92, 700, bx + 92, 730, 0.04, shade(c, -0.2), { lw: 3 }); }
  }, tone: { sh: '#3a1a5a', sa: 0.22, lc: '#ffc070', la: 0.15, lx: 0.68, ly: 0.38 }, bloom: 0.6 },
  shop: { paint: (x) => {
    vp(960, 600);
    sky(x, 'gold', 400, { seed: 43, cloudH: 150, cloudN: 4 });
    box(x, 160, 160, 1760, 920, 0, '#e8c48a', { lw: 4 }); x.save(); x.beginPath(); x.rect(160, 160, 1600, 760); x.clip(); x.strokeStyle = rgba('#a07a4a', 0.25); x.lineWidth = 2; for (let py = 180; py < 920; py += 26) { x.beginPath(); x.moveTo(160, py); x.lineTo(1760, py); x.stroke(); } x.restore();
    box(x, 130, 140, 1790, 170, 0.05, '#d8a868', { lw: 3 });
    sign(x, 960, 240, 980, 108, 'MARCUS REPAIRS', '#3a5a8a', '#ffe8a0', 64);
    for (let i = 0; i < 10; i++) F(x, () => poly(x, [[240 + i * 60, 330], [300 + i * 60, 330], [300 + i * 60, 360], [270 + i * 60, 380], [240 + i * 60, 360]]), i % 2 ? '#e85a4a' : '#f4f0e8', { lw: 2 });
    win(x, 260, 400, 560, 360, (a, b, w, h) => { vgrad(x, a, b, w, h, ['#5a6a7a', '#3a4a5a']); for (let i = 0; i < 4; i++) box(x, a + 40 + i * 120, b + 200, a + 130 + i * 120, b + 330, 0.02, ['#e85a4a', '#4a9ad8', '#f2b03a', '#6ac08a'][i], { lw: 2 }); for (let i = 0; i < 3; i++) F(x, () => rr(x, a + 60 + i * 160, b + 60, 110, 70, 8), '#9aa0a8', { lw: 2 }); }, '#3a5a8a', { cross: false });
    box(x, 1100, 380, 1400, 920, 0.03, '#3a5a8a', { lw: 4 }); F(x, () => x.rect(1120, 400, 260, 240), '#bfe0f0', { lw: 2 }); text(x, 'OPEN', 1250, 520, { size: 54, color: '#d83a3a' });
    box(x, -10, 920, W + 10, 1080, 0, '#bdb4aa', { lw: 2 }); x.save(); x.strokeStyle = rgba(INK, 0.25); x.lineWidth = 2; for (let px = 0; px < W; px += 160) { x.beginPath(); x.moveTo(px, 920); x.lineTo(px - 60, 1080); x.stroke(); } x.restore();
    box(x, 1500, 820, 1640, 920, 0.05, '#6a8a6a'); bush(x, 1570, 820, 140, '#5a9a4a', 8);
  }, tone: { lx: 0.2, ly: 0.05 } },
  clinicExt: { paint: (x) => {
    vp(960, 600);
    sky(x, 'gold', 500, { seed: 21, cloudH: 140, cloudN: 4 });
    box(x, -10, 140, W + 10, 840, 0, '#dcd2c4', { lw: 4 }); x.save(); x.strokeStyle = rgba('#8a7a6a', 0.28); x.lineWidth = 2; for (let py = 160; py < 840; py += 40) { x.beginPath(); x.moveTo(0, py); x.lineTo(W, py); x.stroke(); } x.restore();
    box(x, -10, 120, W + 10, 150, 0.04, '#b8aa98', { lw: 3 });
    sign(x, 1100, 250, 900, 100, 'IFVENTURE ANIMAL CLINIC', '#3a8a7a', '#ffffff', 50);
    win(x, 300, 400, 380, 260, (a, b, w, h) => { vgrad(x, a, b, w, h, ['#cfeee2', '#9ad0c4']); box(x, a + 60, b + 150, a + 300, b + 260, 0.02, '#f4f4f8', { lw: 2 }); }, '#f4f4f4');
    F(x, () => poly(x, [[1360, 330], [1680, 330], [1720, 380], [1320, 380]]), '#3a8a7a', { lw: 3 });
    box(x, 1400, 380, 1640, 840, 0.03, '#3a8a7a', { lw: 4 }); F(x, () => x.rect(1420, 400, 200, 260), rgba('#bfe8f0', 0.9), { lw: 2 }); F(x, () => rr(x, 1600, 600, 12, 60, 5), '#e8e8ec', { lw: 1.5 });
    box(x, -10, 840, W + 10, 1080, 0, '#c6bcb0', { lw: 2 }); strokes(x, 0, 840, W, 240, '#8a8078', 200, 40, 0.2, 5);
    bush(x, 900, 840, 300, '#5a9a4a', 4); bush(x, 140, 840, 220, '#5a9a4a', 7);
    castShadow(x, [[1640, 840], [1760, 900], [1500, 900], [1400, 840]], 0.25);
  }, tone: { lx: 0.1, ly: 0.05 } },
  clinic: { paint: (x) => {
    vp(960, 460); ceiling(x, 60, '#e8f4f0');
    wallP(x, '#cfeee2', 60, 820);
    sign(x, 960, 120, 760, 76, 'IFVENTURE ANIMAL CLINIC', '#3a8a7a', '#ffffff', 42);
    for (let r_ = 0; r_ < 2; r_++) for (let c = 0; c < 3; c++) { const cx = 1180 + c * 230, cy = 260 + r_ * 270; box(x, cx, cy, cx + 210, cy + 240, 0.04, '#e8eef2', { lw: 4 }); F(x, () => x.rect(cx + 12, cy + 12, 186, 216), '#3a4450', { lw: 2 }); x.save(); x.strokeStyle = '#a8b4c0'; x.lineWidth = 5; for (let k = 1; k < 8; k++) { x.beginPath(); x.moveTo(cx + k * 26, cy + 12); x.lineTo(cx + k * 26, cy + 228); x.stroke(); } x.restore(); }
    box(x, 200, 520, 820, 580, 0.05, '#f4f4f8'); box(x, 240, 580, 780, 820, 0, '#9ad0c4');
    box(x, 300, 220, 540, 400, 0.01, '#fff6e8', { lw: 3 }); F(x, () => ell(x, 420, 300, 50, 40), '#e8a85a', { lw: 2 }); text(x, 'LOVE PETS', 420, 370, { size: 24, color: '#3a8a7a' });
    F(x, () => rr(x, 560, 470, 60, 50, 6), '#f4f4f8', { lw: 2 }); F(x, () => rr(x, 640, 480, 40, 40, 6), '#e86a6a', { lw: 2 });
    floorP(x, 820, '#eaf2f0', 'tiles', { gloss: true });
    ao(x, 510, 826, 320, 16, 0.4); ao(x, 1520, 826, 380, 16, 0.4);
    for (const lx of [400, 1500]) glow(x, lx, 40, 300, '#fffff0', 0.3);
  }, tone: { lc: '#f4fff8', la: 0.15, lx: 0.5, ly: 0 } },
  wildlife: { paint: (x, o) => {
    vp(960, 560);
    sky(x, 'gold', 600, { seed: 17, sun: [1500, 160], sunR: 380 });
    hills(x, 520, '#9aa8b8', 60, 9, 180, '#f0d0c0'); treeLine(x, 560, '#7a9a7a', 13, 1);
    if (o.pool) {
      box(x, -10, 560, W + 10, 1080, 0, '#e8e0d0', { lw: 3 });
      x.save(); rr(x, 60, 620, 1800, 460, 30); x.clip(); vgrad(x, 60, 620, 1800, 460, ['#7ad8f0', '#2a8ac0', '#1a5a98']); x.strokeStyle = 'rgba(255,255,255,0.3)'; x.lineWidth = 3; for (let i = 0; i < 30; i++) { const yy = 660 + i * 15; x.beginPath(); x.moveTo(60, yy); for (let px = 60; px < 1860; px += 60) x.lineTo(px, yy + Math.sin(px * 0.02 + i) * 4); x.stroke(); } x.restore();
      x.save(); rr(x, 60, 620, 1800, 460, 30); x.lineWidth = 8; x.strokeStyle = '#3aa8d8'; x.stroke(); x.restore();
      for (let px = 40; px < W; px += 120) F(x, () => x.rect(px, 520, 12, 100), '#9aa0a8', { lw: 2 }); F(x, () => x.rect(0, 520, W, 12), '#9aa0a8', { lw: 2 });
    } else {
      ground(x, 560, '#a8b070', '#7a9a50', 19);
      F(x, () => smooth(x, [[1100, 640], [1240, 520], [1420, 540], [1500, 650]]), '#a89a90', { lw: 4 }); F(x, () => smooth(x, [[200, 760], [300, 680], [460, 690], [520, 780]]), '#9a8a80', { lw: 4 });
      F(x, () => ell(x, 900, 700, 260, 40), '#6ab0d8', { lw: 3 }); glow(x, 900, 700, 200, '#ffffff', 0.15);
      fence(x, 600, 60, '#c8b08a', 0, 700); fence(x, 600, 60, '#c8b08a', 1300, W);
      treeP(x, 300, 640, 1.2, '#5a9a4a', '#5e3e2e', 3); treeP(x, 1650, 600, 1.0, '#6aa852', '#5e3e2e', 6);
    }
    box(x, 470, 40, 1450, 140, 0.02, '#3a5a2a', { lw: 4 }); text(x, 'IFVENTURE WILDLIFE CENTER', 960, 90, { size: 50, color: '#fff0c0' });
    if (o.rescue) sign(x, 960, 210, 560, 70, 'NEW RESCUE PROGRAM', '#d8463a', '#ffffff', 40);
  }, anim: (x, t, o) => { if (o.pool) { x.save(); x.globalCompositeOperation = 'screen'; x.strokeStyle = 'rgba(255,255,255,0.22)'; x.lineWidth = 3; for (let i = 0; i < 10; i++) { const yy = 680 + i * 40, off = (t * 30 + i * 140) % 300; x.beginPath(); for (let px = 60 + off - 300; px < 1860; px += 300) { x.moveTo(px, yy); x.quadraticCurveTo(px + 50, yy - 6, px + 100, yy); } x.stroke(); } x.restore(); } }, tone: { lx: 0.78, ly: 0.12 } },
  park: { paint: (x, o) => {
    vp(960, 620);
    sky(x, o.eve ? 'dusk' : 'gold', 640, { seed: 11, sun: [1240, 330], sunR: 460, sunS: 44 });
    hills(x, 560, o.eve ? '#7a5a8a' : '#a0a0b8', 50, 6, 180, '#f0c8c0'); treeLine(x, 610, o.eve ? '#5a4a6a' : '#7a9a80', 21, 1);
    ground(x, 620, '#9ab468', '#5f9446', 12, { tufts: 220 });
    treeP(x, 1650, 640, 0.9, '#5a9a4a', '#5e3e2e', 8); treeP(x, 1450, 620, 0.7, '#e89ab8', '#5e3e2e', 9, { blossom: '#ffd0e0' });
    F(x, () => { x.beginPath(); x.moveTo(700, 620); x.quadraticCurveTo(1000, 760, 760, 1080); x.lineTo(1300, 1080); x.quadraticCurveTo(1200, 760, 880, 620); x.closePath(); }, '#e2d2b0', { lw: 3 }); strokes(x, 760, 640, 520, 440, '#b8a888', 50, 40, 0.15, 13);
    castShadow(x, [[380, 780], [760, 820], [800, 870], [340, 830]], 0.32);
    treeP(x, 380, 780, 1.45, '#5f9a4c', '#5e3e2e', 4);
    if (!o.noBench) { ao(x, 1200, 790, 220, 16, 0.45); castShadow(x, [[1020, 796], [1380, 796], [1460, 830], [1100, 830]], 0.25); box(x, 1020, 650, 1380, 672, 0.04, '#a8703e'); box(x, 1020, 700, 1380, 726, 0.06, '#b87a44'); for (const lx of [1040, 1344]) F(x, () => rr(x, lx, 640, 16, 156, 4), '#3a3a44', { lw: 2 }); }
    F(x, () => rr(x, 1500, 520, 14, 280, 4), '#2a2a34'); F(x, () => rr(x, 1480, 500, 54, 40, 10), '#f4e4b0'); glow(x, 1507, 520, 120, '#ffe8b0', 0.3);
    if (o.fountain) { ao(x, 960, 880, 420, 30, 0.45); F(x, () => ell(x, 960, 870, 370, 76), '#a8a0b0', { lw: 4 }); F(x, () => ell(x, 960, 850, 360, 70), '#c8c0d0', { lw: 4 }); F(x, () => ell(x, 960, 846, 320, 54), '#6ab0d8', { lw: 2 }); F(x, () => rr(x, 930, 700, 60, 150, 10), '#c8c0d0', { lw: 3 }); F(x, () => ell(x, 960, 700, 110, 24), '#b8b0c0', { lw: 3 }); F(x, () => ell(x, 960, 696, 90, 16), '#7ac0e0', { lw: 2 }); }
    sign(x, 230, 540, 300, 70, 'IFVENTURE PARK', '#3a5a3a', '#f4f0d0', 34); F(x, () => x.rect(222, 575, 14, 60), '#5e3e2e', { lw: 2 });
    bush(x, 1800, 820, 260, '#4f8a4a', 2); bush(x, 120, 900, 240, '#4f8a4a', 3);
    flowers(x, 900, 1060, 26, 31);
  }, anim: (x, t, o) => { if (o.fountain) { x.save(); x.strokeStyle = 'rgba(220,240,255,0.75)'; x.lineWidth = 6; x.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + t * 0.3, ph = (t * 1.6 + i / 8) % 1; x.beginPath(); x.moveTo(960, 690); x.quadraticCurveTo(960 + Math.cos(a) * 120, 560, 960 + Math.cos(a) * 200 * ph, 690 + 150 * ph); x.stroke(); } x.restore(); } }, tone: (o) => (o.eve ? { sh: '#3a2a6a', sa: 0.2, lc: '#ffb090', la: 0.26, lx: 0.65, ly: 0.3 } : { lx: 0.65, ly: 0.3, lc: '#ffd8a8', la: 0.26 }) },
  lake: { paint: (x) => {
    vp(960, 560);
    sky(x, 'dusk', 560, { seed: 23, sun: [1300, 500], sunR: 500, sunS: 64, sunC: '#ffe0a0' });
    hills(x, 520, '#6a4a7a', 60, 12, 200, '#c88aa0'); hills(x, 560, '#4a3a5a', 30, 13, 160);
    vgrad(x, 0, 560, W, 520, ['#e8907a', '#7a5090', '#3a2a5a']);
    x.save(); x.globalCompositeOperation = 'screen'; for (let i = 0; i < 30; i++) { const y = 572 + i * 17, w = 60 + i * 14 + hash(i) * 60; x.fillStyle = rgba('#ffd8a0', Math.max(0, 0.4 - i * 0.011)); rr(x, 1300 - w / 2 + (hash(i + 2) - 0.5) * 40, y, w, 4, 2); x.fill(); } x.restore();
    x.save(); x.strokeStyle = 'rgba(255,220,200,0.18)'; x.lineWidth = 2; for (let i = 0; i < 40; i++) { const y = 580 + Math.pow(i / 40, 1.5) * 500, px = hash(i) * W; x.beginPath(); x.moveTo(px, y); x.lineTo(px + 40 + i * 3, y); x.stroke(); } x.restore();
    F(x, () => poly(x, [[0, 820], [900, 760], [900, 790], [0, 900]]), '#8a5a3a', { lw: 4 }); x.save(); x.strokeStyle = rgba(INK, 0.4); x.lineWidth = 2; for (let i = 0; i < 18; i++) { const u = i / 18; x.beginPath(); x.moveTo(u * 900, 820 - u * 60); x.lineTo(u * 900, 900 - u * 110); x.stroke(); } x.restore();
    for (let i = 0; i < 6; i++) F(x, () => x.rect(80 + i * 150, 840 - i * 12, 18, 240), '#5a3820', { lw: 2 });
    for (let i = 0; i < 24; i++) { x.save(); x.strokeStyle = i % 2 ? '#3a4a2a' : '#2a3420'; x.lineWidth = 5; x.beginPath(); const rx = 1500 + i * 18; x.moveTo(rx, 1080); x.quadraticCurveTo(rx + 10, 900, rx + 20 * Math.sin(i), 760 + hash(i) * 80); x.stroke(); x.restore(); }
    treeP(x, 1780, 600, 0.8, '#3a3050', '#2a2030', 5, { flat: true });
  }, anim: (x, t) => { x.save(); x.strokeStyle = 'rgba(255,230,210,0.22)'; x.lineWidth = 2; for (let i = 0; i < 12; i++) { const yy = 600 + i * 38, off = (t * 20 + hash(i) * W) % (W + 200) - 200; x.beginPath(); x.moveTo(off, yy); x.lineTo(off + 90, yy); x.stroke(); } x.restore(); }, tone: { sh: '#4a2a6a', sa: 0.18, lc: '#ffb070', la: 0.3, lx: 0.68, ly: 0.46 } },
  // TV studio
  studio: { paint: (x) => {
    vp(960, 520);
    vgrad(x, 0, 0, W, H, ['#140c28', '#2e1650', '#22103a']);
    for (let i = 0; i < 7; i++) { const lx = 200 + i * 260; lightShaft(x, [[lx - 20, 0], [lx + 20, 0], [lx + 180, 820], [lx - 180, 820]], ['#ff6ab0', '#6ab8ff', '#ffd26a'][i % 3], 0.25); F(x, () => rr(x, lx - 26, 0, 52, 30, 6), '#2a2a34', { lw: 2 }); }
    F(x, () => x.rect(0, 30, W, 14), '#3a3a48', { lw: 2 });
    box(x, 420, 120, 1500, 540, 0, '#251a40', { lw: 4 }); x.save(); rr(x, 440, 140, 1040, 380, 14); x.clip(); vgrad(x, 440, 140, 1040, 380, ['#5a2a9a', '#c84a9a', '#ff9a5a']); cloudBands(x, CLOUD.dusk, 520, 8, 5, 0.6); x.restore();
    text(x, 'IFVENTURE', 960, 270, { size: 110, color: '#fff4e0', stroke: 10, strokeColor: '#3a1050' }); text(x, 'TONIGHT', 960, 390, { size: 96, color: '#ffd84a', stroke: 10, strokeColor: '#3a1050' });
    glow(x, 960, 330, 700, '#c84a9a', 0.3);
    vgrad(x, 0, 700, W, 380, ['#4a2a6a', '#1a1028']);
    x.save(); x.strokeStyle = rgba('#ff9ad8', 0.3); x.lineWidth = 3; for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(960, 860, 300 + i * 120, 60 + i * 26, 0, 0, TAU); x.stroke(); } x.restore();
    floorLight(x, [[700, 740], [1220, 740], [1400, 1080], [520, 1080]], '#ff9ad8', 0.12);
    ao(x, 1400, 984, 260, 16, 0.5); box(x, 1180, 720, 1620, 840, 0.06, '#e8e0f0', { lw: 4 }); box(x, 1200, 840, 1600, 980, 0, '#8a5ab8', { lw: 4 }); text(x, 'IFV', 1400, 910, { size: 60, color: '#ffd84a' });
    for (const [cx, s] of [[150, 1], [1790, -1]]) { F(x, () => rr(x, cx - 60, 560, 120, 80, 10), '#2a2a34', { lw: 3 }); F(x, () => rr(x, cx + s * 50, 580, 60, 40, 8), '#3a3a48', { lw: 2 }); F(x, () => x.rect(cx - 8, 640, 16, 300), '#3a3a44', { lw: 2 }); F(x, () => poly(x, [[cx - 80, 960], [cx + 80, 960], [cx, 900]]), '#2a2a34', { lw: 2 }); ell(x, cx - 40, 590, 6, 6); x.fillStyle = '#ff3a3a'; x.fill(); }
  }, front: (x, t, o) => { if (o.audience) audienceLayer(x, t); }, tone: { sh: '#2a1050', sa: 0.15, la: 0.08 }, vig: 0.65, bloom: 0.6 },

  // ---- the River Festival on the Ifventure Riverwalk ----
  festival: { paint: (x, o) => {
    vp(960, 560);
    sky(x, 'dusk', 600, { seed: 31, sun: [1600, 470], sunR: 420, sunS: 48 });
    hills(x, 520, '#5a3a7a', 50, 14, 200, '#c88aa8');
    vgrad(x, 0, 520, W, 120, ['#9a7ab8', '#5a4a90']); x.save(); x.strokeStyle = 'rgba(255,200,220,0.4)'; x.lineWidth = 3; for (let i = 0; i < 14; i++) { x.beginPath(); x.moveTo(hash(i) * W, 540 + i * 7); x.lineTo(hash(i) * W + 140, 540 + i * 7); x.stroke(); } x.restore();
    F(x, () => x.rect(-10, 630, W + 20, 30), '#bfb2c8', { lw: 3 }); for (let px = 0; px < W; px += 60) F(x, () => x.rect(px, 600, 8, 40), '#8a7a90', { lw: 1 });
    ground(x, 660, '#b8a090', '#7a6070', 9, { grass: false, pebbles: true });
    for (const [sx, c] of [[120, '#e85a5a'], [520, '#4a9ad8'], [1400, '#f2b03a']]) { box(x, sx, 470, sx + 260, 670, 0.05, '#f4ead8', { lw: 3 }); for (let k = 0; k < 6; k++) F(x, () => poly(x, [[sx - 10 + k * 47, 440], [sx + 37 + k * 47, 440], [sx + 37 + k * 47, 480], [sx + 13 + k * 47, 500], [sx - 10 + k * 47, 480]]), k % 2 ? c : '#fff6e8', { lw: 2 }); glow(x, sx + 130, 560, 160, '#ffd08a', 0.3); }
    text(x, 'FOOD', 250, 560, { size: 40, color: '#8a3a2a' });
    box(x, 860, 260, 1380, 290, 0.04, '#3a3040', { lw: 3 }); F(x, () => x.rect(860, 260, 20, 420), '#3a3040'); F(x, () => x.rect(1360, 260, 20, 420), '#3a3040');
    sign(x, 1120, 330, 480, 80, 'RIVER FESTIVAL', '#d8463a', '#fff4d0', 42);
    box(x, 880, 580, 1360, 680, 0.05, '#5a3a4a', { lw: 3 });
    stringLights(x, 0, 380, 860, 300, 100); stringLights(x, 1380, 300, W, 380, 100);
  }, people: (x, o) => { if (o.crowd !== false) { crowd(x, 700, 15, 5, 0.15); crowd(x, 760, 12, 6, 0.18); } }, anim: (x, t, o) => { if (o.flood) floodWater(x, t, o.flood); }, tone: { sh: '#3a1a6a', sa: 0.16, lc: '#ffb080', la: 0.26, lx: 0.83, ly: 0.43 }, bloom: 0.6 },
  stage: { paint: (x) => {
    vp(960, 520);
    sky(x, 'dusk', 760, { seed: 19, cloudN: 6 });
    for (let i = 0; i < 6; i++) { const lx = 200 + i * 300; lightShaft(x, [[lx - 16, 0], [lx + 16, 0], [lx + 200, 760], [lx - 200, 760]], ['#ffd26a', '#ff6ab0', '#6ab8ff'][i % 3], 0.28); }
    F(x, () => x.rect(0, 0, W, 28), '#2a2030', { lw: 2 }); for (let i = 0; i < 9; i++) F(x, () => rr(x, 100 + i * 220, 20, 60, 40, 8), '#3a3044', { lw: 2 });
    box(x, 300, 80, 1620, 380, 0, '#d8463a', { lw: 5 }); text(x, 'IFVENTURE', 960, 175, { size: 100, color: '#fff4d0', stroke: 10, strokeColor: '#5a1a1a' }); text(x, 'RIVER FESTIVAL', 960, 300, { size: 88, color: '#ffd84a', stroke: 10, strokeColor: '#5a1a1a' });
    for (const lx of [200, 1720]) { box(x, lx - 16, 0, lx + 16, 780, 0.02, '#3a3040', { lw: 2 }); x.save(); x.strokeStyle = rgba('#8a7a9a', 0.6); x.lineWidth = 2; for (let py = 0; py < 780; py += 40) { x.beginPath(); x.moveTo(lx - 16, py); x.lineTo(lx + 16, py + 40); x.stroke(); } x.restore(); }
    floorP(x, 760, '#7a5040', 'planks', { step: 140 });
    stringLights(x, 0, 420, W, 420, 120, '#ffe08a');
    floorLight(x, [[600, 780], [1320, 780], [1500, 1080], [420, 1080]], '#ffe0b0', 0.2);
  }, front: (x, t, o) => { if (o.audience) audienceLayer(x, t); }, tone: { sh: '#3a1a5a', sa: 0.14, lc: '#ffd0a0', la: 0.15, lx: 0.5, ly: 0.1 }, vig: 0.6, bloom: 0.6 },
  riverwalk: { paint: (x, o) => {
    vp(960, 470);
    sky(x, 'dusk', 520, { seed: 33, sun: [380, 440], sunR: 380, sunS: 44 });
    hills(x, 470, '#5a3a7a', 40, 16, 200, '#c08aa8'); treeLine(x, 480, '#4a3460', 17, 0.7);
    vgrad(x, 0, 470, W, 260, ['#8a74b0', '#4a3a78']);
    x.save(); x.globalCompositeOperation = 'screen'; for (let i = 0; i < 16; i++) { x.fillStyle = rgba('#ffd0a0', Math.max(0, 0.28 - i * 0.015)); rr(x, 300 + (hash(i) - 0.5) * 60, 482 + i * 14, 160 + i * 8, 3, 2); x.fill(); } x.restore();
    F(x, () => poly(x, [[0, 700], [W, 640], [W, 760], [0, 820]]), '#aaa2b2', { lw: 4 });
    x.save(); x.strokeStyle = rgba('#5a5060', 0.45); x.lineWidth = 2; for (let i = 0; i < 30; i++) { x.beginPath(); x.moveTo(i * 66, 700 - (i * 66 / W) * 60); x.lineTo(i * 66 - 20, 820 - (i * 66 / W) * 60); x.stroke(); } x.restore();
    ground(x, 760, '#c4ac9c', '#8a7078', 3, { grass: false, pebbles: true });
    for (let px = 0; px < W; px += 70) F(x, () => x.rect(px, 610 - px * 0.03, 8, 90), '#6a5a70', { lw: 1 }); F(x, () => poly(x, [[0, 610], [W, 552], [W, 564], [0, 622]]), '#6a5a70', { lw: 2 });
    for (const lx of [300, 980, 1660]) { F(x, () => x.rect(lx, 420 - lx * 0.03, 12, 300), '#3a3044', { lw: 2 }); F(x, () => rr(x, lx - 16, 404 - lx * 0.03, 44, 26, 8), '#5a5064', { lw: 2 }); glow(x, lx + 6, 420 - lx * 0.03, 180, '#ffd88a', 0.5); }
    stringLights(x, 0, 200, W, 160, 120);
    if (o.cracks) { x.save(); x.strokeStyle = '#2a1a20'; x.lineWidth = 6; x.beginPath(); x.moveTo(900, 690); x.lineTo(930, 730); x.lineTo(910, 760); x.lineTo(960, 800); x.moveTo(930, 730); x.lineTo(990, 720); x.stroke(); x.restore(); }
  }, people: (x, o) => { if (o.crowd !== false) { crowd(x, 790, 14, 8, 0.16); crowd(x, 840, 11, 11, 0.19); } }, anim: (x, t, o) => { riverAnim(x, t, 470, 250); if (o.flood) floodWater(x, t, o.flood); }, tone: { sh: '#3a1a6a', sa: 0.16, lc: '#ffb080', la: 0.24, lx: 0.2, ly: 0.42 }, bloom: 0.55 },
  embank: { paint: (x) => {
    vp(960, 300);
    sky(x, 'dusk', 300, { seed: 9, cloudN: 5 });
    box(x, -10, 200, W + 10, 900, 0, '#9a92a2', { lw: 4 }); x.save(); x.beginPath(); x.rect(0, 200, W, 700); x.clip(); for (let py = 220, row = 0; py < 900; py += 70, row++) for (let px = -((row % 2) * 70); px < W; px += 140) lit(x, () => rr(x, px + 4, py + 4, 132, 62, 6), mix('#9a92a2', hash(px + py) < 0.5 ? '#8a8098' : '#aaa2b0', 0.6), py, py + 66, { lw: 2 }); x.restore();
    strokes(x, 0, 200, W, 700, '#5a5060', 160, 40, 0.15, 9); vgrad(x, 0, 760, W, 140, [rgba('#3a4a2a', 0), rgba('#3a4a2a', 0.45)]);
    box(x, -10, 180, W + 10, 210, 0, '#b8b0c0', { lw: 3 }); for (let px = 0; px < W; px += 80) F(x, () => x.rect(px, 120, 10, 60), '#6a5a70', { lw: 1 }); F(x, () => x.rect(-10, 112, W + 20, 12), '#6a5a70', { lw: 2 });
    vgrad(x, 0, 900, W, 180, ['#6a5a8a', '#2a2a5a']);
  }, anim: (x, t, o, lt) => { const p = clamp((o.burst ?? -1) >= 0 ? (lt - o.burst) / 1.2 : 0); x.save(); x.strokeStyle = '#1a0e14'; x.lineWidth = 8; x.lineCap = 'round'; const n = Math.floor(clamp((lt - (o.crack ?? 0)) / 1.2) * 8); const P = [[960, 300], [1000, 380], [950, 450], [1040, 520], [990, 600], [1080, 680], [1020, 760], [1100, 860]]; x.beginPath(); x.moveTo(...P[0]); for (let i = 1; i <= Math.min(n, 7); i++) x.lineTo(...P[i]); x.stroke(); x.restore(); if (p > 0) {
      const u = lt - o.burst, hx = 1030, hy = 560, hr = 34 + p * 56, reach = Math.min(1, u / 0.45);
      x.save(); x.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = hr * (0.7 + hash(i + 40) * 0.55); x.lineTo(hx + Math.cos(a) * r * 1.25, hy + Math.sin(a) * r); } x.closePath(); x.fillStyle = '#231a30'; x.fill(); x.lineWidth = 5; x.strokeStyle = '#120a18'; x.stroke(); x.restore();
      const pool = clamp((u - 0.25) / 1.6);
      if (pool > 0) { const h = 40 + 150 * pool, hw = 260 + 1000 * pool; x.save(); x.beginPath(); x.moveTo(hx - hw, 1090); for (let xp = hx - hw; xp <= hx + hw; xp += 20) x.lineTo(xp, 1080 - h * (1 - Math.pow(Math.abs(xp - hx) / hw, 3)) + 9 * Math.sin(xp / 55 + u * 5)); x.lineTo(hx + hw, 1090); x.closePath(); const g = x.createLinearGradient(0, 1080 - h, 0, 1080); g.addColorStop(0, '#6aa8dc'); g.addColorStop(1, '#3a68a8'); x.fillStyle = g; x.fill(); x.lineWidth = 4; x.strokeStyle = '#22305a'; x.stroke(); x.restore(); }
      const J = [[-0.85, 0.85], [-0.4, 1.05], [0, 1.15], [0.4, 1.05], [0.85, 0.85]], N = 90, pts = [];
      for (let j = 0; j < J.length; j++) { const vx = J[j][0] * 420 * (0.6 + 0.4 * p), vy = -160 - 60 * J[j][1], g = 1500, T = (-vy + Math.sqrt(vy * vy + 2 * g * (1080 - hy))) / g; for (let k = 0; k <= N * reach; k++) { const s = k / N, tau = s * T; pts.push([hx + vx * tau, hy + vy * tau + 0.5 * g * tau * tau, (22 + 62 * s) * J[j][1] * (0.55 + 0.45 * p) * (1 + 0.12 * Math.sin(u * 14 + k * 0.45 + j * 2.3))]); } }
      x.save(); x.fillStyle = '#22305a'; for (const [px, py, r] of pts) { ell(x, px, py, r + 4, r + 4); x.fill(); }
      for (const [px, py, r] of pts) { ell(x, px, py, r, r); x.fillStyle = '#5a9ad6'; x.fill(); }
      for (let k = 0; k < pts.length; k += 3) { const [px, py, r] = pts[k]; ell(x, px - r * 0.3, py - r * 0.1, r * 0.22, r * 0.5); x.fillStyle = 'rgba(190,230,255,0.35)'; x.fill(); }
      for (let i = 0; i < 30; i++) { const j = i % J.length, ph = (u * 1.8 + hash(i + 60)) % 1, k = Math.floor(ph * N * reach), q = pts[Math.min(pts.length - 1, j * 0 + k + Math.floor(hash(i) * 3))]; if (!q) continue; ell(x, q[0] + (hash(i + 5) - 0.5) * q[2], q[1] + (hash(i + 6) - 0.5) * q[2], 5 + q[2] * 0.12, 4); x.fillStyle = 'rgba(245,252,255,0.9)'; x.fill(); }
      x.restore();
      x.save(); for (let i = 0; i < 40; i++) { const a = -Math.PI / 2 + (hash(i) - 0.5) * 2.8, sp = 220 + hash(i + 9) * 560, tt = (u * 1.3 + hash(i + 3)) % 1; ell(x, hx + Math.cos(a) * sp * tt, hy + Math.sin(a) * sp * tt + 900 * tt * tt, 14 * (1 - tt) + 4, 14 * (1 - tt) + 4); x.fillStyle = i % 3 ? 'rgba(150,215,245,0.9)' : 'rgba(240,250,255,0.95)'; x.fill(); } x.restore();
      if (pool > 0) { x.save(); x.globalAlpha = clamp(pool * 3); for (let i = 0; i < 14; i++) { const fx = hx + (hash(i + 20) - 0.5) * 900 * (0.3 + pool); ell(x, fx, 1080 - 30 - 120 * pool * (1 - Math.pow(Math.abs(fx - hx) / (260 + 1000 * pool), 3)) + Math.sin(u * 6 + i) * 6, 30 + hash(i) * 40, 10); x.fillStyle = 'rgba(240,250,255,0.8)'; x.fill(); } x.restore(); }
    } }, tone: { sh: '#3a1a6a', sa: 0.18, la: 0.1 } },
  tunnelExt: { paint: (x) => {
    vp(960, 640);
    vgrad(x, 0, 0, W, 320, ['#3a2a6a', '#8a5a8a']); cloudBands(x, CLOUD.dusk, 150, 4, 3, 0.8);
    box(x, -10, 160, W + 10, 300, 0, '#8a8292', { lw: 4 }); for (let px = 0; px < W; px += 60) F(x, () => x.rect(px, 100, 8, 70), '#5a5060', { lw: 1 }); F(x, () => x.rect(-10, 92, W + 20, 12), '#5a5060');
    box(x, -10, 300, W + 10, 1080, 0, '#7a7282', { lw: 3 }); x.save(); x.beginPath(); x.rect(0, 300, W, 780); x.clip(); x.strokeStyle = rgba('#4a4050', 0.4); x.lineWidth = 2; for (let py = 320, row = 0; py < 1080; py += 64, row++) for (let px = -((row % 2) * 64); px < W; px += 128) x.strokeRect(px + 3, py + 3, 122, 58); x.restore(); strokes(x, 0, 300, W, 600, '#4a4050', 200, 40, 0.2, 11);
    const arch = () => { x.beginPath(); x.moveTo(620, 1080); x.lineTo(620, 560); x.arc(960, 560, 340, Math.PI, 0); x.lineTo(1300, 1080); x.closePath(); };
    F(x, arch, '#1a1420', { lw: 6 });
    x.save(); arch(); x.clip(); const g = x.createRadialGradient(960, 700, 40, 960, 700, 420); g.addColorStop(0, '#3a3040'); g.addColorStop(1, '#0e0a12'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.strokeStyle = rgba('#5a5068', 0.6); for (let i = 1; i < 6; i++) { const s = 1 - i * 0.15; x.lineWidth = 10 * s; x.beginPath(); x.moveTo(960 - 340 * s, 1080); x.lineTo(960 - 340 * s, 640 - 80 * s); x.arc(960, 640 - 80 * s, 340 * s, Math.PI, 0); x.lineTo(960 + 340 * s, 1080); x.stroke(); } glow(x, 960, 700, 160, '#ffe8a0', 0.25); x.restore();
    for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI; F(x, () => { x.beginPath(); x.arc(960, 560, 380, a - 0.08, a + 0.08); x.arc(960, 560, 340, a + 0.08, a - 0.08, true); x.closePath(); }, '#8a8296', { lw: 2 }); }
    text(x, 'SERVICE TUNNEL', 960, 230, { size: 40, color: '#f4e04a', stroke: 6 });
    F(x, () => poly(x, [[460, 820], [600, 760], [620, 790], [480, 850]]), '#e8c04a', { lw: 3 }); F(x, () => poly(x, [[1340, 780], [1480, 840], [1460, 870], [1320, 810]]), '#e8c04a', { lw: 3 });
  }, anim: (x, t, o, lt) => {
    waterLevel(x, t, (o.water ?? 0.25) + (o.rise ?? 0) * lt, 0, W);
    if (o.collapse !== undefined && lt > o.collapse) { // the arch caves in: blocks rain down and pile up, then dust rolls out
      const u = lt - o.collapse;
      for (let i = 0; i < 60; i++) { const d0 = i * 0.018, v = u - d0; if (v <= 0) continue; const k = i / 60, tx = 640 + hash(i + 3) * 640, ty = 1090 - k * 560 - hash(i + 7) * 40, y0 = 240 + hash(i) * 120, f = Math.min(1, v / 0.32), y = y0 + (ty - y0) * f * f, r = 34 + hash(i + 11) * 38, a = hash(i + 5) * 6 + (1 - f) * v * 9;
        x.save(); x.translate(tx, y); x.rotate(a); F(x, () => poly(x, [[-r, -r * 0.6], [r * 0.7, -r * 0.8], [r, r * 0.5], [-r * 0.6, r * 0.7]]), ['#8a8292', '#7a7282', '#9a92a2', '#6a6274'][i % 4], { lw: 3 }); x.restore(); }
      const dA = clamp((u - 0.4) / 0.6) * clamp((3.2 - u) / 1.6); if (dA > 0) { x.save(); for (let i = 0; i < 16; i++) { const rr2 = 120 + (u - 0.4) * 160 + hash(i) * 80; ell(x, 960 + (hash(i + 2) - 0.5) * 1100 * Math.min(1, u * 0.6 + 0.3), 820 + (hash(i + 4) - 0.5) * 300, rr2, rr2 * 0.6); x.fillStyle = rgba('#b8acc0', 0.28 * dA); x.fill(); } x.restore(); }
    }
  }, tone: { sh: '#2a1a5a', sa: 0.2, la: 0.08 } },
  tunnel: { paint: (x, o) => {
    vp(960, 520);
    vgrad(x, 0, 0, W, H, ['#1a1622', '#2a2434', '#14101a']);
    for (let i = 0; i < 9; i++) { const s = 1 - i * 0.1; x.save(); x.strokeStyle = rgba('#6a6278', Math.max(0.1, 0.85 - i * 0.08)); x.lineWidth = 26 * s; x.beginPath(); x.ellipse(960, 520 + (1 - s) * 40, 1000 * s, 700 * s, 0, Math.PI * 1.02, Math.PI * 1.98); x.stroke(); x.restore(); }
    for (const s of [-1, 1]) { x.save(); x.strokeStyle = rgba('#4a4258', 0.7); x.lineWidth = 3; for (let k = 0; k < 7; k++) { x.beginPath(); x.moveTo(960 + s * 1000, 200 + k * 120); x.lineTo(960 + s * 200, 450 + k * 22); x.stroke(); } x.restore(); }
    glow(x, 960, 520, 260, '#3a3a5a', 0.5);
    box(x, 140, 260, 1780, 290, 0.03, '#6a5a48', { lw: 3 }); box(x, 180, 320, 1740, 342, 0.03, '#5a4a3a', { lw: 3 });
    for (const lx of [500, 960, 1420]) { F(x, () => rr(x, lx - 40, 120, 80, 36, 10), '#f4e8b0'); glow(x, lx, 140, 300, '#ffe8a0', 0.45); lightShaft(x, [[lx - 40, 156], [lx + 40, 156], [lx + 200, 760], [lx - 200, 760]], '#ffe8a0', 0.08); }
    if (o.door !== false) { box(x, 1380, 360, 1680, 880, 0.03, '#6a7480', { lw: 6 }); for (let k = 0; k < 6; k++) F(x, () => ell(x, 1400 + (k % 2) * 260, 400 + Math.floor(k / 2) * 200, 8, 8), '#3a3a44', { lw: 1 }); F(x, () => rr(x, 1400, 600, 40, 70, 8), '#c8b04a', { lw: 2 }); F(x, () => rr(x, 1470, 420, 160, 60, 6), '#e8c04a', { lw: 2 }); text(x, 'DANGER', 1550, 452, { size: 28, color: '#3a2a1a' }); }
    tube(x, 180, 700, 940, 770, '#7a6a58'); for (const bx of [300, 620, 880]) F(x, () => rr(x, bx, 690, 24, 90, 4), '#5a4a3a', { lw: 2 });
    if (o.hatch) { box(x, 520, 790, 740, 910, 0.04, '#58606a', { lw: 5 }); F(x, () => rr(x, 600, 820, 60, 16, 6), '#c8b04a', { lw: 2 }); }
    puddles(x, 900, 5, 6, '#6a8ab8');
  }, anim: (x, t, o, lt) => waterLevel(x, t, (o.water ?? 0.2) + (o.rise ?? 0) * lt, 0, W), tone: { sh: '#1a2a5a', sa: 0.22, lc: '#ffe8a0', la: 0.1, lx: 0.5, ly: 0.12 }, vig: 0.7, bloom: 0.7 },
  chamber: { paint: (x, o) => { // small maintenance room behind the hatch
    vp(960, 560);
    vgrad(x, 0, 0, W, H, ['#2a2434', '#3a3244', '#1a1622']);
    const bw = [[360, 210], [1560, 210], [1560, 820], [360, 820]];
    F(x, () => poly(x, [[0, 0], [W, 0], bw[1], bw[0]]), '#3a3446', { lw: 4 }); x.save(); x.strokeStyle = rgba('#120e18', 0.5); x.lineWidth = 3; for (let i = 1; i < 6; i++) { const u = i / 6; x.beginPath(); x.moveTo(u * W, 0); x.lineTo(360 + u * 1200, 210); x.stroke(); } x.restore();
    F(x, () => poly(x, [[0, 0], bw[0], bw[3], [0, H]]), '#4a4258', { lw: 4 }); F(x, () => poly(x, [[W, 0], bw[1], bw[2], [W, H]]), '#4a4258', { lw: 4 });
    lit(x, () => poly(x, bw), '#625a70', 210, 820, { lw: 4 }); strokes(x, 360, 210, 1200, 610, '#3a3248', 160, 40, 0.18, 21);
    x.save(); x.strokeStyle = rgba('#2a2436', 0.5); x.lineWidth = 2; for (let py = 260; py < 820; py += 90) { x.beginPath(); x.moveTo(360, py); x.lineTo(1560, py); x.stroke(); } x.restore();
    F(x, () => poly(x, [bw[3], bw[2], [W, H], [0, H]]), '#4a4252', { lw: 4 }); strokes(x, 0, 820, W, 260, '#2a2232', 120, 60, 0.2, 23);
    tube(x, 360, 300, 1560, 352, '#7a6a58'); tube(x, 360, 380, 1560, 412, '#5a6a72'); for (const bx of [520, 960, 1400]) F(x, () => rr(x, bx - 10, 290, 20, 130, 4), '#4a3a2a', { lw: 2 });
    tube(x, 1440, 420, 1484, 820, '#6a5a4a'); F(x, () => ell(x, 1462, 600, 34, 22), '#8a2a2a', { lw: 3 }); F(x, () => rr(x, 1440, 590, 44, 20, 6), '#c8b04a', { lw: 2 });
    box(x, 560, 520, 760, 700, 0.03, '#58606a', { lw: 4 }); F(x, () => rr(x, 600, 560, 120, 24, 6), '#e8c04a', { lw: 2 }); text(x, 'VALVES', 660, 580, { size: 18, color: '#3a2a1a' });
    F(x, () => ell(x, 150, 600, 120, 170), '#120e16', { lw: 6 }); x.save(); ell(x, 150, 600, 116, 166); x.clip(); glow(x, 170, 600, 220, '#ffe0a0', 0.35); x.restore(); F(x, () => ell(x, 150, 600, 140, 190), 'rgba(0,0,0,0)', { lw: 8, ink: '#58606a' });
    x.save(); x.strokeStyle = '#120e18'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(820, 0); x.lineTo(860, 60); x.lineTo(840, 110); x.lineTo(900, 170); x.moveTo(860, 60); x.lineTo(930, 70); x.moveTo(1240, 40); x.lineTo(1200, 120); x.lineTo(1250, 190); x.stroke(); x.restore();
    x.save(); x.strokeStyle = '#2a2430'; x.lineWidth = 4; x.beginPath(); x.moveTo(960, 0); x.lineTo(960, 170); x.stroke(); x.restore(); F(x, () => ell(x, 960, 196, 26, 30), '#fff2c0', { lw: 3 }); x.save(); x.strokeStyle = '#2a2430'; x.lineWidth = 3; for (const dx of [-22, 0, 22]) { x.beginPath(); x.moveTo(960 + dx * 0.6, 168); x.quadraticCurveTo(960 + dx * 1.5, 196, 960 + dx * 0.6, 226); x.stroke(); } x.restore();
    glow(x, 960, 200, 520, '#ffe0a0', 0.42); lightShaft(x, [[930, 220], [990, 220], [1360, 1080], [560, 1080]], '#ffe8b0', 0.1);
    F(x, () => poly(x, [[1200, 900], [1500, 880], [1540, 960], [1230, 985]]), '#3a3a44', { lw: 3 }); x.save(); x.strokeStyle = '#1a1a22'; x.lineWidth = 3; for (let k = 1; k < 6; k++) { x.beginPath(); x.moveTo(1200 + k * 52, 898 - k * 3); x.lineTo(1230 + k * 52, 983 - k * 3); x.stroke(); } x.restore();
    for (const [cx, cy, r] of [[420, 960, 40], [470, 990, 26], [1700, 1000, 50], [1640, 1030, 30]]) F(x, () => poly(x, [[cx - r, cy + r * 0.4], [cx - r * 0.6, cy - r * 0.6], [cx + r * 0.3, cy - r * 0.8], [cx + r, cy + r * 0.3]]), '#6a6270', { lw: 3 });
    puddles(x, 880, 6, 31, '#6a8ab8');
  }, anim: (x, t, o, lt) => waterLevel(x, t, (o.water ?? 0.06) + (o.rise ?? 0) * lt, 0, W), tone: { sh: '#1a2a5a', sa: 0.2, lc: '#ffe0a0', la: 0.16, lx: 0.5, ly: 0.18 }, vig: 0.7, bloom: 0.7 },
  aftermath: { paint: (x) => {
    vp(960, 600);
    sky(x, 'night', 600, { seed: 41, cloudKind: 'dusk', cloudA: 0.5 });
    hills(x, 560, '#2a2040', 40, 18); treeLine(x, 580, '#1c1830', 19, 0.8);
    vgrad(x, 0, 560, W, 120, ['#4a4a7a', '#2a2a5a']);
    ground(x, 660, '#6a5a6a', '#3a2a3a', 41, { grass: false, pebbles: true }); puddles(x, 700, 14, 41, '#8aa8e0');
    ao(x, 1580, 742, 260, 16, 0.5); box(x, 1350, 480, 1810, 700, 0.05, '#f4f0f0', { lw: 4 }); F(x, () => x.rect(1350, 560, 460, 30), '#d83a3a', { lw: 2 }); F(x, () => ell(x, 1440, 700, 42, 42), '#222'); F(x, () => ell(x, 1720, 700, 42, 42), '#222'); text(x, 'AMBULANCE', 1580, 530, { size: 34, color: '#d83a3a' }); F(x, () => rr(x, 1370, 500, 120, 50, 6), '#9ad0f0', { lw: 2 });
    F(x, () => rr(x, 1500, 456, 60, 24, 6), '#3a6aff', { lw: 2 }); F(x, () => rr(x, 1600, 456, 60, 24, 6), '#ff3a3a', { lw: 2 });
    x.save(); x.strokeStyle = '#f2c12e'; x.lineWidth = 10; x.setLineDash([40, 30]); x.beginPath(); x.moveTo(0, 760); x.quadraticCurveTo(700, 730, 1300, 780); x.stroke(); x.restore();
  }, people: (x) => crowd(x, 770, 8, 13, 0.17, { pose: 'stand', face: 'worried', x0: 60, x1: 1280 }), anim: (x, t) => { const on = Math.floor(t * 4) % 2; glow(x, 1530, 468, 380, on ? '#ff3a3a' : '#3a6aff', 0.45); glow(x, 300, 300, 600, on ? '#3a6aff' : '#ff3a3a', 0.18); }, tone: { sh: '#1a1a5a', sa: 0.22, la: 0.05 }, vig: 0.6, bloom: 0.6 },
  void: { paint: (x) => { vgrad(x, 0, 0, W, H, ['#1a1030', '#2a1848', '#1a1030']); cloudBands(x, ['#2e1e50', '#4a3470', '#1e1238'], H, 5, 10, 0.7); glow(x, W / 2, H / 2, 700, '#6a4aa8', 0.25); }, tone: { la: 0, sa: 0.05 }, vig: 0.7 },
};
function riverAnim(x, t, y0, h) { x.save(); x.strokeStyle = 'rgba(255,220,240,0.25)'; x.lineWidth = 3; for (let i = 0; i < 14; i++) { const yy = y0 + 20 + i * (h / 16), off = (t * 40 + hash(i) * W) % (W + 300) - 300; x.beginPath(); x.moveTo(off, yy); x.lineTo(off + 120 + hash(i + 2) * 120, yy); x.stroke(); } x.restore(); }
function waterLevel(x, t, lvl, x0, x1) { const y = H - clamp(lvl) * H; x.save(); x.beginPath(); x.moveTo(x0, H); for (let px = x0; px <= x1; px += 40) x.lineTo(px, y + Math.sin(px * 0.02 + t * 4) * 10 + Math.sin(px * 0.05 - t * 6) * 5); x.lineTo(x1, H); x.closePath(); const g = x.createLinearGradient(0, y, 0, H); g.addColorStop(0, 'rgba(110,150,200,0.85)'); g.addColorStop(1, 'rgba(30,40,80,0.95)'); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(220,240,255,0.7)'; x.lineWidth = 4; x.stroke(); for (let i = 0; i < 12; i++) { const fx = (hash(i) * (x1 - x0) + t * 120 * (i % 2 ? 1 : -1)) % (x1 - x0); ell(x, x0 + Math.abs(fx), y + 6 + Math.sin(t * 5 + i) * 4, 30, 5); x.fillStyle = 'rgba(255,255,255,0.5)'; x.fill(); } x.restore(); }
function floodWater(x, t, amt) { waterLevel(x, t, 0.05 + amt * 0.3, 0, W); }
