// Cold open (IQ 1,000) + Sunday-night setup and the cast.
import { CU, MS, FS, W, H, C, clamp, lerp, ease, rr, circle, text, rng, P, lab, aura, seg, CAM, look, label, chip, callout, speech, thought, bokeh, dots, burst, check, cross, arrow, sparkles, marks, win, pop, inn, io, fadeOut, pulse, badge, bigDial, alarmClock, sticker, sparkle, I, table, chair, couch, helicopter, crowdSpec, walk, drawChar, cloudFrame } from './common.js';

const sci = [['chem', -0.38], ['west', 0.2], ['oldlady', 0.78]];
export const nobelTable = (h, st, writing = 1) => {
  for (const [who, x] of sci) { chair(h.S, x, 2.38, '#c98b52', 1); h.char(who, x, 2.32, P(st.t, x * 9, { sit: true, eyes: 'wide', brows: 'raised', mouth: 'o', aL: [25, -80], aR: [28, -85 + Math.sin(st.t * 14 + x * 5) * 8 * writing], hL: 'hold', hR: 'point', look: -0.4 }), { y: 0.3, after: (c, a, R) => { I.medal(c, a.head[0] + R * 0.35, a.head[1] + R * 2.0, R * 0.28); } }); }
  table(h.S, 0.2, 1.6, 1.7, 1.0, 0.76, '#c98b52');
  h.S.bill(0.2, 0.76, 1.45, (c, x, y, s) => { for (const [, xx] of sci) { const p = h.proj(xx, 0.77, 1.75); I.notepad(c, p[0], p[1] - 0.05 * s, 0.22 * s, 0.4 + 0.6 * ((st.t * 0.4 + xx) % 1), -0.1); } });
};

const TITLE_IQ = [50, 100, 150, 300, 1000];
export const A = [
  // ---------------- SPOKEN TITLE ----------------
  { id: 'title', at: 'What if you could choose your IQ', iq: null, music: 'curious', move: 'in',
    bg(ctx, st) { burst(ctx, st.t, { a: '#9466f5', b: '#7446e2', n: 20, cx: 560, cy: 700, spin: 0.05 }); aura(ctx, 560, 640, 520, '255,236,255', 0.45); },
    draw(ctx, st, h) {
      const t = st.t, turned = t > 1.0;
      const k = Math.min(TITLE_IQ.length - 1, Math.floor(Math.max(0, t - 0.6) / 0.42));
      h.char2('cody', 560, 1250, 175, P(t, 1, turned ? { eyes: 'open', brows: 'raised', mouth: t > 2.4 ? 'grin' : 'smile', look: 0.5, arms: 'present' } : { eyes: 'happy', mouth: 'grin', yaw: 0, arms: 'wave' }), { iq: TITLE_IQ[k], badge: { pop: Math.max(0, 1 - ((t - 0.6) % 0.42) * 5) * (t > 0.6 ? 1 : 0) } });
      for (let i = 0; i < 5; i++) { const a = pop(t, 0.7 + i * 0.25); if (a <= 0) continue; const ang = 2.05 + i * 0.52 + Math.sin(t * 0.8 + i) * 0.04, r = 440; chip(ctx, 540 + Math.cos(ang) * r, 610 + Math.sin(ang) * r * 0.72, String(TITLE_IQ[i]), { size: 44, a: a * 0.95, bg: ['#7bd88f', '#ffffff', '#ffd23f', '#ff9f43', '#ff6b8a'][i], rot: Math.sin(ang) * 0.15 }); }
    },
    ui(ctx, st) {
      const t = st.t, word = (s, x, y, t0, o) => { const a = clamp((t - t0) / 0.28); if (a <= 0) return; const sc = ease.outBack(a); ctx.save(); ctx.globalAlpha = clamp(a * 1.6); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(sc, sc); text(ctx, s, 0, 0, { size: o.size, color: o.color || '#ffffff', stroke: C.ink, sw: o.size * 0.16 }); ctx.restore(); };
      word('WHAT IF', 1330, 250, 0.45, { size: 78 });
      word('YOU COULD CHOOSE', 1330, 380, 0.85, { size: 92 });
      word('YOUR IQ', 1330, 540, 1.45, { size: 168, color: '#ffd23f', rot: -0.03 });
      word('EVERY DAY?', 1330, 720, 2.2, { size: 120, color: '#7bf0c0', rot: 0.03 });
      if (t > 2.4) sparkles(ctx, 1330, 700, 330, t, 7);
    },
    sfx: [[0.05, 'whoosh_big', 0.6], [0.45, 'pop', 0.6], [0.85, 'pop', 0.6], [1.45, 'pop_big', 0.7], [2.2, 'tada_small', 0.6], [2.3, 'shimmer', 0.5], [0.6, 'tick', 0.5], [1.02, 'tick', 0.5], [1.44, 'tick', 0.5], [1.86, 'tick', 0.5], [-0.5, 'whoosh_out', 0.5]] },
  // ---------------- COLD OPEN ----------------
  { id: 'open', at: 'Your IQ is one thousand', iq: 1000, music: 'eerie', env: 'kitchen', envOpts: { heli: true, t: 0 }, soft: 3, fadeIn: 0.8,
    cam: CU(0.2, 2.2), move: 'in',
    draw(ctx, st, h) { h.char('cody', 0.2, 2.2, P(st.t, 1, { eyes: 'open', brows: 'flat', mouth: 'flat', blink: false }), { badge: { pop: Math.max(0, 1 - st.t * 2) }, after: (c, a, R) => aura(c, a.head[0], a.head[1] - R, R * 4, '255,230,160', 0.45 + 0.1 * Math.sin(st.t * 3)) }); },
    sfx: [[0, 'riser', 0.8], [0.45, 'shimmer', 0.9], [0.5, 'boom', 0.7]] },
  { at: 'There are three Nobel', env: 'kitchen', envOpts: { noTable: true, heli: true, t: 2 }, cam: CAM.kitchenWide, move: 'in',
    draw(ctx, st, h) { nobelTable(h, st); h.char('cody', -1.35, 1.75, P(st.t, 2, { talking: 1, arms: 'present', eyes: 'open', brows: 'neutral', look: 0.5 })); },
    ui(ctx, st) { label(ctx, '3 NOBEL PRIZE WINNERS', null, lab(st, 0.6)); }, sfx: [[0.6, 'pop', 0.6]] },
  { at: 'There are three Nobel', frac: 0.62, bg(ctx, st) { bokeh(ctx, st.t, { top: '#f5d29c', bot: '#d39a6e' }); }, move: 'in',
    draw(ctx, st, h) { for (let k = 0; k < 3; k++) { const x = 480 + k * 480; h.char2(['chem', 'west', 'oldlady'][k], x - 10, 1250, 130, P(st.t, k, { eyes: 'wide', brows: 'raised', mouth: 'o', aR: [30, -95 + Math.sin(st.t * 16 + k) * 10], hR: 'point', aL: [20, -60], hL: 'hold', look: 0 })); I.notepad(ctx, x + 30, 1010, 200, clamp(st.t * 0.5 + k * 0.2), -0.05 + k * 0.04); } },
    sfx: [[0.1, 'scribble', 0.7]] },
  { at: "There's a news helicopter", env: 'porch', envOpts: { night: false }, cam: CAM.porchWide, move: 'up',
    draw(ctx, st, h) { const p = h.proj(1.8 + Math.sin(st.t * 0.6) * 0.4, 4.4, 12); helicopter(ctx, p[0], p[1], 110, st.t); ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#fff'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(p[0], p[1] + 260 + k * 30, 120 + k * 40, 14, 0, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); },
    sfx: [[0, 'heli', 0.8, { dur: 3.2 }]] },
  { at: "There's a news helicopter", frac: 0.55, bg(ctx, st) { bokeh(ctx, st.t, { top: '#c9b6f2', bot: '#8f74cf', tint: '#ffffff' }); }, move: 'in',
    draw(ctx, st, h) { I.callScreen(ctx, W / 2, H / 2 + 20, 860, { name: 'THE PRESIDENT', state: 'hold', t: st.t }); marks(ctx, 'notes', W / 2 + 260, 300, 160, st.t); },
    ui(ctx, st) { chip(ctx, W / 2 + 360, 760, 'AGAIN.', { size: 64, a: pop(st.t, st.d * 0.55), rot: -0.08, bg: '#ffd23f' }); }, sfx: [[0.05, 'phone_buzz', 0.6], [-0.9, 'pop', 0.7]] },
  { at: 'This morning, before breakfast', bg(ctx, st) { ctx.fillStyle = '#b97c47'; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 9; k++) { ctx.fillStyle = k % 2 ? 'rgba(90,50,25,0.18)' : 'rgba(255,255,255,0.05)'; ctx.fillRect(0, k * 130, W, 128); } }, move: 'in',
    draw(ctx, st) { I.mug(ctx, 1500, 560, 150, '#3aa39b', 1, st.t); I.napkin(ctx, W / 2 - 80, H / 2, 620, seg(st.t, 0.3, st.d * 0.8, 0, 1, ease.lin), { rot: -0.05 }); },
    ui(ctx, st) { I.stamp(ctx, W / 2 + 190, H / 2 + 230, 70, 'CURED', win(st.t, st.d * 0.78, 0.25)); }, sfx: [[0.3, 'scribble', 0.8], [-0.75, 'stamp', 0.9]] },
  // little sister hiding behind the couch
  { at: 'And right now, the only thing', env: 'kitchen', envOpts: { heli: true, t: 4 }, soft: 3, cam: CU(0.0, 1.6, 0, { dx: 0.35 }), move: 'in',
    draw(ctx, st, h) { h.char('cody', 0.0, 1.6, P(st.t, 3, { eyes: 'open', brows: 'worried', mouth: 'flat', arms: 'chin', look: 0.4 }), { after: (c, a, R) => thought(c, a.head[0] + R * 2.7, a.head[1] - R * 0.7, R * 2.2, R * 1.6, { tx: a.head[0] + R * 1.1, ty: a.head[1] - R * 0.3, a: pop(st.t, 0.8), draw: (cc) => text(cc, '?', a.head[0] + R * 2.7, a.head[1] - R * 0.7, { size: R * 1.2, color: C.ink }) }) }); },
    sfx: [[0.8, 'pop', 0.6]] },
  { at: 'And right now, the only thing', frac: 0.5, env: 'living', envOpts: { noCouch: true }, cam: CAM.livingWide, move: 'in',
    draw(ctx, st, h) { const peek = seg(st.t, 0.4, 1.2, 0, 1); h.char('maya', 0.9, 4.2, P(st.t, 5, { eyes: 'wide', brows: 'worried', mouth: 'tiny', look: -0.6 }), { y: -0.02 + peek * 0.24 }); couch(h.S, 0.15, 3.7, 2.4, '#3f62c9'); },
    ui(ctx, st) { const p = [1110, 420]; marks(ctx, 'excl', p[0] + 60, p[1] - 40, 90, st.t, pop(st.t, 1.2)); }, sfx: [[1.1, 'peek', 0.6]] },
  { at: "She's six. She's holding the dog", env: 'living', envOpts: { noCouch: true }, soft: 2, cam: look(0.85, 1.12, 4.1, 3.1, 0, 2, 38), move: 'in',
    draw(ctx, st, h) { h.char('maya', 0.85, 4.15, P(st.t, 5, { eyes: 'wide', brows: 'worried', mouth: 'wobble', aL: [30, -100], aR: [30, -100], hL: 'hold', hR: 'hold', look: -0.5 }), { y: 0.3, after: (c, a, R) => h.dog2(a.head[0] + R * 0.25, a.head[1] + R * 2.15, R * 1.0, { look: -1 }) }); couch(h.S, 0.15, 3.7, 2.4, '#3f62c9'); },
    sfx: [[0, 'whimper', 0.4]] },
  { at: "She's six. She's holding the dog", frac: 0.68, env: 'living', soft: 3, cam: CU(-0.5, 1.8), move: 'in',
    draw(ctx, st, h) { h.char('cody', -0.5, 1.8, P(st.t, 1, { eyes: 'sad', brows: 'sad', mouth: 'frown', look: 0.4 }), { after: (c, a, R) => aura(c, a.head[0], a.head[1] - R, R * 3.5, '255,230,160', 0.35) }); },
    sfx: [[0, 'sting_sad', 0.7]] },
  // ---------------- REWIND: Sunday night ----------------
  { at: "Let's back up to Sunday night", iq: null, music: 'curious', bg(ctx, st) { const c = ctx; c.fillStyle = '#2b2060'; c.fillRect(0, 0, W, H); const r = rng(2); c.globalAlpha = 0.5; for (let k = 0; k < 40; k++) { const y = (r() * H + st.t * 2600 * (0.5 + r())) % H; c.fillStyle = k % 3 ? '#b9a1ec' : '#ffffff'; c.fillRect(0, y, W, 3 + r() * 8); } c.globalAlpha = 1; },
    draw(ctx, st) { const k = st.t * 2.4; for (let i = 0; i < 3; i++) { const x = W / 2 + (i - 1) * 110; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x + 40, H / 2 - 60); ctx.lineTo(x - 40, H / 2); ctx.lineTo(x + 40, H / 2 + 60); ctx.closePath(); ctx.globalAlpha = 0.4 + 0.6 * ((i - k) % 3 + 3) % 3 / 3; ctx.fill(); } ctx.globalAlpha = 1; },
    ui(ctx, st) { chip(ctx, W / 2, H / 2 + 170, 'SUNDAY NIGHT', { size: 64, a: pop(st.t, 0.2) }); }, sfx: [[0, 'rewind', 1]] },
  { at: 'Out of nowhere, a new alarm clock', env: 'bedroom', envOpts: { night: true, noClock: true }, cam: look(-0.3, 0.75, 4.2, 1.4, -8, 12, 42), move: 'in',
    draw(ctx, st, h) { const a = pop(st.t, 0.9, 0.4); if (a > 0) h.S.bill(-0.3, 0.55, 4.15, (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(a, a); alarmClock(c, 0, 0, s, { val: 1, glow: 0.6 }); c.restore(); }); const p = h.proj(-0.3, 0.65, 4.15); sparkles(ctx, p[0], p[1] - 60, 160 * win(st.t, 0.85, 0.3), st.t, 8); if (st.t > 0.85 && st.t < 1.2) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,240,200,${0.8 * (1 - win(st.t, 0.85, 0.35))})`; ctx.beginPath(); ctx.arc(p[0], p[1] - 40, 220, 0, Math.PI * 2); ctx.fill(); ctx.restore(); } },
    sfx: [[0.85, 'poof', 0.9], [0.9, 'sparkle', 0.7]] },
  { at: 'No box. No receipt', env: 'bedroom', envOpts: { night: true, clockVal: 1, clockGlow: 0.4 }, cam: look(-1.0, 0.85, 3.55, 3.0, -30, 8, 48), move: 'in',
    draw(ctx, st, h) { h.char('cody', -1.25, 3.3, P(st.t, 1, { sit: true, eyes: 'squint', brows: 'skeptic', mouth: 'flat', arms: 'chin', look: 0.7 }), { y: 0.33 }); },
    ui(ctx, st) { chip(ctx, 1380, 330, 'NO BOX', { size: 54, a: pop(st.t, 0.1) }); cross(ctx, 1560, 330, 60, pop(st.t, 0.3)); chip(ctx, 1380, 470, 'NO RECEIPT', { size: 54, a: pop(st.t, 0.7) }); cross(ctx, 1600, 470, 60, pop(st.t, 0.9)); }, sfx: [[0.1, 'pop', 0.6], [0.3, 'buzz_no', 0.5], [0.7, 'pop', 0.6], [0.9, 'buzz_no', 0.5]] },
  { at: 'No box. No receipt', frac: 0.38, bg(ctx, st) { bokeh(ctx, st.t, { top: '#2f2a6a', bot: '#4a3f8a', tint: '#ffd9a0', n: 20 }); }, move: 'in',
    draw(ctx, st) { const v = seg(st.t, 0.6, st.d - 0.5, 1, 1000, ease.ioC); bigDial(ctx, W / 2, H / 2 + 10, 300, { val: v, stickerA: 0 }); },
    sfx: [[0.6, 'ratchet', 0.9, { dur: 2.6 }], [-0.5, 'ding', 0.6]] },
  { at: 'Engraved on the back', bg(ctx, st) { bokeh(ctx, st.t, { top: '#2f2a6a', bot: '#4a3f8a', tint: '#ffd9a0', n: 20 }); }, move: 'in',
    draw(ctx, st) { const cx = W / 2, cy = H / 2; ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 50; rr(ctx, cx - 560, cy - 330, 1120, 660, 90); ctx.fillStyle = '#c9b6f2'; ctx.fill(); ctx.restore(); rr(ctx, cx - 560, cy - 330, 1120, 660, 90); ctx.strokeStyle = C.ink; ctx.lineWidth = 10; ctx.stroke(); rr(ctx, cx - 500, cy - 270, 1000, 540, 60); ctx.strokeStyle = 'rgba(42,27,99,0.25)'; ctx.lineWidth = 4; ctx.stroke(); for (const [sx, sy] of [[-460, -230], [460, -230], [-460, 230], [460, 230]]) { circle(ctx, cx + sx, cy + sy, 16); ctx.fillStyle = '#9a80d8'; ctx.fill(); }
      const L = [['YOUR IQ.', 0.2], ['PICK A NUMBER BEFORE 7:00', 0.42], ['IT LASTS UNTIL MIDNIGHT', 0.72]]; L.forEach(([s, f], i) => { const a = win(st.t, st.d * f - 0.3, 0.4); ctx.save(); ctx.globalAlpha = a; text(ctx, s, cx + 2, cy - 127 + i * 130, { size: i ? 64 : 92, color: 'rgba(255,255,255,0.6)', font: 'Fredoka' }); text(ctx, s, cx, cy - 130 + i * 130, { size: i ? 64 : 92, color: '#3d2585', font: 'Fredoka' }); ctx.restore(); }); },
    sfx: [[0.05, 'whoosh', 0.6], [0.2, 'engrave', 0.6]] },
  { at: 'You search everywhere', bg(ctx, st) { dots(ctx, { bg: '#f1e9fb' }); }, move: 'in',
    draw(ctx, st) { const cx = W / 2, cy = H / 2 - 40; ctx.save(); ctx.shadowColor = 'rgba(30,10,60,0.25)'; ctx.shadowBlur = 40; rr(ctx, cx - 640, cy - 200, 1280, 520, 30); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); rr(ctx, cx - 640, cy - 200, 1280, 520, 30); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.stroke(); rr(ctx, cx - 560, cy - 130, 1120, 110, 55); ctx.fillStyle = '#f3effc'; ctx.fill(); ctx.stroke();
      const q = 'iq alarm clock dial 1 to 1000'; const n = Math.floor(q.length * win(st.t, 0.1, 1.2)); text(ctx, q.slice(0, n) + (Math.floor(st.t * 3) % 2 ? '|' : ''), cx - 500, cy - 74, { size: 48, color: C.ink, align: 'left', font: 'Nunito', weight: '800' });
      if (st.t > 1.5) { const a = pop(st.t, 1.5); ctx.save(); ctx.globalAlpha = clamp(a); text(ctx, 'No results found.', cx, cy + 90, { size: 62, color: '#ff4d6d' }); text(ctx, 'Did you mean: "alarm clock"?', cx, cy + 190, { size: 38, color: '#9a93b5', font: 'Nunito', weight: '700' }); ctx.restore(); } },
    sfx: [[0.1, 'type', 0.7, { dur: 1.1 }], [1.5, 'buzz_no', 0.6]] },
  { at: "As far as you can tell, you're the ONLY", bg(ctx, st) { dots(ctx, { bg: '#e8def8' }); }, move: (st) => ({ z: lerp(1.9, 1.0, ease.ioC(clamp(st.t / (st.d * 0.8)))), x: 0, y: lerp(-170, 0, ease.ioC(clamp(st.t / (st.d * 0.8)))) }),
    draw(ctx, st, h) { const cols = 15, rows = 5; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = 120 + c * 120, y = 330 + r * 175; const me = r === 2 && c === 7; if (me) continue; ctx.save(); ctx.globalAlpha = 0.55; drawChar(ctx, crowdSpec(r * cols + c), x, y, 34, { eyes: 'open', mouth: 'smile', blink: false }); ctx.restore(); }
      const x = 120 + 7 * 120, y = 330 + 2 * 175; aura(ctx, x, y - 80, 230, '255,226,150', 0.8); const a = h.char2('cody', x, y, 34, P(st.t, 1, { eyes: 'smug', mouth: 'smirk', arms: 'holdOne' })); alarmClock(ctx, a.hands.R[0], a.hands.R[1] + 8, 180, { val: 1 }); },
    ui(ctx, st) { chip(ctx, W / 2, 120, 'ONLY ONE IN THE WORLD', { size: 56, a: pop(st.t, st.d * 0.55), bg: '#ffd23f' }); }, sfx: [[0, 'whoosh_out', 0.7], [-1.3, 'ding', 0.7]] },
  // the floating number
  { at: 'Whatever you pick, a little number', env: 'bedroom', envOpts: { night: true, clockVal: 1 }, cam: MS(0.4, 2.2, -4), move: 'in',
    draw(ctx, st, h) { const k = st.t; const cover = seg(k, st.d * 0.62, st.d * 0.72, 0, 1); const val = k < st.d * 0.3 ? '?' : String([50, 100, 150, 300, 1000][Math.floor(k * 3) % 5]);
      h.char('cody', 0.4, 2.2, P(k, 1, { eyes: cover > 0.5 ? 'closed' : 'open', brows: cover > 0.5 ? 'worried' : 'raised', mouth: cover > 0.5 ? 'wobble' : 'o', look: 0, lookY: -0.6, aL: [lerp(12, 150, cover), lerp(8, 60, cover)], aR: [lerp(12, 150, cover), lerp(8, 60, cover)], hL: 'open', hR: 'open' }), { iq: val, badge: { pop: Math.max(0, 1 - (k * 3 % 1) * 3) * 0.6, glow: 0.6 } }); },
    sfx: [[0.3, 'pop', 0.7], [1.1, 'tick', 0.4], [1.4, 'tick', 0.4], [1.75, 'tick', 0.4], [2.05, 'tick', 0.4]] },
  { at: 'Everyone can see it', env: 'street', cam: look(2.2, 1.2, 0.9, 6.2, 0, 3, 50), move: 'in',
    draw(ctx, st, h) { h.char('cody', 2.0, 0.6, P(st.t, 1, { eyes: 'open', brows: 'worried', mouth: 'flat', arms: 'shrug' }), { iq: '?', badge: { glow: 0.5 } }); [[0.6, 0.2, 3], [3.4, 0.0, 7], [4.4, 1.0, 11], [1.0, 1.1, 13]].forEach(([x, z, i], k) => h.char(crowdSpec(i), x, z, P(st.t, k + 2, { eyes: 'wide', brows: 'raised', mouth: 'o', lookY: -0.7, look: x < 2 ? 0.6 : -0.6, arms: k % 2 ? 'pointUp' : 'down' }), { after: (c, a, R) => marks(c, 'question', a.head[0] + R * 0.9, a.head[1] - R * 1.3, R, st.t + k, pop(st.t, 0.4 + k * 0.25)) })); },
    sfx: [[0.4, 'pop', 0.4], [0.65, 'pop', 0.4], [0.9, 'pop', 0.4], [1.15, 'pop', 0.4]] },
  // red zone + sticker
  { at: 'Past three hundred, the numbers', bg(ctx, st) { bokeh(ctx, st.t, { top: '#2f2a6a', bot: '#4a3f8a', tint: '#ffd9a0', n: 20 }); }, move: (st) => { const k = ease.ioC(win(st.t, st.d * 0.5, 0.9)); return { z: lerp(1, 2.3, k), x: lerp(0, -560, k), y: lerp(0, 330, k) }; },
    draw(ctx, st) { const v = seg(st.t, 0.2, st.d * 0.35, 150, 300); bigDial(ctx, W / 2, H / 2 + 10, 300, { val: v, stickerA: pop(st.t, st.d * 0.55), flash: v >= 299 ? 0.3 * pulse(st.t, 2) : 0 }); if (v >= 299) { ctx.save(); ctx.globalAlpha = 0.25 + 0.2 * pulse(st.t, 2); ctx.strokeStyle = '#ff3e6c'; ctx.lineWidth = 40; ctx.beginPath(); ctx.arc(W / 2, H / 2 + 10, 330, dialAngle300(), -Math.PI * 1.25 + Math.PI * 1.5); ctx.stroke(); ctx.restore(); } },
    sfx: [[0.2, 'ratchet', 0.7, { dur: 1.2 }], [1.5, 'alarm_soft', 0.5], [-3.0, 'sticker', 0.8]] },
  { at: 'Who put it there', env: 'bedroom', envOpts: { night: true, clockVal: 1 }, soft: 2, cam: CU(0.4, 2.2, -4), move: 'in',
    draw(ctx, st, h) { h.char('cody', 0.4, 2.2, P(st.t, 1, { eyes: 'open', brows: 'skeptic', mouth: 'flat', arms: 'shrug', look: 0.2 }), { after: (c, a, R) => marks(c, 'question', a.head[0] + R * 1.2, a.head[1] - R * 1.1, R, st.t, pop(st.t, 0.2)) }); }, sfx: [[0.2, 'boing_small', 0.5]] },
  // average vs genius scale
  { at: 'The average person is about one hundred', bg(ctx, st) { dots(ctx, { bg: '#f1e9fb' }); }, move: 'in',
    draw(ctx, st, h) { scale(ctx, st, 0); }, sfx: [[0.3, 'whoosh', 0.5], [0.9, 'pop', 0.6], [-2.4, 'pop', 0.6]] },
  { at: 'Nobody has ever come close to one thousand', bg(ctx, st) { dots(ctx, { bg: '#f1e9fb', ox: -seg(st.t, 0, st.d * 0.6, 0, 2200) }); }, move: 'still',
    draw(ctx, st, h) { ctx.save(); ctx.translate(-seg(st.t, 0, st.d * 0.6, 0, 1500, ease.ioC), 0); scale(ctx, { t: 9, d: 99 }, 1); ctx.restore(); },
    ui(ctx, st) { const a = pop(st.t, st.d * 0.6); text(ctx, '1000', W / 2 + 260, 360, { size: 120, color: '#ff4d6d', alpha: clamp(a) }); text(ctx, '?', W / 2 + 260, 640, { size: 300 * (0.6 + 0.4 * clamp(a)), color: 'rgba(42,27,99,0.5)', alpha: clamp(a) }); }, sfx: [[0, 'whoosh_long', 0.7], [-2.0, 'mystery', 0.6]] },
  // ---------------- THE CAST ----------------
  { at: 'Your mom works at a bank', bg(ctx, st) { bokeh(ctx, st.t, { top: '#bfe0d8', bot: '#7fb2a6', tint: '#ffffff' }); }, move: 'in',
    draw(ctx, st, h) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 30; rr(ctx, 560, 160, 800, 120, 24); ctx.fillStyle = '#2c8580'; ctx.fill(); ctx.restore(); text(ctx, 'MAPLE BANK', 960, 222, { size: 70, color: '#fff' }); h.char2('mom', 960, 1120, 150, P(st.t, 4, { eyes: 'open', mouth: 'smile', arms: 'hold', brows: 'neutral' })); rr(ctx, 360, 860, 1200, 260, 20); ctx.fillStyle = '#d9cdbb'; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.stroke(); },
    ui(ctx, st) { label(ctx, 'MOM', 'works at a bank', lab(st)); } },
  { at: 'Your mom works at a bank', frac: 0.48, env: 'kitchen', cam: look(0.2, 1.0, 1.8, 4.6, 0, 6, 52), move: 'in',
    draw(ctx, st, h) { const sq = seg(st.t, 0.3, 0.8, 0, 1); h.char('mom', -1.6, 2.6, P(st.t, 4, { eyes: sq > 0.5 ? 'squint' : 'open', brows: 'focus', mouth: 'flat', arms: 'hips', look: 0.8 })); const p = h.proj(2.0, 0.01, 0.6); ctx.save(); circle(ctx, p[0], p[1], 14); ctx.fillStyle = '#d98a45'; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); const e = h.proj(-1.6, 1.33, 2.6); ctx.save(); ctx.setLineDash([16, 14]); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(e[0] + 30, e[1]); ctx.lineTo(lerp(e[0] + 30, p[0], sq), lerp(e[1], p[1], sq)); ctx.stroke(); ctx.restore(); if (sq >= 1) sparkles(ctx, p[0], p[1], 50, st.t, 5); },
    ui(ctx, st, h) { chip(ctx, 1500, 860, '1¢ MISSING', { size: 44, a: pop(st.t, 0.9), bg: '#ffd23f' }); }, sfx: [[0.3, 'zoom_zip', 0.7], [0.85, 'ding', 0.6]] },
  { at: 'But on Sundays, she lets you eat cake', env: 'kitchen', envOpts: { noTable: true }, cam: look(0.2, 1.0, 1.9, 4.2, 0, 6, 50), move: 'in',
    draw(ctx, st, h) { chair(h.S, 0.8, 2.38); h.char('cody', 0.8, 2.32, P(st.t, 1, { sit: true, eyes: 'happy', mouth: 'grin', arms: 'eat' }), { y: 0.3 }); h.char('mom', -0.5, 2.1, P(st.t, 4, { eyes: 'happy', mouth: 'smile', arms: 'present' })); table(h.S, 0.2, 1.6, 1.7, 1.0, 0.76); h.S.bill(0.75, 0.77, 1.75, (c, x, y, s) => { c.save(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y, 0.18 * s, 0.05 * s, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = C.ink; c.lineWidth = 3; c.stroke(); c.beginPath(); c.moveTo(x - 0.12 * s, y - 0.01 * s); c.lineTo(x + 0.1 * s, y - 0.04 * s); c.lineTo(x + 0.1 * s, y - 0.14 * s); c.lineTo(x - 0.12 * s, y - 0.11 * s); c.closePath(); c.fillStyle = '#ff9ec4'; c.fill(); c.stroke(); c.fillStyle = '#7a3f26'; c.fillRect(x - 0.12 * s, y - 0.075 * s, 0.22 * s, 0.025 * s); c.restore(); }); },
    ui(ctx, st) { label(ctx, 'SUNDAY', 'cake for breakfast', lab(st)); }, sfx: [[0.2, 'pop', 0.5]] },
  { at: 'Grandpa Walt lives with you', env: 'kitchen', cam: MS(1.1, 2.7, 8), move: 'in',
    draw(ctx, st, h) { h.char('grandpa', 1.1, 2.7, P(st.t, 6, { eyes: 'happy', mouth: 'grin', talking: st.t > st.d * 0.4 ? 0.8 : 0, arms: 'holdOne' }), { after: (c, a, R) => { const [x, y] = a.hands.R; c.save(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y - R * 0.1, R * 0.55, R * 0.2, 0, 0, Math.PI); c.fill(); c.strokeStyle = C.ink; c.lineWidth = R * 0.06; c.stroke(); c.fillStyle = '#ffb347'; c.beginPath(); c.ellipse(x, y - R * 0.1, R * 0.5, R * 0.12, 0, 0, Math.PI * 2); c.fill(); c.stroke(); c.restore(); marks(c, 'notes', x - R * 0.1, y - R * 0.4, R * 0.9, st.t, 0); for (let k = 0; k < 3; k++) { c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = R * 0.07; c.beginPath(); c.moveTo(x + (k - 1) * R * 0.2, y - R * 0.3); c.quadraticCurveTo(x + (k - 1) * R * 0.2 + Math.sin(st.t * 3 + k) * R * 0.15, y - R * 0.6, x + (k - 1) * R * 0.2, y - R * 0.9); c.stroke(); } } }); },
    ui(ctx, st) { label(ctx, 'GRANDPA WALT', null, lab(st)); chip(ctx, 560, 820, 'BAD JOKES', { size: 50, a: pop(st.t, st.d * 0.55), rot: -0.06 }); chip(ctx, 1360, 820, 'GOOD SOUP', { size: 50, a: pop(st.t, st.d * 0.75), rot: 0.06, bg: '#ffd23f' }); }, sfx: [[-2.6, 'pop', 0.6], [-1.4, 'pop', 0.6]] },
  { at: 'Your little sister Maya is six', env: 'living', envOpts: { noTable: true }, cam: look(0.15, 0.75, 2.4, 2.8, 0, 8, 44), move: 'in',
    draw(ctx, st, h) { h.char('maya', 0.15, 2.75, P(st.t, 5, { sit: true, eyes: 'focus', brows: 'angry', mouth: 'flat', arms: 'chin' }), { y: 0.05 }); chessTable(h); },
    ui(ctx, st) { label(ctx, 'MAYA, 6', 'one goal: beat you at chess', lab(st)); marks(ctx, 'anger', 1140, 330, 110, st.t, pop(st.t, 1.2)); }, sfx: [[1.2, 'pop', 0.4]] },
  { at: 'She never does. She gets bored', bg(ctx, st) { ctx.fillStyle = '#a8703f'; ctx.fillRect(0, 0, W, H); }, move: 'in',
    draw(ctx, st) { const tw = seg(st.t, st.d * 0.35, st.d * 0.95, 0, 1, ease.lin); const P0 = I.defaultPieces(); const n = Math.floor(tw * 7); for (let k = 0; k < n; k++) P0[k * 4 + 2].gone = true; I.chessTop(ctx, W / 2, H / 2, 860, { tower: tw, pieces: P0 }); },
    sfx: [[0.2, 'chess_place', 0.5], [1.6, 'stack', 0.5], [2.2, 'stack', 0.5], [2.8, 'stack', 0.5], [3.4, 'stack', 0.5]] },
  { at: 'Your best friend Leo', env: 'schoolyard', cam: MS(0.2, 4.5), move: 'in',
    draw(ctx, st, h) { h.char('leo', 0.2, 4.5, P(st.t, 7, { eyes: 'happy', mouth: 'grin', arms: 'thumb' })); },
    ui(ctx, st) { label(ctx, 'LEO', 'best friend · proudly average', lab(st)); } },
  { at: 'Nobody asks an average guy', env: 'schoolyard', soft: 2, cam: CU(0.2, 4.5, 0, { dx: 0.4 }), move: 'in',
    draw(ctx, st, h) { h.char('leo', 0.2, 4.5, P(st.t, 7, { eyes: 'smug', mouth: 'smirk', talking: 0.9, arms: 'present', look: 0.3 }), { after: (c, a, R) => speech(c, a.head[0] + R * 3.4, a.head[1] - R * 0.9, '', { tx: a.head[0] + R * 1.1, ty: a.head[1] - R * 0.2, a: pop(st.t, 0.2), w: 330, h: 190, draw: (cc, bx, by, bw, bh) => { printer(cc, bx + bw / 2, by + bh / 2 + 20, 90); cross(cc, bx + bw / 2 + 110, by + bh / 2 - 30, 70, pop(st.t, 0.8)); } }) }); }, sfx: [[0.2, 'pop', 0.5], [0.8, 'buzz_no', 0.4]] },
  { at: 'And your dog, Pickles', env: 'living', cam: look(1.2, 0.5, 1.6, 2.0, 6, 9, 42), move: 'in',
    draw(ctx, st, h) { h.dog(1.2, 1.6, { t: st.t, wag: 6 }, { R: 0.24 }); h.S.bill(1.2, 0.36, 1.3, (c, x, y, s) => { c.save(); c.translate(x + 0.02 * s, y - 0.02 * s); c.rotate(0.3 + Math.sin(st.t * 5) * 0.15); rr(c, -0.04 * s, 0, 0.08 * s, 0.3 * s, 0.035 * s); c.fillStyle = '#ffffff'; c.fill(); c.strokeStyle = C.ink; c.lineWidth = 5; c.stroke(); c.fillStyle = '#ff6f9d'; c.fillRect(-0.04 * s, 0.08 * s, 0.08 * s, 0.035 * s); c.fillRect(-0.04 * s, 0.17 * s, 0.08 * s, 0.035 * s); c.restore(); }); },
    ui(ctx, st) { label(ctx, 'PICKLES', 'eats socks', lab(st)); }, sfx: [[0.3, 'chomp', 0.6], [1.2, 'chomp', 0.5]] },
  // ---------------- THE PLAN ----------------
  { at: 'So, lying in bed, staring at the dial', env: 'bedroom', envOpts: { night: true, clockVal: 1, clockGlow: 0.6 }, cam: look(-1.0, 0.85, 3.55, 3.0, -30, 8, 48), move: 'in',
    draw(ctx, st, h) { h.char('cody', -1.25, 3.3, P(st.t, 1, { sit: true, eyes: 'smug', brows: 'neutral', mouth: 'smirk', arms: 'think', look: 0.7 }), { y: 0.34 });  },
    sfx: [[0.3, 'clock_tick', 0.4, { dur: 2.5 }]] },
  { at: 'Start at the bottom. Go higher', bg(ctx, st) { dots(ctx, { bg: '#f3ecdf', dot: 'rgba(160,120,80,0.18)' }); }, move: 'in',
    draw(ctx, st) { const days = [['MON', 50], ['TUE', 100], ['WED', 150], ['THU', 300], ['FRI', 1000]]; const bx = 380, by = 900; ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.2)'; ctx.shadowBlur = 30; rr(ctx, 260, 140, 1400, 860, 26); ctx.fillStyle = '#fffdf6'; ctx.fill(); ctx.restore(); rr(ctx, 260, 140, 1400, 860, 26); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.stroke(); text(ctx, 'THE PLAN', 960, 220, { size: 64, color: C.ink, font: 'Patrick Hand', weight: '400' });
      days.forEach(([d, v], i) => { const a = win(st.t, 0.3 + i * 0.35, 0.4); const hh = [70, 140, 210, 330, 560][i] * ease.outBack(a); const x = bx + i * 250; ctx.save(); ctx.globalAlpha = clamp(a * 3); rr(ctx, x, by - hh, 170, hh, 14); ctx.fillStyle = ['#7bd88f', '#a6dd6a', '#ffd23f', '#ff9a3c', '#ff4d6d'][i]; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.stroke(); text(ctx, String(v), x + 85, by - hh - 40, { size: 46, color: C.ink }); text(ctx, d, x + 85, by + 46, { size: 40, color: '#7a64c8' }); ctx.restore(); });
      arrow(ctx, 430, 820, 1500, 270, { a: win(st.t, 2.2, 0.7), col: '#ffd23f', w: 14 }); },
    sfx: [[0.3, 'pop_up', 0.5], [0.65, 'pop_up', 0.5], [1.0, 'pop_up', 0.5], [1.35, 'pop_up', 0.55], [1.7, 'pop_up', 0.6], [2.2, 'zip', 0.6]] },
  { at: 'And by Friday', bg(ctx, st) { burst(ctx, st.t, { a: '#c9b6f2', b: '#b39be9' }); }, move: 'in',
    draw(ctx, st, h) { aura(ctx, W / 2, 470, 520, '255,240,190', 0.6); h.char2('cody', W / 2, 1300, 210, P(st.t, 1, { eyes: 'smug', brows: 'raised', mouth: 'grin', arms: 'hips' })); sparkles(ctx, W / 2, 420, 380, st.t, 10); },
    ui(ctx, st) { chip(ctx, W / 2, 130, 'SMARTEST PERSON EVER', { size: 60, a: pop(st.t, st.d * 0.55), bg: '#ffd23f' }); }, sfx: [[0, 'whoosh', 0.6], [-1.6, 'tada', 0.8]] },
];

function dialAngle300() { return -Math.PI * 1.25 + 0.62 * Math.PI * 1.5; }
function printer(ctx, x, y, s) { rr(ctx, x - s, y - s * 0.45, s * 2, s * 0.8, s * 0.15); ctx.fillStyle = '#e9e5f5'; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.stroke(); rr(ctx, x - s * 0.6, y - s * 0.9, s * 1.2, s * 0.5, 6); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); rr(ctx, x - s * 0.7, y + s * 0.15, s * 1.4, s * 0.12, 4); ctx.fillStyle = '#3a3f5c'; ctx.fill(); circle(ctx, x + s * 0.7, y - s * 0.2, s * 0.08); ctx.fillStyle = '#ff4d6d'; ctx.fill(); }
// IQ bell-curve scale with average/genius markers (and 1000 far right)
function scale(ctx, st, far) {
  const x0 = 140, x1 = 1780, y = 760, px = v => x0 + (v - 40) / (180 - 40) * (x1 - x0);
  ctx.save(); ctx.beginPath(); for (let v = 40; v <= 180; v += 1) { const g = Math.exp(-Math.pow((v - 100) / 15, 2) / 2); const xx = px(v), yy = y - g * 420; v === 40 ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy); } ctx.lineTo(px(180), y); ctx.lineTo(px(40), y); ctx.closePath(); ctx.fillStyle = 'rgba(185,161,236,0.55)'; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1 + (far ? 2400 : 0), y); ctx.stroke();
  for (const v of [50, 100, 150]) { text(ctx, String(v), px(v), y + 50, { size: 44, color: C.ink }); }
  const a1 = pop(st.t, 0.9), a2 = pop(st.t, st.d * 0.55);
  if (a1 > 0) { ctx.save(); ctx.globalAlpha = clamp(a1); drawChar(ctx, crowdSpec(4), px(100), y - 10, 46, { eyes: 'open', mouth: 'smile' }); ctx.restore(); chip(ctx, px(100), y - 560, 'AVERAGE', { size: 44, a: a1 }); }
  if (a2 > 0) { ctx.save(); ctx.globalAlpha = clamp(a2); drawChar(ctx, 'chem', px(150), y - 10, 46, { eyes: 'smug', mouth: 'smirk', aR: [150, 0], hR: 'point' }); ctx.restore(); chip(ctx, px(150), y - 420, 'GENIUS', { size: 44, a: a2, bg: '#ffd23f' }); }
  if (far) { for (const v of [200, 300, 400, 500, 600, 700, 800, 900]) { const xx = x1 + (v - 180) * 2.0; ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(xx, y - 18); ctx.lineTo(xx, y + 18); ctx.stroke(); text(ctx, String(v), xx, y + 56, { size: 40, color: v > 300 ? '#ff4d6d' : C.ink }); } }
}

// coffee table + chess board drawn live (so characters behind it sort correctly)
export function chessTable(h, { tower = 0 } = {}) {
  table(h.S, 0.15, 2.2, 1.2, 0.6, 0.42, '#c08850', '#8a5a34');
  h.S.bill(0.15, 0.43, 2.05, (c, x, y, s) => { c.save(); c.translate(x, y - 0.03 * s); c.scale(1, 0.38); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#7a4b2a' : '#f3e6cc'; c.fillRect((i - 4) * 0.05 * s, (j - 4) * 0.05 * s, 0.05 * s, 0.05 * s); } c.restore(); for (let k = 0; k < 6; k++) { const px = x + (k - 2.5) * 0.06 * s, py = y - 0.04 * s; c.fillStyle = k % 2 ? '#3a2f5a' : '#fbfaff'; c.strokeStyle = C.ink; c.lineWidth = 2; c.beginPath(); c.ellipse(px, py, 0.016 * s, 0.03 * s, 0, 0, Math.PI * 2); c.fill(); c.stroke(); } });
}
