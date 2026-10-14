"""GUARDIANS v8: every guardian (except the Shadow King, tools/shadow_king_v8.py) rebuilt far more detailed and
scarier, each with its own custom face for Sleep / Notice / Awake, and real Neon details from stage 4 on
(the starting stages - Meadow, Desert, Frozen - have painted faces, no neon).
python tools/guardians_v8.py <out_dir>  ->  guardians_v8_kit.json (keys G_<Stage>) + guardians_v8_spec.json
Bake each with blender_parts_bake.py, then tools/make_v8_cfg.py + tools/apply_guardians_v8.luau.
Roblox axes, ground y = 0, front = -Z. The apply step scales each to its old height.
  Meadow    mossy boulder golem (sapling + nest on its head, flowers, vines, huge boulder fists)
  Desert    giant scorpion (armoured segments, 8 legs, huge pincers, curled stinger, sand swirl + bones)
  Frozen    yeti (shaggy fur tufts, ram horns, ice crystals on its shoulders, icicles, ice claws)
  Volcano   fire T-rex (obsidian hide with lava cracks, fire fins, open burning jaws)
  Storm     thundercloud colossus (storm-cloud body, lightning claws + crown, rain funnel)
  Cosmic    void horror (dark core, galaxy bands, fanged maw, tentacles, planet rings, stars)
  Jungle    venom serpent (mossy coils, flared hood with eye markings, dripping fangs, rattle)
  Abyss     kraken (dome mantle, barnacles + coral, curling suckered tentacles, beak)
  Candy     gingerbread titan (icing, gumdrop buttons, candy-cane club, bitten ear, frosting drips)
  Crystal   crystal golem (slate body bursting with crystal clusters, gem core, crystal crown)
  Wasteland mutant beast (hunched, one huge arm, bolted plates, leaking barrels, pustules)
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dragon_models import Kit, add, c, lerp, norm, sub  # noqa: E402
from v8_faces import (INK, WHITE, F, N, angry_eyes, brows, closed_eyes, mouth_bar, mouth_o, round_eyes,  # noqa: E402
                      teeth, zigzag)

BN = c(232, 226, 205)
# JOINTS[stage][group] = where that body part turns (Roblox axes): the game swings each limb round it
JOINTS = {}


def rock_cluster(K, ctr, r, n, cols, rng, stud=True):
    for i in range(n):
        d = norm([rng.uniform(-1, 1), rng.uniform(-0.6, 1), rng.uniform(-1, 1)])
        s = rng.uniform(r * 0.45, r * 0.8)
        K.box(add(ctr, d, r * 0.55), (s, s * rng.uniform(0.7, 1.1), s), cols[i % len(cols)], tilt=rng.uniform(-30, 30),
              lean=rng.uniform(-30, 30), yaw=rng.uniform(0, 90), stud=stud)


def flower(K, p, col, s=1.0):
    K.seg(sub(p, [0, 0.8 * s, 0]), p, 0.15 * s, c(70, 150, 60), stud=False)
    for a in range(5):
        ang = a / 5 * math.tau
        K.ball(add(p, [math.cos(ang) * 0.3 * s, 0, math.sin(ang) * 0.3 * s]), 0.4 * s, col)
    K.ball(add(p, [0, 0.08, 0]), 0.3 * s, c(255, 220, 80))


# =============================================================================================== MEADOW
def meadow():
    K = Kit(101)
    rng = K.rng
    S1, S2, S3, MO, MO2 = c(130, 130, 125), c(105, 108, 104), c(155, 152, 145), c(90, 160, 70), c(70, 130, 55)
    JOINTS["Meadow"] = {"LegN": [-2.4, 3.8, 0.6], "LegP": [2.4, 3.8, 0.6], "ArmN": [-5.4, 9.6, -0.1],
                        "ArmP": [5.4, 9.6, -0.1], "Head": [0, 11.4, -0.2]}
    for sd in (-1, 1):  # stubby boulder legs
        K.g = "LegN" if sd < 0 else "LegP"
        K.box((sd * 2.4, 1.9, 0.6), (3.2, 3.6, 3.4), S2, yaw=sd * 8)
        K.box((sd * 2.5, 0.5, -0.1), (3.6, 1.0, 4.0), S1)
    K.g = "Body"
    K.box((0, 7.4, 0.6), (8.0, 7.0, 6.0), S1)  # torso
    rock_cluster(K, (0, 7.4, 0.6), 4.2, 14, [S1, S2, S3], rng)
    K.box((0, 11.2, 0.6), (8.6, 0.9, 6.4), MO)  # moss on the shoulders
    for k in range(10):
        K.spike([rng.uniform(-3.8, 3.8), 11.6, rng.uniform(-2.4, 3.4)], [rng.uniform(-0.3, 0.3), 1, rng.uniform(-0.3, 0.3)], rng.uniform(0.6, 1.4), 0.35, [MO2, MO], tiers=2)
    for sd in (-1, 1):
        sh = [sd * 4.8, 10.2, 0.4]
        rock_cluster(K, sh, 2.0, 5, [S2, S3], rng)
        K.box(add(sh, [0, 1.2, 0]), (3.4, 0.6, 3.4), MO)
        K.g = "ArmN" if sd < 0 else "ArmP"
        K.box((sd * 5.8, 7.6, -0.2), (2.6, 3.4, 2.6), S2, tilt=sd * 6)  # upper arm
        K.box((sd * 6.2, 4.6, -0.8), (2.9, 3.4, 2.9), S1, tilt=-sd * 4)  # forearm
        K.box((sd * 6.4, 1.7, -1.2), (3.8, 3.2, 3.8), S3)  # boulder fist
        for k in range(3):
            K.box((sd * 6.4 + (k - 1) * 1.1, 2.6, -3.15), (0.9, 1.0, 0.5), S2)  # knuckles
        K.box((sd * 6.4, 3.4, -1.2), (3.2, 0.5, 3.2), MO)  # moss on the fist
        K.g = "Body"
    # vines + flowers down the torso
    for k in range(4):
        x = -3 + k * 2
        pts = [[x, 11, -2.5], [x + 0.4, 8.5, -2.75], [x - 0.3, 6, -2.7], [x + 0.2, 4.4, -2.6]]
        K.chain(pts, lambda t: 0.25, [MO2], stud=False)
        flower(K, [x + 0.3, 7.4, -3.0], [c(255, 120, 170), c(255, 230, 90), c(170, 130, 255), c(255, 160, 80)][k], 0.9)
    # the head: a big boulder, mossy cap, a sapling and a bird nest
    K.g = "Head"
    K.box((0, 13.4, -0.4), (5.4, 4.4, 4.8), S3)
    rock_cluster(K, (0, 13.6, 0.2), 2.4, 5, [S1, S2], rng)
    K.box((0, 15.8, -0.4), (5.8, 0.9, 5.2), MO)
    K.box((0, 13.1, -2.85), (4.4, 3.2, 0.4), c(95, 98, 95))  # face plate
    K.box((0, 14.85, -2.95), (4.6, 0.7, 0.8), MO2)  # mossy brow
    K.seg([1.2, 16.2, 0.4], [1.0, 19.0, 0.6], 0.6, c(110, 80, 50))  # sapling
    for k in range(5):
        a = k / 5 * math.tau
        K.box((1.0 + math.cos(a) * 1.0, 19.2 + (k % 2) * 0.5, 0.6 + math.sin(a) * 1.0), (1.6, 1.2, 1.6), [MO, MO2][k % 2], yaw=k * 30)
    K.box((-1.4, 16.4, 0.6), (1.8, 0.6, 1.8), c(140, 100, 60), shape="Cylinder", tilt=90, stud=False)  # nest
    for k in range(3):
        K.ball([-1.4 + (k - 1) * 0.45, 16.85, 0.6 + (k % 2) * 0.3], 0.5, c(190, 225, 255))
    K.g = "Body"
    for k in range(4):  # mushrooms on its back
        p = [rng.uniform(-3, 3), rng.uniform(6, 11), 3.7]
        K.seg(p, add(p, [0, 0, 0.6]), 0.3, c(240, 235, 220), stud=False)
        K.box(add(p, [0, 0.1, 0.8]), (1.0, 1.0, 0.4), c(220, 50, 50), shape="Cylinder", yaw=90, stud=False)
    anchor = [0, 13.1, -3.08]
    DK, PK = c(40, 36, 34), c(255, 150, 170)
    faces = {
        "Sleep": closed_eyes(0.95, 0.35, 0.9, DK) + mouth_bar(-0.85, 1.0, 0.16, DK)
        + [F("Block", (0.55, 0.3, 0.06), (sd * 1.55, -0.3, 0.03), PK) for sd in (-1, 1)],
        "Notice": round_eyes(0.95, 0.3, 1.05, WHITE, DK, INK) + brows(0.95, 1.2, 0.9, DK, -12) + mouth_o(-0.95, 0.65, DK),
        "Awake": angry_eyes(0.95, 0.3, 1.1, 0.55, c(255, 210, 70), INK, tilt=20) + brows(0.95, 0.95, 1.1, DK, 26, 0.22)
        + mouth_bar(-0.95, 1.7, 0.42, DK) + teeth(-0.78, 1.5, 4, c(210, 210, 200), 0.3),
    }
    return K.parts, anchor, faces, []


# =============================================================================================== DESERT
def desert():
    K = Kit(202)
    rng = K.rng
    SA, SA2, SA3, DK, ST = c(210, 160, 90), c(170, 120, 60), c(235, 195, 130), c(90, 55, 30), c(60, 35, 25)
    K.box((0, 3.0, -1.4), (6.0, 2.6, 5.0), SA)  # head + thorax
    K.box((0, 4.45, -1.4), (5.0, 0.5, 4.2), SA2)
    for k in range(5):  # armoured tail segments of the body, with ridges
        z = 1.6 + k * 1.5
        w = 5.4 - k * 0.5
        K.box((0, 2.9 - k * 0.05, z), (w, 2.4, 1.6), SA if k % 2 == 0 else SA3)
        K.box((0, 4.15, z), (w * 0.8, 0.3, 1.5), SA2, stud=False)
        K.spike([0, 4.2, z], [0, 1, 0.3], 0.9, 0.6, [SA2, DK], tiers=2)
    for sd in (-1, 1):
        K.g = "LegN" if sd < 0 else "LegP"
        for k in range(4):  # 8 legs
            z = -2.4 + k * 1.7
            hip = [sd * 2.6, 3.0, z]
            knee = [sd * 5.0, 4.6, z + (k - 1.5) * 0.4]
            foot = [sd * 6.4, 0.2, z + (k - 1.5) * 0.9]
            K.seg(hip, knee, 0.8, SA2)
            K.seg(knee, foot, 0.6, SA)
            K.spike(foot, [sd * 0.2, -1, 0], 0.5, 0.3, [DK], tiers=1)
        # the pincers
        K.g = "ArmN" if sd < 0 else "ArmP"
        sh = [sd * 2.8, 3.2, -3.4]
        el = [sd * 4.8, 3.8, -5.4]
        K.seg(sh, el, 1.2, SA2)
        K.seg(el, [sd * 4.2, 3.6, -7.6], 1.3, SA)
        palm = [sd * 4.0, 3.6, -8.6]
        K.box(palm, (2.6, 2.0, 2.6), SA3)
        K.spike(add(palm, [sd * 0.3, 0.5, -1.1]), [-sd * 0.25, 0.25, -1], 2.6, 1.2, [SA, SA3, DK], tiers=3)
        K.spike(add(palm, [-sd * 0.4, -0.6, -1.1]), [-sd * 0.15, -0.2, -1], 2.0, 0.9, [SA, DK], tiers=2)
        K.g = "Body"
        K.spike([sd * 0.8, 2.2, -4.1], [-sd * 0.4, -0.3, -1], 1.0, 0.4, [DK], tiers=1)  # mandibles
    # the tail curling up and over with a stinger
    K.g = "Tail"
    JOINTS["Desert"] = {"LegN": [-2.6, 3.0, 0.0], "LegP": [2.6, 3.0, 0.0], "ArmN": [-2.8, 3.2, -3.4],
                        "ArmP": [2.8, 3.2, -3.4], "Tail": [0, 3.2, 8.4]}
    pts = []
    for k in range(8):
        a = k / 7 * math.pi * 1.05
        pts.append([0, 3.2 + math.sin(a) * 7.2, 8.6 + math.sin(a * 0.55) * 3.2 - (k / 7) ** 2 * 6.8])
    K.chain(pts, lambda t: 1.9 - t * 0.7, [SA, SA2])
    for p in pts[1:-1]:
        K.spike(add(p, [0, 0.9, 0.2]), [0, 1, 0.3], 0.8, 0.5, [DK], tiers=1)
    K.ball(pts[-1], 2.0, SA3)
    K.spike(add(pts[-1], [0, -0.4, -0.7]), [0, -0.6, -1], 2.6, 0.8, [DK, ST], tiers=2)
    K.ball(add(pts[-1], [0, -1.9, -2.6]), 0.45, c(150, 230, 80))  # a venom drop
    K.g = "Body"
    # a swirl of sand round its tail, with bones and a skull caught in it
    for i in range(18):
        a = i / 18 * math.tau
        r = 4.2 + (i % 3) * 0.6
        y = 1 + (i % 6) * 1.6
        K.box((math.cos(a) * r, y, 9 + math.sin(a) * r * 0.8), (1.6, 0.4, 0.8), [SA3, c(225, 185, 120)][i % 2], yaw=-math.degrees(a), stud=False)
    for k in range(3):
        K.seg([rng.uniform(-3, 3), 0.3, rng.uniform(4, 12)], [rng.uniform(-3, 3), 0.3, rng.uniform(4, 12)], 0.35, BN, stud=False)
    K.box((3.2, 0.7, 12.0), (1.4, 1.2, 1.4), BN)  # a skull in the sand
    K.box((0, 3.3, -3.92), (3.8, 1.8, 0.3), ST)  # face plate
    anchor = [0, 3.3, -4.08]
    AM = c(255, 175, 50)
    small = [F("Disc", (0.32, 0.32, 0.1), (x, y, 0.05), INK) for x, y in ((-1.5, 0.55), (1.5, 0.55), (-1.6, -0.3), (1.6, -0.3))]
    faces = {
        "Sleep": closed_eyes(0.6, 0.15, 0.7, SA3) + small,
        "Notice": round_eyes(0.6, 0.12, 0.85, c(255, 220, 140), AM, INK) + small,
        "Awake": angry_eyes(0.6, 0.12, 0.95, 0.42, AM, INK, tilt=22) + [
            F("Disc", (0.32, 0.32, 0.1), (x, y, 0.05), c(220, 60, 40)) for x, y in ((-1.5, 0.55), (1.5, 0.55), (-1.6, -0.3), (1.6, -0.3))],
    }
    return K.parts, anchor, faces, []


# =============================================================================================== FROZEN
def frozen():
    K = Kit(303)
    rng = K.rng
    W1, W2, W3, SK, IC, IC2, HN = c(240, 245, 255), c(215, 228, 245), c(190, 205, 230), c(120, 140, 170), c(150, 220, 255), c(220, 245, 255), c(170, 180, 200)
    JOINTS["Frozen"] = {"LegN": [-2.3, 4.2, 0.6], "LegP": [2.3, 4.2, 0.6], "ArmN": [-5.0, 10.4, -0.2],
                        "ArmP": [5.0, 10.4, -0.2], "Head": [0, 11.6, -0.3]}
    for sd in (-1, 1):
        K.g = "LegN" if sd < 0 else "LegP"
        K.box((sd * 2.3, 2.2, 0.6), (3.0, 4.2, 3.2), W2)
        K.box((sd * 2.4, 0.5, -0.2), (3.4, 1.0, 4.0), SK)
        for k in range(3):
            K.spike([sd * 2.4 + (k - 1) * 0.9, 0.4, -2.2], [0, -0.2, -1], 0.9, 0.45, [IC], tiers=1)
    K.g = "Body"
    K.box((0, 8.2, 0.6), (7.8, 7.4, 6.2), W1)  # torso
    K.box((0, 7.4, -2.6), (5.0, 5.0, 0.4), W3)  # belly
    for k in range(30):  # shaggy fur tufts
        a = rng.uniform(0, math.tau)
        y = rng.uniform(4.5, 11.5)
        p = [math.sin(a) * 4.0, y, math.cos(a) * 3.2 + 0.6]
        K.spike(p, [math.sin(a) * 0.6, -0.5, math.cos(a) * 0.6], rng.uniform(1.0, 1.8), 0.9, [W1, W2], tiers=2)
    for sd in (-1, 1):
        sh = [sd * 4.6, 11.0, 0.4]
        K.box(sh, (3.6, 3.0, 3.6), W2)
        for k in range(4):  # ice crystals growing out of the shoulders
            K.spike(add(sh, [sd * rng.uniform(0, 1.2), 1.2, rng.uniform(-1.2, 1.2)]), [sd * rng.uniform(0.1, 0.6), 1, rng.uniform(-0.3, 0.3)], rng.uniform(1.6, 3.0), 0.9, [IC, IC2], tiers=2)
        K.g = "ArmN" if sd < 0 else "ArmP"
        K.box((sd * 5.6, 8.4, -0.4), (2.9, 4.2, 2.9), W1, tilt=sd * 5)
        K.box((sd * 6.0, 4.6, -0.8), (3.1, 4.0, 3.1), W2)
        K.box((sd * 6.2, 1.6, -1.4), (3.6, 2.4, 3.8), SK)  # hands
        for k in range(4):
            K.spike([sd * 6.2 + (k - 1.5) * 0.85, 1.0, -3.3], [0, -0.3, -1], 1.2, 0.5, [IC, IC2], tiers=2)
        for k in range(3):  # icicles off the arms
            K.spike([sd * (5.6 + k * 0.2), 6.3 - k * 1.3, 0.8], [0, -1, 0], 1.4, 0.4, [IC2], tiers=2)
        K.g = "Body"
    K.g = "Head"
    K.box((0, 13.8, -0.4), (5.6, 4.8, 5.0), W1)  # head
    K.box((0, 15.25, -2.6), (5.8, 1.2, 1.4), W2)  # shaggy brow
    for k in range(5):
        K.spike([-2.2 + k * 1.1, 15.8, -2.8], [0, 0.3, -1], 0.9, 0.6, [W1], tiers=1)
    K.box((0, 13.4, -2.9), (4.2, 3.2, 0.4), SK)  # face plate
    for sd in (-1, 1):  # curled ram horns
        pts = []
        for k in range(8):
            t = k / 7 * 1.5 * math.pi
            r = 1.9 - k * 0.12
            pts.append([sd * (2.6 + k * 0.2 + r * (1 - math.cos(t)) * 0.4), 15.2 + r * math.sin(t), 0.2 + r * (1 - math.cos(t)) * 0.9])
        K.chain(pts, lambda t: 1.2 - t * 0.7, [HN, c(140, 150, 170)])
    for k in range(5):  # icicle beard
        x = -1.2 + k * 0.6
        K.spike([x, 11.5, -2.6], [0, -1, 0.1], 1.6 - abs(x) * 0.5, 0.45, [IC, IC2], tiers=2)
    K.g = "Body"
    anchor = [0, 13.4, -3.12]
    DK, BL = c(30, 40, 60), c(90, 170, 255)
    faces = {
        "Sleep": closed_eyes(0.95, 0.35, 0.95, DK) + mouth_bar(-0.95, 1.2, 0.2, DK)
        + [F("Block", (0.18, 0.7, 0.08), (0.5, -1.35, 0.06), IC2)],
        "Notice": round_eyes(0.95, 0.3, 1.1, WHITE, BL, INK) + mouth_o(-1.05, 0.9, DK)
        + [F("Block", (0.25, 0.5, 0.1), (sd * 0.35, -0.75, 0.08), WHITE) for sd in (-1, 1)],
        "Awake": angry_eyes(0.95, 0.35, 1.15, 0.55, BL, c(220, 245, 255), tilt=22) + brows(0.95, 1.05, 1.2, DK, 24, 0.2)
        + mouth_bar(-1.0, 2.0, 0.55, DK) + teeth(-0.78, 1.7, 5, WHITE, 0.28)
        + [F("Block", (0.32, 0.75, 0.1), (sd * 0.75, -1.0, 0.1), WHITE) for sd in (-1, 1)],
    }
    return K.parts, anchor, faces, []


# =============================================================================================== VOLCANO
def volcano():
    K = Kit(404)
    rng = K.rng
    OB, OB2, RD, RD2, BN2, LV, LV2 = c(40, 30, 32), c(62, 44, 42), c(150, 40, 25), c(110, 28, 20), c(240, 225, 190), c(255, 120, 20), c(255, 210, 80)
    neon = []
    JOINTS["Volcano"] = {"LegN": [-2.6, 7.4, 2.2], "LegP": [2.6, 7.4, 2.2], "Head": [0, 12.4, -2.8],
                         "ArmN": [-2.4, 9.8, -3.4], "ArmP": [2.4, 9.8, -3.4], "Tail": [0, 9.0, 5.2]}
    for sd in (-1, 1):
        K.g = "LegN" if sd < 0 else "LegP"
        K.box((sd * 2.6, 5.4, 2.0), (3.4, 4.6, 4.6), OB2, lean=-12)  # thighs
        K.box((sd * 2.6, 2.4, 1.4), (2.4, 3.4, 2.4), OB)
        K.box((sd * 2.6, 0.6, 0.6), (3.2, 1.2, 4.2), OB2)
        for k in range(3):
            K.spike([sd * 2.6 + (k - 1) * 0.9, 0.5, -1.6], [0, -0.3, -1], 1.2, 0.5, [BN2], tiers=2)
        neon.append(N("Block", [sd * 4.32, 5.6, 2.0], [0.12, 2.6, 0.25], LV, rz=0, tr=0))
    K.g = "Body"
    K.box((0, 9.4, 1.6), (6.2, 6.0, 9.0), OB, lean=-14)  # body
    K.box((0, 7.6, 0.4), (4.6, 2.0, 7.4), RD2, lean=-14)  # belly
    for i in range(7):  # lava cracks over the hide (neon)
        z = -2 + i * 1.2
        neon.append(N("Block", [3.15, 9.2 + math.sin(i) * 1.2, z], [0.12, 1.6, 0.25], LV, rz=0))
        neon.append(N("Block", [-3.15, 9.0 + math.cos(i) * 1.2, z + 0.4], [0.12, 1.4, 0.25], LV, rz=0))
    neck = [[0, 11.5, -2.4], [0, 13.0, -3.8], [0, 14.0, -4.8]]
    K.chain(neck, lambda t: 4.0 - t * 0.6, [OB, OB2])
    K.g = "Head"
    K.box((0, 14.8, -5.2), (5.0, 4.0, 6.4), OB2)  # skull
    K.box((0, 14.2, -9.0), (4.2, 1.6, 2.6), OB2)  # upper jaw
    K.box((0, 12.2, -7.6), (3.8, 1.1, 4.6), OB, lean=24)  # open lower jaw
    for k in range(6):
        x = -1.6 + k * 0.64
        K.spike([x, 13.3, -9.9], [0, -1, 0], 0.9, 0.4, [BN2], tiers=1)
        K.spike([x, 12.0, -9.2], [0, 1, -0.2], 0.7, 0.35, [BN2], tiers=1)
    neon.append(N("Block", [0, 12.95, -8.2], [3.0, 0.9, 2.4], LV, light=18))  # fire in its mouth
    neon.append(N("Block", [0, 13.0, -8.4], [1.6, 0.5, 2.0], LV2))
    for sd in (-1, 1):
        neon.append(N("Ball", [sd * 0.9, 14.9, -10.35], [0.45, 0.45, 0.45], LV))  # nostril embers
        K.box((sd * 2.55, 16.6, -5.6), (0.6, 0.9, 3.4), RD, tilt=sd * 10)  # brow ridges
        K.spike([sd * 2.0, 16.6, -3.4], [sd * 0.4, 1, 0.6], 2.2, 0.9, [RD, OB], tiers=2)  # horns
        K.g = "ArmN" if sd < 0 else "ArmP"
        K.seg([sd * 2.4, 9.8, -3.4], [sd * 2.8, 8.6, -5.0], 0.7, OB2)  # tiny arms
        K.spike([sd * 2.8, 8.6, -5.0], [0, -0.4, -1], 0.8, 0.4, [BN2], tiers=1)
        K.g = "Head"
    # tail + fire fins down the back
    K.g = "Tail"
    tail = [[0, 9.2, 6.0], [0, 7.4, 9.0], [0.8, 5.0, 11.6], [1.6, 2.6, 13.6], [2.2, 1.0, 15.2]]
    K.chain(tail, lambda t: 3.4 - t * 2.4, [OB, OB2])
    K.g = "Body"
    fins = [[0, 16.6, -5.0], [0, 15.6, -2.8], [0, 13.6, -1.0], [0, 12.6, 1.0], [0, 12.0, 3.2], [0, 10.8, 5.6], [0.4, 8.6, 8.6], [0.9, 6.2, 11.0]]
    for i, p in enumerate(fins):
        L = 4.2 if i in (2, 3, 4) else 3.0
        K.spike(p, [0, 1, 0.4], L, 1.9, [RD2, RD, LV], tiers=3)
        tip = add(p, norm([0, 1, 0.4]), L * 0.92)
        neon.append(N("Block", tip, [0.4, 0.6, 0.4], LV2))
    K.g = "Head"
    K.box((0, 15.8, -8.42), (4.4, 1.8, 0.3), c(25, 18, 20))  # face plate
    K.g = "Body"
    anchor = [0, 15.8, -8.58]
    YL, OR = c(255, 220, 60), c(255, 120, 20)
    faces = {
        "Sleep": [F("Block", (0.95, 0.16, 0.1), (sd * 1.15, 0.0, 0.05), OR, tilt=-sd * 10, tr=0.4) for sd in (-1, 1)]
        + [F("Ball", (0.6, 0.6, 0.6), (sd * 0.9, -1.4, 0.6), c(130, 120, 120), tr=0.3) for sd in (-1, 1)],
        "Notice": round_eyes(1.15, 0.0, 0.9, YL, OR, INK, slit=True, shine=False),
        "Awake": angry_eyes(1.15, -0.05, 1.05, 0.5, YL, INK, tilt=20, light=14, slit=INK)
        + [F("Block", (1.2, 0.22, 0.1), (sd * 1.15, 0.55, 0.1), OR, tilt=sd * 26) for sd in (-1, 1)],
    }
    return K.parts, anchor, faces, neon


# =============================================================================================== STORM
def storm():
    K = Kit(505)
    rng = K.rng
    CL, CL2, CL3, YL, CY, RN = c(52, 56, 74), c(36, 38, 54), c(74, 80, 102), c(255, 230, 60), c(140, 220, 255), c(150, 190, 230)
    neon = []
    K.ball((0, 11, 0.4), 9.0, CL2)
    for i in range(22):  # the storm-cloud body
        a = i / 22 * math.tau
        y = 7 + (i % 5) * 2.2
        r = 4.2 - abs(y - 11) * 0.12
        K.ball((math.cos(a) * r, y, math.sin(a) * r * 0.8 + 0.4), rng.uniform(3.2, 4.8), [CL, CL2, CL3][i % 3])
    for k in range(6):  # funnelling down into rain
        y = 5.6 - k * 0.9
        K.ball((rng.uniform(-0.6, 0.6), y, 0.4), 4.2 - k * 0.6, [CL2, CL][k % 2])
    for k in range(10):
        x, z = rng.uniform(-3, 3), rng.uniform(-2, 3)
        K.seg([x, 3.8, z], [x - 0.3, 0.6, z], 0.12, RN, stud=False)
    JOINTS["Storm"] = {"ArmN": [-4.0, 12.6, 0.0], "ArmP": [4.0, 12.6, 0.0], "Head": [0, 13.0, -0.4]}
    for sd in (-1, 1):  # cloud arms with lightning claws
        K.g = "ArmN" if sd < 0 else "ArmP"
        pts = [[sd * 4.0, 12.6, 0.0], [sd * 6.6, 11.6, -1.4], [sd * 8.4, 9.6, -2.6]]
        for p in pts:
            K.ball(p, 3.0, [CL, CL3][int(abs(p[0])) % 2])
        hand = [sd * 9.0, 8.2, -3.4]
        K.ball(hand, 3.2, CL2)
        for f in range(3):
            p = add(hand, [sd * 0.4 + (f - 1) * 0.9, -1.0, -0.8])
            for k, d in enumerate(([0.4, -1, 0], [-0.6, -0.6, 0], [0.4, -1, 0])):
                q = add(p, norm([d[0] * sd, d[1], d[2]]), 1.2)
                K.seg(p, q, 0.42, YL, stud=False)
                neon.append(N("Block", lerp(p, q, 0.5), [0.28, 1.25, 0.28], YL, rz=math.degrees(math.atan2(-(q[0] - p[0]), q[1] - p[1]))))
                p = q
    K.g = "Head"
    K.ball((0, 15.4, -0.4), 6.2, CL)  # head
    for k in range(6):
        a = k / 6 * math.tau
        K.ball((math.cos(a) * 2.6, 15.6 + math.sin(a) * 1.6, 0.2), 3.0, [CL2, CL3][k % 2])
    for k in range(5):  # a crown of lightning
        x = -2.0 + k
        p = [x, 18.0, -0.4]
        for j, d in enumerate(([0.3, 1, 0], [-0.4, 0.8, 0], [0.3, 1, 0])):
            q = add(p, norm(d), 0.9 + (k % 2) * 0.4)
            K.seg(p, q, 0.36, YL, stud=False)
            neon.append(N("Block", lerp(p, q, 0.5), [0.24, 1.0, 0.24], YL, rz=math.degrees(math.atan2(-(q[0] - p[0]), q[1] - p[1]))))
            p = q
    K.g = "Body"
    for k in range(4):  # lightning crackling across its body
        p = [rng.uniform(-3, 3), rng.uniform(8, 13), -3.9]
        neon.append(N("Block", p, [0.18, 1.4, 0.12], CY, rz=rng.uniform(-40, 40)))
    K.g = "Head"
    K.box((0, 15.2, -3.25), (4.8, 3.2, 0.4), c(45, 50, 66))  # face plate
    K.g = "Body"
    anchor = [0, 15.2, -3.47]
    GR = c(200, 210, 225)
    faces = {
        "Sleep": closed_eyes(1.0, 0.35, 0.95, GR) + [F("Disc", (0.5, 0.5, 0.08), (0, -0.9, 0.05), GR)],
        "Notice": round_eyes(1.0, 0.3, 1.1, WHITE, YL, INK) + zigzag(-0.95, 1.4, 4, YL, thick=0.14),
        "Awake": angry_eyes(1.0, 0.3, 1.2, 0.5, YL, WHITE, tilt=22, light=16) + zigzag(-0.95, 2.2, 6, YL, thick=0.2)
        + brows(1.0, 0.95, 1.2, CL2, 24, 0.22),
    }
    return K.parts, anchor, faces, neon


# =============================================================================================== COSMIC
def cosmic():
    K = Kit(606)
    rng = K.rng
    V1, V2, V3, PK, PU, CY, BN2 = c(30, 18, 48), c(52, 30, 80), c(90, 50, 140), c(255, 90, 200), c(160, 80, 255), c(90, 220, 255), c(235, 225, 210)
    neon = []
    K.ball((0, 15, 0), 11.0, V1)
    for k in range(4):  # galaxy bands
        a = k * 0.8
        for j in range(16):
            t = j / 16 * math.tau
            K.box((math.cos(t) * 5.4, 15 + math.sin(t + a) * 1.2 + (k - 1.5) * 1.6, math.sin(t) * 5.4), (1.6, 0.5, 0.7), [V2, V3, PU][j % 3], yaw=-math.degrees(t))
    for i in range(14):  # armour plates + spikes radiating
        d = norm([rng.uniform(-1, 1), rng.uniform(-0.4, 1), rng.uniform(-0.2, 1)])
        p = add([0, 15, 0], d, 5.4)
        K.spike(p, d, rng.uniform(2.0, 3.6), 1.2, [V2, V3, PK], tiers=3)
        neon.append(N("Block", add(p, d, 3.0), [0.35, 0.35, 0.35], PK))
    # the maw: a ring of fangs on the lower front
    mc = [0, 12.0, -5.0]
    for k in range(14):
        a = k / 14 * math.tau
        p = add(mc, [math.cos(a) * 2.2, math.sin(a) * 1.6, 0])
        K.spike(p, [-math.cos(a), -math.sin(a), -0.3], 1.2, 0.5, [BN2], tiers=1)
    K.box(mc, (4.2, 3.0, 0.4), c(10, 4, 16))
    neon.append(N("Block", add(mc, [0, 0, -0.1]), [3.6, 2.4, 0.15], PU, tr=0.3, light=16))
    JOINTS["Cosmic"] = {"TentN": [-3.0, 10.0, 0.0], "TentP": [3.0, 10.0, 0.0]}
    for i in range(8):  # tentacles
        a = i / 8 * math.tau
        K.g = "TentN" if math.cos(a) < -0.01 or (abs(math.cos(a)) <= 0.01 and math.sin(a) < 0) else "TentP"
        pts = []
        for k in range(7):
            t = k / 6
            r = 3.0 + t * 4.0
            pts.append([math.cos(a + t * 0.8) * r, 10.0 - t * 8.0 + (t > 0.7) * (t - 0.7) * 6, math.sin(a + t * 0.8) * r])
        K.chain(pts, lambda t: 1.8 - t * 1.2, [V2, V3])
        neon.append(N("Ball", pts[-1], [0.7, 0.7, 0.7], CY))
    K.g = "Body"
    for ring, (tilt, r) in enumerate(((18, 8.6), (-24, 10.2))):  # planet rings
        for j in range(30):
            t = j / 30 * math.tau
            x, z = math.cos(t) * r, math.sin(t) * r
            y = 15 + math.sin(t) * r * math.sin(math.radians(tilt))
            K.box((x, y, z * math.cos(math.radians(tilt))), (1.8, 0.3, 0.6), [V3, PU, c(200, 160, 255)][j % 3], yaw=-math.degrees(t), stud=False)
    for k in range(12):
        neon.append(N("Block", [rng.uniform(-10, 10), rng.uniform(6, 24), rng.uniform(-6, 6)], [0.3, 0.3, 0.3], c(255, 255, 255)))
    K.box((0, 17.2, -5.05), (5.4, 3.0, 0.4), c(12, 6, 20))  # face plate
    anchor = [0, 17.2, -5.27]
    faces = {
        "Sleep": closed_eyes(1.3, 0.1, 0.7, V3) + closed_eyes(0.0, 0.4, 1.1, V3)[1:2],
        "Notice": round_eyes(1.5, -0.1, 0.75, c(240, 230, 255), PU, INK) + [
            F("Disc", (1.6, 1.6, 0.1), (0, 0.5, 0.05), PK, pop=True), F("Disc", (1.3, 1.3, 0.12), (0, 0.5, 0.09), c(250, 240, 255), pop=True),
            F("Block", (0.25, 1.1, 0.14), (0, 0.5, 0.14), INK, pop=True)],
        "Awake": [F("Disc", (1.5, 1.5, 0.1), (0, 0.45, 0.05), PK, light=18), F("Block", (0.25, 1.1, 0.14), (0, 0.45, 0.12), INK)]
        + [F("Disc", (0.7, 0.7, 0.1), (x, y, 0.05), CY) for x, y in ((-1.6, 0.6), (1.6, 0.6), (-1.2, -0.6), (1.2, -0.6))]
        + [F("Block", (0.12, 0.5, 0.12), (x, y, 0.1), INK) for x, y in ((-1.6, 0.6), (1.6, 0.6), (-1.2, -0.6), (1.2, -0.6))],
    }
    return K.parts, anchor, faces, neon


# =============================================================================================== JUNGLE
def jungle():
    K = Kit(707)
    rng = K.rng
    G1, G2, G3, YB, MO, VN, PK = c(70, 150, 60), c(50, 118, 46), c(100, 185, 70), c(240, 215, 70), c(90, 160, 70), c(150, 255, 80), c(230, 110, 140)
    neon = []
    for ring_i, (y, r, s) in enumerate(((1.6, 6.4, 3.4), (4.4, 5.2, 3.1), (7.0, 4.0, 2.7))):
        n = 18 - ring_i * 3
        for i in range(n):
            a = i / n * math.tau + ring_i * 0.6
            col = YB if i % 4 == 0 else (G1 if (i + ring_i) % 2 else G2)
            K.box((math.cos(a) * r, y, math.sin(a) * r + 1.2), (s, s, s * 1.15), col, yaw=-math.degrees(a))
            if i % 3 == 0:
                K.box((math.cos(a) * r, y + s / 2 + 0.1, math.sin(a) * r + 1.2), (s * 0.8, 0.3, s * 0.8), MO, yaw=-math.degrees(a), stud=False)
            if i % 5 == 1:
                flower(K, [math.cos(a) * r, y + s / 2 + 0.7, math.sin(a) * r + 1.2], [PK, c(255, 230, 90), c(190, 120, 255)][i % 3], 0.8)
    JOINTS["Jungle"] = {"Head": [0, 11.0, -0.2], "Tail": [5.6, 1.2, 6.0]}
    K.g = "Head"  # (the raised neck, hood and head sway together)
    neck = [[0, 8.6 + k * 1.6, 0.6 - k * 0.6] for k in range(6)]
    K.chain(neck, lambda t: 2.9 - t * 0.4, [G1, YB, G2])
    for sd in (-1, 1):  # the flared hood, with eye markings
        for k in range(5):
            K.box((sd * (1.7 + k * 0.85), 16.4 - k * 0.55, -1.8 + k * 0.22), (1.4, 4.8 - k * 0.6, 0.9), G3 if k % 2 else G2, tilt=sd * (12 + k * 6))
        neon.append(N("Disc", [sd * 3.0, 16.5, -2.45], [1.2, 1.2, 0.12], VN))
        neon.append(N("Disc", [sd * 3.0, 16.5, -2.52], [0.5, 0.5, 0.14], c(20, 40, 10)))
    K.box((0, 16.4, -1.6), (3.6, 4.8, 0.8), YB)
    K.box((0, 17.6, -3.7), (4.6, 2.8, 4.4), G1)  # head
    K.box((0, 18.9, -3.3), (3.8, 0.9, 3.6), G2)
    K.box((0, 16.5, -4.6), (3.9, 1.0, 3.2), G2, lean=20)  # open lower jaw
    for sd in (-1, 1):
        K.spike([sd * 1.0, 17.0, -5.85], [0, -1, 0], 1.9, 0.6, [WHITE, WHITE], tiers=2)  # fangs
        neon.append(N("Block", [sd * 1.0, 15.0, -5.85], [0.3, 0.9, 0.3], VN))  # venom drips
        neon.append(N("Ball", [sd * 1.0, 14.3, -5.85], [0.5, 0.5, 0.5], VN, light=10 if sd > 0 else None))
        K.box((sd * 1.8, 19.1, -5.5), (1.4, 0.6, 1.6), G3, tilt=sd * 14)  # brow scales
    K.box((0, 16.8, -5.9), (0.4, 1.6, 0.25), PK, stud=False)  # forked tongue
    K.box((0, 15.9, -5.9), (1.1, 0.3, 0.25), PK, stud=False)
    K.g = "Tail"
    tail = [[5.6 - k * 0.3, 1.2 + k * 0.5, 6.0 + k * 0.9] for k in range(5)]
    K.chain(tail, lambda t: 2.0 - t * 1.2, [G2, YB])
    for k in range(4):
        K.box((4.0, 4.0 + k * 0.6, 10.6), (1.0 - k * 0.15, 0.6, 1.0 - k * 0.15), c(210, 180, 120))
    K.g = "Head"
    K.box((0, 17.9, -5.92), (3.6, 1.4, 0.2), c(30, 60, 25))  # face plate
    K.g = "Body"
    anchor = [0, 17.9, -6.04]
    YE = c(255, 225, 50)
    faces = {
        "Sleep": [F("Block", (1.0, 0.18, 0.1), (sd * 1.0, 0.05, 0.05), G2, tilt=-sd * 8) for sd in (-1, 1)],
        "Notice": round_eyes(1.0, 0.05, 0.85, YE, c(60, 90, 30), INK, slit=True, shine=False),
        "Awake": angry_eyes(1.0, 0.05, 1.0, 0.5, VN, INK, tilt=20, light=12, slit=INK),
    }
    return K.parts, anchor, faces, neon


# =============================================================================================== ABYSS
def abyss():
    K = Kit(808)
    rng = K.rng
    K1, K2, K3, SU, BK, BA, CO = c(170, 50, 90), c(140, 36, 74), c(200, 80, 120), c(255, 190, 200), c(60, 40, 40), c(170, 170, 160), c(255, 130, 90)
    CYn = c(90, 240, 255)
    neon = []
    JOINTS["Abyss"] = {"TentN": [-3.0, 1.5, 1.0], "TentP": [3.0, 1.5, 1.0], "ArmN": [-3.6, 5.0, -2.5], "ArmP": [3.6, 5.0, -2.5]}
    for i in range(8):
        a = i / 8 * math.tau + 0.2
        K.g = "TentN" if math.cos(a) < 0 else "TentP"
        pts = []
        for k in range(10):
            t = k / 9
            r = 3 + t * 9.0
            y = 1.0 + math.sin(t * math.pi) * 2.4 + (t > 0.75) * (t - 0.75) * 12
            curl = a + t * 0.7
            pts.append([math.cos(curl) * r, y, math.sin(curl) * r + 1])
        K.chain(pts, lambda t: 2.8 - t * 1.9, [K1, K2])
        for k in (2, 4, 6, 8):
            x, y, z = pts[k]
            K.box((x, y - 0.95, z), (0.8, 0.3, 0.8), SU, shape="Cylinder", tilt=90, stud=False)
        neon.append(N("Ball", pts[-1], [0.6, 0.6, 0.6], CYn))
    K.g = "Body"
    K.box((0, 8.5, 2.0), (10.4, 9.4, 10.4), K1, lean=-15, shape="Ellipsoid")
    K.box((0, 14.2, 3.6), (7.2, 5.2, 7.2), K3, lean=-20, shape="Ellipsoid")
    K.box((0, 17.2, 5.4), (4.2, 3.2, 4.2), K1, lean=-25, shape="Ellipsoid")
    for i in range(16):  # barnacles, coral and glowing spots on the dome
        th, ph = rng.uniform(0, math.tau), rng.uniform(0.3, 1.4)
        p = [math.sin(ph) * math.cos(th) * 5.1, 8.5 + math.cos(ph) * 4.8, 2 + math.sin(ph) * math.sin(th) * 5.1]
        if i % 3 == 0:
            K.spike(p, [math.sin(ph) * math.cos(th), math.cos(ph), math.sin(ph) * math.sin(th)], 0.8, 0.9, [BA], tiers=2)
        elif i % 3 == 1:
            for j in range(3):
                K.spike(p, [rng.uniform(-0.5, 0.5), 1, rng.uniform(-0.5, 0.5)], 1.4, 0.35, [CO], tiers=2)
        else:
            neon.append(N("Ball", p, [0.55, 0.55, 0.55], CYn))
    K.box((0, 9.7, -3.0), (7.0, 1.6, 1.4), K2)  # brow ridge
    K.box((0, 6.0, -3.0), (2.4, 2.2, 1.6), BK, stud=False)  # beak
    K.spike([0, 5.6, -3.7], [0, -0.6, -1], 1.8, 1.3, [BK, c(40, 25, 25)], tiers=2)
    for sd in (-1, 1):  # front tentacles raised to grab
        K.g = "ArmN" if sd < 0 else "ArmP"
        pts = [[sd * (3.6 + k * 0.6), 5 + k * 1.7, -2.5 - k * 0.8] for k in range(7)]
        K.chain(pts, lambda t: 2.3 - t * 1.2, [K1, K2])
        neon.append(N("Ball", pts[-1], [0.6, 0.6, 0.6], CYn))
    K.g = "Body"
    K.box((0, 8.2, -3.55), (6.4, 2.6, 0.3), K2)  # face plate
    anchor = [0, 8.2, -3.73]
    YE = c(255, 225, 90)
    faces = {
        "Sleep": [F("Block", (1.5, 0.45, 0.1), (sd * 1.7, 0.1, 0.05), K3, tilt=-sd * 6) for sd in (-1, 1)]
        + [F("Block", (1.5, 0.1, 0.12), (sd * 1.7, -0.08, 0.1), INK, tilt=-sd * 6) for sd in (-1, 1)],
        "Notice": round_eyes(1.7, 0.0, 1.3, YE, K3, INK, shine=True) + [
            F("Block", (0.9, 0.22, 0.16), (sd * 1.7, 0.0, 0.16), INK, pop=True) for sd in (-1, 1)],
        "Awake": [F("Disc", (1.25, 1.25, 0.1), (sd * 1.7, 0.0, 0.05), CYn, light=14 if sd > 0 else None) for sd in (-1, 1)]
        + [F("Block", (1.0, 0.24, 0.14), (sd * 1.7, 0.0, 0.1), INK) for sd in (-1, 1)]
        + brows(1.7, 0.85, 1.6, K2, 22, 0.16),
    }
    return K.parts, anchor, faces, neon


# =============================================================================================== CANDY
def candy():
    K = Kit(909)
    GB, GB2, IC, RD, GR, BL, YL, PK, LC = c(190, 120, 60), c(165, 102, 48), c(255, 250, 245), c(235, 50, 60), c(80, 210, 110), c(90, 170, 255), c(255, 220, 70), c(255, 120, 200), c(40, 30, 40)
    neon = []
    JOINTS["Candy"] = {"LegN": [-2.7, 6.0, 0.0], "LegP": [2.7, 6.0, 0.0], "ArmN": [-4.4, 12.0, 0.0],
                       "ArmP": [4.4, 12.0, 0.0], "Head": [0, 14.4, 0.0]}
    for sd in (-1, 1):
        K.g = "LegN" if sd < 0 else "LegP"
        K.box((sd * 2.7, 3.0, 0), (3.8, 6.0, 3.4), GB)  # legs
        K.box((sd * 2.7, 0.7, -0.3), (4.2, 1.4, 4.0), GB2)
        for k in range(3):
            K.box((sd * 2.7, 2.0 + k * 1.3, -1.75), (3.0, 0.3, 0.3), IC, stud=False, tilt=15 if k % 2 else -15)
    K.g = "Body"
    K.box((0, 10.0, 0), (8.6, 8.0, 3.6), GB)  # body
    K.box((0, 6.1, 0), (8.0, 0.8, 3.8), LC)  # licorice belt
    for k, col in enumerate((RD, GR, BL)):  # gumdrop buttons (glow)
        p = [0, 12.2 - k * 2.1, -1.95]
        K.box(p, (1.4, 1.2, 0.8), col, shape="Rounded", stud=False)
        neon.append(N("Ball", add(p, [0, 0.1, -0.35]), [1.1, 1.0, 1.1], col, light=8 if k == 1 else None))
    for k in range(9):  # icing zig-zag across the chest
        K.box((-3.6 + k * 0.9, 13.6, -1.85), (1.0, 0.35, 0.3), IC, tilt=30 if k % 2 else -30, stud=False)
    for sd in (-1, 1):
        K.g = "ArmN" if sd < 0 else "ArmP"
        K.box((sd * 6.8, 11.2, 0), (5.4, 3.4, 3.2), GB, tilt=sd * 20)  # arms
        K.box((sd * 9.2, 9.8, 0), (2.8, 3.4, 3.2), GB2)
        for k in range(3):
            K.box((sd * (5.8 + k * 1.0), 12.4 - k * 0.38, -1.65), (0.3, 1.6, 0.3), IC, stud=False)
    # the candy-cane club
    cane = [[9.4, 4.0, -1.5], [9.4, 8.0, -1.5], [9.4, 12.0, -1.5], [9.4, 16.0, -1.5], [9.4, 18.4, -1.5], [8.4, 19.6, -1.5], [7.2, 19.2, -1.5]]
    K.chain(cane, lambda t: 1.3, [IC, RD], stud=False)  # (held in the right hand: moves with ArmP)
    # the head with frosting hair, a bite out of one ear
    K.g = "Head"
    K.box((0, 17.6, 0), (7.4, 6.6, 3.4), GB)
    for sd in (-1, 1):
        K.box((sd * 3.4, 18.0, 0), (1.6, 3.6, 3.2), GB)
    K.box((3.9, 19.6, 0), (1.4, 1.4, 3.6), c(90, 60, 30), stud=False)  # the bite (dark crumbs)
    for k in range(4):
        K.box((3.4 + k * 0.2, 19.0 + k * 0.3, -1.4), (0.5, 0.5, 0.5), GB2, stud=False)
    for k in range(7):  # frosting swirl on top
        a = k / 7 * math.tau
        K.box((math.cos(a) * 1.6, 21.2 + k * 0.12, math.sin(a) * 1.0), (1.6, 0.9, 1.6), [PK, IC][k % 2], yaw=k * 25, shape="Rounded", stud=False)
    for k in range(10):  # icing outline round the head
        a = k / 10 * math.tau
        K.box((math.cos(a) * 3.5, 17.6 + math.sin(a) * 3.1, -1.72), (0.9, 0.3, 0.2), IC, tilt=math.degrees(a) + 90, stud=False)
    K.g = "Body"
    for k in range(6):  # frosting drips
        K.box((-3.0 + k * 1.2, 14.8, -1.75), (0.5, 1.0 + (k % 3) * 0.5, 0.25), IC, stud=False)
    for k in range(14):  # sprinkles
        K.box((K.rng.uniform(-3.4, 3.4), K.rng.uniform(7, 14), -1.86), (0.2, 0.5, 0.15), [RD, GR, BL, YL, PK][k % 5], tilt=K.rng.uniform(0, 180), stud=False)
    anchor = [0, 17.4, -1.78]
    faces = {
        "Sleep": closed_eyes(1.3, 0.5, 1.0, IC) + [F("Block", (0.6, 0.18, 0.08), (x, -1.0 - abs(x) * -0.4, 0.04), IC, tilt=-x * 30) for x in (-0.55, 0.0, 0.55)],
        "Notice": [F("Ball", (1.2, 1.1, 1.0), (-1.3, 0.5, 0.3), RD, pop=True), F("Ball", (1.2, 1.1, 1.0), (1.3, 0.5, 0.3), GR, pop=True)]
        + [F("Block", (0.25, 0.25, 0.1), (sd * 1.15, 0.7, 0.78), WHITE, pop=True) for sd in (-1, 1)]
        + [F("Disc", (1.1, 1.2, 0.08), (0, -1.15, 0.04), IC), F("Disc", (0.7, 0.8, 0.1), (0, -1.15, 0.07), c(120, 40, 40))],
        "Awake": angry_eyes(1.3, 0.45, 1.2, 0.55, PK, WHITE, tilt=20, light=14) + brows(1.3, 1.25, 1.4, IC, 26, 0.2)
        + zigzag(-1.15, 2.6, 7, IC, thick=0.24) + teeth(-1.0, 2.2, 5, YL, 0.35),
    }
    return K.parts, anchor, faces, neon


# =============================================================================================== CRYSTAL
def crystal():
    K = Kit(1010)
    rng = K.rng
    SL, SL2, CY, PU, PK, WH = c(70, 75, 92), c(52, 56, 72), c(110, 230, 255), c(190, 120, 255), c(255, 140, 220), c(235, 250, 255)
    neon = []

    def cluster(base, dir_, n, L, cols):
        for k in range(n):
            d = norm(add(dir_, [rng.uniform(-0.5, 0.5), rng.uniform(-0.2, 0.4), rng.uniform(-0.5, 0.5)]))
            l = rng.uniform(L * 0.6, L) * 1.7
            col = cols[k % len(cols)]
            K.spike(add(base, [rng.uniform(-0.6, 0.6), 0, rng.uniform(-0.6, 0.6)]), d, l, l * 0.38, [col, light_(col)], tiers=3)
            neon.append(N("Block", add(base, d, l * 0.9), [0.35, 0.35, 0.35], col))

    def light_(col):
        return [min(1, x * 1.25 + 0.1) for x in col]

    JOINTS["Crystal"] = {"LegN": [-2.6, 5.0, 0.4], "LegP": [2.6, 5.0, 0.4], "ArmN": [-5.6, 11.0, -0.2],
                         "ArmP": [5.6, 11.0, -0.2], "Head": [0, 13.6, -0.4]}
    for sd in (-1, 1):
        K.g = "LegN" if sd < 0 else "LegP"
        K.box((sd * 2.6, 2.6, 0.4), (3.4, 5.2, 3.6), SL2)
        K.box((sd * 2.7, 0.6, -0.2), (3.8, 1.2, 4.2), SL)
        cluster([sd * 3.4, 2.0, 1.6], [sd * 0.6, 0.6, 0.6], 2, 1.8, [CY, PU])
    K.g = "Body"
    K.box((0, 9.6, 0.6), (9.0, 8.0, 6.4), SL, tilt=4)  # torso
    K.box((0, 9.8, -2.75), (2.6, 2.6, 0.6), CY, tilt=45)  # the gem core
    neon.append(N("Block", [0, 9.8, -3.1], [1.9, 1.9, 0.2], WH, rz=45, light=18))
    neon.append(N("Block", [0, 9.8, -3.05], [2.6, 2.6, 0.12], CY, rz=45, tr=0.2))
    for i, (p, d) in enumerate(((([0, 13.6, 2.4]), [0, 1, 0.6]), ([2.6, 13.0, 1.6], [0.5, 1, 0.4]), ([-2.6, 13.0, 1.6], [-0.5, 1, 0.4]), ([0, 10.0, 3.8], [0, 0.4, 1]))):
        cluster(p, d, 4, 4.2, [CY, PU, PK][i % 3:] + [CY, PU, PK][:i % 3])
    for sd in (-1, 1):
        sh = [sd * 5.4, 12.6, 0.4]
        K.box(sh, (3.8, 3.6, 4.0), SL2)
        cluster(add(sh, [0, 1.6, 0]), [sd * 0.6, 1, 0], 4, 3.8, [PU, CY, PK])
        K.g = "ArmN" if sd < 0 else "ArmP"
        K.box((sd * 6.2, 9.2, -0.2), (3.0, 4.4, 3.0), SL)
        K.box((sd * 6.6, 5.4, -0.6), (3.2, 3.6, 3.2), SL2)
        cluster([sd * 7.2, 6.4, -0.6], [sd * 1, 0.3, 0], 3, 2.6, [CY, PK])
        K.box((sd * 6.8, 2.4, -1.0), (4.0, 3.2, 4.0), CY, tilt=12, yaw=20)  # crystal fists
        neon.append(N("Block", [sd * 6.8, 2.4, -3.05], [1.6, 1.6, 0.12], WH, rz=45, tr=0.3))
        K.g = "Body"
    K.g = "Head"
    K.box((0, 15.6, -0.4), (5.2, 4.4, 4.6), SL, tilt=6, yaw=10)  # head
    for k in range(5):  # crystal crown
        x = -2.0 + k
        K.spike([x, 17.6, -0.4], [x * 0.2, 1, 0.1], 2.4 - abs(x) * 0.4, 0.9, [CY, PU][k % 2:] + [CY, PU][:k % 2], tiers=3)
        neon.append(N("Block", [x + x * 0.2 * 2.0, 17.6 + 2.2 - abs(x) * 0.4, -0.2], [0.3, 0.3, 0.3], [CY, PU][k % 2]))
    K.box((0, 15.3, -2.78), (4.0, 2.6, 0.4), SL2)  # face plate
    for sd in (-1, 1):
        K.spike([sd * 0.9, 13.9, -2.9], [0, -1, -0.2], 1.0, 0.5, [CY], tiers=2)  # crystal fangs
    K.g = "Body"
    anchor = [0, 15.3, -3.0]
    faces = {
        "Sleep": [F("Block", (0.9, 0.16, 0.1), (sd * 0.9, 0.2, 0.05), CY, tilt=-sd * 8, tr=0.45) for sd in (-1, 1)],
        "Notice": [F("Block", (1.2, 1.2, 0.1), (sd * 0.95, 0.2, 0.05), CY, tilt=45, pop=True) for sd in (-1, 1)]
        + [F("Block", (0.7, 0.7, 0.12), (sd * 0.95, 0.2, 0.09), WH, tilt=45, pop=True) for sd in (-1, 1)]
        + [F("Block", (0.22, 0.22, 0.14), (sd * 0.95, 0.2, 0.14), INK, tilt=45, pop=True) for sd in (-1, 1)],
        "Awake": [F("Block", (1.1, 0.8, 0.1), (sd * 0.95, 0.2, 0.05), PK, tilt=sd * 25, light=14 if sd > 0 else None) for sd in (-1, 1)]
        + [F("Block", (0.6, 0.3, 0.12), (sd * 0.9, 0.18, 0.1), WH, tilt=sd * 25) for sd in (-1, 1)]
        + mouth_bar(-0.9, 1.6, 0.25, PU),
    }
    return K.parts, anchor, faces, neon


# =============================================================================================== WASTELAND
def wasteland():
    K = Kit(1111)
    rng = K.rng
    M1, M2, MT, RU, YW, TX, BR, BN2 = c(110, 130, 80), c(85, 100, 60), c(120, 125, 130), c(150, 85, 50), c(220, 190, 40), c(170, 255, 60), c(60, 50, 40), c(230, 220, 170)
    neon = []
    JOINTS["Wasteland"] = {"LegN": [-3.0, 4.6, 1.0], "LegP": [3.0, 4.6, 1.0], "ArmP": [5.0, 11.2, -0.4],
                           "ArmN": [-4.4, 10.4, -0.4]}
    for sd in (-1, 1):
        K.g = "LegN" if sd < 0 else "LegP"
        K.box((sd * 3.0, 2.4, 1.0), (3.6, 4.8, 3.8), M2)
        K.box((sd * 3.1, 0.6, 0.2), (4.0, 1.2, 4.4), BR)
    K.g = "Body"
    K.box((0, 8.0, 1.2), (8.6, 6.4, 7.0), M1, lean=-18)  # hunched body
    K.box((0, 11.6, 2.8), (7.6, 4.0, 6.0), M2, lean=-24)  # the hump
    # one huge mutated arm (right) and a braced left arm
    K.g = "ArmP"
    K.box((5.6, 9.0, -0.8), (4.4, 5.6, 4.4), M1)
    K.box((6.4, 5.0, -2.6), (4.6, 4.6, 4.6), M2)
    K.box((6.6, 2.0, -4.0), (5.4, 3.6, 5.4), M1)
    for k in range(4):
        K.spike([6.6 + (k - 1.5) * 1.2, 1.2, -6.6], [0, -0.2, -1], 1.8, 0.8, [BR, BN2], tiers=2)
    K.g = "ArmN"
    K.box((-5.0, 8.4, -0.6), (2.6, 4.6, 2.6), M2, tilt=-20)
    K.box((-6.0, 5.0, -1.4), (2.8, 2.6, 2.8), M1)
    K.box((-6.0, 5.0, -1.4), (3.0, 0.6, 3.0), MT, stud=False)  # metal brace
    for k in range(3):
        K.spike([-6.0 + (k - 1) * 0.8, 3.6, -2.6], [0, -1, -0.4], 1.1, 0.45, [BN2], tiers=1)
    K.g = "Body"
    for k, (x, y, z) in enumerate(((-2.2, 9.0, -2.4), (2.6, 7.0, -2.2), (-0.4, 12.2, -0.6))):  # bolted plates
        K.box((x, y, z), (3.0, 2.6, 0.5), [MT, RU][k % 2], lean=-18)
        for b in (-1, 1):
            K.box((x + b * 1.1, y + 0.9, z - 0.3), (0.35, 0.35, 0.3), c(80, 80, 85), stud=False)
    for k in range(6):  # spine spikes
        K.spike([0, 14.0 - k * 0.5, 1.0 + k * 1.3], [0, 1, 0.4], 2.6, 1.1, [MT, BR], tiers=2)
    for x in (-2.8, 0.2, 3.0):  # leaking toxic barrels on its back
        K.box((x, 14.2, 5.0), (3.0, 4.2, 3.0), YW if x < 0 else RU, shape="Cylinder", tilt=90)
        K.box((x, 16.4, 5.0), (2.2, 0.6, 2.2), c(60, 60, 60), shape="Cylinder", tilt=90, stud=False)
        neon.append(N("Block", [x + 0.7, 12.4, 6.55], [0.5, 2.8, 0.5], TX))
        neon.append(N("Ball", [x + 0.7, 10.8, 6.55], [0.8, 0.8, 0.8], TX, light=12 if x > 0 else None))
    for i in range(14):  # glowing pustules
        neon.append(N("Ball", [rng.uniform(-4.2, 4.2), rng.uniform(5, 13), rng.uniform(-2.8, 3.5)], [0.9, 0.9, 0.9], TX))
    K.g = "Head"
    JOINTS["Wasteland"]["Head"] = [0, 11.2, -1.0]
    K.box((0, 12.0, -2.8), (5.6, 4.4, 4.4), M2)  # head jutting forward
    K.box((0, 10.4, -4.8), (4.6, 1.4, 1.6), BR)  # jaw
    for x in (-1.6, -0.5, 0.5, 1.6):
        K.spike([x, 11.0, -5.6], [0, -1, 0], 1.2, 0.5, [BN2], tiers=1)
    K.box((0, 12.7, -5.02), (4.6, 2.6, 0.3), c(40, 45, 30))  # face plate
    K.g = "Body"
    neon.append(N("Block", [0.6, 9.4, -5.4], [0.4, 1.6, 0.4], TX))  # drool
    anchor = [0, 12.7, -5.18]
    YE = c(230, 255, 90)
    faces = {
        "Sleep": [F("Block", (1.1, 0.16, 0.1), (-1.2, 0.2, 0.05), M1, tilt=8), F("Block", (0.7, 0.14, 0.1), (1.3, 0.4, 0.05), M1, tilt=-10),
                  F("Block", (0.6, 0.12, 0.1), (0.2, -0.5, 0.05), M1)],
        "Notice": [F("Disc", (1.4, 1.4, 0.1), (-1.15, 0.15, 0.05), YE, pop=True), F("Disc", (0.5, 0.5, 0.14), (-1.15, 0.15, 0.12), INK, pop=True),
                   F("Disc", (0.8, 0.8, 0.1), (1.3, 0.4, 0.05), YE, pop=True), F("Disc", (0.3, 0.3, 0.14), (1.3, 0.4, 0.12), INK, pop=True),
                   F("Disc", (0.6, 0.6, 0.1), (0.2, -0.45, 0.05), YE, pop=True), F("Disc", (0.22, 0.22, 0.14), (0.2, -0.45, 0.12), INK, pop=True)],
        "Awake": [F("Block", (1.4, 0.7, 0.1), (-1.15, 0.15, 0.05), TX, tilt=-18, light=14), F("Block", (0.6, 0.3, 0.12), (-1.15, 0.12, 0.1), INK, tilt=-18),
                  F("Block", (0.9, 0.45, 0.1), (1.3, 0.4, 0.05), TX, tilt=20), F("Block", (0.4, 0.22, 0.12), (1.3, 0.38, 0.1), INK, tilt=20),
                  F("Block", (0.7, 0.4, 0.1), (0.2, -0.45, 0.05), TX), F("Block", (0.3, 0.2, 0.12), (0.2, -0.45, 0.1), INK)],
    }
    return K.parts, anchor, faces, neon


BUILD = {"Meadow": meadow, "Desert": desert, "Frozen": frozen, "Volcano": volcano, "Storm": storm, "Cosmic": cosmic,
         "Jungle": jungle, "Abyss": abyss, "Candy": candy, "Crystal": crystal, "Wasteland": wasteland}
NO_NEON = {"Meadow", "Desert", "Frozen"}  # the starting stages: painted faces, no neon

if __name__ == "__main__":
    out = sys.argv[1]
    only = sys.argv[2:] or list(BUILD)
    os.makedirs(out, exist_ok=True)
    kit, spec = {}, {}
    for st in only:
        parts, anchor, faces, neon = BUILD[st]()
        if st == "Volcano":  # (the fire fins on its skull ride on the head)
            for p in parts:
                if p["g"] == "Body" and p["cf"][2] < -2.4 and p["cf"][1] > 15.0:
                    p["g"] = "Head"
        # a glowing detail moves with the body part it sits on (the nearest kit part)
        for e in neon:
            best, bd = "Body", 1e9
            for p in parts:
                if p["g"] in ("Glow", "StudGlow"):
                    continue
                d = sum((e["pos"][i] - p["cf"][i]) ** 2 for i in range(3))
                if d < bd:
                    best, bd = p["g"], d
            if best != "Body":
                e["limb"] = best
        kit["G_" + st] = {"pivot": [0] * 12, "parts": parts}
        spec[st] = {"anchor": anchor, "faces": faces, "neon": [] if st in NO_NEON else neon, "glow": st not in NO_NEON,
                    "joints": JOINTS.get(st, {})}
        print(st, len(parts), "parts,", len(neon), "neon")
    json.dump(kit, open(os.path.join(out, "guardians_v8_kit.json"), "w"))
    json.dump(spec, open(os.path.join(out, "guardians_v8_spec.json"), "w"))
