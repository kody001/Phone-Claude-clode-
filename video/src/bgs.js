// Painterly backgrounds (reference look: textured, warm light, lilac shadows, dusk skies). Each is painted once at 1.2x and cached.
import { W, H, mk, clamp, lerp, rng, shade, mix, rgba, rr, ell, poly, smooth, grain, TAU, hash, text } from './lib.js';
const SC = 1.25, OUT = '#2b1a24';
const cache = new Map();
export function bgCanvas(id, o = {}, blur = false) {
  const key = id + JSON.stringify(o || {}) + (blur ? 'b' : '');
  if (cache.has(key)) { const v = cache.get(key); cache.delete(key); cache.set(key, v); return v; }
  let c;
  if (blur) { const src = bgCanvas(id, o, false); c = mk(src.width, src.height); const x = c.getContext('2d'); x.filter = `blur(${typeof blur === 'number' ? blur : 7}px)`; x.drawImage(src, 0, 0); }
  else {
    c = mk(W * SC, H * SC); const x = c.getContext('2d'); x.scale(SC, SC);
    const B = BG[id] || BG.plain; B.paint(x, o || {});
    grain(x, 0, 0, W, H, 0.2, 'overlay');
    if (B.light !== false) { const g = x.createRadialGradient(W * 0.2, 0, 0, W * 0.2, 0, W * 0.9); g.addColorStop(0, 'rgba(255,220,170,0.18)'); g.addColorStop(1, 'rgba(255,220,170,0)'); x.globalCompositeOperation = 'screen'; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; }
  }
  cache.set(key, c); while (cache.size > 7) cache.delete(cache.keys().next().value);
  return c;
}
// ---------- painting helpers ----------
const R = rng(42);
function F(x, path, fill, o = {}) { x.save(); path(); x.fillStyle = fill; x.fill(); if (o.line !== false) { x.lineWidth = o.lw ?? 3; x.strokeStyle = o.ink ?? rgba(OUT, 0.75); x.lineJoin = 'round'; x.stroke(); } x.restore(); }
function vgrad(x, x0, y0, w, h, stops) { const g = x.createLinearGradient(0, y0, 0, y0 + h); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); x.fillStyle = g; x.fillRect(x0, y0, w, h); }
function hgrad(x, x0, y0, w, h, stops) { const g = x.createLinearGradient(x0, 0, x0 + w, 0); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); x.fillStyle = g; x.fillRect(x0, y0, w, h); }
function glow(x, cx, cy, r, c, a = 0.6, mode = 'screen') { x.save(); x.globalCompositeOperation = mode; const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); x.restore(); }
function shadeRect(x, x0, y0, w, h, c = '#2a1640', a = 0.25) { x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = rgba(c, a); x.fillRect(x0, y0, w, h); x.restore(); }
function strokes(x, x0, y0, w, h, c, n = 200, len = 30, a = 0.18, seed = 1) { const r = rng(seed); x.save(); x.strokeStyle = c; x.lineCap = 'round'; for (let i = 0; i < n; i++) { const px = x0 + r() * w, py = y0 + r() * h; x.globalAlpha = a * (0.4 + r() * 0.6); x.lineWidth = 2 + r() * 5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * len * 2, py + (r() - 0.5) * len * 0.5); x.stroke(); } x.restore(); }
function sky(x, stops, h = H, seed = 3, cl = null) {
  vgrad(x, 0, 0, W, h, stops);
  if (cl) clouds(x, cl, h, seed);
}
function clouds(x, c, h, seed) {
  const r = rng(seed);
  for (let i = 0; i < 9; i++) {
    const cx = r() * W, cy = h * (0.12 + r() * 0.42), w = 220 + r() * 380;
    x.save(); x.globalAlpha = 0.55 + r() * 0.3;
    for (let k = 0; k < 7; k++) { const bx = cx + (k - 3) * w * 0.16, by = cy + Math.sin(k * 1.7) * 14 - (k === 3 ? 26 : 0), rr_ = w * (0.12 + r() * 0.09); ell(x, bx, by, rr_ * 1.5, rr_ * 0.7); x.fillStyle = c[0]; x.fill(); }
    for (let k = 0; k < 5; k++) { ell(x, cx + (k - 2) * w * 0.18, cy + 16, w * 0.12, w * 0.035); x.fillStyle = c[1]; x.fill(); }
    x.restore();
  }
}
function hills(x, y, c, amp = 60, seed = 2, step = 160) {
  const r = rng(seed); x.save(); x.beginPath(); x.moveTo(0, H); x.lineTo(0, y);
  for (let px = 0; px <= W + step; px += step) x.quadraticCurveTo(px - step / 2, y - amp * r(), px, y - amp * 0.4 * r());
  x.lineTo(W, H); x.closePath(); x.fillStyle = c; x.fill(); x.restore();
}
function tree(x, tx, ty, s, leaf = '#5f9a52', trunk = '#6a4430', seed = 5) {
  const r = rng(seed);
  F(x, () => { x.beginPath(); x.moveTo(tx - 22 * s, ty); x.quadraticCurveTo(tx - 10 * s, ty - 150 * s, tx - 14 * s, ty - 260 * s); x.lineTo(tx + 14 * s, ty - 260 * s); x.quadraticCurveTo(tx + 10 * s, ty - 150 * s, tx + 26 * s, ty); x.closePath(); }, trunk);
  for (let i = 0; i < 16; i++) {
    const a = r() * TAU, d = r() * 120 * s, bx = tx + Math.cos(a) * d * 1.3, by = ty - 300 * s + Math.sin(a) * d * 0.7, rad = (60 + r() * 50) * s;
    F(x, () => ell(x, bx, by, rad, rad * 0.85), mix(leaf, i % 3 ? '#2a4a3a' : '#e8e0a0', i % 3 ? 0.15 * r() : 0.25), { lw: 2.5 });
  }
  for (let i = 0; i < 10; i++) { const bx = tx - 80 * s + r() * 160 * s, by = ty - 360 * s + r() * 90 * s; ell(x, bx, by, 26 * s, 18 * s); x.fillStyle = rgba(shade(leaf, 0.35), 0.5); x.fill(); }
}
function bush(x, bx, by, w, c = '#4f8a4a', seed = 9) { const r = rng(seed); for (let i = 0; i < 7; i++) F(x, () => ell(x, bx - w / 2 + r() * w, by - r() * w * 0.25, w * (0.18 + r() * 0.12), w * (0.15 + r() * 0.08)), mix(c, i % 2 ? '#2a4a30' : '#d8e090', 0.2 * r()), { lw: 2.5 }); }
function win(x, x0, y0, w, h, skyc, frame = '#f2e6d2', o = {}) {
  F(x, () => rr(x, x0 - 14, y0 - 14, w + 28, h + 28, 6), frame);
  x.save(); rr(x, x0, y0, w, h, 2); x.clip(); vgrad(x, x0, y0, w, h, skyc);
  if (o.scene) o.scene(x0, y0, w, h);
  x.restore();
  x.save(); x.strokeStyle = frame; x.lineWidth = 12; x.beginPath(); x.moveTo(x0 + w / 2, y0); x.lineTo(x0 + w / 2, y0 + h); if (o.cross !== false) { x.moveTo(x0, y0 + h / 2); x.lineTo(x0 + w, y0 + h / 2); } x.stroke(); x.restore();
  if (o.curtain) for (const s of [0, 1]) F(x, () => { const cx = s ? x0 + w + 30 : x0 - 30; x.beginPath(); x.moveTo(cx - 50, y0 - 40); x.lineTo(cx + 50, y0 - 40); x.quadraticCurveTo(cx + (s ? -10 : 30), y0 + h * 0.6, cx + 40, y0 + h + 40); x.lineTo(cx - 40, y0 + h + 40); x.quadraticCurveTo(cx - 10, y0 + h * 0.5, cx - 50, y0 - 40); }, o.curtain);
}
function floorTiles(x, y0, c1, c2, n = 12) {
  vgrad(x, 0, y0, W, H - y0, [c1, shade(c1, -0.15)]);
  x.save(); x.strokeStyle = rgba(shade(c2, -0.3), 0.35); x.lineWidth = 3;
  for (let i = -n; i <= n * 2; i++) { x.beginPath(); x.moveTo(W / 2 + (i - n / 2) * 60, y0); x.lineTo(W / 2 + (i - n / 2) * 260, H); x.stroke(); }
  for (let k = 0; k < 9; k++) { const y = y0 + (H - y0) * Math.pow(k / 8, 1.6); x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
  x.restore();
}
function planks(x, y0, c, n = 9) { vgrad(x, 0, y0, W, H - y0, [c, shade(c, -0.25)]); x.save(); x.strokeStyle = rgba(shade(c, -0.45), 0.4); x.lineWidth = 3; for (let k = 0; k < n; k++) { const y = y0 + (H - y0) * Math.pow(k / n, 1.5); x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); } x.restore(); strokes(x, 0, y0, W, H - y0, shade(c, -0.3), 220, 60, 0.18, 4); }
function wall(x, c, y1 = H, light = true) { vgrad(x, 0, 0, W, y1, [shade(c, 0.06), c, shade(c, -0.12)]); strokes(x, 0, 0, W, y1, shade(c, -0.2), 260, 50, 0.1, 7); }
function sign(x, cx, cy, w, h, label, bg = '#3b2a4a', fg = '#ffe8b0', size = 46) { F(x, () => rr(x, cx - w / 2, cy - h / 2, w, h, 12), bg, { lw: 4 }); text(x, label, cx, cy + 2, { size, color: fg }); }
function house(x, hx, hy, w, h, wallc, roofc, o = {}) {
  F(x, () => poly(x, [[hx - 20, hy - h], [hx + w / 2, hy - h - h * 0.55], [hx + w + 20, hy - h]]), roofc, { lw: 4 });
  F(x, () => x.rect(hx, hy - h, w, h), wallc, { lw: 4 });
  shadeRect(x, hx, hy - h, w, 30, '#2a1640', 0.3);
  const lit = o.lit ? ['#ffd88a', '#ffb05a'] : ['#9fc4e8', '#6a8ab8'];
  win(x, hx + w * 0.12, hy - h * 0.78, w * 0.22, h * 0.28, lit, '#f4ead8');
  win(x, hx + w * 0.66, hy - h * 0.78, w * 0.22, h * 0.28, lit, '#f4ead8');
  F(x, () => rr(x, hx + w * 0.42, hy - h * 0.46, w * 0.16, h * 0.46, 4), o.door || '#7a3a2a', { lw: 3 });
  if (o.lit) { glow(x, hx + w * 0.23, hy - h * 0.64, 140, '#ffc070', 0.35); glow(x, hx + w * 0.77, hy - h * 0.64, 140, '#ffc070', 0.35); }
}
function fence(x, y, h, c = '#d8c6a8', x0 = 0, x1 = W) { for (let px = x0; px < x1; px += 54) F(x, () => poly(x, [[px, y], [px + 24, y - 18], [px + 48, y], [px + 48, y + h], [px, y + h]]), mix(c, '#8a7058', hash(px) * 0.2), { lw: 2.5 }); F(x, () => x.rect(x0, y + 30, x1 - x0, 16), shade(c, -0.12), { lw: 2 }); F(x, () => x.rect(x0, y + h - 46, x1 - x0, 16), shade(c, -0.12), { lw: 2 }); }
function grass(x, y0, c = '#6aa052', seed = 3) { vgrad(x, 0, y0, W, H - y0, [shade(c, 0.05), shade(c, -0.25)]); strokes(x, 0, y0, W, H - y0, shade(c, -0.35), 500, 14, 0.35, seed); strokes(x, 0, y0, W, H - y0, shade(c, 0.3), 220, 10, 0.3, seed + 1); }
function crowdBlobs(x, y, n, seed, scale = 1, dark = false) {
  const r = rng(seed), skins = ['#e8b894', '#c98a62', '#8a5a3a', '#f0cfb0', '#a86a48'], tops = ['#d8463a', '#3a7ad8', '#f2c12e', '#4aa86a', '#8a4fd8', '#f08a3a', '#2a2a3a', '#e85a9a', '#3ab0b0'];
  for (let i = 0; i < n; i++) {
    const cx = r() * W, cy = y + r() * 40 * scale, s = (0.7 + r() * 0.5) * scale, top = tops[(r() * tops.length) | 0], sk = skins[(r() * skins.length) | 0];
    F(x, () => rr(x, cx - 38 * s, cy - 70 * s, 76 * s, 120 * s, 30 * s), dark ? shade(top, -0.55) : top, { lw: 2 });
    F(x, () => ell(x, cx, cy - 105 * s, 40 * s, 44 * s), dark ? shade(sk, -0.55) : sk, { lw: 2 });
    if (r() < 0.6) F(x, () => { x.beginPath(); x.ellipse(cx, cy - 122 * s, 42 * s, 30 * s, 0, Math.PI, TAU); x.closePath(); }, dark ? '#140c14' : ['#2a1a10', '#e0a040', '#6a2a8a', '#c03a6a', '#1a1a2a'][(r() * 5) | 0], { lw: 2 });
  }
}
function stringLights(x, x0, y0, x1, y1, sag, c = '#ffd27a') { x.save(); x.strokeStyle = '#2a1a20'; x.lineWidth = 2; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag, x1, y1); x.stroke(); for (let i = 0; i <= 20; i++) { const u = i / 20, px = lerp(x0, x1, u), py = lerp(y0, y1, u) + sag * 4 * u * (1 - u) * 0.5 * 2 * 0.5 * 2; ell(x, px, py + 6, 6, 8); x.fillStyle = c; x.fill(); glow(x, px, py + 6, 26, c, 0.5); } x.restore(); }
function cabinets(x, x0, y0, w, h, c, n) { for (let i = 0; i < n; i++) { const cw = w / n; F(x, () => rr(x, x0 + i * cw + 4, y0, cw - 8, h, 6), c); F(x, () => rr(x, x0 + i * cw + 18, y0 + 14, cw - 36, h - 28, 4), shade(c, 0.06), { lw: 2 }); F(x, () => rr(x, x0 + i * cw + cw / 2 - 30, y0 + (y0 < 400 ? h - 34 : 22), 60, 10, 5), '#d8c08a', { lw: 1.5 }); } }
function lightShaft(x, pts, c = '#fff0c0', a = 0.22) { x.save(); x.globalCompositeOperation = 'screen'; const g = x.createLinearGradient(pts[0][0], pts[0][1], pts[2][0], pts[2][1]); g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; poly(x, pts); x.fill(); x.restore(); }

// ---------- the sets ----------
export const BG = {
  plain: { paint: (x) => vgrad(x, 0, 0, W, H, ['#8e6fb8', '#e9b98a']) },
  sunset: { paint: (x) => { // sunburst like the reference image
    vgrad(x, 0, 0, W, H, ['#f07a1e', '#f9a23a', '#ffd25e']); x.save(); x.globalCompositeOperation = 'screen';
    for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; x.fillStyle = rgba('#fff3c0', 0.12); poly(x, [[W / 2, 360], [W / 2 + Math.cos(a) * 1600, 360 + Math.sin(a) * 1600], [W / 2 + Math.cos(a + 0.12) * 1600, 360 + Math.sin(a + 0.12) * 1600]]); x.fill(); }
    x.restore(); glow(x, W / 2, 360, 520, '#fff8d8', 0.9); clouds(x, ['#ffc070', '#f59040'], 800, 12); hills(x, 900, '#d06a2a', 70, 3); hills(x, 960, '#a84a24', 50, 4); }, vig: 0.35 },
  globe: { paint: (x) => { vgrad(x, 0, 0, W, H, ['#1a1040', '#3a2470', '#7a4aa0']); const r = rng(5); for (let i = 0; i < 160; i++) { ell(x, r() * W, r() * H, r() * 2.4, r() * 2.4); x.fillStyle = rgba('#ffffff', 0.4 + r() * 0.6); x.fill(); } glow(x, W / 2, 560, 520, '#7ab8ff', 0.5); F(x, () => ell(x, W / 2, 560, 330, 330), '#2f7ad0', { lw: 5 }); x.save(); ell(x, W / 2, 560, 330, 330); x.clip(); const q = rng(8); for (let i = 0; i < 9; i++) { F(x, () => smooth(x, Array.from({ length: 7 }, (_, k) => [W / 2 - 260 + q() * 520 + Math.cos(k) * 90, 300 + q() * 520 + Math.sin(k) * 70])), ['#4aa860', '#6ac070', '#d8c070'][i % 3], { lw: 3 }); } const g = x.createRadialGradient(W / 2 - 120, 420, 40, W / 2, 560, 340); g.addColorStop(0, 'rgba(255,255,255,0.25)'); g.addColorStop(1, 'rgba(10,10,60,0.45)'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore(); }, vig: 0.6, light: false },
  kitchen: { paint: (x, o) => {
    const night = o.night, eve = o.eve;
    wall(x, night ? '#3a3a62' : eve ? '#e8b080' : '#f1d9a8', 820);
    vgrad(x, 0, 430, W, 130, [night ? '#5a6a90' : '#cfe6df', night ? '#4a5a80' : '#b8d8cf']);
    x.save(); x.strokeStyle = rgba('#ffffff', night ? 0.15 : 0.6); x.lineWidth = 2; for (let px = 0; px < W; px += 48) { x.beginPath(); x.moveTo(px, 430); x.lineTo(px, 560); x.stroke(); } for (let py = 430; py < 560; py += 26) { x.beginPath(); x.moveTo(0, py); x.lineTo(W, py); x.stroke(); } x.restore();
    const cab = night ? '#4a6a6a' : '#8fb59e';
    win(x, 1060, 170, 400, 250, night ? ['#0e1430', '#2a2a5a'] : eve ? ['#f08a4a', '#ffd08a'] : ['#8ec8f0', '#e8f4ff'], '#f6efe2', { curtain: night ? '#6a5a8a' : '#e86a5a', scene: (a, b, w, h) => { if (!night) { tree(x, a + 90, b + h + 30, 0.5, eve ? '#c07a3a' : '#6aa860'); } else { ell(x, a + 300, b + 70, 30, 30); x.fillStyle = '#f4f0d8'; x.fill(); } } });
    cabinets(x, 440, 110, 560, 230, cab, 3); cabinets(x, 1480, 110, 420, 230, cab, 2);
    F(x, () => x.rect(430, 560, 1500, 30), night ? '#6a5040' : '#c8955a', { lw: 3 });
    cabinets(x, 440, 590, 1480, 230, cab, 6);
    F(x, () => rr(x, 1560, 470, 300, 96, 8), night ? '#3a3a44' : '#3d3d46'); for (const bx of [1620, 1720, 1800]) F(x, () => ell(x, bx, 482, 34, 8), '#222', { lw: 2 });
    F(x, () => rr(x, 1580, 380, 110, 70, 20), '#e85a4a'); F(x, () => rr(x, 1700, 400, 130, 40, 12), '#555');
    floorTiles(x, 820, night ? '#3a3e5e' : '#e9dcc4', night ? '#2a2a40' : '#b89a7a');
    // fridge
    F(x, () => rr(x, 110, 140, 300, 690, 26), night ? '#aeb6cc' : '#f4f2ee', { lw: 4 });
    F(x, () => x.rect(110, 400, 300, 6), '#b8b8c0', { lw: 1 });
    F(x, () => rr(x, 370, 200, 16, 150, 6), '#9a9aa6', { lw: 2 }); F(x, () => rr(x, 370, 440, 16, 200, 6), '#9a9aa6', { lw: 2 });
    for (const [mx, my, c] of [[170, 220, '#ff6a8a'], [250, 260, '#6ab0ff'], [200, 520, '#ffd24a']]) F(x, () => rr(x, mx, my, 50, 36, 6), c, { lw: 2 });
    if (!night) lightShaft(x, [[1060, 420], [1460, 420], [1700, 1080], [900, 1080]], eve ? '#ffb070' : '#fff2c8', 0.25);
    if (night) { glow(x, 1260, 300, 300, '#8aa0ff', 0.25); }
    F(x, () => rr(x, 1100, 400, 70, 30, 6), '#c8673a'); F(x, () => ell(x, 1135, 388, 34, 28), '#5aa050');
  }, grade: null },
  bathroom: { paint: (x) => {
    vgrad(x, 0, 0, W, H, ['#bfe2e0', '#94c9c4']); x.save(); x.strokeStyle = rgba('#ffffff', 0.55); x.lineWidth = 2; for (let px = 0; px < W; px += 64) { x.beginPath(); x.moveTo(px, 0); x.lineTo(px, 860); x.stroke(); } for (let py = 0; py < 860; py += 64) { x.beginPath(); x.moveTo(0, py); x.lineTo(W, py); x.stroke(); } x.restore();
    F(x, () => rr(x, 760, 170, 420, 330, 30), '#cfe8f4', { lw: 6 }); x.save(); rr(x, 770, 180, 400, 310, 26); x.clip(); vgrad(x, 770, 180, 400, 310, ['#e8f6ff', '#a8d0e8']); x.fillStyle = rgba('#ffffff', 0.35); poly(x, [[820, 180], [900, 180], [800, 490], [770, 490]]); x.fill(); x.restore();
    F(x, () => rr(x, 700, 560, 540, 60, 12), '#f4f2ee'); F(x, () => rr(x, 740, 620, 460, 240, 10), '#d8a070'); F(x, () => ell(x, 970, 572, 150, 22), '#dde8ee', { lw: 2 });
    F(x, () => rr(x, 1000, 500, 40, 60, 8), '#ffffff'); F(x, () => rr(x, 1250, 480, 70, 90, 14), '#ff8a9a'); F(x, () => rr(x, 1262, 420, 10, 70, 4), '#4ab0ff'); F(x, () => rr(x, 1290, 430, 10, 60, 4), '#ffd24a');
    for (let i = 0; i < 8; i++) F(x, () => x.rect(40 + i * 60, 60, 60, 800), i % 2 ? '#f6f0ff' : '#c9b6ee', { lw: 1.5 });
    F(x, () => rr(x, 1500, 330, 200, 300, 16), '#f6c85a'); F(x, () => x.rect(1490, 320, 220, 20), '#9a9aa6');
    floorTiles(x, 860, '#e4ecf0', '#9ab0c0');
  } },
  classroom: { paint: (x) => {
    wall(x, '#ecd6b0', 840);
    F(x, () => rr(x, 240, 180, 1000, 400, 10), '#7a4a2a', { lw: 4 }); F(x, () => x.rect(262, 200, 956, 360), '#2f5a48', { lw: 2 });
    strokes(x, 262, 200, 956, 360, '#d8e8e0', 90, 40, 0.08, 3);
    text(x, 'HISTORY', 740, 260, { size: 56, color: rgba('#f4f4e8', 0.92), font: 'Inter, sans-serif' }); text(x, 'NAPOLEON  -  RUSSIA, 1812', 740, 350, { size: 40, color: rgba('#f4f4e8', 0.85) }); text(x, 'Why did the campaign fail?', 740, 430, { size: 38, color: rgba('#ffe89a', 0.85) });
    F(x, () => x.rect(250, 580, 980, 14), '#9a6a40');
    win(x, 1380, 150, 460, 470, ['#7ab8ee', '#d6ecff'], '#f2e8d8', { scene: (a, b, w, h) => { tree(x, a + 120, b + h + 60, 0.7, '#62a04e'); bush(x, a + 360, b + h, 200); } });
    F(x, () => x.rect(1350, 630, 520, 26), '#e0d0b8', { lw: 3 });
    F(x, () => rr(x, 80, 300, 120, 160, 8), '#f4f0e0'); text(x, 'MAP', 140, 380, { size: 26, color: '#7a5a3a' });
    planks(x, 840, '#b8865a');
  } },
  classDesks: { paint: (x) => { BG.classroom.paint(x); }, front: (x) => { for (const dx of [140, 700, 1260]) { F(x, () => rr(x, dx, 900, 520, 40, 8), '#c8945a', { lw: 3 }); F(x, () => x.rect(dx + 20, 940, 480, 160), '#a87444', { lw: 3 }); } } },
  schoolExt: { paint: (x) => {
    sky(x, ['#7a6ac8', '#e8a8c0', '#ffd8a0'], 700, 4, ['#f4c8d8', '#d898b8']);
    hills(x, 640, '#8a7ab0', 40, 2);
    F(x, () => x.rect(260, 250, 1400, 500), '#b85a44', { lw: 4 }); x.save(); x.strokeStyle = rgba('#7a3020', 0.35); x.lineWidth = 2; for (let py = 260; py < 750; py += 22) { x.beginPath(); x.moveTo(260, py); x.lineTo(1660, py); x.stroke(); } x.restore();
    F(x, () => poly(x, [[220, 250], [960, 120], [1700, 250]]), '#5a4a6a', { lw: 4 });
    sign(x, 960, 300, 760, 90, 'IFVENTURE HIGH SCHOOL', '#f4ead2', '#5a2a2a', 52);
    for (const wx of [330, 520, 1250, 1440]) { win(x, wx, 400, 150, 120, ['#a8d0f0', '#e0f0ff'], '#f4ead8'); win(x, wx, 580, 150, 110, ['#a8d0f0', '#e0f0ff'], '#f4ead8'); }
    F(x, () => rr(x, 830, 450, 260, 300, 6), '#3a6a8a', { lw: 4 }); F(x, () => x.rect(958, 450, 6, 300), '#2a4a6a');
    for (let i = 0; i < 4; i++) F(x, () => x.rect(760 - i * 30, 750 + i * 22, 400 + i * 60, 22), '#cfc4b8', { lw: 2 });
    grass(x, 840, '#7ab05a', 5); F(x, () => poly(x, [[820, 840], [1100, 840], [1300, 1080], [620, 1080]]), '#d8ccb8', { lw: 3 });
    tree(x, 140, 860, 1.0, '#6aa652', '#6a4430', 3); tree(x, 1790, 860, 1.05, '#6aa652', '#6a4430', 6);
  } },
  yard: { paint: (x, o) => {
    sky(x, ['#88a8e8', '#d8c8f0', '#ffe0c0'], 600, 6, ['#ffffff', '#e8d8f4']);
    house(x, 1080, 560, 560, 380, '#8ea0b8', '#5a4a6a', { door: '#4a5a7a' });
    F(x, () => x.rect(1660, 330, 220, 230), '#9a7a5a', { lw: 3 }); F(x, () => poly(x, [[1640, 340], [1770, 250], [1900, 340]]), '#6a4a3a', { lw: 3 }); F(x, () => rr(x, 1730, 410, 80, 150, 4), '#6a4a34', { lw: 3 }); text(x, 'SHED', 1770, 380, { size: 26, color: '#f4e4c4' });
    tree(x, 260, 600, 1.1, '#6aa652');
    fence(x, 520, 190, '#d9c3a0');
    grass(x, 700, '#79ad58', 8);
    for (let i = 0; i < 26; i++) { const fx = 60 + i * 70; F(x, () => ell(x, fx, 720 + Math.sin(i) * 8, 16, 14), ['#ff7a9a', '#ffd24a', '#b07aff', '#ff9a4a'][i % 4], { lw: 2 }); }
    if (o.junk) { F(x, () => rr(x, 1180, 760, 300, 140, 20), '#8a6a8a', { lw: 4 }); F(x, () => rr(x, 1200, 700, 260, 80, 18), '#9a7a9a', { lw: 3 }); F(x, () => poly(x, [[1520, 900], [1560, 740], [1680, 740], [1700, 900]]), '#a8784a', { lw: 3 }); F(x, () => x.rect(1540, 700, 150, 40), '#b88858', { lw: 3 }); F(x, () => rr(x, 1080, 820, 90, 120, 8), '#6a8aa8', { lw: 3 }); F(x, () => ell(x, 1300, 920, 70, 22), '#5a4a3a', { lw: 2 }); }
  } },
  street: { paint: (x, o) => {
    const night = o.night;
    sky(x, night ? ['#0c0c2a', '#2a1a50', '#4a2a6a'] : ['#7aa0e8', '#c8b8f0', '#ffd8b8'], 640, 8, night ? null : ['#ffffff', '#ead8f4']);
    if (night) { const r = rng(3); for (let i = 0; i < 90; i++) { ell(x, r() * W, r() * 480, 1.6, 1.6); x.fillStyle = rgba('#fff', 0.4 + r() * 0.5); x.fill(); } ell(x, 1600, 140, 54, 54); x.fillStyle = '#f6f0d8'; x.fill(); glow(x, 1600, 140, 200, '#d8d0ff', 0.4); }
    house(x, 120, 700, 660, 420, night ? '#5a5070' : '#f2cf74', night ? '#2a2038' : '#b8503a', { lit: night, door: '#6a3a8a' });
    F(x, () => x.rect(800, 470, 260, 230), night ? '#4a4460' : '#e8c068', { lw: 3 }); F(x, () => x.rect(820, 520, 220, 180), night ? '#3a3448' : '#cfd2d8', { lw: 3 });
    F(x, () => x.rect(905, 330, 10, 140), '#6a6a72', { lw: 2 }); F(x, () => x.rect(860, 300, 100, 60), '#f4f4f4', { lw: 3 }); F(x, () => ell(x, 910, 372, 34, 8), '#e85a2a', { lw: 2 });
    house(x, 1220, 700, 600, 400, night ? '#3e4a5e' : '#8ea0b8', night ? '#20202e' : '#5a4a6a', { lit: night, door: '#4a5a7a' });
    F(x, () => x.rect(0, 700, W, 70), night ? '#4a4658' : '#cfc6bc', { lw: 2 }); F(x, () => x.rect(0, 770, W, 310), night ? '#2a2836' : '#58565e', { lw: 0, line: false });
    x.save(); x.strokeStyle = night ? '#6a6670' : '#f0e8c8'; x.lineWidth = 10; x.setLineDash([80, 60]); x.beginPath(); x.moveTo(0, 940); x.lineTo(W, 940); x.stroke(); x.restore();
    bush(x, 100, 700, 180, '#4f8a4a'); bush(x, 1180, 700, 140, '#4f8a4a');
    if (night) { F(x, () => x.rect(1100, 420, 12, 300), '#3a3a44'); glow(x, 1106, 420, 260, '#ffd88a', 0.5); }
  }, grade: null },
  park: { paint: (x, o) => {
    sky(x, o.eve ? ['#7a5aa8', '#e88aa0', '#ffc888'] : ['#78a8ea', '#c8d8f8', '#fff0d0'], 620, 11, ['#ffffff', '#e0d8f8']);
    hills(x, 560, '#8ab0a0', 50, 6); hills(x, 610, '#6a9a6a', 40, 7);
    tree(x, 1650, 640, 0.9, '#5a9a4a', '#6a4430', 8); tree(x, 1450, 620, 0.7, '#e89ab8', '#6a4430', 9);
    grass(x, 620, '#78ac56', 12);
    F(x, () => { x.beginPath(); x.moveTo(700, 620); x.quadraticCurveTo(1000, 760, 760, 1080); x.lineTo(1300, 1080); x.quadraticCurveTo(1200, 760, 880, 620); x.closePath(); }, '#e2d2b0', { lw: 3 });
    tree(x, 380, 780, 1.45, '#5f9a4c', '#6a4430', 4);
    if (!o.noBench) { F(x, () => rr(x, 1020, 700, 360, 26, 6), '#a8703e'); F(x, () => rr(x, 1020, 650, 360, 22, 6), '#a8703e'); F(x, () => rr(x, 1040, 726, 16, 70, 4), '#3a3a44'); F(x, () => rr(x, 1344, 726, 16, 70, 4), '#3a3a44'); }
    F(x, () => rr(x, 1500, 520, 14, 280, 4), '#2a2a34'); F(x, () => rr(x, 1480, 500, 54, 40, 10), '#f4e4b0');
    if (o.fountain) { F(x, () => ell(x, 960, 860, 360, 80), '#b8b0c0', { lw: 4 }); F(x, () => ell(x, 960, 850, 320, 62), '#6ab0d8', { lw: 2 }); F(x, () => rr(x, 930, 700, 60, 150, 10), '#c8c0d0', { lw: 3 }); F(x, () => ell(x, 960, 700, 110, 24), '#b8b0c0', { lw: 3 }); }
    sign(x, 230, 540, 300, 70, 'IFVENTURE PARK', '#3a5a3a', '#f4f0d0', 34);
    bush(x, 1800, 820, 260, '#4f8a4a', 2); bush(x, 120, 900, 240, '#4f8a4a', 3);
  }, anim: (x, t, o) => { if (o.fountain) { x.save(); x.strokeStyle = 'rgba(220,240,255,0.7)'; x.lineWidth = 6; for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + t * 0.3, ph = (t * 1.6 + i / 6) % 1; x.beginPath(); x.moveTo(960, 690); x.quadraticCurveTo(960 + Math.cos(a) * 140, 560, 960 + Math.cos(a) * 240, 840); x.stroke(); ell(x, 960 + Math.cos(a) * 240 * ph, 690 - Math.sin(ph * Math.PI) * 120 + ph * 150, 6, 6); x.fillStyle = 'rgba(230,245,255,0.8)'; x.fill(); } x.restore(); } } },
  garden: { paint: (x) => {
    sky(x, ['#7ab0f0', '#cfe2ff', '#fff4d8'], 520, 14, ['#ffffff', '#e8e8ff']);
    fence(x, 300, 260, '#e0cca8'); bush(x, 300, 560, 600, '#5a9a4a', 5); bush(x, 1500, 560, 700, '#5a9a4a', 6);
    grass(x, 540, '#6aa852', 15);
    const r = rng(21);
    for (let i = 0; i < 70; i++) { const fx = r() * W, fy = 600 + r() * 480, s = 0.6 + (fy - 600) / 480; x.save(); x.strokeStyle = '#3a7a3a'; x.lineWidth = 5 * s; x.beginPath(); x.moveTo(fx, fy + 70 * s); x.lineTo(fx, fy); x.stroke(); x.restore(); const c = ['#ff6a9a', '#ffd24a', '#a87aff', '#ff8a4a', '#ffffff', '#6ad0ff'][i % 6]; for (let k = 0; k < 6; k++) F(x, () => ell(x, fx + Math.cos((k * TAU) / 6) * 18 * s, fy + Math.sin((k * TAU) / 6) * 18 * s, 15 * s, 15 * s), c, { lw: 1.5 }); F(x, () => ell(x, fx, fy, 10 * s, 10 * s), '#ffb02a', { lw: 1.5 }); }
  } },
  alley: { paint: (x) => {
    vgrad(x, 0, 0, W, 300, ['#3a2a5a', '#8a5a7a']);
    for (const [x0, w, c] of [[0, 640, '#8a4a3a'], [1280, 640, '#7a4a4a']]) { F(x, () => x.rect(x0, 0, w, 860), c, { lw: 3 }); x.save(); x.strokeStyle = rgba('#3a1a14', 0.35); x.lineWidth = 2; for (let py = 20; py < 860; py += 30) { x.beginPath(); x.moveTo(x0, py); x.lineTo(x0 + w, py); x.stroke(); for (let px = x0 + ((py / 30) % 2) * 30; px < x0 + w; px += 60) { x.beginPath(); x.moveTo(px, py); x.lineTo(px, py + 30); x.stroke(); } } x.restore(); }
    F(x, () => x.rect(640, 120, 640, 740), '#5a3a50', { lw: 2 }); F(x, () => x.rect(760, 300, 400, 560), '#3a2a40');
    win(x, 120, 160, 180, 200, ['#ffd88a', '#ff9a5a'], '#5a3a30', {}); glow(x, 210, 260, 200, '#ffb060', 0.35);
    vgrad(x, 0, 860, W, 220, ['#5a5060', '#2a2430']);
    F(x, () => x.rect(1180, 560, 60, 360), '#3a3a44'); glow(x, 1210, 560, 300, '#ffd27a', 0.45);
    for (const [bx, c] of [[880, '#4a7a5a'], [1060, '#5a6a8a']]) { F(x, () => rr(x, bx - 80, 700, 160, 200, 12), c, { lw: 4 }); F(x, () => rr(x, bx - 92, 680, 184, 36, 10), shade(c, -0.2), { lw: 4 }); }
    F(x, () => ell(x, 600, 980, 160, 26), 'rgba(120,140,200,0.4)', { line: false });
  }, grade: { c: '#6a3a8a', a: 0.25 } },
  livingroom: { paint: (x) => {
    wall(x, '#e6c6a6', 800); for (let px = 0; px < W; px += 80) { x.fillStyle = rgba('#c89a7a', 0.18); x.fillRect(px, 0, 30, 800); }
    win(x, 1300, 160, 420, 330, ['#8ac0f0', '#e8f4ff'], '#f4ead8', { curtain: '#7a5aa8', scene: (a, b, w, h) => tree(x, a + 300, b + h + 40, 0.6, '#6aa852') });
    for (const [fx, fy, c] of [[260, 220, '#6a8ad8'], [420, 260, '#e86a5a'], [560, 210, '#6ac08a']]) { F(x, () => x.rect(fx, fy, 110, 90), '#8a5a34', { lw: 3 }); F(x, () => x.rect(fx + 10, fy + 10, 90, 70), c, { lw: 1 }); }
    planks(x, 800, '#a8744a');
    F(x, () => ell(x, 960, 960, 560, 90), '#b85a6a', { lw: 3 });
    F(x, () => rr(x, 280, 560, 760, 120, 40), '#3aa0a0', { lw: 4 }); F(x, () => rr(x, 240, 640, 840, 180, 40), '#2f8a8a', { lw: 4 }); F(x, () => rr(x, 220, 600, 100, 230, 40), '#2a7a7a', { lw: 3 }); F(x, () => rr(x, 1000, 600, 100, 230, 40), '#2a7a7a', { lw: 3 });
    F(x, () => rr(x, 340, 590, 120, 90, 30), '#ffd27a', { lw: 3 }); F(x, () => rr(x, 860, 590, 120, 90, 30), '#e87aa0', { lw: 3 });
    F(x, () => x.rect(1180, 380, 26, 420), '#2a2a2a'); F(x, () => poly(x, [[1130, 380], [1250, 380], [1220, 300], [1160, 300]]), '#f4e0b0'); glow(x, 1193, 380, 240, '#ffd08a', 0.35);
    F(x, () => rr(x, 1350, 700, 400, 120, 8), '#7a5034', { lw: 3 });
  } },
  studio: { paint: (x) => {
    vgrad(x, 0, 0, W, H, ['#1a1030', '#3a1a5a', '#2a1440']);
    for (let i = 0; i < 7; i++) { const lx = 200 + i * 260; x.save(); x.globalCompositeOperation = 'screen'; const g = x.createLinearGradient(lx, 0, lx, 800); g.addColorStop(0, rgba(['#ff6ab0', '#6ab8ff', '#ffd26a'][i % 3], 0.35)); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; poly(x, [[lx - 20, 0], [lx + 20, 0], [lx + 160, 800], [lx - 160, 800]]); x.fill(); x.restore(); }
    F(x, () => rr(x, 420, 120, 1080, 420, 20), '#251a40', { lw: 4 }); x.save(); rr(x, 440, 140, 1040, 380, 14); x.clip(); vgrad(x, 440, 140, 1040, 380, ['#5a2a9a', '#c84a9a', '#ff9a5a']); for (let i = 0; i < 40; i++) { ell(x, 440 + hash(i) * 1040, 140 + hash(i + 50) * 380, 3, 3); x.fillStyle = 'rgba(255,255,255,0.6)'; x.fill(); } x.restore();
    text(x, 'IFVENTURE', 960, 270, { size: 110, color: '#fff4e0', stroke: 10, strokeColor: '#3a1050' }); text(x, 'TONIGHT', 960, 390, { size: 96, color: '#ffd84a', stroke: 10, strokeColor: '#3a1050' });
    vgrad(x, 0, 700, W, 380, ['#4a2a6a', '#1a1028']);
    x.save(); x.strokeStyle = rgba('#ff9ad8', 0.35); x.lineWidth = 3; for (let i = 0; i < 8; i++) { x.beginPath(); x.ellipse(960, 860, 300 + i * 120, 60 + i * 26, 0, 0, TAU); x.stroke(); } x.restore();
    F(x, () => rr(x, 1180, 720, 440, 120, 20), '#e8e0f0', { lw: 4 }); F(x, () => rr(x, 1200, 840, 400, 140, 10), '#8a5ab8', { lw: 4 });
  }, front: (x, t, o) => { if (o.audience) { crowdLayer(x, t); } }, grade: null, vig: 0.65 },
  wildlife: { paint: (x, o) => {
    sky(x, ['#7ab0f0', '#d8e8ff', '#fff0d0'], 600, 17, ['#ffffff', '#e8e4ff']);
    hills(x, 520, '#9ab0a0', 60, 9);
    if (o.pool) {
      F(x, () => x.rect(0, 560, W, 520), '#e8e0d0', { lw: 3 }); F(x, () => rr(x, 60, 620, 1800, 460, 30), '#3aa8d8', { lw: 6 });
      x.save(); rr(x, 60, 620, 1800, 460, 30); x.clip(); vgrad(x, 60, 620, 1800, 460, ['#6ad0f0', '#1a7ab8']); x.strokeStyle = 'rgba(255,255,255,0.35)'; x.lineWidth = 4; for (let i = 0; i < 30; i++) { x.beginPath(); const yy = 660 + i * 16; x.moveTo(60, yy); for (let px = 60; px < 1860; px += 60) x.quadraticCurveTo(px + 30, yy + 8 * Math.sin(px + i), px + 60, yy); x.stroke(); } x.restore();
      for (let px = 40; px < W; px += 120) F(x, () => x.rect(px, 520, 14, 100), '#9aa0a8', { lw: 2 }); F(x, () => x.rect(0, 520, W, 14), '#9aa0a8', { lw: 2 });
    } else {
      grass(x, 560, '#8aac5a', 19); tree(x, 300, 640, 1.2, '#5a9a4a'); tree(x, 1650, 600, 1.0, '#6aa852');
      F(x, () => smooth(x, [[1100, 640], [1240, 520], [1420, 540], [1500, 650]]), '#a89a90', { lw: 4 }); F(x, () => smooth(x, [[200, 760], [300, 680], [460, 690], [520, 780]]), '#9a8a80', { lw: 4 });
      F(x, () => ell(x, 900, 700, 260, 40), '#6ab0d8', { lw: 3 });
    }
    sign(x, 960, 90, 880, 100, 'IFVENTURE WILDLIFE CENTER', '#3a5a2a', '#fff0c0', 52);
    if (o.rescue) sign(x, 960, 210, 560, 70, 'NEW RESCUE PROGRAM', '#d8463a', '#ffffff', 40);
  } },
  bedroom: { paint: (x, o) => {
    const n = o.night;
    wall(x, n ? '#3a3a6a' : '#b8a8e0', 800);
    win(x, 1220, 150, 380, 330, n ? ['#0a0c28', '#262a5a'] : ['#8ac0f0', '#e8f4ff'], n ? '#8a8ab0' : '#f4ead8', { curtain: n ? '#4a3a70' : '#e8c060', scene: (a, b, w, h) => { if (n) { ell(x, a + 260, b + 80, 36, 36); x.fillStyle = '#f4f0d8'; x.fill(); for (let i = 0; i < 14; i++) { ell(x, a + hash(i) * w, b + hash(i + 7) * h * 0.7, 2, 2); x.fillStyle = '#fff'; x.fill(); } } else tree(x, a + 100, b + h + 40, 0.55, '#6aa852'); } });
    F(x, () => rr(x, 300, 190, 200, 270, 6), n ? '#4a4a8a' : '#ff8a5a', { lw: 3 }); text(x, 'ROAR', 400, 330, { size: 44, color: n ? '#8a8ad0' : '#fff4d0' });
    planks(x, 800, n ? '#3a3050' : '#a87a5a');
    F(x, () => rr(x, 140, 560, 900, 70, 20), n ? '#4a3a5a' : '#8a5a3a'); F(x, () => rr(x, 150, 420, 120, 300, 20), n ? '#4a3a5a' : '#8a5a3a');
    F(x, () => rr(x, 180, 600, 880, 230, 30), n ? '#5a4a8a' : '#c8a8e8', { lw: 4 }); F(x, () => rr(x, 200, 560, 200, 90, 40), n ? '#8a8ab8' : '#ffffff', { lw: 3 });
    F(x, () => rr(x, 1350, 560, 420, 36, 6), n ? '#4a3a5a' : '#9a6a44'); F(x, () => x.rect(1380, 596, 20, 230), '#6a4a34'); F(x, () => x.rect(1720, 596, 20, 230), '#6a4a34');
    F(x, () => x.rect(1630, 440, 10, 120), '#333'); F(x, () => poly(x, [[1590, 440], [1680, 440], [1660, 400], [1610, 400]]), n ? '#8a7a50' : '#ffd27a');
    if (o.laundry) { for (let i = 0; i < 9; i++) F(x, () => ell(x, 1500 + (i % 3) * 70 - 70, 900 - ((i / 3) | 0) * 40, 70, 34), ['#6a8ad8', '#e86a5a', '#f4f0e8', '#c3a3dc', '#3a3a4a'][i % 5], { lw: 2 }); }
    if (o.dogbed) { F(x, () => ell(x, 560, 960, 170, 50), '#e8a85a', { lw: 3 }); F(x, () => ell(x, 560, 950, 130, 32), '#fff0d8', { lw: 2 }); }
    if (n) glow(x, 1410, 300, 380, '#7a8aff', 0.25);
  }, grade: null },
  hallway: { paint: (x) => {
    wall(x, '#e8dcc8', 820);
    for (let i = 0; i < 14; i++) { const lx = 60 + i * 132; F(x, () => rr(x, lx, 240, 120, 560, 6), i % 5 === 2 ? '#e8705a' : '#4a7ac8', { lw: 3 }); for (let k = 0; k < 4; k++) F(x, () => x.rect(lx + 30, 280 + k * 12, 60, 5), shade('#4a7ac8', -0.3), { line: false }); F(x, () => rr(x, lx + 90, 480, 12, 40, 4), '#ddd', { lw: 1 }); }
    sign(x, 960, 150, 520, 70, 'IFVENTURE HIGH', '#5a2a2a', '#ffe8b0', 40);
    floorTiles(x, 820, '#d8d0c8', '#9a9088');
  } },
  cafeteria: { paint: (x) => {
    wall(x, '#f0e0b8', 760);
    for (const wx of [140, 700, 1260]) win(x, wx, 120, 460, 300, ['#8ac0f0', '#e8f4ff'], '#f4ead8');
    F(x, () => x.rect(0, 500, W, 260), '#c8d8c0', { lw: 3 }); text(x, 'LUNCH', 960, 560, { size: 60, color: '#5a7a4a' });
    floorTiles(x, 760, '#e8dccc', '#a89888');
    for (const [tx, ty, tw] of [[200, 720, 560], [1160, 720, 560]]) { F(x, () => rr(x, tx, ty, tw, 40, 10), '#d8a868', { lw: 3 }); F(x, () => x.rect(tx + 40, ty + 40, 20, 120), '#666'); F(x, () => x.rect(tx + tw - 60, ty + 40, 20, 120), '#666'); }
  }, front: (x, t, o) => { if (o.table) { F(x, () => rr(x, 260, 880, 1400, 60, 14), '#d8a868', { lw: 4 }); F(x, () => x.rect(280, 940, 1360, 160), '#b88848', { lw: 3 }); } } },
  clinic: { paint: (x) => {
    wall(x, '#cfeee2', 820);
    sign(x, 960, 110, 760, 80, 'IFVENTURE ANIMAL CLINIC', '#3a8a7a', '#ffffff', 44);
    for (let r_ = 0; r_ < 2; r_++) for (let c = 0; c < 3; c++) { const cx = 1180 + c * 230, cy = 260 + r_ * 270; F(x, () => rr(x, cx, cy, 210, 240, 8), '#e8eef2', { lw: 4 }); x.save(); x.strokeStyle = '#8a98a8'; x.lineWidth = 5; for (let k = 1; k < 8; k++) { x.beginPath(); x.moveTo(cx + k * 26, cy + 10); x.lineTo(cx + k * 26, cy + 230); x.stroke(); } x.restore(); }
    F(x, () => rr(x, 200, 520, 620, 60, 10), '#f4f4f8'); F(x, () => x.rect(240, 580, 540, 240), '#9ad0c4', { lw: 3 });
    F(x, () => rr(x, 300, 220, 240, 180, 10), '#fff6e8', { lw: 3 }); F(x, () => ell(x, 420, 300, 50, 40), '#e8a85a', { lw: 2 }); text(x, 'LOVE PETS', 420, 370, { size: 24, color: '#3a8a7a' });
    floorTiles(x, 820, '#eaf2f0', '#a0b8b0');
  } },
  clinicExt: { paint: (x) => {
    sky(x, ['#8aa0e0', '#e8c8e0', '#ffd8b0'], 500, 21, ['#ffffff', '#e8d8f0']);
    F(x, () => x.rect(0, 140, W, 700), '#d8cfc2', { lw: 4 }); x.save(); x.strokeStyle = rgba('#8a7a6a', 0.3); x.lineWidth = 2; for (let py = 160; py < 840; py += 40) { x.beginPath(); x.moveTo(0, py); x.lineTo(W, py); x.stroke(); } x.restore();
    sign(x, 1100, 250, 900, 100, 'IFVENTURE ANIMAL CLINIC', '#3a8a7a', '#ffffff', 50);
    win(x, 300, 400, 380, 260, ['#9ad0e0', '#e0f4f8'], '#f4f4f4'); F(x, () => rr(x, 1400, 380, 240, 460, 8), '#3a8a7a', { lw: 4 }); F(x, () => x.rect(1420, 400, 200, 200), '#bfe8f0', { lw: 2 });
    F(x, () => x.rect(0, 840, W, 240), '#bdb4aa', { lw: 2 }); strokes(x, 0, 840, W, 240, '#8a8078', 200, 40, 0.2, 5);
    bush(x, 900, 840, 300, '#5a9a4a', 4);
  } },
  lake: { paint: (x) => {
    sky(x, ['#5a4aa0', '#e87a8a', '#ffc070'], 560, 23, ['#ffb0a0', '#e88a9a']); glow(x, 1300, 520, 360, '#fff0b0', 0.7);
    hills(x, 520, '#6a4a7a', 60, 12); hills(x, 560, '#4a3a5a', 30, 13);
    vgrad(x, 0, 560, W, 520, ['#e8907a', '#6a4a8a', '#3a2a5a']); x.save(); x.strokeStyle = 'rgba(255,220,180,0.35)'; x.lineWidth = 4; for (let i = 0; i < 24; i++) { const y = 580 + i * 20; x.beginPath(); x.moveTo(1300 - 200 + hash(i) * 100, y); x.lineTo(1300 + 100 + hash(i + 3) * 100, y); x.stroke(); } x.restore();
    F(x, () => poly(x, [[0, 820], [900, 760], [900, 800], [0, 900]]), '#8a5a3a', { lw: 4 }); for (let i = 0; i < 6; i++) F(x, () => x.rect(80 + i * 150, 820 - i * 10, 18, 260), '#6a4028', { lw: 2 });
    for (let i = 0; i < 20; i++) { x.save(); x.strokeStyle = '#3a4a2a'; x.lineWidth = 5; x.beginPath(); const rx = 1500 + i * 22; x.moveTo(rx, 1080); x.quadraticCurveTo(rx + 10, 900, rx + 20 * Math.sin(i), 760 + hash(i) * 80); x.stroke(); x.restore(); }
  }, grade: { c: '#ff8a5a', a: 0.15 } },
  hallDoor: { paint: (x, o) => {
    wall(x, '#d8c0a8', 860);
    F(x, () => rr(x, 660, 140, 600, 760, 10), '#9a6a44', { lw: 5 }); F(x, () => rr(x, 700, 180, 520, 300, 8), '#a8784e', { lw: 3 }); F(x, () => rr(x, 700, 520, 520, 340, 8), '#a8784e', { lw: 3 }); F(x, () => ell(x, 1200, 560, 20, 20), '#e8c04a', { lw: 2 });
    sign(x, 960, 210, 220, 50, "CODY'S ROOM", '#f4ead8', '#5a3a2a', 24);
    const n = o.drawings ?? 3; for (let i = 0; i < n; i++) { const px = 740 + (i % 3) * 160, py = 290 + ((i / 3) | 0) * 230, rot = (hash(i) - 0.5) * 0.2; x.save(); x.translate(px + 60, py + 80); x.rotate(rot); F(x, () => x.rect(-60, -80, 120, 160), '#fffdf4', { lw: 2 }); F(x, () => ell(x, 0, -10, 32, 28), ['#e8a85a', '#8a8a9a', '#ff9a4a', '#6a6a7a'][i % 4], { lw: 2 }); F(x, () => ell(x, -18, 40, 14, 22), '#c3a3dc', { lw: 2 }); x.fillStyle = '#ff5a8a'; x.beginPath(); x.arc(30, -60, 10, 0, TAU); x.fill(); x.restore(); }
    planks(x, 860, '#a8744a');
  } },
  festival: { paint: (x, o) => {
    sky(x, ['#3a2a7a', '#c86a9a', '#ffb070'], 600, 31, ['#ff9ab0', '#d87aa0']);
    hills(x, 520, '#5a3a7a', 50, 14);
    vgrad(x, 0, 520, W, 120, ['#8a6ab0', '#5a4a90']); x.save(); x.strokeStyle = 'rgba(255,200,220,0.4)'; x.lineWidth = 3; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(hash(i) * W, 540 + i * 8); x.lineTo(hash(i) * W + 140, 540 + i * 8); x.stroke(); } x.restore();
    F(x, () => x.rect(0, 630, W, 30), '#bfb2c8', { lw: 3 }); for (let px = 0; px < W; px += 60) F(x, () => x.rect(px, 600, 8, 40), '#8a7a90', { lw: 1 });
    vgrad(x, 0, 660, W, 420, ['#b8a090', '#7a6070']);
    for (const [sx, c] of [[120, '#e85a5a'], [520, '#4a9ad8'], [1400, '#f2b03a']]) { F(x, () => x.rect(sx, 470, 260, 200), '#f4ead8', { lw: 3 }); for (let k = 0; k < 6; k++) F(x, () => poly(x, [[sx - 10 + k * 47, 440], [sx + 37 + k * 47, 440], [sx + 37 + k * 47, 500], [sx - 10 + k * 47, 500]]), k % 2 ? '#ffffff' : c, { lw: 2 }); }
    text(x, 'FOOD', 250, 560, { size: 40, color: '#8a3a2a' });
    F(x, () => x.rect(860, 260, 520, 30), '#3a3040', { lw: 3 }); F(x, () => x.rect(860, 260, 20, 420), '#3a3040'); F(x, () => x.rect(1360, 260, 20, 420), '#3a3040');
    sign(x, 1120, 330, 480, 80, 'RIVER FESTIVAL', '#d8463a', '#fff4d0', 42);
    F(x, () => x.rect(880, 580, 480, 100), '#5a3a4a', { lw: 3 });
    stringLights(x, 0, 380, 860, 300, 100); stringLights(x, 1380, 300, W, 380, 100);
    if (o.crowd !== false) { crowdBlobs(x, 860, 26, 5, 1.1); crowdBlobs(x, 980, 18, 6, 1.4); }
  }, anim: (x, t, o) => { if (o.flood) floodWater(x, t, o.flood); } },
  stage: { paint: (x) => {
    vgrad(x, 0, 0, W, H, ['#2a1840', '#5a2a6a', '#8a4a6a']);
    for (let i = 0; i < 6; i++) { const lx = 200 + i * 300; x.save(); x.globalCompositeOperation = 'screen'; const g = x.createLinearGradient(lx, 0, lx, 760); g.addColorStop(0, rgba(['#ffd26a', '#ff6ab0', '#6ab8ff'][i % 3], 0.4)); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; poly(x, [[lx - 20, 0], [lx + 20, 0], [lx + 200, 760], [lx - 200, 760]]); x.fill(); x.restore(); }
    F(x, () => rr(x, 300, 80, 1320, 300, 16), '#d8463a', { lw: 5 }); text(x, 'IFVENTURE', 960, 175, { size: 100, color: '#fff4d0', stroke: 10, strokeColor: '#5a1a1a' }); text(x, 'RIVER FESTIVAL', 960, 300, { size: 88, color: '#ffd84a', stroke: 10, strokeColor: '#5a1a1a' });
    for (const lx of [200, 1720]) F(x, () => x.rect(lx - 14, 0, 28, 820), '#2a2030', { lw: 2 });
    vgrad(x, 0, 760, W, 320, ['#6a4a3a', '#3a2a24']); F(x, () => x.rect(0, 760, W, 16), '#8a6a5a', { lw: 2 });
    stringLights(x, 0, 420, W, 420, 120, '#ffe08a');
  }, front: (x, t, o) => { if (o.audience) crowdLayer(x, t); }, vig: 0.6 },
  riverwalk: { paint: (x, o) => {
    sky(x, ['#3a2a7a', '#c86a9a', '#ffb070'], 520, 33, ['#ff9ab0', '#d87aa0']);
    hills(x, 470, '#5a3a7a', 40, 16);
    vgrad(x, 0, 470, W, 260, ['#7a6aa8', '#4a3a78']);
    F(x, () => poly(x, [[0, 700], [W, 640], [W, 760], [0, 820]]), '#a8a0b0', { lw: 4 });
    x.save(); x.strokeStyle = rgba('#5a5060', 0.5); x.lineWidth = 2; for (let i = 0; i < 30; i++) { x.beginPath(); x.moveTo(i * 66, 700 + (i * 66 / W) * -60); x.lineTo(i * 66, 820 - (i * 66 / W) * 60); x.stroke(); } x.restore();
    vgrad(x, 0, 760, W, 320, ['#c0a898', '#8a7078']);
    for (let px = 0; px < W; px += 70) F(x, () => x.rect(px, 610 - px * 0.03, 8, 90), '#6a5a70', { lw: 1 }); F(x, () => poly(x, [[0, 610], [W, 552], [W, 562], [0, 620]]), '#6a5a70', { lw: 2 });
    stringLights(x, 0, 200, W, 160, 120);
    if (o.crowd !== false) crowdBlobs(x, 900, 22, 8, 1.2);
    if (o.cracks) { x.save(); x.strokeStyle = '#2a1a20'; x.lineWidth = 6; x.beginPath(); x.moveTo(900, 690); x.lineTo(930, 730); x.lineTo(910, 760); x.lineTo(960, 800); x.moveTo(930, 730); x.lineTo(990, 720); x.stroke(); x.restore(); }
  }, anim: (x, t, o) => { riverAnim(x, t, 470, 260); if (o.flood) floodWater(x, t, o.flood); } },
  embank: { paint: (x) => {
    vgrad(x, 0, 0, W, 300, ['#3a2a6a', '#a86a9a']);
    F(x, () => x.rect(0, 200, W, 700), '#9a92a2', { lw: 4 }); x.save(); x.strokeStyle = rgba('#4a4050', 0.5); x.lineWidth = 3; for (let py = 220; py < 900; py += 70) { x.beginPath(); x.moveTo(0, py); x.lineTo(W, py); x.stroke(); for (let px = ((py / 70) % 2) * 90; px < W; px += 180) { x.beginPath(); x.moveTo(px, py); x.lineTo(px, py + 70); x.stroke(); } } x.restore();
    strokes(x, 0, 200, W, 700, '#5a5060', 200, 40, 0.2, 9);
    vgrad(x, 0, 900, W, 180, ['#6a5a8a', '#3a2a5a']);
  }, anim: (x, t, o, lt) => { const p = clamp((o.burst ?? -1) >= 0 ? (lt - o.burst) / 1.2 : 0); x.save(); x.strokeStyle = '#1a0e14'; x.lineWidth = 8; x.lineCap = 'round'; const n = Math.floor(clamp((lt - (o.crack ?? 0)) / 1.2) * 8); const P = [[960, 300], [1000, 380], [950, 450], [1040, 520], [990, 600], [1080, 680], [1020, 760], [1100, 860]]; x.beginPath(); x.moveTo(...P[0]); for (let i = 1; i <= Math.min(n, 7); i++) x.lineTo(...P[i]); x.stroke(); x.restore(); if (p > 0) { x.save(); x.globalAlpha = 0.9; for (let i = 0; i < 40; i++) { const a = -Math.PI / 2 + (hash(i) - 0.5) * 2.4, sp = 300 + hash(i + 9) * 700, tt = ((lt - o.burst) * 1.4 + hash(i + 3)) % 1; ell(x, 1030 + Math.cos(a) * sp * tt, 560 + Math.sin(a) * sp * tt + 900 * tt * tt, 30 * (1 - tt) + 10, 30 * (1 - tt) + 10); x.fillStyle = i % 3 ? '#8ad0f0' : '#e8f8ff'; x.fill(); } x.restore(); F(x, () => smooth(x, [[900, 470], [1160, 470], [1400, 1080], [600, 1080]]), 'rgba(90,170,220,0.85)', { line: false }); } } },
  tunnelExt: { paint: (x) => {
    vgrad(x, 0, 0, W, 320, ['#3a2a6a', '#8a5a8a']);
    F(x, () => x.rect(0, 160, W, 140), '#8a8292', { lw: 4 }); for (let px = 0; px < W; px += 60) F(x, () => x.rect(px, 100, 8, 70), '#5a5060', { lw: 1 }); F(x, () => x.rect(0, 92, W, 12), '#5a5060');
    F(x, () => x.rect(0, 300, W, 780), '#7a7282', { lw: 3 }); strokes(x, 0, 300, W, 600, '#4a4050', 260, 40, 0.25, 11);
    F(x, () => { x.beginPath(); x.moveTo(620, 1080); x.lineTo(620, 560); x.arc(960, 560, 340, Math.PI, 0); x.lineTo(1300, 1080); x.closePath(); }, '#1a1420', { lw: 6 });
    x.save(); x.beginPath(); x.moveTo(620, 1080); x.lineTo(620, 560); x.arc(960, 560, 340, Math.PI, 0); x.lineTo(1300, 1080); x.closePath(); x.clip(); const g = x.createRadialGradient(960, 700, 40, 960, 700, 400); g.addColorStop(0, '#3a3040'); g.addColorStop(1, '#0a080e'); x.fillStyle = g; x.fillRect(600, 200, 720, 900); x.restore();
    text(x, 'SERVICE TUNNEL', 960, 360, { size: 34, color: '#f4e04a', stroke: 6 });
    F(x, () => poly(x, [[460, 820], [600, 760], [620, 790], [480, 850]]), '#e8c04a', { lw: 3 }); F(x, () => poly(x, [[1340, 780], [1480, 840], [1460, 870], [1320, 810]]), '#e8c04a', { lw: 3 });
  }, anim: (x, t, o, lt) => waterLevel(x, t, (o.water ?? 0.25) + (o.rise ?? 0) * lt, 0, W) },
  tunnel: { paint: (x, o) => {
    vgrad(x, 0, 0, W, H, ['#1a1622', '#2a2434', '#14101a']);
    for (let i = 0; i < 6; i++) { const s = 1 - i * 0.14; x.save(); x.strokeStyle = rgba('#5a5268', 0.8 - i * 0.1); x.lineWidth = 18 * s; x.beginPath(); x.ellipse(960, 520, 900 * s, 620 * s, 0, Math.PI * 1.05, Math.PI * 1.95); x.stroke(); x.restore(); }
    F(x, () => x.rect(140, 260, 1640, 30), '#6a5a48', { lw: 3 }); F(x, () => x.rect(180, 320, 1560, 22), '#5a4a3a', { lw: 3 });
    for (const lx of [500, 960, 1420]) { F(x, () => rr(x, lx - 40, 120, 80, 36, 10), '#f4e8b0'); glow(x, lx, 140, 260, '#ffe8a0', 0.35); }
    if (o.door !== false) { F(x, () => rr(x, 1380, 360, 300, 520, 8), '#6a7480', { lw: 6 }); for (let k = 0; k < 6; k++) F(x, () => ell(x, 1400 + (k % 2) * 260, 400 + Math.floor(k / 2) * 200, 8, 8), '#3a3a44', { lw: 1 }); F(x, () => rr(x, 1400, 600, 40, 70, 8), '#c8b04a', { lw: 3 }); text(x, 'DANGER', 1530, 470, { size: 34, color: '#f4e04a' }); }
    F(x, () => rr(x, 180, 700, 760, 70, 34), '#7a6a58', { lw: 5 }); F(x, () => rr(x, 300, 680, 50, 110, 8), '#6a5a48', { lw: 3 });
    if (o.hatch) { F(x, () => rr(x, 520, 790, 220, 120, 10), '#58606a', { lw: 5 }); F(x, () => rr(x, 600, 820, 60, 16, 6), '#c8b04a', { lw: 2 }); }
  }, anim: (x, t, o, lt) => waterLevel(x, t, (o.water ?? 0.2) + (o.rise ?? 0) * lt, 0, W), grade: { c: '#2a3a6a', a: 0.25 }, vig: 0.7 },
  aftermath: { paint: (x) => {
    sky(x, ['#1a1440', '#4a2a6a', '#8a4a6a'], 600, 41, ['#6a4a8a', '#4a3a6a']);
    hills(x, 560, '#2a2040', 40, 18);
    vgrad(x, 0, 560, W, 120, ['#4a4a7a', '#2a2a5a']);
    vgrad(x, 0, 660, W, 420, ['#6a5a6a', '#3a2a3a']); for (let i = 0; i < 12; i++) F(x, () => ell(x, hash(i) * W, 760 + hash(i + 4) * 300, 120 + hash(i + 2) * 120, 20), 'rgba(140,170,220,0.35)', { line: false });
    F(x, () => rr(x, 1350, 480, 460, 220, 20), '#f4f0f0', { lw: 4 }); F(x, () => x.rect(1350, 560, 460, 30), '#d83a3a', { lw: 2 }); F(x, () => ell(x, 1440, 700, 42, 42), '#222'); F(x, () => ell(x, 1720, 700, 42, 42), '#222'); text(x, 'AMBULANCE', 1580, 530, { size: 34, color: '#d83a3a' });
    crowdBlobs(x, 640, 20, 13, 0.7, true);
  }, anim: (x, t) => { const on = Math.floor(t * 4) % 2; glow(x, 1480, 470, 360, on ? '#ff3a3a' : '#3a6aff', 0.45); glow(x, 300, 300, 600, on ? '#3a6aff' : '#ff3a3a', 0.2); }, vig: 0.6 },
  shop: { paint: (x) => {
    sky(x, ['#7aa8e8', '#c8d8f8', '#ffe8c8'], 400, 43, ['#ffffff', '#e8e4ff']);
    F(x, () => x.rect(160, 160, 1600, 760), '#e8c48a', { lw: 4 }); sign(x, 960, 240, 980, 110, "MARCUS REPAIRS", '#3a5a8a', '#ffe8a0', 64);
    win(x, 260, 360, 560, 380, ['#bfe0f0', '#e8f4f8'], '#3a5a8a', { scene: (a, b) => { for (let i = 0; i < 4; i++) F(x, () => rr(x, a + 40 + i * 120, b + 220, 90, 120, 8), ['#e85a4a', '#4a9ad8', '#f2b03a', '#6ac08a'][i], { lw: 2 }); } });
    F(x, () => rr(x, 1100, 380, 300, 540, 6), '#3a5a8a', { lw: 4 }); F(x, () => x.rect(1120, 400, 260, 240), '#bfe0f0', { lw: 2 }); text(x, 'OPEN', 1250, 520, { size: 54, color: '#d83a3a' });
    F(x, () => x.rect(0, 920, W, 160), '#bdb4aa', { lw: 2 });
  } },
  shed: { paint: (x) => {
    sky(x, ['#ffb070', '#ffd8a0', '#fff0d0'], 500, 44, ['#ffe0b0', '#ffc890']);
    F(x, () => x.rect(460, 260, 1000, 600), '#9a7a5a', { lw: 5 }); for (let px = 480; px < 1460; px += 50) { x.strokeStyle = rgba('#5a4030', 0.4); x.lineWidth = 3; x.beginPath(); x.moveTo(px, 270); x.lineTo(px, 860); x.stroke(); }
    F(x, () => poly(x, [[420, 280], [960, 80], [1500, 280]]), '#6a4a3a', { lw: 5 }); F(x, () => rr(x, 820, 480, 280, 380, 6), '#3a2418', { lw: 4 }); text(x, 'DEREK', 960, 330, { size: 40, color: '#f4e4c4' });
    grass(x, 860, '#79ad58', 45);
  } },
  void: { paint: (x) => vgrad(x, 0, 0, W, H, ['#1a1030', '#2a1848']), light: false, vig: 0.7 },
};
function riverAnim(x, t, y0, h) { x.save(); x.strokeStyle = 'rgba(255,220,240,0.25)'; x.lineWidth = 3; for (let i = 0; i < 14; i++) { const yy = y0 + 20 + i * (h / 16), off = (t * 40 + hash(i) * W) % (W + 300) - 300; x.beginPath(); x.moveTo(off, yy); x.lineTo(off + 120 + hash(i + 2) * 120, yy); x.stroke(); } x.restore(); }
function waterLevel(x, t, lvl, x0, x1) { const y = H - clamp(lvl) * H; x.save(); x.beginPath(); x.moveTo(x0, H); for (let px = x0; px <= x1; px += 40) x.lineTo(px, y + Math.sin(px * 0.02 + t * 4) * 10 + Math.sin(px * 0.05 - t * 6) * 5); x.lineTo(x1, H); x.closePath(); const g = x.createLinearGradient(0, y, 0, H); g.addColorStop(0, 'rgba(90,150,190,0.85)'); g.addColorStop(1, 'rgba(30,50,80,0.95)'); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(220,240,255,0.7)'; x.lineWidth = 4; x.stroke(); for (let i = 0; i < 12; i++) { const fx = (hash(i) * (x1 - x0) + t * 120 * (i % 2 ? 1 : -1)) % (x1 - x0); ell(x, x0 + Math.abs(fx), y + 6 + Math.sin(t * 5 + i) * 4, 30, 5); x.fillStyle = 'rgba(255,255,255,0.5)'; x.fill(); } x.restore(); }
function floodWater(x, t, amt) { waterLevel(x, t, 0.05 + amt * 0.3, 0, W); }
function crowdLayer(x, t) { const r = rng(77); for (let i = 0; i < 16; i++) { const cx = (i + 0.5) * (W / 16) + (r() - 0.5) * 40, by = 1080 + r() * 30, s = 1.2 + r() * 0.3, bob = Math.sin(t * 6 + i) * 6; x.save(); x.fillStyle = '#1a1024'; rr(x, cx - 55 * s, by - 120 * s + bob, 110 * s, 160 * s, 40 * s); x.fill(); ell(x, cx, by - 150 * s + bob, 46 * s, 50 * s); x.fill(); x.restore(); } }
