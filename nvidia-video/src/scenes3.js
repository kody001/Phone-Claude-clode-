// Scenes for script lines 46-70 (the business -> valuation -> the real risk -> ending)
(function () {
'use strict';
const E = window.E, C = E.C, I = E.icon, K = window.K;
const { T, TE, M, P, H, HR } = K;
const S = E.shot;
const stat = (ctx, t, t0, x, y, label, value, col) => { if (t < t0) return; E.pop(ctx, x, y, t, t0, c => { E.rect(c, -260, -90, 520, 180, { fill: '#fff', w: 5, seed: (label.length * 3) | 0 }); E.txt(c, label, 0, -42, { f: 'kalam', sz: 40 }); E.txt(c, value, 0, 34, { f: 'marker', sz: 80, c: col || C.green }); }); };

// ---------- L46: not advice; let's look ----------
S(T(46), (ctx, t) => {
  const t0 = T(46), ll = T(46, "but let's look"), ws = T(46, 'worst stretch');
  if (t < ll) {
    M(ctx, t, 960, 960, 0.95, { exp: 'serious', pose: 'stop' });
    P(ctx, t, t0 + 0.3, 960, 150, c => { E.rect(c, -360, -60, 720, 120, { fill: '#fff', w: 5, seed: 4 }); E.txt(c, 'NOT a buy recommendation', 0, 4, { f: 'kalam', sz: 52, c: C.red }); });
    return;
  }
  P(ctx, t, ll, 700, 500, c => E.doc(c, -420, -330, 840, 640, { source: 'Nvidia quarterly results', srcColor: C.nv, title: 'Quarter ended October 25', lines: [{ text: 'Revenue', bold: true }, { text: 'Data center', bold: true }, { text: 'Gross margin', bold: true }, { text: 'Outlook', bold: true }], bsz: 34 }, t));
  if (t > ws) { P(ctx, t, ws, 1350, 230, c => { I.cloud(c, 0, 0, 1.2, { fill: '#9ca3af' }); for (let i = 0; i < 3; i++) E.line(c, [[-40 + i * 40, 50], [-50 + i * 40, 100]], { w: 4, c: '#60a5fa' }); }); HR(ctx, t, ws, 'during the worst stretch', 1350, 400, { sz: 50 }); }
  M(ctx, t, 1640, 940, 0.74, { exp: 'n', pose: 'idle', item: 'mag' });
}, { zoom: [1.0, 1.04] });

// ---------- L47: the numbers ----------
S(T(47), (ctx, t) => {
  const t0 = T(47), rv = T(47, '$115.8'), up = T(47, '103%'), dc = T(47, 'data center'), dcv = T(47, '$107.6');
  P(ctx, t, t0, 330, 130, c => K.dateTag(c, 'Quarter ended Oct 25', 0, 0, { w: 220, sz: 38 }));
  stat(ctx, t, rv - 0.2, 420, 360, 'Revenue', '$115.8B');
  if (t > up) HR(ctx, t, up, '+103% vs. a year ago', 420, 520, { sz: 56, c: C.green });
  stat(ctx, t, dc, 1100, 360, 'Data center revenue', '$107.6B');
  if (t > dcv) { const k = E.p(t, dcv, 1.0, 'out'); E.rect(ctx, 300, 650, 1100, 90, { fill: '#e5e7eb', w: 5, seed: 2 }); E.rect(ctx, 300, 650, 1100 * 0.93 * k, 90, { fill: C.nv, w: 5, seed: 3 }); E.txt(ctx, 'data center ≈ 93% of revenue', 850, 790, { f: 'marker', sz: 46, c: E.INK, reveal: k }); }
  M(ctx, t, 1680, 940, 0.7, { exp: [[0, 'n'], [up, 'surprised'], [dcv, 'happy']], pose: [[rv, { point: [600, 360], side: 'L' }], [dc, { point: [1100, 360], side: 'L' }], [dcv, { point: [1000, 690], side: 'L' }]], item: 'stick', stickSide: 'L' });
}, { zoom: [1.0, 1.03] });
S(T(47, 'gross margin'), (ctx, t) => {
  const t0 = T(47, 'gross margin'), m = T(47, '74.8%'), dol = T(47, 'for every dollar'), c75 = T(47, '75 cents');
  stat(ctx, t, t0, 500, 170, 'Gross margin', '74.8%');
  P(ctx, t, dol, 640, 560, c => { c.scale(3.2, 3.2); I.bill(c, 0, 0, 1, { rot: 0 }); });
  if (t > c75) { const k = E.p(t, c75, 0.6); ctx.save(); ctx.translate(640 + 230 * 0.75 - 2 + k * 40, 560); ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(0, -118, 230 * 0.25 * 2, 236); E.line(ctx, [[0, -125], [0, 125]], { w: 6, c: C.red }); ctx.restore(); E.txt(ctx, '75¢ kept', 500, 800, { f: 'marker', sz: 70, c: C.green }); E.txt(ctx, '25¢ cost', 960, 800, { f: 'marker', sz: 54, c: C.red }); }
  M(ctx, t, 1600, 940, 0.78, { exp: [[0, 'n'], [c75, 'grin']], pose: [[0, 'idle'], [dol, { point: [640, 560], side: 'L' }]], item: [[dol, 'stick']], stickSide: 'L' });
}, { zoom: [1.0, 1.04], tr: 'slide' });

// ---------- L48: Vera Rubin, customers, guidance ----------
S(T(48), (ctx, t) => {
  const t0 = T(48), vr = T(48, 'vera rubin'), b20 = T(48, '$20'), fr = T(48, 'fastest product');
  P(ctx, t, vr - 0.2, 360, 520, c => { I.rack(c, -70, 0, 1.4, { ph: Math.floor(t * 3) }); I.rack(c, 90, 20, 1.3, { ph: Math.floor(t * 3) + 1 }); });
  if (t > vr) E.txt(ctx, 'Vera Rubin', 360, 870, { f: 'kalam', sz: 54, c: C.nvDark });
  if (t > b20) { HR(ctx, t, b20, '~$20B', 860, 260, { sz: 120, c: C.green }); E.txt(ctx, 'first quarter of production shipments', 860, 360, { f: 'hand', sz: 38 }); }
  if (t > fr - 0.5) { const R = E.chartFrame(ctx, 700, 430, 820, 420, { title: 'Product ramp', sub: 'conceptual' }); E.series(ctx, R, [[0, 2], [0.4, 10], [0.7, 30], [1, 95]], { ymin: 0, ymax: 100, prog: E.p(t, fr - 0.5, 1.2, 'io'), c: C.green, w: 7 }); E.series(ctx, R, [[0, 2], [0.4, 6], [0.7, 14], [1, 30]], { ymin: 0, ymax: 100, prog: E.p(t, fr - 0.5, 1.2, 'io'), c: '#a1a1aa', w: 5 }); HR(ctx, t, fr + 0.5, 'fastest ramp in its history', 1110, 905, { sz: 46 }); }
  M(ctx, t, 1720, 940, 0.62, { exp: [[0, 'n'], [b20, 'surprised']], pose: 'idle' });
}, { zoom: [1.0, 1.04] });
S(T(48, 'racks are already'), (ctx, t) => {
  const t0 = T(48, 'racks are already');
  HR(ctx, t, t0, 'racks already running at:', 960, 120, { sz: 64, c: E.INK });
  const names = [['CoreWeave', 'coreweave'], ['Google Cloud', 'google cloud'], ['Microsoft Azure', 'microsoft azure'], ['Oracle', 'oracle'], ['Nebius', 'nebius']];
  names.forEach(([n, ph], i) => { const tt = T(48, ph) - 0.15; P(ctx, t, tt, 230 + i * 365, 520, c => { I.dc(c, 0, 0, 1.05, {}); E.txt(c, n, 0, 120, { f: 'kalam', sz: 40 }); }); });
}, { zoom: [1.0, 1.04], tr: 'slide' });
S(T(48, 'and for next quarter'), (ctx, t) => {
  const t0 = T(48, 'and for next quarter'), g = T(48, '$130'), z = T(48, 'with zero');
  E.txt(ctx, 'Revenue', 680, 110, { f: 'kalam', sz: 56 });
  K.bars(ctx, t, 160, 200, 1040, 560, [
    { label: 'Latest quarter', v: 115.8, vl: '$115.8B', t0: t0, c: C.nv },
    { label: 'Next quarter (guide)', v: 130, vl: '$130B', t0: g - 0.2, c: '#4ade80', vc: C.green }
  ], { max: 140, bw: 260, vsz: 64 });
  if (t > z) { P(ctx, t, z, 1500, 400, c => { I.flagCN(c, 0, 0, 1.0); E.cross(c, 0, -20, 90, { prog: 1 }); }); HR(ctx, t, z + 0.2, '$0 China DC compute included', 1480, 650, { sz: 48 }); }
}, { zoom: [1.0, 1.04] });

// ---------- L49: raised the outlook anyway ----------
S(T(49), (ctx, t) => {
  const t0 = T(49), d5 = T(49, 'five days'), call = T(49, 'on the same call'), wk = T(49, 'the same week'), rs = T(49, 'raised'), s70 = T(49, '70%'), s75 = T(49, '75%');
  HR(ctx, t, t0, 'the strangest part...', 960, 90, { sz: 60, c: E.INK });
  E.line(ctx, [[160, 330], [1760, 330]], { w: 6, prog: E.p(t, t0 + 0.2, 0.8, 'lin') });
  const ev = [[d5, 330, 'Nov 12', 'CEO out'], [wk, 830, 'Nov 16', 'new export rules'], [call, 1330, 'Nov 17', 'call: no China']];
  ev.forEach(([tt, x, d, s]) => { P(ctx, t, tt, x, 330, c => { E.circ(c, 0, 0, 22, { fill: C.red, w: 4 }); E.txt(c, d, 0, -60, { f: 'kalam', sz: 40 }); E.txt(c, s, 0, 70, { f: 'hand', sz: 40 }); }); });
  if (t > rs) { P(ctx, t, rs, 1650, 330, c => { E.circ(c, 0, 0, 26, { fill: C.green, w: 4 }); }); HR(ctx, t, rs, 'outlook RAISED', 1640, 430, { sz: 52, c: C.green }); }
  if (t > s70 - 0.4) { P(ctx, t, s70 - 0.4, 800, 760, c => I.gauge(c, 0, 0, 1.5, { v: t < s75 ? 0.7 : E.lerp(0.7, 0.75, E.p(t, s75, 0.6)), label: '' })); E.txt(ctx, 'next fiscal year revenue growth', 800, 900, { f: 'hand', sz: 38 }); H(ctx, t < s75 ? '~70%' : '~75%', 1130, 720, { sz: 110, c: t < s75 ? E.INK : C.green }); }
  M(ctx, t, 1700, 940, 0.55, { exp: [[0, 'n'], [rs, 'surprised']], pose: 'idle' });
}, { zoom: [1.0, 1.03] });

// ---------- L50: Kress's three sentences ----------
S(T(50), (ctx, t) => {
  const t0 = T(50), a = T(50, 'our momentum'), b = T(50, 'our demand'), c3 = T(50, 'our supply');
  E.cast(ctx, 'kress', 280, 930, 1.2, { pose: [17, 6, 60, 110], exp: 'happy', talk: false }, t);
  I.mic(ctx, 470, 720, 0.8);
  E.tag(ctx, 'Colette Kress', 280, 470, { sz: 32 });
  E.board(ctx, 680, 140, 1120, 640);
  [['“Our momentum is real.', a], ['Our demand is accelerating.', b], ['Our supply is growing.”', c3]].forEach(([s, tt], i) => { if (t > tt) E.chalk(ctx, s, 740, 280 + i * 170, { sz: 70, al: 'left', reveal: E.p(t, tt, 0.8, 'lin') }); });
}, { zoom: [1.0, 1.04] });

// ---------- L51: how? ----------
S(T(51), (ctx, t) => {
  const t0 = T(51), rg = T(51, 'raise guidance');
  P(ctx, t, t0, 520, 480, c => { I.globe(c, 0, 0, 2.4); });
  if (t > t0 + 1) { ctx.save(); ctx.translate(620 + E.p(t, t0 + 1, 0.8) * 120, 380 - E.p(t, t0 + 1, 0.8) * 80); E.shape(ctx, [[-50, -40], [40, -50], [60, 30], [-30, 50]], { fill: '#7cc8ff', w: 5, round: true }); I.flagCN(ctx, 0, -20, 0.35); ctx.restore(); }
  if (t > rg) { P(ctx, t, rg, 1050, 450, c => I.zig(c, 0, 0, 0.9)); HR(ctx, t, rg, '...and RAISE guidance?', 1000, 760, { sz: 64 }); }
  I.qmark(ctx, 1560, 300, 1.2);
  M(ctx, t, 1500, 940, 0.82, { exp: 'confused', pose: 'scratch' });
}, { zoom: [1.0, 1.05] });

// ---------- L52: buyers vs building ----------
S(T(52), (ctx, t) => {
  const t0 = T(52), fb = T(52, 'finding buyers'), be = T(52, 'building enough'), aug = T(52, 'back in august'), q1 = T(52, 'our demand'), q2 = T(52, 'our supply');
  if (t < aug) {
    ['investor', 'investor2', 'investor3', 'trader', 'fan', 'board3', 'board1'].forEach((n, i) => E.cast(ctx, n, 120 + i * 120, 930, 0.75, { exp: 'happy', pose: 'present', talk: false }, t));
    if (t > fb) HR(ctx, t, fb, 'buyers: not the problem', 500, 300, { sz: 56, c: C.green });
    if (t > be) { P(ctx, t, be, 1450, 640, c => I.factory(c, 0, 0, 1.6, { label: '' }, t)); HR(ctx, t, be, 'building enough chips', 1450, 300, { sz: 56 }); const k = ((t - be) * 0.4) % 1; I.chip(ctx, 1250 - k * 300, 860, 0.5); }
    return;
  }
  E.cast(ctx, 'jensen', 260, 930, 1.15, { exp: 'n', pose: [17, 6, 60, 110], talk: false }, t);
  P(ctx, t, aug, 260, 160, c => K.dateTag(c, 'August', 0, 0));
  if (t > q1 - 0.2) E.quote(ctx, 560, 110, 1250, 'Jensen Huang', '“Our demand is much greater than 70%”...', t, q1 - 0.2, { sz: 48 });
  if (t > q2 - 0.2) E.quote(ctx, 560, 470, 1250, null, '...but “our supply allows us to confidently deliver 70%.”', t, q2 - 0.2, { sz: 48, hlc: C.hlO });
}, { zoom: [1.0, 1.04] });

// ---------- L53: the bottleneck ----------
S(T(53), (ctx, t) => {
  const t0 = T(53), lim = T(53, "it's limited"), mk = T(53, 'make them');
  HR(ctx, t, t0, 'The translation:', 960, 90, { sz: 60, c: E.INK });
  for (let i = 0; i < 14; i++) E.cast(ctx, ['investor', 'investor2', 'investor3', 'trader', 'fan', 'board1', 'board3'][i % 7], 90 + (i % 7) * 95, 600 + Math.floor(i / 7) * 330, 0.55, { exp: 'happy', pose: 'present', talk: false, seed: 400 + i }, t);
  E.shape(ctx, [[760, 200], [1180, 470], [1180, 610], [760, 880]], { fill: '#e0e7ff', w: 6, seed: 2 });
  E.rect(ctx, 1180, 470, 220, 140, { fill: '#e0e7ff', w: 6, seed: 3 });
  E.txt(ctx, 'wants chips', 400, 230, { f: 'kalam', sz: 52, c: C.green });
  if (t > lim) { HR(ctx, t, lim, 'how fast the world', 1500, 330, { sz: 52 }); HR(ctx, t, lim + 0.4, 'can make them', 1500, 390, { sz: 52 }); }
  for (let i = 0; i < 4; i++) { const k = ((t - t0) * 0.5 + i / 4) % 1; I.chip(ctx, 1290 + k * 600, 540, 0.45); }
}, { zoom: [1.0, 1.04] });

// ---------- L54: compute is revenue ----------
S(T(54), (ctx, t) => {
  const t0 = T(54), ip = T(54, 'inflection point'), cr = T(54, 'compute is revenue'), mc = T(54, 'the more chips');
  if (t < cr - 0.3) {
    const R = E.chartFrame(ctx, 160, 120, 1200, 720, { title: 'AI demand', sub: "Huang's argument (conceptual)" });
    const data = []; for (let i = 0; i <= 20; i++) { const x = i / 20; data.push([x, 5 + 90 / (1 + Math.exp(-(x - 0.6) * 12)) * x]); }
    E.series(ctx, R, data, { ymin: 0, ymax: 100, prog: E.p(t, t0, 2.0, 'io'), c: C.green, w: 7 });
    if (t > ip) { const p = E.ptAt(R, 0.6, 5 + 90 / (1 + Math.exp(0)) * 0.6, { ymin: 0, ymax: 100 }); E.ring(ctx, p[0], p[1], 50, 50, { prog: E.p(t, ip, 0.5, 'lin') }); HR(ctx, t, ip + 0.2, 'inflection point', p[0] - 80, p[1] - 90, { sz: 54 }); }
    M(ctx, t, 1650, 940, 0.72, { exp: 'n', pose: 'idle' });
    return;
  }
  E.board(ctx, 180, 110, 1100, 330);
  E.chalk(ctx, '“compute is revenue”', 730, 275, { sz: 96, c: '#ffe27a', reveal: E.p(t, cr - 0.3, 0.8, 'lin') });
  if (t > mc) {
    E.line(ctx, [[150, 800], [1500, 800]], { w: 6 });
    for (let i = 0; i < 6; i++) { const k = ((t - mc) * 0.35 + i / 6) % 1; const x = 150 + k * 1350; const stage = k < 0.33 ? 0 : k < 0.66 ? 1 : 2; if (stage === 0) I.chip(ctx, x, 740, 0.5); else if (stage === 1) I.robot(ctx, x, 690, 0.4, {}, t); else I.bag(ctx, x, 730, 0.6); }
    E.txt(ctx, 'chips', 300, 880, { f: 'kalam', sz: 44 }); E.txt(ctx, 'AI', 830, 880, { f: 'kalam', sz: 44 }); E.txt(ctx, 'revenue', 1350, 880, { f: 'kalam', sz: 44 });
  }
  M(ctx, t, 1700, 940, 0.66, { exp: 'happy', pose: { point: [900, 300], side: 'L' }, item: 'stick', stickSide: 'L' });
}, { zoom: [1.0, 1.04] });

// ---------- L55: backlog + capex ----------
S(T(55), (ctx, t) => {
  const t0 = T(55), bl = T(55, 'the cloud industry'), t25 = T(55, '$2.5'), t2 = T(55, '$2 trillion');
  E.cast(ctx, 'kress', 230, 930, 1.05, { exp: 'n', pose: 'present', talk: false }, t);
  E.tag(ctx, 'Kress: demand still outpacing supply', 360, 470, { sz: 30 });
  const h = t < t25 ? E.p(t, bl, 1.0) * 0.8 : 0.8 + E.p(t, t25, 0.8) * 0.2;
  const n = Math.round(h * 14);
  for (let i = 0; i < n; i++) E.rect(ctx, 760 + (i % 2) * 8, 860 - i * 42, 300, 38, { fill: i % 2 ? '#fff' : '#f4f4f5', w: 4, seed: i });
  E.txt(ctx, 'cloud backlog', 910, 920, { f: 'kalam', sz: 44 });
  if (t > t25) { HR(ctx, t, t25, '$2.5 TRILLION', 1450, 330, { sz: 90, c: C.green }); }
  if (t > t2) { HR(ctx, t, t2, 'up from $2T, 3 months earlier', 1450, 460, { sz: 46, c: E.INK }); }
}, { zoom: [1.0, 1.04] });
S(T(55, 'and back in august'), (ctx, t) => {
  const t0 = T(55, 'and back in august'), top5 = T(55, 'top five'), b800 = T(55, '$800'), t13 = T(55, '$1.3');
  P(ctx, t, t0, 330, 130, c => K.dateTag(c, 'August', 0, 0));
  for (let i = 0; i < 5; i++) P(ctx, t, top5 + i * 0.1, 1220 + (i % 3) * 230, 300 + Math.floor(i / 3) * 230, c => I.dc(c, 0, 0, 0.8));
  if (t > top5) E.txt(ctx, 'top 5 hyperscalers', 1450, 120, { f: 'kalam', sz: 48 });
  E.txt(ctx, 'Capex (spending)', 560, 230, { f: 'kalam', sz: 50 });
  K.bars(ctx, t, 140, 300, 860, 480, [
    { label: 'This year', v: 800, vl: '~$800B', t0: b800 - 0.2, c: '#60a5fa' },
    { label: 'Next year', v: 1300, vl: '~$1.3T', t0: t13 - 0.2, c: '#2563eb', vc: C.blue }
  ], { max: 1400, bw: 220, vsz: 60 });
}, { zoom: [1.0, 1.04], tr: 'slide' });

// ---------- L56: sold-out concert ----------
S(T(56), (ctx, t) => {
  const t0 = T(56), so = T(56, 'sold-out concert'), one = T(56, 'if one person'), hun = T(56, 'a hundred');
  P(ctx, t, so - 0.3, 960, 130, c => { E.rect(c, -260, -60, 520, 120, { fill: '#ef4444', w: 6 }); E.txt(c, 'SOLD OUT', 0, 4, { f: 'marker', sz: 80, c: '#fff' }); });
  const empty = t > one && t < one + 1.6;
  for (let r = 0; r < 3; r++) for (let c2 = 0; c2 < 8; c2++) { const x = 300 + c2 * 120, y = 420 + r * 150; I.seat(ctx, x, y, 1.1); const isE = (r === 1 && c2 === 4 && empty); if (!isE) { E.circ(ctx, x, y - 70, 26, { fill: [C.skin1, C.skin3, C.skin5, C.skin4][(r + c2) % 4], w: 4, seed: r * 8 + c2 }); } }
  if (t > one + 1.6) { const k = E.p(t, one + 1.6, 0.4); E.circ(ctx, 300 + 4 * 120, 570 - 70 - (1 - k) * 200, 26, { fill: C.skin2, w: 4 }); }
  if (t > hun) { ['fan', 'investor', 'trader', 'investor2', 'investor3'].forEach((n, i) => E.cast(ctx, n, 1350 + i * 110, 960, 0.6, { exp: 'happy', pose: 'cheer', talk: false, bounce: 12 }, t)); HR(ctx, t, hun, 'paying 2x!', 1580, 520, { sz: 64, c: C.green }); for (let i = 0; i < 3; i++) I.ticket(ctx, 1400 + i * 140, 400 + Math.sin(t * 5 + i) * 10, 0.6, { label: '2x' }); }
}, { zoom: [1.0, 1.04] });

// ---------- L57: returning cash ----------
S(T(57), (ctx, t) => {
  const t0 = T(57), r28 = T(57, '$28.1'), sep = T(57, 'in september'), b150 = T(57, '$150'), a227 = T(57, '$227');
  P(ctx, t, r28 - 0.3, 960, 140, c => E.txt(c, '$28.1B returned last quarter', 0, 0, { f: 'marker', sz: 80, c: C.green, stroke: '#fff', sw: 10 }));
  if (t > r28) { for (let i = 0; i < 10; i++) { const q = ((t - r28) * 0.7 + i / 10) % 1; I.bill(ctx, 300 + i * 70 + Math.sin(i * 3 + t) * 20, 200 + q * 600, 0.5, { rot: q * 6 + i }); } ['investor', 'investor2', 'investor3'].forEach((n, i) => E.cast(ctx, n, 330 + i * 230, 960, 0.75, { exp: 'happy', pose: 'cheer', talk: false }, t)); E.txt(ctx, '(buybacks + dividends)', 560, 300, { f: 'hand', sz: 38 }); }
  if (t > sep) { P(ctx, t, sep, 1450, 560, c => { E.rect(c, -230, -200, 460, 400, { fill: '#9ca3af', w: 6, seed: 5 }); E.circ(c, 0, 0, 110, { fill: '#6b7280', w: 6 }); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + t * 0.5; E.line(c, [[0, 0], [Math.cos(a) * 100, Math.sin(a) * 100]], { w: 5 }); } E.txt(c, 'BUYBACKS', 0, -160, { f: 'kalam', sz: 40 }); }); }
  if (t > b150) HR(ctx, t, b150, '+$150B added (Sept)', 1450, 830, { sz: 52, c: C.green });
  if (t > a227) HR(ctx, t, a227, '~$227B still authorized', 1450, 900, { sz: 52, c: E.INK });
}, { zoom: [1.0, 1.04] });

// ---------- L58: price check ----------
S(T(58), (ctx, t) => {
  const t0 = T(58), cl = T(58, '$149.30'), hi = T(58, 'all-time high'), p239 = T(58, '$239');
  const ch = K.stockChart(ctx, t, 90, 70, 1260, 800, E.p(t, t0, 1.5, 'io'));
  if (t > cl) { const p = ch.at(1.0); E.ring(ctx, p[0], p[1], 40, 40, { prog: E.p(t, cl, 0.5, 'lin') }); H(ctx, '$149.30', p[0] - 210, p[1] + 50, { sz: 62 }); E.txt(ctx, 'close, Nov 25', p[0] - 210, p[1] + 105, { f: 'hand', sz: 34 }); }
  if (t > hi) { const p = ch.at(0.45); E.ring(ctx, p[0], p[1], 40, 40, { prog: E.p(t, hi, 0.5, 'lin'), c: C.green }); if (t > p239) H(ctx, '~$239 high', p[0] + 190, p[1] + 10, { sz: 62, c: C.green }); }
  M(ctx, t, 1660, 940, 0.72, { exp: 'serious', pose: 'idle' });
}, { zoom: [1.0, 1.04] });

// ---------- L59: $12 vs $90 for $1 of earnings ----------
S(T(59), (ctx, t) => {
  const t0 = T(59), d12 = T(59, '12 dollars'), l21 = T(59, 'back in late'), n90 = T(59, 'ninety');
  E.txt(ctx, 'Price paid for $1 of expected earnings', 700, 110, { f: 'kalam', sz: 52 });
  K.bars(ctx, t, 150, 200, 1050, 560, [
    { label: 'Late 2021', v: 90, vl: '~$90', t0: n90 - 0.3, c: '#a78bfa', vc: '#6d28d9' },
    { label: 'This month (low)', v: 12, vl: '~$12', t0: d12 - 0.2, c: C.nv, vc: C.green }
  ], { max: 100, bw: 240, vsz: 72 });
  M(ctx, t, 1640, 940, 0.78, { exp: [[0, 'n'], [n90, 'shock']], pose: [[0, 'idle'], [d12, { point: [900, 700], side: 'L' }], [l21, { point: [500, 300], side: 'L' }]], item: [[d12, 'stick']], stickSide: 'L' });
}, { zoom: [1.0, 1.04] });

// ---------- L60: the bull case ----------
S(T(60), (ctx, t) => {
  const t0 = T(60), g = T(60, 'growing faster'), f = T(60, 'the founder'), pr = T(60, 'priced like'), fa = T(60, 'fall apart');
  P(ctx, t, t0, 380, 700, c => I.bull(c, 0, 0, 1.5, {}, t));
  HR(ctx, t, t0 + 0.2, 'THE BULL CASE', 400, 300, { sz: 84, c: C.green });
  const rows = [['growing faster than ever', g], ['the founder is back', f], ['priced like it all falls apart', pr]];
  rows.forEach(([s, tt], i) => { if (t > tt) { E.check(ctx, 830, 330 + i * 150, 32, { prog: E.p(t, tt, 0.3, 'lin') }); E.txt(ctx, s, 890, 330 + i * 150, { f: 'hand', sz: 60, al: 'left', reveal: E.p(t, tt, 0.6, 'lin') }); } });
  if (t > fa) for (let i = 0; i < 6; i++) { const q = E.clamp((t - fa - i * 0.06) / 0.8, 0, 1); ctx.save(); ctx.translate(1200 + (i % 3) * 90 + q * (i - 2.5) * 60, 880 - Math.floor(i / 3) * 110 + q * q * 80); ctx.rotate(q * (i % 2 ? 1 : -1)); E.shape(ctx, [[-40, 50], [0, -50], [40, 50]], { fill: '#fff', w: 4, seed: i }); ctx.restore(); }
  M(ctx, t, 1720, 940, 0.6, { exp: 'grin', pose: [[0, 'idle'], [g, 'fist']], bounce: 4 });
}, { zoom: [1.0, 1.04] });

// ---------- L61: strong but cheap? ----------
S(T(61), (ctx, t) => {
  const t0 = T(61), st = T(61, 'this strong'), ch = T(61, 'this cheap');
  ['investor', 'investor2', 'board4'].forEach((n, i) => E.cast(ctx, n, 220 + i * 200, 930, 0.95, { exp: 'confused', pose: 'think', talk: false }, t));
  if (t > st - 0.3) P(ctx, t, st - 0.3, 960, 450, c => { E.rect(c, -180, -150, 360, 300, { fill: '#dcfce7', w: 5 }); E.txt(c, 'business', 0, -100, { f: 'kalam', sz: 44 }); E.txt(c, 'STRONG', 0, 0, { f: 'marker', sz: 72, c: C.green }); I.zig(c, 0, 90, 0.35); });
  if (t > ch - 0.3) P(ctx, t, ch - 0.3, 1400, 450, c => { E.rect(c, -180, -150, 360, 300, { fill: '#fee2e2', w: 5 }); E.txt(c, 'stock', 0, -100, { f: 'kalam', sz: 44 }); E.txt(c, 'CHEAP', 0, 0, { f: 'marker', sz: 72, c: C.red }); I.saleTag(c, 0, 90, 0.5, { label: '' }); });
  if (t > ch) I.qmark(ctx, 1180, 220, 1.0);
  M(ctx, t, 1760, 940, 0.55, { exp: 'confused', pose: 'shrug' });
}, { zoom: [1.0, 1.04] });

// ---------- L62: low valuation != cheap ----------
S(T(62), (ctx, t) => {
  const t0 = T(62), lv = T(62, 'a low valuation'), so = T(62, 'sometimes'), tr = T(62, "don't trust");
  E.board(ctx, 140, 100, 1160, 380);
  if (t > lv) E.chalk(ctx, 'low valuation ≠ cheap', 720, 290, { sz: 96, c: '#ffe27a', reveal: E.p(t, lv, 0.9, 'lin') });
  if (t > so) {
    P(ctx, t, so, 520, 760, c => { I.door(c, 0, 0, 0.9, { open: 0.6 }); E.txt(c, 'EARNINGS?', 0, -170, { f: 'kalam', sz: 36 }); });
    E.cast(ctx, 'investor', 900, 940, 0.95, { exp: 'skeptic', pose: [17, 6, 60, -140], talk: false }, t);
    if (t > tr) { HR(ctx, t, tr, "will the earnings show up?", 1150, 600, { sz: 50 }); I.clock(ctx, 1100, 760, 0.7, { spin: true }, t); }
  }
  M(ctx, t, 1660, 940, 0.72, { exp: 'serious', pose: 'idle' });
}, { zoom: [1.0, 1.04] });

// ---------- L63: whose decisions? ----------
S(T(63), (ctx, t) => {
  const t0 = T(63), aren = T(63, "aren't fully"), wa = T(63, 'washington decides'), bj = T(63, 'beijing decides'), mo = T(63, 'and this month'), run = T(63, 'who gets to run');
  const sway = Math.sin(t * 2) * 12;
  P(ctx, t, t0 + 0.2, 960, 720, c => { c.translate(sway, 0); I.chip(c, 0, 0, 1.6, { label: 'NVIDIA', lsz: 26 }); for (const sx of [-1, 1]) { E.circ(c, sx * 26, -95, 14, { fill: '#fff', w: 3 }); c.fillStyle = E.INK; c.beginPath(); c.arc(sx * 26, -93, 6, 0, 7); c.fill(); } });
  if (t > wa - 0.3) { P(ctx, t, wa - 0.3, 520, 220, c => I.puppetBar(c, 0, 0, 1, { label: 'Washington', lc: '#1d4ed8' })); E.line(ctx, [[420, 220], [890 + sway, 640]], { w: 2.5, c: '#555', amp: 0 }); E.line(ctx, [[620, 220], [930 + sway, 640]], { w: 2.5, c: '#555', amp: 0 }); E.txt(ctx, 'which chips can be sold', 520, 380, { f: 'hand', sz: 38 }); }
  if (t > bj - 0.3) { P(ctx, t, bj - 0.3, 1400, 220, c => I.puppetBar(c, 0, 0, 1, { label: 'Beijing', lc: C.red })); E.line(ctx, [[1300, 220], [990 + sway, 640]], { w: 2.5, c: '#555', amp: 0 }); E.line(ctx, [[1500, 220], [1030 + sway, 640]], { w: 2.5, c: '#555', amp: 0 }); E.txt(ctx, 'who may buy them', 1400, 380, { f: 'hand', sz: 38 }); }
  if (t > mo) { P(ctx, t, mo, 960, 120, c => I.flagUS(c, 0, 0, 0.6)); if (t > run) HR(ctx, t, run, 'input on who runs the company', 960, 920, { sz: 52 }); }
  M(ctx, t, 1760, 940, 0.55, { exp: [[0, 'serious'], [aren, 'worried']], pose: 'idle' });
}, { zoom: [1.0, 1.04] });

// ---------- L64: the rules spread ----------
S(T(64), (ctx, t) => {
  const t0 = T(64), lw = T(64, 'export lawyers'), cert = T(64, 'certify'), places = T(64, 'singapore'), sw = T(64, 'switch');
  if (t < places - 0.5) {
    E.cast(ctx, 'lawyer', 300, 930, 1.2, { exp: 'serious', pose: [17, 6, 60, 110], talk: false }, t);
    if (t > lw) E.tag(ctx, 'export lawyers', 300, 470, { sz: 32 });
    P(ctx, t, cert - 0.6, 1000, 500, c => { E.rect(c, -330, -280, 660, 560, { fill: '#fffdf5', w: 5, seed: 6 }); E.txt(c, 'CERTIFICATION', 0, -210, { f: 'serif', sz: 44 }); E.rect(c, -260, -90, 50, 50, { w: 4 }); E.txt(c, 'We do not serve', 40, -80, { f: 'hand', sz: 44 }); E.txt(c, 'Chinese customers', 40, -30, { f: 'hand', sz: 44 }); E.line(c, [[-260, 170], [260, 170]], { w: 3, amp: 0 }); E.txt(c, 'signature', 0, 200, { f: 'hand', sz: 28, c: '#6b7280' }); if (t > cert + 0.4) E.check(c, -235, -65, 22, { prog: E.p(t, cert + 0.4, 0.3, 'lin') }); });
    HR(ctx, t, t0, "the rules don't stop at China's border", 960, 80, { sz: 52, c: E.INK });
    return;
  }
  const P4 = [['Singapore', 'singapore'], ['Malaysia', 'malaysia'], ['Thailand', 'thailand'], ['Indonesia', 'indonesia']];
  P4.forEach(([n, ph], i) => { const tt = T(64, ph) - 0.2; P(ctx, t, tt, 260 + i * 330, 380, c => { I.dc(c, 0, 0, 0.8); E.circ(c, 0, -150, 30, { fill: C.red, w: 4 }); E.line(c, [[0, -120], [0, -100]], { w: 5 }); E.txt(c, n, 0, 100, { f: 'kalam', sz: 42 }); }); });
  if (t > sw - 0.4) { const k = E.p(t, sw, 1.5, 'io'); ctx.save(); ctx.translate(E.lerp(1250, 1600, k), 380 + Math.sin(k * Math.PI) * -80); I.dc(ctx, 0, 0, 0.8); ctx.restore(); P(ctx, t, sw - 0.4, 1650, 740, c => I.sign(c, 0, 0, 1.0, { label: 'other chip suppliers', lsz: 36, w: 200, fill: '#e0f2fe' })); }
  HR(ctx, t, places - 0.4, 'could cost Nvidia customers', 700, 680, { sz: 56 });
}, { zoom: [1.0, 1.04] });

// ---------- L65: not a rounding error ----------
S(T(65), (ctx, t) => {
  const t0 = T(65), r = T(65, '44 to'), re = T(65, 'rounding error'), half = T(65, 'half');
  E.txt(ctx, 'Data center revenue', 700, 120, { f: 'kalam', sz: 56 });
  K.bars(ctx, t, 150, 200, 1050, 560, [
    { label: 'Entire last quarter', v: 107.6, vl: '$107.6B', t0: t0, c: C.nv },
    { label: 'Jefferies at-risk est.', v: 53, vl: '$44-62B', t0: r - 0.2, c: '#ef4444', vc: C.red }
  ], { max: 120, bw: 260, vsz: 64 });
  if (t > re) { P(ctx, t, re, 1550, 300, c => { E.txt(c, '"rounding error"', 0, 0, { f: 'hand', sz: 56 }); E.cross(c, 0, 0, 120, { prog: E.p(t, re + 0.3, 0.3, 'lin') }); }); }
  if (t > half) K.big(ctx, t, half, '~HALF', 1550, 620, { sz: 140 });
}, { zoom: [1.0, 1.04] });

// ---------- L66: the founder problem ----------
S(T(66), (ctx, t) => {
  const t0 = T(66), pm = T(66, 'as one'), fr = T(66, 'founders are'), di = T(66, 'analyst dan'), q = T(66, 'knew it had');
  HR(ctx, t, t0, 'the FOUNDER problem', 960, 90, { sz: 70, c: E.INK });
  if (t > pm) { E.cast(ctx, 'pm', 220, 600, 0.75, { exp: 'n', talk: false }, t); E.tag(ctx, 'a portfolio manager', 220, 250, { sz: 28 }); }
  if (t > fr - 0.2) E.quote(ctx, 400, 160, 1100, null, '“Founders are rare.”', t, fr - 0.2, { sz: 56 });
  if (t > di) { E.cast(ctx, 'ives', 220, 1000, 0.75, { exp: 'n', talk: false }, t); E.tag(ctx, 'Analyst Dan Ives', 220, 660, { sz: 28 }); }
  if (t > q - 0.2) E.quote(ctx, 400, 520, 1100, 'Dan Ives', 'The board “knew it had no choice but to bring him back.”', t, q - 0.2, { sz: 48, hlc: C.hlO });
}, { zoom: [1.0, 1.03] });
S(T(66, 'investors just'), (ctx, t) => {
  const t0 = T(66, 'investors just'), wo = T(66, 'without jensen'), ret = T(66, 'the moment he');
  const ch = K.stockChart(ctx, t, 90, 70, 1260, 780, 0.82 + 0.18 * E.p(t, t0, 3.2, 'io'), { title: 'Without him / with him', sub: 'Illustrative' });
  if (t > wo) { const a = ch.at(0.85), b = ch.at(0.96); HR(ctx, t, wo, 'without Jensen: -$1T+', (a[0] + b[0]) / 2 - 120, b[1] + 70, { sz: 46 }); }
  if (t > ret) { const p = ch.at(0.975); HR(ctx, t, ret, 'he returns', p[0] - 40, p[1] - 80, { sz: 50, c: C.green }); }
  M(ctx, t, 1660, 940, 0.72, { exp: 'skeptic', pose: 'idle' });
}, { zoom: [1.0, 1.04], tr: 'slide' });
S(T(66, "that's a"), (ctx, t) => {
  const t0 = T(66, "that's a"), one = T(66, 'one person'), cg = T(66, 'congress'), inv = T(66, 'and from an');
  const wob = Math.sin(t * 3) * 0.04;
  ctx.save(); ctx.translate(760, 560); ctx.rotate(wob); I.building(ctx, 0, -150, 1.6, { fill: '#2f3b2f' }); E.txt(ctx, 'NVIDIA', 0, -150, { f: 'kalam', sz: 46, c: C.nv }); ctx.restore();
  E.cast(ctx, 'jensen', 760, 930, 1.1, { exp: 'worried', pose: 'holdUp', talk: false }, t);
  HR(ctx, t, t0, 'multi-trillion-dollar company', 760, 70, { sz: 52, c: E.INK });
  if (t > one) K.big(ctx, t, one, 'ONE person', 1300, 600, { sz: 100 });
  if (t > cg) { P(ctx, t, cg, 1550, 300, c => I.capitol(c, 0, 0, 0.9)); I.qmark(ctx, 1750, 260, 0.6); }
  if (t > inv) { P(ctx, t, inv, 260, 400, c => I.mag(c, 0, 0, 1.2)); E.txt(ctx, 'investigation: not concluded', 300, 560, { f: 'hand', sz: 36 }); }
}, { zoom: [1.0, 1.04] });

// ---------- L67: what Nvidia proved ----------
S(T(67), (ctx, t) => {
  const t0 = T(67), a = T(67, 'proved it can lose china'), a2 = T(67, 'and still raise'), b = T(67, 'it proved'), b2 = T(67, 'and still post');
  HR(ctx, t, t0, 'What Nvidia proved', 760, 100, { sz: 70, c: E.INK });
  const row = (y, l, tl, r, tr) => { if (t > tl) E.txt(ctx, l, 160, y, { f: 'hand', sz: 64, al: 'left', reveal: E.p(t, tl, 0.6, 'lin') }); if (t > tr) { E.arrow(ctx, [720, y], [820, y], { c: E.INK, w: 6 }); E.txt(ctx, r, 860, y, { f: 'marker', sz: 60, c: C.green, al: 'left', reveal: E.p(t, tr, 0.6, 'lin') }); E.check(ctx, 1420, y, 36, { prog: E.p(t, tr + 0.5, 0.3, 'lin') }); } };
  row(340, 'lost China', a, 'still raised guidance', a2);
  row(580, 'lost its CEO', b, 'still a record quarter', b2);
  M(ctx, t, 1700, 940, 0.66, { exp: 'happy', pose: 'idle' });
}, { zoom: [1.0, 1.04] });

// ---------- L68: who makes the rules; Congress date ----------
S(T(68), (ctx, t) => {
  const t0 = T(68), ru = T(68, 'who makes the rules'), nx = T(68, 'the next test'), cal = T(68, 'on the calendar'), cg = T(68, 'congress');
  HR(ctx, t, t0, "what it hasn't proved...", 760, 90, { sz: 60, c: E.INK });
  P(ctx, t, t0 + 0.3, 600, 520, c => { I.rulebook(c, 0, 0, 1.4, { label: 'RULES', ver: '?' }); I.hand(c, -150, -170, 0.9, { rot: 2.8, fill: '#bfdbfe' }); I.hand(c, 150, -170, 0.9, { rot: -2.8, fill: '#fecaca' }); });
  if (t > ru) { I.chip(ctx, 600, 870, 0.7, { label: 'NVDA', lsz: 18 }); HR(ctx, t, ru, 'who makes the rules?', 600, 220, { sz: 56 }); }
  if (t > nx) { P(ctx, t, cal - 0.3, 1250, 500, c => I.calendar(c, 0, 0, 1.6, { month: 'DEC', day: '1' })); E.ring(ctx, 1250, 530, 150, 130, { prog: E.p(t, cal, 0.6, 'lin') }); }
  if (t > cg - 0.4) { P(ctx, t, cg - 0.4, 1250, 830, c => I.capitol(c, 0, 0, 0.8)); E.txt(ctx, 'Huang vs. Congress', 1250, 960 - 20, { f: 'kalam', sz: 40 }); }
  M(ctx, t, 1720, 940, 0.62, { exp: 'serious', pose: { point: [1250, 500], side: 'L' }, item: 'stick', stickSide: 'L' });
}, { zoom: [1.0, 1.04] });

// ---------- L69: the biggest risk ----------
S(T(69), (ctx, t) => {
  const t0 = T(69), br = T(69, 'broken'), fr = T(69, "it's down because"), amd = T(69, 'amd'), bub = T(69, 'ai bubble'), ph = T(69, 'phone call'), wa = T(69, 'from washington'), bj = T(69, 'from beijing');
  if (t < fr) {
    K.big(ctx, t, t0 + 0.2, '-38%', 600, 400, { sz: 200 });
    if (t > br - 0.4) { HR(ctx, t, br - 0.4, 'business broken?', 600, 640, { sz: 70, c: E.INK }); K.big(ctx, t, br + 0.3, 'NO', 1050, 640, { sz: 120, c: C.green }); }
    M(ctx, t, 1600, 940, 0.78, { exp: 'serious', pose: 'idle', tilt: K.headShake(t, br + 0.2) });
    return;
  }
  HR(ctx, t, fr, 'the biggest risk to Nvidia?', 960, 90, { sz: 64, c: E.INK });
  if (t > amd - 0.2) { P(ctx, t, amd - 0.2, 330, 380, c => { E.rect(c, -150, -80, 300, 160, { fill: '#fff', w: 5 }); E.txt(c, 'AMD', 0, 4, { f: 'kalam', sz: 80 }); }); E.cross(ctx, 330, 380, 110, { prog: E.p(t, amd + 0.5, 0.3, 'lin') }); }
  if (t > bub - 0.2) { P(ctx, t, bub - 0.2, 760, 380, c => I.bubbleSoap(c, 0, 0, 1.2, { label: 'AI bubble', lsz: 40 })); E.cross(ctx, 760, 380, 110, { prog: E.p(t, bub + 0.6, 0.3, 'lin') }); }
  if (t > ph - 0.2) { const ring = Math.sin(t * 40) * 0.05; P(ctx, t, ph - 0.2, 1350, 520, c => { c.rotate(ring); I.phone(c, 0, 0, 1.4, { screen: '#0f172a' }, cc => { E.txt(cc, 'incoming call', 0, -110, { f: 'sans', sz: 18, c: '#cbd5e1' }); if (t > wa - 0.2) E.txt(cc, 'Washington', 0, -40, { f: 'sans', sz: 28, wt: 800, c: '#93c5fd' }); if (t > bj - 0.2) E.txt(cc, 'Beijing', 0, 20, { f: 'sans', sz: 28, wt: 800, c: '#fca5a5' }); E.circ(cc, -50, 120, 26, { fill: '#22c55e', w: 3 }); E.circ(cc, 50, 120, 26, { fill: '#ef4444', w: 3 }); }); }); for (let i = 0; i < 3; i++) E.arc(ctx, 1350, 520, 220 + i * 30, -0.5, 0.5, { w: 5, c: '#9ca3af' }); }
  M(ctx, t, 1760, 940, 0.52, { exp: [[0, 'serious'], [ph, 'worried']], pose: 'idle' });
}, { zoom: [1.0, 1.04] });

// ---------- L70: discount or warning ----------
S(T(70), (ctx, t) => {
  const t0 = T(70), th = T(70, "then today's"), dis = T(70, 'biggest discounts'), bc = T(70, "but if it can't"), war = T(70, 'warning');
  P(ctx, t, t0, 960, 640, c => I.road(c, 0, 0, 1.2));
  if (t > th) { P(ctx, t, th, 560, 330, c => I.saleTag(c, 0, 0, 1.5, { label: 'DISCOUNT', lsz: 34, fill: '#bbf7d0', lc: C.green })); }
  if (t > dis) HR(ctx, t, dis, 'one of the biggest ever?', 560, 140, { sz: 52, c: C.green });
  if (t > bc) { P(ctx, t, bc + 0.5, 1360, 330, c => I.warning(c, 0, 0, 1.4)); }
  if (t > war - 0.2) HR(ctx, t, war - 0.2, 'or a WARNING.', 1360, 140, { sz: 64 });
  M(ctx, t, 960, 960, 0.62, { exp: [[0, 'determined'], [bc, 'serious'], [war, 'determined']], pose: [[0, 'idle'], [th, { point: [560, 330], side: 'L' }], [bc, { point: [1360, 330], side: 'R' }], [war + 0.4, 'hips']] });
}, { zoom: [1.0, 1.05] });
})();
