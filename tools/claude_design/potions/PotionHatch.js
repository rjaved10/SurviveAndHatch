// META {"name":"PotionHatch","rarity":"Common","egg":"Meadow","anim":"None","accent":"#ff6ec8","bg":"#1a1a24","cam":[2.6,2.6,-5.2],"look":[0,1.4,0]}
// ==== MODEL START
// Quick Hatch Potion - BLOCK-BUILT (tools/claude_design/potions/make_potions.py; owner: "remake potions too with the new
// model system"). A square glass flask of glowing liquid with a cork and its symbol in blocks on the front.
const GLASS = S(0xdcefff), GLASS2 = S(0xb8d8f0), CORK = S(0xa86a3a), CORK2 = S(0x7e4c26), LIQ = G(0xff6ec8);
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
const EGG = S(0xfff3dc), EGG2 = S(0xf0dcb8), CRK = S(0xc49a64);
// a cream egg (stepped oval) with a thin zig-zag crack
put(root, box(0.5, 0.74, 0.08), EGG, [0, 0.86, -0.82]);
put(root, box(0.7, 0.42, 0.08), EGG, [0, 0.78, -0.825]);
put(root, box(0.3, 0.14, 0.08), EGG2, [0, 1.27, -0.82]);
put(root, box(0.16, 0.045, 0.04), CRK, [0.13, 0.95, -0.87], [0, 0, 0.6]);
put(root, box(0.16, 0.045, 0.04), CRK, [0.0, 0.95, -0.87], [0, 0, -0.6]);
put(root, box(0.16, 0.045, 0.04), CRK, [-0.13, 0.95, -0.87], [0, 0, 0.6]);
// ==== MODEL END
