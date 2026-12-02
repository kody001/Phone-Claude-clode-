// Hand-drawn props: flat colours + thick, slightly wobbly black outlines (like the reference videos). Each prop is drawn
// centred on (0,0) at roughly 200px across when scale = 1.
'use strict';
const Props = (() => {
  const G = { blue: '#4285F4', red: '#EA4335', yellow: '#FBBC05', green: '#34A853' };
  const P = {};
  const lw = 5.5;

  P.laptop = (c, t, o) => {
    hRound(c, -105, -120, 210, 135, 10, { fillc: '#cfd4da', line: lw, seed: 11 });
    hRect(c, -92, -108, 184, 110, { fillc: o.screenCol || '#1e2733', line: 3, seed: 12 });
    c.save(); c.beginPath(); c.rect(-90, -106, 180, 106); c.clip(); c.translate(0, -53);
    if (o.screen) P[o.screen] ? P[o.screen](c, t, { ...o, mini: true }) : null;
    c.restore();
    hPoly(c, [[-125, 15], [125, 15], [140, 38], [-140, 38]], { fillc: '#b9bfc6', line: lw, seed: 13 });
  };
  P.notes = (c, t, o) => {
    const s = o.mini ? 0.45 : 1; c.save(); c.scale(s, s);
    hRound(c, -80, -95, 160, 190, 26, { fillc: '#fffdf3', line: lw, seed: 21 });
    c.save(); c.beginPath(); c.roundRect(-78, -93, 156, 186, 24); c.clip(); c.fillStyle = '#ffd52e'; c.fillRect(-80, -95, 160, 46); c.restore();
    hLine(c, [[-80, -49], [80, -49]], { line: 4, seed: 22 });
    for (let i = 0; i < 4; i++) hLine(c, [[-58, -18 + i * 28], [58 - (i === 3 ? 40 : 0), -18 + i * 28]], { line: 3, col: '#b8b0a0', seed: 23 + i });
    c.restore();
  };
  P.code = (c, t, o) => { for (let i = 0; i < 7; i++) { c.fillStyle = ['#7fdbca', '#c792ea', '#ffcb6b', '#82aaff'][i % 4]; c.fillRect(-80 + (i % 3) * 12, -44 + i * 13, 60 + ((i * 37) % 70), 6); } };
  P.lockScreen = (c, t, o) => { c.fillStyle = '#8fd3ff'; c.fillRect(-90, -53, 180, 106); P.lock(c, t, { s: 0.35 }); };
  P.pdf = (c, t, o) => {
    hPoly(c, [[-60, -80], [30, -80], [60, -50], [60, 80], [-60, 80]], { fillc: '#fff', line: lw, seed: 31 });
    hPoly(c, [[30, -80], [30, -50], [60, -50]], { fillc: '#e6e6e6', line: 4, seed: 32 });
    for (let i = 0; i < 3; i++) hLine(c, [[-40, -40 + i * 18], [35, -40 + i * 18]], { line: 3, col: '#999', seed: 33 + i });
    hRound(c, -52, 20, 104, 44, 8, { fillc: '#e53935', line: 4, seed: 34 });
    hText(c, 'PDF', 0, 43, { size: 36, col: '#fff', font: FONT_CAP, weight: 900 });
  };
  P.page = (c, t, o) => {
    hRect(c, -70, -95, 140, 190, { fillc: o.col || '#fff', line: lw, seed: o.seed || 41 });
    if (o.title) hText(c, o.title, 0, -62, { size: o.tsize || 30, col: o.tcol || '#c62828', font: FONT_MARK });
    for (let i = 0; i < 5; i++) hLine(c, [[-48, -25 + i * 22], [48 - (i % 2) * 22, -25 + i * 22]], { line: 3.5, col: '#555', seed: 42 + i });
    if (o.stamp) { c.save(); c.rotate(-0.25); hRect(c, -62, 34, 124, 42, { fillc: null, line: 4, col: '#d62828', seed: 47 }); hText(c, o.stamp, 0, 56, { size: 26, col: '#d62828', font: FONT_CAP, weight: 900 }); c.restore(); }
    if (o.sign) hLine(c, [[-20, 70], [-8, 58], [4, 72], [18, 60], [40, 66]], { line: 3, col: '#1d3f9a', seed: 48 });
  };
  P.stack = (c, t, o) => { const n = o.n || 6; for (let i = n - 1; i >= 0; i--) { c.save(); c.translate(i * 9 - n * 4, -i * 9 + n * 4); P.page(c, t, { seed: 50 + i, title: i === 0 ? o.title : null, tcol: o.tcol }); c.restore(); } };
  P.cloud = (c, t, o) => {
    c.beginPath(); const bumps = [[-70, 10, 45], [-25, -25, 55], [35, -20, 48], [75, 15, 40], [0, 25, 50]];
    for (const [x, y, r] of bumps) { c.moveTo(x + r, y); c.arc(x, y, r, 0, Math.PI * 2); }
    c.fillStyle = o.col || '#fff'; c.fill();
    c.lineWidth = lw * 2; c.strokeStyle = INK; c.stroke(); c.fillStyle = o.col || '#fff'; c.fill();
    if (o.google) { const cs = [G.blue, G.red, G.yellow, G.green]; cs.forEach((cc, i) => { c.beginPath(); c.arc(-45 + i * 30, 10, 11, 0, 7); c.fillStyle = cc; c.fill(); }); }
    if (o.label) hText(c, o.label, 0, 10, { size: 30, font: FONT_MARK });
  };
  P.chip = (c, t, o) => {
    for (let i = -3; i <= 3; i++) for (const [dx, dy, w, h] of [[i * 22 - 4, -100, 8, 22], [i * 22 - 4, 78, 8, 22], [-100, i * 22 - 4, 22, 8], [78, i * 22 - 4, 22, 8]]) { c.fillStyle = '#d4a017'; c.fillRect(dx, dy, w, h); }
    hRound(c, -80, -80, 160, 160, 12, { fillc: o.col || '#2e7d32', line: lw, seed: 61 });
    hRound(c, -52, -52, 104, 104, 8, { fillc: '#1b1b1b', line: 4, seed: 62 });
    hText(c, o.label || 'TPU', 0, 2, { size: o.lsize || 44, col: '#fff', font: FONT_CAP, weight: 900 });
  };
  P.gpu = (c, t, o) => {
    hRound(c, -130, -55, 260, 110, 10, { fillc: '#37474f', line: lw, seed: 71 });
    for (const x of [-65, 55]) { hEllipse(c, x, 0, 42, 42, { fillc: '#263238', line: 4, seed: 72 + x }); c.save(); c.translate(x, 0); c.rotate(t * 6); for (let k = 0; k < 6; k++) { c.rotate(Math.PI / 3); c.beginPath(); c.ellipse(18, 0, 16, 6, 0.4, 0, 7); c.fillStyle = '#90a4ae'; c.fill(); } c.restore(); }
    hRect(c, -110, 55, 160, 14, { fillc: '#d4a017', line: 3, seed: 73 });
    if (o.label) hText(c, o.label, 0, -80, { size: 36, font: FONT_MARK });
  };
  P.nic = (c, t, o) => {
    hRect(c, -120, -50, 240, 100, { fillc: '#1b5e20', line: lw, seed: 81 });
    for (let i = 0; i < 4; i++) hRect(c, 70, -40 + i * 22, 40, 16, { fillc: '#bdbdbd', line: 3, seed: 82 + i });
    hRect(c, -90, -25, 60, 50, { fillc: '#111', line: 3, seed: 86 });
    hRect(c, -100, 50, 150, 14, { fillc: '#d4a017', line: 3, seed: 87 });
    hText(c, o.label || 'SmartNIC', -5, -78, { size: 34, font: FONT_MARK });
  };
  P.rack = (c, t, o) => {
    hRect(c, -55, -130, 110, 260, { fillc: '#2b2f36', line: lw, seed: o.seed || 91 });
    for (let i = 0; i < 8; i++) { hRect(c, -45, -118 + i * 30, 90, 22, { fillc: '#3c424b', line: 2.5, seed: 92 + i }); const on = Math.sin(t * 7 + i * 1.7 + (o.seed || 0)) > 0; c.fillStyle = on ? '#4cff7a' : '#1e5f33'; c.fillRect(25, -111 + i * 30, 8, 8); c.fillStyle = Math.sin(t * 5 + i) > 0.3 ? '#4fc3ff' : '#1d4a66'; c.fillRect(12, -111 + i * 30, 8, 8); }
  };
  P.datacenter = (c, t, o) => { for (let i = -2; i <= 2; i++) { c.save(); c.translate(i * 125, 0); P.rack(c, t, { seed: 91 + i * 7 }); c.restore(); } };
  P.building = (c, t, o) => {
    hRect(c, -120, -150, 240, 300, { fillc: '#e9eef3', line: lw, seed: 101 });
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) hRect(c, -95 + k * 50, -90 + r * 50, 32, 32, { fillc: '#9fd0f5', line: 3, seed: 102 + r * 4 + k });
    hRect(c, -25, 100, 50, 50, { fillc: '#7a8a99', line: 4, seed: 120 });
    if (o.google) { hRect(c, -110, -140, 220, 40, { fillc: '#fff', line: 4, seed: 121 }); const L = 'Google'; const cols = [G.blue, G.red, G.yellow, G.blue, G.green, G.red]; c.font = `900 32px ${FONT_CAP}`; c.textBaseline = 'middle'; let x = -55; for (let i = 0; i < 6; i++) { c.fillStyle = cols[i]; c.fillText(L[i], x, -119); x += c.measureText(L[i]).width; } }
    if (o.label) hText(c, o.label, 0, -120, { size: 30, font: FONT_CAP, weight: 900 });
  };
  P.badge = (c, t, o) => {
    hLine(c, [[-30, -150], [0, -75], [30, -150]], { line: 5, col: G.blue, seed: 131 });
    hRound(c, -70, -85, 140, 180, 14, { fillc: '#fff', line: lw, seed: 132 });
    c.save(); c.beginPath(); c.rect(-67, -82, 134, 38); c.clip(); const cs = [G.blue, G.red, G.yellow, G.green]; cs.forEach((cc, i) => { c.fillStyle = cc; c.fillRect(-67 + i * 34, -82, 34, 38); }); c.restore();
    hEllipse(c, 0, -5, 28, 30, { fillc: '#ddd', line: 4, seed: 133 });
    hLine(c, [[-35, 40], [35, 40]], { line: 4, col: '#888', seed: 134 }); hLine(c, [[-25, 60], [25, 60]], { line: 4, col: '#888', seed: 135 });
    if (o.name) hText(c, o.name, 0, 52, { size: 26, font: FONT_CAP, weight: 800 });
  };
  P.scanner = (c, t, o) => {
    hRect(c, -30, -40, 60, 200, { fillc: '#90a4ae', line: lw, seed: 141 });
    hRound(c, -55, -120, 110, 90, 12, { fillc: '#37474f', line: lw, seed: 142 });
    const on = o.beep ? (Math.sin(t * 12) > 0) : false;
    hEllipse(c, 0, -75, 20, 20, { fillc: on ? '#4cff7a' : '#2e7d32', line: 4, seed: 143 });
  };
  P.plane = (c, t, o) => {
    hPoly(c, [[-150, -10], [110, -22], [150, -5], [110, 14], [-150, 10]], { fillc: '#fff', line: lw, seed: 151 });
    hPoly(c, [[-10, 0], [40, 0], [-20, 70], [-50, 70]], { fillc: '#e3f2fd', line: 5, seed: 152 });
    hPoly(c, [[-10, -8], [40, -10], [-20, -70], [-50, -70]], { fillc: '#e3f2fd', line: 5, seed: 153 });
    hPoly(c, [[-150, -8], [-120, -8], [-140, -55], [-160, -55]], { fillc: '#d32f2f', line: 5, seed: 154 });
    for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-80 + i * 28, -6, 5, 0, 7); c.fillStyle = '#1e88e5'; c.fill(); }
  };
  P.globe = (c, t, o) => {
    hEllipse(c, 0, 0, 150, 150, { fillc: '#6ec6ff', line: lw, seed: 161 });
    c.save(); c.beginPath(); c.arc(0, 0, 147, 0, 7); c.clip();
    hPoly(c, [[-135, -60], [-80, -95], [-40, -70], [-55, -20], [-90, 10], [-120, -10]], { fillc: '#81c784', line: 4, seed: 162 });
    hPoly(c, [[-70, 25], [-40, 30], [-45, 100], [-65, 110]], { fillc: '#81c784', line: 4, seed: 163 });
    hPoly(c, [[20, -90], [130, -80], [140, -10], [90, 20], [40, 0], [15, -40]], { fillc: '#81c784', line: 4, seed: 164 });
    hPoly(c, [[20, 20], [55, 25], [50, 95], [25, 90]], { fillc: '#81c784', line: 4, seed: 165 });
    c.restore();
  };
  P.calendar = (c, t, o) => {
    hRect(c, -95, -90, 190, 190, { fillc: '#fff', line: lw, seed: 171 });
    hRect(c, -95, -90, 190, 55, { fillc: '#e53935', line: lw, seed: 172 });
    for (const x of [-50, 50]) hLine(c, [[x, -108], [x, -70]], { line: 8, seed: 173 + x });
    hText(c, o.month || 'JAN', 0, -61, { size: 40, col: '#fff', font: FONT_CAP, weight: 900 });
    hText(c, o.day || '29', 0, 22, { size: o.dsize || 86, col: INK, font: FONT_CAP, weight: 900 });
    if (o.year) hText(c, o.year, 0, 80, { size: 28, col: '#555', font: FONT_CAP, weight: 800 });
  };
  P.clock = (c, t, o) => {
    hEllipse(c, 0, 0, 90, 90, { fillc: '#fff', line: lw + 1, seed: 181 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.beginPath(); c.moveTo(Math.cos(a) * 72, Math.sin(a) * 72); c.lineTo(Math.cos(a) * 80, Math.sin(a) * 80); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); }
    const sp = o.speed ?? 1; const a1 = t * 0.5 * sp, a2 = t * 6 * sp;
    hLine(c, [[0, 0], [Math.sin(a1) * 45, -Math.cos(a1) * 45]], { line: 7, seed: 182 }); hLine(c, [[0, 0], [Math.sin(a2) * 65, -Math.cos(a2) * 65]], { line: 5, col: '#d62828', seed: 183 });
  };
  P.hourglass = (c, t, o) => {
    hRect(c, -70, -110, 140, 16, { fillc: '#8d6e63', line: 4, seed: 191 }); hRect(c, -70, 94, 140, 16, { fillc: '#8d6e63', line: 4, seed: 192 });
    hPoly(c, [[-55, -94], [55, -94], [8, 0], [55, 94], [-55, 94], [-8, 0]], { fillc: '#e3f2fd', line: lw, seed: 193 });
    const p = (t * (o.speed || 0.2)) % 1; c.fillStyle = '#f2c14e';
    c.beginPath(); c.moveTo(-45 * (1 - p), -94 + 94 * p * 0.9); c.lineTo(45 * (1 - p), -94 + 94 * p * 0.9); c.lineTo(0, -6); c.fill();
    c.beginPath(); c.moveTo(-50, 90); c.lineTo(50, 90); c.lineTo(50 * (1 - p * 0.6), 90 - 60 * p); c.lineTo(-50 * (1 - p * 0.6), 90 - 60 * p); c.fill();
  };
  P.moneyBag = (c, t, o) => {
    hPoly(c, [[-30, -70], [30, -70], [20, -50], [80, 10], [75, 80], [-75, 80], [-80, 10], [-20, -50]], { fillc: o.col || '#6aa84f', line: lw, seed: o.seed || 201, step: 30 });
    hLine(c, [[-28, -52], [28, -52]], { line: 6, col: '#3e6b2b', seed: 202 });
    hText(c, o.sym || '$', 0, 22, { size: 84, col: o.symCol || '#ffd54f', font: FONT_MARK, outline: 6, ocol: INK });
  };
  P.cash = (c, t, o) => {
    for (let i = 2; i >= 0; i--) { c.save(); c.translate(i * 10, -i * 10); c.rotate(-0.08); hRect(c, -100, -48, 200, 96, { fillc: '#85bb65', line: lw, seed: 211 + i }); hEllipse(c, 0, 0, 30, 30, { fillc: '#b7d9a3', line: 3.5, seed: 214 + i }); hText(c, '$', 0, 3, { size: 46, col: '#2f5e1e', font: FONT_MARK }); c.restore(); }
  };
  P.coins = (c, t, o) => { for (let i = 0; i < (o.n || 5); i++) { hEllipse(c, -40 + (i % 3) * 38, 20 - Math.floor(i / 3) * 22, 26, 12, { fillc: '#f2c14e', line: 4, seed: 221 + i }); } };
  P.couch = (c, t, o) => {
    hRound(c, -170, -90, 340, 90, 30, { fillc: '#c0392b', line: lw, seed: 231 });
    hRound(c, -200, -40, 60, 110, 22, { fillc: '#a93226', line: lw, seed: 232 }); hRound(c, 140, -40, 60, 110, 22, { fillc: '#a93226', line: lw, seed: 233 });
    hRound(c, -145, -10, 140, 50, 14, { fillc: '#d64535', line: lw, seed: 234 }); hRound(c, 5, -10, 140, 50, 14, { fillc: '#d64535', line: lw, seed: 235 });
    hRect(c, -150, 40, 300, 30, { fillc: '#a93226', line: lw, seed: 236 });
    if (o.coins) { c.save(); c.translate(0, 38); P.coins(c, t, { n: 4 }); c.restore(); }
  };
  P.house = (c, t, o) => {
    hRect(c, -95, -40, 190, 150, { fillc: o.col || '#f6e3b4', line: lw, seed: 241 });
    hPoly(c, [[-120, -35], [0, -140], [120, -35]], { fillc: '#c0392b', line: lw, seed: 242 });
    hRect(c, -25, 40, 50, 70, { fillc: '#8d5524', line: 4, seed: 243 }); hRect(c, -75, 0, 40, 40, { fillc: '#9fd0f5', line: 4, seed: 244 }); hRect(c, 35, 0, 40, 40, { fillc: '#9fd0f5', line: 4, seed: 245 });
  };
  P.envelope = (c, t, o) => {
    hRect(c, -110, -70, 220, 140, { fillc: '#fff8e1', line: lw, seed: 251 });
    hLine(c, [[-110, -70], [0, 15], [110, -70]], { line: lw, seed: 252 });
    if (o.badge) { hEllipse(c, 95, -65, 26, 26, { fillc: '#e53935', line: 4, seed: 253 }); hText(c, String(o.badge), 95, -63, { size: 30, col: '#fff', font: FONT_CAP, weight: 900 }); }
  };
  P.pie = (c, t, o) => {
    const pct = (o.pct ?? 20) / 100 * (o.p ?? 1);
    hEllipse(c, 0, 0, 100, 100, { fillc: '#e0e0e0', line: lw, seed: 261 });
    c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 97, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2); c.closePath(); c.fillStyle = o.col || '#f39c12'; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
    if (o.label) hText(c, o.label, 0, 140, { size: 50, font: FONT_MARK, col: o.col || '#e67e22' });
  };
  P.easel = (c, t, o) => {
    hLine(c, [[-80, 150], [-40, -120]], { line: 7, col: '#6d4c41', seed: 271 }); hLine(c, [[80, 150], [40, -120]], { line: 7, col: '#6d4c41', seed: 272 });
    hRect(c, -150, -140, 300, 200, { fillc: '#fff', line: lw, seed: 273 });
    if (o.text) hText(c, o.text, 0, -60, { size: o.size || 34, font: FONT_MARK, col: o.col || INK });
    if (o.chart) { hLine(c, [[-110, 30], [-50, 0], [10, 10], [100, -60]], { line: 6, col: '#2e7d32', seed: 274 }); }
  };
  P.podium = (c, t, o) => {
    hPoly(c, [[-90, -60], [90, -60], [70, 150], [-70, 150]], { fillc: o.col || '#6d4c41', line: lw, seed: 281 });
    hRect(c, -105, -80, 210, 26, { fillc: '#5d4037', line: lw, seed: 282 });
    if (o.seal && IMG[o.seal]) c.drawImage(IMG[o.seal], -48, -40, 96, 96);
    if (o.mic) { hLine(c, [[30, -80], [45, -135]], { line: 5, seed: 283 }); hEllipse(c, 48, -145, 12, 16, { fillc: '#333', line: 4, seed: 284 }); }
  };
  P.secCam = (c, t, o) => {
    hLine(c, [[90, -60], [90, 10], [40, 10]], { line: 8, col: '#777', seed: 291 });
    c.save(); c.rotate(Math.sin(t * 0.8) * 0.15);
    hRound(c, -90, -30, 130, 60, 10, { fillc: '#eceff1', line: lw, seed: 292 }); hRect(c, -110, -22, 22, 44, { fillc: '#37474f', line: 4, seed: 293 });
    c.beginPath(); c.arc(25, -12, 7, 0, 7); c.fillStyle = Math.sin(t * 6) > 0 ? '#ff1744' : '#7f0000'; c.fill();
    c.restore();
  };
  P.monitor = (c, t, o) => {
    hRect(c, -150, -100, 300, 190, { fillc: '#222', line: lw, seed: 301 });
    c.save(); c.beginPath(); c.rect(-136, -86, 272, 162); c.clip(); c.fillStyle = o.bg || '#4a5a4a'; c.fillRect(-136, -86, 272, 162);
    if (o.draw) o.draw(c, t);
    if (o.rec) { c.fillStyle = '#ff1744'; if (Math.sin(t * 5) > 0) { c.beginPath(); c.arc(-112, -64, 8, 0, 7); c.fill(); } hText(c, 'REC', -78, -63, { size: 22, col: '#fff', font: FONT_CAP, weight: 900 }); }
    if (o.stamp) hText(c, o.stamp, 70, 60, { size: 20, col: '#fff', font: 'monospace' });
    c.restore();
    hRect(c, -20, 90, 40, 30, { fillc: '#444', line: 4, seed: 302 }); hRect(c, -70, 118, 140, 14, { fillc: '#444', line: 4, seed: 303 });
  };
  P.stamp = (c, t, o) => { c.save(); c.rotate(o.rot ?? -0.18); hRect(c, -(o.w || 220) / 2, -45, o.w || 220, 90, { fillc: null, line: 9, col: o.col || '#d62828', seed: 311 }); hText(c, o.text || 'GUILTY', 0, 4, { size: o.size || 56, col: o.col || '#d62828', font: FONT_CAP, weight: 900 }); c.restore(); };
  P.bars = (c, t, o) => {
    hRect(c, -150, -170, 300, 340, { fillc: o.bg || '#cfd8dc', line: lw, seed: 321 });
    for (let i = 0; i < 6; i++) hLine(c, [[-125 + i * 50, -170], [-125 + i * 50, 170]], { line: 11, col: '#455a64', seed: 322 + i });
    hLine(c, [[-150, -90], [150, -90]], { line: 11, col: '#455a64', seed: 330 });
  };
  P.ticket = (c, t, o) => {
    hRound(c, -150, -60, 300, 120, 12, { fillc: '#fff3e0', line: lw, seed: 341 });
    hLine(c, [[80, -60], [80, 60]], { line: 3, col: '#999', seed: 342 });
    hText(c, o.text || 'SFO → BEIJING', -30, -20, { size: 32, font: FONT_CAP, weight: 900 });
    hText(c, o.sub || 'ONE WAY', -30, 25, { size: 30, col: '#d62828', font: FONT_MARK });
    c.save(); c.translate(115, 0); c.scale(0.25, 0.25); P.plane(c, t, {}); c.restore();
  };
  P.ice = (c, t, o) => { c.globalAlpha = 0.75; hRound(c, -150, -120, 300, 240, 24, { fillc: '#b3e5fc', line: lw, col: '#0277bd', seed: 351 }); c.globalAlpha = 1; hLine(c, [[-110, -90], [-60, -40]], { line: 6, col: '#fff', seed: 352 }); hLine(c, [[90, 60], [120, 30]], { line: 6, col: '#fff', seed: 353 }); };
  P.lock = (c, t, o) => { const s = o.s || 1; c.save(); c.scale(s, s); c.beginPath(); c.arc(0, -40, 45, Math.PI, 0); c.lineWidth = 18; c.strokeStyle = INK; c.stroke(); c.lineWidth = 10; c.strokeStyle = '#b0bec5'; c.stroke(); hRound(c, -70, -40, 140, 120, 14, { fillc: '#ffca28', line: lw, seed: 361 }); hEllipse(c, 0, 10, 12, 12, { fillc: INK, line: 0, seed: 362 }); c.fillStyle = INK; c.fillRect(-5, 10, 10, 35); c.restore(); };
  P.shield = (c, t, o) => {
    hPoly(c, [[0, -120], [100, -80], [90, 30], [0, 120], [-90, 30], [-100, -80]], { fillc: o.col || '#1e88e5', line: lw, seed: 371, step: 30 });
    if (o.text) hText(c, o.text, 0, -5, { size: o.size || 40, col: '#fff', font: FONT_CAP, weight: 900 });
    else { hEllipse(c, 0, -5, 45, 28, { fillc: '#fff', line: 4, seed: 372 }); c.beginPath(); c.arc(Math.sin(t * 2) * 12, -5, 13, 0, 7); c.fillStyle = INK; c.fill(); }
  };
  P.siren = (c, t, o) => { const on = Math.sin(t * 14) > 0; hPoly(c, [[-50, 40], [-45, -30], [0, -60], [45, -30], [50, 40]], { fillc: on ? '#ff1744' : '#b71c1c', line: lw, seed: 381 }); hRect(c, -70, 40, 140, 30, { fillc: '#555', line: lw, seed: 382 }); if (on) for (const a of [-0.9, -0.4, 0.4, 0.9]) hLine(c, [[Math.sin(a) * 75, -Math.cos(a) * 75 - 10], [Math.sin(a) * 105, -Math.cos(a) * 105 - 10]], { line: 6, col: '#ff1744', seed: 383 }); };
  P.magnifier = (c, t, o) => { hLine(c, [[45, 45], [110, 110]], { line: 18, col: '#6d4c41', seed: 391 }); hEllipse(c, 0, 0, 65, 65, { fillc: '#e3f2fdaa', line: 10, seed: 392 }); };
  P.robot = (c, t, o) => {
    hLine(c, [[0, -150], [0, -120]], { line: 5, seed: 401 }); hEllipse(c, 0, -155, 10, 10, { fillc: '#e53935', line: 4, seed: 402 });
    hRound(c, -70, -125, 140, 110, 20, { fillc: '#b0bec5', line: lw, seed: 403 });
    const blink = Math.sin(t * 3) > 0.95;
    for (const x of [-30, 30]) hEllipse(c, x, -75, 20, blink ? 3 : 20, { fillc: '#e53935', line: 4, seed: 404 + x });
    hRect(c, -25, -45, 50, 12, { fillc: '#455a64', line: 3, seed: 405 });
    hRound(c, -60, -10, 120, 130, 14, { fillc: '#90a4ae', line: lw, seed: 406 });
    if (o.text) hText(c, o.text, 0, 50, { size: 24, font: FONT_CAP, weight: 900 });
  };
  P.homework = (c, t, o) => { P.page(c, t, { title: o.title || 'HOMEWORK', tcol: '#1565c0', seed: 411, tsize: 28 }); if (o.grade) hText(c, o.grade, 40, 60, { size: 54, col: '#d62828', font: FONT_MARK }); };
  P.chalkboard = (c, t, o) => {
    hRect(c, -300, -170, 600, 340, { fillc: '#6d4c41', line: lw, seed: 421 });
    hRect(c, -275, -145, 550, 290, { fillc: '#2e7d32', line: 4, seed: 422 });
    if (o.text) hText(c, o.text, 0, 0, { size: o.size || 66, col: '#fff', font: FONT_MARK });
  };
  P.bench = (c, t, o) => {
    hRect(c, -260, -90, 520, 200, { fillc: '#8d6e63', line: lw, seed: 431 });
    for (let i = 0; i < 4; i++) hRect(c, -230 + i * 120, -60, 100, 140, { fillc: '#a1887f', line: 3.5, seed: 432 + i });
    if (o.seal && IMG[o.seal]) c.drawImage(IMG[o.seal], -45, -55, 90, 90);
  };
  P.gavel = (c, t, o) => {
    c.save(); c.rotate(o.rot ?? -0.5);
    hLine(c, [[0, 0], [0, 130]], { line: 14, col: '#6d4c41', seed: 441 });
    hRound(c, -60, -32, 120, 64, 14, { fillc: '#8d6e63', line: lw, seed: 442 }); hRect(c, -70, -36, 18, 72, { fillc: '#d4a017', line: 4, seed: 443 }); hRect(c, 52, -36, 18, 72, { fillc: '#d4a017', line: 4, seed: 444 });
    c.restore();
  };
  P.scales = (c, t, o) => {
    const tilt = o.tilt ?? Math.sin(t * 1.2) * 0.12;
    hLine(c, [[0, -120], [0, 110]], { line: 9, col: '#b8860b', seed: 451 }); hRect(c, -60, 105, 120, 20, { fillc: '#d4a017', line: 4, seed: 452 });
    c.save(); c.translate(0, -110); c.rotate(tilt); hLine(c, [[-130, 0], [130, 0]], { line: 8, col: '#b8860b', seed: 453 });
    for (const x of [-120, 120]) { c.save(); c.translate(x, 0); c.rotate(-tilt); hLine(c, [[-40, 80], [0, 0], [40, 80]], { line: 3, seed: 454 }); hPoly(c, [[-50, 80], [50, 80], [35, 100], [-35, 100]], { fillc: '#d4a017', line: 4, seed: 455 }); if (x < 0 && o.left) { c.save(); c.translate(0, 55); c.scale(0.35, 0.35); P[o.left](c, t, {}); c.restore(); } if (x > 0 && o.right) { c.save(); c.translate(0, 55); c.scale(0.35, 0.35); P[o.right](c, t, {}); c.restore(); } c.restore(); }
    c.restore();
  };
  P.warrant = (c, t, o) => P.page(c, t, { title: 'SEARCH\nWARRANT', tsize: 26, tcol: INK, seed: 461, stamp: 'APPROVED', sign: true });
  P.qmark = (c, t, o) => hText(c, '?', 0, 0, { size: o.size || 160, col: o.col || '#d62828', font: FONT_MARK, outline: 8, ocol: '#fff' });
  P.exclam = (c, t, o) => hText(c, '!', 0, 0, { size: o.size || 160, col: o.col || '#d62828', font: FONT_MARK, outline: 8, ocol: '#fff' });
  P.check = (c, t, o) => hLine(c, [[-60, 0], [-15, 50], [70, -60]], { line: 22, col: '#2e7d32', seed: 471 });
  P.cross = (c, t, o) => { hLine(c, [[-60, -60], [60, 60]], { line: 22, col: '#d62828', seed: 472 }); hLine(c, [[60, -60], [-60, 60]], { line: 22, col: '#d62828', seed: 473 }); };
  P.vault = (c, t, o) => {
    hRound(c, -130, -130, 260, 260, 20, { fillc: '#90a4ae', line: lw, seed: 481 }); hEllipse(c, 0, 0, 85, 85, { fillc: '#b0bec5', line: lw, seed: 482 });
    c.save(); c.rotate(t * 0.6); for (let i = 0; i < 3; i++) { c.rotate(Math.PI * 2 / 3); hLine(c, [[0, 0], [0, -70]], { line: 9, seed: 483 }); } c.restore();
    hRect(c, 105, -60, 30, 40, { fillc: '#607d8b', line: 4, seed: 484 }); hRect(c, 105, 20, 30, 40, { fillc: '#607d8b', line: 4, seed: 485 });
  };
  P.fire = (c, t, o) => { for (let i = 0; i < 3; i++) { const k = 1 - i * 0.3, f = Math.sin(t * 9 + i) * 6; c.beginPath(); c.moveTo(-70 * k, 60); c.quadraticCurveTo(-90 * k, -10, -20 * k + f, -110 * k); c.quadraticCurveTo(10 * k, -40 * k, 30 * k - f, -90 * k); c.quadraticCurveTo(90 * k, -10, 70 * k, 60); c.closePath(); c.fillStyle = ['#ff6d00', '#ffab00', '#ffea00'][i]; c.fill(); if (!i) { c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); } } };
  P.sprout = (c, t, o) => { hRect(c, -55, 20, 110, 70, { fillc: '#a1887f', line: lw, seed: 491 }); hLine(c, [[0, 20], [0, -50]], { line: 7, col: '#2e7d32', seed: 492 }); hPoly(c, [[0, -40], [-60, -80], [-20, -30]], { fillc: '#66bb6a', line: 4, seed: 493 }); hPoly(c, [[0, -50], [60, -95], [25, -40]], { fillc: '#66bb6a', line: 4, seed: 494 }); };
  P.briefcase = (c, t, o) => { hRect(c, -30, -85, 60, 30, { fillc: null, line: 8, seed: 501 }); hRound(c, -110, -60, 220, 140, 14, { fillc: '#6d4c41', line: lw, seed: 502 }); hRect(c, -15, -10, 30, 22, { fillc: '#d4a017', line: 4, seed: 503 }); };
  P.phone = (c, t, o) => { hRound(c, -45, -85, 90, 170, 14, { fillc: '#263238', line: lw, seed: 511 }); hRect(c, -36, -70, 72, 130, { fillc: o.col || '#81d4fa', line: 3, seed: 512 }); if (o.mail) { c.save(); c.translate(0, -5); c.scale(0.28, 0.28); P.envelope(c, t, { badge: 3 }); c.restore(); } };
  P.handcuffs = (c, t, o) => { for (const x of [-50, 50]) hEllipse(c, x, 0, 38, 38, { fillc: null, line: 12, col: '#90a4ae', seed: 521 + x }); hLine(c, [[-14, 0], [14, 0]], { line: 8, col: '#607d8b', seed: 522 }); };
  P.factory = (c, t, o) => { hRect(c, -130, -40, 260, 130, { fillc: '#8d6e63', line: lw, seed: 531 }); for (const x of [-90, -30]) hRect(c, x, -130, 34, 95, { fillc: '#6d4c41', line: lw, seed: 532 + x }); for (let i = 0; i < 4; i++) hRect(c, -110 + i * 60, 0, 36, 36, { fillc: '#ffe082', line: 4, seed: 540 + i }); };
  P.dollar = (c, t, o) => hText(c, '$', 0, 0, { size: o.size || 150, col: '#2e7d32', font: FONT_MARK, outline: 8, ocol: INK });
  P.moneyPile = (c, t, o) => {
    const rows = o.rows || 6; let i = 0;
    for (let r = 0; r < rows; r++) { const k = rows - r; for (let j = 0; j < k; j++, i++) { c.save(); c.translate((j - (k - 1) / 2) * 78 + (rnd(i) - 0.5) * 14, 150 - r * 62 + (rnd(i + 9) - 0.5) * 10); c.rotate((rnd(i + 3) - 0.5) * 0.5); c.scale(0.46, 0.46); P.moneyBag(c, t, { seed: 600 + i }); c.restore(); } }
  };
  P.speech = (c, t, o) => {
    const w = o.w || 360, h = o.h || 150;
    c.beginPath(); c.ellipse(0, 0, w / 2, h / 2, 0, 0, 7); c.fillStyle = '#fff'; c.fill();
    c.beginPath(); const tx = o.tail ?? -1; c.moveTo(tx * w * 0.18, h * 0.35); c.lineTo(tx * w * 0.42, h * 0.78); c.lineTo(tx * w * 0.02, h * 0.45); c.fillStyle = '#fff'; c.fill();
    hEllipse(c, 0, 0, w / 2, h / 2, { fillc: null, line: 5, seed: 551 });
    hLine(c, [[tx * w * 0.18, h * 0.42], [tx * w * 0.42, h * 0.78], [tx * w * 0.02, h * 0.47]], { line: 5, seed: 552 });
    if (o.text) hText(c, o.text, 0, 0, { size: o.size || 40, font: FONT_MARK, col: o.col || INK });
  };
  P.thought = (c, t, o) => { const w = o.w || 360, h = o.h || 170; hEllipse(c, 0, 0, w / 2, h / 2, { fillc: '#fff', line: 5, seed: 561 }); hEllipse(c, -w * 0.28, h * 0.62, 18, 14, { fillc: '#fff', line: 4, seed: 562 }); hEllipse(c, -w * 0.38, h * 0.85, 10, 8, { fillc: '#fff', line: 4, seed: 563 }); if (o.text) hText(c, o.text, 0, 0, { size: o.size || 40, font: FONT_MARK }); };
  P.img = (c, t, o) => { const im = IMG[o.key]; if (!im) return; const w = o.w || 240, h = o.h || w * im.height / im.width; c.drawImage(im, -w / 2, -h / 2, w, h); };
  P.googleLogo = (c, t, o) => P.img(c, t, { key: 'googleLogo', w: o.w || 420 });
  P.gLogo = (c, t, o) => P.img(c, t, { key: 'gLogo', w: o.w || 180 });
  P.nvidia = (c, t, o) => { P.img(c, t, { key: 'nvidiaLogo', w: o.w || 360 }); };
  P.seal = (c, t, o) => P.img(c, t, { key: o.key || 'dojSeal', w: o.w || 200 });
  P.flagUS = (c, t, o) => { hRect(c, -120, -75, 240, 150, { fillc: '#fff', line: 0, seed: 571 }); for (let i = 0; i < 7; i++) { c.fillStyle = '#d32f2f'; c.fillRect(-120, -75 + i * 150 / 6.5, 240, 150 / 13); } c.fillStyle = '#1a3a8a'; c.fillRect(-120, -75, 100, 80); hRect(c, -120, -75, 240, 150, { fillc: null, line: lw, seed: 572 }); };
  P.mapArc = (c, t, o) => {
    // world strip with US on the left, China on the right
    hRound(c, -330, -150, 660, 300, 20, { fillc: '#bfe6ff', line: lw, seed: 581 });
    hPoly(c, [[-300, -90], [-170, -110], [-130, -60], [-150, 10], [-200, 40], [-270, 10], [-300, -40]], { fillc: '#a5d6a7', line: 4, seed: 582 });
    hPoly(c, [[120, -100], [280, -90], [300, -20], [250, 40], [170, 50], [120, 0], [110, -60]], { fillc: '#ffcc80', line: 4, seed: 583 });
    hText(c, 'USA', -215, -35, { size: 34, font: FONT_MARK }); hText(c, 'CHINA', 205, -25, { size: 34, font: FONT_MARK });
    const p = o.p ?? 1; const a = [-250, 0], b = [215, 10];
    const pts = []; for (let i = 0; i <= 30 * p; i++) { const k = i / 30; pts.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k) - Math.sin(k * Math.PI) * 150]); }
    if (pts.length > 1) { c.setLineDash([16, 14]); pathPoly(c, pts, false); stroke(c, 6, '#d62828'); c.setLineDash([]); const q = pts[pts.length - 1], q0 = pts[Math.max(0, pts.length - 3)]; c.save(); c.translate(q[0], q[1]); c.rotate(Math.atan2(q[1] - q0[1], q[0] - q0[0]) * (o.back ? 1 : 1)); c.scale(o.back ? -0.3 : 0.3, 0.3); P.plane(c, t, {}); c.restore(); }
    c.beginPath(); c.arc(a[0], a[1], 9, 0, 7); c.fillStyle = '#d62828'; c.fill(); c.beginPath(); c.arc(b[0], b[1], 9, 0, 7); c.fill();
    if (o.labels) { hText(c, o.labels[0], a[0], a[1] + 40, { size: 28, font: FONT_MARK }); hText(c, o.labels[1], b[0], b[1] + 40, { size: 28, font: FONT_MARK }); }
  };


  P.govBuilding = (c, t, o) => {
    hPoly(c, [[-180, -90], [0, -170], [180, -90]], { fillc: '#e0e0e0', line: lw, seed: 701 });
    hRect(c, -170, -90, 340, 22, { fillc: '#cfcfcf', line: lw, seed: 702 });
    for (let i = 0; i < 5; i++) hRect(c, -150 + i * 70, -68, 26, 150, { fillc: '#f2f2f2', line: 4.5, seed: 703 + i });
    hRect(c, -190, 82, 380, 30, { fillc: '#cfcfcf', line: lw, seed: 709 });
    if (o.label) { hRect(c, -150, -150 + 50, 0, 0, {}); hText(c, o.label, 0, 150, { size: o.lsize || 38, font: FONT_CAP, weight: 900, col: o.lcol || INK }); }
  };
  P.key = (c, t, o) => { const down = o.press ? (Math.sin(t * 10) > 0 ? 8 : 0) : 0; hRound(c, -90, -70 + down, 180, 140, 22, { fillc: '#f5f5f5', line: lw, seed: 711 }); hRound(c, -72, -58 + down, 144, 104, 16, { fillc: '#ffffff', line: 3, seed: 712 }); hText(c, o.text || 'C', 0, -6 + down, { size: o.size || 60, font: FONT_CAP, weight: 900 }); };
  P.trash = (c, t, o) => { hPoly(c, [[-80, -80], [80, -80], [62, 110], [-62, 110]], { fillc: '#90a4ae', line: lw, seed: 721 }); hRect(c, -95, -105, 190, 26, { fillc: '#78909c', line: lw, seed: 722 }); for (const x of [-30, 0, 30]) hLine(c, [[x, -50], [x * 0.8, 85]], { line: 4, seed: 723 + x }); };
  P.door = (c, t, o) => { hRect(c, -85, -170, 170, 340, { fillc: '#8d6e63', line: lw, seed: 731 }); hRect(c, -65, -150, 130, 120, { fillc: '#a1887f', line: 3.5, seed: 732 }); hRect(c, -65, -10, 130, 160, { fillc: '#a1887f', line: 3.5, seed: 733 }); hEllipse(c, 55, 10, 10, 10, { fillc: '#ffca28', line: 3, seed: 734 }); if (o.exit) { hRect(c, -60, -215, 120, 40, { fillc: '#2e7d32', line: 4, seed: 735 }); hText(c, 'EXIT', 0, -195, { size: 30, col: '#fff', font: FONT_CAP, weight: 900 }); } };
  P.desk = (c, t, o) => { hRect(c, -200, -20, 400, 30, { fillc: '#a1887f', line: lw, seed: 741 }); hLine(c, [[-180, 10], [-180, 150]], { line: 9, seed: 742 }); hLine(c, [[180, 10], [180, 150]], { line: 9, seed: 743 }); };
  P.table = (c, t, o) => { hEllipse(c, 0, 0, 300, 50, { fillc: '#9e9e9e', line: lw, seed: 751 }); hLine(c, [[-200, 30], [-200, 160]], { line: 9, seed: 752 }); hLine(c, [[200, 30], [200, 160]], { line: 9, seed: 753 }); };
  P.play = (c, t, o) => { hRound(c, -110, -75, 220, 150, 36, { fillc: '#ff1f1f', line: lw, seed: 761 }); hPoly(c, [[-30, -40], [45, 0], [-30, 40]], { fillc: '#fff', line: 4, seed: 762 }); };
  P.gear = (c, t, o) => { c.save(); c.rotate(t * (o.speed || 1)); c.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? 80 : 100; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = o.col || '#b0bec5'; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); hEllipse(c, 0, 0, 30, 30, { fillc: '#fff', line: 5, seed: 771 }); c.restore(); };
  P.progress = (c, t, o) => { const p = o.p ?? ((t * 0.5) % 1); hRound(c, -220, -30, 440, 60, 14, { fillc: '#fff', line: lw, seed: 781 }); c.fillStyle = o.col || '#43a047'; c.fillRect(-212, -22, 424 * p, 44); if (o.label) hText(c, o.label, 0, -70, { size: 40, font: FONT_MARK }); hText(c, Math.round(p * 100) + '%', 0, 2, { size: 34, font: FONT_CAP, weight: 900 }); };
  P.bars2 = (c, t, o) => { const p = o.p ?? 1; const v = o.values || [1, 0.5]; const cols = o.cols || ['#d62828', '#1565c0']; const labels = o.labels || ['', '']; v.forEach((x, i) => { const w = 560 * x * p; hRect(c, -260, -110 + i * 150, Math.max(4, w), 90, { fillc: cols[i], line: lw, seed: 791 + i }); hText(c, labels[i], -270, -65 + i * 150, { size: 42, font: FONT_MARK, align: 'right' }); }); };
  P.receipt = (c, t, o) => { hPoly(c, [[-90, -150], [90, -150], [90, 140], [60, 160], [30, 140], [0, 160], [-30, 140], [-60, 160], [-90, 140]], { fillc: '#fff', line: lw, seed: 801 }); hText(c, o.title || 'BILL', 0, -110, { size: 40, font: FONT_CAP, weight: 900 }); for (let i = 0; i < 4; i++) hLine(c, [[-60, -60 + i * 30], [60, -60 + i * 30]], { line: 3, col: '#999', seed: 802 + i }); hText(c, o.total || '$190K', 0, 100, { size: 46, font: FONT_MARK, col: '#d62828' }); };
  P.spyHat = (c, t, o) => { hEllipse(c, 0, 20, 140, 26, { fillc: '#4e342e', line: lw, seed: 811 }); hPoly(c, [[-80, 20], [-70, -60], [0, -45], [70, -60], [80, 20]], { fillc: '#5d4037', line: lw, seed: 812 }); hRect(c, -78, -5, 156, 18, { fillc: '#212121', line: 3, seed: 813 }); };
  P.turn = (c, t, o) => { hLine(c, [[0, 200], [0, -40]], { line: 12, col: '#777', seed: 821 }); c.save(); c.rotate(Math.PI / 4); hRect(c, -90, -90, 180, 180, { fillc: '#ffca28', line: lw, seed: 822 }); c.restore(); hArrow(c, [-30, 40], [40, -40], { col: INK, line: 12, bend: -0.6, head: 30 }); };
  P.puzzle = (c, t, o) => { const cols = ['#ef5350', '#42a5f5', '#66bb6a', '#ffca28']; for (let i = 0; i < 4; i++) { const x = (i % 2) * 120 - 60, y = Math.floor(i / 2) * 120 - 60; const sp = (o.p ?? 1); hRect(c, x - 58 + (1 - sp) * (x * 1.5), y - 58 + (1 - sp) * (y * 1.5), 116, 116, { fillc: cols[i], line: lw, seed: 831 + i }); } };

  function draw(ctx, name, t, o = {}) { const f = P[name]; if (!f) { hText(ctx, name, 0, 0, { size: 30 }); return; } ctx.save(); f(ctx, t, o); ctx.restore(); }
  return { draw, P, G };
})();
