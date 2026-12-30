#!/usr/bin/env python3
"""A moving figure from real footage: cuts it out of every frame, finds one clean loop, packs a sprite sheet.
clip2sheet.py clip.mp4 out.webp --from 3.2 --to 4.6 [--fps 15] [--box x0,y0,x1,y1] [--loop] [--cols 4] [--height 500] [--paint | --drawn]
--paint: light brush strokes. --drawn: the look of polet-hard, flat colour patches, stronger colour, dark foot, warm rim on the light side; it hides poor footage.
Also writes out.check.jpg: every cell on a violet ground. Look at it before using the sheet.
Prints the line for Film.sheets. Needs what cutout.py needs. --box is in shares 0..1 of the frame: one figure inside."""
import argparse, glob, os, subprocess, sys, tempfile, cv2, numpy as np
from PIL import Image
p = argparse.ArgumentParser(); p.add_argument('src'); p.add_argument('out'); p.add_argument('--from', dest='a', type=float, required=True); p.add_argument('--to', dest='b', type=float, required=True); p.add_argument('--fps', type=float, default=15); p.add_argument('--box'); p.add_argument('--loop', action='store_true'); p.add_argument('--cols', type=int, default=4); p.add_argument('--height', type=int, default=500); p.add_argument('--paint', action='store_true'); p.add_argument('--drawn', action='store_true'); p.add_argument('--light', default='left', choices=['left', 'right'], help='side the light comes from, for --drawn'); p.add_argument('--model', default='isnet-general-use', help='birefnet-general-lite is cleaner but many times slower'); o = p.parse_args()
here = os.path.dirname(os.path.abspath(__file__))
with tempfile.TemporaryDirectory() as d:
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-ss', str(o.a), '-to', str(o.b), '-i', o.src, '-vf', f"fps={o.fps},scale='min(1600,iw)':-2", '-q:v', '2', d + '/%03d.jpg'], check=True)
    from rembg import new_session, remove
    S = new_session(o.model); F = []
    for f in sorted(glob.glob(d + '/*.jpg')):
        im = Image.open(f).convert('RGB')
        if o.box: w, h = im.size; b = [float(x) for x in o.box.split(',')]; im = im.crop((int(b[0] * w), int(b[1] * h), int(b[2] * w), int(b[3] * h)))
        r = np.array(remove(im, session=S)); al = r[..., 3]; n, l, st, _ = cv2.connectedComponentsWithStats((al > 100).astype(np.uint8))
        if n > 1: r[..., 3] = al * cv2.dilate((l == 1 + st[1:, 4].argmax()).astype(np.uint8), np.ones((7, 7), np.uint8))
        F.append(r); print(len(F), end=' ', flush=True)
print()
i, j = 0, len(F)
if o.loop:      # the pair of moments whose silhouettes are most alike, standing on the same middle and feet
    def sil(r):
        a = r[..., 3] > 100; ys, xs = np.where(a); c = a[ys.min():ys.max() + 1, max(0, int(xs.mean()) - 400):int(xs.mean()) + 400].astype(np.float32); return cv2.resize(c, (96, 96))
    Z = [sil(r) for r in F]; best = min(((np.abs(Z[x] - Z[y]).mean() + (np.abs(Z[x + 1] - Z[min(y + 1, len(Z) - 1)]).mean()), x, y) for x in range(len(F)) for y in range(x + 6, len(F)))); i, j = best[1:]; print(f'loop: frames {i}..{j - 1}, difference {best[0]:.3f} (over .12 the loop will jump: take another piece of the clip)')
F = F[i:j]; box = [(np.where(r[..., 3] > 30)) for r in F]
TONE = {}   # one contrast for all cells, or the sheet flickers
def drawn(r):
    from brush import paint
    rgb, a = r[..., :3].astype(np.float32) / 255, r[..., 3].astype(np.float32) / 255; m = a[..., None]
    solid = cv2.GaussianBlur(rgb * m, (0, 0), 5) / (cv2.GaussianBlur(a, (0, 0), 5)[..., None] + 1e-3); x = paint(rgb * m + solid * (1 - m), r=5, L=6, keep=.15, sharp=.9)   # body colour runs past the edge, so no halo of the old ground
    grey = x.mean(2, keepdims=True); x = grey + (x - grey) * 1.3; lo, hi = TONE.setdefault('t', tuple(np.percentile(x[a > .5], (2, 98)))); x = np.clip((x - lo) / (hi - lo + 1e-3), 0, 1) ** .95
    ys = np.where(a.max(1) > .1)[0]; y = np.clip((np.arange(len(a)) - ys[0]) / max(1, ys[-1] - ys[0]), 0, 1)[:, None, None]; x = x * (1 - .3 * y ** 2)
    d = max(3, len(a) // 130); sh = np.roll(np.roll(a, d if o.light == 'left' else -d, 1), d, 0); rim = cv2.GaussianBlur(np.clip(a - sh, 0, 1), (0, 0), d / 2)[..., None]; x = x + rim * np.array([.5, .36, .16], np.float32)
    return np.dstack([np.clip(x, 0, 1) * 255, r[..., 3]]).astype(np.uint8)
# every cell is aligned by the middle of the body; heights above the ground stay, so jumps stay jumps
foot = max(b[0].max() for b in box); top = min(b[0].min() for b in box); mid = [int(b[1].mean()) for b in box]; half = max(max(b[1].max() - m, m - b[1].min()) for b, m in zip(box, mid)) + 4; H = foot - top + 8; k = min(1, o.height / H); cw, ch = round(half * 2 * k), round(H * k); rows = -(-len(F) // o.cols); sheet = Image.new('RGBA', (cw * o.cols, ch * rows))
for n, (r, m) in enumerate(zip(F, mid)):
    if o.drawn: sys.path.insert(0, here); r = drawn(r)
    elif o.paint: sys.path.insert(0, here); from brush import paint; r[..., :3] = paint(r[..., :3].astype(np.float32) / 255) * 255
    c = Image.new('RGBA', (half * 2, H)); im = Image.fromarray(r); c.paste(im, (half - m, 4 - top)); sheet.paste(c.resize((cw, ch), Image.LANCZOS), (n % o.cols * cw, n // o.cols * ch))
sheet.save(o.out, quality=88, method=4); g = Image.new('RGB', sheet.size, (120, 60, 130)); g.paste(sheet, (0, 0), sheet); g.thumbnail((1600, 1600)); g.save(os.path.splitext(o.out)[0] + '.check.jpg'); name = os.path.splitext(os.path.basename(o.out))[0]; print(sheet.size, f"Film.sheets: '{name}': {{ cols: {o.cols}, n: {len(F)}, fps: {o.fps:g} }}")
