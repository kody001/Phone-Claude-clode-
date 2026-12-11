// Shot list: each scene file pushes shots keyed to script line numbers; times come from the aligned voiceover.
import { wide } from './dsl.js';
import s1 from './shots/s1.js';
import s2 from './shots/s2.js';
import s3 from './shots/s3.js';
import s4 from './shots/s4.js';
import s5 from './shots/s5.js';
import s6 from './shots/s6.js';
import s7 from './shots/s7.js';
import s8 from './shots/s8.js';
import s9 from './shots/s9.js';

const SCENES = [s1, s2, s3, s4, s5, s6, s7, s8, s9];
export function buildShots(LINES, WORDS, DUR) {
  const LS = []; let prev = 0; for (const l of LINES) { prev = Math.max(l.s, prev); LS.push(prev); }
  const norm = (w) => w.toLowerCase().replace(/[^a-z0-9$]/g, '');
  const wt = (line, word, n = 1, end = false) => { let c = 0; for (const w of WORDS) if (w.line === line && norm(w.w).startsWith(norm(word)) && ++c === n) return end ? w.e : w.s; console.error('wt miss', line, word); return LS[line]; };
  const list = [];
  const S = (l0, l1, o) => list.push({ l0, l1, actors: [], cam: wide(), ...o });
  for (const f of SCENES) f(S, { LS, wt, LINES });
  for (const sh of list) { sh.t0 = sh.start ?? (sh.l0 <= 1 ? 0 : LS[sh.l0] - (sh.lead ?? 0.12)); sh.actors = sh.actors.filter(Boolean); }
  list.sort((a, b) => a.t0 - b.t0);
  for (let i = 0; i < list.length; i++) list[i].t1 = i + 1 < list.length ? list[i + 1].t0 : DUR;
  return list;
}
