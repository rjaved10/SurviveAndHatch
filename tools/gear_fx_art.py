"""Gear Shop top-tier card effects: white images tinted in game (ImageColor3).
glow.png = soft round glow, swirl.png = two dashed tilted rings, sparkle.png = 4-point star.
Writes UI/gear_fx/*.png (upload with tools/roblox_upload.py)."""
import math
import os

from PIL import Image, ImageDraw, ImageFilter

OUT = os.path.expanduser("~/Desktop/SurviveAndHatch/UI/gear_fx")
os.makedirs(OUT, exist_ok=True)
N = 512


def glow():
    im = Image.new("RGBA", (N, N), (255, 255, 255, 0))
    px = im.load()
    for y in range(N):
        for x in range(N):
            d = math.hypot(x - N / 2, y - N / 2) / (N / 2)
            a = max(0.0, 1 - d) ** 2.2
            px[x, y] = (255, 255, 255, int(255 * a))
    im.save(os.path.join(OUT, "glow.png"))


def swirl():
    big = Image.new("RGBA", (N * 2, N * 2), (255, 255, 255, 0))
    d = ImageDraw.Draw(big)
    c = N
    for rx, ry, w, dash, gap, a in ((440, 170, 22, 70, 22, 230), (350, 120, 14, 40, 18, 170)):
        t = 0.0
        while t < 360:
            d.arc((c - rx, c - ry, c + rx, c + ry), t, t + dash, fill=(255, 255, 255, a), width=w)
            t += dash + gap
    big = big.rotate(38, resample=Image.BICUBIC).filter(ImageFilter.GaussianBlur(2))
    big.resize((N, N), Image.LANCZOS).save(os.path.join(OUT, "swirl.png"))


def sparkle():
    s = 256
    im = Image.new("RGBA", (s, s), (255, 255, 255, 0))
    d = ImageDraw.Draw(im)
    c, r, k = s / 2, s * 0.48, s * 0.09
    pts = []
    for i in range(8):
        ang = math.pi / 4 * i - math.pi / 2
        rr = r if i % 2 == 0 else k
        pts.append((c + rr * math.cos(ang), c + rr * math.sin(ang)))
    d.polygon(pts, fill=(255, 255, 255, 255))
    soft = im.filter(ImageFilter.GaussianBlur(6))
    soft.alpha_composite(im)
    soft.save(os.path.join(OUT, "sparkle.png"))


if __name__ == "__main__":
    glow()
    swirl()
    sparkle()
    print(OUT)
