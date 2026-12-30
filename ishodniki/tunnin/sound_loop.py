#!/usr/bin/env python3
"""Song excerpt + quiet synthesised whooshes and hits on the joins, levelled to -14 LUFS when there is a song (effects alone stay quiet, near -21), muxed onto the silent film.
sound.py film.mp4 out.mp4 [--song song.mp3 --start 95.1] [--whoosh 2,4,6] [--hit 10,12] [--bpm song.mp3]
--bpm only prints the tempo and beat times of a song. Needs numpy, ffmpeg and ffprobe."""
import argparse, os, re, subprocess, sys, tempfile, wave
import numpy as np
p = argparse.ArgumentParser(); p.add_argument('film', nargs='?'); p.add_argument('out', nargs='?'); p.add_argument('--song'); p.add_argument('--start', type=float, default=0); p.add_argument('--whoosh', default=''); p.add_argument('--hit', default=''); p.add_argument('--bpm'); a = p.parse_args()
if a.bpm:
    # spectral flux -> steady tempo and phase that collect the most onsets; good for music made to a click
    sr, hop = 22050, 256; y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', a.bpm, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
    n = (len(y) - 1024) // hop; S = np.log1p(30 * np.abs(np.fft.rfft(np.stack([y[i * hop:i * hop + 1024] for i in range(n)]) * np.hanning(1024)))); o = np.maximum(0, np.diff(S, axis=0)).sum(1); o = np.maximum(0, o - np.convolve(o, np.ones(40) / 40, 'same')); fr = sr / hop; idx = np.arange(len(o))
    def score(bpm): return abs((o * np.exp(-2j * np.pi * idx * bpm / 60 / fr)).sum())
    grid = np.arange(60, 185, .02); sc = np.array([(score(b) + .5 * score(2 * b)) * np.exp(-.5 * (np.log2(b / 118) / .7) ** 2) for b in grid]); bpm = grid[sc.argmax()]
    ph = -np.angle((o * np.exp(-2j * np.pi * idx * bpm / 60 / fr)).sum()) / (2 * np.pi); B = 60 / bpm; t0 = (ph % 1) * B + 512 / sr
    print(f'bpm {bpm:.2f} (if it feels twice too fast or slow, halve or double it)'); print(' '.join(f'{t0 + i * B:.2f}' for i in range(int((len(y) / sr - t0) / B)))); sys.exit()
SR = 48000; D = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', a.film], capture_output=True, text=True).stdout); N = int(D * SR); fx = np.zeros((N + SR * 3, 2)); rng = np.random.default_rng(4)
def whoosh(at, dur=1.2, gain=.3, f0=170, f1=1700):   # loudest exactly on the join
    n = int(dur * SR); t = np.arange(n) / n; e = np.where(t < .6, (t / .6) ** 2.4, ((1 - t) / .4) ** 1.7); x = rng.uniform(-1, 1, n); y = np.zeros(n); lo = ba = 0.; k = 2 * np.sin(np.pi * (f0 + (f1 - f0) * np.sin(np.pi * np.minimum(1, t / 1.2))) / SR)
    for i in range(n): lo += k[i] * ba; hi = x[i] - lo - .7 * ba; ba += k[i] * hi; y[i] = ba
    s = int((at - .6 * dur) * SR); j = max(0, -s); s = max(0, s); y = (y * e * gain)[j:]; pan = np.linspace(-.3, .3, len(y)); m = min(len(y), len(fx) - s); fx[s:s + m, 0] += (y * (1 - pan))[:m]; fx[s:s + m, 1] += (y * (1 + pan))[:m]
def hit(at, gain=.5):
    n = int(.7 * SR); t = np.arange(n) / SR; y = np.exp(-t / .11) * np.sin(2 * np.pi * (52 * t + 9 * (1 - np.exp(-t * 28)))) + .25 * np.exp(-t / .02) * rng.uniform(-1, 1, n); s = int(at * SR); fx[s:s + n] += (y * gain)[:, None]
for x in filter(None, a.whoosh.split(',')): whoosh(float(x))
for x in filter(None, a.hit.split(',')): hit(float(x))
def meas(f): o = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr; return float(re.findall(r'I:\s+(-?[\d.]+)', o)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+)', o)[-1])
with tempfile.TemporaryDirectory() as d:
    f, m = d + '/fx.wav', d + '/raw.wav'; w = wave.open(f, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(fx[:N], -1, 1) * 32000).astype('<i2').tobytes()); w.close()
    if a.song: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a.start), '-t', str(D), '-i', a.song, '-i', f, '-filter_complex', f'[0:a]aresample=48000,aformat=channel_layouts=stereo,anull[s];[s][1:a]amix=inputs=2:normalize=0[m]', '-map', '[m]', '-c:a', 'pcm_f32le', m], check=True)
    else: m = f
    L = meas(m)[0]; gain = max(-30, min(30, -14 - L)) if a.song else 0
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a.film, '-i', m, '-map', '0:v', '-map', '1:a', '-af', f'volume={gain}dB,aresample=192000,alimiter=limit=0.82:level=false:attack=3:release=60,aresample=48000', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', a.out], check=True)
print(a.out, 'LUFS, peak:', meas(a.out))
