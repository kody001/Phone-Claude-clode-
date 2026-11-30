// Part C: the profit question, Wall Street partners, Jensen pulls back (script lines 32-51).
window.PART_C = function (V, H) {
  const { S, M, K, P, T, D, N, Chart, Bars } = V;
  const { C, L, hold, TB } = H;
  const nv = (o) => K(Object.assign({ look: L.nv, name: 'NVIDIA', nameC: '#4a7a00' }, o));
  const bankers = [
    { name: 'Apollo', look: { hat: 'tophat', hair: 'bald', mus: true, suit: '#1c1c1c', tie: '#b3262b', skin: 'a' } },
    { name: 'BlackRock', look: { hair: 'slick', hc: '#2b2b2b', glasses: true, suit: '#222', tie: '#555', skin: 'b' } },
    { name: 'Blackstone', look: { hat: 'tophat', hatC: '#2e86c1', hair: 'side', skin: 'c', suit: '#2c3e50', tie: '#2e86c1' } },
    { name: 'Brookfield', look: { hair: 'bob', hc: '#e3cf98', skin: 'a', suit: '#4a235a', tie: '#af7ac5' } },
    { name: 'Goldman Sachs', look: { hair: 'gray', hc: '#bbb', glasses: true, suit: '#1b2631', tie: '#f4d03f', skin: 'a', mus: true } },
    { name: 'KKR', look: { hair: 'bun', hc: '#1c1c1c', skin: 'd', suit: '#17202a', tie: '#c0392b' } },
  ];

  // L31 --------------------------------------------------------------
  S('But I know what', [
    ...[0, 1, 2].map(i => K({ x: 300 + i * 340, look: [{ hair: 'curly', skin: 'b', shirt: '#e67e22' }, { hair: 'long', hc: '#4e342e', skin: 'a', shirt: '#2980b9' }, { hat: 'cap', hatC: '#c0392b', skin: 'd', shirt: '#27ae60' }][i], pose: 'think', e: 'confused', at: i * 0.15 })),
    M({ x: 1550, y: 1040, s: 0.95, e: 'talk', pose: 'present' }),
  ]);
  // L32 --------------------------------------------------------------
  S('Nvidia made $65 billion', [
    D('cfo_p1', { x: 780, w: 1300, view: [{ at: null, q: 'Net income $65.3 $59.7 $31.9', z: 2.1 }], marks: [{ q: '$65.3', at: '65', kind: 'ring' }], hl: [{ q: 'Net income', at: '65', dur: 0.5, c: 'g' }] }),
    T('$65B profit\nin 3 months', { x: 1600, y: 300, size: 70, c: C.green, at: 'profit' }),
    M({ x: 1700, y: 1120, s: 0.8, e: 'happy', pose: 'idle' }),
  ]);
  S('How can a company', [
    ...[[250, 880], [420, 880], [335, 750]].map((b, i) => P('moneybag', { x: b[0], y: b[1], s: 0.9, at: i * 0.1 })),
    K({ x: 760, look: { hair: 'side', hc: '#7b4a2a', skin: 'a', glasses: true, shirt: '#34495e' }, pose: 'shrug', e: 'confused' }),
    P('bubble', { x: 1080, y: 260, s: 1.1, w: 480, text: 'THAT profitable...\nand in trouble??', size: 50, at: 'THAT' }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'thinking', pose: 'think' }),
  ]);
  // L33 --------------------------------------------------------------
  S("And that's fair", [
    K({ x: 360, look: { hat: 'beanie', hatC: '#8e44ad', skin: 'b', shirt: '#95a5a6' }, pose: 'shrug', e: 'sad', name: 'STARTUP', at: 'startup' }),
    P('cross', { x: 360, y: 600, s: 1.1, at: "isn't" }),
    P('trophy', { x: 900, y: 520, s: 1.3, at: 'profitable' }),
    T('most profitable\non the planet', { x: 900, y: 220, size: 64, at: 'planet' }),
    M({ x: 1550, y: 1040, s: 0.9, e: 'smile', pose: 'hips' }),
  ]);
  S('Bank of America, the same', [
    D('tk_bofa', { x: 800, w: 1300, view: [{ at: null, q: 'BofA views Nvidia as undervalued.', z: 1.9 }], hl: [{ q: 'BofA views Nvidia as undervalued.', at: 'undervalued', end: 'undervalued', c: 'g' }] }),
    M({ x: 1720, y: 1130, s: 0.85, rot: -0.1, e: 'talk', pose: 'point', tx: 1100, ty: 560 }),
  ]);
  S('And Nvidia says', [
    D('cfo_p4', { x: 800, w: 1300, view: [{ at: null, q: 'To date, we have not made any payments related to our guarantees.', z: 2.0 }], hl: [{ q: 'To date, we have not made any payments related to our guarantees.', at: 'says', end: 'guarantees', c: 'g' }] }),
    M({ x: 1720, y: 1130, s: 0.85, rot: -0.1, e: 'neutral', pose: 'point', tx: 1100, ty: 560 }),
  ]);
  // L34 --------------------------------------------------------------
  S('But Nvidia has about', [
    D('cfo_p4', { x: 800, w: 1300, view: [{ at: null, q: 'Cash, cash equivalents, and marketable debt securities were $53.5 billion,', z: 1.9 }], hl: [{ q: 'Cash, cash equivalents, and marketable debt securities were $53.5 billion', at: '53.5', end: 'securities', c: 'y' }] }),
    M({ x: 1720, y: 1130, s: 0.85, rot: -0.1, e: 'talk', pose: 'point', tx: 1100, ty: 560 }),
  ]);
  S('Its guarantees alone', [
    Bars({ x: 720, y: 560, w: 900, h: 480, max: 125, bars: [{ label: 'Cash', v: 53.5, txt: '$53.5B', c: C.green }, { label: 'Guarantees', v: 118, txt: '$118B', c: C.red, at: 'guarantees alone' }] }),
    T('2x+', { x: 1300, y: 230, size: 160, c: C.red, at: 'TWICE', rot: 0.08 }),
    M({ x: 1650, y: 1040, s: 0.85, e: 'worried', pose: 'idle' }),
  ]);
  S('And look at where', [
    P('moneybag', { x: 700, y: 520, s: 1.6 }),
    M({ x: 1200, y: 1040, s: 1.0, e: 'thinking', pose: 'hold', holdDraw: hold('magnifier', 0.6, 30, -40) }),
  ]);
  S('Over the first nine months', [
    Bars({ x: 700, y: 580, w: 900, h: 500, max: 200, bars: [{ label: 'Net income', v: 183, txt: '$183B', c: C.green, at: '183' }, { label: 'Cash that came in', v: 123, txt: '$123B', c: C.blue, at: '123' }] }),
    P('brace', { x: 1180, y: 330, s: 1.0, h: 180, text: '$60B GAP', at: 'gap' }),
    M({ x: 1700, y: 1060, s: 0.75, e: 'confused', pose: 'idle' }),
  ]);
  S('and most of it is', [
    P('iou', { x: 330, y: 460, s: 1.1, at: 'customers still owe' }),
    T('money still owed', { x: 330, y: 700, size: 56, at: 'customers still owe' }),
    P('box', { x: 760, y: 470, s: 1.3, text: 'CHIPS', at: 'inventory' }),
    P('box', { x: 860, y: 380, s: 0.9, text: 'PARTS', at: 'inventory' }),
    T('inventory', { x: 790, y: 700, size: 56, at: 'inventory' }),
    P('paper', { x: 1200, y: 460, s: 1.0, title: 'SHARES', tc: C.blue, lines: 3, at: 'paper gains' }),
    T('paper gains', { x: 1200, y: 700, size: 56, at: 'paper gains' }),
    T('(ALSO customers!)', { x: 1200, y: 790, size: 50, c: C.red, at: 'ALSO' }),
    M({ x: 1700, y: 1060, s: 0.7, e: 'worried', pose: 'idle' }),
  ]);
  // L35 --------------------------------------------------------------
  S('Profit on paper', [
    P('paper', { x: 700, y: 450, s: 1.6, title: 'PROFIT', tc: C.green, lines: 5 }),
    P('stamp', { x: 700, y: 500, s: 1.1, text: 'UNPAID', at: "can't pay" }),
    M({ x: 1450, y: 1040, s: 0.95, e: 'low', pose: 'idle' }),
  ]);
  // L36 --------------------------------------------------------------
  S('And Nvidia knew', [
    nv({ x: 700, pose: 'scratch', e: 'worried' }),
    P('warn', { x: 1100, y: 330, s: 0.9, at: 'problem' }),
    M({ x: 1600, y: 1040, s: 0.85, e: 'neutral', pose: 'idle' }),
  ]);
  S('So in August', [
    nv({ x: 420, pose: 'give', e: 'worried', holdDraw: hold('bomb', 0.45, 40, -10) }),
    K({ x: 1000, look: bankers[0].look, pose: 'idle', e: 'neutral', name: 'SOMEONE ELSE', at: 'someone else' }),
    T('hand off the RISK', { x: 700, y: 170, size: 80, c: C.red, at: 'risk' }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'smug', pose: 'idle' }),
  ]);
  // L37 --------------------------------------------------------------
  S('That month', [
    D('nv_wallst', { x: 800, w: 1300, view: [{ at: null, q: 'NVIDIA Partners With Apollo, BlackRock, Blackstone, Brookfield, Goldman Sachs and KKR to Establish AI Compute Infrastructure Financing Platforms', z: 1.25 }],
      hl: [{ q: 'NVIDIA Partners With Apollo, BlackRock, Blackstone, Brookfield, Goldman Sachs and KKR', at: 'teaming up', end: 'Wall Street', c: 'y' }] }),
    M({ x: 1720, y: 1130, s: 0.85, rot: -0.1, e: 'talk', pose: 'point', tx: 1100, ty: 560 }),
  ]);
  S('Apollo', [
    ...bankers.map((b, i) => K({ x: 180 + i * 255, y: 1000 - (i % 2) * 60, s: 1.0, nameSize: 34, look: b.look, pose: i % 2 ? 'hips' : 'cross', e: 'smug', name: b.name, at: i === 0 ? 0 : b.name.split(' ')[0] })),
    T('WALL STREET', { x: 820, y: 110, size: 90 }),
  ]);
  S('The goal was', [
    D('fortune_500b', { x: 800, w: 1300, view: [{ at: null, q: 'Nvidia taps Wall Street for $500 billion funding commitment', z: 1.6, dy: 150 }],
      hl: [{ q: 'Nvidia taps Wall Street for $500 billion funding commitment', at: '500 billion', end: 'customers', c: 'y' }] }),
    M({ x: 1720, y: 1130, s: 0.85, rot: -0.1, e: 'surprised', pose: 'point', tx: 1100, ty: 560 }),
  ]);
  S('Wall Street would do', [
    K({ x: 330, look: bankers[4].look, pose: 'give', e: 'smile', name: 'WALL ST', holdDraw: hold('moneybag', 0.5, 30, 0) }),
    K({ x: 780, look: L.neo1, pose: 'cheer', e: 'happy', name: 'CUSTOMER', at: 0.2 }),
    nv({ x: 1250, y: 1000, pose: 'sit', e: 'happy', at: 'break' }),
    T('ahh... a break', { x: 1250, y: 380, size: 64, c: C.green, at: 'break' }),
    M({ x: 1720, y: 1070, s: 0.7, e: 'smile', pose: 'idle' }),
  ]);
  // L38 --------------------------------------------------------------
  S('To make it work', [
    P('pie', { x: 560, y: 450, s: 1.6, f: 0.25, c: C.green }),
    T('25%', { x: 560, y: 150, size: 130, c: C.green, at: '25%' }),
    T('of each deal', { x: 560, y: 750, size: 64, at: 'each deal' }),
    nv({ x: 1100, pose: 'present', e: 'smile' }),
    M({ x: 1650, y: 1040, s: 0.75, e: 'neutral', pose: 'idle' }),
  ]);
  // L39 --------------------------------------------------------------
  S('Three months later', [
    P('calendar', { x: 420, y: 420, s: 1.2, month: 'LATER', day: '+3 mo' }),
    P('newspaper', { x: 1000, y: 450, s: 1.3, name: 'THE NEWS', text: 'How many\nloans closed?', size: 56, at: 'reported' }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'thinking', pose: 'think' }),
  ]);
  S('ZERO', [
    T('0', { x: 700, y: 440, size: 520, c: C.red }),
    P('stamp', { x: 700, y: 760, s: 1.0, text: 'ZERO LOANS', w: 420 }),
    M({ x: 1450, y: 1040, s: 1.0, e: 'shocked', pose: 'panic' }),
  ]);
  S('And at least one', [
    P('door', { x: 1250, y: 720, s: 1.2, text: 'EXIT' }),
    K({ x: 360, look: bankers[2].look, pose: 'run', e: 'neutral', in: 'none', name: '1 of the 6', acts: [{ at: 0.2, x: 1150, md: 2.6 }] }),
    T('walking away?', { x: 700, y: 200, size: 80, at: 'walking away' }),
    M({ x: 1700, y: 1060, s: 0.7, e: 'worried', pose: 'idle' }),
  ]);
  // L40 --------------------------------------------------------------
  S('The problem?', [
    ...[0, 1, 2].map(i => K({ x: 300 + i * 330, look: bankers[i + 3].look, pose: 'stop', e: 'angry', at: 'MORE' })),
    P('bubble', { x: 640, y: 180, s: 1.1, text: 'MORE protection!', size: 54, w: 480, at: 'MORE' }),
    P('shield', { x: 1300, y: 450, s: 1.0, text: '+', at: 'protection' }),
    M({ x: 1700, y: 1060, s: 0.7, e: 'neutral', pose: 'idle' }),
  ]);
  S('They were worried', [
    K({ x: 460, look: L.neo1, pose: 'panic', e: 'scared' }),
    P('fire', { x: 800, y: 760, s: 0.8 }),
    P('cash', { x: 800, y: 830, s: 0.7 }),
    P('stamp', { x: 1100, y: 350, s: 1.0, text: 'DEFAULT?', at: 'default' }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'worried', pose: 'idle' }),
  ]);
  S('and that the chips themselves', [
    P('chip', { x: 500, y: 450, s: 1.1 }),
    P('tag', { x: 700, y: 300, s: 1.1, text: '$$$', at: 0.2 }),
    P('arrowP', { pts: [[850, 300], [950, 420], [1000, 560]], c: C.red, at: 'worth' }),
    P('tag', { x: 1080, y: 650, s: 0.8, text: '$', at: 'worth' }),
    P('chain', { x: 1350, y: 400, s: 1.0, text: 'DEBT', at: 'debt' }),
    M({ x: 1720, y: 1070, s: 0.7, e: 'worried', pose: 'idle' }),
  ]);
  // L41 --------------------------------------------------------------
  S('And think about why', [
    P('loan', { x: 460, y: 450, s: 1.2 }),
    P('chain', { x: 790, y: 460, s: 0.8, text: ' ' }),
    P('chip', { x: 1100, y: 450, s: 1.0, at: 'chips' }),
    T('COLLATERAL', { x: 1100, y: 170, size: 80, c: C.orange, at: 'collateral' }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'thinking', pose: 'idle' }),
  ]);
  S('But Nvidia just started shipping', [
    D('nv_q3', { x: 800, w: 1300, view: [{ at: null, q: 'Vera Rubin NVL72, the most versatile and advanced computing platform ever built, has shipped', z: 1.8 }],
      hl: [{ q: 'Vera Rubin NVL72, the most versatile and advanced computing platform ever built, has shipped', at: 'Vera Rubin', end: 'Rubin', c: 'y' }] }),
    M({ x: 1720, y: 1130, s: 0.85, rot: -0.1, e: 'talk', pose: 'point', tx: 1100, ty: 560 }),
  ]);
  S('Every time Nvidia launches', [
    P('chip', { x: 460, y: 460, s: 1.1, c: '#6b6b6b', label: 'OLD' }),
    P('tag', { x: 470, y: 760, s: 0.9, text: "last year's", size: 34, tc: C.ink, at: "last year's model" }),
    P('chip', { x: 1060, y: 460, s: 1.3, label: 'NEW', at: 'something new' }),
    P('stars', { x: 1060, y: 220, s: 1.3, at: 'something new' }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'talk', pose: 'idle' }),
  ]);
  S("It's like a bank lending you", [
    P('bank', { x: 330, y: 470, s: 1.0 }),
    P('phone', { x: 760, y: 470, s: 1.1, text: 'iPhone' }),
    P('bill', { x: 560, y: 260, s: 0.8, at: 'money' }),
    P('calendar', { x: 1120, y: 330, s: 0.9, month: 'SEPT', day: 'NEW', at: 'September' }),
    P('cross', { x: 760, y: 470, s: 0.8, at: 'every September' }),
    M({ x: 1620, y: 1040, s: 0.85, e: 'amused', pose: 'shrug' }),
  ]);
  // L42 --------------------------------------------------------------
  S('Meanwhile, Broadcom', [
    P('badge', { x: 330, y: 300, s: 1.0, text: 'Broadcom', c: '#fbe7e7', tc: '#b3262b' }),
    P('pie', { x: 760, y: 460, s: 1.5, f: 0.72, c: '#b3262b', at: '70%' }),
    T('backed 70%+', { x: 760, y: 140, size: 90, c: '#b3262b', at: '70%' }),
    P('badge', { x: 1200, y: 300, s: 0.9, text: 'Anthropic deal', at: 'Anthropic' }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'surprised', pose: 'idle' }),
  ]);
  S('So lenders WILL fund', [
    K({ x: 400, look: bankers[1].look, pose: 'give', e: 'happy', holdDraw: hold('moneybag', 0.5, 30, 0), name: 'LENDER' }),
    K({ x: 960, look: { hair: 'side', hc: '#333', skin: 'c', suit: '#922b21', tie: '#fff' }, pose: 'holdUp', e: 'worried', holdDraw: hold('bomb', 0.5, 20, -40), name: 'SOMEBODY ELSE', at: 'somebody else' }),
    M({ x: 1600, y: 1040, s: 0.85, e: 'amused', pose: 'idle' }),
  ]);
  // L43 --------------------------------------------------------------
  S("It's the financial version", [
    P('house', { x: 150, y: 560, s: 0.75 }),
    K({ x: 420, look: { hair: 'bald', mus: true, skin: 'a', shirt: '#7f8c8d' }, pose: 'point', tx: 700, ty: 500, e: 'smug', name: 'LANDLORD' }),
    K({ x: 720, look: { hair: 'spiky', skin: 'b', shirt: '#3498db' }, pose: 'idle', e: 'worried', name: 'YOU', at: 0.2 }),
    K({ x: 1040, look: { hair: 'curly', hc: '#888', skin: 'a', shirt: '#e67e22' }, pose: 'wave', e: 'smile', name: 'GUARANTOR', at: 'guarantor' }),
    K({ x: 1340, look: { hair: 'long', hc: '#c0392b', skin: 'd', shirt: '#9b59b6' }, pose: 'shrug', e: 'confused', name: "GUARANTOR'S\nGUARANTOR", at: 'your guarantor' }),
    M({ x: 1750, y: 1080, s: 0.65, e: 'amused', pose: 'facepalm' }),
  ]);
  // L44 --------------------------------------------------------------
  S('The translation', [
    TB("We'll lend to them...\nbut only if YOU pay us\nwhen they can't.", "we'll lend"),
    K({ x: 1600, look: bankers[4].look, pose: 'point', tx: 1900, ty: 700, e: 'smug', s: 1.1, at: 'smartest money' }),
  ]);
  // L45 --------------------------------------------------------------
  S('And the person who saw', [
    K({ x: 760, look: L.jensen, pose: 'hold', e: 'determined', holdDraw: hold('magnifier', 0.45, 30, -30), name: 'JENSEN HUANG', at: 'Jensen' }),
    T('saw it first', { x: 760, y: 150, size: 80, at: 'coming first' }),
    M({ x: 1600, y: 1040, s: 0.85, e: 'surprised', pose: 'idle' }),
  ]);
  S('Before he ever resigned', [
    K({ x: 900, look: L.jensen, pose: 'stop', e: 'determined', name: 'JENSEN HUANG' }),
    ...[0, 1, 2].map(i => P('bill', { x: 220 + i * 160, y: 450 + (i % 2) * 60, s: 0.7, at: i * 0.15, vx: 60 })),
    T('pulling back', { x: 900, y: 150, size: 84, c: C.red, at: 'pulling back' }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'neutral', pose: 'idle' }),
  ]);
  // L46 --------------------------------------------------------------
  S("In August, Nvidia's guarantee", [
    Bars({ x: 700, y: 580, w: 900, h: 480, max: 270, title: "OpenAI Ohio backstop", bars: [{ label: 'discussed', v: 250, txt: '$250B', c: C.lgray }, { label: 'actual', v: 105, txt: '$105B', c: C.green, at: 'came in' }] }),
    T('less than HALF', { x: 1300, y: 300, size: 80, c: C.red, at: 'HALF' }),
    M({ x: 1680, y: 1050, s: 0.75, e: 'surprised', pose: 'idle' }),
  ]);
  S('Later that month', [
    P('paper', { x: 620, y: 450, s: 1.4, title: 'REVENUE\nSHARING', ts: 34, tc: C.blue, lines: 4 }),
    P('stamp', { x: 620, y: 540, s: 0.9, text: 'PAUSED', at: 'paused' }),
    T('per The Wall Street Journal', { x: 620, y: 120, size: 50, c: '#555', stroke: 0, at: 'Wall Street Journal' }),
    K({ x: 1150, look: L.neo1, pose: 'shrug', e: 'worried', name: 'NEOCLOUD', at: 'neoclouds' }),
    M({ x: 1680, y: 1050, s: 0.75, e: 'neutral', pose: 'idle' }),
  ]);
  S('And in October', [
    K({ x: 380, look: L.jensen, pose: 'present', e: 'talk', name: 'JENSEN' }),
    K({ x: 820, look: L.neo1, pose: 'idle', e: 'worried', at: 'neocloud partners' }),
    K({ x: 1080, look: L.neo2, pose: 'idle', e: 'worried', at: 'neocloud partners' }),
    P('sign', { x: 950, y: 300, s: 0.9, text: 'PAY UPFRONT', w: 420, at: 'upfront' }),
    M({ x: 1700, y: 1060, s: 0.7, e: 'surprised', pose: 'idle' }),
  ]);
  S('His words', [
    K({ x: 450, look: L.jensen, pose: 'point', tx: 900, ty: 700, e: 'determined', name: 'JENSEN' }),
    P('bubble', { x: 980, y: 330, s: 1.3, w: 600, h: 230, text: "\"You're not charging what\nyou should be charging.\"", size: 46, at: "You're not" }),
    T('(as reported by the WSJ)', { x: 980, y: 600, size: 44, c: '#666', stroke: 0, at: "You're not" }),
    M({ x: 1700, y: 1060, s: 0.7, e: 'surprised', pose: 'idle' }),
  ]);
  // L47 --------------------------------------------------------------
  S('The translation', [
    TB("Stop selling on credit.\nI can't keep being your bank.", 'stop selling'),
    K({ x: 1620, look: L.jensen, pose: 'stop', e: 'determined', s: 1.1 }),
  ]);
  // L48 --------------------------------------------------------------
  S('The man who built', [
    V.Draw((ctx, lt, el, t) => {
      ctx.save(); ctx.translate(700, 520); ctx.scale(1.8, 1.8); V.PROPS.bank(ctx, { seed: 4, label: 'NVIDIA BANK' }); ctx.restore();
      const k = V.ease.out(V.clamp((t - el._c) / 1.2));
      if (k > 0) { // shutters come down over the windows between the columns
        for (let i = 0; i < 3; i++) {
          const x = 700 + (-110 + i * 148) * 1.0 - 52; const top = 520 - 140, h = 290 * k;
          ctx.fillStyle = '#7a7f86'; ctx.fillRect(x, top, 104, h); ctx.strokeStyle = '#333'; ctx.lineWidth = 3;
          for (let y = top + 14; y < top + h; y += 18) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 104, y); ctx.stroke(); }
          ctx.lineWidth = 5; ctx.strokeRect(x, top, 104, h);
        }
        if (k > 0.9) V.txt(ctx, 'CLOSED', 700, 560, { size: 90, font: V.F.bold, weight: 700, c: C.red, stroke: '#fff', sw: 12 });
      }
    }, { at: 0 }),
    K({ x: 1260, look: L.jensen, pose: 'holdUp', e: 'neutral', at: 0.2 }),
    M({ x: 1680, y: 1050, s: 0.75, e: 'low', pose: 'idle' }),
  ]);
  { const sh = V.shots[V.shots.length - 1]; const el = sh.rawEls[0]; const orig = el.build; el.build = function (R, shot) { const e = orig.call(this, R, shot); e._c = R.t('closing'); return e; }; }
  // L49 --------------------------------------------------------------
  S('And then the market started', [
    Chart({ x: 760, y: 370, w: 1000, h: 330, min: 100, max: 250, dd: 1.2, pts: [['', 239], ['', 215], ['', 200], ['', 190], ['', 170], ['', 150]], labels: false }),
    ...[0, 1, 2].map(i => K({ x: 380 + i * 380, y: 1040, s: 1.0, look: [{ hair: 'side', skin: 'a', glasses: true, shirt: '#2c3e50' }, { hair: 'afro', skin: 'e', shirt: '#c0392b' }, { hair: 'bob', hc: '#e3cf98', skin: 'b', shirt: '#16a085' }][i], pose: 'hold', e: 'surprised', holdDraw: hold('magnifier', 0.35, 20, -20), at: 'noticing' })),
    M({ x: 1720, y: 1080, s: 0.65, e: 'neutral', pose: 'idle' }),
  ]);
  // L50 --------------------------------------------------------------
  S('On November 5th, after', [
    P('ballot', { x: 380, y: 480, s: 1.2, text: 'MIDTERMS' }),
    P('datacenter', { x: 980, y: 420, s: 0.9, at: 'data center' }),
    P('cone', { x: 1250, y: 650, s: 0.8, at: 'tighter limits' }),
    T('tighter limits?', { x: 980, y: 150, size: 76, c: C.red, at: 'tighter limits' }),
    M({ x: 1700, y: 1060, s: 0.7, e: 'worried', pose: 'idle' }),
  ]);
  S('Nvidia dropped more than 9%', [
    P('ticker', { x: 420, y: 300, s: 1.1, sym: 'NVDA', pct: '9%+', at: 0 }),
    P('newspaper', { x: 420, y: 700, s: 0.9, name: 'COMPANY NEWS', text: '(nothing)', size: 56, at: 'no company news' }),
    P('ticker', { x: 1000, y: 300, s: 1.1, sym: 'CRWV', pct: '14%', at: 'CoreWeave fell' }),
    P('ticker', { x: 1000, y: 640, s: 1.1, sym: 'ORCL', pct: '8%+', at: 'Oracle' }),
    M({ x: 1620, y: 1040, s: 0.85, e: 'shocked', pose: 'panic' }),
  ]);
  S('When your entire business', [
    P('domino', { x: 720, y: 500, s: 1.0, labels: ['LOAN', 'DATA CTR', 'CHIP ORDER', 'NVIDIA'], size: 30, fall: true, fallAt: 0 }),
    M({ x: 1620, y: 1040, s: 0.85, e: 'determined', pose: 'point', tx: 600, ty: 500 }),
  ]);
  {
    const sh = V.shots[V.shots.length - 1]; const el = sh.rawEls[0]; const orig = el.build;
    el.build = function (R, shot) { const e = orig.call(this, R, shot); e.fallAt = R.t('hits you first') - e.t0; return e; };
  }
};
