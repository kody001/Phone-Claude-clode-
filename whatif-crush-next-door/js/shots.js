/* Shot list for "What If Your Crush Moved In Next Door and Her Window Faced Yours?"
   Every shot starts on a cue phrase from the narration (see script.txt). */
function buildShots() {
  'use strict';
  const shots = [], sfx = [];
  let last = 0;
  const DURATION = 1077.2;
  const CAMP = {
    push: [[1.0, .5, .5], [1.07, .5, .5]], pushIn: [[1.0, .5, .46], [1.16, .5, .44]], pull: [[1.12, .5, .5], [1.0, .5, .5]],
    panR: [[1.12, .45, .5], [1.12, .55, .5]], panL: [[1.12, .55, .5], [1.12, .45, .5]], still: [[1.03, .5, .5], [1.06, .5, .5]],
    zoom: [[1.0, .5, .5], [1.28, .5, .42]], slow: [[1.0, .5, .5], [1.04, .5, .5]], up: [[1.1, .5, .56], [1.1, .5, .44]], down: [[1.1, .5, .44], [1.1, .5, .56]],
  };
  const BGZOOM = { porch_night: [1.22, .5, .58], porch_day: [1.12, .5, .56], pw_close_night: [1.35, .5, .6], gym_wide: [1.7, .53, .62], bus_stop_day: [1.6, .5, .565], from_window_day: [1.6, .48, .5] };
  const abs = (v, t0) => typeof v === 'number' ? t0 + v : (v && v.abs != null) ? v.abs : E.cue(v, t0);
  function shot(cue, o) {
    const t0 = typeof cue === 'number' ? cue : E.cue(cue, last);
    if (t0 < last - 1e-6) throw new Error('shot out of order: ' + cue);
    last = t0;
    const s = Object.assign({ t0, cam: 'push' }, o);
    if (typeof s.cam === 'string') s.cam = CAMP[s.cam];
    const mapActors = list => (list || []).map(a => Object.assign({}, a, a.k ? { k: a.k.map(([kt, p]) => [abs(kt, t0), p]) } : {}));
    s.actors = mapActors(s.actors);
    if (s.split) {
      s.split = s.split.map(sub => {
        const q = Object.assign({ cam: 'still' }, sub);
        if (typeof q.cam === 'string') q.cam = CAMP[q.cam];
        q.actors = mapActors(q.actors);
        return q;
      });
      s.bg = s.split[0].bg;
    }
    // wide porch / driveway set-ups: frame the people instead of the whole house
    const BZ = BGZOOM[s.bg];
    if (BZ && !s.blur && !s.split && s.cam === CAMP[o.cam || 'push']) s.cam = s.cam.map(([z, cx, cy]) => [z * BZ[0], BZ[1] + (cx - 0.5), BZ[2] + (cy - 0.5)]);
    for (const u of s.ui || []) {
      if (u.at != null) u.t0 = abs(u.at, t0);
      if (u.until != null) u.t1 = abs(u.until, t0);
      if (u.msgs) u.msgs = u.msgs.map(m => [abs(m[0], t0), ...m.slice(1)]);
    }
    for (const p of [...(s.props || []), ...(s.under || [])]) { if (p.at != null) p.t0 = abs(p.at, t0); if (p.until != null) p.t1 = abs(p.until, t0); }
    for (const [name, when, vol] of s.sfx || []) sfx.push([name, abs(when, t0), vol == null ? 1 : vol]);
    shots.push(s);
    return s;
  }
  // ---- actor helpers ----
  const A = (id, o) => Object.assign({ id }, o);
  const CU = (id, x, o = {}, s = 3.0, hy = 500) => A(id, Object.assign({ scr: [x, hy + 398 * s, s] }, o));
  const ECU = (id, x, o = {}) => CU(id, x, o, 4.4, 540);
  const MCU = (id, x, o = {}) => CU(id, x, o, 2.1, 450);
  const MS = (id, x, o = {}) => CU(id, x, o, 1.45, 400);
  const SIGN = (text, kind = 'whiteboard', w = 176, h = 112, extra = {}) => ({ sign: Object.assign({ kind, text, w, h }, extra), armL: 'sign', armR: 'sign' });
  const LW = o => A('lily', Object.assign({ w: [4.42, 5.1, 3.15], outfit: 'pj' }, o));        // Lily at her window
  const CW = o => A('cody', Object.assign({ w: [-2.52, 5.1, 3.15] }, o));                       // Cody at his window (seen from outside)
  const PW = o => A('dad', Object.assign({ w: [4.55, 5.1, -0.08], outfit: 'robe' }, o));       // Mr. Parker at the lower window
  const DADW = o => A('dad', Object.assign({ w: [4.55, 5.1, 2.95], outfit: 'robe' }, o));     // Mr. Parker in Lily's window
  const N = { particles: { color: '255,255,255', alpha: 0.7, bokeh: '255,220,170' } };      // night particle preset
  const BLUR = 7;
  // students at the other cafeteria tables
  const CAFBG = [A('x13', { w: [-4.6, 8.2, 0.06], legs: 'sit', expr: 'happy', talk: true, talkGain: 0.4 }), A('x14', { w: [-2.3, 8.2, 0.06], legs: 'sit', expr: 'smile' }),
    A('x15', { w: [-5.4, 7.05, 0.06], legs: 'sit', back: true })];
  const CAFWIDE = [A('x13', { w: [2.6, 7.05, 0.06], legs: 'sit', back: true }), A('x14', { w: [4.3, 7.05, 0.06], legs: 'sit', back: true }),
    A('x16', { w: [3.0, 10.65, 0.06], legs: 'sit', back: true }), A('x17', { w: [-2.6, 10.65, 0.06], legs: 'sit', back: true }),
    A('x18', { w: [0.3, 12.5, 0], flip: -1, k: [[0, { w: [0.3, 6.5, 0], walk: true, dur: 6 }]] })];
  const PWGLOW = { type: 'glow', x: 0, y: 0, rect: [716, 420, 488, 424] };   // lit room behind Mr. Parker's downstairs window

  // ================= COLD OPEN: Saturday morning =================
  shot(0, { bg: 'cb_wide_day', cam: [[1.0, .5, .5], [1.1, .52, .5]], speaker: null,
    actors: [A('cody', { w: [-3.75, 4.75, 3.0], outfit: 'boxers', expr: 'happy', armR: 'mic', propR: 'brush', armL: 'cheer', dance: 1, marks: ['music'] })],
    ui: [{ type: 'clock', text: 'SATURDAY 9:02 AM', until: 'And then you notice' }], sfx: [['whoosh', 0.0, 0.5]] });
  shot('Your parents are at', { bg: 'front_day', cam: 'slow', props: [], actors: [] });
  shot('The house is completely', { bg: 'cb_door_day', cam: 'panL', actors: [] });
  shot('And you\'re standing in', { bg: 'cb_window_day', blur: BLUR, cam: 'still',
    actors: [CU('cody', 960, { outfit: 'boxers', expr: 'grin', yaw: 0.1 }, 2.6)] });
  shot('wearing your favorite red', { bg: 'cb_window_day', blur: BLUR, cam: [[1.0, .5, .5], [1.12, .5, .62]],
    actors: [CU('cody', 960, { outfit: 'boxers', expr: 'smile' }, 1.25, 380)] });
  shot('a pair of boxers', { bg: 'cb_wide_day', blur: 4, cam: [[1.0, .5, .5], [1.05, .5, .5]],
    actors: [CU('cody', 960, { outfit: 'boxers', expr: 'grin', marks: ['sparkle'] }, 2.2, -120)] });
  shot('and absolutely nothing else', { bg: 'cb_wide_day', cam: 'pull',
    actors: [A('cody', { w: [-3.75, 4.75, 3.0], outfit: 'boxers', expr: 'smirk', armL: 'hip', armR: 'hip' })] });
  shot('The music is blasting', { bg: 'cb_wide_day', cam: [[1.05, .5, .5], [1.12, .48, .5]], shake: [0, 2.2, 6],
    actors: [A('cody', { w: [-3.75, 4.75, 3.0], outfit: 'boxers', expr: 'laugh', armR: 'mic', propR: 'brush', armL: 'upBoth', dance: 1.3, marks: ['music'] })], sfx: [['whoosh', 0, 0.4]] });
  shot('You\'re singing into a', { bg: 'cb_window_day', blur: BLUR, cam: 'pushIn',
    actors: [CU('cody', 980, { outfit: 'boxers', expr: 'laugh', armR: 'mic', propR: 'brush', armL: 'cheer', dance: 0.6, marks: ['music'] }, 2.4)] });
  shot('You hit the high note', { bg: 'cb_window_day', blur: BLUR, cam: 'zoom', shake: [0.2, 1.4, 10],
    actors: [ECU('cody', 960, { outfit: 'boxers', expr: 'shocked', face: { eyes: 'squeeze' }, armR: 'mic', propR: 'brush', tilt: -0.15, marks: ['music', 'pop'] })], sfx: [['sparkle', 0.1, 0.5]] });
  shot('You spin', { bg: 'cb_wide_day', cam: 'still',
    actors: [A('cody', { w: [-3.75, 4.75, 3.0], outfit: 'boxers', expr: 'happy', armR: 'mic', propR: 'brush', armL: 'up', k: [[0.12, { back: true }], [0.28, { flip: -1, back: false }], [0.45, { flip: 1 }]] })], sfx: [['whoosh', 0, 0.6]] });
  shot('You point at a crowd', { bg: 'cb_wide_day', cam: [[1.05, .5, .5], [1.15, .55, .48]],
    actors: [A('cody', { w: [-3.75, 4.75, 3.0], outfit: 'boxers', expr: 'grin', armR: 'point', armL: 'mic', propL: 'brush', legs: 'apart', marks: ['pop'] })] });
  shot('thousands that only exists', { bg: 'gym_wide', cam: [[1.55, .55, .62], [1.75, .55, .6]], tint: 'rgba(255,200,120,0.25)',
    actors: [A('x1', { w: [-2, 8, 0], expr: 'happy', armL: 'cheer', armR: 'cheer', hop: 1 }), A('x2', { w: [0.5, 9, 0], expr: 'laugh', armL: 'upBoth', armR: 'upBoth', hop: 1 }), A('x3', { w: [3, 8.5, 0], expr: 'happy', armR: 'cheer', hop: 1 }),
      A('x4', { w: [-4, 11, 0], expr: 'happy', armL: 'cheer', armR: 'cheer', hop: 1 }), A('x5', { w: [2, 12, 0], expr: 'laugh', armL: 'upBoth', armR: 'upBoth', hop: 1 }), A('x6', { w: [5, 10, 0], expr: 'happy', armR: 'cheer', hop: 1 })],
    ui: [{ type: 'label', text: '(IN YOUR HEAD)', at: 'in your head', y: 150 }], sfx: [['cheer', 0, 0.35]] });

  // ================= The window =================
  shot('And then you notice', { bg: 'cb_window_day', cam: [[1.0, .5, .5], [1.18, .52, .45]],
    actors: [A('cody', { w: [-3.0, 4.75, 3.0], outfit: 'boxers', back: true, armR: 'mic', propR: 'brush' })], sfx: [['whoosh', 0, 0.4]] });
  shot('The house next door has', { bg: 'yard_day', cam: 'slow', actors: [] });
  shot('The window across from', { bg: 'lw_med_day', cam: 'pushIn', dim: 0.25, actors: [] });
  shot('Curtains closed', { bg: 'lw_close_day', cam: 'still', dim: 0.35, actors: [], props: [{ type: 'curtainGap', x: 0, y: 0, gx: 960, gw: 0 }] });
  shot('But right now', { bg: 'lw_close_day', cam: [[1.0, .5, .5], [1.08, .5, .5]], actors: [], sfx: [['swish', 0.2, 0.5]] });
  shot('And standing on the', { bg: 'lw_close_day', cam: [[1.0, .5, .5], [1.1, .5, .48]],
    actors: [LW({ outfit: null, expr: 'neutral', box: { w: 130, h: 90 }, armL: 'hold', armR: 'hold', yaw: -0.2 })] });
  shot('is Lily Parker', { bg: 'lw_close_day', cam: [[1.1, .5, .48], [1.45, .5, .42]], flash: 0.15,
    actors: [LW({ outfit: null, expr: 'smile', box: { w: 130, h: 90 }, armL: 'hold', armR: 'hold', marks: ['sparkle'] })], sfx: [['sparkle', 0, 0.6]] });
  shot('Not just any girl', { bg: 'cb_window_day', blur: BLUR, cam: 'pushIn',
    actors: [ECU('cody', 960, { outfit: 'boxers', expr: 'shocked', armR: 'mic', propR: 'brush', marks: ['excl'] })], sfx: [['pop', 0, 0.6]] });
  shot('The girl you\'ve had', { bg: 'sh_hall', blur: 5, cam: 'slow', tint: 'rgba(255,190,230,0.35)',
    actors: [CU('lily', 960, { expr: 'softSmile', yaw: 0.2, marks: ['heart'] }, 2.4)], ui: [{ type: 'label', text: '8TH GRADE', y: 130 }] });
  shot('The girl you\'ve spoken', { bg: 'sh_lockers', cam: 'still', tint: 'rgba(200,200,255,0.25)',
    actors: [A('lily', { w: [1.25, 5.4, 0], expr: 'neutral' }), A('cody', { w: [0.2, 4.8, 0], expr: 'nervous', yaw: 0.4 })], ui: [{ type: 'label', text: 'CONVERSATIONS: 4', y: 130 }] });
  shot('one of those times', { bg: 'sh_lockers', cam: [[1.0, .5, .5], [1.1, .6, .5]], shake: [0.9, 1.5, 14],
    actors: [A('lily', { w: [1.25, 5.4, 0], expr: 'neutral', k: [['after you hit', { expr: 'shocked', lean: 0.25, marks: ['stars'] }]] }),
      A('cody', { w: [0.3, 4.8, 0], expr: 'nervous', armR: 'reach', k: [['after you hit', { expr: 'panic', sweat: 1 }]] })], sfx: [['bonk', 'after you hit', 0.7]] });

  shot('She\'s staring at you', { bg: 'lw_close_day', cam: 'pushIn',
    actors: [LW({ outfit: null, expr: 'surprised', face: { mouth: 'small' }, box: { w: 130, h: 90 }, armL: 'hold', armR: 'hold' })] });
  shot('You\'re staring at her', { bg: 'cb_window_day', blur: BLUR, cam: 'pushIn',
    actors: [CU('cody', 960, { outfit: 'boxers', expr: 'dead', armR: 'mic', propR: 'brush' }, 2.6)] });
  shot('The hairbrush is still', { bg: 'cb_window_day', blur: BLUR, cam: [[1.0, .5, .5], [1.35, .55, .5]],
    actors: [ECU('cody', 960, { outfit: 'boxers', expr: 'dead', armR: 'mic', propR: 'brush', sweat: 1 })], sfx: [['crickets', 0, 0.5]] });
  shot('Then she slowly puts', { bg: 'lw_close_day', cam: 'still',
    actors: [LW({ outfit: null, expr: 'think', box: { w: 130, h: 90 }, armL: 'hold', armR: 'hold', k: [['picks up a marker', { box: null, armR: 'write', propR: 'marker', armL: 'holdHigh', expr: 'smirk' }]] })] });
  shot('and writes something on', { bg: 'lw_close_day', cam: 'pushIn',
    actors: [LW({ outfit: null, expr: 'smirk', armR: 'write', propR: 'marker', armL: 'holdHigh', sign: { kind: 'cardboard', text: '', w: 170, h: 100 } })], sfx: [['marker', 0.2, 0.6]] });
  shot('She holds it up', { bg: 'lw_close_day', cam: [[1.05, .5, .48], [1.3, .5, .43]],
    actors: [LW({ outfit: null, expr: 'smirk', ...SIGN('NICE\nMOVES.', 'cardboard', 180, 110) })], sfx: [['pop', 0.1, 0.5]] });

  shot('You drop to the', { bg: 'cb_wide_day', cam: 'still', shake: [0.25, 0.7, 16],
    actors: [A('cody', { w: [-3.75, 4.75, 3.0], outfit: 'boxers', expr: 'dead', k: [[0.2, { lean: -1.45, w: [-3.4, 4.75, 3.0], dur: 0.25, marks: ['soul'] }]] })], sfx: [['thud', 0.3, 0.8]] });
  shot('Not on purpose', { bg: 'cb_floor_day', cam: 'slow',
    actors: [A('cody', { scr: [1290, 620, 1.55], outfit: 'boxers', expr: 'dead', lean: -1.5708, shadow: false, marks: ['soul'] })] });
  shot('You lie there on', { bg: 'cb_floor_day', cam: [[1.0, .5, .5], [1.2, .44, .5]],
    actors: [A('cody', { scr: [1290, 620, 1.55], outfit: 'boxers', expr: 'dead', lean: -1.5708, shadow: false })], ui: [{ type: 'clock', text: '11 MINUTES LATER', at: '11 minutes' }] });
  shot('wondering if a person', { bg: 'cb_door_day', cam: [[1.0, .5, .5], [1.22, .3, .52]], actors: [], ui: [{ type: 'label', text: 'CLOSET = NEW HOME?', at: 'inside their own', y: 140 }] });

  // ================= Mom =================
  shot('Then your mom walks', { bg: 'cb_door_day', cam: 'still', sfx: [['door', 0, 0.6]],
    actors: [A('mom', { w: [-5.15, 3.4, 3.0], expr: 'smile', armL: 'down', armR: 'down', propL: 'bag', propR: 'bag', k: [[0.6, { w: [-4.9, 3.9, 3.0], walk: true, dur: 1.2 }]] })] });
  shot('"Cody, why are you', { bg: 'cb_door_day', cam: 'pushIn', speaker: 'mom',
    actors: [A('mom', { w: [-4.9, 3.9, 3.0], expr: 'surprised', propL: 'bag', propR: 'bag', yaw: 0.3, look: [0.5, 0.8] })] });
  shot('"The floor is comfortable."', { bg: 'cb_floor_day', cam: 'still', speaker: 'cody',
    actors: [A('cody', { scr: [1290, 620, 1.55], outfit: 'boxers', expr: 'bored', lean: -1.5708, shadow: false })] });
  shot('She glances out the', { bg: 'cb_window_day', cam: 'slow',
    actors: [A('mom', { w: [-3.0, 4.6, 3.0], back: true, propL: 'bag', propR: 'bag' })] });
  shot('"Oh good, the Parkers', { bg: 'cb_door_day', blur: BLUR, cam: 'still', speaker: 'mom',
    actors: [MCU('mom', 960, { expr: 'happy', propR: 'bag', propL: 'bag' })] });
  shot('"You told her what?"', { bg: 'cb_wide_day', blur: BLUR, cam: 'zoom', speaker: 'cody', shake: [0.1, 0.6, 12],
    actors: [CU('cody', 960, { outfit: 'boxers', expr: 'shocked', marks: ['excl'], armL: 'headTop' }, 2.7)], sfx: [['whoosh', 0, 0.5]] });
  shot('"And sweetie, put some', { bg: 'cb_door_day', cam: 'pushIn', speaker: 'mom',
    actors: [A('mom', { w: [-4.9, 3.6, 3.0], expr: 'tease', propL: 'bag', armR: 'pointUp' })] });
  shot('pants on', { bg: 'cb_wide_day', blur: BLUR, cam: 'still',
    actors: [CU('cody', 960, { outfit: 'boxers', expr: 'embarrassed', blush: 1, armL: 'front', armR: 'front' }, 1.7, 420)] });

  // ================= Driveway =================
  shot('10 minutes later', { bg: 'drive_day', cam: 'pull', ui: [{ type: 'label', text: '10 MINUTES LATER', y: 130 }],
    actors: [A('cody', { w: [3.6, -5.0, 0], expr: 'nervous', k: [[0.1, { w: [2.6, -5.6, 0], walk: true, dur: 1.8 }]] })], sfx: [['whoosh', 0, 0.5]] });
  shot('wearing pants', { bg: 'drive_day', cam: 'still', actors: [A('cody', { w: [2.6, -5.6, 0], expr: 'awkward', marks: ['sparkle'] })] });
  shot('Still wearing the hoodie', { bg: 'drive_day', blur: BLUR, cam: [[1.0, .5, .5], [1.1, .52, .6]],
    actors: [CU('cody', 960, { expr: 'smirk' }, 1.9, 420)] });
  shot('was never the problem', { bg: 'drive_day', blur: BLUR, cam: 'still', actors: [CU('cody', 960, { expr: 'smile', armR: 'hip' }, 2.0, 450)] });
  shot('Lily walks out of', { bg: 'porch_day', cam: 'still', sfx: [['door', 0, 0.5]],
    actors: [A('lily', { w: [8.5, -0.4, 0.45], expr: 'neutral', propR: 'lamp', armR: 'hold', k: [[0.3, { w: [8.4, -1.7, 0.45], walk: true, dur: 1.6 }]] }),
      A('cody', { w: [7.4, -3.6, 0.0], back: true })] });
  shot('She sees you and', { bg: 'porch_day', blur: BLUR, cam: 'pushIn', actors: [MCU('lily', 960, { expr: 'surprised', propR: 'lamp', armR: 'hold', k: [['and smiles', { expr: 'smile' }]] })] });
  shot('The kind of smile', { bg: 'porch_day', blur: BLUR, cam: 'zoom', actors: [ECU('lily', 960, { expr: 'smirk', marks: ['sparkle'] })] });
  shot('"Hey, neighbor."', { bg: 'porch_day', cam: 'still', speaker: 'lily',
    actors: [A('lily', { w: [8.3, -1.9, 0.45], expr: 'tease', propR: 'lamp', armR: 'hold', armL: 'waveSmall' }), A('cody', { w: [7.3, -3.3, 0.0], expr: 'awkward', yaw: 0.3 })] });
  shot('"Hey." "So,', { bg: 'drive_day', blur: BLUR, cam: 'still', speaker: 'cody', actors: [MCU('cody', 960, { expr: 'awkward', armL: 'headBack', sweat: 1 })] });
  shot('"So, do you perform', { bg: 'porch_day', blur: BLUR, cam: 'pushIn', speaker: 'lily', actors: [MCU('lily', 960, { expr: 'tease', propR: 'lamp', armR: 'hold', tilt: 0.08 })] });
  shot('You clear your throat', { bg: 'drive_day', blur: BLUR, cam: 'still', actors: [MCU('cody', 960, { expr: 'nervous', armR: 'mic', face: { eyes: 'closed' } })], sfx: [['cough', 0.1, 0.6]] });
  shot('"That was cardio', { bg: 'drive_day', blur: BLUR, cam: 'pushIn', speaker: 'cody',
    actors: [MCU('cody', 960, { expr: 'determined', armR: 'fist', k: [['with a hairbrush', { armR: 'mic', armL: 'fist' }], ['for grip strength', { expr: 'smirk', armL: 'fist', armR: 'fist' }]] })] });
  shot('She bites her lip', { bg: 'porch_day', blur: BLUR, cam: 'still', actors: [CU('lily', 960, { expr: 'pout', face: { eyes: 'squeeze', mouth: 'wavy' }, blush: 0.6, propR: 'lamp', armR: 'hold' }, 2.4)] });
  shot('She fails completely', { bg: 'porch_day', cam: 'still', shake: [0.1, 1.2, 4],
    actors: [A('lily', { w: [8.3, -1.9, 0.45], expr: 'laugh', lean: 0.12, propR: 'lamp', armR: 'hold', armL: 'front' }), A('cody', { w: [7.3, -3.3, 0.0], expr: 'dead', yaw: 0.3 })], sfx: [['laugh_girl', 0, 0.5]] });

  // ================= Mr. Parker =================
  shot('Then her dad walks', { bg: 'porch_day', cam: [[1.0, .5, .5], [1.15, .5, .4]], sfx: [['door', 0, 0.5], ['boom', 0.6, 0.5]],
    actors: [A('dad', { w: [8.55, -0.4, 0.45], expr: 'stern' })] });
  shot('Six foot four', { bg: 'porch_day', blur: 3, cam: 'up', dim: 0.15, actors: [CU('dad', 960, { expr: 'stern' }, 1.5, 300)], ui: [{ type: 'label', text: "6'4\"", y: 130 }] });
  shot('Arms like tree trunks', { bg: 'porch_day', blur: BLUR, cam: 'pushIn', actors: [MCU('dad', 960, { expr: 'stern', armL: 'upBoth', armR: 'upBoth' })] });
  shot('The kind of man', { bg: 'porch_day', cam: 'pushIn', actors: [A('dad', { w: [8.5, -1.5, 0.45], expr: 'stern', armL: 'upBoth', armR: 'upBoth', marks: ['vein'] })] });
  shot('which makes you wonder', { bg: 'drive_day', blur: BLUR, cam: 'still', actors: [MCU('cody', 960, { expr: 'think', armR: 'chin', marks: ['question'] })] });
  shot('He looks at you', { bg: 'porch_day', blur: BLUR, cam: 'pushIn', actors: [CU('dad', 960, { expr: 'stern', look: [0, 1], k: [['then at the hoodie', { look: [0.3, 1], face: { eyes: 'half' } }]] }, 2.2)] });
  shot('"You the kid next', { bg: 'porch_day', blur: BLUR, cam: 'still', speaker: 'dad', actors: [CU('dad', 960, { expr: 'stern' }, 2.2)] });
  shot('"Yes, sir."', { bg: 'drive_day', blur: BLUR, cam: 'still', speaker: 'cody', actors: [MCU('cody', 960, { expr: 'nervous', sweat: 1, armL: 'front', armR: 'front' })] });
  shot('"Hmm."', { bg: 'porch_day', blur: BLUR, cam: 'zoom', speaker: 'dad', actors: [ECU('dad', 960, { expr: 'glare' })], sfx: [['boom', 0, 0.4]] });
  shot('That\'s it', { bg: 'drive_day', blur: BLUR, cam: 'still', actors: [MCU('cody', 960, { expr: 'dead', marks: ['gloom'] })] });
  shot('And somehow, it feels', { bg: 'porch_day', cam: 'zoom', dim: 0.35, tint: 'rgba(120,0,0,0.35)', shake: [0.5, 1.8, 6],
    actors: [A('dad', { w: [8.5, -1.5, 0.45], expr: 'glare', armL: 'cross', armR: 'cross' }), A('cody', { w: [7.3, -3.6, 0.0], expr: 'panic', sweat: 1 })], sfx: [['boom', 0.2, 0.6]] });

  shot('You carry boxes for', { bg: 'drive_day', cam: 'panR', ui: [{ type: 'clock', text: '2 HOURS LATER', at: 'two hours' }],
    actors: [A('cody', { w: [1.4, -5.2, 0], expr: 'nervous', box: { w: 120, h: 86 }, armL: 'hold', armR: 'hold', k: [[0.1, { w: [3.6, -3.8, 0], walk: true, dur: 2.6 }]] })] });
  shot('You drop exactly one', { bg: 'drive_day', cam: 'still', shake: [0.5, 1.0, 14], sfx: [['crash', 0.5, 0.7]],
    actors: [A('cody', { w: [2.6, -5.2, 0], expr: 'nervous', box: { w: 120, h: 86 }, armL: 'hold', armR: 'hold', k: [[0.45, { box: null, armL: 'headTop', armR: 'headBack', expr: 'panic', sweat: 1 }]] })],
    props: [{ type: 'box', x: 1010, y: 820, s: 1.0, label: 'FRAGILE', at: 0.5 }] });
  shot('It says "FRAGILE"', { bg: 'drive_day', blur: 9, cam: [[1.0, .5, .5], [1.2, .5, .55]], actors: [],
    props: [{ type: 'box', x: 960, y: 760, s: 3.2, label: 'FRAGILE', rot: -0.05 }] });
  shot('Mr. Parker looks at the', { bg: 'porch_day', blur: BLUR, cam: 'still', speaker: 'dad', actors: [CU('dad', 960, { expr: 'stern', look: [0, 1], k: [['then at you', { look: [0, 0], expr: 'glare' }]] }, 2.2)] });
  shot('You\'re starting to learn', { bg: 'drive_day', blur: BLUR, cam: 'still', actors: [MCU('cody', 960, { expr: 'think', armR: 'chin' })] });
  shot('means "you are confirmed', { bg: 'porch_day', blur: BLUR, cam: 'zoom', dim: 0.2,
    actors: [CU('dad', 960, { expr: 'glare', armR: 'pointFwd', k: [['watching you', { armL: 'pointFwd' }]] }, 2.2)], ui: [{ type: 'label', text: 'TRANSLATION', y: 120, color: '#9fe0ff' }] });

  shot('When you finally head', { bg: 'porch_day', cam: 'pull',
    actors: [A('lily', { w: [8.3, -1.8, 0.45], expr: 'smile', armL: 'waveSmall' }), A('cody', { w: [6.8, -4.2, 0.0], back: true, k: [[0.1, { w: [5.6, -5.6, 0], walk: true, dur: 2.2 }]] })] });
  shot('"Thanks for the help', { bg: 'porch_day', blur: BLUR, cam: 'pushIn', speaker: 'lily', actors: [MCU('lily', 960, { expr: 'smile', armL: 'wave' })] });
  shot('You turn around', { bg: 'drive_day', blur: BLUR, cam: 'still', speaker: 'cody', actors: [MCU('cody', 960, { back: true, k: [[0.3, { back: false, expr: 'surprised', marks: ['question'] }]] })], sfx: [['whoosh', 0.25, 0.4]] });
  shot('She points at your', { bg: 'porch_day', blur: BLUR, cam: 'still', speaker: 'lily', actors: [MCU('lily', 960, { expr: 'tease', armR: 'pointFwd' })] });
  shot('"You were wearing it', { bg: 'porch_day', blur: BLUR, cam: 'pushIn', speaker: 'lily', actors: [CU('lily', 960, { expr: 'tease', tilt: 0.06, armR: 'pointFwd' }, 2.4)] });
  shot('"I\'m guessing you\'ll be', { bg: 'drive_day', blur: BLUR, cam: 'still', speaker: 'lily', actors: [MCU('cody', 1300, { expr: 'awkward' }), MCU('lily', 620, { expr: 'smirk', armL: 'hip' })] });
  shot('She\'s not wrong', { bg: 'cb_door_day', blur: 6, cam: 'slow', actors: [], props: [{ type: 'hoodies', x: 960, y: 420, s: 1.5 }], sfx: [['pop', 0.3, 0.4], ['pop', 0.55, 0.4], ['pop', 0.8, 0.4], ['pop', 1.05, 0.4]] });
  shot('She smiles', { bg: 'porch_day', blur: BLUR, cam: 'pushIn', speaker: 'lily', actors: [CU('lily', 960, { expr: 'smile', armL: 'waveSmall' }, 2.4)] });
  shot('And just like that', { bg: 'drive_day', blur: BLUR, cam: 'zoom', actors: [CU('cody', 960, { expr: 'dreamy', blush: 0.8, marks: ['sparkle'] }, 2.5)], ui: [{ type: 'label', text: 'NEW NICKNAME: RED', at: 'nickname', y: 140, color: '#ff6b6b' }], sfx: [['sparkle', 'nickname', 0.6]] });

  // ================= Phone call with Marcus =================
  shot('That night, you call', { bg: 'cb_wide_night', cam: 'slow', fadeIn: 0.4, ...N,
    actors: [A('cody', { w: [-4.0, 5.2, 3.0], legs: 'sit', expr: 'smile', armL: 'ear', propL: 'phone' })], ui: [{ type: 'call', name: 'Marcus', color: '#1f9e8f', sub: 'calling...', at: 'Marcus' }], sfx: [['ring', 'Marcus', 0.4]] });
  shot('"Bro. Lily Parker', { bg: 'cb_wide_night', blur: BLUR, cam: 'pushIn', speaker: 'cody', ...N, actors: [MCU('cody', 960, { expr: 'nervous', armL: 'ear', propL: 'phone' })] });
  shot('Silence', { bg: 'mr_main', blur: 4, cam: 'still', actors: [MCU('marcus', 960, { expr: 'dead', armL: 'ear', propL: 'phone' })], sfx: [['crickets', 0, 0.5]] });
  shot('"Next door like down', { bg: 'mr_main', blur: 4, cam: 'pushIn', speaker: 'marcus', actors: [MCU('marcus', 960, { expr: 'surprised', armL: 'ear', propL: 'phone' })] });
  shot('"Next door like her', { bg: 'cb_wide_night', blur: BLUR, cam: 'still', speaker: 'cody', ...N, actors: [MCU('cody', 960, { expr: 'awkward', armL: 'ear', propL: 'phone', yaw: 0.4, look: [1, 0] })] });
  shot('Marcus screams so loud', { bg: 'mr_main', blur: 4, cam: 'zoom', shake: [0, 2.2, 22], actors: [CU('marcus', 960, { expr: 'shocked', armL: 'ear', propL: 'phone', armR: 'headTop', marks: ['shock', 'excl'] }, 2.4)], sfx: [['scream', 0, 0.45]] });
  shot('that his mom yells', { bg: 'mr_wide', cam: 'still', actors: [A('marcus', { w: [2.0, 2.4, 0], expr: 'nervous', armL: 'ear', propL: 'phone', sweat: 1, look: [0, 1] })], ui: [{ type: 'label', text: '"MARCUS!!"', y: 150, color: '#ff8a8a' }] });
  shot('"Bro. Bro!', { bg: 'mr_main', blur: 4, cam: 'pushIn', speaker: 'marcus', actors: [MCU('marcus', 960, { expr: 'laugh', armL: 'ear', propL: 'phone', armR: 'cheer', hop: 1 })] });
  shot('"That I have to', { bg: 'cb_wide_night', blur: BLUR, cam: 'still', speaker: 'cody', ...N, actors: [MCU('cody', 960, { expr: 'bored', armL: 'ear', propL: 'phone', marks: ['gloom'] })] });
  shot('"No! It means', { bg: 'mr_main', blur: 4, cam: 'pushIn', speaker: 'marcus', actors: [MCU('marcus', 960, { expr: 'happy', armL: 'ear', propL: 'phone', armR: 'pointUp', marks: ['sparkle'], k: [['Or a horror movie', { expr: 'panic', marks: ['gloom'] }], ['Honestly, it depends', { expr: 'smirk', armR: 'shrug', marks: [] }]] })] });
  shot('Then he gets serious', { bg: 'mr_main', blur: 4, cam: 'zoom', dim: 0.2, actors: [CU('marcus', 960, { expr: 'stern', armL: 'ear', propL: 'phone' }, 2.4)], sfx: [['boom', 0, 0.35]] });
  shot('"Okay. Rule number one', { bg: 'mr_main', blur: 4, cam: 'pushIn', speaker: 'marcus', actors: [MCU('marcus', 960, { expr: 'determined', armL: 'ear', propL: 'phone', armR: 'pointUp' })], ui: [{ type: 'label', text: 'RULE #1', y: 130 }] });
  shot('You look at your', { bg: 'cb_window_night', cam: 'pushIn', ...N, actors: [A('cody', { w: [-3.1, 4.6, 3.0], back: true, armL: 'ear', propL: 'phone' })] });
  shot('"Marcus, she watched me', { bg: 'cb_wide_night', blur: BLUR, cam: 'still', speaker: 'cody', ...N, actors: [MCU('cody', 960, { expr: 'dead', armL: 'ear', propL: 'phone' })] });
  shot('A long pause', { bg: 'mr_main', blur: 4, cam: 'still', actors: [MCU('marcus', 960, { expr: 'blank', armL: 'ear', propL: 'phone' })], sfx: [['crickets', 0, 0.5]] });
  shot('"Okay. Rule number one is', { bg: 'mr_main', blur: 4, cam: 'pushIn', speaker: 'marcus', actors: [MCU('marcus', 960, { expr: 'nervous', armL: 'ear', propL: 'phone', armR: 'headBack', sweat: 1 })] });

  // ================= Midnight whiteboard =================
  shot('Around midnight', { bg: 'cb_bed_night', cam: 'slow', fadeIn: 0.3, ...N,
    actors: [A('cody', { scr: [990, 1172, 1.5], shadow: false, expr: 'sleepy', tilt: 0.3, marks: ['zzz'] })], ui: [{ type: 'clock', text: '12:00 AM' }] });
  shot('when a light flicks', { bg: 'lw_med_night', cam: 'pushIn', ...N, actors: [], flash: 0.2, sfx: [['click', 0, 0.6]] });
  shot('Lily\'s standing at her', { bg: 'lw_close_night', cam: 'pushIn', ...N, actors: [LW({ expr: 'softSmile', ...SIGN('') })] });
  shot('"You awake?"', { bg: 'lw_close_night', cam: [[1.08, .5, .46], [1.25, .5, .44]], ...N, actors: [LW({ expr: 'smile', ...SIGN('YOU\nAWAKE?') })], sfx: [['pop', 0, 0.4]] });
  shot('You sit up so', { bg: 'cb_bed_night', cam: 'still', shake: [0.55, 1.3, 20], ...N, sfx: [['bonk', 0.6, 0.8]],
    actors: [A('cody', { scr: [990, 1172, 1.5], shadow: false, expr: 'sleepy', tilt: 0.3, k: [[0.45, { scr: [990, 1017, 1.5], tilt: 0, expr: 'shocked', dur: 0.12 }], [0.62, { expr: 'squint', marks: ['stars'], armL: 'headTop' }]] })] });
  shot('You grab a piece', { bg: 'cw_close_night', cam: 'still', ...N, actors: [CW({ expr: 'determined', armR: 'write', propR: 'marker', armL: 'holdHigh', sign: { kind: 'paper', text: '', w: 150, h: 104 } })], sfx: [['marker', 0.4, 0.6]] });
  shot('"NO."', { bg: 'cw_close_night', cam: 'pushIn', ...N, actors: [CW({ expr: 'grin', ...SIGN('NO', 'paper', 150, 104) })] });
  shot('laughs. You can', { bg: 'lw_close_night', cam: 'pushIn', ...N, actors: [LW({ expr: 'laugh', armL: 'front', armR: 'face', shiver: 1 })], sfx: [['giggle', 0, 0.45]] });
  shot('Then she writes: "New', { bg: 'lw_close_night', cam: [[1.08, .5, .46], [1.22, .5, .44]], ...N, actors: [LW({ expr: 'pout', ...SIGN('NEW HOUSE IS\nCREEPY. IT\nMAKES NOISES', 'whiteboard', 190, 124) })] });
  shot('You write back', { bg: 'cw_close_night', cam: 'pushIn', ...N, actors: [CW({ expr: 'smirk', ...SIGN("THAT'S JUST\nTHE PIPES.\nOR A GHOST.\n50/50", 'paper', 170, 134) })] });
  shot('She glares at you', { bg: 'lw_close_night', cam: 'zoom', ...N, actors: [LW({ expr: 'glare', armL: 'cross', armR: 'cross', marks: ['vein'] })] });
  shot('"Not helping, Red."', { bg: 'lw_close_night', cam: 'pushIn', ...N, actors: [LW({ expr: 'pout', ...SIGN('NOT HELPING,\nRED.', 'whiteboard', 190, 112) })] });

  shot('And for the next', { ...N, ui: [{ type: 'clock', text: '12:47 AM' }],
    split: [{ bg: 'cw_close_night', cam: 'push', actors: [CW({ expr: 'laugh', ...SIGN('HAHAHA', 'paper', 160, 100) })] },
      { bg: 'lw_close_night', cam: 'push', actors: [LW({ expr: 'giggle', ...SIGN('LOL 😂') })] }] });
  shot('She tells you she', { bg: 'lw_close_night', cam: 'pushIn', ...N, actors: [LW({ expr: 'bored', ...SIGN('I HATE\nPINEAPPLE\nON PIZZA', 'whiteboard', 186, 124) })] });
  shot('You write: "Me too', { bg: 'cw_close_night', cam: 'pushIn', ...N, actors: [CW({ expr: 'grin', ...SIGN('ME TOO.\nDISGUSTING.', 'paper', 160, 110) })] });
  shot('Which is a lie', { bg: 'cb_wide_night', blur: BLUR, cam: 'zoom', ...N, actors: [CU('cody', 960, { expr: 'awkward', sweat: 1 }, 2.5)], sfx: [['record', 0, 0.5]] });
  shot('You love pineapple on', { bg: 'cb_wide_day', blur: 5, cam: 'pushIn', tint: 'rgba(255,210,120,0.35)', actors: [MCU('cody', 960, { expr: 'love', armR: 'mic', propR: 'pizza', marks: ['heart'] })] });
  shot('You\'ve had pineapple pizza', { bg: 'cb_wide_day', blur: 5, cam: 'still', tint: 'rgba(255,210,120,0.35)', actors: [MCU('cody', 960, { expr: 'happy', armR: 'mic', propR: 'pizza', armL: 'upBoth' })], ui: [{ type: 'label', text: 'x3 THIS WEEK', y: 140 }] });
  shot('But apparently, you\'re a', { bg: 'cb_wide_night', blur: BLUR, cam: 'pushIn', ...N, actors: [CU('cody', 960, { expr: 'determined', marks: ['sparkle'] }, 2.4)] });

  shot('There\'s just one problem', { bg: 'cb_wide_night', cam: 'pushIn', ...N, actors: [A('cody', { w: [-3.4, 4.6, 3.0], expr: 'nervous', look: [0, 1] })], sfx: [['boom', 0, 0.3]] });
  shot('Around one in the', { bg: 'cb_wide_night', cam: 'still', ...N, ui: [{ type: 'clock', text: '1:04 AM' }], actors: [A('cody', { w: [-3.4, 4.6, 3.0], expr: 'panic', armL: 'headTop', armR: 'headBack', sweat: 1 })] });
  shot('So you use the', { bg: 'cw_close_night', cam: 'pushIn', ...N, actors: [CW({ expr: 'awkward', ...SIGN('COOL', 'math', 160, 110) })] });
  shot('Then a birthday card', { bg: 'cw_close_night', cam: 'still', ...N, actors: [CW({ expr: 'awkward', sweat: 1, ...SIGN('LOL', 'card', 150, 104) })] });
  shot('Then the pizza box', { bg: 'cw_close_night', cam: 'pushIn', ...N, actors: [CW({ expr: 'smirk', ...SIGN('HAHA', 'pizza', 170, 120) })] });
  shot('Lily squints', { bg: 'lw_close_night', cam: 'zoom', ...N, actors: [LW({ expr: 'bored', face: { eyes: 'half', brows: 'angry' }, lean: 0.06 })] });
  shot('Then she writes: "Are', { bg: 'lw_close_night', cam: 'pushIn', ...N, actors: [LW({ expr: 'bored', ...SIGN('ARE YOU\nWRITING ON A\nPIZZA BOX?', 'whiteboard', 190, 124) })] });
  shot('You hold it up', { bg: 'cw_close_night', cam: 'pushIn', ...N, actors: [CW({ expr: 'grin', marks: ['sparkle'], ...SIGN("I'M\nRESOURCEFUL", 'pizza', 180, 120) })] });
  shot('She leans closer to', { bg: 'lw_close_night', cam: [[1.05, .5, .46], [1.3, .5, .44]], ...N, actors: [LW({ expr: 'glare', lean: 0.08, ...SIGN('IS THAT\nPINEAPPLE?', 'whiteboard', 186, 112) })], sfx: [['marker', 0, 0.5]] });
  shot('You slowly lower the', { bg: 'cw_close_night', cam: 'still', ...N, actors: [CW({ expr: 'nervous', sweat: 1, ...SIGN('', 'pizza', 180, 120), k: [[0.2, { armL: 'hold', armR: 'hold', dur: 1.0 }]] })] });
  shot('Then you turn off', { bg: 'cb_window_night', cam: 'still', ...N, actors: [A('cody', { w: [-3.0, 4.7, 3.0], back: true })], props: [{ type: 'dark', x: 0, y: 0, a: 0.82, at: 'off your light' }], sfx: [['click', 'off your light', 0.7]] });
  shot('Conversation over', { bg: 'lw_close_night', cam: 'pushIn', ...N, actors: [LW({ expr: 'surprised', face: { eyes: 'blank' } })], ui: [{ type: 'label', text: 'CONVERSATION OVER', y: 140, color: '#ff6b6b' }] });

  // ================= Two weeks montage =================
  shot('Over the next two', { ...N, ui: [{ type: 'label', text: 'TWO WEEKS', y: 130 }],
    split: [{ bg: 'cw_close_night', cam: 'push', actors: [CW({ expr: 'happy', ...SIGN('GOOD\nNIGHT :)', 'whiteboard', 170, 110) })] },
      { bg: 'lw_close_night', cam: 'push', actors: [LW({ expr: 'happy', ...SIGN('NIGHT,\nRED!') })] }] });
  shot('Every night, same time', { bg: 'cb_window_night', cam: 'still', ...N, actors: [], ui: [{ type: 'clock', text: '10:00 PM' }] });
  shot('Her light turns on', { bg: 'lw_close_off', cam: 'still', ...N, actors: [], props: [], sfx: [['click', 0.1, 0.5]] });
  shot('Your light turns on', { bg: 'cw_close_night', cam: 'still', ...N, actors: [CW({ expr: 'smile' })], flash: 0.15, sfx: [['click', 0, 0.5]] });
  shot('And the conversation begins', { bg: 'lw_close_night', cam: 'pushIn', ...N, actors: [LW({ expr: 'happy', ...SIGN('HI RED!') })] });
  shot('She tells you about', { bg: 'lw_close_night', cam: 'still', ...N, actors: [LW({ expr: 'laugh', ...SIGN('MY OLD SCHOOL\nHAD A GOAT', 'whiteboard', 186, 112) })] });
  shot('You tell her about', { bg: 'cw_close_night', cam: 'pushIn', ...N, actors: [CW({ expr: 'awkward', ...SIGN('I GOT MY HEAD\nSTUCK IN A FENCE\nAT THE ZOO', 'paper', 186, 124) })] });
  shot('She tells you she wants', { bg: 'lw_close_night', cam: 'pushIn', ...N, actors: [LW({ expr: 'dreamy', ...SIGN('I WANT TO BE\nA PHOTOGRAPHER', 'whiteboard', 190, 112) })] });
  shot('You tell her you', { bg: 'cw_close_night', cam: 'pushIn', ...N, actors: [CW({ expr: 'smile', ...SIGN('I WANT TO\nDESIGN\nVIDEO GAMES', 'paper', 170, 124) })] });
  shot('She writes: "That\'s so', { bg: 'lw_close_night', cam: [[1.06, .5, .46], [1.3, .5, .44]], ...N, actors: [LW({ expr: 'smile', blush: 0.5, ...SIGN("THAT'S\nSO COOL", 'whiteboard', 180, 112) })], sfx: [['sparkle', 0.2, 0.5]] });
  shot('And you stare at', { bg: 'cb_wide_night', blur: BLUR, cam: 'zoom', ...N, actors: [CU('cody', 960, { expr: 'love', blush: 1, marks: ['heart'] }, 2.6)], ui: [{ type: 'clock', text: '47 MINUTES LATER', at: 'longer than' }] });
  shot('You even buy your', { bg: 'cb_wide_night', cam: 'pushIn', ...N, actors: [A('cody', { w: [-3.5, 4.7, 3.0], expr: 'grin', ...SIGN('', 'whiteboard', 176, 112), marks: ['sparkle'] })], sfx: [['sparkle', 0.3, 0.5]] });
  shot('Marcus calls it the', { bg: 'mr_main', blur: 4, cam: 'pushIn', actors: [MCU('marcus', 960, { expr: 'laugh', armL: 'ear', propL: 'phone', armR: 'front' })] });

  // ================= School =================
  shot('And at school, things', { bg: 'sh_hall', cam: 'pushIn', actors: [A('x7', { w: [-0.9, 9, 0] }), A('x8', { w: [1.0, 12, 0], back: true }), A('x9', { w: [-0.4, 15, 0] }), A('cody', { w: [0.6, 5.2, 0], expr: 'smile' })], sfx: [['bell', 0, 0.35]] });
  shot('Lily walks past your', { bg: 'sh_lockers', cam: 'still', speaker: 'lily',
    actors: [A('cody', { w: [1.25, 5.6, 0], expr: 'neutral', yaw: -0.3 }), A('lily', { w: [0.2, 7.2, 0], expr: 'smile', flip: -1, k: [[0.1, { w: [0.1, 4.6, 0], walk: true, dur: 3.2 }], ['Morning, Red', { armL: 'waveSmall', expr: 'smile' }]] })] });
  shot('Marcus nearly chokes on', { bg: 'sh_lockers', blur: BLUR, cam: 'zoom', shake: [0.3, 1.2, 12], actors: [CU('marcus', 960, { expr: 'shocked', armR: 'chin', propR: 'bar', marks: ['excl'] }, 2.4)], sfx: [['cough', 0.3, 0.6]] });
  shot('A girl from your', { bg: 'sh_hall', blur: BLUR, cam: 'pushIn', actors: [MCU('mathGirl', 960, { expr: 'surprised', marks: ['sparkle'], armL: 'chin' })] });
  shot('But there\'s one thing', { bg: 'sh_lockers', cam: 'slow', actors: [A('lily', { w: [0.6, 6.2, 0], expr: 'smile' }), A('cody', { w: [1.3, 5.4, 0], expr: 'smile', yaw: -0.3 })] });
  shot('She never tells anyone', { bg: 'cb_wide_day', blur: 3, cam: 'slow', tint: 'rgba(150,150,255,0.4)', dim: 0.2,
    actors: [A('cody', { w: [-3.75, 4.75, 3.0], outfit: 'boxers', expr: 'laugh', armR: 'mic', propR: 'brush', armL: 'cheer', dance: 1 })], ui: [{ type: 'label', text: 'THE HAIRBRUSH INCIDENT', y: 130, color: '#c9b6ff' }] });
  shot('Not once', { bg: 'sh_lockers', blur: BLUR, cam: 'pushIn', actors: [MCU('lily', 960, { expr: 'softSmile', armR: 'chin' })] });
  shot('One day, you finally', { bg: 'sh_lockers', cam: 'still', speaker: 'cody', actors: [A('lily', { w: [0.55, 5.8, 0], expr: 'neutral', yaw: 0.3 }), A('cody', { w: [1.3, 5.3, 0], expr: 'awkward', yaw: -0.3, armR: 'headBack' })] });
  shot('She shrugs', { bg: 'sh_lockers', blur: BLUR, cam: 'pushIn', speaker: 'lily', actors: [MCU('lily', 960, { expr: 'smirk', armL: 'shrug', armR: 'shrug' })] });
  shot('Then she winks', { bg: 'sh_lockers', blur: BLUR, cam: 'zoom', actors: [CU('lily', 960, { expr: 'wink', marks: ['sparkle'] }, 2.6)], sfx: [['sparkle', 0, 0.6]] });
  shot('and walks to class', { bg: 'sh_hall', cam: 'still', actors: [A('lily', { w: [0.3, 5.0, 0], back: true, k: [[0.1, { w: [0.0, 9.0, 0], walk: true, dur: 1.8 }]] }), A('cody', { w: [-0.8, 3.6, 0], expr: 'dreamy', blush: 0.7 })] });
  shot('You stand there for', { bg: 'sh_lockers', cam: 'still', actors: [A('cody', { w: [1.25, 5.6, 0], expr: 'dreamy', blush: 0.8, marks: ['heart'] })], ui: [{ type: 'clock', text: '1 MINUTE LATER', at: 'a solid minute' }] });
  shot('Marcus has to physically', { bg: 'sh_hall', cam: 'panR', actors: [A('marcus', { w: [-0.2, 4.6, 0], expr: 'determined', flip: -1, armR: 'reach', legs: 'walk', k: [[0.0, { w: [0.6, 7.0, 0], walk: true, dur: 3 }]] }), A('cody', { w: [-0.9, 4.6, 0], expr: 'dreamy', lean: -0.5, k: [[0.0, { w: [-0.1, 7.0, 0], dur: 3 }]] })] });

  // ================= Cafeteria: walk home =================
  shot('The next day at', { bg: 'caf_wide', cam: 'slow', actors: [...CAFWIDE, A('cody', { w: [-3.0, 3.15, 0], legs: 'sit', back: true }), A('lily', { w: [-3.3, 4.85, 0], legs: 'sit', expr: 'smile' }), A('marcus', { w: [-4.4, 3.15, 0], legs: 'sit', back: true })] });
  shot('You bring your whiteboard', { bg: 'caf_table', blur: 4, cam: 'pushIn', actors: [MCU('cody', 960, { expr: 'grin', ...SIGN('', 'whiteboard', 176, 112) })] });
  shot('You write: "Want to', { bg: 'caf_table', blur: 4, cam: 'still', actors: [MCU('cody', 960, { expr: 'determined', armR: 'write', propR: 'marker', armL: 'holdHigh', sign: { kind: 'whiteboard', text: '', w: 176, h: 112 } })], sfx: [['marker', 0.2, 0.6]] });
  shot('And you hold it', { bg: 'caf_table', cam: 'pushIn', actors: [...CAFBG, A('lily', { w: [-3.5, 4.85, 0], legs: 'sit', expr: 'neutral' })],
    props: [] });
  shot('She reads it', { bg: 'caf_table', blur: 4, cam: 'still', actors: [MCU('cody', 960, { expr: 'smile', ...SIGN('WANT TO WALK\nHOME TOGETHER?', 'whiteboard', 196, 112) })] });
  shot('Then she looks at', { bg: 'caf_table', cam: 'pushIn', speaker: 'lily', actors: [...CAFBG, A('lily', { w: [-3.5, 4.85, 0], legs: 'sit', expr: 'bored', armL: 'cheek', k: [['Red. I\'m right', { expr: 'bored', face: { mouth: 'flat' } }]] })] });
  shot('"I know. I panicked."', { bg: 'caf_table', blur: 4, cam: 'zoom', speaker: 'cody', actors: [CU('cody', 960, { expr: 'panic', sweat: 1, ...SIGN('WANT TO WALK\nHOME TOGETHER?', 'whiteboard', 196, 112) }, 2.0)] });
  shot('She takes your marker', { bg: 'caf_table', cam: 'pushIn', actors: [...CAFBG, A('lily', { w: [-3.5, 4.85, 0], legs: 'sit', expr: 'smirk', armR: 'write', propR: 'marker' })], sfx: [['marker', 0.4, 0.6]] });
  shot('"Yes."', { bg: 'caf_table', blur: 4, cam: 'pushIn', actors: [MCU('cody', 960, { expr: 'surprised', ...SIGN('WANT TO WALK\nHOME TOGETHER?\nYES.', 'whiteboard', 196, 130) })], sfx: [['sparkle', 0, 0.5]] });
  shot('adds a second', { bg: 'caf_table', blur: 4, cam: 'still', actors: [MCU('cody', 960, { expr: 'happy', ...SIGN('WANT TO WALK\nHOME TOGETHER?\nYES. WEIRDO.', 'whiteboard', 200, 130) })] });
  shot('Marcus puts his face', { bg: 'caf_table', blur: 4, cam: 'pushIn', actors: [MCU('marcus', 960, { expr: 'cry', armL: 'face', armR: 'face' })] });
  shot('You\'ve never been happier', { bg: 'caf_wide', blur: 4, cam: 'zoom', actors: [CU('cody', 960, { expr: 'happy', blush: 0.6, marks: ['sparkle', 'heart'] }, 2.4)], sfx: [['sparkle', 0, 0.5]] });

  // ================= Mr. Parker whiteboard =================
  shot('Then one night, things', { bg: 'yard_night', cam: 'pushIn', ...N, fadeIn: 0.3, actors: [], sfx: [['boom', 0.5, 0.35]] });
  shot('It\'s 10 o\'clock', { bg: 'cw_close_night', cam: 'still', ...N, ui: [{ type: 'clock', text: '10:00 PM' }], actors: [CW({ expr: 'smile', ...SIGN('YOU\nAWAKE?', 'whiteboard', 170, 112) })] });
  shot('The curtains across the', { bg: 'lw_close_night', cam: 'pushIn', ...N, actors: [], sfx: [['swish', 0, 0.6]] });
  shot('But it\'s not Lily', { bg: 'lw_close_night', cam: 'zoom', ...N, shake: [0.6, 1.2, 10], actors: [DADW({ expr: 'stern' })], sfx: [['boom', 0.6, 0.6]] });
  shot('In a bathrobe', { bg: 'lw_close_night', cam: 'still', ...N, actors: [DADW({ expr: 'stern', ...SIGN('', 'whiteboard', 170, 112) })] });
  shot('He writes slowly, carefully', { bg: 'lw_close_night', cam: 'pushIn', ...N, actors: [DADW({ expr: 'stern', armR: 'write', propR: 'marker', armL: 'holdHigh', sign: { kind: 'whiteboard', text: '', w: 170, h: 112 } })], sfx: [['marker', 0.3, 0.6]] });
  shot('"She\'s asleep."', { bg: 'lw_close_night', cam: 'pushIn', ...N, actors: [DADW({ expr: 'stern', ...SIGN("SHE'S\nASLEEP.", 'whiteboard', 170, 112) })] });
  shot('He erases it', { bg: 'cw_close_night', cam: 'still', ...N, actors: [CW({ expr: 'panic', sweat: 1, ...SIGN('YOU\nAWAKE?', 'whiteboard', 170, 112) })] });
  shot('"So should you be."', { bg: 'lw_close_night', cam: 'zoom', ...N, actors: [DADW({ expr: 'glare', ...SIGN('SO SHOULD\nYOU BE.', 'whiteboard', 170, 112) })] });
  shot('He erases it one', { bg: 'lw_close_night', cam: 'still', ...N, actors: [DADW({ expr: 'stern', armR: 'write', propR: 'marker', armL: 'holdHigh', sign: { kind: 'whiteboard', text: '', w: 170, h: 112 } })] });
  shot('"Hmm."', { bg: 'lw_close_night', cam: [[1.1, .5, .45], [1.45, .5, .42]], ...N, dim: 0.15, actors: [DADW({ expr: 'glare', ...SIGN('HMM.', 'whiteboard', 170, 112, { fs: 46 }) })], sfx: [['boom', 0, 0.6]] });
  shot('drop to the floor again', { bg: 'cb_floor_night', cam: 'slow', ...N, shake: [0, 0.5, 14], actors: [A('cody', { scr: [1290, 620, 1.55], expr: 'dead', lean: -1.5708, shadow: false, marks: ['soul'] })], sfx: [['thud', 0, 0.8]] });
  shot('At this point, your', { bg: 'cb_floor_night', cam: 'zoom', ...N, actors: [A('cody', { scr: [1290, 620, 1.55], expr: 'dead', lean: -1.5708, shadow: false })], ui: [{ type: 'label', text: 'CARPET: "HEY AGAIN, CODY."', at: 'personally', y: 150, color: '#9fd0ff', size: 52 }] });

  // ================= Bus stop =================
  shot('The next morning at', { bg: 'bus_stop_day', cam: 'pushIn', actors: [A('lily', { w: [25.2, -7.5, 0.1], expr: 'laugh', lean: 0.2, armL: 'front', armR: 'front', shiver: 1 }), A('cody', { w: [24.2, -7.4, 0.1], expr: 'dead' })], sfx: [['laugh_girl', 0.5, 0.45]] });
  shot('"He bought that whiteboard', { bg: 'bus_stop_day', blur: BLUR, cam: 'pushIn', speaker: 'lily', actors: [MCU('lily', 960, { expr: 'laugh', armR: 'pointFwd', shiver: 0.6, k: [['He drove to the store, Red', { expr: 'giggle', armR: 'face' }]] })], ui: [{ type: 'clock', text: '6:00 AM', at: '6 a.m.', until: 'He drove' }] });
  shot('"Your dad hates me."', { bg: 'bus_stop_day', blur: BLUR, cam: 'still', speaker: 'cody', actors: [MCU('cody', 960, { expr: 'sad', marks: ['gloom'] })] });
  shot('"He doesn\'t hate you."', { bg: 'bus_stop_day', blur: BLUR, cam: 'still', speaker: 'lily', actors: [MCU('lily', 960, { expr: 'smile', k: [['She thinks about', { expr: 'think', armR: 'chin' }]] })] });
  shot('"He just hasn\'t decided', { bg: 'bus_stop_day', blur: BLUR, cam: 'pushIn', speaker: 'lily', actors: [MCU('lily', 960, { expr: 'tease', armR: 'chin' })] });
  shot('"That\'s worse."', { bg: 'bus_stop_day', blur: BLUR, cam: 'zoom', speaker: 'cody', actors: [CU('cody', 960, { expr: 'dead', sweat: 1 }, 2.4)] });
  shot('"Yeah. A little."', { bg: 'bus_stop_day', cam: 'still', speaker: 'lily', actors: [A('lily', { w: [25.2, -7.5, 0.1], expr: 'giggle', yaw: -0.3 }), A('cody', { w: [24.2, -7.4, 0.1], expr: 'dead', marks: ['gloom'] })] });

  // ================= Jake =================
  shot('And then Jake Turner', { bg: 'from_window_day', cam: 'pushIn', flash: 0.15, actors: [A('jake', { w: [8.4, -8.4, 0.1], expr: 'grin', marks: ['sparkle'] })], ui: [{ type: 'label', text: 'JAKE TURNER', y: 140, color: '#7cf0a8' }], sfx: [['sparkle', 0, 0.6]] });
  shot('Jake is a senior', { bg: 'front_day', blur: BLUR, cam: 'pushIn', actors: [MCU('jake', 960, { expr: 'smile', armR: 'hip' })], ui: [{ type: 'label', text: 'SENIOR', y: 140 }] });
  shot('He has a car', { bg: 'from_window_day', cam: [[1.25, .48, .5], [1.7, .47, .5]], actors: [] });
  shot('With heated seats and', { bg: 'from_window_day', cam: [[1.7, .47, .5], [1.8, .47, .5]], actors: [], sfx: [['horn', 'a horn that plays', 0.55]], ui: [{ type: 'label', text: '♪ BEEP BEEP ♪', at: 'a little song', y: 140 }] });
  shot('He\'s on the soccer', { bg: 'front_day', blur: BLUR, cam: 'pushIn', actors: [MCU('jake', 960, { expr: 'grin', armR: 'fist' })] });
  shot('He has perfect teeth', { bg: 'front_day', blur: BLUR, cam: 'zoom', actors: [ECU('jake', 960, { expr: 'grin', marks: ['sparkle'] })], sfx: [['ding', 0.3, 0.6]] });
  shot('and he says "bro"', { bg: 'front_day', blur: BLUR, cam: 'pushIn', speaker: 'jake', actors: [MCU('jake', 960, { expr: 'smirk', armR: 'pointFwd' })], ui: [{ type: 'label', text: '"BRO." 💰', at: 'expensive', y: 140, color: '#7cf0a8' }] });
  shot('One Monday morning', { bg: 'from_window_day', cam: 'slow', ui: [{ type: 'clock', text: 'MONDAY 7:40 AM' }], actors: [A('jake', { w: [7.4, -9.0, 0.1], expr: 'smile', armL: 'waveSmall' })], sfx: [['horn', 0.6, 0.5]] });
  shot('You watch from your', { bg: 'from_window_day', cam: 'pushIn', actors: [A('lily', { w: [8.6, -5.5, 0.1], back: true, k: [[0.2, { w: [8.9, -8.2, 0.1], walk: true, dur: 2 }]] }), A('jake', { w: [7.4, -9.0, 0.1], expr: 'smile' })] });
  shot('She waves at you', { bg: 'from_window_day', cam: [[1.75, .45, .5], [1.85, .45, .5]], actors: [A('lily', { w: [8.9, -8.2, 0.1], expr: 'smile', armL: 'wave' })] });
  shot('You wave back like', { bg: 'cb_window_day', cam: 'pushIn', actors: [CU('cody', 960, { expr: 'awkward', face: { eyes: 'dot', mouth: 'flat' }, armR: 'wave', sweat: 1 }, 1.9)] });
  shot('Then you sit on', { bg: 'cb_wide_day', cam: 'slow', actors: [A('cody', { w: [-4.2, 5.2, 3.0], legs: 'sit', expr: 'dead', marks: ['gloom'] })], ui: [{ type: 'clock', text: '20 MINUTES LATER', at: '20 minutes' }] });

  // ================= Lunch with Marcus =================
  shot('At lunch, Marcus slides', { bg: 'caf_table', cam: 'pushIn', actors: [...CAFBG, A('cody', { w: [-3.0, 4.85, 0], legs: 'sit', expr: 'sad' }), A('marcus', { w: [-4.6, 4.85, 0], legs: 'sit', expr: 'smile', k: [[0.2, { w: [-3.9, 4.85, 0], dur: 0.8 }]] })], sfx: [['whoosh', 0.2, 0.4]] });
  shot('"So, Jake\'s driving her', { bg: 'caf_table', blur: 4, cam: 'still', speaker: 'marcus', actors: [MCU('marcus', 960, { expr: 'think', armR: 'chin' })] });
  shot('"It\'s just a ride."', { bg: 'caf_table', blur: 4, cam: 'still', speaker: 'cody', actors: [MCU('cody', 960, { expr: 'bored' })] });
  shot('"Bro, that\'s how it', { bg: 'caf_table', blur: 4, cam: 'pushIn', speaker: 'marcus', actors: [MCU('marcus', 960, { expr: 'stern', armR: 'pointUp', k: [['Then it\'s a playlist', { expr: 'surprised', armL: 'pointUp' }], ['Then he\'s at her', { expr: 'panic', armL: 'headTop', armR: 'headTop' }]] })], ui: [{ type: 'label', text: '🎵 PLAYLIST', at: 'playlist', until: 'Then he\'s at', y: 140 }, { type: 'label', text: '🦃 THANKSGIVING', at: 'Thanksgiving', y: 140 }] });
  shot('You stab your mashed', { bg: 'caf_table', cam: 'zoom', shake: [0.3, 0.7, 10], actors: [...CAFBG, A('cody', { w: [-3.0, 4.85, 0], legs: 'sit', expr: 'angry', armR: 'fist', marks: ['vein'] }), A('marcus', { w: [-3.9, 4.85, 0], legs: 'sit', expr: 'nervous' })], sfx: [['stab', 0.35, 0.7]] });
  shot('"Thanks, Marcus. Super', { bg: 'caf_table', blur: 4, cam: 'still', speaker: 'cody', actors: [MCU('cody', 960, { expr: 'glare' })] });
  shot('"I\'m preparing you."', { bg: 'caf_table', blur: 4, cam: 'pushIn', speaker: 'marcus', actors: [MCU('marcus', 960, { expr: 'smile', armR: 'hip', armL: 'front' })] });

  // ================= Posters =================
  shot('Then you see the', { bg: 'sh_hall', cam: 'pushIn', actors: [A('cody', { w: [0.3, 3.8, 0], back: true })] });
  shot('They\'re everywhere', { bg: 'sh_hall', cam: [[1.1, .5, .5], [1.3, .5, .45]], actors: [] });
  shot('On the lockers', { bg: 'sh_lockers', cam: 'panR', actors: [] });
  shot('On the walls', { bg: 'sh_posters', cam: 'panL', actors: [] });
  shot('On the vending machine', { bg: 'sh_posters', cam: [[1.2, .62, .48], [1.35, .66, .48]], actors: [] });
  shot('"Winter Formal', { bg: 'sh_posters', cam: [[1.4, .72, .45], [1.6, .74, .45]], actors: [], ui: [{ type: 'label', text: 'WINTER FORMAL — 2 WEEKS', y: 140, color: '#a8d8ff' }], sfx: [['ding', 0, 0.5]] });
  shot('Marcus points at one', { bg: 'sh_posters', cam: 'still', speaker: 'marcus', actors: [A('marcus', { w: [0.3, 9.0, 0], expr: 'determined', armR: 'point', flip: -1 }), A('cody', { w: [-0.4, 8.6, 0], expr: 'nervous' })] });
  shot('"And say what?"', { bg: 'sh_posters', blur: BLUR, cam: 'still', speaker: 'cody', actors: [MCU('cody', 960, { expr: 'nervous', armR: 'shrug', armL: 'shrug' })] });
  shot('"Use the window', { bg: 'sh_posters', blur: BLUR, cam: 'pushIn', speaker: 'marcus', actors: [MCU('marcus', 960, { expr: 'smirk', armR: 'pointUp', marks: ['sparkle'] })] });
  shot('"Where did you even', { bg: 'sh_posters', blur: BLUR, cam: 'still', speaker: 'cody', actors: [MCU('cody', 960, { expr: 'bored', armL: 'cheek' })] });
  shot('"My cousin."', { bg: 'sh_posters', blur: BLUR, cam: 'still', speaker: 'marcus', actors: [MCU('marcus', 960, { expr: 'smile' })] });
  shot('"He\'s been married twice."', { bg: 'sh_posters', blur: BLUR, cam: 'zoom', speaker: 'marcus', actors: [MCU('marcus', 960, { expr: 'happy', armR: 'fist' })], ui: [{ type: 'label', text: 'MARRIED x2', y: 140 }] });
  shot('It\'s terrible advice', { bg: 'sh_posters', blur: BLUR, cam: 'still', actors: [MCU('cody', 960, { expr: 'bored', marks: ['scribble'] })] });
  shot('But for once, you', { bg: 'sh_posters', blur: BLUR, cam: 'pushIn', actors: [CU('cody', 960, { expr: 'determined', armR: 'fist', marks: ['sparkle'] }, 2.4)] });

  // ================= Making the sign / porch hug =================
  shot('You spend three hours', { bg: 'cb_wide_night', cam: 'slow', ...N, actors: [A('cody', { w: [-3.6, 4.5, 3.0], legs: 'sit', expr: 'determined', armR: 'write', propR: 'marker', armL: 'holdHigh', sign: { kind: 'paper', text: '', w: 190, h: 124 } })], ui: [{ type: 'clock', text: '3 HOURS', at: 'three hours' }], sfx: [['marker', 0.5, 0.5]] });
  shot('Glitter markers', { bg: 'cb_wide_night', blur: BLUR, cam: 'pushIn', ...N, actors: [MCU('cody', 960, { expr: 'happy', marks: ['sparkle'], armR: 'write', propR: 'marker', armL: 'holdHigh', sign: { kind: 'paper', text: '✨', w: 190, h: 124 } })], sfx: [['sparkle', 0, 0.5]] });
  shot('A little drawing of', { bg: 'cb_wide_night', blur: 9, cam: 'still', ...N, actors: [], props: [{ type: 'signFloor', x: 960, y: 540, s: 2.6, text: '' }] });
  shot('And in your best', { bg: 'cb_wide_night', blur: 9, cam: 'pushIn', ...N, actors: [], props: [{ type: 'signFloor', x: 960, y: 540, s: 2.6, text: 'WILL YOU GO TO\nTHE FORMAL\nWITH ME?' }] });
  shot('At 10 o\'clock, you', { bg: 'cb_window_night', cam: 'pushIn', ...N, ui: [{ type: 'clock', text: '10:00 PM' }], actors: [A('cody', { w: [-4.4, 4.9, 3.0], expr: 'nervous', armL: 'behind', armR: 'behind', k: [[0.2, { w: [-3.0, 4.9, 3.0], walk: true, dur: 2.4 }]] })], sfx: [['heartbeat', 0.5, 0.6]] });
  shot('heart pounding', { bg: 'cb_window_night', blur: BLUR, cam: 'zoom', ...N, actors: [CU('cody', 960, { expr: 'nervous', sweat: 1, blush: 0.6 }, 2.5)], sfx: [['heartbeat', 0, 0.7]] });
  shot('And you see Jake\'s', { bg: 'from_window_night', cam: [[1.2, .48, .5], [1.6, .47, .5]], ...N, actors: [] });
  shot('Lily is standing on', { bg: 'porch_night', cam: 'pushIn', ...N, actors: [A('lily', { w: [8.6, -1.4, 0.45], expr: 'smile' }), A('jake', { w: [7.7, -1.9, 0.45], expr: 'smile', yaw: 0.3 })] });
  shot('Jake hands her a', { bg: 'porch_night', cam: 'still', ...N, actors: [A('lily', { w: [8.6, -1.4, 0.45], expr: 'surprised' }), A('jake', { w: [7.8, -1.9, 0.45], expr: 'grin', armR: 'reach', propR: 'flower' })] });
  shot('She laughs at something', { bg: 'porch_night', cam: 'pushIn', ...N, actors: [A('lily', { w: [8.6, -1.4, 0.45], expr: 'laugh', propL: 'flower', armL: 'front' }), A('jake', { w: [7.85, -1.9, 0.45], expr: 'happy', armR: 'headBack' })], sfx: [['laugh_girl', 0.2, 0.3]] });
  shot('Then he hugs her', { glitch: false, bg: 'porch_night', cam: 'zoom', ...N, actors: [A('lily', { w: [8.45, -1.5, 0.45], expr: 'closed', propL: 'flower', armL: 'front', armR: 'reach', flip: -1 }), A('jake', { w: [8.1, -1.7, 0.45], expr: 'closed', armR: 'reach', armL: 'reach' })] });
  shot('You don\'t see what', { bg: 'cb_window_closed', cam: 'pushIn', ...N, actors: [A('cody', { w: [-3.0, 4.9, 3.0], back: true, armL: 'reach' })], sfx: [['swish', 0.3, 0.7]] });
  shot('because you close your', { bg: 'cb_window_closed', blur: BLUR, cam: 'still', ...N, dim: 0.25, actors: [CU('cody', 960, { expr: 'sad', marks: ['gloom'] }, 2.4)] });

  shot('Your curtains stay closed', { bg: 'cb_wide_closed', cam: 'slow', ...N, actors: [A('cody', { w: [-4.2, 5.2, 3.0], legs: 'sit', expr: 'sad', marks: ['gloom'] })] });
  shot('A few minutes later', { bg: 'cb_window_closed', cam: 'pushIn', ...N, actors: [], tint: 'rgba(255,200,140,0.3)' });
  shot('You can see the', { bg: 'lw_close_night', cam: [[1.4, .5, .45], [1.5, .5, .45]], ...N, actors: [LW({ expr: 'worried', ...SIGN('RED?', 'whiteboard', 170, 110) })], props: [{ type: 'curtainGap', x: 0, y: 0, gx: 960, gw: 260 }] });
  shot('Then: "You there?"', { bg: 'lw_close_night', cam: [[1.4, .5, .45], [1.5, .5, .45]], ...N, actors: [LW({ expr: 'sad', ...SIGN('YOU\nTHERE?', 'whiteboard', 170, 110) })], props: [{ type: 'curtainGap', x: 0, y: 0, gx: 960, gw: 260 }] });
  shot('You don\'t answer', { bg: 'cb_wide_closed', blur: BLUR, cam: 'still', ...N, actors: [CU('cody', 960, { expr: 'sad', face: { eyes: 'closed' } }, 2.3)] });
  shot('Eventually, her light goes', { bg: 'cb_window_closed', cam: 'still', ...N, actors: [], props: [{ type: 'dark', x: 0, y: 0, a: 0.55, at: 'goes off' }], sfx: [['click', 'goes off', 0.5]] });

  // ================= Four days of avoidance =================
  shot('For the next four', { bg: 'cb_wide_closed', cam: 'pushIn', ...N, actors: [A('cody', { w: [-4.2, 5.2, 3.0], legs: 'sit', expr: 'sad' })], ui: [{ type: 'label', text: 'DAY 1... DAY 2... DAY 3... DAY 4', y: 140, size: 54 }] });
  shot('At school, you take', { bg: 'sh_hall', cam: 'panR', actors: [A('cody', { w: [-0.5, 4.0, 0], back: true, k: [[0.1, { w: [0.8, 10.0, 0], walk: true, dur: 3 }]] })] });
  shot('When Lily says, "Morning', { bg: 'sh_lockers', cam: 'still', speaker: 'lily', actors: [A('lily', { w: [1.2, 5.8, 0], expr: 'smile', armL: 'waveSmall', yaw: -0.3 }), A('cody', { w: [0.4, 4.8, 0], expr: 'sad', back: false, yaw: 0.4 })] });
  shot('you just say, "Morning,"', { bg: 'sh_lockers', cam: 'still', speaker: 'cody', actors: [A('lily', { w: [1.2, 5.8, 0], expr: 'sad', yaw: -0.3 }), A('cody', { w: [0.4, 4.8, 0], expr: 'blank', k: [['and keep walking', { w: [0.2, 3.6, 0], walk: true, dur: 1.5 }]] })] });
  shot('On Thursday, Marcus finds', { bg: 'lib_main', cam: 'pushIn', ui: [{ type: 'clock', text: 'THURSDAY' }], actors: [A('cody', { w: [-3.4, 5.2, 0], legs: 'sit', expr: 'sad' }), A('marcus', { w: [-2.9, 3.2, 0], expr: 'stern', armL: 'hip', armR: 'hip' })] });
  shot('"Bro. You closed the', { bg: 'lib_main', blur: BLUR, cam: 'pushIn', speaker: 'marcus', actors: [MCU('marcus', 960, { expr: 'angry', armL: 'hip', armR: 'pointFwd' })] });
  shot('"How do you even', { bg: 'lib_main', blur: BLUR, cam: 'still', speaker: 'cody', actors: [MCU('cody', 960, { expr: 'surprised' })] });
  shot('"Because Lily asked me', { bg: 'lib_main', blur: BLUR, cam: 'still', speaker: 'marcus', actors: [MCU('marcus', 960, { expr: 'bored', armL: 'hip', armR: 'hip', k: [['emotional equivalent', { expr: 'stern', armR: 'pointUp' }]] })], ui: [{ type: 'label', text: '🌙', at: 'moon', y: 150, size: 90 }] });
  shot('"She\'s going to the', { bg: 'lib_main', blur: BLUR, cam: 'pushIn', speaker: 'cody', actors: [MCU('cody', 960, { expr: 'sad', marks: ['gloom'] })] });
  shot('Marcus raises an eyebrow', { bg: 'lib_main', blur: BLUR, cam: 'zoom', speaker: 'marcus', actors: [MCU('marcus', 960, { expr: 'smirk', face: { brows: 'smirk', mouth: 'flat' } })] });
  shot('"No."', { bg: 'lib_main', blur: BLUR, cam: 'still', speaker: 'cody', actors: [MCU('cody', 960, { expr: 'awkward' })] });
  shot('"Did you ask her?"', { bg: 'lib_main', blur: BLUR, cam: 'still', speaker: 'marcus', actors: [MCU('marcus', 960, { expr: 'glare' })] });
  shot('"No." Marcus', { bg: 'lib_main', blur: BLUR, cam: 'still', speaker: 'cody', actors: [MCU('cody', 960, { expr: 'nervous', sweat: 1 })] });
  shot('Marcus closes his eyes', { bg: 'lib_main', blur: BLUR, cam: 'pushIn', actors: [MCU('marcus', 960, { expr: 'sad', face: { eyes: 'closed' }, armR: 'face' })] });
  shot('"Cody. You have a', { bg: 'lib_main', blur: BLUR, cam: 'pushIn', speaker: 'marcus', actors: [CU('marcus', 960, { expr: 'stern', armR: 'pointUp', k: [['You have a window', { armL: 'pointUp' }], ['And you\'re getting', { expr: 'angry', armR: 'point', armL: 'hip' }]] }, 2.3)] });

  // ================= Lily comes over =================
  shot('That night, someone knocks', { bg: 'cb_wide_closed', cam: 'slow', ...N, fadeIn: 0.3, actors: [A('cody', { w: [-4.2, 5.2, 3.0], legs: 'sit', expr: 'sad', k: [['knocks', { expr: 'surprised', marks: ['excl'] }]] })], sfx: [['knock', 'knocks', 0.8]] });
  shot('Your mom answers', { bg: 'cb_door_night', cam: 'still', ...N, actors: [], sfx: [['door', 0.2, 0.4]] });
  shot('Then you hear her', { bg: 'cb_door_night', cam: 'pushIn', ...N, actors: [], sfx: [] });
  shot('"Cody! Lily\'s here!"', { bg: 'cb_wide_closed', blur: BLUR, cam: 'zoom', ...N, shake: [0.4, 1.2, 10], actors: [CU('cody', 960, { expr: 'shocked', marks: ['excl'], armL: 'headTop' }, 2.4)] });
  shot('Then, even louder, loud', { bg: 'yard_night', cam: 'slow', ...N, shake: [1.6, 3.4, 18], actors: [], ui: [{ type: 'label', text: '"SHE LOOKS VERY PRETTY!"', at: 'She looks very', y: 150, color: '#ffd1e8' }] });
  shot('"Mom!"', { bg: 'cb_wide_closed', blur: BLUR, cam: 'zoom', ...N, speaker: 'cody', shake: [0, 0.6, 14], actors: [CU('cody', 960, { expr: 'embarrassed', blush: 1, armL: 'headTop', armR: 'headTop' }, 2.4)] });
  shot('Lily walks into your', { bg: 'cb_door_night', cam: 'still', ...N, actors: [A('lily', { w: [-5.15, 3.2, 3.0], expr: 'neutral', k: [[0.2, { w: [-4.7, 4.0, 3.0], walk: true, dur: 1.4 }]] })], sfx: [['door', 0, 0.4]] });
  shot('She looks at the', { bg: 'cb_door_night', blur: BLUR, cam: 'still', ...N, actors: [MCU('lily', 960, { expr: 'bored', yaw: 0.5, look: [1, 0], k: [['Then at you', { yaw: 0, look: [0, 0], expr: 'glare' }]] })] });
  shot('"So you\'re alive."', { bg: 'cb_door_night', blur: BLUR, cam: 'pushIn', ...N, speaker: 'lily', actors: [MCU('lily', 960, { expr: 'bored', face: { eyes: 'half' } })] });
  shot('"Mostly."', { bg: 'cb_wide_closed', blur: BLUR, cam: 'still', ...N, speaker: 'cody', actors: [MCU('cody', 960, { expr: 'awkward', armR: 'headBack' })] });
  shot('She crosses her arms', { bg: 'cb_door_night', blur: BLUR, cam: 'pushIn', ...N, speaker: 'lily', actors: [MCU('lily', 960, { expr: 'angry', armL: 'cross', armR: 'cross' })] });
  shot('"I haven\'t been ignoring', { bg: 'cb_wide_closed', blur: BLUR, cam: 'still', ...N, speaker: 'cody', actors: [MCU('cody', 960, { expr: 'nervous', armL: 'shrug', armR: 'shrug' })] });
  shot('"Yesterday you took the', { bg: 'cb_door_night', blur: BLUR, cam: 'pushIn', ...N, speaker: 'lily', actors: [MCU('lily', 960, { expr: 'glare', armL: 'cross', armR: 'cross', k: [['I watched you', { armR: 'pointFwd' }]] })], ui: [{ type: 'label', text: '🏐', at: 'volleyball', y: 150, size: 90 }] });
  shot('"Okay. Fair."', { bg: 'cb_wide_closed', blur: BLUR, cam: 'still', ...N, speaker: 'cody', actors: [MCU('cody', 960, { expr: 'awkward', sweat: 1 })] });
  shot('You take a breath', { bg: 'cb_wide_closed', blur: BLUR, cam: 'pushIn', ...N, speaker: 'cody', actors: [MCU('cody', 960, { expr: 'sad', face: { eyes: 'closed' }, k: [['I saw you', { expr: 'sad' }]] })] });
  shot('She stares at you', { bg: 'cb_door_night', blur: BLUR, cam: 'zoom', ...N, speaker: 'lily', actors: [MCU('lily', 960, { expr: 'surprised', armL: 'cross', armR: 'cross', k: [['That\'s it', { expr: 'bored', face: { eyes: 'blank' } }]] })] });
  shot('"He asked you to', { bg: 'cb_wide_closed', blur: BLUR, cam: 'still', ...N, speaker: 'cody', actors: [MCU('cody', 960, { expr: 'sad' })] });
  shot('"Yeah. He did."', { bg: 'cb_door_night', blur: BLUR, cam: 'still', ...N, speaker: 'lily', actors: [MCU('lily', 960, { expr: 'neutral' })] });
  shot('Your stomach drops', { bg: 'cb_wide_closed', blur: BLUR, cam: 'down', ...N, actors: [CU('cody', 960, { expr: 'dead', marks: ['soul'] }, 2.3)], sfx: [['fall', 0, 0.5]] });
  shot('"And I said no."', { bg: 'cb_door_night', blur: BLUR, cam: 'pushIn', ...N, speaker: 'lily', actors: [MCU('lily', 960, { expr: 'smirk' })] });
  shot('You blink', { bg: 'cb_wide_closed', blur: BLUR, cam: 'zoom', ...N, speaker: 'cody', actors: [CU('cody', 960, { expr: 'surprised', blink: 0, k: [[0.15, { blink: 1 }], [0.3, { blink: 0 }], ['You said no', { expr: 'shocked', marks: ['excl'] }]] }, 2.4)] });
  shot('"The flower was how', { bg: 'cb_door_night', blur: BLUR, cam: 'pushIn', ...N, speaker: 'lily', actors: [MCU('lily', 960, { expr: 'neutral', armR: 'shrug', k: [['The hug was', { expr: 'sad' }], ['sad puppy', { expr: 'giggle' }], ['He was actually', { expr: 'smile' }]] })], ui: [{ type: 'label', text: '🐶', at: 'sad puppy', until: 'He was actually', y: 150, size: 90 }] });
  shot('"Why did you say', { bg: 'cb_wide_closed', blur: BLUR, cam: 'still', ...N, speaker: 'cody', actors: [MCU('cody', 960, { expr: 'think' })] });
  shot('She looks at you', { bg: 'cb_door_night', blur: BLUR, cam: [[1.0, .5, .5], [1.2, .5, .42]], ...N, speaker: 'lily', actors: [CU('lily', 960, { expr: 'softSmile', blush: 0.6 }, 2.4)] });
  shot('"Who?"', { bg: 'cb_wide_closed', blur: BLUR, cam: 'zoom', ...N, speaker: 'cody', actors: [CU('cody', 960, { expr: 'blank', marks: ['question'] }, 2.4)], sfx: [['record', 0, 0.45]] });
  shot('groans. Like', { bg: 'cb_door_night', blur: BLUR, cam: 'still', ...N, speaker: 'lily', shake: [0.2, 1.6, 6], actors: [MCU('lily', 960, { expr: 'cry', armL: 'face', armR: 'face', lean: -0.08 })] });
  shot('"Oh my God, Red."', { bg: 'cb_door_night', blur: BLUR, cam: 'pushIn', ...N, speaker: 'lily', actors: [MCU('lily', 960, { expr: 'angry', armR: 'face', marks: ['vein'] })] });
  shot('She walks to the', { bg: 'cb_door_night', cam: 'still', ...N, actors: [A('lily', { w: [-4.7, 4.0, 3.0], back: true, k: [[0.1, { w: [-5.15, 3.3, 3.0], walk: true, dur: 1.2 }], ['then stops', { back: false, yaw: 0.3 }]] })] });
  shot('"For someone smart enough', { bg: 'cb_door_night', blur: BLUR, cam: 'pushIn', ...N, speaker: 'lily', actors: [MCU('lily', 960, { expr: 'tease', armL: 'hip' })] });
  shot('And she leaves', { bg: 'cb_door_night', cam: 'still', ...N, actors: [], sfx: [['door', 0, 0.6]] });

  // ================= Loading... =================
  shot('You stand there in', { bg: 'cb_wide_closed', cam: 'slow', ...N, actors: [A('cody', { w: [-3.5, 4.6, 3.0], expr: 'blank' })], sfx: [['crickets', 0.2, 0.5]] });
  shot('Then, slowly, very slowly', { glitch: [0.6, 0.5], bg: 'cb_wide_closed', blur: BLUR, cam: 'pushIn', ...N, actors: [CU('cody', 960, { expr: 'blank' }, 2.4)], ui: [{ type: 'loading', text: 'BRAIN LOADING...', p0: 0, p1: 1 }] });
  shot('"Oh.', { bg: 'cb_wide_closed', blur: BLUR, cam: 'zoom', ...N, speaker: 'cody', shake: [0.5, 1.4, 16], actors: [ECU('cody', 960, { expr: 'surprised', k: [['OH', { expr: 'shocked', marks: ['excl', 'shock'] }]] })], sfx: [['ding', 0.1, 0.6]] });
  shot('You call Marcus immediately', { bg: 'cb_wide_closed', blur: BLUR, cam: 'still', ...N, speaker: 'cody', actors: [MCU('cody', 960, { expr: 'panic', armL: 'ear', propL: 'phone' })], ui: [{ type: 'call', name: 'Marcus', color: '#1f9e8f', sub: 'connected' }] });
  shot('A long silence', { bg: 'mr_main', blur: 4, cam: 'still', actors: [MCU('marcus', 960, { expr: 'blank', armL: 'ear', propL: 'phone' })], sfx: [['crickets', 0, 0.4]] });
  shot('"Bro. What?', { bg: 'mr_main', blur: 4, cam: 'pushIn', speaker: 'marcus', actors: [MCU('marcus', 960, { expr: 'surprised', armL: 'ear', propL: 'phone', k: [['It\'s you', { expr: 'angry', armR: 'pointFwd' }], ['How are you', { expr: 'cry', armR: 'face' }]] })] });
  shot('You\'re a loading screen', { glitch: [0.5, 0.35], bg: 'mr_main', blur: 4, cam: 'zoom', speaker: 'marcus', actors: [CU('marcus', 960, { expr: 'glare', armL: 'ear', propL: 'phone' }, 2.4)], ui: [{ type: 'loading', text: 'CODY.EXE', p0: 0.1, p1: 0.14 }] });

  // ================= Pizza boxes =================
  shot('You look at the', { bg: 'cb_floor_night', blur: 5, cam: 'pushIn', ...N, actors: [], props: [{ type: 'signFloor', x: 960, y: 560, s: 2.2, text: 'WILL YOU GO TO\nTHE FORMAL\nWITH ME?', crush: true }] });
  shot('It\'s not enough', { bg: 'cb_wide_closed', blur: BLUR, cam: 'pushIn', ...N, actors: [CU('cody', 960, { expr: 'determined', armR: 'fist' }, 2.3)] });
  shot('So the next day', { bg: 'cb_wide_day', cam: 'still', actors: [A('cody', { w: [-3.5, 4.6, 3.0], expr: 'determined', armL: 'hold', armR: 'hold' })], props: [{ type: 'stack', x: 1060, y: 720, s: 1.0, n: 9 }], sfx: [['pop', 0.4, 0.4], ['pop', 0.8, 0.4]] });
  shot('Your mom walks in', { bg: 'cb_door_day', cam: 'still', actors: [A('mom', { w: [-5.15, 3.4, 3.0], expr: 'surprised' })], props: [{ type: 'stack', x: 1300, y: 900, s: 1.3, n: 14 }], sfx: [['door', 0, 0.5]] });
  shot('"Cody, why are there', { bg: 'cb_door_day', blur: BLUR, cam: 'pushIn', speaker: 'mom', actors: [MCU('mom', 960, { expr: 'surprised', armL: 'hip', armR: 'point' })] });
  shot('"Some of them are', { bg: 'cb_wide_day', blur: BLUR, cam: 'still', speaker: 'cody', actors: [MCU('cody', 960, { expr: 'awkward', armR: 'headBack', sweat: 1 })] });

  // ================= Friday: the pizza box confession =================
  shot('Friday night', { bg: 'yard_night', cam: 'pushIn', ...N, fadeIn: 0.3, ui: [{ type: 'clock', text: 'FRIDAY 10:00 PM' }], actors: [] });
  shot('Her light turns on', { bg: 'lw_close_off', cam: 'still', ...N, actors: [], props: [], sfx: [['click', 0.1, 0.5]] });
  shot('And for the first', { bg: 'cb_window_night', cam: 'pushIn', ...N, actors: [A('cody', { w: [-3.0, 4.7, 3.0], back: true, armL: 'reach', armR: 'reach' })], sfx: [['swish', 0.4, 0.7]], flash: 0.2 });
  shot('Lily\'s there', { bg: 'lw_close_night', cam: 'pushIn', ...N, actors: [LW({ outfit: null, expr: 'bored', armL: 'cross', armR: 'cross', k: [['Waiting', { expr: 'glare' }]] })] });
  shot('You hold up the', { bg: 'cw_close_night', cam: 'pushIn', ...N, actors: [CW({ expr: 'awkward', ...SIGN('HI', 'pizza', 180, 120) })], sfx: [['pop', 0.1, 0.4]] });
  shot('She tilts her head', { bg: 'lw_close_night', cam: 'still', ...N, actors: [LW({ outfit: null, expr: 'bored', armL: 'cross', armR: 'cross', tilt: 0.22 })] });
  shot('Second box', { bg: 'cw_close_night', cam: 'pushIn', ...N, actors: [CW({ expr: 'sad', ...SIGN('SORRY I CLOSED\nMY CURTAINS', 'pizza', 190, 120) })], sfx: [['pop', 0.1, 0.4]] });
  shot('Third box', { bg: 'cw_close_night', cam: 'still', ...N, actors: [CW({ expr: 'embarrassed', ...SIGN("I'M AN\nIDIOT", 'pizza', 180, 120) })], sfx: [['pop', 0.1, 0.4]] });
  shot('Fourth box', { bg: 'cw_close_night', cam: 'pushIn', ...N, actors: [CW({ expr: 'awkward', ...SIGN("MARCUS SAYS I'M\nA LOADING SCREEN\nWITH LEGS", 'pizza', 200, 124) })], sfx: [['pop', 0.1, 0.4]] });
  shot('Fifth box', { bg: 'cw_close_night', cam: 'still', ...N, actors: [CW({ expr: 'smile', ...SIGN("HE'S RIGHT", 'pizza', 180, 120) })], sfx: [['pop', 0.1, 0.4]] });
  shot('She\'s smiling now', { bg: 'lw_close_night', cam: 'pushIn', ...N, actors: [LW({ outfit: null, expr: 'pout', face: { mouth: 'smile' }, blush: 0.5, armL: 'cross', armR: 'cross' })] });
  shot('Sixth box', { bg: 'cw_close_night', cam: 'pushIn', ...N, actors: [CW({ expr: 'grin', ...SIGN("ALSO I DON'T HATE\nPINEAPPLE PIZZA.\nI LOVE IT.\nSORRY I LIED.", 'pizza', 210, 140) })], sfx: [['pop', 0.1, 0.4]] });
  shot('She laughs so hard', { bg: 'lw_close_night', cam: 'still', ...N, shake: [0, 2.0, 4], actors: [LW({ outfit: null, expr: 'laugh', armL: 'reach', armR: 'front', lean: -0.12, shiver: 1 })], sfx: [['laugh_girl', 0.1, 0.45]] });
  shot('Seventh box', { glitch: false, bg: 'cw_close_night', cam: [[1.0, .5, .5], [1.18, .5, .45]], ...N, actors: [CW({ expr: 'softSmile', blush: 0.8, ...SIGN("I'VE LIKED YOU\nSINCE THE\nEIGHTH GRADE", 'pizza', 200, 124) })], sfx: [['heartbeat', 0.2, 0.5]] });
  shot('She stops laughing', { glitch: false, bg: 'lw_close_night', cam: 'zoom', ...N, actors: [LW({ outfit: null, expr: 'surprised', face: { mouth: 'small' }, blush: 0.9, armL: 'front', armR: 'front' })] });
  shot('Eighth box', { bg: 'cw_close_night', cam: [[1.05, .5, .48], [1.3, .5, .44]], ...N, actors: [CW({ expr: 'nervous', blush: 0.7, ...SIGN('WILL YOU GO\nTO THE FORMAL\nWITH ME?', 'pizza', 200, 124) })], sfx: [['heartbeat', 0, 0.6]] });

  // ================= The dance =================
  shot('And then you put', { bg: 'cw_close_night', cam: 'still', ...N, actors: [CW({ expr: 'determined', armL: 'phoneLook', propL: 'phone' })], sfx: [['click', 'press play', 0.5]] });
  shot('The music starts blasting', { bg: 'cb_wide_night', cam: 'pushIn', ...N, shake: [0, 1.2, 8], actors: [A('cody', { w: [-3.4, 4.7, 3.0], expr: 'happy', dance: 1, armR: 'cheer', armL: 'cheer', marks: ['music'] }), A('marcus', { w: [-4.55, 5.2, 3.0], legs: 'sit', expr: 'surprised', armR: 'phoneLook', propR: 'phone' })], sfx: [['whoosh', 0, 0.5]] });
  shot('You pick up the', { bg: 'cb_wide_night', blur: BLUR, cam: 'pushIn', ...N, actors: [MCU('cody', 960, { expr: 'grin', armR: 'mic', propR: 'brush', marks: ['sparkle'] })] });
  shot('and you dance', { bg: 'cw_close_night', cam: 'still', ...N, actors: [CW({ expr: 'laugh', dance: 1.2, armR: 'mic', propR: 'brush', armL: 'cheer', marks: ['music'] })] });
  shot('In front of the', { bg: 'cw_wide_night', cam: 'pushIn', ...N, actors: [CW({ expr: 'happy', dance: 1.2, armR: 'mic', propR: 'brush', armL: 'upBoth', marks: ['music'] })] });
  shot('In front of Lily', { bg: 'lw_close_night', cam: 'pushIn', ...N, actors: [LW({ outfit: null, expr: 'surprised', armL: 'mouth', armR: 'mouth', blush: 0.6 })] });
  shot('You hit the high', { bg: 'cw_close_night', cam: 'zoom', ...N, shake: [0.2, 1.4, 10], actors: [CW({ expr: 'shocked', face: { eyes: 'squeeze' }, armR: 'mic', propR: 'brush', armL: 'up', tilt: -0.15, marks: ['music', 'pop'] })], sfx: [['sparkle', 0.1, 0.5]] });
  shot('You spin', { bg: 'cw_close_night', cam: 'still', ...N, actors: [CW({ expr: 'happy', armR: 'mic', propR: 'brush', armL: 'up', k: [[0.12, { back: true }], [0.3, { flip: -1, back: false }], [0.48, { flip: 1 }]] })], sfx: [['whoosh', 0, 0.6]] });
  shot('You point right at', { bg: 'cw_close_night', cam: [[1.05, .5, .48], [1.25, .5, .45]], ...N, actors: [CW({ expr: 'grin', armR: 'pointFwd', armL: 'mic', propL: 'brush', marks: ['sparkle'] })] });
  shot('This time, you\'re wearing', { bg: 'cb_wide_night', cam: 'down', ...N, actors: [A('cody', { w: [-3.4, 4.7, 3.0], expr: 'smirk', armR: 'mic', propR: 'brush', armL: 'hip', dance: 0.6 })], ui: [{ type: 'label', text: '✔ PANTS', at: 'wearing pants', y: 140, color: '#7cf0a8' }], sfx: [['ding', 'wearing pants', 0.5]] });
  shot('Behind you, Marcus is', { bg: 'cb_wide_night', cam: [[1.1, .45, .5], [1.25, .4, .5]], ...N, actors: [A('marcus', { w: [-4.55, 5.2, 3.0], legs: 'sit', expr: 'laugh', armR: 'phoneLook', propR: 'phone', armL: 'cheer', hop: 1 }), A('cody', { w: [-3.4, 4.7, 3.0], expr: 'happy', dance: 1, armR: 'mic', propR: 'brush', armL: 'cheer' })], ui: [{ type: 'label', text: '🔴 REC', y: 140, color: '#ff5a5a' }], sfx: [['scream', 0.6, 0.3]] });
  shot('Downstairs, your mom opens', { bg: 'cb_door_night', cam: 'still', ...N, actors: [A('mom', { w: [-5.15, 3.2, 3.0], expr: 'surprised', k: [['sees what\'s happening', { expr: 'blank' }], ['and quietly closes', { expr: 'closed', alpha: 0, dur: 1.2 }]] })], sfx: [['door', 0, 0.4], ['door', 'closes it again', 0.4]] });

  shot('Across the yard, Lily', { bg: 'lw_close_night', cam: 'pushIn', ...N, actors: [LW({ outfit: null, expr: 'happy', face: { mouth: 'small' }, armL: 'mouth', armR: 'mouth', blush: 0.8 })] });
  shot('She\'s laughing or crying', { bg: 'lw_close_night', cam: 'zoom', ...N, actors: [LW({ outfit: null, expr: 'cry', face: { eyes: 'happy' }, armL: 'mouth', armR: 'mouth', blush: 1, shiver: 1 })] });
  shot('She grabs her whiteboard', { bg: 'lw_close_night', cam: 'still', ...N, actors: [LW({ outfit: null, expr: 'happy', armR: 'write', propR: 'marker', armL: 'holdHigh', sign: { kind: 'whiteboard', text: '', w: 176, h: 112 } })], sfx: [['marker', 0.4, 0.5]] });
  shot('"YES."', { bg: 'lw_close_night', cam: [[1.05, .5, .46], [1.35, .5, .44]], ...N, flash: 0.15, actors: [LW({ outfit: null, expr: 'happy', marks: ['heart'], ...SIGN('YES!', 'whiteboard', 176, 112, { fs: 52 }) })], sfx: [['sparkle', 0, 0.7], ['cheer', 0.1, 0.25]] });
  shot('writes again', { bg: 'lw_close_night', cam: 'pushIn', ...N, actors: [LW({ outfit: null, expr: 'tease', ...SIGN('TOOK YOU\nLONG ENOUGH,\nRED.', 'whiteboard', 190, 124) })] });
  shot('You throw the hairbrush', { bg: 'cb_wide_night', cam: 'still', ...N, actors: [A('cody', { w: [-3.4, 4.7, 3.0], expr: 'laugh', armR: 'up', armL: 'cheer' }), A('marcus', { w: [-4.55, 5.2, 3.0], legs: 'sit', expr: 'laugh', armR: 'phoneLook', propR: 'phone', k: [['smacks Marcus', { expr: 'squint', marks: ['stars'], lean: -0.3, dur: 0.15 }]] })],
    props: [{ type: 'fly', x: 0, y: 0, s: 1.4, p0: [1180, 380], p1: [960, 80], f0: 0.2, f1: 0.9, arc: 60 }, { type: 'fly', x: 0, y: 0, s: 1.4, p0: [960, 80], p1: [700, 470], f0: 0.9, f1: 1.6, arc: -30, at: 0.9 }], shake: [1.55, 2.2, 12], sfx: [['whoosh', 0.2, 0.5], ['clang', 'ceiling fan', 0.6], ['bonk', 'smacks Marcus', 0.8]] });
  shot('Totally worth it', { bg: 'cb_wide_night', blur: BLUR, cam: 'pushIn', ...N, actors: [CU('cody', 960, { expr: 'happy', marks: ['sparkle'], armR: 'fist' }, 2.4)] });

  shot('Then another light turns', { bg: 'pw_close_night', cam: 'pushIn', ...N, actors: [], under: [Object.assign({ at: 0.45, fade: 0.15 }, PWGLOW)], props: [{ type: 'dark', x: 0, y: 0, a: 0.75, until: 0.45 }], sfx: [['click', 0.45, 0.6]] });
  shot('Mr. Parker. In his', { bg: 'pw_close_night', under: [PWGLOW], cam: 'pushIn', ...N, actors: [PW({ expr: 'stern', ...SIGN('', 'whiteboard', 170, 112) })], sfx: [['boom', 0, 0.4]] });
  shot('"Home by 11."', { bg: 'pw_close_night', under: [PWGLOW], cam: [[1.05, .5, .5], [1.25, .5, .5]], ...N, actors: [PW({ expr: 'stern', ...SIGN('HOME\nBY 11.', 'whiteboard', 170, 112) })] });
  shot('He erases it, writes', { bg: 'pw_close_night', under: [PWGLOW], cam: 'zoom', ...N, actors: [PW({ expr: 'glare', ...SIGN('HMM.', 'whiteboard', 170, 112, { fs: 46 }) })] });
  shot('But this time, you\'re', { bg: 'pw_close_night', under: [PWGLOW], cam: [[1.2, .5, .5], [1.5, .5, .48]], ...N, actors: [PW({ expr: 'smile', face: { eyes: 'closed', mouth: 'smile' }, ...SIGN('HMM.', 'whiteboard', 170, 112, { fs: 46 }) })], sfx: [['sparkle', 0.4, 0.4]] });

  // ================= The formal =================
  shot('The night of the', { bg: 'cb_wide_night', cam: 'pushIn', ...N, fadeIn: 0.3, flash: 0.1, actors: [A('cody', { w: [-3.5, 4.6, 3.0], outfit: 'suit', expr: 'smirk', armR: 'hip', marks: ['sparkle'] })], ui: [{ type: 'label', text: 'FORMAL NIGHT', y: 130, color: '#c9b6ff' }] });
  shot('You even comb your', { bg: 'cb_wide_night', blur: BLUR, cam: 'pushIn', ...N, actors: [MCU('cody', 960, { outfit: 'suit', expr: 'smile', armR: 'hip', marks: ['sparkle'] })], ui: [{ type: 'label', text: 'LAST TIME: PICTURE DAY', at: 'picture day', y: 140 }] });
  shot('And you wear a', { bg: 'cb_wide_night', blur: BLUR, cam: [[1.0, .5, .5], [1.15, .5, .62]], ...N, actors: [MCU('cody', 960, { outfit: 'suit', expr: 'grin', armR: 'chin' })] });
  shot('When she opens her', { bg: 'porch_night', cam: 'pushIn', ...N, actors: [A('lily', { w: [8.5, -0.5, 0.45], outfit: 'dress', expr: 'smile', marks: ['sparkle'] }), A('cody', { w: [7.9, -1.9, 0.45], outfit: 'suit', back: true })], sfx: [['door', 0, 0.4], ['sparkle', 0.5, 0.6]] });
  shot('your brain completely shuts', { glitch: [0.2, 0.4], bg: 'porch_night', blur: BLUR, cam: 'zoom', ...N, actors: [CU('cody', 960, { outfit: 'suit', expr: 'blank', blush: 1 }, 2.4)], ui: [{ type: 'loading', text: 'BRAIN.EXE STOPPED', p0: 0.0, p1: 0.0 }] });
  shot('Dark green dress', { bg: 'porch_night', blur: BLUR, cam: [[1.0, .5, .62], [1.1, .5, .5]], ...N, tint: 'rgba(255,220,180,0.25)', actors: [MCU('lily', 960, { outfit: 'dress', expr: 'softSmile', marks: ['sparkle'] })] });
  shot('A tiny silver necklace', { bg: 'porch_night', blur: BLUR, cam: 'zoom', ...N, actors: [CU('lily', 960, { outfit: 'dress', expr: 'softSmile', blush: 0.5, marks: ['sparkle'] }, 2.6)], sfx: [['ding', 0.2, 0.5]] });
  shot('"Wow."', { bg: 'porch_night', blur: BLUR, cam: 'still', ...N, speaker: 'cody', actors: [CU('cody', 960, { outfit: 'suit', expr: 'love', blush: 1 }, 2.4)] });
  shot('smiles. "Wow', { bg: 'porch_night', blur: BLUR, cam: 'pushIn', ...N, speaker: 'lily', actors: [CU('lily', 960, { outfit: 'dress', expr: 'tease', blush: 0.4 }, 2.4)] });
  shot('From somewhere inside the', { bg: 'porch_night', cam: 'zoom', ...N, dim: 0.2, actors: [A('lily', { w: [8.5, -0.9, 0.45], outfit: 'dress', expr: 'awkward', yaw: 0.4 }), A('cody', { w: [7.9, -1.9, 0.45], outfit: 'suit', expr: 'panic', sweat: 1 })], ui: [{ type: 'label', text: '"11."', at: '11', y: 150, color: '#ff8a8a' }], sfx: [['boom', '11', 0.5]] });
  shot('"Yes, sir."', { bg: 'porch_night', blur: BLUR, cam: 'still', ...N, speaker: 'cody', actors: [MCU('cody', 960, { outfit: 'suit', expr: 'nervous', sweat: 1 })], ui: [{ type: 'label', text: '"HMM."', at: 'Hmm', y: 150, color: '#ff8a8a' }] });

  shot('At the dance, you', { bg: 'gym_wide', cam: 'pushIn', particles: { color: '255,220,255', alpha: 0.8, bokeh: '255,170,230' },
    actors: [A('lily', { w: [0.9, 8.0, 0], outfit: 'dress', expr: 'smile', armL: 'reach', armR: 'reach' }), A('cody', { w: [0.2, 8.0, 0], outfit: 'suit', expr: 'nervous', armL: 'reach', armR: 'reach', flip: -1 }),
      A('x10', { w: [-4, 13, 0], dance: 0.5 }), A('x11', { w: [5, 14, 0], dance: 0.5 }), A('x12', { w: [-1, 16, 0], dance: 0.5 })] });
  shot('You are terrible at', { bg: 'gym_dance', cam: 'still', particles: { color: '255,220,255', alpha: 0.8, bokeh: '255,170,230' }, actors: [A('lily', { w: [0.9, 7.2, 0], outfit: 'dress', expr: 'smile', armL: 'reach', armR: 'reach', bob: 0 }), A('cody', { w: [0.3, 7.2, 0], outfit: 'suit', expr: 'nervous', armL: 'reach', armR: 'reach', flip: -1, sweat: 1, hop: 1 })] });
  shot('You step on her', { bg: 'gym_dance', cam: 'zoom', particles: { color: '255,220,255', alpha: 0.8 }, shake: [0.2, 0.5, 10],
    actors: [A('lily', { w: [0.9, 7.2, 0], outfit: 'dress', expr: 'smile', armL: 'reach', armR: 'reach', k: [[0.2, { expr: 'squint', marks: ['pop'] }], ['Then a third', { expr: 'glare', marks: ['vein'] }]] }), A('cody', { w: [0.35, 7.2, 0], outfit: 'suit', expr: 'nervous', armL: 'reach', armR: 'reach', flip: -1, sweat: 1 })],
    ui: [{ type: 'label', text: 'x2', at: 'twice', until: 'Then a third', y: 150 }, { type: 'label', text: 'x3', at: 'third time', y: 150, color: '#ff6b6b' }], sfx: [['stomp', 0.25, 0.6], ['stomp', 0.8, 0.6], ['stomp', 'third time', 0.7]] });
  shot('She laughs', { bg: 'gym_dance', blur: BLUR, cam: 'pushIn', speaker: 'lily', particles: { color: '255,220,255', alpha: 0.8 }, actors: [MCU('lily', 960, { outfit: 'dress', expr: 'giggle', k: [['You were way', { expr: 'tease' }]] })] });
  shot('"I can go get', { bg: 'gym_dance', blur: BLUR, cam: 'still', speaker: 'cody', particles: { color: '255,220,255', alpha: 0.8 }, actors: [MCU('cody', 960, { outfit: 'suit', expr: 'grin', armR: 'pointUp' })] });
  shot('"Please don\'t."', { bg: 'gym_dance', blur: BLUR, cam: 'zoom', speaker: 'lily', particles: { color: '255,220,255', alpha: 0.8 }, actors: [MCU('lily', 960, { outfit: 'dress', expr: 'laugh', armL: 'face' })] });
  shot('Across the room, Jake', { bg: 'gym_dance', cam: [[1.1, .38, .5], [1.2, .36, .5]], particles: { color: '255,220,255', alpha: 0.8 }, actors: [A('jake', { w: [-2.4, 11.5, 0], outfit: { top: { type: 'suit', color: '#2b4a3a' }, bottom: { type: 'jeans', color: '#2b4a3a' } }, expr: 'happy', dance: 0.5 }), A('soccerGirl', { w: [-1.7, 11.5, 0], expr: 'happy', dance: 0.5 })] });
  shot('He catches your eye', { bg: 'gym_dance', blur: BLUR, cam: 'pushIn', particles: { color: '255,220,255', alpha: 0.8 }, actors: [MCU('jake', 960, { outfit: { top: { type: 'suit', color: '#2b4a3a' } }, expr: 'grin', armR: 'fist', marks: ['sparkle'] })], sfx: [['ding', 'thumbs up', 0.5]] });
  shot('Turns out Jake is', { bg: 'gym_dance', blur: BLUR, cam: 'still', particles: { color: '255,220,255', alpha: 0.8 }, actors: [MCU('cody', 960, { outfit: 'suit', expr: 'pout', marks: ['scribble'] })] });
  shot('You really wanted to', { bg: 'gym_dance', blur: BLUR, cam: 'zoom', particles: { color: '255,220,255', alpha: 0.8 }, actors: [CU('cody', 960, { outfit: 'suit', expr: 'angry', marks: ['vein'] }, 2.4)] });
  const PHONE_MSGS = [['Bro, how\'s it', 'them', "Bro, how's it going?"], ['Did you step', 'them', 'Did you step on her yet?'], ['Three times', 'me', 'Three times.'], ['Rookie numbers', 'them', 'Rookie numbers'], ['Wait no', 'them', 'Wait no.'], ['That\'s bad', 'them', "That's bad."], ['That\'s really bad', 'them', "That's REALLY bad."]];
  for (const m of PHONE_MSGS) m[0] = { abs: E.cue(m[0], last) };
  const GP = { color: '255,220,255', alpha: 0.8, bokeh: '255,170,230' };
  shot('Your phone buzzes', { bg: 'gym_dance', blur: 10, cam: 'still', particles: GP, actors: [],
    ui: [{ type: 'phone', name: 'Marcus', color: '#1f9e8f', msgs: PHONE_MSGS }],
    sfx: [['buzz', 0, 0.6], ['ding', 'Did you step', 0.4]] });
  shot('You text back', { bg: 'gym_dance', blur: BLUR, cam: 'pushIn', particles: GP, actors: [MCU('cody', 560, { outfit: 'suit', expr: 'awkward', armL: 'phoneLook', propL: 'phone', sweat: 1 })],
    ui: [{ type: 'phone', name: 'Marcus', color: '#1f9e8f', msgs: PHONE_MSGS, dx: 330 }], sfx: [['whoosh', 'Three times', 0.3], ['ding', 'Rookie numbers', 0.4]] });
  shot('Then a second later', { bg: 'gym_dance', blur: BLUR, cam: 'zoom', particles: GP, actors: [MCU('cody', 560, { outfit: 'suit', expr: 'dead', armL: 'phoneLook', propL: 'phone', marks: ['gloom'] })],
    ui: [{ type: 'phone', name: 'Marcus', color: '#1f9e8f', msgs: PHONE_MSGS, dx: 330 }], sfx: [['ding', 'Wait no', 0.4], ['ding', 'really bad', 0.4]] });

  shot('Later, you step outside', { bg: 'lot_night', cam: 'pushIn', ...N, actors: [A('lily', { w: [2.4, -4.0, 0], outfit: 'dress', expr: 'nervous', armL: 'cross', armR: 'cross', shiver: 1, marks: ['cold'] }), A('cody', { w: [1.5, -4.2, 0], outfit: 'suit', expr: 'neutral', yaw: 0.3 })], sfx: [['wind', 0, 0.5]] });
  shot('Lily shivers', { bg: 'lot_night', blur: BLUR, cam: 'still', ...N, actors: [MCU('lily', 960, { outfit: 'dress', expr: 'nervous', armL: 'cross', armR: 'cross', shiver: 1.5, marks: ['cold'] })] });
  shot('so you jog to', { bg: 'lot_night', cam: 'still', ...N, actors: [A('cody', { w: [1.6, -4.2, 0], outfit: 'suit', expr: 'determined', k: [[0.1, { w: [5.6, -2.6, 0], walk: true, dur: 1.3 }], [1.6, { w: [2.0, -4.0, 0], walk: true, dur: 1.2, propR: 'hoodie', armR: 'hold' }]] }), A('lily', { w: [2.8, -4.0, 0], outfit: 'dress', expr: 'nervous', armL: 'cross', armR: 'cross', shiver: 1 })] });
  shot('because obviously you brought', { bg: 'lot_night', blur: BLUR, cam: 'pushIn', ...N, actors: [MCU('cody', 960, { outfit: 'suit', expr: 'grin', armR: 'hold', propR: 'hoodie', marks: ['sparkle'] })] });
  shot('She pulls it on', { bg: 'lot_night', cam: 'pushIn', ...N, actors: [A('lily', { w: [2.6, -4.0, 0], outfit: 'redHoodieDress', expr: 'happy', blush: 0.5 }), A('cody', { w: [1.7, -4.2, 0], outfit: 'suit', expr: 'smile', yaw: 0.3 })], sfx: [['swish', 0, 0.4]] });
  shot('It\'s way too big', { bg: 'lot_night', blur: BLUR, cam: 'still', ...N, actors: [MCU('lily', 960, { outfit: 'redHoodieDress', expr: 'giggle', armL: 'cheek', armR: 'cheek' })] });
  shot('The sleeves swallow her', { bg: 'lot_night', blur: BLUR, cam: [[1.0, .5, .5], [1.12, .5, .6]], ...N, actors: [MCU('lily', 960, { outfit: 'redHoodieDress', expr: 'happy', armL: 'waveSmall', armR: 'wave' })] });
  shot('She looks ridiculous', { bg: 'lot_night', blur: BLUR, cam: 'still', ...N, actors: [MCU('lily', 960, { outfit: 'redHoodieDress', expr: 'pout', armL: 'cross', armR: 'cross' })] });
  shot('She looks perfect', { glitch: false, bg: 'lot_night', blur: BLUR, cam: 'zoom', ...N, tint: 'rgba(255,200,220,0.3)', actors: [CU('lily', 960, { outfit: 'redHoodieDress', expr: 'softSmile', blush: 0.8, marks: ['sparkle'] }, 2.5)], sfx: [['sparkle', 0, 0.5]] });

  // ================= Porch at 10:58 =================
  shot('At 10:58, you\'re', { bg: 'porch_night', cam: 'pushIn', ...N, ui: [{ type: 'clock', text: '10:58 PM' }], actors: [A('lily', { w: [8.75, -1.3, 0.45], outfit: 'redHoodieDress', expr: 'smile', yaw: -0.3 }), A('cody', { w: [8.1, -1.5, 0.45], outfit: 'suit', expr: 'nervous', yaw: 0.3 })] });
  shot('Two minutes until curfew', { bg: 'porch_night', blur: BLUR, cam: 'still', ...N, actors: [MCU('cody', 960, { outfit: 'suit', expr: 'nervous', sweat: 1 })], ui: [{ type: 'label', text: '⏰ 2:00', y: 140, color: '#ff8a8a' }] });
  shot('She looks up at', { bg: 'porch_night', blur: BLUR, cam: 'pushIn', ...N, speaker: 'lily', actors: [CU('lily', 960, { outfit: 'redHoodieDress', expr: 'tease', look: [0, -0.6], tilt: 0.06 }, 2.4)] });
  shot('"I\'m buffering."', { glitch: [0.3, 0.45], bg: 'porch_night', blur: BLUR, cam: 'still', ...N, speaker: 'cody', actors: [CU('cody', 960, { outfit: 'suit', expr: 'blank', blush: 0.8 }, 2.4)], ui: [{ type: 'loading', text: 'BUFFERING...', p0: 0.3, p1: 0.35 }] });
  shot('She laughs', { bg: 'porch_night', blur: BLUR, cam: 'pushIn', ...N, actors: [MCU('cody', 1220, { outfit: 'suit', expr: 'surprised', yaw: -0.4, blush: 0.6 }), MCU('lily', 700, { outfit: 'redHoodieDress', expr: 'giggle', yaw: 0.4, k: [['steps closer', { scr: [880, 450 + 398 * 2.1, 2.1], expr: 'closed', dur: 0.6 }]] })] });
  shot('Quick', { glitch: false, bg: 'porch_night', blur: 10, cam: [[1.0, .5, .5], [1.08, .5, .5]], ...N, tint: 'rgba(255,170,200,0.4)', actors: [CU('cody', 1060, { outfit: 'suit', expr: 'closed', blush: 1, yaw: -0.5 }, 2.6), CU('lily', 860, { outfit: 'redHoodieDress', expr: 'closed', blush: 1, yaw: 0.5, tilt: 0.12 }, 2.5)],
    props: [{ type: 'heartburst', x: 960, y: 420, s: 1 }], sfx: [['kiss', 0, 0.5], ['sparkle', 0.3, 0.5]] });
  shot('And for one second', { glitch: false, bg: 'porch_night', blur: 14, cam: [[1.08, .5, .5], [1.18, .5, .5]], ...N, particles: { color: '255,230,240', alpha: 1, n: 60, bokeh: '255,180,220' }, tint: 'rgba(255,190,220,0.5)',
    actors: [CU('cody', 1060, { outfit: 'suit', expr: 'closed', blush: 1, yaw: -0.5 }, 2.6), CU('lily', 860, { outfit: 'redHoodieDress', expr: 'closed', blush: 1, yaw: 0.5, tilt: 0.12 }, 2.5)] });
  shot('Then the porch light', { bg: 'porch_night', cam: 'still', ...N, actors: [A('lily', { w: [8.75, -1.3, 0.45], outfit: 'redHoodieDress', expr: 'surprised', blush: 0.8 }), A('cody', { w: [8.1, -1.5, 0.45], outfit: 'suit', expr: 'shocked', sweat: 1 })],
    props: [{ type: 'dark', x: 0, y: 0, a: 0.7, at: 'Off', until: 'On.' }], sfx: [['click', 'flickers', 0.5], ['click', 'Off', 0.6], ['click', 'On', 0.6]] });
  shot('"10:59," says a voice', { bg: 'porch_night', cam: 'zoom', ...N, dim: 0.15, actors: [A('lily', { w: [8.75, -1.3, 0.45], outfit: 'redHoodieDress', expr: 'awkward' }), A('cody', { w: [8.1, -1.5, 0.45], outfit: 'suit', expr: 'panic', sweat: 1 })], ui: [{ type: 'label', text: '"10:59."', y: 150, color: '#ff8a8a' }], sfx: [['boom', 0, 0.5]] });
  shot('Lily laughs, squeezes your', { bg: 'porch_night', cam: 'still', ...N, actors: [A('lily', { w: [8.75, -1.3, 0.45], outfit: 'redHoodieDress', expr: 'laugh', k: [['runs inside', { w: [8.5, -0.2, 0.45], back: true, walk: true, dur: 0.9 }]] }), A('cody', { w: [8.1, -1.5, 0.45], outfit: 'suit', expr: 'dreamy', blush: 1, marks: ['heart'] })], sfx: [['door', 'runs inside', 0.4]] });

  // ================= Good night =================
  shot('When you get back', { bg: 'cb_window_night', cam: 'pushIn', ...N, actors: [A('cody', { w: [-3.0, 4.7, 3.0], outfit: 'suit', back: true })] });
  shot('She\'s standing in her', { bg: 'lw_close_night', cam: 'pushIn', ...N, actors: [LW({ outfit: 'redHoodie', expr: 'softSmile', blush: 0.5 })] });
  shot('She holds up the', { bg: 'lw_close_night', cam: 'still', ...N, actors: [LW({ outfit: 'redHoodie', expr: 'smile', ...SIGN('GOOD NIGHT,\nRED.', 'whiteboard', 186, 112) })] });
  shot('You grab yours and', { bg: 'cw_close_night', cam: 'pushIn', ...N, actors: [CW({ outfit: 'suit', expr: 'smirk', ...SIGN('CAN I HAVE MY\nHOODIE BACK?', 'whiteboard', 190, 112) })] });
  shot('She smiles', { bg: 'lw_close_night', cam: 'pushIn', ...N, actors: [LW({ outfit: 'redHoodie', expr: 'tease', ...SIGN('NO.', 'whiteboard', 176, 112, { fs: 50 }), k: [[0.0, { sign: { kind: 'whiteboard', text: '', w: 176, h: 112 } }], ['No', { sign: { kind: 'whiteboard', text: 'NO.', w: 176, h: 112, fs: 50 } }]] })], sfx: [['marker', 0.4, 0.5]] });
  shot('Then she writes one', { bg: 'lw_close_night', cam: [[1.05, .5, .46], [1.28, .5, .44]], ...N, actors: [LW({ outfit: 'redHoodie', expr: 'wink', ...SIGN("P.S. I DON'T\nACTUALLY HATE\nPINEAPPLE PIZZA\nEITHER", 'whiteboard', 200, 134) })] });
  shot('I just wanted to', { bg: 'lw_close_night', cam: 'still', ...N, actors: [LW({ outfit: 'redHoodie', expr: 'tease', ...SIGN("I JUST WANTED\nTO SEE IF YOU'D\nAGREE WITH ME", 'whiteboard', 200, 124) })] });
  shot('You stare at the', { bg: 'cb_window_night', blur: BLUR, cam: 'zoom', ...N, actors: [CU('cody', 960, { outfit: 'suit', expr: 'shocked', marks: ['excl'] }, 2.4)] });
  shot('She\'s been testing you', { bg: 'cb_window_night', blur: BLUR, cam: 'pushIn', ...N, actors: [CU('cody', 960, { outfit: 'suit', expr: 'smile', blush: 0.6, armR: 'headBack' }, 2.4)], ui: [{ type: 'label', text: 'SINCE DAY ONE', y: 140 }] });
  shot('You laugh, turn off', { bg: 'cb_wide_night', cam: 'still', ...N, actors: [A('cody', { w: [-3.5, 4.6, 3.0], outfit: 'suit', expr: 'laugh' })], props: [{ type: 'dark', x: 0, y: 0, a: 0.6, at: 'turn off the light' }], sfx: [['click', 'turn off the light', 0.6]] });
  shot('And for the first time in a long', { bg: 'cb_window_night', cam: [[1.0, .5, .5], [1.15, .5, .45]], ...N, dim: 0.3, actors: [] });

  // ================= Outro =================
  shot('Turns out the best', { ...N,
    split: [{ bg: 'cw_close_night', cam: 'push', actors: [CW({ outfit: 'suit', expr: 'softSmile', blush: 0.5 })] },
      { bg: 'lw_close_night', cam: 'push', actors: [LW({ outfit: 'redHoodie', expr: 'softSmile', blush: 0.5 })] }] });
  shot('It\'s that she saw', { bg: 'cb_wide_day', blur: 3, cam: 'slow', tint: 'rgba(255,210,140,0.35)', actors: [A('cody', { w: [-3.75, 4.75, 3.0], outfit: 'boxers', expr: 'laugh', armR: 'mic', propR: 'brush', armL: 'cheer', dance: 1, marks: ['music'] })] });
  shot('and decided to stick', { bg: 'lw_close_night', cam: 'pushIn', ...N, actors: [LW({ outfit: 'redHoodie', expr: 'softSmile', blush: 0.5, marks: ['heart'] })] });
  shot('Although you still have', { bg: 'pw_close_night', under: [PWGLOW], cam: 'zoom', ...N, actors: [PW({ expr: 'stern', ...SIGN('HMM.', 'whiteboard', 170, 112, { fs: 46 }) })] });
  shot('If you want to', { bg: 'porch_night', blur: BLUR, cam: 'pushIn', ...N, dim: 0.2, actors: [CU('dad', 960, { outfit: 'robe', expr: 'glare', marks: ['vein'] }, 2.2)], sfx: [['boom', 'finds out', 0.5]] });
  shot('hit subscribe', { bg: 'yard_night', cam: 'pushIn', ...N, actors: [], ui: [{ type: 'subscribe', y: 560 }], sfx: [['pop', 0.1, 0.6], ['click', 1.3, 0.6]] });
  shot('Because trust me', { ...N, fadeOut: 1.6,
    split: [{ bg: 'cw_close_night', cam: 'push', actors: [CW({ expr: 'happy', armR: 'wave' })] },
      { bg: 'lw_close_night', cam: 'push', actors: [LW({ outfit: 'redHoodie', expr: 'happy', armL: 'wave' })] }] });

  for (let i = 0; i < shots.length; i++) shots[i].t1 = i + 1 < shots.length ? shots[i + 1].t0 : DURATION;
  // characters glitch once in a while (about every 8-10 s), plus on the "brain loading" moments
  for (let i = 0; i < shots.length; i++) {
    const s = shots[i], dur = s.t1 - s.t0;
    const hasActors = (s.actors && s.actors.length) || s.split;
    if (s.glitch === false || !hasActors) { delete s.glitch; continue; }
    if (!s.glitch) {
      if (E.hash(i * 7.13 + 0.5) > 0.32 || dur < 1.3) continue;
      s.glitch = [0.35 + E.hash(i * 3.7 + 1.1) * (dur - 0.9), 0.14 + E.hash(i * 5.9 + 2.3) * 0.12];
    }
    sfx.push(['glitch', s.t0 + s.glitch[0], 0.3]);
  }
  sfx.sort((p, q) => p[1] - q[1]);
  return { shots, sfx, duration: DURATION };
}
