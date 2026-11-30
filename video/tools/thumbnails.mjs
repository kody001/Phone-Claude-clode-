// Three YouTube thumbnails (1280x720) featuring the channel mascot, drawn with the video's own engine.
import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas';
import fs from 'fs';
import { loadAssets } from '../src/assets.js';
import { Mascot } from '../src/mascot.js';
import { stroke, blob, wcircle, wrect, handText, FONTS, C, font } from '../src/core.js';
import { drawProp } from '../src/props.js';

for (const f of fs.readdirSync('assets/fonts')) GlobalFonts.registerFromPath('assets/fonts/' + f);
// load SVG logos at 4x their intrinsic size so they stay crisp when scaled up
async function svg(path, k = 4) {
  let s = fs.readFileSync(path, 'utf8');
  const m = s.match(/<svg[^>]*>/)[0];
  const num = a => { const r = m.match(new RegExp(a + '="([\\d.]+)')); return r ? +r[1] : null; };
  const w = num('width'), h = num('height');
  let tag = m;
  if (!/viewBox/.test(tag) && w && h) tag = tag.replace('<svg', `<svg viewBox="0 0 ${w} ${h}"`);
  if (w && h) tag = tag.replace(/width="[\d.]+(px)?"/, `width="${w * k}"`).replace(/height="[\d.]+(px)?"/, `height="${h * k}"`);
  return loadImage(Buffer.from(s.replace(m, tag)));
}
const L = {};
for (const k of ['openai', 'oracle', 'softbank', 'coreweave', 'nvidia', 'amazon']) L[k] = await svg(`assets/logos/${k}.svg`);
const A = await loadAssets(p => loadImage(fs.readFileSync(p)), './', async p => JSON.parse(fs.readFileSync(p)));
const M = new Mascot(A.mascot);
const OUT = process.argv[2] || 'out/thumbnails';
fs.mkdirSync(OUT, { recursive: true });

const W = 1920, H = 1080;
function logo(ctx, k, x, y, w) { const im = L[k], h = w * im.height / im.width; ctx.drawImage(im, x - w / 2, y - h / 2, w, h); }
function oracleO(ctx, x, y, w) { const h = w * .62; ctx.save(); ctx.translate(x, y); ctx.lineWidth = w * .13; ctx.strokeStyle = '#C74634'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.stroke(); ctx.restore(); }
function title(ctx, text, x, y, size = 150) { font(ctx, size, FONTS.serif, '700'); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#111'; ctx.fillText(text, x, y); }
function pill(ctx, text, x, y, size = 60) { font(ctx, size, FONTS.sans, '800'); const w = ctx.measureText(text).width; ctx.fillStyle = '#fde4e4'; ctx.beginPath(); ctx.roundRect(x, y - size * .85, w + 56, size * 1.45, 18); ctx.fill(); ctx.fillStyle = '#e0302f'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(text, x + 28, y - size * .12); return w + 56; }
// mascot head-and-shoulders, bottom right; returns helpers to place overlays on the face
function mascotBig(ctx, { x, y, s, pose = 'idle', expr = 'shock', flip = false }) {
  M.draw(ctx, 2.0, { x, y, s, flip, poseKeys: [{ t: -9, pose }], faceKeys: [{ t: -9, expr }], seed: 1 });
  const P = (rx, ry) => [x + (rx - 1392) * s * (flip ? -1 : 1), y + (ry - 1528) * s];
  return { P, s };
}
function sweat(ctx, x, y, r) { ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.moveTo(0, -r * 1.8); ctx.quadraticCurveTo(r * 1.1, 0, 0, r); ctx.quadraticCurveTo(-r * 1.1, 0, 0, -r * 1.8); ctx.fillStyle = '#7cc7f5'; ctx.fill(); ctx.lineWidth = r * .22; ctx.strokeStyle = '#2b6ea8'; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(-r * .3, -r * .2, r * .18, r * .35, -.4, 0, 7); ctx.fill(); ctx.restore(); }
function tears(ctx, P, s) {
  for (const ex of [1318, 1462]) { const [x0, y0] = P(ex, 574); const len = 170 * s;
    ctx.save(); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 - 8 * s, y0 + len * .35, x0 + 8 * s, y0 + len * .65, x0, y0 + len);
    ctx.lineWidth = 15 * s; ctx.strokeStyle = 'rgba(90,170,235,.85)'; ctx.stroke(); ctx.lineWidth = 5 * s; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.stroke();
    ctx.restore(); sweat(ctx, x0, y0 + len + 26 * s, 13 * s); }
}
function save(cv, name) {
  const out = createCanvas(1280, 720), c = out.getContext('2d');
  c.imageSmoothingQuality = 'high'; c.drawImage(cv, 0, 0, 1280, 720);
  fs.writeFileSync(`${OUT}/${name}.jpg`, out.toBuffer('image/jpeg', 93));
  fs.writeFileSync(`${OUT}/${name}_1920.png`, cv.toBuffer('image/png'));
}
function base() { const cv = createCanvas(W, H), ctx = cv.getContext('2d'); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); return [cv, ctx]; }

// ---------- 1: "Zero Debt?" — OpenAI in the middle, partners buried in loans ----------
{
  const [cv, ctx] = base();
  ctx.save(); ctx.beginPath(); ctx.arc(560, 640, 640, 0, 7); ctx.fillStyle = '#f3f4f6'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#c9ccd2'; ctx.stroke(); ctx.restore();
  // partners with loan stacks
  const partner = (k, x, y, w) => {
    for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(x + (i % 2) * 10 - 5, y + 190 - i * 30); ctx.rotate((i - 1.5) * .06); ctx.scale(.42, .42); drawProp(ctx, 'paper', { header: 'LOAN', headerSize: 44, lines: 3, sign: false }, 0); ctx.restore(); }
    ctx.save(); ctx.fillStyle = '#fff'; const im = L[k], hh = w * im.height / im.width; ctx.beginPath(); ctx.roundRect(x - w / 2 - 18, y - hh / 2 - 16, w + 36, hh + 32, 16); ctx.fill(); ctx.restore(); logo(ctx, k, x, y, w);
  };
  partner('oracle', 250, 200, 290); partner('coreweave', 990, 210, 300); partner('softbank', 290, 700, 290);
  // OpenAI in the middle with almost no debt
  ctx.save(); ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(0,0,0,.15)'; ctx.shadowBlur = 24; ctx.beginPath(); ctx.roundRect(470, 520, 460, 150, 26); ctx.fill(); ctx.restore();
  logo(ctx, 'openai', 700, 595, 380);
  font(ctx, 64, FONTS.sans, '800'); ctx.fillStyle = '#1f9d47'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.save(); ctx.fillStyle = '#e3f6e8'; ctx.beginPath(); ctx.roundRect(520, 700, 360, 86, 20); ctx.fill(); ctx.restore(); ctx.fillText('DEBT ≈ $0', 700, 744);
  // red arrows: loans pushed onto partners
  for (const [x1, y1, x2, y2] of [[470, 560, 340, 450], [480, 676, 380, 790], [880, 515, 960, 455]]) { stroke(ctx, [[x1, y1], [x2, y2]], { w: 12, color: '#e0302f', seed: x2 }); const a = Math.atan2(y2 - y1, x2 - x1); stroke(ctx, [[x2 - Math.cos(a - .5) * 40, y2 - Math.sin(a - .5) * 40], [x2, y2], [x2 - Math.cos(a + .5) * 40, y2 - Math.sin(a + .5) * 40]], { w: 12, color: '#e0302f' }); }
  handText(ctx, '~$100B in loans', 610, 900, { size: 76, fam: FONTS.marker, color: '#e0302f', rot: -.04 });
  title(ctx, 'Zero Debt?', 1120, 190, 150);
  mascotBig(ctx, { x: 1560, y: 1700, s: 1.12, pose: 'pointL', expr: 'skeptical' });
  save(cv, 'thumb1_zero_debt');
}
// ---------- 2: "Uh oh..." — cost to insure Oracle's debt, up 5x ----------
{
  const [cv, ctx] = base();
  const x0 = 70, y0 = 260, w = 1180, h = 700;
  ctx.strokeStyle = '#e6e7ea'; ctx.lineWidth = 3; for (let i = 0; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(x0, y0 + i * h / 4); ctx.lineTo(x0 + w, y0 + i * h / 4); ctx.stroke(); }
  font(ctx, 34, FONTS.sans, '600'); ctx.fillStyle = '#8a8f98'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText("Oct'25", x0, y0 + h + 18); ctx.textAlign = 'right'; ctx.fillText("Nov'26", x0 + w, y0 + h + 18);
  // jagged rising line (illustrative shape; endpoints = the script's "5x")
  const pts = []; let v = .14; const N = 60;
  for (let i = 0; i <= N; i++) { const target = .14 + (.86 * Math.pow(i / N, 1.6)); v = target + Math.sin(i * 1.7) * .03 + Math.sin(i * .63) * .025; pts.push([x0 + i / N * w, y0 + h - Math.max(.05, Math.min(.98, v)) * h]); }
  ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.lineWidth = 9; ctx.strokeStyle = '#e0302f'; ctx.lineJoin = 'round'; ctx.stroke();
  const [ex, ey] = pts[pts.length - 1]; wcircle(ctx, ex, ey, 14, { fill: '#e0302f', w: 4 });
  // hand-drawn red arrow toward the spike
  stroke(ctx, [[640, 330], [860, 300], [1080, 330]], { w: 12, color: '#e0302f', seed: 5 }); stroke(ctx, [[1040, 300], [1084, 332], [1036, 362]], { w: 12, color: '#e0302f' });
  logo(ctx, 'oracle', 900, 800, 330); font(ctx, 38, FONTS.sans, '700'); ctx.fillStyle = '#555'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('cost to insure Oracle’s debt', 900, 875);
  const pw = pill(ctx, '↑ 5x', 70, 150, 72);
  title(ctx, 'Uh oh...', 70 + pw + 36, 190, 140);
  const { P, s } = mascotBig(ctx, { x: 1590, y: 1690, s: 1.12, pose: 'idle', expr: 'fear' });
  const [hx, hy] = P(1290, 330); sweat(ctx, hx, hy, 30); const [hx2, hy2] = P(1540, 300); sweat(ctx, hx2, hy2, 24); const [hx3, hy3] = P(1580, 430); sweat(ctx, hx3, hy3, 20);
  save(cv, 'thumb2_uh_oh');
}
// ---------- 3: "It's a Circle." — money looping between the same few companies ----------
{
  const [cv, ctx] = base();
  const cx = 600, cy = 590, R = 400;
  ctx.beginPath(); ctx.arc(cx, cy, R + 70, 0, 7); ctx.fillStyle = '#f3f4f6'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#d3d6db'; ctx.stroke();
  font(ctx, 560, FONTS.serif, '700'); ctx.fillStyle = 'rgba(63,174,73,.20)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', cx, cy + 20);
  const nodes = [['openai', -90, 300], ['nvidia', -18, 270], ['amazon', 54, 250], ['oracle', 126, 260], ['softbank', 198, 280]];
  const pos = nodes.map(([k, deg]) => [cx + Math.cos(deg * Math.PI / 180) * R, cy + Math.sin(deg * Math.PI / 180) * R]);
  // red curved arrows between neighbours (clockwise)
  for (let i = 0; i < nodes.length; i++) {
    const a0 = (nodes[i][1] + 16) * Math.PI / 180, a1 = (nodes[(i + 1) % nodes.length][1] - 16 + (i === nodes.length - 1 ? 360 : 0)) * Math.PI / 180;
    const pts = []; for (let k = 0; k <= 20; k++) { const a = a0 + (a1 - a0) * k / 20; pts.push([cx + Math.cos(a) * (R - 6), cy + Math.sin(a) * (R - 6)]); }
    stroke(ctx, pts, { w: 12, color: '#e0302f', seed: i, amp: 1 });
    const [px, py] = pts[20], [qx, qy] = pts[17], an = Math.atan2(py - qy, px - qx);
    stroke(ctx, [[px - Math.cos(an - .55) * 38, py - Math.sin(an - .55) * 38], [px, py], [px - Math.cos(an + .55) * 38, py - Math.sin(an + .55) * 38]], { w: 12, color: '#e0302f' });
  }
  nodes.forEach(([k, deg, w], i) => { const [x, y] = pos[i]; ctx.save(); ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = 20; const im = L[k], hh = w * im.height / im.width; ctx.beginPath(); ctx.roundRect(x - w / 2 - 22, y - hh / 2 - 20, w + 44, hh + 40, 22); ctx.fill(); ctx.restore(); logo(ctx, k, x, y, w); });
  title(ctx, 'It’s a Circle.', 1110, 190, 140);
  const { P, s } = mascotBig(ctx, { x: 1590, y: 1700, s: 1.12, pose: 'idle', expr: 'worried' });
  tears(ctx, P, s);
  save(cv, 'thumb3_circle');
}
console.log('thumbnails written to', OUT);
