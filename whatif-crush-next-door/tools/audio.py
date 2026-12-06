"""Music bed + sound effects + final mix.

Usage: python3 tools/audio.py <voice.mp3> <cues.json> <out_dir>
Writes out_dir/mix.wav (48 kHz stereo) and out_dir/mix.m4a (AAC).

Everything is synthesized here (no samples): a soft lo-fi instrumental that changes mood with the
story, and short cartoon SFX. Both sit well under the voice: the music is about 20 dB below the
narration and ducks further while someone is talking; SFX are kept low.
"""
import sys, json, os, subprocess
import numpy as np
from scipy import signal

SR = 48000
BPM = 84.0
BEAT = 60.0 / BPM
BAR = 4 * BEAT
rng = np.random.default_rng(11)


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12.0)


def tt(d):
    return np.arange(int(d * SR)) / SR


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], btype='band', fs=SR, output='sos')
    return signal.sosfilt(sos, x)


def lp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, btype='low', fs=SR, output='sos'), x)


def hp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, btype='high', fs=SR, output='sos'), x)


def noise(d):
    return rng.standard_normal(int(d * SR))


def env_ar(n, a, tau):
    t = np.arange(n) / SR
    e = np.exp(-t / tau)
    na = max(1, int(a * SR))
    e[:na] *= np.linspace(0, 1, na)
    return e


def fade_tail(x, d=0.05):
    n = min(len(x), int(d * SR))
    if n > 0:
        x[-n:] *= np.linspace(1, 0, n)
    return x

# ----------------------------------------------------------------- instruments
_cache = {}


def ep(note, dur):
    """Soft electric piano (Rhodes-ish)."""
    key = ('ep', note, round(dur, 3))
    if key in _cache:
        return _cache[key]
    f = midi(note)
    t = tt(dur + 1.2)
    x = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.003 * t)
    x += 0.22 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.35)
    x += 0.07 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t / 0.15)
    x *= env_ar(len(t), 0.012, 1.8) * (1 + 0.07 * np.sin(2 * np.pi * 4.2 * t))
    rel = int(dur * SR)
    x[rel:] *= np.exp(-np.arange(len(t) - rel) / SR / 0.25)
    x = fade_tail(x)
    _cache[key] = x
    return x


def kalimba(note):
    key = ('kal', note)
    if key in _cache:
        return _cache[key]
    f = midi(note)
    t = tt(1.4)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.45) + 0.25 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.08)
    x *= env_ar(len(t), 0.003, 10)
    x = fade_tail(x)
    _cache[key] = x
    return x


def bass(note, dur):
    key = ('bass', note, round(dur, 3))
    if key in _cache:
        return _cache[key]
    f = midi(note)
    t = tt(dur + 0.3)
    x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)
    x = np.tanh(1.4 * x) * env_ar(len(t), 0.01, 1.2)
    rel = int(dur * SR)
    x[rel:] *= np.exp(-np.arange(len(t) - rel) / SR / 0.06)
    x = fade_tail(x)
    _cache[key] = x
    return x


def pizz(note):
    key = ('pizz', note)
    if key in _cache:
        return _cache[key]
    f = midi(note)
    t = tt(0.5)
    x = signal.sawtooth(2 * np.pi * f * t) * np.exp(-t / 0.09)
    x = lp(x, 1400)
    x = fade_tail(x)
    _cache[key] = x
    return x


def pad(notes, dur):
    t = tt(dur + 1.0)
    x = np.zeros(len(t))
    for n in notes:
        f = midi(n)
        for d in (0.997, 1.0, 1.004):
            x += np.sin(2 * np.pi * f * d * t + rng.random() * 6)
    a = np.minimum(1, t / 0.9) * np.minimum(1, np.maximum(0, (dur + 1.0 - t) / 1.0))
    return lp(x * a, 1800) / (3 * len(notes))


def kick():
    if 'kick' in _cache:
        return _cache['kick']
    t = tt(0.4)
    f = 48 + 70 * np.exp(-t / 0.03)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16)
    _cache['kick'] = fade_tail(x)
    return _cache['kick']


def snare():
    if 'snare' in _cache:
        return _cache['snare']
    t = tt(0.3)
    x = bp(noise(0.3), 900, 5000) * np.exp(-t / 0.07) * 0.8 + 0.4 * np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.04)
    _cache['snare'] = fade_tail(lp(x, 6000))
    return _cache['snare']


def hat():
    if 'hat' in _cache:
        return _cache['hat']
    t = tt(0.08)
    x = hp(noise(0.08), 7000) * np.exp(-t / 0.018)
    _cache['hat'] = fade_tail(x)
    return _cache['hat']


def tick():
    t = tt(0.05)
    return fade_tail(bp(noise(0.05), 2500, 6000) * np.exp(-t / 0.008))

# ----------------------------------------------------------------- music moods
CH = {  # chord voicings (midi) per bar
    'play': [[60, 64, 67, 71], [57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65]],
    'cozy': [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]],
    'romance': [[53, 57, 60, 64], [55, 59, 62, 64], [52, 55, 59, 62], [57, 60, 64, 67]],
    'sad': [[57, 60, 64, 71], [53, 57, 60, 64], [48, 52, 55, 60], [47, 50, 55, 62]],
    'tense': [[57, 60, 64], [57, 60, 64], [53, 57, 60], [52, 56, 59, 62]],
    'hype': [[60, 64, 67, 71], [57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65]],
}
ROOT = {'play': [36, 33, 38, 31], 'cozy': [41, 40, 38, 36], 'romance': [41, 43, 40, 45], 'sad': [33, 41, 36, 35],
        'tense': [33, 33, 29, 28], 'hype': [36, 33, 38, 31]}
PENTA = [72, 74, 76, 79, 81, 84]


def swing(b):  # beat position (in beats) -> seconds with lo-fi swing on 8ths
    whole = np.floor(b)
    frac = b - whole
    frac = np.where(np.isclose(frac, 0.5), 0.56, frac)
    return (whole + frac) * BEAT


def render_mood(mood, t0, t1):
    """Render one mood on the global beat grid for absolute time [t0, t1). Returns stereo array."""
    n = int((t1 - t0) * SR)
    L = np.zeros(n + SR * 3)
    R = np.zeros(n + SR * 3)

    def put(x, at, g=1.0, pan=0.0):
        i = int(round((at - t0) * SR))
        if i >= len(L) or i + len(x) <= 0:
            return
        if i < 0:
            x = x[-i:]
            i = 0
        m = min(len(x), len(L) - i)
        L[i:i + m] += x[:m] * g * (1 - pan) * 0.5 * 2 ** 0.5
        R[i:i + m] += x[:m] * g * (1 + pan) * 0.5 * 2 ** 0.5

    bar0 = int(np.floor(t0 / BAR)) - 1
    bar1 = int(np.ceil(t1 / BAR)) + 1
    for k in range(bar0, bar1):
        if k < 0:
            continue
        tb = k * BAR
        ci = k % 4
        chord = CH[mood][ci]
        root = ROOT[mood][ci]
        r = np.random.default_rng(1000 + k * 7 + len(mood))
        if mood in ('play', 'hype'):
            for j, nt in enumerate(chord):
                put(ep(nt, BAR * 0.9), tb + 0.012 * j, 0.16, -0.3 + 0.2 * j)
            for j, nt in enumerate(chord[1:]):
                put(ep(nt + 12, BEAT * 0.6), tb + swing(2.5), 0.06, 0.25)
            put(bass(root, BEAT * 1.4), tb, 0.38)
            put(bass(root + 7, BEAT * 0.9), tb + 2 * BEAT, 0.3)
            put(bass(root + 10 if ci == 3 else root + 12, BEAT * 0.4), tb + swing(3.5), 0.22)
            kicks = [0, 1.5, 2.5] if mood == 'play' else [0, 1, 1.5, 2, 2.5, 3]
            for b in kicks:
                put(kick(), tb + swing(b), 0.55 if mood == 'play' else 0.5)
            for b in (1, 3):
                put(snare(), tb + b * BEAT, 0.28)
            step = 0.5 if mood == 'play' else 0.25
            for b in np.arange(0, 4, step):
                put(hat(), tb + swing(b), 0.12 if b % 1 == 0 else 0.08, 0.35)
            for b in np.arange(0, 4, 0.5):
                if r.random() < (0.28 if mood == 'play' else 0.4):
                    put(kalimba(int(r.choice(PENTA))), tb + swing(b), 0.12, -0.4 + 0.8 * r.random())
        elif mood in ('cozy', 'romance'):
            if mood == 'romance':
                arp = chord + [chord[1] + 12, chord[2] + 12]
                for j, b in enumerate(np.arange(0, 4, 0.5)):
                    put(ep(arp[j % len(arp)], BEAT * 1.2), tb + swing(b), 0.1, -0.3 + 0.1 * (j % 6))
                put(pad(chord, BAR), tb, 0.12)
            else:
                for j, nt in enumerate(chord):
                    put(ep(nt, BAR * 0.95), tb + 0.02 * j, 0.15, -0.25 + 0.17 * j)
            put(bass(root, BEAT * 1.8), tb, 0.33)
            put(bass(root + 7, BEAT * 1.2), tb + 2.5 * BEAT, 0.24)
            put(kick(), tb, 0.45)
            put(kick(), tb + swing(2.5), 0.32)
            put(snare(), tb + 2 * BEAT, 0.16)
            for b in np.arange(0, 4, 1.0):
                put(hat(), tb + swing(b + 0.5), 0.07, 0.3)
            for b in np.arange(0, 4, 1.0):
                if r.random() < 0.3:
                    put(kalimba(int(r.choice(PENTA))), tb + swing(b + (0.5 if r.random() < 0.4 else 0)), 0.1, -0.3 + 0.6 * r.random())
        elif mood == 'sad':
            put(pad(chord, BAR), tb, 0.2)
            for j, nt in enumerate(chord):
                put(ep(nt, BAR * 0.95), tb + 0.05 * j, 0.11, -0.2 + 0.13 * j)
            put(bass(root, BAR * 0.9), tb, 0.26)
            if r.random() < 0.6:
                put(kalimba(int(r.choice([69, 72, 74, 76]))), tb + 2 * BEAT, 0.08, 0.2)
        elif mood == 'tense':
            for b in np.arange(0, 4, 0.5):
                put(pizz(root + 12 + (0 if b % 2 == 0 else 7 if b % 1 == 0 else 12)), tb + b * BEAT, 0.3, -0.2)
            for b in range(4):
                put(tick(), tb + b * BEAT, 0.12, 0.4)
            put(kick(), tb, 0.35)
            if ci in (0, 2):
                put(pad([root + 24, root + 31], BAR * 2), tb, 0.12)
    out = np.stack([L[:n], R[:n]], 1)
    return out


LEVEL = {'play': 1.0, 'hype': 1.1, 'cozy': 0.9, 'romance': 0.9, 'sad': 0.85, 'tense': 0.85}


def music(sections, dur):
    n = int(dur * SR)
    mix = np.zeros((n, 2))
    xf = 1.6
    for i, (s, mood) in enumerate(sections):
        e = sections[i + 1][0] if i + 1 < len(sections) else dur
        a, b = max(0.0, s - xf / 2), min(dur, e + xf / 2)
        seg = render_mood(mood, a, b)
        seg *= LEVEL[mood] * 0.15 / (np.sqrt(np.mean(seg ** 2)) + 1e-9)   # even out loudness between moods
        g = np.ones(len(seg))
        nf = int(xf * SR)
        if i > 0:
            g[:nf] = np.sin(np.linspace(0, np.pi / 2, nf)) ** 2
        if i + 1 < len(sections):
            g[-nf:] = np.cos(np.linspace(0, np.pi / 2, nf)) ** 2
        i0 = int(a * SR)
        m = min(len(seg), n - i0)
        mix[i0:i0 + m] += seg[:m] * g[:m, None]
    # lo-fi colour: gentle low-pass, soft saturation, faint vinyl crackle
    mix = signal.sosfilt(signal.butter(2, 5200, btype='low', fs=SR, output='sos'), mix, axis=0)
    mix = np.tanh(mix * 1.3) / 1.3
    crackle = np.zeros(n)
    idx = rng.integers(0, n, int(dur * 6))
    crackle[idx] = rng.standard_normal(len(idx)) * 0.08
    crackle = bp(crackle, 1500, 7000)
    mix += crackle[:, None] * 0.25
    # intro fade-in and outro fade-out
    fi = int(1.0 * SR)
    mix[:fi] *= np.linspace(0, 1, fi)[:, None]
    fo = int(4.5 * SR)
    mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
    return mix

# ----------------------------------------------------------------- sound effects


def sfx_bank():
    B = {}
    t = tt(0.6)
    w = noise(0.6)
    B['whoosh'] = np.concatenate([bp(w[:int(0.3 * SR)], 400, 2500), bp(w[int(0.3 * SR):], 300, 1800)]) * np.sin(np.pi * t / 0.6) ** 2
    t = tt(0.12)
    B['pop'] = np.sin(2 * np.pi * np.cumsum(900 * np.exp(-t / 0.03) + 300) / SR) * np.exp(-t / 0.03)
    t = tt(1.6)
    B['ding'] = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in ((1568, 1, 0.6), (3136, 0.3, 0.3), (4704, 0.12, 0.15)))
    t = tt(1.2)
    sp = np.zeros(len(t))
    for j, nt in enumerate((84, 88, 91, 96, 100)):
        i = int(j * 0.06 * SR)
        tj = t[:len(t) - i]
        sp[i:] += np.sin(2 * np.pi * midi(nt) * tj) * np.exp(-tj / 0.25) * 0.6
    B['sparkle'] = sp
    t = tt(0.5)
    B['thud'] = np.sin(2 * np.pi * np.cumsum(55 + 60 * np.exp(-t / 0.04)) / SR) * np.exp(-t / 0.12) + lp(noise(0.5), 400) * np.exp(-t / 0.05) * 0.5
    t = tt(0.35)
    B['bonk'] = (np.sin(2 * np.pi * 520 * t) + 0.6 * np.sin(2 * np.pi * 1340 * t)) * np.exp(-t / 0.06) + 0.4 * np.sin(2 * np.pi * np.cumsum(300 - 200 * t) / SR) * np.exp(-t / 0.1)
    kn = np.zeros(int(0.9 * SR))
    t = tt(0.12)
    one = (np.sin(2 * np.pi * 180 * t) + lp(noise(0.12), 1200) * 0.6) * np.exp(-t / 0.025)
    for at in (0, 0.22, 0.44):
        i = int(at * SR)
        kn[i:i + len(one)] += one
    B['knock'] = kn
    t = tt(0.7)
    door = lp(noise(0.7), 300) * np.exp(-((t - 0.45) ** 2) / 0.003) * 1.2
    door += (np.sin(2 * np.pi * 2300 * t) * np.exp(-np.maximum(0, t - 0.08) / 0.015) * (t > 0.08)) * 0.35
    door += bp(noise(0.7), 300, 900) * np.exp(-t / 0.3) * 0.15
    B['door'] = door
    t = tt(0.05)
    B['click'] = bp(noise(0.05), 1500, 6000) * np.exp(-t / 0.006) + np.sin(2 * np.pi * 1200 * t) * np.exp(-t / 0.01) * 0.4
    t = tt(0.9)
    B['swish'] = bp(noise(0.9), 600, 4000) * np.sin(np.pi * t / 0.9) ** 1.5
    t = tt(0.9)
    cr = bp(noise(0.9), 200, 6000) * np.exp(-t / 0.12)
    for j in range(7):
        i = int(rng.random() * 0.35 * SR)
        tj = t[:len(t) - i]
        cr[i:] += np.sin(2 * np.pi * (1800 + 2500 * rng.random()) * tj) * np.exp(-tj / 0.05) * 0.3
    B['crash'] = cr
    t = tt(2.4)
    ch = np.zeros(len(t))
    for j in range(40):
        f0 = 250 + 500 * rng.random()
        ph = rng.random() * 6
        ch += bp(noise(2.4), f0 * 2, f0 * 4) * (0.5 + 0.5 * np.sin(2 * np.pi * (3 + 4 * rng.random()) * t + ph))
    B['cheer'] = ch * np.minimum(1, t / 0.3) * np.minimum(1, (2.4 - t) / 0.8)
    t = tt(2.0)
    cri = np.zeros(len(t))
    for start in np.arange(0, 1.8, 0.45):
        for k in range(3):
            i = int((start + k * 0.045) * SR)
            tj = t[:int(0.03 * SR)]
            cri[i:i + len(tj)] += np.sin(2 * np.pi * 4300 * tj) * np.sin(np.pi * tj / 0.03)
    B['crickets'] = cri
    t = tt(0.5)
    fq = 2400 + 500 * np.sin(2 * np.pi * 11 * t) + 400 * rng.standard_normal(len(t)).cumsum() / 4000
    B['marker'] = bp(noise(0.5), 2000, 5000) * 0.4 * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)) * np.sin(np.pi * t / 0.5) + 0.08 * np.sin(2 * np.pi * np.cumsum(fq) / SR) * np.sin(np.pi * t / 0.5)
    hb = np.zeros(int(1.6 * SR))
    t = tt(0.2)
    beat = np.sin(2 * np.pi * 52 * t) * np.exp(-t / 0.06)
    for at, g in ((0, 1), (0.25, 0.7), (0.8, 1), (1.05, 0.7)):
        i = int(at * SR)
        hb[i:i + len(beat)] += beat * g
    B['heartbeat'] = lp(hb, 200)
    t = tt(1.2)
    B['boom'] = (np.sin(2 * np.pi * np.cumsum(40 + 40 * np.exp(-t / 0.2)) / SR) * np.exp(-t / 0.5) + lp(noise(1.2), 180) * np.exp(-t / 0.3) * 0.8)
    t = tt(0.5)
    B['record'] = bp(noise(0.5), 300, 3000) * np.abs(np.sin(2 * np.pi * 6 * t)) * np.exp(-t / 0.25) + 0.3 * signal.sawtooth(2 * np.pi * np.cumsum(500 + 900 * np.sin(2 * np.pi * 4 * t)) / SR) * np.exp(-t / 0.2)
    cg = np.zeros(int(0.6 * SR))
    t = tt(0.15)
    c1 = bp(noise(0.15), 400, 2200) * np.exp(-t / 0.04)
    cg[:len(c1)] += c1
    cg[int(0.2 * SR):int(0.2 * SR) + len(c1)] += c1 * 0.6
    B['cough'] = cg
    t = tt(0.8)
    B['scream'] = np.sin(2 * np.pi * np.cumsum(700 + 1300 * (t / 0.8) ** 0.6 + 40 * np.sin(2 * np.pi * 7 * t)) / SR) * np.sin(np.pi * t / 0.8) * 0.7
    t = tt(0.9)
    B['fall'] = np.sin(2 * np.pi * np.cumsum(1500 - 1300 * (t / 0.9) + 30 * np.sin(2 * np.pi * 7 * t)) / SR) * np.minimum(1, (0.9 - t) / 0.2) * 0.7
    gl = np.zeros(int(0.9 * SR))
    for j, nt in enumerate((88, 91, 89, 93, 91)):
        i = int(j * 0.13 * SR)
        k = kalimba(nt)[:int(0.3 * SR)]
        gl[i:i + len(k)] += k * (1 - 0.1 * j)
    B['giggle'] = gl
    B['laugh_girl'] = gl
    t = tt(0.9)
    B['bell'] = sum(np.sin(2 * np.pi * f * t) for f in (1250, 2630, 3950)) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 22 * t))) * np.exp(-t / 0.35) / 3
    hn = np.zeros(int(1.4 * SR))
    for j, (nt, d) in enumerate(((72, 0.14), (72, 0.14), (76, 0.14), (79, 0.18), (84, 0.4))):
        i = int(sum(x[1] + 0.04 for x in ((72, 0.14), (72, 0.14), (76, 0.14), (79, 0.18))[:j]) * SR)
        tj = tt(d)
        tone = lp(signal.square(2 * np.pi * midi(nt - 12) * tj) + signal.square(2 * np.pi * midi(nt - 12) * 1.26 * tj), 2500) * np.minimum(1, np.minimum(tj, d - tj) / 0.015)
        hn[i:i + len(tone)] += tone * 0.5
    B['horn'] = hn
    t = tt(0.4)
    B['stab'] = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / dd) for f, dd in ((2900, 0.08), (4100, 0.05), (5300, 0.03))) / 2 + bp(noise(0.4), 2000, 8000) * np.exp(-t / 0.01)
    t = tt(1.4)
    B['clang'] = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / dd) for f, dd in ((620, 0.5), (1480, 0.35), (2210, 0.25), (3170, 0.15))) / 2.5
    t = tt(0.35)
    B['stomp'] = np.sin(2 * np.pi * np.cumsum(70 + 90 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.08) + 0.35 * np.sin(2 * np.pi * np.cumsum(900 + 600 * t) / SR) * np.exp(-t / 0.05)
    t = tt(0.9)
    bz = signal.square(2 * np.pi * 170 * t) * ((t % 0.3) < 0.2)
    B['buzz'] = lp(bz, 600) * 0.6
    t = tt(2.4)
    B['ring'] = (np.sin(2 * np.pi * 1320 * t) + np.sin(2 * np.pi * 1760 * t)) * ((t % 0.1) < 0.05) * ((t % 1.2) < 0.8) * 0.4
    t = tt(3.0)
    B['wind'] = bp(noise(3.0), 200, 1200) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.4 * t)) * np.minimum(1, np.minimum(t, 3 - t) / 0.8)
    t = tt(0.3)
    B['kiss'] = np.sin(2 * np.pi * np.cumsum(500 + 1400 * t) / SR) * np.exp(-((t - 0.08) ** 2) / 0.002) + bp(noise(0.3), 1500, 5000) * np.exp(-((t - 0.1) ** 2) / 0.0004) * 0.6
    # digital glitch: a quick stutter of tiny square-wave / crushed-noise blips
    gl = np.zeros(int(0.24 * SR))
    for j, (f, d) in enumerate(((1900, 0.03), (620, 0.025), (2600, 0.02), (1200, 0.035), (400, 0.03))):
        i = int(j * 0.045 * SR)
        tj = tt(d)
        blip = signal.square(2 * np.pi * f * tj) * 0.5 + np.round(noise(d) * 2) / 4
        gl[i:i + len(blip)] += blip * np.minimum(1, np.minimum(tj, d - tj) / 0.003)
    B['glitch'] = lp(gl, 6000)
    for k in B:
        x = np.asarray(B[k], float)
        x = fade_tail(x, 0.02)
        B[k] = x / (np.max(np.abs(x)) + 1e-9)
    return B

# ----------------------------------------------------------------- mix


def load_voice(path, dur):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    v = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
    out = np.zeros((int(dur * SR), 2))
    m = min(len(v), len(out))
    out[:m] = v[:m]
    return out


def main():
    voice_p, cues_p, out_dir = sys.argv[1:4]
    os.makedirs(out_dir, exist_ok=True)
    cues = json.load(open(cues_p))
    dur = cues['duration']
    n = int(dur * SR)
    voice = load_voice(voice_p, dur)
    voice = signal.sosfilt(signal.butter(2, 70, btype='high', fs=SR, output='sos'), voice, axis=0)
    # voice level: active RMS -> 0.1
    vm = voice.mean(1)
    frame = int(0.05 * SR)
    fr = np.sqrt(np.mean(vm[:len(vm) // frame * frame].reshape(-1, frame) ** 2, 1))
    active = fr > np.percentile(fr, 60) * 0.3
    vr = np.sqrt(np.mean(fr[active] ** 2))
    voice *= 0.1 / vr
    fr *= 0.1 / vr
    # ducking envelope (1 when talking)
    talk = (fr > 0.02).astype(float)
    talk = np.convolve(talk, np.ones(8) / 8, mode='same')
    talk = np.clip(talk * 1.5, 0, 1)
    talk_s = np.interp(np.arange(n) / SR, (np.arange(len(talk)) + 0.5) * 0.05, talk)
    # smooth (attack fast, release slow) via one-pole on the 50 ms grid already convolved
    print('rendering music...', flush=True)
    mus = music(cues['sections'], dur)
    mr = np.sqrt(np.mean(mus ** 2))
    mus *= (0.1 * 10 ** (-19 / 20)) / mr          # ~19 dB under the narration
    duck = 10 ** (-5 / 20 * talk_s)                 # another -5 dB while someone talks
    mus *= duck[:, None]
    print('placing sfx...', flush=True)
    B = sfx_bank()
    fx = np.zeros((n, 2))
    for name, at, vol in cues['sfx']:
        x = B.get(name)
        if x is None:
            print('missing sfx', name)
            continue
        # keep effects low: capped by peak (voice peaks ~0.35-0.5) and by loudness (voice RMS 0.1)
        g = vol * min(0.16, 0.035 / (np.sqrt(np.mean(x ** 2)) + 1e-9))
        i = int(at * SR)
        if i >= n:
            continue
        m = min(len(x), n - i)
        pan = 0.15 * np.sin(at * 3.1)
        fx[i:i + m, 0] += x[:m] * g * (1 - pan)
        fx[i:i + m, 1] += x[:m] * g * (1 + pan)
    mix = voice + mus + fx
    pk = np.max(np.abs(mix))
    if pk > 0.97:
        mix *= 0.97 / pk
    wav = os.path.join(out_dir, 'mix_raw.wav')
    pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    import wave
    with wave.open(wav, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    # loudness normalise to -16 LUFS (two-pass, linear) for phones / YouTube
    meas = subprocess.run(['ffmpeg', '-hide_banner', '-i', wav, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
                          capture_output=True, text=True).stderr
    js = json.loads(meas[meas.rindex('{'):meas.rindex('}') + 1])
    af = ('loudnorm=I=-16:TP=-1.5:LRA=11:linear=true:measured_I={input_i}:measured_TP={input_tp}:measured_LRA={input_lra}:'
          'measured_thresh={input_thresh}:offset={target_offset}').format(**js)
    final = os.path.join(out_dir, 'mix.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af', af, '-ar', str(SR), final], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', final, '-c:a', 'aac', '-b:a', '192k', os.path.join(out_dir, 'mix.m4a')], check=True)
    os.remove(wav)
    print('done', js['input_i'], '->', -16)


if __name__ == '__main__':
    main()
