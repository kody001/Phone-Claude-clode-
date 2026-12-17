// Flat props for close-up inserts, all in the ink-outlined cel style.
import { W, H, C, clamp, lerp, ease, rr, circle, ell, poly, fillStroke, text, wrapText, rng, rgb, shade, line } from './engine.js';
import { star } from './characters.js';
import { brainIcon } from './props.js';

const ink = C.ink;
const shadowed = (ctx, blur, oy, fn) => { ctx.save(); ctx.shadowColor = 'rgba(20,8,40,0.35)'; ctx.shadowBlur = blur; ctx.shadowOffsetY = oy; fn(); ctx.restore(); };

export function digitalClock(ctx, x, y, s, str, { glow = 0, col = '#ff5e6e' } = {}) {
  ctx.save(); ctx.translate(x, y);
  shadowed(ctx, s * 0.3, s * 0.08, () => { rr(ctx, -s * 1.6, -s * 0.75, s * 3.2, s * 1.5, s * 0.35); ctx.fillStyle = '#f0e9ff'; ctx.fill(); });
  rr(ctx, -s * 1.6, -s * 0.75, s * 3.2, s * 1.5, s * 0.35); fillStroke(ctx, null, ink, s * 0.06);
  rr(ctx, -s * 1.35, -s * 0.52, s * 2.7, s * 1.04, s * 0.18); fillStroke(ctx, '#1d1b3a', ink, s * 0.05);
  if (glow) { ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = s * 0.4 * glow; text(ctx, str, 0, s * 0.03, { size: s * 0.82, color: col, font: 'Fredoka' }); ctx.restore(); }
  text(ctx, str, 0, s * 0.03, { size: s * 0.82, color: col, font: 'Fredoka' });
  ctx.restore();
}
export function toothbrush(ctx, x, y, s, rot = 0, lines = 4) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const ow = s * 0.035;
  shadowed(ctx, s * 0.12, s * 0.05, () => { rr(ctx, -s * 1.6, -s * 0.16, s * 2.6, s * 0.32, s * 0.16); ctx.fillStyle = '#5bc0ff'; ctx.fill(); });
  rr(ctx, -s * 1.6, -s * 0.16, s * 2.6, s * 0.32, s * 0.16); fillStroke(ctx, '#5bc0ff', ink, ow);
  rr(ctx, s * 0.9, -s * 0.12, s * 0.7, s * 0.24, s * 0.1); fillStroke(ctx, '#5bc0ff', ink, ow);
  for (let k = 0; k < 7; k++) { rr(ctx, s * 0.98 + k * s * 0.085, -s * 0.42, s * 0.06, s * 0.3, s * 0.02); fillStroke(ctx, k % 2 ? '#ffffff' : '#9fe0ff', ink, ow * 0.5); }
  rr(ctx, -s * 1.45, -s * 0.1, s * 2.2, s * 0.2, s * 0.08); ctx.fillStyle = '#ffffff'; ctx.fill();
  text(ctx, 'STEP 1: HOLD HERE   STEP 2: BRUSH', -s * 0.35, s * 0.005, { size: s * 0.075, color: ink, font: 'Nunito', weight: '800' });
  ctx.restore();
}
export function shoe(ctx, x, y, s, { side = 'L', letter = true, laces = 1, untied = 0, flip = false, col = '#ffffff' } = {}) {
  ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1); const ow = s * 0.05;
  shadowed(ctx, s * 0.15, s * 0.05, () => { ell(ctx, 0, s * 0.05, s * 1.05, s * 0.18); ctx.fillStyle = 'rgba(0,0,0,0.01)'; ctx.fill(); });
  ctx.beginPath(); ctx.moveTo(-s * 0.95, 0); ctx.quadraticCurveTo(-s * 1.0, -s * 0.6, -s * 0.55, -s * 0.72); ctx.lineTo(-s * 0.15, -s * 0.72); ctx.quadraticCurveTo(s * 0.1, -s * 0.35, s * 0.7, -s * 0.3); ctx.quadraticCurveTo(s * 1.05, -s * 0.2, s * 1.0, 0); ctx.closePath(); fillStroke(ctx, col, ink, ow);
  rr(ctx, -s * 1.02, -s * 0.12, s * 2.08, s * 0.16, s * 0.06); fillStroke(ctx, '#d9d3ee', ink, ow * 0.8);
  ctx.strokeStyle = '#b9a1ec'; ctx.lineWidth = s * 0.07; ctx.beginPath(); ctx.moveTo(-s * 0.7, -s * 0.3); ctx.quadraticCurveTo(0, -s * 0.1, s * 0.5, -s * 0.22); ctx.stroke();
  if (laces > 0) { ctx.strokeStyle = ink; ctx.lineWidth = ow * 0.8; for (let k = 0; k < 3; k++) { const lx = -s * 0.28 + k * s * 0.15, ly = -s * 0.62 + k * s * 0.1; ctx.beginPath(); ctx.moveTo(lx - s * 0.08, ly); ctx.lineTo(lx + s * 0.1, ly + s * 0.05); ctx.stroke(); } }
  if (untied > 0) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = s * 0.06; ctx.lineCap = 'round'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 0.6); ctx.bezierCurveTo(d * s * 0.2, -s * 0.2, d * s * 0.35 * untied, s * 0.05, d * s * 0.55 * untied + s * 0.05, s * 0.08); ctx.strokeStyle = ink; ctx.lineWidth = s * 0.09; ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = s * 0.05; ctx.stroke(); } }
  if (letter) { if (flip) ctx.scale(-1, 1); text(ctx, side, flip ? s * 0.1 : -s * 0.1, -s * 0.38, { size: s * 0.36, color: '#ff5e7e', font: 'Fredoka' }); }
  ctx.restore();
}
export function cerealBox(ctx, x, y, s, { rot = 0, back = false, math = 0, t = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const w = s * 1.4, h = s * 2, ow = s * 0.03;
  shadowed(ctx, s * 0.15, s * 0.06, () => { rr(ctx, -w / 2, -h, w, h, s * 0.05); ctx.fillStyle = '#ffd23f'; ctx.fill(); });
  rr(ctx, -w / 2, -h, w, h, s * 0.05); fillStroke(ctx, back ? '#fff2c2' : '#ffd23f', ink, ow * 1.5);
  rr(ctx, w * 0.5 - s * 0.02, -h + s * 0.02, s * 0.25, h - s * 0.04, s * 0.03); fillStroke(ctx, back ? '#f0d9a0' : '#e6b62a', ink, ow);
  if (!back) {
    rr(ctx, -w * 0.42, -h * 0.92, w * 0.84, h * 0.24, s * 0.05); fillStroke(ctx, '#e2483c', ink, ow);
    text(ctx, "CRUNCH-O's", 0, -h * 0.8, { size: s * 0.2, color: '#ffffff' });
    ell(ctx, 0, -h * 0.38, w * 0.36, h * 0.15); fillStroke(ctx, '#ffffff', ink, ow);
    for (let k = 0; k < 7; k++) { circle(ctx, -w * 0.2 + (k % 4) * w * 0.13, -h * 0.42 + Math.floor(k / 4) * h * 0.08, s * 0.06); fillStroke(ctx, '#f2a33a', ink, ow * 0.8); }
    ctx.save(); ctx.translate(w * 0.27, -h * 0.62); ctx.rotate(0.2 + Math.sin(t * 3) * 0.03); star(ctx, 0, 0, s * 0.34, s * 0.25, 12); fillStroke(ctx, '#ff5e7e', ink, ow);
    text(ctx, 'NOW WITH', 0, -s * 0.07, { size: s * 0.075, color: '#fff' }); text(ctx, 'MORE', 0, s * 0.02, { size: s * 0.1, color: '#fff' }); text(ctx, 'CRUNCH!', 0, s * 0.11, { size: s * 0.085, color: '#fff' }); ctx.restore();
  } else {
    const r = rng(9); const n = Math.floor(18 * clamp(math));
    for (let k = 0; k < n; k++) text(ctx, ['∮ ζ(s)=0', 'P = NP?', 'x³+y³=z³', '∇·E = ρ/ε', 'π(x)~x/ln x', 'e^iπ+1=0', 'Σ1/n²=π²/6', 'aⁿ+bⁿ≠cⁿ', '∂u/∂t=Δu'][k % 9], -w * 0.36 + r() * w * 0.08, -h * 0.92 + k * h * 0.048, { size: s * 0.07, color: ink, font: 'Patrick Hand', weight: '400', align: 'left' });
    if (math >= 1) for (let k = 0; k < 3; k++) { ctx.strokeStyle = '#e2483c'; ctx.lineWidth = s * 0.02; ell(ctx, w * 0.05, -h * (0.8 - k * 0.27), w * 0.43, h * 0.05); ctx.stroke(); }
  }
  ctx.restore();
}
export function mug(ctx, x, y, s, col = '#3aa39b', steam = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); const ow = s * 0.06;
  ctx.beginPath(); ctx.arc(s * 0.45, -s * 0.5, s * 0.22, -1.2, 1.2); ctx.strokeStyle = ink; ctx.lineWidth = s * 0.16; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = s * 0.08; ctx.stroke();
  rr(ctx, -s * 0.45, -s * 0.95, s * 0.9, s * 0.95, s * 0.12); fillStroke(ctx, col, ink, ow);
  ell(ctx, 0, -s * 0.92, s * 0.4, s * 0.08); fillStroke(ctx, '#6b4428', ink, ow * 0.6);
  if (steam) for (let k = 0; k < 3; k++) { ctx.strokeStyle = `rgba(255,255,255,${0.6 * steam})`; ctx.lineWidth = s * 0.06; ctx.lineCap = 'round'; ctx.beginPath(); for (let j = 0; j < 10; j++) { const yy = -s * 1.05 - j * s * 0.07, xx = (k - 1) * s * 0.2 + Math.sin(j * 0.8 + t * 3 + k) * s * 0.06; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
  ctx.restore();
}
export function remote(ctx, x, y, s, { hi = -1, rot = 0, t = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const ow = s * 0.04;
  shadowed(ctx, s * 0.2, s * 0.06, () => { rr(ctx, -s * 0.38, -s * 1.3, s * 0.76, s * 2.6, s * 0.3); ctx.fillStyle = '#3a3f5c'; ctx.fill(); });
  rr(ctx, -s * 0.38, -s * 1.3, s * 0.76, s * 2.6, s * 0.3); fillStroke(ctx, '#3a3f5c', ink, ow);
  circle(ctx, 0, -s * 1.05, s * 0.09); fillStroke(ctx, '#ff5e6e', ink, ow * 0.6);
  const bt = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) bt.push([(c - 1) * s * 0.22, -s * 0.65 + r * s * 0.26]);
  bt.push([0, s * 0.5]); bt.push([0, s * 0.82]);
  bt.forEach(([bx, by], i) => { const on = i === hi; circle(ctx, bx, by, s * (i >= 12 ? 0.13 : 0.08)); fillStroke(ctx, on ? '#ffd23f' : '#c9c4d8', ink, ow * 0.6); if (on) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(bx, by, 0, bx, by, s * 0.35); g.addColorStop(0, `rgba(255,220,120,${0.5 + 0.3 * Math.sin(t * 8)})`); g.addColorStop(1, 'rgba(255,220,120,0)'); ctx.fillStyle = g; ctx.fillRect(bx - s * 0.4, by - s * 0.4, s * 0.8, s * 0.8); ctx.restore(); } });
  ctx.restore();
}
// big top-down sneaker with laces being tied in stages (0..4): untied, crossed, ear 1, ear 2, knot
export function bunnyLaces(ctx, cx, cy, s, stage, t = 0, wrong = false) {
  ctx.save(); ctx.translate(cx, cy); const ow = s * 0.03;
  shadowed(ctx, s * 0.12, s * 0.04, () => { ell(ctx, 0, 0, s * 0.62, s * 1.15); ctx.fillStyle = '#ffffff'; ctx.fill(); });
  ell(ctx, 0, 0, s * 0.62, s * 1.15); fillStroke(ctx, '#ffffff', ink, ow * 1.4);
  ell(ctx, 0, -s * 0.15, s * 0.36, s * 0.62); fillStroke(ctx, '#ece6fb', ink, ow);
  ctx.strokeStyle = ink; ctx.lineWidth = ow; for (let k = 0; k < 4; k++) { const yy = -s * 0.55 + k * s * 0.2; for (const d of [-1, 1]) { circle(ctx, d * s * 0.27, yy, s * 0.035); fillStroke(ctx, '#d9d3ee', ink, ow * 0.6); } }
  const lace = (pts, w = s * 0.07) => { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.strokeStyle = ink; ctx.lineWidth = w + ow * 2; ctx.stroke(); ctx.strokeStyle = '#ff7fa8'; ctx.lineWidth = w; ctx.stroke(); };
  for (let k = 0; k < 3; k++) { const yy = -s * 0.35 + k * s * 0.2; lace([[-s * 0.27, yy], [s * 0.27, yy - s * 0.2]], s * 0.05); lace([[s * 0.27, yy], [-s * 0.27, yy - s * 0.2]], s * 0.05); }
  const ty = -s * 0.75;
  if (stage < 1) { lace([[-s * 0.27, ty + s * 0.2], [-s * 0.5, ty + s * 0.35], [-s * 0.75, ty + s * 0.75]]); lace([[s * 0.27, ty + s * 0.2], [s * 0.55, ty + s * 0.4], [s * 0.8, ty + s * 0.8]]); }
  else {
    lace([[-s * 0.27, ty + s * 0.2], [s * 0.05, ty - s * 0.02], [s * 0.27, ty + s * 0.2]]);
    const w1 = wrong ? Math.sin(t * 5) * 0.2 : 0;
    if (stage >= 2) lace([[0, ty], [-s * 0.35, ty - s * 0.3 + w1 * s], [-s * 0.42, ty - s * 0.05], [0, ty]]); else lace([[0, ty], [-s * 0.55, ty - s * 0.3]]);
    if (stage >= 3) lace([[0, ty], [s * 0.35, ty - s * 0.3 - w1 * s], [s * 0.42, ty - s * 0.05], [0, ty]]); else lace([[0, ty], [s * 0.55, ty - s * 0.25]]);
    if (stage >= 4) { circle(ctx, 0, ty, s * 0.08); fillStroke(ctx, '#ff7fa8', ink, ow); lace([[0, ty], [-s * 0.2, ty + s * 0.35]]); lace([[0, ty], [s * 0.18, ty + s * 0.38]]); }
  }
  ctx.restore();
}
export function painting(ctx, x, y, w, h, { k = 1, rot = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadowed(ctx, 20, 6, () => { ctx.fillStyle = '#fffdf6'; ctx.fillRect(-w / 2, -h / 2, w, h); });
  ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip();
  ctx.fillStyle = '#9fd8f5'; ctx.globalAlpha = clamp(k * 3); ctx.fillRect(-w / 2 + 14, -h / 2 + 14, w - 28, h * 0.55);
  ctx.fillStyle = '#8bd36a'; ctx.globalAlpha = clamp(k * 3 - 0.6); ctx.beginPath(); ctx.moveTo(-w / 2 + 10, h * 0.15); ctx.quadraticCurveTo(0, -h * 0.05, w / 2 - 10, h * 0.18); ctx.lineTo(w / 2 - 10, h / 2 - 10); ctx.lineTo(-w / 2 + 10, h / 2 - 10); ctx.fill();
  ctx.globalAlpha = clamp(k * 2.5 - 1); const sr = Math.min(w, h) * 0.18;
  ctx.strokeStyle = '#ffb21f'; ctx.lineWidth = sr * 0.16; ctx.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(-w * 0.12 + Math.cos(a) * sr * 1.25, -h * 0.15 + Math.sin(a) * sr * 1.25); ctx.lineTo(-w * 0.12 + Math.cos(a) * sr * (1.6 + (i % 2) * 0.3), -h * 0.15 + Math.sin(a) * sr * (1.6 + (i % 2) * 0.3)); ctx.stroke(); }
  circle(ctx, -w * 0.12, -h * 0.15, sr); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.strokeStyle = '#f29a1f'; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = ink; circle(ctx, -w * 0.12 - sr * 0.35, -h * 0.17, sr * 0.1); ctx.fill(); circle(ctx, -w * 0.12 + sr * 0.35, -h * 0.17, sr * 0.1); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-w * 0.12, -h * 0.12, sr * 0.5, 0.3, Math.PI - 0.3); ctx.stroke();
  ctx.restore(); ctx.restore();
}
export function newspaper(ctx, x, y, s, { rot = 0, title = 'SPORTS' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const w = s * 1.5, h = s;
  shadowed(ctx, s * 0.1, s * 0.03, () => { ctx.fillStyle = '#f3efe2'; ctx.fillRect(-w / 2, -h / 2, w, h); });
  ctx.strokeStyle = ink; ctx.lineWidth = s * 0.02; ctx.strokeRect(-w / 2, -h / 2, w, h); ctx.beginPath(); ctx.moveTo(0, -h / 2); ctx.lineTo(0, h / 2); ctx.stroke();
  text(ctx, title, -w * 0.25, -h * 0.36, { size: s * 0.13, color: ink, font: 'Fredoka' });
  ctx.fillStyle = '#7fa0b8'; ctx.fillRect(-w * 0.45, -h * 0.25, w * 0.4, h * 0.3); ctx.fillStyle = '#ffd23f'; circle(ctx, -w * 0.25, -h * 0.1, s * 0.08); ctx.fill();
  ctx.fillStyle = 'rgba(42,27,99,0.35)'; for (let k = 0; k < 6; k++) { ctx.fillRect(-w * 0.45, h * 0.1 + k * h * 0.06, w * 0.4, h * 0.025); ctx.fillRect(w * 0.05, -h * 0.38 + k * h * 0.13, w * 0.4, h * 0.03); }
  ctx.restore();
}
export function quizPaper(ctx, x, y, w, h, { grade = null, gradeA = 0, checks = 0, title = 'SPELLING QUIZ', rot = 0, q7 = 0, rows = 8, timer = null } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadowed(ctx, 24, 8, () => { ctx.fillStyle = '#fffdf6'; ctx.fillRect(-w / 2, -h / 2, w, h); });
  ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.strokeRect(-w / 2, -h / 2, w, h);
  text(ctx, title, -w / 2 + 40, -h / 2 + 50, { size: 40, color: ink, align: 'left' });
  ctx.strokeStyle = 'rgba(90,140,220,0.3)'; ctx.lineWidth = 2; for (let k = 0; k < rows; k++) { const yy = -h / 2 + 110 + k * (h - 150) / rows; ctx.beginPath(); ctx.moveTo(-w / 2 + 30, yy + 30); ctx.lineTo(w / 2 - 30, yy + 30); ctx.stroke();
    text(ctx, (k + 1) + '.', -w / 2 + 45, yy + 12, { size: 30, color: ink, align: 'left', font: 'Patrick Hand', weight: '400' });
    ctx.fillStyle = 'rgba(42,27,99,0.55)'; ctx.fillRect(-w / 2 + 90, yy + 8, w * (0.25 + ((k * 37) % 30) / 100), 6);
    if (k < checks) text(ctx, k === 6 && q7 ? '' : '✓', w / 2 - 70, yy + 10, { size: 40, color: '#3fbf6b', font: 'Nunito' });
    if (k === 6 && q7 > 0) { ctx.save(); ctx.globalAlpha = clamp(q7); text(ctx, 'A ✓  C ✓', w / 2 - 150, yy + 10, { size: 34, color: '#e2483c', font: 'Patrick Hand', weight: '400' }); ctx.strokeStyle = '#e2483c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(w / 2 - 150, yy + 10, 95, 32, 0, 0, Math.PI * 2 * clamp(q7)); ctx.stroke(); ctx.restore(); } }
  if (grade && gradeA > 0) { ctx.save(); ctx.translate(w / 2 - 110, -h / 2 + 80); const sc = lerp(2, 1, ease.outBack(clamp(gradeA))); ctx.scale(sc, sc); ctx.globalAlpha = clamp(gradeA * 2); ctx.strokeStyle = '#e2483c'; ctx.lineWidth = 6; circle(ctx, 0, 0, 62); ctx.stroke(); text(ctx, grade, 0, 4, { size: 64, color: '#e2483c', font: 'Patrick Hand', weight: '400' }); ctx.restore(); }
  if (timer !== null) { text(ctx, timer, w / 2 - 60, -h / 2 + 50, { size: 38, color: '#e2483c', align: 'right' }); }
  ctx.restore();
}
export function hotdog(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const ow = s * 0.06;
  rr(ctx, -s, -s * 0.18, s * 2, s * 0.5, s * 0.25); fillStroke(ctx, '#f3c983', ink, ow);
  rr(ctx, -s * 1.15, -s * 0.3, s * 2.3, s * 0.32, s * 0.16); fillStroke(ctx, '#d9534a', ink, ow);
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = s * 0.08; ctx.lineCap = 'round'; ctx.beginPath(); for (let k = 0; k <= 12; k++) { const xx = -s * 0.9 + k * s * 0.15; k ? ctx.lineTo(xx, -s * 0.18 + (k % 2 ? -1 : 1) * s * 0.06) : ctx.moveTo(xx, -s * 0.18); } ctx.stroke();
  rr(ctx, -s, -s * 0.05, s * 2, s * 0.35, s * 0.17); fillStroke(ctx, '#f3c983', ink, ow);
  ctx.restore();
}
// top-down chess board; moves: array of [fromIdx,toIdx]
export function chessTop(ctx, cx, cy, size, { t = 0, tower = 0, flash = -1, pieces = null } = {}) {
  const sq = size / 8, x0 = cx - size / 2, y0 = cy - size / 2;
  shadowed(ctx, 30, 10, () => { rr(ctx, x0 - sq * 0.35, y0 - sq * 0.35, size + sq * 0.7, size + sq * 0.7, sq * 0.2); ctx.fillStyle = '#7a4b2a'; ctx.fill(); });
  rr(ctx, x0 - sq * 0.35, y0 - sq * 0.35, size + sq * 0.7, size + sq * 0.7, sq * 0.2); fillStroke(ctx, '#7a4b2a', ink, 5);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { ctx.fillStyle = (i + j) % 2 ? '#a8703f' : '#f3e2c0'; ctx.fillRect(x0 + i * sq, y0 + j * sq, sq, sq); }
  if (flash >= 0) { ctx.fillStyle = 'rgba(255,210,63,0.55)'; ctx.fillRect(x0 + (flash % 8) * sq, y0 + Math.floor(flash / 8) * sq, sq, sq); }
  ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.strokeRect(x0, y0, size, size);
  const P = pieces || defaultPieces();
  for (const p of P) { if (p.gone) continue; const px = x0 + (p.x + 0.5) * sq, py = y0 + (p.y + 0.5) * sq; piece(ctx, px, py, sq * 0.36, p.w, p.k); }
  if (tower > 0) { // stacked tower of pieces in the middle (Maya playing)
    const n = Math.floor(lerp(0, 7, tower)); for (let k = 0; k < n; k++) piece(ctx, cx + Math.sin(k * 1.7) * 3, cy - k * sq * 0.28, sq * 0.36, k % 2 === 0, k % 3 ? 'p' : 'r');
  }
}
export function defaultPieces() { const P = []; const back = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r']; for (let i = 0; i < 8; i++) { P.push({ x: i, y: 0, w: false, k: back[i] }); P.push({ x: i, y: 1, w: false, k: 'p' }); P.push({ x: i, y: 6, w: true, k: 'p' }); P.push({ x: i, y: 7, w: true, k: back[i] }); } return P; }
export function piece(ctx, x, y, r, white, kind) {
  const f = white ? '#fbfaff' : '#3a2f5a', ow = Math.max(2, r * 0.12);
  circle(ctx, x, y + r * 0.12, r); ctx.fillStyle = 'rgba(20,8,40,0.25)'; ctx.fill();
  circle(ctx, x, y, r); fillStroke(ctx, f, ink, ow);
  const inner = white ? '#d9d3ee' : '#5b4c86';
  if (kind === 'k') { ctx.strokeStyle = inner; ctx.lineWidth = r * 0.22; ctx.beginPath(); ctx.moveTo(x, y - r * 0.5); ctx.lineTo(x, y + r * 0.5); ctx.moveTo(x - r * 0.4, y - r * 0.1); ctx.lineTo(x + r * 0.4, y - r * 0.1); ctx.stroke(); }
  else if (kind === 'q') { star(ctx, x, y, r * 0.6, r * 0.3, 5); ctx.fillStyle = inner; ctx.fill(); }
  else if (kind === 'r') { ctx.fillStyle = inner; ctx.fillRect(x - r * 0.45, y - r * 0.45, r * 0.9, r * 0.9); }
  else if (kind === 'b') { ell(ctx, x, y, r * 0.3, r * 0.55); ctx.fillStyle = inner; ctx.fill(); }
  else if (kind === 'n') { poly(ctx, [[x - r * 0.4, y + r * 0.45], [x - r * 0.1, y - r * 0.55], [x + r * 0.45, y - r * 0.1], [x + r * 0.1, y + r * 0.05], [x + r * 0.2, y + r * 0.45]]); ctx.fillStyle = inner; ctx.fill(); }
  else { circle(ctx, x, y, r * 0.35); ctx.fillStyle = inner; ctx.fill(); }
}
export function bankStatement(ctx, x, y, w, h, { circleK = 0, rot = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadowed(ctx, 24, 8, () => { ctx.fillStyle = '#ffffff'; ctx.fillRect(-w / 2, -h / 2, w, h); });
  ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = '#3aa39b'; ctx.fillRect(-w / 2, -h / 2, w, 70); text(ctx, 'MAPLE BANK · STATEMENT', 0, -h / 2 + 36, { size: 32, color: '#fff' });
  const rows = [['Groceries', '-86.40'], ['Gas', '-41.15'], ['Pickles: vet', '-60.00'], ['Refund', '+42.00'], ['Pizza night', '-27.50'], ['Coffee', '-4.25'], ['Salary', '+2,400.00']];
  rows.forEach((r, i) => { const yy = -h / 2 + 120 + i * (h - 170) / rows.length; text(ctx, r[0], -w / 2 + 40, yy, { size: 30, color: ink, align: 'left', font: 'Nunito', weight: '700' }); text(ctx, r[1], w / 2 - 40, yy, { size: 30, color: r[1][0] === '+' ? '#2f9b5b' : ink, align: 'right', font: 'Nunito', weight: '800' });
    if (i === 3 && circleK > 0) { ctx.strokeStyle = '#e2483c'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(w / 2 - 105, yy, 100, 34, -0.05, -0.4, -0.4 + Math.PI * 2.1 * clamp(circleK)); ctx.stroke(); } });
  ctx.restore();
}
export function stopwatch(ctx, x, y, s, secFrac, label = null) {
  ctx.save(); ctx.translate(x, y); const ow = s * 0.06;
  rr(ctx, -s * 0.15, -s * 1.25, s * 0.3, s * 0.25, s * 0.05); fillStroke(ctx, '#c9c4d8', ink, ow);
  shadowed(ctx, s * 0.2, s * 0.06, () => { circle(ctx, 0, 0, s); ctx.fillStyle = '#ffffff'; ctx.fill(); });
  circle(ctx, 0, 0, s); fillStroke(ctx, '#ffffff', ink, ow * 1.3);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, s * 0.85, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(secFrac)); ctx.closePath(); ctx.fillStyle = 'rgba(255,94,126,0.35)'; ctx.fill();
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; line(ctx, Math.cos(a) * s * 0.78, Math.sin(a) * s * 0.78, Math.cos(a) * s * 0.9, Math.sin(a) * s * 0.9, ink, ow * 0.7); }
  const a = -Math.PI / 2 + Math.PI * 2 * secFrac; line(ctx, 0, 0, Math.cos(a) * s * 0.75, Math.sin(a) * s * 0.75, '#e2483c', ow); circle(ctx, 0, 0, s * 0.07); ctx.fillStyle = ink; ctx.fill();
  if (label) text(ctx, label, 0, s * 0.4, { size: s * 0.3, color: ink });
  ctx.restore();
}
export function router(ctx, x, y, s, { bars = 0, clip = 0, t = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); const ow = s * 0.04;
  for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * s * 0.6, -s * 0.4); ctx.rotate(d * 0.15); rr(ctx, -s * 0.06, -s * 0.9, s * 0.12, s * 0.9, s * 0.06); fillStroke(ctx, '#3a3f5c', ink, ow); ctx.restore(); }
  shadowed(ctx, s * 0.2, s * 0.06, () => { rr(ctx, -s, -s * 0.45, s * 2, s * 0.6, s * 0.15); ctx.fillStyle = '#f4f3fa'; ctx.fill(); });
  rr(ctx, -s, -s * 0.45, s * 2, s * 0.6, s * 0.15); fillStroke(ctx, '#f4f3fa', ink, ow);
  for (let k = 0; k < 5; k++) { circle(ctx, -s * 0.6 + k * s * 0.3, -s * 0.15, s * 0.05); ctx.fillStyle = bars > 0.5 ? '#3fbf6b' : (k === 0 ? '#ff5e6e' : '#c9c4d8'); ctx.fill(); }
  if (clip > 0) { ctx.save(); ctx.translate(s * 0.55, -s * 0.12 - (1 - clip) * s * 0.8); ctx.rotate(-0.6); ctx.strokeStyle = ink; ctx.lineWidth = s * 0.07; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s * 0.45); ctx.arc(s * 0.08, -s * 0.45, s * 0.08, Math.PI, 0); ctx.lineTo(s * 0.16, -s * 0.1); ctx.arc(s * 0.08, -s * 0.1, s * 0.08, 0, Math.PI); ctx.stroke(); ctx.strokeStyle = '#c9cfda'; ctx.lineWidth = s * 0.035; ctx.stroke(); ctx.restore(); }
  // wifi arcs
  for (let k = 0; k < 3; k++) { const on = bars * 3 > k; ctx.strokeStyle = on ? '#3fbf6b' : 'rgba(42,27,99,0.18)'; ctx.lineWidth = s * 0.1; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -s * 1.0, s * (0.25 + k * 0.25), -Math.PI * 0.75, -Math.PI * 0.25); ctx.stroke(); }
  circle(ctx, 0, -s * 1.0, s * 0.07); ctx.fillStyle = bars > 0 ? '#3fbf6b' : 'rgba(42,27,99,0.18)'; ctx.fill();
  ctx.restore();
}
export function pie(ctx, x, y, r, parts, k = 1) {
  let a0 = -Math.PI / 2; const tot = parts.reduce((s, p) => s + p[0], 0);
  for (const [v, col] of parts) { const a1 = a0 + v / tot * Math.PI * 2 * clamp(k); ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, a0, a1); ctx.closePath(); fillStroke(ctx, col, ink, r * 0.04); a0 = a1; }
}
export function slide(ctx, x, y, w, h, { n = 9, k = 1, title = 'WHY I DESERVE MORE', rot = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadowed(ctx, 30, 10, () => { rr(ctx, -w / 2, -h / 2, w, h, 16); ctx.fillStyle = '#ffffff'; ctx.fill(); });
  rr(ctx, -w / 2, -h / 2, w, h, 16); fillStroke(ctx, '#ffffff', ink, 5);
  ctx.fillStyle = '#8f6fe0'; rr(ctx, -w / 2, -h / 2, w, 90, 16); ctx.fill(); ctx.fillRect(-w / 2, -h / 2 + 60, w, 30);
  text(ctx, title, -w / 2 + 40, -h / 2 + 46, { size: 42, color: '#fff', align: 'left' });
  text(ctx, `${n} / 12`, w / 2 - 36, h / 2 - 34, { size: 28, color: '#9a93b5', align: 'right' });
  if (n === 9) { pie(ctx, -w * 0.18, h * 0.08, h * 0.3, [[55, '#ffd23f'], [25, '#5bc0ff'], [20, '#ff7fa8']], k);
    const lg = [['Snacks', '#ffd23f'], ['Savings', '#5bc0ff'], ['Mom gift', '#ff7fa8']]; lg.forEach(([s2, c], i) => { rr(ctx, w * 0.12, -h * 0.12 + i * 70, 40, 40, 8); fillStroke(ctx, c, ink, 4); text(ctx, s2, w * 0.12 + 60, -h * 0.12 + i * 70 + 22, { size: 36, color: ink, align: 'left', font: 'Nunito', weight: '800' }); }); }
  else { ctx.fillStyle = 'rgba(42,27,99,0.3)'; for (let r = 0; r < 4; r++) { circle(ctx, -w / 2 + 60, -h / 2 + 160 + r * 70, 9); ctx.fill(); ctx.fillRect(-w / 2 + 90, -h / 2 + 152 + r * 70, w * (0.4 + (r % 2) * 0.2), 16); } }
  ctx.restore();
}
export function blueprint(ctx, x, y, w, h, { k = 1, rot = 0, kind = 'toaster', t = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadowed(ctx, 30, 10, () => { ctx.fillStyle = '#2f5fb8'; ctx.fillRect(-w / 2, -h / 2, w, h); });
  ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 2; for (let gx = -w / 2; gx < w / 2; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, -h / 2); ctx.lineTo(gx, h / 2); ctx.stroke(); } for (let gy = -h / 2; gy < h / 2; gy += 40) { ctx.beginPath(); ctx.moveTo(-w / 2, gy); ctx.lineTo(w / 2, gy); ctx.stroke(); }
  ctx.strokeStyle = ink; ctx.lineWidth = 5; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash([2000]); ctx.lineDashOffset = 2000 * (1 - clamp(k));
  if (kind === 'toaster') { rr(ctx, -w * 0.28, -h * 0.15, w * 0.56, h * 0.42, 40); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-w * 0.15, -h * 0.15); ctx.lineTo(-w * 0.15, -h * 0.05); ctx.moveTo(w * 0.05, -h * 0.15); ctx.lineTo(w * 0.05, -h * 0.05); ctx.moveTo(w * 0.28, 0); ctx.lineTo(w * 0.34, 0); ctx.stroke(); ctx.beginPath(); ctx.arc(-w * 0.1, h * 0.1, 30, 0, Math.PI * 2); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(-w * 0.42, h * 0.2); ctx.lineTo(w * 0.42, h * 0.2); ctx.moveTo(-w * 0.42, h * 0.2); ctx.quadraticCurveTo(0, -h * 0.4, w * 0.42, h * 0.2); for (let i = 1; i < 8; i++) { const xx = -w * 0.42 + i * w * 0.84 / 8; const yy = h * 0.2 - Math.sin(i / 8 * Math.PI) * h * 0.3; ctx.moveTo(xx, h * 0.2); ctx.lineTo(xx, yy); } ctx.stroke(); }
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.font = '600 26px Nunito'; ctx.textAlign = 'left'; if (k > 0.6) { ctx.globalAlpha = clamp((k - 0.6) * 3); ctx.fillText(kind === 'toaster' ? 'SENSOR: TOAST COLOR = PERFECT' : 'SPAN 40 FT', -w / 2 + 30, h / 2 - 30); ctx.fillText(kind === 'toaster' ? 'NEVER BURNS ✓' : 'LOAD OK ✓', -w / 2 + 30, -h / 2 + 40); }
  ctx.restore();
}
export function stamp(ctx, x, y, s, str, a = 1, { col = '#e2483c', rot = -0.2 } = {}) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const sc = lerp(2.2, 1, ease.outC(clamp(a))); ctx.scale(sc, sc); ctx.globalAlpha *= clamp(a * 2);
  ctx.font = `700 ${s}px Fredoka`; const w = ctx.measureText(str).width + s * 0.6; ctx.strokeStyle = col; ctx.lineWidth = s * 0.1; rr(ctx, -w / 2, -s * 0.7, w, s * 1.4, s * 0.2); ctx.stroke();
  text(ctx, str, 0, s * 0.05, { size: s, color: col }); ctx.restore();
}
export function toaster(ctx, x, y, s, { toast = 0, t = 0, gold = false } = {}) {
  ctx.save(); ctx.translate(x, y); const ow = s * 0.04;
  for (const dx of [-0.22, 0.22]) { const ty = -s * 0.75 - toast * s * 0.45; rr(ctx, dx * s - s * 0.17, ty - s * 0.3, s * 0.34, s * 0.45, s * 0.12); fillStroke(ctx, '#e6b062', ink, ow); rr(ctx, dx * s - s * 0.13, ty - s * 0.26, s * 0.26, s * 0.37, s * 0.09); ctx.fillStyle = '#f6d9a0'; ctx.fill(); }
  shadowed(ctx, s * 0.15, s * 0.05, () => { rr(ctx, -s * 0.6, -s * 0.8, s * 1.2, s * 0.8, s * 0.25); ctx.fillStyle = gold ? '#ffd23f' : '#c9d3e6'; ctx.fill(); });
  rr(ctx, -s * 0.6, -s * 0.8, s * 1.2, s * 0.8, s * 0.25); fillStroke(ctx, gold ? '#ffd23f' : '#c9d3e6', ink, ow * 1.2);
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; rr(ctx, -s * 0.5, -s * 0.72, s * 0.15, s * 0.6, s * 0.07); ctx.fill();
  rr(ctx, s * 0.6, -s * 0.5, s * 0.1, s * 0.25, s * 0.04); fillStroke(ctx, '#3a3f5c', ink, ow * 0.7);
  circle(ctx, 0, -s * 0.3, s * 0.08); fillStroke(ctx, '#3fbf6b', ink, ow * 0.7);
  ctx.restore();
}
export function inbox(ctx, cx, cy, w, h, { count = 0, t = 0 } = {}) {
  shadowed(ctx, 30, 10, () => { rr(ctx, cx - w / 2, cy - h / 2, w, h, 24); ctx.fillStyle = '#ffffff'; ctx.fill(); });
  rr(ctx, cx - w / 2, cy - h / 2, w, h, 24); fillStroke(ctx, '#ffffff', ink, 5);
  ctx.save(); rr(ctx, cx - w / 2, cy - h / 2, w, h, 24); ctx.clip();
  ctx.fillStyle = '#f3effc'; ctx.fillRect(cx - w / 2, cy - h / 2, w, 90); text(ctx, 'Inbox', cx - w / 2 + 40, cy - h / 2 + 46, { size: 44, color: ink, align: 'left' });
  if (count > 0) { circle(ctx, cx - w / 2 + 210, cy - h / 2 + 46, 28); fillStroke(ctx, '#ff4d6d', ink, 4); text(ctx, String(count), cx - w / 2 + 210, cy - h / 2 + 48, { size: 32, color: '#fff' }); }
  const subj = ['RE: Your toaster', 'RE: RE: Your toaster', 'Urgent: toaster', 'Are you there?', 'Offer inside!', 'Bigger offer', 'Please call us', 'Hello again', 'Last offer (really)', 'Ok one more', 'We sent a jet'];
  const vis = Math.min(count, 11); for (let i = 0; i < Math.min(vis, 6); i++) { const k = vis - 1 - i; const yy = cy - h / 2 + 120 + i * 86; ctx.fillStyle = i === 0 ? '#fff6d6' : '#ffffff'; ctx.fillRect(cx - w / 2, yy - 6, w, 80); circle(ctx, cx - w / 2 + 60, yy + 34, 26); fillStroke(ctx, ['#ffb347', '#5bc0ff', '#7bd88f'][k % 3], ink, 3); text(ctx, 'CA', cx - w / 2 + 60, yy + 36, { size: 20, color: '#fff' }); text(ctx, 'Big Tech Co. · California', cx - w / 2 + 110, yy + 18, { size: 26, color: ink, align: 'left', font: 'Nunito', weight: '800' }); text(ctx, subj[k], cx - w / 2 + 110, yy + 52, { size: 26, color: '#6a6488', align: 'left', font: 'Nunito', weight: '700' }); ctx.fillStyle = 'rgba(42,27,99,0.1)'; ctx.fillRect(cx - w / 2, yy + 74, w, 2); }
  ctx.restore();
}
export function cookie(ctx, x, y, s) { circle(ctx, x, y, s); fillStroke(ctx, '#d9a066', ink, s * 0.1); ctx.fillStyle = '#5b3a1e'; for (const [dx, dy] of [[-0.4, -0.2], [0.3, -0.35], [0.1, 0.3], [-0.2, 0.45], [0.45, 0.2]]) { circle(ctx, x + dx * s, y + dy * s, s * 0.13); ctx.fill(); } }
export function gradeCard(ctx, x, y, s, grade, { rot = 0, flip = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(Math.max(0.02, Math.abs(Math.cos(flip * Math.PI))), 1);
  shadowed(ctx, 20, 6, () => { ctx.fillStyle = '#fffdf6'; ctx.fillRect(-s * 0.8, -s, s * 1.6, s * 2); });
  ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.strokeRect(-s * 0.8, -s, s * 1.6, s * 2);
  ctx.fillStyle = 'rgba(42,27,99,0.3)'; for (let k = 0; k < 5; k++) ctx.fillRect(-s * 0.6, -s * 0.2 + k * s * 0.22, s * (0.8 + (k % 2) * 0.3), s * 0.06);
  const g = flip > 0.5 ? 'A' : grade; ctx.strokeStyle = g === 'A' ? '#2f9b5b' : '#e2483c'; ctx.lineWidth = 6; circle(ctx, s * 0.4, -s * 0.6, s * 0.3); ctx.stroke(); text(ctx, g, s * 0.4, -s * 0.57, { size: s * 0.38, color: ctx.strokeStyle, font: 'Patrick Hand', weight: '400' });
  ctx.restore();
}
// brain on fire (furnace) or blazing like a sun
export function brainBurn(ctx, x, y, s, t, { sun = false } = {}) {
  ctx.save(); ctx.translate(x, y);
  if (sun) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(0, 0, s * 0.3, 0, 0, s * 2.6); g.addColorStop(0, 'rgba(255,240,170,0.95)'); g.addColorStop(0.4, 'rgba(255,180,60,0.5)'); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.fillRect(-s * 3, -s * 3, s * 6, s * 6); ctx.restore(); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2 + t * 0.4; const r1 = s * 1.15, r2 = s * (1.6 + 0.15 * Math.sin(t * 6 + k)); poly(ctx, [[Math.cos(a - 0.08) * r1, Math.sin(a - 0.08) * r1], [Math.cos(a) * r2, Math.sin(a) * r2], [Math.cos(a + 0.08) * r1, Math.sin(a + 0.08) * r1]]); fillStroke(ctx, '#ffd23f', ink, s * 0.03); } }
  else for (let k = 0; k < 7; k++) { const fx = (k - 3) * s * 0.28, fh = s * (0.7 + 0.25 * Math.sin(t * 9 + k * 1.7)); ctx.beginPath(); ctx.moveTo(fx - s * 0.2, -s * 0.3); ctx.quadraticCurveTo(fx - s * 0.18, -s * 0.3 - fh * 0.6, fx + Math.sin(t * 7 + k) * s * 0.05, -s * 0.3 - fh); ctx.quadraticCurveTo(fx + s * 0.18, -s * 0.3 - fh * 0.6, fx + s * 0.2, -s * 0.3); ctx.closePath(); fillStroke(ctx, k % 2 ? '#ff8a3c' : '#ffb21f', ink, s * 0.03); }
  brainIcon(ctx, 0, 0, s * 1.6, sun ? '#ffd9e8' : '#ff9ec4');
  ctx.strokeStyle = ink; ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.ellipse(-s * 0.35, 0, s * 0.48, s * 0.6, 0, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.ellipse(s * 0.35, 0, s * 0.48, s * 0.6, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
export function granola(ctx, x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); rr(ctx, -s, -s * 0.3, s * 2, s * 0.6, s * 0.1); fillStroke(ctx, '#8fae6b', ink, s * 0.05); ctx.fillStyle = 'rgba(255,255,255,0.75)'; rr(ctx, -s * 0.6, -s * 0.18, s * 1.2, s * 0.36, s * 0.06); ctx.fill(); text(ctx, 'GRANOLA', 0, -s * 0.01, { size: s * 0.2, color: ink }); text(ctx, 'EXP 1999', s * 0.6, s * 0.22, { size: s * 0.1, color: '#e2483c' }); ctx.strokeStyle = 'rgba(42,27,99,0.4)'; ctx.lineWidth = 2; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-s * 0.9 + k * s * 0.4, -s * 0.3); ctx.lineTo(-s * 0.7 + k * s * 0.4, s * 0.3); ctx.stroke(); } ctx.restore(); }
export function tray(ctx, x, y, s, { items = 2 } = {}) { ctx.save(); ctx.translate(x, y); rr(ctx, -s, -s * 0.5, s * 2, s, s * 0.15); fillStroke(ctx, '#ef8a3c', ink, s * 0.04); rr(ctx, -s * 0.9, -s * 0.4, s * 1.8, s * 0.8, s * 0.1); ctx.fillStyle = '#f5a25a'; ctx.fill(); if (items > 0) { ell(ctx, -s * 0.4, 0, s * 0.35, s * 0.25); fillStroke(ctx, '#fff', ink, s * 0.03); } if (items > 1) { rr(ctx, s * 0.15, -s * 0.25, s * 0.5, s * 0.45, s * 0.06); fillStroke(ctx, '#7bd36a', ink, s * 0.03); } ctx.restore(); }
export function ceilingTiles(ctx, t, count) {
  ctx.fillStyle = '#e9e4dc'; ctx.fillRect(0, 0, W, H);
  const s = 180, ox = -60, oy = -40; ctx.strokeStyle = '#b9b2a6'; ctx.lineWidth = 8;
  for (let x = ox; x < W; x += s) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = oy; y < H; y += s) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  let i = 0; for (let y = oy; y < H; y += s) for (let x = ox; x < W; x += s) { i++; if (i <= count) text(ctx, String(i), x + s / 2, y + s / 2, { size: 54, color: 'rgba(122,100,200,0.85)', font: 'Fredoka' }); }
  const r = rng(4); ctx.fillStyle = 'rgba(150,140,120,0.25)'; for (let k = 0; k < 400; k++) { circle(ctx, r() * W, r() * H, 1.5 + r() * 2); ctx.fill(); }
}
export function passwordField(ctx, cx, cy, w, k, t, { net = "NEIGHBORS_WIFI", pass = 'pickles123' } = {}) {
  shadowed(ctx, 30, 10, () => { rr(ctx, cx - w / 2, cy - 170, w, 340, 28); ctx.fillStyle = '#ffffff'; ctx.fill(); });
  rr(ctx, cx - w / 2, cy - 170, w, 340, 28); fillStroke(ctx, '#ffffff', ink, 5);
  text(ctx, net, cx, cy - 110, { size: 44, color: ink }); rr(ctx, cx - w / 2 + 40, cy - 40, w - 80, 90, 18); fillStroke(ctx, '#f3effc', ink, 4);
  const n = Math.floor(pass.length * clamp(k)); text(ctx, pass.slice(0, n) + (Math.floor(t * 3) % 2 ? '|' : ' '), cx - w / 2 + 70, cy + 6, { size: 46, color: ink, align: 'left', font: 'Nunito', weight: '800' });
  if (k >= 1) { text(ctx, 'CONNECTED ✓', cx, cy + 115, { size: 40, color: '#2f9b5b' }); }
}
export function soundWave(ctx, x, y, w, amp, t, { col = '#ffffff', freq = 3, n = 80, lw = 6 } = {}) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, xx = x + u * w, env = Math.sin(u * Math.PI); const yy = y + Math.sin(u * freq * Math.PI * 2 + t * 6) * amp * env; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); ctx.restore(); }
export function bird(ctx, x, y, s, t, col = '#5bc0ff') { ctx.save(); ctx.translate(x, y); const ow = s * 0.08; ell(ctx, 0, 0, s * 0.6, s * 0.5); fillStroke(ctx, col, ink, ow); circle(ctx, s * 0.42, -s * 0.35, s * 0.32); fillStroke(ctx, col, ink, ow); poly(ctx, [[s * 0.7, -s * 0.38], [s * 0.98, -s * 0.3], [s * 0.7, -s * 0.22]]); fillStroke(ctx, '#ffb21f', ink, ow * 0.7); circle(ctx, s * 0.5, -s * 0.42, s * 0.06); ctx.fillStyle = ink; ctx.fill(); ctx.save(); ctx.rotate(-0.4 + Math.sin(t * 14) * 0.4); ell(ctx, -s * 0.15, -s * 0.05, s * 0.35, s * 0.2); fillStroke(ctx, rgb(shade(col, -0.15)), ink, ow); ctx.restore(); line(ctx, -s * 0.1, s * 0.45, -s * 0.1, s * 0.65, ink, ow); line(ctx, s * 0.15, s * 0.45, s * 0.15, s * 0.65, ink, ow); ctx.restore(); }
export function spoon(ctx, x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const ow = s * 0.06; rr(ctx, -s * 0.07, 0, s * 0.14, s * 1.1, s * 0.07); fillStroke(ctx, '#c9cfda', ink, ow); ell(ctx, 0, -s * 0.25, s * 0.22, s * 0.32); fillStroke(ctx, '#dfe4ee', ink, ow); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ell(ctx, -s * 0.06, -s * 0.32, s * 0.06, s * 0.14); ctx.fill(); ctx.restore(); }
export function napkin(ctx, x, y, w, k, { rot = 0, t = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadowed(ctx, 24, 8, () => { ctx.fillStyle = '#ffffff'; ctx.fillRect(-w / 2, -w / 2, w, w); });
  ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.strokeRect(-w / 2, -w / 2, w, w); ctx.strokeStyle = 'rgba(180,170,210,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(-w / 2 + 16, -w / 2 + 16, w - 32, w - 32);
  const L = ['COMMON COLD:', 'virus ⟶ ⓧ', 'k = ∫ immune·dt', '⟹ CURED ✓'];
  const n = L.length * clamp(k); L.forEach((s, i) => { if (i < n) { const a = clamp(n - i); ctx.save(); ctx.globalAlpha = a; text(ctx, s, -w / 2 + 40, -w / 2 + 70 + i * w * 0.2, { size: w * 0.085, color: i === 3 ? '#2f9b5b' : ink, align: 'left', font: 'Patrick Hand', weight: '400' }); ctx.restore(); } });
  ctx.restore();
}
export function sunglasses(ctx, hx, hy, R) { ctx.save(); const ow = R * 0.06; for (const d of [-1, 1]) { rr(ctx, hx + d * R * 0.38 - R * 0.3, hy - R * 0.12, R * 0.6, R * 0.38, R * 0.12); fillStroke(ctx, '#1d1630', ink, ow); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(hx + d * R * 0.38 - R * 0.2, hy - R * 0.06, R * 0.12, R * 0.08); } line(ctx, hx - R * 0.1, hy - R * 0.02, hx + R * 0.1, hy - R * 0.02, ink, ow * 1.2); line(ctx, hx - R * 0.68, hy - R * 0.02, hx - R * 0.95, hy - R * 0.1, ink, ow * 1.2); line(ctx, hx + R * 0.68, hy - R * 0.02, hx + R * 0.95, hy - R * 0.1, ink, ow * 1.2); ctx.restore(); }
export function bouquet(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); const ow = s * 0.05; for (let k = 0; k < 5; k++) line(ctx, 0, 0, (k - 2) * s * 0.18, -s * 0.9, '#3f7a55', s * 0.06); const cols = ['#ff6f9d', '#ffd23f', '#ff8a3c', '#b9a1ec', '#ff6f9d']; for (let k = 0; k < 5; k++) { const fx = (k - 2) * s * 0.2, fy = -s * (0.95 + (k % 2) * 0.15); for (let p = 0; p < 5; p++) { const a = p / 5 * Math.PI * 2; circle(ctx, fx + Math.cos(a) * s * 0.11, fy + Math.sin(a) * s * 0.11, s * 0.1); fillStroke(ctx, cols[k], ink, ow); } circle(ctx, fx, fy, s * 0.07); fillStroke(ctx, '#fff6c2', ink, ow); } poly(ctx, [[-s * 0.35, -s * 0.55], [s * 0.35, -s * 0.55], [s * 0.1, s * 0.1], [-s * 0.1, s * 0.1]]); fillStroke(ctx, '#f3e6cc', ink, ow); ctx.restore(); }
// incoming-call phone screen
export function callScreen(ctx, cx, cy, h, { name = 'THE PRESIDENT', state = 'incoming', t = 0, sub = null } = {}) {
  const w = h * 0.5, x = cx - w / 2, y = cy - h / 2, ow = h * 0.012;
  const sh = state === 'incoming' ? Math.sin(t * 40) * h * 0.006 * (Math.sin(t * 6) > 0 ? 1 : 0) : 0;
  ctx.save(); ctx.translate(sh, 0);
  shadowed(ctx, h * 0.05, h * 0.02, () => { rr(ctx, x, y, w, h, w * 0.14); ctx.fillStyle = C.lilac; ctx.fill(); });
  rr(ctx, x, y, w, h, w * 0.14); fillStroke(ctx, C.lilac, ink, ow * 1.4);
  ctx.save(); rr(ctx, x + w * 0.05, y + w * 0.05, w * 0.9, h - w * 0.1, w * 0.1); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#3b2a7a'); g.addColorStop(1, '#1b1436'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  circle(ctx, cx, y + h * 0.3, h * 0.1); fillStroke(ctx, '#e9e5f5', ink, ow); ctx.fillStyle = '#b9a1ec'; circle(ctx, cx, y + h * 0.28, h * 0.04); ctx.fill(); ell(ctx, cx, y + h * 0.37, h * 0.065, h * 0.035); ctx.fill();
  text(ctx, name, cx, y + h * 0.47, { size: h * 0.04, color: '#ffffff' });
  text(ctx, sub || (state === 'incoming' ? 'incoming call…' : state === 'hold' ? 'ON HOLD' : 'calling…'), cx, y + h * 0.52, { size: h * 0.026, color: '#c9c0ef', font: 'Nunito', weight: '700' });
  if (state === 'incoming') { for (const [d, col] of [[-1, '#ff4d6d'], [1, '#3fbf6b']]) { circle(ctx, cx + d * w * 0.25, y + h * 0.8, h * 0.05); fillStroke(ctx, col, ink, ow); } }
  else { circle(ctx, cx, y + h * 0.8, h * 0.05); fillStroke(ctx, '#ff4d6d', ink, ow); }
  ctx.restore(); ctx.restore();
}
export function lemon(ctx, x, y, s, bite = 0, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ell(ctx, 0, 0, s, s * 0.72); fillStroke(ctx, '#ffe14d', ink, s * 0.07); ell(ctx, s * 0.95, 0, s * 0.12, s * 0.08); fillStroke(ctx, '#ffe14d', ink, s * 0.06); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ell(ctx, -s * 0.3, -s * 0.3, s * 0.25, s * 0.12, -0.3); ctx.fill(); if (bite > 0) { ctx.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 3; k++) { circle(ctx, -s * 0.9 + k * s * 0.05, -s * 0.4 + k * s * 0.4, s * 0.35 * bite); ctx.fill(); } } ctx.restore(); }
export function wordCards(ctx, cx, cy, n, k, { a = 1 } = {}) { const w = 200, gap = 22, tot = n * w + (n - 1) * gap; for (let i = 0; i < n; i++) { const ai = clamp(k * n - i); if (ai <= 0) continue; const x = cx - tot / 2 + i * (w + gap) + w / 2, y = cy - (1 - ease.outBack(ai)) * 60; ctx.save(); ctx.globalAlpha = ai * a; shadowed(ctx, 16, 6, () => { rr(ctx, x - w / 2, y - 60, w, 120, 18); ctx.fillStyle = '#ffffff'; ctx.fill(); }); rr(ctx, x - w / 2, y - 60, w, 120, 18); fillStroke(ctx, '#ffffff', ink, 4); ctx.fillStyle = 'rgba(42,27,99,0.25)'; rr(ctx, x - w * 0.34, y - 10, w * 0.68, 22, 11); ctx.fill(); text(ctx, String(i + 1), x - w / 2 + 24, y - 38, { size: 26, color: '#9a93b5' }); ctx.restore(); } }
export function pancakes(ctx, x, y, s, { syrup = 1, t = 0, steam = 1 } = {}) {
  ctx.save(); ctx.translate(x, y); const ow = s * 0.04;
  ell(ctx, 0, 0, s * 1.3, s * 0.35); fillStroke(ctx, '#ffffff', ink, ow);
  for (let k = 0; k < 5; k++) { const yy = -s * 0.12 - k * s * 0.17; ell(ctx, 0, yy, s * 0.9, s * 0.24); fillStroke(ctx, k % 2 ? '#e6a95a' : '#f0b96a', ink, ow); }
  ctx.beginPath(); ctx.ellipse(0, -s * 0.8, s * 0.85, s * 0.22, 0, 0, Math.PI * 2); ctx.fillStyle = '#b5651d'; ctx.fill();
  for (let k = 0; k < 5; k++) { const dx = -s * 0.7 + k * s * 0.35, len = s * (0.3 + ((k * 37) % 5) / 6) * syrup; rr(ctx, dx - s * 0.06, -s * 0.8, s * 0.12, len, s * 0.06); ctx.fillStyle = '#b5651d'; ctx.fill(); }
  rr(ctx, -s * 0.2, -s * 1.05, s * 0.4, s * 0.22, s * 0.05); fillStroke(ctx, '#fff2a8', ink, ow);
  if (steam) for (let k = 0; k < 3; k++) { ctx.strokeStyle = `rgba(255,255,255,${0.55 * steam})`; ctx.lineWidth = s * 0.05; ctx.lineCap = 'round'; ctx.beginPath(); for (let j = 0; j < 10; j++) { const yy = -s * 1.15 - j * s * 0.08, xx = (k - 1) * s * 0.3 + Math.sin(j * 0.8 + t * 3 + k) * s * 0.07; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
  ctx.restore();
}
export function penguin(ctx, x, y, s, t = 0) { ctx.save(); ctx.translate(x, y); const ow = s * 0.06; ell(ctx, 0, 0, s * 0.6, s * 0.85); fillStroke(ctx, '#2a2540', ink, ow); ell(ctx, 0, s * 0.12, s * 0.42, s * 0.65); ctx.fillStyle = '#ffffff'; ctx.fill(); for (const d of [-1, 1]) { circle(ctx, d * s * 0.17, -s * 0.38, s * 0.12); ctx.fillStyle = '#fff'; ctx.fill(); circle(ctx, d * s * 0.17, -s * 0.38, s * 0.05); ctx.fillStyle = ink; ctx.fill(); ell(ctx, d * s * 0.62, s * 0.05, s * 0.12, s * 0.38, d * 0.4 + Math.sin(t * 6) * 0.1 * d); fillStroke(ctx, '#2a2540', ink, ow); ell(ctx, d * s * 0.22, s * 0.85, s * 0.2, s * 0.08); fillStroke(ctx, '#ffb21f', ink, ow); } poly(ctx, [[-s * 0.12, -s * 0.22], [s * 0.12, -s * 0.22], [0, -s * 0.05]]); fillStroke(ctx, '#ffb21f', ink, ow * 0.7); ctx.restore(); }
export function vending(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); const ow = s * 0.03; rr(ctx, -s * 0.6, -s * 1.8, s * 1.2, s * 1.8, s * 0.06); fillStroke(ctx, '#e2483c', ink, ow); rr(ctx, -s * 0.5, -s * 1.7, s * 0.7, s * 1.2, s * 0.04); fillStroke(ctx, '#bfe3f7', ink, ow); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { rr(ctx, -s * 0.45 + c * s * 0.22, -s * 1.62 + r * s * 0.28, s * 0.16, s * 0.2, s * 0.03); ctx.fillStyle = ['#ffd23f', '#3fbf6b', '#8f6fe0'][(r + c) % 3]; ctx.fill(); } rr(ctx, s * 0.27, -s * 1.5, s * 0.22, s * 0.5, s * 0.03); fillStroke(ctx, '#3a3f5c', ink, ow); rr(ctx, -s * 0.45, -s * 0.38, s * 0.6, s * 0.18, s * 0.03); fillStroke(ctx, '#1d1b3a', ink, ow); ctx.restore(); }
export function tvSet(ctx, x, y, s, { on = 1, t = 0 } = {}) { ctx.save(); ctx.translate(x, y); const ow = s * 0.03; rr(ctx, -s, -s * 1.25, s * 2, s * 1.15, s * 0.08); fillStroke(ctx, '#2a2540', ink, ow); rr(ctx, -s * 0.92, -s * 1.17, s * 1.84, s * 0.99, s * 0.05); ctx.fillStyle = on ? '#5bc0ff' : '#1d1b3a'; ctx.fill(); if (on) { ctx.fillStyle = '#7bd88f'; ctx.fillRect(-s * 0.92, -s * 0.5, s * 1.84, s * 0.32); ctx.fillStyle = '#ffd23f'; circle(ctx, s * 0.5, -s * 0.85, s * 0.15); ctx.fill(); } line(ctx, -s * 0.3, -s * 0.1, -s * 0.45, 0, ink, ow * 2); line(ctx, s * 0.3, -s * 0.1, s * 0.45, 0, ink, ow * 2); ctx.restore(); }
// 2D side-view car (Mr. Grant sits in it)
export function carSide(ctx, x, y, s, col = '#c99c3a') { ctx.save(); ctx.translate(x, y); const ow = s * 0.03; ctx.beginPath(); ctx.moveTo(-s * 1.5, -s * 0.15); ctx.lineTo(-s * 1.45, -s * 0.55); ctx.quadraticCurveTo(-s * 0.9, -s * 0.62, -s * 0.6, -s * 1.0); ctx.lineTo(s * 0.55, -s * 1.0); ctx.quadraticCurveTo(s * 0.85, -s * 0.62, s * 1.45, -s * 0.55); ctx.lineTo(s * 1.5, -s * 0.15); ctx.closePath(); fillStroke(ctx, col, ink, ow * 1.2); poly(ctx, [[-s * 0.5, -s * 0.92], [-0.02 * s, -s * 0.92], [-0.02 * s, -s * 0.6], [-s * 0.82, -s * 0.6]]); fillStroke(ctx, '#bfe3f7', ink, ow); poly(ctx, [[s * 0.06, -s * 0.92], [s * 0.5, -s * 0.92], [s * 0.78, -s * 0.6], [s * 0.06, -s * 0.6]]); fillStroke(ctx, '#bfe3f7', ink, ow); for (const d of [-1, 1]) { circle(ctx, d * s * 0.9, -s * 0.12, s * 0.3); fillStroke(ctx, '#2a2540', ink, ow); circle(ctx, d * s * 0.9, -s * 0.12, s * 0.12); fillStroke(ctx, '#c9c4d8', ink, ow * 0.7); } ctx.restore(); }
export function medal(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); poly(ctx, [[-s * 0.35, -s * 1.1], [-s * 0.05, -s * 1.1], [s * 0.1, -s * 0.3], [-s * 0.2, -s * 0.3]]); fillStroke(ctx, '#3f6fd8', ink, s * 0.08); poly(ctx, [[s * 0.35, -s * 1.1], [s * 0.05, -s * 1.1], [-s * 0.1, -s * 0.3], [s * 0.2, -s * 0.3]]); fillStroke(ctx, '#e2483c', ink, s * 0.08); circle(ctx, 0, 0, s * 0.45); fillStroke(ctx, '#ffcc33', ink, s * 0.08); star(ctx, 0, 0, s * 0.25, s * 0.11); ctx.fillStyle = '#fff2a8'; ctx.fill(); ctx.restore(); }
export function notepad(ctx, x, y, s, k = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); rr(ctx, -s * 0.5, -s * 0.7, s, s * 1.4, s * 0.06); fillStroke(ctx, '#fff6c2', ink, s * 0.05); ctx.fillStyle = 'rgba(42,27,99,0.4)'; for (let i = 0; i < Math.floor(6 * k); i++) ctx.fillRect(-s * 0.38, -s * 0.45 + i * s * 0.18, s * (0.5 + ((i * 3) % 4) * 0.08), s * 0.05); ctx.fillStyle = '#e2483c'; ctx.fillRect(-s * 0.5, -s * 0.7, s, s * 0.14); ctx.restore(); }
export function pencil(ctx, x, y, s, { rot = 0, broken = false } = {}) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const ow = s * 0.06; const L = broken ? s * 0.9 : s * 2; rr(ctx, -L / 2, -s * 0.13, L, s * 0.26, s * 0.04); fillStroke(ctx, '#ffd23f', ink, ow); rr(ctx, -L / 2 - s * 0.25, -s * 0.13, s * 0.28, s * 0.26, s * 0.08); fillStroke(ctx, '#ff7fa8', ink, ow); if (broken) { poly(ctx, [[L / 2, -s * 0.13], [L / 2 + s * 0.1, -s * 0.02], [L / 2, s * 0.05], [L / 2 + s * 0.08, s * 0.13], [L / 2 - s * 0.02, s * 0.13]]); fillStroke(ctx, '#f3d9a0', ink, ow); } else { poly(ctx, [[L / 2, -s * 0.13], [L / 2 + s * 0.38, 0], [L / 2, s * 0.13]]); fillStroke(ctx, '#f3d9a0', ink, ow); poly(ctx, [[L / 2 + s * 0.26, -s * 0.045], [L / 2 + s * 0.38, 0], [L / 2 + s * 0.26, s * 0.045]]); ctx.fillStyle = ink; ctx.fill(); } ctx.restore(); }
export function knee(ctx, x, y, s, k = 1) { ctx.save(); ctx.translate(x, y); const ow = s * 0.05; rr(ctx, -s * 0.18, -s * 1.2, s * 0.36, s * 1.0, s * 0.15); fillStroke(ctx, '#fbfaff', ink, ow); rr(ctx, -s * 0.16, s * 0.2, s * 0.32, s * 1.0, s * 0.14); fillStroke(ctx, '#fbfaff', ink, ow); ell(ctx, 0, 0, s * 0.3, s * 0.22); fillStroke(ctx, '#7fd3ff', ink, ow); ctx.globalAlpha = clamp(k); text(ctx, 'CARTILAGE', s * 0.95, 0, { size: s * 0.2, color: ink }); line(ctx, s * 0.32, 0, s * 0.45, 0, ink, ow); ctx.restore(); }
export function trophyRow(ctx, x, y, s, n) { /* drawn by props.trophy in shots */ }
