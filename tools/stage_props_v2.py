"""DETAILED stage prop kits for stages 7-12 (studded blocks -> blender_parts_bake.py, one mesh per prop).
python tools/stage_props_v2.py <out.json> <stage>
Each prop: blocks in stud units, pivot at the bottom centre, front = -Z. Far more parts per prop than the
first kits (roots, vines, drips, rivets, little extra bits) so they hold up close.
"""
import json
import math
import random
import sys


def c(r, g, b):
    return [r / 255, g / 255, b / 255]


def kit(stage):
    rng = random.Random(77)
    P = {}

    def box(name, pos, size, col, stud=True, tilt=0.0, yaw=0.0, shape="Block", lean=0.0):
        a, b, l = math.radians(tilt), math.radians(yaw), math.radians(lean)
        Rz = [[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1]]
        Rx = [[1, 0, 0], [0, math.cos(l), -math.sin(l)], [0, math.sin(l), math.cos(l)]]
        Ry = [[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]]

        def mm(A, B):
            return [[sum(A[i][k] * B[k][j] for k in range(3)) for j in range(3)] for i in range(3)]

        R = mm(Ry, mm(Rx, Rz))
        P.setdefault(name, []).append(
            {"n": "p", "shape": shape, "size": list(size), "cf": [*pos, *[R[i][j] for i in range(3) for j in range(3)]],
             "col": col, "tr": 0, "mat": "SmoothPlastic", "stud": stud and shape in ("Block", "Rounded", "Ellipsoid"),
             "tile": 1, "live": []})

    def spike(name, pos, length, width, cols, tilt=0.0, yaw=0.0, tiers=3, stud=False, lean=0.0):
        a, l, y = math.radians(tilt), math.radians(lean), math.radians(yaw)
        # local +Y after Ry(yaw) * Rx(lean) * Rz(tilt)
        ux, uy, uz = -math.sin(a), math.cos(a), 0
        uy, uz = uy * math.cos(l) - uz * math.sin(l), uy * math.sin(l) + uz * math.cos(l)
        ux, uz = ux * math.cos(y) + uz * math.sin(y), -ux * math.sin(y) + uz * math.cos(y)
        seg = length / tiers
        for k in range(tiers):
            w = width * (1 - k / (tiers + 0.6))
            d = seg * (k + 0.5)
            box(name, (pos[0] + ux * d, pos[1] + uy * d, pos[2] + uz * d), (w, seg * 1.08, w), cols[k % len(cols)], stud, tilt, yaw, lean=lean)

    if stage == "Jungle":
        BR, BR2, L1, L2, L3, VN, MO, ST, ST2 = c(110, 74, 46), c(90, 60, 38), c(60, 160, 60), c(40, 130, 50), c(90, 190, 70), c(70, 140, 50), c(80, 150, 60), c(120, 124, 110), c(100, 104, 92)
        # tall jungle tree: buttress roots, trunk, branches, layered canopy, hanging vines
        n = "JungleTree"
        for i in range(5):
            a = i / 5 * math.tau
            box(n, (math.cos(a) * 1.6, 1.2, math.sin(a) * 1.6), (1.0, 2.4, 2.4), BR2, True, 0, -math.degrees(a), lean=0)
        box(n, (0, 8, 0), (3, 16, 3), BR)
        box(n, (2.4, 13, 0), (4, 1.2, 1.2), BR, tilt=20)
        box(n, (-2.4, 14.5, 0.6), (4, 1.2, 1.2), BR, tilt=-25)
        for i, (dx, dy, dz, s) in enumerate([(0, 17.5, 0, 1), (3.6, 16, 1.4, 0.7), (-3.4, 16.6, -1.2, 0.7), (0.8, 20, 0.4, 0.65), (-1.6, 18.6, 2.6, 0.55), (2.4, 18.4, -2.4, 0.55)]):
            box(n, (dx, dy, dz), (11 * s, 3 * s, 11 * s), [L1, L2, L3][i % 3])
        for i in range(8):
            a = i / 8 * math.tau
            x, z = math.cos(a) * 4.6, math.sin(a) * 4.6
            box(n, (x, 13.5, z), (0.4, 5 + (i % 3), 0.4), VN, False)
            box(n, (x, 11, z), (0.9, 0.6, 0.9), L3, False)
        # palm with a curved trunk and drooping fronds + coconuts
        n = "Palm"
        for k in range(7):
            box(n, (k * 0.35, 1 + k * 1.8, 0), (1.6 - k * 0.06, 2, 1.6 - k * 0.06), BR if k % 2 else BR2, tilt=-k * 2)
        for i in range(7):
            a = i / 7 * math.tau
            for j in range(3):
                box(n, (2.4 + math.cos(a) * (1.5 + j * 1.6), 13.4 - j * 0.9, math.sin(a) * (1.5 + j * 1.6)), (2.2, 0.4, 1.2), [L1, L2][j % 2], True, 0, -math.degrees(a))
        for k in range(3):
            box(n, (2.4 + (k - 1) * 0.7, 12.2, 0.6), (0.9, 0.9, 0.9), BR2, False, shape="Ball")
        # giant fern: fronds fanning out of a clump
        n = "Fern"
        box(n, (0, 0.6, 0), (2.4, 1.2, 2.4), L2)
        for i in range(9):
            a = i / 9 * math.tau
            for j in range(4):
                r = 1.2 + j * 1.3
                box(n, (math.cos(a) * r, 1.2 + j * 0.9 - (j * j) * 0.12, math.sin(a) * r), (1.6, 0.3, 0.8 - j * 0.12), [L1, L3, L2][(i + j) % 3], True, 0, -math.degrees(a))
        # glowing mushroom cluster
        n = "Shrooms"
        for x, z, h, w, col in ((0, 0, 3.4, 3.2, c(255, 120, 60)), (1.8, 0.8, 2.2, 2.2, c(255, 200, 70)), (-1.6, 0.6, 1.8, 1.8, c(240, 90, 120)), (0.6, -1.6, 1.4, 1.4, c(255, 160, 60))):
            box(n, (x, h / 2, z), (w * 0.3, h, w * 0.3), c(240, 230, 210))
            box(n, (x, h, z), (w, w * 0.35, w), col, True, shape="Rounded")
            for k in range(3):
                box(n, (x + (k - 1) * w * 0.25, h + w * 0.19, z), (w * 0.15, 0.2, w * 0.15), c(255, 250, 230), False)
        # mossy temple ruin with vines
        n = "Ruin"
        box(n, (0, 0.8, 0), (8, 1.6, 6), ST)
        for x in (-2.8, 2.8):
            box(n, (x, 4.5, 0), (1.8, 6, 1.8), ST2)
            box(n, (x, 7.8, 0), (2.4, 0.8, 2.4), ST)
        box(n, (0, 8.6, 0), (8, 1.2, 2.4), ST, tilt=4)
        box(n, (0, 9.4, 0), (8.4, 0.4, 2.8), MO)
        for x in (-2.8, 2.8, 0.6):
            box(n, (x + 0.9, 5, -0.95), (0.35, 6, 0.35), VN, False)
        box(n, (2.2, 2.2, 1.2), (1.6, 1.4, 1.6), ST2, tilt=12)
        box(n, (-3.4, 2, -1.6), (1.4, 1, 1.4), MO)
        # giant tropical flowers
        n = "BigFlower"
        box(n, (0, 0.5, 0), (4, 1, 4), L2)
        for x, z, col in ((0, 0, c(255, 80, 120)), (1.8, 1, c(255, 200, 60)), (-1.6, 1.2, c(180, 90, 255))):
            box(n, (x, 2.4, z), (0.5, 3.6, 0.5), L1, False)
            for k in range(5):
                a = k / 5 * math.tau
                box(n, (x + math.cos(a) * 0.9, 4.3, z + math.sin(a) * 0.9), (1.4, 0.3, 0.9), col, False, 0, -math.degrees(a))
            box(n, (x, 4.5, z), (0.8, 0.5, 0.8), c(255, 240, 120), False, shape="Ball")

    elif stage == "Abyss":
        CO, CO2, CO3, KL, KL2, WD, WD2, SH, PE, RK, BA, MT = c(255, 110, 120), c(255, 160, 90), c(200, 90, 230), c(60, 140, 80), c(40, 110, 64), c(110, 80, 56), c(86, 62, 44), c(230, 200, 220), c(250, 250, 255), c(80, 90, 110), c(200, 200, 190), c(120, 130, 140)
        n = "Coral"  # branching coral
        box(n, (0, 0.6, 0), (4, 1.2, 4), RK)
        for i in range(6):
            a = i / 6 * math.tau
            col = [CO, CO2, CO3][i % 3]
            spike(n, (math.cos(a) * 0.8, 1, math.sin(a) * 0.8), 6 + (i % 3), 1.1, [col], tilt=math.degrees(math.cos(a)) * 0.4, lean=-math.degrees(math.sin(a)) * 0.4, tiers=4)
            box(n, (math.cos(a) * 2.2, 5.5 + (i % 3), math.sin(a) * 2.2), (0.9, 0.9, 0.9), col, False, shape="Ball")
        n = "Kelp"  # tall kelp strands with leaves
        for x, z, h in ((0, 0, 16), (1.4, 0.8, 12), (-1.2, -0.6, 14)):
            for k in range(int(h / 2)):
                box(n, (x + math.sin(k * 0.7) * 0.5, 1 + k * 2, z), (0.6, 2.1, 0.6), KL if k % 2 else KL2, False)
                if k % 2 == 0:
                    box(n, (x + math.sin(k * 0.7) * 0.5 + 0.8, 1.4 + k * 2, z), (1.6, 0.3, 0.9), KL, False, tilt=-25)
        n = "Wreck"  # a broken ship hull half-sunk with a mast
        for k in range(6):
            box(n, (0, 0.8 + k * 0.9, k * 0.3), (10 - k * 0.6, 1, 4 + k * 0.4), WD if k % 2 else WD2, True, tilt=8)
        box(n, (2, 7, 1), (0.8, 12, 0.8), WD2, tilt=-15)
        box(n, (3.4, 11, 1), (4, 0.4, 0.4), WD2, tilt=-15)
        box(n, (-3, 4.6, 2.6), (0.4, 1.6, 1.6), c(40, 60, 80), False, shape="Cylinder", yaw=90)  # porthole
        box(n, (0.5, 4.6, 2.6), (0.4, 1.6, 1.6), c(40, 60, 80), False, shape="Cylinder", yaw=90)
        for i in range(6):
            box(n, (rng.uniform(-4, 4), rng.uniform(1, 5), rng.uniform(-1, 3)), (0.6, 0.4, 0.6), BA, False)  # barnacles
        n = "Clam"  # giant clam with a pearl
        box(n, (0, 1, 0), (6, 2, 5), SH, True, shape="Rounded")
        box(n, (0, 3.8, 1.6), (6, 2, 5), SH, True, shape="Rounded", lean=-40)
        for k in range(5):
            box(n, (-2.4 + k * 1.2, 2.1, -2.4), (0.6, 0.4, 0.6), c(240, 170, 200), False)
        box(n, (0, 2.6, -0.4), (2, 2, 2), PE, False, shape="Ball")
        n = "Anchor"  # rusty anchor stuck in the sand with chain
        box(n, (0, 4, 0), (0.9, 8, 0.9), MT)
        box(n, (0, 7.6, 0), (3.2, 0.6, 0.6), MT)
        box(n, (0, 8.6, 0), (0.5, 1.6, 1.6), MT, False, shape="Cylinder", yaw=90)
        for s in (-1, 1):
            box(n, (s * 1.8, 1, 0), (3, 0.8, 0.8), MT, tilt=-s * 30)
            spike(n, (s * 3.0, 1.6, 0), 1.6, 0.8, [MT], tilt=-s * 35, tiers=2)
        for k in range(5):
            box(n, (1.2 + k * 0.8, 6.6 - k * 1.2, 0.4), (0.7, 0.4, 0.7), c(140, 100, 70), False, shape="Cylinder", tilt=90)
        n = "ReefRock"  # rock with barnacles, starfish and anemones
        box(n, (0, 1.6, 0), (6, 3.2, 5), RK)
        box(n, (1, 3.8, 0.4), (3.6, 1.6, 3), c(96, 106, 126))
        for i in range(8):
            box(n, (rng.uniform(-2.6, 2.6), rng.uniform(1, 4.4), rng.uniform(-2.4, 2.4)), (0.6, 0.4, 0.6), BA, False)
        for k in range(5):  # starfish
            a = k / 5 * math.tau
            box(n, (-1 + math.cos(a) * 0.6, 3.25, -1 + math.sin(a) * 0.6), (1.2, 0.3, 0.4), c(255, 140, 60), False, 0, -math.degrees(a))
        for x in (1.6, -1.8):  # anemones
            for k in range(6):
                a = k / 6 * math.tau
                box(n, (x + math.cos(a) * 0.4, 4.9, 0.8 + math.sin(a) * 0.4), (0.25, 1.2, 0.25), CO3, False, tilt=math.degrees(math.cos(a)) * 0.4)

    elif stage == "Candy":
        RD, WH, PK, PK2, YL, GR, BL, BR, CR, CH = c(230, 50, 60), c(255, 250, 250), c(255, 130, 190), c(240, 100, 170), c(255, 220, 80), c(110, 220, 120), c(110, 190, 255), c(150, 90, 50), c(255, 240, 220), c(110, 60, 30)
        n = "CandyCane"
        for k in range(10):
            box(n, (0, 0.8 + k * 1.5, 0), (1.6, 1.6, 1.6), RD if k % 2 else WH)
        for k in range(6):
            a = k / 5 * math.pi
            box(n, (-2 + math.cos(a) * 2, 15.6 + math.sin(a) * 2, 0), (1.6, 1.6, 1.6), RD if k % 2 else WH)
        n = "LollipopTree"
        box(n, (0, 5, 0), (0.8, 10, 0.8), WH)
        box(n, (0, 12, 0), (1.4, 7, 7), PK, False, shape="Cylinder", yaw=90)
        for k in range(4):
            box(n, (0, 12, -0.75 - k * 0.02), (0.2, 6 - k * 1.4, 6 - k * 1.4), [WH, YL, PK2, BL][k], False, shape="Cylinder", yaw=90)
        box(n, (0, 9, 0), (2.4, 0.6, 0.6), PK2, False)  # ribbon
        n = "Gumdrops"
        for x, z, s, col in ((0, 0, 3, GR), (2.4, 1, 2.2, RD), (-2.2, 0.8, 2.4, YL), (0.8, -2, 1.8, BL), (-1, 2.2, 1.6, PK)):
            box(n, (x, s * 0.4, z), (s, s * 0.8, s), col, True, shape="Rounded")
            box(n, (x, s * 0.85, z), (s * 0.5, s * 0.3, s * 0.5), col, True, shape="Rounded")
        n = "Cupcake"
        box(n, (0, 2.2, 0), (4.4, 7, 7), PK2, True, shape="Cylinder", tilt=90)
        for i in range(10):  # wrapper ridges
            a = i / 10 * math.tau
            box(n, (math.cos(a) * 3.5, 2.2, math.sin(a) * 3.5), (0.5, 4.4, 1.2), PK, False, 0, -math.degrees(a))
        box(n, (0, 5.4, 0), (7.6, 2.4, 7.6), CR, True, shape="Rounded")
        box(n, (0, 7.2, 0), (5.4, 2, 5.4), CR, True, shape="Rounded")
        box(n, (0, 8.6, 0), (3, 1.6, 3), CR, True, shape="Rounded")
        box(n, (0, 10, 0), (1.8, 1.8, 1.8), RD, False, shape="Ball")  # cherry
        for i in range(14):
            box(n, (rng.uniform(-3, 3), rng.uniform(5.8, 8.6), rng.uniform(-3, 3)), (0.5, 0.2, 0.2), [YL, BL, GR, RD][i % 4], False, yaw=rng.uniform(0, 180))
        n = "Donut"
        for i in range(14):
            a = i / 14 * math.tau
            box(n, (math.cos(a) * 3, 3.6 + math.sin(a) * 3, 0), (2.4, 2.4, 2.6), BR, True)
            box(n, (math.cos(a) * 3, 3.6 + math.sin(a) * 3, -1.0), (2.2, 2.2, 0.8), PK, False)
        box(n, (0, 0.4, 0), (4, 0.8, 3), CH)
        n = "IceCream"
        for k in range(6):
            w = 1 + k * 0.6
            box(n, (0, 0.8 + k * 1.4, 0), (w, 1.5, w), c(220, 170, 100))
        for k, col in enumerate((PK, WH, c(150, 90, 50))):
            box(n, (0, 10 + k * 2.4, 0), (5 - k * 0.8, 2.6, 5 - k * 0.8), col, True, shape="Ball")
        box(n, (0, 16.6, 0), (1.4, 1.4, 1.4), RD, False, shape="Ball")

    elif stage == "Crystal":
        C1, C2, C3, C4, RK, RK2, WH = c(130, 230, 255), c(200, 150, 255), c(160, 255, 230), c(255, 170, 230), c(80, 86, 110), c(64, 70, 92), c(240, 250, 255)
        n = "BigCluster"
        box(n, (0, 1, 0), (7, 2, 6), RK)
        for i in range(9):
            a = i / 9 * math.tau
            r = 0 if i == 0 else 1.8
            spike(n, (math.cos(a) * r, 1.6, math.sin(a) * r), 10 if i == 0 else rng.uniform(4, 7), 2.4 if i == 0 else 1.5,
                  [[C1, C3, WH], [C2, C4, WH], [C3, C1, WH]][i % 3], tilt=0 if i == 0 else math.degrees(math.cos(a)) * 0.5,
                  lean=0 if i == 0 else -math.degrees(math.sin(a)) * 0.5, tiers=4)
        n = "Geode"
        box(n, (0, 2, 0), (7, 4, 6), RK)
        box(n, (0, 4.4, 0.6), (5, 1.6, 4), RK2)
        box(n, (0, 2.6, -2.8), (4.6, 2.8, 0.6), c(60, 30, 90), False)
        for i in range(10):
            spike(n, (rng.uniform(-1.8, 1.8), rng.uniform(1.4, 3.6), -2.6), rng.uniform(0.8, 1.6), 0.5, [[C2], [C1], [C4]][i % 3], lean=-90, tiers=1)
        n = "CrystalTree"
        box(n, (0, 4, 0), (1.4, 8, 1.4), RK2)
        for i in range(7):
            a = i / 7 * math.tau
            spike(n, (0, 6 + (i % 3), 0), rng.uniform(3, 5), 1, [[C1, WH], [C2, WH], [C3, WH]][i % 3], tilt=math.degrees(math.cos(a)) * 0.9, lean=-math.degrees(math.sin(a)) * 0.9, tiers=2)
        n = "ShardPillar"
        box(n, (0, 0.6, 0), (4, 1.2, 4), RK)
        spike(n, (0, 1.2, 0), 14, 2.6, [C2, C1, C3, WH], tiers=5)
        for i in range(4):
            a = i / 4 * math.tau + 0.4
            spike(n, (math.cos(a) * 1.6, 1.2, math.sin(a) * 1.6), 4, 1, [C4, WH], tilt=math.degrees(math.cos(a)) * 0.3, lean=-math.degrees(math.sin(a)) * 0.3, tiers=2)
        n = "SmallShards"
        box(n, (0, 0.3, 0), (4, 0.6, 3), RK2)
        for i in range(6):
            spike(n, (rng.uniform(-1.6, 1.6), 0.6, rng.uniform(-1.2, 1.2)), rng.uniform(1.5, 3), 0.8, [[C1], [C2], [C3], [C4]][i % 4], tilt=rng.uniform(-30, 30), tiers=2)
        n = "CrystalArch"
        for s in (-1, 1):
            box(n, (s * 4, 4, 0), (2.4, 8, 2.4), RK)
            spike(n, (s * 4, 8, 0), 4, 2.2, [C1, C3], tilt=-s * 35, tiers=3)
        box(n, (0, 10.4, 0), (6, 1.6, 2), C2)
        for x in (-2, 0, 2):
            spike(n, (x, 9.6, 0), 1.6, 0.6, [WH, C4], tilt=180, tiers=2)

    elif stage == "Wasteland":
        YW, RU, RU2, MT, MT2, TX, BK, TR, WD, DS = c(240, 210, 60), c(150, 90, 50), c(120, 70, 40), c(120, 120, 130), c(90, 92, 100), c(170, 255, 60), c(30, 30, 34), c(40, 40, 44), c(90, 74, 56), c(160, 150, 110)
        n = "Barrels"
        for x, z, y, col in ((0, 0, 0, YW), (2.2, 0.4, 0, RU), (-2.0, 0.8, 0, YW), (0.9, 0.4, 3.0, RU), (-1.0, 0.6, 3.0, YW)):
            box(n, (x, y + 1.5, z), (3, 2, 2), col, True, shape="Cylinder", tilt=90)
            box(n, (x, y + 2.2, z), (0.3, 2.1, 2.1), BK, False, shape="Cylinder", tilt=90)
            box(n, (x, y + 0.8, z), (0.3, 2.1, 2.1), BK, False, shape="Cylinder", tilt=90)
        box(n, (0, 0.1, -1.8), (5, 0.2, 2.4), TX, False)  # spill
        n = "WreckedCar"
        box(n, (0, 1.6, 0), (5, 2, 10), RU)
        box(n, (0, 3.2, 0.8), (4.6, 1.6, 5), RU2, tilt=6)
        box(n, (0, 3.2, -1.4), (4.2, 1.2, 0.3), c(60, 80, 90), False)  # cracked windshield
        for x in (-2.6, 2.6):
            for z in (-3.4, 3.4):
                box(n, (x, 1, z), (1.4, 2, 2), TR, False, shape="Cylinder")
        box(n, (0, 1.8, -5.1), (4, 1, 0.4), MT)
        box(n, (1.4, 4.2, 2.4), (0.6, 0.6, 3), MT, False, tilt=30)
        n = "DeadTree"
        box(n, (0, 5, 0), (2, 10, 2), WD, tilt=6)
        for k, (dx, y, t) in enumerate(((1.6, 9.6, -40), (-1.6, 8.4, 45), (0.4, 11.4, 15), (2.4, 11.8, -60))):
            box(n, (dx, y, 0.2 * k), (1, 4 - k * 0.4, 1), WD, tilt=t)
        n = "Pipes"
        box(n, (0, 1.5, 0), (10, 2, 2), MT, True, shape="Cylinder", yaw=90)
        box(n, (0, 1.5, -5.2), (0.6, 2.6, 2.6), MT2, False, shape="Cylinder", yaw=90)
        box(n, (0, 1.5, 5.2), (0.6, 2.6, 2.6), MT2, False, shape="Cylinder", yaw=90)
        box(n, (0, 4.5, 4.6), (6, 2, 2), RU, True, shape="Cylinder", tilt=90)
        box(n, (0, 1.4, -5.6), (0.3, 1.4, 1.4), TX, False, shape="Cylinder", yaw=90)
        box(n, (0, 0.1, -7), (3, 0.2, 3), TX, False)  # toxic puddle out of the pipe
        n = "Tires"
        for k in range(4):
            box(n, (rng.uniform(-0.3, 0.3), 0.6 + k * 1.1, rng.uniform(-0.3, 0.3)), (1.1, 3.4, 3.4), TR, True, shape="Cylinder", tilt=90)
        box(n, (2.8, 0.9, 1), (1.1, 3.2, 3.2), TR, True, shape="Cylinder", tilt=70)
        n = "WarnSign"  # hazard sign (stripes, no text)
        box(n, (0, 3, 0), (0.5, 6, 0.5), MT2)
        box(n, (0, 6.5, 0), (3.6, 3.6, 0.3), YW, False, yaw=45, lean=0, tilt=45)
        for k in range(3):
            box(n, (0, 6.5, -0.2), (0.4, 3.4, 0.1), BK, False, tilt=45 + k * 0)
        box(n, (0, 0.3, 0), (3, 0.6, 3), DS)

    elif stage == "Shadow":
        S1, S2, S3, PU, PU2, BN, GR, WD, FL = c(40, 32, 56), c(30, 24, 44), c(60, 50, 80), c(170, 70, 255), c(120, 40, 200), c(220, 215, 200), c(80, 76, 90), c(40, 30, 40), c(200, 120, 255)
        n = "GothicPillar"
        box(n, (0, 0.8, 0), (4, 1.6, 4), S3)
        box(n, (0, 7, 0), (2.6, 11, 2.6), S1)
        for i in range(4):
            a = i / 4 * math.tau
            box(n, (math.cos(a) * 1.4, 7, math.sin(a) * 1.4), (0.4, 11, 0.4), S3, False)
        box(n, (0, 12.9, 0), (3.4, 1, 3.4), S3)
        for i in range(4):
            a = i / 4 * math.tau + 0.78
            spike(n, (math.cos(a) * 1.3, 13.4, math.sin(a) * 1.3), 2.4, 0.9, [S2, PU], tiers=2)
        box(n, (0, 9, -1.35), (1, 1.6, 0.2), PU, False)  # glowing rune
        n = "TwistedTree"
        for k in range(6):
            box(n, (math.sin(k * 0.8) * 0.7, 1 + k * 1.8, 0), (1.8 - k * 0.15, 2, 1.8 - k * 0.15), WD, tilt=math.sin(k) * 12)
        for k, (dx, y, t) in enumerate(((2, 9, -50), (-1.8, 8, 55), (0.6, 11.6, 20), (2.6, 11.4, -70), (-2.4, 10.6, 70))):
            spike(n, (dx * 0.5, y, 0.3 * k), 4, 0.9, [WD, S1], tilt=t, tiers=3)
        for k in range(4):
            box(n, (rng.uniform(-2, 2), rng.uniform(8, 11), rng.uniform(-1, 1)), (0.6, 0.6, 0.6), PU, False, shape="Ball")
        n = "Tombstones"
        for x, z, h, t in ((0, 0, 4, 0), (3, 1, 3, 8), (-2.8, 0.6, 3.4, -10)):
            box(n, (x, h / 2, z), (2.2, h, 0.8), GR, True, t)
            box(n, (x, h + 0.2, z), (2.2, 0.8, 0.8), GR, True, t, shape="Rounded")
            box(n, (x, h * 0.6, z - 0.42), (0.3, 1.4, 0.1), S2, False)
            box(n, (x, h * 0.7, z - 0.42), (1, 0.3, 0.1), S2, False)
        box(n, (0, 0.2, -1.4), (8, 0.4, 2.2), c(50, 60, 40))
        n = "Lantern"
        box(n, (0, 5, 0), (0.6, 10, 0.6), S2)
        box(n, (1.2, 9.8, 0), (2.8, 0.4, 0.4), S2)
        box(n, (2.4, 8.2, 0), (1.6, 2.4, 1.6), S3)
        box(n, (2.4, 8.2, 0), (1.2, 1.8, 1.7), FL, False)
        box(n, (2.4, 9.6, 0), (1.2, 0.6, 1.2), S2)
        box(n, (0, 0.4, 0), (2.4, 0.8, 2.4), S3)
        n = "SpikeFence"
        for k in range(6):
            x = -5 + k * 2
            box(n, (x, 2.5, 0), (0.5, 5, 0.5), S2)
            spike(n, (x, 5, 0), 1.4, 0.7, [S3, PU], tiers=2)
        for y in (1.4, 3.8):
            box(n, (0, y, 0), (11, 0.4, 0.4), S3)
        n = "BonePile"
        box(n, (0, 0.8, 0), (2.2, 2, 2.2), BN, True, shape="Rounded")  # skull
        box(n, (-0.5, 1, -1.1), (0.6, 0.6, 0.2), S2, False)
        box(n, (0.5, 1, -1.1), (0.6, 0.6, 0.2), S2, False)
        for i in range(7):
            box(n, (rng.uniform(-3, 3), 0.3, rng.uniform(-2, 2)), (rng.uniform(2, 3.4), 0.5, 0.6), BN, False, yaw=rng.uniform(0, 180))
    return P


if __name__ == "__main__":
    out, stage = sys.argv[1], sys.argv[2]
    props = kit(stage)
    json.dump({k: {"pivot": [0] * 12, "parts": v} for k, v in props.items()}, open(out, "w"))
    print(stage, {k: len(v) for k, v in props.items()})
