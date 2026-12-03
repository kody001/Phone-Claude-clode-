// Storyboard part 3: lines 89-124 (valuations, lockups, Facebook 2012, SpaceX unlocks, 2026 IPOs, the debate, ending)
import { M, St, Shot, Txt, Pr, Logo, Bub, Arr, Fx, Chart, Bars, scene, A, D, P, COL, FONT, INK,
  L, E, w, CAST, nar, peek, shot, big, note, st, board, pie, stamp, qmarks, moneyRain, tagArrow, cross, say, NIGHT, hline, card } from './kit.js';
import { clamp, ease, lerp, W, H } from './core.js';
import { drawStick } from './stick.js';

const crowdAt = (x, y, n, at, o = {}) => Fx((ctx, t) => {
  for (let i = 0; i < n; i++) drawStick(ctx, { id: 'c' + i + (o.seed || ''), hair: ['spiky', 'long', 'bald', 'curly', 'side', 'messy', 'afro', 'bun'][i % 8], hairColor: ['#222', '#7a4b22', '#000', '#c9a13b', '#333', '#5a3b1f', '#111', '#a0522d'][i % 8], skin: [COL.skin, COL.skin2, COL.skin3, COL.skin4][i % 4], shirt: o.shirts ? ['#ffa94d', '#74c0fc', '#b2f2bb', '#fcc2d7'][i % 4] : null },
    { x: x + i * (o.gap ?? 110), y, s: o.s ?? 0.62, t: t + i * 0.7, expr: o.expr ?? 'neutral', armL: o.arms?.[0], armR: o.arms?.[1] });
}, { at, anim: o.anim ?? 'pop', x: x + n * (o.gap ?? 110) / 2, y: y - 100, ...o });

export const partC = () => [
  // 89 SpaceX went public at nearly 1.8 TRILLION.
  scene(L(89, -0.1), [
    Logo('spacex', { at: L(89, -0.1), x: 960, y: 250, h: 80, maxW: 720 }),
    big('$1.8 TRILLION', w(89, 'one'), { x: 960, y: 520, size: 190, color: COL.dgreen }),
    note('value at the IPO', w(89, 'trillion'), { x: 960, y: 700, size: 64, color: COL.gray }),
    crowdAt(560, 1010, 8, w(89, 'trillion'), { expr: 'sad', s: 0.5, gap: 100 }),
    note("regular people's starting point", w(89, 'trillion', 0.4), { x: 960, y: 820, size: 50, color: COL.red }),
  ]),
  // 90 Anthropic valuations: $61.5B -> $183B -> ~$1T -> ~$1.5T
  scene(L(90, -0.15), [
    Logo('anthropic', { at: L(90, -0.15), x: 520, y: 110, h: 54, maxW: 420 }),
    Bars({ at: w(90, 'march'), box: [160, 230, 1120, 700], max: 1600, labelSize: 40, valueSize: 58,
      bars: [[w(90, 'sixty'), 61.5, 'Mar 2025', COL.blue, '$61.5B'], [w(90, 'hundred'), 183, 'Sep 2025', COL.blue, '$183B'], [w(90, 'nearly'), 965, 'May 2026', COL.purple, '~$1T'], [w(90, 'roughly'), 1500, 'IPO', COL.green, '~$1.5T']] }),
    shot('anthropic_seriesE', w(90, 'march'), { box: [1180, 60, 700, 420], f: 'h0', z: 1, hl: [[0, w(90, 'sixty')]], out: w(90, 'six', -0.05), border: true }),
    shot('anthropic_seriesF', w(90, 'months'), { box: [1180, 60, 700, 420], f: 'h0', z: 1, hl: [[0, w(90, 'hundred')]], out: w(90, 'may', -0.05) }),
    shot('tc_seriesH', w(90, 'may'), { box: [1180, 60, 700, 460], f: 'h0', z: 1, hl: [[0, w(90, 'nearly')]], out: w(90, 'roughly', -0.05) }),
    nar({ at: w(90, 'roughly', -0.2), x: 1600, s: 0.7, anim: 'slideR', pose: { e: 'awe', l: 'point' } }),
  ]),
  // 91 That's about TWENTY-FOUR times... in under two years. And almost all of it happened... before you could buy a single share.
  scene(L(91, -0.1), [
    big('24x', L(91, 0.3), { x: 560, y: 420, size: 300, color: COL.green, rot: -0.08 }),
    note('in under 2 years', w(91, 'under'), { x: 560, y: 650, size: 72 }),
    Pr('padlock', { at: w(91, 'before'), x: 1100, y: 460, s: 1.6, anim: 'drop' }),
    note('all while PRIVATE', w(91, 'before', 0.2), { x: 1100, y: 680, size: 64, color: COL.red }),
    nar({ at: L(91, -0.1), x: 1600, anim: 'none', pose: { e: 'awe', l: 'point' }, keys: [[w(91, 'before'), { e: 'serious', l: 'relax', r: 'forward' }]] }),
  ]),
  // 92 But getting in early is only half the trick. Insiders also need a way to get OUT. And that's where you come in.
  scene(L(92, -0.15), [
    Pr('door', { at: L(92, -0.15), x: 980, y: 930, s: 1.9, label: 'EXIT', open: 0.6, anim: 'none' }),
    st('insider', w(92, 'insiders'), { x: 820, s: 1.4, anim: 'none', pose: { arms: 'hold', e: 'smug' }, keys: [[w(92, 'out'), { x: 120, mv: 1.5 }]], hold: { l: (ctx, hx, hy) => P.moneyBag(ctx, hx + 30, hy + 10, 0.6) } }),
    big('OUT', w(92, 'out'), { x: 400, y: 200, size: 140, color: COL.red }),
    st('you', w(92, 'you'), { x: 1950, s: 1.4, anim: 'none', pose: { arms: 'phoneR', e: 'happy' }, keys: [[w(92, 'you'), { x: 1150, mv: 1.2 }]] }),
    nar({ at: L(92, -0.15), x: 1620, s: 0.72, anim: 'none', pose: { e: 'serious' }, keys: [[w(92, 'you', -0.1), { r: 'forward', e: 'smug' }]] }),
  ]),
  // 93 lockup ... the doors open ... the people buying ... are the public.
  scene(L(93, -0.15), [
    Fx((ctx, t, lt) => {
      const open = clamp((t - A(w(93, 'ends'))) / 0.6);
      D.rect(ctx, 260, 220, 640, 620, { fill: '#adb5bd', w: 7, r: 12, seed: 'vault' });
      if (open > 0) { ctx.fillStyle = '#343a40'; ctx.fillRect(292, 252, 576, 556); for (let i = 0; i < 6; i++) P.cashStack(ctx, 400 + (i % 3) * 170, 720 - Math.floor(i / 3) * 110, 0.9, { n: 3, seed: 'vc' + i }); }
      D.rect(ctx, 290, 250, 290 * (1 - open) + 4, 560, { fill: '#868e96', w: 5, r: 6, seed: 'vl' });
      D.rect(ctx, 870 - 290 * (1 - open) - 4, 250, 290 * (1 - open) + 4, 560, { fill: '#868e96', w: 5, r: 6, seed: 'vr' });
      D.text(ctx, 'LOCKUP', 580, 180, { size: 80, font: FONT.marker });
    }, { at: L(93, -0.15), anim: 'pop', x: 580, y: 530 }),
    Pr('padlock', { at: w(93, 'lockup'), x: 580, y: 540, s: 1.2, out: w(93, 'ends'), outAnim: 'fade' }),
    Pr('calendar', { at: w(93, 'months'), x: 1100, y: 300, s: 0.9, top: 'LOCKUP', big: '~6', sub: 'months' }),
    Fx((ctx, t, lt) => { for (let i = 0; i < 6; i++) { const p = clamp((lt - i * 0.25) / 1.4); if (p <= 0) continue; P.doc(ctx, lerp(580, 1450, ease.inOut(p)), lerp(540, 760, p) - Math.sin(p * Math.PI) * 160, 0.45, { title: 'SHARES', rows: 2, seed: 'sh' + i, rot: p * 3 }); } }, { at: w(93, 'people'), anim: 'none' }),
    crowdAt(1250, 1010, 5, w(93, 'public'), { expr: 'happy', gap: 120, shirts: true, arms: [[-60, -60], [60, 60]] }),
    big('the PUBLIC', w(93, 'public'), { x: 1490, y: 560, size: 90, color: COL.blue }),
  ]),
  // 94 May 2012. Facebook is about to go public.
  scene(L(94, -0.1), [
    Pr('calendar', { at: L(94, -0.1), x: 520, y: 420, s: 1.6, top: 'MAY', big: '18', sub: '2012' }),
    Logo('facebook', { at: w(94, 'facebook'), x: 1250, y: 420, h: 110, maxW: 620 }),
    nar({ at: L(94, -0.1), x: 1250, y: 1060, s: 0.6, anim: 'slideU', pose: { e: 'serious' } }),
  ]),
  // 95 Two days before ... 25% BIGGER ... extra shares ... from insiders and early investors. Not the company.
  scene(L(95, -0.15), [
    shot('npr_fb25', L(95, -0.15), { f: 'top', hl: [[0, w(95, 'twenty')]], keys: [[w(95, 'suddenly'), { f: 'h0', z: 1.2 }]], out: w(95, 'every', -0.05) }),
    peek(L(95, 0.2), { out: w(95, 'every', -0.05) }),
    Fx((ctx, t, lt) => {
      for (let i = 0; i < 8; i++) P.doc(ctx, 360 + (i % 4) * 30, 760 - i * 48, 0.7, { title: '', rows: 2, seed: 'fs' + i });
      D.text(ctx, 'original offering', 420, 900, { size: 46, color: COL.gray });
    }, { at: w(95, 'every'), anim: 'pop', x: 420, y: 600 }),
    Fx((ctx, t, lt) => { const n = Math.min(3, Math.floor(lt * 5) + 1); for (let i = 0; i < n; i++) P.doc(ctx, 880 + (i % 2) * 30, 760 - i * 48, 0.7, { title: '', rows: 2, seed: 'fx' + i, fill: '#fff3bf' }); D.text(ctx, '+25% extra', 900, 900, { size: 50, color: COL.orange, font: FONT.marker }); }, { at: w(95, 'extra'), anim: 'none' }),
    st('insider', w(95, 'insiders'), { x: 1350, s: 1.45, pose: { arms: 'offerL', e: 'smug' } }), card('INSIDERS', 1350, 330, w(95, 'insiders'), { size: 50 }),
    Arr(1240, 600, 1020, 640, { at: w(95, 'insiders', 0.3), color: COL.orange }),
    st('fund2', w(95, 'early'), { x: 1680, s: 1.35, pose: { arms: 'hips', e: 'laugh' } }),
    stamp('NOT the company', w(95, 'not'), { x: 640, y: 200, size: 80 }),
  ]),
  // 96 more than HALF of the shares sold in Facebook's IPO came from people who were already inside.
  scene(L(96, -0.1), [
    pie([{ v: 57, color: COL.orange, label: 'insiders', size: 54 }, { v: 43, color: '#74c0fc', label: 'Facebook', size: 48 }], L(96, -0.1), { x: 640, y: 540, r: 360, seed: 'fbp' }),
    big('more than HALF', w(96, 'half'), { x: 1350, y: 380, size: 110, color: COL.orange }),
    note('came from people already inside', w(96, 'people'), { x: 1350, y: 520, size: 56 }),
    Logo('facebook_f', { at: L(96, 0.3), x: 1350, y: 760, h: 150 }),
  ]),
  // 97 $38, top of the range. Some big funds reportedly cut back their orders ... more shares for regular people... at full price.
  scene(L(97, -0.15), [
    Pr('tag', { at: L(97, 0.3), x: 360, y: 300, s: 1.8, label: '$38', rot: -0.2 }),
    note('top of the range', w(97, 'top'), { x: 360, y: 480, size: 56 }),
    st('fund1', w(97, 'funds'), { x: 860, s: 1.5, pose: { arms: 'stop', e: 'skeptical' }, keys: [[w(97, 'cut'), { x: 640, mv: 0.01, arms: 'rest' }, ], [w(97, 'cut', 0.05), { x: 200, mv: 1.6 }]] }),
    crowdAt(1060, 1010, 5, w(97, 'regular'), { expr: 'happy', gap: 140, s: 0.8, shirts: true, arms: [[-30, -150], [30, 150]] }),
    Fx((ctx, t, lt) => { for (let i = 0; i < 5; i++) { const p = clamp((lt - i * 0.15) / 0.8); P.doc(ctx, 1060 + i * 140, lerp(-100, 640, ease.out(p)), 0.4, { title: '', rows: 2, seed: 'rs' + i }); } }, { at: w(97, 'more'), anim: 'none' }),
    stamp('FULL PRICE', w(97, 'full'), { x: 1340, y: 300, size: 90 }),
  ]),
  // 98-99 the slide + first lockup expiry, low of $19.69
  scene(L(98, -0.15), [
    Logo('facebook', { at: L(98, -0.15), x: 400, y: 110, h: 60, maxW: 360 }),
    Chart({ at: L(98, -0.15), box: [140, 190, 1200, 690], min: 15, max: 42, ref: { v: 38, label: 'IPO price $38' },
      pts: [[L(98, -0.15), 38, ''], [L(98, 0.6), 31, '$31', 'below'], [w(99, 'first'), 26, '', 'below'], [w(99, 'nineteen'), 19.69, '$19.69', 'below']], xLabels: ['May', 'June', 'Aug', 'Sep'], color: COL.red }),
    Pr('padlock', { at: w(99, 'lockup'), x: 960, y: 330, s: 0.9, open: true, anim: 'drop' }),
    note('lockup ends', w(99, 'expires'), { x: 960, y: 450, size: 50, color: COL.red }),
    big('-48%', w(99, 'half'), { x: 1150, y: 640, size: 140, color: COL.red }),
    nar({ at: L(98, -0.15), x: 1640, s: 0.75, anim: 'none', pose: { e: 'sad', l: 'pointDown' }, keys: [[w(99, 'sell'), { e: 'worried' }], [w(99, 'half'), { e: 'sad', l: 'relax', r: 'facepalm' }]] }),
  ]),
  // 100 to be fair... one of the most valuable companies on Earth. But the insiders who sold ... never needed to wait and find out.
  scene(L(100, -0.15), [
    nar({ at: L(100, -0.15), x: 1500, anim: 'none', pose: { e: 'neutral', l: 'present' }, keys: [[w(100, 'but'), { e: 'skeptical', l: 'relax', r: 'think' }]] }),
    Logo('facebook', { at: w(100, 'facebook'), x: 560, y: 200, h: 80, maxW: 460 }),
    Pr('trophy', { at: w(100, 'valuable'), x: 560, y: 520, s: 1.5 }),
    Pr('yacht', { at: w(100, 'insiders'), x: 820, y: 860, s: 1.2, anim: 'slideL' }),
    note('sold already', w(100, 'sold'), { x: 820, y: 700, size: 56, color: COL.dgreen }),
  ]),
  // 101 one of the insiders who sold after that first lockup ended? Peter Thiel ... SpaceX stake worth more than $50 billion.
  scene(L(101, -0.15), [
    shot('tc_thiel', L(101, -0.15), { f: 'top', hl: [[0, w(101, 'peter')]], keys: [[w(101, 'peter', -0.3), { f: 'h0', z: 1.2 }]] }),
    peek(L(101, 0.2), { keys: [[w(101, 'same'), { e: 'smug' }]] }),
  ]),
  scene(w(101, 'whose', -0.1), [
    card('FOUNDERS FUND', 520, 400, w(101, 'whose', -0.1), { size: 64, fill: '#f1f3f5' }),
    Arr(800, 400, 1150, 400, { at: w(101, 'spacex'), color: COL.green, bend: 0 }),
    Logo('spacex', { at: w(101, 'spacex'), x: 1450, y: 400, h: 60, maxW: 500 }),
    big('$50 BILLION+', w(101, 'fifty'), { x: 960, y: 700, size: 140, color: COL.dgreen }),
  ]),
  // 102 And here's the uncomfortable part. It's still happening.
  scene(L(102, -0.1), [
    nar({ at: L(102, -0.1), x: 1400, s: 0.88, anim: 'none', pose: { e: 'serious', r: 'chest' }, keys: [[w(102, 'still'), { e: 'worried', r: 'relax', l: 'pointDown' }]] }),
    Pr('warning', { at: w(102, 'still'), x: 620, y: 520, s: 2.0, anim: 'drop' }),
    note('STILL HAPPENING', w(102, 'happening'), { x: 620, y: 820, size: 80, color: COL.red }),
  ]),
  // 103 NINE different unlock points ... waves ... first wave hit in August ... $100 billion of stock... suddenly free to sell.
  scene(L(103, -0.15), [
    shot('fool_spacexlock', L(103, -0.15), { f: 'top', hl: [[0, w(103, 'nine')]], keys: [[w(103, 'instead'), { f: 'h0', z: 1.15 }]], out: w(103, 'letting', -0.05) }),
    peek(L(103, 0.2), { out: w(103, 'letting', -0.05) }),
    Fx((ctx, t, lt) => {
      D.line(ctx, [[160, 560], [1500, 560]], { w: 6, seed: 'tl9' });
      for (let i = 0; i < 9; i++) {
        const x = 220 + i * 160, open = t > A(w(103, 'first')) + i * 0.35;
        P.padlock(ctx, x, 470, 0.6, { open, seed: 'p9' + i });
        if (open) for (let k = 0; k < 2; k++) P.moneyBag(ctx, x + (k - 0.5) * 40, 650 + k * 30 + Math.sin(t * 3 + i) * 6, 0.35, { seed: 'mb' + i + k });
      }
      D.text(ctx, '9 unlock points', 830, 360, { size: 70, font: FONT.marker });
    }, { at: w(103, 'letting', -0.05), anim: 'pop', x: 830, y: 520 }),
    note('first wave: August', w(103, 'august'), { x: 520, y: 860, size: 60, color: COL.blue }),
    big('$100 BILLION+ free to sell', w(103, 'hundred'), { x: 830, y: 980, size: 90, color: COL.red }),
    nar({ at: w(103, 'letting'), x: 1720, s: 0.7, anim: 'slideR', pose: { e: 'worried', l: 'point' } }),
  ]),
  // 104 during one of those unlocks ... around $106. Way BELOW the 135 that IPO buyers paid.
  scene(L(104, -0.15), [
    shot('ibt_spacexbelow', L(104, -0.15), { box: [60, 40, 1000, 1000], f: 'top', z: 1.05 }),
    Chart({ at: w(104, 'trading', -0.2), box: [1160, 260, 680, 520], min: 95, max: 170, ref: { v: 135, label: 'IPO $135' },
      pts: [[w(104, 'trading', -0.2), 135, ''], [w(104, 'trading', 0.3), 161, '$161'], [w(104, 'hundred'), 106, '$106', 'below']], color: COL.red }),
    big('BELOW', w(104, 'below'), { x: 1500, y: 900, size: 120, color: COL.red }),
  ]),
  // 105 The last big wave? Early December 2026.
  scene(L(105, -0.1), [
    Pr('calendar', { at: w(105, 'early'), x: 960, y: 500, s: 1.7, top: 'DEC', big: '1', sub: '2026' }),
    Fx((ctx, t, lt) => { const pts = []; for (let i = 0; i <= 60; i++) pts.push([i * 32, 900 + Math.sin(i * 0.5 + t * 4) * 30]); D.line(ctx, pts, { w: 9, color: COL.blue, seed: 'wave' }); }, { at: L(105, -0.1), anim: 'slideU' }),
    note('the last big wave', w(105, 'last'), { x: 960, y: 180, size: 80 }),
  ]),
  // 106 SpaceX employees shopping for boats this Christmas... now you know why.
  scene(L(106, -0.15), [
    Pr('yacht', { at: w(106, 'boats'), x: 760, y: 760, s: 1.7, anim: 'slideL' }),
    st('emp', w(106, 'employees'), { x: 600, y: 650, s: 0.95, pose: { arms: 'cheer', e: 'laugh' } }),
    st('emp2', w(106, 'employees', 0.2), { x: 900, y: 650, s: 0.95, pose: { arms: 'wave', e: 'happy' } }),
    Pr('xmasTree', { at: w(106, 'christmas'), x: 1300, y: 760, s: 1.3 }),
    nar({ at: L(106, -0.15), x: 1650, s: 0.75, anim: 'none', pose: { e: 'smug' }, keys: [[w(106, 'know'), { e: 'laugh', l: 'point' }]] }),
  ]),
  // 107 2026 turned into a monster year for IPOs ... raised more money going public than in all of 2021.
  scene(L(107, -0.15), [
    nar({ at: L(107, -0.15), x: 960, s: 0.85, anim: 'none', pose: { e: 'serious', l: 'present' }, out: w(107, 'first', -0.1) }),
    Logo('spacex', { at: L(107, -0.1), x: 960, y: 200, w: 560, out: w(107, 'two', -0.15) }),
    note('...not just SpaceX', L(107, 0.4), { x: 960, y: 320, size: 70, out: w(107, 'two', -0.15) }),
    big('2026', w(107, 'two', -0.1), { x: 420, y: 520, size: 190, color: INK, out: w(107, 'first', -0.1) }),
    Pr('rocket', { at: w(107, 'monster', -0.1), x: 1480, y: 640, s: 1.2, anim: 'slideU', out: w(107, 'first', -0.1) }),
    big('MONSTER YEAR', w(107, 'monster'), { x: 960, y: 180, size: 140, color: COL.purple, out: w(107, 'first', -0.1) }),
    shot('uniqus_window', w(107, 'first', -0.15), { anim: 'none', f: 'h0', z: 1.0, hl: [[0, w(107, 'raised')]] }),
    peek(w(107, 'first'), {}),
  ]),
  // 108-109 Cerebras: $185 -> $311 (+68%) -> ~$89
  scene(L(108, -0.15), [
    shot('tc_cerebras', L(108, -0.15), { f: 'top', hl: [[0, w(108, 'priced')]], keys: [[w(108, 'priced', -0.3), { f: 'h0', z: 1.15 }]], out: w(108, 'closed', -0.05) }),
    Logo('cerebras', { at: L(108, -0.15), x: 1650, y: 160, h: 90, maxW: 400, out: w(108, 'closed', -0.05) }),
    peek(L(108, 0.2), { out: w(108, 'closed', -0.05) }),
  ]),
  scene(w(108, 'closed', -0.1), [
    Logo('cerebras', { at: w(108, 'closed', -0.1), x: 380, y: 110, h: 70, maxW: 360 }),
    Chart({ at: w(108, 'closed', -0.1), box: [140, 200, 1200, 680], min: 60, max: 340, ref: { v: 185, label: 'IPO price $185' },
      pts: [[w(108, 'closed', -0.1), 185, ''], [w(108, 'three'), 311, '$311'], [w(109, 'eighty'), 89, '~$89', 'below']], xLabels: ['IPO', 'day 1', 'late Nov'] }),
    big('+68%', w(108, 'sixty'), { x: 430, y: 330, size: 120, color: COL.green }),
    big('-52%', w(109, 'half'), { x: 1080, y: 620, size: 130, color: COL.red }),
    nar({ at: w(108, 'closed', -0.1), x: 1640, s: 0.75, anim: 'none', pose: { e: 'awe', l: 'pointUp' }, keys: [[w(109, 'eighty'), { e: 'worried', l: 'pointDown' }]] }),
  ]),
  // 110 eleven biggest ... NINE below first-day close ... forty largest ... DOWN about 12%
  scene(L(110, -0.15), [
    Fx((ctx, t, lt) => {
      for (let i = 0; i < 11; i++) {
        const x = 170 + i * 140, red = i < 9 && t > A(w(110, 'nine')) + i * 0.08;
        D.rect(ctx, x - 50, 300, 100, 130, { fill: '#fff', w: 5, r: 10, seed: 'ip' + i });
        D.text(ctx, 'IPO', x, 335, { size: 34, font: FONT.marker });
        P.trendArrow(ctx, x, 390, 0.35, { up: !red, seed: 'ta' + i, color: red ? COL.red : COL.green });
      }
    }, { at: w(110, 'eleven'), anim: 'pop', x: 900, y: 360 }),
    note('11 biggest US IPOs of 2026', w(110, 'eleven'), { x: 900, y: 220, size: 60 }),
    big('9 of 11 below day-1 close', w(110, 'nine', 0.3), { x: 900, y: 560, size: 90, color: COL.red }),
    shot('uniqus_window', w(110, 'another', -0.1), { box: [70, 640, 1340, 400], f: 'h1', z: 1.0, hl: [[1, w(110, 'typical')]], shadow: true }),
    peek(w(110, 'another'), { x: 1760, s: 0.8 }),
  ]),
  // 111 Ritter: most IPOs trail the overall market in their first three years
  scene(L(111, -0.15), [
    shot('ritter_longrun', L(111, -0.15), { f: 'h0', z: 1.2, hl: [[0, w(111, 'long')], [2, w(111, 'trail'), COL.hlPink, 1.4]], keys: [[w(111, 'trail', -0.4), { f: 'h2' }]] }),
    big('trail the market', w(111, 'trail', 0.3), { x: 720, y: 930, size: 100, color: COL.red, stroke: '#fff', strokeW: 14 }),
    peek(L(111, 0.2), { pose: { l: 'stick', e: 'serious' } }),
  ]),
  // 112 the pattern: insiders get rich private, funds get the pop, the public buys the top
  scene(L(112, -0.15), [
    Fx((ctx, t, lt) => {
      const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60; let y;
        if (u < 0.45) y = 880 - Math.pow(u / 0.45, 1.8) * 420; else if (u < 0.55) y = 460 - (u - 0.45) / 0.1 * 220; else if (u < 0.68) y = 240 + Math.sin((u - 0.55) / 0.13 * Math.PI) * -40; else y = 240 + (u - 0.68) / 0.32 * 420;
        pts.push([140 + u * 1600, y]); }
      const p = ease.inOut(clamp(lt / 2.6));
      D.line(ctx, [[120, 120], [120, 960], [1760, 960]], { w: 6, seed: 'pax' });
      D.linePartial(ctx, pts, p, { w: 10, color: COL.navy, seed: 'pat' });
    }, { at: L(112, 0.2), anim: 'none' }),
    Fx((ctx) => { ctx.save(); ctx.fillStyle = 'rgba(64,192,87,0.13)'; ctx.fillRect(130, 120, 720, 830); ctx.restore(); D.text(ctx, 'PRIVATE', 490, 160, { size: 60, font: FONT.marker, color: COL.dgreen }); }, { at: w(112, 'insiders'), anim: 'fade' }),
    st('insider', w(112, 'insiders'), { x: 560, y: 770, s: 0.95, pose: { arms: 'cheer', e: 'laugh' } }),
    Fx((ctx) => { ctx.save(); ctx.fillStyle = 'rgba(255,212,59,0.2)'; ctx.fillRect(850, 120, 170, 830); ctx.restore(); D.text(ctx, 'IPO POP', 935, 160, { size: 50, font: FONT.marker, color: COL.orange }); }, { at: w(112, 'funds'), anim: 'fade' }),
    st('fund2', w(112, 'funds'), { x: 940, y: 900, s: 0.85, pose: { arms: 'hold', e: 'smug' } }),
    Fx((ctx) => { ctx.save(); ctx.fillStyle = 'rgba(250,82,82,0.12)'; ctx.fillRect(1020, 120, 720, 830); ctx.restore(); D.text(ctx, 'PUBLIC', 1380, 160, { size: 60, font: FONT.marker, color: COL.red }); }, { at: w(112, 'public'), anim: 'fade' }),
    st('you', w(112, 'top'), { x: 1180, y: 190, s: 0.75, pose: { arms: 'raise', e: 'surprised' } }),
    note('buys the top', w(112, 'top', 0.2), { x: 1450, y: 330, size: 60, color: COL.red }),
  ]),
  // 113-120 the debate: Wall Street defender (high) vs regular guy (low)
  scene(L(113, -0.15), [
    st('wsd', L(113, -0.15), { x: 480, anim: 'slideL', pose: { arms: 'shrug', e: 'angry' },
      keys: [[w(113, 'founders'), { arms: 'pointR', e: 'serious' }], [w(113, 'most'), { arms: 'raise', e: 'surprised' }], [w(113, 'insiders'), { arms: 'hips', e: 'smug' }],
        [L(115), { arms: 'stop', e: 'serious' }], [w(115, 'things'), { arms: 'cheer', e: 'happy' }], [w(115, 'sec'), { arms: 'offerR', e: 'smile' }],
        [L(117), { arms: 'hips', e: 'smug' }], [L(119), { arms: 'pointR', e: 'angry' }], [L(120, 1.5), { arms: 'rest', e: 'confused' }]] }),
    st('joe', L(113, -0.15), { x: 1440, anim: 'slideR', flip: true, pose: { arms: 'hips', e: 'skeptical' },
      keys: [[L(114), { arms: 'thinkR', e: 'serious' }], [w(114, 'bet'), { arms: 'shrug', e: 'confused' }], [w(114, 'spacex'), { arms: 'raise', e: 'angry' }],
        [L(115, 1), { arms: 'hips', e: 'skeptical' }], [L(116), { arms: 'pointR', e: 'serious' }], [w(116, 'less'), { arms: 'stop', e: 'angry' }],
        [L(118), { arms: 'shrug', e: 'skeptical' }], [L(120), { arms: 'thinkR', e: 'serious' }], [w(120, 'dont'), { arms: 'pointR', e: 'determined' }]] }),
    card('WALL STREET', 480, 970, L(113, -0.1), { size: 44 }), card('REGULAR GUY', 1440, 970, L(113, -0.1), { size: 44 }),
    say("That's not a scam, that's CAPITALISM!", 113, 480, { out: w(113, 'founders', -0.05) }),
    Bub('They funded rockets that kept EXPLODING.', { at: w(113, 'founders'), out: w(113, 'google', -0.05), x: 560, y: 210, tx: 480, ty: 400, size: 48, maxW: 600 }),
    Bub("Google's stake could've been worth ZERO.", { at: w(113, 'google'), out: w(113, 'most', -0.05), x: 560, y: 210, tx: 480, ty: 400, size: 48, maxW: 600 }),
    Bub('Most startups DIE.', { at: w(113, 'most'), out: w(113, 'insiders', -0.05), x: 520, y: 210, tx: 480, ty: 400, size: 60 }),
    Bub('They took the RISK when nobody else would.', { at: w(113, 'insiders'), out: E(113, 0.3), x: 560, y: 210, tx: 480, ty: 400, size: 48, maxW: 600 }),
    say('Fine. Then let ME take the risk.', 114, 1440, { out: w(114, 'allowed', -0.05) }),
    Bub("I can bet my rent on a football game... but I can't buy SpaceX at $12B?", { at: w(114, 'allowed'), out: E(114, 0.3), x: 1360, y: 220, tx: 1440, ty: 400, size: 46, maxW: 640 }),
    Pr('football', { at: w(114, 'football'), out: E(114, 0.3), x: 1060, y: 520, s: 1.0 }),
    say('Those rules exist because regular people get wrecked in private deals.', 115, 480, { out: w(115, 'things', -0.05), maxW: 620 }),
    Bub('And things ARE changing! More shares for retail!', { at: w(115, 'things'), out: w(115, 'sec', -0.05), x: 560, y: 210, tx: 480, ty: 400, size: 48, maxW: 600 }),
    Bub('The SEC might let you qualify by passing a TEST.', { at: w(115, 'sec'), out: E(115, 0.3), x: 560, y: 210, tx: 480, ty: 400, size: 48, maxW: 600 }),
    shot('mofo_secexam', w(115, 'sec'), { box: [760, 420, 560, 340], f: 'h0', z: 1.0, hl: [[0, w(115, 'test')]], out: E(115, 0.3) }),
    Pr('examPaper', { at: w(115, 'test'), x: 1040, y: 860, s: 0.8, grade: 'A+', out: E(115, 0.3) }),
    say('Way more shares? SpaceX sold less than 5% of the company...', 116, 1440, { out: w(116, 'regular', -0.05), maxW: 620 }),
    Bub('Regular people got a fifth of THAT. Less than ONE percent!', { at: w(116, 'regular'), out: E(116, 0.3), x: 1360, y: 220, tx: 1440, ty: 400, size: 48, maxW: 620 }),
    Fx((ctx, t, lt) => { P.pie(ctx, 960, 600, 150, [{ v: 95.2, color: '#ced4da', label: '' }, { v: 4.8, color: COL.orange, label: '' }], { seed: 'sp5', labels: false }); D.text(ctx, '< 1% to retail', 960, 800, { size: 50, font: FONT.marker, color: COL.red }); }, { at: w(116, 'less'), out: E(116, 0.3), anim: 'pop', x: 960, y: 600 }),
    say('Nobody forced anyone to buy at the open.', 117, 480),
    say('The pop LOOKS like the opportunity. The real one ended years ago.', 118, 1440, { maxW: 620 }),
    say('Without early investors, there would be no SpaceX to buy at all.', 119, 480, { maxW: 600 }),
    say("...Maybe. But don't call it a fair game when the public only gets invited to the LAST round.", 120, 1440, { maxW: 660, size: 46 }),
  ]),
  // 121 Whichever side you're on... the system is working exactly the way it was built.
  scene(L(121, -0.1), [
    nar({ at: L(121, -0.1), x: 960, s: 0.9, anim: 'none', pose: { e: 'serious', l: 'present', r: 'present' }, keys: [[w(121, 'system'), { e: 'smug', l: 'relax', r: 'relax' }]] }),
    card('WALL STREET', 380, 420, L(121, 0.1), { size: 50 }), card('REGULAR GUY', 1540, 420, L(121, 0.1), { size: 50 }),
    big('working as designed', w(121, 'working'), { x: 960, y: 150, size: 110, color: COL.navy }),
  ]),
  // 122 founders rich private / funds rich the night before the bell / regular people get the ticker symbol
  scene(L(122, -0.15), [
    st('ceo', L(122, 0.1), { x: 330, s: 1.3, pose: { arms: 'cheer', e: 'laugh' } }), Pr('crown', { at: L(122, 0.4), x: 330, y: 520, s: 0.6, anim: 'drop' }),
    card('FOUNDERS: rich while private', 330, 200, L(122, 0.1), { size: 40, w: 520 }),
    st('fund2', w(122, 'funds'), { x: 960, s: 1.3, pose: { arms: 'hold', e: 'smug' } }), Pr('bell', { at: w(122, 'bell'), x: 1130, y: 480, s: 0.6 }),
    card('FUNDS: rich the night before', 960, 200, w(122, 'funds'), { size: 40, w: 540 }),
    st('joe', w(122, 'regular'), { x: 1590, s: 1.3, pose: { arms: 'hold', e: 'sad' }, hold: { l: (ctx, hx, hy) => { D.rect(ctx, hx - 10, hy - 70, 130, 70, { fill: '#fff', w: 4, r: 6, seed: 'tk' }); D.text(ctx, 'ANT', hx + 55, hy - 34, { size: 40, font: FONT.marker }); } } }),
    card('YOU: the ticker symbol', 1590, 200, w(122, 'regular'), { size: 40, w: 500 }),
    note('...after the easy money is gone', w(122, 'after'), { x: 1460, y: 330, size: 46, color: COL.red }),
  ]),
  // 123 Too early for you. Too private for you. Too expensive... by the time you're finally invited.
  scene(L(123, -0.1), [
    stamp('TOO EARLY', L(123, 0.05), { x: 480, y: 270, size: 90, rot: -0.1 }),
    stamp('TOO PRIVATE', w(123, 'private', -0.25), { x: 960, y: 520, size: 90, rot: 0.06 }),
    stamp('TOO EXPENSIVE', w(123, 'expensive', -0.25), { x: 1360, y: 780, size: 90, rot: -0.08 }),
    nar({ at: L(123, -0.1), x: 300, y: 1060, s: 0.7, anim: 'slideL', pose: { e: 'sad', r: 'relax' }, keys: [[w(123, 'invited'), { e: 'serious', r: 'forward' }]] }),
  ]),
  // 124 As a wise man once said... poker table ... can't spot the sucker... it's YOU.
  scene(L(124, -0.15), [
    Pr('pokerTable', { at: L(124, -0.15), x: 820, y: 820, s: 1.3, anim: 'none' }),
    st('banker', L(124, -0.15), { x: 460, y: 760, s: 1.0, anim: 'none', pose: { arms: 'hold', e: 'smug' } }),
    st('fund2', L(124, -0.15), { x: 820, y: 700, s: 0.95, anim: 'none', pose: { arms: 'hold', e: 'smug' } }),
    st('insider', L(124, -0.15), { x: 1180, y: 760, s: 1.0, anim: 'none', pose: { arms: 'hold', e: 'laugh' } }),
    st('you', w(124, 'sucker', -0.5), { x: 820, y: 1060, s: 1.0, anim: 'slideU', pose: { arms: 'shrug', e: 'confused' }, keys: [[E(124, -0.45), { e: 'surprised' }]] }),
    Txt('"If you can\'t spot the sucker at the table..."', { at: w(124, 'poker'), x: 820, y: 140, size: 64, font: FONT.hand, out: E(124, -0.5) }),
    nar({ at: L(124, -0.15), x: 1620, anim: 'none', pose: { e: 'smug', r: 'think' }, keys: [[E(124, -0.6), { e: 'laugh', r: 'relax', l: 'point' }]] }),
    big("it's YOU.", E(124, -0.45), { x: 820, y: 170, size: 170, color: COL.red }),
    Arr(820, 260, 820, 900, { at: E(124, -0.3), color: COL.red, bend: 0 }),
  ]),
];
