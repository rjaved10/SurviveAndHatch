"""THE 35 NEW PETS (8 an egg, 2026-10): each its own studded-block creature built to its FLUX concept
(%TEMP%/claude/pets_v2/<Egg>_<Name>.png, tools/flux_pets_v2.py). Same kit, moving parts, bake and apply as the
mythics (tools/mythic_models.py -> tools/blender_dragon_bake.py -> tools/make_mythic_cfg.py -> apply_dragons_v8.luau).
python tools/new_pet_models.py <out_dir> [Pet_X ...]  ->  newpets_kit.json
Roblox axes, ground y = 0, front = -Z. Detail + glow grow with rarity: Common/Uncommon cute and simple, Rare/Epic get
glowing accents, Legendary+ an orbiting aura, Cosmic/Secret/Omega go all out.
"""
import json
import math
import os
import sys
import zlib

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dragon_models import add, bez, c, dark, light, lerp, norm, stud_glow  # noqa: E402
from mythic_models import BLACK, TOOTH, MKit, aura, bolt, eye_front, eye_side, feather_wing, shard, tube  # noqa: E402

WHITE, PINK = c(250, 250, 250), c(255, 150, 180)


def cute_eyes(K, x, y, z, s=1.0, glow=None):
    """big shiny chibi eyes on a face looking down -Z (glow = a glowing iris instead of white shines)"""
    for sd in (-1, 1):
        K.box((sd * x, y, z), (1.1 * s, 1.4 * s, 0.4), BLACK, stud=False)
        if glow:
            K.box((sd * x, y - 0.1 * s, z - 0.12), (0.75 * s, 0.85 * s, 0.3), glow, neon=True)
            K.box((sd * x + 0.18 * s, y + 0.3 * s, z - 0.22), (0.25 * s, 0.25 * s, 0.2), WHITE, stud=False)
        else:
            K.box((sd * x + 0.22 * s, y + 0.33 * s, z - 0.12), (0.42 * s, 0.46 * s, 0.3), WHITE, stud=False)
            K.box((sd * x - 0.24 * s, y - 0.38 * s, z - 0.12), (0.22 * s, 0.24 * s, 0.3), WHITE, stud=False)


def blush(K, x, y, z, s=1.0):
    for sd in (-1, 1):
        K.box((sd * x, y, z), (0.8 * s, 0.4 * s, 0.25), PINK, stud=False)


def legs4(K, xs, zf, zb, h, w, col, paw, y0=0.0):
    """four stubby walking legs (LegFN/FP/BN/BP) with paws"""
    for fb, z in (("F", zf), ("B", zb)):
        for sd in (-1, 1):
            K.g = "Leg" + fb + ("N" if sd < 0 else "P")
            K.box((sd * xs, y0 + h / 2 + 0.4, z), (w, h, w), col)
            K.box((sd * xs, y0 + 0.4, z - 0.15), (w + 0.3, 0.8, w + 0.5), paw)
    K.g = "Body"


def bug_legs(K, xs, zs, y, col, L=2.2):
    """six thin bug legs, the front + back pairs walk"""
    for i, z in enumerate(zs):
        for sd in (-1, 1):
            K.g = ("Leg" + ("F" if i == 0 else "B") + ("N" if sd < 0 else "P")) if i != 1 else "Body"
            knee = (sd * (xs + 1.0), y + 0.6, z)
            K.seg((sd * xs, y, z), knee, 0.55, col, stud=False)
            K.seg(knee, (sd * (xs + 1.6), 0.25, z - 0.2), 0.45, col, stud=False)
    K.g = "Body"


# ============================================================================ MEADOW
def ladybug(K, D):
    """Common: a round ladybug, shiny red dome shell split down the middle, big black spots, cute face, antennae"""
    R, R2, BK = D["c"], D["d"], c(30, 28, 34)
    bug_legs(K, 1.9, (-1.4, 0.0, 1.4), 1.3, BK)
    K.box((0, 1.5, 0.3), (4.0, 1.2, 4.4), BK)  # underside
    for k, (y, w, d) in enumerate(((2.4, 5.0, 5.0), (3.4, 4.6, 4.6), (4.2, 3.8, 3.8), (4.8, 2.6, 2.6))):
        K.box((0, y, 0.4), (w, 1.0, d), R if k < 3 else light(R, 0.12))  # the dome, stepped round
    K.box((0, 3.9, 0.4), (0.25, 3.0, 5.1), BK, stud=False)  # the split
    for x, y, z, s in ((-1.4, 5.32, 0.0, 0.7), (1.4, 5.32 - 0.6, 1.4, 0.0), (0.9, 5.32, 0.9, 0.7), (-0.9, 5.32, 1.2, 0.0)):
        if s:
            K.box((x, y, z), (s, 0.15, s), BK, stud=False)  # spots on the top
    for sd in (-1, 1):  # spots on the sides and front of the dome
        for y, z in ((2.6, -0.8), (2.8, 1.6), (3.6, 0.4)):
            K.box((sd * (2.52 if y < 3 else 2.32), y, z), (0.15, 0.8, 0.8), BK, stud=False)
        K.box((sd * 1.2, 3.0, -2.12), (0.8, 0.8, 0.15), BK, stud=False)
        K.box((sd * 1.0, 3.75, -1.9), (0.6, 0.6, 0.15), BK, stud=False)
    K.g = "Head"
    K.box((0, 2.6, -2.6), (3.4, 2.6, 2.0), BK)
    cute_eyes(K, 0.8, 2.8, -3.65, 0.9)
    blush(K, 1.25, 2.1, -3.6, 0.8)
    for sd in (-1, 1):
        K.seg((sd * 0.6, 3.8, -2.8), (sd * 1.3, 5.4, -3.6), 0.25, BK, stud=False)
        K.ball((sd * 1.35, 5.5, -3.65), 0.6, R2)
    K.move("Head", (0, 2.4, -1.8), (0, 1, 0), amp=8, speed=1.3)
    K.g = "Body"


def hedgehog(K, D):
    """Uncommon: a round hedgehog, a back of chunky brown spines dotted with little white daisies, holding a berry"""
    F, F2, SP = D["c"], D["b"], D["d"]
    legs4(K, 1.4, -1.0, 1.4, 1.0, 1.0, F2, F2)
    K.box((0, 2.4, 0.4), (3.8, 3.0, 4.4), F2)  # body
    K.box((0, 3.4, 0.9), (3.6, 2.2, 3.8), SP)  # the spine coat base
    tips = []
    for ring, (r, y, n) in enumerate(((2.0, 2.8, 12), (1.6, 4.0, 10), (0.9, 4.7, 6), (0.0, 5.0, 1))):
        for i in range(n):
            a = i / n * math.tau + ring * 0.3
            p = [math.cos(a) * r, y, 1.0 + math.sin(a) * r * 1.1]
            if p[2] < -0.7:
                continue
            d = norm([p[0] * 0.9, 0.9 + ring * 0.3, (p[2] - 0.8) * 0.9 + 0.35])
            K.spike(p, d, 1.6, 0.85, [SP, dark(SP, 0.3)], tiers=2)
            tips.append(add(p, d, 1.5))
    for x, y, z in [tuple(t) for t in tips[::5]]:  # daisies on spine tips
        for k in range(5):
            a = k / 5 * math.tau
            K.box((x + math.cos(a) * 0.35, y, z + math.sin(a) * 0.35), (0.35, 0.18, 0.35), WHITE, stud=False)
        K.box((x, y + 0.08, z), (0.3, 0.2, 0.3), c(255, 210, 60), stud=False)
    K.g = "Head"
    K.box((0, 2.8, -1.9), (3.0, 2.6, 2.0), F)
    K.box((0, 2.3, -3.2), (1.3, 1.0, 1.2), F)  # snout
    K.box((0, 2.5, -3.85), (0.55, 0.45, 0.3), BLACK, stud=False)
    cute_eyes(K, 0.75, 3.1, -2.95, 0.8)
    blush(K, 1.2, 2.4, -2.95, 0.7)
    for sd in (-1, 1):
        K.box((sd * 1.15, 4.2, -1.6), (0.7, 0.7, 0.4), F)
    K.move("Head", (0, 2.6, -1.0), (0, 1, 0), amp=7, speed=1.1)
    K.g = "Body"
    K.ball((0.9, 1.4, -2.9), 1.1, c(225, 40, 60))  # the strawberry it carries
    K.box((0.9, 2.0, -2.9), (0.6, 0.25, 0.6), c(70, 170, 70), stud=False)


def sprout_deer(K, D):
    """Epic: a slim fawn, white spots, antlers that are blooming branches with pink blossoms + glowing pollen"""
    F, F2, BR, BL, G = D["c"], D["b"], D["d"], D["a"], D["g"]
    for fb, z in (("F", -1.8), ("B", 2.0)):
        for sd in (-1, 1):
            K.g = "Leg" + fb + ("N" if sd < 0 else "P")
            K.box((sd * 1.1, 2.4, z), (0.8, 3.6, 0.8), F)
            K.box((sd * 1.1, 0.4, z - 0.1), (0.9, 0.8, 1.0), dark(F, 0.5))
    K.g = "Body"
    K.box((0, 4.8, 0.1), (2.8, 2.4, 5.2), F)
    K.box((0, 3.9, 0.1), (2.2, 0.8, 4.4), F2)  # belly
    for x, z in ((-0.8, -1.0), (0.7, 0.2), (-0.5, 1.4), (0.9, -1.6), (0.2, 2.2)):
        K.box((x, 6.05, z), (0.5, 0.15, 0.5), WHITE, stud=False)  # spots
    K.box((0, 5.8, 2.9), (0.8, 1.0, 0.8), F2, lean=-30)  # tail
    K.g = "Head"
    K.box((0, 6.9, -2.4), (1.6, 2.6, 1.6), F, lean=-15)  # neck
    hy, hz = 8.6, -3.2
    K.box((0, hy, hz), (2.4, 2.2, 2.4), F)
    K.box((0, hy - 0.6, hz - 1.5), (1.4, 1.1, 1.4), F2)
    K.box((0, hy - 0.4, hz - 2.25), (0.5, 0.4, 0.3), BLACK, stud=False)
    cute_eyes(K, 0.7, hy + 0.2, hz - 1.25, 0.75)
    for sd in (-1, 1):
        K.box((sd * 1.5, hy + 0.6, hz + 0.3), (1.4, 0.6, 0.6), F, tilt=sd * -20)  # ears
        p = (sd * 0.6, hy + 1.1, hz + 0.2)  # branch antlers
        for k, d in enumerate(([sd * 0.3, 1, 0.2], [sd * 0.8, 0.6, 0.3], [sd * 0.2, 1, 0.5])):
            q = add(p, norm(d), 1.6 - k * 0.2)
            K.seg(p, q, 0.45 - k * 0.08, BR, stud=False)
            for j in range(5):  # pink blossoms, bigger
                a = j / 5 * math.tau
                K.box(add(q, [math.cos(a) * 0.55, 0.15, math.sin(a) * 0.55]), (0.6, 0.35, 0.6), BL, stud=False)
            K.box(add(q, [0, 0.35, 0]), (0.42, 0.42, 0.42), G, neon=True)  # glowing pollen centre
            for j in range(2):  # leaves
                K.box(add(q, [sd * (0.2 + j * 0.3), -0.35 - j * 0.4, 0.3]), (0.7, 0.2, 0.4), c(110, 200, 100),
                      tilt=sd * 30, stud=False)
            p = q if k == 0 else p
    K.move("Head", (0, 6.2, -2.0), (1, 0, 0), amp=6, speed=1.0, walk=5)
    K.g = "Body"


# ============================================================================ DESERT
def scarab(K, D):
    """Uncommon: a chunky scarab, a shiny turquoise shell edged in gold, gold legs, rolling a golden sun ball"""
    TQ, GD, GD2 = D["c"], D["a"], D["d"]
    bug_legs(K, 2.0, (-1.4, 0.2, 1.6), 1.1, GD)
    K.box((0, 1.5, 0.4), (4.0, 1.2, 4.8), GD2)
    K.box((0, 2.8, 0.6), (4.8, 2.0, 5.0), TQ)
    K.box((0, 3.9, 0.8), (3.8, 0.8, 4.0), light(TQ, 0.2))
    K.box((0, 3.4, 0.6), (0.25, 2.6, 5.1), GD, stud=False)  # gold seam
    for sd in (-1, 1):
        K.box((sd * 2.45, 2.8, 0.6), (0.2, 1.4, 4.8), GD, stud=False)  # gold edges
    K.g = "Head"
    K.box((0, 2.3, -2.4), (3.2, 2.0, 1.8), GD)
    cute_eyes(K, 0.75, 2.5, -3.35, 0.8)
    K.box((0, 3.2, -3.2), (2.6, 0.5, 0.4), GD2, stud=False)  # the clypeus crest
    for k in (-1, 0, 1):
        K.box((k * 0.8, 3.6, -3.3), (0.4, 0.6, 0.3), GD, stud=False)
    K.move("Head", (0, 2.3, -1.5), (0, 1, 0), amp=6, speed=1.2)
    K.g = "Body"
    K.ball((0, 1.3, -4.6), 2.6, c(255, 200, 70))  # the sun ball it rolls
    for k in range(6):
        a = k / 6 * math.tau
        K.box((math.cos(a) * 1.3, 1.3 + math.sin(a) * 1.3, -4.6), (0.5, 0.5, 0.5), c(255, 230, 120), stud=False)


def tumble_armadillo(K, D):
    """Rare: an armadillo half curled into a ball, its shell banded like canyon rock layers, a glowing amber gem"""
    SH, SH2, SK, G = D["c"], D["d"], D["b"], D["g"]
    legs4(K, 1.3, -1.2, 1.2, 0.8, 0.9, SK, dark(SK, 0.2))
    for k in range(6):  # the banded dome: rings of canyon colours
        a = -0.9 + k * 0.36
        y, z = 2.8 + math.cos(a) * 1.8, 0.4 + math.sin(a) * 2.6
        col = (SH, SH2, light(SH, 0.25), SH2, SH, dark(SH, 0.3))[k]
        K.box((0, y, z), (4.6 - abs(k - 2.5) * 0.3, 1.8, 1.2), col, lean=-math.degrees(a) * 0.6)
    K.box((0, 2.6, 0.4), (4.0, 2.4, 4.0), SH2)  # the core
    K.box((0, 4.75, 0.5), (0.8, 0.4, 0.8), G, tilt=45, neon=True)  # amber gem on top
    K.g = "Head"
    K.box((0, 2.0, -2.5), (2.2, 1.8, 1.8), SK)
    K.box((0, 1.6, -3.6), (1.0, 0.9, 1.2), SK)  # long snout
    K.box((0, 1.7, -4.25), (0.5, 0.4, 0.2), BLACK, stud=False)
    K.box((0, 3.1, -2.4), (1.8, 0.5, 1.4), SH, stud=False)  # head plate
    cute_eyes(K, 0.6, 2.3, -3.42, 0.65)
    for sd in (-1, 1):
        K.box((sd * 0.8, 3.3, -2.0), (0.5, 0.8, 0.4), SK, tilt=sd * -15)
    K.move("Head", (0, 2.0, -1.6), (0, 1, 0), amp=8, speed=1.0)
    K.g = "Tail"
    tube(K, bez([0, 1.6, 2.6], [0, 0.8, 4.2], [0.8, 0.6, 5.0], 4), 0.9, 0.4, [SH, SH2])
    K.move("Tail", (0, 1.6, 2.6), (0, 1, 0), amp=14, speed=1.6)
    K.g = "Body"


def mirage_cobra(K, D):
    """Legendary: a gold cobra, coils on the sand, a huge flared hood of gold plates with glowing turquoise
    hieroglyph markings and a heat-haze gem, fangs out; a gold aura and haze shards orbit it"""
    GD, GD2, TQ, SC, G = D["c"], D["d"], D["a"], D["b"], D["g"]
    pts = []
    for k in range(20):  # coils spiralling up
        th = k / 19 * 1.6 * math.tau
        r = 4.0 - 2.2 * k / 19
        pts.append([r * math.cos(th), 1.0 + 1.8 * k / 19, r * math.sin(th) + 1.2])
    K.g = "Tail"
    for i in range(6):
        K.seg(pts[i], pts[i + 1], 0.8 + i * 0.25, GD2, over=1.15, stud=False)
        K.ball(pts[i + 1], 0.8 + i * 0.25, GD2)
    K.spike(pts[0], [pts[0][i] - pts[1][i] for i in range(3)], 1.0, 0.6, [TQ], tiers=1)
    K.move("Tail", pts[6], (0, 1, 0), amp=14, speed=2.0)
    K.g = "Body"
    for i in range(6, len(pts) - 1):
        w = 2.2
        K.seg(pts[i], pts[i + 1], w, [GD, GD2][i % 2], over=1.15, stud=False)
        K.ball(pts[i + 1], w, [GD, GD2][i % 2])
        if i % 2:
            K.box(add(pts[i], [0, w * 0.5, 0]), (0.7, 0.25, 0.7), TQ, stud=False)  # turquoise scale bands
    K.g = "Neck"
    neck = bez(pts[-1], [0, 5.6, 1.4], [0, 7.6, 0.4], 6)
    for i in range(len(neck) - 1):
        K.seg(neck[i], neck[i + 1], 2.0, GD, over=1.15, stud=False)
        K.ball(neck[i + 1], 2.0, GD)
    hy, hz = 8.6, 0.6  # the HOOD: a wide flat fan behind the head, facing forward (-Z)
    K.box((0, hy + 0.2, hz + 0.1), (7.6, 7.2, 0.9), GD2, shape="Ellipsoid")  # the hood: one flared oval
    K.box((0, hy + 0.2, hz - 0.15), (6.8, 6.4, 0.7), GD, shape="Ellipsoid")
    for sd in (-1, 1):
        for k in range(3):  # ribs fanning out from the neck
            K.seg((sd * 0.6, hy - 2.4, hz - 0.45), (sd * (2.2 + k * 0.6), hy + 2.2 - k * 1.3, hz - 0.45), 0.22,
                  GD2, depth=0.2, stud=False)
        # glowing eye-spot + hieroglyph bars on the hood front
        K.box((sd * 2.6, hy + 0.8, hz - 0.62), (1.3, 1.3, 0.25), BLACK, tilt=45, stud=False)
        K.box((sd * 2.6, hy + 0.8, hz - 0.72), (0.9, 0.9, 0.25), G, tilt=45, neon=True)
        for k in range(3):
            K.box((sd * (1.7 + k * 0.85), hy - 1.4 - k * 0.3, hz - 0.62), (0.25, 1.4, 0.2), G, neon=True)
        K.box((sd * 3.6, hy - 0.4, hz - 0.62), (0.25, 0.25, 0.2), TQ, stud=False)
    K.box((0, hy - 0.8, hz - 0.45), (1.8, 4.2, 0.3), SC, stud=False)  # pale throat plate
    for k in range(5):
        K.box((0, hy - 2.6 + k * 0.85, hz - 0.62), (1.6, 0.18, 0.15), dark(SC, 0.25), stud=False)
    y0, z0 = 11.2, -0.9  # the HEAD: in front of the hood top, mouth open
    K.box((0, y0, z0), (2.8, 1.5, 3.2), GD)  # skull
    K.box((0, y0 + 0.1, z0 - 2.0), (2.2, 1.0, 1.4), GD)  # snout
    K.box((0, y0 + 0.82, z0 - 0.3), (2.4, 0.3, 2.6), GD2, stud=False)  # brow plate
    K.box((0, y0 - 1.15, z0 - 1.0), (2.2, 0.6, 2.8), GD2, lean=-24)  # lower jaw dropped open
    K.box((0, y0 - 0.55, z0 - 1.2), (1.9, 0.6, 2.2), c(150, 30, 55), stud=False)  # mouth
    for sd in (-1, 1):
        eye_side(K, (sd * 1.42, y0 + 0.35, z0 - 0.8), 0.75, G, sd)
        K.box((sd * 1.0, y0 + 0.95, z0 - 1.1), (1.0, 0.35, 0.9), GD2, tilt=-sd * 20, stud=False)  # angry brows
        K.spike((sd * 0.7, y0 - 0.35, z0 - 2.4), [0, -1, -0.15], 1.2, 0.4, [TOOTH], tiers=1)  # fangs
    K.seg((0, y0 - 0.6, z0 - 2.2), (0, y0 - 1.0, z0 - 3.6), 0.25, c(220, 60, 90), stud=False)  # forked tongue
    for sd in (-1, 1):
        K.seg((0, y0 - 1.0, z0 - 3.6), (sd * 0.3, y0 - 1.1, z0 - 4.1), 0.2, c(220, 60, 90), stud=False)
    K.box((0, y0 + 1.05, z0 - 0.3), (0.7, 0.35, 0.7), G, tilt=45, neon=True)  # mirage gem on the brow
    K.move("Neck", pts[-1], (0, 0, 1), amp=7, speed=0.9, walk=4)
    K.g = "Body"
    aura(K, D, 5.0, 5.8, n=6, size=0.7, spin=0.6)


BUILDERS = {
    "Pet_Ladybug": (ladybug, dict(c=c(225, 40, 45), d=c(255, 210, 70), b=c(250, 250, 250), a=c(30, 28, 34),
                                  g=c(255, 120, 120), rar="Common")),
    "Pet_Hedgehog": (hedgehog, dict(c=c(225, 180, 140), d=c(130, 85, 55), b=c(245, 215, 180), a=c(255, 255, 255),
                                    g=c(255, 230, 120), rar="Uncommon")),
    "Pet_SproutDeer": (sprout_deer, dict(c=c(205, 140, 85), d=c(110, 75, 45), b=c(245, 215, 175), a=c(255, 160, 200),
                                         g=c(255, 240, 140), rar="Epic")),
    "Pet_Scarab": (scarab, dict(c=c(40, 185, 175), d=c(190, 135, 40), b=c(250, 230, 160), a=c(240, 185, 60),
                                g=c(255, 210, 80), rar="Uncommon")),
    "Pet_TumbleArmadillo": (tumble_armadillo, dict(c=c(195, 110, 65), d=c(150, 75, 45), b=c(230, 185, 140),
                                                   a=c(240, 200, 120), g=c(255, 170, 40), rar="Rare")),
    "Pet_MirageCobra": (mirage_cobra, dict(c=c(240, 180, 55), d=c(195, 130, 40), b=c(255, 230, 160), a=c(40, 185, 175),
                                           g=c(90, 255, 235), rar="Legendary")),
}


def build_one(key):
    fn, D = BUILDERS[key]
    K = MKit(zlib.crc32(key.encode()) & 0xFFFF)
    fn(K, dict(D))
    lo = min(p["cf"][1] - p["size"][1] / 2 for p in K.parts)  # stand on the ground
    for p in K.parts:
        p["cf"][1] -= lo
    for m in K.moves.values():
        m["joint"][1] -= lo
    stud_glow(K)
    return {"glow": D["g"], "parts": K.parts, "moves": K.moves}


if __name__ == "__main__":
    out = sys.argv[1]
    only = sys.argv[2:] or list(BUILDERS)
    os.makedirs(out, exist_ok=True)
    kit = {k: build_one(k) for k in only}
    json.dump(kit, open(os.path.join(out, "newpets_kit.json"), "w"))
    for k, v in kit.items():
        gs = {}
        for p in v["parts"]:
            gs[p["g"]] = gs.get(p["g"], 0) + 1
        print(k, len(v["parts"]), gs)
