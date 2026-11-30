// Part B: who buys the chips, Nvidia becomes a bank (script lines 17-31).
window.PART_B = function (V, H) {
  const { S, M, K, P, T, D, N, Chart, Bars } = V;
  const { C, L, hold, TB } = H;
  const nv = (o) => K(Object.assign({ look: L.nv, name: 'NVIDIA', nameC: '#4a7a00' }, o));

  // L16 --------------------------------------------------------------
  S('There are two kinds', [
    T('1', { x: 420, y: 380, size: 300, c: C.blue }),
    T('2', { x: 1100, y: 380, size: 300, c: C.orange, at: 'kinds' }),
    M({ x: 760, y: 1040, s: 0.9, e: 'talk', pose: 'shrug' }),
  ]);
  S('The first kind', [
    T('TECH GIANTS', { x: 760, y: 120, size: 90, at: 'tech giants' }),
    P('tower', { x: 230, y: 600, s: 0.9, label: 'Microsoft', ls: 34, at: 'Microsoft', c: '#5d6d7e' }),
    P('tower', { x: 560, y: 600, s: 0.9, label: 'Google', ls: 36, at: 'Google', c: '#6b7b8c' }),
    P('tower', { x: 890, y: 600, s: 0.9, label: 'Amazon', ls: 36, at: 'Amazon', c: '#566573' }),
    P('tower', { x: 1220, y: 600, s: 0.9, label: 'Meta', ls: 36, at: 'Meta', c: '#4d5d6e' }),
    M({ x: 1690, y: 1060, s: 0.75, e: 'talk', pose: 'present' }),
  ]);
  S('They pay for chips', [
    ...[[200, 860, 1.0], [370, 880, 1.1], [540, 860, 1.0], [285, 720, 1.0], [455, 720, 1.0], [370, 590, 0.95]].map((b, i) => P('moneybag', { x: b[0], y: b[1], s: b[2], at: 0.1 + i * 0.1 })),
    K({ x: 760, look: { hat: 'crown', hair: 'side', hc: '#5a3e2b', skin: 'a', suit: '#1f3a5f', tie: '#f1c40f' }, pose: 'give', e: 'smug', holdDraw: hold('cash', 0.45, 40, 0), name: 'BIG TECH' }),
    nv({ x: 1180, pose: 'cheer', e: 'happy', at: 0.4 }),
    T('their own cash', { x: 420, y: 330, size: 70, c: C.green, at: 'mountain' }),
    M({ x: 1650, y: 1040, s: 0.75, e: 'smile', pose: 'idle' }),
  ]);
  // L17 --------------------------------------------------------------
  S('The second kind', [
    K({ x: 260, look: Object.assign({}, L.neo1), pose: 'wave', e: 'happy', name: 'CoreWeave', nameC: C.blue, at: 'CoreWeave' }),
    K({ x: 560, look: L.neo2, pose: 'wave', e: 'happy', name: 'Nebius', nameC: C.purple, at: 'Nebius' }),
    P('thought', { x: 410, y: 160, s: 0.9, text: 'NEOCLOUDS', size: 58, at: 'neoclouds' }),
    K({ x: 1000, look: L.openai, pose: 'present', e: 'smile', name: 'OpenAI', nameC: '#0f7a5f', at: 'OpenAI' }),
    T('AI LAB', { x: 1000, y: 180, size: 70, c: '#0f7a5f', at: 'AI labs' }),
    M({ x: 1620, y: 1040, s: 0.8, e: 'talk', pose: 'present' }),
  ]);
  S('These companies burn', [
    P('fire', { x: 760, y: 620, s: 1.2 }),
    P('cash', { x: 760, y: 700, s: 1.0 }),
    K({ x: 320, look: L.neo1, pose: 'panic', e: 'scared', at: 0.2 }),
    K({ x: 1180, look: L.openai, pose: 'panic', e: 'scared', at: 0.3 }),
    T('burning cash', { x: 760, y: 180, size: 90, c: C.orange, at: 'burn' }),
  ]);
  S("They're growing fast", [
    K({ x: 600, look: L.neo1, pose: 'run', e: 'happy', acts: [{ at: 'but they', pose: 'shrug', e: 'worried' }] }),
    P('zig', { x: 1050, y: 380, s: 1.2, at: 0.1 }),
    P('tag', { x: 1150, y: 520, s: 1.5, text: '$100s of\nBILLIONS', size: 40, at: 'hundreds' }),
    T('profits?', { x: 450, y: 230, size: 80, c: C.red, at: 'profits' }),
    M({ x: 1680, y: 1060, s: 0.75, e: 'worried', pose: 'idle' }),
  ]);
  // L18 --------------------------------------------------------------
  S('And this quarter', [
    P('megaphone', { x: 640, y: 450, s: 1.4, at: 'out loud' }),
    T('the quiet part...', { x: 640, y: 180, size: 80, at: 'quiet', stroke: 0, c: '#777' }),
    T('OUT LOUD!', { x: 1060, y: 300, size: 110, c: C.red, at: 'out loud', rot: -0.08 }),
    M({ x: 1550, y: 1040, s: 0.9, e: 'surprised', pose: 'idle' }),
  ]);
  S('In the commentary', [
    D('cfo_p1', { x: 760, w: 1300, view: [{ at: null, top: 0, z: 1.25 }], hl: [{ q: 'CFO Commentary on Third Quarter Fiscal 2027 Results', at: 'commentary', end: 'earnings', c: 'y' }] }),
    K({ x: 1640, look: L.kress, pose: 'wave', e: 'smile', name: 'COLETTE KRESS', at: 'Colette', s: 1.15 }),
    T('Nvidia CFO', { x: 1640, y: 280, size: 54, at: 'finance chief' }),
  ]);
  S('wrote that many', [
    D('cfo_p3', { x: 800, w: 1300, view: [{ at: null, q: 'yet many are growing faster than their balance sheets and long-term credit profiles can support.', z: 1.9 }],
      hl: [{ q: 'yet many are growing faster than their balance sheets and long-term credit profiles can support.', at: 'growing', end: 'support', c: 'y' }] }),
    K({ x: 1700, y: 1060, look: L.kress, pose: 'point', tx: 1200, ty: 560, e: 'talk', s: 1.1, in: 'none' }),
  ]);
  // L19 --------------------------------------------------------------
  S('The translation', [
    TB('Our customers are buying\nmore than they can afford.', 'our customers'),
    M({ x: 1640, y: 1040, s: 0.85, e: 'talkSerious', pose: 'point', tx: 1250, ty: 450 }),
  ]);
  // L20 --------------------------------------------------------------
  S('So Nvidia stepped in', [
    K({ x: 320, look: L.neo1, pose: 'sad', e: 'worried' }),
    K({ x: 560, look: L.openai, pose: 'sad', e: 'worried' }),
    nv({ x: 1900, pose: 'wave', e: 'happy', in: 'none', acts: [{ at: 0.05, x: 1050, md: 1.2 }] }),
    M({ x: 1650, y: 1040, s: 0.75, e: 'smile', pose: 'idle' }),
  ]);
  S('And it started acting', [
    P('chip', { x: 360, y: 420, s: 1.1 }),
    T('chip company', { x: 360, y: 700, size: 60, at: 0.2 }),
    P('arrowP', { pts: [[560, 420], [760, 380], [930, 420]], c: C.ink, at: 'more like' }),
    P('bank', { x: 1180, y: 470, s: 1.4, label: 'NVIDIA BANK', at: 'BANK' }),
    M({ x: 1690, y: 1060, s: 0.75, e: 'amused', pose: 'point', tx: 1200, ty: 450, at: 0 }),
  ]);
  // L21 --------------------------------------------------------------
  S('It started with the bill', [
    P('receipt', { x: 620, y: 470, s: 1.3, title: 'BILL', rows: 4, vals: ['$$$', '$$$', '$$$', '$$$'], total: 'PAY LATER', at: 0.1 }),
    nv({ x: 1100, pose: 'present', e: 'smile' }),
    M({ x: 1650, y: 1040, s: 0.75, e: 'talk', pose: 'idle' }),
  ]);
  S('Nvidia now lets', [
    K({ x: 360, look: { hat: 'tophat', hair: 'side', skin: 'b', suit: '#2c3e50', tie: '#f1c40f', mus: true }, pose: 'present', e: 'smug', name: 'BIG CUSTOMER' }),
    P('calendar', { x: 800, y: 380, s: 1.1, month: 'LATER', day: '90', at: '90 days' }),
    T('days', { x: 800, y: 560, size: 60, at: '90 days' }),
    P('calendar', { x: 1150, y: 380, s: 1.1, month: 'LATER', day: '1 yr', at: 'full YEAR' }),
    P('datacenter', { x: 1000, y: 800, s: 0.6, at: 'data center builds' }),
    M({ x: 1690, y: 1060, s: 0.75, e: 'surprised', pose: 'idle', at: 0 }),
  ]);
  S('In January, customers owed', [
    Bars({ x: 700, y: 560, w: 800, h: 480, max: 90, title: 'Money customers owe Nvidia', bars: [{ label: 'January', v: 38.5, txt: '$38.5B', c: C.orange }] }),
    M({ x: 1550, y: 1040, s: 0.85, e: 'talk', pose: 'point', tx: 600, ty: 600 }),
  ]);
  S('By the end of October', [
    D('cfo_p4', { x: 800, w: 1300, view: [{ at: null, q: 'Accounts receivable was $81.0 billion with 64 days sales outstanding (DSO), up from 60 days', z: 1.8 }],
      hl: [{ q: 'Accounts receivable was $81.0 billion', at: 'they owed', end: 'billion', c: 'o' }] }),
    M({ x: 1720, y: 1130, s: 0.85, rot: -0.1, e: 'shocked', pose: 'point', tx: 1100, ty: 560, at: 0 }),
  ]);
  S("That's more than DOUBLE", [
    Bars({ x: 700, y: 560, w: 800, h: 480, max: 90, title: 'Money customers owe Nvidia', bars: [{ label: 'January', v: 38.5, txt: '$38.5B', c: C.orange }, { label: 'October', v: 81, txt: '$81B', c: C.red }] }),
    T('x2', { x: 1250, y: 300, size: 180, c: C.red, at: 'DOUBLE', rot: 0.08 }),
    T('in 9 months', { x: 1250, y: 470, size: 70, at: 'nine months' }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'shocked', pose: 'panic', at: 'DOUBLE' }),
  ]);
  // L22 --------------------------------------------------------------
  S("And here's what's strange", [
    M({ x: 960, y: 1040, s: 1.05, e: 'confused', pose: 'hold', holdDraw: hold('magnifier', 0.55, 40, -40) }),
  ]);
  S('Last quarter', [
    Bars({ x: 720, y: 560, w: 900, h: 460, max: 32, title: 'Growth last quarter', bars: [{ label: 'Revenue', v: 20, txt: '+20%', c: C.blue, at: 'revenue grew' }, { label: 'Money owed', v: 29, txt: '+29%', c: C.red, at: 'owe it grew' }] }),
    M({ x: 1620, y: 1040, s: 0.85, e: 'confused', pose: 'point', tx: 1000, ty: 500, at: 'owe it grew' }),
  ]);
  S('Nvidia is booking sales', [
    P('scale', { x: 720, y: 520, s: 1.3, l: 'SALES', r: 'CASH', tilt: 0.28 }),
    T('booked', { x: 460, y: 220, size: 60, at: 'booking', c: C.blue }),
    T('collected', { x: 1000, y: 220, size: 60, at: 'collecting', c: C.green }),
    M({ x: 1600, y: 1040, s: 0.85, e: 'worried', pose: 'idle' }),
  ]);
  S('Two quarters ago', [
    P('clock', { x: 460, y: 440, s: 1.3, spin: 3 }),
    T('45 days', { x: 900, y: 320, size: 100, c: C.green, at: '45 days' }),
    T('to get paid', { x: 900, y: 440, size: 60, at: 'paid' }),
    T('64 days', { x: 1250, y: 620, size: 120, c: C.red, at: 'Now it takes', rot: 0.06 }),
    P('arrowP', { pts: [[960, 500], [1080, 560], [1150, 600]], c: C.red, at: 'Now it takes' }),
    M({ x: 1700, y: 1060, s: 0.75, e: 'worried', pose: 'idle' }),
  ]);
  S('And just two customers', [
    P('pie', { x: 520, y: 450, s: 1.5, f: 0.36, c: C.red }),
    T('> 1/3 of what Nvidia is owed', { x: 520, y: 140, size: 64, at: 'third' }),
    K({ x: 1000, look: { hair: 'bald', skin: 'c', suit: '#34495e', tie: '#e67e22', wide: 1.8 }, pose: 'hold', e: 'smug', holdDraw: hold('iou', 0.4, 20, 0), at: 'two customers' }),
    K({ x: 1300, look: { hair: 'slick', hc: '#5a3e2b', skin: 'a', suit: '#5b2c6f', tie: '#f1c40f', wide: 1.8 }, pose: 'hold', e: 'smug', holdDraw: hold('iou', 0.4, 20, 0), at: 'two customers' }),
    M({ x: 1720, y: 1070, s: 0.7, e: 'unimpressed', pose: 'cross' }),
  ]);
  // L23 --------------------------------------------------------------
  S("It's like a restaurant", [
    K({ x: 980, y: 1010, look: { hat: 'chef', mus: true, skin: 'a', shirt: '#fff' }, pose: 'present', e: 'happy', name: 'OWNER' }),
    P('counter', { x: 760, y: 880, s: 1.0 }),
    K({ x: 400, y: 980, look: { hat: 'beanie', hatC: '#2980b9', skin: 'b', shirt: '#e74c3c', wide: 1.6 }, pose: 'hold', e: 'happy', at: 'regulars' }),
    K({ x: 600, y: 980, look: { hair: 'bald', mus: true, skin: 'd', shirt: '#27ae60', wide: 1.7 }, pose: 'holdL', e: 'happy', at: 'regulars' }),
    P('plate', { x: 470, y: 810, s: 0.8, at: 'regulars' }),
    P('receipt', { x: 1350, y: 400, s: 0.9, title: 'TAB', rows: 3, at: 'tab' }),
    M({ x: 1720, y: 1060, s: 0.7, e: 'amused', pose: 'idle' }),
  ]);
  S('the tab gets bigger', [
    P('receipt', { x: 760, y: 420, s: 0.9, title: 'TAB', rows: 9, vals: ['$', '$$', '$$', '$$$', '$$$', '$$$$', '$$$$', '$$$$$', '$$$$$'], total: 'TOTAL: $$$$$$', grow: 0.12 }),
    P('calendar', { x: 1250, y: 380, s: 0.9, month: 'MONTH', day: '+1', at: 'every' }),
    M({ x: 1620, y: 1040, s: 0.85, e: 'amused', pose: 'point', tx: 900, ty: 500 }),
  ]);
  S('and the owner keeps', [
    K({ x: 620, look: { hat: 'chef', mus: true, skin: 'a', shirt: '#fff' }, pose: 'cheer', e: 'happy', in: 'none' }),
    P('bubble', { x: 760, y: 220, s: 1.1, w: 520, text: 'Business has never\nbeen better!', size: 48, at: 'business' }),
    P('receipt', { x: 1180, y: 520, s: 1.3, title: 'TAB', rows: 8, total: 'UNPAID', at: 0.2 }),
    M({ x: 1700, y: 1060, s: 0.75, e: 'unimpressed', pose: 'cross' }),
  ]);
  // L24 --------------------------------------------------------------
  S('Then come the guarantees', [
    P('shield', { x: 640, y: 450, s: 1.6, text: '✓' }),
    T('GUARANTEES', { x: 640, y: 150, size: 110, c: C.blue, at: 'guarantees' }),
    M({ x: 1450, y: 1040, s: 0.95, e: 'talkSerious', pose: 'present' }),
  ]);
  S('A guarantee is basically', [
    P('loan', { x: 760, y: 400, s: 1.3 }),
    K({ x: 330, look: L.neo2, pose: 'idle', e: 'smile', name: 'BORROWER' }),
    K({ x: 1180, look: { hair: 'gray', hc: '#aaa', skin: 'a', glasses: true, shirt: '#2c3e50' }, pose: 'give', e: 'neutral', name: 'CO-SIGNER', at: 'co-signing', holdDraw: hold('loan', 0.3, 10, -30, { title: '' }) }),
    M({ x: 1700, y: 1060, s: 0.7, e: 'talk', pose: 'idle' }),
  ]);
  S("You don't pay anything today", [
    K({ x: 300, look: L.neo2, pose: 'idle', e: 'smile', in: 'none', name: 'BORROWER', acts: [{ at: 'stop paying', pose: 'run', e: 'scared', x: -300, md: 1.6 }] }),
    K({ x: 1050, look: { hair: 'gray', hc: '#aaa', skin: 'a', glasses: true, shirt: '#2c3e50' }, pose: 'hips', e: 'smile', in: 'none', name: 'CO-SIGNER', acts: [{ at: 'comes to', e: 'shocked', pose: 'panic' }] }),
    T('$0 today', { x: 1050, y: 160, size: 80, c: C.green, at: 0.3 }),
    P('receipt', { x: 600, y: 300, s: 0.8, title: 'BILL', rows: 3, at: 'the bill', vx: 260, vy: 40 }),
    T('YOU!', { x: 1450, y: 300, size: 150, c: C.red, at: 'YOU', rot: 0.1 }),
    M({ x: 1680, y: 1060, s: 0.75, e: 'talkSerious', pose: 'point', tx: 2000, ty: 900, at: 'YOU' }),
  ]);
  S('Nvidia has promised to cover', [
    D('cfo_p4', { x: 800, w: 1300, view: [{ at: null, q: 'The following table summarizes the maximum gross exposure related to our guarantees:', z: 1.5, dy: 130 }],
      marks: [{ q: '118.0', at: '118', kind: 'ring' }], hl: [{ q: 'SB Energy Corp. credit support guarantees', at: 'promised', dur: 0.6, c: 'y' }, { q: 'Land, power, and shell guarantees for neoclouds', at: 'promised', dur: 0.6, c: 'y' }, { q: 'Power and systems credit support guarantees', at: 'promised', dur: 0.6, c: 'y' }] }),
    T('$118 BILLION', { x: 1460, y: 230, size: 100, c: C.red, at: '118', rot: 0.05 }),
    M({ x: 1720, y: 1130, s: 0.85, rot: -0.1, e: 'shocked', pose: 'idle', at: '118' }),
  ]);
  S('The biggest one', [
    D('cfo_p4', { x: 800, w: 1300, view: [{ at: null, q: 'Pike Technology Campus in Ohio, which will exclusively host NVIDIA infrastructure under 20-year', z: 1.6, dy: 60 }],
      hl: [{ q: 'up to a maximum of $105 billion', at: '105', end: 'billion', c: 'o' }, { q: 'Pike Technology Campus in Ohio', at: 'Ohio', dur: 0.6, c: 'y' }, { q: 'leases to OpenAI', at: 'OpenAI', dur: 0.6, c: 'g' }] }),
    M({ x: 1720, y: 1130, s: 0.85, rot: -0.1, e: 'talk', pose: 'point', tx: 1100, ty: 560 }),
  ]);
  S('If OpenAI defaults', [
    P('datacenter', { x: 760, y: 420, s: 1.2, label: 'OHIO CAMPUS' }),
    K({ x: 330, look: L.openai, pose: 'shrug', e: 'scared', name: 'OpenAI', nameC: '#0f7a5f' }),
    nv({ x: 1180, pose: 'give', e: 'worried', holdDraw: hold('moneybag', 0.5, 30, 0), at: 'Nvidia covers' }),
    T('covers the shortfall', { x: 1150, y: 180, size: 64, c: C.red, at: 'shortfall' }),
    M({ x: 1720, y: 1070, s: 0.7, e: 'worried', pose: 'idle' }),
  ]);
  S('And that guarantee only goes away', [
    P('shield', { x: 460, y: 430, s: 1.2, text: '' }),
    P('lock', { x: 460, y: 470, s: 0.9, at: 0.3 }),
    K({ x: 960, look: L.openai, pose: 'hold', e: 'worried', holdDraw: hold('paper', 0.42, 30, -20, { title: 'CREDIT', lines: 3, stamp: '???', ss: 40 }), name: 'OpenAI', nameC: '#0f7a5f' }),
    T('"satisfactory\ncredit rating"', { x: 1290, y: 300, size: 72, c: C.blue, at: 'satisfactory' }),
    M({ x: 1720, y: 1070, s: 0.7, e: 'thinking', pose: 'think' }),
  ]);
  // L25 --------------------------------------------------------------
  S('The translation', [
    TB("OpenAI doesn't have the\ncredit lenders want...", "OpenAI doesn't"),
    P('card', { x: 1580, y: 280, s: 0.9, text: 'NVIDIA CREDIT', size: 34, c: '#2d5a00', at: 'So Nvidia' }),
    T('...so Nvidia lends\nthem its own.', { x: 1560, y: 560, size: 56, c: C.green, at: 'So Nvidia' }),
    M({ x: 1650, y: 1100, s: 0.7, e: 'talkSerious', pose: 'idle' }),
  ]);
  // L26 --------------------------------------------------------------
  S('Then there are the stakes', [
    P('paper', { x: 640, y: 450, s: 1.4, title: 'SHARES', tc: C.blue, lines: 4, sign: true }),
    T('STAKES', { x: 640, y: 120, size: 100, at: 'stakes' }),
    M({ x: 1450, y: 1040, s: 0.95, e: 'talk', pose: 'present' }),
  ]);
  S('In January, Nvidia put', [
    nv({ x: 380, pose: 'give', e: 'happy', holdDraw: hold('moneybag', 0.55, 30, 0, { text: '$2B' }) }),
    K({ x: 900, look: L.neo1, pose: 'cheer', e: 'happy', name: 'CoreWeave', nameC: C.blue, at: 'CoreWeave' }),
    P('tag', { x: 1300, y: 360, s: 1.2, text: '$87.20\n/share', size: 40, at: '87.20' }),
    M({ x: 1700, y: 1060, s: 0.7, e: 'talk', pose: 'idle' }),
  ]);
  S('On November 5th, CoreWeave', [
    Chart({ x: 760, y: 520, w: 1100, h: 500, title: 'CoreWeave share price', min: 20, max: 100, ats: [null, '41.50'],
      pts: [['January', 87.2, 'Nvidia paid $87.20', 0, -55, C.ink], ['Nov 5', 41.5, '$41.50', 0, -55]], c: C.red }),
    T('less than HALF', { x: 1100, y: 330, size: 80, c: C.red, at: 'HALF' }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'fear', pose: 'idle' }),
  ]);
  S('And this month', [
    D('ls_anthropic', { x: 800, w: 1300, view: [{ at: null, q: 'Nvidia and the Anthropic IPO: The $26 Billion Placement', z: 1.15, dy: 200 }, { at: 'agreed', q: 'Nvidia has agreed to buy about $10.0 billion of Anthropic stock alongside the IPO.', z: 1.7 }],
      hl: [{ q: 'Nvidia has agreed to buy about $10.0 billion of Anthropic stock alongside the IPO.', at: 'agreed', end: 'IPO', c: 'y' }] }),
    M({ x: 1720, y: 1130, s: 0.85, rot: -0.1, e: 'talk', pose: 'point', tx: 1100, ty: 560 }),
  ]);
  S('at roughly $83', [
    P('tag', { x: 600, y: 420, s: 1.6, text: '$83', size: 70 }),
    T('IPO deal price', { x: 600, y: 680, size: 60 }),
    P('zig', { x: 1050, y: 450, s: 1.0, dir: 'down', at: 'Within' }),
    T('below $83', { x: 1100, y: 200, size: 90, c: C.red, at: 'below' }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'worried', pose: 'idle' }),
  ]);
  S('And by mid-November', [
    K({ x: 360, look: L.neo1, pose: 'sad', e: 'sad', name: 'CoreWeave', nameC: C.blue }),
    P('pie', { x: 360, y: 220, s: 0.8, f: 0.55, at: 0.2 }),
    K({ x: 900, look: L.neo2, pose: 'sad', e: 'sad', name: 'Nebius', nameC: C.purple, at: 'Nebius' }),
    P('pie', { x: 900, y: 220, s: 0.8, f: 0.55, at: 'Nebius' }),
    T('-50%+ in 3 months', { x: 630, y: 70, size: 64, c: C.red, at: 'half their value' }),
    M({ x: 1600, y: 1040, s: 0.85, e: 'sad', pose: 'idle' }),
  ]);
  S("These aren't just", [
    T('INVESTMENTS', { x: 640, y: 300, size: 110 }),
    P('cross', { x: 640, y: 300, s: 1.4, w: 16, at: 'CUSTOMERS' }),
    T('CUSTOMERS', { x: 640, y: 560, size: 150, c: C.red, at: 'CUSTOMERS', rot: -0.05 }),
    M({ x: 1450, y: 1040, s: 0.95, e: 'determined', pose: 'point', tx: 900, ty: 560 }),
  ]);
  S('When their stock falls', [
    P('zig', { x: 260, y: 420, s: 0.8, dir: 'down' }),
    T('stock falls', { x: 260, y: 650, size: 54 }),
    P('arrowP', { pts: [[420, 420], [560, 420]], c: C.ink, at: 'harder for them to raise' }),
    P('moneybag', { x: 740, y: 430, s: 0.8, at: 'harder for them to raise' }),
    P('cross', { x: 740, y: 430, s: 0.6, at: 'raise money' }),
    T('harder to raise money', { x: 740, y: 650, size: 50, at: 'raise money' }),
    P('arrowP', { pts: [[920, 420], [1060, 420]], c: C.ink, at: 'and harder' }),
    P('chip', { x: 1230, y: 430, s: 0.7, at: 'and harder' }),
    P('cross', { x: 1230, y: 430, s: 0.6, at: 'keep buying' }),
    T('fewer chips bought', { x: 1230, y: 650, size: 50, at: 'keep buying' }),
    M({ x: 1720, y: 1070, s: 0.7, e: 'worried', pose: 'idle' }),
  ]);
  // L27 --------------------------------------------------------------
  S('Bank of America tried', [
    D('tk_bofa', { x: 800, w: 1300, view: [{ at: null, q: 'BofA Says Market Overestimates Risks of Nvidia\'s AI Ecosystem Investment, Sets $350 Target', z: 1.4, dy: 120 },
      { at: 'about 70', q: 'including about $70 billion in equity investments and around $230 billion in credit arrangements', z: 1.6 }],
      hl: [{ q: 'total ecosystem capital commitments of roughly $300 billion', at: '300', end: 'ecosystem', c: 'y' },
        { q: 'about $70 billion in equity investments', at: 'about 70', end: 'investments', c: 'g' },
        { q: 'around $230 billion in credit arrangements such as equipment residual value guarantees, lease support, or power payment backstops', at: '230', end: 'backstops', c: 'o' }] }),
    M({ x: 1720, y: 1130, s: 0.85, rot: -0.1, e: 'talk', pose: 'point', tx: 1100, ty: 560 }),
  ]);
  S("And JPMorgan's", [
    K({ x: 330, look: { hair: 'gray', hc: '#bdbdbd', skin: 'a', glasses: true, suit: '#3d3d3d', tie: '#b03a2e' }, pose: 'present', e: 'talk', name: 'M. CEMBALEST', at: 0 }),
    Bars({ x: 950, y: 560, w: 700, h: 460, max: 560, title: 'Promised to pay or guarantee', bars: [{ label: 'last quarter', v: 280, txt: '', c: C.lgray, at: 0.3 }, { label: 'this quarter', v: 530, txt: '~$530B', c: C.red, at: 'DOUBLED' }] }),
    T('nearly x2', { x: 1440, y: 360, size: 80, c: C.red, at: 'DOUBLED', rot: 0.06 }),
    M({ x: 1720, y: 1070, s: 0.7, e: 'shocked', pose: 'idle', at: '530' }),
  ]);
  // L28 --------------------------------------------------------------
  S("And it doesn't stop there", [
    P('datacenter', { x: 680, y: 480, s: 1.3, label: '' }),
    P('sign', { x: 1100, y: 640, s: 0.9, text: 'FOR RENT', at: 'RENT' }),
    T('Nvidia RENTS too', { x: 680, y: 140, size: 84, c: C.orange, at: 'RENT' }),
    M({ x: 1600, y: 1040, s: 0.85, e: 'surprised', pose: 'idle' }),
  ]);
  S('Its cloud and data center', [
    D('cfo_p3', { x: 800, w: 1300, view: [{ at: null, q: 'Our cloud service agreements and data center lease commitments together of $102 billion, an', z: 1.75, dy: 40 }],
      hl: [{ q: 'Our cloud service agreements and data center lease commitments together of $102 billion,', at: 'cloud', end: '102 billion', c: 'y' }, { q: 'an increase from last quarter’s $74 billion,', at: 'up from', end: 'earlier', c: 'o' }] }),
    M({ x: 1720, y: 1130, s: 0.85, rot: -0.1, e: 'talk', pose: 'point', tx: 1100, ty: 560 }),
  ]);
  S('Some of those leases', [
    D('cfo_p3', { x: 800, w: 1300, view: [{ at: null, q: 'Our upcoming data center leases have terms up to twenty years and have not commenced.', z: 1.8 }],
      hl: [{ q: 'data center leases have terms up to twenty years', at: 'twenty', end: 'years', c: 'y' }] }),
    P('hourglass', { x: 1640, y: 330, s: 0.9 }),
    T('20 YEARS', { x: 1640, y: 560, size: 70, c: C.red, at: 'twenty' }),
  ]);
  S('So in some cases', [
    nv({ x: 760, y: 1040, s: 0.72, pose: 'shrug', e: 'confused' }),
    V.Draw((ctx, lt, el, t) => {
      const cx = 760, cy = 600;
      const items = [[cx - 430, cy - 40, '1. sells the chips', 'chip', el._a], [cx + 430, cy - 40, '2. helps finance them', 'moneybag', el._b], [cx, cy - 330, '3. rents the compute back', 'datacenter', el._c]];
      items.forEach(([x, y, lab, prop, at]) => {
        if (t < at) return; const s2 = V.ease.back(V.clamp((t - at) / 0.3));
        ctx.save(); ctx.translate(x, y); ctx.scale(s2, s2); ctx.save(); ctx.scale(prop === 'datacenter' ? 0.45 : 0.6, prop === 'datacenter' ? 0.45 : 0.6); V.PROPS[prop](ctx, { seed: 3, t }, t - at, t); ctx.restore();
        V.txt(ctx, lab, 0, 125, { size: 46, font: V.F.bold, weight: 700, stroke: '#fff', sw: 8 }); ctx.restore();
      });
      if (t > el._b) V.arrow(ctx, [[cx - 260, cy - 100], [cx, cy - 20], [cx + 260, cy - 100]], { c: C.green, w: 8, p: V.clamp((t - el._b) / 0.4), smooth: 2, step: 0, j: 0 });
      if (t > el._c) { V.arrow(ctx, [[cx + 330, cy - 160], [cx + 250, cy - 300], [cx + 180, cy - 330]], { c: C.red, w: 8, p: V.clamp((t - el._c) / 0.4), smooth: 2, step: 0, j: 0 }); V.arrow(ctx, [[cx - 180, cy - 330], [cx - 250, cy - 300], [cx - 330, cy - 160]], { c: C.red, w: 8, p: V.clamp((t - el._c - 0.3) / 0.4), smooth: 2, step: 0, j: 0 }); }
    }, { at: 0 }),
    M({ x: 1720, y: 1070, s: 0.7, e: 'confused', pose: 'scratch' }),
  ]);
  {
    const sh = V.shots[V.shots.length - 1]; const el = sh.rawEls[1]; const orig = el.build;
    el.build = function (R, shot) { const e = orig.call(this, R, shot); e._a = R.t('sells the chips'); e._b = R.t('helps finance'); e._c = R.t('pays to rent'); return e; };
  }
  // L29 --------------------------------------------------------------
  S("It's like lending your friend", [
    P('car', { x: 1120, y: 820, s: 1.1, c: '#7f8c8d' }),
    P('sign', { x: 1120, y: 470, s: 0.7, text: 'YOUR OLD CAR', size: 40, w: 380 }),
    K({ x: 700, look: { hair: 'mohawk', hc: '#e67e22', skin: 'c', shirt: '#16a085' }, pose: 'holdUp', e: 'happy', name: 'FRIEND', holdDraw: hold('cash', 0.35, 10, -10) }),
    M({ x: 300, y: 1040, s: 0.85, e: 'smile', pose: 'give' }),
  ]);
  S('and then paying him', [
    P('car', { x: 760, y: 800, s: 1.2, c: '#7f8c8d' }),
    K({ x: 800, y: 985, s: 0.9, look: { hair: 'mohawk', hc: '#e67e22', skin: 'c', shirt: '#16a085' }, pose: 'wave', e: 'smug', z: -1 }),
    P('bill', { x: 380, y: 520, s: 1.0, at: 0.3, vx: 300, vy: 30 }),
    T('...to drive you to work', { x: 760, y: 180, size: 76, at: 'drive' }),
    M({ x: 1550, y: 1040, s: 0.85, e: 'amused', pose: 'facepalm' }),
  ]);
  // L30 --------------------------------------------------------------
  S('Half a trillion dollars', [
    ...[0, 1, 2, 3, 4, 5].map(i => P('contract', { x: 300 + (i % 3) * 230, y: 520 + Math.floor(i / 3) * 230, s: 0.75, rot: (i % 2 ? 0.1 : -0.08), at: 0.1 + i * 0.12 })),
    T('$0.5 TRILLION', { x: 560, y: 160, size: 120, c: C.red }),
    T('...in promises', { x: 560, y: 300, size: 70, at: 'promises' }),
    nv({ x: 1180, pose: 'holdUp', e: 'smile', holdDraw: hold('chip', 0.4, 20, -20), at: 'company' }),
    M({ x: 1660, y: 1040, s: 0.8, e: 'surprised', pose: 'idle' }),
  ]);
};
