#!/usr/bin/env python3
"""
TOI MARKET - procedural audio beds (no external services, no synthetic narration).

Creates:
  public/audio/background_music.wav  - 43 s original cinematic track (placeholder,
                                        replace with licensed music if desired)
  public/audio/sound_effects.wav     - all SFX on one track, timed from src/timeline.json

The voice-over (public/audio/voiceover.wav) is NOT generated: it comes from ElevenLabs.

Music: minor pentatonic (common in Kazakh folk melody), a dombra-style plucked ostinato
(Karplus-Strong), warm pads, soft kick/hat groove from the 2nd scene, breakdown + riser
into the last scene (brand reveal), then a sustained resolve. Tempo / key / seed come from
the timeline's "music" block (defaults: 120 BPM, D minor).

Usage: python3 scripts/generate_audio.py [timeline.json] [output_dir]
  customers ad: (defaults) src/timeline.json  public/audio
  pros ad:      src/pro/timeline.json         public/audio/pro
"""
import json
import os
import wave

import numpy as np

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import sys
TL_PATH = os.path.join(ROOT, sys.argv[1]) if len(sys.argv) > 1 else os.path.join(ROOT, "src", "timeline.json")
OUT_DIR = os.path.join(ROOT, sys.argv[2]) if len(sys.argv) > 2 else os.path.join(ROOT, "public", "audio")
TL = json.load(open(TL_PATH))
MUS = TL.get("music", {})
GROOVE = float(TL["scenes"][1]["start"])  # groove enters on the solution cut
REVEAL = float(TL["scenes"][-1]["start"])  # brand reveal hit
TRANSPOSE = int(MUS.get("rootMidi", 50)) - 50
DUR = float(TL["durationSeconds"])
N = int(SR * DUR)
rng = np.random.default_rng(int(MUS.get("seed", 42)))

ENERGY = bool(MUS.get("energy", False))  # punchier drums, sidechain pump, pre-drop gap, tom fills
BPM = float(MUS.get("bpm", 120))
BEAT = 60.0 / BPM


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def env_adsr(n, a, d, s, r, sr=SR):
    a, d, r = int(a * sr), int(d * sr), int(r * sr)
    sus = max(0, n - a - d - r)
    e = np.concatenate([
        np.linspace(0, 1, max(a, 1)),
        np.linspace(1, s, max(d, 1)),
        np.full(sus, s),
        np.linspace(s, 0, max(r, 1)),
    ])
    return e[:n] if len(e) >= n else np.pad(e, (0, n - len(e)))


def lp_fast(x, cutoff):
    """Fast FFT low-pass (brick-wall with soft knee)."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x))


def hp_fast(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 - 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x))


def add(buf, sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= buf.shape[0]:
        return
    sig = sig[: buf.shape[0] - i]
    l = np.cos((pan + 1) * np.pi / 4)
    r = np.sin((pan + 1) * np.pi / 4)
    buf[i: i + len(sig), 0] += sig * gain * l * 1.414
    buf[i: i + len(sig), 1] += sig * gain * r * 1.414


def pluck(freq, dur, bright=0.6, decay=0.996):
    """Karplus-Strong plucked string - dombra-like."""
    n = int(dur * SR)
    p = max(2, int(SR / freq))
    buf = rng.uniform(-1, 1, p) * bright + rng.uniform(-1, 1, p) * (1 - bright) * 0.3
    out = np.zeros(n)
    for i in range(n):
        v = buf[i % p]
        out[i] = v
        buf[i % p] = decay * 0.5 * (v + buf[(i + 1) % p])
    # body resonance + fade
    out = lp_fast(out, 3800)
    out *= np.linspace(1, 0, n) ** 0.5
    return out


def pad(freqs, dur, cutoff=1200, detune=0.004):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for f in freqs:
        for d in (-detune, 0, detune):
            ph = rng.uniform(0, 2 * np.pi)
            s += 2 * ((f * (1 + d) * t + ph / (2 * np.pi)) % 1) - 1  # saw
    s = lp_fast(s / (len(freqs) * 3), cutoff)
    return s * env_adsr(n, min(1.5, dur / 3), 0.5, 0.85, min(1.5, dur / 3))


def kick(gain=1.0):
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    f = 45 + 90 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 7) * gain


def hat(dur=0.06):
    n = int(dur * SR)
    s = hp_fast(rng.uniform(-1, 1, n), 7000)
    return s * np.exp(-np.arange(n) / SR * 60)


def noise_sweep(dur, f0, f1, rise=True):
    n = int(dur * SR)
    s = rng.uniform(-1, 1, n)
    # crude time-varying filter: crossfade between low and high passed copies
    lo = lp_fast(s, f0)
    hi = lp_fast(s, f1)
    k = np.linspace(0, 1, n)
    if not rise:
        k = 1 - k
    e = (np.linspace(0, 1, n) ** 2) if rise else (np.linspace(1, 0, n) ** 2)
    return (lo * (1 - k) + hi * k) * e


# ---------------------------------------------------------------- MUSIC
def build_music():
    m = np.zeros((N, 2))
    # D minor pentatonic: D F G A C
    D3, F3, G3, A3, C4, D4, F4, G4, A4 = [n + TRANSPOSE for n in (50, 53, 55, 57, 60, 62, 65, 67, 69)]
    chords = [  # 2-bar chords (4 s)
        [D3, A3, F4],
        [C4 - 12, G3, D4 + 0],
        [A3 - 12, F3 + 12, C4],
        [G3 - 12, D4, A4 - 12],
    ]
    # Pads whole track (soft in scene 1)
    t = 0.0
    k = 0
    while t < REVEAL:
        ch = chords[k % 4]
        g = 0.10 if t < GROOVE else 0.16
        add(m, pad([midi(n) for n in ch], 4.4, cutoff=900 if t < GROOVE else 1600), t, g, pan=-0.2)
        add(m, pad([midi(n + 12) for n in ch], 4.4, cutoff=2200), t, g * 0.35, pan=0.3)
        t += 4.0
        k += 1
    # Sub bass on chord roots from 6 s
    for i in range(int(GROOVE / BEAT), int((REVEAL - 0.5) / BEAT)):
        tt = i * BEAT
        root = chords[int(tt // 4) % 4][0] - 12
        n = int(BEAT * 0.95 * SR)
        x = np.arange(n) / SR
        add(m, np.sin(2 * np.pi * midi(root) * x) * env_adsr(n, 0.005, 0.1, 0.6, 0.1), tt, 0.20)
    # Dombra ostinato (16th-note strum figure typical of kui) from 0.5 s, fuller after 6 s
    pattern = [0, None, 2, 0, 4, None, 2, 0, 3, None, 2, 0, 4, 3, 2, None]
    scale = [D4, F4, G4, A4, C4 + 12]
    six = BEAT / 4
    i = 0
    tt = 0.5
    while tt < REVEAL - 0.4:
        step = pattern[i % 16]
        if step is not None and (tt >= GROOVE or i % 2 == 0):
            ch = chords[int(tt // 4) % 4]
            note = scale[step] if tt >= GROOVE else scale[step] - 12
            if step == 0:
                note = ch[0] + 12
            vel = 0.22 if i % 4 == 0 else 0.15
            if tt < GROOVE:
                vel *= 0.6
            add(m, pluck(midi(note), 0.5, bright=0.7), tt, vel, pan=0.25 if i % 2 else -0.15)
            if i % 4 == 0:  # drone string (dombra's second string)
                add(m, pluck(midi(ch[0]), 0.6, bright=0.4), tt, vel * 0.6, pan=-0.25)
        tt += six
        i += 1
    if ENERGY:
        return finish_music(m, energy_drums(chords, D3, A3, D4, F4, A4, G4), reveal_parts=(D3, A3, D4, F4, A4, G4))
    # Drums from 6 s to 33 s, breakdown before reveal
    for b in range(int(GROOVE / BEAT), int((REVEAL - 2) / BEAT)):
        tt = b * BEAT
        if b % 2 == 0:
            add(m, kick(), tt, 0.55)
        else:
            # soft clap = filtered noise burst
            n = int(0.18 * SR)
            cl = hp_fast(rng.uniform(-1, 1, n), 1200) * np.exp(-np.arange(n) / SR * 22)
            add(m, cl, tt, 0.12, pan=0.1)
        add(m, hat(), tt + BEAT / 2, 0.06, pan=0.4)
        if b % 4 == 3:
            add(m, hat(0.04), tt + BEAT * 0.75, 0.035, pan=-0.4)
    # Riser 33 -> 35
    add(m, noise_sweep(2.0, 400, 9000, True), REVEAL - 2, 0.10)
    # Reveal: big chord at 35, long tail
    reveal = [D3 - 12, D3, A3, D4, F4, A4]
    add(m, pad([midi(n) for n in reveal], 8.0, cutoff=2600, detune=0.006), REVEAL, 0.26)
    for j, n in enumerate([D4, F4, A4, D4 + 12]):
        add(m, pluck(midi(n), 2.2, bright=0.8, decay=0.998), REVEAL + j * 0.09, 0.22, pan=-0.3 + j * 0.2)
    # Tiny dombra flourish under the tagline and the badge
    for j, n in enumerate([A4, G4, F4, D4]):
        add(m, pluck(midi(n), 0.7, bright=0.7), REVEAL + 3.6 + j * 0.125, 0.14, pan=0.2)
    for j, n in enumerate([D4, F4, A4, D4 + 12]):
        add(m, pluck(midi(n), 1.6, bright=0.75), REVEAL + 5.2 + j * 0.1, 0.16, pan=-0.2)
    # simple stereo room: short multi-tap delay
    out = m.copy()
    for d, g in [(0.031, 0.25), (0.067, 0.18), (0.113, 0.12), (0.19, 0.08)]:
        k_ = int(d * SR)
        out[k_:, 0] += m[:-k_, 1] * g
        out[k_:, 1] += m[:-k_, 0] * g
    # fade in/out
    fi = int(0.4 * SR)
    out[:fi] *= np.linspace(0, 1, fi)[:, None]
    fo = int(2.0 * SR)
    out[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
    return out


def tom(freq, gain=1.0):
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    f = freq * (1 + 0.6 * np.exp(-t * 30))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 12) * gain


def energy_drums(chords, D3, A3, D4, F4, A4, G4):
    """Four-on-the-floor kick, claps on 2 & 4, 16th hats, tom fills into every scene cut."""
    d = np.zeros((N, 2))
    kicks = []
    cuts = [float(sc["start"]) for sc in TL["scenes"][2:-1]]
    b0 = int(np.ceil(GROOVE / BEAT - 1e-6))
    for b in range(b0, int((REVEAL - 2) / BEAT)):
        tt = b * BEAT  # same grid as the bass and the dombra
        if any(c - BEAT * 1.01 < tt < c for c in cuts):  # fill: 4 toms instead of the beat
            for j, fr in enumerate([180, 150, 120, 95]):
                add(d, tom(fr, 0.5), tt + j * BEAT / 4, 1.0, pan=0.4 - j * 0.25)
            continue
        add(d, kick(1.1), tt, 0.62)
        kicks.append(tt)
        beat_in_bar = b % 4
        if beat_in_bar in (1, 3):
            n = int(0.2 * SR)
            cl = hp_fast(rng.uniform(-1, 1, n), 1100) * np.exp(-np.arange(n) / SR * 18)
            add(d, cl, tt, 0.2, pan=0.05)
            add(d, cl, tt + 0.012, 0.08, pan=-0.3)
        for q in range(4):
            add(d, hat(0.05 if q == 2 else 0.03), tt + q * BEAT / 4, 0.07 if q == 2 else 0.028, pan=0.35 if q % 2 else -0.2)
    return d, kicks


def finish_music(m, drums, reveal_parts):
    d, kicks = drums
    D3, A3, D4, F4, A4, G4 = reveal_parts
    # sidechain pump: melodic bed ducks after each kick
    duck = np.ones(N)
    rel = int(0.2 * SR)
    shape = 1 - 0.42 * np.exp(-np.arange(rel) / SR * 14)
    for tt in kicks:
        i = int(tt * SR)
        j = min(N, i + rel)
        duck[i:j] = np.minimum(duck[i:j], shape[: j - i])
    m = m * duck[:, None]
    # tension: the bed drops out for 0.32 s right before the drop
    g0, g1 = int((GROOVE - 0.32) * SR), int(GROOVE * SR)
    m[g0:g1] *= np.linspace(1, 0, g1 - g0)[:, None] ** 4
    m = m + d
    # riser + reveal
    add(m, noise_sweep(2.0, 400, 9000, True), REVEAL - 2, 0.12)
    reveal = [D3 - 12, D3, A3, D4, F4, A4]
    add(m, pad([midi(n) for n in reveal], 8.0, cutoff=2600, detune=0.006), REVEAL, 0.28)
    for j, n in enumerate([D4, F4, A4, D4 + 12]):
        add(m, pluck(midi(n), 2.2, bright=0.85, decay=0.998), REVEAL + j * 0.09, 0.24, pan=-0.3 + j * 0.2)
    # the groove returns under the call to action
    for b in range(int(4.0 / BEAT), int(7.2 / BEAT)):
        tt = REVEAL + b * BEAT
        add(m, kick(0.9), tt, 0.45)
        add(m, hat(0.04), tt + BEAT / 2, 0.05, pan=0.3)
    for j, n in enumerate([A4, G4, F4, D4, A4, D4 + 12]):
        add(m, pluck(midi(n), 0.8, bright=0.75), REVEAL + 2.4 + j * 0.125, 0.15, pan=0.2)
    out = m.copy()
    for dl, g in [(0.031, 0.25), (0.067, 0.18), (0.113, 0.12), (0.19, 0.08)]:
        k_ = int(dl * SR)
        out[k_:, 0] += m[:-k_, 1] * g
        out[k_:, 1] += m[:-k_, 0] * g
    fi = int(0.05 * SR)
    out[:fi] *= np.linspace(0, 1, fi)[:, None]
    fo = int(1.2 * SR)
    out[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
    return out


# ---------------------------------------------------------------- SFX
def sfx_signal(kind):
    if kind == "boom":
        n = int(2.2 * SR)
        t = np.arange(n) / SR
        f = 32 + 110 * np.exp(-t * 18)
        sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6)
        crack = hp_fast(rng.uniform(-1, 1, n), 1800) * np.exp(-t * 40) * 0.5
        body = lp_fast(rng.uniform(-1, 1, n), 900) * np.exp(-t * 4) * 0.45
        tail = lp_fast(rng.uniform(-1, 1, n), 4000) * np.exp(-t * 2.2) * 0.12
        return np.tanh((sub + crack + body + tail) * 1.4) * 0.95
    if kind == "reverse":
        n = int(0.6 * SR)
        t = np.arange(n) / SR
        s = hp_fast(lp_fast(rng.uniform(-1, 1, n), 9000), 600)
        s += np.sin(2 * np.pi * 220 * t) * 0.3 + np.sin(2 * np.pi * 330 * t) * 0.2
        e = (t / t[-1]) ** 3
        return s * e * 0.6
    if kind == "whoosh":
        n = int(0.55 * SR)
        s = rng.uniform(-1, 1, n)
        s = lp_fast(s, 2500) * 0.6 + hp_fast(lp_fast(s, 6000), 1500) * 0.4
        e = np.sin(np.linspace(0, np.pi, n)) ** 2
        return s * e * 0.9
    if kind == "riser":
        return noise_sweep(0.6, 500, 8000, True) * 0.7
    if kind == "impact":
        k = kick(1.0)
        n = int(1.6 * SR)
        boom = np.zeros(n)
        boom[: len(k)] += k
        t = np.arange(n) / SR
        boom += np.sin(2 * np.pi * 38 * t) * np.exp(-t * 2.5) * 0.6
        nz = lp_fast(rng.uniform(-1, 1, n), 1800) * np.exp(-t * 5) * 0.5
        return (boom + nz) * 0.9
    if kind == "shimmer":
        n = int(1.4 * SR)
        t = np.arange(n) / SR
        s = np.zeros(n)
        for f in [2093, 2637, 3136, 3951, 4186]:
            s += np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * (0.5 + 0.5 * np.sin(2 * np.pi * rng.uniform(5, 11) * t))
        return s / 5 * np.exp(-t * 2.6) * np.minimum(1, t * 30) * 0.5
    if kind in ("tap", "tick"):
        n = int(0.05 * SR)
        t = np.arange(n) / SR
        f = 1800 if kind == "tap" else 2600
        return np.sin(2 * np.pi * f * t) * np.exp(-t * 120) * (0.6 if kind == "tap" else 0.35)
    if kind == "pop":
        n = int(0.12 * SR)
        t = np.arange(n) / SR
        f = 500 + 900 * np.exp(-t * 40)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30) * 0.55
    if kind == "notify":
        n = int(0.5 * SR)
        t = np.arange(n) / SR
        s = np.sin(2 * np.pi * 1318.5 * t) * (t < 0.12) + np.sin(2 * np.pi * 1760 * t) * (t >= 0.12)
        return s * np.exp(-t * 6) * 0.35
    if kind == "success":
        n = int(0.35 * SR)
        t = np.arange(n) / SR
        s = np.sin(2 * np.pi * 1046.5 * t) * (t < 0.09) + np.sin(2 * np.pi * 1568 * t) * (t >= 0.09)
        return s * np.exp(-t * 9) * 0.3
    if kind == "count":
        out = np.zeros(int(0.7 * SR))
        for j in range(10):
            c = sfx_signal("tick") * 0.7
            i = int(j * 0.066 * SR)
            out[i: i + len(c)] += c
        return out
    if kind == "hit":
        n = int(0.4 * SR)
        t = np.arange(n) / SR
        k = kick(0.8)[:n]
        k = np.pad(k, (0, n - len(k)))
        nz = hp_fast(rng.uniform(-1, 1, n), 2500) * np.exp(-t * 30) * 0.25
        return k * 0.7 + nz
    if kind == "drone":
        n = int(6.0 * SR)
        t = np.arange(n) / SR
        s = np.sin(2 * np.pi * 55 * t) * 0.5 + np.sin(2 * np.pi * 82.4 * t) * 0.25
        s += lp_fast(rng.uniform(-1, 1, n), 300) * 0.6
        e = np.minimum(1, t / 1.5) * np.minimum(1, (6.0 - t) / 0.8)
        return s * e * 0.35
    raise ValueError(kind)


def build_sfx():
    s = np.zeros((N, 2))
    for cue in TL["sfx"]:
        sig = sfx_signal(cue["type"])
        pan = {"whoosh": 0.0, "tap": 0.15, "pop": rng.uniform(-0.5, 0.5)}.get(cue["type"], 0.0)
        add(s, sig, float(cue["t"]), 1.0, pan)
    return s


def write(path, x, peak_db=-1.0):
    peak = np.max(np.abs(x)) or 1.0
    x = x / peak * 10 ** (peak_db / 20)
    data = (x * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())
    print("wrote", os.path.relpath(path, ROOT), f"{len(x)/SR:.2f}s")


if __name__ == "__main__":
    out_dir = OUT_DIR
    os.makedirs(out_dir, exist_ok=True)
    write(os.path.join(out_dir, "background_music.wav"), build_music(), -1.0)
    write(os.path.join(out_dir, "sound_effects.wav"), build_sfx(), -1.0)
    vo = os.path.join(out_dir, "voiceover.wav")
    if not os.path.exists(vo):
        print("voiceover.wav not found - expected from ElevenLabs (see output/VOICEOVER_SCRIPT.txt)")
