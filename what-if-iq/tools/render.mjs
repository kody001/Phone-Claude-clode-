// Parallel render: node tools/render.mjs [workers] [chunkFrames] -> build/video_master.mp4 (no audio)
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { FPS } from '../src/engine.js';
import './node_host.mjs';
import { loadRuntime, ROOT } from '../src/timeline.js';
const workers = +(process.argv[2] || 4), CH = +(process.argv[3] || 1800);
const total = Math.ceil(loadRuntime().duration * FPS);
const dir = path.join(ROOT, 'build/chunks'); fs.mkdirSync(dir, { recursive: true });
const jobs = []; for (let f = 0, i = 0; f < total; f += CH, i++) jobs.push({ f0: f, f1: Math.min(total, f + CH), out: path.join(dir, `c${String(i).padStart(4, '0')}.mp4`) });
const todo = jobs.filter(j => !fs.existsSync(j.out));
console.log(`frames ${total}, chunks ${jobs.length}, todo ${todo.length}`);
const t0 = Date.now(); let done = jobs.length - todo.length;
async function worker() { while (todo.length) { const j = todo.shift(); await new Promise((res, rej) => { const p = spawn('node', [path.join(ROOT, 'tools/render_chunk.mjs'), j.f0, j.f1, j.out], { stdio: ['ignore', 'inherit', 'inherit'] }); p.on('close', c => c === 0 ? res() : rej(new Error('chunk failed ' + j.out))); }); done++; console.log(`[${done}/${jobs.length}] ${((Date.now() - t0) / 60000).toFixed(1)} min`); } }
await Promise.all(Array.from({ length: workers }, worker));
fs.writeFileSync(path.join(dir, 'list.txt'), jobs.map(j => `file '${j.out}'`).join('\n'));
await new Promise((res, rej) => { const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'), '-c', 'copy', path.join(ROOT, 'build/video_master.mp4')], { stdio: 'inherit' }); p.on('close', c => c === 0 ? res() : rej(new Error('concat failed'))); });
console.log('video_master.mp4 done', ((Date.now() - t0) / 60000).toFixed(1), 'min');
