"""Crystal mine set pieces (v4): MineEntrance, MineCart, SplitGeode, CrystalThrone, MinerCamp,
CrystalGolemStatue. Pivot bottom centre, front = -Z."""
import math


def build(box, spike, c, rng):
    C1, C2, C3, C4, WH = c(130, 230, 255), c(200, 150, 255), c(160, 255, 230), c(255, 170, 230), c(240, 250, 255)
    RK, RK2, RK3, AM, DK = c(80, 86, 110), c(64, 70, 92), c(100, 106, 130), c(118, 70, 190), c(16, 14, 24)
    WD, WD2, WD3, IR, IR2, GL = c(150, 100, 58), c(116, 76, 44), c(176, 124, 74), c(78, 80, 92), c(130, 134, 148), c(255, 214, 120)
    CV, CV2, FI, FI2 = c(226, 206, 160), c(196, 172, 124), c(255, 140, 40), c(255, 225, 100)
    XT = [[C1, C1, WH], [C2, C2, WH], [C3, C3, WH], [C4, C4, WH]]

    def aim(dx, dy, dz):
        """lean/yaw that point a spike's +Y along (dx, dy, dz)."""
        L = math.sqrt(dx * dx + dy * dy + dz * dz)
        lean = math.degrees(math.acos(max(-1, min(1, dy / L))))
        yaw = math.degrees(math.atan2(dx, dz)) if abs(dx) + abs(dz) > 1e-6 else 0
        return lean, yaw

    def xtal(n, pos, d, length, width, cols, tiers=3):
        lean, yaw = aim(*d)
        if tiers == 2:  # every crystal: two body tiers + a small bright tip
            tiers, cols = 3, [cols[0], cols[0], cols[-1]]
        spike(n, pos, length, width, cols, lean=lean, yaw=yaw, tiers=tiers)

    def cluster(n, pos, size, k=5, up=(0, 1, 0), spread=0.55, cols=None):
        for i in range(k):
            a = i / k * math.tau + rng.uniform(0, 0.6)
            main = i == 0
            d = (up[0] + (0 if main else math.cos(a) * spread), up[1], up[2] + (0 if main else math.sin(a) * spread))
            L = size * (1.0 if main else rng.uniform(0.45, 0.7))
            off = 0 if main else size * 0.12
            xtal(n, (pos[0] + math.cos(a) * off, pos[1], pos[2] + math.sin(a) * off), d, L, size * (0.3 if main else 0.22), cols or XT[i % 4], tiers=3)

    # ---------------------------------------------------------------- mine entrance
    n = "MineEntrance"  # timber-framed tunnel mouth in a rock face, crystals bursting out, rails running out
    for x, y, z, sx, sy, sz, col in ((-8.2, 6.0, 1.6, 8.0, 12.0, 7.0, RK), (8.0, 5.0, 1.8, 8.4, 10.0, 7.0, RK2), (0, 13.4, 1.6, 12, 5.6, 7.0, RK3),
                                    (-7.0, 13.6, 2.4, 6.4, 4.0, 5.6, RK2), (6.6, 11.6, 2.2, 6.4, 3.4, 5.6, RK), (-1.2, 17.0, 2.6, 7.0, 2.4, 4.6, RK),
                                    (-10.4, 1.6, -1.4, 3.6, 3.2, 3.4, RK3), (10.6, 1.2, -1.0, 3.2, 2.4, 3.0, RK3), (9.6, 7.8, 0.4, 3.6, 4.0, 3.2, RK3)):
        box(n, (x, y, z), (sx, sy, sz), col, True)
    box(n, (0, 5.2, 3.6), (8.0, 10.4, 2.0), DK, False)  # darkness inside the tunnel
    for sx in (-1, 1):
        box(n, (sx * 3.85, 5.2, 1.8), (0.6, 10.4, 3.8), c(36, 36, 48), False)  # dark tunnel walls
    box(n, (0, 0.05, 2.0), (7.4, 0.1, 5.0), c(46, 44, 52), False)
    for z, col in ((-1.6, WD), (2.0, WD2)):  # two timber frames (mouth + one deeper)
        for sx in (-1, 1):
            box(n, (sx * 3.3, 4.6, z), (1.3, 9.2, 1.3), col, False)
            box(n, (sx * 2.35, 8.0, z - 0.05), (0.6, 2.8, 0.6), col, False, tilt=sx * 45)
        box(n, (0, 9.6, z), (9.4, 1.5, 1.5), col, True)
    for k in range(4):  # boards above the lintel
        box(n, (-3.3 + k * 2.2, 11.0, -1.85), (2.0, 1.3, 0.3), WD3 if k % 2 else WD, False, tilt=rng.uniform(-4, 4))
    # crossed-pickaxe emblem plank (no text)
    box(n, (0, 12.6, -2.0), (4.6, 2.4, 0.4), WD2, False)
    for s in (-1, 1):
        t = s * 40
        box(n, (0, 12.5, -2.3), (0.35, 2.8, 0.25), WD3, False, tilt=t)
        box(n, (-math.sin(math.radians(t)) * 1.35, 12.5 + math.cos(math.radians(t)) * 1.35, -2.4), (1.9, 0.45, 0.3), IR2, False, tilt=t)
    # hanging lantern
    box(n, (2.0, 8.5, -1.75), (0.3, 0.8, 0.3), IR, False)
    box(n, (2.0, 7.95, -1.75), (1.1, 0.3, 1.1), IR, False)
    box(n, (2.0, 7.2, -1.75), (0.85, 1.2, 0.85), GL, False)
    box(n, (2.0, 6.5, -1.75), (1.0, 0.25, 1.0), IR, False)
    # rails running out of the mouth
    for k in range(7):
        box(n, (0, 0.18, 3.2 - k * 1.8), (4.4, 0.36, 0.9), WD2, False)
    for sx in (-1, 1):
        box(n, (sx * 1.45, 0.55, -2.3), (0.45, 0.45, 11.6), IR2, False)
    # crystals bursting out of the rock
    cluster(n, (-7.4, 15.4, 1.0), 9.0, 6, up=(-0.2, 1, -0.25), cols=[C1, C3, WH])
    cluster(n, (7.0, 13.2, 0.8), 7.5, 5, up=(0.3, 1, -0.3), cols=[C2, C4, WH])
    cluster(n, (-0.8, 18.0, 2.0), 5.0, 4, up=(0.1, 1, 0.2), cols=[C2, C2, WH])
    cluster(n, (-10.2, 3.2, -2.4), 4.6, 4, up=(-0.2, 1, -0.4), cols=[C3, C1, WH])
    cluster(n, (10.2, 2.4, -1.8), 4.2, 4, up=(0.2, 1, -0.5), cols=[C4, C2, WH])
    cluster(n, (9.2, 9.8, -1.2), 3.6, 3, up=(0.5, 1, -0.6), cols=[C1, C1, WH])
    for k, (x, y, t) in enumerate(((-6.0, 7.0, 25), (-9.2, 9.6, -30), (6.6, 6.2, -20), (5.4, 3.4, 40))):  # crystal veins in the rock face
        box(n, (x, y, -1.95), (1.3, 1.3, 0.5), [C1, C2, C4, C3][k], False, tilt=45 + t * 0.3)
        box(n, (x + 0.9, y - 0.8, -1.9), (0.8, 0.8, 0.4), WH, False, tilt=45)
    for i in range(4):  # glowing crystals deep in the tunnel
        xtal(n, (-2.6 + i * 1.7, 0.1, 3.0), (rng.uniform(-0.4, 0.4), 1, -0.3), rng.uniform(1.6, 2.8), 0.8, [C1 if i % 2 else C3, WH], tiers=2)
    for x, z, s in ((-6.2, -4.6, 1.6), (5.6, -5.2, 1.2), (-4.4, -6.4, 1.0)):
        box(n, (x, s / 2, z), (s * 1.3, s, s * 1.1), RK3, True, yaw=rng.uniform(0, 60))

    # ---------------------------------------------------------------- mine cart on rails
    n = "MineCart"  # an ore cart heaped with crystals on a rail stretch, buffer stop, lantern post
    for k in range(11):
        box(n, (-10 + k * 2, 0.18, 0), (0.9, 0.36, 5.2), WD2 if k % 2 else WD, False)
    for sz in (-1, 1):
        box(n, (0, 0.6, sz * 1.7), (22, 0.5, 0.5), IR2, False)
    for sx in (-1, 1):  # wheels
        for sz in (-1, 1):
            box(n, (sx * 2.7, 2.05, sz * 1.7), (0.6, 2.5, 2.5), IR, False, shape="Cylinder", yaw=90)
            box(n, (sx * 2.7, 2.05, sz * 2.05), (0.3, 1.0, 1.0), IR2, False, shape="Cylinder", yaw=90)
    box(n, (0, 3.0, 0), (8.0, 0.9, 3.6), IR)  # chassis
    for k, (w, d, col) in enumerate(((8.4, 4.4, WD), (9.0, 4.9, WD2), (9.6, 5.4, WD))):
        box(n, (0, 4.05 + k * 1.15, 0), (w, 1.2, d), col, False)
    box(n, (0, 7.35, 0), (10.2, 0.6, 6.0), IR2)  # iron rim
    for x in (-4.6, -1.5, 1.5, 4.6):  # iron straps + rivets
        box(n, (x * (1 + 0.0), 5.2, -2.62), (0.6, 3.6, 0.3), IR, False, lean=-6)
        box(n, (x * (1 + 0.0), 5.2, 2.62), (0.6, 3.6, 0.3), IR, False, lean=6)
        box(n, (x, 6.4, -2.85), (0.3, 0.3, 0.2), IR2, False)
        box(n, (x, 4.2, -2.62), (0.3, 0.3, 0.2), IR2, False)
    for sx in (-1, 1):
        box(n, (sx * 4.3, 5.2, 0), (0.3, 3.6, 5.2), IR, False, tilt=-sx * 6)
        box(n, (sx * 4.6, 3.0, 0), (1.2, 0.6, 0.6), IR, False)  # coupling
    box(n, (0, 7.7, 0), (9.2, 0.8, 5.0), AM, False)  # crystal heap bed
    for i in range(13):
        x = rng.uniform(-3.6, 3.6)
        z = rng.uniform(-1.6, 1.6)
        L = 7.0 - abs(x) * 0.9 + rng.uniform(-0.6, 0.8)
        xtal(n, (x, 7.6, z), (x * 0.12 + rng.uniform(-0.2, 0.2), 1, z * 0.22 + rng.uniform(-0.2, 0.2)), max(2.4, L), rng.uniform(1.3, 1.8), XT[i % 4], tiers=3 if L > 4 else 2)
    for x, z in ((-3.2, -3.9), (-1.6, -4.6)):  # crystals spilled on the ground
        xtal(n, (x, 0, z), (rng.uniform(-0.6, 0.6), 1, -0.5), 1.8, 0.9, [C2, WH], tiers=2)
    # buffer stop
    for sz in (-1, 1):
        box(n, (10.4, 1.6, sz * 1.7), (1.2, 3.2, 1.2), WD2, False)
        box(n, (9.4, 1.0, sz * 1.7), (2.6, 0.7, 0.7), WD, False, tilt=-35)
    box(n, (10.2, 3.0, 0), (1.5, 1.5, 5.4), WD)
    box(n, (9.4, 3.0, -1.3), (0.4, 1.2, 1.2), c(220, 60, 60), False, shape="Cylinder")
    box(n, (9.4, 3.0, 1.3), (0.4, 1.2, 1.2), c(220, 60, 60), False, shape="Cylinder")
    # lantern post at the other end
    box(n, (-10.2, 0.5, -3.2), (1.8, 1.0, 1.8), RK3)
    box(n, (-10.2, 4.2, -3.2), (0.7, 7.4, 0.7), WD)
    box(n, (-9.3, 7.6, -3.2), (2.4, 0.5, 0.5), WD)
    box(n, (-8.4, 6.9, -3.2), (0.25, 0.9, 0.25), IR, False)
    box(n, (-8.4, 6.3, -3.2), (1.1, 0.3, 1.1), IR, False)
    box(n, (-8.4, 5.55, -3.2), (0.85, 1.2, 0.85), GL, False)
    box(n, (-8.4, 4.85, -3.2), (1.0, 0.25, 1.0), IR, False)

    # ---------------------------------------------------------------- split geode
    n = "SplitGeode"  # a giant geode cracked open: an upright half-shell lined with amethyst, the other half fallen in front
    R, CY, CZ = 7.6, 8.8, 0.6
    for phi, M in ((-72, 3), (-36, 5), (0, 7), (36, 5), (72, 3)):
        p = math.radians(phi)
        for j in range(M):
            th = (j + 0.5) / M * math.pi
            for rad, T, col in ((R - 1.1, 2.2, RK if (j + M) % 2 else RK2), (R - 2.5, 0.6, AM)):
                pos = (rad * math.cos(p) * math.cos(th), CY + rad * math.sin(p), CZ + rad * math.cos(p) * math.sin(th))
                w = rad * math.cos(p) * math.pi / M * 1.25 + 0.4
                box(n, pos, (w, R * math.pi / 5 * 1.12, T), col, col != AM, yaw=90 - math.degrees(th), lean=-phi)
    for k in range(18):  # agate band round the broken rim
        a = k / 18 * math.tau
        rm = R - 1.3
        box(n, (rm * math.cos(a), CY + rm * math.sin(a), CZ - 0.2), (rm * math.tau / 18 * 1.15, 2.7, 0.5), WH if k % 2 else C1, False, tilt=math.degrees(a) - 90)
    for k in range(12):  # amethyst points lining the inside, aimed at the middle
        phi = math.radians(rng.uniform(-60, 55))
        th = math.radians(rng.uniform(25, 155))
        rad = R - 2.6
        pos = (rad * math.cos(phi) * math.cos(th), CY + rad * math.sin(phi), CZ + rad * math.cos(phi) * math.sin(th))
        d = (-pos[0] + rng.uniform(-1.5, 1.5), CY - pos[1] + rng.uniform(-1.5, 1.5), CZ - 1.5 - pos[2])
        xtal(n, pos, d, rng.uniform(2.6, 4.2), rng.uniform(1.2, 1.7), [[AM, C2, WH], [C2, C4, WH], [C2, WH]][k % 3], tiers=2)
    box(n, (0, 1.0, 2.6), (12.0, 2.0, 7.0), RK2)  # rock bed under the shell
    box(n, (0, 2.4, 3.6), (8.0, 1.2, 5.0), RK)
    # the fallen half, lying open-face-up in front
    FX, FY, FZ, r2 = -4.0, 4.2, -5.4, 4.0
    for phi, M in ((-62, 4), (-24, 7)):
        p = math.radians(phi)
        for j in range(M):
            th = j / M * math.tau
            for rad, T, col in ((r2 - 0.7, 1.4, RK if j % 2 else RK2), (r2 - 1.6, 0.4, AM)):
                pos = (FX + rad * math.cos(p) * math.cos(th), FY + rad * math.sin(p), FZ + rad * math.cos(p) * math.sin(th))
                w = rad * math.cos(p) * math.tau / M * 1.2 + 0.3
                box(n, pos, (w, r2 * math.pi / 4 * 1.05, T), col, False, yaw=90 - math.degrees(th), lean=-phi)
    for k in range(10):
        a = k / 10 * math.tau
        box(n, (FX + (r2 - 0.8) * math.cos(a), FY + 0.05, FZ + (r2 - 0.8) * math.sin(a)), (r2 * math.tau / 10 * 1.05, 0.5, 1.7), WH if k % 2 else C1, False, yaw=-math.degrees(a) + 90)
    for k in range(4):
        a = k / 4 * math.tau
        xtal(n, (FX + math.cos(a) * 1.2, FY - 1.8, FZ + math.sin(a) * 1.2), (math.cos(a) * 0.4, 1, math.sin(a) * 0.4), 3.0 if k else 3.8, 1.3, [[C2, WH], [C4, WH], [AM, C2, WH]][k % 3], tiers=2)
    for x, z, s in ((5.6, -4.4, 1.8), (3.4, -6.4, 1.2), (8.0, -1.6, 1.4)):  # broken shell bits
        box(n, (x, s / 2, z), (s * 1.4, s, s * 1.2), RK, True, yaw=rng.uniform(0, 90))
        box(n, (x, s + 0.05, z), (s * 1.0, 0.25, s * 0.8), AM, False, yaw=rng.uniform(0, 90))

    # ---------------------------------------------------------------- crystal throne
    n = "CrystalThrone"  # a crystal-backed throne on a stepped dais, glowing orbs, crystal braziers
    for k, (w, d, zc, col) in enumerate(((17, 14, 0, RK2), (13, 10.6, 1.0, RK), (9.6, 7.6, 1.8, RK3))):
        box(n, (0, 0.5 + k, zc), (w, 1, d), col)
        for i in range(3):  # glowing inlays on each riser
            box(n, ((i - 1) * w * 0.3, 0.5 + k, zc - d / 2 - 0.05), (1.6, 0.35, 0.2), [C1, C2, C3][k], False)
    Y0 = 3.0
    box(n, (0, Y0 + 1.2, 2.2), (6.4, 2.4, 5.0), RK3)  # seat block
    box(n, (0, Y0 + 2.75, 1.9), (5.6, 0.7, 4.2), C2, True)  # cushion
    box(n, (0, Y0 + 2.75, -0.25), (5.6, 0.6, 0.3), WH, False)
    box(n, (0, Y0 + 5.6, 4.3), (6.6, 8.0, 1.6), RK3)  # back slab
    box(n, (0, Y0 + 5.6, 3.45), (5.0, 6.4, 0.3), AM, False)
    box(n, (0, Y0 + 6.4, 3.25), (2.2, 2.2, 0.6), C4, False, tilt=45)  # glowing diamond gem
    box(n, (0, Y0 + 6.4, 3.35), (3.0, 3.0, 0.3), WH, False, tilt=45)
    for i, (x, L, w, t) in enumerate(((0, 13, 3.2, 0), (-2.2, 10, 2.4, 14), (2.2, 10, 2.4, -14), (-3.6, 7.5, 1.9, 30), (3.6, 7.5, 1.9, -30))):
        spike(n, (x, Y0 + 3.0, 4.6), L, w, [C1, C1, C3, WH] if i == 0 else [[C2, C2, WH], [C1, C1, WH]][i % 2], tilt=t, tiers=4 if i == 0 else 3)
    for sx in (-1, 1):  # armrests with orbs
        box(n, (sx * 3.6, Y0 + 2.2, 1.6), (1.4, 2.2, 4.6), RK)
        box(n, (sx * 3.6, Y0 + 3.45, 1.6), (1.7, 0.4, 4.9), C1, False)
        box(n, (sx * 3.6, Y0 + 4.0, -0.5), (1.1, 0.7, 1.1), RK2, False)
        box(n, (sx * 3.6, Y0 + 4.9, -0.5), (1.6, 1.6, 1.6), C3, False, shape="Ball")
    for sx in (-1, 1):  # crystal braziers on the front corners
        x, z = sx * 7.0, -5.4
        box(n, (x, 1.0 + 1.6, z), (1.6, 3.2, 1.6), RK)
        box(n, (x, 4.5, z), (2.8, 0.8, 2.8), RK3)
        box(n, (x, 4.1, z), (2.2, 0.4, 2.2), RK2, False)
        cluster(n, (x, 4.8, z), 4.2, 4, cols=[C1, C3, WH])
    for sx in (-1, 1):  # crystal clumps behind
        cluster(n, (sx * 6.2, 2.0, 4.6), 5.0, 4, up=(sx * 0.4, 1, 0.3), cols=[C2, C4, WH])

    # ---------------------------------------------------------------- miner camp
    n = "MinerCamp"  # canvas tent, campfire, lantern post, barrel of pickaxes, crates with crystals
    TX, TZ, TW, TH = -5.0, 3.0, 4.2, 6.0
    ang = math.degrees(math.atan2(TH, TW))
    L = math.hypot(TW, TH)
    nx, ny = math.sin(math.radians(ang)), math.cos(math.radians(ang))
    for sx in (-1, 1):
        box(n, (TX + sx * (TW / 2 + nx * 0.2), TH / 2 + ny * 0.2, TZ), (L, 0.4, 8.0), CV if sx < 0 else CV2, False, tilt=-sx * ang)
        box(n, (TX + sx * (TW / 2 + nx * 0.35), TH / 2 + ny * 0.35, TZ), (L * 0.96, 0.32, 1.2), c(200, 80, 60), False, tilt=-sx * ang)  # stripe
    for k in range(10):  # dark inside of the tent opening
        y = 0.3 + k * 0.56
        w = 2 * (TW * (1 - (y + 0.28) / TH)) - 0.1
        box(n, (TX, y, TZ - 3.2), (max(0.4, w), 0.58, 0.3), c(34, 28, 24), False)
        box(n, (TX, y, TZ + 3.7), (max(0.4, w + 0.2), 0.58, 0.3), CV2, False)  # closed back
    for dz in (-4.1, 4.1):  # crossed poles
        for sx in (-1, 1):
            box(n, (TX + sx * 1.9, TH / 2 + 0.6, TZ + dz), (0.45, L + 1.6, 0.45), WD2, False, tilt=sx * (90 - ang))
    box(n, (TX, TH + 0.25, TZ), (0.5, 0.5, 9.4), WD2, False)  # ridge pole
    for sx in (-1, 1):  # guy ropes + pegs
        box(n, (TX + sx * (TW + 1.2), 0.4, TZ - 4.4), (0.35, 0.8, 0.35), WD, False)
    # campfire
    FX, FZ = -3.6, -5.2
    for k in range(8):
        a = k / 8 * math.tau
        box(n, (FX + math.cos(a) * 1.9, 0.4, FZ + math.sin(a) * 1.9), (1.0, 0.8, 1.0), RK3 if k % 2 else RK, True, yaw=-math.degrees(a))
    for k in range(3):
        box(n, (FX, 0.5, FZ), (3.0, 0.7, 0.7), WD2, False, shape="Cylinder", yaw=k * 60)
    box(n, (FX, 0.9, FZ), (2.2, 1.0, 2.2), c(255, 90, 30), False, shape="Ellipsoid")  # embers
    spike(n, (FX, 0.8, FZ), 3.6, 1.6, [FI, FI, FI2], tiers=3)  # flames
    for k in range(3):
        a = k / 3 * math.tau + 0.5
        xtal(n, (FX + math.cos(a) * 0.6, 0.8, FZ + math.sin(a) * 0.6), (math.cos(a) * 0.4, 1, math.sin(a) * 0.4), 2.2, 1.0, [FI, FI2, FI2], tiers=3)
    box(n, (FX - 3.6, 0.7, FZ - 1.4), (4.2, 1.4, 1.4), WD, False, shape="Cylinder", yaw=20)  # log seat
    # lantern post
    PX, PZ = 0.4, -1.4
    box(n, (PX, 0.5, PZ), (2.0, 1.0, 2.0), RK3)
    box(n, (PX, 6.0, PZ), (0.8, 11.0, 0.8), WD)
    box(n, (PX + 1.3, 11.0, PZ), (3.2, 0.6, 0.6), WD)
    box(n, (PX + 0.7, 10.2, PZ), (0.4, 1.8, 0.4), WD, False, tilt=45)
    box(n, (PX + 2.4, 10.3, PZ), (0.25, 0.9, 0.25), IR, False)
    box(n, (PX + 2.4, 9.7, PZ), (1.5, 0.35, 1.5), IR, False)
    box(n, (PX + 2.4, 9.95, PZ), (0.9, 0.4, 0.9), IR, False)
    box(n, (PX + 2.4, 8.75, PZ), (1.15, 1.6, 1.15), GL, False)
    for sx in (-1, 1):
        for sz in (-1, 1):
            box(n, (PX + 2.4 + sx * 0.6, 8.75, PZ + sz * 0.6), (0.2, 1.6, 0.2), IR, False)
    box(n, (PX + 2.4, 7.85, PZ), (1.4, 0.3, 1.4), IR, False)
    # barrel full of pickaxes + a shovel
    BX, BZ = 7.0, -0.6
    box(n, (BX, 1.8, BZ), (3.6, 3.2, 3.2), WD, True, shape="Cylinder", tilt=90)
    for y in (0.7, 2.9):
        box(n, (BX, y, BZ), (0.35, 3.3, 3.3), IR, False, shape="Cylinder", tilt=90)
    for k, (dx, dz, t, ln) in enumerate(((-0.6, -0.4, 12, 0), (0.6, 0.3, -14, 1), (0.1, 0.8, 4, 0))):
        hx, hz = BX + dx, BZ + dz
        box(n, (hx - math.sin(math.radians(t)) * 2.4, 4.2, hz), (0.45, 5.0, 0.45), WD3, False, tilt=t)
        tx, ty = hx - math.sin(math.radians(t)) * 4.6, 6.4
        if ln == 0:  # pickaxe head (curved)
            for s in (-1, 1):
                box(n, (tx + s * 0.85, ty - 0.15, hz), (1.8, 0.5, 0.5), IR2, False, tilt=t + s * 12)
        else:  # shovel blade
            box(n, (tx, ty, hz), (1.4, 1.7, 0.3), IR2, False, tilt=t)
    # crates (one open with crystals)
    for k, (x, y, z, s, yw) in enumerate(((7.4, 1.5, 4.4, 3.0, 0), (4.2, 1.4, 5.2, 2.8, 15), (6.6, 4.4, 4.6, 2.8, -12))):
        box(n, (x, y, z), (s, s, s), WD3, k != 2, yaw=yw)
        for d in (-1, 1):
            box(n, (x, y + d * (s / 2 - 0.2), z), (s + 0.1, 0.4, s + 0.1), WD2, False, yaw=yw)
        b = math.radians(yw)
        fx, fz = -math.sin(b) * (s / 2 + 0.05), -math.cos(b) * (s / 2 + 0.05)
        box(n, (x + fx, y, z + fz), (s * 1.2, 0.45, 0.2), WD2, False, yaw=yw, tilt=45)
    cluster(n, (6.6, 5.6, 4.6), 3.6, 4, cols=[C1, C2, WH])
    for x, z in ((0.4, 2.4), (1.6, 3.4)):  # loose crystals + a sack
        xtal(n, (x, 0, z), (rng.uniform(-0.5, 0.5), 1, rng.uniform(-0.5, 0.5)), 2.2, 1.0, [C3, WH], tiers=2)
    box(n, (-0.6, 1.1, 4.6), (2.2, 2.2, 2.0), CV2, False, shape="Ellipsoid")
    box(n, (-0.6, 2.3, 4.6), (0.8, 0.5, 0.8), c(160, 130, 90), False)

    # ---------------------------------------------------------------- crystal golem statue
    n = "CrystalGolemStatue"  # a hulking rock golem with crystal growths, glowing core and eyes, on a plinth
    box(n, (0, 0.6, 0), (16, 1.2, 10.4), RK2)
    box(n, (0, 2.0, 0), (14.4, 1.6, 9.0), RK)
    for i in range(4):
        box(n, (-5.4 + i * 3.6, 2.0, -4.55), (1.6, 0.4, 0.2), C1, False)
    G = 2.8
    for sx in (-1, 1):
        box(n, (sx * 2.2, G + 0.7, -0.4), (3.2, 1.4, 4.0), RK3)  # feet
        box(n, (sx * 2.2, G + 3.1, 0.3), (2.8, 3.6, 2.9), RK)  # legs
    box(n, (0, G + 5.6, 0.4), (6.4, 1.8, 3.8), RK2)  # hips
    box(n, (0, G + 9.6, 0.6), (8.6, 6.8, 5.6), RK, lean=-8)  # torso
    box(n, (0, G + 10.2, -2.35), (3.4, 3.4, 0.6), RK2, False, lean=-8)  # core socket
    box(n, (0, G + 10.2, -2.65), (2.4, 2.4, 0.9), C1, False, shape="Ellipsoid", lean=-8)  # glowing core
    for k, (x, y, t) in enumerate(((-2.8, 11.8, 30), (2.6, 8.8, -40), (-2.0, 8.0, 70))):  # glowing cracks
        box(n, (x, G + y, -2.2 + (y - 10) * 0.12), (0.35, 1.8, 0.2), C1, False, tilt=t, lean=-8)
    for sx in (-1, 1):
        box(n, (sx * 5.6, G + 12.0, 0.4), (3.6, 3.4, 4.2), RK2)  # shoulders
        box(n, (sx * 6.1, G + 8.8, 0.0), (2.6, 4.2, 2.8), RK3, tilt=sx * 6)  # upper arm
        box(n, (sx * 6.6, G + 5.4, -0.6), (3.2, 3.6, 3.4), RK, tilt=sx * 4)  # forearm
        box(n, (sx * 6.8, G + 1.7, -0.9), (3.8, 3.4, 4.0), RK3)  # fist on the plinth
        for j in range(3):
            box(n, (sx * 6.8 + (j - 1) * 1.1, G + 2.4, -2.95), (0.9, 0.9, 0.3), RK2, False)  # knuckles
        cluster(n, (sx * 5.8, G + 13.6, 0.6), 4.6, 4, up=(sx * 0.45, 1, 0.2), cols=[C2, C4, WH] if sx < 0 else [C1, C3, WH])
    box(n, (0, G + 13.6, -1.6), (3.6, 3.0, 3.2), RK3)  # head (sunk between the shoulders)
    box(n, (0, G + 14.7, -3.25), (4.0, 0.8, 0.8), RK2, False)  # brow
    for sx in (-1, 1):
        box(n, (sx * 0.85, G + 13.9, -3.25), (0.9, 0.55, 0.2), C3, False)  # eyes
    box(n, (0, G + 12.7, -3.25), (2.0, 0.4, 0.2), RK2, False)
    cluster(n, (0, G + 15.0, -1.2), 3.0, 3, up=(0, 1, 0.15), cols=[C1, WH])
    for k, (x, y, L) in enumerate(((-1.6, 12.4, 7.0), (1.8, 11.4, 6.0), (0.2, 9.0, 5.0))):  # big growths out of the back
        xtal(n, (x, G + y, 3.2), (x * 0.15, 1, 0.6), L, 2.0, [[C2, C4, WH], [C1, C3, WH], [C2, WH]][k], tiers=3)
