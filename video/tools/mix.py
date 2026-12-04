# Mix voiceover + SFX + background music into one stereo track.
# Music sits well under the voice and is gently ducked (a few dB) while the
# voice speaks, so it stays audible in the pauses like the reference videos.
#   python3 tools/mix.py vo.wav sfx.wav music.wav out.wav
import sys, wave
import numpy as np

SR = 44100
MUSIC_SPEECH_DB = -32.0   # music RMS while the voice is talking (voice is ~-17)
DUCK_DB = 3.0             # how much louder the music is in pauses


def load(p):
    w = wave.open(p)
    assert w.getframerate() == SR, p
    x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768
    return x.reshape(-1, w.getnchannels())


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x.astype(np.float64) ** 2)) + 1e-12)


def smooth(x, up, down):
    # one-pole follower, separate attack/release (per 10 ms frame)
    y = np.empty_like(x)
    acc = x[0]
    for i, v in enumerate(x):
        k = up if v > acc else down
        acc = acc + (v - acc) * k
        y[i] = acc
    return y


def main():
    vo, sfx, mus, out = sys.argv[1:5]
    V = load(vo)
    S = load(sfx)
    M = load(mus)
    n = len(V)
    S = np.pad(S, ((0, max(0, n - len(S))), (0, 0)))[:n]
    M = np.pad(M, ((0, max(0, n - len(M))), (0, 0)))[:n]

    # voice activity per 10 ms frame
    hop = SR // 100
    nf = n // hop + 1
    v = np.pad(V[:, 0], (0, nf * hop - n))
    e = np.sqrt(np.mean(v.reshape(nf, hop) ** 2, 1))
    act = (20 * np.log10(e + 1e-9) > -38).astype(np.float64)
    # hold short gaps between words so the music doesn't pump
    hold = np.convolve(act, np.ones(45), 'same') > 0
    duck = smooth(hold.astype(np.float64), 0.08, 0.03)  # fast down, ~0.4 s back up
    gain_db = -DUCK_DB * duck
    g = 10 ** (np.repeat(gain_db, hop)[:n] / 20)

    m_gain = 10 ** ((MUSIC_SPEECH_DB + DUCK_DB - rms_db(M)) / 20)
    Mx = M * m_gain * g[:, None].astype(np.float32)

    mix = V + S + Mx
    peak = np.max(np.abs(mix))
    if peak > 0.97:
        mix *= 0.97 / peak
    pcm = (np.clip(mix, -1, 1) * 32767).astype('<i2')
    with wave.open(out, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    sp = np.repeat(hold, hop)[:n]
    print('voice %.1f dB | music while talking %.1f dB, in pauses %.1f dB | peak %.1f dB' % (
        rms_db(V[sp]), rms_db(Mx[sp]), rms_db(Mx[~sp]), 20 * np.log10(peak)))


main()
