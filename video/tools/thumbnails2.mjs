// Second set of thumbnails (data-chart style). Numbers come from the script; chart shapes are illustrative.
import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas';
import fs from 'fs';
import { loadAssets } from '../src/assets.js';
import { Mascot } from '../src/mascot.js';
import { drawStick } from '../src/stick.js';
import { stroke, wcircle, handText, FONTS, font } from '../src/core.js';
import { drawProp } from '../src/props.js';

for (const f of fs.readdirSync('assets/fonts')) GlobalFonts.registerFromPath('assets/fonts/' + f);
async function svg(path, k = 4) {
  let s = fs.readFileSync(path, 'utf8'); const m = s.match(/<svg[^>]*>/)[0];
  const num = a => { const r = m.match(new RegExp(a + '="([\\d.]+)')); return r ? +r[1] : null; };
  const w = num('width'), h = num('height'); let tag = m;
  if (!/viewBox/.test(tag) && w && h) tag = tag.replace('<svg', `<svg viewBox="0 0 ${w} ${h}"`);
  if (w && h) tag = tag.replace(/width="[\d.]+(px)?"/, `width="${w * k}"`).replace(/height="[\d.]+(px)?"/, `height="${h * k}"`);
  return loadImage(Buffer.from(s.replace(m, tag)));
}
const L = {}; for (const k of ['openai', 'oracle', 'coreweave', 'softbank']) L[k] = await svg(`assets/logos/${k}.svg`);
const A = await loadAssets(p => loadImage(fs.readFileSync(p)), './', async p => JSON.parse(fs.readFileSync(p)));
A.img = {}; for (const k of ['openai', 'oracle', 'coreweave', 'softbank']) A.img[k] = L[k];
const M = new Mascot(A.mascot);
const OUT = process.argv[2] || 'out/thumbnails';
fs.mkdirSync(OUT, { recursive: true });
const W = 1920, H = 1080, RED = '#e3262b', GREY = '#9aa0a8', DARK = '#4b5563';

const base = () => { const cv = createCanvas(W, H), ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); return [cv, ctx]; };
const serif = (ctx, size) => font(ctx, size, FONTS.serif, '700');
function title(ctx, lines, x, y, size = 118, align = 'left') { serif(ctx, size); ctx.fillStyle = '#111'; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; lines.forEach((l, i) => ctx.fillText(l, x, y + i * size * 1.12)); }
function label(ctx, text, x, y, size, color = '#111', align = 'left', weight = '700', fam = FONTS.serif) { font(ctx, size, fam, weight); ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y); }
function logo(ctx, k, x, y, w) { const im = L[k], h = w * im.height / im.width; ctx.drawImage(im, x - w / 2, y - h / 2, w, h); }
function mascot(ctx, o) { const { pose, expr, ...rest } = o; M.draw(ctx, 2.0, { seed: 1, ...rest, poseKeys: [{ t: -9, pose: pose || 'idle' }], faceKeys: [{ t: -9, expr }] }); return (rx, ry) => [o.x + (rx - 1392) * o.s, o.y + (ry - 1528) * o.s]; }
function sweat(ctx, x, y, r) { ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.moveTo(0, -r * 1.8); ctx.quadraticCurveTo(r * 1.1, 0, 0, r); ctx.quadraticCurveTo(-r * 1.1, 0, 0, -r * 1.8); ctx.fillStyle = '#7cc7f5'; ctx.fill(); ctx.lineWidth = r * .22; ctx.strokeStyle = '#2b6ea8'; ctx.stroke(); ctx.restore(); }
function save(cv, name) {
  const out = createCanvas(1280, 720), c = out.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(cv, 0, 0, 1280, 720);
  fs.writeFileSync(`${OUT}/${name}.jpg`, out.toBuffer('image/jpeg', 93)); fs.writeFileSync(`${OUT}/${name}_1920.png`, cv.toBuffer('image/png'));
}

// ---------- 4: “Other People’s Balance Sheets.” — revenue vs debt vs promise (vertical bars) ----------
{
  const [cv, ctx] = base();
  title(ctx, ['“Other People’s', 'Balance Sheets.”'], 60, 140, 112);
  const base0 = 900, top = 120, x0 = 1180;
  ctx.strokeStyle = '#111'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0 - 30, base0); ctx.lineTo(1880, base0); ctx.stroke();
  const scale = (base0 - top) / 1400;
  const bars = [['2025 revenue', 13, GREY, '$13B'], ["Partners' debt", 100, DARK, '~$100B'], ['', 1400, RED, '']];
  bars.forEach(([lab, v, col, txt], i) => {
    const bx = x0 + i * 240, bw = i === 2 ? 230 : 170, h = Math.max(10, v * scale);
    ctx.fillStyle = col; ctx.fillRect(bx, base0 - h, bw, h); ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.strokeRect(bx, base0 - h, bw, h);
    if (txt) { label(ctx, txt, bx + bw / 2, base0 - h - 40, 50, '#111', 'center'); label(ctx, lab, bx + bw / 2, base0 + 40, 32, '#444', 'center', '700'); }
  });
  label(ctx, '$1.4T', 1180 + 480 + 115, top + 70, 66, '#fff', 'center'); label(ctx, 'Promised', 1180 + 480 + 115, top + 130, 40, '#fff', 'center');
  ctx.setLineDash([14, 10]); ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(1180 + 240 + 170, base0 - 100 * scale); ctx.lineTo(1180 + 480, base0 - 100 * scale); ctx.stroke(); ctx.setLineDash([]);
  label(ctx, 'Who pays?', 1630, 600, 58, RED, 'right');
  // small character with the loan papers (like the reference's side figure)
  drawStick(ctx, 2, { x: 170, y: 1040, s: .78, char: 'oracle', poseKeys: [{ t: -9, pose: 'hold' }], faceKeys: [{ t: -9, expr: 'worried' }],
    hold: (c, hands) => { c.save(); c.translate((hands.L[0] + hands.R[0]) / 2, hands.L[1] - 10); c.scale(.42, .42); drawProp(c, 'paper', { header: 'LOAN', headerSize: 44, lines: 3, sign: false }, 0); c.restore(); } }, A.img);
  mascot(ctx, { x: 740, y: 1390, s: .86, pose: 'shrug', expr: 'skeptical' });
  save(cv, 'thumb4_balance_sheets');
}
// ---------- 5: "Somebody Else Pays." — who carries the debt (horizontal bars) ----------
{
  const [cv, ctx] = base();
  label(ctx, 'Debt on the books', 60, 70, 44, '#111', 'left');
  const rows = [['oracle', 'Oracle — total debt', 150, RED, '$150B+'], ['coreweave', 'CoreWeave — total debt', 50, GREY, '~$50B'], ['openai', 'OpenAI — own borrowing', 0, GREY, '≈ $0']];
  const x0 = 60, maxW = 980;
  rows.forEach(([k, lab, v, col, txt], i) => {
    const y = 150 + i * 200;
    label(ctx, lab, x0, y, 40, '#333', 'left', '700');
    const w = Math.max(14, v / 150 * maxW);
    ctx.fillStyle = col; ctx.fillRect(x0, y + 40, w, 110); ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.strokeRect(x0, y + 40, w, 110);
    if (v > 40) label(ctx, txt, x0 + 30, y + 95, 66, '#fff', 'left', '800', FONTS.sans); else label(ctx, txt, x0 + w + 30, y + 95, 66, RED, 'left', '800', FONTS.sans);
  });
  label(ctx, '($4B credit line — untouched)', 330, 645, 34, '#666', 'left', '600', FONTS.sans);
    title(ctx, ['Somebody', 'Else Pays.'], 1860, 150, 118, 'right');
  drawStick(ctx, 2, { x: 200, y: 1070, s: .62, char: 'softbank', poseKeys: [{ t: -9, pose: 'scared' }], faceKeys: [{ t: -9, expr: 'fear' }] }, A.img);
  drawStick(ctx, 2, { x: 400, y: 1070, s: .62, char: 'coreweave', poseKeys: [{ t: -9, pose: 'facepalm' }], faceKeys: [{ t: -9, expr: 'sad' }] }, A.img);
  mascot(ctx, { x: 1460, y: 1660, s: 1.0, pose: 'pointL', expr: 'angry' });
  save(cv, 'thumb5_somebody_else_pays');
}
// ---------- 6: "Worse Than 2008?" — cost of insuring Oracle's debt (line chart) ----------
{
  const [cv, ctx] = base();
  title(ctx, ['Worse Than', '2008?'], 60, 150, 124);
  const cx0 = 960, cy0 = 170, cw = 900, ch = 560;
  label(ctx, 'Cost of Insuring Oracle’s Debt', cx0, cy0 - 50, 36, '#111', 'left', '700');
  ctx.strokeStyle = '#ececec'; ctx.lineWidth = 2; for (let i = 0; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(cx0, cy0 + i * ch / 4); ctx.lineTo(cx0 + cw, cy0 + i * ch / 4); ctx.stroke(); }
  // 2008 crisis peak reference line
  const peakY = cy0 + ch * .3;
  ctx.setLineDash([16, 12]); ctx.strokeStyle = '#8a8f98'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx0, peakY); ctx.lineTo(cx0 + cw, peakY); ctx.stroke(); ctx.setLineDash([]);
  label(ctx, '2008 crisis peak', cx0 + 10, peakY - 30, 32, '#6b7280', 'left', '700', FONTS.sans);
  // red line: ~1x in Oct'25 rising past the 2008 peak (5x+)
  const pts = []; const N = 70;
  for (let i = 0; i <= N; i++) { const u = i / N; const v = .14 + .74 * Math.pow(u, 2.1) + Math.sin(i * 1.3) * .018 + Math.sin(i * .41) * .02; pts.push([cx0 + u * cw, cy0 + ch - Math.min(.95, Math.max(.05, v)) * ch]); }
  const k0 = Math.floor(N * .62);
  ctx.beginPath(); ctx.moveTo(pts[k0][0], cy0 + ch); for (let i = k0; i <= N; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[N][0], cy0 + ch); ctx.closePath(); ctx.fillStyle = 'rgba(227,38,43,.28)'; ctx.fill();
  ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.stroke();
  wcircle(ctx, pts[N][0], pts[N][1], 13, { fill: RED, w: 3 });
  label(ctx, '2026', pts[N][0] - 30, pts[N][1] - 10, 58, RED, 'right', '700');
  label(ctx, '5x', cx0 + cw * .66, cy0 + ch * .42, 64, RED, 'center', '800', FONTS.sans);
  ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx0, cy0 + ch); ctx.lineTo(cx0 + cw, cy0 + ch); ctx.stroke();
  label(ctx, "Oct '25", cx0, cy0 + ch + 34, 28, '#777', 'left', '600', FONTS.sans); label(ctx, 'Now', cx0 + cw, cy0 + ch + 34, 28, '#777', 'right', '600', FONTS.sans);
  logo(ctx, 'oracle', cx0 + 160, cy0 + ch * .52, 230);
  drawStick(ctx, 2, { x: 150, y: 1060, s: .7, char: 'banker', poseKeys: [{ t: -9, pose: 'scared' }], faceKeys: [{ t: -9, expr: 'fear' }] }, A.img);
  drawStick(ctx, 2, { x: 340, y: 1060, s: .7, char: 'trader', poseKeys: [{ t: -9, pose: 'headScratch' }], faceKeys: [{ t: -9, expr: 'worried' }] }, A.img);
  const P = mascot(ctx, { x: 660, y: 1660, s: 1.0, pose: 'idle', expr: 'fear' });
  const [a, b] = P(1290, 330); sweat(ctx, a, b, 28); const [c, d] = P(1545, 310); sweat(ctx, c, d, 22);
  save(cv, 'thumb6_worse_than_2008');
}
console.log('done');
