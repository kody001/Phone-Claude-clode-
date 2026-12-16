// timeline.js — beats (tied to VO lines), shots, camera, transitions, sfx cue export, frame rendering.
'use strict';
const TL = { beats: [], shots: [], total: 0, timing: null, wps: 2.62 };

// Estimate narration time of a VO line (ElevenLabs narrator ~157 wpm + punctuation pauses).
function estSpeech(text) {
  const clean = text.replace(/\[[^\]]*\]/g, ' ');
  const words = clean.split(/\s+/).filter(Boolean).length;
  const ell = (clean.match(/\.\.\./g) || []).length;
  const stops = (clean.match(/[.!?]["”]?(\s|$)/g) || []).length;
  const commas = (clean.match(/[,;:—]/g) || []).length;
  return words / TL.wps + ell * 0.42 + stops * 0.22 + commas * 0.08;
}
// beat(lines, shots[], opt): lines = script line index or [first, last] (inclusive). Beats must cover every
// script line once, in order. With real VO timing a beat starts just before its first spoken word.
// shot fields: w (weight), d (fixed seconds), at (word index in the beat where this shot cuts in).
function beat(lines, shots, opt = {}) {
  const L = Array.isArray(lines) ? lines : [lines, lines];
  const text = (window.SCRIPT || []).slice(L[0], L[1] + 1).map(l => l.text).join(' ');
  TL.beats.push({ id: L[0] === L[1] ? 'L' + L[0] : 'L' + L[0] + '-' + L[1], lines: L, text, shots, pad: opt.pad || 0, opt });
}
const PRE = 0.12; // cut lands this long before the word
function buildTimeline(timing) {
  TL.shots = []; TL.timing = timing;
  const TB = TL.beats;
  // beat start times
  TB.forEach((b, bi) => {
    const ln = timing && timing.lines[b.lines[0]];
    b.start = bi === 0 ? 0 : (ln ? Math.max(0, ln.s - PRE + (b.opt.shift || 0)) : TB[bi - 1].start + 3);
    b.words = []; if (timing) for (let i = b.lines[0]; i <= b.lines[1]; i++) b.words.push(...timing.lines[i].w);
  });
  TB.forEach((b, bi) => {
    const end = bi < TB.length - 1 ? TB[bi + 1].start : (timing ? timing.total : b.start + 4);
    b.dur = end - b.start;
    // anchors: shots with `at` start at that word
    const S = b.shots, n = S.length, st = new Array(n).fill(null);
    st[0] = b.start;
    S.forEach((s, i) => { const wi = s.at != null && s.at < 0 ? b.words.length + s.at : s.at; if (i > 0 && wi != null && b.words[wi]) st[i] = Math.max(b.start + 0.3, b.words[wi][0] - PRE); });
    // fill the remaining starts between anchors by weight
    let i = 0;
    while (i < n) {
      let j = i + 1; while (j < n && st[j] == null) j++;
      const segEnd = j < n ? st[j] : end, segStart = st[i];
      const grp = S.slice(i, j), fixed = grp.reduce((a, s) => a + (s.d || 0), 0), wsum = grp.reduce((a, s) => a + (s.d ? 0 : (s.w || 1)), 0) || 1;
      const flex = Math.max(0, segEnd - segStart - fixed);
      let tt = segStart;
      for (let k = i; k < j; k++) { st[k] = tt; tt += S[k].d ? Math.min(S[k].d, segEnd - tt) : flex * (S[k].w || 1) / wsum; }
      i = j;
    }
    S.forEach((s, k) => {
      const d = (k < n - 1 ? st[k + 1] : end) - st[k];
      TL.shots.push(Object.assign({}, s, { start: st[k], dur: Math.max(0.05, d), beat: b, idx: TL.shots.length, wordsAbs: b.words }));
    });
  });
  TL.total = timing ? timing.total : (TB.length ? TB[TB.length - 1].start + TB[TB.length - 1].dur : 0);
  return TL;
}
function shotAt(time) {
  const S = TL.shots; let lo = 0, hi = S.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (S[m].start <= time) lo = m; else hi = m - 1; }
  return S[lo];
}

// ---------- camera ----------
// cam spec: {a:[cx,cy,z,r], b:[cx,cy,z,r], e:'inOut', hand:1, shake:0 | fn(t)}
const CAMS = {
  push: (k = 0.06, cx = 960, cy = 540) => ({ a: [cx, cy, 1], b: [cx, cy, 1 + k], e: 'sine' }),
  pull: (k = 0.06, cx = 960, cy = 540) => ({ a: [cx, cy, 1 + k], b: [cx, cy, 1], e: 'sine' }),
  pan: (dx = 120, z = 1.08, cy = 540) => ({ a: [960 - dx / 2, cy, z], b: [960 + dx / 2, cy, z], e: 'sine' }),
  tilt: (dy = 120, z = 1.08, cx = 960) => ({ a: [cx, 540 - dy / 2, z], b: [cx, 540 + dy / 2, z], e: 'sine' }),
  hold: (z = 1.02, cx = 960, cy = 540) => ({ a: [cx, cy, z], b: [cx, cy, z + 0.015], e: 'lin' }),
  crash: (z0 = 1, z1 = 1.5, cx = 960, cy = 540) => ({ a: [cx, cy, z0], b: [cx, cy, z1], e: 'out5' }),
};
function camAt(spec, sh, t, p) {
  const c = spec || CAMS.push(0.05);
  const e = ease(c.e || 'sine', c.p ? c.p(p) : p);
  const A = c.a, B = c.b || c.a;
  let cx = lerp(A[0], B[0], e), cy = lerp(A[1], B[1], e), z = lerp(A[2] || 1, B[2] || 1, e), r = lerp(A[3] || 0, B[3] || 0, e);
  const hand = c.hand != null ? c.hand : 1;
  const T = sh.start + t;
  cx += fbm1(T * 0.35, 1) * 9 * hand; cy += fbm1(T * 0.31, 2) * 6 * hand; r += fbm1(T * 0.25, 3) * 0.0025 * hand;
  let shk = 0;
  if (sh.shake) for (const [st, amp, dec] of sh.shake) { const dt = t - st; if (dt >= 0) shk += amp * Math.exp(-dt * (dec || 6)); }
  if (shk > 0.01) { cx += noise1(T * 38, 5) * shk * 22; cy += noise1(T * 41, 6) * shk * 22; r += noise1(T * 30, 7) * shk * 0.012; }
  return { cx, cy, z, r };
}
// apply camera with parallax for a layer depth d (1 = subject plane)
function camApply(x, cam, d = 1) {
  const z = 1 + (cam.z - 1) * d, cx = 960 + (cam.cx - 960) * d, cy = 540 + (cam.cy - 540) * d;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.translate(W / 2, H / 2); if (cam.r) x.rotate(cam.r * d); x.scale(z, z); x.translate(-cx, -cy);
}

// ---------- frame ----------
const SFX_CUES = [];
let CTX = null;
function renderFrame(x, f) {
  const time = f / FPS;
  const sh = shotAt(time);
  const t = time - sh.start, p = clamp(t / sh.dur);
  const cam = camAt(sh.cam, sh, t, p);
  const S = {
    x, f, t, p, d: sh.dur, T: time, sh, cam,
    tc: Math.floor(t * 12) / 12,              // stepped "on twos" time for character acting
    L: (d, fn) => { x.save(); camApply(x, cam, d); fn(x); x.restore(); },
    k: (keys, tt = t, e = 'inOut') => kf(keys, tt, e),
    wt: (i, end) => { const w = sh.wordsAbs[i < 0 ? sh.wordsAbs.length + i : i]; return w ? w[end ? 1 : 0] - sh.start : 0; },
  };
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none';
  x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  try { sh.draw(x, S); } catch (e) { x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#300'; x.fillRect(0, 0, W, H); txt(x, 'ERR ' + sh.beat.id + ' ' + e.message, W / 2, H / 2, { size: 30 }); console.log('ERR', sh.beat.id, e.stack); }
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none';
  // transitions
  const g = Object.assign({}, typeof sh.grade === 'function' ? sh.grade(S) : sh.grade || {});
  const tin = sh.in, tout = sh.out;
  if (tin === 'flash' && t < 0.25) { g.flash = (g.flash || 0) + (1 - t / 0.25) * 0.95; }
  if (tin === 'fade' && t < 0.6) { g.fade = Math.max(g.fade || 0, 1 - E.out(t / 0.6)); }
  if (tin === 'fadeL' && t < 1.4) { g.fade = Math.max(g.fade || 0, 1 - E.inOut(t / 1.4)); }
  if (tout === 'fade' && sh.dur - t < 0.6) { g.fade = Math.max(g.fade || 0, E.in(1 - (sh.dur - t) / 0.6)); }
  if (tout === 'fadeL' && sh.dur - t < 1.4) { g.fade = Math.max(g.fade || 0, E.inOut(1 - (sh.dur - t) / 1.4)); }
  if (tout === 'white' && sh.dur - t < 0.35) { g.flash = Math.max(g.flash || 0, E.in(1 - (sh.dur - t) / 0.35)); }
  if (tin === 'blink' && t < 0.9) drawEyelids(x, 1 - E.out(t / 0.9));
  if (tout === 'blink' && sh.dur - t < 0.5) drawEyelids(x, E.in(1 - (sh.dur - t) / 0.5));
  if (tin === 'whip' && t < 0.22) whipSmear(x, 1 - t / 0.22, 1);
  if (tout === 'whip' && sh.dur - t < 0.22) whipSmear(x, 1 - (sh.dur - t) / 0.22, -1);
  post(x, f, g);
}
// keyframes: [[t,v],[t,v]...] numbers or arrays; e: easing between keys
function kf(keys, t, e = 'inOut') {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0, e0] = keys[i], [t1, v1] = keys[i + 1];
    if (t <= t1) { const u = ease(e0 || e, (t - t0) / (t1 - t0)); return Array.isArray(v0) ? v0.map((v, j) => lerp(v, v1[j], u)) : (typeof v0 === 'number' ? lerp(v0, v1, u) : (u < 1 ? v0 : v1)); }
  }
  return keys[keys.length - 1][1];
}
function drawEyelids(x, k) { // k: 1 closed .. 0 open (POV eye opening, reference v3)
  if (k <= 0) return; x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
  const open = (1 - k) * H * 0.62;
  x.fillStyle = '#1a0a08';
  x.beginPath(); x.moveTo(-10, -10); x.lineTo(W + 10, -10); x.lineTo(W + 10, H / 2); x.quadraticCurveTo(W / 2, H / 2 - open * 1.25, -10, H / 2); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(-10, H + 10); x.lineTo(W + 10, H + 10); x.lineTo(W + 10, H / 2); x.quadraticCurveTo(W / 2, H / 2 + open * 1.25, -10, H / 2); x.closePath(); x.fill();
  x.globalCompositeOperation = 'multiply'; x.fillStyle = rgba('#8a2a18', 0.55 * k); x.fillRect(0, 0, W, H); x.restore();
}
function whipSmear(x, k, dir) {
  if (k <= 0) return; x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
  const c = x.canvas; x.globalAlpha = 0.22;
  for (let i = 1; i <= 5; i++) x.drawImage(c, dir * i * 70 * k, 0);
  x.globalAlpha = 1; x.restore();
}

// collect sfx cues (absolute seconds) for the audio engine
function collectCues() {
  const cues = [];
  for (const sh of TL.shots) {
    const add = (name, tt, o = {}) => { let at = typeof tt === 'string' && tt.endsWith('%') ? sh.dur * parseFloat(tt) / 100 : (tt && typeof tt === 'object' ? (sh.wordsAbs[tt.w < 0 ? sh.wordsAbs.length + tt.w : tt.w] || [sh.start])[0] - sh.start + (tt.o || 0) : tt); if (at < 0) at = sh.dur + at; cues.push(Object.assign({ name, t: +(sh.start + at).toFixed(3) }, o)); };
    if (sh.in === 'flash') add('hitFlash', 0); if (sh.in === 'whip' || sh.out === 'whip') add('whoosh', sh.in === 'whip' ? -0.05 : sh.dur - 0.2, { v: 0.6 });
    (sh.sfx || []).forEach(c => add(c[0], c[1] || 0, c[2] || {}));
  }
  // ambience regions
  const amb = []; let cur = null;
  for (const sh of TL.shots) {
    const a = sh.amb || null;
    if (!cur || cur.name !== a) { if (cur) cur.end = sh.start; cur = a ? { name: a, start: sh.start, v: sh.ambV || 1 } : null; if (cur) amb.push(cur); if (!a) cur = null; }
  }
  if (cur) cur.end = TL.total;
  return { cues: cues.sort((a, b) => a.t - b.t), amb, total: TL.total, lead: TL.timing ? TL.timing.lead : 0, part2: TL.timing ? TL.timing.part2 : 0, beats: TL.beats.map(b => ({ id: b.id, start: b.start, dur: b.dur, text: b.text })) };
}
