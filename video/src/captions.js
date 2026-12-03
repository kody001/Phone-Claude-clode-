// Burned-in captions: short phrases synced to the voice, current word marked with a highlighter.
import { W, H, clamp } from './core.js';
import { FONT, highlight } from './draw.js';

export const caps = { list: [] };
const SIZE = 50, Y = 1012;

export function drawCaptions(ctx, t) {
  const L = caps.list;
  let lo = 0, hi = L.length - 1, c = null;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (L[m].s <= t) { c = L[m]; lo = m + 1; } else hi = m - 1; }
  if (!c || t > c.e) return;
  ctx.save();
  ctx.font = `${SIZE}px ${FONT.bold}`;
  ctx.textBaseline = 'middle';
  const sp = ctx.measureText(' ').width;
  const ws = c.toks.map(k => ctx.measureText(k.t).width);
  const total = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
  const x0 = W / 2 - total / 2;
  // soft white plate for legibility over screenshots
  const padX = 26, padY = 12, h = SIZE + padY * 2;
  const a = clamp((t - c.s) / 0.08);
  ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath(); ctx.roundRect(x0 - padX, Y - h / 2, total + padX * 2, h, 18); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(20,20,20,0.85)'; ctx.stroke();
  let x = x0;
  c.toks.forEach((k, i) => {
    const on = t >= k.s - 0.03 && t < (c.toks[i + 1] ? c.toks[i + 1].s : c.e);
    if (on) highlight(ctx, x - 4, Y - SIZE * 0.5, ws[i] + 8, SIZE * 0.98, 1, 'rgba(255,214,0,0.75)', 'cap' + i);
    ctx.fillStyle = k.em ? '#d7262b' : '#151515';
    ctx.fillText(k.t, x, Y + 2);
    x += ws[i] + sp;
  });
  ctx.restore();
}
