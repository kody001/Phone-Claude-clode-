// Scene elements. Each returns {t0, z, draw(ctx, t, A)}.
import { C, W, H, clamp, lerp, ease, prog, stroke, blob, wcircle, wrect, rectPts, handText, FONTS, font, wrapLines, withPop, noise, cutPath, jitterPts, smoothPath, strSeed } from './core.js';
import { drawProp } from './props.js';
import { drawStick } from './stick.js';
import { Mascot } from './mascot.js';

let mascotRig = null;
const mascotOf = A => (mascotRig ||= new Mascot(A.mascot));
const keys = (arr, def) => (arr && arr.length ? arr : [[-99, def]]).map(([t, v]) => ({ t, v }));

function enterOffset(t, t0, from, d = .45) {
  const p = clamp((t - t0) / d);
  const e = ease.out(p);
  if (from === 'left') return [-(1 - e) * 1300, 0];
  if (from === 'right') return [(1 - e) * 1300, 0];
  if (from === 'bottom') return [0, (1 - e) * 900];
  if (from === 'top') return [0, -(1 - e) * 900];
  return [0, 0];
}
function exitOffset(t, t1, to, d = .4) {
  if (t1 == null || t < t1) return [0, 0];
  const e = ease.in(clamp((t - t1) / d));
  if (to === 'left') return [-e * 1500, 0];
  if (to === 'right') return [e * 1500, 0];
  if (to === 'bottom') return [0, e * 1000];
  return [0, 0];
}

// ---------- characters ----------
export function mascot(o) {
  const poseKeys = keys(o.poses, 'idle').map(k => ({ t: k.t, pose: k.v }));
  const faceKeys = keys(o.faces, 'smile').map(k => ({ t: k.t, expr: k.v }));
  return { t0: o.at ?? -99, z: o.z ?? 5, draw(ctx, t, A) {
    if (t < (o.at ?? -99)) return;
    let [dx, dy] = o.from && o.from !== 'pop' ? enterOffset(t, o.at, o.from) : [0, 0];
    const [ex, ey] = exitOffset(t, o.out, o.to);
    let x = o.x, y = o.y;
    if (o.move) { for (const [t0, t1, x1, y1] of o.move) { const p = ease.inOut(clamp((t - t0) / (t1 - t0))); if (t >= t0) { x = lerp(x, x1, p); y = lerp(y, y1 ?? y, p); } } }
    let s = o.s ?? .42;
    if (o.from === 'pop') s *= ease.back(clamp((t - o.at) / .35));
    const walking = o.move && o.move.some(([t0, t1]) => t > t0 && t < t1);
    mascotOf(A).draw(ctx, t, { x: x + dx + ex, y: y + dy + ey, s, flip: o.flip, poseKeys, faceKeys, words: A.words, stick: o.stick, lean: o.lean, headRot: o.headRot, walk: walking || o.walk, seed: o.seed || 3 });
  } };
}
export function person(char, o) {
  const poseKeys = keys(o.poses, 'idle').map(k => ({ t: k.t, pose: k.v, legs: o.legs }));
  const faceKeys = keys(o.faces, 'smile').map(k => ({ t: k.t, expr: k.v }));
  return { t0: o.at ?? -99, z: o.z ?? 4, draw(ctx, t, A) {
    if (t < (o.at ?? -99)) return;
    let [dx, dy] = o.from && o.from !== 'pop' ? enterOffset(t, o.at, o.from) : [0, 0];
    const [ex, ey] = exitOffset(t, o.out, o.to);
    let x = o.x, y = o.y;
    if (o.move) for (const [t0, t1, x1, y1] of o.move) { const p = ease.inOut(clamp((t - t0) / (t1 - t0))); if (t >= t0) { x = lerp(x, x1, p); y = lerp(y, y1 ?? y, p); } }
    const walking = o.move && o.move.some(([t0, t1]) => t > t0 && t < t1);
    let s = o.s ?? 1;
    if (o.from === 'pop') s *= ease.back(clamp((t - o.at) / .35));
    if (s <= .01) return;
    drawStick(ctx, t, { ...o, char, x: x + dx + ex, y: y + dy + ey, s, poseKeys, faceKeys, walk: walking || o.walk, words: A.words, hold: o.hold && ((c, hands, tt) => o.hold(c, hands, tt, A)) }, A.img);
  } };
}

// ---------- props / logos / text ----------
export function prop(name, o = {}) {
  return { t0: o.at ?? -99, z: o.z ?? 3, draw(ctx, t, A) {
    const t0 = o.at ?? -99; if (t < t0) return;
    let x = o.x, y = o.y;
    if (o.move) for (const [m0, m1, x1, y1] of o.move) { const p = ease.inOut(clamp((t - m0) / (m1 - m0))); if (t >= m0) { x = lerp(x, x1, p); y = lerp(y, y1 ?? y, p); } }
    const fl = o.float ? Math.sin(t * 2 + (o.x || 0)) * 8 : 0;
    const sh = o.shake && t > o.shake ? Math.sin(t * 40) * 6 * clamp(1 - (t - o.shake) / .8) : 0;
    let s = o.s ?? 1; if (o.grow) { const [g0, g1, s1] = o.grow; s = lerp(s, s1, ease.inOut(clamp((t - g0) / (g1 - g0)))); }
    withPop(ctx, t, t0, x + sh, y + fl, () => { ctx.scale(s, s); drawProp(ctx, name, typeof o.o === 'function' ? o.o(t) : (o.o || {}), t, A); }, { from: o.from || 'pop', rot: (o.rot || 0) * Math.PI / 180 + (o.spin ? t * o.spin : 0), out: o.out, d: o.d || .35 });
  } };
}
export function logo(name, o = {}) {
  return { t0: o.at ?? -99, z: o.z ?? 3, draw(ctx, t, A) {
    const im = A.img[name]; if (!im || t < (o.at ?? -99)) return;
    const w = o.w || 300, h = w * im.height / im.width;
    let x = o.x, y = o.y;
    if (o.move) for (const [m0, m1, x1, y1] of o.move) { const p = ease.inOut(clamp((t - m0) / (m1 - m0))); if (t >= m0) { x = lerp(x, x1, p); y = lerp(y, y1 ?? y, p); } }
    withPop(ctx, t, o.at ?? -99, x, y, () => {
      if (o.card) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(-w / 2 - 26, -h / 2 - 22, w + 52, h + 44, 18); ctx.fill(); ctx.restore(); ctx.strokeStyle = '#161616'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-w / 2 - 26, -h / 2 - 22, w + 52, h + 44, 18); ctx.stroke(); }
      ctx.drawImage(im, -w / 2, -h / 2, w, h);
    }, { from: o.from || 'pop', out: o.out, rot: (o.rot || 0) * Math.PI / 180 });
  } };
}
export function txt(str, o = {}) {
  return { t0: o.at ?? -99, z: o.z ?? 6, draw(ctx, t, A) {
    const t0 = o.at ?? -99; if (t < t0) return;
    if (o.out != null && t > o.out + .2) return;
    const reveal = o.write === false ? 1 : clamp((t - t0) / (o.dur ?? Math.min(1.1, .1 + str.length * .045)));
    const a = o.out != null && t > o.out ? 1 - (t - o.out) / .2 : 1;
    ctx.save(); ctx.globalAlpha *= a;
    const pop = o.pop ? ease.back(clamp((t - t0) / .3)) : 1;
    ctx.translate(o.x, o.y); ctx.scale(pop, pop);
    if (o.box) { font(ctx, o.size || 64, o.fam || FONTS.hand); const w = ctx.measureText(str).width; wrect(ctx, -w / 2 - 24, -(o.size || 64) * .7, w + 48, (o.size || 64) * 1.4, { fill: o.box, w: 5, seed: strSeed(str) }); }
    handText(ctx, str, 0, 0, { size: o.size || 64, fam: o.fam || FONTS.hand, color: o.color || C.ink, align: o.align || 'center', reveal: o.pop ? 1 : reveal, rot: (o.rot || 0) * Math.PI / 180, outline: o.outline || 0, outlineColor: o.outlineColor || '#fff' });
    if (o.under && reveal >= 1) { font(ctx, o.size || 64, o.fam || FONTS.hand); const w = ctx.measureText(str).width; const p = clamp((t - t0 - (o.dur ?? .6)) / .35); stroke(ctx, [[-w / 2, (o.size || 64) * .55], [w / 2, (o.size || 64) * .5]], { w: 7, color: o.underColor || C.red, progress: p, seed: 9 }); }
    ctx.restore();
  } };
}
// big red marker numbers like the reference ("58%", "4 in 10")
export const num = (str, o = {}) => txt(str, { size: 120, fam: FONTS.chalk, color: C.red, dur: .5, ...o });

// chalkboard with handwritten lines
export function board(lines, o = {}) {
  return { t0: o.at ?? -99, z: o.z ?? 2, draw(ctx, t, A) {
    const t0 = o.at ?? -99; if (t < t0) return;
    const w = o.w || 820, h = o.h || 480;
    withPop(ctx, t, t0, o.x, o.y, () => {
      wrect(ctx, -w / 2 - 26, -h / 2 - 26, w + 52, h + 52, { fill: C.boardFrame, w: 6, seed: 501 });
      wrect(ctx, -w / 2, -h / 2, w, h, { fill: C.board, w: 5, seed: 502 });
      ctx.globalAlpha *= .12; for (let i = 0; i < 5; i++) stroke(ctx, [[-w / 2 + 40, -h / 2 + 60 + i * 90], [w / 2 - 80, -h / 2 + 40 + i * 92]], { w: 18, color: '#fff', seed: 503 + i, amp: 6 }); ctx.globalAlpha /= .12;
      const n = lines.length, lh = o.lh || Math.min(110, (h - 60) / n);
      lines.forEach((ln, i) => {
        const L = typeof ln === 'string' ? { text: ln } : ln;
        const la = L.at ?? (t0 + .25 + i * .5);
        if (t < la) return;
        const y = -((n - 1) * lh) / 2 + i * lh;
        const rv = clamp((t - la) / (L.dur ?? Math.min(1.2, .15 + L.text.length * .05)));
        const x = o.align === 'left' ? -w / 2 + 50 : 0;
        handText(ctx, L.text, x, y, { size: L.size || o.size || 76, fam: FONTS.chalk, color: L.color || '#f4f4ec', reveal: rv, align: o.align || 'center' });
        if (L.strike != null && t > L.strike) { font(ctx, L.size || o.size || 76, FONTS.chalk); const tw = ctx.measureText(L.text).width; const x0 = o.align === 'left' ? x : -tw / 2; stroke(ctx, [[x0 - 10, y + 6], [x0 + tw + 10, y - 4]], { w: 9, color: '#ff5a50', progress: clamp((t - L.strike) / .3), seed: i }); }
        if (L.check != null && t > L.check) { const tw = ctx.measureText(L.text).width; handText(ctx, L.mark || '✗', (o.align === 'left' ? x + tw : tw / 2) + 50, y, { size: 80, fam: FONTS.marker, color: L.markColor || '#ff5a50' }); }
      });
    }, { from: o.from || 'pop', out: o.out });
  } };
}

// hand-drawn arrow that draws itself
export function arrow(x1, y1, x2, y2, o = {}) {
  return { t0: o.at ?? -99, z: o.z ?? 7, draw(ctx, t) {
    if (t < (o.at ?? -99)) return; if (o.out != null && t > o.out) return;
    const p = ease.out(clamp((t - (o.at ?? -99)) / (o.dur || .4)));
    const bend = o.bend ?? .18, mx = (x1 + x2) / 2 - (y2 - y1) * bend, my = (y1 + y2) / 2 + (x2 - x1) * bend;
    const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push([(1 - u) ** 2 * x1 + 2 * (1 - u) * u * mx + u * u * x2, (1 - u) ** 2 * y1 + 2 * (1 - u) * u * my + u * u * y2]); }
    const col = o.color || C.red, w = o.w || 9;
    stroke(ctx, pts, { w, color: col, progress: p, seed: o.seed || 7, amp: 1.5 });
    if (p > .97) { const a = Math.atan2(y2 - pts[14][1], x2 - pts[14][0]), L = o.head || 34; stroke(ctx, [[x2 - Math.cos(a - .5) * L, y2 - Math.sin(a - .5) * L], [x2, y2], [x2 - Math.cos(a + .5) * L, y2 - Math.sin(a + .5) * L]], { w, color: col, seed: 3, amp: .6 }); }
    if (o.label) handText(ctx, o.label, mx + (o.lx || 0), my + (o.ly || -30), { size: o.lsize || 44, fam: FONTS.chalk, color: col, reveal: clamp((p - .5) * 2) });
  } };
}
export function circ(x, y, rx, ry, o = {}) { // red marker circle annotation
  return { t0: o.at ?? -99, z: o.z ?? 8, draw(ctx, t) {
    if (t < (o.at ?? -99)) return; if (o.out != null && t > o.out) return;
    const p = ease.out(clamp((t - o.at) / (o.dur || .45)));
    const pts = []; for (let i = 0; i <= 36; i++) { const a = -2.2 + i / 36 * Math.PI * 2.15; pts.push([x + Math.cos(a) * rx * (1 + i * .002), y + Math.sin(a) * ry]); }
    stroke(ctx, pts, { w: o.w || 8, color: o.color || C.red, progress: p, seed: 21, amp: 2 });
  } };
}
export function boxMark(x, y, w, h, o = {}) { // red rectangle like reference
  return { t0: o.at, z: o.z ?? 8, draw(ctx, t) { if (t < o.at) return; if (o.out != null && t > o.out) return; const p = clamp((t - o.at) / .4); stroke(ctx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y - 3]], { w: o.w || 7, color: o.color || C.red, progress: ease.out(p), seed: 33, amp: 1.2 }); } };
}
export function cross(x, y, w, h, o = {}) {
  return { t0: o.at, z: o.z ?? 9, draw(ctx, t) { if (t < o.at) return; const p = clamp((t - o.at) / .35); stroke(ctx, [[x - w / 2, y - h / 2], [x + w / 2, y + h / 2]], { w: o.w || 14, color: C.red, progress: ease.out(p * 2), seed: 41 }); if (p > .5) stroke(ctx, [[x + w / 2, y - h / 2], [x - w / 2, y + h / 2]], { w: o.w || 14, color: C.red, progress: ease.out((p - .5) * 2), seed: 42 }); } };
}
export function bubble(text, o = {}) {
  return { t0: o.at, z: o.z ?? 9, draw(ctx, t) {
    if (t < o.at) return; if (o.out != null && t > o.out) return;
    const size = o.size || 46; font(ctx, size, o.fam || FONTS.hand);
    const lines = wrapLines(ctx, text, o.w || 420), lw = Math.max(...lines.map(l => ctx.measureText(l).width));
    const bw = lw + 60, bh = lines.length * size * 1.15 + 40;
    withPop(ctx, t, o.at, o.x, o.y, () => {
      const tx = (o.tail ? o.tail[0] - o.x : -bw * .3), ty = (o.tail ? o.tail[1] - o.y : bh * .9);
      if (o.think) { for (let i = 1; i <= 3; i++) wcircle(ctx, tx * i / 4, bh / 2 + (ty - bh / 2) * i / 4, 10 - i * 2 + 6, { fill: '#fff', w: 4 }); }
      else blob(ctx, [[-20, bh / 2 - 8], [tx, ty], [24, bh / 2 - 8]], { fill: '#fff', w: 5, seed: 61 });
      const pts = []; for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2; pts.push([Math.cos(a) * bw / 2 * 1.08, Math.sin(a) * bh / 2 * 1.12]); }
      blob(ctx, pts, { fill: '#fff', w: 5, seed: 62 });
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 0, bw / 2, bh / 2, 0, 0, 7); ctx.fill();
      lines.forEach((l, i) => handText(ctx, l, 0, (i - (lines.length - 1) / 2) * size * 1.15, { size, fam: o.fam || FONTS.hand, color: o.color || C.ink }));
    }, { from: 'pop' });
  } };
}
// generic custom draw element
export function custom(fn, o = {}) { return { t0: o.at ?? -99, z: o.z ?? 4, draw(ctx, t, A) { if (t < (o.at ?? -99)) return; if (o.out != null && t > o.out) return; fn(ctx, t, A); } }; }

// ---------- charts ----------
export function bars(o) { // o: {x,y,w,h,at, items:[{label, value, color, at, text}], max}
  return { t0: o.at, z: o.z ?? 3, draw(ctx, t) {
    if (t < o.at) return;
    const n = o.items.length, gap = o.w / n, bw = gap * .55, max = o.max || Math.max(...o.items.map(i => i.value));
    withPop(ctx, t, o.at, 0, 0, () => {
      stroke(ctx, [[o.x - 20, o.y], [o.x + o.w + 10, o.y]], { w: 6, seed: 71 });
      o.items.forEach((it, i) => {
        const a = it.at ?? o.at + .2 + i * .3; if (t < a) return;
        const p = ease.out(clamp((t - a) / .6)), hgt = o.h * it.value / max * p;
        const x = o.x + gap * i + (gap - bw) / 2;
        if (hgt > 2) wrect(ctx, x, o.y - hgt, bw, hgt, { fill: it.color || C.green, w: 5, seed: 72 + i });
        handText(ctx, it.label, x + bw / 2, o.y + 40, { size: o.lsize || 40, fam: FONTS.hand });
        if (p > .9 && it.text) handText(ctx, it.text, x + bw / 2, o.y - hgt - 40, { size: o.tsize || 52, fam: FONTS.chalk, color: it.tcolor || C.ink });
      });
    }, { from: 'fade', d: .2 });
  } };
}
export function lineChart(o) { // o:{x,y,w,h,at,dur,pts:[0..1 values], color, labels:[{i,text,color}]}
  return { t0: o.at, z: o.z ?? 3, draw(ctx, t) {
    if (t < o.at) return;
    const n = o.pts.length, P = o.pts.map((v, i) => [o.x + i / (n - 1) * o.w, o.y + o.h - v * o.h]);
    if (o.axes !== false) { stroke(ctx, [[o.x, o.y - 10], [o.x, o.y + o.h], [o.x + o.w + 20, o.y + o.h]], { w: 5, seed: 81 }); }
    const p = clamp((t - o.at) / (o.dur || 1.4));
    stroke(ctx, P, { w: o.lw || 9, color: o.color || C.red, progress: p, seed: 82, amp: .8 });
    for (const L of (o.labels || [])) { const tp = L.i / (n - 1); if (p >= tp) { const [px, py] = P[L.i]; wcircle(ctx, px, py, 10, { fill: L.color || o.color || C.red, w: 3 }); handText(ctx, L.text, px + (L.dx || 0), py + (L.dy ?? -50), { size: L.size || 52, fam: FONTS.chalk, color: L.color || C.ink }); } }
  } };
}

// ---------- news clipping (re-typeset from the real article's headline) ----------
// c: {outlet, date, headline, lines:[...verified quote lines], note}
export function clip(c, o = {}) {
  const w = o.w || 1180;
  return { t0: o.at ?? -99, z: o.z ?? 2, layout: null, draw(ctx, t, A) {
    const t0 = o.at ?? -99; if (t < t0) return;
    if (!this.layout) this.layout = layoutClip(ctx, c, w);
    const L = this.layout;
    let x = o.x, y = o.y;
    if (o.move) for (const [m0, m1, x1, y1] of o.move) { const p = ease.inOut(clamp((t - m0) / (m1 - m0))); if (t >= m0) { x = lerp(x, x1, p); y = lerp(y, y1 ?? y, p); } }
    y = Math.max(y, L.h / 2 + 40);  // never let a clipping run off the top of the frame
    withPop(ctx, t, t0, x, y, () => {
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.20)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10; ctx.fillStyle = '#fff'; ctx.fillRect(-w / 2, -L.h / 2, w, L.h); ctx.restore();
      ctx.strokeStyle = '#d7d9dd'; ctx.lineWidth = 2; ctx.strokeRect(-w / 2, -L.h / 2, w, L.h);
      ctx.translate(-w / 2, -L.h / 2);
      // outlet bar (plain text attribution, no publisher branding)
      ctx.fillStyle = o.barColor || '#f3f4f6'; ctx.fillRect(1, 1, w - 2, 64);
      font(ctx, 30, FONTS.sans, '800'); ctx.fillStyle = '#1f2937'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(c.outlet.toUpperCase(), 40, 33);
      font(ctx, 26, FONTS.sans, '500'); ctx.fillStyle = '#6b7280'; ctx.textAlign = 'right'; ctx.fillText(c.date || '', w - 40, 33);
      // highlight sweeps (drawn under text)
      for (const hl of (o.hl || [])) {
        const rows = L.rows.filter(r => r.idx >= hl.from && r.idx <= (hl.to ?? hl.from));
        const tot = rows.reduce((s, r) => s + r.w, 0); let acc = 0;
        const p = clamp((t - hl.at) / Math.max(.25, (hl.end ?? hl.at + .8) - hl.at));
        if (t < hl.at) continue;
        for (const r of rows) {
          const seg = clamp((p * tot - acc) / r.w); acc += r.w;
          if (seg <= 0) continue;
          ctx.fillStyle = hl.color || 'rgba(255,225,60,.85)';
          ctx.fillRect(r.x - 6, r.y - r.size * .62, (r.w + 12) * seg, r.size * 1.2);
        }
      }
      for (const r of L.rows) {
        font(ctx, r.size, r.fam, r.weight); ctx.fillStyle = r.color; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(r.text, r.x, r.y);
      }
      for (const b of L.bars) { ctx.fillStyle = '#e5e7eb'; ctx.fillRect(b[0], b[1], b[2], 14); }
      font(ctx, 22, FONTS.sans, '500'); ctx.fillStyle = '#9ca3af'; ctx.textAlign = 'left'; ctx.fillText(c.note || '', 40, L.h - 26);
      for (const bx of (o.box || [])) { if (t < bx.at) continue; const rows = L.rows.filter(r => r.idx >= bx.from && r.idx <= (bx.to ?? bx.from)); const x0 = Math.min(...rows.map(r => r.x)) - 14, x1 = Math.max(...rows.map(r => r.x + r.w)) + 14, y0 = Math.min(...rows.map(r => r.y - r.size * .7)) - 6, y1 = Math.max(...rows.map(r => r.y + r.size * .7)) + 6; stroke(ctx, [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0 - 3]], { w: 6, color: C.red, progress: ease.out(clamp((t - bx.at) / .4)), seed: 33 }); }
    }, { from: o.from || 'up', d: .45, out: o.out });
  } };
}
function layoutClip(ctx, c, w) {
  const rows = []; let y = 64 + 56, idx = 0;
  font(ctx, 54, FONTS.serif, '700');
  for (const l of wrapLines(ctx, c.headline, w - 90)) { rows.push({ text: l, x: 44, y, size: 54, fam: FONTS.serif, weight: '700', color: '#111827', w: ctx.measureText(l).width, idx: 0 }); y += 70; }
  y += 6;
  if (c.byline) { font(ctx, 24, FONTS.sans, '500'); rows.push({ text: c.byline, x: 44, y, size: 24, fam: FONTS.sans, weight: '500', color: '#6b7280', w: ctx.measureText(c.byline).width, idx: -1 }); y += 46; }
  const bars = [];
  (c.lines || []).forEach((para, i) => {
    idx = i + 1; font(ctx, 33, FONTS.sans, '400');
    for (const l of wrapLines(ctx, para, w - 90)) { rows.push({ text: l, x: 44, y, size: 33, fam: FONTS.sans, weight: '400', color: '#1f2937', w: ctx.measureText(l).width, idx }); y += 48; }
    y += 14;
  });
  const nb = c.bars ?? (c.lines && c.lines.length ? 2 : 4);
  for (let i = 0; i < nb; i++) { bars.push([44, y - 6, (w - 88) * (i === nb - 1 ? .55 : .97 - (i % 2) * .06)]); y += 34; }
  return { rows, bars, h: y + 50 };
}
// social-post style quote card (neutral design, real quote)
export function quote(q, o = {}) {
  const w = o.w || 1100;
  return { t0: o.at, z: o.z ?? 3, L: null, draw(ctx, t, A) {
    if (t < o.at) return;
    if (!this.L) { font(ctx, 54, FONTS.sans, '600'); this.L = wrapLines(ctx, '“' + q.text + '”', w - 120); }
    const lines = this.L, h = 200 + lines.length * 72;
    withPop(ctx, t, o.at, o.x, o.y, () => {
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.2)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 28); ctx.fill(); ctx.restore();
      ctx.strokeStyle = '#d1d5db'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 28); ctx.stroke();
      const ax = -w / 2 + 90, ay = -h / 2 + 80;
      ctx.save(); ctx.beginPath(); ctx.arc(ax, ay, 46, 0, 7); ctx.fillStyle = '#f3f4f6'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#d1d5db'; ctx.stroke(); ctx.clip();
      const im = q.avatar && A.img[q.avatar]; if (im) { const iw = 76, ih = iw * im.height / im.width; ctx.drawImage(im, ax - iw / 2, ay - ih / 2, iw, ih); }
      ctx.restore();
      font(ctx, 38, FONTS.sans, '800'); ctx.fillStyle = '#111827'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(q.name, ax + 70, ay - 18);
      font(ctx, 28, FONTS.sans, '500'); ctx.fillStyle = '#6b7280'; ctx.fillText(q.sub || '', ax + 70, ay + 24);
      if (q.platform && A.img[q.platform]) { const im2 = A.img[q.platform], iw = 44, ih = iw * im2.height / im2.width; ctx.drawImage(im2, w / 2 - 90, ay - ih / 2, iw, ih); }
      const y0 = -h / 2 + 175;
      // highlight sweep
      if (o.hl && t > o.hl.at) {
        font(ctx, 54, FONTS.sans, '600');
        const ws = lines.map(l => ctx.measureText(l).width), tot = ws.reduce((a, b) => a + b, 0);
        const p = clamp((t - o.hl.at) / Math.max(.3, o.hl.end - o.hl.at)); let acc = 0;
        lines.forEach((l, i) => { const seg = clamp((p * tot - acc) / ws[i]); acc += ws[i]; if (seg > 0) { ctx.fillStyle = 'rgba(255,225,60,.85)'; ctx.fillRect(-w / 2 + 54, y0 + i * 72 - 36, (ws[i] + 12) * seg, 70); } });
      }
      font(ctx, 54, FONTS.sans, '600'); ctx.fillStyle = '#111827';
      lines.forEach((l, i) => ctx.fillText(l, -w / 2 + 60, y0 + i * 72));
      if (q.foot) { font(ctx, 24, FONTS.sans, '500'); ctx.fillStyle = '#9ca3af'; ctx.fillText(q.foot, -w / 2 + 60, h / 2 - 32); }
    }, { from: o.from || 'up', d: .45, out: o.out });
  } };
}
