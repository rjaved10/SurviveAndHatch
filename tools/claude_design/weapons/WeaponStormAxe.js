// META {"name":"WeaponStormAxe","rarity":"Common","egg":"Meadow","anim":"None","accent":"#ffffff","bg":"#1a1a24","cam":[4,3.3,-9],"look":[0,3.3,0]}
// ==== MODEL START
// Storm Axe v2 - BLOCK-BUILT weapon (tools/claude_design/weapons/make_weapons.py; owner: "make them 1000x cooler"):
// upright, bottom at y = 0, the hand at y ~ 1, 6.6 studs tall, the head along X.
// (a diamond = a box turned 45 deg on two axes)
const DIA = [Math.PI / 4, 0, Math.PI / 4];
const HAFT = S(0x2e2a3a), HAFT2 = S(0x1e1a28), STEEL = S(0x5e6ca8), STEEL2 = S(0x3e4a80), GOLD = S(0xffcc4a), CLOUD = S(0x4a4e62), BOLT = G(0x9fd8ff), BOLT2 = G(0xffffff), ORB = G(0x6ab8ff);
put(root, box(0.5, 0.3, 0.5), GOLD, [0, 0.15, 0]);
put(root, box(0.3, 0.3, 0.3), ORB, [0, 0.36, 0], DIA);
put(root, box(0.34, 5.6, 0.34), HAFT, [0, 3.1, 0]); // haft
[0.7, 1.0, 1.3, 1.6].forEach((y, i) => put(root, box(0.38, 0.11, 0.38), S(0x2a3a7a), [0, y, 0], [0, i * 0.3, 0]));
// a lightning bolt spiralling up the haft
[2.2, 2.7, 3.2, 3.7, 4.2].forEach((y, i) => put(root, box(0.1, 0.4, 0.1), BOLT, [Math.cos(i * 1.6) * 0.2, y, Math.sin(i * 1.6) * 0.2], [0, 0, (i % 2 ? 0.5 : -0.5)]));
// THE HEAD: a DOUBLE axe - two broad steel blades shaped like crescents, gold trim, glowing lightning edges, a
// storm-cloud knot on top with a crackling orb
put(root, box(0.7, 1.6, 0.6), STEEL2, [0, 5.6, 0]); // socket
put(root, box(0.8, 0.2, 0.64), GOLD, [0, 6.42, 0]);
put(root, box(0.8, 0.2, 0.64), GOLD, [0, 4.78, 0]);
[-1, 1].forEach((sd) => {
  put(root, box(1.0, 1.4, 0.24), STEEL, [sd * 0.85, 5.6, 0]);
  put(root, box(0.5, 2.3, 0.24), STEEL, [sd * 1.35, 5.6, 0]);
  put(root, box(0.36, 0.5, 0.24), STEEL2, [sd * 1.45, 6.95, 0], [0, 0, -sd * 0.5]); // upper horn
  put(root, box(0.36, 0.5, 0.24), STEEL2, [sd * 1.45, 4.25, 0], [0, 0, sd * 0.5]); // lower horn
  put(root, box(0.14, 2.6, 0.3), BOLT, [sd * 1.66, 5.6, 0]); // glowing edges
  put(root, box(0.1, 1.6, 0.28), GOLD, [sd * 0.4, 5.6, 0]); // gold trim
  // a zig-zag bolt inlaid on each blade
  put(root, box(0.14, 0.5, 0.3), BOLT2, [sd * 1.0, 6.05, 0], [0, 0, 0.5]);
  put(root, box(0.32, 0.12, 0.3), BOLT2, [sd * 0.95, 5.76, 0]);
  put(root, box(0.14, 0.5, 0.3), BOLT2, [sd * 0.9, 5.47, 0], [0, 0, 0.5]);
});
// the storm-cloud knot + orb on top
[[0, 6.75, 0.6], [-0.3, 6.65, 0.44], [0.3, 6.65, 0.44]].forEach(([x, y, w]) => put(root, box(w, w * 0.7, w), CLOUD, [x, y, 0]));
put(root, box(0.42, 0.42, 0.42), ORB, [0, 7.05, 0], DIA);
// ==== MODEL END
