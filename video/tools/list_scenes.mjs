import fs from 'fs';
import { buildTimeline } from '../src/scenes.js';
const d = JSON.parse(fs.readFileSync('data/words.json'));
const tl = buildTimeline(d.words, d.dur);
const short = [], long = [];
tl.scenes.forEach((s, i) => { const dd = s.end - s.start; if (dd < 2.2) short.push(`${i} @${s.start.toFixed(1)} ${dd.toFixed(1)}s`); if (dd > 14) long.push(`${i} @${s.start.toFixed(1)} ${dd.toFixed(1)}s`); });
console.log('scenes', tl.scenes.length, 'avg', (d.dur / tl.scenes.length).toFixed(1) + 's');
console.log('short:', short.join(' | ')); console.log('long:', long.join(' | '));
