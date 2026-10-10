"""Remove TRELLIS texture holes (small black specks) from a baked colour map.
python tools/despeckle.py <color.png> [strength]
A pixel much darker than the median of its neighbourhood is replaced by that median.
"""
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

p = sys.argv[1]
thr = float(sys.argv[2]) if len(sys.argv) > 2 else 45
a = np.array(Image.open(p).convert("RGB")).astype(float)
lum = a.mean(axis=2)
med = np.stack([ndimage.median_filter(a[..., c], size=9) for c in range(3)], axis=2)
mlum = med.mean(axis=2)
speck = (mlum - lum) > thr
speck = ndimage.binary_dilation(speck, iterations=1)
a[speck] = med[speck]
Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(p)
print(p, "specks fixed:", int(speck.sum()))
