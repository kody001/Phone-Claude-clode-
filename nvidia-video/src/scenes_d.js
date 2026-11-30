// Part D: SEC report, the Lucent rerun, the crack, why it matters (script lines 52-74).
window.PART_D = function (V, H) {
  const { S, M, K, P, T, D, N, Chart, Bars } = V;
  const { C, L, hold, TB } = H;
  const nv = (o) => K(Object.assign({ look: L.nv, name: 'NVIDIA', nameC: '#4a7a00' }, o));
  const lucentExec = { hair: 'side', hc: '#6d4c41', glasses: true, skin: 'a', suit: '#4a3b6b', tie: '#e74c3c', mus: true };
  const winstar = { hat: 'cap', hatC: '#16a085', hair: 'spiky', skin: 'c', shirt: '#16a085' };
  const miner = (i) => ({ hat: 'hardhat', skin: ['a', 'd', 'b'][i % 3], shirt: ['#8d6e63', '#607d8b', '#a1887f'][i % 3], beard: i === 1 });

  // L51 --------------------------------------------------------------
  S('Then, on November 20th', [
    D('fool_sec', { x: 800, w: 1300, view: [{ at: null, q: 'fell 14% on Friday afternoon, to less than $126, after Reuters reported that the Securities and Exchange Commission is investigating the chipmaker\'s accounting.', z: 1.75 }],
      hl: [{ q: 'after Reuters reported that the Securities and Exchange Commission is investigating the chipmaker\'s accounting.', at: 'Reuters', end: 'Nvidia', c: 'p' }] }),
    M({ x: 1720, y: 1130, s: 0.85, rot: -0.1, e: 'worried', pose: 'point', tx: 1100, ty: 560 }),
  ]);
  S('Nvidia had already said', [
    P('paper', { x: 520, y: 450, s: 1.4, title: 'QUARTERLY\nREPORT', ts: 34, tc: C.ink, lines: 4 }),
    P('hourglass', { x: 950, y: 450, s: 1.0, at: 'coming weeks' }),
    T('"in the coming weeks"', { x: 760, y: 140, size: 80, c: C.blue, at: 'coming weeks' }),
    T('usually: same evening', { x: 520, y: 820, size: 56, at: 'same evening' }),
    M({ x: 1550, y: 1040, s: 0.9, e: 'unimpressed', pose: 'idle' }),
  ]);
  S('To be clear', [
    P('board', { x: 700, y: 420, s: 1, w: 940, h: 460, text: 'Investigation\n≠ Finding', size: 96, wd: 1.0 }),
    T('Nothing has been proven.', { x: 700, y: 800, size: 70, c: C.green, at: 'Nothing has been' }),
    M({ x: 1550, y: 1040, s: 0.95, e: 'neutral', pose: 'stop' }),
  ]);
  S('But when the biggest question', [
    P('paper', { x: 700, y: 450, s: 1.5, title: 'ACCOUNTING', ts: 38, tc: C.blue, lines: 5 }),
    P('magnifier', { x: 820, y: 520, s: 1.1, at: 'accounting' }),
    T('lands VERY differently', { x: 700, y: 120, size: 80, c: C.red, at: 'VERY' }),
    M({ x: 1550, y: 1040, s: 0.9, e: 'worried', pose: 'idle' }),
  ]);
  // L52 --------------------------------------------------------------
  S("And we've actually seen", [
    P('screen', { x: 760, y: 420, s: 1.2, text: 'RERUN:\n1999', size: 90 }),
    M({ x: 1550, y: 1040, s: 0.9, e: 'smug', pose: 'present' }),
  ]);
  // L53 --------------------------------------------------------------
  S('In 1999, Lucent', [
    T('1999', { x: 420, y: 200, size: 160, c: C.orange }),
    P('tower', { x: 900, y: 560, s: 1.2, w: 260, h: 420, label: 'LUCENT', lc: '#e74c3c', ltc: '#fff', c: '#6c5b7b', at: 'Lucent' }),
    P('server', { x: 1260, y: 640, s: 0.8, at: 'telecom' }),
    P('phone', { x: 520, y: 640, s: 0.8, at: 'telecom', scr: '#d0e8d0' }),
    T('#1 in North America', { x: 900, y: 120, size: 60, at: 'North America' }),
    M({ x: 1700, y: 1060, s: 0.7, e: 'low', pose: 'idle' }),
  ]);
  S('Its revenue hit', [
    N(0, 38, { x: 700, y: 400, size: 200, pre: '~$', suf: 'B', c: C.green }),
    T('revenue', { x: 700, y: 620, size: 80 }),
    M({ x: 1500, y: 1040, s: 0.95, e: 'surprised', pose: 'idle' }),
  ]);
  S('And just like Nvidia', [
    ...[0, 1, 2].map(i => K({ x: 300 + i * 300, look: [{ hat: 'cap', hatC: '#e74c3c', skin: 'a', shirt: '#f39c12' }, { hair: 'mohawk', hc: '#3498db', skin: 'c', shirt: '#1abc9c' }, { hair: 'ponytail', hc: '#6d4c41', skin: 'b', shirt: '#9b59b6' }][i], pose: 'shrug', e: 'worried', at: 'young' })),
    P('box', { x: 1250, y: 820, s: 1.2, text: 'GEAR', at: 'equipment' }),
    P('tag', { x: 1250, y: 560, s: 1.1, text: '$$$', at: 'equipment' }),
    T('young, fast-growing... broke', { x: 700, y: 150, size: 70, at: 'fast-growing' }),
    M({ x: 1700, y: 1080, s: 0.65, e: 'neutral', pose: 'idle' }),
  ]);
  // L54 --------------------------------------------------------------
  S('So Lucent lent them', [
    K({ x: 380, look: lucentExec, pose: 'give', e: 'happy', holdDraw: hold('moneybag', 0.5, 30, 0), name: 'LUCENT' }),
    K({ x: 850, look: { hat: 'cap', hatC: '#e74c3c', skin: 'a', shirt: '#f39c12' }, pose: 'cheer', e: 'happy', at: 0.3 }),
    K({ x: 1120, look: { hair: 'mohawk', hc: '#3498db', skin: 'c', shirt: '#1abc9c' }, pose: 'cheer', e: 'happy', at: 0.45 }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'unimpressed', pose: 'idle' }),
  ]);
  S('At the peak, Lucent', [
    Bars({ x: 740, y: 580, w: 1000, h: 480, max: 9, title: 'Customer financing (1999-2000)', bars: [{ label: 'Lucent', v: 8, txt: '~$8B', c: '#e74c3c' }, { label: 'Nortel', v: 3.1, txt: '$3.1B', c: '#3498db', at: 'Nortel' }, { label: 'Cisco', v: 2.4, txt: '$2.4B', c: '#16a085', at: 'Cisco' }] }),
    M({ x: 1700, y: 1060, s: 0.7, e: 'talk', pose: 'idle' }),
  ]);
  // L55 --------------------------------------------------------------
  S('On paper, it looked like genius', [
    P('paper', { x: 340, y: 440, s: 1.3, title: 'GENIUS\nPLAN', ts: 40, tc: C.green, lines: 3 }),
    T('customers get the gear  ✓', { x: 1000, y: 260, size: 58, c: C.ink, at: 'Your customers' }),
    T('record sales  ✓', { x: 1000, y: 380, size: 58, c: C.ink, at: 'record sales' }),
    T("everybody's happy  ✓", { x: 1000, y: 500, size: 58, c: C.ink, at: "everybody's happy" }),
    K({ x: 760, y: 1000, look: lucentExec, pose: 'celebrate', e: 'happy', at: "everybody's happy" }),
    K({ x: 1150, y: 1000, look: { hat: 'cap', hatC: '#e74c3c', skin: 'a', shirt: '#f39c12' }, pose: 'celebrate', e: 'happy', at: "everybody's happy" }),
    M({ x: 1720, y: 1070, s: 0.65, e: 'smug', pose: 'idle' }),
  ]);
  S('Right up until', [
    K({ x: 450, look: lucentExec, pose: 'idle', e: 'smile', in: 'none', acts: [{ at: 'paying it back', e: 'shocked', pose: 'panic' }] }),
    K({ x: 850, look: { hat: 'cap', hatC: '#e74c3c', skin: 'a', shirt: '#f39c12' }, pose: 'idle', e: 'smile', in: 'none', acts: [{ at: 'start paying', e: 'scared', pose: 'panic' }] }),
    P('receipt', { x: 1250, y: 450, s: 1.1, title: 'PAY IT BACK', rows: 5, total: 'DUE NOW', at: 'paying it back' }),
    M({ x: 1720, y: 1070, s: 0.65, e: 'low', pose: 'idle' }),
  ]);
  // L56 --------------------------------------------------------------
  S('One of those customers', [
    K({ x: 360, look: winstar, pose: 'cheer', e: 'happy', name: 'WINSTAR', at: 'Winstar' }),
    P('moneybag', { x: 700, y: 600, s: 1.0, text: '$2B', at: 'Lucent extended' }),
    T('from Lucent', { x: 700, y: 820, size: 54, at: 'Lucent extended' }),
    P('moneybag', { x: 1200, y: 640, s: 0.7, text: '$', at: 'Cisco' }),
    T('$500M from Cisco', { x: 1200, y: 820, size: 54, at: 'Cisco' }),
    M({ x: 1700, y: 1070, s: 0.7, e: 'neutral', pose: 'idle' }),
  ]);
  S('A finance professor', [
    D('eweek_vendor', { x: 780, w: 1300, view: [{ at: null, q: 'Vendor Financing Backfires', z: 1.25, dy: 330 }, { at: 'three hours', q: 'When finance professor Cecelia Ricci looked at start-up Winstar Communications balance sheet last year, it took her about three hours to decide.', z: 1.7 }],
      hl: [{ q: 'When finance professor Cecelia Ricci looked at start-up Winstar Communications balance sheet last year, it took her about three hours to decide.', at: 'finance professor', end: 'decide', c: 'y' },
        { q: '“This company has absolutely no chance of survival,”', at: 'absolutely', end: 'survival', c: 'o' }] }),
    K({ x: 1700, look: { hair: 'curly', hc: '#9e9e9e', skin: 'a', glasses: true, shirt: '#6a1b9a' }, pose: 'point', tx: 1200, ty: 500, e: 'neutral', name: 'PROFESSOR', s: 1.1, acts: [{ at: 'absolutely', e: 'unimpressed' }] }),
  ]);
  // L57 --------------------------------------------------------------
  S('In 2001, Winstar', [
    K({ x: 420, look: winstar, pose: 'sad', e: 'cry', name: 'WINSTAR' }),
    P('stamp', { x: 420, y: 560, s: 1.0, text: 'BANKRUPT', w: 380, at: 'bankrupt' }),
    P('gavel', { x: 1000, y: 520, s: 1.0, at: 'sued' }),
    T('sued Lucent\nfor $10B', { x: 1000, y: 200, size: 76, c: C.red, at: 'sued' }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'sad', pose: 'idle' }),
  ]);
  S('By 2002', [
    Chart({ x: 740, y: 520, w: 1000, h: 480, title: 'Lucent revenue', min: 0, max: 42, ats: [null, '69%'],
      pts: [['peak', 38, '~$38B', 0, -55, C.ink], ['2002', 11.8, '-69%', 0, -60]], c: C.red }),
    T('never recovered', { x: 1100, y: 160, size: 70, c: C.red, at: 'never' }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'sad', pose: 'sad' }),
  ]);
  // L58 --------------------------------------------------------------
  S('Now... Nvidia is NOT Lucent', [
    P('badge', { x: 430, y: 420, s: 1.3, text: 'NVIDIA', c: '#76b900', tc: '#fff' }),
    T('≠', { x: 760, y: 420, size: 200, c: C.red, at: 'NOT' }),
    P('badge', { x: 1100, y: 420, s: 1.3, text: 'LUCENT', c: '#e74c3c', tc: '#fff', at: 'Lucent' }),
    M({ x: 1650, y: 1040, s: 0.85, e: 'determined', pose: 'stop' }),
  ]);
  S("It's far more profitable", [
    P('scale', { x: 760, y: 520, s: 1.3, l: 'NVIDIA', r: 'Lucent', tilt: -0.3 }),
    T('far more profitable', { x: 760, y: 140, size: 80, c: C.green, at: 'profitable' }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'smile', pose: 'idle' }),
  ]);
  S("But here's the comparison", [
    T('the comparison\nthat matters', { x: 560, y: 420, size: 90, until: 'fifth' }),
    P('pie', { x: 560, y: 470, s: 1.5, f: 0.2, c: '#e74c3c', at: 'fifth' }),
    T("Lucent's financing\n≈ 1/5 of a year's revenue", { x: 560, y: 160, size: 60, at: 'fifth' }),
    M({ x: 1450, y: 1040, s: 0.95, e: 'talkSerious', pose: 'present' }),
  ]);
  S("Nvidia's guarantees alone", [
    Bars({ x: 720, y: 570, w: 900, h: 480, max: 125, bars: [{ label: 'Guarantees', v: 118, txt: '$118B', c: C.red }, { label: 'Record quarter', v: 115.8, txt: '$115.8B', c: C.green, at: 'record quarter' }] }),
    T('BIGGER', { x: 1330, y: 260, size: 120, c: C.red, at: 'bigger', rot: 0.07 }),
    M({ x: 1650, y: 1040, s: 0.85, e: 'shocked', pose: 'panic', at: 'ENTIRE' }),
  ]);
  // L59 --------------------------------------------------------------
  S("And Nvidia can't easily slow down", [
    nv({ x: 700, pose: 'run', e: 'scared' }),
    ...[0, 1, 2].map(i => P('contract', { x: 300 - i * 30, y: 450 + i * 120, s: 0.6, rot: -0.2 + i * 0.2, at: 'promises', vx: 40 })),
    T('promises of its own', { x: 760, y: 150, size: 80, at: 'promises' }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'worried', pose: 'idle' }),
  ]);
  // L60 --------------------------------------------------------------
  S('In just one quarter', [
    D('cfo_p3', { x: 800, w: 1300, view: [{ at: null, q: 'Our supply commitments increased from $279 billion last quarter to $390 billion, primarily related to the multi-year procurement of memory supply.', z: 1.8 }],
      hl: [{ q: 'Our supply commitments increased from $279 billion last quarter to $390 billion,', at: 'committed', end: '390 billion', c: 'y' }, { q: 'primarily related to the multi-year procurement of memory supply.', at: 'mostly', end: 'memory deals', c: 'o' }] }),
    M({ x: 1720, y: 1130, s: 0.85, rot: -0.1, e: 'shocked', pose: 'point', tx: 1100, ty: 560 }),
  ]);
  S('Its stockpile', [
    P('box', { x: 330, y: 760, s: 1.1, text: '$3.8B', size: 32 }),
    T('January', { x: 330, y: 930, size: 54 }),
    ...[0, 1, 2, 3].map(i => P('box', { x: 900 + (i % 2) * 200, y: 760 - Math.floor(i / 2) * 150, s: 1.1, text: i === 3 ? '$15.8B' : '', size: 32, at: { p: '15.8', d: i * 0.12 } })),
    T('October', { x: 1000, y: 930, size: 54, at: '15.8' }),
    T('x4', { x: 1000, y: 300, size: 170, c: C.red, at: 'FOUR', rot: 0.08 }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'surprised', pose: 'idle' }),
  ]);
  S('And memory has gotten', [
    P('ram', { x: 640, y: 520, s: 1.6, text: 'MEMORY' }),
    P('tag', { x: 1050, y: 320, s: 1.2, text: '$$$$', at: 'expensive' }),
    P('zig', { x: 1100, y: 640, s: 0.8, at: 'expensive' }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'worried', pose: 'idle' }),
  ]);
  S('Nvidia expects its gross margin', [
    D('nv_q3', { x: 800, w: 1300, view: [{ at: null, q: 'GAAP and non-GAAP gross margins are expected to be between 71.0% and 72.0%.', z: 1.9 }],
      hl: [{ q: 'GAAP and non-GAAP gross margins are expected to be between 71.0% and 72.0%.', at: 'gross margin', end: '71%', c: 'o' }] }),
    T('75% → 71%', { x: 1550, y: 250, size: 90, c: C.red, at: '75%' }),
    M({ x: 1720, y: 1130, s: 0.85, rot: -0.1, e: 'worried', pose: 'idle' }),
  ]);
  // L61 --------------------------------------------------------------
  S('Those supplier contracts', [
    P('factory', { x: 420, y: 520, s: 1.0, label: 'SUPPLIERS' }),
    P('contract', { x: 860, y: 460, s: 1.0 }),
    P('stamp', { x: 860, y: 520, s: 0.8, text: 'MUST PAY', w: 320, at: "don't care" }),
    P('loan', { x: 1250, y: 460, s: 0.9, at: 'loans' }),
    T('?', { x: 1250, y: 220, size: 150, c: C.blue, at: 'loans' }),
    M({ x: 1700, y: 1070, s: 0.7, e: 'fear', pose: 'idle' }),
  ]);
  S("But some of Nvidia's own deals", [
    D('cfo_p3', { x: 800, w: 1300, view: [{ at: null, q: 'commitments take effect only if the neoclouds secure financing to purchase the data center', z: 1.9 }],
      hl: [{ q: 'commitments take effect only if the neoclouds secure financing', at: 'take effect', end: 'financing', c: 'p' }] }),
    T('$32B', { x: 1760, y: 170, size: 110, c: C.red, at: '32' }),
    M({ x: 1720, y: 1130, s: 0.85, rot: -0.1, e: 'fear', pose: 'point', tx: 1100, ty: 560 }),
  ]);
  // L62 --------------------------------------------------------------
  S('So what we have is', [
    V.Draw((ctx, lt, el, t) => {
      const pts = { nv: [760, 520], sup: [330, 250], cus: [1190, 250], len: [760, 880] };
      const pop = (at) => V.ease.back(V.clamp((t - at) / 0.3));
      const place = (k, at, fn) => { if (t < at) return; const s2 = pop(at); ctx.save(); ctx.translate(pts[k][0], pts[k][1]); ctx.scale(s2, s2); fn(); ctx.restore(); };
      place('nv', el.t0, () => { ctx.save(); ctx.scale(0.75, 0.75); V.PROPS.chip(ctx, { seed: 2, label: 'NVIDIA', t }); ctx.restore(); });
      place('sup', el._a, () => { ctx.save(); ctx.scale(0.5, 0.5); V.PROPS.factory(ctx, { seed: 2, t }); ctx.restore(); V.txt(ctx, 'must pay suppliers\nno matter what', 0, 150, { size: 40, font: V.F.bold, weight: 700, stroke: '#fff', sw: 8 }); });
      place('cus', el._b, () => { ctx.save(); ctx.scale(0.55, 0.55); V.PROPS.datacenter(ctx, { seed: 2, t }); ctx.restore(); V.txt(ctx, 'customers pay only\nif someone lends', 0, 150, { size: 40, font: V.F.bold, weight: 700, stroke: '#fff', sw: 8 }); });
      place('len', el._c, () => { ctx.save(); ctx.scale(0.45, 0.45); V.PROPS.bank(ctx, { seed: 2, label: 'LENDERS' }); ctx.restore(); V.txt(ctx, 'lend only if Nvidia\ncovers the risk', 330, 0, { size: 40, font: V.F.bold, weight: 700, stroke: '#fff', sw: 8, align: 'left' }); });
      const arr = (a, b, at, c) => { if (t < at) return; V.arrow(ctx, [a, [(a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.15, (a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.15], b], { c, w: 8, p: V.clamp((t - at) / 0.4), smooth: 2, step: 0, j: 0 }); };
      arr([640, 450], [450, 320], el._a + 0.2, C.red);
      arr([1060, 300], [880, 440], el._b + 0.3, C.green);
      arr([870, 800], [1130, 360], el._c + 0.3, C.blue);
      arr([700, 780], [700, 620], el._c + 0.8, C.red);
    }, { at: 0 }),
  ]);
  { const sh = V.shots[V.shots.length - 1]; const el = sh.rawEls[0]; const orig = el.build; el.build = function (R, shot) { const e = orig.call(this, R, shot); e._a = R.t('pay for its parts'); e._b = R.t('selling to customers'); e._c = R.t('and lenders'); return e; }; }
  // L63 --------------------------------------------------------------
  S("That's the crack", [
    P('chip', { x: 760, y: 480, s: 1.8, label: 'NVIDIA' }),
    P('crack', { x: 760, y: 480, s: 1.1, w: 14, at: 0.05 }),
    M({ x: 1500, y: 1040, s: 0.95, e: 'determined', pose: 'point', tx: 900, ty: 480 }),
  ]);
  // L64 --------------------------------------------------------------
  S('And you can see it', [
    P('magnifier', { x: 760, y: 450, s: 1.3 }),
    T('the numbers', { x: 760, y: 150, size: 90, at: 'numbers' }),
    M({ x: 1450, y: 1040, s: 0.95, e: 'talkSerious', pose: 'point', tx: 800, ty: 450 }),
  ]);
  S('On November 20th, Nvidia closed', [
    P('weeks', { x: 760, y: 470, s: 1.2, n: 7, at: 'seventh', gap: 0.2 }),
    T('7 losing weeks in a row', { x: 760, y: 150, size: 80, c: C.red, at: 'seventh' }),
    T('longest since 2008', { x: 760, y: 820, size: 70, at: '2008' }),
    M({ x: 1680, y: 1050, s: 0.75, e: 'shocked', pose: 'idle' }),
  ]);
  S('Chip stocks had', [
    ...[0, 1, 2, 3, 4].map(i => P('chip', { x: 250 + i * 270, y: 200 + (i % 2) * 90, s: 0.55, vy: 160 + i * 30, rotv: (i % 2 ? 1 : -1) * 0.8, at: i * 0.1 })),
    T('worst week since 2001', { x: 760, y: 820, size: 80, c: C.red, at: 'worst week' }),
    M({ x: 1680, y: 1050, s: 0.75, e: 'fear', pose: 'panic' }),
  ]);
  S('And that day, the Nasdaq', [
    P('ticker', { x: 640, y: 360, s: 1.5, sym: 'NASDAQ', pct: '5%+', at: 0 }),
    P('stamp', { x: 640, y: 700, s: 1.0, text: '2026 GAINS: GONE', w: 620, size: 60, at: 'wiping out' }),
    M({ x: 1500, y: 1040, s: 0.95, e: 'shocked', pose: 'panic' }),
  ]);
  // L65 --------------------------------------------------------------
  S('Then the CEO came back', [
    P('podium', { x: 520, y: 810, s: 1.0, text: 'CEO' }),
    K({ x: 520, y: 690, s: 1.0, look: L.jensen, pose: 'wave', e: 'smile', name: 'JENSEN', in: 'up', inDist: 500 }),
    P('ticker', { x: 1150, y: 380, s: 1.2, sym: 'NVDA', pct: '37%', price: 'vs. record', at: 'still ended' }),
    M({ x: 1680, y: 1050, s: 0.75, e: 'unimpressed', pose: 'cross' }),
  ]);
  // L66 --------------------------------------------------------------
  S('Because bringing back', [
    P('podium', { x: 420, y: 810, s: 1.0, text: 'CEO' }),
    K({ x: 420, y: 690, s: 1.0, look: L.jensen, pose: 'shrug', e: 'worried', name: 'JENSEN', in: 'none' }),
    P('door', { x: 1300, y: 720, s: 1.1, text: 'EXIT' }),
    K({ x: 820, look: { hat: 'tophat', hair: 'bald', mus: true, suit: '#1c1c1c', tie: '#b3262b', skin: 'a' }, pose: 'run', e: 'neutral', name: 'LENDERS', in: 'none', acts: [{ at: 0.1, x: 1250, md: 2.0 }] }),
    M({ x: 1720, y: 1070, s: 0.65, e: 'low', pose: 'idle' }),
  ]);
  // L67 --------------------------------------------------------------
  S('And this matters even', [
    K({ x: 700, look: { hair: 'spiky', skin: 'b', shirt: '#3498db' }, pose: 'shrug', e: 'confused', name: 'YOU' }),
    P('bubble', { x: 1050, y: 260, s: 1.0, w: 460, text: "I don't own\nany Nvidia...", size: 50, at: 'never bought' }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'smug', pose: 'idle' }),
  ]);
  S('If you own an index fund', [
    P('box', { x: 450, y: 520, s: 1.8, text: 'INDEX FUND', size: 26 }),
    P('piggy', { x: 1000, y: 520, s: 1.2, at: 'retirement' }),
    P('chip', { x: 450, y: 330, s: 0.45, at: 'own Nvidia' }),
    P('chip', { x: 1000, y: 330, s: 0.45, at: 'own Nvidia' }),
    T('...you own Nvidia', { x: 740, y: 140, size: 80, c: C.green, at: 'own Nvidia' }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'smug', pose: 'point', tx: 1000, ty: 500 }),
  ]);
  S('On November 5th, it was', [
    P('badge', { x: 520, y: 380, s: 1.3, text: 'S&P 500', c: '#e8f0ff', tc: '#1d3f8c' }),
    P('chain', { x: 820, y: 620, s: 1.3, text: 'NVDA' }),
    T('biggest drag', { x: 760, y: 150, size: 90, c: C.red, at: 'biggest drag' }),
    M({ x: 1550, y: 1040, s: 0.9, e: 'worried', pose: 'idle' }),
  ]);
  S('And by November 20th', [
    Bars({ x: 720, y: 330, w: 800, h: 360, max: 20, bars: [{ label: '', v: -12, txt: '-12%', c: C.red, at: '12%' }, { label: '', v: -18, txt: '-18%', c: C.dred, at: '18%' }] }),
    T('S&P 500', { x: 520, y: 200, size: 60, at: 'S&P' }),
    T('Nasdaq', { x: 920, y: 200, size: 60, at: 'Nasdaq' }),
    T('from their peaks', { x: 720, y: 900, size: 54, at: 'peak' }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'worried', pose: 'idle' }),
  ]);
  S('When the AI trade cracks', [
    P('crack', { x: 760, y: 450, s: 1.2, at: 'cracks' }),
    ...[0, 1, 2, 3].map(i => P('paper', { x: 300 + i * 320, y: 300, s: 0.6, title: 'PORTFOLIO', ts: 24, lines: 3, vy: 220, g: 260, rotv: (i % 2 ? 0.7 : -0.7), at: { p: "everyone's", d: i * 0.1 } })),
    K({ x: 1200, look: { hair: 'spiky', skin: 'b', shirt: '#3498db' }, pose: 'panic', e: 'cry', name: 'YOU', at: 'portfolio' }),
    M({ x: 1700, y: 1070, s: 0.7, e: 'sad', pose: 'idle' }),
  ]);
  // L68 --------------------------------------------------------------
  S("Nvidia didn't prove", [
    T('"AI is fake"', { x: 700, y: 380, size: 140 }),
    P('cross', { x: 700, y: 380, s: 1.6, at: 'fake' }),
    M({ x: 1500, y: 1040, s: 0.95, e: 'neutral', pose: 'stop' }),
  ]);
  S('People want these chips', [
    P('factory', { x: 1100, y: 500, s: 1.1, label: "can't build fast enough" }),
    ...[0, 1, 2].map(i => K({ x: 250 + i * 230, look: [{ hair: 'spiky', skin: 'a', shirt: '#e74c3c' }, { hair: 'long', hc: '#6d4c41', skin: 'c', shirt: '#27ae60' }, { hat: 'cap', hatC: '#f39c12', skin: 'e', shirt: '#2980b9' }][i], pose: 'cheer', e: 'happy', at: i * 0.1 })),
    M({ x: 1700, y: 1070, s: 0.65, e: 'smile', pose: 'idle' }),
  ]);
  S('The question was never', [
    T('Do people WANT them?', { x: 700, y: 400, size: 100 }),
    P('cross', { x: 700, y: 400, s: 1.8, at: 'WANT' }),
    M({ x: 1500, y: 1040, s: 0.95, e: 'talkSerious', pose: 'present' }),
  ]);
  // L69 --------------------------------------------------------------
  S("The question is who's paying", [
    T("WHO'S PAYING?", { x: 760, y: 400, size: 170, c: C.red }),
    P('tvq', { x: 300, y: 720, s: 0.7, at: 'paying' }),
    P('tvq', { x: 1220, y: 720, s: 0.7, at: 'paying' }),
    M({ x: 1600, y: 1040, s: 0.85, e: 'confused', pose: 'shrug' }),
  ]);
  // L70 --------------------------------------------------------------
  S('And for the fastest-growing', [
    K({ x: 280, look: L.neo1, pose: 'run', e: 'happy', name: 'NEOCLOUDS' }),
    K({ x: 560, look: L.openai, pose: 'run', e: 'happy', name: 'AI LABS' }),
    nv({ x: 1050, pose: 'shrug', e: 'worried', at: 'Nvidia' }),
    T('Nvidia.', { x: 1050, y: 160, size: 120, c: '#4a7a00', at: 'Nvidia' }),
    M({ x: 1650, y: 1040, s: 0.8, e: 'determined', pose: 'point', tx: 1050, ty: 500, at: 0, acts: [{ at: 'honest answer', pose: 'point' }] }),
  ]);
  // L71 --------------------------------------------------------------
  S('The company selling the shovels', [
    nv({ x: 420, pose: 'give', e: 'happy', holdDraw: hold('shovel', 0.45, 20, -40) }),
    ...[0, 1].map(i => K({ x: 820 + i * 300, look: miner(i), pose: 'cheer', e: 'happy', at: 'gold rush' })),
    P('gold', { x: 1350, y: 900, s: 1.0, at: 'gold rush' }),
    T('THE AI GOLD RUSH', { x: 860, y: 140, size: 80, c: '#b8860b', at: 'gold rush' }),
    M({ x: 1730, y: 1080, s: 0.6, e: 'amused', pose: 'idle' }),
  ]);
  S('is now lending the miners', [
    nv({ x: 420, pose: 'give', e: 'happy', holdDraw: hold('moneybag', 0.5, 30, 0) }),
    K({ x: 900, look: miner(2), pose: 'cheer', e: 'happy' }),
    T('lends them the money', { x: 700, y: 150, size: 76, c: C.green }),
    M({ x: 1650, y: 1040, s: 0.75, e: 'unimpressed', pose: 'idle' }),
  ]);
  S('co-signing the leases', [
    P('land', { x: 700, y: 650, s: 1.4, label: 'LEASED' }),
    P('contract', { x: 1180, y: 380, s: 0.9 }),
    nv({ x: 300, pose: 'give', e: 'smile', holdDraw: hold('contract', 0.3, 20, -20) }),
    T('co-signs their leases', { x: 760, y: 150, size: 76, c: C.blue }),
    M({ x: 1650, y: 1040, s: 0.75, e: 'unimpressed', pose: 'idle' }),
  ]);
  S('and buying shares', [
    P('mine', { x: 760, y: 560, s: 1.3, label: 'THEIR MINE' }),
    P('paper', { x: 1250, y: 420, s: 0.9, title: 'SHARES', tc: C.blue, lines: 3, at: 'shares' }),
    nv({ x: 280, pose: 'holdUp', e: 'smile', holdDraw: hold('cash', 0.3, 10, -20) }),
    M({ x: 1700, y: 1070, s: 0.7, e: 'unimpressed', pose: 'cross' }),
  ]);
  S('And when Wall Street', [
    nv({ x: 380, pose: 'give', e: 'worried', holdDraw: hold('bomb', 0.45, 40, -10) }),
    K({ x: 950, look: { hat: 'tophat', hair: 'bald', mus: true, suit: '#1c1c1c', tie: '#b3262b', skin: 'a' }, pose: 'stop', e: 'smug', name: 'WALL STREET' }),
    P('bubble', { x: 1250, y: 260, s: 1.0, text: 'No thanks.', size: 60, at: 'no thanks' }),
    M({ x: 1700, y: 1070, s: 0.7, e: 'low', pose: 'idle' }),
  ]);
  // L72 --------------------------------------------------------------
  S('A boom that needs', [
    P('boom', { x: 700, y: 440, s: 1.8, text: 'BOOM', size: 80 }),
    P('receipt', { x: 700, y: 480, s: 1.4, title: 'TAB', rows: 6, total: 'UNPAID', at: "It's a tab" }),
    M({ x: 1500, y: 1040, s: 0.95, e: 'low', pose: 'idle', acts: [{ at: "It's a tab", pose: 'point', tx: 900, ty: 480 }] }),
  ]);
  // L73 --------------------------------------------------------------
  S('And sooner or later', [
    P('receipt', { x: 640, y: 470, s: 1.6, title: 'THE TAB', rows: 6, vals: ['$$$', '$$$', '$$$', '$$$', '$$$', '$$$'], total: 'TOTAL: ???' }),
    T('somebody has to pay', { x: 640, y: 100, size: 76, c: C.red, at: 'somebody' }),
    M({ x: 1450, y: 1040, s: 1.0, e: 'talkSerious', pose: 'point', tx: 1460, ty: 1300, acts: [{ at: 'pay the tab', e: 'determined' }] }),
  ]);
};
