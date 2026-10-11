"""Abyss set pieces (sunken ocean floor): ShipBow, TreasurePile, SunkenColumns, Submarine, WhaleSkeleton, GiantJellyfish.
build(box, spike, c, rng) -- see tools/stage_props_v3.py for the helper signatures.
"""
import math


def build(box, spike, c, rng):
    SA, SA2 = c(214, 198, 150), c(192, 174, 128)
    WD, WD2, WD3, WDK = c(122, 88, 60), c(90, 64, 44), c(150, 110, 72), c(60, 42, 30)
    GO, GO2, GO3 = c(255, 208, 60), c(236, 172, 40), c(255, 236, 140)
    RK, RK2, BA, MT, MT2, DK = c(80, 90, 110), c(100, 110, 130), c(200, 200, 190), c(120, 130, 140), c(90, 98, 108), c(30, 34, 44)
    KL, KL2, CO, CO2, CO3 = c(60, 140, 80), c(40, 110, 64), c(255, 110, 120), c(255, 160, 90), c(200, 90, 230)
    CY, MG, EM, RU, WH = c(90, 240, 255), c(255, 90, 220), c(80, 230, 120), c(240, 40, 70), c(250, 250, 255)

    def rod(n, p0, p1, th, col, stud=False):
        dx, dy, dz = p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]
        L = math.sqrt(dx * dx + dy * dy + dz * dz)
        t = math.degrees(math.acos(max(-1, min(1, dy / L))))
        yw = math.degrees(math.atan2(dz, -dx)) if dx * dx + dz * dz > 1e-9 else 0
        box(n, ((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2), (th, L + th * 0.3, th), col, stud, tilt=t, yaw=yw)

    def kelp(n, x, z, h, ph=0.0):
        for k in range(int(h / 1.8)):
            box(n, (x + math.sin(k * 0.8 + ph) * 0.4, 0.9 + k * 1.8, z), (0.55, 1.9, 0.55), KL if k % 2 else KL2, False)
            if k % 2 == 0:
                box(n, (x + math.sin(k * 0.8 + ph) * 0.4 + 0.7, 1.3 + k * 1.8, z), (1.4, 0.3, 0.8), KL, False, tilt=-25)

    def coral(n, x, y, z, s=1.0, cols=(CO, CO2, CO3)):
        for i in range(4):
            a = i / 4 * math.tau + x
            spike(n, (x + math.cos(a) * 0.4 * s, y, z + math.sin(a) * 0.4 * s), (2.2 + i % 2) * s, 0.8 * s, [cols[i % len(cols)]],
                  tilt=math.cos(a) * 25, lean=-math.sin(a) * 25, tiers=2)

    # ------------------------------------------------------------------ ShipBow
    n = "ShipBow"  # the bow of a sunken galleon rearing out of a sand drift, broken mast, bowsprit, gun ports
    _box, _spike = box, spike  # built nose-to-+X, then mirrored so the nose points -X (hull side faces the front camera)

    def box(nm, pos, size, col, stud=True, tilt=0.0, yaw=0.0, shape="Block", lean=0.0):
        _box(nm, (-pos[0], pos[1], pos[2]), size, col, stud, -tilt, -yaw, shape, lean)

    def spike(nm, pos, length, width, cols, tilt=0.0, yaw=0.0, tiers=3, stud=False, lean=0.0):
        _spike(nm, (-pos[0], pos[1], pos[2]), length, width, cols, -tilt, -yaw, tiers, stud, lean)

    P = 31.0
    cP, sP = math.cos(math.radians(P)), math.sin(math.radians(P))
    X0, Y0 = -3.4, 1.5

    def T(x, y, z):
        return (X0 + x * cP - y * sP, Y0 + x * sP + y * cP, z)

    def hb(pos, size, col, stud=True, tilt=0.0, shape="Block"):
        box(n, T(*pos), size, col, stud, tilt=P + tilt, shape=shape)

    FJ = (0.3, 0.56, 0.8, 0.94, 1.0)
    LC = (WDK, WD2, WD, c(200, 152, 60), WD3)

    def width(x):
        u = max(0.0, (x - 5) / 11)
        return 7.0 * (1 - u ** 1.5 * 0.8), u * 1.4

    for i in range(8):
        x = -3 + i * 2.2
        Wd, sh = width(x)
        for j in range(5):
            if x > 10.5 + j * 1.0:
                continue
            hb((x, -2.25 + j * 1.5 + sh * j / 4, 0), (2.3, 1.55, Wd * FJ[j]), LC[j], j == 4)
        top = 4.5 + sh
        for s in (-1, 1):
            hb((x, top + 0.45, s * (Wd / 2 - 0.2)), (2.3, 0.9, 0.4), WD2, False)  # rail
        if 1 <= i <= 5:  # gun ports + portholes on the -Z side
            y3 = -2.25 + 3 * 1.5 + sh * 0.75
            hb((x, y3, -Wd * FJ[3] / 2 - 0.08), (1.0, 0.9, 0.2), DK, False)
            hb((x, y3 + 0.75, -Wd * FJ[3] / 2 - 0.15), (1.2, 0.35, 0.3), c(170, 60, 50), False)
            if i % 2 == 0:
                box(n, T(x, -2.25 + 2 * 1.5 + sh * 0.5, -Wd * FJ[2] / 2 - 0.1), (0.3, 1.0, 1.0), GO2, False, shape="Cylinder", yaw=90)
                box(n, T(x, -2.25 + 2 * 1.5 + sh * 0.5, -Wd * FJ[2] / 2 - 0.2), (0.3, 0.6, 0.6), DK, False, shape="Cylinder", yaw=90)
    hb((10.0, 5.6 + 0.6, 0), (6.2, 1.4, 4.6), WD3)  # forecastle
    for s in (-1, 1):
        hb((10.0, 7.3, s * 2.1), (6.2, 0.9, 0.4), WD2, False)
    rod(n, T(11.6, -1.0, 0), T(14.4, 6.6, 0), 1.1, WD3)  # stem post
    box(n, T(14.6, 6.4, 0), (1.3, 1.3, 1.3), GO, False, shape="Ball")
    rod(n, T(13.2, 6.0, 0), T(20.0, 8.8, 0), 0.8, WD2)  # bowsprit
    # hull hole near the stern + barnacles + weed
    hb((0.2, 0.2, -3.4), (2.4, 2.0, 0.3), DK, False)
    for k in range(4):
        hb((0.2 + rng.uniform(-1.2, 1.2), 0.2 + rng.uniform(-1, 1), -3.55), (0.35, 1.2, 0.3), WD3, False, tilt=rng.uniform(-60, 60))
    for k in range(10):
        x = rng.uniform(-1, 11)
        Wd, sh = width(x)
        hb((x, rng.uniform(-1.5, 2.5), -Wd * 0.4 - 0.1), (0.6, 0.45, 0.4), BA, False, tilt=rng.uniform(0, 90))
    # broken mast, yard and torn sail
    m0, m1 = T(4.5, 4.5, 0), T(4.5, 13.2, 0)
    rod(n, m0, m1, 1.3, WD2)
    for k in range(3):
        spike(n, (m1[0] + (k - 1) * 0.35, m1[1] - 0.3, (k - 1) * 0.3), 1.2 + k * 0.4, 0.6, [WD2], tilt=P + (k - 1) * 20, tiers=1)
    y0, y1 = T(4.5, 10.6, -4.2), T(4.5, 9.4, 3.8)
    rod(n, y0, y1, 0.7, WD)
    SL = c(226, 214, 184)
    for k in range(4):
        t = (k + 0.5) / 4
        px, py, pz = (y0[i] + (y1[i] - y0[i]) * t for i in range(3))
        L = (4.6, 3.0, 4.0, 2.4)[k]
        box(n, (px + 0.3, py - L / 2, pz), (0.3, L, 2.1), SL, False, lean=rng.uniform(-6, 6))
    rod(n, T(4.5, 12.4, 0), T(13.8, 7.2, 0), 0.28, c(170, 150, 110))  # rigging
    rod(n, T(4.5, 11.8, 0), T(19.6, 8.8, 0), 0.28, c(170, 150, 110))
    for k in range(4):  # weed trailing off the rail
        x = 2 + k * 2.4
        Wd, sh = width(x)
        px, py, pz = T(x, 4.5 + sh, -Wd / 2 + 0.1)
        L = rng.uniform(2, 3.5)
        box(n, (px, py - L / 2, pz - 0.2), (0.45, L, 0.45), KL, False)
    # sand drift round the buried stern + rock under the keel
    sx = T(-2, 0, 0)[0]
    for k, (dx, y, w, h, d, col) in enumerate(((1.6, 0.9, 15, 3.2, 14, SA), (0.0, 2.6, 10.5, 2.8, 11, SA2), (-0.8, 4.0, 6.8, 2.2, 7.4, SA))):
        box(n, (sx + dx, y, 0), (w, h, d), col, True, shape="Ellipsoid")
    for k in range(3):  # plank ends poking out of the sand
        box(n, (sx - 1 + k * 1.4, 4.4 + k * 0.3, rng.uniform(-2.5, 2.5)), (0.5, 2.2, 1.0), WD3, False, tilt=rng.uniform(-30, 30))
    kx = T(8, -3, 0)[0]
    box(n, (kx - 0.4, 1.6, 0), (6, 3.2, 5.4), RK)
    box(n, (kx + 1.6, 1.0, -1.8), (3, 2, 3), RK2)
    coral(n, kx - 2.2, 2.6, -2.0, 0.8)
    coral(n, sx + 4.4, 1.4, -4.6, 0.9, (CO3, CO))

    box, spike = _box, _spike

    # ------------------------------------------------------------------ TreasurePile
    n = "TreasurePile"  # a heap of gold coins with an open chest on top, gems, goblet, crown, a sword stuck in
    for k, (x, y, z, w, h, d, col) in enumerate(((0, 0.9, 0.8, 16, 2.6, 13, GO2), (0.4, 2.2, 1.2, 12, 2.6, 10, GO), (-0.4, 3.4, 1.8, 8, 2.4, 7, GO2), (0, 4.4, 2.2, 5.4, 1.8, 4.8, GO))):
        box(n, (x, y, z), (w, h, d), col, True, shape="Ellipsoid")
    # chest
    CZ = 2.6
    box(n, (0, 6.2, CZ), (6, 3.2, 4), WD)
    box(n, (0, 4.8, CZ), (6.2, 0.4, 4.2), GO2, False)
    box(n, (0, 7.65, CZ), (6.2, 0.4, 4.2), GO2, False)
    for x in (-2.0, 2.0):
        box(n, (x, 6.2, CZ), (0.5, 3.3, 4.15), GO2, False)
    box(n, (0, 6.8, CZ - 2.15), (1.2, 1.4, 0.4), GO, False)
    box(n, (0, 6.7, CZ - 2.38), (0.3, 0.5, 0.1), DK, False)
    hz, hy = CZ + 2.0, 7.8  # lid hinge, lid open and leaning back 20 deg
    Yl, Zl = (0, math.cos(math.radians(20)), math.sin(math.radians(20))), (0, -math.sin(math.radians(20)), math.cos(math.radians(20)))

    def lid(u, v):
        return (0, hy + Yl[1] * u + Zl[1] * v, hz + Yl[2] * u + Zl[2] * v)

    box(n, lid(2.1, 0.5), (6.2, 4.2, 1.0), WD, False, lean=20)
    box(n, lid(2.1, -0.05), (5.4, 3.6, 0.2), c(170, 30, 56), False, lean=20)  # red velvet inside
    box(n, lid(4.15, 0.5), (6.4, 0.4, 1.2), GO2, False, lean=20)
    for x in (-2.0, 2.0):
        box(n, (x, *lid(2.1, 0.55)[1:]), (0.5, 4.3, 1.1), GO2, False, lean=20)
    box(n, (0, 8.0, CZ), (5.6, 1.8, 3.6), GO, True, shape="Ellipsoid")  # gold spilling out of the chest
    for x, y, z, col in ((-1.3, 8.9, CZ - 0.4, RU), (1.4, 8.8, CZ + 0.2, EM), (0.2, 9.1, CZ + 0.5, CY)):
        box(n, (x, y, z), (1.0, 1.0, 1.0), col, False, shape="Ball")
    for k in range(9):  # pearl necklace draped over the front
        t = k / 8
        box(n, (-2.9 + t * 2.4, 7.6 - math.sin(math.pi * t) * 1.3, CZ - 2.25), (0.5, 0.5, 0.5), WH, False, shape="Ball")
    # loose coins on the heap and the sand
    for k in range(22):
        a = rng.uniform(0, math.tau)
        r = rng.uniform(3.5, 10)
        y = max(0.15, 5.3 * (1 - (min(r, 8.4) / 8.4) ** 1.6) + 0.1)
        box(n, (math.cos(a) * r, y, 0.8 + math.sin(a) * r * 0.78), (0.25, 1.2, 1.2), GO if k % 2 else GO3, False, shape="Cylinder", tilt=90 + rng.uniform(-35, 35), yaw=rng.uniform(0, 180))
    for k, (x, z) in enumerate(((-6.6, -3.4), (5.8, -4.0), (-2.0, -5.4))):  # coin stacks
        for j in range(3 + k % 2):
            box(n, (x + j * 0.06, 0.2 + j * 0.36, z), (0.36, 1.4, 1.4), GO if j % 2 else GO2, False, shape="Cylinder", tilt=90)
    # glowing gems sticking out of the gold
    spike(n, (4.6, 1.8, -1.2), 3.6, 1.5, [CY, WH], tilt=-16, tiers=3)
    spike(n, (-5.0, 1.6, -0.4), 3.0, 1.3, [MG, c(255, 190, 240)], tilt=18, tiers=3)
    spike(n, (3.8, 3.0, 4.6), 2.6, 1.1, [EM, WH], tilt=-10, lean=15, tiers=2)
    # goblet
    GX, GY, GZ = -3.8, 3.2, -2.2
    box(n, (GX, GY, GZ), (0.25, 1.4, 1.4), GO2, False, shape="Cylinder", tilt=90)
    box(n, (GX, GY + 0.8, GZ), (1.4, 0.45, 0.45), GO, False, shape="Cylinder", tilt=90)
    box(n, (GX, GY + 2.0, GZ), (1.4, 1.5, 1.5), GO, False, shape="Cylinder", tilt=90)
    box(n, (GX, GY + 2.0, GZ - 0.72), (0.4, 0.4, 0.2), RU, False)
    # crown
    KX, KY, KZ = 2.6, 3.7, -2.0
    box(n, (KX, KY, KZ), (0.9, 2.0, 2.0), GO, False, shape="Cylinder", tilt=90)
    for k in range(5):
        a = k / 5 * math.tau + 0.3
        spike(n, (KX + math.cos(a) * 0.85, KY + 0.4, KZ + math.sin(a) * 0.85), 0.9, 0.45, [GO3], tiers=1)
    box(n, (KX, KY, KZ - 1.0), (0.5, 0.5, 0.5), RU, False, shape="Ball")
    # sword stuck in the heap
    dx, dy = -math.sin(math.radians(12)), math.cos(math.radians(12))
    bx, by, bz = -2.6, 2.9, 4.8

    def sw(u):
        return (bx + dx * u, by + dy * u, bz)

    box(n, sw(2.5), (0.9, 5.0, 0.3), c(210, 220, 230), False, tilt=12)
    box(n, sw(5.1), (2.6, 0.45, 0.55), GO, False, tilt=12)
    box(n, sw(5.9), (0.45, 1.4, 0.45), WD2, False, tilt=12)
    box(n, sw(6.8), (0.8, 0.8, 0.8), GO, False, shape="Ball")
    coral(n, 7.2, 0.2, 3.6, 0.8)
    coral(n, -7.0, 0.2, 4.4, 0.7, (CO3, CO2))

    # ------------------------------------------------------------------ SunkenColumns
    n = "SunkenColumns"  # a drowned temple: stepped base, broken columns, half an architrave, fallen pediment, glowing orb
    MB, MB2, MB3, TL = c(226, 226, 214), c(196, 202, 196), c(170, 182, 180), c(70, 190, 170)
    for k, (w, d) in enumerate(((24, 18), (21, 15), (18, 12))):
        box(n, (0, 0.5 + k, 1 + k * 0.5), (w, 1, d), MB2 if k % 2 == 0 else MB)
    box(n, (0, 2.5, -4.05), (18, 0.4, 0.2), TL, False)  # teal mosaic band
    for (x, z, h, whole) in ((-6.6, -1.6, 11, True), (-2.2, -1.6, 11, True), (2.2, -1.6, 6.5, False), (6.6, -1.6, 3.5, False), (-6.6, 5.6, 11, True), (6.6, 5.6, 8.5, False)):
        box(n, (x, 3.3, z), (2.9, 0.6, 2.9), MB3)
        box(n, (x, 3.6 + h / 2, z), (h, 2.2, 2.2), MB, True, shape="Cylinder", tilt=90)
        for y in (4.0, 3.6 + h * 0.55):
            box(n, (x, y, z), (0.4, 2.45, 2.45), MB3, False, shape="Cylinder", tilt=90)
        if whole:
            box(n, (x, 3.6 + h + 0.25, z), (2.6, 0.5, 2.6), MB3)
            box(n, (x, 3.6 + h + 0.85, z), (3.3, 0.7, 3.3), MB)
            for s in (-1, 1):
                box(n, (x + s * 1.55, 3.6 + h + 0.4, z - 0.9), (0.4, 1.0, 1.0), MB3, False, shape="Cylinder")  # volutes
        else:
            top = 3.6 + h
            for k in range(3):
                a = k / 3 * math.tau + x
                box(n, (x + math.cos(a) * 0.5, top + 0.2, z + math.sin(a) * 0.5), (1.1, 0.9 + k * 0.3, 1.1), MB, False, tilt=rng.uniform(-20, 20), yaw=rng.uniform(0, 90))
            box(n, (x, top + 0.05, z), (0.2, 2.0, 2.0), c(90, 170, 90), False, shape="Cylinder", tilt=90)  # algae on the break
    box(n, (-4.4, 16.65, -1.6), (7.8, 1.4, 3.4), MB2)  # architrave over the two whole front columns
    box(n, (-6.6, 16.65, 2.0), (3.4, 1.4, 10.6), MB2)
    box(n, (-4.4, 17.6, -1.6), (8.2, 0.5, 3.8), MB)
    box(n, (-6.6, 17.6, 2.0), (3.8, 0.5, 11.0), MB)
    box(n, (-4.4, 16.65, -3.35), (7.4, 0.4, 0.2), TL, False)
    box(n, (-0.4, 16.3, -1.6), (1.2, 1.0, 2.6), MB2, False, tilt=25)  # broken end
    for k, x in enumerate((-6.0, -3.6, -1.2)):
        box(n, (x, 18.0, -1.6 - (k % 2) * 0.8), (2.4, 0.35, 2.0), c(90, 170, 90))  # algae on top
    # glowing orb on a pedestal
    box(n, (0.6, 4.3, 2.2), (2.2, 2.6, 2.2), MB3)
    box(n, (0.6, 5.75, 2.2), (2.8, 0.4, 2.8), MB)
    box(n, (0.6, 7.5, 2.2), (3.0, 3.0, 3.0), CY, False, shape="Ball")
    box(n, (0.6, 7.5, 2.2), (0.35, 3.8, 3.8), GO2, False, shape="Cylinder", tilt=90)
    # fallen pediment leaning against the steps
    PX, PZ, PL, PY = 2.6, -10.0, 62.0, -16.0
    l, yw = math.radians(PL), math.radians(PY)

    def RXY(v):
        x, y, z = v
        y2, z2 = y * math.cos(l) - z * math.sin(l), y * math.sin(l) + z * math.cos(l)
        return (PX + x * math.cos(yw) + z2 * math.sin(yw), y2 + 0.2, PZ - x * math.sin(yw) + z2 * math.cos(yw))

    box(n, RXY((0, 0.3, 0)), (11, 0.7, 1.7), MB2, False, yaw=PY, lean=PL)
    for k, w in enumerate((10, 8, 6, 4, 2)):
        box(n, RXY((0, 1.1 + k * 0.9, 0)), (w, 0.95, 1.2), MB if k % 2 == 0 else MB2, k == 0, yaw=PY, lean=PL)
    for k, (d, col) in enumerate(((2.8, GO2), (2.0, TL), (1.0, GO))):
        box(n, RXY((0, 2.4, -0.62 - k * 0.06)), (0.15, d, d), col, False, shape="Cylinder", tilt=90, lean=PL - 90, yaw=PY)
    # fallen drums + capital, sand drifts, kelp, coral, starfish
    box(n, (9.8, 1.1, -5.6), (2.4, 2.2, 2.2), MB, True, shape="Cylinder", yaw=70)
    box(n, (10.6, 1.1, -2.4), (2.0, 2.2, 2.2), MB2, True, shape="Cylinder", yaw=15)
    box(n, (-9.6, 0.6, -6.0), (3.3, 0.7, 3.3), MB, True, tilt=12, yaw=25)
    box(n, (-9.4, 0.8, 7.8), (6, 2.6, 6), SA, True, shape="Ellipsoid")
    box(n, (9.4, 0.7, 8.4), (5, 2.2, 5), SA2, True, shape="Ellipsoid")
    box(n, (-10.4, 0.5, -1.0), (3.6, 1.6, 6), SA2, True, shape="Ellipsoid")
    kelp(n, -9.2, 3.0, 12, 0.3)
    kelp(n, 9.0, 4.8, 9, 1.4)
    kelp(n, 8.6, -6.6, 6, 2.2)
    coral(n, -8.4, 1.0, -5.8, 0.8)
    coral(n, 4.6, 3.0, 6.4, 0.7, (CO3, CO2))
    for k in range(5):
        a = k / 5 * math.tau
        box(n, (-3.8 + math.cos(a) * 0.55, 2.05, -5.2 + math.sin(a) * 0.55), (1.1, 0.25, 0.4), CO2, False, yaw=-math.degrees(a))

    # ------------------------------------------------------------------ Submarine
    n = "Submarine"  # a little cartoon sub resting on skids: glowing portholes + headlight, tower, periscope, propeller
    YL, YL2, OR = c(255, 204, 46), c(232, 170, 30), c(236, 96, 50)
    GL, LT = c(255, 236, 150), c(255, 250, 210)
    HY, HR, HL = 5.0, 3.5, 9.0  # hull centre height, radius, half-length

    def hr(x):
        return HR * math.sqrt(max(0.0, 1 - (x / HL) ** 2))

    box(n, (0, HY, 0), (HL * 2, HR * 2, HR * 2), YL, True, shape="Ellipsoid")
    for x in (-3.0, 4.0):
        box(n, (x, HY, 0), (0.7, hr(x) * 2 + 0.15, hr(x) * 2 + 0.15), OR, False, shape="Cylinder")
    for x in (-4.6, -1.6, 1.4):  # portholes on the -Z side
        r = hr(x)
        box(n, (x, HY + 0.2, -r + 0.05), (0.5, 1.9, 1.9), MT, False, shape="Cylinder", yaw=90)
        box(n, (x, HY + 0.2, -r - 0.1), (0.4, 1.35, 1.35), GL, False, shape="Cylinder", yaw=90)
    for x in (-4.6, -1.6, 1.4):  # (and the other side)
        r = hr(x)
        box(n, (x, HY + 0.2, r - 0.05), (0.5, 1.9, 1.9), MT, False, shape="Cylinder", yaw=90)
    # conning tower
    box(n, (-0.6, HY + HR + 0.9, 0), (5.0, 3.0, 3.2), YL2, True, shape="Rounded")
    box(n, (-0.6, HY + HR + 2.5, 0), (4.4, 0.5, 2.8), YL, True)
    box(n, (-1.6, HY + HR + 3.0, 0), (0.6, 1.8, 1.8), MT, False, shape="Cylinder", tilt=90)  # hatch
    box(n, (-1.6, HY + HR + 3.35, 0), (0.25, 2.0, 2.0), MT2, False, shape="Cylinder", tilt=90)
    box(n, (-1.6, HY + HR + 1.1, -1.62), (0.3, 1.0, 1.0), GL, False, shape="Cylinder", yaw=90)
    box(n, (0.4, HY + HR + 1.1, -1.62), (0.3, 1.0, 1.0), GL, False, shape="Cylinder", yaw=90)
    box(n, (1.0, HY + HR + 4.1, 0), (0.5, 3.4, 0.5), MT)  # periscope
    box(n, (0.65, HY + HR + 5.6, 0), (1.2, 0.7, 0.7), MT, False)
    box(n, (0.05, HY + HR + 5.6, 0), (0.15, 0.5, 0.5), DK, False)
    # headlight in the nose
    box(n, (-HL + 0.3, HY, 0), (0.6, 2.5, 2.5), MT, False, shape="Cylinder")
    box(n, (-HL + 0.05, HY, 0), (0.4, 1.8, 1.8), LT, False, shape="Cylinder")
    # dive planes + tail fins
    for s in (-1, 1):
        box(n, (-4.4, HY - 0.8, s * (hr(-4.4) + 0.9)), (2.0, 0.4, 2.0), YL2, False, yaw=s * 10)
        box(n, (7.6, HY, s * (hr(7.6) + 1.1)), (2.4, 0.4, 2.4), OR, False)
    box(n, (7.6, HY + hr(7.6) + 1.1, 0), (2.4, 2.4, 0.4), OR, False, tilt=-15)
    box(n, (7.6, HY - hr(7.6) - 0.9, 0), (2.2, 1.8, 0.4), OR, False, tilt=15)
    # propeller
    box(n, (HL + 0.3, HY, 0), (1.4, 0.8, 0.8), MT, False, shape="Cylinder")
    box(n, (HL + 1.0, HY, 0), (1.3, 1.3, 1.3), MT2, False, shape="Ball")
    for k in range(4):
        lv = k * 90 + 45
        box(n, (HL + 1.0, HY + math.cos(math.radians(lv)) * 1.4, math.sin(math.radians(lv)) * 1.4), (0.3, 2.2, 1.1), YL2, False, tilt=18, lean=lv)
    # rivets along the bands
    for x in (-3.0, 4.0):
        for k in range(6):
            a = math.radians(200 + k * 28)
            box(n, (x - 0.4, HY + math.sin(a) * (hr(x) + 0.05), math.cos(a) * (hr(x) + 0.05)), (0.35, 0.35, 0.35), MT2, False, shape="Ball")
    # skids + struts
    for s in (-1, 1):
        box(n, (0, 0.6, s * 2.0), (12, 0.6, 0.7), MT2, False)
        box(n, (-6.3, 0.95, s * 2.0), (1.2, 0.5, 0.7), MT2, False, tilt=-35)
        box(n, (6.3, 0.95, s * 2.0), (1.2, 0.5, 0.7), MT2, False, tilt=35)
        for x in (-3.6, 3.6):
            box(n, (x, 1.8, s * 2.0), (0.5, 2.2, 0.5), MT, False)
    # grabber arm under the nose
    rod(n, (-5.6, 2.8, -0.8), (-7.8, 1.6, -1.8), 0.5, MT)
    rod(n, (-7.8, 1.6, -1.8), (-8.8, 0.6, -2.2), 0.45, MT)
    box(n, (-7.8, 1.6, -1.8), (0.8, 0.8, 0.8), MT2, False, shape="Ball")
    for s in (-1, 1):
        box(n, (-9.1, 0.45, -2.2 + s * 0.35), (0.7, 0.3, 0.3), MT2, False, tilt=s * 30)
    # sand bed + a few rocks + kelp
    box(n, (0, 0.2, 0), (20, 0.6, 9), SA, True, shape="Ellipsoid")
    box(n, (5.6, 0.7, 4.4), (3, 1.6, 2.6), RK)
    box(n, (-6.8, 0.6, 3.8), (2.4, 1.2, 2.2), RK2)
    kelp(n, 8.4, 3.4, 7, 0.5)
    kelp(n, -8.0, 4.4, 5, 1.6)

    # ------------------------------------------------------------------ WhaleSkeleton
    n = "WhaleSkeleton"  # a giant whale skeleton half in the sand: arched spine, ribcage you can walk under, skull + jaw
    BN, BN2, BN3 = c(238, 230, 206), c(210, 202, 178), c(190, 180, 156)

    def spine_y(x):
        return 2 + 9.5 * math.sin(math.pi * (x + 8) / 21)

    xs = [-5.0 + k * 1.35 for k in range(13)]  # -5 .. 11.2
    for k, x in enumerate(xs):
        y = spine_y(x)
        sl = math.degrees(math.atan2(spine_y(x + 0.5) - spine_y(x - 0.5), 1.0))
        sc = 1.0 - max(0, x - 4) * 0.05
        box(n, (x, y, 0), (1.3, 1.5 * sc, 1.5 * sc), BN if k % 2 == 0 else BN2, False, tilt=sl)
        box(n, (x + 0.25, y + 1.1 * sc, 0), (0.45, 1.3 * sc, 0.5), BN2, False, tilt=sl - 20)  # spinous process
    for k in range(2):  # tail bones lying in the sand
        box(n, (11.9 + k * 0.9, 1.4 - k * 0.3, 0.2 * k), (0.8, 1.0 - k * 0.12, 1.0 - k * 0.12), BN2, False, tilt=-30)
    for k, x in enumerate((-3.2, -1.0, 1.2, 3.4, 5.6, 7.8)):  # ribs
        ys = spine_y(x) - 0.3
        Wr = 0.55 * ys + 2.4
        cc = 0.32 * ys
        H = ys - cc
        te = math.acos((0.3 - cc) / H)
        th = 0.95 if 1 <= k <= 4 else 0.8
        for s in (-1, 1):
            pts = []
            for j in range(6):
                t = te * j / 5
                pts.append((x + 1.3 * j / 5, cc + H * math.cos(t), s * Wr * math.sin(t)))
            for j in range(5):
                rod(n, pts[j], pts[j + 1], th, BN if j % 2 == 0 else BN2)
            box(n, (pts[-1][0], 0.3, pts[-1][2]), (2.0, 0.8, 1.8), SA, True, shape="Ellipsoid")  # sand where the rib goes in
    # skull + jaw
    box(n, (-7.4, 2.6, 0), (5.2, 4.2, 6.8), BN, True, shape="Rounded")
    box(n, (-6.2, 4.8, 0), (3.0, 1.8, 4.4), BN2, True, shape="Rounded")
    box(n, (-10.0, 1.6, 0), (3.4, 1.6, 4.0), BN2, True)
    box(n, (-11.6, 1.2, 0), (1.8, 1.2, 2.4), BN, True)
    for s in (-1, 1):
        box(n, (-7.0, 3.2, s * 3.42), (1.8, 1.5, 0.2), DK, False)  # eye sockets
        rod(n, (-5.4, 0.5, s * 3.6), (-9.2, 0.6, s * 3.3), 1.0, BN3)  # lower jaw bones
        rod(n, (-9.2, 0.6, s * 3.3), (-12.2, 0.5, s * 1.4), 0.9, BN3)
    for k in range(6):
        box(n, (-11.2 + k * 0.6, 0.85, -1.15), (0.35, 0.6, 0.35), WH, False)  # a row of little teeth
    # pectoral fin bones lying on the sand (front side)
    rod(n, (-3.0, 0.5, -7.0), (-4.6, 0.5, -9.6), 0.8, BN2)
    for k in range(4):
        a = math.radians(-120 - k * 18)
        rod(n, (-4.6, 0.45, -9.6), (-4.6 + math.cos(a) * 2.4, 0.4, -9.6 + math.sin(a) * 2.4 * 0.6), 0.5, BN)
    # sand drifts, kelp, coral, barnacles
    box(n, (-7.4, 0.4, 0), (9, 1.6, 9), SA2, True, shape="Ellipsoid")
    box(n, (11.8, 0.4, 0.4), (4, 1.4, 4), SA, True, shape="Ellipsoid")
    kelp(n, 2.0, 2.4, 7, 0.4)
    coral(n, -8.6, 4.4, 1.4, 0.7, (CO, CO3))
    coral(n, 6.4, 0.2, 9.6, 0.8)
    for k in range(6):
        x = rng.choice(xs[2:10])
        box(n, (x, spine_y(x) + 0.7, rng.uniform(-0.6, 0.6)), (0.5, 0.4, 0.5), BA, False)

    # ------------------------------------------------------------------ GiantJellyfish
    n = "GiantJellyfish"  # a big glowing jellyfish drifting over a reef rock, frilly arms and tentacles holding on
    J1, J2, J3, J4 = c(255, 130, 220), c(200, 110, 255), c(255, 200, 245), c(255, 240, 255)
    # reef rock
    box(n, (0, 1.6, 0), (9, 3.2, 8), RK)
    box(n, (1.0, 3.8, 0.6), (5.4, 1.6, 4.6), RK2)
    box(n, (-3.4, 0.9, -2.8), (3.4, 1.8, 3.0), RK2)
    box(n, (3.6, 0.8, -3.0), (2.6, 1.6, 2.4), RK)
    coral(n, -3.0, 3.2, 2.2, 0.8)
    coral(n, 3.4, 3.2, 2.6, 0.7, (CO2, CO))
    for k in range(6):
        box(n, (rng.uniform(-4, 4), rng.uniform(1, 3), -4.05), (0.6, 0.4, 0.3), BA, False)
    # bell
    BY = 15.2
    box(n, (0, BY, 0), (13, 6.4, 13), J1, True, shape="Ellipsoid")
    box(n, (0, BY + 1.6, 0), (9, 3.4, 9), J3, True, shape="Ellipsoid")
    box(n, (0, BY - 2.8, 0), (7, 1.8, 7), J4, False, shape="Ellipsoid")  # glowing core underneath
    for k in range(5):  # spots on top
        a = k / 5 * math.tau + 0.4
        box(n, (math.cos(a) * 3.6, BY + 2.3, math.sin(a) * 3.6), (1.5, 0.8, 1.5), J4, False, shape="Ellipsoid")
    for k in range(16):  # scalloped rim
        a = k / 16 * math.tau
        box(n, (math.cos(a) * 6.1, BY - 1.1, math.sin(a) * 6.1), (1.5, 1.5, 1.5), J2 if k % 2 else J1, False, shape="Ball")
    # four frilly oral arms down to the rock
    for k in range(4):
        a = k / 4 * math.tau + 0.4
        pts = []
        for j in range(6):
            t = j / 5
            r = 1.6 + t * 1.2
            pts.append((math.cos(a + t * 0.9) * r + math.sin(t * 6 + k) * 0.5, BY - 3.0 - t * (BY - 3.0 - 4.4), math.sin(a + t * 0.9) * r))
        for j in range(5):
            rod(n, pts[j], pts[j + 1], 1.2 - j * 0.08, J3 if j % 2 == 0 else J2)
            box(n, pts[j + 1], (1.6 - j * 0.12, 0.8, 1.6 - j * 0.12), J1, False, yaw=k * 30 + j * 25)  # frills
    # thin tentacles from the rim to the rock / sand
    for k in range(10):
        a = k / 10 * math.tau + 0.15
        r0, r1 = 5.4, 4.2 + (k % 3) * 0.9
        x1, z1 = math.cos(a + 0.5) * r1, math.sin(a + 0.5) * r1
        y1 = 3.2 if abs(x1) < 4.4 and abs(z1) < 3.9 else 0.2
        pts = []
        for j in range(5):
            t = j / 4
            ang = a + t * 0.5
            r = r0 + (r1 - r0) * t + math.sin(t * math.pi) * 0.9
            pts.append((math.cos(ang) * r, BY - 1.6 + (y1 - (BY - 1.6)) * t, math.sin(ang) * r) if j < 4 else (x1, y1, z1))
        for j in range(4):
            rod(n, pts[j], pts[j + 1], 0.38, J2 if k % 2 else J1)
