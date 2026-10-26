"""python tools/make_badges.py -> Desktop/SurviveAndHatch/Badges/*.png (512 x 512, transparent)
BADGE ICONS v2 (owner: "i feel like the badges look lame"): a real badge shape per kind - bosses on a SHIELD, rebirths
on a STAR medallion, Welcome on a round MEDAL - each with a thick bevelled metal rim + shine, sunburst rays, a glow
behind the art (the guardian's / pet's block-render photo), sparkles and a ribbon banner with the name."""
import math
import os

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

M = os.path.expanduser(r"~\Desktop\SurviveAndHatch\Models")
OUT = os.path.expanduser(r"~\Desktop\SurviveAndHatch\Badges")
S = 1024  # drawn at 2x, saved at 512
INK = (20, 21, 28, 255)


def font(sz):
    for f in ("impact.ttf", "arialbd.ttf"):
        try:
            return ImageFont.truetype(f, sz)
        except OSError:
            pass
    return ImageFont.load_default()


def shield(w, h, cx, cy):
    top = cy - h / 2
    pts = [(cx - w / 2, top + h * 0.08), (cx, top), (cx + w / 2, top + h * 0.08), (cx + w / 2, top + h * 0.5)]
    for i in range(1, 17):  # the curved point at the bottom
        t = i / 16
        x = cx + w / 2 * (1 - t) * math.cos(t * math.pi / 2) ** 0.3
        y = top + h * 0.5 + h * 0.5 * math.sin(t * math.pi / 2)
        pts.append((x, y))
    pts += [(2 * cx - x, y) for (x, y) in reversed(pts[4:])]
    pts.append((cx - w / 2, top + h * 0.5))
    return pts


def star(r1, r2, cx, cy, n=8):
    pts = []
    for i in range(n * 2):
        r = r1 if i % 2 == 0 else r2
        a = -math.pi / 2 + i * math.pi / n
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def circle(r, cx, cy, n=96):
    return [(cx + r * math.cos(i / n * math.pi * 2), cy + r * math.sin(i / n * math.pi * 2)) for i in range(n)]


def mask_of(pts):
    m = Image.new("L", (S, S), 0)
    ImageDraw.Draw(m).polygon(pts, fill=255)
    return m


def grad(c1, c2, vertical=True):
    g = Image.new("RGBA", (S, S))
    d = ImageDraw.Draw(g)
    for y in range(S):
        t = y / S
        d.line([(0, y), (S, y)], fill=tuple(int(c1[k] * (1 - t) + c2[k] * t) for k in range(3)) + (255,))
    return g


def shrink(pts, k, cx=S / 2, cy=S / 2):
    return [(cx + (x - cx) * k, cy + (y - cy) * k) for x, y in pts]


def badge(name, shape, rim1, rim2, fill1, fill2, art=None, big=None, title=None):
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    cx, cy = S / 2, S / 2 - 30
    if shape == "shield":
        outer = shield(800, 900, cx, cy)
    elif shape == "star":
        outer = star(470, 380, cx, cy, 10)
    else:
        outer = circle(450, cx, cy)
    # drop shadow + ink outline
    sh = mask_of([(x + 10, y + 18) for x, y in outer]).filter(ImageFilter.GaussianBlur(14))
    im.paste((0, 0, 0, 140), (0, 0), sh)
    im.paste(INK, (0, 0), mask_of(shrink(outer, 1.04, cx, cy)))
    # the metal rim (bevel: light top, dark bottom) and a thin inner dark line
    im.paste(grad(rim1, rim2), (0, 0), mask_of(outer))
    im.paste(INK, (0, 0), mask_of(shrink(outer, 0.86, cx, cy)))
    inner = shrink(outer, 0.83, cx, cy)
    imask = mask_of(inner)
    im.paste(grad(fill1, fill2), (0, 0), imask)
    # sunburst rays inside
    rays = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    rd = ImageDraw.Draw(rays)
    for i in range(18):
        a0, a1 = i / 18 * math.pi * 2, (i + 0.5) / 18 * math.pi * 2
        rd.polygon([(cx, cy), (cx + 900 * math.cos(a0), cy + 900 * math.sin(a0)), (cx + 900 * math.cos(a1), cy + 900 * math.sin(a1))], fill=(255, 255, 255, 34))
    rays.putalpha(ImageChops.multiply(rays.getchannel("A"), imask))
    im.alpha_composite(rays)
    # glow behind the art
    glow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(glow).ellipse((cx - 250, cy - 250, cx + 250, cy + 250), fill=(255, 255, 230, 150))
    glow = glow.filter(ImageFilter.GaussianBlur(70))
    glow.putalpha(ImageChops.multiply(glow.getchannel("A"), imask))
    im.alpha_composite(glow)
    if art:
        a = Image.open(art).convert("RGBA")
        a.thumbnail((640, 640))
        # an ink outline round the art (sticker look)
        al = a.getchannel("A").point(lambda v: 255 if v > 40 else 0).filter(ImageFilter.MaxFilter(15))
        stk = Image.new("RGBA", a.size, INK)
        stk.putalpha(al)
        pos = (int(cx - a.width / 2), int(cy - a.height / 2 + 10))
        im.alpha_composite(stk, pos)
        im.alpha_composite(a, pos)
    if big:
        f = font(330 if len(big) < 2 else 280)
        d = ImageDraw.Draw(im)
        w = d.textlength(big, font=f)
        d.text((cx - w / 2, cy - 200), big, font=f, fill=(255, 255, 255, 255), stroke_width=22, stroke_fill=INK)
    # shine across the top of the rim
    shine = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(shine).ellipse((cx - 380, cy - 520, cx + 380, cy - 140), fill=(255, 255, 255, 70))
    shine = shine.filter(ImageFilter.GaussianBlur(20))
    shine.putalpha(ImageChops.multiply(shine.getchannel("A"), mask_of(outer)))
    im.alpha_composite(shine)
    # sparkles
    d = ImageDraw.Draw(im)
    for (sx, sy, r) in ((cx + 300, cy - 280, 34), (cx - 330, cy - 120, 24), (cx + 250, cy + 190, 20)):
        d.polygon([(sx, sy - r), (sx + r * 0.25, sy - r * 0.25), (sx + r, sy), (sx + r * 0.25, sy + r * 0.25), (sx, sy + r), (sx - r * 0.25, sy + r * 0.25), (sx - r, sy), (sx - r * 0.25, sy - r * 0.25)], fill=(255, 255, 255, 255), outline=INK, width=4)
    # the ribbon banner with the title
    if title:
        by = S - 210
        f = font(110 if len(title) <= 9 else 86)
        w = max(560, d.textlength(title, font=f) + 140)
        for side in (-1, 1):  # ribbon tails
            tx = cx + side * w / 2
            d.polygon([(tx - side * 40, by + 30), (tx + side * 90, by + 30), (tx + side * 50, by + 95), (tx + side * 90, by + 160), (tx - side * 40, by + 160)], fill=rim2 + (255,), outline=INK, width=8)
        d.rounded_rectangle((cx - w / 2, by, cx + w / 2, by + 150), 24, fill=rim1 + (255,), outline=INK, width=10)
        d.rounded_rectangle((cx - w / 2 + 14, by + 14, cx + w / 2 - 14, by + 60), 16, fill=tuple(min(255, c + 45) for c in rim1) + (255,))
        tw = d.textlength(title, font=f)
        d.text((cx - tw / 2, by + 75 - f.size / 2 - 6), title, font=f, fill=(255, 255, 255, 255), stroke_width=10, stroke_fill=INK)
    # (Roblox shows badges cropped to a CIRCLE: shrink to fit inside it so the ribbon + corners aren't clipped)
    small = im.resize((440, 440), Image.LANCZOS)
    fin = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
    fin.alpha_composite(small, (36, 30))
    fin.save(os.path.join(OUT, name + ".png"))


GOLD1, GOLD2 = (255, 214, 90), (196, 120, 20)
SILV1, SILV2 = (232, 238, 248), (130, 140, 160)
badge("Welcome", "circle", SILV1, SILV2, (130, 225, 100), (30, 110, 40), art=os.path.join(M, "NewPets", "v2", "Puppy", "icon.png"), title="WELCOME!")
for key, boss, f1, f2, title in (
    ("Volcano", "MoltenGuardian", (255, 150, 70), (130, 25, 10), "SLAYER"),
    ("Jungle", "VenomSerpent", (120, 235, 120), (15, 80, 35), "SLAYER"),
    ("Crystal", "CrystalGolemClassic", (190, 150, 255), (50, 25, 130), "SLAYER"),
    ("Shadow", "ShadowKingClassic", (170, 90, 255), (25, 8, 55), "KING SLAYER"),
):
    badge("Boss_" + key, "shield", GOLD1, GOLD2, f1, f2, art=os.path.join(M, "Bosses", boss, "icon.png"), title=title)
for n in (1, 5, 10, 25):
    badge("Rebirth_%d" % n, "star", GOLD1 if n >= 10 else SILV1, GOLD2 if n >= 10 else SILV2, (225, 130, 255), (70, 15, 130), big=str(n), title="REBIRTH" if n == 1 else "REBIRTHS")
print("ok")
