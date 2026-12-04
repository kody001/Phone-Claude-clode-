// Section B (2:50 - 6:40): living with Ivy, the doorframe hug, twin detective,
// the gaming Saturday, the guitar song.
TL.add(function (T) {
  const { C, Z, at, say, spec } = T;
  const TVQ = [[-4.13, 1.715, 4.37], [-2.67, 1.715, 4.37], [-2.67, 0.885, 4.37], [-4.13, 0.885, 4.37]];
  const SEAT = { L: [-4.15, -3.45], M: [-3.4, -3.45], R: [-2.65, -3.45] };
  const couch = (pos, o) => Object.assign({ w: SEAT[pos], sit: 0.46 }, o);
  const pad = (o) => Object.assign({ hold: { l: 'controller', r: 'controller' }, armL: 'game', armR: 'game' }, o);

  // ------------------------------------------------------------ Ivy didn't hate you
  const DAY = T.stage('apartment.day', { you: null, ava: null, ivy: null }, { dust: 0.6 });
  DAY(170.18, 'couch', C('ivy', 'ms', { move: 'in', sitting: true }), {
    ivy: couch('R', { hold: { r: 'phoneLook' }, armR: 'holdUp', expr: 'smirk', face: -0.2 }),
  });
  DAY(172.62, 'couch', C('ivy', 'cu', { move: 'in', amt: 0.1 }), {
    ivy: couch('R', { hold: { r: 'phoneLook' }, armR: 'holdUp', expr: 'laugh', face: -0.3, fx: ['sparkle'] }),
  });
  DAY(175.38, 'wide', Z(1.25, 0.5, 0.55, { move: 'in' }), {
    you: { w: [2.95, 1.05], sit: 0.47, expr: 'happy', look: 'ava' },
    ava: { w: [3.85, 1.05], sit: 0.47, expr: 'happy', look: 'you' },
    ivy: { w: [2.3, 0.2], expr: 'smirk', hold: { r: 'mug' }, armR: 'holdUp', look: 'you' },
  }, { ov: [{ type: 'pill', text: 'A FEW WEEKS LATER', until: 3.5 }] });
  // dinner
  const EVE = T.stage('apartment.evening', { you: null, ava: null, ivy: null }, { dust: 0.5, light: 'warm' });
  EVE(179.4, 'table', C(['you', 'ava'], 'ms', { move: 'in', sitting: true }), {
    ava: { w: [2.95, 1.05], sit: 0.47, expr: 'happy', look: 'you' },
    you: { w: [3.85, 1.05], sit: 0.47, expr: 'smile', look: 'ava' },
    ivy: { w: [2.1, 1.75], expr: 'smirk', armL: 'cross', armR: 'cross', look: 'you' },
  }, { props: [{ type: 'pizza', w: [3.4, 0.79, 1.7], s: 0.9, layer: 'front' }] });
  // movies
  const NIGHT = T.stage('apartment.night', { you: null, ava: null, ivy: null }, { dust: 0.4 });
  NIGHT(182.06, 'tv', Z(1.15, 0.5, 0.5, { move: 'in' }), {
    you: couch('L', { back: true }), ava: couch('M', { back: true, tilt: 8 }),
  }, { screen: { quad: TVQ, kind: 'movie' } });
  NIGHT(at('always', 184), 'couch', C(['you', 'ava', 'ivy'], 'ms', { move: 'in', sitting: true }), {
    you: couch('L', { expr: 'smile', face: 0.1 }), ava: couch('M', { expr: 'happy', tilt: -6 }),
    ivy: { w: [-2.8, -4.25], clipAbove: [-3.4, 0.96, -3.93], expr: 'smug', armL: 'hip', look: 'you', showAt: 0.6 },
  });
  // burnt garlic bread
  EVE(187.92, 'kitchen', C('you', 'ms', { move: 'in', shake: 0.5 }), {
    you: { w: [2.25, -1.0], front: true, expr: 'shocked', armL: 'hold', armR: 'hold', fx: ['sweat'], look: [3.0, -1.8] },
    ivy: { w: [3.9, -2.7], expr: 'smirk', armL: 'cross', armR: 'cross', look: 'you' },
  }, { props: [{ type: 'garlicBread', w: [2.9, 0.93, -1.7], s: 1.4, layer: 'front' }] });
  say('ivy', at('wow', 189), 192.7);
  EVE(at('wow', 189), 'kitchen', C('ivy', 'mcu', { move: 'in' }), {
    you: { w: [2.25, -1.0], front: true, expr: 'embarrassed', fx: ['sweat'], look: 'ivy' },
    ivy: { w: [3.9, -2.7], expr: 'smirk', armL: 'cross', armR: 'point', look: 'you' },
  }, { props: [{ type: 'garlicBread', w: [2.9, 0.93, -1.7], s: 1.4, layer: 'front' }] });
  // racing game
  NIGHT(192.8, 'tv', Z(1.12, 0.5, 0.52, { move: 'in' }), {
    you: couch('L', pad({ back: true, lean: 10 })), ivy: couch('R', pad({ back: true })),
  }, { screen: { quad: TVQ, kind: 'race' } });
  say('ivy', at('do', 195), 201.3);
  NIGHT(at('do', 195), 'couch', C('ivy', 'mcu', { move: 'in', sitting: true }), {
    you: couch('L', pad({ expr: 'angry', fx: ['anger'] })), ivy: couch('R', pad({ expr: 'smug', look: 'you' })),
  });
  NIGHT(at('okay', 199), 'couch', C(['you', 'ivy'], 'ms', { move: 'in', sitting: true }), {
    you: couch('L', pad({ expr: 'annoyed', look: 'ivy' })), ivy: couch('R', pad({ expr: 'happy', look: 'you', armL: 'gesture' })),
  });
  // hey boyfriend
  const FO = T.stage('apartment.frontopen', { you: null, ava: null, ivy: null }, { dust: 0.6 });
  FO(201.46, 'door', C('you', 'fs', { move: 'in' }), {
    you: { w: [7.2, 0.0], walk: { w: [5.9, 0.5], t0: 0.3, t1: 2.8 }, face: -0.5, expr: 'happy', armR: [[0, null], [2.8, 'wave']] },
  });
  DAY(at('greeted', 203), 'kitchen', C('ivy', 'ms', { move: 'in' }), {
    ivy: { w: [3.6, -2.7], hold: { r: 'mug' }, armR: 'holdUp', expr: 'smirk', face: -0.3 },
  });
  say('ivy', 206.86, at('never', 207.5));
  DAY(206.86, 'kitchen', C('ivy', 'mcu', { move: 'in' }), {
    ivy: { w: [3.6, -2.7], hold: { r: 'mug' }, armR: 'holdUp', armL: 'wave', expr: 'smirk', face: -0.3 },
  });
  DAY(at('never', 207.5), 'couch', C('ivy', 'ms', { move: 'in', sitting: true }), {
    ivy: couch('R', { hold: { r: 'phoneLook' }, armR: 'holdUp', armL: 'wave', expr: 'bored', face: 0.1 }),
  }, { ov: [{ type: 'label', text: '"BOYFRIEND"', until: 3 }] });
  say('you', 211.06, 212.7);
  DAY(211.06, 'couch', C('you', 'mcu', { move: 'in' }), {
    you: { w: [-1.9, -2.4], expr: 'annoyed', armL: 'hip', armR: 'open', look: 'ivy' },
    ivy: couch('R', { hold: { r: 'phoneLook' }, armR: 'holdUp', expr: 'bored' }),
  });
  say('ivy', 212.78, 214.3);
  DAY(212.78, 'couch', C('ivy', 'cu', { move: 'in' }), {
    you: { w: [-1.9, -2.4], expr: 'annoyed', look: 'ivy' },
    ivy: couch('R', { hold: { r: 'phoneLook' }, armR: 'holdUp', expr: 'bored', eyesClosed: [[0, false], [0.9, true], [1.3, false]] }),
  });
  DAY(214.42, 'kitchen', C('ava', 'mcu', { move: 'in' }), {
    ava: { w: [3.2, -2.7], expr: 'laugh', eyesClosed: true, fx: ['pop'] },
  });
  DAY(216.24, 'kitchen', C(['you', 'ava', 'ivy'], 'ms', { move: 'in' }), {
    you: { w: [2.3, -2.75], expr: 'smile', look: 'ava' },
    ava: { w: [3.2, -2.7], expr: 'love', fx: ['hearts'], armL: 'open', armR: 'open' },
    ivy: { w: [4.1, -2.75], expr: 'smirk', look: 'ava', hold: { r: 'mug' }, armR: 'holdUp' },
  });
  DAY(219.66, 'kitchen', C(['you', 'ivy'], 'ms', { move: 'in', amt: 0.1 }), {
    you: { w: [2.3, -2.75], expr: 'annoyed', look: 'ivy', fx: ['anger'] },
    ava: { w: [3.2, -2.7], expr: 'happy', fx: ['hearts'] },
    ivy: { w: [4.1, -2.75], expr: 'smug', look: 'you', hold: { r: 'mug' }, armR: 'holdUp' },
  });
  // the morning she got you again
  DAY(at('and', 220.5), 'door', Z(1.25, 0.45, 0.5, { move: 'in', amt: 0.12 }), {}, { ov: [{ type: 'pill', text: '8:15 AM', until: 3 }] });
  DAY(224.58, 'door', Z(1.6, 0.42, 0.5, { move: 'in', amt: 0.1, shake: 0.25 }), {}, { ov: [{ type: 'label', text: 'KNOCK KNOCK', at: 0.6, until: 2.6 }] });
  const PJ = { spec: spec.ivyPJ, expr: 'smile' };
  FO(228.26, 'door', C(['you', 'ivy'], 'fs', { move: 'in' }), {
    you: { w: [6.95, -0.1], hold: { l: 'box' }, armL: 'hold', expr: 'happy', look: 'ivy' },
    ivy: Object.assign({ w: [6.1, 1.3], look: 'you' }, PJ),
  });
  FO(230.5, 'door', C('ivy', 'mcu', { move: 'in', dy: -0.02 }), { ivy: Object.assign({ w: [6.1, 1.3], look: 'you' }, PJ), you: { w: [6.95, -0.1], look: 'ivy' } });
  FO(231.64, 'door', C('ivy', 'ms', { move: 'in' }), { ivy: Object.assign({ w: [6.1, 1.3], look: 'you' }, PJ), you: { w: [6.95, -0.1], look: 'ivy' } });
  FO(232.98, 'door', C('ivy', 'fs', { move: 'down', part: 'feet' }), { ivy: Object.assign({ w: [6.1, 1.3], look: 'you' }, PJ), you: { w: [6.95, -0.1], look: 'ivy' } });
  say('ivy', 234.8, at('she', 235.6));
  FO(234.8, 'door', C('ivy', 'mcu', { move: 'in' }), {
    you: { w: [6.95, -0.1], hold: { l: 'box' }, armL: 'hold', expr: 'happy', look: 'ivy' },
    ivy: Object.assign({ w: [6.1, 1.3], look: 'you', armR: 'wave' }, PJ, { expr: 'happy' }),
  });
  // the hug... and the door frame
  FO(237.06, 'door', C(['you', 'ivy'], 'fs', { move: 'in', amt: 0.04 }), {
    you: { w: [6.95, -0.1], walk: { w: [6.6, 0.45], t0: 1.6, t1: 2.6 }, hold: { l: 'box' }, expr: [[0, 'happy'], [2.6, 'shocked']], eyesClosed: [[0, false], [1.2, true], [2.6, false]], armR: [[0, 'down'], [1.0, 'hugOpen'], [2.6, 'hugWrap']], lean: [[0, 0], [1.6, -10]], look: 'ivy' },
    ivy: Object.assign({ w: [6.1, 1.3], walk: { w: [5.5, 1.75], t0: 1.7, t1: 2.2 }, look: 'you' }, PJ, { expr: [[0, 'happy'], [1.8, 'smug']] }),
  });
  FO(at('hugging', 240), 'door', C('you', 'mcu', { move: 'in', amt: 0.1, shake: 0.6 }), {
    you: { w: [6.6, 0.45], hold: { l: 'box' }, expr: 'shocked', armR: 'hugWrap', lean: -10, face: -0.3, fx: ['excl'] },
    ivy: Object.assign({ w: [5.5, 1.75], look: 'you' }, PJ, { expr: 'laugh' }),
  });
  say('ivy', 243.46, 245.2);
  FO(243.46, 'door', C('ivy', 'mcu', { move: 'in' }), {
    you: { w: [6.6, 0.45], hold: { l: 'box' }, expr: 'deadpan', armR: 'hugWrap', lean: -10, face: -0.3 },
    ivy: Object.assign({ w: [5.5, 1.75], look: 'you', armL: 'hip', armR: 'pointUp' }, PJ, { expr: 'smug' }),
  });
  say('ava', at('ivy', 247), 250.7);
  FO(245.32, 'kitchen', C('ava', 'ms', { move: 'in', shake: 0.5 }), {
    ava: { w: [3.6, -2.7], spec: spec.avaPJ, expr: 'angry', armL: 'hip', armR: 'point', face: 0.5, fx: ['anger'] },
  }, { ov: [{ type: 'label', text: 'THE REAL AVA', until: 2 }] });
  FO(250.82, 'door', C(['you', 'ivy'], 'ms', { move: 'in' }), {
    you: { w: [6.75, 0.2], hold: { l: 'box', r: 'box' }, armL: 'hold', armR: 'hold', expr: 'deadpan', fx: ['gloom'], face: -0.2 },
    ivy: Object.assign({ w: [5.5, 1.75], look: 'you' }, PJ, { expr: 'laugh' }),
  });
  FO(at('dignity', 253), 'door', C('you', 'cu', { move: 'in', amt: 0.1 }), {
    you: { w: [6.75, 0.2], hold: { l: 'box', r: 'box' }, armL: 'hold', armR: 'hold', expr: 'sad', fx: ['gloom'], face: -0.2 },
  });

  // ------------------------------------------------------------ twin detective
  DAY(256.68, 'hall', C('you', 'mcu', { move: 'in' }), { you: { w: [1.8, -2.6], expr: 'determined', armR: 'fist', face: 0.1 } });
  DAY(259.76, 'hall', C('you', 'cu', { move: 'in', amt: 0.12 }), { you: { w: [1.8, -2.6], expr: 'determined', armR: 'fist', face: 0.1, fx: ['sparkle'] } });
  DAY(262.24, 'hall', C('you', 'mcu', { move: 'left' }), { you: { w: [1.8, -2.6], expr: 'suspicious', armL: 'chin', face: 0.3 } });
  DAY(at('real', 263.5), 'hall', C('you', 'ecu', { move: 'in', amt: 0.12 }), { you: { w: [1.8, -2.6], expr: 'suspicious', armL: 'chin', face: 0.3 } });
  const tw = (t, a, i, lab) => T.shot({
    t, split: [
      { v: 'apartment.day.kitchen', cam: C('ava', 'mcu', { move: 'in' }), chars: [Object.assign({ id: 'ava', w: [3.2, -2.7], face: 0.1 }, a)] },
      { v: 'apartment.day.couch', cam: C('ivy', 'mcu', { move: 'in', sitting: true }), chars: [Object.assign({ id: 'ivy', w: SEAT.M, sit: 0.46, face: -0.1 }, i)] },
    ], labels: lab || ['AVA', 'IVY'],
  });
  tw(266.56, { expr: 'laugh', eyesClosed: true, fx: ['pop'] }, { expr: 'neutral' });
  tw(269.44, { expr: 'laugh', eyesClosed: true }, { expr: 'deadpan', fx: ['question'] });
  say('ava', at('sunshine', 270.8), 272.2);
  tw(270.44, { expr: 'happy', armR: 'wave', talk: true }, { expr: 'bored' });
  say('ivy', at('boyfriend', 272.5), 273.9);
  tw(272.28, { expr: 'smile' }, { expr: 'smirk', armL: 'wave' });
  // fries
  const DT = T.stage('apartment.day', {
    you: { w: [3.85, 1.05], sit: 0.47, expr: 'neutral', look: 'ava' },
    ava: { w: [2.95, 1.05], sit: 0.47, expr: 'smile', look: 'you' },
  }, { dust: 0.5, props: [{ type: 'fries', w: [3.45, 0.79, 1.65], s: 1.3, layer: 'front' }] });
  DT(274.0, 'table', C(['you', 'ava'], 'ms', { move: 'in', sitting: true }), {
    ava: { w: [2.95, 1.05], sit: 0.47, expr: 'smug', armR: [[0, 'down'], [1.2, 'point']], look: 'you' },
    you: { w: [3.85, 1.05], sit: 0.47, expr: [[0, 'neutral'], [2.2, 'suspicious']], look: [[0, 'ava'], [1.0, [3.4, 1.6]], [2.2, 'ava']] },
  });
  DT(at('every', 276), 'table', C('ava', 'mcu', { move: 'in', sitting: true }), {
    ava: { w: [2.95, 1.05], sit: 0.47, expr: 'happy', armR: 'point', look: 'you', eyesClosed: true },
  });
  DAY(279.1, 'hall', C('you', 'mcu', { move: 'in' }), {
    you: { w: [1.8, -2.6], expr: 'smug', armL: 'chin', face: 0.2, fx: ['sparkle'] },
  }, { ov: [{ type: 'label', text: 'TWIN DETECTIVE', until: 2.4 }] });
  DAY(281.5, 'hall', C('you', 'cu', { move: 'in', amt: 0.16 }), {
    you: { w: [1.8, -2.6], expr: 'confused', face: -0.2, fx: ['question'] },
  });

  // ------------------------------------------------------------ the Saturday game
  T.shot({
    t: 284.74, v: 'bakery.day.counter', cam: C('ava', 'mcu', { move: 'in' }), dust: 0.6,
    chars: [
      { id: 'ava', w: [0.1, -1.35], spec: spec.avaBakery, expr: 'happy', armL: 'hold', armR: 'hold', hold: { r: 'box' }, face: 0.2 },
      { id: 'x91', w: [-1.9, 0.1], face: 0.5, expr: 'happy' },
    ], ov: [{ type: 'pill', text: 'SATURDAY', until: 3.4 }],
  });
  T.shot({
    t: at('double', 286), v: 'bakery.day.counter', cam: C('ava', 'mcu', { move: 'in' }), dust: 0.6,
    chars: [{ id: 'ava', w: [0.1, -1.35], spec: spec.avaBakery, expr: 'nervous', armL: 'hold', armR: 'hold', hold: { r: 'box' }, face: 0.2, fx: ['sweat'] }],
  });
  FO(288.78, 'door', C('you', 'fs', { move: 'in' }), {
    you: { w: [7.2, 0.0], walk: { w: [5.9, 0.5], t0: 0.2, t1: 2.4 }, face: -0.5, expr: 'smile', hold: { r: 'phone' }, armR: 'hold' },
  });
  DAY(at('found', 291), 'tv', Z(1.12, 0.5, 0.52, { move: 'in' }), {
    ivy: couch('R', pad({ back: true })),
  }, { screen: { quad: TVQ, kind: 'race' } });
  DAY(at('same', 292.5), 'couch', C('ivy', 'ms', { move: 'in', sitting: true }), {
    ivy: couch('M', pad({ expr: 'determined' })),
  });
  DAY(297.08, 'tv', Z(1.1, 0.48, 0.5, { move: 'in' }), {
    ivy: couch('M', pad({ back: true })),
    you: { w: [-1.75, -2.4], expr: 'shocked', face: -0.6, fx: ['excl'] },
  }, { screen: { quad: TVQ, kind: 'race' } });
  const GAME = (o) => Object.assign({ ivy: couch('M', pad({ expr: 'determined' })), you: { w: [-1.85, -2.35], expr: 'surprised', look: 'ivy', front: true } }, o);
  say('you', 298.88, 300.7);
  DAY(298.88, 'couch', C('you', 'mcu', { move: 'in' }), GAME({ you: { w: [-1.85, -2.35], expr: 'surprised', look: 'ivy', armR: 'point', front: true } }));
  DAY(300.78, 'couch', C('ivy', 'cu', { move: 'in', sitting: true }), GAME({}));
  say('ivy', 302.18, 305.9);
  DAY(302.18, 'couch', C('ivy', 'mcu', { move: 'in', sitting: true }), GAME({ ivy: couch('M', pad({ expr: 'bored' })) }));
  say('you', 306.02, 308.6);
  DAY(306.02, 'couch', C('you', 'mcu', { move: 'in' }), GAME({ you: { w: [-1.85, -2.35], expr: 'happy', armL: 'fist', armR: 'fist', look: 'ivy', fx: ['sparkle'], front: true } }));
  say('ivy', 308.7, 310.1);
  DAY(308.7, 'couch', C(['you', 'ivy'], 'ms', { move: 'in', sitting: true }), GAME({ ivy: couch('M', pad({ expr: 'deadpan', face: 0.3 })) }));
  say('ivy', 310.2, 312.3);
  T.shot({
    t: 310.2, v: 'apartment.day.table', cam: C('ava', 'mcu', { move: 'in', sitting: true }), dust: 0.4, tint: 'rgba(120,90,40,0.18)',
    chars: [{ id: 'ava', w: [2.95, 1.05], sit: 0.47, expr: 'sad', fx: ['tears'], face: 0.2 }],
    props: [{ type: 'monopoly', w: [3.3, 0.79, 1.6], s: 1.4, layer: 'front' }],
    ov: [{ type: 'label', text: 'MONOPOLY, 2023', until: 2 }],
  });
  DAY(312.44, 'couch', C(['you', 'ivy'], 'ms', { move: 'in', sitting: true }), {
    ivy: couch('R', pad({ expr: 'determined' })),
    you: couch('L', { expr: 'happy', walk: null, look: 'ivy' }),
  });
  DAY(313.78, 'couch', C('you', 'mcu', { move: 'in', sitting: true }), {
    ivy: couch('R', pad({ expr: 'determined' })),
    you: couch('L', pad({ expr: 'smile', armR: 'pointUp', hold: { l: 'controller' } })),
  }, { ov: [{ type: 'label', text: 'JUST ONE ROUND', until: 2.4 }] });
  DAY(316.34, 'couch', C('you', 'cu', { move: 'in', amt: 0.1, sitting: true }), {
    ivy: couch('R', pad({ expr: 'determined' })),
    you: couch('L', pad({ expr: 'determined', armR: 'pointUp', hold: { l: 'controller' } })),
  });
  // four hours later
  const N = (o) => Object.assign({ you: couch('L', pad({ expr: 'angry', lean: 8 })), ivy: couch('R', pad({ expr: 'angry', lean: -8 })) }, o);
  NIGHT(317.1, 'couchWide', C(['you', 'ivy'], 'fs', { move: 'in', sitting: true }), N({}), { ov: [{ type: 'pill', text: '4 HOURS LATER', until: 3.4 }], props: [{ type: 'pizzaBox', w: [-3.4, 0.45, -1.75], s: 1.5, layer: 'front' }] });
  NIGHT(at('pizza', 319.5), 'couch', Z(2.4, 0.5, 0.72, { move: 'in' }), N({}), { props: [{ type: 'pizzaBox', w: [-3.4, 0.45, -1.75], s: 1.6, layer: 'front' }] });
  NIGHT(at('screaming', 321.5), 'couch', C(['you', 'ivy'], 'ms', { move: 'in', sitting: true, shake: 0.8 }), N({ you: couch('L', pad({ expr: 'angry', lean: 10, fx: ['pop'] })), ivy: couch('R', pad({ expr: 'angry', lean: -10, fx: ['pop'] })) }), { props: [{ type: 'pizzaBox', w: [-3.4, 0.45, -1.75], s: 1.5, layer: 'front' }] });
  say('ivy', 325.9, 327.6);
  NIGHT(325.9, 'couch', C('ivy', 'mcu', { move: 'in', sitting: true, shake: 0.8 }), N({ ivy: couch('R', pad({ expr: 'angry', look: 'you', fx: ['anger'] })) }));
  say('you', 327.72, 329.1);
  NIGHT(327.72, 'couch', C('you', 'mcu', { move: 'in', sitting: true, shake: 0.8 }), N({ you: couch('L', pad({ expr: 'angry', look: 'ivy', lean: 12, fx: ['anger'] })) }));
  say('ivy', 329.26, 330.5);
  NIGHT(329.26, 'couch', C('ivy', 'cu', { move: 'in', sitting: true }), N({ ivy: couch('R', pad({ expr: 'deadpan', look: 'you' })) }));
  NIGHT(330.58, 'tv', Z(1.12, 0.5, 0.52, { move: 'in', amt: 0.1 }), {
    you: couch('L', pad({ back: true })), ivy: couch('R', pad({ back: true, lean: -8 })),
  }, { screen: { quad: TVQ, kind: 'boss', dur: 4 } });
  NIGHT(at('four', 334.5), 'tv', Z(1.4, 0.5, 0.45, { move: 'in', amt: 0.08 }), {
    you: couch('L', pad({ back: true })), ivy: couch('R', { back: true, hold: { r: 'controller' }, armR: 'fist', armL: 'fist' }),
  }, { screen: { quad: TVQ, kind: 'win' }, ov: [{ type: 'label', text: '4:00', until: 1.5 }] });
  NIGHT(336.2, 'couch', C('you', 'cu', { move: 'in', amt: 0.14, sitting: true }), N({
    you: couch('L', pad({ expr: 'deadpan', fx: ['gloom'] })), ivy: couch('R', { expr: 'happy', armL: 'fist', armR: 'fist', hold: { r: 'controller' } }),
  }));
  // asleep, the photo
  const SLEEP = {
    you: couch('L', pad({ expr: 'neutral', eyesClosed: true, tilt: 16, lean: -6, armL: 'hold', armR: 'hold', fx: ['zzz'] })),
    ivy: couch('R', pad({ expr: 'neutral', eyesClosed: true, tilt: -16, lean: 6, armL: 'hold', armR: 'hold', fx: ['zzz'] })),
  };
  NIGHT(338.2, 'couchWide', C(['you', 'ivy'], 'fs', { move: 'in', sitting: true }), Object.assign({
    ava: { w: [-0.6, -1.0], walk: { w: [-1.6, -1.9], t0: 0.2, t1: 2.4 }, expr: 'surprised', face: -0.5 },
  }, SLEEP), { props: [{ type: 'pizzaBox', w: [-3.4, 0.45, -1.75], s: 1.5, layer: 'front' }] });
  NIGHT(342.9, 'couch', C('you', 'cu', { move: 'in', sitting: true }), SLEEP);
  NIGHT(345.32, 'couchWide', C('ava', 'ms', { move: 'in' }), Object.assign({
    ava: { w: [-1.6, -1.9], expr: 'smile', face: -0.5, hold: { r: 'phoneLook' }, armR: 'holdUp' },
  }, SLEEP), { ov: [{ type: 'flash', at: at('picture', 346.5) - 345.32 }] });
  NIGHT(at('sent', 347.5), 'couch', C(['you', 'ivy'], 'ms', { move: 'in', sitting: true }), SLEEP, {
    ov: [{
      type: 'phone', kind: 'chat', title: 'Family 💛', avatarColor: '#f2a7b8',
      msgs: [{ from: 'me', photo: 'apartment.night.couch', at: 0.3, photoChars: [{ id: 'you', u: 0.4, v: 0.8, s: 0.075, pose: { sit: 0.46, eyesClosed: true, tilt: 16, expr: 'neutral', armL: 'hold', armR: 'hold', lw: 3 } }, { id: 'ivy', u: 0.6, v: 0.8, s: 0.072, pose: { sit: 0.46, eyesClosed: true, tilt: -16, expr: 'neutral', armL: 'hold', armR: 'hold', lw: 3 } }] }, { from: 'me', text: 'My two idiots.', at: 351.4 - at('sent', 347.5) }, { from: 'them', text: '😂😂😂', at: 352.6 - at('sent', 347.5) }],
    }],
  });

  // ------------------------------------------------------------ every Saturday
  DAY(353.04, 'couch', C(['you', 'ivy'], 'ms', { move: 'in', sitting: true }), {
    you: couch('L', pad({ expr: 'happy', look: 'ivy' })), ivy: couch('R', pad({ expr: 'happy', look: 'you' })),
  });
  T.shot({
    t: 355.72, split: [
      { v: 'bakery.day.counter', cam: C('ava', 'mcu', { move: 'in' }), chars: [{ id: 'ava', w: [0.1, -1.35], spec: spec.avaBakery, expr: 'happy', hold: { r: 'box' }, armR: 'hold' }] },
      { v: 'apartment.day.couch', cam: C(['you', 'ivy'], 'ms', { move: 'in', sitting: true }), chars: [Object.assign({ id: 'you' }, couch('L', pad({ expr: 'happy' }))), Object.assign({ id: 'ivy' }, couch('R', pad({ expr: 'laugh' })))] },
    ], labels: ['AVA', 'YOU + IVY'],
  });
  DAY(358.96, 'couch', C(['you', 'ivy'], 'ms', { move: 'in', sitting: true }), {
    you: couch('L', { expr: 'smile', look: 'ivy' }), ivy: couch('R', { expr: 'happy', look: 'you', armL: 'gesture', talk: true }),
  });
  NIGHT(361.22, 'tv', Z(1.12, 0.5, 0.52, { move: 'in' }), {
    you: couch('L', { back: true, tilt: 10 }), ivy: couch('R', { back: true, tilt: -10 }),
  }, { screen: { quad: TVQ, kind: 'movie' } });
  DAY(362.82, 'couch', C('ivy', 'mcu', { move: 'in', sitting: true }), {
    you: couch('L', { expr: 'smile', look: 'ivy' }), ivy: couch('R', { expr: 'sad', face: -0.2 }),
  });
  T.shot({
    t: 364.94, v: 'street.london.walk', cam: C('ivy', 'ms', { move: 'in' }), rain: true, dust: 0.2,
    chars: [{ id: 'ivy', w: [-6.4, -2.6], expr: 'annoyed', fx: ['gloom'], armL: 'cross', armR: 'cross' }],
  });
  DAY(367.58, 'couch', C(['you', 'ivy'], 'ms', { move: 'in', sitting: true }), {
    you: couch('L', { expr: 'laugh', eyesClosed: true }), ivy: couch('R', { expr: 'laugh', eyesClosed: true }),
  });
  DAY(372.06, 'couch', C(['you', 'ivy'], 'mcu', { move: 'in', sitting: true }), {
    you: couch('L', { expr: 'happy', look: 'ivy', fx: ['sparkle'] }), ivy: couch('R', { expr: 'happy', look: 'you', armL: 'fist' }),
  });
  // the song
  const SONG = T.stage('apartment.evening', {
    you: couch('L', { expr: 'smile', look: 'ivy' }),
    ivy: couch('R', { hold: { l: 'guitar' }, armL: 'guitarNeck', armR: 'strum', expr: 'smile', face: -0.15 }),
  }, { dust: 0.6, light: 'warm' });
  SONG(373.68, 'couchWide', C(['you', 'ivy'], 'fs', { move: 'in', sitting: true }), {}, { ov: [{ type: 'pill', text: 'SATURDAY', until: 2.4 }] });
  SONG(376.84, 'couch', C('ivy', 'mcu', { move: 'in', sitting: true }), { ivy: couch('R', { hold: { l: 'guitar' }, armL: 'guitarNeck', armR: 'strum', expr: 'smile', eyesClosed: true }) });
  SONG(378.34, 'couch', C('ivy', 'cu', { move: 'in', sitting: true }), { ivy: couch('R', { hold: { l: 'guitar' }, armL: 'guitarNeck', armR: 'strum', expr: 'smile', eyesClosed: true, fx: ['sparkle'] }) });
  SONG(379.46, 'couch', C('you', 'mcu', { move: 'in', sitting: true }), { you: couch('L', { expr: 'surprised', look: 'ivy' }) });
  SONG(381.22, 'couch', C(['you', 'ivy'], 'ms', { move: 'in', sitting: true }), {
    you: couch('L', { expr: 'surprised', look: 'ivy' }), ivy: couch('R', { hold: { l: 'guitar' }, armL: 'guitarNeck', armR: 'guitarStrum', expr: 'nervous', look: 'you' }),
  });
  say('you', 384.48, 387.7);
  SONG(384.48, 'couch', C('you', 'mcu', { move: 'in', sitting: true }), { you: couch('L', { expr: 'happy', look: 'ivy', armR: 'open' }) });
  SONG(387.74, 'couch', C('ivy', 'mcu', { move: 'in', sitting: true }), { ivy: couch('R', { hold: { l: 'guitar' }, armL: 'guitarNeck', armR: 'shrug', expr: 'embarrassed', face: [[0, -0.2], [0.8, 0.8]] }) });
  say('ivy', 390.16, 390.9);
  say('you', 391.0, 392.25);
  SONG(391.0, 'couch', C('you', 'cu', { move: 'in', sitting: true }), { you: couch('L', { expr: 'smirk', look: 'ivy' }) });
  say('ivy', 392.34, at('she', 393.7));
  SONG(392.34, 'couch', C('ivy', 'cu', { move: 'in', sitting: true }), { ivy: couch('R', { hold: { l: 'guitar' }, armL: 'guitarNeck', armR: 'guitarStrum', expr: 'blush', face: 0.8 }) });
  SONG(396.68, 'couch', C(['you', 'ivy'], 'ms', { move: 'in', sitting: true }), {
    you: couch('L', { expr: 'happy', face: 0.1 }), ivy: couch('R', { hold: { l: 'guitar' }, armL: 'guitarNeck', armR: 'guitarStrum', expr: 'blush', look: 'you' }),
  });
  SONG(398.84, 'couch', C('ivy', 'ecu', { move: 'in', amt: 0.14, sitting: true }), {
    ivy: couch('R', { hold: { l: 'guitar' }, armL: 'guitarNeck', armR: 'guitarStrum', expr: 'blush', look: 'you', fx: ['hearts'] }),
  });
});
