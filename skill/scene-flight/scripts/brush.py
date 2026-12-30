"""Brush-stroke repaint used by cutout.py and clip2sheet.py"""
import cv2, numpy as np
def kuw(a, r):
    k = r + 1; g = cv2.cvtColor(a, cv2.COLOR_RGB2GRAY); best = var = None
    for ax in (0, r):
        for ay in (0, r):
            kw = dict(anchor=(ax, ay), borderType=cv2.BORDER_REFLECT); mg = cv2.boxFilter(g, -1, (k, k), **kw); v = cv2.boxFilter(g * g, -1, (k, k), **kw) - mg * mg; m = cv2.boxFilter(a, -1, (k, k), **kw)
            if best is None: best, var = m, v
            else: s = v < var; best[s] = m[s]; var = np.minimum(v, var)
    return best
def paint(a, r=3, L=4, keep=.35, sharp=.7, bristle=.05):
    """strokes dragged along the edges of the picture, a third of the photograph kept"""
    g = cv2.cvtColor(a, cv2.COLOR_RGB2GRAY); gx = cv2.Scharr(g, cv2.CV_32F, 1, 0); gy = cv2.Scharr(g, cv2.CV_32F, 0, 1); b = lambda x: cv2.GaussianBlur(x, (0, 0), 6)
    th = .5 * np.arctan2(2 * b(gx * gy), b(gx * gx) - b(gy * gy)) + np.pi / 2; u, v = np.cos(th).astype(np.float32), np.sin(th).astype(np.float32); H, W = g.shape; X, Y = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
    def drag(q, L):
        o = q.copy(); n = 1
        for i in range(1, L + 1):
            for s in (i * 1.5, -i * 1.5): o += cv2.remap(q, X + u * s, Y + v * s, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT); n += 1
        return o / n
    o = drag(kuw(a, r), L) * (1 - keep) + a * keep; o = o + sharp * (o - cv2.GaussianBlur(o, (0, 0), 1.1)); n = drag(np.random.default_rng(7).random(g.shape).astype(np.float32), L + 4); n = (n - n.mean()) / (n.std() + 1e-6)
    return np.clip(o * (1 + bristle * np.clip(n, -2, 2)[..., None]), 0, 1).astype(np.float32)
