// Procedural 3D environments for the story. Each builder adds meshes + lights
// to the scene and returns camera views (+ which objects are foreground).
import * as L from './lib.js';
const { THREE, mat, emissive, box, cyl, sphere, plane, group, tex, rr, rnd, pick, setSeed } = L;

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

function sun(scene, { color = 0xfff1dc, intensity = 2.5, pos = [8, 12, 6], target = [0, 0, 0], area = 14, shadow = true } = {}) {
  const d = new THREE.DirectionalLight(color, intensity);
  d.position.set(...pos);
  d.target.position.set(...target);
  scene.add(d.target);
  d.castShadow = shadow;
  if (shadow) {
    d.shadow.mapSize.set(4096, 4096);
    const c = d.shadow.camera;
    c.left = -area; c.right = area; c.top = area; c.bottom = -area; c.near = 0.5; c.far = 80;
    d.shadow.bias = -0.0004;
    d.shadow.normalBias = 0.02;
    d.shadow.radius = 4;
  }
  scene.add(d);
  return d;
}
function hemi(scene, sky = 0xdfe9ff, ground = 0x8a6a50, i = 0.6) {
  const h = new THREE.HemisphereLight(sky, ground, i);
  scene.add(h);
  return h;
}
function skyDome(scene, t, r = 400) {
  const m = new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false });
  const s = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), m);
  s.renderOrder = -1;
  scene.add(s);
  return s;
}
function outsideMat(t, intensity = 1) {
  return new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(intensity, intensity, intensity), fog: false });
}
// a painted "view out of the window" texture: sky + city silhouettes
function viewTex(kind) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 768;
  const g = c.getContext('2d');
  const night = kind === 'night', dusk = kind === 'dusk' || kind === 'evening';
  const gr = g.createLinearGradient(0, 0, 0, 768);
  if (night) { gr.addColorStop(0, '#0b1230'); gr.addColorStop(0.6, '#1d2a55'); gr.addColorStop(1, '#3a3f6a'); }
  else if (dusk) { gr.addColorStop(0, '#30407a'); gr.addColorStop(0.45, '#c86f7a'); gr.addColorStop(0.75, '#f4a35f'); gr.addColorStop(1, '#ffd08a'); }
  else if (kind === 'rain') { gr.addColorStop(0, '#8d97a6'); gr.addColorStop(1, '#c4cad3'); }
  else { gr.addColorStop(0, '#6fa8e6'); gr.addColorStop(0.7, '#b9dbf7'); gr.addColorStop(1, '#eaf5fd'); }
  g.fillStyle = gr;
  g.fillRect(0, 0, 1024, 768);
  if (night) for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,255,255,${0.2 + rnd() * 0.6})`; g.fillRect(rnd() * 1024, rnd() * 350, 1.5, 1.5); }
  if (!night && !dusk) {
    g.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 5; i++) { const x = rnd() * 1024, y = 60 + rnd() * 160; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + k * 28, y + Math.sin(k) * 10, 30 + rnd() * 18, 0, 7); g.fill(); } }
  }
  // two layers of buildings
  for (const layer of [0, 1]) {
    let x = -20;
    while (x < 1044) {
      const bw = 50 + rnd() * 110, bh = (layer ? 220 : 330) + rnd() * (layer ? 220 : 260);
      const y = 768 - bh;
      g.fillStyle = night ? (layer ? '#141a2c' : '#1f2740') : dusk ? (layer ? '#3a2f4a' : '#58466a') : kind === 'rain' ? (layer ? '#6b7482' : '#8a93a0') : (layer ? '#8fa3bf' : '#b4c3d6');
      g.fillRect(x, y, bw, bh);
      // windows
      for (let wy = y + 14; wy < 768 - 10; wy += 22) for (let wx = x + 8; wx < x + bw - 10; wx += 16) {
        const on = rnd() < (night ? 0.45 : dusk ? 0.3 : 0.0);
        g.fillStyle = on ? pick(['#ffd590', '#ffe9b8', '#ffc66b']) : night ? 'rgba(0,0,0,0.25)' : 'rgba(255,255,255,0.18)';
        g.fillRect(wx, wy, 8, 12);
      }
      x += bw + (layer ? 4 : 18);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ============================================================ AIRPORT
export function airport(scene) {
  setSeed(11);
  scene.fog = new THREE.Fog(0xc9d6e4, 60, 220);
  const floorT = tex.tiles('#bdb4a6', '#9c9284', 2, [24, 18], 0.06);
  const floor = mat(0xffffff, { map: floorT, roughness: 0.22, metalness: 0.05 });
  plane(scene, 60, 44, floor, 0, 0, 0, { rx: -Math.PI / 2 });
  plane(scene, 60, 44, mat(0xb9bcc0, { roughness: 0.9 }), 0, 9, 0, { rx: Math.PI / 2 });
  // ceiling beams + light strips
  for (let z = -16; z <= 20; z += 4) box(scene, 60, 0.5, 0.35, mat(0x6f7882, { roughness: 0.6, metalness: 0.3 }), 0, 8.7, z, { cast: false });
  for (let x = -18; x <= 18; x += 6) box(scene, 0.5, 0.05, 40, emissive(0xfff4e0, 1.4), x, 8.4, 0, { cast: false });
  // back wall with gate (warm wood panels)
  const wallM = mat(0xffffff, { map: tex.wood('#9a6a46', [6, 3], 10), roughness: 0.6 });
  box(scene, 60, 9, 0.4, wallM, 0, 4.5, -16.2);
  // gate surround
  box(scene, 8.4, 3.6, 0.5, mat(0x9aa3ad, { roughness: 0.4, metalness: 0.4 }), 0, 1.8, -15.9);
  const frost = mat(0xdfeaf3, { roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.85, emissive: 0xffffff, emissiveIntensity: 0.25 });
  for (const x of [-2.9, -1.0, 1.0, 2.9]) box(scene, 1.8, 3.1, 0.08, frost, x, 1.6, -15.6);
  // ARRIVALS sign
  const sign = tex.text(['ARRIVALS  ➜'], { w: 1024, h: 200, bg: '#1d2331', fg: '#ffcf3a', font: 'bold 120px Arial' });
  box(scene, 7.5, 1.45, 0.25, new THREE.MeshStandardMaterial({ map: sign, emissiveMap: sign, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.4 }), 0, 4.6, -15.85);
  const welcome = tex.text(['Welcome  •  Bienvenue  •  Willkommen'], { w: 2048, h: 160, bg: '#2a6ab5', fg: '#ffffff', font: 'bold 92px Arial' });
  box(scene, 14, 1.0, 0.1, new THREE.MeshStandardMaterial({ map: welcome, emissiveMap: welcome, emissive: 0xffffff, emissiveIntensity: 0.4 }), 0, 6.6, -15.95);
  // left glass curtain wall + planes outside
  const mull = mat(0x8e98a3, { metalness: 0.7, roughness: 0.35 });
  for (let z = -16; z <= 20; z += 3) box(scene, 0.2, 9, 0.2, mull, -22, 4.5, z);
  for (const y of [0.05, 3.2, 6.4, 8.9]) box(scene, 0.2, 0.18, 36, mull, -22, y, 2);
  const glass = new THREE.MeshStandardMaterial({ color: 0xbfd8ea, transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.2 });
  plane(scene, 36, 9, glass, -22, 4.5, 2, { ry: Math.PI / 2 });
  skyDome(scene, tex.sky('#4f8fd8', '#9cc7f0', '#eef6fc', 0, [0.25, 0.25, 140, 'rgba(255,250,230,0.9)']));
  plane(scene, 200, 200, mat(0x8e949b, { roughness: 0.9 }), -122, -0.02, 0, { rx: -Math.PI / 2 });
  for (let z = -60; z < 60; z += 8) box(scene, 0.4, 0.01, 4, mat(0xf5d34a), -40, 0.0, z, { cast: false });
  airplane(scene, -42, 0, -6, 0.15);
  airplane(scene, -70, 0, 20, -0.6);
  // terminal buildings outside
  box(scene, 30, 10, 20, mat(0xc7ccd3), -95, 5, -30);
  box(scene, 8, 26, 8, mat(0xb8bec6), -80, 13, 30);
  box(scene, 12, 6, 12, mat(0x9aa3ad), -80, 30, 30);
  // right side: café kiosk with sign
  const cafe = group(scene, 14, 0, -10, 0);
  box(cafe, 6, 1.1, 1.0, mat(0x6b4a33, { map: tex.wood('#7a5236', [2, 1], 3), roughness: 0.6 }), 0, 0.55, 0);
  box(cafe, 6.2, 0.06, 1.2, mat(0xeae6df, { roughness: 0.3 }), 0, 1.13, 0);
  box(cafe, 6, 3.4, 0.3, mat(0x2b2f3a), 0, 1.7, -1.8);
  const ct = tex.text(['COFFEE  &  CO.'], { w: 1024, h: 200, bg: '#2b2f3a', fg: '#f4d6a0', font: 'bold 110px Georgia' });
  box(cafe, 5, 0.9, 0.12, new THREE.MeshStandardMaterial({ map: ct, emissiveMap: ct, emissive: 0xffffff, emissiveIntensity: 0.5 }), 0, 3.0, -1.6);
  for (let i = 0; i < 6; i++) cyl(cafe, 0.06, 0.05, 0.16, mat(pick([0xffffff, 0xc49a6c, 0x2b2b2b])), -2.2 + i * 0.6, 1.24, 0.1);
  L.pendant(cafe, -1.5, 4.2, 0, 0xffc97a, 6, 0x2b2b2b, 1.5);
  L.pendant(cafe, 1.5, 4.2, 0, 0xffc97a, 6, 0x2b2b2b, 1.5);
  // columns
  const colM = mat(0xf4f4f2, { roughness: 0.5 });
  for (const x of [-12, 9]) for (const z of [-9, 1, 11]) { cyl(scene, 0.45, 0.45, 9, colM, x, 4.5, z); L.plant(scene, x + 1.0, z + 0.8, 1.5, 0xe0ddd5); }
  // barriers (stanchions) from gate
  const post = mat(0xb9bec6, { metalness: 0.85, roughness: 0.25 });
  const belt = mat(0x2a6ab5, { roughness: 0.6 });
  for (const sx of [-3.5, 3.5]) {
    for (let z = -15; z <= -8; z += 1.75) {
      cyl(scene, 0.04, 0.04, 1.0, post, sx, 0.5, z);
      cyl(scene, 0.18, 0.2, 0.04, post, sx, 0.02, z);
      if (z + 1.75 <= -8) box(scene, 0.02, 0.06, 1.75, belt, sx, 0.93, z + 0.875, { cast: false });
    }
  }
  // flight board
  const board = tex.board([['BA 117', 'LONDON LHR', '14:05', 'LANDED'], ['AF 022', 'PARIS CDG', '14:20', 'LANDED'], ['DL 410', 'ATLANTA', '14:35', 'ON TIME'], ['LH 400', 'FRANKFURT', '14:50', 'DELAYED'], ['UA 901', 'TOKYO', '15:10', 'ON TIME'], ['AA 100', 'NEW YORK', '15:25', 'ON TIME'], ['EK 203', 'DUBAI', '15:40', 'ON TIME'], ['KL 641', 'AMSTERDAM', '15:55', 'ON TIME']]);
  box(scene, 4.2, 2.6, 0.18, new THREE.MeshStandardMaterial({ map: board, emissiveMap: board, emissive: 0xffffff, emissiveIntensity: 0.9 }), 7.5, 4.6, -11, { cast: false });
  box(scene, 0.06, 4.0, 0.06, post, 6.2, 7.6, -11);
  box(scene, 0.06, 4.0, 0.06, post, 8.8, 7.6, -11);
  // seat rows
  const seatM = mat(0x2f4f6a, { roughness: 0.5 });
  for (let r = 0; r < 3; r++) {
    const g = group(scene, 14, 0, -1 + r * 2.2, Math.PI);
    box(g, 4.4, 0.06, 0.12, post, 0, 0.36, 0);
    for (let i = 0; i < 6; i++) {
      box(g, 0.62, 0.08, 0.5, seatM, -1.85 + i * 0.74, 0.45, 0, { r: 0.03 });
      box(g, 0.62, 0.55, 0.07, seatM, -1.85 + i * 0.74, 0.75, -0.24, { r: 0.03, rx: -0.1 });
    }
    for (const sx of [-2, 2]) box(g, 0.06, 0.4, 0.4, post, sx, 0.2, 0);
  }
  L.luggageCart(scene, -6.5, -6, 0.5);
  L.luggageCart(scene, -8, -2.5, -0.3);
  L.suitcase(scene, 10.5, -3, 0.4, 0x8a3c2e);
  L.suitcase(scene, -4.5, 2, -0.2, 0x3d8a5a);
  // trash bin
  cyl(scene, 0.25, 0.22, 0.85, mat(0x9aa3ad, { metalness: 0.6, roughness: 0.4 }), 5.2, 0.42, -7.5);

  // front wall with shops
  box(scene, 44, 9, 0.4, mat(0xffffff, { map: tex.plain('#d9d4cb', 0.03, [8, 3]), roughness: 0.8 }), 0, 4.5, 21);
  for (const [x, name, bg, fg] of [[-12, 'BOOKS & NEWS', '#1f4e79', '#ffffff'], [-1, 'DUTY FREE', '#2b2b2b', '#f4d06f'], [10, 'SNACK BAR', '#b8292b', '#ffffff']]) {
    const sh = group(scene, x, 0, 20.7, Math.PI);
    box(sh, 8, 3.4, 0.2, mat(0x2a3440, { roughness: 0.15, metalness: 0.3, emissive: 0xffe2b0, emissiveIntensity: 0.18 }), 0, 1.7, 0);
    const st = tex.text([name], { w: 1024, h: 180, bg, fg, font: 'bold 100px Arial' });
    box(sh, 6, 0.8, 0.15, new THREE.MeshStandardMaterial({ map: st, emissiveMap: st, emissive: 0xffffff, emissiveIntensity: 0.45 }), 0, 4.0, 0.1);
    for (let i = 0; i < 5; i++) box(sh, 1.0, rr(0.8, 1.6), 0.4, mat(pick([0xe8b84a, 0x3d8a5a, 0xc0463e, 0x2f5d8a, 0xf2efe8])), -3 + i * 1.5, 0.6, -0.4);
  }
  // right wall
  box(scene, 0.4, 9, 44, mat(0xffffff, { map: tex.plain('#d9d4cb', 0.03, [8, 3]), roughness: 0.8 }), 22, 4.5, 0);
  hemi(scene, 0xdfeaff, 0x8a7a66, 0.55);
  sun(scene, { color: 0xffe9cc, intensity: 2.6, pos: [-40, 22, 10], target: [0, 0, -2], area: 26 });
  const fill = new THREE.DirectionalLight(0xdfe9ff, 0.35);
  fill.position.set(10, 10, 20);
  scene.add(fill);

  return {
    envIntensity: 0.45, exposure: 0.85,
    views: {
      wide: { pos: [2.5, 1.7, 9], target: [-0.6, 1.7, -10], fov: 50 },
      gate: { pos: [2.2, 1.45, 1.2], target: [-1.0, 1.15, -6], fov: 38 },
      rev: { pos: [-2.0, 1.5, -10.5], target: [2.5, 1.25, 1.5], fov: 42 },
      win: { pos: [6, 1.5, -3.5], target: [-12, 1.7, -6], fov: 42 },
      cafe: { pos: [6.5, 1.5, -4.0], target: [14, 1.3, -9.5], fov: 42 },
    },
  };
}

function airplane(scene, x, y, z, ry) {
  const g = group(scene, x, y, z, ry);
  const white = mat(0xf7f8fa, { roughness: 0.35, metalness: 0.1 });
  const blue = mat(0x1f4ea3, { roughness: 0.4 });
  const fus = cyl(g, 2, 2, 30, white, 0, 4, 0, { rx: Math.PI / 2, seg: 32 });
  sphere(g, 2, white, 0, 4, 15, { sx: 1, sy: 1, sz: 1.6 });
  const tail = new THREE.Mesh(new THREE.ConeGeometry(2, 6, 32), white);
  tail.rotation.x = -Math.PI / 2;
  tail.position.set(0, 4.4, -18);
  g.add(tail);
  box(g, 0.3, 6, 4, blue, 0, 8, -17, { rx: -0.35 });
  box(g, 30, 0.35, 5, white, 0, 3.2, 1, { ry: 0 });
  box(g, 10, 0.25, 2.4, white, 0, 4.6, -17.5);
  for (const sx of [-6, 6]) cyl(g, 1.0, 1.1, 3.6, mat(0xc9ced6, { metalness: 0.4, roughness: 0.4 }), sx, 2.2, 2.5, { rx: Math.PI / 2 });
  box(g, 4.05, 0.6, 26, blue, 0, 3.6, 0);
  for (let i = 0; i < 18; i++) for (const sx of [-1, 1]) box(g, 0.05, 0.3, 0.22, mat(0x223344), sx * 2.0, 4.8, -11 + i * 1.3);
  for (const [px, pz] of [[0, 11], [-3, 0], [3, 0]]) { cyl(g, 0.12, 0.12, 2.2, mat(0x777777), px, 1.1, pz); cyl(g, 0.55, 0.55, 0.4, mat(0x222222), px, 0.55, pz, { rz: Math.PI / 2 }); }
}

// ============================================================ APARTMENT
export function apartment(scene, variant = 'day') {
  setSeed(22);
  const night = variant === 'night', evening = variant === 'evening';
  const W = 13, D = 9, H = 2.9;
  const floor = mat(0xffffff, { map: tex.wood('#a9774f', [5, 4], 8), roughness: 0.45 });
  const wallM = mat(0xffffff, { map: tex.plain('#efe8dc', 0.03, [6, 2]), roughness: 0.92 });
  L.room(scene, { w: W, d: D, h: H, floor, wall: wallM, ceil: 0xf6f2ea });
  // accent wall behind couch
  box(scene, 6.2, H, 0.02, mat(0xffffff, { map: tex.plain('#9fb29a', 0.03, [4, 2]), roughness: 0.95 }), -3.4, H / 2, -4.49, { cast: false });
  // windows on back wall (living) and right wall (kitchen)
  const outKind = night ? 'night' : evening ? 'dusk' : 'day';
  const vt = viewTex(outKind);
  const outM = outsideMat(vt, night ? 0.8 : 1);
  L.windowPane(scene, -3.4, 1.75, -4.47, 0, 1.9, 1.4, outM, { outScale: 2.2, outDist: 1.2, midY: 0 });
  L.windowPane(scene, -5.4, 1.75, -4.47, 0, 0.8, 1.4, outM, { outScale: 3, outDist: 1.2, mullion: false });
  L.windowPane(scene, 6.47, 1.7, -2.4, -Math.PI / 2, 1.4, 1.3, outM, { outScale: 2.2, outDist: 1.0 });
  // curtains
  const curt = mat(0xe8dcc8, { roughness: 1, map: tex.fabric('#ffffff') });
  for (const x of [-4.55, -2.25]) box(scene, 0.35, 2.3, 0.08, curt, x, 1.55, -4.38, { r: 0.03 });
  box(scene, 3.0, 0.04, 0.04, mat(0x2b2b2b), -3.4, 2.72, -4.36);

  // ---- living area
  L.rug(scene, -3.4, -1.7, 3.4, 2.4, 0xd8c4a4);
  const couch = L.couch(scene, -3.4, -3.55, 0, 0xd9a441, 2.6);
  couch.name = 'couch';
  const ct = L.table(scene, -3.4, -1.75, 1.2, 0.62, 0.42, mat(0xffffff, { map: tex.wood('#7d5236', [1, 1], 3), roughness: 0.4 }), mat(0x2b2b2b));
  ct.name = 'coffeeTable';
  // stuff on coffee table
  box(ct, 0.3, 0.03, 0.22, mat(0x3a5f8a), -0.3, 0.46, 0.05, { ry: 0.2 });
  cyl(ct, 0.05, 0.04, 0.1, mat(0xffffff), 0.35, 0.5, -0.05);
  box(ct, 0.15, 0.02, 0.06, mat(0x222222), 0.05, 0.455, 0.1, { ry: -0.4 });
  // side table + lamp
  L.table(scene, -5.25, -3.9, 0.45, 0.45, 0.55, mat(0x7d5236, { roughness: 0.5 }), mat(0x7d5236));
  L.lamp(scene, -5.25, -3.9, 0.95, 0xf3e6c8, 0xffcf8a, night ? 3.5 : evening ? 1.5 : 0, night);
  L.tallPlant(scene, -1.55, -3.9, 1.1);
  L.frame(scene, -3.4, 2.62, -4.44, 0, 0.0001, 0.0001, tex.poster(1));
  L.frame(scene, -0.9, 1.7, -4.47, 0, 0.6, 0.8, tex.poster(3));
  // TV wall (front)
  box(scene, 2.2, 0.5, 0.42, mat(0xffffff, { map: tex.wood('#7d5236', [1, 1], 2), roughness: 0.5 }), -3.4, 0.25, 4.25);
  L.tv(scene, -3.4, 1.3, 4.4, Math.PI, 1.5, night ? 0x4a6fbf : 0x1c2433, night ? 1.4 : 0.35);
  if (night) { const tl = new THREE.PointLight(0x7aa0ff, 1.5, 6, 2); tl.position.set(-3.4, 1.3, 3.9); scene.add(tl); }
  L.plant(scene, -1.9, 4.1, 1.0);
  L.bookshelf(scene, -6.3, 0.6, Math.PI / 2, 1.4, 1.9);
  L.guitar(scene, -6.0, 0.05, 2.4, Math.PI / 2 + 0.4, 0.12);
  L.amp(scene, -6.1, 3.1, Math.PI / 2);
  L.lamp(scene, -1.2, 3.9, 1.55, 0xf3e6c8, 0xffcf8a, night ? 4 : evening ? 1.5 : 0, false);
  L.frame(scene, -6.46, 1.8, 2.6, Math.PI / 2, 0.7, 0.5, tex.poster(5));

  // ---- Ivy's bedroom door on the back wall (between areas)
  const ivyDoor = L.door(scene, 0.75, -4.47, 0, 0x8a6a52, variant === 'dooropen' ? 1.2 : 0);
  ivyDoor.name = 'ivyDoor';
  // band sticker on Ivy's door
  plane(scene, 0.25, 0.25, mat(0xffffff, { map: tex.poster(9, ['#1d1d22', '#e63946', '#f1faee']) }), 0.8, 1.55, -4.42);

  // ---- kitchen
  L.cabinetRun(scene, 1.7, 5.1, -4.5, { lower: 0x7b9886, upper: 0xf1eee6, top: 0xece8df });
  // backsplash tiles
  box(scene, 3.4, 0.62, 0.01, mat(0xffffff, { map: tex.tiles('#f5f3ee', '#d9d4cb', 8, [3, 1]), roughness: 0.3 }), 3.4, 1.22, -4.49, { cast: false });
  // spice rack (alphabetical!)
  const rack = group(scene, 2.25, 1.42, -4.4);
  box(rack, 0.8, 0.03, 0.12, mat(0x8a5f40), 0, 0, 0);
  for (let i = 0; i < 8; i++) {
    cyl(rack, 0.03, 0.03, 0.1, mat(0xf4f4f4, { transparent: true, opacity: 0.85 }), -0.35 + i * 0.1, 0.065, 0);
    cyl(rack, 0.03, 0.03, 0.04, mat(pick([0xb5452f, 0xd9a441, 0x3d7a3f, 0x7a4f2a, 0xe1c26a])), -0.35 + i * 0.1, 0.04, 0);
    cyl(rack, 0.032, 0.032, 0.02, mat(0x222222), -0.35 + i * 0.1, 0.12, 0);
  }
  // stove + sink details
  box(scene, 0.62, 0.02, 0.5, mat(0x1d1d1d, { roughness: 0.2 }), 4.2, 0.905, -4.15);
  for (const [dx, dz] of [[-0.14, -0.1], [0.14, -0.1], [-0.14, 0.12], [0.14, 0.12]]) cyl(scene, 0.08, 0.08, 0.005, mat(0x444444), 4.2 + dx, 0.92, -4.15 + dz);
  box(scene, 0.55, 0.02, 0.4, mat(0xb0b5ba, { metalness: 0.7, roughness: 0.25 }), 2.6, 0.905, -4.15);
  cyl(scene, 0.015, 0.015, 0.3, mat(0xb0b5ba, { metalness: 0.9, roughness: 0.2 }), 2.6, 1.05, -4.38);
  L.fridge(scene, 5.75, -4.1, 0);
  // kettle, bowl
  cyl(scene, 0.09, 0.1, 0.2, mat(0xe24c3f, { roughness: 0.3 }), 3.5, 1.0, -4.2);
  sphere(scene, 0.12, mat(0xf5f0e6), 1.95, 0.95, -4.15, { sx: 1, sy: 0.5 });
  // island
  const island = group(scene, 3.4, 0, -1.9);
  island.name = 'island';
  box(island, 2.3, 0.88, 0.95, mat(0x7b9886, { roughness: 0.55 }), 0, 0.44, 0);
  box(island, 2.45, 0.05, 1.1, mat(0xf3f0ea, { roughness: 0.25 }), 0, 0.905, 0);
  for (const x of [-0.75, 0, 0.75]) L.stool(island, x, 0.85, mat(0x2b2b2b, { metalness: 0.5, roughness: 0.4 }));
  sphere(island, 0.16, mat(0xffffff), -0.6, 0.98, -0.1, { sx: 1, sy: 0.45 });
  for (let i = 0; i < 3; i++) sphere(island, 0.05, mat(pick([0xe24c3f, 0xf2b134, 0x8cc63f])), -0.6 + (i - 1) * 0.06, 1.02, -0.1 + (i % 2) * 0.04);
  L.plant(island, 0.8, -0.15, 0.6, 0xffffff);
  L.pendant(scene, 2.8, H, -1.9, 0xffc97a, night ? 5 : evening ? 2 : 0, 0x2b2b2b, 0.85);
  L.pendant(scene, 4.0, H, -1.9, 0xffc97a, night ? 5 : evening ? 2 : 0, 0x2b2b2b, 0.85);
  // dining table
  const dt = L.table(scene, 3.4, 1.7, 1.7, 0.95, 0.76, mat(0xffffff, { map: tex.wood('#c49a6c', [1, 1], 4), roughness: 0.4 }), mat(0x5a3d28));
  dt.name = 'diningTable';
  cyl(dt, 0.07, 0.06, 0.2, mat(0xffffff, { roughness: 0.3, transparent: true, opacity: 0.6 }), 0, 0.88, 0);
  sphere(dt, 0.07, mat(0xf7a8c4), 0, 1.02, 0, { seg: 8, seg2: 6 });
  sphere(dt, 0.06, mat(0xffffff), 0.06, 1.0, 0.03, { seg: 8, seg2: 6 });
  const chM = mat(0xffffff, { map: tex.wood('#c49a6c', [1, 1], 2), roughness: 0.5 });
  const c1 = L.chair(scene, 2.95, 1.05, 0, chM); c1.name = 'chairFarL';
  const c2 = L.chair(scene, 3.85, 1.05, 0, chM); c2.name = 'chairFarR';
  const c3 = L.chair(scene, 2.95, 2.35, Math.PI, chM); c3.name = 'chairNearL';
  const c4 = L.chair(scene, 3.85, 2.35, Math.PI, chM); c4.name = 'chairNearR';
  L.ceilingLight(scene, 3.4, H, 1.7, 0xfff1d8, night ? 3 : 0, 0.3);
  // front door on right wall + hallway outside
  const fd = L.door(scene, 6.47, 0.4, -Math.PI / 2, 0x3f5f7a, variant === 'dooropen' || variant === 'frontopen' ? 1.45 : 0);
  fd.name = 'frontDoor';
  // cut hole effect: dark hallway box behind the door
  const hall = group(scene, 7.8, 0, 0.4);
  plane(hall, 2.6, 2.6, mat(0xd8cfbf, { roughness: 0.9 }), 0, 0.001, 0, { rx: -Math.PI / 2 });
  plane(hall, 2.6, 2.4, mat(0xcfc6b5), 1.3, 1.2, 0, { ry: -Math.PI / 2 });
  plane(hall, 2.6, 2.4, mat(0xcfc6b5), 0, 1.2, -1.1, {});
  plane(hall, 2.6, 2.4, mat(0xcfc6b5), 0, 1.2, 1.1, { ry: Math.PI });
  L.ceilingLight(hall, 0, 2.4, 0, 0xfff1d8, 3, 0.2);
  box(scene, 0.03, 0.6, 0.3, mat(0x7d5236), 6.45, 1.6, 1.4);
  for (let i = 0; i < 3; i++) cyl(scene, 0.012, 0.012, 0.08, mat(0xc9a64b, { metalness: 0.9 }), 6.4, 1.62, 1.28 + i * 0.12, { rz: Math.PI / 2 });
  box(scene, 0.9, 0.012, 0.6, mat(0x8a5a3a, { roughness: 1 }), 6.0, 0.006, 0.4, { cast: false });
  L.ceilingLight(scene, -3.4, H, -1.0, 0xfff1d8, night ? 2.5 : 0, 0.3);

  // lighting
  if (night) {
    hemi(scene, 0x5a6a9a, 0x3a2a20, 0.35);
    const moon = sun(scene, { color: 0x9db4ff, intensity: 0.35, pos: [-3, 8, -14], target: [-3, 0, 0], area: 10 });
  } else if (evening) {
    hemi(scene, 0xffd9b0, 0x6a4a30, 0.55);
    sun(scene, { color: 0xffa860, intensity: 3.5, pos: [-8, 4.5, -16], target: [-2, 0, 0], area: 10 });
  } else {
    hemi(scene, 0xeaf2ff, 0xa08060, 0.85);
    sun(scene, { color: 0xfff1dc, intensity: 3.2, pos: [-6, 10, -14], target: [-2, 0, 0], area: 10 });
    const fill = new THREE.PointLight(0xfff4e6, 3, 12, 2); fill.position.set(0, 2.5, 2); scene.add(fill);
  }

  return {
    envIntensity: night ? 0.25 : evening ? 0.45 : 0.6,
    views: {
      couch: { pos: [-3.4, 1.15, 1.7], target: [-3.4, 0.95, -3.6], fov: 42, fg: ['coffeeTable'] },
      couchWide: { pos: [-0.8, 1.55, 2.9], target: [-4.0, 0.9, -3.2], fov: 48, fg: ['coffeeTable'] },
      tv: { pos: [-3.4, 1.42, -4.35], target: [-3.4, 1.0, 4.4], fov: 56, fg: ['couch'] },
      kitchen: { pos: [1.2, 1.45, 1.0], target: [3.8, 1.1, -3.6], fov: 46, fg: ['island'] },
      table: { pos: [3.4, 1.28, 4.3], target: [2.6, 1.02, -2.5], fov: 42, fg: ['diningTable', 'chairNearL', 'chairNearR'] },
      tableSide: { pos: [0.4, 1.22, 1.75], target: [5.5, 1.0, 1.7], fov: 40, fg: ['diningTable'] },
      door: { pos: [4.0, 1.45, 2.1], target: [6.6, 1.2, 0.3], fov: 42 },
      hall: { pos: [3.2, 1.5, 1.0], target: [0.8, 1.15, -4.5], fov: 46 },
      wide: { pos: [5.9, 2.0, 4.1], target: [-2.0, 0.85, -2.6], fov: 56, fg: [] },
      guitar: { pos: [-2.6, 1.2, 0.2], target: [-6.0, 1.0, 2.4], fov: 46 },
    },
  };
}

// ============================================================ BEDROOMS
export function bedroom(scene, who = 'cody') {
  setSeed(who === 'cody' ? 31 : who === 'ethan' ? 32 : 33);
  const W = 5.2, D = 4.6, H = 2.7;
  const pal = {
    cody: { wall: '#7f93a8', floor: '#b07d52', sheet: 0x2f4f8a, accent: 0x3a6ea5, rug: 0x3c4a66 },
    ethan: { wall: '#2e3350', floor: '#6b4f3a', sheet: 0x3a3f58, accent: 0x9b5de5, rug: 0x1f2233 },
    ivy: { wall: '#6d2f3a', floor: '#5a4030', sheet: 0x1d1d22, accent: 0xe63946, rug: 0x2b2b2b },
  }[who];
  const floor = mat(0xffffff, { map: tex.wood(pal.floor, [3, 3], 7), roughness: 0.55 });
  const wallM = mat(0xffffff, { map: tex.plain(pal.wall, 0.03, [4, 2]), roughness: 0.95 });
  L.room(scene, { w: W, d: D, h: H, floor, wall: wallM, ceil: 0xe9e6e0 });
  const outM = outsideMat(viewTex('night'), 0.9);
  L.windowPane(scene, 0.6, 1.55, -2.28, 0, 1.3, 1.2, outM, { outScale: 2.4, outDist: 1.0 });
  box(scene, 1.6, 0.05, 0.25, mat(0xf2efe8), 0.6, 0.92, -2.18);
  L.bed(scene, -1.55, -1.15, 0, pal.sheet, who === 'ethan' ? 0x2b2b2b : 0x6b4a33);
  L.rug(scene, 0.2, 0.4, 2.2, 1.6, pal.rug);
  // nightstand + lamp
  L.table(scene, -0.45, -2.0, 0.42, 0.38, 0.5, mat(0x7d5236, { roughness: 0.6 }), mat(0x7d5236));
  L.lamp(scene, -0.45, -2.0, 0.85, 0xf3e6c8, 0xffc070, 2.2, true);
  // desk on right wall
  L.desk(scene, 2.2, 0.1, -Math.PI / 2, who === 'cody' ? 0xf2efe8 : 0x1d1d22, true, who === 'ethan' ? 0x6a3fbf : 0x3a6ea5);
  const chair = L.officeChair(scene, 1.45, 0.15, Math.PI / 2 + (who === 'ethan' ? Math.PI : 0), who === 'ethan' ? 0xb3262e : 0x2b2f3a);
  chair.name = 'chair';
  if (who === 'ethan') {
    // gaming setup: second monitor + LED strip + snacks
    box(scene, 0.03, 0.42, 0.7, mat(0x111111), 2.45, 1.12, -0.7);
    plane(scene, 0.66, 0.38, emissive(0x2ec4b6, 1.2), 2.43, 1.12, -0.7, { ry: -Math.PI / 2 });
    box(scene, W, 0.03, 0.03, emissive(0x9b5de5, 4), 0, H - 0.05, -D / 2 + 0.03, { cast: false });
    box(scene, 0.03, 0.03, D, emissive(0x00bbf9, 4), W / 2 - 0.03, H - 0.05, 0, { cast: false });
    const p1 = new THREE.PointLight(0x9b5de5, 3, 6, 2); p1.position.set(-1, 2.4, -1.8); scene.add(p1);
    const p2 = new THREE.PointLight(0x00bbf9, 2.5, 6, 2); p2.position.set(2.2, 2.4, 0.5); scene.add(p2);
    for (let i = 0; i < 3; i++) box(scene, 0.16, 0.24, 0.06, mat(pick([0xf4a261, 0xe63946, 0x2a9d8f])), 2.05, 0.9, 0.6 + i * 0.18, { rz: 0.2 });
  }
  if (who === 'ivy') {
    L.amp(scene, 1.0, -1.9, 0);
    L.guitar(scene, 1.6, 0.05, -2.05, 0.2, -0.15, 0xc2242b);
    L.stringLights(scene, V3(-2.5, 2.3, -2.25), V3(2.5, 2.3, -2.25), 0.3, 22, 0xffc070, 5);
    // clothes pile
    for (let i = 0; i < 5; i++) sphere(scene, 0.22, mat(pick([0x2b2b33, 0x5a6b8a, 0xc9474b, 0xe8e8e8])), -0.2 + rr(-0.3, 0.3), 0.08, 1.4 + rr(-0.3, 0.3), { sx: 1.4, sy: 0.4 });
  }
  if (who === 'cody') {
    sphere(scene, 0.12, mat(0xd9712b, { roughness: 0.7 }), 1.9, 0.12, -1.6);
    const mir = group(scene, -2.58, 0, 1.25, Math.PI / 2);
    box(mir, 0.7, 1.75, 0.04, mat(0x2b2b2b), 0, 1.0, 0);
    const mirM = mat(0xcfe0ee, { roughness: 0.05, metalness: 0.9 });
    const m = plane(mir, 0.6, 1.65, mirM, 0, 1.0, 0.025, {});
    m.name = 'mirror';
  }
  L.bookshelf(scene, 2.1, -1.95, 0, 0.8, 1.6, who === 'cody' ? 0xf2efe8 : 0x2b2b2b);
  for (let i = 0; i < 3; i++) L.frame(scene, -2.0 + i * 0.75, 1.75 + (i % 2) * 0.15, -2.28, 0, 0.45, 0.6, tex.poster(i + (who === 'ivy' ? 20 : who === 'ethan' ? 10 : 0)));
  L.frame(scene, -2.58, 1.7, -0.2, Math.PI / 2, 0.6, 0.85, tex.poster(who === 'cody' ? 41 : 42));
  hemi(scene, 0x4a5a8a, 0x2a2020, who === 'ethan' ? 0.3 : 0.42);
  sun(scene, { color: 0x9db4ff, intensity: 0.4, pos: [1, 7, -12], target: [0, 0, 0], area: 5 });
  const ceilL = new THREE.PointLight(0xffe1b8, who === 'ethan' ? 1.5 : 2.5, 8, 2);
  ceilL.position.set(0.3, 2.4, 0.8);
  scene.add(ceilL);
  return {
    envIntensity: 0.22,
    views: {
      bed: { pos: [0.35, 1.15, 1.65], target: [-1.35, 0.95, -0.9], fov: 46 },
      desk: { pos: [-0.9, 1.2, 0.45], target: [2.4, 1.0, 0.05], fov: 46, fg: [] },
      chair: { pos: [-0.7, 1.15, 0.9], target: [1.6, 1.0, 0.1], fov: 44, fg: [] },
      top: { pos: [-1.55, 2.62, -0.95], target: [-1.55, 0, -1.0], fov: 55, up: [0, 0, -1] },
      window: { pos: [-0.4, 1.4, 1.9], target: [0.7, 1.3, -2.3], fov: 44 },
      mirror: { pos: [0.4, 1.45, 0.4], target: [-2.6, 1.1, 1.35], fov: 44 },
    },
  };
}

// ============================================================ CAR (night drive)
export function car(scene) {
  setSeed(44);
  // street
  plane(scene, 40, 400, mat(0x2a2c31, { roughness: 0.55, metalness: 0.1 }), 0, 0, -100, { rx: -Math.PI / 2 });
  for (let z = -300; z < 30; z += 6) box(scene, 0.14, 0.01, 2.6, emissive(0xd9d2b0, 0.4), 0, 0.005, z, { cast: false });
  for (const sx of [-1, 1]) {
    box(scene, 5, 0.18, 400, mat(0x6c6f76, { roughness: 0.8 }), sx * 9.5, 0.09, -100);
    for (let z = -250; z < 20; z += 18) {
      cyl(scene, 0.08, 0.1, 6, mat(0x333333), sx * 7.6, 3, z);
      box(scene, 1.4, 0.08, 0.2, mat(0x333333), sx * 7.0, 6, z);
      sphere(scene, 0.22, emissive(0xffc777, 6), sx * 6.4, 5.9, z, { cast: false });
      if (z > -120) { const l = new THREE.PointLight(0xffb85c, 16, 22, 2); l.position.set(sx * 6.4, 5.6, z); scene.add(l); }
    }
  }
  L.cityBackdrop(scene, { z: -20, x: -24, w: 20, count: 22, depth: 260, night: true, seed: 5, minH: 8, maxH: 40 });
  L.cityBackdrop(scene, { z: -20, x: 24, w: 20, count: 22, depth: 260, night: true, seed: 9, minH: 8, maxH: 40 });
  skyDome(scene, tex.sky('#070b1e', '#16204a', '#3a3560', 160));
  scene.fog = new THREE.Fog(0x1a1f3a, 25, 140);

  // the car (faces +z)
  const C = group(scene, 0, 0, 0);
  const paint = mat(0x2f6f9f, { roughness: 0.25, metalness: 0.5 });
  const dark = mat(0x16171c, { roughness: 0.6 });
  const fg = [];
  const hood = box(C, 1.86, 0.32, 1.5, paint, 0, 0.78, 1.55, { r: 0.08, rx: 0.06 }); fg.push(hood);
  const bumper = box(C, 1.9, 0.34, 0.3, paint, 0, 0.5, 2.3, { r: 0.08 }); fg.push(bumper);
  for (const sx of [-0.62, 0.62]) { const hl = box(C, 0.42, 0.12, 0.05, emissive(0xfff4dc, 2.5), sx, 0.72, 2.42, { cast: false }); fg.push(hl); }
  // body sides (lower doors)
  for (const sx of [-1, 1]) {
    const side = box(C, 0.12, 0.6, 3.4, paint, sx * 0.92, 0.68, -0.15, { r: 0.05 }); fg.push(side);
  }
  // dashboard
  const dash = box(C, 1.76, 0.24, 0.5, dark, 0, 0.98, 0.78, { r: 0.06 }); fg.push(dash);
  // A-pillars + roof
  for (const sx of [-1, 1]) {
    const p = box(C, 0.09, 0.82, 0.09, paint, sx * 0.86, 1.32, 0.55, { rx: -0.75 }); fg.push(p);
  }
  const roof = box(C, 1.76, 0.07, 1.5, paint, 0, 1.62, -0.6, { r: 0.03 }); fg.push(roof);
  const frontEdge = box(C, 1.76, 0.07, 0.08, paint, 0, 1.6, 0.18); fg.push(frontEdge);
  // steering wheel (driver = +x side, which is screen-right when looking from the front)
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 10, 32), dark);
  wheel.position.set(0.42, 1.06, 0.5);
  wheel.rotation.x = -0.45;
  C.add(wheel); fg.push(wheel);
  const col = cyl(C, 0.03, 0.03, 0.3, dark, 0.42, 1.0, 0.62, { rx: -1.1 }); fg.push(col);
  // rear-view mirror
  const rvm = box(C, 0.24, 0.07, 0.03, dark, 0, 1.5, 0.3); fg.push(rvm);
  // wipers
  for (const sx of [-0.4, 0.35]) { const w = box(C, 0.6, 0.02, 0.02, dark, sx, 1.0, 0.95, { rz: 0.15 }); fg.push(w); }
  // interior: seats, rear seat, rear window frame
  const seatM = mat(0x2b2d33, { roughness: 0.85, map: tex.fabric('#555555') });
  for (const sx of [-0.42, 0.42]) {
    box(C, 0.52, 0.16, 0.52, seatM, sx, 0.48, -0.05, { r: 0.05 });
    box(C, 0.52, 0.74, 0.14, seatM, sx, 0.92, -0.38, { r: 0.06, rx: -0.12 });
    box(C, 0.28, 0.2, 0.12, seatM, sx, 1.4, -0.45, { r: 0.05 });
  }
  box(C, 1.6, 0.5, 0.2, seatM, 0, 0.75, -1.3, { r: 0.06 });
  box(C, 1.76, 0.07, 0.07, paint, 0, 1.58, -1.38);
  for (const sx of [-1, 1]) box(C, 0.08, 0.6, 0.08, paint, sx * 0.86, 1.3, -1.38, { rx: 0.5 });
  box(C, 1.7, 0.02, 2.6, mat(0x1d1e22), 0, 0.38, -0.3, { cast: false });
  // wheels
  for (const sx of [-0.95, 0.95]) for (const sz of [1.4, -1.4]) cyl(C, 0.34, 0.34, 0.24, mat(0x111111), sx, 0.34, sz, { rz: Math.PI / 2 });
  const ws = plane(C, 1.7, 0.95, new THREE.MeshStandardMaterial({ color: 0xaaccff, transparent: true, opacity: 0.07, roughness: 0.02, metalness: 0.6 }), 0, 1.3, 0.55, { rx: -0.82, receive: false });
  fg.push(ws);
  fg.forEach((m, i) => (m.name = 'carfg' + i));
  const interior = new THREE.PointLight(0x8fb0ff, 0.6, 3, 2);
  interior.position.set(0, 1.45, -0.2);
  scene.add(interior);
  const dashGlow = new THREE.PointLight(0x5ad1ff, 0.5, 2, 2);
  dashGlow.position.set(0.3, 1.1, 0.55);
  scene.add(dashGlow);
  hemi(scene, 0x3a4a7a, 0x1a1410, 0.5);
  const key = new THREE.SpotLight(0xffc98a, 6, 10, 0.7, 0.6, 2);
  key.position.set(2.5, 4, 2.5);
  key.target.position.set(0, 1.0, -0.2);
  scene.add(key.target);
  scene.add(key);
  const names = fg.map((m) => m.name);
  return {
    envIntensity: 0.2,
    views: {
      front: { pos: [0, 1.36, 2.75], target: [0, 1.14, -0.3], fov: 42, fg: names },
      driver: { pos: [0.25, 1.36, 2.4], target: [0.42, 1.18, -0.3], fov: 30, fg: names },
      passenger: { pos: [-0.25, 1.36, 2.4], target: [-0.42, 1.18, -0.3], fov: 30, fg: names },
      outside: { pos: [4.5, 1.35, 6.5], target: [0, 0.9, 0], fov: 42, fg: [] },
    },
  };
}

// ============================================================ ROOFTOP (night)
export function rooftop(scene) {
  setSeed(55);
  const floor = mat(0xffffff, { map: tex.tiles('#8a8c90', '#6d6f73', 3, [8, 6], 0.08), roughness: 0.85 });
  plane(scene, 16, 12, floor, 0, 0, 0, { rx: -Math.PI / 2 });
  const par = mat(0xffffff, { map: tex.brick('#7a4a3a', '#a89a8a', [6, 1]), roughness: 0.9 });
  box(scene, 16.5, 1.05, 0.28, par, 0, 0.52, -6.1);
  box(scene, 0.28, 1.05, 12.2, par, -8.1, 0.52, 0);
  box(scene, 0.28, 1.05, 12.2, par, 8.1, 0.52, 0);
  box(scene, 16.5, 1.05, 0.28, par, 0, 0.52, 6.1);
  for (const [w, d, x, z] of [[16.6, 0.4, 0, -6.1], [0.4, 12.3, -8.1, 0], [0.4, 12.3, 8.1, 0], [16.6, 0.4, 0, 6.1]]) box(scene, w, 0.06, d, mat(0x9a9a9a), x, 1.07, z);
  // city all around
  L.cityBackdrop(scene, { z: -40, x: 0, w: 260, count: 70, depth: 140, night: true, seed: 3, minH: 10, maxH: 70 });
  L.cityBackdrop(scene, { z: 0, x: -45, w: 120, count: 30, depth: 60, night: true, seed: 7, minH: 8, maxH: 50, ry: Math.PI / 2 });
  L.cityBackdrop(scene, { z: 0, x: 45, w: 120, count: 30, depth: 60, night: true, seed: 8, minH: 8, maxH: 50, ry: -Math.PI / 2 });
  L.cityBackdrop(scene, { z: 45, x: 0, w: 200, count: 40, depth: 60, night: true, seed: 12, minH: 8, maxH: 50, ry: Math.PI });
  skyDome(scene, tex.sky('#050816', '#141c40', '#3b2f5c', 300, [0.72, 0.18, 30, 'rgba(255,255,235,1)']));
  const moon = sphere(scene, 6, new THREE.MeshBasicMaterial({ color: 0xfff6dc, fog: false }), 120, 110, -280, { cast: false });
  scene.fog = new THREE.Fog(0x1b2142, 40, 220);
  // stairwell bulkhead with door
  const bh = group(scene, 5.8, 0, 4.3);
  box(bh, 3.2, 2.7, 2.6, mat(0xffffff, { map: tex.brick('#7a4a3a', '#a89a8a', [2, 1]), roughness: 0.9 }), 0, 1.35, 0);
  box(bh, 3.4, 0.12, 2.8, mat(0x555555), 0, 2.76, 0);
  const d = L.door(bh, -1.61, 0, -Math.PI / 2, 0x4a5560);
  d.name = 'roofDoor';
  const wl = new THREE.PointLight(0xffc477, 4, 7, 2);
  wl.position.set(-1.9, 2.45, 0);
  bh.add(wl);
  sphere(bh, 0.08, emissive(0xffd590, 4), -1.68, 2.45, 0, { cast: false });
  // water tower
  const wt = group(scene, -6.2, 0, 4.2);
  for (const [x, z] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) box(wt, 0.12, 3, 0.12, mat(0x3a3a3a), x, 1.5, z);
  cyl(wt, 1.3, 1.3, 2.4, mat(0x7a5a40, { map: tex.wood('#7a5a40', [3, 1], 10) }), 0, 4.2, 0);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.45, 0.9, 24), mat(0x3a3a3a));
  cone.position.set(0, 5.85, 0);
  wt.add(cone);
  // AC units
  for (const [x, z] of [[2.5, 3.8], [-3.5, 4.6]]) { box(scene, 1.2, 0.9, 0.9, mat(0xb8bcc2, { metalness: 0.4, roughness: 0.5 }), x, 0.45, z); cyl(scene, 0.3, 0.3, 0.03, mat(0x333333), x, 0.91, z); }
  // string light posts + lights
  const postM = mat(0x2b2b2b);
  const posts = [[-6.5, -5.3], [6.5, -5.3], [-6.5, 1.5], [6.5, 1.5]];
  for (const [x, z] of posts) cyl(scene, 0.05, 0.05, 2.8, postM, x, 1.4, z);
  const P = (i) => V3(posts[i][0], 2.75, posts[i][1]);
  L.stringLights(scene, P(0), P(1), 0.5, 26, 0xffcf80, 6);
  L.stringLights(scene, P(2), P(3), 0.5, 26, 0xffcf80, 6);
  L.stringLights(scene, P(0), P(3), 0.7, 30, 0xffcf80, 7);
  L.stringLights(scene, P(1), P(2), 0.7, 30, 0xffcf80, 0);
  // bench facing the city
  const bench = group(scene, 0, 0, -4.4, 0);
  bench.name = 'bench';
  const wm = mat(0xffffff, { map: tex.wood('#8a5f40', [1, 1], 3), roughness: 0.6 });
  for (let i = 0; i < 3; i++) box(bench, 2.0, 0.04, 0.12, wm, 0, 0.45, -0.15 + i * 0.14);
  for (let i = 0; i < 2; i++) box(bench, 2.0, 0.1, 0.03, wm, 0, 0.7 + i * 0.16, 0.25, { rx: 0.15 });
  for (const sx of [-0.9, 0.9]) { box(bench, 0.06, 0.45, 0.4, postM, sx, 0.22, 0); box(bench, 0.06, 0.5, 0.05, postM, sx, 0.72, 0.26); }
  // picnic setup: blanket, candles, speaker, notebook
  box(scene, 2.2, 0.01, 1.6, mat(0xc9474b, { map: tex.check('#c9474b', '#f2e9dc', 6) }), -2.6, 0.006, -2.4, { ry: 0.3, cast: false });
  for (let i = 0; i < 5; i++) { cyl(scene, 0.05, 0.05, 0.12, mat(0xfff1d0), -3.4 + i * 0.4, 0.06, -3.6); sphere(scene, 0.02, emissive(0xffb347, 6), -3.4 + i * 0.4, 0.14, -3.6, { cast: false }); }
  box(scene, 0.25, 0.14, 0.12, mat(0x222222, { roughness: 0.4 }), -2.2, 0.08, -2.1);
  box(scene, 0.3, 0.02, 0.22, mat(0xf3efe5), -2.9, 0.02, -2.2, { ry: 0.4 });
  L.plant(scene, -7.4, -5.4, 1.1, 0x9a6a4a);
  L.plant(scene, 7.4, -5.4, 1.1, 0x9a6a4a);
  hemi(scene, 0x3d4a85, 0x221a1a, 0.45);
  sun(scene, { color: 0x9db4ff, intensity: 0.5, pos: [20, 30, -40], target: [0, 0, 0], area: 12 });
  const warm = new THREE.PointLight(0xffc477, 4, 10, 2); warm.position.set(0, 2.2, -3.6); scene.add(warm);
  return {
    envIntensity: 0.2,
    views: {
      wide: { pos: [-5.2, 1.75, 5.0], target: [0.8, 1.3, -4.5], fov: 52 },
      bench: { pos: [0.1, 1.02, -5.85], target: [0, 0.95, -2.0], fov: 52, fg: [] },
      back: { pos: [0.1, 1.35, -1.4], target: [0, 1.2, -16], fov: 44, fg: ['bench'] },
      door: { pos: [0.6, 1.5, 0.4], target: [4.4, 1.15, 4.4], fov: 44 },
      stand: { pos: [-2.3, 1.45, -1.9], target: [-0.6, 1.25, -6.2], fov: 40 },
      sky: { pos: [0, 1.6, -5.5], target: [0, 8, -60], fov: 50 },
    },
  };
}

// ============================================================ RESTAURANT
export function restaurant(scene) {
  setSeed(66);
  const W = 10, D = 8, H = 3.2;
  const floor = mat(0xffffff, { map: tex.wood('#6b4630', [4, 4], 9), roughness: 0.5 });
  const brick = mat(0xffffff, { map: tex.brick('#a0583d', '#d6c6b2', [5, 2]), roughness: 0.9 });
  const plaster = mat(0xffffff, { map: tex.plain('#efe1c8', 0.04, [4, 2]), roughness: 0.95 });
  L.room(scene, { w: W, d: D, h: H, floor, wall: { back: brick, left: brick, right: plaster, front: plaster }, ceil: 0x3b2a20 });
  for (let x = -4.5; x <= 4.5; x += 1.5) box(scene, 0.18, 0.18, D, mat(0x3a2618), x, H - 0.09, 0);
  // window wall (right, x=5): two big windows with dusk street
  const outM = outsideMat(viewTex('dusk'), 1.0);
  for (const z of [-2.6, 0.2, 2.9]) L.windowPane(scene, 4.98, 1.55, z, -Math.PI / 2, 2.0, 1.6, outM, { outScale: 2.0, outDist: 1.5, frame: 0x2b1d14 });
  // booths along window wall
  const leather = mat(0x8a1f24, { roughness: 0.5 });
  const wood = mat(0xffffff, { map: tex.wood('#5a3a26', [1, 1], 3), roughness: 0.5 });
  const cloth = mat(0xffffff, { map: tex.check('#b8292b', '#fbf4e8', 10), roughness: 0.9 });
  const booth = (z, face, name) => {
    const g = group(scene, 4.15, 0, z, face > 0 ? 0 : Math.PI);
    g.name = name;
    box(g, 1.5, 0.45, 0.55, leather, 0, 0.23, 0, { r: 0.06 });
    box(g, 1.5, 1.3, 0.14, leather, 0, 0.65, -0.33, { r: 0.06 });
    box(g, 1.56, 0.08, 0.2, wood, 0, 1.32, -0.33);
    return g;
  };
  booth(-0.95, 1, 'boothCody');
  booth(0.95, -1, 'boothIvy');
  booth(-1.75, -1, 'boothAva');
  booth(-3.55, 1, 'boothB2');
  const tableA = L.table(scene, 4.15, 0, 1.3, 0.85, 0.76, cloth, wood);
  tableA.name = 'tableA';
  const tableB = L.table(scene, 4.15, -2.65, 1.3, 0.85, 0.76, cloth, wood);
  tableB.name = 'tableB';
  for (const tb of [tableA, tableB]) {
    cyl(tb, 0.05, 0.05, 0.2, mat(0x2f5a2a, { roughness: 0.2, transparent: true, opacity: 0.85 }), -0.45, 0.88, 0);
    cyl(tb, 0.012, 0.012, 0.1, mat(0xfff6e0), -0.45, 1.03, 0);
    sphere(tb, 0.018, emissive(0xffb347, 8), -0.45, 1.09, 0, { cast: false });
    for (const dz of [-0.24, 0.24]) {
      cyl(tb, 0.14, 0.12, 0.015, mat(0xffffff, { roughness: 0.3 }), 0.1, 0.79, dz);
      cyl(tb, 0.035, 0.03, 0.14, mat(0xe8f0f4, { transparent: true, opacity: 0.4, roughness: 0.05 }), 0.38, 0.86, dz);
    }
    const cl = new THREE.PointLight(0xffa64d, 0.9, 3, 2);
    cl.position.set(-0.45, 1.2, 0);
    tb.add(cl);
  }
  // middle tables
  for (const [x, z] of [[0.5, -2.2], [0.8, 1.2], [-2.2, -0.6], [-2.0, 2.4]]) {
    L.table(scene, x, z, 0.9, 0.9, 0.76, cloth, wood, { round: true });
    L.chair(scene, x - 0.6, z, Math.PI / 2, wood);
    L.chair(scene, x + 0.6, z, -Math.PI / 2, wood);
    cyl(scene, 0.04, 0.04, 0.18, mat(0x2f5a2a, { transparent: true, opacity: 0.85 }), x, 0.87, z);
    sphere(scene, 0.016, emissive(0xffb347, 8), x, 1.0, z, { cast: false });
  }
  // pendants
  for (const [x, z] of [[4.15, 0], [4.15, -2.65], [0.5, -2.2], [0.8, 1.2], [-2.2, -0.6], [-2.0, 2.4]]) L.pendant(scene, x, H, z, 0xffb062, 3.2, 0xb87333, 1.1);
  // wine shelf + bar on back wall
  const shelf = group(scene, -2.5, 0, -3.8);
  box(shelf, 3.2, 0.95, 0.6, wood, 0, 0.48, 0.25);
  box(shelf, 3.3, 0.05, 0.7, mat(0x2b1d14, { roughness: 0.3 }), 0, 0.97, 0.25);
  for (let r = 0; r < 4; r++) {
    box(shelf, 3.0, 0.03, 0.25, wood, 0, 1.4 + r * 0.38, -0.05);
    for (let i = 0; i < 12; i++) cyl(shelf, 0.035, 0.035, 0.28, mat(pick([0x2f5a2a, 0x5a1a22, 0x3a2a1a])), -1.35 + i * 0.245, 1.56 + r * 0.38, -0.05);
  }
  // framed pictures, plants, door
  for (let i = 0; i < 3; i++) L.frame(scene, -4.97, 1.9, -1.5 + i * 1.6, Math.PI / 2, 0.7, 0.55, tex.poster(30 + i, ['#f2e3c6', '#2f5a2a', '#b8292b']), 0x6b4a2a);
  L.tallPlant(scene, -4.4, 3.4, 1.0);
  L.tallPlant(scene, 4.4, 3.5, 0.9);
  const door = L.door(scene, -3.0, 3.98, Math.PI, 0x4a2c1c);
  door.name = 'entrance';
  plane(scene, 0.55, 0.75, mat(0x223355, { emissive: 0x334477, emissiveIntensity: 0.6, roughness: 0.1 }), -3.0, 1.55, 3.93, { ry: Math.PI });
  const sign = tex.text(['Trattoria Luna'], { w: 1024, h: 200, bg: '#2b1d14', fg: '#f4d6a0', font: 'italic bold 110px Georgia' });
  box(scene, 2.2, 0.45, 0.06, new THREE.MeshStandardMaterial({ map: sign, emissiveMap: sign, emissive: 0xffffff, emissiveIntensity: 0.5 }), 0.5, 2.55, -3.96);
  // string lights along the beams
  L.stringLights(scene, V3(-4.8, 3.0, -3.8), V3(4.8, 3.0, 3.8), 0.4, 34, 0xffc070, 0);
  hemi(scene, 0xffd2a0, 0x3a2418, 0.45);
  const dusk = sun(scene, { color: 0x7f9cff, intensity: 0.6, pos: [20, 8, 4], target: [3, 0, 0], area: 8 });
  return {
    envIntensity: 0.3,
    views: {
      side: { pos: [1.55, 1.24, 0], target: [5.0, 1.0, 0], fov: 46, fg: ['tableA'] },
      cody: { pos: [4.15, 1.32, 2.4], target: [4.15, 1.04, -1.6], fov: 40, fg: ['tableA'], hide: ['boothIvy'] },
      ivy: { pos: [4.15, 1.34, -2.3], target: [4.15, 1.04, 1.6], fov: 42, fg: ['tableA'], hide: ['boothCody', 'boothAva'] },
      door: { pos: [3.0, 1.35, -0.6], target: [-3.0, 1.15, 4.0], fov: 46 },
      wide: { pos: [-4.2, 1.95, -3.3], target: [3.6, 0.9, 1.0], fov: 56 },
      booth: { pos: [2.1, 1.3, 0.9], target: [4.5, 1.1, -1.6], fov: 42, fg: ['tableA'] },
    },
  };
}

// ============================================================ BAKERY
export function bakery(scene) {
  setSeed(77);
  const W = 8, D = 6, H = 3.0;
  const floor = mat(0xffffff, { map: tex.check('#2b2b2b', '#f2f0ea', 8, [3, 3]), roughness: 0.35 });
  const wallM = mat(0xffffff, { map: tex.plain('#bfe3d0', 0.03, [4, 2]), roughness: 0.95 });
  L.room(scene, { w: W, d: D, h: H, floor, wall: wallM, ceil: 0xfbf8f2 });
  const counter = group(scene, 0, 0, -0.6);
  counter.name = 'counter';
  box(counter, 4.2, 0.95, 0.75, mat(0xffffff, { map: tex.wood('#c49a6c', [2, 1], 6), roughness: 0.5 }), 0, 0.48, 0);
  box(counter, 4.3, 0.05, 0.85, mat(0xf3f0ea, { roughness: 0.3 }), 0, 0.98, 0);
  const glassM = new THREE.MeshStandardMaterial({ color: 0xe8f4fa, transparent: true, opacity: 0.18, roughness: 0.05 });
  box(counter, 2.4, 0.5, 0.6, glassM, -0.6, 1.26, 0, { cast: false });
  plane(counter, 2.3, 0.4, mat(0xffffff, { map: tex.pastry(), roughness: 0.6 }), -0.6, 1.1, 0.0, { rx: -Math.PI / 2 + 0.3 });
  box(counter, 0.4, 0.3, 0.35, mat(0x2b2b2b, { roughness: 0.4 }), 1.4, 1.15, 0);
  // shelves with bread
  for (let r = 0; r < 3; r++) {
    box(scene, 3.6, 0.04, 0.4, mat(0x8a5f40), 0, 1.2 + r * 0.45, -2.8);
    for (let i = 0; i < 9; i++) sphere(scene, 0.13, mat(pick([0xc9853f, 0xd99a55, 0xb06b2c, 0xe7b36d]), { roughness: 0.8 }), -1.6 + i * 0.4, 1.32 + r * 0.45, -2.8, { sx: 1.6, sy: 0.6, sz: 0.9 });
  }
  const menu = tex.text(['MENU', 'Croissant  3', 'Baguette  4', 'Cinnamon Roll  4', 'Latte  5'], { w: 512, h: 512, bg: '#2b2f2b', fg: '#f3f0e6', font: 'bold 52px Georgia' });
  box(scene, 1.6, 1.6, 0.04, mat(0xffffff, { map: menu, roughness: 0.9 }), 2.8, 1.8, -2.96);
  for (const x of [-1.2, 0, 1.2]) L.pendant(scene, x, H, -0.6, 0xffd08a, 3, 0xf3f0ea, 0.8);
  L.plant(scene, -3.4, -2.6, 1.2);
  L.windowPane(scene, -3.98, 1.5, 0.8, Math.PI / 2, 1.6, 1.5, outsideMat(viewTex('day'), 1), { outScale: 2.2, outDist: 1 });
  hemi(scene, 0xf2f6ff, 0xb08a60, 0.95);
  sun(scene, { color: 0xfff1dc, intensity: 2.6, pos: [-10, 9, 6], target: [0, 0, -1], area: 7 });
  return {
    envIntensity: 0.7,
    views: { counter: { pos: [0.6, 1.5, 3.0], target: [0, 1.2, -2.0], fov: 44, fg: ['counter'] } },
  };
}

// ============================================================ STREET (london rain / evening)
export function street(scene, variant = 'london') {
  setSeed(88);
  const london = variant === 'london';
  plane(scene, 14, 200, mat(0x2d3036, { roughness: london ? 0.12 : 0.6, metalness: london ? 0.4 : 0.1 }), 0, 0, -60, { rx: -Math.PI / 2 });
  for (let z = -150; z < 20; z += 7) box(scene, 0.14, 0.01, 3, mat(0xe8e4d8), 0, 0.006, z, { cast: false });
  for (const sx of [-1, 1]) {
    box(scene, 4, 0.16, 200, mat(0x8a8d93, { roughness: london ? 0.25 : 0.8, metalness: london ? 0.2 : 0 }), sx * 9, 0.08, -60);
    // facades
    for (let i = 0; i < 14; i++) {
      const z = 12 - i * 12;
      const h = rr(10, 18);
      const col = london ? pick(['#a05a43', '#c9b99a', '#8a4a38', '#d8cdb8']) : pick(['#c97b5a', '#e0c9a6', '#8f9aab', '#b5654a']);
      const t = tex.windows(i + (sx > 0 ? 50 : 0), london ? 0.15 : 0.5, 4, 5, col, true);
      const m = new THREE.MeshStandardMaterial({ map: t.map, emissiveMap: t.em, emissive: 0xffffff, emissiveIntensity: london ? 0.3 : 1.1, roughness: 0.9 });
      m.map.repeat.set(1, 1);
      box(scene, 6, h, 11.8, m, sx * 14, h / 2, z);
      box(scene, 0.3, 2.6, 8, mat(london ? 0x223344 : 0x2b1d14, { roughness: 0.2, emissive: london ? 0x111111 : 0xffa64d, emissiveIntensity: london ? 0.1 : 0.4 }), sx * 10.95, 1.4, z);
    }
    for (let z = -120; z < 20; z += 16) {
      cyl(scene, 0.07, 0.09, 4.5, mat(0x1d1d1d), sx * 7.4, 2.25, z);
      sphere(scene, 0.2, emissive(0xffd08a, london ? 1.5 : 5), sx * 7.4, 4.6, z, { cast: false });
      if (!london && z > -60) { const l = new THREE.PointLight(0xffb85c, 10, 16, 2); l.position.set(sx * 7.4, 4.3, z); scene.add(l); }
    }
  }
  if (london) {
    // red phone box + bus + clock tower
    const pb = group(scene, 6.3, 0.16, -4);
    box(pb, 0.95, 2.5, 0.95, mat(0xc8102e, { roughness: 0.45 }), 0, 1.25, 0);
    box(pb, 1.05, 0.12, 1.05, mat(0xc8102e), 0, 2.56, 0);
    for (const s of [-1, 1]) plane(pb, 0.7, 1.4, mat(0x9fb3c4, { roughness: 0.1, emissive: 0x334455, emissiveIntensity: 0.3 }), 0.48 * s, 1.35, 0, { ry: (Math.PI / 2) * s });
    const bus = group(scene, -2.2, 0, -22);
    box(bus, 2.5, 4.2, 10, mat(0xc8102e, { roughness: 0.35 }), 0, 2.4, 0, { r: 0.2 });
    for (const y of [1.9, 3.6]) box(bus, 2.55, 0.8, 9, mat(0x1d2b3a, { roughness: 0.1, emissive: 0xffd08a, emissiveIntensity: 0.25 }), 0, y, 0);
    for (const [x, z] of [[-1.1, 3.5], [1.1, 3.5], [-1.1, -3.5], [1.1, -3.5]]) cyl(bus, 0.5, 0.5, 0.3, mat(0x111111), x, 0.5, z, { rz: Math.PI / 2 });
    const tw = group(scene, 2, 0, -150);
    box(tw, 9, 70, 9, mat(0xb8a679), 0, 35, 0);
    box(tw, 10, 10, 10, mat(0xa8966a), 0, 74, 0);
    for (const r of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      const cf = group(tw, 0, 74, 0, r);
      cyl(cf, 3.6, 3.6, 0.3, new THREE.MeshStandardMaterial({ color: 0xf4efe0, emissive: 0xfff0c0, emissiveIntensity: 0.6 }), 0, 0, 5.1, { rx: Math.PI / 2 });
    }
    const spire = new THREE.Mesh(new THREE.ConeGeometry(6, 22, 4), mat(0x5a5a4a));
    spire.position.set(0, 90, 0);
    spire.rotation.y = Math.PI / 4;
    tw.add(spire);
    skyDome(scene, tex.sky('#7d8796', '#a9b2bf', '#c9ced6'));
    scene.fog = new THREE.Fog(0xaab2bd, 20, 170);
    hemi(scene, 0xc9d3e0, 0x50555c, 1.0);
    sun(scene, { color: 0xdfe6f0, intensity: 1.0, pos: [10, 30, 10], target: [0, 0, -10], area: 20 });
  } else {
    // restaurant facade with awning on the left side
    const aw = group(scene, -10.6, 0, 0);
    const awT = L.tex.check('#2f5a2a', '#f3efe2', 6, [3, 1]);
    box(aw, 1.6, 0.08, 6, mat(0xffffff, { map: awT, roughness: 0.8 }), 0.6, 3.1, 0, { rz: -0.35 });
    const sgn = tex.text(['Trattoria Luna'], { w: 1024, h: 200, bg: '#2b1d14', fg: '#f4d6a0', font: 'italic bold 110px Georgia' });
    box(aw, 0.1, 0.7, 3.6, new THREE.MeshStandardMaterial({ map: sgn, emissiveMap: sgn, emissive: 0xffffff, emissiveIntensity: 0.7 }), -0.35, 3.75, 0, { ry: Math.PI / 2 });
    L.stringLights(scene, V3(-10.5, 3.3, -3), V3(-10.5, 3.3, 3), 0.25, 18, 0xffc070, 0);
    skyDome(scene, tex.sky('#1e2b5c', '#8c5a8a', '#f2a65a'));
    scene.fog = new THREE.Fog(0x5a4a6a, 25, 160);
    hemi(scene, 0x8a90c0, 0x3a2a2a, 0.55);
    sun(scene, { color: 0xffa860, intensity: 1.2, pos: [-30, 8, -60], target: [0, 0, 0], area: 20 });
  }
  return {
    envIntensity: london ? 0.7 : 0.35,
    views: {
      walk: { pos: [-5.0, 1.55, 6], target: [-6.0, 1.3, -10], fov: 46 },
      road: { pos: [2.5, 1.6, 8], target: [-1, 2.5, -40], fov: 50 },
    },
  };
}

export const ENVS = { airport, apartment, bedroom, car, rooftop, restaurant, bakery, street };
