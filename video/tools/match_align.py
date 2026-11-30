"""Anchor script words to ASR words, then forced-align each paragraph inside its anchored window."""
import json, sys, wave, os, difflib
from pocketsphinx import Decoder
tokens_path, asr_path, wav_path, dict_path, out_path = sys.argv[1:6]
toks = json.load(open(tokens_path)); asr = json.load(open(asr_path))
R = asr['words']; dur = asr['dur']
S = []  # (word, token_idx, para)
for ti, t in enumerate(toks):
    for s in t['spoken']: S.append([s, ti, t['para']])
norm = lambda w: w.replace("'", '')
sm = difflib.SequenceMatcher(None, [norm(s[0]) for s in S], [norm(r[0]) for r in R], autojunk=False)
anchor = {}
for blk in sm.get_matching_blocks():
    for k in range(blk.size):
        anchor[blk.a + k] = (R[blk.b + k][1], R[blk.b + k][2])
print('anchored', len(anchor), 'of', len(S))
w = wave.open(wav_path); sr = w.getframerate(); audio = w.readframes(w.getnframes())
times = [None] * len(S)
paras = sorted(set(s[2] for s in S))
ok = 0
for p in paras:
    idx = [i for i, s in enumerate(S) if s[2] == p]
    i0, i1 = idx[0], idx[-1]
    before = [anchor[i][1] for i in range(i0) if i in anchor]
    after = [anchor[i][0] for i in range(i1 + 1, len(S)) if i in anchor]
    a = max(before[-1] - 0.05, 0) if before else 0.0
    b = min(after[0] + 0.05, dur) if after else dur
    # if paragraph edge words are unanchored, the window may still be right; try, else shrink/expand
    done = False
    for (pa, pb) in [(a, b), (a - 0.3, b + 0.3)]:
        pa = max(pa, 0); pb = min(pb, dur)
        dec = Decoder(samprate=sr, dict=dict_path, bestpath=False, beam=1e-80, wbeam=1e-60, pbeam=1e-80)
        dec.set_align_text(' '.join(S[i][0] for i in idx))
        seg = audio[int(pa * sr) * 2:int(pb * sr) * 2]
        dec.start_utt(); dec.process_raw(seg, full_utt=True); dec.end_utt()
        try:
            segs = [(x.word, pa + x.start_frame / 100, pa + (x.end_frame + 1) / 100) for x in dec.seg()]
        except TypeError:
            continue
        ws = [x for x in segs if not x[0].startswith('<') and x[0] != '(NULL)' and not x[0].startswith('[')]
        if len(ws) == len(idx):
            for i, x in zip(idx, ws): times[i] = (round(x[1], 3), round(x[2], 3))
            done = True; ok += 1; break
    if not done:
        print('para', p, 'fallback to anchors', a, b)
# fill gaps by anchors / interpolation
for i in range(len(S)):
    if times[i] is None and i in anchor: times[i] = anchor[i]
known = [i for i in range(len(S)) if times[i] is not None]
for i in range(len(S)):
    if times[i] is None:
        lo = max([k for k in known if k < i], default=None); hi = min([k for k in known if k > i], default=None)
        t0 = times[lo][1] if lo is not None else 0; t1 = times[hi][0] if hi is not None else dur
        n = (hi if hi is not None else len(S)) - (lo if lo is not None else -1)
        k = i - (lo if lo is not None else -1)
        times[i] = (t0 + (t1 - t0) * (k - 1) / n, t0 + (t1 - t0) * k / n)
print('paragraphs force-aligned', ok, 'of', len(paras))
# collapse to display tokens
out = []
for ti, t in enumerate(toks):
    ts = [times[i] for i, s in enumerate(S) if s[1] == ti]
    out.append(dict(w=t['display'], s=round(ts[0][0], 3), e=round(ts[-1][1], 3), p=t['para'], emph=t['emph']))
json.dump(dict(dur=dur, words=out), open(out_path, 'w'), indent=0)
print('last word', out[-1])
