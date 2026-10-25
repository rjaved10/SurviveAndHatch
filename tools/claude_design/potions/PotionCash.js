// META {"name":"PotionCash","rarity":"Common","egg":"Meadow","anim":"None","accent":"#ffcd3c","bg":"#1a1a24","cam":[2.6,2.6,-5.2],"look":[0,1.4,0]}
// ==== MODEL START
// Cash Potion - BLOCK-BUILT (tools/claude_design/potions/make_potions.py; owner: "remake potions too with the new
// model system"). A square glass flask of glowing liquid with a cork and its symbol in blocks on the front.
const GLASS = S(0xdcefff), GLASS2 = S(0xb8d8f0), CORK = S(0xa86a3a), CORK2 = S(0x7e4c26), LIQ = G(0xffcd3c);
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
const COIN = S(0xffcf3a), COIN_L = S(0xffe98a), COIN2 = S(0xc98a10);
// a gold coin: an octagon rim (two blocks at slightly different depths - no fighting faces), a lighter raised face,
// and a "$" in darker gold on it
put(root, box(0.74, 0.74, 0.08), COIN, [0, 0.86, -0.82]);
put(root, box(0.74, 0.74, 0.08), COIN, [0, 0.86, -0.835], [0, 0, Math.PI / 4]);
put(root, box(0.52, 0.52, 0.06), COIN_L, [0, 0.86, -0.88]);
put(root, box(0.07, 0.46, 0.04), COIN2, [0, 0.86, -0.92]);
[1.0, 0.86, 0.72].forEach((y, i) => put(root, box(0.26, 0.065, 0.04), COIN2, [0, y, -0.925]));
put(root, box(0.065, 0.12, 0.04), COIN2, [-0.1, 0.93, -0.925]);
put(root, box(0.065, 0.12, 0.04), COIN2, [0.1, 0.79, -0.925]);
// ==== MODEL END
