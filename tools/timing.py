# Align the script lines (build/script.js) to the real voiceover (word timestamps from faster-whisper in
# build/words1.json / words2.json) and write build/timing.js: per-line start/end + per-word times, in
# seconds on the final audio timeline (part 1, a short gap, part 2).
import json, re, sys, difflib, subprocess

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
GAP = 0.9   # silence between part 1 and part 2 (chapter break)
LEAD = 0.7  # ambience lead-in before the first word
TAIL = 2.5  # music/sfx tail after the last word

def dur(p):
    out = subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p])
    return float(out.strip())

def norm(w):
    return re.sub(r"[^a-z0-9']", '', w.lower().replace('’', "'"))

S = json.loads(open(f'{ROOT}/build/script.js').read().split('=', 1)[1].strip().rstrip(';'))
d1, d2 = dur(f'{ROOT}/voiceover/part1.mp3'), dur(f'{ROOT}/voiceover/part2.mp3')
off = {1: LEAD, 2: LEAD + d1 + GAP}
lines_out = [None] * len(S)
for part in (1, 2):
    W = json.load(open(f'{ROOT}/build/words{part}.json'))
    # whisper splits "2,000" into "2" ",000": merge pure-punctuation/number continuations
    T = []
    for s, e, w in W:
        w = w.strip()
        if T and re.match(r'^[,.]\d', w):
            T[-1] = [T[-1][0], e, T[-1][2] + w]
        else:
            T.append([s, e, w])
    idx = [i for i, l in enumerate(S) if l['part'] == part]
    sw = []  # script words: (line index, word)
    for i in idx:
        for w in S[i]['text'].split():
            sw.append((i, w))
    a = [norm(w) for _, w in sw]
    b = [norm(t[2]) for t in T]
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    times = [None] * len(a)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            times[blk.a + k] = (T[blk.b + k][0], T[blk.b + k][1])
    # interpolate unmatched words between anchors, proportional to character length
    n = len(a); k = 0
    while k < n:
        if times[k] is not None:
            k += 1; continue
        j = k
        while j < n and times[j] is None:
            j += 1
        t0 = times[k - 1][1] if k > 0 else (T[0][0] if T else 0)
        t1 = times[j][0] if j < n else T[-1][1]
        L = [max(1, len(a[q])) for q in range(k, j)]
        tot = sum(L); acc = 0
        for q in range(k, j):
            s = t0 + (t1 - t0) * acc / tot; acc += L[q - k]
            e = t0 + (t1 - t0) * acc / tot
            times[q] = (s, e)
        k = j
    matched = sum(1 for blk in sm.get_matching_blocks() for _ in range(blk.size))
    print(f'part {part}: script words {len(a)}, transcript words {len(b)}, matched {matched} ({matched / len(a) * 100:.1f}%)')
    for i in idx:
        ws = [times[q] for q in range(len(sw)) if sw[q][0] == i]
        lines_out[i] = {'s': round(ws[0][0] + off[part], 3), 'e': round(ws[-1][1] + off[part], 3),
                        'w': [[round(s + off[part], 3), round(e + off[part], 3)] for s, e in ws]}
total = LEAD + d1 + GAP + d2 + TAIL
# sanity: monotonic
for i in range(1, len(lines_out)):
    if lines_out[i]['s'] < lines_out[i - 1]['s']:
        print('WARN non-monotonic line', i, lines_out[i - 1]['s'], lines_out[i]['s'])
json.dump({'total': round(total, 3), 'd1': d1, 'd2': d2, 'gap': GAP, 'lead': LEAD, 'lines': lines_out}, open(f'{ROOT}/build/timing.json', 'w'))
open(f'{ROOT}/build/timing.js', 'w').write('window.TIMING = ' + json.dumps({'total': round(total, 3), 'lead': LEAD, 'part2': round(LEAD + d1 + GAP, 3), 'lines': lines_out}) + ';\n')
print('total', round(total, 2), 'lines', len(lines_out))
