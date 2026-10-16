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
