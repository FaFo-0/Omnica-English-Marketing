"""Synthesises the three «Карточка дня» sound effects into public/sfx/.
   python3 sfx.py
flip = soft paper whoosh, pen = short marker scribble, pop = light tick.
Kept quiet on purpose: FaFo adds music in Instagram on top."""
import numpy as np, wave, os
SR = 44100
rng = np.random.default_rng(7)

def save(name, x, gain):
    x = x / (np.max(np.abs(x)) + 1e-9) * gain
    os.makedirs("public/sfx", exist_ok=True)
    with wave.open(f"public/sfx/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

def band(x, lo, hi):
    f = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    f[(fr < lo) | (fr > hi)] = 0
    return np.fft.irfft(f, len(x))

t = lambda s: np.linspace(0, s, int(SR * s), endpoint=False)

# flip: noise swept band, fast attack, smooth decay
d = t(0.32); n = rng.standard_normal(len(d))
env = np.sin(np.pi * np.clip(d / 0.32, 0, 1)) ** 2
save("flip", band(n, 700, 5000) * env, 0.35)

# pen: three short scratchy strokes
d = t(0.45); n = band(rng.standard_normal(len(d)), 2500, 9000)
strokes = sum(np.exp(-((d - c) / 0.045) ** 2) for c in (0.08, 0.2, 0.33))
save("pen", n * strokes * (1 + 0.5 * np.sin(2 * np.pi * 38 * d)), 0.22)

# pop: tiny pitched tick
d = t(0.12)
save("pop", np.sin(2 * np.pi * (900 - 2500 * d) * d) * np.exp(-d * 40), 0.3)
print("public/sfx: flip.wav pen.wav pop.wav")

# intro: quick rising swoosh into a bright two-note chime — grabs attention on frame 0
d = t(0.9); n = rng.standard_normal(len(d))
rise = band(n, 900, 7000) * np.clip(d / 0.28, 0, 1) ** 2 * (d < 0.3)
ding = sum(np.sin(2 * np.pi * f * d) * np.exp(-np.maximum(d - s, 0) * 7) * (d >= s)
           for f, s in ((1318.5, 0.28), (1975.5, 0.36)))
save("intro", rise * 0.6 + ding * 0.5, 0.45)

# tick: soft clock tick for the think bar
d = t(0.06)
save("tick", band(rng.standard_normal(len(d)), 2000, 6000) * np.exp(-d * 120), 0.25)
print("+ intro.wav tick.wav")
