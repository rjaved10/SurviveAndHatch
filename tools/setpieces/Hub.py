"""HUB BOOTHS. ItemShop: the weapon stall between the Fuse Machine and SELL (Item Shop window).
bash tools/bake_setpieces.sh Hub ItemShop  ->  Models/Props_v4/Hub/pr_Hub_ItemShop.*
Stud units, pivot at the bottom centre (y = 0 = ground), the counter faces -Z. ~15 wide, ~13 tall, ~12 deep:
the same size + build as the SELL / TRAILS stalls (studded wood, a striped awning, a sign on the roof).
"""
import math


def build(box, spike, c, rng):
    n = "ItemShop"
    WOOD, WOOD2, DARK = c(168, 112, 64), c(128, 82, 44), c(70, 46, 30)
    ORANGE, WHITE, GOLD = c(245, 120, 30), c(250, 248, 240), c(255, 200, 50)
    STEEL, STEEL2, RED, BLUE = c(200, 206, 216), c(120, 126, 140), c(220, 50, 40), c(60, 130, 230)

    # the floor + back wall + side walls (studded wood, like the other stalls)
    box(n, (0, 0.2, 0.6), (13.6, 0.4, 10.4), WOOD2)
    box(n, (0, 4.6, 5.4), (13.6, 8.8, 0.8), WOOD)
    for s in (-1, 1):
        box(n, (s * 6.4, 4.6, 1.4), (0.8, 8.8, 7.4), WOOD)
        box(n, (s * 6.4, 0.6, 1.4), (1.1, 1.2, 7.6), DARK)  # wall base
    box(n, (0, 0.7, 5.4), (14.0, 1.3, 1.2), DARK)  # back base
    # corner posts
    for (x, z) in ((-6.6, -4.2), (6.6, -4.2), (-6.6, 5.6), (6.6, 5.6)):
        box(n, (x, 4.6, z), (1.4, 9.2, 1.4), DARK)
        box(n, (x, 9.3, z), (1.7, 0.4, 1.7), GOLD, False)  # gold post caps
    # the counter: wood with an orange panel and gold trim
    box(n, (0, 1.75, -3.6), (11.4, 3.5, 1.0), WOOD2)
    box(n, (0, 3.75, -3.3), (12.8, 0.6, 2.4), DARK, False)  # counter top
    box(n, (0, 1.8, -4.15), (9.0, 2.1, 0.2), ORANGE, False)  # front panel
    box(n, (0, 2.95, -4.2), (9.4, 0.18, 0.2), GOLD, False)
    box(n, (0, 0.65, -4.2), (9.4, 0.18, 0.2), GOLD, False)
    # crossed swords painted on the counter panel
    for s in (-1, 1):
        box(n, (0, 1.8, -4.28), (3.0, 0.22, 0.06), STEEL, False, tilt=s * 35)
        box(n, (s * 1.0, 1.1 + 0.0, -4.28), (0.12, 0.6, 0.06), GOLD, False, tilt=s * 35)
    # weapons on display on the counter: a bat lying down, a sword in a stand, a hammer
    box(n, (-3.6, 4.35, -3.2), (3.2, 0.5, 0.5), WOOD, False, shape="Cylinder", yaw=15)
    box(n, (-2.1, 4.35, -3.6), (0.6, 0.6, 0.6), WOOD, False, shape="Ball")
    box(n, (3.4, 4.3, -3.3), (1.2, 0.4, 0.8), DARK, False)  # sword stand
    box(n, (3.4, 5.6, -3.3), (0.6, 2.4, 0.15), STEEL, False)  # blade
    box(n, (3.4, 6.9, -3.3), (0.42, 0.42, 0.15), STEEL, False, tilt=45)  # tip
    box(n, (3.4, 4.6, -3.3), (1.4, 0.24, 0.3), GOLD, False)  # guard
    box(n, (0.6, 4.35, -3.0), (1.2, 0.7, 0.7), BLUE, False, shape="Rounded")  # a little hammer head
    box(n, (0.6, 4.25, -2.2), (0.2, 0.2, 1.6), WOOD, False)
    # the back wall rack: shields + weapons hanging up
    box(n, (0, 6.2, 4.9), (11.0, 0.3, 0.3), DARK, False)  # rack rail
    for (x, col, col2) in ((-3.8, RED, GOLD), (3.8, BLUE, WHITE)):  # round shields
        box(n, (x, 4.6, 4.85), (0.25, 2.6, 2.6), col, False, shape="Cylinder", yaw=90)
        box(n, (x, 4.6, 4.7), (0.25, 1.0, 1.0), col2, False, shape="Cylinder", yaw=90)
    box(n, (0, 4.4, 4.9), (0.5, 4.2, 0.15), STEEL, False)  # a big sword on the wall
    box(n, (0, 6.65, 4.9), (0.36, 0.36, 0.15), STEEL, False, tilt=45)
    box(n, (0, 2.5, 4.85), (1.8, 0.3, 0.3), GOLD, False)
    box(n, (0, 1.9, 4.85), (0.3, 1.0, 0.3), DARK, False)
    for (x, t) in ((-1.9, 20), (1.9, -20)):  # two axes either side
        box(n, (x, 4.6, 4.9), (0.25, 3.6, 0.25), WOOD2, False, tilt=t)
        box(n, (x - 0.5 * (1 if t > 0 else -1) * -1, 6.0, 4.85), (1.1, 1.0, 0.15), STEEL2, False, shape="Rounded")
    # the roof + the striped awning sloping out over the counter (orange / white)
    box(n, (0, 9.3, 0.6), (14.0, 0.8, 10.6), DARK)
    for k in range(8):
        x = -6.3 + k * 1.8
        col = ORANGE if k % 2 == 0 else WHITE
        box(n, (x, 9.4, -5.6), (1.8, 0.4, 4.6), col, False, lean=-22)
        box(n, (x, 7.95, -7.8), (1.8, 1.2, 0.25), col, False)  # valance
        box(n, (x, 7.3, -7.8), (0.9, 0.5, 0.25), col, False, tilt=45)  # zig-zag edge
    # the roof sign: a red shield with crossed swords + gold rim
    box(n, (0, 12.2, 2.0), (10.0, 3.6, 0.6), DARK)
    box(n, (0, 12.2, 1.65), (9.4, 3.0, 0.2), ORANGE, False)
    box(n, (0, 12.2, 1.1), (2.8, 3.2, 0.3), RED, False, shape="Rounded")  # shield (in front)
    box(n, (0, 12.2, 1.3), (3.2, 3.6, 0.3), GOLD, False, shape="Rounded")  # its gold rim
    box(n, (0, 10.75, 1.1), (1.2, 1.0, 0.3), RED, False, tilt=45)  # shield point
    box(n, (0, 12.2, 0.92), (0.9, 0.9, 0.1), GOLD, False, tilt=45)  # a gold gem on the shield
    for s in (-1, 1):  # crossed swords behind the shield
        box(n, (0, 12.2, 1.48), (6.4, 0.5, 0.2), STEEL, False, tilt=s * 35)  # (behind the shield)
        box(n, (s * 2.4, 10.45, 1.48), (0.32, 1.3, 0.25), GOLD, False, tilt=s * 35)
        box(n, (s * 3.6, 12.2, 1.2), (0.7, 0.7, 0.3), GOLD, False, shape="Ball")  # side studs
    for x in (-4.5, 4.5):  # sign legs
        box(n, (x, 10.1, 2.0), (0.4, 1.2, 0.4), DARK, False)
    # barrels + a crate either side of the counter
    for s in (-1, 1):
        box(n, (s * 7.8, 1.2, -3.0), (2.4, 1.6, 1.6), WOOD2, False, shape="Cylinder", tilt=90)
        box(n, (s * 7.8, 1.9, -3.0), (0.15, 1.7, 1.7), DARK, False, shape="Cylinder", tilt=90)
        box(n, (s * 7.8, 0.5, -3.0), (0.15, 1.7, 1.7), DARK, False, shape="Cylinder", tilt=90)
        box(n, (s * 7.6, 2.55, -3.0), (0.25, 1.2, 0.25), STEEL, False, tilt=s * 15)  # a sword in the barrel
        box(n, (s * 7.6, 2.0, -3.0), (0.7, 0.15, 0.3), GOLD, False)
    box(n, (8.0, 0.8, 1.5), (1.6, 1.6, 1.6), WOOD)  # crate
