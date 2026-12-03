// Storyboard part 1: lines 1-42 (Anthropic IPO night, the book, money left on the table, Amazon 1997, allocation)
import { M, St, Shot, Txt, Pr, Logo, Bub, Arr, Fx, Chart, Bars, scene, A, D, P, COL, FONT, INK,
  L, E, w, CAST, nar, peek, shot, big, note, st, board, pie, stamp, qmarks, moneyRain, tagArrow, cross, say, NIGHT, hline, card } from './kit.js';
import { clamp, ease, lerp } from './core.js';

export const partA = () => [
  // 1 November 19th, 2026... Anthropic goes public.
  scene(0, [
    Pr('calendar', { at: 0.15, x: 520, y: 360, s: 1.6, top: 'NOV', big: '19', sub: '2026' }),
    Logo('anthropic', { at: w(1, 'anthropic'), x: 520, y: 760, h: 110, maxW: 620 }),
    nar({ at: 0, x: 1380, anim: 'slideR', keys: [[w(1, 'goes'), { r: 'present', e: 'serious' }]], pose: { e: 'serious' } }),
  ], { drift: 0.03 }),
  // 2 The BIGGEST IPO in history. $81 BILLION raised... bigger than SpaceX... bigger than Saudi Aramco.
  scene(L(2, -0.15), [
    shot('globe_record', L(2, -0.15), { box: [70, 40, 1330, 1000], f: 'top', keys: [[w(2, 'history'), { z: 1.08 }]] }),
    peek(L(2), { pose: { l: 'stick', e: 'awe' } }),
  ]),
  scene(w(2, 'eighty', -0.1), [
    big('$81 BILLION', w(2, 'eighty'), { x: 960, y: 170, size: 150, color: COL.dgreen }),
    Pr('moneyBag', { at: w(2, 'billion'), x: 960, y: 600, s: 2.4, label: '$', anim: 'drop' }),
    Logo('anthropic', { at: w(2, 'billion'), x: 960, y: 905, h: 60, maxW: 420 }),
    Pr('moneyBag', { at: w(2, 'spacex'), x: 520, y: 690, s: 1.45, anim: 'pop' }),
    Logo('spacex', { at: w(2, 'spacex'), x: 520, y: 905, h: 46, maxW: 320 }),
    Pr('moneyBag', { at: w(2, 'saudi'), x: 1420, y: 730, s: 1.2, anim: 'pop', color: '#b9a57c' }),
    note('Saudi Aramco', w(2, 'saudi'), { x: 1420, y: 905, size: 56 }),
    Pr('crown', { at: w(2, 'saudi', 0.6), x: 960, y: 330, s: 1.3, anim: 'drop' }),
  ]),
  // 3 The night before, the price is set. $83 a share.
  scene(L(3, -0.2), [
    Pr('skyline', { at: L(3, -0.2), x: 960, y: 1000, s: 1.25, night: true, anim: 'fade' }),
    Fx((ctx) => { D.circle(ctx, 1560, 190, 70, { fill: '#fff3bf', w: 5 }); }, { at: L(3, -0.2), anim: 'fade' }),
    Pr('tag', { at: w(3, 'eighty'), x: 960, y: 430, s: 2.3, label: '$83', rot: -0.2, anim: 'spin' }),
    Pr('clock', { at: w(3, 'price'), x: 380, y: 250, s: 0.9, h: 11, m: 55 }),
  ], { bg: NIGHT }),
  // 4 Then the next morning, the very first trade happens at... $111.
  scene(L(4, -0.15), [
    Pr('bell', { at: L(4), x: 450, y: 330, s: 1.4, anim: 'drop' }),
    Logo('nasdaq', { at: L(4, 0.3), x: 450, y: 620, h: 90, maxW: 420 }),
    nar({ at: L(4, -0.15), x: 1500, anim: 'none', pose: { e: 'neutral', l: 'relax' },
      keys: [[w(4, 'first'), { l: 'present', e: 'awe' }], [w(4, 'hundred'), { e: 'surprised', l: 'raise', r: 'raise', jump: 50 }]] }),
    Pr('phone', { at: w(4, 'first'), x: 900, y: 560, s: 1.6, screen: 'buy', price: '$111', label: 'BUY', ticker: 'ANT' }),
    big('$111!', w(4, 'hundred'), { x: 900, y: 170, size: 170, color: COL.green, anim: 'pop' }),
  ]),
  // 5 That's a 34% jump... before most people could even open the app.
  scene(L(5, -0.15), [
    shot('stockanalysis_open', L(5, -0.15), { f: 'top', hl: [[0, w(5, 'thirty')]], keys: [[w(5, 'thirty'), { f: 'h0', z: 1.25 }]] }),
    peek(L(5), { keys: [[w(5, 'before'), { e: 'smug' }]] }),
  ]),
  // 6 So you open the app. You hit buy. And congratulations... you just paid $111 for something somebody ELSE got for 83... last night.
  scene(L(6, -0.15), [
    st('you', L(6, -0.15), { x: 520, y: 1000, anim: 'slideL', pose: { arms: 'phoneR', e: 'happy' },
      keys: [[w(6, 'congratulations'), { e: 'laugh', jump: 30 }], [w(6, 'something'), { e: 'confused', arms: 'phoneR' }]],
      hold: { r: (ctx, hx, hy) => P.phone(ctx, hx + 26, hy - 40, 0.55, { screen: 'buy', price: '$111' }) } }),
    Fx((ctx, t) => { const k = Math.max(0, Math.sin((t - A(w(6, 'buy'))) * 14)); if (t > A(w(6, 'buy')) && t < A(w(6, 'buy')) + 0.5) D.text(ctx, 'TAP!', 760, 420, { size: 70 + k * 10, font: FONT.marker, color: COL.red, rot: -0.2 }); }, { at: w(6, 'buy') }),
    Fx((ctx, t, lt) => { for (let i = 0; i < 18; i++) { const a = i * 2.1, r = 80 + lt * 420; const x = 520 + Math.cos(a) * r, y = 380 + Math.sin(a) * r * 0.6 + lt * lt * 300; ctx.fillStyle = [COL.red, COL.yellow, COL.blue, COL.green][i % 4]; ctx.fillRect(x, y, 14, 22); } }, { at: w(6, 'congratulations'), out: w(6, 'congratulations', 1.6) }),
    nar({ at: w(6, 'congratulations', -0.2), x: 1560, s: 0.72, anim: 'slideR', pose: { e: 'laugh' }, keys: [[w(6, 'something'), { e: 'smug', l: 'point' }]] }),
    st('fat', w(6, 'somebody'), { x: 1080, y: 1000, s: 1.55, pose: { arms: 'offerR', e: 'smug' },
      hold: { r: (ctx, hx, hy) => P.tag(ctx, hx + 40, hy - 10, 0.8, { label: '$83', rot: 0.2 }) } }),
    Txt('paid $111', { at: w(6, 'paid'), x: 520, y: 180, size: 80, font: FONT.marker, color: COL.red }),
    Txt('got it for $83', { at: w(6, 'eighty'), x: 1100, y: 180, size: 80, font: FONT.marker, color: COL.dgreen }),
  ]),
  // 7 Wait. Who got it for 83?
  scene(L(7, -0.1), [
    nar({ at: L(7, -0.1), x: 960, s: 0.95, anim: 'none', pose: { e: 'confused', l: 'shrug', r: 'shrug' }, keys: [[w(7, 'who'), { r: 'head', l: 'relax', tilt: -6 }]] }),
    qmarks(960, 330, w(7, 'who')),
    Pr('tag', { at: w(7, 'eighty'), x: 450, y: 520, s: 1.6, label: '$83', rot: -0.2 }),
  ]),
  // 8 Not you. Not me. Probably not anyone you know.
  scene(L(8, -0.1), [
    nar({ at: L(8, -0.1), x: 1400, s: 0.85, anim: 'none', pose: { e: 'serious', r: 'forward' },
      keys: [[w(8, 'me'), { r: 'chest', l: 'relax' }], [w(8, 'probably'), { r: 'relax', l: 'shrug', e: 'skeptical' }]] }),
    st('you', w(8, 'you'), { x: 300, y: 820, s: 1.0, pose: { e: 'sad' } }), cross(300, 620, 90, w(8, 'you', 0.2)),
    Fx((ctx) => { D.circle(ctx, 620, 520, 110, { fill: '#f1f3f5', w: 5 }); D.text(ctx, 'me', 620, 525, { size: 70, font: FONT.marker }); }, { at: w(8, 'me'), anim: 'pop', x: 620, y: 520 }),
    cross(620, 520, 90, w(8, 'me', 0.2)),
    Fx((ctx, t) => { for (let i = 0; i < 4; i++) D.circle(ctx, 880 + i * 30, 840, 34, { fill: [COL.skin, COL.skin2, COL.skin3, COL.skin4][i], w: 4, seed: 'f' + i }); }, { at: w(8, 'anyone'), anim: 'pop', x: 920, y: 840 }),
    cross(925, 840, 80, w(8, 'know')),
  ]),
  // 9-10 By the next evening, the stock is down to $88 ... are already down TWENTY percent. / The people who got the $83 shares? Still up.
  scene(L(9, -0.15), [
    Chart({ at: L(9, -0.15), box: [120, 160, 1150, 700], min: 75, max: 120, ref: { v: 83, label: 'IPO price $83' },
      pts: [[L(9, -0.15), 83, ''], [L(9, 0.5), 111, '$111'], [w(9, 'eighty'), 88, '$88', 'below']], xLabels: ['night before', 'first trade', 'next evening'] }),
    nar({ at: L(9, -0.15), x: 1600, anim: 'none', pose: { e: 'neutral', l: 'relax' },
      keys: [[w(9, 'eighty'), { l: 'pointDown', e: 'worried' }], [w(9, 'twenty'), { e: 'sad' }], [L(10), { l: 'point', e: 'smug' }]] }),
    big('-20%', w(9, 'twenty'), { x: 1080, y: 330, size: 130, color: COL.red }),
    Arr(1040, 400, 960, 560, { at: w(9, 'twenty', 0.2) }),
    big('STILL UP', w(10, 'still'), { x: 360, y: 420, size: 90, color: COL.green, rot: -0.1 }),
    Arr(360, 480, 300, 690, { at: w(10, 'still', 0.2), color: COL.green }),
  ]),
  // 11 And the people who owned Anthropic before ANY of this happened... made the kind of money that makes that 34% look like pocket change.
  scene(L(11, -0.15), [
    Fx((ctx) => { for (let i = 0; i < 7; i++) P.cashStack(ctx, 330 + (i % 4) * 150 + (i > 3 ? 75 : 0), 900 - (i > 3 ? 120 : 0), 1.3, { n: 5, seed: 'cs' + i }); }, { at: w(11, 'made'), anim: 'slideU', x: 560, y: 820 }),
    st('insider', L(11, -0.1), { x: 560, y: 690, s: 1.35, pose: { arms: 'cheer', e: 'laugh' }, keys: [[w(11, 'made'), { jump: 40 }]] }),
    Logo('anthropic', { at: L(11, 0.4), x: 560, y: 120, h: 60, maxW: 420 }),
    note('owned it BEFORE', L(11, 0.6), { x: 560, y: 205, size: 60, color: COL.red }),
    Pr('coin', { at: w(11, 'pocket'), x: 1150, y: 760, s: 0.7 }), note('34%', w(11, 'pocket'), { x: 1150, y: 660, size: 56 }),
    nar({ at: L(11, -0.15), x: 1560, anim: 'none', pose: { e: 'awe' }, keys: [[w(11, 'pocket'), { e: 'laugh', l: 'pointDown' }]] }),
  ]),
  // 12 So how does this actually work? How do insiders get rich from the biggest IPOs... before you're even allowed to buy?
  scene(L(12, -0.15), [
    nar({ at: L(12, -0.15), x: 1450, s: 0.9, anim: 'none', pose: { e: 'confused', r: 'think' }, keys: [[w(12, 'insiders'), { e: 'skeptical' }], [w(12, 'allowed'), { r: 'forward', e: 'serious' }]] }),
    Txt('How do insiders', { at: w(12, 'insiders'), x: 620, y: 300, size: 110, font: FONT.marker }),
    Txt('get RICH?', { at: w(12, 'rich'), x: 620, y: 440, size: 130, font: FONT.marker, color: COL.dgreen }),
    Pr('padlock', { at: w(12, 'allowed'), x: 620, y: 740, s: 1.5, anim: 'drop' }),
  ]),
  // 13 Well... it all starts in a room you were never invited into.
  scene(L(13, -0.1), [
    Pr('door', { at: L(13, -0.1), x: 640, y: 930, s: 1.9, label: 'PRIVATE', anim: 'fade' }),
    Pr('rope', { at: w(13, 'never'), x: 640, y: 860, s: 1.3, w: 620 }),
    Pr('ticket', { at: w(13, 'invited'), x: 1020, y: 330, s: 1.2, label: 'VIP', sub: 'INVITE ONLY' }),
    nar({ at: L(13, -0.1), x: 1500, anim: 'none', pose: { e: 'smug' }, keys: [[w(13, 'room'), { l: 'point' }]] }),
  ]),
  // 14 New York. The night before the bell.
  scene(L(14, -0.1), [
    Pr('skyline', { at: L(14, -0.1), x: 960, y: 1010, s: 1.3, night: true, anim: 'fade' }),
    Pr('sign', { at: L(14, 0.2), x: 560, y: 380, s: 1.3, label: 'WALL ST' }),
    Pr('bell', { at: w(14, 'bell'), x: 1360, y: 330, s: 1.2 }),
  ], { bg: NIGHT, drift: 0.04 }),
  // 15 Here's the part most people don't know... A small group of investment banks does. They're called underwriters.
  scene(L(15, -0.15), [
    nar({ at: L(15, -0.15), x: 1520, anim: 'none', pose: { e: 'smug', r: 'chest' },
      keys: [[w(15, 'when'), { r: 'relax', l: 'present', e: 'serious' }], [w(15, 'small'), { l: 'stick', e: 'smile' }], [w(15, 'underwriters'), { e: 'happy' }]], stick: null }),
    Txt('The PUBLIC doesn\'t set the price', { at: w(15, 'public', 0.1), x: 680, y: 170, size: 74, font: FONT.marker, out: w(15, 'small', -0.1) }),
    Fx((ctx, t) => {
      const cr = ['#f6c79c', '#e7b07e', '#c98d5c', '#8d5a3b'];
      for (let i = 0; i < 6; i++) {
        const cfg = { id: 'cr' + i, hair: ['spiky', 'long', 'bald', 'curly', 'side', 'messy'][i], hairColor: ['#222', '#7a4b22', '#000', '#c9a13b', '#333', '#5a3b1f'][i], skin: cr[i % 4] };
        drawStickInline(ctx, cfg, 240 + i * 170, 760, t);
      }
    }, { at: w(15, 'public', 0.1), out: w(15, 'small', -0.1), anim: 'pop', x: 680, y: 600 }),
    cross(680, 600, 260, w(15, 'doesnt', 0.2), { out: w(15, 'small', -0.1) }),
    Pr('bank', { at: w(15, 'banks'), x: 300, y: 500, s: 1.1, label: 'BANK' }),
    Logo('goldman', { at: w(15, 'banks', 0.2), x: 660, y: 440, h: 200 }),
    Logo('morganstanley', { at: w(15, 'banks', 0.4), x: 1060, y: 450, h: 110, maxW: 520 }),
    board('UNDERWRITERS', w(15, 'underwriters'), { x: 660, y: 760, w: 900, h: 260, size: 96 }),
  ]),
  // 16 roadshow ... the book
  scene(L(16, -0.15), [
    Pr('calendar', { at: L(16), x: 260, y: 260, s: 1.1, top: 'ROADSHOW', big: '2', sub: 'WEEKS', out: w(16, 'pitching') }),
    st('ceo', w(16, 'bosses'), { x: 200, y: 1000, s: 1.4, anim: 'none', pose: { e: 'happy' }, keys: [[w(16, 'travel'), { x: 760, mv: 2.5 }], [w(16, 'those'), { x: 560, mv: 0.01 }]],
      hold: { r: (ctx, hx, hy) => P.briefcase(ctx, hx + 10, hy + 30, 0.6) }, out: w(16, 'banks', 0.5) }),
    st('banker', w(16, 'bankers'), { x: 60, y: 1000, s: 1.4, anim: 'none', pose: { e: 'smug' }, keys: [[w(16, 'travel'), { x: 520, mv: 2.5 }]], out: w(16, 'banks', 0.5) }),
    Txt('ROADSHOW', { at: w(16, 'roadshow'), x: 640, y: 200, size: 120, font: FONT.marker, color: COL.red, rot: -0.05, out: w(16, 'banks', 0.5) }),
    st('fund1', w(16, 'money'), { x: 1100, y: 1000, s: 1.35, pose: { e: 'neutral', arms: 'hold' }, hold: { l: (ctx, hx, hy) => P.moneyBag(ctx, hx + 30, hy + 10, 0.55) },
      keys: [[w(16, 'those'), { e: 'happy' }]], out: w(16, 'book', -0.3) }),
    st('fund2', w(16, 'managers'), { x: 1400, y: 1000, s: 1.45, pose: { e: 'smug' }, out: w(16, 'book', -0.3) }),
    st('fund3', w(16, 'earth'), { x: 1700, y: 1000, s: 1.35, pose: { e: 'neutral', arms: 'wave' }, out: w(16, 'book', -0.3) }),
    Bub('10M shares at $80!', { at: w(16, 'how'), out: w(16, 'book', -0.3), x: 1150, y: 300, tx: 1110, ty: 520, size: 44, maxW: 360 }),
    Bub('5M at $82!', { at: w(16, 'price'), out: w(16, 'book', -0.3), x: 1620, y: 260, tx: 1690, ty: 520, size: 44, maxW: 300 }),
    Fx((ctx, t, lt) => {
      P.doc(ctx, 960, 540, 3.0, { title: 'THE BOOK', rows: 6, seed: 'book', titleColor: COL.navy });
    }, { at: w(16, 'book'), anim: 'pop', x: 960, y: 540 }),
  ]),
  // 17 For Anthropic, the book was so full ... $70 to $78... became 83.
  scene(L(17, -0.15), [
    shot('tc_price83', L(17, -0.15), { f: 'top', hl: [[0, w(17, 'above')]], keys: [[w(17, 'above', -0.3), { f: 'h0', z: 1.2 }]], out: w(17, 'seventy', -0.05), anim: 'none' }),
    peek(L(17), { out: w(17, 'seventy', -0.05) }),
    Fx((ctx, t, lt) => {
      const X = v => 260 + (v - 60) * 50;
      D.line(ctx, [[X(60), 700], [X(88), 700]], { w: 6, seed: 'nl' });
      for (const v of [60, 65, 70, 75, 80, 85]) { D.line(ctx, [[X(v), 685], [X(v), 715]], { w: 4, seed: 't' + v }); D.text(ctx, '$' + v, X(v), 760, { size: 40, color: COL.gray }); }
      const p = clamp(lt / 0.6);
      D.rect(ctx, X(70), 640, (X(78) - X(70)) * p, 60, { fill: 'rgba(47,111,214,0.35)', w: 4, r: 6, seed: 'rg' });
      D.text(ctx, 'the advertised range', (X(70) + X(78)) / 2, 600, { size: 46, font: FONT.hand, color: COL.blue, alpha: p });
    }, { at: w(17, 'seventy'), anim: 'none' }),
    Pr('tag', { at: w(17, 'became', 0.2), x: 260 + 23 * 50, y: 470, s: 1.5, label: '$83', rot: 0.15, anim: 'drop' }),
    Arr(260 + 18 * 50, 620, 260 + 23 * 50 - 20, 540, { at: w(17, 'became'), color: COL.green, bend: -0.25 }),
    nar({ at: w(17, 'seventy'), x: 1640, s: 0.75, anim: 'none', pose: { e: 'happy', l: 'point' } }),
  ]),
  // 18 But wait. If demand was THAT crazy... why not 90? Why not 110?
  scene(L(18, -0.15), [
    nar({ at: L(18, -0.15), x: 960, s: 0.92, anim: 'none', pose: { e: 'confused', l: 'shrug', r: 'shrug' }, keys: [[w(18, 'demand'), { e: 'skeptical', r: 'think', l: 'relax' }], [w(18, 'ninety'), { l: 'raise', r: 'relax', e: 'confused' }], [w(18, 'hundred'), { r: 'raise', l: 'relax' }]] }),
    big('$90?', w(18, 'ninety'), { x: 470, y: 380, size: 150, color: COL.blue, rot: -0.12 }),
    big('$110?', w(18, 'hundred'), { x: 1460, y: 380, size: 150, color: COL.blue, rot: 0.1 }),
  ]),
  // 19 Imagine the conversation.
  scene(L(19, -0.1), [
    nar({ at: L(19, -0.1), x: 1450, anim: 'none', pose: { e: 'smug', r: 'think' } }),
    Fx((ctx, t, lt) => {
      D.bubble(ctx, 260, 150, 760, 480, 1300, 470, { thought: true, seed: 'thk' });
    }, { at: L(19, 0.1), anim: 'pop', x: 640, y: 390 }),
    st('ceo', L(19, 0.3), { x: 480, y: 560, s: 0.85, pose: { e: 'neutral' } }),
    st('banker', L(19, 0.45), { x: 800, y: 560, s: 0.85, pose: { e: 'smug' }, flip: true }),
  ]),
  // 20-23 dialogue: company vs banker
  scene(L(20, -0.15), [
    Pr('moneyTable', { at: L(20, -0.15), x: 960, y: 900, s: 1.2, anim: 'none' }),
    st('ceo', L(20, -0.15), { x: 520, anim: 'none', pose: { arms: 'shrug', e: 'confused' },
      keys: [[w(20, 'four'), { arms: 'raise', e: 'surprised' }], [w(20, 'why'), { arms: 'shrug', e: 'confused' }], [L(22), { arms: 'pointR', e: 'skeptical' }], [L(23, 0.3), { arms: 'rest', e: 'sad' }]] }),
    st('banker', L(20, -0.15), { x: 1400, anim: 'none', pose: { arms: 'hips', e: 'smug' }, keys: [[L(21), { arms: 'offerR', e: 'happy' }], [L(23), { arms: 'hips', e: 'smug' }]] }),
    say('We have 4x more orders than shares! Why so CHEAP?', 20, 520, { maxW: 600 }),
    say('Because we want a POP.', 21, 1400),
    say('A pop for WHO?', 22, 520),
    say('...For our clients.', 23, 1400),
    st('fund2', L(23, 0.2), { x: 1700, y: 1000, s: 1.3, pose: { e: 'laugh', arms: 'cheer' }, anim: 'slideR' }),
  ]),
  // 24 That's the banker. And that... is the whole game.
  scene(L(24, -0.1), [
    st('banker', L(24, -0.1), { x: 460, y: 960, s: 1.45, anim: 'none', pose: { arms: 'hips', e: 'smug' } }),
    nar({ at: L(24, -0.1), x: 1560, anim: 'none', stick: 'l', stickLen: 420, pose: { l: 'stick', e: 'smile' }, keys: [[w(24, 'whole'), { e: 'serious' }]] }),
    board('THE WHOLE GAME', w(24, 'whole'), { x: 960, y: 230, w: 900, h: 240, size: 92 }),
  ]),
  // 25 The gap between the IPO price and where the stock closes on day one ... Money left on the table.
  scene(L(25, -0.15), [
    hline(240, 1180, 760, w(25, 'ipo'), { color: COL.blue, out: w(25, 'money', -0.1) }), note('IPO price', w(25, 'ipo'), { x: 340, y: 720, size: 52, color: COL.blue, out: w(25, 'money', -0.1) }),
    hline(240, 1180, 330, w(25, 'closes'), { color: COL.green, out: w(25, 'money', -0.1) }), note('day-one close', w(25, 'closes'), { x: 370, y: 290, size: 52, color: COL.green, out: w(25, 'money', -0.1) }),
    Arr(820, 740, 820, 360, { at: w(25, 'closes', 0.4), color: COL.red, bend: 0, out: w(25, 'money', -0.1) }),
    note('the gap', w(25, 'gap'), { x: 980, y: 550, size: 60, color: COL.red, out: w(25, 'money', -0.1) }),
    Pr('moneyTable', { at: w(25, 'money'), x: 680, y: 640, s: 1.7, anim: 'drop' }),
    Txt('MONEY LEFT ON THE TABLE', { at: w(25, 'money'), x: 680, y: 220, size: 92, font: FONT.marker, color: COL.dgreen }),
    nar({ at: L(25, -0.15), x: 1600, anim: 'none', pose: { e: 'neutral', l: 'point' }, keys: [[w(25, 'money'), { e: 'happy', l: 'present' }]] }),
  ]),
  // 26 Jay Ritter ... NINETEEN percent ... $250 BILLION... left on the table.
  scene(L(26, -0.15), [
    Logo('uf', { at: L(26, 0.2), x: 470, y: 190, h: 130, maxW: 760 }),
    st('prof', w(26, 'jay'), { x: 1150, y: 1000, s: 1.6, pose: { arms: 'hold', e: 'smile' }, hold: { l: (ctx, hx, hy) => P.doc(ctx, hx + 40, hy - 30, 0.5, { title: 'IPO DATA', rows: 4 }) } }),
    note('Prof. Jay Ritter', w(26, 'jay'), { x: 1150, y: 300, size: 70 }),
    big('9,000+ IPOs', w(26, 'nine'), { x: 420, y: 680, size: 100, color: COL.blue }),
    note('since 1980', w(26, 'going'), { x: 420, y: 790, size: 60 }),
    nar({ at: L(26, -0.15), x: 1620, s: 0.72, anim: 'none', pose: { e: 'awe', l: 'present' } }),
  ]),
  scene(w(26, 'average', -0.2), [
    shot('ritter_t1', w(26, 'average', -0.2), { f: 'top', keys: [[w(26, 'percent', -0.6), { f: 'h1', z: 1.35 }]], hl: [[0, w(26, 'average')], [1, w(26, 'percent', -0.3), COL.hlGreen, 1.4]] }),
    peek(w(26, 'average'), { pose: { l: 'stick', e: 'awe' }, keys: [[w(26, 'billion'), { e: 'surprised' }]] }),
    big('19%', w(26, 'percent'), { x: 1150, y: 230, size: 150, color: COL.red, rot: -0.08, stroke: '#fff', strokeW: 14 }),
    big('$250 BILLION', w(26, 'billion'), { x: 700, y: 330, size: 130, color: COL.dgreen, rot: -0.05, stroke: '#fff', strokeW: 14 }),
  ]),
  // 27 And that money doesn't disappear. It lands in the pockets of whoever got shares at the IPO price.
  scene(L(27, -0.15), [
    Pr('moneyTable', { at: L(27, -0.15), x: 500, y: 640, s: 1.4, anim: 'none' }),
    Fx((ctx, t, lt) => {
      for (let i = 0; i < 10; i++) { const p = clamp((lt - i * 0.18) / 1.1); if (p <= 0) continue; const q = ease.inOut(p);
        P.bill(ctx, lerp(500, 1180, q), lerp(560, 650, q) - Math.sin(q * Math.PI) * 260, 0.6, { rot: q * 6 + i, seed: 'fl' + (i % 4) }); }
    }, { at: w(27, 'lands'), anim: 'none' }),
    st('fund2', L(27, 0.2), { x: 1200, y: 1000, s: 1.6, pose: { arms: 'hold', e: 'neutral' }, keys: [[w(27, 'pockets'), { e: 'laugh', arms: 'cheer', jump: 30 }]] }),
    nar({ at: L(27, -0.15), x: 1650, s: 0.7, anim: 'none', pose: { e: 'neutral' }, keys: [[w(27, 'whoever'), { l: 'point', e: 'smug' }]] }),
  ]),
  // 28 The company going public is the one GIVING that money away ... more than TWICE what companies pay the banks in fees.
  scene(L(28, -0.15), [
    st('ceo', L(28, -0.15), { x: 520, s: 1.6, anim: 'none', pose: { arms: 'offerR', e: 'happy' }, hold: { r: (ctx, hx, hy) => P.moneyBag(ctx, hx + 40, hy - 10, 0.7) } }),
    st('fund1', w(28, 'giving'), { x: 1150, s: 1.6, pose: { arms: 'cheer', e: 'laugh' } }),
    big('GIVING it away', w(28, 'giving'), { x: 820, y: 180, size: 100, color: COL.red }),
    nar({ at: w(28, 'giving', 0.3), x: 1640, s: 0.72, anim: 'slideR', pose: { e: 'confused', r: 'head' } }),
  ]),
  scene(w(28, 'ritter', -0.15), [
    shot('ritter_fees', w(28, 'ritter', -0.15), { box: [60, 40, 1000, 420], f: 'top', hl: [[0, w(28, 'fees', -0.4), COL.hlPink]] }),
    Bars({ at: w(28, 'left'), box: [180, 560, 820, 420], max: 22, labelSize: 40, valueSize: 64,
      bars: [[w(28, 'left'), 19, 'avg first-day pop', COL.green, '~19%'], [w(28, 'fees', -0.2), 7, 'bank fees', COL.blue, '~7%']] }),
    big('2x+', w(28, 'twice'), { x: 1170, y: 640, size: 170, color: COL.red, rot: -0.1 }),
    peek(w(28, 'ritter'), { pose: { l: 'stick', e: 'skeptical' } }),
  ]),
  // 29 So why don't founders scream about it?
  scene(L(29, -0.1), [
    st('ceo', L(29, -0.1), { x: 620, s: 1.7, anim: 'none', pose: { arms: 'phoneR', e: 'smug' }, hold: { r: (ctx, hx, hy) => { D.rect(ctx, hx - 4, hy - 46, 40, 50, { fill: '#fff', w: 4, r: 6, seed: 'mug' }); } } }),
    nar({ at: L(29, -0.1), x: 1400, anim: 'none', pose: { e: 'confused', l: 'shrug', r: 'shrug' } }),
    qmarks(620, 240, w(29, 'scream')),
  ]),
  // 30 Because on IPO day, their own shares just went up too. When you're becoming a billionaire before lunch... you don't really count the change.
  scene(L(30, -0.15), [
    st('ceo', L(30, -0.15), { x: 640, s: 1.7, anim: 'none', pose: { arms: 'cheer', e: 'laugh' }, keys: [[w(30, 'up'), { jump: 60 }], [w(30, 'billionaire'), { jump: 60 }]] }),
    Pr('trendArrow', { at: w(30, 'went'), x: 1080, y: 560, s: 1.6, up: true }),
    Pr('crown', { at: w(30, 'billionaire'), x: 640, y: 330, s: 0.9, anim: 'drop' }),
    Pr('clock', { at: w(30, 'lunch'), x: 1450, y: 280, s: 1.0, h: 12, m: 0 }),
    note('BILLIONAIRE before lunch', w(30, 'billionaire'), { x: 900, y: 140, size: 76, color: COL.dgreen }),
    Fx((ctx, t, lt) => { for (let i = 0; i < 5; i++) P.coin(ctx, 1300 + i * 60, 860 - (i % 2) * 18, 0.45, { seed: 'cn' + i }); }, { at: w(30, 'change'), anim: 'pop', x: 1420, y: 860 }),
    note('who cares', w(30, 'count'), { x: 1420, y: 760, size: 54, color: COL.gray }),
  ]),
  // 31 Well... most of them don't.
  scene(L(31, -0.1), [
    nar({ at: L(31, -0.1), x: 960, s: 0.9, anim: 'none', pose: { e: 'smug', r: 'pointUp' } }),
    Txt('most of them...', { at: L(31, 0.2), x: 960, y: 140, size: 80, font: FONT.marker }),
  ]),
  // 32 1997. Amazon ... $13 ... Bezos reportedly spends hours on the phone pushing them higher.
  scene(L(32, -0.15), [
    Pr('calendar', { at: L(32, -0.15), x: 300, y: 300, s: 1.3, top: 'MAY', big: '97', sub: '1997' }),
    Logo('amazon', { at: w(32, 'amazon'), x: 780, y: 230, h: 120, maxW: 560 }),
    st('banker97', w(32, 'bankers'), { x: 1300, s: 1.6, pose: { arms: 'offerR', e: 'neutral' }, hold: { r: (ctx, hx, hy) => P.tag(ctx, hx + 40, hy - 20, 0.8, { label: '$13', rot: 0.2 }) } }),
    note('banks: ~$13 a share', w(32, 'thirteen'), { x: 1300, y: 260, size: 56 }),
  ]),
  scene(w(32, 'jeff', -0.15), [
    shot('vb_bezos', w(32, 'jeff', -0.15), { box: [60, 60, 1400, 700], f: 'h0', z: 1.9, hl: [[0, w(32, 'hours')]] }),
    st('bezos', w(32, 'jeff'), { x: 1640, y: 1040, s: 1.5, anim: 'slideR', pose: { arms: 'phoneR', e: 'happy' }, keys: [[w(32, 'pushing'), { e: 'laugh' }]] }),
  ]),
  // 33-35 Bezos on the phone with the bankers
  scene(L(33, -0.15), [
    st('bezos', L(33, -0.15), { x: 480, anim: 'none', pose: { arms: 'phoneR', e: 'smug' }, keys: [[L(35), { e: 'laugh' }]] }),
    st('banker97', L(33, -0.15), { x: 1440, anim: 'none', flip: true, pose: { arms: 'phoneR', e: 'worried' }, keys: [[L(34), { e: 'sad' }], [L(35, 0.5), { e: 'angry' }]] }),
    Fx((ctx, t) => { ctx.save(); ctx.setLineDash([16, 14]); D.line(ctx, [[640, 520], [960, 440], [1280, 520]], { w: 4, color: COL.gray, seed: 'tel', amp: 0 }); ctx.restore(); }, { at: L(33, -0.15), anim: 'none' }),
    say('Can you guarantee it fails at $17?', 33, 480),
    say('...No.', 34, 1440),
    say('Then can you guarantee it fails at $18?', 35, 480),
  ]),
  // 36 Amazon went public at $18 a share.
  scene(L(36, -0.1), [
    Logo('amazon', { at: L(36, -0.1), x: 620, y: 360, h: 170, maxW: 800 }),
    Pr('tag', { at: w(36, 'eighteen'), x: 620, y: 680, s: 1.9, label: '$18', rot: -0.15, anim: 'spin' }),
    nar({ at: L(36, -0.1), x: 1450, anim: 'none', pose: { e: 'laugh', l: 'point' } }),
  ]),
  // 37 Take Anthropic. Nearly a billion shares at $83 ... TWENTY-SEVEN billion ... FOURTEEN billion ... night before.
  scene(L(37, -0.15), [
    shot('fm_twotier', L(37, -0.15), { f: 'top', hl: [[0, w(37, 'nearly')]], keys: [[w(37, 'nearly', -0.3), { f: 'h0', z: 1.25 }]] }),
    peek(L(37), {}),
  ]),
  scene(w(37, 'opening', -0.15), [
    board('980M shares × ($111.50 − $83)', w(37, 'opening', -0.1), { x: 760, y: 300, w: 1300, h: 300, size: 74 }),
    big('≈ $27 BILLION', w(37, 'twenty'), { x: 760, y: 620, size: 130, color: COL.dgreen }),
    note('on paper, at the first trade', w(37, 'twenty', 0.6), { x: 760, y: 720, size: 52, color: COL.gray }),
    big('day 1 close: ≈ $14 BILLION', w(37, 'fourteen'), { x: 760, y: 880, size: 92, color: COL.green, out: 1e9 }),
    nar({ at: w(37, 'opening', -0.15), x: 1650, s: 0.72, anim: 'none', pose: { e: 'awe', l: 'pointDown' }, keys: [[w(37, 'fourteen'), { e: 'smug', l: 'present' }], [w(37, 'night'), { e: 'serious' }]] }),
  ]),
  // 38 So... who got in?
  scene(L(38, -0.1), [
    Pr('door', { at: L(38, -0.1), x: 640, y: 930, s: 1.9, label: 'IPO', open: 0.35, anim: 'none' }),
    nar({ at: L(38, -0.1), x: 1400, anim: 'none', pose: { e: 'confused', r: 'head' } }),
    qmarks(640, 200, w(38, 'who')),
  ]),
  // 39 Mostly the big guys. Mutual funds. Pension funds. Hedge funds. ... 5 to 10% ... 15 and 20%.
  scene(L(39, -0.15), [
    st('fund1', w(39, 'mutual'), { x: 360, s: 1.6, pose: { arms: 'hold', e: 'smug' }, hold: { l: (ctx, hx, hy) => P.moneyBag(ctx, hx + 30, hy + 10, 0.6) } }),
    card('MUTUAL FUND', 360, 330, w(39, 'mutual'), { size: 44 }),
    st('fund2', w(39, 'pension'), { x: 960, s: 1.75, pose: { arms: 'hips', e: 'smug' } }),
    card('PENSION FUND', 960, 270, w(39, 'pension'), { size: 44 }),
    st('fund3', w(39, 'hedge'), { x: 1560, s: 1.6, pose: { arms: 'cheer', e: 'laugh' } }),
    card('HEDGE FUND', 1560, 330, w(39, 'hedge'), { size: 44 }),
  ]),
  scene(w(39, 'normally', -0.15), [
    pie([{ v: 92, color: '#adb5bd', label: 'big funds' }, { v: 8, color: COL.yellow, label: '' }], w(39, 'normally'), { x: 560, y: 560, r: 320, seed: 'p1' }),
    note('regular investors: 5-10%', w(39, 'five'), { x: 560, y: 150, size: 64, color: COL.orange }),
    shot('investinglive_retail', w(39, 'spacex', -0.1), { box: [1000, 180, 860, 560], f: 'h0', z: 1.1, hl: [[0, w(39, 'bigger')]] }),
    Logo('spacex', { at: w(39, 'spacex'), x: 1230, y: 110, h: 44, maxW: 300 }), Logo('anthropic', { at: w(39, 'anthropic'), x: 1620, y: 110, h: 44, maxW: 340 }),
    big('15-20%', w(39, 'fifteen'), { x: 1430, y: 870, size: 130, color: COL.orange }),
  ]),
  // 40 Which still means around 80% went somewhere else.
  scene(L(40, -0.1), [
    pie([{ v: 80, color: '#495057', label: '80%', textColor: '#fff', size: 90 }, { v: 20, color: COL.yellow, label: 'you', size: 52 }], L(40, -0.1), { x: 700, y: 560, r: 360, seed: 'p2' }),
    nar({ at: L(40, -0.1), x: 1500, anim: 'none', pose: { e: 'skeptical', l: 'point' } }),
    note('somewhere else...', w(40, 'somewhere'), { x: 700, y: 120, size: 70 }),
  ]),
  // 41 one more door ... Google, Nvidia, Microsoft ... $26 BILLION ... private deal on the side.
  scene(L(41, -0.15), [
    Pr('door', { at: L(41, -0.15), x: 380, y: 920, s: 1.8, label: 'PRIVATE', anim: 'none' }),
    Logo('google', { at: w(41, 'google'), x: 900, y: 260, h: 110, maxW: 330 }),
    Logo('nvidia', { at: w(41, 'nvidia'), x: 1300, y: 260, h: 120, maxW: 330 }),
    Logo('microsoft', { at: w(41, 'microsoft'), x: 1100, y: 450, h: 100, maxW: 420 }),
    big('+ $26 BILLION', w(41, 'twenty'), { x: 1100, y: 660, size: 120, color: COL.dgreen }),
    note('at the IPO price', w(41, 'exact'), { x: 1100, y: 780, size: 60 }),
    stamp('PRIVATE DEAL', w(41, 'private'), { x: 1100, y: 920, size: 80 }),
  ]),
  scene(w(41, 'private', 0.9), [
    shot('wallst_26b', w(41, 'private', 0.9), { f: 'top', hl: [[0, w(41, 'side')]], keys: [[w(41, 'side'), { f: 'h0', z: 1.15 }]] }),
    peek(w(41, 'side'), {}),
  ]),
  // 42 So how do the banks decide who gets what? Well... let's just say it helps to be a good customer.
  scene(L(42, -0.15), [
    st('banker', L(42, -0.15), { x: 560, s: 1.6, anim: 'none', pose: { arms: 'offerR', e: 'smug' }, hold: { r: (ctx, hx, hy) => P.ticket(ctx, hx + 50, hy - 10, 0.7, { label: 'IPO', sub: 'HOT', rot: 0.2 }) } }),
    nar({ at: L(42, -0.15), x: 1480, anim: 'none', pose: { e: 'confused', r: 'think' }, keys: [[w(42, 'well'), { e: 'smug', r: 'relax', l: 'point' }]] }),
    card('GOOD CUSTOMER', 940, 240, w(42, 'good'), { size: 56, fill: '#fff3bf' }),
  ]),
];

// minimal stick drawer for crowds inside Fx
import { drawStick } from './stick.js';
function drawStickInline(ctx, cfg, x, y, t) { drawStick(ctx, cfg, { x, y, s: 0.9, t, expr: 'neutral' }); }
