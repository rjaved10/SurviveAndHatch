"""Guardians for stages 7-12, built from studded blocks (baked with blender_parts_bake.py), same format as
guardian_models.py: python tools/guardian_models_v2.py <out_dir> -> guardians_kit.json + guardians_faces.json
Roblox axes, studs, ground y = 0, front = -Z (apply_v5_guardians.luau turns them to face +Z).
  Jungle    = VENOM SERPENT: a giant coiled cobra, hood flared, fangs dripping venom
  Abyss     = KRAKEN: a huge domed head on a nest of curling suckered tentacles
  Candy     = GINGERBREAD TITAN: a giant iced gingerbread man with gumdrop buttons and a candy-cane club
  Crystal   = CRYSTAL GOLEM: a hulking golem grown out of glowing crystal clusters
  Wasteland = MUTANT BEAST: a hunched toxic brute with leaking barrels on its back and one huge arm
  Shadow    = SHADOW KING: a towering caped king with a golden crown and floating clawed hands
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
    rng = random.Random(21)
    P, F = {}, {}

    def kit(stage):
        parts = P.setdefault(stage, [])

        def box(pos, size, col, stud=True, tilt=0, lean=0, yaw=0, shape="Block"):
            parts.append({"n": "p", "shape": shape, "size": list(size), "cf": [*pos, *rot(tilt, lean, yaw)],
                          "col": col, "tr": 0, "mat": "SmoothPlastic",
                          "stud": stud and shape in ("Block", "Rounded", "Ellipsoid"), "tile": 1, "live": []})

        def spike(pos, length, width, cols, tilt=0, lean=0, yaw=0, tiers=3, stud=False):
            R = rot(tilt, lean, yaw)
            ux, uy, uz = R[1], R[4], R[7]
            seg = length / tiers
            for k in range(tiers):
                w = width * (1 - k / (tiers + 0.6))
                d = seg * (k + 0.5)
                box((pos[0] + ux * d, pos[1] + uy * d, pos[2] + uz * d), (w, seg * 1.08, w), cols[k % len(cols)], stud, tilt, lean, yaw)

        def chain(pts, size, cols, stud=True):
            """blocks along a path of points (tentacles, coils, tails)"""
            for i, (x, y, z) in enumerate(pts):
                s = size(i / max(len(pts) - 1, 1))
                box((x, y, z), (s, s, s), cols[i % len(cols)], stud, rng.uniform(-8, 8), rng.uniform(-8, 8), rng.uniform(0, 30))
        return box, spike, chain

    # =============================================================== JUNGLE: VENOM SERPENT
    box, spike, chain = kit("Jungle")
    G1, G2, G3, YB, BL, FG, VN, PK = c(70, 150, 60), c(52, 120, 46), c(96, 180, 70), c(240, 210, 60), c(30, 40, 30), c(245, 240, 225), c(170, 80, 230), c(230, 120, 140)
    # three coils of body, shrinking upward
    for ring_i, (y, r, s) in enumerate(((1.6, 6.2, 3.4), (4.4, 5.0, 3.0), (7.0, 3.8, 2.6))):
        n = 16 - ring_i * 3
        for i in range(n):
            a = i / n * math.tau + ring_i * 0.6
            col = YB if i % 4 == 0 else (G1 if (i + ring_i) % 2 else G2)
            box((math.cos(a) * r, y, math.sin(a) * r + 1.2), (s, s, s * 1.1), col, True, 0, 0, -math.degrees(a))
    # the neck rising and arching forward
    neck = [(0, 8.5 + k * 1.6, 0.5 - k * 0.55) for k in range(6)]
    chain(neck, lambda t: 2.8 - t * 0.5, [G1, YB, G2])
    # the flared hood behind the head
    for s in (-1, 1):
        for k in range(4):
            box((s * (1.8 + k * 0.9), 16.4 - k * 0.6, -2.0 + k * 0.25), (1.4, 4.4 - k * 0.6, 0.9), G3 if k % 2 else G2, True, s * (12 + k * 6))
    box((0, 16.6, -1.6), (3.6, 4.6, 0.8), YB)  # hood marking
    # head: wide wedge-ish skull
    box((0, 17.4, -3.6), (4.4, 2.6, 4.2), G1)
    box((0, 18.6, -3.2), (3.6, 1.0, 3.4), G2)
    box((0, 16.4, -4.4), (3.8, 1.0, 3.0), G2, True, 0, 18)  # lower jaw, open
    box((0, 17.0, -5.4), (3.0, 0.8, 0.5), BL, False)  # mouth
    for s in (-1, 1):
        spike((s * 1.0, 17.0, -5.5), 1.8, 0.6, [FG, FG], tilt=180, tiers=2)  # fangs
        box((s * 1.0, 15.2, -5.6), (0.35, 0.9, 0.35), VN, False)  # venom drips
        box((s * 1.0, 14.4, -5.6), (0.5, 0.5, 0.5), VN, False, shape="Ball")
    box((0, 16.6, -5.7), (0.4, 1.6, 0.25), PK, False)  # forked tongue
    box((0, 15.7, -5.7), (1.1, 0.3, 0.25), PK, False, tilt=0)
    # tail tip with a rattle curling out the back
    tail = [(5.4 - k * 0.3, 1.2 + k * 0.5, 6.0 + k * 0.9) for k in range(5)]
    chain(tail, lambda t: 2.0 - t * 1.2, [G2, YB])
    for k in range(3):
        box((3.9, 4.0 + k * 0.6, 10.6), (1.0 - k * 0.15, 0.6, 1.0 - k * 0.15), c(200, 170, 110))
    F["Jungle"] = {"y": 17.9, "z": -5.85, "w": 3.6, "eye": c(255, 220, 40), "eyes": 2}

    # =============================================================== ABYSS: KRAKEN
    box, spike, chain = kit("Abyss")
    K1, K2, K3, SU, BK, DK = c(170, 50, 90), c(140, 36, 74), c(200, 80, 120), c(255, 190, 200), c(60, 40, 40), c(30, 10, 30)
    # tentacles curling outward on the ground, then up
    for i in range(8):
        a = i / 8 * math.tau + 0.2
        pts = []
        for k in range(9):
            t = k / 8
            r = 3 + t * 8.5
            y = 1.0 + math.sin(t * math.pi) * 2.2 + (t > 0.75) * (t - 0.75) * 12
            curl = a + t * 0.6
            pts.append((math.cos(curl) * r, y, math.sin(curl) * r + 1))
        chain(pts, lambda t: 2.6 - t * 1.7, [K1, K2])
        for k in (2, 4, 6):  # suckers
            x, y, z = pts[k]
            box((x, y - 0.9, z), (0.7, 0.3, 0.7), SU, False, shape="Ball")
    # the mantle (big dome head) leaning back
    box((0, 8.5, 2.0), (10, 9, 10), K1, True, shape="Ellipsoid", lean=-15)
    box((0, 14.0, 3.6), (7, 5, 7), K3, True, shape="Ellipsoid", lean=-20)
    box((0, 17.0, 5.4), (4, 3, 4), K1, True, shape="Ellipsoid", lean=-25)
    for i in range(10):  # spots on the dome
        th, ph = rng.uniform(0, math.tau), rng.uniform(0.3, 1.4)
        box((math.sin(ph) * math.cos(th) * 5, 8.5 + math.cos(ph) * 4.6, 2 + math.sin(ph) * math.sin(th) * 5), (1.2, 0.3, 1.2), K3, False, shape="Ball")
    # face: brow ridge + beak
    box((0, 9.4, -2.8), (6.5, 1.4, 1.2), K2)
    box((0, 6.0, -3.0), (2.2, 2.0, 1.6), BK, False)
    spike((0, 5.6, -3.6), 1.6, 1.2, [BK, c(40, 25, 25)], lean=-90, tiers=2)
    for s in (-1, 1):  # two front tentacles raised, ready to grab
        pts = [(s * (3.5 + k * 0.6), 5 + k * 1.6, -2.5 - k * 0.8) for k in range(7)]
        chain(pts, lambda t: 2.2 - t * 1.2, [K1, K2])
    F["Abyss"] = {"y": 8.1, "z": -3.55, "w": 5.6, "eye": c(255, 230, 80), "eyes": 2}

    # =============================================================== CANDY: GINGERBREAD TITAN
    box, spike, chain = kit("Candy")
    GB, GB2, IC, PK, GR, BL, RD, YL = c(190, 120, 60), c(170, 104, 50), c(255, 250, 245), c(255, 120, 190), c(80, 210, 110), c(90, 170, 255), c(230, 50, 60), c(255, 220, 70)
    for s in (-1, 1):
        box((s * 2.6, 2.8, 0), (3.6, 5.6, 3.2), GB)  # legs
        box((s * 2.6, 0.7, -0.3), (4.0, 1.4, 3.8), GB2)
        box((s * 2.6, 4.6, -1.65), (3.0, 0.4, 0.3), IC, False)  # icing stripes
        box((s * 6.6, 10.8, 0), (5.2, 3.2, 3.2), GB, True, s * 20)  # arms
        box((s * 9.0, 9.4, 0), (2.6, 3.2, 3.2), GB2)
        box((s * 8.4, 12.4, -1.65), (2.6, 0.4, 0.3), IC, False, s * 20)
    box((0, 10, 0), (9.4, 9, 4.4), GB)  # body
    for k, col in enumerate((RD, GR, BL)):  # gumdrop buttons
        box((0, 12.6 - k * 2.4, -2.4), (1.6, 1.3, 1.0), col, False, shape="Ball")
    for y in (14.2, 5.8):  # icing zig-zag trims
        for i in range(8):
            box((-3.9 + i * 1.1, y + (0.3 if i % 2 else -0.3), -2.3), (1.2, 0.4, 0.3), IC, False, tilt=35 if i % 2 else -35)
    box((0, 18.2, 0), (7.6, 6.6, 4.4), GB, shape="Rounded")  # head
    box((0, 16.0, -2.3), (3.0, 0.5, 0.3), IC, False)  # frosting mouth (wide grin)
    for x in (-1.6, 1.6):
        box((x, 16.4, -2.3), (0.5, 0.6, 0.3), IC, False)
    spike((0, 21.6, 0), 1.6, 1.8, [PK, PK], tiers=1)  # gumdrop hat
    box((0, 21.6, 0), (3.2, 1.2, 3.2), PK, False, shape="Ball")
    # the candy-cane club in its right hand
    for k in range(7):
        box((9.6, 9 + k * 1.3, -0.4), (1.1, 1.4, 1.1), RD if k % 2 else IC)
    for k in range(4):
        a = k / 3 * math.pi
        box((9.6 - 1.4 + math.cos(a) * 1.4, 18.2 + math.sin(a) * 1.4, -0.4), (1.1, 1.1, 1.1), RD if k % 2 else IC)
    # a lollipop in the other hand
    box((-9.4, 12, -0.4), (0.5, 6, 0.5), IC, False)
    box((-9.4, 16, -0.4), (3.6, 3.6, 0.8), YL, False, shape="Cylinder", yaw=90)
    F["Candy"] = {"y": 19.0, "z": -2.3, "w": 5.6, "eye": c(255, 60, 140), "eyes": 2}

    # =============================================================== CRYSTAL: CRYSTAL GOLEM
    box, spike, chain = kit("Crystal")
    R1, R2, C1, C2, C3, C4 = c(90, 100, 130), c(70, 78, 104), c(120, 230, 255), c(200, 140, 255), c(150, 255, 230), c(255, 160, 230)
    for s in (-1, 1):
        box((s * 3.0, 2.6, 0), (4, 5.2, 4), R1)
        box((s * 3.0, 0.6, -0.4), (4.6, 1.2, 4.6), R2)
        box((s * 7.4, 9.2, 0), (4, 8, 4), R1, True, s * 8)  # arms
        box((s * 8.0, 4.6, -0.4), (5, 3.6, 5), R2)  # fists
        for k in range(5):  # crystal growths on the fists + arms
            spike((s * (7.6 + rng.uniform(-1, 1)), 6 + k * 1.6, rng.uniform(-1.6, 1.6)), rng.uniform(2.2, 3.8), 1.0,
                  [C1, C3] if k % 2 else [C2, C4], tilt=-s * rng.uniform(30, 70), lean=rng.uniform(-20, 20), tiers=2)
        for k in range(3):  # shoulder clusters
            spike((s * 5.6, 13.6, -1 + k), rng.uniform(3, 5), 1.4, [C1, C2, C3][k:] + [C1], tilt=-s * (20 + k * 15), tiers=3)
    box((0, 9.5, 0), (9, 9, 6), R1)  # body
    box((0, 9.5, -3.05), (5, 5, 0.3), C1, False)  # glowing core
    box((0, 9.5, -3.25), (2.4, 2.4, 0.3), c(240, 255, 255), False)
    box((0, 16, 0), (5.6, 4.4, 5.2), R2)  # head
    for k in range(6):  # crystal crown
        x = -2.5 + k
        spike((x, 18.2, rng.uniform(-1, 1)), 2 + (2.5 - abs(x)) * 0.9, 0.9, [C1, C3, C2, C4][k % 4:] + [C1], tilt=x * 6, tiers=2)
    for i in range(16):  # crystals poking out of its back
        spike((rng.uniform(-4, 4), rng.uniform(6, 14), 3), rng.uniform(2, 4), 1.1, [C2, C4] if i % 2 else [C1, C3],
              tilt=rng.uniform(-30, 30), lean=rng.uniform(30, 70), tiers=2)
    F["Crystal"] = {"y": 16.4, "z": -2.65, "w": 4.6, "eye": c(130, 240, 255), "eyes": 2}

    # =============================================================== WASTELAND: MUTANT BEAST
    box, spike, chain = kit("Wasteland")
    M1, M2, M3, TX, RU, MT, BR, YW = c(120, 140, 80), c(96, 116, 64), c(150, 160, 100), c(170, 255, 60), c(150, 90, 50), c(120, 120, 130), c(60, 50, 40), c(240, 220, 60)
    for s in (-1, 1):
        box((s * 3.4, 2.6, 1), (3.8, 5.2, 4), M1)
        box((s * 3.4, 0.6, 0.5), (4.6, 1.2, 4.8), M2)
    box((0, 8, 1.4), (10, 7.5, 7), M1, lean=-12)  # hunched body
    box((0, 12, 2.6), (8.4, 4, 6), M2, lean=-20)
    # one HUGE arm (right) dragging on the ground + a small withered one (left)
    box((7.4, 9, -0.5), (4.6, 7, 4.6), M3, True, -15)
    box((8.6, 3.6, -2), (6, 5, 6), M1)
    for k in range(4):
        spike((7.6 + k * 0.8, 1.6, -5), 1.6, 0.8, [BR, BR], lean=-90, tiers=2)  # claws
    box((-6.2, 8.4, -0.6), (2.2, 5, 2.2), M2, True, 25)
    box((-7.2, 5.6, -1.4), (2.4, 2.2, 2.4), M1)
    # metal plates bolted on + spikes along the spine
    box((-2, 9, -2.2), (4, 4, 0.5), MT)
    box((3, 6.4, -2.0), (3, 3, 0.5), RU)
    for k in range(5):
        spike((0, 13.6 - k * 0.4, 0.5 + k * 1.3), 2.6, 1.2, [MT, BR], lean=40, tiers=2)
    # leaking toxic barrels strapped to its back
    for x in (-2.6, 2.6):
        box((x, 13.6, 5.4), (3, 4.2, 3), YW if x < 0 else RU, True, shape="Cylinder", tilt=90)
        box((x, 15.9, 5.4), (2.2, 0.6, 2.2), TX, False, shape="Cylinder", tilt=90)
        box((x + 0.6, 12.0, 7.0), (0.5, 2.6, 0.5), TX, False)
    for i in range(12):  # glowing pustules
        box((rng.uniform(-4.5, 4.5), rng.uniform(5, 13), rng.uniform(-2.5, 4)), (0.9, 0.9, 0.9), TX, False, shape="Ball")
    box((0, 12.6, -2.2), (5.4, 4.4, 4.4), M2)  # head jutting forward
    box((0, 11.2, -4.4), (4.4, 1.4, 1.4), BR, False)  # jaw
    for x in (-1.6, -0.5, 0.5, 1.6):
        spike((x, 11.9, -4.6), 1.2, 0.5, [c(230, 220, 170)], tilt=180, tiers=1)
    F["Wasteland"] = {"y": 13.5, "z": -4.45, "w": 4.8, "eye": c(180, 255, 60), "eyes": 3}

    # =============================================================== SHADOW: SHADOW KING
    box, spike, chain = kit("Shadow")
    S1, S2, S3, PU, GD, GD2, VO = c(36, 26, 52), c(26, 18, 40), c(50, 36, 72), c(150, 60, 230), c(240, 190, 60), c(200, 150, 40), c(8, 4, 14)
    # the long cape flaring to the ground
    for k, (y, w, d) in enumerate(((3, 12, 8), (6.4, 10.4, 7), (9.8, 9, 6.2), (13.2, 8, 5.4))):
        box((0, y, 0.8), (w, 3.6, d), S1 if k % 2 else S2)
    for i in range(10):  # ragged hem
        a = i / 10 * math.tau
        spike((math.cos(a) * 5.4, 1.4, 0.8 + math.sin(a) * 3.6), 2.6, 1.6, [S2, S3], tilt=180, tiers=2)
    box((0, 16.6, 0.4), (8.6, 3.6, 5.6), S3)  # armoured chest
    box((0, 16.6, -2.4), (3, 2.6, 0.3), PU, False)  # glowing emblem
    for s in (-1, 1):
        box((s * 5.2, 18.4, 0.4), (3.4, 2.4, 4), GD2)  # golden pauldrons
        spike((s * 6.0, 19.6, 0.4), 2.6, 1.2, [GD, GD2], tilt=-s * 30, tiers=2)
        # floating clawed hands, detached at the wrist (spooky)
        box((s * 8.6, 12.4, -2.2), (2.6, 2.4, 2.6), S3)
        for f in (-0.8, 0, 0.8):
            spike((s * 8.6 + f, 11.4, -3.2), 2.2, 0.5, [PU, GD], lean=-150, tiers=2)
    box((0, 21, 0.2), (5.4, 4.6, 5), S2)  # head (hood)
    box((0, 20.6, -2.35), (3.8, 3.0, 0.3), VO, False)  # the black face
    for k in range(7):  # the crown
        x = -2.4 + k * 0.8
        spike((x, 23.3, 0.2), 1.6 + (k % 2) * 1.2, 0.8, [GD, GD2], tiers=2)
    box((0, 23.4, 0.2), (5.8, 0.8, 5.4), GD2)
    box((0, 24.0, -2.4), (0.9, 0.9, 0.4), PU, False, shape="Ball")  # crown gem
    # the scepter floating by its left hand
    box((-10, 14, -2.2), (0.6, 9, 0.6), GD2)
    box((-10, 19, -2.2), (1.6, 1.6, 1.6), PU, False, shape="Ball")
    F["Shadow"] = {"y": 20.8, "z": -2.55, "w": 3.6, "eye": c(200, 60, 255), "eyes": 2}
    return P, F


if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    P, F = build()
    json.dump({k: {"pivot": [0] * 12, "parts": v} for k, v in P.items()}, open(os.path.join(out, "guardians_kit.json"), "w"))
    json.dump(F, open(os.path.join(out, "guardians_faces.json"), "w"), indent=1)
    print({k: len(v) for k, v in P.items()})
