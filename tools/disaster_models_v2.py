"""Summoned DISASTERS for stages 7-12 (same format as disaster_models.py: <Stage>_Body + <Stage>_Spin + eyes).
python tools/disaster_models_v2.py <out_dir> -> disasters_kit.json + disasters_eyes.json
Roblox axes, studs, ground y = 0, front = -Z. Spin axes come from Guardians' SPIN table
(Candy rolls on X, the rest turn on Y).
  Jungle    = SPORE TRAP: a giant flytrap head full of fangs on a vine stalk, toxic leaves whirling round it
  Abyss     = TIDAL MAW: a curling wave with a shark-toothed mouth, a ring of spray turning round it
  Candy     = JAWBREAKER: a striped jawbreaker rolling behind a candy jaw with lollipop horns
  Crystal   = PRISM SKULL: a floating diamond skull with crystal fangs, shards orbiting it
  Wasteland = SLUDGE HORROR: a dripping toxic blob with a barrel crown, scrap whirling round it
  Shadow    = REAPER WRAITH: a hooded wraith with a huge scythe, ghostly wisps circling it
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
    rng = random.Random(33)
    P, E = {}, {}

    def kit(key):
        parts = P.setdefault(key, [])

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

        def ring(cx, cy, cz, r, n, size, cols, phase=0.0, stud=False, tiltj=0):
            for i in range(n):
                a = phase + i * 2 * math.pi / n
                box((cx + math.cos(a) * r, cy, cz + math.sin(a) * r), size, cols[i % len(cols)], stud,
                    tilt=rng.uniform(-tiltj, tiltj), yaw=-math.degrees(a) + 90)
        return box, spike, ring

    def eyes(stage, lst):
        E[stage] = [{"x": x, "y": y, "z": z, "w": w, "h": h, "col": col} for x, y, z, w, h, col in lst]

    # ---------------------------------------------------------------- JUNGLE: SPORE TRAP
    G1, G2, G3, RD, PK, FG, PU, LF = c(60, 150, 60), c(44, 118, 46), c(90, 190, 70), c(200, 40, 50), c(255, 120, 150), c(245, 240, 220), c(170, 80, 230), c(110, 200, 60)
    box, spike, ring = kit("Jungle_Spin")
    for i in range(14):
        a = i / 14 * math.tau
        box((math.cos(a) * 8.5, 5 + math.sin(i * 1.3) * 2.5, math.sin(a) * 8.5), (3.2, 0.4, 1.6), LF if i % 2 else G3, True, rng.uniform(-30, 30), rng.uniform(-30, 30), -math.degrees(a))
    for i in range(18):
        a = rng.uniform(0, math.tau)
        box((math.cos(a) * rng.uniform(6, 10), rng.uniform(2, 13), math.sin(a) * rng.uniform(6, 10)), (0.7, 0.7, 0.7), PU if i % 2 else c(190, 255, 120), False, shape="Ball")
    box, spike, ring = kit("Jungle_Body")
    for i in range(7):  # leaves at the base
        a = i / 7 * math.tau
        box((math.cos(a) * 3.6, 0.6, math.sin(a) * 3.6), (5, 0.6, 2.4), G2 if i % 2 else G1, True, 0, 0, -math.degrees(a))
    for k in range(6):  # the vine stalk, curving up and forward
        box((math.sin(k * 0.6) * 0.8, 1.5 + k * 1.6, -k * 0.5), (2.2 - k * 0.1, 1.8, 2.2 - k * 0.1), G1 if k % 2 else G2)
    # the trap head: two jaws open wide, ringed with fangs
    box((0, 13.6, -3.6), (8.4, 1.6, 6.4), RD, True, 0, -28)  # top jaw
    box((0, 10.6, -3.4), (8.4, 1.6, 6.4), RD, True, 0, 18)  # bottom jaw
    box((0, 14.4, -3.0), (8.0, 1.0, 6.0), G1, True, 0, -28)  # outer skins
    box((0, 9.8, -3.0), (8.0, 1.0, 6.0), G1, True, 0, 18)
    box((0, 12.1, -3.2), (6.4, 2.6, 4.4), PK, False)  # the inside (pink)
    for i in range(7):
        x = -3.3 + i * 1.1
        spike((x, 13.0, -6.4), 1.8, 0.5, [FG], tilt=180, lean=0, tiers=1)
        spike((x + 0.5, 11.2, -6.0), 1.6, 0.5, [FG], tiers=1)
    for s in (-1, 1):  # bristles along the jaw edges
        for k in range(4):
            spike((s * 4.2, 13.4 - k * 0.2, -4 - k), 2.4, 0.4, [G3, LF], tilt=-s * 60, tiers=2)
    eyes("Jungle", [(-2.0, 15.4, -5.6, 1.4, 1.0, c(255, 230, 40)), (2.0, 15.4, -5.6, 1.4, 1.0, c(255, 230, 40))])

    # ---------------------------------------------------------------- ABYSS: TIDAL MAW
    W1, W2, W3, FM, DK, TH = c(40, 120, 210), c(30, 90, 180), c(70, 160, 235), c(230, 245, 255), c(10, 30, 60), c(240, 245, 250)
    box, spike, ring = kit("Abyss_Spin")
    ring(0, 1.2, 0, 9, 22, (2.6, 1.2, 1.6), [W1, W3, FM], phase=0.2, tiltj=12)
    ring(0, 3.0, 0, 10.5, 26, (1.6, 0.8, 1.0), [FM, W3], phase=0.5, tiltj=18)
    for i in range(12):
        a = rng.uniform(0, math.tau)
        box((math.cos(a) * rng.uniform(8, 11), rng.uniform(4, 9), math.sin(a) * rng.uniform(8, 11)), (0.8, 0.8, 0.8), FM, False, shape="Ball")
    box, spike, ring = kit("Abyss_Body")
    # the wave: a wall of water rising at the back and curling over toward you
    for k in range(9):
        t = k / 8
        y = 1.5 + math.sin(t * math.pi * 0.75) * 13
        z = 4 - t * t * 9
        for x in range(-4, 5):
            box((x * 2.1, y, z + abs(x) * 0.2), (2.2, 2.2, 2.6), (W1, W2, W3)[(k + x) % 3], True, 0, -t * 120)
    for x in range(-4, 5):  # foam crest on the lip
        box((x * 2.1, 14.4, -4.6), (2.4, 1.2, 2.0), FM, True, 0, -60)
    box((0, 8.6, -1.6), (12, 4.2, 0.6), DK, False)  # the dark maw inside the curl
    for i in range(9):  # rows of shark teeth
        x = -5 + i * 1.25
        spike((x, 10.6, -2.0), 1.6, 0.6, [TH], tilt=180, tiers=1)
        spike((x + 0.6, 6.6, -2.0), 1.4, 0.6, [TH], tiers=1)
    eyes("Abyss", [(-3.4, 12.0, -3.2, 1.6, 1.0, c(80, 255, 240)), (3.4, 12.0, -3.2, 1.6, 1.0, c(80, 255, 240))])

    # ---------------------------------------------------------------- CANDY: JAWBREAKER
    PK, PK2, WH, YL, BL, GR, RD, CH = c(255, 120, 190), c(240, 90, 170), c(255, 250, 250), c(255, 220, 80), c(110, 190, 255), c(110, 220, 120), c(230, 60, 70), c(110, 60, 30)
    box, spike, ring = kit("Candy_Spin")  # rolls on X
    box((0, 0, 0), (12, 12, 12), PK, False, shape="Ball")
    for k in range(8):  # stripes wrapped round it
        a = k / 8 * math.tau
        for j in range(10):
            b = j / 10 * math.tau
            r = 6.05
            box((math.cos(a) * r * abs(math.cos(b)) * 0 + math.sin(b) * r * math.cos(a) * 0 + r * math.sin(b) * math.cos(a),
                 r * math.cos(b), r * math.sin(b) * math.sin(a)), (1.2, 1.2, 1.2), (YL, BL, GR, WH)[k % 4], False, shape="Ball")
    box, spike, ring = kit("Candy_Body")
    for x in (-4.8, -2.4, 0, 2.4, 4.8):  # candy jaw (hard candy blocks)
        box((x, 11.6 - abs(x) * 0.2, -6.2), (2.4, 2.4, 2.4), (PK2, WH)[int(abs(x)) % 2])
        box((x, 2.2, -6.4 + abs(x) * 0.1), (2.4, 2.4, 2.6), (PK2, WH)[int(abs(x) + 1) % 2])
    for s in (-1, 1):
        box((s * 6.2, 7, -5.0), (2.2, 9, 3), PK2)
        box((s * 4.2, 15.6, -5.4), (0.5, 5, 0.5), WH, False, tilt=-s * 25)  # lollipop horns
        box((s * 5.2, 17.8, -5.4), (3.2, 3.2, 0.8), (YL if s < 0 else BL), False, shape="Cylinder", yaw=90)
    for x in (-3.6, -1.8, 0, 1.8, 3.6):  # candy-corn teeth
        spike((x, 10.4, -6.8), 2.6, 1.2, [WH, YL, c(255, 150, 40)], tilt=180)
        spike((x + 0.9, 3.4, -6.9), 2.0, 1.0, [WH, YL], tiers=2)
    for x in (-3, -0.5, 2.5):  # chocolate drips
        box((x, 9.4, -6.9), (0.8, rng.uniform(1.6, 2.6), 0.5), CH, False)
    box((0, 6.8, -5.8), (8.4, 6.0, 0.6), c(120, 20, 60), False)
    eyes("Candy", [(-2.4, 9.0, -7.0, 1.8, 1.0, c(255, 80, 200)), (2.4, 9.0, -7.0, 1.8, 1.0, c(255, 80, 200))])

    # ---------------------------------------------------------------- CRYSTAL: PRISM SKULL
    C1, C2, C3, C4, WH, DK = c(130, 230, 255), c(200, 150, 255), c(160, 255, 230), c(255, 170, 230), c(240, 250, 255), c(20, 30, 60)
    box, spike, ring = kit("Crystal_Spin")
    for i in range(16):
        a = i / 16 * math.tau
        spike((math.cos(a) * 9.5, 7 + math.sin(i * 2.1) * 3, math.sin(a) * 9.5), rng.uniform(2.6, 4), 1.3, [C1, C2, C3, C4][i % 4:] + [C1],
              tilt=rng.uniform(-60, 60), lean=rng.uniform(-60, 60), tiers=2)
    box, spike, ring = kit("Crystal_Body")
    box((0, 10, 0), (9, 8, 8), C1, True)  # the diamond skull
    box((0, 14.6, 0.4), (7.6, 2.6, 7), C3)
    box((0, 16.6, 0.6), (5, 1.6, 5), C2)
    box((0, 6.2, -1.2), (7, 2.4, 5.6), C1, True, 0, 10)  # jaw
    for s in (-1, 1):
        box((s * 2.2, 11.2, -4.05), (2.4, 2.4, 0.3), DK, False)  # sockets
        spike((s * 4.4, 15, 0), 4.5, 1.8, [C4, C2, WH], tilt=-s * 35)  # crystal horns
    box((0, 8.6, -4.05), (1.2, 1.2, 0.3), DK, False)  # nose
    for x in (-2.8, -1.4, 0, 1.4, 2.8):
        spike((x, 7.6, -4.3), 1.8, 0.7, [WH, C1], tilt=180, tiers=2)
    for i in range(10):  # shards growing out of the skull
        spike((rng.uniform(-4, 4), rng.uniform(11, 16), rng.uniform(1, 4)), rng.uniform(2, 3.6), 1, [C2, C4] if i % 2 else [C1, C3],
              tilt=rng.uniform(-40, 40), lean=rng.uniform(10, 50), tiers=2)
    eyes("Crystal", [(-2.2, 11.2, -4.25, 1.4, 1.4, c(140, 255, 255)), (2.2, 11.2, -4.25, 1.4, 1.4, c(140, 255, 255))])

    # ---------------------------------------------------------------- WASTELAND: SLUDGE HORROR
    S1, S2, S3, TX, YW, RU, MT, DK = c(110, 150, 50), c(86, 120, 40), c(140, 180, 60), c(180, 255, 60), c(240, 220, 60), c(150, 90, 50), c(120, 120, 130), c(30, 40, 20)
    box, spike, ring = kit("Wasteland_Spin")
    for i in range(14):
        a = i / 14 * math.tau
        kind = i % 3
        box((math.cos(a) * 9, 4 + math.sin(i * 1.7) * 3, math.sin(a) * 9), ((1.6, 2.4, 1.6), (2.2, 0.4, 1.8), (1.2, 1.2, 1.2))[kind],
            (YW, MT, RU)[kind], kind != 2, rng.uniform(0, 90), rng.uniform(0, 90), 0, ("Cylinder", "Block", "Block")[kind])
    ring(0, 1.0, 0, 8, 18, (2.0, 0.5, 1.2), [TX, S3], phase=0.1, tiltj=10)
    box, spike, ring = kit("Wasteland_Body")
    box((0, 6, 0), (11, 10, 10), S1, True, shape="Ellipsoid")  # the blob
    box((0, 11.5, 0.4), (8, 5, 8), S2, True, shape="Ellipsoid")
    for i in range(14):  # bubbling lumps
        th, ph = rng.uniform(0, math.tau), rng.uniform(0.4, 1.8)
        box((math.sin(ph) * math.cos(th) * 5.2, 6 + math.cos(ph) * 4.6, math.sin(ph) * math.sin(th) * 5.2), (rng.uniform(1.2, 2.4),) * 3, (S3, TX)[i % 2], False, shape="Ball")
    for i in range(10):  # drips running down
        a = rng.uniform(0, math.tau)
        box((math.cos(a) * 5.4, rng.uniform(1.5, 4), math.sin(a) * 5.4), (0.7, rng.uniform(1.5, 3), 0.7), TX, False)
    box((0, 6.4, -4.8), (6.4, 2.6, 0.6), DK, False)  # gaping mouth
    for x in (-2.4, -0.8, 0.8, 2.4):
        spike((x, 7.6, -5.0), 1.4, 0.6, [c(230, 220, 170)], tilt=180, tiers=1)
    for x in (-2.2, 0, 2.2):  # barrel crown
        box((x, 14.8, 0.4), (1.8, 2.6, 1.8), YW if x != 0 else RU, True, shape="Cylinder", tilt=90)
    eyes("Wasteland", [(-2.6, 10.2, -4.6, 1.4, 1.4, c(200, 255, 60)), (2.6, 10.6, -4.4, 1.0, 1.0, c(200, 255, 60)), (0, 11.6, -4.5, 1.8, 1.8, c(200, 255, 60))])

    # ---------------------------------------------------------------- SHADOW: REAPER WRAITH
    D1, D2, D3, PU, BN, SL, VO = c(30, 20, 46), c(20, 12, 32), c(46, 32, 66), c(160, 60, 255), c(230, 225, 210), c(150, 150, 170), c(4, 2, 8)
    box, spike, ring = kit("Shadow_Spin")
    for i in range(12):
        a = i / 12 * math.tau
        spike((math.cos(a) * 9, 3 + (i % 3) * 3, math.sin(a) * 9), 4, 1.6, [D3, PU], tilt=rng.uniform(-30, 30), lean=rng.uniform(-30, 30), tiers=3)
    ring(0, 1.0, 0, 7, 16, (2.4, 0.5, 1.4), [PU, D3], phase=0.3, tiltj=8)
    box, spike, ring = kit("Shadow_Body")
    for k, (y, w) in enumerate(((2.5, 8), (5.5, 7), (8.5, 6.2), (11.5, 5.6))):  # the tattered robe
        box((0, y, 0.6), (w, 3.2, w * 0.8), D1 if k % 2 else D2)
    for i in range(10):
        a = i / 10 * math.tau
        spike((math.cos(a) * 3.6, 1.2, 0.6 + math.sin(a) * 3), 2.4, 1.3, [D2, D3], tilt=180, tiers=2)
    box((0, 15, 0.4), (5.4, 4.4, 5), D3)  # hood
    box((0, 17.4, 1.2), (3.6, 1.6, 3.6), D1, True, 0, -20)
    box((0, 14.6, -2.15), (3.6, 3.2, 0.3), VO, False)  # the void face
    for s in (-1, 1):
        box((s * 4.4, 11, -1.4), (1.6, 6, 1.6), D3, True, s * 15, -20)  # bony arms reaching out
        for f in (-0.5, 0, 0.5):
            spike((s * 5.2 + f, 8.2, -3.6), 1.6, 0.4, [BN], lean=-140, tiers=1)
    # the scythe: a long handle and a curved blade over its shoulder
    box((5.6, 11, 0.6), (0.7, 18, 0.7), c(70, 50, 40), False, tilt=-12)
    for k in range(6):
        a = math.radians(-20 - k * 22)
        box((7.6 + math.cos(a) * 4.6 - 4.6, 19.6 + math.sin(a) * 2.4, 0.6), (1.8 - k * 0.15, 0.7, 0.5), SL, False, tilt=-k * 22)
    eyes("Shadow", [(-0.9, 14.8, -2.35, 0.9, 0.6, c(255, 60, 80)), (0.9, 14.8, -2.35, 0.9, 0.6, c(255, 60, 80))])
    return P, E


if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    P, E = build()
    json.dump({k: {"pivot": [0] * 12, "parts": v} for k, v in P.items()}, open(os.path.join(out, "disasters_kit.json"), "w"))
    json.dump(E, open(os.path.join(out, "disasters_eyes.json"), "w"), indent=1)
    print({k: len(v) for k, v in P.items()})
