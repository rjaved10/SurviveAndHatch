"""Mutation skins for every pet: recolours of the pet's own colour texture, so each pet stays recognisable.
python tools/pet_mut_skins.py <Models/Pets dir> <out_dir>
Writes <out_dir>/<Pet>_<Key>.png for Key in Golden, Rainbow, Void, GoldenRainbow, GoldenVoid, RainbowVoid,
GoldenRainbowVoid. Dark pixels (eyes, nose, mouth outlines) and the bright eye shines are kept, so faces read.
  Golden   = shiny metallic gold (light -> pale gold, mid -> rich gold, shadows -> bronze), glints
  Rainbow  = diagonal rainbow bands over the pet's own shading
  Void     = deep purple-black space, the pet's shading as a faint violet glow, little stars
  combos   = the looks mixed on purpose (gold-trimmed rainbow, gold nebula void, rainbow galaxy void)
  all three = CRAZY: rainbow galaxy body, gold cracks running through it, bright stars and glitter
"""
import colorsys
import glob
import os
import random
import sys

import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)


def lum(a):
    return a[..., 0] * 0.3 + a[..., 1] * 0.59 + a[..., 2] * 0.11


def ramp(t, stops):
    """t 0..1 -> colour along stops [(pos, (r,g,b)), ...]"""
    t = np.clip(t, 0, 1)
    outc = np.zeros(t.shape + (3,))
    for (p0, c0), (p1, c1) in zip(stops, stops[1:]):
        m = (t >= p0) & (t <= p1)
        k = ((t - p0) / max(p1 - p0, 1e-6))[..., None]
        outc[m] = (np.array(c0) * (1 - k) + np.array(c1) * k)[m]
    return outc


GOLD = [(0, (70, 35, 0)), (0.3, (170, 100, 0)), (0.62, (255, 190, 20)), (0.85, (255, 225, 90)), (1, (255, 250, 210))]
VOID = [(0, (6, 2, 14)), (0.5, (40, 12, 80)), (0.85, (120, 50, 210)), (1, (200, 150, 255))]


def rainbow(h, w, l, phase=0.0, sat=0.85):
    yy, xx = np.mgrid[0:h, 0:w]
    hue = ((xx + yy) / (w * 0.16) + phase) % 1.0  # tight bands: several stripes across every part
    rgb = np.zeros((h, w, 3))
    for i in range(h):
        for j in range(0, w, 1):
            pass
    hsv_h = hue
    c = sat
    x = c * (1 - np.abs((hsv_h * 6) % 2 - 1))
    z = np.zeros_like(hsv_h)
    seg = (hsv_h * 6).astype(int) % 6
    r = np.choose(seg, [c * np.ones_like(z), x, z, z, x, c * np.ones_like(z)])
    g = np.choose(seg, [x, c * np.ones_like(z), c * np.ones_like(z), x, z, z])
    b = np.choose(seg, [z, z, x, c * np.ones_like(z), c * np.ones_like(z), x])
    m = 1 - c
    rgb = np.stack([r + m, g + m, b + m], -1)
    shade = (0.45 + 0.75 * l)[..., None]
    return np.clip(rgb * 255 * shade, 0, 255)


def stars(img, rng, n, cols, size=(1, 3)):
    h, w = img.shape[:2]
    for _ in range(n):
        y, x = rng.randrange(h), rng.randrange(w)
        s = rng.randint(*size)
        c = np.array(rng.choice(cols))
        img[max(0, y - s):y + s + 1, x] = c
        img[y, max(0, x - s):x + s + 1] = c
    return img


def cracks(h, w, rng, n=26):
    """thin wandering lines (gold veins through the all-three skin)"""
    m = np.zeros((h, w), bool)
    for _ in range(n):
        y, x = rng.randrange(h), rng.randrange(w)
        for _ in range(rng.randint(30, 90)):
            for dy in (-1, 0, 1, 2):
                for dx in (0, 1):
                    m[(y + dy) % h, (x + dx) % w] = True
            y += rng.choice((-1, 0, 1))
            x += rng.choice((1, 1, 0, -1))
    return m


for f in sorted(glob.glob(os.path.join(src, "Pet_*_Color.png"))):
    name = os.path.basename(f)[: -len("_Color.png")]
    base = np.array(Image.open(f).convert("RGB")).astype(float)
    h, w = base.shape[:2]
    l = lum(base) / 255
    keep = (l < 0.2) | (base.min(-1) > 238)  # eyes / outlines / eye shines stay as they are
    # DARK pets (a black reaper, a dark cobra): their whole body is under that "outline" level, so the skin would
    # barely change. For them only near-black stays, and their shading is stretched to the full range first.
    lit = l[l > 0.02]
    if lit.size and np.median(lit) < 0.3:
        keep = (l < 0.035) | (base.min(-1) > 238)
        l = np.clip(l / max(np.percentile(lit, 97), 0.2), 0, 1)
    rng = random.Random(hash(name) & 0xFFFF)

    golden = ramp(l * 0.75 + 0.1, GOLD)
    golden = stars(golden, rng, 90, [(255, 255, 235), (255, 245, 170)], (2, 5))
    rain = rainbow(h, w, l)
    void = ramp(l * 0.7, VOID)
    void = stars(void, rng, 160, [(255, 255, 255), (200, 170, 255), (140, 220, 255)], (2, 5))

    # (pet textures are colour palettes: one swatch per body part, so the looks work per PART)
    # split each pet by ITS OWN light / dark parts (percentiles of the body colours, not a fixed level)
    body = l[~keep]
    p40, p65, p75 = (np.percentile(body, q) for q in (40, 65, 75)) if body.size else (0.4, 0.6, 0.7)
    light = (l >= p65)[..., None]
    rain_hot = rainbow(h, w, np.clip(l * 1.15, 0, 1), 0.6, 1.0)
    # pairs: the STRONGER mutation covers the light parts (the body), the weaker one the darker trims
    looks = {
        "Golden": golden,
        "Rainbow": rain,
        "Void": void,
        "GoldenRainbow": np.where(light, rain, golden),  # rainbow body, gold trims
        "GoldenVoid": np.where(light, void, golden),  # void body, gold trims
        "RainbowVoid": np.where(light, void, rain_hot),  # void body, rainbow trims
    }
    # ALL THREE (crazy): every colour patch of the pet becomes gold, rainbow or void at random
    q = (base // 24).astype(int)
    pick = (q[..., 0] * 73 + q[..., 1] * 151 + q[..., 2] * 37 + len(name)) % 3
    crazy = np.where((pick == 0)[..., None], golden, np.where((pick == 1)[..., None], void, rain_hot))
    looks["GoldenRainbowVoid"] = crazy

    for key, img in looks.items():
        img = np.where(keep[..., None], base, img)
        Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(os.path.join(out, f"{name}_{key}.png"))
    print("SKINS", name)
