// META {"name":"Lava Turtle","rarity":"Epic","egg":"Volcano","anim":"Slime","accent":"#ff7a1a","bg":"#2a1410","cam":[6,4.4,-9.5],"look":[0,1.8,0.2]}
// ==== MODEL START
// LAVA TURTLE v3 (Epic) - BLOCK BUILT (BLOCK_GUIDE.md). A chunky cherry-red turtle carrying a little stepped volcano
// on its back: a GLOWING lava core under a grid of dark basalt plates (the gaps glow), a rocky rim with glowing chips,
// a stepped rock volcano with a glowing crater and lava drips, smoke blocks rising out of it; a big blocky head on a
// thick neck with a darker brow + jaw, wide amber reptile eyes under sleepy heavy lids, glowing lava cracks on its
// crown + legs, thick stumpy block legs with dark toenails and a slope tail.
const RED = S(0xd8392f), RED2 = S(0xae2a25), RED3 = S(0xe85a40), ROCK = S(0x433a46), ROCK2 = S(0x302a34), BELLY = S(0x8f6a6e);
const NAILC = S(0x3a2228), SMOKE = S(0xd9d4de), SMOKE2 = S(0xbfb8c6);
const WHT = P(0xffffff), BLK = P(0x140a08), AMB = P(0xf08a1a), DRK = P(0x4a1410);
const LAVA = G(0xff7a1a), LAVA2 = G(0xffc23a);
const SZ = 0.35; // shell centre z
// BODY under the shell + the belly plate
put(root, box(2.6, 0.6, 3.0), RED, [0, 0.85, SZ]);
put(root, box(2.2, 0.1, 2.6), BELLY, [0, 0.52, SZ]);
// SHELL: a rocky rim, the glowing lava core, basalt plates round the sides + a grid on top (the gaps glow)
put(root, box(3.4, 0.3, 3.7), ROCK2, [0, 1.2, SZ]);
[-1, 1].forEach((sd) => {
  [-1.1, 0, 1.1].forEach((z, i) => put(root, box(0.1, 0.1, 0.18), i % 2 ? LAVA2 : LAVA, [sd * 1.72, 1.2, SZ + z]));
  [-1.1, 0, 1.1].forEach((x, i) => put(root, box(0.18, 0.1, 0.1), i % 2 ? LAVA : LAVA2, [x, 1.2, SZ + sd * 1.87]));
});
put(root, box(3.0, 0.9, 3.3), LAVA, [0, 1.8, SZ]);
[-1, 1].forEach((sd) => {
  [-1.1, 0, 1.1].forEach((z, i) => put(root, box(0.22, 0.78, 0.95), i % 2 ? ROCK2 : ROCK, [sd * 1.53, 1.78, SZ + z]));
  [-0.98, 0, 0.98].forEach((x, i) => put(root, box(0.88, 0.78, 0.22), i % 2 ? ROCK : ROCK2, [x, 1.78, SZ + sd * 1.68]));
});
[-0.98, 0, 0.98].forEach((x, i) => [-1.08, 0, 1.08].forEach((z, j) => {
  if (i === 1 && j === 1) return;
  put(root, box(0.88, 0.3, 0.98), (i + j) % 2 ? ROCK : ROCK2, [x, 2.3, SZ + z]);
  put(root, box(0.5, 0.12, 0.55), (i + j) % 2 ? ROCK2 : ROCK, [x, 2.48, SZ + z]); // a raised boss on each plate
}));
// THE VOLCANO: stepped rock, a glowing crater, lava drips down every face, rocks round its foot
put(root, box(1.35, 0.5, 1.35), ROCK, [0, 2.55, SZ]);
put(root, box(1.0, 0.42, 1.0), ROCK2, [0, 3.0, SZ]);
put(root, box(0.86, 0.2, 0.86), ROCK, [0, 3.3, SZ]);
put(root, box(0.62, 0.06, 0.62), LAVA2, [0, 3.42, SZ]);
put(root, box(0.34, 0.1, 0.34), LAVA, [0, 3.44, SZ]);
[[0, -1, 0.15], [1, 0, -0.2], [0, 1, -0.1], [-1, 0, 0.25]].forEach(([dx, dz, o]) => {
  const at = (r, y, h, w) => put(root, box(dx ? 0.07 : w, h, dz ? 0.07 : w), LAVA, [dx * r + (dz ? o : 0), y, SZ + dz * r + (dx ? o : 0)]);
  at(0.52, 3.05, 0.45, 0.14); // down the top step
  at(0.7, 2.6, 0.4, 0.14); // down the bottom step
  put(root, box(0.2, 0.1, 0.2), LAVA2, [dx * 0.78 + (dz ? o : 0), 2.47, SZ + dz * 0.78 + (dx ? o : 0)]); // a pool at the foot
});
[[0.95, 0.75], [-0.95, -0.6], [0.7, -1.2], [-0.6, 1.2]].forEach(([x, z], i) => put(root, box(0.3, 0.22, 0.3), i % 2 ? ROCK : ROCK2, [x, 2.66, SZ + z], [0, 0.5 * i, 0]));
// SMOKE (sways): blocks rising out of the crater
const smoke = joint('Smoke', [0, 3.45, SZ], { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 1.4 });
[[0, 3.72, 0, 0.36], [0.12, 4.08, -0.05, 0.48], [-0.06, 4.5, 0.05, 0.56], [0.12, 4.9, 0, 0.42]].forEach(([x, y, z, s], i) => put(smoke, box(s, s, s), i % 2 ? SMOKE2 : SMOKE, [x, y, SZ + z], [0, i * 0.5, 0]));
// HEAD (nods): thick neck, skull, darker brow + jaw, sleepy amber reptile eyes, glowing crown cracks
const head = joint('Head', [0, 1.3, -1.6], { type: 'move', axis: [1, 0, 0], amp: 0.07, speed: 1.6 });
put(head, box(0.95, 0.85, 1.1), RED, [0, 1.35, -1.75], [-0.25, 0, 0]);
put(head, box(1.55, 1.15, 1.35), RED, [0, 2.0, -2.6]);
put(head, box(1.6, 0.22, 0.4), RED2, [0, 2.5, -3.15]); // brow
put(head, box(1.3, 0.2, 1.1), RED2, [0, 2.62, -2.55]); // crown plate
put(head, box(1.25, 0.42, 0.35), RED3, [0, 1.75, -3.35]); // snout
put(head, box(1.15, 0.26, 1.0), RED2, [0, 1.42, -2.9]); // jaw
put(head, box(1.0, 0.05, 0.06), DRK, [0, 1.56, -3.43]); // mouth line
[-1, 1].forEach((sd) => {
  put(head, box(0.1, 0.08, 0.06), DRK, [sd * 0.2, 1.88, -3.53]); // nostrils
  put(head, box(0.5, 0.32, 0.06), WHT, [sd * 0.42, 2.15, -3.29]);
  put(head, box(0.28, 0.28, 0.06), AMB, [sd * 0.32, 2.13, -3.325]);
  put(head, box(0.06, 0.24, 0.05), BLK, [sd * 0.31, 2.13, -3.36]);
  put(head, box(0.06, 0.06, 0.04), WHT, [sd * 0.38, 2.2, -3.38]);
  put(head, box(0.58, 0.12, 0.12), RED2, [sd * 0.42, 2.32, -3.32], [0, 0, -sd * 0.12]); // heavy sleepy lid
  put(head, box(0.12, 0.22, 0.5), RED3, [sd * 0.8, 1.75, -2.85]); // cheek scales
});
put(head, box(0.55, 0.05, 0.1), LAVA, [-0.2, 2.74, -2.75], [0, 0.4, 0]); // lava cracks over the crown
put(head, box(0.5, 0.05, 0.1), LAVA, [0.22, 2.74, -2.6], [0, -0.5, 0]);
put(head, box(0.1, 0.05, 0.45), LAVA, [0.02, 2.74, -2.25]);
// LEGS: thick stumpy blocks, glowing cracks, dark toenails
[[-0.95, 'F'], [1.5, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 1.35;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 1.0, z], { type: 'leg', phase: sd });
    put(L, box(0.9, 0.85, 0.9), RED, [x * 1.03, 0.62, z]);
    put(L, box(1.0, 0.22, 1.05), RED2, [x * 1.03, 0.11, z - 0.05]);
    [-0.28, 0, 0.28].forEach((dx) => put(L, box(0.16, 0.14, 0.16), NAILC, [x * 1.03 + dx, 0.08, z - 0.62]));
    put(L, box(0.06, 0.4, 0.08), LAVA, [x * 1.03 + sd * 0.47, 0.72, z - 0.1], [0.4, 0, 0]);
    put(L, box(0.06, 0.3, 0.08), LAVA, [x * 1.03 + sd * 0.47, 0.42, z + 0.12], [-0.5, 0, 0]);
  });
});
// TAIL (wags): a stub + a slope tip
const tail = joint('Tail', [0, 0.95, 2.0], { type: 'move', axis: [0, 1, 0], amp: 0.35, speed: 3 });
put(tail, box(0.55, 0.38, 0.45), RED, [0, 0.85, 2.05]);
put(tail, slope(0.42, 0.32, 0.55), RED2, [0, 0.82, 2.5], [0, Math.PI, 0]);
// ---- ITS OWN TRICKS
act('Eruption', 2.2, [
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 9, t0: 0.4, t1: 1.6 },
  { p: 'Smoke', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'wave', f: 3, t0: 0.4, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0.3, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 1.5, t1: 2.2 },
]);
act('Shell Hide', 2.4, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'LegFN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'LegFP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'LegBN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'LegBP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'body', k: 'lift', a: -0.25, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.12, c: 'wave', f: 1, t0: 0.6, t1: 2.0 },
]);
act('Lava Hop', 1.6, [
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0, t1: 0.75 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0.8, t1: 1.5 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI, c: 'ramp', t0: 0, t1: 0.75 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI, c: 'ramp', t0: 0.8, t1: 1.5 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 4, t0: 0, t1: 1.6 },
]);
act('Happy Stretch', 2.0, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.2, c: 'wave', f: 1.2, t0: 0.3, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 3, t0: 0, t1: 2.0 },
]);
// ==== MODEL END
