"""Original hatch sounds for Survive & Hatch, synthesised from scratch (nothing sampled, nothing copyrighted).

    python tools/sfx_synth.py <out dir>      -> HatchTap / HatchCrack / HatchPop / HatchFanfare1..4 .wav + .ogg

Owner (2026-10-17): "hatching sound needs to be better" -> "hype + rarity fanfares": shell taps that speed up,
a crunchy shell crack, a sparkly pop, then a reveal jingle that grows with rarity:
  1 Common/Uncommon  short bright chime
  2 Rare/Epic        rising bell arpeggio + shimmer
  3 Legendary/Mythic brass-ish fanfare + timpani + cymbal swell
  4 Cosmic and up    huge: sub boom, choir pad, riser, bell cascade
"""
import os
import subprocess
import sys

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter

SR = 44100
rng = np.random.default_rng(7)


def t_of(sec):
    return np.arange(int(SR * sec)) / SR


def env(n, a=0.005, d=0.2, s=0.0, r=0.0, total=None):
    """attack / exponential decay envelope of n samples"""
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / max(d, 1e-4))
    return e


def bp(x, lo, hi, order=2):
    b, a = butter(order, [lo / (SR / 2), hi / (SR / 2)], btype="band")
    return lfilter(b, a, x)


def lp(x, f, order=2):
    b, a = butter(order, f / (SR / 2), btype="low")
    return lfilter(b, a, x)


def hp(x, f, order=2):
    b, a = butter(order, f / (SR / 2), btype="high")
    return lfilter(b, a, x)


def note(n):
    """MIDI note -> Hz"""
    return 440.0 * 2 ** ((n - 69) / 12)


def bell(freq, dur, amp=1.0, bright=1.0):
    """additive bell: inharmonic partials, the high ones die first"""
    t = t_of(dur)
    out = np.zeros_like(t)
    for ratio, g, d in ((1, 1, 1.0), (2.0, 0.5, 0.6), (2.76, 0.35 * bright, 0.4), (5.4, 0.2 * bright, 0.18), (8.9, 0.1 * bright, 0.1)):
        out += g * np.sin(2 * np.pi * freq * ratio * t) * np.exp(-t / (dur * d * 0.22)) # (dies away inside its length)
    out *= np.minimum(1, t / 0.002)
    return amp * out


def saw(freq, t):
    return 2 * ((freq * t) % 1.0) - 1


def place(buf, x, at):
    i = int(at * SR)
    j = min(len(buf), i + len(x))
    if j > i:
        buf[i:j] += x[: j - i]


def finish(x, peak=0.89):
    x = x - np.mean(x)
    m = np.max(np.abs(x)) or 1
    x = x / m * peak
    # 4 ms fade in / 20 ms fade out (no clicks)
    n_in, n_out = int(0.004 * SR), int(0.02 * SR)
    x[:n_in] *= np.linspace(0, 1, n_in)
    x[-n_out:] *= np.linspace(1, 0, n_out)
    return x


# ---------------- the sounds ----------------
def hatch_tap():
    """a knuckle on an egg shell: a bright click + a short hollow knock"""
    n = int(0.12 * SR)
    noise = rng.standard_normal(n)
    click = bp(noise, 2500, 7000) * env(n, 0.0008, 0.006)
    t = t_of(0.12)
    knock = np.sin(2 * np.pi * 1150 * t) * env(n, 0.001, 0.025) + 0.5 * np.sin(2 * np.pi * 620 * t) * env(n, 0.001, 0.04)
    return finish(0.9 * click + 0.6 * knock, 0.8)


def hatch_crack():
    """the shell splitting: a cluster of crunchy crackles over a dull thunk"""
    dur = 0.45
    buf = np.zeros(int(SR * dur))
    for k in range(9):
        at = 0.0 + k * 0.022 + rng.uniform(0, 0.012)
        n = int(rng.uniform(0.012, 0.03) * SR)
        c = hp(rng.standard_normal(n), 1800) * env(n, 0.0005, rng.uniform(0.004, 0.012)) * (1 - k * 0.07)
        place(buf, c, at)
    n = int(0.25 * SR)
    t = t_of(0.25)
    thunk = np.sin(2 * np.pi * (180 - 90 * t / 0.25) * t) * env(n, 0.002, 0.06)
    place(buf, 0.9 * thunk, 0.005)
    tail = lp(rng.standard_normal(int(0.3 * SR)), 3000) * env(int(0.3 * SR), 0.005, 0.03) * 0.12
    place(buf, tail, 0.05)
    return finish(buf, 0.85)


def hatch_pop():
    """POP (pitch drop) + a fizz of sparkles"""
    dur = 0.7
    buf = np.zeros(int(SR * dur))
    t = t_of(0.09)
    f = 1100 * np.exp(-t * 28) + 160
    ph = 2 * np.pi * np.cumsum(f) / SR
    place(buf, np.sin(ph) * env(len(t), 0.001, 0.035), 0)
    place(buf, bp(rng.standard_normal(len(t)), 300, 2500) * env(len(t), 0.0005, 0.01) * 0.6, 0)
    for k in range(14):
        fr = rng.uniform(2600, 6500)
        place(buf, 0.18 * np.sin(2 * np.pi * fr * t_of(0.06)) * env(int(0.06 * SR), 0.001, 0.02), 0.05 + k * 0.035 + rng.uniform(0, 0.02))
    return finish(buf, 0.85)


def fanfare1():
    """Common / Uncommon: a short bright two-note chime"""
    buf = np.zeros(int(SR * 1.1))
    place(buf, bell(note(84), 0.9, 0.8), 0.0)  # C6
    place(buf, bell(note(91), 0.9, 1.0), 0.11)  # G6
    place(buf, bell(note(96), 0.7, 0.45, 0.6), 0.22)  # C7 sparkle
    return finish(buf, 0.8)


def fanfare2():
    """Rare / Epic: a rising bell arpeggio + shimmer"""
    buf = np.zeros(int(SR * 1.8))
    for i, n in enumerate((72, 76, 79, 84, 88)):  # C5 E5 G5 C6 E6
        place(buf, bell(note(n), 1.1, 0.75 + i * 0.06), i * 0.085)
    place(buf, bell(note(91), 1.3, 0.9), 0.45)  # G6 top
    shimmer = np.zeros(int(SR * 1.2))
    for k in range(40):
        place(shimmer, 0.07 * np.sin(2 * np.pi * rng.uniform(3000, 7000) * t_of(0.05)) * env(int(0.05 * SR), 0.001, 0.015), k * 0.028)
    place(buf, shimmer, 0.35)
    return finish(buf, 0.85)


def brass(freqs, dur, amp=1.0):
    """a bright brass-ish chord: detuned saws through a filter that opens then settles"""
    t = t_of(dur)
    x = np.zeros_like(t)
    for f in freqs:
        for det in (-0.004, 0.0, 0.005):
            x += saw(f * (1 + det), t)
    x /= len(freqs) * 3
    # the filter opens for the "blare" (cheap: blend a low-passed and a brighter copy)
    dark, bright = lp(x, 900, 4), lp(x, 3800, 4)  # (steep: raw saws alias into a hiss)
    k = np.clip(t / 0.06, 0, 1) * np.exp(-t / 0.5)
    y = dark * (1 - k) + bright * k
    e = np.minimum(1, t / 0.02) * (0.7 + 0.3 * np.exp(-t / 0.15))
    rel = int(0.08 * SR)
    e[-rel:] *= np.linspace(1, 0, rel)
    return amp * y * e


def timpani(dur=0.9, f=70, amp=1.0):
    t = t_of(dur)
    body = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.35) + 0.4 * np.sin(2 * np.pi * f * 1.5 * t) * np.exp(-t / 0.2)
    hit = lp(rng.standard_normal(len(t)), 1200) * np.exp(-t / 0.03) * 0.5
    return amp * (body + hit)


def cymbal(dur=1.6, swell=True, amp=1.0):
    t = t_of(dur)
    n = hp(rng.standard_normal(len(t)), 5000)
    e = (np.minimum(1, t / (dur * 0.6)) ** 2 if swell else np.exp(-t / 0.5))
    return amp * n * e


def fanfare3():
    """Legendary / Mythic: ta-da-DAAA brass + timpani + cymbal swell + bell sparkle"""
    buf = np.zeros(int(SR * 2.6))
    C4, E4, G4, C5, F4, A4 = note(60), note(64), note(67), note(72), note(65), note(69)
    place(buf, cymbal(0.55, True, 0.08), 0.0)
    place(buf, brass((G4, C5), 0.16, 0.8), 0.0)
    place(buf, brass((A4, C5 * 1.0), 0.16, 0.8), 0.18)
    place(buf, timpani(0.9, 65, 0.9), 0.36)
    place(buf, brass((C4, E4, G4, C5), 1.7, 1.1), 0.36)
    place(buf, cymbal(1.4, False, 0.1), 0.36)
    for i, n in enumerate((84, 88, 91, 96)):
        place(buf, bell(note(n), 1.0, 0.45), 0.4 + i * 0.07)
    return finish(buf, 0.9)


def choir(freqs, dur, amp=1.0):
    """an 'aah' pad: many detuned saws, formant band-passes, slow swell"""
    t = t_of(dur)
    x = np.zeros_like(t)
    for f in freqs:
        for det in np.linspace(-0.008, 0.008, 5):
            x += saw(f * (1 + det), t + rng.uniform(0, 1))
    x /= len(freqs) * 5
    y = 0.9 * bp(x, 650, 1100) + 0.6 * bp(x, 1000, 1500) + 0.3 * bp(x, 2400, 3000)
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * t)
    e = np.minimum(1, t / 0.35) * np.minimum(1, (dur - t) / 0.6)
    return amp * lp(y, 4000, 4) * e * vib


def fanfare4():
    """Cosmic and up: riser -> BOOM -> choir + brass + bell cascade"""
    buf = np.zeros(int(SR * 3.6))
    # riser (filtered noise sweeping up)
    rt = t_of(0.55)
    riser = rng.standard_normal(len(rt))
    out = np.zeros_like(riser)
    for k in range(6):  # sweep in steps
        a, b = int(len(rt) * k / 6), int(len(rt) * (k + 1) / 6)
        lo = 300 + k * 900
        out[a:b] = bp(riser, lo, lo * 2.2)[a:b]
    place(buf, out * (rt / rt[-1]) ** 2 * 0.3, 0.0)
    # BOOM (sub drop + noise hit)
    bt = t_of(1.4)
    boom = np.sin(2 * np.pi * np.cumsum(55 * np.exp(-bt * 2.5) + 30) / SR) * np.exp(-bt / 0.6)
    place(buf, boom * 1.2, 0.55)
    place(buf, timpani(1.0, 48, 0.8), 0.55)
    place(buf, cymbal(1.8, False, 0.12), 0.55)
    # choir + brass chord (C minor -> C major lift)
    C3, Eb3, E3, G3, C4, G4, C5 = note(48), note(51), note(52), note(55), note(60), note(67), note(72)
    place(buf, choir((C3, Eb3, G3, C4), 0.9, 0.9), 0.55)
    place(buf, choir((C3, E3, G3, C4, G4), 2.3, 1.0), 1.35)
    place(buf, brass((C4, G4, C5), 1.9, 0.7), 1.35)
    for i, n in enumerate((84, 88, 91, 96, 100, 103)):
        place(buf, bell(note(n), 1.2, 0.4), 1.4 + i * 0.06)
    return finish(buf, 0.92)


SOUNDS = {
    "HatchTap": hatch_tap,
    "HatchCrack": hatch_crack,
    "HatchPop": hatch_pop,
    "HatchFanfare1": fanfare1,
    "HatchFanfare2": fanfare2,
    "HatchFanfare3": fanfare3,
    "HatchFanfare4": fanfare4,
}

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "."
    os.makedirs(out, exist_ok=True)
    for name, fn in SOUNDS.items():
        x = fn()
        wav = os.path.join(out, name + ".wav")
        wavfile.write(wav, SR, (x * 32767).astype(np.int16))
        ogg = os.path.join(out, name + ".ogg")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-c:a", "libvorbis", "-q:a", "6", ogg], check=True)
        print(f"{name}: {len(x) / SR:.2f}s peak {np.max(np.abs(x)):.2f} rms {np.sqrt(np.mean(x ** 2)):.3f}")
