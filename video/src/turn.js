// Head turns without redrawing: the user's head pixels are slid sideways inside the head's own outline
// (features move toward the side the character looks at, the outline stays put), like the 3/4 views in the reference.
import { mk } from './lib.js';
import { IMG, META } from './assets.js';

// forward map in normalised row coords: u' = u + a(1-u^2)^2  (edges fixed, centre moves by a); this is its inverse
const INV = new Map();
function invTable(a) {
  const key = Math.round(a * 500);
  if (INV.has(key)) return INV.get(key);
  a = key / 500;
  const M = 2048, N = 512, f = new Float32Array(M + 1), inv = new Float32Array(N + 1);
  for (let j = 0; j <= M; j++) { const u = -1 + (2 * j) / M, q = 1 - u * u; f[j] = u + a * q * q; }
  let j = 0;
  for (let i = 0; i <= N; i++) {
    const up = -1 + (2 * i) / N;
    while (j < M - 1 && f[j + 1] < up) j++;
    const fr = f[j + 1] > f[j] ? Math.min(1, Math.max(0, (up - f[j]) / (f[j + 1] - f[j]))) : 0;
    inv[i] = -1 + (2 * (j + fr)) / M;
  }
  INV.set(key, inv); return inv;
}

// rows of an ImageData: row r has centre xcOf(r) and half width hwOf(r) (pixels); amplitude a (fraction of the half width)
export function warpRows(id, a, xcOf, hwOf) {
  const W = id.width, H = id.height, d = id.data, src = new Uint8ClampedArray(d), inv = invTable(a), N = inv.length - 1;
  for (let r = 0; r < H; r++) {
    const hw = hwOf(r); if (!(hw > 3)) continue;
    const xc = xcOf(r), xa = Math.max(0, Math.ceil(xc - hw)), xb = Math.min(W - 1, Math.floor(xc + hw)), row = r * W * 4;
    for (let x = xa; x <= xb; x++) {
      const fi = ((x - xc) / hw + 1) * 0.5 * N, i0 = fi | 0;
      const u = i0 >= N ? inv[N] : i0 < 0 ? inv[0] : inv[i0] + (inv[i0 + 1] - inv[i0]) * (fi - i0);
      let sx = xc + u * hw; if (sx < 0) sx = 0; if (sx > W - 1.001) sx = W - 1.001;
      const s0 = sx | 0, f = sx - s0, p0 = row + s0 * 4, p1 = p0 + 4, q = row + x * 4;
      const a0 = src[p0 + 3] * (1 - f), a1 = src[p1 + 3] * f, aa = a0 + a1;
      if (aa < 0.5) { d[q + 3] = 0; continue; }
      d[q] = (src[p0] * a0 + src[p1] * a1) / aa; d[q + 1] = (src[p0 + 1] * a0 + src[p1 + 1] * a1) / aa; d[q + 2] = (src[p0 + 2] * a0 + src[p1 + 2] * a1) / aa; d[q + 3] = aa;
    }
  }
}

// the same slide along columns (head pitch: the face moves down when looking down, up when looking up)
export function warpCols(id, b, ycOf, hhOf, x0 = 0, x1 = id.width - 1) {
  const W = id.width, H = id.height, d = id.data, src = new Uint8ClampedArray(d), inv = invTable(b), N = inv.length - 1, st = W * 4;
  for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) {
    const hh = hhOf(x); if (!(hh > 3)) continue;
    const yc = ycOf(x), ya = Math.max(0, Math.ceil(yc - hh)), yb = Math.min(H - 1, Math.floor(yc + hh)), col = x * 4;
    for (let y = ya; y <= yb; y++) {
      const fi = ((y - yc) / hh + 1) * 0.5 * N, i0 = fi | 0;
      const u = i0 >= N ? inv[N] : i0 < 0 ? inv[0] : inv[i0] + (inv[i0 + 1] - inv[i0]) * (fi - i0);
      let sy = yc + u * hh; if (sy < 0) sy = 0; if (sy > H - 1.001) sy = H - 1.001;
      const s0 = sy | 0, f = sy - s0, p0 = s0 * st + col, p1 = p0 + st, q = y * st + col;
      const a0 = src[p0 + 3] * (1 - f), a1 = src[p1 + 3] * f, aa = a0 + a1;
      if (aa < 0.5) { d[q + 3] = 0; continue; }
      d[q] = (src[p0] * a0 + src[p1] * a1) / aa; d[q + 1] = (src[p0 + 1] * a0 + src[p1 + 1] * a1) / aa; d[q + 2] = (src[p0 + 2] * a0 + src[p1 + 2] * a1) / aa; d[q + 3] = aa;
    }
  }
}

// per-row outline of each head (base head + the girl's hair layer), smoothed so vertical features never kink
const SIL = {};
export function silOf(key) {
  if (SIL[key]) return SIL[key];
  const base = IMG[`${key}_head`], w = base.width, h = base.height, c = mk(w, h), x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(base, 0, 0); if (key === 'girl') x.drawImage(IMG.girl_hair, META.girl.parts.hair[0], META.girl.parts.hair[1]);
  const d = x.getImageData(0, 0, w, h).data, L = new Float32Array(h), R = new Float32Array(h), has = new Uint8Array(h);
  for (let y = 0; y < h; y++) { let l = -1, r = -1; for (let i = 0; i < w; i++) if (d[(y * w + i) * 4 + 3] > 110) { if (l < 0) l = i; r = i; } if (l >= 0) { L[y] = l; R[y] = r; has[y] = 1; } }
  const xc = new Float32Array(h), hw = new Float32Array(h), K = 30;
  for (let y = 0; y < h; y++) {
    if (!has[y]) continue;
    let sc = 0, sh = 0, n = 0;
    for (let k = -K; k <= K; k++) { const yy = y + k; if (yy < 0 || yy >= h || !has[yy]) continue; const g = 1 - Math.abs(k) / (K + 1); sc += g * (L[yy] + R[yy]) / 2; sh += g * (R[yy] - L[yy]) / 2; n += g; }
    xc[y] = sc / n; hw[y] = Math.min(sh / n, (R[y] - L[y]) / 2 + 40);
  }
  const T = new Float32Array(w), B = new Float32Array(w), hc = new Uint8Array(w);
  for (let i = 0; i < w; i++) { let t = -1, b = -1; for (let y = 0; y < h; y++) if (d[(y * w + i) * 4 + 3] > 110) { if (t < 0) t = y; b = y; } if (t >= 0) { T[i] = t; B[i] = b; hc[i] = 1; } }
  const yc = new Float32Array(w), hh = new Float32Array(w);
  for (let i = 0; i < w; i++) {
    if (!hc[i]) continue;
    let sc = 0, sh = 0, n = 0;
    for (let k = -K; k <= K; k++) { const ii = i + k; if (ii < 0 || ii >= w || !hc[ii]) continue; const g = 1 - Math.abs(k) / (K + 1); sc += g * (T[ii] + B[ii]) / 2; sh += g * (B[ii] - T[ii]) / 2; n += g; }
    yc[i] = sc / n; hh[i] = Math.min(sh / n, (B[i] - T[i]) / 2 + 40);
  }
  return (SIL[key] = { xc, hw, h, w, yc, hh });
}

// the girl's eyes: the iris slides toward the corner she looks at (eye outline corners stay put)
const EYE = new Map();
export function lookEye(img, k, lx, ly = 0) {
  const q = Math.round(lx * 20), qy = Math.round(ly * 10); if (!q && !qy) return img;
  const key = k + ':' + q + ':' + qy; if (EYE.has(key)) return EYE.get(key);
  const c = mk(img.width, img.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
  const id = x.getImageData(0, 0, c.width, c.height), hw = c.width / 2 - 1, hh = c.height / 2 - 1;
  if (q) warpRows(id, (q / 20) * 0.42, () => c.width / 2, () => hw);
  if (qy) warpCols(id, (qy / 10) * 0.3, () => c.height / 2, () => hh);
  x.putImageData(id, 0, 0);
  EYE.set(key, c); return c;
}

// small LRU of composed + turned heads, keyed by everything that changes the picture
const CACHE = new Map(), POOL = [];
export function cacheGet(sig) { if (!sig || !CACHE.has(sig)) return null; const v = CACHE.get(sig); CACHE.delete(sig); CACHE.set(sig, v); return v; }
export function cachePut(sig, v) { if (!sig) return; CACHE.set(sig, v); while (CACHE.size > 28) { const k = CACHE.keys().next().value; POOL.push(CACHE.get(k).cv); CACHE.delete(k); } }
export function canvasFor(w, h) { const i = POOL.findIndex((c) => c.width === w && c.height === h); if (i >= 0) return POOL.splice(i, 1)[0]; if (POOL.length > 6) POOL.shift(); return mk(w, h); }
