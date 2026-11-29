// Scene kit: shared helpers used by all scene files.
(function () {
'use strict';
const E = window.E, C = E.C, I = E.icon;
const K = (window.K = {});
K.T = E.T; K.TE = E.TE;
// mascot: the narrator, talks with the voiceover by default
K.M = (ctx, t, x, y, s, o = {}) => E.mascot(ctx, x, y, s, Object.assign({ talk: true }, o), t);
K.P = (ctx, t, t0, x, y, fn, o) => E.pop(ctx, x, y, t, t0, fn, o);
// handwritten annotation (marker style)
K.H = (ctx, s, x, y, o = {}) => E.txt(ctx, s, x, y, Object.assign({ f: 'marker', sz: 60, c: C.red }, o));
K.HR = (ctx, t, t0, s, x, y, o = {}) => { if (t < t0) return; E.txt(ctx, s, x, y, Object.assign({ f: 'marker', sz: 60, c: C.red, reveal: E.p(t, t0, o.d || 0.5, 'lin') }, o)); };
K.headShake = (t, t0, d = 0.9) => (t > t0 && t < t0 + d ? Math.sin((t - t0) * 22) * 8 * (1 - (t - t0) / d) : 0);
K.walk = (t, t0, x0, x1, d) => { const k = E.clamp((t - t0) / d, 0, 1); return { x: E.lerp(x0, x1, k), walking: t > t0 && k < 1 }; };
K.sticky = (ctx, x, y, s, text, o = {}) => { ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s); E.rect(ctx, -130, -100, 260, 200, { fill: o.fill || '#fde68a', w: 4, seed: (text.length * 13) | 0 }); ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-60, -112, 120, 26); const L = E.wrap(ctx, text, 'hand', o.sz || 44, 220); L.forEach((l, i) => E.txt(ctx, l, 0, (i - (L.length - 1) / 2) * (o.sz || 44) * 1.1 + 6, { sz: o.sz || 44 })); ctx.restore(); };
K.fall = (t, t0, i = 0) => { if (t < t0) return { dy: 0, rot: 0 }; const q = t - t0 - i * 0.08; if (q < 0) return { dy: 0, rot: 0 }; return { dy: 900 * q * q, rot: q * (i % 2 ? 1.3 : -1.1) }; };
K.fmt = (v, d = 0) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
// hand-drawn bar chart: items [{label, v, vl, t0, c}]
K.bars = (ctx, t, x, y, w, h, items, o = {}) => {
  const n = items.length; const bw = o.bw || Math.min(220, w / (n * 1.7)); const gap = (w - bw * n) / (n + 1);
  const out = [];
  items.forEach((it, i) => {
    const bx = x + gap + i * (bw + gap); const k = E.p(t, it.t0, it.d || 0.8, 'out'); const bh = (it.v / o.max) * h * k;
    if (t >= it.t0 - 0.01) {
      E.bar(ctx, bx, y + h, bw, bh, { fill: it.c || C.nv, seed: 19 + i });
      if (k > 0.05 && it.vl) E.txt(ctx, it.vl, bx + bw / 2, y + h - bh - (o.vgap || 40), { f: 'marker', sz: o.vsz || 56, c: it.vc || E.INK });
      if (it.label) { const L = Array.isArray(it.label) ? it.label : [it.label]; L.forEach((l, j) => E.txt(ctx, l, bx + bw / 2, y + h + 40 + j * 38, { sz: o.lsz || 36 })); }
    }
    out.push({ x: bx + bw / 2, top: y + h - bh, bw });
  });
  E.line(ctx, [[x, y + h], [x + w, y + h]], { w: 6 });
  return out;
};
// illustrative NVDA price path (key levels from the script's figures)
K.NVDA = [[0, 181], [0.08, 186], [0.16, 196], [0.24, 205], [0.31, 214], [0.37, 227], [0.42, 236], [0.45, 239], [0.5, 231], [0.56, 219], [0.62, 207], [0.68, 199], [0.74, 192], [0.8, 187], [0.83, 186], [0.845, 161], [0.86, 168], [0.88, 158], [0.9, 147], [0.92, 136], [0.94, 124], [0.96, 114], [0.975, 150], [0.99, 147], [1.0, 149.3]];
K.stockChart = (ctx, t, x, y, w, h, prog, o = {}) => {
  const R = E.chartFrame(ctx, x, y, w, h, { title: o.title || 'Nvidia (NVDA) share price', sub: o.sub || 'Illustrative path • key levels from figures cited', ymax: 250, ymin: 100, grid: 3, yfmt: v => '$' + Math.round(v), xlabels: ['Sep', 'Oct', 'Nov'] });
  const s = E.series(ctx, R, K.NVDA, { ymin: 100, ymax: 250, prog, c: o.c || '#16a34a', w: 6 });
  return { R, s, at: (x01) => { let v = K.NVDA[0][1]; for (let i = 1; i < K.NVDA.length; i++) if (K.NVDA[i][0] >= x01) { const a = K.NVDA[i - 1], b = K.NVDA[i]; v = E.lerp(a[1], b[1], (x01 - a[0]) / (b[0] - a[0] || 1)); break; } return E.ptAt(R, x01, v, { ymin: 100, ymax: 250 }); } };
};
// stamp-like big number
K.big = (ctx, t, t0, s, x, y, o = {}) => E.pop(ctx, x, y, t, t0, c => E.txt(c, s, 0, 0, Object.assign({ f: 'marker', sz: 150, c: C.red, stroke: '#fff', sw: 14 }, o)), { d: 0.4 });
K.label = (ctx, s, x, y, o = {}) => E.tag(ctx, s, x, y, o);
// money flying away / disappearing
K.moneyFly = (ctx, t, t0, x, y, n = 8, o = {}) => { for (let i = 0; i < n; i++) { const q = t - t0 - i * 0.07; if (q < 0) { I.bill(ctx, x + (i % 3 - 1) * 60, y - i * 8, 0.8); continue; } const dx = (E.rand(i, 4) - 0.5) * 900 * q, dy = -500 * q + 300 * q * q; ctx.save(); ctx.globalAlpha = E.clamp(1 - q / 1.4, 0, 1); I.bill(ctx, x + dx, y + dy, 0.8, { rot: q * 4 * (i % 2 ? 1 : -1) }); ctx.restore(); } };
K.confetti = (ctx, t, t0, x, y, o = {}) => { if (t < t0) return; const q = t - t0; const cols = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7']; for (let i = 0; i < 26; i++) { const a = E.rand(i, 9) * Math.PI * 2, v = 300 + E.rand(i, 3) * 500; const px = x + Math.cos(a) * v * q, py = y + Math.sin(a) * v * q * 0.6 + 600 * q * q; ctx.save(); ctx.globalAlpha = E.clamp(1.6 - q, 0, 1); ctx.translate(px, py); ctx.rotate(q * 6 + i); ctx.fillStyle = cols[i % 5]; ctx.fillRect(-8, -4, 16, 8); ctx.restore(); } };
K.sparkle = (ctx, t, x, y, s = 1) => { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + t * 2; const r = 50 * s; E.line(ctx, [[x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6], [x + Math.cos(a) * r, y + Math.sin(a) * r]], { w: 5, c: C.gold }); } };
K.dateTag = (ctx, s, x, y, o = {}) => { E.rect(ctx, x - (o.w || 120), y - 34, (o.w || 120) * 2, 68, { fill: o.fill || '#fff7d6', w: 4, seed: 9 }); E.txt(ctx, s, x, y + 2, { f: 'kalam', sz: o.sz || 40, c: o.c || E.INK }); };
K.vsTitle = (ctx, s, x, y, o = {}) => E.txt(ctx, s, x, y, Object.assign({ f: 'kalam', sz: 64, c: E.INK }, o));
})();
