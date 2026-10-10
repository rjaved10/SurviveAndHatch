"""Scary, detailed DISASTERS (what each guardian summons), built from studded blocks and baked with
blender_parts_bake.py into two meshes each: <Stage>_Body (stays facing you) and <Stage>_Spin (whirls:
Guardians' SPIN table picks the axis - Meadow/Volcano roll on X, the rest turn on Y).
python tools/disaster_models.py <out_dir>  ->  disasters_kit.json + disasters_eyes.json
Roblox axes, studs, ground y = 0, front = -Z (the apply step turns them to face +Z like the guardians).
  Meadow  = AVALANCHE MAW: a rolling boulder of jagged rocks + spikes behind a fanged stone jaw with horns
  Desert  = SANDSTORM SKULL: a tornado of sand rings full of rocks/cactus/bones, a horned skull, scorpion claws
  Frozen  = BLIZZARD WRAITH: a hooded ice ghost, a tattered cloak fringed with icicles, ice claws, orbiting shards
  Volcano = METEOR DEMON: a molten meteor (lava seams, obsidian spikes) behind a horned jaw of glowing fangs
  Storm   = THUNDER TITAN: a black thundercloud with a scowl, a jagged mouth of lightning, lightning arms
  Cosmic  = BLACK HOLE DEVOURER: a void core with a round fanged maw, tentacles, a spinning accretion disk (x1.25)
Eyes are NOT baked: disasters_eyes.json lists glowing Neon eyes (x, y, z, w, h, colour) for the apply step.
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


def up_of(R):
    return (R[1], R[4], R[7])  # the part's local +Y in world


def build():
    rng = random.Random(11)
    P, E = {}, {}

    def kit(key):
        parts = P.setdefault(key, [])

        def box(pos, size, col, stud=True, tilt=0, lean=0, yaw=0, shape="Block"):
            parts.append({"n": "p", "shape": shape, "size": list(size), "cf": [*pos, *rot(tilt, lean, yaw)],
                          "col": col, "tr": 0, "mat": "SmoothPlastic",
                          "stud": stud and shape in ("Block", "Rounded", "Ellipsoid"), "tile": 1, "live": []})

        def spike(pos, length, width, cols, tilt=0, lean=0, yaw=0, tiers=3, stud=False):
            """a tapering spike / horn / fang / icicle: stacked blocks shrinking along its own +Y"""
            R = rot(tilt, lean, yaw)
            ux, uy, uz = up_of(R)
            seg = length / tiers
            for k in range(tiers):
                w = width * (1 - k / (tiers + 0.6))
                d = seg * (k + 0.5)
                box((pos[0] + ux * d, pos[1] + uy * d, pos[2] + uz * d), (w, seg * 1.08, w),
                    cols[k % len(cols)], stud, tilt, lean, yaw)

        def rocks(cx, cy, cz, rx, ry, rz, n, sizes, cols, stud=True):
            """jagged chunks scattered over an ellipsoid shell (boulders, meteors)"""
            for i in range(n):
                th = rng.uniform(0, math.tau)
                ph = math.acos(rng.uniform(-1, 1))
                x, y, z = math.sin(ph) * math.cos(th), math.cos(ph), math.sin(ph) * math.sin(th)
                s = rng.uniform(*sizes)
                box((cx + x * rx, cy + y * ry, cz + z * rz), (s, s * rng.uniform(0.7, 1.1), s * rng.uniform(0.8, 1.2)),
                    cols[i % len(cols)], stud, rng.uniform(-40, 40), rng.uniform(-40, 40), rng.uniform(0, 90))

        def ring(cx, cy, cz, r, n, size, cols, phase=0.0, stud=False, tiltj=0):
            for i in range(n):
                a = phase + i * 2 * math.pi / n
                box((cx + math.cos(a) * r, cy, cz + math.sin(a) * r), size, cols[i % len(cols)], stud,
                    tilt=rng.uniform(-tiltj, tiltj), yaw=-math.degrees(a) + 90)

        return box, spike, rocks, ring

    def eyes(stage, lst):
        E[stage] = [{"x": x, "y": y, "z": z, "w": w, "h": h, "col": col} for x, y, z, w, h, col in lst]

    # =============================================================== MEADOW: AVALANCHE MAW
    G1, G2, G3, G4 = c(118, 120, 130), c(96, 98, 108), c(142, 144, 154), c(78, 80, 90)
    MO, BONE, DK, DU = c(90, 170, 60), c(225, 220, 200), c(28, 26, 30), c(196, 178, 140)
    box, spike, rocks, ring = kit("Meadow_Spin")  # the boulder (rolls on X around its centre)
    box((0, 0, 0), (12, 12, 12), G2, shape="Ellipsoid")
    rocks(0, 0, 0, 6.1, 6.1, 6.1, 46, (2.2, 4.2), [G1, G2, G3, G4])
    rocks(0, 0, 0, 6.6, 6.6, 6.6, 14, (1.2, 2.0), [G3, G4])
    for i in range(10):  # moss clumps clinging on
        th, ph = rng.uniform(0, math.tau), rng.uniform(0.3, 2.8)
        box((math.sin(ph) * math.cos(th) * 6.4, math.cos(ph) * 6.4, math.sin(ph) * math.sin(th) * 6.4),
            (2.4, 0.7, 2.0), MO, True, rng.uniform(-30, 30), rng.uniform(-30, 30), rng.uniform(0, 90))
    for i in range(9):  # stone spikes jutting out
        th, ph = i * 2.4, 0.4 + (i * 0.33) % 2.4
        dx, dy, dz = math.sin(ph) * math.cos(th), math.cos(ph), math.sin(ph) * math.sin(th)
        tilt = -math.degrees(math.atan2(dx, dy))
        lean = math.degrees(math.atan2(dz, math.hypot(dx, dy)))
        spike((dx * 5.5, dy * 5.5, dz * 5.5), 4.2, 2.0, [G4, G2, G3], tilt=tilt, lean=lean)
    box, spike, rocks, ring = kit("Meadow_Body")  # the jaw that stays in front of the boulder
    for x in (-5.5, -3.3, -1.1, 1.1, 3.3, 5.5):  # brow ridge (arched)
        box((x, 11.6 - abs(x) * 0.25, -6.2), (2.4, 2.4, 2.4), G1 if int(x) % 2 else G3, yaw=rng.uniform(-15, 15), tilt=-x * 3)
    for s in (-1, 1):
        spike((s * 5.2, 12.6, -5.4), 6.5, 2.4, [G3, G2, BONE], tilt=-s * 30, lean=25)  # horns
        box((s * 6.6, 7.2, -5.0), (2.2, 9.5, 3.0), G2, tilt=-s * 6)  # cheek plates
        box((s * 7.4, 3.4, -4.6), (3, 3, 3.4), G4, yaw=s * 20)
    for x in (-4.6, -2.3, 0, 2.3, 4.6):  # lower jaw
        box((x, 2.1, -6.6 + abs(x) * 0.12), (2.5, 2.4, 2.6), G1 if x == 0 else G2, yaw=rng.uniform(-12, 12))
    for x in (-4.2, -2.6, -0.9, 0.9, 2.6, 4.2):  # fangs down
        spike((x, 10.4, -6.9), 3.4, 1.1, [BONE, BONE, c(205, 200, 180)], tilt=180, stud=False)
    for x in (-3.5, -1.7, 1.7, 3.5):  # fangs up
        spike((x, 3.2, -7.0), 2.6, 1.0, [BONE, c(205, 200, 180)], tiers=2)
    box((0, 6.7, -5.9), (9.5, 6.4, 0.6), DK, False)  # the dark throat
    for i in range(12):  # dust clouds kicked up round the base
        a = i / 12 * math.tau
        box((math.cos(a) * 7.5, 0.9, math.sin(a) * 7.5), (3.4, 1.8, 3.0), DU, True, yaw=rng.uniform(0, 90), shape="Rounded")
    eyes("Meadow", [(-2.6, 9.0, -7.3, 2.0, 1.1, c(255, 70, 40)), (2.6, 9.0, -7.3, 2.0, 1.1, c(255, 70, 40))])

    # =============================================================== DESERT: SANDSTORM SKULL
    S1, S2, S3, S4 = c(222, 186, 120), c(198, 158, 96), c(176, 136, 80), c(240, 214, 160)
    CA, BN, RK, BR = c(70, 150, 70), c(236, 228, 210), c(150, 120, 90), c(120, 82, 56)
    box, spike, rocks, ring = kit("Desert_Spin")  # the tornado (turns on Y)
    for k in range(10):
        y = 0.8 + k * 1.75
        r = 2.0 + k * 0.78
        ring(0, y, 0, r, 8 + k * 2, (1.6 + k * 0.1, 0.7, 0.9), [S1, S2, S3, S4], phase=k * 0.55, tiltj=10)
    for i in range(14):  # junk caught in the wind: rocks, cactus chunks, bones
        a, y = rng.uniform(0, math.tau), rng.uniform(3, 17)
        r = 2.4 + (y - 0.8) / 1.75 * 0.78 + 0.6
        kind = i % 3
        col = (RK, CA, BN)[kind]
        size = ((1.4, 1.2, 1.3), (0.9, 2.4, 0.9), (0.5, 2.6, 0.5))[kind]
        box((math.cos(a) * r, y, math.sin(a) * r), size, col, kind != 2, rng.uniform(-60, 60), rng.uniform(-60, 60))
    for i in range(18):  # long dust streaks
        a, y = rng.uniform(0, math.tau), rng.uniform(2, 17)
        r = 2.6 + (y - 0.8) / 1.75 * 0.78
        box((math.cos(a) * r, y, math.sin(a) * r), (0.4, 0.4, 3.4), S4, False, yaw=-math.degrees(a), tilt=rng.uniform(-15, 15))
    box, spike, rocks, ring = kit("Desert_Body")  # skull + claws coming out of the storm
    box((0, 15.2, -5.4), (6.4, 5.4, 5.6), BN)  # cranium
    box((0, 17.6, -5.2), (5.4, 1.4, 4.6), BN)
    box((0, 12.2, -6.6), (4.2, 1.8, 3.2), c(220, 210, 190))  # upper jaw
    box((0, 10.6, -6.2), (3.8, 1.2, 3.0), c(210, 200, 180), lean=-12)  # lower jaw (open)
    for s in (-1, 1):
        box((s * 1.5, 15.3, -8.25), (1.8, 1.6, 0.3), DK, False)  # eye sockets
        spike((s * 2.8, 17.6, -5.0), 6.0, 1.6, [BR, S3, BR, S2], tilt=-s * 70, lean=-15, tiers=4)  # ram horns
        spike((s * 6.3, 19.2, -5.6), 2.4, 0.9, [S3, BR], tilt=s * 30, tiers=2)
        for x in (0.5, 1.4):
            spike((s * x, 11.4, -7.9), 1.3, 0.5, [BN], tilt=180, tiers=2)
        # scorpion pincers reaching forward
        box((s * 6.5, 8.5, -3.5), (1.8, 1.8, 5), S3, yaw=s * 18)
        box((s * 7.3, 8.8, -7.3), (2.8, 2.4, 3.4), S2, yaw=s * 10)
        box((s * 8.0, 9.6, -9.6), (0.9, 1.4, 2.8), BR, yaw=s * 25, tilt=s * 10)
        box((s * 6.7, 9.4, -9.6), (0.9, 1.4, 2.6), BR, yaw=-s * 20)
    box((0, 0.6, 0), (14, 1.2, 14), S3, True, shape="Rounded")  # the sand base
    for i in range(10):
        a = i / 10 * math.tau
        box((math.cos(a) * 7.6, 1.3, math.sin(a) * 7.6), (3.4, 2.2, 3.0), S1, True, yaw=rng.uniform(0, 90), shape="Rounded")
    eyes("Desert", [(-1.5, 15.3, -8.45, 1.2, 1.0, c(255, 150, 30)), (1.5, 15.3, -8.45, 1.2, 1.0, c(255, 150, 30))])

    # =============================================================== FROZEN: BLIZZARD WRAITH
    I1, I2, I3, IW, ID, IV = c(170, 220, 255), c(120, 190, 245), c(210, 238, 255), c(236, 244, 255), c(40, 60, 100), c(10, 16, 34)
    box, spike, rocks, ring = kit("Frozen_Spin")  # orbiting ice shards + snow (turns on Y)
    for i in range(16):
        a = i / 16 * math.tau
        spike((math.cos(a) * 9.5, 7 + math.sin(i * 1.7) * 2, math.sin(a) * 9.5), rng.uniform(2.4, 3.6), 1.1,
              [I1, I3, IW], tilt=rng.uniform(-50, 50), lean=rng.uniform(-50, 50), yaw=rng.uniform(0, 90), tiers=2)
    for i in range(12):
        a = i / 12 * math.tau + 0.2
        box((math.cos(a) * 6.5, 13.5 + math.sin(i) * 1.2, math.sin(a) * 6.5), (1.2, 1.2, 1.2), IW, True, rng.uniform(0, 45), rng.uniform(0, 45))
    ring(0, 3.5, 0, 8.5, 22, (1.4, 0.35, 0.6), [IW, I3], phase=0.2, tiltj=12)
    box, spike, rocks, ring = kit("Frozen_Body")
    # tattered cloak: widening tiers down to a fringe of icicles
    for k, (y, w, d) in enumerate(((13, 7, 6), (10.8, 8.4, 7), (8.6, 9.6, 7.8), (6.4, 10.6, 8.4), (4.4, 11.2, 8.8))):
        box((0, y, 0.4), (w, 2.3, d), (I2, I1, I2, I1, I2)[k])
    for i in range(14):  # ragged hem: icicles hanging down
        a = i / 14 * math.tau
        spike((math.cos(a) * 5.2, 3.6, 0.4 + math.sin(a) * 4.0), rng.uniform(2.5, 4.2), 1.2, [I1, I3, IW], tilt=180)
    # the hood: peaked, a black void where the face should be
    box((0, 16.6, 0.6), (6, 5.4, 6), I2)
    box((0, 19.6, 1.2), (4.4, 2, 4.4), I1, lean=-10)
    box((0, 21.2, 2.0), (2.6, 1.8, 2.6), I3, lean=-20)
    box((0, 16.2, -2.5), (4.2, 4.2, 0.4), IV, False)
    for s in (-1, 1):
        spike((s * 2.2, 20.4, 0.6), 3.2, 1.0, [I3, IW], tilt=-s * 25, tiers=2)  # ice crown
        box((s * 5.6, 13.4, 0.2), (3.6, 2.6, 3.6), I3)  # shoulders
        spike((s * 6.6, 14.6, 0.2), 3.4, 1.4, [I1, IW], tilt=-s * 40, tiers=2)
        box((s * 6.6, 11.2, -2.4), (2, 2, 5.6), I2, yaw=s * 10, lean=20)  # arms reaching forward
        box((s * 7.0, 9.6, -5.6), (2.6, 2.2, 2.4), I1)
        for f in (-0.8, 0, 0.8):  # icicle claws
            spike((s * 7.0 + f, 9.0, -6.6), 2.4, 0.55, [I3, IW], tilt=0, lean=-120, tiers=2)
    spike((0, 21.8, 2.3), 2.6, 1.1, [IW, I3], tiers=2)
    eyes("Frozen", [(-1.1, 16.6, -2.75, 1.0, 0.7, c(120, 230, 255)), (1.1, 16.6, -2.75, 1.0, 0.7, c(120, 230, 255))])

    # =============================================================== VOLCANO: METEOR DEMON
    R1, R2, R3, OB = c(64, 50, 48), c(44, 36, 36), c(88, 66, 58), c(26, 20, 24)
    L1, L2, L3, FL = c(255, 120, 20), c(255, 180, 40), c(255, 70, 10), c(255, 220, 90)
    box, spike, rocks, ring = kit("Volcano_Spin")  # the molten meteor (rolls on X)
    box((0, 0, 0), (11, 11, 11), L3, shape="Ellipsoid")
    rocks(0, 0, 0, 5.6, 5.6, 5.6, 40, (2.4, 4.0), [R1, R2, R3, OB])
    for i in range(18):  # lava glowing out of the seams
        th, ph = rng.uniform(0, math.tau), math.acos(rng.uniform(-1, 1))
        box((math.sin(ph) * math.cos(th) * 5.9, math.cos(ph) * 5.9, math.sin(ph) * math.sin(th) * 5.9),
            (rng.uniform(1.6, 3.2), 0.5, 0.6), (L1, L2, L3)[i % 3], False, rng.uniform(0, 180), rng.uniform(0, 180))
    for i in range(10):  # obsidian spikes with hot tips
        th, ph = i * 2.2, 0.35 + (i * 0.29) % 2.5
        dx, dy, dz = math.sin(ph) * math.cos(th), math.cos(ph), math.sin(ph) * math.sin(th)
        spike((dx * 5.2, dy * 5.2, dz * 5.2), 4.6, 1.8, [OB, OB, L1],
              tilt=-math.degrees(math.atan2(dx, dy)), lean=math.degrees(math.atan2(dz, math.hypot(dx, dy))))
    box, spike, rocks, ring = kit("Volcano_Body")  # the demon jaw + horns + flame crown
    for x in (-4.8, -2.4, 0, 2.4, 4.8):
        box((x, 11.4 - abs(x) * 0.2, -5.8), (2.6, 2.2, 2.6), R1 if x else R3, yaw=rng.uniform(-12, 12))  # brow
        box((x, 2.4, -6.2 + abs(x) * 0.1), (2.6, 2.4, 2.8), R2, yaw=rng.uniform(-12, 12))  # jaw
    for s in (-1, 1):
        spike((s * 4.4, 12.2, -5.0), 8.0, 2.6, [OB, R2, OB, L1], tilt=-s * 45, lean=20, tiers=4)  # demon horns
        spike((s * 6.2, 9.2, -4.6), 3.2, 1.3, [OB, L1], tilt=-s * 80, tiers=2)
        box((s * 6.2, 6.8, -4.8), (2.2, 8.6, 3.0), R2, tilt=-s * 5)
    for x in (-3.8, -2.3, -0.8, 0.8, 2.3, 3.8):
        spike((x, 10.2, -6.6), 3.0, 1.0, [FL, L2, L1], tilt=180)  # glowing fangs
    for x in (-3.0, -1.0, 1.0, 3.0):
        spike((x, 3.6, -6.8), 2.4, 0.9, [L1, L2], tiers=2)
    for x in (-2, 0.4, 2.5):  # magma drool
        box((x, 5.6, -6.9), (0.6, rng.uniform(1.6, 2.6), 0.6), L3, False)
    box((0, 6.8, -5.6), (8.6, 6.0, 0.6), c(120, 20, 10), False)  # glowing throat
    for i in range(9):  # crown of flames on top
        x = -4 + i
        h = 2.2 + (1 - abs(x) / 4) * 3
        box((x, 13 + h / 2, -4.2), (0.9, h, 0.9), (L3, L1, L2)[i % 3], False)
        box((x, 13.4 + h, -4.2), (0.5, 0.9, 0.5), FL, False)
    eyes("Volcano", [(-2.4, 9.1, -6.95, 1.8, 0.9, c(255, 230, 60)), (2.4, 9.1, -6.95, 1.8, 0.9, c(255, 230, 60))])

    # =============================================================== STORM: THUNDER TITAN
    C1, C2, C3, C4, YE, YE2, VI = c(52, 56, 74), c(36, 38, 52), c(70, 74, 96), c(92, 88, 130), c(255, 236, 80), c(255, 250, 180), c(120, 100, 200)
    box, spike, rocks, ring = kit("Storm_Spin")  # swirling wisps + a funnel underneath (turns on Y)
    for k in range(6):
        ring(0, 1 + k * 1.5, 0, 1.6 + k * 0.6, 7 + k, (1.4, 0.6, 0.8), [C3, C1, C4], phase=k * 0.7, tiltj=8)
    ring(0, 9.5, 0, 9, 16, (3.2, 1.4, 2.2), [C1, C3, C2], phase=0.1, tiltj=10)
    ring(0, 10.6, 0, 11.6, 20, (2.4, 1.0, 1.6), [C3, C4], phase=0.4, tiltj=10)
    box, spike, rocks, ring = kit("Storm_Body")
    for i in range(34):  # the thundercloud: a mass of dark puffs
        x, y, z = rng.uniform(-10, 10), rng.uniform(12, 20), rng.uniform(-5, 5)
        s = rng.uniform(4, 7) * (1 - abs(x) / 22)
        box((x, y, z), (s, s * 0.8, s), (C1, C2, C3, C4)[i % 4], False, shape="Ball")
    for i in range(10):  # lit-up pockets inside
        box((rng.uniform(-8, 8), rng.uniform(13, 19), rng.uniform(-6.5, -4.5)), (2.4, 1.8, 0.6), VI, False, shape="Ball")
    for s in (-1, 1):
        box((s * 2.8, 17.4, -6.8), (4.6, 1.3, 1.2), C2, False, tilt=s * 22)  # furious brow
    box((0, 13.0, -6.6), (7.6, 2.8, 0.6), c(12, 12, 18), False)  # jagged mouth
    for x in (-3, -1.5, 0, 1.5, 3):
        spike((x, 14.3, -6.9), 1.6, 0.7, [YE, YE2], tilt=180, tiers=2)  # lightning teeth
        spike((x + 0.75, 11.7, -6.9), 1.4, 0.6, [YE, YE2], tiers=2)

    def bolt(x, y, z, n, seg, side):  # a zigzag lightning arm down to the ground
        px, py = x, y
        for k in range(n):
            nx = px + (0.9 if k % 2 == 0 else -0.6) * side * seg * 0.6
            ny = py - seg
            mx, my = (px + nx) / 2, (py + ny) / 2
            ang = math.degrees(math.atan2(nx - px, py - ny))
            box((mx, my, z), (0.7, seg * 1.15, 0.7), YE if k % 2 == 0 else YE2, False, tilt=-ang)
            px, py = nx, ny
    for s in (-1, 1):
        bolt(s * 8, 12, -1, 5, 2.4, s)
        bolt(s * 4, 12, 1.5, 4, 2.6, -s)
    eyes("Storm", [(-2.8, 15.6, -7.0, 2.2, 1.0, c(255, 250, 160)), (2.8, 15.6, -7.0, 2.2, 1.0, c(255, 250, 160))])

    # =============================================================== COSMIC: BLACK HOLE DEVOURER
    V0, V1, V2, P1, P2, CY, PK, OR = c(8, 4, 16), c(30, 16, 50), c(54, 30, 90), c(150, 80, 230), c(110, 56, 200), c(80, 230, 255), c(255, 110, 220), c(255, 170, 70)
    box, spike, rocks, ring = kit("Cosmic_Spin")  # the accretion disk (turns on Y)
    for r, n, cols in ((8, 22, [CY, P1, PK]), (10, 28, [PK, OR, P1]), (12, 34, [P1, CY, V2])):
        ring(0, 0, 0, r, n, (1.8, 0.45, 1.0), cols, phase=r * 0.1, tiltj=6)
    for i in range(14):  # debris being pulled in
        a, r = rng.uniform(0, math.tau), rng.uniform(8, 13)
        box((math.cos(a) * r, rng.uniform(-1, 1), math.sin(a) * r), (1.2, 1.0, 1.1), (V2, c(90, 80, 100))[i % 2], True,
            rng.uniform(0, 90), rng.uniform(0, 90))
    box, spike, rocks, ring = kit("Cosmic_Body")
    box((0, 11, 0), (11, 11, 11), V0, False, shape="Ball")  # the void core
    box((0, 11, 0), (12.4, 12.4, 2), V1, True, shape="Ellipsoid", tilt=90)
    # round maw on the front, ringed with fangs pointing in
    box((0, 11, -5.3), (6.8, 6.8, 0.6), c(2, 0, 6), False, shape="Cylinder", yaw=90)
    for i in range(16):
        a = i / 16 * math.tau
        x, y = math.cos(a) * 3.9, 11 + math.sin(a) * 3.9
        box((x, y, -5.6), (1.6, 1.6, 0.8), P2 if i % 2 else P1, True)  # the rim
        spike((math.cos(a) * 3.3, 11 + math.sin(a) * 3.3, -5.9), 1.9, 0.8, [c(240, 230, 255), PK],
              tilt=math.degrees(a) + 90, tiers=2)  # fangs pointing to the middle
    for i in range(6):  # tentacles curling down and out
        a = math.radians(i * 60 + 30)
        for k, (r, y, sz) in enumerate(((4.6, 6.4, 2.0), (6.2, 4.4, 1.7), (7.6, 2.6, 1.4), (8.6, 1.0, 1.1))):
            box((math.cos(a) * r, y, math.sin(a) * r), (sz, 2.6, sz), P2 if k % 2 == 0 else V2,
                tilt=math.degrees(math.cos(a)) * 0.7, lean=-math.degrees(math.sin(a)) * 0.7)
        box((math.cos(a) * 9.2, 0.3, math.sin(a) * 9.2), (0.8, 0.6, 0.8), CY, False)
    for i in range(7):  # crystal crown
        x = -3 + i
        spike((x, 16.0 - abs(x) * 0.4, 0.5), 2 + (3 - abs(x)) * 0.8, 1.0, [CY, PK, P1][i % 3:] + [CY], tilt=x * 8, tiers=2)
    eyes("Cosmic", [(x, 11 + y, -5.9, 0.9, 0.9, PK) for x, y in ((-5.0, 3.2), (5.0, 3.2), (-5.6, -0.6), (5.6, -0.6), (0, 5.2))])

    # =============================================================== THE HAZARDS THEMSELVES (Hazards.luau)
    # one mesh each, centred on the origin: what actually falls / rolls / spins at you
    # meteor: a cracked burning rock (~7 studs)
    box, spike, rocks, ring = kit("HZ_Meteor")
    box((0, 0, 0), (6, 6, 6), L3, shape="Ellipsoid")
    rocks(0, 0, 0, 3.0, 3.0, 3.0, 26, (1.6, 2.6), [R1, R2, R3, OB])
    for i in range(12):
        th, ph = rng.uniform(0, math.tau), math.acos(rng.uniform(-1, 1))
        box((math.sin(ph) * math.cos(th) * 3.2, math.cos(ph) * 3.2, math.sin(ph) * math.sin(th) * 3.2),
            (rng.uniform(1.0, 2.0), 0.4, 0.45), (L1, L2, L3)[i % 3], False, rng.uniform(0, 180), rng.uniform(0, 180))
    for i in range(6):
        th, ph = i * 2.3, 0.5 + (i * 0.41) % 2.2
        dx, dy, dz = math.sin(ph) * math.cos(th), math.cos(ph), math.sin(ph) * math.sin(th)
        spike((dx * 2.8, dy * 2.8, dz * 2.8), 2.0, 1.0, [OB, L1], tiers=2,
              tilt=-math.degrees(math.atan2(dx, dy)), lean=math.degrees(math.atan2(dz, math.hypot(dx, dy))))
    # icicle: a huge jagged icicle pointing DOWN with a frozen chunk on top and side shards (~10 tall)
    box, spike, rocks, ring = kit("HZ_Icicle")
    spike((0, 3.5, 0), 9.5, 2.8, [I2, I1, I3, IW, IW], tilt=180, tiers=5, stud=True)
    for a in range(5):
        ang = a / 5 * 360
        x, z = math.cos(math.radians(ang)) * 1.3, math.sin(math.radians(ang)) * 1.3
        spike((x, 2.8 - a * 0.5, z), rng.uniform(2.8, 4.2), 1.0, [I1, I3, IW], tilt=180 + rng.uniform(-14, 14),
              lean=rng.uniform(-14, 14), tiers=3)
    rocks(0, 4.2, 0, 1.8, 0.9, 1.8, 10, (1.1, 1.8), [IW, I3, I1])
    # boulder: a smaller rolling boulder (~9 studs)
    box, spike, rocks, ring = kit("HZ_Boulder")
    box((0, 0, 0), (8, 8, 8), G2, shape="Ellipsoid")
    rocks(0, 0, 0, 4.0, 4.0, 4.0, 30, (1.8, 3.0), [G1, G2, G3, G4])
    for i in range(6):
        th, ph = rng.uniform(0, math.tau), rng.uniform(0.3, 2.8)
        box((math.sin(ph) * math.cos(th) * 4.3, math.cos(ph) * 4.3, math.sin(ph) * math.sin(th) * 4.3),
            (1.8, 0.5, 1.5), MO, True, rng.uniform(-30, 30), rng.uniform(-30, 30), rng.uniform(0, 90))
    # tornadoes: a funnel of rings with junk caught in it (~34 tall), sand (Desert) and storm grey
    for key, cols, junk in (("HZ_TornadoSand", [S1, S2, S3, S4], [RK, CA, BN]),
                            ("HZ_TornadoStorm", [C3, C1, C4, c(120, 124, 140)], [RK, c(90, 70, 50), c(60, 120, 60)])):
        box, spike, rocks, ring = kit(key)
        for k in range(13):
            y = -16 + k * 2.65
            r = 1.6 + k * 0.72
            ring(0, y, 0, r, 7 + k * 2, (1.5 + k * 0.1, 0.8, 0.9), cols, phase=k * 0.6, tiltj=12)
        for i in range(16):
            y = rng.uniform(-12, 16)
            r = 1.6 + (y + 16) / 2.65 * 0.72 + 0.8
            a = rng.uniform(0, math.tau)
            box((math.cos(a) * r, y, math.sin(a) * r), (1.2, 1.0, 1.1), junk[i % 3], True,
                rng.uniform(0, 90), rng.uniform(0, 90))
        for i in range(20):
            y = rng.uniform(-14, 16)
            r = 1.8 + (y + 16) / 2.65 * 0.72
            a = rng.uniform(0, math.tau)
            box((math.cos(a) * r, y, math.sin(a) * r), (0.35, 0.35, 3.2), cols[3], False, yaw=-math.degrees(a))
    # black hole: a void ball wrapped in a glowing swirl disk (~20 wide)
    box, spike, rocks, ring = kit("HZ_BlackHole")
    box((0, 0, 0), (9, 9, 9), V0, False, shape="Ball")
    for r, n, cols, y in ((6, 18, [CY, P1, PK], 0), (8, 24, [PK, OR, P1], 0.2), (10, 30, [P1, CY, V2], -0.2)):
        ring(0, y, 0, r, n, (1.5, 0.4, 0.9), cols, phase=r * 0.13, tiltj=5)
    for i in range(10):
        a, r = rng.uniform(0, math.tau), rng.uniform(5, 10)
        box((math.cos(a) * r, rng.uniform(-1.5, 1.5), math.sin(a) * r), (0.9, 0.8, 0.9), (V2, CY)[i % 2], True,
            rng.uniform(0, 90), rng.uniform(0, 90))

    # Cosmic is ~25% bigger than the rest
    for key in ("Cosmic_Body", "Cosmic_Spin"):
        for p in P[key]:
            p["size"] = [v * 1.25 for v in p["size"]]
            p["cf"][0:3] = [v * 1.25 for v in p["cf"][0:3]]
    for e in E["Cosmic"]:
        for k in ("x", "y", "z", "w", "h"):
            e[k] *= 1.25
    return P, E


if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    P, E = build()
    json.dump({k: {"pivot": [0] * 12, "parts": v} for k, v in P.items()}, open(os.path.join(out, "disasters_kit.json"), "w"))
    json.dump(E, open(os.path.join(out, "disasters_eyes.json"), "w"), indent=1)
    print({k: len(v) for k, v in P.items()})
