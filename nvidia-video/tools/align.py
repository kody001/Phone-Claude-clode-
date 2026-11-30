"""Forced-align the script words to the voiceover with pocketsphinx (bundled en-us model)."""
import json, sys, wave, time
from pocketsphinx import Decoder

CUSTOM = {
    "anthropic": "AE N TH R AA P IH K", "backstops": "B AE K S T AA P S", "broadcom": "B R AO D K AA M",
    "cembalest": "S EH M B AH L EH S T", "coreweave": "K AO R W IY V", "deepseek": "D IY P S IY K",
    "jpmorgan's": "JH EY P IY M AO R G AH N Z", "lucent's": "L UW S AH N T S", "nebius": "N EH B IY AH S",
    "neocloud": "N IY OW K L AW D", "neoclouds": "N IY OW K L AW D Z", "nvidia's": "EH N V IH D IY AH Z",
    "relegation": "R EH L AH G EY SH AH N", "winstar": "W IH N S T AA R", "winstar's": "W IH N S T AA R Z",
}

def main(wav_path, tokens_path, out_path):
    d = json.load(open(tokens_path))
    words, owner = [], []
    for ti, t in enumerate(d["tokens"]):
        for w in t["spoken"]:
            words.append(w); owner.append(ti)
    with wave.open(wav_path) as wf:
        sr = wf.getframerate(); audio = wf.readframes(wf.getnframes())
    dec = Decoder(samprate=sr, beam=1e-80, wbeam=1e-60, pbeam=1e-80, lw=1.0)
    for w, ph in CUSTOM.items():
        dec.add_word(w, ph, True)
    t0 = time.time()
    dec.set_align_text(" ".join(words))
    dec.start_utt(); dec.process_raw(audio, full_utt=True); dec.end_utt()
    segs = [(s.word, s.start_frame / 100.0, (s.end_frame + 1) / 100.0) for s in dec.seg()]
    print("aligned in %.1fs, %d segs" % (time.time() - t0, len(segs)), file=sys.stderr)
    segs = [s for s in segs if s[0] not in ("<s>", "</s>", "<sil>", "[NOISE]") and not s[0].startswith("+")]
    print("word segs", len(segs), "expected", len(words), file=sys.stderr)
    if len(segs) != len(words):
        raise SystemExit("mismatch")
    tok_times = {}
    for (w, s, e), ti in zip(segs, owner):
        a = tok_times.setdefault(ti, [s, e]); a[0] = min(a[0], s); a[1] = max(a[1], e)
    out = []
    for ti, t in enumerate(d["tokens"]):
        s, e = tok_times.get(ti, (None, None))
        out.append({"line": t["line"], "text": t["text"], "start": s, "end": e})
    # fill tokens with no spoken words (e.g. "...")
    for i, o in enumerate(out):
        if o["start"] is None:
            prev = next((out[j]["end"] for j in range(i - 1, -1, -1) if out[j]["end"] is not None), 0)
            o["start"] = o["end"] = prev
    json.dump({"lines": d["lines"], "words": out}, open(out_path, "w"), indent=0)

if __name__ == "__main__":
    main(*sys.argv[1:4])
