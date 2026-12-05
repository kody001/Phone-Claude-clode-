// Three.js helpers for building the 3D sets (procedural textures, furniture, lights).
import * as THREE from 'three';

export const T = THREE;
let SEED = 1;
export const rnd = () => { SEED = (SEED * 16807) % 2147483647; return (SEED - 1) / 2147483646; };
export const reseed = (s) => { SEED = s; };

// ---------- procedural textures ----------
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, rx = 1, ry = 1, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function noise(g, w, h, a, n = 4000, sz = 2) {
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '0,0,0' : '255,255,255'},${a * rnd()})`; g.fillRect(rnd() * w, rnd() * h, sz, sz); }
}
export function woodTex(base = '#9a6a42', rx = 4, ry = 4, plank = 8) {
  const [c, g] = cv(1024, 1024);
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  const ph = 1024 / plank;
  for (let i = 0; i < plank; i++) {
    const off = rnd() * 1024;
    const k = 0.85 + rnd() * 0.3;
    g.fillStyle = `rgba(${rnd() < 0.5 ? '0,0,0' : '255,255,255'},${0.05 + rnd() * 0.08})`;
    g.fillRect(0, i * ph, 1024, ph);
    for (let j = 0; j < 30; j++) { g.strokeStyle = `rgba(60,30,10,${0.05 + rnd() * 0.08})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); const y = i * ph + rnd() * ph; g.moveTo(0, y); g.bezierCurveTo(300, y + (rnd() - 0.5) * 10, 700, y + (rnd() - 0.5) * 10, 1024, y); g.stroke(); }
    g.fillStyle = 'rgba(30,15,5,0.55)'; g.fillRect(0, i * ph, 1024, 2);
    g.fillRect((off + (i % 2) * 512) % 1024, i * ph, 2, ph);
    void k;
  }
  noise(g, 1024, 1024, 0.05);
  return tex(c, rx, ry);
}
export function tileTex(a = '#e8e4da', b = '#d6d0c4', n = 8, rx = 4, ry = 4, grout = 'rgba(80,70,60,0.35)', checker = true) {
  const [c, g] = cv(1024, 1024);
  const s = 1024 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = checker && (i + j) % 2 ? b : a; g.fillRect(i * s, j * s, s, s);
    g.fillStyle = `rgba(${rnd() < 0.5 ? '0,0,0' : '255,255,255'},${rnd() * 0.05})`; g.fillRect(i * s, j * s, s, s);
  }
  g.strokeStyle = grout; g.lineWidth = 3;
  for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 1024); g.moveTo(0, i * s); g.lineTo(1024, i * s); g.stroke(); }
  noise(g, 1024, 1024, 0.04);
  return tex(c, rx, ry);
}
export function plasterTex(base = '#e9e2d6', rx = 2, ry = 2) {
  const [c, g] = cv(512, 512); g.fillStyle = base; g.fillRect(0, 0, 512, 512); noise(g, 512, 512, 0.035, 9000, 3);
  return tex(c, rx, ry);
}
export function stripeTex(a, b, n = 16, rx = 2, ry = 1) {
  const [c, g] = cv(512, 512);
  for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect((i * 512) / n, 0, 512 / n + 1, 512); }
  noise(g, 512, 512, 0.03);
  return tex(c, rx, ry);
}
export function damaskTex(a = '#5a1a22', b = '#6e2530', rx = 3, ry = 2) {
  const [c, g] = cv(512, 512); g.fillStyle = a; g.fillRect(0, 0, 512, 512);
  g.fillStyle = b;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const x = i * 128 + (j % 2) * 64 + 64, y = j * 128 + 64;
    g.beginPath(); g.ellipse(x, y, 22, 40, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(x, y - 46, 8, 14, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y + 46, 8, 14, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(x - 30, y, 14, 8, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + 30, y, 14, 8, 0, 0, 7); g.fill();
  }
  noise(g, 512, 512, 0.03);
  return tex(c, rx, ry);
}
export function marbleTex(base = '#efeae4', vein = 'rgba(120,110,100,0.25)', rx = 2, ry = 2, tiles = 4) {
  const [c, g] = cv(1024, 1024); g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 40; k++) { g.strokeStyle = vein; g.lineWidth = 0.5 + rnd() * 2.5; g.beginPath(); let x = rnd() * 1024, y = rnd() * 1024; g.moveTo(x, y); for (let s = 0; s < 12; s++) { x += (rnd() - 0.3) * 90; y += (rnd() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); }
  g.strokeStyle = 'rgba(90,80,70,0.35)'; g.lineWidth = 2; const s = 1024 / tiles;
  for (let i = 0; i <= tiles; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 1024); g.moveTo(0, i * s); g.lineTo(1024, i * s); g.stroke(); }
  return tex(c, rx, ry);
}
export function carpetTex(base = '#6b1f26', rx = 4, ry = 4, pattern = true) {
  const [c, g] = cv(512, 512); g.fillStyle = base; g.fillRect(0, 0, 512, 512); noise(g, 512, 512, 0.08, 20000, 2);
  if (pattern) { g.strokeStyle = 'rgba(230,190,110,0.25)'; g.lineWidth = 4; g.strokeRect(30, 30, 452, 452); g.strokeRect(60, 60, 392, 392); }
  return tex(c, rx, ry);
}
export function asphaltTex(rx = 8, ry = 8, wet = true) {
  const [c, g] = cv(1024, 1024); g.fillStyle = '#2b2c30'; g.fillRect(0, 0, 1024, 1024); noise(g, 1024, 1024, 0.18, 60000, 2);
  if (wet) for (let i = 0; i < 25; i++) { g.fillStyle = 'rgba(10,10,14,0.35)'; g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 40 + rnd() * 120, 20 + rnd() * 50, rnd() * 3, 0, 7); g.fill(); }
  return tex(c, rx, ry);
}
export function brickTex(base = '#8a4a36', rx = 4, ry = 4) {
  const [c, g] = cv(512, 512); g.fillStyle = '#b9ab9a'; g.fillRect(0, 0, 512, 512);
  const bh = 32, bw = 96;
  for (let j = 0; j < 512 / bh; j++) for (let i = -1; i < 512 / bw + 1; i++) {
    const x = i * bw + (j % 2) * bw / 2, y = j * bh;
    const k = (rnd() - 0.5) * 30; const [r, gg, b] = [138 + k, 74 + k * 0.6, 54 + k * 0.4];
    g.fillStyle = `rgb(${r},${gg},${b})`; g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
  }
  noise(g, 512, 512, 0.06, 8000, 2);
  void base;
  return tex(c, rx, ry);
}
export function stoneTex(base = '#9a958c', rx = 2, ry = 2) {
  const [c, g] = cv(512, 512); g.fillStyle = base; g.fillRect(0, 0, 512, 512); noise(g, 512, 512, 0.15, 30000, 3);
  return tex(c, rx, ry);
}
export function textTex(lines, opts = {}) {
  const w = opts.w || 1024, h = opts.h || 512;
  const [c, g] = cv(w, h);
  g.fillStyle = opts.bg || '#222'; g.fillRect(0, 0, w, h);
  if (opts.draw) opts.draw(g, w, h);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => {
    g.font = l.font || `bold ${l.size || 80}px Arial`;
    g.fillStyle = l.color || '#fff';
    if (l.glow) { g.shadowColor = l.glow; g.shadowBlur = 30; }
    g.fillText(l.text, l.x ?? w / 2, l.y ?? h / 2);
    g.shadowBlur = 0;
  });
  return tex(c, 1, 1);
}
export function posterTex(seed, w = 256, h = 360) {
  const [c, g] = cv(w, h);
  const hues = [[30, 80, 140], [200, 60, 50], [240, 190, 60], [60, 140, 90], [120, 60, 160], [20, 20, 30]];
  const a = hues[seed % hues.length], b = hues[(seed * 3 + 1) % hues.length];
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, `rgb(${a})`); gr.addColorStop(1, `rgb(${b})`);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.arc(w / 2, h * 0.42, w * 0.25, 0, 7); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(w * 0.15, h * 0.78, w * 0.7, h * 0.06); g.fillRect(w * 0.25, h * 0.88, w * 0.5, h * 0.04);
  return tex(c, 1, 1);
}
export function skyTex(top, mid, bot, stars = false, city = false) {
  const [c, g] = cv(1024, 512);
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bot);
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  if (stars) for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * 0.7})`; g.fillRect(rnd() * 1024, rnd() * 300, 2, 2); }
  if (city) {
    for (let i = 0; i < 40; i++) { const w = 20 + rnd() * 50, h = 40 + rnd() * 160, x = rnd() * 1024; g.fillStyle = 'rgba(15,18,30,0.9)'; g.fillRect(x, 512 - h, w, h); for (let k = 0; k < 10; k++) { g.fillStyle = `rgba(255,${190 + rnd() * 50},120,${rnd() * 0.8})`; g.fillRect(x + 3 + rnd() * (w - 6), 512 - h + 4 + rnd() * (h - 8), 3, 4); } }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------- materials ----------
export const M = (color, rough = 0.6, metal = 0, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: rough, metalness: metal }, extra));
export const MT = (map, rough = 0.6, metal = 0, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ map, roughness: rough, metalness: metal }, extra));
export const EM = (color, intensity = 1) => new THREE.MeshStandardMaterial({ color: '#000', emissive: color, emissiveIntensity: intensity, roughness: 1 });
export const GLASS = () => new THREE.MeshPhysicalMaterial({ color: '#cfe6f0', roughness: 0.05, metalness: 0, transmission: 0.0, transparent: true, opacity: 0.25, envMapIntensity: 1.5 });

// ---------- geometry ----------
export function box(parent, w, h, d, mat, x = 0, y = 0, z = 0, opt = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y + (opt.center ? 0 : h / 2), z);
  if (opt.ry) m.rotation.y = opt.ry;
  if (opt.rx) m.rotation.x = opt.rx;
  if (opt.rz) m.rotation.z = opt.rz;
  m.castShadow = opt.cast !== false; m.receiveShadow = true;
  if (opt.fg) m.userData.fg = true;
  if (opt.name) m.name = opt.name;
  parent.add(m); return m;
}
export function rbox(parent, w, h, d, r, mat, x = 0, y = 0, z = 0, opt = {}) {
  // rounded box via extrude
  const s = new THREE.Shape();
  const W = w / 2, H = h / 2; r = Math.min(r, W, H);
  s.moveTo(-W + r, -H); s.lineTo(W - r, -H); s.quadraticCurveTo(W, -H, W, -H + r); s.lineTo(W, H - r); s.quadraticCurveTo(W, H, W - r, H); s.lineTo(-W + r, H); s.quadraticCurveTo(-W, H, -W, H - r); s.lineTo(-W, -H + r); s.quadraticCurveTo(-W, -H, -W + r, -H);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - r * 0.8, bevelEnabled: true, bevelSize: r * 0.4, bevelThickness: r * 0.4, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, -(d - r * 0.8) / 2);
  const m = new THREE.Mesh(g, mat); m.position.set(x, y + h / 2, z);
  if (opt.ry) m.rotation.y = opt.ry; if (opt.rx) m.rotation.x = opt.rx;
  m.castShadow = true; m.receiveShadow = true; if (opt.fg) m.userData.fg = true;
  parent.add(m); return m;
}
export function cyl(parent, rt, rb, h, mat, x = 0, y = 0, z = 0, opt = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, opt.seg || 24, 1, !!opt.open), mat);
  m.position.set(x, y + h / 2, z); m.castShadow = opt.cast !== false; m.receiveShadow = true;
  if (opt.rx) m.rotation.x = opt.rx; if (opt.rz) m.rotation.z = opt.rz; if (opt.ry) m.rotation.y = opt.ry;
  if (opt.fg) m.userData.fg = true;
  parent.add(m); return m;
}
export function sph(parent, r, mat, x, y, z, sx = 1, sy = 1, sz = 1, opt = {}) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mat);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = opt.cast !== false; m.receiveShadow = true; if (opt.fg) m.userData.fg = true;
  parent.add(m); return m;
}
export function plane(parent, w, h, mat, x, y, z, rx = 0, ry = 0, opt = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = opt.receive !== false; m.castShadow = !!opt.cast;
  if (opt.fg) m.userData.fg = true;
  parent.add(m); return m;
}
export function torus(parent, r, t, mat, x, y, z, rx = 0, ry = 0, arc = Math.PI * 2) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 12, 40, arc), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.castShadow = true; parent.add(m); return m;
}

// room shell: floor at y=0, spans x[-w/2,w/2], z[-d/2,d/2]
export function room(parent, w, d, h, floorMat, wallMat, ceilMat, opt = {}) {
  const g = new THREE.Group(); parent.add(g);
  plane(g, w, d, floorMat, 0, 0, 0, -Math.PI / 2);
  if (ceilMat) plane(g, w, d, ceilMat, 0, h, 0, Math.PI / 2);
  const walls = opt.walls || ['n', 's', 'e', 'w'];
  const wm = (k) => (opt.wallMats && opt.wallMats[k]) || wallMat;
  if (walls.includes('n')) plane(g, w, h, wm('n'), 0, h / 2, -d / 2, 0, 0);
  if (walls.includes('s')) plane(g, w, h, wm('s'), 0, h / 2, d / 2, 0, Math.PI);
  if (walls.includes('w')) plane(g, d, h, wm('w'), -w / 2, h / 2, 0, 0, Math.PI / 2);
  if (walls.includes('e')) plane(g, d, h, wm('e'), w / 2, h / 2, 0, 0, -Math.PI / 2);
  if (opt.base) { // baseboards
    const bm = M(opt.base, 0.5);
    box(g, w, 0.12, 0.03, bm, 0, 0, -d / 2 + 0.015, { cast: false });
    box(g, 0.03, 0.12, d, bm, -w / 2 + 0.015, 0, 0, { cast: false });
    box(g, 0.03, 0.12, d, bm, w / 2 - 0.015, 0, 0, { cast: false });
  }
  return g;
}

// window: bright pane + frame on a wall facing +z (rotate group for other walls)
export function windowPane(parent, w, h, x, y, z, ry, skyMat, frameColor = '#f4f1ea', mullions = 2) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  plane(g, w, h, skyMat, 0, 0, 0.005, 0, 0, { receive: false });
  const fm = M(frameColor, 0.5);
  box(g, w + 0.12, 0.08, 0.08, fm, 0, h / 2, 0.03, { center: true }); box(g, w + 0.12, 0.08, 0.08, fm, 0, -h / 2, 0.03, { center: true });
  box(g, 0.08, h, 0.08, fm, -w / 2, 0, 0.03, { center: true }); box(g, 0.08, h, 0.08, fm, w / 2, 0, 0.03, { center: true });
  for (let i = 1; i < mullions; i++) box(g, 0.05, h, 0.05, fm, -w / 2 + (i * w) / mullions, 0, 0.03, { center: true });
  box(g, w, 0.05, 0.05, fm, 0, 0, 0.03, { center: true });
  box(g, w + 0.2, 0.05, 0.18, fm, 0, -h / 2 - 0.03, 0.08, { center: true });
  return g;
}
export function door(parent, x, z, ry, color = '#7a5236', w = 0.95, h = 2.1, opt = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  const fm = M(opt.frame || '#efe9df', 0.5);
  box(g, w + 0.16, 0.1, 0.12, fm, 0, h, 0.0); box(g, 0.08, h, 0.12, fm, -w / 2 - 0.04, 0, 0); box(g, 0.08, h, 0.12, fm, w / 2 + 0.04, 0, 0);
  const dm = M(color, 0.45);
  const d = box(g, w, h, 0.05, dm, 0, 0, 0.0);
  if (opt.window) { plane(g, w * 0.35, h * 0.3, opt.windowMat || M('#b9d3e0', 0.1, 0, { emissive: '#8fb3c8', emissiveIntensity: 0.4 }), 0, h * 0.72, 0.03); }
  if (opt.panels !== false) { for (const yy of [0.35, 1.3]) box(g, w * 0.7, 0.55, 0.02, M(color, 0.4), 0, yy, 0.03); }
  sph(g, 0.035, M('#d4b25a', 0.25, 0.9), w * 0.38, 1.0, 0.06);
  return g;
}
export function locker(parent, x, z, ry, color = '#2f7d86', n = 6) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  const m = M(color, 0.35, 0.55);
  const w = 0.38;
  for (let i = 0; i < n; i++) {
    const lx = (i - (n - 1) / 2) * w;
    box(g, w - 0.015, 1.85, 0.45, m, lx, 0.08, 0);
    for (let k = 0; k < 4; k++) box(g, w * 0.5, 0.012, 0.01, M('#1a3c40', 0.6, 0.3), lx, 1.6 + k * 0.035, 0.23, { cast: false });
    box(g, 0.025, 0.12, 0.03, M('#cfcfcf', 0.3, 0.9), lx + w * 0.3, 1.0, 0.235, { cast: false });
    for (let k = 0; k < 4; k++) box(g, w * 0.5, 0.012, 0.01, M('#1a3c40', 0.6, 0.3), lx, 0.35 + k * 0.035, 0.23, { cast: false });
  }
  box(g, n * w, 0.08, 0.47, M('#2a2a2a', 0.6), 0, 0, 0);
  return g;
}
export function desk(parent, x, z, ry, top = '#c9a77c', leg = '#5a5f66', w = 0.75, d = 0.55, h = 0.74) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  box(g, w, 0.04, d, M(top, 0.5), 0, h - 0.04, 0);
  const lm = M(leg, 0.4, 0.7);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(g, 0.015, 0.015, h - 0.04, lm, a * (w / 2 - 0.04), 0, b * (d / 2 - 0.04), { seg: 8 });
  return g;
}
export function chair(parent, x, z, ry, seat = '#2c5a8a', leg = '#5a5f66', opt = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  const sm = M(seat, 0.5);
  box(g, 0.42, 0.04, 0.42, sm, 0, 0.44, 0);
  box(g, 0.42, opt.tall ? 0.75 : 0.42, 0.04, sm, 0, 0.48, -0.2);
  const lm = M(leg, 0.4, 0.7);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(g, 0.012, 0.012, 0.44, lm, a * 0.18, 0, b * 0.18, { seg: 6 });
  return g;
}
export function bookshelf(parent, x, z, ry, w = 1.6, h = 2.2, wood = '#5b3a22', rows = 5, seed = 3) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  const wm = M(wood, 0.55);
  box(g, w, h, 0.04, wm, 0, 0, -0.17);
  box(g, 0.04, h, 0.36, wm, -w / 2, 0, 0); box(g, 0.04, h, 0.36, wm, w / 2, 0, 0);
  const cols = ['#8a2b2b', '#2b4a8a', '#2f6b3a', '#c9a23a', '#5b2b6b', '#d9d2c0', '#2a2a2a', '#b85a2a'];
  reseed(seed * 1000 + 7);
  for (let r = 0; r < rows; r++) {
    const y = (r * h) / rows;
    box(g, w, 0.03, 0.36, wm, 0, y, 0);
    let bx = -w / 2 + 0.04;
    while (bx < w / 2 - 0.08) {
      const bw = 0.025 + rnd() * 0.04, bh = (h / rows) * (0.6 + rnd() * 0.3);
      if (rnd() < 0.08) { bx += 0.1; continue; }
      box(g, bw, bh, 0.24, M(cols[Math.floor(rnd() * cols.length)], 0.7), bx + bw / 2, y + 0.03, 0.02, { cast: false });
      bx += bw + 0.004;
    }
  }
  box(g, w, 0.04, 0.36, wm, 0, h - 0.02, 0);
  return g;
}
export function plant(parent, x, z, s = 1, pot = '#c8b8a0') {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  cyl(g, 0.18, 0.13, 0.35, M(pot, 0.6), 0, 0, 0);
  const lm = M('#3f7a3a', 0.6);
  reseed(Math.floor(x * 100 + z * 37) + 99);
  for (let i = 0; i < 9; i++) sph(g, 0.16 + rnd() * 0.1, lm, (rnd() - 0.5) * 0.35, 0.55 + rnd() * 0.55, (rnd() - 0.5) * 0.35, 1, 1.2, 1);
  return g;
}
export function sofa(parent, x, z, ry, color = '#7a8a9a', w = 2.0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  const m = M(color, 0.85);
  rbox(g, w, 0.42, 0.9, 0.08, m, 0, 0.0, 0);
  rbox(g, w, 0.5, 0.22, 0.08, m, 0, 0.4, -0.36);
  rbox(g, 0.22, 0.6, 0.9, 0.08, m, -w / 2 + 0.11, 0.0, 0); rbox(g, 0.22, 0.6, 0.9, 0.08, m, w / 2 - 0.11, 0.0, 0);
  for (let i = 0; i < 2; i++) rbox(g, w / 2 - 0.25, 0.14, 0.62, 0.06, M(color, 0.9), (i - 0.5) * (w / 2 - 0.2), 0.42, 0.06);
  return g;
}
export function bed(parent, x, z, ry, sheet = '#3a5fa0', wood = '#8a6040') {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  box(g, 1.5, 0.35, 2.1, M(wood, 0.6), 0, 0, 0);
  box(g, 1.5, 1.0, 0.08, M(wood, 0.6), 0, 0, -1.05);
  rbox(g, 1.44, 0.22, 2.0, 0.05, M('#f3f0ea', 0.9), 0, 0.35, 0.02);
  rbox(g, 1.5, 0.12, 1.45, 0.05, M(sheet, 0.85), 0, 0.52, 0.32);
  rbox(g, 0.55, 0.14, 0.35, 0.06, M('#ffffff', 0.9), -0.36, 0.57, -0.75); rbox(g, 0.55, 0.14, 0.35, 0.06, M('#ffffff', 0.9), 0.36, 0.57, -0.75);
  return g;
}
export function lamp(parent, x, y, z, color = '#ffd9a0', intensity = 6, dist = 8, shade = true, shadow = false) {
  const l = new THREE.PointLight(color, intensity, dist, 1.6); l.position.set(x, y, z); l.castShadow = shadow;
  if (shadow) { l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.002; l.shadow.radius = 6; }
  parent.add(l);
  if (shade) sph(parent, 0.06, EM(color, 3), x, y, z, 1, 1, 1, { cast: false });
  return l;
}
export function tableLamp(parent, x, y, z, color = '#ffd29a') {
  cyl(parent, 0.06, 0.1, 0.04, M('#2a2a2a', 0.4, 0.6), x, y, z);
  cyl(parent, 0.012, 0.012, 0.32, M('#c9a24a', 0.3, 0.9), x, y, z);
  cyl(parent, 0.1, 0.17, 0.2, M('#f4e6cc', 0.9, 0, { emissive: color, emissiveIntensity: 0.9, side: THREE.DoubleSide }), x, y + 0.3, z, { open: true, cast: false });
  return lamp(parent, x, y + 0.36, z, color, 2.2, 5, false);
}
export function ceilPanel(parent, x, y, z, w = 1.2, d = 0.6, color = '#fff6e8', intensity = 3) {
  plane(parent, w, d, EM(color, 2.2), x, y - 0.01, z, Math.PI / 2);
  const l = new THREE.RectAreaLight ? null : null; void l;
  const pl = new THREE.PointLight(color, intensity, 7, 1.6); pl.position.set(x, y - 0.3, z); parent.add(pl);
  return pl;
}
export function frame(parent, w, h, x, y, z, ry, artMat, frameColor = '#c9a24a') {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  box(g, w + 0.12, h + 0.12, 0.04, M(frameColor, 0.3, 0.8), 0, 0, 0, { center: true });
  plane(g, w, h, artMat, 0, 0, 0.025);
  return g;
}
export function chandelier(parent, x, y, z, r = 0.6, color = '#ffd9a0', lights = 6, intensity = 4) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const gm = M('#d8b860', 0.25, 0.95);
  cyl(g, 0.01, 0.01, 0.8, gm, 0, 0, 0);
  torus(g, r, 0.025, gm, 0, 0, 0, Math.PI / 2);
  torus(g, r * 0.6, 0.02, gm, 0, -0.18, 0, Math.PI / 2);
  for (let i = 0; i < lights; i++) {
    const a = (i / lights) * Math.PI * 2;
    cyl(g, 0.015, 0.015, 0.12, M('#f5efe0', 0.5), Math.cos(a) * r, 0, Math.sin(a) * r);
    sph(g, 0.045, EM(color, 4), Math.cos(a) * r, 0.17, Math.sin(a) * r, 1, 1.4, 1, { cast: false });
  }
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; sph(g, 0.025, new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0, metalness: 0.1, transparent: true, opacity: 0.7 }), Math.cos(a) * r * 0.8, -0.12, Math.sin(a) * r * 0.8, 1, 2, 1, { cast: false }); }
  const l = new THREE.PointLight(color, intensity, 14, 1.4); l.position.set(0, 0.1, 0); g.add(l);
  return g;
}
export function candle(parent, x, y, z) {
  cyl(parent, 0.035, 0.035, 0.08, M('#c9a24a', 0.3, 0.9), x, y, z);
  cyl(parent, 0.018, 0.018, 0.22, M('#f6efe2', 0.6), x, y + 0.08, z, { cast: false });
  sph(parent, 0.014, EM('#ffc070', 6), x, y + 0.32, z, 1, 1.8, 1, { cast: false });
}
export function tree(parent, x, z, s = 1, leaf = '#3c6e35') {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  cyl(g, 0.12, 0.18, 2.2, M('#5a4030', 0.9), 0, 0, 0);
  reseed(Math.floor(x * 13 + z * 7) + 5);
  for (let i = 0; i < 8; i++) sph(g, 0.8 + rnd() * 0.5, M(leaf, 0.85), (rnd() - 0.5) * 1.6, 2.6 + rnd() * 1.4, (rnd() - 0.5) * 1.6);
  return g;
}
export function bush(parent, x, z, s = 1, leaf = '#3c6e35') {
  reseed(Math.floor(x * 31 + z * 17) + 3);
  for (let i = 0; i < 4; i++) sph(parent, 0.45 * s, M(leaf, 0.85), x + (rnd() - 0.5) * s, 0.35 * s, z + (rnd() - 0.5) * s * 0.6, 1, 0.8, 1);
}
// little low-poly hatchback (the rusty Honda). front faces +x.
export function car(parent, x, z, ry, color = '#8c9aa6', opt = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  const body = M(color, 0.35, 0.5, { envMapIntensity: 1.2 });
  const dark = M('#151719', 0.4, 0.3);
  const glass = new THREE.MeshPhysicalMaterial({ color: '#1d2a33', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.75, envMapIntensity: 2 });
  rbox(g, 4.0, 0.65, 1.7, 0.18, body, 0, 0.32, 0, { fg: opt.fgBody });
  // cabin
  const cab = new THREE.Shape();
  cab.moveTo(-1.85, 0); cab.lineTo(-1.6, 0.62); cab.lineTo(0.35, 0.62); cab.lineTo(1.05, 0); cab.lineTo(-1.85, 0);
  const cg = new THREE.ExtrudeGeometry(cab, { depth: 1.5, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05 });
  cg.translate(0, 0, -0.75);
  const cm = new THREE.Mesh(cg, glass); cm.position.set(0, 0.95, 0); g.add(cm);
  // roof
  box(g, 1.95, 0.07, 1.55, body, -0.62, 1.56, 0);
  // pillars
  for (const s of [-1, 1]) { box(g, 0.08, 0.62, 0.06, body, -1.7, 0.95, s * 0.76); box(g, 0.08, 0.62, 0.06, body, -0.35, 0.95, s * 0.76); }
  // wheels
  for (const [a, b] of [[1.25, 0.8], [1.25, -0.8], [-1.3, 0.8], [-1.3, -0.8]]) {
    const w = cyl(g, 0.34, 0.34, 0.24, dark, a, 0.34, b, { rx: Math.PI / 2 }); w.position.y = 0.34;
    const hub = cyl(g, 0.17, 0.17, 0.25, M('#9aa0a6', 0.3, 0.9), a, 0.34, b, { rx: Math.PI / 2 }); hub.position.y = 0.34;
  }
  // lights
  for (const s of [-1, 1]) { box(g, 0.05, 0.14, 0.32, EM(opt.headlights ? '#fff4d0' : '#e8e4d0', opt.headlights ? 4 : 0.6), 2.0, 0.72, s * 0.58, { cast: false }); box(g, 0.05, 0.14, 0.3, EM('#ff2a2a', opt.tail ? 3 : 0.8), -2.0, 0.75, s * 0.6, { cast: false }); }
  // rust spots
  if (opt.rust) { const rm = M('#7a4a2a', 0.9); for (const [a, b, c] of [[1.4, 0.55, 0.86], [-0.6, 0.45, 0.86], [0.9, 0.85, -0.86], [-1.5, 0.6, -0.86]]) box(g, 0.25, 0.14, 0.01, rm, a, b, c, { cast: false }); }
  box(g, 0.08, 0.25, 1.6, dark, 2.02, 0.35, 0); box(g, 0.08, 0.25, 1.6, dark, -2.02, 0.35, 0);
  if (opt.headlights) { const sl = new THREE.SpotLight('#fff1d0', 30, 25, 0.5, 0.6, 1.2); sl.position.set(2.1, 0.75, 0); sl.target.position.set(10, 0, 0); g.add(sl); g.add(sl.target); }
  return g;
}
export function person3d(parent, x, z, color = '#333', h = 1.7) { // blurry crowd filler silhouettes
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  cyl(g, 0.2, 0.17, h * 0.55, M(color, 0.8), 0, h * 0.25, 0);
  cyl(g, 0.08, 0.08, h * 0.3, M('#222', 0.8), -0.08, 0, 0); cyl(g, 0.08, 0.08, h * 0.3, M('#222', 0.8), 0.08, 0, 0);
  sph(g, 0.14, M('#f0ddd0', 0.7), 0, h * 0.88, 0);
  return g;
}
