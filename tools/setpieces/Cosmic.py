"""Cosmic set pieces: alien planet / space.
CrashedUFO, SatelliteDish, Rocket, Rover, Monolith, RingedPlanet."""
import math


def build(box, spike, c, rng):
    DIRT, DIRT2, ROCK, ROCK2 = c(120, 82, 150), c(96, 64, 124), c(84, 70, 118), c(66, 56, 96)
    MT, MT2, DMT, WH = c(196, 202, 216), c(150, 156, 174), c(70, 74, 92), c(236, 238, 244)
    GLASS, HI = c(90, 220, 255), c(220, 250, 255)
    GRN, MAG, YEL, ORG, RED = c(120, 255, 130), c(255, 90, 220), c(255, 230, 90), c(255, 140, 50), c(220, 60, 60)
    BLU, BLU2, GOLD = c(40, 70, 160), c(90, 140, 230), c(236, 184, 64)
    OB, OB2, RUNE = c(32, 26, 48), c(58, 48, 86), c(90, 255, 205)
    CONC, CONC2 = c(170, 168, 186), c(132, 130, 150)

    def seg(n, p0, p1, w, col, stud=False, d=None):
        """a bar from p0 to p1 (long axis = local Y)"""
        dx, dy, dz = p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]
        L = math.sqrt(dx * dx + dy * dy + dz * dz)
        a = math.atan2(-dx, math.hypot(dy, dz))
        l = math.atan2(dz, dy)
        box(n, ((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2), (w, L, d or w), col, stud,
            tilt=math.degrees(a), lean=math.degrees(l))

    # ------------------------------------------------------------------
    n = "CrashedUFO"  # flying saucer nosed into the dirt, tilted towards the viewer, glowing dome + rim lights
    ROLL = -32.0
    cr, sr = math.cos(math.radians(ROLL)), math.sin(math.radians(ROLL))
    O = (0.0, 4.4, 1.0)

    def up(x, y, z):
        return (O[0] + x, O[1] + y * cr - z * sr, O[2] + y * sr + z * cr)

    def disc(y, d, h, col):
        box(n, up(0, y, 0), (h, d, d), col, False, shape="Cylinder", tilt=90, lean=ROLL)

    box(n, (0, 0.6, 4.5), (13, 1.2, 8), DIRT2)  # dirt heaped under the raised back
    box(n, (0, 1.6, 5.0), (8, 1.0, 5), DIRT)
    for sx in (-1, 1):  # bent landing legs propping the back up
        top = up(sx * 4.0, -1.0, 5.5)
        knee = (sx * 5.2, 3.2, top[2] + 1.6)
        seg(n, top, knee, 0.8, DMT)
        seg(n, knee, (sx * 5.6, 0.6, top[2] + 2.4), 0.8, DMT)
        box(n, (sx * 5.6, 0.4, top[2] + 2.4), (2.0, 0.8, 2.0), MT2, False)
    disc(-1.6, 7, 0.4, GRN)  # underside glow ring
    disc(-1.1, 11, 1.0, DMT)
    disc(-0.4, 15, 1.0, MT2)
    disc(0.3, 20, 1.0, MT)
    disc(0.3, 20.5, 0.45, DMT)  # rim seam
    disc(1.2, 15, 1.0, MT)
    disc(2.0, 11, 0.8, MT2)
    box(n, up(0, 2.4, 0), (8, 9, 8), GLASS, False, shape="Ellipsoid", lean=ROLL)  # dome
    box(n, up(-1.5, 5.4, -1.4), (1.8, 1.0, 1.2), HI, False, shape="Ellipsoid", lean=ROLL)  # glint
    for i in range(12):
        a = i / 12 * math.tau
        box(n, up(math.cos(a) * 10.0, 0.3, math.sin(a) * 10.0), (1.6, 1.6, 1.6), [GRN, MAG, YEL][i % 3], False, shape="Ball")
    for i in range(6):  # vents on the upper deck
        a = i / 6 * math.tau + 0.26
        box(n, up(math.cos(a) * 6.4, 1.75, math.sin(a) * 6.4), (1.4, 0.4, 0.7), DMT, False, yaw=-math.degrees(a), lean=ROLL)
    # bent antenna on top-back
    p0, p1, p2 = up(3.6, 2.2, 3.6), up(4.0, 4.6, 4.0), up(5.6, 5.4, 3.4)
    seg(n, p0, p1, 0.4, MT2)
    seg(n, p1, p2, 0.4, MT2)
    box(n, p2, (0.9, 0.9, 0.9), MAG, False, shape="Ball")
    # torn hull panel + sparking gash
    box(n, up(6.5, 0.9, -4.4), (2.6, 0.5, 1.6), DMT, False, yaw=-35, lean=ROLL)
    box(n, up(6.6, 1.0, -4.5), (1.8, 0.3, 0.8), ORG, False, yaw=-35, lean=ROLL)
    box(n, (7.4, 0.5, -8.4), (3.4, 0.4, 2.2), MT2, False, tilt=14, yaw=30)  # panel that fell off
    # crater berm pushed up in front of the buried edge
    for k in range(9):
        a = math.pi + (k / 8) * math.pi
        r = 10.0 + rng.uniform(-0.4, 0.4)
        box(n, (math.cos(a) * r, 0.9, math.sin(a) * r * 0.9 - 1.2), (rng.uniform(2.8, 3.8), rng.uniform(1.4, 2.4), rng.uniform(2.2, 3)), [DIRT, DIRT2, ROCK][k % 3], True, yaw=-math.degrees(a) + rng.uniform(-15, 15), tilt=rng.uniform(-10, 10))
    box(n, (0, 0.5, -8.8), (10, 1.0, 3), DIRT)
    for k in range(5):
        box(n, (rng.uniform(-8, 8), 0.4, rng.uniform(-11, -10)), (1.2, 0.8, 1.2), [ROCK, ROCK2][k % 2], True, yaw=rng.uniform(0, 90))
    for k in range(4):  # skid furrow behind (where it came in)
        box(n, (0, 0.5, 8.2 + k * 1.2), (5 - k * 0.8, 1.0 - k * 0.15, 1.3), DIRT2 if k % 2 else DIRT, True)

    # ------------------------------------------------------------------
    n = "SatelliteDish"  # big radio dish on a turret, aimed up and out, glowing receiver
    box(n, (0, 0.6, 0), (13, 1.2, 13), CONC)
    for i in range(8):  # light strip round the base
        a = i / 8 * math.tau + math.pi / 8
        box(n, (math.cos(a) * 6.2, 1.25, math.sin(a) * 6.2), (0.8, 0.2, 0.8), GRN, False)
    box(n, (0, 1.6, 0), (0.8, 9, 9), CONC2, True, shape="Cylinder", tilt=90)
    box(n, (0, 3.5, 0), (3, 6, 6), MT2, False, shape="Cylinder", tilt=90)
    box(n, (0, 6.4, 0), (5.2, 2.8, 5.2), MT)
    for x in (-3.0, 3.0):
        box(n, (x, 9.6, 0), (1.0, 5.2, 2.0), MT2)  # yoke arms
    C = (0.0, 12.0, 0.0)
    box(n, C, (7.0, 1.4, 1.4), DMT, False, shape="Cylinder")  # elevation axle
    EL = 40.0
    ax = (0.0, math.sin(math.radians(EL)), -math.cos(math.radians(EL)))
    vv = (0.0, math.cos(math.radians(EL)), math.sin(math.radians(EL)))

    def onax(off, u=0.0, v=0.0):
        return (C[0] + u, C[1] + ax[1] * off + vv[1] * v, C[2] + ax[2] * off + vv[2] * v)

    for off, d, h, col in ((0.0, 3.6, 1.4, MT2), (0.9, 8, 0.7, MT), (1.6, 12, 0.7, WH), (2.3, 16, 0.6, WH),
                           (2.62, 12.4, 0.1, c(214, 218, 228)), (2.66, 8.6, 0.1, c(192, 198, 212)), (2.7, 4.6, 0.1, c(168, 174, 192))):
        box(n, onax(off), (h, d, d), col, False, shape="Cylinder", tilt=EL, yaw=90)
    F = onax(8.0)
    for th in (45, 135, 225, 315):
        t = math.radians(th)
        seg(n, onax(2.5, math.cos(t) * 7.2, math.sin(t) * 7.2), F, 0.4, MT2)
    box(n, onax(8.4), (1.8, 1.6, 1.6), DMT, False, shape="Cylinder", tilt=EL, yaw=90)  # receiver
    box(n, onax(9.4), (1.2, 1.2, 1.2), RUNE, False, shape="Ball")
    for k, a in enumerate((0.0, 2.1, 4.2)):  # rim warning lights
        box(n, onax(2.5, math.cos(a) * 8.0, math.sin(a) * 8.0), (0.7, 0.7, 0.7), RED, False, shape="Ball")
    box(n, (0, 4.6, -3.05), (1.4, 2.2, 0.3), c(60, 70, 100), False)  # hatch
    box(n, (0, 5.0, -3.2), (0.6, 0.4, 0.2), GRN, False)
    box(n, (4.6, 2.4, -4.0), (2.4, 2.4, 1.8), MT2)  # equipment box
    box(n, (4.6, 2.6, -4.95), (1.6, 0.6, 0.2), RUNE, False)
    seg(n, (4.6, 1.3, -3.0), (2.0, 2.0, -1.8), 0.4, DMT)

    # ------------------------------------------------------------------
    n = "Rocket"  # cartoon rocket on a launch pad with a lattice service tower
    box(n, (0, 0.6, 0), (19, 1.2, 15), CONC)
    box(n, (-1.6, 1.6, 0), (11, 0.8, 11), CONC2)
    box(n, (-1.6, 2.05, 0), (0.1, 8.4, 8.4), c(60, 58, 70), False, shape="Cylinder", tilt=90)  # scorch
    for i in range(6):  # hazard stripes on the pad front edge
        box(n, (-7.5 + i * 3, 1.25, -7.55), (1.5, 0.2, 0.2), YEL if i % 2 == 0 else DMT, False)
    rx = -1.6
    for k, d in enumerate((3.6, 3.0, 2.4)):  # engine bell
        box(n, (rx, 2.4 + k * 0.7, 0), (0.75, d, d), DMT, False, shape="Cylinder", tilt=90)
    box(n, (rx, 2.35, 0), (0.3, 2.6, 2.6), ORG, False, shape="Cylinder", tilt=90)  # engine glow
    body = (WH, WH, RED, WH, WH, WH, RED)
    for k, col in enumerate(body):
        box(n, (rx, 4.6 + k * 2.6 + 1.3, 0), (2.6, 5.4, 5.4), col, False, shape="Cylinder", tilt=90)
    ttop = 4.6 + len(body) * 2.6  # 22.8
    for k, d in enumerate((4.8, 4.0, 3.1, 2.2, 1.3)):
        box(n, (rx, ttop + 0.6 + k * 1.2, 0), (1.25, d, d), RED if k % 2 == 0 else WH, False, shape="Cylinder", tilt=90)
    box(n, (rx, ttop + 6.4, 0), (1.0, 1.0, 1.0), RED, False, shape="Ball")
    for y in (15.4, 19.0):  # portholes
        box(n, (rx, y, -2.7), (0.4, 2.0, 2.0), DMT, False, shape="Cylinder", yaw=90)
        box(n, (rx, y, -2.92), (0.3, 1.4, 1.4), GLASS, False, shape="Cylinder", yaw=90)
    for i in range(4):  # fins
        a = math.radians(45 + i * 90)
        yw = -math.degrees(a)
        box(n, (rx + math.cos(a) * 3.6, 6.2, math.sin(a) * 3.6), (2.4, 5.2, 0.6), RED, False, yaw=yw)
        box(n, (rx + math.cos(a) * 5.0, 4.4, math.sin(a) * 5.0), (1.6, 3.4, 0.6), RED, False, yaw=yw, tilt=0)
        box(n, (rx + math.cos(a) * 5.0, 2.55, math.sin(a) * 5.0), (1.0, 0.5, 1.0), DMT, False, yaw=yw)  # foot
    # service tower
    tx, H = 6.6, 26.0
    for sx in (-1, 1):
        for sz in (-1, 1):
            box(n, (tx + sx * 1.5, 1.2 + H / 2, sz * 1.5), (0.55, H, 0.55), ORG, False)
    for k in range(9):
        y = 2.0 + k * 3.0
        for s in (-1, 1):
            box(n, (tx, y, s * 1.5), (3.4, 0.35, 0.35), ORG, False)
            box(n, (tx + s * 1.5, y, 0), (0.35, 0.35, 3.4), ORG, False)
        if k < 8:
            seg(n, (tx - 1.5, y, -1.5), (tx + 1.5, y + 3.0, -1.5), 0.3, c(220, 110, 40))
            seg(n, (tx + 1.5, y, 1.5), (tx - 1.5, y + 3.0, 1.5), 0.3, c(220, 110, 40))
    box(n, (tx, 1.2 + H + 0.3, 0), (4, 0.6, 4), DMT)
    box(n, (tx, 1.2 + H + 1.2, 0), (0.4, 1.4, 0.4), MT2, False)
    box(n, (tx, 1.2 + H + 2.1, 0), (0.9, 0.9, 0.9), RED, False, shape="Ball")  # beacon
    for y in (11.0, 20.0):  # access arms
        box(n, ((tx - 1.5 + rx + 2.7) / 2, y, 0), (tx - 1.5 - rx - 2.7, 0.6, 1.4), DMT)
        box(n, (rx + 3.0, y, 0), (0.8, 1.6, 1.8), MT2, False)
    box(n, (-7.6, 2.2, 4.6), (2.0, 2.0, 2.0), MT, False, shape="Cylinder", tilt=90)  # fuel tanks
    box(n, (-7.6, 4.6, 4.6), (2.8, 2.0, 2.0), WH, False, shape="Cylinder", tilt=90)
    box(n, (-5.4, 2.4, 4.6), (4.4, 2.0, 2.0), WH, False, shape="Cylinder", tilt=90)
    seg(n, (-5.4, 4.6, 4.6), (rx - 1.8, 6.0, 1.8), 0.5, DMT)
    box(n, (-5.4, 2.0, -5.2), (1.2, 1.6, 1.2), MT2)  # steam vent
    box(n, (-5.4, 2.9, -5.2), (0.8, 0.4, 0.8), DMT, False)

    # ------------------------------------------------------------------
    n = "Rover"  # six-wheeled planetary rover, side-on: rocker-bogie legs, solar deck, camera mast, dish, drill arm
    box(n, (0, 0.3, 0), (17, 0.6, 11), DIRT)
    for z in (-3.6, 3.6):  # tracks
        box(n, (6.5, 0.62, z), (4, 0.06, 1.4), DIRT2, False)
    for k in range(5):
        box(n, (rng.uniform(-7.5, 7.5), 0.9, rng.uniform(-5, -4.2)), (rng.uniform(0.8, 1.4), 0.7, 0.9), [ROCK, ROCK2][k % 2], True, yaw=rng.uniform(0, 90))
    WY = 2.1
    for wx in (-4.8, 0, 4.8):
        for z in (-3.6, 3.6):
            box(n, (wx, WY, z), (1.5, 3.0, 3.0), DMT, False, shape="Cylinder", yaw=90)
            box(n, (wx, WY, z),(1.2, 3.2, 3.2), c(50, 52, 64), False, shape="Cylinder", yaw=90)
            box(n, (wx, WY, z + math.copysign(0.8, z)), (0.3, 1.4, 1.4), GOLD, False, shape="Cylinder", yaw=90)
    for z in (-3.6, 3.6):  # rocker-bogie links
        zz = z * 0.86
        seg(n, (-4.8, WY, zz), (-2.4, 4.0, zz), 0.55, MT2)
        seg(n, (0, WY, zz), (-2.4, 4.0, zz), 0.55, MT2)
        seg(n, (-2.4, 4.0, zz), (1.6, 4.4, zz), 0.55, MT2)
        seg(n, (4.8, WY, zz), (1.6, 4.4, zz), 0.55, MT2)
        box(n, (1.6, 4.4, zz), (0.9, 0.9, 0.9), DMT, False, shape="Ball")
    box(n, (0, 4.2, 0), (9, 0.8, 4.4), DMT)
    box(n, (0, 5.6, 0), (10, 2.4, 5.4), WH)
    box(n, (0, 5.4, -2.75), (9.4, 1.5, 0.2), GOLD, False)
    box(n, (0, 5.4, 2.75), (9.4, 1.5, 0.2), GOLD, False)
    box(n, (0.6, 7.0, 0), (12, 0.4, 7.4), BLU, False)  # solar deck
    for x in (-3, 0, 3):
        box(n, (x + 0.6, 7.24, 0), (0.3, 0.12, 7.2), BLU2, False)
    for z in (-1.9, 1.9):
        box(n, (0.6, 7.24, z), (11.8, 0.12, 0.3), BLU2, False)
    box(n, (-3.8, 9.6, -1.6), (0.7, 5, 0.7), MT, False)  # camera mast
    box(n, (-3.8, 12.6, -1.6), (2.6, 1.4, 1.6), WH)
    for x in (-4.4, -3.2):
        box(n, (x, 12.6, -2.45), (0.3, 0.75, 0.75), DMT, False, shape="Cylinder", yaw=90)
        box(n, (x, 12.6, -2.6), (0.15, 0.5, 0.5), GLASS, False, shape="Cylinder", yaw=90)
    box(n, (3.6, 7.8, 1.6), (0.5, 1.4, 0.5), MT2, False)  # high-gain dish
    box(n, (3.6, 8.9, 1.4), (0.35, 2.8, 2.8), WH, False, shape="Cylinder", tilt=55, yaw=60)
    box(n, (5.2, 9.0, 2.4), (0.25, 4, 0.25), MT2, False)  # whip antenna
    box(n, (5.2, 11.1, 2.4), (0.5, 0.5, 0.5), RED, False, shape="Ball")
    # drill arm at the front
    seg(n, (-5.0, 5.0, -1.6), (-7.0, 6.2, -2.4), 0.6, MT2)
    seg(n, (-7.0, 6.2, -2.4), (-7.6, 3.6, -2.6), 0.6, MT2)
    box(n, (-7.0, 6.2, -2.4), (0.9, 0.9, 0.9), DMT, False, shape="Ball")
    box(n, (-7.6, 3.4, -2.6), (1.4, 1.0, 1.4), WH)
    spike(n, (-7.6, 2.9, -2.6), 2.0, 0.8, [MT, DMT], tilt=180, tiers=2)

    # ------------------------------------------------------------------
    n = "Monolith"  # tall black alien slab on stepped base, glowing glyphs (abstract shapes, no text), standing-stone ring
    box(n, (0, 0.1, 0), (0.2, 17, 17), OB2, False, shape="Cylinder", tilt=90)
    box(n, (0, 0.18, 0), (0.2, 15.6, 15.6), RUNE, False, shape="Cylinder", tilt=90)
    box(n, (0, 0.26, 0), (0.2, 14.4, 14.4), OB2, False, shape="Cylinder", tilt=90)
    for k, (w, d) in enumerate(((12, 8.4), (9.6, 6.6), (7.6, 5.0))):
        box(n, (0, 0.5 + k, 0), (w, 1, d), ROCK if k % 2 == 0 else ROCK2)
    box(n, (0, 12.0, 0), (6, 18, 2.4), OB)
    for s in (-1, 1):
        box(n, (s * 3.05, 12.0, 0), (0.4, 18, 2.6), OB2, False)
    box(n, (0, 21.15, 0), (6.4, 0.3, 2.8), RUNE, False)  # glowing top edge
    fz = -1.25

    def glow(x, y, w, h, t=0.0):
        box(n, (x, y, fz), (w, h, 0.15), RUNE, False, tilt=t)

    box(n, (0, 18.2, fz), (0.15, 2.8, 2.8), RUNE, False, shape="Cylinder", yaw=90)  # ring glyph (abstract, no letters)
    box(n, (0, 18.2, fz - 0.05), (0.15, 2.0, 2.0), OB, False, shape="Cylinder", yaw=90)
    box(n, (0, 18.2, fz - 0.1), (0.15, 0.8, 0.8), RUNE, False, shape="Cylinder", yaw=90)
    for x in (-1.6, 1.6):
        glow(x, 18.2, 0.5, 0.5)
    glow(-1.0, 15.6, 2.4, 0.4)
    glow(1.0, 14.8, 2.4, 0.4)
    glow(0, 12.6, 1.3, 1.3, 45)  # diamond
    glow(0, 12.6, 0.6, 0.6, 45)
    box(n, (0, 12.6, fz - 0.05), (0.75, 0.75, 0.15), OB, False, tilt=45)
    for y in (9.2, 10.2):  # stacked chevrons pointing up
        glow(-0.5, y, 0.4, 1.4, -50)
        glow(0.5, y, 0.4, 1.4, 50)
    for x in (-1.2, 0, 1.2):
        for y in (5.8, 7.0):
            if (x, y) != (0, 7.0):
                glow(x, y, 0.6, 0.6)
    for k, (a_deg, h) in enumerate(((210, 4.6), (250, 3.4), (290, 4.0), (330, 3.0), (30, 4.4), (150, 3.6))):
        a = math.radians(a_deg)
        x, z = math.cos(a) * 7.2, math.sin(a) * 6.4
        box(n, (x, h / 2, z), (1.6, h, 1.4), ROCK if k % 2 else ROCK2, True, yaw=-a_deg, tilt=rng.uniform(-6, 6))
        box(n, (x, h * 0.6, z), (0.5, 0.5, 1.5), RUNE, False, yaw=-a_deg)
    for k in range(4):  # crystals at the foot
        s = -1 if k % 2 == 0 else 1
        spike(n, (s * (3.4 + k * 0.4), 0.4, -2.6 + k * 0.4), 2.6 - k * 0.3, 0.9, [c(140, 120, 255), RUNE], tilt=-s * 25, tiers=2)

    # ------------------------------------------------------------------
    n = "RingedPlanet"  # an orrery: stone pedestal, claw cradle, banded ringed planet, small moon on an arm
    PL, PL2, PL3, PL4 = c(250, 160, 80), c(255, 214, 150), c(220, 110, 70), c(190, 80, 70)
    box(n, (0, 0.6, 0), (1.2, 12, 12), CONC2, False, shape="Cylinder", tilt=90)
    box(n, (0, 1.7, 0), (1.0, 10, 10), CONC, False, shape="Cylinder", tilt=90)
    for i in range(8):
        a = i / 8 * math.tau
        box(n, (math.cos(a) * 5.4, 1.25, math.sin(a) * 5.4), (0.6, 0.3, 0.6), MAG if i % 2 else GLASS, False)
    box(n, (0, 3.0, 0), (1.6, 6, 6), CONC2, False, shape="Cylinder", tilt=90)
    box(n, (0, 6.4, 0), (5.2, 3.4, 3.4), CONC, False, shape="Cylinder", tilt=90)
    for y in (4.8, 6.4, 8.0):
        box(n, (0, y, 0), (0.4, 3.7, 3.7), GLASS if y == 6.4 else CONC2, False, shape="Cylinder", tilt=90)
    box(n, (0, 9.4, 0), (0.8, 5.4, 5.4), CONC2, False, shape="Cylinder", tilt=90)
    box(n, (0, 10.0, 0), (0.5, 2.4, 2.4), GLASS, False, shape="Cylinder", tilt=90)  # energy cradle
    P = (0.0, 15.2, 0.0)
    R = 5.0
    box(n, P, (2 * R, 2 * R, 2 * R), PL, False, shape="Ball")
    T = 20.0
    axv = (-math.sin(math.radians(T)), math.cos(math.radians(T)), 0.0)  # spin axis
    for h, col in ((-3.2, PL3), (-1.4, PL2), (0.9, PL4), (2.6, PL2), (3.9, PL3)):
        d = 2 * math.sqrt(R * R - h * h) + 0.14
        box(n, (P[0] + axv[0] * h, P[1] + axv[1] * h, 0), (0.8 if abs(h) < 3.5 else 0.5, d, d), col, False, shape="Cylinder", tilt=90 + T)
    for d, th, col in ((17.5, 0.3, c(240, 226, 190)), (15.0, 0.34, c(190, 160, 230)), (12.6, 0.38, c(250, 236, 210))):
        box(n, P, (th, d, d), col, False, shape="Cylinder", tilt=90 + T)
    for i in range(3):  # claw cradle
        a = math.radians(-90 + i * 120)
        cx, cz = math.cos(a), math.sin(a)
        p1 = (cx * 2.4, 9.6, cz * 2.4)
        p2 = (cx * 3.9, 11.4, cz * 3.9)
        p3 = (cx * 4.6, 13.2, cz * 4.6)
        seg(n, p1, p2, 0.8, CONC2)
        seg(n, p2, p3, 0.7, CONC2)
        box(n, p3, (0.9, 0.9, 0.9), GLASS, False, shape="Ball")
    # moon on an arm
    seg(n, (1.4, 6.4, -1.0), (6.4, 8.4, -3.0), 0.5, CONC2)
    seg(n, (6.4, 8.4, -3.0), (7.0, 10.6, -3.2), 0.5, CONC2)
    box(n, (6.4, 8.4, -3.0), (0.8, 0.8, 0.8), CONC, False, shape="Ball")
    box(n, (7.1, 11.9, -3.2), (2.6, 2.6, 2.6), c(176, 186, 214), False, shape="Ball")
    box(n, (6.6, 12.3, -4.3), (0.7, 0.7, 0.4), c(130, 140, 170), False, shape="Ellipsoid")
    box(n, (7.6, 11.4, -4.35), (0.5, 0.5, 0.4), c(130, 140, 170), False, shape="Ellipsoid")
