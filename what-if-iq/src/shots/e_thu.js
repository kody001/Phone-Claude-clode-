// THURSDAY — IQ 300
import { CU, MS, FS, W, H, C, clamp, lerp, ease, rr, circle, text, rng, P, lab, aura, seg, look, label, chip, callout, speech, thought, bokeh, dots, burst, voidBg, check, cross, arrow, sparkles, marks, win, pop, inn, io, fadeOut, pulse, badge, bigDial, I, table, chair, couch, bus, crowdSpec, CAST, walk, walkSpeed, run, drawChar, dayCard, dialTurn, sparkle, whooshLines, paper, trophy, cloudFrame, phone, bedTop, speedLines, fillStroke } from './common.js';
import { card, cafTable, curve } from './c_tue.js';
import { chessTable } from './a_open.js';
import { bulb } from './d_wed.js';

const dinner = { warmth: 1.25 };
const LAWYER = { ...CAST.suit, col: '#33384c', sh: '#262a3a', tie: '#7a4ac0', hair: 'combover', hairCol: '#6a5a50', hairSh: '#4a3d35' };
const JOBMAN = { ...CAST.suit, col: '#6a6f84', sh: '#555a6d', tie: '#ff7fb0', hair: 'part', hairCol: '#3a2a22', hairSh: '#2a1d16' };
const YOUNGPA = { ...crowdSpec(5), top: 'sweater', col: '#4f7a4a', sh: '#3f6a3a', trim: '#355a30', hair: 'part', hairCol: '#7a5230', hairSh: '#5a3a20', glasses: 'round', leg: 1.5, torso: 1.45 };
const GRANDMA = { ...crowdSpec(12), top: 'sweater', col: '#e86a8a', sh: '#c95270', trim: '#b94262', hair: 'bob', hairCol: '#a0522d', hairSh: '#7a3d20', lashes: true, leg: 1.45, torso: 1.4 };
const sepia = (fn) => (c) => { c.fillStyle = '#efd8b8'; c.fillRect(0, 0, W, H); c.save(); c.filter = 'sepia(0.55)'; fn(c); c.restore(); };

// strings from fingertips to puppets
function strings(ctx, from, to, t, a = 1) {
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3;
  for (let i = 0; i < to.length; i++) { const [fx, fy] = from[i % from.length], [tx, ty] = to[i]; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.quadraticCurveTo((fx + tx) / 2 + Math.sin(t * 2 + i) * 20, (fy + ty) / 2 + 40, tx, ty); ctx.stroke(); }
  ctx.restore();
}
// HUD brackets / scan for "reading people"
function scanHud(ctx, st, x, y, w, h, tags = []) {
  const a = inn(st.t, 0.1, 0.3); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#7fe8ff'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  const L = 60; for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) { ctx.beginPath(); ctx.moveTo(cx + dx * L, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy + dy * L); ctx.stroke(); }
  const sy = y + ((st.t * 0.5) % 1) * h; const g = ctx.createLinearGradient(0, sy - 40, 0, sy + 4); g.addColorStop(0, 'rgba(127,232,255,0)'); g.addColorStop(1, 'rgba(127,232,255,0.45)'); ctx.fillStyle = g; ctx.fillRect(x, sy - 40, w, 44);
  tags.forEach(([s, tx, ty, t0], i) => { const b = pop(st.t, t0); if (b > 0) chip(ctx, tx, ty, s, { size: 34, a: b, bg: '#14283a', col: '#7fe8ff', font: 'Nunito', weight: '800' }); });
  ctx.restore();
}
// screen-space street of houses with a value bar
function valueBars(ctx, st) {
  const base = 900, k1 = seg(st.t, 0.2, 1.0, 0, 1, ease.outC), k2 = seg(st.t, 0.8, st.d * 0.8, 0, 1, ease.io);
  const bar = (x, v, col, lab2, val) => { const hh = v * 620; rr(ctx, x - 150, base - hh, 300, hh, 16); fillStroke(ctx, col, C.ink, 7); text(ctx, lab2, x, base + 60, { size: 48, color: C.ink }); text(ctx, val, x, base - hh - 50, { size: 54, color: C.ink }); };
  bar(640, 0.62 * k1, '#7bd88f', 'YOUR STREET', '$' + (24 * k1).toFixed(1) + 'M');
  bar(1280, 0.95 * k2, '#ffd23f', 'TOASTER CO.', '$' + (38 * k2).toFixed(1) + 'M');
  if (k2 > 0.1) I.toaster(ctx, 1280, base - 0.95 * k2 * 620 + 130, 90, { gold: true, t: st.t });
  ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(300, base); ctx.lineTo(1620, base); ctx.stroke();
}
// tiny group chat with a draft that types and deletes
function chat(ctx, st, { joinedA = 1, typing = 0, draft = '', quiet = 0 } = {}) {
  const msgs = [{ text: 'who did the history homework' }, { text: 'not me lol' }, { text: 'guys the vending machine ate my dollar again' }, { text: 'F' }];
  const hh = 900, cx = W / 2, cy = H / 2 + 20; phone(ctx, cx, cy, hh, msgs, { typing, title: 'CLASS 10B', t: st.t });
  const w = hh * 0.5; if (joinedA > 0) chip(ctx, cx, cy - hh * 0.26, 'Cody joined the chat', { size: 26, a: joinedA, bg: '#ece6fb', font: 'Nunito', weight: '800' });
  rr(ctx, cx - w * 0.42, cy + hh * 0.37, w * 0.84, hh * 0.06, hh * 0.03); fillStroke(ctx, '#f4f1fa', C.ink, 3);
  if (draft) { ctx.save(); text(ctx, draft + (Math.floor(st.t * 3) % 2 ? '|' : ''), cx - w * 0.38, cy + hh * 0.4, { size: 26, color: C.ink, align: 'left', font: 'Nunito', weight: '700' }); ctx.restore(); }
  if (quiet > 0) { ctx.save(); ctx.globalAlpha = quiet; text(ctx, '...', cx + 420, cy - 200, { size: 120, color: C.ink }); ctx.restore(); }
}

export const E = [
  dayCard('Thursday. Six fifty-nine', 'THURSDAY', { music: 'driving' }),
  dialTurn('You turn the dial right up to the edge', 150, 300),
  { at: 'And now, there are no problems anymore', iq: 300, env: 'bedroom', cam: look(0.4, 1.2, 2.2, 4.2, -4, 4, 46), move: 'in',
    draw(ctx, st, h) { h.char('cody', 0.4, 2.2, P(st.t, 1, { eyes: 'smug', brows: 'raised', mouth: 'smirk', arms: 'cross' }), { badge: { pop: Math.max(0, 1 - st.t * 2.5) }, after: (c, a, R) => { for (let i = 0; i < 6; i++) { const an = -Math.PI * 0.95 + i * Math.PI * 0.18; const x = a.head[0] + Math.cos(an) * R * 2.8, y = a.head[1] + R * 0.3 + Math.sin(an) * R * 1.5; const fl = st.t > 0.8 + i * 0.35; if (fl) check(c, x, y, R * 0.55, pop(st.t, 0.8 + i * 0.35)); else marks(c, 'question', x, y, R * 0.7, st.t, pop(st.t, 0.1 + i * 0.05)); } } }); },
    sfx: [[0.02, 'pop_badge', 0.8], [0.8, 'ding', 0.4], [1.15, 'ding', 0.4], [1.5, 'ding', 0.4], [1.85, 'ding', 0.4], [2.2, 'ding', 0.4], [2.55, 'ding', 0.5]] },
  // toaster
  { at: 'Before breakfast, you design a toaster', bg(ctx, st) { ctx.fillStyle = '#1f4f8a'; ctx.fillRect(0, 0, W, H); }, move: 'in',
    draw(ctx, st) { I.blueprint(ctx, W / 2, H / 2, 1500, 860, { k: seg(st.t, 0.1, st.d * 0.9, 0, 1, ease.lin), kind: 'toaster', t: st.t }); }, ui(ctx, st) { label(ctx, 'BEFORE BREAKFAST', '7:02 AM', lab(st)); }, sfx: [[0.1, 'scribble', 0.6, { dur: 'shot' }]] },
  { at: 'Before breakfast, you design a toaster', frac: 0.55, bg(ctx, st) { burst(ctx, st.t, { a: '#ffd86b', b: '#ffc23f' }); }, move: 'in',
    draw(ctx, st) { I.toaster(ctx, W / 2, H / 2 + 160, 300, { toast: seg(st.t, 0.2, 0.7, 0, 1, ease.outBack), t: st.t, gold: true }); }, ui(ctx, st) { I.stamp(ctx, W / 2 + 380, 300, 150, 'SOLD', pop(st.t, st.d * 0.55)); }, sfx: [[0.2, 'toast_pop', 0.7], ['d0.55', 'stamp', 0.8], ['d0.57', 'cash', 0.7]] },
  // California + lawyer
  { at: 'By lunch, a company in California', bg(ctx, st) { bokeh(ctx, st.t, { top: '#dce8f7', bot: '#9fb8d8' }); }, move: 'in',
    draw(ctx, st) { I.inbox(ctx, W / 2, H / 2 + 10, 1100, 820, { count: Math.min(11, Math.floor(st.t / (st.d * 0.8) * 11) + 1), t: st.t }); }, sfx: [[0.1, 'notif', 0.4], [0.4, 'notif', 0.4], [0.7, 'notif', 0.4], [1.0, 'notif', 0.4], [1.3, 'notif', 0.4], [1.6, 'notif', 0.4], [1.9, 'notif', 0.4], [2.2, 'notif', 0.4], [2.5, 'notif', 0.45], [2.8, 'notif', 0.5]] },
  { at: 'By lunch, a company in California', frac: 0.6, env: 'kitchen', grade: dinner, cam: look(0.3, 1.1, 2.6, 3.8, 0, 5, 48), move: 'in',
    draw(ctx, st, h) { h.char('cody', -0.25, 2.6, P(st.t, 1, { eyes: 'smug', mouth: 'smile', arms: 'hips' })); h.char(LAWYER, 0.8, 2.75, P(st.t, 15, { eyes: 'open', mouth: 'flat', keepArms: { R: 1 }, aR: [20, -10], hR: 'hold', look: -0.4 }), { after: (c, a, R) => { rr(c, a.hands.R[0] - R * 0.45, a.hands.R[1], R * 0.9, R * 0.65, R * 0.08); fillStroke(c, '#5a3a22', C.ink, R * 0.05); } }); },
    ui(ctx, st) { chip(ctx, 1380, 220, 'BY DINNER: A LAWYER', { size: 48, a: pop(st.t, 0.3), rot: 0.04 }); }, sfx: [[0.3, 'pop', 0.5]] },
  { at: 'Your lawyer is forty-five years old', env: 'kitchen', soft: 3, grade: dinner, cam: CU(0.8, 2.75, 4, { d: 3.0 }), move: 'in',
    draw(ctx, st, h) { const bow = st.t > st.d * 0.55 ? Math.sin(clamp((st.t - st.d * 0.55) * 3) * Math.PI) * 0.12 : 0; h.char(LAWYER, 0.8, 2.75, P(st.t, 15, { eyes: 'open', mouth: st.t > st.d * 0.55 ? 'talk' : 'flat', talking: 0.6, lean: bow, look: -0.4 }), { after: (c, a, R) => speech(c, a.head[0] - R * 2.3, a.head[1] - R * 0.9, 'Yes, sir.', { tx: a.head[0] - R * 0.9, ty: a.head[1] - R * 0.2, a: pop(st.t, st.d * 0.55), size: R * 0.45 }) }); },
    ui(ctx, st) { label(ctx, 'YOUR LAWYER', 'age 45', lab(st)); }, sfx: [['d0.55', 'pop', 0.4]] },
  // company vs street
  { at: 'By dessert, your toaster company is worth more', bg(ctx, st) { dots(ctx, { bg: '#f3e9fb' }); }, move: 'in',
    draw(ctx, st) { valueBars(ctx, st); }, sfx: [[0.2, 'whoosh', 0.4], [0.8, 'riser_short', 0.6], ['d0.8', 'cash', 0.6]] },
  { at: 'By dessert, your toaster company is worth more', frac: 0.62, env: 'street', cam: look(1.5, 1.1, 1.2, 6.5, 0, 4, 52), move: 'in',
    draw(ctx, st, h) { [[-1.5, 0.9], [0.0, 1.2], [1.6, 0.8], [3.0, 1.1], [4.3, 0.85]].forEach(([x, z], i) => h.char(crowdSpec(100 + i), x, z, P(st.t, 100 + i, { eyes: 'squint', brows: 'angry', mouth: 'frown', arms: i % 2 ? 'cross' : 'hips', look: -0.3 }))); },
    ui(ctx, st) { marks(ctx, 'anger', 500, 300, 120, st.t, pop(st.t, 0.4)); marks(ctx, 'anger', 1400, 280, 120, st.t, pop(st.t, 0.6)); }, sfx: [[0.3, 'grumble_crowd', 0.6]] },
  // teach the class
  { at: 'In math, Mr. Grant asks you to teach the class', env: 'classroom', envOpts: { board: eqBoard }, cam: look(0.0, 1.45, 3.4, 4.2, 0, 9, 54), move: 'in',
    draw(ctx, st, h) { h.char('cody', 0.3, 4.5, P(st.t, 1, { eyes: 'open', mouth: 'talk', talking: 0.8, aR: [120, -30], hR: 'point', look: 0.3 })); h.char('grant', -2.3, 4.1, P(st.t, 8, { eyes: 'open', brows: 'worried', mouth: 'flat', arms: 'cross', look: 0.6 })); for (const [x, z, i] of [[-2.6, 2.2, 21], [0.6, 2.2, 22], [2.2, 2.2, 23], [-1.0, 2.2, 27]]) h.char(crowdSpec(i), x, z, P(st.t, i, { sit: true, view: 'back' }), { y: 0.3 }); },
    sfx: [[0.3, 'chalk', 0.5, { dur: 'shot' }]] },
  { at: 'They give you a standing ovation', env: 'classroom', envOpts: { board: eqBoard }, cam: look(0.0, 1.45, 3.4, 4.2, 0, 9, 54), move: 'in',
    draw(ctx, st, h) { h.char('cody', 0.3, 4.5, P(st.t, 1, { eyes: 'happy', mouth: 'grin', aL: [40, -20], aR: [40, -20] })); h.char('grant', -2.3, 4.1, P(st.t + 0.5, 8, { eyes: 'happy', mouth: 'grin', arms: 'clap', look: 0.6 }), { after: (c, a, R) => chip(c, a.head[0] + R * 0.2, a.head[1] - R * 1.9, 'LOUDEST', { size: R * 0.32, a: pop(st.t, 1.2), bg: '#ffd23f' }) }); for (const [x, z, i] of [[-2.6, 2.2, 21], [0.6, 2.2, 22], [2.2, 2.2, 23], [-1.0, 2.2, 27]]) h.char(crowdSpec(i), x, z, P(st.t + i * 0.13, i, { view: 'back', arms: 'clap' })); },
    ui(ctx, st) { sparkles(ctx, W / 2 + 60, 300, 300, st.t, 10, '#ffd23f'); }, sfx: [[0, 'applause', 0.8, { dur: 'shot' }]] },
  { at: 'They give you a standing ovation', frac: 0.62, bg(ctx, st) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f2a3a0'); g.addColorStop(0.6, '#c98a9a'); g.addColorStop(1, '#6a5a78'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#4a4a5c'; ctx.fillRect(0, 880, W, 200); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8; for (let x = 80; x < W; x += 420) { ctx.beginPath(); ctx.moveTo(x, 900); ctx.lineTo(x + 120, 1080); ctx.stroke(); } }, move: 'in',
    draw(ctx, st, h) { const cx = W / 2 + 80, cy = 960, s = 420; I.carSide(ctx, cx, cy, s, '#c99c3a'); ctx.save(); ctx.beginPath(); ctx.moveTo(cx - s * 0.5, cy - s * 0.92); ctx.lineTo(cx - s * 0.02, cy - s * 0.92); ctx.lineTo(cx - s * 0.02, cy - s * 0.6); ctx.lineTo(cx - s * 0.82, cy - s * 0.6); ctx.closePath(); ctx.clip(); h.char2('grant', cx - s * 0.3, cy - s * 0.05, s * 0.16, P(st.t, 8, { eyes: 'tired', brows: 'worried', mouth: 'flat', look: -0.3, blink: false }), {}); ctx.fillStyle = 'rgba(191,227,247,0.3)'; ctx.fillRect(cx - s, cy - s, s * 2, s); ctx.restore(); },
    ui(ctx, st) { chip(ctx, 420, 200, '...FOR A WHILE', { size: 48, a: pop(st.t, 0.6), rot: -0.04 }); }, sfx: [[0.1, 'car_door', 0.6], [0.6, 'sigh_old', 0.5]], music: 'none' },
  // reading people
  { at: 'You can read people now', env: 'street', soft: 3, cam: CU(0.4, 0.6, 0, { d: 2.7 }), move: 'in', music: 'tense',
    draw(ctx, st, h) { h.char('cody', 0.4, 0.6, P(st.t, 1, { eyes: 'squint', brows: 'focus', mouth: 'flat' })); },
    ui(ctx, st) { scanHud(ctx, st, 520, 200, 880, 760, [['BLINK: 0.3s', 1500, 360, 0.6], ['PULSE: 82', 1500, 460, 1.0], ['PAUSE: 1.2s', 420, 560, 1.4]]); }, sfx: [[0.1, 'scan', 0.6], [0.6, 'blip', 0.4], [1.0, 'blip', 0.4], [1.4, 'blip', 0.4]] },
  { at: 'The man at the bus stop has a job interview', env: 'street', cam: look(2.1, 0.95, 0.5, 3.8, 0, 3, 46), move: 'in',
    draw(ctx, st, h) { const tap = Math.max(0, Math.sin(st.t * 9)) * 14; h.char(JOBMAN, 2.0, 0.5, P(st.t, 16, { eyes: 'open', brows: 'worried', mouth: 'flat', sweat: 1, sweatY: Math.sin(st.t * 2) * 0.1, lL: [3 - tap, tap * 1.4], look: -0.2 }), { after: (c, a, R) => { const d = st.d; callout(c, a.head[0] - R * 3.0, a.feet[1] - R * 1.2, a.feet[0] - R * 0.35, a.feet[1] - R * 0.1, 'LEFT SHOE: NERVOUS', pop(st.t, d * 0.3), { size: R * 0.24 }); callout(c, a.head[0] + R * 3.0, a.head[1] + R * 0.6, a.head[0] + R * 0.05, a.head[1] + R * 1.7, 'TIE: HIS WIFE PICKED IT', pop(st.t, d * 0.62), { size: R * 0.24 }); callout(c, a.head[0] + R * 2.6, a.head[1] - R * 1.1, a.head[0] + R * 0.5, a.head[1] - R * 0.3, 'JOB INTERVIEW TODAY', pop(st.t, d * 0.05), { size: R * 0.24, bg: '#ffd23f' }); } }); h.char('cody', 0.8, 0.9, P(st.t, 1, { eyes: 'squint', brows: 'focus', mouth: 'flat', look: 0.6 })); },
    sfx: [['d0.05', 'blip', 0.5], ['d0.3', 'blip', 0.5], ['d0.62', 'blip', 0.5], [0, 'tap_foot', 0.3, { dur: 'shot' }]] },
  // steering
  { at: 'And you can steer them', bg(ctx, st) { voidBg(ctx, { col: '#2a1b4a' }); }, move: 'in',
    draw(ctx, st, h) { const a = h.char2('cody', W / 2, 760, 120, P(st.t, 1, { eyes: 'smug', brows: 'angry', mouth: 'smirk', aL: [120, -40], aR: [120, -40], hL: 'open', hR: 'open' })); const pts = []; for (let i = 0; i < 4; i++) { const x = 300 + i * 440, y = 1080 - 40; pts.push([x, y - 330]); h.char2(crowdSpec(110 + i), x, y + 200 + Math.sin(st.t * 3 + i) * 10, 90, P(st.t, 110 + i, { eyes: 'dots', mouth: 'flat', aL: [60 + Math.sin(st.t * 3 + i) * 20, 0], aR: [60 - Math.sin(st.t * 3 + i) * 20, 0] }), { iq: null }); } strings(ctx, [a.hands.L, a.hands.R], pts, st.t, inn(st.t, 0.1, 0.3)); },
    sfx: [[0.1, 'sneaky', 0.6], [0.1, 'string_pluck', 0.5]] },
  // Leo cookies
  { at: 'You ask Leo one innocent question', env: 'schoolyard', cam: MS(0.2, 4.5, 0, { d: 3.8, fov: 46 }), move: 'in',
    draw(ctx, st, h) { h.char('cody', -0.35, 4.5, P(st.t, 1, { eyes: 'open', brows: 'raised', mouth: 'talk', talking: st.t < 1.6 ? 0.7 : 0, look: 0.6 })); h.char('leo', 0.75, 4.5, P(st.t, 3, { eyes: 'open', mouth: 'flat', arms: 'chin', look: -0.6 }), { after: (c, a, R) => bulb(c, a.head[0] + R * 1.3, a.head[1] - R * 1.3, R * 0.35, st.t > st.d * 0.6 ? 1 : 0, st.t) }); },
    ui(ctx, st) { speech(ctx, 560, 220, 'Hey Leo... do you even LIKE oatmeal cookies?', { tx: 700, ty: 330, a: pop(st.t, 0.2) * fadeOut(st.t, st.d * 0.55, 0.2), size: 40, maxW: 560 }); }, sfx: [[0.2, 'pop', 0.4], ['d0.6', 'ding', 0.6]] },
  { at: 'You ask Leo one innocent question', frac: 0.55, env: 'schoolyard', cam: MS(0.2, 4.5, 0, { d: 3.8, fov: 46 }), move: 'in',
    draw(ctx, st, h) { const k = seg(st.t, 0.3, 1.2, 0, 1); h.char('cody', -0.35, 4.5, P(st.t, 1, { eyes: 'smug', mouth: 'smirk', aR: [55, -40], hR: 'open', look: 0.6 }), { after: (c, a, R) => { if (k >= 1) for (let i = 0; i < 3; i++) I.cookie(c, a.hands.R[0] + (i - 1) * R * 0.2, a.hands.R[1] - R * 0.2 - i * R * 0.08, R * 0.32); } }); h.char('leo', 0.75, 4.5, P(st.t, 3, { eyes: 'happy', mouth: 'grin', aL: [70 - k * 10, -20], hL: 'hold', look: -0.6 }), { after: (c, a, R) => { if (k < 1) for (let i = 0; i < 3; i++) I.cookie(c, lerp(a.hands.L[0], a.hands.L[0] - R * 1.2, k) + (i - 1) * R * 0.2, a.hands.L[1] - R * 0.2 - i * R * 0.08, R * 0.32); } }); },
    ui(ctx, st) { chip(ctx, 1420, 230, 'MY IDEA!', { size: 54, a: pop(st.t, 1.2), bg: '#ffd23f', rot: 0.06 }); }, sfx: [[0.3, 'whoosh_small', 0.4], [1.2, 'pop', 0.5]] },
  // Grant's tie
  { at: "You compliment Mr. Grant's tie", env: 'classroom', soft: 2, cam: MS(0.5, 3.6, 0, { d: 3.4 }), move: 'in',
    draw(ctx, st, h) { const k = st.t > st.d * 0.4; h.char('grant', 1.0, 3.6, P(st.t, 8, { eyes: k ? 'happy' : 'open', mouth: k ? 'grin' : 'flat', blush: k ? 1 : 0, aR: k ? [40, -100] : [12, 8], hR: 'point', look: -0.5 })); h.char('cody', -0.1, 3.6, P(st.t, 1, { eyes: 'happy', mouth: 'talk', talking: 0.7, aR: [80, -10], hR: 'point', look: 0.6 })); },
    ui(ctx, st) { sparkles(ctx, 1180, 560, 120, st.t, 5); chip(ctx, 1450, 230, '"Bold choice, sir."', { size: 44, a: pop(st.t, 0.3), font: 'Patrick Hand', weight: '400' }); }, sfx: [[0.3, 'pop', 0.4], ['d0.4', 'sparkle', 0.5]] },
  { at: "You compliment Mr. Grant's tie", frac: 0.55, bg(ctx, st) { bokeh(ctx, st.t, { top: '#f6e4c8', bot: '#d7b08a' }); }, move: 'in',
    draw(ctx, st) { const f = seg(st.t, 0.4, 1.3, 0, 1, ease.io); I.gradeCard(ctx, W / 2, H / 2, 420, f < 0.5 ? 'B-' : 'A', { flip: f }); }, sfx: [[0.4, 'whoosh_small', 0.6], [0.95, 'ding', 0.7]] },
  { at: 'Everybody does exactly what you want', bg(ctx, st) { voidBg(ctx, { col: '#2a1b4a' }); }, move: 'in',
    draw(ctx, st, h) { const a = h.char2('cody', W / 2, 640, 100, P(st.t, 1, { eyes: 'smug', mouth: 'smirk', aL: [120, -40], aR: [120, -40], hL: 'open', hR: 'open' })); const who = ['leo', 'grant', 'driver', 'lunch', 'coach', crowdSpec(120)]; const pts = []; who.forEach((wv, i) => { const x = 200 + i * 304, y = 1060; pts.push([x, y - 300]); h.char2(wv, x, y + 30, 70, P(st.t, 120 + i, { eyes: 'dots', mouth: 'smile', aL: [70 + Math.sin(st.t * 3 + i) * 25, 0], aR: [70 - Math.sin(st.t * 3 + i) * 25, 0] }), { iq: null }); }); strings(ctx, [a.hands.L, a.hands.R], pts, st.t, 1); },
    sfx: [[0.1, 'string_pluck', 0.5]] },
  // bus driver
  { at: 'You talk the bus driver into skipping', env: 'street', liveBg: true, cam: look(3.0, 1.4, 2.6, 13.5, 0, 9, 58), move: 'still',
    draw(ctx, st, h) { const x = lerp(-18, 26, clamp(st.t / (st.d * 0.5))); bus(h.S, x, 2.9, '12', '#f2bf45', 1); [-2.5, 2.5, 7.5].forEach((sx, i) => { const passed = x > sx + 2; for (let j = 0; j < 2; j++) h.char(crowdSpec(130 + i * 2 + j), sx + j * 0.6, 0.7, P(st.t, 130 + i, { eyes: passed ? 'wide' : 'open', mouth: passed ? 'o' : 'smile', aR: passed ? [160, 0] : [12, 8], hR: 'open', look: 0.4 })); }); },
    ui(ctx, st) { chip(ctx, W / 2, 180, 'SKIP × 3', { size: 60, a: pop(st.t, 0.4), bg: '#ffd23f' }); }, sfx: [[0, 'bus_pass', 0.8], [0.6, 'whoosh_big', 0.6]] },
  { at: 'You talk the bus driver into skipping', frac: 0.55, env: 'busInside', soft: 2, liveBg: true, cam: look(0, 1.2, 3.0, 2.9, 0, 3, 46), move: 'in',
    draw(ctx, st, h) { h.char('cody', -0.35, 3.0, P(st.t, 1, { eyes: 'open', brows: 'worried', mouth: 'talk', talking: 0.7, sweat: 1, arms: 'shrug', look: 0.6 })); h.char('driver', 0.5, 3.0, P(st.t, 7, { eyes: 'open', mouth: 'smile', look: -0.5, headY: Math.sin(st.t * 6) * 0.04 })); },
    ui(ctx, st) { chip(ctx, 1450, 220, 'GOING BACK', { size: 50, a: pop(st.t, 0.6), rot: 0.05 }); }, sfx: [[0.6, 'reverse_beep', 0.5, { dur: 'shot' }]] },
  { at: "It's amazing. For about three hours", bg(ctx, st) { bokeh(ctx, st.t, { top: '#f6cf98', bot: '#cf8f6a' }); }, move: 'in',
    draw(ctx, st) { const k = seg(st.t, 0.4, st.d * 0.9, 0, 3, ease.inC); const hr = 12 + Math.floor(k), mn = Math.floor((k % 1) * 60); I.digitalClock(ctx, W / 2, H / 2, 200, `${hr > 12 ? hr - 12 : hr}:${String(mn).padStart(2, '0')}`, { glow: 0.6, col: '#7bd88f' }); },
    ui(ctx, st) { chip(ctx, W / 2, 820, 'FOR ABOUT 3 HOURS', { size: 56, a: pop(st.t, 0.4) }); }, sfx: [[0.4, 'clock_fast', 0.6, { dur: 'shot' }]] },
  // the penguin joke
  { at: 'Then Leo tells you his best joke', env: 'schoolyard', cam: MS(0.2, 4.5, 0, { d: 3.8, fov: 46 }), move: 'in', music: 'none',
    draw(ctx, st, h) { h.char('cody', -0.35, 4.5, P(st.t, 1, { eyes: 'open', mouth: 'flat', look: 0.6 })); h.char('leo', 0.75, 4.5, P(st.t, 3, { eyes: 'happy', mouth: 'talk', talking: 1, arms: 'present', look: -0.6 }), { after: (c, a, R) => speech(c, a.head[0] - R * 0.3, a.head[1] - R * 2.3, '', { tx: a.head[0] + R * 0.2, ty: a.head[1] - R * 1.0, a: pop(st.t, 0.3), w: R * 2.8, h: R * 1.2, draw: (cc, bx, by, bw, bh) => { I.penguin(cc, bx + bw * 0.3, by + bh * 0.85, R * 0.55, st.t); I.vending(cc, bx + bw * 0.72, by + bh * 0.88, R * 0.5); } }) }); },
    sfx: [[0.3, 'pop', 0.4]] },
  { at: 'But you saw the punchline coming', env: 'schoolyard', soft: 3, cam: CU(-0.35, 4.5, 0, { d: 2.9, dx: 0.5 }), move: 'in',
    draw(ctx, st, h) { h.char('cody', -0.35, 4.5, P(st.t, 1, { eyes: 'open', brows: 'flat', mouth: 'flat' }), { after: (c, a, R) => thought(c, a.head[0] + R * 2.5, a.head[1] - R * 0.9, R * 2.9, R * 1.3, { tx: a.head[0] + R * 1.0, ty: a.head[1] - R * 0.5, a: pop(st.t, 0.2), draw: (cc) => { text(cc, 'PUNCHLINE', a.head[0] + R * 2.3, a.head[1] - R * 0.9, { size: R * 0.3, color: C.ink }); check(cc, a.head[0] + R * 3.45, a.head[1] - R * 0.9, R * 0.28, pop(st.t, 0.5)); } }) }); },
    ui(ctx, st) { chip(ctx, 420, 880, '3 SENTENCES AGO', { size: 44, a: pop(st.t, 0.8), rot: -0.04 }); }, sfx: [[0.5, 'ding_dull', 0.5]] },
  { at: "You don't laugh. He laughs alone", env: 'schoolyard', cam: MS(0.2, 4.5, 0, { d: 3.8, fov: 46 }), move: 'in',
    draw(ctx, st, h) { const stop = st.t > st.d * 0.72; h.char('cody', -0.35, 4.5, P(st.t, 1, { eyes: 'open', mouth: 'flat', look: 0.6 })); h.char('leo', 0.75, 4.5, P(st.t, 3, { eyes: stop ? 'open' : 'happy', mouth: stop ? 'flat' : 'laugh', laughing: stop ? 0 : 1, headRot: stop ? 0 : undefined, look: -0.6 })); },
    ui(ctx, st) { const a = st.t < st.d * 0.72 ? pop(st.t, 0.2) : 0; if (a > 0) chip(ctx, 1380, 250, 'HA HA HA!', { size: 52, a, rot: 0.06 }); }, sfx: [[0.2, 'laugh_solo', 0.6], ['d0.72', 'silence_hit', 0.4]] },
  { at: 'He looks down at the cookies in your hand', env: 'schoolyard', cam: MS(0.2, 4.5, 0, { d: 3.4, fov: 44 }), move: 'in',
    draw(ctx, st, h) { h.char('cody', -0.35, 4.5, P(st.t, 1, { eyes: 'open', mouth: 'flat', aR: [55, -40], hR: 'open', look: 0.6 }), { after: (c, a, R) => { for (let i = 0; i < 3; i++) I.cookie(c, a.hands.R[0] + (i - 1) * R * 0.2, a.hands.R[1] - R * 0.2 - i * R * 0.08, R * 0.32); } }); h.char('leo', 0.75, 4.5, P(st.t, 3, { eyes: 'open', brows: 'worried', mouth: 'flat', look: -0.6, lookY: 0.7 }), { after: (c, a, R) => marks(c, 'question', a.head[0] + R * 1.0, a.head[1] - R * 1.4, R * 0.7, st.t, pop(st.t, st.d * 0.5)) }); },
    sfx: [['d0.5', 'pop', 0.3]], music: 'lonely' },
  // group chat
  { at: 'That afternoon, you join the group chat', bg(ctx, st) { bokeh(ctx, st.t, { top: '#e6dcf7', bot: '#b9a1ec' }); }, move: 'in',
    draw(ctx, st) { chat(ctx, st, { joinedA: pop(st.t, 0.4), quiet: inn(st.t, st.d * 0.6, 0.4) }); }, sfx: [[0.4, 'notif', 0.5], ['d0.6', 'silence_hit', 0.4]] },
  { at: 'Someone starts typing: is Cody reading this', bg(ctx, st) { bokeh(ctx, st.t, { top: '#e6dcf7', bot: '#b9a1ec' }); }, move: 'in',
    draw(ctx, st) { const s2 = 'is Cody reading this?'; const n = Math.floor(clamp((st.t - 0.4) / (st.d * 0.7)) * s2.length); chat(ctx, st, { typing: 1, draft: s2.slice(0, n) }); }, sfx: [[0.4, 'type', 0.5, { dur: 'shot' }]] },
  { at: 'Then they delete it', bg(ctx, st) { bokeh(ctx, st.t, { top: '#e6dcf7', bot: '#b9a1ec' }); }, move: 'in',
    draw(ctx, st) { const s2 = 'is Cody reading this?'; const n = Math.floor((1 - clamp(st.t / (st.d * 0.8))) * s2.length); chat(ctx, st, { typing: n > 0 ? 1 : 0, draft: s2.slice(0, n) }); }, sfx: [[0, 'delete', 0.5, { dur: 'shot' }]] },
  // furnace + lunches
  { at: 'At three hundred, your brain burns through energy', bg(ctx, st) { voidBg(ctx, { col: '#3a1a1a', spot: 'rgba(255,140,60,0.3)' }); }, move: 'in',
    draw(ctx, st) { I.brainBurn(ctx, W / 2, H / 2 + 40, 360, st.t, {}); }, ui(ctx, st) { chip(ctx, W / 2, 140, 'FURNACE MODE', { size: 52, a: pop(st.t, 0.4), bg: '#ff8a3c' }); }, sfx: [[0, 'fire_whoosh', 0.8], [0.2, 'fire_loop', 0.5, { dur: 'shot' }]] },
  { at: 'You eat your lunch. Then a second lunch', env: 'cafeteria', envOpts: { noTables: true }, cam: look(2.5, 1.05, 2.9, 3.4, 0, 6, 48), move: 'in',
    draw(ctx, st, h) { const n = st.t > st.d * 0.3 ? 2 : 1; h.char('cody', 2.5, 3.25, P(st.t, 1, { sit: true, eyes: 'happy', mouth: 'chew', arms: 'eat' }), { y: 0.33 }); cafTable(h, 2.5, 2.6); for (let i = 0; i < n; i++) h.S.bill(2.2 + i * 0.6, 0.78, 2.4, (c, x, y, s) => I.tray(c, x, y - 0.02 * s, 0.2 * s, { items: i === n - 1 ? 2 : 0 })); },
    ui(ctx, st) { chip(ctx, 560, 230, 'LUNCH #1', { size: 48, a: pop(st.t, 0.2), rot: -0.05 }); chip(ctx, 1360, 230, 'LUNCH #2', { size: 48, a: pop(st.t, st.d * 0.3), rot: 0.05, bg: '#ffd23f' }); }, sfx: [[0.2, 'chomp', 0.5], [0.9, 'chomp', 0.5], ['d0.3', 'pop', 0.5]] },
  { at: 'You eat your lunch. Then a second lunch', frac: 0.6, bg(ctx, st) { bokeh(ctx, st.t, { top: '#f6e4c8', bot: '#c9a989' }); }, move: 'in',
    draw(ctx, st) { rr(ctx, W / 2 - 520, 620, 1040, 380, 20); fillStroke(ctx, '#c98b52', C.ink, 7); text(ctx, 'LOST & FOUND', W / 2, 700, { size: 64, color: '#ffffff', stroke: C.ink, sw: 10 }); const k = seg(st.t, 0.2, 1.0, 0, 1, ease.outBack); I.granola(ctx, W / 2, lerp(720, 430, k), 300, -0.08); },
    ui(ctx, st) { chip(ctx, 1450, 260, 'BEST BEFORE: 2009', { size: 46, a: pop(st.t, 1.1), bg: '#ffd23f', rot: 0.05 }); }, sfx: [[0.2, 'rummage', 0.6], [1.1, 'boing_small', 0.5]] },
  // Maya chess in four
  { at: 'At home, Maya runs up with the chess board', env: 'living', liveBg: false, cam: look(0.2, 1.0, 2.6, 4.6, 0, 6, 54), move: 'still',
    draw(ctx, st, h) { const x = lerp(-3.0, -0.2, clamp(st.t / (st.d * 0.85))); const done = st.t > st.d * 0.85; h.char('maya', x, 2.7, (done ? P(st.t, 5, { eyes: 'focus', brows: 'angry', mouth: 'grin' }) : run(st.t, 1, { eyes: 'focus', brows: 'angry', mouth: 'grin' })), { after: (c, a, R) => { c.save(); c.translate(a.head[0] + R * 0.7, a.head[1] + R * 1.9); c.rotate(-0.2); c.fillStyle = '#5b3a1e'; c.fillRect(-R * 0.6, -R * 0.6, R * 1.2, R * 1.2); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#7a4b2a' : '#f3e6cc'; c.fillRect(-R * 0.55 + i * R * 0.275, -R * 0.55 + j * R * 0.275, R * 0.275, R * 0.275); } c.restore(); } }); h.char('cody', 1.0, 2.9, P(st.t, 1, { eyes: 'open', mouth: 'flat', look: -0.6 })); },
    sfx: [[0, 'run_small', 0.5, { dur: 'shot' }]] },
  { at: 'You beat her in four moves', env: 'living', envOpts: { noTable: true }, cam: look(0.15, 0.8, 2.4, 3.4, 0, 8, 46), move: 'in',
    draw(ctx, st, h) { const done = st.t > st.d * 0.6; h.char('maya', 0.65, 2.75, P(st.t, 5, { sit: true, eyes: done ? 'wide' : 'focus', brows: done ? 'worried' : 'angry', mouth: done ? 'o' : 'flat', arms: done ? null : 'chin', look: -0.4 }), { y: 0.05 }); h.char('cody', -0.4, 2.75, P(st.t, 1, { sit: true, eyes: 'tired', mouth: 'flat', look: -0.9, lookY: -0.3, aR: [60, -30], hR: 'point' }), { y: 0.05 }); chessTable(h); },
    ui(ctx, st) { chip(ctx, 460, 230, 'MOVE ' + Math.min(4, 1 + Math.floor(st.t / (st.d * 0.15))), { size: 52, a: pop(st.t, 0.1) }); const a = pop(st.t, st.d * 0.6); if (a > 0) I.stamp(ctx, W / 2 + 300, 320, 100, 'CHECKMATE', a); }, sfx: [[0.1, 'chess_place', 0.6], ['d0.15', 'chess_place', 0.6], ['d0.3', 'chess_place', 0.6], ['d0.45', 'chess_place', 0.6], ['d0.6', 'stamp', 0.7]] },
  { at: 'Her chin starts wobbling', env: 'living', soft: 3, cam: CU(0.65, 2.75, 3, { ty: 0.75, d: 2.3 }), move: 'in',
    draw(ctx, st, h) { h.char('maya', 0.65, 2.75, P(st.t, 5, { sit: true, eyes: 'sad', brows: 'worried', mouth: 'wobble', tears: seg(st.t, 0.3, 1.2, 0, 0.6) }), { y: 0.05 }); }, sfx: [[0.2, 'wobble_sad', 0.6]] },
  { at: 'Her chin starts wobbling', frac: 0.38, env: 'living', soft: 3, cam: CU(0.4, 3.4, 0, { d: 2.7 }), move: 'in',
    draw(ctx, st, h) { h.char('mom', 0.4, 3.4, P(st.t, 4, { eyes: 'squint', brows: 'angry', mouth: 'flat', arms: 'hips', look: -0.3 }), { after: (c, a, R) => { const k = pop(st.t, 1.0); if (k > 0) { c.save(); c.globalAlpha = clamp(k); c.strokeStyle = '#ff4d6d'; c.lineWidth = 4; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(a.head[0] - R * 1.6, a.head[1] - R * 0.08); c.lineTo(a.head[0] + R * 1.6, a.head[1] - R * 0.08); c.stroke(); c.setLineDash([]); text(c, '0.00°', a.head[0] + R * 1.95, a.head[1] - R * 0.08, { size: R * 0.2, color: '#ff4d6d' }); c.restore(); } } }); },
    ui(ctx, st) { label(ctx, 'THE BANK LOOK', 'very precise', lab(st)); }, sfx: [[0.2, 'sting_small', 0.6], [1.0, 'blip', 0.4]] },
  // porch with Grandpa
  { at: 'That night, you find Grandpa on the porch', env: 'porch', cam: look(0.0, 1.4, 3.9, 6.0, 0, -4, 54), move: 'in', music: 'tender',
    draw(ctx, st, h) { const x = lerp(2.2, 0.55, clamp(st.t / (st.d * 0.9))); h.char('grandpa', -0.35, 3.85, P(st.t, 6, { sit: true, eyes: 'open', mouth: 'smile', lookY: -0.8 }), { y: 0.37 }); porchStep(h); h.char('cody', x, 4.6, st.t < st.d * 0.9 ? walk(st.t, -1, { eyes: 'open', mouth: 'flat' }) : P(st.t, 1, { eyes: 'open', mouth: 'flat', look: -0.5 }), { y: 0.6 }); },
    sfx: [[0, 'crickets', 0.5, { dur: 'shot' }], [0.2, 'footsteps_wood', 0.4]] },
  { at: 'You ask him if he ever wished', env: 'porch', cam: look(0.1, 1.05, 3.85, 3.4, 0, 2, 46), move: 'in',
    draw(ctx, st, h) { h.char('grandpa', -0.35, 3.85, P(st.t, 6, { sit: true, eyes: 'open', mouth: 'smile', look: 0.5 }), { y: 0.37 }); h.char('cody', 0.55, 3.85, P(st.t, 1, { sit: true, eyes: 'open', mouth: 'talk', talking: 0.6, look: -0.5 }), { y: 0.37 }); porchStep(h); },
    sfx: [[0, 'crickets', 0.4, { dur: 'shot' }]] },
  { at: 'He chuckles', env: 'porch', soft: 3, cam: CU(-0.35, 3.85, -4, { ty: 1.05, d: 3.0 }), move: 'in',
    draw(ctx, st, h) { h.char('grandpa', -0.35, 3.85, P(st.t, 6, { sit: true, eyes: 'happy', mouth: 'laugh', laughing: 0.6 }), { y: 0.37 }); porchStep(h); }, sfx: [[0.05, 'chuckle_old', 0.7]] },
  { at: 'When I was your age', bg(ctx, st) { bokeh(ctx, st.t, { top: '#e9d9c4', bot: '#c9a989' }); }, move: 'in',
    draw(ctx, st, h) { cloudFrame(ctx, 260, 120, 1400, 840, sepia((c) => { h.char2(YOUNGPA, 760, 1100, 170, P(st.t, 40, { eyes: 'smug', mouth: 'grin', aR: [150, -10], hR: 'open' }), { iq: null }); trophy(c, 760 + 250, 520, 120, 0.5); chip(c, 1200, 420, 'SMARTEST KID IN TOWN', { size: 44, a: pop(st.t, 0.5) }); chip(c, 1200, 560, 'SKIPPED 2 GRADES', { size: 44, a: pop(st.t, st.d * 0.6), bg: '#ffd23f' }); })); },
    ui(ctx, st) { chip(ctx, 1450, 950, 'GRANDPA, AGE 15', { size: 40, a: pop(st.t, 0.3) }); }, sfx: [[0, 'flashback', 0.6], [0.5, 'pop', 0.4], ['d0.6', 'pop', 0.4]] },
  { at: 'I won every contest in the state', bg(ctx, st) { bokeh(ctx, st.t, { top: '#e9d9c4', bot: '#c9a989' }); }, move: 'in',
    draw(ctx, st, h) { cloudFrame(ctx, 260, 120, 1400, 840, sepia((c) => { const n = Math.min(7, Math.floor(st.t / (st.d * 0.4) * 7)); for (let i = 0; i < n; i++) trophy(c, 480 + i * 160, 430, 70, 0.4); if (st.t > st.d * 0.45) I.blueprint(c, W / 2, 740, 900, 320, { k: seg(st.t, st.d * 0.45, st.d * 0.95, 0, 1, ease.lin), kind: 'bridge', t: st.t }); })); },
    sfx: [[0.1, 'ding', 0.3], [0.4, 'ding', 0.3], [0.7, 'ding', 0.3], [1.0, 'ding', 0.3], ['d0.45', 'scribble', 0.4]] },
  { at: "And you know what? I can't remember", bg(ctx, st) { bokeh(ctx, st.t, { top: '#e9d9c4', bot: '#c9a989' }); }, move: 'in',
    draw(ctx, st, h) { const fade = 1 - seg(st.t, st.d * 0.3, st.d * 0.95, 0, 1); cloudFrame(ctx, 260, 120, 1400, 840, sepia((c) => { c.globalAlpha = fade; for (let i = 0; i < 7; i++) trophy(c, 480 + i * 160, 430, 70, 0.4); I.blueprint(c, W / 2, 740, 900, 320, { k: 1, kind: 'bridge', t: st.t }); c.globalAlpha = 1; }), { a: 0.4 + 0.6 * fade }); },
    sfx: [[0.3, 'fade_out_whoosh', 0.5]] },
  { at: 'He looks up at the stars for a while', bg(ctx, st) { starSky(ctx, st); }, move: 'in',
    draw(ctx, st, h) { ctx.fillStyle = '#5a3d2a'; ctx.fillRect(0, 900, W, 200); ctx.fillStyle = '#6e4a30'; ctx.fillRect(0, 880, W, 30); for (const x of [120, 1800]) { ctx.fillStyle = '#e9e4f2'; ctx.fillRect(x - 30, 0, 60, 900); } h.char2('grandpa', 760, 1090, 140, P(st.t, 6, { sit: true, view: 'back' }), { iq: null }); h.char2('cody', 1170, 1090, 132, P(st.t, 1, { sit: true, view: 'back' })); },
    ui(ctx, st) { const k = seg(st.t, 0.5, 1.2, 0, 1); if (k > 0 && k < 1) { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); const x = lerp(400, 1000, k), y = lerp(120, 330, k); ctx.moveTo(x - 140, y - 50); ctx.lineTo(x, y); ctx.stroke(); ctx.restore(); } }, sfx: [[0, 'crickets', 0.4, { dur: 'shot' }], [0.5, 'shimmer', 0.4]] },
  { at: 'But the slow days', bg(ctx, st) { bokeh(ctx, st.t, { top: '#f6d0a8', bot: '#d79a7a', tint: '#ffe8c8' }); }, move: 'in',
    draw(ctx, st, h) { cloudFrame(ctx, 260, 120, 1400, 840, (c) => { c.fillStyle = '#f7c99a'; c.fillRect(0, 0, W, H); c.fillStyle = '#9a6a42'; c.fillRect(0, 760, W, 320); const lg = Math.floor(st.t * 1.4) % 2; h.char2(YOUNGPA, 800, 1020, 140, P(st.t, 40, { sit: true, eyes: 'happy', mouth: lg ? 'laugh' : 'talk', talking: 0.6, laughing: lg ? 1 : 0, look: 0.5 }), { iq: null }); h.char2(GRANDMA, 1120, 1020, 130, P(st.t, 41, { sit: true, eyes: 'happy', mouth: lg ? 'talk' : 'grin', look: -0.5 }), { iq: null }); marks(c, 'heart', 960, 360, 110, st.t, pop(st.t, st.d * 0.6)); }); },
    ui(ctx, st) { chip(ctx, 1450, 950, 'THE SLOW DAYS', { size: 40, a: pop(st.t, 0.3), bg: '#ffd23f' }); }, sfx: [[0, 'flashback_warm', 0.6], [1.0, 'laugh_pair', 0.3], ['d0.6', 'chime_warm', 0.5]] },
  { at: 'You nod. You understand every word', env: 'porch', soft: 3, cam: CU(0.55, 3.85, 4, { ty: 1.05, d: 3.0 }), move: 'in',
    draw(ctx, st, h) { h.char('cody', 0.55, 3.85, P(st.t, 1, { sit: true, eyes: 'open', mouth: 'flat', headY: Math.max(0, Math.sin(st.t * 5)) * 0.03 }), { y: 0.37 }); porchStep(h); }, sfx: [] },
  { at: 'But at three hundred, understanding something', env: 'porch', soft: 4, grade: { vignette: 1.7 }, cam: CU(0.55, 3.85, 4, { ty: 1.05, d: 3.0 }), move: 'in',
    draw(ctx, st, h) { h.char('cody', 0.55, 3.85, P(st.t, 1, { sit: true, eyes: 'dots', mouth: 'flat' }), { y: 0.37 }); porchStep(h); },
    ui(ctx, st) { scanHud(ctx, st, 560, 180, 800, 760, [['WORDS: UNDERSTOOD ✓', 1420, 360, 0.6], ['LISTENING: 0%', 1420, 470, 1.6]]); }, sfx: [[0.6, 'blip', 0.4], [1.6, 'blip_low', 0.5]] },
  // insomnia
  { at: 'That night, your brain won', iq: 300, bg(ctx, st, h) { bedTop(ctx, st, h, { eyes: 'wide', mouth: 'flat', iq: 300 }); }, move: 'in', music: 'eerie',
    sfx: [[0, 'night_ambience', 0.4, { dur: 'shot' }], [0.3, 'clock_tick', 0.4, { dur: 'shot' }]] },
  { at: 'That night, your brain won', frac: 0.2, bg(ctx, st) { I.ceilingTiles(ctx, st.t, Math.min(144, Math.floor(st.t * 70))); }, move: 'in', sfx: [[0, 'counter', 0.5, { dur: 'shot' }]] },
  { at: 'That night, your brain won', frac: 0.44, bg(ctx, st) { ctx.fillStyle = '#1f4f8a'; ctx.fillRect(0, 0, W, H); }, move: 'in',
    draw(ctx, st) { I.blueprint(ctx, W / 2, H / 2, 1500, 860, { k: seg(st.t, 0, st.d * 0.9, 0, 1, ease.lin), kind: 'toaster', t: st.t + 3 }); }, ui(ctx, st) { chip(ctx, 1600, 160, 'TOASTER v2', { size: 46, a: pop(st.t, 0.2), bg: '#ffd23f' }); }, sfx: [[0, 'scribble', 0.5, { dur: 'shot' }]] },
  { at: 'That night, your brain won', frac: 0.68, bg(ctx, st) { dots(ctx, { bg: '#1e1838', dot: 'rgba(160,140,230,0.18)' }); }, move: 'in',
    draw(ctx, st) { I.passwordField(ctx, W / 2, H / 2, 1000, seg(st.t, 0.2, st.d * 0.7, 0, 1, ease.lin), st.t); },
    ui(ctx, st) { chip(ctx, W / 2 + 380, 760, 'TWICE.', { size: 64, a: pop(st.t, st.d * 0.8), bg: '#ffd23f', rot: 0.06 }); }, sfx: [[0.2, 'type', 0.5, { dur: 'shot' }], ['d0.7', 'unlock', 0.6], ['d0.8', 'pop', 0.5]] },
  { at: "At six fifty-eight, you're still wide awake", bg(ctx, st, h) { bedTop(ctx, st, h, { eyes: 'wide', brows: 'worried', mouth: 'flat', iq: 300, night: false }); }, move: 'in',
    ui(ctx, st) { I.digitalClock(ctx, 300, 160, 80, '6:58', { glow: 0.6 }); }, sfx: [[0, 'clock_tick', 0.4, { dur: 'shot' }], [0.2, 'birds_morning', 0.3, { dur: 'shot' }]] },
  { at: "At six fifty-eight, you're still wide awake", frac: 0.45, bg(ctx, st) { bokeh(ctx, st.t, { top: '#5a4a8a', bot: '#2a2350', tint: '#ffd9a0' }); }, move: (st) => ({ z: lerp(1, 1.35, ease.io(st.p)), x: lerp(0, -260, ease.io(st.p)), y: lerp(0, 120, ease.io(st.p)), r: 0 }),
    draw(ctx, st) { bigDial(ctx, W / 2, H / 2 + 10, 300, { val: 300, stickerA: 1 }); }, ui(ctx, st) { I.digitalClock(ctx, 260, 140, 70, '6:58', { glow: 0.6 }); }, sfx: [[0.1, 'mystery', 0.5], [0.3, 'heartbeat', 0.4, { dur: 'shot' }]] },
];

function eqBoard(ctx, pw, ph) { const f = { size: ph * 0.12, color: 'rgba(255,255,255,0.88)', font: 'Patrick Hand', weight: '400', align: 'left' }; text(ctx, '∫ x² dx = x³/3 + C', pw * 0.08, ph * 0.28, f); text(ctx, 'e^(iπ) + 1 = 0', pw * 0.08, ph * 0.52, f); text(ctx, 'lim (1 + 1/n)^n = e', pw * 0.08, ph * 0.76, f); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(pw * 0.8, ph * 0.5, ph * 0.25, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(pw * 0.8, ph * 0.5); ctx.lineTo(pw * 0.8 + ph * 0.25, ph * 0.5); ctx.stroke(); text(ctx, 'r', pw * 0.83, ph * 0.44, { ...f, size: ph * 0.1 }); }

function porchStep(h) { h.S.q([0, 0.2, 3.5], () => { h.S.box(0, 0, 3.62, 2.4, 0.42, 0.3, '#8a5d38', { noq: true, top: '#b07a45' }); }); }
function starSky(ctx, st) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0f1440'); g.addColorStop(0.7, '#2d2f6e'); g.addColorStop(1, '#4a3f7a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); const r = rng(77); for (let k = 0; k < 260; k++) { const x = r() * W, y = r() * H * 0.8, s = r() * 2.6 + 0.5; ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(st.t * (0.5 + r()) + k)); ctx.fillStyle = '#fff'; circle(ctx, x, y, s); ctx.fill(); } ctx.globalAlpha = 1; ctx.fillStyle = '#2f4a3a'; ctx.beginPath(); ctx.moveTo(0, 860); for (let x = 0; x <= W; x += 60) ctx.lineTo(x, 820 + Math.sin(x * 0.01) * 30 + Math.sin(x * 0.037) * 14); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill(); }
