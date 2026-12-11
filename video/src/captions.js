// Floating, word-synced captions built from the script words (line 0, the title, is not spoken and is skipped).
import { W, H, clamp, ease, lerp } from './lib.js';

const clean = (w) => w.replace(/[“”"‘]/g, '').replace(/’/g, "'").replace(/[.,;:]+$/g, '').replace(/^'+|'+$/g, '');
const ends = (w) => /[.!?,;:”"]$/.test(w);
const isCaps = (w) => { const c = w.replace(/[^A-Za-z]/g, ''); return c.length >= 2 && c === c.toUpperCase(); };

export function buildCaptions(WORDS) {
  const out = []; let cur = null;
  const flush = () => { if (cur && cur.words.length) out.push(cur); cur = null; };
  for (let i = 0; i < WORDS.length; i++) {
    const w = WORDS[i]; if (w.line < 1) continue;
    const txt = clean(w.w); if (!txt) continue;
    if (cur && (cur.line !== w.line || cur.words.length >= 3 || cur.len + txt.length > 16 || w.s - cur.e > 0.6)) flush();
    if (!cur) cur = { line: w.line, s: w.s, e: w.e, len: 0, words: [] };
    cur.words.push({ w: txt, s: w.s, e: w.e, caps: isCaps(txt) }); cur.len += txt.length + 1; cur.e = w.e;
    if (ends(w.w)) flush();
  }
  flush();
  // hold each chunk until the next one starts (short gaps), never longer than 0.7 s past its last word
  for (let i = 0; i < out.length; i++) { const n = out[i + 1]; out[i].end = n ? Math.min(n.s - 0.02, out[i].e + 0.7) : out[i].e + 0.7; out[i].end = Math.max(out[i].end, out[i].e); }
  return out;
}

let last = 0;
function find(C, t) {
  if (!C.length) return -1;
  let lo = 0, hi = C.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (C[m].s - 0.04 <= t) lo = m; else hi = m - 1; }
  return lo;
}
// pos = where this shot wants its floating caption (screen coords); never a bottom subtitle bar
export function drawCaptions(ctx, C, t, pos = {}) {
  const i = find(C, t); if (i < 0) return;
  const c = C[i]; if (t < c.s - 0.04 || t > c.end) return;
  const lt = t - (c.s - 0.04);
  const pop = lt < 0.16 ? ease.back(clamp(lt / 0.16)) : 1;
  const out = t > c.end - 0.08 ? clamp((c.end - t) / 0.08) : 1;
  const fs = pos.size ?? 80, cx = (pos.x ?? W / 2) + Math.sin(t * 0.9 + i) * 10, y = (pos.y ?? 175) + Math.sin(t * 2.2) * 7 + (1 - pop) * 22;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.font = `900 ${fs}px Inter, sans-serif`; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const words = c.words.map((w) => ({ ...w, txt: w.w.toUpperCase(), sz: w.caps ? 1.18 : 1 }));
  const gap = 30; let total = 0; let act = -1; words.forEach((w, k) => { if (t >= w.s - 0.03) act = k; });
  for (const w of words) { ctx.font = `900 ${fs * w.sz}px Inter, sans-serif`; w.wd = ctx.measureText(w.txt).width; total += w.wd; }
  total += gap * (words.length - 1);
  let x = cx - total / 2;
  ctx.globalAlpha = out;
  ctx.translate(cx, y); ctx.rotate((pos.rot ?? 0) + Math.sin(t * 1.3 + i * 0.7) * 0.015); ctx.scale(0.86 + 0.14 * pop, 0.86 + 0.14 * pop); ctx.translate(-cx, -y);
  for (const [k, w] of words.entries()) {
    const active = k === act;
    const said = t >= w.s - 0.03;
    ctx.font = `900 ${fs * w.sz}px Inter, sans-serif`;
    const wy = y + (active ? -6 : 0), sc = active ? 1.07 : 1;
    ctx.save(); ctx.translate(x + w.wd / 2, wy); ctx.scale(sc, sc); ctx.rotate(w.caps ? -0.03 : 0);
    ctx.textAlign = 'center';
    ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(20,8,34,0.95)'; ctx.strokeText(w.txt, 0, 4);
    ctx.lineWidth = 12; ctx.strokeStyle = '#1b0f2a'; ctx.strokeText(w.txt, 0, 0);
    ctx.fillStyle = w.caps ? (active ? '#ff5a4a' : '#ff7a5a') : active ? '#ffd84a' : '#ffffff';
    ctx.fillText(w.txt, 0, 0);
    ctx.restore();
    x += w.wd + gap;
  }
  ctx.restore();
}
