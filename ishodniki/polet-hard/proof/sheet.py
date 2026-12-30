import sys, glob, os
from PIL import Image, ImageDraw
d, out, cols = sys.argv[1], sys.argv[2], int(sys.argv[3]); w = int(sys.argv[4]) if len(sys.argv) > 4 else 0
fs = sorted(glob.glob(d + '/*.jpg')); ims = [Image.open(f).convert('RGB') for f in fs]
if w: ims = [i.resize((w, round(i.height * w / i.width))) for i in ims]
W, H = ims[0].size; S = Image.new('RGB', (cols * (W + 4), ((len(ims) + cols - 1) // cols) * (H + 4)), 'black')
for n, (f, im) in enumerate(zip(fs, ims)):
    x, y = (n % cols) * (W + 4), (n // cols) * (H + 4); S.paste(im, (x, y)); ImageDraw.Draw(S).text((x + 4, y + 4), os.path.basename(f)[:-4], fill=(0, 255, 0))
S.save(out, quality=88)
