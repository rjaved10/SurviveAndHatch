// META {"name":"WeaponNailBat","rarity":"Common","egg":"Meadow","anim":"None","accent":"#ffffff","bg":"#1a1a24","cam":[4,2.65,-9],"look":[0,2.65,0]}
// ==== MODEL START
// Nail Bat v2 - BLOCK-BUILT weapon (tools/claude_design/weapons/make_weapons.py; owner: "make them 1000x cooler"):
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
const WOOD = S(0xa87c4e), WOOD2 = S(0x7e5630), WIRE = S(0x4a4e56), NAIL = S(0x9aa0a8), RUST = S(0xa0522d), TAPE = S(0x9a1a1a), BONE = S(0xece4d0), BLOOD = G(0xff3b2a);
bat(5.3, WOOD, WOOD2, TAPE, S(0x5e0e0e), S(0x2a1810));
// BARBED WIRE wrapped round the barrel (tilted rings) with barbs
[3.7, 4.2, 4.7].forEach((y, i) => {
  [0, 1, 2, 3].forEach((k) => {
    const a = (k / 4) * Math.PI * 2;
    put(root, box(0.74, 0.05, 0.05), WIRE, [Math.cos(a) * 0.37, y + Math.sin(a) * 0.08, Math.sin(a) * 0.37], [0, -a + Math.PI / 2, 0.15 * (i % 2 ? 1 : -1)]);
    put(root, box(0.04, 0.18, 0.04), WIRE, [Math.cos(a + 0.4) * 0.4, y, Math.sin(a + 0.4) * 0.4], [0.6, 0, 0.6]);
  });
});
// big rusty nails hammered in all round, bent at the tips
[3.55, 3.95, 4.45, 4.9].forEach((y, i) => [0, 1, 2, 3, 4].forEach((k) => {
  const a = (k / 5) * Math.PI * 2 + (i % 2) * 0.6;
  const d = [Math.cos(a), 0, Math.sin(a)];
  put(root, box(0.07, 0.07, 0.55), k % 2 ? RUST : NAIL, [d[0] * 0.5, y, d[2] * 0.5], [0, -a + Math.PI / 2, 0]);
  put(root, box(0.15, 0.15, 0.05), NAIL, [d[0] * 0.37, y, d[2] * 0.37], [0, -a + Math.PI / 2, 0]);
}));
// a little bone skull tied to the handle, glowing red eyes
put(root, box(0.36, 0.32, 0.3), BONE, [0, 2.0, -0.3]);
put(root, box(0.24, 0.12, 0.24), BONE, [0, 1.8, -0.3]);
[-1, 1].forEach((sd) => put(root, box(0.08, 0.08, 0.04), BLOOD, [sd * 0.08, 2.03, -0.46]));
// ==== MODEL END
