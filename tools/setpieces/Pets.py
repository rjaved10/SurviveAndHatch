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

    # ===================================================== PUPPY (Meadow, Common): chubby golden pup, one floppy
    # ear, a red bandana, tongue out
    n = "Puppy"
    GOLD, GOLD2, CREAM, RED, PINK = c(236, 172, 70), c(205, 138, 52), c(255, 232, 190), c(222, 40, 50), c(255, 120, 150)
    # legs + cream paws
    for sx in (-1, 1):
        for sz, h in ((-1, 1.25), (1, 1.15)):
            leg = "Leg" + ("F" if sz < 0 else "B") + ("N" if sx < 0 else "P")  # (its own moving part: it walks)
            box(n, (sx * 0.85, h / 2, sz * 1.05), (0.95, h, 0.95), GOLD2, tag=leg)
            box(n, (sx * 0.85, 0.2, sz * 1.05 - 0.1), (1.05, 0.4, 1.15), CREAM, tag=leg)
    box(n, (0, 2.0, 0.15), (2.7, 1.9, 3.4), GOLD)  # body
    box(n, (0, 1.75, -1.35), (1.7, 1.3, 0.6), CREAM)  # chest
    box(n, (0, 2.85, 0.4), (2.3, 0.4, 2.6), GOLD2, tilt=0)  # back stripe (a darker saddle)
    # tail: two blocks curling up
    box(n, (0, 2.6, 1.95), (0.55, 0.55, 0.9), GOLD, tilt=-35)
    box(n, (0, 3.15, 2.25), (0.5, 0.5, 0.75), CREAM, tilt=-60)
    # head (big, chibi)
    HY, HZ = 4.1, -1.15
    box(n, (0, HY, HZ), (2.9, 2.5, 2.6), GOLD)
    box(n, (0, HY + 1.3, HZ + 0.1), (2.3, 0.35, 2.1), GOLD2)  # the top of the head
    box(n, (0, HY - 0.55, HZ - 1.5), (1.55, 1.05, 0.9), CREAM)  # snout
    box(n, (0, HY - 0.15, HZ - 2.0), (0.62, 0.42, 0.3), BLACK)  # nose
    box(n, (0.25, HY - 1.05, HZ - 1.85), (0.45, 0.5, 0.18), PINK, tilt=15)  # tongue out
    box(n, (-0.95, HY + 0.15, HZ - 1.23), (0.65, 0.65, 0.15), c(150, 95, 40), False)  # the eye patch
    eyes(n, 0.68, HY + 0.2, HZ - 1.36)
    # floppy ears hanging down the sides of the head (flush at the top corners, tipped out a little) - owner:
    # the stick-out / standing ears looked weird
    for sd in (-1, 1):
        box(n, (sd * 1.62, HY + 0.15, HZ + 0.1), (0.5, 1.9, 1.15), GOLD2, tilt=sd * 10)
        box(n, (sd * 1.75, HY - 0.75, HZ + 0.1), (0.5, 0.45, 1.1), c(170, 110, 40), tilt=sd * 10)  # darker tips
    # red bandana: a band round the neck + the triangle flap in front, white polka dots
    box(n, (0, 2.95, HZ + 0.2), (2.6, 0.45, 2.4), RED)
    box(n, (0, 2.45, -1.6), (1.15, 1.15, 0.3), RED, tilt=45)
    for x, y in ((-0.25, 2.65), (0.25, 2.65), (0, 2.25)):
        box(n, (x, y, -1.78), (0.18, 0.18, 0.08), WHITE, False)

    def legs4(n, x, zf, zb, h, w, col, paw=None):
        """four walking legs (tagged so they move): front at zf, back at zb, +-x"""
        for sx in (-1, 1):
            for z, fb in ((zf, "F"), (zb, "B")):
                tag = "Leg" + fb + ("N" if sx < 0 else "P")
                box(n, (sx * x, h / 2, z), (w, h, w), col, tag=tag)
                if paw:
                    box(n, (sx * x, 0.18, z - 0.05), (w * 1.12, 0.36, w * 1.18), paw, tag=tag)

    # ===================================================== LADYBUG (Meadow, Common, NEW): a round shiny red shell
    # with black spots, a black head with big eyes, antennae, six little legs
    n = "Ladybug"
    RED, RED2, BLK = c(225, 35, 40), c(190, 25, 30), c(26, 24, 30)
    for sx in (-1, 1):  # six little legs: front + back pairs walk, the middle pair is fixed
        for z, fb in ((-0.9, "F"), (0.9, "B")):
            box(n, (sx * 1.35, 0.45, z), (0.6, 0.9, 0.45), BLK, tilt=sx * -20, tag="Leg" + fb + ("N" if sx < 0 else "P"))
        box(n, (sx * 1.45, 0.45, 0), (0.6, 0.9, 0.45), BLK, tilt=sx * -20)
    box(n, (0, 0.85, 0.1), (2.7, 0.7, 3.0), BLK)  # belly
    box(n, (0, 1.55, 0.1), (3.2, 0.9, 3.4), RED)  # the shell, stacked into a dome
    box(n, (0, 2.3, 0.15), (2.7, 0.7, 2.9), RED)
    box(n, (0, 2.85, 0.2), (1.9, 0.5, 2.1), RED2)
    box(n, (0, 2.62, 0.2), (0.12, 0.3, 2.95), BLK, False)  # the line down the middle of the wings
    # spots ON the outside of the shell (between the layers they were hidden): on each side + on top
    for sx in (-1, 1):
        for z, y, w in ((-0.75, 1.55, 0.7), (0.85, 1.55, 0.7), (0.0, 2.3, 0.6)):
            xs = 1.62 if y < 2 else 1.37
            box(n, (sx * xs, y, z), (0.1, w * 0.8, w), BLK, False)
    for x, z in ((-0.5, 0.0), (0.5, 0.0), (0, 0.85)):
        box(n, (x, 3.12, z), (0.5, 0.1, 0.5), BLK, False)
    box(n, (0, 1.4, -1.85), (2.1, 1.5, 1.0), BLK)  # head
    eyes(n, 0.5, 1.55, -2.37, s=0.95)
    box(n, (0, 1.0, -2.36), (0.6, 0.12, 0.1), c(255, 120, 140), False)  # smile
    for sx in (-1, 1):  # antennae with round tips
        box(n, (sx * 0.45, 2.55, -2.05), (0.14, 1.0, 0.14), BLK, tilt=sx * -25)
        box(n, (sx * 0.72, 3.05, -2.1), (0.34, 0.34, 0.34), BLK, shape="Ball")

    # Meadow pets stay SIMPLE (owner: no props - the daisies read as eggs, the strawberry as an apple; "just do bunny")

    # ===================================================== KITTY (Meadow, Uncommon): a plain grey tabby kitten
    n = "Kitty"
    GREY, GREY2, PINKN, WH2 = c(150, 152, 160), c(95, 96, 106), c(255, 150, 170), c(238, 238, 242)
    legs4(n, 0.62, -0.7, 0.75, 0.9, 0.55, GREY, paw=WH2)
    box(n, (0, 1.55, 0.15), (1.9, 1.3, 2.4), GREY)  # body
    box(n, (0, 1.5, -1.0), (1.2, 0.9, 0.3), WH2)  # white chest
    for z in (-0.3, 0.3, 0.9):  # tabby stripes on its back
        box(n, (0, 2.22, z), (1.5, 0.08, 0.22), GREY2, False)
    box(n, (0, 2.3, 1.5), (0.4, 1.4, 0.4), GREY, tilt=-15)  # tail up
    box(n, (0, 3.05, 1.65), (0.4, 0.4, 0.4), GREY2)
    HY, HZ = 3.0, -0.75
    box(n, (0, HY, HZ), (2.1, 1.7, 1.8), GREY)  # head
    for x in (-0.4, 0, 0.4):  # forehead stripes
        box(n, (x, HY + 0.62, HZ - 0.92), (0.15, 0.42, 0.08), GREY2, False)
    for sd in (-1, 1):  # pointy cat ears, pink inside
        spike(n, (sd * 0.68, HY + 0.85, HZ), 0.85, 0.65, [GREY, GREY], tilt=sd * -12, tiers=2)
        box(n, (sd * 0.68, HY + 1.03, HZ - 0.3), (0.28, 0.38, 0.08), PINKN, False, tilt=sd * -12)
    box(n, (0, HY - 0.45, HZ - 0.95), (0.9, 0.55, 0.25), WH2)  # muzzle
    box(n, (0, HY - 0.22, HZ - 1.1), (0.28, 0.2, 0.1), PINKN, False)  # nose
    eyes(n, 0.5, HY + 0.15, HZ - 0.96, s=0.8)

    # ===================================================== HEDGEHOG (Meadow, Uncommon, NEW): a plain spiky hedgehog
    n = "Hedgehog"
    BR, BR2, CR = c(140, 95, 60), c(110, 72, 44), c(250, 228, 196)
    legs4(n, 0.75, -0.7, 0.8, 0.7, 0.6, CR)
    box(n, (0, 1.35, 0.2), (2.6, 1.6, 2.6), BR)  # body
    box(n, (0, 1.2, -1.15), (1.9, 1.3, 1.0), CR)  # face
    box(n, (0, 1.05, -1.75), (0.85, 0.65, 0.55), CR)  # snout
    box(n, (0, 1.2, -2.05), (0.32, 0.26, 0.12), BLK, False)  # nose
    eyes(n, 0.45, 1.55, -1.67, s=0.75)
    for x, y, z in ((-0.9, 2.2, -0.2), (0, 2.3, -0.3), (0.9, 2.2, -0.2), (-1.15, 1.85, 0.7), (0, 2.3, 0.6),
                    (1.15, 1.85, 0.7), (-0.6, 1.95, 1.4), (0.6, 1.95, 1.4)):
        spike(n, (x, y, z), 0.8, 0.55, [BR2, BR], tilt=x * -18, lean=-20, tiers=2)  # spikes swept back

    # ===================================================== BUNNY (Meadow, Rare): just a bunny - long ears up
    n = "Bunny"
    BG, BW = c(170, 172, 182), c(240, 240, 245)
    legs4(n, 0.7, -0.6, 0.75, 0.75, 0.6, BG, paw=BW)
    box(n, (0, 1.45, 0.3), (2.2, 1.6, 2.4), BG)  # body
    box(n, (0, 1.3, -0.75), (1.4, 1.2, 0.5), BW)  # chest
    box(n, (0, 1.05, 1.6), (0.7, 0.7, 0.6), BW)  # puff tail
    HY = 3.0
    box(n, (0, HY, -0.4), (2.2, 2.0, 2.0), BG)  # head
    box(n, (0, HY - 0.45, -1.35), (1.1, 0.75, 0.3), BW)  # muzzle
    box(n, (0, HY - 0.25, -1.52), (0.3, 0.22, 0.1), c(255, 140, 160), False)  # nose
    eyes(n, 0.5, HY + 0.15, -1.43, s=0.8)
    for sd in (-1, 1):  # long ears, pink inside
        box(n, (sd * 0.5, HY + 1.85, -0.35), (0.55, 2.0, 0.4), BG, tilt=sd * -8)
        box(n, (sd * 0.5, HY + 1.85, -0.57), (0.28, 1.6, 0.1), c(255, 175, 190), False, tilt=sd * -8)

    # ===================================================== SPROUT DEER (Meadow, Epic, NEW): a fawn whose antlers are
    # blooming branches with pink blossoms
    n = "Sprout Deer"
    FA, FA2, FW, BRN, BL = c(200, 125, 65), c(160, 95, 45), c(250, 236, 214), c(110, 75, 50), c(255, 160, 200)
    legs4(n, 0.6, -1.0, 1.1, 1.8, 0.45, FA2, paw=c(60, 45, 35))
    box(n, (0, 2.3, 0.05), (1.8, 1.3, 3.1), FA)  # body
    box(n, (0, 2.0, -1.05), (1.2, 0.8, 0.6), FW)  # chest
    for x, z in ((-0.5, -0.3), (0.5, 0.5), (-0.4, 0.9), (0.3, -0.6), (0, 0.2)):
        box(n, (x, 2.98, z), (0.3, 0.1, 0.3), FW, False)  # fawn spots
    box(n, (0, 2.7, 1.7), (0.5, 0.6, 0.4), FW, tilt=-20)  # tail
    box(n, (0, 3.2, -1.25), (0.8, 1.4, 0.8), FA, tilt=20)  # neck
    HY = 4.1
    box(n, (0, HY, -1.55), (1.6, 1.4, 1.5), FA)  # head
    box(n, (0, HY - 0.35, -2.45), (0.9, 0.7, 0.65), FW)  # muzzle
    box(n, (0, HY - 0.2, -2.8), (0.32, 0.25, 0.12), BLK, False)
    eyes(n, 0.42, HY + 0.1, -2.31, s=0.75)
    for sd in (-1, 1):  # ears + branch antlers in bloom
        box(n, (sd * 1.0, HY + 0.3, -1.4), (0.7, 0.35, 0.45), FA, tilt=sd * 20)
        box(n, (sd * 0.4, HY + 1.05, -1.4), (0.22, 0.9, 0.22), BRN, tilt=sd * -15)
        box(n, (sd * 0.75, HY + 1.65, -1.4), (0.2, 0.8, 0.2), BRN, tilt=sd * -45)
        box(n, (sd * 0.35, HY + 1.85, -1.4), (0.2, 0.7, 0.2), BRN, tilt=sd * 10)
        for bx, by in ((1.05, 1.95), (0.35, 2.25), (0.6, 1.4)):
            box(n, (sd * bx, HY + by, -1.4), (0.42, 0.42, 0.42), BL, False)
