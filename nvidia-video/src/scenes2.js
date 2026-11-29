// Scenes for script lines 24-45 (the scandal -> resignation -> panic -> comeback -> the business)
(function () {
'use strict';
const E = window.E, C = E.C, I = E.icon, K = window.K;
const { T, TE, M, P, H, HR } = K;
const S = E.shot;
const news = (c, i, title) => { E.rect(c, -110, -75, 220, 150, { fill: '#f7f7f2', w: 4, seed: i + 3 }); E.txt(c, title || 'NEWS', 0, -46, { f: 'serif', sz: 26 }); E.line(c, [[-90, -26], [90, -26]], { w: 2, c: '#555', amp: 0 }); E.rect(c, -90, -12, 70, 60, { fill: '#d4d4d8', w: 2, seed: i }); for (let j = 0; j < 4; j++) E.line(c, [[-10, -6 + j * 16], [90, -6 + j * 16]], { w: 2, c: '#999', amp: 0.5 }); };
const tv = (c, x, y, s, label, t) => { c.save(); c.translate(x, y); c.scale(s, s); E.rect(c, -170, -115, 340, 230, { fill: '#1f2937', w: 6, seed: 3 }); c.fillStyle = Math.sin(t * 9) > 0 ? '#fca5a5' : '#fde68a'; c.fillRect(-150, -96, 300, 190); E.txt(c, label, 0, 0, { f: 'kalam', sz: 60, c: C.red }); E.line(c, [[-60, 115], [-90, 160]], { w: 6 }); E.line(c, [[60, 115], [90, 160]], { w: 6 }); c.restore(); };

// ---------- L24: the reports ----------
S(T(24), (ctx, t) => {
  const t0 = T(24), nyt = T(24, 'new york times'), pl = T(24, 'personal life');
  P(ctx, t, t0, 330, 150, c => K.dateTag(c, 'Late October', 0, 0, { w: 160 }));
  for (let i = 0; i < 5; i++) P(ctx, t, nyt + i * 0.25, 420 + (i % 3) * 230, 420 + Math.floor(i / 3) * 190, c => news(c, i), { rot: (E.rand(i, 2) - 0.5) * 0.4 });
  E.txt(ctx, 'New York Times reports', 640, 800, { f: 'kalam', sz: 50 });
  E.cast(ctx, 'jensen', 1450, 930, 1.2, { exp: [[0, 'n'], [pl, 'worried']], pose: [[0, 'rest'], [pl, 'cross']], talk: false }, t);
  if (t > pl) for (let i = 0; i < 3; i++) { const f = (Math.sin(t * 7 + i * 2) + 1) / 2; if (f > 0.8) { ctx.save(); ctx.globalAlpha = (f - 0.8) * 4; ctx.fillStyle = '#fff59d'; ctx.beginPath(); ctx.arc(1250 + i * 200, 380 + i * 40, 70, 0, 7); ctx.fill(); ctx.restore(); } }
}, { zoom: [1.0, 1.04] });
S(T(24, 'first'), (ctx, t) => {
  const t0 = T(24, 'first'), rel = T(24, 'relationship'), rep = T(24, 'reported to him');
  E.cast(ctx, 'jensen', 560, 560, 0.9, { exp: 'awkward', talk: false }, t);
  E.tag(ctx, 'Jensen', 560, 600, { sz: 30 });
  E.line(ctx, [[560, 640], [560, 700], [1100, 700], [1100, 740]], { w: 5, sharp: true, prog: E.p(t, t0 + 0.2, 0.6, 'lin') });
  P(ctx, t, t0 + 0.6, 1100, 1000, c => E.cast(c, 'board4', 0, -60, 0.8, { exp: 'n', talk: false, seed: 300 }, t));
  if (t > t0 + 0.6) E.tag(ctx, 'Nvidia executive', 1100, 600, { sz: 30 });
  P(ctx, t, rel, 830, 400, c => I.heart(c, 0, 0, 0.9));
  if (t > rep) { HR(ctx, t, rep, 'reported to him', 1100, 300, { sz: 56 }); P(ctx, t, rep + 0.3, 1400, 280, c => { E.line(c, [[0, -60], [0, 80]], { w: 6 }); E.shape(c, [[0, -60], [90, -35], [0, -10]], { fill: '#ef4444', w: 4 }); }); }
  M(ctx, t, 1700, 940, 0.62, { exp: [[0, 'surprised'], [rep, 'skeptic']], pose: 'idle' });
}, { zoom: [1.0, 1.04], tr: 'slide' });
S(T(24, 'then'), (ctx, t) => {
  const t0 = T(24, 'then'), sep = T(24, 'separate affair'), bw = T(24, 'businesswoman'), intel = T(24, 'u.s. intelligence'), spy = T(24, 'chinese spy');
  E.cast(ctx, 'jensen', 420, 930, 1.15, { exp: [[0, 'awkward'], [spy, 'worried']], talk: false }, t);
  if (t > sep) P(ctx, t, sep, 720, 420, c => I.heart(c, 0, 0, 0.9, { fill: '#f472b6' }));
  if (t > bw - 0.3) { P(ctx, t, bw - 0.3, 1050, 930, c => E.cast(c, 'spy', 0, 0, 1.15, { exp: 'n', hat: 'fedora', talk: false }, t)); E.tag(ctx, 'a businesswoman', 1050, 470, { sz: 32 }); }
  if (t > intel) { P(ctx, t, intel, 1550, 330, c => { I.gov(c, 0, 0, 0.9, { eyes: true, look: -1 }); }); E.txt(ctx, 'U.S. intelligence officials', 1550, 470, { f: 'hand', sz: 34 }); E.txt(ctx, '(reportedly)', 1550, 510, { f: 'hand', sz: 30, c: '#6b7280' }); }
  if (t > spy) { HR(ctx, t, spy, 'Chinese spy?', 1450, 690, { sz: 84 }); P(ctx, t, spy, 1250, 760, c => I.mag(c, 0, 0, 0.9)); }
  M(ctx, t, 1760, 940, 0.5, { exp: [[0, 'surprised'], [spy, 'shock']], pose: 'idle' });
}, { zoom: [1.0, 1.04] });

// ---------- L25: Megaspeed + DOJ (low pitch) ----------
S(T(25), (ctx, t) => {
  const t0 = T(25), ms = T(25, 'megaspeed'), sg = T(25, 'singapore-based'), acc = T(25, 'got access'), doj = T(25, 'the justice department'), crim = T(25, 'criminal investigation'), exp = T(25, 'export control');
  ctx.fillStyle = '#eceff3'; ctx.fillRect(0, 0, 1920, 1080);
  HR(ctx, t, t0, 'it gets more complicated...', 520, 110, { sz: 62, c: E.INK });
  E.cast(ctx, 'spy', 250, 930, 1.05, { exp: 'n', hat: 'fedora', talk: false }, t);
  if (t > ms) E.tag(ctx, 'executive at Megaspeed', 250, 500, { sz: 30 });
  P(ctx, t, ms, 620, 600, c => { I.building(c, 0, 0, 1.2, { fill: '#475569' }); });
  if (t > ms) E.txt(ctx, 'Megaspeed', 620, 800, { f: 'kalam', sz: 46 });
  if (t > sg) { P(ctx, t, sg, 620, 290, c => I.cloud(c, 0, 0, 0.9, { label: 'Singapore cloud co.', lsz: 24 })); }
  if (t > acc) for (let i = 0; i < 4; i++) { const q = E.clamp((t - acc - i * 0.25) / 0.8, 0, 1); I.chip(ctx, E.lerp(-80, 560 + i * 20, E.ease.out(q)), 600 + (i - 1.5) * 60, 0.45); }
  if (t > doj) { P(ctx, t, doj, 1300, 560, c => { I.gov(c, 0, 0, 1.3); }); E.txt(ctx, 'Justice Department', 1300, 735, { f: 'kalam', sz: 44 }); P(ctx, t, doj + 0.4, 1560, 640, c => I.gavel(c, 0, 0, 0.9)); }
  E.stamp(ctx, 'CRIMINAL INVESTIGATION', 1300, 300, t, crim, { sz: 52 });
  if (t > exp) HR(ctx, t, exp, 'potential export-control violations', 1240, 850, { sz: 50 });
}, { zoom: [1.0, 1.04], vignette: 0.45, bg: '#eceff3' });

// ---------- L26: to be fair ----------
S(T(26), (ctx, t) => {
  const t0 = T(26), hc = T(26, "hasn't concluded"), tr = T(26, 'according to'), ag = T(26, 'attorney general'), ne = T(26, 'no evidence');
  P(ctx, t, t0, 620, 520, c => I.scale(c, 0, 0, 1.6, { tilt: Math.sin(t * 1.5) * 0.08, labels: ['spy?', 'not spy?'] }));
  HR(ctx, t, t0 + 0.2, 'to be fair...', 620, 140, { sz: 70, c: E.INK });
  E.stamp(ctx, 'NOT CONCLUDED', 620, 760, t, hc + 0.3, { sz: 54, c: '#475569' });
  if (t > tr) { E.cast(ctx, 'trump', 1250, 930, 1.05, { pose: [17, 6, 60, 150], exp: 'n', talk: false }, t); E.tag(ctx, 'President Trump', 1250, 520, { sz: 30 }); }
  if (t > ag) { E.rect(ctx, 1390, 160, 470, 300, { fill: '#fffbeb', w: 4, seed: 5 }); E.txt(ctx, 'Per Trump, the AG confirmed:', 1625, 220, { f: 'hand', sz: 34 }); }
  if (t > ne) { E.txt(ctx, 'no evidence Huang', 1625, 310, { f: 'marker', sz: 46, c: C.green }); E.txt(ctx, 'broke the law', 1625, 370, { f: 'marker', sz: 46, c: C.green }); }
  M(ctx, t, 180, 940, 0.55, { exp: 'serious', pose: 'think' });
}, { zoom: [1.0, 1.04] });

// ---------- L27: national security question ----------
S(T(27), (ctx, t) => {
  const t0 = T(27), race = T(27, 'ai race'), ns = T(27, 'national security');
  E.rect(ctx, 80, 120, 1760, 300, { fill: '#e7e5e4', w: 5, seed: 2 });
  for (let i = 0; i < 3; i++) E.line(ctx, [[80, 220 + i * 100], [1840, 220 + i * 100]], { w: 3, c: '#fff', amp: 0 });
  E.txt(ctx, 'THE AI RACE', 960, 90, { f: 'kalam', sz: 52 });
  const k = (t - t0) * 260; const xs = [600, 420, 300];
  [[C.nv, 'NVDA'], ['#94a3b8', ''], ['#cbd5e1', '']].forEach(([col, lab], i) => I.chip(ctx, 200 + ((xs[i] + k * (1 - i * 0.18)) % 1500), 170 + i * 100, 0.5, { fill: col, label: lab, lsz: 18 }));
  if (t > race) P(ctx, t, race, 1700, 270, c => { E.line(c, [[0, -120], [0, 120]], { w: 6 }); for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) { c.fillStyle = (a + b) % 2 ? '#111' : '#fff'; c.fillRect(4 + a * 22, -120 + b * 22, 22, 22); } });
  if (t > ns - 1.2) { E.cast(ctx, 'jensen', 700, 940, 1.1, { exp: [[0, 'n'], [ns, 'worried']], talk: false }, t); }
  if (t > ns) { P(ctx, t, ns, 1100, 700, c => I.shield(c, 0, 0, 1.4, { fill: '#1d4ed8', q: true })); HR(ctx, t, ns + 0.2, 'national security question', 1100, 930, { sz: 56 }); }
  M(ctx, t, 1700, 940, 0.55, { exp: [[0, 'n'], [ns, 'worried']], pose: 'idle' });
}, { zoom: [1.0, 1.04] });

// ---------- L28: Trump urged him to fight; resignation ----------
S(T(28), (ctx, t) => {
  const t0 = T(28), call = T(28, 'called huang'), fight = T(28, 'fight');
  P(ctx, t, t0, 960, 150, c => E.txt(c, 'New York Times report', 0, 0, { f: 'kalam', sz: 48 }));
  E.cast(ctx, 'trump', 420, 930, 1.15, { pose: [17, 6, 30, -160], exp: 'n', talk: false }, t);
  E.cast(ctx, 'jensen', 1500, 930, 1.15, { pose: [30, -160, 17, 6], exp: [[0, 'n'], [fight, 'worried']], talk: false }, t);
  if (t > call) { I.netline(ctx, [520, 560], [1400, 560], { t, c: '#94a3b8' }); for (const x of [470, 1450]) { ctx.save(); ctx.translate(x, 600); ctx.rotate(0.3); E.rect(ctx, -16, -34, 32, 68, { fill: '#222', w: 3 }); ctx.restore(); } }
  if (t > fight) { P(ctx, t, fight, 960, 430, c => { E.circ(c, -60, 0, 55, { fill: '#ef4444', w: 5 }); E.circ(c, 60, 0, 55, { fill: '#ef4444', w: 5 }); }); HR(ctx, t, fight, 'urged him to fight for his job', 960, 680, { sz: 54 }); }
}, { zoom: [1.0, 1.04] });
S(T(28, "he didn't"), (ctx, t) => {
  const t0 = T(28, "he didn't"), n12 = T(28, 'on november'), pres = T(28, 'president,'), ceo = T(28, 'ceo,'), bm = T(28, 'board member'), ei = T(28, 'effective'), y33 = T(28, 'after 33');
  HR(ctx, t, t0, "He didn't.", 330, 130, { sz: 80, c: E.INK });
  P(ctx, t, n12, 330, 270, c => K.dateTag(c, 'Nov 12', 0, 0));
  E.shape(ctx, [[680, 120], [1300, 120], [1300, 820], [680, 820]], { fill: '#fffdf5', w: 5, seed: 8 });
  E.txt(ctx, 'RESIGNATION', 990, 190, { f: 'serif', sz: 48 });
  [['President', pres], ['CEO', ceo], ['Board member', bm]].forEach(([s, tt], i) => { if (t > tt - 0.2) { E.txt(ctx, s, 760, 320 + i * 120, { f: 'hand', sz: 64, al: 'left' }); E.cross(ctx, 1200, 320 + i * 120, 36, { prog: E.p(t, tt + 0.2, 0.3, 'lin'), w: 10 }); } });
  E.stamp(ctx, 'EFFECTIVE IMMEDIATELY', 990, 720, t, ei, { sz: 46 });
  const w = K.walk(t, y33 - 0.4, 1520, 2150, 3.5);
  E.cast(ctx, 'jensen', w.x, 930, 1.05, { exp: 'sad', walk: w.walking, pose: 'hold', talk: false }, t);
  I.box(ctx, w.x, 930 - 165, 0.7, { label: '' });
  if (t > y33) K.big(ctx, t, y33, 'after 33 years', 1560, 260, { sz: 80, c: E.INK });
  M(ctx, t, 230, 940, 0.62, { exp: [[0, 'surprised'], [ei, 'sad']], pose: 'idle' });
}, { zoom: [1.0, 1.03], tr: 'slide' });

// ---------- L29: interim CEO, first-ever chair ----------
S(T(29), (ctx, t) => {
  const t0 = T(29), int = T(29, 'interim'), hj = T(29, 'harvey jones'), y93 = T(29, '1993'), ch = T(29, 'first-ever chair');
  E.cast(ctx, 'kress', 420, 930, 1.2, { exp: [[0, 'n'], [int, 'surprised']], pose: [[0, 'rest'], [int, 'cheer']], talk: false }, t);
  E.tag(ctx, 'Colette Kress', 420, 450, { sz: 34 });
  E.txt(ctx, 'CFO', 420, 380, { f: 'kalam', sz: 56 }); if (t > int) { E.line(ctx, [[370, 380], [470, 380]], { w: 7, c: C.red }); HR(ctx, t, int, 'INTERIM CEO', 420, 300, { sz: 70, c: C.green }); }
  if (t > hj - 0.3) { E.cast(ctx, 'jones', 1250, 930, 1.2, { exp: [[0, 'n'], [ch, 'happy']], talk: false }, t); E.tag(ctx, 'Harvey Jones', 1250, 450, { sz: 34 }); }
  if (t > y93) P(ctx, t, y93, 1250, 300, c => K.dateTag(c, 'on the board since 1993', 0, 0, { w: 250, sz: 36 }));
  if (t > ch) { P(ctx, t, ch, 1560, 860, c => { I.chair(c, 0, 0, 1.2, { label: 'CHAIR', fill: '#7c3aed' }); I.crown(c, 0, -200, 0.8); }); HR(ctx, t, ch + 0.3, 'first-ever chair', 1560, 560, { sz: 52 }); }
}, { zoom: [1.0, 1.04] });

// ---------- L30: panic ----------
S(T(30), (ctx, t) => {
  const t0 = T(30);
  ctx.fillStyle = '#c0392b'; ctx.fillRect(0, 0, 1920, 1080);
  for (let i = 0; i < 3; i++) I.fire(ctx, 300 + i * 650, 900, 1.6 + i * 0.2, {}, t + i);
  ['investor', 'investor2', 'investor3', 'trader', 'fan'].forEach((n, i) => { const x = ((t - t0) * (i % 2 ? 380 : -340) + i * 400 + 3000) % 2100 - 100; E.cast(ctx, n, x, 860, 0.85, { pose: 'panic', exp: 'shock', walk: true, flip: i % 2 === 1, talk: false }, t); });
  E.txt(ctx, 'PANIC', 960, 220, { f: 'marker', sz: 180, c: '#fff', stroke: E.INK, sw: 12, rot: Math.sin(t * 20) * 0.03 });
}, { zoom: [1.0, 1.06], bg: '#c0392b', shakeAt: 0 });
S(T(30, "nvidia's stock"), (ctx, t) => {
  const t0 = T(30, "nvidia's stock"), p14 = T(30, '14%'), b4 = T(30, 'below 4'), since = T(30, 'first time since');
  const R = E.chartFrame(ctx, 90, 70, 1260, 800, { title: 'Nvidia market value', sub: 'Nov 12, intraday (illustrative)', ymax: 4.8, ymin: 3.6, grid: 4, yfmt: v => '$' + v.toFixed(1) + 'T', xlabels: ['open', 'morning', 'midday'] });
  const data = [[0, 4.55], [0.1, 4.4], [0.2, 4.2], [0.3, 4.05], [0.38, 3.92], [0.45, 3.9], [0.55, 4.0], [0.7, 4.05], [0.85, 4.1], [1, 4.12]];
  E.series(ctx, R, data, { ymin: 3.6, ymax: 4.8, prog: E.p(t, t0, 4.0, 'out'), c: C.red, w: 7 });
  const y4 = E.ptAt(R, 0, 4.0, { ymin: 3.6, ymax: 4.8 })[1];
  ctx.save(); ctx.setLineDash([16, 12]); ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(R.px, y4); ctx.lineTo(R.px + R.pw, y4); ctx.stroke(); ctx.restore();
  E.txt(ctx, '$4 trillion', R.px + R.pw - 10, y4 - 26, { f: 'kalam', sz: 36, al: 'right' });
  K.big(ctx, t, p14, 'down as much as 14%', 760, 330, { sz: 76 });
  if (t > b4) { const p = E.ptAt(R, 0.42, 3.9, { ymin: 3.6, ymax: 4.8 }); E.ring(ctx, p[0], p[1], 60, 40, { prog: E.p(t, b4, 0.5, 'lin') }); }
  if (t > since) HR(ctx, t, since, 'first time since 2025', 760, 790, { sz: 56, c: E.INK });
  M(ctx, t, 1650, 940, 0.74, { exp: 'worried', pose: [[t0, 'idle'], [p14, 'panic']] });
}, { zoom: [1.0, 1.04], tr: 'slide' });
S(T(30, 'bloomberg'), (ctx, t) => {
  const t0 = T(30, 'bloomberg'), held = T(30, 'if those losses'), lg = T(30, 'largest one-day'), ev = T(30, 'ever');
  E.doc(ctx, 120, 150, 1100, 560, { source: 'Bloomberg', title: 'If the losses held through the close...', tsz: 46, lines: [{ text: "it would have been the largest one-day wipeout for any stock, ever.", hl: [C.hlO, lg], bold: true }], bsz: 42 }, t);
  P(ctx, t, held, 1530, 420, c => { I.zig(c, 0, 0, 0.9, { down: true }); });
  if (t > ev) K.big(ctx, t, ev, 'EVER', 1450, 760, { sz: 150 });
}, { zoom: [1.0, 1.05] });

// ---------- L31: clawed back; NVDA 13.6x vs UPS 14.1x ----------
S(T(31), (ctx, t) => {
  const t0 = T(31), fw = T(31, 'forward earnings'), n = T(31, '13.6'), u = T(31, 'ups');
  if (t < fw) {
    P(ctx, t, t0, 700, 500, c => I.zig(c, 0, 0, 1.6, { prog: E.p(t, t0, 1.2, 'io') }));
    P(ctx, t, t0 + 0.8, 1100, 260, c => I.hand(c, 0, 0, 1.2, { rot: 2.6 }));
    HR(ctx, t, t0 + 0.5, 'clawed some back', 700, 830, { sz: 70, c: C.green });
  } else {
    E.txt(ctx, 'Forward price / earnings', 700, 120, { f: 'kalam', sz: 56 });
    K.bars(ctx, t, 200, 220, 1000, 560, [
      { label: 'Nvidia', v: 13.6, vl: '13.6x', t0: n - 0.2, c: C.nv },
      { label: 'UPS', v: 14.1, vl: '14.1x', t0: u - 0.1, c: '#8b5a2b' }
    ], { max: 16, bw: 260, vsz: 70 });
    if (t > u + 0.6) { I.truck(ctx, 1500, 360, 0.75, { label: 'UPS', lsz: 40 }, t); I.chip(ctx, 1500, 640, 0.9, { label: 'NVDA', lsz: 22 }); }
  }
  M(ctx, t, 1680, 940, 0.66, { exp: [[0, 'happy'], [fw, 'skeptic'], [u, 'shock']], pose: 'idle' });
}, { zoom: [1.0, 1.04] });

// ---------- L32: valued below the delivery company ----------
S(T(32), (ctx, t) => {
  const t0 = T(32), dl = T(32, 'the company that delivers'), wr = T(32, 'wrong house');
  P(ctx, t, t0, 330, 400, c => { I.brain(c, 0, 0, 1.6); });
  E.txt(ctx, 'the brains of AI', 330, 560, { f: 'kalam', sz: 46 });
  if (t > dl - 0.5) { const k = E.p(t, dl - 0.5, 2.5, 'out'); I.truck(ctx, E.lerp(-250, 1050, k), 800, 1.1, { label: 'UPS' }, k < 1 ? t : 0); }
  P(ctx, t, dl, 1450, 760, c => I.house(c, 0, 0, 1.4));
  P(ctx, t, dl + 0.4, 1780, 790, c => I.house(c, 0, 0, 1.0, { fill: '#bfdbfe' }));
  if (t > wr - 0.5) { P(ctx, t, wr - 0.3, 1600, 860, c => I.box(c, 0, 0, 0.6)); E.cast(ctx, 'fan', 1780, 940, 0.7, { exp: 'confused', pose: 'shrug', talk: false }, t); HR(ctx, t, wr, 'wrong house!', 1500, 470, { sz: 70 }); }
  if (t > dl - 0.5) { E.arrow(ctx, [520, 420], [760, 620], { c: C.red, w: 7, prog: E.p(t, dl - 0.5, 0.5, 'lin') }); HR(ctx, t, dl - 0.3, 'valued BELOW', 840, 420, { sz: 60 }); }
}, { zoom: [1.0, 1.03] });

// ---------- L33: it got political ----------
S(T(33), (ctx, t) => {
  const t0 = T(33), sun = T(33, 'on sunday'), sb = T(33, 'scott bessent'), wc = T(33, 'wholesale cleaning');
  HR(ctx, t, t0, 'it got POLITICAL', 960, 110, { sz: 80, c: E.INK });
  P(ctx, t, t0 + 0.2, 330, 560, c => I.capitol(c, 0, 0, 1.4));
  P(ctx, t, sun, 330, 250, c => K.dateTag(c, 'Sunday', 0, 0));
  P(ctx, t, sb - 0.3, 1450, 600, c => I.building(c, 0, 0, 1.4, { fill: '#2f3b2f' }));
  E.txt(ctx, 'NVIDIA', 1450, 820, { f: 'kalam', sz: 44, c: C.nvDark });
  if (t > sb - 0.3) { E.cast(ctx, 'bessent', 960, 930, 1.15, { exp: 'serious', pose: [17, 6, 40, 70], talk: false }, t); E.tag(ctx, 'Treasury Sec. Scott Bessent', 960, 480, { sz: 30 }); }
  if (t > wc) { I.broom(ctx, 1090, 760, 0.9); P(ctx, t, wc, 780, 860, c => I.bucket(c, 0, 0, 0.8)); HR(ctx, t, wc + 0.2, '"wholesale cleaning"', 1450, 260, { sz: 54 }); }
}, { zoom: [1.0, 1.04] });
S(T(33, 'the very next day'), (ctx, t) => {
  const t0 = T(33, 'the very next day'), q1 = T(33, 'learned'), q2 = T(33, 'would certainly');
  E.cast(ctx, 'trump', 330, 930, 1.2, { exp: 'n', pose: [17, 6, 70, 120], talk: false }, t);
  I.podium(ctx, 520, 830, 0.9, { label: '' });
  P(ctx, t, t0, 330, 160, c => K.dateTag(c, 'Next day', 0, 0));
  if (t > q1 - 0.2) E.quote(ctx, 760, 150, 1050, 'President Trump', 'Huang had “learned a big lesson”', t, q1 - 0.2, { sz: 50, accent: '#1d4ed8' });
  if (t > q2 - 0.2) E.quote(ctx, 760, 520, 1050, null, 'He “would certainly not mind” if he came back', t, q2 - 0.2, { sz: 50, accent: '#1d4ed8', hlc: C.hlG });
}, { zoom: [1.0, 1.04], tr: 'slide' });

// ---------- L34: earnings call: board won't reinstate; Huang's post ----------
S(T(34), (ctx, t) => {
  const t0 = T(34), num = T(34, 'the numbers'), hj = T(34, 'harvey jones'), q = T(34, 'does not intend');
  P(ctx, t, t0, 330, 140, c => K.dateTag(c, 'Nov 17 • earnings call', 0, 0, { w: 230, sz: 38 }));
  E.cast(ctx, 'kress', 280, 900, 1.0, { exp: 'n', pose: 'hold', talk: false }, t);
  I.doc(ctx, 285, 700, 0.6, { title: 'Q3', tsz: 20, money: true });
  E.cast(ctx, 'jones', 620, 900, 1.0, { exp: 'serious', pose: [17, 6, 70, 120], talk: t > q ? 0.8 : false }, t);
  I.mic(ctx, 760, 760, 0.7);
  E.tag(ctx, 'Colette Kress', 280, 470, { sz: 28 }); E.tag(ctx, 'Harvey Jones', 620, 470, { sz: 28 });
  if (t < hj) HR(ctx, t, num, 'before the numbers...', 1300, 400, { sz: 60, c: E.INK });
  if (t > q - 0.3) E.quote(ctx, 880, 260, 960, 'Harvey Jones, Nvidia board', 'The board “does not intend to reinstate Jensen as CEO.”', t, q - 0.3, { sz: 48, accent: C.red });
}, { zoom: [1.0, 1.04] });
S(T(34, 'that same day'), (ctx, t) => {
  const t0 = T(34, 'that same day'), hon = T(34, 'honored');
  E.cast(ctx, 'jensen', 360, 930, 1.2, { exp: 'happy', pose: [17, 6, 30, -150], talk: false }, t);
  I.phone(ctx, 1000, 520, 1.9, {}, c => {
    E.circ(c, -66, -140, 18, { fill: '#e9c09a', w: 3 }); E.txt(c, 'Jensen Huang', -40, -146, { f: 'sans', sz: 17, wt: 600, al: 'left' }); E.txt(c, 'same day', -40, -124, { f: 'sans', sz: 13, c: '#6b7280', al: 'left' });
    if (t > hon - 0.4) { const L = ['...would be', '“honed to answer', 'these calls”', 'and return.']; L[1] = '“honored to answer'; L.forEach((s, i) => { if (i === 1 || i === 2) E.hl(c, -82, -86 + i * 34 - 14, 168, 30, C.hlY, E.p(t, hon + i * 0.2, 0.4, 'lin')); E.txt(c, s, -80, -86 + i * 34, { f: 'sans', sz: 16, al: 'left' }); }); }
    E.line(c, [[-80, 70], [80, 70]], { w: 2, c: '#e5e7eb', amp: 0 }); I.heart(c, -60, 100, 0.15); E.txt(c, 'shared', 20, 100, { f: 'sans', sz: 15, c: '#6b7280' });
  });
  HR(ctx, t, t0, 'Huang posted:', 1000, 90, { sz: 60, c: E.INK });
  M(ctx, t, 1650, 940, 0.74, { exp: [[0, 'surprised'], [hon, 'skeptic']], pose: 'idle' });
}, { zoom: [1.0, 1.04], tr: 'slide' });

// ---------- L35: the pressure builds ----------
S(T(35), (ctx, t) => {
  const t0 = T(35), pet = T(35, 'a petition'), emp = T(35, 'employees'), inv = T(35, 'investors'), em = T(35, 'even elon');
  P(ctx, t, t0, 260, 260, c => I.gauge(c, 0, 0, 1.2, { v: E.clamp(0.2 + (t - t0) * 0.12, 0, 0.97), label: 'PRESSURE' }));
  const sigs = t < pet ? 0 : Math.min(6, Math.floor((t - pet) * 1.6));
  P(ctx, t, pet, 900, 470, c => { I.clipboard(c, 0, 0, 1.6, { title: 'PETITION', tsz: 30, sigs }); E.txt(c, 'backing Huang', 0, -78, { f: 'hand', sz: 26 }); });
  if (t > emp) { E.cast(ctx, 'employee', 400, 930, 0.95, { exp: 'happy', pose: 'present', talk: false }, t); E.tag(ctx, 'employees', 400, 530, { sz: 30 }); }
  if (t > inv) { E.cast(ctx, 'investor', 600, 930, 0.95, { exp: 'happy', pose: 'present', talk: false }, t); E.tag(ctx, 'investors', 600, 600, { sz: 30 }); }
  if (t > em - 0.4) { const w = K.walk(t, em - 0.4, 2100, 1450, 0.9); M(ctx, t, w.x, 940, 0.72, { exp: [[0, 'n'], [em + 0.6, 'wink']], pose: [[0, 'idle'], [em + 0.5, { point: [1000, 560], side: 'L' }]], item: [[em + 0.5, 'pen']], walk: w.walking }); if (t > em + 0.3) HR(ctx, t, em + 0.3, '...even Elon Musk!', 1450, 220, { sz: 64 }); }
}, { zoom: [1.0, 1.04] });
S(T(35, 'trump was still'), (ctx, t) => {
  const t0 = T(35, 'trump was still'), sun = T(35, 'sunday night'), jd = T(35, 'vice president'), bm = T(35, 'board members');
  E.cast(ctx, 'trump', 300, 930, 1.05, { pose: [17, 6, 30, -160], exp: 'n', talk: false }, t);
  if (t < jd - 0.3) HR(ctx, t, t0 + 0.2, 'still calling for his reinstatement', 960, 360, { sz: 60, c: E.INK });
  ctx.save(); ctx.translate(345, 610); ctx.rotate(0.3); E.rect(ctx, -14, -30, 28, 60, { fill: '#222', w: 3 }); ctx.restore();
  P(ctx, t, sun - 0.2, 300, 200, c => { K.dateTag(c, 'Sunday night', 0, 0, { w: 150 }); E.circ(c, 190, -10, 34, { fill: '#fde68a', w: 4 }); E.circ(c, 206, -20, 30, { fill: '#fff', w: 0 }); });
  if (t > jd - 0.3) {
    I.table(ctx, 1200, 760, 820);
    ['board1', 'board2', 'board3', 'board4'].forEach((n, i) => E.cast(ctx, n, 930 + i * 180, 700, 0.75, { exp: 'n', talk: false }, t));
    E.cast(ctx, 'vance', 620, 930, 1.05, { exp: 'serious', pose: [17, 6, 60, 110], talk: false }, t);
    E.tag(ctx, 'VP JD Vance (reportedly)', 620, 520, { sz: 30 });
    if (t > bm) HR(ctx, t, bm, 'made the case to the board', 1300, 260, { sz: 54 });
  }
}, { zoom: [1.0, 1.04], tr: 'slide' });
S(T(35, 'and the stock kept'), (ctx, t) => {
  const t0 = T(35, 'and the stock kept'), ten = T(35, 'in the ten days'), tr = T(35, 'a trillion');
  const ch = K.stockChart(ctx, t, 90, 70, 1220, 780, 0.83 + 0.13 * E.p(t, t0, 3.0, 'io'), { c: C.red, sub: 'Illustrative • the 10 days after the resignation' });
  if (t > ten) { const a = ch.at(0.83), b = ch.at(0.96); E.line(ctx, [[a[0], 820], [b[0], 820]], { w: 5, c: C.red }); HR(ctx, t, ten, '10 days', (a[0] + b[0]) / 2, 790, { sz: 46 }); }
  if (t > tr - 0.4) { K.big(ctx, t, tr - 0.4, '-$1 TRILLION+', 640, 260, { sz: 110 }); K.moneyFly(ctx, t, tr, 640, 470, 8); }
  M(ctx, t, 1650, 940, 0.74, { exp: [[0, 'worried'], [tr, 'shock']], pose: [[0, 'idle'], [tr, 'facepalm']] });
}, { zoom: [1.0, 1.04] });

// ---------- L36: unanimous U-turn ----------
S(T(36), (ctx, t) => {
  const t0 = T(36), n23 = T(36, 'november 23rd'), same = T(36, 'the same board'), un = T(36, 'unanimously');
  P(ctx, t, t0, 960, 120, c => K.dateTag(c, 'Monday, Nov 23', 0, 0, { w: 200, sz: 44 }));
  I.table(ctx, 960, 800, 1200);
  ['board1', 'board2', 'jones', 'board3', 'board4'].forEach((n, i) => {
    const x = 520 + i * 220; const yes = t > un + i * 0.06;
    E.cast(ctx, n, x, 760, 0.85, { exp: yes ? 'happy' : 'serious', pose: t > same ? 'holdUp' : 'rest', talk: false }, t);
    if (t > same) { const flip = t > un + i * 0.06 ? Math.min(1, (t - un - i * 0.06) / 0.25) : 0; const showYes = flip >= 0.5; ctx.save(); ctx.translate(x, 330); ctx.scale(Math.max(0.05, Math.abs(Math.cos(flip * Math.PI))), 1); E.rect(ctx, -80, -50, 160, 100, { fill: showYes ? '#bbf7d0' : '#fecaca', w: 5, seed: i }); E.txt(ctx, showYes ? 'YES' : 'NO', 0, 4, { f: 'kalam', sz: 58, c: showYes ? C.green : C.red }); ctx.restore(); }
  });
  E.stamp(ctx, 'UNANIMOUS', 960, 820, t, un + 0.2, { sz: 90, c: C.green, fill: '#fff' });
}, { zoom: [1.0, 1.05], shakeAt: T(36, 'unanimously') });

// ---------- L37: the board's statement ----------
S(T(37), (ctx, t) => {
  const t0 = T(37), q = T(37, 'senior levels'), nr = T(37, 'no national');
  E.doc(ctx, 120, 110, 1150, 720, { source: "Nvidia board statement", lines: [
    { text: 'The board received input from', bold: false },
    { text: '“senior levels of the United States government”', bold: true, hl: [C.hlY, q] },
    { text: 'and is confident his return poses', gap: 0 },
    { text: 'no national security risk.', bold: true, hl: [C.hlG, nr] }
  ], bsz: 40 }, t);
  P(ctx, t, nr, 1550, 470, c => I.shield(c, 0, 0, 1.6, { fill: C.green, check: true }));
  if (t > q) P(ctx, t, q, 1550, 200, c => I.flagUS(c, 0, 0, 0.8));
}, { zoom: [1.0, 1.04] });

// ---------- L38: "represented at the board" ----------
S(T(38), (ctx, t) => {
  const t0 = T(38), ask = T(38, 'called into'), q = T(38, 'basically');
  E.cast(ctx, 'trump', 380, 930, 1.2, { exp: 'n', pose: [17, 6, 40, 110], talk: false }, t);
  for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(560 + i * 40, 560 + i * 60); ctx.rotate(-0.9 - i * 0.15); E.line(ctx, [[0, 0], [0, 140]], { w: 7 }); E.rect(ctx, -16, -26, 32, 40, { fill: '#374151', w: 4 }); ctx.restore(); }
  if (t > ask) HR(ctx, t, ask, 'Did you call into the board meeting?', 1150, 160, { sz: 48, c: '#475569' });
  if (t > q - 0.2) E.quote(ctx, 820, 300, 1000, 'President Trump', '“Basically, I was represented at the board.”', t, q - 0.2, { sz: 54, accent: '#1d4ed8' });
}, { zoom: [1.0, 1.05] });

// ---------- L39: the translation ----------
S(T(39), (ctx, t) => {
  const t0 = T(39), no = T(39, 'the board said'), wh = T(39, 'the white house'), yes = T(39, 'and the board decided'), too = T(39, 'yes too');
  HR(ctx, t, t0, 'The translation:', 960, 100, { sz: 66, c: E.INK });
  P(ctx, t, no, 330, 480, c => { I.table(c, 0, 120, 320); E.cast(c, 'jones', 0, 120, 0.8, { exp: 'serious', pose: 'holdUp', talk: false }, t); E.rect(c, -80, -330, 160, 100, { fill: '#fecaca', w: 5 }); E.txt(c, 'NO', 0, -278, { f: 'kalam', sz: 60, c: C.red }); });
  E.txt(ctx, 'the board', 330, 820, { f: 'kalam', sz: 44 });
  P(ctx, t, wh, 960, 520, c => { I.whitehouse(c, 0, 0, 1.0); E.rect(c, -80, -260, 160, 100, { fill: '#bbf7d0', w: 5 }); E.txt(c, 'YES', 0, -208, { f: 'kalam', sz: 60, c: C.green }); });
  E.txt(ctx, 'the White House', 960, 820, { f: 'kalam', sz: 44 });
  P(ctx, t, yes, 1590, 480, c => { I.table(c, 0, 120, 320); E.cast(c, 'jones', 0, 120, 0.8, { exp: 'awkward', pose: 'holdUp', talk: false }, t); E.rect(c, -90, -330, 180, 100, { fill: '#bbf7d0', w: 5 }); E.txt(c, '...yes', 0, -278, { f: 'kalam', sz: 56, c: C.green }); });
  if (t > yes) E.txt(ctx, 'the board, again', 1590, 820, { f: 'kalam', sz: 44 });
}, { zoom: [1.0, 1.03] });

// ---------- L40: breakup post, couples photo ----------
S(T(40), (ctx, t) => {
  const t0 = T(40), cp = T(40, 'then posting'), d11 = T(40, 'eleven days'), nb = T(40, 'acting like');
  I.phone(ctx, 520, 500, 1.85, {}, c => { E.txt(c, '@nvidia_ceo', -80, -150, { f: 'sans', sz: 16, wt: 600, al: 'left' }); c.fillStyle = '#f1f5f9'; c.fillRect(-90, -128, 180, 180); I.heart(c, 0, -40, 0.7, { broken: 1 }); E.txt(c, "it's over.", -80, 80, { f: 'sans', sz: 18, al: 'left' }); });
  E.txt(ctx, 'Day 1', 520, 110, { f: 'kalam', sz: 46 });
  if (t > cp) {
    I.phone(ctx, 1180, 500, 1.85, {}, c => { E.txt(c, '@nvidia_ceo', -80, -150, { f: 'sans', sz: 16, wt: 600, al: 'left' }); c.fillStyle = '#fef9c3'; c.fillRect(-90, -128, 180, 180); E.cast(c, 'jensen', -35, 40, 0.42, { exp: 'happy', talk: false }, t); I.chip(c, 45, -10, 0.45, { label: '' }); I.heart(c, 5, -95, 0.22); E.txt(c, 'us again <3', -80, 80, { f: 'sans', sz: 18, al: 'left' }); });
    HR(ctx, t, d11, '11 days later', 1180, 110, { sz: 56 });
  }
  M(ctx, t, 1700, 940, 0.72, { exp: [[0, 'smirk'], [nb, 'laugh']], pose: [[0, 'idle'], [nb, 'shrug']] });
}, { zoom: [1.0, 1.04] });

// ---------- L41: the market noticed ----------
S(T(41), (ctx, t) => {
  const t0 = T(41), j = T(41, '31%'), ft = T(41, 'according to'), b952 = T(41, '$952');
  const rise = E.p(t, t0 + 0.3, 2.5, 'in') * 600;
  I.rocket(ctx, 520, 760 - rise, 1.3, {}, t);
  K.big(ctx, t, j, '+31%', 520, 220, { sz: 170, c: C.green });
  if (t > ft) { E.txt(ctx, 'Financial Times analysis', 1300, 180, { f: 'kalam', sz: 46 }); P(ctx, t, ft + 0.2, 1300, 540, c => I.bag(c, 0, 0, 2.4)); for (let i = 0; i < 6; i++) { const q = ((t - ft) * 0.8 + i / 6) % 1; I.bill(ctx, E.lerp(1800, 1300, q), E.lerp(300 + i * 60, 540, q), 0.55, { rot: q * 3 }); } }
  if (t > b952 - 0.3) { const v = Math.round(E.counter(t, b952 - 0.3, 1.2, 0, 952)); E.txt(ctx, '$' + v + 'B won back', 1300, 830, { f: 'marker', sz: 80, c: C.green, stroke: '#fff', sw: 10 }); }
  M(ctx, t, 1760, 940, 0.55, { exp: 'grin', pose: 'cheer', jump: j });
}, { zoom: [1.0, 1.05] });

// ---------- L42: the whole market ----------
S(T(42), (ctx, t) => {
  const t0 = T(42), sev = T(42, 'seven days'), sp = T(42, 'push the'), cor = T(42, 'correction');
  HR(ctx, t, t0, "it wasn't just Nvidia", 960, 100, { sz: 66, c: E.INK });
  for (let i = 0; i < 7; i++) P(ctx, t, sev - 0.4 + i * 0.15, 220 + i * 160, 330, c => { E.rect(c, -62, -70, 124, 140, { fill: '#fff', w: 4, seed: i }); E.rect(c, -62, -70, 124, 30, { fill: '#ef4444', w: 4, seed: i + 9 }); E.txt(c, 'day ' + (i + 1), 0, -54, { f: 'kalam', sz: 22, c: '#fff' }); E.arrow(c, [0, -20], [0, 50], { c: C.red, w: 8, head: 24 }); });
  if (t > sp) P(ctx, t, sp, 760, 720, c => { E.rect(c, -150, -60, 300, 110, { fill: '#fff', w: 5 }); E.txt(c, 'S&P 500', 0, -2, { f: 'kalam', sz: 60 }); });
  if (t > cor) { P(ctx, t, cor, 1350, 640, c => I.sign(c, 0, 0, 1.2, { label: 'CORRECTION', fill: '#fde047', lsz: 44, w: 190 })); E.arrow(ctx, [930, 720], [1150, 690], { c: C.red, prog: E.p(t, cor, 0.4, 'lin') }); }
}, { zoom: [1.0, 1.04] });
S(T(42, 'on the day'), (ctx, t) => {
  const t0 = T(42, 'on the day'), nq = T(42, '6.6%'), tr = T(42, 'trump even'), pr = T(42, 'probably');
  P(ctx, t, t0, 330, 200, c => I.clock(c, 0, 0, 1.0, {}, t));
  E.txt(ctx, 'early afternoon', 330, 320, { f: 'hand', sz: 40 });
  P(ctx, t, nq - 0.4, 620, 540, c => { E.rect(c, -220, -90, 440, 180, { fill: '#fff', w: 5 }); E.txt(c, 'Nasdaq', 0, -40, { f: 'kalam', sz: 50 }); E.txt(c, '+6.6%', 0, 40, { f: 'marker', sz: 90, c: C.green }); });
  if (t > tr - 0.3) { E.cast(ctx, 'trump', 1350, 930, 1.15, { exp: 'n', pose: 'think', talk: false }, t); if (t > pr - 0.4) E.bubble(ctx, 1640, 300, 380, 200, 1420, 520, ['market decline', '“probably”', 'affected it'], { sz: 40 }); E.tag(ctx, 'President Trump', 1350, 510, { sz: 30 }); }
}, { zoom: [1.0, 1.04], tr: 'slide' });

// ---------- L43: not over ----------
S(T(43), (ctx, t) => {
  const t0 = T(43), inv = T(43, 'independent investigation'), com = T(43, 'national security and'), cco = T(43, 'chief compliance');
  HR(ctx, t, t0, "this story isn't over...", 960, 90, { sz: 66, c: E.INK });
  P(ctx, t, inv - 0.2, 330, 420, c => { I.mag(c, 0, 0, 1.6); });
  if (t > inv) { E.txt(ctx, 'independent investigation', 330, 650, { f: 'kalam', sz: 40 }); E.rect(ctx, 150, 700, 360, 40, { w: 4, seed: 2 }); ctx.fillStyle = C.nv; ctx.fillRect(156, 706, 348 * (0.25 + 0.2 * ((t - inv) % 2) / 2), 28); E.txt(ctx, 'still running...', 330, 790, { f: 'hand', sz: 36 }); }
  if (t > com - 0.3) { P(ctx, t, com - 0.3, 960, 450, c => { I.shield(c, 0, -60, 1.3, { fill: '#1d4ed8', check: true }); }); E.txt(ctx, 'NEW: National Security &', 960, 640, { f: 'kalam', sz: 38 }); E.txt(ctx, 'Export Control Committee', 960, 690, { f: 'kalam', sz: 38 }); }
  if (t > cco - 0.3) P(ctx, t, cco - 0.3, 1580, 470, c => { E.rect(c, -200, -230, 400, 420, { fill: '#fef3c7', w: 5, seed: 4 }); E.txt(c, 'NOW HIRING', 0, -170, { f: 'marker', sz: 58, c: C.red }); E.txt(c, 'Chief', 0, -70, { f: 'kalam', sz: 52 }); E.txt(c, 'Compliance', 0, -10, { f: 'kalam', sz: 52 }); E.txt(c, 'Officer', 0, 50, { f: 'kalam', sz: 52 }); E.cast(c, 'lawyer', 0, 180, 0.32, { talk: false }, t); });
}, { zoom: [1.0, 1.04] });
S(T(43, 'and huang is'), (ctx, t) => {
  const t0 = T(43, 'and huang is'), three = T(43, 'three house'), d1 = T(43, 'december 1st'), gc = T(43, 'general counsel');
  P(ctx, t, t0, 1220, 520, c => I.capitol(c, 0, 0, 2.0));
  if (t > three) for (let i = 0; i < 3; i++) P(ctx, t, three + i * 0.2, 960 + i * 260, 830, c => { E.rect(c, -100, -40, 200, 80, { fill: '#fff', w: 4, seed: i }); E.txt(c, 'Committee ' + (i + 1), 0, 2, { f: 'kalam', sz: 30 }); });
  P(ctx, t, d1 - 0.4, 260, 250, c => I.calendar(c, 0, 0, 1.2, { month: 'DEC', day: '1' }));
  const w = K.walk(t, t0 + 0.3, 200, 560, 2.5);
  E.cast(ctx, 'jensen', w.x, 930, 1.0, { exp: 'serious', walk: w.walking, talk: false }, t);
  if (t > gc - 0.3) { P(ctx, t, gc - 0.3, 260, 620, c => { E.cast(c, 'lawyer', 0, 300, 0.75, { exp: 'serious', talk: false }, t); I.briefcase(c, 60, 230, 0.5); }); K.dateTag(ctx, 'Dec 2: general counsel', 300, 960 - 60, { w: 220, sz: 34 }); }
}, { zoom: [1.0, 1.04], tr: 'slide' });

// ---------- L44: recap ----------
S(T(44), (ctx, t) => {
  const t0 = T(44), lc = T(44, 'nvidia lost china'), lceo = T(44, 'lost its ceo'), back = T(44, 'got its ceo'), st = T(44, 'and the stock');
  E.board(ctx, 120, 90, 1180, 760);
  const rows = [['Lost China', lc, false], ['Lost its CEO', lceo, false], ['Got its CEO back', back, true]];
  rows.forEach(([s, tt, ok], i) => { if (t > tt) { E.chalk(ctx, s, 260, 230 + i * 150, { sz: 76, al: 'left', reveal: E.p(t, tt, 0.4, 'lin') }); if (ok) E.check(ctx, 1080, 230 + i * 150, 44, { prog: E.p(t, tt + 0.4, 0.3, 'lin'), c: '#86efac' }); else E.cross(ctx, 1080, 230 + i * 150, 40, { prog: E.p(t, tt + 0.4, 0.3, 'lin'), c: '#fca5a5', w: 10 }); } });
  if (t > st) { E.chalk(ctx, 'Stock: STILL ~38% below October', 710, 720, { sz: 64, c: '#ffe27a', reveal: E.p(t, st, 0.8, 'lin') }); }
  M(ctx, t, 1620, 940, 0.78, { exp: [[0, 'serious'], [st, 'confused']], pose: [[0, { point: [800, 300], side: 'L' }], [st, { point: [800, 720], side: 'L' }]], item: 'stick', stickSide: 'L' });
}, { zoom: [1.0, 1.04] });

// ---------- L45: missing the business ----------
S(T(45), (ctx, t) => {
  const t0 = T(45), mi = T(45, 'missing'), biz = T(45, 'the actual business');
  tv(ctx, 520, 430, 1.2, 'DRAMA!', t);
  ['investor', 'investor2', 'board4', 'trader'].forEach((n, i) => E.cast(ctx, n, 300 + i * 150, 960, 0.8, { exp: 'surprised', talk: false, rot: 0 }, t));
  if (t > biz - 0.4) {
    I.spot(ctx, 1350, 380, 340, 420);
    P(ctx, t, biz - 0.4, 1350, 620, c => { E.rect(c, -200, -110, 400, 220, { fill: '#a16207', w: 6, seed: 3 }); E.rect(c, -200, -150, 400, 60, { fill: '#ca8a04', w: 6, seed: 4 }); E.rect(c, -30, -60, 60, 50, { fill: C.gold, w: 4 }); I.cash(c, -110, -170, 0.8); I.coin(c, 120, -170, 0.9); I.chip(c, 20, -200, 0.6); });
    HR(ctx, t, biz, 'THE ACTUAL BUSINESS', 1350, 250, { sz: 66, c: C.green });
  }
  M(ctx, t, 1760, 940, 0.62, { exp: [[0, 'skeptic'], [biz, 'happy']], pose: [[0, 'idle'], [mi, { point: [1350, 600], side: 'L' }]], item: [[mi, 'stick']], stickSide: 'L' });
}, { zoom: [1.0, 1.04] });
})();
