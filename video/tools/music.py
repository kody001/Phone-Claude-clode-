# Original soft background music (slow electric-piano arpeggios, warm pad,
# round bass, sparse melody, very light brushes) composed per story section.
# Style matched to the reference videos: ~78 BPM, mellow, energy below 1 kHz.
#   python3 tools/music.py out.wav duration_s
import sys, wave
import numpy as np

SR = 44100
BPM = 78
BEAT = 60 / BPM
BAR = 4 * BEAT
rng = np.random.default_rng(11)

NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


# chord = (root name, intervals) ; voiced around middle C
CH = {
    'Cmaj7': ('C', [0, 4, 7, 11]), 'Am7': ('A', [0, 3, 7, 10]), 'Fmaj7': ('F', [0, 4, 7, 11]),
    'G6': ('G', [0, 4, 7, 9]), 'G': ('G', [0, 4, 7, 12]), 'Em7': ('E', [0, 3, 7, 10]),
    'Dm7': ('D', [0, 3, 7, 10]), 'Gsus': ('G', [0, 5, 7, 10]), 'E7': ('E', [0, 4, 7, 10]),
    'Esus': ('E', [0, 5, 7, 10]), 'Am': ('A', [0, 3, 7, 12]), 'F': ('F', [0, 4, 7, 12]),
    'C': ('C', [0, 4, 7, 12]), 'Fm6': ('F', [0, 3, 7, 9]), 'Em': ('E', [0, 3, 7, 12]),
}
PROG = {
    'warm': ['Cmaj7', 'Am7', 'Fmaj7', 'G6', 'Cmaj7', 'Am7', 'Dm7', 'Gsus'],
    'warm2': ['Fmaj7', 'G6', 'Em7', 'Am7', 'Dm7', 'G', 'Cmaj7', 'Cmaj7'],
    'soft': ['Am7', 'Fmaj7', 'Cmaj7', 'G', 'Am7', 'Fmaj7', 'Dm7', 'Esus'],
    'tense': ['Am', 'F', 'Dm7', 'E7', 'Am', 'F', 'Dm7', 'Esus'],
    'end': ['Fmaj7', 'Em7', 'Am7', 'Dm7', 'Fmaj7', 'Fm6', 'Cmaj7', 'Cmaj7'],
}
# (start s, mood, drums)   story sections taken from the timeline
SECTIONS = [
    (0, 'warm', False), (60, 'warm2', True), (170, 'warm', True), (400, 'warm2', True),
    (540, 'soft', False), (706, 'soft', False), (790, 'warm', False), (846, 'warm2', True),
    (900, 'tense', False), (955, 'warm', True), (1060, 'end', False),
]


def chord_notes(name, base=60):
    root, iv = CH[name]
    r = NOTE[root]
    r = r if r <= 5 else r - 12  # keep roots between G3 and F4
    return [base + r + i for i in iv], base - 24 + r


def adsr(n, a, d_tau, rel):
    t = np.arange(n) / SR
    e = np.exp(-t / d_tau)
    na = max(1, int(a * SR))
    e[:na] *= np.linspace(0, 1, na)
    nr = min(n, int(rel * SR))
    e[-nr:] *= np.linspace(1, 0, nr)
    return e


_cache = {}


def epiano(m, dur, vel):
    key = ('ep', m, round(dur, 2), round(vel, 2))
    if key in _cache:
        return _cache[key]
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = hz(m)
    idx = 1.4 * np.exp(-t / 0.25)  # FM bell fades fast -> mellow body
    y = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t))
    y += 0.18 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.4)
    y *= adsr(n, 0.004, 1.3, 0.25) * vel
    _cache[key] = y
    return y


def pluck(m, dur, vel):
    key = ('pl', m, round(dur, 2), round(vel, 2))
    if key in _cache:
        return _cache[key]
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = hz(m)
    y = np.sin(2 * np.pi * f * t) + 0.22 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t / 0.15)
    y *= adsr(n, 0.006, 0.55, 0.2) * vel
    _cache[key] = y
    return y


def bass(m, dur, vel):
    key = ('bs', m, round(dur, 2), round(vel, 2))
    if key in _cache:
        return _cache[key]
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = hz(m)
    y = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)
    y *= adsr(n, 0.012, 1.1, 0.2) * vel
    _cache[key] = y
    return y


def pad(notes, dur):
    key = ('pad', tuple(notes), round(dur, 2))
    if key in _cache:
        return _cache[key]
    n = int(dur * SR)
    t = np.arange(n) / SR
    L = np.zeros(n)
    R = np.zeros(n)
    for m in notes:
        f = hz(m)
        for det, side in ((-0.06, 0), (0.0, 1), (0.07, 2)):
            ff = f * 2 ** (det / 12)
            ph = rng.random() * 6.28
            w = sum((0.7 ** k) * np.sin(2 * np.pi * ff * (k + 1) * t + ph * (k + 1)) for k in range(4))
            if side == 0:
                L += w
            elif side == 2:
                R += w
            else:
                L += 0.5 * w
                R += 0.5 * w
    e = np.ones(n)
    na = int(min(1.2, dur / 3) * SR)
    e[:na] = np.linspace(0, 1, na) ** 2
    e[-na:] *= np.linspace(1, 0, na) ** 2
    out = (L * e, R * e)
    _cache[key] = out
    return out


def kick(vel):
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    f = 48 + 50 * np.exp(-t / 0.04)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12) * vel


def brush(vel, tau=0.09):
    n = int(0.25 * SR)
    x = rng.standard_normal(n)
    x = np.diff(np.concatenate([[0], x]))  # tilt toward highs
    k = np.ones(6) / 6
    x = np.convolve(x, k, 'same')
    return x * np.exp(-np.arange(n) / SR / tau) * vel


def add(buf, start, y, gain=1.0):
    o = int(start * SR)
    if o >= len(buf):
        return
    y = y[: len(buf) - o]
    buf[o : o + len(y)] += y * gain


def render_section(t0, t1, mood, drums, seed):
    r = np.random.default_rng(seed)
    dur = t1 - t0 + 3.0  # tail for crossfade
    n = int(dur * SR)
    L = np.zeros(n)
    R = np.zeros(n)
    prog = PROG[mood]
    soft = mood in ('soft', 'end')
    nbars = int(np.ceil(dur / BAR))
    mel_prev = 72
    for b in range(nbars):
        cname = prog[b % len(prog)]
        notes, root = chord_notes(cname)
        bt = b * BAR
        # pad
        pl, pr = pad(notes, BAR + 1.0)
        add(L, bt, pl, 0.045)
        add(R, bt, pr, 0.045)
        # bass: root on 1, fifth/root on 3 (softer)
        add(L, bt, bass(root, BAR * 0.55, 0.5), 0.5)
        add(R, bt, bass(root, BAR * 0.55, 0.5), 0.5)
        add(L, bt + 2 * BEAT, bass(root + (7 if b % 2 else 0), BAR * 0.45, 0.38), 0.5)
        add(R, bt + 2 * BEAT, bass(root + (7 if b % 2 else 0), BAR * 0.45, 0.38), 0.5)
        # electric piano arpeggio in eighths (sparser in soft sections)
        pattern = [0, 2, 1, 3, 2, 1, 3, 2] if not soft else [0, 2, 3, 1, None, 2, 3, None]
        for k, idx in enumerate(pattern):
            if idx is None:
                continue
            m = notes[idx % len(notes)] + (12 if idx == 3 and k > 4 else 0)
            v = 0.24 * (1.0 if k % 2 == 0 else 0.78) * (0.85 + 0.3 * r.random())
            y = epiano(m, 1.6, round(v, 2))
            add(L, bt + k * BEAT / 2 + r.random() * 0.012, y, 0.62)
            add(R, bt + k * BEAT / 2 + r.random() * 0.012, y, 0.42)
        # sparse melody: 2-4 notes per bar from chord tones + pentatonic neighbours
        if b % 8 not in (0,) and r.random() < (0.55 if soft else 0.75):
            scale = [60, 62, 64, 67, 69, 72, 74, 76, 79]
            pcs = {x % 12 for x in notes}
            # drop scale notes a semitone away from a chord tone (no clashes)
            scale = [x for x in scale if x % 12 in pcs or not any((x - c) % 12 in (1, 11) for c in pcs)]
            tones = sorted(set([x + 12 for x in notes] + scale))
            for beat in sorted(r.choice([0, 1, 1.5, 2, 3, 3.5], size=r.integers(2, 4), replace=False)):
                cand = [x for x in tones if abs(x - mel_prev) <= 5 and 67 <= x <= 81] or [mel_prev]
                m = int(r.choice(cand))
                mel_prev = m
                y = pluck(m, 1.2, round(0.2 * (0.8 + 0.3 * r.random()), 2))
                add(L, bt + beat * BEAT, y, 0.38)
                add(R, bt + beat * BEAT, y, 0.62)
        # very light brushes
        if drums:
            for beat in range(4):
                if beat in (0, 2):
                    add(L, bt + beat * BEAT, kick(0.32), 0.5)
                    add(R, bt + beat * BEAT, kick(0.32), 0.5)
                else:
                    y = brush(0.05, 0.12)
                    add(L, bt + beat * BEAT, y, 0.45)
                    add(R, bt + beat * BEAT, y, 0.55)
                for h in (0.5,):
                    y = brush(0.018, 0.03)
                    add(L, bt + (beat + h) * BEAT, y, 0.6)
                    add(R, bt + (beat + h) * BEAT, y, 0.4)
    return L, R


def reverb(x, seconds=2.4, wet=0.28, seed=0):
    r = np.random.default_rng(seed)
    m = int(seconds * SR)
    t = np.arange(m) / SR
    ir = r.standard_normal(m) * np.exp(-t / (seconds / 6.5))
    ir = np.convolve(ir, np.ones(8) / 8, 'same')  # darker tail
    ir[: int(0.012 * SR)] = 0
    ir /= np.sqrt(np.sum(ir ** 2))
    B = 1 << 18
    nfft = 1 << int(np.ceil(np.log2(B + m)))
    H = np.fft.rfft(ir, nfft)
    out = np.zeros(len(x) + m)
    for i in range(0, len(x), B):
        blk = x[i : i + B]
        y = np.fft.irfft(np.fft.rfft(blk, nfft) * H, nfft)[: len(blk) + m]
        out[i : i + len(y)] += y
    return x * (1 - wet) + out[: len(x)] * wet * 3.0


def main():
    out_path, total = sys.argv[1], float(sys.argv[2])
    n = int(total * SR)
    L = np.zeros(n)
    R = np.zeros(n)
    XF = 2.5
    bounds = SECTIONS + [(total, None, None)]
    for i, (t0, mood, drums) in enumerate(SECTIONS):
        t1 = min(bounds[i + 1][0], total)
        sl, sr_ = render_section(t0, t1, mood, drums, seed=100 + i)
        seg_n = min(len(sl), n - int(t0 * SR))
        e = np.ones(seg_n)
        fi = int(XF * SR) if i else int(1.5 * SR)
        e[:fi] = np.linspace(0, 1, fi)
        end_k = int((t1 - t0) * SR)
        if i < len(SECTIONS) - 1:
            fo = int(XF * SR)
            e[end_k : end_k + fo] = np.linspace(1, 0, min(fo, len(e) - end_k)) if end_k < len(e) else e[end_k:]
            e[end_k + fo :] = 0
        o = int(t0 * SR)
        L[o : o + seg_n] += sl[:seg_n] * e
        R[o : o + seg_n] += sr_[:seg_n] * e
    # final fade out
    fo = int(5 * SR)
    L[-fo:] *= np.linspace(1, 0, fo)
    R[-fo:] *= np.linspace(1, 0, fo)
    L = reverb(L, seed=1)
    R = reverb(R, seed=2)
    st = np.stack([L, R], 1)
    st /= np.max(np.abs(st)) + 1e-9
    st *= 0.9
    pcm = (st * 32767).astype('<i2')
    with wave.open(out_path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    rms = 20 * np.log10(np.sqrt(np.mean(st ** 2)))
    print('music written', out_path, 'rms dB', round(rms, 1))


main()
