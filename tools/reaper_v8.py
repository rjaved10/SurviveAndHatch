"""The SHADOW stage disaster, v8: the REAPER WRAITH rebuilt far more detailed and scary (studded blocks,
baked with blender_parts_bake.py exactly like disaster_models_v2.py: Shadow_Body + Shadow_Spin + eyes).
python tools/reaper_v8.py <out_dir> -> disasters_kit.json + disasters_eyes.json
Roblox axes, ground y = 0, front = -Z (the apply script turns it to face +Z).
  Body: a floating tattered robe (18 hanging strips, shredded hems, smoke trailing below), a torn chest
        showing a bone ribcage + spine with a purple soul burning inside, chains + a soul lantern, spiked
        bone shoulders, long skeletal arms with clawed fingers (one reaching for you), a deep pointed hood
        with curled horns, a cracked skull with a hanging jaw, and a towering scythe (gnarled handle, skull
        at the blade joint, glowing rune edge), cape streamers rising behind.
  Spin: a ring of screaming souls, little skulls, chain links and shards whirling round it.
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dragon_models import Kit, add, c, lerp, norm, sub  # noqa: E402

D1, D2, D3 = c(30, 20, 46), c(18, 10, 30), c(48, 32, 70)  # robe shades
VO = c(4, 2, 8)  # void black
BN, BN2 = c(226, 220, 200), c(170, 160, 140)  # bone, old bone
SL, SL2 = c(170, 175, 190), c(90, 95, 110)  # steel
WD = c(52, 36, 30)  # the handle wood
PU, PU2 = c(190, 80, 255), c(255, 170, 255)  # soul glow (baked bright)
CH = c(80, 80, 92)  # chain iron
RED = c(255, 50, 70)


def body():
    K = Kit(1313)
    rng = K.rng
    # --- the dark core (so every gap in the robe looks bottomless)
    K.box((0, 9, 0.4), (4.8, 11, 3.8), VO, stud=False)
    # --- the robe: hanging strips around a flared cone, ragged at the bottom
    n = 18
    for i in range(n):
        a = i / n * math.tau
        x, z = math.sin(a), -math.cos(a)  # a=0 -> front (-Z)
        front = z < -0.55
        top_y = 7.0 if front else 13.4  # the chest is torn open at the front
        top = [x * 2.5, top_y, z * 2.0 + 0.4]
        bot_r = 5.0 + rng.uniform(-0.6, 0.8)
        bot = [x * bot_r, 1.4 + rng.uniform(-0.6, 1.0), z * bot_r * 0.85 + 0.4]
        col = [D1, D2, D3][i % 3]
        K.seg(top, bot, 1.9, col, depth=0.45, n=[x, 0.3, z])
        # shredded hem: 2 rags hanging off each strip
        for k in range(2):
            p = lerp(top, bot, 0.98)
            p = add(p, [x * 0.2 + rng.uniform(-0.4, 0.4), 0, z * 0.2])
            K.spike(p, [x * 0.25, -1, z * 0.25], rng.uniform(1.4, 2.8), 0.8, [col, D2], tiers=2)
    # waist sash + trailing smoke tendrils under the robe
    for i in range(10):
        a = i / 10 * math.tau
        K.box((math.sin(a) * 2.7, 8.2, -math.cos(a) * 2.2 + 0.4), (1.6, 0.8, 0.5), D3, yaw=math.degrees(a), stud=False)
    for i in range(8):
        a = i / 8 * math.tau + 0.2
        p = [math.sin(a) * 3.2, 1.8, -math.cos(a) * 2.8 + 0.4]
        K.spike(p, [math.sin(a) * 0.6, -1, -math.cos(a) * 0.6], 2.4, 1.4, [D3, c(70, 40, 100)], tiers=3)
    # --- the spine + ribcage in the torn chest, a soul burning inside
    spine = [[0, 7.0 + k * 1.2, 0.9] for k in range(6)]
    for p in spine:
        K.box(p, (0.9, 0.8, 0.9), BN)
        K.spike(add(p, [0, 0, 0.4]), [0, 0.2, 1], 0.8, 0.5, [BN2], tiers=1)
    K.ball([0, 10.2, -0.1], 2.6, PU)
    K.ball([0, 10.2, -0.3], 1.4, PU2)
    for lv in range(5):
        y = 12.6 - lv * 1.1
        for sd in (-1, 1):
            pts = [[0, y, 0.9], [sd * 1.6, y - 0.1, 0.4], [sd * 2.0, y - 0.3, -0.7], [sd * 1.1, y - 0.5, -1.6], [0, y - 0.6, -1.8]]
            K.chain(pts, lambda t: 0.42, [BN, BN2], stud=False)
    K.box((0, 10.6, -1.85), (0.6, 4.6, 0.4), BN, stud=False)  # sternum
    # --- chains across the chest with a soul lantern hanging off them
    a0, a1 = [-3.2, 13.2, -1.2], [2.6, 7.6, -2.0]
    for k in range(11):
        p = lerp(a0, a1, k / 10)
        K.box(p, (0.7, 0.35, 0.18) if k % 2 else (0.18, 0.35, 0.7), CH, yaw=40, stud=False)
    lp = [1.2, 6.0, -2.4]
    K.seg([1.6, 8.6, -2.1], lp, 0.15, CH, stud=False)
    K.box(lp, (1.4, 1.8, 1.4), c(40, 40, 46), stud=False)
    K.box(add(lp, [0, 0, 0]), (1.0, 1.3, 1.6), PU2, stud=False)
    K.box(add(lp, [0, 1.1, 0]), (0.9, 0.4, 0.9), c(40, 40, 46), stud=False)
    # --- spiked bone shoulders
    for sd in (-1, 1):
        sh = [sd * 3.3, 13.4, 0.2]
        K.box(sh, (2.8, 1.8, 3.0), BN2, tilt=-sd * 15)
        K.box(add(sh, [0, 0.9, 0]), (2.2, 0.6, 2.4), BN, tilt=-sd * 15)
        for k in range(3):
            K.spike(add(sh, [sd * (0.4 + k * 0.5), 0.9, -0.8 + k * 0.8]), [sd * 0.6, 1, 0.1 * (k - 1)], 2.2 - k * 0.3, 0.7, [BN, BN2], tiers=2)
    # --- skeletal arms: the left reaches for you, the right grips the scythe
    for sd in (-1, 1):
        S = [sd * 3.6, 12.6, -0.2]
        E = [sd * 5.6, 9.6, -2.6] if sd < 0 else [sd * 5.2, 9.2, -2.2]
        W = [sd * 4.6, 9.4, -6.6] if sd < 0 else [sd * 5.4, 10.4, -4.8]
        K.seg(S, E, 0.6, BN)
        K.ball(E, 0.9, BN2)
        K.seg(add(E, [0.2, 0, 0]), add(W, [0.2, 0, 0]), 0.35, BN)  # radius + ulna
        K.seg(add(E, [-0.2, -0.1, 0]), add(W, [-0.2, -0.1, 0]), 0.3, BN2)
        # the torn sleeve hanging off the upper arm
        for k in range(4):
            p = lerp(S, E, 0.2 + k * 0.22)
            K.spike(add(p, [0, -0.3, 0.3]), [sd * 0.2, -1, 0.3], 2.6 - k * 0.3, 1.2, [D1, D2], tiers=2)
        K.box(W, (1.3, 0.5, 1.3), BN)  # palm
        d = norm(sub(W, E))
        for f in range(4):  # long clawed fingers
            fx = (f - 1.5) * 0.4
            base = add(W, [fx, 0, 0])
            if sd < 0:  # open, reaching
                pts = [base, add(base, add([fx * 0.3, -0.2, 0], d)), add(base, add([fx * 0.5, -0.6, 0], [d[i] * 2.0 for i in range(3)]))]
                K.chain(pts, lambda t: 0.28, [BN, BN2], stud=False)
                K.spike(pts[-1], [d[0], -0.6, d[2]], 0.9, 0.24, [c(40, 30, 40)], tiers=1)
            else:  # curled round the handle
                pts = [base, add(base, [fx * 0.2, 0.3, -0.7]), add(base, [fx * 0.2, -0.3, -1.2])]
                K.chain(pts, lambda t: 0.28, [BN, BN2], stud=False)
    # --- the hood: deep, pointed, ragged rim, with curled horns
    K.box((0, 16.0, 0.9), (6.6, 5.8, 4.6), D3)  # back of the hood
    for sd in (-1, 1):
        K.box((sd * 2.9, 15.8, -1.0), (1.1, 6.2, 4.2), D1, tilt=sd * 6)  # side cowls
    K.box((0, 19.0, -0.4), (6.2, 1.1, 5.2), D1, lean=-8)
    K.spike([0, 19.4, 1.4], [0, 0.6, 1], 5.4, 3.2, [D3, D1, D2], tiers=3)  # the long point flopping back
    for k in range(7):  # ragged rim round the face opening
        a = math.radians(-90 + k * 30)
        p = [math.sin(a) * 2.5, 15.6 + math.cos(a) * 2.6, -2.7]
        K.spike(p, [math.sin(a) * 0.3, -0.4, -0.6], 1.1, 0.7, [D2], tiers=1)
    for sd in (-1, 1):  # curled black horns out of the hood
        pts = []
        for k in range(8):
            t = k / 7 * 1.5 * math.pi
            r = 1.8 - k * 0.12
            pts.append([sd * (2.4 + k * 0.32 + r * (1 - math.cos(t)) * 0.3), 17.6 + r * math.sin(t), 0.4 + r * (1 - math.cos(t)) * 0.8])
        K.chain(pts, lambda t: 1.0 - t * 0.6, [c(26, 22, 30), c(46, 40, 50)])
    # --- the skull inside
    K.box((0, 15.9, -1.3), (3.0, 2.8, 2.8), BN)
    K.box((0, 17.0, -2.25), (3.1, 0.6, 0.9), BN2)  # heavy brow
    for sd in (-1, 1):
        K.box((sd * 0.75, 16.1, -2.75), (1.1, 1.1, 0.3), VO, stud=False)  # sockets
        K.box((sd * 1.2, 15.2, -2.6), (0.7, 0.5, 0.6), BN2)  # cheekbones
    K.box((0, 15.25, -2.78), (0.5, 0.6, 0.25), VO, stud=False)  # nose hole
    K.box((0, 14.7, -2.6), (2.2, 0.5, 0.5), BN)  # upper teeth row
    for k in range(5):
        K.box((-0.8 + k * 0.4, 14.45, -2.85), (0.28, 0.4, 0.2), c(250, 246, 230), stud=False)
    K.box((0, 13.6, -2.0), (2.2, 0.7, 1.6), BN2, lean=22)  # jaw hanging open
    for k in range(4):
        K.box((-0.6 + k * 0.4, 14.05, -2.65), (0.26, 0.4, 0.2), c(250, 246, 230), stud=False)
    for k in range(3):  # cracks
        K.box((0.5 + k * 0.25, 16.8 - k * 0.45, -2.72), (0.12, 0.6, 0.1), VO, tilt=25 * (1 if k % 2 else -1), stud=False)
    # --- the scythe: towering gnarled handle, skull at the joint, a huge curved blade with a glowing edge
    hx, hz = 6.4, -5.0
    handle = [[hx + math.sin(k * 1.3) * 0.25, 0.8 + k * 3.0, hz + math.cos(k * 0.9) * 0.2] for k in range(9)]
    K.chain(handle, lambda t: 0.75, [WD, c(66, 46, 36)], stud=False)
    for k in (2, 4, 6):  # leather wraps + spikes
        K.box(handle[k], (1.1, 0.5, 1.1), c(30, 22, 18), stud=False)
        K.spike(handle[k], [1, 0.1, 0], 0.9, 0.35, [SL2], tiers=1)
    top = handle[-1]
    K.box(add(top, [0, 0.4, 0]), (1.7, 1.6, 1.7), BN)  # skull at the blade joint
    K.box(add(top, [0, 0.5, -0.86]), (1.2, 0.5, 0.1), VO, stud=False)
    K.box(add(top, [0, 1.25, 0]), (1.0, 0.4, 1.0), SL2, stud=False)
    blade = []
    for k in range(9):
        t = k / 8
        a = math.radians(10 + t * 150)
        blade.append([top[0] - math.sin(a) * 11.5 * (0.4 + t * 0.6), top[1] + 1.2 + math.cos(a) * 4.0 - t * 3.6, top[2] - 0.2 - math.sin(a) * 1.5])
    K.chain(blade, lambda t: 4.0 - t * 3.4, [SL, c(150, 155, 170)], depth=lambda t: 0.45, stud=False)
    for i in range(len(blade) - 1):  # the glowing rune edge along the inside curve
        p, q = blade[i], blade[i + 1]
        K.seg(add(p, [0, -1.5 + i * 0.16, -0.05]), add(q, [0, -1.4 + i * 0.16, -0.05]), 0.5, PU, depth=0.52, stud=False)
    K.spike(blade[-1], sub(blade[-1], blade[-2]), 2.4, 0.7, [SL], tiers=2)
    # --- cape streamers rising behind like torn wings
    for k in range(6):
        sd = -1 if k % 2 else 1
        base = [sd * (1.0 + k * 0.4), 13.0, 2.2]
        pts = [base]
        for j in range(1, 5):
            t = j / 4
            pts.append([sd * (1.2 + k * 0.6 + t * (3 + k)), 13.0 + t * (5 + k * 0.6) + math.sin(t * 3 + k) * 0.6, 2.4 + t * 3.0])
        K.chain(pts, lambda t: 1.4 - t * 0.8, [D2, D3], depth=lambda t: 0.3)
        K.spike(pts[-1], sub(pts[-1], pts[-2]), 1.6, 0.6, [D3], tiers=1)
    return K.parts


def spin():
    K = Kit(77)
    rng = K.rng
    for i in range(7):  # screaming souls: a glowing head with a long wispy tail
        a = i / 7 * math.tau
        r, y = 9.0, 4 + (i % 3) * 4.5
        p = [math.cos(a) * r, y, math.sin(a) * r]
        tang = [-math.sin(a), 0, math.cos(a)]
        K.ball(p, 1.8, PU)
        K.box(add(p, [0, 0, 0]), (0.5, 0.7, 0.5), VO, stud=False)  # the screaming mouth
        for k in range(3):
            K.spike(add(p, tang, -0.6 - k * 0.2), [-tang[0], -0.2 + k * 0.1, -tang[2]], 2.6 - k * 0.5, 1.2 - k * 0.2, [PU, c(110, 50, 170)], tiers=2)
    for i in range(5):  # little orbiting skulls
        a = i / 5 * math.tau + 0.5
        p = [math.cos(a) * 7.0, 9 + math.sin(i * 1.7) * 3, math.sin(a) * 7.0]
        K.box(p, (1.4, 1.3, 1.4), BN)
        for sd in (-1, 1):
            K.box(add(p, [sd * 0.33, 0.1, -0.7]), (0.4, 0.4, 0.1), VO, stud=False)
    for k in range(28):  # a slack chain ring
        a = k / 28 * math.tau
        K.box((math.cos(a) * 8.2, 1.6 + math.sin(a * 3) * 0.6, math.sin(a) * 8.2), (0.8, 0.35, 0.2) if k % 2 else (0.2, 0.35, 0.8), CH, yaw=-math.degrees(a), stud=False)
    for i in range(10):  # dark shards
        a = rng.uniform(0, math.tau)
        K.spike([math.cos(a) * rng.uniform(6, 10), rng.uniform(2, 15), math.sin(a) * rng.uniform(6, 10)],
                [rng.uniform(-1, 1), rng.uniform(-0.3, 1), rng.uniform(-1, 1)], 2.4, 0.9, [D3, PU], tiers=2)
    return K.parts


if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    P = {"Shadow_Body": body(), "Shadow_Spin": spin()}
    json.dump({k: {"pivot": [0] * 12, "parts": v} for k, v in P.items()}, open(os.path.join(out, "disasters_kit.json"), "w"))
    eyes = {"Shadow": [{"x": -0.75, "y": 16.1, "z": -2.95, "w": 0.75, "h": 0.6, "col": RED},
                       {"x": 0.75, "y": 16.1, "z": -2.95, "w": 0.75, "h": 0.6, "col": RED}]}
    json.dump(eyes, open(os.path.join(out, "disasters_eyes.json"), "w"), indent=1)
    print({k: len(v) for k, v in P.items()})
