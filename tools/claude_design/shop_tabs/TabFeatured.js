// META {"name":"TabFeatured","rarity":"Common","egg":"Meadow","anim":"None","accent":"#ff3a3a","bg":"#1a1a24","cam":[0,1.8,-6],"look":[0,1.8,0]}
// ==== MODEL START
// SHOP SIDE TAB "Featured" - BLOCK-BUILT like the pets + potions (owner: "these icons need to be made with claude
// design too"): a chunky red SALE TAG, tilted, a gold-ringed hole + gold string at the top, a white "%" in blocks on
// the front. The model faces -Z; +X is the viewer's LEFT.
const RED = S(0xf03a32), RED2 = S(0xc41e1e), GOLD = S(0xffcf3a), GOLD2 = S(0xd9a41a), WHITE = S(0xffffff), HOLE = P(0x2a0a0a);
const g = new T.Group();
g.rotation.z = -0.28; // (leans to the viewer's right)
root.add(g);
put(g, box(1.7, 1.9, 0.34), RED, [0, 1.45, 0]); // the tag body
put(g, box(1.2, 1.2, 0.32), RED, [0, 2.38, 0], [0, 0, Math.PI / 4]); // the pointed top (a hair thinner: no fighting faces)
put(g, box(1.84, 0.16, 0.3), RED2, [0, 0.5, 0]); // darker bottom edge
// the hole: a gold ring with a dark hole through it, and the string going up out of it
put(g, box(0.46, 0.46, 0.42), GOLD, [0, 2.62, 0], [0, 0, Math.PI / 4]);
put(g, box(0.2, 0.2, 0.5), HOLE, [0, 2.62, 0]);
// (a gold string loop through the hole: a little 8-sided ring standing up)
const loop = new T.TorusGeometry(0.34, 0.07, 6, 10);
put(g, loop, GOLD2, [0, 3.02, 0.05], [0, Math.PI / 2, 0]);
// the "%": upper-left ring (viewer) at +X, lower-right ring at -X, a slash from lower-left to upper-right
// (8-sided discs facing the viewer: two squares at 45 deg made an 8-point star, not a ring)
const disc = (r, h) => new T.CylinderGeometry(r, r, h, 8);
const ring = (x, y) => {
  put(g, disc(0.27, 0.08), WHITE, [x, y, -0.2], [Math.PI / 2, 0, Math.PI / 8]);
  put(g, disc(0.12, 0.06), RED2, [x, y, -0.25], [Math.PI / 2, 0, Math.PI / 8]);
};
ring(0.42, 1.9);
ring(-0.42, 1.0);
put(g, box(0.2, 1.55, 0.08), WHITE, [0, 1.45, -0.2], [0, 0, 0.675]);
// shine: a pale strip down the front-left
put(g, box(0.1, 1.2, 0.04), P(0xffb0a8), [0.68, 1.45, -0.19]);
// ==== MODEL END
