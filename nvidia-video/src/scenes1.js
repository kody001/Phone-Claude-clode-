// Scenes for script lines 0-23 (cold open -> China -> "the man at the center")
(function () {
'use strict';
const E = window.E, C = E.C, I = E.icon, K = window.K;
const { T, TE, M, P, H, HR } = K;
const S = E.shot;

// ---------- L0: eleven days ----------
S(0, (ctx, t) => {
  const t11 = T(0, 'eleven');
  P(ctx, t, 0.15, 600, 430, c => I.calendar(c, 0, 0, 2.1, { month: 'NOV', day: String(Math.max(1, Math.round(E.counter(t, 0.4, t11 - 0.2, 1, 11)))), dsz: 80 }));
  HR(ctx, t, t11, '11 DAYS', 600, 760, { sz: 110 });
  M(ctx, t, 1430, 940, 0.82, { exp: [[0, 'n'], [t11, 'surprised']], pose: [[0, 'idle'], [t11 - 0.3, { point: [800, 430], side: 'L' }]], item: 'stick', stickSide: 'L' });
}, { zoom: [1.0, 1.06] });
S(T(0, 'nvidia lost'), (ctx, t) => {
  const a = T(0, 'nvidia lost'), b = T(0, 'walked away'), c2 = T(0, 'and watched'), d = T(0, 'disappear');
  // 1. CEO
  P(ctx, t, a, 300, 620, c => { E.cast(c, 'jensen', 0, 220, 1.0, { exp: 'n' }, t); E.tag(c, 'CEO', 0, 270); });
  E.cross(ctx, 300, 480, 120, { prog: E.p(t, a + 0.6, 0.35, 'lin') });
  // 2. China
  P(ctx, t, b, 760, 460, c => { I.flagCN(c, 0, 0, 1.4); I.chip(c, 30, 170, 0.9, { label: 'NVDA' }); });
  E.cross(ctx, 780, 500, 120, { prog: E.p(t, b + 0.6, 0.35, 'lin') });
  // 3. a trillion dollars
  P(ctx, t, c2, 1210, 520, c => { if (t < d) { I.cash(c, -60, 40, 1.1); I.cash(c, 70, 60, 1.1); I.bag(c, 0, -60, 1.2); } HR(c, t, T(0, 'one trillion'), '$1,000,000,000,000', 0, -200, { sz: 64, c: C.green }); });
  if (t >= d) { K.moneyFly(ctx, t, d, 1210, 560, 10); I.puff(ctx, 1210, 560, 1.4, E.clamp((t - d) / 0.7, 0, 1)); }
  M(ctx, t, 1700, 940, 0.68, { exp: [[a, 'surprised'], [c2, 'worried'], [d, 'shock']], pose: [[a, { point: [300, 450], side: 'L' }], [b, { point: [760, 420], side: 'L' }], [c2, { point: [1150, 450], side: 'L' }], [d, 'panic']], item: [[a, 'stick'], [d, null]], stickSide: 'L' });
}, { zoom: [1.0, 1.03] });

// ---------- L1: Monday comeback, +31% ----------
S(T(1), (ctx, t) => {
  const mon = T(1, 'monday'), back = T(1, 'came back');
  P(ctx, t, mon - 0.2, 330, 330, c => I.calendar(c, 0, 0, 1.5, { month: 'NOV', day: '' }));
  P(ctx, t, mon - 0.2, 330, 330, c => E.txt(c, 'MONDAY', 0, 35, { f: 'kalam', sz: 46 }));
  const w = K.walk(t, T(1, 'the ceo'), -200, 820, back - T(1, 'the ceo') + 0.1);
  E.cast(ctx, 'jensen', w.x, 930, 1.15, { walk: w.walking, exp: t > back ? 'happy' : 'n', pose: t > back ? 'wave' : 'rest' }, t);
  if (t > back) { HR(ctx, t, back, 'BACK!', w.x + 40, 380, { sz: 120, c: C.green, rot: -0.08 }); K.sparkle(ctx, t, w.x - 120, 450); }
  M(ctx, t, 1500, 940, 0.82, { exp: [[0, 'n'], [back, 'shock']], pose: [[0, 'idle'], [back, 'panic']] });
}, { zoom: [1.0, 1.05] });
S(T(1, 'and the stock'), (ctx, t) => {
  const t0 = T(1, 'and the stock'), p31 = T(1, '31%');
  P(ctx, t, t0, 720, 520, c => I.zig(c, 0, 0, 2.2, { prog: E.p(t, t0, 1.2, 'io') }));
  K.big(ctx, t, p31, '+31%', 640, 260, { c: C.green, sz: 190 });
  HR(ctx, t, T(1, 'in one day'), 'in ONE day', 700, 860, { sz: 80, c: E.INK });
  K.confetti(ctx, t, p31 + 0.2, 720, 300);
  M(ctx, t, 1550, 940, 0.82, { exp: [[0, 'surprised'], [p31, 'grin']], pose: [[0, 'idle'], [p31, 'cheer']], jump: p31 });
}, { zoom: [1.02, 1.08], tr: 'slide' });

// ---------- L2: breakup + reunion faster than an Amazon return ----------
S(T(2), (ctx, t) => {
  const t0 = T(2);
  P(ctx, t, t0, 560, 560, c => { I.globe(c, 0, 0, 2.2); });
  P(ctx, t, t0 + 0.4, 560, 330, c => { I.chip(c, 0, 0, 1.2, { label: 'NVIDIA', lsz: 22 }); I.crown(c, 0, -110, 1.1); });
  HR(ctx, t, T(2, 'most valuable'), '#1 most valuable chip company', 560, 830, { sz: 58, c: E.INK });
  M(ctx, t, 1450, 940, 0.82, { exp: 'happy', pose: [[0, 'idle'], [t0 + 0.6, { point: [700, 400], side: 'L' }]], item: 'stick', stickSide: 'L' });
}, { zoom: [1.0, 1.04] });
S(T(2, 'going through'), (ctx, t) => {
  const brk = T(2, 'breakup'), reu = T(2, 'reunion');
  E.cast(ctx, 'jensen', 380, 900, 1.1, { exp: [[0, 'n'], [brk, 'sad'], [reu, 'happy']], pose: [[0, 'rest'], [reu, 'cheer']] }, t);
  P(ctx, t, T(2, 'going through'), 1060, 560, c => { I.chip(c, 0, 0, 1.6, { label: 'NVIDIA', lsz: 22 }); for (const sx of [-1, 1]) { E.circ(c, sx * 22, -10, 13, { fill: '#fff', w: 3 }); c.fillStyle = E.INK; c.beginPath(); c.arc(sx * 22, -8, 5, 0, 7); c.fill(); } });
  const br = t < brk ? 0 : t < reu ? E.p(t, brk, 0.4) : 1 - E.p(t, reu, 0.4);
  P(ctx, t, T(2, 'going through') + 0.2, 720, 420, c => I.heart(c, 0, 0, 1.4, { broken: br }));
  HR(ctx, t, brk, 'breakup', 720, 230, { sz: 70 });
  if (t > reu) { HR(ctx, t, reu, '...reunion!', 720, 640, { sz: 70, c: C.green }); K.sparkle(ctx, t, 720, 420, 1.6); }
}, { zoom: [1.0, 1.04], tr: 'slide' });
S(T(2, 'in less time'), (ctx, t) => {
  const t0 = T(2, 'in less time'), am = T(2, 'return');
  P(ctx, t, t0, 420, 330, c => I.clock(c, 0, 0, 1.4, { spin: true }, t));
  const w = K.walk(t, t0 + 0.2, 150, 760, 2.2);
  E.cast(ctx, 'investor3', w.x, 930, 1.0, { walk: w.walking, pose: 'hold', exp: 'n' }, t);
  I.box(ctx, w.x + 4, 930 - 175, 0.9, { label: 'RETURN', lsz: 22 });
  P(ctx, t, am - 0.3, 1060, 820, c => I.sign(c, 0, -150, 1, { label: 'Returns desk', lsz: 40, w: 160 }));
  M(ctx, t, 1600, 940, 0.78, { exp: 'smirk', pose: 'shrug' });
}, { zoom: [1.0, 1.04] });

// ---------- L3: you'd think it's the drama ----------
S(T(3), (ctx, t) => {
  const dr = T(3, 'drama'), sc = T(3, 'a scandal'), rs = T(3, 'a resignation'), cb = T(3, 'a comeback'), ex = T(3, 'except');
  E.board(ctx, 150, 120, 1060, 640);
  E.chalk(ctx, 'The real story = ', 520, 220, { sz: 72, reveal: E.p(t, T(3) + 0.2, 0.8, 'lin') });
  if (t > dr) E.chalk(ctx, 'the drama?', 930, 220, { sz: 72, c: '#ffe27a', reveal: E.p(t, dr, 0.5, 'lin') });
  [['1. a scandal', sc], ['2. a resignation', rs], ['3. a comeback', cb]].forEach(([s, t0], i) => { if (t > t0) E.chalk(ctx, s, 440, 380 + i * 110, { sz: 64, al: 'left', reveal: E.p(t, t0, 0.5, 'lin') }); });
  E.cross(ctx, 680, 440, 330, { prog: E.p(t, ex + 0.2, 0.5, 'lin'), w: 22 });
  M(ctx, t, 1600, 940, 0.8, { exp: [[0, 'n'], [ex, 'skeptic'], [TE(3, 'isn\'t'), 'smirk']], pose: [[0, 'think'], [ex, 'idle']], tilt: K.headShake(t, ex + 0.3) });
}, { zoom: [1.0, 1.05] });

// ---------- L4: biggest quarter ever ----------
S(T(4), (ctx, t) => {
  const t0 = T(4), bg = T(4, 'biggest'), rev = T(4, '$115.8'), dbl = T(4, 'double');
  const R = E.chartFrame(ctx, 110, 80, 1150, 780, { title: 'Nvidia quarterly revenue', sub: 'Latest quarter vs. the same quarter a year earlier' });
  const bars = K.bars(ctx, t, 200, 200, 980, 520, [
    { label: 'A year earlier', v: 57, vl: '~$57B', t0: t0 + 0.6, c: '#a3d977' },
    { label: 'Latest quarter', v: 115.8, vl: '$115.8B', t0: bg, c: C.nv, vc: C.green }
  ], { max: 125, bw: 230, vsz: 64 });
  E.stamp(ctx, 'RECORD', 940, 160, t, bg + 0.5, { sz: 64, c: C.green });
  if (t > dbl) { E.arrow(ctx, [bars[0].x + 120, bars[0].top - 20], [bars[1].x - 130, bars[1].top + 40], { c: C.red, bend: -80, prog: E.p(t, dbl, 0.5, 'lin') }); HR(ctx, t, dbl + 0.2, '2x+', 640, 270, { sz: 100 }); }
  M(ctx, t, 1600, 940, 0.78, { exp: [[0, 'n'], [bg, 'surprised'], [rev, 'grin']], pose: [[0, 'idle'], [bg, { point: [960, 300], side: 'L' }]], item: [[bg, 'stick']], stickSide: 'L' });
}, { zoom: [1.0, 1.04] });

// ---------- L5: and yet the stock... ----------
S(T(5), (ctx, t) => {
  const t0 = T(5), p38 = T(5, '38%'), oct = T(5, 'october');
  const ch = K.stockChart(ctx, t, 90, 70, 1220, 780, E.p(t, t0, 2.2, 'io'));
  if (t > oct - 0.3) { const hi = ch.at(0.45); E.ring(ctx, hi[0], hi[1], 46, 34, { prog: E.p(t, oct - 0.3, 0.5, 'lin') }); H(ctx, 'October high ~$239', hi[0], hi[1] - 70, { sz: 44 }); }
  if (t > p38) { const hi = ch.at(0.45), lo = ch.at(1.0); E.arrow(ctx, [lo[0] + 40, hi[1]], [lo[0] + 40, lo[1] - 10], { c: C.red, w: 8, prog: E.p(t, p38, 0.5, 'lin') }); E.line(ctx, [[hi[0], hi[1]], [lo[0] + 60, hi[1]]], { w: 3, c: C.red, amp: 0 }); HR(ctx, t, p38 + 0.3, '-38%', lo[0] - 110, (hi[1] + lo[1]) / 2, { sz: 110 }); }
  M(ctx, t, 1640, 940, 0.74, { exp: 'confused', pose: [[0, 'idle'], [p38, 'scratch']] });
}, { zoom: [1.0, 1.04] });
S(T(5, 'at one point'), (ctx, t) => {
  const t0 = T(5, 'at one point'), tw = T(5, '12 times'), ch = T(5, 'cheapest'), y12 = T(5, '2012');
  E.board(ctx, 140, 110, 1100, 620);
  E.chalk(ctx, 'Nvidia this month:', 690, 220, { sz: 64, reveal: E.p(t, t0 + 0.1, 0.6, 'lin') });
  if (t > tw) E.chalk(ctx, '~12x expected earnings', 690, 380, { sz: 92, c: '#ffe27a', reveal: E.p(t, tw, 0.7, 'lin') });
  if (t > ch) E.chalk(ctx, 'cheapest since', 600, 560, { sz: 76, reveal: E.p(t, ch, 0.6, 'lin') });
  if (t > y12) P(ctx, t, y12, 1000, 560, c => I.saleTag(c, 0, 0, 1.2, { label: '2012', lsz: 52 }));
  M(ctx, t, 1600, 940, 0.8, { exp: [[0, 'confused'], [tw, 'surprised'], [y12, 'shock']], pose: [[0, 'idle'], [tw, { point: [1000, 380], side: 'L' }]], item: [[tw, 'stick']], stickSide: 'L' });
}, { zoom: [1.0, 1.05], tr: 'slide' });

// ---------- L6: easy explanations don't work ----------
S(T(6), (ctx, t) => {
  const t0 = T(6), dw = T(6, "don't really");
  const notes = [['The scandal?', 330, -0.06], ['China?', 720, 0.05], ['AI demand drying up?', 1110, -0.03]];
  notes.forEach(([s, x, r], i) => { const f = K.fall(t, dw + 0.2, i); P(ctx, t, t0 + 0.3 + i * 0.45, x, 380 + f.dy, c => K.sticky(c, 0, 0, 1.15, s, { rot: r + f.rot, sz: 48 })); });
  HR(ctx, t, t0, 'the "easy" explanations', 720, 130, { sz: 70, c: E.INK });
  M(ctx, t, 1620, 940, 0.8, { exp: [[0, 'skeptic'], [dw, 'smirk']], pose: [[0, 'think'], [dw, 'shrug']] });
}, { zoom: [1.0, 1.04] });

// ---------- L7: debunk checklist ----------
S(T(7), (ctx, t) => {
  const r1 = T(7), r1b = T(7, 'the ceo is back'), r2 = T(7, "it's not just china"), r2b = T(7, 'because nvidias guidance'), r2c = T(7, 'zero'), r2d = T(7, 'four straight'), r3 = T(7, "and it's not"), r3b = T(7, 'because nvidia just');
  E.rect(ctx, 80, 70, 1360, 820, { fill: '#fffdf5', w: 5, seed: 41 });
  for (let i = 0; i < 9; i++) E.line(ctx, [[110, 170 + i * 85], [1410, 170 + i * 85]], { w: 2, c: '#cfe0f5', amp: 0 });
  E.line(ctx, [[190, 80], [190, 880]], { w: 2.5, c: '#f2a3a3', amp: 0 });
  E.txt(ctx, 'Why is the stock down?', 760, 125, { f: 'kalam', sz: 52 });
  const row = (y, q, t0, tStrike, ans, tA, col) => {
    if (t < t0) return; E.txt(ctx, q, 220, y, { f: 'hand', sz: 60, al: 'left', reveal: E.p(t, t0, 0.5, 'lin') });
    if (t > tStrike) { const w = E.measure(ctx, q, 'hand', 60); E.line(ctx, [[215, y + 2], [215 + w * E.p(t, tStrike, 0.35, 'lin'), y - 4]], { w: 7, c: C.red }); }
    if (t > tA) E.txt(ctx, ans, 560, y + 72, { f: 'marker', sz: 44, c: col || C.green, al: 'left', reveal: E.p(t, tA, 0.6, 'lin') });
  };
  row(240, 'Just the scandal?', r1, r1b, 'the CEO is back', r1b);
  row(450, 'Just China?', r2, r2b, 'guidance assumed $0 China DC revenue', r2b);
  if (t > r2d) for (let i = 0; i < 4; i++) P(ctx, t, r2d + i * 0.15, 870 + i * 130, 600, c => { E.rect(c, -50, -34, 100, 68, { fill: '#fff', w: 4, seed: i }); E.txt(c, 'Q:$0', 0, 2, { f: 'kalam', sz: 30, c: C.red }); });
  row(710, 'AI demand drying up?', r3, r3b, 'outlook RAISED', r3b);
  if (t > r3b) P(ctx, t, r3b + 0.3, 1240, 770, c => I.zig(c, 0, 0, 0.45));
  M(ctx, t, 1680, 940, 0.74, { exp: [[0, 'skeptic'], [r1b, 'n'], [r3b, 'happy']], pose: [[r1, { point: [700, 260], side: 'L' }], [r2, { point: [700, 460], side: 'L' }], [r3, { point: [700, 720], side: 'L' }]], item: 'stick', stickSide: 'L' });
}, { zoom: [1.0, 1.03] });

// ---------- L8: much deeper (iceberg) -> start with China ----------
S(T(8), (ctx, t, lt) => {
  const deep = T(8, 'much deeper'), risk = T(8, 'for the first time');
  const pan = E.p(t, deep, 1.6, 'io') * 430;
  ctx.save(); ctx.translate(0, -pan);
  ctx.fillStyle = '#e8f6ff'; ctx.fillRect(0, -100, 1920, 620);
  ctx.fillStyle = '#2563a8'; ctx.fillRect(0, 520, 1920, 1100);
  E.shape(ctx, [[760, 520], [860, 330], [930, 380], [990, 300], [1080, 520]], { fill: '#f8fdff', w: 5, seed: 3 });
  E.shape(ctx, [[700, 520], [1140, 520], [1290, 760], [1220, 1080], [1000, 1300], [760, 1240], [600, 980], [560, 700]], { fill: '#9fd3f0', w: 5, seed: 4 });
  for (let i = 0; i < 5; i++) E.line(ctx, [[800 + i * 70, 700 + (i % 2) * 120], [840 + i * 70, 800 + (i % 2) * 140]], { w: 3, c: '#5b9bc4' });
  E.line(ctx, [[0, 520], [1920, 520]], { w: 5, c: '#1e4f86' });
  E.mascot(ctx, 900, 330, 0.26, { exp: t > deep ? 'surprised' : 'n', pose: t > deep ? 'down' : 'idle' }, t);
  K.label(ctx, 'the drama', 1250, 330, { sz: 46 });
  if (t > risk) { HR(ctx, t, risk, 'a NEW kind of risk', 920, 1030, { sz: 86, c: '#fff' }); I.qmark(ctx, 700, 880, 0.8, { c: '#fff' }); I.qmark(ctx, 1160, 930, 0.6, { c: '#fff' }); }
  ctx.restore();
}, { zoom: [1, 1], bg: '#e8f6ff' });
S(T(8, 'and to understand'), (ctx, t) => {
  const t0 = T(8, 'and to understand'), ch = T(8, 'with china');
  P(ctx, t, t0, 700, 470, c => { I.globe(c, 0, 0, 3.0); });
  P(ctx, t, ch - 0.3, 760, 330, c => { const b = Math.abs(Math.sin((t - ch) * 5)) * 30 * Math.max(0, 1 - (t - ch) / 1.5); c.translate(0, -b); I.flagCN(c, 0, 0, 1.3); });
  HR(ctx, t, ch, 'Start here: CHINA', 700, 860, { sz: 80 });
  M(ctx, t, 1550, 940, 0.82, { exp: 'serious', pose: [[t0, 'idle'], [ch, { point: [760, 330], side: 'L' }]], item: [[ch, 'stick']], stickSide: 'L' });
}, { zoom: [1.0, 1.06], tr: 'up' });

// ---------- L9: 95% to zero ----------
S(T(9), (ctx, t) => {
  const t0 = T(9), z = T(9, 'to zero'), p95 = T(9, '95%');
  E.cast(ctx, 'jensen', 330, 920, 1.3, { exp: [[0, 'n'], [z, 'sad']], pose: [[0, 'rest'], [p95, 'present']], talk: false }, t);
  E.tag(ctx, 'Jensen Huang • Nvidia CEO', 330, 470, { sz: 34 });
  P(ctx, t, t0, 540, 160, c => K.dateTag(c, '2025', 0, 0));
  const frac = t < z ? 0.95 * E.p(t, p95 - 0.4, 0.6) : 0.95 * (1 - E.p(t, z, 0.6, 'io'));
  P(ctx, t, t0 + 0.4, 1060, 480, c => { I.pie(c, 0, 0, 230, frac, { fill: C.nv }); });
  E.txt(ctx, "Nvidia's China market share", 1060, 160, { f: 'kalam', sz: 46 });
  if (t > p95 - 0.4) H(ctx, t < z ? '95%' : '0%', 1060, 790, { sz: 120, c: t < z ? C.green : C.red });
  M(ctx, t, 1700, 940, 0.62, { exp: [[0, 'n'], [z, 'shock']], pose: [[0, 'idle'], [z, 'facepalm']] });
}, { zoom: [1.0, 1.04] });

// ---------- L10: H20 license, $4.6B -> 0 ----------
S(T(10), (ctx, t) => {
  const t0 = T(10), apr = T(10, 'in april'), lic = T(10, 'requiring a license'), h20 = T(10, 'h20'), des = T(10, 'designed specifically');
  P(ctx, t, apr, 960, 120, c => K.dateTag(c, 'April 2025', 0, 0, { w: 150 }));
  P(ctx, t, apr + 0.2, 360, 560, c => { I.gov(c, 0, 0, 1.5, { eyes: true, look: 1 }); });
  E.txt(ctx, 'U.S. Government', 360, 760, { f: 'hand', sz: 44 });
  P(ctx, t, h20 - 0.2, 1080, 560, c => { I.box(c, 0, 0, 1.8, { label: '' }); I.chip(c, -10, -6, 0.8, { label: 'H20', lsz: 30 }); });
  if (t > des) { P(ctx, t, des, 1080, 300, c => { I.flagCN(c, 30, 0, 0.6); E.txt(c, 'made for China', 0, -100, { f: 'marker', sz: 46, c: C.red }); }); }
  E.stamp(ctx, 'LICENSE REQUIRED', 1080, 600, t, lic + 0.3, { sz: 54 });
  M(ctx, t, 1700, 940, 0.66, { exp: [[0, 'serious'], [lic, 'surprised']], pose: 'idle' });
}, { zoom: [1.0, 1.04] });
S(T(10, 'right before that'), (ctx, t) => {
  const t0 = T(10, 'right before that'), b1 = T(10, '$4.6'), ly = T(10, 'one year later'), zz = T(10, 'not small');
  E.txt(ctx, 'H20 chip sales into China (one quarter)', 680, 110, { f: 'kalam', sz: 52 });
  K.bars(ctx, t, 160, 220, 1040, 540, [
    { label: 'Early 2025', v: 4.6, vl: '$4.6B', t0: b1, c: C.nv },
    { label: 'One year later', v: 0.001, vl: '$0', t0: ly + 0.4, c: C.nv, vc: C.red }
  ], { max: 5.2, bw: 260, vsz: 72 });
  E.stamp(ctx, 'ZERO', 930, 470, t, TE(10, 'zero', 1) - 0.4, { sz: 120 });
  M(ctx, t, 1620, 940, 0.8, { exp: [[0, 'n'], [ly, 'surprised'], [zz, 'shock']], pose: [[0, 'idle'], [b1, { point: [500, 300], side: 'L' }], [ly, { point: [930, 700], side: 'L' }], [zz, 'panic']], item: [[b1, 'stick'], [zz, null]], stickSide: 'L' });
}, { zoom: [1.0, 1.04], tr: 'slide' });

// ---------- L11: Washington opens a door, H200 deal, 25% cut ----------
S(T(11), (ctx, t) => {
  const t0 = T(11), op = T(11, 'opened a door'), cbc = T(11, 'case-by-case'), h2 = T(11, 'h200'), pw = T(11, 'much more powerful'), cc = T(11, 'to chinese customers');
  P(ctx, t, t0, 330, 150, c => K.dateTag(c, 'Jan 2026', 0, 0, { w: 130 }));
  P(ctx, t, t0 + 0.2, 360, 600, c => I.door(c, 0, 0, 1.25, { open: E.p(t, op, 0.8, 'out') }));
  E.txt(ctx, 'Washington', 360, 380, { f: 'kalam', sz: 46 });
  if (t > cbc) { I.netline(ctx, [470, 760], [1280, 760], { t, c: '#94a3b8', w: 6 }); HR(ctx, t, cbc, 'case-by-case path', 860, 830, { sz: 52, c: E.INK }); }
  P(ctx, t, cc, 1380, 640, c => I.flagCN(c, 0, 0, 1.1));
  if (t > h2) { const k = E.p(t, h2, 3.2, 'io'); const x = E.lerp(520, 1180, k); I.chip(ctx, x, 690 - Math.abs(Math.sin(t * 8)) * 12, 1.0, { label: 'H200', lsz: 26 }); if (t > pw) { HR(ctx, t, pw, 'much more powerful', x, 560, { sz: 44 }); } }
  M(ctx, t, 1720, 940, 0.62, { exp: [[0, 'n'], [op, 'surprised']], pose: 'idle' });
}, { zoom: [1.0, 1.04] });
S(T(11, 'the deal'), (ctx, t) => {
  const t0 = T(11, 'the deal'), tr = T(11, 'president trump');
  const meet = E.p(t, t0 + 0.4, 0.8, 'io');
  E.cast(ctx, 'jensen', 560 + meet * 210, 930, 1.2, { pose: [[0, 'rest'], [t0 + 0.4, [17, 6, 70, 80]]], exp: 'happy' }, t);
  E.cast(ctx, 'trump', 1360 - meet * 210, 930, 1.2, { pose: [[0, 'rest'], [t0 + 0.4, [70, 80, 17, 6]]], exp: 'happy' }, t);
  E.tag(ctx, 'Jensen Huang', 560 + meet * 210, 500, { sz: 32 }); if (t > tr - 0.3) E.tag(ctx, 'President Trump', 1360 - meet * 210, 500, { sz: 32 });
  E.stamp(ctx, 'DEAL', 960, 250, t, t0 + 1.2, { sz: 90, c: C.green });
  if (t > t0 + 1.2) K.sparkle(ctx, t, 960, 700, 1.0);
}, { zoom: [1.0, 1.05], tr: 'slide' });
S(T(11, 'the chips were shipped'), (ctx, t) => {
  const t0 = T(11, 'the chips were shipped'), cut = T(11, 'collected');
  P(ctx, t, t0, 260, 560, c => I.factory(c, 0, 0, 1.1, { label: 'Nvidia' }, t));
  P(ctx, t, t0 + 0.2, 960, 520, c => I.flagUS(c, 0, 0, 1.2));
  P(ctx, t, t0 + 0.4, 1640, 520, c => I.flagCN(c, 0, 0, 1.2));
  I.netline(ctx, [380, 700], [1580, 700], { t, w: 6 });
  const k = E.p(t, t0 + 0.5, 3.5, 'lin'); const bx = k < 0.45 ? E.lerp(380, 960, k / 0.45) : k < 0.6 ? 960 : E.lerp(960, 1560, (k - 0.6) / 0.4);
  I.box(ctx, bx, 660, 0.8, { label: 'H200', lsz: 26 });
  if (t > cut) { for (let i = 0; i < 5; i++) { const q = E.clamp((t - cut - i * 0.12) / 0.6, 0, 1); I.coin(ctx, 960 + (i - 2) * 30, E.lerp(660, 880, q), 0.6); } P(ctx, t, cut, 960, 900, c => I.bag(c, 0, 0, 1.1, { label: 'U.S.', lc: '#fff' })); K.big(ctx, t, T(11, '25%'), '25% cut', 960, 300, { sz: 110 }); }
}, { zoom: [1.0, 1.03] });

// ---------- L12: pushing for a long time + podcast ----------
S(T(12), (ctx, t) => {
  const t0 = T(12), lg = T(12, 'long');
  E.line(ctx, [[0, 980], [1920, 560]], { w: 8 });
  const k = (t - t0) * 0.06; const x = 520 + k * 400, y = 980 - (x / 1920) * 420;
  ctx.save(); ctx.translate(x + 200, y - 135); ctx.rotate(t * 0.3); I.boulder(ctx, 0, 0, 1.1); ctx.restore();
  E.txt(ctx, 'Sell to China', x + 200, y - 135, { f: 'kalam', sz: 38 });
  E.cast(ctx, 'jensen', x, y + 10, 1.1, { pose: [52, 92, 52, 92], walk: true, rot: 0.25, exp: 'angry', talk: false }, t);
  HR(ctx, t, lg, 'for a LONG time...', 600, 200, { sz: 80, c: E.INK });
  I.clock(ctx, 1500, 220, 1.0, { spin: true }, t);
}, { zoom: [1.0, 1.04] });
S(T(12, 'in april'), (ctx, t) => {
  const t0 = T(12, 'in april'), hs = T(12, 'he said');
  E.cast(ctx, 'jensen', 380, 930, 1.15, { pose: [17, 6, 45, 120], exp: 'n', talk: t > hs ? 0.9 : false }, t);
  I.headphones(ctx, 380, 602, 1.1);
  I.mic(ctx, 560, 680, 1.0);
  P(ctx, t, t0, 380, 160, c => K.dateTag(c, 'Podcast • April', 0, 0, { w: 170, sz: 36 }));
  E.txt(ctx, 'Dwarkesh Patel podcast', 380, 245, { f: 'hand', sz: 38 });
  if (t > hs) E.quote(ctx, 760, 260, 1040, 'Jensen Huang', 'Conceding the Chinese market “is a disservice to our country.”', t, hs, { sz: 50 });
}, { zoom: [1.0, 1.04], tr: 'slide' });

// ---------- L13: 580,000 chips approved ----------
S(T(13), (ctx, t) => {
  const t0 = T(13), docs = T(13, 'documents'), app = T(13, 'approved'), n = T(13, '580,000');
  HR(ctx, t, t0, 'On paper...', 400, 140, { sz: 80, c: E.INK });
  for (let i = 0; i < 4; i++) P(ctx, t, docs + i * 0.12, 260 + i * 26, 520 - i * 20, c => I.doc(c, 0, 0, 1.6, { title: 'HOUSE COMMITTEE', tsz: 18, rot: -0.1 + i * 0.05, seed: i }));
  E.txt(ctx, 'House committee documents', 330, 790, { f: 'hand', sz: 40 });
  if (t > app - 0.5) { P(ctx, t, app - 0.5, 1640, 220, c => { I.gov(c, 0, 0, 0.8); }); E.txt(ctx, 'Commerce Dept.', 1640, 330, { f: 'hand', sz: 36 }); }
  const cnt = Math.round(E.counter(t, n - 0.6, 1.6, 0, 580000));
  if (t > n - 0.6) { E.txt(ctx, '~' + K.fmt(cnt), 1060, 300, { f: 'marker', sz: 130, c: C.green, stroke: '#fff', sw: 12 }); E.txt(ctx, 'AI chips approved for China', 1060, 410, { f: 'kalam', sz: 46 }); }
  const shown = Math.floor(E.clamp((t - n + 0.4) / 1.6, 0, 1) * 48);
  for (let i = 0; i < shown; i++) I.chip(ctx, 700 + (i % 12) * 62, 520 + Math.floor(i / 12) * 62, 0.38, {});
  E.stamp(ctx, 'APPROVED', 1500, 560, t, app + 0.2, { sz: 64, c: C.green });
}, { zoom: [1.0, 1.04] });

// ---------- L14: China didn't want them ----------
S(T(14), (ctx, t) => {
  const t0 = T(14), dw = T(14, "china didn't"), bj = T(14, 'beijing'), buy = T(14, 'buying them');
  P(ctx, t, t0 + 0.2, 1350, 420, c => I.flagCN(c, 0, 0, 1.6, { face: true, sad: false, look: -1 }));
  E.txt(ctx, 'Beijing', 1350, 620, { f: 'kalam', sz: 48 });
  E.cast(ctx, 'employee', 360, 930, 1.1, { pose: [17, 6, 75, 95], exp: [[0, 'happy'], [dw, 'sad']], talk: false }, t);
  I.box(ctx, 520, 690, 0.8, { label: 'chips', lsz: 26 });
  if (t > dw) { E.bubble(ctx, 1520, 200, 320, 140, 1420, 330, 'no thanks.', { sz: 50 }); }
  if (t > buy - 0.4) { I.crowd(ctx, 760, 930, 0.8, ['trader', 'investor', 'investor2'], t, { gap: 150, extra: { pose: [17, 6, 80, 100], exp: 'happy', talk: false } }); E.tag(ctx, 'Chinese companies', 910, 560, { sz: 32 }); P(ctx, t, buy, 1130, 700, c => I.sign(c, 0, 0, 0.9, { label: 'STOP', fill: '#ef4444', lc: '#fff', w: 100 })); }
}, { zoom: [1.0, 1.04] });
S(T(14, 'chinese customs'), (ctx, t) => {
  const t0 = T(14, 'chinese customs'), ref = T(14, 'refused'), own = T(14, 'own');
  E.line(ctx, [[0, 930], [1920, 930]], { w: 5 });
  E.rect(ctx, 820, 520, 60, 410, { fill: '#9ca3af', w: 5 });
  const bar = E.p(t, t0 + 0.3, 0.4, 'out');
  ctx.save(); ctx.translate(850, 560); ctx.rotate(-Math.PI / 2 * (1 - bar)); for (let i = 0; i < 6; i++) E.rect(ctx, 30 + i * 90, -16, 90, 32, { fill: i % 2 ? '#fff' : '#ef4444', w: 4, seed: i }); ctx.restore();
  E.cast(ctx, 'customs', 1000, 930, 1.1, { pose: 'stop', exp: 'angry', talk: false }, t);
  E.tag(ctx, 'Chinese customs', 1000, 520, { sz: 32 });
  const nb = Math.min(9, Math.floor((t - t0) * 2.5)); for (let i = 0; i < nb; i++) I.box(ctx, 240 + (i % 4) * 130, 880 - Math.floor(i / 4) * 95, 0.85, { label: 'NVDA', lsz: 22 });
  E.stamp(ctx, 'HELD AT BORDER', 470, 380, t, t0 + 1.2, { sz: 56 });
  if (t > ref - 0.2) { P(ctx, t, own, 1560, 420, c => { I.chip(c, 0, 0, 1.5, { fill: C.chinaRed, star: true }); }); HR(ctx, t, own, 'its OWN chips', 1560, 620, { sz: 62 }); }
}, { zoom: [1.0, 1.04], tr: 'slide' });

// ---------- L15: left on read ----------
S(T(15), (ctx, t) => {
  const t0 = T(15), num = T(15, 'number'), rd = T(15, 'left on read');
  I.phone(ctx, 760, 520, 1.95, {}, c => {
    c.fillStyle = '#e5e7eb'; c.fillRect(-94, -176, 188, 46);
    I.heart(c, -55, -152, 0.18); E.txt(c, 'China', 10, -152, { f: 'sans', sz: 22, wt: 600 });
    if (t > num) { E.rect(c, -20, -100, 104, 48, { fill: '#86efac', w: 2.5, seed: 2 }); E.txt(c, 'hey :)', 32, -76, { f: 'sans', sz: 20 }); }
    if (t > num + 0.7) { E.rect(c, -40, -40, 124, 70, { fill: '#86efac', w: 2.5, seed: 3 }); E.txt(c, 'chips?', 22, -12, { f: 'sans', sz: 20 }); E.txt(c, '580k ready', 22, 12, { f: 'sans', sz: 16 }); }
    if (t > rd) E.txt(c, 'Read ✓✓', 60, 50, { f: 'sans', sz: 16, c: '#6b7280' });
  });
  E.cast(ctx, 'employee', 330, 930, 1.1, { pose: [17, 6, 60, 150], exp: [[0, 'happy'], [rd, 'sad']], talk: false }, t);
  if (t > rd) { HR(ctx, t, rd, 'left on read...', 1200, 230, { sz: 70, c: E.INK }); }
  M(ctx, t, 1620, 940, 0.8, { exp: [[0, 'smirk'], [rd, 'awkward']], pose: [[0, 'idle'], [rd, 'facepalm']] });
}, { zoom: [1.0, 1.05] });

// ---------- L16: some sales still got through ----------
S(T(16), (ctx, t) => {
  const t0 = T(16), b24 = T(16, '$2.4'), tot = T(16, 'in total'), pc = T(16, '9.5%');
  P(ctx, t, t0, 300, 600, c => { I.box(c, 0, 0, 1.2, { label: 'NVDA', lsz: 26 }); I.box(c, 140, 30, 1.0, { label: 'NVDA', lsz: 24 }); });
  HR(ctx, t, t0 + 0.3, 'some got through', 330, 380, { sz: 56, c: E.INK });
  if (t > b24 - 0.3) { P(ctx, t, b24 - 0.3, 760, 560, c => I.bag(c, 0, 0, 2.0)); HR(ctx, t, b24, '$2.4B', 760, 780, { sz: 96, c: C.green }); E.txt(ctx, 'licensed Hopper chips, last quarter', 760, 860, { f: 'hand', sz: 36 }); }
  if (t > tot) { P(ctx, t, tot, 1390, 470, c => I.pie(c, 0, 0, 200, 0.095 * E.p(t, pc - 0.3, 0.6), { fill: C.chinaRed })); HR(ctx, t, pc, '~9.5% of revenue', 1390, 740, { sz: 64 }); E.txt(ctx, 'China + Hong Kong customers', 1390, 820, { f: 'hand', sz: 38 }); }
  M(ctx, t, 1770, 940, 0.55, { exp: 'n', pose: 'idle' });
}, { zoom: [1.0, 1.04] });

// ---------- L17: the rules changed again ----------
S(T(17), (ctx, t) => {
  const t0 = T(17), nov = T(17, 'on november'), bar = T(17, 'barred'), rem = T(17, 'remotely');
  const ver = t < t0 + 0.5 ? 'v1' : t < t0 + 1.0 ? 'v2' : 'v3';
  P(ctx, t, t0, 260, 480, c => I.rulebook(c, 0, 0, 1.2, { label: 'RULES', ver }));
  P(ctx, t, nov, 260, 160, c => K.dateTag(c, 'Nov 16', 0, 0));
  P(ctx, t, bar - 0.2, 760, 560, c => { I.dc(c, 0, 0, 1.2, {}); I.globe(c, 110, -110, 0.45); });
  E.txt(ctx, 'foreign data center', 760, 690, { f: 'hand', sz: 40 });
  if (t > bar + 0.3) { I.netline(ctx, [900, 560], [1350, 560], { t, w: 6 }); I.crowd(ctx, 1450, 700, 0.7, ['trader', 'investor2', 'board3'], t, { gap: 130, extra: { exp: 'n', talk: false } }); I.flagCN(ctx, 1720, 380, 0.7); I.cloud(ctx, 1125, 470, 0.7, { label: 'remote' }); }
  E.cross(ctx, 1125, 560, 70, { prog: E.p(t, rem, 0.4, 'lin') });
  if (t > rem) HR(ctx, t, rem, 'BARRED', 1125, 860, { sz: 90 });
}, { zoom: [1.0, 1.04] });
S(T(17, 'and the very next day'), (ctx, t) => {
  const t0 = T(17, 'and the very next day'), ns = T(17, 'no longer');
  P(ctx, t, t0, 330, 170, c => K.dateTag(c, 'Nov 17 • earnings call', 0, 0, { w: 230, sz: 38 }));
  const k = E.p(t, t0 + 0.3, 1.6, 'out'); const x = E.lerp(-200, 760, k) + (t > ns ? Math.sin(t * 30) * 2 : 0);
  I.truck(ctx, x, 700, 1.4, { label: 'NVDA', fill: '#4b5563' }, t < t0 + 1.9 ? t : 0);
  P(ctx, t, t0 + 0.4, 1550, 560, c => I.flagCN(c, 0, 0, 1.3));
  E.line(ctx, [[0, 800], [1920, 800]], { w: 5 });
  E.stamp(ctx, 'NO LONGER SHIPPING', 960, 330, t, ns + 0.3, { sz: 70 });
}, { zoom: [1.0, 1.04], tr: 'slide' });

// ---------- L18: Jefferies estimate, Kress's answer ----------
S(T(18), (ctx, t) => {
  const t0 = T(18), cut = T(18, 'could cut'), r = T(18, '$44');
  E.cast(ctx, 'analyst', 260, 930, 1.15, { pose: [17, 6, 60, 140], exp: 'skeptic', talk: false }, t);
  E.tag(ctx, 'Jefferies estimate', 260, 500, { sz: 32 });
  E.txt(ctx, "Nvidia data center revenue, next year", 1050, 210, { f: 'kalam', sz: 46 });
  P(ctx, t, t0 + 0.3, 1050, 420, c => { E.rect(c, -560, -60, t > r ? 640 : 1120, 120, { fill: C.nv, w: 5, seed: 3 }); });
  if (t > r) { const k = E.p(t, r, 0.6); const q = Math.max(0, t - r - 0.7); ctx.save(); ctx.translate(1370, 420 + 260 * q * q); ctx.rotate(Math.min(0.5, q * 0.4)); E.rect(ctx, -240, -60, 480, 120, { fill: '#ef4444', w: 5, seed: 7 }); E.txt(ctx, 'CUT', 0, 4, { f: 'kalam', sz: 50, c: '#fff' }); ctx.restore(); ctx.save(); ctx.globalAlpha = k; E.line(ctx, [[1130, 340], [1130, 500]], { w: 6, c: C.red, amp: 2 }); ctx.restore(); HR(ctx, t, r + 0.3, '-$44B to -$62B', 1250, 610, { sz: 92 }); }
  if (t > cut) P(ctx, t, cut, 1080, 300, c => I.scissors(c, 0, 0, 0.9, { open: 0.25 + Math.abs(Math.sin(t * 6)) * 0.3 }));
}, { zoom: [1.0, 1.04] });
S(T(18, "kress's answer"), (ctx, t) => {
  const t0 = T(18, "kress's answer"), dem = T(18, 'demand is so far'), top = T(18, 'top line');
  E.cast(ctx, 'kress', 280, 930, 1.2, { pose: [17, 6, 70, 110], exp: 'n', talk: false }, t);
  E.tag(ctx, 'Colette Kress • CFO', 280, 470, { sz: 32 });
  const R = E.chartFrame(ctx, 620, 130, 1180, 640, { title: 'Demand vs. supply', sub: 'As described by Nvidia (conceptual)' });
  const D = [[0, 30], [0.25, 45], [0.5, 62], [0.75, 80], [1, 96]], Sp = [[0, 25], [0.25, 30], [0.5, 37], [0.75, 44], [1, 52]];
  E.series(ctx, R, D, { ymin: 0, ymax: 100, prog: E.p(t, dem, 1.2, 'io'), c: C.green, w: 7 });
  E.series(ctx, R, Sp, { ymin: 0, ymax: 100, prog: E.p(t, dem + 0.3, 1.2, 'io'), c: C.blue, w: 7 });
  if (t > dem + 1.3) { H(ctx, 'demand', 1660, 220, { sz: 46, c: C.green }); H(ctx, 'supply', 1660, 470, { sz: 46, c: C.blue }); E.arrow(ctx, [1560, 450], [1560, 270], { c: C.red, w: 6, prog: E.p(t, dem + 1.3, 0.4, 'lin') }); HR(ctx, t, dem + 1.5, 'so far ahead', 1330, 360, { sz: 52 }); }
  if (t > top) { E.check(ctx, 820, 880, 34, { prog: E.p(t, top, 0.4, 'lin') }); E.txt(ctx, 'new rules: no top-line hit expected', 1240, 880, { f: 'marker', sz: 46, c: C.green, reveal: E.p(t, top, 0.6, 'lin') }); }
}, { zoom: [1.0, 1.03], tr: 'slide' });

// ---------- L19: China never stopped WANTING ----------
S(T(19), (ctx, t) => {
  const t0 = T(19), w = T(19, 'china never');
  if (t < w) { M(ctx, t, 960, 960, 0.95, { exp: 'serious', pose: 'pointUpR' }); HR(ctx, t, t0 + 0.3, 'the part that matters most', 960, 140, { sz: 74, c: E.INK }); return; }
  P(ctx, t, w, 1180, 420, c => { E.rect(c, -110, 60, 220, 220, { fill: '#e5e7eb', w: 5 }); I.chip(c, 0, -30, 1.4, { label: 'NVIDIA', lsz: 22 }); K.sparkle(c, t, 0, -30, 1.8); });
  I.crowd(ctx, 220, 930, 0.95, ['trader', 'investor2', 'board2', 'customs', 'fan'], t, { gap: 150, extra: { exp: 'happy', pose: [17, 6, 80, 120], talk: false } });
  for (let i = 0; i < 5; i++) { const q = ((t - w) * 0.7 + i * 0.2) % 1; ctx.save(); ctx.globalAlpha = 1 - q; I.heart(ctx, 220 + i * 145, 560 - q * 150, 0.35); ctx.restore(); }
  P(ctx, t, w, 520, 150, c => I.flagCN(c, 0, 0, 0.9));
  HR(ctx, t, T(19, 'wanting'), 'still WANTING', 1180, 820, { sz: 80 });
  M(ctx, t, 1700, 940, 0.62, { exp: 'n', pose: { point: [1180, 400], side: 'L' }, item: 'stick', stickSide: 'L' });
}, { zoom: [1.0, 1.04] });

// ---------- L20: Reuters, Huaqiangbei, IDC ----------
S(T(20), (ctx, t) => {
  const t0 = T(20), n150 = T(20, '150'), b32 = T(20, '$3.2'), rs = T(20, 'restricted');
  for (let i = 0; i < 9; i++) P(ctx, t, n150 - 0.2 + i * 0.08, 380 + (i % 3) * 120 + (i > 5 ? 60 : 0), 600 - Math.floor(i / 3) * 70, c => I.doc(c, 0, 0, 1.0, { title: ['NOTICE', 'CONTRACT', 'REPORT'][i % 3], tsz: 18, rot: (E.rand(i, 3) - 0.5) * 0.5, seed: i }));
  E.txt(ctx, 'Reuters investigation', 500, 130, { f: 'kalam', sz: 50 });
  HR(ctx, t, n150, '150+ notices, contracts, reports', 520, 860, { sz: 50, c: E.INK });
  if (t > b32) { P(ctx, t, b32, 1150, 520, c => I.bag(c, 0, 0, 1.8)); HR(ctx, t, b32 + 0.2, '~$3.2B in AI projects', 1150, 740, { sz: 52, c: C.green }); }
  if (t > rs) P(ctx, t, rs, 1150, 290, c => { I.chip(c, 0, 0, 0.9); I.lock(c, 50, 40, 0.55); });
  M(ctx, t, 1680, 940, 0.74, { exp: 'skeptic', pose: [17, 6, 60, 150], item: 'mag' });
}, { zoom: [1.0, 1.04] });
S(T(20, "in shenzhen's"), (ctx, t) => {
  const t0 = T(20, "in shenzhen's"), tr = T(20, 'traders'), bm = T(20, 'black-market');
  P(ctx, t, t0, 760, 210, c => I.sign(c, 0, 0, 1, { label: 'Huaqiangbei market • Shenzhen', lsz: 40, w: 340, fill: '#fee2e2' }));
  E.rect(ctx, 380, 640, 760, 60, { fill: '#a16207', w: 5 }); E.line(ctx, [[420, 700], [420, 900]], { w: 8 }); E.line(ctx, [[1100, 700], [1100, 900]], { w: 8 });
  for (let i = 0; i < 6; i++) I.chip(ctx, 460 + i * 110, 610, 0.42, {});
  E.cast(ctx, 'trader', 760, 640, 0.85, { pose: [17, 6, 60, 150], exp: 'smirk', talk: false }, t);
  if (t > tr) E.bubble(ctx, 1000, 260 + 120, 220, 110, 830, 420, 'psst...', { sz: 44 });
  if (t > bm) { P(ctx, t, bm, 1450, 520, c => I.saleTag(c, 0, 0, 1.3, { label: '$'.repeat(1 + Math.min(4, Math.floor((t - bm) * 2.5))), fill: '#fef08a', lsz: 46 })); HR(ctx, t, bm + 0.3, 'black-market prices ↑', 1450, 740, { sz: 56 }); I.zig(ctx, 1460, 280, 0.6); }
}, { zoom: [1.0, 1.05], tr: 'slide' });
S(T(20, 'idc estimates'), (ctx, t) => {
  const t0 = T(20, 'idc estimates'), p = T(20, '34%');
  E.txt(ctx, 'AI accelerator shipments into China, H1', 780, 130, { f: 'kalam', sz: 50 });
  P(ctx, t, t0 + 0.2, 640, 520, c => I.pie(c, 0, 0, 260, 0.34 * E.p(t, p - 0.2, 0.8), { fill: C.nv }));
  HR(ctx, t, p, 'Nvidia: ~34%', 1180, 470, { sz: 100, c: C.green });
  E.txt(ctx, 'IDC estimate', 1180, 590, { f: 'hand', sz: 42 });
  M(ctx, t, 1680, 940, 0.66, { exp: 'surprised', pose: { point: [800, 450], side: 'L' }, item: 'stick', stickSide: 'L' });
}, { zoom: [1.0, 1.04], tr: 'slide' });

// ---------- L21: training on banned chips somewhere ----------
S(T(21), (ctx, t) => {
  const t0 = T(21), sw = T(21, 'somewhere'), tc = T(21, 'according to'), gb = T(21, 'grace blackwell'), ban = T(21, 'banned'), out = T(21, 'possibly');
  P(ctx, t, t0, 330, 560, c => { I.building(c, 0, 0, 1.4, { fill: '#b91c1c' }); });
  E.txt(ctx, 'Chinese AI labs', 330, 800, { f: 'hand', sz: 42 });
  P(ctx, t, t0 + 0.4, 600, 760, c => I.robot(c, 0, 0, 0.9, {}, t));
  if (t > sw) for (let i = 0; i < 3; i++) I.qmark(ctx, 560 + i * 70, 380 - i * 30, 0.5 + i * 0.1);
  if (t > tc) E.doc(ctx, 820, 110, 960, 400, { source: 'TechCrunch', title: "China's leading AI models", lines: [{ text: 'show evidence of being trained on Grace Blackwell chips', hl: [C.hlY, gb - 0.3] }] }, t);
  if (t > ban) { P(ctx, t, ban, 1060, 700, c => I.chip(c, 0, 0, 1.2, { label: 'GB', lsz: 30, fill: '#9ca3af' })); E.stamp(ctx, 'BANNED for China', 1060, 700, t, ban + 0.3, { sz: 46 }); }
  if (t > out) { P(ctx, t, out, 1580, 720, c => { I.dc(c, 0, 0, 0.9); }); I.netline(ctx, [700, 740], [1470, 740], { t }); HR(ctx, t, out + 0.2, 'outside China?', 1580, 870, { sz: 50 }); }
}, { zoom: [1.0, 1.04] });

// ---------- L22: demand is there, can't legally collect ----------
S(T(22), (ctx, t) => {
  const t0 = T(22), leg = T(22, 'legally');
  P(ctx, t, t0, 1300, 640, c => { I.bag(c, -80, 0, 1.6); I.bag(c, 90, 20, 1.4); I.cash(c, 0, 120, 1.0); });
  HR(ctx, t, t0 + 0.3, 'demand: still there', 1300, 330, { sz: 64, c: C.green });
  P(ctx, t, leg - 0.3, 960, 700, c => I.fence(c, 0, 0, 1.3));
  E.txt(ctx, 'U.S. export rules', 960, 520, { f: 'kalam', sz: 44 });
  E.cast(ctx, 'employee', 520, 930, 1.1, { pose: [17, 6, 85, 90], exp: [[0, 'happy'], [leg, 'sad']], talk: false }, t);
  E.tag(ctx, 'Nvidia', 520, 530, { sz: 32 });
  M(ctx, t, 230, 940, 0.62, { exp: [[0, 'n'], [leg, 'awkward']], pose: [[0, 'idle'], [leg, 'shrug']] });
}, { zoom: [1.0, 1.04] });

// ---------- L23: the man at the center ----------
S(T(23), (ctx, t) => {
  const t0 = T(23), man = T(23, 'the man'), st = T(23, 'the story');
  ctx.fillStyle = '#1f1a17'; ctx.fillRect(0, 0, 1920, 1080);
  I.stage(ctx, 960, 760, 1.6, { open: E.p(t, t0 + 0.2, 2.0, 'io') });
  if (t > man - 0.5) { I.spot(ctx, 960, 600, 420, 520); E.cast(ctx, 'jensen', 960, 930, 1.15, { exp: [[0, 'n'], [st, 'worried']], talk: false }, t); }
  if (t > man) E.tag(ctx, "the man at the center of Nvidia's China strategy", 960, 140, { sz: 42 });
  if (t > st) for (let i = 0; i < 6; i++) { const a = (t - st) * 1.4 + i * Math.PI / 3; const r = 330; ctx.save(); ctx.translate(960 + Math.cos(a) * r, 600 + Math.sin(a) * r * 0.45); ctx.rotate(Math.sin(a) * 0.3); E.rect(ctx, -70, -48, 140, 96, { fill: '#f5f5f0', w: 4, seed: i }); E.txt(ctx, 'NEWS', 0, -20, { f: 'serif', sz: 24 }); for (let j = 0; j < 3; j++) E.line(ctx, [[-50, 6 + j * 14], [50, 6 + j * 14]], { w: 2, c: '#999', amp: 0 }); ctx.restore(); }
}, { zoom: [1.0, 1.1], bg: '#1f1a17' });
})();
