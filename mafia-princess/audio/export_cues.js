// Exports the sound cue sheet (SFX hits, music moods, rain / crowd ambience) from the storyboard.
const path = require('path'), fs = require('fs');
const R = path.join(__dirname, '..');
for (const f of ['core', 'chars', 'props', 'overlays', 'engine', 'story']) require(path.join(R, 'src', f + '.js'));
const MP = globalThis.MP;
const rd = (f) => JSON.parse(fs.readFileSync(path.join(R, f)));
const DUR = 1072.25;
const shots = MP.prepare(MP.STORY, rd('src/words.json'), rd('src/env.json'), rd('assets/bg/meta.json'), DUR);
const LOOKRAIN = { road: 1, carint: 0.9, gate: 1, mansion: 1, mansion_open: 1 };
const sfx = [], music = [], rain = [], crowd = [];
let mood = 'light';
for (const s of shots) {
  for (const x of s.sfx || []) sfx.push({ t: x.t !== undefined ? x.t : s.t0 + (x.at || 0), type: x.type });
  if (s.music && s.music !== mood) { mood = s.music; music.push({ t: s.t0, mood }); }
  const bg = s.bg || '';
  let r = s.rain;
  if (r === undefined) { const k = Object.keys(LOOKRAIN).sort((a, b) => b.length - a.length).find((k) => bg === k || bg.startsWith(k + '_')); r = k && !bg.startsWith('mansion_party') ? LOOKRAIN[k] : 0; }
  rain.push({ t0: s.t0, t1: s.t1, v: r || 0 });
  crowd.push({ t0: s.t0, t1: s.t1, v: bg.startsWith('ballroom') ? 1 : bg.startsWith('cafe') || bg.startsWith('hall') ? 0.35 : 0 });
}
if (!music.length || music[0].t > 0) music.unshift({ t: 0, mood: 'light' });
fs.writeFileSync(path.join(__dirname, 'cues.json'), JSON.stringify({ duration: DUR, sfx, music, rain, crowd }, null, 0));
console.log('sfx', sfx.length, 'music segments', music.length, [...new Set(sfx.map((x) => x.type))].join(','));
console.log(music.map((m) => m.t.toFixed(0) + ':' + m.mood).join(' '));
