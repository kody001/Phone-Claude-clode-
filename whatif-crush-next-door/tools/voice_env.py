"""Voice loudness envelope (100 Hz, 0..99) for lip sync -> js/data/env.js"""
import sys, numpy as np, subprocess
src, out = sys.argv[1:3]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout
a = np.frombuffer(raw, dtype=np.float32)
hop = 160
n = len(a) // hop
rms = np.sqrt(np.mean(a[:n * hop].reshape(n, hop) ** 2, axis=1))
db = 20 * np.log10(rms + 1e-6)
lo, hi = np.percentile(db, 20), np.percentile(db, 99)
v = np.clip((db - lo) / (hi - lo), 0, 1)
v = np.convolve(v, np.ones(3) / 3, mode='same')
q = (v * 99).astype(int)
open(out, 'w').write('window.ENV=[' + ','.join(map(str, q)) + '];\n')
print(n, 'frames', len(a) / 16000, 's')
