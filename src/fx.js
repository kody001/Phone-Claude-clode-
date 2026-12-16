// fx.js — reference-style overlays: chalk line diagrams that draw on, handwritten callouts,
// LED counters, gauges, manga speed lines, impact frames, particles (dust, debris, sparks, water).
'use strict';
const CHALK = '#f4f1ea';
// polyline length helpers
function plen(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; }
function pcut(pts, k) { // first k (0..1) of a polyline by length
  if (k >= 1) return pts; if (k <= 0) return [pts[0]];
  const L = plen(pts) * k; let acc = 0; const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc + d >= L) { const u = (L - acc) / (d || 1); out.push([lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]); return out; } acc += d; out.push(pts[i]); }
  return out;
}
// chalk stroke: soft glow + jittered main line + grainy breakup; prog 0..1 draws on
function chalk(x, pts, prog = 1, o = {}) {
  if (pts.length < 2 || prog <= 0) return;
  const P = pcut(pts, prog), lw = o.lw || 4, col = o.col || CHALK, seed = o.seed || 1;
  const R = rng(seed);
  const jit = P.map((p, i) => [p[0] + (R() - 0.5) * (o.jit != null ? o.jit : 1.2), p[1] + (R() - 0.5) * (o.jit != null ? o.jit : 1.2)]);
  const path = (Q) => { x.beginPath(); x.moveTo(Q[0][0], Q[0][1]); for (let i = 1; i < Q.length; i++) x.lineTo(Q[i][0], Q[i][1]); };
  x.save(); x.lineCap = 'round'; x.lineJoin = 'round';
  if (o.glow !== false) { path(jit); x.strokeStyle = rgba(col, 0.12 * (o.a || 1)); x.lineWidth = lw * 4; x.stroke(); }
  path(jit); x.strokeStyle = rgba(col, 0.9 * (o.a || 1)); x.lineWidth = lw; x.stroke();
  // grain: dashes of background-ish colour break the line up like chalk
  path(jit); x.setLineDash([1 + R() * 2, 2 + R() * 5, 1, 3 + R() * 4]); x.lineDashOffset = seed * 7; x.strokeStyle = rgba(o.bg || '#000000', 0.28); x.lineWidth = lw * 0.6; x.stroke(); x.setLineDash([]);
  // dust specks along the line
  if (o.dust !== false) { x.fillStyle = rgba(col, 0.35 * (o.a || 1)); for (let i = 0; i < P.length; i += 2) { const p = jit[i]; for (let k = 0; k < 2; k++) x.fillRect(p[0] + (R() - 0.5) * lw * 3, p[1] + (R() - 0.5) * lw * 3, 1.5, 1.5); } }
  // bright pen tip while drawing
  if (prog < 1 && o.tip !== false) { const q = P[P.length - 1]; x.globalCompositeOperation = 'screen'; x.fillStyle = rgrad(x, q[0], q[1], 0, lw * 5, [[0, rgba(col, 0.9)], [1, rgba(col, 0)]]); x.fillRect(q[0] - lw * 5, q[1] - lw * 5, lw * 10, lw * 10); }
  x.restore();
}
// multiple strokes drawn on in sequence over prog
function chalkSet(x, strokes, prog, o = {}) {
  const lens = strokes.map(plen), tot = lens.reduce((a, b) => a + b, 0) || 1; let acc = 0;
  strokes.forEach((s, i) => { const a = acc / tot, b = (acc + lens[i]) / tot; acc += lens[i]; chalk(x, s, clamp((prog - a) / Math.max(0.0001, b - a)), Object.assign({}, o, { seed: (o.seed || 1) + i * 13 })); });
}
// shape generators (return arrays of strokes, centred on cx,cy)
const SHAPE = {
  circle: (cx, cy, r, n = 48) => { const P = []; for (let i = 0; i <= n; i++) { const a = -PI / 2 + i / n * TAU; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return [P]; },
  rect: (x0, y0, w, h) => [[[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h], [x0, y0]]],
  arrow: (x0, y0, x1, y1, hd = 26) => { const a = Math.atan2(y1 - y0, x1 - x0); return [[[x0, y0], [x1, y1]], [[x1 - Math.cos(a - 0.45) * hd, y1 - Math.sin(a - 0.45) * hd], [x1, y1], [x1 - Math.cos(a + 0.45) * hd, y1 - Math.sin(a + 0.45) * hd]]]; },
  curveArrow: (x0, y0, x1, y1, bend = 0.3, hd = 24) => { const mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend; const P = []; for (let i = 0; i <= 24; i++) { const t = i / 24; P.push([(1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * mx + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * my + t * t * y1]); } const a = Math.atan2(y1 - P[22][1], x1 - P[22][0]); return [P, [[x1 - Math.cos(a - 0.45) * hd, y1 - Math.sin(a - 0.45) * hd], [x1, y1], [x1 - Math.cos(a + 0.45) * hd, y1 - Math.sin(a + 0.45) * hd]]]; },
  // standing figure outline (reference: chalk body next to the mascot). h = height px
  figure: (cx, by, h, o = {}) => { const k = h / 8, hw = (o.wide || 1); const head = SHAPE.circle(cx, by - 7.2 * k, 0.75 * k, 28)[0];
    const body = [[cx - 0.35 * k, by - 6.4 * k], [cx - 1.25 * k * hw, by - 6.0 * k], [cx - 1.45 * k * hw, by - 4.2 * k], [cx - 1.5 * k * hw, by - 3.4 * k], [cx - 1.15 * k, by - 3.4 * k], [cx - 1.05 * k * hw, by - 5.2 * k], [cx - 0.95 * k, by - 3.6 * k], [cx - 0.85 * k * (o.legs || 1), by - 2.0 * k], [cx - 0.75 * k * (o.legs || 1), by], [cx - 0.12 * k, by], [cx, by - 3.0 * k], [cx + 0.12 * k, by], [cx + 0.75 * k * (o.legs || 1), by], [cx + 0.85 * k * (o.legs || 1), by - 2.0 * k], [cx + 0.95 * k, by - 3.6 * k], [cx + 1.05 * k * hw, by - 5.2 * k], [cx + 1.15 * k, by - 3.4 * k], [cx + 1.5 * k * hw, by - 3.4 * k], [cx + 1.45 * k * hw, by - 4.2 * k], [cx + 1.25 * k * hw, by - 6.0 * k], [cx + 0.35 * k, by - 6.4 * k]];
    return [head, body]; },
  bone: (x0, y0, x1, y1, w = 14) => { const a = Math.atan2(y1 - y0, x1 - x0), n = [Math.sin(a) * w * 0.5, -Math.cos(a) * w * 0.5]; return [[[x0 + n[0], y0 + n[1]], [x1 + n[0], y1 + n[1]]], [[x0 - n[0], y0 - n[1]], [x1 - n[0], y1 - n[1]]], SHAPE.circle(x0 + n[0] * 1.3, y0 + n[1] * 1.3, w * 0.55, 14)[0], SHAPE.circle(x0 - n[0] * 1.3, y0 - n[1] * 1.3, w * 0.55, 14)[0], SHAPE.circle(x1 + n[0] * 1.3, y1 + n[1] * 1.3, w * 0.55, 14)[0], SHAPE.circle(x1 - n[0] * 1.3, y1 - n[1] * 1.3, w * 0.55, 14)[0]]; },
  // bull silhouette (side view) scaled to width w
  bull: (cx, by, w) => { const k = w / 10; const B = [[-4.6, -3.3], [-4.0, -4.4], [-2.6, -4.6], [0.6, -4.9], [2.8, -5.6], [3.6, -6.4], [4.2, -6.6], [4.7, -6.1], [5.0, -5.4], [4.7, -4.7], [4.2, -4.4], [3.9, -3.7], [3.0, -3.1], [2.9, -1.5], [2.9, 0], [2.4, 0], [2.3, -1.8], [1.6, -2.3], [-1.9, -2.3], [-2.5, -1.4], [-2.3, 0], [-2.8, 0], [-3.2, -1.6], [-3.7, -2.4], [-4.6, -3.3]];
    const horn = [[3.7, -6.4], [3.3, -7.1], [3.0, -7.5]], tail = [[-4.5, -3.6], [-5.0, -2.6], [-4.9, -1.6]];
    return [B, horn, tail].map(S => S.map(p => [cx + p[0] * k, by + p[1] * k])); },
  // grand piano (top-ish side view)
  piano: (cx, by, w) => { const k = w / 10; const B = [[-5, -4], [-5, -6.2], [1.5, -6.2], [3.5, -5.6], [5, -4.4], [5, -4], [-5, -4]]; const legs = [[[-4.4, -4], [-4.4, 0]], [[0, -4], [0, 0]], [[4.2, -4], [4.2, 0]]]; const keys = [[-5, -4.6], [-1, -4.6]]; const lid = [[-4.8, -6.2], [2.5, -9.5], [3.2, -6.0]];
    return [B, keys, lid, ...legs].map(S => S.map(p => [cx + p[0] * k, by + p[1] * k])); },
  calf: (cx, by, w) => { const k = w / 10; const B = [[-4, -3.6], [-3.5, -4.5], [-1, -4.8], [2.2, -5.2], [3.2, -6.4], [4.4, -6.3], [4.8, -5.5], [4.2, -4.6], [3.0, -3.8], [2.8, 0], [2.2, 0], [2.0, -2.6], [-2.2, -2.6], [-2.2, 0], [-2.8, 0], [-3.2, -2.8], [-4, -3.6]];
    return [B.map(p => [cx + p[0] * k, by + p[1] * k])]; },
  zig: (x0, y0, x1, y1, n = 6, amp = 14) => { const P = []; for (let i = 0; i <= n; i++) { const t = i / n; P.push([lerp(x0, x1, t) + (i % 2 ? amp : -amp) * (i > 0 && i < n ? 1 : 0), lerp(y0, y1, t)]); } return [P]; },
};
// handwritten text that writes on left→right
function chalkText(x, s, X, Y, prog = 1, o = {}) {
  if (prog <= 0) return;
  x.save(); const size = o.size || 64; x.font = `${size}px ${o.font || FONTS.script}`; x.textAlign = o.align || 'center'; x.textBaseline = 'middle';
  if (o.rot) { x.translate(X, Y); x.rotate(o.rot); X = 0; Y = 0; }
  const w = x.measureText(s).width, left = o.align === 'left' ? X : (o.align === 'right' ? X - w : X - w / 2);
  x.beginPath(); x.rect(left - 20, Y - size, (w + 40) * clamp(prog), size * 2); x.clip();
  x.shadowColor = rgba(o.col || CHALK, 0.5); x.shadowBlur = o.glow != null ? o.glow : 12;
  x.fillStyle = o.col || CHALK; x.globalAlpha = o.a != null ? o.a : 1; x.fillText(s, X, Y);
  x.shadowBlur = 0;
  if (o.under) { const u = clamp(prog * 1.2 - 0.2); chalk(x, [[left, Y + size * 0.55], [left + w * u, Y + size * 0.6]], 1, { lw: Math.max(2, size * 0.06), seed: 5, tip: false }); }
  x.restore();
}
// pop-in callout (the reference's big handwritten numbers): scale overshoot, slight rotation
function callout(x, s, X, Y, t, o = {}) {
  if (t <= 0) return; const k = E.back(clamp(t / (o.dur || 0.35))); const fade = o.out != null ? clamp((o.out - t) / 0.25) : 1;
  x.save(); x.translate(X, Y); x.rotate(o.rot != null ? o.rot : -0.04); x.scale(k, k); x.globalAlpha = fade;
  txt(x, s, 0, 0, { size: o.size || 110, font: o.font || FONTS.script, col: o.col || CHALK, stroke: o.stroke != null ? o.stroke : 10, strokeCol: o.strokeCol || 'rgba(10,8,20,0.55)' });
  if (o.sub) txt(x, o.sub, 0, (o.size || 110) * 0.7, { size: (o.size || 110) * 0.38, font: o.subFont || FONTS.hand, col: o.subCol || CHALK, stroke: 6, strokeCol: 'rgba(10,8,20,0.55)' });
  x.restore();
}
// digital LED counter (reference: "RUN 24:00:00")
function ledCounter(x, X, Y, label, value, o = {}) {
  const size = o.size || 90, col = o.col || '#ff4a3a';
  x.save(); x.font = `${size}px ${FONTS.mono}`; x.textAlign = 'left'; x.textBaseline = 'middle';
  const lw = label ? x.measureText(label + ' ').width : 0, vw = x.measureText(String(value)).width;
  const w = lw + vw + size * 0.6, h = size * 1.3, x0 = X - w / 2;
  if (o.panel !== false) { rrect(x, x0, Y - h / 2, w, h, 12); x.fillStyle = 'rgba(8,6,12,0.82)'; x.fill(); x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,0.12)'; x.stroke(); }
  x.fillStyle = rgba(col, 0.13); x.fillText(label ? label + ' ' + '8'.repeat(String(value).length) : '8'.repeat(String(value).length), x0 + size * 0.3, Y + 2);
  x.shadowColor = col; x.shadowBlur = 22; x.fillStyle = lt(col, 0.25);
  x.fillText((label ? label + ' ' : '') + value, x0 + size * 0.3, Y + 2);
  x.restore();
}
// analog needle gauge (freight scale / pressure)
function gauge(x, X, Y, r, v, o = {}) { // v 0..1
  x.save(); x.translate(X, Y);
  circle(x, 0, 0, r * 1.08); x.fillStyle = o.rim || '#b8902a'; x.fill(); x.lineWidth = r * 0.03; x.strokeStyle = '#2a1e0a'; x.stroke();
  circle(x, 0, 0, r); x.fillStyle = vgrad(x, -r, r, [[0, '#fbf6e8'], [1, '#e6dcc4']]); x.fill();
  const a0 = PI * 0.75, a1 = PI * 2.25;
  for (let i = 0; i <= 50; i++) { const a = lerp(a0, a1, i / 50), L = i % 5 ? 0.08 : 0.16; x.beginPath(); x.moveTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); x.lineTo(Math.cos(a) * r * (0.9 - L), Math.sin(a) * r * (0.9 - L)); x.lineWidth = i % 5 ? r * 0.008 : r * 0.018; x.strokeStyle = '#2a2420'; x.stroke(); }
  (o.labels || ['0', '200', '400', '600', '800', '1000']).forEach((s, i, A) => { const a = lerp(a0, a1, i / (A.length - 1)); txt(x, s, Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6, { size: r * 0.12, font: FONTS.bold, col: '#2a2420' }); });
  if (o.red) { x.beginPath(); x.arc(0, 0, r * 0.88, lerp(a0, a1, o.red), a1); x.lineWidth = r * 0.06; x.strokeStyle = '#c83a2a'; x.stroke(); }
  txt(x, o.unit || 'LB', 0, r * 0.4, { size: r * 0.14, font: FONTS.bold, col: '#6a5a40' });
  const a = lerp(a0, a1, clamp(v, 0, 1.04));
  x.save(); x.rotate(a); x.beginPath(); x.moveTo(-r * 0.12, -r * 0.03); x.lineTo(r * 0.85, 0); x.lineTo(-r * 0.12, r * 0.03); x.closePath(); x.fillStyle = '#c8281a'; x.fill(); x.restore();
  circle(x, 0, 0, r * 0.07); x.fillStyle = '#2a2420'; x.fill();
  x.fillStyle = 'rgba(255,255,255,0.18)'; x.beginPath(); x.ellipse(-r * 0.3, -r * 0.45, r * 0.5, r * 0.22, -0.5, 0, TAU); x.fill();
  x.restore();
}
// manga speed lines (radial) around a centre, k = intensity
function speedLines(x, cx, cy, k, t, o = {}) {
  if (k <= 0) return; const R = rng(Math.floor(t * 24) + (o.seed || 0));
  x.save(); x.fillStyle = o.col || 'rgba(255,255,255,0.85)';
  for (let i = 0; i < (o.n || 90); i++) { const a = R() * TAU, r0 = (o.r0 || 380) + R() * 260, len = 300 + R() * 900, w = (1 + R() * 5) * k;
    x.beginPath(); x.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); x.lineTo(cx + Math.cos(a + w * 0.002) * (r0 + len), cy + Math.sin(a + w * 0.002) * (r0 + len)); x.lineTo(cx + Math.cos(a - w * 0.002) * (r0 + len), cy + Math.sin(a - w * 0.002) * (r0 + len)); x.closePath(); x.globalAlpha = 0.25 + R() * 0.6 * k; x.fill(); }
  x.restore();
}
// horizontal motion lines (falling / sliding)
function motionLines(x, k, t, o = {}) { if (k <= 0) return; const R = rng(Math.floor(t * 30) + 3); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.strokeStyle = o.col || 'rgba(255,255,255,0.5)'; for (let i = 0; i < 40; i++) { const px = R() * W, py = R() * H, l = 80 + R() * 400; x.globalAlpha = 0.2 + R() * 0.5 * k; x.lineWidth = 1 + R() * 3; x.beginPath(); if (o.vertical) { x.moveTo(px, py); x.lineTo(px, py + l); } else { x.moveTo(px, py); x.lineTo(px + l, py); } x.stroke(); } x.restore(); }
// impact frame: inverted high-contrast flash (reference hit frames)
function impactFrame(x, k, o = {}) {
  if (k <= 0) return; x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalCompositeOperation = 'difference'; x.fillStyle = rgba('#ffffff', k); x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'source-over';
  if (o.lines !== false) speedLines(x, o.cx || W / 2, o.cy || H / 2, k, o.t || 0, { col: k > 0.5 ? 'rgba(0,0,0,0.9)' : 'rgba(255,255,255,0.8)', n: 70, r0: 300 });
  x.restore();
}
// deterministic particle bursts. type: dust | debris | sparks | splash | chips
function burst(x, X, Y, t, o = {}) {
  if (t < 0) return; const R = rng(o.seed || 1), n = o.n || 40, life = o.life || 1.6, type = o.type || 'dust';
  x.save();
  for (let i = 0; i < n; i++) {
    const a = (o.a0 != null ? lerp(o.a0, o.a1, R()) : R() * TAU), sp = (o.speed || 400) * (0.3 + R() * 0.9), lf = life * (0.5 + R() * 0.6), tt = t / lf; if (tt > 1) { R(); R(); continue; }
    const g = o.g != null ? o.g : (type === 'dust' ? -40 : 900);
    const px = X + Math.cos(a) * sp * t * (type === 'dust' ? (1 - tt * 0.6) : 1), py = Y + Math.sin(a) * sp * t * (type === 'dust' ? (1 - tt * 0.6) : 1) + 0.5 * g * t * t;
    if (type === 'dust') { const r = (o.size || 40) * (0.5 + R()) * (0.4 + tt * 1.6); x.globalAlpha = (1 - tt) * (o.alpha || 0.35); x.fillStyle = o.col || '#c8b8a0'; blob(x, px, py, r, r * 0.8, i + (o.seed || 0) * 100, 0.25, 9); x.fill(); }
    else if (type === 'sparks') { x.globalAlpha = 1 - tt; x.strokeStyle = o.col || '#ffd070'; x.lineWidth = 2 + R() * 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px - Math.cos(a) * 30 * (1 - tt), py - Math.sin(a) * 30 * (1 - tt) - g * t * 0.03); x.stroke(); x.globalCompositeOperation = 'screen'; x.fillStyle = rgba(o.col || '#ffd070', 0.6 * (1 - tt)); x.beginPath(); x.arc(px, py, 4, 0, TAU); x.fill(); x.globalCompositeOperation = 'source-over'; }
    else if (type === 'splash') { x.globalAlpha = (1 - tt) * 0.85; x.fillStyle = o.col || '#d8e4f0'; const r = (o.size || 8) * (0.5 + R()); x.beginPath(); x.ellipse(px, py, r, r * 1.4, a, 0, TAU); x.fill(); }
    else { const s = (o.size || 14) * (0.4 + R()), rot = R() * TAU + t * (R() - 0.5) * 12; x.globalAlpha = 1 - tt * tt; x.save(); x.translate(px, py); x.rotate(rot); x.fillStyle = o.col || '#8a6440'; x.fillRect(-s, -s * 0.35, s * 2, s * 0.7); x.strokeStyle = 'rgba(20,10,10,0.7)'; x.lineWidth = 1.5; x.strokeRect(-s, -s * 0.35, s * 2, s * 0.7); x.restore(); }
  }
  x.restore();
}
// ground crack lines radiating (screen space) — drawn on by prog
function crackBurst(x, X, Y, prog, o = {}) {
  const R = rng(o.seed || 3); const strokes = [];
  for (let k = 0; k < (o.n || 9); k++) { let a = R() * TAU, px = X, py = Y; const P = [[px, py]]; const len = (o.len || 260) * (0.5 + R()); for (let s = 0; s < 7; s++) { a += (R() - 0.5) * 0.9; px += Math.cos(a) * len / 7; py += Math.sin(a) * len / 7 * (o.flat || 0.45); P.push([px, py]); } strokes.push(P); }
  x.save(); x.lineCap = 'round'; x.lineJoin = 'round';
  strokes.forEach((P, i) => { const Q = pcut(P, clamp(prog * 1.3 - i * 0.03)); if (Q.length < 2) return; x.beginPath(); x.moveTo(Q[0][0], Q[0][1]); Q.forEach(p => x.lineTo(p[0], p[1])); x.strokeStyle = o.col || '#120c0a'; x.lineWidth = (o.lw || 5); x.stroke(); x.strokeStyle = rgba(o.hi || '#c8b8a8', 0.35); x.lineWidth = 1.5; x.translate(0, 2); x.stroke(); x.translate(0, -2); });
  x.restore();
}
// chalk graph (bars) e.g. 12 / 14 / 17 inches
function chalkBars(x, X, Y, vals, labels, prog, o = {}) {
  const bw = o.bw || 90, gap = o.gap || 50, hk = o.hk || 14;
  chalk(x, [[X - 30, Y], [X + vals.length * (bw + gap) + 10, Y]], clamp(prog * 3), { lw: 4, seed: 2 });
  vals.forEach((v, i) => { const p = clamp(prog * (vals.length + 1) - i - 1); if (p <= 0) return; const x0 = X + i * (bw + gap), h = v * hk * E.out3(p);
    chalkSet(x, [[[x0, Y], [x0, Y - h], [x0 + bw, Y - h], [x0 + bw, Y]]], 1, { lw: 4, seed: 10 + i, tip: false });
    chalkText(x, labels[i], x0 + bw / 2, Y - h - 40, p, { size: o.size || 52 }); });
}
// circular wipe / iris
function iris(x, X, Y, r) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.beginPath(); x.rect(0, 0, W, H); x.arc(X, Y, Math.max(0, r), 0, TAU, true); x.fillStyle = '#000'; x.fill('evenodd'); x.restore(); }
// dark blackboard-ish background used for diagram shots
function boardBG(x, S, o = {}) {
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
  x.fillStyle = rgrad(x, W / 2, H * 0.45, 100, W * 0.75, [[0, o.c0 || '#2e2a40'], [1, o.c1 || '#0e0c18']]); x.fillRect(0, 0, W, H);
  const tex = cached('board' + (o.seed || 1), 960, 540, (cx) => { brushTexture(cx, 0, 0, 960, 540, o.seed || 1, { n: 1500, size: 30, a: 0.06, cols: ['#ffffff', '#8a7aa8'] }); });
  x.globalAlpha = 0.7; x.drawImage(tex, 0, 0, W, H); x.restore();
}
