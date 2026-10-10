"""Join <dir>/<name>_angles_<view>.png into one labelled sheet <dir>/<name>_sheet.jpg."""
import os
import sys

from PIL import Image, ImageDraw

d, name = sys.argv[1], sys.argv[2]
V = ["front", "back", "left", "right", "top", "three_quarter"]
ims = [Image.open(os.path.join(d, f"{name}_angles_{v}.png")).convert("RGB") for v in V]
w, h = ims[0].size
s = Image.new("RGB", (w * 3, h * 2), "white")
for i, (im, v) in enumerate(zip(ims, V)):
    s.paste(im, ((i % 3) * w, (i // 3) * h))
    ImageDraw.Draw(s).text(((i % 3) * w + 6, (i // 3) * h + 4), name + " " + v, fill=(0, 0, 0))
s.save(os.path.join(d, f"{name}_sheet.jpg"), quality=82)
for v in V:
    os.remove(os.path.join(d, f"{name}_angles_{v}.png"))
