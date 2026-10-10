"""Guardian creatures, built from studded blocks in their disaster's theme (baked with blender_parts_bake.py).
python tools/guardian_models.py <out_dir>
Writes <out_dir>/guardians_kit.json (parts dumps, one per stage) and guardians_faces.json (where the
separate face goes: y, front z, width, eye colour, eye count). Roblox axes, studs, ground y = 0,
front = -Z (the apply step turns them to face +Z like the old templates).
  Meadow  = mossy boulder golem (made of messy rocks)
  Desert  = scorpion with a sand tornado spiralling round its tail
  Frozen  = yeti in a swirl of blizzard snow and ice shards
  Volcano = boxy fire T-rex: open fiery mouth, fire fins down its back, meteors circling (scary boss)
  Storm   = floating thundercloud colossus, lightning arms striking down (scary boss)
  Cosmic  = floating void horror: fanged maw, tentacles, black-hole rings (scary boss, ~25% bigger)
"""
import json
import math
import os
import random
import sys


def c(r, g, b):
    return [r / 255, g / 255, b / 255]


def rot(tilt=0.0, lean=0.0, yaw=0.0):
    a, l, y = math.radians(tilt), math.radians(lean), math.radians(yaw)
    Rz = [[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1]]
    Rx = [[1, 0, 0], [0, math.cos(l), -math.sin(l)], [0, math.sin(l), math.cos(l)]]
    Ry = [[math.cos(y), 0, math.sin(y)], [0, 1, 0], [-math.sin(y), 0, math.cos(y)]]

    def mm(A, B):
        return [[sum(A[i][k] * B[k][j] for k in range(3)) for j in range(3)] for i in range(3)]

    R = mm(Ry, mm(Rx, Rz))
    return [R[i][j] for i in range(3) for j in range(3)]


def build():
    rng = random.Random(5)
    P, F = {}, {}

    def kit(stage):
        parts = P.setdefault(stage, [])

        def box(pos, size, col, stud=True, tilt=0, lean=0, yaw=0, shape="Block"):
            parts.append({"n": "p", "shape": shape, "size": list(size), "cf": [*pos, *rot(tilt, lean, yaw)],
                          "col": col, "tr": 0, "mat": "SmoothPlastic", "stud": stud and shape in ("Block", "Rounded", "Ellipsoid"),
                          "tile": 1, "live": []})

        def ring(cx, cy, cz, r, n, size, cols, phase=0.0, stud=False, tiltj=0):
            for i in range(n):
                a = phase + i * 2 * math.pi / n
                box((cx + math.cos(a) * r, cy, cz + math.sin(a) * r), size, cols[i % len(cols)], stud,
                    tilt=rng.uniform(-tiltj, tiltj), yaw=-math.degrees(a) + 90)
        return box, ring

    # ------------------------------------------------------------------ MEADOW: boulder golem
    box, ring = kit("Meadow")
    G1, G2, G3, MO, MO2 = c(126, 128, 138), c(104, 106, 116), c(148, 150, 160), c(96, 190, 60), c(120, 210, 70)
    box((-3, 2, 0), (3.4, 4, 3.4), G2, yaw=10)
    box((3, 2, 0), (3.2, 4, 3.6), G1, yaw=-12)
    box((0, 7.5, 0.3), (8.5, 6, 6.5), G1, yaw=5)
    box((-2.8, 9.6, -1.2), (4, 3.5, 3.5), G3, yaw=25, tilt=8)
    box((2.6, 6.2, -2), (3.6, 3, 3), G2, yaw=-20, tilt=-10)
    box((1, 10.2, 2.2), (4.5, 3.2, 3.6), G2, yaw=40)
    box((-1.5, 5.2, 2.6), (3, 2.6, 2.6), G3, yaw=-30)
    for s in (-1, 1):
        box((s * 5.6, 10, 0.3), (3.8, 3.6, 3.8), G3, yaw=s * 20, tilt=-s * 12)
        box((s * 5.6, 11.9, 0.3), (3.2, 0.5, 3.2), MO)
        box((s * 6.4, 6.4, 0), (2.8, 4.4, 2.8), G1, tilt=s * 8)
        box((s * 6.8, 3, -0.5), (4, 3.6, 4), G2, yaw=s * 15)
        box((s * 7.4, 4.6, -1.2), (2, 1.8, 2), G3, yaw=s * 40)
    box((0, 13.2, -0.8), (5, 3.6, 4.4), G3, yaw=-6)
    box((0, 15.15, -0.6), (4.4, 0.5, 4), MO)
    for x, z, h in ((-1.4, -1.2, 1.2), (0.3, 0.6, 1.6), (1.5, -0.9, 1.0), (-0.4, 1.4, 1.1)):
        box((x, 15.4 + h / 2, z), (0.6, h, 0.6), MO2, False)
    F["Meadow"] = {"y": 13.1, "z": -3.05, "w": 4.2, "eye": c(170, 255, 90), "eyes": 2}

    # ------------------------------------------------------------------ DESERT: sand-tornado scorpion
    box, ring = kit("Desert")
    SA, SB, BR, ST, DU = c(214, 176, 108), c(188, 148, 86), c(120, 82, 56), c(200, 60, 40), c(236, 210, 150)
    box((0, 3, 0), (6, 3, 5), SA)
    box((0, 3.2, 3.6), (5, 2.8, 3), SB)
    box((0, 3.6, 6), (4, 2.6, 2.6), SA)
    box((0, 3.4, -3.6), (5, 3, 3), SB)
    for s in (-1, 1):
        for z in (-1.5, 0.6, 2.7):
            box((s * 4.2, 1.7, z), (3.6, 0.9, 0.9), BR, tilt=-s * 28)
            box((s * 5.8, 0.6, z), (0.9, 1.4, 0.9), BR)
        box((s * 3.4, 3, -5.6), (1.6, 1.6, 3.2), SA, yaw=s * 20)
        box((s * 4.6, 3.3, -8.1), (2.8, 2.2, 2.6), SB)
        box((s * 4.0, 3.3, -9.8), (0.8, 1.3, 1.6), BR)
        box((s * 5.3, 3.3, -9.8), (0.8, 1.3, 1.6), BR)
    for i, (y, z, lean, sz) in enumerate(((5, 7.6, -20, 2.4), (7.4, 8.2, 10, 2.2), (9.6, 7.4, 40, 2.0),
                                          (10.9, 5.6, 70, 1.8))):
        box((0, y, z), (sz, 2.5, sz), SA if i % 2 == 0 else SB, lean=lean)
    box((0, 10.2, 3.9), (1.2, 2.6, 1.2), ST, lean=150)
    # the sand tornado: rings spiralling up round the tail, widening as they rise
    for k in range(7):
        y = 3.5 + k * 1.35
        ring(0, y, 7.2, 2.4 + k * 0.38, 9, (1.2, 0.45, 0.7), [DU, SA, SB], phase=k * 0.6)
    F["Desert"] = {"y": 3.75, "z": -5.15, "w": 3.6, "eye": c(255, 140, 40), "eyes": 2}

    # ------------------------------------------------------------------ FROZEN: blizzard yeti
    box, ring = kit("Frozen")
    W, W2, IB, FB, I1, I2 = c(240, 244, 252), c(220, 228, 242), c(150, 170, 200), c(160, 205, 235), c(150, 214, 255), c(110, 186, 245)
    for s in (-1, 1):
        box((s * 2.6, 2.4, 0), (3.4, 4.8, 3.4), W)
        box((s * 2.6, 0.6, -0.8), (3.8, 1.2, 4.6), IB)
        box((s * 4.8, 10.2, -1), (1.6, 2.8, 1.6), W2, tilt=s * 30)
        box((s * 6, 8.2, 0), (3, 7, 3), W)
        box((s * 6.3, 3.8, -0.3), (3.6, 2.6, 3.6), IB)
        for dz in (-1.2, 0, 1.2):
            box((s * 6.3, 2.2, dz - 0.6), (0.6, 1.0, 0.6), W, False)
        box((s * 3.4, 17.6, -0.4), (1.2, 2.8, 1.2), I1, tilt=-s * 30)
    box((0, 9, 0.4), (9, 8, 7), W)
    box((0, 8.6, -3.05), (5.5, 5, 0.2), FB, False)
    box((0, 15, -0.4), (6, 4.6, 5.4), W)
    box((0, 14.6, -3.15), (4.6, 3.4, 0.25), FB, False)
    box((0, 17.6, 0.4), (5, 1.2, 4), W2)
    # the blizzard: snow + ice shards swirling round it
    for k in range(4):
        ring(0, 5 + k * 3.2, 0.4, 7.4 + (k % 2) * 0.8, 10, (0.9, 0.9, 0.9), [W, W2], phase=k * 0.9, tiltj=30)
        ring(0, 6.5 + k * 3.2, 0.4, 8.6, 5, (0.5, 1.8, 0.5), [I1, I2], phase=k * 1.3 + 0.3, tiltj=40)
    F["Frozen"] = {"y": 14.7, "z": -3.3, "w": 4.2, "eye": c(120, 225, 255), "eyes": 2}

    # ------------------------------------------------------------------ VOLCANO: boxy fire T-rex + meteors
    box, ring = kit("Volcano")
    SK1, SK2, BL, OR, YE, CH, TH = c(150, 44, 32), c(110, 32, 26), c(205, 120, 70), c(255, 110, 30), c(255, 215, 80), c(46, 34, 32), c(245, 238, 220)
    # two big legs: thigh, shin, foot with claws
    for s in (-1, 1):
        box((s * 2.6, 7.2, 1.2), (3.4, 4.4, 4.4), SK1)
        box((s * 2.8, 3.6, 2.0), (2.4, 4, 2.6), SK2, lean=12)
        box((s * 2.8, 0.7, 0.8), (3.0, 1.4, 4.2), SK1)
        for dx in (-0.9, 0, 0.9):
            box((s * 2.8 + dx, 0.4, -1.65), (0.5, 0.6, 0.9), CH, False)
    # body leaning forward, lighter belly, lava cracks
    box((0, 10, 1), (6.4, 5.6, 8.2), SK1, lean=-10)
    box((0, 9.0, -1.8), (4.8, 3.6, 2.2), BL, False, lean=-10)
    for s in (-1, 1):
        box((s * 3.25, 10.5, 0.4), (0.2, 2.6, 0.5), OR, False, tilt=s * 15)
        box((s * 3.25, 9.4, 2.8), (0.2, 0.5, 2.4), OR, False)
        # tiny T-rex arms
        box((s * 2.6, 9.6, -3.2), (0.9, 2.2, 0.9), SK2, lean=40)
        box((s * 2.6, 8.6, -4.2), (0.8, 0.8, 1.0), CH, False)
    # neck + big boxy head with an OPEN mouth full of teeth and fire inside
    box((0, 13.2, -2.6), (4.2, 3.4, 3.6), SK1, lean=-25)
    box((0, 15.6, -5.6), (5.2, 3.0, 6.4), SK2)                  # top of the head / upper jaw
    box((0, 15.05, -5.9), (4.6, 0.5, 5.6), CH, False)            # roof of the mouth
    box((0, 12.7, -5.2), (4.6, 1.4, 5.6), SK1, lean=-14)         # lower jaw, dropped open
    box((0, 13.5, -5.2), (3.8, 0.4, 4.6), OR, False, lean=-14)   # fire glowing in the mouth
    box((0, 13.9, -4.6), (2.4, 0.9, 3.0), YE, False, lean=-14)
    for x in (-1.8, -0.9, 0, 0.9, 1.8):
        box((x, 14.55, -8.4), (0.45, 0.8, 0.45), TH, False)      # top teeth
        box((x + 0.45, 13.75, -7.8), (0.4, 0.7, 0.4), TH, False, lean=-14)  # bottom teeth
    for s in (-1, 1):
        box((s * 2.0, 16.6, -3.6), (1.2, 1.0, 1.6), SK2)        # brow ridges
        box((s * 1.2, 17.3, -2.4), (0.8, 1.6, 0.8), CH, lean=35) # little horns
        box((s * 1.2, 18.0, -1.6), (0.5, 0.5, 0.5), OR, False)
    # fire fins down the back and tail (sharp plates leaning back, yellow heart)
    lb = math.tan(math.radians(28))
    for z, y, h in ((-2.4, 15, 1.8), (-0.4, 13.4, 2.6), (1.8, 13.2, 3.0), (4.0, 12.6, 2.6), (6.4, 11.0, 2.2), (8.8, 9.4, 1.8), (11.2, 7.8, 1.4)):
        box((0, y + h / 2, z + h / 2 * lb), (0.45, h, 2.0), OR, False, lean=-28)
        box((0, y + h * 0.32, z + h * 0.32 * lb - 0.2), (0.5, h * 0.6, 1.1), YE, False, lean=-28)
    # thick tail sweeping back and down
    box((0, 10.2, 6.4), (4.6, 4.0, 4.6), SK1, lean=18)
    box((0, 8.6, 9.6), (3.4, 3.0, 4.2), SK2, lean=22)
    box((0, 7.0, 12.4), (2.4, 2.2, 3.8), SK1, lean=26)
    box((0, 5.6, 14.8), (1.5, 1.5, 3.2), SK2, lean=30)
    box((0, 4.6, 16.6), (1.2, 1.6, 1.2), OR, False, lean=30)
    # meteors circling above
    for a, y, r in ((40, 20, 8), (200, 21.5, 9)):
        x, z = math.cos(math.radians(a)) * r, math.sin(math.radians(a)) * r
        box((x, y, z), (2.4, 2.4, 2.4), CH, yaw=a, tilt=20)
        box((x, y, z), (2.7, 1.2, 1.2), OR, False, yaw=a)
        tx, tz = math.cos(math.radians(a - 25)) * r, math.sin(math.radians(a - 25)) * r
        box(((x + tx) / 2, y + 0.4, (z + tz) / 2), (1.4, 1.4, 3.4), YE, False, yaw=-(a - 12) + 90)
    F["Volcano"] = {"y": 16.0, "z": -8.85, "w": 3.6, "eye": c(255, 190, 40), "eyes": 2}

    # ------------------------------------------------------------------ STORM: floating thundercloud colossus
    box, ring = kit("Storm")
    DK, GR, GR2, YE, YE2 = c(55, 58, 70), c(96, 100, 112), c(120, 124, 136), c(255, 230, 60), c(255, 250, 170)

    def bolt(x, y, z, n, seg, col, down=True, sway=1):
        # a jagged bolt: n short bars, alternately leaning, climbing up (or striking down)
        px, py = x, y
        sgn = -1 if down else 1
        for i in range(n):
            lean = 35 if i % 2 == 0 else -35
            dx = (0.6 if i % 2 == 0 else -0.6) * sway
            box((px + dx / 2, py + sgn * seg / 2, z), (0.75, seg, 0.75), col, False, tilt=-lean * sway)
            px, py = px + dx, py + sgn * seg * 0.85

    box((0, 12, 0), (12, 6, 8), GR)
    box((-5, 14, 0.5), (5, 5, 6), GR2)
    box((5, 14.5, 0), (5.5, 5.5, 6), GR2)
    box((0, 16.2, 0.5), (6, 4, 6), GR2)
    box((-6.8, 11, 1), (4, 3.5, 5), GR)
    box((6.8, 11, 1), (4, 3.5, 5), GR)
    box((0, 9.4, 0), (11, 1.2, 7), DK)
    for x, n, sway in ((-4.5, 4, 1), (4.5, 4, -1), (0, 5, 1), (-8, 3, -1), (8, 3, 1)):
        bolt(x, 9, -0.5 + abs(x) * 0.1, n, 2.1, YE)
    for x, sway in ((-3, 1), (2.5, -1)):
        bolt(x, 18.2, 0.5, 2, 1.6, YE2, down=False, sway=sway)
    F["Storm"] = {"y": 12.9, "z": -4.3, "w": 5.6, "eye": c(255, 245, 90), "eyes": 2}

    # ------------------------------------------------------------------ COSMIC: floating void horror (bigger)
    box, ring = kit("Cosmic")
    DKv, P1, P2, CY, PK, VO, FG = c(40, 28, 64), c(150, 80, 230), c(110, 56, 200), c(80, 230, 255), c(255, 110, 220), c(14, 8, 26), c(235, 225, 255)
    # tentacles hanging below, curling outward
    for i in range(6):
        a = math.radians(i * 60 + 30)
        for k, (r, y, sz) in enumerate(((3, 6.6, 1.8), (4.4, 4.4, 1.5), (5.8, 2.4, 1.2), (6.8, 0.8, 1.0))):
            box((math.cos(a) * r, y, math.sin(a) * r), (sz, 2.6, sz), P2 if k % 2 == 0 else DKv,
                tilt=math.degrees(math.cos(a)) * 0.6, lean=-math.degrees(math.sin(a)) * 0.6)
        box((math.cos(a) * 7.3, 0.2, math.sin(a) * 7.3), (0.7, 0.6, 0.7), CY, False)
    box((0, 12, 0), (9, 8, 8), P1)
    box((0, 16.6, 0.3), (7, 2, 6.5), P2)
    box((0, 7.6, 0), (8, 1, 7), DKv)
    # wide fanged mouth
    box((0, 9.6, -4.05), (6.4, 1.8, 0.3), VO, False)
    for x in (-2.4, -1.2, 0, 1.2, 2.4):
        box((x, 10.25, -4.25), (0.5, 0.9, 0.3), FG, False, tilt=180)
        box((x + 0.6, 8.95, -4.25), (0.45, 0.8, 0.3), FG, False)
    # black hole: a dark core above the head with a glowing accretion ring, and a ring orbiting the body
    box((0, 21.5, 0.3), (2.6, 2.6, 2.6), VO, False, shape="Ball")
    ring(0, 21.5, 0.3, 2.4, 12, (0.9, 0.35, 0.5), [CY, PK, P1], phase=0.3)
    ring(0, 11.5, 0, 8.4, 20, (1.4, 0.5, 0.8), [CY, P1, PK], phase=0.1)
    for x, t, col in ((-3, 25, CY), (3, -25, PK), (0, 0, P1)):
        box((x, 18.6, 1.6), (1.3, 4, 1.3), col, False, tilt=t, lean=-15)
    F["Cosmic"] = {"y": 13.2, "z": -4.1, "w": 6.2, "eye": c(255, 90, 230), "eyes": 3}

    # Cosmic is ~25% bigger than the rest
    for p in P["Cosmic"]:
        p["size"] = [v * 1.25 for v in p["size"]]
        p["cf"][0:3] = [v * 1.25 for v in p["cf"][0:3]]
    f = F["Cosmic"]
    f["y"], f["z"], f["w"] = f["y"] * 1.25, f["z"] * 1.25, f["w"] * 1.25
    return P, F


if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    P, F = build()
    json.dump({k: {"pivot": [0] * 12, "parts": v} for k, v in P.items()}, open(os.path.join(out, "guardians_kit.json"), "w"))
    json.dump(F, open(os.path.join(out, "guardians_faces.json"), "w"), indent=1)
    print({k: len(v) for k, v in P.items()})
