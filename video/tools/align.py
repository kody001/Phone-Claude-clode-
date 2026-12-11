"""Align script words to Whisper timings -> data/words.json, data/lines.json"""
import json, re
from difflib import SequenceMatcher
norm = lambda w: re.sub(r'[^a-z0-9]+', '', w.lower().replace('$', '').replace(',', ''))
lines = [l.strip() for l in open('script.txt', encoding='utf8').read().split('\n') if l.strip()]
heard = json.load(open('data/heard.json'))
sw = []  # (word, line)
for i, l in enumerate(lines):
    for w in l.split():
        if norm(w): sw.append((w, i))
def expand(h):  # whisper may write numbers as digits
    return norm(h)
a = [norm(w) for w, _ in sw]; b = [expand(h[0]) for h in heard]
times = [None] * len(a)
for blk in SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
    for k in range(blk.size): times[blk.a + k] = (heard[blk.b + k][1], heard[blk.b + k][2])
matched = sum(t is not None for t in times)
i = 0
while i < len(a):
    if times[i] is not None: i += 1; continue
    j = i
    while j < len(a) and times[j] is None: j += 1
    lo = times[i - 1][1] if i > 0 else 0; hi = times[j][0] if j < len(a) else heard[-1][2]
    if hi <= lo: hi = lo + 0.05 * (j - i)
    L = [max(1, len(a[k])) for k in range(i, j)]; tot = sum(L); c = lo
    for k, l in zip(range(i, j), L): d = (hi - lo) * l / tot; times[k] = (c, c + d * 0.9); c += d
    i = j
words = [{'w': w, 'line': li, 's': round(t[0], 3), 'e': round(t[1], 3)} for (w, li), t in zip(sw, times)]
L = []
for i, l in enumerate(lines):
    ws = [w for w in words if w['line'] == i]
    L.append({'i': i, 'text': l, 's': ws[0]['s'], 'e': ws[-1]['e']})
json.dump(words, open('data/words.json', 'w'))
json.dump(L, open('data/lines.json', 'w'), indent=0)
open('data/lines.txt', 'w').write('\n'.join(f"{x['i']:4d} {x['s']:8.2f} {x['e']:8.2f}  {x['text']}" for x in L))
print('script words', len(a), 'matched', matched, 'lines', len(L))
