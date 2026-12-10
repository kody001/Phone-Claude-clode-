// ---------------------------------------------------------------------------
// Backgrounds: clean flat 2-D rooms and places (soft light, no outlines),
// rendered once into a cache and reused while a scene is on screen.
// ---------------------------------------------------------------------------
const BG_M = 110, BG_R = 1.12;
const BGCACHE = new Map();
function bgCanvas(key) {
  if (BGCACHE.has(key)) { const v = BGCACHE.get(key); BGCACHE.delete(key); BGCACHE.set(key, v); return v; }
  const [name, variant] = key.split('|');
  const cv = mkCanvas((W + BG_M * 2) * BG_R, (H + BG_M * 2) * BG_R), c = cv.getContext('2d');
  c.scale(BG_R, BG_R); c.translate(BG_M, BG_M);
  (BG[name] || BG.plain)(c, variant || '');
  BGCACHE.set(key, cv);
  while (BGCACHE.size > 7) BGCACHE.delete(BGCACHE.keys().next().value);
  return cv;
}
function drawBg(c, key) { c.drawImage(bgCanvas(key), -BG_M, -BG_M, W + BG_M * 2, H + BG_M * 2); }

const X0 = -BG_M, Y0 = -BG_M, XW = W + BG_M * 2, YH = H + BG_M * 2;

// ---------- building blocks ----------
function sky(c, mode, y1 = 700) {
  const S = {
    day: ['#8EC5EA', '#D6ECF7'], dusk: ['#5B4B8A', '#F4A77A'], night: ['#0E1530', '#2B3A66'], grey: ['#9AA7B4', '#D9DEE3'],
    snow: ['#2A3550', '#56668A'], morning: ['#9FD0F0', '#FBE7C6'], purple: ['#3B2A5E', '#C07AA6'],
  }[mode] || ['#8EC5EA', '#D6ECF7'];
  c.fillStyle = lg(c, 0, Y0, 0, y1, [[0, S[0]], [1, S[1]]]); c.fillRect(X0, Y0, XW, y1 - Y0);
  if (mode === 'night' || mode === 'snow' || mode === 'purple') { const r = rng(5); for (let i = 0; i < 90; i++) fillEll(c, X0 + r() * XW, Y0 + r() * (y1 - Y0) * 0.8, 1.6, 1.6, `rgba(255,255,255,${0.3 + r() * 0.6})`); }
  if (mode === 'day' || mode === 'morning') { const r = rng(9); for (let i = 0; i < 5; i++) cloud(c, X0 + r() * XW, 80 + r() * 260, 60 + r() * 60, 'rgba(255,255,255,0.85)'); }
}
function cloud(c, x, y, s, col) { c.fillStyle = col; for (const [dx, dy, r] of [[0, 0, 1], [0.9, 0.15, 0.8], [-0.9, 0.2, 0.75], [0.4, -0.45, 0.7]]) { ell(c, x + dx * s, y + dy * s, r * s, r * s * 0.8); c.fill(); } }
function wallFloor(c, o) {
  const fy = o.fy ?? 760;
  c.fillStyle = lg(c, 0, Y0, 0, fy, [[0, shade(o.wall, -0.06)], [1, shade(o.wall, 0.04)]]); c.fillRect(X0, Y0, XW, fy - Y0);
  if (o.wains) { c.fillStyle = o.wains; c.fillRect(X0, fy - 230, XW, 230); c.fillStyle = shade(o.wains, -0.15); c.fillRect(X0, fy - 236, XW, 10); }
  if (o.stripes) { c.fillStyle = 'rgba(255,255,255,0.18)'; for (let x = X0; x < XW; x += 90) c.fillRect(x, Y0, 36, fy - Y0 - (o.wains ? 236 : 0)); }
  c.fillStyle = shade(o.wall, -0.25); c.fillRect(X0, fy - 16, XW, 16);
  c.fillStyle = lg(c, 0, fy, 0, YH, [[0, shade(o.floor, 0.05)], [1, shade(o.floor, -0.12)]]); c.fillRect(X0, fy, XW, YH - fy + Y0);
  if (o.planks) { c.strokeStyle = 'rgba(0,0,0,0.08)'; c.lineWidth = 3; for (let i = -14; i <= 14; i++) line(c, 960 + i * 50, fy, 960 + i * 210, YH, 'rgba(0,0,0,0.08)', 3); for (let k = 1; k < 6; k++) { const y = fy + Math.pow(k / 6, 1.7) * (YH - fy); line(c, X0, y, XW, y, 'rgba(0,0,0,0.05)', 2); } }
  if (o.tiles) { for (let k = 0; k < 8; k++) { const y = fy + Math.pow(k / 8, 1.6) * (YH - fy); line(c, X0, y, XW, y, 'rgba(0,0,0,0.07)', 2); } for (let i = -14; i <= 14; i++) line(c, 960 + i * 70, fy, 960 + i * 260, YH, 'rgba(0,0,0,0.07)', 2); }
  if (o.rug) { fillEll(c, o.rug[0], o.rug[1], o.rug[2], o.rug[2] * 0.22, o.rug[3]); fillEll(c, o.rug[0], o.rug[1], o.rug[2] * 0.82, o.rug[2] * 0.17, shade(o.rug[3], 0.12)); }
  // soft corner shading like the reference rooms
  c.fillStyle = lg(c, X0, 0, X0 + 500, 0, [[0, 'rgba(20,20,40,0.18)'], [1, 'rgba(20,20,40,0)']]); c.fillRect(X0, Y0, 500, YH);
  c.fillStyle = lg(c, XW + X0 - 500, 0, XW + X0, 0, [[0, 'rgba(20,20,40,0)'], [1, 'rgba(20,20,40,0.18)']]); c.fillRect(XW + X0 - 500, Y0, 500, YH);
}
function windowBox(c, x, y, w, h, skyMode, o = {}) {
  const fr = o.frame || '#F4F1EA';
  fillRR(c, x - 16, y - 16, w + 32, h + 32, 6, shade(fr, -0.08));
  c.save(); rr(c, x, y, w, h, 3); c.clip();
  c.fillStyle = lg(c, 0, y, 0, y + h, skyMode === 'night' ? [[0, '#0E1530'], [1, '#2D3D6B']] : skyMode === 'dusk' ? [[0, '#6A4C93'], [1, '#F6A37B']] : skyMode === 'snow' ? [[0, '#3A4766'], [1, '#7C8BA8']] : skyMode === 'grey' ? [[0, '#9AA7B4'], [1, '#D9DEE3']] : [[0, '#88C3EC'], [1, '#DDF0FA']]);
  c.fillRect(x, y, w, h);
  if (skyMode === 'night' || skyMode === 'snow') { fillEll(c, x + w * 0.72, y + h * 0.28, 26, 26, '#F5F1D8'); fillEll(c, x + w * 0.72 + 9, y + h * 0.28 - 6, 22, 22, skyMode === 'night' ? '#16204A' : '#425072'); }
  if (o.trees !== false) { c.fillStyle = skyMode === 'night' ? '#1B2B3A' : skyMode === 'dusk' ? '#5E4A6E' : '#7DB37A'; for (let i = 0; i < 5; i++) { ell(c, x + w * (0.1 + i * 0.22), y + h * 0.95, w * 0.14, h * 0.32); c.fill(); } }
  if (o.house) { fillRR(c, x + w * 0.55, y + h * 0.55, w * 0.3, h * 0.45, 4, skyMode === 'night' ? '#2A3350' : '#E7C9A0'); }
  c.restore();
  c.fillStyle = fr; c.fillRect(x + w / 2 - 6, y, 12, h); c.fillRect(x, y + h / 2 - 6, w, 12);
  fillRR(c, x - 26, y + h + 8, w + 52, 18, 4, shade(fr, -0.04));
  if (o.curtain) { for (const s of [0, 1]) { const cx = s ? x + w + 10 : x - 70; c.fillStyle = lg(c, cx, 0, cx + 60, 0, [[0, shade(o.curtain, -0.1)], [0.5, o.curtain], [1, shade(o.curtain, -0.15)]]); rr(c, cx, y - 30, 60, h + 70, 10); c.fill(); } fillRR(c, x - 90, y - 40, w + 180, 12, 6, '#8D6E63'); }
}
function cabinets(c, x, y, w, h, col, n) { fillRR(c, x, y, w, h, 6, col); for (let i = 0; i < n; i++) { const dx = x + 8 + i * (w - 16) / n; fillRR(c, dx + 4, y + 8, (w - 16) / n - 8, h - 16, 6, shade(col, 0.06)); fillRR(c, dx + (w - 16) / n / 2 - 3, y + h / 2 - 16, 6, 32, 3, shade(col, -0.35)); } c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(x, y + h - 6, w, 6); }
function counter(c, x, y, w, col, top) { cabinets(c, x, y, w, 760 - y, col, Math.max(1, Math.round(w / 150))); fillRR(c, x - 12, y - 18, w + 24, 26, 5, top || '#E9E4DA'); }
function fridge(c, x, y, w, h, col = '#E8EEF2') { fillRR(c, x, y, w, h, 18, col); c.fillStyle = lg(c, x, 0, x + w, 0, [[0, 'rgba(255,255,255,0.3)'], [1, 'rgba(0,0,0,0.12)']]); rr(c, x, y, w, h, 18); c.fill(); line(c, x + 6, y + h * 0.36, x + w - 6, y + h * 0.36, 'rgba(0,0,0,0.15)', 4); fillRR(c, x + w - 30, y + 40, 10, 90, 5, '#B8C2CA'); fillRR(c, x + w - 30, y + h * 0.42, 10, 120, 5, '#B8C2CA'); const r = rng(3); for (let i = 0; i < 6; i++) fillRR(c, x + 24 + r() * (w - 80), y + h * 0.45 + r() * h * 0.4, 26, 20, 4, ['#F06292', '#FFD54F', '#4FC3F7', '#81C784'][i % 4]); }
function stove(c, x, y, w) { fillRR(c, x, y, w, 760 - y, 8, '#D9DDE2'); fillRR(c, x + 14, y + 60, w - 28, 760 - y - 80, 8, '#3A3F47'); fillRR(c, x + 30, y + 80, w - 60, 40, 6, '#555B66'); for (let i = 0; i < 4; i++) fillEll(c, x + 30 + i * (w - 60) / 3, y + 26, 12, 12, '#444'); fillRR(c, x - 6, y - 14, w + 12, 18, 4, '#C4C9CF'); fillRR(c, x + w * 0.1, y - 280, w * 0.8, 110, 10, '#C9CED4'); }
function table(c, x, y, w, col = '#B07A4E') { fillEll(c, x, y + 6, w / 2, 26, shade(col, -0.2)); fillEll(c, x, y, w / 2, 24, col); fillRR(c, x - 14, y + 10, 28, 150, 6, shade(col, -0.3)); }
function frame(c, x, y, w, h, col, inner) { fillRR(c, x, y, w, h, 4, col); fillRR(c, x + 8, y + 8, w - 16, h - 16, 3, inner || '#F5E9D6'); }
function poster(c, x, y, w, h, col, rot = 0) { c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(rot); fillRR(c, -w / 2, -h / 2, w, h, 4, col); fillRR(c, -w / 2 + 12, -h / 2 + 12, w - 24, h * 0.55, 4, shade(col, 0.3)); fillRR(c, -w / 2 + 12, h * 0.15, w * 0.6, 10, 4, 'rgba(255,255,255,0.6)'); c.restore(); }
function plant(c, x, y, s = 1) { fillRR(c, x - 34 * s, y - 60 * s, 68 * s, 60 * s, 10, '#C8693E'); c.fillStyle = '#4E9A5A'; for (let i = 0; i < 6; i++) { c.save(); c.translate(x, y - 60 * s); c.rotate(-1.2 + i * 0.48); ell(c, 0, -46 * s, 18 * s, 50 * s); c.fill(); c.restore(); } }
function lampLight(c, x, y, r, col = 'rgba(255,220,150,0.35)') { c.fillStyle = rg(c, x, y, 0, r, [[0, col], [1, 'rgba(255,220,150,0)']]); c.fillRect(x - r, y - r, r * 2, r * 2); }
function couch(c, x, y, w, col) { fillRR(c, x, y - 150, w, 130, 30, shade(col, -0.08)); fillRR(c, x - 20, y - 90, w + 40, 90, 26, col); fillRR(c, x - 40, y - 140, 70, 140, 24, shade(col, -0.12)); fillRR(c, x + w - 30, y - 140, 70, 140, 24, shade(col, -0.12)); for (let i = 0; i < 3; i++) fillRR(c, x + 14 + i * (w - 28) / 3, y - 100, (w - 28) / 3 - 10, 40, 14, shade(col, 0.08)); fillRR(c, x, y - 6, 20, 24, 4, '#5D4037'); fillRR(c, x + w - 20, y - 6, 20, 24, 4, '#5D4037'); }
function tv(c, x, y, w, h, on) { fillRR(c, x, y, w, h, 10, '#1E2228'); fillRR(c, x + 10, y + 10, w - 20, h - 20, 6, on ? '#5C8DD6' : '#2C3440'); if (on) { c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x + 10, y + 10, w - 20, (h - 20) * 0.35); fillRR(c, x + w * 0.35, y + h * 0.45, w * 0.3, h * 0.3, 6, '#7BD389'); } fillRR(c, x + w * 0.4, y + h, w * 0.2, 30, 4, '#2A2E36'); fillRR(c, x + w * 0.25, y + h + 26, w * 0.5, 10, 4, '#2A2E36'); }
function door(c, x, y, w, h, col) { fillRR(c, x - 12, y - 12, w + 24, h + 12, 4, shade(col, 0.25)); fillRR(c, x, y, w, h, 4, col); fillRR(c, x + 20, y + 24, w - 40, h * 0.38, 4, shade(col, 0.07)); fillRR(c, x + 20, y + h * 0.48, w - 40, h * 0.44, 4, shade(col, 0.07)); fillEll(c, x + w - 26, y + h * 0.52, 9, 9, '#D4AF37'); }
function brick(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); c.strokeStyle = 'rgba(0,0,0,0.13)'; c.lineWidth = 3; for (let r = 0, yy = y; yy < y + h; yy += 34, r++) { line(c, x, yy, x + w, yy, 'rgba(0,0,0,0.13)', 3); for (let xx = x + (r % 2) * 40; xx < x + w; xx += 80) line(c, xx, yy, xx, yy + 34, 'rgba(0,0,0,0.13)', 3); } }
function ground(c, y, col, col2) { c.fillStyle = lg(c, 0, y, 0, YH, [[0, col], [1, col2 || shade(col, -0.15)]]); c.fillRect(X0, y, XW, YH - y + Y0); }
function car(c, x, y, s, col, o = {}) {
  c.save(); c.translate(x, y); c.scale(o.flip ? -s : s, s);
  fillRR(c, -230, -110, 460, 90, 40, col); fillRR(c, -150, -190, 270, 100, 40, shade(col, -0.05));
  fillRR(c, -130, -175, 110, 70, 14, '#A8D0EA'); fillRR(c, -5, -175, 110, 70, 14, '#A8D0EA');
  for (const wx of [-140, 140]) { fillEll(c, wx, -20, 46, 46, '#22252B'); fillEll(c, wx, -20, 22, 22, '#9AA3AD'); }
  fillRR(c, 200, -90, 28, 18, 6, '#FFE082'); fillRR(c, -228, -90, 22, 18, 6, '#E53935');
  if (o.hoodOpen) { c.save(); c.translate(150, -110); c.rotate(-0.8); fillRR(c, 0, -10, 110, 16, 6, shade(col, -0.1)); c.restore(); }
  c.restore();
}
function truck(c, x, y, s, col, o = {}) {
  c.save(); c.translate(x, y); c.scale(o.flip ? -s : s, s);
  fillRR(c, -270, -140, 540, 120, 30, col); fillRR(c, -40, -250, 220, 120, 30, shade(col, -0.06)); fillRR(c, -20, -232, 170, 80, 14, '#9CC3DE');
  fillRR(c, -260, -170, 200, 40, 10, shade(col, -0.2));
  for (const wx of [-170, 170]) { fillEll(c, wx, -20, 52, 52, '#1E2026'); fillEll(c, wx, -20, 24, 24, '#8C96A0'); }
  fillRR(c, 240, -110, 30, 22, 6, '#FFE082');
  c.restore();
}
function headstone(c, x, y, w, h, col = '#9AA3AA', txt) { fillRR(c, x - w / 2, y - h, w, h, w / 2, col); c.fillStyle = lg(c, x - w / 2, 0, x + w / 2, 0, [[0, 'rgba(255,255,255,0.2)'], [1, 'rgba(0,0,0,0.18)']]); rr(c, x - w / 2, y - h, w, h, w / 2); c.fill(); fillRR(c, x - w / 2 - 10, y - 12, w + 20, 16, 4, shade(col, -0.2)); if (txt) { text(c, txt[0], x, y - h * 0.62, { size: w * 0.17, color: '#4A5056', font: 'Nunito', weight: 900 }); if (txt[1]) text(c, txt[1], x, y - h * 0.42, { size: w * 0.11, color: '#4A5056', font: 'Nunito', weight: 900 }); } }
function crowdRows(c, y0, rows, col, seed = 1, dark = false) {
  const r = rng(seed);
  for (let k = 0; k < rows; k++) {
    const y = y0 + k * 48, sz = 22 + k * 5;
    for (let x = X0 - 20; x < XW + X0 + 40; x += sz * 1.7) {
      const hue = ['#E57373', '#64B5F6', '#FFD54F', '#81C784', '#BA68C8', '#FF8A65', '#4DD0E1'][Math.floor(r() * 7)];
      const cc = dark ? mix(hue, '#141024', 0.72) : hue;
      fillRR(c, x - sz * 0.7, y + sz * 0.4, sz * 1.4, sz * 1.6, sz * 0.5, cc);
      fillEll(c, x, y, sz * 0.62, sz * 0.66, dark ? mix('#C68B65', '#141024', 0.72) : ['#F1C27D', '#C68B65', '#8D5524', '#FFDBAC'][Math.floor(r() * 4)]);
    }
  }
}
function spot(c, x, y, ang, len, w, col = 'rgba(255,250,220,0.16)') { c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = lg(c, 0, 0, 0, len, [[0, col], [1, 'rgba(255,250,220,0)']]); c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.lineTo(w, len); c.lineTo(-w, len); c.closePath(); c.fill(); c.restore(); }
function grade(c, col, a) { c.fillStyle = col; c.globalAlpha = a; c.fillRect(X0, Y0, XW, YH); c.globalAlpha = 1; }

// ---------- places ----------
const BG = {
  plain(c, v) { c.fillStyle = v || '#20243A'; c.fillRect(X0, Y0, XW, YH); },
  void(c) { c.fillStyle = rg(c, 960, 480, 30, 1100, [[0, '#FFF6D8'], [0.2, '#B9A6E0'], [0.6, '#3A2E66'], [1, '#120E24']]); c.fillRect(X0, Y0, XW, YH); for (let i = 0; i < 9; i++) spot(c, 960, -100, -0.6 + i * 0.15, 1400, 90, 'rgba(255,245,220,0.07)'); },
  white(c) { c.fillStyle = rg(c, 960, 500, 50, 1200, [[0, '#FFFFFF'], [1, '#F3E9FF']]); c.fillRect(X0, Y0, XW, YH); },
  kitchen(c, v) {
    const night = v === 'night';
    wallFloor(c, { wall: '#F3E3B8', wains: '#E9D3A0', floor: '#C9A27E', planks: true });
    windowBox(c, 760, 150, 420, 300, night ? 'night' : v === 'morning' ? 'day' : 'day', { curtain: '#E57373', house: true });
    cabinets(c, 60, 80, 560, 200, '#7FB6A8', 3); cabinets(c, 1320, 80, 520, 200, '#7FB6A8', 3);
    counter(c, 40, 540, 620, '#7FB6A8'); stove(c, 1290, 520, 230); counter(c, 1540, 540, 330, '#7FB6A8');
    fillRR(c, 120, 470, 60, 60, 8, '#FFCC80'); fillRR(c, 220, 480, 90, 50, 8, '#E0E0E0');
    c.fillStyle = '#5D4037'; frame(c, 1580, 300, 120, 150, '#8D6E63', '#FFF8E1'); fillEll(c, 1640, 375, 34, 34, '#FFB74D');
    if (night) { grade(c, '#1A1640', 0.38); lampLight(c, 960, 60, 700, 'rgba(255,214,150,0.35)'); }
  },
  fridgeWall(c, v) { wallFloor(c, { wall: '#F3E3B8', wains: '#E9D3A0', floor: '#C9A27E', planks: true }); fridge(c, 700, 120, 520, 900); counter(c, 1260, 540, 600, '#7FB6A8'); counter(c, 40, 540, 600, '#7FB6A8'); if (v === 'night') { grade(c, '#1A1640', 0.4); lampLight(c, 960, 200, 700, 'rgba(255,214,150,0.25)'); } },
  bathroom(c) { wallFloor(c, { wall: '#A9C9C4', floor: '#7E9A99', tiles: true }); c.strokeStyle = 'rgba(0,0,0,0.06)'; for (let y = 0; y < 760; y += 60) line(c, X0, y, XW, y, 'rgba(0,0,0,0.06)', 2); for (let x = X0; x < XW; x += 60) line(c, x, 0, x, 760, 'rgba(0,0,0,0.06)', 2); for (let i = 0; i < 4; i++) { fillRR(c, 120 + i * 460, 160, 380, 640, 8, '#6E8E9C'); fillRR(c, 150 + i * 460, 190, 320, 560, 6, '#7F9FAD'); fillEll(c, 430 + i * 460, 470, 10, 10, '#C9D3D8'); } fillRR(c, X0, 60, XW, 40, 0, '#88AEB0'); },
  void2(c) { BG.void(c); },
  laundromat(c, v) { sky(c, v === 'night' ? 'night' : 'grey', 760); brick(c, 220, 120, 1480, 640, '#A0574A'); fillRR(c, 220, 420, 1480, 40, 0, '#5C6B7A'); fillRR(c, 420, 470, 1080, 290, 8, '#3D4B5C'); fillRR(c, 440, 490, 1040, 250, 6, '#9FD3E6'); for (let i = 0; i < 6; i++) { fillEll(c, 520 + i * 175, 640, 52, 52, '#E3E7EA'); fillEll(c, 520 + i * 175, 640, 30, 30, '#7FA9C9'); } fillRR(c, 600, 340, 720, 80, 14, '#2E4A7A'); text(c, 'LAUNDROMAT', 960, 382, { size: 58, color: '#FFE082', font: 'Nunito', weight: 900 }); for (const x of [420, 1260]) { windowBox(c, x, 170, 240, 150, v === 'night' ? 'night' : 'day', { trees: false, frame: '#E9E2D4' }); if (v === 'night') { c.fillStyle = 'rgba(255,210,120,0.55)'; c.fillRect(x, 170, 240, 150); } } ground(c, 760, '#8E949C', '#6D737B'); fillRR(c, X0, 760, XW, 24, 0, '#B9BEC4'); },
  apartment(c) { wallFloor(c, { wall: '#D8C3A5', wains: '#C7AE8E', floor: '#8D6E53', planks: true, rug: [960, 900, 520, '#9C6B5E'] }); windowBox(c, 1250, 170, 320, 260, 'dusk', { curtain: '#8E7CC3' }); frame(c, 380, 220, 180, 130, '#6D4C41', '#E8D7B9'); frame(c, 600, 250, 110, 140, '#6D4C41', '#CFE3EE'); tv(c, 200, 470, 240, 170, false); fillRR(c, 170, 640, 300, 120, 8, '#6D4C41'); lampLight(c, 1700, 300, 500); fillRR(c, 1690, 300, 20, 460, 6, '#5D4037'); fillPoly(c, [1640, 300, 1760, 300, 1730, 220, 1670, 220], '#F4D58D'); grade(c, '#2B1E3A', 0.12); },
  parkingLot(c, v) {
    const night = v === 'night';
    sky(c, night ? 'night' : v === 'morning' ? 'morning' : 'grey', 520);
    fillRR(c, 260, 150, 1400, 380, 0, '#E9E2D0'); fillRR(c, 260, 120, 1400, 60, 0, '#2F8F55');
    fillRR(c, 700, 40, 520, 110, 20, '#2F8F55'); text(c, 'FRESH WAY', 960, 98, { size: 70, color: '#FFFFFF', font: 'Nunito', weight: 900 });
    for (let i = 0; i < 4; i++) fillRR(c, 330 + i * 340, 260, 260, 200, 6, night ? '#F9E3A3' : '#A7D3E8');
    fillRR(c, 860, 300, 200, 230, 6, '#5D6D7E');
    ground(c, 530, '#5E6670', '#454C55'); fillRR(c, X0, 530, XW, 34, 0, '#B6BCC2');
    c.strokeStyle = 'rgba(255,255,255,0.55)'; for (let i = -6; i < 10; i++) line(c, 200 + i * 230, 600, 60 + i * 300, YH, 'rgba(255,255,255,0.55)', 8);
    if (v !== 'noice') { c.fillStyle = 'rgba(210,235,255,0.55)'; ell(c, 960, 880, 420, 70); c.fill(); ell(c, 360, 760, 180, 34); c.fill(); }
    for (let i = 0; i < 4; i++) fillRR(c, 1500 + i * 26, 470, 70, 60, 6, '#A9B4BE');
    if (night) grade(c, '#141A3A', 0.35);
  },
  hospital(c) { wallFloor(c, { wall: '#CFE8EE', wains: '#B5D9E2', floor: '#DDE6EA', tiles: true }); fillEll(c, 960, 40, 260, 60, '#FFFFFF'); lampLight(c, 960, 60, 900, 'rgba(255,255,255,0.7)'); fillRR(c, 1450, 300, 300, 200, 10, '#3A4A55'); c.strokeStyle = '#6CF0A0'; c.lineWidth = 4; c.beginPath(); for (let x = 0; x < 260; x += 4) c.lineTo(1470 + x, 400 + (x % 60 < 8 ? -50 : 0)); c.stroke(); fillRR(c, 200, 420, 220, 340, 8, '#E0E6EA'); grade(c, '#FFFFFF', 0.18); },
  living(c, v) {
    const night = v === 'night';
    wallFloor(c, { wall: '#C9D8C5', wains: '#B5C7B0', floor: '#A98463', planks: true, rug: [960, 930, 600, '#D9A066'] });
    windowBox(c, 1300, 160, 360, 280, night ? 'night' : 'day', { curtain: '#F0B67F' });
    frame(c, 300, 200, 220, 160, '#6D4C41', '#F5E9D6'); fillEll(c, 410, 280, 40, 40, '#90CAF9');
    couch(c, 620, 790, 680, '#7E8FC9');
    fillRR(c, 1700, 520, 24, 240, 6, '#5D4037'); fillPoly(c, [1650, 520, 1774, 520, 1744, 440, 1680, 440], '#F4D58D');
    plant(c, 210, 790, 1.2);
    if (night) { grade(c, '#141A40', 0.42); lampLight(c, 1712, 480, 520, 'rgba(255,214,150,0.4)'); }
  },
  bedroom(c, v) {
    const night = v !== 'day';
    wallFloor(c, { wall: '#9FB3D9', floor: '#8A6E5A', planks: true, rug: [1000, 930, 420, '#6C8EBF'] });
    windowBox(c, 820, 150, 300, 250, night ? 'night' : 'day', { curtain: '#5C6BC0' });
    poster(c, 250, 170, 170, 230, '#E53935', -0.05); poster(c, 470, 200, 150, 200, '#FFB300', 0.04); poster(c, 1500, 180, 180, 120, '#43A047', 0);
    fillRR(c, 1580, 330, 180, 26, 6, '#8D6E63');
    if (night) { grade(c, '#0E1336', 0.45); c.fillStyle = rg(c, 970, 280, 0, 520, [[0, 'rgba(170,190,255,0.25)'], [1, 'rgba(170,190,255,0)']]); c.fillRect(400, -200, 1200, 1100); }
  },
  porch(c, v) {
    const night = v === 'night' || v === 'snow';
    sky(c, night ? (v === 'snow' ? 'snow' : 'night') : 'day', 820);
    fillRR(c, 200, 120, 1520, 700, 0, '#D9C7A7'); for (let y = 140; y < 800; y += 36) line(c, 200, y, 1720, y, 'rgba(0,0,0,0.08)', 3);
    fillPoly(c, [120, 140, 1800, 140, 1720, 40, 200, 40], '#6D4C41');
    door(c, 860, 380, 200, 380, '#7A4E3A');
    for (const x of [380, 1290]) windowBox(c, x, 330, 250, 200, night ? 'night' : 'day', { trees: false, frame: '#F4F1EA' });
    if (night) for (const x of [380, 1290]) { c.fillStyle = 'rgba(255,205,120,0.5)'; c.fillRect(x, 330, 250, 200); }
    fillRR(c, 150, 760, 1620, 40, 4, '#8D6E63'); for (let i = 0; i < 3; i++) fillRR(c, 760 - i * 30, 800 + i * 40, 400 + i * 60, 40, 4, shade('#8D6E63', -0.05 * i));
    for (const x of [230, 1660]) fillRR(c, x, 140, 34, 620, 6, '#EDE7DC');
    ground(c, 900, v === 'snow' ? '#E8EEF6' : night ? '#2E4630' : '#7CB36B');
    fillRR(c, 1100, 400, 40, 60, 10, '#3A3A3A');
    if (night) grade(c, '#0E1336', 0.35);
  },
  gravel(c) { sky(c, 'dusk', 640); brick(c, 100, 160, 1720, 520, '#B5655A'); fillRR(c, 560, 220, 800, 110, 16, '#F06292'); text(c, 'DAIRY BARN', 960, 278, { size: 70, color: '#FFFFFF', font: 'Nunito', weight: 900 }); fillRR(c, 1450, 480, 300, 200, 10, '#4E6E58'); ground(c, 680, '#9E9285', '#7D7266'); const r = rng(77); for (let i = 0; i < 700; i++) fillEll(c, X0 + r() * XW, 690 + r() * 500, 4 + r() * 6, 3 + r() * 4, ['#B5AA9C', '#8E8476', '#C9BFB1'][i % 3]); },
  store(c) { wallFloor(c, { wall: '#EAF2E3', floor: '#D7DCD2', tiles: true, fy: 700 }); fillRR(c, X0, 40, XW, 70, 0, '#2F8F55'); text(c, 'FRESH WAY', 960, 76, { size: 50, color: '#fff', font: 'Nunito', weight: 900 }); for (let i = 0; i < 4; i++) { const x = 60 + i * 480; fillRR(c, x, 200, 380, 480, 8, '#C9D3C0'); for (let s = 0; s < 4; s++) { fillRR(c, x + 10, 240 + s * 110, 360, 14, 4, '#9FAE94'); for (let k = 0; k < 8; k++) fillRR(c, x + 20 + k * 44, 190 + s * 110, 34, 50, 6, ['#EF5350', '#FFCA28', '#42A5F5', '#66BB6A', '#AB47BC'][(k + s + i) % 5]); } } for (let i = 0; i < 6; i++) fillRR(c, 140 + i * 320, 100, 220, 24, 6, '#FFFFFF'); },
  register(c) { wallFloor(c, { wall: '#EAF2E3', floor: '#D7DCD2', tiles: true, fy: 700 }); fillRR(c, X0, 40, XW, 70, 0, '#2F8F55'); text(c, 'FRESH WAY', 960, 76, { size: 50, color: '#fff', font: 'Nunito', weight: 900 }); fillRR(c, 300, 560, 1400, 200, 10, '#3E4A55'); fillRR(c, 280, 540, 1440, 34, 8, '#2F8F55'); fillRR(c, 1260, 420, 180, 130, 10, '#2B2F36'); fillRR(c, 1280, 436, 140, 80, 6, '#6CB4E4'); fillRR(c, 900, 150, 200, 260, 8, '#FFFFFF'); },
  garage(c) { wallFloor(c, { wall: '#B8BEC6', floor: '#7B8088', tiles: false }); fillRR(c, 1260, 120, 560, 640, 8, '#8D959E'); for (let y = 140; y < 760; y += 50) line(c, 1270, y, 1810, y, 'rgba(0,0,0,0.15)', 4); fillRR(c, 80, 180, 700, 300, 8, '#5D6D7E'); const r = rng(4); for (let i = 0; i < 14; i++) fillRR(c, 110 + (i % 7) * 95, 210 + Math.floor(i / 7) * 130, 18 + r() * 20, 90, 6, ['#E53935', '#FDD835', '#1E88E5', '#9E9E9E'][i % 4]); fillRR(c, 80, 500, 520, 260, 8, '#C62828'); for (let k = 0; k < 4; k++) fillRR(c, 100, 520 + k * 60, 480, 44, 6, '#E53935'); fillRR(c, 560, 60, 600, 60, 10, '#263238'); text(c, "RON'S AUTO", 860, 92, { size: 42, color: '#FFC107', font: 'Nunito', weight: 900 }); c.fillStyle = 'rgba(0,0,0,0.12)'; ell(c, 900, 900, 500, 60); c.fill(); },
  carInside(c, v) { BG.cab(c, (v || 'day') + ',#B9A58A,#8C7B66'); },
  cab(c, v) {
    // inside a car / truck cab, seen from the front: rear window behind the seats
    const [mode, seat, wall] = (v || 'night,#3A3F4A,#262A33').split(',');
    const night = mode !== 'day';
    c.fillStyle = wall; c.fillRect(X0, Y0, XW, YH);
    c.save(); rr(c, 380, 120, 1160, 360, 60); c.clip();
    c.fillStyle = lg(c, 0, 120, 0, 480, night ? [[0, '#0C1228'], [1, '#2A3558']] : [[0, '#8EC5EA'], [1, '#DDF0FA']]); c.fillRect(380, 120, 1160, 360);
    if (night) { const r = rng(4); for (let i = 0; i < 18; i++) fillEll(c, 400 + r() * 1120, 360 + r() * 80, 4, 4, `rgba(255,${200 + r() * 40},140,${0.4 + r() * 0.4})`); fillRR(c, 380, 420, 1160, 60, 0, '#1A2032'); }
    else { cloud(c, 700, 220, 60, 'rgba(255,255,255,0.9)'); fillRR(c, 380, 400, 1160, 80, 0, '#7DB37A'); for (let i = 0; i < 6; i++) fillEll(c, 420 + i * 220, 400, 90, 60, '#69A266'); }
    if (mode === 'snow') { const r = rng(8); for (let i = 0; i < 70; i++) fillEll(c, 390 + r() * 1140, 130 + r() * 340, 3, 3, 'rgba(255,255,255,0.85)'); }
    c.restore();
    c.strokeStyle = shade(wall, -0.3); c.lineWidth = 22; rr(c, 380, 120, 1160, 360, 60); c.stroke();
    fillRR(c, X0, 520, XW, 700, 0, shade(wall, 0.06));
    // seat backs + headrests
    for (const x of [560, 1360]) { fillRR(c, x - 260, 420, 520, 760, 90, seat); c.fillStyle = lg(c, x - 260, 0, x + 260, 0, [[0, 'rgba(255,255,255,0.12)'], [1, 'rgba(0,0,0,0.2)']]); rr(c, x - 260, 420, 520, 760, 90); c.fill(); fillRR(c, x - 120, 300, 240, 150, 50, shade(seat, -0.08)); }
    fillRR(c, 900, 640, 120, 500, 20, shade(seat, -0.25));
  },
  tvStudio(c, v) {
    const cols = { news: ['#173B6C', '#2E6BB4'], morning: ['#F7B267', '#F4845F'], late: ['#1B1340', '#4B2C83'], la: ['#0F7173', '#F0C808'], thanks: ['#5A2A27', '#E07A5F'] }[v] || ['#173B6C', '#2E6BB4'];
    c.fillStyle = lg(c, 0, Y0, 0, 800, [[0, cols[0]], [1, cols[1]]]); c.fillRect(X0, Y0, XW, 820 - Y0);
    if (v === 'late') { const r = rng(8); for (let i = 0; i < 14; i++) { fillRR(c, 80 + i * 130, 260 + r() * 200, 90, 600, 0, '#2A1F55'); for (let k = 0; k < 8; k++) fillRR(c, 96 + i * 130, 300 + r() * 160 + k * 50, 16, 16, 2, `rgba(255,220,130,${0.3 + r() * 0.6})`); } fillEll(c, 1500, 220, 70, 70, '#F6F1D3'); }
    else if (v === 'morning') { for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.0)'; c.beginPath(); c.moveTo(960, 900); c.arc(960, 900, 1800, Math.PI + i * 0.26, Math.PI + i * 0.26 + 0.26); c.fill(); } fillEll(c, 960, 860, 260, 260, '#FFE29A'); }
    else if (v === 'thanks') { for (let i = 0; i < 8; i++) fillRR(c, 80 + i * 230, 100, 160, 520, 80, `rgba(255,200,140,${0.1 + (i % 2) * 0.1})`); }
    else { for (let i = 0; i < 6; i++) fillRR(c, 120 + i * 300, 160, 240, 140, 10, 'rgba(255,255,255,0.12)'); }
    if (v === 'news') { fillRR(c, 560, 120, 800, 90, 14, '#C62828'); text(c, 'CHANNEL 6 NEWS', 960, 166, { size: 58, color: '#fff', font: 'Nunito', weight: 900 }); }
    if (v === 'la') { text(c, 'HELLO L.A.!', 960, 180, { size: 90, color: '#FFFFFF', font: 'Nunito', weight: 900, stroke: '#0F7173', sw: 12 }); }
    if (v === 'thanks') { text(c, 'THANKSGIVING SPECIAL', 960, 170, { size: 74, color: '#FFE0B2', font: 'Nunito', weight: 900, stroke: '#5A2A27', sw: 10 }); }
    ground(c, 800, v === 'late' ? '#2C2340' : '#3B3F4A', '#22252C');
    for (let i = 0; i < 7; i++) fillEll(c, 160 + i * 270, 820, 70, 14, 'rgba(255,255,255,0.08)');
  },
  plane(c) { c.fillStyle = '#E9E4DC'; c.fillRect(X0, Y0, XW, YH); fillRR(c, X0, Y0, XW, 120, 0, '#D2CBC0'); for (let i = 0; i < 3; i++) { fillRR(c, 220 + i * 560, 200, 220, 280, 90, '#BFD7EA'); fillRR(c, 240 + i * 560, 220, 180, 240, 80, '#7FB2DD'); cloud(c, 320 + i * 560, 360, 50, 'rgba(255,255,255,0.9)'); } ground(c, 760, '#5A4A6A', '#3E3350'); },
  gasStation(c, v) { sky(c, v === 'night' ? 'night' : 'day', 700); fillRR(c, 1100, 280, 760, 420, 0, '#EDE6D8'); fillRR(c, 1100, 250, 760, 60, 0, '#E53935'); text(c, 'GAS-N-GO', 1480, 282, { size: 46, color: '#fff', font: 'Nunito', weight: 900 }); fillRR(c, 1200, 400, 260, 300, 6, '#9FD3E6'); fillRR(c, 1520, 420, 260, 180, 6, '#9FD3E6'); fillRR(c, 40, 160, 980, 60, 8, '#C62828'); for (const x of [180, 820]) fillRR(c, x, 220, 40, 480, 6, '#D7D7D7'); for (const x of [330, 640]) { fillRR(c, x, 500, 110, 200, 12, '#F5F5F5'); fillRR(c, x + 15, 530, 80, 50, 6, '#263238'); } ground(c, 700, '#7A8088', '#5B6168'); if (v === 'night') grade(c, '#121836', 0.4); },
  street(c, v) { sky(c, v === 'fall' ? 'morning' : 'day', 620); for (let i = 0; i < 4; i++) { const x = -60 + i * 520; fillRR(c, x, 320, 420, 300, 0, ['#E8C39E', '#B8D8D8', '#F2D0A9', '#C5CAE9'][i]); fillPoly(c, [x - 30, 330, x + 450, 330, x + 210, 180], ['#8D6E63', '#5D6D7E', '#A1887F', '#78909C'][i]); fillRR(c, x + 170, 470, 80, 150, 4, '#6D4C41'); fillRR(c, x + 40, 400, 90, 80, 4, '#BBDEFB'); fillRR(c, x + 290, 400, 90, 80, 4, '#BBDEFB'); } ground(c, 620, v === 'fall' ? '#9CB86A' : '#7CB36B'); fillRR(c, X0, 700, XW, 220, 0, '#6E747C'); fillRR(c, X0, 690, XW, 14, 0, '#C9CDD2'); fillRR(c, X0, 910, XW, 14, 0, '#C9CDD2'); for (let i = 0; i < 12; i++) fillRR(c, X0 + i * 200, 800, 100, 10, 4, '#F5F5F5'); if (v === 'fall') { const r = rng(3); for (let i = 0; i < 80; i++) fillEll(c, X0 + r() * XW, 620 + r() * 70, 6, 4, ['#E65100', '#FFB300', '#BF360C'][i % 3]); } },
  park(c) { sky(c, 'day', 640); for (let i = 0; i < 6; i++) { fillRR(c, 80 + i * 330, 420, 26, 220, 6, '#6D4C41'); fillEll(c, 93 + i * 330, 400, 120, 110, ['#66BB6A', '#4CAF50', '#81C784'][i % 3]); } ground(c, 640, '#8BC34A', '#6E9E38'); fillEll(c, 1400, 860, 260, 50, '#E6C88E'); c.strokeStyle = '#E53935'; c.lineWidth = 14; c.beginPath(); c.moveTo(300, 860); c.lineTo(420, 560); c.lineTo(540, 860); c.stroke(); c.beginPath(); c.moveTo(700, 860); c.lineTo(820, 560); c.lineTo(940, 860); c.stroke(); line(c, 420, 560, 820, 560, '#E53935', 14); for (const x of [530, 710]) { line(c, x, 560, x, 760, '#555', 4); fillRR(c, x - 34, 756, 68, 14, 4, '#1E88E5'); } },
  daycare(c) { wallFloor(c, { wall: '#FFF1C9', floor: '#9CCC65', tiles: true, rug: [960, 930, 520, '#4FC3F7'] }); const L = 'ABCDEFGHIJ'; for (let i = 0; i < 10; i++) { fillRR(c, 160 + i * 165, 90, 120, 110, 10, ['#EF5350', '#FFCA28', '#42A5F5', '#66BB6A', '#AB47BC'][i % 5]); text(c, L[i], 220 + i * 165, 146, { size: 70, color: '#fff', font: 'Nunito', weight: 900 }); } for (let r2 = 0; r2 < 2; r2++) for (let i = 0; i < 6; i++) { fillRR(c, 1180 + i * 110, 360 + r2 * 200, 100, 180, 8, '#8D6E63'); fillRR(c, 1190 + i * 110, 372 + r2 * 200, 80, 150, 6, ['#FFCDD2', '#C8E6C9', '#BBDEFB', '#FFF9C4'][(i + r2) % 4]); } fillRR(c, 120, 600, 520, 30, 8, '#FF8A65'); for (const x of [150, 590]) fillRR(c, x, 620, 20, 140, 4, '#FF7043'); },
  cemetery(c) { sky(c, 'grey', 600); for (let i = 0; i < 5; i++) { fillRR(c, 100 + i * 420, 360, 24, 260, 6, '#5D4037'); fillEll(c, 112 + i * 420, 340, 110, 120, '#6E8B5E'); } ground(c, 600, '#87A96B', '#6B8F52'); for (let r2 = 0; r2 < 3; r2++) for (let i = 0; i < 9; i++) { const y = 650 + r2 * 120, x = 80 + i * 230 + (r2 % 2) * 110; headstone(c, x, y, 90 + r2 * 20, 120 + r2 * 26, ['#9AA3AA', '#A7AFB5', '#8E979E'][i % 3]); } },
  grave(c) { sky(c, 'grey', 560); for (let i = 0; i < 3; i++) { fillRR(c, 200 + i * 700, 300, 30, 280, 6, '#5D4037'); fillEll(c, 215 + i * 700, 290, 150, 140, '#6E8B5E'); } ground(c, 560, '#87A96B', '#6B8F52'); headstone(c, 360, 640, 120, 160); headstone(c, 1560, 640, 120, 160); headstone(c, 960, 900, 360, 460, '#A3ABB2', ['CODY HALE', 'PLOT 112']); },
  arena(c, v) {
    c.fillStyle = lg(c, 0, Y0, 0, 700, [[0, '#0B0A1E'], [1, '#2A1E5C']]); c.fillRect(X0, Y0, XW, YH);
    crowdRows(c, 380, 7, '#333', 12, true);
    for (let i = 0; i < 6; i++) spot(c, 200 + i * 300, -60, (i - 2.5) * 0.12, 1100, 160, 'rgba(180,200,255,0.10)');
    fillRR(c, 560, 40, 800, 320, 14, '#101425'); fillRR(c, 576, 56, 768, 288, 8, '#203A7A');
    text(c, "AMERICA'S BRIGHTEST", 960, 120, { size: 56, color: '#FFD54F', font: 'Nunito', weight: 900 });
    ground(c, 760, '#3B2F6B', '#1E1838'); fillRR(c, X0, 740, XW, 40, 0, '#FFD54F'); for (let i = 0; i < 30; i++) fillEll(c, X0 + i * 80, 760, 8, 8, i % 2 ? '#FFF59D' : '#FF8A65');
    if (v === 'quiet') grade(c, '#000000', 0.3);
  },
  backstage(c) { wallFloor(c, { wall: '#3B3F4A', floor: '#2A2D34', fy: 780 }); fillRR(c, 1260, 200, 300, 580, 8, '#5A606C'); fillRR(c, 1290, 230, 240, 520, 6, '#6E7582'); fillRR(c, 1340, 160, 140, 40, 6, '#2ECC71'); text(c, 'EXIT', 1410, 181, { size: 30, color: '#fff', font: 'Nunito', weight: 900 }); for (let i = 0; i < 5; i++) fillRR(c, X0, 300 + i * 40, 900, 8, 4, '#2A2D34'); },
  loadingDock(c, v) { sky(c, 'snow', 620); fillRR(c, 150, 160, 1620, 470, 0, '#5F6672'); for (const x of [300, 1000]) { fillRR(c, x, 260, 560, 370, 6, '#4A505B'); for (let y = 280; y < 630; y += 40) line(c, x + 10, y, x + 550, y, 'rgba(0,0,0,0.18)', 4); } fillEll(c, 960, 210, 40, 20, '#FFE7A0'); lampLight(c, 960, 230, 700, 'rgba(255,220,150,0.35)'); ground(c, 760, '#CFD8E6', '#AEB9CB'); fillRR(c, X0, 730, XW, 40, 0, '#9AA6B8'); fillRR(c, X0, 740, XW, 12, 0, '#E8EEF6'); },
  studioLot(c) { sky(c, 'night', 600); fillRR(c, 100, 200, 1720, 400, 0, '#3A3F52'); fillRR(c, 700, 140, 520, 90, 10, '#1F2433'); text(c, 'STUDIO B', 960, 186, { size: 54, color: '#F5D76E', font: 'Nunito', weight: 900 }); for (let i = 0; i < 8; i++) fillRR(c, 160 + i * 210, 300, 140, 90, 4, 'rgba(255,220,150,0.5)'); ground(c, 600, '#3D434D', '#262A31'); for (let i = 0; i < 8; i++) line(c, 100 + i * 250, 650, 40 + i * 300, YH, 'rgba(255,255,255,0.4)', 6); for (const x of [300, 1650]) { fillRR(c, x, 380, 16, 300, 4, '#555'); lampLight(c, x + 8, 380, 300, 'rgba(255,230,170,0.35)'); fillEll(c, x + 8, 376, 30, 12, '#FFE9A8'); } },
  truckCab(c, v) { BG.cab(c, (v || 'night') + ',#3A3F4A,#262A33'); },
  office(c) { wallFloor(c, { wall: '#D9DEE8', floor: '#6D7380', fy: 780 }); windowBox(c, 1200, 140, 560, 380, 'day', { trees: false }); fillRR(c, 1220, 380, 520, 140, 0, '#7E8CA8'); for (let i = 0; i < 6; i++) fillRR(c, 1230 + i * 86, 300 - i % 3 * 40, 70, 220, 0, '#93A3C2'); fillRR(c, 200, 600, 900, 40, 8, '#5D4037'); },
  party(c) { BG.kitchen(c, ''); const cols = ['#EF5350', '#42A5F5', '#FFCA28', '#66BB6A', '#AB47BC']; for (let i = 0; i < 16; i++) { const x = 60 + i * 120, y = 40 + Math.sin(i) * 20; fillPoly(c, [x, y, x + 60, y, x + 30, y + 60], cols[i % 5]); } line(c, 40, 40, 1900, 40, '#555', 3); text(c, 'HAPPY BIRTHDAY CODY', 960, 205, { size: 64, color: '#E91E63', font: 'Nunito', weight: 900, stroke: '#fff', sw: 10 }); },
  black(c) { c.fillStyle = '#05050A'; c.fillRect(X0, Y0, XW, YH); },
  title(c, v) { c.fillStyle = lg(c, 0, 0, W, H, v === 'warm' ? [[0, '#3B1E54'], [1, '#D46A6A']] : [[0, '#141B3A'], [1, '#4C3A8A']]); c.fillRect(X0, Y0, XW, YH); const r = rng(14); for (let i = 0; i < 40; i++) fillEll(c, X0 + r() * XW, Y0 + r() * YH, 2 + r() * 3, 2 + r() * 3, 'rgba(255,255,255,0.3)'); },
  internet(c) { c.fillStyle = lg(c, 0, 0, W, H, [[0, '#0F1C3F'], [1, '#1E3A6E']]); c.fillRect(X0, Y0, XW, YH); const r = rng(21); for (let i = 0; i < 26; i++) fillRR(c, X0 + r() * XW, Y0 + r() * YH, 120 + r() * 200, 60 + r() * 80, 14, `rgba(255,255,255,${0.04 + r() * 0.06})`); },
};

