// Helpers for building procedural 3D environments with three.js
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export { THREE };

let SEED = 1;
export function setSeed(s) { SEED = s; }
export function rnd() {
  SEED = (SEED * 16807) % 2147483647;
  return (SEED - 1) / 2147483646;
}
export const rr = (a, b) => a + (b - a) * rnd();
export const pick = (arr) => arr[Math.floor(rnd() * arr.length)];

// ---------------- textures ----------------
function canvasTex(w, h, draw, { repeat = [1, 1], srgb = true } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function noise(g, w, h, amt, n = 4000, size = 2) {
  for (let i = 0; i < n; i++) {
    const v = rnd() > 0.5 ? 255 : 0;
    g.fillStyle = `rgba(${v},${v},${v},${amt * rnd()})`;
    g.fillRect(rnd() * w, rnd() * h, size, size);
  }
}
function hexA(hex, a) {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
function shadeHex(hex, amt) {
  const n = parseInt(hex.replace('#', ''), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = (v) => Math.max(0, Math.min(255, Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt))));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}

export const tex = {
  wood(base = '#b07a4e', repeat = [4, 4], planks = 8) {
    return canvasTex(1024, 1024, (g, w, h) => {
      const ph = h / planks;
      for (let r = 0; r < planks; r++) {
        let x = -rnd() * 400;
        while (x < w) {
          const len = rr(300, 600);
          g.fillStyle = shadeHex(base, rr(-0.12, 0.1));
          g.fillRect(x, r * ph, len, ph);
          // grain
          g.strokeStyle = 'rgba(60,30,10,0.10)';
          g.lineWidth = 1.5;
          for (let k = 0; k < 7; k++) {
            g.beginPath();
            const y0 = r * ph + rnd() * ph;
            g.moveTo(x, y0);
            g.bezierCurveTo(x + len * 0.3, y0 + rr(-6, 6), x + len * 0.6, y0 + rr(-6, 6), x + len, y0 + rr(-4, 4));
            g.stroke();
          }
          g.fillStyle = 'rgba(30,15,5,0.45)';
          g.fillRect(x, r * ph, 2, ph);
          x += len;
        }
        g.fillStyle = 'rgba(30,15,5,0.45)';
        g.fillRect(0, r * ph, w, 2);
      }
      noise(g, w, h, 0.05);
    }, { repeat });
  },
  tiles(base = '#d9d6cf', grout = '#b9b4ab', n = 4, repeat = [10, 10], vary = 0.05) {
    return canvasTex(512, 512, (g, w, h) => {
      const s = w / n;
      g.fillStyle = grout;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        g.fillStyle = shadeHex(base, rr(-vary, vary));
        g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
      }
      noise(g, w, h, 0.04);
    }, { repeat });
  },
  plain(base = '#eeeeee', amt = 0.04, repeat = [2, 2]) {
    return canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = base;
      g.fillRect(0, 0, w, h);
      noise(g, w, h, amt, 3000, 2);
    }, { repeat });
  },
  fabric(base = '#5a7bb5', repeat = [2, 2]) {
    return canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = base;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(255,255,255,0.05)';
      for (let i = 0; i < w; i += 3) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); }
      g.strokeStyle = 'rgba(0,0,0,0.05)';
      for (let i = 0; i < h; i += 3) { g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
      noise(g, w, h, 0.05);
    }, { repeat });
  },
  brick(base = '#9c4f37', mortar = '#d8cbbb', repeat = [3, 3]) {
    return canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = mortar;
      g.fillRect(0, 0, w, h);
      const bh = 32, bw = 96;
      for (let r = 0; r < h / bh; r++) {
        const off = r % 2 ? bw / 2 : 0;
        for (let x = -bw; x < w + bw; x += bw) {
          g.fillStyle = shadeHex(base, rr(-0.18, 0.12));
          g.fillRect(x + off + 3, r * bh + 3, bw - 6, bh - 6);
        }
      }
      noise(g, w, h, 0.08, 6000);
    }, { repeat });
  },
  check(a = '#c8302e', b = '#fbf6ec', n = 8, repeat = [1, 1]) {
    return canvasTex(256, 256, (g, w, h) => {
      const s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        g.fillStyle = (i + j) % 2 ? a : b;
        g.fillRect(i * s, j * s, s, s);
      }
      g.fillStyle = hexA(a, 0.35);
      for (let i = 0; i < n; i += 2) { g.fillRect(i * s, 0, s, h); }
      noise(g, w, h, 0.05);
    }, { repeat });
  },
  windows(seed = 1, lit = 0.4, cols = 6, rows = 12, facade = '#2a2f3d', warm = true) {
    setSeed(seed * 7919 + 13);
    const draw = (emissive) => (g, w, h) => {
      g.fillStyle = emissive ? '#000' : facade;
      g.fillRect(0, 0, w, h);
      const cw = w / cols, rh = h / rows;
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const on = rnd() < lit;
        const col = on ? (warm ? pick(['#ffd590', '#ffe2a8', '#fff0c8', '#ffc870', '#cfe6ff']) : pick(['#cfe6ff', '#e6f1ff'])) : (emissive ? '#000' : '#151925');
        g.fillStyle = col;
        g.fillRect(i * cw + cw * 0.2, j * rh + rh * 0.22, cw * 0.6, rh * 0.56);
      }
    };
    const s0 = SEED;
    const map = canvasTex(256, 512, draw(false));
    setSeed(seed * 7919 + 13);
    const em = canvasTex(256, 512, draw(true));
    return { map, em };
  },
  text(lines, { w = 1024, h = 256, bg = '#222', fg = '#ffd23f', font = 'bold 120px sans-serif', align = 'center', pad = 40 } = {}) {
    return canvasTex(w, h, (g) => {
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      g.fillStyle = fg;
      g.font = font;
      g.textBaseline = 'middle';
      g.textAlign = align;
      const arr = Array.isArray(lines) ? lines : [lines];
      arr.forEach((l, i) => {
        const y = (h / (arr.length + 1)) * (i + 1);
        g.fillText(l, align === 'center' ? w / 2 : pad, y);
      });
    });
  },
  board(rows) {
    // flight information display
    return canvasTex(1024, 640, (g, w, h) => {
      g.fillStyle = '#0d1424';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffd23f';
      g.font = 'bold 54px sans-serif';
      g.fillText('ARRIVALS', 30, 70);
      g.font = 'bold 34px monospace';
      rows.forEach((r, i) => {
        const y = 140 + i * 62;
        g.fillStyle = i % 2 ? '#141d33' : '#101828';
        g.fillRect(0, y - 40, w, 60);
        g.fillStyle = '#e8eefc';
        g.fillText(r[0], 30, y);
        g.fillText(r[1], 230, y);
        g.fillStyle = r[3] === 'LANDED' ? '#5ee07a' : '#ffd23f';
        g.fillText(r[2], 620, y);
        g.fillText(r[3], 780, y);
      });
    });
  },
  poster(seed, palette) {
    setSeed(seed * 101 + 7);
    return canvasTex(256, 360, (g, w, h) => {
      const p = palette || pick([['#f25f5c', '#ffe066', '#247ba0'], ['#2b2d42', '#ef233c', '#edf2f4'], ['#3d348b', '#f7b801', '#f18701'], ['#06d6a0', '#118ab2', '#073b4c'], ['#ff99c8', '#fcf6bd', '#a9def9']]);
      g.fillStyle = p[0];
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) {
        g.fillStyle = p[1 + (i % 2)];
        const t = Math.floor(rnd() * 3);
        if (t === 0) { g.beginPath(); g.arc(rr(40, 216), rr(60, 260), rr(30, 90), 0, Math.PI * 2); g.fill(); }
        else if (t === 1) g.fillRect(rr(0, 150), rr(0, 250), rr(60, 160), rr(20, 90));
        else { g.beginPath(); g.moveTo(rr(0, w), rr(0, h)); g.lineTo(rr(0, w), rr(0, h)); g.lineTo(rr(0, w), rr(0, h)); g.fill(); }
      }
      g.fillStyle = p[2];
      g.fillRect(20, h - 70, w - 40, 14);
      g.fillRect(20, h - 46, w * 0.5, 10);
    });
  },
  sky(top = '#5d9fe0', mid = '#a9d0f5', bot = '#e9f3fb', stars = 0, sun = null) {
    return canvasTex(1024, 512, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, top);
      gr.addColorStop(0.55, mid);
      gr.addColorStop(1, bot);
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < stars; i++) {
        g.fillStyle = `rgba(255,255,255,${rr(0.3, 0.9)})`;
        const s = rnd() < 0.1 ? 2 : 1;
        g.fillRect(rnd() * w, rnd() * h * 0.6, s, s);
      }
      if (sun) {
        const rg = g.createRadialGradient(sun[0] * w, sun[1] * h, 2, sun[0] * w, sun[1] * h, sun[2]);
        rg.addColorStop(0, sun[3]);
        rg.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = rg;
        g.fillRect(0, 0, w, h);
      }
    }, { repeat: [1, 1] });
  },
  pastry() {
    return canvasTex(512, 256, (g, w, h) => {
      g.fillStyle = '#f7efe2';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 14; i++) {
        g.fillStyle = pick(['#d9984f', '#c97d3a', '#f2c27b', '#8b4a2b', '#f6a5b8', '#ffffff', '#e9b55b']);
        g.beginPath();
        g.ellipse(30 + (i % 7) * 70, 70 + Math.floor(i / 7) * 110, 30, 22, 0, 0, Math.PI * 2);
        g.fill();
      }
    });
  },
};

// ---------------- materials ----------------
export function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.8, metalness: 0 }, opts));
}
export function emissive(color, intensity = 2) {
  return new THREE.MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: intensity, roughness: 1 });
}

// ---------------- meshes ----------------
export function box(parent, w, h, d, m, x = 0, y = 0, z = 0, opt = {}) {
  const geo = opt.r ? new RoundedBoxGeometry(w, h, d, 3, Math.min(opt.r, w / 2, h / 2, d / 2)) : new THREE.BoxGeometry(w, h, d);
  const me = new THREE.Mesh(geo, m);
  me.position.set(x, y, z);
  if (opt.ry) me.rotation.y = opt.ry;
  if (opt.rx) me.rotation.x = opt.rx;
  if (opt.rz) me.rotation.z = opt.rz;
  me.castShadow = opt.cast !== false;
  me.receiveShadow = opt.receive !== false;
  if (opt.name) me.name = opt.name;
  parent.add(me);
  return me;
}
export function cyl(parent, rt, rb, h, m, x = 0, y = 0, z = 0, opt = {}) {
  const me = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, opt.seg || 28, 1, !!opt.open), m);
  me.position.set(x, y, z);
  if (opt.rx) me.rotation.x = opt.rx;
  if (opt.rz) me.rotation.z = opt.rz;
  if (opt.ry) me.rotation.y = opt.ry;
  me.castShadow = opt.cast !== false;
  me.receiveShadow = true;
  parent.add(me);
  return me;
}
export function sphere(parent, r, m, x = 0, y = 0, z = 0, opt = {}) {
  const me = new THREE.Mesh(new THREE.SphereGeometry(r, opt.seg || 24, opt.seg2 || 16), m);
  me.position.set(x, y, z);
  if (opt.sx) me.scale.set(opt.sx, opt.sy || 1, opt.sz || opt.sx);
  me.castShadow = opt.cast !== false;
  me.receiveShadow = true;
  parent.add(me);
  return me;
}
export function plane(parent, w, h, m, x = 0, y = 0, z = 0, opt = {}) {
  const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  me.position.set(x, y, z);
  if (opt.rx != null) me.rotation.x = opt.rx;
  if (opt.ry != null) me.rotation.y = opt.ry;
  me.receiveShadow = opt.receive !== false;
  me.castShadow = !!opt.cast;
  parent.add(me);
  return me;
}
export function group(parent, x = 0, y = 0, z = 0, ry = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  parent.add(g);
  return g;
}

// ---------------- furniture & props ----------------
export function room(scene, { w, d, h, floor, wall, ceil = 0xf4f1ea, skip = [] }) {
  const g = group(scene);
  if (!skip.includes('floor')) plane(g, w, d, floor, 0, 0, 0, { rx: -Math.PI / 2 });
  if (!skip.includes('ceil')) plane(g, w, d, mat(ceil, { roughness: 0.95 }), 0, h, 0, { rx: Math.PI / 2 });
  const walls = {
    back: () => plane(g, w, h, wall.back || wall, 0, h / 2, -d / 2, {}),
    front: () => plane(g, w, h, wall.front || wall, 0, h / 2, d / 2, { ry: Math.PI }),
    left: () => plane(g, d, h, wall.left || wall, -w / 2, h / 2, 0, { ry: Math.PI / 2 }),
    right: () => plane(g, d, h, wall.right || wall, w / 2, h / 2, 0, { ry: -Math.PI / 2 }),
  };
  for (const k of Object.keys(walls)) if (!skip.includes(k)) walls[k]();
  // baseboards
  const bb = mat(0xf2efe8, { roughness: 0.6 });
  if (!skip.includes('back')) box(g, w, 0.1, 0.02, bb, 0, 0.05, -d / 2 + 0.01);
  if (!skip.includes('left')) box(g, 0.02, 0.1, d, bb, -w / 2 + 0.01, 0.05, 0);
  if (!skip.includes('right')) box(g, 0.02, 0.1, d, bb, w / 2 - 0.01, 0.05, 0);
  if (!skip.includes('front')) box(g, w, 0.1, 0.02, bb, 0, 0.05, d / 2 - 0.01);
  return g;
}

export function couch(parent, x, z, ry, color = 0xd9a441, width = 2.4) {
  const g = group(parent, x, 0, z, ry);
  const m = mat(color, { roughness: 0.9, map: tex.fabric('#ffffff') });
  box(g, width, 0.42, 0.95, m, 0, 0.25, 0, { r: 0.08 });
  box(g, width, 0.55, 0.25, m, 0, 0.68, -0.38, { r: 0.1 });
  box(g, 0.24, 0.62, 0.95, m, -width / 2 + 0.05, 0.4, 0, { r: 0.1 });
  box(g, 0.24, 0.62, 0.95, m, width / 2 - 0.05, 0.4, 0, { r: 0.1 });
  const n = Math.round(width / 0.8);
  for (let i = 0; i < n; i++) {
    const cw = (width - 0.5) / n;
    box(g, cw - 0.03, 0.14, 0.72, m, -width / 2 + 0.25 + cw * (i + 0.5), 0.52, 0.06, { r: 0.06 });
    box(g, cw - 0.06, 0.42, 0.16, m, -width / 2 + 0.25 + cw * (i + 0.5), 0.8, -0.26, { r: 0.07, rx: -0.12 });
  }
  // throw pillows
  const pc = [0xf0e6d6, 0x3f6b8a, 0xd76b5a];
  box(g, 0.36, 0.34, 0.12, mat(pc[0], { roughness: 1 }), -width / 2 + 0.38, 0.75, -0.16, { r: 0.06, rz: 0.15 });
  box(g, 0.36, 0.34, 0.12, mat(pc[1], { roughness: 1 }), width / 2 - 0.38, 0.75, -0.16, { r: 0.06, rz: -0.12 });
  // legs
  const lm = mat(0x3b2a1e, { roughness: 0.5 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(g, 0.025, 0.02, 0.06, lm, sx * (width / 2 - 0.1), 0.03, sz * 0.38);
  return g;
}

export function table(parent, x, z, w, d, h, topMat, legMat, opt = {}) {
  const g = group(parent, x, 0, z, opt.ry || 0);
  box(g, w, 0.05, d, topMat, 0, h, 0, { r: 0.015 });
  if (opt.round) {
    g.children[g.children.length - 1].visible = false;
    cyl(g, w / 2, w / 2, 0.05, topMat, 0, h, 0, { seg: 40 });
    cyl(g, 0.05, 0.08, h, legMat, 0, h / 2, 0);
    cyl(g, 0.3, 0.32, 0.04, legMat, 0, 0.02, 0);
  } else {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.05, h, 0.05, legMat, sx * (w / 2 - 0.07), h / 2, sz * (d / 2 - 0.07));
  }
  return g;
}

export function chair(parent, x, z, ry, m, legM) {
  const g = group(parent, x, 0, z, ry);
  box(g, 0.44, 0.05, 0.42, m, 0, 0.46, 0, { r: 0.015 });
  box(g, 0.44, 0.45, 0.04, m, 0, 0.7, -0.2, { r: 0.015 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.035, 0.46, 0.035, legM || m, sx * 0.19, 0.23, sz * 0.18);
  return g;
}

export function stool(parent, x, z, m, seat = 0x8a5a3a) {
  const g = group(parent, x, 0, z);
  cyl(g, 0.19, 0.19, 0.06, mat(seat, { roughness: 0.6 }), 0, 0.72, 0);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.785;
    const leg = cyl(g, 0.015, 0.02, 0.74, m, Math.cos(a) * 0.13, 0.37, Math.sin(a) * 0.13);
    leg.rotation.z = Math.cos(a) * 0.12;
    leg.rotation.x = -Math.sin(a) * 0.12;
  }
  cyl(g, 0.15, 0.15, 0.015, m, 0, 0.3, 0, { open: true });
  return g;
}

export function plant(parent, x, z, size = 1, potColor = 0xe9e2d6) {
  const g = group(parent, x, 0, z);
  cyl(g, 0.18 * size, 0.13 * size, 0.34 * size, mat(potColor, { roughness: 0.7 }), 0, 0.17 * size, 0);
  const lm = mat(0x4f8a4a, { roughness: 0.8, flatShading: true });
  const lm2 = mat(0x3d7a3f, { roughness: 0.8, flatShading: true });
  for (let i = 0; i < 7; i++) {
    const s = sphere(g, rr(0.16, 0.24) * size, i % 2 ? lm : lm2, rr(-0.14, 0.14) * size, (0.5 + rr(0, 0.5)) * size, rr(-0.14, 0.14) * size, { seg: 7, seg2: 5 });
    s.rotation.set(rnd(), rnd(), rnd());
  }
  return g;
}

export function tallPlant(parent, x, z, size = 1) {
  const g = group(parent, x, 0, z);
  cyl(g, 0.22 * size, 0.18 * size, 0.42 * size, mat(0xc98a5a, { roughness: 0.7 }), 0, 0.21 * size, 0);
  const lm = mat(0x3f8a4f, { roughness: 0.75, side: THREE.DoubleSide });
  for (let i = 0; i < 10; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.3 * size, 10, 6, 0, Math.PI), lm);
    leaf.scale.set(0.35, 1.5, 0.05);
    const a = (i / 10) * Math.PI * 2;
    leaf.position.set(Math.cos(a) * 0.15 * size, (0.9 + rr(0, 0.6)) * size, Math.sin(a) * 0.15 * size);
    leaf.rotation.set(rr(-0.6, 0.6), a, Math.cos(a) * 0.5);
    leaf.castShadow = true;
    g.add(leaf);
  }
  cyl(g, 0.02, 0.03, 1.2 * size, mat(0x5a4030), 0, 0.9 * size, 0);
  return g;
}

export function lamp(parent, x, z, h = 1.5, shade = 0xf3e6c8, lightColor = 0xffd49a, intensity = 4, castShadow = false) {
  const g = group(parent, x, 0, z);
  cyl(g, 0.15, 0.17, 0.03, mat(0x2b2b2b, { metalness: 0.6, roughness: 0.4 }), 0, 0.015, 0);
  cyl(g, 0.015, 0.015, h, mat(0x2b2b2b, { metalness: 0.6, roughness: 0.4 }), 0, h / 2, 0);
  const sm = new THREE.MeshStandardMaterial({ color: shade, emissive: lightColor, emissiveIntensity: intensity > 0 ? 0.9 : 0, roughness: 0.9, side: THREE.DoubleSide });
  cyl(g, 0.16, 0.24, 0.3, sm, 0, h, 0, { open: true, cast: false });
  if (intensity > 0) {
    const L = new THREE.PointLight(lightColor, intensity, 9, 2);
    L.position.set(0, h - 0.05, 0);
    L.castShadow = castShadow;
    if (castShadow) { L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -0.002; L.shadow.radius = 6; }
    g.add(L);
  }
  return g;
}

export function bookshelf(parent, x, z, ry, w = 1.0, h = 1.8, color = 0xf2efe8) {
  const g = group(parent, x, 0, z, ry);
  const m = mat(color, { roughness: 0.7 });
  const d = 0.32;
  box(g, w, 0.03, d, m, 0, h, 0);
  box(g, 0.03, h, d, m, -w / 2, h / 2, 0);
  box(g, 0.03, h, d, m, w / 2, h / 2, 0);
  box(g, w, h, 0.02, m, 0, h / 2, -d / 2);
  const shelves = Math.round(h / 0.42);
  const bc = [0x2f5d8a, 0xc0463e, 0xe8b84a, 0x3d8a5a, 0x7a4f9a, 0xe7e1d6, 0x2b2b2b, 0xd97a3e];
  for (let s = 0; s < shelves; s++) {
    const y = (s * h) / shelves;
    box(g, w, 0.03, d, m, 0, y + 0.02, 0);
    let bx = -w / 2 + 0.05;
    while (bx < w / 2 - 0.12) {
      if (rnd() < 0.18) { bx += rr(0.08, 0.2); continue; }
      const bw = rr(0.03, 0.06), bh = rr(0.2, 0.32);
      box(g, bw, bh, rr(0.18, 0.24), mat(pick(bc), { roughness: 0.7 }), bx + bw / 2, y + 0.035 + bh / 2, 0.02, { rz: rnd() < 0.1 ? 0.15 : 0 });
      bx += bw + 0.004;
    }
  }
  return g;
}

export function frame(parent, x, y, z, ry, w, h, t, frameColor = 0x2b2b2b) {
  const g = group(parent, x, y, z, ry);
  box(g, w + 0.06, h + 0.06, 0.03, mat(frameColor, { roughness: 0.5 }), 0, 0, 0);
  plane(g, w, h, new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), 0, 0, 0.017);
  return g;
}

export function windowPane(parent, x, y, z, ry, w, h, outside, opts = {}) {
  // a window with frame; outside = material (emissive) shown behind
  const g = group(parent, x, y, z, ry);
  const fm = mat(opts.frame || 0xf4f4f2, { roughness: 0.5 });
  const t = 0.06;
  box(g, w + t * 2, t, 0.12, fm, 0, h / 2 + t / 2, 0);
  box(g, w + t * 2, t, 0.16, fm, 0, -h / 2 - t / 2, 0.03);
  box(g, t, h, 0.12, fm, -w / 2 - t / 2, 0, 0);
  box(g, t, h, 0.12, fm, w / 2 + t / 2, 0, 0);
  if (opts.mullion !== false) {
    box(g, 0.04, h, 0.08, fm, 0, 0, 0);
    box(g, w, 0.04, 0.08, fm, 0, opts.midY || 0, 0);
  }
  if (outside) {
    // painted view sits just in front of the wall, inside the frame
    const o = plane(g, w, h, outside, 0, 0, 0.004, {});
    o.receiveShadow = false;
    // glass sheen
    const gl = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.06, roughness: 0.05, metalness: 0.4 });
    plane(g, w, h, gl, 0, 0, 0.012, { receive: false });
  }
  return g;
}

export function cityBackdrop(parent, { z = -60, x = 0, w = 200, count = 40, night = true, seed = 3, depth = 40, minH = 10, maxH = 60, ry = 0, facade } = {}) {
  setSeed(seed);
  const g = group(parent, x, 0, z, ry);
  const cache = [];
  for (let k = 0; k < 6; k++) cache.push(tex.windows(seed + k, night ? 0.45 : 0.15, 6, 14, facade || (night ? '#1e2433' : '#8f9aab')));
  for (let i = 0; i < count; i++) {
    const bw = rr(6, 16), bh = rr(minH, maxH), bd = rr(6, 14);
    const bx = rr(-w / 2, w / 2), bz = rr(-depth, 0);
    const t = pick(cache);
    const mm = new THREE.MeshStandardMaterial({ map: t.map, emissiveMap: night ? t.em : null, emissive: night ? 0xffffff : 0x000000, emissiveIntensity: night ? 1.3 : 0, roughness: 0.9 });
    const repX = Math.max(1, Math.round(bw / 6)), repY = Math.max(1, Math.round(bh / 14));
    mm.map = t.map.clone(); mm.map.repeat.set(repX, repY); mm.map.needsUpdate = true;
    if (night) { mm.emissiveMap = t.em.clone(); mm.emissiveMap.repeat.set(repX, repY); mm.emissiveMap.needsUpdate = true; }
    const b = box(g, bw, bh, bd, mm, bx, bh / 2, bz, { cast: false, receive: false });
    if (rnd() < 0.3) box(g, bw * 0.4, rr(2, 6), bd * 0.4, mat(night ? 0x1a1f2b : 0x7d8899), bx, bh + 2, bz, { cast: false });
    if (night && rnd() < 0.25) sphere(g, 0.4, emissive(0xff3030, 3), bx, bh + 0.5, bz, { cast: false });
  }
  return g;
}

export function stringLights(parent, a, b, sag = 0.5, n = 14, color = 0xffd27a, withLights = 0) {
  // catenary-ish curve of bulbs from a to b
  const g = group(parent);
  const wire = [];
  const bulbM = new THREE.MeshStandardMaterial({ color: 0xfff1d0, emissive: color, emissiveIntensity: 4, roughness: 0.4 });
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = new THREE.Vector3().lerpVectors(a, b, t);
    p.y -= Math.sin(t * Math.PI) * sag;
    wire.push(p);
    if (i > 0 && i < n) {
      sphere(g, 0.045, bulbM, p.x, p.y - 0.06, p.z, { cast: false, seg: 10, seg2: 8 });
      if (withLights && i % withLights === 0) {
        const L = new THREE.PointLight(color, 0.9, 5, 2);
        L.position.set(p.x, p.y - 0.15, p.z);
        g.add(L);
      }
    }
  }
  const curve = new THREE.CatmullRomCurve3(wire);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.008, 4, false), mat(0x222222));
  g.add(tube);
  return g;
}

export function suitcase(parent, x, z, ry, color = 0x5a6bbd) {
  const g = group(parent, x, 0, z, ry);
  box(g, 0.42, 0.62, 0.25, mat(color, { roughness: 0.4 }), 0, 0.37, 0, { r: 0.04 });
  for (const sx of [-1, 1]) cyl(g, 0.03, 0.03, 0.03, mat(0x222222), sx * 0.15, 0.03, 0.08, { rz: Math.PI / 2 });
  box(g, 0.02, 0.4, 0.02, mat(0x999999, { metalness: 0.8, roughness: 0.3 }), -0.1, 0.88, -0.08);
  box(g, 0.02, 0.4, 0.02, mat(0x999999, { metalness: 0.8, roughness: 0.3 }), 0.1, 0.88, -0.08);
  box(g, 0.24, 0.03, 0.03, mat(0x222222), 0, 1.08, -0.08);
  return g;
}

export function luggageCart(parent, x, z, ry) {
  const g = group(parent, x, 0, z, ry);
  const m = mat(0xb9bec6, { metalness: 0.8, roughness: 0.35 });
  box(g, 0.6, 0.04, 1.0, m, 0, 0.18, 0);
  box(g, 0.6, 0.9, 0.04, m, 0, 0.6, -0.5);
  box(g, 0.7, 0.04, 0.04, mat(0x2a6ab5), 0, 1.05, -0.55);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(g, 0.07, 0.07, 0.04, mat(0x222222), sx * 0.25, 0.07, sz * 0.4, { rz: Math.PI / 2 });
  box(g, 0.45, 0.32, 0.6, mat(0x8a3c2e, { roughness: 0.5 }), 0, 0.37, 0.05, { r: 0.04 });
  box(g, 0.4, 0.24, 0.5, mat(0x2f4f6a, { roughness: 0.5 }), 0, 0.65, 0.05, { r: 0.04 });
  return g;
}

export function bed(parent, x, z, ry, sheet = 0x2f4f8a, frameC = 0x6b4a33, w = 1.4, l = 2.0) {
  const g = group(parent, x, 0, z, ry);
  const fm = mat(frameC, { roughness: 0.6, map: tex.wood('#8a5f40', [1, 1], 4) });
  box(g, w + 0.08, 0.28, l + 0.08, fm, 0, 0.2, 0);
  box(g, w + 0.08, 1.0, 0.07, fm, 0, 0.5, -l / 2 - 0.02);
  box(g, w, 0.22, l, mat(0xf4f4f4, { roughness: 0.9 }), 0, 0.45, 0, { r: 0.06 });
  box(g, w + 0.04, 0.12, l * 0.66, mat(sheet, { roughness: 0.95, map: tex.fabric('#ffffff') }), 0, 0.58, l * 0.17, { r: 0.05 });
  box(g, w * 0.4, 0.14, 0.32, mat(0xffffff, { roughness: 1 }), -w * 0.22, 0.62, -l / 2 + 0.25, { r: 0.07 });
  box(g, w * 0.4, 0.14, 0.32, mat(0xffffff, { roughness: 1 }), w * 0.22, 0.62, -l / 2 + 0.25, { r: 0.07 });
  return g;
}

export function desk(parent, x, z, ry, topC = 0xf2efe8, monitor = true, screenColor = 0x3a6ea5) {
  const g = group(parent, x, 0, z, ry);
  const m = mat(topC, { roughness: 0.5 });
  box(g, 1.4, 0.04, 0.65, m, 0, 0.75, 0);
  box(g, 0.04, 0.75, 0.6, m, -0.68, 0.375, 0);
  box(g, 0.45, 0.6, 0.6, m, 0.47, 0.42, 0);
  if (monitor) {
    box(g, 0.7, 0.42, 0.03, mat(0x111111, { roughness: 0.3 }), 0, 1.12, -0.2);
    plane(g, 0.66, 0.38, emissive(screenColor, 1.2), 0, 1.12, -0.184);
    box(g, 0.05, 0.25, 0.05, mat(0x222222), 0, 0.88, -0.22);
    box(g, 0.25, 0.02, 0.18, mat(0x222222), 0, 0.775, -0.2);
    box(g, 0.45, 0.02, 0.15, mat(0x2b2b2b), 0, 0.775, 0.1);
  }
  return g;
}

export function officeChair(parent, x, z, ry, color = 0x2b2f3a) {
  const g = group(parent, x, 0, z, ry);
  const m = mat(color, { roughness: 0.6 });
  box(g, 0.5, 0.1, 0.48, m, 0, 0.5, 0, { r: 0.04 });
  box(g, 0.48, 0.65, 0.08, m, 0, 0.88, -0.24, { r: 0.04 });
  cyl(g, 0.03, 0.03, 0.4, mat(0x777777, { metalness: 0.7, roughness: 0.3 }), 0, 0.27, 0);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    box(g, 0.3, 0.03, 0.04, mat(0x222222), Math.cos(a) * 0.15, 0.06, Math.sin(a) * 0.15, { ry: -a });
  }
  return g;
}

export function door(parent, x, z, ry, color = 0xf2efe8, open = 0, frameColor = 0xf7f5f0, handleSide = 1) {
  // door in a wall at (x,z); opens around hinge
  const g = group(parent, x, 0, z, ry);
  const fm = mat(frameColor, { roughness: 0.5 });
  box(g, 0.08, 2.12, 0.14, fm, -0.48, 1.06, 0);
  box(g, 0.08, 2.12, 0.14, fm, 0.48, 1.06, 0);
  box(g, 1.04, 0.08, 0.14, fm, 0, 2.12, 0);
  const hinge = group(g, -0.44, 0, 0);
  hinge.rotation.y = -open;
  const dm = mat(color, { roughness: 0.55 });
  box(hinge, 0.88, 2.06, 0.045, dm, 0.44, 1.03, 0);
  // panels
  box(hinge, 0.6, 0.8, 0.012, mat(color, { roughness: 0.5 }), 0.44, 1.5, 0.028);
  box(hinge, 0.6, 0.65, 0.012, mat(color, { roughness: 0.5 }), 0.44, 0.55, 0.028);
  sphere(hinge, 0.035, mat(0xc9a64b, { metalness: 0.9, roughness: 0.25 }), 0.8, 1.0, 0.06);
  sphere(hinge, 0.035, mat(0xc9a64b, { metalness: 0.9, roughness: 0.25 }), 0.8, 1.0, -0.06);
  return g;
}

export function cabinetRun(parent, x0, x1, z, { lower = 0x7d9a8a, upper = 0x7d9a8a, top = 0xe9e5dc, uppers = true, handle = 0xc9a64b, face = 1 } = {}) {
  // kitchen counter along x from x0..x1 at wall z (counter depth 0.62 towards +z * face)
  const g = group(parent);
  const len = x1 - x0, cx = (x0 + x1) / 2;
  const d = 0.62 * face;
  const lm = mat(lower, { roughness: 0.55 });
  box(g, len, 0.86, 0.6, lm, cx, 0.43, z + d / 2);
  box(g, len + 0.02, 0.04, 0.66, mat(top, { roughness: 0.3, metalness: 0.05 }), cx, 0.88, z + d / 2 + 0.02 * face);
  const n = Math.max(1, Math.round(len / 0.6));
  const cw = len / n;
  const hm = mat(handle, { metalness: 0.9, roughness: 0.25 });
  for (let i = 0; i < n; i++) {
    const xx = x0 + cw * (i + 0.5);
    box(g, cw - 0.03, 0.7, 0.015, mat(lower, { roughness: 0.5 }), xx, 0.45, z + d + 0.005 * face);
    box(g, 0.12, 0.015, 0.02, hm, xx, 0.74, z + d + 0.02 * face);
    if (uppers) {
      box(g, cw - 0.02, 0.7, 0.34, mat(upper, { roughness: 0.55 }), xx, 1.85, z + 0.17 * face);
      box(g, 0.015, 0.12, 0.02, hm, xx + cw * 0.35, 1.6, z + 0.35 * face);
    }
  }
  return g;
}

export function fridge(parent, x, z, ry) {
  const g = group(parent, x, 0, z, ry);
  const m = mat(0xd8dde2, { metalness: 0.6, roughness: 0.3 });
  box(g, 0.85, 1.9, 0.7, m, 0, 0.95, 0, { r: 0.03 });
  box(g, 0.005, 1.86, 0.02, mat(0x555555), 0, 0.95, 0.355);
  box(g, 0.02, 0.6, 0.03, mat(0x999999, { metalness: 0.9, roughness: 0.2 }), -0.05, 1.2, 0.37);
  box(g, 0.02, 0.6, 0.03, mat(0x999999, { metalness: 0.9, roughness: 0.2 }), 0.05, 1.2, 0.37);
  // magnets / notes
  box(g, 0.12, 0.15, 0.005, mat(0xfff59a), 0.25, 1.5, 0.355);
  box(g, 0.1, 0.12, 0.005, mat(0xff9ab0), -0.28, 1.35, 0.355);
  return g;
}

export function tv(parent, x, y, z, ry, w = 1.4, screen = 0x223355, onIntensity = 0.6) {
  const g = group(parent, x, y, z, ry);
  box(g, w, w * 0.58, 0.05, mat(0x111111, { roughness: 0.25, metalness: 0.3 }), 0, 0, 0);
  plane(g, w - 0.04, w * 0.58 - 0.04, emissive(screen, onIntensity), 0, 0, 0.026);
  return g;
}

export function rug(parent, x, z, w, d, color, ry = 0) {
  const m = mat(color, { roughness: 1, map: tex.fabric('#ffffff', [3, 3]) });
  const r = box(parent, w, 0.012, d, m, x, 0.006, z, { ry, cast: false });
  return r;
}

export function guitar(parent, x, y, z, ry, rz = 0.2, color = 0xc2242b) {
  const g = group(parent, x, y, z, ry);
  g.rotation.z = rz;
  const body = new THREE.Shape();
  body.moveTo(0, 0);
  body.bezierCurveTo(-0.22, 0, -0.22, 0.24, -0.12, 0.3);
  body.bezierCurveTo(-0.2, 0.38, -0.16, 0.48, -0.06, 0.48);
  body.lineTo(0.06, 0.48);
  body.bezierCurveTo(0.16, 0.48, 0.2, 0.38, 0.12, 0.3);
  body.bezierCurveTo(0.22, 0.24, 0.22, 0, 0, 0);
  const geo = new THREE.ExtrudeGeometry(body, { depth: 0.05, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 });
  const me = new THREE.Mesh(geo, mat(color, { roughness: 0.25, metalness: 0.1 }));
  me.castShadow = true;
  g.add(me);
  box(g, 0.05, 0.55, 0.03, mat(0x3a2a20), 0, 0.72, 0.03);
  box(g, 0.08, 0.14, 0.03, mat(0x1d1d22), 0, 1.03, 0.03);
  box(g, 0.14, 0.04, 0.01, mat(0x111111), 0, 0.16, 0.065);
  return g;
}

export function amp(parent, x, z, ry) {
  const g = group(parent, x, 0, z, ry);
  box(g, 0.55, 0.5, 0.3, mat(0x1d1d22, { roughness: 0.7 }), 0, 0.25, 0, { r: 0.02 });
  plane(g, 0.47, 0.32, mat(0x3a3a3a, { roughness: 1, map: tex.fabric('#555555', [4, 4]) }), 0, 0.22, 0.152);
  box(g, 0.47, 0.06, 0.01, mat(0xc9a64b, { metalness: 0.8, roughness: 0.3 }), 0, 0.43, 0.152);
  return g;
}

export function ceilingLight(parent, x, y, z, color = 0xfff4e0, intensity = 3, r = 0.25, castShadow = false) {
  const g = group(parent, x, y, z);
  cyl(g, r, r * 0.9, 0.06, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: color, emissiveIntensity: 1.5 }), 0, -0.03, 0, { cast: false });
  if (intensity > 0) {
    const L = new THREE.PointLight(color, intensity, 12, 2);
    L.position.set(0, -0.2, 0);
    L.castShadow = castShadow;
    if (castShadow) { L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -0.002; L.shadow.radius = 8; }
    g.add(L);
  }
  return g;
}

export function pendant(parent, x, y, z, color = 0xffc97a, intensity = 3, shadeColor = 0x2b2b2b, drop = 0.8) {
  const g = group(parent, x, y, z);
  cyl(g, 0.006, 0.006, drop, mat(0x111111), 0, -drop / 2, 0, { cast: false });
  const s = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.22, 24, 1, true), new THREE.MeshStandardMaterial({ color: shadeColor, roughness: 0.5, metalness: 0.4, side: THREE.DoubleSide }));
  s.position.set(0, -drop - 0.05, 0);
  g.add(s);
  sphere(g, 0.06, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: color, emissiveIntensity: 4 }), 0, -drop - 0.13, 0, { cast: false });
  if (intensity > 0) {
    const L = new THREE.PointLight(color, intensity, 10, 2);
    L.position.set(0, -drop - 0.25, 0);
    g.add(L);
  }
  return g;
}
