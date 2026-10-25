"""python make_potions.py -> potions/Potion<Key>.js (one per Config.Potions key)
BLOCK-BUILT potion bottles (owner: "can u remake potions too with the new model system and use that photo and put it
on there"): the same block style + bake as the pets (BLOCK_GUIDE.md). A square glass flask - pale glass corner bars,
a base plate, a stepped shoulder, neck, lip and a cork - full of GLOWING liquid in the potion's colour, its symbol in
blocks on the front (Speed: a lightning bolt, Hatch: an egg, Luck / Big Pet: a paw, Cash: a coin)."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
POTIONS = {
    "Speed": ("5aaaff", "Speed Potion"),
    "Hatch": ("ff6ec8", "Quick Hatch Potion"),
    "Luck": ("ff963c", "Big Pet Potion"),
    "Cash": ("ffcd3c", "Cash Potion"),
}
EMBLEM = {
    # (front face z = -0.8; slabs 0.08 thick)
    "Speed": """const BOLT = S(0xffe14a), BOLT2 = S(0xf0b818);
// a LIGHTNING BOLT (the classic zig-zag, as seen from the front - the model's +X is the viewer's LEFT): an upper stroke
// leaning top-right -> down-left, a short flat step back to the right, then a lower stroke leaning the same way down to
// a sharp point. (Both strokes lean the same way and sit side by side, so the step between them shows.)
put(root, box(0.24, 0.62, 0.08), BOLT, [-0.06, 1.13, -0.82], [0, 0, 0.42]); // upper stroke
put(root, box(0.44, 0.17, 0.08), BOLT2, [-0.06, 0.86, -0.83]); // the step
put(root, box(0.24, 0.62, 0.08), BOLT, [-0.06, 0.6, -0.82], [0, 0, 0.42]); // lower stroke
put(root, box(0.14, 0.14, 0.08), BOLT, [0.07, 0.3, -0.82], [0, 0, Math.PI / 4]); // the sharp tip""",
    "Hatch": """const EGG = S(0xfff3dc), EGG2 = S(0xf0dcb8), CRK = S(0xc49a64);
// a cream egg (stepped oval) with a thin zig-zag crack
put(root, box(0.5, 0.74, 0.08), EGG, [0, 0.86, -0.82]);
put(root, box(0.7, 0.42, 0.08), EGG, [0, 0.78, -0.825]);
put(root, box(0.3, 0.14, 0.08), EGG2, [0, 1.27, -0.82]);
put(root, box(0.16, 0.045, 0.04), CRK, [0.13, 0.95, -0.87], [0, 0, 0.6]);
put(root, box(0.16, 0.045, 0.04), CRK, [0.0, 0.95, -0.87], [0, 0, -0.6]);
put(root, box(0.16, 0.045, 0.04), CRK, [-0.13, 0.95, -0.87], [0, 0, 0.6]);""",
    "Luck": """const PAW = S(0x7a3f1c);
put(root, box(0.56, 0.42, 0.08), PAW, [0, 0.7, -0.82]);
put(root, box(0.36, 0.2, 0.08), PAW, [0, 0.52, -0.82]);
[[-0.3, 1.0], [-0.1, 1.12], [0.1, 1.12], [0.3, 1.0]].forEach(([x, y]) => put(root, box(0.17, 0.22, 0.08), PAW, [x, y, -0.82]));""",
    "Cash": """const COIN = S(0xffcf3a), COIN_L = S(0xffe98a), COIN2 = S(0xc98a10);
// a gold coin: an octagon rim (two blocks at slightly different depths - no fighting faces), a lighter raised face,
// and a "$" in darker gold on it
put(root, box(0.74, 0.74, 0.08), COIN, [0, 0.86, -0.82]);
put(root, box(0.74, 0.74, 0.08), COIN, [0, 0.86, -0.835], [0, 0, Math.PI / 4]);
put(root, box(0.52, 0.52, 0.06), COIN_L, [0, 0.86, -0.88]);
put(root, box(0.07, 0.46, 0.04), COIN2, [0, 0.86, -0.92]);
[1.0, 0.86, 0.72].forEach((y, i) => put(root, box(0.26, 0.065, 0.04), COIN2, [0, y, -0.925]));
put(root, box(0.065, 0.12, 0.04), COIN2, [-0.1, 0.93, -0.925]);
put(root, box(0.065, 0.12, 0.04), COIN2, [0.1, 0.79, -0.925]);""",
}

TEMPLATE = """// META {"name":"Potion%(key)s","rarity":"Common","egg":"Meadow","anim":"None","accent":"#%(hex)s","bg":"#1a1a24","cam":[2.6,2.6,-5.2],"look":[0,1.4,0]}
// ==== MODEL START
// %(title)s - BLOCK-BUILT (tools/claude_design/potions/make_potions.py; owner: "remake potions too with the new
// model system"). A square glass flask of glowing liquid with a cork and its symbol in blocks on the front.
const GLASS = S(0xdcefff), GLASS2 = S(0xb8d8f0), CORK = S(0xa86a3a), CORK2 = S(0x7e4c26), LIQ = G(0x%(hex)s);
put(root, box(1.8, 0.2, 1.8), GLASS2, [0, 0.1, 0]); // base plate
put(root, box(1.5, 1.32, 1.5), LIQ, [0, 0.86, 0]); // the glowing liquid
[-1, 1].forEach((sx) => [-1, 1].forEach((sz) => put(root, box(0.2, 1.42, 0.2), GLASS, [sx * 0.8, 0.9, sz * 0.8]))); // glass corners
put(root, box(1.8, 0.2, 1.8), GLASS2, [0, 1.62, 0]); // shoulder
put(root, box(1.2, 0.2, 1.2), GLASS, [0, 1.82, 0]);
put(root, box(0.55, 0.48, 0.55), GLASS, [0, 2.15, 0]); // neck
put(root, box(0.38, 0.4, 0.38), LIQ, [0, 2.1, 0]);
put(root, box(0.76, 0.16, 0.76), GLASS2, [0, 2.46, 0]); // lip
put(root, box(0.5, 0.4, 0.5), CORK, [0, 2.72, 0]); // cork
put(root, box(0.6, 0.12, 0.6), CORK2, [0, 2.96, 0]);
// shine: a pale highlight strip on the front-left of the glass
put(root, box(0.12, 0.9, 0.05), P(0xffffff), [-0.58, 1.0, -0.79]);
%(emblem)s
// ==== MODEL END
"""

for key, (hexc, title) in POTIONS.items():
    out = os.path.join(HERE, "Potion%s.js" % key)
    open(out, "w", encoding="utf-8").write(TEMPLATE % {"key": key, "hex": hexc, "title": title, "emblem": EMBLEM[key]})
    print(out)
