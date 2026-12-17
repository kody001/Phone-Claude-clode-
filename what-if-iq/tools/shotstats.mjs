import './node_host.mjs';
import { loadRuntime } from '../src/timeline.js';
const rt = loadRuntime(); const d = rt.shots.map((s, i) => [i, +(s.end - s.start).toFixed(2), s.start.toFixed(1)]);
console.log('shots', d.length, 'mean', (d.reduce((a, b) => a + b[1], 0) / d.length).toFixed(2));
console.log('long:', d.filter(x => x[1] > 6.5).map(x => x.join('/')).join('  '));
console.log('short:', d.filter(x => x[1] < 0.9).map(x => x.join('/')).join('  '));
console.log('cues', rt.cues().length, [...new Set(rt.cues().map(c => c.s))].length, 'unique sfx');
