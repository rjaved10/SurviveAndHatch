"""Desert set pieces (dunes + ancient ruins): Obelisk, SandstoneArch, Oasis, NomadTent, CatStatue, GiantRibcage.
build(box, spike, c, rng) -- see tools/stage_props_v3.py. Pivot bottom centre, front = -Z.
"""
import math


def build(box, spike, c, rng):
    SD, SD2 = c(240, 205, 135), c(222, 182, 112)
    SS, SS2, SS3, SS4 = c(225, 160, 95), c(195, 128, 72), c(245, 195, 128), c(172, 108, 60)
    TQ, TQ2, GD, GD2 = c(50, 195, 205), c(30, 150, 170), c(255, 205, 60), c(225, 165, 40)
    BN, BN2, DK = c(242, 234, 212), c(212, 198, 168), c(60, 40, 30)
    WD, WD2, PM, PM2, PM3 = c(150, 100, 58), c(120, 78, 44), c(100, 190, 70), c(60, 150, 55), c(140, 210, 80)
    WT, WT2, RK, RK2 = c(50, 160, 230), c(120, 215, 250), c(190, 150, 105), c(160, 122, 84)
    CL1, CL2, CL3, CL4, TC = c(215, 60, 55), c(250, 210, 120), c(50, 90, 190), c(160, 40, 120), c(205, 112, 70)

    def beam(n, p1, p2, w, d, col, stud=False, z=0.0):
        dx, dy = p2[0] - p1[0], p2[1] - p1[1]
        box(n, ((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, z), (math.hypot(dx, dy), w, d), col, stud,
            tilt=math.degrees(math.atan2(dy, dx)))

    def beam3(n, p1, p2, w, col, stud=False, shape="Block"):
        dx, dy, dz = p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]
        L = math.sqrt(dx * dx + dy * dy + dz * dz)
        t = math.atan2(math.hypot(dx, dz), dy)
        b = math.atan2(dz, -dx) if math.hypot(dx, dz) > 1e-6 else 0
        box(n, ((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, (p1[2] + p2[2]) / 2), (w, L * 1.06, w), col, stud,
            tilt=math.degrees(t), yaw=math.degrees(b), shape=shape)

    def drift(n, x, z, w, d, h=1.0, col=SD):
        box(n, (x, h * 0.25, z), (w, h, d), col, False, shape="Ellipsoid")

    # ------------------------------------------------------------------ Obelisk
    n = "Obelisk"  # tall tapered obelisk on stepped plinth, gold cap, abstract carvings, fallen chunks
    drift(n, 0, 0, 13, 13, 1.4)
    for k, w in enumerate((10, 8.2, 6.6)):
        box(n, (0, 0.6 + k * 1.2, 0), (w, 1.2, w), SS2 if k % 2 == 0 else SS)
    H0, SEG, NSEG = 3.6, 1.6, 12
    for k in range(NSEG):
        w = 3.7 - k * 0.11
        box(n, (0, H0 + SEG * (k + 0.5), 0), (w, SEG + 0.02, w), SS3, k == NSEG - 1)
    topw = 3.7 - (NSEG - 1) * 0.11
    TOP = H0 + SEG * NSEG
    for y, w, col in ((H0 + 0.5, 4.0, TQ), (TOP - 0.6, topw + 0.15, GD)):
        box(n, (0, y, 0), (w + 0.2, 0.5, w + 0.2), col, False)
    spike(n, (0, TOP, 0), 3.4, topw + 0.1, [GD, GD2, GD], tiers=3)
    # front carvings (abstract): sun disc with rays, diamonds, zigzag, dots
    def fz(y):  # front face z at height y
        k = int((y - H0) / SEG)
        return -(3.7 - max(0, min(NSEG - 1, k)) * 0.11) / 2 - 0.08
    box(n, (0, 18.6, fz(18.6) - 0.05), (0.25, 1.5, 1.5), GD, False, shape="Cylinder", yaw=90)
    for i in range(8):
        a = i / 8 * math.tau
        box(n, (math.cos(a) * 1.0, 18.6 + math.sin(a) * 1.0, fz(18.6)), (0.5, 0.25, 0.15), GD2, False, tilt=math.degrees(a))
    for y in (15.2, 8.0):
        box(n, (0, y, fz(y)), (1.4, 1.4, 0.15), TQ, False, tilt=45)
        box(n, (0, y, fz(y) - 0.05), (0.6, 0.6, 0.15), SS4, False, tilt=45)
    for y in (11.4, 12.2):
        for k in range(4):  # zigzag (water)
            box(n, (-0.75 + k * 0.5, y, fz(y)), (0.65, 0.25, 0.15), TQ2, False, tilt=45 if k % 2 else -45)
    for x in (-0.65, 0.65):
        box(n, (x, 5.6, fz(5.6)), (0.15, 0.7, 0.7), GD2, False, shape="Cylinder", yaw=90)
    for s in (-1, 1):  # side faces: a turquoise stripe (follows the taper)
        box(n, (s * 1.62, 12.5, 0), (0.15, 13, 0.5), TQ2, False, tilt=s * 1.9)
    box(n, (1.0, 13.6, fz(13.6) - 0.02), (0.25, 1.4, 0.15), SS4, False, tilt=20)  # crack
    # broken pieces + a toppled small obelisk stub
    box(n, (4.4, 1.0, -3.6), (2.6, 2.0, 2.2), SS3, True, yaw=25, tilt=12)
    box(n, (-4.6, 0.7, -2.6), (1.6, 1.4, 1.8), SS, True, yaw=-20)
    box(n, (5.6, 0.5, 2.6), (1.2, 1.0, 1.2), SS2, True, yaw=40)
    box(n, (-5.0, 1.1, 3.6), (2.2, 2.2, 6.0), SS3, True, yaw=-35, lean=6)
    box(n, (-5.0 + math.sin(math.radians(-35)) * -0.1, 1.1, 3.6), (2.4, 0.4, 0.5), TQ, False, yaw=-35)
    drift(n, -3.6, 5.2, 4, 3, 1.4)
    drift(n, 4.8, -4.6, 3.6, 2.6, 1.2)

    # ------------------------------------------------------------------ SandstoneArch
    n = "SandstoneArch"  # ruined sandstone gateway: two carved pillars, round voussoir arch, gold keystone, fallen blocks
    PX = 8.0
    for s in (-1, 1):
        x = s * PX
        box(n, (x, 0.7, 0), (5.4, 1.4, 6.0), SS2)  # base
        box(n, (x, 1.7, 0), (4.6, 0.6, 5.2), SS)
        for k in range(3):  # three drums
            box(n, (x, 2.0 + 1.5 + k * 3.0, 0), (3.8 - k * 0.1, 3.0, 4.4), SS3 if k % 2 == 0 else c(238, 185, 118))
        box(n, (x, 4.6, -2.25), (1.4, 4.0, 0.15), TQ2, False)  # inlaid front panels
        box(n, (x, 9.0, -2.25), (1.2, 1.2, 0.15), GD, False, tilt=45)
        for y in (6.6, 7.0):
            box(n, (x, y, -2.25), (2.8, 0.25, 0.15), SS4, False)
        box(n, (x, 11.4, 0), (5.0, 0.9, 5.4), SS)  # capital
        box(n, (x, 12.1, 0), (5.6, 0.6, 5.8), SS2, True)
    CY, RM, N = 12.4, PX, 11
    for k in range(N):
        a = math.pi * k / (N - 1)
        key = k == N // 2
        x, y = math.cos(a) * RM, CY + math.sin(a) * RM
        box(n, (x, y, 0), (3.2 if not key else 3.4, 3.4 if not key else 4.2, (4.4 if k % 2 else 4.9) if not key else 5.2),
            GD if key else (SS3 if k % 2 else SS), not key and 3 <= k <= 7, tilt=math.degrees(a) + 90)
    box(n, (0, CY + RM, -2.5), (0.25, 1.8, 1.8), TQ, False, shape="Cylinder", yaw=90)  # sun on the keystone
    box(n, (0, CY + RM + 2.3, 0), (1.2, 0.6, 1.2), GD2, False)
    box(n, (-5.0, 1.2, -3.6), (2.9, 2.4, 3.4), SS3, True, tilt=18, yaw=30)
    box(n, (-3.2, 0.6, -5.6), (1.6, 1.2, 1.6), SS, True, yaw=-20)
    box(n, (4.6, 0.5, 3.6), (1.4, 1.0, 1.4), SS2, True, yaw=40)
    box(n, (-6.2, 9.0, -2.25), (0.25, 2.4, 0.15), SS4, False, tilt=15)  # crack
    for s in (-1, 1):
        drift(n, s * PX, -3.0, 8, 4, 1.8)
        drift(n, s * PX, 3.0, 7, 4, 1.4, SD2)
    drift(n, -4.6, -4.4, 4.5, 3, 1.4)
    for x, z in ((-11.4, -1.6), (11.2, 1.0)):  # little dry shrubs
        for k in range(4):
            box(n, (x + (k - 1.5) * 0.3, 0.7, z), (0.25, 1.4, 0.25), c(150, 130, 80), False, tilt=(k - 1.5) * 25)

    # ------------------------------------------------------------------ Oasis
    n = "Oasis"  # turquoise pool ringed with rocks and grass, three leaning palms with coconuts, reeds, lily pads
    box(n, (0, 0.15, 0), (0.3, 18.5, 18.5), PM2, False, shape="Cylinder", tilt=90)  # grass bank
    box(n, (0, 0.25, 0), (0.3, 14.4, 14.4), WT, False, shape="Cylinder", tilt=90)
    box(n, (0, 0.38, 0), (0.1, 10.4, 10.4), WT2, False, shape="Cylinder", tilt=90)
    for k in range(18):
        a = k / 18 * math.tau + rng.uniform(-0.05, 0.05)
        r = 8.0 + rng.uniform(-0.4, 0.5)
        h = rng.uniform(0.9, 2.0)
        box(n, (math.cos(a) * r, h / 2, math.sin(a) * r), (rng.uniform(1.8, 2.8), h, rng.uniform(1.6, 2.4)),
            [RK, RK2, SS3][k % 3], True, yaw=-math.degrees(a) + rng.uniform(-15, 15))
    for x, z in ((-2.6, -1.4), (2.8, 1.6), (0.4, -3.4)):  # lily pads with flowers
        box(n, (x, 0.45, z), (0.12, 1.8, 1.8), PM, False, shape="Cylinder", tilt=90)
        box(n, (x + 0.2, 0.7, z), (0.5, 0.5, 0.5), c(255, 140, 190), False, shape="Ball")
    for x, z in ((-6.6, -3.0), (6.4, -3.6), (5.0, 5.6)):  # reeds
        for k in range(4):
            box(n, (x + (k - 1.5) * 0.35, 1.5 + (k % 2) * 0.4, z), (0.25, 3.0 + (k % 2) * 0.8, 0.25), PM3 if k % 2 else PM2, False, tilt=(k - 1.5) * 10)
        box(n, (x, 3.2, z), (0.4, 0.9, 0.4), c(130, 90, 50), False)

    def palm(px, pz, yaw, H, bend):
        segs = int(H / 1.8)
        dx, y = 0.0, 0.0
        for k in range(segs):
            t = -k * bend
            d = 1.8
            cx = dx - math.sin(math.radians(t)) * d / 2
            cy = y + math.cos(math.radians(t)) * d / 2
            b = math.radians(yaw)
            w = 1.7 - k * 0.07
            box(n, (px + cx * math.cos(b), cy, pz - cx * math.sin(b)), (w, d * 1.1, w), WD if k % 2 else WD2, False, tilt=t, yaw=yaw)
            dx -= math.sin(math.radians(t)) * d
            y += math.cos(math.radians(t)) * d
        b = math.radians(yaw)
        tx, tz = px + dx * math.cos(b), pz - dx * math.sin(b)
        box(n, (tx, y + 0.1, tz), (1.8, 1.0, 1.8), PM2, False)
        for i in range(8):
            a = i / 8 * math.tau + 0.2
            for j in range(3):
                r = 1.2 + j * 1.75
                box(n, (tx + math.cos(a) * r, y + 0.6 - j * 0.5 - j * j * 0.45, tz + math.sin(a) * r), (2.1, 0.35, 1.5 - j * 0.3),
                    [PM, PM2, PM3][(i + j) % 3], j == 0, tilt=-(8 + j * 22) + (8 if i % 2 else 0), yaw=-math.degrees(a))
        for k in range(3):
            a = k / 3 * math.tau
            box(n, (tx + math.cos(a) * 0.7, y - 0.6, tz + math.sin(a) * 0.7), (0.9, 0.9, 0.9), c(110, 72, 40), False, shape="Ball")
        return tx, y, tz

    palm(-7.6, 6.6, 41, 15, 4.0)      # back-left, leaning over the pool
    palm(8.4, 5.4, 148, 12.5, 4.6)    # back-right
    palm(-9.8, -3.6, -21, 10, 5.0)    # front-left, short
    for x, z in ((9.8, -4.6), (-3.6, 9.6), (3.4, -9.6)):  # grass tufts outside the rocks
        for k in range(3):
            box(n, (x + (k - 1) * 0.3, 0.5, z), (0.3, 1.0, 0.3), PM2, False, tilt=(k - 1) * 25)

    # ------------------------------------------------------------------ NomadTent
    n = "NomadTent"  # striped nomad tent, open front: rug, cushions, low table, pots, crates, hanging lantern
    HX, HZ, RY, EY = 8.0, 5.5, 10.0, 6.5
    ang = math.degrees(math.atan2(RY - EY, HZ))
    slope = math.hypot(RY - EY, HZ) + 0.6
    for i in range(5):
        x = -HX + 1.6 + i * 3.2
        for s in (-1, 1):
            box(n, (x, (RY + EY) / 2 - 0.15, s * HZ / 2), (3.25, 0.35, slope), CL1 if i % 2 == 0 else CL2, False, lean=s * ang)
    box(n, (0, RY + 0.15, 0), (HX * 2 + 0.8, 0.55, 0.55), WD2, False, shape="Cylinder")  # ridge pole
    for s in (-1, 1):
        box(n, (s * (HX + 0.5), RY + 0.15, 0), (0.8, 0.8, 0.8), GD, False, shape="Ball")
        box(n, (s * HX, RY / 2, 0), (0.55, RY, 0.55), WD)  # ridge poles
        box(n, (s * HX, EY / 2, -HZ), (0.5, EY, 0.5), WD)  # front corner poles
        box(n, (s * HX, EY / 2, HZ), (0.5, EY, 0.5), WD)
        box(n, (s * HX * 0.33, EY / 2, -HZ), (0.45, EY, 0.45), WD2)  # front middle poles
        # side walls (with stepped gable)
        box(n, (s * HX, EY / 2, 1.2), (0.3, EY, HZ * 2 - 2.4), CL3, False)
        for k in range(3):
            w = HZ * 2 * (1 - (k + 0.5) / 3.2)
            box(n, (s * HX, EY + 0.6 + k * 1.15, 0), (0.3, 1.2, w), CL3 if k % 2 else CL4, False)
        box(n, (s * HX, EY - 0.4, -HZ + 1.2), (0.9, 0.9, 2.4), CL2, False, shape="Cylinder", yaw=90)  # rolled side flap
        # guy ropes + stakes (front and back)
        for zs in (-1, 1):
            beam3(n, (s * (HX + 0.2), EY, zs * (HZ + 0.1)), (s * (HX + 2.6), 0.4, zs * (HZ + 3.0)), 0.22, c(220, 200, 160))
            box(n, (s * (HX + 2.6), 0.4, zs * (HZ + 3.0)), (0.35, 0.8, 0.35), WD2, False)
    box(n, (0, EY / 2, HZ), (HX * 2, EY, 0.3), CL3, False)  # back wall
    for y in (1.2, 4.6):
        box(n, (0, y, HZ - 0.2), (HX * 2, 0.5, 0.15), CL2, False)
    box(n, (0, EY - 0.15, -HZ - 0.3), (HX * 2 + 0.4, 1.0, 1.0), CL2, False, shape="Cylinder")  # rolled front flap
    for k in range(9):  # scalloped valance + tassels
        x = -HX + k * 2.0
        box(n, (x, EY - 1.0, -HZ - 0.55), (1.0, 1.0, 0.2), CL4 if k % 2 else CL1, False, tilt=45)
        box(n, (x, EY - 1.9, -HZ - 0.55), (0.3, 0.6, 0.3), GD, False)
    # the rug + furniture
    box(n, (0, 0.08, -0.6), (13, 0.16, 8.6), CL1, False)
    box(n, (0, 0.18, -0.6), (11.6, 0.1, 7.2), CL3, False)
    box(n, (0, 0.24, -0.6), (3.2, 0.1, 3.2), GD, False, yaw=45)
    for x, col in ((-4.8, CL4), (-2.0, CL2), (1.6, TQ), (4.6, CL1)):  # cushions along the back
        box(n, (x, 0.9, 3.8), (2.6, 1.4, 1.6), col, False, shape="Rounded")
        box(n, (x, 1.7, 4.8), (2.4, 2.0, 0.9), col, False, shape="Rounded")
    box(n, (0, 0.9, -0.2), (3.6, 0.4, 2.4), WD, True)  # low table
    for x in (-1.5, 1.5):
        for z in (-1.0, 0.6):
            box(n, (x, 0.45, z - 0.0), (0.4, 0.8, 0.4), WD2, False)
    box(n, (-0.5, 1.6, -0.2), (1.0, 1.0, 1.0), GD, False, shape="Ball")  # teapot
    box(n, (-0.5, 2.15, -0.2), (0.3, 0.4, 0.3), GD2, False)
    box(n, (-1.15, 1.7, -0.2), (0.6, 0.25, 0.25), GD2, False, tilt=30)
    for x in (0.6, 1.2):
        box(n, (x, 1.3, -0.4), (0.5, 0.45, 0.45), TQ, False, shape="Cylinder", tilt=90)
    # clay pots + crates outside the front right
    for x, z, s in ((9.6, -7.0, 1.4), (11.0, -5.6, 1.0), (10.6, -8.4, 0.8)):
        box(n, (x, 1.0 * s, z), (2.0 * s, 2.0 * s, 2.0 * s), TC, False, shape="Ball")
        box(n, (x, 2.0 * s, z), (0.5 * s, 1.1 * s, 1.1 * s), c(180, 95, 60), False, shape="Cylinder", tilt=90)
        box(n, (x, 1.1 * s, z - 0.95 * s), (1.0 * s, 0.25, 0.15), CL2, False)
    for x, z, y in ((-10.4, -7.2, 0.9), (-10.0, -7.4, 2.7)):
        box(n, (x, y, z), (2.2, 1.8, 2.0), WD, True)
        box(n, (x, y, z - 1.02), (2.2, 0.3, 0.1), WD2, False)
    for k in range(5):  # oranges in the top crate
        box(n, (-10.8 + (k % 3) * 0.6, 3.75, -7.6 + (k // 3) * 0.6), (0.6, 0.6, 0.6), c(255, 150, 40), False, shape="Ball")
    # hanging lantern at the entrance
    LX = -HX * 0.33
    box(n, (LX, EY - 1.25, -HZ - 0.3), (0.25, 1.4, 0.25), DK, False)
    box(n, (LX, EY - 2.3, -HZ - 0.3), (1.2, 0.3, 1.2), GD2, False)
    box(n, (LX, EY - 3.0, -HZ - 0.3), (0.9, 1.2, 0.9), c(255, 200, 90), False)  # glow
    for dx in (-0.5, 0.5):
        for dz in (-0.5, 0.5):
            box(n, (LX + dx, EY - 3.0, -HZ - 0.3 + dz), (0.22, 1.3, 0.22), GD2, False)
    box(n, (LX, EY - 3.75, -HZ - 0.3), (1.2, 0.3, 1.2), GD2, False)
    box(n, (LX, EY - 4.05, -HZ - 0.3), (0.45, 0.45, 0.45), GD, False, shape="Ball")
    drift(n, -9.0, 6.0, 5, 3, 1.2)
    drift(n, 9.4, 6.4, 4, 3, 1.0, SD2)

    # ------------------------------------------------------------------ CatStatue
    n = "CatStatue"  # big sandstone cat lying sphinx-style on a plinth: gold collar, turquoise eyes, tail wrapped round
    CT, CT2 = SS3, c(232, 178, 112)
    box(n, (0, 0.4, 0), (13, 0.8, 21), SS2)
    box(n, (0, 1.8, 0), (12, 2.0, 20), SS, True)
    box(n, (0, 1.9, -10.05), (10.6, 0.5, 0.2), TQ, False)  # inlay band on the front
    for x in (-4.2, 4.2):
        box(n, (x, 1.9, -10.1), (0.9, 0.9, 0.2), GD, False, tilt=45)
    B = 2.8  # plinth top
    box(n, (0, B + 2.7, 2.8), (7.6, 5.4, 12), CT, True, shape="Rounded")  # body
    for s in (-1, 1):
        box(n, (s * 3.5, B + 2.4, 5.4), (3.0, 4.6, 5.8), CT2, True, shape="Rounded")  # haunches
        box(n, (s * 3.9, B + 0.7, 1.6), (2.0, 1.4, 3.6), CT, True, shape="Rounded")  # hind paws
        box(n, (s * 1.9, B + 2.2, -4.6), (2.2, 4.4, 2.4), CT2, True, shape="Rounded")  # upper front legs
        box(n, (s * 1.9, B + 0.85, -7.0), (2.1, 1.7, 5.0), CT, True, shape="Rounded")  # forearms
        box(n, (s * 1.9, B + 0.8, -9.0), (2.5, 1.6, 1.9), CT2, True, shape="Rounded")  # paws
        for k in (-0.6, 0, 0.6):
            box(n, (s * 1.9 + k, B + 0.45, -9.95), (0.25, 0.7, 0.15), SS4, False)  # toe lines
    box(n, (0, B + 3.6, -2.4), (6.4, 7.2, 4.8), CT, True, shape="Rounded")  # chest
    box(n, (0, B + 7.2, -3.0), (5.8, 0.8, 4.6), GD, False, shape="Rounded")  # collar
    for x in (-1.6, 0, 1.6):
        box(n, (x, B + 7.2, -5.35), (0.6, 0.6, 0.25), TQ, False, tilt=45)
    box(n, (0, B + 6.0, -5.0), (0.3, 1.6, 1.6), GD, False, shape="Cylinder", yaw=90)  # pendant
    box(n, (0, B + 6.0, -5.2), (0.2, 0.8, 0.8), TQ, False, shape="Cylinder", yaw=90)
    HY_ = B + 9.6
    box(n, (0, HY_, -3.4), (5.6, 4.6, 4.6), CT, True, shape="Rounded")  # head
    box(n, (0, HY_ - 1.0, -3.8), (6.2, 2.8, 3.6), CT2, False, shape="Ellipsoid")  # cheeks
    box(n, (0, HY_ - 1.2, -5.6), (2.6, 1.6, 1.6), CT, False, shape="Rounded")  # muzzle
    box(n, (0, HY_ - 0.5, -6.35), (0.9, 0.55, 0.4), SS4, False)  # nose
    box(n, (0, HY_ - 1.4, -6.45), (0.25, 0.7, 0.15), SS4, False)
    for s in (-1, 1):
        box(n, (s * 0.5, HY_ - 1.8, -6.42), (0.9, 0.25, 0.15), SS4, False, tilt=s * 15)
        box(n, (s * 1.3, HY_ + 0.5, -5.72), (1.3, 0.8, 0.3), TQ, False)  # eyes
        box(n, (s * 1.3, HY_ + 0.5, -5.9), (0.3, 0.75, 0.15), DK, False)
        for k in range(2):  # whisker grooves
            box(n, (s * 2.2, HY_ - 1.1 - k * 0.45, -5.3), (1.4, 0.2, 0.15), SS4, False, tilt=s * (8 - k * 16))
    for s, layers in ((-1, 3), (1, 4)):  # flat triangular ears (one chipped off at the tip)
        for k in range(layers):
            w = 2.6 - k * 0.62
            off = k * 0.75
            box(n, (s * (1.75 + off * 0.25), HY_ + 2.2 + off, -3.2), (w, 0.8, 1.3), CT if k % 2 == 0 else CT2, k == 0, tilt=-s * 14)
            if k < 3:
                box(n, (s * (1.75 + off * 0.25), HY_ + 2.25 + off, -3.88), (max(w - 1.0, 0.4), 0.8, 0.2), c(205, 140, 90), False, tilt=-s * 14)
    # tail: from the rump round the right side to the front
    pts = [(2.2, B + 1.0, 8.6), (4.4, B + 0.8, 8.2), (5.6, B + 0.7, 5.6), (5.8, B + 0.7, 2.0), (5.5, B + 0.7, -1.4), (4.6, B + 1.2, -3.2)]
    for k in range(len(pts) - 1):
        beam3(n, pts[k], pts[k + 1], 1.4 - k * 0.08, CT2 if k % 2 else CT, False, "Rounded")
    box(n, (-2.2, B + 4.6, -4.82), (0.25, 2.2, 0.2), SS4, False, tilt=15)  # crack on the chest
    for s in (-1, 1):
        drift(n, s * 6.4, 6.0, 4, 8, 2.2)
        drift(n, s * 6.6, -8.0, 3.6, 3.6, 1.4, SD2)
    box(n, (-7.2, 0.6, -10.2), (1.6, 1.2, 1.4), SS, True, yaw=30)
    box(n, (7.4, 0.5, -9.6), (1.2, 1.0, 1.2), SS2, True, yaw=-20)

    # ------------------------------------------------------------------ GiantRibcage
    n = "GiantRibcage"  # half-buried skeleton of a huge beast: arched spine, ribs into the sand, horned skull
    SP = [(-8.6, 4.0), (-6.5, 7.6), (-4, 9.6), (-1, 10.4), (2, 10.0), (5, 8.6), (7.5, 6.0), (9.2, 3.4), (10.6, 1.0)]

    def spine_y(x):
        for (x0, y0), (x1, y1) in zip(SP, SP[1:]):
            if x0 <= x <= x1:
                t = (x - x0) / (x1 - x0)
                return y0 + (y1 - y0) * t
        return SP[-1][1]
    for k in range(15):  # vertebrae + spikes
        x = -8.0 + k * 1.33
        y = spine_y(x)
        sz = 1.7 if 2 <= k <= 10 else 1.2
        box(n, (x, y, 0), (1.15, sz, sz + 0.2), BN if k % 2 else BN2, False, shape="Rounded")
        if 2 <= k <= 11:
            spike(n, (x, y + sz * 0.4, 0), 1.6 - abs(k - 6) * 0.08, 0.7, [BN2, BN], tilt=10, tiers=2)
    for i, x in enumerate((-5.0, -2.8, -0.6, 1.6, 3.8, 5.8)):  # ribs
        ys = spine_y(x) - 0.4
        Wd = (5.4, 6.4, 6.9, 6.8, 6.1, 5.0)[i]
        for s in (-1, 1):
            th = [0, 25, 52, 78, 98, 116]
            P = [(x + j * 0.25, 2.2 + (ys - 2.2) * math.cos(math.radians(t)), s * Wd * math.sin(math.radians(t))) for j, t in enumerate(th)]
            for j in range(len(P) - 1):
                beam3(n, P[j], P[j + 1], 1.0 - j * 0.08, BN if (j + i) % 2 else BN2)
    # skull resting at the neck end, facing -X
    SX = -8.8
    box(n, (SX, 2.3, 0), (4.4, 4.2, 4.6), BN, True, shape="Rounded")  # cranium
    box(n, (SX - 3.0, 1.5, 0), (3.6, 2.6, 3.0), BN2, False, shape="Rounded")  # snout
    for s in (-1, 1):
        box(n, (SX - 1.1, 2.9, s * 2.25), (1.6, 1.4, 0.3), DK, False)  # eye sockets
        box(n, (SX - 4.75, 1.8, s * 0.6), (0.3, 0.6, 0.6), DK, False)  # nostrils
        pts = [(SX + 0.2, 3.9, s * 2.0), (SX + 0.4, 4.8, s * 3.9), (SX - 0.1, 6.0, s * 5.4), (SX - 1.2, 7.2, s * 6.0), (SX - 2.6, 7.8, s * 5.6)]
        for j in range(len(pts) - 1):  # big curved horns
            beam3(n, pts[j], pts[j + 1], 1.5 - j * 0.25, c(225, 210, 175) if j % 2 else c(200, 185, 150), False, "Rounded")
    for k in range(4):  # teeth
        box(n, (SX - 1.8 - k * 0.65, 0.4, -1.3), (0.4, 0.7, 0.4), BN, False)
    drift(n, SX - 0.4, 2.0, 5.5, 3.4, 1.4)
    for s in (-1, 1):  # long drifts where the ribs go into the sand
        drift(n, 0.6, s * 6.4, 15, 4.2, 1.0)
    # a big leg bone + a few small bones on the sand
    box(n, (2.0, 0.5, -6.0), (6.0, 0.9, 0.9), BN2, False, shape="Cylinder", yaw=15)
    for dx in (-3.0, 3.0):
        box(n, (2.0 + dx * math.cos(math.radians(15)), 0.7, -6.0 - dx * -math.sin(math.radians(15)) * -1), (1.4, 1.4, 1.4), BN, False, shape="Ball")
    for k in range(4):
        box(n, (rng.uniform(-7, 9), 0.25, rng.uniform(-8, -5) if k % 2 else rng.uniform(5, 8)), (rng.uniform(1.2, 2.0), 0.4, 0.5), BN, False, yaw=rng.uniform(0, 180))
    drift(n, 10.0, 0, 3.6, 4, 1.6)
    drift(n, -1, 0, 9, 4, 1.0, SD2)
