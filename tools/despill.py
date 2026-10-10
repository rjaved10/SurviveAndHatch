"""Pull backdrop colour spill out of a baked colour map.
python tools/despill.py <color.png> <magenta|green> <#RRGGBB target base colour>
Only for models that have none of that colour themselves (e.g. a blue egg on a magenta backdrop).
"""
import sys

import numpy as np
from PIL import Image

p, kind, hexc = sys.argv[1], sys.argv[2], sys.argv[3].lstrip("#")
target = np.array([int(hexc[i:i + 2], 16) for i in (0, 2, 4)], float)
a = np.array(Image.open(p).convert("RGB")).astype(float)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
if kind == "magenta":
    k = np.clip((np.minimum(r - g, b - g + 30) - 25) / 40, 0, 1) * (r > b - 10)
else:
    k = np.clip((g - np.maximum(r, b) - 8) / 40, 0, 1)
k = k[..., None]
a = a * (1 - k) + target * k
Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(p)
print(p, "pixels touched:", int((k > 0.05).sum()))
