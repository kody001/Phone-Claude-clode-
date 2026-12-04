// Section C (6:40 - 11:46): the anniversary plan + hoodie trade, Ethan in the
// car, the rooftop confession, the 2 AM call.
TL.add(function (T) {
  const { C, Z, at, say, spec } = T;
  const G1 = spec.youGray, TEE = spec.youTee, IH = spec.ivyHoodie;

  // ------------------------------------------------------------ the plan
  T.shot({
    t: 400.52, v: 'bedroom.cody.desk', cam: Z(1.15, 0.5, 0.45, { move: 'in' }), dust: 0.4,
    chars: [], ov: [{ type: 'label', text: 'ANNIVERSARY: 2 WEEKS', until: 3 }],
  });
  const CB = T.stage('bedroom.cody', { you: { spec: G1, w: [-0.95, -1.0], sit: 0.6, face: 0.2 } }, { dust: 0.4 });
  CB(403.62, 'bed', C('you', 'mcu', { move: 'in' }), { you: { spec: G1, w: [-0.95, -1.0], sit: 0.6, expr: 'worried', fx: ['sweat'] } });
  CB(405.62, 'bed', C('you', 'cu', { move: 'in' }), { you: { spec: G1, w: [-0.95, -1.0], sit: 0.6, expr: 'confused', armR: 'scratch', fx: ['question'] } });
  CB(408.86, 'bed', C('you', 'mcu', { move: 'in' }), { you: { spec: G1, w: [-0.95, -1.0], sit: 0.6, expr: 'determined', armR: 'pointUp', fx: ['sparkle'] } });
  const K = T.stage('apartment.day', {
    ivy: { w: [3.55, -2.7], hold: { r: 'mug' }, armR: 'holdUp', expr: 'neutral', look: 'you' },
    you: { spec: G1, w: [2.2, -1.05], front: true, look: 'ivy', expr: 'nervous' },
  }, { dust: 0.6, props: [{ type: 'cerealMug', w: [3.2, 0.93, -1.75], s: 0.8, layer: 'front' }] });
  K(411.36, 'kitchen', C(['you', 'ivy'], 'ms', { move: 'in' }), { you: { spec: G1, w: [1.4, 0.2], walk: { w: [2.2, -1.05], t0: 0, t1: 2.2 }, front: true, face: 0.4, expr: 'smile' } });
  K(415.18, 'kitchen', C('ivy', 'cu', { move: 'in' }), { you: null, ivy: { w: [3.55, -2.7], hold: { r: 'mug' }, armR: 'holdUp', expr: 'suspicious', look: 'you' } });
  say('ivy', 417.0, 419.0);
  K(417.0, 'kitchen', C('ivy', 'mcu', { move: 'in' }), { you: null, ivy: { w: [3.55, -2.7], hold: { r: 'mug' }, armR: 'holdUp', expr: 'smirk', look: 'you' } });
  say('you', 419.16, 421.4);
  K(419.16, 'kitchen', C('you', 'mcu', { move: 'in' }), { you: { spec: G1, w: [2.2, -1.05], front: true, look: 'ivy', expr: 'worried', armL: 'present', armR: 'present', fx: ['sweat'] } });
  K(421.5, 'kitchen', C('ivy', 'mcu', { move: 'in', amt: 0.12 }), { you: null, ivy: { w: [3.55, -2.7], expr: 'suspicious', armL: 'chin', look: [[0, 'you'], [1.0, [2.0, -6]], [2.0, 'you']], fx: ['question'] } });
  say('ivy', 423.92, 427.3);
  K(423.92, 'kitchen', C('ivy', 'mcu', { move: 'in' }), { you: null, ivy: { w: [3.55, -2.7], expr: 'smug', armL: 'cross', armR: 'cross', look: 'you' } });
  say('you', 427.5, 428.0);
  K(427.5, 'kitchen', C('you', 'cu', { move: 'in' }), { you: { spec: G1, w: [2.2, -1.05], front: true, look: 'ivy', expr: 'confused' } });
  K(428.08, 'kitchen', C(['you', 'ivy'], 'ms', { move: 'in' }), { ivy: { w: [3.55, -2.7], expr: 'smug', armL: 'point', look: 'you' } });
  say('ivy', 430.12, 430.8);
  K(430.12, 'kitchen', C('you', 'ms', { move: 'in', amt: 0.15, dy: 0.1 }), { you: { spec: G1, w: [2.2, -1.05], front: true, look: 'ivy', expr: 'surprised' } });
  say('you', 430.9, 432.7);
  K(430.9, 'kitchen', C('you', 'mcu', { move: 'in' }), { you: { spec: G1, w: [2.2, -1.05], front: true, look: 'ivy', expr: 'shocked', armL: 'cross', armR: 'cross', fx: ['excl'] } });
  say('ivy', 432.78, 435.2);
  K(432.78, 'kitchen', C('ivy', 'mcu', { move: 'in' }), { you: null, ivy: { w: [3.55, -2.7], expr: 'smirk', armL: 'cross', armR: 'cross', look: 'you' } });
  K(435.26, 'kitchen', C('you', 'ecu', { move: 'in', amt: 0.1 }), { you: { spec: G1, w: [2.2, -1.05], front: true, look: 'ivy', expr: 'suspicious' } });
  K(436.5, 'kitchen', C('ivy', 'ecu', { move: 'in', amt: 0.1 }), { you: null, ivy: { w: [3.55, -2.7], expr: 'suspicious', look: 'you' } });
  K(437.94, 'kitchen', C(['you', 'ivy'], 'ms', { move: 'in' }), {
    you: { spec: TEE, w: [2.2, -1.05], front: true, look: 'ivy', expr: 'sad', armL: 'present', armR: 'present' },
    ivy: { w: [3.55, -2.7], spec: IH, expr: 'happy', look: 'you', armL: 'hold', armR: 'hold', fx: ['sparkle'] },
  }, { props: [{ type: 'cerealMug', w: [3.2, 0.93, -1.75], s: 0.8, layer: 'front' }] });
  K(440.18, 'kitchen', C('you', 'mcu', { move: 'in', amt: 0.1 }), {
    you: { spec: TEE, w: [2.2, -1.05], front: true, face: 0.2, expr: 'sad', armL: 'cross', armR: 'cross', fx: ['gloom'] },
    ivy: { w: [3.55, -2.7], spec: IH, expr: 'happy', look: 'you' },
  }, { ov: [{ type: 'label', text: 'HOODIES: 0', at: 0.7, until: 3 }] });
  T.shot({
    t: 443.22, v: 'apartment.day.couch', cam: C('ava', 'mcu', { move: 'in', sitting: true }), dust: 0.4, tint: 'rgba(120,90,40,0.18)',
    chars: [{ id: 'ava', spec: spec.avaHoodie, w: [-3.4, -3.45], sit: 0.46, expr: 'happy', armL: 'hold', armR: 'hold', fx: ['hearts'] }],
    ov: [{ type: 'label', text: 'TWO MONTHS AGO', until: 2.6 }],
  });
  // two weeks of planning
  const P = T.stage('apartment.day', {
    ivy: { spec: IH, w: [3.75, -2.7], expr: 'happy', look: 'you' },
    you: { spec: TEE, w: [3.0, -2.7], expr: 'happy', look: 'ivy', hold: { r: 'phoneLook' }, armR: 'holdUp' },
  }, { dust: 0.6 });
  P(446.42, 'kitchen', C(['you', 'ivy'], 'ms', { move: 'in' }), {}, { ov: [{ type: 'pill', text: '2 WEEKS OF PLANNING', until: 3.5 }] });
  P(451.42, 'kitchen', C('ivy', 'mcu', { move: 'in' }), { you: null, ivy: { spec: IH, w: [3.75, -2.7], expr: 'smug', armL: 'pointUp', look: 'you', fx: ['sparkle'] } });
  const FL = 'rgba(120,90,40,0.2)';
  const R = T.stage('restaurant.evening', {
    you: { w: [4.15, -0.95], sit: 0.45, face: 0.55, expr: 'happy' },
    ava: { w: [4.15, 0.95], sit: 0.45, face: -0.55, expr: 'happy' },
  }, { dust: 0.4, tint: FL });
  R(453.48, 'wide', Z(1.6, 0.68, 0.52, { move: 'in' }), {}, { ov: [{ type: 'label', text: 'THE FIRST DATE', until: 3 }] });
  R(457.2, 'side', C(['you', 'ava'], 'ms', { move: 'in', sitting: true }), { you: { w: [4.15, -0.95], sit: 0.45, face: 0.55, expr: 'love', fx: ['hearts'] } });
  R(459.36, 'side', C(['you', 'ava'], 'ms', { move: 'in', sitting: true }), {
    ava: { w: [4.15, 0.95], sit: 0.45, face: -0.55, expr: 'smug', armL: [[0, 'down'], [1.5, 'point']] },
    you: { w: [4.15, -0.95], sit: 0.45, face: [[0, 0.55], [1.5, -0.3]], expr: [[0, 'happy'], [1.5, 'smirk']] },
  }, { props: [{ type: 'fries', w: [4.0, 0.79, 0.0], s: 1.2, layer: 'front' }] });
  say('ivy', 464.36, at('ivy', 466.2));
  P(464.36, 'kitchen', C('ivy', 'mcu', { move: 'in' }), { you: null, ivy: { spec: IH, w: [3.75, -2.7], expr: 'smirk', look: 'you' } });
  say('you', 467.38, 468.3);
  P(467.38, 'kitchen', C('you', 'mcu', { move: 'in' }), { you: { spec: TEE, w: [3.0, -2.7], expr: 'smile', look: 'ivy' } });
  say('ivy', 468.42, 469.2);
  say('ivy', 470.36, 471.7);
  P(468.42, 'kitchen', C('ivy', 'cu', { move: 'in' }), { you: null, ivy: { spec: IH, w: [3.75, -2.7], expr: [[0, 'neutral'], [0.84, 'smile']], look: 'you' } });
  P(471.82, 'kitchen', C('you', 'cu', { move: 'in', amt: 0.1 }), { you: { spec: TEE, w: [3.0, -2.7], expr: 'happy', face: 0.3, hold: { r: 'phoneLook' }, armR: 'holdUp' } });
  // what you missed
  P(474.8, 'kitchen', C('ivy', 'ms', { move: 'in' }), { you: null, ivy: { spec: IH, w: [3.55, -2.7], expr: 'smile', armL: 'hold', armR: 'hold', face: 0.1 } }, { ov: [{ type: 'label', text: 'MONDAY', until: 1.4 }] });
  T.shot({
    t: at('every', 476.5), v: 'apartment.day.couch', cam: C('ivy', 'ms', { move: 'in', sitting: true }), dust: 0.5,
    chars: [{ id: 'ivy', spec: IH, w: [-2.65, -3.45], sit: 0.46, expr: 'happy', hold: { r: 'phoneLook' }, armR: 'holdUp' }], ov: [{ type: 'label', text: 'TUESDAY', until: 1.2 }],
  });
  T.shot({
    t: at('single', 477.4), v: 'apartment.day.hall', cam: C('ivy', 'ms', { move: 'in' }), dust: 0.5,
    chars: [{ id: 'ivy', spec: IH, w: [1.4, -2.9], expr: 'smile', armL: 'hold', armR: 'hold', face: 0.2 }], ov: [{ type: 'label', text: 'WEDNESDAY', until: 1.4 }],
  });
  const GN = T.stage('apartment.night', {
    you: { spec: TEE, w: [-4.15, -3.45], sit: 0.46, expr: 'happy', look: 'ivy', hold: { l: 'controller', r: 'controller' }, armL: 'game', armR: 'game' },
    ivy: { spec: IH, w: [-2.65, -3.45], sit: 0.46, expr: 'smile', look: 'you' },
  }, { dust: 0.4 });
  GN(479.16, 'couch', C(['you', 'ivy'], 'ms', { move: 'in', sitting: true }), { ivy: { spec: IH, w: [-2.65, -3.45], sit: 0.46, expr: 'happy', look: 'you', armL: 'present' } }, { props: [{ type: 'chips', w: [-3.6, 0.45, -1.75], s: 1.2, layer: 'front' }, { type: 'chips', w: [-3.1, 0.45, -1.7], s: 1.1, layer: 'front' }] });
  GN(483.58, 'couch', C('you', 'mcu', { move: 'in', sitting: true }), { you: { spec: TEE, w: [-4.15, -3.45], sit: 0.46, expr: 'happy', hold: { l: 'controller' }, armL: 'game', armR: 'fist', look: 'ivy', fx: ['sparkle'] } });
  const BYE = T.stage('apartment.day', {
    you: { spec: TEE, w: [5.3, -0.75], look: 'ava', expr: 'happy' },
    ava: { w: [4.85, -0.55], look: 'you', expr: 'love', eyesClosed: true, lean: 8, fx: ['hearts'] },
    ivy: { spec: IH, w: [3.4, -2.7], look: 'ava', expr: 'sad', clipAbove: [3.4, 0.93, -2.0] },
  }, { dust: 0.5 });
  BYE(485.38, 'wide', C(['you', 'ava', 'ivy'], 'fs', { move: 'in' }));
  BYE(at('quiet', 488), 'kitchen', C('ivy', 'cu', { move: 'in', amt: 0.12 }), { you: null, ivy: { spec: IH, w: [3.4, -2.7], face: -0.5, expr: 'sad', armL: 'hold', armR: 'hold' } });

  // ------------------------------------------------------------ Ethan notices / the drive
  const E3 = T.stage('apartment.night', {
    ethan: { w: [-3.4, -3.45], sit: 0.46, hold: { l: 'controller', r: 'controller' }, armL: 'game', armR: 'game', expr: 'suspicious', look: 'ivy' },
    you: { spec: TEE, w: [-4.15, -3.45], sit: 0.46, hold: { l: 'controller', r: 'controller' }, armL: 'game', armR: 'game', expr: 'happy', face: 0.05 },
    ivy: { spec: IH, w: [-2.65, -3.45], sit: 0.46, expr: 'smile', look: 'you' },
  }, { dust: 0.4 });
  E3(490.78, 'couch', C('ethan', 'cu', { move: 'in', amt: 0.12, sitting: true }));
  E3(492.06, 'couch', C(['you', 'ethan', 'ivy'], 'ms', { move: 'in', sitting: true }), { ethan: { w: [-3.4, -3.45], sit: 0.46, hold: { l: 'controller', r: 'controller' }, armL: 'game', armR: 'game', expr: 'happy', face: 0 } });
  E3(494.2, 'couch', C('ethan', 'ecu', { move: 'in', amt: 0.1, sitting: true }), { ethan: { w: [-3.4, -3.45], sit: 0.46, expr: 'suspicious', look: [[0, 'ivy'], [0.4, 'you']] } });
  const CAR = T.stage('car.night', {
    you: { spec: TEE, w: [0.42, 0.38, -0.05], sit: 0.2, armL: 'hold', armR: 'hold', expr: 'neutral', face: 0.15 },
    ethan: { w: [-0.42, 0.38, -0.05], sit: 0.2, expr: 'neutral', face: 0.25 },
  }, { light: 'passing', dust: 0.2 });
  T.shot({ t: 494.96, v: 'car.night.outside', cam: Z(1.15, 0.5, 0.55, { move: 'right', amt: 0.06 }), chars: [], dust: 0.2 });
  CAR(at('turned', 496), 'front', C(['you', 'ethan'], 'ms', { move: 'in', sitting: true }), { ethan: { w: [-0.42, 0.38, -0.05], sit: 0.2, expr: 'neutral', face: [[0, -0.2], [0.6, 0.6]] } });
  say('ethan', 497.32, 499.3);
  CAR(497.32, 'passenger', C('ethan', 'mcu', { move: 'in', sitting: true }), { ethan: { w: [-0.42, 0.38, -0.05], sit: 0.2, expr: 'nervous', face: 0.6 } });
  say('you', 499.48, 500.9);
  CAR(499.48, 'driver', C('you', 'mcu', { move: 'in', sitting: true }), { you: { spec: TEE, w: [0.42, 0.38, -0.05], sit: 0.2, armL: 'hold', armR: 'hold', expr: 'smirk', face: -0.2 } });
  say('ethan', 500.98, 502.3);
  CAR(500.98, 'passenger', C('ethan', 'mcu', { move: 'in', sitting: true }), { ethan: { w: [-0.42, 0.38, -0.05], sit: 0.2, expr: 'determined', face: 0.6 } });
  CAR(502.4, 'passenger', C('ethan', 'cu', { move: 'in', amt: 0.1, sitting: true }), { ethan: { w: [-0.42, 0.38, -0.05], sit: 0.2, expr: 'suspicious', face: 0.6 } });
  say('ethan', 503.64, 507.3);
  CAR(503.64, 'front', C(['you', 'ethan'], 'ms', { move: 'in', sitting: true }), {
    ethan: { w: [-0.42, 0.38, -0.05], sit: 0.2, expr: 'smug', face: 0.6, armL: 'gesture', fx: [[0, []], [2.4, ['sparkle']]] },
    you: { spec: TEE, w: [0.42, 0.38, -0.05], sit: 0.2, armL: 'hold', armR: 'hold', expr: 'confused', face: 0.1 },
  });
  CAR(507.42, 'driver', C('you', 'mcu', { move: 'in', sitting: true }), { you: { spec: TEE, w: [0.42, 0.38, -0.05], sit: 0.2, armL: 'hold', armR: 'hold', expr: 'laugh', eyesClosed: true } });
  say('you', 508.5, 510.9);
  CAR(508.5, 'driver', C('you', 'mcu', { move: 'in', sitting: true }), { you: { spec: TEE, w: [0.42, 0.38, -0.05], sit: 0.2, armL: 'hold', armR: 'hold', expr: 'happy', face: -0.3 } });
  say('ethan', 511.0, 515.1);
  CAR(511.0, 'passenger', C('ethan', 'mcu', { move: 'in', sitting: true }), { ethan: { w: [-0.42, 0.38, -0.05], sit: 0.2, expr: 'determined', armL: 'point', face: 0.6 } });
  CAR(512.04, 'passenger', C('ethan', 'cu', { move: 'in', sitting: true }), { ethan: { w: [-0.42, 0.38, -0.05], sit: 0.2, expr: 'smug', armL: 'pointUp', face: 0.6, fx: ['sparkle'] } });
  say('you', 515.24, 516.6);
  CAR(515.24, 'driver', C('you', 'mcu', { move: 'in', sitting: true }), { you: { spec: TEE, w: [0.42, 0.38, -0.05], sit: 0.2, armL: 'hold', armR: 'hold', expr: 'deadpan', face: -0.3 } });
  say('ethan', 516.7, 518.3);
  CAR(516.7, 'passenger', C('ethan', 'mcu', { move: 'in', sitting: true }), { ethan: { w: [-0.42, 0.38, -0.05], sit: 0.2, expr: 'smug', armL: 'cross', armR: 'cross', face: 0.5 } });
  CAR(518.42, 'front', C('you', 'mcu', { move: 'in', sitting: true }), { you: { spec: TEE, w: [0.42, 0.38, -0.05], sit: 0.2, armL: 'hold', armR: 'hold', expr: 'smile', face: [[0, -0.4], [0.3, 0.4], [0.6, -0.4], [0.9, 0.4], [1.2, 0]] } });
  CAR(520.0, 'driver', C('you', 'mcu', { move: 'in', sitting: true }), { you: { spec: TEE, w: [0.42, 0.38, -0.05], sit: 0.2, armL: 'hold', armR: 'hold', expr: 'laugh', face: 0.1 } });
  CAR(523.46, 'driver', C('you', 'cu', { move: 'in', amt: 0.1, sitting: true }), { you: { spec: TEE, w: [0.42, 0.38, -0.05], sit: 0.2, armL: 'hold', armR: 'hold', expr: 'nervous', face: 0.1 } });
  CAR(526.04, 'driver', C('you', 'ecu', { move: 'in', amt: 0.16, sitting: true }), { you: { spec: TEE, w: [0.42, 0.38, -0.05], sit: 0.2, armL: 'hold', armR: 'hold', expr: 'nervous', fx: ['sweat'], face: 0 } });

  // ------------------------------------------------------------ the rooftop
  const RT = T.stage('rooftop.night', {
    ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'sad', armL: 'hold', armR: 'hold' },
    you: { spec: TEE, w: [1.15, -4.05], expr: 'happy', look: 'ivy' },
  }, { dust: 0.5 });
  RT(526.8, 'wide', Z(1.1, 0.5, 0.45, { move: 'in', amt: 0.08 }), {
    you: { spec: TEE, w: [1.15, -4.05], expr: 'happy', look: 'ivy', hold: { r: 'phoneLook' }, armR: 'holdUp' },
  }, { fadeIn: 0.3, ov: [{ type: 'pill', text: '3 DAYS BEFORE', until: 3.2 }] });
  RT(530.08, 'stand', C(['you', 'ivy'], 'ms', { move: 'in', sitting: true }), {
    you: { spec: TEE, w: [1.15, -4.05], expr: 'happy', look: 'ivy', hold: { r: 'phoneLook' }, armR: 'holdUp' },
    ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'neutral', look: 'you', back: true },
  });
  RT(535.38, 'wide', Z(2.2, 0.45, 0.28, { move: 'right' }), { you: null, ivy: null }, { ov: [{ type: 'label', text: 'STRING LIGHTS ✓', until: 1.2 }] });
  RT(536.58, 'bench', C('you', 'mcu', { move: 'in' }), { you: { spec: TEE, w: [1.15, -4.05], expr: 'happy', face: 0.2, hold: { r: 'phoneLook' }, armR: 'holdUp' } }, { ov: [{ type: 'label', text: 'PLAYLIST ✓', until: 1.1 }] });
  RT(537.7, 'bench', C('you', 'mcu', { move: 'in' }), { you: { spec: TEE, w: [1.15, -4.05], expr: 'happy', face: 0.2, hold: { r: 'phoneLook' }, armR: 'holdUp' } }, { ov: [{ type: 'label', text: 'RESERVATION ✓', until: 1.4 }] });
  RT(539.12, 'bench', C(['you', 'ivy'], 'ms', { move: 'in' }), { you: { spec: TEE, w: [1.15, -4.05], expr: 'happy', armR: 'fist', look: 'ivy', fx: ['sparkle'] } });
  T.shot({
    t: 540.76, v: 'apartment.night.couch', cam: C('ava', 'mcu', { move: 'in', sitting: true }), dust: 0.3,
    chars: [{ id: 'ava', spec: spec.avaBakery, w: [-3.4, -3.45], sit: 0.46, expr: 'neutral', eyesClosed: true, tilt: 18, lean: -8, armL: 'hold', armR: 'hold', fx: ['zzz'] }],
    ov: [{ type: 'label', text: 'DOWNSTAIRS', until: 2 }],
  });
  RT(544.84, 'bench', C('ivy', 'mcu', { move: 'in', sitting: true }), { ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'sad', armL: 'hold', armR: 'hold', face: -0.3 } });
  RT(547.04, 'bench', C('ivy', 'cu', { move: 'in', amt: 0.12, sitting: true }), { ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'sad', armL: 'hold', armR: 'hold', face: -0.3 } });
  RT(548.64, 'bench', C('you', 'mcu', { move: 'in' }), { you: { spec: TEE, w: [1.15, -4.05], expr: 'worried', look: 'ivy', fx: ['sweat'] } }, { ov: [{ type: 'label', text: '🚨 MEDICAL EMERGENCY 🚨', at: 0.8, until: 3.5 }] });
  say('you', 552.84, 554.5);
  RT(552.84, 'bench', C(['you', 'ivy'], 'ms', { move: 'in', sitting: true }), { you: { spec: TEE, w: [1.15, -4.05], expr: 'worried', look: 'ivy', armR: 'open' } });
  RT(554.62, 'bench', C('ivy', 'cu', { move: 'in', sitting: true }), { ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'nervous', armL: 'hold', armR: 'hold', face: -0.2 } });
  say('ivy', 557.52, 561.1);
  RT(557.52, 'bench', C('ivy', 'mcu', { move: 'in', sitting: true }), { ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'nervous', armL: 'hold', armR: 'hold', look: 'you' } });
  say('you', 561.2, 562.4);
  RT(561.2, 'bench', C('you', 'mcu', { move: 'in' }), { you: { spec: TEE, w: [1.15, -4.05], expr: 'smile', look: 'ivy', armL: 'shrug', armR: 'shrug' } });
  RT(562.48, 'bench', C('ivy', 'cu', { move: 'in', amt: 0.1, sitting: true }), { ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'sad', armL: 'hold', armR: 'hold', look: 'you' } });
  RT(563.76, 'bench', C('you', 'cu', { move: 'in', amt: 0.1 }), { you: { spec: TEE, w: [1.15, -4.05], expr: 'worried', look: 'ivy' } });
  RT(565.76, 'bench', C('ivy', 'cu', { move: 'in', sitting: true }), { ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'nervous', eyesClosed: true, armL: 'hold', armR: 'hold', face: 0.1 } });
  say('ivy', 567.44, 568.7);
  RT(567.44, 'bench', C('ivy', 'ecu', { move: 'in', amt: 0.1, sitting: true }), { ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'blush', armL: 'hold', armR: 'hold', look: 'you' } });
  RT(568.78, 'bench', C('you', 'cu', { move: 'in' }), { you: { spec: TEE, w: [1.15, -4.05], expr: 'deadpan', look: 'ivy', eyesClosed: [[0, false], [0.25, true], [0.45, false]] } });
  say('you', 569.82, 575.1);
  RT(569.82, 'bench', C('you', 'mcu', { move: 'in' }), { you: { spec: TEE, w: [1.15, -4.05], expr: 'happy', look: 'ivy', armR: 'gesture' } });
  RT(573.78, 'bench', C(['you', 'ivy'], 'ms', { move: 'in', sitting: true }), { you: { spec: TEE, w: [1.15, -4.05], expr: 'happy', look: 'ivy', armR: 'pointUp' }, ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'sad', armL: 'hold', armR: 'hold', look: 'you' } });
  say('ivy', 575.22, 578.2);
  RT(575.22, 'bench', C('ivy', 'mcu', { move: 'in', sitting: true }), { ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'worried', look: 'you' } });
  RT(576.66, 'bench', C('ivy', 'cu', { move: 'in', amt: 0.1, sitting: true }), { ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'blush', look: 'you' } });
  RT(578.36, 'bench', C('you', 'cu', { move: 'in', amt: 0.12, shake: 0.4 }), { you: { spec: TEE, w: [1.15, -4.05], expr: 'shocked', look: 'ivy', fx: ['excl'] } });
  RT(579.32, 'bench', C('ivy', 'ecu', { move: 'in', sitting: true }), { ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'sad', look: 'you' } });
  RT(580.04, 'stand', C(['you', 'ivy'], 'ms', { move: 'in', amt: 0.1, sitting: true }), { you: { spec: TEE, w: [1.15, -4.05], expr: 'shocked', look: 'ivy' }, ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'sad', look: 'you' } });
  RT(583.92, 'bench', C('ivy', 'cu', { move: 'in', sitting: true }), { ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'sad', look: 'you', fx: ['tears'] } });
  RT(586.38, 'bench', C('you', 'ecu', { move: 'in', amt: 0.2 }), { you: { spec: TEE, w: [1.15, -4.05], expr: 'deadpan', look: 'ivy', fx: ['scribble'] } });
  say('ivy', 589.36, at('she', 590.8));
  say('ivy', 592.62, 607.2);
  RT(589.36, 'bench', C('ivy', 'mcu', { move: 'in', sitting: true }), { ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'nervous', look: 'you', armL: 'open', armR: 'open' } });
  RT(592.62, 'bench', C('ivy', 'mcu', { move: 'in', sitting: true }), { ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'smile', look: 'you', armL: 'hold', armR: 'hold' } });
  RT(594.98, 'bench', C('you', 'mcu', { move: 'in' }), { you: { spec: TEE, w: [1.15, -4.05], expr: 'surprised', look: 'ivy' } });
  RT(596.32, 'bench', C('ivy', 'cu', { move: 'in', sitting: true }), { ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'smile', look: 'you', armL: 'hold', armR: 'hold' } });
  T.shot({
    t: 597.9, v: 'airport.day.cafe', cam: C(['you', 'ava'], 'ms', { move: 'in' }), tint: FL, dust: 0.5,
    chars: [{ id: 'you', w: [11.2, -6.8], hold: { r: 'coffee' }, armR: 'present', expr: 'happy', look: 'ava' }, { id: 'ava', w: [12.1, -6.9], expr: 'love', look: 'you', fx: ['hearts'] }],
  });
  T.shot({
    t: 599.94, v: 'apartment.evening.couch', cam: C(['you', 'ava'], 'ms', { move: 'in', sitting: true }), tint: FL, dust: 0.5,
    chars: [{ id: 'you', w: [-4.15, -3.45], sit: 0.46, expr: 'smile', look: 'ava' }, { id: 'ava', w: [-3.4, -3.45], sit: 0.46, expr: 'sad', fx: ['tears'], tilt: -8 }],
  });
  RT(601.98, 'bench', C('ivy', 'mcu', { move: 'in', sitting: true }), { ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'sad', look: 'you', armL: 'hold', armR: 'hold' } });
  RT(at('why', 605), 'bench', C('ivy', 'cu', { move: 'in', amt: 0.12, sitting: true }), { ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'sad', look: 'you', fx: ['tears'] } });
  RT(607.3, 'back', Z(1.0, 0.5, 0.5, { move: 'out', amt: 0.1 }), { you: { spec: TEE, w: [1.15, -4.05], back: true, face: -0.4 }, ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, back: true } }, { dust: 0.8 });
  T.shot({ t: 608.44, v: 'rooftop.night.sky', cam: Z(1.1, 0.5, 0.6, { move: 'down', amt: 0.08 }), chars: [], dust: 0.8 });
  RT(610.7, 'back', Z(1.3, 0.5, 0.55, { move: 'in', amt: 0.06 }), { you: { spec: TEE, w: [1.15, -4.05], back: true, face: -0.4 }, ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, back: true } });
  RT(612.68, 'bench', C('you', 'cu', { move: 'in', amt: 0.1 }), { you: { spec: TEE, w: [1.15, -4.05], expr: 'nervous', look: 'ivy', armR: 'scratch' } });
  // he sits down
  const SAT = { spec: TEE, w: [0.45, -4.4], sit: 0.45, expr: 'smile', look: 'ivy' };
  RT(616.38, 'bench', C(['you', 'ivy'], 'ms', { move: 'in', sitting: true }), {
    you: { spec: TEE, w: [1.15, -4.05], walk: { w: [0.45, -4.4], t0: 0.2, t1: 1.6 }, sit: [[0, false], [1.6, 0.45]], expr: 'smile', look: 'ivy' },
  });
  say('you', 619.46, 624.2);
  RT(619.46, 'bench', C('you', 'mcu', { move: 'in', sitting: true }), { you: Object.assign({}, SAT, { expr: 'smile' }) });
  RT(624.34, 'bench', C('you', 'cu', { move: 'in', sitting: true }), { you: Object.assign({}, SAT, { expr: 'neutral', eyesClosed: [[0, false], [0.3, true], [1.0, false]] }) });
  say('you', 625.68, 629.6);
  RT(625.68, 'bench', C('you', 'mcu', { move: 'in', sitting: true }), { you: Object.assign({}, SAT, { expr: 'determined' }) });
  RT(627.56, 'bench', C(['you', 'ivy'], 'ms', { move: 'in', sitting: true }), { you: Object.assign({}, SAT, { expr: 'smile' }) });
  RT(629.74, 'bench', C('ivy', 'cu', { move: 'in', sitting: true }), { ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'sad', look: 'you', tilt: [[0, 0], [0.4, 6], [0.8, 0], [1.2, 6], [1.6, 0]] } });
  RT(631.28, 'bench', C('ivy', 'ecu', { move: 'in', sitting: true }), { ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'smile', look: 'you', fx: ['tears'] } });
  say('ivy', 634.22, 635.9);
  say('ivy', 637.68, 642.8);
  RT(634.22, 'bench', C('ivy', 'mcu', { move: 'in', sitting: true }), { ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'smile', look: 'you', fx: ['tears'] } });
  RT(636.0, 'bench', C(['you', 'ivy'], 'ms', { move: 'in', sitting: true }), { you: SAT, ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'laugh', eyesClosed: true, look: 'you' } });
  RT(639.52, 'bench', C('ivy', 'mcu', { move: 'in', sitting: true }), { ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'smile', look: 'you', fx: ['tears'] } });
  say('you', 642.94, 644.4);
  RT(642.94, 'bench', C('you', 'mcu', { move: 'in', sitting: true }), { you: Object.assign({}, SAT, { expr: 'smirk', armL: 'shrug', armR: 'shrug' }) });
  say('ivy', 644.48, 646.1);
  RT(644.48, 'bench', C('ivy', 'mcu', { move: 'in', sitting: true }), { ivy: { spec: IH, w: [-0.45, -4.4], sit: 0.45, expr: 'laugh', look: 'you' } });
  say('you', 646.24, 647.8);
  RT(646.24, 'bench', C('you', 'mcu', { move: 'in', sitting: true }), { you: Object.assign({}, SAT, { expr: 'smile' }) });
  RT(647.96, 'bench', C(['you', 'ivy'], 'ms', { move: 'in', sitting: true }), {
    you: SAT,
    ivy: { spec: IH, w: [-0.45, -4.4], sit: [[0, 0.45], [0.8, false]], expr: 'sad', armR: [[0, 'hold'], [1.4, 'face'], [2.6, 'down']], look: 'you' },
  });
  RT(at('walked', 650), 'door', C('ivy', 'fs', { move: 'in' }), {
    you: null, ivy: { spec: IH, w: [1.8, 2.0], walk: { w: [4.0, 3.9], t0: 0, t1: 2.2 }, back: true, face: 0.4 },
  });
  RT(652.24, 'door', C('ivy', 'ms', { move: 'in' }), { you: null, ivy: { spec: IH, w: [4.0, 3.9], back: [[0, true], [0.8, false]], face: -0.5, expr: 'sad' } });
  say('ivy', 653.56, 655.4);
  RT(653.56, 'door', C('ivy', 'mcu', { move: 'in' }), { you: null, ivy: { spec: IH, w: [4.0, 3.9], face: -0.5, expr: 'sad', fx: ['tears'] } });
  say('you', 655.5, 657.9);
  RT(655.5, 'bench', C('you', 'mcu', { move: 'in', sitting: true }), { ivy: null, you: Object.assign({}, SAT, { expr: 'sad', face: -0.5, look: null }) });
  RT(658.04, 'door', Z(1.25, 0.6, 0.5, { move: 'in', amt: 0.05 }), { you: null, ivy: null }, { fadeOut: 0.6 });

  // ------------------------------------------------------------ 2 AM
  const LIE = { feet: [-1.55, 0.62, -0.25], head: [-1.55, 0.62, -1.75] };
  const CR = T.stage('bedroom.cody', { you: { spec: TEE, lie: LIE, expr: 'worried', armL: 'down', armR: 'down' } }, { dust: 0.3 });
  CR(660.12, 'top', Z(1.2, 0.5, 0.5, { move: 'in', amt: 0.1 }), {}, { fadeIn: 0.4, ov: [{ type: 'pill', text: '1:12 AM', until: 1.6 }] });
  CR(661.76, 'top', C('you', 'cu', { move: 'in' }), { you: { spec: TEE, lie: LIE, expr: 'sad', armL: 'down', armR: 'down' } });
  CR(663.06, 'bed', C('you', 'ms', { move: 'in' }), { you: { spec: TEE, lie: null, w: [-0.95, -1.0], sit: 0.6, expr: 'worried', hold: { r: 'phone' }, armR: 'phone', face: 0.2 } }, { ov: [{ type: 'pill', text: '2:00 AM', until: 3.5 }, { type: 'call', name: 'Ethan', sub: 'calling…', at: 0.4, until: 3.2 }] });
  const EB = T.stage('bedroom.ethan', { ethan: { lie: LIE, expr: 'neutral', eyesClosed: false, hold: { r: 'phone' }, armR: 'phone' } }, { dust: 0.3 });
  EB(665.06, 'top', C('ethan', 'cu', { move: 'in' }), { ethan: { lie: LIE, expr: 'surprised', hold: { r: 'phone' }, armR: 'phone' } });
  const ES = { lie: null, w: [-0.95, -1.0], sit: 0.6, hold: { r: 'phone' }, armR: 'phone', face: -0.2 };
  say('ethan', 666.74, 668.3);
  EB(666.74, 'bed', C('ethan', 'mcu', { move: 'in', shake: 0.5 }), { ethan: Object.assign({}, ES, { expr: 'happy', armL: 'point', fx: ['pop'] }) });
  say('you', 668.38, 669.7);
  CR(668.38, 'bed', C('you', 'mcu', { move: 'in' }), { you: { spec: TEE, lie: null, w: [-0.95, -1.0], sit: 0.6, expr: 'annoyed', hold: { r: 'phone' }, armR: 'phone', armL: 'face' } });
  say('ethan', 669.78, 672.9);
  EB(669.78, 'bed', C('ethan', 'mcu', { move: 'in', shake: 0.8 }), { ethan: Object.assign({}, ES, { w: [-0.5, -1.0], sit: false, expr: 'laugh', armL: 'fist', fx: ['pop'] }) });
  EB(671.34, 'bed', C('ethan', 'cu', { move: 'in', shake: 0.8 }), { ethan: Object.assign({}, ES, { w: [-0.5, -1.0], sit: false, expr: 'happy', armL: 'pointUp', fx: ['sparkle'] }) });
  say('you', 673.04, 676.0);
  CR(673.04, 'bed', C('you', 'mcu', { move: 'in' }), { you: { spec: TEE, lie: null, w: [-0.95, -1.0], sit: 0.6, expr: 'angry', hold: { r: 'phone' }, armR: 'phone', armL: 'open', fx: ['anger'] } });
  say('ethan', 676.18, 677.8);
  EB(676.18, 'bed', C('ethan', 'mcu', { move: 'in' }), { ethan: Object.assign({}, ES, { expr: 'smug' }) });
  EB(677.96, 'bed', C('ethan', 'cu', { move: 'in', amt: 0.1 }), { ethan: Object.assign({}, ES, { expr: 'neutral' }) });
  say('ethan', 679.86, 681.7);
  EB(679.86, 'bed', C('ethan', 'mcu', { move: 'in' }), { ethan: Object.assign({}, ES, { expr: 'worried' }) });
  const LP = { spec: TEE, lie: LIE, expr: 'neutral', hold: { r: 'phone' }, armR: 'phone', armL: 'down' };
  CR(681.84, 'top', Z(1.3, 0.5, 0.5, { move: 'in', amt: 0.12 }), { you: LP });
  CR(683.34, 'top', C('you', 'ecu', { move: 'in' }), { you: Object.assign({}, LP, { expr: 'worried' }) });
  CR(684.94, 'top', C('you', 'cu', { move: 'in' }), { you: Object.assign({}, LP, { expr: 'nervous' }) });
  CR(687.34, 'top', C('you', 'cu', { move: 'in' }), { you: Object.assign({}, LP, { expr: 'nervous' }) }, { ov: [{ type: 'label', text: 'ACT NORMAL', until: 1.1 }] });
  CR(688.5, 'top', C('you', 'cu', { move: 'in' }), { you: Object.assign({}, LP, { expr: 'worried' }) }, { ov: [{ type: 'label', text: 'SURVIVE THE ANNIVERSARY', until: 1.35 }] });
  CR(689.9, 'top', C('you', 'cu', { move: 'in' }), { you: Object.assign({}, LP, { expr: 'sad' }) }, { ov: [{ type: 'label', text: 'MOVE ON', until: 0.85 }] });
  CR(690.78, 'bed', C('you', 'mcu', { move: 'in' }), { you: { spec: TEE, lie: null, w: [-0.95, -1.0], sit: 0.6, expr: 'sad', hold: { r: 'phone' }, armR: 'phone', face: 0.2 } });
  say('you', 693.66, 694.8);
  CR(693.66, 'bed', C('you', 'cu', { move: 'in', amt: 0.1 }), { you: { spec: TEE, lie: null, w: [-0.95, -1.0], sit: 0.6, expr: 'determined', hold: { r: 'phone' }, armR: 'phone', face: 0.2 } });
  EB(694.92, 'bed', C('ethan', 'mcu', { move: 'in' }), { ethan: Object.assign({}, ES, { expr: 'neutral' }) });
  EB(696.3, 'bed', C('ethan', 'cu', { move: 'in', amt: 0.1 }), { ethan: Object.assign({}, ES, { expr: 'determined', fx: ['sparkle'] }) });
  say('ethan', 700.32, 706.1);
  T.shot({
    t: 700.32, split: [
      { v: 'bedroom.cody.bed', cam: C('you', 'mcu', { move: 'in' }), chars: [{ id: 'you', spec: TEE, w: [-0.95, -1.0], sit: 0.6, hold: { r: 'phone' }, armR: 'phone', expr: 'worried', face: 0.2 }] },
      { v: 'bedroom.ethan.bed', cam: C('ethan', 'mcu', { move: 'in' }), chars: [Object.assign({ id: 'ethan' }, ES, { expr: 'determined', armL: 'pointUp' })] },
    ],
  });
  EB(703.28, 'bed', C('ethan', 'cu', { move: 'in', amt: 0.12 }), { ethan: Object.assign({}, ES, { expr: 'determined' }) }, { fadeOut: 0.4 });
});
