// Storyboard part 2: lines 43-88 (good customers, flipping, 1999 + spinning, SpaceX IPO, Founders Fund, accredited investors, later IPOs)
import { M, St, Shot, Txt, Pr, Logo, Bub, Arr, Fx, Chart, Bars, scene, A, D, P, COL, FONT, INK,
  L, E, w, CAST, nar, peek, shot, big, note, st, board, pie, stamp, qmarks, moneyRain, tagArrow, cross, say, NIGHT, hline, card } from './kit.js';
import { clamp, ease, lerp, W, H } from './core.js';
import { drawStick } from './stick.js';
import { drawMascot, blendExpr } from './mascot.js';

const desk = (at) => Fx((ctx) => { D.rect(ctx, 1150, 700, 560, 60, { fill: '#c08a52', w: 6, r: 6, seed: 'desk' }); D.line(ctx, [[1190, 760], [1190, 1000]], { w: 7, seed: 'dl1' }); D.line(ctx, [[1670, 760], [1670, 1000]], { w: 7, seed: 'dl2' }); }, { at, anim: 'none' });
const rocketBoom = (x, y, at, o = {}) => [
  Pr('rocket', { at, x, y, s: o.s ?? 0.9, out: A(at) + 0.55, anim: 'none', flame: true }),
  Fx((ctx, t, lt) => P.explosion(ctx, x, y - 40, (o.s ?? 0.9) * ease.outBack(clamp(lt / 0.3)), { t: lt, seed: 'bo' + x }), { at: A(at) + 0.55, anim: 'none' }),
];

export const partB = () => [
  // 43-48 dialogue: customer and broker
  scene(L(43, -0.15), [
    desk(L(43, -0.15)),
    Pr('laptop', { at: L(43, -0.15), x: 1500, y: 660, s: 0.9, anim: 'none' }),
    st('lady', L(43, -0.15), { x: 520, anim: 'none', pose: { arms: 'wave', e: 'happy' },
      keys: [[L(44, 0.5), { arms: 'rest', e: 'neutral' }], [L(45), { arms: 'shrug', e: 'worried' }], [L(47), { arms: 'raise', e: 'surprised', jump: 50 }], [L(48), { arms: 'rest', e: 'angry' }]] }),
    st('broker', L(43, -0.15), { x: 1350, y: 1000, anim: 'none', flip: true, pose: { arms: 'hips', e: 'smug' },
      keys: [[L(44), { arms: 'thinkR', e: 'skeptical' }], [L(46), { arms: 'offerR', e: 'smug' }], [L(48), { arms: 'offerR', e: 'happy' }]],
      hold: { r: (ctx, hx, hy, an) => { } } }),
    say("Hi, I'd like 10,000 shares of the hot IPO, please!", 43, 520, { maxW: 560 }),
    say('Of course, ma\'am. And how much did you pay us in trading fees last year?', 44, 1350, { maxW: 620 }),
    say('...Nothing?', 45, 520),
    say('Then you get... ONE share.', 46, 1350),
    say('ONE?!', 47, 520, { size: 80 }),
    say('Congratulations.', 48, 1350),
    Pr('ticket', { at: L(46, 0.8), x: 1000, y: 600, s: 0.6, label: '1 share', sub: 'ENJOY', rot: -0.2 }),
  ]),
  // 49 And that's barely a joke. When SpaceX went public ... at least ONE share.
  scene(L(49, -0.15), [
    nar({ at: L(49, -0.15), x: 960, s: 0.85, anim: 'none', pose: { e: 'laugh' }, out: w(49, 'when', -0.05) }),
    shot('bgov_spacex1', w(49, 'when', -0.1), { f: 'top', anim: 'none', hl: [[0, w(49, 'every')]], keys: [[w(49, 'every', -0.3), { f: 'h0', z: 1.2 }]] }),
    Logo('robinhood', { at: w(49, 'brokers'), x: 1640, y: 190, h: 150, maxW: 380 }), Logo('schwab', { at: w(49, 'brokers', 0.25), x: 1640, y: 390, h: 150, maxW: 300 }),
    peek(w(49, 'proudly'), { keys: [[w(49, 'one'), { e: 'laugh' }]] }),
    big('at least ONE share', w(49, 'least'), { x: 760, y: 980, size: 90, color: COL.red, stroke: '#fff', strokeW: 12 }),
  ]),
  // 50 And if you DID get IPO shares through one of those apps... warned you not to sell for about 30 days...
  scene(L(50, -0.15), [
    st('you', L(50, -0.15), { x: 380, anim: 'none', pose: { arms: 'phoneR', e: 'happy' }, keys: [[w(50, 'flip'), { e: 'worried' }], [w(50, 'lose'), { e: 'sad' }]],
      hold: { r: (ctx, hx, hy) => P.phone(ctx, hx + 26, hy - 40, 0.55, { screen: 'ipo', price: 'IPO', label: 'SELL', color: COL.red }) } }),
    shot('stockanalysis_flip', w(50, 'warned', -0.2), { box: [760, 80, 1100, 660], f: 'top', z: 1.0, hl: [[0, w(50, 'thirty')]], keys: [[w(50, 'thirty', -0.3), { f: 'h0', z: 1.3 }]] }),
    Pr('calendar', { at: w(50, 'thirty'), x: 1600, y: 870, s: 1.0, top: 'DON\'T SELL', big: '30', sub: 'DAYS' }),
    Pr('padlock', { at: w(50, 'lose'), x: 1100, y: 850, s: 1.2, anim: 'drop' }),
    note('no next hot IPO', w(50, 'next'), { x: 1100, y: 990, size: 56, color: COL.red }),
  ]),
  // 51 researchers ... clients who pay the banks the most in commissions ... hedge funds
  scene(L(51, -0.15), [
    shot('fca_quidproquo', L(51, -0.15), { box: [30, 30, 1860, 1020], f: 'top', hl: [[0, w(51, 'hottest')]], keys: [[w(51, 'found'), { f: 'h0', z: 2.6 }]], nocap: true }),
    peek(L(51, 0.3), { x: 1770, s: 0.85 }),
  ]),
  scene(w(51, 'commissions', -0.3), [
    st('banker', w(51, 'commissions', -0.3), { x: 440, s: 1.6, anim: 'none', pose: { arms: 'offerR', e: 'smug' }, hold: { r: (ctx, hx, hy) => P.ticket(ctx, hx + 50, hy - 10, 0.7, { label: 'HOT IPO', sub: 'FOR YOU', rot: 0.2 }) } }),
    st('fund3', w(51, 'commissions', -0.3), { x: 1080, s: 1.6, anim: 'slideR', pose: { arms: 'offerL', e: 'smug' }, hold: { l: (ctx, hx, hy) => P.moneyBag(ctx, hx - 30, hy - 10, 0.6, { label: '$$' }) } }),
    card('BIG COMMISSIONS', 1080, 230, w(51, 'commissions'), { size: 50, fill: '#d3f9d8' }),
    card('HEDGE FUNDS', 1080, 350, w(51, 'hedge'), { size: 50, fill: '#e7f5ff' }),
    nar({ at: w(51, 'commissions', -0.3), x: 1640, s: 0.75, anim: 'none', pose: { e: 'skeptical', r: 'chin' } }),
  ]),
  // 52 And if you think THAT sounds unfair... you should see how it used to work.
  scene(L(52, -0.1), [
    nar({ at: L(52, -0.1), x: 1350, s: 0.9, anim: 'none', pose: { e: 'skeptical', l: 'hip', r: 'hip' }, keys: [[w(52, 'see'), { e: 'smug', l: 'pointUp', r: 'relax' }]] }),
    Pr('hourglass', { at: w(52, 'used'), x: 520, y: 520, s: 1.6, anim: 'spin' }),
    Txt('back to 1999...', { at: w(52, 'used', 0.3), x: 520, y: 840, size: 80, font: FONT.marker }),
  ]),
  // 53 December 9th, 1999. VA Linux ... $30 ... 299 ... 698% ... record
  scene(L(53, -0.15), [
    Pr('calendar', { at: L(53, -0.15), x: 300, y: 300, s: 1.3, top: 'DEC', big: '9', sub: '1999' }),
    Pr('rocket', { at: w(53, 'linux'), x: 900, y: 640, s: 1.4, label: 'VA LINUX', flame: false, out: w(53, 'first', -0.2), outAnim: 'fade' }),
    Pr('tag', { at: w(53, 'thirty'), x: 1350, y: 700, s: 1.6, label: '$30', rot: -0.15 }),
    Fx((ctx, t, lt) => { P.rocket(ctx, 900, 640 - ease.in(clamp(lt / 1.2)) * 520, 1.4, { label: 'VA LINUX', flame: true, t, seed: 'rk2' }); }, { at: w(53, 'first'), anim: 'none' }),
    big('$299!', w(53, 'two'), { x: 1350, y: 380, size: 150, color: COL.green }),
    nar({ at: L(53, -0.15), x: 1700, s: 0.7, anim: 'none', pose: { e: 'neutral' }, keys: [[w(53, 'two'), { e: 'surprised', l: 'raise' }]] }),
  ]),
  scene(w(53, 'closes', -0.15), [
    shot('cbs_valinux', w(53, 'closes', -0.15), { f: 'top', hl: [[0, w(53, 'six')]], keys: [[w(53, 'six', -0.3), { f: 'h0', z: 1.3 }]], ring: [[0, w(53, 'record')]] }),
    big('+698%', w(53, 'six', 0.4), { x: 1150, y: 200, size: 150, color: COL.green, rot: -0.1, stroke: '#fff', strokeW: 14 }),
    peek(w(53, 'closes'), { pose: { l: 'stick', e: 'awe' } }),
  ]),
  // 54 That year, the average IPO jumped more than SEVENTY percent ... $37 billion on the table... in a single year.
  scene(L(54, -0.15), [
    shot('ritter_t1_1999', L(54, -0.15), { f: 'h0', z: 1.25, hl: [[0, w(54, 'seventy'), COL.hlGreen, 1.6]] }),
    big('71% average pop', w(54, 'seventy', 0.3), { x: 700, y: 230, size: 110, color: COL.green, stroke: '#fff', strokeW: 14 }),
    big('$37 BILLION left on the table', w(54, 'thirty'), { x: 700, y: 820, size: 90, color: COL.dgreen, stroke: '#fff', strokeW: 14 }),
    peek(L(54), { pose: { l: 'stick', e: 'happy' }, keys: [[w(54, 'single'), { e: 'laugh' }]] }),
  ]),
  // 55 [anger] creative use ... hot IPO shares to the CEOs of OTHER companies ... spinning.
  scene(L(55, -0.15), [
    st('banker', L(55, -0.15), { x: 520, anim: 'none', pose: { arms: 'hips', e: 'smug' }, keys: [[w(55, 'handed'), { arms: 'offerR' }]],
      hold: { r: (ctx, hx, hy) => { if (true) P.ticket(ctx, hx + 50, hy - 10, 0.6, { label: 'HOT IPO', sub: 'FOR YOU', rot: 0.2 }); } } }),
    st('exec', w(55, 'ceos'), { x: 1180, anim: 'slideR', pose: { arms: 'cheer', e: 'laugh' }, keys: [[w(55, 'hoping'), { arms: 'offerL', e: 'happy' }]],
      hold: { l: (ctx, hx, hy) => { } } }),
    card('CEO of ANOTHER company', 1180, 230, w(55, 'other'), { size: 44 }),
    Fx((ctx, t, lt) => P.doc(ctx, 870, 520, 0.9, { title: 'NEXT DEAL', rows: 4, sign: true, seed: 'nd', rot: -0.1 }), { at: w(55, 'hire'), anim: 'pop', x: 870, y: 520 }),
    nar({ at: L(55, -0.15), x: 1700, s: 0.68, anim: 'none', pose: { e: 'angry', l: 'hip', r: 'hip' } }),
    Fx((ctx, t, lt) => { const k = ease.outBack(clamp(lt / 0.5)); D.text(ctx, 'SPINNING', 860, 880, { size: 150 * k, font: FONT.marker, color: COL.red, rot: (1 - k) * 6 + Math.sin(t * 2) * 0.04 }); }, { at: w(55, 'spinning'), anim: 'none' }),
  ]),
  // 56 One bank, Credit Suisse First Boston ... over a million dollars ... commissions worth up to 65% of their profits.
  scene(L(56, -0.15), [
    Logo('creditsuisse', { at: L(56, 0.2), x: 520, y: 200, h: 120, maxW: 560 }),
    st('exec', w(56, 'executives'), { x: 520, y: 1000, s: 1.5, pose: { arms: 'cheer', e: 'laugh' }, keys: [[w(56, 'million'), { jump: 50 }]] }),
    card('special trading accounts', 520, 340, w(56, 'special'), { size: 44 }),
    big('$1,000,000+', w(56, 'million'), { x: 520, y: 470, size: 100, color: COL.green, rot: -0.06 }),
    shot('nasaa_settlement', w(56, 'according', -0.2), { box: [960, 120, 900, 520], f: 'h0', z: 1.1, hl: [[0, w(56, 'regulators')]] }),
    pie([{ v: 35, color: COL.green, label: 'kept' }, { v: 65, color: COL.red, label: 'back to bank', textColor: '#fff', size: 34 }], w(56, 'commissions'), { x: 1400, y: 840, r: 190, seed: 'kb' }),
    big('up to 65%', w(56, 'sixty'), { x: 1000, y: 900, size: 90, color: COL.red }),
  ]),
  // 57 In 2003, ten of the biggest firms ... $1.4 billion ... Spinning was banned.
  scene(L(57, -0.15), [
    shot('pbs_settlement', L(57, -0.15), { f: 'h1', z: 1.15, hl: [[1, w(57, 'ten')], [0, w(57, 'spinning'), COL.hlPink]], keys: [[w(57, 'spinning', -0.4), { f: 'h0' }]] }),
    big('$1.4 BILLION', w(57, 'one'), { x: 760, y: 900, size: 120, color: COL.dgreen, stroke: '#fff', strokeW: 14, out: w(57, 'spinning', -0.2) }),
    Pr('gavel', { at: w(57, 'settlement'), x: 1500, y: 300, s: 1.4, anim: 'drop' }),
    stamp('BANNED', w(57, 'banned'), { x: 760, y: 860, size: 130 }),
    peek(L(57, 0.2), { pose: { l: 'stick', e: 'relief' } }),
  ]),
  // 58 So... problem solved, right?
  scene(L(58, -0.1), [
    nar({ at: L(58, -0.1), x: 960, s: 0.92, anim: 'none', pose: { e: 'relief', l: 'raise', r: 'raise' } }),
    Txt('PROBLEM SOLVED?', { at: w(58, 'problem'), x: 960, y: 140, size: 110, font: FONT.marker, color: COL.green }),
  ]),
  // 59 Not even close. Because the IPO pop... is actually the SMALL money.
  scene(L(59, -0.1), [
    nar({ at: L(59, -0.1), x: 1450, s: 0.85, anim: 'none', pose: { e: 'serious', r: 'forward' }, keys: [[w(59, 'small'), { e: 'smug', l: 'pointDown', r: 'relax' }]] }),
    Pr('coin', { at: w(59, 'pop'), x: 380, y: 760, s: 0.7 }), note('the IPO pop', w(59, 'pop'), { x: 380, y: 650, size: 56 }),
    Pr('moneyBag', { at: w(59, 'small'), x: 880, y: 560, s: 3.2, label: '$$$', anim: 'drop' }),
    note('the REAL money', w(59, 'small', 0.4), { x: 880, y: 160, size: 70, color: COL.dgreen }),
  ]),
  // 60 June 12th, 2026. SpaceX goes public.
  scene(L(60, -0.1), [
    Pr('calendar', { at: L(60, -0.1), x: 420, y: 360, s: 1.6, top: 'JUN', big: '12', sub: '2026' }),
    Logo('spacex', { at: w(60, 'spacex'), x: 1180, y: 220, h: 70, maxW: 640 }),
    Fx((ctx, t, lt) => P.rocket(ctx, 1180, 900 - ease.in(clamp(lt / 1.6)) * 700, 1.4, { flame: true, t, label: '' }), { at: w(60, 'goes'), anim: 'none' }),
  ]),
  // 61 biggest IPO ... Priced at $135. Closed ... 161. Up 19%.
  scene(L(61, -0.15), [
    shot('npr_spacex', L(61, -0.15), { f: 'top', hl: [[0, w(61, 'closed')]], keys: [[w(61, 'priced'), { f: 'h0', z: 1.2 }]] }),
    Pr('tag', { at: w(61, 'priced', 0.3), x: 1550, y: 250, s: 1.3, label: '$135', rot: -0.2 }),
    big('$161', w(61, 'closed', 0.3), { x: 1550, y: 480, size: 120, color: COL.green }),
    big('+19%', w(61, 'nineteen'), { x: 1550, y: 640, size: 120, color: COL.green, rot: -0.08 }),
    peek(L(61), { x: 1760, s: 0.8 }),
  ]),
  // 62 And that same day... Elon Musk becomes the first TRILLIONAIRE in human history.
  scene(L(62, -0.15), [
    shot('tc_trillionaire', L(62, -0.15), { box: [70, 50, 1100, 700], f: 'top', hl: [[0, w(62, 'trillionaire', -0.2)]], keys: [[w(62, 'elon'), { f: 'h0', z: 1.1 }]], out: w(62, 'trillionaire', 0.6) }),
    nar({ at: L(62, -0.15), x: 1500, s: 0.85, anim: 'none', pose: { e: 'smug' }, keys: [[w(62, 'trillionaire'), { e: 'laugh', l: 'raise', r: 'raise', jump: 60, x: 960, s: 0.95, mv: 0.4 }]] }),
    Pr('crown', { at: w(62, 'trillionaire', 0.3), x: 960, y: 395, s: 0.85, anim: 'drop' }),
    moneyRain(w(62, 'trillionaire', 0.2), { n: 30 }),
    big('TRILLIONAIRE', w(62, 'trillionaire', 0.4), { x: 960, y: 150, size: 140, color: COL.gold, stroke: INK, strokeW: 8 }),
  ]),
  // 63 less than 5% of SpaceX was actually up for sale. Everything else? Already owned. By Musk... by early investors... by employees.
  scene(L(63, -0.15), [
    pie([{ v: 95.75, color: '#ced4da', label: '' }, { v: 4.25, color: COL.orange, label: '' }], w(63, 'less', -0.2), { x: 620, y: 560, r: 330, seed: 'fl' }),
    tagArrow('for sale: < 5%', 1000, 210, 690, 260, w(63, 'five'), { dx: 120 }),
    shot('kucoin_float', w(63, 'sale'), { box: [1120, 360, 760, 330], f: 'h0', z: 1.0, hl: [[0, w(63, 'sale', 0.3)]], out: w(63, 'everything', -0.05) }),
    note('already owned', w(63, 'already'), { x: 620, y: 600, size: 70 }),
    Fx((ctx, t) => drawMascot(ctx, { x: 1260, y: 640, s: 0.42, t, expr: blendExpr('smug', 'smug', 1), still: true }), { at: w(63, 'musk'), anim: 'pop', x: 1260, y: 520 }),
    note('Musk', w(63, 'musk'), { x: 1260, y: 700, size: 52 }),
    st('fund1', w(63, 'early'), { x: 1500, y: 640, s: 0.9, pose: { e: 'smug' } }), note('early investors', w(63, 'early'), { x: 1500, y: 700, size: 46 }),
    st('emp', w(63, 'employees'), { x: 1720, y: 640, s: 0.9, pose: { e: 'happy' } }), note('employees', w(63, 'employees'), { x: 1720, y: 700, size: 46 }),
  ]),
  // 64 So the real question isn't who got the IPO shares. It's who got in BEFORE there was an IPO at all.
  scene(L(64, -0.15), [
    Fx((ctx, t, lt) => {
      const p = ease.out(clamp(lt / 0.8));
      D.arrow(ctx, 160, 700, 160 + 1200 * p, 700, { w: 8, color: INK, bend: 0, p: 1, seed: 'tl' });
      D.text(ctx, 'private years', 520, 770, { size: 54, color: COL.gray });
      D.line(ctx, [[1150, 660], [1150, 740]], { w: 6, seed: 'ipo' }); D.text(ctx, 'IPO', 1150, 620, { size: 64, font: FONT.marker });
    }, { at: L(64, -0.1), anim: 'none' }),
    Fx((ctx, t, lt) => D.highlight(ctx, 170, 660, 940 * ease.out(clamp(lt / 0.8)), 80, 1, COL.hlGreen, 'pv'), { at: w(64, 'before'), anim: 'none' }),
    big('who got in BEFORE?', w(64, 'before'), { x: 640, y: 380, size: 110, color: COL.dgreen }),
    nar({ at: L(64, -0.15), x: 1600, anim: 'none', pose: { e: 'serious', l: 'relax' }, keys: [[w(64, 'before'), { l: 'point', e: 'determined' }]] }),
  ]),
  // 65 August 2008. three rockets... all three have failed. running out of money. Most investors won't touch it.
  scene(L(65, -0.15), [
    Pr('calendar', { at: L(65, -0.15), x: 260, y: 240, s: 1.1, top: 'AUG', big: '08', sub: '2008' }),
    ...rocketBoom(640, 560, w(65, 'three')),
    ...rocketBoom(960, 560, w(65, 'rockets', 0.2)),
    ...rocketBoom(1280, 560, w(65, 'failed', -0.3)),
    Fx((ctx, t, lt) => { P.moneyBag(ctx, 640, 900, 0.9, { label: '', color: '#d8c8a8' }); D.text(ctx, 'running out of money', 960, 900, { size: 56, color: COL.red, font: FONT.marker }); }, { at: w(65, 'running'), anim: 'pop', x: 960, y: 900 }),
    st('fund2', w(65, 'investors'), { x: 1650, s: 1.5, flip: true, pose: { arms: 'stop', e: 'angry' } }),
    Bub('No thanks.', { at: w(65, 'touch'), x: 1600, y: 320, tx: 1640, ty: 470, size: 46 }),
  ]),
  // 66 Then a venture firm called Founders Fund... co-founded by Peter Thiel... writes a $20 million check.
  scene(L(66, -0.15), [
    st('ff', L(66, -0.15), { x: 560, s: 1.7, anim: 'slideL', pose: { arms: 'hips', e: 'determined' }, keys: [[w(66, 'writes'), { arms: 'offerR', e: 'smug' }]],
      hold: { r: (ctx, hx, hy) => { } } }),
    card('FOUNDERS FUND', 560, 200, w(66, 'founders'), { size: 56, fill: '#f1f3f5' }),
    note('co-founded by Peter Thiel', w(66, 'peter'), { x: 560, y: 310, size: 64, color: COL.navy }),
    Fx((ctx, t, lt) => {
      ctx.save(); ctx.translate(1180, 560); ctx.rotate(-0.06);
      D.rect(ctx, -330, -140, 660, 280, { fill: '#e6fcf5', w: 6, r: 10, seed: 'chk' });
      D.text(ctx, 'PAY TO: SpaceX', -300, -80, { size: 44, align: 'left', font: FONT.hand });
      D.text(ctx, '$20,000,000', 140, 10, { size: 72, font: FONT.marker, color: COL.dgreen });
      D.line(ctx, [[60, 90], [100, 70], [130, 100], [170, 74], [290, 90]], { w: 4, seed: 'sg' });
      ctx.restore();
    }, { at: w(66, 'twenty'), anim: 'spin', x: 1180, y: 560 }),
  ]),
  scene(w(66, 'writes', -0.1), [
    shot('space_ff2008', w(66, 'writes', -0.1), { f: 'h0', z: 1.2, hl: [[0, w(66, 'twenty', -0.2), COL.hlYellow, 0.45]] }),
    Fx((ctx, t, lt) => {
      ctx.save(); ctx.translate(1500, 820); ctx.rotate(-0.06); ctx.scale(0.7, 0.7);
      D.rect(ctx, -330, -140, 660, 280, { fill: '#e6fcf5', w: 6, r: 10, seed: 'chk' });
      D.text(ctx, 'PAY TO: SpaceX', -300, -80, { size: 44, align: 'left', font: FONT.hand });
      D.text(ctx, '$20,000,000', 140, 10, { size: 72, font: FONT.marker, color: COL.dgreen });
      D.line(ctx, [[60, 90], [100, 70], [130, 100], [170, 74], [290, 90]], { w: 4, seed: 'sg' });
      ctx.restore();
    }, { at: w(66, 'dollar', -0.2), anim: 'spin', x: 1500, y: 820 }),
  ]),
  // 67-70 dialogue: skeptic vs Founders Fund
  scene(L(67, -0.15), [
    ...rocketBoom(960, 520, L(67, 0.3), { s: 0.7 }),
    st('skeptic', L(67, -0.15), { x: 500, anim: 'none', pose: { arms: 'pointR', e: 'confused' }, keys: [[L(69), { arms: 'shrug', e: 'surprised' }], [L(70, 1), { arms: 'thinkR', e: 'skeptical' }]] }),
    st('ff', L(67, -0.15), { x: 1420, anim: 'none', flip: true, pose: { arms: 'hips', e: 'smug' }, keys: [[L(68), { e: 'happy' }], [L(70), { arms: 'offerR', e: 'determined' }]] }),
    say("You're giving money to a rocket company whose rockets keep EXPLODING?", 67, 500, { maxW: 620 }),
    say('Yes.', 68, 1420),
    say('Why?', 69, 500),
    say('Because if this works... nobody will ever get in this cheap again.', 70, 1420, { maxW: 600 }),
  ]),
  // 71 Six weeks later, the fourth rocket makes it to orbit.
  scene(L(71, -0.1), [
    Fx((ctx) => { D.circle(ctx, 960, 1300, 620, { fill: '#a5d8ff', w: 6, seed: 'earth' }); D.ellipse(ctx, 760, 900, 140, 60, { fill: '#8ce99a', w: 4, seed: 'land' }); }, { at: L(71, -0.1), anim: 'slideU' }),
    Fx((ctx, t, lt) => { const a = -2.3 + ease.inOut(clamp(lt / 2.2)) * 1.5; P.rocket(ctx, 960 + Math.cos(a) * 760, 1300 + Math.sin(a) * 760, 0.9, { rot: a + Math.PI, flame: true, t }); }, { at: w(71, 'fourth'), anim: 'none' }),
    Txt('ORBIT!', { at: w(71, 'orbit'), x: 960, y: 160, size: 130, font: FONT.marker, color: COL.blue }),
    nar({ at: w(71, 'orbit', -0.2), x: 1650, s: 0.72, anim: 'slideR', pose: { e: 'laugh', l: 'raise', r: 'raise', jump: 50 } }),
  ]),
  // 72 Founders Fund puts about $600 million ... worth more than FIFTY billion.
  scene(L(72, -0.15), [
    shot('tnw_ff50b', L(72, -0.15), { f: 'h1', z: 1.15, hl: [[1, w(72, 'six')], [0, w(72, 'fifty', -0.2), COL.hlGreen]], keys: [[w(72, 'ipo', -0.3), { f: 'h0' }]] }),
    peek(L(72), { keys: [[w(72, 'fifty'), { e: 'surprised' }]] }),
    big('$600M → $50B+', w(72, 'fifty', 0.3), { x: 740, y: 940, size: 110, color: COL.dgreen, stroke: '#fff', strokeW: 14 }),
  ]),
  // 73 Google bought in back in 2015, when SpaceX was worth around $12 billion ... well over a HUNDRED billion.
  scene(L(73, -0.15), [
    Logo('google', { at: L(73, -0.15), x: 380, y: 230, h: 120, maxW: 380 }),
    Pr('calendar', { at: w(73, 'back'), x: 380, y: 560, s: 1.0, top: 'GOOGLE', big: '15', sub: '2015' }),
    Pr('moneyBag', { at: w(73, 'twelve'), x: 800, y: 760, s: 1.0, label: '$12B' }),
    note('SpaceX value', w(73, 'twelve'), { x: 800, y: 900, size: 50 }),
    Arr(930, 760, 1180, 560, { at: w(73, 'ipo'), color: COL.green }),
    Pr('moneyBag', { at: w(73, 'hundred', -0.2), x: 1360, y: 560, s: 2.6, label: '$$$', anim: 'drop' }),
    note("Google's stake at the IPO", w(73, 'stake'), { x: 1360, y: 880, size: 52 }),
    big('100 BILLION+', w(73, 'hundred'), { x: 1360, y: 170, size: 110, color: COL.dgreen }),
  ]),
  // 74 employees ... half a million dollars in SpaceX stock back in 2020 ... NINETEEN million on IPO day.
  scene(L(74, -0.15), [
    st('emp', L(74, -0.15), { x: 500, anim: 'slideL', pose: { arms: 'hold', e: 'happy' }, keys: [[w(74, 'nineteen'), { arms: 'cheer', e: 'laugh', jump: 60 }]] }),
    st('emp2', L(74, 0.3), { x: 300, y: 1000, s: 1.3, pose: { arms: 'cheer', e: 'laugh' } }),
    Pr('moneyBag', { at: w(74, 'half'), x: 1000, y: 760, s: 0.9, label: '$500K' }), note('2020', w(74, 'half'), { x: 1000, y: 890, size: 50 }),
    Arr(1100, 720, 1260, 600, { at: w(74, 'sitting'), color: COL.green }),
    Pr('moneyBag', { at: w(74, 'nineteen'), x: 1480, y: 600, s: 2.4, label: '$19M', anim: 'drop' }), note('IPO day', w(74, 'nineteen'), { x: 1480, y: 900, size: 50 }),
  ]),
  // 75 So why didn't YOU buy SpaceX in 2015?
  scene(L(75, -0.1), [
    nar({ at: L(75, -0.1), x: 960, s: 1.15, y: 1150, anim: 'none', pose: { e: 'skeptical', r: 'forward' } }),
    Txt("why didn't YOU buy?", { at: w(75, 'you'), x: 960, y: 140, size: 110, font: FONT.marker, color: COL.red }),
  ]),
  // 76 Well... because you weren't allowed to.
  scene(L(76, -0.1), [
    nar({ at: L(76, -0.1), x: 1400, anim: 'none', pose: { e: 'laugh', l: 'shrug', r: 'shrug' } }),
    Pr('padlock', { at: w(76, 'allowed'), x: 620, y: 520, s: 2.4, anim: 'drop' }),
    stamp('NOT ALLOWED', w(76, 'allowed', 0.3), { x: 620, y: 860, size: 90 }),
  ]),
  // 77-84 dialogue: cashier vs the gatekeeper of private markets
  scene(L(77, -0.15), [
    Pr('door', { at: L(77, -0.15), x: 1700, y: 900, s: 1.6, label: 'PRIVATE', anim: 'none' }),
    Pr('rope', { at: L(77, -0.15), x: 960, y: 880, s: 1.0, w: 300, anim: 'none' }),
    st('cashier', L(77, -0.15), { x: 500, anim: 'none', pose: { arms: 'wave', e: 'happy' },
      keys: [[L(79), { arms: 'thinkL', e: 'worried' }], [L(81), { arms: 'shrug', e: 'confused' }], [L(83), { arms: 'raise', e: 'angry', jump: 30 }], [L(84, 0.4), { arms: 'rest', e: 'sad' }]] }),
    st('gate', L(77, -0.15), { x: 1340, anim: 'none', flip: true, pose: { arms: 'hips', e: 'skeptical' },
      keys: [[L(80), { arms: 'stop', e: 'smug' }], [L(82), { arms: 'hips', e: 'happy' }], [L(84), { e: 'smug' }]] }),
    say("Hi. I'd like to invest in SpaceX, please.", 77, 500),
    say('Are you an ACCREDITED investor?', 78, 1340),
    say("I'm... a cashier.", 79, 500),
    say('Then no.', 80, 1340),
    say('Why not?', 81, 500),
    say('For your protection.', 82, 1340),
    say('Protection from WHAT?', 83, 500),
    say('...From risk.', 84, 1340),
  ]),
  // 85 US securities law ... net worth over $1 million, not counting your home ... income over $200,000 a year. Everyone else waits for the IPO.
  scene(L(85, -0.15), [
    Fx((ctx, t, lt) => {
      D.rect(ctx, 140, 110, 1100, 640, { fill: COL.paper, w: 6, r: 10, seed: 'acc' });
      D.text(ctx, 'ACCREDITED INVESTOR', 690, 190, { size: 74, font: FONT.marker, color: COL.navy });
    }, { at: L(85, -0.15), anim: 'pop', x: 690, y: 430 }),
    Txt('✔ net worth over $1,000,000', { at: w(85, 'net'), x: 200, y: 330, size: 60, font: FONT.hand, align: 'left' }),
    Txt('(not counting your home)', { at: w(85, 'home'), x: 260, y: 420, size: 50, font: FONT.hand, color: COL.gray, align: 'left' }),
    Pr('house', { at: w(85, 'home'), x: 1060, y: 420, s: 0.6 }), cross(1060, 410, 70, w(85, 'home', 0.2)),
    Txt('OR', { at: w(85, 'or'), x: 690, y: 510, size: 60, font: FONT.marker, color: COL.red }),
    Txt('✔ income over $200,000 a year', { at: w(85, 'income'), x: 200, y: 620, size: 60, font: FONT.hand, align: 'left' }),
    Fx((ctx, t) => { for (let i = 0; i < 8; i++) drawStick(ctx, { id: 'q' + i, hair: ['spiky', 'long', 'bald', 'curly', 'side', 'messy', 'afro', 'bun'][i], hairColor: ['#222', '#7a4b22', '#000', '#c9a13b', '#333', '#5a3b1f', '#111', '#a0522d'][i], skin: [COL.skin, COL.skin2, COL.skin3, COL.skin4][i % 4] }, { x: 200 + i * 120, y: 1010, s: 0.62, t: t + i, expr: i % 3 ? 'neutral' : 'sad' }); }, { at: w(85, 'everyone'), anim: 'slideL', x: 600, y: 930 }),
    Pr('door', { at: w(85, 'everyone'), x: 1250, y: 860, s: 0.75, label: 'IPO' }),
    nar({ at: L(85, -0.15), x: 1650, s: 0.75, anim: 'none', pose: { e: 'serious', l: 'stick' }, stick: 'l', stickLen: 220 }),
  ]),
  // 86 And the IPO keeps coming later... and later.
  scene(L(86, -0.1), [
    Fx((ctx, t, lt) => { const n = Math.floor(lt * 3); for (let i = 0; i < Math.min(n + 1, 4); i++) P.calendar(ctx, 300 + i * 260, 480, 0.9, { top: 'YEAR', big: String(1 + i * 4), sub: 'still private', seed: 'yc' + i }); }, { at: L(86, -0.1), anim: 'none' }),
    Pr('hourglass', { at: w(86, 'later'), x: 760, y: 840, s: 1.0 }),
    nar({ at: L(86, -0.1), x: 1620, anim: 'none', pose: { e: 'sad', r: 'chin' } }),
  ]),
  // 87 Back in 1999 and 2000 ... about FIVE years old ... more like ELEVEN.
  scene(L(87, -0.15), [
    shot('ritter_age', L(87, -0.15), { box: [40, 40, 1840, 640], f: 'h0', z: 1.0, keys: [[w(87, 'typical'), { f: 'h1', z: 1.6 }]], nocap: true, hl: [[0, L(87, 0.2)], [1, w(87, 'five'), COL.hlYellow, 0.6], [2, w(87, 'eleven'), COL.hlGreen, 0.6]] }),
    note('median age of companies at IPO', w(87, 'typical'), { x: 760, y: 720, size: 60, color: COL.red }),
    big('5 years', w(87, 'five', 0.2), { x: 420, y: 820, size: 120, color: COL.orange }),
    Arr(640, 820, 900, 820, { at: w(87, 'over'), color: INK, bend: 0 }),
    big('11 years', w(87, 'eleven', 0.2), { x: 1140, y: 820, size: 120, color: COL.dgreen }),
    nar({ at: L(87, -0.15), x: 1650, y: 1060, s: 0.6, anim: 'slideU', pose: { e: 'awe', l: 'point' } }),
  ]),
  // 88 When Amazon went public in 1997, the whole company was worth about $438 MILLION. Regular people got to ride almost the entire journey.
  scene(L(88, -0.15), [
    shot('tc_amazon438', L(88, -0.15), { f: 'h0', z: 1.2, hl: [[0, w(88, 'worth')]], out: w(88, 'regular', -0.05) }),
    peek(L(88, 0.2), { out: w(88, 'regular', -0.05) }),
    Fx((ctx, t, lt) => {
      const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push([180 + u * 1500, 900 - Math.pow(u, 2.6) * 700 + Math.sin(u * 30) * 14 * u]); }
      const p = ease.inOut(clamp(lt / 2.5));
      D.linePartial(ctx, pts, p, { w: 10, color: COL.green, seed: 'amz' });
      D.line(ctx, [[160, 140], [160, 940], [1720, 940]], { w: 6, seed: 'ax' });
      D.text(ctx, '1997', 200, 990, { size: 44, color: COL.gray }); D.text(ctx, 'today', 1660, 990, { size: 44, color: COL.gray });
      const k = Math.floor(p * 40), [x, y] = pts[k];
      drawStick(ctx, CAST.you, { x, y: y - 6, s: 0.55, t, expr: 'laugh', armL: [-150, -10], armR: [150, 10] });
    }, { at: w(88, 'regular'), anim: 'none' }),
    Txt('$438M', { at: w(88, 'regular'), x: 300, y: 820, size: 60, font: FONT.marker, color: COL.dgreen }),
  ]),
];
