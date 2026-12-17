// Node-side loader: shots + parsed script lines + narration timing -> Runtime
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Runtime } from './runtime.js';
import { SHOTS } from './shots/index.js';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export function loadRuntime() {
  const lines = JSON.parse(fs.readFileSync(path.join(ROOT, 'build/lines.json'), 'utf8'));
  const timing = JSON.parse(fs.readFileSync(path.join(ROOT, 'build/timing.json'), 'utf8'));
  return new Runtime(SHOTS, lines, timing);
}
export { ROOT };
