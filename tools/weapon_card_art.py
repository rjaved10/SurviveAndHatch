"""Gear Shop card art: each weapon's 512 render, tilted like the reference shop, with a thick dark outline
around the silhouette. Writes Models/Weapons3D/<Key>/card.png (upload with tools/roblox_upload.py)."""
import os
import sys

from PIL import Image, ImageFilter

ROOT = os.path.expanduser("~/Desktop/SurviveAndHatch/Models/Weapons3D")
KEYS = ["Bat", "NailBat", "SteelBat", "IceHammer", "LavaSword", "StormAxe", "CosmicBlade", "VoidScythe"]
OUT = 512
LINE = 14  # outline px at 512 (the reference's chunky black edge)
INK = (24, 20, 36, 255)


def make(key):
    im = Image.open(os.path.join(ROOT, key, "icon.png")).convert("RGBA")
    im = im.rotate(-32, resample=Image.BICUBIC, expand=True)  # head up-right, handle down-left
    im = im.crop(im.getbbox())
    room = OUT - 2 * (LINE + 6)
    s = room / max(im.size)
    im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    canvas = Image.new("RGBA", (OUT, OUT), (0, 0, 0, 0))
    ox, oy = (OUT - im.width) // 2, (OUT - im.height) // 2
    canvas.paste(im, (ox, oy), im)
    a = canvas.split()[3].point(lambda v: 255 if v > 40 else 0)
    grown = a.filter(ImageFilter.MaxFilter(LINE * 2 + 1)).filter(ImageFilter.GaussianBlur(1.2))
    out = Image.new("RGBA", (OUT, OUT), INK)
    out.putalpha(grown)
    out.alpha_composite(canvas)
    path = os.path.join(ROOT, key, "card.png")
    out.save(path)
    return path


if __name__ == "__main__":
    for k in sys.argv[1:] or KEYS:
        print(make(k))
