// MONDAY — IQ 50
import { CU, MS, FS, W, H, C, clamp, lerp, ease, rr, circle, text, rng, P, lab, aura, seg, CAM, look, label, chip, callout, speech, thought, bokeh, dots, burst, check, cross, arrow, sparkles, marks, win, pop, inn, io, fadeOut, pulse, badge, bigDial, alarmClock, I, table, chair, couch, bus, crowdSpec, walk, walkSpeed, run, drawChar, cloudFrame, pizza, dayCard, dialTurn, bedTop, sparkle, whooshLines } from './common.js';

const dinner = { warmth: 1.25 };
const swirl = (ctx, x, y, R, t, a = 1) => { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = R * 0.07; ctx.lineCap = 'round'; for (let k = 0; k < 3; k++) { ctx.beginPath(); for (let i = 0; i < 30; i++) { const an = i / 30 * Math.PI * 3 + t * 3 + k * 2.1; const r = R * 0.1 + i / 30 * R * 0.35; i ? ctx.lineTo(x + Math.cos(an) * r + (k - 1) * R * 0.7, y + Math.sin(an) * r * 0.6) : ctx.moveTo(x + Math.cos(an) * r + (k - 1) * R * 0.7, y + Math.sin(an) * r * 0.6); } ctx.stroke(); } ctx.restore(); };
const walker = (st, x0, dir, rate = 1) => x0 + dir * walkSpeed(rate) * st.t;

export const B = [
  dayCard('Monday. Six fifty-nine', 'MONDAY', { music: 'tender' }),
  dialTurn('You turn the dial way down', 1, 50),
  { at: 'You turn the dial way down', frac: 0.88, iq: 50, env: 'bedroom', cam: MS(0.4, 2.2, -4), move: 'in',
    draw(ctx, st, h) { h.char('cody', 0.4, 2.2, P(st.t, 1, { eyes: 'open', brows: 'raised', mouth: 'o', lookY: -0.7 }), { badge: { pop: Math.max(0, 1 - st.t * 3) } }); },
    sfx: [[0.02, 'pop_badge', 0.9]] },
  { at: 'And the world gets', env: 'bedroom', cam: CU(0.4, 2.2, -4), move: (st) => ({ z: lerp(1, 1.06, st.p), x: 0, y: 0, r: Math.sin(st.t * 1.6) * 0.025 }),
    draw(ctx, st, h) { h.char('cody', 0.4, 2.2, P(st.t, 1, { eyes: 'dizzy', brows: 'worried', mouth: 'wobble', headRot: Math.sin(st.t * 2) * 6 }), { after: (c, a, R) => swirl(c, a.head[0], a.head[1] - R * 1.05, R, st.t, 0.9) }); },
    sfx: [[0, 'wobble', 0.7]] },
  // toothbrush
  { at: 'Your toothbrush has instructions', bg(ctx, st) { bokeh(ctx, st.t, { top: '#bfe3f2', bot: '#8fc3d8', tint: '#ffffff' }); }, move: 'in',
    draw(ctx, st) { I.toothbrush(ctx, W / 2 + 60, H / 2 + 40, 520, -0.06); },
    ui(ctx, st) { for (let k = 0; k < 4; k++) { const a = pop(st.t, st.d * 0.45 + k * 0.42); chip(ctx, 560 + k * 270, 250, `READ #${k + 1}`, { size: 40, a, bg: k === 3 ? '#ffd23f' : '#ffffff', rot: (k - 1.5) * 0.04 }); } }, sfx: [[-2.0, 'pop', 0.5], [-1.6, 'pop', 0.5], [-1.2, 'pop', 0.5], [-0.8, 'pop', 0.6]] },
  // shoes on the wrong feet, halfway down the stairs
  { at: 'Your shoes have a left and a right', bg(ctx, st) { ctx.fillStyle = '#e9c9a8'; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 5; k++) { const y = 260 + k * 200 - 40, x = 1700 - k * 360; ctx.fillStyle = '#96643b'; ctx.fillRect(0, y, x, 200); ctx.fillStyle = '#c0392b'; ctx.fillRect(0, y, x, 26); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.strokeRect(-10, y, x + 10, 200); } }, move: 'in',
    draw(ctx, st) { const k = seg(st.t, 0, st.d * 0.6, 0, 1); const x = lerp(1150, 860, k); I.shoe(ctx, x - 210, 615, 210, { side: 'R', flip: true }); I.shoe(ctx, x + 210, 615, 210, { side: 'L' }); },
    ui(ctx, st) { marks(ctx, 'excl', W / 2 + 40, 360, 220, st.t, pop(st.t, st.d * 0.62)); chip(ctx, W / 2, 900, 'HALFWAY DOWN THE STAIRS', { size: 46, a: pop(st.t, st.d * 0.62) }); }, sfx: [[0.2, 'step', 0.4], [0.7, 'step', 0.4], [1.2, 'step', 0.4], [-1.7, 'boing_small', 0.6]] },
  // cereal
  { at: 'The cereal box says: now with more crunch', bg(ctx, st) { bokeh(ctx, st.t, { top: '#f6d39a', bot: '#d39a6e' }); }, move: 'in',
    draw(ctx, st) { I.cerealBox(ctx, W / 2, H / 2 + 380, 380, { t: st.t }); } , sfx: [[0.1, 'crunch', 0.5]] },
  { at: 'The cereal box says: now with more crunch', frac: 0.42, env: 'kitchen', envOpts: { noTable: true }, cam: look(0.35, 1.12, 1.8, 3.3, 0, 5, 46), move: 'in',
    draw(ctx, st, h) { chair(h.S, -0.3, 2.38); h.char('cody', -0.3, 2.32, P(st.t, 1, { sit: true, eyes: 'squint', brows: 'focus', mouth: 'flat', arms: 'chin', look: 0.6 }), { y: 0.3, after: (c, a, R) => thought(c, a.head[0] + R * 3.6, a.head[1] - R * 0.2, R * 4.4, R * 2.0, { tx: a.head[0] + R * 1.2, ty: a.head[1] - R * 0.1, a: pop(st.t, st.d * 0.5), draw: (cc) => text(cc, 'MORE THAN WHAT?', a.head[0] + R * 3.6, a.head[1] - R * 0.2, { size: R * 0.36, color: C.ink }) }) }); table(h.S, 0.2, 1.6, 1.7, 1.0, 0.76); h.S.bill(0.25, 0.77, 1.5, (c, x, y, s) => I.cerealBox(c, x, y, 0.16 * s, { rot: 0 })); h.S.bill(-0.3, 0.77, 1.55, (c, x, y, s) => { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y - 0.03 * s, 0.12 * s, 0.05 * s, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = C.ink; c.lineWidth = 3; c.stroke(); }); },
    sfx: [[-2.6, 'pop', 0.5]] },
  // Mom stares
  { at: 'Across the table, Mom stares', env: 'kitchen', envOpts: { noTable: true }, cam: look(0.2, 1.05, 1.9, 3.4, 0, 6, 46), move: 'in',
    draw(ctx, st, h) { const ph = st.t / st.d; const ly = ph < 0.3 ? -0.7 : ph < 0.55 ? 0.6 : ph < 0.75 ? -0.7 : -0.7; chair(h.S, -0.4, 2.38); chair(h.S, 0.8, 2.38); h.char('cody', -0.4, 2.32, P(st.t, 1, { sit: true, eyes: 'happy', mouth: 'smile', arms: 'eat' }), { y: 0.3 }); h.char('mom', 0.8, 2.32, P(st.t, 4, { sit: true, eyes: ph > 0.6 ? 'wide' : 'open', brows: 'raised', mouth: 'flat', look: ph < 0.3 || ph > 0.55 ? -0.6 : 0, lookY: ly, aR: [25, -95], hR: 'hold' }), { y: 0.3 }); table(h.S, 0.2, 1.6, 1.7, 1.0, 0.76); h.S.bill(0.95, 0.77, 1.5, (c, x, y, s) => I.mug(c, x, y, 0.12 * s, '#3aa39b', 1, st.t)); },
    sfx: [[0.6, 'tick', 0.3], [2.6, 'tick', 0.3], [4.2, 'tick', 0.3]] },
  { at: 'Across the table, Mom stares', frac: 0.74, env: 'kitchen', soft: 3, cam: CU(0.8, 2.3, 4, { ty: 1.05 }), move: 'in',
    draw(ctx, st, h) { h.char('mom', 0.8, 2.3, P(st.t, 4, { eyes: 'open', brows: 'flat', mouth: 'flat', look: -0.6, lookY: -0.6 }), { y: -0.2 }); }, sfx: [[0, 'silence_hit', 0.3]] },
  // buses 12 and 21
  { at: 'At the bus stop, two buses pull up', env: 'street', liveBg: true, cam: look(2.6, 1.2, 3.0, 12.5, 0, 13, 56), move: 'still',
    draw(ctx, st, h) { const k = ease.outC(clamp(st.t / (st.d * 0.7))); bus(h.S, lerp(-24, -1.5, k), 2.9, '12', '#f2bf45', 1); bus(h.S, lerp(30, 7.5, ease.outC(clamp((st.t - 0.5) / (st.d * 0.7)))), 5.8, '21', '#5bc0ff', -1); h.char('cody', 4.0, 0.7, P(st.t, 1, { eyes: 'open', brows: 'raised', mouth: 'o', look: -0.3 })); },
    sfx: [[0, 'bus_arrive', 0.8], [0.3, 'bus_arrive', 0.6], [-0.6, 'brakes', 0.6]] },
  { at: 'They have the same numbers in them', bg(ctx, st) { dots(ctx, { bg: '#e8f2fb', dot: 'rgba(80,140,200,0.18)' }); }, move: 'in',
    draw(ctx, st) { const sw = seg(st.t, 0.6, 1.6, 0, 1, ease.ioC); for (const [x, n, c] of [[620, '12', '#f2bf45'], [1300, '21', '#5bc0ff']]) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 30; rr(ctx, x - 230, 300, 460, 330, 30); ctx.fillStyle = c; ctx.fill(); ctx.restore(); rr(ctx, x - 230, 300, 460, 330, 30); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.stroke(); text(ctx, n, x, 470, { size: 230, color: '#1d1b3a' }); }
      arrow(ctx, 760, 700, 1160, 700, { a: win(st.t, 0.6, 0.5), col: '#ff7fa8', w: 12 }); arrow(ctx, 1160, 760, 760, 760, { a: win(st.t, 0.9, 0.5), col: '#ff7fa8', w: 12 }); },
    ui(ctx, st) { chip(ctx, W / 2, 900, 'NOT FAIR', { size: 64, a: pop(st.t, st.d * 0.65), bg: '#ffd23f', rot: -0.05 }); }, sfx: [[0.6, 'zip', 0.5], [0.9, 'zip', 0.5], [-1.1, 'boing_small', 0.6]] },
  { at: 'You get on the wrong one', env: 'street', liveBg: true, cam: look(2.6, 1.2, 3.0, 12.5, 0, 13, 56), move: 'still',
    draw(ctx, st, h) { const k = ease.inQ(clamp((st.t - 0.6) / 2.4)); const bx = 7.5 - k * 26; bus(h.S, bx, 5.8, '21', '#5bc0ff', -1); bus(h.S, -1.5, 2.9, '12', '#f2bf45', 1); h.S.bill(bx - 2.2, 1.7, 4.56, (c, x, y, s) => { c.save(); c.beginPath(); c.rect(x - 0.6 * s, y - 0.85 * s, 1.2 * s, 0.95 * s); c.clip(); drawChar(c, 'cody', x, y + 0.75 * s, 0.31 * s, { eyes: 'happy', mouth: 'smile', aR: [140 + Math.sin(st.t * 8) * 12, 25], hR: 'wave', shadow: false, blink: false }); badge(c, x, y - 0.42 * s, 50, 0.31 * s); c.restore(); }); },
    sfx: [[0.9, 'bus_leave', 0.8]] },
  { at: 'You get on the wrong one', frac: 0.45, env: 'street', liveBg: true, cam: (st) => look(walker(st, 6.0, -1, 2.0) - 0.6, 1.0, 0.6, 5.2, 0, 3, 48), move: 'still',
    draw(ctx, st, h) { const x = walker(st, 6.0, -1, 2.0); h.char('leo', x, 0.6, run(st.t, -1, { eyes: 'focus', brows: 'angry', mouth: 'flat' })); },
    sfx: [[0, 'run_steps', 0.6, { dur: 2.5 }]] },
  { at: "He doesn't make a joke about it", env: 'street', liveBg: true, cam: (st) => look(walker(st, 4.2, -1), 1.05, 0.6, 4.6, 0, 3, 46), move: 'still',
    draw(ctx, st, h) { const x = walker(st, 4.2, -1); h.char('leo', x - 0.55, 0.65, walk(st.t + 0.3, -1, { eyes: 'happy', mouth: 'smile', look: 0.4 })); h.char('cody', x + 0.5, 0.55, walk(st.t, -1, { eyes: 'open', mouth: 'smile' })); },
    sfx: [[0, 'footsteps', 0.4, { dur: 2.6 }]] },
  // math class
  { at: 'In math class, Mr. Grant writes', env: 'classroom', envOpts: (st) => ({ board: boardEq(st.t / st.d) }), bgKey: (st) => Math.floor(clamp(st.t / st.d * 1.3) * 16), cam: look(0, 1.45, 4.2, 4.2, 0, 2, 52), move: 'in',
    draw(ctx, st, h) { h.char('grant', 0.9, 4.55, P(st.t, 8, { view: 'back', aR: [150, -20], hR: 'fist', aL: [12, 8] })); },
    sfx: [[0.2, 'chalk', 0.8, { dur: 3 }]] },
  { at: 'The words slide right off your brain', env: 'classroom', soft: 3, cam: CU(-1.0, 1.0, 0, { ty: 1.1 }), move: 'in',
    draw(ctx, st, h) { h.char('cody', -1.0, 1.0, P(st.t, 1, { eyes: 'dots', brows: 'raised', mouth: 'tiny', sit: true }), { y: 0.3, after: (c, a, R) => { const syms = ['x²', '+', '7y', '=', '√', '÷']; syms.forEach((s, i) => { const t0 = i * 0.45; const k = clamp((st.t - t0) / 1.6); if (k <= 0) return; const side = i % 2 ? 1 : -1; const ang = -Math.PI / 2 + side * (0.4 + k * 1.3); const x = a.head[0] + Math.cos(ang) * R * 1.05 + side * k * k * R * 0.6, y = a.head[1] + Math.sin(ang) * R * 1.05 + k * k * R * 1.6; text(c, s, x, y, { size: R * 0.45, color: '#ffffff', stroke: C.ink, sw: R * 0.05, alpha: 1 - clamp((k - 0.8) * 5) }); }); const ek = clamp((st.t - 1.4) / 2.0); if (ek > 0) { const ex = a.head[0] + R * (0.3 + ek * 1.1), ey = a.head[1] - R * 0.9 + ek * ek * R * 2.4; c.save(); c.translate(ex, ey); c.rotate(ek * 1.2); c.fillStyle = '#ffffff'; c.beginPath(); for (let k = 0; k < 9; k++) { const an = k / 9 * Math.PI * 2; const rr2 = R * (0.38 + 0.06 * Math.sin(k * 3)); c.lineTo(Math.cos(an) * rr2, Math.sin(an) * rr2 * 0.8); } c.closePath(); c.fill(); c.strokeStyle = C.ink; c.lineWidth = R * 0.04; c.stroke(); c.fillStyle = '#ffc93c'; c.beginPath(); c.arc(R * 0.05, 0, R * 0.15, 0, Math.PI * 2); c.fill(); c.stroke(); c.restore(); } } }); },
    sfx: [[0.3, 'slide_whistle_down', 0.6], [1.4, 'sizzle_slide', 0.5]] },
  { at: 'You raise your hand anyway', env: 'classroom', envOpts: { board: boardEq(1) }, cam: CAM.classWide, move: 'in',
    draw(ctx, st, h) { const up = st.t < st.d * 0.78; h.char('cody', -1.0, 0.8, P(st.t, 1, { sit: true, view: 'back', aR: up ? [165, 10] : [12, 8], hR: 'open' }), { y: 0.3 }); h.char('grant', -0.2, 4.2, P(st.t, 8, { eyes: 'open', brows: 'neutral', mouth: 'flat', arms: 'cross', look: -0.3 })); for (const [x, z, i] of [[-2.6, 2.2, 21], [0.6, 2.2, 22], [2.2, 2.2, 23], [0.6, 0.8, 24], [2.2, 0.8, 25], [-2.6, 0.8, 26]]) h.char(crowdSpec(i), x, z, P(st.t, i, { sit: true, view: 'back' }), { y: 0.3 }); },
    ui(ctx, st) { const a = pop(st.t, st.d * 0.4); chip(ctx, 1500, 180, '…', { size: 80, a: a * fadeOut(st.t, st.d * 0.75) }); if (st.t > st.d * 0.8) marks(ctx, 'question', 760, 420, 140, st.t, pop(st.t, st.d * 0.8)); }, sfx: [[0.1, 'whoosh_small', 0.4], [1.5, 'clock_tick', 0.5, { dur: 2 }], [-1.0, 'deflate', 0.6]] },
  // the strange part: kindness
  { at: "But here's the strange part", music: 'warm', env: 'hallway', cam: CU(0, 3.0), move: 'inFast',
    draw(ctx, st, h) { h.char('cody', 0, 3.0, P(st.t, 1, { eyes: 'open', brows: 'raised', mouth: 'o', look: 0 })); }, sfx: [[0, 'whoosh', 0.6]] },
  { at: 'Nobody laughs at you', env: 'classroom', envOpts: { board: boardEq(1), noDesks: true }, soft: 3, cam: look(0, 1.3, 3.0, 4.5, 0, 2, 50), move: 'in',
    draw(ctx, st, h) { [21, 22, 23, 24, 25].forEach((i, k) => h.char(crowdSpec(i), -1.8 + k * 0.9, 3.0 + (k % 2) * 0.3, P(st.t, i, { eyes: 'happy', mouth: 'smile', look: 0 }))); },
    ui(ctx, st) { chip(ctx, W / 2, 140, 'LAUGHS: 0', { size: 60, a: pop(st.t, 0.3) }); }, sfx: [[0.3, 'pop', 0.5]] },
  { at: 'The lunch lady cuts your pizza', env: 'cafeteria', cam: look(0, 1.25, 4.4, 3.0, 0, 3, 44), move: 'in',
    draw(ctx, st, h) { h.char('lunch', 0, 5.0, P(st.t, 9, { eyes: 'happy', mouth: 'smile', aL: [30, -90], aR: [35, -95 + Math.sin(st.t * 8) * 10], hL: 'hold', hR: 'fist' })); },
    sfx: [] },
  { at: 'The lunch lady cuts your pizza', frac: 0.2, bg(ctx, st) { ctx.fillStyle = '#ef8a3c'; ctx.fillRect(0, 0, W, H); }, move: 'in',
    draw(ctx, st) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 40; ctx.beginPath(); ctx.ellipse(W / 2, H / 2, 420, 380, 0, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.stroke(); const cuts = Math.floor(seg(st.t, 0.2, st.d * 0.9, 0, 7, ease.lin)); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const sep = cuts >= 6 ? 14 : 0; const x = W / 2 - 240 + i * 120 + (i - 1.5) * sep, y = H / 2 - 240 + j * 120 + (j - 1.5) * sep; rr(ctx, x, y, 118, 118, 10); ctx.fillStyle = '#ffd26b'; ctx.fill(); ctx.strokeStyle = '#d98a45'; ctx.lineWidth = 4; ctx.stroke(); circle(ctx, x + 40 + (i * 13 % 30), y + 50 + (j * 17 % 30), 16); ctx.fillStyle = '#e2483c'; ctx.fill(); }
      ctx.strokeStyle = C.ink; ctx.lineWidth = 7; for (let c = 0; c < Math.min(cuts, 6); c++) { ctx.beginPath(); if (c < 3) { const x = W / 2 - 120 + c * 120; ctx.moveTo(x, H / 2 - 260); ctx.lineTo(x, H / 2 + 260); } else { const y = H / 2 - 120 + (c - 3) * 120; ctx.moveTo(W / 2 - 260, y); ctx.lineTo(W / 2 + 260, y); } ctx.stroke(); } },
    sfx: [[0.5, 'chop', 0.5], [0.8, 'chop', 0.5], [1.1, 'chop', 0.5], [1.4, 'chop', 0.5], [1.7, 'chop', 0.5], [2.0, 'chop', 0.5]] },
  { at: 'The lunch lady cuts your pizza', frac: 0.42, env: 'cafeteria', liveBg: true, cam: (st) => look(walker(st, -2.6, 1) - 0.4, 1.0, 1.3, 4.2, 0, 5, 46), move: 'still',
    draw(ctx, st, h) { const x = walker(st, -2.6, 1); h.char('leo', x, 1.3, walk(st.t, 1, { eyes: 'happy', mouth: 'smile', keepArms: { L: 1, R: 1 }, aL: [30, -70], aR: [30, -70], hL: 'hold', hR: 'hold' }), { after: (c, a, R) => { I.tray(c, (a.hands.L[0] + a.hands.R[0]) / 2, a.hands.L[1] - R * 0.15, R * 0.85, { items: 2 }); } }); h.char('cody', x - 1.0, 1.5, walk(st.t + 0.2, 1, { eyes: 'happy', mouth: 'smile' })); },
    sfx: [[0, 'footsteps', 0.4, { dur: 3 }]] },
  { at: 'The lunch lady cuts your pizza', frac: 0.68, env: 'hallway', cam: look(0, 1.0, 4.5, 6.5, 0, 3, 50), move: 'still',
    draw(ctx, st, h) { const z = 6.5 - walkSpeed() * st.t * 0.9; h.char('priya', 0.35, z, walk(st.t, 0, { eyes: 'happy', mouth: 'smile', look: -0.3 })); h.char('cody', -0.35, z + 0.1, walk(st.t + 0.3, 0, { eyes: 'open', mouth: 'smile', look: 0.3 })); },
    ui(ctx, st) { chip(ctx, 1500, 160, 'ART ROOM →', { size: 46, a: pop(st.t, 0.3), bg: '#ffd23f' }); }, sfx: [[0, 'footsteps', 0.4, { dur: 3 }]] },
  { at: 'There, you paint a sun', bg(ctx, st) { dots(ctx, { bg: '#fdf0dc', dot: 'rgba(200,140,80,0.2)' }); }, move: 'in',
    draw(ctx, st) { I.painting(ctx, W / 2, H / 2, 900, 640, { k: seg(st.t, 0.2, st.d * 0.6, 0, 1, ease.lin) }); },
    ui(ctx, st) { chip(ctx, W / 2 + 390, 860, 'BEST SUN EVER', { size: 48, a: pop(st.t, st.d * 0.7), bg: '#ffd23f', rot: -0.06 }); }, sfx: [[0.2, 'brush', 0.6, { dur: 2 }], [-1.6, 'sparkle', 0.6]] },
  { at: 'There, you paint a sun', frac: 0.68, env: 'classroom', envOpts: { board: (c, pw, ph) => { c.save(); c.translate(pw * 0.5, ph * 0.5); I.painting(c, 0, 0, 200, 140, { k: 1 }); c.restore(); } }, cam: look(0, 1.25, 4.2, 3.8, 0, 2, 46), move: 'in',
    draw(ctx, st, h) { h.char('cody', -0.9, 4.0, P(st.t, 1, { eyes: 'happy', mouth: 'grin', arms: 'cheer' })); h.char('coach', 0.9, 4.1, P(st.t, 3, { eyes: 'happy', mouth: 'smile', arms: 'clap' })); },
    sfx: [[0.2, 'clap_small', 0.5]] },
  // holding the door for eleven people
  { at: 'In the hallway, you hold the door open', env: 'hallway', envOpts: { doorOpen: 1 }, cam: look(0.6, 1.0, 2.8, 5.0, 25, 3, 52), move: 'still',
    draw(ctx, st, h) { h.char('cody', 1.55, 2.4, P(st.t, 1, { eyes: 'happy', mouth: 'smile', aR: [80, -10], hR: 'open', look: -0.5 })); const per = st.d / 11.5; for (let i = 0; i < 12; i++) { const t0 = i * per; const k = (st.t - t0) / 2.2; if (k < 0 || k > 1) continue; const x = lerp(-1.6, 1.9, k); h.char(crowdSpec(30 + i), x, 3.0 + (i % 2) * 0.25, walk(st.t + i, 1, { eyes: 'happy', mouth: 'smile', look: -0.2 })); } },
    ui(ctx, st) { const n = Math.min(11, Math.max(0, Math.floor((st.t - 1.0) / (st.d / 11.5)) + 1)); if (n > 0) chip(ctx, 1600, 160, `× ${n}`, { size: 80, a: 1, bg: n >= 11 ? '#ffd23f' : '#ffffff' }); }, sfx: [[1.0, 'counter', 0.5, { n: 11, every: 'auto' }]] },
  { at: 'You never noticed how KIND', bg(ctx, st) { bokeh(ctx, st.t, { top: '#ffd3c4', bot: '#f2a68c', tint: '#fff3e0' }); }, move: 'in',
    draw(ctx, st, h) { aura(ctx, W / 2, 520, 520, '255,236,200', 0.5); h.char2('lunch', 430, 1180, 120, P(st.t, 9, { eyes: 'happy', mouth: 'smile', arms: 'wave' })); h.char2('priya', 1490, 1180, 120, P(st.t, 3, { eyes: 'happy', mouth: 'smile' })); h.char2('leo', 1180, 1250, 135, P(st.t, 7, { eyes: 'happy', mouth: 'grin', arms: 'thumb' })); h.char2('cody', 800, 1300, 170, P(st.t, 1, { eyes: 'happy', mouth: 'smile', blush: 0.6 })); for (let k = 0; k < 4; k++) marks(ctx, 'heart', 300 + k * 450, 360 + (k % 2) * 80, 90, st.t + k * 0.4, 0.9); },
    sfx: [[0, 'chime_warm', 0.6]] },
  // recess pencil
  { at: 'At recess, a kid tries to trade', env: 'schoolyard', cam: MS(0.1, 4.6, 0, { d: 4.0, fov: 48 }), move: 'in',
    draw(ctx, st, h) { h.char('cody', -0.6, 4.6, P(st.t, 1, { eyes: 'open', mouth: 'smile', arms: 'holdOne' }), { after: (c, a, R) => I.pencil(c, a.hands.R[0], a.hands.R[1], R * 0.45, { rot: -0.5 }) }); h.char(crowdSpec(41), 0.75, 4.6, P(st.t, 4, { eyes: 'smug', brows: 'skeptic', mouth: 'smirk', aL: [60, -40], hL: 'hold', look: -0.6 }), { after: (c, a, R) => I.pencil(c, a.hands.L[0], a.hands.L[1], R * 0.45, { rot: 0.4, broken: true }) }); },
    sfx: [[0.6, 'sneaky', 0.5]] },
  { at: 'Leo steps in between you', env: 'schoolyard', cam: MS(0.1, 4.6, 0, { d: 4.0, fov: 48 }), move: 'in',
    draw(ctx, st, h) { const k = seg(st.t, 0, 0.6, 0, 1); h.char('cody', -0.75, 4.75, P(st.t, 1, { eyes: 'open', mouth: 'o', arms: 'holdOne' }), { after: (c, a, R) => I.pencil(c, a.hands.R[0], a.hands.R[1], R * 0.45, { rot: -0.5 }) }); h.char(crowdSpec(41), 0.85, 4.7, P(st.t, 4, { eyes: 'wide', brows: 'worried', mouth: 'o', look: -0.6 })); h.char('leo', lerp(-2.5, 0.05, k), 4.35, k < 1 ? walk(st.t, 1, { eyes: 'focus' }) : P(st.t, 7, { eyes: 'focus', brows: 'angry', mouth: 'talk', talking: st.t > 0.9 ? 0.8 : 0, aR: [90, -5], hR: 'open', look: 0.6 }), { after: (c, a, R) => speech(c, a.head[0] + R * 2.6, a.head[1] - R * 1.6, 'Not today.', { tx: a.head[0] + R * 0.9, ty: a.head[1] - R * 0.7, a: pop(st.t, 0.9), size: R * 0.42 }) }); },
    sfx: [[0, 'step_firm', 0.6], [0.9, 'pop', 0.5]] },
  // TV remote with Grandpa
  { at: 'At home, Grandpa sits with you on the couch', env: 'living', envOpts: { noTable: true, noCouch: true }, cam: look(0.15, 0.9, 3.3, 4.0, 0, 6, 46), move: 'in',
    draw(ctx, st, h) { h.char('cody', -0.35, 3.45, P(st.t, 1, { sit: true, eyes: 'open', mouth: 'flat', look: 0.6 }), { y: 0.33 }); h.char('grandpa', 0.6, 3.45, P(st.t, 6, { sit: true, eyes: 'happy', mouth: 'talk', talking: 0.6, arms: 'holdOne', look: -0.6 }), { y: 0.33, after: (c, a, R) => I.remote(c, a.hands.R[0], a.hands.R[1] - R * 0.2, R * 0.3, { rot: -0.4, hi: Math.floor(st.t * 1.2) % 14, t: st.t }) }); couch(h.S, 0.15, 3.7, 2.4, '#3f62c9'); },
    ui(ctx, st) { chip(ctx, 1500, 180, 'SLOWLY.', { size: 50, a: pop(st.t, st.d * 0.55) }); }, sfx: [[1.0, 'button', 0.4], [1.85, 'button', 0.4], [2.7, 'button', 0.4], [3.5, 'button', 0.4], [4.4, 'button', 0.4], [5.2, 'button', 0.4]] },
  { at: 'The exact same way you once explained it', bg(ctx, st) { bokeh(ctx, st.t, { top: '#e9d9c4', bot: '#c9a989' }); }, move: 'in',
    draw(ctx, st, h) { cloudFrame(ctx, 260, 120, 1400, 840, (c) => { c.fillStyle = '#efd8b8'; c.fillRect(0, 0, W, H); c.save(); c.filter = 'sepia(0.5)'; h.char2('grandpa', 1200, 1230, 230, P(st.t, 6, { eyes: 'open', brows: 'worried', mouth: 'o', look: -0.5 })); h.char2('cody', 690, 1230, 205, P(st.t, 1, { eyes: 'smug', mouth: 'talk', talking: 0.7, arms: 'holdOne' }), { iq: null }); c.restore(); }); },
    ui(ctx, st) { chip(ctx, 1450, 950, 'A FEW YEARS AGO', { size: 40, a: pop(st.t, 0.3) }); }, sfx: [[0, 'flashback', 0.7]] },
  // laces + Maya
  { at: 'Then your laces come undone', bg(ctx, st) { ctx.fillStyle = '#a8703f'; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 8; k++) { ctx.fillStyle = k % 2 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.05)'; ctx.fillRect(0, k * 140, W, 138); } }, move: 'in',
    draw(ctx, st) { I.shoe(ctx, W / 2, 700, 300, { letter: false, untied: seg(st.t, 0.2, 1.0, 0, 1, ease.outBack) }); }, sfx: [[0.2, 'unzip', 0.6]] },
  { at: 'Then your laces come undone', frac: 0.42, env: 'living', cam: look(0.0, 0.8, 2.4, 3.4, 0, 8, 46), move: 'in',
    draw(ctx, st, h) { h.char('cody', 0.4, 2.6, P(st.t, 1, { eyes: 'open', mouth: 'flat', look: -0.5, lookY: 0.5 })); h.char('maya', -0.45, 2.3, P(st.t, 5, { kneel: true, eyes: 'focus', brows: 'focus', mouth: 'flat', aL: [40, -60], aR: [45, -60], hL: 'point', hR: 'open', look: 0.6, lookY: 0.4 })); }, sfx: [] },
  { at: 'Bunny ears, she says', bg(ctx, st) { ctx.fillStyle = '#a8703f'; ctx.fillRect(0, 0, W, H); }, move: 'in',
    draw(ctx, st) { const stg = Math.min(4, Math.floor(seg(st.t, 0.1, st.d * 0.95, 0, 4.99, ease.lin))); I.bunnyLaces(ctx, W / 2 - 120, H / 2 + 60, 380, stg, st.t); },
    ui(ctx, st) { ['BUNNY EARS', 'AROUND THE TREE', 'INTO THE HOLE'].forEach((s, i) => chip(ctx, 1480, 300 + i * 170, s, { size: 46, a: pop(st.t, st.d * (0.05 + i * 0.32)), bg: i === 2 ? '#ffd23f' : '#ffffff' })); }, sfx: [[0.1, 'pop', 0.5], [1.0, 'pop', 0.5], [2.0, 'pop', 0.5], [-0.5, 'tie', 0.5]] },
  { at: 'She makes you practice six times', env: 'living', cam: look(0.0, 0.85, 2.4, 3.6, 0, 7, 46), move: 'in',
    draw(ctx, st, h) { const proud = st.t > st.d * 0.45; h.char('cody', 0.4, 2.6, P(st.t, 1, { eyes: 'happy', mouth: 'smile' })); h.char('maya', -0.5, 2.3, P(st.t, 5, proud ? { eyes: 'happy', brows: 'raised', mouth: 'grin', arms: 'hips' } : { kneel: true, eyes: 'focus', mouth: 'flat', aL: [40, -60], aR: [45, -60], hL: 'point', hR: 'open', look: 0.6, lookY: 0.4 }), { after: (c, a, R) => { if (proud) sparkles(c, a.head[0], a.head[1], R * 2, st.t, 7); } }); },
    ui(ctx, st) { const n = Math.min(6, Math.floor(st.t / (st.d * 0.45 / 6)) + 1); for (let k = 0; k < n; k++) { ctx.strokeStyle = C.ink; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); if (k < 5 && k !== 4) { ctx.moveTo(1460 + k * 50, 120); ctx.lineTo(1460 + k * 50, 250); } else if (k === 4) { ctx.moveTo(1430, 230); ctx.lineTo(1660, 140); } else { ctx.moveTo(1720, 120); ctx.lineTo(1720, 250); } ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8; ctx.stroke(); } }, sfx: [[0.1, 'tick', 0.4], [0.5, 'tick', 0.4], [0.9, 'tick', 0.4], [1.3, 'tick', 0.4], [1.7, 'tick', 0.4], [2.1, 'tick', 0.5], [-2.6, 'tada_small', 0.6]] },
  // dinner
  { at: 'At dinner, Mom asks how your day was', env: 'kitchen', envOpts: { noTable: true }, grade: dinner, cam: look(0.2, 1.05, 1.9, 3.6, 0, 6, 46), move: 'in',
    draw(ctx, st, h) { const think = st.t > st.d * 0.45; chair(h.S, -0.4, 2.38); chair(h.S, 0.8, 2.38); h.char('cody', -0.4, 2.32, P(st.t, 1, { sit: true, eyes: think ? 'squint' : 'open', brows: think ? 'focus' : 'neutral', mouth: 'flat', arms: think ? 'think' : 'down' }), { y: 0.3, after: (c, a, R) => { if (think) for (let k = 0; k < 3; k++) { const ph = (st.t * 0.8 + k / 3) % 1; c.save(); c.globalAlpha = Math.sin(ph * Math.PI) * 0.8; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(a.head[0] + (k - 1) * R * 0.5, a.head[1] - R * (1.1 + ph * 0.8), R * (0.12 + ph * 0.15), 0, Math.PI * 2); c.fill(); c.restore(); } } }); h.char('mom', 0.8, 2.32, P(st.t, 4, { sit: true, eyes: 'happy', mouth: 'smile', talking: st.t < st.d * 0.4 ? 0.7 : 0, look: -0.6 }), { y: 0.3 }); table(h.S, 0.2, 1.6, 1.7, 1.0, 0.76); },
    sfx: [[-2.5, 'think_hum', 0.4]] },
  { at: 'Then you say: big', env: 'kitchen', soft: 3, grade: dinner, cam: CU(-0.4, 2.3, -4, { ty: 1.05 }), move: 'in',
    draw(ctx, st, h) { h.char('cody', -0.4, 2.3, P(st.t, 1, { eyes: 'happy', mouth: 'grin', talking: st.t < 1.2 ? 0.6 : 0 }), { y: -0.2, after: (c, a, R) => speech(c, a.head[0] + R * 2.4, a.head[1] - R * 1.0, 'Big.', { tx: a.head[0] + R * 0.9, ty: a.head[1] - R * 0.3, a: pop(st.t, 0.25), size: R * 0.5 }) }); }, sfx: [[0.25, 'pop', 0.5]] },
  { at: 'She hugs you for a long time', env: 'kitchen', soft: 2, grade: dinner, cam: MS(0.2, 2.2, 0, { d: 3.0 }), move: 'in',
    draw(ctx, st, h) { h.char('mom', 0.45, 2.35, P(st.t, 4, { eyes: 'closed', mouth: 'smile', aL: [70, -100], aR: [70, -100], hL: 'open', hR: 'open', headRot: -8, headX: -0.15 })); h.char('cody', 0.0, 2.2, P(st.t, 1, { eyes: 'closed', mouth: 'smile', headRot: 8 })); marks(ctx, 'heart', 1000, 250, 100, st.t, 0.9); }, sfx: [[0, 'chime_warm', 0.5]] },
  // Pickles
  { at: 'Pickles sits next to you the whole evening', env: 'living', envOpts: { night: true, noCouch: true }, cam: look(0.2, 0.95, 3.3, 3.9, 0, 6, 46), move: 'in',
    draw(ctx, st, h) { h.char('cody', 0.0, 3.45, P(st.t, 1, { sit: true, eyes: 'happy', mouth: 'smile', look: 0.5, lookY: 0.4, aR: [40, -40], hR: 'open' }), { y: 0.33 }); h.dog(0.62, 3.4, { t: st.t, wag: 3 }, { R: 0.24, y: 0.5 }); couch(h.S, 0.15, 3.7, 2.4, '#3f62c9'); }, sfx: [[0.5, 'dog_sigh', 0.5]] },
  { at: "He doesn't care what number", bg(ctx, st) { bokeh(ctx, st.t, { top: '#7a6aa8', bot: '#4a3f7a', tint: '#ffd9a0' }); }, move: 'in',
    draw(ctx, st, h) { h.dog2(W / 2 + 120, 1260, 330, { t: st.t, wag: 4, tongue: true, look: -1 }); h.char2('cody', 560, 1560, 230, P(st.t, 1, { eyes: 'happy', mouth: 'smile', look: 0.5 })); }, sfx: [[0.6, 'dog_pant', 0.4]] },
  // sunset
  { at: 'When the clouds outside your window turn pink', env: 'bedroom', envOpts: { sunset: true }, cam: look(1.35, 1.45, 4.2, 3.6, 4, -3, 48), move: 'in',
    draw(ctx, st, h) { h.char('cody', 0.7, 3.4, P(st.t, 1, { view: 'back' })); },
    ui(ctx, st) { chip(ctx, W / 2, 940, '1 HOUR LATER', { size: 50, a: pop(st.t, st.d * 0.75) }); }, sfx: [[0, 'birds_evening', 0.5, { dur: 5 }], [-1.4, 'tick', 0.5]] },
  // midnight: bubble pop
  { at: 'At midnight, the fifty above your head fades', bg(ctx, st, h) { bedTop(ctx, st, h, { eyes: 'closed', iq: null }); }, move: 'in',
    draw(ctx, st, h) { const k = clamp((st.t - st.d * 0.25) / (st.d * 0.6)); if (k < 1) { const x = 960, y = 150 - k * 160; ctx.save(); ctx.globalAlpha = 1 - k * 0.7; badge(ctx, x, y + 40, 50, 150, { a: 1 - k }); ctx.restore(); ctx.save(); ctx.globalAlpha = clamp(k * 3) * (1 - clamp((k - 0.9) * 10)); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, 95 + k * 20, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = 'rgba(190,220,255,0.18)'; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(x - 40, y - 45, 22, 12, -0.6, 0, Math.PI * 2); ctx.fill(); ctx.restore(); } else { sparkles(ctx, 960, 0, 90, st.t, 8); } },
    ui(ctx, st) { label(ctx, '12:00 AM', null, lab(st)); }, sfx: [[0.2, 'clock_chime', 0.5], [-0.9, 'bubble_pop', 0.9]] },
  { at: 'You fall asleep thinking', bg(ctx, st, h) { bedTop(ctx, st, h, { eyes: 'closed', iq: null, mouth: 'smile' }); }, move: 'in',
    draw(ctx, st, h) { marks(ctx, 'zzz', 1120, 200, 160, st.t); thought(ctx, 1480, 330, 640, 420, { tx: 1080, ty: 240, a: pop(st.t, 0.6), draw: (c) => { I.painting(c, 1330, 320, 170, 120, { k: 1 }); I.bunnyLaces(c, 1540, 330, 90, 4, st.t); c.save(); h.dog2(1650, 420, 60, { t: st.t }); c.restore(); } }); },
    sfx: [[0.6, 'pop', 0.4], [0, 'night_ambience', 0.4, { dur: 4 }]] },
];

// chalk equation that writes itself
function boardEq(k) {
  return (c, pw, ph) => { const s = '3x² + 7y − 12 = √(4x + y)'; const n = Math.floor(s.length * clamp(k)); text(c, s.slice(0, n), pw * 0.08, ph * 0.42, { size: ph * 0.18, color: '#f4f1ea', align: 'left', font: 'Patrick Hand', weight: '400' }); if (k > 0.8) text(c, 'Solve for y', pw * 0.08, ph * 0.72, { size: ph * 0.12, color: '#ffe08a', align: 'left', font: 'Patrick Hand', weight: '400', alpha: clamp((k - 0.8) * 5) }); };
}
