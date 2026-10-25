// META {"name":"WeaponSteelBat","rarity":"Common","egg":"Meadow","anim":"None","accent":"#ffffff","bg":"#1a1a24","cam":[4,2.65,-9],"look":[0,2.65,0]}
// ==== MODEL START
// Steel Bat v2 - BLOCK-BUILT weapon (tools/claude_design/weapons/make_weapons.py; owner: "make them 1000x cooler"):
// upright, bottom at y = 0, the hand at y ~ 1, 5.3 studs tall, the head along X.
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
const STEEL = S(0xc8d0dc), STEEL2 = S(0x9aa4b4), CHROME = S(0xe8eef6), BLUE = S(0x2f62e0), NAVY = S(0x1c2a5a), GLOW = G(0x6ab8ff), GLOW2 = G(0xd8f0ff);
bat(5.3, STEEL, STEEL2, NAVY, BLUE, S(0x2a3448));
// chrome bands + a glowing blue power band, a lightning decal up the barrel, a riveted cap
put(root, box(0.76, 0.14, 0.76), CHROME, [0, 3.6, 0]);
put(root, box(0.74, 0.12, 0.74), GLOW, [0, 3.78, 0]);
put(root, box(0.76, 0.14, 0.76), CHROME, [0, 3.96, 0]);
put(root, box(0.12, 0.45, 0.06), GLOW2, [0.06, 4.6, -0.37], [0, 0, -0.45]);
put(root, box(0.3, 0.1, 0.06), GLOW2, [0.0, 4.36, -0.37]);
put(root, box(0.12, 0.45, 0.06), GLOW2, [-0.06, 4.12, -0.37], [0, 0, -0.45]);
put(root, box(0.72, 0.22, 0.72), STEEL2, [0, 5.19, 0]);
[0, 1, 2, 3].forEach((k) => { const a = (k / 4) * Math.PI * 2 + 0.78; put(root, box(0.1, 0.1, 0.1), CHROME, [Math.cos(a) * 0.36, 5.19, Math.sin(a) * 0.36]); });
// ==== MODEL END
