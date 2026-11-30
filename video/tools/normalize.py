"""Turn the voiceover script into display tokens + spoken words for forced alignment."""
import re, json, sys
from num2words import num2words

SCALES = {'million','billion','trillion'}
LETTERS = {'AT&T':'a t and t','U.S.':'u s','FT':'f t','CFO':'c f o','CNBC':'c n b c','IPO':'i p o',
           'HSBC':'h s b c','ING':'i n g','TD':'t d','AI':'a i','X':'ex','OpenAI':'open a i',
           'OpenAI\'s':'open a i\'s','CoreWeave':'core weave','CoreWeave\'s':'core weave\'s',
           'SoftBank':'soft bank','SoftBank\'s':'soft bank\'s','PIMCO':'pim co','PIMCO,':'pim co',
           'Stargate':'star gate','Pokémon':'pokemon'}

def n2w(x):
    s = num2words(x).replace('-', ' ').replace(',', '').replace(' and ', ' ')
    return s

def year(y):
    return num2words(y, to='year').replace('-', ' ').replace(',', '').replace(' and ', ' ')

def num_words(tok, next_tok=None):
    """tok is the bare numeric core e.g. '$1.4', '121%', '2025', '8.65%', '6th'"""
    dollar = tok.startswith('$'); t = tok.lstrip('$')
    pct = t.endswith('%'); t = t.rstrip('%')
    m = re.fullmatch(r'(\d+)(st|nd|rd|th)', t)
    if m:
        return num2words(int(m.group(1)), to='ordinal').replace('-', ' ').split()
    if '.' in t:
        a, b = t.split('.')
        words = n2w(int(a)).split() + ['point'] + [n2w(int(d)) for d in b]
    else:
        v = int(t)
        if not dollar and not pct and 1990 <= v <= 2099:
            words = year(v).split()
        else:
            words = n2w(v).split()
    if pct: words += ['percent']
    if dollar and not (next_tok and next_tok.lower().strip('.,?!') in SCALES):
        words += ['dollars']
    return words

def tokenize(text):
    out = []  # list of dict(display, spoken[list], para, emph)
    paras = [p for p in text.split('\n') if p.strip()]
    for pi, p in enumerate(paras):
        p = re.sub(r'\[[^\]]+\]', ' ', p)
        raw = p.split()
        for i, tok in enumerate(raw):
            if tok in ('...',):
                continue
            nxt = raw[i+1] if i + 1 < len(raw) else None
            prev = out[-1] if out else None
            core = tok.strip('"“”.,?!:;…')
            core = core.replace('...', '')
            key = tok.strip('"“”,.?!:;')
            if key.endswith('...'): key = key[:-3]
            if key in LETTERS:
                spoken = LETTERS[key].split()
            elif re.search(r'\d', core):
                c = core.strip("'")
                if c.endswith("'s"): c = c[:-2]
                spoken = []
                for part in re.split(r'-', c):
                    if re.search(r'\d', part): spoken += num_words(part, nxt)
                    elif part: spoken += [part.lower()]
            else:
                w = re.sub(r"[^A-Za-z'\-]", '', core.replace('é', 'e')).lower().strip("'")
                spoken = [x for x in w.replace('-', ' ').split() if x]
            # scale words after a $ amount get 'dollars'
            if core.lower() in SCALES and prev and prev['display'].lstrip('"').startswith('$'):
                spoken = spoken + ['dollars']
            if not spoken: continue
            emph = core.isupper() and len(re.sub(r'[^A-Z]', '', core)) >= 2 and key not in LETTERS and not re.search(r'\d', core)
            out.append(dict(display=tok.replace('...', '…'), spoken=spoken, para=pi, emph=emph))
    return out

if __name__ == '__main__':
    toks = tokenize(open(sys.argv[1]).read())
    json.dump(toks, open(sys.argv[2], 'w'), indent=0)
    print(len(toks), 'tokens;', sum(len(t['spoken']) for t in toks), 'spoken words')
