"""Write an .srt caption file from the aligned words (same chunking rules as the on-screen captions)."""
import json, re, sys
d = json.load(open(sys.argv[1])); W = d['words']; out = sys.argv[2]
chunks, cur = [], []
for w in W:
    txt = re.sub(r'[“”"…]', '', w['text'])
    if not txt: continue
    if cur:
        prev = cur[-1]; ln = sum(len(c['txt']) + 1 for c in cur)
        if len(cur) >= 6 or ln + len(txt) > 30 or re.search(r'[.?!…,;:]["”]?$', prev['raw']) or w['start'] - prev['end'] > 0.42 or w['line'] != prev['line']:
            chunks.append(cur); cur = []
    cur.append({'txt': txt, 'raw': w['text'], 'start': w['start'], 'end': w['end'], 'line': w['line']})
if cur: chunks.append(cur)
def ts(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f'{h:02}:{m:02}:{s:02},{ms:03}'
with open(out, 'w') as f:
    for i, c in enumerate(chunks):
        a = c[0]['start']; nxt = chunks[i + 1][0]['start'] if i + 1 < len(chunks) else c[-1]['end'] + 0.8
        b = min(nxt - 0.02, c[-1]['end'] + 0.6)
        f.write(f"{i+1}\n{ts(a)} --> {ts(b)}\n{' '.join(x['txt'] for x in c)}\n\n")
print(len(chunks), 'captions')
