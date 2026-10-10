"""Fill every empty (black, unbaked) texel of a baked map with the nearest baked colour.
python tools/fill_texture.py <map.png> [<map.png> ...]
Stops black seams showing up at UV chart edges and in distant mip levels.
"""
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

for p in sys.argv[1:]:
    a = np.array(Image.open(p).convert("RGB"))
    empty = a.max(axis=2) < 4
    if empty.all() or not empty.any():
        continue
    _, (iy, ix) = ndimage.distance_transform_edt(empty, return_indices=True)
    a = a[iy, ix]
    Image.fromarray(a).save(p)
    print(p, "filled %.1f%%" % (empty.mean() * 100))
