// TUESDAY — IQ 100
import { CU, MS, FS, W, H, C, clamp, lerp, ease, rr, circle, text, rng, P, lab, aura, seg, look, label, chip, callout, speech, thought, bokeh, dots, burst, check, cross, arrow, sparkles, marks, win, pop, inn, io, fadeOut, pulse, badge, I, table, chair, couch, crowdSpec, walk, walkSpeed, run, drawChar, drawDog, dayCard, dialTurn, sparkle, whooshLines, blurOverlay, fillStroke } from './common.js';

const walker = (st, x0, dir, rate = 1) => x0 + dir * walkSpeed(rate) * st.t;
const dinner = { warmth: 1.25 };

// screen-space card that pops in (used for quick lists)
export function card(ctx, x, y, w, h, a, fn, { rot = 0, bg = '#fffaf0' } = {}) {
  if (a <= 0) return; const s = 0.6 + 0.4 * Math.min(1.08, a);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = clamp(a * 1.5);
  ctx.save(); ctx.shadowColor = 'rgba(40,20,80,0.35)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14; rr(ctx, -w / 2, -h / 2, w, h, 34); ctx.fillStyle = bg; ctx.fill(); ctx.restore();
  rr(ctx, -w / 2, -h / 2, w, h, 34); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke();
  ctx.save(); rr(ctx, -w / 2, -h / 2, w, h, 34); ctx.clip(); fn(ctx, w, h); ctx.restore(); ctx.restore();
}
// side view of a little bus (screen space)
export function busIcon(ctx, x, y, s, num = '12', col = '#f2bf45') {
  ctx.save(); ctx.translate(x, y);
  rr(ctx, -s, -s * 0.55, s * 2, s * 0.9, s * 0.16); fillStroke(ctx, col, C.ink, s * 0.045);
  for (let k = 0; k < 4; k++) { rr(ctx, -s * 0.82 + k * s * 0.4, -s * 0.42, s * 0.32, s * 0.3, s * 0.05); fillStroke(ctx, '#bfe3f7', C.ink, s * 0.03); }
  rr(ctx, s * 0.72, -s * 0.42, s * 0.2, s * 0.6, s * 0.04); fillStroke(ctx, '#bfe3f7', C.ink, s * 0.03);
  rr(ctx, -s * 0.3, -s * 0.78, s * 0.6, s * 0.26, s * 0.06); fillStroke(ctx, '#2a1b63', C.ink, s * 0.03); text(ctx, num, 0, -s * 0.64, { size: s * 0.2, color: '#ffd23f' });
  for (const wx of [-0.6, 0.6]) { circle(ctx, wx * s, s * 0.35, s * 0.2); fillStroke(ctx, '#3a3f5c', C.ink, s * 0.04); circle(ctx, wx * s, s * 0.35, s * 0.08); ctx.fillStyle = '#c9c4d8'; ctx.fill(); }
  ctx.restore();
}
// cafeteria long table + benches drawn live (so sitters sort in between)
export function cafTable(h, x, z) {
  h.S.q([x, 0.4, z + 0.35], () => { h.S.box(x, 0, z, 0.1, 0.72, 0.1, '#8a8fa6', { noq: true }); h.S.box(x, 0.72, z, 3.2, 0.05, 0.8, '#ef8a3c', { noq: true }); h.S.box(x, 0.42, z - 0.65, 3.2, 0.05, 0.3, '#3aa39b', { noq: true }); });
  h.S.q([x, 0.4, z + 0.66], () => h.S.box(x, 0.42, z + 0.65, 3.2, 0.05, 0.3, '#3aa39b', { noq: true }));
}
// a chess board lying on a table (billboard)
export function boardBill(c, x, y, s, n = 6) {
  c.save(); c.translate(x, y - 0.03 * s); c.scale(1, 0.38); c.fillStyle = '#5b3a1e'; c.fillRect(-0.22 * s, -0.22 * s, 0.44 * s, 0.44 * s);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#7a4b2a' : '#f3e6cc'; c.fillRect((i - 4) * 0.05 * s, (j - 4) * 0.05 * s, 0.05 * s, 0.05 * s); } c.restore();
  for (let k = 0; k < n; k++) { const px = x + (k - (n - 1) / 2) * 0.06 * s, py = y - 0.04 * s - (k % 2) * 0.02 * s; c.fillStyle = k % 2 ? '#3a2f5a' : '#fbfaff'; c.strokeStyle = C.ink; c.lineWidth = 2; c.beginPath(); c.ellipse(px, py, 0.016 * s, 0.03 * s, 0, 0, Math.PI * 2); c.fill(); c.stroke(); }
}
// bell curve with one marker
export function curve(ctx, st, { mark = 100, who = 'cody', tag = 'AVERAGE', iq = 100, tagBg = '#ffffff' } = {}) {
  const x0 = 140, x1 = 1780, y = 900, px = v => x0 + (v - 40) / (180 - 40) * (x1 - x0);
  const k = seg(st.t, 0, 0.8, 0, 1, ease.outC);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, x0 + (x1 - x0) * k + 10, H); ctx.clip();
  ctx.beginPath(); for (let v = 40; v <= 180; v += 1) { const g = Math.exp(-Math.pow((v - 100) / 15, 2) / 2); const xx = px(v), yy = y - g * 300; v === 40 ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy); } ctx.lineTo(px(180), y); ctx.lineTo(px(40), y); ctx.closePath(); ctx.fillStyle = 'rgba(185,161,236,0.55)'; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
  for (const v of [50, 100, 150]) text(ctx, String(v), px(v), y + 50, { size: 44, color: C.ink });
  const a = pop(st.t, 0.6); if (a > 0) { ctx.save(); ctx.globalAlpha = clamp(a); const an = drawChar(ctx, who, px(mark), y - 305 * Math.exp(-Math.pow((mark - 100) / 15, 2) / 2) + 6, 72, { t: st.t, eyes: 'happy', mouth: 'smile', aR: [150, 10], hR: 'open', bob: Math.sin(st.t * 3) * 0.01 }); if (iq) badge(ctx, an.head[0], an.head[1] - 72 * 1.45, iq, 72, { a: 1 }); ctx.restore(); }
  chip(ctx, px(mark) + 330, 300, tag, { size: 60, a: pop(st.t, 1.0), bg: tagBg, rot: 0.04 });
}
// one panel of a ticked list
function tickPanel(ctx, st, i, x, t0, draw, ok) {
  const a = pop(st.t, t0); card(ctx, x, 520, 500, 560, a, (c, w, h) => { draw(c, w, h); }, { rot: (i - 1) * 0.03 });
  const b = pop(st.t, t0 + 0.45); if (b > 0) { if (ok) check(ctx, x + 170, 760, 120 * Math.min(1, b), clamp(b)); else marks(ctx, 'question', x + 170, 720, 140, st.t, b); }
}

export const C3 = [
  dayCard('Tuesday. Six fifty-nine', 'TUESDAY', { music: 'curious' }),
  dialTurn('One hundred. Click', 50, 100),
  // glasses
  { at: "It's like putting on glasses", iq: 100, env: 'bedroom', cam: MS(0.4, 2.2, -4), move: 'in',
    draw(ctx, st, h) { const k = seg(st.t, 0.3, 1.1, 0, 1, ease.outC); h.char('cody', 0.4, 2.2, P(st.t, 1, { eyes: k > 0.9 ? 'wide' : 'squint', brows: k > 0.9 ? 'raised' : 'focus', mouth: k > 0.9 ? 'o' : 'flat' }), { badge: { pop: Math.max(0, 1 - st.t * 2.5) } }); },
    ui(ctx, st) { const k = seg(st.t, 0.25, 1.05, 0, 1, ease.outBack), cy = lerp(-200, 470, k), clear = seg(st.t, 1.4, 2.1, 0, 1);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); for (const s of [-1, 1]) ctx.ellipse(W / 2 + s * 250, cy, 220 + clear * 900, 170 + clear * 700, 0, 0, Math.PI * 2); ctx.clip('evenodd'); blurOverlay(ctx, 14, 1 - clear); ctx.fillStyle = `rgba(255,255,255,${0.18 * (1 - clear)})`; ctx.fillRect(0, 0, W, H); ctx.restore();
      const ga = 1 - clear; if (ga > 0.01) { ctx.save(); ctx.globalAlpha = ga; ctx.strokeStyle = C.ink; ctx.lineWidth = 26; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(W / 2 + s * 250, cy, 220, 170, 0, 0, Math.PI * 2); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(W / 2 - 40, cy - 20); ctx.quadraticCurveTo(W / 2, cy - 60, W / 2 + 40, cy - 20); ctx.stroke(); ctx.strokeStyle = '#6a52c9'; ctx.lineWidth = 14; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(W / 2 + s * 250, cy, 220, 170, 0, 0, Math.PI * 2); ctx.stroke(); } ctx.restore(); } },
    sfx: [[0.02, 'pop_badge', 0.8], [0.3, 'whoosh_small', 0.5], [1.05, 'ding', 0.7]] },
  // shoes / buses / cereal
  { at: 'Shoes: easy. Buses: easy', bg(ctx, st) { dots(ctx, { bg: '#f3e9fb' }); }, move: 'in',
    draw(ctx, st) { const d = st.d;
      tickPanel(ctx, st, 0, 420, 0.05, (c, w, h) => { c.fillStyle = '#ffe9c9'; c.fillRect(-w / 2, -h / 2, w, h); I.shoe(c, -95, 40, 120, { side: 'L', flip: true }); I.shoe(c, 95, 40, 120, { side: 'R' }); text(c, 'SHOES', 0, -h / 2 + 70, { size: 54, color: C.ink }); }, true);
      tickPanel(ctx, st, 1, 960, d * 0.25, (c, w, h) => { c.fillStyle = '#d9f0ff'; c.fillRect(-w / 2, -h / 2, w, h); busIcon(c, 0, 50, 165, '12'); text(c, 'BUSES', 0, -h / 2 + 70, { size: 54, color: C.ink }); }, true);
      tickPanel(ctx, st, 2, 1500, d * 0.55, (c, w, h) => { c.fillStyle = '#fff1c9'; c.fillRect(-w / 2, -h / 2, w, h); I.cerealBox(c, 0, 230, 160, { t: st.t }); text(c, 'CEREAL', 0, -h / 2 + 70, { size: 54, color: C.ink }); }, false); },
    sfx: [[0.05, 'pop', 0.5], [0.5, 'ding', 0.5], ['d0.25', 'pop', 0.5], ['d0.25+0.45', 'ding', 0.5], ['d0.55', 'pop', 0.5], ['d0.55+0.45', 'boing_small', 0.5]] },
  // bus: sports page sigh
  { at: 'On the bus, the man next to you', env: 'busInside', liveBg: true, cam: look(0.85, 0.95, 2.3, 3.9, 30, 4, 50), move: 'in',
    draw(ctx, st, h) { const s = st.t > st.d * 0.6 && st.t < st.d * 0.85; h.char('cody', 0.62, 2.3, P(st.t, 1, { sit: true, eyes: s ? 'closed' : 'open', mouth: s ? 'o' : 'smile', look: 0.6, lookY: 0.3 }), { y: 0.33 }); h.char('driver', 1.08, 2.32, P(st.t, 7, { sit: true, eyes: s ? 'closed' : 'open', mouth: s ? 'o' : 'flat', lookY: 0.5, keepArms: { L: 1, R: 1 }, aL: [40, -80], aR: [40, -80], hL: 'hold', hR: 'hold' }), { y: 0.33, after: (c, a, R) => I.newspaper(c, (a.hands.L[0] + a.hands.R[0]) / 2, a.hands.L[1] - R * 0.25, R * 1.25, { rot: 0.04, title: 'SPORTS' }) }); },
    ui(ctx, st) { const a = pop(st.t, st.d * 0.6) * fadeOut(st.t, st.d * 0.88, 0.2); if (a > 0) chip(ctx, W / 2 + 100, 230, 'SIGH...', { size: 64, a, rot: -0.05 }); const b = pop(st.t, st.d * 0.86); if (b > 0) marks(ctx, 'heart', W / 2 + 120, 250, 120, st.t, b); },
    sfx: [[0, 'bus_idle', 0.35], ['d0.6', 'sigh_two', 0.8], ['d0.86', 'chime_warm', 0.5]] },
  // average
  { at: "At one hundred, you're average", bg(ctx, st) { dots(ctx, { bg: '#f0e7fb' }); }, move: 'in',
    draw(ctx, st) { curve(ctx, st, { mark: 100, tag: 'AVERAGE', iq: 100 }); }, sfx: [[0.05, 'whoosh', 0.5], [0.6, 'pop_up', 0.6], [1.0, 'pop', 0.5]] },
  // C plus / jokes / history
  { at: 'You get a C plus on a spelling quiz', bg(ctx, st) { bokeh(ctx, st.t, { top: '#d7e7f6', bot: '#a9c3e2' }); }, move: 'in',
    draw(ctx, st) { I.quizPaper(ctx, W / 2, H / 2 + 30, 760, 900, { title: 'SPELLING QUIZ', checks: 6, grade: 'C+', gradeA: pop(st.t, 0.9), rot: -0.03 }); I.stamp(ctx, W / 2 + 300, H / 2 - 120, 220, 'C+', pop(st.t, 0.9), { rot: -0.18 }); }, sfx: [[0.9, 'stamp', 0.7]] },
  { at: 'You get a C plus on a spelling quiz', frac: 0.3, env: 'schoolyard', cam: MS(0.2, 4.5, 0, { d: 3.8, fov: 46 }), move: 'in',
    draw(ctx, st, h) { const lp = st.t > 0.9; h.char('leo', 0.75, 4.5, P(st.t, 3, { eyes: lp ? 'happy' : 'open', mouth: lp ? 'laugh' : 'talk', talking: lp ? 0 : 0.8, laughing: lp ? 1 : 0, arms: lp ? undefined : 'present', look: -0.6 })); h.char('cody', -0.35, 4.5, P(st.t, 1, { eyes: lp ? 'happy' : 'open', mouth: lp ? 'laugh' : 'smile', look: 0.6, laughing: lp ? 1 : 0, headRot: lp ? undefined : 0, aL: lp ? undefined : [12, 8], hL: lp ? undefined : null })); },
    ui(ctx, st) { const a = pop(st.t, 0.9); if (a > 0) { chip(ctx, 330, 420, 'HA HA!', { size: 58, a, rot: -0.08, bg: '#ffd23f' }); chip(ctx, 1560, 330, 'HA!', { size: 52, a: pop(st.t, 1.05), rot: 0.08 }); } }, sfx: [[0.9, 'laugh_pair', 0.7]] },
  { at: 'You get a C plus on a spelling quiz', frac: 0.66, env: 'classroom', envOpts: { board: histBoard }, soft: 3, cam: CU(-1.0, 1.0, 0, { ty: 1.0 }), move: 'in',
    draw(ctx, st, h) { h.char('cody', -1.0, 1.0, P(st.t, 1, { sit: true, eyes: 'tired', brows: 'flat', mouth: 'flat', arms: 'chin', headRot: -6 }), { y: 0.3, after: (c, a, R) => marks(c, 'zzz', a.head[0] + R * 1.3, a.head[1] - R * 1.2, R * 0.9, st.t, pop(st.t, 0.6)) }); },
    ui(ctx, st) { label(ctx, 'HISTORY', '2:14 PM', lab(st)); }, sfx: [[0.1, 'clock_tick', 0.4], [0.6, 'yawn', 0.6]] },
  // hot dog debate
  { at: 'At lunch, you and Leo argue', env: 'cafeteria', envOpts: { noTables: true }, cam: look(2.5, 1.05, 2.9, 3.5, 0, 6, 48), move: 'in',
    draw(ctx, st, h) { const turn = Math.floor(st.t / 1.1) % 2; const fin = st.t > st.d * 0.68; h.char('cody', 2.05, 3.25, P(st.t, 1, { sit: true, eyes: fin ? 'happy' : 'focus', brows: fin ? 'neutral' : 'angry', mouth: fin ? 'laugh' : (turn ? 'flat' : 'talk'), talking: fin || turn ? 0 : 1, laughing: fin ? 1 : 0, look: 0.6, aR: fin ? undefined : (turn ? [12, 8] : [80, -30]), hR: 'point' }), { y: 0.33 }); h.char('leo', 2.95, 3.25, P(st.t, 3, { sit: true, eyes: fin ? 'happy' : 'focus', brows: fin ? 'neutral' : 'angry', mouth: fin ? 'laugh' : (turn ? 'talk' : 'flat'), talking: fin || !turn ? 0 : 1, laughing: fin ? 1 : 0, look: -0.6, aL: fin ? undefined : (turn ? [80, -30] : [12, 8]), hL: 'point' }), { y: 0.33 }); cafTable(h, 2.5, 2.6); h.S.bill(2.5, 0.78, 2.5, (c, x, y, s) => I.hotdog(c, x, y - 0.04 * s, 0.42 * s, 0.05)); },
    ui(ctx, st) { const fin = st.t > st.d * 0.68; if (!fin) { const turn = Math.floor(st.t / 1.1) % 2; const a = pop(st.t % 1.1, 0.05); chip(ctx, turn ? 1320 : 600, 250, turn ? 'NOT A SANDWICH!' : "IT'S A SANDWICH!", { size: 52, a, rot: turn ? 0.05 : -0.05 }); } else { chip(ctx, W / 2, 210, 'NOBODY WINS', { size: 62, a: pop(st.t, st.d * 0.68), bg: '#ffd23f' }); } },
    sfx: [[0.05, 'pop', 0.4], [1.15, 'pop', 0.4], [2.25, 'pop', 0.4], [3.35, 'pop', 0.4], ['d0.68', 'laugh_pair', 0.6]] },
  // nothing solved, nothing broken — walking home
  { at: "You don't solve anything", env: 'street', liveBg: true, cam: (st) => look(walker(st, -3.0, 1) + 0.3, 1.0, 0.6, 4.4, 0, 3, 46), move: 'still',
    draw(ctx, st, h) { const x = walker(st, -3.0, 1); h.char('cody', x, 0.6, walk(st.t, 1, { eyes: 'happy', mouth: 'smile' }), { after: (c, a, R) => marks(c, 'notes', a.head[0] + R * 1.2, a.head[1] - R * 1.1, R * 0.8, st.t, pop(st.t, 0.4)) }); }, sfx: [[0, 'footsteps', 0.35, { dur: 'shot' }], [0.4, 'whistle', 0.5]] },
  { at: "It's the most normal day of your life", env: 'street', liveBg: true, cam: (st) => look(walker(st, 1.0, 1) + 0.05, 1.0, 0.6, 4.6, 0, 3, 46), move: 'still',
    draw(ctx, st, h) { const x = walker(st, 1.0, 1); h.char('leo', x + 0.55, 0.7, walk(st.t + 0.35, 1, { eyes: 'happy', mouth: 'talk', talking: 0.5, look: -0.3 })); h.char('cody', x - 0.5, 0.55, walk(st.t, 1, { eyes: 'happy', mouth: 'smile', look: 0.3 })); }, sfx: [[0, 'footsteps', 0.35, { dur: 'shot' }]] },
  { at: "It's the most normal day of your life", frac: 0.55, env: 'street', soft: 3, cam: look(0.85, 1.1, 0.65, 3.5, 0, 3, 42), move: 'in',
    draw(ctx, st, h) { h.char('leo', 1.25, 0.7, P(st.t, 3, { eyes: 'happy', mouth: 'smile', look: -0.4 })); h.char('cody', 0.35, 0.55, P(st.t, 1, { eyes: 'open', mouth: 'smile', look: 0.6 }), { badgeA: 0.9 }); },
    ui(ctx, st) { const a = pop(st.t, 0.4); if (a > 0) sparkles(ctx, W / 2 + 330, 380, 120, st.t, 6); }, sfx: [[0.3, 'chime_warm', 0.5]] },
  // nobody expects anything
  { at: 'Nobody expects anything from an average guy', env: 'hallway', cam: look(0, 1.05, 4.0, 5.4, 0, 3, 50), move: 'in',
    draw(ctx, st, h) { h.char('cody', 0.1, 3.4, P(st.t, 1, { eyes: 'happy', mouth: 'smile' })); const lanes = [-1.45, -0.8, 0.95, 1.55, -1.5, 1.4]; for (let i = 0; i < 6; i++) { const away = i % 2 === 0; const v = walkSpeed() * 0.9; const span = 9; const ph = ((st.t * v + i * 1.7) % span); const z = away ? 1.0 + ph : 10 - ph; h.char(crowdSpec(60 + i), lanes[i], z, walk(st.t + i * 0.4, 0, { eyes: 'open', mouth: 'smile', view: away ? 'back' : undefined, look: 0 })); } },
    ui(ctx, st) { chip(ctx, W / 2, 200, 'NO PRESSURE', { size: 56, a: pop(st.t, 0.6) }); }, sfx: [[0, 'crowd_hall', 0.3, { dur: 'shot' }], [0.6, 'pop', 0.4]] },
  // Maya chess at dinner
  { at: 'But at dinner, Maya slides the chess board', env: 'kitchen', envOpts: { noTable: true }, grade: dinner, cam: look(0.2, 1.0, 1.9, 3.4, 0, 6, 46), move: 'in',
    draw(ctx, st, h) { const k = seg(st.t, 0.4, 1.4, 0, 1, ease.outC); chair(h.S, -0.4, 2.38); chair(h.S, 0.8, 2.38); h.char('cody', -0.4, 2.32, P(st.t, 1, { sit: true, eyes: 'open', mouth: 'smile', look: 0.5, lookY: 0.4 }), { y: 0.3 }); h.char('maya', 0.8, 2.32, P(st.t, 5, { sit: true, eyes: 'smug', brows: 'angry', mouth: 'smirk', look: -0.6, aL: k < 1 ? [60, -40] : [12, 8], hL: 'open' }), { y: 0.42 }); table(h.S, 0.2, 1.6, 1.7, 1.0, 0.76); h.S.bill(lerp(0.75, -0.2, k), 0.78, 1.45, (c, x, y, s) => boardBill(c, x, y, s)); },
    sfx: [[0.4, 'slide_wood', 0.7]] },
  { at: 'But at dinner, Maya slides the chess board', frac: 0.5, bg(ctx, st) { ctx.fillStyle = '#a8703f'; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 8; k++) { ctx.fillStyle = k % 2 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.05)'; ctx.fillRect(0, k * 140, W, 138); } }, move: 'in',
    draw(ctx, st) { const P0 = I.defaultPieces(); const n = Math.min(12, Math.floor(st.t / (st.d * 0.75) * 12) + 1); for (let k = 0; k < n; k++) { const p = P0[(k * 7) % P0.length]; if (p.w) p.gone = true; } I.chessTop(ctx, W / 2 - 220, H / 2, 860, { pieces: P0, flash: n % 8 });
      ctx.save(); rr(ctx, 1380, 330, 400, 200, 30); fillStroke(ctx, '#2a1b63', C.ink, 6); text(ctx, 'MOVE', 1580, 380, { size: 40, color: '#b9a1ec' }); text(ctx, String(n), 1580, 465, { size: 100, color: '#ffffff' }); ctx.restore(); },
    ui(ctx, st) { const a = pop(st.t, st.d * 0.8); if (a > 0) I.stamp(ctx, W / 2 - 220, H / 2, 130, 'CHECKMATE', a); },
    sfx: [[0, 'chess_place', 0.5], [0.35, 'chess_place', 0.5], [0.7, 'chess_place', 0.5], [1.05, 'chess_place', 0.5], ['d0.8', 'stamp', 0.8]] },
  // victory dance
  { at: 'She does a little victory dance', env: 'kitchen', grade: dinner, cam: look(0.6, 0.75, 2.9, 3.4, 0, 6, 46), move: 'in',
    draw(ctx, st, h) { const b = Math.abs(Math.sin(st.t * 6)); h.char('maya', 0.35, 2.9, P(st.t, 5, { eyes: 'happy', mouth: 'grin', aL: [150 + b * 20, -20], aR: [150 + (1 - b) * 20, -20], hL: 'open', hR: 'open', bob: -b * 0.05, headRot: Math.sin(st.t * 6) * 8 })); h.dog(1.05, 2.95, { t: st.t, wag: 6, tongue: true }, { R: 0.22, y: Math.abs(Math.sin(st.t * 6 + 1)) * 0.12 }); },
    ui(ctx, st) { sparkles(ctx, W / 2 - 150, 330, 260, st.t, 8, '#ffd23f'); marks(ctx, 'notes', W / 2 + 330, 300, 120, st.t, pop(st.t, 0.4)); }, sfx: [[0, 'tada_small', 0.6], [0.2, 'dance_loop', 0.5, { dur: 'shot' }], [0.5, 'bark', 0.5]] },
  // small voice
  { at: 'And somewhere in the back of your head', env: 'kitchen', soft: 3, grade: { ...dinner, vignette: 1.6 }, cam: MS(-0.4, 2.3, -4, { ty: 1.0, d: 3.2 }), move: 'in',
    draw(ctx, st, h) { const k = st.t / st.d; h.char('cody', -0.4, 2.32, P(st.t, 1, { sit: true, eyes: k > 0.55 ? 'squint' : 'open', brows: k > 0.55 ? 'angry' : 'neutral', mouth: k > 0.55 ? 'smirk' : 'flat', look: 0.4 }), { y: 0.3, after: (c, a, R) => thought(c, a.head[0] + R * 2.9, a.head[1] - R * 1.1, R * 3.4, R * 1.4, { tx: a.head[0] + R * 1.0, ty: a.head[1] - R * 0.6, a: pop(st.t, st.d * 0.4), draw: (cc) => text(cc, 'tomorrow, she WON\'T.', a.head[0] + R * 2.9, a.head[1] - R * 1.1, { size: R * 0.3, color: C.ink, font: 'Patrick Hand', weight: '400' }) }) }); },
    sfx: [['d0.4', 'whisper_swell', 0.6], ['d0.6', 'sneaky', 0.5]], music: 'sneaky' },
];

function histBoard(ctx, pw, ph) { text(ctx, 'HISTORY', pw * 0.3, ph * 0.24, { size: ph * 0.14, color: 'rgba(255,255,255,0.85)', font: 'Patrick Hand', weight: '400' }); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(pw * 0.1, ph * 0.6); ctx.lineTo(pw * 0.9, ph * 0.6); ctx.stroke(); for (const [k, y] of [[0.15, '1492'], [0.4, '1620'], [0.65, '1776'], [0.85, '1789']]) { ctx.beginPath(); ctx.moveTo(pw * k, ph * 0.55); ctx.lineTo(pw * k, ph * 0.65); ctx.stroke(); text(ctx, y, pw * k, ph * 0.76, { size: ph * 0.09, color: 'rgba(255,255,255,0.8)', font: 'Patrick Hand', weight: '400' }); } }
