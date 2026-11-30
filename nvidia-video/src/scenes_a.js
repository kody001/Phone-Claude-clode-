// Part A: the record quarter, the crash, the easy explanations (script lines 1-16).
window.PART_A = function (V, H) {
  const { S, M, K, P, T, D, N, Chart, Bars } = V;
  const { C, L, hold } = H;

  // L0 ---------------------------------------------------------------
  S(null, [
    P('calendar', { x: 640, y: 420, s: 1.5, month: 'NOV', day: '17' }),
    T('2 weeks ago...', { x: 640, y: 140, size: 90, at: 0.3 }),
    M({ x: 1430, y: 1040, s: 0.95, e: 'talk', pose: 'present', acts: [{ at: 'ago', pose: 'point', tx: 700, ty: 420 }] }),
  ]);
  S('Nvidia reported', [
    D('nv_q3', { x: 800, w: 1300, view: [{ at: null }, { at: 0.6, q: 'Revenue of $115.8 billion, up 103% from a year ago', z: 1.7 }],
      hl: [{ q: 'Revenue of $115.8 billion', at: '115.8', end: 'revenue' }] }),
    M({ x: 1700, y: 1120, s: 0.9, rot: -0.12, e: 'talk', pose: 'point', tx: 1100, ty: 520 }),
  ]);
  S('In ONE quarter', [
    P('moneybag', { x: 360, y: 700, s: 1.1, at: 0.15, bob: 4 }),
    P('moneybag', { x: 560, y: 760, s: 1.3, at: 0.25, bob: 4 }),
    P('cash', { x: 450, y: 900, s: 1.1, at: 0.35 }),
    T('$115.8 BILLION', { x: 760, y: 260, size: 150, c: C.green }),
    T('in ONE quarter!', { x: 820, y: 430, size: 90, at: 'ONE', under: C.red }),
    M({ x: 1480, y: 1040, s: 1.0, e: 'shocked', pose: 'panic' }),
  ]);
  // L1 ---------------------------------------------------------------
  S("That's up 103%", [
    Bars({ x: 760, y: 560, w: 900, h: 480, max: 125, title: 'Quarterly revenue', bars: [
      { label: 'Q3 last year', v: 57.0, txt: '$57.0B', c: C.lgray },
      { label: 'Q3 this year', v: 115.8, txt: '$115.8B', c: C.green, at: '103%' }] }),
    T('+103%', { x: 1180, y: 190, size: 130, c: C.green, at: '103%', rot: -0.08 }),
    M({ x: 1610, y: 1040, s: 0.9, pose: 'cheer', e: 'happy', at: 0 }),
  ]);
  S("It beat Wall Street's", [
    K({ x: 330, look: L.analyst1, pose: 'sign', e: 'neutral', holdDraw: hold('sign', 0.6, 0, -40, { text: '~$109B?', w: 330 }) }),
    K({ x: 640, look: L.analyst2, pose: 'think', e: 'neutral', at: 0.15 }),
    K({ x: 930, look: L.analyst3, pose: 'idle', e: 'smug', at: 0.3, acts: [{ at: 'by almost', e: 'shocked', pose: 'panic' }] }),
    T('Wall Street estimate', { x: 630, y: 170, size: 70, at: 0.2 }),
    T('BEAT by ~$7B', { x: 1300, y: 330, size: 110, c: C.green, at: 'by almost', rot: -0.06 }),
    M({ x: 1560, y: 1040, s: 0.85, e: 'smug', pose: 'hips', acts: [{ at: 'by almost', e: 'happy' }] }),
  ]);
  S('and then it told', [
    D('nv_q3', { x: 820, w: 1300, view: [{ at: null, q: 'Outlook', z: 1.5, dy: 150 }, { at: 'expect', q: 'Revenue is expected to be $130.0 billion, plus or minus 3%.', z: 1.9 }],
      hl: [{ q: 'Revenue is expected to be $130.0 billion', at: 'expect', end: 'next quarter', c: 'g' }] }),
    M({ x: 1720, y: 1120, s: 0.9, rot: -0.1, e: 'surprised', pose: 'point', tx: 1100, ty: 560 }),
  ]);
  // L2 ---------------------------------------------------------------
  S("So, you'd think", [
    P('thought', { x: 1100, y: 330, s: 1.5, text: '', at: 0.2 }),
    P('zig', { x: 1110, y: 370, s: 0.65, at: 0.5 }),
    T('NVDA', { x: 1060, y: 250, size: 56, at: 0.5, c: C.ink, stroke: 0 }),
    M({ x: 560, y: 1040, s: 0.95, e: 'thinking', pose: 'think' }),
  ]);
  S('When a company', [
    P('board', { x: 720, y: 420, s: 1, w: 980, h: 520, text: 'Sales x2  ✓\nBeats forecasts  ✓\n= Stock goes UP?', size: 84, wd: 4.2, at: 0 }),
    M({ x: 1560, y: 1040, s: 0.9, e: 'talk', pose: 'point', tx: 1150, ty: 420 }),
  ]);
  S('the stock is supposed', [
    P('zig', { x: 720, y: 520, s: 2.2 }),
    T('UP!', { x: 1050, y: 240, size: 180, c: C.green, at: 'UP', rot: -0.1 }),
    M({ x: 1520, y: 1040, s: 0.95, e: 'happy', pose: 'cheer', at: 0.1 }),
  ]);
  // L3 ---------------------------------------------------------------
  S('Except', [
    M({ x: 1300, y: 1040, s: 1.05, e: 'unimpressed', pose: 'hips', acts: [{ at: "didn't", e: 'shocked', pose: 'panic' }] }),
    P('zig', { x: 560, y: 520, s: 2.0, dir: 'down', at: "didn't" }),
    T("...it didn't.", { x: 560, y: 180, size: 110, c: C.red, at: "didn't" }),
  ]);
  // L4 ---------------------------------------------------------------
  S('The next day', [
    Chart({ x: 800, y: 500, w: 1200, h: 520, title: 'NVDA share price', min: 115, max: 165, ats: [null, 'fell almost 3%', 'it fell again'],
      pts: [['Nov 17', 155, 'earnings', 0, -55, C.ink], ['Nov 18', 150, '-3%', 0, -55], ['Nov 19', 146, 'down again', 0, -55], ['', 146]].slice(0, 3) }),
    M({ x: 1690, y: 1060, s: 0.8, e: 'worried', pose: 'point', tx: 1300, ty: 600 }),
  ]);
  S('And on Friday', [
    D('fool_sec', { x: 820, w: 1300, view: [{ at: null, q: 'Nvidia Stock Plunge Wipes Out Nearly $500 Billion in One Day', z: 1.25 }, { at: '14%', q: 'fell 14% on Friday afternoon, to less than $126', z: 1.75 }],
      hl: [{ q: 'fell 14% on Friday afternoon', at: '14%', end: '14%', c: 'y' }] }),
    P('calendar', { x: 1650, y: 330, s: 0.95, month: 'NOV', day: '20', at: 'November' }),
    M({ x: 1700, y: 1130, s: 0.85, rot: -0.1, e: 'shocked', pose: 'panic', at: '14%' }),
  ]);
  S('its worst day since', [
    D('nbc_deepseek', { x: 820, w: 1300, view: [{ at: null, q: 'Shares of chipmaker Nvidia plunged Monday, for its worst day since the global market sell-off in March 2020', z: 1.7 }],
      hl: [{ q: 'Shares of chipmaker Nvidia plunged Monday,', at: 'DeepSeek', end: '2025', c: 'o' }] }),
    T('Jan 2025', { x: 1620, y: 220, size: 80, c: C.red, at: 'January' }),
    M({ x: 1700, y: 1110, s: 0.85, e: 'fear', pose: 'idle' }),
  ]);
  // L5 ---------------------------------------------------------------
  S('And this past Friday', [
    P('ticker', { x: 700, y: 420, s: 1.6, sym: 'NVDA', pct: '', price: '$150.49', at: 'closed at' }),
    P('calendar', { x: 700, y: 760, s: 0.85, month: 'NOV', day: '27', at: 0.1 }),
    M({ x: 1450, y: 1040, s: 1.0, e: 'surprised', pose: 'shrug' }),
  ]);
  S("That's 37% below", [
    D('fool_sec', { x: 800, w: 1300, view: [{ at: null, q: 'Nvidia closed at a record $239.24 on Oct. 6.', z: 1.8 }],
      hl: [{ q: 'Nvidia closed at a record $239.24 on Oct. 6.', at: 'record', end: '6th', c: 'g' }] }),
    T('-37%', { x: 1600, y: 300, size: 160, c: C.red, at: 0.1, rot: 0.06 }),
    M({ x: 1700, y: 1120, s: 0.8, e: 'worried', pose: 'idle' }),
  ]);
  S("and it's LOWER", [
    P('tag', { x: 500, y: 330, s: 1.3, text: 'BEFORE', size: 46, tc: C.ink, c: '#bfe3a5', at: 'afternoon before' }),
    T('the day before the record quarter', { x: 520, y: 520, size: 46, at: 'afternoon before', stroke: 0 }),
    P('tag', { x: 1050, y: 640, s: 1.3, text: '$150.49', size: 50, at: 0 }),
    T('NOW', { x: 1050, y: 820, size: 60, at: 0 }),
    P('arrowP', { pts: [[620, 380], [800, 470], [960, 600]], c: C.red, at: 'LOWER' }),
    M({ x: 1600, y: 1040, s: 0.9, e: 'unimpressed', pose: 'facepalm', at: 0, acts: [{ at: 'LOWER', pose: 'facepalm' }] }),
  ]);
  // L6 ---------------------------------------------------------------
  S('At its lowest point', [
    P('tower', { x: 760, y: 560, s: 1.2, w: 260, h: 420, label: 'NVIDIA', lc: '#76b900', ltc: '#fff', c: '#3c4a3a' }),
    P('chip', { x: 380, y: 360, s: 0.55, at: 'center', bob: 6 }),
    P('datacenter', { x: 1130, y: 300, s: 0.55, at: 'center', bob: 6 }),
    P('server', { x: 360, y: 760, s: 0.65, at: 'entire', bob: 5 }),
    T('THE AI BOOM', { x: 760, y: 120, size: 84, at: 'AI boom', c: C.purple }),
    M({ x: 1600, y: 1040, s: 0.85, e: 'low', pose: 'present' }),
  ]);
  S('had lost almost HALF', [
    D('fool_sec', { x: 800, w: 1300, view: [{ at: null, q: 'At Friday\'s price, the stock is down about 48% from that high,', z: 1.8 }],
      hl: [{ q: 'the stock is down about 48% from that high', at: 'HALF', end: 'weeks', c: 'o' }, { q: 'the company has lost about $2.7 trillion in value in just six weeks', at: 'six weeks', end: 'gone', c: 'y' }] }),
    M({ x: 1700, y: 1120, s: 0.85, rot: -0.1, e: 'sad', pose: 'point', tx: 1200, ty: 560 }),
  ]);
  S("That's roughly $2.7 trillion", [
    N(0, 2.7, { x: 760, y: 300, size: 170, pre: '$', suf: ' TRILLION', dec: 1, c: C.red, cd: 1.2 }),
    P('moneybag', { x: 380, y: 720, s: 0.9, vx: -160, vy: -90, rotv: -0.6, at: 0.5 }),
    P('moneybag', { x: 760, y: 760, s: 1.0, vy: -150, rotv: 0.4, at: 0.7 }),
    P('moneybag', { x: 1120, y: 720, s: 0.9, vx: 170, vy: -100, rotv: 0.6, at: 0.9 }),
    P('stamp', { x: 760, y: 560, s: 1.3, text: 'GONE', at: 'gone' }),
    M({ x: 1640, y: 1040, s: 0.85, e: 'sad', pose: 'sad' }),
  ]);
  // L7 ---------------------------------------------------------------
  S('And all the easy', [
    K({ x: 330, look: { hair: 'afro', hc: '#2b1b0e', skin: 'd', shirt: '#e67e22' }, pose: 'present', e: 'talk' }),
    K({ x: 760, look: { hair: 'side', hc: '#c0392b', skin: 'a', glasses: true, shirt: '#3498db' }, pose: 'wave', e: 'talk', at: 0.2 }),
    K({ x: 1180, look: { hat: 'beanie', hatC: '#16a085', skin: 'b', shirt: '#9b59b6' }, pose: 'count', e: 'talk', at: 0.4 }),
    P('bubble', { x: 330, y: 200, s: 0.85, text: 'Nobody wants\nchips?', at: 0.1 }),
    P('bubble', { x: 760, y: 160, s: 0.85, text: "It's China!", at: 0.35 }),
    P('bubble', { x: 1180, y: 200, s: 0.85, text: 'The scandal!', at: 0.6 }),
    P('cross', { x: 330, y: 200, s: 0.7, at: "don't" }),
    P('cross', { x: 760, y: 160, s: 0.7, at: { p: "don't", d: 0.2 } }),
    P('cross', { x: 1180, y: 200, s: 0.7, at: { p: "don't", d: 0.4 } }),
    M({ x: 1640, y: 1040, s: 0.8, e: 'unimpressed', pose: 'cross' }),
  ]);
  // L8 ---------------------------------------------------------------
  S("It's not that people", [
    P('chip', { x: 760, y: 280, s: 1.0, bob: 8 }),
    K({ x: 330, look: { hair: 'spiky', skin: 'a', shirt: '#e74c3c' }, pose: 'cheer', e: 'happy' }),
    K({ x: 600, look: { hair: 'long', hc: '#6d4c41', skin: 'c', shirt: '#27ae60' }, pose: 'cheer', e: 'happy', at: 0.15 }),
    K({ x: 920, look: { hat: 'cap', hatC: '#f39c12', skin: 'e', shirt: '#2980b9' }, pose: 'cheer', e: 'happy', at: 0.3 }),
    K({ x: 1190, look: { hair: 'bob', hc: '#212121', skin: 'b', shirt: '#8e44ad' }, pose: 'cheer', e: 'happy', at: 0.45 }),
    P('bubble', { x: 1250, y: 220, s: 0.7, text: 'GIMME!', tail: -1, at: 0.6 }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'smile', pose: 'hips' }),
  ]);
  S("Nvidia's data center business", [
    D('nv_q3', { x: 820, w: 1300, view: [{ at: null, q: 'Data Center revenue of $107.6 billion, up 110% from a year ago', z: 1.9 }],
      hl: [{ q: 'Data Center revenue of $107.6 billion, up 110% from a year ago', at: 'data center', end: 'year ago', c: 'g' }] }),
    M({ x: 1720, y: 1120, s: 0.85, rot: -0.1, e: 'talk', pose: 'point', tx: 1100, ty: 560 }),
  ]);
  S("That's not what a dying", [
    K({ x: 600, look: L.nv, pose: 'fists', e: 'happy', name: 'NVIDIA', nameC: '#4a7a00' }),
    T('+110%', { x: 600, y: 180, size: 110, c: C.green, at: 0.2 }),
    P('bubble', { x: 1150, y: 300, s: 0.9, text: '"Dying"?', at: 'dying' }),
    P('cross', { x: 1150, y: 300, s: 0.6, at: { p: 'dying', d: 0.5 } }),
    M({ x: 1550, y: 1040, s: 0.9, e: 'amused', pose: 'shrug' }),
  ]);
  // L9 ---------------------------------------------------------------
  S("It's not China either", [
    P('china', { x: 700, y: 420, s: 1.6 }),
    P('cross', { x: 700, y: 420, s: 1.0, at: 'either' }),
    M({ x: 1450, y: 1040, s: 0.95, e: 'neutral', pose: 'stop' }),
  ]);
  S("Nvidia's forecast already", [
    D('nv_q3', { x: 820, w: 1300, view: [{ at: null, q: 'NVIDIA is not assuming any Data Center compute revenue from China in its outlook.', z: 1.75 }],
      hl: [{ q: 'NVIDIA is not assuming any Data Center compute revenue from China in its outlook.', at: 'ZERO', end: 'China', c: 'o' },
        { q: 'Revenue is expected to be $130.0 billion', at: 'STILL', end: 'next quarter', c: 'g' }] }),
    T('ZERO', { x: 1610, y: 250, size: 120, c: C.red, at: 'ZERO', rot: 0.1 }),
    M({ x: 1720, y: 1130, s: 0.85, rot: -0.1, e: 'surprised', pose: 'point', tx: 1100, ty: 560, at: 0 }),
  ]);
  // L10 --------------------------------------------------------------
  S("It's also not just the scandal", [
    P('newspaper', { x: 720, y: 440, s: 1.5, name: 'DAILY NEWS', text: 'SCANDAL!', size: 90 }),
    M({ x: 1500, y: 1040, s: 0.95, e: 'worried', pose: 'idle' }),
  ]);
  S('On November 12th', [
    P('podium', { x: 640, y: 810, s: 1.0, text: 'CEO' }),
    K({ x: 640, y: 690, s: 1.0, look: L.jensen, pose: 'wave', e: 'smile', name: 'JENSEN HUANG', at: 'Jensen' }),
    P('calendar', { x: 1180, y: 300, s: 0.9, month: 'NOV', day: '12', at: 0 }),
    T('co-founder\nCEO for 33 years', { x: 1180, y: 600, size: 64, at: 'co-founded', c: C.ink }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'talk', pose: 'present' }),
  ]);
  S('resigned as CEO', [
    P('podium', { x: 520, y: 810, s: 1.0, text: 'CEO' }),
    P('door', { x: 1250, y: 720, s: 1.2, text: 'EXIT', at: 0 }),
    K({ x: 520, y: 690, s: 1.0, look: L.jensen, pose: 'sad', e: 'sad', in: 'none', acts: [{ at: 0.3, x: 1150, y: 960, md: 2.6 }] }),
    P('bubble', { x: 420, y: 200, s: 0.8, text: 'affair reports', at: 'affairs' }),
    P('bubble', { x: 900, y: 170, s: 0.85, w: 420, text: 'national security\nquestions', size: 44, at: 'national security' }),
    M({ x: 1700, y: 1060, s: 0.75, e: 'worried', pose: 'idle' }),
  ]);
  S('Eleven days later', [
    D('nv_reinstate', { x: 820, w: 1300, view: [{ at: null, q: 'NVIDIA Board Reinstates Jensen Huang as President, CEO and Board Director', z: 1.4 }, { at: 'board brought', q: 'Jensen Huang has been reinstated as President and Chief Executive Officer', z: 1.8 }],
      hl: [{ q: 'Jensen Huang has been reinstated as President and Chief Executive Officer', at: 'board brought', end: 'back', c: 'g' }] }),
    P('calendar', { x: 1800, y: 250, s: 0.7, month: 'NOV', day: '23', at: 0 }),
    M({ x: 1720, y: 1130, s: 0.85, rot: -0.1, e: 'surprised', pose: 'point', tx: 1100, ty: 560 }),
  ]);
  // L11 --------------------------------------------------------------
  S('The stock jumped', [
    P('zig', { x: 600, y: 560, s: 2.0 }),
    T('+31%', { x: 620, y: 200, size: 190, c: C.green, at: '31%' }),
    P('trophy', { x: 1100, y: 600, s: 1.2, at: 'third-best' }),
    T('3rd best day\nEVER', { x: 1100, y: 300, size: 70, at: 'third-best' }),
    M({ x: 1600, y: 1040, s: 0.9, e: 'elated', pose: 'celebrate' }),
  ]);
  // L12 --------------------------------------------------------------
  S('And by Wednesday', [
    Chart({ x: 780, y: 520, w: 1100, h: 500, title: 'NVDA', min: 110, max: 175, ats: [null, null, 'fallen'],
      pts: [['Fri', 125.5, ''], ['Mon', 164.5, '+31%', 0, -55, C.green], ['Wed', 148, '-10%', 0, -55]], c: C.red }),
    M({ x: 1650, y: 1040, s: 0.85, e: 'amused', pose: 'shrug' }),
  ]);
  S("It's like your team", [
    P('goal', { x: 700, y: 560, s: 1.3 }),
    P('ball', { x: 300, y: 820, s: 1.0, at: 0.2, until: 0.95, vx: 520, vy: -480, g: 520 }),
    P('ball', { x: 690, y: 660, s: 1.0, at: 0.95, in: 'none' }),
    P('scoreboard', { x: 700, y: 180, s: 1.0, text: '1 - 1', sub: "90'", at: 'equalizer' }),
    M({ x: 1550, y: 1040, s: 0.9, e: 'happy', pose: 'cheer', at: 0, acts: [{ at: 'equalizer', pose: 'celebrate', e: 'elated' }] }),
  ]);
  S('the whole stadium', [
    ...[['spiky', '#e74c3c', 'a'], ['curly', '#2980b9', 'd'], ['bob', '#27ae60', 'b'], ['mohawk', '#f1c40f', 'c'], ['side', '#8e44ad', 'e']].map((h, i) =>
      K({ x: 220 + i * 280, y: 1000, s: 1.1, look: { hair: h[0], shirt: h[1], skin: h[2], hc: i === 2 ? '#f0c84a' : undefined }, pose: 'celebrate', e: 'happy', at: i * 0.08 })),
    T('GOAAAL!', { x: 760, y: 150, size: 120, c: C.green }),
  ]);
  S('and then you check', [
    P('leaguetable', { x: 720, y: 470, s: 1.2, hl: 5, title: 'LEAGUE TABLE' }),
    T('relegation zone', { x: 1260, y: 760, size: 54, c: C.red, at: 'relegation' }),
    P('arrowP', { pts: [[1240, 650], [1150, 640], [1060, 625]], c: C.red, at: 'relegation' }),
    M({ x: 1650, y: 1040, s: 0.85, e: 'unimpressed', pose: 'idle', acts: [{ at: 'remember', pose: 'facepalm', e: 'sad' }] }),
  ]);
  // L13 --------------------------------------------------------------
  S('And remember the slide', [
    V.Draw((ctx, lt, el, t) => {
      const y = 520, xs = { oct6: 260, nov4: 640, nov12: 1000, nov17: 1300 };
      V.line(ctx, [[160, y], [1420, y]], { w: 7, seed: 5, step: 60, j: 1.5, p: V.ease.out(V.clamp(lt / 0.6)) });
      const mk = (x, lab, col, at) => { if (t < at) return; const s2 = V.ease.back(V.clamp((t - at) / 0.3)); ctx.save(); ctx.translate(x, y); ctx.scale(s2, s2); ctx.beginPath(); ctx.arc(0, 0, 16, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); V.txt(ctx, lab, 0, 70, { size: 46, font: V.F.bold, weight: 700, c: col }); ctx.restore(); };
      mk(xs.oct6, 'Oct 6: record', C.green, el.t0 + 0.4);
      mk(xs.nov12, 'Nov 12: scandal', C.ink, el._a);
      mk(xs.nov17, 'Nov 17: earnings', C.ink, el._b);
      mk(xs.nov4, 'Nov 4', C.red, el._c);
      if (t > el._a + 0.4) { ctx.save(); ctx.translate(xs.nov12, y); V.PROPS.cross(ctx, { size: 50, w: 12 }, t - el._a - 0.4); ctx.restore(); }
      if (t > el._b + 0.3) { ctx.save(); ctx.translate(xs.nov17, y); V.PROPS.cross(ctx, { size: 50, w: 12 }, t - el._b - 0.3); ctx.restore(); }
      if (t > el._c) { V.txt(ctx, 'already -16%', xs.nov4, y - 110, { size: 64, font: V.F.bold, weight: 700, c: C.red, reveal: V.clamp((t - el._d) / 0.5), stroke: '#fff', sw: 10 }); }
    }, { at: 0 }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'talkSerious', pose: 'point', tx: 900, ty: 520 }),
  ]);
  {
    const sh = V.shots[V.shots.length - 1];
    const el = sh.rawEls[0];
    const orig = el.build;
    el.build = function (R, shot) { const e = orig.call(this, R, shot); e._a = R.t('before the scandal'); e._b = R.t('before the earnings'); e._c = R.t('November 4th'); e._d = R.t('already'); return e; };
  }
  S('Nvidia was already down 16%', [
    Chart({ x: 780, y: 520, w: 1100, h: 500, title: 'NVDA', min: 180, max: 250, ref: { v: 239.24, label: 'record $239' }, ats: [null, 0.3],
      pts: [['Oct 6', 239.24, 'record', 0, -55, C.green], ['Nov 4', 200.1, '-16%', 0, -60]], c: C.red }),
    M({ x: 1650, y: 1040, s: 0.85, e: 'determined', pose: 'point', tx: 1200, ty: 640 }),
  ]);
  // L14 --------------------------------------------------------------
  S("What's actually happening", [
    P('iceberg', { x: 760, y: 450, s: 1.0, in: 'fade' }),
    T('scandal, China, hype...', { x: 760, y: 170, size: 52, at: 0.3, c: C.ink }),
    T('FINANCING', { x: 760, y: 700, size: 90, c: '#fff', stroke: C.ink, at: 'deeper' }),
    M({ x: 1640, y: 1040, s: 0.85, e: 'determined', pose: 'point', tx: 900, ty: 700 }),
  ]);
  S("Nvidia's customers can't afford", [
    K({ x: 560, look: L.neo1, pose: 'shrug', e: 'worried', holdDraw: null }),
    P('chip', { x: 1060, y: 520, s: 0.9 }),
    P('tag', { x: 1220, y: 320, s: 1.1, text: '$$$$', at: 0.3 }),
    T("can't afford it", { x: 560, y: 180, size: 80, c: C.red, at: 'afford' }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'talkSerious', pose: 'present' }),
  ]);
  S('at least, not without', [
    K({ x: 420, look: L.nv, pose: 'give', e: 'happy', name: 'NVIDIA', nameC: '#4a7a00', holdDraw: hold('moneybag', 0.55, 30, 10) }),
    K({ x: 980, look: L.neo1, pose: 'cheer', e: 'happy', at: 'help' }),
    T("Nvidia's help", { x: 700, y: 150, size: 80, c: C.green, at: 'help' }),
    M({ x: 1620, y: 1040, s: 0.8, e: 'smug', pose: 'hips' }),
  ]);
  S('And that changes everything', [
    T('This changes\nEVERYTHING', { x: 680, y: 400, size: 130, c: C.ink, write: true, wd: 0.9 }),
    P('boom', { x: 680, y: 400, s: 2.2, text: ' ', c: '#ffe8a0', z: -1, in: 'grow' }),
    M({ x: 1520, y: 1040, s: 0.95, e: 'determined', pose: 'fists' }),
  ]);
  // L15 --------------------------------------------------------------
  S('But to understand', [
    P('thought', { x: 760, y: 330, s: 1.6, text: "Who's actually\nbuying these?", size: 52, at: "who's" }),
    M({ x: 1350, y: 1040, s: 1.0, e: 'thinking', pose: 'holdUp', holdDraw: hold('chip', 0.5, 20, -30) }),
  ]);
};
