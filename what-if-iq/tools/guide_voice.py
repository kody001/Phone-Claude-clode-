"""Temporary guide narration (Kokoro) so the animation can be timed before the ElevenLabs audio exists."""
import json, re, sys, numpy as np, soundfile as sf
from pathlib import Path
from kokoro_onnx import Kokoro
ROOT = Path(__file__).resolve().parent.parent
KD = Path(sys.argv[1])
L = json.load(open(ROOT / 'build' / 'lines.json'))
k = Kokoro(str(KD / 'kokoro-v1.0.onnx'), str(KD / 'voices-v1.0.bin'))
SR = 24000
def clean(t):
    t = re.sub(r'\b([A-Z]{2,})\b', lambda m: m.group(1) if m.group(1) in ('IQ',) else m.group(1).lower(), t)
    return t.replace('...', ',')
def trim(x, thr=0.01):
    idx = np.where(np.abs(x) > thr)[0]
    return x[max(0, idx[0]-int(0.01*SR)):idx[-1]+int(0.04*SR)] if len(idx) else x
out = [np.zeros(int(0.6*SR))]; t = 0.6; timing = []
for o in L:
    if o['id'] > 0 and re.match(r"(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday morning|Let's back up)", o['text']):
        out.append(np.zeros(int(0.7*SR))); t += 0.7
    a = trim(np.asarray(k.create(clean(o['text']), voice='am_michael', speed=1.0, lang='en-us')[0], dtype=np.float64))
    timing.append({'id': o['id'], 'start': round(t, 3), 'end': round(t + len(a)/SR, 3)})
    out.append(a); t += len(a)/SR
    gap = 0.62 if o['last_in_para'] else 0.22
    out.append(np.zeros(int(gap*SR))); t += gap
    print(o['id'], f"{timing[-1]['start']:.1f}", o['text'][:50], flush=True)
out.append(np.zeros(int(2.0*SR)))
y = np.concatenate(out); y = y / np.abs(y).max() * 0.89
sf.write(ROOT / 'build' / 'narration_guide.wav', y, SR)
json.dump({'source': 'guide', 'duration': len(y)/SR, 'lines': timing}, open(ROOT / 'build' / 'timing.json', 'w'), indent=1)
print('duration', len(y)/SR)
