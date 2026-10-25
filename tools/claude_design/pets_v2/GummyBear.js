// META {"name":"Gummy Bear","rarity":"Epic","egg":"Candy","anim":"Bear","accent":"#ff4fa8","bg":"#2a1626","cam":[5,4,-10],"look":[0,2.8,0]}
// ==== MODEL START
// GUMMY BEAR v3 (Epic) - BLOCK BUILT (BLOCK_GUIDE.md). A chunky raspberry gummy bear standing tall in the classic
// gummy pose: a stepped pear body (hips wider than the chest), a darker jelly back, a lighter belly with glossy shine
// slabs, a glowing candy-heart core (block heart) in a dark window on its belly, a striped green / orange gummy-worm
// scarf of blocks with a dangling end, a big block head with round-ish stepped ears, a lighter snout, wide flat eyes
// with glowing pink irises under a heavy jelly brow (Epic: no smile, a flat mouth), glowing sour-sugar crystal
// diamonds crusted on its head + shoulders, and a giant block lollipop staff with a glowing pink spiral.
const RASP = S(0xe8264f), RASP2 = S(0xb3173a), RASP3 = S(0xf2506e), WORM1 = S(0x4cd94a), WORM2 = S(0xff9a2a);
const STICK = S(0xfff0e0), POP = S(0xff8fc8), POP2 = S(0xffb8dc), SHINE = P(0xffd6e0), WIN = P(0x6a0a24);
const WHT = P(0xffffff), BLK = P(0x2a0410), DRK = P(0x5a0a1e), CORE = G(0xff4fa8), SUGAR = G(0xfff6a0);
// BODY: hips wider than the chest (gummy pear), darker back, lighter belly
put(root, box(2.3, 1.2, 1.9), RASP, [0, 1.35, 0.1]); // hips
put(root, box(2.0, 1.0, 1.7), RASP, [0, 2.35, 0.1]); // middle
put(root, box(1.7, 0.6, 1.5), RASP, [0, 3.1, 0.1]); // chest / shoulders
put(root, box(1.9, 2.2, 0.14), RASP2, [0, 2.1, 1.05]); // darker back
put(root, box(1.5, 1.5, 0.12), RASP3, [0, 1.75, -0.86]); // lighter belly
put(root, box(0.9, 0.85, 0.08), WIN, [0, 1.85, -0.94]); // the dark window
// the glowing block heart
[-1, 1].forEach((sd) => put(root, box(0.3, 0.3, 0.1), CORE, [sd * 0.14, 1.98, -0.98]));
put(root, box(0.36, 0.36, 0.1), CORE, [0, 1.76, -0.98], [0, 0, Math.PI / 4]);
// glossy shine slabs
put(root, box(0.5, 0.12, 0.05), SHINE, [-0.55, 2.9, -0.88], [0, 0, 0.3]);
put(root, box(0.14, 0.14, 0.05), SHINE, [-0.8, 2.65, -0.88]);
// sour-sugar crystals on the shoulders
[[0.7, 3.45, 0.3], [-0.65, 3.45, -0.2], [0.85, 3.42, -0.3], [-0.8, 3.42, 0.45]].forEach((p, i) => put(root, box(0.2, 0.2, 0.2), SUGAR, p, [0.6 + i, 0.785, 0.785]));
// back: a stubby tail, gloss streaks, a lighter rump patch
put(root, box(0.5, 0.45, 0.4), RASP3, [0, 1.25, 1.2]);
put(root, box(0.14, 0.7, 0.05), SHINE, [0.55, 2.4, 1.16]);
put(root, box(0.14, 0.25, 0.05), SHINE, [0.55, 1.85, 1.16]);
put(root, box(1.2, 0.6, 0.08), RASP3, [0, 1.15, 1.15]);
// GUMMY-WORM SCARF: striped block ring + a dangling end
[[0, -0.82], [0, 0.98], [-0.9, 0.08], [0.9, 0.08]].forEach(([x, z], i) => {
  const along = x === 0; // front / back strips run along X
  for (let k = -2; k <= 2; k++) {
    const p = along ? [k * 0.38, 3.45, z] : [x, 3.45, 0.08 + k * 0.36];
    put(root, box(0.4, 0.38, 0.4), (k + i) % 2 ? WORM2 : WORM1, p);
  }
});
[0, 1, 2, 3].forEach((i) => put(root, box(0.34, 0.4, 0.34), i % 2 ? WORM1 : WORM2, [-0.6 - i * 0.04, 3.05 - i * 0.38, -1.1], [0, 0, 0.1]));
// LEGS: stubby gummy legs, darker soles
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegN' : 'LegP', [sd * 0.62, 0.95, 0.0], { type: 'leg', phase: sd });
  put(L, box(0.75, 0.8, 0.95), RASP, [sd * 0.62, 0.55, 0.0]);
  put(L, box(0.8, 0.2, 1.05), RASP3, [sd * 0.62, 0.1, -0.05]);
  put(L, box(0.5, 0.06, 0.04), RASP2, [sd * 0.62, 0.12, -0.6]);
});
// ARMS: stubby, held out (ArmN waves, ArmP holds the lollipop)
[-1, 1].forEach((sd) => {
  const A = joint(sd < 0 ? 'ArmN' : 'ArmP', [sd * 1.15, 2.75, 0.0], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.6, phase: sd });
  put(A, box(0.6, 0.7, 0.65), RASP, [sd * 1.25, 2.85, -0.05], [0, 0, sd * 0.55]);
  put(A, box(0.55, 0.65, 0.6), RASP, [sd * 1.6, 2.3, -0.2], [0, 0, sd * 0.4]);
  put(A, box(0.6, 0.5, 0.6), RASP3, [sd * 1.85, 1.85, -0.35]); // paw
  if (sd > 0) { // the LOLLIPOP staff: candy stick, big square swirl disc with a glowing spiral
    put(A, box(0.2, 3.5, 0.2), STICK, [1.95, 3.0, -0.4]);
    [3.4, 2.4, 1.4].forEach((y) => put(A, box(0.24, 0.1, 0.24), WORM2, [1.95, y, -0.4]));
    const LP = [1.95, 5.35, -0.4];
    put(A, box(1.6, 1.6, 0.3), POP, LP);
    put(A, box(1.3, 1.9, 0.26), POP, LP);
    put(A, box(1.9, 1.3, 0.26), POP, LP);
    // the spiral as glowing block steps on both faces
    [-1, 1].forEach((f) => {
      const z = LP[2] + f * 0.18;
      put(A, box(0.24, 0.24, 0.06), CORE, [LP[0], LP[1], z]);
      [[0.3, 0, 0.12, 0.5], [0, 0.3, 0.5, 0.12], [-0.3, 0, 0.12, 0.8], [0, -0.42, 0.85, 0.12], [0.5, -0.1, 0.12, 0.75], [0.15, 0.6, 0.9, 0.12], [-0.6, 0.1, 0.12, 1.1]].forEach(([dx, dy, w, h]) => {
        put(A, box(w, h, 0.06), CORE, [LP[0] + dx, LP[1] + dy, z]);
      });
    });
    put(A, box(0.3, 0.2, 0.12), WORM1, [1.75, 4.45, -0.55], [0, 0, 0.4]); // bow
    put(A, box(0.3, 0.2, 0.12), WORM1, [2.15, 4.45, -0.55], [0, 0, -0.4]);
  }
});
// HEAD: big block head, darker crown, lighter snout, heavy jelly brow, round-ish stepped ears
const head = joint('Head', [0, 3.35, 0.0], { type: 'move', axis: [0, 0, 1], amp: 0.06, speed: 1.4 });
put(head, box(2.2, 1.7, 1.8), RASP, [0, 4.3, 0.0]);
put(head, box(1.9, 0.25, 1.6), RASP, [0, 5.25, 0.0]);
put(head, box(2.0, 0.14, 1.4), RASP2, [0, 5.4, 0.1]); // darker crown
put(head, box(2.26, 0.3, 0.35), RASP2, [0, 4.82, -0.8]); // heavy brow slab
put(head, box(1.0, 0.6, 0.45), RASP3, [0, 3.9, -1.05]); // snout
put(head, box(0.7, 0.35, 0.3), RASP3, [0, 3.65, -1.0]); // chin
put(head, box(0.4, 0.26, 0.14), DRK, [0, 4.12, -1.33]); // nose
put(head, box(0.42, 0.05, 0.05), DRK, [0, 3.77, -1.29]); // flat, unimpressed mouth
put(head, box(0.45, 0.12, 0.05), SHINE, [-0.6, 5.05, -0.92], [0, 0, 0.3]); // gloss
[-1, 1].forEach((sd) => {
  put(head, box(0.52, 0.3, 0.06), WHT, [sd * 0.55, 4.5, -0.92]);
  put(head, box(0.26, 0.26, 0.06), CORE, [sd * 0.44, 4.48, -0.955]); // glowing pink iris tucked in
  put(head, box(0.12, 0.2, 0.05), BLK, [sd * 0.43, 4.48, -0.99]);
  put(head, box(0.06, 0.06, 0.04), WHT, [sd * 0.48, 4.55, -1.01]);
  // stepped round ears with a darker inside
  put(head, box(0.7, 0.55, 0.4), RASP, [sd * 0.9, 5.45, -0.05]);
  put(head, box(0.5, 0.2, 0.36), RASP, [sd * 0.9, 5.8, -0.05]);
  put(head, box(0.4, 0.35, 0.06), RASP2, [sd * 0.9, 5.5, -0.28]);
});
put(head, box(1.6, 0.9, 0.1), RASP2, [0, 4.6, 0.92]); // darker back of the head
[-1, 1].forEach((sd) => put(head, box(0.35, 0.4, 0.3), RASP3, [sd * 0.75, 3.85, -0.9])); // cheeks
// sugar crust on the head
[[0.35, 5.52, -0.4], [-0.3, 5.52, 0.3], [0.1, 5.52, 0.55], [-0.5, 5.5, -0.5], [0.5, 5.5, 0.4], [-0.6, 5.0, 0.95], [0.4, 4.7, 0.98]].forEach((p, i) => put(head, box(0.2, 0.2, 0.2), SUGAR, p, [0.785, 0.4 + i, 0.785]));
// ---- ITS OWN TRICKS
act('Jelly Wobble', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.16, c: 'wave', f: 4, t0: 0, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.08, c: 'wave', f: 4, t0: 0.1, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: -0.2, c: 'wave', f: 4, t0: 0, t1: 1.8 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'wave', f: 4, t0: 0, t1: 1.8 },
  { p: 'body', k: 'lift', a: 0.15, c: 'wave', f: 4, t0: 0, t1: 1.8 },
]);
act('Lollipop Twirl', 1.8, [
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'wave', f: 2, t0: 0.2, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.2, t1: 1.6 },
]);
act('Sugar Stomp', 1.6, [
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'LegN', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'LegP', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 9, t0: 0.7, t1: 1.4 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: -1.0, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0.6, t1: 1.2 },
]);
act('Gummy Wave', 1.9, [
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: -1.6, c: 'hold', t0: 0, t1: 1.9 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'wave', f: 3, t0: 0.3, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'hold', t0: 0.1, t1: 1.8 },
]);
// ==== MODEL END
