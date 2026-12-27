# Own music and own voice for every boss, made from the sounds we already have (no credits). python3 bossmusic.py [ids]
import numpy as np, subprocess, sys
from scipy.signal import butter, sosfilt, fftconvolve, resample
from multiprocessing import Pool
R = 44100; SND = '/root/gd/game/snd/'
def load(n):
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', SND + n, '-ac', '2', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64); return a
def pitch(a, k): # k: 1 as it was, .5 an octave down and twice as long
    n = int(len(a) / k); x = np.arange(n) * k; return np.stack([np.interp(x, np.arange(len(a)), a[:, c]) for c in range(a.shape[1])], 1)
def filt(a, kind, f): return sosfilt(butter(2, f, kind, fs=R, output='sos'), a, axis=0)
def hall(a, t, wet, seed=1): # a big dark room; what rings over the end comes back at the beginning
    g = np.random.default_rng(seed); n = int(t * R); ir = g.normal(size=(n, 2)) * np.exp(-6 * np.arange(n) / n)[:, None]; ir = filt(ir, 'low', 3200); ir /= np.sqrt((ir ** 2).sum(0))
    y = np.stack([fftconvolve(a[:, c], ir[:, c]) for c in range(2)], 1); return a, y * wet
def beats(a): # where it beats (dynamic programming over the onsets, Ellis 2007)
    m = a.mean(1)[::2]; h = 256; fr = np.lib.stride_tricks.sliding_window_view(m, 1024)[::h]; S = np.abs(np.fft.rfft(fr * np.hanning(1024), axis=1)); o = np.maximum(0, np.diff(np.log1p(S * 10), axis=0)).sum(1); o = (o - o.mean()) / o.std(); fs = R / 2 / h
    ac = np.correlate(o, o, 'full')[len(o) - 1:]; L = np.arange(1, len(ac)); w = np.exp(-.5 * (np.log2(60 * fs / L / 105) / .5) ** 2); w[(L < fs * .35) | (L > fs * 1.1)] = 0; p = int(L[np.argmax(ac[1:] * w)])
    c = o.copy(); back = -np.ones(len(o), int)
    for i in range(p // 2 + 1, len(o)):
        j = np.arange(max(0, i - 2 * p), i - p // 2); s = c[j] - 60 * np.log((i - j) / p) ** 2; k = np.argmax(s); c[i] += s[k]; back[i] = j[k]
    i = len(o) - p + int(np.argmax(c[-p:])); B = []
    while i >= 0: B.append(i); i = back[i]
    B = np.array(B[::-1]); return B / fs, float(o[np.minimum(B + 1, len(o) - 1)].mean()), p / fs
def root(a): # its deepest home note
    n = min(len(a), R * 30); S = np.abs(np.fft.rfft(a[:n].mean(1) * np.hanning(n))); f = np.fft.rfftfreq(n, 1 / R); w = (f > 50) & (f < 900); pc = np.round(12 * np.log2(f[w] / 55)).astype(int) % 12; return 55 * 2 ** (np.argmax(np.bincount(pc, S[w] ** 2, 12)) / 12)
def put(y, s, t, v, pan=0.0):
    i = int(t * R) % len(y); g = np.array([1 - max(0, pan), 1 + min(0, pan)]) * v; s = s * g; n = len(s); e = min(n, len(y) - i); y[i:i + e] += s[:e]
    if e < n: y[:min(n - e, len(y))] += s[e:e + len(y)]
def env(n, a, d): t = np.arange(n) / R; return np.minimum(1, t / a) * np.exp(-t / d)
def drum(f=52, d=.35): n = int(R * d * 4); t = np.arange(n) / R; x = np.sin(2 * np.pi * (f * t + 2.2 * (1 - np.exp(-t * 28)))) * env(n, .002, d); return np.stack([x, x], 1)
def tone(f, t, d, kind='bell'):
    n = int(R * t); x = np.arange(n) / R
    if kind == 'bell': y = sum(np.sin(2 * np.pi * f * q * x) * v * np.exp(-x * (1.0 + q) / d) for q, v in [(.5, .5), (1, 1), (1.19, .5), (1.5, .35), (2, .5), (2.74, .3), (4.1, .15)])
    elif kind == 'box': y = np.sin(2 * np.pi * f * x + 1.5 * np.sin(2 * np.pi * f * 3 * x) * np.exp(-x * 9)) * np.exp(-x / d)
    else: # voices: many slightly different saws through a mouth
        g = np.random.default_rng(int(f)); y = sum(((f * (1 + g.normal() * .006) * x + g.random()) % 1) - .5 for _ in range(7)) / 4; y = filt(y, 'band', [350, 1100]) * np.minimum(1, np.minimum(x, x[::-1]) / .5) * 1.6
    return np.stack([y, y], 1)
def noise(t, lo, hi, shape, seed): n = int(R * t); g = np.random.default_rng(seed).normal(size=(n, 2)); return filt(g, 'band', [lo, hi]) * shape(np.linspace(0, 1, n))[:, None]
# id: which track it grows out of, how low, the darkest cut, the sound that is only its own, [its voice: what, how low, what else, how low, how loud]
B = {
    'drowned': ('boss', .90, 5200, 'bells', [('roar0', .62), ('boom0', .5, .6), ('bell0', .4, .35)]),
    'page': ('page', .84, 6500, 'quill', [('growl2', 1.25), ('shatter0', .7, .4), ('growl0', .8, .7)]),
    'quiet': ('quiet', .80, 3400, 'choir', [('bell0', .5, .5), ('growl1', .55, .5)]),
    'fall': ('fall', .86, 6500, 'chains', [('shatter1', .5, .7), ('roar1', 1.2, .6)]),
    'space': ('space', .84, 6500, 'pulse', [('power0', .5, .8), ('laser0', .35, .5), ('boom1', .6, .6)]),
    'city': ('city', .88, 6500, 'motor', [('growl3', .55), ('growl0', .7, .8), ('roar1', .9, .5)]),
    'forge': ('forge', .82, 5800, 'anvil', [('roar0', .5), ('fire0', .6, .8), ('slam0', .5, .5)]),
    'clock': ('clock', .90, 7500, 'ticks', [('bell0', .8, .5), ('needle', .4, .5), ('roar1', .8, .5), ('parry0', .5, .4)]),
    'kitchen': ('boss', .74, 4800, 'steps', [('slam1', .4), ('boom2', .4, .9), ('roar1', .5, .6)]),
    'library': ('battle', .80, 5200, 'pages', [('roar1', .72), ('fire1', .8, .5), ('dash0', .5, .5)]),
    'arena': ('boss', 1.10, 8000, 'march', [('growl1', 1.4), ('roar0', 1.35, .6), ('needle', .6, .4)]),
    'theatre': ('window', .86, 6500, 'box', [('shatter2', .8, .5), ('growl2', 1.1, .6), ('bell0', 1.2, .3)])}
def make(id):
    src, k, cut, own, V = B[id]; a = pitch(load('music_%s.ogg' % src), k); a = filt(a, 'low', cut); T, sharp, p = beats(a); f0 = root(a); y = np.zeros_like(a); g = np.random.default_rng(len(id)); W = lambda n, q=1.0: pitch(load(n + '.wav'), q)
    d1, d2 = drum(46), drum(70, .16); hit = W('heavy0', .55)
    for i, t in enumerate(T): # war drums under all of them, each time in another order
        pat = {'march': [1, .5, .8, .5], 'steps': [1, 0, 0, 0], 'motor': [1, 0, 1, .4], 'anvil': [1, 0, .7, 0]}.get(own, [1, 0, .6, .3])[i % 4]
        if pat: put(y, d1, t, .5 * pat); put(y, hit, t, .22 * pat)
        if i % 8 == 7: put(y, d2, t + p * .5, .35)
    n = len(T); half = lambda: [(t + j * p / 2, 2 * i + j) for i, t in enumerate(T) for j in (0, 1)]
    if own == 'bells': b = tone(f0 * 2, 6, 2.6); [put(y, b, T[i], .16, .4 * (-1) ** (i // 8)) for i in range(0, n, 8)]; [put(y, noise(p * 4, 90, 500, lambda x: np.sin(np.pi * x) ** 2, i), T[i], .35) for i in range(0, n, 4)]
    if own == 'quill': s = [noise(.09 + .05 * q, 2600, 8000, lambda x: np.sin(np.pi * x) ** .5, q) for q in range(4)]; [put(y, s[q % 4], t, .11 if q % 4 else .2, .5 * (-1) ** q) for t, q in half() if q % 8 != 5]
    if own == 'choir': [put(y, tone(f0 * [2, 2, 2.3784, 1.8877][i // 4 % 4] * m, p * 4.4, 1, 'voice'), T[i], v) for i in range(0, n, 4) for m, v in ((1, .4), (1.5, .22), (2, .16))]
    if own == 'chains': c = W('parry0', .45); [put(y, c, t, .13 if q % 3 else .22, g.uniform(-.7, .7)) for t, q in half() if g.random() < .55]; [put(y, noise(p * 8, 200, 900, lambda x: np.sin(np.pi * x), i), T[i], .25) for i in range(0, n, 8)]
    if own == 'pulse': [put(y, tone(f0 * 4 * 2 ** ([0, 3, 7, 10, 12, 10, 7, 3][q % 8] / 12), 1.2, .28, 'box'), t, .09, .6 * np.sin(q)) for t, q in half()]
    if own == 'motor': x = np.arange(len(y)) / R; o = np.tanh(3 * (((f0 / 2 * x) % 1) - .5) + 2 * np.sin(2 * np.pi * f0 / 4 * x)); o = filt(o, 'low', 420) * (.55 + .45 * np.sin(2 * np.pi * x / (p * 2))); o *= np.minimum(1, np.minimum(x, x[::-1]) * 8); y += o[:, None] * .13
    if own == 'anvil': c = W('parry1', .6); h = W('heavy1', .7); [(put(y, c, T[i], .3, .25), put(y, h, T[i], .3)) for i in range(1, n, 2)]; [put(y, c, T[i] + p * .5, .13, -.4) for i in range(3, n, 8)]
    if own == 'ticks': c, d = W('tick', 1.3), W('tick', .8); [put(y, c if q % 2 else d, t, .55, .5 * (-1) ** q) for t, q in half()]; b = tone(f0 * 4, 4, 1.4); [put(y, b, T[i], .13) for i in range(0, n, 16)]
    if own == 'steps': b, c = W('boom0', .42), W('slam0', .4); [(put(y, b, T[i], .8), put(y, c, T[i], .5)) for i in range(0, n, 4)]; [put(y, b, T[i] + p * .12, .4) for i in range(4, n, 8)]
    if own == 'pages': [put(y, noise(p * .9, 900, 5200, lambda x: x ** 2 * (1 - x) * 6 * (.6 + .4 * np.sin(x * 90)), q), t, .2, g.uniform(-.8, .8)) for t, q in half() if q % 4 in (1, 2)]; [put(y, tone(f0 * 2, p * 8, 1, 'voice'), T[i], .2) for i in range(0, n, 8)]
    if own == 'march': s = noise(.13, 900, 7500, lambda x: np.exp(-x * 5), 3); [put(y, s, T[i] + p * q, v, .2) for i in range(n) for q, v in ([(0, .22), (.5, .12)] if i % 4 else [(0, .3), (.5, .14), (.75, .14)])]
    if own == 'box': [put(y, tone(f0 * 8 * 2 ** ([0, 7, 3, 12, 10, 7, 8, 7][q % 8] / 12), 1.8, .5, 'box'), t, .10, .5) for t, q in half() if q % 3 != 2]
    dry, wet = hall(y, 2.6, .22); n = len(a); w = np.zeros_like(a); [w.__iadd__(np.pad(wet[i:i + n], ((0, max(0, n - len(wet[i:i + n]))), (0, 0)))) for i in range(0, len(wet), n)]
    m = a / np.sqrt((a ** 2).mean()) * .12 + (dry + w) * .75; m = np.tanh(m / max(1e-9, np.abs(m).max()) * 1.5) / np.tanh(1.5) * .92
    q = np.linspace(0, 1, 260)[:, None]; m[:260] *= q; m[-260:] *= q[::-1]; save(m, 'music_boss_%s.ogg' % id, ['-c:a', 'libvorbis', '-b:a', '112k'])
    v = np.zeros((int(R * 2.6), 2)); [put(v, fade(W(q[0], q[1])[:len(v) - R // 3]), .0 + .05 * i, (q[2] if len(q) > 2 else 1.0) / max(.05, np.abs(W(q[0], q[1])).max())) for i, q in enumerate(V)]
    d, w = hall(v, 1.6, .3, 7); w[:len(d)] += d; w = w[:int(R * 3.0)] * np.linspace(1, 0, int(R * 3.0))[:len(w), None] ** .5; w = np.tanh(w / np.abs(w).max() * 2.2); w = w.mean(1, keepdims=True); save(w / np.abs(w).max() * .9, 'roar_%s.wav' % id, ['-c:a', 'pcm_s16le'], 1)
    ce = lambda x: float((np.abs(np.fft.rfft(x.mean(1)[:R * 20])) * np.fft.rfftfreq(min(len(x), R * 20), 1 / R)).sum() / np.abs(np.fft.rfft(x.mean(1)[:R * 20])).sum())
    return '%-8s from %-6s %4.1f s, beat %3.0f a minute (on the beat: %.1f), home %.0f Hz, brightness %4.0f, seam %.3f, voice %4.0f' % (id, src, len(m) / R, 60 / p, sharp, f0, ce(m), np.abs(m[0] - m[-1]).max(), ce(w))
def fade(a): a = a.copy(); q = min(len(a), 2000); a[-q:] *= np.linspace(1, 0, q)[:, None]; return a
def save(a, n, how, ch=2): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', str(ch), '-i', '-', *how, SND + n], input=a.astype(np.float32).tobytes(), check=True)
if __name__ == '__main__':
    with Pool(2) as P:
        for l in P.imap(make, sys.argv[1:] or list(B)): print(l, flush=True)
