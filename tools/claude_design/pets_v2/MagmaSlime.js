// META {"name":"Magma Slime","rarity":"Uncommon","egg":"Volcano","anim":"Slime","accent":"#ffb030","bg":"#2a1410","cam":[5,3.4,-8.5],"look":[0,1.4,0]}
// ==== MODEL START
// MAGMA SLIME v3 (Uncommon) - BLOCK BUILT (BLOCK_GUIDE.md). A wide, squat, molten-orange slime stacked from
// stepped layers (a goo puddle skirt, a fat middle, a smaller top) with a darker back, chunky dark basalt rock
// plates on its back like a crust, a little stepped volcano cone on its head with a glowing lava pool in the
// crater, glowing lava drips down its front, wide flat eyes and a cheeky open grin with a lava tongue.
const LAVA = S(0xff6a1f), LAVA2 = S(0xe24a14), GOO = S(0xff8a2e), ROCK = S(0x3d2c2c), ROCK2 = S(0x2a1e20);
const HOT = G(0xffb030), WHT = P(0xffffff), BLK = P(0x2a0a04), MOUTH = P(0x3a0e08), TNG = P(0xffa060), CHK = P(0xffc090);
// BODY: puddle skirt, fat middle, top layer, a darker back
put(root, box(3.5, 0.45, 3.1), GOO, [0, 0.23, 0.15]);
put(root, box(3.0, 0.9, 2.8), LAVA, [0, 0.9, 0.15]);
put(root, box(2.55, 0.75, 2.5), LAVA, [0, 1.7, 0.2]);
put(root, box(1.9, 0.35, 1.9), LAVA2, [0, 2.2, 0.3]);
put(root, box(2.6, 1.0, 0.12), LAVA2, [0, 1.15, 1.58]); // darker back
// goo drips in the skirt edge
[-1, 1].forEach((sd) => {
  put(root, box(0.5, 0.3, 0.5), LAVA2, [sd * 1.55, 0.15, -1.25]);
  put(root, box(0.45, 0.28, 0.6), GOO, [sd * 1.82, 0.14, 0.6]);
});
// basalt crust plates over the back (chunky, angled)
[[0, 2.35, 0.75, 0.9, 0], [-0.85, 2.0, 0.95, 0.7, 0.3], [0.85, 2.0, 0.95, 0.7, -0.3], [-1.3, 1.45, 0.6, 0.6, 0.5], [1.3, 1.45, 0.6, 0.6, -0.5], [0, 1.85, 1.45, 0.8, 0]].forEach(([x, y, z, s, rz], i) => {
  put(root, box(s, 0.22, s * 0.85), i % 2 ? ROCK : ROCK2, [x, y, z], [0.25, 0.3 * i, rz]);
});
// FACE: wide flat eyes, rock-chip brows, cheeks, an open grin with a lava tongue
[-1, 1].forEach((sd) => {
  put(root, box(0.64, 0.42, 0.06), WHT, [sd * 0.58, 1.7, -1.07]);
  put(root, box(0.28, 0.34, 0.06), BLK, [sd * 0.42, 1.68, -1.105]);
  put(root, box(0.09, 0.09, 0.04), WHT, [sd * 0.47, 1.77, -1.14]);
  put(root, box(0.48, 0.12, 0.14), ROCK2, [sd * 0.55, 2.0, -1.05], [0, 0, -sd * 0.22]);
  put(root, box(0.3, 0.16, 0.05), CHK, [sd * 1.0, 1.22, -1.27]);
});
put(root, box(0.85, 0.32, 0.06), MOUTH, [0, 1.0, -1.27]);
put(root, box(0.85, 0.08, 0.08), LAVA2, [0, 1.19, -1.29]);
put(root, box(0.4, 0.14, 0.05), TNG, [0, 0.92, -1.31]);
// glowing lava drips running down the front sides
[[-1.25, 0.95], [1.3, 0.85]].forEach(([x, y]) => {
  put(root, box(0.18, 0.6, 0.06), HOT, [x, y, -1.27]);
  put(root, box(0.26, 0.2, 0.08), HOT, [x, y - 0.35, -1.28]);
});
// VOLCANO CAP (its "head": bobs and pops up for its eruption trick): stepped cone, crater rim, lava pool
const cap = joint('Head', [0, 2.2, 0.25], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 2.0 });
put(cap, box(1.55, 0.3, 1.55), ROCK2, [0, 2.48, 0.3]);
put(cap, box(1.2, 0.3, 1.2), ROCK, [0, 2.76, 0.3]);
put(cap, box(0.9, 0.12, 0.9), HOT, [0, 2.92, 0.3]);
[[0, 0.4, 0.95, 0.18], [0, -0.4, 0.95, 0.18], [0.4, 0, 0.18, 0.62], [-0.4, 0, 0.18, 0.62]].forEach(([x, z, w, d], i) => put(cap, box(w, 0.26, d), i % 2 ? ROCK : ROCK2, [x, 3.02, 0.3 + z]));
put(cap, box(0.18, 0.18, 0.18), HOT, [0.12, 3.12, 0.22], [0.5, 0.5, 0]);
put(cap, box(0.12, 0.12, 0.12), HOT, [-0.14, 3.24, 0.4], [0.5, 0.5, 0]);
put(cap, box(0.1, 0.4, 0.06), HOT, [0.62, 2.55, -0.47]); // lava spilling down the cone
// ---- ITS OWN TRICKS
act('Mini Eruption', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 10, t0: 0, t1: 0.7 },
  { p: 'Head', k: 'lift', a: 1.0, c: 'bump', t0: 0.6, t1: 1.5 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.6, t1: 1.5 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0.6, t1: 1.0 },
]);
act('Lava Melt', 2.0, [
  { p: 'body', k: 'lift', a: -0.35, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.2, c: 'wave', f: 1, t0: 0.2, t1: 1.8 },
]);
act('Hot Hop', 1.4, [
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 0.45 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0.47, t1: 0.92 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0.94, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 1.1, t0: 0, t1: 1.4 },
]);
act('Sizzle Shake', 1.2, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 8, t0: 0, t1: 1.2 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 8, t0: 0, t1: 1.2 },
]);
// ==== MODEL END
