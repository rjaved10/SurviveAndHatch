"""Jungle set pieces (lost temple jungle): StepTemple, StoneHead, Treehouse, WaterfallCliff, ExplorerCamp, IdolTotem.
build(box, spike, c, rng) -- see tools/stage_props_v3.py for the helper signatures.
"""
import math


def build(box, spike, c, rng):
    ST, ST2, STL, STD = c(150, 148, 122), c(124, 124, 102), c(176, 172, 142), c(88, 90, 74)
    MO, MO2, VN, L1, L2, L3 = c(80, 160, 60), c(60, 130, 50), c(70, 140, 50), c(60, 160, 60), c(40, 130, 50), c(90, 190, 70)
    BR, BR2, PL, PL2, DK = c(110, 74, 46), c(90, 60, 38), c(170, 116, 66), c(136, 92, 54), c(34, 28, 22)
    TH, TH2, ROPE = c(226, 186, 92), c(194, 150, 70), c(206, 176, 116)
    FI, FI2, FI3, JADE, GLD = c(255, 140, 40), c(255, 210, 70), c(255, 250, 200), c(110, 255, 190), c(240, 196, 70)
    RK, RK2, RK3 = c(116, 120, 104), c(90, 96, 84), c(136, 140, 122)
    W1, W2, W3, FO = c(70, 165, 255), c(150, 215, 255), c(40, 120, 210), c(235, 250, 255)

    def rod(n, p0, p1, th, col, stud=False):
        """a block of thickness th running from p0 to p1"""
        dx, dy, dz = p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]
        L = math.sqrt(dx * dx + dy * dy + dz * dz)
        t = math.degrees(math.acos(max(-1, min(1, dy / L))))
        yw = math.degrees(math.atan2(dz, -dx)) if dx * dx + dz * dz > 1e-9 else 0
        box(n, ((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2), (th, L + th * 0.3, th), col, stud, tilt=t, yaw=yw)

    def vine(n, x, ytop, z, L, leaf=True):
        box(n, (x, ytop - L / 2, z), (0.4, L, 0.4), VN, False)
        if leaf:
            box(n, (x, ytop - L + 0.2, z), (0.9, 0.6, 0.9), L3, False)

    # ------------------------------------------------------------------ StepTemple
    n = "StepTemple"  # 4-tier stepped temple, steep front stair with serpent-head ends, shrine + torches on top
    SZ = 1.0
    W = (21, 16.5, 12, 7.5)
    for k, w in enumerate(W):
        y0 = k * 3
        box(n, (0, y0 + 1.5, SZ), (w, 3, w), ST if k % 2 == 0 else ST2)
        box(n, (0, y0 + 2.7, SZ), (w + 0.3, 0.6, w + 0.3), STL)  # cornice lip
        box(n, (0, y0 + 1.2, SZ - w / 2 - 0.1), (w - 0.6, 0.6, 0.3), STD, False)  # carved band
        for x in [s * v for v in (4, 6, 8) for s in (-1, 1) if v < w / 2 - 0.8]:
            box(n, (x, y0 + 1.2, SZ - w / 2 - 0.2), (1.1, 1.1, 0.3), GLD if k == 3 else STL, False)  # glyph blocks
    for k in range(12):  # stairs (rise 1, run 0.75)
        zf = -12.75 + k * 0.75 + SZ
        dep = max(1.4, (-3.0 + SZ) - zf)
        box(n, (0, k + 0.5, zf + dep / 2), (5, 1, dep), STL if k % 2 == 0 else ST)
    for s in (-1, 1):  # balustrades + serpent heads at the bottom
        box(n, (s * 3.0, 6.3, -8.25 + SZ), (1.2, 15.4, 1.4), ST2, False, lean=36.87)
        box(n, (s * 3.0, 1.1, -12.4 + SZ), (1.9, 2.2, 2.6), ST2)
        box(n, (s * 3.0, 0.7, -13.8 + SZ), (1.7, 1.0, 0.6), STL, False)  # jaw
        box(n, (s * 3.0 - 0.5, 1.7, -13.75 + SZ), (0.45, 0.45, 0.3), JADE, False)
        box(n, (s * 3.0 + 0.5, 1.7, -13.75 + SZ), (0.45, 0.45, 0.3), JADE, False)
    # shrine on the top tier
    box(n, (0, 14.5, SZ + 0.5), (6, 5, 5.5), ST)
    box(n, (0, 14.0, SZ - 2.3), (2.4, 4.0, 0.3), DK, False)  # doorway
    box(n, (0, 16.3, SZ - 2.45), (3.4, 0.7, 0.5), STL, False)  # lintel
    for x in (-1.6, 1.6):
        box(n, (x, 14.0, SZ - 2.4), (0.6, 4.0, 0.4), STL, False)  # door jambs
    for k, (w, d) in enumerate(((7, 6.5), (5.4, 5), (3.6, 3.4))):
        box(n, (0, 17.4 + k * 0.8, SZ + 0.5), (w, 0.8, d), ST2 if k % 2 == 0 else ST)
    box(n, (0, 20.0, SZ + 0.5), (1.6, 1.2, 1.6), GLD)
    for s in (-1, 1):  # torches on the top tier corners
        x, z = s * 2.9, SZ - 3.0
        box(n, (x, 12.8, z), (0.6, 1.6, 0.6), BR2, False)
        box(n, (x, 13.8, z), (1.3, 0.5, 1.3), STD, False)
        spike(n, (x, 13.9, z), 1.8, 1.0, [FI, FI2, FI3], tiers=3)
    # moss patches on the ledges + vines down the faces
    for k in range(3):
        mid = (W[k] + W[k + 1]) / 4
        box(n, (-mid, (k + 1) * 3 + 0.1, SZ + rng.uniform(-3, 3)), ((W[k] - W[k + 1]) / 2 * 0.9, 0.35, 4), MO)
        box(n, (mid, (k + 1) * 3 + 0.1, SZ + W[k + 1] / 2 + 0.6), (3.5, 0.35, (W[k] - W[k + 1]) / 2 * 0.8), MO2)
        box(n, (mid - 1.6, (k + 1) * 3 + 0.1, SZ - mid), (3, 0.35, (W[k] - W[k + 1]) / 2 * 0.8), MO)
    for k, w in enumerate(W):
        for j in range(3):
            x = (1 if j % 2 else -1) * rng.uniform(3.6, w / 2 - 0.8)
            vine(n, x, (k + 1) * 3, SZ - w / 2 - 0.35, rng.uniform(1.6, 2.8))
    for k in range(5):
        a = rng.uniform(0, math.tau)
        box(n, (math.cos(a) * 11.5, 0.5, SZ + math.sin(a) * 11.5), (rng.uniform(1.2, 2), rng.uniform(0.8, 1.2), rng.uniform(1.2, 2)), ST2, True, yaw=rng.uniform(0, 90))

    # ------------------------------------------------------------------ StoneHead
    n = "StoneHead"  # a giant carved idol head half sunk in the ground, moss cap, glowing jade eyes
    SH, SH2, SH3 = c(140, 146, 128), c(112, 118, 102), c(162, 166, 146)
    box(n, (0, 0.6, 0.4), (12.5, 1.2, 10.5), SH2)  # buried shoulders
    box(n, (0, 2.6, 0.4), (8.4, 3, 7.6), SH2)  # neck
    box(n, (0, 8.6, 0.6), (10, 10, 8.6), SH)  # head
    box(n, (0, 3.6, -3.6), (6.6, 2.6, 1.6), SH)  # chin
    box(n, (0, 5.5, -4.3), (6.2, 1.0, 1.4), SH3, False)  # upper lip
    box(n, (0, 4.8, -4.35), (5.0, 0.6, 1.2), DK, False)  # mouth slot
    box(n, (0, 4.1, -4.3), (5.6, 0.9, 1.4), SH3, False)  # lower lip
    for x in (-1.8, -0.6, 0.6, 1.8):
        box(n, (x, 5.0, -4.85), (0.7, 0.5, 0.3), c(236, 230, 210), False)  # teeth
    box(n, (0, 7.9, -4.5), (2.6, 3.8, 2.0), SH3)  # nose
    box(n, (0, 6.3, -4.75), (3.4, 1.0, 1.4), SH)  # nostrils
    for s in (-1, 1):
        box(n, (s * 0.8, 6.2, -5.5), (0.6, 0.5, 0.2), DK, False)
        box(n, (s * 3.6, 7.0, -3.85), (1.8, 1.6, 0.5), SH3, False)  # cheeks
        box(n, (s * 2.4, 9.5, -3.75), (2.8, 1.8, 0.5), DK, False)  # eye socket
        box(n, (s * 2.4, 9.5, -4.0), (1.4, 1.1, 0.3), JADE, False)  # glowing eye
        box(n, (s * 5.35, 8.4, 0.8), (1.2, 4.6, 2.8), SH2)  # ears
        box(n, (s * 6.0, 8.0, 0.8), (0.4, 2.0, 2.0), JADE, False, shape="Cylinder")  # ear plugs
        box(n, (s * 5.6, 12.0, 0.8), (1.0, 2.4, 6.0), SH3)  # side plates of the headdress
    box(n, (0, 10.9, -4.25), (9.8, 1.2, 1.4), SH3)  # brow ridge
    box(n, (0, 12.5, -4.0), (10.4, 1.6, 1.2), SH2, False)  # forehead band
    for x in (-3.6, -1.8, 0, 1.8, 3.6):
        box(n, (x, 12.5, -4.7), (1.0, 1.0, 0.3), GLD if x == 0 else SH3, False)
    box(n, (0, 14.1, 0.6), (11, 1.2, 9.4), SH2, False)  # headdress band
    for i in range(-2, 3):  # stone crest fan
        h = 3 + (2 - abs(i)) * 1.2
        box(n, (i * 2.0, 14.6 + h / 2, 2.0), (1.7, h, 1.3), SH if i % 2 else SH3, True, tilt=-i * 12)
    box(n, (0.4, 14.95, 0.2), (9.4, 0.5, 7.8), MO)  # moss cap
    box(n, (-2.6, 11.6, -4.4), (3.6, 0.4, 1.2), MO)  # moss on the brow
    box(n, (-5.3, 10.8, 0.8), (1.4, 0.4, 3), MO2)
    box(n, (3.2, 1.3, -4.6), (4, 0.4, 2), MO)
    box(n, (-4, 1.3, -3.8), (3, 0.4, 2.4), MO2)
    for x in (-4.4, -3.2, 3.8, 4.6, 1.2):  # vines off the top
        vine(n, x, 14.4, -3.95 - (0.6 if abs(x) < 2 else 0), rng.uniform(3, 6))
    for k in range(3):  # cracks
        box(n, (rng.uniform(-4, 4), rng.uniform(5, 11), -3.95), (0.3, rng.uniform(1.6, 3), 0.2), DK, False, tilt=rng.uniform(-30, 30))
    for k in range(6):  # rubble
        a = k / 6 * math.tau + 0.3
        box(n, (math.cos(a) * 7.4, 0.5, math.sin(a) * 6.4), (rng.uniform(1.2, 2.2), rng.uniform(0.8, 1.4), rng.uniform(1.2, 2)), SH2 if k % 2 else SH, True, yaw=rng.uniform(0, 90))

    # ------------------------------------------------------------------ Treehouse
    n = "Treehouse"  # hut on a deck round a big tree, ladder, thatched roof, rope + bucket, lantern
    TZ = 3.0  # trunk z
    for i in range(6):  # buttress roots
        a = i / 6 * math.tau
        box(n, (math.cos(a) * 2.2, 1.3, TZ + math.sin(a) * 2.2), (1.2, 2.6, 2.8), BR2, True, 0, -math.degrees(a))
    box(n, (0, 11, TZ), (3.4, 22, 3.4), BR)
    for y in (4, 8.5, 19.5):
        box(n, (0, y, TZ), (3.6, 0.5, 3.6), BR2, False)  # bark rings
    # deck frame
    for z in (-5, 5):
        box(n, (0, 10.3, z), (12.4, 0.8, 0.9), BR2, False)
    for x in (-5, 5):
        box(n, (x, 10.3, 0), (0.9, 0.8, 12.4), BR2, False)
    for s in (-1, 1):  # struts from the trunk out to the deck
        rod(n, (s * 1.6, 5.5, TZ), (s * 5, 10, TZ), 0.8, BR2)
        rod(n, (s * 1.4, 5.5, TZ - 1.4), (s * 5, 10, -5), 0.8, BR2)
    for k in range(6):  # deck planks
        box(n, (-5 + k * 2, 11.2, 0), (1.9, 0.6, 12.4), PL if k % 2 == 0 else PL2)
    # railing (front gap for the ladder)
    for x, z in ((-6, -6), (6, -6), (-6, 6), (6, 6), (-6, 0), (6, 0), (0, 6), (-1.4, -6), (1.4, -6)):
        box(n, (x, 12.6, z), (0.5, 2.4, 0.5), BR2, False)
    box(n, (0, 13.7, 6), (12.4, 0.4, 0.4), BR, False)
    for x in (-6, 6):
        box(n, (x, 13.7, 0), (0.4, 0.4, 12.4), BR, False)
    for s in (-1, 1):
        box(n, (s * 3.7, 13.7, -6), (4.8, 0.4, 0.4), BR, False)
    # hut
    HZ = 0.8
    box(n, (0, 14.6, HZ), (7.4, 6, 6.4), PL)
    for x in (-3.2, -1.6, 1.6, 3.2):
        box(n, (x, 14.6, HZ - 3.25), (0.3, 6, 0.2), PL2, False)  # wall plank lines
    box(n, (0, 13.6, HZ - 3.3), (1.9, 4, 0.3), DK, False)  # doorway
    box(n, (0, 15.75, HZ - 3.45), (2.6, 0.4, 0.3), BR2, False)
    box(n, (2.5, 15.2, HZ - 3.3), (1.5, 1.5, 0.3), DK, False)  # window
    box(n, (2.5, 15.2, HZ - 3.45), (1.7, 0.25, 0.25), BR2, False)
    box(n, (2.5, 15.2, HZ - 3.45), (0.25, 1.7, 0.25), BR2, False)
    box(n, (-3.75, 15.2, HZ), (0.3, 1.5, 1.5), DK, False)  # side window
    # thatched roof
    box(n, (0, 17.75, HZ), (9.8, 0.5, 8.8), TH2, False)  # fringe
    for k, (w, d) in enumerate(((9.4, 8.4), (7.4, 6.6), (5.2, 4.6), (3.0, 2.6))):
        box(n, (0, 18.4 + k * 1.0, HZ), (w, 1.0, d), TH if k % 2 == 0 else TH2)
    box(n, (0, 22.2, HZ), (1.2, 0.8, 1.2), BR2, False)
    # canopy round the top of the trunk (behind the roof)
    for i, (dx, dy, dz, w, d) in enumerate(((0, 23.2, 4.2, 13, 9), (3.4, 24.8, 4.6, 7, 6.5), (-3.2, 24.4, 3.4, 6.5, 6), (0.4, 26.2, 4.4, 5.4, 5), (-4.6, 22.0, 6.2, 5, 5), (5, 22.2, 6.4, 5, 5))):
        box(n, (dx, dy, dz), (w, 2.4 if i < 4 else 2, d), [L1, L2, L3][i % 3])
    for s in (-1, 1):
        rod(n, (0, 20, TZ), (s * 4.6, 22.6, TZ + 2), 0.9, BR)
    for x, z in ((-6, 0.5), (6.2, 1), (-3.5, 8.3), (3.8, 8.4), (0.8, 8.6)):
        vine(n, x, 22.4, z, rng.uniform(3, 5.5))
    # ladder
    for s in (-1, 1):
        box(n, (s * 0.9, 5.9, -6.4), (0.4, 11.8, 0.4), BR2, False)
    for k in range(9):
        box(n, (0, 1.0 + k * 1.25, -6.4), (2.2, 0.3, 0.35), PL, False)
    # rope pulley + bucket off the right side
    rod(n, (6, 14.2, -2), (8.6, 14.8, -2), 0.6, BR2)
    box(n, (8.4, 9.2, -2), (0.25, 10.6, 0.25), ROPE, False)
    box(n, (8.4, 3.0, -2), (1.8, 1.6, 1.6), PL2, False, shape="Cylinder", tilt=90)
    box(n, (8.4, 3.85, -2), (0.2, 1.7, 1.7), BR2, False, shape="Cylinder", tilt=90)
    # lantern hanging at the door
    box(n, (-2.4, 16.6, HZ - 4.0), (0.25, 1.2, 0.25), DK, False)
    box(n, (-2.4, 15.5, HZ - 4.0), (0.9, 1.1, 0.9), FI2, False)
    box(n, (-2.4, 16.05, HZ - 4.0), (1.1, 0.3, 1.1), DK, False)
    box(n, (-2.4, 16.9, HZ - 3.6), (0.25, 0.25, 1.0), DK, False)
    for k in range(3):  # ferns at the foot
        a = k / 3 * math.tau + 0.6
        box(n, (math.cos(a) * 4.6, 0.6, TZ + math.sin(a) * 3.6), (2.6, 1.2, 2.2), [L1, L2, L3][k], True, yaw=math.degrees(a))

    # ------------------------------------------------------------------ WaterfallCliff
    n = "WaterfallCliff"  # mossy rock cliff, water sheet falling into a foamy pool, lily pads
    box(n, (0, 10.5, 5.5), (8, 21, 10), RK2)  # centre column (wet rock)
    for x, y, z, w, h, d, col in ((-8.6, 4.5, 4.5, 9.4, 9, 11, RK), (-8.2, 12, 5.6, 8.4, 6, 9.4, RK3), (-7.8, 18, 6.2, 7.4, 6, 8.4, RK),
                                  (-8.6, 22.2, 6.8, 5.4, 2.4, 6.2, RK2), (8.6, 4, 4.2, 9.4, 8, 11.6, RK3), (8.3, 10.5, 5.2, 8.6, 5, 10, RK),
                                  (7.9, 15.5, 6, 7.6, 5, 8.6, RK2), (8.4, 19, 6.6, 5.4, 2, 7.2, RK3), (-11, 1.4, -0.6, 3.6, 2.8, 3.2, RK2),
                                  (11.2, 1.2, -0.8, 3.4, 2.4, 3, RK)):
        box(n, (x, y, z), (w, h, d), col)
    for x, y, z, w, d in ((-9.8, 9.2, 1.6, 4, 3), (-8, 15.2, 3.4, 5, 2.4), (-8.4, 23.55, 6.4, 4.6, 5), (9.6, 8.2, 0.2, 5.6, 3),
                          (9.2, 13.2, 1.8, 4.6, 2.6), (8.6, 20.15, 6, 4.2, 5.4), (-2.8, 21.15, 8.6, 2.2, 3)):  # moss caps
        box(n, (x, y, z), (w, 0.4, d), MO if x < 0 else MO2)
    # water channel on top + the falling sheet
    for s in (-1, 1):
        box(n, (s * 3.6, 21.8, 5.5), (1.4, 1.6, 10), RK3)
    box(n, (0, 21.2, 5.0), (6, 0.5, 9.6), W1, False)
    box(n, (0, 21.7, 10.1), (6.4, 1.4, 1.4), RK3)
    box(n, (0, 21.1, -0.1), (6, 1.1, 1.1), W2, False, shape="Cylinder")  # rounded lip
    box(n, (0, 10.6, -0.35), (6, 21.2, 0.7), W1, False)
    for k, x in enumerate((-2.3, -1.2, 0, 1.1, 2.2)):
        L = rng.uniform(7, 15)
        box(n, (x, 21 - L / 2 - rng.uniform(0, 4), -0.75), (0.45, L, 0.15), W2 if k % 2 else FO, False)
    for k in range(7):  # foam at the base
        box(n, (-3.2 + k * 1.07, 0.7 + (k % 2) * 0.4, -1.0 - (k % 3) * 0.3), (1.6 + (k % 3) * 0.5,) * 3, FO, False, shape="Ball")
    box(n, (0, 1.0, -1.6), (9, 1.6, 3.4), FO, False, shape="Ellipsoid")
    # pool
    box(n, (0, 0.2, -6.6), (20, 0.4, 12), W3, False, shape="Ellipsoid")
    box(n, (0, 0.38, -6.6), (17, 0.3, 10), W1, False, shape="Ellipsoid")
    box(n, (0.5, 0.5, -4.6), (8, 0.15, 3.4), W2, False, shape="Ellipsoid")
    for k in range(13):  # rim rocks round the front of the pool
        a = math.radians(190 + k * 160 / 12)
        box(n, (math.cos(a) * 10.4, 0.6, -6.6 + math.sin(a) * 6.6), (rng.uniform(2, 3), rng.uniform(1, 1.8), rng.uniform(2, 2.6)), [RK, RK2, RK3][k % 3], True, yaw=-math.degrees(a))
    for x, z, d in ((-4.5, -8, 2.4), (3.6, -9.4, 2), (5.4, -6.4, 1.6)):  # lily pads
        box(n, (x, 0.6, z), (0.2, d, d), L1, False, shape="Cylinder", tilt=90)
    box(n, (-4.5, 0.9, -8), (0.7, 0.6, 0.7), c(255, 120, 180), False, shape="Ball")
    # bushes on ledges + vines down the faces
    for x, y, z, w in ((-10.4, 10, 0.6, 3), (-11, 15.8, 2.4, 2.6), (10.6, 9, -0.4, 3.2), (11, 13.9, 1.6, 2.6), (-8, 24.6, 7, 3.6), (9.6, 20.9, 4.4, 3)):
        box(n, (x, y, z), (w, 1.6, w * 0.9), L1)
        box(n, (x + 0.5, y + 1.0, z + 0.3), (w * 0.6, 1.0, w * 0.6), L3)
    for x, ytop, z, L in ((-5.2, 21, 0.8, 7), (-6.6, 15, 0.7, 4), (-11.5, 15, 0.7, 5), (5.4, 18, 1.5, 6), (6.6, 13, 0.0, 4), (11.6, 8, -0.8, 4), (-4.6, 9, -0.85, 5)):
        vine(n, x, ytop, z, L)

    # ------------------------------------------------------------------ ExplorerCamp
    n = "ExplorerCamp"  # A-frame tent, campfire with a cooking pot on a tripod, crates, barrel, log seats, flag
    TN, TN2 = c(206, 176, 114), c(170, 140, 88)
    TX, TZc = -3.0, 3.0
    TA = math.degrees(math.atan(5.6 / 8.6))
    for s in (-1, 1):  # tent sides
        box(n, (TX + s * 2.8, 4.3, TZc), (0.5, 10.3, 9), TN, False, tilt=s * TA)
        box(n, (TX + s * (5.6 - 0.55 * 0.6), 0.5, TZc), (0.6, 1.1, 9.1), TN2, False, tilt=s * TA)  # hem
        box(n, (TX + s * 2.3, 5.0, -1.6), (2.2, 5.8, 0.3), TN2, False, tilt=s * TA)  # tied-back flaps
    for j in range(7):  # dark opening (front) + back wall
        y = 0.6 + j * 1.2
        w = 11.2 * (1 - y / 8.6)
        box(n, (TX, y, -1.3), (max(0.6, w - 1.4), 1.25, 0.2), DK, False)
        box(n, (TX, y, 7.4), (max(0.6, w - 0.4), 1.25, 0.3), TN2, False)
    box(n, (TX, 8.8, TZc), (10, 0.6, 0.6), BR2, False, shape="Cylinder", yaw=90)  # ridge pole
    box(n, (TX, 4.4, -1.7), (0.45, 8.8, 0.45), BR2, False)
    box(n, (TX, 0.5, -3.3), (3.4, 1.0, 1.0), c(70, 110, 60), False, shape="Cylinder")  # rolled bedroll
    for x in (-1.0, 1.0):
        box(n, (TX + x, 0.5, -3.3), (0.3, 1.1, 1.1), BR2, False, shape="Cylinder")
    for s in (-1, 1):  # pegs + guy lines
        rod(n, (TX + s * 4.6, 1.6, -1.2), (TX + s * 7.0, 0.2, -2.6), 0.25, ROPE)
        box(n, (TX + s * 7.0, 0.4, -2.6), (0.4, 0.8, 0.4), BR2, False)
    # campfire
    FX, FZ = 5.4, -4.4
    for k in range(9):
        a = k / 9 * math.tau
        box(n, (FX + math.cos(a) * 1.9, 0.4, FZ + math.sin(a) * 1.9), (1.2, 0.8, 1.2), RK if k % 2 else RK3, True, shape="Rounded")
    for yw in (0, 60, 120):
        box(n, (FX, 0.5, FZ), (3.2, 0.7, 0.7), BR, False, shape="Cylinder", yaw=yw)
    spike(n, (FX, 0.6, FZ), 4.6, 2.3, [FI, FI2, FI3], tiers=3)
    spike(n, (FX + 0.7, 0.6, FZ + 0.2), 3.0, 1.4, [FI, FI2], tilt=-22, tiers=2)
    spike(n, (FX - 0.7, 0.6, FZ - 0.2), 2.8, 1.4, [FI, FI2], tilt=22, tiers=2)
    for k in range(4):
        box(n, (FX + rng.uniform(-1.2, 1.2), 0.9, FZ + rng.uniform(-1.2, 1.2)), (0.4, 0.4, 0.4), FI, False)
    for k in range(3):  # tripod
        a = k / 3 * math.tau + 0.5
        rod(n, (FX + math.cos(a) * 2.8, 0, FZ + math.sin(a) * 2.8), (FX, 8.8, FZ), 0.45, BR2)
    box(n, (FX, 8.1, FZ), (0.25, 1.4, 0.25), DK, False)
    box(n, (FX, 6.6, FZ), (1.6, 2.0, 2.0), c(60, 62, 70), False, shape="Cylinder", tilt=90)  # pot
    box(n, (FX, 7.45, FZ), (0.2, 2.2, 2.2), c(80, 82, 90), False, shape="Cylinder", tilt=90)
    # log seats + stump + backpack
    box(n, (FX + 3.6, 0.6, FZ - 2.4), (3.4, 1.2, 1.2), BR, True, shape="Cylinder", yaw=50)
    box(n, (FX - 3.2, 0.6, FZ - 3.0), (3.4, 1.2, 1.2), BR2, True, shape="Cylinder", yaw=-30)
    box(n, (FX + 4.4, 0.8, FZ + 3.4), (1.6, 1.8, 1.8), BR, True, shape="Cylinder", tilt=90)
    box(n, (FX + 4.4, 1.62, FZ + 3.4), (0.1, 1.4, 1.4), PL, False, shape="Cylinder", tilt=90)
    box(n, (1.2, 1.1, -7.4), (1.8, 2.2, 1.2), c(110, 120, 60), True, shape="Rounded", lean=-10)  # backpack
    box(n, (1.2, 1.8, -8.0), (1.4, 0.8, 0.3), c(90, 100, 50), False, lean=-10)
    box(n, (1.2, 2.3, -7.3), (2.0, 0.7, 0.7), c(70, 110, 60), False, shape="Cylinder")
    # crates + barrel + lantern + shovel
    CX = -10.4
    for (x, y, z, s, yw) in ((CX, 1.2, 1.2, 2.4, 0), (CX + 0.2, 1.2, 3.8, 2.4, 8), (CX + 0.1, 3.4, 2.4, 2.0, 18)):
        box(n, (x, y, z), (s, s, s), PL, True, yaw=yw)
        box(n, (x, y, z), (s + 0.12, s * 0.22, s + 0.12), PL2, False, yaw=yw)
        box(n, (x, y, z), (s * 0.22, s + 0.12, s + 0.12), PL2, False, yaw=yw)
    box(n, (CX + 0.3, 1.4, 7.0), (2.8, 2.2, 2.2), PL2, True, shape="Cylinder", tilt=90)
    for y in (0.6, 2.2):
        box(n, (CX + 0.3, y, 7.0), (0.25, 2.3, 2.3), c(80, 80, 88), False, shape="Cylinder", tilt=90)
    box(n, (CX + 0.1, 4.9, 2.4), (0.9, 1.0, 0.9), FI2, False)
    box(n, (CX + 0.1, 5.5, 2.4), (1.1, 0.3, 1.1), DK, False)
    rod(n, (CX + 1.8, 0.2, -0.4), (CX + 1.2, 4.6, 0.2), 0.3, BR2)  # shovel handle
    box(n, (CX + 1.85, 0.6, -0.45), (1.0, 1.2, 0.2), c(150, 150, 160), False, tilt=-8)
    # flag pole with a plain pennant
    GX, GZ = 4.6, 7.6
    box(n, (GX, 6.5, GZ), (0.5, 13, 0.5), BR2, False)
    box(n, (GX, 0.4, GZ), (1.6, 0.8, 1.6), RK2, True)
    for j in range(5):
        h = 2.4 * (1 - j / 5.5)
        box(n, (GX + 0.65 + j * 0.8, 11.6, GZ), (0.82, h, 0.2), c(230, 70, 50) if j else c(250, 210, 70), False)

    # ------------------------------------------------------------------ IdolTotem
    n = "IdolTotem"  # stacked painted carved faces (frog, grinning mask, bird) with wings + feather crest
    TE, OR, RD, YL, WH = c(60, 186, 170), c(244, 146, 50), c(214, 66, 52), c(252, 212, 70), c(244, 240, 226)
    box(n, (0, 0.6, 0), (6.4, 1.2, 6.4), ST2)
    box(n, (0, 1.5, 0), (5.2, 0.6, 5.2), ST)
    box(n, (1.6, 1.35, -2.6), (2.6, 0.35, 1.4), MO)
    # bottom face: frog
    box(n, (0, 4.0, 0), (4.2, 4.4, 4.0), TE)
    box(n, (0, 2.9, -2.1), (3.2, 0.8, 0.3), DK, False)
    for x in (-1.1, -0.35, 0.35, 1.1):
        box(n, (x, 3.15, -2.25), (0.45, 0.35, 0.2), WH, False)
    for s in (-1, 1):
        box(n, (s * 1.1, 5.2, -2.05), (0.3, 1.5, 1.5), YL, False, shape="Cylinder", yaw=90)
        box(n, (s * 1.1, 5.2, -2.25), (0.3, 0.7, 0.7), DK, False, shape="Cylinder", yaw=90)
        box(n, (s * 2.35, 2.6, -0.6), (0.5, 1.2, 2.2), TE, False)  # feet
    box(n, (0, 4.0, -2.2), (0.9, 0.7, 0.5), c(40, 140, 130), False)
    box(n, (0, 6.35, 0), (4.6, 0.6, 4.4), YL)
    # middle face: grinning mask with tongue
    box(n, (0, 8.6, 0), (3.8, 3.9, 3.8), OR)
    for s in (-1, 1):
        box(n, (s * 0.95, 9.4, -1.95), (1.2, 0.6, 0.2), WH, False, tilt=s * 15)
        box(n, (s * 0.95, 9.4, -2.05), (0.5, 0.5, 0.2), DK, False)
        box(n, (s * 2.15, 8.8, 0), (0.6, 1.8, 1.4), RD, False)  # ears
    box(n, (0, 10.1, -2.0), (3.6, 0.5, 0.3), RD, False)  # brow
    box(n, (0, 7.6, -1.95), (2.8, 0.9, 0.2), DK, False)
    for x in (-1.0, 0, 1.0):
        box(n, (x, 7.95, -2.05), (0.5, 0.3, 0.2), WH, False)
    box(n, (0, 6.95, -2.1), (1.0, 1.5, 0.35), RD, False)  # tongue
    box(n, (0, 10.85, 0), (4.4, 0.6, 4.2), YL)
    # top face: bird with a beak + wings
    box(n, (0, 13.0, 0), (3.6, 3.8, 3.6), RD)
    for s in (-1, 1):
        box(n, (s * 0.9, 13.8, -1.85), (0.3, 1.1, 1.1), WH, False, shape="Cylinder", yaw=90)
        box(n, (s * 0.9, 13.8, -2.0), (0.3, 0.5, 0.5), DK, False, shape="Cylinder", yaw=90)
        for j, (L, y, t, col) in enumerate(((5.6, 13.6, 12, TE), (4.6, 12.7, 24, YL), (3.6, 11.9, 36, OR))):
            box(n, (s * (1.6 + L / 2 * math.cos(math.radians(t))), y + L / 2 * math.sin(math.radians(t)) - 0.6, 0.2 - j * 0.15), (L, 1.0, 0.8), col, False, tilt=s * t)
    box(n, (0, 12.9, -2.4), (1.4, 1.1, 1.4), YL, False)  # beak
    box(n, (0, 12.2, -2.2), (1.0, 0.6, 1.0), OR, False)
    box(n, (0, 15.2, 0), (4.4, 0.7, 4.4), YL)
    for i in range(-2, 3):  # feather crest
        spike(n, (i * 0.7, 15.4, 0.3), 3.6 - abs(i) * 0.5, 1.0, [[TE, YL], [OR, YL], [RD, WH]][abs(i)], tilt=-i * 18, tiers=2)
    rod(n, (2.1, 1.8, -1.4), (2.1, 6.2, -1.9), 0.4, VN)  # a vine climbing the pole
    rod(n, (2.1, 6.2, -1.9), (0.8, 9.4, -2.0), 0.4, VN)
    box(n, (2.1, 4.6, -2.15), (0.9, 0.5, 0.7), L3, False)
    box(n, (1.3, 8.4, -2.15), (0.9, 0.5, 0.7), L3, False)
