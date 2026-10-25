// META {"name":"WeaponVoidScythe","rarity":"Common","egg":"Meadow","anim":"None","accent":"#ffffff","bg":"#1a1a24","cam":[4,4.0,-9],"look":[0,4.0,0]}
// ==== MODEL START
// Void Scythe v2 - BLOCK-BUILT weapon (tools/claude_design/weapons/make_weapons.py; owner: "make them 1000x cooler"):
// upright, bottom at y = 0, the hand at y ~ 1, 8.0 studs tall, the head along X.
// (a diamond = a box turned 45 deg on two axes)
const DIA = [Math.PI / 4, 0, Math.PI / 4];
const STAFF = S(0x24142e), STAFF2 = S(0x140a1c), BLADE = S(0x2e2242), BLADE2 = S(0x1e1430), BONE = S(0xd8d0e0), CHAIN = S(0x4a4456), VOID = G(0xb070ff), VOID2 = G(0xe0b8ff), EYE = G(0xff3ac8);
put(root, slope(0.4, 0.5, 0.4), STAFF2, [0, 0.25, 0], [Math.PI, 0, 0]); // a spiked butt
put(root, box(0.34, 7.0, 0.34), STAFF, [0, 4.0, 0]); // the staff
[0.7, 1.0, 1.3].forEach((y) => put(root, box(0.38, 0.1, 0.38), STAFF2, [0, y, 0]));
// glowing void runes up the staff
[2.2, 3.2, 4.2, 5.2, 6.2].forEach((y, i) => put(root, box(0.2, 0.2, 0.38), i % 2 ? VOID : VOID2, [0, y, 0], [0, 0, Math.PI / 4]));
// a chain hanging from under the head
[6.9, 6.55, 6.2, 5.85].forEach((y, i) => put(root, box(0.16, 0.26, 0.06), CHAIN, [-0.3, y, 0], [0, i % 2 ? Math.PI / 2 : 0, 0]));
// THE HEAD: a horned skull holding the blade, glowing eyes
put(root, box(0.8, 0.7, 0.7), BONE, [0, 7.55, 0]);
put(root, box(0.6, 0.25, 0.6), BONE, [0, 7.1, 0]); // jaw
[-1, 1].forEach((sd) => {
  put(root, box(0.16, 0.14, 0.06), EYE, [sd * 0.18, 7.6, -0.36]);
  put(root, box(0.16, 0.5, 0.16), BONE, [sd * 0.38, 8.0, 0], [0, 0, -sd * 0.5]); // horns
});
put(root, box(0.3, 0.3, 0.3), VOID2, [0, 8.2, 0], DIA); // a void gem on its brow
// THE BLADE: a huge curved blade sweeping out to +X and down, layered, jagged teeth on the inner edge, a glowing
// void edge, and a smaller back blade
const segs = [[0.75, 7.6, 1.0, 0.8, 0.0], [1.6, 7.5, 0.95, 0.72, -0.15], [2.4, 7.25, 0.9, 0.64, -0.35], [3.05, 6.82, 0.82, 0.54, -0.6], [3.5, 6.25, 0.7, 0.44, -0.9], [3.7, 5.65, 0.5, 0.34, -1.2]];
segs.forEach(([x, y, w, h, r], i) => {
  put(root, box(w, h, 0.2), i % 2 ? BLADE2 : BLADE, [x, y, 0], [0, 0, r]);
  put(root, box(w, 0.12, 0.24), VOID, [x + Math.sin(r) * h * 0.45, y - Math.cos(r) * h * 0.45, 0], [0, 0, r]); // glowing edge
  if (i > 0) put(root, slope(0.2, 0.26, 0.24), BLADE2, [x + Math.sin(r) * h * 0.6, y - Math.cos(r) * h * 0.62, 0], [0, 0, r - Math.PI / 2]); // teeth
});
put(root, slope(0.2, 0.6, 0.4), VOID2, [3.75, 5.2, 0], [0, -Math.PI / 2, -1.5]); // the tip
// the back blade
put(root, box(0.7, 0.4, 0.2), BLADE, [-0.65, 7.5, 0], [0, 0, 0.3]);
put(root, box(0.6, 0.1, 0.24), VOID, [-0.7, 7.33, 0], [0, 0, 0.3]);
// ==== MODEL END
