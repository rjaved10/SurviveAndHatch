"""Stage prop kits (blocky, studded, like the reference): writes a parts dump that
tools/blender_parts_bake.py bakes into one mesh per prop.
python tools/stage_props.py <out.json> <stage>
Each prop: blocks in stud units, pivot at the bottom centre, front = -Z.
"""
import json
import random
import sys


def c(r, g, b):
    return [r / 255, g / 255, b / 255]


def kit(stage):
    rng = random.Random(7)
    P = {}

    def box(name, pos, size, col, stud=True, tilt=0.0, yaw=0.0, shape="Block"):
        # tilt = degrees about Z, then yaw about Y (Roblox axes): R = Ry(yaw) * Rz(tilt)
        import math
        a, b = math.radians(tilt), math.radians(yaw)
        ca, sa, cb, sb = math.cos(a), math.sin(a), math.cos(b), math.sin(b)
        R = [cb * ca, -cb * sa, sb, sa, ca, 0, -sb * ca, sb * sa, cb]
        P.setdefault(name, []).append(
            {"n": "p", "shape": shape, "size": list(size), "cf": [*pos, *R],
             "col": col, "tr": 0, "mat": "SmoothPlastic", "stud": stud and shape == "Block", "tile": 1, "live": []}
        )

    def leafy_tree(name, trunk, leaves, h, w):
        # chunky trunk with a couple of branches, then stacked leaf blocks
        box(name, (0, h * 0.25, 0), (w * 0.22, h * 0.5, w * 0.22), trunk)
        box(name, (w * 0.16, h * 0.42, 0), (w * 0.3, w * 0.12, w * 0.12), trunk)
        box(name, (-w * 0.14, h * 0.5, w * 0.05), (w * 0.26, w * 0.12, w * 0.12), trunk)
        for i, (dx, dy, dz, s) in enumerate([(0, 0.62, 0, 1), (0.25, 0.55, 0.12, 0.65), (-0.27, 0.58, -0.1, 0.62),
                                            (0.05, 0.82, 0.05, 0.62), (0.18, 0.7, -0.2, 0.5), (-0.15, 0.74, 0.22, 0.48)]):
            box(name, (dx * w, dy * h, dz * w), (w * 0.62 * s, h * 0.26 * s, w * 0.62 * s), leaves[i % len(leaves)])

    def rock(name, cols, s):
        box(name, (0, s * 0.3, 0), (s * 1.2, s * 0.6, s), cols[0])
        box(name, (s * 0.2, s * 0.7, 0.05 * s), (s * 0.7, s * 0.4, s * 0.7), cols[1])
        box(name, (-s * 0.45, s * 0.2, s * 0.3), (s * 0.5, s * 0.4, s * 0.5), cols[1])

    if stage == "Meadow":
        TR, L1, L2, L3 = c(150, 58, 72), c(92, 186, 58), c(72, 156, 48), c(112, 204, 70)
        leafy_tree("TreeTall", TR, [L1, L2, L3], 20, 14)
        leafy_tree("TreeWide", TR, [L2, L1, L3], 15, 16)
        rock("Rock", [c(112, 118, 134), c(132, 138, 152)], 4)
        # bush: three leaf blocks
        for dx, dy, s in [(0, 1.2, 3.2), (1.6, 0.9, 2.4), (-1.5, 0.8, 2.2)]:
            box("Bush", (dx, dy, 0), (s, s * 0.8, s), [L1, L2, L3][int(dx) % 3])
        # flower patch: little stems with coloured heads
        box("Flowers", (0, 0.2, 0), (5, 0.4, 3), L2)
        for i in range(6):
            x, z = rng.uniform(-2, 2), rng.uniform(-1, 1)
            box("Flowers", (x, 0.9, z), (0.3, 1.0, 0.3), L3, False)
            box("Flowers", (x, 1.5, z), (0.8, 0.6, 0.8), [c(255, 220, 60), c(255, 120, 170), c(255, 255, 255)][i % 3], False)
    elif stage == "Desert":
        G1, G2, SA, SB, BR, BN = c(96, 170, 70), c(76, 146, 58), c(214, 180, 112), c(190, 152, 92), c(120, 82, 56), c(236, 230, 214)
        box("Cactus", (0, 6, 0), (3, 12, 3), G1)
        box("Cactus", (2.6, 5, 0), (2.4, 2, 2), G2)
        box("Cactus", (3.4, 7.5, 0), (2, 5, 2), G1)
        box("Cactus", (-2.5, 7, 0), (2.2, 2, 2), G2)
        box("Cactus", (-3.3, 9, 0), (2, 4.5, 2), G1)
        box("DeadTree", (0, 5, 0), (2.4, 10, 2.4), BR)
        box("DeadTree", (1.5, 10.5, 0), (2, 4, 2), BR, tilt=-25)
        box("DeadTree", (-1.8, 9.5, 0.4), (1.6, 4.5, 1.6), BR, tilt=30)
        box("DeadTree", (3.6, 12.6, 0), (1.2, 3, 1.2), BR, tilt=-50)
        box("DeadTree", (0.2, 11.5, -1.6), (1.2, 3.5, 1.2), BR, tilt=10, yaw=90)
        box("SandRock", (0, 1.4, 0), (6, 2.8, 4.5), SA)
        box("SandRock", (0.8, 3.4, 0.2), (4, 1.6, 3.2), SB)
        box("SandRock", (-2.4, 1, 1.6), (2.4, 2, 2.4), SB)
        box("Bones", (0, 1.1, 0), (2.2, 2, 2.2), BN)
        box("Bones", (0, 0.6, -1.3), (1.6, 0.8, 0.6), BN)
        box("Bones", (2.4, 0.3, 0.6), (3, 0.5, 0.6), BN, yaw=30)
        box("Bones", (-2.2, 0.3, 0.9), (2.6, 0.5, 0.6), BN, yaw=-40)
        box("SmallCactus", (0, 1.6, 0), (1.8, 3.2, 1.8), G1)
        box("SmallCactus", (1.3, 1.7, 0), (1.2, 1.2, 1.2), G2)
    elif stage == "Frozen":
        W, D1, D2, I1, I2, TR = c(240, 246, 255), c(46, 112, 84), c(36, 92, 70), c(150, 214, 255), c(110, 186, 245), c(110, 74, 58)
        for name, h in (("Pine", 1.0), ("PineTall", 1.3)):
            box(name, (0, 2 * h, 0), (2, 4 * h, 2), TR)
            for i, (w, y) in enumerate([(10, 5), (7.5, 8.5), (5, 11.5)]):
                box(name, (0, y * h, 0), (w, 2.6 * h, w), D1 if i % 2 == 0 else D2)
                box(name, (0, y * h + 1.5 * h, 0), (w * 0.86, 0.5, w * 0.86), W)
            box(name, (0, 13.6 * h, 0), (2.2, 1.6, 2.2), W)
        box("IceRock", (0, 1.5, 0), (5.5, 3, 4.5), I1)
        box("IceRock", (1, 3.6, 0), (3.4, 1.8, 3), I2)
        box("IceRock", (0, 3.2, 0), (5.7, 0.4, 4.7), W)
        box("Crystals", (0, 2.5, 0), (1.6, 5, 1.6), I1, tilt=8)
        box("Crystals", (1.5, 1.7, 0.6), (1.2, 3.4, 1.2), I2, tilt=-20)
        box("Crystals", (-1.4, 1.4, -0.4), (1.1, 2.8, 1.1), I1, tilt=25, yaw=40)
        box("Crystals", (0, 0.25, 0), (4.4, 0.5, 3), W)
        box("Snowman", (0, 1.6, 0), (3.6, 3.2, 3.6), W)
        box("Snowman", (0, 4.2, 0), (2.6, 2.2, 2.6), W)
        box("Snowman", (0, 6, 0), (1.9, 1.7, 1.9), W)
        box("Snowman", (0, 6, -1.3), (0.4, 0.4, 1.2), c(255, 140, 40))
        box("Snowman", (0, 7.1, 0), (2.2, 0.4, 2.2), c(40, 40, 50))
        box("Snowman", (0, 7.7, 0), (1.4, 1.1, 1.4), c(40, 40, 50))
    elif stage == "Volcano":
        BK, BK2, OR, YE, CH = c(52, 46, 52), c(70, 62, 66), c(255, 110, 30), c(255, 200, 60), c(40, 34, 36)
        box("BurntTree", (0, 5, 0), (2.4, 10, 2.4), CH)
        box("BurntTree", (1.6, 10, 0), (1.8, 4, 1.8), CH, tilt=-30)
        box("BurntTree", (-1.7, 9, 0), (1.6, 4, 1.6), CH, tilt=35)
        box("BurntTree", (0, 3, -1.25), (0.6, 2.4, 0.2), OR, False)
        box("BurntTree", (1.25, 6, 0), (0.2, 2, 0.6), OR, False)
        box("Basalt", (0, 4, 0), (3, 8, 3), BK)
        box("Basalt", (2.6, 2.6, 0.8), (2.6, 5.2, 2.6), BK2)
        box("Basalt", (-2.2, 3.2, -0.6), (2.4, 6.4, 2.4), BK)
        box("Basalt", (0, 8.1, 0), (2.6, 0.3, 2.6), OR, False)
        box("LavaRock", (0, 1.4, 0), (6, 2.8, 5), BK)
        box("LavaRock", (0, 2.85, 0), (4, 0.2, 3.2), OR, False)
        box("LavaRock", (-2.4, 2.4, 1.4), (2.2, 2.2, 2.2), BK2)
        box("Embers", (0, 0.6, 0), (4, 1.2, 3), BK2)
        box("Embers", (0.6, 1.4, 0.2), (1.4, 0.8, 1.4), OR, False)
        box("Embers", (-0.9, 1.3, -0.4), (1, 0.6, 1), YE, False)
    elif stage == "Storm":
        GR, GR2, DK, ME, YE, BL = c(96, 100, 112), c(120, 124, 136), c(60, 62, 72), c(150, 156, 170), c(255, 230, 60), c(70, 120, 200)
        box("StormTree", (0, 5, 0), (2.4, 10, 2.4), DK, tilt=8)
        box("StormTree", (-1.6, 10.4, 0), (1.8, 4.5, 1.8), DK, tilt=40)
        box("StormTree", (1.8, 9.2, 0.3), (1.4, 3.6, 1.4), DK, tilt=-35)
        box("StormTree", (-3.6, 12.2, 0), (1.1, 2.6, 1.1), DK, tilt=60)
        box("Rod", (0, 0.8, 0), (3, 1.6, 3), GR)
        box("Rod", (0, 7, 0), (0.7, 11, 0.7), ME)
        box("Rod", (0, 12.8, 0), (1.2, 0.8, 1.2), YE, False)
        box("Rod", (0, 10, 0), (3, 0.4, 0.4), ME)
        box("StormRock", (0, 1.6, 0), (6, 3.2, 5), GR)
        box("StormRock", (1, 3.9, 0.3), (3.6, 1.6, 3.2), GR2)
        box("StormRock", (-2.6, 1.2, 1.5), (2.4, 2.4, 2.4), GR2)
        box("Puddle", (0, 0.12, 0), (6, 0.24, 4), BL, False)
        box("Puddle", (2.2, 0.7, 1.2), (1.6, 1.4, 1.6), GR2)
    elif stage == "Cosmic":
        P1, CY, PK, DK, WH, ST = c(150, 80, 230), c(80, 230, 255), c(255, 110, 220), c(54, 40, 82), c(230, 220, 255), c(60, 180, 140)
        box("Crystal", (0, 5, 0), (2.6, 10, 2.6), P1, tilt=6)
        box("Crystal", (2.2, 3.6, 0.6), (2, 7.2, 2), CY, tilt=-22)
        box("Crystal", (-2, 3.2, -0.5), (1.8, 6.4, 1.8), PK, tilt=24, yaw=30)
        box("Crystal", (0, 0.5, 0), (6, 1, 5), DK)
        box("AlienPlant", (0, 5, 0), (1.2, 10, 1.2), ST)
        box("AlienPlant", (0, 10.8, 0), (4, 4, 4), CY, shape="Ball")
        box("AlienPlant", (1.8, 6, 0), (1.2, 0.6, 0.6), ST)
        box("AlienPlant", (2.8, 6.4, 0), (2, 2, 2), PK, shape="Ball")
        box("Asteroid", (0, 1.8, 0), (6, 3.6, 5), DK)
        box("Asteroid", (0.6, 4, 0.4), (3.8, 1.8, 3), c(80, 64, 116))
        box("Asteroid", (-2.4, 1.2, 1.6), (2.2, 2.2, 2.2), c(80, 64, 116))
        box("Asteroid", (1.2, 3.65, -1.8), (1.2, 0.3, 1.2), CY, False)
        box("Shroom", (0, 1.6, 0), (1.2, 3.2, 1.2), WH)
        box("Shroom", (0, 3.6, 0), (4, 1.2, 4), PK)
        box("Shroom", (1.6, 0.9, 1), (0.8, 1.8, 0.8), WH)
        box("Shroom", (1.6, 2, 1), (2, 0.7, 2), P1)
    return P


if __name__ == "__main__":
    out, stage = sys.argv[1], sys.argv[2]
    props = kit(stage)
    json.dump({k: {"pivot": [0] * 12, "parts": v} for k, v in props.items()}, open(out, "w"))
    print(stage, {k: len(v) for k, v in props.items()})
