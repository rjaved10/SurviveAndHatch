"""SHADOW KING v8: the Shadow stage guardian rebuilt far more detailed and scary (studded blocks, baked with
blender_parts_bake.py -> one Body mesh; apply_shadow_king_v8.luau swaps it into Sleep / Notice / Awake and
moves the eye (Face) parts onto the new face).
python tools/shadow_king_v8.py <out_dir> -> king_kit.json (key "ShadowKing") + king_eyes.json
Roblox axes, ground y = 0, front = -Z.
  a colossal armoured shadow lich-king: a tattered shadow cloak flaring into glowing tendrils, spiked plate
  armour with gold trim over a cracked glowing void heart, huge skull-crested pauldrons, a horned skull helm
  under a tall jagged crown, a dark-sun halo of spikes behind its head, giant floating clawed gauntlets on
  chains, and a crescent-bladed scepter with a void orb.
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dragon_models import Kit, add, c, lerp, norm, sub  # noqa: E402

S1, S2, S3 = c(30, 22, 44), c(18, 12, 30), c(46, 34, 66)  # shadow cloth
AR, AR2 = c(40, 36, 52), c(62, 56, 78)  # dark armour
GD, GD2 = c(235, 185, 60), c(170, 120, 35)  # gold trim
PU, PU2 = c(170, 70, 255), c(255, 170, 255)  # void glow (baked bright)
BN = c(220, 214, 196)
VO = c(4, 2, 8)
CH = c(70, 66, 80)


def build():
    K = Kit(4242)
    rng = K.rng
    # ---------------- the cloak: layered tattered strips flaring to the ground, glowing tendrils at the base
    K.box((0, 6, 0.6), (8.0, 12, 6.0), VO, stud=False)  # dark core
    for layer, (ytop, rtop, rbot, n) in enumerate(((12.5, 3.6, 7.6, 22), (11.0, 4.2, 6.6, 18))):
        for i in range(n):
            a = i / n * math.tau + layer * 0.15
            x, z = math.sin(a), -math.cos(a)
            top = [x * rtop, ytop, z * rtop * 0.75 + 0.6]
            rb = rbot + rng.uniform(-0.8, 1.0)
            bot = [x * rb, 0.8 + rng.uniform(0, 1.6) + layer * 1.2, z * rb * 0.75 + 0.6]
            col = [S1, S2, S3][(i + layer) % 3]
            K.seg(top, bot, 2.0 if layer == 0 else 1.6, col, depth=0.5, n=[x, 0.3, z])
            K.spike(lerp(top, bot, 0.98), [x * 0.3, -1, z * 0.3], rng.uniform(1.2, 2.6), 0.9, [col, S2], tiers=2)
    for i in range(12):  # shadow tendrils with a glowing tip pooling round it
        a = i / 12 * math.tau
        p = [math.sin(a) * 6.8, 0.6, -math.cos(a) * 5.4 + 0.6]
        pts = [p, add(p, [math.sin(a) * 2.0, 0.3, -math.cos(a) * 1.6]), add(p, [math.sin(a + 0.4) * 3.6, 0.2, -math.cos(a + 0.4) * 3.0])]
        K.chain(pts, lambda t: 1.2 - t * 0.6, [S3, S1])
        K.ball(pts[-1], 0.8, PU)
    # ---------------- the armoured torso
    K.box((0, 15.2, 0.4), (8.4, 5.6, 5.4), AR)  # chest
    K.box((0, 12.4, 0.4), (7.2, 1.6, 5.0), AR2)  # belt
    K.box((0, 12.4, -2.15), (2.0, 1.6, 0.5), GD)  # belt buckle
    K.box((0, 12.4, -2.4), (0.9, 0.9, 0.3), PU, stud=False)
    for sd in (-1, 1):  # breastplate halves with gold trim + spikes
        K.box((sd * 2.1, 15.6, -2.3), (3.8, 4.6, 0.7), AR2, tilt=sd * 6)
        K.box((sd * 2.1, 17.85, -2.45), (3.8, 0.4, 0.6), GD, tilt=sd * 6, stud=False)
        K.box((sd * 3.9, 15.6, -2.45), (0.4, 4.6, 0.6), GD, stud=False)
        for k in range(2):
            K.spike([sd * (1.4 + k * 1.6), 16.4 - k * 1.4, -2.7], [sd * 0.3, 0.2, -1], 1.4, 0.6, [GD2, GD], tiers=2)
    # the cracked void heart, glowing through the armour
    K.box((0, 15.2, -2.75), (2.2, 2.2, 0.5), PU, tilt=45)
    K.box((0, 15.2, -2.95), (1.1, 1.1, 0.4), PU2, tilt=45, stud=False)
    for k in range(6):
        a = k / 6 * math.tau + 0.3
        d = [math.cos(a), math.sin(a), 0]
        K.seg(add([0, 15.2, -2.8], d, 1.0), add([0, 15.2, -2.8], d, 2.6 + (k % 2) * 0.8), 0.22, PU, depth=0.3, stud=False)
    # spine spikes down the back
    for k in range(5):
        K.spike([0, 17.4 - k * 1.2, 3.1], [0, 0.4, 1], 2.0, 0.9, [AR2, GD2], tiers=2)
    # ---------------- huge skull-crested pauldrons
    for sd in (-1, 1):
        sh = [sd * 5.6, 17.6, 0.4]
        K.box(sh, (4.4, 2.8, 4.6), AR2, tilt=-sd * 12)
        K.box(add(sh, [0, 1.5, 0]), (3.8, 0.7, 4.0), GD, tilt=-sd * 12)
        K.box(add(sh, [sd * 0.4, -1.6, 0]), (4.0, 0.6, 4.2), GD2, tilt=-sd * 12, stud=False)
        for k in range(3):
            K.spike(add(sh, [sd * (0.6 + k * 0.8), 1.6, -1.2 + k * 1.2]), [sd * 0.5, 1, 0], 3.2 - k * 0.5, 1.0, [AR2, GD, GD2], tiers=3)
        sk = add(sh, [sd * 0.2, 0.0, -2.45])  # a skull set into each pauldron
        K.box(sk, (1.8, 1.7, 0.6), BN)
        for e in (-1, 1):
            K.box(add(sk, [e * 0.4, 0.2, -0.32]), (0.5, 0.5, 0.15), VO, stud=False)
        K.box(add(sk, [0, -0.6, -0.32]), (1.0, 0.25, 0.15), VO, stud=False)
    # ---------------- the head: horned skull helm under a tall jagged crown
    K.g = "Head"
    K.box((0, 19.3, 0.2), (3.4, 1.4, 3.2), AR)  # neck / gorget
    K.box((0, 21.6, 0.0), (4.6, 4.2, 4.4), AR)  # helm
    K.box((0, 21.4, -2.25), (3.6, 3.4, 0.3), VO, stud=False)  # the void face (eyes go here)
    K.box((0, 23.25, -2.3), (4.4, 0.8, 0.6), AR2, lean=-10)  # brow
    for sd in (-1, 1):
        K.box((sd * 1.0, 23.0, -2.55), (1.6, 0.35, 0.3), GD, tilt=sd * 18, stud=False)  # angry brow trim
        K.box((sd * 2.25, 21.2, -1.4), (0.5, 3.4, 2.4), AR2)  # cheek guards
        K.spike([sd * 2.1, 20.0, -2.3], [sd * 0.2, -1, -0.3], 1.6, 0.6, [BN], tiers=2)  # fangs of the mask
        # great horns sweeping back and up
        pts = []
        for k in range(7):
            t = k / 6
            pts.append([sd * (2.4 + t * 3.6), 22.6 + math.sin(t * 2.2) * 3.2, 0.2 + t * 2.6])
        K.chain(pts, lambda t: 1.3 - t * 0.9, [AR2, c(28, 24, 36)])
    K.box((0, 19.8, -2.35), (2.6, 0.6, 0.4), BN)  # jaw teeth row
    for k in range(5):
        K.spike([-1.0 + k * 0.5, 19.6, -2.5], [0, -1, 0], 0.7, 0.3, [BN], tiers=1)
    # the crown: a gold band + tall jagged spikes, a void gem at the front
    K.box((0, 24.0, 0.0), (5.0, 1.0, 4.8), GD2)
    for k in range(11):
        a = k / 11 * math.tau
        p = [math.sin(a) * 2.2, 24.4, -math.cos(a) * 2.1]
        h = 3.2 if k % 2 == 0 else 1.9
        K.spike(p, [math.sin(a) * 0.15, 1, -math.cos(a) * 0.15], h, 0.9, [GD, GD2, GD], tiers=3)
    K.box((0, 24.1, -2.5), (1.0, 1.0, 0.4), PU, tilt=45)
    # the dark-sun halo of spikes behind its head
    K.g = "Body"
    hc = [0, 22.0, 3.8]
    K.box(hc, (8.4, 8.4, 0.5), c(10, 6, 18), shape="Cylinder", yaw=90, stud=False)
    for k in range(16):
        a = k / 16 * math.tau
        d = [math.cos(a), math.sin(a), 0]
        K.spike(add(hc, d, 3.8), d, 2.6 if k % 2 else 3.8, 0.9, [c(26, 18, 40), PU], tiers=2, n=[0, 0, 1])
    K.box(add(hc, [0, 0, -0.1]), (7.6, 7.6, 0.2), PU, shape="Cylinder", yaw=90, stud=False)
    # the cape behind, falling from the shoulders
    for k in range(7):
        x = -4.2 + k * 1.4
        K.seg([x, 18.2, 2.8], [x * 1.25, 3.0 + (k % 3), 5.6], 1.6, [S2, S1, S3][k % 3], depth=0.4, n=[0, 0.2, 1])
    # ---------------- giant floating clawed gauntlets on chains
    for sd in (-1, 1):
        K.g = "ArmN" if sd < 0 else "ArmP"
        g = [sd * 9.6, 13.0, -3.0]
        K.box(g, (3.4, 3.0, 3.6), AR2, tilt=sd * 10)
        K.box(add(g, [0, 1.2, 1.6]), (3.6, 1.6, 2.0), GD2)  # cuff
        K.spike(add(g, [sd * 1.4, 1.6, 1.2]), [sd * 0.6, 1, 0.3], 2.4, 0.8, [AR2, GD], tiers=2)
        for f in range(4):
            fx = (f - 1.5) * 0.8
            base = add(g, [fx, -1.2, -1.4])
            pts = [base, add(base, [fx * 0.15, -1.4, -1.0]), add(base, [fx * 0.2, -3.0, -0.6])]
            K.chain(pts, lambda t: 0.55, [AR2, AR], stud=False)
            K.spike(pts[-1], [0, -1, 0.3], 1.6, 0.5, [GD, PU], tiers=2)
        K.ball(add(g, [0, 0, -1.9]), 1.1, PU)  # a void eye in the palm
        # the broken chain hanging from each gauntlet
        for k in range(8):
            p = add(g, [sd * 0.3 * math.sin(k), -2.0 - k * 0.7, 1.2])
            K.box(p, (0.6, 0.4, 0.18) if k % 2 else (0.18, 0.4, 0.6), CH, stud=False)
    # ---------------- the scepter: a crescent of blades round a void orb, held by the left gauntlet
    K.g = "ArmN"
    sx, sz = -9.6, -4.6
    K.seg([sx, 2.0, sz], [sx, 22.0, sz], 0.8, GD2, stud=False)
    for k in (4, 9, 14, 19):
        K.box((sx, k, sz), (1.3, 0.6, 1.3), GD, stud=False)
    orb = [sx, 24.0, sz]
    K.ball(orb, 2.8, PU)
    K.ball(orb, 1.6, PU2)
    for k in range(5):
        a = math.radians(-70 + k * 35)
        d = [math.sin(a), math.cos(a), 0]
        K.spike(add(orb, d, 1.6), d, 3.4 - abs(k - 2) * 0.5, 1.0, [GD, GD2], tiers=3, n=[0, 0, 1])
    # ---------------- wisps + small skulls drifting round it
    K.g = "Body"
    for k in range(6):
        a = k / 6 * math.tau + 0.4
        p = [math.cos(a) * 8.5, 6 + (k % 3) * 3.0, math.sin(a) * 6.5 + 1]
        K.box(p, (1.2, 1.1, 1.2), BN)
        for e in (-1, 1):
            K.box(add(p, [e * 0.28, 0.1, -0.6]), (0.35, 0.35, 0.1), VO, stud=False)
        K.spike(add(p, [0, 0, 0.6]), [0, -0.3, 1], 2.0, 0.8, [PU, S3], tiers=2)
    eyes = [[-0.95, 21.6, -2.45], [0.95, 21.6, -2.45]]
    return K.parts, eyes


if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    parts, eyes = build()
    json.dump({"ShadowKing": {"pivot": [0] * 12, "parts": parts}}, open(os.path.join(out, "king_kit.json"), "w"))
    json.dump(eyes, open(os.path.join(out, "king_eyes.json"), "w"))
    # where each body part turns (Roblox axes, front -Z): the head nods on its neck, the floating gauntlets
    # (and the scepter in the left one) swing from the shoulders
    json.dump({"Head": [0, 19.0, 0.2], "ArmN": [-5.6, 17.6, 0.4], "ArmP": [5.6, 17.6, 0.4]},
              open(os.path.join(out, "king_joints.json"), "w"))
    print(len(parts), "parts")
