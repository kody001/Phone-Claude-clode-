// Scenes ~3:03 - ~7:08 (Oracle's borrowing -> SoftBank -> CoreWeave -> pause)
import { mascot, person, prop, logo, txt, num, board, arrow, circ, boxMark, cross, bubble, custom, bars, lineChart, clip, quote, meR, meL, meC, peekBR, peekBL, closeUp, C, FONTS, SRC } from './kit.js';
import { handText, wrect, stroke, blob, wcircle, clamp, ease, lerp } from './core.js';
import { drawProp } from './props.js';

// draw a prop between a character's hands
export const holdProp = (name, o = {}) => (ctx, hands, t, A) => {
  const hx = (hands.L[0] + hands.R[0]) / 2 + (o.dx || 0), hy = Math.min(hands.L[1], hands.R[1]) + (o.dy || 0);
  ctx.save(); ctx.translate(hx, hy); ctx.scale(o.s || .5, o.s || .5); drawProp(ctx, name, o.o || {}, t, A); ctx.restore();
};
const MAP = { x: 900, y: 470, w: 1150 };
const mapPt = (u, v) => [MAP.x - MAP.w / 2 + u * MAP.w, MAP.y - MAP.w * 593 / 959 / 2 + v * MAP.w * 593 / 959];
function pin(u, v, label, o) {
  const [x, y] = mapPt(u, v);
  return custom((ctx, t) => {
    const p = ease.back(clamp((t - o.at) / .35)); if (p <= 0) return;
    ctx.translate(x, y); ctx.scale(p, p);
    blob(ctx, [[0, 0], [-26, -50], [-22, -78], [0, -92], [22, -78], [26, -50]], { fill: o.color || C.red, w: 5, seed: 801 });
    wcircle(ctx, 0, -66, 10, { fill: '#fff', w: 3 });
    ctx.save(); ctx.translate(0, -150); ctx.scale(.42, .42); drawProp(ctx, 'datacenter', {}, t); ctx.restore();
    handText(ctx, label, o.lx || 0, (o.ly ?? 40), { size: o.size || 58, fam: FONTS.chalk, color: o.tc || C.ink, outline: 8, outlineColor: '#fff' });
  }, { at: o.at, z: 5 });
}

export function partB(tl) {
  tl.scene("But Oracle doesn't have", s => [
    custom((ctx) => { stroke(ctx, [[0, 860], [1920, 850]], { w: 6, seed: 3 }); for (let i = 0; i < 9; i++) stroke(ctx, [[120 + i * 200, 860], [140 + i * 200, 840]], { w: 4, color: '#3fae49', seed: i }); }, { at: s.t, z: 1 }),
    person('oracle', { x: 420, y: 860, s: 1.1, at: s.t, poses: [[0, 'headScratch']], faces: [[0, 'confused']] }),
    txt('$300B of data centers?', { x: 1140, y: 300, size: 76, fam: FONTS.chalk, at: s.at('$300') }),
    prop('question', { x: 1140, y: 620, s: 1.2, at: s.at('sitting') }),
    txt('…just sitting around', { x: 1140, y: 420, size: 58, fam: FONTS.hand, at: s.at('sitting'), color: C.grey }),
  ]);
  tl.scene('It has to BUILD them first', s => [
    custom((ctx) => stroke(ctx, [[0, 860], [1920, 850]], { w: 6, seed: 3 }), { at: s.t, z: 1 }),
    prop('crane', { x: 420, y: 680, s: 1.1, at: s.t }),
    prop('datacenter', { x: 760, y: 760, s: 1, at: s.at('BUILD'), from: 'up' }),
    txt('BUILD first', { x: 600, y: 160, size: 84, fam: FONTS.marker, color: C.ink, at: s.at('BUILD') }),
    prop('hourglass', { x: 1350, y: 560, s: 1.2, at: s.at('get paid'), spin: 0 }),
    txt('…get paid LATER', { x: 1420, y: 230, size: 76, fam: FONTS.chalk, color: C.red, at: s.at('get paid') }),
    meR({ x: 1730, at: s.at('side project') - .3, from: 'right', faces: [[0, 'determined']], poses: [[0, 'hips']] }),
  ]);
  tl.scene('Its backlog of signed future contracts', s => [
    clip(SRC.oracleQ1, { x: 720, y: 420, w: 1200, at: s.t, hl: [{ from: 2, at: s.at('hit') - .2, end: s.end('quarter…') + .2 }] }),
    ...[0, 1, 2, 3, 4, 5].map(i => prop('paper', { x: 1570 + (i % 2) * 14, y: 760 - i * 70, s: .55, at: s.t + .1 + i * .12, o: { header: 'CONTRACT', headerSize: 30, lines: 2, sign: false }, from: 'drop' })),
    num('$664B', { x: 1580, y: 180, size: 120, at: s.at('$664') }),
    arrow(1450, 500, 1130, 820, { at: s.at('one customer') - .3, color: C.red, label: '', bend: -.2 }),
    logo('openai', { x: 960, y: 880, w: 290, at: s.at('one customer'), card: true }),
  ]);
  tl.scene('So it borrowed.', s => [
    person('oracle', { x: 330, y: 880, s: 1.1, at: s.t, poses: [[0, 'presentR']], faces: [[0, 'worried']] }),
    prop('bond', { x: 860, y: 340, s: 1.05, at: s.at('$18'), o: { title: 'BONDS', text: '$18B · Sep 2025' } }),
    prop('bond', { x: 1460, y: 340, s: 1.05, at: s.at('$25'), o: { title: 'BONDS', text: '$25B · Feb 2026' } }),
    txt('and the developers borrowed even more…', { x: 1140, y: 700, size: 62, fam: FONTS.chalk, at: s.at('developers') }),
    prop('crane', { x: 1180, y: 900, s: .6, at: s.at('developers') + .2 }), prop('paper', { x: 1440, y: 880, s: .45, at: s.at('even more'), o: { header: 'LOAN', lines: 3 } }),
    prop('paper', { x: 1580, y: 880, s: .45, at: s.at('even more') + .15, o: { header: 'LOAN', lines: 3 } }),
  ]);
  tl.scene('About $38 billion in loans', s => ({ els: [
    logo('usmap', { x: MAP.x, y: MAP.y, w: MAP.w, at: s.t, from: 'fade' }),
    pin(.45, .74, '$38B', { at: s.at('Texas'), lx: 0 }), txt('Texas', { x: mapPt(.45, .74)[0], y: mapPt(.45, .74)[1] + 100, size: 46, at: s.at('Texas'), outline: 6 }),
    pin(.59, .24, '$38B', { at: s.at('Wisconsin.'), size: 0.01 }), txt('Wisconsin', { x: mapPt(.59, .24)[0], y: mapPt(.59, .24)[1] + 40, size: 46, at: s.at('Wisconsin.'), outline: 6 }),
    pin(.31, .61, '$18B', { at: s.at('New Mexico.') - .2 }), txt('New Mexico', { x: mapPt(.31, .61)[0], y: mapPt(.31, .61)[1] + 100, size: 46, at: s.at('New Mexico.'), outline: 6 }),
    pin(.71, .31, '$16.3B', { at: s.at('$16.3'), color: '#7a1fd1' }), txt('Michigan', { x: mapPt(.71, .31)[0] + 60, y: mapPt(.71, .31)[1] + 100, size: 46, at: s.at('Michigan…'), outline: 6 }),
    txt('largest debt package ever for one tech facility', { x: 960, y: 920, size: 54, fam: FONTS.chalk, color: C.red, at: s.at('largest'), box: '#fff' }),
  ], cam: { keys: [[s.t, 1, 960, 500], [s.at('$16.3') + .2, 1.35, mapPt(.71, .31)[0] - 50, 420]] } }));
  tl.scene('That Michigan deal is worth', s => [
    prop('datacenter', { x: 560, y: 520, s: 1.5, at: s.t }), txt('Michigan', { x: 560, y: 250, size: 70, fam: FONTS.marker, at: s.t }),
    prop('magnifier', { x: 860, y: 500, s: 1.2, at: s.t + .3, rot: -10 }),
    ...['banker', 'hsbc', 'exec'].map((c, i) => person(c, { x: 1180 + i * 230, y: 900, s: .9, at: s.at('banks') - .2, faces: [[0, 'worried']], poses: [[0, 'stop']], move: [[s.at('backed') , s.at('backed') + 1.2, 2300 + i * 230]], flip: false, seed: i + 20 })),
    bubble('nope!', { x: 1400, y: 340, at: s.at('backed'), tail: [1240, 470], size: 52 }),
    txt('— TD Cowen', { x: 1400, y: 620, size: 44, fam: FONTS.hand, color: C.grey, at: s.at('TD Cowen') }),
  ]);
  tl.scene('So PIMCO', s => [
    person('pimco', { x: 340, y: 900, s: 1.1, at: s.t, from: 'left', poses: [[0, 'holdR']], faces: [[0, 'smug']], hold: holdProp('briefcase', { s: .55, dx: 60, dy: 30, o: { text: '$10B' } }) }),
    logo('pimco', { x: 340, y: 250, w: 380, at: s.t + .1 }),
    clip(SRC.michigan, { x: 1170, y: 420, w: 1100, at: s.at('biggest bond'), hl: [{ from: 0, at: s.at('stepped in'), end: s.end('of it.') }] }),
    num('~$10B', { x: 1250, y: 820, size: 110, at: s.at('$10') }),
  ]);
  tl.scene('Those bonds pay 7.5%', s => [
    prop('bond', { x: 560, y: 420, s: 1.5, at: s.t, o: { title: 'BOND', text: '7.5% a year' } }),
    custom((ctx, t) => { const p = clamp((t - s.at('nineteen')) / 1.6), yr = Math.round(lerp(2026, 2045, p)); if (t < s.at('nineteen')) return; ctx.translate(1350, 400); ctx.scale(1.4, 1.4); drawProp(ctx, 'calendar', { month: 'YEAR', day: String(yr) }, t); }, { at: s.at('nineteen'), z: 4 }),
    txt('19.5 years', { x: 1350, y: 700, size: 80, fam: FONTS.chalk, color: C.red, at: s.at('nineteen') + .4 }),
  ]);
  tl.scene('By some estimates', s => [
    prop('scale', { x: 960, y: 560, s: 1.7, at: s.t, o: { tilt: 0, drawL: c => { c.translate(0, -70); c.scale(.5, .5); drawProp(c, 'moneyStack', {}, 0); handText(c, 'interest', 0, -110, { size: 70, fam: FONTS.chalk }); }, drawR: c => { c.translate(0, -70); c.scale(.5, .5); drawProp(c, 'moneyStack', {}, 0); handText(c, 'the loan', 0, -110, { size: 70, fam: FONTS.chalk }); } } }),
    txt('≈', { x: 960, y: 230, size: 160, fam: FONTS.marker, color: C.red, at: s.at('rivaling') }),
    meR({ x: 1720, at: s.at('interest'), faces: [[0, 'meh']], poses: [[0, 'cross']] }),
  ]);
  tl.scene('Oracle now carries', s => [
    person('oracle', { x: 560, y: 900, s: 1.15, at: s.t, poses: [[0, 'beg']], faces: [[0, 'sad']] }),
    prop('ballChain', { x: 900, y: 760, s: 1.1, at: s.at('$150'), o: { text: '$150B+' } }),
    txt('total debt', { x: 940, y: 520, size: 66, fam: FONTS.chalk, at: s.at('total debt') }),
    logo('oracle', { x: 1450, y: 300, w: 480, at: s.t + .1 }),
  ]);
  tl.scene('In the fiscal year that ended', s => [
    board([{ text: 'Free cash flow (FY ending May)', size: 56, at: s.t + .2 }, { text: '-$23.7 BILLION', size: 110, color: '#ff6b5e', at: s.at('NEGATIVE') }], { x: 760, y: 360, w: 1180, h: 420, at: s.t }),
    prop('wallet', { x: 1620, y: 420, s: 1, at: s.at('NEGATIVE') + .3 }),
    prop('arrowDown', { x: 1620, y: 720, s: .7, at: s.at('$23.7') }),
  ]);
  tl.scene('And in the first quarter', s => [
    prop('calendar', { x: 380, y: 360, s: 1.2, at: s.t, o: { month: 'Q1', day: '3mo' } }),
    num('$28.5B', { x: 960, y: 220, size: 140, at: s.at('$28.5') }),
    ...[0, 1, 2].map(i => prop('datacenter', { x: 760 + i * 380, y: 600, s: .8, at: s.at('capital') + i * .15 })),
    prop('crane', { x: 1650, y: 640, s: .7, at: s.at('capital') + .5 }),
    txt('…in just three months', { x: 960, y: 860, size: 66, fam: FONTS.chalk, color: C.red, at: s.at('just three') }),
  ]);
  tl.scene('At the start of this month', s => [
    person('oracle', { x: 380, y: 900, s: 1.1, at: s.t, poses: [[0, 'beg']], faces: [[0, 'worried']] }),
    ...['banker', 'trader', 'voter3'].map((c, i) => person(c, { x: 1200 + i * 250, y: 900, s: .95, at: s.at('investors') + i * .1, poses: [[0, 'cross']], faces: [[0, 'skeptical']], flip: true, seed: i + 30 })),
    bubble('one more time…?', { x: 680, y: 330, at: s.at('one more'), tail: [460, 460], size: 50 }),
  ]);
  tl.scene('It sold $10 billion of new stock', s => [
    clip(SRC.oracle20b, { x: 700, y: 330, w: 1150, at: s.t, hl: [{ from: 0, at: s.t + .2, end: s.end('stock') + .6 }] }),
    custom((ctx, t) => { const p = ease.back(clamp((t - s.at('$116')) / .35)); ctx.translate(560, 760); ctx.scale(p, p); ctx.rotate(-.12); blob(ctx, [[-170, -60], [130, -60], [190, 0], [130, 60], [-170, 60]], { fill: '#ffe066', w: 6 }); wcircle(ctx, 140, 0, 12, { fill: '#fff', w: 4 }); handText(ctx, '$116 / share', -20, 4, { size: 54, fam: FONTS.marker }); }, { at: s.at('$116'), z: 6 }),
    prop('bond', { x: 1460, y: 760, s: 1.1, at: s.at('bonds'), o: { title: 'BONDS', text: 'up to 8.65%' } }),
    txt('$10B stock + $10B bonds', { x: 1500, y: 520, size: 56, fam: FONTS.chalk, at: s.at('plus') }),
  ]);
  tl.scene('Three weeks later', s => [
    lineChart({ x: 260, y: 220, w: 1050, h: 560, at: s.t, dur: 1.6, pts: [.95, .92, .86, .88, .75, .7, .62, .55, .5, .45], color: C.red, labels: [{ i: 0, text: '$116', dy: -50 }, { i: 9, text: '~$101', dy: -60, color: C.red }] }),
    person('voter3', { x: 1550, y: 900, s: 1.05, at: s.at('Anyone'), poses: [[0, 'hold']], faces: [[0, 'cry']], hold: holdProp('paper', { s: .4, dy: -40, o: { header: 'ORCL', lines: 2, sign: false } }) }),
    num('-12%', { x: 1560, y: 240, size: 150, at: s.at('12%…') }),
  ]);
  tl.scene("and that's after the stock had already lost", s => [
    lineChart({ x: 200, y: 200, w: 1200, h: 600, at: s.t, dur: 1.8, pts: [.98, .9, .95, .8, .72, .76, .6, .5, .52, .4, .32, .3], color: C.red, labels: [{ i: 0, text: '1 yr ago', dy: -50 }, { i: 11, text: 'now', dy: -50 }] }),
    num('-50%+', { x: 900, y: 140, size: 120, at: s.at('half') }),
    meR({ x: 1660, at: s.t + .3, faces: [[0, 'sad']], poses: [[0, 'facepalm']] }),
  ]);
  tl.scene('And remember that record', s => [
    peekBL({ at: s.t, faces: [[0, 'talkSerious']], poses: [[0, 'pointR']] }),
    prop('umbrella', { x: 1100, y: 420, s: 1.2, at: s.t + .2 }), logo('oracle', { x: 1100, y: 160, w: 380, at: s.t + .2 }),
    num('RECORD', { x: 1500, y: 700, size: 110, at: s.at('record'), rot: -6 }),
  ]);
  tl.scene("The cost of insuring Oracle's", s => [
    bars({ x: 280, y: 860, w: 900, h: 620, at: s.t, max: 5.4, items: [{ label: 'Oct 2025', value: 1, color: '#7fb1ff', text: '1x', at: s.t + .2 }, { label: 'now', value: 5.2, color: C.red, text: '5x+', at: s.at('FIVE') }] }),
    prop('umbrella', { x: 1500, y: 420, s: 1.1, at: s.t + .3 }),
    txt('cost to insure Oracle’s debt', { x: 1500, y: 720, size: 52, fam: FONTS.chalk, at: s.t + .3 }),
  ]);
  tl.scene('Officially, Oracle is still', s => [
    person('oracle', { x: 520, y: 900, s: 1.15, at: s.t, poses: [[0, 'hips']], faces: [[0, 'smug'], [s.at('like junk'), 'shock']] }),
    custom((ctx, t) => { ctx.translate(660, 640); wcircle(ctx, 0, 0, 66, { fill: '#f2c94c', w: 5 }); blob(ctx, [[-30, 50], [-50, 140], [0, 110], [50, 140], [30, 50]], { fill: '#2f6fd1', w: 4 }); handText(ctx, 'A', 0, 6, { size: 70, fam: FONTS.marker }); }, { at: s.at('investment'), z: 6 }),
    txt('INVESTMENT GRADE', { x: 540, y: 200, size: 66, fam: FONTS.marker, color: '#2f6fd1', at: s.at('investment') }),
    person('trader', { x: 1420, y: 900, s: 1.05, at: s.at('credit market'), poses: [[0, 'pointL']], faces: [[0, 'skeptical']], flip: true }),
    custom((ctx, t) => { const p = ease.back(clamp((t - s.at('like junk')) / .3)); ctx.translate(560, 300); ctx.rotate(-.18); ctx.scale(p * 1.4, p * 1.4); ctx.strokeStyle = C.red; ctx.lineWidth = 8; ctx.strokeRect(-150, -50, 300, 100); handText(ctx, 'JUNK', 0, 6, { size: 80, fam: FONTS.marker, color: C.red }); }, { at: s.at('like junk'), z: 9 }),
  ], { shake: [] });
  tl.scene('Insuring Oracle\'s debt now costs more', s => [
    clip(SRC.oracleCds, { x: 700, y: 300, w: 1150, at: s.t, hl: [{ from: 0, at: s.at('ANY') - .3, end: s.end('crisis.') }] }),
    bars({ x: 1360, y: 880, w: 480, h: 380, at: s.at('2008') - .2, max: 1.2, items: [{ label: '2008 peak', value: .85, color: '#9aa3ad', at: s.at('2008') }, { label: 'now', value: 1.1, color: C.red, at: s.at('crisis.') }] }),
    meL({ x: 300, at: s.at('2008'), faces: [[0, 'shock']], poses: [[0, 'scared']] }),
  ]);
  // ---- "highly confident"
  tl.scene('Earlier this year', s => [
    ...['banker', 'trader2', 'grandpa'].map((c, i) => person(c, { x: 300 + i * 270, y: 900, s: .95, at: s.t + i * .1, poses: [[0, 'scared']], faces: [[0, 'worried']], seed: 40 + i })),
    custom((ctx, t) => { ctx.fillStyle = '#5aa9e6'; for (const x of [300, 570, 840]) { const k = (t * 1.2 + x) % 1; ctx.beginPath(); ctx.ellipse(x + 50, 560 + k * 40, 8, 13, 0, 0, 7); ctx.fill(); } }, { at: s.at('nervous'), z: 8 }),
    quote({ name: 'Oracle', sub: 'posted on X · early 2026', avatar: 'oracle', platform: 'x', text: "We remain highly confident in OpenAI's ability to raise funds and meet its commitments." }, { x: 1340, y: 400, w: 1060, at: s.at('posted'), hl: { at: s.at('"We'), end: s.end('commitments."') } }),
  ]);
  tl.scene('The translation... when a company', s => [
    txt('TRANSLATION:', { x: 960, y: 110, size: 80, fam: FONTS.marker, color: C.red, at: s.t }),
    person('oracle', { x: 520, y: 900, s: 1.1, at: s.t, poses: [[0, 'cheer']], faces: [[0, 'fear']] }),
    bubble('THEY CAN PAY!! REALLY!!', { x: 760, y: 330, at: s.at('publicly'), tail: [580, 450], size: 48, w: 380 }),
    person('altman', { x: 1150, y: 900, s: 1, at: s.at('biggest customer'), poses: [[0, 'cross']], faces: [[0, 'smug']], flip: true }),
    clip(SRC.oracleConfident, { x: 1500, y: 560, w: 760, at: s.at('relaxed') - .6 }),
    meR({ x: 1740, y: 1040, s: .3, at: s.at('relaxed'), faces: [[0, 'skeptical']] }),
  ]);
  tl.scene("Then, this month, Oracle's CFO", s => [
    prop('tv', { x: 540, y: 420, s: 1.7, at: s.t, o: { live: true, draw: (ctx, t) => { /* lower third */ ctx.fillStyle = '#1d3a6b'; ctx.fillRect(-205, 70, 410, 58); handText(ctx, 'ORACLE CFO', -190, 99, { size: 30, fam: FONTS.cap, color: '#fff', align: 'left' }); } } }),
    person('cfo', { x: 540, y: 620, s: .9, at: s.t + .2, z: 6, poses: [[0, 'presentR']], faces: [[0, 'talk']] }),
    logo('cnbc', { x: 1450, y: 230, w: 260, at: s.at('CNBC') }),
    quote({ name: 'Oracle CFO', sub: 'on CNBC · Nov 2026', avatar: 'oracle', text: "We're fully funded, cash flow positive in the second half of our 28." }, { x: 1430, y: 650, w: 880, at: s.at('timeline') + .2, hl: { at: s.at('"We\'re'), end: s.end('28."') } }),
  ]);
  tl.scene("Oracle's fiscal year 2028", s => [
    custom((ctx, t) => { const p = clamp((t - s.t - .2) / 1.2); stroke(ctx, [[200, 520], [lerp(200, 1720, p), 520]], { w: 12, seed: 5 }); if (p > .98) stroke(ctx, [[1690, 495], [1725, 520], [1690, 545]], { w: 12 }); }, { at: s.t, z: 2 }),
    prop('calendar', { x: 330, y: 330, s: .9, at: s.t, o: { month: 'NOW', day: 'NOV 26' } }),
    prop('calendar', { x: 1550, y: 330, s: .9, at: s.at('May'), o: { month: 'MAY', day: '2028' } }),
    prop('hourglass', { x: 940, y: 330, s: .9, at: s.at('cash') }),
    txt('at least another year', { x: 940, y: 650, size: 68, fam: FONTS.chalk, color: C.red, at: s.at('at least') }),
    custom((ctx, t) => { ctx.translate(1550, 720); ctx.rotate(.06); wrect(ctx, -170, -70, 340, 140, { fill: '#fff59d', w: 4, seed: 9 }); handText(ctx, 'BEST CASE', 0, 4, { size: 60, fam: FONTS.marker }); }, { at: s.at('best-case'), z: 6 }),
    peekBL({ x: 200, at: s.at('OWN'), faces: [[0, 'meh']] }),
  ]);
  // ---- SoftBank
  tl.scene("Then there's SoftBank.", s => [
    logo('softbank', { x: 960, y: 170, w: 560, at: s.t }),
    person('softbank', { x: 420, y: 900, s: 1.15, at: s.t + .1, poses: [[0, 'presentR']], faces: [[0, 'happy']] }),
    prop('pie', { x: 1000, y: 600, s: 1.3, at: s.at('$65'), o: { value: .13, color: '#f2c230' } }),
    num('~13%', { x: 1000, y: 380, size: 90, at: s.at('13%') }),
    num('$65B', { x: 1550, y: 560, size: 130, at: s.at('$65'), color: C.green }),
    logo('openai', { x: 1550, y: 760, w: 300, at: s.at('to OpenAI') }),
  ]);
  tl.scene('And to pay for it', s => [
    person('softbank', { x: 380, y: 900, s: 1.1, at: s.t, poses: [[0, 'holdUp']], faces: [[0, 'worried']] }),
    prop('paper', { x: 1000, y: 800, s: .7, at: s.at('$40'), from: 'drop', o: { header: '$40B LOAN', headerSize: 30, lines: 3 } }),
    prop('paper', { x: 1020, y: 590, s: .7, at: s.at('$10'), from: 'drop', rot: 4, o: { header: '$10B LOAN', headerSize: 30, lines: 3 } }),
    prop('bond', { x: 1000, y: 400, s: .75, at: s.at('$11.1'), from: 'drop', rot: -4, o: { title: 'JUNK', text: '$11.1B' }, shake: s.at('biggest one') }),
    txt('bridge loan (March) — biggest dollar loan in its history', { x: 1480, y: 860, size: 40, fam: FONTS.hand, at: s.at('$40'), out: s.at('$10') }),
    txt('collateral: its OpenAI shares', { x: 1500, y: 640, size: 46, fam: FONTS.chalk, color: C.red, at: s.at('collateral') }),
    txt('biggest junk bond ever', { x: 1500, y: 430, size: 52, fam: FONTS.chalk, color: C.red, at: s.at('biggest one') }),
    clip(SRC.softbank40, { x: 1450, y: 220, w: 780, at: s.at('bridge'), out: s.at('$10') }),
  ]);
  tl.scene("It's like taking out a loan on your house", s => [
    prop('house', { x: 300, y: 560, s: 1.1, at: s.t }),
    arrow(460, 560, 640, 560, { at: s.at('to buy'), color: C.ink, bend: -.2 }),
    prop('paper', { x: 780, y: 560, s: .6, at: s.at('loan'), o: { header: 'LOAN', lines: 3 } }),
    arrow(900, 560, 1080, 560, { at: s.at('cards…'), color: C.ink, bend: -.2 }),
    prop('cards', { x: 1250, y: 560, s: 1.1, at: s.at('cards…') - .2 }),
    person('guy', { x: 1650, y: 920, s: 1, at: s.t, poses: [[0, 'cheer']], faces: [[0, 'money']] }),
    txt('trading cards!', { x: 1250, y: 330, size: 56, fam: FONTS.chalk, at: s.at('cards…') }),
  ]);
  tl.scene('then taking out a second loan', s => [
    prop('cards', { x: 300, y: 540, s: 1, at: s.t }),
    arrow(450, 540, 620, 540, { at: s.t + .2, color: C.ink, bend: -.2 }),
    prop('paper', { x: 760, y: 540, s: .6, at: s.at('second'), o: { header: 'LOAN #2', headerSize: 32, lines: 3 } }),
    txt('collateral: the cards', { x: 760, y: 790, size: 46, fam: FONTS.chalk, color: C.red, at: s.at('collateral') }),
    arrow(890, 540, 1060, 540, { at: s.at('to buy'), color: C.ink, bend: -.2 }),
    prop('cards', { x: 1200, y: 600, s: 1, at: s.at('MORE'), o: { n: 4 } }), prop('cards', { x: 1340, y: 480, s: 1, at: s.at('MORE') + .15, o: { n: 5 } }),
    txt('MORE cards', { x: 1280, y: 260, size: 80, fam: FONTS.marker, color: C.red, at: s.at('MORE') }),
    meR({ x: 1730, at: s.t + .2, faces: [[0, 'laugh']], poses: [[0, 'facepalm']] }),
  ]);
  // ---- CoreWeave
  tl.scene("And then there's CoreWeave", s => [
    person('coreweave', { x: 340, y: 900, s: 1.1, at: s.t, poses: [[0, 'presentR']], faces: [[0, 'happy']] }),
    clip(SRC.coreweave22, { x: 1050, y: 330, w: 1150, at: s.at('signed'), hl: [{ from: 0, at: s.at('$22'), end: s.end('OpenAI.') }] }),
    prop('server', { x: 900, y: 760, s: .8, at: s.at('computing') }), prop('server', { x: 1040, y: 760, s: .8, at: s.at('computing') + .1 }),
    arrow(1150, 760, 1380, 760, { at: s.at('to OpenAI'), color: C.green, bend: -.15 }), logo('openai', { x: 1560, y: 760, w: 280, at: s.at('to OpenAI'), card: true }),
  ]);
  tl.scene('CoreWeave carries around', s => [
    person('coreweave', { x: 380, y: 900, s: 1.1, at: s.t, poses: [[0, 'beg']], faces: [[0, 'sad']] }),
    prop('ballChain', { x: 760, y: 720, s: 1.2, at: s.at('$50'), o: { text: '$50B' } }),
    prop('gauge', { x: 1400, y: 330, s: 1.1, at: s.at('In October'), o: { value: clamp(.92), label: 'bond yields 16%+' } }),
    clip(SRC.coreweaveBonds, { x: 1380, y: 760, w: 800, at: s.at('yielding') }),
  ]);
  tl.scene('the kind of number you usually', s => [
    prop('warning', { x: 600, y: 420, s: 1.6, at: s.t, shake: s.t + .1 }),
    prop('fire', { x: 1000, y: 560, s: 1.2, at: s.at('serious') }),
    meR({ x: 1450, at: s.t, faces: [[0, 'fear']], poses: [[0, 'scared']] }),
    txt('serious trouble', { x: 820, y: 820, size: 80, fam: FONTS.marker, color: C.red, at: s.at('serious') }),
  ], { shake: [] });
  tl.scene('Three companies', s => [
    ...[['oracle', 330], ['softbank', 700], ['coreweave', 1070]].map(([c, x], i) => person(c, { x, y: 920, s: 1, at: s.at(['Oracle,', 'SoftBank', 'CoreWeave…'][i]) - .1, poses: [[0, 'holdUp']], faces: [[0, 'sad']], lean: -4, hold: holdProp('bomb', { s: .5, dy: -125, o: { text: 'DEBT' } }), seed: 50 + i })),
    person('altman', { x: 1500, y: 920, s: 1, at: s.at('barely'), poses: [[0, 'waveR']], faces: [[0, 'happy']], move: [[s.at('barely'), s.at('own.') + .8, 1700]] }),
    txt('carries almost none', { x: 1550, y: 330, size: 60, fam: FONTS.chalk, color: C.green, at: s.at('barely') }),
  ]);
  tl.scene('But before I get to who\'s actually left', s => [
    meC({ at: s.t, faces: [[0, 'talkSmile']], poses: [[0, 'holdR']] }),
    prop('receipt', { x: 1350, y: 430, s: 1, at: s.at('bill…'), o: { title: 'THE BILL', items: [['data centers', '$$$'], ['chips', '$$$'], ['power', '$$']], total: '???' } }),
    custom((ctx, t) => { ctx.translate(560, 420); wcircle(ctx, 0, 0, 120, { fill: '#fff', w: 7 }); wrect(ctx, -46, -60, 32, 120, { fill: '#161616', w: 0, line: null }); wrect(ctx, 14, -60, 32, 120, { fill: '#161616', w: 0, line: null }); }, { at: s.at('pause.'), z: 6 }),
  ]);
}
