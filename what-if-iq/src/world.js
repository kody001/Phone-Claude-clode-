// Low-poly "3D render" kit: flat/gradient-shaded geometry projected through Cam, no outlines
// (environments in the reference are 3D renders; only characters and props carry ink lines).
import { W, H, Cam, poly3, grad3, poly, hex, rgb, shade, mix, lerp, clamp, rng, circle, ell } from './engine.js';

export const LIGHT = { dir: [0.45, 0.8, -0.4] }; // from upper-right-front
function nrm(v) { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }
export function lit(base, n, k = 1) {
  const L = nrm(LIGHT.dir); const d = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
  return rgb(shade(base, (d - 0.55) * 0.45 * k));
}
// face visible?
function facing(cam, center, n) { return (cam.x - center[0]) * n[0] + (cam.y - center[1]) * n[1] + (cam.z - center[2]) * n[2] > 0; }

export class Set3 {
  constructor(ctx, cam) { this.ctx = ctx; this.cam = cam; this.queue = []; }
  // queue an item for depth sorting (far first)
  q(depthPt, fn) { const d = this.cam.toCam(...depthPt)[2]; this.queue.push({ d, fn }); }
  flush() { this.queue.sort((a, b) => b.d - a.d); for (const it of this.queue) it.fn(); this.queue = []; }
  quad(pts, fill, o) { return poly3(this.ctx, this.cam, pts, fill, o); }
  // vertical-gradient fill for a quad between world y0 and y1 at a reference point
  vgrad(x, z, y0, y1, c0, c1) { return () => grad3(this.ctx, this.cam, [x, y0, z], [x, y1, z], [[0, c0], [1, c1]]); }

  // ---------- room shell ----------
  floor(x0, z0, x1, z1, mat, y = 0) {
    const { ctx, cam } = this;
    const pts = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
    this.quad(pts, mat.base);
    ctx.save(); const sp = this.quad(pts, null); if (!sp) { ctx.restore(); return; }
    poly(ctx, sp); ctx.clip();
    if (mat.kind === 'planks') {
      const r = rng(7); const pw = mat.w || 0.22;
      for (let x = x0; x < x1; x += pw) {
        const tint = (r() - 0.5) * 0.12;
        this.quad([[x, y, z0], [x + pw, y, z0], [x + pw, y, z1], [x, y, z1]], rgb(shade(mat.base, tint)));
        this.quad([[x, y, z0], [x + 0.012, y, z0], [x + 0.012, y, z1], [x, y, z1]], mat.line || rgb(shade(mat.base, -0.25)));
        for (let z = z0 + r() * 1.5; z < z1; z += 1.2 + r() * 1.4) this.quad([[x, y, z], [x + pw, y, z], [x + pw, y, z + 0.015], [x, y, z + 0.015]], mat.line || rgb(shade(mat.base, -0.25)));
      }
    } else if (mat.kind === 'checker' || mat.kind === 'tiles') {
      const s = mat.s || 0.5; let i = 0;
      for (let x = x0; x < x1 - 1e-6; x += s) { let j = 0; for (let z = z0; z < z1 - 1e-6; z += s) {
        const c = mat.kind === 'checker' ? ((i + j) % 2 ? mat.a : mat.b) : rgb(shade(mat.base, (hashi(i, j) - 0.5) * 0.08));
        this.quad([[x, y, z], [Math.min(x + s, x1), y, z], [Math.min(x + s, x1), y, Math.min(z + s, z1)], [x, y, Math.min(z + s, z1)]], c);
        if (mat.kind === 'tiles') { this.quad([[x, y, z], [x + s, y, z], [x + s, y, z + 0.012], [x, y, z + 0.012]], mat.line); this.quad([[x, y, z], [x + 0.012, y, z], [x + 0.012, y, z + s], [x, y, z + s]], mat.line); }
        j++; } i++; }
    } else if (mat.kind === 'grass') {
      const r = rng(3);
      for (let k = 0; k < 220; k++) { const x = lerp(x0, x1, r()), z = lerp(z0, z1, r()), s2 = 0.3 + r() * 0.9; this.quad([[x, y, z], [x + s2, y, z], [x + s2, y, z + s2 * 0.6], [x, y, z + s2 * 0.6]], rgb(shade(mat.base, (r() - 0.5) * 0.14)), { alpha: 0.5 }); }
    } else if (mat.kind === 'court') {
      const lc = mat.line;
      const L = (pts) => this.quad(pts, lc);
      L([[x0 + 0.5, y, z0], [x0 + 0.58, y, z0], [x0 + 0.58, y, z1], [x0 + 0.5, y, z1]]);
      L([[x1 - 0.58, y, z0], [x1 - 0.5, y, z0], [x1 - 0.5, y, z1], [x1 - 0.58, y, z1]]);
      const cz = z1 - 0.2; const arc = (r0, r1) => { for (let a = 0; a < 18; a++) { const t0 = Math.PI * a / 18, t1 = Math.PI * (a + 1) / 18; this.quad([[Math.cos(t0) * r0, y, cz - Math.sin(t0) * r0], [Math.cos(t1) * r0, y, cz - Math.sin(t1) * r0], [Math.cos(t1) * r1, y, cz - Math.sin(t1) * r1], [Math.cos(t0) * r0 + 0.001, y, cz - Math.sin(t0) * r1]], lc); } };
      arc(4.2, 4.3); arc(1.8, 1.9);
      this.quad([[-1.8, y, cz - 5.8], [1.8, y, cz - 5.8], [1.8, y, cz], [-1.8, y, cz]], mat.paint, { alpha: 0.85 });
    }
    // soft light pool + darkening toward edges for a rendered feel
    if (mat.pool !== false) {
      const c = cam.proj(mat.poolX ?? (x0 + x1) / 2, y, mat.poolZ ?? lerp(z0, z1, 0.45));
      const g = ctx.createRadialGradient(c[0], c[1], 10, c[0], c[1], W * 0.75);
      g.addColorStop(0, 'rgba(255,236,200,0.22)'); g.addColorStop(1, 'rgba(30,15,50,0.22)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }
  // wall in a z-plane (facing -z by default), or x-plane (side wall)
  wall(a, mat, { y0 = 0, y1 = 2.7 } = {}) {
    // a: {z, x0, x1} or {x, z0, z1}
    const { ctx } = this;
    const pts = a.z !== undefined ? [[a.x0, y0, a.z], [a.x1, y0, a.z], [a.x1, y1, a.z], [a.x0, y1, a.z]]
      : [[a.x, y0, a.z0], [a.x, y0, a.z1], [a.x, y1, a.z1], [a.x, y1, a.z0]];
    const sp = this.quad(pts, mat.base); if (!sp) return;
    ctx.save(); poly(ctx, sp); ctx.clip();
    if (mat.wains) { // lower panel
      const wp = a.z !== undefined ? [[a.x0, y0, a.z], [a.x1, y0, a.z], [a.x1, mat.wains, a.z], [a.x0, mat.wains, a.z]] : [[a.x, y0, a.z0], [a.x, y0, a.z1], [a.x, mat.wains, a.z1], [a.x, mat.wains, a.z0]];
      this.quad(wp, mat.wainCol);
      const tp = a.z !== undefined ? [[a.x0, mat.wains, a.z], [a.x1, mat.wains, a.z], [a.x1, mat.wains + 0.05, a.z], [a.x0, mat.wains + 0.05, a.z]] : [[a.x, mat.wains, a.z0], [a.x, mat.wains, a.z1], [a.x, mat.wains + 0.05, a.z1], [a.x, mat.wains + 0.05, a.z0]];
      this.quad(tp, rgb(shade(mat.wainCol, 0.25)));
      if (mat.wainLines) { const n = 40; for (let k = 0; k <= n; k++) { const u = k / n; const lp = a.z !== undefined ? [[lerp(a.x0, a.x1, u), y0, a.z], [lerp(a.x0, a.x1, u) + 0.015, y0, a.z], [lerp(a.x0, a.x1, u) + 0.015, mat.wains, a.z], [lerp(a.x0, a.x1, u), mat.wains, a.z]] : [[a.x, y0, lerp(a.z0, a.z1, u)], [a.x, y0, lerp(a.z0, a.z1, u) + 0.015], [a.x, mat.wains, lerp(a.z0, a.z1, u) + 0.015], [a.x, mat.wains, lerp(a.z0, a.z1, u)]]; this.quad(lp, rgb(shade(mat.wainCol, -0.12))); } }
    }
    if (mat.motif) { // wallpaper sprigs
      const r = rng(11); const step = mat.step || 0.38;
      const lo = mat.wains ? mat.wains + 0.1 : y0 + 0.1;
      const span = a.z !== undefined ? [a.x0, a.x1] : [a.z0, a.z1];
      let row = 0;
      for (let yy = lo + 0.12; yy < y1 - 0.05; yy += step * 0.9) { row++;
        for (let u = span[0] + (row % 2) * step / 2; u < span[1]; u += step) {
          const p = a.z !== undefined ? [u, yy, a.z] : [a.x, yy, u];
          const pr = this.cam.proj(...p); if (pr[3] < 0.1) continue; const sc = pr[2] * 0.05;
          sprig(ctx, pr[0], pr[1], sc, mat.motif, (r() - 0.5) * 0.8 + (row % 2 ? 0.4 : -0.4));
        } }
    }
    if (mat.bricks) {
      const bh = 0.15, bw = 0.3; let row = 0;
      for (let yy = y0; yy < y1; yy += bh) { row++;
        const span = a.z !== undefined ? [a.x0, a.x1] : [a.z0, a.z1];
        for (let u = span[0] - (row % 2) * bw / 2; u < span[1]; u += bw) {
          const pts2 = a.z !== undefined ? [[u, yy, a.z], [u + bw, yy, a.z], [u + bw, yy + 0.012, a.z], [u, yy + 0.012, a.z]] : [[a.x, yy, u], [a.x, yy, u + bw], [a.x, yy + 0.012, u + bw], [a.x, yy + 0.012, u]];
          this.quad(pts2, mat.bricks);
          const v2 = a.z !== undefined ? [[u, yy, a.z], [u + 0.012, yy, a.z], [u + 0.012, yy + bh, a.z], [u, yy + bh, a.z]] : [[a.x, yy, u], [a.x, yy, u + 0.012], [a.x, yy + bh, u + 0.012], [a.x, yy + bh, u]];
          this.quad(v2, mat.bricks);
        } }
    }
    // ambient occlusion: darker toward floor and ceiling
    const mid = a.z !== undefined ? [(a.x0 + a.x1) / 2, 0, a.z] : [a.x, 0, (a.z0 + a.z1) / 2];
    const gtop = grad3(ctx, this.cam, [mid[0], y1, mid[2]], [mid[0], y0, mid[2]], [[0, 'rgba(25,12,45,0.28)'], [0.35, 'rgba(25,12,45,0)'], [0.85, 'rgba(25,12,45,0)'], [1, 'rgba(25,12,45,0.22)']]);
    poly(ctx, sp); ctx.fillStyle = gtop; ctx.fill();
    if (mat.side) { ctx.fillStyle = `rgba(30,15,50,${mat.side})`; poly(ctx, sp); ctx.fill(); }
    ctx.restore();
  }
  ceiling(x0, z0, x1, z1, y, col) { this.quad([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col); }
  // rectangle on a wall plane, drawing with a 2D callback in local unit coords (u: 0..w, v: 0..h meters, v up)
  decal(a, u0, v0, w, h, fn) {
    // a: {z} (back wall, x increases right) | {x, dir} side wall where u runs along +z
    const { ctx, cam } = this;
    const P = (u, v) => a.z !== undefined ? cam.proj(u0 + u, v0 + v, a.z - 0.005) : cam.proj(a.x + (a.x > 0 ? -0.005 : 0.005), v0 + v, u0 + u);
    const p00 = P(0, h), p10 = P(w, h), p01 = P(0, 0), p11 = P(w, 0);
    if (Math.min(p00[3], p10[3], p01[3], p11[3]) < 0.08) return;
    // affine from (0,0)=top-left, x right, y down in "decal pixels" (100 px per meter)
    const S = 100;
    ctx.save();
    poly(ctx, [p00, p10, p11, p01]); ctx.clip();
    // use average of the two edge vectors for better perspective fit
    const ax = ((p10[0] - p00[0]) + (p11[0] - p01[0])) / 2 / (w * S), ay = ((p10[1] - p00[1]) + (p11[1] - p01[1])) / 2 / (w * S);
    const bx = ((p01[0] - p00[0]) + (p11[0] - p10[0])) / 2 / (h * S), by = ((p01[1] - p00[1]) + (p11[1] - p10[1])) / 2 / (h * S);
    const cx = (p00[0] + p10[0] + p01[0] + p11[0]) / 4 - (ax * w * S + bx * h * S) / 2, cy = (p00[1] + p10[1] + p01[1] + p11[1]) / 4 - (ay * w * S + by * h * S) / 2;
    ctx.transform(ax, ay, bx, by, cx, cy);
    fn(ctx, w * S, h * S);
    ctx.restore();
  }
  // axis aligned box: x,z = centre of footprint, y = bottom
  box(x, y, z, w, h, d, col, { top = null, front = null, k = 1, alpha = 1, noq = false, sideCol = null } = {}) {
    const fn = () => {
      const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, y1 = y + h;
      const faces = [
        { n: [0, 0, -1], c: [x, y + h / 2, z0], p: [[x0, y, z0], [x1, y, z0], [x1, y1, z0], [x0, y1, z0]], col: front || col },
        { n: [0, 0, 1], c: [x, y + h / 2, z1], p: [[x1, y, z1], [x0, y, z1], [x0, y1, z1], [x1, y1, z1]], col: sideCol || col },
        { n: [-1, 0, 0], c: [x0, y + h / 2, z], p: [[x0, y, z1], [x0, y, z0], [x0, y1, z0], [x0, y1, z1]], col: sideCol || col },
        { n: [1, 0, 0], c: [x1, y + h / 2, z], p: [[x1, y, z0], [x1, y, z1], [x1, y1, z1], [x1, y1, z0]], col: sideCol || col },
        { n: [0, 1, 0], c: [x, y1, z], p: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], col: top || col },
        { n: [0, -1, 0], c: [x, y, z], p: [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], col },
      ];
      for (const f of faces) if (facing(this.cam, f.c, f.n)) this.quad(f.p, lit(f.col, f.n, k), { alpha });
    };
    if (noq) fn(); else this.q([x, y + h / 2, z - d / 2], fn);
  }
  // soft contact shadow on floor
  shadow(x, z, rx, rz, a = 0.35, y = 0.001) {
    const { ctx, cam } = this;
    const pts = []; for (let i = 0; i < 20; i++) { const t = i / 20 * Math.PI * 2; pts.push([x + Math.cos(t) * rx, y, z + Math.sin(t) * rz]); }
    const c = cam.proj(x, y, z), e = cam.proj(x + rx, y, z);
    const r = Math.max(4, Math.hypot(e[0] - c[0], e[1] - c[1]));
    this.quad(pts, () => { const g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], r * 1.05); g.addColorStop(0, `rgba(25,10,40,${a})`); g.addColorStop(0.6, `rgba(25,10,40,${a * 0.6})`); g.addColorStop(1, 'rgba(25,10,40,0)'); return g; });
  }
  // light shaft / glow polygon
  glow(pts, col, a = 0.25) { this.quad(pts, col, { alpha: a, comp: 'screen' }); }
  // puffy cartoon tree (reference: spheres of foliage)
  tree(x, z, s = 1, col = '#5fa046', trunk = '#7a5236') {
    this.q([x, 1.5 * s, z], () => {
      const { ctx, cam } = this;
      const b = cam.proj(x, 0, z), t = cam.proj(x, 1.6 * s, z);
      if (b[3] < 0.2) return;
      const tw = 0.16 * s * b[2];
      ctx.fillStyle = trunk; ctx.fillRect(b[0] - tw / 2, t[1], tw, b[1] - t[1]);
      ctx.fillStyle = 'rgba(30,15,40,0.25)'; ell(ctx, b[0], b[1], 0.9 * s * b[2], 0.18 * s * b[2]); ctx.fill();
      const blobs = [[0, 2.3, 0.85], [-0.6, 1.9, 0.6], [0.6, 1.95, 0.62], [-0.3, 2.8, 0.55], [0.35, 2.75, 0.58], [0, 1.7, 0.6]];
      for (const [bx, by, br] of blobs) {
        const p = cam.proj(x + bx * s, by * s, z); const r = br * s * p[2];
        const g = ctx.createRadialGradient(p[0] + r * 0.35, p[1] - r * 0.4, r * 0.1, p[0], p[1], r);
        g.addColorStop(0, rgb(shade(col, 0.28))); g.addColorStop(0.7, col); g.addColorStop(1, rgb(shade(col, -0.25)));
        circle(ctx, p[0], p[1], r); ctx.fillStyle = g; ctx.fill();
      }
    });
  }
  // billboard: draw fn(ctx, sx, sy, scalePxPerMeter) at world point (sorted)
  bill(x, y, z, fn) { this.q([x, y, z], () => { const p = this.cam.proj(x, y, z); if (p[3] > 0.15) fn(this.ctx, p[0], p[1], p[2], p[3]); }); }
}
function hashi(i, j) { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); }
function sprig(ctx, x, y, s, col, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = Math.max(0.6, s * 0.12); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, s * 1.2); ctx.lineTo(0, -s * 1.2); ctx.stroke();
  for (let k = -1; k <= 1; k++) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * s * 0.35, k * s * 0.6, s * 0.32, s * 0.15, sd * 0.6, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

// screen-space sky for exteriors
export function sky(ctx, top = '#6fb4ea', bottom = '#cfe6f2', horizonY = H * 0.55) {
  const g = ctx.createLinearGradient(0, 0, 0, horizonY); g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
export function clouds(ctx, seed = 1, y0 = 80, y1 = 300, n = 5, alpha = 0.9) {
  const r = rng(seed); ctx.save(); ctx.globalAlpha = alpha;
  for (let i = 0; i < n; i++) { const x = r() * W, y = lerp(y0, y1, r()), s = 60 + r() * 80; ctx.fillStyle = '#ffffff'; for (const [dx, dy, rr2] of [[0, 0, 1], [-0.9, 0.25, 0.7], [0.9, 0.2, 0.75], [0.4, -0.35, 0.7]]) { circle(ctx, x + dx * s, y + dy * s, rr2 * s); ctx.fill(); } ctx.fillStyle = 'rgba(200,210,235,0.6)'; ell(ctx, x, y + s * 0.6, s * 1.6, s * 0.25); ctx.fill(); }
  ctx.restore();
}
