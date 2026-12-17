// Environments: low-poly sets with warm "rendered" lighting. Each env draws the static world through a Set3.
import { W, H, C, rgb, shade, mix, lerp, rng, circle, ell, rr, poly, fillStroke, text, hex, grad3, poly3 } from './engine.js';
import { Set3, sky, clouds, lit } from './world.js';
import { alarmClock, trophy } from './props.js';
import { drawChar, crowdSpec, star } from './characters.js';

const WOOD = { kind: 'planks', base: '#b97c47', w: 0.2, line: 'rgba(90,50,25,0.55)' };
const NIGHT = (ctx, a = 0.55) => { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(70,80,160,${a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); };

export function windowOnWall(S, a, u0, v0, w, h, { skyTop = '#7fc0ee', skyBot = '#d6ecf5', night = false, curtains = '#e8833a', scene = null } = {}) {
  S.decal(a, u0 - 0.06, v0 - 0.06, w + 0.12, h + 0.12, (ctx, pw, ph) => {
    ctx.fillStyle = '#f7f3ea'; ctx.fillRect(0, 0, pw, ph);
    const ix = 12, iy = 12, iw = pw - 24, ih = ph - 24;
    const g = ctx.createLinearGradient(0, iy, 0, iy + ih); g.addColorStop(0, night ? '#1b1f4a' : skyTop); g.addColorStop(1, night ? '#3a3f7a' : skyBot);
    ctx.fillStyle = g; ctx.fillRect(ix, iy, iw, ih);
    if (night) { const r = rng(5); ctx.fillStyle = '#fff'; for (let k = 0; k < 25; k++) { circle(ctx, ix + r() * iw, iy + r() * ih * 0.7, 1 + r() * 1.6); ctx.fill(); } ctx.fillStyle = '#fff6d0'; circle(ctx, ix + iw * 0.75, iy + ih * 0.25, 14); ctx.fill(); }
    else { // distant houses + trees outside
      ctx.fillStyle = '#9cc67a'; ctx.fillRect(ix, iy + ih * 0.72, iw, ih * 0.28);
      ctx.fillStyle = '#f2c79a'; ctx.fillRect(ix + iw * 0.1, iy + ih * 0.5, iw * 0.3, ih * 0.25); ctx.fillStyle = '#d46b4a'; poly(ctx, [[ix + iw * 0.06, iy + ih * 0.52], [ix + iw * 0.25, iy + ih * 0.36], [ix + iw * 0.44, iy + ih * 0.52]]); ctx.fill();
      ctx.fillStyle = '#6aa84f'; circle(ctx, ix + iw * 0.72, iy + ih * 0.6, ih * 0.16); ctx.fill(); circle(ctx, ix + iw * 0.85, iy + ih * 0.66, ih * 0.12); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; circle(ctx, ix + iw * 0.3, iy + ih * 0.18, ih * 0.06); ctx.fill(); circle(ctx, ix + iw * 0.36, iy + ih * 0.16, ih * 0.08); ctx.fill();
    }
    if (scene) scene(ctx, ix, iy, iw, ih);
    ctx.fillStyle = '#f7f3ea'; ctx.fillRect(ix + iw / 2 - 5, iy, 10, ih); ctx.fillRect(ix, iy + ih * 0.45 - 5, iw, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; poly(ctx, [[ix + iw * 0.1, iy], [ix + iw * 0.3, iy], [ix + iw * 0.05, iy + ih], [ix - iw * 0.15, iy + ih]]); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(0, ph - 14, pw, 14);
  });
  if (curtains) for (const side of [0, 1]) S.decal(a, side ? u0 + w - 0.12 : u0 - 0.38, v0 - 0.25, 0.5, h + 0.45, (ctx, pw, ph) => {
    const g = ctx.createLinearGradient(0, 0, pw, 0); const c = hex(curtains);
    for (let k = 0; k <= 6; k++) g.addColorStop(k / 6, rgb(shade(c, k % 2 ? -0.18 : 0.08)));
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(pw, 0); ctx.quadraticCurveTo(pw * 0.8, ph * 0.5, pw * (side ? 0.95 : 0.9), ph); ctx.lineTo(pw * (side ? 0.1 : 0.05), ph); ctx.quadraticCurveTo(pw * 0.2, ph * 0.5, 0, 0); ctx.fill();
  });
}
function lightShaft(S, wx0, wx1, wy0, wy1, wz, floorZ0, floorZ1, dx = 0.6, a = 0.18) {
  // from window on back wall (z=wz) down onto the floor toward camera
  S.glow([[wx0, wy1, wz], [wx1, wy1, wz], [wx1 + dx, 0.001, floorZ0], [wx0 + dx, 0.001, floorZ0]], '#ffe2a8', a * 0.55);
  S.glow([[wx0 + dx, 0.002, floorZ0], [wx1 + dx, 0.002, floorZ0], [wx1 + dx * 0.4, 0.002, floorZ1], [wx0 + dx * 0.4, 0.002, floorZ1]], '#ffd890', a);
}
function frame(S, a, u0, v0, w, h, draw, col = '#6b4a33') {
  S.decal(a, u0, v0, w, h, (ctx, pw, ph) => { ctx.fillStyle = col; ctx.fillRect(0, 0, pw, ph); ctx.fillStyle = '#fbf7ee'; ctx.fillRect(pw * 0.07, ph * 0.07, pw * 0.86, ph * 0.86); ctx.save(); ctx.beginPath(); ctx.rect(pw * 0.1, ph * 0.1, pw * 0.8, ph * 0.8); ctx.clip(); ctx.translate(pw * 0.1, ph * 0.1); draw(ctx, pw * 0.8, ph * 0.8); ctx.restore(); });
}
export function door(S, a, u0, w = 0.9, h = 2.05, col = '#f3efe6', open = 0) {
  S.decal(a, u0 - 0.08, 0, w + 0.16, h + 0.08, (ctx, pw, ph) => {
    ctx.fillStyle = '#e9e2d4'; ctx.fillRect(0, 0, pw, ph);
    ctx.fillStyle = open ? '#3a2e4a' : col; ctx.fillRect(8, 8, pw - 16, ph - 8);
    if (!open) { ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 3; ctx.strokeRect(22, 24, pw - 44, ph * 0.38); ctx.strokeRect(22, ph * 0.48, pw - 44, ph * 0.45); ctx.fillStyle = '#d8b25a'; circle(ctx, pw - 24, ph * 0.52, 5); ctx.fill(); }
  });
}

// ============== BEDROOM ==============
export function bedroom(S, o = {}) {
  const night = o.night, wallC = '#8eb2a4';
  S.floor(-2.6, -2, 2.6, 4.6, { ...WOOD, poolX: 0.8, poolZ: 3 });
  S.wall({ z: 4.6, x0: -2.6, x1: 2.6 }, { base: wallC });
  S.wall({ x: -2.6, z0: -2, z1: 4.6 }, { base: rgb(shade(wallC, -0.08)), side: 0.06 });
  S.wall({ x: 2.6, z0: -2, z1: 4.6 }, { base: rgb(shade(wallC, -0.04)) });
  S.ceiling(-2.6, -2, 2.6, 4.6, 2.7, '#e9e4dc');
  if (o.crack) S.decal({ z: 4.6 }, -0.6, 2.25, 1.4, 0.45, (ctx, pw, ph) => { ctx.strokeStyle = 'rgba(60,40,50,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, ph * 0.2); ctx.lineTo(pw * 0.2, ph * 0.35); ctx.lineTo(pw * 0.32, ph * 0.25); ctx.lineTo(pw * 0.5, ph * 0.5); ctx.lineTo(pw * 0.62, ph * 0.42); ctx.lineTo(pw * 0.8, ph * 0.7); ctx.lineTo(pw, ph * 0.62); ctx.stroke(); ctx.beginPath(); ctx.moveTo(pw * 0.5, ph * 0.5); ctx.lineTo(pw * 0.55, ph * 0.85); ctx.stroke(); });
  windowOnWall(S, { z: 4.6 }, 0.85, 0.95, 1.25, 1.3, { night, ...(o.sunset ? { skyTop: '#ff8fa3', skyBot: '#ffd6a5' } : {}), scene: o.sunset ? (ctx, ix, iy, iw, ih) => { ctx.fillStyle = 'rgba(255,190,210,0.9)'; for (const [cx, cy, r] of [[0.25, 0.2, 0.09], [0.33, 0.18, 0.11], [0.42, 0.21, 0.08], [0.7, 0.32, 0.1], [0.8, 0.3, 0.12]]) { ctx.beginPath(); ctx.arc(ix + iw * cx, iy + ih * cy, ih * r, 0, Math.PI * 2); ctx.fill(); } ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(ix + iw * 0.55, iy + ih * 0.66, ih * 0.1, 0, Math.PI * 2); ctx.fill(); } : null });
  frame(S, { z: 4.6 }, -1.9, 1.35, 0.7, 0.9, (ctx, w, h) => { // planet poster
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2b2a6e'); g.addColorStop(1, '#5a3f9e'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffb347'; circle(ctx, w * 0.5, h * 0.48, w * 0.24); ctx.fill(); ctx.strokeStyle = '#ffe3a8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.5, w * 0.4, w * 0.1, -0.3, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#fff'; for (let k = 0; k < 12; k++) { circle(ctx, (k * 37) % w, (k * 53) % h, 2); ctx.fill(); }
  });
  door(S, { x: -2.6 }, 0.2, 0.9, 2.05, '#f3efe6', o.doorOpen);
  // rug
  S.quad(Array.from({ length: 24 }, (_, i) => { const t = i / 24 * Math.PI * 2; return [0.4 + Math.cos(t) * 1.1, 0.003, 2.0 + Math.sin(t) * 0.7]; }), '#b9a1ec', { alpha: 0.9 });
  S.quad(Array.from({ length: 24 }, (_, i) => { const t = i / 24 * Math.PI * 2; return [0.4 + Math.cos(t) * 0.85, 0.004, 2.0 + Math.sin(t) * 0.52]; }), '#cbb7f2', { alpha: 0.9 });
  // bed (head against back wall, left)
  S.shadow(-1.65, 3.5, 1.1, 1.2, 0.35);
  S.q([-1.65, 0.3, 2.5], () => {
    S.box(-1.65, 0, 4.55, 1.62, 0.95, 0.08, '#8a5d38', { noq: true });
    S.box(-1.65, 0, 3.55, 1.6, 0.35, 2.0, '#9a6a42', { noq: true });
    S.box(-1.65, 0.35, 3.55, 1.5, 0.18, 1.9, '#f4f1ea', { noq: true });
    S.box(-1.65, 0.53, 4.25, 1.0, 0.16, 0.42, '#ffffff', { k: 0.6, noq: true });
    const x0 = -2.42, x1 = -0.88, y = 0.56, z0 = 2.55, z1 = 3.95;
    S.quad([[x0, y, z0], [x1, y, z0], [x1, 0.3, z0 - 0.02], [x0, 0.3, z0 - 0.02]], lit('#7d68c9', [0, 0, -1]));
    S.quad([[x1, y, z0], [x1, y, z1], [x1, 0.3, z1], [x1, 0.3, z0]], lit('#6e5ab8', [1, 0, 0]));
    for (let k = 0; k < 9; k++) { const za = lerp(z0, z1, k / 9), zb = lerp(z0, z1, (k + 1) / 9); S.quad([[x0, y, za], [x1, y, za], [x1, y, zb], [x0, y, zb]], k % 2 ? '#f6f3ff' : '#7d68c9'); }
  });
  // nightstand + clock
  S.shadow(-0.35, 4.25, 0.35, 0.3, 0.35);
  S.box(-0.35, 0, 4.25, 0.55, 0.55, 0.5, '#b98450');
  S.box(-0.35, 0.3, 4.0, 0.45, 0.02, 0.01, '#7a5232');
  if (!o.noClock) S.bill(-0.3, 0.55, 4.15, (ctx, x, y, s) => alarmClock(ctx, x, y, s, { val: o.clockVal ?? 115, glow: o.clockGlow || 0 }));
  // lamp
  S.bill(-0.55, 0.55, 4.35, (ctx, x, y, s) => { ctx.fillStyle = '#7a5232'; ctx.fillRect(x - 0.02 * s, y - 0.32 * s, 0.04 * s, 0.32 * s); ctx.fillStyle = night ? '#ffe9b0' : '#f6e7c8'; poly(ctx, [[x - 0.14 * s, y - 0.3 * s], [x + 0.14 * s, y - 0.3 * s], [x + 0.09 * s, y - 0.5 * s], [x - 0.09 * s, y - 0.5 * s]]); ctx.fill(); });
  // desk on right wall + chair
  S.shadow(2.15, 2.4, 0.6, 0.8, 0.3);
  S.box(2.2, 0.72, 2.4, 0.75, 0.05, 1.4, '#d39a5c');
  S.box(2.2, 0, 1.8, 0.7, 0.72, 0.06, '#b07a45'); S.box(2.2, 0, 3.05, 0.7, 0.72, 0.06, '#b07a45');
  S.box(2.35, 0.77, 2.6, 0.3, 0.06, 0.4, '#5b86d8');
  S.box(2.3, 0.77, 2.1, 0.22, 0.28, 0.06, '#e2483c');
  S.box(1.55, 0.45, 2.4, 0.45, 0.06, 0.45, '#ef8a3c'); S.box(1.35, 0.45, 2.4, 0.05, 0.5, 0.45, '#ef8a3c');
  if (night) { NIGHT(S.ctx, 0.5); const c = S.cam.proj(-0.55, 0.95, 4.35); const g = S.ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], 600); g.addColorStop(0, 'rgba(255,200,120,0.35)'); g.addColorStop(1, 'rgba(255,200,120,0)'); S.ctx.save(); S.ctx.globalCompositeOperation = 'screen'; S.ctx.fillStyle = g; S.ctx.fillRect(0, 0, W, H); S.ctx.restore(); }
  else if (o.sunset) { S.ctx.save(); S.ctx.globalCompositeOperation = 'soft-light'; S.ctx.fillStyle = 'rgba(255,120,140,0.45)'; S.ctx.fillRect(0, 0, W, H); S.ctx.restore(); lightShaft(S, 0.9, 2.05, 1.0, 2.2, 4.59, 2.4, 0.6, -0.4, 0.22); }
  else lightShaft(S, 0.9, 2.05, 1.0, 2.2, 4.59, 2.4, 0.6, -0.4, 0.2);
}


// ---------- furniture helpers ----------
export function table(S, x, z, w, d, h = 0.75, top = '#c98b52', leg = '#9a6a42') {
  S.q([x, h / 2, z + d / 2 - 0.05], () => {
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) S.box(x + dx * (w / 2 - 0.06), 0, z + dz * (d / 2 - 0.06), 0.06, h, 0.06, leg, { noq: true });
    S.box(x, h - 0.05, z, w, 0.05, d, top, { noq: true });
  });
  S.shadow(x, z, w * 0.6, d * 0.6, 0.28);
}
export function chair(S, x, z, col = '#c98b52', face = 1) {
  S.q([x, 0.4, z], () => { for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) S.box(x + dx * 0.18, 0, z + dz * 0.18, 0.04, 0.45, 0.04, col, { noq: true }); S.box(x, 0.45, z, 0.42, 0.05, 0.42, col, { noq: true }); S.box(x, 0.45, z + face * 0.2, 0.42, 0.5, 0.04, col, { noq: true }); });
}
function counterRun(S, x0, x1, z, d = 0.62, col = '#5f8f86', top = '#efe6d6') {
  S.q([(x0 + x1) / 2, 0.45, z - d / 2], () => {
    S.box((x0 + x1) / 2, 0, z, x1 - x0, 0.88, d, col, { noq: true });
    S.box((x0 + x1) / 2, 0.88, z - 0.01, x1 - x0 + 0.04, 0.05, d + 0.04, top, { noq: true });
    for (let x = x0 + 0.3; x < x1; x += 0.6) S.box(x, 0.6, z - d / 2 - 0.006, 0.12, 0.025, 0.01, '#d8c7a0', { noq: true });
  });
}
function bookshelf(S, x, z, w, h, col = '#9a6a42', facing = -1) {
  S.q([x, h / 2, z], () => { S.box(x, 0, z, w, h, 0.32, col, { noq: true }); const r = rng(Math.round(x * 100 + z * 10)); const cols = ['#e2483c', '#3f6fd8', '#f2bf45', '#3aa39b', '#9a6fb5', '#ef8a3c', '#f4f1ea'];
    for (let sh = 0; sh < Math.floor(h / 0.4); sh++) { let bx = x - w / 2 + 0.05; while (bx < x + w / 2 - 0.08) { const bw = 0.04 + r() * 0.05, bh = 0.22 + r() * 0.1; S.box(bx + bw / 2, 0.06 + sh * 0.4, z - 0.17, bw, bh, 0.02, cols[Math.floor(r() * cols.length)], { noq: true }); bx += bw + 0.005; } } });
}
export function couch(S, x, z, w = 2.2, col = '#3f62c9') {
  S.shadow(x, z, w * 0.55, 0.55, 0.35);
  // backrest is its own depth group so people sitting on the seat sort between back and seat
  S.q([x, 0.5, z + 0.35], () => { S.box(x, 0.0, z + 0.35, w, 0.95, 0.25, col, { noq: true }); });
  S.q([x, 0.3, z - 0.45], () => {
    S.box(x, 0.0, z, w, 0.45, 0.9, rgb(shade(col, -0.1)), { noq: true });
    S.box(x - w / 2 + 0.12, 0.0, z, 0.24, 0.65, 0.9, col, { noq: true }); S.box(x + w / 2 - 0.12, 0.0, z, 0.24, 0.65, 0.9, col, { noq: true });
    S.box(x - w / 4 + 0.05, 0.45, z - 0.05, w / 2 - 0.3, 0.12, 0.7, rgb(shade(col, 0.1)), { noq: true }); S.box(x + w / 4 - 0.05, 0.45, z - 0.05, w / 2 - 0.3, 0.12, 0.7, rgb(shade(col, 0.1)), { noq: true });
  });
}
function lockers(S, x0, x1, z, cols = ['#3f6fd8', '#3a5fc0']) {
  S.q([(x0 + x1) / 2, 1, z], () => { for (let x = x0, i = 0; x < x1 - 0.01; x += 0.42, i++) { S.box(x + 0.21, 0, z, 0.4, 1.85, 0.4, cols[i % 2], { noq: true }); S.decal({ z: z - 0.2 }, x + 0.05, 1.5, 0.3, 0.2, (ctx, pw, ph) => { ctx.fillStyle = 'rgba(0,0,0,0.35)'; for (let k = 0; k < 4; k++) ctx.fillRect(4, 4 + k * 12, pw - 8, 5); }); S.box(x + 0.34, 0.95, z - 0.205, 0.03, 0.12, 0.01, '#d8d8e4', { noq: true }); } });
}
export function house(S, x, z, w, d, h, wall = '#f2c79a', roof = '#d46b4a', { door = '#3f7a55', win = true } = {}) {
  S.q([x, h / 2, z - d / 2], () => {
    S.box(x, 0, z, w, h, d, wall, { noq: true });
    const y = h, r = h * 0.55, x0 = x - w / 2 - 0.15, x1 = x + w / 2 + 0.15, z0 = z - d / 2 - 0.15, z1 = z + d / 2 + 0.15;
    S.quad([[x0, y, z0], [x1, y, z0], [x1, y + r, z], [x0, y + r, z]], lit(roof, [0, 0.7, -0.7]));
    S.quad([[x0, y, z0], [x0, y + r, z], [x0, y, z1]], lit(wall, [-1, 0, 0]));
    S.quad([[x1, y, z0], [x1, y + r, z], [x1, y, z1]], lit(wall, [1, 0, 0]));
    if (win) { const n = Math.max(1, Math.floor(w / 1.6)); for (let k = 0; k < n; k++) { const wx = x - w / 2 + (k + 0.5) * w / n; S.decal({ z: z - d / 2 }, wx - 0.4, h * 0.45, 0.8, h * 0.35, (ctx, pw, ph) => { ctx.fillStyle = '#f7f3ea'; ctx.fillRect(0, 0, pw, ph); ctx.fillStyle = '#7fb6e0'; ctx.fillRect(6, 6, pw - 12, ph - 12); ctx.fillStyle = '#f7f3ea'; ctx.fillRect(pw / 2 - 3, 6, 6, ph); ctx.fillStyle = '#3f6fd8'; ctx.fillRect(-12, 0, 12, ph); ctx.fillRect(pw, 0, 12, ph); }); } }
    if (door) S.decal({ z: z - d / 2 }, x + w * 0.22, 0, 0.8, 1.9, (ctx, pw, ph) => { ctx.fillStyle = door; ctx.fillRect(0, 0, pw, ph); ctx.fillStyle = '#ffd23f'; circle(ctx, pw - 12, ph * 0.55, 5); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 3; ctx.strokeRect(12, 12, pw - 24, ph * 0.4); });
  });
}
export function car(S, x, z, col = '#e2483c', len = 3.6, dir = 1) {
  S.shadow(x, z, len * 0.55, 0.9, 0.35);
  S.q([x, 0.6, z - 0.8], () => {
    S.box(x, 0.25, z, len, 0.55, 1.6, col, { noq: true });
    S.box(x - dir * 0.2, 0.8, z, len * 0.55, 0.5, 1.45, '#bfe3f7', { noq: true, sideCol: '#9fcfe8' });
    S.box(x - dir * 0.2, 1.3, z, len * 0.55, 0.04, 1.45, col, { noq: true });
    for (const dx of [-1, 1]) S.box(x + dx * len * 0.32, 0, z - 0.8, 0.55, 0.55, 0.05, '#2a2540', { noq: true });
  });
}
function streetlamp(S, x, z) { S.q([x, 1.5, z], () => { S.box(x, 0, z, 0.1, 3.2, 0.1, '#3a3f5c', { noq: true }); S.box(x, 3.2, z, 0.35, 0.15, 0.2, '#3a3f5c', { noq: true }); }); }
function fence(S, x0, x1, z, col = '#f4f1ea') { S.q([(x0 + x1) / 2, 0.5, z], () => { for (let x = x0; x <= x1; x += 0.25) S.box(x, 0, z, 0.08, 0.9, 0.05, col, { noq: true }); S.box((x0 + x1) / 2, 0.6, z, x1 - x0, 0.08, 0.04, col, { noq: true }); S.box((x0 + x1) / 2, 0.25, z, x1 - x0, 0.08, 0.04, col, { noq: true }); }); }

// ============== KITCHEN ==============
export function kitchen(S, o = {}) {
  const wallC = '#f2d79b';
  S.floor(-3, -2.5, 3, 4.2, { kind: 'checker', a: '#d9b98f', b: '#b9784e', s: 0.45, base: '#c99a6a', poolX: 0, poolZ: 2.5 });
  S.wall({ z: 4.2, x0: -3, x1: 3 }, { base: wallC, wains: 1.0, wainCol: '#6f9a86', wainLines: true, motif: 'rgba(90,140,90,0.55)', step: 0.42 });
  S.wall({ x: -3, z0: -2.5, z1: 4.2 }, { base: rgb(shade(wallC, -0.06)), wains: 1.0, wainCol: '#5f8a76', motif: 'rgba(90,140,90,0.5)', step: 0.42, side: 0.05 });
  S.wall({ x: 3, z0: -2.5, z1: 4.2 }, { base: rgb(shade(wallC, -0.03)), wains: 1.0, wainCol: '#6f9a86', motif: 'rgba(90,140,90,0.5)', step: 0.42 });
  S.ceiling(-3, -2.5, 3, 4.2, 2.7, '#efe7da');
  windowOnWall(S, { z: 4.2 }, -0.75, 1.2, 1.5, 1.05, { curtains: null, scene: o.heli ? (ctx, ix, iy, iw, ih) => helicopter(ctx, ix + iw * 0.6, iy + ih * 0.3, ih * 0.22, o.t || 0) : null });
  S.decal({ z: 4.2 }, -0.85, 2.2, 1.7, 0.18, (ctx, pw, ph) => { ctx.fillStyle = '#e8833a'; for (let k = 0; k < 10; k++) { ctx.beginPath(); ctx.arc(k * pw / 9.5 + 8, 0, pw / 20, 0, Math.PI); ctx.fill(); } ctx.fillRect(0, 0, pw, ph * 0.3); });
  counterRun(S, -3, 1.7, 3.9, 0.62);
  S.box(-2.0, 0.93, 3.95, 0.6, 0.02, 0.5, '#2a2540');
  for (const [dx, dz] of [[-0.15, -0.12], [0.15, -0.12], [-0.15, 0.12], [0.15, 0.12]]) S.box(-2.0 + dx, 0.95, 3.95 + dz, 0.16, 0.01, 0.16, '#555a70');
  S.bill(-1.2, 0.93, 3.85, (ctx, x, y, s) => { ctx.fillStyle = '#e2483c'; ell(ctx, x, y - 0.08 * s, 0.1 * s, 0.08 * s); ctx.fill(); ctx.fillRect(x - 0.02 * s, y - 0.2 * s, 0.04 * s, 0.06 * s); });
  S.bill(0.9, 0.93, 3.85, (ctx, x, y, s) => { ctx.fillStyle = '#efe6d6'; rr(ctx, x - 0.15 * s, y - 0.18 * s, 0.3 * s, 0.18 * s, 0.04 * s); ctx.fill(); ctx.fillStyle = '#7a7f96'; ctx.fillRect(x - 0.08 * s, y - 0.19 * s, 0.04 * s, 0.02 * s); ctx.fillRect(x + 0.04 * s, y - 0.19 * s, 0.04 * s, 0.02 * s); });
  // fridge
  S.shadow(2.35, 3.75, 0.5, 0.45, 0.35);
  S.q([2.35, 1, 3.45], () => { S.box(2.35, 0, 3.75, 0.85, 1.95, 0.7, o.fridgeOpen ? '#e9eef5' : '#eef1f6', { noq: true }); S.box(2.35, 1.25, 3.395, 0.83, 0.015, 0.01, '#c9cfda', { noq: true }); S.box(2.0, 0.6, 3.39, 0.04, 0.5, 0.02, '#b9bfcc', { noq: true }); S.box(2.0, 1.4, 3.39, 0.04, 0.3, 0.02, '#b9bfcc', { noq: true });
    S.decal({ z: 3.39 }, 2.1, 1.45, 0.35, 0.4, (ctx, pw, ph) => { ctx.fillStyle = '#fffdf6'; ctx.fillRect(0, 0, pw, ph); ctx.fillStyle = '#e2483c'; ctx.fillRect(0, 0, pw, 8); ctx.fillStyle = 'rgba(42,27,99,0.5)'; for (let k = 0; k < 5; k++) ctx.fillRect(5, 14 + k * 6, pw - 10, 2); });
    S.decal({ z: 3.39 }, 2.5, 1.3, 0.25, 0.32, (ctx, pw, ph) => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, pw, ph); ctx.fillStyle = '#ffb347'; circle(ctx, pw / 2, ph * 0.4, pw * 0.25); ctx.fill(); });
  });
  if (!o.noTable) { table(S, 0.2, 1.6, 1.6, 1.0, 0.76, '#c98b52'); chair(S, -0.4, 2.35, '#c98b52', 1); chair(S, 0.8, 2.35, '#c98b52', 1); }
  S.bill(0.2, 2.7, 1.6, (ctx, x, y, s) => { ctx.strokeStyle = '#3a2a40'; ctx.lineWidth = 0.01 * s; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, y + 0.35 * s); ctx.stroke(); ctx.fillStyle = '#3aa39b'; ctx.beginPath(); ctx.moveTo(x - 0.22 * s, y + 0.55 * s); ctx.quadraticCurveTo(x, y + 0.25 * s, x + 0.22 * s, y + 0.55 * s); ctx.fill(); ctx.fillStyle = '#fff6c8'; circle(ctx, x, y + 0.58 * s, 0.06 * s); ctx.fill(); });
  lightShaft(S, -0.7, 0.7, 1.25, 2.2, 4.19, 2.6, 0.9, -0.3, 0.16);
}

// ============== LIVING ROOM ==============
export function living(S, o = {}) {
  const wallC = '#e9c9a8', night = o.night;
  S.floor(-3.2, -2.5, 3.2, 4.5, { ...WOOD, base: '#a8703f', poolX: 0, poolZ: 2 });
  S.wall({ z: 4.5, x0: -3.2, x1: 3.2 }, { base: wallC, motif: 'rgba(200,110,90,0.35)', step: 0.5 });
  S.wall({ x: -3.2, z0: -2.5, z1: 4.5 }, { base: rgb(shade(wallC, -0.07)), motif: 'rgba(200,110,90,0.3)', step: 0.5, side: 0.05 });
  S.wall({ x: 3.2, z0: -2.5, z1: 4.5 }, { base: rgb(shade(wallC, -0.04)), motif: 'rgba(200,110,90,0.3)', step: 0.5 });
  S.ceiling(-3.2, -2.5, 3.2, 4.5, 2.7, '#f1e9dc');
  windowOnWall(S, { z: 4.5 }, 1.2, 1.0, 1.3, 1.2, { night, curtains: '#3aa39b' });
  frame(S, { z: 4.5 }, -0.6, 1.55, 0.8, 0.6, (ctx, w, h) => { ctx.fillStyle = '#9fd0ea'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#6aa84f'; ctx.fillRect(0, h * 0.6, w, h * 0.4); ctx.fillStyle = '#5b86d8'; poly(ctx, [[w * 0.2, h * 0.6], [w * 0.45, h * 0.2], [w * 0.7, h * 0.6]]); ctx.fill(); });
  // stairs on the left going up toward the back
  S.q([-2.7, 1, 1.5], () => { for (let k = 0; k < 11; k++) { S.box(-2.75, k * 0.22, 0.2 + k * 0.28, 0.9, 0.22, 0.28, k % 2 ? '#8a5a34' : '#96643b', { noq: true }); S.box(-2.75, k * 0.22 + 0.2, 0.2 + k * 0.28 - 0.1, 0.92, 0.03, 0.1, '#c0392b', { noq: true }); } S.box(-2.27, 0, 1.6, 0.06, 3.2, 3.0, 'rgba(0,0,0,0)', { noq: true, alpha: 0 }); for (let k = 0; k < 11; k++) S.box(-2.28, k * 0.22 + 0.2, 0.2 + k * 0.28, 0.03, 0.85, 0.03, '#f4f1ea', { noq: true }); });
  // rug, couch, coffee table, piano, TV
  S.quad(Array.from({ length: 4 }, (_, i) => [[-1.3, 0.003, 0.9], [1.6, 0.003, 0.9], [1.6, 0.003, 3.0], [-1.3, 0.003, 3.0]][i]), '#c0563f');
  S.quad([[-1.15, 0.004, 1.05], [1.45, 0.004, 1.05], [1.45, 0.004, 2.85], [-1.15, 0.004, 2.85]], '#e7b04a', { alpha: 0.35 });
  if (!o.noCouch) couch(S, 0.15, 3.7, 2.4, '#3f62c9');
  if (!o.noTable) table(S, 0.15, 2.2, 1.2, 0.6, 0.42, '#c08850', '#8a5a34');
  if (o.chess) S.bill(0.15, 0.42, 2.2, (ctx, x, y, s) => { ctx.save(); ctx.translate(x, y - 0.02 * s); ctx.scale(1, 0.35); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { ctx.fillStyle = (i + j) % 2 ? '#5a3b2a' : '#f3e6cc'; ctx.fillRect((i - 4) * 0.045 * s, (j - 4) * 0.045 * s, 0.045 * s, 0.045 * s); } ctx.restore(); });
  // upright piano against right wall
  S.shadow(2.85, 1.8, 0.4, 0.8, 0.35);
  S.q([2.85, 0.6, 1.8], () => { S.box(2.88, 0, 1.8, 0.6, 1.25, 1.5, '#4a2c1e', { noq: true }); S.box(2.55, 0.72, 1.8, 0.25, 0.06, 1.4, '#f6f3ea', { noq: true }); for (let k = 0; k < 14; k++) S.box(2.5, 0.78, 1.15 + k * 0.095, 0.15, 0.02, 0.04, '#1d1630', { noq: true }); });
  if (o.party) partyDecor(S);
  if (night) NIGHT(S.ctx, 0.45);
}
function partyDecor(S) {
  const cols = ['#ff6f9d', '#5bc0ff', '#ffd23f', '#7bd88f', '#b9a1ec'];
  S.decal({ z: 4.49 }, -2.4, 2.1, 4.8, 0.5, (ctx, pw, ph) => { for (let k = 0; k < 16; k++) { ctx.fillStyle = cols[k % 5]; poly(ctx, [[k * pw / 16, 0], [(k + 1) * pw / 16, 0], [(k + 0.5) * pw / 16, ph * 0.8]]); ctx.fill(); } });
}

// ============== STREET / BUS STOP ==============
export function street(S, o = {}) {
  const ctx = S.ctx; sky(ctx, '#78b8ec', '#d4ecf6', H * 0.6); clouds(ctx, 4, 60, 260, 5);
  S.floor(-40, -10, 40, 60, { kind: 'grass', base: '#86c06a', pool: false });
  S.quad([[-40, 0.002, 1.5], [40, 0.002, 1.5], [40, 0.002, 7], [-40, 0.002, 7]], '#5d6176');
  for (let x = -40; x < 40; x += 3) S.quad([[x, 0.004, 4.15], [x + 1.6, 0.004, 4.15], [x + 1.6, 0.004, 4.35], [x, 0.004, 4.35]], '#f4f1ea');
  S.quad([[-40, 0.12, -2.5], [40, 0.12, -2.5], [40, 0.12, 1.5], [-40, 0.12, 1.5]], '#d9cdbb');
  S.quad([[-40, 0.12, 1.5], [40, 0.12, 1.5], [40, 0, 1.52], [-40, 0, 1.52]], '#b9ad9b');
  S.quad([[-40, 0.12, 7], [40, 0.12, 7], [40, 0.12, 9.5], [-40, 0.12, 9.5]], '#d9cdbb');
  house(S, -9, 15, 6, 5, 4.2, '#f2c79a', '#d46b4a'); house(S, -1.5, 15.5, 6.5, 5, 5, '#f4e3c2', '#b9553a'); house(S, 6, 15, 5.5, 5, 4.4, '#e9b8a8', '#7a4b9a'); house(S, 13, 15.5, 6, 5, 4.8, '#cfe3c5', '#d46b4a');
  for (const [x, z, sc] of [[-12, 11, 1.3], [-4.8, 11.5, 1.1], [2.4, 11, 1.2], [9.4, 11.5, 1.25], [16, 11, 1.2]]) S.tree(x, z, sc, '#5fa046');
  fence(S, -14, 18, 10.2, '#f4f1ea');
  streetlamp(S, -3.5, 0.8); streetlamp(S, 8, 0.8);
  if (!o.noShelter) { // bus shelter
    S.q([2.6, 1.2, -0.6], () => { S.box(2.6, 2.3, -0.6, 3.2, 0.12, 1.4, '#3f7a55', { noq: true }); S.box(1.05, 0.12, -1.2, 0.08, 2.2, 0.08, '#3f7a55', { noq: true }); S.box(4.15, 0.12, -1.2, 0.08, 2.2, 0.08, '#3f7a55', { noq: true }); S.box(2.6, 0.12, -1.25, 3.0, 2.1, 0.03, '#bfe3f7', { noq: true, alpha: 0.35 }); S.box(2.6, 0.55, -1.05, 2.2, 0.08, 0.4, '#c98b52', { noq: true }); S.box(2.6, 0.12, -1.05, 0.08, 0.45, 0.3, '#3a3f5c', { noq: true }); });
    S.q([0.6, 1.4, 1.0], () => { S.box(0.6, 0.12, 1.0, 0.06, 2.4, 0.06, '#5d6176', { noq: true }); S.box(0.6, 2.1, 0.98, 0.5, 0.5, 0.04, '#3f7a55', { noq: true }); S.decal({ z: 0.955 }, 0.4, 2.15, 0.4, 0.4, (ctx, pw, ph) => { text(ctx, 'BUS', pw / 2, ph / 2, { size: 13, color: '#fff' }); }); });
  }
}
export function bus(S, x, z, num = '12', col = '#f2bf45', dir = 1) {
  S.shadow(x, z, 5.5, 1.3, 0.35);
  S.q([x, 1.5, z - 1.25], () => {
    S.box(x, 0.35, z, 10, 2.6, 2.5, col, { noq: true, front: col });
    S.box(x, 2.95, z, 9.9, 0.15, 2.4, rgb(shade(col, 0.15)), { noq: true });
    S.decal({ z: z - 1.255 }, x - 4.6, 1.55, 9.2, 1.0, (ctx, pw, ph) => { for (let k = 0; k < 7; k++) { ctx.fillStyle = '#9fd3ee'; rr(ctx, 10 + k * pw / 7, 6, pw / 7 - 20, ph - 12, 8); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; poly(ctx, [[20 + k * pw / 7, 6], [50 + k * pw / 7, 6], [20 + k * pw / 7, ph - 6]]); ctx.fill(); } });
    S.decal({ z: z - 1.255 }, x - 4.9, 0.6, 9.8, 0.25, (ctx, pw, ph) => { ctx.fillStyle = '#3aa39b'; ctx.fillRect(0, 0, pw, ph); });
    S.decal({ z: z - 1.255 }, x + dir * 3.6 - 0.7, 1.1, 1.4, 0.38, (ctx, pw, ph) => { ctx.fillStyle = '#1d1b3a'; rr(ctx, 0, 0, pw, ph, 6); ctx.fill(); text(ctx, num, pw / 2, ph / 2 + 2, { size: ph * 0.8, color: '#ffd23f' }); });
    for (const dx of [-3.3, 3.3]) S.box(x + dx, 0, z - 1.25, 1.0, 0.7, 0.06, '#2a2540', { noq: true });
  });
}

// ============== BUS INTERIOR ==============
export function busInside(S, o = {}) {
  const ctx = S.ctx, t = o.t || 0;
  S.floor(-1.3, -1, 1.3, 12, { kind: 'tiles', base: '#7d8296', line: 'rgba(40,40,60,0.3)', s: 0.6, poolZ: 4 });
  S.ceiling(-1.3, -1, 1.3, 12, 2.3, '#eceaf2');
  for (const side of [-1, 1]) {
    const x = side * 1.3;
    S.wall({ x, z0: -1, z1: 12 }, { base: '#e8e4ee' }, { y0: 0, y1: 2.3 });
    S.decal({ x }, -0.5, 1.0, 12, 0.9, (ctx, pw, ph) => { // windows with scrolling outside
      for (let k = 0; k < 9; k++) { const wx = 20 + k * 135; ctx.save(); rr(ctx, wx, 6, 120, ph - 12, 10); ctx.clip(); const g = ctx.createLinearGradient(0, 0, 0, ph); g.addColorStop(0, '#8cc6ef'); g.addColorStop(1, '#d6ecf5'); ctx.fillStyle = g; ctx.fillRect(wx, 0, 120, ph); const off = (t * 260 * (side > 0 ? 1 : -1)) % 300; for (let j = -2; j < 3; j++) { ctx.fillStyle = '#6aa84f'; circle(ctx, wx + j * 150 + off, ph * 0.75, 40); ctx.fill(); ctx.fillStyle = '#f2c79a'; ctx.fillRect(wx + j * 150 + off + 50, ph * 0.45, 60, 50); } ctx.restore(); ctx.fillStyle = '#c9c4d8'; ctx.fillRect(wx - 6, 0, 6, ph); }
    });
  }
  for (let z = 1; z < 11; z += 1.3) for (const side of [-1, 1]) S.q([side * 0.85, 0.5, z], () => { S.box(side * 0.85, 0.4, z, 0.8, 0.12, 0.5, '#3f62c9', { noq: true }); S.box(side * 0.85, 0.5, z + 0.25, 0.8, 0.65, 0.1, '#3f62c9', { noq: true }); S.box(side * 0.85, 0, z, 0.1, 0.4, 0.1, '#7d8296', { noq: true }); });
  for (let z = 0.5; z < 11; z += 2.6) for (const side of [-1, 1]) S.box(side * 0.42, 0, z, 0.05, 2.3, 0.05, '#ffcc33');
  for (let z = 0; z < 12; z += 2) S.box(0, 2.27, z, 0.5, 0.02, 1.2, '#fffbe8');
}

// ============== CLASSROOM ==============
export function classroom(S, o = {}) {
  const wallC = '#f0e2c4';
  S.floor(-4, -3, 4, 5, { kind: 'tiles', base: '#c7b79a', line: 'rgba(90,70,50,0.25)', s: 0.5, poolX: -1, poolZ: 2 });
  S.wall({ z: 5, x0: -4, x1: 4 }, { base: wallC, wains: 0.9, wainCol: '#7fa0b8' }, { y1: 3 });
  S.wall({ x: -4, z0: -3, z1: 5 }, { base: rgb(shade(wallC, -0.06)), wains: 0.9, wainCol: '#6f90a8', side: 0.04 }, { y1: 3 });
  S.wall({ x: 4, z0: -3, z1: 5 }, { base: rgb(shade(wallC, -0.03)), wains: 0.9, wainCol: '#7fa0b8' }, { y1: 3 });
  S.ceiling(-4, -3, 4, 5, 3, '#f4efe6');
  // board
  S.decal({ z: 5 }, -2.2, 1.0, 4.4, 1.5, (ctx, pw, ph) => { ctx.fillStyle = '#8a5a34'; ctx.fillRect(0, 0, pw, ph); ctx.fillStyle = '#2f5d4a'; ctx.fillRect(10, 10, pw - 20, ph - 20); ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(10, 10, pw - 20, ph - 20); if (o.board) o.board(ctx, pw, ph); ctx.fillStyle = '#8a5a34'; ctx.fillRect(0, ph - 14, pw, 14); });
  for (let k = 0; k < 3; k++) windowOnWall(S, { x: -4 }, -1.8 + k * 2.2, 1.1, 1.5, 1.4, { curtains: null });
  frame(S, { z: 5 }, 2.6, 1.5, 0.8, 0.7, (ctx, w, h) => { ctx.fillStyle = '#ffe6a8'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#5b86d8'; circle(ctx, w / 2, h / 2, h * 0.3); ctx.fill(); ctx.fillStyle = '#7bd88f'; ctx.fillRect(w * 0.3, h * 0.4, w * 0.15, h * 0.15); });
  // teacher desk
  S.shadow(1.6, 3.8, 0.9, 0.5, 0.3);
  S.box(1.6, 0, 3.8, 1.5, 0.78, 0.7, '#b07a45', { front: '#9a6a42' });
  S.bill(1.2, 0.78, 3.75, (ctx, x, y, s) => { ctx.fillStyle = '#e2483c'; circle(ctx, x, y - 0.06 * s, 0.06 * s); ctx.fill(); ctx.fillStyle = '#5b3a1e'; ctx.fillRect(x - 0.005 * s, y - 0.14 * s, 0.01 * s, 0.04 * s); });
  // student desks
  if (!o.noDesks) for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const x = -2.6 + c * 1.6, z = 2.2 - r * 1.4; S.shadow(x, z, 0.45, 0.35, 0.25); S.q([x, 0.4, z - 0.3], () => { S.box(x, 0, z, 0.06, 0.7, 0.06, '#8a8fa6', { noq: true }); S.box(x, 0.7, z, 0.75, 0.05, 0.55, '#d9a066', { noq: true }); }); }
  lightShaft(S, -3.99, -3.99, 1.1, 2.5, 0, 0, 0, 0, 0);
  for (let k = 0; k < 3; k++) { const z0 = -1.8 + k * 2.2; S.glow([[-3.98, 2.5, z0], [-3.98, 2.5, z0 + 1.5], [-1.8, 0.002, z0 + 2.2], [-1.8, 0.002, z0 + 0.7]], '#ffe2a8', 0.14); }
}

// ============== CAFETERIA ==============
export function cafeteria(S, o = {}) {
  const wallC = '#f4d7a6';
  S.floor(-5, -3, 5, 6, { kind: 'checker', a: '#e9e1cf', b: '#c95a4a', s: 0.5, base: '#ddd', poolZ: 2 });
  S.wall({ z: 6, x0: -5, x1: 5 }, { base: wallC, wains: 1.0, wainCol: '#e2914a' }, { y1: 3.2 });
  S.wall({ x: -5, z0: -3, z1: 6 }, { base: rgb(shade(wallC, -0.06)), wains: 1.0, wainCol: '#d6853e', side: 0.04 }, { y1: 3.2 });
  S.wall({ x: 5, z0: -3, z1: 6 }, { base: rgb(shade(wallC, -0.03)), wains: 1.0, wainCol: '#e2914a' }, { y1: 3.2 });
  S.ceiling(-5, -3, 5, 6, 3.2, '#f4efe6');
  S.decal({ z: 6 }, -1.5, 2.2, 3, 0.55, (ctx, pw, ph) => { ctx.fillStyle = '#3aa39b'; rr(ctx, 0, 0, pw, ph, 12); ctx.fill(); text(ctx, 'CAFETERIA', pw / 2, ph / 2 + 2, { size: ph * 0.55, color: '#fff' }); });
  for (let k = 0; k < 2; k++) windowOnWall(S, { x: 5 }, -1.5 + k * 3, 1.2, 1.8, 1.4, { curtains: null });
  // serving counter
  S.q([0, 0.5, 5.0], () => { S.box(0, 0, 5.3, 6, 1.0, 0.8, '#d8dce6', { noq: true, front: '#c3c8d6' }); S.box(0, 1.0, 5.3, 6.1, 0.05, 0.85, '#aab0c0', { noq: true }); S.box(0, 1.35, 5.45, 6.0, 0.03, 0.4, 'rgba(200,230,255,0.5)', { noq: true, alpha: 0.5 }); for (let k = 0; k < 5; k++) S.box(-2.4 + k * 1.2, 1.05, 5.3, 0.8, 0.12, 0.5, ['#ffd26b', '#7bd36a', '#e2483c', '#f3c983', '#ffd26b'][k], { noq: true }); });
  // long tables
  if (!o.noTables) for (let r = 0; r < 2; r++) for (const x of [-2.5, 2.5]) { const z = 2.6 - r * 2.4; S.shadow(x, z, 1.7, 0.6, 0.3); S.q([x, 0.4, z - 0.4], () => { S.box(x, 0, z, 0.1, 0.72, 0.1, '#8a8fa6', { noq: true }); S.box(x, 0.72, z, 3.2, 0.05, 0.8, '#ef8a3c', { noq: true }); S.box(x, 0.42, z - 0.65, 3.2, 0.05, 0.3, '#3aa39b', { noq: true }); S.box(x, 0.42, z + 0.65, 3.2, 0.05, 0.3, '#3aa39b', { noq: true }); }); }
}

// ============== SCHOOL HALLWAY ==============
export function hallway(S, o = {}) {
  const wallC = '#efe2c8';
  S.floor(-2.2, -3, 2.2, 14, { kind: 'checker', a: '#e8e2d4', b: '#5f8fbf', s: 0.55, base: '#ccc', poolZ: 5 });
  S.wall({ x: -2.2, z0: -3, z1: 14 }, { base: wallC, side: 0.04 }, { y1: 3 });
  S.wall({ x: 2.2, z0: -3, z1: 14 }, { base: rgb(shade(wallC, -0.03)) }, { y1: 3 });
  S.wall({ z: 14, x0: -2.2, x1: 2.2 }, { base: '#e7d6b4' }, { y1: 3 });
  S.ceiling(-2.2, -3, 2.2, 14, 3, '#f4efe6');
  S.q([-2.0, 1, 5], () => { for (let z = -1; z < 12; z += 0.42) { S.box(-2.0, 0, z + 0.21, 0.4, 1.85, 0.4, Math.round(z / 0.42) % 2 ? '#3f6fd8' : '#3a5fc0', { noq: true }); } });
  door(S, { x: 2.2 }, 2.0, 1.0, 2.1, '#e2914a', o.doorOpen); door(S, { x: 2.2 }, 7.0, 1.0, 2.1, '#e2914a');
  S.decal({ x: 2.2 }, 3.5, 1.1, 1.8, 1.0, (ctx, pw, ph) => { ctx.fillStyle = '#c98b52'; ctx.fillRect(0, 0, pw, ph); ctx.fillStyle = '#f3e6cc'; ctx.fillRect(8, 8, pw - 16, ph - 16); const cs = ['#ff6f9d', '#5bc0ff', '#ffd23f', '#7bd88f']; for (let k = 0; k < 6; k++) { ctx.fillStyle = cs[k % 4]; ctx.fillRect(20 + (k % 3) * 52, 18 + Math.floor(k / 3) * 38, 40, 30); } });
  for (let z = 0; z < 14; z += 3) S.box(0, 2.97, z, 0.5, 0.02, 1.4, '#fffbe8');
}

// ============== SCHOOLYARD ==============
export function schoolyard(S, o = {}) {
  const ctx = S.ctx; sky(ctx, '#74b6ec', '#d4ecf6', H * 0.55); clouds(ctx, 9, 60, 240, 6);
  S.floor(-30, -10, 30, 40, { kind: 'grass', base: '#7cbc5e', pool: false });
  S.quad([[-30, 0.003, 2], [30, 0.003, 2], [30, 0.003, 9], [-30, 0.003, 9]], '#c9b9a0');
  S.q([0, 3, 14], () => { S.box(0, 0, 16, 30, 6, 4, '#d9744a', { noq: true }); for (let x = -13; x <= 13; x += 2.6) { S.decal({ z: 14 }, x - 0.7, 1.2, 1.4, 1.3, (ctx, pw, ph) => { ctx.fillStyle = '#f4f1ea'; ctx.fillRect(0, 0, pw, ph); ctx.fillStyle = '#8cc6ef'; ctx.fillRect(8, 8, pw - 16, ph - 16); ctx.fillStyle = '#f4f1ea'; ctx.fillRect(pw / 2 - 4, 0, 8, ph); }); S.decal({ z: 14 }, x - 0.7, 3.8, 1.4, 1.3, (ctx, pw, ph) => { ctx.fillStyle = '#f4f1ea'; ctx.fillRect(0, 0, pw, ph); ctx.fillStyle = '#8cc6ef'; ctx.fillRect(8, 8, pw - 16, ph - 16); }); } S.decal({ z: 14 }, -2.5, 5.2, 5, 0.7, (ctx, pw, ph) => { text(ctx, 'MAPLE HIGH', pw / 2, ph / 2, { size: ph * 0.7, color: '#fff' }); }); });
  fence(S, -12, 12, 10, '#e9e4dc');
  for (const [x, z] of [[-8, 11], [7, 11.5], [-14, 9], [14, 9]]) S.tree(x, z, 1.3, '#5fa046');
  S.q([-4, 0.3, 4], () => { S.box(-4, 0.42, 4, 2, 0.06, 0.45, '#c98b52', { noq: true }); S.box(-4.8, 0, 4, 0.06, 0.42, 0.4, '#5d6176', { noq: true }); S.box(-3.2, 0, 4, 0.06, 0.42, 0.4, '#5d6176', { noq: true }); });
}

// ============== PORCH / HOUSE FRONT ==============
export function porch(S, o = {}) {
  const ctx = S.ctx, night = o.night !== false;
  if (night) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#141a4a'); g.addColorStop(0.6, '#2d2f6e'); g.addColorStop(1, '#4a3f7a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); const r = rng(42); for (let k = 0; k < 160; k++) { const x = r() * W, y = r() * H * 0.6, s = r() * 2.2 + 0.4; ctx.globalAlpha = 0.4 + r() * 0.6; ctx.fillStyle = '#fff'; circle(ctx, x, y, s); ctx.fill(); } ctx.globalAlpha = 1; }
  else { sky(ctx, '#78b8ec', '#d4ecf6', H * 0.6); clouds(ctx, 6, 60, 260, 5); }
  S.floor(-30, -10, 30, 40, { kind: 'grass', base: night ? '#3f5f4a' : '#86c06a', pool: false });
  // house front
  S.q([0, 2, 6], () => { S.box(0, 0, 8, 10, 5.2, 4, night ? '#8f7f9a' : '#f4e3c2', { noq: true });
    S.decal({ z: 6 }, -3.6, 1.6, 1.8, 1.4, (ctx, pw, ph) => { ctx.fillStyle = '#f7f3ea'; ctx.fillRect(0, 0, pw, ph); ctx.fillStyle = night ? '#ffd98a' : '#8cc6ef'; ctx.fillRect(10, 10, pw - 20, ph - 20); ctx.fillStyle = '#f7f3ea'; ctx.fillRect(pw / 2 - 4, 0, 8, ph); });
    S.decal({ z: 6 }, 1.8, 1.6, 1.8, 1.4, (ctx, pw, ph) => { ctx.fillStyle = '#f7f3ea'; ctx.fillRect(0, 0, pw, ph); ctx.fillStyle = night ? '#ffd98a' : '#8cc6ef'; ctx.fillRect(10, 10, pw - 20, ph - 20); ctx.fillStyle = '#f7f3ea'; ctx.fillRect(pw / 2 - 4, 0, 8, ph); });
    S.decal({ z: 6 }, -0.5, 0.6, 1.0, 2.1, (ctx, pw, ph) => { ctx.fillStyle = '#3f7a55'; ctx.fillRect(0, 0, pw, ph); ctx.fillStyle = '#ffd23f'; circle(ctx, pw - 14, ph * 0.55, 6); ctx.fill(); ctx.fillStyle = night ? '#ffd98a' : '#bfe3f7'; ctx.fillRect(25, 20, pw - 50, 50); });
  });
  // porch deck, steps, railing, pillars, roof
  S.q([0, 0.3, 4.2], () => { S.box(0, 0, 5, 7, 0.6, 2.2, '#9a6a42', { noq: true, top: '#b07a45' }); S.box(0, 0, 3.7, 1.6, 0.4, 0.4, '#8a5d38', { noq: true, top: '#b07a45' }); S.box(0, 0, 3.4, 1.6, 0.2, 0.3, '#8a5d38', { noq: true, top: '#b07a45' }); for (const x of [-3.4, -1.0, 1.0, 3.4]) S.box(x, 0.6, 4.0, 0.18, 2.6, 0.18, '#f4f1ea', { noq: true }); for (const [x0, x1] of [[-3.4, -1.0], [1.0, 3.4]]) { S.box((x0 + x1) / 2, 1.5, 4.0, x1 - x0, 0.08, 0.08, '#f4f1ea', { noq: true }); for (let x = x0 + 0.2; x < x1; x += 0.25) S.box(x, 0.6, 4.0, 0.05, 0.9, 0.05, '#f4f1ea', { noq: true }); } S.box(0, 3.2, 5, 7.4, 0.15, 2.6, night ? '#5a4a6a' : '#b9553a', { noq: true }); });
  // porch light
  S.bill(-1.4, 2.5, 5.95, (ctx, x, y, s) => { ctx.fillStyle = '#3a3f5c'; rr(ctx, x - 0.09 * s, y - 0.2 * s, 0.18 * s, 0.28 * s, 0.03 * s); ctx.fill(); ctx.fillStyle = '#fff2b8'; rr(ctx, x - 0.06 * s, y - 0.16 * s, 0.12 * s, 0.2 * s, 0.02 * s); ctx.fill(); if (night) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(x, y - 0.06 * s, 0, x, y - 0.06 * s, 2.2 * s); g.addColorStop(0, 'rgba(255,214,140,0.65)'); g.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = g; ctx.fillRect(x - 2.5 * s, y - 2.5 * s, 5 * s, 5 * s); ctx.restore(); } });
  for (const [x, z, sc] of [[-7, 7, 1.4], [7.5, 7.5, 1.3], [-10, 3, 1.1]]) S.tree(x, z, sc, night ? '#3e6b47' : '#5fa046');
  if (o.lawnCrowd) {} // characters are placed by shots
}

// ============== small flying helicopter (2D) ==============
export function helicopter(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * s * 0.05); const ow = s * 0.05;
  ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.5, 0, 0, Math.PI * 2); fillStroke(ctx, '#e2483c', C.ink, ow);
  ctx.beginPath(); ctx.ellipse(s * 0.35, -s * 0.05, s * 0.4, s * 0.3, 0, 0, Math.PI * 2); fillStroke(ctx, '#bfe3f7', C.ink, ow);
  rr(ctx, -s * 2.0, -s * 0.12, s * 1.2, s * 0.22, s * 0.1); fillStroke(ctx, '#e2483c', C.ink, ow);
  ctx.save(); ctx.translate(-s * 2, 0); ctx.rotate(t * 30); ctx.fillStyle = 'rgba(42,27,99,0.6)'; ctx.fillRect(-s * 0.35, -s * 0.04, s * 0.7, s * 0.08); ctx.restore();
  ctx.fillStyle = C.ink; ctx.fillRect(-s * 0.05, -s * 0.75, s * 0.1, s * 0.3);
  const bw = Math.abs(Math.cos(t * 40)) * s * 1.8 + s * 0.2; ctx.fillStyle = 'rgba(42,27,99,0.55)'; rr(ctx, -bw, -s * 0.8, bw * 2, s * 0.08, s * 0.04); ctx.fill();
  ctx.fillStyle = '#fff'; text(ctx, 'NEWS', -s * 0.3, s * 0.08, { size: s * 0.3, color: '#fff' });
  ctx.strokeStyle = C.ink; ctx.lineWidth = ow; ctx.beginPath(); ctx.moveTo(-s * 0.5, s * 0.6); ctx.lineTo(s * 0.6, s * 0.6); ctx.stroke();
  ctx.restore();
}

export const ENVS = { bedroom, kitchen, living, street, busInside, classroom, cafeteria, hallway, schoolyard, porch };

