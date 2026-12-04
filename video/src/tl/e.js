// Section E (14:07 - end): the anniversary dinner and twin switch, a month
// later, the ending.
TL.add(function (T) {
  const { C, Z, at, say, spec } = T;
  const IH = spec.ivyHoodie, ID = spec.ivyDress, AD = spec.avaDress;

  // ------------------------------------------------------------ on the way
  const ST = T.stage('street.evening', {
    you: { w: [-7.0, -4.0], walk: { w: [-6.8, 0.5], t0: 0, t1: 9, linear: true }, hold: { l: 'flowers' }, armL: 'holdUp', expr: 'happy' },
  }, { dust: 0.5 });
  ST(847.84, 'walk', C('you', 'fs', { move: 'in' }), { x31: { w: [-8.4, -6], walk: { w: [-8.2, 2], t0: 0, t1: 9, linear: true }, face: 0.1 } }, { fadeIn: 0.4, ov: [{ type: 'pill', text: '2 DAYS LATER', until: 3.2 }] });
  ST(851.0, 'walk', C('you', 'ms', { move: 'in' }), {
    you: { w: [-6.9, -1.5], walk: { w: [-6.85, 0.2], t0: 0, t1: 6, linear: true }, hold: { l: 'flowers', r: 'phoneLook' }, armL: 'holdUp', armR: 'holdUp', expr: 'smile' },
  }, {
    ov: [{ type: 'phone', kind: 'chat', x: 0.74, title: 'Ethan', avatarColor: '#3f9a55', at: 0.6, msgs: [{ from: 'them', text: 'Good luck, bro.', at: 2.8 }, { from: 'them', text: 'And remember, check the face before you hug. 👀', at: 3.8 }] }],
  });

  // ------------------------------------------------------------ the restaurant
  const DINERS = {
    x205: { w: [-0.1, -2.2], sit: 0.46, face: 0.5, expr: 'happy' },
    x206: { w: [1.05, -2.2], sit: 0.46, face: -0.5, expr: 'smile' },
    x207: { w: [0.2, 1.2], sit: 0.46, face: 0.5, expr: 'happy' },
  };
  const YOU = { w: [4.15, -0.95], sit: 0.45, expr: 'smile' };
  const RS = T.stage('restaurant.evening', Object.assign({ you: YOU }, DINERS), { dust: 0.5 });
  const FRIES = [{ type: 'fries', w: [4.15, 0.79, 0.0], s: 1.25, layer: 'front' }];
  RS(857.84, 'wide', Z(1.45, 0.66, 0.5, { move: 'in' }), {}, { ov: [{ type: 'label', text: 'TRATTORIA LUNA', until: 2 }] });
  RS(859.68, 'door', Z(1.2, 0.5, 0.5, { move: 'left' }), { x207: null, you: null });
  RS(861.54, 'side', C('you', 'ms', { move: 'in', sitting: true }), { you: Object.assign({}, YOU, { face: 0.55, look: [6, 0] }) });
  RS(863.42, 'door', C('x201', 'ms', { move: 'in' }), { x207: null, you: null, x201: { spec: spec.waiter, w: [0.6, 1.4], expr: 'happy', armR: 'fist', face: 0.3, fx: ['sparkle'] } });
  RS(866.7, 'cody', C('you', 'mcu', { move: 'in', sitting: true }), { you: Object.assign({}, YOU, { hold: { r: 'phoneLook' }, armR: 'holdUp', expr: 'nervous' }) });
  RS(868.22, 'cody', C('you', 'mcu', { move: 'in', sitting: true }), { you: Object.assign({}, YOU, { armR: 'scratch', expr: 'nervous' }) });
  RS(869.56, 'cody', C('you', 'cu', { move: 'in', sitting: true }), { you: Object.assign({}, YOU, { hold: { r: 'phoneLook' }, armR: 'holdUp', expr: 'worried', fx: ['sweat'] }) });
  // the mirror practice + FaceTime
  const MQ = [[-2.56, 1.95, 1.0], [-2.56, 1.95, 1.55], [-2.56, 0.2, 1.55], [-2.56, 0.2, 1.0]];
  T.shot({
    t: 871.02, v: 'bedroom.cody.mirror', cam: Z(1.15, 0.6, 0.5, { move: 'in' }), dust: 0.3,
    chars: [{ id: 'you', w: [-1.45, 1.25], back: true, face: -0.3, armR: 'gesture', expr: 'happy' }],
    mirror: { quad: MQ, ch: { id: 'you', w: [-3.67, 1.25], expr: 'happy', talk: true, armL: 'gesture', armR: 'open' } },
    ov: [{ type: 'label', text: 'ATTEMPT #40', until: 3.5 }],
  });
  T.shot({
    t: 875.18, v: 'bedroom.cody.bed', cam: C('you', 'ms', { move: 'in' }), dust: 0.3,
    chars: [{ id: 'you', w: [-0.95, -1.0], sit: 0.6, expr: 'nervous', hold: { r: 'phoneLook' }, armR: 'holdUp', face: 0.3 }],
    ov: [{ type: 'phone', kind: 'facetime', x: 0.72, v: 'bedroom.ethan.bed', who: 'ethan', title: 'Ethan', expr: [[0, 'bored'], [4.3, 'deadpan']], talk: true }],
  });
  // "Ava" walks in (it's Ivy)
  RS(881.3, 'door', C('ivy', 'fs', { move: 'in' }), { x207: null, you: null, ivy: { spec: ID, w: [-2.9, 3.5], walk: { w: [-1.2, 2.2], t0: 0.6, t1: 2.6 }, expr: 'smile', face: 0.5 } });
  RS(883.98, 'door', C('ivy', 'mcu', { move: 'down', amt: 0.04 }), { x207: null, you: null, ivy: { spec: ID, w: [-1.2, 2.2], expr: 'smile', face: 0.5, fx: ['sparkle'] } });
  RS(886.2, 'cody', C('you', 'mcu', { move: 'in', sitting: true }), { you: Object.assign({}, YOU, { expr: 'love', fx: ['hearts'] }) });
  const IVS = { spec: ID, w: [4.15, 0.95], sit: 0.45, expr: 'smile' };
  RS(888.76, 'side', C(['you', 'ivy'], 'ms', { move: 'in', sitting: true }), { you: Object.assign({}, YOU, { face: 0.55, expr: 'happy' }), ivy: Object.assign({}, IVS, { face: -0.55 }) });
  say('ivy', 891.36, 892.3);
  RS(891.36, 'ivy', C('ivy', 'mcu', { move: 'in', sitting: true }), { you: null, ivy: Object.assign({}, IVS, { expr: 'happy', face: 0 }) });
  say('you', 892.4, 893.0);
  RS(892.4, 'cody', C('you', 'cu', { move: 'in', amt: 0.1, sitting: true }), { ivy: null, you: Object.assign({}, YOU, { expr: 'confused', fx: ['question'] }) });
  RS(893.04, 'cody', C('you', 'mcu', { move: 'in', sitting: true }), { you: Object.assign({}, YOU, { expr: 'suspicious' }) });
  T.shot({
    t: 895.5, v: 'street.evening.road', cam: C('x88', 'ms', { move: 'in' }), dust: 0.3, tint: 'rgba(120,90,40,0.18)',
    chars: [{ id: 'x88', w: [1.0, 2.0], expr: 'smug', armL: 'fist', armR: 'fist', fx: ['sparkle'] }],
    ov: [{ type: 'label', text: '"HEY BABE"', until: 2.6 }],
  });
  RS(898.72, 'cody', C('you', 'cu', { move: 'in', sitting: true }), { you: Object.assign({}, YOU, { expr: 'suspicious', armR: 'chin' }) });
  RS(899.44, 'cody', C('you', 'mcu', { move: 'in', sitting: true }), { you: Object.assign({}, YOU, { expr: 'smile' }) });
  // fries test
  RS(901.08, 'side', C(['you', 'ivy'], 'ms', { move: 'in', sitting: true }), {
    you: Object.assign({}, YOU, { face: 0.55 }), ivy: Object.assign({}, IVS, { face: -0.55 }),
    x201: { spec: spec.waiter, w: [3.35, 0.0], expr: 'happy', armR: 'hold', face: 0.6 },
  }, { props: [{ type: 'fries', w: [4.15, 0.79, 0.0], s: 1.25, layer: 'front', showAt: 0.9 }] });
  RS(902.3, 'cody', C('you', 'mcu', { move: 'in', sitting: true }), { you: Object.assign({}, YOU, { armL: 'present', armR: 'present', expr: 'smile' }) }, { props: FRIES });
  RS(905.66, 'ivy', C('ivy', 'mcu', { move: 'in', sitting: true }), { ivy: Object.assign({}, IVS, { expr: 'smile', armL: 'hold', armR: 'hold' }), you: null }, { props: FRIES });
  RS(906.86, 'ivy', Z(2.4, 0.5, 0.62, { move: 'in' }), { ivy: Object.assign({}, IVS, { expr: 'smile' }), you: null }, { props: FRIES, ov: [{ type: 'label', text: 'FRIES TAKEN: 0', at: 0.4, until: 3 }] });
  RS(910.16, 'cody', C('you', 'ecu', { move: 'in', amt: 0.1, sitting: true }), { you: Object.assign({}, YOU, { expr: 'suspicious' }) }, { props: FRIES });
  RS(910.96, 'cody', C('you', 'mcu', { move: 'in', sitting: true }), { you: Object.assign({}, YOU, { expr: 'determined', armR: 'pointUp' }) }, { props: FRIES });
  say('you', 915.08, 918.5);
  RS(912.84, 'side', C(['you', 'ivy'], 'ms', { move: 'in', sitting: true }), { you: Object.assign({}, YOU, { face: 0.55, expr: 'happy', armR: 'gesture' }), ivy: Object.assign({}, IVS, { face: -0.55, expr: 'smile' }) }, { props: FRIES });
  RS(917.1, 'cody', C('you', 'mcu', { move: 'in', sitting: true }), { you: Object.assign({}, YOU, { expr: 'smug', armL: 'gesture' }) }, { props: FRIES });
  RS(918.64, 'ivy', C('ivy', 'mcu', { move: 'in', sitting: true }), { you: null, ivy: Object.assign({}, IVS, { expr: 'happy', eyesClosed: true }) }, { props: FRIES });
  RS(922.52, 'cody', C('you', 'cu', { move: 'in', amt: 0.1, sitting: true }), { you: Object.assign({}, YOU, { expr: 'smirk' }) }, { props: FRIES, ov: [{ type: 'label', text: 'NO SNORT', until: 1.1 }] });
  RS(923.66, 'cody', C('you', 'mcu', { move: 'out', amt: 0.06, sitting: true }), { you: Object.assign({}, YOU, { expr: 'smug', lean: [[0, 0], [1.2, -8]], armL: 'cross', armR: 'cross' }) }, { props: FRIES });
  say('you', 927.02, 928.0);
  RS(927.02, 'cody', C('you', 'cu', { move: 'in', sitting: true }), { you: Object.assign({}, YOU, { expr: 'smirk', lean: -8, armL: 'cross', armR: 'cross' }) }, { props: FRIES });
  RS(928.08, 'ivy', C('ivy', 'ecu', { move: 'in', amt: 0.14, shake: 0.4, sitting: true }), { you: null, ivy: Object.assign({}, IVS, { expr: 'shocked', fx: ['excl'] }) }, { props: FRIES });
  say('ivy', 929.5, 930.1);
  say('you', 930.2, 937.4);
  RS(929.5, 'ivy', C('ivy', 'mcu', { move: 'in', sitting: true }), { you: null, ivy: Object.assign({}, IVS, { expr: 'nervous', fx: ['sweat'] }) }, { props: FRIES });
  RS(930.2, 'cody', C('you', 'mcu', { move: 'in', sitting: true }), { you: Object.assign({}, YOU, { expr: 'smug', armR: 'pointUp' }) }, { props: FRIES });
  RS(931.56, 'side', C(['you', 'ivy'], 'ms', { move: 'in', sitting: true }), { you: Object.assign({}, YOU, { face: 0.55, expr: 'smug', armR: 'point' }), ivy: Object.assign({}, IVS, { face: -0.55, expr: 'nervous' }) }, { props: FRIES });
  RS(933.5, 'cody', C('you', 'mcu', { move: 'in', sitting: true }), { you: Object.assign({}, YOU, { expr: 'smirk', armL: 'gesture' }) }, { props: FRIES });
  RS(937.48, 'cody', C('you', 'mcu', { move: 'in', sitting: true }), { you: Object.assign({}, YOU, { expr: 'smug', armL: 'shrug', armR: 'shrug' }) }, { props: FRIES });
  say('you', 938.68, 940.7);
  RS(938.68, 'cody', C('you', 'cu', { move: 'in', sitting: true }), { you: Object.assign({}, YOU, { expr: 'smug', armR: 'chin', fx: ['sparkle'] }) }, { props: FRIES, ov: [{ type: 'label', text: 'TWIN DETECTIVE', until: 2 }] });
  RS(940.82, 'ivy', C('ivy', 'mcu', { move: 'in', sitting: true }), { you: null, ivy: Object.assign({}, IVS, { expr: 'annoyed', armL: 'face' }) }, { props: FRIES });
  say('ivy', 941.86, 943.9);
  RS(941.86, 'ivy', C('ivy', 'mcu', { move: 'in', sitting: true }), { you: null, ivy: Object.assign({}, IVS, { expr: 'annoyed', armL: 'cross', armR: 'cross' }) }, { props: FRIES });
  // the real Ava pops up
  const POP = { spec: AD, w: [4.15, 0.45, -1.95], clipAbove: [4.15, 1.37, -1.28], expr: 'laugh', armL: 'pointUp', armR: 'point', noShadow: true };
  RS(943.98, 'cody', C('you', 'ms', { move: 'in', sitting: true }), { you: Object.assign({}, YOU, { expr: 'smug' }) }, { props: FRIES });
  RS(at('shot', 946), 'cody', C(['you', 'ava'], 'ms', { move: 'in', shake: 1.2, sitting: true }), {
    you: Object.assign({}, YOU, { expr: 'shocked', fx: ['excl'] }),
    ava: Object.assign({}, POP, { expr: 'shocked', armL: 'down', armR: 'down', fx: ['excl'] }),
  }, { props: FRIES });
  RS(at('banged', 948), 'booth', C('ava', 'mcu', { move: 'in', shake: 1.0 }), {
    you: Object.assign({}, YOU, { face: 0.5, expr: 'shocked' }),
    ava: Object.assign({}, POP, { expr: 'scared', armL: 'down', armR: 'down', fx: ['sweat', 'excl'] }),
  }, { props: FRIES });
  say('ava', 950.44, 953.3);
  RS(950.44, 'cody', C('ava', 'mcu', { move: 'in' }), { you: Object.assign({}, YOU, { expr: 'shocked' }), ava: POP }, { props: FRIES });
  T.shot({
    t: 953.46, split: [
      { v: 'restaurant.evening.cody', cam: C('ava', 'mcu', { move: 'in' }), chars: [Object.assign({ id: 'ava' }, POP, { expr: 'happy', armL: 'wave', armR: 'down' })] },
      { v: 'restaurant.evening.ivy', cam: C('ivy', 'mcu', { move: 'in', sitting: true }), chars: [Object.assign({ id: 'ivy' }, IVS, { expr: 'nervous' })] },
    ], labels: ['REAL AVA', 'IVY'],
  });
  RS(958.64, 'cody', C(['you', 'ava'], 'ms', { move: 'in', sitting: true }), { you: Object.assign({}, YOU, { expr: 'deadpan', back: [[0, false], [1.2, true]] }), ava: Object.assign({}, POP, { expr: 'happy', armL: 'wave', armR: 'down' }) }, { props: FRIES });
  say('you', 960.52, 962.3);
  RS(960.52, 'booth', C('you', 'mcu', { move: 'in', sitting: true }), { you: Object.assign({}, YOU, { face: -0.4, expr: 'laugh', armL: 'open', armR: 'open' }), ava: Object.assign({}, POP, { expr: 'happy' }) }, { props: FRIES });
  // Ava slides in next to you
  const YOU2 = Object.assign({}, YOU, { w: [3.85, -0.95] });
  const AVS = { spec: AD, w: [4.5, -0.95], sit: 0.45, expr: 'happy' };
  RS(962.42, 'cody', C(['you', 'ava'], 'ms', { move: 'in', sitting: true }), { you: Object.assign({}, YOU2, { expr: 'laugh', look: 'ava' }), ava: Object.assign({}, AVS, { expr: 'laugh', look: 'you', fx: ['pop'] }) }, { props: FRIES });
  say('ava', 965.3, 967.3);
  RS(965.3, 'cody', C('ava', 'mcu', { move: 'in', sitting: true }), { you: Object.assign({}, YOU2, { expr: 'happy', look: 'ava' }), ava: Object.assign({}, AVS, { expr: 'happy', armL: 'point', face: 0.2 }) }, { props: FRIES });
  RS(967.5, 'ivy', C('ivy', 'mcu', { move: 'in', sitting: true }), { you: null, ivy: Object.assign({}, IVS, { expr: 'nervous', armL: 'open', armR: 'open' }) }, { props: FRIES });
  say('ivy', 969.2, 973.4);
  RS(969.2, 'ivy', C('ivy', 'mcu', { move: 'in', sitting: true }), { you: null, ivy: Object.assign({}, IVS, { expr: 'smile', armL: 'open', armR: 'open' }) }, { props: FRIES });
  RS(971.0, 'ivy', C('ivy', 'cu', { move: 'in', sitting: true }), { you: null, ivy: Object.assign({}, IVS, { expr: 'smile' }) }, { props: FRIES });
  say('ivy', 974.98, 980.0);
  RS(973.54, 'ivy', C('ivy', 'mcu', { move: 'in', sitting: true }), { you: null, ivy: Object.assign({}, IVS, { expr: 'smirk', hold: { r: 'phoneLook' }, armR: 'holdUp' }) }, {
    props: FRIES, ov: [{ type: 'phone', kind: 'stopwatch', value: 38, x: 0.74, at: 1.2, until: 5.4 }],
  });
  RS(977.94, 'ivy', C('ivy', 'mcu', { move: 'in', sitting: true }), { you: null, ivy: Object.assign({}, IVS, { expr: 'happy', armL: 'gesture' }) }, { props: FRIES });
  RS(980.12, 'ivy', C('ivy', 'cu', { move: 'in', sitting: true }), { you: null, ivy: Object.assign({}, IVS, { expr: 'smile' }) }, { props: FRIES });
  RS(982.24, 'side', C(['you', 'ava', 'ivy'], 'ms', { move: 'in', sitting: true }), {
    you: Object.assign({}, YOU2, { face: 0.55 }), ava: Object.assign({}, AVS, { face: 0.55 }), ivy: Object.assign({}, IVS, { face: -0.55, look: [[0, 'you'], [1.14, 'ava']] }),
  }, { props: FRIES });
  RS(984.68, 'side', C(['you', 'ava', 'ivy'], 'ms', { move: 'in', amt: 0.1, sitting: true }), {
    you: Object.assign({}, YOU2, { face: 0.55, expr: 'neutral' }), ava: Object.assign({}, AVS, { face: 0.55, expr: 'neutral' }), ivy: Object.assign({}, IVS, { face: -0.55, expr: 'smile' }),
  }, { props: FRIES });
  say('ivy', 987.96, 991.6);
  RS(987.96, 'ivy', C('ivy', 'mcu', { move: 'in', sitting: true }), { you: null, ivy: Object.assign({}, IVS, { expr: 'smile', armL: 'open', armR: 'open' }) }, { props: FRIES });
  RS(990.44, 'ivy', C('ivy', 'cu', { move: 'in', sitting: true }), { you: null, ivy: Object.assign({}, IVS, { expr: 'happy' }) }, { props: FRIES });
  RS(991.7, 'side', C(['ava', 'ivy'], 'ms', { move: 'in', sitting: true }), {
    you: Object.assign({}, YOU2, { face: 0.55, expr: 'smile' }), ava: Object.assign({}, AVS, { face: 0.55, armR: 'point', expr: 'love' }), ivy: Object.assign({}, IVS, { face: -0.55, armL: 'point', expr: 'smile' }),
  }, { props: FRIES });
  say('ava', 994.72, 996.8);
  RS(994.72, 'cody', C('ava', 'mcu', { move: 'in', sitting: true }), { you: Object.assign({}, YOU2, { expr: 'blush', look: 'ava' }), ava: Object.assign({}, AVS, { expr: 'smug', face: 0.1, fx: ['hearts'] }) }, { props: FRIES });
  say('ivy', 996.88, 999.3);
  RS(996.88, 'ivy', C('ivy', 'mcu', { move: 'in', sitting: true }), { you: null, ivy: Object.assign({}, IVS, { expr: 'bored', armL: 'wave' }) }, { props: FRIES });
  RS(999.4, 'side', C(['you', 'ivy'], 'ms', { move: 'in', sitting: true }), {
    you: Object.assign({}, YOU2, { face: 0.55, expr: 'surprised' }), ava: Object.assign({}, AVS, { face: 0.55, expr: 'laugh' }),
    ivy: Object.assign({}, IVS, { spec: spec.ivyCoat, sit: [[0, 0.45], [0.8, false]], w: [4.15, 0.95], walk: { w: [3.6, 0.15], t0: 1.8, t1: 2.8 }, face: -0.55, armL: [[0, 'down'], [2.6, 'point']], expr: 'smirk' }),
  }, { props: [{ type: 'fries', w: [4.15, 0.79, 0.0], s: 1.25, layer: 'front' }] });
  say('you', 1004.52, 1006.8);
  RS(1004.52, 'cody', C('you', 'mcu', { move: 'in', sitting: true }), { you: Object.assign({}, YOU2, { expr: 'shocked', armR: 'point', look: [6, 2] }), ava: Object.assign({}, AVS, { expr: 'laugh', eyesClosed: true }) }, { props: FRIES });
  say('ivy', 1009.0, 1010.3);
  RS(1006.94, 'door', C('ivy', 'fs', { move: 'in' }), { x207: null, you: null, ivy: { spec: spec.ivyCoat, w: [-0.6, 1.6], walk: { w: [-2.6, 3.4], t0: 0, t1: 3.4, linear: true }, back: true, face: 0.55, expr: 'smirk', armR: 'holdUp' } }, { fadeOut: 0.5 });

  // ------------------------------------------------------------ a month later
  const SEATS = { L: [-4.15, -3.45], M: [-3.4, -3.45], R: [-2.65, -3.45] };
  const pad = (o) => Object.assign({ hold: { l: 'controller', r: 'controller' }, armL: 'game', armR: 'game' }, o);
  const MON = T.stage('apartment.night', {
    you: { spec: spec.youTee, w: SEATS.L, sit: 0.46, expr: 'happy' },
    ava: { w: SEATS.M, sit: 0.46, expr: 'happy' },
    ivy: pad({ spec: IH, w: [-2.9, -0.7], sit: 0.16, expr: 'determined', face: -0.2 }),
    ethan: pad({ w: [-3.9, -0.75], sit: 0.16, expr: 'determined', face: 0.2 }),
  }, { dust: 0.4 });
  const TVQ = [[-4.13, 1.715, 4.37], [-2.67, 1.715, 4.37], [-2.67, 0.885, 4.37], [-4.13, 0.885, 4.37]];
  MON(1010.42, 'couchWide', Z(1.1, 0.5, 0.55, { move: 'in' }), { ethan: null, ivy: null, ava: { w: SEATS.M, sit: 0.46, expr: 'happy', look: 'you' } }, { fadeIn: 0.4, ov: [{ type: 'pill', text: 'A MONTH LATER', until: 3.2 }] });
  MON(1013.1, 'couch', C(['you', 'ava'], 'ms', { move: 'in', sitting: true }), { ethan: null, ivy: null, you: { spec: spec.youTee, w: SEATS.L, sit: 0.46, expr: 'happy', look: 'ava' }, ava: { w: SEATS.M, sit: 0.46, expr: 'happy', look: 'you', tilt: -8 } });
  MON(1015.06, 'tv', Z(1.12, 0.5, 0.55, { move: 'in' }), {
    ethan: null,
    you: { spec: spec.youTee, w: SEATS.L, sit: 0.46, back: true }, ava: { w: SEATS.M, sit: 0.46, back: true },
    ivy: pad({ spec: IH, w: SEATS.R, sit: 0.46, back: true }),
  }, { screen: { quad: TVQ, kind: 'race' } });
  MON(1017.0, 'couch', C('ivy', 'mcu', { move: 'in', sitting: true }), { ethan: null, ivy: pad({ spec: IH, w: SEATS.R, sit: 0.46, expr: 'smirk', armL: 'wave', look: 'you' }) }, { ov: [{ type: 'label', text: '"BOYFRIEND"', until: 2 }] });
  MON(1019.12, 'couch', C('ivy', 'ms', { move: 'in', sitting: true }), { ethan: null, ivy: pad({ spec: IH, w: SEATS.R, sit: 0.46, expr: 'happy' }) });
  MON(1020.84, 'couch', C('ivy', 'mcu', { move: 'in', sitting: true }), { ethan: null, ivy: pad({ spec: IH, w: SEATS.R, sit: 0.46, expr: 'smug', fx: ['sparkle'] }) }, { ov: [{ type: 'label', text: 'OWNERSHIP: TRANSFERRED ✓', at: 1.6, until: 4.8 }] });
  MON(1025.74, 'couch', C('you', 'mcu', { move: 'in', sitting: true }), { ethan: null, ivy: null });
  T.shot({
    t: 1028.26, v: 'apartment.frontopen.door', cam: C('ethan', 'ms', { move: 'in' }), dust: 0.5, tint: 'rgba(30,20,60,0.22)',
    chars: [{ id: 'ethan', w: [6.95, -0.1], expr: 'happy', hold: { l: 'bowl' }, armL: 'hold', armR: 'wave', face: -0.3, fx: ['sparkle'] }],
  });
  T.shot({
    t: 1029.4, v: 'apartment.frontopen.door', cam: C('ethan', 'fs', { move: 'in' }), dust: 0.5, tint: 'rgba(30,20,60,0.22)',
    chars: [{ id: 'ethan', w: [6.95, -0.1], walk: { w: [5.8, 0.6], t0: 0.4, t1: 2.6 }, expr: 'happy', hold: { l: 'bowl' }, armL: 'hold', face: -0.5 }],
    ov: [{ type: 'label', text: 'UNINVITED', at: 2.4, until: 4.5 }],
  });
  MON(1035.16, 'tv', Z(1.12, 0.5, 0.55, { move: 'in' }), {
    you: { spec: spec.youTee, w: SEATS.L, sit: 0.46, back: true }, ava: { w: SEATS.M, sit: 0.46, back: true },
    ivy: pad({ spec: IH, w: [-2.9, -0.7], sit: 0.16, back: true }), ethan: pad({ w: [-3.9, -0.75], sit: 0.16, back: true }),
  }, { screen: { quad: TVQ, kind: 'boss', dur: 6 } });
  MON(1040.78, 'couchWide', C(['you', 'ava'], 'fs', { move: 'in', sitting: true }), {
    you: { spec: spec.youTee, w: SEATS.L, sit: 0.46, expr: 'smile', look: 'ethan' }, ava: { w: SEATS.M, sit: 0.46, expr: 'smile', look: 'ivy' },
    ethan: pad({ w: [-3.9, -0.75], sit: 0.16, expr: 'angry', look: 'ivy' }), ivy: pad({ spec: IH, w: [-2.9, -0.7], sit: 0.16, expr: 'angry', look: 'ethan' }),
  });
  say('ethan', 1044.62, 1046.1);
  MON(1044.62, 'couchWide', C('ethan', 'mcu', { move: 'in', sitting: true }), { ethan: pad({ w: [-3.9, -0.75], sit: 0.16, expr: 'angry', look: 'ivy', fx: ['anger'] }), ivy: pad({ spec: IH, w: [-2.9, -0.7], sit: 0.16, expr: 'annoyed', look: 'ethan' }) });
  say('ivy', 1046.2, 1048.5);
  MON(1046.2, 'couchWide', C('ivy', 'mcu', { move: 'in', sitting: true }), { ethan: pad({ w: [-3.9, -0.75], sit: 0.16, expr: 'annoyed', look: 'ivy' }), ivy: pad({ spec: IH, w: [-2.9, -0.7], sit: 0.16, expr: 'annoyed', look: 'ethan', armL: 'point' }) });
  say('ethan', 1048.68, at('ava', 1049.6));
  MON(1048.68, 'couchWide', C('ethan', 'cu', { move: 'in', sitting: true }), { ethan: pad({ w: [-3.9, -0.75], sit: 0.16, expr: 'smug', look: 'ivy' }) });
  say('ava', 1051.76, 1052.3);
  MON(at('ava', 1049.6), 'couch', C(['you', 'ava'], 'mcu', { move: 'in', sitting: true }), {
    ethan: null, ivy: null,
    you: { spec: spec.youTee, w: SEATS.L, sit: 0.46, expr: 'smile', look: 'ava' },
    ava: { w: SEATS.M, sit: 0.46, expr: 'smirk', look: 'you', lean: -10, armR: 'face' },
  });
  MON(1052.36, 'couchWide', C(['ethan', 'ivy'], 'ms', { move: 'in', sitting: true }), {
    ethan: { w: [-3.9, -0.75], sit: 0.16, expr: 'blush', look: 'ivy', armR: 'present', armL: 'down' },
    ivy: pad({ spec: IH, w: [-2.9, -0.7], sit: 0.16, expr: [[0, 'surprised'], [2.0, 'blush']], look: 'ethan', armL: 'down' }),
  }, { props: [{ type: 'slice', w: [-3.4, 0.62, -0.72], s: 1.2, layer: 'back' }] });
  say('you', 1058.2, 1059.7);
  MON(1058.2, 'couch', C('you', 'mcu', { move: 'in', sitting: true }), { ethan: null, ivy: null, you: { spec: spec.youTee, w: SEATS.L, sit: 0.46, expr: 'smirk', look: 'ava', armR: 'gesture' } });
  MON(1059.84, 'couch', C('ava', 'mcu', { move: 'in', sitting: true }), { ethan: null, ivy: null, ava: { w: SEATS.M, sit: 0.46, expr: 'laugh', eyesClosed: true, fx: ['pop'] } });
  say('ava', 1061.34, 1062.1);
  MON(1061.34, 'couch', C('ava', 'cu', { move: 'in', sitting: true }), { ethan: null, ivy: null, ava: { w: SEATS.M, sit: 0.46, expr: 'smug', armR: 'pointUp', look: 'you' } });
  // the text
  const t0 = 1062.2;
  MON(t0, 'couch', C('you', 'ms', { move: 'in', sitting: true }), {
    ethan: null, ivy: null,
    you: { spec: spec.youTee, w: SEATS.L, sit: 0.46, expr: 'surprised', hold: { r: 'phoneLook' }, armR: 'holdUp' },
    ava: { w: SEATS.M, sit: 0.46, expr: 'neutral', eyesClosed: true, tilt: -14, lean: -10 },
  }, {
    ov: [{
      type: 'phone', kind: 'chat', x: 0.73, title: 'Ethan', avatarColor: '#3f9a55', at: 1.5, until: 1078.3 - t0,
      msgs: [
        { from: 'them', text: "Bro, is it weird if I ask out your girlfriend's twin?", at: 1066.24 - t0 - 1.5 },
        { from: 'me', text: 'Only if you hugged the wrong one at the airport.', at: at('only', 1072) - t0 - 1.5 },
        { from: 'them', typing: true, at: 1075.12 - t0 - 1.5 },
        { from: 'them', text: 'What?', at: 1076.06 - t0 - 1.5 },
      ],
    }],
  });
  MON(1078.3, 'couch', C(['you', 'ava'], 'ms', { move: 'in', sitting: true }), {
    ethan: null, ivy: null,
    you: { spec: spec.youTee, w: SEATS.L, sit: 0.46, expr: 'smile', look: 'ava' },
    ava: { w: SEATS.M, sit: 0.46, expr: 'neutral', eyesClosed: true, tilt: -14, lean: -10 },
  });
  const CUD = (o) => Object.assign({ ethan: null, ivy: null, you: { spec: spec.youTee, w: SEATS.L, sit: 0.46, expr: 'smile', look: 'ava' }, ava: { w: SEATS.M, sit: 0.46, expr: 'smile', look: 'you', tilt: -10, lean: -8 } }, o);
  MON(1082.82, 'couch', C('ava', 'cu', { move: 'in', sitting: true }), CUD({}));
  say('ava', 1084.36, 1086.0);
  MON(1084.36, 'couch', C('ava', 'mcu', { move: 'in', sitting: true }), CUD({}));
  say('you', 1086.14, 1087.1);
  MON(1086.14, 'couch', C('you', 'mcu', { move: 'in', sitting: true }), CUD({ you: { spec: spec.youTee, w: SEATS.L, sit: 0.46, expr: 'confused', look: 'ava' } }));
  say('ava', 1087.2, 1092.5);
  MON(1087.2, 'couch', C('ava', 'mcu', { move: 'in', sitting: true }), CUD({ ava: { w: SEATS.M, sit: 0.46, expr: 'love', look: 'you', tilt: -10, lean: -8, fx: ['hearts'] } }));
  MON(1090.38, 'couch', C(['you', 'ava'], 'ms', { move: 'in', sitting: true }), CUD({ you: { spec: spec.youTee, w: SEATS.L, sit: 0.46, expr: 'blush', look: 'ava' } }));
  say('you', 1092.62, 1094.9);
  MON(1092.62, 'couch', C('you', 'mcu', { move: 'in', sitting: true }), CUD({ you: { spec: spec.youTee, w: SEATS.L, sit: 0.46, expr: 'smirk', look: 'ava' } }));
  MON(1095.04, 'couch', C('ava', 'mcu', { move: 'in', sitting: true }), CUD({ ava: { w: SEATS.M, sit: 0.46, expr: 'laugh', eyesClosed: true, fx: ['pop'], tilt: -10, lean: -8 } }));
  say('ava', 1096.22, 1099.3);
  MON(1096.22, 'couch', C('ava', 'cu', { move: 'in', sitting: true }), CUD({ ava: { w: SEATS.M, sit: 0.46, expr: 'happy', look: 'you', tilt: -10, lean: -8 } }));
  MON(1099.44, 'couchWide', C(['you', 'ava'], 'ms', { move: 'in', sitting: true }), CUD({
    ava: { w: SEATS.M, sit: 0.46, expr: 'smile', eyesClosed: true, tilt: -16, lean: -12 },
    ethan: pad({ w: [-3.9, -0.75], sit: 0.16, expr: 'angry', look: 'ivy' }), ivy: pad({ spec: IH, w: [-2.9, -0.7], sit: 0.16, expr: 'angry', look: 'ethan' }),
  }));
  MON(1101.38, 'couchWide', C(['ethan', 'ivy'], 'ms', { move: 'in', shake: 0.5, sitting: true }), CUD({
    ethan: pad({ w: [-3.9, -0.75], sit: 0.16, expr: 'angry', look: 'ivy', fx: ['anger'] }), ivy: pad({ spec: IH, w: [-2.9, -0.7], sit: 0.16, expr: 'laugh', look: 'ethan' }),
  }));
  // callback
  T.shot({
    t: 1103.44, v: 'airport.day.rev', cam: C(['you', 'ivy'], 'ms', { move: 'in', amt: 0.08 }), tint: 'rgba(120,90,40,0.22)', dust: 0.5,
    chars: [{ id: 'ivy', w: [0.3, -6.6], hold: { r: 'suitcase' }, expr: 'shocked' }, { id: 'you', w: [0.95, -6.35], z: 10, expr: 'happy', eyesClosed: true, armL: 'hugWrap', armR: 'hugWrap', face: -0.2 }],
    ov: [{ type: 'label', text: 'THE WRONG GIRL', until: 2.8 }],
  });
  MON(at('ended', 1107), 'couch', C(['you', 'ava'], 'ms', { move: 'in', sitting: true }), CUD({ ava: { w: SEATS.M, sit: 0.46, expr: 'smile', eyesClosed: true, tilt: -16, lean: -12, fx: ['hearts'] } }), { light: 'warm' });
  MON(1109.96, 'couch', C('ava', 'cu', { move: 'in', sitting: true }), CUD({ ava: { w: SEATS.M, sit: 0.46, expr: 'happy', look: 'you', tilt: -10, lean: -8 } }), { ov: [{ type: 'label', text: '38 SECONDS', at: 2.2, until: 3.6 }] });
  MON(1113.66, 'couchWide', C('ivy', 'mcu', { move: 'in', sitting: true }), CUD({ ivy: pad({ spec: IH, w: [-2.9, -0.7], sit: 0.16, expr: 'smirk', look: 'you' }), ethan: pad({ w: [-3.9, -0.75], sit: 0.16, expr: 'determined' }) }));
  MON(1116.9, 'couch', C('you', 'mcu', { move: 'in', sitting: true }), CUD({ you: { spec: spec.youTee, w: SEATS.L, sit: 0.46, expr: 'smile', face: 0.1, armL: 'cross', armR: 'cross' } }), { ov: [{ type: 'label', text: 'HOODIES: 0', at: 0.8, until: 2.6 }] });
  MON(1119.48, 'couchWide', C(['you', 'ava'], 'fs', { move: 'out', amt: 0.1, sitting: true }), CUD({
    you: { spec: spec.youTee, w: SEATS.L, sit: 0.46, expr: 'happy', look: 'ava', fx: ['hearts'] },
    ava: { w: SEATS.M, sit: 0.46, expr: 'smile', eyesClosed: true, tilt: -16, lean: -12, face: -0.35 },
    ethan: pad({ w: [-3.9, -0.75], sit: 0.16, expr: 'happy', look: 'ivy' }), ivy: pad({ spec: IH, w: [-2.9, -0.7], sit: 0.16, expr: 'laugh', look: 'ethan' }),
  }));
  // outro: Ethan meets the dad
  T.shot({
    t: 1121.56, v: 'apartment.frontopen.door', cam: C('ethan', 'mcu', { move: 'in', amt: 0.1 }), dust: 0.5,
    chars: [{ id: 'ethan', w: [6.0, 0.6], expr: 'scared', hold: { l: 'flowers' }, armL: 'holdUp', fx: ['sweat'], face: 0.4 }],
    ov: [{ type: 'label', text: 'MEETING THE DAD...', until: 3.4 }],
  });
  T.shot({
    t: at('subscribe', 1128), v: 'apartment.night.couchWide', cam: Z(1.05, 0.5, 0.52, { move: 'in', amt: 0.04 }), dust: 0.5, fadeOut: 1.0,
    chars: [
      Object.assign({ id: 'you', spec: spec.youTee, w: SEATS.L, sit: 0.46, expr: 'happy', armR: 'wave' }),
      { id: 'ava', w: SEATS.M, sit: 0.46, expr: 'happy', armL: 'wave' },
      pad({ id: 'ivy', spec: IH, w: [-2.9, -0.7], sit: 0.16, expr: 'smirk', armR: 'wave' }),
      pad({ id: 'ethan', w: [-3.9, -0.75], sit: 0.16, expr: 'happy', armL: 'wave' }),
    ],
    ov: [{ type: 'label', text: 'SUBSCRIBE!', until: 4 }],
  });
});
