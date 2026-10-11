"""THE FORECAST BOARD (over the way into the stages), studded + baked to match the Meadow walls next to it.
python tools/forecast_board.py <out_dir> -> board_kit.json (key "Board"); bake with blender_parts_bake.py.
Roblox axes, ground y = 0, centred on x = 0, the same on both faces (front/back symmetric).
Chunky brick pillars with stone caps and bushes, a studded brick frame with a recessed dark screen (the live
text goes on a SurfaceGui over it: Forecast.luau), a grassy top strip with tufts + flowers, corner bolts.
The screen recess: centre (0, 30, 0), 57 x 10.6, front faces at z = +-0.45.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dragon_models import Kit, c  # noqa: E402

BR, BR2, BR3 = c(150, 110, 70), c(128, 92, 58), c(170, 128, 84)  # wall brick browns
ST, ST2 = c(150, 150, 145), c(120, 120, 116)  # stone caps
GR, GR2, GR3 = c(100, 195, 60), c(80, 165, 50), c(130, 215, 80)
SCREEN = c(26, 24, 36)
BOLT = c(200, 200, 205)


def build():
    K = Kit(5150)
    rng = K.rng
    # ---- pillars: stacked bricks, offset every other course
    for sx in (-30.5, 30.5):
        for i in range(17):
            y = 1.0 + i * 2.0
            off = 0.25 if i % 2 else -0.25
            K.box((sx + off, y, 0), (3.6, 2.0, 3.6), [BR, BR2, BR3][i % 3])
        K.box((sx, 34.6, 0), (4.6, 1.2, 4.6), ST)  # cap
        K.box((sx, 35.6, 0), (3.6, 0.8, 3.6), ST2)
        K.box((sx, 0.4, 0), (4.8, 0.8, 4.8), ST2)  # foot
        for k in range(5):  # a bush on top
            K.ball((sx + rng.uniform(-1.2, 1.2), 36.6 + rng.uniform(0, 1.0), rng.uniform(-1.2, 1.2)), rng.uniform(1.6, 2.4), [GR, GR2, GR3][k % 3])
    # ---- the frame: brick border round a recessed screen
    K.box((0, 30, 0), (58, 11.2, 0.7), SCREEN, stud=False)  # the screen (both faces)
    for i in range(15):  # top + bottom border bricks
        x = -29.4 + i * 4.2
        for y in (36.3, 23.7):
            K.box((x, y, 0), (4.1, 1.6, 2.0), [BR, BR3, BR2][(i + int(y)) % 3])
    for y in range(25, 36, 2):  # side border bricks
        for sx in (-28.9, 28.9):
            K.box((sx, y + 0.0, 0), (1.6, 2.0, 2.0), [BR2, BR][y % 2])
    for sx in (-28.9, 28.9):  # brackets into the pillars
        K.box((sx * 1.03, 30, 0), (2.6, 3.0, 1.4), ST2)
    # ---- grassy top with tufts and flowers
    K.box((0, 37.4, 0), (60.4, 0.8, 2.4), GR)
    for i in range(24):
        x = -29 + i * 2.5 + rng.uniform(-0.6, 0.6)
        K.spike((x, 37.7, rng.uniform(-0.8, 0.8)), (rng.uniform(-0.3, 0.3), 1, 0), rng.uniform(0.8, 1.6), 0.6, [GR2, GR3], tiers=2)
    for i in range(6):
        x = -25 + i * 10 + rng.uniform(-2, 2)
        col = [c(255, 120, 170), c(255, 230, 90), c(170, 130, 255)][i % 3]
        K.ball((x, 38.4, rng.uniform(-0.6, 0.6)), 0.7, col)
        K.ball((x, 38.5, rng.uniform(-0.6, 0.6)), 0.35, c(255, 220, 80))
    # ---- corner bolts, both faces
    for x in (-27.6, 27.6):
        for y in (25.0, 35.0):
            for z in (-0.95, 0.95):
                K.box((x, y, z), (0.6, 0.6, 0.3), BOLT, stud=False)
    return K.parts


if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    parts = build()
    json.dump({"Board": {"pivot": [0] * 12, "parts": parts}}, open(os.path.join(out, "board_kit.json"), "w"))
    print(len(parts), "parts")
