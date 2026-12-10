// ---------------------------------------------------------------------------
// Core: canvas, timing, easing, random, asset loading, shared drawing helpers
// ---------------------------------------------------------------------------
const W = 1920, H = 1080, FPS = 60;
const TAU = Math.PI * 2;
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const inv = (a, b, v) => clamp((v - a) / (b - a), 0, 1);
const E = {
  lin: t => t,
  in: t => t * t,
  out: t => 1 - (1 - t) * (1 - t),
  io: t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  io3: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  back: t => { const c = 1.70158, c3 = c + 1; return 1 + c3 * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  elastic: t => (t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (TAU / 3)) + 1),
  bounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; },
};
// ramp from 0..1 between times a..b with easing
const ramp = (t, a, b, ease = E.io) => ease(inv(a, b, t));

function hash(n) { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n = n ^ (n >>> 4); n = Math.imul(n, 0x27d4eb2d); n = n ^ (n >>> 15); return (n >>> 0) / 4294967296; }
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (Math.imul(s ^ (s >>> 15), 1 | s) + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 7), 61 | t) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function noise1(x, seed = 0) { const i = Math.floor(x), f = x - i; const a = hash(i * 374761 + seed * 668265), b = hash((i + 1) * 374761 + seed * 668265); const u = f * f * (3 - 2 * f); return a + (b - a) * u; }
const wob = (t, speed, seed) => noise1(t * speed, seed) * 2 - 1;

function hexRgb(h) { if (Array.isArray(h)) return h; h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgbStr(c, a = 1) { return a >= 1 ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`; }
function shade(h, k) { const c = hexRgb(h); return k >= 0 ? rgbStr(c.map(v => v + (255 - v) * k)) : rgbStr(c.map(v => v * (1 + k))); }
function mix(a, b, t) { const A = hexRgb(a), B = hexRgb(b); return rgbStr(A.map((v, i) => v + (B[i] - v) * t)); }

function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }

// ---------------- assets ----------------
const IMG = {};
function loadImg(key, src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => { IMG[key] = i; res(i); }; i.onerror = () => rej(new Error('img ' + src)); i.src = src; }); }

async function loadAssets() {
  const jobs = [];
  for (const k of ['cody', 'long', 'girl']) {
    const m = CHARMETA[k];
    const parts = ['head', 'hairmask', 'eyeL', 'eyeR', 'lipU', 'lipL', 'hand', 'handfit'];
    if (m.brow) parts.push('brow'); else parts.push('browL', 'browR');
    if (m.clip) parts.push('clip');
    for (const p of parts) jobs.push(loadImg(k + '.' + p, `../assets/chars/${k}/${p}.png`));
  }
  const fonts = [['Fredoka', 'fonts/fredoka-latin-600-normal.woff2', '600'], ['Fredoka', 'fonts/fredoka-latin-700-normal.woff2', '700'], ['Nunito', 'fonts/nunito-latin-900-normal.woff2', '900']];
  for (const [fam, url, wt] of fonts) {
    const f = new FontFace(fam, `url(${url})`, { weight: wt });
    jobs.push(f.load().then(ff => document.fonts.add(ff)));
  }
  await Promise.all(jobs);
}

// ---------------- generic drawing helpers ----------------
function rr(c, x, y, w, h, r) { r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function poly(c, pts) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); }
function ell(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); }
function fillRR(c, x, y, w, h, r, col) { rr(c, x, y, w, h, r); c.fillStyle = col; c.fill(); }
function fillPoly(c, pts, col) { poly(c, pts); c.fillStyle = col; c.fill(); }
function fillEll(c, x, y, rx, ry, col, rot = 0) { ell(c, x, y, rx, ry, rot); c.fillStyle = col; c.fill(); }
function lg(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
function rg(c, x, y, r0, r1, stops) { const g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
function line(c, x0, y0, x1, y1, col, w = 2) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
// soft drop shadow ellipse on the ground
function groundShadow(c, x, y, rx, a = 0.22) { c.save(); c.fillStyle = rg(c, x, y, 0, rx, [[0, `rgba(20,10,30,${a})`], [1, 'rgba(20,10,30,0)']]); c.translate(x, y); c.scale(1, 0.22); c.translate(-x, -y); ell(c, x, y, rx, rx); c.fill(); c.restore(); }

function text(c, s, x, y, o = {}) {
  c.save();
  c.font = `${o.weight || 700} ${o.size || 40}px ${o.font || 'Fredoka'}`;
  c.textAlign = o.align || 'center'; c.textBaseline = o.base || 'middle';
  if (o.rot) { c.translate(x, y); c.rotate(o.rot); x = 0; y = 0; }
  if (o.stroke) { c.lineJoin = 'round'; c.strokeStyle = o.stroke; c.lineWidth = o.sw || 8; c.strokeText(s, x, y); }
  c.fillStyle = o.color || '#fff'; c.fillText(s, x, y);
  c.restore();
}

// patterns (knit / denim / fabric grain), generated once, deterministic
const PAT = {};
function makePatterns() {
  const mk = (w, h, fn) => { const cv = mkCanvas(w, h); fn(cv.getContext('2d'), w, h); return ctx.createPattern(cv, 'repeat'); };
  const r = rng(11);
  PAT.knit = mk(24, 24, (c, w, h) => {
    for (let x = 0; x < w; x += 12) for (let y = 0; y < h; y += 8) {
      c.strokeStyle = 'rgba(0,0,0,0.10)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x + 1, y); c.lineTo(x + 6, y + 7); c.lineTo(x + 11, y); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.08)'; c.beginPath(); c.moveTo(x + 2, y + 1); c.lineTo(x + 6, y + 5); c.stroke();
    }
  });
  PAT.denim = mk(32, 32, (c, w, h) => {
    for (let i = -32; i < 64; i += 4) { c.strokeStyle = 'rgba(255,255,255,0.06)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 32, 32); c.stroke(); }
    for (let k = 0; k < 60; k++) { c.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.05})`; c.fillRect(r() * w, r() * h, 1.5, 1.5); }
  });
  PAT.grain = mk(64, 64, (c, w, h) => { for (let k = 0; k < 500; k++) { c.fillStyle = r() < 0.5 ? `rgba(0,0,0,${r() * 0.06})` : `rgba(255,255,255,${r() * 0.06})`; c.fillRect(r() * w, r() * h, 1.6, 1.6); } });
  PAT.fleece = mk(20, 20, (c, w, h) => { for (let k = 0; k < 40; k++) { c.fillStyle = `rgba(255,255,255,${r() * 0.07})`; ell(c, r() * w, r() * h, 1.5, 1.2); c.fill(); c.fillStyle = `rgba(0,0,0,${r() * 0.06})`; ell(c, r() * w, r() * h, 1.2, 1); c.fill(); } });
  PAT.plaid = mk(40, 40, (c, w, h) => { c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, 14, 40, 8); c.fillRect(14, 0, 8, 40); c.fillStyle = 'rgba(255,255,255,0.10)'; c.fillRect(0, 33, 40, 2); c.fillRect(33, 0, 2, 40); });
  // screen grain overlay tile (film texture like the reference videos)
  const g = mkCanvas(256, 256), gc = g.getContext('2d');
  const id = gc.createImageData(256, 256);
  for (let i = 0; i < id.data.length; i += 4) { const v = r() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 10; }
  gc.putImageData(id, 0, 0);
  PAT.screenGrain = g;
}
