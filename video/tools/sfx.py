"""Synthesize subtle cartoon SFX procedurally and mix them under the voiceover.
usage: python3 tools/sfx.py  -> build/mix.wav (48 kHz stereo) and build/sfx/*.wav previews
"""
import json, os, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
ROOT = os.path.join(os.path.dirname(__file__), '..')
B = os.path.join(ROOT, 'build')
rng = np.random.default_rng(7)


def T(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def sos(kind, f, order=2):
    return signal.butter(order, f, btype=kind, fs=SR, output='sos')
def bp(x, lo, hi, o=2): return signal.sosfilt(sos('bandpass', [lo, hi], o), x)
def lp(x, f, o=2): return signal.sosfilt(sos('lowpass', f, o), x)
def hp(x, f, o=2): return signal.sosfilt(sos('highpass', f, o), x)
def env(d, a=0.005, r=None, curve=1.0):
    t = T(d); n = len(t)
    e = np.minimum(1, t / max(a, 1e-4))
    if r is None: r = d - a
    rel = np.clip((d - t) / max(r, 1e-4), 0, 1) ** curve
    return e * rel
def expd(d, k, a=0.002):
    t = T(d); return np.minimum(1, t / a) * np.exp(-t * k)
def sine_sweep(d, f0, f1, kind='exp'):
    t = T(d)
    f = f0 * (f1 / f0) ** (t / d) if kind == 'exp' else f0 + (f1 - f0) * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def tone(d, f, ph=0): return np.sin(2 * np.pi * f * T(d) + ph)
def saw(d, f):
    t = T(d); f = np.broadcast_to(f, t.shape); ph = np.cumsum(f) / SR
    return 2 * (ph % 1) - 1
def sq(d, f): return np.sign(tone(d, f))
def place(dst, src, at):
    i = int(at * SR)
    if i >= len(dst): return dst
    n = min(len(src), len(dst) - i); dst[i:i + n] += src[:n]; return dst
def seq(d, items):
    out = np.zeros(int(d * SR))
    for at, s in items: place(out, s, at)
    return out
def bell(d, f, partials=((1, 1), (2.76, 0.5), (5.4, 0.25), (8.9, 0.12)), k=4):
    out = np.zeros(int(d * SR))
    for m, g in partials: out += g * tone(d, f * m) * expd(d, k * (0.7 + m * 0.3))
    return out
def norm(x, peak=1.0):
    m = np.max(np.abs(x)) or 1
    return x / m * peak
def fade(x, a=0.003, r=0.02):
    n = len(x); e = np.ones(n)
    na, nr = min(int(a * SR), n // 4), min(int(r * SR), n // 3)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return x * e


# ---------------------------------------------------------------- sounds
def s_whoosh():
    d = 0.5; x = noise(d); t = T(d)
    fc = 300 * (12 ** np.sin(np.pi * t / d))
    out = np.zeros_like(x)
    for i in range(0, len(x), 480):  # time-varying bandpass in blocks
        c = fc[i]; blk = slice(max(0, i - 960), i + 480)
        y = bp(x[blk], c * 0.6, min(c * 1.6, 20000))
        out[i:i + 480] = y[-len(out[i:i + 480]):]
    return out * np.sin(np.pi * t / d) ** 2
def s_pop():
    d = 0.09; return sine_sweep(d, 900, 260) * expd(d, 45) + 0.2 * hp(noise(d), 2000) * expd(d, 200)
def s_ding(): return bell(1.4, 1318, k=3)
def s_stamp():
    d = 0.3; return 1.0 * sine_sweep(d, 140, 55) * expd(d, 22) + 0.6 * lp(noise(d), 1800) * expd(d, 40)
def s_sting():
    d = 1.6; t = T(d); out = np.zeros_like(t)
    for at, notes in ((0, (110, 130.8, 164.8)), (0.32, (103.8, 123.5, 155.6))):
        dd = d - at; seg = np.zeros(int(dd * SR))
        for f in notes: seg += saw(dd, f * (1 + 0.003 * np.sin(2 * np.pi * 5 * T(dd))))
        seg = lp(seg, 1400) * expd(dd, 2.2 if at else 9)
        place(out, seg, at)
    return out + 0.6 * sine_sweep(d, 55, 50) * expd(d, 2.5)
def s_tick(): d = 0.03; return hp(noise(d), 3000) * expd(d, 400) + 0.5 * tone(d, 2400) * expd(d, 300)
def s_click(): d = 0.02; return hp(noise(d), 1500) * expd(d, 600)
def s_clock(): return seq(2.1, [(i * 0.5, s_tick() * (1 if i % 2 == 0 else 0.7)) for i in range(4)])
def s_snore():
    d = 1.8; t = T(d)
    inh = bp(noise(d), 80, 500) * (1 + 0.8 * np.sin(2 * np.pi * 28 * t)) * np.clip(np.sin(np.pi * t / 1.0), 0, 1) * (t < 1.0)
    exh = bp(noise(d), 600, 1800) * 0.35 * np.clip(np.sin(np.pi * (t - 1.0) / 0.8), 0, 1) * (t >= 1.0)
    whistle = 0.15 * sine_sweep(d, 900, 700) * np.clip(np.sin(np.pi * (t - 1.05) / 0.7), 0, 1) * (t >= 1.05)
    return inh + exh + whistle
def s_squeak():
    d = 0.22; t = T(d); f = 1700 + 700 * np.sin(np.pi * t / d) + 40 * np.sin(2 * np.pi * 30 * t)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.01, 0.08)
def s_wind():
    d = 3.0; t = T(d); x = lp(noise(d), 700) + 0.4 * bp(noise(d), 600, 1400)
    return x * (0.6 + 0.4 * np.sin(2 * np.pi * 0.5 * t + 1)) * env(d, 0.8, 1.2)
def s_crowd():
    d = 3.0; t = T(d); out = np.zeros_like(t)
    for _ in range(18):
        f = rng.uniform(250, 900); am = 0.5 + 0.5 * np.sin(2 * np.pi * rng.uniform(2, 6) * t + rng.uniform(0, 6))
        out += bp(noise(d), f, f * 2.2) * am
    return out * env(d, 0.4, 0.9)
def s_register():
    d = 1.0; return seq(d, [(0, 0.8 * hp(noise(0.06), 1500) * expd(0.06, 60)), (0.05, 0.5 * lp(noise(0.08), 900) * expd(0.08, 50)),
                           (0.12, bell(0.9, 2093, k=4)), (0.12, 0.6 * bell(0.9, 2637, k=4))])
def s_step(): d = 0.12; return lp(noise(d), 400) * expd(d, 40) + 0.6 * sine_sweep(d, 90, 60) * expd(d, 35)
def s_steps(): return seq(1.8, [(i * 0.42, s_step() * (0.8 + 0.2 * (i % 2))) for i in range(4)])
def s_cardrive():
    d = 3.2; t = T(d); f = 38 + 6 * np.sin(np.pi * t / d)
    eng = lp(saw(d, f) + 0.5 * saw(d, f * 2.01), 300)
    road = lp(noise(d), 500) * 0.5
    return (eng + road) * np.sin(np.pi * t / d) ** 1.5
def s_carstart():
    d = 2.2; t = T(d); crank = np.zeros_like(t)
    for i in range(6): place(crank, lp(noise(0.08), 600) * expd(0.08, 30), 0.05 + i * 0.11)
    f = np.where(t < 0.8, 30, 30 + 25 * np.exp(-(t - 0.8) * 3) + 6)
    eng = lp(saw(d, f), 350) * np.clip((t - 0.75) * 6, 0, 1) * env(d, 0.01, 0.5)
    return crank * 0.8 + eng
def s_gulp():
    d = 0.3; return seq(d, [(0, sine_sweep(0.12, 300, 120) * expd(0.12, 25)), (0.04, 0.4 * lp(noise(0.1), 600) * expd(0.1, 40))])
def s_scream():  # cartoon baby wail
    d = 1.4; t = T(d); f = 520 + 120 * np.sin(np.pi * t / d) + 25 * np.sin(2 * np.pi * 7 * t)
    src = saw(d, f); v = bp(src, 700, 1300) + 0.7 * bp(src, 2200, 3200) + 0.3 * bp(src, 300, 600)
    return v * env(d, 0.08, 0.4)
def s_cry():
    d = 1.6; t = T(d); out = np.zeros_like(t)
    for at in (0, 0.75):
        dd = 0.7; tt = T(dd); f = 480 + 90 * np.sin(np.pi * tt / dd) + 30 * np.sin(2 * np.pi * 8 * tt)
        s = saw(dd, f); v = (bp(s, 800, 1400) + 0.6 * bp(s, 2300, 3000)) * env(dd, 0.06, 0.25)
        place(out, v, at)
    return out
def s_ring():
    notes = [1047, 1319, 1568, 1319, 1047, 1319, 1568, 2093]
    return seq(1.9, [(i * 0.13 + (0.7 if i >= 4 else 0), bell(0.5, f, ((1, 1), (3.9, 0.3)), k=9)) for i, f in enumerate(notes)])
def s_paper():
    d = 0.55; t = T(d); am = np.abs(lp(noise(d), 40)); am /= am.max()
    return bp(noise(d), 1500, 7000) * am * env(d, 0.02, 0.2)
def s_plane():
    d = 3.5; t = T(d); x = lp(noise(d), 900) + 0.3 * bp(noise(d), 1500, 3000)
    return x * np.sin(np.pi * t / d) ** 2
def s_jet():
    d = 2.6; t = T(d); x = np.zeros_like(t)
    f = 400 + 3000 * np.sin(np.pi * t / d) ** 2
    raw = noise(d)
    for i in range(0, len(x), 960):
        blk = raw[max(0, i - 1920): i + 960]; y = bp(blk, f[i] * 0.4, min(f[i] * 1.5, 20000)); x[i:i + 960] = y[-len(x[i:i + 960]):]
    return (x + 0.6 * lp(raw, 300)) * np.sin(np.pi * t / d) ** 2
def s_flush():
    d = 2.2; t = T(d); x = bp(noise(d), 200, 2500) * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * t))
    bub = np.zeros_like(t)
    for _ in range(25):
        at = rng.uniform(0.2, 1.9); f0 = rng.uniform(300, 900)
        place(bub, 0.4 * sine_sweep(0.06, f0, f0 * 1.8) * expd(0.06, 50), at)
    return (x + bub) * env(d, 0.15, 1.2)
def metal_hit(d=0.5, f=None, k=12):
    f = f or rng.uniform(1800, 4200)
    return bell(d, f, ((1, 1), (1.47, 0.6), (2.09, 0.4), (2.56, 0.3)), k=k)
def s_clatter():
    return seq(1.0, [(at, metal_hit(0.5) * g) for at, g in ((0, 1), (0.11, 0.7), (0.19, 0.5), (0.33, 0.35), (0.42, 0.25), (0.55, 0.15))])
def s_thud(): d = 0.35; return sine_sweep(d, 110, 45) * expd(d, 14) + 0.5 * lp(noise(d), 600) * expd(d, 35)
def clap1(): d = 0.08; return bp(noise(d), 900, 4000) * expd(d, 70)
def s_clap(): return seq(1.0, [(i * 0.28, clap1()) for i in range(3)])
def s_applause():
    d = 3.0; t = T(d); out = np.zeros_like(t)
    for _ in range(220): place(out, clap1() * rng.uniform(0.3, 1), rng.uniform(0, 2.8))
    return out * env(d, 0.3, 1.2)
def s_door():
    return seq(0.6, [(0, 0.5 * s_click()), (0.03, metal_hit(0.15, 2500, 40) * 0.3), (0.12, s_thud() * 0.9)])
def s_cheer():
    d = 2.6; t = T(d); out = np.zeros_like(t)
    for _ in range(16):
        f = rng.uniform(500, 1400); am = 0.6 + 0.4 * np.sin(2 * np.pi * rng.uniform(3, 7) * t)
        out += bp(noise(d), f, f * 1.7) * am
    out += 0.4 * s_applause()[:len(t)]
    return out * env(d, 0.15, 1.2)
def s_munch():
    out = np.zeros(int(0.9 * SR))
    for i in range(3):
        d = 0.14; place(out, bp(noise(d), 1200, 6000) * expd(d, 22) * (np.abs(lp(noise(d), 300)) * 4 + 0.3), i * 0.26)
    return out
def s_buckle(): return seq(0.4, [(0, metal_hit(0.12, 3200, 60)), (0.16, metal_hit(0.15, 2600, 50) * 0.9), (0.16, s_click())])
def s_shimmer():
    d = 1.4; out = np.zeros(int(d * SR))
    for i in range(14): place(out, 0.5 * bell(0.6, rng.uniform(2500, 6000), ((1, 1),), k=8), i * 0.06 + rng.uniform(0, 0.03))
    return out * env(d, 0.01, 0.8)
def s_heartbeat():
    def lub(g): d = 0.16; return g * sine_sweep(d, 70, 45) * expd(d, 25)
    return seq(1.8, [(0, lub(1)), (0.2, lub(0.7)), (0.9, lub(1)), (1.1, lub(0.7))])
def s_record():
    d = 0.5; t = T(d); f = 2000 * (1 - 0.8 * np.sin(np.pi * t / d * 1.5) ** 2) + 300
    x = noise(d); y = np.zeros_like(x)
    for i in range(0, len(x), 480):
        blk = x[max(0, i - 960): i + 480]; z = bp(blk, f[i] * 0.7, f[i] * 1.4); y[i:i + 480] = z[-len(y[i:i + 480]):]
    return y * env(d, 0.01, 0.15)
def s_splash():
    d = 1.0; out = hp(noise(d), 800) * expd(d, 6)
    for _ in range(14):
        f0 = rng.uniform(500, 1600); place(out, 0.5 * sine_sweep(0.05, f0, f0 * 2) * expd(0.05, 60), rng.uniform(0.05, 0.8))
    return out
def s_buzz():
    one = lambda: lp(sq(0.35, 160) * (0.6 + 0.4 * sq(0.35, 25)), 900) * env(0.35, 0.01, 0.05)
    return seq(0.9, [(0, one()), (0.5, one())])
def s_coins(): return seq(1.0, [(rng.uniform(0, 0.5), metal_hit(0.5, rng.uniform(3000, 5500), 9) * rng.uniform(0.4, 1)) for _ in range(8)])
def s_wrench(): return seq(0.9, [(i * 0.09, seq(0.04, [(0, hp(noise(0.02), 2000) * expd(0.02, 300)), (0, 0.3 * metal_hit(0.04, 3500, 120))])) for i in range(9)])
def s_crickets():
    d = 3.0; out = np.zeros(int(d * SR))
    for at in np.arange(0.1, 2.7, 0.55):
        ch = tone(0.18, 4600) * (0.5 + 0.5 * sq(0.18, 32)) * env(0.18, 0.01, 0.05)
        place(out, ch, at + rng.uniform(0, 0.05)); place(out, 0.5 * tone(0.15, 5100) * (0.5 + 0.5 * sq(0.15, 36)) * env(0.15, 0.01, 0.05), at + 0.27)
    return out
def s_drawer():
    d = 0.7; t = T(d); slide = bp(noise(d), 200, 1500) * (np.abs(lp(noise(d), 60)) * 3 + 0.4) * env(d, 0.05, 0.2) * (t < 0.5)
    return slide + seq(d, [(0.48, 0.8 * s_thud()), (0.5, 0.3 * metal_hit(0.2, 1800, 20))])
def s_drag():
    d = 1.1; t = T(d); return bp(noise(d), 150, 1200) * (np.abs(lp(noise(d), 25)) * 4 + 0.3) * env(d, 0.1, 0.3)
def s_boing():
    d = 0.7; t = T(d); f = 220 * (1 + 0.5 * np.sin(2 * np.pi * 12 * t) * np.exp(-t * 4)) * (1 + t)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * expd(d, 5)
def s_gasp():
    d = 0.7; t = T(d); out = np.zeros_like(t)
    for _ in range(10): f = rng.uniform(700, 2000); out += bp(noise(d), f, f * 1.6)
    return out * np.clip(np.sin(np.pi * t / 0.6), 0, 1) ** 2 * (t < 0.6)
def s_clink(): return seq(0.8, [(0, bell(0.7, 3100, ((1, 1), (2.32, 0.5), (4.25, 0.3)), k=7)), (0.12, 0.5 * bell(0.6, 3400, ((1, 1), (2.32, 0.4)), k=8))])
def s_zipper():
    d = 0.6; out = np.zeros(int(d * SR)); at = 0; gap = 0.03
    while at < 0.5: place(out, s_click() * 0.6, at); at += gap; gap = max(gap * 0.93, 0.01)
    return out
def s_drumroll():
    d = 1.6; t = T(d); sn = bp(noise(d), 1500, 7000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 14 * t)))
    return sn * np.clip(t / d, 0.15, 1) * env(d, 0.05, 0.08)
def s_radio():
    d = 1.4; t = T(d); st = bp(noise(d), 500, 5000) * 0.6
    tn = 0.3 * sine_sweep(d, 600, 1300) * (t > 0.7)
    return (st * (1 - 0.6 * (t > 0.9)) + tn) * env(d, 0.05, 0.3)
def s_cartroll():
    d = 1.6; t = T(d); r = lp(noise(d), 1200) * (0.4 + np.abs(lp(noise(d), 80)) * 5)
    return r * env(d, 0.15, 0.5) + 0.2 * seq(d, [(i * 0.23, metal_hit(0.1, 2200, 50)) for i in range(6)])
def s_ice():
    d = 1.0; crack = np.zeros(int(d * SR))
    for _ in range(12): place(crack, hp(noise(0.015), 3000) * expd(0.015, 300) * rng.uniform(0.3, 1), rng.uniform(0, 0.25))
    return crack + 0.6 * s_shimmer()[:int(d * SR)]
def s_slip():
    d = 0.5; return sine_sweep(d, 500, 1800) * env(d, 0.02, 0.1) * 0.6 + 0.4 * s_whoosh()[:int(d * SR)]
def s_burp():
    d = 0.55; t = T(d); f = 95 + 15 * np.sin(np.pi * t / d)
    src = saw(d, f) * (0.7 + 0.3 * np.abs(lp(noise(d), 120)) * 3)
    return (bp(src, 300, 700) + 0.5 * bp(src, 900, 1300)) * env(d, 0.03, 0.2)
def s_lock(): return seq(0.4, [(0, s_click()), (0.07, metal_hit(0.2, 1900, 30) * 0.6), (0.08, 0.5 * s_thud()[:int(0.15 * SR)])])
def s_alarm():
    beep = lambda: sq(0.07, 2200) * env(0.07, 0.003, 0.01)
    items = []
    for g in range(3):
        for k in range(4): items.append((g * 0.6 + k * 0.1, beep()))
    return lp(seq(1.9, items), 6000)
def s_wrong(): return lp(seq(0.9, [(0, sq(0.3, 180) * env(0.3, 0.01, 0.05)), (0.35, sq(0.45, 140) * env(0.45, 0.01, 0.1))]), 2500)
def s_beep(): return tone(0.22, 1000) * env(0.22, 0.005, 0.03)
def s_bleep(): return tone(0.6, 1000) * env(0.6, 0.005, 0.02)
def s_magnet(): return seq(0.2, [(0, s_click()), (0.005, 0.6 * metal_hit(0.1, 2800, 60))])
def s_tape():
    d = 0.45; t = T(d); return bp(noise(d), 1500, 9000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 70 * t))) * env(d, 0.02, 0.1)
def s_knock():
    k1 = lambda: (bp(noise(0.1), 150, 600) * 0.6 + tone(0.1, 190)) * expd(0.1, 45)
    return seq(0.8, [(0, k1()), (0.2, k1()), (0.4, k1())])
def s_mailbox(): return seq(0.9, [(0, metal_hit(0.8, 620, 6)), (0, 0.5 * metal_hit(0.8, 910, 7)), (0, 0.4 * s_thud())])
def s_laughtrack():
    d = 2.6; t = T(d); out = np.zeros_like(t)
    for _ in range(14):
        f = rng.uniform(400, 1100); rate = rng.uniform(4.5, 6.5); ph = rng.uniform(0, 6)
        am = np.clip(np.sin(2 * np.pi * rate * t + ph), 0, 1) ** 2
        out += (bp(noise(d), f, f * 1.5) + 0.5 * bp(saw(d, f / 3), f, f * 1.8)) * am
    return out * env(d, 0.1, 1.4)
def s_spit(): d = 0.25; return bp(noise(d), 800, 6000) * expd(d, 18) + seq(d, [(0.05, 0.3 * sine_sweep(0.05, 600, 1500))])
def s_scissors():
    snip = lambda: seq(0.06, [(0, hp(noise(0.05), 2500) * expd(0.05, 60)), (0, 0.4 * metal_hit(0.06, 4200, 80))])
    return seq(0.6, [(0, snip()), (0.25, snip())])
def s_fridge():
    d = 1.4; t = T(d); seal = bp(noise(0.25), 200, 1200) * expd(0.25, 14)
    hum = 0.25 * lp(saw(d, 60), 250) * env(d, 0.3, 0.5)
    return seq(d, [(0, seal), (0.05, 0.4 * s_click())]) + hum
def s_pen():
    d = 0.7; t = T(d); return bp(noise(d), 2000, 7000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 9 * t))) * env(d, 0.03, 0.1)
def s_static(): d = 1.0; return bp(noise(d), 800, 8000) * env(d, 0.02, 0.2)
def s_hush(): d = 1.0; return hp(noise(d), 2500) * env(d, 0.15, 0.4)
def s_snowslide():
    d = 1.2; t = T(d); return lp(noise(d), 1200) * np.sin(np.pi * t / d) ** 2 + seq(d, [(1.0, 0.6 * s_thud()[:int(0.2 * SR)])])
def s_wipers():
    sw = lambda: bp(noise(0.5), 300, 2000) * np.sin(np.pi * T(0.5) / 0.5) ** 2 * 0.5
    return seq(1.6, [(0, sw()), (0.45, 0.4 * s_thud()[:int(0.1 * SR)]), (0.8, sw()), (1.25, 0.4 * s_thud()[:int(0.1 * SR)])])
def s_tv(): return seq(0.9, [(0, s_click()), (0.02, 0.5 * s_static()[:int(0.35 * SR)] * expd(0.35, 8)), (0.02, 0.15 * tone(0.8, 15000 / 2) * expd(0.8, 3))])
def s_trash(): return seq(1.0, [(0, 0.8 * s_thud()), (0.02, 0.5 * s_paper()), (0.05, 0.4 * metal_hit(0.4, 900, 10))])
def s_pen_click(): return s_click()

SOUNDS = {k[2:]: v for k, v in globals().items() if k.startswith('s_') and callable(v)}
# loudness of each sound (peak, before the per-cue volume); ambience and textures lower
LEVEL = dict(whoosh=0.45, pop=0.45, ding=0.35, stamp=0.6, sting=0.5, tick=0.45, click=0.35, clock=0.45, snore=0.35, squeak=0.2,
             wind=0.3, crowd=0.3, register=0.4, step=0.45, steps=0.45, cardrive=0.28, carstart=0.3, gulp=0.45, scream=0.22, cry=0.22,
             ring=0.35, paper=0.4, plane=0.35, jet=0.4, flush=0.4, clatter=0.4, thud=0.5, clap=0.45, applause=0.35, door=0.5,
             cheer=0.35, munch=0.45, buckle=0.4, shimmer=0.3, heartbeat=0.6, record=0.4, splash=0.4, buzz=0.22, coins=0.35, wrench=0.35,
             crickets=0.2, drawer=0.45, drag=0.35, boing=0.28, gasp=0.3, clink=0.3, zipper=0.35, drumroll=0.35, radio=0.3, cartroll=0.35,
             ice=0.35, slip=0.22, burp=0.4, lock=0.45, alarm=0.15, wrong=0.18, beep=0.15, bleep=0.18, magnet=0.4, tape=0.35, knock=0.55,
             mailbox=0.4, laughtrack=0.3, spit=0.35, scissors=0.4, fridge=0.4, pen=0.35, static=0.25, hush=0.3, snowslide=0.4,
             wipers=0.35, tv=0.35, trash=0.45)
CARD_SFX = {'stamp': ('stamp', 0.55), 'phone': ('pop', 0.45), 'clock': ('tick', 0.7), 'count': ('pop', 0.5), 'checklist': ('pop', 0.45)}
NO_CARD_SFX = {'tvbug', 'white', 'crosshair'}


def render(name):
    x = SOUNDS[name]()
    x = fade(np.nan_to_num(x), 0.002, 0.03)
    return norm(x, LEVEL.get(name, 0.35))


def main():
    cues = json.load(open(os.path.join(B, 'cues.json')))
    sr, vo = wavfile.read(os.path.join(B, 'vo.wav')); assert sr == SR
    vo = vo.astype(np.float32) / 32768.0
    if vo.ndim > 1: vo = vo.mean(1)
    dur = len(vo) / SR
    events = [(c['t'], c['name'], c.get('vol', 1)) for c in cues['sfx']]
    # soft pop / stamp when an on-screen card appears and no hand-placed cue is near
    explicit = sorted(e[0] for e in events)
    for cd in cues['cards']:
        if cd['k'] in NO_CARD_SFX or cd['t'] is None: continue
        if any(abs(cd['t'] - t) < 0.35 for t in explicit): continue
        nm, v = CARD_SFX.get(cd['k'], ('pop', 0.35))
        events.append((cd['t'] + 0.02, nm, v)); explicit.append(cd['t'])
    missing = sorted({n for _, n, _ in events if n not in SOUNDS})
    if missing: print('MISSING', missing); sys.exit(1)
    cache = {}
    L = np.zeros(len(vo), np.float64); R = np.zeros(len(vo), np.float64)
    for i, (t, nm, v) in enumerate(sorted(events)):
        if nm not in cache: cache[nm] = render(nm)
        x = cache[nm] * v
        pan = 0.5 + 0.18 * np.sin(i * 2.3)  # gentle stereo spread
        place(L, x * np.sqrt(1 - pan) * 1.41, max(0, t)); place(R, x * np.sqrt(pan) * 1.41, max(0, t))
    # duck SFX a little under speech
    e = np.abs(vo); e = signal.sosfilt(sos('lowpass', 8, 1), e); e = np.clip(e / (np.percentile(e, 95) + 1e-6), 0, 1)
    duck = 1 - 0.35 * e
    L *= duck; R *= duck
    mixL = vo + L; mixR = vo + R
    peak = max(np.max(np.abs(mixL)), np.max(np.abs(mixR)))
    if peak > 0.98: mixL *= 0.98 / peak; mixR *= 0.98 / peak
    out = np.stack([mixL, mixR], 1)
    wavfile.write(os.path.join(B, 'mix.wav'), SR, (out * 32767).astype(np.int16))
    sfx_only = np.stack([L, R], 1); sfx_only /= max(1, np.max(np.abs(sfx_only)))
    wavfile.write(os.path.join(B, 'sfx_only.wav'), SR, (sfx_only * 32767).astype(np.int16))
    os.makedirs(os.path.join(B, 'sfx'), exist_ok=True)
    for nm, x in cache.items(): wavfile.write(os.path.join(B, 'sfx', nm + '.wav'), SR, (x * 32767).astype(np.int16))
    print(len(events), 'events,', len(cache), 'sounds, dur', round(dur, 2), 'peak', round(peak, 3))


if __name__ == '__main__':
    main()
