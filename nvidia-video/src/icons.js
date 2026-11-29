// Hand-drawn, intentionally imperfect icon library. Each icon is centred on (x,y), base size ~100px * s.
(function () {
'use strict';
const E = window.E, C = E.C, INK = E.INK;
const I = (E.icon = {});
const T = (ctx, x, y, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); fn(ctx); ctx.restore(); };

I.bill = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => {
  c.rotate(o.rot || -0.12);
  E.rect(c, -70, -36, 140, 72, { fill: C.money, w: 5, seed: 31 });
  E.rect(c, -58, -26, 116, 52, { w: 2.5, c: C.moneyDark, seed: 32 });
  E.circ(c, 0, 0, 20, { fill: '#a8dba8', w: 3, c: C.moneyDark, seed: 33 });
  E.txt(c, '$', 0, 2, { f: 'kalam', sz: 30, c: C.moneyDark });
});
I.cash = (ctx, x, y, s = 1) => T(ctx, x, y, s, c => { for (let i = 0; i < 4; i++) { c.save(); c.translate(i * 4, -i * 12); I.bill(c, 0, 0, 1, { rot: -0.1 + i * 0.03 }); c.restore(); } });
I.bag = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => {
  E.shape(c, [[-22, -52], [22, -52], [14, -34], [52, 6], [50, 48], [0, 58], [-50, 48], [-52, 6], [-14, -34]], { fill: o.fill || '#5f8f3e', w: 5, round: true, seed: 34 });
  E.line(c, [[-22, -36], [22, -36]], { w: 5 });
  E.txt(c, o.label || '$', 0, 14, { f: 'kalam', sz: o.label ? 30 : 56, c: o.lc || C.gold });
});
I.coin = (ctx, x, y, s = 1) => T(ctx, x, y, s, c => { E.circ(c, 0, 0, 34, { fill: C.gold, w: 5, seed: 35 }); E.txt(c, '$', 0, 3, { f: 'kalam', sz: 40, c: '#8a6a00' }); });
I.chip = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => {
  const col = o.fill || C.nv;
  for (let i = -2; i <= 2; i++) { E.line(c, [[i * 18, -62], [i * 18, -48]], { w: 5 }); E.line(c, [[i * 18, 48], [i * 18, 62]], { w: 5 }); E.line(c, [[-62, i * 18], [-48, i * 18]], { w: 5 }); E.line(c, [[48, i * 18], [62, i * 18]], { w: 5 }); }
  E.rect(c, -50, -50, 100, 100, { fill: col, w: 5, seed: 36 });
  E.rect(c, -30, -30, 60, 60, { fill: o.inner || '#2b2b2b', w: 4, seed: 37 });
  if (o.label) E.txt(c, o.label, 0, 2, { f: 'kalam', sz: o.lsz || 26, c: o.lc || '#e8ffd0' });
  if (o.star) E.txt(c, '★', 0, 4, { f: 'sans', sz: 40, c: C.chinaYel });
});
I.rack = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => {
  E.rect(c, -55, -110, 110, 220, { fill: '#2d3436', w: 5, seed: 38 });
  for (let i = 0; i < 6; i++) { E.rect(c, -42, -96 + i * 34, 84, 24, { fill: '#3d4648', w: 3, seed: 39 + i }); c.fillStyle = (i + (o.ph || 0)) % 2 ? C.nv : '#7fe0ff'; c.beginPath(); c.arc(28, -84 + i * 34, 4, 0, 7); c.fill(); }
  if (o.label) E.txt(c, o.label, 0, 140, { f: 'hand', sz: 34 });
});
I.building = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => {
  E.rect(c, -50, -120, 100, 240, { fill: o.fill || '#4b5563', w: 5, seed: 41 });
  for (let r = 0; r < 6; r++) for (let k = 0; k < 2; k++) E.rect(c, -32 + k * 40, -100 + r * 36, 24, 22, { fill: '#cfe8ff', w: 3, seed: 42 + r * 2 + k });
  if (o.label) E.txt(c, o.label, 0, 152, { f: 'hand', sz: o.lsz || 34 });
});
I.dc = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => {
  E.rect(c, -110, -60, 220, 120, { fill: o.fill || '#d1d5db', w: 5, seed: 43 });
  E.shape(c, [[-120, -60], [0, -100], [120, -60]], { fill: '#9ca3af', w: 5, seed: 44 });
  for (let k = 0; k < 4; k++) { E.rect(c, -92 + k * 48, -36, 34, 76, { fill: '#2d3436', w: 3, seed: 45 + k }); for (let j = 0; j < 4; j++) { c.fillStyle = (j + k) % 2 ? C.nv : '#7fe0ff'; c.fillRect(-84 + k * 48, -26 + j * 17, 6, 5); } }
  if (o.label) E.txt(c, o.label, 0, 92, { f: 'hand', sz: o.lsz || 34 });
});
I.gov = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => {
  E.shape(c, [[-110, -50], [0, -110], [110, -50]], { fill: o.roof || '#e5e7eb', w: 5, seed: 46 });
  E.rect(c, -110, -50, 220, 16, { fill: '#e5e7eb', w: 5, seed: 47 });
  for (let k = 0; k < 4; k++) E.rect(c, -92 + k * 52, -32, 28, 100, { fill: '#f3f4f6', w: 4, seed: 48 + k });
  E.rect(c, -125, 68, 250, 20, { fill: '#d1d5db', w: 5, seed: 52 });
  if (o.eyes) { for (const sx of [-1, 1]) { E.circ(c, sx * 26, 20, 20, { fill: '#fff', w: 4 }); c.fillStyle = INK; c.beginPath(); c.arc(sx * 26 + (o.look || 0) * 6, 24, 8, 0, 7); c.fill(); } }
  if (o.label) E.txt(c, o.label, 0, 120, { f: 'hand', sz: o.lsz || 36 });
});
I.capitol = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => {
  E.rect(c, -150, 10, 300, 70, { fill: '#f3f4f6', w: 5, seed: 53 });
  for (let k = 0; k < 7; k++) E.line(c, [[-130 + k * 43, 22], [-130 + k * 43, 70]], { w: 4 });
  E.rect(c, -70, -30, 140, 40, { fill: '#f3f4f6', w: 5, seed: 54 });
  E.shape(c, [[-62, -30], [-56, -80], [-30, -110], [0, -118], [30, -110], [56, -80], [62, -30]], { fill: '#f9fafb', w: 5, round: true, seed: 55 });
  E.line(c, [[0, -118], [0, -150]], { w: 5 }); E.circ(c, 0, -152, 7, { fill: '#f9fafb', w: 4 });
  if (o.label) E.txt(c, o.label, 0, 115, { f: 'hand', sz: o.lsz || 36 });
});
I.whitehouse = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => {
  E.rect(c, -160, -30, 320, 110, { fill: '#fbfbfb', w: 5, seed: 56 });
  E.shape(c, [[-60, -30], [0, -80], [60, -30]], { fill: '#fbfbfb', w: 5, seed: 57 });
  for (let k = 0; k < 4; k++) E.line(c, [[-45 + k * 30, -25], [-45 + k * 30, 78]], { w: 4 });
  for (const sx of [-1, 1]) for (let k = 0; k < 2; k++) E.rect(c, sx * 95 - 15 + (k ? sx * 40 : 0), 0, 26, 36, { fill: '#cfe8ff', w: 3 });
  E.line(c, [[0, -80], [0, -125]], { w: 4 }); E.rect(c, 0, -125, 40, 24, { fill: '#c0392b', w: 3 });
  if (o.label) E.txt(c, o.label, 0, 118, { f: 'hand', sz: o.lsz || 36 });
});
I.house = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => {
  E.rect(c, -60, -20, 120, 90, { fill: o.fill || '#f4d19b', w: 5, seed: 58 });
  E.shape(c, [[-78, -16], [0, -80], [78, -16]], { fill: '#b4533a', w: 5, seed: 59 });
  E.rect(c, -14, 22, 28, 48, { fill: '#7a4a22', w: 4 }); E.rect(c, -48, 0, 24, 22, { fill: '#cfe8ff', w: 3 }); E.rect(c, 24, 0, 24, 22, { fill: '#cfe8ff', w: 3 });
});
I.factory = (ctx, x, y, s = 1, o = {}, t = 0) => T(ctx, x, y, s, c => {
  E.shape(c, [[-120, 70], [-120, -10], [-70, -40], [-70, -10], [-20, -40], [-20, -10], [30, -40], [30, -10], [120, -10], [120, 70]], { fill: '#a0522d', w: 5, seed: 60 });
  E.rect(c, 60, -100, 30, 90, { fill: '#6b7280', w: 5 });
  for (let k = 0; k < 3; k++) { const ph = (t * 0.6 + k / 3) % 1; c.globalAlpha = 1 - ph; E.circ(c, 75 + ph * 30, -110 - ph * 90, 14 + ph * 20, { fill: '#9ca3af', w: 3 }); c.globalAlpha = 1; }
  for (let k = 0; k < 4; k++) E.rect(c, -100 + k * 45, 10, 26, 22, { fill: '#fde68a', w: 3 });
  if (o.label) E.txt(c, o.label, 0, 108, { f: 'hand', sz: o.lsz || 34 });
});
I.flagUS = (ctx, x, y, s = 1) => T(ctx, x, y, s, c => {
  E.line(c, [[-80, -70], [-80, 110]], { w: 6, c: '#6b4226' });
  c.save(); c.beginPath(); c.rect(-78, -70, 160, 100); c.clip();
  for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#fff' : '#c0392b'; c.fillRect(-78, -70 + i * 14.3, 160, 14.3); }
  c.fillStyle = '#2c3e8f'; c.fillRect(-78, -70, 70, 50); c.fillStyle = '#fff'; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(-68 + j * 16, -60 + i * 15, 2.6, 0, 7); c.fill(); }
  c.restore(); E.rect(c, -78, -70, 160, 100, { w: 5, seed: 61 });
});
I.flagCN = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => {
  E.line(c, [[-80, -70], [-80, 110]], { w: 6, c: '#6b4226' });
  E.rect(c, -78, -70, 160, 100, { fill: C.chinaRed, w: 5, seed: 62 });
  c.fillStyle = C.chinaYel; star(c, -48, -42, 16); star(c, -20, -56, 5); star(c, -12, -44, 5); star(c, -12, -30, 5); star(c, -20, -18, 5);
  if (o.face) { for (const sx of [-1, 1]) { E.circ(c, 18 + sx * 22, -16, 12, { fill: '#fff', w: 3 }); c.fillStyle = INK; c.beginPath(); c.arc(18 + sx * 22 + (o.look || 0) * 4, -14, 5, 0, 7); c.fill(); } E.arc(c, 18, 14, 16, Math.PI * (o.sad ? 1.2 : 0.2), Math.PI * (o.sad ? 1.8 : 0.8), { w: 4, c: INK }); }
});
function star(c, x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5; const rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); }
I.star = (ctx, x, y, s = 1, col = C.gold) => T(ctx, x, y, s, c => { c.fillStyle = col; star(c, 0, 0, 40); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); });
I.globe = (ctx, x, y, s = 1) => T(ctx, x, y, s, c => {
  E.circ(c, 0, 0, 80, { fill: '#7cc8ff', w: 5, seed: 63 });
  E.shape(c, [[-50, -40], [-10, -60], [10, -30], [-20, 0], [-40, -10]], { fill: '#6dbb63', w: 3.5, round: true, seed: 64 });
  E.shape(c, [[20, 10], [55, -10], [60, 30], [30, 55], [15, 35]], { fill: '#6dbb63', w: 3.5, round: true, seed: 65 });
  E.shape(c, [[-60, 20], [-30, 25], [-35, 55], [-55, 45]], { fill: '#6dbb63', w: 3.5, round: true, seed: 66 });
});
I.doc = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => {
  c.rotate(o.rot || 0);
  E.shape(c, [[-60, -80], [40, -80], [60, -60], [60, 80], [-60, 80]], { fill: o.fill || '#fffdf5', w: 5, seed: 67 + (o.seed || 0) });
  if (o.title) E.txt(c, o.title, 0, -50, { f: 'kalam', sz: o.tsz || 24, c: o.tc || C.red });
  for (let i = 0; i < 5; i++) E.line(c, [[-42, -18 + i * 20], [-42 + 84 * (0.6 + 0.4 * E.rand(i, 5 + (o.seed || 0))), -18 + i * 20]], { w: 3, c: '#555', amp: 2.5, seed: 70 + i });
  if (o.money) E.txt(c, '$$$', 10, 66, { f: 'kalam', sz: 26, c: C.moneyDark });
});
I.calendar = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => {
  E.rect(c, -80, -80, 160, 170, { fill: '#fff', w: 5, seed: 73 });
  E.rect(c, -80, -80, 160, 48, { fill: o.color || C.red, w: 5, seed: 74 });
  for (const sx of [-1, 1]) E.line(c, [[sx * 40, -96], [sx * 40, -66]], { w: 7 });
  E.txt(c, o.month || '', 0, -54, { f: 'kalam', sz: 30, c: '#fff' });
  E.txt(c, o.day || '', 0, 30, { f: 'kalam', sz: o.dsz || 70, c: INK });
});
I.phone = (ctx, x, y, s = 1, o = {}, draw) => T(ctx, x, y, s, c => {
  E.rect(c, -110, -200, 220, 400, { fill: '#1f2937', w: 6, seed: 75 });
  c.fillStyle = o.screen || '#f8fafc'; c.fillRect(-94, -176, 188, 352);
  E.line(c, [[-20, -188], [20, -188]], { w: 4, c: '#6b7280' });
  if (draw) { c.save(); c.beginPath(); c.rect(-94, -176, 188, 352); c.clip(); draw(c); c.restore(); }
});
I.clock = (ctx, x, y, s = 1, o = {}, t = 0) => T(ctx, x, y, s, c => {
  E.circ(c, 0, 0, 60, { fill: '#fff', w: 5, seed: 76 }); const a = (o.spin ? t * 4 : 0) - Math.PI / 2; const b = (o.spin ? t * 0.4 : 1) - Math.PI / 2;
  E.line(c, [[0, 0], [Math.cos(a) * 44, Math.sin(a) * 44]], { w: 5, amp: 0 }); E.line(c, [[0, 0], [Math.cos(b) * 28, Math.sin(b) * 28]], { w: 6, amp: 0 });
});
I.box = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => {
  E.shape(c, [[-60, -30], [60, -30], [60, 50], [-60, 50]], { fill: '#d4a373', w: 5, seed: 77 });
  E.shape(c, [[-60, -30], [-40, -55], [80, -55], [60, -30]], { fill: '#e9c08f', w: 5, seed: 78 });
  E.shape(c, [[60, -30], [80, -55], [80, 25], [60, 50]], { fill: '#b98552', w: 5, seed: 79 });
  E.line(c, [[-10, -30], [-10, 50]], { w: 6, c: '#a87a45' });
  if (o.label) E.txt(c, o.label, -2, 14, { f: 'kalam', sz: o.lsz || 26, c: o.lc || INK });
});
I.truck = (ctx, x, y, s = 1, o = {}, t = 0) => T(ctx, x, y, s, c => {
  E.rect(c, -150, -90, 200, 130, { fill: o.fill || '#7b4a2a', w: 5, seed: 80 });
  E.shape(c, [[50, -50], [110, -50], [145, 0], [145, 40], [50, 40]], { fill: o.fill || '#7b4a2a', w: 5, seed: 81 });
  E.rect(c, 64, -38, 42, 34, { fill: '#cfe8ff', w: 4 });
  for (const wx of [-100, 95]) { E.circ(c, wx, 45, 24, { fill: '#2d2d2d', w: 5, seed: 82 }); c.save(); c.translate(wx, 45); c.rotate(t * 8); E.line(c, [[-10, 0], [10, 0]], { w: 4, c: '#999' }); c.restore(); }
  if (o.label) E.txt(c, o.label, -50, -25, { f: 'kalam', sz: o.lsz || 44, c: o.lc || C.gold });
});
I.door = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => {
  E.rect(c, -70, -150, 140, 300, { fill: '#fff8e1', w: 5, seed: 83 });
  const open = o.open || 0;
  if (open > 0) { c.fillStyle = 'rgba(255,230,120,0.6)'; c.beginPath(); c.moveTo(-70, -150); c.lineTo(70, -150); c.lineTo(70 + 120 * open, 200); c.lineTo(-70 - 120 * open, 200); c.closePath(); c.fill(); }
  E.shape(c, [[-70, -150], [-70 + 140 * (1 - open * 0.75), -150 + 18 * open], [-70 + 140 * (1 - open * 0.75), 150 - 18 * open], [-70, 150]], { fill: '#8b5a2b', w: 5, seed: 84 });
  E.circ(c, -70 + 140 * (1 - open * 0.75) - 22, 0, 7, { fill: C.gold, w: 3 });
});
I.scale = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => {
  const tilt = o.tilt || 0; E.line(c, [[0, -100], [0, 100]], { w: 7 }); E.line(c, [[-60, 100], [60, 100]], { w: 8 });
  c.save(); c.translate(0, -90); c.rotate(tilt); E.line(c, [[-120, 0], [120, 0]], { w: 7 });
  for (const sx of [-1, 1]) { const py = 70 - sx * 0; c.save(); c.translate(sx * 120, 0); c.rotate(-tilt); E.line(c, [[0, 0], [-40, 70]], { w: 3 }); E.line(c, [[0, 0], [40, 70]], { w: 3 }); E.arc(c, 0, 70, 46, 0, Math.PI, { w: 5, ry: 22 }); if (o.labels) E.txt(c, o.labels[sx < 0 ? 0 : 1], 0, 120, { f: 'kalam', sz: 30, c: o.lc ? o.lc[sx < 0 ? 0 : 1] : INK }); c.restore(); }
  c.restore();
});
I.gavel = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => { c.rotate(o.rot === undefined ? -0.6 : o.rot); E.rect(c, -10, -20, 20, 140, { fill: '#8b5a2b', w: 5 }); E.rect(c, -55, -60, 110, 46, { fill: '#6b4226', w: 5, seed: 85 }); });
I.mag = (ctx, x, y, s = 1) => T(ctx, x, y, s, c => { E.line(c, [[38, 38], [88, 88]], { w: 16, c: '#6b4226' }); E.circ(c, 0, 0, 52, { fill: 'rgba(190,230,255,0.55)', w: 8, seed: 86 }); E.arc(c, -10, -10, 30, Math.PI * 1.1, Math.PI * 1.5, { w: 5, c: '#fff' }); });
I.shield = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => {
  E.shape(c, [[0, -80], [70, -55], [62, 20], [0, 85], [-62, 20], [-70, -55]], { fill: o.fill || '#3b82f6', w: 6, round: true, seed: 87 });
  if (o.check) E.check(c, 0, 0, 30, { c: '#fff', w: 11 }); if (o.q) E.txt(c, '?', 0, 6, { f: 'kalam', sz: 90, c: '#fff' }); if (o.label) E.txt(c, o.label, 0, 125, { f: 'hand', sz: 32 });
});
I.heart = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => {
  const col = o.fill || '#ef4444'; const br = o.broken || 0;
  const half = (side) => { c.save(); c.translate(side * br * 26, br * 10); c.rotate(side * br * 0.25); c.beginPath(); c.moveTo(0, -30); if (side < 0) { c.bezierCurveTo(-10, -60, -70, -60, -70, -15); c.bezierCurveTo(-70, 20, -20, 45, 0, 70); } else { c.bezierCurveTo(10, -60, 70, -60, 70, -15); c.bezierCurveTo(70, 20, 20, 45, 0, 70); }
    if (br > 0) { c.lineTo(side * 8, 40); c.lineTo(side * -10, 15); c.lineTo(side * 10, -8); } c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.restore(); };
  if (br > 0) { half(-1); half(1); } else { c.beginPath(); c.moveTo(0, -30); c.bezierCurveTo(-10, -60, -70, -60, -70, -15); c.bezierCurveTo(-70, 20, -20, 45, 0, 70); c.bezierCurveTo(20, 45, 70, 20, 70, -15); c.bezierCurveTo(70, -60, 10, -60, 0, -30); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); }
});
I.zig = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => {
  // big zigzag trend arrow, up (green) or down (red)
  const up = o.down ? -1 : 1; const col = o.c || (o.down ? C.red : C.green); const prog = o.prog === undefined ? 1 : o.prog;
  const pts = [[-160, 80 * up], [-80, 10 * up], [-40, 40 * up], [60, -60 * up], [100, -30 * up], [170, -110 * up]];
  E.arrow(c, pts[0], pts[1], { c: col, w: 14, prog: 1, head: 0.01 });
  const P = []; const n = pts.length - 1; const cut = prog * n;
  for (let i = 0; i <= n; i++) { if (i <= cut) P.push(pts[i]); else { const a = pts[i - 1], b = pts[i], f = cut - (i - 1); P.push([E.lerp(a[0], b[0], f), E.lerp(a[1], b[1], f)]); break; } }
  c.save(); c.fillStyle = '#fff'; c.fillRect(-170, -150, 0, 0); c.restore();
  E.line(c, P, { w: 16, c: col, sharp: true, amp: 0.6 });
  if (prog >= 0.99) { const e = pts[n], f = pts[n - 1]; const a = Math.atan2(e[1] - f[1], e[0] - f[0]); E.line(c, [[e[0] - Math.cos(a - 0.5) * 50, e[1] - Math.sin(a - 0.5) * 50], e, [e[0] - Math.cos(a + 0.5) * 50, e[1] - Math.sin(a + 0.5) * 50]], { w: 16, c: col, sharp: true, amp: 0.3 }); }
});
I.fire = (ctx, x, y, s = 1, o = {}, t = 0) => T(ctx, x, y, s, c => {
  const f = Math.sin(t * 14) * 6;
  E.shape(c, [[-60, 60], [-70, 0], [-40, -50 + f], [-20, -10], [0, -90 - f], [25, -20], [45, -60 + f], [70, 0], [60, 60]], { fill: '#f97316', w: 5, round: true, seed: 88 });
  E.shape(c, [[-30, 60], [-35, 15], [-10, -20 - f], [10, 10], [30, -15 + f], [35, 60]], { fill: '#fde047', w: 0, round: true, seed: 89 });
});
I.puff = (ctx, x, y, s = 1, k = 1) => T(ctx, x, y, s, c => { c.globalAlpha *= 1 - k; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; E.circ(c, Math.cos(a) * 60 * k, Math.sin(a) * 40 * k, 30 * (0.5 + k), { fill: '#e5e7eb', w: 4, seed: 90 + i }); } });
I.mic = (ctx, x, y, s = 1) => T(ctx, x, y, s, c => { E.line(c, [[0, 30], [0, 120]], { w: 7 }); E.line(c, [[-40, 120], [40, 120]], { w: 7 }); E.rect(c, -26, -70, 52, 100, { fill: '#4b5563', w: 5, seed: 91 }); for (let i = 0; i < 4; i++) E.line(c, [[-20, -50 + i * 18], [20, -50 + i * 18]], { w: 3, c: '#9ca3af' }); });
I.headphones = (ctx, x, y, s = 1) => T(ctx, x, y, s, c => { E.arc(c, 0, 0, 62, Math.PI * 1.05, Math.PI * 1.95, { w: 10 }); for (const sx of [-1, 1]) E.rect(c, sx * 62 - 14, -14, 28, 44, { fill: '#ef4444', w: 5 }); });
I.chair = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => { E.rect(c, -50, -110, 100, 100, { fill: o.fill || '#b91c1c', w: 5, seed: 92 }); E.rect(c, -60, -14, 120, 26, { fill: o.fill || '#b91c1c', w: 5, seed: 93 }); E.line(c, [[-50, 12], [-50, 80]], { w: 6 }); E.line(c, [[50, 12], [50, 80]], { w: 6 }); if (o.label) E.txt(c, o.label, 0, -60, { f: 'kalam', sz: 28, c: '#fff' }); });
I.crown = (ctx, x, y, s = 1) => T(ctx, x, y, s, c => { E.shape(c, [[-50, 30], [-55, -25], [-25, 5], [0, -40], [25, 5], [55, -25], [50, 30]], { fill: C.gold, w: 5, seed: 94 }); });
I.broom = (ctx, x, y, s = 1) => T(ctx, x, y, s, c => { c.rotate(0.35); E.line(c, [[0, -140], [0, 40]], { w: 8, c: '#8b5a2b' }); E.shape(c, [[-20, 40], [20, 40], [45, 110], [-45, 110]], { fill: '#f2c94c', w: 5, seed: 95 }); for (let i = -3; i <= 3; i++) E.line(c, [[i * 6, 50], [i * 13, 108]], { w: 2.5, c: '#b8860b' }); });
I.bucket = (ctx, x, y, s = 1) => T(ctx, x, y, s, c => { E.shape(c, [[-45, -40], [45, -40], [35, 45], [-35, 45]], { fill: '#60a5fa', w: 5, seed: 96 }); E.arc(c, 0, -40, 45, Math.PI, Math.PI * 2, { w: 4, ry: 40 }); E.ell(c, 0, -40, 45, 10, { fill: '#bfdbfe', w: 4 }); });
I.boulder = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => { E.circ(c, 0, 0, 110, { fill: '#9ca3af', w: 6, seed: 97, amp: 0.09 }); E.line(c, [[-40, -30], [-10, -10]], { w: 4, c: '#6b7280' }); E.line(c, [[20, 30], [50, 40]], { w: 4, c: '#6b7280' }); if (o.label) E.txt(c, o.label, 0, 0, { f: 'kalam', sz: o.lsz || 34, c: INK }); });
I.rocket = (ctx, x, y, s = 1, o = {}, t = 0) => T(ctx, x, y, s, c => {
  c.rotate(o.rot || 0); E.fire && I.fire(c, 0, 115, 0.55, {}, t);
  E.shape(c, [[0, -120], [35, -60], [35, 70], [-35, 70], [-35, -60]], { fill: '#f3f4f6', w: 5, round: true, seed: 98 });
  E.shape(c, [[-35, 20], [-65, 80], [-35, 70]], { fill: C.red, w: 5 }); E.shape(c, [[35, 20], [65, 80], [35, 70]], { fill: C.red, w: 5 });
  E.circ(c, 0, -30, 18, { fill: '#7cc8ff', w: 5 });
});
I.brain = (ctx, x, y, s = 1) => T(ctx, x, y, s, c => {
  E.shape(c, [[-80, 20], [-90, -20], [-60, -60], [-20, -75], [20, -78], [60, -60], [88, -20], [80, 25], [50, 50], [0, 55], [-50, 50]], { fill: '#f9a8d4', w: 5, round: true, seed: 99 });
  E.line(c, [[0, -75], [5, 50]], { w: 4 }); for (const [a, b] of [[[-60, -30], [-30, -10]], [[-50, 20], [-20, 10]], [[30, -40], [60, -20]], [[25, 20], [60, 15]]]) E.line(c, [a, b], { w: 3.5 });
  for (const [px, py] of [[-40, -40], [40, -10], [-25, 30], [45, 35]]) { c.fillStyle = C.nv; c.beginPath(); c.arc(px, py, 6, 0, 7); c.fill(); }
});
I.ticket = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => { c.rotate(o.rot || 0.1); E.shape(c, [[-90, -40], [90, -40], [90, -12], [78, 0], [90, 12], [90, 40], [-90, 40], [-90, 12], [-78, 0], [-90, -12]], { fill: '#fde68a', w: 5, seed: 100 }); E.txt(c, o.label || 'TICKET', 0, 2, { f: 'kalam', sz: 30, c: '#b45309' }); });
I.clipboard = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => {
  E.rect(c, -90, -120, 180, 240, { fill: '#c08552', w: 5, seed: 101 }); E.rect(c, -74, -96, 148, 204, { fill: '#fff', w: 4, seed: 102 }); E.rect(c, -32, -132, 64, 26, { fill: '#9ca3af', w: 4 });
  if (o.title) E.txt(c, o.title, 0, -70, { f: 'kalam', sz: o.tsz || 28, c: C.red });
  const n = o.sigs === undefined ? 0 : o.sigs; for (let i = 0; i < 6; i++) { E.line(c, [[-58, -30 + i * 24], [58, -30 + i * 24]], { w: 2, c: '#d1d5db', amp: 0 }); if (i < n) E.line(c, [[-54, -36 + i * 24], [-30, -44 + i * 24], [-10, -30 + i * 24], [14, -42 + i * 24], [40, -34 + i * 24]], { w: 3, c: '#1d4ed8', amp: 2, seed: 103 + i }); }
});
I.gauge = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => {
  E.arc(c, 0, 0, 100, Math.PI, Math.PI * 2, { w: 6 }); E.line(c, [[-100, 0], [100, 0]], { w: 6 });
  const segs = [['#22c55e', 1, 1.33], ['#facc15', 1.33, 1.66], ['#ef4444', 1.66, 2]]; for (const [col, a, b] of segs) { c.beginPath(); c.arc(0, 0, 86, Math.PI * a, Math.PI * b); c.lineWidth = 22; c.strokeStyle = col; c.stroke(); }
  const v = o.v === undefined ? 0.5 : o.v; const a = Math.PI * (1 + v); E.line(c, [[0, 0], [Math.cos(a) * 80, Math.sin(a) * 80]], { w: 7, amp: 0 }); E.circ(c, 0, 0, 10, { fill: INK, w: 0 });
  if (o.label) E.txt(c, o.label, 0, 40, { f: 'kalam', sz: 30 });
});
I.lock = (ctx, x, y, s = 1) => T(ctx, x, y, s, c => { E.arc(c, 0, -30, 34, Math.PI, Math.PI * 2, { w: 10 }); E.line(c, [[-34, -30], [-34, -5]], { w: 10 }); E.line(c, [[34, -30], [34, -5]], { w: 10 }); E.rect(c, -55, -10, 110, 80, { fill: C.gold, w: 5 }); E.circ(c, 0, 25, 10, { fill: INK, w: 0 }); });
I.fence = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => { for (let i = 0; i < 6; i++) E.shape(c, [[-150 + i * 60, 90], [-150 + i * 60, -60], [-130 + i * 60, -80], [-110 + i * 60, -60], [-110 + i * 60, 90]], { fill: '#e7d3b0', w: 5, seed: 104 + i }); E.rect(c, -165, -30, 330, 22, { fill: '#cdb48c', w: 5 }); E.rect(c, -165, 40, 330, 22, { fill: '#cdb48c', w: 5 }); if (o.label) E.stamp(c, o.label, 0, 10, 99, 0, { sz: 50 }); });
I.sign = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => { E.line(c, [[0, 0], [0, 160]], { w: 8, c: '#6b4226' }); E.rect(c, -(o.w || 150), -60, (o.w || 150) * 2, 90, { fill: o.fill || '#fef3c7', w: 5, seed: 110 }); E.txt(c, o.label || '', 0, -14, { f: 'kalam', sz: o.lsz || 40, c: o.lc || INK }); });
I.warning = (ctx, x, y, s = 1) => T(ctx, x, y, s, c => { E.shape(c, [[0, -95], [95, 75], [-95, 75]], { fill: '#facc15', w: 7, seed: 111 }); E.txt(c, '!', 0, 18, { f: 'kalam', sz: 110 }); });
I.saleTag = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => { c.rotate(o.rot || -0.2); E.shape(c, [[-90, -50], [60, -50], [100, 0], [60, 50], [-90, 50]], { fill: o.fill || '#fde047', w: 5, seed: 112 }); E.circ(c, 62, 0, 9, { fill: '#fff', w: 4 }); E.txt(c, o.label || 'SALE', -20, 4, { f: 'kalam', sz: o.lsz || 40, c: o.lc || C.red }); });
I.trophy = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => { if (o.upside) c.rotate(Math.PI); E.shape(c, [[-50, -70], [50, -70], [40, 0], [0, 25], [-40, 0]], { fill: C.gold, w: 5, round: true }); E.line(c, [[0, 25], [0, 60]], { w: 10 }); E.rect(c, -40, 60, 80, 24, { fill: '#8b5a2b', w: 5 }); E.arc(c, -55, -40, 22, Math.PI * 0.5, Math.PI * 1.5, { w: 6 }); E.arc(c, 55, -40, 22, -Math.PI * 0.5, Math.PI * 0.5, { w: 6 }); });
I.bubbleSoap = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => { E.circ(c, 0, 0, 90, { fill: 'rgba(150,220,230,0.55)', w: 5, seed: 113 }); E.arc(c, -30, -30, 50, Math.PI * 1.1, Math.PI * 1.45, { w: 6, c: '#fff' }); if (o.label) E.txt(c, o.label, 0, 6, { f: 'kalam', sz: o.lsz || 50, c: '#0e7490' }); });
I.qmark = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => E.txt(c, '?', 0, 0, { f: 'kalam', sz: 140, c: o.c || C.red }));
I.excl = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => E.txt(c, '!', 0, 0, { f: 'kalam', sz: 140, c: o.c || C.red }));
I.bulb = (ctx, x, y, s = 1) => T(ctx, x, y, s, c => { E.circ(c, 0, -20, 55, { fill: '#fde047', w: 5 }); E.rect(c, -24, 30, 48, 36, { fill: '#9ca3af', w: 5 }); for (let i = 0; i < 6; i++) { const a = -Math.PI * 0.9 + i * Math.PI * 0.16; E.line(c, [[Math.cos(a) * 75, -20 + Math.sin(a) * 75], [Math.cos(a) * 100, -20 + Math.sin(a) * 100]], { w: 5, c: '#f59e0b' }); } });
I.briefcase = (ctx, x, y, s = 1) => T(ctx, x, y, s, c => { E.rect(c, -26, -62, 52, 24, { w: 7 }); E.rect(c, -70, -45, 140, 95, { fill: '#7c4a1e', w: 5, seed: 114 }); E.line(c, [[-70, -5], [70, -5]], { w: 4 }); E.rect(c, -10, -14, 20, 18, { fill: C.gold, w: 3 }); });
I.scissors = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => { const a = o.open === undefined ? 0.4 : o.open; for (const sg of [-1, 1]) { c.save(); c.rotate(sg * a); E.line(c, [[0, 0], [130, 0]], { w: 9, c: '#9ca3af' }); E.circ(c, -40, 0, 22, { w: 8, c: C.red }); c.restore(); } });
I.rulebook = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => { E.rect(c, -90, -120, 180, 240, { fill: o.fill || '#1e3a8a', w: 5, seed: 115 }); E.rect(c, -70, -95, 140, 50, { fill: '#fff', w: 4 }); E.txt(c, o.label || 'RULES', 0, -68, { f: 'kalam', sz: 34, c: '#1e3a8a' }); if (o.ver) E.txt(c, o.ver, 0, 40, { f: 'kalam', sz: 46, c: C.gold }); });
I.bull = (ctx, x, y, s = 1, o = {}, t = 0) => T(ctx, x, y, s, c => {
  E.ell(c, 0, 0, 130, 70, { fill: '#8b5a2b', w: 6, seed: 116 });
  for (const lx of [-90, -50, 50, 90]) E.line(c, [[lx, 50], [lx + Math.sin(t * 8 + lx) * 6, 130]], { w: 10 });
  E.circ(c, 140, -40, 55, { fill: '#8b5a2b', w: 6, seed: 117 });
  E.line(c, [[115, -85], [95, -130], [70, -125]], { w: 9, c: '#f5f5dc' }); E.line(c, [[165, -85], [185, -130], [210, -125]], { w: 9, c: '#f5f5dc' });
  E.ell(c, 160, -15, 30, 20, { fill: '#e9a7a7', w: 5 }); for (const sx of [-1, 1]) { c.fillStyle = INK; c.beginPath(); c.arc(130 + sx * 18, -55, 6, 0, 7); c.fill(); }
  E.line(c, [[-130, -10], [-165, -40]], { w: 6 });
});
I.atlas = null;
I.crowd = (ctx, x, y, s, names, t, o = {}) => { names.forEach((n, i) => E.cast(ctx, n, x + i * (o.gap || 120) * s, y + (i % 2) * 10 * s, s, Object.assign({ seed: (E.CAST[n].seed || 1) + i * 3 }, o.extra || {}), t)); };
I.stage = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => { const op = o.open === undefined ? 1 : o.open; E.rect(c, -400, 120, 800, 60, { fill: '#7a4a22', w: 5 }); for (const sg of [-1, 1]) E.shape(c, [[sg * 420, -260], [sg * (420 - 330 * (1 - op) - 40), -260], [sg * (420 - 330 * (1 - op) - 90), 120], [sg * 420, 120]], { fill: '#b91c1c', w: 5, round: false, seed: 120 + sg }); E.rect(c, -440, -290, 880, 40, { fill: '#991b1b', w: 5 }); });
I.spot = (ctx, x, y, w, h) => { ctx.save(); const g = ctx.createRadialGradient(x, y + h * 0.2, 10, x, y + h * 0.2, w); g.addColorStop(0, 'rgba(255,245,180,0.75)'); g.addColorStop(1, 'rgba(255,245,180,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 40, y - h); ctx.lineTo(x + 40, y - h); ctx.lineTo(x + w, y + h * 0.4); ctx.lineTo(x - w, y + h * 0.4); ctx.closePath(); ctx.fill(); ctx.restore(); };
I.pie = (ctx, x, y, r, frac, o = {}) => {
  E.circ(ctx, x, y, r, { fill: o.bg || '#e5e7eb', w: 5, seed: 121 });
  if (frac > 0.001) { ctx.save(); ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r - 3, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac); ctx.closePath(); ctx.fillStyle = o.fill || C.nv; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
};
I.netline = (ctx, a, b, o = {}) => { ctx.save(); ctx.setLineDash(o.dash || [14, 12]); ctx.lineDashOffset = -(o.t || 0) * 60; ctx.lineWidth = o.w || 5; ctx.strokeStyle = o.c || '#64748b'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.restore(); };
I.table = (ctx, x, y, w = 700) => { E.ell(ctx, x, y, w / 2, 60, { fill: '#9ca3af', w: 6, seed: 122 }); E.line(ctx, [[x, y + 60], [x, y + 160]], { w: 10 }); E.line(ctx, [[x - 80, y + 160], [x + 80, y + 160]], { w: 9 }); };
I.podium = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => { E.shape(c, [[-80, -90], [80, -90], [60, 110], [-60, 110]], { fill: o.fill || '#8b5a2b', w: 6, seed: 123 }); E.rect(c, -95, -110, 190, 26, { fill: '#6b4226', w: 5 }); if (o.label) E.txt(c, o.label, 0, 0, { f: 'kalam', sz: o.lsz || 30, c: '#fff' }); I.mic(c, 0, -170, 0.55); });
I.server = I.rack;
I.cloud = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => { E.shape(c, [[-90, 30], [-100, -5], [-70, -35], [-30, -40], [-5, -70], [40, -65], [65, -35], [100, -25], [110, 10], [90, 35]], { fill: o.fill || '#e0f2fe', w: 5, round: true, seed: 124 }); if (o.label) E.txt(c, o.label, 0, 0, { f: 'kalam', sz: o.lsz || 30, c: o.lc || INK }); });
I.robot = (ctx, x, y, s = 1, o = {}, t = 0) => T(ctx, x, y, s, c => {
  E.line(c, [[0, -95], [0, -120]], { w: 5 }); E.circ(c, 0, -125, 9, { fill: C.red, w: 4 });
  E.rect(c, -55, -95, 110, 80, { fill: '#9ca3af', w: 5, seed: 125 }); for (const sx of [-1, 1]) { E.circ(c, sx * 24, -58, 16, { fill: '#fff', w: 4 }); E.circ(c, sx * 24, -58, 8, { fill: C.red, w: 0 }); }
  E.rect(c, -45, -10, 90, 100, { fill: '#9ca3af', w: 5, seed: 126 }); E.rect(c, -25, 10, 50, 40, { fill: '#e5e7eb', w: 3 });
  E.line(c, [[-45, 10], [-80, 50 + Math.sin(t * 5) * 8]], { w: 6 }); E.line(c, [[45, 10], [80, 50 - Math.sin(t * 5) * 8]], { w: 6 });
  E.line(c, [[-20, 90], [-22, 135]], { w: 6 }); E.line(c, [[20, 90], [22, 135]], { w: 6 });
  if (o.label) E.txt(c, o.label, 0, 175, { f: 'hand', sz: 32 });
});
I.puppetBar = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => { E.rect(c, -140, -12, 280, 24, { fill: '#8b5a2b', w: 5 }); I.hand(c, 0, -70, 0.8, { rot: Math.PI, fill: o.hand || '#f6c9a3' }); if (o.label) E.txt(c, o.label, 0, -150, { f: 'kalam', sz: 40, c: o.lc || INK }); });
I.hand = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => { c.rotate(o.rot || 0); E.shape(c, [[-30, -40], [30, -40], [40, 30], [0, 50], [-40, 30]], { fill: o.fill || '#f6c9a3', w: 5, round: true }); for (let i = 0; i < 4; i++) E.line(c, [[-24 + i * 16, 40], [-26 + i * 17, 80]], { w: 12, c: INK }); });
I.road = (ctx, x, y, s = 1) => T(ctx, x, y, s, c => { E.shape(c, [[-60, 300], [60, 300], [20, 40], [260, -200], [180, -230], [0, -20], [-180, -230], [-260, -200], [-20, 40]], { fill: '#d6d3d1', w: 6, seed: 127 }); E.line(c, [[0, 280], [0, 80]], { w: 5, c: '#fff' }); });
I.seat = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => { E.rect(c, -30, -40, 60, 50, { fill: o.fill || '#dc2626', w: 4 }); E.rect(c, -34, 10, 68, 16, { fill: o.fill || '#dc2626', w: 4 }); });
I.post = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => { E.rect(c, -150, -150, 300, 300, { fill: o.fill || '#fff', w: 4, seed: 128 }); if (o.draw) o.draw(c); });
I.dollarSign = (ctx, x, y, s = 1, o = {}) => T(ctx, x, y, s, c => E.txt(c, '$', 0, 0, { f: 'kalam', sz: 160, c: o.c || C.green, stroke: INK, sw: 6 }));
})();
