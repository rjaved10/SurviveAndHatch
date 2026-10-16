"""SET-PIECE prop kits v4 (one file per stage in tools/setpieces/<Stage>.py).
python tools/stage_props_v3.py <out.json> <Stage>
Each tools/setpieces/<Stage>.py defines  build(box, spike, c, rng)  and makes its props with:
  box(name, pos, size, col, stud=True, tilt=0, yaw=0, shape="Block"|"Cylinder"|"Ball"|"Ellipsoid"|"Rounded", lean=0,
      mat="SmoothPlastic" ("Neon" parts are NOT baked: they stay live glowing parts, e.g. the treadmill trims))
  spike(name, pos, length, width, cols, tilt=0, yaw=0, tiers=3, stud=False, lean=0)
Stud units, pivot at the bottom centre (y=0 = ground), front = -Z. Cylinder axis = local X
(vertical cylinder: size (h, d, d) with tilt=90).
Then bake: bash tools/bake_setpieces.sh <Stage> [Prop ...]
"""
import importlib.util
import json
import math
import os
import random
import sys


def c(r, g, b):
    return [r / 255, g / 255, b / 255]


def kit(stage):
    rng = random.Random(77)
    P = {}

    def box(name, pos, size, col, stud=True, tilt=0.0, yaw=0.0, shape="Block", lean=0.0, mat="SmoothPlastic", tag="p"):
        a, b, l = math.radians(tilt), math.radians(yaw), math.radians(lean)
        Rz = [[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1]]
        Rx = [[1, 0, 0], [0, math.cos(l), -math.sin(l)], [0, math.sin(l), math.cos(l)]]
        Ry = [[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]]

        def mm(A, B):
            return [[sum(A[i][k] * B[k][j] for k in range(3)) for j in range(3)] for i in range(3)]

        R = mm(Ry, mm(Rx, Rz))
        P.setdefault(name, []).append(
            {"n": tag, "shape": shape, "size": list(size), "cf": [*pos, *[R[i][j] for i in range(3) for j in range(3)]],
             "col": col, "tr": 0, "mat": mat, "stud": stud and shape in ("Block", "Rounded", "Ellipsoid", "Facet", "Soft"),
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

    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "setpieces", stage + ".py")
    spec = importlib.util.spec_from_file_location("sp_" + stage, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.build(box, spike, c, rng)
    return P


if __name__ == "__main__":
    out, stage = sys.argv[1], sys.argv[2]
    props = kit(stage)
    json.dump({k: {"pivot": [0] * 12, "parts": v} for k, v in props.items()}, open(out, "w"))
    print(stage, {k: len(v) for k, v in props.items()})
