// META {"name":"Breezy Hamster","rarity":"Uncommon","egg":"Storm","anim":"Rat","accent":"#5fd8ff","bg":"#141c2a","cam":[5,3.4,-8],"look":[0,1.7,0]}
// ==== MODEL START
// BREEZY HAMSTER v3 (Uncommon) - BLOCK BUILT (BLOCK_GUIDE.md). A chubby honey-orange hamster: a wide stepped body
// (bottom tier wider), a darker back stripe, a cream belly + underside, a big head with HUGE stuffed cheek pouch blocks,
// cream face, wide flat eyes (pupil tucked in), pink nose, buck teeth, round slab ears with pink insides, little paws
// hugging a sunflower seed. Its back fur puffs up into a stepped blue-grey RAIN CLOUD of blocks (darker storm
// underside) that bobs, a cloud forelock, and its one glow: tiny cyan raindrop diamonds dripping off the cloud.
const FUR = S(0xf09a3e), FUR2 = S(0xd47a26), FUR3 = S(0xb8621a), CRM = S(0xffe4b4), CRM2 = S(0xf2cf96);
const CLD = S(0xc3d0e8), CLD2 = S(0xa7b7d6), CLD3 = S(0x7f90b4), SEED = S(0x3a3340), SEED2 = S(0xe9e1cc);
const WHT = P(0xffffff), BLK = P(0x1a1014), PINK = P(0xff9fb2), DRK = P(0x7a3a2a), DROP = G(0x5fd8ff);
const drop = (parent, p, r) => put(parent, box(r, r, r), DROP, p, [Math.PI / 4, 0, Math.PI / 4]);
// BODY: a wide stepped pear
put(root, box(2.5, 1.0, 2.6), FUR, [0, 0.9, 0.3]);
put(root, box(2.2, 0.8, 2.3), FUR, [0, 1.75, 0.35]);
put(root, box(2.0, 0.6, 2.4), CRM2, [0, 0.42, 0.3]); // underside
put(root, box(1.6, 1.25, 0.1), CRM, [0, 1.15, -1.02]); // cream belly
put(root, box(0.6, 0.14, 1.6), FUR3, [0, 2.2, 0.75]); // darker back stripe peeking behind the cloud
[-1, 1].forEach((sd) => [[0.0, 1.25, 0.5], [0.8, 1.0, 0.4], [0.3, 0.75, 0.3]].forEach(([z, y, w]) => put(root, box(0.06, w * 0.7, w), FUR2, [sd * 1.27, y, z]))); // darker spots
put(root, box(0.36, 0.3, 0.3), FUR2, [0, 0.95, 1.7]); // tail nub
// THE RAIN CLOUD (its puffed-up back fur), bobbing
const cloud = joint('Cloud', [0, 2.2, 0.5], { type: 'move', axis: [1, 0, 0], amp: 0.04, speed: 1.6 });
put(cloud, box(2.6, 0.3, 2.4), CLD3, [0, 2.3, 0.5]); // storm underside
put(cloud, box(2.2, 0.55, 2.0), CLD, [0, 2.6, 0.5]);
put(cloud, box(1.4, 0.5, 1.3), CLD, [-0.3, 3.0, 0.35]);
put(cloud, box(1.0, 0.45, 1.0), CLD2, [0.55, 2.95, 0.85]);
put(cloud, box(0.8, 0.4, 0.8), CLD, [-0.35, 3.4, 0.4]);
put(cloud, box(0.9, 0.42, 0.7), CLD2, [0.4, 2.95, -0.15]);
[[-1.2, -0.35], [1.2, 0.75], [0.3, 1.62]].forEach(([x, z]) => drop(cloud, [x, 2.05, z], 0.22));
// HEAD
const head = joint('Head', [0, 1.9, -0.8], { type: 'move', axis: [1, 0, 0], amp: 0.07, speed: 2.1 });
put(head, box(1.9, 1.5, 1.3), FUR, [0, 2.2, -1.4]);
put(head, box(1.94, 0.2, 0.35), FUR3, [0, 2.86, -1.9]); // brow
put(head, box(1.1, 0.8, 0.12), CRM, [0, 1.85, -2.08]); // cream face
put(head, box(0.3, 0.22, 0.14), PINK, [0, 2.08, -2.18]); // nose
put(head, box(0.4, 0.05, 0.05), DRK, [0, 1.86, -2.17]); // mouth line
[-1, 1].forEach((sd) => put(head, box(0.12, 0.18, 0.06), WHT, [sd * 0.07, 1.74, -2.17])); // buck teeth
[-1, 1].forEach((sd) => {
  // huge stuffed cheek pouches: two stepped blocks
  put(head, box(0.55, 0.85, 0.95), FUR, [sd * 1.05, 1.75, -1.6]);
  put(head, box(0.5, 0.65, 0.12), CRM, [sd * 0.9, 1.7, -2.1]);
  put(head, box(0.2, 0.12, 0.05), PINK, [sd * 0.9, 1.85, -2.18]); // rosy
  // wide flat eyes
  put(head, box(0.48, 0.34, 0.06), WHT, [sd * 0.45, 2.48, -2.07]);
  put(head, box(0.24, 0.28, 0.06), BLK, [sd * 0.37, 2.46, -2.105]);
  put(head, box(0.07, 0.07, 0.04), WHT, [sd * 0.41, 2.53, -2.14]);
  // round slab ears, pink inside
  put(head, box(0.5, 0.45, 0.16), FUR2, [sd * 0.75, 3.1, -1.25]);
  put(head, box(0.32, 0.28, 0.06), PINK, [sd * 0.75, 3.1, -1.35]);
  // whiskers
  [1.95, 2.05].forEach((y) => put(head, box(0.45, 0.03, 0.03), DRK, [sd * 0.75, y, -2.17], [0, 0, sd * (y - 2.0) * 3]));
});
// cloud forelock with a drop
put(head, box(0.6, 0.3, 0.55), CLD, [0.1, 3.05, -1.7]);
put(head, box(0.4, 0.25, 0.4), CLD2, [-0.25, 3.18, -1.45]);
drop(head, [0.35, 2.82, -2.05], 0.1);
// FRONT PAWS hugging a sunflower seed under the chin
[-1, 1].forEach((sd) => put(root, box(0.32, 0.26, 0.3), CRM2, [sd * 0.3, 1.2, -1.15]));
put(root, box(0.3, 0.46, 0.18), SEED, [0, 1.25, -1.25], [0, 0, 0.3]);
put(root, box(0.07, 0.36, 0.05), SEED2, [0.02, 1.26, -1.35], [0, 0, 0.3]);
// LEGS (stubby)
[[-0.55, 'F'], [1.1, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.85; // (0.17 inside the body's side - BLOCK_GUIDE rule 8)
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 0.55, z], { type: 'leg', phase: sd });
    put(L, box(0.45, 0.4, 0.45), FUR2, [x, 0.35, z]);
    put(L, box(0.5, 0.16, 0.6), CRM2, [x, 0.08, z - 0.08]);
    [-0.12, 0, 0.12].forEach((t) => put(L, box(0.08, 0.08, 0.06), PINK, [x + t, 0.08, z - 0.4]));
  });
});
// ---- ITS OWN TRICKS
act('Cheek Stuff', 1.8, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.08, c: 'wave', f: 6, t0: 0.5, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 1.5, t0: 0.5, t1: 1.8 },
  { p: 'body', k: 'lift', a: 0.2, c: 'wave', f: 3, t0: 0.5, t1: 1.6 },
]);
act('Rain Shake', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.18, c: 'wave', f: 5, t0: 0, t1: 1.6 },
  { p: 'Cloud', k: 'rot', ax: [0, 0, 1], a: -0.25, c: 'wave', f: 5, t0: 0.05, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: -0.2, c: 'wave', f: 5, t0: 0, t1: 1.6 },
]);
act('Cloud Puff', 2.0, [
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'Cloud', k: 'lift', a: 0.7, c: 'bump', t0: 0.15, t1: 1.6 },
  { p: 'Cloud', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.3, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0.2, t1: 1.9 },
]);
act('Wheel Run', 2.2, [
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'wave', f: 6, t0: 0, t1: 2.2 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'wave', f: 6, t0: 0, t1: 2.2 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'wave', f: 6, t0: 0, t1: 2.2 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'wave', f: 6, t0: 0, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.15, c: 'wave', f: 6, t0: 0, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.4, t1: 1.9 },
]);
// ==== MODEL END
