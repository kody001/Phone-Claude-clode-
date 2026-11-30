// Core: timing, phrase lookup, shots/elements, camera, frame drawing.
(function () {
  const V = (window.V = window.V || {});
  V.W = 1920; V.H = 1080; V.FPS = 60;
  V.img = {};

  // ---------- math ----------
  V.clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  V.lerp = (a, b, t) => a + (b - a) * t;
  V.ease = {
    lin: t => t,
    io: t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    out: t => 1 - Math.pow(1 - t, 3),
    in: t => t * t * t,
    back: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    elastic: t => (t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1),
  };
  V.prog = (t, t0, d) => V.clamp((t - t0) / d);
  V.rng = function (seed) {
    let a = (seed * 2654435761) >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  let seedCounter = 1;
  V.seed = () => (seedCounter += 7919);
  V.noise = function (x, seed = 0) { // smooth 1D value noise in [-1,1]
    const i = Math.floor(x), f = x - i;
    const h = n => { const s = Math.sin((n + seed * 131.7) * 127.1) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
    const u = f * f * (3 - 2 * f);
    return h(i) * (1 - u) + h(i + 1) * u;
  };

  // ---------- words / phrase lookup ----------
  const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
  V.words = [];
  V.initWords = function () {
    V.words = TIMINGS.words.map(w => ({ text: w[0], start: w[1], end: w[2], line: w[3], n: norm(w[0]) }));
    V.lines = TIMINGS.lines;
  };
  // find phrase starting at or after word index `from`; returns word index
  V.findWord = function (phrase, from = 0, quiet) {
    const toks = String(phrase).split(/\s+/).map(norm).filter(Boolean);
    const W = V.words;
    for (let i = from; i < W.length; i++) {
      let ok = true;
      for (let k = 0, j = i; k < toks.length; k++, j++) {
        while (j < W.length && !W[j].n) j++;
        if (j >= W.length || W[j].n !== toks[k]) { ok = false; break; }
      }
      if (ok) return i;
    }
    if (!quiet) console.warn('phrase not found: "' + phrase + '" from word ' + from);
    return -1;
  };
  V.phraseEnd = function (phrase, from) { // index of last word of phrase
    const i = V.findWord(phrase, from);
    if (i < 0) return -1;
    const toks = String(phrase).split(/\s+/).map(norm).filter(Boolean);
    let j = i, k = 0;
    while (k < toks.length - 1) { j++; if (V.words[j].n) k++; }
    return j;
  };

  // ---------- shots ----------
  V.shots = [];
  let cursor = 0; // word index cursor for authoring
  const LEAD = 0.12;
  V.resetAuthoring = () => { V.shots = []; cursor = 0; };
  // ctx object handed to element builders to resolve times inside a shot
  function makeResolver(shot) {
    return {
      shot,
      // "phrase" -> start time; number -> shot.start + n; {p:"phrase", d:offset}
      t(at, fallback) {
        if (at === undefined || at === null) return fallback !== undefined ? fallback : shot.start;
        if (typeof at === 'number') return shot.start + at;
        if (typeof at === 'object' && at.p !== undefined) return this.t(at.p) + (at.d || 0);
        if (typeof at === 'string' && at.startsWith('end:')) return this.tEnd(at.slice(4));
        const i = V.findWord(at, shot.w0);
        if (i < 0) return shot.start;
        return Math.max(shot.start, V.words[i].start - 0.05);
      },
      tEnd(at) {
        const j = V.phraseEnd(at, shot.w0);
        return j < 0 ? shot.start + 1 : V.words[j].end;
      },
    };
  }
  // S(phrase, elements, opts)
  V.S = function (phrase, els, opts = {}) {
    let w0 = 0, start = 0;
    if (phrase !== null) {
      w0 = V.findWord(phrase, cursor);
      if (w0 < 0) { console.warn('SHOT phrase missing', phrase); w0 = cursor; }
      start = Math.max(0, V.words[w0].start - LEAD);
      cursor = w0 + 1;
    }
    const shot = { phrase, w0, start, end: null, els: [], cam: opts.cam || null, bg: opts.bg || '#ffffff', opts };
    shot.R = makeResolver(shot);
    shot.rawEls = els;
    V.shots.push(shot);
    return shot;
  };
  V.compile = function (totalDur) {
    const S = V.shots;
    for (let i = 0; i < S.length; i++) S[i].end = i + 1 < S.length ? S[i + 1].start : totalDur;
    for (const shot of S) {
      const list = [];
      const flat = (a) => a.forEach(e => (Array.isArray(e) ? flat(e) : e && list.push(e)));
      flat(shot.rawEls);
      shot.els = list.map(e => e.build(shot.R, shot));
      shot.els.forEach((e, i) => { e._i = i; if (e.t0 >= shot.end - 0.05) console.warn('LATE element in shot "' + shot.phrase + '" at ' + e.t0.toFixed(2) + ' (shot ends ' + shot.end.toFixed(2) + ')' + (e.at ? ' at=' + JSON.stringify(e.at) : '')); });
      shot.els.sort((a, b) => (a.z || 0) - (b.z || 0) || a._i - b._i);
      // camera keyframes
      const cams = (shot.cam || []).map(k => ({ t: shot.R.t(k.at), x: k.x ?? 960, y: k.y ?? 540, z: k.z ?? 1, d: k.d ?? 0.7, e: k.e || 'io' }));
      cams.sort((a, b) => a.t - b.t);
      shot.camK = cams;
    }
  };
  V.camAt = function (shot, t) {
    let c = { x: 960, y: 540, z: 1 };
    const K = shot.camK;
    if (!K || !K.length) return c;
    c = { x: K[0].x, y: K[0].y, z: K[0].z };
    for (let i = 1; i < K.length; i++) {
      const k = K[i];
      if (t <= k.t) break;
      const p = V.ease[k.e](V.prog(t, k.t, k.d));
      c = { x: V.lerp(c.x, k.x, p), y: V.lerp(c.y, k.y, p), z: V.lerp(c.z, k.z, p) };
    }
    return c;
  };

  // ---------- element base ----------
  // E(opts, drawFn) -> builder. drawFn(ctx, lt, el, t)
  // common opts: at (appear), until (disappear), in:'pop'|'fade'|'up'|'down'|'left'|'right'|'none'|'grow', z, x, y, s, rot
  V.E = function (o, draw, prep) {
    return {
      build(R, shot) {
        const el = Object.assign({}, o);
        el.t0 = R.t(o.at, shot.start);
        el.t1 = o.until !== undefined ? R.t(o.until) : shot.end;
        el.z = o.z || 0;
        el.R = R; el.shot = shot;
        el.draw = draw;
        el.seed = o.seed || V.seed();
        if (prep) prep(el, R, shot);
        return el;
      },
    };
  };
  V.applyIn = function (ctx, el, lt) {
    const kind = el.in === undefined ? 'pop' : el.in;
    const d = el.inDur || (kind === 'pop' ? 0.35 : 0.3);
    const p = V.clamp(lt / d);
    if (kind === 'pop') {
      const s = p >= 1 ? 1 : V.ease.back(p) * 0.98 + 0.02;
      ctx.translate(el.x || 0, el.y || 0); ctx.scale(s, s); ctx.translate(-(el.x || 0), -(el.y || 0));
      if (p < 0.15) ctx.globalAlpha *= p / 0.15;
    } else if (kind === 'fade') {
      ctx.globalAlpha *= V.ease.out(p);
    } else if (kind === 'up' || kind === 'down' || kind === 'left' || kind === 'right') {
      const dist = el.inDist || 1300;
      const e = 1 - V.ease.out(p);
      const dx = kind === 'left' ? -dist : kind === 'right' ? dist : 0;
      const dy = kind === 'up' ? -dist : kind === 'down' ? dist : 0;
      ctx.translate(dx * e, dy * e);
    } else if (kind === 'grow') {
      const s = V.ease.out(p);
      ctx.translate(el.x || 0, el.y || 0); ctx.scale(s, s); ctx.translate(-(el.x || 0), -(el.y || 0));
    }
    // idle bob for props
    if (el.bob) {
      ctx.translate(0, Math.sin((lt + el.seed) * 2.2) * el.bob);
    }
    if (el.out && el.t1 - el.t0 - lt < 0.3) {
      const q = V.clamp((el.t1 - el.t0 - lt) / 0.3);
      if (el.out === 'fade') ctx.globalAlpha *= q;
      else if (el.out === 'pop') { ctx.translate(el.x || 0, el.y || 0); ctx.scale(q, q); ctx.translate(-(el.x || 0), -(el.y || 0)); }
      else if (el.out === 'left') ctx.translate(-(1 - V.ease.in(q)) * 1400, 0);
      else if (el.out === 'right') ctx.translate((1 - V.ease.in(q)) * 1400, 0);
      else if (el.out === 'down') ctx.translate(0, (1 - V.ease.in(q)) * 1200);
    }
  };

  // ---------- frame ----------
  V.shotAt = function (t) {
    const S = V.shots;
    let lo = 0, hi = S.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (S[m].start <= t) lo = m; else hi = m - 1; }
    return S[lo];
  };
  V.drawFrame = function (ctx, t) {
    const shot = V.shotAt(t);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = shot.bg;
    ctx.fillRect(0, 0, V.W, V.H);
    const cam = V.camAt(shot, t);
    ctx.save();
    ctx.translate(V.W / 2, V.H / 2); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
    for (const el of shot.els) {
      if (t < el.t0 || t >= el.t1) continue;
      ctx.save();
      const lt = t - el.t0;
      if (!el.noIn) V.applyIn(ctx, el, lt);
      if (el.rot) { ctx.translate(el.x || 0, el.y || 0); ctx.rotate(el.rot); ctx.translate(-(el.x || 0), -(el.y || 0)); }
      el.draw(ctx, lt, el, t);
      ctx.restore();
    }
    ctx.restore();
    if (V.drawCaptions && !shot.opts.noCaps) V.drawCaptions(ctx, t);
  };
  V.loadImages = function (list) {
    return Promise.all(list.map(([k, src]) => new Promise((res) => {
      const im = new Image();
      im.onload = () => { V.img[k] = im; res(); };
      im.onerror = () => { console.warn('img fail', src); res(); };
      im.src = src;
    })));
  };
})();
