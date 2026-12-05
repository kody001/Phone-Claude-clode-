// All 3D sets for "What If Your CRUSH Was a MAFIA PRINCESS?"
// Each set builds into a scene and returns { cams, exposure, envI }.
import * as THREE from 'three';
import {
  M, MT, EM, box, rbox, cyl, sph, plane, torus, room, windowPane, door, locker, desk, chair, bookshelf, plant, sofa, bed,
  lamp, tableLamp, ceilPanel, frame, chandelier, candle, tree, bush, car, person3d, reseed, rnd,
  woodTex, tileTex, plasterTex, stripeTex, damaskTex, marbleTex, carpetTex, asphaltTex, brickTex, stoneTex, textTex, posterTex, skyTex,
} from './lib.js';

function sun(scene, color, intensity, pos, target = [0, 0, 0], size = 12) {
  const d = new THREE.DirectionalLight(color, intensity);
  d.position.set(...pos); d.target.position.set(...target);
  d.castShadow = true; d.shadow.mapSize.set(2048, 2048);
  const c = d.shadow.camera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 0.5; c.far = 80;
  d.shadow.bias = -0.0005; d.shadow.normalBias = 0.02; d.shadow.radius = 4;
  scene.add(d); scene.add(d.target); return d;
}
function hemi(scene, sky, ground, i) { const h = new THREE.HemisphereLight(sky, ground, i); scene.add(h); return h; }
function skyBg(scene, top, mid, bot, stars, city) { const t = skyTex(top, mid, bot, stars, city); t.mapping = THREE.EquirectangularReflectionMapping; scene.background = t; return t; }
const skyMat = (top, bot, emi = 1.2) => { const t = skyTex(top, top, bot); return new THREE.MeshBasicMaterial({ map: t, toneMapped: true, color: new THREE.Color(emi, emi, emi) }); };
const nightWin = () => skyMat('#0b1430', '#1e2c52', 0.9);
const dayWin = () => skyMat('#9fc8ec', '#e9f3fb', 1.6);
function wetFloor(mat) { mat.roughness = 0.18; mat.metalness = 0.1; return mat; }

export const SETS = {
  // ---------------------------------------------------------------- SCHOOL HALLWAY
  hall(scene) {
    reseed(11);
    const W = 4.4, D = 34, H = 3.2;
    room(scene, W, D, H, MT(tileTex('#e9e5dc', '#d8d2c6', 6, 3, 22), 0.22, 0.05), MT(plasterTex('#efe9dd', 3, 2), 0.9), M('#f4f2ee', 0.95), { walls: ['n', 's', 'e', 'w'], base: '#2f7d86' });
    const lc = ['#2f7d86', '#2f7d86', '#d08a2e'];
    for (let i = 0; i < 6; i++) {
      const z = 12 - i * 4.6;
      locker(scene, -W / 2 + 0.24, z, Math.PI / 2, lc[i % 3], 8);
      if (i !== 2) locker(scene, W / 2 - 0.24, z - 1.2, -Math.PI / 2, lc[(i + 1) % 3], 8);
      ceilPanel(scene, 0, H, z, 1.2, 0.6, '#fff5e6', 2.6);
    }
    // classroom door on right
    door(scene, W / 2 - 0.02, 0.6, -Math.PI / 2, '#8a5a36', 0.95, 2.1, { window: true });
    // trophy case + bulletin board
    box(scene, 0.4, 1.0, 1.8, M('#6b4a2e', 0.5), W / 2 - 0.2, 0.9, 10.2);
    box(scene, 0.02, 0.9, 1.6, new THREE.MeshPhysicalMaterial({ color: '#cfe6f0', roughness: 0.05, transparent: true, opacity: 0.25 }), W / 2 - 0.41, 0.95, 10.2);
    for (let k = 0; k < 4; k++) cyl(scene, 0.05, 0.08, 0.3, M('#d4b25a', 0.25, 0.95), W / 2 - 0.2, 1.0, 9.6 + k * 0.4);
    box(scene, 0.04, 1.0, 1.8, M('#b88a5a', 0.9), -W / 2 + 0.02, 1.4, -4.5 + 2.3);
    for (let k = 0; k < 6; k++) plane(scene, 0.32, 0.4, MT(posterTex(k + 3)), -W / 2 + 0.05, 1.25 + (k % 2) * 0.45, -5.1 + 2.3 + Math.floor(k / 2) * 0.55, 0, Math.PI / 2);
    // pennant banners
    const pc = ['#d9435c', '#2fb3b3', '#e0b23b', '#3f7dd6'];
    for (let i = 0; i < 18; i++) {
      const g = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 3), M(pc[i % 4], 0.7)); g.position.set(-1.7 + i * 0.2, H - 0.35, -6); g.rotation.z = Math.PI; scene.add(g);
    }
    // end window
    windowPane(scene, 3.2, 2.0, 0, 1.6, -D / 2 + 0.02, 0, dayWin(), '#f4f1ea', 4);
    windowPane(scene, 3.2, 2.0, 0, 1.6, D / 2 - 0.02, Math.PI, dayWin(), '#f4f1ea', 4);
    hemi(scene, '#fff8ee', '#c9bfae', 0.9);
    const d = sun(scene, '#fff1dc', 1.2, [3, 10, -20], [0, 0, 0], 20);
    void d;
    plant(scene, -W / 2 + 0.4, 7.6, 1.0);
    return {
      exposure: 1.0, envI: 0.5,
      cams: {
        wide: { pos: [0.3, 1.55, 8], look: [-0.2, 1.25, -6], fov: 50 },
        locker: { pos: [1.0, 1.5, 6.0], look: [-2.0, 1.3, 2.8], fov: 48 },
        door: { pos: [-1.3, 1.5, 3.6], look: [2.2, 1.3, 0.6], fov: 48 },
        low: { pos: [-0.8, 0.95, 5], look: [0.8, 1.5, -6], fov: 55 },
        rev: { pos: [0.2, 1.6, -10], look: [0, 1.25, 6], fov: 50 },
      },
    };
  },

  // ---------------------------------------------------------------- CLASSROOM
  class(scene) {
    reseed(21);
    const W = 8, D = 9, H = 3.1;
    room(scene, W, D, H, MT(tileTex('#d9d3c6', '#cfc8b9', 10, 3, 3, 'rgba(80,70,60,0.2)', false), 0.35), MT(plasterTex('#ece6da', 3, 2), 0.9), M('#f4f2ee', 0.95), { base: '#6d6a64' });
    // whiteboard front (north)
    box(scene, 4.2, 1.3, 0.05, M('#f8f8f6', 0.15), 0, 0.95, -D / 2 + 0.03);
    box(scene, 4.3, 0.06, 0.12, M('#9aa0a6', 0.4, 0.8), 0, 0.92, -D / 2 + 0.08);
    plane(scene, 2.2, 0.25, MT(textTex([{ text: 'Chapter 7: Chemical Reactions', size: 46, color: '#2a4fa0' }], { bg: '#f8f8f6', w: 1024, h: 120 })), -0.6, 1.95, -D / 2 + 0.06);
    // teacher desk
    desk(scene, 2.6, -2.8, 0, '#7a5236', '#5a5f66', 1.5, 0.75, 0.76);
    // student desks grid
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      const x = -2.7 + c * 1.6, z = -1.2 + r * 1.3;
      desk(scene, x, z, 0, '#c9a77c'); chair(scene, x, z + 0.45, Math.PI, '#2c5a8a');
    }
    // windows west wall
    for (let i = 0; i < 3; i++) windowPane(scene, 1.8, 1.6, -W / 2 + 0.02, 1.7, -2.6 + i * 2.6, Math.PI / 2, dayWin(), '#f4f1ea', 2);
    // door east wall with window
    door(scene, W / 2 - 0.02, 2.6, -Math.PI / 2, '#8a5a36', 0.95, 2.1, { window: true, windowMat: dayWin() });
    for (let k = 0; k < 4; k++) plane(scene, 0.5, 0.68, MT(posterTex(k + 10)), W / 2 - 0.02, 1.6, -3 + k * 0.9, 0, -Math.PI / 2);
    plane(scene, 1.4, 0.8, MT(textTex([{ text: 'H  He  Li  Be  B  C  N  O', size: 60, color: '#fff' }], { bg: '#2f6fa8', w: 1024, h: 512 })), 0, 2.45, D / 2 - 0.02, 0, Math.PI);
    for (let i = 0; i < 3; i++) ceilPanel(scene, -2 + i * 2, H, 0, 1.2, 0.6, '#fff5e6', 2.5);
    hemi(scene, '#fff8ee', '#b9ad9a', 0.8);
    sun(scene, '#fff0d8', 2.6, [-14, 9, 2], [0, 0, 0], 10);
    return {
      exposure: 1.0, envI: 0.5,
      cams: {
        front: { pos: [0.5, 1.6, -4.0], look: [-0.5, 0.9, 2.5], fov: 55 },
        back: { pos: [-1.0, 1.55, 4.1], look: [0.4, 1.2, -3.5], fov: 55 },
        door: { pos: [0.6, 1.45, 0.8], look: [4, 1.3, 2.6], fov: 50 },
        desk: { pos: [-2.0, 1.15, 1.6], look: [0.5, 1.1, -2.5], fov: 50 },
      },
    };
  },

  // ---------------------------------------------------------------- CAFETERIA
  cafe(scene) {
    reseed(31);
    const W = 14, D = 14, H = 4;
    room(scene, W, D, H, MT(tileTex('#e6e0d2', '#b9a48e', 8, 6, 6), 0.3), MT(plasterTex('#f0e8d8', 4, 2), 0.9), M('#f3f1ec', 0.95), { base: '#c9533f' });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
      const x = -3 + c * 5.5, z = -3 + r * 3;
      const isFg = r === 1 && c === 0;
      box(scene, 3.2, 0.05, 0.9, M('#e8e2d4', 0.35), x, 0.74, z, { fg: isFg });
      for (const s of [-1, 1]) { box(scene, 0.06, 0.72, 0.06, M('#5a5f66', 0.4, 0.7), x + s * 1.4, 0, z, { fg: isFg }); box(scene, 3.2, 0.05, 0.3, M('#2f7d86', 0.4, 0.3), x, 0.44, z + s * 0.65, { fg: isFg && s > 0 }); }
      // trays
      for (let k = 0; k < 3; k++) { box(scene, 0.42, 0.02, 0.3, M(['#d9435c', '#2fb3b3', '#e0b23b'][k], 0.5), x - 1 + k * 1.0, 0.77, z + (k % 2 ? 0.2 : -0.2)); }
    }
    // serving counter north
    box(scene, 8, 1.0, 0.8, M('#b8bec4', 0.3, 0.7), 0, 0, -D / 2 + 0.8);
    box(scene, 8, 0.05, 0.9, M('#dfe3e6', 0.2, 0.8), 0, 1.0, -D / 2 + 0.8);
    plane(scene, 5, 0.9, MT(textTex([{ text: 'CAFETERIA', size: 150, color: '#ffffff' }], { bg: '#c9533f', w: 1024, h: 200 })), 0, 2.8, -D / 2 + 0.02);
    for (let i = 0; i < 4; i++) windowPane(scene, 2.4, 2.4, W / 2 - 0.02, 1.9, -4.5 + i * 3, -Math.PI / 2, dayWin(), '#f4f1ea', 3);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { cyl(scene, 0.35, 0.15, 0.25, M('#2a2a2a', 0.5), -4 + i * 2.7, H - 0.6, -2 + j * 4, { open: true }); lamp(scene, -4 + i * 2.7, H - 0.62, -2 + j * 4, '#ffe2b8', 2.2, 7, true); }
    hemi(scene, '#fff8ee', '#c9bfae', 0.85);
    sun(scene, '#fff1dc', 2.4, [16, 10, 3], [0, 0, 0], 12);
    plant(scene, -6.3, 5.5, 1.3);
    return {
      exposure: 1.0, envI: 0.55,
      cams: {
        wide: { pos: [-5.5, 1.7, 5.5], look: [1, 1.0, -2], fov: 52 },
        table: { pos: [-3.0, 1.2, 2.3], look: [-3.0, 1.05, -1.5], fov: 50, fg: true },
        side: { pos: [0.2, 1.35, -0.5], look: [-4.5, 1.1, 0.4], fov: 50 },
      },
    };
  },

  // ---------------------------------------------------------------- CHEMISTRY LAB
  lab(scene) {
    reseed(41);
    const W = 8, D = 9, H = 3.1;
    room(scene, W, D, H, MT(tileTex('#cfd6d6', '#bfc8c8', 10, 3, 3, 'rgba(60,70,70,0.25)', true), 0.3), MT(plasterTex('#e4ece8', 3, 2), 0.9), M('#f2f4f3', 0.95), { base: '#3a4a4a' });
    const top = M('#1d1f22', 0.25, 0.2);
    for (let r = 0; r < 3; r++) {
      const z = -2 + r * 2.1;
      const bb = box(scene, 3.6, 0.88, 0.8, M('#d9d1c2', 0.6), -1.2, 0, z);
      const t = box(scene, 3.7, 0.05, 0.86, top, -1.2, 0.88, z);
      if (r === 1) { t.userData.fg = true; bb.userData.fg = true; }
      for (let k = 0; k < 4; k++) {
        const bx = -2.6 + k * 0.9;
        cyl(scene, 0.06, 0.08, 0.18, new THREE.MeshPhysicalMaterial({ color: ['#7fd6c2', '#f0a0c0', '#9fc4ff', '#ffe08a'][k], roughness: 0.05, transparent: true, opacity: 0.55 }), bx, 0.93, z - 0.15, { cast: false });
        cyl(scene, 0.03, 0.03, 0.12, M('#e8e8e8', 0.2), bx + 0.2, 0.93, z + 0.1);
      }
      for (let k = 0; k < 3; k++) chair(scene, -2.4 + k * 1.2, z + 0.65, Math.PI, '#2b2b2b', '#5a5f66', {});
    }
    // fume hood & cabinets on north
    box(scene, 2.0, 2.2, 0.8, M('#e8ece9', 0.4, 0.2), 2.2, 0, -D / 2 + 0.4);
    box(scene, 1.8, 0.9, 0.05, new THREE.MeshPhysicalMaterial({ color: '#d8eef0', roughness: 0.05, transparent: true, opacity: 0.35 }), 2.2, 1.0, -D / 2 + 0.82);
    for (let k = 0; k < 6; k++) { const sx = -3.6 + k * 0.5; box(scene, 0.45, 1.8, 0.4, M('#e1ddd2', 0.5), sx, 0, -D / 2 + 0.2); }
    plane(scene, 2.2, 1.2, MT(textTex([{ text: 'PERIODIC TABLE', size: 90, color: '#fff', y: 90 }], { bg: '#21436b', w: 1024, h: 560, draw: (g) => { const cols = ['#e86f2c', '#3f7dd6', '#4fae63', '#e0b23b', '#8d5bc2']; for (let i = 0; i < 18; i++) for (let j = 0; j < 6; j++) { if (j < 2 && i > 1 && i < 16) continue; g.fillStyle = cols[(i + j) % 5]; g.fillRect(20 + i * 54, 170 + j * 62, 48, 56); } } })), -1.5, 2.25, -D / 2 + 0.02);
    for (let i = 0; i < 3; i++) windowPane(scene, 1.6, 1.5, -W / 2 + 0.02, 1.7, -2.6 + i * 2.6, Math.PI / 2, dayWin(), '#f4f1ea', 2);
    door(scene, W / 2 - 0.02, 2.8, -Math.PI / 2, '#5d6f73', 0.95, 2.1, { window: true });
    for (let i = 0; i < 3; i++) ceilPanel(scene, -2 + i * 2, H, 0, 1.2, 0.6, '#f0fbff', 2.4);
    hemi(scene, '#f2fbff', '#a9b2ae', 0.8);
    sun(scene, '#fff3e0', 2.2, [-14, 8, 1], [0, 0, 0], 10);
    plant(scene, 3.6, 3.8, 1.0);
    return {
      exposure: 1.0, envI: 0.5,
      cams: {
        wide: { pos: [3.2, 1.65, 3.8], look: [-1.5, 1.0, -1.5], fov: 52 },
        bench: { pos: [-1.0, 1.3, 2.9], look: [-1.2, 1.15, -1.0], fov: 46, fg: true },
        door: { pos: [-2.6, 1.5, 1.0], look: [4, 1.2, 2.6], fov: 50 },
        side: { pos: [2.8, 1.35, 0.1], look: [-3.0, 1.15, 0.1], fov: 46 },
      },
    };
  },

  // ---------------------------------------------------------------- LIBRARY
  library(scene) {
    reseed(51);
    const W = 12, D = 12, H = 3.6;
    room(scene, W, D, H, MT(carpetTex('#5a6b4a', 6, 6, false), 0.95), MT(plasterTex('#efe6d2', 3, 2), 0.9), M('#f3efe6', 0.95), { base: '#5b3a22' });
    for (let r = 0; r < 4; r++) for (let s = 0; s < 2; s++) bookshelf(scene, -3.8 + s * 7.6, -4 + r * 2.0, 0, 2.6, 2.4, '#6b4428', 6, r * 2 + s);
    for (let k = 0; k < 5; k++) bookshelf(scene, -4.6 + k * 2.3, -D / 2 + 0.2, 0, 2.2, 3.0, '#6b4428', 7, 20 + k);
    box(scene, 2.4, 0.05, 1.1, M('#7a5236', 0.45), 0, 0.75, 1.5);
    for (const s of [-1, 1]) for (const t of [-0.8, 0.8]) chair(scene, t, 1.5 + s * 0.75, s > 0 ? Math.PI : 0, '#7a5236', '#3a2a1a', {});
    for (const [a, b] of [[-1.1, -0.5], [1.1, -0.5], [-1.1, 0.5], [1.1, 0.5]]) box(scene, 0.06, 0.73, 0.06, M('#5a3a22', 0.5), a, 0, 1.5 + b * 0.9);
    tableLamp(scene, -0.6, 0.78, 1.5); tableLamp(scene, 0.7, 0.78, 1.5);
    for (let i = 0; i < 3; i++) windowPane(scene, 1.6, 2.2, W / 2 - 0.02, 1.9, -3 + i * 3, -Math.PI / 2, dayWin(), '#e8dcc4', 2);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) lamp(scene, -3 + i * 3, H - 0.3, -2 + j * 4, '#ffe0b0', 3, 8, true);
    hemi(scene, '#fff4e0', '#8a7a60', 0.7);
    sun(scene, '#ffe6c0', 2.0, [16, 9, 2], [0, 0, 0], 12);
    return {
      exposure: 1.0, envI: 0.5,
      cams: {
        wide: { pos: [3.5, 1.7, 5.2], look: [-1, 1.2, -2], fov: 52 },
        aisle: { pos: [0, 1.5, 4.0], look: [0, 1.3, -4], fov: 48 },
        shelf: { pos: [-1.6, 1.4, 2.2], look: [-3.8, 1.3, -1.8], fov: 46 },
      },
    };
  },

  // ---------------------------------------------------------------- SCHOOL PARKING LOT (afternoon)
  lot(scene) {
    reseed(61);
    skyBg(scene, '#7fa6d6', '#f2c99a', '#f6dcb8');
    const ground = MT(asphaltTex(10, 10, false), 0.85); plane(scene, 80, 80, ground, 0, 0, 0, -Math.PI / 2);
    for (let i = -6; i <= 6; i++) plane(scene, 0.1, 4.5, M('#f2f2f2', 0.8), i * 2.8, 0.005, -3, -Math.PI / 2);
    // school building
    box(scene, 40, 7, 6, MT(brickTex('#8a4a36', 10, 3), 0.9), 0, 0, -16);
    for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) windowPane(scene, 1.8, 1.4, -16 + i * 3, 1.8 + j * 2.8, -12.98, 0, skyMat('#cfe0f0', '#f4efe4', 1.0), '#f4f1ea', 2);
    plane(scene, 7, 0.9, MT(textTex([{ text: 'RIVERSIDE HIGH SCHOOL', size: 90, color: '#f3e6c8' }], { bg: '#3a2a22', w: 1024, h: 140 })), 0, 6.0, -12.95);
    car(scene, -6, -3, Math.PI / 2, '#3f6db0'); car(scene, 3, -3, -Math.PI / 2, '#d8d8d8'); car(scene, 8.6, -3, Math.PI / 2, '#a03a3a');
    car(scene, -1.2, 2.5, 0.15, '#8c9aa6', { rust: true });
    for (let i = 0; i < 6; i++) tree(scene, -18 + i * 7, -9.5, 1.1);
    for (let i = 0; i < 4; i++) { cyl(scene, 0.06, 0.08, 6, M('#6b6f74', 0.5, 0.7), -12 + i * 8, 0, 6); box(scene, 0.8, 0.15, 0.3, EM('#fff3d6', 0.6), -12 + i * 8, 6, 6); }
    hemi(scene, '#ffd9b0', '#6a5a4a', 0.9);
    sun(scene, '#ffc890', 3.2, [-20, 9, 14], [0, 0, 0], 24);
    return {
      exposure: 1.0, envI: 0.5,
      cams: {
        wide: { pos: [6, 1.7, 9], look: [-2, 1.2, -2], fov: 50 },
        close: { pos: [2.2, 1.45, 6.0], look: [-1.5, 1.25, 1.5], fov: 46 },
        rev: { pos: [-3, 1.5, -1.0], look: [3, 1.3, 7], fov: 50 },
      },
    };
  },

  // ---------------------------------------------------------------- BIG SLICE PIZZA (interior)
  pizza(scene, v) {
    reseed(71);
    const night = v === 'night';
    const W = 9, D = 8, H = 3.2;
    room(scene, W, D, H, MT(tileTex('#efe7da', '#b82a2a', 10, 4, 4), 0.3), MT(tileTex('#f3eee6', '#f3eee6', 10, 3, 2, 'rgba(120,110,100,0.25)', false), 0.4), M('#2a2a2e', 0.9), { base: '#7a1f1f', wallMats: { n: MT(brickTex('#8a4a36', 4, 2), 0.9) } });
    // counter
    rbox(scene, 5.2, 1.05, 0.8, 0.04, M('#b82a2a', 0.45), -0.4, 0, -0.6, { fg: true });
    const ct = box(scene, 5.4, 0.06, 0.95, M('#e9e4da', 0.2, 0.05), -0.4, 1.05, -0.6); ct.userData.fg = true;
    box(scene, 0.4, 0.3, 0.35, M('#2b2b30', 0.4, 0.3), 1.4, 1.11, -0.6); // register
    box(scene, 0.32, 0.18, 0.02, EM('#7fd6c2', 1.2), 1.4, 1.35, -0.43, { cast: false });
    // pizza boxes stack
    for (let k = 0; k < 6; k++) box(scene, 0.5, 0.06, 0.5, M('#d8c19a', 0.8), -2.2, 1.11 + k * 0.065, -0.6);
    // oven
    const om = MT(brickTex('#8a4a36', 2, 2), 0.9);
    box(scene, 2.2, 1.0, 1.4, om, -1.2, 0, -D / 2 + 0.8);
    sph(scene, 1.05, om, -1.2, 1.0, -D / 2 + 0.8, 1, 0.8, 0.65);
    box(scene, 0.8, 0.45, 0.05, EM('#ff8a30', 3.0), -1.2, 1.12, -D / 2 + 1.5, { cast: false });
    lamp(scene, -1.2, 1.3, -D / 2 + 1.7, '#ff9a40', 4, 4, false);
    // menu board
    plane(scene, 3.4, 1.3, MT(textTex([{ text: 'BIG SLICE PIZZA', size: 90, color: '#ffd35a', y: 90 }, { text: 'Cheese .... 2.50   Pepperoni .... 3.00', size: 44, color: '#fff', y: 230 }, { text: 'Garlic Knots .... 4.00', size: 44, color: '#fff', y: 300 }, { text: 'Large Pie .... 18.00', size: 44, color: '#fff', y: 370 }], { bg: '#1d1d22', w: 1024, h: 460 })), 1.8, 2.3, -D / 2 + 0.03);
    plane(scene, 2.2, 0.6, MT(textTex([{ text: 'OPEN', size: 220, color: '#ff4d6d', glow: '#ff4d6d' }], { bg: '#000', w: 1024, h: 300 }), 1, 0, { emissive: '#ffffff', emissiveIntensity: 0.0 }), 2.9, 2.5, D / 2 - 0.03, 0, Math.PI);
    // front windows (south) with street outside
    for (let i = 0; i < 2; i++) windowPane(scene, 3.0, 2.0, -2.4 + i * 4.2, 1.4, D / 2 - 0.02, Math.PI, night ? skyMat('#0c1328', '#1f2a4a', 0.9) : dayWin(), '#7a1f1f', 3);
    // tables
    for (let i = 0; i < 3; i++) { cyl(scene, 0.45, 0.45, 0.04, M('#f2f2f2', 0.4), -3 + i * 2.6, 0.74, 2.3); cyl(scene, 0.04, 0.2, 0.74, M('#2b2b2b', 0.4, 0.6), -3 + i * 2.6, 0, 2.3); for (const s of [-1, 1]) chair(scene, -3 + i * 2.6 + s * 0.65, 2.3, s > 0 ? -Math.PI / 2 : Math.PI / 2, '#b82a2a'); }
    for (let i = 0; i < 4; i++) { cyl(scene, 0.25, 0.1, 0.25, M('#1d1d22', 0.4), -3 + i * 2, H - 0.7, 0.6, { open: true }); lamp(scene, -3 + i * 2, H - 0.72, 0.6, '#ffd8a0', night ? 2.6 : 2, 6, true); }
    frame(scene, 0.8, 0.6, -W / 2 + 0.03, 1.8, 1.8, Math.PI / 2, MT(posterTex(4)), '#2a2a2a');
    frame(scene, 0.8, 0.6, -W / 2 + 0.03, 1.8, 3.0, Math.PI / 2, MT(posterTex(7)), '#2a2a2a');
    hemi(scene, '#fff1e0', '#7a4a3a', night ? 0.45 : 0.8);
    if (!night) sun(scene, '#fff1dc', 1.8, [3, 8, 14], [0, 0, 0], 10);
    else { const p = new THREE.PointLight('#ffd8a8', 6, 12, 1.4); p.position.set(0, 2.8, 1.5); p.castShadow = true; scene.add(p); }
    return {
      exposure: night ? 1.0 : 1.0, envI: 0.45,
      cams: {
        counter: { pos: [0.2, 1.55, 3.2], look: [-0.4, 1.3, -1.5], fov: 50, fg: true },
        wide: { pos: [3.8, 1.8, 3.6], look: [-1.5, 1.1, -1.5], fov: 54 },
        behind: { pos: [-0.6, 1.6, -2.6], look: [0.0, 1.3, 3.5], fov: 52, fg: true },
        tight: { pos: [0.9, 1.45, 1.6], look: [-0.6, 1.4, -1.2], fov: 44, fg: true },
      },
    };
  },

  // ---------------------------------------------------------------- STREET / ROAD at night, rain
  road(scene, v) {
    reseed(81);
    skyBg(scene, '#060a18', '#121a33', '#1d2440', true, true);
    scene.fog = new THREE.FogExp2('#141a2c', 0.022);
    const asp = MT(asphaltTex(20, 20, true), 0.25, 0.15); plane(scene, 200, 200, asp, 0, 0, 0, -Math.PI / 2);
    for (let i = -20; i < 20; i++) plane(scene, 0.15, 2.0, M('#e8e2b0', 0.5), 0, 0.006, i * 5, -Math.PI / 2);
    for (const s of [-1, 1]) box(scene, 3, 0.15, 200, M('#55575c', 0.7), s * 7.5, 0, 0);
    for (let i = 0; i < 14; i++) for (const s of [-1, 1]) {
      const h = 6 + rnd() * 14, z = -60 + i * 9;
      const b = box(scene, 7, h, 8, M(['#3a3530', '#2e3038', '#45362e'][i % 3], 0.85), s * 13, 0, z);
      void b;
      for (let k = 0; k < 6; k++) if (rnd() < 0.6) box(scene, 0.9, 1.0, 0.05, EM(rnd() < 0.5 ? '#ffcf8a' : '#9fc4ff', 0.8 + rnd()), s * 9.47, 1.5 + Math.floor(rnd() * (h - 2)), z - 3 + rnd() * 6, { ry: Math.PI / 2, cast: false });
    }
    for (let i = 0; i < 10; i++) for (const s of [-1, 1]) {
      const z = -55 + i * 12 + (s > 0 ? 6 : 0);
      cyl(scene, 0.07, 0.09, 6.5, M('#4a4d52', 0.5, 0.6), s * 6.2, 0, z);
      box(scene, 1.4, 0.08, 0.1, M('#4a4d52', 0.5, 0.6), s * 5.6, 6.4, z);
      box(scene, 0.5, 0.1, 0.25, EM('#ffcf8a', 4), s * 5.1, 6.3, z, { cast: false });
      lamp(scene, s * 5.1, 6.0, z, '#ffc77a', 14, 18, false);
    }
    car(scene, 2.0, 2, -Math.PI / 2, '#8c9aa6', { rust: true, headlights: true, tail: true });
    hemi(scene, '#30406a', '#141018', 0.5);
    const m = new THREE.DirectionalLight('#7b8fc0', 0.6); m.position.set(-10, 20, 10); scene.add(m);
    return {
      exposure: 1.1, envI: 0.25, bloom: 0.45, bloomT: 0.8,
      cams: {
        car: { pos: [-3.5, 1.4, 8], look: [2, 0.8, 0], fov: 45 },
        ahead: { pos: [2.0, 1.4, -4.5], look: [2.0, 1.0, -30], fov: 50 },
        high: { pos: [-6, 6, 14], look: [2, 0.5, -4], fov: 50 },
      },
    };
  },

  // ---------------------------------------------------------------- CAR (front view through windshield, night rain)
  carint(scene, v) {
    reseed(91);
    skyBg(scene, '#070b18', '#121a33', '#262b44', true, true);
    scene.fog = new THREE.FogExp2('#141a2c', 0.035);
    plane(scene, 200, 200, MT(asphaltTex(20, 20, true), 0.22, 0.15), 0, 0, 0, -Math.PI / 2);
    for (let i = -10; i < 4; i++) plane(scene, 2.0, 0.15, M('#e8e2b0', 0.5), i * 5 - 2, 0.006, 1.4, -Math.PI / 2);
    for (let i = 0; i < 16; i++) for (const s of [-1, 1]) { const h = 5 + rnd() * 12; box(scene, 7, h, 6, M(['#2b2d35', '#35302b', '#2e3038'][i % 3], 0.9), -70 + i * 6.5, 0, s * 12); for (let k = 0; k < 7; k++) if (rnd() < 0.6) box(scene, 0.8, 0.9, 0.05, EM(rnd() < 0.5 ? '#ffcf8a' : '#9fc4ff', 0.8 + rnd()), -70 + i * 6.5 + (rnd() - 0.5) * 5, 1.5 + rnd() * (h - 2), s * 8.97, { cast: false }); }
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const x = -60 + i * 9; cyl(scene, 0.07, 0.09, 6, M('#4a4d52', 0.5, 0.6), x, 0, s * 6.5); sph(scene, 0.22, EM('#ffcf8a', 5), x, 6, s * 6.0, 1, 1, 1, { cast: false }); lamp(scene, x, 5.8, s * 6.0, '#ffc77a', 10, 14, false); }
    const body = M('#8c9aa6', 0.35, 0.5, { envMapIntensity: 1.2 });
    const dark = M('#1a1b1f', 0.6);
    const front = new THREE.Group(); scene.add(front); front.userData.fgGroup = 'carfront';
    rbox(front, 1.5, 0.5, 1.8, 0.12, body, 1.65, 0.45, 0);                 // hood
    rbox(front, 0.25, 0.45, 1.85, 0.08, body, 2.4, 0.3, 0);                 // bumper
    for (const z of [-0.6, 0.6]) box(front, 0.06, 0.16, 0.36, EM('#fff4d0', 0.7), 2.53, 0.62, z, { cast: false });
    box(front, 0.05, 0.12, 0.7, M('#222', 0.4, 0.6), 2.53, 0.42, 0);
    rbox(front, 0.45, 0.28, 1.7, 0.06, dark, 0.72, 0.82, 0);                // dashboard
    box(front, 0.03, 0.05, 0.25, EM('#7fd6ff', 1.6), 0.58, 1.05, -0.38, { cast: false });
    for (const z of [-0.86, 0.86]) { const p = box(front, 0.07, 0.75, 0.07, body, 0.6, 0.95, z, { rz: 0.75 }); void p; }
    const wheel = new THREE.Group(); wheel.position.set(0.42, 1.02, -0.38); wheel.rotation.y = Math.PI / 2; wheel.rotation.x = 0.45; front.add(wheel);
    torus(wheel, 0.19, 0.028, M('#16171a', 0.5), 0, 0, 0);
    box(wheel, 0.34, 0.045, 0.035, M('#16171a', 0.5), 0, 0, 0, { center: true });
    cyl(wheel, 0.055, 0.055, 0.06, M('#26272b', 0.5), 0, -0.03, 0, { rx: Math.PI / 2 });
    // cabin (behind the driver)
    box(scene, 1.5, 0.06, 1.75, body, -0.35, 1.55, 0);                         // roof
    for (const z of [-0.86, 0.86]) { box(scene, 0.08, 0.7, 0.06, body, -1.05, 0.88, z); box(scene, 1.9, 0.55, 0.06, body, -0.2, 0.4, z); }
    const seat = M('#2c2e34', 0.85);
    for (const z of [-0.38, 0.38]) { rbox(scene, 0.16, 0.85, 0.52, 0.06, seat, -0.42, 0.55, z); rbox(scene, 0.12, 0.2, 0.26, 0.05, seat, -0.45, 1.42, z); rbox(scene, 0.5, 0.14, 0.52, 0.05, seat, -0.15, 0.45, z); }
    rbox(scene, 0.3, 0.55, 1.6, 0.06, seat, -1.25, 0.5, 0);
    plane(scene, 1.6, 0.55, skyMat('#1a2240', '#2a3a5a', 0.7), -1.45, 1.15, 0, 0, Math.PI / 2);
    const p1 = new THREE.PointLight('#8fb0ff', 2.2, 3, 1.5); p1.position.set(0.5, 1.25, -0.2); scene.add(p1);
    const p2 = new THREE.PointLight('#ffb870', 5, 8, 1.3); p2.position.set(1.2, 3.0, -2.5); scene.add(p2);
    const p3 = new THREE.PointLight('#ffcf98', 0.8, 5, 1.5); p3.position.set(1.0, 1.7, 0.4); scene.add(p3);
    hemi(scene, '#30406a', '#141018', 0.5);
    return {
      exposure: 1.15, envI: 0.25, bloom: 0.45, bloomT: 0.8,
      cams: {
        front: { pos: [3.3, 1.38, -0.38], look: [0, 1.18, -0.38], fov: 38, fg: ['carfront'] },
        wide: { pos: [4.6, 1.5, 1.6], look: [0, 1.0, -0.3], fov: 45, fg: ['carfront'] },
      },
    };
  },

  // ---------------------------------------------------------------- MANSION GATE (night, rain)
  gate(scene) {
    reseed(101);
    skyBg(scene, '#060a18', '#10162c', '#1a2038', true, false);
    scene.fog = new THREE.FogExp2('#121828', 0.03);
    const asp = MT(asphaltTex(16, 16, true), 0.2, 0.15); plane(scene, 120, 120, asp, 0, 0, 0, -Math.PI / 2);
    plane(scene, 120, 120, M('#1d2a1d', 0.95), 0, -0.01, -30, -Math.PI / 2);
    const st = MT(stoneTex('#8f8a80', 1, 2), 0.85);
    // pillars
    for (const s of [-1, 1]) {
      box(scene, 1.1, 3.6, 1.1, st, s * 3.6, 0, 0);
      box(scene, 1.3, 0.25, 1.3, st, s * 3.6, 3.6, 0);
      sph(scene, 0.3, EM('#ffd9a0', 3), s * 3.6, 4.15, 0, 1, 1.2, 1, { cast: false });
      lamp(scene, s * 3.6, 4.1, 0.8, '#ffcf8a', 8, 10, false);
      // security camera
      box(scene, 0.35, 0.16, 0.16, M('#e8e8e8', 0.4, 0.2), s * 3.3, 3.45, 0.7);
      sph(scene, 0.05, EM('#ff2a2a', 4), s * 3.18, 3.47, 0.79, 1, 1, 1, { cast: false });
      // walls
      box(scene, 30, 2.6, 0.6, st, s * 19, 0, 0);
    }
    // iron gate bars
    const iron = M('#16171a', 0.35, 0.8);
    for (let i = 0; i < 26; i++) { const x = -3.0 + i * 0.24; const h = 3.1 + Math.sin((i / 25) * Math.PI) * 0.6; cyl(scene, 0.02, 0.02, h, iron, x, 0, 0, { seg: 6 }); const sp = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 6), M('#c9a24a', 0.3, 0.9)); sp.position.set(x, h + 0.07, 0); scene.add(sp); }
    for (const y of [0.4, 1.6, 2.7]) box(scene, 6.0, 0.06, 0.05, iron, 0, y, 0);
    torus(scene, 0.4, 0.03, M('#c9a24a', 0.3, 0.9), -1.5, 2.15, 0); torus(scene, 0.4, 0.03, M('#c9a24a', 0.3, 0.9), 1.5, 2.15, 0);
    // guard booth
    box(scene, 2, 2.6, 2, M('#6f6a62', 0.8), -5.0, 0, 4.2);
    box(scene, 0.05, 0.9, 1.4, EM('#ffd9a0', 0.5), -3.98, 1.2, 4.2, { cast: false });
    box(scene, 2.3, 0.15, 2.3, M('#3a3a3a', 0.7), -5.0, 2.6, 4.2);
    lamp(scene, -3.6, 2.4, 4.2, '#ffcf8a', 2, 7, false);
    // driveway & mansion far behind
    plane(scene, 5, 60, MT(stoneTex('#5a5650', 2, 12), 0.35), 0, 0.005, -30, -Math.PI / 2);
    const mg = new THREE.Group(); mg.position.set(0, 0, -45); scene.add(mg);
    box(mg, 34, 12, 10, M('#d8d0c0', 0.8), 0, 0, 0);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) box(mg, 1.6, 2.2, 0.1, EM('#ffcf8a', 1.2 + rnd()), -13 + i * 3.25, 1.2 + j * 3.6, 5.05, { cast: false });
    const roof = new THREE.Mesh(new THREE.ConeGeometry(22, 5, 4), M('#2a2a33', 0.7)); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.35); roof.position.set(0, 14.5, 0); mg.add(roof);
    for (let i = 0; i < 8; i++) tree(scene, -16 + i * 4.5 + (i > 3 ? 4 : -4), -10 - rnd() * 8, 1.2, '#1f3a22');
    const gc = car(scene, 0.6, 7.2, Math.PI / 2, '#8c9aa6', { rust: true, headlights: true, fgBody: true }); void gc;
    hemi(scene, '#2a3a60', '#0e0c10', 0.45);
    return {
      exposure: 1.15, envI: 0.2, bloom: 0.45, bloomT: 0.8,
      cams: {
        wide: { pos: [-2.5, 1.6, 12], look: [0.5, 1.6, 0], fov: 50 },
        gate: { pos: [0.3, 1.3, 4.6], look: [0.2, 2.0, -2], fov: 52 },
        window: { pos: [-2.7, 1.3, 7.5], look: [0.6, 1.15, 7.4], fov: 42, fg: true },
        guard: { pos: [0.1, 1.35, 7.6], look: [-4.0, 1.4, 5.6], fov: 46 },
        camera: { pos: [2.2, 2.0, 3.6], look: [3.3, 3.4, 0.7], fov: 34 },
      },
    };
  },

  // ---------------------------------------------------------------- MANSION FRONT (fountain, door) night
  mansion(scene, v) {
    reseed(111);
    const dry = v === 'party';
    skyBg(scene, '#060a18', '#10162c', '#1a2038', true, false);
    scene.fog = new THREE.FogExp2('#121828', 0.018);
    plane(scene, 160, 160, MT(stoneTex('#4f4b46', 30, 30), dry ? 0.5 : 0.2, 0.1), 0, 0, 0, -Math.PI / 2);
    const facade = M('#e2d9c8', 0.8);
    const mg = new THREE.Group(); mg.position.set(0, 0, -14); scene.add(mg);
    box(mg, 30, 10, 8, facade, 0, 0, 0);
    box(mg, 30.6, 0.4, 8.6, M('#cfc5b2', 0.7), 0, 5, 0);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { if (i === 3 || i === 4) { if (j === 0) continue; } const x = -12 + i * 3.4; box(mg, 1.5, 2.3, 0.1, EM('#ffcf8a', 1.1 + rnd() * 0.6), x, 1.0 + j * 5, 4.05, { cast: false }); box(mg, 1.7, 0.12, 0.3, M('#cfc5b2', 0.7), x, 0.9 + j * 5, 4.15); }
    // portico columns
    for (let i = 0; i < 4; i++) cyl(mg, 0.3, 0.35, 6.5, M('#efe8da', 0.6), -3.6 + i * 2.4, 0, 6);
    box(mg, 9, 0.6, 3.2, M('#efe8da', 0.6), 0, 6.5, 5.6);
    const tri = new THREE.Mesh(new THREE.ConeGeometry(5.2, 1.6, 3), M('#efe8da', 0.6)); tri.rotation.set(0, 0, 0); tri.scale.set(1, 1, 0.35); tri.position.set(0, 7.9, 6.8); tri.rotation.y = Math.PI; mg.add(tri);
    // steps
    for (let k = 0; k < 4; k++) box(mg, 7 - k * 0.2, 0.18, 3.6 - k * 0.5, M('#d7cfbf', 0.6), 0, k * 0.18, 6.2 - k * 0.25);
    // double door (open variant reveals warm foyer)
    const dm = M('#3b2416', 0.4);
    box(mg, 2.6, 3.4, 0.2, M('#efe8da', 0.6), 0, 0.72, 4.1);
    box(mg, 2.2, 3.1, 0.06, EM('#e2a860', v === 'open' || dry ? 0.75 : 0.0), 0, 0.72, 4.15, { cast: false });
    if (v !== 'open' && !dry) { box(mg, 1.08, 3.1, 0.1, dm, -0.55, 0.72, 4.2); box(mg, 1.08, 3.1, 0.1, dm, 0.55, 0.72, 4.2); sph(mg, 0.05, M('#d4b25a', 0.2, 0.95), -0.12, 2.0, 4.28); sph(mg, 0.05, M('#d4b25a', 0.2, 0.95), 0.12, 2.0, 4.28); }
    else { box(mg, 1.08, 3.1, 0.1, dm, -1.55, 0.72, 4.75, { ry: 1.2 }); box(mg, 1.08, 3.1, 0.1, dm, 1.55, 0.72, 4.75, { ry: -1.2 }); lamp(mg, 0, 2.4, 3.6, '#ffcf8a', 10, 9, false); }
    for (const s of [-1, 1]) { box(mg, 0.25, 0.45, 0.25, M('#1d1d20', 0.4, 0.7), s * 1.6, 2.6, 4.35); sph(mg, 0.12, EM('#ffd9a0', 4), s * 1.6, 2.85, 4.35, 1, 1.2, 1, { cast: false }); lamp(mg, s * 1.6, 2.8, 4.8, '#ffcf8a', 6, 8, false); }
    // fountain with lion
    const fs = M('#b9b2a6', 0.6);
    cyl(scene, 3.2, 3.3, 0.6, fs, 0, 0, 2);
    cyl(scene, 2.9, 2.9, 0.05, M('#1f3550', 0.05, 0.3, { envMapIntensity: 2 }), 0, 0.5, 2, { cast: false });
    cyl(scene, 0.6, 0.8, 1.4, fs, 0, 0.5, 2);
    const lion = new THREE.Group(); lion.position.set(0, 1.9, 2); lion.rotation.y = -0.5; scene.add(lion);
    const lm = MT(stoneTex('#a8a196', 1, 1), 0.8);
    box(lion, 1.5, 0.25, 0.75, lm, 0, -0.05, 0);                                  // plinth
    sph(lion, 0.42, lm, -0.2, 0.48, 0, 1.45, 0.62, 0.72);                         // lying body
    sph(lion, 0.28, lm, -0.72, 0.45, 0, 1, 0.9, 0.9);                             // haunch
    for (const z of [-0.2, 0.2]) { rbox(lion, 0.62, 0.14, 0.16, 0.05, lm, 0.42, 0.2, z); sph(lion, 0.09, lm, 0.72, 0.27, z, 1.2, 0.8, 1); }  // front paws
    sph(lion, 0.36, lm, 0.36, 0.86, 0, 0.9, 1.05, 1.05);                          // mane
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; sph(lion, 0.11, lm, 0.3, 0.88 + Math.sin(a) * 0.33, Math.cos(a) * 0.33, 0.8, 1, 1); }
    sph(lion, 0.22, lm, 0.52, 0.86, 0, 1, 1, 0.95);                               // face
    sph(lion, 0.12, lm, 0.7, 0.78, 0, 1.1, 0.8, 1.1);                             // muzzle
    sph(lion, 0.035, M('#3a3632', 0.6), 0.81, 0.8, 0);                            // nose
    for (const z of [-0.09, 0.09]) { sph(lion, 0.03, M('#3a3632', 0.6), 0.68, 0.93, z); sph(lion, 0.06, lm, 0.42, 1.12, z * 2.2, 1, 1, 0.7); }
    cyl(lion, 0.04, 0.05, 0.6, lm, -0.95, 0.35, 0.15, { rz: 1.2 });
    sph(lion, 0.07, lm, -1.18, 0.5, 0.15);
    // water jets
    const wm = new THREE.MeshPhysicalMaterial({ color: '#dfefff', roughness: 0.05, transparent: true, opacity: 0.35, emissive: '#9fc4ff', emissiveIntensity: 0.3 });
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; const j = cyl(scene, 0.015, 0.04, 1.3, wm, Math.cos(a) * 1.2, 0.5, 2 + Math.sin(a) * 1.2, { cast: false, rz: Math.cos(a) * 0.5, rx: -Math.sin(a) * 0.5 }); void j; }
    lamp(scene, 0, 0.7, 4.8, '#9fc4ff', 6, 6, false);
    // lamps along drive, hedges
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { cyl(scene, 0.06, 0.08, 2.6, M('#1d1d20', 0.4, 0.7), s * 6, 0, 8 - k * 7); sph(scene, 0.2, EM('#ffd9a0', 4), s * 6, 2.8, 8 - k * 7, 1, 1, 1, { cast: false }); lamp(scene, s * 6, 2.7, 8 - k * 7, '#ffcf8a', 8, 10, false); }
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) bush(scene, s * (9 + k * 2.4), -9.2, 1.2, '#22432a');
    
    if (dry) for (let k = 0; k < 6; k++) car(scene, -12 + k * 4.8, 12, Math.PI / 2, ['#111', '#1d1d24', '#2a2a2a'][k % 3]);
    hemi(scene, '#2a3a60', '#0e0c10', 0.5);
    const moon = new THREE.DirectionalLight('#7b8fc0', 0.5); moon.position.set(-10, 20, 15); scene.add(moon);
    return {
      exposure: 1.15, envI: 0.25, bloom: 0.45, bloomT: 0.8,
      cams: {
        wide: { pos: [4, 2.0, 16], look: [0, 2.6, -6], fov: 52 },
        fountain: { pos: [4.6, 1.7, 8.2], look: [0.0, 2.1, 1.8], fov: 42 },
        door: { pos: [0.3, 1.75, -3.2], look: [0, 1.75, -9.9], fov: 48 },
        steps: { pos: [-3.5, 1.6, -0.5], look: [0.8, 1.6, -7.5], fov: 50 },
        drive: { pos: [-6.5, 1.5, 10], look: [0.5, 1.4, 2.0], fov: 50 },
      },
    };
  },

  // ---------------------------------------------------------------- MANSION FOYER / HALLWAY
  foyer(scene) {
    reseed(121);
    const W = 10, D = 12, H = 5.5;
    room(scene, W, D, H, MT(marbleTex('#efeae2', 'rgba(120,110,100,0.25)', 3, 3, 4), 0.12, 0.05), MT(stripeTex('#e6dcc8', '#dcd0b8', 24, 3, 1), 0.85), M('#f3efe6', 0.9), { base: '#6b4a2e' });
    plane(scene, 2.4, 6, MT(carpetTex('#6b1f26', 1, 3)), 0, 0.006, 0, -Math.PI / 2);
    chandelier(scene, 0, H - 1.2, 0, 0.8, '#ffd9a0', 8, 10);
    // staircase on north
    for (let k = 0; k < 12; k++) box(scene, 3.2, 0.2, 0.32, M('#efeae2', 0.3), 0, k * 0.2, -D / 2 + 3.9 - k * 0.32);
    box(scene, 3.2, 0.02, 4, MT(carpetTex('#6b1f26', 1, 3)), 0, 0.01, -D / 2 + 2.0, { rx: -0.56, center: true, cast: false });
    for (const s of [-1, 1]) for (let k = 0; k < 12; k++) cyl(scene, 0.025, 0.025, 0.9, M('#d4b25a', 0.3, 0.9), s * 1.55, k * 0.2 + 0.2, -D / 2 + 3.9 - k * 0.32, { seg: 6 });
    // side doors, paintings, tables
    door(scene, -W / 2 + 0.02, -1.5, Math.PI / 2, '#3b2416', 1.3, 2.8, { frame: '#d8ccb4' });
    door(scene, W / 2 - 0.02, -1.5, -Math.PI / 2, '#3b2416', 1.3, 2.8, { frame: '#d8ccb4' });
    frame(scene, 1.4, 1.8, -W / 2 + 0.04, 2.4, 2.4, Math.PI / 2, MT(posterTex(5)), '#c9a24a');
    frame(scene, 1.4, 1.8, W / 2 - 0.04, 2.4, 2.4, -Math.PI / 2, MT(posterTex(2)), '#c9a24a');
    for (const s of [-1, 1]) { box(scene, 1.2, 0.85, 0.45, M('#3b2416', 0.4), s * (W / 2 - 0.3), 0, 3.6); tableLamp(scene, s * (W / 2 - 0.3), 0.85, 3.6); plant(scene, s * 3.8, -3.2, 1.3, '#efe8da'); }
    hemi(scene, '#ffe9cc', '#6a5040', 0.55);
    const k = new THREE.PointLight('#ffd9a0', 8, 16, 1.3); k.position.set(0, H - 1.6, 1.5); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); scene.add(k);
    return {
      exposure: 1.0, envI: 0.45,
      cams: {
        entry: { pos: [0.2, 1.65, 5.6], look: [0, 1.7, -3], fov: 52 },
        hall: { pos: [-3.5, 1.6, 4.0], look: [2.0, 1.6, -2.5], fov: 50 },
        stairs: { pos: [2.6, 1.4, 2.5], look: [-0.5, 1.9, -4], fov: 50 },
      },
    };
  },

  // ---------------------------------------------------------------- DINING ROOM
  dining(scene) {
    reseed(131);
    const W = 9, D = 11, H = 3.8;
    room(scene, W, D, H, MT(woodTex('#5a3520', 4, 4, 10), 0.35), MT(damaskTex('#4a1820', '#5a2029', 4, 2), 0.85), M('#efe6d6', 0.9), { base: '#2b1a10' });
    plane(scene, 4, 8, MT(carpetTex('#3a2020', 2, 4)), 0, 0.006, 0, -Math.PI / 2);
    // long table along z
    const tbl = new THREE.Group(); scene.add(tbl); tbl.userData.fgGroup = 'table';
    box(tbl, 1.6, 0.08, 6.2, M('#d9d1c4', 0.85), 0, 0.74, 0);
    box(tbl, 1.62, 0.25, 6.22, M('#d4ccbe', 0.9), 0, 0.52, 0);
    for (const [a, b] of [[-0.7, -2.9], [0.7, -2.9], [-0.7, 2.9], [0.7, 2.9]]) box(scene, 0.1, 0.72, 0.1, M('#3b2416', 0.4), a, 0, b);
    for (let k = 0; k < 5; k++) { const z = -2.4 + k * 1.2; for (const s of [-1, 1]) { const ch = chair(scene, s * 1.05, z, s > 0 ? -Math.PI / 2 : Math.PI / 2, '#6b1f26', '#3b2416', { tall: true }); void ch; } }
    chair(scene, 0, -3.5, 0, '#6b1f26', '#3b2416', { tall: true }); chair(scene, 0, 3.5, Math.PI, '#6b1f26', '#3b2416', { tall: true });
    // place settings + candles
    for (let k = 0; k < 5; k++) for (const s of [-1, 1]) { const z = -2.4 + k * 1.2; cyl(tbl, 0.15, 0.15, 0.01, M('#ffffff', 0.25), s * 0.5, 0.79, z); for (let f = 0; f < 3; f++) box(tbl, 0.015, 0.005, 0.18, M('#d0d0d0', 0.2, 0.9), s * 0.5 + (f - 1) * 0.04 - s * 0.22, 0.79, z); cyl(tbl, 0.035, 0.02, 0.15, new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.02, transparent: true, opacity: 0.4 }), s * 0.42, 0.79, z - 0.2); }
    for (let k = 0; k < 3; k++) { candle(tbl, -0.12, 0.79, -1.8 + k * 1.8); candle(tbl, 0.12, 0.79, -1.8 + k * 1.8); lamp(scene, 0, 1.15, -1.8 + k * 1.8, '#ffb860', 0.5, 3, false); }
    for (let k = 0; k < 2; k++) { const fl = new THREE.Group(); scene.add(fl); fl.position.z = k ? 2.2 : -2.8; cyl(fl, 0.08, 0.06, 0.2, M('#c9a24a', 0.3, 0.9), 0, 0.79, -0.9 + k * 1.8); for (let i = 0; i < 6; i++) sph(fl, 0.07, M(['#c0263a', '#f4f0ea', '#e88aa0'][i % 3], 0.7), (rnd() - 0.5) * 0.18, 1.05 + rnd() * 0.1, -0.9 + k * 1.8 + (rnd() - 0.5) * 0.18); }
    chandelier(scene, 0, H - 0.9, -1.2, 0.7, '#ffd9a0', 8, 2.2); chandelier(scene, 0, H - 0.9, 1.6, 0.7, '#ffd9a0', 8, 2.2);
    for (const s of [-1, 1]) { frame(scene, 1.4, 1.0, s * (W / 2 - 0.04), 2.2, -2, s > 0 ? -Math.PI / 2 : Math.PI / 2, MT(posterTex(s > 0 ? 3 : 6)), '#c9a24a'); frame(scene, 1.4, 1.0, s * (W / 2 - 0.04), 2.2, 2.2, s > 0 ? -Math.PI / 2 : Math.PI / 2, MT(posterTex(s > 0 ? 8 : 1)), '#c9a24a'); }
    windowPane(scene, 1.8, 2.6, 0, 1.9, -D / 2 + 0.02, 0, nightWin(), '#2b1a10', 2);
    box(scene, 1.6, 1.0, 0.5, M('#3b2416', 0.4), -3, 0, -D / 2 + 0.3); box(scene, 1.6, 1.0, 0.5, M('#3b2416', 0.4), 3, 0, -D / 2 + 0.3);
    for (let i = 0; i < 4; i++) cyl(scene, 0.05, 0.05, 0.3, M(['#4a1020', '#2a3a20', '#4a3010', '#201010'][i], 0.1, 0.1), -3.5 + i * 0.3, 1.0, -D / 2 + 0.3);
    hemi(scene, '#ffd9b0', '#3a2018', 0.45);
    const k = new THREE.PointLight('#ffcf98', 3.5, 14, 1.3); k.position.set(1.5, 3.2, 1.5); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); scene.add(k);
    return {
      exposure: 1.05, envI: 0.35, bloom: 0.3, bloomT: 0.9,
      cams: {
        wide: { pos: [0.4, 1.75, 5.3], look: [0, 1.0, -3], fov: 52 },
        sideA: { pos: [-1.0, 1.25, -0.4], look: [1.6, 1.1, -0.2], fov: 48, fg: ['table'] },
        sideB: { pos: [1.0, 1.25, 0.2], look: [-1.6, 1.1, 0.0], fov: 48, fg: ['table'] },
        head: { pos: [0.0, 1.35, 1.8], look: [0.0, 1.15, -3.6], fov: 46, fg: ['table'] },
        high: { pos: [-3.5, 2.8, 4.5], look: [0.5, 0.8, -1], fov: 50 },
      },
    };
  },

  // ---------------------------------------------------------------- VICTOR'S OFFICE
  office(scene) {
    reseed(141);
    const W = 7, D = 7, H = 3.4;
    room(scene, W, D, H, MT(woodTex('#4a2c18', 3, 3, 8), 0.35), MT(stripeTex('#3b2416', '#33200f', 30, 3, 1), 0.6), M('#2b1a10', 0.8), { base: '#1d120a' });
    plane(scene, 3.6, 3, MT(carpetTex('#5a1a1f', 1, 1)), 0, 0.006, -0.5, -Math.PI / 2);
    for (let k = 0; k < 3; k++) bookshelf(scene, -2.2 + k * 2.2, -D / 2 + 0.2, 0, 2.0, 3.0, '#3b2416', 7, 40 + k);
    const dk = new THREE.Group(); scene.add(dk); dk.userData.fgGroup = 'desk';
    box(dk, 2.4, 0.08, 1.1, M('#4a2a14', 0.3), 0, 0.76, -1.2);
    box(dk, 2.3, 0.74, 1.0, M('#3b2112', 0.4), 0, 0.02, -1.2);
    box(dk, 0.6, 0.02, 0.4, M('#1d4a2a', 0.6), -0.2, 0.84, -1.15);
    tableLamp(scene, 0.85, 0.84, -1.4);
    box(dk, 0.25, 0.03, 0.35, M('#e8e2d4', 0.8), 0.4, 0.84, -1.0);
    cyl(dk, 0.04, 0.04, 0.12, M('#c9a24a', 0.3, 0.9), -0.85, 0.84, -1.3);
    // big leather chair behind desk
    const lc = M('#3a1a12', 0.45);
    rbox(scene, 0.85, 1.5, 0.3, 0.12, lc, 0, 0.5, -2.2); rbox(scene, 0.85, 0.2, 0.75, 0.1, lc, 0, 0.45, -1.95);
    // small chair (Cody's) front
    rbox(scene, 0.55, 0.15, 0.55, 0.06, lc, 0.0, 0.25, 0.6); rbox(scene, 0.55, 0.55, 0.12, 0.06, lc, 0.0, 0.4, 0.85);
    windowPane(scene, 1.4, 2.0, W / 2 - 0.02, 1.7, -1.2, -Math.PI / 2, nightWin(), '#2b1a10', 2);
    frame(scene, 1.0, 1.3, -W / 2 + 0.04, 1.9, -1.0, Math.PI / 2, MT(posterTex(5)), '#c9a24a');
    // globe + whiskey
    cyl(scene, 0.04, 0.2, 0.7, M('#3b2416', 0.4), -2.6, 0, 1.6); sph(scene, 0.3, M('#c7a86a', 0.5), -2.6, 1.0, 1.6);
    hemi(scene, '#ffcf98', '#20120a', 0.35);
    const k = new THREE.PointLight('#ffc888', 7, 10, 1.4); k.position.set(1.2, 2.4, 0.5); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); scene.add(k);
    return {
      exposure: 1.05, envI: 0.3, bloom: 0.3, bloomT: 0.9,
      cams: {
        desk: { pos: [0.2, 1.15, 1.6], look: [0, 1.25, -2.2], fov: 50, fg: ['desk'] },
        wide: { pos: [2.6, 1.8, 2.8], look: [-0.5, 0.9, -1.2], fov: 52 },
        low: { pos: [0.3, 1.55, -1.9], look: [0.0, 0.95, 1.4], fov: 50 },
      },
    };
  },

  // ---------------------------------------------------------------- BALLROOM (engagement party)
  ballroom(scene) {
    reseed(151);
    const W = 20, D = 22, H = 7;
    room(scene, W, D, H, MT(marbleTex('#f2ede4', 'rgba(130,115,100,0.25)', 5, 5, 4), 0.12, 0.05), MT(stripeTex('#efe4cc', '#e6d8b8', 30, 4, 1), 0.85), M('#f6f1e6', 0.9), { base: '#b8963a' });
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) chandelier(scene, -6 + i * 6, H - 1.3, -4 + j * 8, 1.0, '#ffd9a0', 10, 4);
    // small stage north
    box(scene, 8, 0.4, 3, M('#3b2416', 0.4), 0, 0, -D / 2 + 1.5);
    plane(scene, 8, 4.5, M('#6b1f26', 0.9), 0, 2.6, -D / 2 + 0.05);
    for (let i = 0; i < 40; i++) cyl(scene, 0.13, 0.13, 4.6, M('#7a1f2a', 0.75), -3.9 + i * 0.2, 0.4, -D / 2 + 0.25, { seg: 10 });
    box(scene, 8.4, 0.5, 0.4, M('#c9a24a', 0.3, 0.9), 0, 4.9, -D / 2 + 0.3);
    cyl(scene, 0.02, 0.02, 1.3, M('#1d1d1d', 0.4, 0.7), 0.6, 0.4, -D / 2 + 2.4); // mic stand
    // flower arrangements
    for (const s of [-1, 1]) { cyl(scene, 0.25, 0.18, 1.0, M('#efe8da', 0.4), s * 4.6, 0, -D / 2 + 2.0); for (let i = 0; i < 12; i++) sph(scene, 0.13, M(['#f4f0ea', '#e88aa0', '#c0263a'][i % 3], 0.7), s * 4.6 + (rnd() - 0.5) * 0.6, 1.2 + rnd() * 0.6, -D / 2 + 2.0 + (rnd() - 0.5) * 0.5); }
    // tall windows
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) windowPane(scene, 2.0, 4.2, s * (W / 2 - 0.02), 3.0, -6 + i * 4.5, s > 0 ? -Math.PI / 2 : Math.PI / 2, nightWin(), '#efe4cc', 2);
    // round tables at back
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = -7.5 + i * 5, z = 4 + j * 4; cyl(scene, 1.0, 1.0, 0.75, M('#f6f2ea', 0.8), x, 0, z); candle(scene, x, 0.75, z); }
    // crowd silhouettes far
    const cols = ['#15161c', '#2a1a2e', '#3a1520', '#1c2433', '#2b2b2b', '#5a1a2a'];
    void cols;
    hemi(scene, '#ffe9cc', '#6a5040', 0.6);
    const k = new THREE.PointLight('#ffd9a0', 6, 30, 1.2); k.position.set(0, H - 1.5, -6); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); scene.add(k);
    const s2 = new THREE.SpotLight('#fff1dc', 14, 30, 0.5, 0.6, 1); s2.position.set(0, H - 0.4, -2); s2.target.position.set(0, 0, -D / 2 + 2); scene.add(s2); scene.add(s2.target);
    return {
      exposure: 1.0, envI: 0.45, bloom: 0.3, bloomT: 0.9,
      cams: {
        wide: { pos: [0.5, 2.4, 9.5], look: [0, 1.4, -8], fov: 52 },
        stage: { pos: [0.2, 1.65, -3.0], look: [0, 1.6, -10.5], fov: 50 },
        crowd: { pos: [0.3, 2.0, -9.4], look: [0, 1.4, 4], fov: 55 },
        side: { pos: [-6.5, 1.7, -3.5], look: [2, 1.5, -8.5], fov: 50 },
      },
    };
  },

  // ---------------------------------------------------------------- CODY'S BEDROOM
  bedroom(scene, v) {
    reseed(161);
    const day = v === 'day';
    const W = 5, D = 5, H = 2.8;
    room(scene, W, D, H, MT(woodTex('#b88a5c', 3, 3, 9), 0.4), MT(plasterTex('#9fb4c8', 2, 2), 0.9), M('#f2f0ec', 0.95), { base: '#f2f0ec' });
    plane(scene, 2.2, 1.6, MT(carpetTex('#2e4a7a', 1, 1, false)), 0.3, 0.006, 0.6, -Math.PI / 2);
    bed(scene, -1.4, -1.2, 0, '#c8191f', '#8a6040');
    desk(scene, 1.6, -2.15, 0, '#d8c8b0', '#3a3a3a', 1.3, 0.6, 0.75);
    box(scene, 0.6, 0.35, 0.03, M('#1d1d22', 0.3, 0.3), 1.6, 0.8, -2.3); box(scene, 0.56, 0.31, 0.01, EM(day ? '#3a4a5a' : '#6a8aff', day ? 0.3 : 1.2), 1.6, 0.82, -2.28, { cast: false });
    chair(scene, 1.6, -1.5, Math.PI, '#2a2a2a', '#3a3a3a', { tall: true });
    for (let k = 0; k < 4; k++) plane(scene, 0.5, 0.7, MT(posterTex(k * 2 + 1)), -2.2 + k * 0.75, 1.75, -D / 2 + 0.02);
    plane(scene, 0.6, 0.6, MT(textTex([{ text: '★', size: 400, color: '#cf1f27' }], { bg: '#f4f0e6', w: 512, h: 512 })), W / 2 - 0.02, 1.7, 0.6, 0, -Math.PI / 2);
    windowPane(scene, 1.4, 1.3, W / 2 - 0.02, 1.55, -1.0, -Math.PI / 2, day ? dayWin() : nightWin(), '#f4f1ea', 2);
    box(scene, 0.5, 0.55, 0.4, M('#8a6040', 0.6), -0.3, 0, -2.2); tableLamp(scene, -0.3, 0.55, -2.2, '#ffcf8a');
    box(scene, 0.9, 1.9, 0.5, M('#8a6040', 0.6), -2.2, 0, 1.6);
    sph(scene, 0.12, M('#e86f2c', 0.6), 1.9, 0.12, 0.9); // basketball
    plant(scene, 2.1, 1.9, 0.8);
    hemi(scene, day ? '#fff4e6' : '#3a4a7a', day ? '#a89880' : '#1a1418', day ? 0.8 : 0.4);
    if (day) sun(scene, '#ffe6c8', 2.4, [12, 6, -3], [0, 0, 0], 6);
    else { const m = new THREE.PointLight('#8fa8ff', 2.5, 6, 1.5); m.position.set(1.8, 1.8, -1.0); scene.add(m); }
    const k = new THREE.PointLight('#ffcf8a', day ? 1.5 : 4.5, 7, 1.5); k.position.set(-0.3, 1.4, -1.6); k.castShadow = !day; k.shadow.mapSize.set(1024, 1024); scene.add(k);
    return {
      exposure: day ? 1.0 : 1.05, envI: day ? 0.5 : 0.25,
      cams: {
        wide: { pos: [2.0, 1.6, 2.2], look: [-1.0, 1.0, -1.2], fov: 56 },
        bed: { pos: [0.4, 1.4, 1.0], look: [-1.6, 0.9, -1.4], fov: 50 },
        desk: { pos: [-0.6, 1.4, 0.8], look: [1.8, 1.2, -1.8], fov: 50 },
        window: { pos: [-1.2, 1.5, 1.4], look: [2.4, 1.4, -0.8], fov: 50 },
      },
    };
  },

  // ---------------------------------------------------------------- JADEN'S BEDROOM
  jaden(scene) {
    reseed(171);
    const W = 5, D = 5, H = 2.8;
    room(scene, W, D, H, MT(woodTex('#8a6a50', 3, 3, 9), 0.4), MT(plasterTex('#cfd8c8', 2, 2), 0.9), M('#f2f0ec', 0.95), { base: '#f2f0ec' });
    bed(scene, 1.4, -1.2, 0, '#2f8f5b', '#5a4030');
    desk(scene, -1.4, -2.15, 0, '#2a2a2a', '#3a3a3a', 1.6, 0.7, 0.75);
    for (const x of [-1.8, -1.0]) { box(scene, 0.62, 0.38, 0.04, M('#1d1d22', 0.3, 0.3), x, 0.95, -2.35); box(scene, 0.58, 0.34, 0.01, EM(['#7a5cff', '#2fd6a0'][x < -1.5 ? 0 : 1], 1.0), x, 0.97, -2.32, { cast: false }); }
    // gaming chair
    rbox(scene, 0.6, 0.95, 0.15, 0.08, M('#d9302f', 0.5), -1.4, 0.55, -1.0); rbox(scene, 0.6, 0.15, 0.6, 0.06, M('#1d1d22', 0.5), -1.4, 0.45, -1.3);
    // LED strip glow
    box(scene, W, 0.03, 0.03, EM('#9a5cff', 3), 0, H - 0.05, -D / 2 + 0.03, { cast: false });
    const led = new THREE.PointLight('#9a5cff', 4, 6, 1.5); led.position.set(0, H - 0.3, -D / 2 + 0.6); scene.add(led);
    for (let k = 0; k < 3; k++) plane(scene, 0.5, 0.7, MT(posterTex(k * 3 + 2)), 0.8 + k * 0.6, 1.8, -D / 2 + 0.02);
    windowPane(scene, 1.4, 1.3, -W / 2 + 0.02, 1.55, 0.4, Math.PI / 2, dayWin(), '#f4f1ea', 2);
    // cereal bowl & clothes on floor
    cyl(scene, 0.12, 0.07, 0.07, M('#f4f4f4', 0.3), 0.2, 0, 0.6, { rz: 1.2 });
    for (let i = 0; i < 12; i++) sph(scene, 0.015, M('#e8b84a', 0.7), 0.1 + Math.random() * 0.5, 0.01, 0.5 + Math.random() * 0.4, 1, 0.5, 1, { cast: false });
    for (let i = 0; i < 4; i++) rbox(scene, 0.5, 0.06, 0.4, 0.03, M(['#3f7dd6', '#e0b23b', '#2f8f5b', '#d9435c'][i], 0.9), 1.0 + (i % 2) * 0.4, 0, 1.2 + i * 0.25, { ry: i });
    hemi(scene, '#fff4e6', '#a89880', 0.75);
    sun(scene, '#ffe6c8', 2.2, [-12, 6, 2], [0, 0, 0], 6);
    return {
      exposure: 1.0, envI: 0.5,
      cams: {
        wide: { pos: [1.6, 1.6, 2.2], look: [-1.2, 1.0, -1.2], fov: 56 },
        desk: { pos: [0.6, 1.4, 0.6], look: [-1.6, 1.1, -1.8], fov: 50 },
      },
    };
  },

  // ---------------------------------------------------------------- CODY'S PORCH at night
  porch(scene) {
    reseed(181);
    skyBg(scene, '#060a18', '#10162c', '#1a2038', true, false);
    scene.fog = new THREE.FogExp2('#121828', 0.03);
    plane(scene, 60, 60, M('#1d2a1d', 0.95), 0, 0, 0, -Math.PI / 2);
    box(scene, 10, 0.3, 3, M('#8a8278', 0.8), 0, 0, 1.5);
    box(scene, 12, 3.4, 0.3, M('#d9cdb8', 0.85), 0, 0, -0.15);
    for (let i = 0; i < 14; i++) box(scene, 12, 0.02, 0.32, M('#cbbfa8', 0.85), 0, 0.3 + i * 0.22, 0.02, { cast: false });
    door(scene, 0, 0.02, 0, '#2e4a6a', 1.0, 2.2, { window: false, frame: '#f2efe8' });
    windowPane(scene, 1.4, 1.2, 2.6, 1.6, 0.03, 0, skyMat('#ffcf8a', '#ffb870', 1.2), '#f2efe8', 2);
    windowPane(scene, 1.4, 1.2, -2.6, 1.6, 0.03, 0, skyMat('#2a2a3a', '#1a1a2a', 0.6), '#f2efe8', 2);
    box(scene, 1.1, 0.03, 0.6, MT(textTex([{ text: 'WELCOME', size: 120, color: '#3a2a1a' }], { bg: '#b8925a', w: 1024, h: 512 })), 0, 0.3, 0.6);
    box(scene, 0.2, 0.3, 0.15, M('#1d1d20', 0.4, 0.6), 0.85, 2.3, 0.1); sph(scene, 0.08, EM('#ffd9a0', 4), 0.85, 2.38, 0.18, 1, 1, 1, { cast: false });
    const pl = new THREE.PointLight('#ffcf8a', 7, 7, 1.4); pl.position.set(0.85, 2.3, 0.7); pl.castShadow = true; pl.shadow.mapSize.set(1024, 1024); scene.add(pl);
    for (let k = 0; k < 4; k++) bush(scene, -4.8 + k * 3.2 + (k > 1 ? 1.6 : -1.6) * 0.5, 0.9, 0.9, '#22432a');
    plant(scene, -1.1, 0.8, 0.9, '#a8553a');
    hemi(scene, '#2a3a60', '#0e0c10', 0.45);
    return {
      exposure: 1.1, envI: 0.2, bloom: 0.45, bloomT: 0.8,
      cams: {
        door: { pos: [0.2, 1.6, 4.6], look: [0, 1.3, 0], fov: 48 },
        mat: { pos: [0.4, 1.7, 1.9], look: [0, 0.25, 0.55], fov: 45 },
      },
    };
  },

  // ---------------------------------------------------------------- PIZZA PLACE EXTERIOR (night) + car hood
  pext(scene) {
    reseed(191);
    skyBg(scene, '#060a18', '#10162c', '#1d2440', true, true);
    scene.fog = new THREE.FogExp2('#141a2c', 0.02);
    plane(scene, 120, 120, MT(asphaltTex(16, 16, true), 0.3, 0.1), 0, 0, 0, -Math.PI / 2);
    box(scene, 30, 0.15, 4, M('#5a5c60', 0.7), 0, 0, -5);
    // storefront
    box(scene, 30, 6, 4, MT(brickTex('#8a4a36', 8, 2), 0.9), 0, 0, -9);
    box(scene, 8, 2.6, 0.1, skyMat('#ffd9a8', '#ffb880', 1.1), 0, 0.4, -6.95);
    plane(scene, 6, 1.2, MT(textTex([{ text: 'BIG SLICE PIZZA', size: 130, color: '#ff4d4d', glow: '#ff2a2a' }], { bg: '#0b0b10', w: 1024, h: 220 }), 1, 0, { emissive: '#ffffff', emissiveIntensity: 0.9, emissiveMap: textTex([{ text: 'BIG SLICE PIZZA', size: 130, color: '#ff4d4d', glow: '#ff2a2a' }], { bg: '#0b0b10', w: 1024, h: 220 }) }), 0, 3.6, -6.9);
    box(scene, 9, 0.12, 1.2, M('#b82a2a', 0.6), 0, 3.0, -6.4);
    const shopL = new THREE.PointLight('#ffb878', 14, 14, 1.3); shopL.position.set(0, 2, -5.5); scene.add(shopL);
    const neon = new THREE.PointLight('#ff3a3a', 8, 10, 1.4); neon.position.set(0, 3.6, -6.0); scene.add(neon);
    const cg = car(scene, 0.0, -1.0, Math.PI / 2 + Math.PI, '#8c9aa6', { rust: true, fgBody: true });
    void cg;
    cyl(scene, 0.07, 0.09, 6.0, M('#4a4d52', 0.5, 0.6), 5.5, 0, -3.6); sph(scene, 0.25, EM('#ffcf8a', 5), 5.5, 6.0, -3.6, 1, 1, 1, { cast: false });
    lamp(scene, 5.5, 5.8, -3.6, '#ffc77a', 14, 18, false);
    for (let i = 0; i < 6; i++) { const h = 8 + rnd() * 10; box(scene, 6, h, 6, M('#2b2d35', 0.9), -20 + i * 8, 0, 20); }
    hemi(scene, '#2a3a60', '#0e0c10', 0.5);
    return {
      exposure: 1.15, envI: 0.25, bloom: 0.45, bloomT: 0.8,
      cams: {
        wide: { pos: [3.5, 1.6, 7.5], look: [0, 1.6, -4], fov: 50 },
        hood: { pos: [0.1, 1.2, 4.0], look: [0.0, 1.1, -3.0], fov: 50, fg: true },
        window: { pos: [-2.6, 1.35, 1.2], look: [0.3, 1.1, -1.0], fov: 44 },
      },
    };
  },
};
