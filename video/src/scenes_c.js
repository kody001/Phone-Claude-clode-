// Scenes ~7:08 - end (channel note -> promises bend -> lenders -> OpenAI math -> who holds the bill)
import { mascot, person, prop, logo, txt, num, board, arrow, circ, boxMark, cross, bubble, custom, bars, lineChart, clip, quote, meR, meL, meC, peekBR, peekBL, closeUp, C, FONTS, SRC } from './kit.js';
import { handText, wrect, stroke, blob, wcircle, clamp, ease, lerp, font } from './core.js';
import { drawProp } from './props.js';
import { holdProp } from './scenes_b.js';

const subscribeBtn = (x, y, at, clickAt, z = 6) => custom((ctx, t) => {
  const p = ease.back(clamp((t - at) / .35)); ctx.translate(x, y); ctx.scale(p, p);
  const pressed = clickAt && t > clickAt && t < clickAt + .25 ? .92 : 1; ctx.scale(pressed, pressed);
  const done = clickAt && t > clickAt;
  wrect(ctx, -230, -62, 460, 124, { fill: done ? '#9aa0a6' : '#e53935', w: 6, seed: 901 });
  handText(ctx, done ? 'SUBSCRIBED' : 'SUBSCRIBE', 0, 4, { size: 62, fam: FONTS.marker, color: '#fff' });
}, { at, z });
const bell = (x, y, at) => custom((ctx, t) => {
  const p = ease.back(clamp((t - at) / .35)); ctx.translate(x, y); ctx.scale(p, p); ctx.rotate(Math.sin((t - at) * 14) * .25 * clamp(1.5 - (t - at)));
  blob(ctx, [[-60, 40], [-50, -20], [-30, -60], [0, -72], [30, -60], [50, -20], [60, 40]], { fill: '#ffd93b', w: 6, seed: 902 });
  wcircle(ctx, 0, 52, 16, { fill: '#ffd93b', w: 5 }); stroke(ctx, [[-70, 40], [70, 40]], { w: 7 });
}, { at, z: 6 });

export function partC(tl) {
  tl.scene('When I started this channel', s => [
    meL({ x: 360, at: s.t, faces: [[0, 'talkSmile']], poses: [[0, 'presentR']] }),
    txt('why I started this channel', { x: 1180, y: 110, size: 60, fam: FONTS.chalk, at: s.t + .1 }),
    custom((ctx, t) => { // newspaper headline on top, plumbing underneath
      ctx.translate(1180, 300); wrect(ctx, -330, -170, 660, 300, { fill: '#fffdf3', w: 5, seed: 911 });
      handText(ctx, 'HEADLINE', 0, -110, { size: 70, fam: FONTS.marker }); for (let i = 0; i < 4; i++) stroke(ctx, [[-280, -40 + i * 40], [280 - (i % 2) * 80, -40 + i * 40]], { w: 5, seed: 912 + i, color: '#999' });
    }, { at: s.at('headline…') - .2, z: 3 }),
    custom((ctx, t) => {
      const p = clamp((t - s.at('plumbing')) / 1.2);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 470, 1920 * p + 1, 600); ctx.clip();
      for (const [y, c] of [[560, '#8aa2b8'], [680, '#9fb4c7']]) { stroke(ctx, [[860, y], [1500, y]], { w: 34, color: '#161616' }); stroke(ctx, [[860, y], [1500, y]], { w: 24, color: c }); }
      stroke(ctx, [[1180, 470], [1180, 700]], { w: 34, color: '#161616' }); stroke(ctx, [[1180, 470], [1180, 700]], { w: 24, color: '#8aa2b8' });
      for (let i = 0; i < 5; i++) { const x = 880 + ((t * 220 + i * 130) % 620); handText(ctx, '$', x, 562, { size: 34, fam: FONTS.marker, color: C.green }); }
      ctx.restore(); handText(ctx, 'the plumbing underneath', 1180, 790, { size: 54, fam: FONTS.chalk, color: C.red, reveal: p });
    }, { at: s.at('plumbing'), z: 3 }),
  ]);
  tl.scene('Everybody reports how much', s => [
    meL({ x: 330, at: s.t, faces: [[0, 'talk']], poses: [[0, 'presentR']] }),
    ...[0, 1, 2].map(i => prop('paper', { x: 900 + i * 260, y: 300, s: .6, at: s.t + i * .15, rot: -8 + i * 8, o: { header: 'AI $$$', headerSize: 36, lines: 4, sign: false } })),
    txt('where is it coming from?', { x: 1160, y: 620, size: 62, fam: FONTS.chalk, at: s.at('where') }),
    custom((ctx, t) => { ctx.translate(1160, 760); stroke(ctx, [[0, -60], [0, 40], [-30, 70], [-60, 40]], { w: 10, color: '#888' }); handText(ctx, "who's on the hook?", 0, 150, { size: 54, fam: FONTS.chalk, color: C.red }); }, { at: s.at('on the hook'), z: 4 }),
  ]);
  tl.scene("That's the gap I'm trying to fill", s => [
    closeUp({ at: s.t, faces: [[0, 'talkSmile']] }),
    custom((ctx, t) => { ctx.translate(1500, 330); wrect(ctx, -170, -120, 150, 240, { fill: '#5ec8f2', w: 5, seed: 921 }); const p = ease.out(clamp((t - s.at('fill')) / .6)); wrect(ctx, 20 + (1 - p) * 200, -120, 150, 240, { fill: '#f9d34a', w: 5, seed: 922 }); }, { at: s.t, z: 6 }),
    txt('the gap', { x: 420, y: 260, size: 90, fam: FONTS.chalk, at: s.at('gap') }),
  ], { cam: { z0: 1.02, z1: 1.06, y0: 520 } });
  tl.scene('So if this kind of breakdown', s => [
    meL({ x: 380, at: s.t, faces: [[0, 'talkSmile'], [s.at('honestly') , 'happy']], poses: [[0, 'idle'], [s.at('subscribe') - .2, 'pointR']] }),
    txt('found this useful?', { x: 1300, y: 200, size: 70, fam: FONTS.chalk, at: s.t + .1 }),
    subscribeBtn(1150, 380, s.at('subscribe') - .1, s.at('turn on') - .2),
    bell(1520, 380, s.at('notifications.') - .1),
    txt('thank you!', { x: 1300, y: 640, size: 80, fam: FONTS.chalk, color: C.red, at: s.at('honestly') }),
    txt('so you don’t miss the next one', { x: 1300, y: 780, size: 54, fam: FONTS.hand, at: s.at('miss') }),
  ]);
  // ---- promises vs debt
  tl.scene('Now... back to those promises', s => [
    prop('paper', { x: 960, y: 450, s: 1.2, at: s.t, o: { header: 'PROMISE', headerSize: 40, lines: 5 } }),
    custom((ctx, t) => { if (t < s.at('solid')) return; const k = Math.sin(t * 14) * .06; ctx.translate(960, 450); ctx.scale(1 + k, 1 - k); }, { at: s.at('solid'), z: 1 }),
    txt('not as solid as it looks', { x: 960, y: 860, size: 66, fam: FONTS.chalk, color: C.red, at: s.at('solid') }),
    peekBR({ at: s.t + .2, faces: [[0, 'skeptical']] }),
  ]);
  tl.scene('I know what some of you', s => [
    person('viewer', { x: 360, y: 900, s: 1.15, at: s.t, poses: [[0, 'think']], faces: [[0, 'skeptical']] }),
    bubble('A contract is a contract!', { x: 850, y: 300, at: s.at('contract is'), tail: [520, 450], think: true, size: 54, w: 520 }),
    prop('paper', { x: 1300, y: 560, s: .8, at: s.at('signed contracts'), o: { header: 'CONTRACT', headerSize: 32, lines: 4 } }),
    arrow(1400, 560, 1580, 560, { at: s.at('Oracle gets'), color: C.green, bend: -.2 }), prop('moneyStack', { x: 1700, y: 600, s: .8, at: s.at('Oracle gets') + .2 }), logo('oracle', { x: 1700, y: 420, w: 280, at: s.at('Oracle gets') }),
  ]);
  tl.scene('Except... look at', s => [
    closeUp({ at: s.t, faces: [[0, 'sly']], poses: [[0, 'idle']] }),
    txt('Except…', { x: 460, y: 280, size: 120, fam: FONTS.chalk, at: s.t, rot: -5 }),
  ], { cam: { z0: 1.08, z1: 1.0, y0: 520 } });
  tl.scene('In September of last year, Nvidia', s => [
    person('jensen', { x: 340, y: 900, s: 1.12, at: s.t, poses: [[0, 'presentR'], [s.at('swapped'), 'shrug']], faces: [[0, 'happy'], [s.at('swapped'), 'meh']] }),
    logo('nvidia', { x: 340, y: 250, w: 360, at: s.t + .1 }),
    custom((ctx, t) => { const k = t < s.at('swapped') ? 1 : lerp(1, .45, ease.inOut(clamp((t - s.at('swapped')) / .7))); ctx.translate(1000, 520); ctx.scale(1.3 * k, 1.3 * k); drawProp(ctx, 'moneyStack', {}, t); }, { at: s.at('$100'), z: 3 }),
    custom((ctx, t) => { const sw = t > s.at('$30'); handText(ctx, sw ? '$30B' : 'up to $100B', 1000, 250, { size: 110, fam: FONTS.chalk, color: sw ? C.green : C.ink }); if (sw) stroke(ctx, [[840, 160], [1160, 160]], { w: 0.01 }); }, { at: s.at('$100'), z: 5 }),
    logo('openai', { x: 1580, y: 520, w: 320, at: s.at('in OpenAI.'), card: true }),
    txt('biggest headline of the AI boom', { x: 1060, y: 820, size: 56, fam: FONTS.hand, at: s.at('headlines'), out: s.at('February') }),
  ]);
  tl.scene('and Jensen Huang later said', s => [
    clip(SRC.nvidiaCards, { x: 760, y: 360, w: 1250, at: s.t, hl: [{ from: 0, at: s.at('"probably'), end: s.end('cards."') }] }),
    custom((ctx, t) => { // playing cards fan
      ctx.translate(1600, 700); for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate((i - 1.5) * .25); wrect(ctx, -60, -170, 120, 170, { fill: '#fff', w: 5, seed: 930 + i }); handText(ctx, ['A', 'K', 'Q', 'J'][i], -30, -140, { size: 40, fam: FONTS.marker, color: i % 2 ? C.red : C.ink }); ctx.restore(); }
    }, { at: s.at('cards."') - .3, z: 5 }),
    cross(1600, 600, 260, 260, { at: s.at('cards."') + .2 }),
  ]);
  tl.scene('That same February', s => [
    bars({ x: 300, y: 860, w: 1000, h: 660, at: s.t, max: 1400, items: [{ label: 'Altman (Nov 2025)', value: 1400, color: C.red, text: '$1.4T', at: s.t + .15 }, { label: 'new plan (by 2030)', value: 600, color: '#f2b632', text: '~$600B', at: s.at('$600') }] }),
    txt('compute spending', { x: 1000, y: 150, size: 64, fam: FONTS.chalk, at: s.t + .1 }),
    meR({ x: 1650, at: s.at('Remember'), faces: [[0, 'skeptical']], poses: [[0, 'pointL']] }),
    circ(450, 500, 190, 360, { at: s.at('Remember') + .3 }),
  ]);
  // ---- circular money
  tl.scene('And look closely at where', s => [
    prop('magnifier', { x: 960, y: 480, s: 1.6, at: s.t, rot: -12 }),
    txt('where does OpenAI’s money come from?', { x: 960, y: 830, size: 62, fam: FONTS.chalk, at: s.t + .2 }),
    peekBR({ at: s.t + .3, faces: [[0, 'skeptical']] }),
  ]);
  tl.scene('In February, Amazon agreed', s => [
    clip(SRC.amazon50, { x: 960, y: 180, w: 1300, at: s.t, hl: [{ from: 0, at: s.at('$50'), end: s.end('years.') }] }),
    logo('amazon', { x: 380, y: 620, w: 380, at: s.at('Amazon'), card: true }),
    logo('openai', { x: 1540, y: 620, w: 340, at: s.at('in OpenAI.'), card: true }),
    arrow(600, 520, 1320, 520, { at: s.at('$50'), color: C.green, label: '$50B invest', lsize: 56, bend: -.12 }),
    arrow(1320, 760, 600, 760, { at: s.at('$100'), color: C.red, label: '+$100B cloud deal', lsize: 56, bend: -.12, ly: 60 }),
  ]);
  tl.scene('Nvidia invests $30 billion', s => [
    logo('nvidia', { x: 420, y: 520, w: 380, at: s.t, card: true }),
    logo('openai', { x: 1500, y: 520, w: 340, at: s.t + .1, card: true }),
    arrow(640, 420, 1290, 420, { at: s.at('$30'), color: C.green, label: '$30B', lsize: 60, bend: -.15 }),
    arrow(1290, 640, 640, 640, { at: s.at('flow'), color: C.red, label: 'buys Nvidia chips', lsize: 52, bend: -.15, ly: 70 }),
    prop('chip', { x: 960, y: 880, s: .6, at: s.at('chips.') }),
  ]);
  tl.scene("It's like your landlord", s => [
    prop('house', { x: 960, y: 520, s: 1.3, at: s.t }),
    person('landlord', { x: 420, y: 900, s: 1.1, at: s.t, poses: [[0, 'give']], faces: [[0, 'happy']] }),
    person('altman', { x: 1500, y: 900, s: 1.1, at: s.t + .1, poses: [[0, 'giveL'], [s.at('rent.'), 'give']], faces: [[0, 'happy']], flip: true }),
    prop('moneyStack', { x: 700, y: 560, s: .5, at: s.at('handing'), move: [[s.at('handing') + .1, s.at('handing') + .8, 1250, 560], [s.at('pay him'), s.at('rent.') + .4, 700, 560]] }),
    txt('RENT', { x: 960, y: 160, size: 100, fam: FONTS.marker, color: C.red, at: s.at('rent.') }),
  ]);
  tl.scene('On paper,', s => [
    custom((ctx, t) => { // money moving in a circle between companies
      const R = 300, cx = 960, cy = 470, names = ['amazon', 'nvidia', 'oracle', 'openai'];
      ctx.lineWidth = 10; ctx.strokeStyle = C.green; ctx.setLineDash([26, 18]); ctx.lineDashOffset = -t * 120; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      for (let i = 0; i < 6; i++) { const a = t * 1.3 + i * Math.PI / 3; handText(ctx, '$', cx + Math.cos(a) * R, cy + Math.sin(a) * R, { size: 64, fam: FONTS.marker, color: C.green, outline: 6 }); }
    }, { at: s.at('circle…') - .4, z: 3 }),
    ...['amazon', 'nvidia', 'oracle', 'openai'].map((n, i) => logo(n, { x: 960 + Math.cos(i * Math.PI / 2 - Math.PI / 2) * 300, y: 470 + Math.sin(i * Math.PI / 2 - Math.PI / 2) * 300, w: 230, at: s.t + i * .15, card: true })),
    prop('arrowUp', { x: 300, y: 380, s: .8, at: s.at('numbers go up') }), txt('numbers go up!', { x: 300, y: 620, size: 54, fam: FONTS.chalk, color: C.green, at: s.at('numbers go up') }),
    txt('…in a circle', { x: 1600, y: 760, size: 70, fam: FONTS.chalk, color: C.red, at: s.at('circle…') }),
  ]);
  // ---- force majeure
  tl.scene('Then in September, Oracle sent', s => [
    clip(SRC.forceMajeure, { x: 760, y: 300, w: 1200, at: s.t, hl: [{ from: 0, at: s.at('force'), end: s.end('Mexico.') }] }),
    prop('paper', { x: 1600, y: 420, s: .9, at: s.at('legal notice'), o: { header: 'FORCE MAJEURE', headerSize: 26, lines: 5, stamp: 'NOTICE' } }),
    prop('gavel', { x: 1650, y: 820, s: .7, at: s.at('legal notice') + .2 }),
    custom((ctx, t) => { ctx.translate(500, 720); for (const [x, y, r] of [[-60, 0, 60], [10, -30, 80], [90, 0, 60]]) wcircle(ctx, x, y, r, { fill: '#9aa3ad', w: 5 }); ctx.translate(0, 70); drawProp(ctx, 'bolt', {}, t); }, { at: s.at('outside your control'), z: 4 }),
    txt('events outside your control', { x: 900, y: 880, size: 54, fam: FONTS.chalk, at: s.at('outside your control') }),
    custom((ctx, t) => { const p = ease.inOut(clamp((t - s.at('push back')) / .8)); ctx.translate(1050 + p * 260, 660); ctx.scale(.7, .7); drawProp(ctx, 'calendar', { month: 'PAY', day: 'LATER' }, t); }, { at: s.at('push back') - .2, z: 6 }),
  ]);
  tl.scene('So the promises BEND.', s => [
    custom((ctx, t) => { // bending promise paper
      const b = Math.sin(clamp((t - s.at('BEND.')) / .6) * Math.PI / 2) * .6;
      ctx.translate(520, 500); ctx.rotate(-b * .3); ctx.transform(1, 0, -b * .4, 1, 0, 0); drawProp(ctx, 'paper', { header: 'PROMISE', headerSize: 38, lines: 5 }, t);
    }, { at: s.t, z: 3 }),
    txt('renegotiated', { x: 1300, y: 260, size: 72, fam: FONTS.chalk, at: s.at('renegotiated.') }),
    txt('scaled back', { x: 1300, y: 460, size: 72, fam: FONTS.chalk, at: s.at('scaled back.') }),
    txt('pushed out', { x: 1300, y: 660, size: 72, fam: FONTS.chalk, at: s.at('pushed out.') }),
    num('BEND', { x: 520, y: 140, size: 120, at: s.at('BEND.') }),
  ]);
  tl.scene('The debt does NOT bend.', s => [
    prop('bond', { x: 520, y: 420, s: 1.5, at: s.t, o: { title: 'DEBT', text: 'interest due: ON TIME' } }),
    num('does NOT bend', { x: 520, y: 760, size: 100, at: s.at('NOT') }),
    prop('datacenter', { x: 1400, y: 470, s: 1.2, at: s.at('whether') }),
    custom((ctx, t) => { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(1180, 340, 440, 260); handText(ctx, 'OFF', 1400, 470, { size: 90, fam: FONTS.marker, color: '#ffd93b' }); }, { at: s.at('switched'), z: 5 }),
    custom((ctx, t) => { for (let i = 0; i < 4; i++) { const k = ((t - s.at('schedule')) * .9 + i / 4) % 1; handText(ctx, '$', 980 + k * 160, 420 - Math.sin(k * Math.PI) * 120, { size: 60, fam: FONTS.marker, color: C.green }); } }, { at: s.at('schedule'), z: 6 }),
  ]);
  tl.scene("It's like a gym membership in reverse", s => [
    prop('treadmill', { x: 1000, y: 700, s: 1.2, at: s.t }), prop('dumbbell', { x: 600, y: 820, s: .8, at: s.t + .1 }),
    person('gymguy', { x: 380, y: 900, s: 1.1, at: s.at('member'), poses: [[0, 'waveR']], faces: [[0, 'happy']], move: [[s.at('cancel'), s.at('cancel') + 1.4, -300]], flip: true }),
    txt('CANCEL anytime', { x: 400, y: 280, size: 64, fam: FONTS.marker, color: C.green, at: s.at('cancel') }),
    person('exec', { x: 1500, y: 900, s: 1.1, at: s.at('the gym still'), poses: [[0, 'beg']], faces: [[0, 'cry']] }),
    prop('bank', { x: 1600, y: 300, s: .8, at: s.at('owes the bank') }),
    prop('receipt', { x: 1180, y: 330, s: .75, at: s.at('every single'), o: { title: 'OWED', items: [['treadmill', '$$$'], ['treadmill', '$$$'], ['treadmill', '$$$']], total: '$$$$$' } }),
    txt('gym (= the lenders’ borrower)', { x: 1500, y: 980, size: 1, at: 1e9 }),
  ]);
  // ---- lenders noticed
  tl.scene('And the lenders have noticed', s => [
    person('hsbc', { x: 360, y: 900, s: 1.1, at: s.t, poses: [[0, 'scared'], [s.at('sold'), 'give']], faces: [[0, 'worried']] }),
    clip(SRC.hsbc, { x: 1080, y: 300, w: 1150, at: s.at('HSBC'), hl: [{ from: 0, at: s.at('sold'), end: s.end('dollar.') }] }),
    custom((ctx, t) => { const p = ease.back(clamp((t - s.at('90 cents')) / .35)); ctx.translate(1100, 760); ctx.scale(p, p); ctx.rotate(-.08); blob(ctx, [[-230, -70], [170, -70], [240, 0], [170, 70], [-230, 70]], { fill: '#ffe066', w: 6 }); handText(ctx, '< 90¢ per $1', -20, 4, { size: 66, fam: FONTS.marker, color: C.red }); }, { at: s.at('90 cents'), z: 6 }),
    prop('paper', { x: 620, y: 620, s: .5, at: s.at('$300'), o: { header: '$300M', headerSize: 34, lines: 3 } }),
  ]);
  tl.scene('Days after the midterms', s => [
    person('ing', { x: 360, y: 900, s: 1.1, at: s.t, poses: [[0, 'holdUp']], faces: [[0, 'worried']], hold: holdProp('gavel', { s: .35, dy: -70 }) }),
    clip(SRC.ing, { x: 1100, y: 330, w: 1150, at: s.at('ING'), hl: [{ from: 0, at: s.at('$500'), end: s.end('site.') }] }),
    txt('AUCTION', { x: 1100, y: 760, size: 110, fam: FONTS.marker, color: C.red, at: s.at('auction…') }),
  ]);
  tl.scene('And yields on some data center project bonds', s => [
    prop('datacenter', { x: 520, y: 500, s: 1.1, at: s.t }), prop('bond', { x: 620, y: 760, s: .8, at: s.t + .2, o: { title: 'BOND', text: 'yield ↑' } }),
    num('10%+', { x: 1250, y: 420, size: 200, at: s.at('double') }),
    prop('arrowUp', { x: 1600, y: 600, s: .8, at: s.at('climbed') }),
  ]);
  tl.scene('Back in October, the cost of insuring', s => [
    clip(SRC.cdsRecords, { x: 960, y: 210, w: 1250, at: s.t }),
    ...['oracle', 'coreweave', 'amazon', 'alphabet', 'meta', 'nvidia'].map((n, i) => logo(n, { x: 260 + (i % 6) * 280, y: 520, w: 220, at: s.at(['Oracle', 'CoreWeave…', 'Amazon,', 'Alphabet,', 'Meta', 'Nvidia.'][i]), card: true })),
    ...[0, 1, 2, 3, 4, 5].map(i => prop('umbrella', { x: 260 + i * 280, y: 760, s: .5, at: s.at(['Oracle', 'CoreWeave…', 'Amazon,', 'Alphabet,', 'Meta', 'Nvidia.'][i]) + .1 })),
    txt('RECORD default-insurance costs', { x: 960, y: 920, size: 60, fam: FONTS.chalk, color: C.red, at: s.at('records') }),
  ]);
  tl.scene('So why are lenders getting nervous?', s => [
    custom((ctx, t) => { ctx.translate(1300, 480); wrect(ctx, -150, -220, 300, 440, { fill: '#4a5563', w: 6, seed: 951 }); wrect(ctx, -120, -190, 240, 90, { fill: '#c9f2c7', w: 4, seed: 952 }); handText(ctx, '$$$ ?', 0, -145, { size: 54, fam: FONTS.marker }); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) wrect(ctx, -110 + c * 80, -70 + r * 70, 60, 50, { fill: '#e6e8eb', w: 3, seed: 953 + r * 3 + c }); }, { at: s.t, z: 3 }),
    meL({ x: 520, at: s.t, faces: [[0, 'worried'], [s.at('math.'), 'determined']], poses: [[0, 'think'], [s.at('math.'), 'pointR']] }),
    txt("OpenAI's own math", { x: 1300, y: 860, size: 66, fam: FONTS.chalk, color: C.red, at: s.at('math.') }),
  ]);
  tl.scene('In the first three months of this year', s => [
    clip(SRC.burnQ1, { x: 760, y: 280, w: 1200, at: s.t, hl: [{ from: 0, at: s.at('$5.7') - .3, end: s.end('that.') }] }),
    bars({ x: 1450, y: 860, w: 400, h: 400, at: s.at('$5.7'), max: 9.4, items: [{ label: 'in', value: 5.7, color: C.green, text: '$5.7B', at: s.at('$5.7') }, { label: 'out', value: 9.4, color: C.red, text: '$9.4B', at: s.at('burned') }] }),
    prop('fire', { x: 700, y: 760, s: .9, at: s.at('burned') }), txt('-$3.7B cash burn', { x: 1000, y: 780, size: 60, fam: FONTS.chalk, color: C.red, at: s.at('$3.7') }),
  ]);
  tl.scene('For every dollar that came in', s => [
    custom((ctx, t) => { // $1 in, $1.65 out
      const bill = (x, y, label, col) => { wrect(ctx, x - 130, y - 60, 260, 120, { fill: col, w: 5, seed: x | 0 }); handText(ctx, label, x, y + 4, { size: 64, fam: FONTS.marker, color: '#1d5e22' }); };
      bill(420, 460, '$1.00', '#a8e0a0');
      if (t > s.at('sixty-five')) { bill(1380, 400, '$1.00', '#a8e0a0'); bill(1460, 560, '$0.65', '#a8e0a0'); }
    }, { at: s.t, z: 3 }),
    txt('IN', { x: 420, y: 300, size: 90, fam: FONTS.marker, color: C.green, at: s.t }),
    txt('OUT', { x: 1420, y: 230, size: 90, fam: FONTS.marker, color: C.red, at: s.at('went back') }),
    arrow(620, 460, 1180, 460, { at: s.at('dollar sixty-five'), color: C.ink, bend: -.12 }),
  ]);
  tl.scene('In the second quarter', s => [
    bars({ x: 260, y: 860, w: 700, h: 560, at: s.t, max: 8, items: [{ label: 'Q1', value: 5.7, color: '#7fb1ff', text: '$5.7B' }, { label: 'Q2', value: 6.7, color: C.green, text: '$6.7B', at: s.at('$6.7') }] }),
    num('+18%', { x: 820, y: 180, size: 110, color: C.green, at: s.at('18%') }),
    txt('…but the promises need THIS', { x: 1420, y: 220, size: 58, fam: FONTS.chalk, at: s.at('nowhere') }),
    prop('rocket', { x: 1420, y: 620, s: 1.2, at: s.at('nowhere') + .2, move: [[s.at('nowhere') + .3, s.at('promised.') + .6, 1420, 420]] }),
  ]);
  tl.scene('In September, the Financial Times', s => [
    clip(SRC.burn278, { x: 760, y: 300, w: 1200, at: s.t, hl: [{ from: 0, at: s.at('$278') - .3, end: s.end('2030.') }] }),
    num('-$278B', { x: 1600, y: 300, size: 120, at: s.at('$278') }),
    txt('negative free cash flow, 2026–2030', { x: 760, y: 720, size: 58, fam: FONTS.chalk, at: s.at('negative') }),
    prop('fire', { x: 1600, y: 620, s: 1, at: s.at('negative') }),
  ]);
  tl.scene('For that plan to work', s => [
    bars({ x: 220, y: 880, w: 1100, h: 700, at: s.t, max: 360, items: [{ label: '2026', value: 36, color: C.green, text: '$36B', at: s.at('$36') }, { label: '2027', value: 0, at: 1e9 }, { label: '2028', value: 0, at: 1e9 }, { label: '2029', value: 0, at: 1e9 }, { label: '2030', value: 350, color: '#f2b632', text: '$350B', at: s.at('$350') }] }),
    num('~10x in 4 years', { x: 1560, y: 260, size: 90, at: s.at('TEN') }),
    meR({ x: 1600, at: s.at('TEN'), faces: [[0, 'shock']], poses: [[0, 'scared']] }),
  ]);
  tl.scene('And every year it falls short', s => [
    person('oracle', { x: 760, y: 900, s: 1.15, at: s.t, poses: [[0, 'holdUp']], faces: [[0, 'sad']], hold: holdProp('ballChain', { s: .45, dy: -150, o: { text: 'LOAN' } }) }),
    custom((ctx, t) => { const k = clamp((t - s.t) / 3); handText(ctx, 'harder…', 1300, 400, { size: 70 + k * 50, fam: FONTS.chalk, color: C.red }); }, { at: s.at('harder'), z: 5 }),
    txt("somebody else's loan", { x: 760, y: 200, size: 64, fam: FONTS.chalk, at: s.at('somebody') }),
  ]);
  // ---- fundraising tougher
  tl.scene('And the money from investors', s => [
    custom((ctx, t) => {
      const tag = (x, y, l1, l2, a) => { if (t < a) return; const p = ease.back(clamp((t - a) / .35)); ctx.save(); ctx.translate(x, y); ctx.scale(p, p); ctx.rotate(-.06); blob(ctx, [[-220, -90], [160, -90], [230, 0], [160, 90], [-220, 90]], { fill: '#ffe066', w: 6, seed: x }); handText(ctx, l1, -30, -30, { size: 56, fam: FONTS.marker }); handText(ctx, l2, -30, 40, { size: 44, fam: FONTS.hand }); ctx.restore(); };
      tag(440, 320, '$30B+', '@ $1.4T valuation', s.at('$30'));
      tag(1000, 520, '$20B', '@ $1.25T', s.at('$20'));
      tag(1540, 720, '$11B', 'closed Nov 6', s.at('$11'));
      if (t > s.at('$20')) stroke(ctx, [[230, 330], [650, 300]], { w: 9, color: C.red, progress: clamp((t - s.at('$20')) / .3) });
    }, { at: s.t, z: 4 }),
    txt('harder to raise', { x: 960, y: 120, size: 72, fam: FONTS.chalk, color: C.red, at: s.t + .2 }),
    person('altman', { x: 240, y: 920, s: .9, at: s.t, poses: [[0, 'beg']], faces: [[0, 'worried']] }),
    ...['banker', 'exec'].map((c, i) => person(c, { x: 1560 + i * 220, y: 920, s: .85, at: s.t + .1 * i, poses: [[0, 'cross']], faces: [[0, 'skeptical']], flip: true, seed: 150 + i })),
  ]);
  tl.scene('And the IPO that was supposed', s => [
    custom((ctx, t) => { ctx.translate(480, 520); wrect(ctx, -170, -260, 340, 520, { fill: '#9a5a33', w: 6, seed: 961 }); wcircle(ctx, 110, 20, 16, { fill: '#f2c94c', w: 4 }); handText(ctx, 'IPO', 0, -170, { size: 90, fam: FONTS.marker, color: '#fff' }); if (t > s.at("won't")) { ctx.rotate(-.2); wrect(ctx, -190, -40, 380, 90, { fill: '#fff59d', w: 5 }); handText(ctx, 'NOT THIS YEAR', 0, 6, { size: 48, fam: FONTS.marker, color: C.red }); } }, { at: s.t, z: 3 }),
    quote({ name: 'Sam Altman', sub: 'to Fortune · Sep 2026', avatar: 'openai', text: 'Right now would be an ill-advised moment to go public, and we don’t feel pressure on that.' }, { x: 1250, y: 420, w: 1080, at: s.at('calling') - .3, hl: { at: s.at('"ill-advised') - .4, end: s.end('moment"') + .2 } }),
    clip(SRC.ipo, { x: 1250, y: 380, w: 1000, at: s.t + .2, out: s.at('calling') - .35, hl: [{ from: 0, at: s.at("won't"), end: s.at('calling') - .5 }] }),
  ]);
  tl.scene('So if private investors are getting pickier', s => [
    meC({ at: s.t, faces: [[0, 'worried']], poses: [[0, 'holdUp']] }),
    custom((ctx, t) => { ctx.translate(960, 230 + Math.sin(t * 8) * 10); blob(ctx, [[-120, -40], [-60, -90], [60, -80], [130, -20], [90, 60], [-90, 70]], { fill: '#c98b4a', w: 6, seed: 971 }); handText(ctx, 'RISK', 0, 0, { size: 60, fam: FONTS.marker, color: '#fff' }); for (let i = 0; i < 3; i++) stroke(ctx, [[-40 + i * 40, -110], [-30 + i * 40, -150 - Math.sin(t * 6 + i) * 10]], { w: 4, color: '#bbb' }); }, { at: s.t, z: 7 }),
    prop('question', { x: 420, y: 400, s: 1, at: s.at('pickier…') }), prop('question', { x: 1500, y: 380, s: 1, at: s.at('hold…') }),
    txt('who carries the risk?', { x: 960, y: 900, size: 1, at: 1e9 }),
  ]);
  // ---- communities push back
  tl.scene('The communities where these data centers', s => [
    ...['voter1', 'voter2', 'voter3', 'grandma', 'curly'].map((c, i) => person(c, { x: 230 + i * 360, y: 920, s: .95, at: s.t + i * .12, poses: [[0, 'holdUp']], faces: [[0, 'angry']], hold: holdProp('sign', { s: .42, dy: -150, o: { text: ['NO DATA CENTER', 'NOT HERE', 'NO!', 'SAVE OUR GRID', 'VOTE NO'][i] } }), seed: 60 + i })),
  ], { cam: { z0: 1.05, z1: 1.0 } });
  tl.scene('In the November 3rd midterms', s => [
    clip(SRC.ballot, { x: 760, y: 250, w: 1150, at: s.t, hl: [{ from: 0, at: s.at('went against') - .2, end: s.end('states.') }] }),
    prop('ballotBox', { x: 420, y: 700, s: 1.1, at: s.at('ballot measures') }),
    num('40 / 41', { x: 1000, y: 720, size: 170, at: s.at('40') }),
    txt('across 10 states', { x: 1560, y: 720, size: 64, fam: FONTS.chalk, at: s.at('10 states.') }),
    prop('calendar', { x: 1620, y: 300, s: .9, at: s.t + .2, o: { month: 'NOV', day: '3' } }),
  ]);
  tl.scene('Two days later, OpenAI published a pledge', s => [
    prop('paper', { x: 520, y: 470, s: 1.15, at: s.t, o: { header: 'PLEDGE', headerSize: 40, lines: 5 } }),
    prop('tower', { x: 980, y: 520, s: .9, at: s.at('electricity') }), prop('bolt', { x: 1080, y: 400, s: .5, at: s.at('electricity') + .1 }),
    clip(SRC.pledge, { x: 1450, y: 300, w: 820, at: s.at('pledge') + .2 }),
    prop('shield', { x: 1450, y: 700, s: .9, at: s.at('financial guarantees'), o: { text: '$ GUARANTEE' } }),
  ]);
  tl.scene("The next day, OpenAI's CFO went on CNBC", s => [
    prop('tv', { x: 700, y: 430, s: 1.6, at: s.t, o: { live: true, draw: (ctx, t) => { ctx.fillStyle = '#1d3a6b'; ctx.fillRect(-205, 70, 410, 58); handText(ctx, 'OPENAI CFO', -190, 99, { size: 30, fam: FONTS.cap, color: '#fff', align: 'left' }); } } }),
    person('friar', { x: 700, y: 620, s: .85, at: s.t + .1, z: 6, poses: [[0, 'presentR']], faces: [[0, 'talk']] }),
    logo('cnbc', { x: 1520, y: 250, w: 240, at: s.at('CNBC') }),
    txt('spending will keep going', { x: 1460, y: 560, size: 64, fam: FONTS.chalk, at: s.at('keep going') }),
    prop('arrowUp', { x: 1460, y: 780, s: .6, at: s.at('regardless.') }),
  ]);
  tl.scene('But read the fine print', s => [
    prop('magnifier', { x: 960, y: 300, s: 1.1, at: s.t }),
    prop('datacenter', { x: 470, y: 640, s: 1.05, at: s.at('owns') }), txt('OWNS & OPERATES', { x: 470, y: 860, size: 50, fam: FONTS.marker, color: C.green, at: s.at('owns') }),
    prop('shield', { x: 470, y: 380, s: .6, at: s.at('owns') + .2, o: { text: '✓' } }),
    prop('datacenter', { x: 1450, y: 640, s: 1.05, at: s.at('LEASES…') - .3 }), txt('LEASES (built by Oracle)', { x: 1450, y: 860, size: 50, fam: FONTS.marker, color: C.red, at: s.at('LEASES…') }),
    prop('question', { x: 1450, y: 360, s: .9, at: s.at('LEASES…') + .2 }),
  ]);
  tl.scene('The translation... OpenAI will stand behind', s => [
    txt('TRANSLATION:', { x: 960, y: 100, size: 72, fam: FONTS.marker, color: C.red, at: s.t }),
    prop('datacenter', { x: 470, y: 520, s: 1, at: s.t + .1 }), prop('umbrella', { x: 470, y: 260, s: .8, at: s.at('stand behind') }),
    person('altman', { x: 820, y: 900, s: .9, at: s.at('stand behind'), poses: [[0, 'cross']], faces: [[0, 'smug']] }),
    prop('datacenter', { x: 1420, y: 520, s: 1, at: s.at('everyone else') }),
    custom((ctx, t) => { ctx.strokeStyle = '#5aa9e6'; ctx.lineWidth = 4; for (let i = 0; i < 30; i++) { const x = 1180 + (i * 47) % 480, y = 200 + ((t * 600 + i * 83) % 260); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 26); ctx.stroke(); } for (const [x, r] of [[1320, 70], [1420, 90], [1530, 70]]) wcircle(ctx, x, 190, r, { fill: '#9aa3ad', w: 5 }); }, { at: s.at('everyone else'), z: 2 }),
    person('oracle', { x: 1720, y: 900, s: .9, at: s.at('problem.') - .3, poses: [[0, 'shrug']], faces: [[0, 'cry']] }),
    txt("everyone else's problem", { x: 1420, y: 900, size: 1, at: 1e9 }),
  ]);
  // ---- backstop
  tl.scene('There was one other option', s => [
    prop('bank', { x: 1450, y: 450, s: 1.4, at: s.at('government') - .1, o: {} }), txt('U.S. GOVERNMENT', { x: 1450, y: 680, size: 54, fam: FONTS.marker, at: s.at('government') }),
    person('friar', { x: 520, y: 900, s: 1.15, at: s.at('Sarah Friar'), poses: [[0, 'presentR']], faces: [[0, 'talk']] }),
    custom((ctx, t) => { ctx.translate(780, 780); wrect(ctx, -60, -120, 120, 240, { fill: '#8b5a2b', w: 5 }); }, { at: s.at('on stage'), z: 3 }),
    bubble('“the backstop, the guarantee that allows the financing to happen”', { x: 920, y: 300, at: s.at('"the backstop') - .1, tail: [620, 460], size: 44, w: 560 }),
  ]);
  tl.scene('The backlash was immediate', s => [
    ...['voter3', 'trader', 'grandpa', 'voter2'].map((c, i) => person(c, { x: 170 + i * 215, y: 920, s: .82, at: s.t + i * .08, poses: [[0, i % 2 ? 'stop' : 'cheer']], faces: [[0, 'angry']], seed: 70 + i })),
    prop('exclaim', { x: 600, y: 230, s: 1, at: s.t + .2 }),
    quote({ name: 'Sarah Friar, OpenAI CFO', sub: 'posted that same night', avatar: 'openai', text: 'I used the word backstop and it muddied the point.' }, { x: 1420, y: 470, w: 900, at: s.at('That same night'), hl: { at: s.at('"I'), end: s.end('point."') } }),
  ]);
  tl.scene('David Sacks', s => [
    person('sacks', { x: 340, y: 900, s: 1.1, at: s.t, poses: [[0, 'stop']], faces: [[0, 'determined']] }),
    txt('the White House’s AI czar (at the time)', { x: 400, y: 140, size: 40, fam: FONTS.hand, at: s.at('czar') }),
    quote({ name: 'David Sacks', sub: 'posted on X · Nov 2025', avatar: 'x', text: 'There will be no federal bailout for AI.' }, { x: 1180, y: 330, w: 1050, at: s.at('posted that'), hl: { at: s.at('"no'), end: s.end('AI."') } }),
    clip(SRC.noBailout, { x: 1180, y: 780, w: 1000, at: s.at('Sam Altman said'), hl: [{ from: 0, at: s.at("doesn't want"), end: s.end('fails.') }] }),
  ]);
  tl.scene('The translation... that sounds responsible', s => [
    txt('TRANSLATION:', { x: 960, y: 100, size: 72, fam: FONTS.marker, color: C.red, at: s.t }),
    person('altman', { x: 420, y: 900, s: 1.1, at: s.t, poses: [[0, 'hold']], faces: [[0, 'smug']], hold: holdProp('paper', { s: .3, dy: -20, o: { header: 'IOU', lines: 1, sign: false } }) }),
    txt('owes the banks: very little', { x: 420, y: 260, size: 54, fam: FONTS.chalk, at: s.at("doesn't owe") }),
    ...['oracle', 'softbank', 'coreweave'].map((c, i) => person(c, { x: 1150 + i * 280, y: 920, s: 1, at: s.at('Its partners') + i * .1, poses: [[0, 'holdUp']], faces: [[0, 'cry']], hold: holdProp('paper', { s: .55, dy: -110, o: { header: 'LOANS', lines: 4 } }), seed: 80 + i })),
    txt('…its partners do', { x: 1430, y: 160, size: 66, fam: FONTS.chalk, color: C.red, at: s.at('Its partners') }),
  ]);
  // ---- recap
  tl.scene("So let's put it all together", s => [
    board([
      { text: '1. Promised $1T+ it can’t pay from revenue', at: s.at('OpenAI promised') },
      { text: '2. Partners borrowed to build it', at: s.at('Its partners borrowed') },
      { text: '3. Promises shrink… loans don’t', at: s.at('The promises have') },
      { text: '4. Banks selling their pieces', at: s.at('Some of the banks') },
      { text: '5. Insurance on that debt: record', at: s.at('The cost of insuring') },
      { text: '6. Government: not coming', at: s.at('And the government') },
    ], { x: 860, y: 450, w: 1500, h: 760, at: s.t, size: 58, align: 'left', lh: 112 }),
    meR({ x: 1780, y: 960, s: .36, at: s.t, poses: [[0, 'stickL']], stick: { arm: 'L', len: 300 }, faces: [[0, 'determined']] }),
  ], { cam: { z0: 1, z1: 1.03 } });
  tl.scene('None of this means the AI boom is fake', s => [
    prop('datacenter', { x: 560, y: 500, s: 1.3, at: s.t }),
    ...['guy', 'voter2', 'trader2'].map((c, i) => person(c, { x: 1100 + i * 250, y: 900, s: .9, at: s.at('demand is real') + i * .1, poses: [[0, 'cheer']], faces: [[0, 'happy']], seed: 90 + i })),
    txt('demand is real', { x: 1350, y: 300, size: 70, fam: FONTS.chalk, color: C.green, at: s.at('demand is real') }),
    custom((ctx, t) => { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 0, 1920, 1080); ctx.fillStyle = 'rgba(255,240,180,.9)'; ctx.beginPath(); ctx.moveTo(1500, -10); ctx.lineTo(1620, -10); ctx.lineTo(1900, 900); ctx.lineTo(1250, 900); ctx.fill(); handText(ctx, 'RISK', 1580, 700, { size: 110, fam: FONTS.marker, color: C.red }); handText(ctx, "isn't where you think", 960, 200, { size: 70, fam: FONTS.chalk, color: '#fff' }); }, { at: s.at('But the risk'), z: 9 }),
  ]);
  tl.scene('If the AI bet pays off', s => [
    custom((ctx) => { stroke(ctx, [[960, 40], [960, 900]], { w: 6, seed: 4 }); }, { at: s.t, z: 1 }),
    txt('if it pays off', { x: 480, y: 90, size: 64, fam: FONTS.marker, color: C.green, at: s.t }),
    person('altman', { x: 480, y: 900, s: 1.05, at: s.t, poses: [[0, 'cheer']], faces: [[0, 'laugh']] }),
    prop('crown', { x: 480, y: 330, s: .6, at: s.at('trillion-dollar') }),
    prop('datacenter', { x: 220, y: 600, s: .55, at: s.at('data centers') }), txt('$1T+', { x: 760, y: 560, size: 70, fam: FONTS.chalk, color: C.green, at: s.at('trillion-dollar') }),
    txt("if it doesn't…", { x: 1440, y: 90, size: 64, fam: FONTS.marker, color: C.red, at: s.at("doesn't…") }),
    prop('receipt', { x: 1440, y: 300, s: .7, at: s.at('the bill lands'), from: 'drop', o: { title: 'THE BILL', total: '$$$$$' } }),
    ...[['oracle', 'bondholders', 'Oracle\'s bondholders…'], ['softbank', 'lenders', 'SoftBank\'s lenders…'], ['banker', 'banks', 'banks still'], ['pimco', 'bond funds', 'bond funds']].map(([c, l, p], i) => person(c, { x: 1090 + i * 225, y: 900, s: .7, at: s.at(p), poses: [[0, 'scared']], faces: [[0, 'cry']], label: l, labelSize: 30, seed: 100 + i })),
  ]);
  tl.scene('the kind that show up', s => [
    person('grandma', { x: 640, y: 900, s: 1.15, at: s.t, poses: [[0, 'hold']], faces: [[0, 'shock']], hold: holdProp('piggy', { s: .45, dy: 10 }) }),
    person('grandpa', { x: 1000, y: 900, s: 1.15, at: s.t + .1, poses: [[0, 'scared']], faces: [[0, 'fear']] }),
    txt('retirement plans', { x: 820, y: 220, size: 90, fam: FONTS.chalk, at: s.at('retirement') }),
    logo('pimco', { x: 1550, y: 420, w: 340, at: s.t, card: true }),
    meR({ x: 1700, at: s.at('LOT'), s: .38, faces: [[0, 'worried']] }),
  ]);
  tl.scene('In 2008, the problem was mortgages', s => [
    txt('2008', { x: 300, y: 140, size: 120, fam: FONTS.marker, color: C.red, at: s.t }),
    ...[0, 1, 2, 3].map(i => prop('house', { x: 420 + i * 360, y: 470, s: .7, at: s.at('mortgages') + i * .1 })),
    ...[0, 1, 2, 3].map(i => custom((ctx, t) => { if (t < s.at('sliced')) return; for (let k = 0; k < 3; k++) stroke(ctx, [[340 + i * 360 + k * 50, 370], [380 + i * 360 + k * 50, 570]], { w: 5, color: C.red, seed: k }); }, { at: s.at('sliced'), z: 6 })),
    ...['guy', 'trader', 'banker', 'exec'].map((c, i) => person(c, { x: 330 + i * 420, y: 960, s: .75, at: s.at('passed around'), poses: [[0, i % 2 ? 'give' : 'giveL']], faces: [[0, 'confused']], seed: 110 + i })),
    prop('question', { x: 1700, y: 200, s: .9, at: s.at('nobody knew') }),
  ]);
  tl.scene('This time, everybody knows', s => [
    custom((ctx, t) => { ctx.fillStyle = 'rgba(0,0,0,.72)'; ctx.fillRect(0, 0, 1920, 1080); for (const x of [330, 700, 1070]) { ctx.fillStyle = 'rgba(255,240,180,.95)'; ctx.beginPath(); ctx.moveTo(x - 50, -10); ctx.lineTo(x + 50, -10); ctx.lineTo(x + 170, 930); ctx.lineTo(x - 170, 930); ctx.fill(); } }, { at: s.t, z: 0 }),
    ...[['oracle', 330], ['softbank', 700], ['coreweave', 1070]].map(([c, x], i) => person(c, { x, y: 920, s: 1, at: s.at('EXACTLY') - .2 + i * .1, poses: [[0, 'holdUp']], faces: [[0, 'cry']], hold: holdProp('bomb', { s: .5, dy: -110 }), seed: 120 + i })),
    person('altman', { x: 1600, y: 920, s: 1, at: s.at("it's just not"), poses: [[0, 'cross']], faces: [[0, 'smug']] }),
    txt('not the company that created it', { x: 1600, y: 260, size: 54, fam: FONTS.chalk, color: '#fff', at: s.at('company that created') }),
  ]);
  // ---- ending
  tl.scene("What we've built is a system", s => [
    prop('table', { x: 960, y: 760, s: 1.6, at: s.t }),
    logo('openai', { x: 960, y: 140, w: 360, at: s.at('center'), card: true }),
    txt('biggest bet in tech history', { x: 960, y: 300, size: 60, fam: FONTS.chalk, at: s.at('biggest bet') }),
    person('altman', { x: 960, y: 900, s: 1.05, at: s.t + .1, poses: [[0, 'cheer']], faces: [[0, 'happy']] }),
    ...[['oracle', 420], ['softbank', 640], ['coreweave', 1280], ['banker', 1500]].map(([c, x], i) => person(c, { x, y: 920, s: .95, at: s.t + .2 + i * .1, poses: [[0, 'hold']], faces: [[0, 'worried']], seed: 130 + i })),
    txt('carries almost none of the debt', { x: 960, y: 420, size: 54, fam: FONTS.chalk, color: C.red, at: s.at('almost none') }),
  ]);
  tl.scene('And the only one who gets to walk away', s => [
    prop('table', { x: 760, y: 760, s: 1.6, at: s.t }),
    prop('menu', { x: 560, y: 520, s: .8, at: s.t, rot: -8 }),
    prop('receipt', { x: 900, y: 560, s: .9, at: s.at('ordered') - .2, from: 'drop', o: { title: 'THE BILL', items: [['chips', '$$$'], ['data centers', '$$$'], ['power', '$$$']], total: '$1.4T' } }),
    ...[['oracle', 380], ['softbank', 620], ['coreweave', 1140]].map(([c, x], i) => person(c, { x, y: 920, s: .95, at: s.t, poses: [[0, i === 1 ? 'facepalm' : 'scared']], faces: [[0, 'shock'], [s.at('ordered'), 'cry']], seed: 140 + i })),
    person('altman', { x: 1350, y: 920, s: 1, at: s.t, poses: [[0, 'waveR']], faces: [[0, 'happy']], move: [[s.at('walk away') - .1, s.at('menu.') + 1.2, 2200]] }),
    txt('…the one who ordered everything on the menu', { x: 960, y: 140, size: 58, fam: FONTS.chalk, color: C.red, at: s.at('ordered') }),
    meR({ x: 1700, y: 960, s: .38, z: 10, move: [[s.end('menu.') + .5, s.end('menu.') + 1.3, 1420, 980]], at: s.at('menu.') - .2, from: 'right', faces: [[0, 'skeptical'], [s.end('menu.') + .7, 'happy']], poses: [[0, 'cross'], [s.end('menu.') + .7, 'waveR']] }),
    custom((ctx, t) => { ctx.fillStyle = `rgba(255,255,255,${.85 * clamp((t - s.end('menu.') - .5) / .4)})`; ctx.fillRect(0, 0, 1920, 1080); }, { at: s.end('menu.') + .5, z: 8 }),
    txt('thanks for watching!', { x: 900, y: 330, size: 96, fam: FONTS.chalk, at: s.end('menu.') + .7, z: 9 }),
    subscribeBtn(900, 560, s.end('menu.') + 1.0, s.end('menu.') + 1.9, 10),
  ]);
}
