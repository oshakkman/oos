"""Music for the 22-second clip: 120 beats a minute, 11 bars, made from scratch, so there is nothing to license.
0-4 s sparse and tense, filling up with message pops; 4 s everything stops, then lands on one chord ("We bring order");
6-18 s one steady groove, one more layer per step; 18-22 s it resolves. Usage: python3 music.py out.wav"""
import sys, wave, numpy as np
SR, L = 48000, 22.0; N = int(SR * L); rng = np.random.default_rng(4)
mix = np.zeros((N, 2)); duck = np.ones(N)
def T(d): return np.arange(int(SR * d)) / SR
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def put(x, t, g=1., pan=0., send=0.):
    i = int(t * SR); x = x[:max(0, N - i)]
    if i < 0 or not len(x): return
    st = np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * g * 1.3
    mix[i:i + len(x)] += st
    if send: wet[i:i + len(x)] += st * send
wet = np.zeros((N, 2))
def lp(x, fc):                                   # smooth low-pass, done on the spectrum
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (f / fc) ** 4), len(x))
def hp(x, fc): return x - lp(x, fc)
def kick():
    t = T(.34); return np.tanh(2.2 * np.sin(2 * np.pi * (48 * t + 110 / 32 * (1 - np.exp(-32 * t)))) * np.exp(-9 * t)) + .25 * np.exp(-400 * t) * rng.normal(size=len(t))
def clap():
    t = T(.22); e = sum(np.where(t >= d, np.exp(-(t - d) * 55), 0) for d in (0, .011, .022)) * .5 + np.exp(-t * 24) * .5
    return lp(hp(rng.normal(size=len(t)), 900), 7000) * e * .8
def hat(d=.05): t = T(d * 3); return hp(rng.normal(size=len(t)), 7500) * np.exp(-t / d * 2.6)
def pluck(m, d=.5, br=2600):
    t = T(d); f = hz(m); x = sum(np.sin(2 * np.pi * f * k * t) / k * np.exp(-t * (5 + 2.4 * k)) for k in range(1, 9) if f * k < 16000); return lp(x, br) * np.minimum(1, t / .002)
def stab(ms, d=.42, br=3200):
    t = T(d); x = sum(sum(((hz(m) * dt * t) % 1) * 2 - 1 for dt in (.996, 1, 1.004)) for m in ms) / len(ms) / 2; return lp(x, br) * np.exp(-t * 7) * np.minimum(1, t / .004)
def pad(ms, d):
    t = T(d); x = sum(np.sin(2 * np.pi * hz(m) * dt * t + p) for m in ms for dt, p in ((.998, 0), (1.002, 1), (2.001, 2))) / len(ms) / 3; return x * np.minimum(1, t / .25) * np.minimum(1, (d - t) / .3)
def bass(m, d):
    t = T(d); f = hz(m); return np.tanh(1.6 * (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t))) * np.minimum(1, t / .006) * np.minimum(1, (d - t) / .03)
def pop(m): t = T(.12); return np.sin(2 * np.pi * (hz(m) * t + 14 * t * t * 60)) * np.exp(-t * 38)
def rise(d, up=True):
    t = T(d); x = hp(rng.normal(size=len(t)), 500); e = (t / d) ** 2.4 if up else np.exp(-t * 4 / d); return lp(x, 9000) * e
def boom(): t = T(1.6); return np.sin(2 * np.pi * (40 * t + 70 / 9 * (1 - np.exp(-9 * t)))) * np.exp(-2.4 * t)
K, C = kick(), clap()
def k(t, g=.9):
    put(K, t, g); i = int(t * SR); n = int(.26 * SR); e = np.linspace(0, 1, n) ** 1.4 * .72 + .28; duck[i:i + n] = np.minimum(duck[i:i + n], e[:max(0, N - i)])
mus = []                                         # everything that ducks under the kick is mixed apart
def M(x, t, g, pan=0, send=.0): mus.append((x, t, g, pan, send))
# 0-4 s: a low pulse and a nervous pluck; pops as the messages land; it crowds up, then cuts dead
put(boom(), .05, .35)
for i in range(8): M(bass(33, .16), i * .5, .30)
for i, m in enumerate([69, 72, 71, 76, 69, 72, 71, 77]): M(pluck(m, .4), i * .25, .16, (-1) ** i * .4, .3)
for i in range(16): M(pluck([69, 70, 76, 75, 72, 71, 77, 78][i % 8], .25, 3800), 2 + i * .11, .13 + i * .006, (-1) ** i * .6, .3)
for i in range(4): put(pop(76 + 3 * (i % 2)), .47 + i * .4, .28, (-1) ** i * .3, .15)
for i in range(10): put(pop(79 + [0, 3, -2, 5, 1][i % 5]), 2.02 + i * .17, .26, (-1) ** i * .7, .2)
for i in range(4): k(2 + i * .5, .5)
for i in range(12): put(hat(.03), 2 + i * .125 + (i > 7) * .0, .05 + .008 * i, .3)
put(rise(1.3), 2.5, .22)
# 4 s: the landing, one wide chord (F major 7 to G), room to read the line
put(boom(), 4, .8); put(rise(1.2, False), 4, .16, 0, .4); k(4, .9)
M(pad([53, 60, 64, 69, 76], 1.05), 4, .42, 0, .5); M(pad([55, 59, 62, 67, 74], 1.05), 5, .42, 0, .5); M(bass(29, .95), 4, .34); M(bass(31, .9), 5, .34)
for i, m in enumerate([76, 81, 84, 88]): M(pluck(m, .8, 5000), 4.25 + i * .125, .15, (i - 1.5) * .4, .6)
for i in range(4): put(C, 5.5 + i * .125, .10 + .06 * i)
put(rise(.9), 5.1, .16)
# 6-18 s: the groove. A minor, F, C, G: one bar each. Step 2 adds the melody, step 3 opens the hats and lifts it
CH = [([57, 64, 69, 72], 33), ([57, 60, 65, 69], 29), ([55, 60, 64, 72], 36), ([55, 59, 67, 71], 31)]; MEL = [[76, 0, 79, 81, 0, 79, 76, 0], [77, 0, 76, 72, 0, 74, 76, 0], [79, 0, 76, 79, 0, 84, 83, 0], [79, 0, 78, 74, 0, 76, 79, 83]]
for b in range(6):
    t0 = 6 + 2 * b; ms, r = CH[b % 4]; step = b // 2
    for i in range(4): k(t0 + i * .5)
    for i in (1, 3): put(C, t0 + i * .5, .42, 0, .12)
    for i in range(16):
        if i % 4 == 2: put(hat(.07 if step == 2 else .045), t0 + i * .125, .17, .25)
        elif step and i % 2: put(hat(.022), t0 + i * .125, .08, -.3)
    for i, d in ((0, .2), (3, .11), (6, .2), (8, .2), (11, .11), (14, .2)): M(bass(r + (12 if i in (3, 11) else 0), d), t0 + i * .125, .46)
    for i in (0, 3, 6, 10, 13): M(stab(ms, .4, 2300 + 900 * step), t0 + i * .125, .23, 0, .22)
    M(pad(ms, 2.0), t0, .13, 0, .3)
    if step:
        for i, m in enumerate(MEL[b % 4]):
            if m: M(pluck(m + (12 if step == 2 and i % 4 == 3 else 0), .5, 5200), t0 + i * .25, .20, (-1) ** i * .3, .4)
for t in (10, 14, 18): put(rise(.75), t - .75, .15); put(rise(.8, False), t, .12, 0, .3)
for t in (7.28, 7.95): put(boom(), t, .22)       # the risk is found, the number lands
for i in range(4): put(pluck(84 + [0, 3, 7, 12][i], .3, 9000), 14.75 + i * .5, .20, .2, .4)   # one tick per item
# 18-22 s: home, in C
put(boom(), 18, .85); k(18); M(pad([48, 55, 60, 64, 67, 74], 3.7), 18, .5, 0, .5); M(bass(36, 1.8), 18, .3)
for i, m in enumerate([72, 76, 79, 84, 88]): M(pluck(m, 1.2, 5200), 18 + i * .125, .2, (i - 2) * .3, .6)
put(K, 20, .35); M(pluck(84, 1.4, 5200), 20, .16, 0, .7)
m2 = np.zeros((N, 2)); dry, mix, w0 = mix, m2, wet; wet = np.zeros((N, 2))
for a in mus: put(*a)
m2 *= duck[:, None]; wet = wet * duck[:, None] + w0; out = dry + m2
ir_t = T(1.3); ir = rng.normal(size=(len(ir_t), 2)) * np.exp(-ir_t * 5)[:, None]; F = 2 ** 21
for c in (0, 1):
    w = np.fft.irfft(np.fft.rfft(hp(wet[:, c], 250), F) * np.fft.rfft(lp(ir[:, c], 6000), F), F)[:N]; out[:, c] += w * .028
out[int(3.94 * SR):int(4 * SR)] *= np.linspace(1, 0, int(4 * SR) - int(3.94 * SR))[:, None] ** .5
out *= np.minimum(1, (L - np.arange(N) / SR) / .9)[:, None]
out = np.tanh(out / np.percentile(np.abs(out), 99.7) * .95) * .89
with wave.open(sys.argv[1], 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((out * 32767).astype('<i2').tobytes())
