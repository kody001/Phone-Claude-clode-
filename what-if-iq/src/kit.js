// Shot-building kit: camera framing, UI overlays (labels, bubbles, callouts), backgrounds, timing helpers.
import { W, H, C, clamp, lerp, ease, rr, circle, ell, poly, fillStroke, text, wrapText, rng, hex, rgb, shade, mix, makeCanvas } from './engine.js';
import { sparkle } from './props.js';

// ---------- time helpers ----------
export const win = (t, t0, d) => clamp((t - t0) / d);             // 0..1 ramp starting at t0 over d seconds
export const pop = (t, t0, d = 0.35) => ease.outBack(win(t, t0, d)); // overshooting appear
export const inn = (t, t0, d = 0.4) => ease.outC(win(t, t0, d));
export const io = (t, t0, d = 0.6) => ease.io(win(t, t0, d));
export const fadeOut = (t, t0, d = 0.3) => 1 - win(t, t0, d);
export const pulse = (t, f = 1.5) => 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * f);

// ---------- camera framing ----------
// target point + distance + yaw (deg, + looks toward +x) + pitch (deg, + looks down)
export function look(tx, ty, tz, dist, yaw = 0, pitch = 4, fov = 50) {
  const y = yaw * Math.PI / 180, p = pitch * Math.PI / 180;
  const fx = Math.sin(y) * Math.cos(p), fy = -Math.sin(p), fz = Math.cos(y) * Math.cos(p);
  return { x: tx - fx * dist, y: ty - fy * dist, z: tz - fz * dist, yaw, pitch, fov, tx, ty, tz, dist };
}
// animated framing: lerp between two look() configs
export function lookLerp(a, b, k) { const o = {}; for (const key of Object.keys(a)) o[key] = lerp(a[key], b[key], k); return o; }

// ---------- reference-style label (white rounded box, top-left) ----------
export function label(ctx, title, sub, a = 1, x = 48, y = 44) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a);
  const sc = lerp(0.8, 1, ease.outBack(clamp(a)));
  ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.font = '700 50px Fredoka'; const w1 = ctx.measureText(title).width; ctx.font = '600 34px Fredoka'; const w2 = sub ? ctx.measureText(sub).width : 0;
  const w = Math.max(w1, w2) + 56, hh = sub ? 124 : 82;
  ctx.shadowColor = 'rgba(20,8,40,0.35)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 5;
  rr(ctx, 0, 0, w, hh, 20); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, title, 28, 43, { size: 50, color: C.ink, align: 'left' });
  if (sub) text(ctx, sub, 28, 92, { size: 34, color: '#7a64c8', align: 'left', weight: '600' });
  ctx.restore();
}
// centered caption chip (used for numbers/keywords on inserts)
export function chip(ctx, x, y, s, { size = 54, a = 1, bg = '#ffffff', col = C.ink, pad = 0.55, font = 'Fredoka', weight = '700', rot = 0, outline = true } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(x, y); ctx.rotate(rot); const sc = lerp(0.6, 1, ease.outBack(clamp(a))); ctx.scale(sc, sc);
  ctx.font = `${weight} ${size}px ${font}`; const w = ctx.measureText(s).width + size * pad * 2, h = size * 1.5;
  ctx.shadowColor = 'rgba(20,8,40,0.3)'; ctx.shadowBlur = size * 0.35; ctx.shadowOffsetY = size * 0.08;
  rr(ctx, -w / 2, -h / 2, w, h, h * 0.32); ctx.fillStyle = bg; ctx.fill(); ctx.shadowColor = 'transparent';
  if (outline) { ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(3, size * 0.07); ctx.stroke(); }
  text(ctx, s, 0, size * 0.04, { size, color: col, font, weight });
  ctx.restore();
}
// callout: pill with a leader line to a point (reading-people annotations)
export function callout(ctx, x, y, tx, ty, s, a = 1, { size = 38, bg = '#ffffff', col = C.ink } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a);
  const k = ease.outC(clamp(a));
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(lerp(tx, x, k), lerp(ty, y, k)); ctx.stroke();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
  circle(ctx, tx, ty, 11); fillStroke(ctx, '#ffd23f', C.ink, 4);
  ctx.restore();
  chip(ctx, x, y, s, { size, a, bg, col });
}
// speech bubble with tail toward (tx,ty)
export function speech(ctx, x, y, s, { tx = null, ty = null, a = 1, size = 46, maxW = 620, font = 'Fredoka', weight = '600', bg = '#ffffff', col = C.ink, lines = null, draw = null, w = 0, h = 0 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a);
  const L = lines || (s ? wrapText(ctx, s, maxW, size, font, weight) : []);
  ctx.font = `${weight} ${size}px ${font}`; let bw = w; for (const l of L) bw = Math.max(bw, ctx.measureText(l).width);
  bw += size * 1.3; const lh = size * 1.22, bh = Math.max(h, L.length * lh) + size * 0.95;
  const sc = lerp(0.5, 1, ease.outBack(clamp(a)));
  const ox = tx ?? x, oy = ty ?? y + bh;
  ctx.translate(ox, oy); ctx.scale(sc, sc); ctx.translate(-ox, -oy);
  const bx = x - bw / 2, by = y - bh / 2;
  ctx.shadowColor = 'rgba(20,8,40,0.3)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6;
  ctx.beginPath(); rr(ctx, bx, by, bw, bh, Math.min(40, bh * 0.4));
  ctx.fillStyle = bg; ctx.fill(); ctx.shadowColor = 'transparent';
  if (tx !== null) { const ax = clamp(tx, bx + 40, bx + bw - 40), ay = ty > y ? by + bh : by; ctx.beginPath(); ctx.moveTo(ax - 26, ay); ctx.lineTo(tx, ty); ctx.lineTo(ax + 26, ay); ctx.closePath(); ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4.5; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(ax - 26, ay); ctx.lineTo(tx, ty); ctx.lineTo(ax + 26, ay); ctx.stroke(); }
  rr(ctx, bx, by, bw, bh, Math.min(40, bh * 0.4)); ctx.strokeStyle = C.ink; ctx.lineWidth = 4.5; ctx.stroke();
  if (tx !== null) { const ax = clamp(tx, bx + 40, bx + bw - 40), ay = ty > y ? by + bh : by; ctx.fillStyle = bg; ctx.fillRect(ax - 22, ay - 4, 44, 8); }
  if (draw) draw(ctx, bx, by, bw, bh);
  L.forEach((l, i) => text(ctx, l, x, by + size * 0.5 + lh * (i + 0.5) + size * 0.02, { size, color: col, font, weight }));
  ctx.restore();
}
// thought bubble (cloud) with trailing dots toward (tx,ty)
export function thought(ctx, x, y, w, h, { tx = null, ty = null, a = 1, fill = '#ffffff', draw = null } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a);
  const sc = lerp(0.4, 1, ease.outBack(clamp(a))); ctx.translate(x, y); ctx.scale(sc, sc); ctx.translate(-x, -y);
  const path = () => { ctx.beginPath(); const n = 14; for (let i = 0; i < n; i++) { const t0 = i / n * Math.PI * 2; const px = x + Math.cos(t0) * w * 0.44, py = y + Math.sin(t0) * h * 0.4; const r = Math.min(w, h) * (0.2 + 0.04 * Math.sin(i * 2.3)); ctx.moveTo(px + r, py); ctx.arc(px, py, r, 0, Math.PI * 2); } ctx.moveTo(x + w * 0.45, y); ctx.ellipse(x, y, w * 0.45, h * 0.42, 0, 0, Math.PI * 2); };
  ctx.save(); ctx.shadowColor = 'rgba(20,8,40,0.3)'; ctx.shadowBlur = 24; path(); ctx.fillStyle = fill; ctx.fill(); ctx.restore();
  ctx.save(); path(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke(); path(); ctx.fillStyle = fill; ctx.fill(); ctx.restore();
  if (tx !== null) for (let k = 0; k < 3; k++) { const u = 0.55 + k * 0.17; const px = lerp(x, tx, u), py = lerp(y + h * 0.35, ty, u); circle(ctx, px, py, 16 - k * 4); fillStroke(ctx, fill, C.ink, 4); }
  if (draw) { ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, w * 0.47, h * 0.45, 0, 0, Math.PI * 2); ctx.clip(); draw(ctx); ctx.restore(); }
  ctx.restore();
}

// ---------- backgrounds ----------
// soft bokeh backdrop (reference: UI inserts over a blurred warm room)
// push pale backdrop colours toward the reference's rich, saturated look
export function rich(c, sk = 1.5, lk = 0.86) {
  let [r, g, b] = hex(c).map(v => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, sat = 0; const l = (mx + mn) / 2;
  if (mx !== mn) { const d = mx - mn; sat = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; }
  sat = Math.min(0.9, sat * sk + 0.1); const L = l * lk;
  const q = L < 0.5 ? L * (1 + sat) : L + sat - L * sat, p = 2 * L - q;
  const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return `rgb(${Math.round(f(h + 1 / 3) * 255)},${Math.round(f(h) * 255)},${Math.round(f(h - 1 / 3) * 255)})`;
}
export function bokeh(ctx, t = 0, { top = '#f2c58a', bot = '#c98a6a', seed = 3, n = 26, tint = '#fff3d6' } = {}) {
  top = rich(top); bot = rich(bot);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const r = rng(seed); ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let k = 0; k < n; k++) { const x = r() * W + Math.sin(t * 0.3 + k) * 20, y = r() * H + Math.cos(t * 0.25 + k) * 14, s = 40 + r() * 140; const gg = ctx.createRadialGradient(x, y, 0, x, y, s); const c = hex(tint); gg.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${0.18 + r() * 0.2})`); gg.addColorStop(0.7, `rgba(${c[0]},${c[1]},${c[2]},0.08)`); gg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gg; ctx.fillRect(x - s, y - s, s * 2, s * 2); }
  ctx.restore();
}
// dotted paper / desk backdrop for flat cards
export function dots(ctx, { bg = '#efe6f8', dot = 'rgba(120,90,180,0.18)', step = 46, ox = 0 } = {}) {
  bg = rich(bg, 1.6, 0.9);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H); ctx.fillStyle = dot;
  for (let y = step / 2; y < H; y += step) for (let x = (ox % step) + step / 2 - step; x < W + step; x += step) { circle(ctx, x, y, 3.2); ctx.fill(); }
}
// radial burst backdrop (big reveals)
export function burst(ctx, t, { a = '#ffd86b', b = '#ffc23f', n = 18, cx = W / 2, cy = H / 2, spin = 0.08 } = {}) {
  ctx.fillStyle = b; ctx.fillRect(0, 0, W, H); ctx.fillStyle = a;
  for (let k = 0; k < n; k++) { const a0 = k / n * Math.PI * 2 + t * spin; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, W * 1.2, a0, a0 + Math.PI / n); ctx.closePath(); ctx.fill(); }
}
// dark void with a spotlight (loneliness)
export function voidBg(ctx, { col = '#1b1436', spot = 'rgba(255,236,200,0.22)', cx = W / 2, cy = H * 0.82 } = {}) {
  ctx.fillStyle = col; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 520); g.addColorStop(0, spot); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; const g2 = ctx.createLinearGradient(cx, 0, cx, cy); g2.addColorStop(0, 'rgba(255,236,200,0)'); g2.addColorStop(1, 'rgba(255,236,200,0.12)'); ctx.fillStyle = g2; poly(ctx, [[cx - 90, 0], [cx + 90, 0], [cx + 420, cy + 60], [cx - 420, cy + 60]]); ctx.fill(); ctx.restore();
}

// ---------- misc marks ----------
export function check(ctx, x, y, s, a = 1, col = '#3fbf6b') { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const k = ease.outC(clamp(a)); ctx.beginPath(); ctx.moveTo(x - s * 0.5, y); ctx.lineTo(x - s * 0.12, y + s * 0.38); if (k > 0.4) ctx.lineTo(lerp(x - s * 0.12, x + s * 0.55, (k - 0.4) / 0.6), lerp(y + s * 0.38, y - s * 0.45, (k - 0.4) / 0.6)); ctx.strokeStyle = C.ink; ctx.lineWidth = s * 0.3; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = s * 0.18; ctx.stroke(); ctx.restore(); }
export function cross(ctx, x, y, s, a = 1, col = '#ff4d6d') { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); ctx.lineCap = 'round'; for (const [w, c] of [[s * 0.3, C.ink], [s * 0.18, col]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x - s * 0.45, y - s * 0.45); ctx.lineTo(x + s * 0.45, y + s * 0.45); ctx.moveTo(x + s * 0.45, y - s * 0.45); ctx.lineTo(x - s * 0.45, y + s * 0.45); ctx.stroke(); } ctx.restore(); }
export function arrow(ctx, x1, y1, x2, y2, { col = '#ffffff', w = 12, a = 1, head = 34, dash = null } = {}) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); const k = ease.outC(clamp(a)); const ex = lerp(x1, x2, k), ey = lerp(y1, y2, k); const an = Math.atan2(ey - y1, ex - x1);
  for (const [lw, c] of [[w + 8, C.ink], [w, col]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(ex - Math.cos(an) * head * 0.5, ey - Math.sin(an) * head * 0.5); ctx.stroke(); ctx.setLineDash([]); }
  poly(ctx, [[ex, ey], [ex - Math.cos(an - 0.5) * head, ey - Math.sin(an - 0.5) * head], [ex - Math.cos(an + 0.5) * head, ey - Math.sin(an + 0.5) * head]]); fillStroke(ctx, col, C.ink, 5); ctx.restore();
}
export function sparkles(ctx, x, y, r, t, n = 6, col = '#fff6c2') { for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + t * 0.6; const ph = (t * 1.3 + k * 0.37) % 1; sparkle(ctx, x + Math.cos(a) * r * (0.8 + ph * 0.4), y + Math.sin(a) * r * (0.8 + ph * 0.4), 14 * Math.sin(ph * Math.PI) + 2, Math.sin(ph * Math.PI), col); } }
// motion "whoosh" lines behind a moving object
export function whooshLines(ctx, x, y, dir, len, a = 1, n = 4, gap = 22) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineCap = 'round'; ctx.lineWidth = 7; for (let k = 0; k < n; k++) { const yy = y + (k - (n - 1) / 2) * gap; ctx.beginPath(); ctx.moveTo(x - dir * 20, yy); ctx.lineTo(x - dir * (20 + len * (0.6 + 0.4 * ((k * 37) % 5) / 5)), yy); ctx.stroke(); } ctx.restore(); }
// sweat drop / emotion marks near a head
export function marks(ctx, kind, x, y, R, t, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  if (kind === 'question') text(ctx, '?', x, y - Math.abs(Math.sin(t * 3)) * R * 0.1, { size: R * 0.9, color: '#ffffff', stroke: C.ink, sw: R * 0.09 });
  else if (kind === 'excl') text(ctx, '!', x, y, { size: R * 0.9, color: '#ffd23f', stroke: C.ink, sw: R * 0.09 });
  else if (kind === 'heart') { ctx.translate(x, y - (t * 30) % 40); ctx.fillStyle = '#ff6f9d'; ctx.beginPath(); ctx.moveTo(0, R * 0.25); ctx.bezierCurveTo(-R * 0.5, -R * 0.1, -R * 0.25, -R * 0.45, 0, -R * 0.2); ctx.bezierCurveTo(R * 0.25, -R * 0.45, R * 0.5, -R * 0.1, 0, R * 0.25); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = R * 0.05; ctx.stroke(); }
  else if (kind === 'zzz') for (let k = 0; k < 3; k++) { const ph = (t * 0.5 + k / 3) % 1; text(ctx, 'z', x + ph * R * 0.8, y - ph * R * 1.2, { size: R * (0.3 + ph * 0.3), color: '#ffffff', stroke: C.ink, sw: R * 0.04, alpha: Math.sin(ph * Math.PI) }); }
  else if (kind === 'notes') for (let k = 0; k < 3; k++) { const ph = (t * 0.45 + k / 3) % 1; text(ctx, k % 2 ? '♪' : '♫', x + Math.sin(ph * 6 + k) * R * 0.3 + k * R * 0.2, y - ph * R * 1.3, { size: R * 0.45, color: '#ffffff', stroke: C.ink, sw: R * 0.04, alpha: Math.sin(ph * Math.PI), font: 'Nunito' }); }
  else if (kind === 'anger') { ctx.strokeStyle = '#ff4d6d'; ctx.lineWidth = R * 0.07; for (let k = 0; k < 4; k++) { const a0 = k * Math.PI / 2 + Math.PI / 4; ctx.beginPath(); ctx.arc(x + Math.cos(a0) * R * 0.22, y + Math.sin(a0) * R * 0.22, R * 0.14, a0 + Math.PI * 0.6, a0 + Math.PI * 1.4); ctx.stroke(); } }
  ctx.restore();
}
// dense unreadable "too smart" text glyph line
const GL = 'ΣπΔλ∂∫√∞≈ΩθφψΞ∇⊗≡∴∃∀ξζ';
export function glyphLine(seed, n) { const r = rng(seed); let s = ''; for (let k = 0; k < n; k++) s += r() < 0.18 ? ' ' : (r() < 0.5 ? GL[Math.floor(r() * GL.length)] : String.fromCharCode(97 + Math.floor(r() * 26))); return s; }
// blurred copy of the current frame drawn over itself (focus pulls, "glasses" moment)
let _bl = null;
export function blurOverlay(ctx, k = 8, alpha = 1) {
  if (alpha <= 0) return; const w = Math.ceil(W / k), h = Math.ceil(H / k);
  if (!_bl || _bl.width !== w) { _bl = makeCanvas(w, h); }
  const b = _bl.getContext('2d'); b.imageSmoothingEnabled = true; b.imageSmoothingQuality = 'high'; b.globalCompositeOperation = 'copy'; b.drawImage(ctx.canvas, 0, 0, w, h);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(alpha); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(_bl, 0, 0, W, H); ctx.restore();
}
