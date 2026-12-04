# Synthesize the (few, quiet) sound effects and write them as one track
# aligned with the voiceover.   python3 tools/sfx.py out.wav duration_s
import sys, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(7)


def env(n, a=0.004, d=0.2):
    t = np.arange(n) / SR
    e = np.exp(-t / d)
    na = max(1, int(a * SR))
    e[:na] *= np.linspace(0, 1, na)
    return e


def lowpass(x, fc):
    k = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - k) * v + k * acc
        y[i] = acc
    return y


def highpass(x, fc):
    return x - lowpass(x, fc)


def tone(f, dur, d=0.3, harm=(1.0, 0.3, 0.1)):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * (i + 1) * t) for i, a in enumerate(harm))
    return s * env(n, 0.005, d)


def chime():
    a = tone(659.3, 1.2, 0.45)
    b = tone(523.3, 1.6, 0.6)
    out = np.zeros(int(2.2 * SR))
    out[: len(a)] += a
    o = int(0.55 * SR)
    out[o : o + len(b)] += b
    return out


def knock():
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * 115 * t) * env(n, 0.001, 0.035)
    click = lowpass(rng.standard_normal(n), 1800) * env(n, 0.0005, 0.012) * 1.6
    return body + click


def shutter():
    out = np.zeros(int(0.2 * SR))
    for off, g in ((0.0, 1.0), (0.085, 0.7)):
        n = int(0.025 * SR)
        c = highpass(rng.standard_normal(n), 2500) * env(n, 0.0003, 0.006) * g
        o = int(off * SR)
        out[o : o + n] += c
    return out


def honk(dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.sign(np.sin(2 * np.pi * 392 * t)) + np.sign(np.sin(2 * np.pi * 494 * t))
    s = lowpass(s, 1400)
    e = np.ones(n)
    a, r = int(0.02 * SR), int(0.05 * SR)
    e[:a] = np.linspace(0, 1, a)
    e[-r:] = np.linspace(1, 0, r)
    return s * e * 0.5


def bark():
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    f = 620 - 260 * t / t[-1]
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)
    s += 0.35 * lowpass(rng.standard_normal(n), 2500)
    return lowpass(s, 2200) * env(n, 0.008, 0.06)


def ringback(dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = 0.5 * (np.sin(2 * np.pi * 440 * t) + np.sin(2 * np.pi * 480 * t))
    e = np.ones(n)
    a = int(0.03 * SR)
    e[:a] = np.linspace(0, 1, a)
    e[-a:] = np.linspace(1, 0, a)
    return s * e


def buzz():
    out = np.zeros(int(1.0 * SR))
    for off in (0.0, 0.5):
        n = int(0.32 * SR)
        t = np.arange(n) / SR
        s = np.sin(2 * np.pi * 165 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * t))
        s += 0.25 * lowpass(rng.standard_normal(n), 600)
        e = np.ones(n)
        a = int(0.015 * SR)
        e[:a] = np.linspace(0, 1, a)
        e[-a:] = np.linspace(1, 0, a)
        o = int(off * SR)
        out[o : o + n] += s * e
    return out


def ding():
    a = tone(1568, 0.5, 0.14, (1.0, 0.15))
    b = tone(2093, 0.7, 0.2, (1.0, 0.15))
    out = np.zeros(int(0.9 * SR))
    out[: len(a)] += a
    o = int(0.11 * SR)
    out[o : o + len(b)] += b
    return out


def crunch():
    n = int(0.11 * SR)
    s = np.zeros(n)
    for _ in range(14):
        p = rng.integers(0, n - 300)
        m = int(rng.integers(40, 200))
        s[p : p + m] += rng.standard_normal(m) * np.exp(-np.arange(m) / (m / 3))
    s = highpass(lowpass(s, 5000), 700)
    return s * env(n, 0.002, 0.05)


def thump():
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    f = 95 - 30 * t / t[-1]
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.09)
    s += lowpass(rng.standard_normal(n), 900) * env(n, 0.001, 0.03) * 0.8
    # small rattle of things on the table
    r = np.zeros(n)
    for k in range(5):
        o = int((0.03 + k * 0.035) * SR)
        m = int(0.01 * SR)
        r[o : o + m] += highpass(rng.standard_normal(m), 3000) * (0.5 - k * 0.08)
    return s + r * 0.6


def rustle(dur=0.7):
    n = int(dur * SR)
    x = highpass(lowpass(rng.standard_normal(n), 3500), 400)
    t = np.arange(n) / SR
    e = np.sin(np.pi * t / dur) ** 2 * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * t))
    return x * e


def latch():
    out = np.zeros(int(0.5 * SR))
    for off, g in ((0.0, 1.0), (0.07, 0.6)):
        n = int(0.03 * SR)
        c = highpass(rng.standard_normal(n), 1200) * env(n, 0.0004, 0.006) * g
        t = np.arange(n) / SR
        c += np.sin(2 * np.pi * 900 * t) * env(n, 0.0005, 0.01) * 0.5 * g
        o = int(off * SR)
        out[o : o + n] += c
    # air of the door swinging
    n = int(0.4 * SR)
    t = np.arange(n) / SR
    air = lowpass(rng.standard_normal(n), 700) * np.sin(np.pi * t / t[-1]) ** 2 * 0.35
    o = int(0.1 * SR)
    out[o : o + n] += air
    return out


def bump():
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    f = 80 - 20 * t / t[-1]
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.07)
    s += lowpass(rng.standard_normal(n), 700) * env(n, 0.001, 0.025) * 0.6
    return s


def square(f, dur, d=0.08):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * k * t) / k for k in (1, 3, 5, 7))
    e = env(n, 0.002, d)
    r = int(0.01 * SR)
    e[-r:] *= np.linspace(1, 0, r)
    return s * e


def game_blips(seq, step=0.11, d=0.07):
    out = np.zeros(int((len(seq) * step + 0.4) * SR))
    for i, m in enumerate(seq):
        if m is None:
            continue
        b = square(440 * 2 ** ((m - 69) / 12), step * 1.4, d)
        o = int(i * step * SR)
        out[o : o + len(b)] += b
    return out


def pew():
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    f = 1400 * np.exp(-t / 0.05) + 250
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * env(n, 0.001, 0.05)
    return lowpass(s, 3000)


def sparkle(dur=1.2, k=9):
    out = np.zeros(int((dur + 0.6) * SR))
    for i in range(k):
        f = float(rng.choice([2093, 2349, 2637, 3136, 3520, 4186]))
        b = tone(f, 0.5, 0.12, (1.0, 0.1))
        o = int((i / k) * dur * SR + rng.random() * 0.04 * SR)
        out[o : o + len(b)] += b * (0.6 + 0.4 * rng.random())
    return out


def cup():
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * 2350 * t) * 0.6 + np.sin(2 * np.pi * 3710 * t) * 0.35 + np.sin(2 * np.pi * 5120 * t) * 0.2) * env(n, 0.0005, 0.06)
    s += lowpass(rng.standard_normal(n), 1200) * env(n, 0.0005, 0.012) * 0.8
    return s


def taps(dur=1.3):
    out = np.zeros(int((dur + 0.1) * SR))
    t = 0.0
    while t < dur:
        n = int(0.012 * SR)
        c = highpass(rng.standard_normal(n), 2000) * env(n, 0.0002, 0.003) * (0.6 + 0.4 * rng.random())
        o = int(t * SR)
        out[o : o + n] += c
        t += 0.09 + rng.random() * 0.08
    return out


def shop_bell():
    out = np.zeros(int(1.6 * SR))
    for off, g in ((0.0, 1.0), (0.13, 0.7), (0.24, 0.5), (0.4, 0.3)):
        n = int(1.1 * SR)
        t = np.arange(n) / SR
        b = sum(a * np.sin(2 * np.pi * f * t + rng.random() * 6) for f, a in ((2490, 1.0), (3380, 0.5), (4620, 0.3), (6100, 0.15)))
        b *= env(n, 0.001, 0.28) * g
        o = int(off * SR)
        out[o : o + n] += b
    return out


def norm(x, peak_db):
    return x / (np.max(np.abs(x)) + 1e-9) * (10 ** (peak_db / 20))


# (time s, sound, peak dBFS, pan -1..1)
EVENTS = [
    (0.05, norm(chime(), -33), 0.0),  # airport PA chime
    (133.3, norm(ringback(1.3), -34), 0.0),  # calling Ethan
    (225.45, norm(knock(), -27), -0.2),  # knock knock knock
    (225.67, norm(knock(), -28), -0.2),
    (225.89, norm(knock(), -27), -0.2),
    (347.2, norm(shutter(), -29), 0.1),  # phone camera
    (609.72, norm(honk(0.22), -33), 0.4),  # distant car
    (610.02, norm(honk(0.38), -33), 0.4),
    (611.95, norm(bark(), -33), -0.4),  # distant dog
    (612.24, norm(bark(), -34), -0.4),
    (663.5, norm(ringback(1.3), -34), 0.0),  # calling Ethan at 2 AM
    (854.4, norm(ding(), -31), 0.2),  # text from Ethan
    (855.4, norm(ding(), -33), 0.2),
    (948.3, norm(thump(), -26), 0.0),  # knee hits the table
    (1063.55, norm(buzz(), -30), 0.0),  # phone buzzed
    (1066.24, norm(ding(), -31), 0.2),
    (1076.06, norm(ding(), -32), 0.2),
    (25.6, norm(rustle(0.8), -38), 0.0),  # wraps his arms around her (the hug)
    (202.7, norm(latch(), -34), -0.3),  # walking into the apartment
    (241.75, norm(bump(), -31), 0.0),  # hugging the door frame
    (297.15, norm(game_blips([72, 76, 79, None, 77, 74, 71, None, 72, 76, 79, 84]), -37), 0.0),  # video game on TV
    (330.65, norm(game_blips([60, 64, 67, 72, None, 67, 72, 76, 79, 84], 0.12, 0.12), -35), 0.0),  # beat the final boss
    (535.4, norm(sparkle(), -37), 0.0),  # string lights
    (738.5, norm(cup(), -33), 0.1),  # puts the coffee down
    (796.0, norm(latch(), -34), 0.3),  # Ivy's bedroom door opens
    (881.5, norm(shop_bell(), -36), 0.0),  # restaurant door bell
    (881.55, norm(latch(), -36), 0.0),
    (1071.6, norm(taps(1.4), -38), 0.15),  # typing the reply
]
# game sounds while they yell at the TV
for t0, t1, lvl in ((317.4, 319.6, -40), (321.5, 325.8, -38), (1101.4, 1103.4, -40)):
    t = t0
    while t < t1:
        EVENTS.append((t, norm(pew() if rng.random() < 0.6 else game_blips([int(rng.integers(64, 80)), int(rng.integers(64, 80))], 0.08), lvl - rng.random() * 3), float(rng.uniform(-0.2, 0.2))))
        t += 0.3 + rng.random() * 0.45
# crunching while Ethan eats on the call, stops at "The crunching stopped"
t = 136.0
while t < 143.1:
    EVENTS.append((t, norm(crunch(), -33 - rng.random() * 3), 0.15))
    t += 0.28 + rng.random() * 0.35


def main():
    out_path = sys.argv[1]
    dur = float(sys.argv[2])
    L = np.zeros(int(dur * SR) + SR)
    R = np.zeros_like(L)
    for t0, s, pan in EVENTS:
        o = int(t0 * SR)
        s = s[: max(0, len(L) - o)]
        gl = np.sqrt((1 - pan) / 2) * np.sqrt(2)
        gr = np.sqrt((1 + pan) / 2) * np.sqrt(2)
        L[o : o + len(s)] += s * gl
        R[o : o + len(s)] += s * gr
    st = np.stack([L, R], 1)[: int(dur * SR)]
    pcm = (np.clip(st, -1, 1) * 32767).astype('<i2')
    with wave.open(out_path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print('events', len(EVENTS), 'peak dB', 20 * np.log10(np.max(np.abs(st)) + 1e-9))


main()
