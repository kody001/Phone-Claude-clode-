// Scenes 0:00 - ~3:03 (hook -> Oracle intro)
import { mascot, person, prop, logo, txt, num, board, arrow, circ, boxMark, cross, bubble, custom, bars, lineChart, clip, quote, meR, meL, meC, peekBR, peekBL, closeUp, C, FONTS, SRC } from './kit.js';
import { handText, wrect, stroke, blob, clamp, ease } from './core.js';

export function partA(tl) {
  // ---- HOOK
  tl.scene('Last week', s => ({
    els: [
      prop('calendar', { x: 360, y: 300, s: 1.1, at: -1, o: { month: 'LAST', day: 'WK' } }),
      txt('OpenAI’s debt?', { x: 1100, y: 470, size: 110, fam: FONTS.marker, color: C.red, at: -1, write: false, out: s.at('Oracle\'s') - .25 }),
      logo('oracle', { x: 960, y: 210, w: 520, at: s.at('Oracle\'s') - .1 }),
      prop('umbrella', { x: 860, y: 560, s: 1.15, at: s.at('insuring') - .05, o: { color: '#3d7bd9' } }),
      prop('paper', { x: 1080, y: 640, s: .8, at: s.at('debt'), o: { header: 'DEBT', lines: 4 } }),
      prop('arrowUp', { x: 1460, y: 520, s: 1, at: s.at('hit'), o: { color: C.red } }),
      num('RECORD', { x: 1380, y: 330, at: s.at('HIGHEST'), size: 110, rot: -6 }),
      peekBL({ at: s.at('HIGHEST') - .2, x: 330, y: 1760, faces: [[0, 'shock']], poses: [[0, 'scared']] }),
    ], cam: { z0: 1, z1: 1.06 },
  }));
  tl.scene('In that same stretch', s => [
    clip(SRC.oracleCds, { x: 960, y: 330, at: s.t, hl: [{ from: 0, at: s.t + .3, end: s.t + 1.6 }] , w: 1300}),
    person('trader', { x: 260, y: 900, s: .95, at: s.at('credit traders') - .1, from: 'left', poses: [[0, 'pointR']], faces: [[0, 'worried']] }),
    person('trader2', { x: 520, y: 900, s: .95, at: s.at('credit traders'), from: 'left', poses: [[0, 'scared']], faces: [[0, 'fear']] }),
    prop('pie', { x: 1100, y: 690, s: 1.05, at: s.at('two-in-three'), o: { value: .64 } }),
    num('2 in 3', { x: 1100, y: 470, at: s.at('two-in-three'), size: 110 }),
    logo('coreweave', { x: 1560, y: 610, w: 420, at: s.at('CoreWeave'), card: true }),
    txt('default within 5 years', { x: 1560, y: 760, size: 54, at: s.at('within'), color: C.red, fam: FONTS.chalk }),
  ], { cam: { z0: 1.02, z1: 1.0 } });
  tl.scene('And just two months ago', s => [
    logo('softbank', { x: 520, y: 190, w: 520, at: s.t }),
    prop('bond', { x: 560, y: 560, s: 1.55, at: s.at('junk') - .2, from: 'drop', o: { title: 'JUNK BOND', text: '$11.1 billion' }, shake: s.at('EVER') }),
    person('softbank', { x: 1080, y: 900, s: 1.05, at: s.at('sold') - .2, from: 'right', poses: [[0, 'presentL']], faces: [[0, 'happy']] }),
    clip(SRC.softbankJunk, { x: 1430, y: 330, w: 820, at: s.at('biggest'), hl: [{ from: 0, at: s.at('biggest'), end: s.end('seen.') + .3 }] }),
    num('BIGGEST EVER', { x: 1430, y: 690, at: s.at('EVER'), size: 96, rot: -4 }),
  ], { shake: [0] });
  tl.scene('Three different companies', s => [
    logo('oracle', { x: 380, y: 170, w: 380, at: s.t + .05 }),
    logo('softbank', { x: 960, y: 170, w: 380, at: s.at('three', 2) }),
    logo('coreweave', { x: 1540, y: 170, w: 400, at: s.at('businesses') }),
    person('oracle', { x: 380, y: 860, s: 1.05, at: s.t + .1, poses: [[0, 'idle'], [s.at('borrowed'), 'holdR']], faces: [[0, 'smile'], [s.at('borrowed'), 'worried']] }),
    person('softbank', { x: 960, y: 860, s: 1.05, at: s.at('three', 2), poses: [[0, 'idle'], [s.at('borrowed'), 'holdR']], faces: [[0, 'smile'], [s.at('borrowed'), 'worried']] }),
    person('coreweave', { x: 1540, y: 860, s: 1.05, at: s.at('businesses'), poses: [[0, 'idle'], [s.at('borrowed'), 'holdR']], faces: [[0, 'smile'], [s.at('borrowed'), 'worried']] }),
    txt('one thing in common…', { x: 960, y: 330, size: 70, at: s.at('one thing'), fam: FONTS.chalk }),
    ...[380, 960, 1540].map((x, i) => prop('moneyBag', { x: x + 120, y: 520, s: .7, at: s.at('enormous') + i * .15, o: { text: 'LOAN' } })),
  ]);
  tl.scene('because of OpenAI', s => ({
    els: [
      logo('openai', { x: 960, y: 420, w: 560, at: s.t, card: true }),
      person('altman', { x: 960, y: 930, s: .95, at: s.t + .2, from: 'bottom', poses: [[0, 'waveR']], faces: [[0, 'happy']] }),
      arrow(300, 200, 640, 380, { at: s.t + .25, color: C.red }), arrow(960, 120, 960, 300, { at: s.t + .35, color: C.red, bend: 0 }), arrow(1620, 200, 1280, 380, { at: s.t + .45, color: C.red, bend: -.18 }),
      logo('oracle', { x: 260, y: 150, w: 260, at: s.t }), logo('softbank', { x: 960, y: 70, w: 230, at: s.t }), logo('coreweave', { x: 1660, y: 150, w: 280, at: s.t }),
    ], cam: { z0: 1.1, z1: 1 },
  }));
  // ---- OpenAI has little debt
  tl.scene("So you'd think OpenAI", s => [
    custom((ctx, t) => { // waves
      for (let k = 0; k < 3; k++) { ctx.beginPath(); for (let x = 0; x <= 1920; x += 20) ctx.lineTo(x, 700 + k * 40 + Math.sin(x / 90 + t * 3 + k) * 14); ctx.lineTo(1920, 1080); ctx.lineTo(0, 1080); ctx.closePath(); ctx.fillStyle = ['#7cc4f2', '#5aaee6', '#3f93d1'][k]; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#161616'; ctx.stroke(); }
    }, { z: 6, at: s.at('drowning') - .3 }),
    person('altman', { x: 760, y: 900, s: 1.1, at: s.t, poses: [[0, 'idle'], [s.at('drowning'), 'cheer']], faces: [[0, 'smile'], [s.at('drowning'), 'fear']], move: [[s.at('drowning') - .2, s.at('drowning') + .6, 760, 1010]] }),
    ...[0, 1, 2, 3].map(i => prop('paper', { x: 420 + i * 260, y: 650 + (i % 2) * 40, s: .45, at: s.at('debt') + i * .1, z: 7, rot: -20 + i * 14, float: true, o: { header: 'DEBT', lines: 3, sign: false } })),
    meR({ at: s.t, faces: [[0, 'skeptical']], poses: [[0, 'think']] }),
  ]);
  tl.scene('promised to spend', s => [
    person('altman', { x: 300, y: 880, s: 1.05, at: s.t, poses: [[0, 'cheer']], faces: [[0, 'happy']] }),
    bubble('I promise!', { x: 520, y: 260, at: s.t + .1, tail: [380, 420] }),
    num('$1,000,000,000,000+', { x: 1180, y: 300, size: 108, at: s.at('TRILLION') - .1, dur: .7 }),
    prop('chip', { x: 880, y: 640, s: .9, at: s.at('computing') - .05 }),
    prop('datacenter', { x: 1240, y: 660, s: .85, at: s.at('computing') + .1 }),
    prop('server', { x: 1580, y: 640, s: .9, at: s.at('power') }),
  ]);
  tl.scene('lost billions of dollars', s => [
    prop('moneyStack', { x: 760, y: 520, s: 1.4, at: s.t }),
    prop('fire', { x: 760, y: 470, s: 1.3, at: s.at('lost'), z: 4 }),
    prop('arrowDown', { x: 1300, y: 430, s: 1.1, at: s.at('billions') }),
    txt('lost billions', { x: 1300, y: 720, size: 84, fam: FONTS.chalk, color: C.red, at: s.at('billions') }),
    txt('last year', { x: 760, y: 200, size: 70, at: s.at('last year'), fam: FONTS.hand }),
  ]);
  tl.scene('Except', s => ({ els: [
    closeUp({ at: s.t, faces: [[0, 'smug'], [s.at('isn\'t.') , 'sly']] }),
    txt('Except…', { x: 520, y: 260, size: 110, fam: FONTS.chalk, at: s.t + .05, rot: -5 }),
    txt("it isn't.", { x: 1420, y: 300, size: 110, fam: FONTS.chalk, color: C.red, at: s.at("isn't."), rot: 4 }),
  ], cam: { z0: 1.0, z1: 1.08, y0: 520 } }));
  tl.scene('According to the Financial Times', s => [
    logo('ft', { x: 420, y: 170, w: 420, at: s.t }),
    clip(SRC.ftDebtPile, { x: 760, y: 470, w: 1150, at: s.t + .15, hl: [{ from: 0, at: s.at('very little') - .2, end: s.end('sheet.') }] }),
    custom((ctx, t) => { // mini balance sheet
      const x = 1560, y = 440; wrect(ctx, x - 190, y - 220, 380, 440, { fill: '#fffdf3', w: 5, seed: 91 });
      handText(ctx, 'OpenAI', x, y - 180, { size: 46, fam: FONTS.marker }); handText(ctx, 'balance sheet', x, y - 132, { size: 36 });
      stroke(ctx, [[x - 160, y - 100], [x + 160, y - 100]], { w: 4 });
      handText(ctx, 'Debt:', x - 150, y - 40, { size: 48, align: 'left' });
      const p = clamp((t - (s.at('very little'))) / .5); wrect(ctx, x + 10, y - 60, 30 * p + 4, 40, { fill: C.red, w: 3, seed: 93 });
      handText(ctx, 'tiny!', x + 110, y + 40, { size: 56, fam: FONTS.chalk, color: C.red, reveal: p });
    }, { at: s.at('carries'), z: 4 }),
  ]);
  tl.scene('It has a $4 billion', s => [
    prop('bank', { x: 420, y: 470, s: 1.2, at: s.t, o: {} }),
    txt('banks', { x: 420, y: 680, size: 54, at: s.at('banks'), fam: FONTS.hand }),
    custom((ctx, t) => { // credit card
      const x = 1060, y = 430, p = ease.back(clamp((t - s.at('$4')) / .4)); ctx.translate(x, y); ctx.scale(p, p); ctx.rotate(-.08);
      wrect(ctx, -250, -150, 500, 300, { fill: '#2f6fd1', w: 6, seed: 95 }); wrect(ctx, -200, -80, 80, 60, { fill: '#f2c94c', w: 4, seed: 96 });
      handText(ctx, 'CREDIT LINE', 60, -96, { size: 44, fam: FONTS.marker, color: '#fff' }); handText(ctx, '$4,000,000,000', 0, 30, { size: 58, fam: FONTS.marker, color: '#fff' });
      handText(ctx, 'OPENAI', -110, 100, { size: 38, fam: FONTS.marker, color: '#cfe0ff' });
      if (t > s.at('touched')) { ctx.globalAlpha = .9; for (let i = 0; i < 5; i++) stroke(ctx, [[-240 + i * 30, -140], [-150 + i * 40, -40 + i * 10]], { w: 2, color: '#888', seed: i }); handText(ctx, 'UNUSED', 0, 0, { size: 120, fam: FONTS.marker, color: 'rgba(216,38,44,.9)', rot: -.2 }); }
    }, { at: s.at('$4'), z: 5 }),
    meR({ at: s.t, poses: [[0, 'idle'], [s.at('touched') - .2, 'pointL']], faces: [[0, 'neutral'], [s.at('touched'), 'surprised']], flip: false }),
  ]);
  // ---- easy explanations
  tl.scene('And all the easy explanations', s => [
    board([{ text: 'AI demand is fake?', at: s.t + .5, strike: s.at('fake.') + .1 }, { text: 'OpenAI is out of money?', at: s.t + 1.1 }, { text: 'Investors walked away?', at: s.t + 1.7 }], { x: 760, y: 400, w: 1080, h: 520, at: s.t, size: 70, align: 'left' }),
    meR({ at: s.t, poses: [[0, 'stickL']], stick: { arm: 'L', len: 420 }, faces: [[0, 'skeptical']], flip: false }),
  ]);
  tl.scene('Oracle\'s cloud infrastructure', s => [
    clip(SRC.oracleQ1, { x: 800, y: 420, w: 1250, at: s.t, hl: [{ from: 1, at: s.at('grew') - .1, end: s.end('quarter.') }] }),
    prop('cloud', { x: 1600, y: 300, s: 1.1, at: s.at('cloud'), o: { text: 'ORACLE' } }),
    num('+121%', { x: 1640, y: 640, at: s.at('121%'), size: 140, color: C.green, rot: -5 }),
  ]);
  tl.scene("It's not that OpenAI is out of money", s => [
    clip(SRC.openai122, { x: 700, y: 330, w: 1100, at: s.at('In March') - .1, hl: [{ from: 0, at: s.at('$122'), end: s.end('history.') }] }),
    prop('moneyStack', { x: 1500, y: 740, s: 1.1, at: s.at('$122') }), prop('moneyStack', { x: 1600, y: 640, s: 1.1, at: s.at('$122') + .15 }), prop('moneyStack', { x: 1460, y: 560, s: 1.1, at: s.at('$122') + .3 }),
    num('$122B', { x: 1530, y: 330, at: s.at('$122'), size: 130, color: C.green }),
    txt('biggest in Silicon Valley history', { x: 640, y: 760, size: 58, fam: FONTS.chalk, at: s.at('biggest'), under: true }),
  ]);
  tl.scene("And it's not that investors", s => [
    clip(SRC.openai11, { x: 760, y: 360, w: 1150, at: s.at('This month'), hl: [{ from: 0, at: s.at('another'), end: s.end('TRILLION.') }] }),
    person('banker', { x: 1600, y: 900, s: 1, at: s.t, poses: [[0, 'idle'], [s.at('$11'), 'give']], faces: [[0, 'smile'], [s.at('$11'), 'money']], flip: true }),
    num('$1.25 TRILLION', { x: 760, y: 760, at: s.at('TRILLION.') - .1, size: 120 }),
    txt('walked away? nope', { x: 1580, y: 330, size: 54, at: s.at('walked away'), fam: FONTS.hand, out: s.at('This month') }),
  ]);
  // ---- structural problem
  tl.scene("What's actually happening", s => ({ els: [
    custom((ctx, t) => { // iceberg like the reference
      ctx.fillStyle = '#d8f0ff'; ctx.fillRect(0, 0, 1920, 380); ctx.fillStyle = '#2f7fc9'; ctx.fillRect(0, 380, 1920, 1400);
      blob(ctx, [[760, 380], [880, 220], [960, 160], [1040, 230], [1160, 380]], { fill: '#ffffff', w: 6, seed: 701 });
      blob(ctx, [[660, 380], [1260, 380], [1420, 640], [1360, 980], [1160, 1260], [880, 1320], [600, 1100], [520, 760]], { fill: '#9fd3f5', w: 6, seed: 702 });
      handText(ctx, 'AI boom', 960, 300, { size: 54, fam: FONTS.marker, color: '#2f6fd1' });
      handText(ctx, 'how it’s', 960, 760, { size: 72, fam: FONTS.chalk, color: '#123a66' }); handText(ctx, 'PAID FOR', 960, 860, { size: 96, fam: FONTS.marker, color: C.red });
    }, { at: s.t, z: 1 }),
  ], cam: { keys: [[s.t, 1, 960, 420], [s.at('structural'), 1, 960, 700]] }, noCaptions: false }));
  tl.scene('One company makes the promises', s => [
    person('altman', { x: 330, y: 880, s: 1.05, at: s.t, poses: [[0, 'presentR']], faces: [[0, 'happy']] }),
    prop('paper', { x: 560, y: 520, s: .75, at: s.at('promises'), o: { header: 'PROMISE', headerSize: 34, lines: 4 }, float: true }),
    person('oracle', { x: 1050, y: 880, s: .95, at: s.at('everyone'), poses: [[0, 'hold']], faces: [[0, 'worried']] }),
    person('softbank', { x: 1350, y: 880, s: .95, at: s.at('everyone') + .1, poses: [[0, 'hold']], faces: [[0, 'worried']] }),
    person('coreweave', { x: 1650, y: 880, s: .95, at: s.at('everyone') + .2, poses: [[0, 'hold']], faces: [[0, 'worried']] }),
    ...[1050, 1350, 1650].map((x, i) => prop('paper', { x, y: 640, s: .42, at: s.at('signs') + i * .12, z: 6, o: { header: 'LOAN', lines: 3 } })),
    txt('everyone ELSE signs the loans', { x: 1350, y: 250, size: 62, fam: FONTS.chalk, at: s.at('signs'), color: C.red }),
  ]);
  tl.scene('And right now, those loans', s => [
    prop('scale', { x: 960, y: 560, s: 1.6, at: s.t, o: { tilt: .32, drawL: c => { /* promises light */ c.scale(.4, .4); handText(c, 'promises', 0, -40, { size: 80, fam: FONTS.chalk }); }, drawR: c => { c.translate(0, -60); c.scale(.55, .55); c.fillStyle = '#2b2b2b'; c.beginPath(); c.arc(0, 0, 90, 0, 7); c.fill(); handText(c, 'LOANS', 0, 6, { size: 52, fam: FONTS.marker, color: '#fff' }); } } }),
    prop('warning', { x: 1600, y: 300, s: .9, at: s.at('riskier') }),
    meL({ at: s.t, faces: [[0, 'worried']], poses: [[0, 'pointR']] }),
  ]);
  // ---- back to last November
  tl.scene('But to understand how we got here', s => [
    prop('calendar', { x: 1180, y: 430, s: 1.6, at: s.at('last November') - .2, o: { month: 'NOV', day: '2025' } }),
    custom((ctx, t) => { const a = t * 6; ctx.translate(560, 440); ctx.rotate(-a); stroke(ctx, [[0, -120], [0, 0], [70, 40]], { w: 9 }); }, { at: s.t, z: 4 }),
    custom((ctx, t) => { ctx.translate(560, 440); for (let i = 0; i < 1; i++) { ctx.beginPath(); ctx.arc(0, 0, 160, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#161616'; ctx.stroke(); } handText(ctx, '⟲', 0, -230, { size: 90, fam: FONTS.marker, color: C.red }); }, { at: s.t, z: 3 }),
    txt('rewind', { x: 560, y: 720, size: 70, fam: FONTS.chalk, color: C.red, at: s.t + .1 }),
  ]);
  tl.scene("That's when Sam Altman wrote", s => [
    person('altman', { x: 260, y: 900, s: 1, at: s.t, from: 'left', poses: [[0, 'holdR']], faces: [[0, 'talk']] }),
    quote({ name: 'Sam Altman', sub: 'posted on X · Nov 6, 2025', avatar: 'openai', platform: 'x', text: 'We are looking at commitments of about $1.4 trillion over the next 8 years.' }, { x: 1080, y: 400, w: 1260, at: s.at('wrote'), hl: { at: s.at('commitments'), end: s.end('years."') } }),
    meR({ x: 1700, at: s.at('years."') - .1, from: 'right', faces: [[0, 'awe']], poses: [[0, 'scared']] }),
  ]);
  tl.scene('$1.4 trillion... for chips', s => [
    num('$1.4 TRILLION', { x: 960, y: 220, size: 140, at: s.t }),
    prop('chip', { x: 420, y: 620, s: 1.1, at: s.at('chips') }), txt('chips', { x: 420, y: 820, size: 56, at: s.at('chips') }),
    prop('datacenter', { x: 960, y: 640, s: 1, at: s.at('data centers') }), txt('data centers', { x: 960, y: 840, size: 56, at: s.at('data centers') }),
    prop('tower', { x: 1500, y: 620, s: 1, at: s.at('power.') - .2 }), prop('bolt', { x: 1610, y: 520, s: .6, at: s.at('power.') }), txt('computing power', { x: 1500, y: 840, size: 56, at: s.at('power.') - .2 }),
  ]);
  tl.scene('In 2025', s => [
    bars({ x: 360, y: 860, w: 900, h: 640, at: s.t, max: 1400, items: [{ label: '2025 revenue', value: 13, color: C.green, text: '$13B', at: s.at('$13') }, { label: 'promised', value: 1400, color: C.red, text: '$1.4T', at: s.t + .2 }] }),
    meR({ at: s.at('$13'), faces: [[0, 'shock']], poses: [[0, 'facepalm']] }),
    circ(507, 840, 120, 60, { at: s.at('$13') + .3 }),
  ]);
  tl.scene('So how do you buy', s => [
    person('altman', { x: 420, y: 900, s: 1.1, at: s.t, poses: [[0, 'beg']], faces: [[0, 'confused']] }),
    prop('wallet', { x: 600, y: 640, s: .6, at: s.at('bringing') }), txt('$13B / yr', { x: 600, y: 520, size: 56, fam: FONTS.chalk, at: s.at('$13') }),
    prop('datacenter', { x: 1380, y: 380, s: .85, at: s.t + .2 }), prop('datacenter', { x: 1520, y: 560, s: .85, at: s.t + .3 }), prop('chip', { x: 1180, y: 600, s: .7, at: s.t + .4 }),
    txt('$1.4T', { x: 1380, y: 150, size: 110, fam: FONTS.chalk, color: C.red, at: s.t + .1 }),
    prop('question', { x: 860, y: 300, s: 1, at: s.at('year?') }),
  ]);
  tl.scene("You don't.", s => ({ els: [
    closeUp({ at: s.t, faces: [[0, 'neutral'], [s.at('Somebody'), 'sly']], poses: [[0, 'idle'], [s.at('Somebody'), 'pointR']] }),
    txt("You don't.", { x: 470, y: 260, size: 110, fam: FONTS.chalk, at: s.t }),
    txt('Somebody ELSE does.', { x: 1440, y: 240, size: 92, fam: FONTS.chalk, color: C.red, at: s.at('Somebody') }),
  ], cam: { z0: 1.04, z1: 1.0 } }));
  // ---- FT adds it up
  tl.scene('By the end of last year', s => [
    clip(SRC.ftDebtPile, { x: 760, y: 360, w: 1180, at: s.t, hl: [{ from: 0, at: s.at('partners'), end: s.end('company.') }] }),
    prop('calendar', { x: 1600, y: 250, s: .8, at: s.t + .2, o: { month: 'END', day: '2025' } }),
    num('~$100B', { x: 1560, y: 560, size: 150, at: s.at('$100') }),
    txt('borrowed by partners', { x: 1560, y: 700, size: 52, fam: FONTS.chalk, at: s.at('borrow') }),
  ]);
  tl.scene("That's in the same league", s => [
    num('~$100B', { x: 960, y: 600, size: 150, at: s.t, out: s.at('Volkswagen') - .2 }),
    logo('vw', { x: 380, y: 300, w: 220, at: s.at('Volkswagen') }), logo('toyota', { x: 960, y: 300, w: 380, at: s.at('Toyota') }), logo('att', { x: 1540, y: 300, w: 380, at: s.at('AT&T.') }),
    ...[380, 960, 1540].map((x, i) => prop('ballChain', { x: x + 40, y: 620, s: .75, at: [s.at('Volkswagen'), s.at('Toyota'), s.at('AT&T.')][i] + .1, o: { text: 'DEBT' } })),
    txt('the biggest corporate borrowers on the planet', { x: 960, y: 110, size: 60, fam: FONTS.chalk, at: s.at('biggest') }),
  ]);
  tl.scene('And when the FT looked into it', s => [
    person('exec', { x: 300, y: 900, s: 1.05, at: s.t, poses: [[0, 'hold']], faces: [[0, 'sly']] }),
    logo('ft', { x: 1120, y: 420, w: 520, at: s.t, out: s.at('summed') - .1 }),
    custom((ctx, t) => { ctx.fillStyle = 'rgba(0,0,0,.0)'; }, {}),
    quote({ name: 'Senior OpenAI executive', sub: 'quoted by the Financial Times', avatar: 'openai', text: "How does OpenAI leverage other people's balance sheets?" }, { x: 1120, y: 420, w: 1250, at: s.at('summed') , hl: { at: s.at('"How'), end: s.end('sheets?"') } }),
    txt('one line:', { x: 1120, y: 120, size: 64, fam: FONTS.chalk, at: s.at('one line') }),
  ]);
  tl.scene('The translation... why borrow', s => [
    txt('TRANSLATION:', { x: 960, y: 130, size: 80, fam: FONTS.marker, color: C.red, at: s.t }),
    person('altman', { x: 520, y: 900, s: 1.05, at: s.t, poses: [[0, 'cross'], [s.at('when you can'), 'giveL']], faces: [[0, 'smug']], flip: true }),
    prop('paper', { x: 900, y: 600, s: .55, at: s.at('when you can'), o: { header: 'LOAN', lines: 3 }, move: [[s.at('partners') - .1, s.at('partners') + .5, 1260, 620]] }),
    person('oracle', { x: 1400, y: 900, s: 1, at: s.at('partners'), poses: [[0, 'hold']], faces: [[0, 'worried']] }),
    person('softbank', { x: 1700, y: 900, s: 1, at: s.at('partners') + .1, poses: [[0, 'shrug']], faces: [[0, 'confused']] }),
  ]);
  // ---- wedding analogy
  tl.scene("It's like planning the most expensive wedding", s => [
    prop('cake', { x: 960, y: 560, s: 1.5, at: s.t }),
    person('altman', { x: 660, y: 900, s: 1.05, at: s.t, poses: [[0, 'cheer']], faces: [[0, 'happy']] }),
    person('bride', { x: 1260, y: 900, s: 1.05, at: s.t + .1, poses: [[0, 'cheer']], faces: [[0, 'happy']] }),
    txt('$$$$$$', { x: 960, y: 190, size: 100, fam: FONTS.marker, color: C.green, at: s.at('expensive') }),
  ]);
  tl.scene('and then asking all your friends', s => [
    ...['guy', 'curly', 'headband', 'voter2', 'hoodie'].map((c, i) => person(c, { x: 260 + i * 350, y: 900, s: .95, at: s.at('friends') + i * .12, poses: [[0, 'hold']], faces: [[0, 'worried']], seed: i })),
    ...[0, 1, 2, 3, 4].map(i => prop('paper', { x: 260 + i * 350, y: 640, s: .38, at: s.at('loans') + i * .1, z: 6, o: { header: 'LOAN', lines: 3 } })),
    txt('personal loans', { x: 960, y: 200, size: 80, fam: FONTS.chalk, color: C.red, at: s.at('personal') }),
  ]);
  tl.scene('You get the wedding', s => [
    person('altman', { x: 500, y: 900, s: 1.05, at: s.t, poses: [[0, 'cheer']], faces: [[0, 'laugh']], walk: true }),
    person('bride', { x: 760, y: 900, s: 1.05, at: s.t, poses: [[0, 'cheer']], faces: [[0, 'laugh']] }),
    prop('cake', { x: 630, y: 420, s: .8, at: s.t }),
    txt('you get the wedding', { x: 630, y: 160, size: 64, fam: FONTS.chalk, at: s.t }),
    ...['guy', 'curly', 'headband'].map((c, i) => person(c, { x: 1200 + i * 250, y: 900, s: .9, at: s.at('They'), poses: [[0, 'hold']], faces: [[0, 'cry']], seed: i + 3 })),
    prop('receipt', { x: 1450, y: 400, s: .9, at: s.at('monthly'), o: { title: 'MONTHLY', items: [['payment', '$$$'], ['interest', '$$'], ['again', '$$$']], total: 'DUE' } }),
  ]);
  tl.scene('The biggest friend in that wedding', s => ({ els: [
    custom((ctx, t) => { ctx.fillStyle = 'rgba(0,0,0,.82)'; ctx.fillRect(0, 0, 1920, 1080); ctx.fillStyle = 'rgba(255,245,200,.95)'; ctx.beginPath(); ctx.moveTo(900, -10); ctx.lineTo(1020, -10); ctx.lineTo(1300, 940); ctx.lineTo(620, 940); ctx.fill(); }, { at: s.t, z: 0 }),
    person('oracle', { x: 960, y: 900, s: 1.25, at: s.at('is Oracle'), from: 'pop', poses: [[0, 'holdUp']], faces: [[0, 'worried']] }),
    prop('paper', { x: 960, y: 330, s: .7, at: s.at('is Oracle') + .2, o: { header: 'LOAN', lines: 5 }, z: 6 }),
    logo('oracle', { x: 960, y: 120, w: 420, at: s.at('is Oracle') + .1, card: true }),
  ] }));
  // ---- Oracle
  tl.scene('In September of last year, OpenAI agreed', s => [
    clip(SRC.oracle300, { x: 760, y: 330, w: 1200, at: s.t, hl: [{ from: 0, at: s.at('$300'), end: s.end('years.') }] }),
    prop('paper', { x: 1600, y: 460, s: .95, at: s.at('$300'), o: { header: 'CONTRACT', headerSize: 32, lines: 4, stamp: '$300B' } }),
    txt('~5 years', { x: 1600, y: 760, size: 64, fam: FONTS.chalk, at: s.at('five years') }),
    logo('openai', { x: 380, y: 780, w: 300, at: s.at('OpenAI agreed') }), logo('oracle', { x: 900, y: 780, w: 320, at: s.at('from Oracle') }),
    arrow(560, 780, 720, 780, { at: s.at('from Oracle'), color: C.green, label: '$$$', bend: -.3 }),
  ]);
  tl.scene("Oracle's stock exploded", s => [
    prop('rocket', { x: 560, y: 620, s: 1.2, at: s.t, move: [[s.t + .2, s.t + 1.6, 560, 300]] }),
    prop('boom', { x: 560, y: 760, s: .9, at: s.at('exploded'), o: { text: 'ORCL ↑' } }),
    logo('openai', { x: 1400, y: 300, w: 330, at: s.at('couldn\'t'), card: true }), prop('lock', { x: 1580, y: 380, s: .6, at: s.at('couldn\'t') + .2 }),
    txt('private: can’t buy', { x: 1400, y: 470, size: 48, fam: FONTS.chalk, color: C.red, at: s.at('couldn\'t') + .2 }),
    ...['guy', 'voter1', 'trader'].map((c, i) => person(c, { x: 1150 + i * 230, y: 920, s: .8, at: s.at('people bought'), poses: [[0, 'pointL']], faces: [[0, 'money']], seed: i + 7, flip: true })),
    logo('oracle', { x: 560, y: 160, w: 300, at: s.at('stock people') }),
    arrow(1150, 620, 760, 300, { at: s.at('stock people') + .2, color: C.green }),
  ]);
}
