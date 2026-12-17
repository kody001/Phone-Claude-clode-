// Export SFX cues + music segments for the audio mixer -> build/cues.json
import './node_host.mjs';
import fs from 'fs';
import { loadRuntime } from '../src/timeline.js';
import { STEP_HZ } from '../src/anim.js';
const rt = loadRuntime(); const sfx = []; const music = [];
const at = (s, tt) => { if (typeof tt === 'number') return tt < 0 ? s.end + tt : s.start + tt; const m = /^d([\d.]+)(?:([+-])([\d.]+))?$/.exec(tt || ''); return m ? s.start + (+m[1]) * (s.end - s.start) + (m[2] ? (m[2] === '+' ? 1 : -1) * (+m[3]) : 0) : s.start; };
for (const s of rt.shots) {
  if (s.cut !== false && s.idx > 0) sfx.push({ t: s.start, s: s.cutSfx || 'cut', v: 1 });
  for (const c of s.sfx || []) { const [tt, name, vol = 1, opt = {}] = c; const t = at(s, tt); let dur = null; if (opt.dur === 'shot') dur = s.end - t; else if (opt.dur === 'dial') dur = (s.end - s.start) * 0.6; else if (typeof opt.dur === 'number') dur = opt.dur; sfx.push({ t: +t.toFixed(3), s: name, v: vol, dur }); }
  if (s.music) music.push({ t: s.start, m: s.music });
  // footfalls for the runtime's automatic walk-ins (heel strikes)
  const pl = s.cam ? rt.planFor(s) : null;
  if (pl) { const wood = ['living', 'bedroom', 'porch'].includes(s.env), ST = 0.5 / STEP_HZ; for (let k = 0; (k + 0.5) * ST < pl.tEnd; k++) sfx.push({ t: +(s.start + (k + 0.5) * ST).toFixed(3), s: (wood ? 'fwood' : 'fstep') + (1 + k % 2), v: 0.32, dur: null }); }
}
sfx.sort((a, b) => a.t - b.t);
fs.writeFileSync('build/cues.json', JSON.stringify({ duration: rt.duration, sfx, music, shots: rt.shots.map(s => [s.start, s.end]) }, null, 0));
console.log('sfx', sfx.length, 'music', music.map(m => `${m.t.toFixed(1)}:${m.m}`).join(' '));
