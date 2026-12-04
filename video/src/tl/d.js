// Section D (11:46 - 14:07): telling Ava, Ivy in the hoodie.
TL.add(function (T) {
  const { C, Z, at, say, spec } = T;
  const IH = spec.ivyHoodie;
  const AVA = { w: [2.95, 1.05], sit: 0.47, look: 'you', clipAbove: [2.95, 0.76, 0.85], clipIn: 'table' };
  const YOU_SIT = { w: [2.95, 2.35], sit: 0.47, look: 'ava' };

  // arriving
  T.shot({
    t: 706.32, v: 'apartment.frontopen.door', cam: C('you', 'fs', { move: 'in' }), dust: 0.6, fadeIn: 0.4,
    chars: [{ id: 'you', w: [7.2, 0.0], walk: { w: [5.9, 0.5], t0: 0.3, t1: 2.6 }, face: -0.5, expr: 'nervous', hold: { r: 'coffee' }, armR: 'hold' }],
    ov: [{ type: 'pill', text: 'THE NEXT MORNING', until: 3.2 }],
  });
  T.shot({
    t: 709.92, v: 'apartment.frontopen.door', cam: C('you', 'mcu', { move: 'in' }), dust: 0.6,
    chars: [{ id: 'you', w: [5.9, 0.5], face: -0.3, expr: 'smile', hold: { r: 'coffee' }, armR: 'holdUp' }],
    ov: [{ type: 'label', text: 'CARAMEL', until: 0.9 }, { type: 'label', text: 'EXTRA CARAMEL', at: 0.92, until: 1.9 }],
  });
  T.shot({
    t: 711.76, v: 'apartment.frontopen.door', cam: C('you', 'cu', { move: 'in' }), dust: 0.6,
    chars: [{ id: 'you', w: [5.9, 0.5], face: -0.3, expr: 'nervous', hold: { r: 'coffee' }, armR: 'shake', fx: ['sweat'] }],
  });
  T.shot({ t: 714.38, v: 'apartment.day.hall', cam: Z(1.9, 0.49, 0.52, { move: 'in', amt: 0.1 }), chars: [], dust: 0.5 });

  const TB = T.stage('apartment.day', {
    ava: Object.assign({ expr: 'neutral', armL: 'hold', armR: 'hold' }, AVA),
    you: { w: [5.0, 0.3], expr: 'nervous', hold: { r: 'coffee' }, armR: 'hold', look: 'ava' },
    ivy: null,
  }, { dust: 0.5 });
  TB(716.56, 'table', C(['ava', 'you'], 'ms', { move: 'in', sitting: true }), { ava: Object.assign({}, AVA, { expr: 'neutral', look: [3.0, 0.0] }) });
  TB(718.66, 'table', C('ava', 'mcu', { move: 'in', sitting: true }), { ava: Object.assign({}, AVA, { expr: 'sad' }) });
  TB(721.48, 'table', C('you', 'mcu', { move: 'in' }), { you: { w: [5.0, 0.3], expr: 'worried', hold: { r: 'coffee' }, armR: 'hold', look: 'ava', fx: ['sweat'] } });
  say('you', 723.12, 725.5);
  TB(723.12, 'table', C('you', 'mcu', { move: 'in' }), { you: { w: [5.0, 0.3], expr: 'nervous', hold: { r: 'coffee' }, armR: 'hold', armL: 'open', look: 'ava' } });
  say('ava', 725.6, 726.5);
  TB(725.6, 'table', C('ava', 'cu', { move: 'in', sitting: true }), { ava: Object.assign({}, AVA, { expr: 'neutral' }) });
  TB(726.62, 'table', C('you', 'cu', { move: 'in', amt: 0.14, shake: 0.4 }), { you: { w: [5.0, 0.3], expr: 'shocked', hold: { r: 'coffee' }, armR: 'hold', look: 'ava', fx: ['excl'] } });
  say('you', 728.3, 729.4);
  TB(728.3, 'table', C('you', 'mcu', { move: 'in' }), { you: { w: [5.0, 0.3], expr: 'worried', hold: { r: 'coffee' }, armR: 'hold', look: 'ava' } });
  TB(729.54, 'table', C('ava', 'mcu', { move: 'in', sitting: true }), { ava: Object.assign({}, AVA, { expr: 'sad', tilt: [[0, 0], [0.35, 7], [0.7, 0]] }) });
  say('ava', 730.78, 737.8);
  TB(730.78, 'table', C('ava', 'mcu', { move: 'in', sitting: true }), { ava: Object.assign({}, AVA, { expr: 'sad' }) });
  T.shot({
    t: 732.78, v: 'bedroom.ivy.top', cam: Z(1.25, 0.5, 0.5, { move: 'in', amt: 0.1 }), dust: 0.2, tint: 'rgba(20,20,70,0.35)',
    chars: [
      { id: 'ava', spec: spec.avaPJ, lie: { feet: [-1.8, 0.62, -0.25], head: [-1.8, 0.62, -1.75] }, expr: 'sad', eyesClosed: true, armL: 'hugWrap', armR: 'down' },
      { id: 'ivy', spec: IH, lie: { feet: [-1.3, 0.62, -0.3], head: [-1.3, 0.62, -1.7] }, expr: 'sad', fx: ['tears'], armL: 'face', armR: 'down' },
    ], ov: [{ type: 'pill', text: '3:00 AM', until: 3.4 }, { type: 'label', text: 'LIKE WHEN WE WERE KIDS', at: 2.0, until: 3.4 }],
  });
  TB(736.3, 'table', C('ava', 'cu', { move: 'in', sitting: true }), { ava: Object.assign({}, AVA, { expr: 'sad', eyesClosed: [[0, false], [0.6, true], [1.2, false]] }) });
  TB(737.88, 'table', C(['ava', 'you'], 'ms', { move: 'in', sitting: true }), { you: { w: [5.0, 0.3], expr: 'worried', armR: 'down', look: 'ava' } }, { props: [{ type: 'cup', w: [3.95, 0.79, 1.75], s: 0.8, layer: 'front' }] });
  const CUP = [{ type: 'cup', w: [3.95, 0.79, 1.75], s: 0.8, layer: 'front' }];
  say('you', 739.38, 743.1);
  TB(739.38, 'table', C('you', 'mcu', { move: 'in' }), { you: { w: [5.0, 0.3], expr: 'worried', armL: 'open', armR: 'open', look: 'ava', fx: ['sweat'] } }, { props: CUP });
  say('ava', 743.22, 744.5);
  TB(743.22, 'table', C('ava', 'mcu', { move: 'in', sitting: true }), { ava: Object.assign({}, AVA, { expr: 'neutral', look: [3.0, 0] }) }, { props: CUP });
  TB(744.64, 'table', C('ava', 'cu', { move: 'in', sitting: true }), { ava: Object.assign({}, AVA, { expr: 'neutral' }) }, { props: CUP });
  say('ava', 745.96, 748.7);
  TB(745.96, 'table', C('ava', 'mcu', { move: 'in', sitting: true }), { ava: Object.assign({}, AVA, { expr: 'neutral' }) }, { props: CUP });
  TB(748.84, 'wide', C(['ava', 'you'], 'fs', { move: 'in', amt: 0.05, sitting: true }), {}, { props: CUP });
  say('you', 749.8, 752.5);
  TB(749.8, 'table', C('you', 'mcu', { move: 'in' }), { you: { w: [5.0, 0.3], expr: 'confused', armL: 'open', look: 'ava' } }, { props: CUP });
  TB(752.6, 'table', C('ava', 'cu', { move: 'in', sitting: true }), { ava: Object.assign({}, AVA, { expr: 'sad', eyesClosed: [[0, true], [1.2, false]] }) }, { props: CUP });
  say('ava', 754.32, 758.0);
  TB(754.32, 'table', C('ava', 'mcu', { move: 'in', sitting: true }), { ava: Object.assign({}, AVA, { expr: 'sad' }) }, { props: CUP });
  // he sits down across from her (side view from here)
  const TS = T.stage('apartment.day', {
    ava: Object.assign({ expr: 'neutral', armL: 'hold', armR: 'hold' }, AVA),
    you: Object.assign({ expr: 'worried', armL: 'hold', armR: 'hold' }, YOU_SIT),
    ivy: null,
  }, { dust: 0.5, props: CUP });
  TS(758.08, 'tableSide', C(['ava', 'you'], 'ms', { move: 'in', sitting: true }), {
    you: { w: [3.6, 2.6], walk: { w: [2.95, 2.35], t0: 0, t1: 1.2 }, sit: [[0, false], [1.2, 0.47]], look: 'ava', expr: 'worried' },
  });
  say('you', 759.9, 762.0);
  TS(759.9, 'tableSide', C('you', 'mcu', { move: 'in', sitting: true }), { you: Object.assign({ expr: 'determined', armL: 'open' }, YOU_SIT) });
  TS(762.14, 'tableSide', C('ava', 'cu', { move: 'in', amt: 0.1, sitting: true }), { ava: Object.assign({ expr: 'suspicious' }, AVA) });
  TS(764.9, 'tableSide', C('ava', 'mcu', { move: 'in', sitting: true }), { ava: Object.assign({ expr: [[0, 'neutral'], [1.2, 'smile']] }, AVA) });
  say('ava', 767.92, 771.9);
  TS(767.92, 'tableSide', C('ava', 'mcu', { move: 'in', sitting: true }), { ava: Object.assign({ expr: 'smile' }, AVA) });
  TS(769.52, 'tableSide', C(['ava', 'you'], 'ms', { move: 'in', sitting: true }), { ava: Object.assign({ expr: 'happy' }, AVA), you: Object.assign({ expr: 'surprised' }, YOU_SIT) });
  say('you', 772.02, 773.6);
  TS(772.02, 'tableSide', C('you', 'mcu', { move: 'in', sitting: true }), { you: Object.assign({ expr: 'worried' }, YOU_SIT) });
  say('ava', 773.74, 775.3);
  TS(773.74, 'tableSide', C('ava', 'mcu', { move: 'in', sitting: true }), { ava: Object.assign({ expr: 'happy', fx: ['hearts'] }, AVA) });
  TS(775.48, 'tableSide', C('ava', 'cu', { move: 'in', sitting: true }), { ava: Object.assign({ expr: 'bored', eyesClosed: [[0, true], [0.9, false]] }, AVA) });
  say('ava', 776.78, 783.0);
  TS(776.78, 'tableSide', C('ava', 'mcu', { move: 'in', sitting: true }), { ava: Object.assign({ expr: 'smile', armL: 'gesture' }, AVA) });
  TS(779.92, 'tableSide', C(['ava', 'you'], 'ms', { move: 'in', sitting: true }), { ava: Object.assign({ expr: 'smirk', armL: 'point' }, AVA), you: Object.assign({ expr: 'blush' }, YOU_SIT) });
  TS(783.12, 'tableSide', C('you', 'mcu', { move: 'in', sitting: true }), { you: Object.assign({ expr: 'laugh', eyesClosed: true }, YOU_SIT) });
  say('you', 785.9, 786.7);
  TS(785.9, 'tableSide', C('you', 'cu', { move: 'in', sitting: true }), { you: Object.assign({ expr: 'smile' }, YOU_SIT) });
  say('ava', 786.76, 787.9);
  TS(786.76, 'tableSide', C('ava', 'cu', { move: 'in', sitting: true }), { ava: Object.assign({ expr: 'smug' }, AVA) });
  TS(787.96, 'tableSide', C('ava', 'mcu', { move: 'in', sitting: true }), { ava: Object.assign({ expr: 'happy', eyesClosed: true, hold: { r: 'coffee' }, armR: 'holdUp' }, AVA) }, { props: [] });
  say('ava', 790.18, 794.4);
  TS(790.18, 'tableSide', C(['ava', 'you'], 'ms', { move: 'in', sitting: true }), { ava: Object.assign({ expr: 'smile', hold: { r: 'coffee' }, armR: 'hold' }, AVA), you: Object.assign({ expr: 'smile' }, YOU_SIT) }, { props: [] });

  // Ivy comes out
  const IVY = T.stage('apartment.dooropen', {
    ava: Object.assign({ expr: 'neutral', hold: { r: 'coffee' }, armR: 'hold' }, AVA),
    you: Object.assign({ expr: 'surprised' }, YOU_SIT),
    ivy: { spec: IH, w: [1.45, -1.2], expr: 'sad', armL: 'hold', armR: 'hold', look: 'you' },
  }, { dust: 0.5 });
  IVY(794.52, 'hall', Z(1.6, 0.5, 0.5, { move: 'in', amt: 0.08 }), { ava: null, you: null, ivy: { spec: IH, w: [0.8, -4.05], expr: 'sad', armL: 'hold', armR: 'hold', face: 0.2, showAt: 0.8 } });
  IVY(797.34, 'wide', C('ivy', 'fs', { move: 'in' }), { ivy: { spec: IH, w: [0.8, -4.0], walk: { w: [1.45, -1.2], t0: 0.1, t1: 2.0, linear: true }, expr: 'sad', armL: 'hold', armR: 'hold', face: 0.4 } });
  IVY(799.26, 'hall', C('ivy', 'cu', { move: 'in' }), { ava: null, you: null, ivy: { spec: IH, w: [1.45, -1.2], expr: 'sad', armL: 'hold', armR: 'hold', face: 0.6 } });
  IVY(800.74, 'hall', C('ivy', 'mcu', { move: 'in' }), { ava: null, you: null, ivy: { spec: IH, w: [1.45, -1.2], expr: 'sad', armL: 'hold', armR: 'hold', face: 0.6, fx: ['scribble'] } });
  IVY(802.32, 'wide', C(['ivy', 'you', 'ava'], 'fs', { move: 'in' }), { ivy: { spec: IH, w: [1.45, -1.2], expr: 'surprised', armL: 'hold', armR: 'hold', look: 'you' }, you: Object.assign({ expr: 'surprised', look: 'ivy' }, YOU_SIT) });
  IVY(804.5, 'wide', C(['ivy', 'you', 'ava'], 'ws', { move: 'in', amt: 0.05 }), { ivy: { spec: IH, w: [1.45, -1.2], expr: 'nervous', armL: 'hold', armR: 'hold', look: 'you' }, you: Object.assign({ expr: 'nervous', look: 'ivy' }, YOU_SIT), ava: Object.assign({ expr: 'neutral', look: 'ivy' }, AVA) });
  IVY(806.64, 'hall', C('ivy', 'mcu', { move: 'in' }), { ava: null, you: null, ivy: { spec: IH, w: [1.45, -1.2], expr: 'nervous', armL: 'chin', face: 0.6 } });
  say('ivy', 808.34, 809.8);
  IVY(808.34, 'hall', C('ivy', 'cu', { move: 'in' }), { ava: null, you: null, ivy: { spec: IH, w: [1.45, -1.2], expr: 'smile', armL: 'wave', face: 0.6 } });
  // closer: Ivy now at the table
  const IV2 = { spec: IH, w: [2.35, 0.35], expr: 'smile', armL: 'hold', armR: 'hold', look: 'you' };
  IVY(809.9, 'tableSide', C('you', 'mcu', { move: 'in', sitting: true }), { ivy: IV2, you: Object.assign({ expr: 'smile', look: 'ivy' }, YOU_SIT) });
  say('you', 811.26, 812.1);
  IVY(811.26, 'tableSide', C('you', 'cu', { move: 'in', sitting: true }), { ivy: IV2, you: Object.assign({ expr: 'smile', look: 'ivy' }, YOU_SIT) });
  IVY(812.22, 'table', C('ivy', 'mcu', { move: 'in' }), { you: null, ivy: Object.assign({}, IV2, { expr: 'nervous', armL: 'holdUp', armR: 'holdUp' }) });
  say('ivy', 814.12, 816.0);
  IVY(814.12, 'table', C('ivy', 'mcu', { move: 'in' }), { you: null, ivy: Object.assign({}, IV2, { expr: 'sad', armL: 'holdUp', armR: 'holdUp' }) });
  IVY(816.12, 'table', C(['ivy', 'ava'], 'ms', { move: 'in', sitting: true }), { you: null, ivy: Object.assign({}, IV2, { expr: 'sad', armL: 'pointUp', armR: 'pointUp' }), ava: Object.assign({ expr: 'neutral', look: 'ivy' }, AVA) });
  IVY(817.78, 'tableSide', C('you', 'mcu', { move: 'in', sitting: true }), { ivy: IV2, you: Object.assign({ expr: 'smile', look: 'ivy', face: [[0, -0.5], [0.3, 0.3], [0.6, -0.5], [0.9, 0.3], [1.2, -0.3]] }, YOU_SIT) });
  say('you', 819.12, 819.55);
  say('ivy', 819.6, 821.4);
  IVY(819.12, 'table', C('ivy', 'mcu', { move: 'in' }), { you: null, ivy: Object.assign({}, IV2, { expr: 'surprised' }) });
  say('you', 821.52, 824.1);
  IVY(821.52, 'tableSide', C('you', 'mcu', { move: 'in', sitting: true }), { ivy: IV2, you: Object.assign({ expr: 'happy', look: 'ivy', armL: 'present' }, YOU_SIT) });
  IVY(824.24, 'table', C('ivy', 'cu', { move: 'in', amt: 0.1 }), { you: null, ivy: Object.assign({}, IV2, { expr: 'sad' }) });
  IVY(826.24, 'table', C('ivy', 'mcu', { move: 'in' }), { you: null, ivy: Object.assign({}, IV2, { expr: 'laugh', eyesClosed: true }) });
  IVY(830.52, 'tableSide', C(['ivy', 'ava', 'you'], 'ms', { move: 'in', sitting: true }), { ivy: Object.assign({}, IV2, { expr: 'smile' }), ava: Object.assign({ expr: 'smile', look: 'ivy' }, AVA), you: Object.assign({ expr: 'smile', look: 'ivy' }, YOU_SIT) });
  IVY(833.02, 'tableSide', C('ava', 'mcu', { move: 'in', sitting: true }), { ava: Object.assign({ expr: 'bored', eyesClosed: [[0, false], [0.3, true], [0.8, false]] }, AVA) });
  say('ava', 834.6, 837.2);
  IVY(834.6, 'tableSide', C('ava', 'mcu', { move: 'in', sitting: true }), { ava: Object.assign({ expr: 'smirk', armL: 'point' }, AVA) }, { ov: [{ type: 'label', text: 'HOODIES: -1', at: 0.8, until: 2.6 }] });
  // the whisper
  IVY(837.32, 'table', C(['ivy', 'ava'], 'ms', { move: 'in', sitting: true }), {
    you: null,
    ivy: { spec: IH, w: [2.35, 0.35], walk: { w: [2.65, 0.85], t0: 0.2, t1: 1.2 }, lean: [[0, 0], [1.2, 16]], expr: 'smug', armL: 'face', look: 'ava' },
    ava: Object.assign({ expr: 'neutral', look: 'ivy' }, AVA),
  });
  IVY(840.72, 'table', C('ava', 'cu', { move: 'in', sitting: true }), { you: null, ivy: { spec: IH, w: [2.65, 0.85], lean: 16, expr: 'smug', look: 'ava' }, ava: Object.assign({ expr: 'surprised', fx: ['excl'] }, AVA) });
  IVY(842.46, 'table', C('ava', 'cu', { move: 'in', amt: 0.1, sitting: true }), { you: null, ivy: { spec: IH, w: [2.65, 0.85], expr: 'smug', look: 'ava' }, ava: Object.assign({ expr: [[0, 'neutral'], [1.0, 'smug']] }, AVA) });
  IVY(844.96, 'tableSide', C('you', 'cu', { move: 'in', amt: 0.16, sitting: true }), { you: Object.assign({ expr: 'nervous', fx: ['sweat'] }, YOU_SIT) }, { fadeOut: 0.5 });
});
