"""ITEM SHOP WEAPONS (the bat is tools/blender_bat.py): one upright weapon per key, the hand at y = 1.0.
bash tools/bake_setpieces.sh Weapons   ->  Models/Props_v4/Weapons/pr_Weapons_<Key>.*
bash tools/upload_setpieces.sh Weapons ->  Models/Props_v4/ids.txt   (then Config.Weapons: Mesh / Tex / Center)
Stud units, upright along +Y, grip centre at (0, 1, 0). Cylinder axis = local X: vertical = size (h, d, d), tilt 90.
Bright chunky cartoon colours, no studs, no Neon (glow is added live: Config.Weapons[...].Fx).
"""
import math


def build(box, spike, c, rng):
    def cyl(n, y0, y1, d, col, x=0.0, z=0.0):
        box(n, (x, (y0 + y1) / 2, z), (y1 - y0, d, d), col, False, tilt=90, shape="Cylinder")

    def ball(n, pos, d, col):
        box(n, pos, (d, d, d), col, False, shape="Ball")

    def ring(n, y, d, col, h=0.12):
        cyl(n, y - h / 2, y + h / 2, d, col)

    def bat(n, wood, grip, cap, taper_d=0.4, barrel_d=0.86, top=5.0):
        cyl(n, -0.05, 0.12, 0.64, cap)  # knob
        cyl(n, 0.1, 1.9, 0.34, wood)  # handle
        cyl(n, 0.25, 1.75, 0.39, grip)  # grip wrap
        for k in range(5):  # taper
            y = 1.9 + k * 0.26
            cyl(n, y, y + 0.28, taper_d + (barrel_d - taper_d) * (k + 1) / 6, wood)
        cyl(n, 3.2, top, barrel_d, wood)  # barrel
        box(n, (0, top, 0), (barrel_d, barrel_d * 0.6, barrel_d), wood, False, shape="Ellipsoid")  # rounded end

    # ------------------------------------------------ NAIL BAT: a beat-up bat full of nails + a bandage
    n = "NailBat"
    WOOD, DARK, NAIL, BAND = c(176, 122, 70), c(110, 72, 40), c(170, 172, 180), c(236, 228, 210)
    bat(n, WOOD, DARK, DARK)
    ring(n, 3.55, 0.9, BAND, 0.28)
    ring(n, 4.35, 0.9, BAND, 0.22)
    for k in range(14):  # nails sticking out all round the barrel
        a = k * 2.4 + 0.3
        y = 3.3 + (k * 0.37) % 1.6
        r = 0.5
        box(n, (math.cos(a) * r, y, -math.sin(a) * r), (0.42, 0.13, 0.13), NAIL, False, yaw=math.degrees(a))
        box(n, (math.cos(a) * 0.71, y, -math.sin(a) * 0.71), (0.05, 0.24, 0.24), NAIL, False, yaw=math.degrees(a))
    CRACK, RUST, TAPE = c(96, 60, 32), c(170, 90, 50), c(60, 60, 66)
    for (y, a, L_) in ((2.6, 30, 0.7), (3.95, 140, 0.6), (4.6, 250, 0.5), (2.2, 300, 0.4)):  # cracks in the wood
        r_ = 0.25 + 0.1 * (y - 2)
        box(n, (math.cos(math.radians(a)) * r_, y, -math.sin(math.radians(a)) * r_), (0.06, L_, 0.06), CRACK, False,
            yaw=a, tilt=12)
    for y in (0.45, 0.85, 1.25, 1.65):  # grip tape wraps
        ring(n, y, 0.42, TAPE, 0.08)
    box(n, (0.22, 1.15, -0.1), (0.06, 0.5, 0.18), TAPE, False, tilt=-15)  # a loose tape end
    for k in range(3):  # rusty bolts through the barrel
        a = math.radians(70 + k * 120)
        box(n, (math.cos(a) * 0.44, 4.0 - k * 0.3, -math.sin(a) * 0.44), (0.12, 0.2, 0.2), RUST, False,
            yaw=math.degrees(a), shape="Cylinder")

    # ------------------------------------------------ STEEL BAT: shiny metal, red rubber grip, blue rings
    n = "SteelBat"
    STEEL, STEEL2, RUB, BLUE = c(196, 204, 216), c(130, 138, 152), c(210, 40, 40), c(40, 110, 230)
    bat(n, STEEL, RUB, STEEL2, barrel_d=0.84)
    for y in (3.45, 3.62, 4.6):
        ring(n, y, 0.87, BLUE, 0.1)
    ring(n, 1.8, 0.42, STEEL2, 0.1)
    for y in (0.35, 0.6, 0.85, 1.1, 1.35, 1.6):  # grip ridges
        ring(n, y, 0.43, c(160, 26, 26), 0.06)
    ring(n, 0.13, 0.7, BLUE, 0.06)  # knob ring
    box(n, (0, 5.22, 0), (0.06, 0.6, 0.6), STEEL2, False, tilt=90, shape="Cylinder")  # end cap disc
    for (y, a) in ((3.9, 30), (4.25, 200), (2.9, 110)):  # dents
        r_ = 0.38 if y > 3.2 else 0.3
        box(n, (math.cos(math.radians(a)) * r_, y, -math.sin(math.radians(a)) * r_), (0.1, 0.22, 0.22), STEEL2,
            False, yaw=a, shape="Ellipsoid")
    for k in range(5):  # a little blue star on the barrel
        a = math.radians(k * 72)
        box(n, (0.04 * math.cos(a), 4.05 + 0.12 * math.sin(a), -0.43), (0.08, 0.2, 0.04), BLUE, False,
            tilt=k * 72)

    # ------------------------------------------------ ICE HAMMER: a frosty war hammer with ice crystals
    n = "IceHammer"
    HAND, WRAP, ICE, ICE2, SNOW = c(70, 90, 140), c(220, 240, 255), c(120, 210, 255), c(60, 150, 230), c(245, 252, 255)
    cyl(n, -0.1, 4.3, 0.38, HAND)
    for k in range(6):
        ring(n, 0.2 + k * 0.28, 0.44, WRAP, 0.14)
    ball(n, (0, -0.15, 0), 0.6, ICE2)
    box(n, (0, 4.75, 0), (2.7, 1.45, 1.45), ICE, False, shape="Rounded")  # the head
    for s in (-1, 1):
        box(n, (s * 1.42, 4.75, 0), (0.25, 1.65, 1.65), ICE2, False, shape="Rounded")  # end caps
    box(n, (0, 5.5, 0), (2.4, 0.18, 1.2), SNOW, False, shape="Rounded")  # snow on top
    for x, h in ((-0.7, 0.9), (0.1, 1.3), (0.8, 0.8)):
        spike(n, (x, 5.45, rng.uniform(-0.2, 0.2)), h, 0.45, [ICE, SNOW, ICE], tiers=3)
    for s in (-1, 1):
        spike(n, (s * 1.5, 4.75, 0), 0.9, 0.5, [ICE2, ICE], tilt=-s * 90, tiers=2)
    RUNE = c(30, 80, 170)
    for s in (-1, 1):  # glowing-blue runes on both faces of the head
        for k in range(3):
            box(n, (-0.6 + k * 0.6, 4.75, s * 0.73), (0.14, 0.6, 0.04), RUNE, False, tilt=(k - 1) * 30)
        box(n, (0, 4.75, s * 0.73), (2.0, 0.08, 0.04), RUNE, False)
    for x in (-0.9, -0.3, 0.4, 1.0):  # icicles hanging under the head
        spike(n, (x, 4.05, rng.uniform(-0.3, 0.3)), 0.55, 0.25, [ICE, SNOW], tilt=180, tiers=2)
    box(n, (0, 4.1, 0), (0.62, 0.3, 0.62), ICE2, False, shape="Rounded")  # collar under the head
    for k in range(4):  # frost crystals on the pommel
        a = math.radians(k * 90 + 45)
        box(n, (math.cos(a) * 0.25, -0.25, -math.sin(a) * 0.25), (0.14, 0.4, 0.14), SNOW, False, yaw=k * 90 + 45,
            tilt=30)

    # ------------------------------------------------ LAVA SWORD: a glowing magma blade, gold guard
    n = "LavaSword"
    GRIP, GOLD, LAVA, LAVA2, ROCK = c(60, 30, 24), c(255, 196, 40), c(255, 110, 20), c(255, 200, 60), c(70, 34, 30)
    cyl(n, 0.2, 1.75, 0.34, GRIP)
    ball(n, (0, 0.1, 0), 0.5, GOLD)
    box(n, (0, 1.85, 0), (2.0, 0.34, 0.6), GOLD, False, shape="Rounded")  # crossguard
    for s in (-1, 1):
        ball(n, (s * 1.05, 1.85, 0), 0.5, LAVA)
    box(n, (0, 3.75, 0), (0.95, 3.6, 0.22), ROCK, False)  # dark rock core
    box(n, (0, 3.75, 0), (0.62, 3.5, 0.3), LAVA, False)  # glowing middle
    box(n, (0, 3.75, 0), (0.2, 3.3, 0.34), LAVA2, False)  # hot centre line
    box(n, (0, 5.5, 0), (0.67, 0.67, 0.22), ROCK, False, tilt=45)  # pointed tip
    box(n, (0, 5.5, 0), (0.44, 0.44, 0.3), LAVA, False, tilt=45)
    for (y, t) in ((2.5, 35), (3.1, -40), (3.8, 30), (4.4, -35), (4.95, 30)):  # glowing cracks in the rock
        for s in (-1, 1):
            box(n, (s * 0.36, y, 0), (0.28, 0.07, 0.36), LAVA2, False, tilt=t * s)
    for s in (-1, 1):  # chunky rocks on the guard
        box(n, (s * 0.6, 2.05, 0), (0.45, 0.35, 0.65), ROCK, False, shape="Rounded", tilt=s * 20)
    box(n, (0, 1.85, -0.33), (0.4, 0.4, 0.1), LAVA2, False, tilt=45)  # fire gem
    box(n, (0, 1.85, 0.33), (0.4, 0.4, 0.1), LAVA2, False, tilt=45)
    for y in (0.5, 0.85, 1.2, 1.55):  # gold grip wraps
        ring(n, y, 0.4, GOLD, 0.07)
    for k in range(4):  # little flames on the pommel
        a = math.radians(k * 90)
        box(n, (math.cos(a) * 0.18, -0.15, -math.sin(a) * 0.18), (0.12, 0.3, 0.12), LAVA, False, yaw=k * 90,
            tilt=25)

    # ------------------------------------------------ STORM AXE: a lightning axe, purple haft
    n = "StormAxe"
    HAFT, BAND, BLADE, EDGE, BOLT = c(90, 50, 140), c(40, 30, 60), c(70, 160, 255), c(240, 250, 255), c(255, 230, 40)
    cyl(n, -0.1, 5.2, 0.36, HAFT)
    for y in (0.3, 0.8, 1.3, 1.8):
        ring(n, y, 0.42, BAND, 0.16)
    box(n, (0, 4.6, 0), (0.6, 1.3, 0.6), BAND, False, shape="Rounded")  # the socket
    box(n, (0.8, 4.55, 0), (1.3, 1.1, 0.26), BLADE, False, shape="Rounded")  # the blade: a wide crescent
    for k in range(7):
        a = math.radians(-60 + k * 20)
        box(n, (1.25 + math.cos(a) * 0.45, 4.55 + math.sin(a) * 1.15, 0), (0.9, 0.55, 0.26), BLADE, False,
            tilt=math.degrees(a) * 0.6, shape="Rounded")
        box(n, (1.62 + math.cos(a) * 0.5, 4.55 + math.sin(a) * 1.25, 0), (0.28, 0.5, 0.3), EDGE, False,
            tilt=math.degrees(a) * 0.9)
    for (x, y, t) in ((1.05, 5.0, -30), (1.3, 4.55, 30), (1.1, 4.1, -30)):  # a lightning zigzag
        box(n, (x, y, 0), (0.2, 0.62, 0.34), BOLT, False, tilt=t)
    spike(n, (-0.3, 4.6, 0), 0.8, 0.5, [BAND, BLADE], tilt=90, tiers=2)  # back spike
    spike(n, (0, 5.2, 0), 0.7, 0.4, [BLADE, EDGE], tiers=2)  # top spike
    RIV, CLOUD = c(200, 205, 215), c(225, 230, 245)
    for (y, z) in ((4.2, -0.31), (5.0, -0.31), (4.2, 0.31), (5.0, 0.31)):  # rivets on the socket
        box(n, (0, y, z), (0.16, 0.16, 0.08), RIV, False, shape="Ball")
    for k in range(5):  # rivets along the blade
        a = math.radians(-50 + k * 25)
        box(n, (0.95 + math.cos(a) * 0.3, 4.55 + math.sin(a) * 0.7, 0), (0.12, 0.12, 0.34), RIV, False, shape="Ball")
    for y in (2.6, 3.2, 3.8):  # bolts painted down the haft
        box(n, (0, y, -0.18), (0.12, 0.42, 0.04), BOLT, False, tilt=25)
    spike(n, (0, -0.1, 0), 0.5, 0.35, [BAND, RIV], tilt=180, tiers=2)  # pommel spike
    for (x, y) in ((-0.15, 5.45), (0.2, 5.6), (0.05, 5.75)):  # a small storm cloud puff at the top
        box(n, (x, y, 0.0), (0.4, 0.3, 0.35), CLOUD, False, shape="Ellipsoid")

    # ------------------------------------------------ COSMIC BLADE: a long starry blade, pink + purple
    n = "CosmicBlade"
    GRIP, GUARD, BLADE, BLADE2, STAR = c(40, 30, 80), c(170, 80, 255), c(255, 110, 220), c(120, 70, 255), c(255, 245, 160)
    cyl(n, 0.2, 1.75, 0.34, GRIP)
    ball(n, (0, 0.05, 0), 0.55, STAR)
    box(n, (0, 1.9, 0), (2.4, 0.4, 0.55), GUARD, False, shape="Rounded")
    for s in (-1, 1):
        spike(n, (s * 1.1, 1.9, 0), 0.8, 0.45, [GUARD, STAR], tilt=-s * 60, tiers=2)
    ball(n, (0, 1.9, -0.25), 0.45, STAR)
    box(n, (0, 4.1, 0), (1.0, 4.0, 0.24), BLADE2, False)
    box(n, (0, 4.1, 0), (0.6, 3.9, 0.3), BLADE, False)
    for y in (2.8, 3.6, 4.4, 5.1):
        ball(n, (0, y, -0.12), 0.24, STAR)
    box(n, (0, 6.1, 0), (0.71, 0.71, 0.24), BLADE2, False, tilt=45)  # pointed tip
    box(n, (0, 6.1, 0), (0.42, 0.42, 0.3), BLADE, False, tilt=45)
    PLANET, RINGC = c(90, 210, 255), c(255, 200, 120)
    ball(n, (0, 1.9, 0.3), 0.42, PLANET)  # a tiny planet on the back of the guard
    box(n, (0, 1.9, 0.3), (0.8, 0.06, 0.8), RINGC, False, tilt=20, shape="Cylinder")
    for s in (-1, 1):  # sparkle stars along both edges
        for y in (2.6, 3.4, 4.2, 5.0, 5.6):
            box(n, (s * 0.52, y + s * 0.2, 0), (0.16, 0.16, 0.3), STAR, False, tilt=45)
    for k in range(4):  # a four-point star on the pommel
        box(n, (0, 0.05, 0), (0.12, 0.8, 0.12), STAR, False, tilt=k * 45)
    for y in (0.5, 0.9, 1.3):  # grip bands
        ring(n, y, 0.4, GUARD, 0.08)

    # ------------------------------------------------ VOID SCYTHE: a long black scythe, purple curved blade
    n = "VoidScythe"
    POLE, BAND, BLADE, EDGE, GEM = c(30, 26, 40), c(110, 60, 190), c(80, 30, 140), c(200, 140, 255), c(170, 60, 255)
    cyl(n, -0.3, 6.0, 0.36, POLE)
    for y in (0.4, 1.6, 3.0, 4.5):
        ring(n, y, 0.44, BAND, 0.16)
    ball(n, (0, -0.35, 0), 0.55, GEM)
    box(n, (0, 6.0, 0), (0.6, 0.8, 0.6), BAND, False, shape="Rounded")
    ball(n, (0, 6.0, -0.32), 0.42, GEM)
    for k in range(16):  # the curved blade sweeping out and down from the top (overlapping: one smooth curve)
        a = math.radians(5 + k * 10)
        R = 2.1
        x, y = math.sin(a) * R, 6.0 + math.cos(a) * R * 0.55 - 0.3
        w = 0.8 * (1 - k / 19)
        ang = -math.degrees(math.atan2(math.cos(a) * R, -math.sin(a) * R * 0.55))
        box(n, (x, y, 0), (0.75, w, 0.2), BLADE, False, tilt=ang)
        box(n, (x, y - w * 0.42, 0), (0.75, 0.16, 0.26), EDGE, False, tilt=ang)
        if k % 4 == 1:  # little spikes on the back of the blade
            box(n, (x, y + w * 0.55, 0), (0.22, 0.3, 0.18), POLE, False, tilt=ang + 20)
    CHAIN = c(150, 150, 165)
    for k in range(5):  # a short chain hanging from the head
        box(n, (-0.32, 5.6 - k * 0.24, 0), (0.1, 0.22, 0.16 if k % 2 == 0 else 0.06), CHAIN, False, shape="Rounded")
    ball(n, (-0.32, 4.4, 0), 0.3, GEM)
    for y in (1.0, 2.3, 3.75, 5.2):  # purple cracks of void along the pole
        box(n, (0, y, -0.18), (0.08, 0.3, 0.04), GEM, False, tilt=20)
    for k in range(3):  # spikes around the top
        a = math.radians(k * 120)
        spike(n, (math.cos(a) * 0.3, 6.35, -math.sin(a) * 0.3), 0.45, 0.2, [BAND, EDGE], tiers=2)
