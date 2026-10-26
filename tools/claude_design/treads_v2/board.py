"""python board.py <v2 dir> -> board.png: every level's icon in a grid, labelled (the owner's lineup)"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_treads import LEVELS  # noqa: E402

O = sys.argv[1]
COLS, CW, CH = 7, 300, 330
rows = (len(LEVELS) + COLS - 1) // COLS
g = Image.new("RGBA", (COLS * CW, rows * CH), (245, 245, 250, 255))
d = ImageDraw.Draw(g)
try:
    f = ImageFont.truetype("arialbd.ttf", 24)
except OSError:
    f = ImageFont.load_default()
for i, (n, (name, accent, bg, cam, body)) in enumerate(sorted(LEVELS.items())):
    x, y = (i % COLS) * CW, (i // COLS) * CH
    d.rectangle([x + 4, y + 4, x + CW - 4, y + CH - 4], fill=(204, 222, 238, 255))
    p = os.path.join(O, "P%02d" % n, "icon.png")
    if os.path.exists(p):
        im = Image.open(p).convert("RGBA").resize((CW - 20, CW - 20))
        g.alpha_composite(im, (x + 10, y + 36))
    d.text((x + 14, y + 8), "Lv %d  %s" % (n, name), font=f, fill=(30, 30, 40))
g.save(os.path.join(O, "board.png"))
print("board", g.size)
