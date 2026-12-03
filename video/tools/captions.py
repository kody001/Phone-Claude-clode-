"""Build burned-in caption chunks (+ an .srt) from data/timing.json.
Spoken numbers are shown as figures ("eighty-three dollars" -> "$83", "thirty-four percent" -> "34%").
    python3 tools/captions.py data/timing.json data/captions.json out/captions.srt
"""
import sys, re, json

UNITS = {w: i for i, w in enumerate('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split())}
TENS = {w: 10 * i for i, w in enumerate('_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()) if w != '_'}
SCALES = {'thousand': 1e3, 'million': 1e6, 'billion': 1e9, 'trillion': 1e12}
NUMW = set(UNITS) | set(TENS) | {'hundred'} | set(SCALES)

def core(w):
    return re.sub(r"^[^\w$]+|[^\w%]+$", '', w)

def parts(w):
    c = core(w).lower()
    return [p for p in c.split('-') if p]

def is_num_word(w):
    p = parts(w)
    return bool(p) and all(x in NUMW for x in p)

def parse(seq):
    """seq: list of lowercase number words (may include 'a', 'and', 'point', 'half') -> (value, scale_word)"""
    total, cur, dec, in_dec, scale_word = 0.0, 0.0, '', False, None
    i = 0
    while i < len(seq):
        x = seq[i]
        if x == 'point': in_dec = True
        elif x == 'and' and i + 2 < len(seq) and seq[i + 1] == 'a' and seq[i + 2] == 'half': cur += 0.5; i += 2
        elif x in ('and', 'a'):
            if x == 'a': cur = cur or 1
        elif in_dec and x in UNITS: dec += str(UNITS[x])
        elif x in UNITS: cur += UNITS[x]
        elif x in TENS: cur += TENS[x]
        elif x == 'hundred': cur = (cur or 1) * 100
        elif x in SCALES:
            if dec: cur = float(f'{int(cur)}.{dec}'); dec = ''; in_dec = False
            total += (cur or 1) * SCALES[x]; cur = 0; scale_word = x
        i += 1
    if dec: cur = float(f'{int(cur)}.{dec}')
    return total + cur, scale_word

def fmt_num(v):
    if abs(v - round(v)) < 1e-9: return f'{int(round(v)):,}'
    return f'{v:.2f}'.rstrip('0').rstrip('.')

def build_tokens(words):
    out, i, n = [], 0, len(words)
    while i < n:
        w = words[i]['w']
        lw = core(w).lower()
        starts = is_num_word(w) or (lw == 'a' and i + 1 < n and parts(words[i + 1]['w'])[:1] and parts(words[i + 1]['w'])[0] in ('hundred', 'thousand', 'million', 'billion', 'trillion'))
        if not starts:
            out.append(dict(t=w, s=words[i]['s'], e=words[i]['e'], em=is_caps(w))); i += 1; continue
        # collect a run of number words; stop at sentence punctuation inside a word
        j, seq, caps, scale_src = i, [], False, None
        while j < n:
            ww = words[j]['w']; lc = core(ww).lower()
            if is_num_word(ww) or (lc == 'a' and j + 1 < n and (is_num_word(words[j + 1]['w']) or core(words[j + 1]['w']).lower() == 'half')) \
               or (lc == 'and' and seq and j + 1 < n and ((seq[-1] in ('hundred', 'thousand', 'million', 'billion') and is_num_word(words[j + 1]['w'])) or (core(words[j + 1]['w']).lower() == 'a' and j + 2 < n and core(words[j + 2]['w']).lower() == 'half'))) \
               or (lc == 'half' and seq and seq[-1] == 'a') or (lc == 'point' and seq and j + 1 < n and is_num_word(words[j + 1]['w'])):
                for p in (parts(ww) or [lc]): seq.append(p)
                caps = caps or is_caps(ww)
                if any(p in SCALES for p in parts(ww)): scale_src = core(ww)
                j += 1
                if re.search(r'[.?!,]$|\.\.\.$', ww): break
            else: break
        # drop a dangling trailing 'and'/'a'
        while seq and seq[-1] in ('and', 'a') and j - 1 > i: seq.pop(); j -= 1
        val, scale = parse(seq)
        last_raw = words[j - 1]['w']
        trail = re.search(r'[^\w%]*$', last_raw).group(0)
        nxt = core(words[j]['w']).lower() if j < n else ''
        unit_pct = nxt == 'percent'
        unit_usd = nxt in ('dollars', 'dollar')
        before_to = nxt == 'to' and j + 1 < n and is_num_word(words[j + 1]['w'])
        small = val < 10 and not (unit_pct or unit_usd or scale or before_to)
        if small or (len(seq) == 1 and seq[0] in ('a',)):
            for k in range(i, j): out.append(dict(t=words[k]['w'], s=words[k]['s'], e=words[k]['e'], em=is_caps(words[k]['w'])))
            i = j; continue
        if scale == 'thousand' and val == int(val):
            txt = fmt_num(val)
        elif scale:
            mant = val / SCALES[scale]
            txt = fmt_num(mant) + ' ' + (scale_src if scale_src and scale_src.isupper() else scale)
        else:
            txt = fmt_num(val)
        e_idx = j - 1
        if unit_pct:
            txt += '%'; e_idx = j; trail = re.search(r'[^\w%]*$', words[j]['w']).group(0); j += 1
        elif unit_usd:
            txt = '$' + txt; e_idx = j; trail = re.search(r'[^\w%]*$', words[j]['w']).group(0); j += 1
            # "$19 and sixty-nine cents" -> "$19.69"
            if j + 2 < n and core(words[j]['w']).lower() == 'and' and is_num_word(words[j + 1]['w']) and core(words[j + 2]['w']).lower() == 'cents':
                c, _ = parse(parts(words[j + 1]['w']))
                txt = f'{txt}.{int(c):02d}'; e_idx = j + 2; trail = re.search(r'[^\w%]*$', words[j + 2]['w']).group(0); j += 3
        lead = re.match(r'^[^\w$]*', words[i]['w']).group(0)
        out.append(dict(t=lead + txt + trail, s=words[i]['s'], e=words[e_idx]['e'], em=caps, num=True))
        i = j
    # "$70 to $78": a bare number right before "to $N" gets the dollar sign too
    for k in range(len(out) - 2):
        if out[k].get('num') and out[k + 1]['t'] == 'to' and out[k + 2]['t'].startswith('$') and not out[k]['t'].startswith('$'):
            out[k]['t'] = '$' + out[k]['t']
    return out

def is_caps(w):
    c = re.sub(r'[^A-Za-z]', '', w)
    return len(c) >= 2 and c.isupper() and c not in ('US', 'IPO', 'IPOS', 'AI', 'SEC', 'CEO', 'CEOS', 'VA', 'OK') and not re.match(r'^(IPOs|CEOs)$', core(w))

MAXC = 34
WEAK = {'the', 'a', 'an', 'to', 'of', 'and', 'or', 'for', 'in', 'on', 'at', 'by', 'with', 'from', 'that', 'is', 'was', 'your', 'their', 'its', 'his', 'my', 'our', 'than', 'as', 'but', 'so', 'if', 'who', 'what'}

def tlen(c): return len(' '.join(x['t'] for x in c))

def split_long(c):
    """split a token list into balanced pieces <= MAXC chars, avoiding breaks after weak words"""
    if tlen(c) <= MAXC or len(c) < 2: return [c]
    best, bk = None, None
    for k in range(1, len(c)):
        a, b = c[:k], c[k:]
        cost = abs(tlen(a) - tlen(b)) + (25 if re.sub(r'[^a-z]', '', a[-1]['t'].lower()) in WEAK else 0) + (40 if len(b) == 1 or len(a) == 1 else 0)
        if best is None or cost < best: best, bk = cost, k
    return split_long(c[:bk]) + split_long(c[bk:])

def chunks(tokens, lines_of):
    # sentences (never across script lines)
    sents, cur = [], []
    for k, tk in enumerate(tokens):
        if cur and lines_of[k] != lines_of[k - 1]: sents.append(cur); cur = []
        cur.append(tk)
        if re.search(r'([.?!])["”]?$', tk['t']) and not tk['t'].endswith('...'): sents.append(cur); cur = []
    if cur: sents.append(cur)
    res = []
    for sn in sents:
        if tlen(sn) <= MAXC: res.append(sn); continue
        # phrases at commas / ellipses
        phr, cur = [], []
        for tk in sn:
            cur.append(tk)
            if re.search(r'(,|;|:|\.\.\.|—)["”]?$', tk['t']): phr.append(cur); cur = []
        if cur: phr.append(cur)
        merged = []
        for ph in phr:
            if merged and tlen(merged[-1] + ph) <= MAXC and not merged[-1][-1]['t'].endswith('...'): merged[-1] = merged[-1] + ph
            else: merged.append(ph)
        for m in merged: res += split_long(m)
    return res

def srt_time(x):
    h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f'{h:02d}:{m:02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}'.replace(',1000', ',999')

def main(timing_path, out_json, out_srt):
    tm = json.load(open(timing_path))
    words = tm['words']
    toks, line_of = [], []
    for L in tm['lines']:
        tk = build_tokens(words[L['w0']:L['w1']])
        li = words[L['w0']]['line']
        toks += tk; line_of += [li] * len(tk)
    ch = chunks(toks, line_of)
    out = []
    for i, c in enumerate(ch):
        s, e = c[0]['s'], c[-1]['e']
        nxt = ch[i + 1][0]['s'] if i + 1 < len(ch) else e + 1
        e2 = nxt if nxt - e < 0.9 else e + 0.45
        out.append(dict(s=round(s - 0.05, 3), e=round(e2, 3), toks=[dict(t=x['t'], s=x['s'], e=x['e'], em=bool(x['em'])) for x in c]))
    json.dump(out, open(out_json, 'w'), ensure_ascii=False)
    with open(out_srt, 'w', encoding='utf-8') as f:
        for i, c in enumerate(out):
            f.write(f"{i + 1}\n{srt_time(max(0, c['s']))} --> {srt_time(c['e'])}\n{' '.join(x['t'] for x in c['toks'])}\n\n")
    print('chunks', len(out))

if __name__ == '__main__':
    main(*sys.argv[1:4])
