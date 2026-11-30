"""Turn the script into (display token -> spoken words) for alignment + captions."""
import re, json, sys
from num2words import num2words

YEARS = {"1999": "nineteen ninety nine", "2001": "two thousand one", "2002": "two thousand two",
         "2008": "two thousand eight", "2025": "twenty twenty five"}
LETTERS = {"S&P": "s and p", "IPO": "i p o", "SEC": "s e c", "KKR": "k k r", "AI": "a i",
           "OpenAI": "open a i", "OpenAI's": "open a i's", "CEO": "c e o"}
SCALES = {"billion", "trillion", "million"}

def n2w(x):
    s = num2words(x)
    s = s.replace("-", " ").replace(",", "")
    s = re.sub(r"\band\b ", "", s)  # US style: "one hundred fifteen"
    return s

def money(tok):
    v = tok.lstrip("$")
    if "." in v:
        d, c = v.split(".")
        if len(c) == 2:  # price like $150.49
            out = n2w(int(d)) + " dollars"
            if int(c):
                out += " and " + n2w(int(c)) + " cents"
            return out, False
        return n2w(float(v)), True
    return n2w(int(v)), True

def spoken(tok, nxt):
    """Return (spoken string, carry_dollars) for a display token."""
    core = re.sub(r"^[\"'(]+|[\"'),.?!:;…]+$", "", tok).replace("...", "").strip(".")
    if not core:
        return "", False
    if core in LETTERS:
        return LETTERS[core], False
    if core.startswith("$"):
        words, wants_scale = money(core)
        nxt_core = re.sub(r"[^a-zA-Z]", "", nxt or "").lower()
        if wants_scale and nxt_core in SCALES:
            return words, True  # next token says "billion dollars"
        return (words + ("" if "dollars" in words else " dollars")), False
    if core.endswith("%"):
        v = core[:-1]
        return n2w(float(v) if "." in v else int(v)) + " percent", False
    if core in YEARS:
        return YEARS[core], False
    m = re.fullmatch(r"(\d+)(st|nd|rd|th)(-.*)?", core)
    if m:
        w = num2words(int(m.group(1)), to="ordinal").replace("-", " ")
        rest = (m.group(3) or "").replace("-", " ")
        return (w + rest).lower(), False
    if re.fullmatch(r"\d+", core):
        return n2w(int(core)), False
    parts = re.split(r"[-–—/]", core)
    out = []
    for p in parts:
        p = p.strip("'\"")
        if p in LETTERS:
            out.append(LETTERS[p])
        elif p:
            out.append(p.lower())
    return " ".join(out), False

def build(script_path):
    lines = []
    for raw in open(script_path, encoding="utf-8"):
        raw = raw.strip()
        if not raw:
            continue
        tags = re.findall(r"\[([^\]]+)\]", raw)
        text = re.sub(r"\[[^\]]*\]\s*", "", raw).strip()
        lines.append({"tags": tags, "text": text})
    tokens = []  # display tokens
    for li, L in enumerate(lines):
        toks = L["text"].split()
        carry = False
        for i, t in enumerate(toks):
            nxt = toks[i + 1] if i + 1 < len(toks) else None
            sp, c = spoken(t, nxt)
            if carry and re.sub(r"[^a-z]", "", t.lower()) in SCALES:
                sp = sp + " dollars"
            carry = c
            words = [w for w in re.sub(r"[^a-z' ]", " ", sp.lower()).split() if w.strip("'")]
            tokens.append({"line": li, "text": t, "spoken": words})
    return lines, tokens

if __name__ == "__main__":
    lines, tokens = build(sys.argv[1])
    json.dump({"lines": lines, "tokens": tokens}, open(sys.argv[2], "w"), indent=0)
    print(len(lines), "lines", len(tokens), "tokens", sum(len(t["spoken"]) for t in tokens), "spoken words")
