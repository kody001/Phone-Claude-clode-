"""Align the script (lines/words) to the whisper word timestamps of the voiceover."""
import json, re, difflib, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NUM = {'zero': 0, 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8,
       'nine': 9, 'ten': 10, 'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15,
       'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19, 'twenty': 20, 'thirty': 30,
       'forty': 40, 'fifty': 50, 'sixty': 60, 'seventy': 70, 'eighty': 80, 'ninety': 90}


def norm(w):
    w = w.lower().replace('’', "'")
    w = re.sub(r'[^a-z0-9\']', '', w)
    w = w.strip("'")
    if w in NUM:
        return str(NUM[w])
    return w


lines = [l.strip() for l in open(f'{ROOT}/script.txt') if l.strip()]
asr = json.load(open(f'{ROOT}/build/words.json'))
A = [norm(w['w']) for w in asr]

S = []  # (line, idx_in_line, display, key)
for li, line in enumerate(lines):
    for wi, tok in enumerate(line.split()):
        S.append([li, wi, tok, norm(tok)])
K = [s[3] for s in S]

sm = difflib.SequenceMatcher(None, K, A, autojunk=False)
times = [None] * len(S)
for a, b, n in sm.get_matching_blocks():
    for k in range(n):
        times[a + k] = (asr[b + k]['s'], asr[b + k]['e'])
matched = sum(t is not None for t in times)
print(f'matched {matched}/{len(S)} script words')

# fill gaps: spread unmatched words between neighbours, using the asr words in between when possible
i = 0
while i < len(S):
    if times[i] is not None:
        i += 1
        continue
    j = i
    while j < len(S) and times[j] is None:
        j += 1
    t0 = times[i - 1][1] if i > 0 else 0.0
    t1 = times[j][0] if j < len(S) else asr[-1]['e']
    n = j - i
    span = max(t1 - t0, 0.05 * n)
    for k in range(n):
        times[i + k] = (t0 + span * k / n, t0 + span * (k + 1) / n)
    i = j

out = []
for li, line in enumerate(lines):
    ws = [(s, t) for s, t in zip(S, times) if s[0] == li]
    out.append({'i': li, 'text': line, 's': round(ws[0][1][0], 3), 'e': round(ws[-1][1][1], 3),
                'words': [{'w': s[2], 's': round(t[0], 3), 'e': round(t[1], 3)} for s, t in ws]})
# sanity: monotonic
for a, b in zip(out, out[1:]):
    if b['s'] < a['s']:
        print('non-monotonic at', a['i'], a['text'][:40], '|', b['text'][:40])
json.dump(out, open(f'{ROOT}/build/lines.json', 'w'))
print('lines', len(out), 'end', out[-1]['e'])
for l in out[::40]:
    print(f"{l['s']:7.2f}-{l['e']:7.2f} {l['text'][:70]}")
