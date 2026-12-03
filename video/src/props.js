// Hand-drawn props (money, documents, buildings, rockets ...) in the reference style:
// thick wobbly black outlines, flat colours, scribbled details. All drawn around (x, y) at scale s.
import { line, shape, rect, circle, ellipse, text, scribbleLines, ellipsePts, rectPts, arrow, INK, COL, FONT } from './draw.js';
import { rng } from './core.js';

const W5 = 5;
function at(ctx, x, y, s, rot, fn) { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(s, s); fn(); ctx.restore(); }

export function moneyBag(ctx, x, y, s = 1, { rot = 0, seed = 'mb', label = '$', color = '#c8a46a' } = {}) {
  at(ctx, x, y, s, rot, () => {
    shape(ctx, [[-22, -62], [22, -62], [14, -44], [55, -10], [62, 35], [40, 62], [-40, 62], [-62, 35], [-55, -10], [-14, -44]], { fill: color, w: W5, seed });
    shape(ctx, [[-26, -50], [26, -50], [20, -40], [-20, -40]], { fill: '#9c7a45', w: 4, seed: seed + 'k' });
    text(ctx, label, 0, 14, { size: 64, font: FONT.marker, color: COL.dgreen });
  });
}
export function bill(ctx, x, y, s = 1, { rot = 0, seed = 'bill' } = {}) {
  at(ctx, x, y, s, rot, () => {
    rect(ctx, -70, -34, 140, 68, { fill: COL.money, w: 4.5, r: 4, seed });
    ellipse(ctx, 0, 0, 20, 22, { fill: '#a8dca8', w: 3.5, seed: seed + 'o' });
    text(ctx, '$', 0, 2, { size: 34, font: FONT.marker, color: COL.dgreen });
    text(ctx, '$', -50, -18, { size: 18, font: FONT.marker, color: COL.dgreen }); text(ctx, '$', 50, 18, { size: 18, font: FONT.marker, color: COL.dgreen });
  });
}
export function cashStack(ctx, x, y, s = 1, { n = 4, seed = 'cs' } = {}) {
  at(ctx, x, y, s, 0, () => {
    for (let i = n - 1; i >= 0; i--) {
      rect(ctx, -75 + (i % 2) * 6, -20 - i * 16, 150, 30, { fill: COL.money, w: 4, r: 3, seed: seed + i });
      rect(ctx, -12 + (i % 2) * 6, -20 - i * 16, 24, 30, { fill: '#f1e7c9', w: 3, r: 1, seed: seed + 'b' + i });
    }
  });
}
export function coin(ctx, x, y, s = 1, { seed = 'coin' } = {}) {
  at(ctx, x, y, s, 0, () => { circle(ctx, 0, 0, 28, { fill: COL.gold, w: 4, seed }); text(ctx, '$', 0, 2, { size: 30, font: FONT.marker, color: '#9a6b00' }); });
}
export function doc(ctx, x, y, s = 1, { rot = 0, seed = 'doc', title = '', rows = 5, fill = COL.paper, titleColor = COL.red, stamp = null, sign = false, w = 160, h = 210 } = {}) {
  at(ctx, x, y, s, rot, () => {
    shape(ctx, [[-w / 2, -h / 2], [w / 2 - 26, -h / 2], [w / 2, -h / 2 + 26], [w / 2, h / 2], [-w / 2, h / 2]], { fill, w: 4.5, seed });
    line(ctx, [[w / 2 - 26, -h / 2], [w / 2 - 26, -h / 2 + 26], [w / 2, -h / 2 + 26]], { w: 3.5, seed: seed + 'f' });
    let y0 = -h / 2 + 22;
    if (title) { text(ctx, title, -6, y0 + 8, { size: Math.min(34, (w - 30) / Math.max(4, title.length) * 1.8), font: FONT.marker, color: titleColor }); y0 += 40; }
    scribbleLines(ctx, -w / 2 + 18, y0, w - 44, h - (y0 + h / 2) - (sign ? 46 : 16), { rows, w: 3, seed: seed + 's' });
    if (sign) { line(ctx, [[10, h / 2 - 30], [22, h / 2 - 44], [30, h / 2 - 26], [44, h / 2 - 42], [w / 2 - 14, h / 2 - 32]], { w: 3, seed: seed + 'sig' }); }
    if (stamp) { ctx.save(); ctx.rotate(-0.25); rect(ctx, -60, -8, 120, 46, { fill: null, w: 5, color: COL.red, r: 6, seed: seed + 'st' }); text(ctx, stamp, 0, 15, { size: 30, font: FONT.marker, color: COL.red }); ctx.restore(); }
  });
}
export function phone(ctx, x, y, s = 1, { rot = 0, seed = 'ph', screen = 'buy', price = '$111', label = 'BUY', color = COL.green, ticker = 'ANT' } = {}) {
  at(ctx, x, y, s, rot, () => {
    rect(ctx, -70, -130, 140, 260, { fill: '#2b2b30', w: 5, r: 18, seed });
    rect(ctx, -58, -112, 116, 214, { fill: '#fff', w: 3, r: 8, seed: seed + 's' });
    if (screen === 'buy' || screen === 'ipo') {
      text(ctx, ticker, 0, -88, { size: 26, font: FONT.bold, weight: 'bold' });
      text(ctx, price, 0, -50, { size: 40, font: FONT.bold, weight: 'bold', color: screen === 'ipo' ? INK : COL.green });
      line(ctx, [[-44, 10], [-24, -2], [-8, 4], [10, -18], [26, -12], [44, -34]], { w: 4, color: COL.green, seed: seed + 'c' });
      rect(ctx, -44, 44, 88, 40, { fill: color, w: 3.5, r: 10, seed: seed + 'b' });
      text(ctx, label, 0, 65, { size: 26, font: FONT.bold, weight: 'bold', color: '#fff' });
    } else if (screen === 'down') {
      text(ctx, ticker, 0, -88, { size: 26, font: FONT.bold, weight: 'bold' });
      text(ctx, price, 0, -50, { size: 40, font: FONT.bold, weight: 'bold', color: COL.red });
      line(ctx, [[-44, -24], [-24, -10], [-8, -16], [10, 8], [26, 2], [44, 30]], { w: 4, color: COL.red, seed: seed + 'c' });
    }
    circle(ctx, 0, 116, 6, { fill: '#555', w: 2, seed: seed + 'h' });
  });
}
export function bank(ctx, x, y, s = 1, { seed = 'bank', label = 'BANK', color = '#e9e4d8' } = {}) {
  at(ctx, x, y, s, 0, () => {
    shape(ctx, [[-150, -90], [0, -170], [150, -90]], { fill: color, w: W5, seed: seed + 'roof' });
    rect(ctx, -150, -92, 300, 26, { fill: color, w: W5, r: 2, seed: seed + 'ent' });
    for (let i = 0; i < 5; i++) rect(ctx, -128 + i * 56, -62, 26, 120, { fill: '#f7f3ea', w: 4, r: 2, seed: seed + 'c' + i });
    rect(ctx, -165, 58, 330, 26, { fill: color, w: W5, r: 2, seed: seed + 'base' });
    if (label) text(ctx, label, 0, -112, { size: 30, font: FONT.bold, weight: 'bold' });
  });
}
export function skyline(ctx, x, y, s = 1, { seed = 'sky', night = false } = {}) {
  const r = rng(seed);
  at(ctx, x, y, s, 0, () => {
    let xx = -480;
    const cols = night ? ['#3d4a6b', '#4a5880', '#2f3a57'] : ['#9fb4c7', '#b9c9d8', '#8aa1b6'];
    while (xx < 480) {
      const w = 60 + r() * 70, h = 120 + r() * 260;
      rect(ctx, xx, -h, w, h, { fill: cols[Math.floor(r() * 3)], w: 4, r: 2, seed: seed + xx });
      for (let wy = -h + 20; wy < -20; wy += 34) for (let wx = xx + 12; wx < xx + w - 16; wx += 22)
        if (r() > 0.35) { ctx.fillStyle = night ? (r() > 0.4 ? '#ffe17a' : '#55627f') : '#e8f1f8'; ctx.fillRect(wx, wy, 10, 16); }
      if (r() > 0.7) line(ctx, [[xx + w / 2, -h], [xx + w / 2, -h - 50]], { w: 4, seed: seed + 'ant' + xx });
      xx += w + 6;
    }
    line(ctx, [[-500, 0], [500, 0]], { w: 5, seed: seed + 'g' });
  });
}
export function bell(ctx, x, y, s = 1, { rot = 0, seed = 'bell' } = {}) {
  at(ctx, x, y, s, rot, () => {
    shape(ctx, [[-14, -78], [14, -78], [16, -66], [44, -40], [52, 30], [72, 46], [-72, 46], [-52, 30], [-44, -40], [-16, -66]], { fill: COL.gold, w: W5, seed });
    circle(ctx, 0, 58, 13, { fill: '#c99a1a', w: 4, seed: seed + 'k' });
    line(ctx, [[-30, -30], [-36, 26]], { w: 4, color: '#fff3b0', seed: seed + 'h' });
  });
}
export function rocket(ctx, x, y, s = 1, { rot = 0, seed = 'rk', flame = true, t = 0, label = '' } = {}) {
  at(ctx, x, y, s, rot, () => {
    if (flame) {
      const f = 1 + Math.sin(t * 40) * 0.12;
      shape(ctx, [[-22, 120], [0, 120 + 90 * f], [22, 120]], { fill: COL.orange, w: 4, seed: seed + 'f1' });
      shape(ctx, [[-11, 120], [0, 120 + 50 * f], [11, 120]], { fill: COL.yellow, w: 0, seed: seed + 'f2' });
    }
    shape(ctx, [[-30, 40], [-62, 110], [-30, 110]], { fill: COL.red, w: 4.5, seed: seed + 'w1' });
    shape(ctx, [[30, 40], [62, 110], [30, 110]], { fill: COL.red, w: 4.5, seed: seed + 'w2' });
    shape(ctx, [[0, -150], [22, -110], [32, -40], [32, 120], [-32, 120], [-32, -40], [-22, -110]], { fill: '#eef1f5', w: W5, seed });
    circle(ctx, 0, -40, 16, { fill: COL.lblue, w: 4, seed: seed + 'win' });
    if (label) text(ctx, label, 0, 50, { size: 22, font: FONT.bold, weight: 'bold', rot: -Math.PI / 2 });
  });
}
export function explosion(ctx, x, y, s = 1, { seed = 'boom', t = 0 } = {}) {
  at(ctx, x, y, s * (1 + Math.sin(t * 25) * 0.04), 0, () => {
    const pts = []; const r = rng(seed);
    for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; const rr = i % 2 ? 60 + r() * 15 : 110 + r() * 30; pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
    shape(ctx, pts, { fill: COL.orange, w: W5, seed });
    shape(ctx, pts.map(([a, b]) => [a * 0.55, b * 0.55]), { fill: COL.yellow, w: 0, seed: seed + 'i' });
    text(ctx, 'BOOM', 0, 4, { size: 44, font: FONT.marker, color: COL.red });
  });
}
export function trendArrow(ctx, x, y, s = 1, { up = true, p = 1, seed = 'tr', color = null } = {}) {
  const c = color || (up ? COL.green : COL.red);
  const pts = up ? [[-200, 90], [-110, 20], [-40, 50], [60, -40], [110, -10], [200, -110]] : [[-200, -110], [-110, -30], [-40, -60], [60, 30], [110, 0], [200, 100]];
  at(ctx, x, y, s, 0, () => {
    const { linePartial } = DR;
    linePartial(ctx, pts, p, { w: 14, color: c, seed });
    if (p > 0.97) { const [a, b] = pts[pts.length - 1], [c1, d] = pts[pts.length - 2]; const an = Math.atan2(b - d, a - c1); shape(ctx, [[a + Math.cos(an) * 30, b + Math.sin(an) * 30], [a + Math.cos(an + 2.3) * 34, b + Math.sin(an + 2.3) * 34], [a + Math.cos(an - 2.3) * 34, b + Math.sin(an - 2.3) * 34]], { fill: c, w: 0, seed: seed + 'h' }); }
  });
}
import * as DR from './draw.js';
export function gavel(ctx, x, y, s = 1, { rot = -0.5, seed = 'gv' } = {}) {
  at(ctx, x, y, s, rot, () => {
    rect(ctx, -10, -10, 20, 150, { fill: '#a0662b', w: 4.5, r: 6, seed: seed + 'h' });
    rect(ctx, -70, -50, 140, 54, { fill: '#7a4a1f', w: W5, r: 10, seed });
    rect(ctx, -80, -56, 20, 66, { fill: '#c08a4a', w: 4, r: 6, seed: seed + 'a' }); rect(ctx, 60, -56, 20, 66, { fill: '#c08a4a', w: 4, r: 6, seed: seed + 'b' });
  });
}
export function padlock(ctx, x, y, s = 1, { seed = 'lock', open = false, color = COL.gold } = {}) {
  at(ctx, x, y, s, 0, () => {
    ctx.save(); if (open) { ctx.translate(-30, -20); ctx.rotate(-0.5); ctx.translate(30, 20); }
    line(ctx, [[-36, -10], [-36, -50], [-24, -74], [0, -82], [24, -74], [36, -50], [36, -10]], { w: 14, seed: seed + 's', color: '#888' });
    line(ctx, [[-36, -10], [-36, -50], [-24, -74], [0, -82], [24, -74], [36, -50], [36, -10]], { w: 5, seed: seed + 's2', color: '#b5b5b5', amp: 0.5 });
    ctx.restore();
    rect(ctx, -60, -18, 120, 100, { fill: color, w: W5, r: 12, seed });
    circle(ctx, 0, 22, 11, { fill: INK, w: 0, seed: seed + 'k' }); rect(ctx, -4, 26, 8, 26, { fill: INK, w: 0, r: 2 });
  });
}
export function door(ctx, x, y, s = 1, { seed = 'door', label = '', open = 0 } = {}) {
  at(ctx, x, y, s, 0, () => {
    rect(ctx, -95, -300, 190, 300, { fill: '#5a3a22', w: W5, r: 4, seed: seed + 'fr' });
    ctx.save(); ctx.translate(-85, 0); ctx.scale(1 - open * 0.8, 1); ctx.translate(85, 0);
    rect(ctx, -85, -290, 170, 290, { fill: '#a9713d', w: 4.5, r: 3, seed });
    rect(ctx, -60, -260, 120, 100, { fill: null, w: 3.5, r: 4, seed: seed + 'p1' }); rect(ctx, -60, -140, 120, 110, { fill: null, w: 3.5, r: 4, seed: seed + 'p2' });
    circle(ctx, 60, -140, 9, { fill: COL.gold, w: 3, seed: seed + 'kn' });
    ctx.restore();
    if (label) { rect(ctx, -70, -360, 140, 50, { fill: '#fff', w: 4, r: 6, seed: seed + 'sg' }); text(ctx, label, 0, -334, { size: 30, font: FONT.marker, color: COL.red }); }
  });
}
export function yacht(ctx, x, y, s = 1, { seed = 'boat', t = 0 } = {}) {
  at(ctx, x, y + Math.sin(t * 2) * 4, s, Math.sin(t * 1.6) * 0.02, () => {
    shape(ctx, [[-200, -10], [210, -10], [160, 60], [-170, 60]], { fill: '#fff', w: W5, seed });
    shape(ctx, [[-110, -10], [-80, -70], [90, -70], [130, -10]], { fill: '#f4f6f8', w: W5, seed: seed + 'c' });
    shape(ctx, [[-60, -70], [-40, -110], [50, -110], [70, -70]], { fill: '#f4f6f8', w: 4.5, seed: seed + 'c2' });
    for (let i = 0; i < 4; i++) rect(ctx, -70 + i * 45, -58, 30, 22, { fill: COL.lblue, w: 3, r: 4, seed: seed + 'w' + i });
    line(ctx, [[-190, 22], [190, 22]], { w: 6, color: COL.navy, seed: seed + 's' });
    line(ctx, [[-260, 70], [-200, 62], [-140, 74], [-60, 64], [20, 74], [100, 64], [180, 74], [260, 64]], { w: 5, color: COL.blue, seed: seed + 'wave' });
  });
}
export function calendar(ctx, x, y, s = 1, { seed = 'cal', top = 'NOV', big = '19', sub = '2026', color = COL.red } = {}) {
  at(ctx, x, y, s, 0, () => {
    rect(ctx, -90, -100, 180, 200, { fill: '#fff', w: W5, r: 10, seed });
    rect(ctx, -90, -100, 180, 56, { fill: color, w: W5, r: 10, seed: seed + 't' });
    text(ctx, top, 0, -70, { size: 38, font: FONT.bold, weight: 'bold', color: '#fff' });
    text(ctx, big, 0, 12, { size: big.length > 3 ? 56 : 84, font: FONT.marker });
    if (sub) text(ctx, sub, 0, 72, { size: 28, font: FONT.hand, color: '#555' });
    for (const k of [-45, 45]) rect(ctx, k - 7, -118, 14, 34, { fill: '#999', w: 3, r: 5, seed: seed + k });
  });
}
export function clock(ctx, x, y, s = 1, { seed = 'clk', h = 9, m = 30 } = {}) {
  at(ctx, x, y, s, 0, () => {
    circle(ctx, 0, 0, 80, { fill: '#fff', w: 6, seed });
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; line(ctx, [[Math.cos(a) * 64, Math.sin(a) * 64], [Math.cos(a) * 72, Math.sin(a) * 72]], { w: 4, amp: 0 }); }
    const ah = (h / 12 + m / 720) * Math.PI * 2 - Math.PI / 2, am = (m / 60) * Math.PI * 2 - Math.PI / 2;
    line(ctx, [[0, 0], [Math.cos(ah) * 40, Math.sin(ah) * 40]], { w: 7, amp: 0 }); line(ctx, [[0, 0], [Math.cos(am) * 58, Math.sin(am) * 58]], { w: 5, amp: 0 });
  });
}
export function pokerTable(ctx, x, y, s = 1, { seed = 'pk' } = {}) {
  at(ctx, x, y, s, 0, () => {
    ellipse(ctx, 0, 0, 330, 120, { fill: '#7a4a22', w: W5, seed: seed + 'rim' });
    ellipse(ctx, 0, -6, 300, 100, { fill: '#2f8f4e', w: 4, seed });
    for (let i = 0; i < 5; i++) { rect(ctx, -110 + i * 46, -40, 40, 56, { fill: '#fff', w: 3.5, r: 5, seed: seed + 'c' + i }); text(ctx, ['A', 'K', '7', '7', '2'][i], -90 + i * 46, -12, { size: 26, font: FONT.bold, weight: 'bold', color: i % 2 ? COL.red : INK }); }
    for (let i = 0; i < 6; i++) { circle(ctx, 150 + (i % 3) * 8, 30 - i * 7, 20, { fill: [COL.red, COL.blue, '#fff'][i % 3], w: 3.5, seed: seed + 'ch' + i }); }
  });
}
export function trophy(ctx, x, y, s = 1, { seed = 'tro' } = {}) {
  at(ctx, x, y, s, 0, () => {
    shape(ctx, [[-60, -90], [60, -90], [52, -20], [20, 10], [-20, 10], [-52, -20]], { fill: COL.gold, w: W5, seed });
    line(ctx, [[-58, -70], [-86, -66], [-80, -30], [-50, -24]], { w: 6, seed: seed + 'h1' }); line(ctx, [[58, -70], [86, -66], [80, -30], [50, -24]], { w: 6, seed: seed + 'h2' });
    rect(ctx, -14, 8, 28, 40, { fill: COL.gold, w: 4.5, r: 2, seed: seed + 's' }); rect(ctx, -50, 46, 100, 26, { fill: '#7a4a22', w: 4.5, r: 4, seed: seed + 'b' });
  });
}
export function crown(ctx, x, y, s = 1, { seed = 'crown', rot = 0 } = {}) {
  at(ctx, x, y, s, rot, () => {
    shape(ctx, [[-60, 30], [-66, -30], [-30, 0], [0, -46], [30, 0], [66, -30], [60, 30]], { fill: COL.gold, w: W5, seed });
    for (const [cx, c] of [[-30, COL.red], [0, COL.blue], [30, COL.green]]) circle(ctx, cx, 14, 8, { fill: c, w: 3, seed: seed + cx });
  });
}
export function ticket(ctx, x, y, s = 1, { seed = 'tix', label = 'VIP', sub = 'INVITE ONLY', rot = 0, color = COL.gold } = {}) {
  at(ctx, x, y, s, rot, () => {
    shape(ctx, [[-140, -70], [140, -70], [140, -20], [122, 0], [140, 20], [140, 70], [-140, 70], [-140, 20], [-122, 0], [-140, -20]], { fill: color, w: W5, seed });
    line(ctx, [[70, -60], [70, 60]], { w: 3, dash: [8, 8], amp: 0 });
    text(ctx, label, -30, -12, { size: 52, font: FONT.marker });
    text(ctx, sub, -30, 34, { size: 22, font: FONT.bold, weight: 'bold' });
  });
}
export function rope(ctx, x, y, s = 1, { seed = 'rope', w = 420 } = {}) {
  at(ctx, x, y, s, 0, () => {
    for (const px of [-w / 2, w / 2]) { rect(ctx, px - 10, -150, 20, 150, { fill: COL.gold, w: 4, r: 6, seed: seed + px }); circle(ctx, px, -158, 16, { fill: COL.gold, w: 4, seed: seed + 'b' + px }); ellipse(ctx, px, 0, 34, 10, { fill: COL.gold, w: 4, seed: seed + 'f' + px }); }
    const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push([-w / 2 + u * w, -130 + Math.sin(u * Math.PI) * 50]); }
    line(ctx, pts, { w: 14, color: '#b3122b', seed });
  });
}
export function briefcase(ctx, x, y, s = 1, { seed = 'bc', rot = 0 } = {}) {
  at(ctx, x, y, s, rot, () => {
    line(ctx, [[-30, -60], [-30, -80], [30, -80], [30, -60]], { w: 8, seed: seed + 'h' });
    rect(ctx, -100, -62, 200, 130, { fill: '#5b3a1e', w: W5, r: 12, seed });
    line(ctx, [[-100, -10], [100, -10]], { w: 4, seed: seed + 'l' }); rect(ctx, -14, -20, 28, 22, { fill: COL.gold, w: 3.5, r: 3, seed: seed + 'k' });
  });
}
export function moneyTable(ctx, x, y, s = 1, { seed = 'mt', t = 0 } = {}) {
  at(ctx, x, y, s, 0, () => {
    rect(ctx, -260, -20, 520, 34, { fill: '#a0662b', w: W5, r: 6, seed: seed + 'top' });
    for (const lx of [-220, 200]) rect(ctx, lx, 14, 24, 170, { fill: '#8a5524', w: 4.5, r: 3, seed: seed + lx });
    cashStack(ctx, -120, -22, 0.9, { n: 5, seed: seed + 'c1' }); cashStack(ctx, 60, -22, 0.8, { n: 3, seed: seed + 'c2' });
    moneyBag(ctx, 180, -84, 0.75, { seed: seed + 'b' }); bill(ctx, -20, -30, 0.6, { rot: 0.2, seed: seed + 'bb' });
  });
}
export function house(ctx, x, y, s = 1, { seed = 'hs', color = '#e8c07a' } = {}) {
  at(ctx, x, y, s, 0, () => {
    rect(ctx, -110, -110, 220, 150, { fill: color, w: W5, r: 2, seed });
    shape(ctx, [[-140, -100], [0, -210], [140, -100]], { fill: '#c0392b', w: W5, seed: seed + 'r' });
    rect(ctx, -30, -40, 60, 80, { fill: '#7a4a22', w: 4.5, r: 2, seed: seed + 'd' });
    rect(ctx, -90, -80, 44, 40, { fill: COL.lblue, w: 4, r: 2, seed: seed + 'w1' }); rect(ctx, 46, -80, 44, 40, { fill: COL.lblue, w: 4, r: 2, seed: seed + 'w2' });
  });
}
export function football(ctx, x, y, s = 1, { seed = 'fb', rot = -0.4 } = {}) {
  at(ctx, x, y, s, rot, () => {
    ellipse(ctx, 0, 0, 80, 46, { fill: '#8b4a1f', w: W5, seed });
    line(ctx, [[-30, 0], [30, 0]], { w: 4, color: '#fff', amp: 0 }); for (let i = -2; i <= 2; i++) line(ctx, [[i * 12, -8], [i * 12, 8]], { w: 4, color: '#fff', amp: 0 });
  });
}
export function pie(ctx, x, y, r, slices, { seed = 'pie', p = 1, labels = true } = {}) {
  // slices: [{v, color, label}]
  const tot = slices.reduce((a, b) => a + b.v, 0);
  let a0 = -Math.PI / 2;
  for (const sl of slices) {
    const a1 = a0 + (sl.v / tot) * Math.PI * 2 * p;
    const pts = [[x, y]]; for (let i = 0; i <= 24; i++) { const a = a0 + (a1 - a0) * i / 24; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
    shape(ctx, pts, { fill: sl.color, w: 5, seed: seed + sl.label });
    if (labels && sl.label && p > 0.95) { const am = (a0 + a1) / 2; text(ctx, sl.label, x + Math.cos(am) * r * 0.58, y + Math.sin(am) * r * 0.58, { size: sl.size || 40, font: FONT.marker, color: sl.textColor || INK }); }
    a0 = a1;
  }
}
export function laptop(ctx, x, y, s = 1, { seed = 'lp' } = {}) {
  at(ctx, x, y, s, 0, () => {
    rect(ctx, -120, -150, 240, 150, { fill: '#2b2b30', w: W5, r: 10, seed });
    rect(ctx, -106, -138, 212, 124, { fill: '#eaf2fb', w: 3, r: 4, seed: seed + 's' });
    shape(ctx, [[-150, 0], [150, 0], [170, 24], [-170, 24]], { fill: '#bfc4cc', w: W5, seed: seed + 'b' });
  });
}
export function tag(ctx, x, y, s = 1, { seed = 'tag', label = '$83', rot = -0.3, color = COL.yellow } = {}) {
  at(ctx, x, y, s, rot, () => {
    shape(ctx, [[-90, -44], [70, -44], [110, 0], [70, 44], [-90, 44]], { fill: color, w: W5, seed });
    circle(ctx, 78, 0, 8, { fill: '#fff', w: 3, seed: seed + 'h' });
    text(ctx, label, -12, 4, { size: 54, font: FONT.marker, color: COL.red });
  });
}
export function chalkboard(ctx, x, y, w, h, str, { seed = 'cb', size = 70 } = {}) {
  rect(ctx, x - w / 2, y - h / 2, w, h, { fill: '#7a4a22', w: W5, r: 6, seed: seed + 'f' });
  rect(ctx, x - w / 2 + 18, y - h / 2 + 18, w - 36, h - 36, { fill: '#2e6b3f', w: 3, r: 3, seed });
  text(ctx, str, x, y, { size, font: FONT.gochi, color: '#f4f4ec', maxW: w - 80 });
}
export function magnifier(ctx, x, y, s = 1, { seed = 'mg', rot = 0.6 } = {}) {
  at(ctx, x, y, s, rot, () => {
    rect(ctx, -10, 50, 20, 100, { fill: '#5b3a1e', w: 4.5, r: 6, seed: seed + 'h' });
    circle(ctx, 0, 0, 56, { fill: 'rgba(190,225,255,0.45)', w: 9, seed });
  });
}
export function xmasTree(ctx, x, y, s = 1, { seed = 'xt' } = {}) {
  at(ctx, x, y, s, 0, () => {
    rect(ctx, -16, 0, 32, 40, { fill: '#7a4a22', w: 4, r: 2, seed: seed + 't' });
    for (let i = 0; i < 3; i++) shape(ctx, [[-110 + i * 22, -i * 70], [0, -120 - i * 70], [110 - i * 22, -i * 70]], { fill: COL.dgreen, w: W5, seed: seed + i });
    for (const [bx, by, c] of [[-40, -20, COL.red], [30, -60, COL.yellow], [-20, -110, COL.blue], [40, -150, COL.red]]) circle(ctx, bx, by, 9, { fill: c, w: 3, seed: seed + bx });
    shape(ctx, [[0, -282], [9, -262], [30, -260], [14, -246], [19, -224], [0, -236], [-19, -224], [-14, -246], [-30, -260], [-9, -262]], { fill: COL.gold, w: 3.5, seed: seed + 's' });
  });
}
export function shield(ctx, x, y, s = 1, { seed = 'sh', label = '' } = {}) {
  at(ctx, x, y, s, 0, () => {
    shape(ctx, [[-80, -90], [0, -110], [80, -90], [70, 20], [0, 100], [-70, 20]], { fill: COL.blue, w: W5, seed });
    if (label) text(ctx, label, 0, -6, { size: 40, font: FONT.marker, color: '#fff' });
  });
}
export function examPaper(ctx, x, y, s = 1, { seed = 'ex', grade = 'A+' } = {}) {
  doc(ctx, x, y, s, { title: 'TEST', rows: 6, seed });
  at(ctx, x, y, s, 0, () => { circle(ctx, 40, -60, 34, { fill: null, w: 5, color: COL.red, seed: seed + 'g' }); text(ctx, grade, 40, -58, { size: 40, font: FONT.marker, color: COL.red }); });
}
export function sign(ctx, x, y, s = 1, { seed = 'sn', label = 'WALL ST', color = '#1f6f33' } = {}) {
  at(ctx, x, y, s, 0, () => {
    rect(ctx, -12, -40, 24, 260, { fill: '#666', w: 4.5, r: 4, seed: seed + 'p' });
    rect(ctx, -150, -100, 300, 70, { fill: color, w: W5, r: 6, seed });
    text(ctx, label, 0, -64, { size: 46, font: FONT.bold, weight: 'bold', color: '#fff' });
  });
}
export function hourglass(ctx, x, y, s = 1, { seed = 'hg' } = {}) {
  at(ctx, x, y, s, 0, () => {
    rect(ctx, -70, -110, 140, 18, { fill: '#7a4a22', w: 4, r: 4, seed: seed + 't' }); rect(ctx, -70, 92, 140, 18, { fill: '#7a4a22', w: 4, r: 4, seed: seed + 'b' });
    shape(ctx, [[-56, -92], [56, -92], [8, 0], [56, 92], [-56, 92], [-8, 0]], { fill: 'rgba(200,230,255,0.6)', w: 4.5, seed });
    shape(ctx, [[-34, 92], [34, 92], [0, 40]], { fill: COL.yellow, w: 0, seed: seed + 's' });
  });
}
export function warning(ctx, x, y, s = 1, { seed = 'wn' } = {}) {
  at(ctx, x, y, s, 0, () => { shape(ctx, [[0, -90], [95, 70], [-95, 70]], { fill: COL.yellow, w: 6, seed }); text(ctx, '!', 0, 18, { size: 100, font: FONT.bold, weight: 'bold' }); });
}
