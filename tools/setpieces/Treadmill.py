"""TREADMILL LEVEL LOOKS: one sculpted machine per treadmill level (Lv1 .. Lv10), each a big step up.
bash tools/bake_setpieces.sh Treadmill   ->  Models/Props_v4/Treadmill/pr_Treadmill_Lv<N>.*
then  python tools/treadmill_looks.py  ->  src/shared/TreadmillLooks.luau (the live glow parts + effects).
Treadmill-pivot space, front/console = -Z, ground = y -0.4. The live Belt (y 0.45, 4.6 x 10.8), Slats and the
upgrade screen (TreadSign at (0, 5, -4.6), tilted -20 about X, 5.2 x 3.4) stay real parts: nothing sits over
the belt (|x| < 2.4) below y 8 except the dash at the front, and the screen housing is always at (0, 4.87, -4.957).
mat="Neon" parts are NOT baked: they're built live as glowing Neon (trims, gems, lights).
tag="fx:<Kind>" parts are NOT baked either: they mark where a live effect goes (Fire, Sparkle, Snow, Stars,
Smoke). Their colour = the effect colour.
Themes: 1 Starter (wood) -> 2 Sport (blue) -> 3 Turbo (lime) -> 4 Blaze (orange, exhausts) -> 5 Racer (red,
fenders, flames) -> 6 Cyber (neon, speakers) -> 7 Frost (ice spikes, wings) -> 8 Royal (gold, gems, crown) ->
9 Galaxy (halo, planets, crystals) -> 10 Legend (angel wings, crowned arch, rocket boosters).
"""
import math


def build(box, spike, c, rng):
    DECK = c(34, 36, 44)

    def neon(n, pos, size, col, shape="Block", tilt=0.0, yaw=0.0, lean=0.0):
        box(n, pos, size, col, False, tilt, yaw, shape, lean, mat="Neon")

    def fx(n, kind, pos, col):
        box(n, pos, (0.4, 0.4, 0.4), col, False, mat="ForceField", tag="fx:" + kind)

    def chassis(n, M, M2, T, glow=None, pod_h=1.6, grips=None):
        """the sculpted body every level shares: side pods, nose, rear bumper, console towers, dash, bars"""
        grips = grips or DECK
        box(n, (0, 0.0, 0.2), (5.4, 0.8, 12.2), DECK)  # deck under the belt
        for s in (-1, 1):
            box(n, (s * 3.2, -0.4 + pod_h / 2, 0.1), (1.6, pod_h, 12.2), M, shape="Rounded")  # side pods
            box(n, (s * 3.2, pod_h - 0.35, 0.1), (1.2, 0.2, 11.6), T, False)  # pod top trim
            box(n, (s * 3.05, 3.1, -5.35), (1.0, 5.4, 1.3), M2, shape="Rounded")  # console towers
            box(n, (s * 3.05, 4.25, -3.7), (0.55, 0.55, 3.2), T, False)  # handlebars
            box(n, (s * 3.05, 4.25, -2.45), (0.75, 0.75, 1.2), grips, False, shape="Rounded")  # grips
            if glow:
                neon(n, (s * 3.2, pod_h - 0.2, 0.1), (0.45, 0.12, 11.0), glow)  # glowing pod line
                neon(n, (s * 3.62, 3.1, -5.35), (0.12, 4.2, 0.5), glow)  # glowing tower edge
        box(n, (0, 0.35, -6.35), (6.9, 1.5, 1.5), M, shape="Rounded")  # nose
        box(n, (0, 0.05, 6.45), (6.9, 0.9, 1.1), M2, shape="Rounded")  # rear bumper
        box(n, (0, 4.87, -4.957), (5.8, 4.0, 0.6), M2, lean=-20)  # screen housing
        box(n, (0, 7.15, -5.35), (7.0, 0.9, 1.5), M, shape="Rounded")  # top cap
        if glow:
            neon(n, (0, 6.75, -4.62), (5.6, 0.14, 0.14), glow, lean=-20)  # light bar over the screen
            for s in (-1, 1):
                neon(n, (s * 2.0, 0.2, 7.0), (1.2, 0.35, 0.12), c(255, 40, 40))  # tail lights

    def gem(n, pos, d, col, live=True):
        if live:
            neon(n, pos, (d, d, d), col, "Ball")
        else:
            box(n, pos, (d, d, d), col, False, shape="Ball")

    def wing(n, s, root, feathers, cols):
        """a fan of feathers rising up and out from root (x, y, z) on side s: (length, angle deg, width)"""
        for j, (L_, a, w) in enumerate(feathers):
            r = math.radians(a)
            cx, cy = root[0] + s * math.cos(r) * L_ / 2, root[1] + math.sin(r) * L_ / 2
            box(n, (cx, cy, root[2] + j * 0.35), (L_, w, 0.6), cols[j % len(cols)], False, tilt=s * a, shape="Rounded")

    def arch(n, z, R, y0, cols, k_n=15, d=1.0, glow=None):
        """a ring arch over the back of the belt (high: you run underneath it)"""
        for k in range(k_n):
            a = k / (k_n - 1) * math.pi
            p = (math.cos(a) * R, y0 + math.sin(a) * R, z)
            box(n, p, (d, d, d), cols[k % len(cols)], False, tilt=math.degrees(a))
            if glow and k % 2 == 1:
                neon(n, (p[0], p[1], z - d * 0.55), (d * 0.5, d * 0.5, 0.1), glow, tilt=math.degrees(a))
        for s in (-1, 1):
            box(n, (s * R, (y0 - 0.4) / 2 + 0.6, z), (d * 1.1, y0 - 0.2, d * 1.1), cols[0])

    # ---------------------------------------------------------------- Lv1 STARTER: a workshop wood build
    n = "Lv1"
    WOOD, WOOD2, IRON, ROPE = c(156, 108, 64), c(118, 80, 46), c(96, 98, 104), c(206, 176, 116)
    chassis(n, WOOD, WOOD2, IRON, grips=ROPE)
    for z in (-3.5, 0, 3.5):  # iron brackets on the pods
        for s in (-1, 1):
            box(n, (s * 4.02, 0.4, z), (0.1, 1.2, 0.5), IRON, False)
    for x in (-2.2, 0, 2.2):  # nail heads on the cap
        box(n, (x, 7.62, -5.35), (0.3, 0.12, 0.3), IRON, False)

    # ---------------------------------------------------------------- Lv2 SPORT: blue + white, first glow
    n = "Lv2"
    BLUE, NAVY, WHITE, CYAN = c(50, 130, 255), c(30, 40, 70), c(235, 240, 250), c(80, 200, 255)
    chassis(n, BLUE, NAVY, WHITE, CYAN)
    for s in (-1, 1):
        box(n, (s * 4.02, 0.5, -1), (0.1, 0.35, 9), WHITE, False)  # side stripe

    # ---------------------------------------------------------------- Lv3 TURBO: lime + carbon, vents, fins
    n = "Lv3"
    LIME, CARB, GREY, GLOW3 = c(120, 220, 60), c(28, 30, 32), c(200, 205, 210), c(170, 255, 60)
    chassis(n, CARB, CARB, GREY, GLOW3)
    for s in (-1, 1):
        box(n, (s * 3.2, 0.5, -1.5), (1.65, 0.7, 7), LIME, False, shape="Rounded")  # lime pod panels
        for k in range(4):
            box(n, (s * 4.02, 0.55, 2.4 + k * 0.7), (0.1, 0.45, 0.35), c(10, 10, 12), False)  # vents
        box(n, (s * 3.3, 1.9, 5.6), (0.35, 1.4, 1.6), LIME, False, tilt=-s * 10)  # rear fins
    box(n, (0, 7.65, -5.35), (2.4, 0.3, 1.0), LIME, False)

    # ---------------------------------------------------------------- Lv4 BLAZE: orange + black, exhausts, smoke
    n = "Lv4"
    ORG, BLK, YEL, GLOW4 = c(255, 130, 20), c(30, 28, 30), c(255, 210, 40), c(255, 160, 40)
    chassis(n, ORG, BLK, YEL, GLOW4, pod_h=1.8)
    for k in range(7):  # hazard chevrons on the pods
        for s in (-1, 1):
            box(n, (s * 4.03, 0.6, -4.5 + k * 1.5), (0.1, 0.7, 0.6), BLK if k % 2 else YEL, False)
    for s in (-1, 1):  # twin exhausts out the back of each pod
        for dx in (-0.35, 0.35):
            box(n, (s * 3.2 + dx, 0.75, 6.75), (1.4, 0.55, 0.55), c(180, 180, 190), False, shape="Cylinder", yaw=90)
        fx(n, "Smoke", (s * 3.2, 0.75, 7.5), c(120, 120, 120))
    box(n, (0, 7.15, -6.15), (0.3, 1.1, 1.1), BLK, False, shape="Cylinder", yaw=90)  # turbo fan
    for k in range(4):
        box(n, (0, 7.15, -6.25), (0.95, 0.22, 0.08), ORG, False, tilt=k * 45)

    # ---------------------------------------------------------------- Lv5 RACER: red + white, fenders, flames
    n = "Lv5"
    RED, DRED, WHT, FLM = c(225, 30, 40), c(120, 15, 25), c(250, 250, 250), c(255, 120, 30)
    chassis(n, RED, DRED, WHT, c(255, 60, 60), pod_h=1.8)
    for s in (-1, 1):
        box(n, (s * 4.03, 0.55, 0), (0.1, 0.22, 11.4), WHT, False)  # racing stripes
        box(n, (s * 4.03, 0.9, 0), (0.1, 0.22, 11.4), WHT, False)
        box(n, (s * 3.4, 1.55, -5.9), (2.2, 0.45, 2.4), RED, shape="Rounded", tilt=-s * 8)  # front fenders
        for k in range(3):  # flame licks painted along the pods
            spike(n, (s * 4.0, 0.0, 1.0 + k * 1.6), 1.6, 0.7, [FLM, c(255, 220, 60)], tilt=-s * 25, tiers=2)
        box(n, (s * 2.0, 0.6, 6.95), (1.6, 0.7, 0.7), c(200, 200, 210), False, shape="Cylinder", yaw=90)  # exhausts
        fx(n, "Fire", (s * 2.0, 0.6, 7.9), FLM)
    box(n, (0, 3.4, 6.2), (6.2, 0.35, 1.8), RED, False)  # rear wing up on posts (above the step-on)
    for s in (-1, 1):
        box(n, (s * 3.2, 2.4, 6.2), (0.35, 2.0, 0.6), DRED, False)
    neon(n, (0, 3.6, 6.2), (5.8, 0.1, 0.2), c(255, 60, 60))

    # ---------------------------------------------------------------- Lv6 CYBER: black + neon, speakers, holo
    n = "Lv6"
    BK, BK2, PNK, CYN = c(22, 20, 30), c(44, 38, 62), c(255, 60, 220), c(60, 230, 255)
    chassis(n, BK, BK2, c(90, 80, 120), PNK, pod_h=1.8)
    for s in (-1, 1):
        neon(n, (s * 4.03, 0.5, 0), (0.1, 0.12, 11.4), CYN)  # second neon line
        box(n, (s * 3.3, 2.45, 5.4), (1.5, 3.0, 1.6), BK2, shape="Rounded")  # speaker towers
        for y, d in ((3.1, 1.0), (1.9, 0.75)):
            box(n, (s * 3.3, y, 4.58), (0.12, d, d), c(12, 10, 16), False, shape="Cylinder", yaw=90)
            neon(n, (s * 3.3, y, 4.5), (0.06, d * 1.15, d * 1.15), CYN if y > 2 else PNK, "Cylinder", yaw=90)
        neon(n, (s * 3.3, 4.0, 5.4), (1.3, 0.12, 1.4), PNK)
    for k in range(6):  # equaliser bars on the cap
        h = [0.5, 0.9, 1.3, 0.8, 1.1, 0.6][k]
        neon(n, (-2.25 + k * 0.9, 7.6 + h / 2, -5.35), (0.5, h, 0.5), CYN if k % 2 else PNK)
    fx(n, "Sparkle", (0, 8.2, -5.35), CYN)

    # ---------------------------------------------------------------- Lv7 FROST: ice + chrome, spikes, wings, snow
    n = "Lv7"
    ICE, ICE2, CHR, ICEG = c(170, 230, 255), c(110, 180, 240), c(225, 235, 245), c(140, 240, 255)
    chassis(n, CHR, ICE2, ICE, ICEG, pod_h=1.8)
    for s in (-1, 1):
        for k in range(5):  # ice crystals along the pods
            spike(n, (s * 3.5, 1.3, -3.6 + k * 2.0), 1.2 + (k % 2) * 0.8, 0.6, [ICE, CHR], tilt=-s * 20, tiers=2)
        wing(n, s, (s * 3.4, 6.0, -5.4), ((4.2, 58, 0.75), (3.8, 40, 0.7), (3.3, 22, 0.65), (2.6, 6, 0.6)), [ICE, CHR])
    for k in range(5):  # icicle crown on the cap
        spike(n, (-2.4 + k * 1.2, 7.55, -5.35), 1.0 + (k == 2) * 1.0 + (k % 2) * 0.4, 0.55, [ICE, CHR], tiers=2)
    fx(n, "Snow", (0, 9, -1), c(255, 255, 255))

    # ---------------------------------------------------------------- Lv8 ROYAL: gold + velvet, gems, crown
    n = "Lv8"
    GOLD, GOLD2, VEL, IVR = c(255, 196, 40), c(215, 145, 30), c(150, 20, 45), c(250, 244, 228)
    chassis(n, GOLD, GOLD2, IVR, c(255, 220, 90), pod_h=1.9, grips=VEL)
    for s in (-1, 1):
        box(n, (s * 3.2, 0.45, 0.1), (1.65, 0.8, 9.5), VEL, False, shape="Rounded")  # velvet panels
        for k, z in enumerate((-3.5, -1, 1.5, 4)):
            gem(n, (s * 4.05, 0.5, z), 0.55, [c(255, 40, 80), c(60, 120, 255), c(40, 230, 120), c(255, 40, 80)][k])
        gem(n, (s * 3.05, 6.0, -6.05), 0.6, c(60, 120, 255))
    box(n, (0, 7.9, -5.35), (3.2, 0.7, 1.6), GOLD)  # crown
    for k in range(5):
        spike(n, (-1.3 + k * 0.65, 8.2, -5.35), 1.0 + (k == 2) * 0.8 - abs(k - 2) * 0.15, 0.55, [GOLD], tiers=2)
        gem(n, (-1.3 + k * 0.65, 9.3 + (k == 2) * 0.8 - abs(k - 2) * 0.15, -5.35), 0.35, IVR)
    gem(n, (0, 7.9, -6.2), 0.6, c(255, 40, 80))
    fx(n, "Sparkle", (0, 8.6, -5.35), c(255, 220, 90))

    # ---------------------------------------------------------------- Lv9 GALAXY: deep space, halo, planets
    n = "Lv9"
    SPC, SPC2, CR, CR2, STAR = c(40, 26, 90), c(70, 40, 140), c(140, 230, 255), c(220, 140, 255), c(255, 240, 150)
    chassis(n, SPC, SPC2, CR, CR2, pod_h=1.9)
    arch(n, 5.3, 3.6, 3.2, [SPC2, SPC], 15, 1.0, CR)
    for s in (-1, 1):
        for j in range(3):  # crystal clusters on the pods
            spike(n, (s * (3.3 + j * 0.15), 1.3, -2.5 + j * 1.6), 1.8 + j * 0.6, 0.7, [CR, CR2], tilt=-s * (10 + j * 12), tiers=3)
    box(n, (0, 8.0, -5.35), (1.8, 1.8, 1.8), c(255, 150, 60), False, shape="Ball")  # a planet on the cap
    box(n, (0, 8.0, -5.35), (0.15, 3.4, 3.4), CR2, False, shape="Cylinder", tilt=90, lean=20)  # its ring
    gem(n, (-2.6, 7.9, -5.35), 0.7, CR)
    gem(n, (2.6, 8.3, -5.35), 0.5, STAR)
    gem(n, (0, 6.8 + 3.6 + 0.2, 5.3), 0.9, STAR)  # a star on the halo
    fx(n, "Stars", (0, 6.5, 5.3), CR)

    # ---------------------------------------------------------------- Lv10 LEGEND: gold + diamond, angel wings, boosters
    n = "Lv10"
    GOLD, GOLD2, DIA, WING, FIRE = c(255, 205, 50), c(225, 160, 30), c(190, 240, 255), c(255, 252, 244), c(255, 120, 30)
    chassis(n, GOLD, WING, DIA, c(255, 230, 120), pod_h=2.0)  # gold body, pearl towers, diamond bars
    arch(n, 5.3, 3.8, 3.2, [GOLD, GOLD2], 17, 1.1, DIA)
    box(n, (0, 3.2 + 3.8 + 0.9, 5.3), (2.8, 0.8, 1.4), GOLD)  # crown on the arch
    for k in range(5):
        spike(n, (-1.1 + k * 0.55, 8.3, 5.3), 1.1 + (k == 2) * 0.8 - abs(k - 2) * 0.1, 0.5, [GOLD], tiers=2)
    gem(n, (0, 7.9, 4.55), 0.7, DIA)
    for s in (-1, 1):
        wing(n, s, (s * 3.4, 6.2, -5.4), ((5.4, 64, 0.9), (5.2, 48, 0.9), (4.8, 32, 0.85), (4.2, 17, 0.8), (3.4, 3, 0.75)), [WING, c(235, 240, 252)])
        box(n, (s * 3.2, 0.9, 6.9), (2.4, 1.3, 1.3), c(230, 232, 240), False, shape="Cylinder", yaw=90)  # boosters
        box(n, (s * 3.2, 0.9, 8.15), (0.3, 1.0, 1.0), c(60, 60, 70), False, shape="Cylinder", yaw=90)
        neon(n, (s * 3.2, 0.9, 8.3), (0.08, 0.75, 0.75), FIRE, "Cylinder", yaw=90)
        fx(n, "Fire", (s * 3.2, 0.9, 8.8), FIRE)
        gem(n, (s * 4.15, 0.6, -2), 0.6, DIA)
        gem(n, (s * 4.15, 0.6, 1), 0.6, DIA)
    box(n, (0, 7.9, -5.35), (2.6, 0.6, 1.4), GOLD)  # small crown on the dash too
    for k in range(3):
        spike(n, (-0.7 + k * 0.7, 8.15, -5.35), 0.9 + (k == 1) * 0.5, 0.5, [GOLD], tiers=2)
    gem(n, (0, 7.9, -6.1), 0.6, DIA)
    fx(n, "Sparkle", (0, 9.0, 5.3), c(255, 240, 160))

    # ================================================================ beyond Legend: levels 11-15
    # ---------------------------------------------------------------- Lv11 INFERNO: obsidian + lava, horns, flame jets
    n = "Lv11"
    OBS, OBS2, LAVA, LAVA2, EMB = c(28, 22, 26), c(52, 40, 44), c(255, 110, 20), c(255, 190, 40), c(255, 70, 20)
    chassis(n, OBS, OBS2, c(90, 70, 70), LAVA, pod_h=2.0)
    for s in (-1, 1):
        for k in range(4):  # glowing lava cracks down the pods
            neon(n, (s * 4.03, 0.4 + (k % 2) * 0.5, -4 + k * 2.6), (0.1, 0.9, 1.6), LAVA if k % 2 else LAVA2, tilt=s * 30)
        spike(n, (s * 3.1, 7.4, -5.35), 3.2, 1.0, [OBS2, c(220, 210, 190)], tilt=s * 35, tiers=3)  # curved horns
        spike(n, (s * 1.3, 9.9, -5.35), 1.6, 0.6, [c(220, 210, 190)], tilt=s * 70, tiers=2)
        box(n, (s * 3.2, 1.3, 6.9), (1.8, 1.3, 1.3), OBS2, False, shape="Cylinder", yaw=90)  # flame jets
        neon(n, (s * 3.2, 1.3, 7.85), (0.08, 1.0, 1.0), EMB, "Cylinder", yaw=90)
        fx(n, "Fire", (s * 3.2, 1.3, 8.4), LAVA)
    arch(n, 5.3, 3.8, 3.2, [OBS, OBS2], 15, 1.05, LAVA)
    for k in range(5):  # a crown of obsidian spikes on the arch
        spike(n, (-1.6 + k * 0.8, 3.2 + 3.8 + 0.4, 5.3), 1.2 + (k == 2) * 1.0, 0.7, [OBS2, LAVA2], tiers=2)
    gem(n, (0, 7.8, -5.35), 0.9, LAVA2)
    fx(n, "Smoke", (0, 8.6, -5.35), c(90, 70, 60))

    # ---------------------------------------------------------------- Lv12 OCEAN KING: coral, pearls, a trident
    n = "Lv12"
    SEA, SEA2, CORAL, PEARL, AQ = c(20, 90, 140), c(30, 150, 170), c(255, 110, 140), c(250, 245, 235), c(80, 240, 255)
    chassis(n, SEA, SEA2, PEARL, AQ, pod_h=2.0)
    for s in (-1, 1):
        for j in range(3):  # branching coral on the pods
            spike(n, (s * 3.3, 1.5, -3 + j * 2.6), 2.2 + j * 0.4, 0.6, [CORAL, c(255, 160, 120)], tilt=-s * (10 + j * 12), tiers=3)
        gem(n, (s * 4.1, 0.7, 0), 0.7, PEARL)
        wing(n, s, (s * 3.4, 6.0, -5.4), ((4.4, 60, 0.8), (4.0, 42, 0.8), (3.5, 25, 0.75), (2.8, 8, 0.7)), [SEA2, AQ])  # fins
    arch(n, 5.3, 3.8, 3.2, [SEA, SEA2], 15, 1.05, AQ)
    box(n, (0, 9.8, 5.3), (0.5, 4.0, 0.5), c(255, 210, 60), False)  # a trident over the arch
    for x in (-0.9, 0, 0.9):
        spike(n, (x, 11.6, 5.3), 1.4 + (x == 0) * 0.5, 0.45, [c(255, 210, 60)], tiers=2)
    box(n, (0, 11.6, 5.3), (2.2, 0.35, 0.4), c(255, 210, 60), False)
    gem(n, (0, 7.8, -5.35), 1.0, PEARL)
    fx(n, "Stars", (0, 7.0, 5.3), AQ)

    # ---------------------------------------------------------------- Lv13 CELESTIAL: white marble, gold, clouds, halo
    n = "Lv13"
    MAR, MAR2, GOLD, SKY, HALO = c(245, 245, 250), c(215, 220, 235), c(255, 205, 60), c(150, 210, 255), c(255, 245, 170)
    chassis(n, MAR, GOLD, MAR2, HALO, pod_h=2.0)
    for s in (-1, 1):
        for k in range(3):  # fluffy clouds round the pods
            box(n, (s * 3.6, 0.9 + (k % 2) * 0.4, -3.6 + k * 3.4), (2.6, 1.8, 2.6), c(250, 252, 255), False, shape="Ellipsoid")
        wing(n, s, (s * 3.4, 6.3, -5.4), ((5.8, 66, 0.9), (5.6, 50, 0.9), (5.2, 34, 0.85), (4.6, 18, 0.8), (3.8, 4, 0.75)), [MAR, c(235, 240, 252)])
    # a floating halo ring over the back (gold), angled to the runner
    for k in range(16):
        a = k / 16 * math.tau
        neon(n, (math.cos(a) * 3.4, 10.2, 5.0 + math.sin(a) * 1.4), (0.9, 0.5, 0.9), HALO)
    arch(n, 5.3, 3.8, 3.2, [MAR, GOLD], 17, 1.05, SKY)
    gem(n, (0, 7.9, -5.35), 1.0, SKY)
    fx(n, "Sparkle", (0, 10.2, 5.0), HALO)

    # ---------------------------------------------------------------- Lv14 VOID: black + violet, a portal ring, floating shards
    n = "Lv14"
    VD, VD2, VIO, VIO2, STAR = c(14, 10, 22), c(38, 24, 60), c(170, 70, 255), c(255, 80, 220), c(220, 200, 255)
    chassis(n, VD, VD2, c(70, 50, 100), VIO, pod_h=2.0)
    for s in (-1, 1):
        neon(n, (s * 4.04, 0.55, 0), (0.1, 0.14, 11.4), VIO2)
        for j in range(3):  # floating shards off the sides
            spike(n, (s * (4.6 + j * 0.5), 3.0 + j * 1.6, -2 + j * 2.4), 1.8, 0.7, [VD2, VIO], tilt=-s * 25, tiers=2)
    # the portal: a big ring of dark blocks round a violet swirl, standing over the back of the belt
    for k in range(20):
        a = k / 20 * math.tau
        box(n, (math.cos(a) * 4.0, 6.8 + math.sin(a) * 4.0, 5.6), (1.1, 1.1, 1.1), VD2 if k % 2 else VD, False, tilt=math.degrees(a))
    for k, (r, col) in enumerate(((3.4, VIO), (2.4, VIO2), (1.4, STAR))):
        for j in range(12):
            a = j / 12 * math.tau + k * 0.3
            neon(n, (math.cos(a) * r, 6.8 + math.sin(a) * r, 5.7 + k * 0.05), (0.5, 0.5, 0.15), col)
    for s in (-1, 1):
        box(n, (s * 4.0, 1.4, 5.6), (1.2, 2.2, 1.2), VD2)
    gem(n, (0, 7.9, -5.35), 1.0, VIO2)
    fx(n, "Stars", (0, 6.8, 5.6), VIO)

    # ---------------------------------------------------------------- Lv15 MYTHIC: prism crystal, rainbow trim, crown + wings + boosters
    n = "Lv15"
    PR, PR2, GOLD, WHITE = c(235, 240, 255), c(200, 215, 255), c(255, 215, 70), c(255, 255, 255)
    RB = [c(255, 70, 90), c(255, 170, 40), c(255, 240, 70), c(80, 230, 120), c(70, 170, 255), c(170, 90, 255)]
    chassis(n, PR, GOLD, PR2, None, pod_h=2.1)
    for s in (-1, 1):
        for k, col in enumerate(RB):  # a rainbow down each pod
            neon(n, (s * 4.05, 0.3 + k * 0.28, 0), (0.1, 0.24, 11.4), col)
        for j in range(4):  # prism crystals on the pods
            spike(n, (s * (3.3 + j * 0.1), 2.0, -4 + j * 2.6), 2.4 + (j % 2) * 1.2, 0.8, [PR2, WHITE], tilt=-s * (8 + j * 9), tiers=3)
        wing(n, s, (s * 3.4, 6.4, -5.4), ((6.2, 68, 0.95), (6.0, 52, 0.95), (5.6, 36, 0.9), (5.0, 20, 0.85), (4.2, 5, 0.8)), [WHITE, PR2])
        box(n, (s * 3.2, 1.0, 7.0), (2.6, 1.4, 1.4), c(230, 232, 245), False, shape="Cylinder", yaw=90)  # boosters
        neon(n, (s * 3.2, 1.0, 8.35), (0.08, 1.1, 1.1), RB[(s + 1) // 2 * 4], "Cylinder", yaw=90)
        fx(n, "Fire", (s * 3.2, 1.0, 8.9), RB[1])
    for k in range(19):  # the rainbow arch: every block a colour of the rainbow
        a = k / 18 * math.pi
        p = (math.cos(a) * 4.0, 3.2 + math.sin(a) * 4.0, 5.3)
        neon(n, p, (1.1, 1.1, 1.1), RB[k % 6], tilt=math.degrees(a))
    for s in (-1, 1):
        box(n, (s * 4.0, 1.4, 5.3), (1.2, 2.2, 1.2), GOLD)
    box(n, (0, 3.2 + 4.0 + 1.0, 5.3), (3.2, 0.9, 1.6), GOLD)  # the crown on top
    for k in range(5):
        spike(n, (-1.3 + k * 0.65, 8.6, 5.3), 1.3 + (k == 2) * 1.0 - abs(k - 2) * 0.1, 0.55, [GOLD], tiers=2)
        gem(n, (-1.3 + k * 0.65, 9.9 + (k == 2) * 1.0 - abs(k - 2) * 0.1, 5.3), 0.4, RB[k])
    gem(n, (0, 8.2, 4.4), 0.9, WHITE)
    gem(n, (0, 7.9, -5.35), 1.0, RB[4])
    fx(n, "Sparkle", (0, 9.5, 5.3), WHITE)
    fx(n, "Stars", (0, 6.0, 5.3), RB[5])

    # ================================================================ late game: levels 16-20 (treadmill Lv22-26)
    # ---------------------------------------------------------------- Lv16 DRAGON: red scales + gold, dragon head, bat wings, fire breath
    n = "Lv16"
    SCL, SCL2, DGOLD, BELLY, DFIRE = c(170, 25, 30), c(110, 15, 22), c(255, 190, 40), c(240, 200, 120), c(255, 120, 20)
    chassis(n, SCL, SCL2, DGOLD, DFIRE, pod_h=2.1)
    for s in (-1, 1):
        for k in range(6):  # overlapping scales down the pods
            box(n, (s * 4.05, 0.5 + (k % 2) * 0.55, -4.6 + k * 1.8), (0.14, 1.0, 1.4), SCL2 if k % 2 else SCL, False, shape="Rounded")
        for k in range(4):  # spines along the pod tops
            spike(n, (s * 3.2, 2.0, -3.6 + k * 2.6), 1.4 + (k % 2) * 0.5, 0.6, [DGOLD, SCL2], tilt=-s * 12, tiers=2)
        # bat wings: dark membrane between gold finger bones
        for j, (L_, a) in enumerate(((6.0, 70), (5.6, 50), (5.0, 30), (4.2, 12))):
            r = math.radians(a)
            root = (s * 3.4, 6.2, -5.4 + j * 0.35)
            box(n, (root[0] + s * math.cos(r) * L_ / 2, root[1] + math.sin(r) * L_ / 2, root[2]), (L_, 0.3, 0.3), DGOLD, False, tilt=s * a)
            box(n, (root[0] + s * math.cos(r) * L_ / 2.4, root[1] + math.sin(r) * L_ / 2.4 - 0.4, root[2] + 0.1), (L_ * 0.8, 1.2, 0.15), SCL2, False, tilt=s * a)
        spike(n, (s * 1.1, 8.6, -5.6), 1.6, 0.55, [DGOLD], tilt=s * 30, tiers=2)  # horns
    # the dragon head on the dash: snout, jaw, eyes, nostrils breathing fire
    box(n, (0, 8.1, -5.6), (2.6, 1.8, 2.2), SCL, False, shape="Rounded")
    box(n, (0, 7.8, -7.0), (1.8, 1.0, 1.6), SCL, False, shape="Rounded")  # snout
    box(n, (0, 7.2, -6.9), (1.7, 0.4, 1.5), BELLY, False)  # jaw
    for s in (-1, 1):
        neon(n, (s * 0.75, 8.5, -6.55), (0.45, 0.3, 0.2), c(255, 230, 60))  # glowing eyes
        spike(n, (s * 0.5, 7.2, -7.6), 0.5, 0.25, [c(250, 250, 240)], tilt=180, tiers=1)  # fangs
    fx(n, "Fire", (0, 7.8, -8.0), DFIRE)
    arch(n, 5.3, 3.8, 3.2, [SCL, SCL2], 17, 1.1, DFIRE)
    for k in range(7):  # a row of back spikes over the arch
        a = (k + 1) / 8 * math.pi
        spike(n, (math.cos(a) * 4.5, 3.2 + math.sin(a) * 4.5, 5.3), 1.1, 0.5, [DGOLD], tilt=math.degrees(a) - 90, tiers=2)
    fx(n, "Smoke", (0, 9.5, 5.3), c(90, 60, 50))

    # ---------------------------------------------------------------- Lv17 THUNDER: storm grey + electric yellow, bolt fins, storm cloud
    n = "Lv17"
    STM, STM2, VOLT, VOLT2, CLD = c(70, 76, 92), c(40, 44, 58), c(255, 230, 40), c(120, 220, 255), c(95, 100, 120)
    chassis(n, STM, STM2, c(180, 185, 200), VOLT, pod_h=2.1)
    for s in (-1, 1):
        for k in range(3):  # zig-zag lightning bolts on the pods
            for j in range(3):
                neon(n, (s * 4.05, 0.5 + j * 0.45, -3.6 + k * 3.2 + (j % 2) * 0.4), (0.1, 0.5, 0.18), VOLT, tilt=s * (35 if j % 2 else -35))
        for j in range(3):  # lightning-bolt fins on the towers
            neon(n, (s * (3.9 + j * 0.35), 6.5 + j * 1.0, -5.35), (0.3, 1.2, 0.3), VOLT if j % 2 == 0 else VOLT2, tilt=s * (30 if j % 2 else -30))
        box(n, (s * 3.2, 1.2, 6.9), (1.6, 1.6, 1.6), STM2, False, shape="Ball")  # tesla coils
        neon(n, (s * 3.2, 2.2, 6.9), (0.8, 0.8, 0.8), VOLT2, "Ball")
    for s in (-1, 1):  # electric wings: yellow + white bolt feathers off the console
        wing(n, s, (s * 3.4, 6.3, -5.4), ((5.8, 64, 0.85), (5.4, 46, 0.85), (4.8, 28, 0.8), (4.0, 10, 0.75)), [VOLT, c(255, 250, 210)])
    # a storm arch with a thundercloud sitting on top, a bolt dropping out of it
    arch(n, 5.3, 4.0, 3.2, [STM, STM2], 17, 1.1, VOLT2)
    for k, (x, y, d) in enumerate(((-2.6, 8.4, 3.2), (0, 9.2, 4.2), (2.6, 8.4, 3.2), (-1.3, 10.0, 2.8), (1.3, 10.0, 2.8))):
        box(n, (x, y, 5.3), (d, d * 0.75, d * 0.9), CLD if k % 2 else c(120, 125, 145), False, shape="Ellipsoid")
    for k in range(5):  # bolt spikes shooting up out of the cloud
        spike(n, (-2.4 + k * 1.2, 10.4 + (k % 2) * 0.6, 5.3), 1.2 + (k == 2) * 0.8, 0.45, [VOLT, c(255, 250, 210)], tilt=(k - 2) * 12, tiers=2)
    gem(n, (0, 7.9, -5.35), 1.0, VOLT2)
    fx(n, "Sparkle", (0, 9.6, 5.3), VOLT)

    # ---------------------------------------------------------------- Lv18 COSMIC THRONE: space blue + gold, planets on a galaxy arch
    n = "Lv18"
    SP, SP2, CGOLD, NEB, NEB2 = c(18, 24, 70), c(36, 46, 120), c(255, 205, 70), c(120, 90, 255), c(255, 110, 200)
    PLAN = [c(255, 140, 60), c(90, 200, 255), c(120, 230, 120), c(240, 90, 120)]
    chassis(n, SP, CGOLD, SP2, NEB, pod_h=2.2)
    for s in (-1, 1):
        for k in range(5):  # star studs on the pods
            gem(n, (s * 4.08, 0.6 + (k % 2) * 0.6, -4 + k * 2.0), 0.35, c(255, 245, 200))
        wing(n, s, (s * 3.4, 6.4, -5.4), ((6.0, 66, 0.9), (5.6, 48, 0.9), (5.0, 30, 0.85), (4.2, 12, 0.8)), [SP2, CGOLD])
    # a double galaxy arch (gold outside, nebula glow inside) with planets orbiting it
    arch(n, 5.3, 4.2, 3.2, [CGOLD, SP2], 19, 1.1, NEB2)
    for k in range(13):
        a = k / 12 * math.pi
        neon(n, (math.cos(a) * 3.1, 3.2 + math.sin(a) * 3.1, 5.4), (0.6, 0.6, 0.2), NEB if k % 2 else NEB2, tilt=math.degrees(a))
    for k, col in enumerate(PLAN):
        a = (k + 1) / 5 * math.pi
        box(n, (math.cos(a) * 5.6, 3.2 + math.sin(a) * 5.6, 5.0), (1.3, 1.3, 1.3), col, False, shape="Ball")
    box(n, (0, 3.2 + 6.4, 5.0), (2.2, 2.2, 2.2), c(255, 220, 120), False, shape="Ball")  # the sun on top
    box(n, (0, 3.2 + 6.4, 5.0), (0.15, 4.0, 4.0), CGOLD, False, shape="Cylinder", tilt=90, lean=20)
    box(n, (0, 8.2, -5.35), (3.6, 1.2, 1.8), CGOLD)  # throne back on the dash
    gem(n, (0, 8.6, -6.3), 1.0, NEB)
    fx(n, "Stars", (0, 6.5, 5.3), NEB)
    fx(n, "Sparkle", (0, 9.6, 5.0), CGOLD)

    # ---------------------------------------------------------------- Lv19 SHADOW EMPEROR: black + pink, skull crown, staffs, shadow hands
    n = "Lv19"
    SH, SH2, PINK, PINK2, BONE = c(12, 8, 18), c(34, 20, 44), c(255, 60, 200), c(170, 60, 255), c(225, 220, 210)
    chassis(n, SH, SH2, c(70, 40, 90), PINK, pod_h=2.2)
    for s in (-1, 1):
        neon(n, (s * 4.05, 0.55, 0), (0.1, 0.14, 11.4), PINK2)
        for k in range(3):  # shadow hands reaching up out of the pods
            hz = -3.4 + k * 3.2
            box(n, (s * 3.6, 2.6, hz), (0.8, 1.8, 0.8), SH2, False, tilt=-s * 15)
            for f in range(4):
                spike(n, (s * 3.6 + (f - 1.5) * 0.22, 3.6, hz), 0.9, 0.22, [SH, PINK], tilt=-s * 15 + (f - 1.5) * 12, tiers=2)
        box(n, (s * 4.4, 4.5, -5.0), (0.35, 9.0, 0.35), SH2, False)  # tall staffs at the console
        neon(n, (s * 4.4, 9.3, -5.0), (1.0, 1.0, 1.0), PINK, "Ball")
        fx(n, "Sparkle", (s * 4.4, 9.3, -5.0), PINK)
    # the skull crown on the dash: a skull with glowing eyes under a spiked crown
    box(n, (0, 8.2, -5.4), (2.4, 2.2, 2.0), BONE, False, shape="Rounded")
    for s in (-1, 1):
        neon(n, (s * 0.5, 8.4, -6.42), (0.55, 0.5, 0.1), PINK)
    box(n, (0, 7.3, -6.3), (1.4, 0.35, 0.2), c(40, 30, 40), False)
    for k in range(5):
        spike(n, (-1.0 + k * 0.5, 9.5, -5.4), 0.9 + (k == 2) * 0.7, 0.45, [SH2, PINK2], tiers=2)
    # a dark portal arch with a pink swirl
    arch(n, 5.3, 4.0, 3.2, [SH, SH2], 19, 1.15, PINK)
    for k, (r, col) in enumerate(((3.0, PINK2), (2.0, PINK))):
        for j in range(10):
            a = j / 10 * math.pi
            neon(n, (math.cos(a) * r, 3.2 + math.sin(a) * r, 5.45 + k * 0.05), (0.45, 0.45, 0.12), col)
    fx(n, "Smoke", (0, 8.0, 5.3), c(60, 30, 80))

    # ---------------------------------------------------------------- Lv20 DIVINE: white + gold + rainbow, triple wings, giant halo, double arch
    n = "Lv20"
    DW, DW2, DG, DG2 = c(250, 250, 255), c(225, 230, 245), c(255, 210, 60), c(230, 170, 40)
    RB = [c(255, 70, 90), c(255, 170, 40), c(255, 240, 70), c(80, 230, 120), c(70, 170, 255), c(170, 90, 255)]
    chassis(n, DW, DG, DW2, None, pod_h=2.3)
    for s in (-1, 1):
        for k, col in enumerate(RB):  # a rainbow down each pod
            neon(n, (s * 4.07, 0.3 + k * 0.3, 0), (0.1, 0.26, 11.6), col)
        # THREE pairs of wings, stacked
        for t, (y, sc) in enumerate(((7.2, 1.0), (5.2, 0.85), (3.4, 0.7))):
            fe = tuple((L_ * sc, a, w) for (L_, a, w) in ((6.4, 66, 0.95), (6.0, 48, 0.9), (5.4, 30, 0.85), (4.6, 12, 0.8)))
            wing(n, s, (s * 3.4, y, -5.4 + t * 0.6), fe, [DW, DG] if t == 0 else [DW2, DW])
        box(n, (s * 3.2, 1.1, 7.0), (2.8, 1.5, 1.5), DW2, False, shape="Cylinder", yaw=90)  # boosters
        neon(n, (s * 3.2, 1.1, 8.45), (0.08, 1.2, 1.2), RB[2], "Cylinder", yaw=90)
        fx(n, "Fire", (s * 3.2, 1.1, 9.0), RB[1])
    # double arch: gold outside, rainbow inside
    arch(n, 5.3, 4.4, 3.2, [DG, DG2], 21, 1.15, DW)
    for k in range(19):
        a = k / 18 * math.pi
        neon(n, (math.cos(a) * 3.2, 3.2 + math.sin(a) * 3.2, 5.4), (0.9, 0.9, 0.9), RB[k % 6], tilt=math.degrees(a))
    # a giant glowing halo floating over everything
    for k in range(24):
        a = k / 24 * math.tau
        neon(n, (math.cos(a) * 4.6, 11.4, 5.0 + math.sin(a) * 1.8), (1.0, 0.55, 1.0), c(255, 245, 170))
    box(n, (0, 8.2, -5.35), (3.4, 1.0, 1.7), DG)  # crown on the dash
    for k in range(5):
        spike(n, (-1.3 + k * 0.65, 8.7, -5.35), 1.3 + (k == 2) * 1.0 - abs(k - 2) * 0.1, 0.55, [DG], tiers=2)
        gem(n, (-1.3 + k * 0.65, 10.0 + (k == 2) * 1.0 - abs(k - 2) * 0.1, -5.35), 0.4, RB[k])
    gem(n, (0, 8.2, -6.3), 1.0, c(255, 255, 255))
    fx(n, "Sparkle", (0, 11.4, 5.0), c(255, 245, 170))
    fx(n, "Stars", (0, 6.0, 5.3), RB[5])

    # ================================================================ EARLY-LEVEL LOOKS (owner, 2026-10-17: "some
    # of the treadmill levels dont have designs like 1-5" - levels 1-9 shared 3 looks). Lv21-26 slot in between:
    # level 1 Starter, 2 BARN, 3 GARDEN, 4 Sport, 5 ARCADE, 6 CANDY, 7 Turbo, 8 ARMY, 9 CHROME, 10 Blaze ...

    # ---------------------------------------------------------------- Lv21 BARN: red planks, white trim, hay
    n = "Lv21"
    BARN, BARN2, TRIM, HAY = c(200, 58, 48), c(150, 40, 34), c(245, 240, 228), c(232, 196, 92)
    chassis(n, BARN, BARN2, TRIM, grips=c(120, 80, 46))
    for s in (-1, 1):
        for k in range(5):  # white X-braces on the pods, like a barn door
            box(n, (s * 4.03, 0.45, -4.2 + k * 2.1), (0.1, 1.1, 0.18), TRIM, False, tilt=45)
            box(n, (s * 4.03, 0.45, -4.2 + k * 2.1), (0.1, 1.1, 0.18), TRIM, False, tilt=-45)
        box(n, (s * 3.25, 1.75, 5.7), (1.4, 1.0, 1.4), HAY, shape="Rounded")  # hay bales on the back corners
    box(n, (0, 7.75, -5.35), (2.6, 0.6, 1.2), TRIM, False, shape="Rounded")  # a little roof ridge on the cap
    for s in (-1, 1):
        box(n, (s * 0.9, 7.85, -5.35), (1.9, 0.25, 1.4), BARN2, False, tilt=s * 22)
    neon(n, (0, 6.9, -6.1), (0.5, 0.5, 0.5), c(255, 200, 110), "Ball")  # a warm lantern

    # ---------------------------------------------------------------- Lv22 GARDEN: green, leaves, flower pots
    n = "Lv22"
    LEAF, LEAF2, POT, PETAL = c(96, 186, 72), c(58, 128, 48), c(196, 110, 60), c(255, 120, 170)
    chassis(n, LEAF, LEAF2, c(240, 230, 200), c(200, 255, 140))
    for s in (-1, 1):
        for k in range(4):  # leafy bumps along the pods
            box(n, (s * 3.6, 1.55, -4.0 + k * 2.6), (1.1, 0.8, 1.6), LEAF2, False, shape="Ball")
        box(n, (s * 3.2, 1.75, 5.7), (1.2, 1.1, 1.2), POT, shape="Cylinder")  # flower pots
        for j in range(3):
            box(n, (s * 3.2 + (j - 1) * 0.35, 2.75, 5.7), (0.45, 0.45, 0.45), [PETAL, c(255, 220, 60), c(150, 120, 255)][j], False, shape="Ball")
    for k in range(5):  # a hedge on the cap with flowers
        box(n, (-2.4 + k * 1.2, 7.8, -5.35), (1.2, 0.9, 1.3), LEAF, False, shape="Ball")
    for x in (-1.6, 0, 1.6):
        neon(n, (x, 8.3, -5.6), (0.35, 0.35, 0.35), c(255, 230, 90), "Ball")  # glowing buds
    fx(n, "Sparkle", (0, 8.5, -5.35), c(200, 255, 140))

    # ---------------------------------------------------------------- Lv23 ARCADE: teal + white, pixel lights
    n = "Lv23"
    TEAL, TEAL2, PWHT, MAG = c(40, 200, 190), c(20, 120, 130), c(240, 245, 250), c(255, 90, 200)
    chassis(n, TEAL, PWHT, TEAL2, MAG)
    for s in (-1, 1):
        for k in range(6):  # a row of pixel blocks down each pod
            neon(n, (s * 4.04, 0.55, -4.5 + k * 1.8), (0.1, 0.5, 0.5), [c(255, 230, 60), MAG, c(80, 220, 255)][k % 3])
        box(n, (s * 3.05, 6.2, -5.35), (1.2, 1.2, 1.2), PWHT, False)  # joystick-ball towers
        box(n, (s * 3.05, 6.95, -5.35), (0.5, 0.5, 0.5), c(255, 60, 60), False, shape="Ball")
    for k in range(5):  # a pixel heart bar on the cap
        neon(n, (-1.6 + k * 0.8, 7.85, -6.12), (0.6, 0.6, 0.12), c(255, 60, 90) if k != 2 else c(255, 230, 60))
    fx(n, "Sparkle", (0, 8.2, -5.35), MAG)

    # ---------------------------------------------------------------- Lv24 CANDY: pink + mint, sprinkles, lollipop
    n = "Lv24"
    PINKC, MINT, CREAM, CHOC = c(255, 140, 195), c(150, 240, 210), c(255, 248, 235), c(120, 70, 50)
    chassis(n, PINKC, MINT, CREAM, c(255, 190, 230))
    sprinkle = [c(255, 70, 70), c(255, 230, 70), c(80, 180, 255), c(120, 230, 120), c(255, 255, 255)]
    for s in (-1, 1):
        box(n, (s * 3.2, 1.62, 0.1), (1.7, 0.35, 11.0), CREAM, False, shape="Rounded")  # icing on the pods
        for k in range(10):
            box(n, (s * (2.9 + (k % 3) * 0.3), 1.85, -4.6 + k * 1.0), (0.12, 0.12, 0.45), sprinkle[k % 5], False, yaw=k * 37)
        box(n, (s * 3.05, 3.0, -5.35), (1.05, 5.2, 1.35), CHOC, False, shape="Rounded")  # chocolate-dipped towers
    box(n, (0, 9.2, -5.35), (0.3, 3.2, 0.3), CREAM, False)  # a lollipop on the cap
    box(n, (0, 10.9, -5.35), (2.2, 2.2, 2.2), PINKC, False, shape="Ball")  # the lollipop candy
    for k in range(3):  # a white swirl band round it
        neon(n, (0, 10.9, -5.35), (2.3 - k * 0.02, 0.18, 2.3 - k * 0.02), c(255, 255, 255), "Cylinder", tilt=40 + k * 50)
    fx(n, "Sparkle", (0, 10.9, -5.35), c(255, 190, 230))

    # ---------------------------------------------------------------- Lv25 ARMY: camo, ammo crates, siren
    n = "Lv25"
    CAM1, CAM2, CAM3, OLV = c(96, 116, 64), c(64, 76, 44), c(140, 130, 90), c(80, 90, 52)
    chassis(n, OLV, CAM2, c(70, 72, 76), c(255, 70, 40), pod_h=1.8)
    for s in (-1, 1):
        for k in range(6):  # camo blotches
            box(n, (s * 4.03, 0.4 + (k % 2) * 0.6, -4.8 + k * 1.9), (0.1, 0.7, 1.1), [CAM1, CAM3, CAM2][k % 3], False, shape="Rounded")
        box(n, (s * 3.25, 2.0, 5.7), (1.5, 1.3, 1.3), c(120, 96, 52))  # ammo crates
        box(n, (s * 3.25, 2.0, 6.37), (1.1, 0.2, 0.05), c(240, 220, 120), False)
        box(n, (s * 3.05, 6.1, -5.35), (0.9, 0.4, 1.6), c(60, 64, 70), False)  # tower armour plates
    box(n, (0, 7.95, -5.35), (0.9, 0.7, 0.9), c(60, 60, 64), False, shape="Cylinder")  # siren on the cap
    neon(n, (0, 8.55, -5.35), (0.75, 0.6, 0.75), c(255, 50, 40), "Ball")
    fx(n, "Smoke", (0, 1.0, 7.4), c(110, 110, 100))

    # ---------------------------------------------------------------- Lv26 CHROME: mirror steel, blue jets
    n = "Lv26"
    CHR, CHR2, STEEL, JET = c(215, 222, 232), c(150, 160, 175), c(90, 98, 112), c(80, 170, 255)
    chassis(n, CHR, CHR2, STEEL, JET, pod_h=1.9)
    for s in (-1, 1):
        neon(n, (s * 4.04, 0.45, 0), (0.1, 0.12, 11.4), JET)  # second blue line
        box(n, (s * 3.2, 1.0, 6.9), (1.8, 1.1, 1.1), STEEL, False, shape="Cylinder", yaw=90)  # jet nozzles
        neon(n, (s * 3.2, 1.0, 7.5), (0.08, 0.9, 0.9), JET, "Cylinder", yaw=90)
        fx(n, "Fire", (s * 3.2, 1.0, 8.0), JET)
        box(n, (s * 3.6, 5.6, -5.0), (0.25, 2.6, 2.2), CHR2, False, tilt=-s * 18)  # swept tower fins
    box(n, (0, 7.85, -5.35), (4.4, 0.35, 1.0), STEEL, False)  # spoiler on the cap
    for s in (-1, 1):
        box(n, (s * 1.9, 7.55, -5.35), (0.3, 0.6, 0.6), CHR2, False)
    neon(n, (0, 8.05, -5.35), (4.2, 0.08, 0.2), JET)
