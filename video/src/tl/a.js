// Section A (0:00 - 2:50): the airport hug, the twins, the call with Ethan.
TL.add(function (T) {
  const { C, Z, at, say, spec } = T;

  // ------------------------------------------------------------ AIRPORT
  const crowd = {
    x11: { w: [-6, -11.5], walk: { w: [5, -11.5], t0: 0, t1: 14, linear: true }, face: 0.6 },
    x23: { w: [7, -9], walk: { w: [-2, -13], t0: 0, t1: 15, linear: true }, face: -0.6 },
    x37: { w: [-7.5, -3.5], hold: { r: 'phoneLook' }, armR: 'holdUp', face: 0.3, expr: 'bored' },
    x41: { w: [8.5, -1.5], hold: { l: 'suitcase' }, face: -0.4, expr: 'smile' },
    x58: { w: [4.5, -13], walk: { w: [4.6, -8.5], t0: 0, t1: 9, linear: true }, hold: { r: 'suitcase' } },
    x64: { w: [-3, -13.2], face: 0.2, hold: { l: 'flowers' }, armL: 'holdUp', expr: 'happy' },
  };
  const AIR = T.stage('airport.day', Object.assign({
    ivy: { w: [0.3, -6.6], hold: { r: 'suitcase' }, back: true },
    you: { w: [0.95, -6.35] },
    ava: null,
  }, crowd), { dust: 0.7 });

  // hook
  AIR(0, 'rev', C('you', 'mcu', { move: 'in', amt: 0.1 }), { ivy: null, you: { expr: 'happy', face: 0.2 } }, { fadeIn: 0.5 });
  AIR(2.28, 'gate', C(['you', 'ava'], 'ms', { move: 'in' }), {
    ivy: null,
    you: { w: [-0.2, -5.6], expr: 'happy', face: 0.35, armR: 'relaxed' },
    ava: { w: [0.45, -5.75], expr: 'happy', face: -0.35, fx: ['hearts'] },
  });
  AIR(at('and', 4.8), 'rev', C(['you', 'ivy'], 'ms', { move: 'in', amt: 0.12, shake: 1 }), {
    ivy: { back: false, expr: 'shocked', fx: ['excl'] },
    you: { w: [0.95, -6.35], z: 10, expr: 'happy', eyesClosed: true, armL: 'hugWrap', armR: 'hugWrap' },
  });
  // "she had Ava's face, Ava's hair, Ava's exact smile"
  const twinSplit = (t, size, dy, ex) => T.shot({
    t, split: [
      { v: 'airport.day.gate', cam: C('ava', size, { move: 'in', amt: 0.08, dy }), chars: [{ id: 'ava', w: [0.3, -6.6], expr: ex, face: 0.1 }] },
      { v: 'airport.day.gate', cam: C('ivy', size, { move: 'in', amt: 0.08, dy }), chars: [{ id: 'ivy', w: [0.3, -6.6], expr: ex, face: -0.1 }] },
    ], labels: ['AVA', 'IVY'],
  });
  twinSplit(7.5, 'ms', 0, 'neutral');
  twinSplit(at('face', 7.5) - 0.15, 'ecu', 0.02, 'neutral');
  twinSplit(at('hair', 7.5) - 0.15, 'cu', -0.06, 'smile');
  twinSplit(at('exact', 7.5) - 0.1, 'ecu', 0.06, 'happy');

  // five minutes earlier
  AIR(13.44, 'wide', Z(1.25, 0.55, 0.62, { move: 'in' }), {
    ivy: null,
    you: { w: [1.2, -2.5], expr: 'smile', look: 'ava', armR: [[0, 'relaxed'], [3.2, 'waving']] },
    ava: { w: [0.6, -2.6], walk: { w: [5, -5.5], t0: 1.6, t1: 6, linear: true }, face: [[0, 0.3], [1.6, 0.6]], expr: 'happy', armL: [[0, 'waving'], [1.6, null]] },
  }, { ov: [{ type: 'pill', text: '5 MINUTES EARLIER', until: 4.5 }] });
  AIR(at('so', 18), 'gate', C('ivy', 'fs', { move: 'in', amt: 0.1 }), {
    ivy: { back: true },
    you: { w: [2.0, -3.4], back: true, face: -0.2, expr: 'happy' },
  }, { blur: 0 });
  AIR(at('didnt', 20), 'rev', C('you', 'mcu', { move: 'in' }), {
    ivy: null,
    you: { w: [1.6, -4.2], expr: 'smug', face: -0.2, fx: ['sparkle'] },
  });
  // walked up behind her
  AIR(24.1, 'gate', C(['you', 'ivy'], 'fs', { move: 'in', amt: 0.1 }), {
    ivy: { back: true },
    you: { w: [2.0, -3.4], walk: { w: [0.95, -6.35], t0: 0, t1: 2.4 }, back: true, face: -0.15, armL: [[0, null], [2.4, 'hugOpen']], armR: [[0, null], [2.4, 'hugOpen']] },
  });
  AIR(at('wrapped', 26), 'rev', C(['you', 'ivy'], 'ms', { move: 'in', amt: 0.08 }), {
    ivy: { back: false, expr: 'neutral', face: 0.1 },
    you: { w: [0.95, -6.35], z: 10, expr: 'happy', eyesClosed: true, armL: 'hugWrap', armR: 'hugWrap', face: -0.2 },
  });
  say('you', at('let', 28), 31.0);
  AIR(at('let', 28), 'rev', C('you', 'cu', { move: 'in', amt: 0.05 }), {
    ivy: { back: false, expr: 'surprised', face: 0.1 },
    you: { w: [0.95, -6.35], z: 10, expr: 'happy', armL: 'hugWrap', armR: 'hugWrap', face: -0.15 },
  });
  // went completely still
  AIR(31.04, 'rev', C('ivy', 'cu', { move: 'in', amt: 0.18 }), {
    ivy: { back: false, expr: 'deadpan', face: 0.0, fx: [[0, []], [0.7, ['excl']]] },
    you: { w: [0.95, -6.35], z: 10, expr: 'happy', eyesClosed: true, armL: 'hugWrap', armR: 'hugWrap', face: -0.2 },
  });
  // slowly turned around, looked you up and down
  AIR(32.98, 'gate', C(['ivy', 'you'], 'fs', { move: 'in', amt: 0.1 }), {
    ivy: { back: [[0, true], [1.2, false]], expr: 'deadpan', tilt: [[0, 0], [2.0, -6], [2.6, 6], [3.2, 0]] },
    you: { back: true, armL: 'hugWrap', armR: 'hugWrap', face: -0.1 },
  });
  say('ivy', at('im', 35), 39.4);
  AIR(at('im', 35), 'gate', C('ivy', 'mcu', { move: 'in', amt: 0.08, dx: -0.12 }), {
    ivy: { back: false, expr: 'annoyed', armL: 'cross', armR: 'cross' },
    you: { back: true, armL: 'hugWrap', armR: 'hugWrap', face: -0.1 },
  });
  // let go so fast / luggage cart
  AIR(39.56, 'gate', C('you', 'fs', { move: 'out', amt: 0.06, shake: 1.2 }), {
    ivy: { back: false, expr: 'annoyed', armL: 'cross', armR: 'cross' },
    you: { walk: { w: [1.75, -4.95], t0: 0, t1: 0.8 }, back: [[0, true], [0.5, false]], face: -0.5, lean: [[0, 0], [0.5, -16], [2.4, -4]], expr: 'shocked', armL: 'shrug', armR: 'open', fx: ['sweat'] },
  }, { props: [{ type: 'cart', w: [2.6, 0, -4.3], s: 3.2, layer: 'back' }] });
  say('you', 43.6, 47.7);
  AIR(43.6, 'rev', C('you', 'mcu', { move: 'in' }), {
    ivy: null,
    you: { w: [1.75, -4.95], face: 0.25, expr: 'scared', armL: 'open', armR: 'open', fx: ['sweat'] },
  });
  AIR(47.9, 'gate', C('ivy', 'cu', { move: 'in', amt: 0.12 }), {
    ivy: { back: false, expr: 'suspicious', armL: 'cross', armR: 'cross', face: 0.2 },
    you: { w: [1.75, -4.95], back: true },
  });
  say('ivy', 49.7, 51.7);
  AIR(49.7, 'gate', C('ivy', 'mcu', { move: 'in' }), {
    ivy: { back: false, expr: 'smirk', armL: 'cross', armR: 'cross', face: 0.25 },
    you: { w: [1.75, -4.95], back: true },
  });
  // behind you, someone laughing
  const AVA_SPOT = [-0.6, -4.2];
  AIR(51.82, 'rev', C(['you', 'ava'], 'ms', { move: 'in' }), {
    ivy: null,
    you: { w: [1.75, -4.95], face: 0.2, expr: 'nervous', fx: ['sweat'] },
    ava: { w: AVA_SPOT, expr: 'laugh', hold: { l: 'coffee', r: 'coffee' }, armL: 'hold', armR: 'hold', face: 0.3 },
  });
  AIR(55.1, 'rev', C('you', 'ms', { move: 'in' }), {
    ivy: null,
    you: { w: [1.75, -4.95], back: [[0, false], [0.45, true]], expr: 'nervous' },
    ava: { w: AVA_SPOT, expr: 'laugh', hold: { l: 'coffee', r: 'coffee' }, armL: 'hold', armR: 'hold', face: 0.3 },
  });
  AIR(56.44, 'gate', C('ava', 'ms', { move: 'in', amt: 0.08 }), {
    ivy: { back: false, expr: 'annoyed' },
    you: { w: [1.75, -4.95], look: 'ava', expr: 'embarrassed' },
    ava: { w: AVA_SPOT, expr: 'laugh', hold: { l: 'coffee', r: 'coffee' }, armL: 'hold', armR: 'hold', look: 'you', fx: ['pop'] },
  });
  AIR(at('snorting', 58), 'gate', C('ava', 'cu', { move: 'in', amt: 0.1, shake: 0.4 }), {
    ivy: null,
    you: { w: [1.75, -4.95], look: 'ava', expr: 'embarrassed' },
    ava: { w: AVA_SPOT, expr: 'laugh', eyesClosed: true, hold: { l: 'coffee', r: 'coffee' }, armL: 'hold', armR: 'hold', look: 'you', fx: ['pop'] },
  });
  say('ava', 61.98, 67.2);
  AIR(61.98, 'gate', C(['you', 'ava'], 'ms', { move: 'in' }), {
    ivy: null,
    you: { w: [1.75, -4.95], look: 'ava', expr: 'embarrassed', fx: ['sweat'] },
    ava: { w: AVA_SPOT, expr: 'laugh', hold: { l: 'coffee', r: 'coffee' }, armL: 'hold', armR: 'hold', look: 'you' },
  });
  AIR(at('sunshine', 62), 'gate', C('ava', 'mcu', { move: 'in' }), {
    ivy: null,
    you: { w: [1.75, -4.95], look: 'ava', expr: 'embarrassed' },
    ava: { w: AVA_SPOT, expr: 'happy', hold: { l: 'coffee', r: 'coffee' }, armL: 'hold', armR: 'hold', look: 'you' },
  });
  say('you', 67.3, 68.95);
  AIR(67.3, 'gate', C('you', 'mcu', { move: 'in' }), {
    ivy: { back: false, expr: 'annoyed' },
    you: { w: [1.75, -4.95], look: 'ava', expr: 'embarrassed', armR: 'scratch', fx: ['sweat'] },
    ava: { w: AVA_SPOT, expr: 'happy', hold: { l: 'coffee', r: 'coffee' }, armL: 'hold', armR: 'hold', look: 'you' },
  });
  // Ivy looks at her twin
  const air3 = (o) => Object.assign({
    ivy: { back: false, expr: 'suspicious', look: 'ava', armL: 'cross', armR: 'cross' },
    you: { w: [1.75, -4.95], look: 'ivy', expr: 'embarrassed' },
    ava: { w: AVA_SPOT, expr: 'happy', hold: { l: 'coffee', r: 'coffee' }, armL: 'hold', armR: 'hold', look: 'ivy' },
  }, o);
  AIR(69.02, 'wide', C(['ivy', 'ava'], 'fs', { move: 'in', amt: 0.08 }), air3({}));
  say('ivy', 70.64, 73.85);
  AIR(70.64, 'gate', C('ivy', 'mcu', { move: 'in' }), air3({ ivy: { back: false, expr: 'suspicious', look: 'ava', armL: 'cross', armR: [[0, 'cross'], [1.0, 'point']] } }));
  AIR(73.92, 'gate', C('ava', 'cu', { move: 'in' }), air3({ ava: { w: AVA_SPOT, expr: 'happy', hold: { l: 'coffee', r: 'coffee' }, armL: 'hold', armR: 'hold', look: 'ivy', fx: ['sparkle'] } }));
  say('ava', 75.1, 76.25);
  AIR(75.1, 'gate', C('ava', 'mcu', { move: 'in' }), air3({ ava: { w: AVA_SPOT, expr: 'love', hold: { l: 'coffee', r: 'coffee' }, armL: 'hold', armR: 'hold', look: 'ivy', fx: ['hearts'] } }));
  AIR(76.32, 'gate', C('ivy', 'cu', { move: 'in', amt: 0.1 }), air3({ ivy: { back: false, expr: 'suspicious', look: 'you', armL: 'cross', armR: 'cross' } }));
  AIR(77.84, 'rev', C('you', 'ms', { move: 'in', amt: 0.1 }), air3({ ivy: null, you: { w: [1.75, -4.95], face: 0.15, expr: 'blush', armL: 'hugOpen', armR: 'hugOpen', fx: ['sweat'] } }));
  AIR(81.82, 'rev', C('you', 'cu', { move: 'in', amt: 0.14 }), air3({ ivy: null, you: { w: [1.75, -4.95], face: 0.1, expr: 'embarrassed', armL: 'hugOpen', armR: 'hugOpen', fx: ['sweat', 'gloom'] } }));
  say('ivy', 84.94, 86.9);
  AIR(84.94, 'gate', C('ivy', 'mcu', { move: 'in' }), air3({ ivy: { back: false, expr: 'smirk', look: 'you', armL: 'cross', armR: 'cross' } }));
  AIR(87.0, 'wide', Z(1.5, 0.5, 0.62, { move: 'in', amt: 0.1 }), air3({
    you: { w: [1.75, -4.95], look: 'ivy', expr: [[0, 'embarrassed'], [2.6, 'sad']], armR: [[0, 'down'], [2.6, 'face']], fx: [[0, ['sweat']], [2.6, ['gloom']]] },
  }), { ov: [{ type: 'pill', text: '0:40', until: 5.4 }] });

  // ------------------------------------------------------------ the twins compared
  const KIT = 'apartment.day';
  T.shot({
    t: 92.42, split: [
      { v: KIT + '.kitchen', cam: C('ava', 'ms', { move: 'in' }), chars: [{ id: 'ava', w: [2.6, -2.9], expr: 'happy', face: 0.15, armR: 'waving' }] },
      { v: 'bedroom.ivy.bed', cam: C('ivy', 'ms', { move: 'in' }), chars: [{ id: 'ivy', w: [-0.3, -0.6], expr: 'smirk', face: -0.2, armL: 'cross', armR: 'cross' }] },
    ], labels: ['AVA', 'IVY'],
  });
  T.shot({
    t: 94.28, split: [
      { v: KIT + '.kitchen', cam: C('ava', 'mcu', { move: 'in' }), chars: [{ id: 'ava', w: [2.6, -2.9], expr: 'smile', face: 0.15, fx: ['sparkle'] }] },
      { v: 'bedroom.ivy.bed', cam: C('ivy', 'mcu', { move: 'in' }), chars: [{ id: 'ivy', w: [-0.3, -0.6], expr: 'bored', face: -0.2, armL: 'hip', armR: 'hip' }] },
    ], labels: ['AVA', 'IVY'],
  });
  const KS = T.stage(KIT, {
    ava: { w: [2.6, -3.3], expr: 'happy', hold: { r: 'mug' }, armR: 'holdUp', face: 0.2 },
    you: null,
  }, { dust: 0.6 });
  KS(98.18, 'kitchen', C('ava', 'ms', { move: 'in' }), { ava: { expr: 'happy', armL: 'waving' } });
  KS(at('organized', 98.5), 'kitchen', C('ava', 'mcu', { move: 'left' }), { ava: { expr: 'determined', face: -0.3, hold: { r: 'box' }, armL: 'holdUp', armR: 'holdUp', fx: ['sparkle'] } });
  KS(at('spices', 100), 'kitchen', C('ava', 'cu', { move: 'in', amt: 0.1 }), { ava: { expr: 'happy', face: 0.3, fx: ['sparkle'] } });
  KS(at('called', 103), 'kitchen', C(['you', 'ava'], 'ms', { move: 'in' }), {
    ava: { w: [3.6, -2.75], expr: 'happy', armL: 'waving', look: 'you' },
    you: { w: [2.15, -1.05], front: true, expr: 'bored', hold: { r: 'mug' }, armR: 'holdUp', look: 'ava', eyesClosed: [[0, false], [1.4, true], [1.8, false]] },
  }, { ov: [{ type: 'pill', text: '7:00 AM', until: 3 }] });
  KS(at('grumpiest', 105), 'kitchen', C('you', 'cu', { move: 'in', amt: 0.1 }), {
    ava: { w: [3.6, -2.75], expr: 'happy', look: 'you' },
    you: { w: [2.15, -1.05], front: true, expr: 'annoyed', hold: { r: 'mug' }, armR: 'holdUp', face: 0.25, fx: ['gloom'] },
  });
  // Ivy was chaos
  const IV = T.stage('bedroom.ivy', { ivy: { w: [-0.3, -0.6], hold: { l: 'guitar' }, armL: 'guitarNeck', armR: 'strum', expr: 'happy' } }, { dust: 0.5 });
  IV(109.86, 'bed', C('ivy', 'ms', { move: 'in', amt: 0.1, shake: 0.6 }), { ivy: { fx: ['pop'], expr: 'laugh', lean: -6 } });
  IV(112.8, 'window', C('ivy', 'ms', { move: 'in', shake: 0.6 }), { ivy: { w: [0.4, -1.2], fx: ['pop'], expr: 'determined', lean: 8 } }, { ov: [{ type: 'pill', text: '12:00 AM', until: 2.5 }] });
  const NK = T.stage('apartment.night', { ivy: { w: [3.4, -2.7], hold: { r: 'mug' }, armR: 'holdUp', expr: 'happy', face: 0.2 } }, { dust: 0.5 });
  NK(at('ate', 114), 'kitchen', C('ivy', 'mcu', { move: 'in' }), {}, { props: [{ type: 'cerealMug', w: [3.0, 0.93, -1.8], s: 0.9, layer: 'front' }] });
  T.shot({
    t: at('past', 116), v: 'street.london.walk', cam: C('ivy', 'fs', { move: 'right', amt: 0.08 }), rain: true, dust: 0.2,
    chars: [{ id: 'ivy', w: [-6.0, -1.0], walk: { w: [-6.6, -3.5], t0: 0, t1: 7, linear: true }, hold: { r: 'guitar' }, expr: 'annoyed', face: -0.2 },
      { id: 'x71', w: [-4.3, -5], walk: { w: [-4.6, 0], t0: 0, t1: 7, linear: true }, hold: { r: 'phoneLook' }, armR: 'holdUp' }],
    ov: [{ type: 'label', text: 'LONDON', until: 3 }],
  });
  T.shot({
    t: at('which', 119), v: 'street.london.walk', cam: C('ivy', 'mcu', { move: 'in' }), rain: true, dust: 0.2,
    chars: [{ id: 'ivy', w: [-6.4, -2.6], hold: { r: 'guitar' }, expr: 'smile', face: 0.1 }],
  });
  // moving in
  const AP = T.stage('apartment.day', {
    ava: { w: [5.3, 0.75], expr: 'happy', armL: 'open', armR: 'open', look: 'ivy' },
    ivy: { w: [5.7, 0.1], hold: { l: 'suitcase', r: 'box' }, armR: 'hold', expr: 'smile', look: 'ava' },
    you: null,
  }, { dust: 0.6 });
  AP(123.6, 'door', C(['ava', 'ivy'], 'fs', { move: 'in' }), { ivy: { w: [6.9, 0.3], walk: { w: [5.7, 0.1], t0: 0.2, t1: 2.2 }, hold: { l: 'suitcase', r: 'box' }, armR: 'hold', face: -0.5 } });
  AP(at('moving', 125), 'wide', C(['ava', 'ivy'], 'fs', { move: 'in' }), {
    ava: { w: [3.3, -0.35], expr: 'happy', armL: 'open', armR: 'open', look: 'ivy' },
    ivy: { w: [4.2, -0.15], hold: { l: 'suitcase', r: 'box' }, armR: 'hold', expr: 'happy', look: 'ava' },
  });
  AP(at('same', 127), 'couchWide', C('you', 'ms', { move: 'in', sitting: true }), {
    ava: null, ivy: null,
    you: { w: [-3.4, -3.45], sit: 0.46, expr: 'happy', hold: { l: 'controller', r: 'controller' }, armL: 'controller', armR: 'controller', face: 0.1 },
  }, { ov: [{ type: 'label', text: 'YOUR SECOND HOME', until: 3 }] });

  // ------------------------------------------------------------ the call with Ethan
  const CB = T.stage('bedroom.cody', { you: { w: [-0.95, -1.0], sit: 0.6, hold: { r: 'phone' }, armR: 'phone', expr: 'nervous', face: 0.2 } }, { dust: 0.4 });
  const EB = T.stage('bedroom.ethan', { ethan: { w: [-0.95, -1.0], sit: 0.6, hold: { l: 'bowl', r: 'phone' }, armR: 'phone', armL: 'hold', expr: 'happy', face: -0.2 } }, { dust: 0.4 });
  const callSplit = (t, ym, em, size) => T.shot({
    t, split: [
      { v: 'bedroom.cody.bed', cam: C('you', size || 'mcu', { move: 'in' }), chars: [Object.assign({ id: 'you', w: [-0.95, -1.0], sit: 0.6, hold: { r: 'phone' }, armR: 'phone', face: 0.2 }, ym)] },
      { v: 'bedroom.ethan.bed', cam: C('ethan', size || 'mcu', { move: 'in' }), chars: [Object.assign({ id: 'ethan', w: [-0.95, -1.0], sit: 0.6, hold: { l: 'bowl', r: 'phone' }, armR: 'phone', armL: 'hold', face: -0.2 }, em)] },
    ],
  });
  CB(132.14, 'bed', C('you', 'ms', { move: 'in' }), { you: { expr: 'worried' } }, { ov: [{ type: 'pill', text: '9:47 PM', until: 2.4 }, { type: 'call', name: 'Ethan', sub: 'calling…', at: 0.6, until: 5 }] });
  EB(134.9, 'bed', C('ethan', 'ms', { move: 'in' }), { ethan: { expr: 'happy', talk: true } });
  say('ethan', 138.28, 140.3);
  callSplit(138.28, { expr: 'nervous' }, { expr: 'happy', talk: false });
  say('you', 140.42, 143.1);
  CB(140.42, 'bed', C('you', 'mcu', { move: 'in' }), { you: { expr: 'embarrassed', fx: ['sweat'] } });
  EB(143.16, 'bed', C('ethan', 'cu', { move: 'in', amt: 0.15 }), { ethan: { expr: 'shocked', fx: ['excl'] } });
  say('ethan', 145.24, 147.4);
  EB(145.24, 'bed', C('ethan', 'mcu', { move: 'in' }), { ethan: { expr: 'suspicious' } });
  say('you', 147.5, 149.2);
  CB(147.5, 'bed', C('you', 'mcu', { move: 'in' }), { you: { expr: 'sad', armL: 'face' } });
  say('ethan', 149.28, 153.4);
  EB(149.28, 'bed', C('ethan', 'mcu', { move: 'in' }), { ethan: { expr: 'determined', armL: 'pointUp', hold: { r: 'phone' } } });
  say('you', 153.46, 154.6);
  CB(153.46, 'bed', C('you', 'cu', { move: 'in' }), { you: { expr: 'confused', fx: ['question'] } });
  say('ethan', 154.68, 158.5);
  callSplit(154.68, { expr: 'worried' }, { expr: 'smug', armL: 'gesture', hold: { r: 'phone' } });
  CB(158.64, 'top', Z(1.25, 0.5, 0.5, { move: 'in', amt: 0.1 }), {
    you: { lie: { feet: [-1.55, 0.62, -0.25], head: [-1.55, 0.62, -1.75] }, expr: 'sad', hold: { r: 'phone' }, armR: 'phone', armL: 'down', fx: ['gloom'] },
  });
  say('you', 159.82, 161.4);
  CB(159.82, 'top', C('you', 'cu', { move: 'in', amt: 0.1 }), {
    you: { lie: { feet: [-1.55, 0.62, -0.25], head: [-1.55, 0.62, -1.75] }, expr: 'sad', hold: { r: 'phone' }, armR: 'phone', armL: 'down', fx: ['gloom'] },
  });
  EB(161.52, 'bed', C('ethan', 'mcu', { move: 'in' }), { ethan: { expr: 'suspicious', armL: 'chin', hold: { r: 'phone' } } });
  say('ethan', 163.68, 165.6);
  EB(163.68, 'bed', C('ethan', 'cu', { move: 'in', amt: 0.1 }), { ethan: { expr: 'smug', armL: 'chin', hold: { r: 'phone' }, fx: ['sparkle'] } });
  say('you', 165.68, at('im', 166));
  say('ethan', at('im', 166), 168.9);
  callSplit(165.68, { expr: 'angry', fx: ['anger'] }, { expr: 'smug', armL: 'shrug', hold: { r: 'phone' } });
  CB(169.02, 'bed', C('you', 'mcu', { move: 'in' }), { you: { expr: 'deadpan', armR: 'down', hold: null } });
});
