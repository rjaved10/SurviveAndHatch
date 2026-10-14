"""DISASTERS v8: every summoned disaster (except the Reaper, tools/reaper_v8.py) rebuilt more detailed and scarier,
each with its own custom hunting face, Neon details from stage 4 on (Meadow / Desert / Frozen: painted, no neon).
python tools/disasters_v8.py <out_dir> -> disasters_v8_kit.json (D_<Stage>_Body / D_<Stage>_Spin) + disasters_v8_spec.json
Bake each with blender_parts_bake.py, then make_v8_cfg.py disasters + apply_disasters_v8.luau (scaled to the old
height, old catch radius kept). Spin parts whirl round their own centre (Guardians' SPIN table: Meadow, Volcano,
Candy roll on X, the rest turn on Y). Roblox axes, ground y = 0, front = -Z.
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dragon_models import Kit, add, c, lerp, norm, sub  # noqa: E402
from v8_faces import INK, WHITE, F, N, angry_eyes, brows, mouth_bar, teeth, zigzag  # noqa: E402

BN = c(236, 228, 205)


def ring(K, ctr, r, n, size, cols, y_wobble=0.0, stud=False, tilt=0.0):
    for i in range(n):
        a = i / n * math.tau
        K.box((ctr[0] + math.cos(a) * r, ctr[1] + math.sin(i * 1.7) * y_wobble, ctr[2] + math.sin(a) * r), size,
              cols[i % len(cols)], yaw=-math.degrees(a), tilt=tilt, stud=stud)


def jaw(K, ctr, w, cols, tooth, n=6, open_=1.0):
    """an open fanged jaw facing -Z"""
    K.box(add(ctr, [0, 1.0, 0]), (w, 1.4, 2.4), cols[0])
    K.box(add(ctr, [0, -1.0 * open_ - 0.4, 0.3]), (w * 0.92, 1.2, 2.2), cols[1], lean=14 * open_)
    K.box(add(ctr, [0, -0.2, 0.4]), (w * 0.85, 1.6 * open_, 1.6), c(25, 10, 12), stud=False)
    for i in range(n):
        x = -w / 2 + (i + 0.5) * w / n
        K.spike(add(ctr, [x * 0.9, 0.35, -1.0]), [0, -1, 0], 0.9, 0.42, [tooth], tiers=1)
        K.spike(add(ctr, [x * 0.85, -1.0 * open_, -0.9]), [0, 1, 0], 0.7, 0.36, [tooth], tiers=1)


# ============================================================================== the 11 disasters
def meadow():
    S1, S2, S3, MO, MO2 = c(125, 125, 120), c(100, 102, 98), c(150, 148, 140), c(90, 160, 70), c(70, 130, 55)
    B = Kit(11)
    jaw(B, [0, 9.0, -6.0], 7.0, [S2, S1], BN, n=7)
    for sd in (-1, 1):  # horns + stone cheeks
        B.spike([sd * 3.4, 10.8, -5.2], [sd * 0.6, 1, -0.4], 3.2, 1.3, [S3, S1, BN], tiers=3)
        B.box((sd * 3.9, 9.0, -5.0), (1.6, 3.4, 3.0), S1)
    B.box((0, 11.6, -5.6), (6.4, 1.2, 2.6), MO)  # mossy brow
    B.box((0, 11.0, -6.65), (3.6, 1.6, 0.3), c(60, 60, 58))  # face plate
    S = Kit(12)
    rng = S.rng
    S.ball((0, 0, 0), 12.0, S2)
    for i in range(40):  # a rolling boulder of jagged rocks
        d = norm([rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(-1, 1)])
        s = rng.uniform(2.4, 4.2)
        S.box(add([0, 0, 0], d, 5.4), (s, s * 0.8, s), [S1, S2, S3][i % 3], tilt=rng.uniform(0, 90), lean=rng.uniform(0, 90), yaw=rng.uniform(0, 90))
        if i % 4 == 0:
            S.spike(add([0, 0, 0], d, 6.4), d, 1.8, 1.0, [S3, BN], tiers=2)
        if i % 5 == 1:
            S.box(add([0, 0, 0], d, 6.6), (2.0, 0.5, 2.0), MO, tilt=rng.uniform(0, 90), stud=False)
    face = angry_eyes(1.0, 0.0, 1.1, 0.55, c(255, 210, 60), INK, tilt=22) + brows(1.0, 0.7, 1.2, MO2, 24, 0.2)
    return B.parts, S.parts, [0, 11.0, -6.82], [0, 8.0, 2.5], face, []


def desert():
    SA, SA2, SA3, DK = c(220, 175, 105), c(190, 145, 80), c(240, 210, 150), c(120, 80, 40)
    B = Kit(21)
    B.box((0, 10.0, -4.0), (5.6, 5.0, 5.0), BN)  # the horned skull
    B.box((0, 7.0, -4.6), (4.6, 1.4, 3.6), c(215, 205, 180), lean=18)  # jaw
    for k in range(6):
        B.spike([-1.8 + k * 0.72, 7.9, -6.4], [0, -1, 0], 0.8, 0.4, [BN], tiers=1)
    B.box((0, 9.0, -6.55), (1.0, 1.0, 0.3), INK, stud=False)  # nose hole
    for sd in (-1, 1):
        pts = []
        for k in range(7):  # curved ram-bull horns
            t = k / 6
            pts.append([sd * (2.8 + t * 4.0), 12.0 + math.sin(t * 2.6) * 2.6, -3.6 + t * 1.6])
        B.chain(pts, lambda t: 1.3 - t * 0.9, [c(200, 185, 150), c(160, 145, 115)])
        # scorpion claws reaching out of the storm
        B.seg([sd * 3.6, 6.0, -2.0], [sd * 6.0, 7.0, -5.0], 1.3, SA2)
        palm = [sd * 6.4, 7.4, -6.8]
        B.box(palm, (2.6, 2.0, 2.6), SA)
        B.spike(add(palm, [sd * 0.4, 0.6, -1.1]), [-sd * 0.3, 0.2, -1], 2.4, 1.1, [SA, SA3, DK], tiers=3)
        B.spike(add(palm, [-sd * 0.4, -0.6, -1.1]), [-sd * 0.2, -0.2, -1], 1.9, 0.9, [SA, DK], tiers=2)
    B.box((0, 10.4, -6.62), (4.2, 1.8, 0.3), c(60, 40, 25))  # dark eye band
    S = Kit(22)
    rng = S.rng
    for lv in range(9):  # a tornado of sand rings full of debris
        y = -7 + lv * 1.8
        r = 3.0 + lv * 0.8
        ring(S, [0, y, 0], r, 12 + lv, (2.4, 0.7, 1.2), [SA, SA2, SA3], y_wobble=0.3)
    for k in range(12):
        a, y = rng.uniform(0, math.tau), rng.uniform(-6, 8)
        r = 3.5 + (y + 7) * 0.45
        p = [math.cos(a) * r, y, math.sin(a) * r]
        [lambda: S.box(p, (1.4, 1.2, 1.4), c(130, 120, 110), tilt=40),
         lambda: S.seg(p, add(p, [0.6, 1.6, 0]), 0.5, c(90, 160, 70)),
         lambda: S.seg(p, add(p, [1.4, 0.2, 0.6]), 0.3, BN)][k % 3]()
    face = angry_eyes(1.0, 0.0, 1.0, 0.6, c(255, 160, 40), INK, tilt=18)
    return B.parts, S.parts, [0, 10.4, -6.78], [0, 7.0, 1.0], face, []


def frozen():
    IC, IC2, W1, W2, DK = c(160, 220, 255), c(225, 245, 255), c(235, 242, 252), c(200, 215, 235), c(40, 60, 90)
    B = Kit(31)
    for k, (y, w) in enumerate(((2.5, 7.0), (5.0, 6.2), (7.5, 5.4), (10.0, 4.8))):  # the icy robe
        B.box((0, y, 0.4), (w, 2.6, w * 0.8), [W1, W2][k % 2])
    for i in range(12):  # icicle fringe
        a = i / 12 * math.tau
        B.spike([math.cos(a) * 3.2, 1.4, 0.4 + math.sin(a) * 2.6], [0, -1, 0], 2.2, 0.9, [IC, IC2], tiers=2)
    B.box((0, 13.0, 0.2), (5.0, 4.4, 4.6), W2)  # hood
    B.spike([0, 15.0, 1.6], [0, 0.4, 1], 3.0, 2.2, [W2, W1], tiers=3)
    B.box((0, 12.8, -2.15), (3.6, 3.2, 0.3), DK)  # the dark face
    for k in range(5):
        a = math.radians(-80 + k * 40)
        B.spike([math.sin(a) * 2.4, 12.8 + math.cos(a) * 2.2, -2.4], [math.sin(a) * 0.3, -0.5, -0.5], 1.0, 0.6, [IC], tiers=1)
    for sd in (-1, 1):  # long ice claws
        B.box((sd * 3.6, 9.4, -1.0), (1.4, 4.4, 1.4), W2, tilt=sd * 18, lean=-20)
        for f in range(3):
            B.spike([sd * (4.4 + f * 0.3), 6.8, -2.6 + f * 0.3], [sd * 0.2, -0.6, -1], 2.6, 0.5, [IC, IC2], tiers=2)
    S = Kit(32)
    rng = S.rng
    for i in range(16):  # orbiting ice shards + snow puffs
        a = i / 16 * math.tau
        r = 7.5 + (i % 3)
        p = [math.cos(a) * r, rng.uniform(-3, 5), math.sin(a) * r]
        if i % 2:
            S.spike(p, [rng.uniform(-0.5, 0.5), 1, rng.uniform(-0.5, 0.5)], rng.uniform(2.4, 4.0), 1.2, [IC, IC2], tiers=2)
        else:
            S.ball(p, rng.uniform(1.6, 2.4), W1)
    ring(S, [0, -3.5, 0], 6.0, 22, (1.6, 0.4, 0.8), [W1, IC2], y_wobble=0.4)
    face = angry_eyes(0.85, 0.1, 1.0, 0.45, c(120, 210, 255), WHITE, tilt=20) + mouth_bar(-0.95, 1.6, 0.35, c(10, 20, 40))
    return B.parts, S.parts, [0, 12.8, -2.32], [0, 7.0, 0.4], face, []


def volcano():
    OB, OB2, RD, LV, LV2 = c(40, 30, 32), c(62, 44, 42), c(150, 40, 25), c(255, 120, 20), c(255, 215, 80)
    B = Kit(41)
    neon = []
    jaw(B, [0, 8.6, -6.4], 7.4, [OB2, OB], c(255, 200, 120), n=8, open_=1.3)
    neon.append(N("Block", [0, 8.2, -6.0], [5.6, 1.6, 1.4], LV, light=18))  # molten throat
    for sd in (-1, 1):
        B.spike([sd * 3.0, 10.6, -5.4], [sd * 0.5, 1, 0.2], 4.0, 1.4, [OB, RD, LV], tiers=3)  # horns
        neon.append(N("Block", [sd * 4.6, 13.2, -5.0], [0.5, 0.8, 0.5], LV2))
        B.box((sd * 4.2, 8.6, -5.4), (1.4, 4.0, 2.8), OB)
    B.box((0, 11.5, -6.0), (6.0, 1.4, 2.4), RD)  # burning brow
    B.box((0, 10.8, -7.25), (4.2, 1.6, 0.3), c(20, 12, 12))
    S = Kit(42)
    rng = S.rng
    S.ball((0, 0, 0), 12.4, OB)
    for i in range(34):  # a molten meteor: obsidian chunks, lava seams
        d = norm([rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(-1, 1)])
        s = rng.uniform(2.6, 4.2)
        S.box(add([0, 0, 0], d, 5.6), (s, s * 0.8, s), [OB, OB2, RD][i % 3], tilt=rng.uniform(0, 90), lean=rng.uniform(0, 90))
        if i % 3 == 0:
            S.spike(add([0, 0, 0], d, 6.6), d, 2.0, 1.0, [OB2, LV], tiers=2)
        if i % 4 == 0:
            neon.append({"spin": True, **N("Block", add([0, 0, 0], d, 6.3), [1.8, 0.3, 0.3], LV, rz=rng.uniform(0, 180))})
    face = angry_eyes(1.05, 0.0, 1.2, 0.5, c(255, 230, 80), INK, tilt=22, light=14, slit=INK)
    return B.parts, S.parts, [0, 10.8, -7.42], [0, 8.0, 3.0], face, neon


def storm():
    CL, CL2, CL3, YL = c(52, 56, 74), c(36, 38, 54), c(74, 80, 102), c(255, 230, 60)
    B = Kit(51)
    rng = B.rng
    neon = []
    B.ball((0, 10, 0), 9.0, CL2)
    for i in range(20):
        a = i / 20 * math.tau
        B.ball((math.cos(a) * 3.6, 10 + math.sin(i * 1.3) * 1.6, math.sin(a) * 3.0), rng.uniform(3.4, 4.8), [CL, CL2, CL3][i % 3])
    for sd in (-1, 1):  # lightning arms striking down
        p = [sd * 5.6, 9.0, -1.0]
        for k, d in enumerate(([0.6, -1, -0.2], [-0.4, -0.8, -0.2], [0.6, -1, -0.2], [-0.3, -1, 0])):
            q = add(p, norm([d[0] * sd, d[1], d[2]]), 1.8)
            B.seg(p, q, 0.6, YL, stud=False)
            neon.append(N("Block", lerp(p, q, 0.5), [0.42, 1.9, 0.42], YL, rz=math.degrees(math.atan2(-(q[0] - p[0]), q[1] - p[1]))))
            p = q
    B.box((0, 11.0, -4.15), (5.0, 3.0, 0.4), c(25, 26, 36))
    S = Kit(52)
    for i in range(14):  # whirling cloud puffs + bolts
        a = i / 14 * math.tau
        p = [math.cos(a) * 8.0, math.sin(i * 2.1) * 1.4, math.sin(a) * 8.0]
        S.ball(p, 2.6, [CL, CL3][i % 2])
        if i % 3 == 0:
            q = add(p, [0, -2.4, 0])
            S.seg(p, q, 0.4, YL, stud=False)
            neon.append({"spin": True, **N("Block", lerp(p, q, 0.5), [0.3, 2.4, 0.3], YL)})
    face = angry_eyes(1.0, 0.35, 1.2, 0.5, YL, WHITE, tilt=24, light=14) + zigzag(-0.7, 2.6, 7, YL, thick=0.24)
    return B.parts, S.parts, [0, 11.0, -4.37], [0, 9.0, 0], face, neon


def cosmic():
    V1, V2, V3, PK, PU, CY = c(20, 10, 34), c(46, 26, 72), c(90, 50, 140), c(255, 90, 200), c(160, 80, 255), c(90, 220, 255)
    B = Kit(61)
    neon = []
    B.ball((0, 10, 0), 10.0, V1)
    mc = [0, 9.6, -4.6]
    for k in range(16):  # a round maw ringed with fangs
        a = k / 16 * math.tau
        B.spike(add(mc, [math.cos(a) * 2.6, math.sin(a) * 2.6, 0]), [-math.cos(a), -math.sin(a), -0.4], 1.4, 0.55, [BN], tiers=1)
    B.box(mc, (4.8, 4.8, 0.4), c(4, 0, 8), shape="Cylinder", yaw=90, stud=False)
    neon.append(N("Disc", add(mc, [0, 0, -0.15]), [4.0, 4.0, 0.12], PU, tr=0.35, light=18))
    for i in range(8):  # tentacles
        a = i / 8 * math.tau
        pts = [[math.cos(a + t * 0.9) * (3 + t * 5), 10 - 5 + math.sin(a) * 2 - t * 4, math.sin(a + t * 0.9) * (3 + t * 5) + 1] for t in (0, 0.25, 0.5, 0.75, 1.0)]
        B.chain(pts, lambda t: 1.6 - t * 1.0, [V2, V3])
        neon.append(N("Ball", pts[-1], [0.7, 0.7, 0.7], CY))
    S = Kit(62)
    for j in range(44):  # the accretion disk
        t = j / 44 * math.tau
        r = 9.0 + (j % 3) * 0.9
        S.box((math.cos(t) * r, math.sin(j * 1.3) * 0.25, math.sin(t) * r), (2.0, 0.35, 0.9), [V3, PU, PK, c(255, 200, 120)][j % 4], yaw=-math.degrees(t), stud=False)
    for k in range(10):
        t = k / 10 * math.tau
        neon.append({"spin": True, **N("Block", [math.cos(t) * 10.4, 0, math.sin(t) * 10.4], [0.6, 0.3, 0.6], [PK, CY][k % 2])})
    face = [F("Disc", (1.3, 1.3, 0.1), (x, 0.0, 0.05), PK, light=12 if x == 0 else None) for x in (-1.5, 0, 1.5)] + \
           [F("Block", (0.22, 1.0, 0.12), (x, 0.0, 0.1), INK) for x in (-1.5, 0, 1.5)]
    return B.parts, S.parts, [0, 13.4, -4.6], [0, 6.0, 0], face, neon


def jungle():
    G1, G2, G3, RD, PK, PU, LF = c(60, 150, 60), c(44, 118, 46), c(90, 190, 70), c(200, 40, 50), c(255, 120, 150), c(170, 80, 230), c(140, 255, 90)
    B = Kit(71)
    neon = []
    for i in range(8):  # leaves at the base
        a = i / 8 * math.tau
        B.seg([math.cos(a) * 1.0, 0.4, math.sin(a) * 1.0], [math.cos(a) * 5.4, 1.2, math.sin(a) * 5.4], 2.4, [G1, G2][i % 2], depth=0.4, n=[0, 1, 0])
    stalk = [[0, 0.5, 0], [0.6, 4, 0.6], [0, 7.5, 0], [-0.3, 10, -1.2]]
    B.chain(stalk, lambda t: 1.6 - t * 0.4, [G2, G1])
    # the flytrap head: two jaw-lobes lined with fangs
    for sd in (-1, 1):
        B.box((0, 12.0 + sd * 1.8, -3.4), (6.4, 1.6, 5.6), [RD, G3][0 if sd > 0 else 1], lean=sd * -18)
        B.box((0, 12.0 + sd * 2.6, -3.4), (6.8, 0.8, 6.0), G1, lean=sd * -18)
        for k in range(8):
            x = -3.0 + k * 0.86
            B.spike([x, 12.0 + sd * 1.0, -6.0], [0, -sd, -0.2], 1.3, 0.4, [c(245, 240, 220)], tiers=1)
    B.box((0, 12.0, -3.0), (5.6, 1.8, 4.6), c(120, 20, 40), stud=False)  # the inside
    neon.append(N("Block", [0, 12.0, -3.2], [4.8, 1.2, 4.0], c(255, 60, 120), tr=0.3, light=12))
    B.box((0, 14.6, -5.85), (3.6, 1.6, 0.3), G2)  # where the eyes sit (top lobe front)
    S = Kit(72)
    rng = S.rng
    for i in range(16):
        a = i / 16 * math.tau
        S.seg([math.cos(a) * 7.5, math.sin(i * 1.3) * 2.5, math.sin(a) * 7.5], [math.cos(a + 0.2) * 9.5, math.sin(i * 1.3) * 2.5 + 0.6, math.sin(a + 0.2) * 9.5],
              1.6, [LF, G3][i % 2], depth=0.3, n=[0, 1, 0])
    for i in range(20):
        a = rng.uniform(0, math.tau)
        p = [math.cos(a) * rng.uniform(6, 10), rng.uniform(-4, 6), math.sin(a) * rng.uniform(6, 10)]
        S.ball(p, 0.8, [PU, c(190, 255, 120)][i % 2])
        if i % 3 == 0:
            neon.append({"spin": True, **N("Ball", p, [0.85, 0.85, 0.85], [PU, LF][i % 2])})
    face = angry_eyes(1.1, 0.0, 1.0, 0.55, LF, INK, tilt=20, light=10, slit=INK)
    return B.parts, S.parts, [0, 14.6, -6.02], [0, 7.0, 0], face, neon


def abyss():
    """the KRAKEN bursting out of a breaking wave: a huge dome head with glowing eyes rising from the water,
    thick suckered tentacles arching up and forward out of the surf to grab you, foam along the crest"""
    W1, W2, W3, FM, DK, CY = c(30, 110, 170), c(50, 150, 210), c(110, 200, 240), c(235, 248, 255), c(10, 30, 50), c(90, 240, 255)
    KR, KR2, KR3, SU, BK = c(150, 40, 80), c(115, 28, 62), c(190, 70, 110), c(255, 200, 210), c(40, 25, 30)
    B = Kit(81)
    neon = []
    # the wave it rises out of: a low curling swell with a foamy crest, wrapping round the front
    for k in range(7):
        t = k / 6
        a = t * math.pi * 0.9
        y = 1.2 + math.sin(a) * 4.0
        z = 4 - math.sin(a * 0.5) * 6 + t * 2
        B.box((0, y, z), (16 - t * 2, 2.6, 3.0), [W1, W2, W3][k % 3], lean=-math.degrees(a) + 90)
    for sd in (-1, 1):  # the swell curving round both sides
        for k in range(5):
            B.box((sd * (7.0 + k * 0.3), 1.2 + k * 0.3, 1.5 - k * 1.6), (2.6, 2.4 + k * 0.4, 3.2), [W2, W1][k % 2], tilt=sd * 12)
    for j in range(9):  # foam on the crest
        B.spike([-7 + j * 1.75, 4.6, 0.6], [0, 0.6, -0.8], 1.8, 1.1, [FM], tiers=2)
    # the kraken's mantle: a tall dome leaning forward out of the water
    B.box((0, 10.5, 2.6), (9.4, 15.0, 9.0), KR, lean=-18, shape="Ellipsoid")  # one tall mantle, leaning back
    B.box((0, 7.6, 1.2), (10.2, 6.0, 9.4), KR3, shape="Ellipsoid")  # the head under it
    for sd in (-1, 1):  # fins near the top of the mantle
        B.box((sd * 4.2, 15.0, 4.6), (3.4, 0.6, 3.0), KR2, tilt=sd * 30, lean=-18, shape="Ellipsoid", stud=False)
    for k in range(10):  # darker spots on the dome
        th = k / 10 * math.tau
        B.box((math.cos(th) * 3.9, 10 + math.sin(k * 1.7) * 2.4, 2.2 + math.sin(th) * 3.6), (1.2, 1.2, 0.4), KR2,
              yaw=-math.degrees(th), shape="Ellipsoid", stud=False)
    # the face: big eyes over a hooked beak
    B.box((0, 9.0, -3.3), (7.0, 3.6, 0.4), KR2)  # face plate
    B.box((0, 6.0, -3.6), (2.4, 2.0, 1.6), BK, stud=False)  # beak
    B.spike([0, 5.4, -4.3], [0, -0.7, -1], 1.8, 1.3, [BK, c(25, 15, 20)], tiers=2)
    # the tentacles: two huge ones arching up over the top to grab, four out of the surf at the sides
    def tentacle(base, ctrl, tip, w0, n=9):
        pts = []
        for k in range(n):
            t = k / (n - 1)
            # quadratic bezier base -> ctrl -> tip
            pts.append([(1 - t) ** 2 * base[i] + 2 * (1 - t) * t * ctrl[i] + t * t * tip[i] for i in range(3)])
        B.chain(pts, lambda t: w0 - t * (w0 - 0.4), [KR, KR2])
        for k in range(2, n - 1, 2):  # sucker rows on the underside
            x, y, z = pts[k]
            B.box((x, y - (w0 - k * 0.12) * 0.45, z), (0.7, 0.25, 0.7), SU, shape="Cylinder", tilt=90, stud=False)
        neon.append(N("Ball", pts[-1], [0.55, 0.55, 0.55], CY))
        return pts
    for sd in (-1, 1):
        tentacle([sd * 4.2, 6.5, 0.0], [sd * 10.0, 21.0, -1.0], [sd * 3.5, 16.0, -9.5], 3.2, 11)  # arching over to grab
        tentacle([sd * 4.6, 3.0, -0.5], [sd * 12.0, 8.5, -4.0], [sd * 8.5, 1.8, -10.0], 2.8, 10)  # out of the surf
        tentacle([sd * 4.2, 2.6, 3.0], [sd * 13.0, 5.0, 5.5], [sd * 14.0, 1.2, -2.0], 2.4, 10)  # curling at the side
    neon.append(N("Block", [0, 6.2, -4.45], [1.6, 0.8, 0.15], CY, tr=0.4, light=12))  # glow in its beak
    for k in range(6):  # glowing spots down the mantle
        neon.append(N("Ball", [(-1) ** k * 2.6, 11.5 - k * 0.9, -0.6 + k * 0.5], [0.5, 0.5, 0.5], CY))
    S = Kit(82)
    for i in range(26):  # a ring of spray + fish whirling round it
        a = i / 26 * math.tau
        p = [math.cos(a) * 9.5, math.sin(i * 1.9) * 1.2, math.sin(a) * 9.5]
        if i % 4 == 0:
            S.box(p, (1.6, 0.9, 0.5), c(255, 170, 80), yaw=-math.degrees(a))
            S.spike(add(p, [0, 0, 0]), [math.sin(a), 0, -math.cos(a)], 0.8, 0.8, [c(255, 140, 60)], tiers=1)
        else:
            S.ball(p, 1.4, [FM, W3][i % 2])
    for k in range(8):
        a = k / 8 * math.tau
        neon.append({"spin": True, **N("Ball", [math.cos(a) * 10.5, 0.6, math.sin(a) * 10.5], [0.7, 0.7, 0.7], CY)})
    # huge glowing hunting eyes (with slit pupils) on the face plate
    face = angry_eyes(1.6, 0.0, 1.5, 0.7, c(255, 220, 80), WHITE, tilt=18, light=14, slit=INK)
    return B.parts, S.parts, [0, 9.0, -3.52], [0, 6.0, 0], face, neon


def candy():
    RD, WT, PK, GR, BL, YL, BR = c(235, 50, 60), c(255, 250, 245), c(255, 120, 200), c(80, 210, 110), c(90, 170, 255), c(255, 220, 70), c(150, 90, 50)
    B = Kit(91)
    neon = []
    jaw(B, [0, 6.0, -6.4], 7.6, [PK, c(230, 90, 170)], WT, n=8)
    for sd in (-1, 1):  # lollipop horns
        B.seg([sd * 3.0, 7.4, -6.0], [sd * 4.4, 12.0, -5.6], 0.5, WT, stud=False)
        for k, col in enumerate((RD, WT, BL, WT)):
            B.box((sd * 4.6, 12.8, -5.6), (3.0 - k * 0.6, 3.0 - k * 0.6, 0.4 + k * 0.05), col, shape="Cylinder", yaw=90, stud=False)
        neon.append(N("Disc", [sd * 4.6, 12.8, -5.9], [1.0, 1.0, 0.1], [RD, BL][sd > 0]))
    B.box((0, 8.6, -6.0), (5.4, 1.6, 2.0), c(110, 60, 30))  # chocolate brow
    for k in range(6):
        B.box((-2.2 + k * 0.9, 7.9 - (k % 2) * 0.4, -7.05), (0.4, 0.8 + (k % 2) * 0.6, 0.3), BR, stud=False)
    B.box((0, 8.6, -7.15), (4.0, 1.4, 0.3), c(80, 40, 20))
    S = Kit(92)
    S.ball((0, 0, 0), 12.0, WT)
    for i in range(8):  # jawbreaker stripes wrapping round
        a = i / 8 * math.pi
        for j in range(18):
            t = j / 18 * math.tau
            S.box((math.cos(t) * 6.0 * math.sin(a + 0.2), math.sin(t) * 6.0 * math.sin(a + 0.2), math.cos(a + 0.2) * 6.0), (1.6, 1.6, 0.5),
                  [RD, PK, GR, BL, YL][i % 5], yaw=0, tilt=math.degrees(t), stud=False)
    face = angry_eyes(1.2, 0.0, 1.2, 0.55, PK, WHITE, tilt=22, light=10) + brows(1.2, 0.75, 1.3, c(110, 60, 30), 26, 0.2)
    return B.parts, S.parts, [0, 8.6, -7.32], [0, 7.0, 3.0], face, neon


def crystal():
    CY, PU, PK, WH, SL = c(110, 230, 255), c(190, 120, 255), c(255, 140, 220), c(235, 250, 255), c(60, 66, 84)
    B = Kit(101)
    neon = []
    B.box((0, 11.0, -1.0), (6.4, 5.4, 6.0), CY, tilt=8, yaw=12)  # a diamond skull
    B.box((0, 13.4, -1.0), (5.4, 1.6, 5.2), WH, tilt=8, yaw=12)
    B.box((0, 8.4, -2.0), (4.6, 1.8, 4.0), PU, lean=16)  # jaw
    for k in range(6):
        B.spike([-1.8 + k * 0.72, 9.0, -4.4], [0, -1, -0.1], 1.4, 0.42, [WH, CY], tiers=2)
    B.box((0, 11.4, -4.15), (4.4, 2.2, 0.3), SL)  # dark sockets band
    for k in range(5):  # crystal crown
        x = -2.4 + k * 1.2
        B.spike([x, 14.2, -1.0], [x * 0.15, 1, 0], 3.4 - abs(x) * 0.4, 1.0, [CY, PU, PK][k % 3:] + [CY, PU, PK][:k % 3], tiers=3)
        neon.append(N("Block", [x + x * 0.15 * 3.0, 14.2 + 3.1 - abs(x) * 0.4, -1.0], [0.35, 0.35, 0.35], [CY, PU, PK][k % 3]))
    S = Kit(102)
    rng = S.rng
    for i in range(18):  # orbiting shards
        a = i / 18 * math.tau
        p = [math.cos(a) * 9.0, rng.uniform(-4, 5), math.sin(a) * 9.0]
        d = norm([rng.uniform(-1, 1), 1, rng.uniform(-1, 1)])
        S.spike(p, d, rng.uniform(2.4, 4.2), 1.2, [[CY, WH], [PU, WH], [PK, WH]][i % 3], tiers=2)
        if i % 2 == 0:
            neon.append({"spin": True, **N("Block", add(p, d, 3.0), [0.4, 0.4, 0.4], [CY, PU, PK][i % 3])})
    face = [F("Block", (1.3, 1.0, 0.1), (sd * 1.1, 0.0, 0.05), PK, tilt=sd * 22, light=12 if sd > 0 else None) for sd in (-1, 1)] + \
           [F("Block", (0.7, 0.36, 0.12), (sd * 1.05, -0.02, 0.1), WH, tilt=sd * 22) for sd in (-1, 1)]
    return B.parts, S.parts, [0, 11.4, -4.32], [0, 7.0, 0], face, neon


def wasteland():
    SG, SG2, SG3, YW, RU, MT, TX = c(110, 140, 50), c(80, 110, 40), c(140, 170, 70), c(220, 190, 40), c(150, 85, 50), c(120, 125, 130), c(170, 255, 60)
    B = Kit(111)
    rng = B.rng
    neon = []
    B.ball((0, 6.5, 0), 12.0, SG2)  # the sludge blob
    for i in range(26):
        d = norm([rng.uniform(-1, 1), rng.uniform(-0.3, 1), rng.uniform(-1, 1)])
        B.ball(add([0, 6.5, 0], d, 5.2), rng.uniform(2.6, 4.2), [SG, SG2, SG3][i % 3])
    for i in range(10):  # drips down to the ground
        a = i / 10 * math.tau
        B.seg([math.cos(a) * 5.6, 3.0, math.sin(a) * 5.6], [math.cos(a) * 6.0, 0.2, math.sin(a) * 6.0], 1.0, SG, stud=False)
    mc = [0, 5.0, -5.7]
    B.box(mc, (7.0, 2.6, 1.0), c(30, 40, 10), stud=False)  # gaping mouth
    for k in range(7):
        x = -3.0 + k
        B.spike([x, 6.2, -6.1], [0, -1, 0], 1.2, 0.5, [c(230, 220, 170)], tiers=1)
    neon.append(N("Block", [0, 4.9, -5.6], [6.0, 1.8, 0.3], TX, tr=0.3, light=14))
    for x in (-2.4, 0, 2.4):  # barrel crown
        B.box((x, 12.6, 0.4), (2.0, 2.8, 2.0), YW if x != 0 else RU, shape="Cylinder", tilt=90)
        neon.append(N("Block", [x + 0.5, 10.9, -0.6], [0.45, 2.2, 0.45], TX))
    for i in range(10):
        neon.append(N("Ball", [rng.uniform(-5, 5), rng.uniform(3, 11), rng.uniform(-5.4, -3)], [0.9, 0.9, 0.9], TX))
    B.box((0, 8.6, -5.9), (5.0, 2.0, 0.3), c(40, 50, 20))
    S = Kit(112)
    for i in range(16):  # scrap whirling round it
        a = i / 16 * math.tau
        p = [math.cos(a) * 9.0, rng.uniform(-3, 4), math.sin(a) * 9.0]
        [lambda: S.box(p, (2.4, 0.4, 1.6), MT, tilt=40, yaw=-math.degrees(a)),
         lambda: S.box(p, (1.4, 2.0, 1.4), [YW, RU][i % 2], shape="Cylinder", tilt=60),
         lambda: S.seg(p, add(p, [1.6, 1.0, 0]), 0.4, c(90, 80, 70))][i % 3]()
    face = [F("Block", (1.4, 0.7, 0.1), (-1.25, 0.0, 0.05), TX, tilt=-18, light=12), F("Block", (0.6, 0.3, 0.12), (-1.25, -0.02, 0.1), INK, tilt=-18),
            F("Block", (0.9, 0.5, 0.1), (1.3, 0.25, 0.05), TX, tilt=20), F("Block", (0.4, 0.22, 0.12), (1.3, 0.23, 0.1), INK, tilt=20),
            F("Block", (0.7, 0.4, 0.1), (0.1, -0.55, 0.05), TX), F("Block", (0.3, 0.2, 0.12), (0.1, -0.55, 0.1), INK)]
    return B.parts, S.parts, [0, 8.6, -6.07], [0, 6.5, 0], face, neon


BUILD = {"Meadow": meadow, "Desert": desert, "Frozen": frozen, "Volcano": volcano, "Storm": storm, "Cosmic": cosmic,
         "Jungle": jungle, "Abyss": abyss, "Candy": candy, "Crystal": crystal, "Wasteland": wasteland}
NO_NEON = {"Meadow", "Desert", "Frozen"}

if __name__ == "__main__":
    out = sys.argv[1]
    only = sys.argv[2:] or list(BUILD)
    os.makedirs(out, exist_ok=True)
    kit, spec = {}, {}
    for st in only:
        body, spin, anchor, spin_at, face, neon = BUILD[st]()
        kit["D_%s_Body" % st] = {"pivot": [0] * 12, "parts": body}
        kit["D_%s_Spin" % st] = {"pivot": [0] * 12, "parts": spin}
        spec[st] = {"anchor": anchor, "spinAt": spin_at, "face": face, "neon": [] if st in NO_NEON else neon, "glow": st not in NO_NEON}
        print(st, len(body), "+", len(spin), "parts,", len(neon), "neon")
    json.dump(kit, open(os.path.join(out, "disasters_v8_kit.json"), "w"))
    json.dump(spec, open(os.path.join(out, "disasters_v8_spec.json"), "w"))
