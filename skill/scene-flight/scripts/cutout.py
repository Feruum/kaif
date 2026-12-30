#!/usr/bin/env python3
"""Cut a figure out of a photograph, clean its edge, optionally repaint it with brush strokes.
cutout.py in.jpg out.webp [--box x0,y0,x1,y1] [--size 1400] [--paint] [--all] [--keep-ground]
box = part of the photo in shares 0..1; --all keeps every piece, not only the biggest; --keep-ground skips the cutting (scenery).
Needs: pip install "rembg[cpu]" opencv-python-headless pillow numpy"""
import argparse, cv2, numpy as np
from PIL import Image, ImageOps
from brush import paint
p = argparse.ArgumentParser(); p.add_argument('src'); p.add_argument('out'); p.add_argument('--box'); p.add_argument('--size', type=int, default=1400); p.add_argument('--paint', action='store_true'); p.add_argument('--all', action='store_true'); p.add_argument('--keep-ground', action='store_true'); a = p.parse_args()
im = ImageOps.exif_transpose(Image.open(a.src)).convert('RGB')
if a.box: w, h = im.size; b = [float(x) for x in a.box.split(',')]; im = im.crop((int(b[0] * w), int(b[1] * h), int(b[2] * w), int(b[3] * h)))
im.thumbnail((2400, 2400))
if a.keep_ground: r = np.dstack([np.array(im), np.full(im.size[::-1], 255, np.uint8)])
else:
    from rembg import new_session, remove
    r = np.array(remove(im, session=new_session('birefnet-general-lite'))); al = r[..., 3]
    if not a.all:
        n, l, st, _ = cv2.connectedComponentsWithStats((al > 100).astype(np.uint8))
        if n > 1: al = al * cv2.dilate((l == 1 + st[1:, 4].argmax()).astype(np.uint8), np.ones((7, 7), np.uint8))
    r[..., 3] = al; ys, xs = np.where(al > 20); r = r[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    # colour is pulled outwards from the inside, so no fringe of the old background shows
    A = r[..., 3].astype(np.float32) / 255; solid = (A > .92).astype(np.float32); c = r[..., :3].astype(np.float32); f = cv2.GaussianBlur(c * solid[..., None], (0, 0), 4) / np.maximum(cv2.GaussianBlur(solid, (0, 0), 4), 1e-3)[..., None]
    r[..., :3] = np.clip(c * solid[..., None] + f * (1 - solid)[..., None], 0, 255)
if a.paint: r[..., :3] = paint(r[..., :3].astype(np.float32) / 255) * 255
o = Image.fromarray(r); o.thumbnail((a.size, a.size), Image.LANCZOS); o.save(a.out, quality=90, method=4); print(a.out, o.size)
