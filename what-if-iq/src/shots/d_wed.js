// WEDNESDAY — IQ 150
import { CU, MS, FS, W, H, C, clamp, lerp, ease, rr, circle, text, rng, P, lab, aura, seg, look, label, chip, callout, speech, thought, bokeh, dots, burst, check, cross, arrow, sparkles, marks, win, pop, inn, io, fadeOut, pulse, badge, bigDial, I, table, chair, couch, crowdSpec, CAST, walk, walkSpeed, run, drawChar, dayCard, dialTurn, sparkle, whooshLines, paper, pizza, fillStroke } from './common.js';
import { card, cafTable } from './c_tue.js';
import { chessTable } from './a_open.js';

const walker = (st, x0, dir, rate = 1) => x0 + dir * walkSpeed(rate) * st.t;
const dinner = { warmth: 1.25 };
export const HIST = { ...CAST.west, col: '#8a5a34', sh: '#6e4527', tie: '#2f9b5b', hair: 'combover', hairCol: '#9a96a8', hairSh: '#7a7688', glasses: 'round', stache: '#9a96a8' };
export const SCI = { ...CAST.chem, hair: 'short', hairCol: '#3a2a22', hairSh: '#2a1d16', goggles: false, lashes: false, glasses: 'square' };
export const PRINCIPAL = { ...CAST.suit, col: '#2a3350', sh: '#1f263c', tie: '#c8323a', hair: 'combover', hairCol: '#c9c4d8', hairSh: '#a8a3b8' };

// light bulb above a head
export function bulb(ctx, x, y, s, on = 1, t = 0) {
  ctx.save(); ctx.translate(x, y);
  if (on > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 2.4); g.addColorStop(0, `rgba(255,236,150,${0.8 * on})`); g.addColorStop(1, 'rgba(255,236,150,0)'); ctx.fillStyle = g; ctx.fillRect(-s * 2.5, -s * 2.5, s * 5, s * 5); ctx.restore();
    ctx.strokeStyle = `rgba(255,214,90,${on})`; ctx.lineWidth = s * 0.1; ctx.lineCap = 'round'; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + 0.2; const r0 = s * 1.2, r1 = s * (1.55 + 0.1 * Math.sin(t * 10 + k)); ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke(); } }
  circle(ctx, 0, 0, s * 0.85); fillStroke(ctx, on > 0.5 ? '#ffe46b' : '#f4f1ea', C.ink, s * 0.08);
  rr(ctx, -s * 0.38, s * 0.7, s * 0.76, s * 0.5, s * 0.1); fillStroke(ctx, '#b9b4c9', C.ink, s * 0.08);
  ctx.strokeStyle = C.ink; ctx.lineWidth = s * 0.06; ctx.beginPath(); ctx.moveTo(-s * 0.2, s * 0.6); ctx.lineTo(-s * 0.1, 0); ctx.lineTo(s * 0.1, 0); ctx.lineTo(s * 0.2, s * 0.6); ctx.stroke();
  ctx.restore();
}
// grade staircase (skip a grade... or three)
function stairs(ctx, st) {
  const steps = ['10TH', '11TH', '12TH', 'COLLEGE'];
  for (let i = 0; i < 4; i++) { const x = 330 + i * 360, y = 880 - i * 150; ctx.save(); rr(ctx, x, y, 360, H - y + 40, 0); fillStroke(ctx, ['#b9a1ec', '#a58ae0', '#8f6fe0', '#ffd23f'][i], C.ink, 7); text(ctx, steps[i], x + 180, y + 70, { size: 54, color: i === 3 ? C.ink : '#ffffff' }); ctx.restore(); }
  const t1 = st.d * 0.5; const hop = st.t < t1 ? seg(st.t, 0.3, 0.9, 0, 1) : 1 + seg(st.t, t1, st.d * 0.92, 0, 2, ease.io);
  const i = Math.min(3, hop), fi = Math.floor(i), fr = i - fi; const x = 330 + 180 + i * 360, y = 880 - fi * 150 - (fr > 0 ? 150 * ease.io(fr) : 0) - Math.sin(fr * Math.PI) * 120;
  const a = drawChar(ctx, 'cody', x, y, 70, { t: st.t, eyes: fi >= 3 ? 'wide' : 'happy', mouth: fi >= 3 ? 'o' : 'smile', aL: fr > 0 ? [150, -20] : [12, 8], aR: fr > 0 ? [150, -20] : [12, 8], hL: 'open', hR: 'open' });
  badge(ctx, a.head[0], a.head[1] - 70 * 1.45, 150, 70, {});
}
// math homework that answers itself
function homework(ctx, st) {
  paper(ctx, W / 2 - 490, 110, 980, 860, { rot: -0.02 })();
  const qs = ['3x + 7 = 22', '(4² − 6) ÷ 2', 'Area of a circle, r = 3', '12% of 250', 'Solve: 2(x − 4) = x + 1'];
  const as = ['x = 5', '5', '9π ≈ 28.3', '30', 'x = 9'];
  const read = st.t / (st.d * 0.9) * qs.length;
  qs.forEach((q, i) => { const y = 260 + i * 140; const rk = clamp(read - i); text(ctx, `${i + 1})  ${q}`, 560, y, { size: 46, color: C.ink, align: 'left', font: 'Nunito', weight: '800' });
    if (rk > 0 && rk < 1) { ctx.fillStyle = 'rgba(255,210,63,0.35)'; ctx.fillRect(540, y - 34, 600 * rk, 66); }
    const aa = clamp((read - i + 0.75) * 3); if (aa > 0) { ctx.save(); ctx.globalAlpha = aa; text(ctx, as[i], 1340, y, { size: 50, color: '#2f6fd8', font: 'Patrick Hand', weight: '400' }); ctx.restore(); check(ctx, 1500, y, 50, aa); } });
}

export const D = [
  dayCard('Wednesday. Six fifty-nine', 'WEDNESDAY', { music: 'bright' }),
  dialTurn('One hundred and fifty. Click', 100, 150),
  { at: 'And everything', iq: 150, env: 'bedroom', cam: MS(0.4, 2.2, -4, { d: 3.1 }), move: 'in',
    draw(ctx, st, h) { const on = st.t > 0.35; h.char('cody', 0.4, 2.2, P(st.t, 1, { eyes: on ? 'wide' : 'open', brows: 'raised', mouth: on ? 'grin' : 'flat' }), { badge: { pop: Math.max(0, 1 - st.t * 2.5) }, after: (c, a, R) => bulb(c, a.head[0] + R * 1.5, a.head[1] - R * 1.35, R * 0.42, on ? 1 : 0, st.t) }); },
    sfx: [[0.02, 'pop_badge', 0.8], [0.35, 'click_big', 0.6], [0.37, 'ding', 0.8]] },
  { at: 'You understand your math homework', bg(ctx, st) { bokeh(ctx, st.t, { top: '#e0eefa', bot: '#a9c3e2' }); }, move: 'in',
    draw(ctx, st) { homework(ctx, st); }, ui(ctx, st) { label(ctx, 'MATH HOMEWORK', null, lab(st)); }, sfx: [[0.3, 'scribble', 0.4], [0.9, 'ding', 0.4], [1.5, 'ding', 0.4], [2.1, 'ding', 0.4], [2.7, 'ding', 0.4]] },
  // history jokes
  { at: "You understand your history teacher's jokes", env: 'classroom', envOpts: { board: revBoard }, cam: look(0.5, 1.45, 2.6, 5.4, 0, 9, 54), move: 'in',
    draw(ctx, st, h) { h.char(HIST, 1.45, 4.3, P(st.t, 9, { eyes: 'happy', mouth: 'talk', talking: 0.8, arms: 'present', look: -0.3 })); h.char('cody', -1.0, 0.8, P(st.t, 1, { sit: true, view: 'back', headRot: Math.sin(st.t * 16) * 4 * (st.t > 1 ? 1 : 0) }), { y: 0.3 }); for (const [x, z, i] of [[-2.6, 2.2, 21], [0.6, 2.2, 22], [2.2, 2.2, 23], [0.6, 0.8, 24], [2.2, 0.8, 25], [-2.6, 0.8, 26], [-1.0, 2.2, 27]]) h.char(crowdSpec(i), x, z, P(st.t, i, { sit: true, view: 'back' }), { y: 0.3 }); },
    ui(ctx, st) { const a = pop(st.t, 1.0); if (a > 0) chip(ctx, 560, 360, 'HA HA HA!', { size: 54, a, rot: -0.06, bg: '#ffd23f' }); }, sfx: [[1.0, 'laugh_solo', 0.6]] },
  { at: "You understand your history teacher's jokes", frac: 0.5, env: 'classroom', soft: 3, cam: MS(-0.6, 1.0, 0, { ty: 1.0, d: 3.0 }), move: 'in',
    draw(ctx, st, h) { h.char('cody', -1.0, 1.0, P(st.t, 1, { sit: true, eyes: 'happy', mouth: 'grin', headRot: Math.sin(st.t * 18) * 4, aL: [40, -70], hL: 'open' }), { y: 0.3 }); h.char(crowdSpec(27), -0.1, 1.05, P(st.t, 27, { sit: true, eyes: 'dots', mouth: 'flat', look: -0.5 }), { y: 0.3 }); },
    ui(ctx, st) { card(ctx, 1500, 330, 520, 300, pop(st.t, 0.2), (c, w, hh) => { c.fillStyle = '#2f5d4a'; c.fillRect(-w / 2, -hh / 2, w, hh); text(c, '1789', 0, -70, { size: 70, color: '#fff', font: 'Patrick Hand', weight: '400' }); I.pie(c, -150, 60, 60, [[100, '#f2c58a']], 1); text(c, '"LET THEM', 70, 40, { size: 40, color: '#fff', font: 'Patrick Hand', weight: '400' }); text(c, 'EAT CAKE"', 70, 90, { size: 40, color: '#fff', font: 'Patrick Hand', weight: '400' }); }, { rot: 0.04 }); },
    sfx: [[0.2, 'pop', 0.5], [0.4, 'laugh_solo', 0.5]] },
  // bank statement
  { at: 'At breakfast, you glance at Mom', env: 'kitchen', envOpts: { noTable: true }, cam: look(0.2, 1.05, 1.9, 3.4, 0, 6, 46), move: 'in',
    draw(ctx, st, h) { chair(h.S, -0.4, 2.38); chair(h.S, 0.8, 2.38); h.char('cody', -0.4, 2.32, P(st.t, 1, { sit: true, eyes: 'squint', brows: 'focus', mouth: 'flat', look: 0.7, lookY: 0.5, lean: 0.06 }), { y: 0.3 }); h.char('mom', 0.8, 2.32, P(st.t, 4, { sit: true, eyes: 'open', mouth: 'flat', lookY: 0.5, keepArms: { L: 1, R: 1 }, aL: [40, -80], aR: [40, -80], hL: 'hold', hR: 'hold' }), { y: 0.3 }); table(h.S, 0.2, 1.6, 1.7, 1.0, 0.76); h.S.bill(0.75, 0.77, 1.35, (c, x, y, s) => I.bankStatement(c, x, y - 0.12 * s, 0.38 * s * 1.6, 0.26 * s * 1.6, { rot: 0.05 })); h.S.bill(-0.4, 0.77, 1.5, (c, x, y, s) => I.mug(c, x, y, 0.11 * s, '#ff7fa8', 1, st.t)); },
    sfx: [[0.3, 'paper', 0.4]] },
  { at: 'At breakfast, you glance at Mom', frac: 0.42, bg(ctx, st) { bokeh(ctx, st.t, { top: '#f6e4c8', bot: '#d7b08a' }); }, move: 'in',
    draw(ctx, st) { I.bankStatement(ctx, W / 2, H / 2 + 20, 880, 760, { circleK: seg(st.t, 0.3, 1.0, 0, 1), rot: -0.02 }); },
    ui(ctx, st) { chip(ctx, 1500, 200, '+ $42.00', { size: 64, a: pop(st.t, 1.0), bg: '#7bd88f' }); chip(ctx, 1500, 300, 'IN HER FAVOR', { size: 44, a: pop(st.t, st.d * 0.65) }); }, sfx: [[0.3, 'scribble', 0.6], [1.0, 'ding', 0.6], ['d0.65', 'pop', 0.5]] },
  { at: 'She looks at you over her coffee', env: 'kitchen', soft: 3, cam: CU(0.8, 2.3, 4, { ty: 1.05, d: 3.1 }), move: 'in',
    draw(ctx, st, h) { h.char('mom', 0.8, 2.3, P(st.t, 4, { eyes: 'wide', brows: 'raised', mouth: 'flat', look: -0.6, keepArms: { R: 1 }, aR: [30, -110], hR: 'hold' }), { y: -0.2, after: (c, a, R) => I.mug(c, a.hands.R[0], a.hands.R[1] + R * 0.1, R * 0.55, '#3aa39b', 1, st.t) }); },
    ui(ctx, st) { marks(ctx, 'question', 1300, 330, 150, st.t, pop(st.t, 0.6)); }, sfx: [[0.1, 'sip', 0.5], [0.6, 'boing_small', 0.4]] },
  // pop quiz
  { at: 'At school, Mr. Grant hands out a pop quiz', env: 'classroom', liveBg: false, cam: look(0.3, 1.2, 2.0, 5.2, 0, 6, 54), move: 'in',
    draw(ctx, st, h) { const x = lerp(2.6, -1.8, clamp(st.t / (st.d * 0.95))); h.char('grant', x, 1.5, walk(st.t, -1, { eyes: 'open', brows: 'focus', mouth: 'flat', keepArms: { R: 1 }, aR: [60, -40], hR: 'hold' }), { after: (c, a, R) => paper(c, a.hands.R[0] - R * 0.45, a.hands.R[1] - R * 0.55, R * 0.9, R * 0.7, { rot: 0.1, shadow: false })() }); h.char('cody', -1.0, 0.8, P(st.t, 1, { sit: true, view: 'back' }), { y: 0.3 }); for (const [x, z, i] of [[-2.6, 2.2, 21], [0.6, 2.2, 22], [2.2, 2.2, 23], [0.6, 0.8, 24], [2.2, 0.8, 25], [-2.6, 0.8, 26], [-1.0, 2.2, 27]]) h.char(crowdSpec(i), x, z, P(st.t, i, { sit: true, view: 'back' }), { y: 0.3 }); },
    ui(ctx, st) { label(ctx, 'POP QUIZ', null, lab(st)); }, sfx: [[0, 'footsteps', 0.3, { dur: 'shot' }], [0.4, 'paper', 0.4], [1.4, 'paper', 0.4]] },
  { at: 'At school, Mr. Grant hands out a pop quiz', frac: 0.5, bg(ctx, st) { bokeh(ctx, st.t, { top: '#e0eefa', bot: '#a9c3e2' }); }, move: 'in',
    draw(ctx, st) { const k = clamp(st.t / (st.d * 0.8)); I.quizPaper(ctx, W / 2 - 180, H / 2 + 30, 720, 860, { title: 'POP QUIZ', checks: Math.floor(k * 8), rot: -0.03 }); I.stopwatch(ctx, 1480, 520, 230, k * 0.1, k >= 1 ? '6:00' : `${Math.floor(k * 6)}:${String(Math.floor((k * 360) % 60)).padStart(2, '0')}`); },
    ui(ctx, st) { if (st.t > st.d * 0.8) chip(ctx, 1480, 840, 'DONE!', { size: 62, a: pop(st.t, st.d * 0.8), bg: '#7bd88f' }); }, sfx: [[0, 'clock_tick', 0.5, { dur: 'shot' }], [0.3, 'scribble', 0.5], ['d0.8', 'ding', 0.7]] },
  { at: 'Then you politely point out', env: 'classroom', soft: 3, cam: MS(-0.6, 1.0, 0, { ty: 1.0, d: 3.0 }), move: 'in',
    draw(ctx, st, h) { h.char('cody', -1.0, 1.0, P(st.t, 1, { sit: true, eyes: 'open', mouth: 'talk', talking: st.t > 0.8 ? 0.6 : 0, aR: [165, 10], hR: 'open', brows: 'raised' }), { y: 0.3 }); },
    ui(ctx, st) { card(ctx, 1420, 520, 640, 420, pop(st.t, 0.7), (c, w, hh) => { c.fillStyle = '#fffdf6'; c.fillRect(-w / 2, -hh / 2, w, hh); text(c, 'QUESTION 7', 0, -140, { size: 46, color: C.ink }); const opts = ['A', 'B', 'C', 'D']; opts.forEach((o, i) => { const y = -60 + i * 60; text(c, o + ')', -200, y, { size: 40, color: C.ink, font: 'Nunito', weight: '800' }); c.fillStyle = 'rgba(42,27,99,0.4)'; c.fillRect(-150, y - 4, 300, 10); if ((i === 0 || i === 2) && st.t > 1.4) { c.strokeStyle = '#e2483c'; c.lineWidth = 6; c.beginPath(); c.ellipse(-200, y, 40, 30, 0, 0, Math.PI * 2 * clamp((st.t - 1.4 - i * 0.2) * 3)); c.stroke(); } }); }); },
    sfx: [[0.1, 'whoosh_small', 0.4], [0.7, 'pop', 0.5], [1.4, 'scribble', 0.5], [1.8, 'scribble', 0.5]] },
  // mustache
  { at: 'His mustache does a little twitch', env: 'classroom', soft: 3, cam: CU(1.0, 4.25, 0, { d: 2.6 }), move: 'in',
    draw(ctx, st, h) { const tw = st.t > 0.5 && st.t < 1.8 ? 1 : 0; h.char('grant', 1.0, 4.25, P(st.t, 8, { eyes: 'open', brows: tw ? 'angry' : 'flat', mouth: 'flat', twitch: tw * 3, arms: 'cross' })); },
    ui(ctx, st) { const a = pop(st.t, 0.5) * fadeOut(st.t, 1.8, 0.3); if (a > 0) chip(ctx, 1320, 640, '*twitch*', { size: 46, a, rot: 0.1, font: 'Patrick Hand', weight: '400' }); }, sfx: [[0.5, 'twitch', 0.7], [0.9, 'twitch', 0.6]] },
  { at: 'His mustache does a little twitch', frac: 0.45, env: 'classroom', cam: look(0.0, 1.2, 2.4, 4.4, 0, 5, 52), move: 'in',
    draw(ctx, st, h) { h.char('grant', 1.0, 4.0, P(st.t, 8, { eyes: 'squint', brows: 'angry', mouth: 'frown', arms: 'cross', look: -0.6 })); h.char('cody', -1.0, 1.0, P(st.t, 1, { sit: true, eyes: 'open', mouth: 'smile', look: 0.6 }), { y: 0.3 }); },
    ui(ctx, st) { chip(ctx, 560, 720, 'AGE 15', { size: 52, a: pop(st.t, 0.5), bg: '#ffd23f', rot: -0.06 }); marks(ctx, 'anger', 1240, 240, 130, st.t, pop(st.t, 0.9)); }, sfx: [[0.5, 'pop', 0.5], [0.9, 'grumble', 0.6]] },
  // homework line
  { at: 'By lunch, kids are lining up', env: 'cafeteria', envOpts: { noTables: true }, cam: look(0.9, 1.1, 2.6, 5.2, 0, 6, 56), move: 'in',
    draw(ctx, st, h) { h.char('cody', 2.15, 3.25, P(st.t, 1, { sit: true, eyes: 'happy', mouth: 'talk', talking: 0.5, aL: [60, -60], hL: 'hold', look: -0.4 }), { y: 0.33 }); cafTable(h, 2.5, 2.6); h.S.bill(1.6, 0.78, 2.4, (c, x, y, s) => paper(c, x - 0.12 * s, y - 0.05 * s, 0.24 * s, 0.06 * s, { shadow: false, lines: false })()); for (let i = 0; i < 8; i++) { const x = 1.05 - i * 0.62; h.char(crowdSpec(70 + i), x, 2.0 + (i % 2) * 0.12, P(st.t, 70 + i, { eyes: 'open', mouth: 'smile', look: 0.7, keepArms: { R: 1 }, aR: [55, -50], hR: 'hold' }), { after: (c, a, R) => paper(c, a.hands.R[0] - R * 0.3, a.hands.R[1] - R * 0.5, R * 0.6, R * 0.75, { rot: 0.15, shadow: false })() }); } },
    ui(ctx, st) { chip(ctx, 420, 230, 'HOMEWORK HELP', { size: 50, a: pop(st.t, 0.4), rot: -0.04 }); }, sfx: [[0, 'crowd_murmur', 0.4, { dur: 'shot' }], [0.4, 'pop', 0.4]] },
  // wifi + principal
  { at: 'You fix the school wifi', bg(ctx, st) { bokeh(ctx, st.t, { top: '#dce8f7', bot: '#9fb8d8' }); }, move: 'in',
    draw(ctx, st) { I.router(ctx, W / 2, H / 2 + 160, 380, { bars: seg(st.t, 0.9, 1.6, 0, 4), clip: seg(st.t, 0.2, 0.8, 0, 1), t: st.t }); }, sfx: [[0.2, 'clip', 0.6], [0.9, 'wifi_up', 0.7]] },
  { at: 'You fix the school wifi', frac: 0.5, env: 'hallway', cam: look(0.2, 1.15, 3.2, 3.6, 0, 4, 48), move: 'in',
    draw(ctx, st, h) { const sh = Math.sin(st.t * 14) * 6; h.char('cody', -0.3, 3.2, P(st.t, 1, { eyes: 'happy', mouth: 'grin', look: 0.5, aR: [70 + sh, -10], hR: 'open' })); h.char(PRINCIPAL, 0.75, 3.2, P(st.t, 11, { eyes: 'happy', mouth: 'grin', look: -0.5, aL: [70 - sh, -10], hL: 'open' })); },
    ui(ctx, st) { label(ctx, 'THE PRINCIPAL', null, lab(st)); sparkles(ctx, W / 2 + 40, 600, 160, st.t, 6); }, sfx: [[0.1, 'handshake', 0.6], [0.3, 'tada_small', 0.5]] },
  // skip a grade
  { at: 'Your science teacher asks', env: 'classroom', soft: 2, cam: MS(0.2, 3.2, 0, { d: 3.6 }), move: 'in',
    draw(ctx, st, h) { h.char(SCI, 0.75, 3.2, P(st.t, 12, { eyes: 'open', brows: 'raised', mouth: 'talk', talking: 0.7, arms: 'present', look: -0.5 })); h.char('cody', -0.35, 3.2, P(st.t, 1, { eyes: 'open', mouth: 'smile', look: 0.5 })); },
    ui(ctx, st) { label(ctx, 'SCIENCE TEACHER', null, lab(st)); }, sfx: [] },
  { at: 'Your science teacher asks', frac: 0.48, bg(ctx, st) { dots(ctx, { bg: '#f3e9fb' }); }, move: 'in',
    draw(ctx, st) { stairs(ctx, st); }, ui(ctx, st) { const a = pop(st.t, st.d * 0.5); if (a > 0) chip(ctx, 1500, 200, 'OR THREE.', { size: 64, a, bg: '#ffd23f', rot: 0.05 }); }, sfx: [[0.3, 'boing_small', 0.5], ['d0.5', 'boing_small', 0.5], ['d0.7', 'boing_small', 0.5], ['d0.5', 'pop', 0.5]] },
  // convincing
  { at: 'And then you discover something even better', env: 'hallway', cam: (st) => look(0.1, 1.1, lerp(5.2, 4.0, st.p), 4.2, 0, 3, 46), liveBg: true, move: 'still',
    draw(ctx, st, h) { const z = lerp(6.2, 4.6, st.p); h.char('cody', 0.1, z, walk(st.t, 0, { eyes: st.p > 0.5 ? 'smug' : 'open', mouth: st.p > 0.5 ? 'smirk' : 'smile' })); },
    sfx: [[0, 'footsteps', 0.3, { dur: 'shot' }], [0.8, 'sneaky', 0.4]] },
  { at: 'Being convincing', bg(ctx, st) { burst(ctx, st.t, { a: '#b9a1ec', b: '#a58ae0' }); }, move: 'in',
    draw(ctx, st, h) { const a = h.char2('cody', 560, 1160, 150, P(st.t, 1, { eyes: 'smug', brows: 'raised', mouth: 'smirk', aR: [100, -20], hR: 'point' })); },
    ui(ctx, st) { const a = pop(st.t, 0.1); if (a > 0) { ctx.save(); ctx.translate(1240, 520); ctx.rotate(-0.06); const s = lerp(1.6, 1, ease.outBack(clamp(a))); ctx.scale(s, s); ctx.globalAlpha = clamp(a * 2); text(ctx, 'CONVINCING', 0, 0, { size: 140, color: '#ffffff', stroke: C.ink, sw: 16 }); ctx.restore(); } }, sfx: [[0.1, 'impact', 0.8]] },
  // popularity
  { at: 'Kids who never noticed you before', env: 'schoolyard', cam: look(0.1, 1.2, 4.6, 4.6, 0, 6, 52), move: 'in',
    draw(ctx, st, h) { h.char('cody', 0.1, 4.6, P(st.t, 1, { eyes: 'happy', mouth: 'talk', talking: st.t > st.d * 0.35 ? 0.7 : 0, arms: st.t > st.d * 0.35 ? 'present' : null }), { o: 1 }); [[-1.2, 4.2], [1.4, 4.3], [-0.8, 5.6], [1.0, 5.7], [-1.9, 5.2], [1.9, 5.3]].forEach(([x, z], i) => h.char(crowdSpec(80 + i), x, z, P(st.t, 80 + i, { eyes: st.t > st.d * 0.7 ? 'star' : 'wide', mouth: 'o', look: x > 0 ? -0.5 : 0.5, lookY: -0.4, aR: i % 2 ? [150, 10] : [12, 8], hR: 'point' }))); },
    ui(ctx, st) { const a = pop(st.t, st.d * 0.7); if (a > 0) chip(ctx, W / 2, 180, 'WHOAAA', { size: 60, a, bg: '#ffd23f' }); }, sfx: [[0.2, 'crowd_ooh', 0.5], ['d0.7', 'crowd_wow', 0.6]] },
  { at: 'You like that more than you should', env: 'schoolyard', soft: 3, grade: { vignette: 1.6 }, cam: CU(0.1, 4.6, 0, { d: 2.7 }), move: 'in',
    draw(ctx, st, h) { h.char('cody', 0.1, 4.6, P(st.t, 1, { eyes: 'smug', brows: 'raised', mouth: 'smirk' })); }, sfx: [[0.1, 'sneaky', 0.5]] },
  // pizza Wednesday
  { at: 'You talk the cafeteria into serving pizza', env: 'cafeteria', cam: look(0.2, 1.3, 4.5, 3.2, 0, 3, 46), move: 'in',
    draw(ctx, st, h) { h.char('lunch', 0.55, 5.9, P(st.t, 13, { eyes: st.t > st.d * 0.45 ? 'happy' : 'squint', mouth: st.t > st.d * 0.45 ? 'smile' : 'flat', arms: st.t > st.d * 0.45 ? 'thumb' : 'cross' })); h.char('cody', -0.55, 4.25, P(st.t, 1, { view: 'back', aR: [70, -20], hR: 'open' })); h.S.bill(1.5, 1.6, 5.75, (c, x, y, s) => { rr(c, x - 0.45 * s, y - 0.55 * s, 0.9 * s, 0.6 * s, 0.05 * s); fillStroke(c, '#2a1b63', C.ink, 4); text(c, 'WEDNESDAY', x, y - 0.45 * s, { size: 0.08 * s, color: '#b9a1ec' }); const k = clamp((st.t - st.d * 0.45) * 3); text(c, 'MYSTERY LOAF', x, y - 0.28 * s, { size: 0.08 * s, color: '#ffffff' }); if (k > 0) { c.strokeStyle = '#ff4d6d'; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 0.33 * s, y - 0.28 * s); c.lineTo(x - 0.33 * s + 0.66 * s * k, y - 0.28 * s); c.stroke(); c.save(); c.globalAlpha = k; text(c, 'PIZZA!', x, y - 0.12 * s, { size: 0.12 * s, color: '#ffd23f' }); c.restore(); } }); },
    sfx: [['d0.45', 'scribble', 0.5], ['d0.5', 'crowd_cheer', 0.6]] },
  // knee cartilage
  { at: 'You talk your way out of gym class', bg(ctx, st) { dots(ctx, { bg: '#e9f6ee', dot: 'rgba(47,155,91,0.18)' }); }, move: 'in',
    draw(ctx, st, h) { h.char2('coach', 1600, 1080, 120, P(st.t, 14, { eyes: st.t > 1.6 ? 'dots' : 'open', mouth: st.t > 1.6 ? 'o' : 'flat', arms: 'cross', look: -0.5 })); h.char2('cody', 400, 1080, 115, P(st.t, 1, { eyes: 'open', mouth: 'talk', talking: 1, aR: [100, -10], hR: 'point', look: 0.4 })); I.knee(ctx, 820, 560, 300, pop(st.t, 0.8)); },
    ui(ctx, st) { label(ctx, 'GYM CLASS', null, lab(st)); }, sfx: [[0.3, 'whoosh_small', 0.5], [0.8, 'pop', 0.4]] },
  { at: 'You talk your way out of gym class', frac: 0.6, env: 'schoolyard', cam: look(-3.6, 1.0, 4.2, 4.6, 0, 4, 50), move: 'in',
    draw(ctx, st, h) { h.char('cody', -4.1, 4.05, P(st.t, 1, { sit: true, eyes: 'happy', mouth: 'smile', arms: 'eat' }), { y: 0.36 }); for (let i = 0; i < 4; i++) { const x = -8 + ((st.t * 2.2 + i * 3) % 10); h.char(crowdSpec(90 + i), x, 6.0 + (i % 2) * 0.5, run(st.t + i * 0.3, 1, { eyes: 'tired', mouth: 'o', sweat: 1 })); } },
    ui(ctx, st) { chip(ctx, 600, 230, 'KNEES: FINE', { size: 52, a: pop(st.t, 0.6), bg: '#ffd23f', rot: -0.05 }); }, sfx: [[0, 'run_steps', 0.3, { dur: 'shot' }], [0.2, 'whistle_coach', 0.5], [0.6, 'pop', 0.4]] },
  // allowance deck
  { at: 'You get Mom to double your allowance', env: 'living', envOpts: { noTable: true }, cam: look(-0.3, 1.0, 2.6, 4.6, 0, 6, 54), move: 'in',
    draw(ctx, st, h) { const n = Math.min(12, 1 + Math.floor(st.t / (st.d * 0.85) * 12)); h.char('mom', 0.75, 3.45, P(st.t, 4, { sit: true, eyes: n > 8 ? 'wide' : 'squint', brows: n > 8 ? 'raised' : 'skeptic', mouth: n > 8 ? 'o' : 'flat', arms: n > 8 ? null : 'cross', look: -0.4 }), { y: 0.33 }); couch(h.S, 0.15, 3.7, 2.4, '#3f62c9'); h.char('cody', -0.75, 2.4, P(st.t, 1, { eyes: 'open', mouth: 'talk', talking: 0.8, aL: [100, -10], hL: 'point', look: 0.4 })); h.S.bill(-1.75, 0.9, 2.7, (c, x, y, s) => I.slide(c, x, y - 0.4 * s, 0.9 * s, 0.56 * s, { n, title: 'WHY I DESERVE MORE' })); },
    sfx: [[0.3, 'click_small', 0.4], [0.8, 'click_small', 0.4], [1.3, 'click_small', 0.4], [1.8, 'click_small', 0.4], [2.3, 'click_small', 0.4], [2.8, 'click_small', 0.4]] },
  { at: 'You get Mom to double your allowance', frac: 0.62, bg(ctx, st) { bokeh(ctx, st.t, { top: '#ece0fb', bot: '#b9a1ec' }); }, move: 'in',
    draw(ctx, st) { I.slide(ctx, W / 2, H / 2 + 20, 1300, 760, { n: 9, k: seg(st.t, 0.2, 1.2, 0, 1, ease.outC), title: 'WHY I DESERVE MORE' }); }, ui(ctx, st) { chip(ctx, 1560, 190, 'SLIDE 9', { size: 52, a: pop(st.t, 0.2), bg: '#ffd23f', rot: 0.05 }); }, sfx: [[0.2, 'pop', 0.5], [0.4, 'ding', 0.5]] },
  // penguin backwards
  { at: 'You even convince Leo', env: 'schoolyard', cam: MS(0.2, 4.5, 0, { d: 3.8, fov: 46 }), move: 'in',
    draw(ctx, st, h) { h.char('cody', -0.35, 4.5, P(st.t, 1, { eyes: 'smug', mouth: 'talk', talking: 0.8, arms: 'present', look: 0.6 })); h.char('leo', 0.75, 4.5, P(st.t, 3, { eyes: st.t > st.d * 0.6 ? 'star' : 'open', mouth: st.t > st.d * 0.6 ? 'grin' : 'o', look: -0.6 }), { after: (c, a, R) => thought(c, a.head[0] + R * 1.8, a.head[1] - R * 2.0, R * 3.0, R * 1.8, { tx: a.head[0] + R * 0.6, ty: a.head[1] - R * 0.9, a: pop(st.t, 0.6), draw: (cc) => { cc.save(); cc.translate(a.head[0] + R * 1.8, a.head[1] - R * 2.0); cc.scale(-1, 1); I.penguin(cc, 0, R * 0.6, R * 1.0, st.t); cc.restore(); arrow(cc, a.head[0] + R * 2.9, a.head[1] - R * 2.7, a.head[0] + R * 0.8, a.head[1] - R * 2.7, { col: '#ff4d6d', w: R * 0.08, head: R * 0.25, a: pop(st.t, 1.0) }); } }) }); },
    sfx: [[0.6, 'pop', 0.5], [1.0, 'rewind', 0.4]] },
  { at: "It isn't. He tells it backwards", env: 'schoolyard', cam: look(0.2, 1.1, 4.6, 4.4, 0, 5, 50), move: 'in',
    draw(ctx, st, h) { h.char('leo', -0.2, 4.4, P(st.t, 3, { eyes: 'happy', mouth: 'talk', talking: 1, arms: 'present' })); [[0.9, 4.6], [1.6, 4.9], [-1.4, 4.8]].forEach(([x, z], i) => h.char(crowdSpec(95 + i), x, z, P(st.t, 95 + i, { eyes: 'dots', mouth: 'flat', look: x > 0 ? -0.5 : 0.5 }))); },
    ui(ctx, st) { speech(ctx, 700, 260, '.enihcam gnidnev a ...', { tx: 820, ty: 420, a: pop(st.t, 0.2), size: 44, font: 'Patrick Hand', weight: '400' }); }, sfx: [[0.2, 'pop', 0.4], [1.2, 'crickets', 0.6, { dur: 'shot' }]] },
  // chess win vs Grandpa
  { at: 'That night, you beat Grandpa at chess', env: 'living', envOpts: { noTable: true, night: true }, cam: look(0.15, 0.85, 2.4, 3.6, 0, 8, 48), move: 'in',
    draw(ctx, st, h) { const win = st.t > st.d * 0.55; h.char('grandpa', 0.7, 2.75, P(st.t, 6, { sit: true, eyes: win ? 'wide' : 'squint', brows: win ? 'raised' : 'focus', mouth: win ? 'o' : 'flat', arms: win ? null : 'chin', look: -0.5 }), { y: 0.05 }); h.char('cody', -0.4, 2.75, P(st.t, 1, { sit: true, eyes: 'focus', mouth: win ? 'grin' : 'flat', look: 0.5, aR: win ? [110, -20] : [12, 8], hR: 'point' }), { y: 0.05 }); chessTable(h); },
    ui(ctx, st) { const a = pop(st.t, st.d * 0.55); if (a > 0) I.stamp(ctx, W / 2, 260, 100, 'CHECKMATE', a); }, sfx: [['d0.55', 'chess_place', 0.8], ['d0.56', 'stamp', 0.7]] },
  { at: 'He laughs, shakes your hand', env: 'living', envOpts: { night: true }, soft: 2, cam: MS(0.15, 2.9, 0, { d: 3.2, ty: 0.9 }), move: 'in',
    draw(ctx, st, h) { const sh = Math.sin(st.t * 12) * 6 * (st.t < st.d * 0.45 ? 1 : 0); h.char('grandpa', 0.7, 2.9, P(st.t, 6, { eyes: 'happy', mouth: st.t > st.d * 0.45 ? 'talk' : 'grin', talking: st.t > st.d * 0.45 ? 0.7 : 0, look: -0.5, aL: [70 + sh, -10], hL: 'open' }), { y: 0.05, after: (c, a, R) => speech(c, a.head[0] + R * 0.5, a.head[1] - R * 2.2, 'Careful, kid. It goes to your head.', { tx: a.head[0] + R * 0.3, ty: a.head[1] - R * 0.9, a: pop(st.t, st.d * 0.45), size: R * 0.3, maxW: R * 5 }) }); h.char('cody', -0.4, 2.9, P(st.t, 1, { eyes: 'happy', mouth: 'smile', look: 0.5, aR: [70 - sh, -10], hR: 'open' }), { y: 0.05 }); },
    sfx: [[0, 'laugh_old', 0.6], [0.2, 'handshake', 0.5]] },
  { at: 'At one fifty, you take that as a compliment', env: 'living', envOpts: { night: true }, soft: 3, cam: CU(-0.4, 2.9, -4, { ty: 1.0, d: 2.8 }), move: 'in',
    draw(ctx, st, h) { h.char('cody', -0.4, 2.9, P(st.t, 1, { eyes: 'smug', brows: 'raised', mouth: 'smirk' }), { y: 0.05 }); }, ui(ctx, st) { sparkles(ctx, W / 2 + 200, 300, 140, st.t, 5); }, sfx: [[0.2, 'sparkle', 0.5]] },
  // comments break
  { at: 'Quick question before Thursday', iq: null, music: 'none', bg(ctx, st) { dots(ctx, { bg: '#efe6f8' }); }, move: 'in', cutSfx: 'record_stop',
    draw(ctx, st, h) { h.char2('cody', W / 2, 1180, 170, P(st.t, 1, { eyes: 'open', brows: 'raised', mouth: 'talk', talking: 0.6, aR: [100, -30], hR: 'point' }), { iq: null }); }, sfx: [] },
  { at: 'If you had the dial right now', iq: null, bg(ctx, st) { bokeh(ctx, st.t, { top: '#f2c58a', bot: '#c98a6a' }); }, move: 'in',
    draw(ctx, st) { const v = Math.round(50 + (Math.sin(st.t * 1.3) * 0.5 + 0.5) * 900); bigDial(ctx, W / 2 - 260, H / 2, 300, { val: v, showVal: false }); text(ctx, '?', W / 2 - 260, H / 2 + 230, { size: 110, color: '#ffffff', stroke: C.ink, sw: 12 }); },
    ui(ctx, st) { const a = pop(st.t, st.d * 0.55); card(ctx, 1450, 520, 560, 360, a, (c, w, hh) => { c.fillStyle = '#ffffff'; c.fillRect(-w / 2, -hh / 2, w, hh); circle(c, -190, -80, 50); c.fillStyle = '#b9a1ec'; c.fill(); c.fillStyle = 'rgba(42,27,99,0.35)'; c.fillRect(-110, -100, 260, 18); c.fillRect(-110, -60, 180, 14); text(c, 'COMMENTS', 0, 60, { size: 54, color: C.ink }); }, { rot: 0.03 }); if (a > 0) arrow(ctx, 1450, 760, 1450, 980, { col: '#ffffff', w: 16, a, head: 44 }); }, sfx: [[0.1, 'ratchet', 0.5], ['d0.55', 'pop_up', 0.6]] },
];

function revBoard(ctx, pw, ph) { text(ctx, 'THE FRENCH REVOLUTION', pw * 0.5, ph * 0.22, { size: ph * 0.11, color: 'rgba(255,255,255,0.85)', font: 'Patrick Hand', weight: '400' }); text(ctx, '1789', pw * 0.25, ph * 0.6, { size: ph * 0.2, color: 'rgba(255,255,255,0.8)', font: 'Patrick Hand', weight: '400' }); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(pw * 0.7, ph * 0.62, ph * 0.16, Math.PI, 0); ctx.lineTo(pw * 0.7 + ph * 0.16, ph * 0.75); ctx.lineTo(pw * 0.7 - ph * 0.16, ph * 0.75); ctx.closePath(); ctx.stroke(); for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(pw * 0.7 + k * ph * 0.08, ph * 0.46); ctx.lineTo(pw * 0.7 + k * ph * 0.08, ph * 0.38); ctx.stroke(); } }
