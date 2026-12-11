// Screen-space graphics: title, day labels, phone UI with view counter, money pops, fact cards, news, calls, chant, outro.
import { W, H, clamp, lerp, ease, TAU, rgba, shade, rr, ell, poly, text, hash } from './lib.js';
import { drawChar } from './chars.js';
import { CAST } from './cast.js';
import { drawAnimal } from './animals.js';
import { PROPS } from './props.js';

const INK = '#1b0f2a';
const fmt = (n) => (n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M' : Math.round(n).toLocaleString('en-US'));
const popIn = (lt, d = 0.35) => ease.back(clamp(lt / d));
const fadeOut = (o, lt) => (o.dur ? clamp((o.dur - lt) / 0.25) : 1);
function panel(x, X, Y, w, h, r, fill, o = {}) { x.save(); x.shadowColor = 'rgba(10,4,24,0.45)'; x.shadowBlur = 30; x.shadowOffsetY = 10; rr(x, X, Y, w, h, r); x.fillStyle = fill; x.fill(); x.restore(); rr(x, X, Y, w, h, r); x.lineWidth = o.lw ?? 6; x.strokeStyle = o.ink ?? INK; x.stroke(); }
const T = (x, s, X, Y, size, color = '#fff', o = {}) => text(x, s, X, Y, { size, color, stroke: o.stroke ?? 0, strokeColor: INK, align: o.align, ...o });

function miniScene(x, scene, t, w, h) { // tiny painted scene for the phone screen (phone-local coords, centre origin)
  const g = x.createLinearGradient(0, -h / 2, 0, h / 2);
  const sky = { cat: ['#ffb36a', '#ffe0a0'], parrot: ['#8ad0f0', '#e8f6ff'], studio: ['#3a2a6a', '#8a4ac0'], park: ['#9ad0f0', '#d8f0c0'], hero: ['#2a2a4a', '#5a3a6a'] }[scene] || ['#8e6fb8', '#e9b98a'];
  g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); x.fillStyle = g; x.fillRect(-w / 2, -h / 2, w, h);
  x.fillStyle = scene === 'studio' ? '#2a1a4a' : '#7a9a5a'; x.fillRect(-w / 2, h * 0.28, w, h);
  const S = (o) => ({ t, face: {}, blink: false, ...o });
  if (scene === 'cat') { x.save(); x.translate(w * 0.18, h * 0.42); x.scale(0.26, 0.26); PROPS.bin.draw(x, {}); x.restore(); drawAnimal(x, 'cat:stray', S({ x: w * 0.18, y: h * 0.42 - 78, s: 0.3, face: { mouth: Math.max(0, Math.sin(t * 12)) * 0.5 } }), {}); }
  if (scene === 'parrot' || scene === 'studio') drawAnimal(x, scene === 'studio' ? 'bird:parrot' : 'bird:grey', S({ x: w * 0.2, y: h * 0.3, s: 0.36, face: { mouth: Math.max(0, Math.sin(t * 10)) * 0.6 } }), {});
  drawChar(x, CAST.cody, { x: -w * 0.16, y: h * 0.5, s: 0.25, arms: scene === 'cat' ? [[0.14, 0.08], [1.4, 1.5]] : [[0.14, 0.08], [0.5, 1.9]], face: { brow: scene === 'cat' ? -0.5 : 0.5, ang: scene === 'cat' ? 0.4 : 0, mouth: Math.max(0, Math.sin(t * 9)) * 0.5 }, t, blink: false });
}
function phoneUI(x, o, lt, t) {
  const p = popIn(lt, 0.4), cx = o.x ?? 1360, cy = o.y ?? 470, s = (o.s ?? 1) * (0.6 + 0.4 * p), w = 360, h = 700;
  x.save(); x.translate(cx, cy + (1 - p) * 80); x.scale(s, s); x.rotate(o.rot ?? 0.04); x.globalAlpha = clamp(p * 1.5) * fadeOut(o, lt);
  panel(x, -w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 52, '#1c1826', { lw: 6 });
  x.save(); rr(x, -w / 2, -h / 2, w, h, 40); x.clip(); x.fillStyle = '#0e0c14'; x.fillRect(-w / 2, -h / 2, w, h);
  x.save(); x.translate(0, -60); rr(x, -w / 2, -170, w, 340, 0); x.clip(); miniScene(x, o.scene || 'cat', t, w, 340); x.restore();
  // app chrome
  T(x, o.title || '@ifventure.clips', -w / 2 + 24, -h / 2 + 40, 22, '#fff', { align: 'left', weight: 700 });
  F(x, -w / 2 + 24, 140, w - 48, 6, '#3a3446'); F(x, -w / 2 + 24, 140, (w - 48) * clamp(lt / (o.d ?? 3)), 6, '#ff3a5a');
  const u = ease.out(clamp((lt - 0.3) / (o.d ?? 2.6))), v = lerp(o.from ?? 0, o.to ?? 48000, u);
  T(x, '👁', -w / 2 + 40, 200, 34, '#fff');
  T(x, fmt(v), -w / 2 + 70, 200, 52, '#ffffff', { align: 'left' }); T(x, 'VIEWS', -w / 2 + 72, 246, 24, '#b8b0d0', { align: 'left', weight: 800 });
  for (let i = 0; i < 3; i++) { const ph = (lt * 0.8 + i / 3) % 1; x.save(); x.globalAlpha = Math.sin(ph * Math.PI); T(x, '♥', w / 2 - 50 + Math.sin(lt * 3 + i) * 10, 240 - ph * 220, 40, '#ff3a6a'); x.restore(); }
  if (o.rec) { x.fillStyle = (t * 2) % 1 < 0.6 ? '#ff2a3a' : '#7a1a20'; ell(x, -w / 2 + 34, -h / 2 + 80, 9, 9); x.fill(); T(x, 'REC', -w / 2 + 52, -h / 2 + 81, 20, '#fff', { align: 'left' }); }
  x.restore(); x.restore();
}
function F(x, X, Y, w, h, c) { x.fillStyle = c; x.fillRect(X, Y, w, h); }

const OV = {
  title(x, o, lt) {
    const p = popIn(lt, 0.5), a = fadeOut(o, lt); x.save(); x.globalAlpha = a; x.translate(W / 2, 470); x.scale(0.7 + 0.3 * p, 0.7 + 0.3 * p); x.rotate(-0.02 + Math.sin(lt * 1.4) * 0.008);
    const lines = o.lines || ['WHAT IF YOU COULD', 'UNDERSTAND EVERY', "ANIMAL'S LANGUAGE?"];
    lines.forEach((s, i) => { const y = (i - (lines.length - 1) / 2) * 118; T(x, s, 0, y + 8, 104, 'rgba(10,4,24,0.6)', { stroke: 0 }); T(x, s, 0, y, 104, i === 2 ? '#ffd84a' : '#ffffff', { stroke: 20 }); });
    x.restore();
  },
  label(x, o, lt) { // day / time chip, slides in from the left
    const p = ease.out(clamp(lt / 0.35)), a = fadeOut(o, lt); x.save(); x.globalAlpha = a; x.font = '900 66px Inter, sans-serif'; const tw = x.measureText(o.text).width;
    const X = lerp(-tw - 200, 60, p), Y = 60; panel(x, X, Y, tw + 140, 112, 56, o.c || '#ffd84a'); T(x, o.icon || '☀', X + 60, Y + 58, 52, INK); T(x, o.text, X + 108, Y + 59, 66, INK, { align: 'left' }); x.restore();
  },
  phone(x, o, lt, t) { phoneUI(x, o, lt, t); },
  money(x, o, lt) {
    const p = popIn(lt, 0.4), a = fadeOut(o, lt); x.save(); x.globalAlpha = a; x.translate(o.x ?? W / 2, o.y ?? 330); x.rotate(-0.05 + Math.sin(lt * 2) * 0.02); x.scale(p * (o.s ?? 1), p * (o.s ?? 1));
    for (let i = 0; i < 10; i++) { const an = (i / 10) * TAU + lt; x.save(); x.globalAlpha = 0.5 * a; x.fillStyle = '#fff6b0'; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 360, an, an + 0.18); x.fill(); x.restore(); }
    if (o.who) T(x, o.who, 0, -112, 46, '#ffffff', { stroke: 12 });
    T(x, o.text, 0, 12, 150, '#7aff6a', { stroke: 26 }); T(x, o.text, 0, 6, 150, '#3ad04a', { stroke: 0 }); x.restore();
  },
  fact(x, o, lt) {
    const p = ease.out(clamp(lt / 0.4)), a = fadeOut(o, lt), w = o.w ?? 720, h = o.h ?? 300, X = (o.x ?? W - w - 70) + (1 - p) * 300, Y = o.y ?? 110;
    x.save(); x.globalAlpha = a * p; panel(x, X, Y, w, h, 34, '#fff8ec'); x.save(); rr(x, X, Y, w, 74, 34); x.clip(); x.fillStyle = o.c || '#5a3ac0'; x.fillRect(X, Y, w, 74); x.restore();
    T(x, (o.icon ? o.icon + '  ' : '') + (o.title || 'FUN FACT'), X + 34, Y + 39, 38, '#fff', { align: 'left' });
    (o.lines || []).forEach((s, i) => T(x, s, X + 34, Y + 120 + i * 54, 40, INK, { align: 'left', weight: 800 })); x.restore();
  },
  clock(x, o, lt, t) { const p = popIn(lt, 0.35), a = fadeOut(o, lt); x.save(); x.globalAlpha = a; x.translate(o.x ?? W / 2, o.y ?? 250); x.scale(p, p); panel(x, -260, -100, 520, 200, 30, '#12101c', { ink: '#5a4a8a' }); const blink = (t * 2) % 1 < 0.5 ? ':' : ' '; T(x, (o.text || '3:12').replace(':', blink), -30, 6, 120, '#ff5a5a', { font: 'monospace' }); T(x, o.ap || 'AM', 180, 40, 40, '#ff8a8a'); x.restore(); },
  news(x, o, lt) {
    const p = ease.out(clamp(lt / 0.4)); x.save();
    x.fillStyle = '#c0141e'; x.fillRect(0, 610 + (1 - p) * 300, W * p, 90); T(x, o.head || 'BREAKING NEWS', 60, 657 + (1 - p) * 300, 50, '#fff', { align: 'left' });
    x.fillStyle = '#ffffff'; x.fillRect(0, 700, W, 84); x.save(); x.beginPath(); x.rect(0, 700, W, 84); x.clip(); x.font = '900 46px Inter, sans-serif'; x.fillStyle = INK; x.textBaseline = 'middle'; const s = o.ticker || ''; const tw = x.measureText(s).width + 200; const off = (lt * 260) % tw; x.fillText(s, W - off, 743); x.fillText(s, W - off + tw, 743); x.restore();
    if (o.big) { const q = popIn(lt - 0.5, 0.4); x.save(); x.translate(W / 2, 360); x.scale(q, q); x.rotate(-0.04); T(x, o.big, 0, 0, 230, '#ffd84a', { stroke: 30 }); x.restore(); }
    x.restore();
  },
  calls(x, o, lt) {
    (o.items || []).forEach((it, i) => { const lt2 = lt - (it.at ?? i * 0.7); if (lt2 < 0) return; const p = ease.back(clamp(lt2 / 0.35)), X = W - 640, Y = 90 + i * 150; x.save(); x.translate((1 - p) * 700, 0); x.rotate(Math.sin(lt2 * 30) * 0.01 * clamp(1 - lt2)); panel(x, X, Y, 580, 124, 30, '#ffffff'); ell(x, X + 64, Y + 62, 40, 40); x.fillStyle = it.c || '#3ad07a'; x.fill(); T(x, it.icon || '📞', X + 64, Y + 64, 40, '#fff'); T(x, it.label, X + 124, Y + 46, 38, INK, { align: 'left' }); T(x, it.sub || 'Incoming call…', X + 124, Y + 90, 28, '#6a5a8a', { align: 'left', weight: 700 }); x.restore(); });
  },
  chant(x, o, lt) { const a = fadeOut(o, lt); x.save(); x.globalAlpha = a; for (let i = 0; i < 2; i++) { const b = Math.abs(Math.sin(lt * 5.2 + i * 1.5)); x.save(); x.translate(W / 2 + (i ? 300 : -300), 230 + i * 120 - b * 24); x.rotate((i ? 1 : -1) * 0.05); x.scale(0.9 + b * 0.15, 0.9 + b * 0.15); T(x, o.text || 'ANIMAL BOY!', 0, 0, 110, i ? '#ff7a5a' : '#ffd84a', { stroke: 22 }); x.restore(); } x.restore(); },
  rec(x, o, lt, t) { x.save(); x.strokeStyle = '#ffffff'; x.lineWidth = 8; const m = 60, l = 90; for (const [cx, cy, sx, sy] of [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]]) { x.beginPath(); x.moveTo(cx, cy + sy * l); x.lineTo(cx, cy); x.lineTo(cx + sx * l, cy); x.stroke(); } x.fillStyle = (t * 2) % 1 < 0.6 ? '#ff2a3a' : 'rgba(0,0,0,0)'; ell(x, 130, 130, 18, 18); x.fill(); T(x, 'REC', 160, 132, 44, '#ffffff', { align: 'left', stroke: 8 }); const s = Math.floor(lt); T(x, `00:${String(s).padStart(2, '0')}`, W - 130, 132, 40, '#ffffff', { align: 'right', stroke: 8 }); x.restore(); },
  stamp(x, o, lt) { const p = clamp(lt / 0.18), sc = lerp(2.4, 1, ease.out(p)), a = fadeOut(o, lt); x.save(); x.globalAlpha = clamp(p * 2) * a; x.translate(o.x ?? W / 2, o.y ?? 300); x.rotate(o.rot ?? -0.12); x.scale(sc, sc); x.font = `900 ${o.size ?? 120}px Inter, sans-serif`; const tw = x.measureText(o.text).width; rr(x, -tw / 2 - 40, -(o.size ?? 120) * 0.62, tw + 80, (o.size ?? 120) * 1.24, 24); x.lineWidth = 14; x.strokeStyle = o.c || '#e8333a'; x.stroke(); T(x, o.text, 0, 6, o.size ?? 120, o.c || '#e8333a'); x.restore(); },
  words(x, o, lt) { (o.items || []).forEach(([s, at], i) => { const l2 = lt - at; if (l2 < 0) return; const p = popIn(l2, 0.25); x.save(); x.translate(o.x ?? W / 2, (o.y ?? 260) + i * (o.dy ?? 0)); x.rotate((i % 2 ? 1 : -1) * 0.04); x.scale(p, p); T(x, s, 0, 0, o.size ?? 140, (o.cs || ['#ffd84a', '#ff7a5a', '#7ad0ff', '#7aff8a'])[i % 4], { stroke: 24 }); x.restore(); }); },
  views(x, o, lt) { const u = ease.out(clamp(lt / (o.d ?? 1.2))), v = lerp(o.from ?? 0, o.to, u), p = popIn(lt, 0.3), a = fadeOut(o, lt); x.save(); x.globalAlpha = a; x.translate(o.x ?? W / 2, o.y ?? 300); x.scale(p * (1 + 0.04 * Math.sin(lt * 8)), p); T(x, '▶ ' + fmt(v), 0, 0, o.size ?? 150, '#ffffff', { stroke: 24 }); T(x, o.label || 'VIEWS', 0, (o.size ?? 150) * 0.78, 56, '#ffd84a', { stroke: 12 }); x.restore(); },
  offer(x, o, lt) { const p = popIn(lt, 0.35), a = fadeOut(o, lt); x.save(); x.globalAlpha = a; x.translate(o.x ?? W / 2, o.y ?? 300); x.rotate(o.rot ?? -0.03); x.scale(p, p); panel(x, -380, -140, 760, 280, 30, '#fffaf0'); T(x, o.who, 0, -70, 44, '#5a4a7a'); T(x, o.text, 0, 40, 120, '#2aa83a', { stroke: 0 }); x.restore(); },
  question(x, o, lt) { const p = ease.out(clamp(lt / 0.5)), a = fadeOut(o, lt); x.save(); x.globalAlpha = a * p; x.fillStyle = 'rgba(14,6,30,0.55)'; x.fillRect(0, 0, W, H); (o.lines || []).forEach((s, i) => { const q = popIn(lt - i * 0.25, 0.35); x.save(); x.translate(W / 2, (o.y ?? 360) + i * 110); x.scale(q, q); T(x, s, 0, 0, o.size ?? 86, i === (o.hi ?? 99) ? '#ffd84a' : '#ffffff', { stroke: 18 }); x.restore(); }); x.restore(); },
  bigtext(x, o, lt) { const p = popIn(lt, 0.3), a = fadeOut(o, lt); x.save(); x.globalAlpha = a; x.translate(o.x ?? W / 2, o.y ?? 300); x.rotate(o.rot ?? -0.03); x.scale(p * (o.s ?? 1), p * (o.s ?? 1)); T(x, o.text, 0, 0, o.size ?? 130, o.c || '#ffd84a', { stroke: 24 }); if (o.sub) T(x, o.sub, 0, (o.size ?? 130) * 0.8, 52, '#ffffff', { stroke: 12 }); x.restore(); },
  name(x, o, lt) { const p = popIn(lt, 0.3), a = fadeOut(o, lt); x.save(); x.globalAlpha = a; x.translate(o.x, o.y); x.scale(p, p); x.rotate(o.rot ?? -0.04); x.font = '900 46px Inter, sans-serif'; const tw = x.measureText(o.text).width; panel(x, -tw / 2 - 30, -40, tw + 60, 80, 40, o.c || '#ffffff'); poly(x, [[-16, 38], [16, 38], [0, 62]]); x.fillStyle = o.c || '#ffffff'; x.fill(); T(x, o.text, 0, 2, 46, INK); x.restore(); },
  memory(x, o, lt) { x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgba(255,214,160,0.5)'; x.fillRect(0, 0, W, H); x.restore(); x.save(); const g = x.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.85); g.addColorStop(0, 'rgba(255,250,240,0)'); g.addColorStop(1, 'rgba(255,250,240,0.85)'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore(); },
  icons(x, o, lt) { (o.items || []).forEach((it, i) => { const l2 = lt - (it.at ?? i * 0.5); if (l2 < 0) return; const p = popIn(l2, 0.3); x.save(); x.translate(it.x, it.y); x.scale(p, p); panel(x, -90, -90, 180, 180, 40, it.c || '#ffffff'); T(x, it.icon, 0, 6, 96, INK); if (it.label) T(x, it.label, 0, 140, 40, '#ffffff', { stroke: 10 }); x.restore(); }); },
};
export function drawOverlay(ctx, o, lt, t, sh) { const f = OV[o.k]; if (!f) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); f(ctx, o, lt, t, sh); ctx.restore(); }
