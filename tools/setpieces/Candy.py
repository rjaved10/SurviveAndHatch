"""Candy kingdom set pieces (v4): GingerbreadHouse, CandyCastleTower, ChocolateFountain, GiantCake,
GummyBearStatue, CottonCandyTree. Pivot bottom centre, front = -Z."""
import math


def build(box, spike, c, rng):
    RD, IC, PK, PK2, YL, GR, BL, PU, PU2 = c(235, 55, 70), c(255, 252, 248), c(255, 150, 200), c(240, 105, 170), c(255, 220, 80), c(110, 220, 120), c(110, 190, 255), c(190, 140, 255), c(150, 95, 225)
    GB, GB2, CH, CH2, CHD, CR, MN, GL, WF, WF2 = c(196, 124, 62), c(168, 100, 48), c(112, 62, 32), c(140, 82, 42), c(86, 44, 22), c(255, 238, 205), c(150, 232, 195), c(255, 226, 120), c(238, 198, 130), c(206, 160, 96)
    CANDY = [RD, GR, YL, BL, PU, PK2]
    S40, C40 = math.sin(math.radians(40)), math.cos(math.radians(40))

    # ---------------------------------------------------------------- gingerbread house
    n = "GingerbreadHouse"  # gingerbread walls, pink frosted roof with candy buttons, icing drips, glowing windows
    YR = 14.6  # roof ridge (underside)
    box(n, (0, 0.3, -1), (17.4, 0.6, 15.4), IC)  # icing "snow" lawn
    box(n, (0, 4.6, 0), (12, 8, 10), GB)
    box(n, (0, 1.0, 0), (12.5, 0.8, 10.5), IC, False)  # icing skirting
    for sx in (-1, 1):
        for sz in (-1, 1):
            box(n, (sx * 6, 4.6, sz * 5), (0.9, 8, 0.9), IC, False)  # corner piping
    for k in range(5):  # gable / attic fill under the roof
        yb = 8.6 + k * 1.2
        w = 2 * max(0.6, (YR - yb - 1.2) / (S40 / C40) + 0.25)
        box(n, (0, yb + 0.6, 0), (w, 1.2, 10), GB2 if k % 2 else GB, False)
    L = 10.6
    for sx in (-1, 1):
        mx, my = sx * L / 2 * C40, YR - L / 2 * S40
        nx, ny = sx * S40, C40
        box(n, (mx + nx * 0.6, my + ny * 0.6, 0), (L, 1.2, 11.8), PK, True, tilt=-sx * 40)
        box(n, (mx + nx * 0.6, my + ny * 0.6, -5.95), (L, 1.5, 0.4), IC, False, tilt=-sx * 40)  # icing on the gable edge
        box(n, (mx + nx * 0.6, my + ny * 0.6, 5.95), (L, 1.5, 0.4), IC, False, tilt=-sx * 40)
        ex, ey = sx * (L * C40 + 0.1), YR - L * S40 + 0.4
        box(n, (ex, ey, 0), (12.2, 1.2, 1.2), IC, False, shape="Cylinder", yaw=90)  # icing rope on the eave
        for k in range(8):
            ln = 1.0 if k % 2 else 1.9
            box(n, (ex, ey - ln / 2, -5.3 + k * 1.52), (0.7, ln, 0.7), IC, False)
            box(n, (ex, ey - ln, -5.3 + k * 1.52), (0.8, 0.8, 0.8), IC, False, shape="Ball")
        for i, s in enumerate((2.6, 5.4, 8.2)):  # candy buttons on the roof
            for j, z in enumerate((-3.8, 0, 3.8)):
                if sx == 1 and i == 1 and j == 2:
                    continue  # chimney here
                px, py = sx * s * C40 + nx * 1.55, YR - s * S40 + ny * 1.55
                box(n, (px, py, z), (1.1, 1.1, 1.1), CANDY[(i * 3 + j + (sx > 0) * 2) % 6], False, shape="Ball")
    box(n, (0, YR + 1.3, 0), (12.4, 1.6, 1.6), IC, False, shape="Cylinder", yaw=90)  # ridge icing
    for k in range(5):
        box(n, (0, YR + 2.4, -4.6 + k * 2.3), (1.4, 1.2, 1.4), CANDY[k], True, shape="Rounded")  # gumdrops on the ridge
    box(n, (3.7, 13.6, 2.6), (2.2, 5.4, 2.2), GB2)  # chimney
    box(n, (3.7, 16.5, 2.6), (2.8, 0.8, 2.8), IC)
    box(n, (3.7, 15.1, 1.45), (2.3, 0.4, 0.2), RD, False)
    # front: arched chocolate door, candy-cane posts, windows, peppermint gable window
    box(n, (0, 3.0, -5.15), (2.8, 4.8, 0.4), CHD, False)
    box(n, (0, 5.4, -5.15), (0.4, 2.8, 2.8), CHD, False, shape="Cylinder", yaw=90)
    box(n, (0, 5.4, -5.05), (0.3, 3.8, 3.8), IC, False, shape="Cylinder", yaw=90)
    for sx in (-1, 1):
        box(n, (sx * 1.75, 3.0, -5.1), (0.7, 4.8, 0.3), IC, False)
        box(n, (sx * 0.7, 3.0, -5.4), (0.2, 4.4, 0.15), CH, False)  # door planks
    box(n, (0.85, 3.1, -5.45), (0.6, 0.6, 0.6), YL, False, shape="Ball")
    for sx in (-1, 1):
        for k in range(6):
            box(n, (sx * 2.7, 1.1 + k * 1.0, -5.7), (0.85, 1.0, 0.85), RD if k % 2 == 0 else IC, False)
        box(n, (sx * 2.45, 7.0, -5.7), (1.3, 0.85, 0.85), RD, False)
        box(n, (sx * 1.95, 6.5, -5.7), (0.85, 0.9, 0.85), IC, False)
        x = sx * 4.0
        box(n, (x, 5.0, -5.1), (2.9, 2.9, 0.3), IC, False)
        box(n, (x, 5.0, -5.2), (2.2, 2.2, 0.3), GL, False)
        box(n, (x, 5.0, -5.38), (0.3, 2.2, 0.2), IC, False)
        box(n, (x, 5.0, -5.38), (2.2, 0.3, 0.2), IC, False)
        box(n, (x, 3.4, -5.4), (3.3, 0.5, 0.9), IC)
        box(n, (x - 1.9, 5.0, -5.15), (0.5, 2.6, 0.3), PK2, False)  # shutters
        box(n, (x + 1.9, 5.0, -5.15), (0.5, 2.6, 0.3), PK2, False)
        box(n, (sx * 6.1, 5.0, 0), (0.3, 2.2, 2.2), GL, False)  # side windows
        box(n, (sx * 6.05, 5.0, 0), (0.25, 2.9, 2.9), IC, False)
    box(n, (0, 11.0, -5.1), (0.3, 2.8, 2.8), IC, False, shape="Cylinder", yaw=90)  # peppermint
    for k in range(4):
        box(n, (0, 11.0, -5.28), (2.5, 0.55, 0.15), RD, False, tilt=k * 45 + 20)
    box(n, (0, 11.0, -5.36), (0.15, 0.7, 0.7), IC, False, shape="Cylinder", yaw=90)
    # yard: stepping stones, gumdrop bushes, two lollipops
    for k, (x, z) in enumerate(((0, -6.5), (0.5, -8.0))):
        box(n, (x, 0.75, z), (0.3, 1.9, 1.9), [PK, MN][k], False, shape="Cylinder", tilt=90)
    for sx, col in ((-1, GR), (1, RD)):
        box(n, (sx * 4.6, 1.5, -6.6), (2.4, 1.8, 2.2), col, True, shape="Rounded")
        box(n, (sx * 4.6, 2.6, -6.6), (1.3, 0.9, 1.2), col, True, shape="Rounded")
        box(n, (sx * 7.6, 3.0, -7.0), (0.45, 4.8, 0.45), IC, False)
        box(n, (sx * 7.6, 5.9, -7.0), (0.5, 2.8, 2.8), PK2 if sx < 0 else BL, False, shape="Cylinder", yaw=90)
        box(n, (sx * 7.6, 5.9, -7.3), (0.15, 1.8, 1.8), IC, False, shape="Cylinder", yaw=90)
        box(n, (sx * 7.6, 5.9, -7.4), (0.15, 0.9, 0.9), YL, False, shape="Cylinder", yaw=90)

    # ---------------------------------------------------------------- candy castle tower
    n = "CandyCastleTower"  # pink striped tower, wafer battlements, lilac cone roof, side turret, gumball spiral
    box(n, (-0.8, 0.6, 0.4), (15, 1.2, 12), WF)
    for k in range(10):  # wafer grid on the plinth front
        box(n, (-0.8 - 6.75 + k * 1.5, 0.6, -5.65), (0.25, 1.0, 0.15), WF2, False)
    TOP = 13.2
    for k in range(4):
        box(n, (0, 1.2 + 1.5 + k * 3, 0), (3, 9, 9), PK if k % 2 == 0 else PK2, True, shape="Cylinder", tilt=90)
        if k:
            box(n, (0, 1.2 + k * 3, 0), (0.5, 9.5, 9.5), IC, False, shape="Cylinder", tilt=90)
    for i in range(10):  # corbels under the battlement
        a = i / 10 * math.tau
        box(n, (math.cos(a) * 4.8, TOP - 0.6, math.sin(a) * 4.8), (1.2, 1.2, 1.0), WF2, False, yaw=-math.degrees(a))
    box(n, (0, TOP + 0.8, 0), (1.6, 12.2, 12.2), WF, True, shape="Cylinder", tilt=90)
    for i in range(10):  # wafer merlons
        a = i / 10 * math.tau + 0.31
        box(n, (math.cos(a) * 5.4, TOP + 2.5, math.sin(a) * 5.4), (1.4, 1.8, 2.3), WF, True, yaw=-math.degrees(a))
        box(n, (math.cos(a) * 5.4, TOP + 2.5, math.sin(a) * 5.4), (1.5, 0.4, 2.4), CR, False, yaw=-math.degrees(a))  # wafer cream
    box(n, (0, TOP + 2.6, 0), (2, 7.4, 7.4), PK2, True, shape="Cylinder", tilt=90)  # drum
    for k in range(6):  # cone roof (stacked discs)
        d = 8.4 - k * 1.3
        box(n, (0, TOP + 4.2 + k * 1.25, 0), (1.25, d, d), PU if k % 2 == 0 else PU2, True, shape="Cylinder", tilt=90)
    for i in range(10):  # icing drips round the roof edge
        a = i / 10 * math.tau
        ln = 1.2 if i % 2 else 0.7
        box(n, (math.cos(a) * 4.0, TOP + 3.7 - ln / 2, math.sin(a) * 4.0), (0.7, ln, 0.7), IC, False, yaw=-math.degrees(a))
    tip = TOP + 4.2 + 6 * 1.25 - 0.6
    box(n, (0, tip + 0.6, 0), (1.6, 1.2, 1.6), PK, True, shape="Rounded")
    box(n, (0, tip + 2.2, 0), (0.35, 2.4, 0.35), IC, False)
    box(n, (1.1, tip + 2.8, 0), (1.9, 1.1, 0.25), RD, False)
    # front door + arched windows (candy glass)
    box(n, (0, 3.3, -4.35), (2.6, 4.2, 0.8), CHD, False)
    box(n, (0, 5.4, -4.35), (0.8, 2.6, 2.6), CHD, False, shape="Cylinder", yaw=90)
    box(n, (0, 5.4, -4.25), (0.8, 3.6, 3.6), IC, False, shape="Cylinder", yaw=90)
    box(n, (0, 3.3, -4.25), (3.6, 4.2, 0.6), IC, False)
    for th, y in ((0, 9.6), (-38, 6.6), (38, 6.6)):
        t = math.radians(th)
        r = 4.45
        px, pz = r * math.sin(t), -r * math.cos(t)
        box(n, (px, y, pz), (2.2, 2.6, 0.5), IC, False, yaw=-th)
        box(n, (px, y + 1.3, pz), (0.5, 2.2, 2.2), IC, False, shape="Cylinder", yaw=90 - th)
        ox, oz = 0.12 * math.sin(t), -0.12 * math.cos(t)
        box(n, (px + ox, y, pz + oz), (1.5, 2.2, 0.5), GL, False, yaw=-th)
        box(n, (px + ox, y + 1.1, pz + oz), (0.5, 1.5, 1.5), GL, False, shape="Cylinder", yaw=90 - th)
    for i in range(14):  # gumball spiral round the tower
        a = i / 14 * math.tau * 1.6 + 1.2
        box(n, (math.cos(a) * 4.6, 2.4 + i * 0.75, math.sin(a) * 4.6), (1.0, 1.0, 1.0), CANDY[i % 6], False, shape="Ball")
    # side turret
    tx, tz = -5.0, 1.6
    box(n, (tx, 5.6, tz), (10, 4.2, 4.2), PK2, True, shape="Cylinder", tilt=90)
    box(n, (tx, 10.8, tz), (0.5, 4.8, 4.8), IC, False, shape="Cylinder", tilt=90)
    for k in range(5):
        d = 5.0 - k * 0.95
        box(n, (tx, 11.6 + k * 1.1, tz), (1.1, d, d), PU2 if k % 2 == 0 else PU, True, shape="Cylinder", tilt=90)
    box(n, (tx, 17.5, tz), (1.1, 1.1, 1.1), YL, False, shape="Ball")
    box(n, (tx - 1.1, 7.6, tz - 1.75), (1.2, 1.7, 0.3), GL, False, yaw=-30)  # turret window

    # ---------------------------------------------------------------- chocolate fountain
    n = "ChocolateFountain"  # three pink tiers, chocolate pools and pouring streams, dipped strawberries
    box(n, (0, 0.08, 0), (0.16, 19, 19), CHD, False, shape="Cylinder", tilt=90)  # chocolate puddle
    box(n, (0, 1.1, 0), (2.2, 15, 15), PK2, True, shape="Cylinder", tilt=90)
    box(n, (0, 2.3, 0), (0.5, 15.8, 15.8), CH2, False, shape="Cylinder", tilt=90)
    box(n, (0, 2.45, 0), (0.4, 13.6, 13.6), CH, False, shape="Cylinder", tilt=90)
    for i in range(12):  # scallop dots round the base
        a = i / 12 * math.tau
        box(n, (math.cos(a) * 7.55, 1.1, math.sin(a) * 7.55), (0.8, 0.8, 0.8), PK, False, shape="Ball")
    box(n, (0, 4.2, 0), (4, 2.6, 2.6), PK, True, shape="Cylinder", tilt=90)  # column
    box(n, (0, 5.4, 0), (0.8, 6, 6), PK2, True, shape="Cylinder", tilt=90)  # bowl underside
    box(n, (0, 6.6, 0), (1.6, 10, 10), PK, True, shape="Cylinder", tilt=90)
    box(n, (0, 7.45, 0), (0.5, 10.6, 10.6), CH2, False, shape="Cylinder", tilt=90)
    box(n, (0, 7.6, 0), (0.4, 9, 9), CH, False, shape="Cylinder", tilt=90)
    box(n, (0, 9.0, 0), (3, 1.9, 1.9), PK2, True, shape="Cylinder", tilt=90)
    box(n, (0, 10.2, 0), (0.6, 4, 4), PK, True, shape="Cylinder", tilt=90)
    box(n, (0, 11.1, 0), (1.4, 6.2, 6.2), PK2, True, shape="Cylinder", tilt=90)
    box(n, (0, 11.85, 0), (0.4, 6.8, 6.8), CH2, False, shape="Cylinder", tilt=90)
    box(n, (0, 12.0, 0), (0.35, 5.4, 5.4), CH, False, shape="Cylinder", tilt=90)
    box(n, (0, 12.9, 0), (1.8, 1.3, 1.3), PK, True, shape="Cylinder", tilt=90)
    box(n, (0, 14.1, 0), (2.2, 2.2, 2.2), CH2, False, shape="Ball")  # chocolate welling over the top
    box(n, (0, 15.6, 0), (1.3, 2.4, 1.3), CH2, False, shape="Ellipsoid")
    box(n, (0, 16.9, 0), (0.8, 0.8, 0.8), CH2, False, shape="Ball")
    for i in range(6):  # streams off the top over the top bowl
        a = i / 6 * math.tau + 0.3
        box(n, (math.cos(a) * 1.15, 13.2, math.sin(a) * 1.15), (0.8, 2.6, 0.8), CH2, False, shape="Ellipsoid")
    for tier, (r, ytop, cnt) in enumerate(((7.95, 2.55, 15), (5.35, 7.7, 12), (3.45, 12.05, 8))):  # chocolate overflowing every rim
        for i in range(cnt):
            a = i / cnt * math.tau + tier * 0.4
            ca, sa, yw = math.cos(a), math.sin(a), -math.degrees(a)
            ln = (1.2, 2.6, 1.7, 3.4)[(i + tier) % 4] * (0.7 if tier == 0 else 1.0)
            box(n, (ca * r, ytop - ln / 2 + 0.2, sa * r), (0.55, ln, 1.3), CH2, False, yaw=yw)
            box(n, (ca * r, ytop - ln + 0.2, sa * r), (1.25, 1.25, 1.25), CH2, False, shape="Ball")
    for k, (x, z, t, ld) in enumerate(((-4.6, -8.2, -20, 10), (4.8, -7.9, 25, -8), (8.4, -3.0, 15, -5))):  # dipped strawberries
        box(n, (x, 1.5, z), (2.2, 2.9, 2.2), RD, False, shape="Ellipsoid", tilt=t, lean=ld)
        box(n, (x + math.sin(math.radians(t)) * 0.6, 1.0, z), (2.35, 1.7, 2.35), CHD, False, shape="Ellipsoid", tilt=t, lean=ld)
        for yw in (0, 45):
            box(n, (x - math.sin(math.radians(t)) * 1.4, 2.95, z + math.sin(math.radians(ld)) * 1.2), (1.8, 0.35, 0.8), GR, False, tilt=t, lean=ld, yaw=yw)
            box(n, (x - math.sin(math.radians(t)) * 1.4, 2.95, z + math.sin(math.radians(ld)) * 1.2), (0.8, 0.35, 1.8), GR, False, tilt=t, lean=ld, yaw=yw)
    for k, (x, z) in enumerate(((-7.6, -4.0), (-8.6, -1.2))):  # marshmallows
        box(n, (x, 0.95, z), (1.9, 1.9, 1.9), IC if k == 0 else PK, True, shape="Rounded", yaw=20 + k * 30)
    box(n, (-8.0, 2.65, -2.6), (1.6, 1.6, 1.6), CR, True, shape="Rounded", yaw=10)

    # ---------------------------------------------------------------- giant cake
    n = "GiantCake"  # three-tier birthday cake: frosting drips, piping, cherries, lit candles
    box(n, (0, 0.3, 0), (0.6, 22, 22), BL, False, shape="Cylinder", tilt=90)  # cake stand
    box(n, (0, 0.7, 0), (0.3, 20.6, 20.6), IC, False, shape="Cylinder", tilt=90)
    tiers = ((18, 5.0, PK, IC, PK2), (13, 4.4, MN, CH, GR), (8, 4.0, CH, PK, CH2))
    y = 0.85
    for t, (d, h, side, drip, band) in enumerate(tiers):
        box(n, (0, y + h / 2, 0), (h, d, d), side, True, shape="Cylinder", tilt=90)
        box(n, (0, y + h * 0.42, 0), (0.7, d + 0.25, d + 0.25), band, False, shape="Cylinder", tilt=90)  # filling stripe
        box(n, (0, y + h + 0.3, 0), (0.6, d + 0.5, d + 0.5), drip, False, shape="Cylinder", tilt=90)  # top frosting
        nd = (16, 12, 10)[t]
        for i in range(nd):
            a = i / nd * math.tau
            ln = (1.3, 2.3, 1.7)[i % 3]
            r = d / 2 + 0.12
            box(n, (math.cos(a) * r, y + h + 0.2 - ln / 2, math.sin(a) * r), (0.5, ln, 1.25), drip, False, yaw=-math.degrees(a))
            if i % 3 == 1:
                box(n, (math.cos(a) * r, y + h + 0.2 - ln, math.sin(a) * r), (1.15, 1.15, 1.15), drip, False, shape="Ball")
        np_ = (12, 10, 0)[t]
        for i in range(np_):  # piping balls round the bottom
            a = i / np_ * math.tau + 0.1
            box(n, (math.cos(a) * (d / 2 + 0.2), y + 0.5, math.sin(a) * (d / 2 + 0.2)), (1.1, 1.1, 1.1), CR, False, shape="Ball")
        y += h + 0.6
        if t == 0:
            for i in range(10):  # dollops + sprinkles on the bottom ledge
                a = i / 10 * math.tau
                box(n, (math.cos(a) * 7.7, y + 0.6, math.sin(a) * 7.7), (1.7, 1.3, 1.7), IC, True, shape="Rounded")
            for i in range(10):
                a = rng.uniform(0, math.tau)
                r = rng.uniform(6.9, 8.6)
                box(n, (math.cos(a) * r, y + 0.1, math.sin(a) * r), (0.7, 0.25, 0.25), CANDY[i % 6], False, yaw=rng.uniform(0, 180))
        if t == 1:
            for i in range(7):  # cherries on cream
                a = i / 7 * math.tau + 0.2
                box(n, (math.cos(a) * 5.3, y + 0.55, math.sin(a) * 5.3), (1.5, 1.1, 1.5), IC, True, shape="Rounded")
                box(n, (math.cos(a) * 5.3, y + 1.6, math.sin(a) * 5.3), (1.3, 1.3, 1.3), RD, False, shape="Ball")
                box(n, (math.cos(a) * 5.3 + 0.2, y + 2.5, math.sin(a) * 5.3), (0.2, 0.9, 0.2), GR, False, tilt=-15)
    for i in range(5):  # candles on top
        a = i / 5 * math.tau + 0.3
        r = 0 if i == 0 else 2.4
        x, z = math.cos(a) * r, math.sin(a) * r
        if i == 0:
            x, z = 0, 0
        hh = 3.2 if i == 0 else 2.6
        col = [PK, BL, YL, GR, PU][i]
        box(n, (x, y + hh / 2, z), (hh, 0.8, 0.8), col, False, shape="Cylinder", tilt=90)
        for j in range(1):
            box(n, (x, y + 1.0 + j * 1.1, z), (0.35, 0.86, 0.86), IC, False, shape="Cylinder", tilt=90, yaw=30)
        box(n, (x, y + hh + 0.25, z), (0.15, 0.5, 0.15), CHD, False)
        box(n, (x, y + hh + 0.95, z), (0.75, 1.3, 0.75), c(255, 190, 70), False, shape="Ellipsoid")
        box(n, (x, y + hh + 0.85, z), (0.45, 0.7, 0.45), c(255, 245, 170), False, shape="Ellipsoid")

    # ---------------------------------------------------------------- gummy bear statue
    n = "GummyBearStatue"  # a giant glossy red gummy bear waving, on a frosted pedestal
    GU, GU2, GU3, GUD = c(240, 45, 70), c(255, 110, 130), c(255, 165, 180), c(130, 15, 35)
    box(n, (0, 0.6, 0), (11, 1.2, 11), PK2)
    box(n, (0, 2.4, 0), (9.4, 2.4, 9.4), IC)
    box(n, (0, 4.0, 0), (10.2, 0.8, 10.2), PK)
    for i in range(12):  # sprinkles on the pedestal faces
        side = i % 4
        u = rng.uniform(-3.8, 3.8)
        yv = rng.uniform(1.6, 3.2)
        pos = [(u, yv, -4.72), (4.72, yv, u), (u, yv, 4.72), (-4.72, yv, u)][side]
        box(n, pos, (0.7, 0.25, 0.12) if side % 2 == 0 else (0.12, 0.25, 0.7), CANDY[i % 6], False, tilt=rng.uniform(-60, 60) if side % 2 == 0 else 0, lean=rng.uniform(-60, 60) if side % 2 else 0)
    for i in range(10):  # icing drips off the pedestal top
        a = i / 10
        box(n, (-4.4 + a * 9.0, 3.3, -5.0), (0.8, 1.2 if i % 2 else 0.7, 0.4), PK, False)
    B, S = 4.4, 1.3
    def gb(pos, size, col, **kw):
        box(n, (pos[0] * S, B + pos[1] * S, pos[2] * S), [v * S for v in size], col, False, shape=kw.pop("shape", "Ellipsoid"), **kw)
    gb((-1.6, 1.4, 0.1), (2.7, 3.0, 3.0), GU)  # legs
    gb((1.6, 1.4, 0.1), (2.7, 3.0, 3.0), GU)
    gb((-1.7, 0.55, -0.6), (2.6, 1.3, 3.2), GU)  # feet
    gb((1.7, 0.55, -0.6), (2.6, 1.3, 3.2), GU)
    gb((0, 5.2, 0), (6.4, 7.0, 5.2), GU)  # body
    gb((0, 4.8, -2.0), (4.0, 4.6, 1.4), GU2)  # belly
    gb((-3.6, 8.0, -0.1), (1.9, 4.4, 1.9), GU, tilt=40)  # waving arm
    gb((-4.9, 9.6, -0.2), (1.7, 1.7, 1.7), GU, shape="Ball")
    gb((3.5, 4.6, -0.4), (1.9, 4.2, 1.9), GU, tilt=22)  # resting arm
    gb((4.1, 3.0, -0.6), (1.7, 1.7, 1.7), GU, shape="Ball")
    gb((0, 10.4, -0.1), (5.4, 4.6, 4.6), GU)  # head
    for sx in (-1, 1):
        gb((sx * 2.0, 12.4, 0.2), (1.9, 1.9, 1.9), GU, shape="Ball")
        gb((sx * 2.0, 12.45, -0.5), (1.0, 1.0, 0.6), GU2)
        gb((sx * 1.15, 11.2, -2.15), (0.75, 0.75, 0.75), GUD, shape="Ball")  # eyes
        gb((sx * 1.15 - 0.15, 11.4, -2.45), (0.25, 0.25, 0.25), GU3, shape="Ball")
    gb((0, 9.6, -2.15), (2.6, 1.7, 1.4), GU2)  # muzzle
    gb((0, 10.1, -2.8), (0.95, 0.65, 0.5), GUD)  # nose
    gb((0, 9.2, -2.8), (0.9, 0.22, 0.2), GUD, shape="Block")  # smile
    gb((-1.3, 12.1, -1.55), (1.0, 0.5, 0.4), GU3, tilt=20)  # head gloss

    # ---------------------------------------------------------------- cotton candy tree
    n = "CottonCandyTree"  # striped candy-stick trunk splitting into branches, fluffy pastel cotton-candy puffs
    CP, CB, CL, CW = c(255, 170, 215), c(165, 215, 255), c(215, 180, 255), c(255, 225, 240)
    box(n, (0, 0.7, 0), (4.4, 1.4, 4.4), CW, True, shape="Rounded")  # sugar mound
    for i in range(4):  # roots
        a = i / 4 * math.tau + 0.5
        box(n, (math.cos(a) * 2.0, 0.6, math.sin(a) * 2.0), (2.6, 1.0, 1.0), IC if i % 2 else PK2, False, yaw=-math.degrees(a), tilt=-15)
    for k in range(9):  # trunk (wobbly stack, red/white stripes)
        box(n, (math.sin(k * 0.55) * 0.6, 1.2 + k * 1.25, 0), (2.0 - k * 0.06, 1.3, 2.0 - k * 0.06), PK2 if k % 2 else IC, k == 8)
    TY = 12.4
    clusters = ((0, 19.0, 0.4, 7.0, CP), (-5.4, 15.2, 0.8, 5.6, CB), (5.6, 15.8, -0.4, 5.8, CL), (-1.8, 15.0, -3.6, 4.4, CW), (2.2, 15.4, 3.4, 4.6, CP))
    for k, (x, y, z, s, col) in enumerate(clusters[1:]):  # branches out to the side puffs
        dx, dy, dz = x - 0.4, y - TY - 1.0, z
        L = math.sqrt(dx * dx + dy * dy + dz * dz)
        lean = math.degrees(math.acos(dy / L))
        yw = math.degrees(math.atan2(dx, dz))
        spike(n, (0.4, TY, 0), L * 0.85, 1.1, [IC, PK2], yaw=yw, lean=lean, tiers=3)
    others = [CP, CB, CL, CW]
    for k, (x, y, z, s, col) in enumerate(clusters):
        box(n, (x, y, z), (s, s, s), col, False, shape="Ball")
        m = 11 if k == 0 else 7
        for j in range(m):
            a = j / m * math.tau * 1.0 + k
            r = s * rng.uniform(0.42, 0.55)
            yy = y + rng.uniform(-0.45, 0.55) * s * 0.6
            d = s * rng.uniform(0.38, 0.6)
            box(n, (x + math.cos(a) * r, yy, z + math.sin(a) * r), (d, d, d), col if j % 2 == 0 else others[(k + j) % 4], False, shape="Ball")
        box(n, (x + 0.3, y + s * 0.55, z - 0.2), (s * 0.55, s * 0.55, s * 0.55), col, False, shape="Ball")
    for k in range(10):  # sugar sparkles
        x, y, z, s, col = clusters[k % 5]
        a = rng.uniform(0, math.tau)
        box(n, (x + math.cos(a) * s * 0.62, y + rng.uniform(-0.2, 0.6) * s * 0.5, z + math.sin(a) * s * 0.62), (0.45, 0.45, 0.45), IC, False, yaw=45, lean=35)
    for k, (x, z, s, col) in enumerate(((3.4, -2.6, 1.8, CB), (-3.0, -3.0, 1.4, CP), (2.0, 3.4, 1.2, CL))):  # fallen puffs
        box(n, (x, s / 2, z), (s, s, s), col, False, shape="Ball")
