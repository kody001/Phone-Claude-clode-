"""Align the punctuated script to whisper word timings -> js/data/words.js"""
import json, re, sys, difflib
script_path, trans_path, out_path = sys.argv[1:4]
txt = open(script_path).read()
toks = re.findall(r'\S+', txt)
para_starts = set()
idx = 0
for para in txt.split('\n\n'):
    n = len(re.findall(r'\S+', para))
    if n: para_starts.add(idx)
    idx += n
def norm(w): return re.sub(r"[^a-z0-9]", "", w.lower())
W = [w for s in json.load(open(trans_path)) for w in s['words']]
a = [norm(t) for t in toks]
b = [norm(w['w']) for w in W]
sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
times = [None] * len(toks)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == 'equal':
        for k in range(i2 - i1):
            times[i1 + k] = (W[j1 + k]['s'], W[j1 + k]['e'])
    elif tag == 'replace':
        s0, e0 = W[j1]['s'], W[j2 - 1]['e']
        n = i2 - i1
        for k in range(n):
            times[i1 + k] = (s0 + (e0 - s0) * k / n, s0 + (e0 - s0) * (k + 1) / n)
        print('replace', toks[i1:i2], [W[j]['w'] for j in range(j1, j2)])
    elif tag == 'delete':
        print('delete (script only)', toks[i1:i2])
    elif tag == 'insert':
        print('insert (audio only)', [W[j]['w'] for j in range(j1, j2)])
# fill gaps (delete blocks) by interpolation
for i in range(len(toks)):
    if times[i] is None:
        j = i
        while j < len(toks) and times[j] is None: j += 1
        prev = times[i - 1][1] if i > 0 else 0
        nxt = times[j][0] if j < len(toks) else prev + 0.3
        n = j - i
        for k in range(n):
            times[i + k] = (prev + (nxt - prev) * k / n, prev + (nxt - prev) * (k + 1) / n)
out = [[t, round(s, 3), round(e, 3), 1 if i in para_starts else 0] for i, (t, (s, e)) in enumerate(zip(toks, times))]
open(out_path, 'w').write('window.WORDS=' + json.dumps(out, separators=(',', ':')) + ';\n')
print(len(out), 'words')
