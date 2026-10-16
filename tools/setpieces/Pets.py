"""PETS v2 (owner: "like the concept pictures but blocky too"): each pet its OWN build from chunky studded blocks
with soft bevels, following its approved FLUX concept (tools/flux_pets_v2.py). Same kit + bake as the props / eggs:
build(box, spike, c, rng); stud units, ground y = 0, front = -Z. Bake: bash tools/bake_setpieces.sh Pets [Pet ...]
"""


def build(box, spike, c, rng):
    BLACK, WHITE = c(22, 20, 26), c(250, 250, 250)

    def eyes(n, x, y, z, s=1.0):
        """big glossy block eyes on a face looking down -Z: black block + two white shines"""
        for sd in (-1, 1):
            box(n, (sd * x, y, z), (0.62 * s, 0.78 * s, 0.24), BLACK, False)
            box(n, (sd * x + 0.12 * s, y + 0.17 * s, z - 0.1), (0.22 * s, 0.24 * s, 0.1), WHITE, False)
            box(n, (sd * x - 0.13 * s, y - 0.2 * s, z - 0.1), (0.11 * s, 0.12 * s, 0.1), WHITE, False)

    # ===================================================== PUPPY (Meadow, Common) v3 - "10000x better" (owner): soft
    # rounded chunky blocks (still studded), 3 tones, a cute face (big shiny eyes, blush, little mouth), toe lines
    n = "Puppy"
    GOLD, GOLD2, GOLD3 = c(240, 178, 76), c(205, 140, 55), c(255, 205, 120)
    CREAM, RED, RED2, PINK = c(255, 236, 200), c(225, 45, 55), c(180, 30, 40), c(255, 125, 150)
    BLUSH = c(255, 150, 160)
    for sx in (-1, 1):
        for sz, h in ((-1, 1.2), (1, 1.1)):
            leg = "Leg" + ("F" if sz < 0 else "B") + ("N" if sx < 0 else "P")
            box(n, (sx * 0.85, h / 2 + 0.2, sz * 1.05), (0.95, h, 0.95), GOLD2, shape="Soft", tag=leg)
            box(n, (sx * 0.85, 0.25, sz * 1.05 - 0.12), (1.1, 0.5, 1.2), CREAM, shape="Soft", tag=leg)  # paw
            for tx in (-0.2, 0.2):  # toe lines
                box(n, (sx * 0.85 + tx, 0.3, sz * 1.05 - 0.72), (0.06, 0.3, 0.06), GOLD2, False, tag=leg)
    box(n, (0, 1.95, 0.15), (2.7, 2.0, 3.3), GOLD, shape="Soft")  # body
    box(n, (0, 2.85, 0.35), (2.2, 0.5, 2.6), GOLD2, shape="Soft")  # darker saddle on its back
    box(n, (0, 1.6, -1.25), (1.7, 1.4, 0.8), CREAM, shape="Soft")  # chest + belly
    box(n, (0, 2.45, 1.85), (0.6, 0.6, 1.0), GOLD, shape="Rounded", tilt=-40)  # tail curling up
    box(n, (0, 3.05, 2.2), (0.55, 0.55, 0.7), CREAM, shape="Rounded", tilt=-60)
    HY, HZ = 4.15, -1.1
    box(n, (0, HY, HZ), (3.1, 2.7, 2.7), GOLD, shape="Rounded")  # big chibi head
    box(n, (0, HY + 0.95, HZ - 0.35), (1.9, 0.6, 1.6), GOLD3, shape="Rounded")  # lighter forehead
    box(n, (0, HY - 0.6, HZ - 1.3), (1.7, 1.15, 0.9), CREAM, shape="Rounded")  # muzzle
    box(n, (0, HY - 0.2, HZ - 1.78), (0.7, 0.48, 0.32), c(30, 26, 32), shape="Rounded")  # nose
    box(n, (0.13, HY - 0.08, HZ - 1.95), (0.16, 0.12, 0.05), c(250, 250, 250), False)  # shine on the nose
    box(n, (0, HY - 0.85, HZ - 1.77), (0.42, 0.1, 0.06), c(60, 40, 40), False)  # little mouth
    box(n, (0.18, HY - 1.12, HZ - 1.68), (0.42, 0.5, 0.15), PINK, shape="Rounded", tilt=12)  # tongue out
    for sd in (-1, 1):  # big shiny eyes + blush
        box(n, (sd * 0.72, HY + 0.2, HZ - 1.37), (0.7, 0.9, 0.2), c(28, 24, 30), False)
        box(n, (sd * 0.72 + 0.14, HY + 0.42, HZ - 1.48), (0.26, 0.28, 0.05), c(255, 255, 255), False)
        box(n, (sd * 0.72 - 0.16, HY - 0.02, HZ - 1.48), (0.13, 0.14, 0.05), c(255, 255, 255), False)
        box(n, (sd * 1.15, HY - 0.45, HZ - 1.36), (0.45, 0.25, 0.08), BLUSH, False)
    for sd in (-1, 1):  # soft floppy ears, darker, hanging down the sides
        box(n, (sd * 1.65, HY + 0.1, HZ + 0.1), (0.55, 2.0, 1.25), GOLD2, shape="Rounded", tilt=sd * 12)
        box(n, (sd * 1.78, HY - 0.75, HZ + 0.1), (0.55, 0.5, 1.15), c(175, 115, 45), shape="Rounded", tilt=sd * 12)
    # red bandana: a band round the neck + the triangle flap with a knot, white polka dots
    box(n, (0, 2.9, HZ + 0.2), (2.75, 0.5, 2.5), RED, shape="Rounded")
    box(n, (0, 2.4, -1.75), (1.2, 1.2, 0.3), RED, tilt=45)
    box(n, (0, 2.95, -1.6), (0.45, 0.4, 0.35), RED2, shape="Rounded")  # the knot
    for x, y in ((-0.25, 2.55), (0.25, 2.55), (0, 2.15)):
        box(n, (x, y, -1.92), (0.16, 0.16, 0.06), c(255, 255, 255), False)

    # ===================================================== the v3 look (owner: "left for sure" - the soft Puppy):
    # soft rounded chunky studded blocks, 2-3 tones, a cute face, toe lines. Meadow stays SIMPLE (no props).
    def face(n, x, y, z, s=1.0, blush=None):
        """big shiny eyes (two white shines each) on a face looking down -Z, + optional blush cheeks"""
        for sd in (-1, 1):
            box(n, (sd * x, y, z), (0.7 * s, 0.9 * s, 0.2), c(28, 24, 30), False)
            box(n, (sd * x + 0.14 * s, y + 0.22 * s, z - 0.11), (0.26 * s, 0.28 * s, 0.05), c(255, 255, 255), False)
            box(n, (sd * x - 0.16 * s, y - 0.18 * s, z - 0.11), (0.13 * s, 0.14 * s, 0.05), c(255, 255, 255), False)
            if blush:
                box(n, (sd * (x + 0.45 * s), y - 0.62 * s, z + 0.01), (0.42 * s, 0.24 * s, 0.08), blush, False)

    def legs4(n, x, zf, zb, h, w, col, paw=None, toe=None):
        """four soft walking legs (tagged so they move), optional paws with toe lines"""
        for sx in (-1, 1):
            for z, fb in ((zf, "F"), (zb, "B")):
                tag = "Leg" + fb + ("N" if sx < 0 else "P")
                box(n, (sx * x, h / 2 + 0.15, z), (w, h, w), col, shape="Soft", tag=tag)
                if paw:
                    box(n, (sx * x, 0.22, z - 0.08), (w * 1.15, 0.45, w * 1.25), paw, shape="Soft", tag=tag)
                    for tx in (-0.18, 0.18):
                        box(n, (sx * x + tx * w, 0.27, z - 0.08 - w * 0.62), (0.06, 0.26, 0.06), toe or col, False, tag=tag)

    BLUSH = c(255, 150, 165)

    # ===================================================== LADYBUG (Common, NEW): round red shell, black spots, a
    # black head with a cute face, antennae, little legs
    n = "Ladybug"
    RED, RED2, RED3, BLK = c(230, 45, 50), c(190, 30, 38), c(255, 95, 95), c(34, 30, 38)
    for sx in (-1, 1):
        for z, fb in ((-0.9, "F"), (0.9, "B")):
            box(n, (sx * 1.3, 0.45, z), (0.55, 0.9, 0.45), BLK, shape="Rounded", tilt=sx * -20,
                tag="Leg" + fb + ("N" if sx < 0 else "P"))
        box(n, (sx * 1.4, 0.45, 0), (0.55, 0.9, 0.45), BLK, shape="Rounded", tilt=sx * -20)
    box(n, (0, 0.95, 0.15), (2.8, 0.8, 3.0), BLK, shape="Soft")  # belly
    box(n, (0, 1.9, 0.15), (3.3, 1.8, 3.5), RED, shape="Soft")  # the round shell
    box(n, (0, 2.75, 0.15), (2.5, 0.5, 2.7), RED3, shape="Rounded")  # its shiny top
    box(n, (0, 2.0, 0.15), (0.12, 1.6, 3.55), RED2, False)  # the line between the wings
    for sx in (-1, 1):  # spots round the shell
        for z, y in ((-0.8, 2.15), (0.9, 2.2), (0.05, 1.45)):
            box(n, (sx * 1.66, y, z), (0.1, 0.55, 0.62), BLK, False)
    for x, z in ((-0.6, -0.3), (0.6, -0.3), (0, 0.9)):
        box(n, (x, 3.02, z), (0.55, 0.08, 0.55), BLK, False)
    box(n, (0, 1.55, -1.85), (2.2, 1.7, 1.2), BLK, shape="Rounded")  # head
    face(n, 0.48, 1.7, -2.47, s=0.9, blush=c(255, 110, 130))
    box(n, (0, 1.05, -2.46), (0.45, 0.1, 0.06), c(255, 120, 140), False)  # smile
    for sx in (-1, 1):  # antennae with round tips
        box(n, (sx * 0.45, 2.75, -2.05), (0.14, 1.0, 0.14), BLK, tilt=sx * -25)
        box(n, (sx * 0.72, 3.25, -2.1), (0.38, 0.38, 0.38), BLK, shape="Ball")

    # ===================================================== KITTY (Uncommon): a grey tabby kitten
    n = "Kitty"
    GREY, GREY2, GREY3, PINKN, WH2 = c(155, 157, 168), c(100, 101, 112), c(190, 192, 202), c(255, 150, 170), c(242, 242, 246)
    legs4(n, 0.62, -0.75, 0.8, 0.95, 0.6, GREY, paw=WH2, toe=GREY2)
    box(n, (0, 1.75, 0.15), (2.0, 1.55, 2.6), GREY, shape="Soft")  # body
    box(n, (0, 1.55, -1.0), (1.3, 1.1, 0.55), WH2, shape="Soft")  # white chest
    for z in (-0.35, 0.3, 0.95):  # tabby stripes over its back
        box(n, (0, 2.53, z), (1.6, 0.08, 0.24), GREY2, False)
    box(n, (0, 2.45, 1.55), (0.45, 1.5, 0.45), GREY, shape="Rounded", tilt=-15)  # tail up
    box(n, (0, 3.25, 1.75), (0.45, 0.5, 0.45), GREY2, shape="Rounded")
    HY, HZ = 3.35, -0.8
    box(n, (0, HY, HZ), (2.5, 2.1, 2.1), GREY, shape="Rounded")  # head
    box(n, (0, HY + 0.8, HZ - 0.3), (1.5, 0.45, 1.3), GREY3, shape="Rounded")  # lighter forehead
    for x in (-0.38, 0, 0.38):  # forehead stripes
        box(n, (x, HY + 0.72, HZ - 1.08), (0.14, 0.42, 0.06), GREY2, False)
    for sd in (-1, 1):  # pointy ears (wide base + tip), pink inside
        box(n, (sd * 0.78, HY + 1.12, HZ), (0.75, 0.6, 0.55), GREY, tilt=sd * -14)
        box(n, (sd * 0.86, HY + 1.55, HZ), (0.42, 0.45, 0.45), GREY, tilt=sd * -14)
        box(n, (sd * 0.8, HY + 1.2, HZ - 0.3), (0.32, 0.45, 0.06), PINKN, False, tilt=sd * -14)
    box(n, (0, HY - 0.5, HZ - 1.05), (1.05, 0.65, 0.4), WH2, shape="Rounded")  # muzzle
    box(n, (0, HY - 0.25, HZ - 1.27), (0.3, 0.2, 0.08), PINKN, False)  # nose
    for sd in (-1, 1):  # whiskers
        for dy in (-0.1, -0.32):
            box(n, (sd * 1.0, HY - 0.35 + dy, HZ - 1.15), (0.6, 0.05, 0.05), GREY2, False)
    face(n, 0.55, HY + 0.15, HZ - 1.08, s=0.82, blush=BLUSH)

    # ===================================================== HEDGEHOG (Uncommon, NEW): a plain spiky hedgehog
    n = "Hedgehog"
    BR, BR2, BR3, CR = c(145, 98, 62), c(108, 70, 42), c(175, 125, 82), c(252, 230, 198)
    legs4(n, 0.75, -0.7, 0.85, 0.65, 0.6, CR)
    box(n, (0, 1.5, 0.25), (2.7, 1.9, 2.8), BR, shape="Soft")  # round body
    box(n, (0, 1.3, -1.05), (2.0, 1.5, 1.0), CR, shape="Rounded")  # face
    box(n, (0, 1.1, -1.68), (0.95, 0.7, 0.6), CR, shape="Rounded")  # snout
    box(n, (0, 1.3, -2.0), (0.4, 0.32, 0.2), c(30, 26, 32), shape="Rounded")  # nose
    face(n, 0.48, 1.65, -1.57, s=0.75, blush=BLUSH)
    for x, y, z in ((-0.9, 2.35, -0.2), (0, 2.5, -0.3), (0.9, 2.35, -0.2), (-1.2, 2.0, 0.75), (0, 2.55, 0.65),
                    (1.2, 2.0, 0.75), (-0.65, 2.15, 1.5), (0.65, 2.15, 1.5)):
        spike(n, (x, y, z), 0.85, 0.6, [BR2, BR3], tilt=x * -18, lean=-22, tiers=2)  # spikes swept back

    # ===================================================== BUNNY (Rare): just a bunny - long ears up
    n = "Bunny"
    BG, BG2, BW = c(172, 175, 186), c(140, 142, 155), c(245, 245, 250)
    legs4(n, 0.7, -0.6, 0.8, 0.7, 0.62, BG, paw=BW, toe=BG2)
    box(n, (0, 1.55, 0.3), (2.3, 1.75, 2.5), BG, shape="Soft")  # body
    box(n, (0, 1.4, -0.8), (1.5, 1.25, 0.6), BW, shape="Soft")  # chest
    box(n, (0, 1.2, 1.65), (0.85, 0.85, 0.7), BW, shape="Rounded")  # puff tail
    HY = 3.2
    box(n, (0, HY, -0.4), (2.4, 2.15, 2.1), BG, shape="Rounded")  # head
    box(n, (0, HY - 0.5, -1.38), (1.15, 0.8, 0.4), BW, shape="Rounded")  # muzzle
    box(n, (0, HY - 0.25, -1.6), (0.32, 0.24, 0.08), c(255, 140, 160), False)  # nose
    face(n, 0.55, HY + 0.15, -1.47, s=0.82, blush=BLUSH)
    for sd in (-1, 1):  # long ears, pink inside, a little bend at the top
        box(n, (sd * 0.5, HY + 1.9, -0.35), (0.6, 2.0, 0.42), BG, shape="Rounded", tilt=sd * -8)
        box(n, (sd * 0.62, HY + 3.0, -0.35), (0.55, 0.6, 0.4), BG2, shape="Rounded", tilt=sd * -25)
        box(n, (sd * 0.5, HY + 1.9, -0.58), (0.28, 1.5, 0.06), c(255, 175, 190), False, tilt=sd * -8)

    # ===================================================== SPROUT DEER (Epic, NEW): a fawn with blossom antlers
    n = "Sprout Deer"
    FA, FA2, FW, BRN, BL = c(205, 130, 70), c(165, 98, 48), c(252, 238, 216), c(115, 78, 52), c(255, 165, 205)
    legs4(n, 0.6, -1.0, 1.1, 1.75, 0.48, FA2, paw=c(70, 50, 40))
    box(n, (0, 2.35, 0.05), (1.9, 1.45, 3.1), FA, shape="Soft")  # body
    box(n, (0, 2.05, -1.1), (1.25, 0.95, 0.6), FW, shape="Soft")  # chest
    for x, z in ((-0.5, -0.3), (0.5, 0.5), (-0.4, 0.9), (0.3, -0.6), (0, 0.2)):
        box(n, (x, 3.08, z), (0.3, 0.08, 0.3), FW, False)  # fawn spots
    box(n, (0, 2.8, 1.7), (0.55, 0.65, 0.45), FW, shape="Rounded", tilt=-20)  # tail
    box(n, (0, 3.3, -1.3), (0.85, 1.4, 0.85), FA, shape="Rounded", tilt=20)  # neck
    HY = 4.25
    box(n, (0, HY, -1.6), (1.8, 1.6, 1.6), FA, shape="Rounded")  # head
    box(n, (0, HY - 0.4, -2.5), (0.95, 0.75, 0.7), FW, shape="Rounded")  # muzzle
    box(n, (0, HY - 0.2, -2.85), (0.34, 0.26, 0.15), c(30, 26, 32), shape="Rounded")
    face(n, 0.45, HY + 0.15, -2.42, s=0.72, blush=BLUSH)
    for sd in (-1, 1):  # ears + branch antlers in bloom
        box(n, (sd * 1.05, HY + 0.3, -1.45), (0.75, 0.38, 0.48), FA, shape="Rounded", tilt=sd * 20)
        box(n, (sd * 0.4, HY + 1.15, -1.45), (0.22, 0.9, 0.22), BRN, tilt=sd * -15)
        box(n, (sd * 0.75, HY + 1.75, -1.45), (0.2, 0.8, 0.2), BRN, tilt=sd * -45)
        box(n, (sd * 0.35, HY + 1.95, -1.45), (0.2, 0.7, 0.2), BRN, tilt=sd * 10)
        for bx, by in ((1.05, 2.05), (0.35, 2.35), (0.6, 1.5)):
            box(n, (sd * bx, HY + by, -1.45), (0.45, 0.45, 0.45), BL, shape="Rounded")

    # ===================================================== SUNNY FOX (Legendary): a golden fox, a big fluffy tail,
    # a little glowing sun mark on its forehead
    n = "Sunny Fox"
    FX, FX2, FX3, FW, FD = c(248, 162, 40), c(215, 118, 28), c(255, 195, 90), c(255, 246, 230), c(70, 45, 35)
    legs4(n, 0.62, -1.0, 1.05, 1.3, 0.52, FX2, paw=FD)
    box(n, (0, 1.95, 0.0), (1.9, 1.4, 2.9), FX, shape="Soft")  # body
    box(n, (0, 1.7, -1.15), (1.25, 1.0, 0.6), FW, shape="Soft")  # white chest
    box(n, (0, 2.3, 1.8), (1.2, 1.1, 1.3), FX, shape="Rounded", tilt=-25)  # big fluffy tail...
    box(n, (0, 3.0, 2.4), (1.45, 1.35, 1.45), FX3, shape="Rounded", tilt=-40)
    box(n, (0, 3.75, 2.8), (1.1, 1.0, 1.1), FW, shape="Rounded", tilt=-50)  # ...white tip
    HY, HZ = 3.15, -1.55
    box(n, (0, HY, HZ), (2.0, 1.7, 1.75), FX, shape="Rounded")  # head
    box(n, (0, HY + 0.65, HZ - 0.2), (1.3, 0.45, 1.1), FX3, shape="Rounded")  # lighter forehead
    box(n, (0, HY - 0.4, HZ - 1.1), (1.0, 0.7, 0.9), FW, shape="Rounded")  # pointed muzzle
    box(n, (0, HY - 0.2, HZ - 1.57), (0.34, 0.27, 0.15), FD, shape="Rounded")  # nose
    face(n, 0.47, HY + 0.15, HZ - 0.9, s=0.75, blush=BLUSH)
    for sd in (-1, 1):  # tall pointy ears: wide base + dark tip, pink inside
        box(n, (sd * 0.58, HY + 1.1, HZ + 0.1), (0.8, 0.8, 0.5), FX, tilt=sd * -12)
        box(n, (sd * 0.7, HY + 1.65, HZ + 0.1), (0.48, 0.55, 0.42), FD, tilt=sd * -12)
        box(n, (sd * 0.6, HY + 1.12, HZ - 0.16), (0.35, 0.45, 0.06), c(255, 175, 160), False, tilt=sd * -12)
    box(n, (0, HY + 0.65, HZ - 0.89), (0.42, 0.42, 0.1), c(255, 230, 80), True, tilt=45, mat="Neon")  # sun mark

    # ===================================================== RAINBOW SLIME (Mythic): a jelly cube in rainbow layers, a
    # little gold crown with a gem, a cute face, drips down its sides (it hops)
    n = "Rainbow Slime"
    BANDS = [c(240, 70, 80), c(255, 150, 50), c(255, 220, 70), c(110, 210, 90), c(80, 160, 255), c(170, 100, 240)]
    for i, col in enumerate(BANDS):  # soft stacked rainbow layers, bottom (red) to top (purple)
        w = 3.1 - (0.25 if i == 5 else 0)
        box(n, (0, 0.28 + i * 0.5, 0), (w, 0.58, w - 0.2), col, shape="Rounded")
    # (no drips - owner: they looked like stubby arms)
    face(n, 0.58, 2.05, -1.47, s=1.05, blush=BLUSH)
    box(n, (0, 1.42, -1.47), (0.5, 0.12, 0.08), c(40, 30, 40), False)  # smile
    GD, GD2, GEM = c(255, 205, 60), c(220, 160, 40), c(80, 220, 255)
    box(n, (0, 3.4, 0), (1.55, 0.5, 1.55), GD, shape="Rounded")  # crown band
    for x, z in ((-0.55, -0.55), (0.55, -0.55), (-0.55, 0.55), (0.55, 0.55)):
        box(n, (x, 3.8, z), (0.38, 0.5, 0.38), GD2)  # crown points
    box(n, (0, 3.45, -0.8), (0.38, 0.38, 0.12), GEM, True, tilt=45, mat="Neon")  # the gem
