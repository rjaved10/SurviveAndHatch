// META {"name":"WeaponBat","rarity":"Common","egg":"Meadow","anim":"None","accent":"#ffffff","bg":"#1a1a24","cam":[4,2.4,-9],"look":[0,2.4,0]}
// ==== MODEL START
// Bat v2 - BLOCK-BUILT weapon (tools/claude_design/weapons/make_weapons.py; owner: "make them 1000x cooler"):
// upright, bottom at y = 0, the hand at y ~ 1, 4.8 studs tall, the head along X.
// (a diamond = a box turned 45 deg on two axes)
const DIA = [Math.PI / 4, 0, Math.PI / 4];
const bat = (h, WOOD, WOOD2, WRAP, WRAP2, KNOB) => {
  put(root, box(0.56, 0.24, 0.56), KNOB, [0, 0.12, 0]); // knob
  put(root, box(0.44, 0.1, 0.44), WRAP2, [0, 0.29, 0]);
  put(root, box(0.32, 1.8, 0.32), WRAP, [0, 1.2, 0]); // wrapped handle
  for (let i = 0; i < 6; i++) put(root, box(0.35, 0.07, 0.35), WRAP2, [0, 0.45 + i * 0.28, 0], [0, i * 0.25, 0]); // spiral wrap
  const steps = [[0.38, 2.25], [0.46, 2.6], [0.54, 2.95], [0.62, 3.3]];
  steps.forEach(([w, y]) => put(root, box(w, 0.36, w), WOOD, [0, y, 0])); // the taper, in steps
  const bl = h - 3.45;
  put(root, box(0.7, bl, 0.7), WOOD, [0, 3.45 + bl / 2, 0]); // the barrel
  [-1, 1].forEach((sd) => [0.1, -0.15].forEach((dz) => put(root, box(0.03, bl * 0.8, 0.07), WOOD2, [sd * 0.36, 3.45 + bl / 2, dz]))); // grain
  put(root, box(0.66, 0.14, 0.66), WOOD2, [0, h - 0.07, 0]); // end cap
};
const WOOD = S(0xdcaa6a), WOOD2 = S(0xb57c40), RED = S(0xd8322a), WHITE = S(0xf4efe4), GOLD = S(0xffc93a);
bat(4.8, WOOD, WOOD2, S(0x7a4a2a), S(0x4e2e18), S(0x3a2414));
// a slugger's barrel: a red + white stripe band, a gold star burned into the front, scuff marks
put(root, box(0.74, 0.16, 0.74), RED, [0, 3.7, 0]);
put(root, box(0.74, 0.1, 0.74), WHITE, [0, 3.85, 0]);
put(root, box(0.3, 0.3, 0.06), GOLD, [0, 4.25, -0.36], [0, 0, Math.PI / 4]);
put(root, box(0.42, 0.12, 0.06), GOLD, [0, 4.25, -0.37]);
put(root, box(0.12, 0.42, 0.06), GOLD, [0, 4.25, -0.37]);
[[0.2, 4.5], [-0.18, 3.98]].forEach(([x, y]) => put(root, box(0.16, 0.04, 0.04), WOOD2, [x, y, -0.37], [0, 0, 0.5]));
// ==== MODEL END
