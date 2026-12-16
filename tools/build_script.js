// Parses voiceover/part1_elevenlabs.txt + part2 into build/script.js (window.SCRIPT) for the timeline.
// Each narration line becomes one entry; chapter titles are kept as markers; blank lines add a pause.
const fs = require('fs'), path = require('path');
const TAGS = ['high pitch','low pitch','less expressive','more expressive','singing','whispering','surprise','sadness','relief','pride','longing','fear','enthusiasm','elation','disgust','determination','contentment','confusion','awe','anger','amusement','affection'];
const out = [];
for (const part of [1, 2]) {
  const lines = fs.readFileSync(path.join(__dirname, '..', 'voiceover', `part${part}_elevenlabs.txt`), 'utf8').split(/\r?\n/);
  let chapter = '';
  for (const raw of lines) {
    const l = raw.trim();
    if (!l) { if (out.length) out[out.length - 1].pause = (out[out.length - 1].pause || 0) + 1; continue; }
    const m = l.match(/^\[([^\]]+)\]$/);
    if (m && !TAGS.includes(m[1])) { chapter = m[1]; continue; }
    const tags = (l.match(/\[([^\]]+)\]/g) || []).map(s => s.slice(1, -1));
    const text = l.replace(/\[[^\]]+\]\s*/g, '').trim();
    out.push({ part, chapter, text, tags });
  }
}
fs.mkdirSync(path.join(__dirname, '..', 'build'), { recursive: true });
fs.writeFileSync(path.join(__dirname, '..', 'build', 'script.js'), 'window.SCRIPT = ' + JSON.stringify(out) + ';\n');
const words = out.reduce((a, l) => a + l.text.split(/\s+/).filter(Boolean).length, 0);
console.log('lines', out.length, 'words', words, 'p1', out.filter(l => l.part === 1).length);
if (process.argv[2] === '--list') out.forEach((l, i) => console.log(i, l.chapter.slice(0, 6), '|', l.text));
