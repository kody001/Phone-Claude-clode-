"""Turn script.txt into display words (for captions) and, for each, the dictionary tokens PocketSphinx aligns."""
import re

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
ORD = {"one": "first", "two": "second", "three": "third", "five": "fifth", "eight": "eighth", "nine": "ninth", "twelve": "twelfth"}

def num_words(n):
    if n < 20: return [ONES[n]]
    if n < 100: return [TENS[n // 10]] + ([ONES[n % 10]] if n % 10 else [])
    if n < 1000:
        return [ONES[n // 100], "hundred"] + (num_words(n % 100) if n % 100 else [])
    if n < 1_000_000:
        return num_words(n // 1000) + ["thousand"] + (num_words(n % 1000) if n % 1000 else [])
    return [str(n)]

def year_words(n):
    if 2000 <= n <= 2009: return ["two", "thousand"] + ([ONES[n % 10]] if n % 10 else [])
    return num_words(n // 100) + num_words(n % 100)

def ordinal_words(n):
    w = num_words(n); last = w[-1]
    if last in ORD: w[-1] = ORD[last]
    elif last.endswith("y"): w[-1] = last[:-1] + "ieth"
    else: w[-1] = last + "th"
    return w

# Spoken forms for words PocketSphinx's dictionary lacks (approximate sounds are enough for timing).
SPOKEN = {
    "linwei": ["lin", "way"], "rongshu": ["rong", "shoe"], "lianzhi": ["lian", "jee"], "zhisuan": ["jee", "swan"],
    "chhabria": ["shah", "bree", "uh"], "rozhavsky": ["rose", "have", "ski"], "figliuzzi": ["fig", "lee", "ooh", "zee"],
    "fondo": ["fond", "oh"], "selman": ["sell", "man"], "miracleplus": ["miracle", "plus"], "smartnic": ["smart", "nick"],
    "tpu": ["t", "p", "u"], "gpu": ["g", "p", "u"], "cto": ["c", "t", "o"], "ceo": ["c", "e", "o"], "fbi": ["f", "b", "i"],
    "ai": ["a", "i"], "pdf": ["p", "d", "f"], "nbc": ["n", "b", "c"], "us": ["u", "s"], "u.s.": ["u", "s"],
    "googler": ["google", "er"], "gmail": ["g", "mail"], "macbook": ["mac", "book"], "nvidia": ["in", "video"],
    "eisenberg": ["eisen", "berg"], "garland": ["garland"], "combinator": ["combine", "a", "tor"], "ding's": ["dings"],
    "ten-thousand-card": ["ten", "thousand", "card"], "8-year-old": ["eight", "year", "old"],
    "one-way": ["one", "way"], "grown-up": ["grown", "up"], "do-over": ["do", "over"], "full-time": ["full", "time"],
    "google-issued": ["google", "issued"], "government-sponsored": ["government", "sponsored"],
    "ai-related": ["a", "i", "related"], "eleven-day": ["eleven", "day"], "ex-google": ["ex", "google"],
    "ex-googler": ["ex", "google", "er"], "hoc": ["hock"],
}

def spoken_tokens(word, prev_word=""):
    w = word.lower().strip(".,!?;:\"'()…“”‘’")
    w = w.replace("’", "'")
    if not w: return []
    if w in SPOKEN: return SPOKEN[w]
    m = re.fullmatch(r"(\d+)(st|nd|rd|th)", w)
    if m: return ordinal_words(int(m.group(1)))
    if re.fullmatch(r"\d+", w):
        n = int(w)
        if 1900 <= n <= 2099: return year_words(n)
        return num_words(n)
    if "-" in w:
        out = []
        for part in w.split("-"): out += spoken_tokens(part)
        return out
    return [re.sub(r"[^a-z']", "", w)]

def load_script(path):
    """Returns list of lines; each line = {tag, words:[{text, tokens}]}."""
    lines = []
    for raw in open(path, encoding="utf-8"):
        raw = raw.strip()
        if not raw: continue
        tags = re.findall(r"\[([^\]]+)\]", raw)
        text = re.sub(r"\[[^\]]+\]\s*", "", raw)
        text = text.replace("...", "… ").replace("…", "… ")
        words = []
        for tok in text.split():
            if tok == "…": continue
            toks = spoken_tokens(tok)
            if toks: words.append({"text": tok, "tokens": toks})
        lines.append({"tag": tags[0] if tags else None, "text": text, "words": words})
    return lines
