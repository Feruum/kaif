# song excerpt + our own synthesized whooshes and hoofbeats + one CC0 eagle cry (GrayEpic, freesound 697363) -> mix.wav at -14 LUFS
import wave, array, math, random, subprocess, json, re, os
SR = 48000; B = 60 / 148; D = 25.97
HERE = os.path.dirname(os.path.abspath(__file__)); KAIF = os.path.abspath(HERE + '/../../..'); SND = HERE + '/../sounds'
random.seed(7)
def save(name, l, r=None):
    r = r or l; a = array.array('h')
    for x, y in zip(l, r): a.append(int(max(-1, min(1, x)) * 32000)); a.append(int(max(-1, min(1, y)) * 32000))
    w = wave.open(name, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(a.tobytes()); w.close()
def whoosh(dur, peak, f0, f1):
    n = int(dur * SR); out = []; low = band = 0
    for i in range(n):
        t = i / n; e = (t / peak) ** 2.5 if t < peak else ((1 - t) / (1 - peak)) ** 1.8
        f = f0 + (f1 - f0) * math.sin(math.pi * min(1, t / (2 * peak))); k = 2 * math.sin(math.pi * f / SR)
        x = random.random() * 2 - 1; low += k * band; high = x - low - .7 * band; band += k * high
        out.append(band * e * .55)
    return out
def shutter():
    n = int(.34 * SR); out = [0.0] * n
    for start, amp, dec in ((0, .9, .006), (.075, .65, .012), (.15, .35, .03)):
        for i in range(int(start * SR), n):
            t = i / SR - start; out[i] += amp * math.exp(-t / dec) * ((random.random() * 2 - 1) * .8 + .5 * math.sin(2 * math.pi * 2300 * t))
    return out
def hoofs(dur, t_from, t_to, gain_at, stride, pan_at):
    # a gallop: three dull knocks and a gap, louder and brighter as the horse comes on
    n = int(dur * SR); l = [0.0] * n; r = [0.0] * n; t = t_from
    while t < t_to:
        for off, amp in ((0, .8), (.09, .6), (.18, 1.0)):
            s0 = int((t + off + random.uniform(-.008, .008)) * SR); f = random.uniform(70, 105); low = 0; g = gain_at(t) * amp; pan = pan_at(t)
            for i in range(max(0, s0), min(n, s0 + int(.09 * SR))):
                x = (i - s0) / SR; low += .22 * (random.uniform(-1, 1) - low)
                v = g * math.exp(-x / .022) * (math.sin(2 * math.pi * f * x) * .8 + low * 1.1)
                l[i] += v * (1 - pan); r[i] += v * pan
        t += stride
    return l, r
# (file, time of its loudest point, gain): the flight through the wheel, the drop into the yurt, the door, two riders past the lens, the dust
ev = []
for name, dur, peak, f0, f1, at, g in (('w1', .9, .55, 300, 3200, 3.95, .9), ('w2', 1.4, .55, 200, 2400, 8.6, .8), ('w3', 1.5, .65, 160, 2600, 16.8, .75), ('w5', .55, .6, 350, 3000, 23.6, .6), ('w6', .6, .6, 300, 2800, 25.0, .65), ('w4', 1.2, .55, 250, 2000, 25.75, .9)):
    a = whoosh(dur, peak, f0, f1); save(f'{name}.wav', a, a[120:] + a[:120]); ev.append((f'{name}.wav', at * B - peak * dur, g))
near = lambda t: .05 + .5 * max(0, min(1, (t / B - 20.3) / 4.5)) ** 2
l1, r1 = hoofs(D, 20.4 * B, 26.0 * B, near, B, lambda t: .3 + .1 * math.sin(t * 3))
l2, r2 = hoofs(D, 21.6 * B + .11, 26.0 * B, near, B, lambda t: .7)
l3, r3 = hoofs(D, 26.3 * B, 32.4 * B, lambda t: .16, B / 1.3, lambda t: .45 + .2 * math.sin(t))
l4, r4 = hoofs(D, 32.2 * B, 36.0 * B, lambda t: .11, B, lambda t: .65)
l3 = [a + b for a, b in zip(l3, l4)]; r3 = [a + b for a, b in zip(r3, r4)]
save('hoofs.wav', [a + b + c for a, b, c in zip(l1, l2, l3)], [a + b + c for a, b, c in zip(r1, r2, r3)]); ev.append(('hoofs.wav', 0, .75))
ev.append((f'{SND}/e10_eagle.mp3', 5.9 * B, .35))
# ---- 5..8 ----
def tone(dur, fn):
    return [fn(i / SR) for i in range(int(dur * SR))]
def noise_lp(k):
    st = [0.0]
    def f():
        st[0] += k * (random.uniform(-1, 1) - st[0]); return st[0]
    return f
def place(name, data, at, g):
    save(f'{name}.wav', data, data[90:] + data[:90]); ev.append((f'{name}.wav', at, g))
for name, dur, peak, f0, f1, u, g in (('w7', 1.1, .7, 180, 2600, 39.4, .9), ('w8', .45, .55, 400, 3400, 43.05, .7), ('w9', .9, .7, 200, 2800, 54.8, .8), ('w10', 1.3, .55, 200, 2200, 50.0, .6), ('w11', 1.5, .7, 180, 2600, 62.4, .7)):
    a = whoosh(dur, peak, f0, f1); place(name, a, u * B - peak * dur, g)
# the gold plates clink into place and lock
def clink(f): return tone(.3, lambda t: math.exp(-t / .05) * (math.sin(2 * math.pi * f * t) + .6 * math.sin(2 * math.pi * f * 2.76 * t)) * .3)
pl = [0.0] * int(3 * SR)
for i in range(30):
    s0 = int((i / 30 * 2.2 + random.uniform(0, .06)) * B / .41 * .4 * SR)
    for j, v in enumerate(clink(random.uniform(1800, 4200))):
        if s0 + j < len(pl): pl[s0 + j] += v * (.35 + .5 * i / 30)
place('plates', pl, 40.1 * B, .5)
def thud():
    n = noise_lp(.05); return tone(.6, lambda t: math.exp(-t / .12) * (math.sin(2 * math.pi * (70 - 40 * t) * t) * .9 + n() * 1.6))
place('snap', thud(), 42.4 * B, .6); place('land', thud(), 43.65 * B, .8)
for i, (u, f, peak) in enumerate(((45, 'e01_clash_a.ogg', .15), (46, 'e02_clash_b.ogg', .22), (48, 'e03_clash_c.ogg', .17))):
    ev.append((f'{SND}/{f}', u * B - peak, .6)); place(f'hit{i}', thud(), u * B, .45)
# he bursts: a low boom and glass-like grains
def burst():
    n = noise_lp(.5); return tone(1.1, lambda t: math.exp(-t / .3) * (n() * .5 + .4 * math.sin(2 * math.pi * 52 * t)) + .15 * math.exp(-t / .5) * math.sin(2 * math.pi * 3300 * t) * (random.random() > .7))
place('burst', burst(), 48.45 * B, .8)
def wind():
    n = noise_lp(.04); d = 3.0; return tone(d, lambda t: n() * 2.2 * math.sin(math.pi * t / d) ** .8 * (.8 + .2 * math.sin(t * 5)))
place('wind', wind(), 49.3 * B, .45)
# the leopard: our own roar (a rasping low voice)
def roar():
    n = noise_lp(.25); ph = [0.0]; d = 1.15
    def f(t):
        f0 = 95 + 45 * math.sin(math.pi * min(1, t / .8)) + 6 * random.uniform(-1, 1); ph[0] += f0 / SR
        saw = 2 * (ph[0] % 1) - 1; am = .55 + .45 * abs(math.sin(2 * math.pi * 27 * t))
        e = min(1, t / .09) * max(0, 1 - max(0, t - .65) / .5)
        return math.tanh((saw * .7 + n() * 2.4) * am * 1.8) * e * .55
    return tone(d, f)
place('roar', roar(), 55.3 * B, .85)
# pecks on the stone as the drawings light
pk = [0.0] * int(1.6 * SR)
for i in range(16):
    s0 = int(i * .06 * SR + random.randint(0, 900)); n = noise_lp(.6)
    for j, v in enumerate(tone(.08, lambda t: math.exp(-t / .012) * (n() * .8 + .4 * math.sin(2 * math.pi * 900 * t)))): pk[s0 + j] += v
place('pecks', pk, 57.7 * B, .5)
cmd = ['ffmpeg', '-v', 'error', '-y', '-ss', '22.731', '-t', f'{D:.4f}', '-i', f'{KAIF}/edits/songs/hard.mp3']
for f, _, _ in ev: cmd += ['-i', f]
fc = ['[0:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.02,afade=t=out:st=%.3f:d=0.25[s]' % (D - .25)]
for i, (_, t, g) in enumerate(ev): fc.append(f'[{i+1}:a]aresample=48000,aformat=channel_layouts=stereo,volume={g},adelay={max(0, int(t * 1000))}:all=1[e{i}]')
fc.append('[s]' + ''.join(f'[e{i}]' for i in range(len(ev))) + f'amix=inputs={len(ev)+1}:normalize=0:duration=first,alimiter=limit=0.9[m]')
subprocess.run(cmd + ['-filter_complex', ';'.join(fc), '-map', '[m]', '-ar', '48000', 'raw.wav'], check=True)
def measure(f, flt):
    return subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', flt, '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(re.search(r'\{[^{}]*\}', measure('raw.wav', 'loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json')).group(0))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'raw.wav', '-af', f"loudnorm=I=-14:TP=-1.2:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true", '-ar', '48000', 'mix.wav'], check=True)
print(re.findall(r'I:\s+(-?[\d.]+) LUFS', measure('mix.wav', 'ebur128'))[-1], 'LUFS')
