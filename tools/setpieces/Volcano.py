"""Volcano stage set pieces (lava fields). build(box, spike, c, rng) -- helpers in tools/stage_props_v3.py.
LavaFall, ObsidianSpire, DragonSkull, VolcanicVent, FireTemple, BasaltColumns.
"""
import math


def build(box, spike, c, rng):
    RK, RK2, RK3 = c(70, 58, 56), c(94, 76, 68), c(46, 38, 40)
    AS = c(124, 114, 108)
    LV, LV2, LV3, LVY = c(255, 112, 24), c(255, 172, 40), c(228, 58, 18), c(255, 198, 58)
    OB, OB2, OB3 = c(36, 28, 50), c(62, 44, 88), c(96, 62, 140)
    BN, BN2, BN3 = c(238, 228, 198), c(208, 194, 162), c(170, 154, 124)
    SD, SD2, SD3 = c(170, 96, 70), c(138, 74, 56), c(110, 58, 46)
    GD = c(224, 164, 60)

    CAP = c(140, 122, 112)

    def hexcol(n, x, z, R, h, col, y0=0.0, yaw0=0.0, stud=True, cap=True):
        """standing hexagonal column = three boxes turned 0/60/120 deg (studs only on the first top)"""
        for j in range(3):
            box(n, (x, y0 + h / 2, z), (R, h, R * 1.732), col, False, yaw=yaw0 + j * 60)
            if cap:
                box(n, (x, y0 + h + 0.2, z), (R * 0.9, 0.4, R * 1.732 * 0.9), CAP, stud and j == 0, yaw=yaw0 + j * 60)

    def hexlog(n, pos, R, L, col, yaw0=0.0):
        """a hexagonal column lying on its side, axis along local X, turned yaw0 about Y"""
        for j in range(3):
            box(n, pos, (L, R, R * 1.732), col, False, yaw=yaw0, lean=30 + j * 60)

    # ------------------------------------------------------------------ LavaFall
    n = "LavaFall"  # basalt cliff, lava pouring over the lip down the front into a glowing pool
    for sx, tiers in ((-1, ((8.6, 6.5, 9, 0.8), (7.4, 6, 8, 1.6), (6.2, 4.6, 7, 2.2), (4.6, 3.2, 5, 2.6))),
                      (1, ((8.6, 6, 9, 0.8), (7.0, 5.6, 8, 1.6), (5.8, 4.4, 6.4, 2.4)))):
        y = 0
        for k, (w, h, d, z) in enumerate(tiers):
            x = sx * (7.0 + k * 0.15) + rng.uniform(-0.3, 0.3)
            yw, tl = rng.uniform(-12, 12), (rng.uniform(-4, 4) if k else 0)
            box(n, (x, y + h / 2, z), (w, h, d), RK if (k + (sx > 0)) % 2 else RK2, True, yaw=yw, tilt=tl)
            box(n, (x + sx * w * 0.32, y + h * 0.55, z + 1.4), (w * 0.55, h * 1.1, d * 0.8), RK2 if (k + (sx > 0)) % 2 else RK, True, shape="Rounded", yaw=-yw * 0.8 + sx * 10)
            box(n, (x + sx * w * 0.25, y + h * 0.35, z - d / 2 + 0.1), (w * 0.4, h * 0.5, 2.2), RK3, True, shape="Rounded", tilt=sx * 10, yaw=sx * 20)
            box(n, (x - sx * w * 0.15, y + h * 0.55, z - d / 2 - 0.02), (0.4, h * 0.7, 0.3), LV3, False, tilt=sx * 25)  # glowing crack
            y += h
        top = y
        for j in range(2):  # jagged peaks
            spike(n, (sx * (6.6 + j * 1.7), top, 2.2 - j), 4.6 - j * 1.4, 2.4 - j * 0.5, [RK3, RK, RK2], tilt=-sx * (6 + j * 14), tiers=3)
    box(n, (0, 9.4, 4.4), (8.6, 18.8, 5), RK3, True)  # back wall behind the falls
    box(n, (0, 18.9, 5.2), (9.0, 0.6, 4.0), RK2, True)
    box(n, (0, 19.0, 2.4), (5.0, 0.6, 4.6), LV, False)  # lava river on top, flowing to the lip
    box(n, (0, 19.15, 2.4), (2.8, 0.4, 4.6), LV2, False)
    for sx in (-1, 1):
        box(n, (sx * 3.2, 19.5, 2.4), (1.4, 1.2, 5.0), RK, True)  # channel banks
    # the falling lava: one sheet leaning out as it drops, bright ribbons running down its face
    box(n, (0, 9.6, -1.2), (5.2, 19.6, 1.8), LV, False, lean=8)
    box(n, (0, 9.6, -0.6), (6.4, 19.0, 1.4), LV3, False, lean=8)  # darker cooled edges either side
    for j, (x, w, col) in enumerate(((-1.6, 1.3, LV2), (-0.2, 0.9, LVY), (1.0, 1.4, LV2), (2.0, 0.7, LVY), (-2.3, 0.6, LVY))):
        for k in range(2):
            yc = 5.0 + k * 9.4 + rng.uniform(-1.2, 1.2)
            zc = -1.2 + (yc - 9.6) * math.tan(math.radians(8)) - 0.95
            box(n, (x, yc, zc), (w, 8.6, 0.5), col, False, shape="Ellipsoid", lean=8)
    # pool + rim + splash + crust
    box(n, (0, 0.25, -6.8), (14, 0.5, 8.4), LV3, False, shape="Ellipsoid")
    box(n, (0, 0.45, -6.8), (11.6, 0.4, 6.6), LV, False, shape="Ellipsoid")
    box(n, (0, 0.6, -5.2), (5.0, 0.4, 3.2), LV2, False, shape="Ellipsoid")
    for k, (x, z, d) in enumerate(((-1.4, -3.6, 1.6), (1.2, -3.8, 1.3), (0, -4.6, 1.8), (2.4, -4.6, 0.9), (-2.4, -4.9, 1.0))):
        box(n, (x, 0.7 + d * 0.3, z), (d, d, d), LV2 if k % 2 else LVY, False, shape="Ball")  # splash
    for k in range(4):
        box(n, (rng.uniform(-4, 4), 0.62, rng.uniform(-9.5, -6.5)), (rng.uniform(1.2, 2.2), 0.3, rng.uniform(1, 1.8)), RK3, False, yaw=rng.uniform(0, 90))
    for k in range(10):
        a = math.radians(195 + k * 16.5)
        box(n, (math.cos(a) * 7.2, 0.8, -6.8 + math.sin(a) * 4.6), (2.6, 1.6, 2.0), [RK, RK2, RK3][k % 3], True, yaw=-math.degrees(a) + 90 + rng.uniform(-15, 15))

    # ------------------------------------------------------------------ ObsidianSpire
    n = "ObsidianSpire"  # a huge jagged obsidian spike with shards round it, lava seeping out of the cracked base
    box(n, (0, 1.0, 0), (15, 2.0, 13), RK3, True)
    box(n, (0.4, 2.8, 0.4), (10.5, 1.8, 9.5), RK, True)
    for k in range(10):
        a = k / 10 * math.tau + 0.2
        box(n, (math.cos(a) * 7.0, 1.0, math.sin(a) * 6.2), (rng.uniform(2.4, 3.4), rng.uniform(1.6, 2.8), rng.uniform(2.2, 3.0)), [RK, RK2, RK3][k % 3], True, yaw=-math.degrees(a) + rng.uniform(-20, 20))
    for k in range(6):  # lava seeping through cracks in the base
        a = k / 6 * math.tau + 0.5
        box(n, (math.cos(a) * 4.6, 2.05, math.sin(a) * 4.2), (3.6, 0.2, 0.7), LV, False, yaw=-math.degrees(a) + 90 + rng.uniform(-25, 25))
        box(n, (math.cos(a) * 6.4, 1.0, math.sin(a) * 5.7), (0.25, 1.6, 0.9), LV3, False, yaw=-math.degrees(a))
    box(n, (0, 3.75, 0), (6.8, 0.25, 6.8), LV2, False)  # glowing seam under the spire
    spike(n, (0, 3.6, 0), 22, 5.6, [OB, OB2, OB, OB3, OB, OB2, OB3], tilt=3, tiers=7)
    for k, (a_deg, r, L, w, ang) in enumerate(((20, 2.8, 13, 3.0, 18), (95, 2.6, 10, 2.6, 22), (160, 3.0, 14.5, 3.2, 16),
                                                (230, 2.8, 8, 2.4, 28), (290, 2.6, 11, 2.8, 20), (340, 3.2, 6.5, 2.2, 32))):
        a = math.radians(a_deg)
        spike(n, (math.cos(a) * r, 3.4, math.sin(a) * r), L, w, [OB2, OB, OB3][k % 3:] + [OB, OB2], tilt=-math.cos(a) * ang, lean=math.sin(a) * ang, tiers=5)
    for k in range(6):  # small shards on the ground
        a = k / 6 * math.tau + 0.9
        r = rng.uniform(7.2, 8.6)
        spike(n, (math.cos(a) * r, 0, math.sin(a) * r * 0.85), rng.uniform(2.4, 4.2), 1.2, [OB, OB3], tilt=-math.cos(a) * 25, lean=math.sin(a) * 25, tiers=2)
    for x, z in ((-3, -5.6), (3.4, -5.0)):
        box(n, (x, 2.0, z), (1.6, 0.2, 1.0), LV2, False)

    # ------------------------------------------------------------------ DragonSkull
    n = "DragonSkull"  # a giant dragon skull lying on the ash, jaws open, swept-back horns, glowing eyes
    box(n, (0, 0.15, 0.5), (15, 0.3, 21), c(84, 76, 74), False, shape="Ellipsoid")  # ash patch
    box(n, (0, 5.0, 2.8), (10, 9, 9), BN, True, shape="Ellipsoid")  # cranium
    box(n, (0, 1.4, 2.0), (9.6, 2.8, 6.0), BN2, True)  # jaw hinge / base
    box(n, (0, 0.8, -5.4), (6.6, 1.6, 10.4), BN2, True)  # lower jaw
    box(n, (0, 1.65, -5.2), (5.0, 0.2, 8.4), LV3, False)  # glow in the mouth
    box(n, (0, 3.4, -0.9), (5.6, 3.2, 0.6), RK3, False)  # throat
    box(n, (0, 5.2, -5.0), (7.0, 3.2, 10.0), BN, True, lean=12)  # upper jaw / snout
    box(n, (0, 6.7, -10.2), (6.4, 3.4, 3.4), BN, True, shape="Ellipsoid")  # nose
    for sx in (-1, 1):
        box(n, (sx * 1.3, 8.0, -10.9), (1.2, 0.7, 1.3), RK3, False, shape="Ellipsoid")  # nostrils
        box(n, (sx * 2.7, 8.6, -1.6), (3.8, 1.4, 2.6), BN2, True, tilt=-sx * 12)  # brow ridge
        box(n, (sx * 2.6, 7.0, -0.9), (2.8, 2.4, 1.2), RK3, False, shape="Ellipsoid")  # eye socket
        box(n, (sx * 2.6, 7.0, -1.35), (1.3, 1.3, 1.3), LV2, False, shape="Ball")  # glowing eye
        box(n, (sx * 2.6, 7.0, -1.85), (0.6, 0.6, 0.6), LVY, False, shape="Ball")
        for k, z in enumerate((-9.4, -7.4, -5.4, -3.4)):  # upper teeth hang down
            yb = 5.2 + (-5 - z) * math.sin(math.radians(12)) - 1.4
            spike(n, (sx * 2.9, yb, z), 2.6 if k == 0 else 1.7, 1.0 if k == 0 else 0.8, [BN, BN2], tilt=180, tiers=2)
        for k, z in enumerate((-9.6, -7.8, -6.0, -4.2)):  # lower teeth point up
            spike(n, (sx * 2.7, 1.4, z), 2.2 if k == 0 else 1.5, 0.9 if k == 0 else 0.75, [BN, BN2], tiers=2)
        spike(n, (sx * 4.4, 3.6, 1.0), 4.0, 1.6, [BN2, BN3], tilt=-sx * 60, lean=35, tiers=3)  # cheek spike
        spike(n, (sx * 5.0, 1.4, -2.4), 2.6, 1.2, [BN2, BN3], tilt=-sx * 70, tiers=2)  # jaw spike
        # big swept-back horn: chained blocks curving back then up, darkening to the tip
        px, py, pz = sx * 3.4, 8.4, 2.6
        L = 1.8
        for k, (lean, w) in enumerate(((30, 2.6), (46, 2.3), (60, 2.0), (70, 1.75), (74, 1.5), (64, 1.25), (46, 1.0), (28, 0.8))):
            lr = math.radians(lean)
            dy, dz = math.cos(lr) * L, math.sin(lr) * L
            box(n, (px + sx * 0.25, py + dy / 2, pz + dz / 2), (w, L * 1.2, w), [BN, BN, BN2, BN2, BN3, BN3, c(120, 100, 80), c(90, 72, 60)][k], False, lean=lean, tilt=-sx * 10)
            px, py, pz = px + sx * 0.5, py + dy, pz + dz
    for k in range(3):  # crest spikes down the middle of the skull
        spike(n, (0, 9.2 - k * 0.6, 1.2 + k * 2.2), 2.6 - k * 0.5, 1.2, [BN2, BN3], lean=35, tiers=2)
    for k, (z, s) in enumerate(((9.4, 1.0), (11.4, 0.85), (13.0, 0.7))):  # neck vertebrae trailing behind
        box(n, (0, 1.4 * s, z), (3.4 * s, 2.8 * s, 1.6), BN2, True, shape="Ellipsoid")
        spike(n, (0, 2.5 * s, z), 1.8 * s, 0.9, [BN, BN3], lean=25, tiers=2)
    for x, z in ((-6.4, -6), (5.8, -8.4), (6.8, 6)):
        box(n, (x, 0.6, z), (2.2, 1.2, 1.8), RK, True, yaw=rng.uniform(0, 60))
    box(n, (-4.6, 0.32, -9.6), (3.6, 0.15, 0.4), LV3, False, yaw=30)  # lava cracks in the ash
    box(n, (4.8, 0.32, 3.4), (4.0, 0.15, 0.4), LV3, False, yaw=-50)

    # ------------------------------------------------------------------ VolcanicVent
    n = "VolcanicVent"  # a stepped crater mound, lava brimming in the mouth and running down the front
    TIERS = ((21, 2.2), (17.5, 2.2), (14.5, 2.2), (11.8, 2.2), (9.6, 2.0))
    y = 0
    for k, (d, h) in enumerate(TIERS):
        box(n, (0, y + h / 2, 0), (h, d, d), RK if k % 2 else RK2, True, shape="Cylinder", tilt=90)
        cnt = 9 - k
        for i in range(cnt):
            a = (i + 0.5 * (k % 2)) / cnt * math.tau + 0.3
            if abs(math.degrees(a) % 360 - 270) < 28:
                continue  # leave the lava run clear
            box(n, (math.cos(a) * (d / 2 - 0.5), y + h * 0.65, math.sin(a) * (d / 2 - 0.5)), (rng.uniform(2.4, 3.4), h * rng.uniform(1.0, 1.35), rng.uniform(2.2, 3.0)),
                [RK, RK2, RK3][(i + k) % 3], True, yaw=-math.degrees(a) + rng.uniform(-20, 20))
        y += h
    TOP = y
    for i in range(11):  # crater rim
        a = i / 11 * math.tau
        if abs(math.degrees(a) - 270) < 20:
            continue
        box(n, (math.cos(a) * 4.0, TOP + 1.0, math.sin(a) * 4.0), (2.6, 2.4, 2.2), [RK3, RK][i % 2], True, tilt=-math.cos(a) * 12, lean=math.sin(a) * 12, yaw=-math.degrees(a))
    box(n, (0, TOP + 0.6, 0), (1.2, 7.0, 7.0), LV, False, shape="Cylinder", tilt=90)  # lava in the mouth
    box(n, (0, TOP + 1.0, 0), (0.6, 4.2, 4.2), LV2, False, shape="Cylinder", tilt=90)
    for x, z, d in ((0.8, 0.4, 1.6), (-1.4, -0.8, 1.1), (1.6, -1.6, 0.9), (-0.6, 1.8, 1.0)):
        box(n, (x, TOP + 1.3, z), (d, d, d), LVY if d > 1.2 else LV2, False, shape="Ball")  # bubbles
    # the lava run down the front (-Z): a flow over each ledge and down each riser
    y = 0
    for k, (d, h) in enumerate(TIERS):
        nd = TIERS[k + 1][0] if k + 1 < len(TIERS) else 7.0
        zf = -d / 2
        box(n, (0, y + h / 2, zf - 0.2), (2.2 + k * 0.1, h + 0.4, 0.9), LV, False)
        box(n, (0.3, y + h / 2, zf - 0.6), (0.8, h + 0.3, 0.3), LV2, False)
        box(n, (0, y + h + 0.1, -(d + nd) / 4), (2.0, 0.35, (d - nd) / 2 + 0.6), LV, False)
        y += h
    box(n, (0, 0.2, -11.6), (6.4, 0.4, 3.6), LV, False, shape="Ellipsoid")  # puddle at the foot
    box(n, (0, 0.35, -11.4), (3.6, 0.3, 2.2), LV2, False, shape="Ellipsoid")
    for k in range(5):  # glowing cracks on the flanks
        a = math.radians(30 + k * 55)
        box(n, (math.cos(a) * 9.0, 1.4 + (k % 3) * 1.6, math.sin(a) * 9.0), (0.3, 1.8, 0.9), LV3, False, yaw=-math.degrees(a))
    for x, z in ((7.0, -7.4), (-7.6, -6.6)):  # little side vents
        box(n, (x, 1.0, z), (2.0, 3.4, 3.4), RK3, False, shape="Cylinder", tilt=90)
        box(n, (x, 2.05, z), (0.2, 1.8, 1.8), LV2, False, shape="Cylinder", tilt=90)

    # ------------------------------------------------------------------ FireTemple
    n = "FireTemple"  # stepped ruin: six pillars (two broken), a lintel, a great fire brazier in the middle
    for k, w in enumerate((22, 19, 16)):
        box(n, (0, 0.6 + k * 1.2, 0), (w, 1.2, w), SD2 if k % 2 == 0 else SD, True)
    FL = 3.6
    for k in range(4):  # lava-glow inlay in the floor
        a = k / 4 * math.tau + math.pi / 4
        box(n, (math.cos(a) * 3.6, FL + 0.03, math.sin(a) * 3.6), (3.2, 0.1, 0.5), LV3, False, yaw=-math.degrees(a))
    pillars = {}
    for i, (a_deg, h) in enumerate(((240, 11), (300, 11), (0, 5.5), (60, 11), (120, 3.4), (180, 11))):
        a = math.radians(a_deg)
        x, z = math.cos(a) * 6.0, math.sin(a) * 6.0
        pillars[a_deg] = (x, z)
        box(n, (x, FL + 0.45, z), (3.0, 0.9, 3.0), SD3, True)
        box(n, (x, FL + 0.9 + h / 2, z), (h, 2.2, 2.2), SD if i % 2 else SD2, False, shape="Cylinder", tilt=90)
        for yb in (FL + 2.2, FL + 0.9 + h - 1.0):
            if yb < FL + 0.9 + h:
                box(n, (x, yb, z), (0.4, 2.5, 2.5), SD3, False, shape="Cylinder", tilt=90)
        if h > 8:
            box(n, (x, FL + 0.9 + h + 0.45, z), (3.0, 0.9, 3.0), SD3, True)  # capital
        else:  # broken top: a jagged tilted chunk
            box(n, (x + 0.2, FL + 0.9 + h + 0.3, z), (1.8, 0.9, 1.6), SD, False, tilt=18, yaw=a_deg)
    TOPY = FL + 0.9 + 11 + 0.9
    (x1, z1), (x2, z2) = pillars[240], pillars[300]
    box(n, (0, TOPY + 0.75, z1), (x2 - x1 + 3.6, 1.5, 3.0), SD, True)  # front lintel
    box(n, (0, TOPY + 0.75, z1 - 1.55), (1.4, 1.4, 0.15), GD, False, yaw=0, tilt=45)  # flame-diamond emblem
    box(n, (0, TOPY + 0.75, z1 - 1.62), (0.7, 0.7, 0.12), LV, False, tilt=45)
    (x3, z3), (x4, z4) = pillars[60], pillars[180]
    box(n, ((x3 + x4) / 2, TOPY + 0.75, (z3 + z4) / 2), (math.hypot(x3 - x4, z3 - z4) + 3.2, 1.5, 2.6), SD2, True, yaw=-math.degrees(math.atan2(z3 - z4, x3 - x4)))
    # fallen pieces: a drum on the steps, lintel chunk on the ground
    box(n, (9.4, 2.2, -3.6), (3.0, 2.2, 2.2), SD, False, shape="Cylinder", yaw=30, tilt=8)
    box(n, (-4.0, 0.8, 12.0), (5.0, 1.6, 2.6), SD2, True, yaw=-25)
    box(n, (12.2, 0.6, 4.0), (2.0, 1.2, 1.8), SD3, True, yaw=40)
    # central brazier
    box(n, (0, FL + 1.6, 0), (4.0, 3.2, 4.0), SD3, True)
    box(n, (0, FL + 3.8, 0), (1.4, 2.4, 2.4), GD, False, shape="Cylinder", tilt=90)
    box(n, (0, FL + 5.1, 0), (1.6, 7.0, 7.0), GD, False, shape="Cylinder", tilt=90)
    box(n, (0, FL + 5.95, 0), (0.4, 7.4, 7.4), c(170, 112, 40), False, shape="Cylinder", tilt=90)
    for k in range(8):
        a = k / 8 * math.tau
        box(n, (math.cos(a) * 3.6, FL + 5.1, math.sin(a) * 3.6), (0.7, 0.7, 0.7), LV3, False)  # glowing studs on the bowl
    for y, d, col in ((FL + 7.0, 6.4, LV3), (FL + 8.8, 5.2, LV), (FL + 10.8, 3.9, LV2), (FL + 12.6, 2.4, LVY)):
        box(n, (0, y, 0), (d, d * 0.85, d), col, False, shape="Ellipsoid")
    for k in range(6):  # flame tongues
        a = k / 6 * math.tau + 0.3
        spike(n, (math.cos(a) * 1.9, FL + 7.6, math.sin(a) * 1.9), 3.8 + (k % 2) * 1.2, 1.6, [LV, LV2, LVY], tilt=-math.cos(a) * 16, lean=math.sin(a) * 16, tiers=3)
    spike(n, (0, FL + 12.2, 0), 4.4, 1.7, [LV2, LVY, LVY], tiers=3)
    # two small fire bowls at the front corners of the steps
    for sx in (-1, 1):
        box(n, (sx * 9.2, 1.9, -9.2), (1.4, 1.4, 1.4), SD3, True)
        box(n, (sx * 9.2, 3.0, -9.2), (0.9, 2.2, 2.2), GD, False, shape="Cylinder", tilt=90)
        box(n, (sx * 9.2, 3.9, -9.2), (1.6, 1.6, 1.6), LV, False, shape="Ellipsoid")
        spike(n, (sx * 9.2, 3.8, -9.2), 2.2, 0.9, [LV2, LVY], tiers=2)

    # ------------------------------------------------------------------ BasaltColumns
    n = "BasaltColumns"  # a cluster of hexagonal basalt columns, tallest at the back, lava glowing between
    box(n, (0, 0.1, 0), (0.2, 19, 19), LV3, False, shape="Cylinder", tilt=90)
    box(n, (0, 0.15, 0), (0.2, 16, 16), LV, False, shape="Cylinder", tilt=90)
    box(n, (0, 0.2, -3.0), (0.2, 13, 13), LV2, False, shape="Cylinder", tilt=90)
    R = 1.85
    sp = R * 1.732 * 1.02
    cols = []
    for q in range(-3, 4):
        for r in range(-3, 4):
            s = -q - r
            if max(abs(q), abs(r), abs(s)) > 2:
                continue
            x = sp * (q + r / 2)
            z = sp * r * 0.866
            cols.append((x, z))
    for i, (x, z) in enumerate(cols):
        d = math.hypot(x, z - 1.5)
        h = max(1.6, 17.5 - d * 1.7 + z * 0.55 + rng.uniform(-3.2, 3.2))
        if (x, z) == (0, 0):
            h = 15.0
        hexcol(n, x, z, R, h, [RK, RK2, RK3, c(80, 66, 62)][i % 4], yaw0=0)
    for k, (x, z) in enumerate(((-9.6, 2.6), (9.4, -1.2), (6.6, 6.2), (-6.4, -7.4), (2.4, -9.4))):  # stumps round the edge
        hexcol(n, x, z, 1.5, 1.4 + (k % 3) * 0.9, [RK2, RK3][k % 2], yaw0=15 * k, cap=False)
    hexlog(n, (-2.6, R * 0.866, -10.6), R, 7.0, RK2, yaw0=18)  # fallen columns out front
    hexlog(n, (4.2, R * 0.866, -7.6), R * 0.9, 4.0, RK, yaw0=-65)
    hexlog(n, (6.4, R * 0.866 * 0.9, -10.6), R * 0.9, 2.6, RK3, yaw0=-40)
    for x, z, d in ((-1.6, -7.4, 1.4), (2.0, -6.6, 1.1), (-4.6, -5.2, 1.0), (5.4, -3.6, 1.2)):  # lava blobs welling up between columns
        box(n, (x, 0.3, z), (d * 1.6, d * 0.6, d * 1.4), LVY, False, shape="Ellipsoid")
