"""Re-space the guide narration (pause lengths only) without re-synthesising, and rewrite timing.json."""
import json, re, sys, numpy as np, soundfile as sf
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
B = ROOT / 'build'
src = sys.argv[1] if len(sys.argv) > 1 else str(B / 'narration_guide_raw.wav')
y, SR = sf.read(src)
T = json.load(open(B / 'timing_raw.json'))
L = {l['id']: l for l in json.load(open(B / 'lines.json'))}
LEAD, LINE, PARA, SECT, TAIL = 1.2, 0.3, 0.9, 1.9, 5.0
SECT_RE = r"(Monday\.|Tuesday\.|Wednesday\.|Thursday\.|Friday\.|Saturday morning|Let's back up|Quick question|And that's how you end up)"
out = [np.zeros(int(LEAD * SR))]; t = LEAD; timing = []
for i, seg in enumerate(T['lines']):
    o = L[seg['id']]
    if i > 0 and re.match(SECT_RE, o['text']): out.append(np.zeros(int(SECT * SR))); t += SECT
    a = y[int(seg['start'] * SR):int(seg['end'] * SR)]
    timing.append({'id': seg['id'], 'start': round(t, 3), 'end': round(t + len(a) / SR, 3)})
    out.append(a); t += len(a) / SR
    gap = PARA if o['last_in_para'] else LINE
    out.append(np.zeros(int(gap * SR))); t += gap
out.append(np.zeros(int(TAIL * SR)))
z = np.concatenate(out)
sf.write(B / 'narration_guide.wav', z, SR)
json.dump({'source': 'guide', 'duration': len(z) / SR, 'lines': timing}, open(B / 'timing.json', 'w'), indent=1)
print('duration', len(z) / SR, (len(z) / SR) / 60)
