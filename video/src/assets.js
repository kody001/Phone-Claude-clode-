// Loads the cut-out character layers (all copied from the user's reference images) and builds hair-colour variants.
import { mk, hex, lerp, clamp } from './lib.js';
export const IMG = {}, META = {};
const load = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('img ' + src)); i.src = src; });
const LAYERS = {
  cody: ['head', 'brow0', 'brow1', 'eye0', 'eye1', 'lowlip', 'hand'],
  longface: ['head', 'brow0', 'eye0', 'eye1', 'lowlip', 'hand'],
  girl: ['head', 'brow0', 'brow1', 'eye0', 'eye1', 'lowlip', 'hair', 'clip', 'hand'],
};
export async function loadAssets(base = 'assets/chars/') {
  const mc = await (await fetch(base + 'meta_clay.json')).json(), mg = await (await fetch(base + 'meta_girl.json')).json();
  META.cody = mc.cody; META.longface = mc.longface; META.girl = mg;
  const jobs = [];
  for (const [k, list] of Object.entries(LAYERS)) for (const l of list) jobs.push(load(`${base}${k}_${l}.png`).then((im) => { IMG[`${k}_${l}`] = im; }));
  await Promise.all(jobs);
  // clay heads: seam (curved) and lip range already in meta. girl: seam = top of her lower lip layer.
  const g = META.girl, ll = g.parts.lowlip;
  g.seam = [[ll[0], ll[1] + 2], [ll[0] + ll[2], ll[1] + 2]]; g.lipx = [ll[0] + 4, ll[0] + ll[2] - 4];
}
// Hair colour ramps (shadow, mid, light). 'orange' = her original hair.
export const HAIR = {
  orange: ['#6e2c06', '#d8781a', '#f2a640'],
  pink: ['#6e1a4c', '#e2589a', '#ffc6e2'], purple: ['#2f145e', '#8a4fd8', '#dcc0ff'], blue: ['#0f2f6e', '#3b8ae0', '#bfe4ff'],
  teal: ['#0b4a48', '#27b0a4', '#b4f4ea'], black: ['#0c080c', '#33252e', '#7d6874'], blonde: ['#7d5210', '#f0c548', '#fff4bf'],
  red: ['#5e0e0e', '#d4372a', '#ffb090'], silver: ['#5d5d6c', '#c4c4d2', '#ffffff'], green: ['#174d17', '#52bd45', '#cdf6b4'],
  plum: ['#33102b', '#8a2a6a', '#e7a0d0'], brown: ['#2e1a0b', '#7a4a22', '#e0a873'], lilac: ['#4a3070', '#b08ee0', '#f0e2ff'],
  mint: ['#145a48', '#5fd6b0', '#dcfff2'], copper: ['#4a1a06', '#c0602a', '#ffc08a'],
};
const cache = {};
export function hairLayer(name) {
  if (!HAIR[name]) return IMG.girl_hair;
  if (cache[name]) return cache[name];
  const src = IMG.girl_hair, c = mk(src.width, src.height), x = c.getContext('2d');
  x.drawImage(src, 0, 0); const id = x.getImageData(0, 0, c.width, c.height), d = id.data;
  const R = HAIR[name].map(hex);
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const L = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const t0 = clamp((L - 35) / 205), t = 0.3 + (t0 - 0.45) * 0.55;
    const a = t < 0.55 ? R[0] : R[1], b = t < 0.55 ? R[1] : R[2], u = t < 0.55 ? t / 0.55 : (t - 0.55) / 0.45;
    d[i] = lerp(a[0], b[0], u); d[i + 1] = lerp(a[1], b[1], u); d[i + 2] = lerp(a[2], b[2], u);
  }
  x.putImageData(id, 0, 0); cache[name] = c; return c;
}
export function hairColors(name) { return HAIR[name] || HAIR.orange; }
