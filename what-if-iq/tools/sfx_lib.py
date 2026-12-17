"""Cartoon/cinematic SFX library built from synth primitives. make(name, dur) -> stereo float array."""
import numpy as np
from synth import *  # noqa
import synth as _S

R = np.random.default_rng(11)


class A(np.ndarray):
    """Audio array whose + pads the shorter operand with trailing silence (all sounds start at t=0)."""
    def __add__(self, o): return _padd(self, o)
    def __radd__(self, o): return _padd(o, self)


def _padd(a, b):
    a = np.asarray(a); b = np.asarray(b)
    if a.ndim == 0 or b.ndim == 0: return np.add(a, b).view(A)
    n = max(len(a), len(b))
    pad = lambda x: x if len(x) == n else np.concatenate([x, np.zeros((n - len(x),) + x.shape[1:])])
    a, b = pad(a), pad(b)
    if a.ndim == 1 and b.ndim == 2: a = a[:, None]
    if b.ndim == 1 and a.ndim == 2: b = b[:, None]
    return np.add(a, b).view(A)


def _wrap(f):
    def g(*a, **k):
        r = f(*a, **k)
        return r.view(A) if isinstance(r, np.ndarray) else r
    return g


for _n in dir(_S):
    _f = getattr(_S, _n)
    if callable(_f) and not _n.startswith('_') and getattr(_f, '__module__', '') == 'synth':
        globals()[_n] = _wrap(_f)


def _st(x, p=0.0, w=0.0):
    x = np.asarray(x, dtype=float)
    if x.ndim == 2: return x
    return widen(x, 0.011, w) if w else pan(x, p) * 1.41


def pop(f=None, d=0.09):
    f = f or R.uniform(700, 950); tt = t_(d); fr = f * (1 + 1.2 * np.exp(-tt * 70))
    x = np.sin(2 * np.pi * np.cumsum(fr) / SR) * env_ad(len(tt), 0.001, None, 9)
    x += bp(noise(d), 1500, 6000) * env_ad(len(tt), 0.0005, None, 60) * 0.25
    return norm(x, 0.8)


def click(f=2500, d=0.03, amp=0.8):
    return norm(bp(noise(d), f * 0.6, f * 1.6) * env_ad(int(d * SR), 0.0005, None, 25), amp)


def whoosh(d=0.5, lo=300, hi=5000, peak=0.6, amp=0.7):
    n = int(d * SR); tt = np.linspace(0, 1, n); x = np.zeros(n); nb = noise(d, 'pink')
    bands = np.geomspace(lo, hi, 6)
    for i in range(len(bands) - 1):
        c = (i + 0.5) / (len(bands) - 1); e = np.exp(-((tt - (peak * 0.6 + c * 0.4 * peak)) / 0.22) ** 2)
        x += bp(nb, bands[i], bands[i + 1]) * e
    x *= np.sin(np.pi * tt) ** 1.2
    return norm(x, amp)


def swoosh_st(d=0.5, **k):
    x = whoosh(d, **k); n = len(x); pp = np.linspace(-0.7, 0.7, n); a = (pp + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], 1) * 1.3


def ding(f=1568, d=1.6, amp=0.6):
    return norm(glock(f, d) + 0.5 * glock(f * 1.5, d * 0.8), amp)


def chime(fs=(1047, 1319, 1568, 2093), gap=0.07, d=1.8, amp=0.55, inst=celesta):
    out = np.zeros(int((d + gap * len(fs)) * SR))
    for i, f in enumerate(fs):
        x = inst(f, d); s = int(i * gap * SR); out[s:s + len(x)] += x
    return norm(out, amp)


def boing(f0=180, f1=420, d=0.45, amp=0.6):
    tt = t_(d); f = glide(f0, f1, d) * (1 + 0.08 * np.sin(2 * np.pi * 14 * tt) * np.exp(-tt * 4))
    return norm(osc(f, d, 'tri') * env_ad(len(tt), 0.003, None, 4.5), amp)


def slide_whistle(f0, f1, d):
    tt = t_(d); f = glide(f0, f1, d) * (1 + 0.012 * np.sin(2 * np.pi * 6 * tt))
    x = osc(f, d, 'sine') + 0.2 * osc(f * 2, d) + 0.05 * R.standard_normal(len(tt)); return norm(x * np.sin(np.pi * np.linspace(0, 1, len(tt))) ** 0.5, 0.5)


def thump(f=70, d=0.35, amp=0.9):
    tt = t_(d); fr = f * (1 + 1.5 * np.exp(-tt * 40))
    x = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-tt * 12) + lp(noise(d), 900) * np.exp(-tt * 40) * 0.5
    return norm(x, amp)


def boom(d=2.5, amp=0.9):
    tt = t_(d); fr = 55 * (1 + 0.8 * np.exp(-tt * 6))
    x = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-tt * 1.8) + lp(noise(d, 'brown'), 400) * np.exp(-tt * 3) * 0.6
    return reverb(norm(x, amp), 2.2, 0.35)


def riser(d=2.0, amp=0.6):
    tt = t_(d); u = np.asarray(tt) / d
    x = sum(bp(noise(d, 'pink'), 400 + i * 900, 1400 + i * 1500) * np.clip(u * 3 - i, 0, 1) for i in range(3)) * u ** 2
    x = x + 0.3 * osc(glide(200, 1200, d), d, 'saw') * u ** 2.5
    return norm(lp(x, 9000), amp)


def stamp():
    return norm(thump(90, 0.3) + click(1500, 0.05, 0.5) * 0.6, 0.9)


def ratchet(d=1.0, rate=14, amp=0.5):
    out = np.zeros(int(d * SR)); k = 0
    while k / rate < d - 0.03:
        c = click(R.uniform(2200, 3200), 0.025, 1.0); s = int(k / rate * SR); out[s:s + len(c)] += c[: len(out) - s] * (0.6 + 0.4 * (k % 2)); k += 1
    return norm(out, amp)


def ticks(d=1.0, rate=1.0, f=3000, amp=0.35):
    out = np.zeros(int(d * SR)); k = 0
    while k / rate < d - 0.03:
        c = click(f if k % 2 else f * 0.8, 0.02, 1.0); s = int(k / rate * SR); out[s:s + len(c)] += c[: len(out) - s]; k += 1
    return norm(out, amp)


def scribble(d=1.0, amp=0.35):
    n = int(d * SR); tt = t_(d); x = bp(noise(d), 2500, 8000)
    m = np.clip(np.sin(2 * np.pi * 7 * tt + 2 * np.sin(2 * np.pi * 1.3 * tt)), 0, 1) ** 2
    return norm(x * m, amp)


def typing(d=1.0, amp=0.35):
    out = np.zeros(int(d * SR)); tt = 0.0
    while tt < d - 0.04:
        c = click(R.uniform(1800, 3500), 0.02, 1.0) + thump(R.uniform(200, 300), 0.03, 0.3); s = int(tt * SR); out[s:s + len(c)] += c[: len(out) - s]; tt += R.uniform(0.07, 0.16)
    return norm(out, amp)


def steps(d=2.0, rate=1.9, f=90, amp=0.45, wood=False):
    out = np.zeros(int(d * SR)); k = 0
    while k / rate < d - 0.05:
        st = thump(f * R.uniform(0.9, 1.1), 0.12, 1.0) + bp(noise(0.06), 300, 2000) * env_ad(int(0.06 * SR), 0.002, None, 20) * (0.6 if wood else 0.25)
        if wood: st = st + bp(noise(0.1), 180, 260) * env_ad(int(0.1 * SR), 0.002, None, 12) * 0.8
        s = int(k / rate * SR); out[s:s + len(st)] += st[: len(out) - s] * (0.8 + 0.2 * (k % 2)); k += 1
    return norm(out, amp)


def onestep(k=0, wood=False):
    """one natural footfall (heel + soft scuff); k alternates left/right foot timbre"""
    f = 95 if k == 0 else 84
    st = thump(f, 0.12, 1.0) + bp(noise(0.06), 300, 2000) * env_ad(int(0.06 * SR), 0.002, None, 20) * (0.55 if wood else 0.3)
    if wood: st = st + bp(noise(0.1), 180, 260) * env_ad(int(0.1 * SR), 0.002, None, 12) * 0.8
    return norm(st, 0.42 if k == 0 else 0.36)


def crowd(d=3.0, n=10, amp=0.4, f0=180, excite=0.0):
    out = np.zeros(int(d * SR))
    for i in range(n):
        g = gibberish(d, f0 * R.uniform(0.7, 1.6), R.uniform(7, 11)); out += g * R.uniform(0.4, 1.0)
    out = lp(out, 2500 + excite * 2000); return norm(out, amp)


def applause(d=3.0, amp=0.55):
    out = np.zeros(int(d * SR)); m = int(d * 160)
    for _ in range(m):
        c = bp(noise(0.03), R.uniform(800, 1500), R.uniform(2500, 5000)) * env_ad(int(0.03 * SR), 0.001, None, 30); s = int(R.uniform(0, d - 0.04) * SR); out[s:s + len(c)] += c * R.uniform(0.3, 1)
    tt = t_(d); out *= np.clip(np.minimum(tt / 0.3, (d - tt) / 0.8), 0, 1); return norm(out, amp)


def crickets(d=3.0, amp=0.18):
    out = np.zeros(int(d * SR)); tt0 = 0.0
    while tt0 < d - 0.2:
        for j in range(3):
            dd = 0.03; c = np.sin(2 * np.pi * 4600 * t_(dd)) * np.sin(np.pi * np.linspace(0, 1, int(dd * SR))); s = int((tt0 + j * 0.045) * SR); out[s:s + len(c)] += c[: max(0, len(out) - s)]
        tt0 += R.uniform(0.35, 0.6)
    return norm(out + lp(noise(d, 'pink'), 600) * 0.15, amp)


def chirp(f=3200, d=0.12):
    tt = t_(d); fr = f * (1 + 0.35 * np.sin(2 * np.pi * 28 * tt)) * glide(1.0, 1.3, d)
    return osc(fr, d) * np.sin(np.pi * np.linspace(0, 1, len(tt)))


def birds(d=3.0, amp=0.25, angry=False):
    out = np.zeros(int(d * SR)); tt = 0.1
    while tt < d - 0.3:
        for j in range(R.integers(2, 5)):
            c = chirp(R.uniform(2600, 4200) * (1.3 if angry else 1), R.uniform(0.05, 0.12)); s = int((tt + j * 0.09) * SR); out[s:s + len(c)] += c[: max(0, len(out) - s)]
        tt += R.uniform(0.4, 0.9) * (0.5 if angry else 1)
    return norm(out, amp)


def heli(d=3.0, amp=0.5):
    tt = t_(d); x = lp(noise(d, 'brown'), 500) * (0.4 + 0.6 * np.clip(np.sin(2 * np.pi * 17 * tt), 0, 1) ** 2) + 0.3 * np.sin(2 * np.pi * 34 * tt) * np.clip(np.sin(2 * np.pi * 17 * tt), 0, 1)
    x *= np.clip(np.minimum(tt / 0.6, (d - tt) / 0.8), 0, 1); return norm(x, amp)


def engine(d=3.0, f=42, amp=0.5, rise=0.0):
    tt = t_(d); fr = f * (1 + rise * tt / d); x = osc(fr, d, 'saw') * 0.4 + osc(fr * 2, d, 'square') * 0.1
    x = lp(x, 260) + lp(noise(d, 'brown'), 300) * 0.5; x *= np.clip(np.minimum(tt / 0.3, (d - tt) / 0.5), 0, 1); return norm(x, amp)


def hiss(d=0.8, amp=0.4):
    tt = t_(d); return norm(hp(noise(d), 3000) * np.exp(-tt * 3) + 0.2 * np.sin(2 * np.pi * 2600 * tt) * np.exp(-tt * 4), amp)


def fire(d=2.0, amp=0.4):
    x = lp(noise(d, 'brown'), 700) * 0.6; out = x.copy()
    for _ in range(int(d * 25)):
        c = hp(noise(0.01), 2000) * env_ad(int(0.01 * SR), 0.0005, None, 30); s = int(R.uniform(0, d - 0.02) * SR); out[s:s + len(c)] += c * R.uniform(0.2, 1)
    return norm(out, amp)


def phone_buzz(d=0.9, amp=0.5):
    tt = t_(d); x = osc(175, d, 'square') * 0.3 + np.sin(2 * np.pi * 175 * tt); gate = (np.sin(2 * np.pi * 2.2 * tt) > -0.2).astype(float)
    return norm(lp(x, 900) * lp(gate, 40), amp)


def ring(d=1.2, amp=0.4):
    tt = t_(d); x = (np.sin(2 * np.pi * 1300 * tt) + np.sin(2 * np.pi * 1700 * tt)) * (np.sin(2 * np.pi * 18 * tt) > 0) * (tt % 0.6 < 0.4)
    return norm(lp(x, 4000), amp)


def beep(f=880, d=0.12, n=1, gap=0.1, amp=0.35):
    out = np.zeros(int((n * (d + gap)) * SR))
    for i in range(n):
        x = np.sin(2 * np.pi * f * t_(d)) * env_ad(int(d * SR), 0.003, None, 0.5); s = int(i * (d + gap) * SR); out[s:s + len(x)] += x
    return norm(fade(out), amp)


def heartbeat(d=2.0, bpm=78, amp=0.6):
    out = np.zeros(int(d * SR)); per = 60 / bpm; k = 0
    while k * per < d - 0.3:
        for o, a in ((0, 1.0), (0.18, 0.7)):
            th = thump(50, 0.25, 1.0); s = int((k * per + o) * SR); out[s:s + len(th)] += th[: max(0, len(out) - s)] * a
        k += 1
    return norm(lp(out, 200), amp)


def drone(d=4.0, f=55, amp=0.4, dark=True):
    tt = t_(d); x = pad(f, d, 300 if dark else 900, 0.01) + 0.5 * pad(f * 1.5, d, 400, 0.008)
    return norm(x * np.clip(np.minimum(tt / 1.0, (d - tt) / 1.0), 0, 1), amp)


def sting(chord=(50, 53, 57, 62), d=2.0, amp=0.6, dark=True):
    x = sum(pad(mtof(m), d, 900 if dark else 2400, 0.004) for m in chord) + 0.5 * piano(mtof(chord[0] - 12), d)
    return reverb(norm(x, amp), 1.8, 0.35)


def rewind(d=0.8, amp=0.5):
    tt = t_(d); f = glide(300, 2400, d); x = osc(f, d, 'saw') * (np.sin(2 * np.pi * 30 * tt) > 0) * 0.3 + bp(noise(d), 1000, 6000) * 0.4
    return norm(lp(x, 6000) * np.sin(np.pi * np.linspace(0, 1, len(tt))), amp)


def record_stop(d=0.6, amp=0.5):
    tt = t_(d); f = glide(600, 40, d); return norm(osc(f, d, 'saw') * np.exp(-tt * 2) * 0.6 + lp(noise(d), 800) * 0.2 * np.exp(-tt * 3), amp)


def shimmer(d=1.6, amp=0.45, base=84):
    notes = [base, base + 4, base + 7, base + 11, base + 12, base + 16]
    return reverb(chime([mtof(n) for n in notes], 0.06, d, amp, glock), 1.6, 0.35)


def sparkle(d=1.0, amp=0.35):
    out = np.zeros(int((d + 1.0) * SR))
    for _ in range(9):
        x = glock(R.uniform(2500, 5000), 0.6) * R.uniform(0.3, 1); s = int(R.uniform(0, d) * SR); out[s:s + len(x)] += x
    return reverb(norm(out, amp), 1.2, 0.3)


def tada(small=False):
    chord = [60, 64, 67, 72] if not small else [72, 76, 79]
    out = np.zeros(int(1.8 * SR))
    for i, m in enumerate(chord):
        x = (pluck(mtof(m), 1.6, 1.6) + 0.5 * glock(mtof(m + 12), 1.4)) * (1 if small else 1); s = int(i * 0.05 * SR * (0 if not small else 1)); out[s:s + len(x)] += x
    return reverb(norm(out, 0.6 if small else 0.75), 1.4, 0.25)


def wobble(d=0.8, amp=0.5, sad=False):
    tt = t_(d); f = (300 if not sad else 220) * (1 + 0.15 * np.sin(2 * np.pi * 9 * tt)) * glide(1, 0.7 if sad else 1.2, d)
    return norm(osc(f, d, 'tri') * np.sin(np.pi * np.linspace(0, 1, len(tt))), amp)


def squeak(f=1800, d=0.12):
    tt = t_(d); return norm(osc(glide(f, f * 1.5, d), d, 'tri') * np.sin(np.pi * np.linspace(0, 1, len(tt))), 0.4)


def whistle(d=1.6, amp=0.35):
    notes = [79, 84, 83, 79, 76, 79]; out = np.zeros(int(d * SR)); st = d / len(notes)
    for i, m in enumerate(notes):
        tt = t_(st); x = np.sin(2 * np.pi * mtof(m) * (1 + 0.006 * np.sin(2 * np.pi * 5 * tt)) * tt) * np.sin(np.pi * np.linspace(0, 1, len(tt))) ** 0.5; s = int(i * st * SR); out[s:s + len(x)] += x[: len(out) - s]
    return norm(out + hp(noise(d), 5000) * 0.03, amp)


def zip_(d=0.35, amp=0.4):
    tt = t_(d); x = bp(noise(d), 2000, 7000) * (np.sin(2 * np.pi * glide(40, 120, d) * tt) > 0); return norm(x * np.sin(np.pi * np.linspace(0, 1, len(tt))), amp)


def cash():
    return norm(ding(2637, 1.2, 0.6) + 0.6 * click(4000, 0.05, 0.8) + 0.4 * chime((2093, 2637), 0.05, 1.0, 0.5), 0.6)


def tinnitus(d=2.0, amp=0.18):
    tt = t_(d); return norm(np.sin(2 * np.pi * 7500 * tt) * np.exp(-tt * 1.5), amp)


def cut_swish():
    return whoosh(0.22, 800, 6000, 0.7, 0.35)


def make(name, dur=None):
    d = dur
    L = {
        'cut': lambda: _st(cut_swish(), w=0.6) * 0.45,
        'pop': lambda: _st(pop(), R.uniform(-0.3, 0.3)), 'pop_up': lambda: _st(pop(900, 0.12) + 0.4 * boing(500, 900, 0.15, 0.6)), 'pop_badge': lambda: _st(pop(1200) + 0.6 * ding(2093, 0.8, 0.5)),
        'pop_big': lambda: _st(pop(500, 0.15) + 0.5 * thump(90, 0.2)), 'bubble_pop': lambda: _st(pop(1500, 0.07) + 0.4 * sparkle(0.4)), 'poof': lambda: _st(whoosh(0.4, 300, 3000, 0.3, 0.6) + 0.4 * pop(400)),
        'click_big': lambda: _st(norm(click(1800, 0.04, 1) + 0.6 * thump(160, 0.12), 0.9)), 'click_huge': lambda: _st(norm(click(1400, 0.06, 1) + thump(70, 0.5) + 0.4 * ding(1047, 1.5), 0.95), w=0.5),
        'click_small': lambda: _st(click(3000, 0.025, 0.5)), 'button': lambda: _st(click(2200, 0.03, 0.6)), 'clip': lambda: _st(click(3500, 0.04, 0.6)),
        'whoosh': lambda: swoosh_st(0.5), 'whoosh_small': lambda: swoosh_st(0.3, amp=0.5), 'whoosh_big': lambda: swoosh_st(0.8, lo=150, amp=0.8), 'whoosh_long': lambda: swoosh_st(1.4, amp=0.6), 'whoosh_fast': lambda: swoosh_st(0.2, lo=800, amp=0.6),
        'whoosh_out': lambda: swoosh_st(0.6, amp=0.6), 'fade_out_whoosh': lambda: swoosh_st(1.2, lo=200, hi=3000, amp=0.5), 'zoom_zip': lambda: _st(zip_(0.3) + whoosh(0.3, 1000, 7000, 0.5, 0.4)),
        'ding': lambda: _st(ding(R.choice([1568, 1760, 2093])), w=0.4), 'ding_dull': lambda: _st(norm(lp(ding(784, 0.8), 1500), 0.4)), 'chime_warm': lambda: reverb(chime((784, 988, 1175, 1568)), 1.4, 0.3),
        'shimmer': lambda: shimmer(), 'shimmer_soft': lambda: shimmer(1.2, 0.3, 79), 'sparkle': lambda: sparkle(), 'math_twinkle': lambda: sparkle(d or 3, 0.25), 'hum_bright': lambda: _st(drone(d or 3, 220, 0.2, False), w=0.5),
        'tada': lambda: tada(), 'tada_small': lambda: tada(True), 'choir_short': lambda: reverb(norm(sum(voice(mtof(m), 1.6, 'a', 0.05) for m in (60, 64, 67, 72)) * np.sin(np.pi * np.linspace(0, 1, int(1.6 * SR))), 0.5), 2.0, 0.4),
        'boing_small': lambda: _st(boing(220, 520, 0.35, 0.5)), 'wobble': lambda: _st(wobble()), 'wobble_sad': lambda: _st(wobble(1.0, 0.4, True)), 'slide_whistle_down': lambda: _st(slide_whistle(1400, 300, 0.7)),
        'deflate': lambda: _st(slide_whistle(800, 150, 0.8) * 0.7 + 0.3 * bp(noise(0.8), 500, 2000) * np.linspace(1, 0, int(0.8 * SR))),
        'stamp': lambda: _st(stamp()), 'thud': lambda: _st(thump(60, 0.4)), 'impact': lambda: reverb(norm(thump(55, 0.6) + 0.5 * whoosh(0.3, 200, 2000, 0.9, 0.6), 0.95), 1.6, 0.3), 'boom': lambda: boom(), 'boom_bright': lambda: boom() + 0.5 * shimmer(2.0, 0.5, 72),
        'riser': lambda: _st(riser(d or 2.0), w=0.6), 'riser_short': lambda: _st(riser(1.0, 0.5), w=0.6), 'tension_riser': lambda: _st(riser(d or 3.0, 0.45), w=0.6),
        'ratchet': lambda: _st(ratchet(d or 1.0)), 'ratchet_heavy': lambda: _st(norm(ratchet(0.5, 22, 0.7) + 0.5 * thump(80, 0.3), 0.8)), 'tick': lambda: _st(click(3200, 0.02, 0.35)), 'clock_tick': lambda: _st(ticks(d or 2.0, 1.0)), 'clock_fast': lambda: _st(ticks(d or 2.0, 12, amp=0.3)),
        'counter': lambda: _st(ticks(d or 2.0, 9, 4200, 0.25)), 'scribble': lambda: _st(scribble(d or 1.0), w=0.3), 'scribble_fast': lambda: _st(scribble(d or 1.5, 0.4), w=0.3), 'chalk': lambda: _st(norm(scribble(d or 2.0, 0.4) + 0.2 * bp(noise(d or 2.0), 4000, 9000), 0.35)),
        'type': lambda: _st(typing(d or 1.5)), 'delete': lambda: _st(ticks(d or 1.0, 14, 2200, 0.3)), 'paper': lambda: _st(norm(bp(noise(0.4), 1500, 7000) * env_ad(int(0.4 * SR), 0.02, None, 5), 0.35)), 'unzip': lambda: _st(zip_(0.45)), 'zip': lambda: _st(zip_(0.3)),
        'notif': lambda: _st(norm(np.concatenate([celesta(1568, 0.12), celesta(2093, 0.5)]), 0.4)), 'phone_buzz': lambda: _st(phone_buzz(d or 0.9)), 'phone_ring': lambda: _st(ring(1.6)), 'phone_ring_short': lambda: _st(ring(0.7)), 'dial_tone': lambda: _st(beep(425, 0.6, 1, 0, 0.2)),
        'pickup': lambda: _st(click(1200, 0.05, 0.5)), 'hangup': lambda: _st(norm(click(900, 0.05, 0.8) + 0.5 * thump(200, 0.1), 0.7)), 'hold_music': lambda: _st(lp(norm(sum(np.concatenate([pluck(mtof(m), 0.35) for m in seq]) for seq in [[72, 76, 79, 76] * 4]), 0.25), 2500)),
        'alarm_beep': lambda: _st(beep(1760, 0.08, 4, 0.07, 0.35)), 'alarm_soft': lambda: _st(beep(1320, 0.1, 3, 0.1, 0.25)), 'reverse_beep': lambda: _st(beep(1000, 0.3, 4, 0.3, 0.25)), 'blip': lambda: _st(beep(1700, 0.05, 1, 0, 0.3)), 'blip_low': lambda: _st(beep(500, 0.12, 1, 0, 0.35)),
        'scan': lambda: _st(norm(osc(glide(600, 2400, 0.6), 0.6, 'sine') * 0.3 * np.sin(np.pi * np.linspace(0, 1, int(0.6 * SR))), 0.3), w=0.5), 'unlock': lambda: _st(chime((1319, 1760), 0.08, 0.8, 0.4)), 'wifi_up': lambda: _st(chime((880, 1175, 1568), 0.12, 1.0, 0.45)),
        'heartbeat': lambda: _st(heartbeat(d or 2.0)), 'drone_low': lambda: _st(drone(d or 3.0, 49, 0.35), w=0.5), 'drone_dark': lambda: _st(drone(d or 3.0, 41, 0.4), w=0.5), 'ring_tinnitus': lambda: _st(tinnitus(2.5), w=0.3),
        'sting_low': lambda: sting((38, 45, 50, 53), 2.2, 0.55), 'sting_sad': lambda: sting((45, 52, 57, 60), 2.2, 0.5), 'sting_small': lambda: _st(norm(piano(mtof(50), 1.2) + piano(mtof(56), 1.2), 0.5)), 'mystery': lambda: reverb(chime((587, 698, 880, 1109), 0.12, 2.0, 0.45, celesta), 2.0, 0.4),
        'sneaky': lambda: _st(norm(np.concatenate([pluck(mtof(m), 0.22, 0.7) for m in (50, 53, 50, 56, 55)]), 0.45)), 'silence_hit': lambda: _st(norm(lp(thump(45, 0.8), 150), 0.5)), 'flicker': lambda: _st(norm(hp(noise(0.6), 3000) * (R.random(int(0.6 * SR)) > 0.97), 0.3)),
        'rewind': lambda: _st(rewind(0.8), w=0.4), 'record_stop': lambda: _st(record_stop()), 'flashback': lambda: reverb(_st(norm(whoosh(0.9, 300, 4000, 0.4, 0.5) + 0.6 * shimmer(1.5, 0.4, 76)[: int(0.9 * SR), 0], 0.6), w=0.4), 2.0, 0.35),
        'flashback_warm': lambda: reverb(chime((523, 659, 784, 1047), 0.1, 2.0, 0.5, celesta), 2.0, 0.4), 'world_back': lambda: _st(norm(whoosh(1.0, 100, 2500, 0.8, 0.5) + 0.3 * crowd(1.0, 4, 0.3), 0.55), w=0.5),
        'slowmo_in': lambda: _st(norm(osc(glide(400, 60, 1.0), 1.0, 'saw') * np.exp(-t_(1.0) * 2) * 0.4 + whoosh(1.0, 100, 2000, 0.3, 0.5), 0.6), w=0.5), 'slowmo_out': lambda: _st(norm(osc(glide(60, 400, 0.6), 0.6, 'saw') * 0.3 + whoosh(0.6, 300, 4000, 0.7, 0.5), 0.5), w=0.5),
        'clink': lambda: _st(norm(bell(2600, 0.6) + bell(3900, 0.4), 0.45)), 'clink_slow': lambda: _st(lp(norm(bell(900, 1.2), 0.4), 2000)), 'morph': lambda: _st(norm(osc(glide(300, 1200, 0.6), 0.6, 'tri') * np.sin(np.pi * np.linspace(0, 1, int(0.6 * SR))) * 0.5, 0.4)),
        'string_pluck': lambda: reverb(_st(norm(pluck(mtof(57), 1.2, 0.8) + pluck(mtof(64), 1.2, 0.8), 0.5)), 1.5, 0.3), 'hypno': lambda: _st(norm(osc(220 * (1 + 0.05 * np.sin(2 * np.pi * 4 * t_(2.0))), 2.0, 'sine') * 0.4 * np.sin(np.pi * np.linspace(0, 1, int(2 * SR))), 0.3), w=0.5),
        'engrave': lambda: _st(norm(bp(noise(1.0), 3000, 9000) * (0.5 + 0.5 * np.sin(2 * np.pi * 20 * t_(1.0))), 0.3)), 'sticker': lambda: _st(norm(bp(noise(0.3), 1000, 5000) * np.linspace(1, 0, int(0.3 * SR)), 0.3)), 'sticker_peel': lambda: _st(norm(bp(noise(0.8), 1500, 6000) * np.sin(np.pi * np.linspace(0, 1, int(0.8 * SR))) * (R.random(int(0.8 * SR)) > 0.5), 0.35)),
        'stack': lambda: _st(norm(thump(180, 0.12) + click(1500, 0.04, 0.5), 0.6)), 'chess_place': lambda: _st(norm(thump(300, 0.08) + click(2000, 0.03, 0.6), 0.6)), 'slide_wood': lambda: _st(norm(bp(noise(0.7), 200, 1500) * np.sin(np.pi * np.linspace(0, 1, int(0.7 * SR))), 0.45)),
        'chomp': lambda: _st(norm(lp(noise(0.12), 2500) * env_ad(int(0.12 * SR), 0.002, None, 10) + thump(150, 0.1) * 0.5, 0.5)), 'crunch': lambda: _st(norm(bp(noise(0.25), 800, 6000) * (R.random(int(0.25 * SR)) > 0.6) * env_ad(int(0.25 * SR), 0.002, None, 5), 0.55)), 'chop': lambda: _st(norm(thump(200, 0.1) + click(3000, 0.03, 0.6), 0.6)),
        'sip': lambda: _st(norm(bp(noise(0.4), 800, 3000) * np.sin(np.pi * np.linspace(0, 1, int(0.4 * SR))), 0.25)), 'sour': lambda: _st(wobble(0.6, 0.35, True)), 'toast_pop': lambda: _st(norm(boing(300, 700, 0.3, 0.6) + click(1500, 0.05, 0.6), 0.7)),
        'sizzle': lambda: _st(norm(hp(noise(d or 3.0), 3000) * (0.6 + 0.4 * (R.random(int((d or 3.0) * SR)) > 0.9)), 0.15), w=0.5), 'sizzle_slide': lambda: _st(norm(hp(noise(0.8), 2500) * np.linspace(1, 0, int(0.8 * SR)), 0.3)), 'syrup_pour': lambda: _st(norm(lp(noise(1.5, 'brown'), 400) * (0.6 + 0.4 * np.sin(2 * np.pi * 6 * t_(1.5))), 0.35)),
        'brush': lambda: _st(scribble(1.0, 0.3)), 'tie': lambda: _st(norm(bp(noise(0.3), 1000, 4000) * np.sin(np.pi * np.linspace(0, 1, int(0.3 * SR))), 0.3)), 'rummage': lambda: _st(norm(sum(click(R.uniform(800, 3000), 0.05, 1) for _ in range(1)) , 0.3)),
        'cash': lambda: _st(cash()), 'car_door': lambda: _st(norm(thump(90, 0.3) + click(1200, 0.06, 0.6), 0.7)), 'doorbell': lambda: reverb(_st(norm(np.concatenate([bell(659, 0.5), bell(523, 1.2)]), 0.5)), 1.2, 0.3),
        'handshake': lambda: _st(norm(bp(noise(0.15), 600, 3000) * env_ad(int(0.15 * SR), 0.01, None, 6), 0.35)), 'hair_ruffle': lambda: _st(norm(bp(noise(0.6), 1500, 6000) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t_(0.6))), 0.25)), 'shades_on': lambda: _st(norm(click(2500, 0.03, 1) + ding(3136, 0.6, 0.4), 0.5)), 'shades_off': lambda: _st(norm(click(2000, 0.03, 1) + whoosh(0.3, 1000, 5000, 0.5, 0.4), 0.45)),
        'kneel': lambda: _st(thump(120, 0.15, 0.4)), 'sit_thump': lambda: _st(thump(80, 0.3, 0.6)), 'shrug': lambda: _st(norm(whoosh(0.3, 600, 3000, 0.5, 0.3), 0.3)), 'squint': lambda: _st(squeak(2400, 0.1)), 'twitch': lambda: _st(norm(boing(600, 900, 0.1, 0.4), 0.35)), 'peek': lambda: _st(norm(squeak(1400, 0.15) + 0.3 * pop(900), 0.4)),
        'step': lambda: _st(thump(90, 0.15, 0.4)), 'fstep1': lambda: _st(onestep(0)), 'fstep2': lambda: _st(onestep(1)), 'fwood1': lambda: _st(onestep(0, True)), 'fwood2': lambda: _st(onestep(1, True)), 'step_firm': lambda: _st(thump(80, 0.2, 0.6)), 'footsteps': lambda: _st(steps(d or 2.0, 1.9)), 'footsteps_wood': lambda: _st(steps(d or 2.0, 1.9, wood=True)), 'steps_wood': lambda: _st(steps(d or 1.6, 2.2, wood=True)), 'steps_wood_slow': lambda: _st(steps(d or 2.0, 1.2, wood=True, amp=0.35)),
        'run_steps': lambda: _st(steps(d or 2.0, 3.2, 110)), 'run_small': lambda: _st(steps(d or 2.0, 4.0, 140, 0.35)), 'tap_foot': lambda: _st(steps(d or 3.0, 3.0, 150, 0.25)), 'dog_scurry': lambda: _st(steps(1.0, 8, 250, 0.3)),
        'crowd_murmur': lambda: _st(crowd(d or 3.0, 10, 0.3), w=0.6), 'crowd_hall': lambda: _st(crowd(d or 3.0, 8, 0.22), w=0.6), 'crowd_argue': lambda: _st(crowd(d or 4.0, 8, 0.45, 160, 0.6), w=0.6), 'grumble_crowd': lambda: _st(crowd(2.0, 6, 0.35, 120), w=0.6),
        'crowd_ooh': lambda: reverb(_st(norm(sum(voice(glide(f, f * 1.3, 1.0), 1.0, 'u', 0.1) for f in (180, 220, 260, 300, 340)) * np.sin(np.pi * np.linspace(0, 1, int(SR))), 0.45), w=0.6), 1.0, 0.25),
        'crowd_wow': lambda: reverb(_st(norm(sum(voice(glide(f, f * 0.8, 1.2), 1.2, 'o', 0.1) for f in (200, 240, 290, 330, 380)) * np.sin(np.pi * np.linspace(0, 1, int(1.2 * SR))), 0.5), w=0.6), 1.0, 0.25),
        'crowd_cheer': lambda: _st(norm(applause(2.0, 0.5) + crowd(2.0, 8, 0.4, 260, 1.0), 0.55), w=0.6), 'applause': lambda: _st(applause(d or 4.0), w=0.7), 'clap_small': lambda: _st(norm(clap() , 0.5)),
        'laugh_solo': lambda: _st(laugh(230, 5)), 'laugh_pair': lambda: _st(norm(laugh(230, 4) + np.pad(laugh(170, 4, 6.0, 'a', 0.8), (int(0.1 * SR), 0))[: len(laugh(230, 4))], 0.7), w=0.4), 'kid_laugh': lambda: _st(laugh(380, 6, 7.5, 'i')),
        'laugh_old': lambda: _st(laugh(130, 4, 5.0, 'o')), 'chuckle_old': lambda: _st(laugh(120, 3, 5.5, 'u', 0.7)), 'gibberish_fast': lambda: _st(gibberish(d or 2.0, 260, 14) * 0.7), 'humming': lambda: _st(hum(d or 3.0, 130)),
        'sigh_two': lambda: _st(norm(breath(1.2) + 0.6 * np.pad(breath(1.2, 300, 1800), (int(0.05 * SR), 0))[: int(1.2 * SR)], 0.5), w=0.4), 'sigh_long': lambda: _st(breath(1.8, 300, 2200)), 'sigh_old': lambda: _st(breath(1.5, 250, 1800)), 'breath_in': lambda: _st(breath(0.9, 500, 3000, True) * 0.7),
        'yawn': lambda: _st(norm(voice(glide(260, 160, 1.4), 1.4, 'a', 0.4) * np.sin(np.pi * np.linspace(0, 1, int(1.4 * SR))), 0.45)), 'sniffle': lambda: _st(norm(np.concatenate([bp(noise(0.12), 1000, 5000), np.zeros(int(0.1 * SR)), bp(noise(0.15), 1000, 5000)]), 0.3)),
        'whisper_swell': lambda: _st(norm(bp(noise(1.2, 'pink'), 1500, 6000) * np.sin(np.pi * np.linspace(0, 1, int(1.2 * SR))) ** 2, 0.25), w=0.6), 'grumble': lambda: _st(norm(voice(glide(110, 90, 0.8), 0.8, 'm', 0.3) * np.sin(np.pi * np.linspace(0, 1, int(0.8 * SR))), 0.45)),
        'think_hum': lambda: _st(hum(1.2, 150) * 0.6), 'bark': lambda: _st(bark()), 'dog_growl': lambda: _st(norm(voice(70 * (1 + 0.1 * np.sin(2 * np.pi * 23 * t_(1.6))), 1.6, 'u', 0.8) * np.sin(np.pi * np.linspace(0, 1, int(1.6 * SR))), 0.55)),
        'whimper': lambda: _st(norm(osc(glide(1100, 700, 0.6) * (1 + 0.03 * np.sin(2 * np.pi * 8 * t_(0.6))), 0.6) * np.sin(np.pi * np.linspace(0, 1, int(0.6 * SR))), 0.3)),
        'dog_sigh': lambda: _st(breath(0.8, 300, 1500) * 0.6), 'dog_pant': lambda: _st(norm(np.concatenate([bp(noise(0.12), 800, 3000) * np.sin(np.pi * np.linspace(0, 1, int(0.12 * SR))) for _ in range(6)]), 0.3)),
        'bus_arrive': lambda: _st(norm(engine(3.0, 40, 0.5, -0.2) + 0.5 * np.pad(hiss(0.8), (int(2.1 * SR), 0)), 0.5), w=0.5), 'bus_idle': lambda: _st(engine(d or 4.0, 38, 0.35), w=0.5), 'bus_leave': lambda: _st(engine(3.0, 36, 0.5, 0.6), w=0.5),
        'bus_pass': lambda: swoosh_st(1.4, lo=80, hi=1500, amp=0.7) + 0, 'brakes': lambda: _st(hiss(0.9)), 'heli': lambda: _st(heli(d or 3.0), w=0.5), 'heli_leave': lambda: _st(heli(3.0) * np.linspace(1, 0, int(3 * SR)), w=0.5),
        'crickets': lambda: _st(crickets(d or 3.0), w=0.6), 'night_ambience': lambda: _st(norm(crickets(d or 4.0, 0.12) + lp(noise(d or 4.0, 'brown'), 300) * 0.05, 0.12), w=0.6), 'birds_evening': lambda: _st(birds(d or 3.0, 0.15), w=0.6), 'birds_morning': lambda: _st(birds(d or 3.0, 0.15), w=0.6),
        'tweet_angry': lambda: _st(birds(0.9, 0.35, True)), 'layer_bird': lambda: _st(birds(d or 3.0, 0.2), 0.5), 'layer_fridge': lambda: _st(norm(np.sin(2 * np.pi * 60 * t_(d or 3)) + 0.3 * np.sin(2 * np.pi * 120 * t_(d or 3)), 0.25), -0.6), 'fridge_hum': lambda: _st(norm(np.sin(2 * np.pi * 60 * t_(d or 3)) + 0.4 * np.sin(2 * np.pi * 120 * t_(d or 3)) + 0.05 * lp(noise(d or 3), 300), 0.35)),
        'layer_tv': lambda: _st(norm(bp(gibberish(d or 3.0, 200, 9), 300, 3000), 0.18), 0.7), 'layer_pipes': lambda: _st(norm(lp(noise(d or 3.0, 'brown'), 250) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t_(d or 3.0))), 0.15), -0.3), 'layer_car': lambda: _st(engine(d or 3.0, 50, 0.12), 0.3),
        'fire_loop': lambda: _st(fire(d or 2.0), w=0.5), 'fire_whoosh': lambda: _st(norm(whoosh(1.0, 100, 2000, 0.3, 0.7) + fire(1.0, 0.5), 0.7), w=0.5), 'wind_soft': lambda: _st(norm(bp(noise(d or 3.0, 'pink'), 200, 1200) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.3 * t_(d or 3.0))), 0.15), w=0.7),
        'whistle': lambda: _st(whistle()), 'whistle_coach': lambda: _st(norm(np.sin(2 * np.pi * 2800 * t_(0.5)) * (1 + 0.5 * (np.sin(2 * np.pi * 35 * t_(0.5)) > 0)) * np.sin(np.pi * np.linspace(0, 1, int(0.5 * SR))) ** 0.3, 0.3)),
        'dance_loop': lambda: _st(norm(np.concatenate([pluck(mtof(m), 0.25, 1.2) for m in [72, 76, 79, 76, 74, 77, 81, 77] * 3])[: int((d or 3) * SR)], 0.35)),
        'buzz_no': lambda: _st(norm(lp(osc(110, 0.45, 'square') + 0.6 * osc(116, 0.45, 'saw'), 1800) * env_ad(int(0.45 * SR), 0.005, None, 1.5), 0.45)),
        'clock_chime': lambda: reverb(_st(norm(np.concatenate([bell(523, 0.7)[: int(0.6 * SR)], bell(659, 0.7)[: int(0.6 * SR)], bell(587, 0.7)[: int(0.6 * SR)], bell(392, 1.8)]), 0.5)), 1.6, 0.35),
    }
    fn = L.get(name)
    if fn is None:
        for key, alt in (('whoosh', 'whoosh'), ('pop', 'pop'), ('ding', 'ding'), ('click', 'click_small'), ('step', 'step'), ('laugh', 'laugh_solo'), ('crowd', 'crowd_murmur')):
            if key in name: fn = L[alt]; break
    if fn is None:
        print('  [sfx] unknown, using pop:', name); fn = L['pop']
    x = fn()
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1: x = _st(x)
    if d and len(x) > int(d * SR) + int(0.3 * SR) and name not in ('cut',):
        n = int(d * SR) + int(0.25 * SR); x = x[:n].copy(); k = int(0.25 * SR); x[-k:] *= np.linspace(1, 0, k)[:, None]
    return x
