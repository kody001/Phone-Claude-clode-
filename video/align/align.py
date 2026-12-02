"""Force-align the voiceover to the script with PocketSphinx; writes words.json (display words with start/end seconds)."""
import sys, json, time, wave
sys.path.insert(0, '.')
from textnorm import load_script
from pocketsphinx import Decoder

wav, script, out = sys.argv[1], sys.argv[2], sys.argv[3]
lines = load_script(script)
tokens = []  # (line_idx, word_idx, token)
for li, L in enumerate(lines):
    for wi, w in enumerate(L['words']):
        for t in w['tokens']:
            tokens.append((li, wi, t))
text = " ".join(t for _, _, t in tokens)

dec = Decoder(lm=None, bestpath=False, beam=1e-60, wbeam=1e-40, pbeam=1e-60)
dec.set_align_text(text)
t0 = time.time()
with wave.open(wav, 'rb') as w:
    data = w.readframes(w.getnframes())
dec.start_utt()
step = 16000 * 2  # 1 second of 16-bit mono
for i in range(0, len(data), step):
    dec.process_raw(data[i:i + step], no_search=False, full_utt=False)
dec.end_utt()
print('decode secs', round(time.time() - t0, 1))
segs = [(s.word, s.start_frame / 100.0, (s.end_frame + 1) / 100.0) for s in dec.seg()]
words_only = [s for s in segs if not s[0].startswith('<') and not s[0].startswith('[') and s[0] != '<sil>']
print('aligned words', len(words_only), 'expected tokens', len(tokens))
if len(words_only) != len(tokens):
    print('MISMATCH'); json.dump(segs, open(out + '.raw.json', 'w')); sys.exit(1)
# map back to display words
res = []
for (li, wi, tok), (w, s, e) in zip(tokens, words_only):
    key = (li, wi)
    if res and res[-1]['key'] == key:
        res[-1]['end'] = e
    else:
        res.append({'key': key, 'line': li, 'text': lines[li]['words'][wi]['text'], 'start': s, 'end': e})
for r in res: r.pop('key')
json.dump({'lines': [{'tag': L['tag'], 'text': L['text']} for L in lines], 'words': res}, open(out, 'w'), indent=0)
print('first', res[:3], 'last', res[-3:])
