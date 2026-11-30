// Doodle props in the reference style: flat colours, thick black outlines, slightly wobbly.
import { C, stroke, blob, wcircle, wrect, rectPts, handText, FONTS, noise, clamp, ease, font, wrapLines } from './core.js';

const K = '#161616';
export const PROPS = {
  datacenter(ctx, o, t) {
    wrect(ctx, -170, -90, 340, 190, { fill: '#a7b0bb', w: 5, seed: 1 });
    wrect(ctx, -185, -112, 370, 28, { fill: '#7d8794', w: 5, seed: 2 });
    for (let i = 0; i < 3; i++) { wcircle(ctx, -110 + i * 110, -128, 18, { fill: '#c9d1da', w: 4, seed: 3 + i }); stroke(ctx, [[-122 + i * 110, -128], [-98 + i * 110, -128]], { w: 3, seed: i }); }
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      const x = -150 + c * 76, y = -66 + r * 70;
      wrect(ctx, x, y, 62, 56, { fill: '#2e3a4c', w: 4, seed: 10 + r * 4 + c });
      for (let k = 0; k < 3; k++) { const on = Math.sin(t * 5 + r * 3 + c * 1.7 + k * 2.1) > -.2; ctx.fillStyle = on ? '#5dff7a' : '#245a33'; ctx.fillRect(x + 10 + k * 16, y + 12, 8, 6); ctx.fillStyle = '#7fb1ff'; ctx.fillRect(x + 8, y + 30 + k * 0, 46, 4); ctx.fillRect(x + 8, y + 40, 46, 4); }
    }
    if (o.label) handText(ctx, o.label, 0, 130, { size: 44, color: K });
  },
  server(ctx, o, t) {
    wrect(ctx, -55, -110, 110, 220, { fill: '#39424f', w: 5, seed: 21 });
    for (let i = 0; i < 6; i++) { wrect(ctx, -42, -96 + i * 34, 84, 24, { fill: '#4d5868', w: 3, seed: 22 + i }); ctx.fillStyle = Math.sin(t * 6 + i * 1.3) > 0 ? '#5dff7a' : '#ffcf3a'; ctx.fillRect(22, -88 + i * 34, 9, 7); }
  },
  chip(ctx, o) {
    for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) { stroke(ctx, [[-62 + i * 25, sd * 78], [-62 + i * 25, sd * 100]], { w: 6, seed: i + sd * 9 }); stroke(ctx, [[sd * 78, -62 + i * 25], [sd * 100, -62 + i * 25]], { w: 6, seed: i + sd * 19 }); }
    wrect(ctx, -82, -82, 164, 164, { fill: '#2b2f36', w: 6, seed: 31 });
    wrect(ctx, -48, -48, 96, 96, { fill: '#5f6b7a', w: 4, seed: 32 });
    handText(ctx, o.text || 'AI', 0, 4, { size: 54, fam: FONTS.marker, color: '#7dffa0' });
  },
  bank(ctx, o) {
    blob(ctx, [[-170, -70], [0, -150], [170, -70]], { fill: '#cfd3d8', w: 5, seed: 41 });
    wrect(ctx, -160, -72, 320, 24, { fill: '#b9bec5', w: 5, seed: 42 });
    for (let i = 0; i < 4; i++) wrect(ctx, -135 + i * 82, -46, 44, 136, { fill: '#e6e8eb', w: 4.5, seed: 43 + i });
    wrect(ctx, -180, 90, 360, 26, { fill: '#b9bec5', w: 5, seed: 48 });
    wcircle(ctx, 0, -104, 18, { fill: '#fff', w: 4, seed: 49 });
    if (o.label) handText(ctx, o.label, 0, 150, { size: 44 });
  },
  house(ctx, o) {
    wrect(ctx, -110, -40, 220, 140, { fill: o.wall || '#f2e2b8', w: 5, seed: 51 });
    blob(ctx, [[-140, -34], [0, -140], [140, -34]], { fill: o.roof || '#c9443a', w: 5, seed: 52 });
    wrect(ctx, -20, 30, 44, 70, { fill: '#9a5a33', w: 4, seed: 53 });
    for (const x of [-85, 50]) { wrect(ctx, x, -10, 40, 38, { fill: '#8fd0f0', w: 4, seed: 54 + x }); stroke(ctx, [[x + 20, -10], [x + 20, 28]], { w: 3 }); }
  },
  office(ctx, o) {
    wrect(ctx, -70, -170, 140, 300, { fill: o.color || '#7e8a96', w: 5, seed: 61 });
    for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) wrect(ctx, -50 + c * 36, -150 + r * 44, 26, 30, { fill: '#d8eefc', w: 3, seed: 62 + r * 3 + c });
    if (o.label) handText(ctx, o.label, 0, 175, { size: 44 });
  },
  moneyStack(ctx, o) {
    for (let i = 4; i >= 0; i--) { wrect(ctx, -110, -40 + i * 16 - 30, 220, 70, { fill: i % 2 ? '#6cc464' : '#5fb85a', w: 4.5, seed: 71 + i }); }
    wrect(ctx, -22, -74, 44, 72, { fill: '#e9e2c9', w: 4, seed: 77 });
    handText(ctx, '$', -70, -42, { size: 42, fam: FONTS.marker, color: '#1d5e22' }); handText(ctx, '$', 70, -42, { size: 42, fam: FONTS.marker, color: '#1d5e22' });
  },
  dollar(ctx, o) { handText(ctx, '$', 0, 0, { size: o.size || 170, fam: FONTS.marker, color: o.color || '#3fae49', outline: 10, outlineColor: K }); },
  coin(ctx) { wcircle(ctx, 0, 0, 60, { fill: '#f6c443', w: 5, seed: 81 }); wcircle(ctx, 0, 0, 44, { fill: null, w: 3, seed: 82 }); handText(ctx, '$', 0, 4, { size: 58, fam: FONTS.marker, color: '#a1700b' }); },
  moneyBag(ctx, o) {
    blob(ctx, [[-30, -70], [30, -70], [20, -46], [80, 10], [86, 70], [50, 100], [-50, 100], [-86, 70], [-80, 10], [-20, -46]], { fill: '#c9a66b', w: 5, seed: 91, amp: 2 });
    stroke(ctx, [[-26, -48], [26, -48]], { w: 7, color: '#7a5a2a' });
    handText(ctx, o.text || '$', 0, 34, { size: o.text ? 34 : 80, fam: FONTS.marker, color: '#2e7d32' });
  },
  paper(ctx, o) { // generic document
    wrect(ctx, -105, -140, 210, 280, { fill: o.fill || '#fffdf3', w: 5, seed: 101 });
    if (o.header) { wrect(ctx, -105, -140, 210, 52, { fill: o.headerFill || '#fde3e1', w: 5, seed: 102 }); handText(ctx, o.header, 0, -112, { size: o.headerSize || 40, fam: FONTS.marker, color: o.headerColor || C.red }); }
    for (let i = 0; i < (o.lines ?? 6); i++) stroke(ctx, [[-75, -60 + i * 28], [55 - (i % 3) * 22, -60 + i * 28]], { w: 4, seed: 103 + i, amp: 1.5 });
    if (o.sign !== false) stroke(ctx, [[-60, 112], [-40, 92], [-25, 116], [-5, 94], [10, 112], [30, 100], [62, 110]], { w: 4, color: '#2a3fa0', seed: 110, amp: 2 });
    if (o.stamp) { ctx.save(); ctx.rotate(-.25); ctx.strokeStyle = C.red; ctx.lineWidth = 6; ctx.strokeRect(-90, 20, 180, 64); handText(ctx, o.stamp, 0, 52, { size: 44, fam: FONTS.marker, color: C.red }); ctx.restore(); }
  },
  bond(ctx, o) {
    wrect(ctx, -170, -110, 340, 220, { fill: '#f7f0d6', w: 5, seed: 121 });
    wrect(ctx, -150, -92, 300, 184, { fill: null, w: 3, seed: 122, line: '#8a6d2f' });
    handText(ctx, o.title || 'BOND', 0, -48, { size: 58, fam: FONTS.marker, color: '#7a5418' });
    handText(ctx, o.text || '', 0, 22, { size: 42, fam: FONTS.hand, color: K });
    wcircle(ctx, 112, 62, 30, { fill: '#e0b533', w: 4, seed: 123 });
    blob(ctx, [[98, 86], [92, 124], [106, 112], [118, 126], [120, 88]], { fill: C.red, w: 3, seed: 124 });
  },
  arrowUp(ctx, o, t) {
    const pts = [[-170, 110], [-80, 20], [-30, 60], [60, -40], [110, -10], [170, -110]];
    stroke(ctx, pts, { w: 16, color: o.color || '#3fae49', progress: o.progress ?? 1, seed: 131, amp: 2 });
    if ((o.progress ?? 1) > .95) blob(ctx, [[170, -110], [120, -100], [160, -60]], { fill: o.color || '#3fae49', w: 0, line: null });
  },
  arrowDown(ctx, o) {
    const pts = [[-170, -110], [-90, -30], [-40, -60], [50, 40], [100, 10], [170, 110]];
    stroke(ctx, pts, { w: 16, color: o.color || C.red, progress: o.progress ?? 1, seed: 141, amp: 2 });
    if ((o.progress ?? 1) > .95) blob(ctx, [[170, 110], [118, 104], [160, 62]], { fill: o.color || C.red, w: 0, line: null });
  },
  percent(ctx, o) { wcircle(ctx, 0, 0, 70, { fill: '#f08a2c', w: 5, seed: 151 }); handText(ctx, '%', 0, 6, { size: 96, fam: FONTS.marker, color: '#fff', outline: 6, outlineColor: K }); },
  calendar(ctx, o) {
    wrect(ctx, -100, -100, 200, 200, { fill: '#fff', w: 5, seed: 161 });
    wrect(ctx, -100, -100, 200, 56, { fill: C.red, w: 5, seed: 162 });
    for (const x of [-50, 50]) wrect(ctx, x - 7, -118, 14, 34, { fill: '#555', w: 3, seed: 163 + x });
    handText(ctx, o.month || '', 0, -70, { size: 38, fam: FONTS.marker, color: '#fff' });
    handText(ctx, o.day || '', 0, 32, { size: 86, fam: FONTS.marker, color: K });
  },
  hourglass(ctx, o, t) {
    wrect(ctx, -70, -110, 140, 18, { fill: '#9a5a33', w: 4, seed: 171 }); wrect(ctx, -70, 92, 140, 18, { fill: '#9a5a33', w: 4, seed: 172 });
    blob(ctx, [[-55, -92], [55, -92], [8, 0], [55, 92], [-55, 92], [-8, 0]], { fill: '#e8f6ff', w: 5, seed: 173 });
    blob(ctx, [[-40, 92], [40, 92], [0, 40]], { fill: '#e9c46a', w: 0, line: null }); blob(ctx, [[-30, -70], [30, -70], [0, -20]], { fill: '#e9c46a', w: 0, line: null });
  },
  tv(ctx, o, t) {
    wrect(ctx, -230, -150, 460, 300, { fill: '#3a3f47', w: 6, seed: 181 });
    wrect(ctx, -205, -128, 410, 256, { fill: o.screen || '#dfeaf5', w: 4, seed: 182 });
    stroke(ctx, [[-60, -150], [-110, -215]], { w: 5 }); stroke(ctx, [[60, -150], [110, -215]], { w: 5 });
    if (o.live) { wrect(ctx, -195, -118, 96, 40, { fill: C.red, w: 3, seed: 183 }); handText(ctx, 'LIVE', -147, -97, { size: 30, fam: FONTS.marker, color: '#fff' }); }
    if (o.draw) { ctx.save(); ctx.beginPath(); ctx.rect(-205, -128, 410, 256); ctx.clip(); o.draw(ctx, t); ctx.restore(); }
  },
  ballotBox(ctx, o) {
    wrect(ctx, -110, -40, 220, 160, { fill: '#5a8fd8', w: 5, seed: 191 });
    wrect(ctx, -60, -46, 120, 12, { fill: K, w: 0, seed: 192, line: null });
    blob(ctx, [[-50, -110], [50, -110], [44, -40], [-44, -40]], { fill: '#fff', w: 4, seed: 193 });
    handText(ctx, o.text || 'NO', 0, -78, { size: 46, fam: FONTS.marker, color: C.red });
    handText(ctx, 'VOTE', 0, 46, { size: 52, fam: FONTS.marker, color: '#fff' });
  },
  sign(ctx, o) {
    stroke(ctx, [[0, 0], [0, 190]], { w: 10, color: '#9a5a33', seed: 201 });
    wrect(ctx, -120, -110, 240, 120, { fill: o.fill || '#fff', w: 5, seed: 202 });
    font(ctx, 40, FONTS.marker); const lines = wrapLines(ctx, o.text || 'NO!', 210);
    lines.forEach((l, i) => handText(ctx, l, 0, -50 + (i - (lines.length - 1) / 2) * 42, { size: 40, fam: FONTS.marker, color: o.color || C.red }));
  },
  tower(ctx, o) {
    stroke(ctx, [[-60, 150], [-18, -150], [18, -150], [60, 150]], { w: 6, seed: 211 });
    for (let i = 0; i < 5; i++) { const y = 120 - i * 60, w = 52 - i * 8; stroke(ctx, [[-w, y], [w, y - 50]], { w: 3.5, seed: 212 + i }); stroke(ctx, [[w, y], [-w, y - 50]], { w: 3.5, seed: 220 + i }); }
    stroke(ctx, [[-90, -110], [90, -110]], { w: 6 }); stroke(ctx, [[-70, -60], [70, -60]], { w: 6 });
  },
  bolt(ctx, o) { blob(ctx, [[10, -110], [-60, 10], [-6, 10], [-30, 110], [60, -20], [6, -20], [40, -110]], { fill: '#ffd93b', w: 5, seed: 231 }); },
  treadmill(ctx, o, t) {
    blob(ctx, [[-170, 60], [150, 30], [160, 60], [-160, 90]], { fill: '#555', w: 5, seed: 241 });
    stroke(ctx, [[130, 36], [100, -130]], { w: 9, seed: 242 }); wrect(ctx, 70, -160, 70, 40, { fill: '#2b2b2b', w: 4, seed: 243 });
    for (let i = 0; i < 6; i++) { const x = -150 + ((i * 55 + t * 160) % 300); stroke(ctx, [[x, 70], [x + 10, 66]], { w: 3, color: '#ccc' }); }
  },
  cards(ctx, o) {
    const cols = ['#f9d34a', '#ff6b6b', '#5ec8f2', '#8bd46e', '#c58cf2'];
    for (let i = 0; i < (o.n || 3); i++) {
      ctx.save(); ctx.rotate((i - ((o.n || 3) - 1) / 2) * .22); ctx.translate(0, -10);
      wrect(ctx, -55, -80, 110, 160, { fill: cols[i % 5], w: 5, seed: 251 + i });
      wrect(ctx, -42, -64, 84, 70, { fill: '#fff', w: 3, seed: 256 + i });
      blob(ctx, [[0, -56], [12, -32], [36, -30], [18, -14], [24, 8], [0, -4], [-24, 8], [-18, -14], [-36, -30], [-12, -32]], { fill: cols[(i + 2) % 5], w: 3, seed: 260 + i });
      for (let k = 0; k < 3; k++) stroke(ctx, [[-36, 26 + k * 14], [36, 26 + k * 14]], { w: 3, seed: 270 + k });
      ctx.restore();
    }
  },
  cake(ctx, o) {
    wrect(ctx, -130, 20, 260, 90, { fill: '#fff6f0', w: 5, seed: 281 }); wrect(ctx, -95, -50, 190, 72, { fill: '#fff6f0', w: 5, seed: 282 }); wrect(ctx, -60, -110, 120, 62, { fill: '#fff6f0', w: 5, seed: 283 });
    for (const [y, w] of [[20, 130], [-50, 95], [-110, 60]]) stroke(ctx, [[-w, y + 14], [-w / 2, y + 24], [0, y + 12], [w / 2, y + 24], [w, y + 14]], { w: 4, color: '#f29bb5', seed: y });
    wcircle(ctx, -14, -132, 14, { fill: null, w: 5, line: '#e0b533', seed: 284 }); wcircle(ctx, 10, -132, 14, { fill: null, w: 5, line: '#e0b533', seed: 285 });
  },
  umbrella(ctx, o) {
    blob(ctx, [[-150, 0], [-120, -70], [-40, -110], [40, -110], [120, -70], [150, 0], [100, -14], [50, 0], [0, -14], [-50, 0], [-100, -14]], { fill: o.color || '#3d7bd9', w: 5, seed: 291 });
    stroke(ctx, [[0, -110], [0, 120], [-20, 130], [-34, 112]], { w: 7, seed: 292 });
  },
  shield(ctx, o) { blob(ctx, [[0, -110], [90, -80], [90, 10], [0, 110], [-90, 10], [-90, -80]], { fill: o.color || '#4c8be0', w: 6, seed: 301 }); handText(ctx, o.text || '', 0, 0, { size: 44, fam: FONTS.marker, color: '#fff' }); },
  fire(ctx, o, t) {
    const f = Math.sin(t * 12) * 6;
    blob(ctx, [[-70, 80], [-90, 0], [-50, -40], [-40, 0], [-20, -110 + f], [20, -40], [40, -80 - f], [70, -10], [80, 80]], { fill: '#ff7a1a', w: 5, seed: 311, amp: 2 });
    blob(ctx, [[-36, 80], [-44, 30], [-10, -20 + f], [10, 20], [30, -10], [42, 80]], { fill: '#ffd93b', w: 0, line: null, seed: 312 });
  },
  bomb(ctx, o, t) {
    wcircle(ctx, 0, 20, 95, { fill: '#2b2b2b', w: 5, seed: 321 }); wrect(ctx, -28, -88, 56, 26, { fill: '#444', w: 4, seed: 322 });
    stroke(ctx, [[0, -88], [20, -130], [60, -140]], { w: 5, color: '#9a5a33' });
    for (let i = 0; i < 6; i++) { const a = i + t * 9; stroke(ctx, [[60, -140], [60 + Math.cos(a) * 26, -140 + Math.sin(a) * 26]], { w: 4, color: '#ffb300' }); }
    handText(ctx, o.text || 'DEBT', 0, 26, { size: 48, fam: FONTS.marker, color: '#fff' });
  },
  ballChain(ctx, o) {
    for (let i = 0; i < 5; i++) wcircle(ctx, -170 + i * 30, -40 + i * 18, 14, { fill: null, w: 6, seed: 331 + i, ry: 10 });
    wcircle(ctx, 40, 40, 90, { fill: '#2b2b2b', w: 5, seed: 336 });
    handText(ctx, o.text || 'DEBT', 40, 44, { size: 46, fam: FONTS.marker, color: '#fff' });
  },
  scale(ctx, o) {
    stroke(ctx, [[0, -120], [0, 110]], { w: 8 }); wrect(ctx, -70, 110, 140, 18, { fill: '#9a5a33', w: 4 });
    const tilt = o.tilt || 0;
    ctx.save(); ctx.translate(0, -100); ctx.rotate(tilt);
    stroke(ctx, [[-150, 0], [150, 0]], { w: 8 });
    for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 150, 0); ctx.rotate(-tilt); stroke(ctx, [[0, 0], [-50, 80]], { w: 3 }); stroke(ctx, [[0, 0], [50, 80]], { w: 3 }); blob(ctx, [[-60, 80], [60, 80], [40, 100], [-40, 100]], { fill: '#e0b533', w: 4 }); if (o['draw' + (sd < 0 ? 'L' : 'R')]) { ctx.translate(0, 60); o['draw' + (sd < 0 ? 'L' : 'R')](ctx); } ctx.restore(); }
    ctx.restore();
  },
  piggy(ctx) { wcircle(ctx, 0, 0, 100, { fill: '#f7a7c0', w: 5, ry: 78, seed: 341 }); wcircle(ctx, 92, 6, 26, { fill: '#f48fb1', w: 4, seed: 342 }); blob(ctx, [[-40, -70], [-20, -110], [0, -66]], { fill: '#f48fb1', w: 4 }); for (const x of [-60, -20, 30, 60]) wrect(ctx, x - 10, 60, 22, 40, { fill: '#f7a7c0', w: 4, seed: x }); wrect(ctx, -30, -80, 60, 10, { fill: K, w: 0, line: null }); ctx.fillStyle = K; ctx.beginPath(); ctx.arc(46, -20, 6, 0, 7); ctx.fill(); },
  lock(ctx, o) { stroke(ctx, [[-45, -20], [-45, -80], [0, -110], [45, -80], [45, -20]], { w: 14, color: '#888', seed: 351 }); wrect(ctx, -75, -30, 150, 130, { fill: o.color || '#e0b533', w: 5, seed: 352 }); wcircle(ctx, 0, 24, 14, { fill: K, w: 0, line: null }); },
  receipt(ctx, o) {
    const pts = [[-100, -150], [100, -150], [100, 150]]; for (let i = 0; i <= 8; i++) pts.push([100 - i * 25, 150 + (i % 2 ? -14 : 0)]);
    blob(ctx, pts, { fill: '#fff', w: 5, seed: 361 });
    handText(ctx, o.title || 'BILL', 0, -112, { size: 44, fam: FONTS.marker });
    (o.items || []).forEach((it, i) => { handText(ctx, it[0], -84, -60 + i * 40, { size: 30, align: 'left' }); handText(ctx, it[1], 84, -60 + i * 40, { size: 30, align: 'right' }); });
    if (o.total) { stroke(ctx, [[-84, 76], [84, 76]], { w: 3 }); handText(ctx, o.total, 0, 108, { size: 44, fam: FONTS.marker, color: C.red }); }
  },
  warning(ctx, o) { blob(ctx, [[0, -110], [120, 95], [-120, 95]], { fill: '#ffd93b', w: 7, seed: 371 }); handText(ctx, '!', 0, 30, { size: 120, fam: FONTS.marker }); },
  gavel(ctx) { ctx.save(); ctx.rotate(-.5); wrect(ctx, -90, -40, 180, 80, { fill: '#9a5a33', w: 5, seed: 381 }); wrect(ctx, -12, 40, 24, 170, { fill: '#b9783f', w: 5, seed: 382 }); ctx.restore(); wrect(ctx, -60, 130, 160, 30, { fill: '#9a5a33', w: 5, seed: 383 }); },
  magnifier(ctx) { stroke(ctx, [[50, 50], [130, 130]], { w: 22, color: '#6a3d1e' }); wcircle(ctx, 0, 0, 80, { fill: 'rgba(200,235,255,.6)', w: 9, seed: 391 }); },
  bulb(ctx) { wcircle(ctx, 0, -30, 70, { fill: '#ffe56b', w: 5, seed: 401 }); wrect(ctx, -32, 36, 64, 46, { fill: '#aaa', w: 4, seed: 402 }); for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .45; stroke(ctx, [[Math.cos(a) * 92, -30 + Math.sin(a) * 92], [Math.cos(a) * 122, -30 + Math.sin(a) * 122]], { w: 5, color: '#e0a800' }); } },
  crown(ctx) { blob(ctx, [[-90, 50], [-100, -60], [-50, -10], [0, -80], [50, -10], [100, -60], [90, 50]], { fill: C.gold, w: 6, seed: 411 }); },
  boom(ctx, o) {
    const pts = []; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? 90 : 150; pts.push([Math.cos(a) * r * 1.25, Math.sin(a) * r * .85]); }
    blob(ctx, pts, { fill: o.color || '#ffd93b', w: 6, seed: 421 }); handText(ctx, o.text || 'BOOM', 0, 4, { size: o.size || 64, fam: FONTS.marker, color: C.red, outline: 0 });
  },
  gauge(ctx, o) {
    const v = clamp(o.value ?? .5);
    ctx.lineWidth = 34; const segs = [['#5fb85a', 0, 1 / 3], ['#ffd93b', 1 / 3, 2 / 3], ['#e53935', 2 / 3, 1]];
    for (const [c, a, b] of segs) { ctx.beginPath(); ctx.arc(0, 40, 150, Math.PI + a * Math.PI, Math.PI + b * Math.PI); ctx.strokeStyle = c; ctx.stroke(); }
    ctx.lineWidth = 5; ctx.strokeStyle = K; ctx.beginPath(); ctx.arc(0, 40, 168, Math.PI, 0); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 40, 132, Math.PI, 0); ctx.stroke();
    const an = Math.PI + v * Math.PI; stroke(ctx, [[0, 40], [Math.cos(an) * 130, 40 + Math.sin(an) * 130]], { w: 9 }); wcircle(ctx, 0, 40, 16, { fill: K });
    if (o.label) handText(ctx, o.label, 0, 100, { size: 40, fam: FONTS.marker });
  },
  pie(ctx, o) {
    const f = clamp(o.value ?? .66);
    wcircle(ctx, 0, 0, 120, { fill: '#5fb85a', w: 0, line: null, seed: 431 });
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 120, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); ctx.closePath(); ctx.fillStyle = o.color || '#e53935'; ctx.fill();
    wcircle(ctx, 0, 0, 120, { fill: null, w: 6, seed: 432 }); stroke(ctx, [[0, 0], [0, -120]], { w: 5 }); stroke(ctx, [[0, 0], [Math.cos(-Math.PI / 2 + f * Math.PI * 2) * 120, Math.sin(-Math.PI / 2 + f * Math.PI * 2) * 120]], { w: 5 });
  },
  briefcase(ctx, o) { wrect(ctx, -40, -90, 80, 30, { fill: null, w: 9, seed: 441 }); wrect(ctx, -110, -66, 220, 150, { fill: o.color || '#7a4a26', w: 5, seed: 442 }); stroke(ctx, [[-110, -10], [110, -10]], { w: 4 }); if (o.text) handText(ctx, o.text, 0, 36, { size: 38, fam: FONTS.marker, color: '#fff' }); },
  rocket(ctx) { blob(ctx, [[0, -150], [44, -70], [44, 60], [-44, 60], [-44, -70]], { fill: '#e9eef3', w: 5, seed: 451 }); blob(ctx, [[-44, 10], [-84, 80], [-44, 60]], { fill: C.red, w: 5 }); blob(ctx, [[44, 10], [84, 80], [44, 60]], { fill: C.red, w: 5 }); wcircle(ctx, 0, -50, 22, { fill: '#7fc8ff', w: 4 }); blob(ctx, [[-30, 62], [30, 62], [0, 140]], { fill: '#ff9a1a', w: 4 }); },
  cloud(ctx, o) { for (const [x, y, r] of [[-80, 10, 60], [0, -30, 80], [80, 10, 60], [0, 30, 60]]) wcircle(ctx, x, y, r, { fill: '#fff', w: 5, seed: 461 + x }); ctx.fillStyle = '#fff'; ctx.fillRect(-100, -10, 200, 60); if (o.text) handText(ctx, o.text, 0, 16, { size: 44, fam: FONTS.marker, color: o.color || C.oracle }); },
  menu(ctx, o) {
    wrect(ctx, -120, -170, 240, 340, { fill: '#fdf6e3', w: 5, seed: 471 });
    handText(ctx, 'MENU', 0, -128, { size: 54, fam: FONTS.marker, color: '#7a2d1a' });
    (o.items || ['Chips', 'Data centers', 'Power plants', 'Everything']).forEach((it, i) => { handText(ctx, it, -96, -66 + i * 48, { size: 34, align: 'left' }); handText(ctx, '$$$', 96, -66 + i * 48, { size: 30, align: 'right', color: C.green }); });
  },
  table(ctx) { wrect(ctx, -220, -20, 440, 30, { fill: '#b9783f', w: 5, seed: 481 }); stroke(ctx, [[-180, 10], [-180, 140]], { w: 9 }); stroke(ctx, [[180, 10], [180, 140]], { w: 9 }); },
  crane(ctx) {
    stroke(ctx, [[-20, 160], [-20, -170]], { w: 10, color: '#f2b632' }); stroke(ctx, [[20, 160], [20, -170]], { w: 10, color: '#f2b632' });
    for (let i = 0; i < 7; i++) stroke(ctx, [[-20, 150 - i * 45], [20, 128 - i * 45]], { w: 4, color: '#c8901a' });
    stroke(ctx, [[-120, -170], [200, -170]], { w: 12, color: '#f2b632' }); stroke(ctx, [[160, -170], [160, -60]], { w: 3 }); wrect(ctx, 140, -60, 40, 30, { fill: '#888', w: 4 });
  },
  wallet(ctx, o) { wrect(ctx, -110, -70, 220, 140, { fill: '#6b4a2b', w: 5, seed: 491 }); wrect(ctx, 40, -24, 90, 48, { fill: '#7f5a36', w: 4 }); if (o.moth) { handText(ctx, '~', 0, -110, { size: 60 }); } },
  handshake(ctx) { stroke(ctx, [[-160, 20], [-40, 0]], { w: 34, color: '#f6c8a2' }); stroke(ctx, [[160, 20], [40, 0]], { w: 34, color: '#e2a982' }); wcircle(ctx, 0, 0, 52, { fill: '#f6c8a2', w: 5, ry: 34 }); },
  question(ctx, o) { handText(ctx, '?', 0, 0, { size: o.size || 160, fam: FONTS.marker, color: o.color || C.red }); },
  exclaim(ctx, o) { handText(ctx, '!', 0, 0, { size: o.size || 160, fam: FONTS.marker, color: o.color || C.red }); },
  dumbbell(ctx) { stroke(ctx, [[-90, 0], [90, 0]], { w: 14, color: '#777' }); for (const x of [-100, -76, 76, 100]) wrect(ctx, x - 10, -46, 20, 92, { fill: '#333', w: 4, seed: x }); },
  pinMap(ctx, o, t, A) { if (A && A.img.usmap) { const im = A.img.usmap, w = o.w || 700, h = w * im.height / im.width; ctx.drawImage(im, -w / 2, -h / 2, w, h); } },
};

export function drawProp(ctx, name, o = {}, t = 0, A) {
  const f = PROPS[name]; if (!f) { handText(ctx, '[' + name + ']', 0, 0, { size: 30, color: 'red' }); return; }
  f(ctx, o, t, A);
}
