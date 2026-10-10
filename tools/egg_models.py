"""COOL EGGS: a themed, studded egg for every egg (baked with blender_parts_bake.py, one mesh each).
python tools/egg_models.py <out_dir> -> eggs_kit.json
Kit units: the shell is 6 wide x 8 tall, bottom at y = 0 (the apply step scales it to the game's 2.1 tall).
Each egg wears its world: a leafy crown, cactus, icicles, lava cracks, lightning, a saturn ring, vines,
coral, icing, crystals, hazard bands, a crown...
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


EGGS = {
    "Meadow": (c(255, 244, 214), c(120, 210, 110)),
    "Desert": (c(240, 210, 150), c(220, 140, 60)),
    "Frozen": (c(220, 240, 255), c(120, 190, 255)),
    "Volcano": (c(70, 50, 48), c(255, 120, 30)),
    "Storm": (c(90, 96, 120), c(255, 230, 70)),
    "Cosmic": (c(40, 20, 80), c(150, 220, 255)),
    "Jungle": (c(50, 130, 60), c(190, 255, 80)),
    "Abyss": (c(30, 70, 140), c(80, 230, 255)),
    "Candy": (c(255, 190, 220), c(255, 255, 255)),
    "Crystal": (c(150, 220, 250), c(220, 160, 255)),
    "Wasteland": (c(100, 104, 70), c(170, 255, 60)),
    "Shadow": (c(30, 20, 46), c(200, 60, 255)),
    "Thunderstorm": (c(70, 40, 120), c(255, 230, 60)),
    "Secret": (c(20, 20, 24), c(255, 60, 80)),
}


def surf(y):
    """radius of the egg shell at height y (0..8): a slightly pointy egg"""
    t = (y - 3.4) / (4.6 if y > 3.4 else 3.4)
    return 3.0 * math.sqrt(max(0.0, 1 - t * t)) * (0.92 if y > 3.4 else 1.0)


def build():
    rng = random.Random(9)
    P = {}
    for key, (base, spot) in EGGS.items():
        parts = P.setdefault(key, [])

        def box(pos, size, col, stud=False, tilt=0, lean=0, yaw=0, shape="Block"):
            parts.append({"n": "p", "shape": shape, "size": list(size), "cf": [*pos, *rot(tilt, lean, yaw)],
                          "col": col, "tr": 0, "mat": "SmoothPlastic",
                          "stud": stud and shape in ("Block", "Rounded", "Ellipsoid"), "tile": 1, "live": []})

        def onShell(a, y, out=0.0):
            r = surf(y) + out
            return (math.cos(a) * r, y, math.sin(a) * r)

        def spike(pos, length, width, cols, tilt=0, lean=0, yaw=0, tiers=2):
            R = rot(tilt, lean, yaw)
            ux, uy, uz = R[1], R[4], R[7]
            seg = length / tiers
            for k in range(tiers):
                w = width * (1 - k / (tiers + 0.6))
                d = seg * (k + 0.5)
                box((pos[0] + ux * d, pos[1] + uy * d, pos[2] + uz * d), (w, seg * 1.08, w), cols[k % len(cols)], False, tilt, lean, yaw)

        # the shell (studded) + a band round its middle + spots
        box((0, 3.6, 0), (6, 8, 6), base, True, shape="Ellipsoid")
        for i in range(16):
            a = i / 16 * math.tau
            box(onShell(a, 2.6, 0.05), (1.25, 0.6, 0.4), spot, False, 0, 0, -math.degrees(a) + 90)
        for i in range(10):
            a, y = rng.uniform(0, math.tau), rng.uniform(4, 6.8)
            box(onShell(a, y, 0.02), (0.9, 0.9, 0.3), spot, False, 0, 0, -math.degrees(a) + 90, "Ellipsoid")

        # ...and its world
        if key == "Meadow":
            for i in range(6):  # leafy crown
                a = i / 6 * math.tau
                box((math.cos(a) * 0.9, 7.6, math.sin(a) * 0.9), (1.6, 0.3, 0.8), c(90, 190, 60), False, 25, 0, -math.degrees(a))
            for i, col in enumerate((c(255, 120, 170), c(255, 220, 60), c(255, 255, 255))):
                a = i / 3 * math.tau
                box((math.cos(a) * 0.7, 8.0, math.sin(a) * 0.7), (0.8, 0.5, 0.8), col, False, shape="Ball")
        elif key == "Desert":
            box((1.2, 7.4, 0), (0.8, 2.2, 0.8), c(90, 170, 70))
            box((1.7, 7.6, 0), (0.6, 0.9, 0.6), c(90, 170, 70), tilt=-50)
            box((0.6, 7.3, 0), (0.6, 0.8, 0.6), c(90, 170, 70), tilt=50)
            box((1.2, 8.6, 0), (0.6, 0.4, 0.6), c(255, 120, 170), False, shape="Ball")
        elif key == "Frozen":
            box((0, 7.0, 0), (4.0, 1.4, 4.0), c(250, 252, 255), True, shape="Ellipsoid")  # snow cap
            for i in range(10):  # icicles hanging off its middle
                a = i / 10 * math.tau
                x, y, z = onShell(a, 2.2, 0.1)
                spike((x, y, z), 1.4, 0.45, [c(170, 225, 255), c(220, 245, 255)], tilt=180)
        elif key == "Volcano":
            for i in range(9):  # glowing lava cracks
                a, y = rng.uniform(0, math.tau), rng.uniform(1.5, 6.5)
                box(onShell(a, y, 0.03), (rng.uniform(0.8, 1.8), 0.25, 0.25), c(255, 140, 30), False, rng.uniform(-60, 60), 0, -math.degrees(a) + 90)
            for i in range(5):  # obsidian spikes on top
                a = i / 5 * math.tau
                x, y, z = onShell(a, 6.6, -0.2)
                spike((x, y, z), 1.6, 0.7, [c(30, 24, 28), c(255, 120, 30)], tilt=-math.degrees(math.cos(a)) * 0.6, lean=math.degrees(math.sin(a)) * 0.6)
        elif key == "Storm":
            for s in (0, math.pi):  # two lightning bolts wrapping round it
                for k in range(5):
                    a = s + k * 0.5
                    box(onShell(a, 6.6 - k * 1.2, 0.05), (0.5, 1.4, 0.3), c(255, 235, 70), False, 30 if k % 2 else -30, 0, -math.degrees(a) + 90)
            box((0, 8.1, 0), (2.6, 0.9, 2.2), c(120, 126, 150), False, shape="Ellipsoid")  # little cloud on top
        elif key == "Cosmic":
            for i in range(24):  # a saturn ring
                a = i / 24 * math.tau
                box((math.cos(a) * 4.3, 3.8 + math.sin(a) * 0.6, math.sin(a) * 4.3), (1.2, 0.25, 0.6), (c(150, 220, 255), c(200, 140, 255))[i % 2], False, 8, 0, -math.degrees(a) + 90)
            for i in range(6):
                a, y = rng.uniform(0, math.tau), rng.uniform(1.5, 6.5)
                box(onShell(a, y, 0.05), (0.5, 0.5, 0.5), c(255, 255, 220), False, 45, 45, 0)
        elif key == "Jungle":
            for k in range(14):  # a vine spiralling round it
                a = k * 0.55
                y = 0.8 + k * 0.5
                box(onShell(a, y, 0.1), (0.9, 0.35, 0.35), c(70, 150, 50), False, 20, 0, -math.degrees(a) + 90)
                if k % 3 == 0:
                    box(onShell(a, y, 0.35), (0.9, 0.2, 0.6), c(110, 200, 70), False, 30, 0, -math.degrees(a) + 90)
            box((0.6, 7.9, 0.3), (1.2, 0.6, 1.2), c(255, 90, 130), False, shape="Ball")
        elif key == "Abyss":
            for i in range(4):  # coral at the base
                a = i / 4 * math.tau + 0.4
                x, y, z = onShell(a, 1.0, 0.1)
                spike((x, y, z), 2, 0.6, [c(255, 110, 120), c(255, 170, 120)], tilt=-math.degrees(math.cos(a)) * 0.5, lean=math.degrees(math.sin(a)) * 0.5)
            for i in range(3):  # shells stuck on it
                a, y = i * 2.1, 3 + i * 1.2
                box(onShell(a, y, 0.15), (1, 0.8, 0.35), c(250, 220, 230), False, 0, 0, -math.degrees(a) + 90, "Ellipsoid")
            for i in range(5):  # bubbles rising
                box((rng.uniform(-1, 1), 8.4 + i * 0.6, rng.uniform(-1, 1)), (0.4 + i * 0.05,) * 3, c(200, 245, 255), False, shape="Ball")
        elif key == "Candy":
            for i in range(10):  # icing dripping off the top
                a = i / 10 * math.tau
                x, y, z = onShell(a, 6.2, 0.05)
                box((x, y - (i % 3) * 0.35, z), (0.8, 1.2 + (i % 3) * 0.6, 0.35), c(255, 250, 250), False, 0, 0, -math.degrees(a) + 90)
            box((0, 7.3, 0), (3.6, 1.4, 3.6), c(255, 250, 250), False, shape="Ellipsoid")
            for i in range(12):  # sprinkles
                a, y = rng.uniform(0, math.tau), rng.uniform(1.4, 5.6)
                box(onShell(a, y, 0.04), (0.6, 0.18, 0.18), (c(255, 80, 120), c(80, 200, 255), c(255, 230, 60), c(120, 230, 120))[i % 4], False, rng.uniform(0, 180), 0, -math.degrees(a) + 90)
            box((0, 8.2, 0), (0.9, 0.9, 0.9), c(230, 40, 60), False, shape="Ball")  # cherry
        elif key == "Crystal":
            for i in range(7):  # crystals growing out of it
                a, y = i / 7 * math.tau, 2.5 + (i % 3) * 1.6
                x, yy, z = onShell(a, y, -0.2)
                spike((x, yy, z), rng.uniform(1.6, 2.6), 0.8, [c(150, 230, 255), c(220, 160, 255)][i % 2:] + [c(240, 250, 255)],
                      tilt=-math.degrees(math.cos(a)) * 0.8, lean=math.degrees(math.sin(a)) * 0.8)
            spike((0, 7.4, 0), 2.2, 1.0, [c(200, 140, 255), c(240, 250, 255)])
        elif key == "Wasteland":
            for i in range(16):  # hazard stripes round the middle
                a = i / 16 * math.tau
                box(onShell(a, 4.2, 0.05), (1.2, 0.8, 0.3), (c(240, 210, 60), c(30, 30, 34))[i % 2], False, 30, 0, -math.degrees(a) + 90)
            for i in range(8):  # rivets
                a = i / 8 * math.tau + 0.2
                box(onShell(a, 3.4, 0.1), (0.35, 0.35, 0.35), c(120, 120, 130), False, shape="Ball")
            box((0, 8.0, 0), (1.2, 0.6, 1.2), c(170, 255, 60), False, shape="Cylinder", tilt=90)
        elif key == "Shadow":
            for i in range(7):  # a crown
                a = i / 7 * math.tau
                x, y, z = onShell(a, 6.8, 0.0)
                spike((x, y, z), 1.4 + (i % 2) * 0.6, 0.55, [c(240, 190, 60), c(255, 220, 120)])
            for i in range(5):  # glowing runes
                a, y = i / 5 * math.tau, 3.5
                box(onShell(a, y, 0.05), (0.3, 1.2, 0.2), c(200, 60, 255), False, 0, 0, -math.degrees(a) + 90)
        elif key == "Thunderstorm":
            for k in range(6):
                a = k * 0.6
                box(onShell(a, 7 - k * 1.1, 0.05), (0.6, 1.4, 0.3), c(255, 235, 60), False, 30 if k % 2 else -30, 0, -math.degrees(a) + 90)
            for i in range(5):  # spiky storm crown
                a = i / 5 * math.tau
                x, y, z = onShell(a, 6.6, -0.2)
                spike((x, y, z), 1.4, 0.6, [c(120, 80, 200), c(255, 235, 60)], tilt=-math.degrees(math.cos(a)) * 0.5, lean=math.degrees(math.sin(a)) * 0.5)
        elif key == "Secret":
            box(onShell(-math.pi / 2, 4.2, 0.08), (1.8, 2.2, 0.35), c(255, 60, 80), False, 0, 0, 180)  # a big ?
            for i in range(8):
                a, y = rng.uniform(0, math.tau), rng.uniform(1, 7)
                box(onShell(a, y, 0.06), (0.4, 0.4, 0.4), c(255, 60, 80), False, 45, 45, 0)
    return P


if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    P = build()
    json.dump({k: {"pivot": [0] * 12, "parts": v} for k, v in P.items()}, open(os.path.join(out, "eggs_kit.json"), "w"))
    print({k: len(v) for k, v in P.items()})
