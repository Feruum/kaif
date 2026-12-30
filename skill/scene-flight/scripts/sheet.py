#!/usr/bin/env python3
"""Contact sheet of a video or a folder of stills.  sheet.py film.mp4|DIR out.jpg [fps=3] [columns=12] [from] [to]"""
import sys, glob, os, subprocess, tempfile
from PIL import Image, ImageDraw
src, out = sys.argv[1:3]; fps = float(sys.argv[3]) if len(sys.argv) > 3 else 3; cols = int(sys.argv[4]) if len(sys.argv) > 4 else 12
a = float(sys.argv[5]) if len(sys.argv) > 5 else 0; b = sys.argv[6] if len(sys.argv) > 6 else None
with tempfile.TemporaryDirectory() as d:
    if os.path.isdir(src): fs = sorted(glob.glob(src + '/*.jpg')); names = [os.path.basename(f)[:-4] for f in fs]
    else:
        subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-ss', str(a)] + (['-to', b] if b else []) + ['-i', src, '-vf', f'fps={fps}', '-q:v', '3', d + '/%05d.jpg'], check=True)
        fs = sorted(glob.glob(d + '/*.jpg')); names = [f'{a + i / fps:.2f}' for i in range(len(fs))]
    ims = [Image.open(f).convert('RGB') for f in fs]; w = 160 if ims[0].height > ims[0].width else 300
    ims = [i.resize((w, round(i.height * w / i.width))) for i in ims]
h = ims[0].height; S = Image.new('RGB', (cols * (w + 3), -(-len(ims) // cols) * (h + 3)))
for n, im in enumerate(ims): x, y = n % cols * (w + 3), n // cols * (h + 3); S.paste(im, (x, y)); ImageDraw.Draw(S).text((x + 4, y + 3), names[n], fill=(0, 255, 0), stroke_width=2, stroke_fill=(0, 0, 0))
S.save(out, quality=88); print(out, len(ims), 'frames')
