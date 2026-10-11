"""Meadow set pieces (spring countryside / farm): Windmill, RedBarn, StoneWell, HayCart, Scarecrow, WoodFence.
build(box, spike, c, rng) -- see tools/stage_props_v3.py. Pivot bottom centre, front = -Z.
"""
import math


def build(box, spike, c, rng):
    GR, GR2, WD, WD2, WDL = c(110, 200, 80), c(80, 170, 60), c(150, 100, 60), c(115, 76, 46), c(190, 140, 90)
    RD, RD2, WH, CR, CR2 = c(205, 52, 46), c(165, 38, 36), c(250, 248, 240), c(245, 232, 205), c(225, 210, 180)
    ST, ST2, ST3, HY, HY2 = c(165, 165, 160), c(135, 135, 132), c(185, 182, 172), c(245, 210, 95), c(215, 175, 60)
    RF, RF2, BK, GL, DN, DN2 = c(95, 100, 120), c(75, 80, 98), c(30, 30, 34), c(120, 190, 240), c(70, 110, 190), c(50, 85, 160)
    PK, OR, YL, PU, BR = c(255, 140, 190), c(255, 150, 40), c(255, 225, 70), c(180, 120, 255), c(110, 74, 46)

    def beam(n, p1, p2, w, d, col, stud=False, z=0.0):
        """a block from p1 to p2 in the XY plane (at depth z): length along local X."""
        dx, dy = p2[0] - p1[0], p2[1] - p1[1]
        box(n, ((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, z), (math.hypot(dx, dy), w, d), col, stud,
            tilt=math.degrees(math.atan2(dy, dx)))

    def beam3(n, p1, p2, w, col, stud=False):
        """a square rod from p1 to p2 in 3D (length along local Y)."""
        dx, dy, dz = p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]
        L = math.sqrt(dx * dx + dy * dy + dz * dz)
        t = math.atan2(math.hypot(dx, dz), dy)
        b = math.atan2(dz, -dx) if math.hypot(dx, dz) > 1e-6 else 0
        box(n, ((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, (p1[2] + p2[2]) / 2), (w, L, w), col, stud,
            tilt=math.degrees(t), yaw=math.degrees(b))

    def tuft(n, x, z, h=1.2, col=GR2):
        for k in range(3):
            box(n, (x + (k - 1) * 0.25, h / 2, z), (0.3, h * (1 - abs(k - 1) * 0.25), 0.3), col, False, tilt=(k - 1) * 25)

    # ------------------------------------------------------------------ Windmill
    n = "Windmill"  # cream tower mill: stone plinth, gallery, red cap, four lattice sails facing -Z
    box(n, (0, 0.8, 0), (1.6, 11.5, 11.5), ST, True, shape="Cylinder", tilt=90)
    for k in range(7):
        d = 9.6 - k * 0.5
        box(n, (0, 1.6 + 1.1 + k * 2.2, 0), (2.2, d, d), CR if k % 3 else CR2, True, shape="Cylinder", tilt=90)
    for y, d in ((5.5, 9.4), (13.3, 8.1)):  # timber trim rings
        box(n, (0, y, 0), (0.5, d + 0.3, d + 0.3), WD2, False, shape="Cylinder", tilt=90)
    box(n, (0, 7.7, 0), (0.6, 14, 14), WD, True, shape="Cylinder", tilt=90)  # gallery deck
    for i in range(12):
        a = i / 12 * math.tau
        box(n, (math.cos(a) * 6.6, 8.8, math.sin(a) * 6.6), (0.45, 1.8, 0.45), WD2, False)
        a2 = (i + 0.5) / 12 * math.tau
        box(n, (math.cos(a2) * 6.5, 9.6, math.sin(a2) * 6.5), (0.4, 0.35, 3.5), WDL, False, yaw=-math.degrees(a2))
    box(n, (0, 3.2, -4.75), (2.4, 3.6, 0.5), WD2, False)  # front door
    box(n, (0, 5.1, -4.8), (2.8, 0.5, 0.5), WD, False)
    box(n, (0, 10.0, -4.05), (1.8, 2.6, 0.5), WD2, False)  # gallery door
    for y, r in ((12.2, 3.85), (15.6, 3.55)):
        for ang in (-90, 0, 180):
            a = math.radians(ang)
            box(n, (math.cos(a) * r, y, math.sin(a) * r), (0.4, 1.6, 1.3), GL, False, yaw=-ang)
            box(n, (math.cos(a) * (r + 0.05), y, math.sin(a) * (r + 0.05)), (0.4, 2.0, 0.3), WH, False, yaw=-ang)
    box(n, (0, 17.4, 0), (0.9, 7.8, 7.8), WD2, False, shape="Cylinder", tilt=90)  # cap rim
    for k, d in enumerate((7.6, 6.4, 5.0, 3.6, 2.2)):  # the red cap
        box(n, (0, 18.3 + k * 1.0, 0), (1.1, d, d), RD if k % 2 == 0 else RD2, True, shape="Cylinder", tilt=90)
    box(n, (0, 23.4, 0), (1.0, 1.0, 1.0), YL, False, shape="Ball")
    HY_, HZ = 18.6, -6.4  # hub
    box(n, (0, HY_, -4.6), (3.6, 1.2, 1.2), WD2, False, shape="Cylinder", yaw=90)
    box(n, (0, HY_, HZ - 0.3), (1.0, 2.2, 2.2), RD2, False, shape="Cylinder", yaw=90)
    box(n, (0, HY_, HZ - 0.85), (0.4, 1.0, 1.0), YL, False, shape="Cylinder", yaw=90)
    for i in range(4):
        a = math.radians(45 + i * 90)
        ca, sa = math.cos(a), math.sin(a)
        px, py = -sa, ca  # sail side
        beam(n, (ca * 0.6, HY_ + sa * 0.6), (ca * 10.6, HY_ + sa * 10.6), 0.6, 0.6, WD2, z=HZ)
        r0, r1, off = 2.6, 10.4, 1.55
        rc = (r0 + r1) / 2
        box(n, (ca * rc + px * off, HY_ + sa * rc + py * off, HZ + 0.15), (r1 - r0, 2.5, 0.2), WH, False, tilt=math.degrees(a))
        box(n, (ca * rc + px * 2.85, HY_ + sa * rc + py * 2.85, HZ - 0.05), (r1 - r0, 0.35, 0.35), WD2, False, tilt=math.degrees(a))
        for r in (2.7, 4.6, 6.5, 8.4, 10.3):
            box(n, (ca * r + px * 1.5, HY_ + sa * r + py * 1.5, HZ - 0.05), (0.3, 2.9, 0.3), WD2, False, tilt=math.degrees(a))
    for x, z, s in ((-3.6, -5.8, 1.0), (-4.6, -5.0, 0.85), (-4.0, -5.4, 0.8)):  # flour sacks by the door
        box(n, (x, 1.6 + 0.7 * s + (0.9 if s == 0.8 else 0), z), (1.4 * s, 1.5 * s, 1.1 * s), CR2, False, shape="Rounded")
    box(n, (3.8, 2.0, -5.4), (0.9, 0.9, 0.9), WD, False)  # crate
    for k in range(6):
        a = math.radians(200 + k * 28)
        tuft(n, math.cos(a) * 6.3, math.sin(a) * 6.3)

    # ------------------------------------------------------------------ RedBarn
    n = "RedBarn"  # red barn: gambrel roof, white X-braced doors, hay loft, cupola + weathervane
    W2, D2, EY = 8.0, 7.0, 8.4  # half width, half depth, eave height
    E, K, R = (W2, EY), (5.2, 13.0), (0, 15.2)
    box(n, (0, 0.4, 0), (W2 * 2 + 1, 0.8, D2 * 2 + 1), ST2)
    box(n, (0, 0.8 + (EY - 0.8) / 2, 0), (W2 * 2, EY - 0.8, D2 * 2), RD)
    for k in range(7):  # gable infill (stepped, hidden under the roof)
        y = EY + 0.5 + k
        hx = W2 - (W2 - K[0]) * (y - EY) / (K[1] - EY) if y < K[1] else K[0] * (R[1] - y) / (R[1] - K[1])
        box(n, (0, y, 0), (max(hx * 2 - 0.4, 0.6), 1.0, D2 * 2), RD2 if k % 2 else RD, False)
    for s in (-1, 1):
        beam(n, (s * (W2 + 0.9), EY - 0.6), (s * (K[0] + 0.1), K[1] + 0.3), 1.0, D2 * 2 + 1.6, RF, True)
        beam(n, (s * (K[0] + 0.5), K[1] + 0.1), (0, R[1] + 0.5), 1.0, D2 * 2 + 1.6, RF2 if s < 0 else RF, True)
        for zz in (-D2 - 0.85, D2 + 0.85):  # white trim boards on both gables
            beam(n, (s * (W2 + 0.6), EY - 0.6), (s * K[0], K[1] - 0.1), 0.5, 0.3, WH, z=zz)
            beam(n, (s * K[0], K[1] - 0.1), (0, R[1] + 0.1), 0.5, 0.3, WH, z=zz)
        for zz in (-D2, D2):  # corner trims
            box(n, (s * (W2 - 0.1), 4.6, zz), (0.6, 7.6, 0.6), WH, False)
    box(n, (0, R[1] + 0.85, 0), (1.0, 0.7, D2 * 2 + 1.8), RF2, True)  # ridge cap
    # big double doors
    FZ = -D2 - 0.15
    box(n, (0, 3.9, FZ), (6.4, 6.2, 0.3), RD2, False)
    for x in (-3.3, 0, 3.3):
        box(n, (x, 3.9, FZ - 0.2), (0.5, 6.4, 0.3), WH, False)
    for y in (0.95, 6.9):
        box(n, (0, y, FZ - 0.2), (7.1, 0.5, 0.3), WH, False)
    for cx in (-1.65, 1.65):
        for sgn in (-1, 1):
            beam(n, (cx - 1.4 * sgn, 1.2), (cx + 1.4 * sgn, 6.6), 0.45, 0.3, WH, z=FZ - 0.2)
    box(n, (2.2, 3.9, FZ - 0.45), (0.3, 0.9, 0.3), BK, False)  # handles
    box(n, (-2.2, 3.9, FZ - 0.45), (0.3, 0.9, 0.3), BK, False)
    # hay loft
    box(n, (0, 11.2, FZ), (3.2, 3.0, 0.3), c(60, 36, 30), False)
    for x in (-1.75, 1.75):
        box(n, (x, 11.2, FZ - 0.2), (0.4, 3.4, 0.3), WH, False)
    for y in (9.5, 12.9):
        box(n, (0, y, FZ - 0.2), (3.9, 0.4, 0.3), WH, False)
    box(n, (0, 10.6, FZ - 0.4), (2.4, 1.5, 1.6), HY, True)  # bale poking out
    for k in range(5):
        box(n, (-1 + k * 0.5, 10.0, FZ - 1.2), (0.25, 0.25, 0.8), HY2, False, lean=-30 + k * 12)
    box(n, (0, 14.4, FZ - 1.0), (0.6, 0.6, 2.6), WD, False)  # hoist beam + rope + pulley
    box(n, (0, 14.0, FZ - 2.0), (0.4, 0.9, 0.9), BK, False, shape="Cylinder")
    box(n, (0, 12.6, FZ - 2.0), (0.25, 2.6, 0.25), c(200, 170, 120), False)
    box(n, (0, 11.2, FZ - 2.0), (0.6, 0.4, 0.6), BK, False)
    # side windows
    for s in (-1, 1):
        for z in (-3.6, 3.6):
            box(n, (s * (W2 + 0.05), 5.2, z), (0.2, 2.2, 2.2), GL, False)
            box(n, (s * (W2 + 0.15), 5.2, z), (0.2, 2.6, 0.35), WH, False)
            box(n, (s * (W2 + 0.15), 5.2, z), (0.2, 0.35, 2.6), WH, False)
            box(n, (s * (W2 + 0.15), 6.55, z), (0.25, 0.35, 2.8), WH, False)
    # cupola + weathervane
    box(n, (0, R[1] + 2.2, 0), (2.4, 2.2, 2.4), WH, False)
    box(n, (0, R[1] + 2.2, -1.25), (1.6, 1.4, 0.2), RD2, False)
    box(n, (0, R[1] + 2.2, 1.25), (1.6, 1.4, 0.2), RD2, False)
    for k, w in enumerate((3.4, 2.4, 1.3)):
        box(n, (0, R[1] + 3.55 + k * 0.6, 0), (w, 0.6, w), RF, True)
    box(n, (0, R[1] + 6.0, 0), (0.3, 3.2, 0.3), BK, False)
    box(n, (0.2, R[1] + 6.9, 0), (2.6, 0.3, 0.3), BK, False)  # arrow shaft
    box(n, (-1.1, R[1] + 6.9, 0), (0.7, 0.7, 0.25), BK, False, tilt=45)  # arrow head
    box(n, (1.5, R[1] + 6.9, 0), (0.25, 1.0, 0.9), BK, False)  # tail fin
    box(n, (0, R[1] + 7.7, 0), (0.6, 0.6, 0.6), YL, False, shape="Ball")
    # hay bales stacked by the door
    for x, y, z, yw in ((6.2, 0.8, -9.4, 0), (8.6, 0.8, -9.0, 10), (7.4, 2.4, -9.2, 5), (-7.2, 0.8, -9.2, -8)):
        box(n, (x, y, z), (2.4, 1.6, 1.6), HY, True, yaw=yw)
        box(n, (x, y, z), (0.25, 1.65, 1.65), HY2, False, yaw=yw)
    box(n, (-5.4, 0.9, -9.6), (2.6, 1.0, 1.0), WD, True)  # water trough
    box(n, (-5.4, 1.35, -9.6), (2.2, 0.2, 0.7), GL, False)
    for x in (-9.0, 9.4, -3.6, 4.2):
        tuft(n, x, -7.9)

    # ------------------------------------------------------------------ StoneWell
    n = "StoneWell"  # round stone well, shingle roof on two posts, crank, rope and bucket
    for course in range(3):
        for i in range(11):
            a = (i + 0.5 * (course % 2)) / 11 * math.tau
            r = 3.2 + (0.08 if (i + course) % 2 else 0)
            box(n, (math.cos(a) * r, 0.6 + course * 1.15, math.sin(a) * r), (1.4, 1.2, 2.0),
                [ST, ST2, ST3][(i + course) % 3], course == 2, yaw=-math.degrees(a))
    box(n, (0, 1.4, 0), (2.8, 5.2, 5.2), c(40, 44, 54), False, shape="Cylinder", tilt=90)  # dark shaft
    box(n, (0, 2.9, 0), (0.2, 5.0, 5.0), GL, False, shape="Cylinder", tilt=90)  # water
    box(n, (0, 3.05, 0), (0.1, 3.0, 3.0), c(170, 220, 250), False, shape="Cylinder", tilt=90)
    for s in (-1, 1):
        box(n, (s * 3.3, 4.6, 0), (0.9, 9.2, 0.9), WD)
        box(n, (s * 3.3, 0.6, 0), (1.4, 1.2, 1.4), ST2)
        beam(n, (s * 3.3, 6.6), (s * 2.2, 8.9), 0.5, 0.5, WD2)  # knee braces
    box(n, (0, 6.6, 0), (7.6, 0.8, 0.8), WD2, False, shape="Cylinder")  # crank axle
    box(n, (0, 6.6, 0), (2.4, 1.4, 1.4), c(210, 180, 120), False, shape="Cylinder")  # rope drum
    box(n, (4.05, 6.0, 0), (0.4, 1.6, 0.4), WD2, False)
    box(n, (4.5, 5.3, 0), (1.0, 0.5, 0.5), WDL, False, shape="Cylinder")
    box(n, (0, 5.4, -0.55), (0.25, 2.2, 0.25), c(210, 180, 120), False)  # rope
    box(n, (0, 3.9, -0.55), (1.2, 1.4, 1.4), WD, False, shape="Cylinder", tilt=90)  # bucket
    for y in (3.5, 4.3):
        box(n, (0, y, -0.55), (0.2, 1.5, 1.5), ST2, False, shape="Cylinder", tilt=90)
    box(n, (0, 9.4, 0), (8.2, 0.7, 0.7), WD2, False)  # ridge
    for s in (-1, 1):  # roof (ridge along X)
        box(n, (0, 8.25, s * 1.85), (9.0, 0.6, 4.6), RD if s < 0 else RD2, True, lean=s * 35)
        for j in range(2):  # shingle steps
            box(n, (0, 8.9 - j * 1.3 + 0.32, s * (1.0 + j * 1.85)), (9.0, 0.25, 1.0), RD2 if s < 0 else RD, False, lean=s * 35)
    box(n, (0, 9.9, 0), (8.6, 0.4, 0.8), WD, True)  # ridge board
    box(n, (-4.6, 0.8, -2.8), (1.2, 1.6, 1.6), WD, False, shape="Cylinder", tilt=90)  # spare bucket
    box(n, (-4.6, 1.7, -2.8), (0.2, 1.3, 1.3), GL, False, shape="Cylinder", tilt=90)
    for k, (x, z, col) in enumerate(((3.8, -3.6, PK), (-3.4, -4.2, YL), (4.6, 2.6, PU), (-4.4, 2.8, PK))):
        tuft(n, x, z, 1.0)
        box(n, (x, 1.2, z), (0.6, 0.6, 0.6), col, False, shape="Ball")
    for i in range(5):  # stepping stones to the front
        box(n, (rng.uniform(-0.6, 0.6), 0.15, -4.4 - i * 1.3), (1.3, 0.3, 1.0), ST3, True, yaw=rng.uniform(-20, 20))

    # ------------------------------------------------------------------ HayCart
    n = "HayCart"  # two-wheeled farm cart piled with hay bales, shafts resting on the ground, pitchfork
    OX = 2.5  # shift so the whole cart (with shafts) is centred
    BY = 3.6  # bed top
    box(n, (OX, BY - 0.4, 0), (10, 0.8, 5.6), WD2, True)
    for s in (-1, 1):
        box(n, (OX, BY + 0.7, s * 2.85), (10.2, 1.4, 0.35), WD, False)
        for x in (-4.6, -1.5, 1.5, 4.6):
            box(n, (OX + x, BY + 0.5, s * 3.0), (0.5, 2.4, 0.4), WD2, False)
        box(n, (OX + s * 5.05, BY + 0.7, 0), (0.35, 1.4, 5.6), WD, False)
    box(n, (OX, 2.9, 0), (0.6, 0.6, 7.8), BK, False, shape="Cylinder", yaw=90)  # axle
    for s in (-1, 1):  # wheels
        z = s * 3.55
        WR = 2.85
        for i in range(14):
            a = i / 14 * math.tau
            box(n, (OX + math.cos(a) * WR, 2.9 + math.sin(a) * WR, z), (1.35, 0.55, 0.5), WD2, False, tilt=math.degrees(a) + 90)
        for i in range(3):
            box(n, (OX, 2.9, z), (WR * 2 - 0.3, 0.35, 0.35), WDL, False, tilt=i * 60 + 15)
        box(n, (OX, 2.9, z + s * 0.1), (0.9, 1.2, 1.2), BK, False, shape="Cylinder", yaw=90)
    for s in (-1, 1):  # shafts
        beam3(n, (OX - 5.0, BY - 0.6, s * 1.9), (OX - 12.0, 0.4, s * 1.5), 0.5, WD)
    box(n, (OX - 12.0, 0.3, 0), (0.5, 0.5, 3.4), WD2, False)
    # hay bales: 3x2, then 2x2, then 1 + loose hay
    BW, BH, BD = 3.1, 1.6, 2.6
    layers = [[(-3.2, -1.35), (0, -1.35), (3.2, -1.35), (-3.2, 1.35), (0, 1.35), (3.2, 1.35)],
              [(-1.6, -1.35), (1.6, -1.35), (-1.6, 1.35), (1.6, 1.35)],
              [(0, 0)]]
    for L, row in enumerate(layers):
        for k, (x, z) in enumerate(row):
            yw = rng.uniform(-6, 6)
            y = BY + BH / 2 + L * BH
            box(n, (OX + x, y, z), (BW, BH, BD), HY if (k + L) % 2 == 0 else c(238, 200, 85), True, yaw=yw)
            for bx in (-0.8, 0.8):
                box(n, (OX + x + bx, y, z), (0.25, BH + 0.05, BD + 0.05), HY2, False, yaw=yw)
    box(n, (OX - 0.2, BY + 3 * BH + 0.35, 0.1), (2.8, 0.9, 2.2), HY, True, shape="Rounded")  # loose hay on top
    for k in range(7):
        a = k / 7 * math.tau
        box(n, (OX - 0.2 + math.cos(a) * 1.4, BY + 3 * BH + 0.6, 0.1 + math.sin(a) * 1.1), (0.25, 0.9, 0.25), HY2, False, tilt=-math.cos(a) * 35, lean=math.sin(a) * 35)
    for k in range(6):
        box(n, (OX + rng.uniform(-4, 4), BY + rng.uniform(1.8, 3.6), -2.7), (0.25, 0.9, 0.25), HY2, False, tilt=rng.uniform(-40, 40))
    # pitchfork stuck into the top of the load
    beam3(n, (OX + 1.2, BY + 3 * BH - 0.6, 0.2), (OX + 4.6, BY + 3 * BH + 5.2, -0.6), 0.35, WDL)
    box(n, (OX + 4.75, BY + 3 * BH + 5.45, -0.63), (0.45, 0.45, 0.45), WD2, False)
    for x in (-8.0, 6.6, -2.0):
        tuft(n, OX + x, -3.6)

    # ------------------------------------------------------------------ Scarecrow
    n = "Scarecrow"  # straw-stuffed scarecrow on a post: sack head, straw hat, plaid shirt, overalls, crow
    box(n, (0, 0.35, 0.4), (9, 0.7, 7), BR, True, shape="Rounded")  # dirt patch
    for z in (-1.6, 1.0, 3.4):
        box(n, (0, 0.75, z), (8, 0.35, 0.9), c(130, 90, 58), False)
    box(n, (0, 6.8, 0), (0.9, 13.6, 0.9), WD)
    box(n, (0, 9.8, 0), (10.4, 0.7, 0.7), WD)
    SH, SH2 = c(220, 60, 50), c(150, 30, 30)
    box(n, (0, 8.4, 0), (3.4, 3.8, 2.0), SH, True)  # shirt
    for x in (-0.8, 0.8):
        box(n, (x, 8.4, -1.05), (0.3, 3.8, 0.15), SH2, False)
    for y in (7.4, 9.2):
        box(n, (0, y, -1.05), (3.4, 0.3, 0.15), SH2, False)
    for s in (-1, 1):
        box(n, (s * 3.2, 9.6, 0), (3.4, 1.5, 1.5), SH, True, tilt=s * 4)
        box(n, (s * 3.2, 9.6, -0.78), (0.3, 1.5, 0.15), SH2, False)
        box(n, (s * 5.0, 9.6, 0), (0.4, 1.7, 1.7), SH2, False)  # cuff
        for k in range(3):
            box(n, (s * 5.5, 9.0 + k * 0.55, 0), (1.2, 0.3, 0.3), HY, False, tilt=s * (30 - k * 30))
    box(n, (0, 6.0, 0), (3.2, 1.4, 2.0), DN, True)  # overalls
    box(n, (0, 7.6, -1.1), (2.4, 2.0, 0.3), DN, False)  # bib
    box(n, (0, 7.8, -1.3), (1.0, 0.8, 0.15), DN2, False)  # pocket
    for x in (-1.0, 1.0):
        box(n, (x, 9.3, -1.1), (0.45, 1.8, 0.25), DN, False)  # straps
        box(n, (x, 8.6, -1.3), (0.4, 0.4, 0.15), YL, False)  # buttons
    for s in (-1, 1):
        box(n, (s * 0.8, 3.7, 0), (1.4, 3.4, 1.5), DN, True, tilt=s * 3)
        for k in range(3):
            box(n, (s * 0.8 + (k - 1) * 0.35, 1.7, 0), (0.3, 1.0, 0.3), HY, False, tilt=(k - 1) * 25)
    box(n, (0.8, 3.4, -0.8), (0.8, 0.8, 0.15), c(250, 200, 80), False)  # knee patch
    box(n, (0, 10.6, 0), (0.9, 1.5, 1.5), c(200, 170, 120), False, shape="Cylinder", tilt=90)  # neck tie
    SK = c(215, 188, 135)
    box(n, (0, 12.1, 0), (3.0, 3.0, 3.0), SK, False, shape="Ball")  # sack head
    for x in (-0.6, 0.6):
        box(n, (x, 12.4, -1.42), (0.15, 0.6, 0.6), BK, False, shape="Cylinder", yaw=90)
    spike(n, (0, 12.0, -1.3), 1.0, 0.5, [OR], lean=-90, tiers=2)  # carrot nose
    for k in range(5):  # stitched smile
        a = math.radians(200 + k * 35)
        box(n, (math.cos(a) * 0.8, 11.5 + math.sin(a) * 0.35, -1.35 + abs(k - 2) * 0.07), (0.3, 0.2, 0.15), BK, False)
    box(n, (0, 13.25, 0), (0.3, 5.0, 5.0), c(235, 205, 120), True, shape="Cylinder", tilt=97)  # hat brim
    box(n, (-0.15, 14.1, 0), (1.6, 2.6, 2.6), c(240, 210, 125), True, shape="Cylinder", tilt=97)
    box(n, (-0.05, 13.6, 0), (0.45, 2.75, 2.75), RD, False, shape="Cylinder", tilt=97)
    box(n, (0.6, 13.65, -1.3), (0.6, 0.8, 0.2), YL, False)  # flower in the band
    for k in range(5):  # straw out from under the hat
        a = math.radians(180 + k * 45)
        box(n, (math.cos(a) * 1.5, 12.7, math.sin(a) * 1.5 * 0.8 + 0.2), (0.25, 0.9, 0.25), HY, False, tilt=-math.degrees(math.cos(a)) * 0.5)
    # crow on the right arm
    box(n, (4.0, 10.9, 0), (1.5, 1.0, 0.9), BK, False, shape="Ellipsoid")
    box(n, (3.4, 11.6, 0), (0.75, 0.75, 0.75), BK, False, shape="Ball")
    box(n, (2.9, 11.55, 0), (0.6, 0.25, 0.25), YL, False)
    box(n, (4.9, 11.1, 0), (0.9, 0.25, 0.6), BK, False, tilt=-25)
    # pumpkins + corn stalks
    for x, z, s in ((-3.2, -2.6, 1.6), (3.0, -2.2, 1.3), (-1.4, -3.4, 1.0)):
        box(n, (x, 0.7 + s * 0.4, z), (s * 1.4, s * 0.9, s * 1.3), OR, False, shape="Rounded")
        box(n, (x, 0.7 + s * 0.85, z), (0.3, 0.5, 0.3), c(90, 140, 50), False)
    for x in (-3.5, 3.6):
        box(n, (x, 3.6, 2.6), (0.4, 6.4, 0.4), c(130, 190, 70), False)
        for k in range(3):
            box(n, (x + (0.8 if k % 2 else -0.8), 2.5 + k * 1.5, 2.6), (1.6, 0.3, 0.6), GR2, False, tilt=(30 if k % 2 else -30))
        box(n, (x + 0.35, 4.4, 2.3), (0.6, 1.3, 0.6), YL, False, shape="Ellipsoid")

    # ------------------------------------------------------------------ WoodFence
    n = "WoodFence"  # 12-stud post-and-rail fence segment; rails run edge to edge so segments line up
    for x in (-4.5, -1.5, 1.5, 4.5):
        box(n, (x, 2.3, 0), (0.9, 4.6, 0.9), WD)
        box(n, (x, 4.75, 0), (1.1, 0.4, 1.1), WDL, True)
        box(n, (x, 3.55, -0.5), (0.3, 0.3, 0.15), BK, False)  # nails
        box(n, (x, 1.75, -0.5), (0.3, 0.3, 0.15), BK, False)
    for k, y in enumerate((1.75, 3.55)):
        for j in range(2):  # two planks per rail so the colour varies along it
            box(n, (-3 + j * 6, y, -0.45), (6.0, 0.75, 0.35), WDL if (j + k) % 2 else c(175, 125, 78), True)
    beam(n, (-1.3, 1.2), (1.3, 3.6), 0.4, 0.3, WD2, z=-0.45)  # a cross brace in the middle bay
    for k in range(6):
        x = -5.4 + k * 2.15
        tuft(n, x, 0.3 - 0.5 * (k % 2), 1.0 + 0.3 * (k % 3))
    for x, col in ((-3.0, YL), (2.9, PK), (5.6, PU)):
        box(n, (x, 0.6, -0.8), (0.25, 1.2, 0.25), GR2, False)
        box(n, (x, 1.25, -0.8), (0.55, 0.55, 0.55), col, False, shape="Ball")
