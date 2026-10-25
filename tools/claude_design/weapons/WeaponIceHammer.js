// META {"name":"WeaponIceHammer","rarity":"Common","egg":"Meadow","anim":"None","accent":"#ffffff","bg":"#1a1a24","cam":[4,3.6,-9],"look":[0,3.6,0]}
// ==== MODEL START
// Ice Hammer v2 - BLOCK-BUILT weapon (tools/claude_design/weapons/make_weapons.py; owner: "make them 1000x cooler"):
// upright, bottom at y = 0, the hand at y ~ 1, 7.2 studs tall, the head along X.
// (a diamond = a box turned 45 deg on two axes)
const DIA = [Math.PI / 4, 0, Math.PI / 4];
const SHAFT = S(0x3e4e6e), SHAFT2 = S(0x2a3650), WRAP = S(0xe6f4ff), ICE = S(0x9fe0ff), ICE2 = S(0x6cc6f0), ICE3 = S(0xd4f4ff), SILVER = S(0xc8d4e4), CRY = G(0xbdf3ff), CORE = G(0x5ad8ff);
// pommel: a silver cap with an ice shard pointing down
put(root, box(0.56, 0.3, 0.56), SILVER, [0, 0.35, 0]);
put(root, slope(0.3, 0.3, 0.3), CRY, [0, 0.1, 0], [Math.PI, 0, 0]);
put(root, box(0.36, 5.1, 0.36), SHAFT, [0, 2.95, 0]); // shaft
[0.7, 1.0, 1.3, 1.6].forEach((y, i) => put(root, box(0.42, 0.12, 0.42), WRAP, [0, y, 0], [0, i * 0.3, 0])); // grip wrap
[2.6, 3.8].forEach((y) => put(root, box(0.44, 0.16, 0.44), SILVER, [0, y, 0])); // silver bands
// ice shards frozen onto the shaft
put(root, box(0.16, 0.5, 0.16), ICE3, [0.24, 3.3, 0], [0, 0, -0.5]);
put(root, box(0.14, 0.4, 0.14), ICE3, [-0.22, 4.4, 0.05], [0, 0, 0.5]);
put(root, box(0.62, 0.4, 0.62), SILVER, [0, 5.6, 0]); // collar
// THE HEAD: a huge block of glacier ice, layered, silver-banded, a glowing core gem, crystal spikes bursting out
put(root, box(3.4, 1.7, 1.5), ICE, [0, 6.35, 0]);
put(root, box(3.0, 1.9, 1.3), ICE2, [0, 6.35, 0]);
[-1, 1].forEach((sd) => {
  put(root, box(0.6, 2.0, 1.8), ICE3, [sd * 1.85, 6.35, 0]); // the striking faces
  put(root, box(0.66, 0.2, 1.86), SILVER, [sd * 1.85, 7.3, 0]); // silver rims
  put(root, box(0.66, 0.2, 1.86), SILVER, [sd * 1.85, 5.4, 0]);
  put(root, box(0.2, 1.2, 1.1), CRY, [sd * 2.2, 6.35, 0]); // glowing face plates
  // crystal spikes: up, out and down from the ends
  put(root, box(0.3, 0.9, 0.3), CRY, [sd * 1.3, 7.55, 0], [0, 0, -sd * 0.35]);
  put(root, box(0.22, 0.6, 0.22), CRY, [sd * 0.7, 7.45, 0.3], [0.3, 0, -sd * 0.2]);
  put(root, box(0.22, 0.55, 0.22), CRY, [sd * 1.5, 5.25, 0.2], [0, 0, sd * 0.5]);
});
put(root, box(0.36, 1.1, 0.36), CRY, [0, 7.65, 0]); // the crown spike
put(root, box(0.8, 0.8, 0.3), SILVER, [0, 6.35, -0.72], [0, 0, Math.PI / 4]); // gem setting
put(root, box(0.5, 0.5, 0.36), CORE, [0, 6.35, -0.74], [0, 0, Math.PI / 4]); // the frost core
[-1, 1].forEach((sd) => put(root, box(0.9, 0.08, 0.06), CRY, [sd * 0.95, 6.35, -0.78], [0, 0, sd * 0.25])); // frost veins
// ==== MODEL END
