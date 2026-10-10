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

    def box(name, pos, size, col, stud=True):
        P.setdefault(name, []).append(
            {"n": "p", "shape": "Block", "size": list(size), "cf": [*pos, 1, 0, 0, 0, 1, 0, 0, 0, 1],
             "col": col, "tr": 0, "mat": "SmoothPlastic", "stud": stud, "tile": 1, "live": []}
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
    return P


if __name__ == "__main__":
    out, stage = sys.argv[1], sys.argv[2]
    props = kit(stage)
    json.dump({k: {"pivot": [0] * 12, "parts": v} for k, v in props.items()}, open(out, "w"))
    print(stage, {k: len(v) for k, v in props.items()})
