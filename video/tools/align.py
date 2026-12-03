"""Align the script to the voiceover.

Inputs : script/script.txt (one line per paragraph, [tags] allowed), whisper word timestamps
Outputs: data/timing.json  {words:[{w,n,s,e,line}], lines:[{s,e,w0,w1,text}], duration}
         data/envelope.json  loudness per 1/60 s (0..1) for lip-sync

    python3 tools/align.py ../script/script.txt data/whisper_words.json <wav16k> data
"""
import sys, re, json, difflib, wave
import numpy as np

ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split()

def say_int(n):
    if n < 20: return [ONES[n]]
    if n < 100: return [TENS[n // 10]] + ([ONES[n % 10]] if n % 10 else [])
    if n < 1000: return [ONES[n // 100], 'hundred'] + (['and'] + say_int(n % 100) if n % 100 else [])
    for div, name in ((10**12, 'trillion'), (10**9, 'billion'), (10**6, 'million'), (1000, 'thousand')):
        if n >= div:
            return say_int(n // div) + [name] + (say_int(n % div) if n % div else [])

def say_num(tok):
    """'1999' -> nineteen ninety nine, '$83' -> eighty three dollars, '34%' -> thirty four percent, '2.5' -> two point five"""
    m = re.fullmatch(r'(\$)?([\d,]+(?:\.\d+)?)(%|s)?', tok)
    if not m: return None
    cur, num, suf = m.groups()
    num = num.replace(',', '')
    if '.' in num:
        a, b = num.split('.')
        out = say_int(int(a)) + ['point'] + [ONES[int(c)] for c in b]
    else:
        n = int(num)
        if 1100 <= n <= 2099 and not cur and len(num) == 4 and n % 100 != 0 or (2000 < n < 2010 and False):
            hi, lo = divmod(n, 100)
            out = say_int(hi) + (['oh'] + say_int(lo) if lo < 10 else say_int(lo))
            if 2000 <= n < 2100: out = say_int(n)
        else:
            out = say_int(n)
    if suf == '%': out += ['percent']
    if suf == 's': out[-1] = out[-1] + 's'
    if cur: out += ['dollars']
    return out

def norm_tokens(word):
    w = word.lower().replace('’', "'").replace('—', ' ').replace('–', ' ')
    w = re.sub(r"[^\w$%.,' -]", ' ', w)
    out = []
    for piece in re.split(r'[\s-]+', w):
        piece = piece.strip(".,'")
        if not piece: continue
        nn = say_num(piece)
        if nn: out += nn; continue
        piece = re.sub(r"[^a-z0-9']", '', piece)
        if piece: out.append(piece.replace("'", ''))
    return out

def main(script_path, whisper_path, wav_path, out_dir):
    raw_lines = [l.rstrip('\n') for l in open(script_path, encoding='utf-8')]
    raw_lines = [l for l in raw_lines if l.strip()]
    words, lines = [], []
    for li, L in enumerate(raw_lines):
        text = re.sub(r'\[[^\]]*\]', ' ', L)
        text = re.sub(r'\s+', ' ', text).strip()
        w0 = len(words)
        for tok in text.split(' '):
            words.append(dict(w=tok, n=' '.join(norm_tokens(tok)), line=li))
        lines.append(dict(text=text, w0=w0, w1=len(words)))
    # script sub-tokens
    A, Aidx = [], []
    for i, w in enumerate(words):
        for t in w['n'].split():
            A.append(t); Aidx.append(i)
    # whisper sub-tokens with time spans split evenly
    ww = json.load(open(whisper_path))
    B, Bt = [], []
    for x in ww:
        toks = norm_tokens(x['w'])
        if not toks: continue
        d = (x['e'] - x['s']) / len(toks)
        for k, t in enumerate(toks):
            B.append(t); Bt.append((x['s'] + k * d, x['s'] + (k + 1) * d))
    sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
    times = [None] * len(words)
    matched = 0
    for a, b, n in sm.get_matching_blocks():
        for k in range(n):
            i = Aidx[a + k]; s, e = Bt[b + k]
            if times[i] is None: times[i] = [s, e]
            else: times[i] = [min(times[i][0], s), max(times[i][1], e)]
            matched += 1
    print(f'matched sub-tokens {matched}/{len(A)}  (whisper {len(B)})')
    # interpolate unmatched words by character weight
    i = 0
    total_end = Bt[-1][1] if Bt else 0
    while i < len(words):
        if times[i] is not None: i += 1; continue
        j = i
        while j < len(words) and times[j] is None: j += 1
        t0 = times[i - 1][1] if i > 0 else 0.0
        t1 = times[j][0] if j < len(words) else total_end
        wts = [max(1, len(words[k]['n'])) for k in range(i, j)]
        tot = sum(wts); acc = 0
        for k in range(i, j):
            s = t0 + (t1 - t0) * acc / tot; acc += wts[k - i]
            times[k] = [s, t0 + (t1 - t0) * acc / tot]
        i = j
    unmatched_runs = []
    for k, w in enumerate(words):
        w['s'], w['e'] = round(times[k][0], 3), round(times[k][1], 3)
    for L in lines:
        L['s'] = words[L['w0']]['s']; L['e'] = words[L['w1'] - 1]['e']
    # loudness envelope at 60 fps
    wv = wave.open(wav_path); sr = wv.getframerate()
    a = np.frombuffer(wv.readframes(wv.getnframes()), np.int16).astype(np.float32) / 32768
    hop = sr / 60.0
    n = int(len(a) / hop)
    rms = np.array([np.sqrt(np.mean(a[int(k * hop):int((k + 1) * hop) + 1] ** 2) + 1e-12) for k in range(n)])
    ref = np.percentile(rms, 95)
    env = np.clip(rms / ref, 0, 1)
    duration = len(a) / sr
    json.dump(dict(words=words, lines=lines, duration=round(duration, 3)), open(f'{out_dir}/timing.json', 'w'), ensure_ascii=False)
    json.dump([round(float(v), 2) for v in env], open(f'{out_dir}/envelope.json', 'w'))
    # report: per-line drift check (gaps between lines)
    for li, L in enumerate(lines):
        print(f'{li+1:3d} {L["s"]:7.2f}-{L["e"]:7.2f}  {L["text"][:70]}')
    print('duration', round(duration, 2))

if __name__ == '__main__':
    main(*sys.argv[1:5])
