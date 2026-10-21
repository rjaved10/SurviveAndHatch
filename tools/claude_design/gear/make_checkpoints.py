"""python gear/make_checkpoints.py  -> gear/Checkpoint_<Stage>.js (one per stage, from Checkpoint.tmpl.js + _studs.js)
Each stage's checkpoint pillar in its own stone + glow colour."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
studs = open(os.path.join(HERE, "_studs.js"), encoding="utf-8").read()
tmpl = open(os.path.join(HERE, "Checkpoint.tmpl.js"), encoding="utf-8").read().replace("//STUDS\n", studs)
# stage: (stone, stone2, trim, cloth, cloth2, glow)
P = {
    "Meadow": (0xb9b3a6, 0x9b9486, 0x6f8f4a, 0x3fa44a, 0xf2d06b, 0x7cf05a),
    "Desert": (0xe2c08a, 0xc9a26a, 0xa87a44, 0xc8401e, 0xf2c94c, 0xffc446),
    "Frozen": (0xd8ecfa, 0xb6d4ea, 0x7fa9cc, 0x2f6fbf, 0xe8f6ff, 0x78dcff),
    "Volcano": (0x3b2a26, 0x2a1d1a, 0x6b3a26, 0xb02a18, 0x2a1d1a, 0xff6e28),
    "Storm": (0x6d7385, 0x555a6a, 0x3c4150, 0x2b3550, 0xffe95a, 0xfff05a),
    "Cosmic": (0x2e2450, 0x221a3e, 0x6b4bb8, 0x3a1f7a, 0xffd36b, 0xbe78ff),
    "Jungle": (0x7c8a5c, 0x5f6d44, 0x4a3a26, 0x2f7d34, 0xd8b04a, 0x78ff6e),
    "Abyss": (0x2a5a6e, 0x1d4352, 0x163440, 0x0f4f6a, 0x7af0ff, 0x46dcff),
    "Candy": (0xffd6ea, 0xf6b8d6, 0xff7ab8, 0x7a4cff, 0xffffff, 0xff78c8),
    "Crystal": (0x9fb8d8, 0x7f98bc, 0x56709a, 0x3d4f9a, 0xe8f4ff, 0x96f0ff),
    "Wasteland": (0x6c6650, 0x524d3c, 0x3b3a2e, 0x5a6a22, 0xc8e83a, 0xaaff3c),
    "Shadow": (0x2a2234, 0x1c1624, 0x4a2a66, 0x3a1450, 0xb08a2a, 0xc850ff),
}
for stage, c in P.items():
    s, s2, tr, cl, cl2, gl = ["0x%06x" % v for v in c]
    out = tmpl
    for k, v in {"Name": stage, "Accent": "#%06x" % c[5], "Stone2": s2, "Stone": s, "Trim": tr, "Cloth2": cl2, "Cloth": cl, "Glow": gl, "Inset": "0x%06x" % sum(int(((c[1] >> sh) & 255) * 0.6) << sh for sh in (16, 8, 0))}.items():
        out = out.replace("@@%s@@" % k, v)
    open(os.path.join(HERE, "Checkpoint_%s.js" % stage), "w", encoding="utf-8").write(out)
print("wrote", len(P))
