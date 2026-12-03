"""Riemann Pips · the film's sound: Vietnamese narration + foley + score, all placed from out/events.json (exported by the page).
Score: 96 bpm, D major pentatonic, in the style's palette (marimba, kalimba, glockenspiel, vibraphone struck and bowed, harp, pizzicato cellos, hang, woodblock, synthesized shaker).
Data as pitch: each Pip landing on the walk is pitched by M(n); each zero on the critical line by its order.
Usage: python mix.py [events.json] [out.wav]   (LIB must point at the library)
"""
import json, os, sys
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
LIB = os.environ['LIB']
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, bp, lp, hp, add, compress, limit, t_, env_exp, whoosh

HERE = os.path.dirname(os.path.abspath(__file__))
EVF = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'out', 'events.json')
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, 'out', 'mix.wav')
D = json.load(open(EVF)); DUR = float(D['dur']); EV = D['ev']; N = int(DUR * SR)
rng = np.random.default_rng(7)
C = {e['name']: e['t'] for e in EV if e['type'] == 'cue'}
PENTA = [50, 52, 54, 57, 59, 62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86]   # D major pentatonic
B = 60 / 96

# ———————— foley ————————
fx = np.zeros((N, 2))
def felt_step():
    d = .07; x = lp(rng.standard_normal(len(t_(d))), 900, 2) * env_exp(d, .012)
    x += np.sin(2 * np.pi * (150 + 70 * rng.random()) * t_(d)) * env_exp(d, .018) * .6
    return x / (np.abs(x).max() + 1e-9)
def plip(f0, d=.12):
    f = f0 * (1.25 - .45 * t_(d) / d); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .03); x[:48] *= np.linspace(0, 1, 48); return x
def sigh(length=.6, f0=480):
    d = length; f = f0 * (1 - .45 * t_(d) / d)
    x = bp(rng.standard_normal(len(t_(d))), 500, 1800) * .35 + np.sin(2 * np.pi * np.cumsum(f) / SR) * .5
    return x * np.sin(np.pi * t_(d) / d) ** 1.5
def poof():
    d = .22; x = lp(rng.standard_normal(len(t_(d))), 2200, 2) * env_exp(d, .05); return x / (np.abs(x).max() + 1e-9)
def paper(d=.5):
    x = bp(rng.standard_normal(len(t_(d))), 1500, 6000) * np.sin(np.pi * t_(d) / d) ** 2; return x / (np.abs(x).max() + 1e-9)

for e in EV:
    k, g, pan = e['type'], e.get('g', .5), e.get('pan', 0)
    if k == 'step': add(fx, felt_step(), e['t'], .07 * g ** 1.2, pan * .8)
    elif k == 'paint':
        if e.get('hero'):
            if e['mu'] == 0: add(fx, sigh(.9, 430), e['t'], .3, pan * .5)
            else: add(fx, felt_step(), e['t'] + .3, .3, pan * .5)
        else: add(fx, plip(900 + 300 * (e['mu'] + 1)), e['t'], .035, pan * .8)
    elif k == 'poof': add(fx, poof(), e['t'], .06, pan * .8)
    elif k == 'zero': add(fx, plip(1400, .1), e['t'], .12, pan * .6)
for a, b, gn in [('cu0', 'cu1', .04), ('crane0', 'crane1', .04), ('wide0', 'wide1', .035), ('lapse0', 'lapse1', .03), ('end0', 'end1', .035)]:
    add(fx, lp(whoosh(C[b] - C[a] + .3, 1.0), 2400), C[a], gn, 0.0)
for c in ('corridor', 'strip0'): add(fx, paper(.6), C[c], .05, .1)
room = lp(rng.standard_normal(N), 380, 2) * .003
fx += np.stack([room, np.roll(room, 1301)], 1)

# ———————— score ————————
ev = []
# intro: hang D and A, kalimba climbing as the title lands
ev += [(0.05, 'hang', 62, 2.4, .42, -.15, .7), (0.6, 'hang', 69, 2.0, .34, .15, .6)]
for i, p in enumerate([62, 66, 69, 74, 76]): ev.append((1.2 + i * B / 2, 'kalimba', p, .8, .35, -.3 + .15 * i, .55))
ev.append((C['cu0'], 'vibraphone_bowed', 74, 2.6, .38, .2, .36))
# the rule: a quiet marimba arpeggio; each hero's verdict gets its own colour
t = C['cu1']; i = 0
while t < C['crane0']:
    ev.append((t, 'marimba', [62, 66, 69, 66][i % 4], .4, .28, .15, .42)); t += B; i += 1
for e in EV:
    if e['type'] == 'paint' and e.get('hero'):
        if e['mu'] == 1: ev += [(e['t'] + .3, 'glockenspiel', 86, .8, .4, .2, .3), (e['t'] + .3, 'vibraphone', 74, 1.6, .4, 0, .45)]
        elif e['mu'] == -1: ev += [(e['t'] + .3, 'cellos_pizz', 45, .6, .6, -.1, .8), (e['t'] + .3, 'marimba', 57, .6, .45, -.1, .5)]
        else: ev += [(e['t'] + .1, 'vibraphone_bowed', 57, 2.2, .35, 0, .35)]
# the wave: every third Pip a kalimba note pitched by μ
for e in EV:
    if e['type'] == 'paint' and not e.get('hero') and e['n'] % 3 == 0:
        ev.append((e['t'], 'kalimba', {1: 74, -1: 69, 0: 62}[e['mu']], .4, .3, e['pan'] * .7, .4))
# the walk: groove (D · Bm · G · A), xylophone per landing pitched by M(n)
LOOP = [(38, [62, 66, 69]), (35, [62, 66, 71]), (43, [62, 67, 71]), (45, [64, 69, 73])]
t = C['walk0']; i = 0
while t < C['corridor'] - .6:
    root, ch = LOOP[int((t - C['walk0']) // (2 * B)) % 4]
    if i % 2 == 0: ev.append((t, 'cellos_pizz', root + (7 if i % 4 == 2 else 0), .4, .5, -.15, .75))
    ev.append((t, 'marimba', ch[i % 3] + 12, .25, .3, .2, .42)); t += B / 2; i += 1
last = -1
for e in sorted([e for e in EV if e['type'] == 'land'], key=lambda e: e['t']):
    if e['t'] - last < .05: continue
    last = e['t']; ev.append((e['t'], 'xylophone', PENTA[int(np.clip(8 + e['M'], 0, 15))], .2, .26, e['pan'] * .6, .16))
# near-silence, then the corridor is printed: one bowed vibraphone chord
for p, v in [(62, .32), (69, .28), (74, .25)]: ev.append((C['corridor'], 'vibraphone_bowed', p, 3.6, v, 0, .38))
ev.append((C['corridor'] + .05, 'hang', 62, 3.0, .3, 0, .4))
# the time-lapse: marimba ostinato accelerating with the roll; lands on −23 with harp and low cello
for e in EV:
    if e['type'] == 'tick': ev.append((e['t'], 'marimba', PENTA[5 + int(e['u'] * 6)] + 12, .15, .22 + .1 * e['u'], .2 * np.sin(e['u'] * 9), .3))
R1 = C['roll1']
for i, p in enumerate([38, 50, 57, 62, 66, 69, 74]): ev.append((R1 + i * .035, 'harp', p, 2.6, .55, -.3 + i * .1, .6))
ev += [(R1, 'cellos_pizz', 38, 1.0, .65, 0, .8), (R1, 'vibraphone', 66, 2.4, .35, 0, .4)]
# silence until the first zero; each zero a glockenspiel note, rising with its order, over a hang pulse
for e in EV:
    if e['type'] == 'zero':
        ev += [(e['t'], 'glockenspiel', PENTA[5 + e['k']] + 12, .8, .42, e['pan'] * .6, .3), (e['t'], 'kalimba', PENTA[3 + e['k'] % 6], .6, .3, e['pan'] * .5, .35)]
        if e['k'] % 2 == 0: ev.append((e['t'], 'hang', 50 if e['k'] % 4 == 0 else 57, 1.6, .3, 0, .5))
ev.append((C['strip1'], 'vibraphone_bowed', 69, 4.5, .26, .1, .3))
# the end: harp sweep and a held D chord, still to the last frame
E = C['end0']
for i, p in enumerate([38, 50, 57, 62, 66, 69, 74, 78]): ev.append((E + i * .045, 'harp', p, 4.0, .58, -.3 + i * .09, .65))
ev += [(E, 'vibraphone', 66, 4.5, .4, 0, .5), (E, 'vibraphone', 74, 4.5, .36, .1, .45), (E, 'cellos', 38, 6.5, .3, 0, .5), (E + .1, 'vibraphone_bowed', 62, 9.0, .3, -.1, .4),
       (C['still'], 'hang', 62, 3.0, .3, -.2, .45), (C['endLine'], 'glockenspiel', 81, 2.5, .3, .2, .25), (C['endLine'] + .04, 'harp', 74, 3.0, .4, -.1, .4)]
S.seed(5)
music = S.render(ev, dur=DUR + 3, master=False)[:N]
sh = np.zeros(N)
def shaker(a, b, gain, step=B / 4):
    j = 0; t = a
    while t < b:
        d = .06; x = hp(rng.standard_normal(len(t_(d))), 5000, 2) * env_exp(d, .012) * (1.0 if j % 4 == 0 else .55) * gain
        i0 = int(t * SR); sh[i0:i0 + len(x)] += x[:max(0, min(len(x), N - i0))]; t += step; j += 1
shaker(C['walk0'], C['corridor'] - .6, 1.0); shaker(C['roll0'], C['roll1'], 1.2, B / 6)
music += np.stack([sh * .018, np.roll(sh, 240) * .018], 1)
music = S.room(music, size=.34, mix=.17)
music = music - .44 * np.stack([bp(music[:, 0], 300, 4000), bp(music[:, 1], 300, 4000)], 1)

# ———————— narration ————————
vo = np.zeros((N, 2)); duck = np.zeros(N)
for e in [e for e in EV if e['type'] == 'vo']:
    x, sr = sf.read(os.path.join(HERE, 'voice', e['id'] + '.wav'))
    if x.ndim > 1: x = x.mean(1)
    x = resample_poly(x, SR, sr)
    x = hp(x, 90, 2); x = compress(x / (np.abs(x).max() + 1e-9) * .8, thr=.25, ratio=3.0)
    add(vo, x, e['t'], 1.0, 0.0)
    i0 = int(e['t'] * SR); duck[max(0, i0 - int(.15 * SR)):min(N, i0 + len(x) + int(.25 * SR))] = 1
k = int(.12 * SR); duck = np.convolve(duck, np.ones(k) / k, 'same')
rms = lambda a: np.sqrt(np.mean(a[np.abs(a).sum(1) > 1e-4] ** 2))
bed = fx + music * .8
bed_rms = rms(bed[duck < .5])
vo *= (bed_rms * 10 ** (10 / 20)) / rms(vo)
bed *= (1 - .45 * duck)[:, None]
mix = bed + vo
mix = np.stack([compress(mix[:, 0], thr=.35, ratio=2.2), compress(mix[:, 1], thr=.35, ratio=2.2)], 1)
mix = np.stack([limit(mix[:, 0]), limit(mix[:, 1])], 1)
k = int(.4 * SR); mix[-k:] *= np.linspace(1, 0, k)[:, None] ** 1.5
os.makedirs(os.path.dirname(OUT), exist_ok=True)
sf.write(OUT, mix.astype(np.float32), SR)
used = ['hang', 'vibraphone', 'vibraphone_bowed', 'kalimba', 'cellos_pizz', 'cellos', 'marimba', 'glockenspiel', 'harp', 'xylophone']
cr = S.credits(used); open(os.path.join(os.path.dirname(OUT), 'instruments.txt'), 'w').write('\n'.join(cr) if isinstance(cr, list) else str(cr))
print('mix', mix.shape, 'peak', round(float(np.abs(mix).max()), 3))
