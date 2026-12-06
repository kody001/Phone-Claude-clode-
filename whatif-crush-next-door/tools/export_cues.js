// Export the SFX cue list and music mood sections (resolved to seconds) for tools/audio.py.
// Usage: node tools/export_cues.js <projectRoot> <out.json>
const fs = require('fs'), vm = require('vm');
const [, , root, out] = process.argv;
const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['js/data/words.js', 'js/engine.js', 'js/shots.js']) vm.runInContext(fs.readFileSync(root + '/' + f, 'utf8'), ctx, { filename: f });
vm.runInContext('E.initWords(WORDS)', ctx);
const r = vm.runInContext('buildShots()', ctx);
const SECTIONS = [
  [0, 'play'], ['And then you notice', 'cozy'], ['You drop to the', 'play'], ['Then her dad walks', 'tense'],
  ['When you finally head', 'play'], ['Around midnight', 'cozy'], ['And at school, things', 'play'],
  ['Then one night, things', 'tense'], ['The next morning at', 'play'], ['You spend three hours', 'cozy'],
  ['And you see Jake\'s', 'sad'], ['That night, someone knocks', 'tense'], ['You stand there in', 'play'],
  ['Friday night', 'cozy'], ['Seventh box', 'romance'], ['The music starts blasting', 'hype'],
  ['Then another light turns', 'tense'], ['The night of the', 'romance'], ['Your phone buzzes', 'play'],
  ['Later, you step outside', 'romance'], ['Then the porch light', 'tense'], ['Lily laughs, squeezes your', 'romance'],
];
let last = 0;
const sections = SECTIONS.map(([c, mood]) => { const t = typeof c === 'number' ? c : ctx.E.cue(c, last); last = t; return [t, mood]; });
const sfx = r.sfx.slice().sort((a, b) => a[1] - b[1]);
fs.writeFileSync(out, JSON.stringify({ duration: r.duration, sections, sfx }));
console.log('sections', sections.length, 'sfx', sfx.length, [...new Set(sfx.map(s => s[0]))].join(' '));
