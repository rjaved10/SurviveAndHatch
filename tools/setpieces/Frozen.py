"""Frozen stage set pieces (arctic tundra). build(box, spike, c, rng) -- helpers in tools/stage_props_v3.py.
Igloo, LogCabin, FrozenWaterfall, FrozenMammoth, IceArch, SupplySled.
"""
import math


def build(box, spike, c, rng):
    SN, SN2, SN3 = c(248, 251, 255), c(222, 234, 248), c(198, 216, 240)
    IC, IC2, IC3, ICW = c(150, 220, 255), c(105, 182, 245), c(72, 140, 225), c(214, 245, 255)
    WD, WD2, WD3 = c(150, 98, 58), c(116, 74, 44), c(84, 54, 34)
    RF = c(176, 58, 50)
    ST, ST2, ST3 = c(132, 140, 156), c(104, 112, 130), c(86, 94, 112)
    GL = c(255, 205, 110)  # warm lamp / window glow
    MT, DK = c(70, 74, 86), c(36, 44, 64)
    FUR, FUR2, FUR3 = c(138, 84, 48), c(108, 62, 36), c(160, 104, 62)
    TK = c(246, 236, 212)
    RP = c(214, 184, 124)
    FS = c(150, 172, 196)

    # ------------------------------------------------------------------ Igloo
    n = "Igloo"  # snow-brick dome, entry tunnel at the front, ice window, fish rack + lantern
    R, RINGS = 8.0, 7
    seg = R * math.pi / 2 / RINGS
    for k in range(RINGS):
        phi = (k + 0.5) / RINGS * math.pi / 2
        r, y = R * math.cos(phi), R * math.sin(phi) + 0.2
        cnt = max(4, round(math.tau * r / 2.6))
        for i in range(cnt):
            a = (i + 0.5 * (k % 2)) / cnt * math.tau
            box(n, (math.cos(a) * r, y, math.sin(a) * r), (seg * 1.14, 1.4, math.tau * r / cnt * 1.08),
                SN if (i + k) % 2 else SN2, True, tilt=math.degrees(phi) - 90, yaw=-math.degrees(a))
    box(n, (0, R + 0.1, 0), (1.2, 3.6, 3.6), SN, False, shape="Cylinder", tilt=90)
    # entry tunnel (half-round arch of bricks)
    for zi, z in enumerate((-8.4, -10.0)):
        for ti, t in enumerate((10, 50, 90, 130, 170)):
            tr = math.radians(t)
            box(n, (math.cos(tr) * 2.8, 1.0 + math.sin(tr) * 2.8, z), (2.5, 1.4, 1.7), SN2 if (ti + zi) % 2 else SN, True, tilt=t - 90)
    for sx in (-1, 1):
        box(n, (sx * 2.85, 0.45, -9.2), (1.6, 0.9, 3.4), SN3, True)
    box(n, (0, 1.2, -9.3), (4.2, 2.2, 0.3), DK, False)  # dark doorway
    box(n, (0, 2.2, -9.3), (0.3, 4.2, 4.2), DK, False, shape="Cylinder", yaw=90)
    for x, L in ((-1.4, 1.2), (-0.4, 1.7), (0.6, 1.4), (1.5, 1.0)):  # icicles off the tunnel lip
        spike(n, (x, 4.0, -10.9), L, 0.55, [ICW, IC], tilt=180, tiers=2)
    # ice-block window on the dome
    a, phi = math.radians(-55), math.radians(32)
    for dr, s, col in ((0.55, 2.8, IC3), (0.75, 2.2, IC)):
        box(n, (math.cos(a) * math.cos(phi) * (R + dr), math.sin(phi) * (R + dr), math.sin(a) * math.cos(phi) * (R + dr)),
            (s, 0.3, s), col, False, tilt=math.degrees(phi) - 90, yaw=-math.degrees(a))
    # snow drifts round the base
    for x, z, w, d in ((-7.5, -4, 4.5, 3), (7.2, -5, 5, 3.2), (6, 6, 5, 3), (-6.5, 5.5, 4, 3)):
        box(n, (x, 0.8, z), (w, 1.6, d), SN, True, shape="Ellipsoid", yaw=rng.uniform(-30, 30))
    # fish drying rack
    for x in (-6.0, -10.0):
        box(n, (x, 2.2, -8.8), (0.5, 4.4, 0.5), WD2, False)
    box(n, (-8.0, 4.2, -8.8), (5.0, 0.4, 0.4), WD3, False)
    for x in (-7.0, -8.0, -9.0):
        box(n, (x, 3.2, -8.8), (0.5, 1.7, 0.8), FS, False, shape="Ellipsoid")
        box(n, (x, 2.2, -8.8), (0.6, 0.5, 0.25), FS, False)
    # lantern post by the door
    box(n, (4.4, 2.4, -10.6), (0.5, 4.8, 0.5), WD2, False)
    box(n, (4.4, 0.3, -10.6), (1.4, 0.6, 1.4), SN2, True)
    box(n, (4.4, 5.2, -10.6), (1.1, 1.3, 1.1), GL, False)
    box(n, (4.4, 6.0, -10.6), (1.4, 0.35, 1.4), MT, False)

    # ------------------------------------------------------------------ LogCabin
    n = "LogCabin"  # log walls with crossed corners, snowy pitched roof, stone chimney, glowing windows
    W, D = 15.0, 11.0
    for k in range(7):  # front / back logs (run along X)
        y = 0.65 + k * 1.25
        for z in (-D / 2, D / 2):
            box(n, (0, y, z), (W + 1.8, 1.3, 1.3), WD if k % 2 else WD2, False, shape="Cylinder")
    for k in range(6):  # side logs (run along Z), offset half a log so the corners interlock
        y = 1.27 + k * 1.25
        for x in (-W / 2, W / 2):
            box(n, (x, y, 0), (D + 1.8, 1.3, 1.3), WD2 if k % 2 else WD, False, shape="Cylinder", yaw=90)
    box(n, (0, 4.4, 0), (W - 0.8, 8.6, D - 0.8), WD3, False)  # core
    RISE, OVER = 5.6, 9.2
    for j in range(4):  # gable logs (front + back)
        y = 9.4 + j * 1.25
        L = (W + 0.4) * (1 - (y - 8.8) / RISE) - 0.4
        for z in (-D / 2, D / 2):
            box(n, (0, y, z), (L, 1.3, 1.3), WD if j % 2 else WD2, False, shape="Cylinder")
    th = math.degrees(math.atan(RISE / OVER))
    L = math.hypot(RISE, OVER)
    s, co = math.sin(math.radians(th)), math.cos(math.radians(th))
    for sx in (-1, 1):
        cx, cy = sx * OVER / 2, 8.6 + RISE / 2
        box(n, (cx, cy, 0), (L, 0.8, D + 3.2), RF, False, tilt=-sx * th)  # roof boards
        box(n, (cx + sx * 0.8 * s, cy + 0.8 * co, 0), (L - 0.2, 0.9, D + 2.8), SN, True, tilt=-sx * th)  # snow on it
        box(n, (sx * (OVER + 0.05), 8.6 - 0.05, 0), (0.6, 0.9, D + 3.2), SN2, False)  # snow lip at the eave
        for k in range(6):  # icicles
            z = -D / 2 - 0.6 + k * (D + 1.2) / 5
            spike(n, (sx * (OVER - 0.1), 8.4, z), 1.2 + (k * 7 % 5) * 0.35, 0.55, [ICW, IC], tilt=180, tiers=2)
    box(n, (0, 8.6 + RISE + 0.75, 0), (D + 3.0, 1.6, 1.6), SN, False, shape="Cylinder", yaw=90)  # ridge snow
    # chimney (right slab, toward the back)
    for k in range(8):
        box(n, (4.6 + rng.uniform(-0.15, 0.15), 8.2 + k * 1.3, 2.6 + rng.uniform(-0.15, 0.15)), (2.8, 1.35, 2.8), ST if k % 2 else ST2, False)
    box(n, (4.6, 18.6, 2.6), (3.4, 0.7, 3.4), ST3, True)
    box(n, (4.6, 18.98, 2.6), (2.0, 0.1, 2.0), DK, False)
    box(n, (3.5, 19.1, 2.6), (1.2, 0.5, 3.2), SN, True)
    # door, porch step, lantern
    box(n, (0, 2.8, -D / 2 - 0.75), (3.8, 5.6, 0.3), WD3, False)
    box(n, (0, 2.6, -D / 2 - 0.95), (3.0, 5.0, 0.3), RF, False)
    for y in (1.2, 4.0):
        box(n, (0, y, -D / 2 - 1.12), (3.0, 0.4, 0.15), WD3, False)
    box(n, (1.0, 2.6, -D / 2 - 1.2), (0.4, 0.4, 0.4), GL, False, shape="Ball")
    box(n, (0, 0.3, -D / 2 - 1.8), (5.0, 0.6, 2.2), WD2, True)
    box(n, (2.6, 6.2, -D / 2 - 0.9), (0.3, 0.3, 1.0), MT, False)
    box(n, (2.6, 5.4, -D / 2 - 1.4), (0.9, 1.2, 0.9), GL, False)
    box(n, (2.6, 6.1, -D / 2 - 1.4), (1.1, 0.3, 1.1), MT, False)
    # front windows
    for x in (-4.6, 4.6):
        box(n, (x, 4.8, -D / 2 - 0.7), (3.0, 2.8, 0.3), WD3, False)
        box(n, (x, 4.8, -D / 2 - 0.85), (2.4, 2.2, 0.15), GL, False)
        box(n, (x, 4.8, -D / 2 - 0.95), (0.3, 2.2, 0.12), WD3, False)
        box(n, (x, 4.8, -D / 2 - 0.95), (2.4, 0.3, 0.12), WD3, False)
        box(n, (x, 3.3, -D / 2 - 1.0), (3.4, 0.5, 0.9), SN, True)
    # side windows
    for sx in (-1, 1):
        box(n, (sx * (W / 2 + 0.7), 4.8, 0), (0.3, 2.6, 2.8), WD3, False)
        box(n, (sx * (W / 2 + 0.85), 4.8, 0), (0.15, 2.0, 2.2), GL, False)
    box(n, (0, 11.4, -D / 2 - 0.7), (0.3, 2.0, 2.0), GL, False, shape="Cylinder", yaw=90)  # gable round window
    box(n, (0, 11.4, -D / 2 - 0.65), (0.25, 2.6, 2.6), WD3, False, shape="Cylinder", yaw=90)
    # firewood stack against the left wall
    for k, (dx, y) in enumerate(((0, 0.5), (1.05, 0.5), (2.1, 0.5), (0.52, 1.4), (1.57, 1.4), (1.05, 2.3))):
        box(n, (-W / 2 - 1.2 - dx, y, -2.4), (4.0, 1.0, 1.0), WD if k % 2 else FUR3, False, shape="Cylinder", yaw=90)
    box(n, (-W / 2 - 2.25, 2.85, -2.4), (1.6, 0.4, 4.0), SN, True)
    for x, z, w in ((-8, -7, 4), (8.5, -6.5, 4.5), (7, 7, 5), (-7.5, 7, 4.5)):
        box(n, (x, 0.6, z), (w, 1.2, 2.6), SN, True, shape="Ellipsoid", yaw=rng.uniform(-20, 20))

    # ------------------------------------------------------------------ FrozenWaterfall
    n = "FrozenWaterfall"  # two rock shoulders, a waterfall frozen solid pouring over the lip into an ice pool
    for sx, tops in ((-1, ((8.5, 7, 9, 0.8), (7.2, 6, 8, 1.5), (6.0, 5, 7, 2.2), (4.6, 3.4, 5.2, 2.6))),
                     (1, ((8.5, 6, 9, 0.8), (7.0, 6, 8, 1.6), (5.6, 4.5, 6.5, 2.4)))):
        y = 0
        for k, (w, h, d, z) in enumerate(tops):
            x = sx * (7.0 + k * 0.15) + rng.uniform(-0.3, 0.3)
            yw, tl = rng.uniform(-12, 12), (rng.uniform(-4, 4) if k else 0)
            box(n, (x, y + h / 2, z), (w, h, d), ST if (k + (sx > 0)) % 2 else ST2, True, yaw=yw, tilt=tl)
            # a second chunk set back toward the outside, a bit taller, so the face isn't a flat box
            box(n, (x + sx * w * 0.32, y + h * 0.55, z + 1.4), (w * 0.55, h * 1.1, d * 0.8), ST2 if (k + (sx > 0)) % 2 else ST, True, shape="Rounded", yaw=-yw * 0.8 + sx * 10)
            box(n, (x - sx * 0.3, y + h + 0.3, z - 0.6), (w * 0.85, 0.7, d * 0.8), SN, True, yaw=yw, tilt=tl)  # snow on the ledge
            box(n, (x - sx * 0.6, y + h + 0.5, z - d / 2 + 0.2), (w * 0.5, 0.9, 1.6), SN2, True, shape="Ellipsoid", yaw=yw)  # snow lip hanging over
            box(n, (x + sx * w * 0.25, y + h * 0.35, z - d / 2 + 0.1), (w * 0.4, h * 0.5, 2.2), ST3, True, shape="Rounded", tilt=sx * 10, yaw=sx * 20)  # boulder
            y += h
        top = y
        for j in range(2):  # ice spires on top
            spike(n, (sx * (6.5 + j * 1.6), top + 0.6, 2.4 - j), 5 - j * 1.6, 1.8 - j * 0.4, [IC, ICW, IC2], tilt=-sx * (8 + j * 12), tiers=3)
        for k in range(3):  # icicles hanging off ledges toward the falls
            spike(n, (sx * (3.6 + k * 0.4), 6.6 + k * 6, -3.2 + k * 1.2), 1.6, 0.6, [ICW, IC], tilt=180, tiers=2)
    box(n, (0, 9.8, 4.4), (8.6, 19.6, 5), ST2, True)  # back wall behind the falls
    box(n, (0, 19.9, 3.6), (9.0, 0.8, 5.6), SN, True)
    box(n, (0, 19.9, 2.4), (5.6, 0.7, 4.0), IC, True)  # the frozen stream on top
    # the frozen falls: tiers that bulge out further toward the bottom
    for k, (y, h, w, d, z) in enumerate(((17.0, 5.4, 6.0, 2.6, 1.0), (12.4, 4.4, 6.4, 3.0, 0.4),
                                         (8.2, 4.4, 7.0, 3.4, -0.4), (4.2, 4.2, 7.6, 3.8, -1.4), (1.2, 2.4, 9.0, 4.6, -2.6))):
        box(n, (0, y, z), (w, h, d), [IC, IC2, IC, ICW, IC2][k], False)
        box(n, (0, y - h / 2 + 0.3, z - d / 2 + 0.3), (w + 0.4, 1.0, 1.4), ICW if k % 2 == 0 else IC, False, shape="Ellipsoid")
    for k, (y, h, z, w) in enumerate(((16.6, 5.4, -0.2, 6.0), (12.4, 4.6, -1.0, 6.4), (8.2, 4.6, -2.0, 7.0), (4.2, 4.4, -3.2, 7.6))):
        for j in range(3):  # long frozen ribbons of water, staggered so they flow over the tiers
            x = (j - 1) * w / 3.2 + rng.uniform(-0.5, 0.5)
            box(n, (x, y + rng.uniform(-0.8, 0.8), z), (rng.uniform(1.0, 1.8), h * rng.uniform(1.1, 1.45), 1.0), [ICW, IC3, ICW][(j + k) % 3], False, shape="Ellipsoid")
    for k in range(5):  # icicle fringe on the lip
        spike(n, (-2.4 + k * 1.2, 19.6, -0.4), 1.4 + (k % 2), 0.6, [ICW, IC], tilt=180, tiers=2)
    # frozen pool at the foot + splash chunks + snow rim
    box(n, (0, 0.3, -7.2), (14, 0.6, 8), IC2, False, shape="Ellipsoid")
    box(n, (0, 0.45, -7.4), (11.6, 0.4, 6.4), IC, False, shape="Ellipsoid")
    for k in range(5):
        box(n, (rng.uniform(-3.5, 3.5), 0.9, rng.uniform(-6, -4)), (rng.uniform(1.4, 2.4), rng.uniform(1, 1.8), rng.uniform(1.2, 2)), [ICW, IC, IC3][k % 3], False, tilt=rng.uniform(-25, 25), yaw=rng.uniform(0, 90))
    for k in range(9):
        a = math.radians(200 + k * 17.5)
        box(n, (math.cos(a) * 7.2, 0.6, -7.2 + math.sin(a) * 4.4), (2.6, 1.2, 1.8), SN if k % 2 else SN2, True, shape="Ellipsoid", yaw=-math.degrees(a) + 90)

    # ------------------------------------------------------------------ FrozenMammoth
    n = "FrozenMammoth"  # a woolly mammoth half-trapped in a huge ice block, head + tusks breaking out the front
    box(n, (0, 6.5, 3.6), (12, 13, 9), IC2, True)
    for x, y, z, sx, sy, sz, t, yw, col in ((-5.6, 4, 0.6, 4, 7, 5, 6, 18, IC), (5.8, 3.4, 1.0, 4, 6, 5, -8, -14, ICW),
                                            (-4.6, 10.8, 1.4, 4.4, 4, 5, 14, 30, ICW), (4.8, 11, 2.0, 4, 4.4, 5, -12, -20, IC),
                                            (0, 12.6, 5.6, 9, 3, 6, 4, 10, IC3), (-5.8, 7, 6.4, 3, 8, 5, 4, 0, IC3), (5.6, 7.8, 6.6, 3, 7, 4, -4, 0, IC)):
        box(n, (x, y, z), (sx, sy, sz), col, True, tilt=t, yaw=yw)
    for x, L, t in ((-3.4, 6.5, 14), (-0.8, 4.4, -6), (2.6, 7.2, -16), (4.8, 3.8, -30), (0.8, 3.2, 28)):
        spike(n, (x, 12.6, 4.6 + x * 0.2), L, 2.4, [IC, ICW, IC2], tilt=t, tiers=3)
    for x, y, t in ((-4.4, 6, 30), (4.2, 9, -40), (3.8, 3.4, 20)):  # cracks
        box(n, (x, y, -0.95), (0.35, 3.4, 0.2), ICW, False, tilt=t)
    # body, hump, head
    box(n, (0, 7.0, -2.4), (10, 9.5, 8), FUR, True, shape="Ellipsoid")
    box(n, (0, 11.4, -1.4), (7, 4.4, 6), FUR2, True, shape="Ellipsoid")
    box(n, (0, 10.0, -6.6), (6.6, 7, 6), FUR, True, shape="Ellipsoid")
    box(n, (0, 12.9, -6.0), (4.6, 4.4, 4.6), FUR2, True, shape="Ellipsoid")
    for sx in (-1, 1):
        box(n, (sx * 3.4, 10.2, -5.0), (1.2, 4.6, 3.8), FUR2, False, shape="Ellipsoid", yaw=sx * 20)  # ears
        box(n, (sx * 1.6, 11.0, -9.25), (0.9, 0.9, 0.9), DK, False, shape="Ball")  # eyes
        box(n, (sx * 1.45, 11.2, -9.6), (0.3, 0.3, 0.3), ICW, False, shape="Ball")
        box(n, (sx * 1.7, 11.9, -9.2), (1.4, 0.4, 0.6), FUR2, False, tilt=-sx * 12)  # brows
        # front leg + foot
        box(n, (sx * 2.7, 3.2, -4.6), (6.4, 3.4, 3.4), FUR, False, shape="Cylinder", tilt=90)
        box(n, (sx * 2.7, 0.5, -4.6), (1.0, 3.9, 3.9), FUR2, False, shape="Cylinder", tilt=90)
        for k in range(3):
            box(n, (sx * 2.7 + (k - 1) * 1.0, 0.45, -6.5), (0.8, 0.7, 0.5), TK, False)
        # tusk: a curving chain of balls, down and forward then hooking up and in
        for k in range(16):
            t = k / 15
            box(n, (sx * (1.9 + 3.4 * t - 1.8 * t * t), 7.4 - 8.6 * t + 7.6 * t * t, -8.9 - 5.0 * t), [1.55 - 1.0 * t] * 3, TK, False, shape="Ball")
    TR = ((8.0, -9.6, 2.4), (6.5, -10.1, 2.2), (5.0, -10.4, 2.0), (3.6, -10.5, 1.8), (2.4, -10.8, 1.6), (1.5, -11.5, 1.4), (1.4, -12.3, 1.2), (1.9, -12.9, 1.0))
    for k in range(len(TR) * 2 - 1):  # trunk: overlapping balls along the curl, ringed light/dark
        a, b = TR[k // 2], TR[min(k // 2 + 1, len(TR) - 1)]
        f = 0.5 * (k % 2)
        y, z, d = (a[i] + (b[i] - a[i]) * f for i in range(3))
        box(n, (0, y, z), (d, d, d), FUR2 if k % 3 == 0 else FUR, False, shape="Ball")
    for k in range(9):  # shaggy fur hanging under the chest and head
        a = (k / 8 - 0.5) * 2.4
        box(n, (math.sin(a) * 4.2, 3.6 + abs(a) * 0.6, -2.6 - math.cos(a) * 3.0), (0.9, 2.6, 0.7), FUR2 if k % 2 else FUR3, False, yaw=math.degrees(a))
    for k in range(3):  # a shaggy tuft on top of the head
        box(n, ((k - 1) * 1.1, 14.9, -6.4 + abs(k - 1) * 0.4), (1.0, 1.8, 1.0), FUR3, False, shape="Ellipsoid", tilt=(1 - k) * 25)
    for x, y, z in ((-3.0, 9.6, 0.2), (3.4, 11.2, 0.0), (0.4, 13.2, -0.2)):  # ice creeping onto the fur
        box(n, (x, y, z), (2.6, 2.2, 2.2), ICW, True, tilt=rng.uniform(-20, 20), yaw=rng.uniform(-30, 30))
    for x, z, w in ((-6.5, -4, 4), (6.6, -3.5, 4.4), (-7.4, 5, 3.6), (7.2, 6, 3.6)):
        box(n, (x, 0.7, z), (w, 1.4, 3.0), SN, True, shape="Ellipsoid", yaw=rng.uniform(-30, 30))

    # ------------------------------------------------------------------ IceArch
    n = "IceArch"  # a natural ice arch: chunky legs, a jagged span with snow on top, icicles hanging under
    CY, RX, RY = 8.4, 9.0, 8.0
    for sx in (-1, 1):
        box(n, (sx * 9.4, 1.0, 0), (6.4, 2.0, 6.6), IC3, True)
        for k, (w, h) in enumerate(((5.0, 3.0), (4.6, 2.8), (4.3, 2.6))):
            box(n, (sx * (9.1 - k * 0.1), 2.0 + sum((3.0, 2.8, 2.6)[:k]) + h / 2, 0), (w, h, w + 0.6), [IC2, IC, IC2][k], True, yaw=sx * (8 - k * 9))
        for k in range(3):  # ground chunks
            box(n, (sx * (12.0 + rng.uniform(-0.6, 0.6)), 0.8, -2.6 + k * 2.6), (2.2, 1.6, 2.0), [ICW, IC, IC2][k], True, yaw=rng.uniform(0, 60), tilt=rng.uniform(-12, 12))
        spike(n, (sx * 10.6, 1.6, -2.6), 4.4, 1.8, [IC, ICW], tilt=-sx * 22, tiers=3)
    N = 11
    for k in range(N):
        t = k / (N - 1) * 180
        tr = math.radians(t)
        mid = 1 - abs(k / (N - 1) - 0.5) * 2  # 0 at the feet, 1 at the top
        rad = 3.6 - 0.9 * mid
        dep = 5.0 - 1.2 * mid
        x, y = math.cos(tr) * RX, CY + math.sin(tr) * RY
        box(n, (x, y, rng.uniform(-0.3, 0.3)), (3.8, rad, dep), [IC, IC2, ICW][k % 3], True, tilt=t - 90)
        if 2 <= k <= N - 3:
            box(n, (x + math.cos(tr) * (rad / 2 + 0.3), y + math.sin(tr) * (rad / 2 + 0.3), 0), (3.6, 0.9, dep + 0.3), SN, True, tilt=t - 90)
        if 1 <= k <= N - 2:  # icicles hanging from the underside
            ix, iy = math.cos(tr) * (RX - rad / 2 - 0.1), CY + math.sin(tr) * (RY - rad / 2 - 0.1)
            for dz in (-1.2, 1.1):
                spike(n, (ix + dz * 0.3, iy + 0.3, dz), 1.4 + ((k * 3 + int(dz > 0)) % 4) * 0.5, 0.8, [ICW, IC], tilt=180, tiers=2)
    for t, L in ((35, 5), (150, 6.2), (95, 3.6)):  # ice spires on the span
        tr = math.radians(t)
        spike(n, (math.cos(tr) * (RX + 1.2), CY + math.sin(tr) * (RY + 1.2), 0.4), L, 2.0, [IC, ICW, IC2], tilt=(t - 90) * 0.7, tiers=3)
    for x, z in ((-4, -3), (3.6, 3)):
        box(n, (x, 0.6, z), (3.4, 1.2, 2.4), SN, True, shape="Ellipsoid", yaw=rng.uniform(-30, 30))

    # ------------------------------------------------------------------ SupplySled
    n = "SupplySled"  # a big cargo sled with curled runners, loaded with crates, barrels and sacks, lantern pole
    RR, ZC, YC = 1.65, -6.5, 2.0
    for sx in (-1, 1):
        x = sx * 3.2
        box(n, (x, 0.35, 0.9), (0.7, 0.7, 14.8), MT, False)
        for u in (25, 60, 95, 130, 165, 200, 235):
            ur = math.radians(u)
            box(n, (x, YC - RR * math.cos(ur), ZC - RR * math.sin(ur)), (0.7, 0.7, 1.35), MT, False, lean=u)
        for z in (-4.5, -0.5, 3.5, 7.4):
            box(n, (x, 1.45, z), (0.6, 1.6, 0.6), WD3, False)
        box(n, (sx * 3.65, 3.1, 0.6), (0.4, 0.4, 13.6), WD3, False)  # side rail
        for z in (-5.5, 0.6, 6.8):
            box(n, (sx * 3.65, 2.8, z), (0.4, 0.8, 0.4), WD3, False)
        box(n, (sx * 3.0, 4.6, 7.9), (0.5, 4.2, 0.5), WD3, False)  # handlebar uprights
    for k in range(9):  # deck planks
        box(n, (0, 2.35, -5.4 + k * 1.6), (7.6, 0.5, 1.5), WD if k % 2 else WD2, True)
    box(n, (0, 6.6, 7.9), (6.6, 0.5, 0.5), WD3, False)
    # cargo
    box(n, (0, 4.85, 3.4), (5.2, 4.4, 5.0), WD2, True)  # big crate
    for x in (-2.45, 2.45):
        for z in (0.95, 5.85):
            box(n, (x, 4.85, z), (0.5, 4.5, 0.5), WD3, False)
    for sx in (-1, 1):
        box(n, (sx * 1.3, 4.85, 0.85), (0.35, 4.5, 0.25), RP, False)  # rope down the front
    box(n, (0, 7.1, 3.4), (5.3, 0.25, 0.35), RP, False)
    box(n, (0.3, 8.8, 3.6), (3.8, 3.4, 3.8), WD, True, yaw=12)  # crate on top
    box(n, (0.3, 8.8, 3.6), (3.9, 0.5, 3.9), WD3, False, yaw=12)
    box(n, (0.3, 10.65, 3.6), (3.5, 0.5, 3.5), SN, True, yaw=12)
    for x in (-1.6, 1.6):  # barrels
        box(n, (x, 4.35, -1.9), (3.4, 2.7, 2.7), RF, False, shape="Cylinder", tilt=90)
        for y in (3.3, 5.4):
            box(n, (x, y, -1.9), (0.3, 2.85, 2.85), MT, False, shape="Cylinder", tilt=90)
        box(n, (x, 6.1, -1.9), (0.25, 2.4, 2.4), SN, False, shape="Cylinder", tilt=90)
    box(n, (0.2, 6.9, -1.5), (3.0, 1.6, 2.2), c(206, 186, 146), True, shape="Ellipsoid", yaw=15)  # sack
    box(n, (-1.6, 3.85, -4.6), (2.6, 2.4, 2.4), WD, True)  # small crate at the front
    box(n, (-1.6, 3.85, -5.85), (2.7, 0.4, 0.15), WD3, False, tilt=40)
    box(n, (-1.6, 3.85, -5.85), (2.7, 0.4, 0.15), WD3, False, tilt=-40)
    box(n, (-1.6, 5.15, -4.6), (2.3, 0.3, 2.1), SN, True)
    box(n, (1.7, 3.6, -4.8), (2.0, 1.9, 1.8), c(206, 186, 146), True, shape="Ellipsoid")  # sack
    # skis strapped on the side
    box(n, (-2.4, 2.9, 6.6), (2.4, 0.6, 1.8), SN, True)  # snow on the deck
    box(n, (2.6, 2.9, -6.0), (2.0, 0.6, 1.6), SN, True)
    box(n, (2.9, 4.4, 1.2), (0.3, 3.8, 0.3), WD3, False, tilt=-10)  # shovel stuck in the load
    box(n, (2.6, 6.5, 1.2), (1.2, 1.4, 0.25), MT, False, tilt=-10)
    # lantern pole at the back
    box(n, (3.3, 6.4, 8.3), (0.45, 7.6, 0.45), WD3, False)
    box(n, (2.7, 10.0, 8.3), (1.6, 0.35, 0.35), WD3, False)
    box(n, (2.1, 9.2, 8.3), (1.0, 1.3, 1.0), GL, False)
    box(n, (2.1, 10.0, 8.3), (1.2, 0.3, 1.2), MT, False)
    # tow rope + harness bar out front
    for k in range(4):
        box(n, (0, 2.6 - k * 0.55, -7.6 - k * 0.9), (0.35, 0.35, 1.1), RP, False, lean=-30)
    box(n, (0, 0.35, -11.0), (4.4, 0.5, 0.5), WD2, False)
    box(n, (0, 0.35, -10.2), (0.4, 0.4, 1.6), RP, False)
    for x, z in ((-5, 4), (5, -3)):
        box(n, (x, 0.5, z), (2.6, 1.0, 4), SN, True, shape="Ellipsoid")
