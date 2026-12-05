// Storyboard: every shot starts on a word of the voice-over (cue), so picture and audio stay locked.
// Shot fields are documented in engine.js. Characters: CU / MCU / MS / KN (knee) / FL (full) / PP (explicit x, feet-y, scale).
(function () {
  const MP = globalThis.MP;
  const S = [];
  const sh = (cue, bg, chars = [], o = {}) => {
    const s = Object.assign({ cue, bg, chars }, o);
    if (s.fg === undefined && chars.some((c) => c.at === 'cu' || c.at === 'mcu')) s.fg = false;
    S.push(s);
    return s;
  };
  const mk = (at) => (id, x, o = {}) => Object.assign({ id, at, x }, o);
  const CU = mk('cu'), MCU = mk('mcu'), MS = mk('ms'), KN = mk('knee'), FL = mk('full'), FAR = mk('far');
  const PP = (id, x, y, s, o = {}) => Object.assign({ id, p: [x, y, s] }, o);
  const K = (cue, o) => Object.assign({ cue }, o);
  const SAY = (cue) => ({ cue, say: true });
  const HUSH = (cue) => ({ cue, say: false });
  const LB = (cue, text, x = 0.5, y = 0.13, o = {}) => Object.assign({ type: 'label', cue, text, x, y }, o);
  const TM = (cue, text) => ({ type: 'time', cue, text });
  const FX = (cue, type, o = {}) => Object.assign({ cue, type }, o);
  const AT = (at, type, o = {}) => Object.assign({ at, type }, o);
  const FR = { turn: 0.32, look: [0.6, 0] }; // facing screen-right
  const FLT = { turn: -0.32, look: [-0.6, 0] }; // facing screen-left
  const HL = { look: [0.7, 0] }, HLL = { look: [-0.7, 0] }; // hero looks right / left
  const STACK = { type: 'pizzaStack', n: 10, dy: 130 };
  const PIZ = { pose: 'carry', hold: { both: STACK } };
  const PHONE = { pose: 'phoneR', hold: { R: 'phone' } };
  const BOX = { pose: 'carry', hold: { both: { type: 'pizzaBox' } } };
  const X = (...objs) => Object.assign({}, ...objs);

  // a perspective crowd of party guests / students
  function crowd(seed, n, o = {}) {
    const r = MP.rng(seed); const out = [];
    const ids = o.ids || Array.from({ length: 14 }, (_, i) => 'guest' + i);
    for (let i = 0; i < n; i++) {
      const y = (o.y0 ?? 0.66) + r() * ((o.y1 ?? 1.04) - (o.y0 ?? 0.66));
      let x = 0.02 + r() * 0.96;
      if (o.aisle && Math.abs(x - 0.5) < o.aisle) x = x < 0.5 ? 0.5 - o.aisle - r() * 0.05 : 0.5 + o.aisle + r() * 0.05;
      const s = Math.max(0.08, (y - (o.hz ?? 0.5)) * (o.k ?? 1.25));
      const em = o.emotes ? (r() < (o.emoteP ?? 0.35) ? o.emotes[Math.floor(r() * o.emotes.length)] : undefined) : undefined;
      const tw = o.turnTo !== undefined ? MP.clamp((o.turnTo - x) * 1.6, -0.8, 0.8) : (r() - 0.5) * 0.6;
      const hold = !o.noHold && r() < 0.28 ? { R: r() < 0.5 ? 'wine' : 'glass' } : undefined;
      out.push(PP(ids[i % ids.length], x, y, s, { turn: tw, look: [tw * 1.4, 0], expr: o.expr || (r() < 0.5 ? 'smile' : 'neutral'), emote: em, pose: o.pose || (hold ? 'fist' : r() < 0.2 ? 'crossed' : 'idle'), hold, keys: o.keys, z: y }));
    }
    return out;
  }
  const kids = (seed, n, o = {}) => crowd(seed, n, X({ ids: Array.from({ length: 16 }, (_, i) => 'kid' + i), hz: 0.52, k: 1.35, noHold: true }, o));

  // ===================================================== PART 1 =====================================================
  // --- Cold open: the crush ---
  sh("You've had a crush on Valentina", 'hall_wide', [
    FL('val', 0.66, { walk: true, move: { d: 3.4, to: [0.56] }, turn: -0.2, expr: 'smile' }),
    MS('cody', 0.2, X(HL, { expr: 'dreamy', emote: 'hearts' })),
  ], { fadeIn: 0.8, cam: [1.0, 1.08], music: 'light', ui: [LB('Valentina', 'VALENTINA CROSS', 0.62, 0.13, { bg: '#7b1d2e' })] });
  sh("She's smart", 'class_desk', [MS('val', 0.52, { pose: 'pointUpR', expr: 'smile', emote: 'sparkle', hold: { L: { type: 'book' } } })], { cam: [1.0, 1.06], sfx: [FX("She's smart", 'sparkle')] });
  sh("she's funny", 'cafe_wide', [
    KN('val', 0.38, X(FR, { expr: 'laugh', pose: 'shrug', keys: [K('laughs', { hop: 22 })] })),
    KN('kid5', 0.72, X(FLT, { expr: 'surprised', emote: 'question', keys: [K('finishes', { expr: 'awkward' })] })),
  ], { cam: [1.04, 1.0] });
  sh('And every single morning', 'hall_wide', [
    FL('guard1', 0.34, { walk: true, expr: 'stern' }), FL('val', 0.5, { walk: true, expr: 'neutral' }), FL('guard2', 0.66, { walk: true, expr: 'stern' }),
  ], { cam: [1.0, 1.16], sfx: [FX('two men', 'whoosh')] });
  sh('Not to school', 'class_door', [
    KN('guard1', 0.2, X(FR, { pose: 'crossed', expr: 'stern' })), FL('val', 0.5, { expr: 'smile', pose: 'waveR' }), KN('guard2', 0.8, X(FLT, { pose: 'crossed', expr: 'stern' })),
  ], { ui: [LB('to class', 'TO CLASS.', 0.5, 0.13, { bg: '#2f6fb5' })] });
  sh('They stand outside the door', 'hall_door', [
    FL('guard1', 0.33, { pose: 'crossed', expr: 'stern' }), FL('guard2', 0.72, { pose: 'crossed', expr: 'stern' }),
  ], { cam: [1.0, 1.1] });
  sh('indoors', 'hall_door', [CU('guard1', 0.5, { expr: 'stern', emote: 'sparkle' })], { camKeys: [{ cue: 'indoors', z: 1.08 }], sfx: [FX('indoors', 'sparkle')] });
  // --- Theories ---
  sh('Everyone has a theory', 'cafe_wide', [
    KN('kid1', 0.22, X(FR, { pose: 'chinR', emote: 'question' })), KN('kid3', 0.5, { pose: 'thinking', expr: 'squint' }), KN('kid4', 0.78, X(FLT, { pose: 'scratchR', emote: 'question' })),
  ], { ui: [LB('theory', 'THEORIES...', 0.5, 0.13, { bg: '#2f6fb5' })], sfx: [FX('theory', 'pop')] });
  sh("Some people say her dad's a diplomat", 'ballroom_stage', [KN('dad', 0.5, { pose: 'waveR', expr: 'smile', y: 0.98 })], {
    props: [{ type: 'flag', p: [0.2, 0.96, 1.25] }, { type: 'flag', p: [0.74, 0.96, 1.25], cols: ['#c0263a', '#ffffff', '#2a8a4a'] }],
    ui: [LB('diplomat', 'DIPLOMAT?', 0.5, 0.12, { bg: '#2a4fa0' })], sfx: [FX('diplomat', 'pop')], music: 'light',
  });
  sh("Some people say he's a famous actor", 'foyer_entry', [FL('dad_shades', 0.5, { pose: 'waveR', expr: 'smug', emote: 'sparkle' })], {
    props: [{ type: 'camera', p: [0.12, 0.95, 2.8], ph: 0, layer: 'front' }, { type: 'camera', p: [0.3, 1.04, 3.4], ph: 2.1, layer: 'front' }, { type: 'camera', p: [0.7, 1.04, 3.4], ph: 4.2, layer: 'front' }, { type: 'camera', p: [0.89, 0.95, 2.8], ph: 1.3, layer: 'front' }],
    ui: [LB('actor', 'MOVIE STAR?', 0.5, 0.12, { bg: '#b8862e' })], sfx: [FX('famous', 'camera'), FX('actor', 'camera')], cam: [1.0, 1.06],
  });
  sh('Your best friend Jaden', 'hall_locker', [MS('jaden', 0.52, { pose: 'chinR', expr: 'squint' })], { ui: [LB('Jaden', 'JADEN', 0.24, 0.2, { bg: '#2f8f5b' })], sfx: [FX('Jaden', 'pop')] });
  sh('secret agent', 'gate_camera', [MS('val_agent', 0.5, { pose: 'earpiece', expr: 'smug' })], { rain: 0, ui: [LB('secret agent', 'SECRET AGENT?', 0.5, 0.12, { bg: '#111' })], sfx: [FX('secret agent', 'sting')] });
  sh('Which honestly makes more sense', 'cafe_table', [
    MS('cody', 0.3, X(HL, { expr: 'deadpan' })), MS('jaden', 0.7, X(FLT, { pose: 'pointUpR', expr: 'happy' })),
  ]);
  sh('That pigeons are government drones', 'lot_wide', [KN('jaden', 0.22, { pose: 'pointR', expr: 'shock', emote: 'exclaim' })], {
    props: [{ type: 'pigeon', p: [0.64, 0.62, 2.4] }], ui: [LB('drones', 'GOVERNMENT DRONE', 0.62, 0.14, { bg: '#d8232a' })], sfx: [FX('pigeons', 'coo'), FX('drones', 'pop')], cam: [1.0, 1.1],
  });
  // --- Never talked ---
  sh("You've never asked her", 'hall_wide', [MS('cody', 0.33, X(HL, { expr: 'nervous' })), FL('val', 0.74, { walk: true, move: { d: 2.4, to: [0.98] }, turn: 0.3 })]);
  sh("Because you've never actually talked", 'hall_locker', [KN('cody', 0.32, { pose: 'nervous', expr: 'awkward', emote: 'sweat' })], { cam: [1.0, 1.08] });
  sh('Well once', 'hall_locker', [MCU('cody', 0.5, { pose: 'pointUpR', expr: 'awkward' })], { camKeys: [{ cue: 'once', z: 1.08 }] });
  sh('In 10th grade', 'class_desk', [
    MS('cody', 0.26, X(HL, { look: [0.7, 0.4] })), MS('val', 0.64, X(FLT, { expr: 'neutral' })),
  ], { mono: true, music: 'flash', ui: [TM('10th grade', '10TH GRADE')], props: [{ type: 'pencil', p: [0.56, 0.6, 1.4], move: { cue: 'dropped', d: 0.6, to: [0.48, 0.97] } }], sfx: [FX('dropped', 'tick')] });
  sh('and you picked it up', 'class_desk', [MCU('cody', 0.42, X(HL, { pose: 'offerR', hold: { R: { type: 'pencil' } }, expr: 'awkward', keys: [SAY('Here')] }))], { mono: true });
  sh('She said Thanks', 'class_desk', [MCU('val', 0.56, X(FLT, { expr: 'smile', keys: [SAY('Thanks')] }))], { mono: true });
  sh('And you went home', 'bedroom_wide', [FL('cody', 0.56, { expr: 'dreamy', emote: 'hearts', pose: 'hold', hold: { both: { type: 'pencil' } } })], { music: 'light', ui: [TM('three days', '3 DAYS LATER...')], cam: [1.0, 1.1] });
  // --- Big Slice ---
  sh('So when you start working', 'pizza_counter', [
    PP('cody', 0.42, 0.92, 0.7, X(BOX, { expr: 'happy' })), PP('boss', 0.72, 0.92, 0.66, X(FLT, { pose: 'hips', expr: 'smile' })),
  ], { ui: [LB('Big Slice', 'BIG SLICE PIZZA', 0.3, 0.12, { bg: '#c0392b' })], sfx: [FX('Big Slice', 'ding')] });
  sh('the last thing you expect', 'pizza_tight', [MCU('cody', 0.5, X(BOX, { expr: 'smile' }))], { cam: [1.0, 1.12] });
  // --- Friday night delivery ---
  sh("It's a Friday night pouring rain", 'road_ahead', [], { rain: 1.3, music: 'night', cam: [1.0, 1.12], ui: [TM('Friday night', 'FRI 9:47 PM')], sfx: [FX('pouring', 'thunder')] });
  sh('Your last delivery', 'pizza_night_counter', [
    PP('boss', 0.66, 0.9, 0.62, X(FLT, { pose: 'offerR', flip: true, expr: 'smile' })), FL('cody', 0.28, X(HL, { expr: 'surprised', front: true })),
  ], { props: [{ type: 'pizzaStack', p: [0.52, 0.56, 0.9] }] });
  sh('Twelve large pizzas', 'pizza_night_tight', [KN('cody', 0.5, X(PIZ, { expr: 'worried', emote: 'sweat', front: true }))], { ui: [LB('Twelve', '12 LARGE PIZZAS', 0.5, 0.12, { bg: '#c0392b' })], cam: [1.0, 1.08] });
  sh('You pull up in your rusty', 'road_car', [], { rain: 1.2, pan: [0.03, 0, -0.03, 0], cam: [1.08, 1.08], sfx: [AT(0, 'car')], ui: [LB('Honda', 'RUSTY LITTLE HONDA', 0.7, 0.2, { bg: '#555', size: 44 })] });
  sh('and stop', 'carint_front', [PP('cody', 0.48, 0.86, 0.55, { expr: 'shock', emote: 'shocklines' })], { camKeys: [{ cue: 'stop', z: 1.06 }], sfx: [FX('stop', 'brake')] });
  sh("It's not a house", 'gate_wide', [], { cam: [1.0, 1.05] });
  sh("It's a mansion", 'mansion_wide', [], { cam: [1.18, 1.0], whip: true, music: 'tense', sfx: [FX('mansion', 'whoosh'), FX('mansion', 'sting')], ui: [LB('mansion', 'A MANSION.', 0.5, 0.13, { bg: '#111' })] });
  sh('Iron gates', 'gate_gate', [], { cam: [1.0, 1.12] });
  sh('Cameras everywhere', 'gate_camera', [], { cam: [1.0, 1.1], sfx: [FX('Cameras', 'camera')] });
  sh('A fountain with a stone lion', 'mansion_fountain', [], { cam: [1.0, 1.08], pan: [-0.02, 0, 0.02, 0] });
  sh('A man at the gate', 'gate_guard', [KN('guard2', 0.55, X(FLT, { pose: 'sleeve', say: true, expr: 'stern' }))]);
  sh('You roll down your window', 'gate_window', [PP('cody', 0.45, 1.0, 0.75, { expr: 'awkward' })], { sfx: [AT(0.1, 'window')] });
  sh('Uh', 'gate_window', [PP('cody', 0.45, 1.08, 0.85, { expr: 'awkward', emote: 'sweat', say: true })], { cam: [1.0, 1.04] });
  sh('He stares at you', 'gate_guard', [MCU('guard2', 0.5, { expr: 'stern' })], { cam: [1.0, 1.1] });
  sh('Then at your red hoodie', 'gate_window', [MCU('cody', 0.5, { expr: 'nervous', look: [0, 0.6] })], { cam: [1.25, 1.3], pan: [0, 0.16, 0, 0.14] });
  sh('Then at your blonde hair', 'gate_window', [PP('cody', 0.45, 1.08, 0.85, { expr: 'nervous', look: [0, -0.6] })], { cam: [1.2, 1.3], pan: [0, -0.08, 0, -0.1], rain: 1.4 });
  sh('electrocuted', 'gate_window', [PP('cody', 0.45, 1.08, 0.85, { expr: 'shock', emote: 'shocklines', shake: true })], { flash: true, shake: 10, sfx: [FX('electrocuted', 'zap')] });
  sh('He talks into his sleeve again', 'gate_guard', [MCU('guard2', 0.5, { pose: 'sleeve', say: true, expr: 'stern' })]);
  sh('The gate opens', 'gate_gate', [], { cam: [1.0, 1.16], sfx: [AT(0, 'gate')] });
  sh('Great', 'carint_front', [PP('cody', 0.48, 0.86, 0.55, { expr: 'deadpan' })], { cam: [1.04, 1.08] });
  // --- The door ---
  sh('You carry the boxes', 'mansion_steps', [FL('cody', 0.3, X(PIZ, { walk: true, move: { d: 2.2, to: [0.5] }, expr: 'neutral' }))]);
  sh('Before you can even knock', 'mansion_door', [KN('cody', 0.5, X(PIZ, { expr: 'neutral', keys: [K('swings open', { expr: 'surprised' })] }))], { sfx: [FX('swings open', 'door')] });
  sh('And standing there', 'mansion_open_door', [FL('val_pj', 0.5, { expr: 'surprised' })], { rain: 0.6, cam: [1.32, 1.0], pan: [0, 0.2, 0, 0], music: 'light', ui: [LB('Valentina Cross', 'VALENTINA CROSS', 0.5, 0.12, { bg: '#7b1d2e' })] });
  sh('You both freeze', 'mansion_open_door', [
    KN('cody', 0.28, X(PIZ, { expr: 'shock', emote: 'shocklines' })), KN('val_pj', 0.72, X(FLT, { expr: 'shock', emote: 'shocklines' })),
  ], { flash: true, rain: 0.6, sfx: [FX('freeze', 'hit')] });
  sh('She looks at you', 'mansion_open_door', [MCU('val_pj', 0.56, X(FLT, { expr: 'surprised' }))], { rain: 0.4 });
  sh('You look at her', 'mansion_steps', [MCU('cody', 0.44, X(HL, { expr: 'shock' }))]);
  sh('You both look at the twelve pizzas', 'mansion_open_door', [
    KN('cody', 0.3, X(PIZ, { expr: 'surprised', look: [0, 0.8] })), KN('val_pj', 0.7, { expr: 'surprised', look: [-0.4, 0.8], turn: -0.3 }),
  ], { rain: 0.6, cam: [1.0, 1.08] });
  sh('Cody', 'mansion_open_door', [MCU('val_pj', 0.55, X(FLT, { expr: 'surprised', say: true }))], { rain: 0.4 });
  sh('She knows your name', 'mansion_steps', [MCU('cody', 0.5, { expr: 'dreamy', emote: 'sparkle' })], { sfx: [AT(0, 'sparkle')] });
  sh('She knows your name', 'mansion_steps', [CU('cody', 0.5, { expr: 'dreamy', emote: ['hearts', 'blush'] })], { camKeys: [{ at: 0, z: 1.06 }] });
  sh('And your brain', 'mansion_steps', [MCU('cody', 0.5, { expr: 'nervous', emote: 'sweat' })], { cam: [1.0, 1.22] });
  sh('Pizza', 'mansion_steps', [CU('cody', 0.5, X(BOX, { expr: 'yell', say: true, emote: 'exclaim' }))], { flash: true, shake: 10, sfx: [AT(0, 'hit')] });
  sh('She blinks', 'mansion_open_door', [MCU('val_pj', 0.55, X(FLT, { expr: 'blank', eyes: 'closed', keys: [{ at: 0.3, eyes: 'normal' }] }))], { rain: 0.4, sfx: [AT(0.2, 'blink')] });
  sh('Yeah I can see that', 'mansion_open_door', [MCU('val_pj', 0.55, X(FLT, { expr: 'sly', say: true }))], { rain: 0.4 });
  // --- Dad ---
  sh('Behind her you can hear voices', 'foyer_entry', [], { cam: [1.0, 1.12], music: 'tense', sfx: [AT(0, 'murmur')] });
  sh('Then a man walks into the hallway', 'foyer_hall', [FL('dad', 0.82, X(FLT, { walk: true, move: { d: 2.2, to: [0.56] }, expr: 'stern' }))], { sfx: [AT(0.2, 'steps')] });
  sh('Tall', 'foyer_hall', [PP('dad', 0.5, 1.05, 0.82, { expr: 'stern' })], { cam: [1.0, 1.04], pan: [0, 0.06, 0, -0.02] });
  sh('Gray suit', 'foyer_hall', [MS('dad', 0.5, { pose: 'crossed', expr: 'stern' })], { cam: [1.12, 1.16], pan: [0, 0.1, 0, 0.08] });
  sh('Gray hair', 'foyer_hall', [MCU('dad', 0.5, { expr: 'stern' })], { cam: [1.1, 1.14], pan: [0, -0.06, 0, -0.06] });
  sh('The kind of face', 'foyer_hall', [CU('dad', 0.5, { expr: 'stern' })], { ui: [LB('LOL', 'HAS NEVER TYPED "LOL"', 0.5, 0.12, { bg: '#333', size: 46 })], cam: [1.0, 1.06] });
  sh('Valentina stands up straighter', 'foyer_entry', [
    MS('val_pj', 0.36, X(FR, { expr: 'nervous', keys: [K('straighter', { hop: 16 })] })), PP('dad', 0.74, 0.84, 0.46, X(FLT, { expr: 'stern' })),
  ]);
  sh('Hi Dad', 'foyer_entry', [MCU('val_pj', 0.5, X(FR, { expr: 'awkward', pose: 'waveR', say: true }))]);
  sh("He looks at you like you're a stain", 'foyer_hall', [MCU('dad', 0.55, { expr: 'stern', look: [-0.6, 0.3], turn: -0.2 })], { cam: [1.0, 1.08] });
  sh('Who is this', 'foyer_hall', [MCU('dad', 0.55, { expr: 'stern', say: true, turn: -0.2 })], { camKeys: [{ at: 0, z: 1.05 }] });
  sh('And before you can say', 'foyer_entry', [
    KN('cody', 0.36, X(PIZ, HL, { expr: 'awkward', keys: [K('grabs', { expr: 'shock' })] })),
    KN('val_pj', 0.64, X(FLT, { keys: [K('grabs', { pose: 'grabL', expr: 'stern' })] })),
  ], { sfx: [FX('grabs', 'grab')] });
  sh('This is Cody', 'foyer_entry', [MCU('val_pj', 0.55, X(FLT, { expr: 'smile', say: true, pose: 'grabL' }))]);
  sh('My boyfriend', 'foyer_entry', [CU('val_pj', 0.5, { expr: 'happy', say: true })], { ui: [LB('boyfriend', 'BOYFRIEND?!', 0.5, 0.12, { bg: '#ff4d6d' })], sfx: [FX('boyfriend', 'scratch')], music: 'light' });
  sh('You what', 'foyer_entry', [CU('cody', 0.5, X(PIZ, { expr: 'shock', emote: 'shocklines', say: true }))], { flash: true, shake: 6 });
  sh('Her nails dig', 'foyer_entry', [MCU('cody', 0.5, X(PIZ, { expr: 'grimace', emote: 'marks', shake: true }))], { sfx: [FX('dig', 'squeak')] });
  sh('Smile', 'foyer_entry', [MCU('val_pj', 0.55, X(FLT, { expr: 'stern', say: true }))]);
  sh('You smile', 'foyer_entry', [CU('cody', 0.5, { expr: 'grimace', emote: 'sweat' })], { camKeys: [{ cue: 'worst smile', z: 1.1 }] });
  sh('Her dad stares at you', 'foyer_hall', [MCU('dad', 0.5, { expr: 'stern' })], { cam: [1.0, 1.32], music: 'tense', sfx: [AT(0.4, 'tick'), AT(1.4, 'tick'), AT(2.4, 'tick'), AT(3.4, 'tick')] });
  sh('Then he glances back', 'foyer_hall', [MS('dad', 0.5, { turn: 0.8, look: [1, 0], expr: 'stern' })]);
  sh('dining room', 'dining_wide', [], { cam: [1.0, 1.06] });
  sh('Where an older man', 'dining_sideA', [MS('oldman', 0.3, X(FR, { expr: 'stern' })), MS('damien', 0.68, X(FLT, { expr: 'smug' }))], { cam: [1.0, 1.05] });
  sh('The guy your age is smirking', 'dining_sideB', [MCU('damien', 0.5, { expr: 'smug', emote: 'sparkle' })], { sfx: [AT(0.2, 'sparkle')] });
  sh('Expensive jacket', 'dining_sideB', [MCU('damien', 0.5, { expr: 'smug' })], { cam: [1.25, 1.3], pan: [0, 0.16, 0, 0.14] });
  sh('Perfect hair', 'dining_sideB', [CU('damien', 0.5, { expr: 'smug', emote: 'sparkle' })], { cam: [1.05, 1.1], pan: [0, -0.06, 0, -0.06], sfx: [AT(0.1, 'sparkle')] });
  sh('He looks like he was built in a lab', 'lab_wide', [FL('damien', 0.5, { expr: 'smug', pose: 'hips', emote: 'sparkle' })], { flash: true, ui: [LB('annoying', 'MADE IN A LAB TO BE ANNOYING', 0.5, 0.12, { bg: '#2f7d86', size: 42 })], sfx: [AT(0, 'zap')] });
  sh('Valentina talks fast', 'foyer_entry', [MS('val_pj', 0.5, { expr: 'nervous', emote: 'sweat', pose: 'nervous' })]);
  sh("So I can't go to dinner", 'foyer_entry', [MCU('val_pj', 0.5, { expr: 'awkward', say: true, pose: 'shrug' })]);
  sh("Because I'm taken", 'foyer_entry', [KN('cody', 0.38, X(PIZ, { expr: 'awkward' })), KN('val_pj', 0.62, X(FLT, { pose: 'grabL', say: true, expr: 'happy' }))]);
  sh('Her father turns back to you', 'foyer_hall', [MCU('dad', 0.5, { turn: 0.8, look: [0.8, 0], expr: 'stern', keys: [K('slowly', { turn: 0, look: [0, 0] })] })], { cam: [1.0, 1.12] });
  sh('Your name is Cody', 'foyer_hall', [CU('dad', 0.5, { expr: 'stern', say: true })]);
  sh('Yes sir', 'foyer_entry', [MCU('cody', 0.5, X(PIZ, { expr: 'nervous', say: true, emote: 'sweat' }))]);
  sh('And you are dating my daughter', 'foyer_hall', [MCU('dad', 0.5, { say: true, expr: 'stern' })], { cam: [1.0, 1.08] });
  sh('You look at Valentina', 'foyer_entry', [MCU('cody', 0.45, X(PIZ, HL, { expr: 'nervous' }))]);
  sh('She is begging you', 'foyer_entry', [CU('val_pj', 0.5, { expr: 'worried', emote: 'sparkle' })], { sfx: [AT(0.2, 'sparkle')] });
  sh('Yes sir', 'foyer_entry', [MCU('cody', 0.5, X(PIZ, { expr: 'grimace', say: true }))]);
  sh('He nods once', 'foyer_hall', [MCU('dad', 0.5, { expr: 'stern', keys: [K('nods', { hop: 12 })] })]);
  sh('Then you will come to dinner', 'foyer_hall', [MCU('dad', 0.5, { say: true, expr: 'stern', pose: 'pointR' })], { ui: [LB('Sunday', 'SUNDAY • 7:00 PM', 0.5, 0.12, { bg: '#7b1d2e' })], sfx: [FX('Sunday', 'pop')] });
  sh('Oh I actually work', 'foyer_entry', [MCU('cody', 0.5, { say: true, pose: 'scratchR', expr: 'awkward' })]);
  sh("You don't", 'foyer_hall', [CU('dad', 0.5, { say: true, expr: 'angry' })], { whip: true, sfx: [AT(0, 'hit')] });
  sh("I don't", 'foyer_entry', [CU('cody', 0.5, { say: true, expr: 'grimace', emote: 'sweat' })]);
  sh('He takes all 12 pizzas', 'foyer_entry', [
    KN('cody', 0.34, X(PIZ, { keys: [K('takes', { pose: 'idle', hold: null, expr: 'shock' })] })),
    KN('dad', 0.64, X(FLT, { expr: 'stern', keys: [K('takes', { pose: 'carry', hold: { both: STACK } })] })),
  ], { sfx: [FX('takes', 'whoosh')] });
  sh('And walks away', 'foyer_hall', [FL('dad', 0.52, X(PIZ, { walk: true, move: { d: 1.6, to: [1.2] }, turn: 0.6, expr: 'stern' }))], { sfx: [AT(0, 'steps')] });
  sh('Valentina leans in close', 'mansion_open_door', [MCU('val_pj', 0.56, X(FLT, { expr: 'sly', move: { d: 1.4, dx: -0.04 } }))], { cam: [1.0, 1.2], rain: 0.4, music: 'warm' });
  sh('Close enough', 'mansion_steps', [CU('cody', 0.5, { expr: 'dreamy', emote: ['hearts', 'blush'] })], { sfx: [AT(0.2, 'sparkle')] });
  sh("I'll explain tomorrow", 'mansion_open_door', [CU('val_pj', 0.5, { say: true, expr: 'stern' })], { rain: 0.3 });
  sh('Then she shuts the door', 'mansion_door', [KN('cody', 0.5, { expr: 'blank' })], { music: 'sad' });
  sh('in your face', 'mansion_door', [MCU('cody', 0.5, { expr: 'shock', emote: 'marks' })], { flash: true, shake: 14, sfx: [AT(0, 'slam')] });
  sh('You stand there in the rain', 'mansion_steps', [FL('cody', 0.5, { expr: 'sad', emote: 'gloom' })], { rain: 1.5, cam: [1.08, 1.0] });
  sh('No pizzas', 'mansion_steps', [MCU('cody', 0.5, { expr: 'sad', keys: [K('No tip', { emote: 'tear' })] })], {
    rain: 1.3, ui: [LB('No pizzas', 'NO PIZZAS', 0.22, 0.26, { bg: '#444' }), LB('No money', 'NO MONEY', 0.5, 0.13, { bg: '#444' }), LB('No tip', 'NO TIP', 0.78, 0.26, { bg: '#d8232a' })],
    sfx: [FX('No pizzas', 'pop'), FX('No money', 'pop'), FX('No tip', 'pop')],
  });
  // --- Tiny ---
  sh('A giant man in a suit', 'mansion_drive', [FL('cody', 0.4, X(HL, { walk: true, expr: 'nervous' })), PP('tiny', 0.62, 0.97, 0.62, X(FLT, { walk: true, expr: 'stern' }))], { music: 'tense', cam: [1.0, 1.06] });
  sh("He's about seven feet tall", 'mansion_drive', [PP('tiny', 0.5, 1.02, 0.72, { expr: 'stern', pose: 'crossed' })], { cam: [1.0, 1.06], ui: [LB('seven feet', '7 FEET TALL', 0.8, 0.2, { bg: '#444' }), LB('refrigerator', 'REFRIGERATOR', 0.2, 0.3, { bg: '#2f7bf5' })] });
  sh("You'll later find out", 'mansion_drive', [MCU('tiny', 0.5, { expr: 'stern' })], { ui: [LB('Tiny', 'TINY', 0.5, 0.12, { bg: '#d8232a', size: 70 })], sfx: [FX('Tiny', 'pop')] });
  sh('He opens your car door', 'gate_window', [KN('cody', 0.4, X(HL, { expr: 'nervous' })), KN('tiny', 0.76, X(FLT, { pose: 'grabL', expr: 'stern' }))], { sfx: [AT(0.3, 'cardoor')] });
  sh('Then he leans down', 'gate_window', [MCU('tiny', 0.56, { tilt: 0.14, move: { d: 1, dy: 0.05 }, expr: 'stern' })], { cam: [1.0, 1.16] });
  sh('If you hurt her', 'gate_window', [CU('tiny', 0.5, { say: true, expr: 'stern', tilt: 0.08 })], { vig: 0.85, sfx: [AT(0, 'boom')] });
  sh('You swallow', 'gate_window', [CU('cody', 0.5, { expr: 'grimace', emote: 'sweat' })], { sfx: [AT(0.3, 'gulp')] });
  sh('Understood', 'gate_window', [MCU('cody', 0.5, { say: true, expr: 'nervous' })]);
  sh('He nods', 'gate_window', [MCU('tiny', 0.5, { expr: 'stern', keys: [K('nods', { hop: 10 })] })]);
  sh('Then he pauses', 'gate_window', [MCU('tiny', 0.5, { expr: 'neutral', look: [0.4, -0.4] })], { cam: [1.0, 1.08] });
  sh('Also do you guys do garlic knots', 'gate_window', [MCU('tiny', 0.5, { say: true, expr: 'happy', emote: 'sparkle' })], {
    music: 'light', ui: [LB('garlic knots', 'GARLIC KNOTS?', 0.5, 0.12, { bg: '#e2a83a' })], props: [{ type: 'knots', p: [0.78, 0.66, 1.6], show: { cue: 'garlic knots' }, layer: 'front' }], sfx: [FX('garlic', 'pop')],
  });
  // --- Jaden call ---
  sh('The next morning you call Jaden', 'bedroom_day_wide', [FL('cody', 0.42, X(PHONE, { expr: 'happy' }))], { ui: [TM('next morning', 'SAT 7:00 AM'), { type: 'call', cue: 'call Jaden', name: 'Jaden', col: '#2f8f5b' }], sfx: [FX('call Jaden', 'ring')] });
  sh('He picks up chewing', 'jaden_wide', [KN('jaden_pj', 0.5, { pose: 'phoneR', hold: { R: 'phone', L: 'bowl' }, expr: 'bored', say: true })], { sfx: [AT(0.2, 'crunch')] });
  sh("Bro it's 7", 'jaden_desk', [MCU('jaden_pj', 0.5, X(PHONE, { say: true, expr: 'bored' }))]);
  sh("I'm dating Valentina Cross", 'bedroom_day_window', [MCU('cody', 0.5, X(PHONE, { say: true, expr: 'happy', emote: 'sparkle' }))]);
  sh('Silence', 'jaden_desk', [MCU('jaden_pj', 0.5, X(PHONE, { expr: 'blank' }))], { cam: [1.0, 1.0] });
  sh('Then coughing', 'jaden_desk', [MCU('jaden_pj', 0.5, X(PHONE, { expr: 'shock', shake: true }))], { shake: 5, sfx: [AT(0, 'cough')] });
  sh('Then something that sounds like a cereal bowl', 'jaden_wide', [KN('jaden_pj', 0.5, X(PHONE, { expr: 'shock' }))], { props: [{ type: 'bowl', p: [0.43, 0.62, 1.0], move: { cue: 'hitting', d: 0.35, to: [0.41, 0.95] } }], sfx: [FX('floor', 'crash')] });
  sh("You're what", 'jaden_desk', [CU('jaden_pj', 0.5, X(PHONE, { expr: 'shock', emote: 'shocklines', say: true }))], { flash: true });
  sh('You explain everything', 'bedroom_day_wide', [FL('cody', 0.45, X(PHONE, { expr: 'happy', pose: 'phoneR' }))]);
  sh('The mansion', 'mansion_wide', [], { whip: true, rain: 0.8, sfx: [AT(0, 'whoosh')] });
  sh('The gate', 'gate_gate', [], { whip: true, rain: 0.8, sfx: [AT(0, 'whoosh')] });
  sh('Tiny', 'mansion_drive', [MCU('tiny', 0.5, { expr: 'stern' })], { whip: true, rain: 0.8, sfx: [AT(0, 'whoosh')] });
  sh('The dinner', 'dining_wide', [], { whip: true, sfx: [AT(0, 'whoosh')] });
  sh('Jaden goes quiet', 'jaden_desk', [MCU('jaden_pj', 0.5, X(PHONE, { expr: 'blank' }))]);
  sh('Then he says very seriously', 'jaden_desk', [CU('jaden_pj', 0.5, X(PHONE, { expr: 'stern' }))], { cam: [1.0, 1.15], music: 'tense' });
  sh('Bro her family is in the mafia', 'jaden_desk', [CU('jaden_pj', 0.5, X(PHONE, { say: true, expr: 'stern' }))], {
    camKeys: [{ cue: 'mafia', z: 1.15 }], ui: [LB('mafia', 'THE MAFIA', 0.5, 0.13, { bg: '#111', size: 70 })], sfx: [FX('mafia', 'sting')], vig: 0.8,
  });

  // ===================================================== PART 2 =====================================================
  sh("You don't know that", 'bedroom_day_desk', [MCU('cody', 0.5, X(PHONE, { say: true, expr: 'awkward' }))], { music: 'light' });
  sh('Cody a seven foot man', 'jaden_desk', [MCU('jaden_pj', 0.5, X(PHONE, { say: true, expr: 'angry', keys: [K('garlic knots', { emote: 'question' })] }))]);
  sh("That's the most mafia thing", 'jaden_desk', [MCU('jaden_pj', 0.5, { pose: 'panic', hold: { R: 'phone' }, say: true, expr: 'yell' })], { shake: 4 });
  sh('Okay fair point', 'bedroom_day_desk', [MCU('cody', 0.5, X(PHONE, { say: true, expr: 'awkward', emote: 'sweat' }))]);
  // --- School: the deal ---
  sh('At school Valentina is waiting', 'hall_locker', [FL('val', 0.64, X(FLT, { pose: 'crossed', expr: 'smile' })), FL('cody_tee', 0.12, { walk: true, move: { d: 2, to: [0.36] }, expr: 'surprised', look: [0.6, 0] })], { cam: [1.0, 1.06] });
  sh('Her two guards stand', 'hall_locker', [
    KN('val', 0.3, X(FR, { expr: 'smile' })), FL('guard1', 0.68, { pose: 'crossed', look: [0.6, -0.7] }), FL('guard2', 0.85, { pose: 'crossed', look: [-0.6, -0.7] }),
  ]);
  sh('They are terrible at pretending', 'hall_locker', [MCU('guard1', 0.56, { turn: -0.6, look: [-1, 0], emote: 'sweat', tilt: -0.14 })], { sfx: [AT(0.3, 'squeak')] });
  sh('She pulls you into the empty chemistry lab', 'lab_door', [
    FL('val', 0.5, { pose: 'grabL', walk: true, move: { d: 1.6, dx: 0.12 }, turn: 0.3 }), FL('cody_tee', 0.31, X(HL, { walk: true, move: { d: 1.6, dx: 0.12 }, expr: 'shock' })),
  ], { sfx: [FX('shuts', 'door')] });
  sh("Okay so my dad isn't", 'lab_bench', [MS('cody_tee', 0.3, X(HL, { expr: 'neutral' })), MS('val', 0.68, X(FLT, { say: true, expr: 'awkward' }))]);
  sh('Yeah I kind of figured', 'lab_bench', [MCU('cody_tee', 0.45, X(HL, { say: true, expr: 'deadpan' }))]);
  sh('He runs the family business', 'lab_bench', [MCU('val', 0.55, X(FLT, { say: true }))]);
  sh('What kind of business', 'lab_bench', [MCU('cody_tee', 0.45, X(HL, { say: true, expr: 'surprised' }))]);
  sh('She thinks about it for way too long', 'lab_bench', [MCU('val', 0.55, { pose: 'thinking', expr: 'nervous', emote: 'squiggle' })], { cam: [1.0, 1.2], sfx: [AT(0.3, 'tick'), AT(1.3, 'tick'), AT(2.3, 'tick')] });
  sh('Olive oil', 'lab_bench', [MCU('val', 0.55, X(FLT, { say: true, pose: 'shrug', expr: 'awkward' }))], { ui: [LB('Olive oil', 'OLIVE OIL', 0.5, 0.12, { bg: '#6b8e23' })], sfx: [AT(0, 'pop')] });
  sh('You decide you do not want to know', 'lab_bench', [MCU('cody_tee', 0.45, X(HL, { expr: 'deadpan', emote: 'sweat' }))], { cam: [1.0, 1.08] });
  sh('Damien Russo is the son', 'dining_sideB', [MCU('damien', 0.5, { expr: 'smug' })], { music: 'tense', ui: [LB('Damien Russo', 'DAMIEN RUSSO', 0.5, 0.12, { bg: '#1f2a44' })], sfx: [AT(0, 'pop')] });
  sh('and their fathers have decided', 'office_wide', [KN('dad', 0.39, X(FR, { pose: 'offerR', expr: 'smile' })), KN('oldman', 0.61, { pose: 'offerR', flip: true, turn: 0.3, look: [0.6, 0], expr: 'smile' })], { cam: [1.0, 1.06] });
  sh("Like it's 1850", 'office_wide', [KN('dad', 0.39, X(FR, { pose: 'offerR', expr: 'smile' })), KN('oldman', 0.61, { pose: 'offerR', flip: true, turn: 0.3, look: [0.6, 0], expr: 'smile' })], { mono: true, ui: [LB('1850', '1850', 0.5, 0.13, { bg: '#6b4a2a', size: 70 })] });
  sh('and Valentina would rather eat a cactus', 'lab_bench', [MCU('val', 0.36, { expr: 'grimace', emote: 'marks' })], { props: [{ type: 'cactus', p: [0.75, 0.98, 1.6], layer: 'front' }], sfx: [FX('cactus', 'pop')] });
  sh('Nobody asked me', 'lab_bench', [MCU('val', 0.5, { say: true, expr: 'sad', look: [0, 0.4] })], { music: 'sad' });
  sh('And for a second', 'lab_side', [MS('val', 0.5, { expr: 'sad' })], { ui: [LB('mafia princess', 'MAFIA PRINCESS', 0.5, 0.13, { bg: '#111' })], cam: [1.0, 1.08] });
  sh('She just looks like a tired', 'lab_bench', [CU('val', 0.5, { expr: 'sad' })], { cam: [1.0, 1.08] });
  sh('Then she looks up at you', 'lab_bench', [MCU('val', 0.55, X(FLT, { expr: 'neutral' }))]);
  sh('So I need a boyfriend', 'lab_bench', [MCU('val', 0.55, X(FLT, { say: true, expr: 'awkward' }))], { music: 'light', ui: [LB('fake boyfriend', 'FAKE BOYFRIEND', 0.5, 0.12, { bg: '#ff4d6d' })], sfx: [FX('fake boyfriend', 'pop')] });
  sh('Why me', 'lab_bench', [MCU('cody_tee', 0.45, X(HL, { say: true, pose: 'pointMe', expr: 'surprised' }))]);
  sh('She shrugs', 'lab_bench', [MCU('val', 0.55, X(FLT, { pose: 'shrug', keys: [SAY('Honestly')] }))]);
  sh('It was a very spontaneous', 'lab_bench', [MCU('val', 0.55, X(FLT, { say: true, expr: 'smile' }))]);
  sh('Wow romantic', 'lab_bench', [MCU('cody_tee', 0.45, X(HL, { say: true, expr: 'deadpan' }))]);
  sh('She smiles', 'lab_bench', [CU('val', 0.5, { expr: 'smile' })]);
  sh('Then she pulls an envelope', 'lab_bench', [MS('cody_tee', 0.3, X(HL, { expr: 'surprised' })), MS('val', 0.66, { pose: 'offerR', flip: true, turn: 0.3, look: [0.6, 0], hold: { R: 'envelope' }, expr: 'smile', keys: [SAY("I'll pay you")] })]);
  sh('You look at the envelope', 'lab_bench', [], { blur: 2, fg: false, props: [{ type: 'envelope', p: [0.5, 0.58, 3.4], rot: -0.05 }], ui: [LB('dangerously thick', 'DANGEROUSLY THICK', 0.5, 0.14, { bg: '#5a8a4a' })], cam: [1.0, 1.1], sfx: [AT(0.2, 'ding')] });
  sh('You slide it back', 'lab_bench', [MS('cody_tee', 0.34, X(HL, { pose: 'offerR', hold: { R: 'envelope' }, expr: 'smile', keys: [SAY('keep it')] })), MS('val', 0.7, X(FLT, { expr: 'surprised' }))]);
  sh('She frowns', 'lab_bench', [MCU('val', 0.55, X(FLT, { expr: 'sad', keys: [SAY('then why')] }))]);
  sh('You shrug', 'lab_bench', [MCU('cody_tee', 0.45, X(HL, { pose: 'shrug', expr: 'smile', keys: [SAY('because you asked')] }))]);
  sh('She stares at you like', 'lab_bench', [MCU('val', 0.55, X(FLT, { expr: 'surprised', emote: 'question' }))]);
  sh('And for the first time', 'lab_bench', [CU('val', 0.5, { expr: 'blank', emote: 'blush' })], { cam: [1.0, 1.14], music: 'warm' });
  sh('Then she clears her throat', 'lab_bench', [MCU('val', 0.55, { pose: 'fist', expr: 'awkward' })], { sfx: [AT(0.3, 'cough')] });
  sh('Okay rule number one', 'lab_bench', [MCU('val', 0.55, X(FLT, { say: true, pose: 'pointUpR', expr: 'stern' }))], { music: 'light', ui: [LB('rule', 'RULE #1', 0.5, 0.12, { bg: '#2f6fb5' })], sfx: [AT(0, 'pop')] });
  sh('She looks you up and down', 'lab_bench', [MCU('val', 0.55, { look: [0, -0.6], expr: 'squint', keys: [K('down', { look: [0, 0.8] })] })]);
  sh('Then she grabs the sleeve', 'lab_bench', [MS('cody_tee', 0.38, X(HL, { expr: 'shock' })), MS('val', 0.6, X(FLT, { pose: 'grabL', expr: 'sly' }))], { sfx: [FX('grabs', 'grab')] });
  sh('Give me this', 'lab_bench', [MCU('val', 0.55, X(FLT, { say: true, pose: 'grabL', expr: 'sly' }))]);
  sh('What', 'lab_bench', [MCU('cody_tee', 0.45, X(HL, { say: true, expr: 'shock', emote: 'question' }))]);
  sh('Because girlfriends steal hoodies', 'lab_bench', [MCU('val', 0.55, X(FLT, { say: true, expr: 'smug' }))], { ui: [LB('basic science', 'BASIC SCIENCE', 0.5, 0.12, { bg: '#2f7d86' })] });
  sh("That's my favorite hoodie", 'lab_bench', [MCU('cody_tee', 0.45, X(HL, { say: true, expr: 'sad', pose: 'hold' }))]);
  sh('Perfect', 'lab_bench', [MCU('val', 0.55, X(FLT, { say: true, expr: 'happy' }))]);
  // --- Goldilocks ---
  sh('30 seconds later', 'hall_wide', [
    ...kids(77, 7, { y0: 0.64, y1: 0.98, aisle: 0.16, turnTo: 0.5, expr: 'surprised', emotes: ['exclaim', 'hearts', 'question'] }),
    FL('val_hoodie', 0.5, { walk: true, expr: 'happy', z: 2000 }),
  ], { ui: [TM('30 seconds', '30 SECONDS LATER')], cam: [1.0, 1.12], sfx: [AT(0, 'whoosh')] });
  sh('The sleeves are so long', 'hall_wide', [MCU('val_hoodie', 0.5, { pose: 'hold', expr: 'smile' })], { cam: [1.1, 1.16], pan: [0, 0.08, 0, 0.1] });
  sh('And half the school is staring', 'hall_rev', [
    KN('kid2', 0.18, { expr: 'shock', emote: 'exclaim' }), KN('kid6', 0.4, { expr: 'surprised', emote: 'hearts' }), KN('kid8', 0.62, { expr: 'gasp', emote: 'shocklines' }), KN('kid11', 0.84, { expr: 'shock', emote: 'exclaim' }),
  ], { flash: true, sfx: [AT(0, 'gasp')] });
  sh('She looks back at you over her shoulder', 'hall_wide', [MCU('val_hoodie', 0.55, X(FLT, { expr: 'smile', turn: -0.6 }))]);
  sh('Coming Goldilocks', 'hall_wide', [CU('val_hoodie', 0.5, X(FLT, { say: true, expr: 'sly' }))], { ui: [LB('Goldilocks', 'GOLDILOCKS?', 0.5, 0.12, { bg: '#e2b84a' })], sfx: [AT(0, 'sparkle')] });
  sh('Goldilocks She points', 'hall_locker', [MCU('cody_tee', 0.5, { say: true, expr: 'shock', emote: 'question' })]);
  sh('She points at your hair', 'hall_wide', [MS('val_hoodie', 0.55, { pose: 'pointL', expr: 'happy', keys: [SAY("That's your name")] })]);
  sh("You've had a crush on this girl", 'hall_wide', [MS('cody_tee', 0.45, { expr: 'dreamy', emote: 'hearts' })], { cam: [1.0, 1.08] });
  sh('And somehow in one day', 'hall_locker', [MCU('cody_tee', 0.5, { expr: 'nervous' })], {
    ui: [LB('your hoodie', 'HOODIE', 0.2, 0.26, { bg: '#cf1f27' }), LB('your name', 'NAME', 0.5, 0.13, { bg: '#e2b84a' }), LB('dignity', 'DIGNITY', 0.8, 0.26, { bg: '#555' })],
    sfx: [FX('your hoodie', 'pop'), FX('your name', 'pop'), FX('dignity', 'pop')],
  });
  sh('Honestly worth it', 'hall_locker', [CU('cody_tee', 0.5, { expr: 'happy', emote: 'sparkle' })], { sfx: [AT(0.1, 'sparkle')] });
  // --- Library training ---
  sh('For the next two days', 'library_wide', [FL('cody_tee', 0.36, X(HL, { expr: 'nervous' })), FL('val_hoodie', 0.6, X(FLT, { pose: 'pointL', expr: 'stern' }))], { ui: [TM('two days', '2 DAYS TILL DINNER')], cam: [1.0, 1.06] });
  sh('Rule one', 'library_aisle', [MCU('val_hoodie', 0.55, X(FLT, { say: true, pose: 'pointUpR', expr: 'stern' }))], { ui: [LB('Rule one', 'RULE 1', 0.5, 0.12, { bg: '#2f6fb5' })], sfx: [AT(0, 'pop')] });
  sh('Why', 'library_shelf', [MCU('cody_tee', 0.45, X(HL, { say: true, expr: 'surprised' }))]);
  sh('Just don\'t', 'library_aisle', [MCU('val_hoodie', 0.55, X(FLT, { say: true, expr: 'stern' }))]);
  sh('Rule two', 'library_aisle', [MCU('val_hoodie', 0.55, X(FLT, { say: true, pose: 'pointUpR', hold: { L: 'wine' } }))], { ui: [LB('Rule two', 'RULE 2', 0.5, 0.12, { bg: '#2f6fb5' })], sfx: [AT(0, 'pop')] });
  sh('Rule three', 'library_aisle', [MCU('val_hoodie', 0.55, X(FLT, { say: true, pose: 'pointUpR', keys: [K('do not say pizza', { expr: 'stern', pose: 'stopR' })] }))], { ui: [LB('Rule three', 'RULE 3', 0.5, 0.12, { bg: '#2f6fb5' })], sfx: [AT(0, 'pop')] });
  sh('That was one time', 'library_shelf', [MCU('cody_tee', 0.45, X(HL, { say: true, expr: 'awkward', emote: 'sweat' }))]);
  sh('Any questions', 'library_aisle', [MCU('val_hoodie', 0.55, X(FLT, { say: true, pose: 'hips' }))]);
  sh('Yeah', 'library_shelf', [MCU('cody_tee', 0.45, X(HL, { say: true, pose: 'pointUpR', expr: 'nervous' }))]);
  sh('No', 'library_aisle', [CU('val_hoodie', 0.5, { say: true, expr: 'stern' })], { camKeys: [{ at: 0, z: 1.06 }] });
  sh('Then she holds out her hand', 'library_wide', [KN('cody_tee', 0.36, X(HL, { expr: 'nervous' })), KN('val_hoodie', 0.62, { pose: 'offerR', flip: true, turn: 0.3, look: [0.6, 0], expr: 'smile', keys: [SAY('now hold')] })]);
  sh('You stare at it', 'library_shelf', [MCU('cody_tee', 0.45, { expr: 'shock', look: [0.6, 0.6], emote: 'sweat' })], { cam: [1.0, 1.1] });
  sh("Cody it's a hand", 'library_aisle', [MCU('val_hoodie', 0.55, { say: true, expr: 'deadpan', pose: 'offerR', flip: true, turn: 0.3 })], { ui: [LB('grenade', 'NOT A GRENADE', 0.5, 0.12, { bg: '#4a5a2a' })] });
  sh('You take it', 'library_aisle', [KN('cody_tee', 0.405, X(HL, { pose: 'handR', expr: 'nervous', emote: 'sweat' })), KN('val_hoodie', 0.595, { pose: 'handR', flip: true, turn: 0.3, look: [0.6, 0], expr: 'smile' })], { sfx: [AT(0.1, 'pop')] });
  sh('Your palm is sweating', 'library_shelf', [MCU('cody_tee', 0.5, { expr: 'grimace', emote: 'sweat' })], { ui: [LB('illegal', 'ILLEGAL', 0.5, 0.12, { bg: '#d8232a' })], sfx: [FX('illegal', 'siren')] });
  sh('She looks down at your hands', 'library_aisle', [MCU('val_hoodie', 0.55, X(FLT, { look: [0, 0.8], keys: [K('back up', { look: [-0.5, 0], expr: 'smile' })] }))]);
  sh("You're kind of cute", 'library_aisle', [CU('val_hoodie', 0.5, X(FLT, { say: true, expr: 'sly', emote: 'blush' }))], { music: 'warm', sfx: [AT(0.1, 'sparkle')] });
  sh('You immediately walk into a', 'library_shelf', [FL('cody_tee', 0.22, X(HL, { walk: true, expr: 'dreamy', emote: 'hearts', move: { d: 1.3, to: [0.44] } }))]);
  sh('bookshelf', 'library_shelf', [FL('cody_tee', 0.45, { expr: 'shock', emote: 'marks', shake: true })], { flash: true, shake: 12, props: [{ type: 'book', p: [0.42, 0.3, 1.1], move: { at: 0, d: 0.5, to: [0.4, 0.9] } }, { type: 'book', p: [0.52, 0.25, 1.1], color: '#c0392b', move: { d: 0.6, to: [0.55, 0.92] } }], sfx: [AT(0, 'thud')] });
  // --- Sunday dinner ---
  sh('Sunday arrives', 'mansion_wide', [], { rain: 0, ui: [TM('Sunday', 'SUNDAY 7:00 PM')], cam: [1.0, 1.08] });
  sh('You show up in your only suit', 'mansion_steps', [FL('cody_suit', 0.5, { expr: 'smile', pose: 'idle' })], { rain: 0, music: 'light', ui: [LB("cousin's suit", "COUSIN'S 8TH GRADE SUIT", 0.5, 0.12, { bg: '#555', size: 44 })] });
  sh('The sleeves stop somewhere', 'mansion_steps', [MCU('cody_suit', 0.5, { pose: 'shrug', expr: 'awkward' })], { rain: 0, cam: [1.0, 1.04] });
  sh('Valentina opens the door', 'mansion_open_door', [KN('cody_suit', 0.32, X(HL, { pose: 'shrug', expr: 'awkward' })), KN('val_dinner', 0.64, X(FLT, { expr: 'surprised', keys: [K('covers her mouth', { pose: 'facepalm', expr: 'laugh' })] }))], { rain: 0, sfx: [AT(0, 'door')] });
  sh('Oh no', 'mansion_open_door', [MCU('val_dinner', 0.55, X(FLT, { say: true, pose: 'facepalm', expr: 'laugh' }))], { rain: 0 });
  sh('Is it bad', 'mansion_steps', [MCU('cody_suit', 0.45, X(HL, { say: true, expr: 'worried' }))], { rain: 0 });
  sh("It's you look like a waiter", 'mansion_open_door', [MCU('val_dinner', 0.55, X(FLT, { say: true, expr: 'laugh' }))], { rain: 0, ui: [LB('lost a bet', 'WAITER WHO LOST A BET', 0.5, 0.12, { bg: '#444', size: 44 })] });
  sh('The dining room is huge', 'dining_high', [], { cam: [1.0, 1.08], music: 'tense' });
  sh('Candles six different forks', 'dining_sideA', [MS('cody_suit', 0.5, { expr: 'nervous', emote: 'question', look: [0, 0.7] })], {
    props: [0.2, 0.28, 0.36, 0.64, 0.72, 0.8].map((x, i) => ({ type: 'fork', p: [x, 0.84, 1.3], rot: (i - 2.5) * 0.04, layer: 'front', show: { cue: 'forks' } })), sfx: [FX('forks', 'clink')],
  });
  sh('And sitting at the table is Damien', 'dining_sideB', [MS('damien', 0.5, { expr: 'smug', pose: 'fist', hold: { R: 'wine' } })], { ui: [LB('again', 'AGAIN.', 0.5, 0.13, { bg: '#1f2a44' })] });
  sh('He looks you up and down', 'dining_sideB', [MCU('damien', 0.5, { look: [0, -0.6], expr: 'smug', keys: [K('down', { look: [-0.3, 0.8] })] })]);
  sh('So this is the boyfriend', 'dining_sideB', [MCU('damien', 0.5, { say: true, expr: 'smug' })]);
  sh('He looks like a golden retriever', 'dining_sideB', [MCU('damien', 0.5, { say: true, expr: 'laugh' })], { ui: [LB('golden retriever', 'GOLDEN RETRIEVER', 0.5, 0.12, { bg: '#e2a83a' })], sfx: [FX('golden', 'pop')] });
  sh('You smile thanks', 'dining_sideA', [MCU('cody_suit', 0.45, X(HL, { expr: 'smile', keys: [SAY('thanks')] }))]);
  sh('Golden retrievers are loyal', 'dining_sideA', [MCU('cody_suit', 0.45, X(HL, { say: true, expr: 'happy', emote: 'sparkle' }))]);
  sh('Valentina snorts into her water', 'dining_sideA', [MCU('val_dinner', 0.5, { expr: 'laugh', pose: 'fist', hold: { R: 'glass' } })], { sfx: [AT(0.3, 'snort')] });
  sh('Damien stops smiling', 'dining_sideB', [MCU('damien', 0.5, { expr: 'angry', emote: 'anger' })], { camKeys: [{ at: 0, z: 1.05 }] });
  sh('under the table', 'dining_sideA', [MS('cody_suit', 0.38, X(HL, { expr: 'smile', keys: [K('nudges', { hop: 18, emote: 'exclaim' })] })), MS('val_dinner', 0.64, X(FLT, { expr: 'sly' }))], { sfx: [FX('nudges', 'boop')] });
  sh('Okay that was good', 'dining_sideA', [CU('val_dinner', 0.5, X(FLT, { say: true, expr: 'sly' }))]);
  sh('Dinner is the most stressful', 'dining_head', [PP('dad', 0.5, 0.63, 0.3, { expr: 'stern' })], { music: 'tense', cam: [1.0, 1.1], ui: [LB('stressful', 'MOST STRESSFUL HOUR EVER', 0.5, 0.12, { bg: '#d8232a', size: 44 })] });
  sh('Damien keeps firing questions', 'dining_sideB', [MCU('damien', 0.5, { say: true, expr: 'smug', pose: 'pointR' })]);
  sh('Where do you live', 'dining_sideB', [CU('damien', 0.5, { say: true, expr: 'smug' })], { whip: true, sfx: [AT(0, 'whoosh')] });
  sh('What do your parents do', 'dining_sideB', [MCU('damien', 0.45, { say: true, expr: 'smug', pose: 'pointR' })], { whip: true, sfx: [AT(0, 'whoosh')] });
  sh('What car do you drive', 'dining_sideB', [CU('damien', 0.55, { say: true, expr: 'smug' })], { whip: true, sfx: [AT(0, 'whoosh')] });
  sh('And you answer every single one', 'dining_sideA', [MCU('cody_suit', 0.45, X(HL, { expr: 'smile' }))]);
  sh('A 2009 Honda', 'dining_sideA', [MCU('cody_suit', 0.45, X(HL, { say: true, expr: 'smile' }))], { ui: [LB('Honda', '2009 HONDA', 0.5, 0.12, { bg: '#555' })] });
  sh('The passenger door', 'lot_close', [], { cam: [1.0, 1.1], ui: [LB('passenger', "DOOR DOESN'T OPEN", 0.62, 0.14, { bg: '#d8232a' })] });
  sh('So you have to climb in', 'lot_close', [FL('cody_suit', 0.12, { walk: true, move: { d: 2.2, to: [0.28] }, expr: 'awkward', look: [0.6, 0] })], { cam: [1.0, 1.06] });
  sh('Silence', 'dining_sideB', [MS('damien', 0.32, X(FR, { expr: 'blank' })), MS('oldman', 0.68, X(FLT, { expr: 'blank' }))], { sfx: [AT(0.2, 'cricket')] });
  sh("Then Valentina's dad laughs", 'dining_sideA', [MCU('dad', 0.5, { expr: 'laugh', keys: [K('laughs', { hop: 8 })] })], { sfx: [FX('laughs', 'ha')] });
  sh('Just once short', 'dining_sideA', [MCU('dad', 0.5, { expr: 'laugh', keys: [K('short', { expr: 'smile' })] })]);
  sh('Like he forgot', 'dining_sideA', [CU('dad', 0.5, { expr: 'smile' })]);
  sh('Everyone at the table stares', 'dining_sideB', [MS('damien', 0.3, { expr: 'shock', emote: 'shocklines' }), MS('oldman', 0.7, { expr: 'shock', emote: 'shocklines' })], { flash: true, sfx: [AT(0, 'hit')] });
  sh('After dessert', 'dining_sideA', [MS('dad', 0.5, { expr: 'stern', keys: [K('stands up', { hop: 0 })], move: { cue: 'stands up', d: 0.8, dy: -0.07 } })]);
  sh('Cody my office', 'dining_sideA', [MCU('dad', 0.5, { say: true, expr: 'stern' })], { camKeys: [{ cue: 'office', z: 1.06 }] });
  sh('Under the table Valentina squeezes', 'dining_sideA', [MCU('cody_suit', 0.5, { expr: 'grimace', emote: 'marks', shake: true })], { sfx: [FX('squeezes', 'squeak')] });
  // --- Office ---
  sh("Victor Cross's office", 'office_wide', [], { music: 'tense', cam: [1.0, 1.08], ui: [LB("Victor Cross's", 'VICTOR CROSS', 0.5, 0.12, { bg: '#6e737d' })] });
  sh('He sits behind a massive desk', 'office_desk', [PP('dad', 0.5, 1.02, 0.72, { expr: 'stern', pose: 'hold' })], { cam: [1.0, 1.06] });
  sh('You sit in a chair', 'office_low', [PP('cody_suit', 0.5, 1.0, 0.55, { sit: true, expr: 'nervous', emote: 'sweat' })], { cam: [1.0, 1.06] });
  sh("You're pretty sure that's on purpose", 'office_desk', [MCU('dad', 0.5, { expr: 'smug' })]);
  sh('He folds his hands', 'office_desk', [PP('dad', 0.5, 1.02, 0.72, { expr: 'stern', pose: 'hold' })]);
  sh('How long have you been dating', 'office_desk', [MCU('dad', 0.5, { say: true, expr: 'stern' })], { cam: [1.0, 1.08] });
  sh('You open your mouth', 'office_low', [MCU('cody_suit', 0.5, { mouth: 'open', expr: 'nervous', keys: [K('stop', { mouth: null })] })]);
  sh('Because you could lie', 'office_low', [CU('cody_suit', 0.5, { expr: 'nervous', look: [0.5, -0.4] })]);
  sh('Valentina asked you to lie', 'dining_sideA', [MCU('val_dinner', 0.5, { expr: 'stern', pose: 'pointR' })], { mono: true });
  sh('But this man has probably heard', 'office_desk', [CU('dad', 0.5, { expr: 'stern' })], { vig: 0.85, cam: [1.0, 1.15] });
  sh('So you take a breath', 'office_low', [MCU('cody_suit', 0.5, { expr: 'eyesclosed' })], { sfx: [AT(0.2, 'breath')] });
  sh('Since Friday sir', 'office_low', [MCU('cody_suit', 0.5, { say: true, expr: 'nervous' })]);
  sh('His eyebrow moves', 'office_desk', [CU('dad', 0.5, { expr: 'stern' })], { cam: [1.42, 1.5], pan: [0, -0.13, 0, -0.13], ui: [LB('millimeter', '1 MILLIMETER', 0.5, 0.12, { bg: '#444' })] });
  sh('I was delivering your pizza', 'office_low', [MCU('cody_suit', 0.5, { say: true, expr: 'nervous', emote: 'sweat' })]);
  sh("It's fake", 'office_low', [CU('cody_suit', 0.5, { say: true, expr: 'grimace' })], { camKeys: [{ at: 0, z: 1.05 }] });
  sh('You wait for him to call Tiny', 'office_wide', [FL('tiny', 0.15, X(FR, { pose: 'crossed', expr: 'stern' }))], { vig: 0.8 });
  sh('You wait for the floor', 'office_low', [MCU('cody_suit', 0.5, { expr: 'scared', shake: true })], { vig: 0.9, shake: 3 });
  sh('Instead he leans back', 'office_desk', [PP('dad', 0.5, 1.02, 0.72, { pose: 'crossed', expr: 'neutral', move: { d: 1, dy: 0.015 } })], { music: 'warm' });
  sh('I know', 'office_desk', [CU('dad', 0.5, { say: true, expr: 'smug' })], { whip: true, sfx: [AT(0, 'sting')] });
  sh('You know', 'office_low', [CU('cody_suit', 0.5, { say: true, expr: 'shock', emote: 'shocklines' })], { flash: true });
  sh('my daughter has been lying', 'office_desk', [MCU('dad', 0.5, { say: true, expr: 'smile' })]);
  sh('He looks at you', 'office_desk', [MCU('dad', 0.5, { look: [-0.4, 0.3], expr: 'smug', keys: [SAY('You are very bad')] })]);
  sh('Thank you', 'office_low', [MCU('cody_suit', 0.5, { say: true, expr: 'awkward', emote: 'question' })]);
  sh('He studies you', 'office_desk', [MCU('dad', 0.5, { expr: 'neutral' })], { cam: [1.0, 1.12] });
  sh('But you just told me the truth', 'office_desk', [MCU('dad', 0.5, { say: true, expr: 'neutral' })]);
  sh('the corner of his mouth moves', 'office_desk', [CU('dad', 0.5, { expr: 'sly' })], { cam: [1.0, 1.08] });
  sh('And at dinner you looked at her', 'dining_sideA', [MS('cody_suit', 0.38, X(HL, { expr: 'dreamy', emote: 'hearts' })), MS('val_dinner', 0.64, X(FLT, { expr: 'smile' }))], { tint: 'rgba(255,170,190,0.3)', bloomA: 0.4, music: 'warm' });
  sh("That part didn't look fake", 'office_desk', [MCU('dad', 0.5, { say: true, expr: 'smile' })]);
  sh('You feel your face turning bright red', 'office_low', [CU('cody_suit', 0.5, { expr: 'awkward', emote: 'blush' })], { tint: 'rgba(255,60,60,0.3)' });
  sh('He stands up', 'office_desk', [PP('dad', 0.5, 1.02, 0.72, { expr: 'neutral', move: { d: 0.8, dy: -0.08 } })]);
  sh("I won't tell her I know", 'office_desk', [MCU('dad', 0.5, { say: true, expr: 'sly' })]);
  sh("Let's see how long", 'office_desk', [MCU('dad', 0.5, { say: true, expr: 'smug', pose: 'crossed' })]);
  // --- Montage ---
  sh('Over the next few weeks', 'cafe_wide', [...kids(31, 6, { y0: 0.66, y1: 0.92, hz: 0.52, emotes: ['hearts'], emoteP: 0.1 })], { music: 'light', ui: [TM('next few weeks', 'THE NEXT FEW WEEKS')], cam: [1.0, 1.08] });
  sh('Valentina eats lunch with you and Jaden', 'cafe_table', [MS('jaden', 0.24, X(FR, { expr: 'happy' })), MS('cody_tee', 0.5, { expr: 'smile' }), MS('val_hoodie', 0.76, X(FLT, { expr: 'smile' }))], { props: [{ type: 'fries', p: [0.62, 0.8, 1.2], layer: 'front' }] });
  sh('Jaden stares at her the whole time', 'cafe_side', [MCU('jaden', 0.5, X(FR, { expr: 'dreamy', emote: 'sparkle' }))], { ui: [LB('celebrity', 'CELEBRITY', 0.5, 0.12, { bg: '#b8862e' })] });
  sh('On the first day', 'cafe_table', [MS('jaden', 0.34, X(FR, { keys: [K('yes ma', { say: true, pose: 'salute', expr: 'nervous' })] })), MS('val_hoodie', 0.64, X(FLT, { expr: 'smile' }))], { props: [{ type: 'ketchup', p: [0.5, 0.82, 1.3], layer: 'front' }], sfx: [FX('yes ma', 'pop')] });
  sh('She is never letting him', 'cafe_side', [MCU('val_hoodie', 0.5, { expr: 'laugh' })]);
  sh('She steals your fries', 'cafe_table', [MS('cody_tee', 0.38, X(HL, { expr: 'deadpan' })), MS('val_hoodie', 0.64, X(FLT, { pose: 'fist', hold: { R: 'fries' }, expr: 'smug' }))], { sfx: [AT(0.2, 'pop')] });
  sh('She keeps your hoodie', 'hall_wide', [MCU('val_hoodie', 0.5, { expr: 'happy', emote: 'sparkle', pose: 'hold' })], { sfx: [AT(0.1, 'sparkle')] });
  sh('You stop asking for it back', 'hall_locker', [MCU('cody_tee', 0.5, { expr: 'smile' })]);
  sh('She even shows up at Big Slice', 'pizza_wide', [FL('val_hoodie', 0.3, X(FR, { expr: 'happy', pose: 'waveR' })), FL('tiny', 0.5, { pose: 'idle', expr: 'neutral' })], { cam: [1.0, 1.06] });
  sh('who orders garlic knots', 'pizza_counter', [PP('cody_tee', 0.62, 0.92, 0.7, X(FLT, { pose: 'offerR', flip: true, hold: { R: 'knots' }, expr: 'smile' })), KN('tiny', 0.3, X(FR, { pose: 'carry', hold: { both: 'knots' }, expr: 'happy', emote: 'sparkle', front: true }))], { ui: [LB('garlic knots', 'GARLIC KNOTS (AGAIN)', 0.5, 0.12, { bg: '#e2a83a', size: 46 })], sfx: [FX('garlic knots', 'ding')] });
  // --- Car hood ---
  sh('One night', 'pext_wide', [PP('cody_tee', 0.45, 0.86, 0.16, { sit: true }), PP('val_hoodie', 0.495, 0.86, 0.16, { sit: true })], { music: 'warm', ui: [TM('One night', 'ONE NIGHT')], cam: [1.0, 1.1] });
  sh('sharing the last slice', 'pext_hood', [PP('cody_tee', 0.42, 0.98, 0.5, X(HL, { sit: true, pose: 'fist', hold: { R: 'slice' }, expr: 'smile' })), PP('val_hoodie', 0.58, 0.98, 0.5, X(FLT, { sit: true, expr: 'smile' }))], { fg: false });
  sh("She's quiet", 'pext_hood', [MCU('val_hoodie', 0.55, X(FLT, { expr: 'sad', look: [-0.2, 0.5] }))]);
  sh('Then she says you know', 'pext_hood', [MCU('val_hoodie', 0.55, X(FLT, { expr: 'smile', keys: [SAY("you're the first")] }))]);
  sh('You look at her', 'pext_hood', [MCU('cody_tee', 0.45, X(HL, { expr: 'neutral' }))]);
  sh("Everyone's either scared of me", 'pext_hood', [MCU('val_hoodie', 0.55, X(FLT, { say: true, expr: 'sad', keys: [K('You just talk', { expr: 'smile' })] }))]);
  sh("I'm very good at stupid stuff", 'pext_hood', [MCU('cody_tee', 0.45, X(HL, { say: true, expr: 'happy', keys: [HUSH('she laughs')] }))]);
  sh('she laughs', 'pext_hood', [MCU('val_hoodie', 0.55, X(FLT, { expr: 'laugh' }))]);
  sh('Then she rests her head', 'pext_hood', [PP('cody_tee', 0.43, 0.98, 0.5, X(HL, { sit: true, expr: 'shock' })), PP('val_hoodie', 0.56, 0.98, 0.5, { sit: true, expr: 'eyesclosed', tilt: -0.22, move: { d: 1.0, dx: -0.03 } })], { fg: false, cam: [1.0, 1.12] });
  sh('You stop breathing', 'pext_hood', [CU('cody_tee', 0.5, { expr: 'shock', eyes: 'wide' })], { sfx: [AT(0, 'heart'), AT(0.8, 'heart')] });
  sh('Your entire body turns into a statue', 'pext_hood', [MS('cody_tee', 0.5, { expr: 'shock', eyes: 'wide' })], { mono: true, ui: [LB('statue', 'STATUE MODE', 0.5, 0.12, { bg: '#777' })] });
  sh('Goldilocks she says softly', 'pext_hood', [CU('val_hoodie', 0.5, X(FLT, { expr: 'smile', keys: [SAY('Goldilocks'), HUSH('she says')] }))]);
  sh('Yeah she lifts her head', 'pext_hood', [MCU('cody_tee', 0.45, X(HL, { say: true, expr: 'nervous', keys: [HUSH('she lifts')] }))]);
  sh("She's looking right at you", 'pext_hood', [CU('val_hoodie', 0.5, X(FLT, { expr: 'dreamy', emote: 'sparkle' }))], { cam: [1.0, 1.16], sfx: [AT(0.2, 'sparkle')] });
  sh('You lean in a little', 'pext_hood', [
    PP('cody_tee', 0.43, 0.98, 0.5, { sit: true, move: { d: 2.0, dx: 0.035 }, expr: 'eyesclosed', tilt: 0.08 }), PP('val_hoodie', 0.57, 0.98, 0.5, { sit: true, move: { d: 2.0, dx: -0.035 }, expr: 'eyesclosed', tilt: -0.08, emote: 'hearts' }),
  ], { fg: false, cam: [1.0, 1.3] });
  sh('Knock knock knock', 'pext_window', [KN('tiny', 0.2, X(FR, { pose: 'fist', expr: 'stern', front: true }))], { flash: true, shake: 8, music: 'light', sfx: [AT(0, 'knock'), AT(0.4, 'knock'), AT(0.8, 'knock')] });
  sh('Tapping on the car window', 'pext_window', [MCU('tiny', 0.5, { pose: 'fist', expr: 'stern', keys: [SAY('curfew')] })], { ui: [LB('curfew', 'CURFEW.', 0.5, 0.12, { bg: '#d8232a' })] });
  sh('Valentina closes her eyes', 'pext_hood', [MCU('val_hoodie', 0.55, { expr: 'eyesclosed', mouth: 'flat', emote: 'anger' })]);
  sh("Tiny you're fired", 'pext_hood', [MCU('val_hoodie', 0.55, { say: true, expr: 'angry', pose: 'pointR' })], { ui: [LB('fired', 'FIRED.', 0.5, 0.12, { bg: '#d8232a' })] });
  sh("You can't fire me", 'pext_window', [MCU('tiny', 0.5, { say: true, expr: 'smug' })]);
  sh('watch me', 'pext_hood', [MCU('val_hoodie', 0.55, { say: true, expr: 'angry' })]);
  sh('He shrugs', 'pext_window', [MCU('tiny', 0.5, { pose: 'shrug', expr: 'neutral', keys: [SAY('Also'), K('garlic knots', { pose: 'carry', hold: { both: 'knots' }, expr: 'happy' })] })]);
  // --- Monday: Damien ---
  sh('Then on Monday everything falls apart', 'lot_wide', [], { music: 'tense', ui: [TM('Monday', 'MONDAY')], cam: [1.0, 1.08], sfx: [FX('falls apart', 'sting')] });
  sh("You're walking to your car", 'lot_close', [FL('cody_tee', 0.2, { walk: true, move: { d: 3, to: [0.34] }, look: [0.6, 0] })]);
  sh('someone steps in front of you', 'lot_close', [FL('cody_tee', 0.34, X(HL, { expr: 'shock', emote: 'exclaim' })), FL('damien', 0.62, X(FLT, { enter: 'right', enterD: 0.35, expr: 'smug' }))], { sfx: [AT(0, 'whoosh')], ui: [LB('Damien', 'DAMIEN', 0.62, 0.12, { bg: '#1f2a44' })] });
  sh('and two guys behind him', 'lot_close', [FL('thug1', 0.3, { pose: 'crossed', expr: 'stern' }), FL('damien', 0.5, { expr: 'smug', pose: 'hips' }), FL('thug2', 0.71, { pose: 'crossed', expr: 'stern' })], { cam: [1.12, 1.0], ui: [LB('refrigerator', 'REFRIGERATOR FACTORY', 0.5, 0.12, { bg: '#2f7bf5', size: 46 })] });
  sh("Let's be honest Cody", 'lot_close', [MCU('damien', 0.5, { say: true, expr: 'smug' })]);
  sh("So you're going to break up", 'lot_close', [CU('damien', 0.5, { say: true, expr: 'angry' })], { vig: 0.85, cam: [1.0, 1.1] });
  sh('Your heart is pounding', 'lot_rev', [MCU('cody_tee', 0.5, { expr: 'scared', shake: true, keys: [K('dead in the eye', { expr: 'stern', emote: null })] })], { sfx: [AT(0, 'heart'), AT(0.7, 'heart'), AT(1.4, 'heart')], camKeys: [{ cue: 'dead in the eye', z: 1.1 }] });
  sh("She's not a business deal", 'lot_rev', [CU('cody_tee', 0.5, { say: true, expr: 'stern', keys: [HUSH('he laughs')] })]);
  sh('he laughs', 'lot_close', [MCU('damien', 0.5, { expr: 'laugh', keys: [SAY("Everything's")] })], { sfx: [AT(0, 'ha')] });
  sh('Then he pats your cheek', 'lot_close', [
    KN('cody_tee', 0.38, X(HL, { expr: 'angry' })),
    KN('damien', 0.6, X(FLT, { pose: 'grabL', expr: 'smug', keys: [K('walks away', { pose: 'idle', flip: true })], move: { cue: 'walks away', d: 1.6, dx: 0.6, walk: true } })),
  ], { sfx: [FX('pats', 'pat')] });
  // --- The note ---
  sh('That night someone knocks', 'porch_door', [], { music: 'sad', ui: [TM('That night', 'THAT NIGHT')], cam: [1.0, 1.08], sfx: [FX('knocks', 'knock'), FX('front door', 'knock')] });
  sh('You open it', 'porch_door', [FL('cody_tee', 0.47, { expr: 'surprised', look: [-0.7, 0], emote: 'question', keys: [K("nobody's", { look: [0.7, 0] })] })], { sfx: [AT(0, 'door')] });
  sh('Just your red hoodie', 'porch_mat', [], { props: [{ type: 'hoodie', p: [0.5, 0.64, 1.6] }, { type: 'note', p: [0.54, 0.56, 1.1] }], cam: [1.0, 1.14] });
  sh("It's over Goldilocks", 'porch_mat', [], {
    blur: 2, ui: [{ type: 'paper', cue: "It's over", lines: [{ text: "It's over, Goldilocks." }, { text: 'Thank you for everything.' }, { text: "Please don't call me." }, { text: '- V', x: 230, size: 64 }] }],
  });
  sh('You read it four times', 'porch_door', [MCU('cody_tee', 0.5, { pose: 'hold', hold: { both: 'note' }, expr: 'sad', emote: 'gloom', look: [0, 0.6] })]);
  sh('You call her anyway', 'bedroom_wide', [KN('cody_tee', 0.45, X(PHONE, { expr: 'sad' }))], { ui: [{ type: 'call', cue: 'call her', name: 'Val', col: '#ff4d6d' }, LB('voicemail', 'VOICEMAIL', 0.36, 0.14, { bg: '#555' })], sfx: [FX('call her', 'ring'), FX('voicemail', 'beep')] });
  sh('You call again', 'bedroom_window', [MCU('cody_tee', 0.5, X(PHONE, { expr: 'sad', emote: 'gloom' }))], { ui: [LB('voicemail', 'VOICEMAIL', 0.5, 0.13, { bg: '#555' })], sfx: [AT(0, 'ring'), FX('voicemail', 'beep')] });
  const texts1 = [
    { cue: 'she gave me', text: 'she gave me my hoodie back', me: true },
    { cue: 'oh no', text: "oh no. that's worse than a breakup" },
    { cue: "That's a return", text: "that's a return." },
  ];
  sh('You text Jaden', 'bedroom_desk', [], { blur: 2, ui: [{ type: 'phone', title: 'Jaden', msgs: texts1 }], sfx: [FX('she gave me', 'swoosh'), FX('oh no', 'ding'), FX("That's a return", 'ding')] });
  sh('Then another text', 'bedroom_wide', [KN('cody_tee', 0.45, { pose: 'textBoth', hold: { both: 'phone' }, expr: 'sad', look: [0, 0.6] })], { sfx: [FX('another text', 'ding')] });
  sh('bro Damien probably got to her', 'bedroom_desk', [], {
    blur: 2, ui: [{ type: 'phone', title: 'Jaden', msgs: [...texts1.map((m) => ({ at: -30, text: m.text, me: m.me })), { at: -0.2, text: 'bro, Damien probably got to her too' }, { cue: "She's protecting you", text: "she's protecting you" }] }], sfx: [FX("She's protecting", 'ding')],
  });
  sh('You look down at the hoodie', 'bedroom_bed', [KN('cody_tee', 0.45, { pose: 'hold', hold: { both: 'hoodie' }, expr: 'sad', look: [0, 0.7] })], { cam: [1.0, 1.08] });
  sh('It still smells like her perfume', 'bedroom_bed', [MCU('cody_tee', 0.5, { expr: 'eyesclosed', pose: 'hold', hold: { both: 'hoodie' }, emote: 'sparkle' })], { music: 'warm' });
  sh('This stopped being fake', 'bedroom_window', [CU('cody_tee', 0.5, { expr: 'stern' })], { camKeys: [{ cue: 'long time ago', z: 1.08 }] });
  // --- Tiny's napkin ---
  sh('Three days later', 'pizza_night_behind', [MS('cody_tee', 0.28, X(HL, { expr: 'sad', front: true }))], { music: 'sad', ui: [TM('Three days later', '3 DAYS LATER')], sfx: [FX('door opens', 'bell')] });
  sh("It's Tiny", 'pizza_night_counter', [FL('tiny', 0.5, { expr: 'stern', front: true })], { ui: [LB("doesn't order", 'NO GARLIC KNOTS?!', 0.5, 0.12, { bg: '#d8232a' })] });
  sh("That's how you know it's serious", 'pizza_night_behind', [MCU('cody_tee', 0.45, { expr: 'shock', emote: 'exclaim' })]);
  sh("She's getting engaged on Saturday", 'pizza_night_counter', [MCU('tiny', 0.5, { say: true, expr: 'stern' })], { music: 'tense', ui: [LB('engaged', 'ENGAGED?!', 0.5, 0.12, { bg: '#7b1d2e' })], sfx: [FX('engaged', 'sting')] });
  sh('Big party at the house', 'mansion_party_wide', [], { cam: [1.0, 1.08] });
  sh('Your stomach drops', 'pizza_night_behind', [MCU('cody_tee', 0.45, { expr: 'shock', emote: 'shocklines' })], { camKeys: [{ at: 0, z: 1.08 }], sfx: [AT(0, 'drop')] });
  sh('She told me not to tell you', 'pizza_night_counter', [MCU('tiny', 0.5, { say: true, expr: 'neutral', keys: [HUSH('he pauses'), SAY("I'm very bad"), K("I'm very bad", { expr: 'smile' })] })]);
  sh('He slides a napkin', 'pizza_night_tight', [], { blur: 1, props: [{ type: 'napkin', p: [0.3, 0.64, 1.6], move: { at: 0, d: 1.4, to: [0.55, 0.64] }, layer: 'front' }], sfx: [AT(0.1, 'slide')] });
  sh('The time the address', 'pizza_night_tight', [], {
    blur: 2, fg: false, music: 'warm',
    ui: [{ type: 'paper', cue: 'The time', lines: [{ text: 'SATURDAY  8 PM', size: 76 }, { text: '1 Cross Hill Road', size: 70 }], heart: true, color: '#ffffff', lined: false, w: 720, h: 460 }],
  });
  sh('Tiny did you draw this', 'pizza_night_behind', [MCU('cody_tee', 0.45, { say: true, pose: 'hold', hold: { both: 'napkin' }, expr: 'surprised' })]);
  sh('He looks away', 'pizza_night_counter', [MCU('tiny', 0.5, { turn: 0.8, look: [1, -0.3], emote: 'blush', expr: 'neutral', keys: [SAY('no')] })]);
  // --- Saturday ---
  sh('On Saturday night you drive', 'road_high', [], { rain: 0, music: 'drive', ui: [TM('Saturday night', 'SATURDAY NIGHT')], cam: [1.0, 1.08], sfx: [AT(0, 'car')] });
  sh("You climb out through the driver's side", 'mansion_party_drive', [FL('cody_jeans', 0.24, { walk: true, move: { d: 1.8, to: [0.36] }, expr: 'stern' })], { cam: [1.0, 1.05], sfx: [AT(0.1, 'cardoor')] });
  sh("You're wearing jeans and your red hoodie", 'mansion_party_steps', [FL('cody_jeans', 0.5, { expr: 'stern', pose: 'fist' })], { cam: [1.0, 1.1], pan: [0, 0.05, 0, -0.02] });
  sh('because honestly if', 'mansion_party_steps', [MCU('cody_jeans', 0.5, { expr: 'smile' })], { ui: [LB('comfortable', 'COMFORTABLE', 0.5, 0.12, { bg: '#cf1f27' })] });
  sh('Tiny is standing at the gate', 'gate_gate', [FL('tiny', 0.5, { pose: 'crossed', expr: 'stern' })], { rain: 0, cam: [1.0, 1.06] });
  sh('He looks at you then he opens it', 'gate_gate', [MS('tiny', 0.5, { expr: 'stern', keys: [K('opens it', { pose: 'grabL' })] })], { rain: 0, sfx: [FX('opens it', 'gate')] });
  sh('Took you long enough', 'gate_gate', [MCU('tiny', 0.5, { say: true, expr: 'smile' })], { rain: 0 });
  // --- Ballroom ---
  const party = (seed, o = {}) => crowd(seed, o.n || 18, X({ y0: 0.64, y1: 1.06, hz: 0.5, k: 1.25 }, o));
  sh('Inside there are at least 100 people', 'ballroom_wide', [...party(11, { n: 20 })], { music: 'party', cam: [1.0, 1.08], sfx: [AT(0, 'crowd')], ui: [LB('100 people', '100+ GUESTS', 0.5, 0.12, { bg: '#b8862e' })] });
  sh('And at the front of the room', 'ballroom_stage', [FL('damien', 0.5, { y: 0.79, pose: 'hold', hold: { L: 'mic', R: 'ring' }, expr: 'smug' })], { cam: [1.0, 1.06] });
  sh('Valentina stands next to him', 'ballroom_stage', [FL('damien', 0.42, { y: 0.79, pose: 'hold', hold: { L: 'mic', R: 'ring' }, expr: 'smug' }), FL('val_dress', 0.6, X(FLT, { y: 0.79, expr: 'sad' }))]);
  sh('Perfect dress and the saddest smile', 'ballroom_stage', [MCU('val_dress', 0.5, { expr: 'smile', eyes: 'sad' })], { music: 'sad', cam: [1.0, 1.1] });
  sh('Damien taps the mic', 'ballroom_stage', [MCU('damien', 0.5, { pose: 'chinR', hold: { R: 'mic' }, expr: 'smug' })], { sfx: [FX('taps', 'tap'), FX('mic', 'tap')] });
  sh('Thank you all for coming tonight', 'ballroom_stage', [MCU('damien', 0.5, { say: true, pose: 'chinR', hold: { R: 'mic' }, expr: 'smug' })]);
  sh('Wait', 'ballroom_wide', [CU('cody_jeans', 0.5, { say: true, expr: 'yell' })], { flash: true, music: 'stop', sfx: [AT(0, 'scratch')] });
  sh('the entire room turns around', 'ballroom_wide', [...party(12, { n: 20, turnTo: 0.5, expr: 'surprised', emotes: ['exclaim'], emoteP: 0.4 })], { sfx: [AT(0, 'gasp')], cam: [1.08, 1.0] });
  sh('100 of the most dangerous people', 'ballroom_wide', [...party(13, { n: 20, aisle: 0.1, turnTo: 0.5, expr: 'stern' }), PP('cody_jeans', 0.5, 0.86, 0.44, { expr: 'awkward', z: 0.86 * 1080 })], { cam: [1.0, 1.08], vig: 0.75 });
  sh('You have not thought this far ahead', 'ballroom_wide', [MCU('cody_jeans', 0.5, { expr: 'awkward', emote: 'sweat' })]);
  sh('Cody what are you doing', 'ballroom_stage', [MCU('val_dress', 0.5, { say: true, expr: 'shock' })]);
  sh('You walk to the front', 'ballroom_side', [FL('cody_jeans', 0.3, X(HL, { walk: true, move: { d: 2.2, to: [0.46] }, expr: 'nervous', shake: true }))], { music: 'tense' });
  sh('Your voice is shaking', 'ballroom_side', [MCU('cody_jeans', 0.5, { expr: 'nervous', shake: true, emote: 'sweat' })], { shake: 4 });
  sh('Everything is shaking', 'ballroom_side', [MCU('cody_jeans', 0.5, { expr: 'grimace', shake: true, emote: 'sweat' })], { shake: 12 });
  sh('Okay so our relationship was fake', 'ballroom_stage', [MCU('cody_jeans', 0.5, { say: true, expr: 'nervous' })]);
  sh('I was holding 12 pizzas', 'ballroom_stage', [MCU('cody_jeans', 0.45, X(HL, { say: true, expr: 'awkward', pose: 'carry' }))], { cam: [1.04, 1.0] });
  sh('People start whispering', 'ballroom_wide', [...party(14, { n: 18, turnTo: 0.5, expr: 'surprised', emotes: ['squiggle', 'question'], emoteP: 0.4 })], { sfx: [AT(0, 'whisper')] });
  sh('Damien grins', 'ballroom_stage', [MCU('damien', 0.5, { expr: 'smug', mouth: 'grin' })]);
  sh("But here's the thing", 'ballroom_stage', [MCU('cody_jeans', 0.5, { say: true, expr: 'stern' })], { music: 'warm' });
  sh("I've liked her since freshman year", 'ballroom_stage', [MCU('cody_jeans', 0.5, { say: true, expr: 'smile', emote: 'blush' })]);
  sh('since she dropped a pencil', 'class_desk', [MS('cody', 0.3, X(HL, { pose: 'offerR', hold: { R: { type: 'pencil' } }, expr: 'awkward' })), MS('val', 0.66, X(FLT, { expr: 'smile' }))], { mono: true });
  sh('Somebody in the crowd laughs', 'ballroom_wide', [...party(15, { n: 12 }), KN('guest4', 0.5, { expr: 'laugh', z: 5000 })], { sfx: [AT(0, 'chuckle')] });
  sh('You turn to Valentina', 'ballroom_stage', [MCU('cody_jeans', 0.45, X(HL, { expr: 'nervous' }))]);
  sh("I don't have money", 'ballroom_stage', [MCU('cody_jeans', 0.45, X(HL, { say: true, expr: 'nervous' }))]);
  sh('I have a car with one working door', 'ballroom_stage', [MCU('cody_jeans', 0.45, X(HL, { say: true, expr: 'smile' }))]);
  sh('But I would never treat you', 'ballroom_stage', [CU('cody_jeans', 0.5, { say: true, expr: 'stern' })]);
  sh("You're not a princess to me", 'ballroom_stage', [MCU('val_dress', 0.55, X(FLT, { expr: 'worried', emote: 'tear' }))]);
  sh("You're just the girl who steals", 'ballroom_stage', [MCU('cody_jeans', 0.45, X(HL, { say: true, expr: 'smile', keys: [K('my heart', { emote: 'hearts' })] }))]);
  sh('Okay that was cheesy', 'ballroom_stage', [MCU('cody_jeans', 0.45, X(HL, { say: true, expr: 'awkward', pose: 'scratchR' }))], { ui: [LB('cheesy', 'CHEESY', 0.5, 0.12, { bg: '#f5c542' })] });
  sh('The room goes completely silent', 'ballroom_wide', [...party(16, { n: 18, turnTo: 0.5, expr: 'blank' })], { music: 'stop', cam: [1.0, 1.04] });
  sh("Valentina takes the microphone", 'ballroom_stage', [
    FL('damien', 0.42, { y: 0.79, pose: 'chinR', hold: { R: 'mic' }, expr: 'smug', keys: [K('takes', { pose: 'idle', hold: null, expr: 'shock' })] }),
    FL('val_dress', 0.6, X(FLT, { y: 0.79, expr: 'stern', keys: [K('takes', { pose: 'chinR', hold: { R: 'mic' } })] })),
  ], { sfx: [FX('takes', 'whoosh')] });
  sh('It stopped being fake for me too', 'ballroom_stage', [MCU('val_dress', 0.5, { say: true, pose: 'chinR', hold: { R: 'mic' }, expr: 'smile', emote: 'tear' })], { music: 'warm' });
  sh('A long time ago', 'ballroom_stage', [CU('val_dress', 0.5, { say: true, pose: 'chinR', hold: { R: 'mic' }, expr: 'smile' })]);
  sh('every head turns toward her father', 'ballroom_wide', [...party(17, { n: 18, turnTo: 0.05, expr: 'surprised' })], { sfx: [AT(0, 'gasp')] });
  sh('Victor Cross stands up slowly', 'ballroom_side', [FL('dad', 0.6, { expr: 'stern', move: { d: 1.6, dy: -0.02 } })], { music: 'tense', cam: [1.0, 1.08] });
  sh('He looks at Damien', 'ballroom_side', [MCU('dad', 0.5, { look: [-0.8, 0], expr: 'stern', keys: [K('then at you', { look: [0.8, 0] })] })]);
  sh('The engagement is canceled', 'ballroom_side', [CU('dad', 0.5, { say: true, expr: 'stern' })], { flash: true, camKeys: [{ cue: 'canceled', z: 1.1 }], ui: [LB('canceled', 'ENGAGEMENT CANCELED', 0.5, 0.12, { bg: '#d8232a' })], sfx: [FX('canceled', 'sting')] });
  sh('Damien opens his mouth', 'ballroom_stage', [MCU('damien', 0.5, { expr: 'shock', mouth: 'gasp' })]);
  sh('Victor raises one finger', 'ballroom_wide', [
    KN('dad', 0.26, X(FR, { pose: 'pointUpR', expr: 'stern' })),
    FL('damien', 0.62, { expr: 'scared', emote: 'sweat', keys: [K('leave', { flip: true })], move: { cue: 'leave', d: 1.3, dx: 0.55, walk: true } }),
    FL('oldman', 0.78, { expr: 'scared', keys: [K('leave', { flip: true })], move: { cue: 'leave', d: 1.3, dx: 0.45, walk: true } }),
  ], { sfx: [FX('leave', 'whoosh')] });
  sh('Then Victor walks over to you', 'ballroom_side', [FL('cody_jeans', 0.3, X(HL, { expr: 'scared' })), FL('dad', 0.86, X(FLT, { walk: true, move: { d: 2.0, to: [0.6] }, expr: 'stern' }))], { sfx: [AT(0.1, 'steps')] });
  sh("You're pretty sure this is how you die", 'ballroom_side', [MCU('cody_jeans', 0.45, X(HL, { expr: 'scared', emote: 'gloom' }))], { vig: 0.9, ui: [LB('die', 'R.I.P. CODY', 0.5, 0.12, { bg: '#333' })] });
  sh('You walked into my house', 'ballroom_side', [MCU('dad', 0.55, X(FLT, { say: true, expr: 'stern', pose: 'pointL' }))]);
  sh("It's my nice hoodie sir", 'ballroom_side', [MCU('cody_jeans', 0.45, X(HL, { say: true, expr: 'awkward' }))]);
  sh('The corner of his mouth twitches', 'ballroom_side', [CU('dad', 0.5, { expr: 'sly' })], { cam: [1.0, 1.1] });
  sh('So', 'ballroom_side', [MCU('dad', 0.5, { say: true, expr: 'smile' })], { music: 'triumph', ui: [LB('like him', '"I LIKE HIM."', 0.5, 0.12, { bg: '#2ecc71' })], sfx: [FX('like him', 'cheer')] });
  // --- The kiss ---
  sh('Valentina throws her arms around', 'ballroom_stage', [KN('cody_jeans', 0.44, X(HL, { expr: 'shock' })), KN('val_dress', 0.56, X(FLT, { pose: 'hug', expr: 'eyesclosed', tilt: -0.16, emote: 'hearts' }))], { flash: true, tint: 'rgba(255,150,190,0.28)', sfx: [FX('kisses', 'kiss')] });
  sh('Not a movie kiss', 'ballroom_stage', [MCU('cody_jeans', 0.37, X(HL, { turn: 0.3, expr: 'eyesclosed', emote: 'hearts', tilt: 0.14 })), MCU('val_dress', 0.63, X(FLT, { expr: 'eyesclosed', tilt: -0.16 }))], { tint: 'rgba(255,150,190,0.25)', bloomA: 0.4 });
  sh('Quick warm a little shaky', 'ballroom_stage', [MCU('cody_jeans', 0.37, X(HL, { turn: 0.3, expr: 'eyesclosed', emote: 'sparkle', tilt: 0.14 })), MCU('val_dress', 0.63, X(FLT, { expr: 'eyesclosed', tilt: -0.16, emote: 'hearts' }))], { tint: 'rgba(255,150,190,0.25)', bloomA: 0.4, cam: [1.0, 1.08] });
  sh('Somewhere inside your head', 'ballroom_wide', [CU('cody_jeans', 0.5, { expr: 'dreamy', emote: ['hearts', 'sparkle'] })], { confetti: 1, sfx: [FX('marching band', 'band')] });
  sh('She pulls back smiling', 'ballroom_stage', [MCU('val_dress', 0.55, X(FLT, { expr: 'happy' }))]);
  sh("You're an idiot", 'ballroom_stage', [MCU('val_dress', 0.55, X(FLT, { say: true, expr: 'happy' }))]);
  sh("Yeah but I'm your idiot", 'ballroom_stage', [MCU('cody_jeans', 0.45, X(HL, { say: true, expr: 'happy' }))]);
  sh('That was so cheesy', 'ballroom_stage', [MCU('val_dress', 0.55, X(FLT, { say: true, expr: 'laugh' }))]);
  sh('You smiled though', 'ballroom_stage', [MCU('cody_jeans', 0.45, X(HL, { say: true, expr: 'squint' }))]);
  sh('Then she grabs your red hoodie', 'ballroom_stage', [KN('cody_tee_jeans', 0.4, X(HL, { expr: 'shock' })), KN('val_dress', 0.6, X(FLT, { pose: 'cheer', hold: { R: 'hoodie' }, expr: 'happy' }))], { whip: true, sfx: [AT(0, 'whoosh')] });
  sh('Hey what', 'ballroom_stage', [MCU('cody_tee_jeans', 0.45, X(HL, { say: true, expr: 'shock', emote: 'question' }))]);
  sh("It's mine now", 'ballroom_stage', [MCU('val_dress', 0.55, X(FLT, { say: true, expr: 'smug', pose: 'hold', hold: { both: 'hoodie' } }))], { ui: [LB('Basic science', 'BASIC SCIENCE', 0.5, 0.12, { bg: '#2f7d86' })] });
  // --- Jaden texts ---
  sh('Your phone buzzes', 'ballroom_side', [MCU('cody_tee_jeans', 0.5, X(PHONE, { expr: 'surprised' }))], { sfx: [AT(0, 'buzz')] });
  const texts2 = [
    { cue: 'bro are you alive', text: 'bro are you alive??' },
    { cue: 'Blink twice', text: "blink twice if you're being held hostage" },
    { cue: "I'm alive", text: "I'm alive", me: true },
    { cue: 'I think I just joined', text: 'I think I just joined the family', me: true },
  ];
  sh('Jaden bro are you alive', 'ballroom_side', [], { blur: 2, ui: [{ type: 'phone', title: 'Jaden', msgs: texts2.slice(0, 2) }], sfx: [FX('bro are you', 'ding'), FX('Blink twice', 'ding')] });
  sh('You type back', 'ballroom_side', [MCU('cody_tee_jeans', 0.5, { pose: 'textBoth', hold: { both: 'phone' }, expr: 'happy', look: [0, 0.6] })], { sfx: [AT(0.2, 'type')] });
  sh('I think I just joined', 'ballroom_side', [], { blur: 2, ui: [{ type: 'phone', title: 'Jaden', msgs: [...texts2.slice(0, 3).map((m) => ({ at: -30, text: m.text, me: m.me })), texts2[3]] }], sfx: [AT(0.1, 'swoosh')] });
  sh('Three dots', 'ballroom_side', [], { blur: 2, ui: [{ type: 'phone', title: 'Jaden', msgs: texts2.map((m) => ({ at: -30, text: m.text, me: m.me })), typing: true }] });
  sh('Then does this mean I get free olive oil', 'jaden_wide', [KN('jaden', 0.5, { pose: 'textBoth', hold: { both: 'phone' }, expr: 'happy', emote: 'sparkle' })], { ui: [LB('olive oil', 'FREE OLIVE OIL?', 0.5, 0.12, { bg: '#6b8e23' })], sfx: [FX('olive oil', 'ding')] });
  // --- Outro ---
  sh("Somehow the kid who couldn't", 'ballroom_wide', [...party(18, { n: 16, expr: 'happy', emotes: ['hearts', 'sparkle'], pose: 'cheer' }), KN('cody_tee_jeans', 0.44, { expr: 'happy', z: 5000 }), KN('val_dress', 0.56, X(FLT, { expr: 'happy', hold: { R: 'hoodie' }, pose: 'cheer', z: 5000 }))], { music: 'triumph', confetti: 0.7, sfx: [AT(0, 'cheer')] });
  sh('and won', 'ballroom_stage', [MCU('cody_tee_jeans', 0.42, { expr: 'happy', emote: 'sparkle' }), MCU('val_dress', 0.58, X(FLT, { expr: 'happy', hold: { R: 'hoodie' }, pose: 'fist' }))], { confetti: 0.6 });
  sh('Although considering she now owns', 'bedroom_day_wide', [FL('val_hoodie', 0.5, { pose: 'hips', expr: 'smug', emote: 'sparkle' })], { props: [{ type: 'hoodie', p: [0.24, 0.9, 1.3] }, { type: 'hoodie', p: [0.24, 0.84, 1.3] }, { type: 'hoodie', p: [0.24, 0.78, 1.3] }], ui: [LB('real boss', 'THE REAL BOSS', 0.5, 0.12, { bg: '#cf1f27' })] });
  sh('And if you wanna see', 'foyer_entry', [KN('dad', 0.2, X(FR, { expr: 'smile' })), KN('val', 0.4, { expr: 'happy', pose: 'waveR' }), KN('cody', 0.6, { expr: 'happy', pose: 'waveR' }), KN('tiny', 0.82, X(FLT, { expr: 'happy', pose: 'carry', hold: { both: 'knots' } }))], { cam: [1.0, 1.06] });
  sh('make sure you hit subscribe', 'foyer_entry', [KN('dad', 0.2, X(FR, { expr: 'smile' })), KN('val', 0.4, { expr: 'happy', pose: 'pointR' }), KN('cody', 0.6, { expr: 'happy', pose: 'cheer' }), KN('tiny', 0.82, X(FLT, { expr: 'happy', pose: 'carry', hold: { both: 'knots' } }))], { ui: [{ type: 'subscribe', cue: 'subscribe' }], sfx: [FX('subscribe', 'click')] });
  sh('the Cross family is only getting', 'dining_wide', [], { fadeOut: 2.5, cam: [1.0, 1.1], ui: [{ type: 'title', at: 0.3, text: 'TO BE CONTINUED...', size: 90 }] });

  MP.STORY = S;
})();
