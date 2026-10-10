"""Key out a FLUX flat-colour background (also inside see-through gaps) -> RGBA PNG for TRELLIS.
python tools/key_magenta.py <in.png> <out.png> [tolerance]
Uses the image's own background colour (median of the border), so lighter/darker pink backdrops work,
and only removes background-coloured areas that touch the border or are big gaps - purple/pink parts
of the subject stay.
"""
import sys

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

src, out = sys.argv[1], sys.argv[2]
tol = float(sys.argv[3]) if len(sys.argv) > 3 else 62
solid = "solid" in sys.argv[4:]  # solid subjects (eggs): only remove backdrop that touches the border
rgb = np.array(Image.open(src).convert("RGB")).astype(float)
h, w, _ = rgb.shape
border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
bgc = np.median(border, axis=0)
# the backdrop is a gradient: compare against a blurred estimate of it built from the border colour
dist = np.sqrt(((rgb - bgc) ** 2).sum(axis=2))
# hue check: backdrop pixels are pink/magenta (red and blue above green), lightness may vary (floor shading)
# same hue as the backdrop (its shading / floor shadow), whatever colour the backdrop is
hsv = np.array(Image.open(src).convert("RGB").convert("HSV")).astype(float)
bg_hsv = np.array(Image.fromarray(bgc.reshape(1, 1, 3).astype(np.uint8)).convert("HSV")).astype(float)[0, 0]
dh = np.abs(hsv[..., 0] - bg_hsv[0])
dh = np.minimum(dh, 256 - dh)
same_hue = (dh < 14) & (hsv[..., 1] > 90)
close = (dist < tol) | (same_hue & (dist < tol * 2.2))
lab, n = ndimage.label(close)
sizes = ndimage.sum(close, lab, range(1, n + 1))
edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])).tolist())
keep = np.zeros(n + 1, bool)
for i in range(1, n + 1):
    keep[i] = i in edge or (not solid and sizes[i - 1] > h * w * 0.004)
bg = keep[lab]
if "convex" in sys.argv[4:]:
    # convex subjects (eggs): the backdrop tint on the lower half gets eaten - fill the convex outline back in,
    # leaving out the bottom 5% where the floor shadow sits
    from scipy.spatial import ConvexHull
    from matplotlib.path import Path

    fg = ~bg
    lab2, n2 = ndimage.label(fg)
    big = np.argmax(ndimage.sum(fg, lab2, range(1, n2 + 1))) + 1
    ys, xs = np.nonzero(lab2 == big)
    cut = ys.max() - 0.05 * (ys.max() - ys.min())
    pts = np.stack([xs[ys < cut], ys[ys < cut]], 1)
    hull = pts[ConvexHull(pts).vertices]
    yy, xx = np.mgrid[0:h, 0:w]
    inside = Path(hull).contains_points(np.stack([xx.ravel(), yy.ravel()], 1)).reshape(h, w)
    bg = ~inside
a = Image.fromarray(np.where(bg, 0, 255).astype(np.uint8))
a = a.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
im = Image.open(src).convert("RGBA")
im.putalpha(a)
im.save(out)
