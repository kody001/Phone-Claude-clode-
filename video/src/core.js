// Core helpers: canvas size, deterministic randomness, easing, timing anchors, asset registry.
export const W = 1920, H = 1080;

export function hash(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function rng(seed) {
  let a = typeof seed === 'string' ? hash(seed) : (seed >>> 0);
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// smooth 1-D noise from a seed (sum of sines, deterministic)
export function noise1(seed) {
  const r = rng(seed);
  const comps = [0, 1, 2].map(i => ({ f: 0.6 + r() * 1.6 * (i + 1), p: r() * 6.283, a: 1 / (i + 1) }));
  const norm = comps.reduce((s, c) => s + c.a, 0);
  return x => comps.reduce((s, c) => s + c.a * Math.sin(x * c.f + c.p), 0) / norm;
}

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = {
  linear: t => t,
  inOut: t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  out: t => 1 - Math.pow(1 - t, 3),
  in: t => t * t * t,
  outBack: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  outElastic: t => t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI) / 3) + 1,
};
// progress of t through [a, a+d] with easing
export function prog(t, a, d = 0.3, e = ease.out) { return e(clamp((t - a) / d)); }

// ---------- timing (word-level, from forced alignment of the voiceover) ----------
export const timing = { words: [], lines: [], duration: 0 };
export function setTiming(tm) { Object.assign(timing, tm); }
// anchor syntax:  "L12"  line 12 start | "L12e" line end | "L12:w5" 5th word (0-based) start |
//                 "L12:'eighty'" first word matching | any of these + "+0.4" / "-0.2" offset | number = seconds
export function T(anchor) {
  if (typeof anchor === 'number') return anchor;
  let off = 0;
  const m = anchor.match(/^(.*?)([+-]\d+(\.\d+)?)$/);
  if (m && !anchor.endsWith("'")) { anchor = m[1]; off = parseFloat(m[2]); }
  const mm = anchor.match(/^L(\d+)(e)?(?::(?:w(\d+)|'([^']+)'(e)?))?$/);
  if (!mm) throw new Error('bad anchor ' + anchor);
  const line = timing.lines[+mm[1] - 1];
  if (!line) throw new Error('no line ' + anchor);
  if (mm[2]) return line.e + off;
  if (mm[3] !== undefined) {
    const w = timing.words[line.w0 + +mm[3]];
    return (w ? w.s : line.s) + off;
  }
  if (mm[4] !== undefined) {
    const key = mm[4].toLowerCase();
    for (let i = line.w0; i < line.w1; i++) {
      const ww = timing.words[i];
      if (ww.n.startsWith(key)) return (mm[5] ? ww.e : ww.s) + off;
    }
    throw new Error('word not found ' + anchor);
  }
  return line.s + off;
}

// ---------- images ----------
export const images = {};
export function loadImage(key, src) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => { images[key] = im; res(im); };
    im.onerror = () => rej(new Error('image ' + src));
    im.src = src;
  });
}
