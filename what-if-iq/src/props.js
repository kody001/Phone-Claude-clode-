// Props and UI elements drawn in the flat, ink-outlined style.
import { C, W, H, circle, ell, rr, fillStroke, poly, text, lerp, clamp, ease, rgb, shade, hex, wrapText, line } from './engine.js';
import { star } from './characters.js';

// ---------- IQ badge above heads (reference: dark pill with icon + number) ----------
export function brainIcon(ctx, x, y, s, col = '#ff9ec4') {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = col; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = s * 0.09;
  ctx.beginPath(); ctx.ellipse(-s * 0.22, 0, s * 0.3, s * 0.38, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(s * 0.22, 0, s * 0.3, s * 0.38, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(120,40,90,0.7)'; ctx.lineWidth = s * 0.07; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -s * 0.33); ctx.lineTo(0, s * 0.33); ctx.stroke();
  ctx.beginPath(); ctx.arc(-s * 0.22, -s * 0.05, s * 0.14, 0.2, 2.6); ctx.stroke();
  ctx.beginPath(); ctx.arc(s * 0.22, s * 0.08, s * 0.14, 3.4, 5.9); ctx.stroke();
  ctx.restore();
}
// value: number | '?' ; R: head radius in px ; a: appear 0..1 ; glow 0..1
export function badge(ctx, x, y, value, R, { a = 1, glow = 0, pop = 0, scale = 1, color = C.badge, textCol = '#fff', icon = true } = {}) {
  if (a <= 0) return;
  const s = R * 0.5 * scale * (1 + pop * 0.25);
  const str = String(value);
  ctx.save(); ctx.globalAlpha *= clamp(a);
  ctx.font = `700 ${s * 0.78}px Fredoka`;
  const tw = ctx.measureText(str).width;
  const w = tw + (icon ? s * 1.25 : s * 0.7), h = s * 1.05;
  const bx = x - w / 2, by = y - h;
  if (glow > 0) { ctx.save(); ctx.shadowColor = `rgba(255,230,140,${0.9 * glow})`; ctx.shadowBlur = s * 1.2 * glow; rr(ctx, bx, by, w, h, h * 0.32); ctx.fillStyle = color; ctx.fill(); ctx.restore(); }
  rr(ctx, bx, by, w, h, h * 0.32); ctx.fillStyle = color; ctx.globalAlpha *= 0.92; ctx.fill(); ctx.globalAlpha /= 0.92;
  ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = Math.max(1, s * 0.05); ctx.stroke();
  if (icon) brainIcon(ctx, bx + s * 0.55, by + h / 2, s * 0.62);
  ctx.fillStyle = textCol; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(str, bx + (icon ? s * 1.0 : s * 0.35), by + h / 2 + s * 0.04);
  ctx.restore();
}
// rolling number between two values (dial turning)
export const rollNum = (a, b, t) => Math.round(lerp(a, b, ease.io(clamp(t))));

// ---------- alarm clock with IQ dial (small, for room shots) ----------
export function alarmClock(ctx, x, y, s, { val = 1, glow = 0, t = 0 } = {}) {
  // x,y bottom centre; s = px per meter (clock ~0.22m wide)
  const w = 0.24 * s, h = 0.15 * s, ow = Math.max(1.2, 0.006 * s);
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(20,10,35,0.3)'; ell(ctx, 0, 0, w * 0.6, h * 0.12); ctx.fill();
  rr(ctx, -w / 2, -h, w, h, h * 0.3); fillStroke(ctx, '#f0e9ff', C.ink, ow);
  rr(ctx, -w * 0.42, -h * 0.86, w * 0.5, h * 0.6, h * 0.12); fillStroke(ctx, '#1d1b3a', C.ink, ow * 0.7);
  ctx.fillStyle = glow ? '#ffe08a' : '#ff6b6b'; ctx.font = `700 ${h * 0.4}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(val), -w * 0.17, -h * 0.55);
  circle(ctx, w * 0.27, -h * 0.55, h * 0.3); fillStroke(ctx, '#b9a1ec', C.ink, ow);
  ctx.strokeStyle = C.ink; ctx.lineWidth = ow; ctx.beginPath(); const a = dialAngle(val); ctx.moveTo(w * 0.27, -h * 0.55); ctx.lineTo(w * 0.27 + Math.cos(a) * h * 0.22, -h * 0.55 + Math.sin(a) * h * 0.22); ctx.stroke();
  rr(ctx, -w * 0.08, -h * 1.12, w * 0.16, h * 0.14, h * 0.05); fillStroke(ctx, '#ff6b8a', C.ink, ow * 0.7);
  if (glow) { ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(0, -h / 2, 0, 0, -h / 2, w); g.addColorStop(0, `rgba(255,220,150,${0.5 * glow})`); g.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = g; ctx.fillRect(-w, -h * 2, w * 2, h * 3); }
  ctx.restore();
}

// ---------- BIG dial close-up (hero prop) ----------
// 1..300 fills the first 62% of the sweep, 300..1000 (red zone) the rest; 270-degree sweep
export function dialU(v) { v = clamp(v, 1, 1000); return v <= 300 ? (v - 1) / 299 * 0.62 : 0.62 + (v - 300) / 700 * 0.38; }
export function dialAngle(v) { return -Math.PI * 1.25 + dialU(v) * Math.PI * 1.5; }
export function sticker(ctx, x, y, s, rot = -0.12, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
  ctx.shadowColor = 'rgba(20,8,40,0.3)'; ctx.shadowBlur = s * 0.1; ctx.shadowOffsetY = s * 0.04;
  rr(ctx, -s, -s * 0.36, s * 2, s * 0.72, s * 0.08); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = C.ink; ctx.lineWidth = s * 0.035; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(s * 0.7, -s * 0.36); ctx.lineTo(s, -s * 0.36); ctx.lineTo(s, -s * 0.12); ctx.closePath(); ctx.fill();
  text(ctx, 'NOT', 0, -s * 0.14, { size: s * 0.26, color: C.ink, weight: '700' });
  text(ctx, 'RECOMMENDED', 0, s * 0.15, { size: s * 0.24, color: C.ink, weight: '700' });
  ctx.restore();
}
export function bigDial(ctx, cx, cy, r, { val = 1, locked = false, flash = 0, t = 0, glow = 0, stickerA = 1, peel = 0, showVal = true } = {}) {
  const ow = r * 0.035;
  ctx.save();
  // device body
  ctx.save(); ctx.shadowColor = 'rgba(20,8,40,0.45)'; ctx.shadowBlur = r * 0.25; ctx.shadowOffsetY = r * 0.08;
  rr(ctx, cx - r * 1.62, cy - r * 1.32, r * 3.24, r * 2.62, r * 0.45); ctx.fillStyle = '#f2ecff'; ctx.fill(); ctx.restore();
  rr(ctx, cx - r * 1.62, cy - r * 1.32, r * 3.24, r * 2.62, r * 0.45); fillStroke(ctx, null, C.ink, ow * 1.2);
  ctx.save(); rr(ctx, cx - r * 1.62, cy - r * 1.32, r * 3.24, r * 2.62, r * 0.45); ctx.clip(); ctx.fillStyle = '#ddd2fb'; ctx.fillRect(cx - r * 1.7, cy + r * 1.0, r * 3.4, r * 0.4);
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ell(ctx, cx - r * 0.9, cy - r * 1.05, r * 0.6, r * 0.12, -0.15); ctx.fill(); ctx.restore();
  // red zone backing
  ctx.lineCap = 'butt'; ctx.lineWidth = r * 0.2; ctx.strokeStyle = 'rgba(255,94,126,0.22)'; ctx.beginPath(); ctx.arc(cx, cy, r * 1.1, dialAngle(300), dialAngle(1000)); ctx.stroke();
  // ticks
  const majors = [1, 50, 100, 150, 200, 250, 300, 400, 500, 600, 700, 800, 900, 1000];
  for (let k = 0; k <= 30; k++) { const v = 1 + k * 299 / 30; const a = dialAngle(v); ctx.strokeStyle = 'rgba(42,27,99,0.5)'; ctx.lineWidth = ow * 0.55; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r * 1.02, cy + Math.sin(a) * r * 1.02); ctx.lineTo(cx + Math.cos(a) * r * 1.09, cy + Math.sin(a) * r * 1.09); ctx.stroke(); }
  for (let k = 0; k <= 28; k++) { const v = 300 + k * 25; const a = dialAngle(v); ctx.strokeStyle = 'rgba(214,40,70,0.7)'; ctx.lineWidth = ow * 0.55; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r * 1.02, cy + Math.sin(a) * r * 1.02); ctx.lineTo(cx + Math.cos(a) * r * 1.09, cy + Math.sin(a) * r * 1.09); ctx.stroke(); }
  for (const v of majors) { const a = dialAngle(v), red = v > 300; ctx.strokeStyle = red ? '#d62846' : C.ink; ctx.lineWidth = ow * 1.1; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r * 1.02, cy + Math.sin(a) * r * 1.02); ctx.lineTo(cx + Math.cos(a) * r * 1.17, cy + Math.sin(a) * r * 1.17); ctx.stroke(); }
  // value arc
  ctx.lineCap = 'round'; ctx.lineWidth = r * 0.1;
  ctx.strokeStyle = 'rgba(42,27,99,0.12)'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.9, dialAngle(1), dialAngle(1000)); ctx.stroke();
  const gArc = ctx.createConicGradient ? ctx.createConicGradient(dialAngle(1) - 0.05, cx, cy) : null;
  if (gArc) { gArc.addColorStop(0, '#7bd88f'); gArc.addColorStop(0.3, '#ffd23f'); gArc.addColorStop(0.47, '#ff9a3c'); gArc.addColorStop(0.75, '#ff3e6c'); gArc.addColorStop(1, '#ff3e6c'); }
  ctx.strokeStyle = gArc || '#ffd23f'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.9, dialAngle(1), dialAngle(Math.max(1.5, val))); ctx.stroke();
  // labels
  const lab = (v, s, col) => { const a = dialAngle(v); text(ctx, s, cx + Math.cos(a) * r * 1.34, cy + Math.sin(a) * r * 1.34, { size: r * 0.15, color: col }); };
  lab(1, '1', C.ink); lab(50, '50', C.ink); lab(100, '100', C.ink); lab(150, '150', C.ink); lab(300, '300', C.ink); lab(1000, '1000', '#d62846');
  // knob
  ctx.save(); ctx.shadowColor = 'rgba(20,8,40,0.35)'; ctx.shadowBlur = r * 0.12; ctx.shadowOffsetY = r * 0.05;
  circle(ctx, cx, cy, r * 0.72); ctx.fillStyle = C.lilac; ctx.fill(); ctx.restore();
  const kg = ctx.createRadialGradient(cx + r * 0.25, cy - r * 0.3, r * 0.05, cx, cy, r * 0.72); kg.addColorStop(0, C.lilacLight); kg.addColorStop(1, C.lilacShade);
  circle(ctx, cx, cy, r * 0.72); fillStroke(ctx, kg, C.ink, ow);
  const a = dialAngle(val);
  for (let k = 0; k < 24; k++) { const aa = a + k / 24 * Math.PI * 2; ctx.strokeStyle = 'rgba(42,27,99,0.25)'; ctx.lineWidth = ow * 0.5; ctx.beginPath(); ctx.moveTo(cx + Math.cos(aa) * r * 0.62, cy + Math.sin(aa) * r * 0.62); ctx.lineTo(cx + Math.cos(aa) * r * 0.7, cy + Math.sin(aa) * r * 0.7); ctx.stroke(); }
  ctx.strokeStyle = C.ink; ctx.lineWidth = r * 0.09; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r * 0.2, cy + Math.sin(a) * r * 0.2); ctx.lineTo(cx + Math.cos(a) * r * 0.6, cy + Math.sin(a) * r * 0.6); ctx.stroke();
  // value window
  if (showVal) { rr(ctx, cx - r * 0.66, cy + r * 0.86, r * 1.32, r * 0.42, r * 0.14); fillStroke(ctx, '#1d1b3a', C.ink, ow);
    text(ctx, String(Math.round(val)), cx, cy + r * 1.08, { size: r * 0.3, color: val > 300 ? '#ff6b8a' : locked ? '#ffe08a' : '#ffffff', weight: '700' }); }
  // sticker just past 300
  if (stickerA > 0) { const sa = dialAngle(600); sticker(ctx, cx + Math.cos(sa) * r * 1.5 + peel * r * 0.5, cy + Math.sin(sa) * r * 1.5 + peel * r * 0.3, r * 0.34, 0.42 + peel * 0.7, stickerA); }
  if (flash > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 2.2); g.addColorStop(0, `rgba(255,240,180,${0.7 * flash})`); g.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = g; ctx.fillRect(cx - r * 2.4, cy - r * 2.4, r * 4.8, r * 4.8); ctx.restore(); }
  ctx.restore();
}
export function lockIcon(ctx, x, y, s, closed = true) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = C.ink; ctx.lineWidth = s * 0.18; ctx.fillStyle = C.ink;
  ctx.beginPath(); if (closed) ctx.arc(0, -s * 0.2, s * 0.3, Math.PI, 0); else ctx.arc(s * 0.25, -s * 0.35, s * 0.3, Math.PI, 0); ctx.stroke();
  rr(ctx, -s * 0.45, -s * 0.2, s * 0.9, s * 0.7, s * 0.12); ctx.fill(); ctx.restore();
}

// ---------- gloved giant pointing hand (reference uses big glove gestures) ----------
export function bigGlove(ctx, x, y, s, rot = 0, kind = 'point', sleeve = C.lilac) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const ow = s * 0.05;
  // sleeve coming from below
  rr(ctx, -s * 0.45, s * 0.6, s * 0.9, s * 3, s * 0.2); fillStroke(ctx, sleeve, C.ink, ow);
  rr(ctx, -s * 0.5, s * 0.55, s * 1.0, s * 0.35, s * 0.12); fillStroke(ctx, C.lilacDeep, C.ink, ow);
  if (kind === 'point') {
    rr(ctx, -s * 0.15, -s * 1.15, s * 0.32, s * 1.1, s * 0.16); fillStroke(ctx, '#fff', C.ink, ow);
    rr(ctx, -s * 0.5, -s * 0.25, s * 1.0, s * 0.85, s * 0.35); fillStroke(ctx, '#fff', C.ink, ow);
    ell(ctx, s * 0.5, -s * 0.05, s * 0.18, s * 0.3, -0.4); fillStroke(ctx, '#fff', C.ink, ow);
    ctx.strokeStyle = C.ink; ctx.lineWidth = ow * 0.6; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(-s * 0.45, s * (0.05 + k * 0.2)); ctx.lineTo(s * 0.1, s * (0.05 + k * 0.2)); ctx.stroke(); }
  } else {
    rr(ctx, -s * 0.5, -s * 0.45, s * 1.0, s * 1.05, s * 0.4); fillStroke(ctx, '#fff', C.ink, ow);
  }
  ctx.restore();
}

// ---------- phone (chat UI insert) ----------
export function phone(ctx, cx, cy, h, msgs = [], { typing = 0, title = 'Leo', t = 0, scroll = 0 } = {}) {
  const w = h * 0.5, ow = h * 0.012, x = cx - w / 2, y = cy - h / 2;
  ctx.save();
  ctx.save(); ctx.shadowColor = 'rgba(20,8,40,0.4)'; ctx.shadowBlur = h * 0.05; ctx.shadowOffsetY = h * 0.02; rr(ctx, x, y, w, h, w * 0.14); ctx.fillStyle = C.lilac; ctx.fill(); ctx.restore();
  rr(ctx, x, y, w, h, w * 0.14); fillStroke(ctx, C.lilac, C.ink, ow * 1.4);
  rr(ctx, x + w * 0.05, y + w * 0.05, w * 0.9, h - w * 0.1, w * 0.1); fillStroke(ctx, '#ffffff', C.ink, ow);
  ctx.save(); rr(ctx, x + w * 0.05, y + w * 0.05, w * 0.9, h - w * 0.1, w * 0.1); ctx.clip();
  // header
  ctx.fillStyle = '#f3effc'; ctx.fillRect(x, y, w, h * 0.13);
  circle(ctx, cx, y + h * 0.065, h * 0.03); fillStroke(ctx, '#e2483c', C.ink, ow * 0.6);
  text(ctx, title, cx, y + h * 0.112, { size: h * 0.022, color: C.ink, weight: '600' });
  // messages from bottom
  let by = y + h * 0.84 + scroll;
  const fs = h * 0.03, maxW = w * 0.66;
  const list = [...msgs].reverse();
  if (typing > 0) { rr(ctx, x + w * 0.08, by - fs * 1.8, fs * 3.2, fs * 1.6, fs * 0.8); ctx.fillStyle = '#e9e5f5'; ctx.fill(); for (let k = 0; k < 3; k++) { circle(ctx, x + w * 0.08 + fs * (0.8 + k * 0.8), by - fs, fs * 0.22 * (1 + 0.4 * Math.sin(t * 10 - k))); ctx.fillStyle = '#8a82a8'; ctx.fill(); } by -= fs * 2.4; }
  for (const m of list) {
    const lines = m.text ? wrapText(ctx, m.text, maxW, fs, 'Nunito', '700') : [];
    const lh = fs * 1.25, bh = (m.h || lines.length * lh) + fs * 0.9;
    let bw = 0; ctx.font = `700 ${fs}px Nunito`; for (const l of lines) bw = Math.max(bw, ctx.measureText(l).width); bw = Math.max(bw + fs * 1.2, m.w || 0);
    const me = m.me; const bx = me ? x + w * 0.92 - bw : x + w * 0.08;
    const a = m.a ?? 1; if (a <= 0) continue;
    ctx.save(); ctx.globalAlpha *= a; const sc = lerp(0.6, 1, ease.outBack(clamp(a)));
    ctx.translate(me ? bx + bw : bx, by); ctx.scale(sc, sc); ctx.translate(-(me ? bx + bw : bx), -by);
    rr(ctx, bx, by - bh, bw, bh, fs * 0.7); ctx.fillStyle = me ? '#8f6fe0' : '#e9e5f5'; ctx.fill();
    if (m.draw) m.draw(ctx, bx, by - bh, bw, bh);
    lines.forEach((l, i) => text(ctx, l, bx + fs * 0.6, by - bh + fs * 0.45 + lh * (i + 0.5), { size: fs, font: 'Nunito', weight: '700', align: 'left', color: me ? '#fff' : '#2a2540' }));
    ctx.restore();
    by -= bh + fs * 0.5;
    if (m.read) { text(ctx, 'Read', x + w * 0.9, by + bh + fs * 1.05 + fs * 0.5, { size: fs * 0.6, align: 'right', color: '#9a93b5', font: 'Nunito', weight: '700' }); }
  }
  // input bar
  rr(ctx, x + w * 0.1, y + h * 0.88, w * 0.62, h * 0.045, h * 0.022); ctx.fillStyle = '#f1eef9'; ctx.fill();
  text(ctx, 'Message', x + w * 0.14, y + h * 0.903, { size: h * 0.018, color: '#a7a1bd', align: 'left', font: 'Nunito', weight: '700' });
  circle(ctx, x + w * 0.82, y + h * 0.903, h * 0.022); ctx.fillStyle = '#b9a1ec'; ctx.fill();
  ctx.restore();
  ctx.restore();
}

// ---------- paper / card ----------
export function paper(ctx, x, y, w, h, { rot = 0, col = '#fffdf6', lines = true, shadow = true } = {}) {
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(rot); ctx.translate(-w / 2, -h / 2);
  if (shadow) { ctx.save(); ctx.shadowColor = 'rgba(20,8,40,0.35)'; ctx.shadowBlur = w * 0.04; ctx.shadowOffsetY = w * 0.015; ctx.fillStyle = col; ctx.fillRect(0, 0, w, h); ctx.restore(); }
  ctx.fillStyle = col; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(2, w * 0.005); ctx.strokeRect(0, 0, w, h);
  if (lines) { ctx.strokeStyle = 'rgba(90,140,220,0.25)'; ctx.lineWidth = Math.max(1, w * 0.0025); for (let yy = h * 0.14; yy < h; yy += h * 0.075) { ctx.beginPath(); ctx.moveTo(w * 0.05, yy); ctx.lineTo(w * 0.95, yy); ctx.stroke(); } ctx.strokeStyle = 'rgba(230,90,110,0.35)'; ctx.beginPath(); ctx.moveTo(w * 0.12, 0); ctx.lineTo(w * 0.12, h); ctx.stroke(); }
  return () => ctx.restore();
}

// ---------- sandwich, pizza slice, trophy, etc. ----------
export function sandwich(ctx, x, y, s, rot = 0, bite = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const ow = s * 0.06;
  ctx.beginPath(); ctx.moveTo(-s, s * 0.35); ctx.lineTo(s, s * 0.35); ctx.lineTo(0, -s * 0.75); ctx.closePath(); fillStroke(ctx, '#f3c983', C.ink, ow);
  ctx.fillStyle = '#7bd36a'; ctx.beginPath(); ctx.moveTo(-s * 0.95, s * 0.28); for (let k = 0; k <= 8; k++) ctx.lineTo(-s * 0.95 + k * s * 0.24, s * 0.22 + (k % 2) * s * 0.12); ctx.lineTo(s * 0.95, s * 0.36); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ff7b7b'; ctx.fillRect(-s * 0.8, s * 0.12, s * 1.6, s * 0.08);
  ctx.beginPath(); ctx.moveTo(-s * 0.9, s * 0.15); ctx.lineTo(s * 0.9, s * 0.15); ctx.lineTo(0, -s * 0.62); ctx.closePath(); fillStroke(ctx, '#ffe3ad', C.ink, ow);
  if (bite) { ctx.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 3; k++) { circle(ctx, s * 0.2 + k * s * 0.22, -s * 0.5 + k * s * 0.2, s * 0.22 * bite); ctx.fill(); } }
  ctx.restore();
}
export function pizza(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const ow = s * 0.05;
  ctx.beginPath(); ctx.moveTo(0, s); ctx.lineTo(-s * 0.65, -s * 0.6); ctx.quadraticCurveTo(0, -s * 0.85, s * 0.65, -s * 0.6); ctx.closePath(); fillStroke(ctx, '#ffd26b', C.ink, ow);
  ctx.beginPath(); ctx.moveTo(-s * 0.68, -s * 0.62); ctx.quadraticCurveTo(0, -s * 0.9, s * 0.68, -s * 0.62); ctx.lineTo(s * 0.6, -s * 0.45); ctx.quadraticCurveTo(0, -s * 0.7, -s * 0.6, -s * 0.45); ctx.closePath(); fillStroke(ctx, '#d98a45', C.ink, ow);
  for (const [px, py] of [[-0.2, -0.3], [0.2, -0.2], [0, 0.2], [-0.1, 0.0]]) { circle(ctx, px * s, py * s, s * 0.11); fillStroke(ctx, '#e2483c', C.ink, ow * 0.7); }
  ctx.restore();
}
export function trophy(ctx, x, y, s, shine = 0) {
  ctx.save(); ctx.translate(x, y); const ow = s * 0.05;
  rr(ctx, -s * 0.5, -s * 0.25, s, s * 0.25, s * 0.06); fillStroke(ctx, '#7a4b2a', C.ink, ow);
  rr(ctx, -s * 0.12, -s * 0.6, s * 0.24, s * 0.38, s * 0.05); fillStroke(ctx, '#ffcc33', C.ink, ow);
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * s * 0.42, -s * 1.15, s * 0.2, 0, Math.PI * 2); ctx.strokeStyle = C.ink; ctx.lineWidth = s * 0.12; ctx.stroke(); ctx.strokeStyle = '#ffcc33'; ctx.lineWidth = s * 0.06; ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-s * 0.48, -s * 1.5); ctx.lineTo(s * 0.48, -s * 1.5); ctx.quadraticCurveTo(s * 0.45, -s * 0.6, 0, -s * 0.58); ctx.quadraticCurveTo(-s * 0.45, -s * 0.6, -s * 0.48, -s * 1.5); ctx.closePath(); fillStroke(ctx, '#ffcc33', C.ink, ow);
  ctx.fillStyle = '#fff2a8'; ell(ctx, -s * 0.2, -s * 1.15, s * 0.07, s * 0.25, 0.2); ctx.fill();
  star(ctx, 0, -s * 1.12, s * 0.15, s * 0.07); ctx.fillStyle = '#fff'; ctx.fill();
  if (shine > 0) { ctx.globalCompositeOperation = 'screen'; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + shine; ctx.strokeStyle = 'rgba(255,240,170,0.7)'; ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.moveTo(Math.cos(a) * s * 0.9, -s * 1.1 + Math.sin(a) * s * 0.9); ctx.lineTo(Math.cos(a) * s * 1.3, -s * 1.1 + Math.sin(a) * s * 1.3); ctx.stroke(); } }
  ctx.restore();
}
export function speedLines(ctx, cx, cy, t, { n = 40, col = 'rgba(255,255,255,0.6)', r0 = 300, len = 400, w = 4 } = {}) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round';
  for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + Math.sin(k * 7.1) * 0.1; const ph = ((t * 2 + k * 0.37) % 1); const r = r0 + ph * len; ctx.globalAlpha = (1 - ph) * 0.8; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.lineTo(cx + Math.cos(a) * (r + len * 0.35), cy + Math.sin(a) * (r + len * 0.35)); ctx.stroke(); }
  ctx.restore();
}
export function sparkle(ctx, x, y, s, a = 1, col = '#fff6c2') { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s); ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s); ctx.fill(); ctx.restore(); }
// thought-bubble cloud frame (reference flashback style)
export function cloudFrame(ctx, x, y, w, h, fn, { a = 1 } = {}) {
  ctx.save(); ctx.globalAlpha *= a;
  const path = () => { ctx.beginPath(); const n = 22; for (let i = 0; i < n; i++) { const t0 = i / n * Math.PI * 2; const px = x + w / 2 + Math.cos(t0) * w / 2 * 0.96, py = y + h / 2 + Math.sin(t0) * h / 2 * 0.94; ctx.moveTo(px + h * 0.07, py); ctx.arc(px, py, h * 0.07, 0, Math.PI * 2); } ctx.rect(x + w * 0.04, y + h * 0.05, w * 0.92, h * 0.9); };
  ctx.save(); ctx.shadowColor = 'rgba(20,8,40,0.4)'; ctx.shadowBlur = 30; rr(ctx, x, y, w, h, h * 0.2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
  ctx.save(); rr(ctx, x + w * 0.03, y + h * 0.04, w * 0.94, h * 0.92, h * 0.14); ctx.clip(); fn(ctx); ctx.restore();
  // scalloped white border
  ctx.fillStyle = '#ffffff'; const n = 34;
  for (let i = 0; i < n; i++) { const u = i / n; for (const [px, py] of [[x + u * w, y + h * 0.02], [x + u * w, y + h * 0.98]]) { circle(ctx, px, py, h * 0.045); ctx.fill(); } }
  for (let i = 0; i < 18; i++) { const v = i / 18; for (const px of [x + w * 0.015, x + w * 0.985]) { circle(ctx, px, y + v * h, h * 0.045); ctx.fill(); } }
  ctx.restore();
}
