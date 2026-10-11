"""Storm set pieces: stormy coast / moor with lightning.
Lighthouse, TeslaTower, StruckTree, WreckedWindmill, WeatherStation, WreckedBoat."""
import math


def build(box, spike, c, rng):
    ROCK, ROCK2, ROCK3 = c(96, 102, 114), c(78, 84, 98), c(116, 120, 130)
    STONE, STONE2, BRICK = c(176, 172, 162), c(146, 142, 134), c(150, 96, 70)
    RED, WH, DK, NAVY = c(206, 52, 46), c(238, 238, 232), c(44, 46, 54), c(52, 74, 110)
    GLOW, WIN = c(255, 232, 120), c(255, 206, 110)
    MT, MT2, COP = c(150, 156, 168), c(96, 102, 116), c(210, 120, 60)
    CYAN, ZAP = c(110, 230, 255), c(225, 250, 255)
    CHAR, CHAR2, EMB, EMB2 = c(40, 34, 32), c(58, 50, 46), c(255, 140, 40), c(255, 214, 90)
    WD, WD2, CANV = c(122, 86, 56), c(92, 64, 44), c(226, 214, 186)
    CONC, CONC2, YW = c(150, 150, 146), c(124, 126, 124), c(240, 200, 50)
    SAND, SAND2, SEA = c(214, 192, 140), c(190, 168, 120), c(70, 150, 70)

    def seg(n, p0, p1, w, col, stud=False, d=None):
        """a bar from p0 to p1 (long axis = local Y)"""
        dx, dy, dz = p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]
        L = math.sqrt(dx * dx + dy * dy + dz * dz)
        a = math.atan2(-dx, math.hypot(dy, dz))
        l = math.atan2(dz, dy)
        box(n, ((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2), (w, L, d or w), col, stud,
            tilt=math.degrees(a), lean=math.degrees(l))

    def ring(n, y, r, segs, w, col, cx=0.0, cz=0.0):
        """a horizontal ring of short tangential bars"""
        L = 2 * r * math.sin(math.pi / segs) + w * 0.6
        for i in range(segs):
            a = (i + 0.5) / segs * math.tau
            box(n, (cx + math.cos(a) * r, y, cz + math.sin(a) * r), (L, w, w), col, False, yaw=-math.degrees(a) - 90)

    # ------------------------------------------------------------------
    n = "Lighthouse"  # red/white striped tower on a rocky islet, glowing lamp room, keeper's hut
    box(n, (0, 1, 0), (17, 2, 16), ROCK)
    box(n, (0.4, 2.8, 0.4), (13, 1.6, 12), ROCK2)
    for k in range(10):
        a = k / 10 * math.tau + rng.uniform(-0.2, 0.2)
        r = rng.uniform(7, 8.2)
        box(n, (math.cos(a) * r, rng.uniform(0.9, 1.6), math.sin(a) * r * 0.92), (rng.uniform(2.4, 3.6), rng.uniform(1.8, 3), rng.uniform(2.2, 3.2)),
            [ROCK, ROCK2, ROCK3][k % 3], True, yaw=rng.uniform(0, 90), tilt=rng.uniform(-10, 10))
    box(n, (0, 4.3, 0), (1.4, 10.6, 10.6), STONE, True, shape="Cylinder", tilt=90)  # plinth
    box(n, (0, 3.95, -5.9), (3, 0.7, 1.6), STONE2)  # step
    N, H = 8, 2.3
    for k in range(N):
        d = 8.4 - k * 0.36
        box(n, (0, 5 + H * (k + 0.5), 0), (H, d, d), RED if k % 2 == 0 else WH, True, shape="Cylinder", tilt=90)
    top = 5 + N * H  # 24.2
    box(n, (0, 6.8, -4.05), (2.8, 3.8, 0.5), STONE2, False)  # door frame
    box(n, (0, 6.6, -4.3), (2.1, 3.3, 0.4), WD2, False)  # door
    for y, d in ((10.8, 7.6), (15.4, 7.0), (20.0, 6.3)):
        box(n, (0, y, -d / 2 + 0.05), (1.3, 1.9, 0.5), DK, False)
        box(n, (0, y, -d / 2 - 0.1), (0.9, 1.5, 0.4), WIN, False)
    box(n, (0, top + 0.1, 0), (1.0, 7.2, 7.2), DK, False, shape="Cylinder", tilt=90)  # corbel
    box(n, (0, top + 0.6, 0), (0.6, 9, 9), DK, True, shape="Cylinder", tilt=90)  # gallery floor
    for i in range(12):
        a = i / 12 * math.tau
        box(n, (math.cos(a) * 4.1, top + 1.6, math.sin(a) * 4.1), (0.35, 1.6, 0.35), DK, False)
    ring(n, top + 2.4, 4.1, 12, 0.35, DK)
    box(n, (0, top + 1.2, 0), (0.6, 5.2, 5.2), DK, False, shape="Cylinder", tilt=90)
    box(n, (0, top + 2.9, 0), (3.2, 4.6, 4.6), GLOW, False, shape="Cylinder", tilt=90)  # lamp room (lit glass)
    for i in range(6):
        a = i / 6 * math.tau
        box(n, (math.cos(a) * 2.3, top + 2.9, math.sin(a) * 2.3), (0.4, 3.2, 0.4), DK, False)
    box(n, (0, top + 4.7, 0), (0.6, 5.8, 5.8), RED, True, shape="Cylinder", tilt=90)  # roof
    for k, d in enumerate((4.4, 3.0, 1.6)):
        box(n, (0, top + 5.3 + k * 0.7, 0), (0.8, d, d), RED if k != 1 else c(170, 40, 36), True, shape="Cylinder", tilt=90)
    box(n, (0, top + 7.4, 0), (0.9, 0.9, 0.9), DK, False, shape="Ball")
    # keeper's hut on the islet (with a chimney)
    box(n, (5.6, 5.6, 2.2), (4.4, 4, 4.4), WH)
    box(n, (5.6, 7.9, 2.2), (5.2, 0.6, 5.2), RED)
    box(n, (5.6, 8.5, 2.2), (3.6, 0.6, 4.6), c(170, 40, 36))
    box(n, (6.8, 9.4, 3.4), (1, 2, 1), STONE2)
    box(n, (5.6, 5.0, -0.05), (1.5, 2.6, 0.3), NAVY, False)
    box(n, (7.0, 6.0, -0.05), (1.0, 1.0, 0.3), WIN, False)

    # ------------------------------------------------------------------
    n = "TeslaTower"  # steel lattice tower, copper coil + toroid, crackling cyan arcs
    box(n, (0, 0.8, 0), (9, 1.6, 9), CONC)
    box(n, (0, 2.0, 0), (6.4, 0.8, 6.4), CONC2)
    for i in range(5):  # hazard stripes along the front lip
        box(n, (-3.6 + i * 1.8, 1.0, -4.55), (0.9, 1.0, 0.2), YW if i % 2 == 0 else DK, False)
    H, BW, TW, y0 = 14.0, 5.6, 2.0, 2.4
    for sx in (-1, 1):
        for sz in (-1, 1):
            seg(n, (sx * BW / 2, y0, sz * BW / 2), (sx * TW / 2, y0 + H, sz * TW / 2), 0.6, MT2)

    def wid(y):
        return BW - (BW - TW) * (y - y0) / H

    lv = [y0 + 0.4 + k * 3.3 for k in range(5)]
    for k, y in enumerate(lv):
        w = wid(y)
        for s in (-1, 1):
            box(n, (0, y, s * w / 2), (w, 0.35, 0.35), MT, False)
            box(n, (s * w / 2, y, 0), (0.35, 0.35, w), MT, False)
        if k < 4:
            y2 = lv[k + 1]
            w2 = wid(y2)
            for s in (-1, 1):
                seg(n, (-w / 2, y, s * w / 2), (w2 / 2, y2, s * w2 / 2), 0.3, MT)
                seg(n, (s * w / 2, y, w / 2), (s * w2 / 2, y2, -w2 / 2), 0.3, MT)
    for y in (y0 + 4.6, y0 + 9.6):  # copper coil rings round the lattice
        ring(n, y, wid(y) / 2 + 0.7, 10, 0.55, COP)
    box(n, (0, y0 + H + 0.3, 0), (3.6, 0.6, 3.6), MT2)
    box(n, (0, y0 + H + 3.1, 0), (5, 2.2, 2.2), COP, False, shape="Cylinder", tilt=90)  # the coil
    for k in range(5):
        box(n, (0, y0 + H + 1.0 + k * 1.05, 0), (0.3, 2.4, 2.4), DK, False, shape="Cylinder", tilt=90)
    ty = y0 + H + 6.2
    box(n, (0, ty, 0), (6.6, 1.9, 6.6), MT, False, shape="Ellipsoid")  # toroid
    box(n, (0, ty + 0.2, 0), (5.0, 1.8, 5.0), c(190, 196, 206), False, shape="Ellipsoid")
    box(n, (0, ty + 1.6, 0), (2.4, 2.4, 2.4), CYAN, False, shape="Ball")
    for b, (ax, az) in enumerate(((-1, -0.4), (1, -0.6), (0.2, 1))):  # lightning arcs zig-zagging out and down
        m = math.hypot(ax, az)
        ax, az = ax / m, az / m
        p = (ax * 1.1, ty + 1.8, az * 1.1)
        for j in range(5):
            jog = 1.3 if j % 2 == 0 else -1.3
            q = (p[0] + ax * 1.2 - az * jog * 0.6, p[1] + (0.9 if j == 0 else -1.1) + (0.8 if j % 2 else 0), p[2] + az * 1.2 + ax * jog * 0.6)
            seg(n, p, q, 0.55, CYAN)
            box(n, q, (0.6, 0.6, 0.6), ZAP, False, shape="Ball")
            p = q
    box(n, (0, 2.9, -3.9), (2.2, 2.6, 1.4), c(70, 86, 100))  # control box
    box(n, (-0.5, 3.3, -4.65), (0.7, 0.7, 0.2), CYAN, False)  # dial
    box(n, (0.6, 3.6, -4.7), (0.35, 1.4, 0.35), DK, False, tilt=-20)  # lever
    box(n, (0.85, 4.3, -4.7), (0.6, 0.6, 0.6), RED, False, shape="Ball")
    seg(n, (0, 4.2, -3.6), (-0.9, 7.0, -wid(7.0) / 2), 0.4, DK)  # cable up the tower

    # ------------------------------------------------------------------
    n = "StruckTree"  # an old oak split down the middle by lightning: charred halves, glowing crack, embers
    box(n, (0, 0.1, 0), (0.2, 13, 13), c(52, 48, 50), False, shape="Cylinder", tilt=90)  # scorch mark
    for i in range(6):
        a = i / 6 * math.tau + 0.3
        box(n, (math.cos(a) * 2.6, 0.6, math.sin(a) * 2.6), (3.6, 1.2, 1.4), CHAR2 if i % 2 else CHAR, True, yaw=-math.degrees(a))
    box(n, (0, 1.6, 0), (4.6, 3.2, 4.2), CHAR)
    for s in (-1, 1):
        p = [s * 1.15, 3.0]
        for k in range(5):
            ang = 7 + k * 5
            t = -s * ang
            dx, dy = -math.sin(math.radians(t)), math.cos(math.radians(t))
            w = 1.9 - k * 0.14
            cx, cy = p[0] + dx * 1.1, p[1] + dy * 1.1
            box(n, (cx, cy, 0), (w, 2.3, 3.6 - k * 0.3), CHAR if k % 2 == 0 else CHAR2, True, tilt=t)
            ix, iy = math.cos(math.radians(t)), math.sin(math.radians(t))
            box(n, (cx - s * ix * (w / 2 + 0.02), cy - s * iy * (w / 2 + 0.02), 0), (0.35, 2.3, 1.3 - k * 0.1), EMB, False, tilt=t)
            p = [p[0] + dx * 2.15, p[1] + dy * 2.15]
            if k == 2:
                spike(n, (cx, cy, 0.3), 5, 1.0, [CHAR2, CHAR], tilt=-s * 62, tiers=3)
            if k == 3:
                spike(n, (cx, cy, -0.4), 3.6, 0.8, [CHAR, CHAR2], tilt=-s * 40, lean=-20, tiers=2)
        spike(n, (p[0], p[1] - 0.3, 0.4), 2.6, 1.3, [CHAR2, CHAR], tilt=-s * 36, tiers=2)
        spike(n, (p[0] - s * 0.3, p[1] - 0.3, -0.6), 1.8, 0.9, [CHAR, EMB], tilt=-s * 20, tiers=2)
    box(n, (0, 3.4, 0), (1.0, 2.6, 2.6), EMB2, False)  # the white-hot core of the split
    for k, (x, y, t) in enumerate(((0.3, 2.6, 30), (-0.3, 1.6, -30), (0.2, 0.7, 20))):  # glowing crack down the stump
        box(n, (x, y, -2.15), (0.45, 1.3, 0.2), EMB if k % 2 else EMB2, False, tilt=t)
    box(n, (5, 0.9, 2.6), (5, 1.7, 1.7), CHAR2, False, shape="Cylinder", yaw=-25)  # broken-off log
    box(n, (2.75, 0.9, 1.55), (0.2, 1.4, 1.4), EMB, False, shape="Cylinder", yaw=-25)
    for k in range(7):
        a = rng.uniform(0, math.tau)
        r = rng.uniform(2.8, 5.5)
        box(n, (math.cos(a) * r, 0.3, math.sin(a) * r), (0.6, 0.4, 0.6), EMB if k % 2 else EMB2, False, yaw=rng.uniform(0, 90))

    # ------------------------------------------------------------------
    n = "WreckedWindmill"  # stone tower mill, cap knocked askew, two sails snapped, one lying on the ground
    box(n, (0, 0.5, 0), (16, 1, 14), STONE2)
    N, H = 7, 2.4
    for k in range(N):
        d = 10 - k * 0.45
        box(n, (0, 1 + H * (k + 0.5), 0), (H, d, d), STONE if k % 2 == 0 else c(162, 158, 150), True, shape="Cylinder", tilt=90)
    tt = 1 + N * H  # 17.8
    for k in range(6):  # plaster knocked off, bricks showing
        box(n, (rng.uniform(-2.5, 2.5), rng.uniform(5, 16), -4.3 + k * 0.01), (rng.uniform(1.2, 2.2), 0.8, 0.8), BRICK, False)
    box(n, (0, 3.2, -4.85), (3, 4.4, 0.5), STONE2, False)
    box(n, (0, 3.0, -5.05), (2.3, 3.8, 0.4), WD2, False)
    for y, d in ((9.0, 8.7), (14.0, 7.9)):
        box(n, (0, y, -d / 2 - 0.05), (1.4, 1.9, 0.5), DK, False)
    box(n, (-3.4, 11.5, -2.6), (0.4, 3.2, 0.3), DK, False, tilt=20, yaw=-38)  # crack
    # cap, knocked a little askew
    for k, (w, h, dd, col) in enumerate(((8.6, 1.2, 8.6, WD2), (7.4, 1.4, 7.2, RED), (5.6, 1.3, 5.8, c(170, 40, 36)), (3.4, 1.1, 4.2, RED))):
        box(n, (0.25 * k, tt + 0.6 + sum((1.2, 1.4, 1.3, 1.1)[:k]) + (h - 1.2) / 2, 0.2), (w, h, dd), col, k == 3, tilt=-5)
    box(n, (1.2, tt + 6.0, 0.2), (1, 1, 1), DK, False, shape="Ball")
    hub = (0, tt + 1.4, -5.6)
    box(n, (0, hub[1], -4.6), (2.4, 2.2, 2.2), WD2, False, shape="Cylinder", yaw=90)
    box(n, (0, hub[1], -5.9), (0.6, 1.4, 1.4), MT2, False, shape="Cylinder", yaw=90)

    def sail(L, ang, sail_frac, torn=False):
        t = math.radians(ang)
        dx, dy = -math.sin(t), math.cos(t)
        sx, sy = math.cos(t), math.sin(t)
        box(n, (hub[0] + dx * L / 2, hub[1] + dy * L / 2, hub[2]), (0.7, L, 0.6), WD, False, tilt=ang)
        if sail_frac <= 0:
            return
        sl = L * sail_frac
        st = L - sl - 0.3
        mid = st + sl / 2
        box(n, (hub[0] + dx * mid + sx * 1.5, hub[1] + dy * mid + sy * 1.5, hub[2] + 0.1), (2.4, sl, 0.3), CANV if not torn else c(200, 188, 160), False, tilt=ang)
        box(n, (hub[0] + dx * mid + sx * 2.8, hub[1] + dy * mid + sy * 2.8, hub[2]), (0.35, sl, 0.45), WD2, False, tilt=ang)
        j = st + 0.4
        while j < L - 0.2:
            box(n, (hub[0] + dx * j + sx * 1.5, hub[1] + dy * j + sy * 1.5, hub[2] - 0.15), (3.0, 0.3, 0.4), WD2, False, tilt=ang)
            j += 1.9

    sail(10, 28, 0.78)
    sail(10.5, 208, 0.72)
    sail(4.4, 118, 0.0)
    spike(n, (hub[0] - math.sin(math.radians(118)) * 4.3, hub[1] + math.cos(math.radians(118)) * 4.3, hub[2]), 1.4, 0.7, [WD], tilt=118, tiers=1)
    sail(2.6, 298, 0.0)
    # the snapped sail lying on the ground, front-right
    box(n, (4.6, 1.35, -6.0), (8.4, 0.7, 0.6), WD, False, yaw=-8)
    box(n, (4.8, 1.25, -4.7), (6.4, 0.4, 2.4), CANV, False, yaw=-8)
    for k in range(4):
        box(n, (2.4 + k * 1.8, 1.55, -4.9 + k * 0.25), (0.4, 0.4, 2.8), WD2, False, yaw=-8)
    for k in range(5):
        box(n, (rng.uniform(-5.5, -2.5), 1.4, rng.uniform(-5.5, -3)), (rng.uniform(0.8, 1.6), rng.uniform(0.6, 1.0), rng.uniform(0.8, 1.4)), [STONE, STONE2, BRICK][k % 3], True, yaw=rng.uniform(0, 90))

    # ------------------------------------------------------------------
    n = "WeatherStation"  # hut with radome, lattice mast with anemometer cups + wind vane + beacon, Stevenson screen, windsock
    box(n, (0, 0.4, 0), (15, 0.8, 11), CONC)
    box(n, (-3.4, 3.1, 1.5), (6, 4.6, 5), c(206, 214, 222))
    box(n, (-3.4, 5.7, 1.5), (6.8, 0.6, 5.8), NAVY)
    box(n, (-4.4, 2.5, -1.05), (1.8, 3.4, 0.3), NAVY, False)
    box(n, (-1.9, 3.6, -1.05), (1.8, 1.3, 0.3), WIN, False)
    box(n, (-1.9, 3.6, -1.0), (2.2, 1.7, 0.2), DK, False)
    box(n, (-4.6, 6.6, 1.8), (1.2, 2.2, 2.2), MT, False, shape="Cylinder", tilt=90)
    box(n, (-4.6, 8.4, 1.8), (3.4, 3.4, 3.4), WH, False, shape="Ball")  # radome
    box(n, (-1.6, 6.3, 0.6), (0.4, 0.8, 0.4), MT2, False)
    box(n, (-1.6, 6.8, 0.8), (2.6, 0.3, 2.4), c(40, 60, 120), False, lean=-25)  # solar panel
    mx, mz = 3.4, 2.0
    for i in range(3):  # three-leg lattice mast
        a = i / 3 * math.tau
        box(n, (mx + math.cos(a) * 0.55, 8.8, mz + math.sin(a) * 0.55), (0.35, 16, 0.35), MT, False)
    for k in range(7):
        box(n, (mx, 1.6 + k * 2.3, mz), (0.3, 1.25, 1.25), MT2, False, shape="Cylinder", tilt=90)
    for i in range(3):  # guy wires
        a = i / 3 * math.tau + 0.5
        seg(n, (mx, 12, mz), (mx + math.cos(a) * 3.6, 0.8, mz + math.sin(a) * 2.9), 0.25, DK)
    box(n, (mx, 17.4, mz), (1.2, 0.7, 0.7), MT2, False, shape="Cylinder", tilt=90)
    for i in range(3):  # anemometer
        a = i / 3 * math.tau
        box(n, (mx + math.cos(a) * 1.2, 17.6, mz + math.sin(a) * 1.2), (2.4, 0.3, 0.3), MT, False, yaw=-math.degrees(a))
        box(n, (mx + math.cos(a) * 2.4, 17.6, mz + math.sin(a) * 2.4), (1.2, 1.2, 1.2), RED, False, shape="Ball")
    box(n, (mx, 18.4, mz), (0.5, 1.2, 0.5), MT2, False)
    box(n, (mx, 19.2, mz), (0.9, 0.9, 0.9), c(255, 70, 60), False, shape="Ball")  # beacon
    box(n, (mx, 15.4, mz), (4.4, 0.35, 0.35), DK, False)  # wind vane
    spike(n, (mx - 2.1, 15.4, mz), 1.4, 1.0, [RED], tilt=90, tiers=1)
    box(n, (mx + 2.4, 15.4, mz), (1.4, 1.2, 0.25), RED, False)
    # Stevenson screen (louvred white box on legs)
    sx, sz = 4.6, -2.8
    for lx in (-1, 1):
        for lz in (-1, 1):
            box(n, (sx + lx * 1.1, 2.4, sz + lz * 1.0), (0.35, 3.2, 0.35), WH, False)
    box(n, (sx, 5.3, sz), (2.8, 2.6, 2.6), WH)
    box(n, (sx, 6.8, sz), (3.3, 0.4, 3.1), WH)
    for k in range(4):
        box(n, (sx, 4.5 + k * 0.55, sz - 1.35), (2.4, 0.25, 0.2), c(170, 176, 186), False)
    box(n, (6.3, 1.4, -4.4), (1.2, 0.8, 0.8), MT, False, shape="Cylinder", tilt=90)  # rain gauge
    # windsock (striped)
    box(n, (-6.6, 4.8, -4.2), (0.4, 8, 0.4), MT2, False)
    for k, d in enumerate((1.7, 1.45, 1.2, 0.95, 0.7)):
        box(n, (-5.8 + k * 1.1, 8.3 - k * 0.18, -4.2), (1.15, d, d), c(255, 120, 40) if k % 2 == 0 else WH, False, shape="Cylinder", tilt=-9)
    seg(n, (mx, 1.2, mz - 0.5), (-0.4, 1.2, 1.0), 0.35, DK)

    # ------------------------------------------------------------------
    n = "WreckedBoat"  # a fishing boat washed up on a sand bar, listing towards the viewer, broken mast, torn sail
    ROLL = -18.0
    cr, sr = math.cos(math.radians(ROLL)), math.sin(math.radians(ROLL))
    O = (0.0, 1.5, 0.8)

    def bp(x, y, z):
        return (O[0] + x, O[1] + y * cr - z * sr, O[2] + y * sr + z * cr)

    def bb(pos, size, col, stud=True, tilt=0.0, shape="Block"):
        box(n, bp(*pos), size, col, stud, tilt=tilt, lean=ROLL, shape=shape)

    box(n, (0, 0.4, 0), (23, 0.8, 13), SAND)
    box(n, (0.5, 1.2, 3.0), (17, 1.0, 4.0), SAND2)
    box(n, (0, 1.9, 3.4), (12, 0.8, 2.6), SAND)
    xs = (-7, -5, -3, -1, 1, 3, 5, 7)
    ws = (5.0, 5.8, 6.2, 6.2, 6.0, 5.2, 3.8, 2.0)
    bot = (0.4, 0.1, 0, 0, 0, 0.1, 0.35, 0.8)
    tops = (3.6, 3.35, 3.2, 3.2, 3.3, 3.5, 3.9, 4.4)
    for x, w, b, tp in zip(xs, ws, bot, tops):
        h = tp - b
        bb((x, b + h / 2, 0), (2.05, h, w), WH, False)
        bb((x, b + 0.7, 0), (2.08, 1.4, w + 0.1), RED, False)
        bb((x, tp - 0.05, 0), (2.06, 0.3, w - 0.5), c(176, 132, 82), True)
    for s in (-1, 1):  # continuous gunwale rails
        pts = [(-8.0, 3.85, s * 2.3)] + [(x, tp + 0.25, s * (w / 2 - 0.2)) for x, w, tp in zip(xs, ws, tops)] + [(8.3, 4.9, 0)]
        for a, b2 in zip(pts, pts[1:]):
            seg(n, bp(*a), bp(*b2), 0.55, NAVY)
    bb((0, 0.0, 0), (16, 0.6, 0.8), WD2, False)  # keel
    bb((-8.15, 1.9, 0), (0.4, 3.4, 4.8), WH, False)  # transom
    bb((8.1, 3.4, 0), (0.6, 4.6, 0.6), WD2, False, tilt=-15)  # stem
    bb((-1.2, 1.8, -3.15), (2.6, 1.4, 0.3), DK, False)  # hole stove in the side
    bb((-0.4, 2.4, -3.3), (1.8, 0.4, 0.3), c(176, 132, 82), False, tilt=25)
    bb((-2.2, 1.3, -3.3), (1.6, 0.4, 0.3), WH, False, tilt=-30)
    deck = 3.2
    bb((-3.6, deck + 1.4, 0.2), (4, 2.8, 3.6), WH, False)  # wheelhouse
    for x in (-4.6, -2.6):
        bb((x, deck + 1.8, -1.65), (1.0, 0.9, 0.2), NAVY, False)
    bb((-1.55, deck + 1.8, 0.2), (0.2, 0.9, 2.0), NAVY, False)
    bb((-3.6, deck + 3.05, 0.2), (4.6, 0.5, 4.2), RED)
    bb((-4.6, deck + 3.6, 0.2), (0.7, 0.7, 0.7), WIN, False)  # lantern
    bb((-3.6, deck + 1.5, -1.95), (1.5, 1.5, 0.4), RED, False, shape="Ellipsoid")  # lifebuoy
    bb((-3.6, deck + 1.5, -2.12), (0.6, 0.6, 0.2), WH, False, shape="Ellipsoid")
    m0 = (2.2, deck)
    dx, dy = math.sin(math.radians(10)), math.cos(math.radians(10))
    bb((m0[0] + dx * 3.6, m0[1] + dy * 3.6, 0), (0.7, 7.2, 0.7), WD, False, tilt=-10)  # broken mast
    tip = (m0[0] + dx * 7.2, m0[1] + dy * 7.2)
    spike(n, bp(tip[0], tip[1] - 0.2, 0), 1.2, 0.6, [WD], tilt=-25, lean=ROLL, tiers=1)
    bb((m0[0] - 2.4, deck + 2.0, 0), (5, 0.45, 0.45), WD2, False, tilt=-6)  # boom
    bb((m0[0] - 0.9, deck + 4.3, 0.1), (2.6, 3.8, 0.25), CANV, False, tilt=-4)  # torn sail
    bb((m0[0] - 2.6, deck + 3.4, 0.15), (1.2, 2.2, 0.25), CANV, False, tilt=22)
    # debris on the sand
    box(n, (-9, 1.6, -3.6), (1.8, 1.6, 1.8), WD, True, yaw=20, tilt=8)  # crate
    box(n, (8.6, 1.4, -4.4), (2.2, 1.6, 1.6), c(70, 110, 160), False, shape="Cylinder", yaw=40, tilt=0)  # barrel
    box(n, (3.4, 0.95, -5.2), (6, 0.3, 0.45), WD2, False, yaw=12)  # oar
    box(n, (6.3, 0.95, -5.7), (1.4, 0.3, 0.9), WD2, False, yaw=12)
    box(n, (-5, 0.85, -5), (3.4, 0.12, 2.4), c(90, 130, 160), False)  # tide pool
    for k in range(6):
        a = k / 6 * math.tau + 0.4
        box(n, (math.cos(a) * 10, 1.0, math.sin(a) * 5.4), (rng.uniform(1.6, 2.6), rng.uniform(1.2, 2), rng.uniform(1.6, 2.4)), [ROCK, ROCK2, ROCK3][k % 3], True, yaw=rng.uniform(0, 90))
    for k in range(5):
        spike(n, (rng.uniform(-8, 8), 0.8, rng.uniform(-5.5, -3.5)), rng.uniform(1, 1.8), 0.5, [SEA, c(50, 120, 60)], tilt=rng.uniform(-30, 30), tiers=2)
