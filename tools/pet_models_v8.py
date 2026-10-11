"""EVERY PET (not dragons: tools/dragon_models.py) built from studded blocks, same style + bake as the dragons.
python tools/pet_models_v8.py <out_dir> [Pet_X ...]  ->  pets_kit.json  {Pet_X: {"glow": rgb, "parts": [...]}}
then  blender -b -P tools/blender_dragon_bake.py -- pets_kit.json Pet_X <out> Pet_X   (one MeshPart per group).
Groups follow what ClientFX animates: LegFN/LegFP/LegBN/LegBP (4 legs walk), LegN/LegP (birds), WingN/WingP (flap),
Body, Glow (Neon, the stage-disaster design), StudGlow (Neon studs lit on mutated pets).
Roblox axes, ground y = 0, front = -Z. Cute chibi proportions (big head, big shiny eyes); each pet has its own
species shape + themed details, never just a recolour.
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dragon_models import Kit, add, c, dark, light, mix, norm, stud_glow, sub, yawv  # noqa: E402

WHITE, BLACK, PINK = c(250, 250, 250), c(18, 16, 22), c(255, 150, 180)


def eyes(K, P, x, y, z, s=1.0, glow=False, angry=False, n=2):
    """big cute eyes on a face looking down -Z: black block + white shine (or a glowing iris)"""
    for sd in ((-1, 1) if n == 2 else (-1, 0, 1)):
        ex = sd * x if sd else 0
        ey = y + (0.5 * s if sd == 0 else 0)
        K.box((ex, ey, z), (1.1 * s, 1.5 * s, 0.4), BLACK, stud=False, tilt=(-sd * 12 if angry else 0))
        if glow:
            K.box((ex, ey - 0.1 * s, z - 0.12), (0.8 * s, 0.9 * s, 0.3), P["g"], neon=True, tilt=(-sd * 12 if angry else 0))
        else:
            K.box((ex + 0.22 * s, ey + 0.35 * s, z - 0.12), (0.42 * s, 0.48 * s, 0.3), WHITE, stud=False)
            K.box((ex - 0.25 * s, ey - 0.4 * s, z - 0.12), (0.22 * s, 0.24 * s, 0.3), WHITE, stud=False)


def bolt(K, p, sd, size, col, neon=True, n=None):
    for d in ([0.5, -1, 0], [-0.7, -0.6, 0], [0.5, -1, 0]):
        q = add(p, norm([d[0] * sd, d[1], d[2]]), size)
        K.seg(p, q, size * 0.4, col, depth=0.3, n=n or [sd, 0, 0], neon=neon)
        p = q


def flame(K, p, s, cols=None, neon=False):
    cols = cols or [c(255, 90, 20), c(255, 160, 40), c(255, 230, 90)]
    K.spike(p, [0, 1, 0.15], 2.6 * s, 1.5 * s, cols, tiers=3, neon=neon)
    for sd in (-1, 1):
        K.spike(add(p, [sd * 0.6 * s, 0, 0]), [sd * 0.5, 1, 0.2], 1.7 * s, 1.0 * s, cols, tiers=2, neon=neon)


def star(K, p, s, col, n_axis=(1, 0, 0), neon=True):
    nx = list(n_axis)
    for a in (0, 60, 120):
        r = math.radians(a)
        if nx[0]:
            d = [0, math.cos(r), math.sin(r)]
        else:
            d = [math.cos(r), math.sin(r), 0]
        K.seg(add(p, d, -0.7 * s), add(p, d, 0.7 * s), 0.35 * s, col, depth=0.3, n=nx, neon=neon, stud=False)


# ---------------------------------------------------------------- side decals (Glow details on the flanks)
def flank_decor(K, P, xs, y, z0, z1, top):
    th = P.get("theme")
    g = P["g"]
    rng = K.rng
    if th in ("storm", "volt", "static"):
        for sd in (-1, 1):
            bolt(K, [sd * (xs + 0.1), y + 1.0, (z0 + z1) / 2 - 0.4], sd, 0.9, g)
    elif th in ("fire", "lava", "magma"):
        for sd in (-1, 1):
            for k in range(3):
                z = z0 + (z1 - z0) * (k + 0.5) / 3
                K.box((sd * (xs + 0.1), y + rng.uniform(-0.6, 0.6), z), (0.3, 1.6, 0.35), g, tilt=0, lean=rng.uniform(-35, 35), neon=True)
    elif th in ("cosmic", "galaxy", "star", "moon", "nebula"):
        for sd in (-1, 1):
            for k in range(2):
                star(K, [sd * (xs + 0.12), y + (0.7 if k else -0.5), z0 + (z1 - z0) * (0.3 + k * 0.4)], 0.8, g)
    elif th in ("frost", "ice"):
        for sd in (-1, 1):
            star(K, [sd * (xs + 0.12), y, (z0 + z1) / 2], 1.1, g)
    elif th in ("jungle", "vine"):
        for k in range(7):
            a = k * 0.9
            K.box((math.cos(a) * xs, y + math.sin(a) * 1.6, z0 + (z1 - z0) * k / 6), (0.35, 1.2, 0.35), g, tilt=math.degrees(a), neon=True)
    elif th in ("shadow", "nightmare", "phantom", "reaper"):
        for sd in (-1, 1):
            for k in range(2):
                K.box((sd * (xs + 0.1), y + 0.4 - k * 0.9, z0 + (z1 - z0) * (0.35 + k * 0.3)), (0.3, 0.35, 1.4), g, lean=25 * sd, neon=True)
    elif th == "candy":
        for k in range(10):
            sd = rng.choice((-1, 1))
            K.box((sd * (xs + 0.1), y + rng.uniform(-1, 1.2), rng.uniform(z0, z1)), (0.3, 0.25, 0.7), g, lean=rng.uniform(0, 180), neon=True)
    elif th in ("crystal", "gem", "diamond"):
        for sd in (-1, 1):
            K.box((sd * (xs + 0.1), y, (z0 + z1) / 2), (0.35, 1.2, 1.2), g, lean=45, neon=True)
    elif th in ("rad", "toxic", "scrap", "mutant", "nuclear"):
        for k in range(5):
            sd = rng.choice((-1, 1))
            K.ball((sd * xs, y + rng.uniform(-1, 1.2), rng.uniform(z0, z1)), rng.uniform(0.6, 1.0), g, neon=True)
    elif th == "glitch":
        for k in range(9):
            sd = rng.choice((-1, 1))
            K.box((sd * (xs + 0.1), y + rng.uniform(-1.2, 1.4), rng.uniform(z0, z1)), (0.3, rng.uniform(0.4, 0.9), rng.uniform(0.5, 1.6)), g, neon=True)
    elif th == "sand":
        for k in range(3):
            K.box((0, top + 0.05, z0 + 0.8 + k * (z1 - z0 - 1.6) / 2), (P.get("_w", xs * 2) * 0.9, 0.3, 0.8), P["d"], stud=False)


def head_decor(K, P, hx, hy_top, hz, hs):
    """crests / hats on the head (theme)"""
    th = P.get("theme")
    g, rng = P["g"], K.rng
    if th in ("fire", "lava", "magma"):
        flame(K, [0, hy_top - 0.3, hz + 0.4], 0.9 * hs, neon=False)
    elif th in ("storm", "volt", "static"):
        for k in range(4):
            K.ball((-1.0 + k * 0.7, hy_top + 0.2 + (k % 2) * 0.4, hz + 0.6), 1.3 * hs, c(110, 120, 145) if k % 2 else c(150, 160, 185))
        bolt(K, [0.4, hy_top + 1.6, hz - 1.0], 1, 0.8, g, n=[0, 0, 1])
    elif th in ("frost", "ice"):
        for k in range(3):
            K.spike([(-1 + k) * 0.9 * hs, hy_top - 0.2, hz + 0.6], [(-1 + k) * 0.3, 1, 0.4], 2.0 * hs, 0.8 * hs, [c(190, 235, 255), c(235, 250, 255)], tiers=2)
    elif th in ("cosmic", "galaxy", "star", "moon", "nebula"):
        star(K, [0, hy_top - 1.4 * hs, hz - 2.62 * hs], 0.9, g, n_axis=(0, 0, 1))
    elif th in ("jungle", "vine"):
        for k in range(5):
            a = math.radians(-60 + k * 30)
            K.seg([0, hy_top - 0.2, hz + 0.5], [math.sin(a) * 2.6, hy_top + 1.6 + math.cos(a) * 0.6, hz + 1.4], 1.3, [c(90, 190, 70), c(60, 150, 50)][k % 2], depth=0.3, n=[0, 0.5, 1])
    elif th == "candy":
        K.box((0, hy_top + 0.1, hz), (3.6 * hs, 0.6, 3.6 * hs), c(255, 250, 250), stud=False)
        for k in range(5):
            K.box((-1.4 + k * 0.7, hy_top - 0.5 - (k % 2) * 0.5, hz - 1.9 * hs), (0.5, 1.0 + (k % 2) * 0.6, 0.5), c(255, 250, 250), stud=False)
        K.ball((0.3, hy_top + 0.8, hz), 1.0, c(230, 30, 60))
    elif th in ("crystal", "gem", "diamond"):
        for k in range(3):
            K.spike([(-1 + k) * 0.8 * hs, hy_top - 0.3, hz + 0.3], [(-1 + k) * 0.35, 1, 0.2], (2.6 - abs(k - 1) * 0.8) * hs, 1.0 * hs, [P["a"], light(P["a"], 0.35)], tiers=2)
        K.box((0, hy_top - 1.0 * hs, hz - 2.62 * hs), (0.8, 0.8, 0.3), g, tilt=45, neon=True)
    elif th in ("shadow", "nightmare"):
        for sd in (-1, 1):
            K.spike([sd * 1.5 * hs, hy_top - 0.3, hz + 0.6], [sd * 0.4, 1, 0.6], 2.2 * hs, 0.8 * hs, [P["d"], P["a"]], tiers=2)
    elif th == "sand":
        K.box((0, hy_top - 2.6 * hs, hz + 0.2), (P.get("_hw", 5.0) + 0.3, 0.9, 5.2 * hs), c(210, 60, 50))  # bandana knot band
    elif th == "sun":  # meadow: a petal collar of sunshine (no glow)
        for k in range(10):
            a = k / 10 * math.tau
            K.box((math.cos(a) * 2.9 * hs, hy_top - 4.6 * hs + math.sin(a) * 0.3, hz + 0.6 + math.sin(a) * 2.4 * hs), (1.4, 0.5, 1.4), c(255, 210, 50) if k % 2 else c(255, 160, 40), yaw=math.degrees(a), stud=False)
    elif th in ("rad", "toxic", "scrap", "mutant", "nuclear"):
        K.box((0, hy_top + 0.05, hz), (2.4 * hs, 0.4, 2.4 * hs), c(130, 135, 140), stud=False)
        for k in range(3):
            K.box((-0.8 + k * 0.8, hy_top + 0.3, hz), (0.35, 0.3, 0.35), c(80, 80, 85), stud=False)
    elif th == "glitch":
        for k in range(4):
            K.box((K.rng.uniform(-2, 2), hy_top + K.rng.uniform(-1.5, 0.5), hz + K.rng.uniform(-2, 2)), (0.7, 0.7, 0.7), g, neon=True)


# ================================================================ FOUR-LEGGED MAMMALS
def quad(K, P):
    C, B, Dk, A = P["c"], P["b"], P["d"], P["a"]
    sp = P["sp"]
    w, L, hs = P.get("w", 1.0), P.get("len", 1.0), P.get("hs", 1.0)
    lh, lt = P.get("lh", 2.8), P.get("lt", 1.0)
    by = lh + 2.1
    bw, bl, bh = 5.0 * w, 7.0 * L, 4.2 * P.get("bh", 1.0)
    P["_w"] = bw
    # torso like the dragons: chest + middle + hips, shoulder bumps, a belly, a coat pattern
    z0 = 0.4 - bl / 2
    K.box((0, by + 0.25, z0 + bl * 0.22), (bw, bh + 0.5, bl * 0.44), C)
    K.box((0, by, z0 + bl * 0.55), (bw * 0.94, bh, bl * 0.34), C)
    K.box((0, by + 0.1, z0 + bl * 0.84), (bw * 0.98, bh + 0.2, bl * 0.32), C)
    for sd in (-1, 1):
        K.box((sd * bw * 0.5, by + 0.7, z0 + bl * 0.2), (0.9, bh * 0.6, bl * 0.28), dark(C, 0.08))
    K.box((0, by - bh / 2 - 0.25, 0.2), (bw * 0.72, 0.6, bl * 0.75), B)  # belly
    K.box((0, by + 1.4, z0 - 0.2), (bw * 0.7, bh * 0.55, 1.0), C)  # neck scruff
    pat = P.get("pattern", {"cat": "stripes", "dog": "patch", "wolf": "saddle", "fox": "saddle", "hound": "patch"}.get(sp))
    top_y = by + bh / 2 + 0.25
    if pat == "stripes":
        for k in range(5):
            K.box((0, top_y + 0.05, z0 + 1.0 + k * (bl - 2) / 4), (bw * 1.02, 0.35, 0.6), Dk, stud=False)
            for sd in (-1, 1):
                K.box((sd * (bw / 2 + 0.05), by + 0.9, z0 + 1.0 + k * (bl - 2) / 4), (0.3, 1.8, 0.55), Dk, stud=False)
    elif pat == "patch":
        K.box((bw * 0.18, top_y + 0.05, z0 + bl * 0.55), (bw * 0.6, 0.35, bl * 0.35), Dk)
        K.box((bw / 2 + 0.05, by + 0.3, z0 + bl * 0.6), (0.3, 2.4, 2.6), Dk, stud=False)
    elif pat == "saddle":
        K.box((0, top_y + 0.05, z0 + bl * 0.55), (bw * 0.8, 0.4, bl * 0.75), Dk)
    if P.get("chest_fluff", sp in ("fox", "wolf", "cat", "dog", "bunny", "hound")):
        K.box((0, by - 0.4, z0 - 0.3), (bw * 0.7, bh * 0.75, 1.2), B)
        for k in range(3):
            K.spike([(-1 + k) * 0.9, by - 1.6, z0 - 0.6], [(-1 + k) * 0.2, -1, -0.4], 1.0, 0.8, [B], tiers=1)
    if sp == "unicorn":  # a neck lifting the head
        K.seg([0, by + 1.0, 0.4 - bl / 2 + 1.2], [0, by + 4.2, 0.4 - bl / 2 - 0.4], 3.2, C)
    hz = 0.4 - bl / 2 - 1.4 * hs + (0.4 if sp == "unicorn" else 0)
    hy = by + 2.6 * hs + (2.4 if sp == "unicorn" else 0)
    hw, hh, hd = 5.8 * hs * P.get("hw", 1.0), 5.2 * hs, 5.0 * hs
    P["_hw"] = hw
    K.box((0, hy, hz), (hw, hh, hd), C)
    if P.get("mask"):  # lighter face mask (fox / wolf / husky)
        K.box((0, hy - 0.9 * hs, hz - hd / 2 - 0.05), (hw * 0.8, hh * 0.45, 0.3), B, stud=False)
    front = hz - hd / 2
    # muzzle by species
    mz = {"dog": (3.4, 2.4, 2.2), "cat": (3.0, 1.7, 1.0), "fox": (2.8, 1.8, 2.8), "wolf": (3.2, 2.2, 3.0),
          "bear": (3.2, 2.4, 1.8), "bunny": (2.4, 1.6, 0.9), "rat": (2.2, 1.6, 2.8), "unicorn": (3.4, 3.0, 3.2),
          "monkey": (3.6, 2.6, 1.0), "hound": (3.2, 2.4, 3.0)}[sp]
    my = hy - 1.3 * hs
    K.box((0, my, front - mz[2] / 2 + 0.3), (mz[0] * hs, mz[1] * hs, mz[2] * hs), B if sp in ("dog", "cat", "bear", "bunny", "monkey", "hound") else C)
    if sp in ("fox", "wolf", "rat", "unicorn"):
        K.box((0, my - 0.45 * hs, front - mz[2] / 2 + 0.2), (mz[0] * hs * 0.85, mz[1] * hs * 0.5, mz[2] * hs * 0.95), B)
    nose_z = front - mz[2] * hs + 0.15
    K.box((0, my + mz[1] * hs * 0.32, nose_z), (1.2 * hs, 0.8 * hs, 0.5), PINK if sp in ("bunny", "rat", "cat") else BLACK, stud=False)
    if P.get("fangs"):
        for sd in (-1, 1):
            K.spike([sd * 0.7, my - mz[1] * hs * 0.45, nose_z + 0.3], [0, -1, 0], 0.9, 0.4, [WHITE], tiers=1)
    eyes(K, P, 1.45 * hs * P.get("hw", 1.0), hy + 0.5 * hs, front - 0.15, s=hs * P.get("eye_s", 1.0),
         glow=P.get("glow_eyes", False), angry=P.get("angry", False), n=P.get("n_eyes", 2))
    if P.get("blush", True) and not P.get("angry"):
        for sd in (-1, 1):
            K.box((sd * 2.2 * hs, hy - 0.6 * hs, front - 0.1), (0.9, 0.5, 0.3), c(255, 150, 170), stud=False)
    for sd in (-1, 1):
        # fluffy cheeks sticking out the sides
        if sp in ("cat", "fox", "wolf", "bear", "hound", "dog", "rat", "monkey"):
            K.box((sd * (hw / 2 + 0.2), hy - 1.2 * hs, hz - 0.9), (0.6, 1.5 * hs, 2.0 * hs), C)
            K.spike([sd * (hw / 2 + 0.35), hy - 1.6 * hs, hz - 0.6], [sd, -0.5, 0.2], 0.9 * hs, 0.8 * hs, [C], tiers=1)
        # brows (angry = slanted down to the middle)
        K.box((sd * 1.45 * hs * P.get("hw", 1.0), hy + 1.6 * hs, front - 0.12), (1.3 * hs, 0.35 * hs, 0.3), Dk, stud=False,
              tilt=(sd * 18 if P.get("angry") else -sd * 6))
    # mouth: a little 'w' (or a snarl), dogs show a tongue
    mfront = front - mz[2] * hs + 0.3
    for sd in (-1, 1):
        K.box((sd * 0.4 * hs, my - mz[1] * hs * 0.22, mfront - 0.15), (0.75 * hs, 0.22 * hs, 0.25), BLACK, stud=False, tilt=sd * 25)
    if sp in ("dog", "hound") and not P.get("angry"):
        K.box((0.3 * hs, my - mz[1] * hs * 0.5, mfront - 0.1), (0.8 * hs, 1.0 * hs, 0.3), c(255, 110, 130), stud=False)
    top = hy + hh / 2
    if sp in ("cat", "fox", "wolf", "dog", "hound"):  # a fur tuft on top of the head
        for k in range(3):
            K.spike([(-0.5 + k * 0.5) * hs, top - 0.2, hz - 0.6 + k * 0.3], [(-1 + k) * 0.3, 1, 0.3], (1.2 - abs(k - 1) * 0.3) * hs, 0.8 * hs, [C, Dk], tiers=1)
    # ears
    ears = P.get("ears", {"dog": "floppy", "cat": "pointy", "fox": "big_pointy", "wolf": "pointy", "bear": "round",
                          "bunny": "long", "rat": "round_big", "unicorn": "pointy", "monkey": "side_round", "hound": "floppy"}[sp])
    for sd in (-1, 1):
        ex = sd * hw * 0.32
        if P.get("hood"):
            break
        if ears == "floppy":
            K.box((sd * (hw / 2 + 0.3), hy + 0.4, hz + 0.2), (0.9, 3.4 * hs, 2.2 * hs), Dk, tilt=sd * 12)
        elif ears in ("pointy", "big_pointy"):
            s2 = 1.35 if ears == "big_pointy" else 1.0
            K.spike([ex, top - 0.3, hz + 0.3], [sd * 0.25, 1, 0.05], 2.6 * hs * s2, 2.0 * hs * s2, [C, Dk], tiers=3)
            K.box((ex, top + 0.6 * s2, hz - 0.5), (0.9 * s2, 1.2 * s2, 0.25), PINK if sp != "wolf" else B, tilt=-sd * 10, stud=False)
        elif ears in ("round", "round_big", "side_round"):
            d = 1.9 * hs * (1.4 if ears == "round_big" else 1.0)
            pos = (sd * (hw / 2 + 0.4), hy + 0.6, hz) if ears == "side_round" else (ex * 1.2, top + 0.2, hz + 0.6)
            K.box(pos, (d, d, 0.9), Dk if sp != "rat" else C, shape="Cylinder", yaw=90, stud=False)
            K.box(add(list(pos), [0, 0, -0.35]), (d * 0.6, d * 0.6, 0.4), PINK, shape="Cylinder", yaw=90, stud=False)
        elif ears == "long":
            K.box((ex * 0.8, top + 2.3 * hs, hz + 0.6), (1.4 * hs, 5.2 * hs, 0.9), C, tilt=-sd * 8, lean=-6)
            K.box((ex * 0.8, top + 2.3 * hs, hz + 0.1), (0.8 * hs, 4.2 * hs, 0.3), PINK, tilt=-sd * 8, lean=-6, stud=False)
    head_decor(K, P, 0, top, hz, hs)
    # species extras
    if sp == "unicorn":
        horn_b = [0, top - 0.2, hz - 0.8]
        cols = P.get("horn_cols", [c(255, 220, 90), c(255, 245, 200)])
        K.spike(horn_b, [0, 1, -0.45], 5.6 * hs, 1.5 * hs, cols, tiers=5)  # a big spiral-banded horn
        mane = [[0, top + 0.3, hz + 1.2]] + [[0, by + 3.0 - k * 0.7, 0.4 - bl / 2 + 1.4 + k * 0.9] for k in range(4)]
        mc = P.get("mane", [c(255, 120, 200), c(120, 200, 255), c(255, 230, 90)])
        K.chain(mane, lambda t: 1.8 - t * 0.6, mc)
    if sp == "monkey":
        K.box((0, hy + 0.2, front - 0.1), (hw * 0.8, hh * 0.7, 0.25), B, stud=False)
    if P.get("hood"):  # a ragged reaper hood over the head and a short cape
        K.box((0, top + 0.4, hz + 0.4), (hw + 0.8, 1.4, hd + 0.4), Dk)
        for sd in (-1, 1):
            K.box((sd * (hw / 2 + 0.45), hy + 0.2, hz + 0.6), (0.6, hh + 0.6, hd), Dk)
        K.spike([0, top + 1.0, hz + 1.2], [0, 0.5, 1], 2.4, 1.6, [Dk, dark(Dk, 0.2)], tiers=2)  # the hood's point
        K.box((0, by + bh / 2 + 0.3, z0 + 1.6), (bw + 0.6, 0.6, 3.6), Dk)
        for k in range(4):
            sd = -1 if k % 2 else 1
            K.spike([sd * (bw / 2 + 0.3), by + bh / 2, z0 + 0.4 + k * 0.9], [sd * 0.2, -1, 0.2], 1.6, 1.0, [Dk], tiers=2)
        K.box((0, by + 1.8, z0 - 0.5), (2.4, 0.5, 0.4), P["g"], neon=True)  # glowing clasp
    # tail
    tz = 0.4 + bl / 2
    tail = P.get("tail", {"dog": "curl", "cat": "long", "fox": "bushy", "wolf": "bushy_down", "bear": "nub",
                          "bunny": "puff", "rat": "thin", "unicorn": "flow", "monkey": "curl_long", "hound": "thin_up"}[sp])
    if tail == "curl":
        K.chain([[0, by + 1.0, tz - 0.2], [0, by + 2.6, tz + 0.6], [0, by + 3.3, tz - 0.2]], lambda t: 1.3, [C])
    elif tail in ("long", "thin", "thin_up", "curl_long"):
        pts = []
        for k in range(6):
            t = k / 5
            if tail == "curl_long":
                a = t * math.pi * 1.4
                pts.append([0, by + 0.5 + math.sin(a) * 3.0 + t * 1.5, tz + 0.2 + (1 - math.cos(a)) * 1.8])
            elif tail == "thin":
                pts.append([math.sin(t * 3) * 0.8, by - 0.5 + t * 0.5, tz + t * 5.0])
            else:
                pts.append([0, by + 0.4 + t * 4.2, tz + 0.2 + math.sin(t * 2.2) * 2.4])
        K.chain(pts, lambda t: (0.9 if tail == "thin" else 1.2) - t * 0.4, [P.get("tail_col", C)] if tail == "thin" else [C, C, Dk])
        if P.get("tail_tip"):
            P["tail_tip"](K, pts[-1])
        if P.get("scythe_tail"):  # the tail ends in a curved scythe blade
            e = pts[-1]
            K.seg(e, add(e, [0, 0.6, 0]), 0.9, c(60, 45, 40))
            blade = [add(e, [0, 0.6, 0]), add(e, [0, 1.6, -1.6]), add(e, [0, 1.6, -3.4]), add(e, [0, 0.8, -4.8])]
            K.chain(blade, lambda t: 1.4 - t * 0.7, [P["a"]], depth=lambda t: 0.3, stud=False)
            K.seg(blade[1], blade[3], 0.25, P["g"], depth=0.4, neon=False)
    elif tail in ("bushy", "bushy_down"):
        dn = tail == "bushy_down"
        pts = [[0, by + 0.6, tz - 0.3], [0, by + (0.2 if dn else 2.0), tz + 1.8], [0, by + (-0.6 if dn else 3.4), tz + 3.4]]
        n = P.get("tails", 1)
        for i in range(n):
            yw = (i - (n - 1) / 2) * 32
            q = [yawv(sub(p, [0, 0, tz]), yw) for p in pts]
            q = [[p[0], p[1], p[2] + tz] for p in q]
            K.chain(q, lambda t: 2.8 - t * 0.4, [C, C])
            for qq in q[1:]:
                K.box(qq, (3.0, 2.0, 2.0), C, yaw=K.rng.uniform(-15, 15), tilt=K.rng.uniform(-10, 10))
            tip = add(q[-1], norm(sub(q[-1], q[-2])), 1.6)
            K.seg(q[-1], tip, 2.4, P.get("tip", B))
            K.spike(tip, norm(sub(q[-1], q[-2])), 1.4, 1.8, [P.get("tip", B)], tiers=2)
            if P.get("tip_glow"):
                K.ball(tip, 1.4, P["g"], neon=False)
    elif tail == "puff":
        K.ball((0, by + 0.6, tz + 0.5), 2.4, B)
    elif tail == "nub":
        K.ball((0, by + 0.4, tz + 0.2), 1.4, C)
    elif tail == "flow":
        pts = [[0, by + 1.2, tz], [0, by + 0.4, tz + 1.6], [0, by - 1.0, tz + 2.6], [0, by - 2.4, tz + 3.0]]
        K.chain(pts, lambda t: 1.9 - t * 0.6, P.get("mane", [c(255, 120, 200), c(120, 200, 255), c(255, 230, 90)]))
    if P.get("spots"):
        for k in range(8):
            sd = K.rng.choice((-1, 1))
            K.box((sd * (bw / 2 + 0.05), by + K.rng.uniform(-1.2, 1.4), K.rng.uniform(-2.6, 3.4)), (0.3, 0.8, 0.8), P["spots"], stud=False, neon=P.get("spots_glow", False))
    if P.get("plates"):  # Scrap Hound: bolted metal plates
        for k in range(3):
            K.box((0, by + bh / 2 + 0.15, -2 + k * 2.2), (bw * 0.85, 0.45, 1.6), c(150, 155, 165), stud=False)
            for sd in (-1, 1):
                K.box((sd * bw * 0.35, by + bh / 2 + 0.45, -2 + k * 2.2), (0.35, 0.3, 0.35), c(90, 90, 95), stud=False)
    if P.get("back_spikes"):
        for k in range(4):
            K.spike([0, by + bh / 2 - 0.2, -2.2 + k * 1.6], [0, 1, 0.4], 1.6, 1.0, [P["back_spikes"], light(P["back_spikes"], 0.3)], tiers=2)
    if P.get("wings"):
        bird_wings(K, P, [bw / 2 - 0.2, by + 1.6, -1.2], span=0.85)
    flank_decor(K, P, bw / 2, by, -2.4, 3.0, by + bh / 2)
    # legs
    for fb, z in (("F", 0.4 - bl / 2 + 1.3), ("B", 0.4 + bl / 2 - 1.3)):
        for sd in (-1, 1):
            K.g = "Leg" + fb + ("N" if sd < 0 else "P")
            x = sd * (bw / 2 - 0.95 * lt)
            top = lh + 1.6
            if P.get("leg_style") == "mech" and fb == "F" and sd > 0:
                K.box((x, top - 1.0, z), (2.0 * lt, 2.2, 2.2 * lt), dark(C, 0.1))
                K.box((x, (top - 1.6) / 2 + 0.5, z), (1.3 * lt, top - 1.6, 1.3 * lt), c(150, 155, 165), stud=False)
                K.box((x + sd * 0.7 * lt, (top - 1.6) / 2 + 0.5, z), (0.2, top - 2.2, 0.4), P["g"], stud=False)
            else:
                if fb == "B":  # a round haunch
                    K.box((x + sd * 0.1, top - 1.1, z + 0.3), (2.3 * lt, 2.6, 2.8 * lt), C, lean=-12)
                else:
                    K.box((x, top - 1.0, z), (2.1 * lt, 2.2, 2.2 * lt), C, lean=8)
                K.box((x, (top - 1.6) / 2 + 0.5, z - 0.1), (1.7 * lt, top - 1.4, 1.8 * lt), C)
            if sp == "unicorn":
                K.box((x, 0.5, z - 0.1), (2.1 * lt, 1.0, 2.1 * lt), P.get("hoof", c(255, 215, 90)))
                K.box((x, 1.3, z - 0.1), (2.0 * lt, 0.6, 2.0 * lt), light(C, 0.3))  # fetlock fluff
            else:
                K.box((x, 0.45, z - 0.35), (2.2 * lt, 0.9, 2.6 * lt), P.get("paw", B))
                for k in (-1, 0, 1):  # toes
                    K.box((x + k * 0.65 * lt, 0.35, z - 1.62 * lt), (0.5 * lt, 0.6, 0.3), dark(P.get("paw", B), 0.25), stud=False)
            K.g = "Body"


# ================================================================ BIRDS (incl. owls, penguins, bat)
def bird_wings(K, P, S0, span=1.0, style=None):
    C, B, Dk, A = P["c"], P["b"], P["d"], P["a"]
    style = style or P.get("wstyle", "feather")
    for sd in (-1, 1):
        K.g = "WingN" if sd < 0 else "WingP"
        S = [sd * S0[0], S0[1], S0[2]]
        if style == "flipper":
            K.seg(S, add(S, [sd * 1.6, -3.4, 0.6]), 1.6, C, depth=0.7, n=[sd, 0, 0])
            continue
        E = add(S, [sd * 2.6 * span, 1.8 * span, 0.6])
        W = add(E, [sd * 2.6 * span, 0.8 * span, 1.2 * span])
        K.box(S, (1.4, 1.4, 1.6), C)
        K.seg(S, E, 1.1, C)
        K.seg(E, W, 0.9, C)
        if style == "bat":
            tips = [add(W, [sd * (2.6 - i * 1.0) * span, -(1.4 + i * 1.6) * span, (0.6 + i * 1.6) * span]) for i in range(3)]
            edges = tips + [add(S, [0, -1.0, 2.4])]
            for t in tips:
                K.seg(W, t, 0.4, Dk)
            from dragon_models import cross, length, lerp
            for i in range(len(edges) - 1):
                e1, e2 = sub(edges[i], W), sub(edges[i + 1], W)
                nrm = cross(e1, e2)
                wd = length(sub(edges[i + 1], edges[i])) / 3 * 1.6
                for k in range(3):
                    d = lerp(e1, e2, (k + 0.5) / 3)
                    K.seg(W, add(W, d, 0.97), wd, P.get("mem", Dk), depth=0.25, n=nrm, over=1.0)
            continue
        n = 11
        path = [S, E, W, add(W, [sd * 1.8 * span, 0.2, 0.8])]
        for k in range(n):
            t = k / (n - 1)
            i = min(2, int(t * 3))
            p = [path[i][j] + (path[i + 1][j] - path[i][j]) * (t * 3 - i) for j in range(3)]
            Lf = (2.4 + t * 3.2) * span
            d = norm([sd * 0.2 * t, -1, 0.7 - t * 0.2])
            cols = P.get("feathers", [C, B, A])
            K.seg(add(p, [0, -0.1, 0.2]), add(p, d, Lf), 1.7, cols[k % len(cols)], depth=0.3, n=[0, 0.3, 1], over=1.0)
            tipc = P.get("feather_tip")
            if tipc:
                K.seg(add(p, d, Lf * 0.72), add(p, d, Lf * 1.02), 1.6, tipc, depth=0.35, n=[0, 0.3, 1], over=1.0)
            if k % 2 == 0:  # covert feathers over the top
                K.seg(add(p, [0, 0.25, 0.4]), add(p, d, Lf * 0.45), 1.9, cols[(k + 1) % len(cols)], depth=0.4, n=[0, 0.3, 1], over=1.0)
    K.g = "Body"


def bird(K, P):
    C, B, Dk, A = P["c"], P["b"], P["d"], P["a"]
    sp = P["sp"]
    hs = P.get("hs", 1.0)
    if sp == "owl":
        by = 4.6
        K.box((0, by, 0.2), (5.4, 5.6, 5.0), C)
        K.box((0, by - 0.3, -2.35), (4.0, 4.4, 0.4), B)
        for k in range(3):  # breast chevrons
            K.box((0, by + 0.8 - k * 1.2, -2.6), (2.6 - k * 0.5, 0.35, 0.3), Dk, stud=False)
        hy, hz = by + 4.6, -0.2
        K.box((0, hy, hz), (6.0 * hs, 4.6 * hs, 4.8 * hs), C)
        front = hz - 2.4 * hs
        for sd in (-1, 1):  # facial discs + huge eyes
            K.box((sd * 1.45 * hs, hy, front - 0.05), (2.6 * hs, 2.6 * hs, 0.3), B, shape="Cylinder", yaw=90, stud=False)
            K.spike([sd * 2.2 * hs, hy + 2.2 * hs, hz], [sd * 0.4, 1, 0.1], 2.2 * hs, 1.2 * hs, [C, Dk], tiers=2)  # ear tufts
        eyes(K, P, 1.45 * hs, hy, front - 0.25, s=1.25 * hs, glow=P.get("glow_eyes", False))
        K.spike([0, hy - 1.0 * hs, front - 0.1], [0, -0.6, -1], 1.4, 0.9, [c(255, 190, 60), c(230, 150, 40)], tiers=2)
        top = hy + 2.3 * hs
        bird_wings(K, P, [2.6, by + 1.6, -0.2], span=0.85)
        tail_cols = [Dk, C]
        tz = 2.8
        K.seg([0, by - 1.6, tz - 0.4], [0, by - 2.6, tz + 2.0], 2.6, Dk, depth=0.5, n=[0, 1, 0])
        legs_y, leg_x = 1.0, 1.3
        P["_hw"] = 6.0 * hs
        P["_w"] = 5.4
        flank_decor(K, P, 2.7, by, -1.4, 2.0, by + 2.8)
    elif sp == "penguin":
        by = 4.6
        K.box((0, by, 0.4), (5.0, 6.8, 4.6), C)
        K.box((0, by - 0.4, -1.95), (3.8, 5.4, 0.4), B)
        hy, hz = by + 4.8, 0.0
        K.box((0, hy, hz), (5.2 * hs, 4.2 * hs, 4.6 * hs), C)
        front = hz - 2.3 * hs
        K.box((0, hy - 0.5, front - 0.05), (3.8 * hs, 2.6 * hs, 0.3), B, stud=False)
        eyes(K, P, 1.2 * hs, hy + 0.3, front - 0.25, s=1.0 * hs, glow=P.get("glow_eyes", False))
        K.spike([0, hy - 0.8 * hs, front - 0.1], [0, -0.2, -1], 1.6, 1.2, [c(255, 170, 40), c(240, 130, 30)], tiers=2)
        top = hy + 2.1 * hs
        bird_wings(K, P, [2.7, by + 2.0, 0.4], style="flipper")
        legs_y, leg_x = 0.9, 1.2
        P["_hw"] = 5.2 * hs
        P["_w"] = 5.0
        flank_decor(K, P, 2.5, by, -1.0, 2.2, by + 3.4)
        tz = 2.6
    else:  # bird / phoenix / hawk / toucan / bat
        by = 4.6
        K.box((0, by, 0.4), (4.4, 4.4, 5.4), C)
        K.box((0, by + 0.6, 1.8), (4.0, 3.6, 3.6), dark(C, 0.08))  # back
        K.box((0, by - 0.3, -2.45), (3.4, 3.4, 0.4), B)
        for k in range(3):  # chest fluff
            K.spike([(-1 + k) * 1.0, by - 1.6, -2.4], [(-1 + k) * 0.2, -1, -0.3], 1.0, 0.9, [B], tiers=1)
        for sd in (-1, 1):  # feathery thighs
            K.box((sd * 1.2, by - 2.4, 0.4), (1.6, 1.4, 2.0), C)
        hy, hz = by + 3.8, -1.4
        K.box((0, hy, hz), (4.6 * hs, 4.2 * hs, 4.2 * hs), C if sp != "bat" else C)
        front = hz - 2.1 * hs
        eyes(K, P, 1.25 * hs, hy + 0.3, front - 0.2, s=1.0 * hs, glow=P.get("glow_eyes", False), angry=P.get("angry", False))
        if sp == "bat":
            for sd in (-1, 1):
                K.spike([sd * 1.4 * hs, hy + 1.8 * hs, hz], [sd * 0.3, 1, 0], 3.0 * hs, 1.8 * hs, [C, Dk], tiers=3)
                K.spike([sd * 0.6, hy - 1.2 * hs, front - 0.2], [0, -1, 0], 0.8, 0.45, [WHITE], tiers=1)
            K.box((0, hy - 0.5, front - 0.1), (1.0, 0.6, 0.3), PINK, stud=False)
        elif sp == "toucan":
            K.seg([0, hy - 0.2, front + 0.3], [0, hy - 0.6, front - 4.2], 2.0 * hs, A, depth=1.8 * hs, n=[1, 0, 0])
            K.seg([0, hy + 0.05, front - 3.9], [0, hy - 0.5, front - 4.6], 1.0 * hs, BLACK, depth=1.4 * hs, n=[1, 0, 0])
            K.box((0, hy + 0.0, front - 0.05), (3.6 * hs, 2.0 * hs, 0.3), c(255, 240, 120), stud=False)
        else:
            hook = sp in ("hawk",)
            K.spike([0, hy - 0.4, front - 0.1], [0, -0.45 if hook else -0.25, -1], 2.0 * hs, 1.3 * hs, [A, dark(A, 0.2)], tiers=2)
        top = hy + 2.1 * hs
        crest = P.get("crest")
        if crest == "flame":
            flame(K, [0, top - 0.4, hz + 0.6], 1.0 * hs, cols=P.get("flame_cols"))
        elif crest == "feather":
            for k in range(3):
                K.spike([0, top - 0.3, hz + 0.4 + k * 0.7], [0, 0.8, 1 - k * 0.1], (2.6 - k * 0.5) * hs, 1.0 * hs, [A, P["b"]], tiers=2)
        elif crest == "bolt":
            bolt(K, [0.2, top + 2.2, hz + 0.3], 1, 1.0, P["g"], n=[1, 0, 0])
        elif crest == "crystal":
            for k in range(3):
                K.spike([(-1 + k) * 0.7, top - 0.3, hz + 0.6], [(-1 + k) * 0.4, 1, 0.3], (2.8 - abs(k - 1)) * hs, 1.0 * hs, [A, light(A, 0.35)], tiers=2)
        bird_wings(K, P, [2.1, by + 1.4, -0.2], span=P.get("span", 1.0), style="bat" if sp == "bat" else None)
        # tail feathers fanning back
        tz = 3.0
        tcols = P.get("tail_cols", [C, A, B])
        if sp == "phoenix":
            fc = P.get("flame_cols") or [c(255, 90, 20), c(255, 160, 40), c(255, 230, 90)]
            for k in range(5):
                a = math.radians(-30 + k * 15)
                pts = [[0, by + 0.4, tz]]
                for j in range(1, 5):
                    t = j / 4
                    pts.append([math.sin(a) * 4.0 * t, by + 0.4 + math.sin(t * 2.4) * 1.6 - t * 1.4, tz + 7.0 * t * (1 - abs(k - 2) * 0.08)])
                K.chain(pts, lambda t: 1.4 - t * 0.5, [tcols[k % len(tcols)]], depth=lambda t: 0.4)
                K.spike(pts[-1], sub(pts[-1], pts[-2]), 1.8, 1.4, fc, tiers=3)
        for k in range(P.get("tail_n", 5)):
            a = math.radians(-36 + k * 18)
            L = P.get("tail_len", 3.6) * (1.25 - abs(k - 2) * 0.12)
            K.seg([0, by + 0.2, tz], [math.sin(a) * L * 0.6, by + 0.6 + (0.4 if sp != "bat" else -0.6), tz + math.cos(a) * L], 1.2,
                  tcols[k % len(tcols)], depth=0.35, n=[0, 1, 0.2], over=1.0)
        legs_y, leg_x = 1.0, 1.0
        P["_hw"] = 4.6 * hs
        P["_w"] = 4.4
        flank_decor(K, P, 2.2, by, -1.6, 2.4, by + 2.2)
    head_decor(K, P, 0, top, hz, hs) if P.get("theme") not in (None,) and sp != "owl" else None
    if sp in ("penguin", "owl", "bird", "hawk", "toucan", "bat", "phoenix"):
        for sd in (-1, 1):
            K.g = "LegN" if sd < 0 else "LegP"
            x = sd * leg_x
            K.box((x, 1.4, 0.4), (0.7, 2.6, 0.7), P.get("leg_col", c(240, 160, 50)), stud=False)
            for k in (-1, 0, 1):
                K.spike([x + k * 0.4, 0.3, 0.2], [k * 0.3, -0.2, -1], 1.1, 0.4, [P.get("leg_col", c(240, 160, 50))], tiers=1)
            if sp == "penguin":
                K.box((x, 0.3, -0.2), (1.6, 0.5, 2.2), c(255, 160, 40), stud=False)
            K.g = "Body"


# ================================================================ SLIMES / FROGS
def slime(K, P):
    C, B, Dk, A = P["c"], P["b"], P["d"], P["a"]
    layers = [(0.8, 8.0, 7.6), (2.4, 7.6, 7.2), (4.0, 6.8, 6.4), (5.4, 5.4, 5.0), (6.5, 3.6, 3.2)]
    cols = P.get("layer_cols") or [C, C, light(C, 0.08), light(C, 0.15), light(C, 0.22)]
    for (y, wd, dp), col in zip(layers, cols):
        K.box((0, y, 0), (wd, 1.7, dp), col)
    K.box((0, 0.25, 0), (8.6, 0.5, 8.2), dark(C, 0.15), stud=False)
    eyes(K, P, 1.6, 3.6, -3.65, s=1.3, glow=P.get("glow_eyes", False))
    K.box((0, 2.2, -3.75), (1.6, 0.5, 0.3), BLACK, stud=False)
    for sd in (-1, 1):
        K.box((sd * 2.8, 2.6, -3.7), (1.0, 0.5, 0.3), c(255, 150, 170), stud=False)
    sp = P["sp"]
    if sp == "cactus":
        for k in range(12):
            a = k / 12 * math.tau
            K.spike([math.cos(a) * 3.4, 2.4 + (k % 3) * 1.2, math.sin(a) * 3.2], [math.cos(a), 0.3, math.sin(a)], 0.9, 0.3, [c(255, 250, 220)], tiers=1)
        for k in range(5):
            a = k / 5 * math.tau
            K.ball([math.cos(a) * 0.8, 7.6, math.sin(a) * 0.8], 1.1, c(255, 120, 170))
        K.ball([0, 7.8, 0], 0.8, c(255, 230, 90))
        for sd in (-1, 1):  # cactus arms
            K.box((sd * 4.6, 4.0, 0.5), (1.6, 1.4, 1.6), C)
            K.box((sd * 5.0, 5.2, 0.5), (1.4, 2.4, 1.4), C)
    elif sp == "magma":
        rng = K.rng
        for k in range(7):
            a = k / 7 * math.tau
            K.box((math.cos(a) * 3.0, 6.2 + rng.uniform(-0.4, 0.6), math.sin(a) * 2.8), (1.8, 1.4, 1.8), c(70, 50, 45), tilt=rng.uniform(-20, 20), yaw=rng.uniform(0, 90))
        for k in range(6):
            a = k / 6 * math.tau + 0.3
            K.box((math.cos(a) * 3.7, 2.4 + (k % 2), math.sin(a) * 3.5), (0.3, 1.6, 0.3), P["g"], tilt=30 * (1 if k % 2 else -1), yaw=-math.degrees(a), neon=True)
        flame(K, [0, 7.2, 0], 1.0)
    elif sp == "rainbow":
        K.box((0, 8.0, 0), (2.0, 1.0, 2.0), c(255, 255, 255))
        for k in range(5):
            a = k / 5 * math.tau
            K.ball([math.cos(a) * 2.6, 7.4, math.sin(a) * 2.4], 1.0, [c(255, 80, 80), c(255, 200, 60), c(90, 220, 110), c(80, 160, 255), c(200, 100, 255)][k])
    elif sp == "jelly":
        K.box((0, 4.2, 0.4), (3.0, 3.0, 3.0), light(P["a"], 0.1), tilt=20, lean=15)  # a jelly cube floating inside
        K.ball([0, 8.1, 0], 1.6, c(230, 30, 60))  # a cherry on top
        K.seg([0, 8.8, 0], [0.6, 10.0, 0.4], 0.25, c(80, 140, 50), stud=False)
    flank_decor(K, P, 3.85, 3.2, -2.2, 2.2, 7.4) if sp != "rainbow" and P.get("theme") else None


def frog(K, P):
    C, B, Dk, A = P["c"], P["b"], P["d"], P["a"]
    K.box((0, 2.6, 0.8), (6.4, 3.4, 6.4), C)
    K.box((0, 1.1, 0.4), (5.0, 0.8, 5.4), B)
    K.box((0, 4.8, -1.0), (6.0, 3.0, 4.4), C)
    K.box((0, 3.4, -3.25), (5.2, 0.5, 0.3), BLACK, stud=False)  # wide mouth
    n_eyes = 3 if P.get("three_eyes") else 2
    for i in range(n_eyes):
        x = (-2.0 + i * 2.0) if n_eyes == 3 else (-1.8 + i * 3.6)
        K.box((x, 6.8, -1.6), (2.2, 1.8, 2.2), C)
        K.box((x, 6.9, -2.75), (1.4, 1.3, 0.3), BLACK, stud=False)
        K.box((x + 0.3, 7.2, -2.9), (0.5, 0.5, 0.3), WHITE, stud=False)
    for sd in (-1, 1):  # folded legs
        K.box((sd * 3.6, 1.6, 2.4), (1.8, 2.4, 3.6), C, lean=-15)
        K.box((sd * 3.9, 0.4, 0.6), (2.0, 0.8, 2.4), B)
        K.box((sd * 2.4, 0.9, -2.4), (1.4, 1.8, 1.4), C)
        K.box((sd * 2.6, 0.3, -3.2), (1.8, 0.6, 1.6), B)
    rng = K.rng
    for k in range(10):  # spots / warts
        th = rng.uniform(0, math.tau)
        K.ball([math.cos(th) * 3.1, rng.uniform(2.6, 5.8), rng.uniform(-2, 3.6)], rng.uniform(0.7, 1.2), P["spot"], neon=P.get("spot_glow", False))


# ================================================================ SEA CREATURES
def crab(K, P):
    C, B, Dk = P["c"], P["b"], P["d"]
    K.box((0, 3.4, 0), (8.0, 2.8, 5.6), C)
    K.box((0, 4.9, 0), (6.4, 0.8, 4.4), light(C, 0.1))
    K.box((0, 2.2, 0), (6.6, 0.6, 4.6), B)
    for sd in (-1, 1):
        K.seg([sd * 1.4, 4.6, -2.0], [sd * 1.6, 7.0, -2.4], 0.5, C, stud=False)  # eye stalks
        K.box((sd * 1.6, 7.4, -2.4), (1.4, 1.4, 1.4), BLACK, stud=False)
        K.box((sd * 1.6 + 0.3, 7.7, -3.12), (0.45, 0.45, 0.2), WHITE, stud=False)
        for k in range(3):  # legs
            z = -1.2 + k * 1.4
            K.seg([sd * 3.8, 3.2, z], [sd * 5.6, 3.6, z + 0.3], 0.7, C)
            K.seg([sd * 5.6, 3.6, z + 0.3], [sd * 6.2, 0.2, z + 0.5], 0.6, Dk)
        # BIG claws
        K.seg([sd * 3.6, 3.8, -2.4], [sd * 5.0, 4.6, -4.6], 1.2, C)
        K.box((sd * 5.2, 5.2, -5.8), (2.8, 2.2, 2.6), C)
        K.spike([sd * 5.2, 5.6, -7.0], [0, 0.3, -1], 1.6, 1.4, [C, light(C, 0.15)], tiers=2)
        K.spike([sd * 5.2, 4.6, -6.9], [0, -0.4, -1], 1.4, 1.1, [C], tiers=2)
    K.box((0, 2.9, -2.85), (2.0, 0.4, 0.3), BLACK, stud=False)


def axolotl(K, P):
    C, B, Dk, A = P["c"], P["b"], P["d"], P["a"]
    K.box((0, 2.6, 1.2), (4.2, 3.0, 7.0), C)
    K.box((0, 1.0, 1.0), (3.4, 0.4, 5.6), B)
    K.box((0, 3.4, -3.6), (6.6, 4.2, 4.2), C)
    eyes(K, P, 1.8, 3.8, -5.75, s=1.0)
    K.box((0, 2.4, -5.75), (2.8, 0.35, 0.3), BLACK, stud=False)
    for sd in (-1, 1):
        K.box((sd * 2.3, 2.8, -5.7), (0.9, 0.5, 0.3), c(255, 120, 150), stud=False)
        for k in range(3):  # feathery gills
            base = [sd * 3.2, 4.2 + k * 0.9, -3.4]
            d = norm([sd * 1.0, 0.4 + (k - 1) * 0.6, 0.4])
            K.seg(base, add(base, d, 2.8), 0.7, A)
            for j in range(3):
                K.spike(add(base, d, 0.8 + j * 0.8), [d[0] * 0.3, 1, 0.3], 0.7, 0.4, [light(A, 0.2)], tiers=1)
    K.chain([[0, 2.8, 4.6], [0, 3.0, 7.0], [0.6, 3.2, 9.0]], lambda t: 2.2 - t * 0.9, [C])
    K.seg([0, 3.4, 4.8], [0.4, 3.6, 9.4], 0.3, A, depth=2.4, n=[1, 0, 0])  # tail fin
    flank_decor(K, P, 2.1, 2.8, -0.6, 3.6, 4.1)
    for fb, z in (("F", -1.2), ("B", 3.4)):
        for sd in (-1, 1):
            K.g = "Leg" + fb + ("N" if sd < 0 else "P")
            K.box((sd * 2.4, 1.2, z), (1.2, 2.0, 1.2), C)
            K.box((sd * 2.6, 0.3, z - 0.4), (1.6, 0.6, 1.8), B)
            K.g = "Body"


def shark(K, P):
    C, B, Dk, A = P["c"], P["b"], P["d"], P["a"]
    K.box((0, 4.6, 0), (4.4, 4.0, 8.4), C)
    K.box((0, 3.0, -0.4), (3.6, 1.2, 7.4), B)
    K.box((0, 4.6, -5.2), (3.8, 3.4, 2.6), C)
    K.box((0, 3.2, -5.6), (3.0, 1.2, 2.2), B)
    K.box((0, 3.75, -6.55), (2.6, 0.5, 0.3), c(120, 20, 30), stud=False)
    for k in range(5):
        K.spike([-1.0 + k * 0.5, 3.6, -6.6], [0, -1, 0], 0.5, 0.35, [WHITE], tiers=1)
    eyes(K, P, 1.4, 5.2, -6.55, s=0.8, angry=True)
    K.spike([0, 6.4, 0.2], [0, 1, 0.55], 3.6, 2.8, [C, Dk], tiers=3)  # dorsal fin
    for sd in (-1, 1):
        K.seg([sd * 2.2, 3.6, -1.6], [sd * 4.6, 2.2, 0.2], 2.2, C, depth=0.4, n=[0, 1, 0])  # pectoral fins
        for k in range(3):
            K.box((sd * 2.25, 4.8, -3.0 + k * 0.6), (0.3, 1.4, 0.25), Dk, stud=False)  # gills
    K.chain([[0, 4.8, 4.0], [0, 5.0, 6.4], [0, 5.2, 8.2]], lambda t: 2.6 - t * 1.2, [C])
    K.seg([0, 5.2, 8.0], [0, 8.4, 10.0], 1.6, C, depth=0.5, n=[1, 0, 0])
    K.seg([0, 5.2, 8.0], [0, 2.6, 9.8], 1.4, C, depth=0.5, n=[1, 0, 0])
    flank_decor(K, P, 2.2, 4.6, -2.4, 3.0, 6.6)


def octopus(K, P):
    C, B, Dk, A = P["c"], P["b"], P["d"], P["a"]
    K.box((0, 5.8, 0.6), (6.4, 5.6, 6.4), C)
    K.box((0, 8.9, 1.2), (4.8, 1.6, 4.8), light(C, 0.08))
    eyes(K, P, 1.6, 5.4, -2.65, s=1.25, glow=P.get("glow_eyes", False))
    for k in range(8):
        a = k / 8 * math.tau
        pts = []
        for j in range(5):
            t = j / 4
            r = 2.4 + t * 3.0
            pts.append([math.cos(a + t * 0.8) * r, 2.6 - t * 1.8 + (t > 0.7) * (t - 0.7) * 5, math.sin(a + t * 0.8) * r + 0.6])
        K.chain(pts, lambda t: 1.8 - t * 1.0, [C, Dk])
        x, y, z = pts[2]
        K.ball([x, y - 0.6, z], 0.6, P["g"], neon=True)
    for k in range(6):
        th = k / 6 * math.tau
        K.ball([math.cos(th) * 3.2, 6.8, math.sin(th) * 3.2 + 0.6], 0.8, B)


def leviathan(K, P):
    C, B, Dk, A = P["c"], P["b"], P["d"], P["a"]
    pts = []
    for k in range(10):
        t = k / 9
        pts.append([math.sin(t * math.tau * 0.9) * 3.2, 1.8 + math.sin(t * math.pi) * 3.4, 6.0 - t * 9.0])
    K.chain(pts, lambda t: 2.4 + t * 1.2, [C, Dk])
    for p in pts[1:-1]:
        K.spike(add(p, [0, 1.6, 0]), [0, 1, 0.4], 1.6, 1.4, [A, light(A, 0.3)], tiers=2)
        K.box(add(p, [0, -1.3, 0]), (2.0, 0.5, 1.0), B, stud=False)
    hp = add(pts[-1], [0, 2.0, -1.0])
    K.seg(pts[-1], hp, 3.0, C)
    K.box(add(hp, [0, 0.6, -1.4]), (4.4, 3.4, 4.2), C)
    K.box(add(hp, [0, -0.2, -4.0]), (3.2, 2.0, 2.4), C)
    K.box(add(hp, [0, -1.2, -3.6]), (3.0, 0.8, 3.0), Dk, lean=12)
    eyes(K, P, 1.5, hp[1] + 1.2, hp[2] - 3.55, s=0.85, glow=True, angry=True)
    for sd in (-1, 1):
        K.spike(add(hp, [sd * 1.4, 2.0, -0.6]), [sd * 0.3, 0.6, 1], 3.2, 0.9, [A, light(A, 0.3)], tiers=3)
        K.seg(add(hp, [sd * 2.2, 0.6, -1.0]), add(hp, [sd * 4.2, 1.6, 0.6]), 2.0, A, depth=0.3, n=[0, 0.3, 1])  # fin-ears
    tail = pts[0]
    K.seg(tail, add(tail, [0, 2.6, 2.4]), 1.8, A, depth=0.4, n=[1, 0, 0])
    K.seg(tail, add(tail, [0, -1.2, 2.8]), 1.6, A, depth=0.4, n=[1, 0, 0])


def scorpion(K, P):
    C, B, Dk, A = P["c"], P["b"], P["d"], P["a"]
    for k in range(4):
        K.box((0, 2.6, -1.8 + k * 1.7), (5.0 - k * 0.5, 2.2, 1.8), C if k % 2 == 0 else Dk)
    K.box((0, 2.8, -3.6), (4.2, 2.0, 2.4), C)
    eyes(K, P, 0.9, 3.4, -4.85, s=0.6, glow=True, n=2)
    eyes(K, P, 1.8, 3.1, -4.85, s=0.45, glow=True, n=2)
    for sd in (-1, 1):
        for k in range(4):
            z = -2.0 + k * 1.4
            K.seg([sd * 2.4, 2.6, z], [sd * 4.2, 3.4, z + 0.4], 0.6, Dk)
            K.seg([sd * 4.2, 3.4, z + 0.4], [sd * 4.8, 0.2, z + 0.8], 0.5, Dk)
        K.seg([sd * 1.8, 2.6, -4.0], [sd * 3.4, 3.0, -6.0], 0.9, C)
        K.box((sd * 3.6, 3.2, -7.0), (2.0, 1.4, 2.0), C)
        K.spike([sd * 3.4, 3.4, -7.8], [0, 0.2, -1], 1.4, 1.0, [C, A], tiers=2)
        K.spike([sd * 3.9, 3.0, -7.8], [0.2 * sd, -0.2, -1], 1.2, 0.7, [C], tiers=2)
    pts = []
    for k in range(7):
        a = k / 6 * math.pi * 1.05
        pts.append([0, 3.0 + math.sin(a) * 5.2, 5.0 + math.sin(a * 0.5) * 3.0 - (k / 6) ** 2 * 5.6])
    K.chain(pts, lambda t: 1.6 - t * 0.6, [C, Dk])
    K.ball(pts[-1], 1.6, A)
    K.spike(add(pts[-1], [0, -0.2, -0.6]), [0, -0.6, -1], 2.0, 0.6, [P["g"]], tiers=2, neon=True)
    for k in range(4):
        K.box((0, 3.75, -1.8 + k * 1.7), (2.6 - k * 0.3, 0.3, 0.4), P["g"], neon=True)


def titan(K, P):
    """Raid Titan: a hulking armoured stone giant (two walking legs)"""
    C, B, Dk, A = P["c"], P["b"], P["d"], P["a"]
    K.box((0, 8.4, 0), (7.4, 6.0, 5.0), C)
    K.box((0, 6.0, 0), (5.6, 2.0, 4.2), Dk)
    K.box((0, 9.6, -2.6), (5.0, 3.0, 0.5), A, stud=False)  # chest plate
    K.box((0, 9.6, -2.95), (1.6, 1.6, 0.3), P["g"], tilt=45, neon=True)  # the core
    K.box((0, 12.6, -0.6), (4.0, 3.6, 3.8), C)  # head
    K.box((0, 12.6, -2.55), (3.2, 0.9, 0.3), P["g"], neon=True)  # visor glow
    for sd in (-1, 1):
        K.box((sd * 4.8, 10.4, 0), (3.2, 2.6, 3.6), A)  # pauldrons
        K.spike([sd * 5.2, 11.6, 0], [sd * 0.3, 1, 0], 2.2, 1.4, [Dk, A], tiers=2)
        K.box((sd * 5.0, 7.4, -0.2), (2.4, 4.4, 2.6), C)  # arms
        K.box((sd * 5.2, 4.4, -0.6), (3.2, 2.6, 3.2), Dk)  # fists
        for k in range(3):
            K.spike([sd * 5.2 + (k - 1) * 0.9, 4.6, -2.2], [0, 0, -1], 0.8, 0.6, [A], tiers=1)
        K.spike([sd * 1.4, 14.2, -0.6], [sd * 0.6, 1, 0.3], 2.6, 0.9, [A, light(A, 0.3)], tiers=3)  # horns
        K.g = "LegBN" if sd < 0 else "LegBP"
        K.box((sd * 1.8, 3.0, 0), (2.6, 5.0, 2.8), C)
        K.box((sd * 1.8, 0.6, -0.4), (3.0, 1.2, 3.6), Dk)
        K.g = "Body"


def reaper(K, P):
    """Shadow Reaper: a floating hooded cloak with a scythe and glowing eyes"""
    C, B, Dk, A = P["c"], P["b"], P["d"], P["a"]
    for k, (y, w, d) in enumerate(((2.0, 6.0, 5.6), (4.0, 5.2, 4.8), (6.0, 4.6, 4.2), (8.0, 4.2, 3.8))):
        K.box((0, y, 0), (w, 2.2, d), C if k % 2 == 0 else Dk)
    for k in range(8):  # ragged hem
        a = k / 8 * math.tau
        K.spike([math.cos(a) * 2.6, 1.2, math.sin(a) * 2.4], [math.cos(a) * 0.3, -1, math.sin(a) * 0.3], 1.4, 1.2, [Dk], tiers=2)
    K.box((0, 10.6, 0.2), (4.6, 3.8, 4.4), C)  # hood
    K.box((0, 12.4, 0.8), (3.0, 1.2, 3.0), C)
    K.box((0, 10.2, -1.95), (3.2, 2.8, 0.3), c(5, 3, 10), stud=False)  # the void face
    for sd in (-1, 1):
        K.box((sd * 0.8, 10.4, -2.15), (0.8, 0.5, 0.2), P["g"], neon=True, tilt=sd * 12)
        K.box((sd * 3.2, 6.6, -1.0), (1.6, 3.6, 1.6), Dk, tilt=sd * 20)  # sleeves
    # the scythe
    K.seg([3.6, 1.0, -1.6], [3.6, 12.6, -1.6], 0.6, c(60, 45, 40), stud=False)
    K.seg([3.6, 12.4, -1.6], [0.2, 13.2, -3.2], 1.4, c(200, 200, 215), depth=0.25, n=[0, 1, 0.2])
    K.seg([3.6, 12.5, -1.6], [0.4, 13.1, -3.1], 0.25, P["g"], depth=0.3, n=[0, 1, 0.2])
    flank_decor(K, P, 2.6, 5.0, -1.0, 1.6, 9.0)


# ================================================================ THE PET LIST
def P(sp, c1, b, d, a, g, **kw):
    kw.update(sp=sp, c=c1, b=b, d=d, a=a, g=g)
    return kw


GOLD = c(255, 210, 70)
PETS = {
    # ---- Meadow (no glow details, as the owner asked)
    "Pet_Puppy": P("dog", c(205, 150, 95), c(250, 230, 200), c(150, 95, 55), GOLD, c(255, 255, 255)),
    "Pet_Kitty": P("cat", c(255, 165, 80), c(255, 240, 220), c(220, 120, 50), GOLD, c(255, 255, 255), stripes=True),
    "Pet_Bunny": P("bunny", c(245, 245, 250), c(255, 210, 225), c(220, 220, 230), GOLD, c(255, 255, 255), lh=2.2),
    "Pet_SunnyFox": P("fox", c(255, 200, 50), c(255, 250, 230), c(230, 150, 30), GOLD, c(255, 230, 90), mask=True, theme="sun", chest_fluff=True),
    "Pet_RainbowSlime": P("rainbow", c(255, 90, 200), c(255, 255, 255), c(200, 60, 160), GOLD, c(255, 255, 255),
                          layer_cols=[c(255, 80, 80), c(255, 170, 50), c(255, 230, 70), c(90, 220, 110), c(90, 160, 255)]),
    # ---- Desert (sand)
    "Pet_SandBunny": P("bunny", c(230, 200, 150), c(255, 240, 215), c(190, 150, 100), GOLD, c(255, 180, 60), lh=2.2, theme="sand"),
    "Pet_CactusSlime": P("cactus", c(90, 170, 80), c(255, 240, 220), c(60, 120, 55), GOLD, c(255, 180, 60), theme="sand"),
    "Pet_DesertFox": P("fox", c(225, 160, 90), c(255, 235, 200), c(170, 105, 55), GOLD, c(255, 180, 60), mask=True, hw=1.1,
                       ears="big_pointy", theme="sand", chest_fluff=True),
    "Pet_SunHawk": P("hawk", c(200, 120, 50), c(255, 235, 190), c(140, 80, 35), c(255, 200, 60), c(255, 190, 60), crest="feather",
                     feathers=[c(200, 120, 50), c(170, 95, 40), c(255, 215, 90)], feather_tip=c(255, 215, 90), theme="sand",
                     tail_cols=[c(170, 95, 40), c(255, 215, 90)]),
    # ---- Frozen (frost)
    "Pet_Penguin": P("penguin", c(40, 45, 60), c(245, 245, 250), c(30, 30, 40), GOLD, c(120, 230, 255), theme="frost"),
    "Pet_FrostOwl": P("owl", c(200, 225, 245), c(245, 250, 255), c(120, 170, 230), GOLD, c(120, 230, 255),
                      feathers=[c(200, 225, 245), c(160, 200, 240)], feather_tip=c(245, 250, 255), theme="frost"),
    "Pet_IceWolf": P("wolf", c(190, 220, 245), c(245, 250, 255), c(120, 160, 210), GOLD, c(120, 230, 255), mask=True, theme="frost",
                     chest_fluff=True, back_spikes=c(180, 230, 255)),
    "Pet_PolarBear": P("bear", c(245, 248, 255), c(255, 255, 255), c(200, 210, 225), GOLD, c(120, 230, 255), w=1.25, lt=1.3, theme="frost"),
    # ---- Storm (lightning)
    "Pet_StormPup": P("dog", c(110, 120, 150), c(220, 225, 240), c(70, 75, 100), GOLD, c(255, 235, 80), theme="storm"),
    "Pet_RainOwl": P("owl", c(110, 130, 170), c(220, 230, 245), c(70, 85, 120), GOLD, c(120, 200, 255),
                     feathers=[c(110, 130, 170), c(90, 105, 145)], feather_tip=c(200, 215, 240), theme="storm"),
    "Pet_StormWolf": P("wolf", c(90, 100, 130), c(200, 210, 230), c(55, 60, 85), GOLD, c(255, 235, 80), mask=True, theme="storm",
                       chest_fluff=True, angry=True),
    "Pet_Thunderbird": P("bird", c(255, 225, 60), c(255, 250, 200), c(60, 120, 255), c(60, 120, 255), c(120, 220, 255),
                         crest="bolt", feathers=[c(255, 225, 60), c(60, 120, 255)], feather_tip=c(60, 120, 255), theme="storm",
                         span=1.25, tail_cols=[c(60, 120, 255), c(255, 225, 60)]),
    # ---- Volcano (lava)
    "Pet_MagmaSlime": P("magma", c(255, 100, 30), c(255, 220, 80), c(200, 60, 20), GOLD, c(255, 160, 40), theme="fire",
                        layer_cols=[c(200, 50, 20), c(240, 80, 25), c(255, 110, 30), c(255, 150, 40), c(255, 200, 70)]),
    "Pet_FireFox": P("fox", c(230, 60, 30), c(255, 200, 90), c(150, 30, 20), GOLD, c(255, 160, 40), mask=True, theme="fire",
                     tails=2, tip=c(255, 200, 60), chest_fluff=True),
    "Pet_LavaBear": P("bear", c(60, 40, 40), c(110, 70, 60), c(40, 28, 28), GOLD, c(255, 130, 30), w=1.25, lt=1.3, theme="lava",
                      paw=c(90, 60, 55), back_spikes=c(80, 55, 50)),
    "Pet_Phoenix": P("phoenix", c(255, 90, 30), c(255, 220, 60), c(200, 50, 20), c(255, 200, 60), c(255, 170, 40), crest="flame",
                     feathers=[c(255, 90, 30), c(255, 150, 40), c(255, 220, 60)], feather_tip=c(255, 240, 120), theme="fire",
                     tail_cols=[c(255, 90, 30), c(255, 200, 60)], tail_len=5.0, span=1.25),
    # ---- Cosmic
    "Pet_StarBunny": P("bunny", c(120, 80, 220), c(255, 240, 140), c(80, 50, 160), GOLD, c(255, 240, 140), lh=2.2, theme="star"),
    "Pet_MoonCat": P("cat", c(60, 60, 110), c(220, 230, 255), c(40, 40, 80), GOLD, c(220, 230, 255), theme="moon"),
    "Pet_GalaxyUnicorn": P("unicorn", c(150, 90, 255), c(200, 170, 255), c(100, 60, 200), GOLD, c(110, 230, 255), lh=3.6, theme="galaxy",
                           wings=True, feathers=[c(150, 90, 255), c(110, 230, 255)], feather_tip=c(255, 255, 255),
                           mane=[c(110, 230, 255), c(255, 120, 220), c(255, 255, 255)], hs=0.9),
    "Pet_NebulaPhoenix": P("phoenix", c(255, 80, 200), c(100, 180, 255), c(180, 50, 150), c(255, 220, 90), c(150, 200, 255),
                           crest="flame", flame_cols=[c(255, 80, 200), c(150, 120, 255), c(100, 200, 255)],
                           feathers=[c(255, 80, 200), c(150, 120, 255), c(100, 180, 255)], feather_tip=c(255, 255, 255),
                           theme="nebula", tail_cols=[c(255, 80, 200), c(100, 180, 255)], tail_len=5.0, span=1.25),
    # ---- Jungle
    "Pet_PoisonFrog": P("frog", c(60, 200, 70), c(255, 240, 150), c(30, 140, 50), GOLD, c(140, 255, 90), spot=c(255, 220, 40)),
    "Pet_VineMonkey": P("monkey", c(120, 80, 50), c(230, 190, 150), c(90, 60, 40), GOLD, c(140, 255, 90), theme="jungle", hw=1.05),
    "Pet_Toucan": P("toucan", c(30, 30, 40), c(255, 240, 140), c(20, 20, 26), c(255, 150, 30), c(140, 255, 90),
                    feathers=[c(30, 30, 40), c(50, 50, 60)], feather_tip=c(255, 240, 140), theme="jungle", tail_cols=[c(30, 30, 40)]),
    "Pet_ShadowJaguar": P("cat", c(40, 36, 30), c(90, 80, 60), c(25, 22, 18), GOLD, c(230, 190, 60), spots=c(230, 190, 60),
                          spots_glow=True, angry=True, glow_eyes=True, len=1.15, theme=None, pattern="none"),
    # ---- Abyss (sea)
    "Pet_SnapCrab": P("crab", c(230, 80, 60), c(255, 200, 170), c(170, 50, 40), GOLD, c(90, 230, 255)),
    "Pet_IceSeal": P("seal", c(150, 170, 190), c(240, 245, 255), c(110, 125, 145), GOLD, c(90, 230, 255)),
    "Pet_Axolotl": P("axolotl", c(255, 160, 200), c(255, 225, 235), c(230, 120, 170), c(255, 90, 150), c(90, 230, 255), theme=None),
    "Pet_ReefShark": P("shark", c(70, 110, 150), c(230, 240, 250), c(50, 80, 115), GOLD, c(90, 230, 255), theme=None),
    "Pet_DeepOctopus": P("octopus", c(150, 60, 200), c(255, 130, 220), c(110, 40, 150), GOLD, c(90, 230, 255)),
    "Pet_Leviathan": P("leviathan", c(20, 60, 120), c(60, 230, 255), c(14, 40, 85), c(60, 230, 255), c(60, 230, 255)),
    # ---- Wasteland (radiation)
    "Pet_RadRat": P("rat", c(130, 130, 120), c(200, 200, 185), c(90, 90, 85), GOLD, c(160, 255, 70), theme="rad", lh=2.0,
                    tail_col=c(230, 150, 160), n_eyes=3, glow_eyes=True),
    "Pet_MutantToad": P("frog", c(120, 170, 60), c(210, 220, 140), c(80, 120, 40), GOLD, c(160, 255, 70), spot=c(160, 255, 70),
                        spot_glow=True, three_eyes=True),
    "Pet_ScrapHound": P("hound", c(150, 90, 50), c(200, 170, 130), c(110, 65, 35), GOLD, c(160, 255, 70), plates=True,
                        leg_style="mech", theme="scrap", angry=True, ears="pointy"),
    "Pet_GlowScorpion": P("scorpion", c(60, 80, 40), c(120, 140, 80), c(40, 55, 28), c(170, 255, 60), c(170, 255, 60)),
    "Pet_RaidTitan": P("titan", c(120, 110, 100), c(170, 160, 150), c(80, 72, 66), c(255, 160, 40), c(255, 160, 40)),
    # ---- Shadow
    "Pet_ShadeBat": P("bat", c(50, 30, 70), c(120, 90, 150), c(30, 18, 45), GOLD, c(190, 90, 255), mem=c(80, 40, 110),
                      glow_eyes=True, theme="shadow", tail_n=0),
    "Pet_PhantomFox": P("fox", c(120, 80, 200), c(230, 200, 255), c(80, 50, 150), GOLD, c(200, 150, 255), mask=True, tails=3,
                        tip=c(230, 200, 255), tip_glow=True, glow_eyes=True, theme="phantom"),
    "Pet_NightmareWolf": P("wolf", c(24, 20, 30), c(60, 50, 70), c(14, 12, 18), c(255, 50, 60), c(255, 50, 60), mask=True,
                           glow_eyes=True, angry=True, fangs=True, theme="nightmare", back_spikes=c(60, 20, 30), chest_fluff=True),
    "Pet_ShadowReaper": P("cat", c(30, 22, 44), c(60, 44, 86), c(16, 12, 26), c(200, 200, 215), c(160, 60, 255), theme="reaper",
                          glow_eyes=True, angry=True, hood=True, scythe_tail=True, pattern="none", len=1.1),
    # ---- Candy
    "Pet_GummyBear": P("bear", c(255, 90, 120), c(255, 170, 190), c(220, 60, 90), GOLD, c(255, 120, 220), theme="candy", w=1.15, lt=1.2),
    "Pet_JellySlime": P("jelly", c(120, 255, 160), c(255, 255, 140), c(80, 210, 120), c(255, 255, 140), c(255, 120, 220), theme="candy"),
    "Pet_CandyFox": P("fox", c(255, 130, 200), c(255, 255, 255), c(230, 90, 160), GOLD, c(255, 120, 220), mask=True, theme="candy",
                      tip=c(255, 255, 255), chest_fluff=True),
    "Pet_SprinkleUnicorn": P("unicorn", c(255, 240, 250), c(255, 220, 240), c(255, 170, 210), GOLD, c(255, 120, 220), lh=3.6,
                             theme="candy", wings=True, feathers=[c(255, 240, 250), c(255, 170, 210)], feather_tip=c(130, 220, 255),
                             mane=[c(255, 120, 200), c(130, 220, 255), c(255, 230, 90)], hs=0.9,
                             horn_cols=[c(255, 255, 255), c(255, 80, 120)]),
    # ---- Crystal
    "Pet_CrystalPenguin": P("penguin", c(120, 200, 255), c(235, 250, 255), c(80, 150, 220), c(190, 120, 255), c(140, 255, 255), theme="crystal"),
    "Pet_GemOwl": P("owl", c(150, 90, 255), c(220, 200, 255), c(100, 60, 200), c(120, 230, 255), c(140, 255, 255),
                    feathers=[c(150, 90, 255), c(120, 230, 255)], feather_tip=c(220, 200, 255), theme="gem"),
    "Pet_DiamondWolf": P("wolf", c(190, 240, 255), c(240, 250, 255), c(90, 170, 255), c(120, 200, 255), c(140, 255, 255), mask=True,
                         theme="diamond", back_spikes=c(140, 220, 255), chest_fluff=True),
    "Pet_PrismPhoenix": P("phoenix", c(130, 255, 240), c(255, 140, 255), c(80, 200, 200), c(255, 140, 255), c(140, 255, 255),
                          crest="crystal", feathers=[c(130, 255, 240), c(255, 140, 255), c(255, 255, 150)], feather_tip=c(255, 255, 255),
                          theme="crystal", tail_cols=[c(130, 255, 240), c(255, 140, 255)], tail_len=5.0, span=1.25),
    # ---- the glitch / secret mythics (meadow-style: no stage glow)
    "Pet_GlitchCat": P("cat", c(20, 20, 30), c(50, 50, 60), c(10, 10, 16), GOLD, c(0, 255, 140), theme="glitch", glow_eyes=True, pattern="none"),
    "Pet_SecretUnicorn": P("unicorn", c(40, 30, 60), c(70, 60, 100), c(25, 18, 40), GOLD, c(0, 255, 200), lh=3.6, theme="glitch",
                           wings=True, feathers=[c(40, 30, 60), c(0, 255, 200)], feather_tip=c(0, 255, 200),
                           mane=[c(0, 255, 200), c(40, 30, 60)], hs=0.9, horn_cols=[c(0, 255, 200), c(200, 255, 240)], glow_eyes=True),
    # ---- Thunderstorm event
    "Pet_ThunderPup": P("dog", c(80, 90, 130), c(200, 205, 230), c(50, 55, 85), GOLD, c(255, 230, 70), theme="volt"),
    "Pet_StaticKitty": P("cat", c(200, 210, 230), c(240, 245, 255), c(140, 150, 180), GOLD, c(90, 160, 255), theme="static"),
    "Pet_CloudBunny": P("bunny", c(235, 240, 250), c(255, 255, 255), c(150, 170, 220), GOLD, c(150, 200, 255), lh=2.2, theme="storm"),
    "Pet_VoltWolf": P("wolf", c(50, 60, 100), c(120, 130, 170), c(30, 36, 64), GOLD, c(255, 240, 90), mask=True, theme="volt",
                      angry=True, glow_eyes=True, back_spikes=c(255, 240, 90), chest_fluff=True),
}
NO_GLOW = {"Pet_Puppy", "Pet_Kitty", "Pet_Bunny", "Pet_SunnyFox", "Pet_RainbowSlime"}  # meadow stays as is


def seal(K, P):
    C, B, Dk = P["c"], P["b"], P["d"]
    K.box((0, 2.4, 1.0), (5.0, 3.6, 8.0), C)
    K.box((0, 0.9, 0.8), (4.0, 0.6, 6.6), B)
    K.box((0, 4.4, -3.4), (5.0, 4.4, 4.2), C)
    eyes(K, P, 1.4, 4.9, -5.55, s=1.2)
    K.box((0, 3.4, -5.6), (2.6, 1.6, 0.6), B)
    K.box((0, 3.9, -5.95), (1.0, 0.6, 0.3), BLACK, stud=False)
    for sd in (-1, 1):
        for k in range(3):
            K.seg([sd * 0.9, 3.4 - k * 0.3, -5.9], [sd * 3.0, 3.6 - k * 0.6, -6.1], 0.15, c(240, 240, 240), stud=False)
        K.seg([sd * 2.4, 1.6, -1.6], [sd * 4.2, 0.4, -0.6], 1.6, Dk, depth=0.5, n=[0, 1, 0])  # flippers
    for sd in (-1, 1):
        K.seg([0, 1.8, 4.8], [sd * 2.0, 1.0, 7.0], 1.8, Dk, depth=0.5, n=[0, 1, 0])
    for k in range(4):
        th = k * 1.4
        K.ball([math.cos(th) * 2.6, 3.2, -1 + k * 1.6], 0.6, Dk)
    flank_decor(K, P, 2.5, 2.4, -1.4, 3.6, 4.2)


BUILDERS = {"dog": quad, "cat": quad, "fox": quad, "wolf": quad, "bear": quad, "bunny": quad, "rat": quad, "unicorn": quad,
            "monkey": quad, "hound": quad, "owl": bird, "penguin": bird, "bird": bird, "hawk": bird, "phoenix": bird,
            "toucan": bird, "bat": bird, "cactus": slime, "magma": slime, "rainbow": slime, "jelly": slime, "frog": frog,
            "crab": crab, "axolotl": axolotl, "shark": shark, "octopus": octopus, "leviathan": leviathan,
            "scorpion": scorpion, "titan": titan, "reaper": reaper, "seal": seal}


def build_one(key, Pd):
    K = Kit(hash(key) & 0xFFFF)
    Pd = dict(Pd)
    BUILDERS[Pd["sp"]](K, Pd)
    if Pd.get("stripes"):  # tabby stripes on the back
        pass
    if key in NO_GLOW:
        K.parts = [p for p in K.parts if p["g"] != "Glow"]
    stud_glow(K)
    return {"glow": Pd["g"], "parts": K.parts}


if __name__ == "__main__":
    out = sys.argv[1]
    only = sys.argv[2:] or list(PETS)
    os.makedirs(out, exist_ok=True)
    kit = {k: build_one(k, PETS[k]) for k in only}
    json.dump(kit, open(os.path.join(out, "pets_kit.json"), "w"))
    for k, v in kit.items():
        gs = {}
        for p in v["parts"]:
            gs[p["g"]] = gs.get(p["g"], 0) + 1
        print(k, len(v["parts"]), gs)
