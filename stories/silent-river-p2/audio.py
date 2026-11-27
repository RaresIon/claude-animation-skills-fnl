# Silent River P2 sound: real CC0 sounds (sounds.json) placed against the voice timing, one sound per event.
import json, subprocess, numpy as np, soundfile as sf
from scipy import signal
SR = 44100
L = json.load(open('audio/lines.json')); W = json.load(open('audio/words_new.json'))
Ls = lambda i: L[i]['start']; Le = lambda i: L[i]['start'] + L[i]['dur']
def wt(li, w):
    for x in W:
        if x['line'] == li and x['w'].lower().strip('.,?!').startswith(w): return x['s']
    return Ls(li)
HORN = wt(7, 'horn'); CARD = Le(21) + 1.45; END = CARD + 5.2
T = dict(b2=Le(2) + .27, lab=7.4, stilts=10.3, clamp=15.2, squeak=17.45, snap=18.95, ladder=20.0, horn=20.95, dockwalk=23.3, dockend=25.45,
         under=27.7, boat=29.25, watch=31.25, backwin=32.75, drop=35.2, wide2=37.2, edge=39.0, map=40.6, trail=42.4, vine=45.3, freeze=47.6,
         far=50.55, creek=52.85, onward=54.85, hat=56.5, rai=59.55, rapids=61.4, relax=63.95, down=66.6, stiff=68.75, final=71.0)
N = int((END + .2) * SR)
_cache = {}
def load(name, rate=1.0):
    k = (name, rate)
    if k not in _cache:
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'audio/sfx/{name}.mp3', '-ac', '1', '-ar', str(int(SR / rate)), '-f', 'f32le', '-'], capture_output=True).stdout
        x = np.frombuffer(raw, np.float32).astype(np.float64); x = x / (np.max(np.abs(x)) + 1e-9); _cache[k] = x
    return _cache[k]
def fades(x, a=.01, b=.05):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x
def seg(name, t0=0.0, dur=None, rate=1.0, a=.01, b=.05):
    x = load(name, rate); i = int(t0 * SR); j = len(x) if dur is None else min(len(x), i + int(dur * SR))
    return fades(x[i:j], a, b)
def loop(name, dur, start=0.0, rate=1.0):
    x = load(name, rate)[int(start * SR):]; n = int(dur * SR); out = np.zeros(n); i = 0; xf = int(.3 * SR)
    while i < n:
        c = x[:min(len(x), n - i)].copy(); out[i:i + len(c)] += c
        if i + len(c) >= n: break
        i += len(c) - xf
    return fades(out, .3, .3)
def place(buf, x, at, g=1.0):
    i = int(at * SR)
    if i < 0: x = x[-i:]; i = 0
    j = min(len(buf), i + len(x)); buf[i:j] += x[:j - i] * g
def bp(x, lo, hi): b, a = signal.butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
def lp(x, f): b, a = signal.butter(2, f / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def env(n, pts):  # pts: [(t, gain)], absolute seconds
    tt = np.arange(n) / SR; return np.interp(tt, [p[0] for p in pts], [p[1] for p in pts])

bed = np.zeros(N); sfx = np.zeros(N); mus = np.zeros(N)
# ---- beds ----
# hook: the rapids at full, dead silence on the smash cut
roar = loop('rapids_bed', T['b2'] + .1) + loop('rapids_big', T['b2'] + .1) * .8
roar[-int(.012 * SR):] *= np.linspace(1, 0, int(.012 * SR)); place(bed, roar, 0, .75)
# dawn at the station: night jungle + cicadas, from just after the cut until the trail
d = T['trail'] - (T['b2'] + .3); place(bed, loop('jungle_night', d), T['b2'] + .3, .28); place(bed, lp(loop('cicadas', d), 5000), T['b2'] + .3, .08)
# under the surface: everything muffled
place(bed, loop('underwater', T['boat'] - T['under']), T['under'], .5)
# the jungle trail by day; the creek trickle gets louder at the end of b6
d = T['rapids'] - T['trail']; place(bed, loop('jungle_day', d), T['trail'], .3)
trick = loop('creek', 4.5) * env(int(4.5 * SR), [(0, .05), (4.5, .5)]); place(bed, trick, T['rapids'] - 4.5, 1)
# the rapids: a wall of sound, dipping under one heartbeat on the final image, hard cut on the card
d = CARD - T['rapids']; r2 = (loop('rapids_bed', d) + loop('rapids_big', d) * .8)
r2 *= env(len(r2), [(0, .8), (T['final'] + .7 - T['rapids'], .8), (T['final'] + 1.0 - T['rapids'], .25), (d, .22)])
r2[-int(.01 * SR):] *= np.linspace(1, 0, int(.01 * SR)); place(bed, r2, T['rapids'], .85)
# ---- music: a low dark drone under b2..b7, never on the card ----
d = CARD - T['b2'] - .4; dr = loop('drone', d); dr *= env(len(dr), [(0, 0), (1.5, 1), (d - 1, 1), (d, 0)]); place(mus, dr, T['b2'] + .4, 1)
place(mus, loop('tonal_wind', 6.0), T['creek'] - 1.5, .5)
# ---- events: one sound each ----
place(sfx, seg('whoosh'), 1.45, .5)                                      # the rule card slides in
place(sfx, seg('sting_b', 0, 2.5), T['b2'] + .9, .45)                    # reveal: seven outside
for k in range(14): place(sfx, seg('heartbeat', 0, .9), T['lab'] + k * .82, .32)   # held breath
place(sfx, seg('sting_a', 0, 2.5), T['stilts'] + .05, .55)               # reveal: grey legs under the hut
place(sfx, seg('creak', 0, 1.2), T['slit'] if 'slit' in T else 12.8, .2)
place(sfx, lp(seg('monkey_squeak'), 2500), wt(6, 'almost') + .35, .75)   # one muffled chirp
place(sfx, seg('sting_a', 0, 3.0), T['snap'] + .2, .8)                   # all seven heads snap to the window
place(sfx, seg('subrush', 0, 2.0), T['snap'] + .15, .5)
place(sfx, seg('ladder', 0, .9), T['ladder'] + .35, .8)                  # a foot on the bottom rung
place(sfx, seg('horn_a', 0, 3.6, b=.6), HORN, 1.0)                       # the horn: loudest sound so far
place(sfx, seg('creak', 0, 2.0), T['dockwalk'] + .2, .25)                # dock planks under their weight
for i in range(7): place(sfx, seg('splash_a' if i % 2 else 'splash_b', 0, 1.4), 24.3 + i * .5 + .32, .5)
place(sfx, seg('bubbles', 0, 2.0), T['under'] + .1, .45)
place(sfx, seg('boat_engine', 2.0, 6.0, b=1.5), T['boat'] - .4, .45)    # reversing engine
for k, at in enumerate([T['boat'] + .5, T['boat'] + 1.3]): place(sfx, bp(seg('shout', 0, .55 if k else .8), 500, 2500), at, .35)   # far shouts, cut short
place(sfx, seg('window', 0, 1.6), T['backwin'] + .3, .7)                 # window latch
for d0 in (0, .55, 1.1): place(sfx, seg('land', 0, .4), T['drop'] + d0 + .45, .7); place(sfx, seg('drop_a', 0, .8), T['drop'] + d0 + .45, .25)
place(sfx, seg('leaves_walk', 2, T['edge'] - T['wide2']), T['wide2'], .3)
place(sfx, seg('bubbles', 0, 1.2), T['wide2'] + 1.0, .2)                 # a last bubble from the river
place(sfx, seg('whoosh'), T['map'], .3)
place(sfx, seg('leaves_walk', 5, T['freeze'] - T['trail']), T['trail'], .25)
place(sfx, seg('whoosh'), T['trail'] + .05, .4)
place(sfx, seg('swish', 0, None, rate=.55), T['vine'] + .7, .7)          # the slow upward stroke
place(sfx, seg('breath_scared', 0, 2.6), T['freeze'] + .4, .3)
place(sfx, seg('branch'), T['far'] + .12, .8)                            # crack, off-screen
place(sfx, seg('sting_b', 0, 2.5), T['far'] + .6, .45)
place(sfx, seg('twig'), T['creek'] + .08, .8)
place(sfx, seg('sting_a', 0, 2.5), T['creek'] + .3, .6)
for k in range(3): place(sfx, seg('heartbeat', 0, .9), T['creek'] + .5 + k * .7, .35)
place(sfx, seg('leaves_walk', 10, T['rapids'] - T['onward']), T['onward'], .22)
place(sfx, seg('sigh', 0, 2.0), T['relax'] + 1.0, .35)
place(sfx, seg('sting_b', 0, 2.5), T['down'] + .3, .5)                   # the walker, unheard (under the roar)
place(sfx, seg('heartbeat', 0, .9), T['final'] + .75, 1.0)               # one heartbeat as the roar dips
# ---- voice + mix ----
vo, vsr = sf.read('audio/vo.wav')
if vo.ndim > 1: vo = vo.mean(1)
vo = signal.resample_poly(vo, SR, vsr); vo = vo / np.max(np.abs(vo)) * .9
VO = np.zeros(N); VO[:min(N, len(vo))] = vo[:N]
venv = lp(np.abs(VO), 5); vk = np.clip(venv / .04, 0, 1)
mix = VO * 1.0 + bed * (1 - .45 * vk) + mus * .16 * (1 - .5 * vk) + sfx * .7
mix[int(CARD * SR):] = 0                                                  # silence on the card
mix = mix / np.max(np.abs(mix)) * .89
sf.write('audio/mix.wav', np.stack([mix, mix], 1), SR)
print('mix', round(len(mix) / SR, 2), 's')
