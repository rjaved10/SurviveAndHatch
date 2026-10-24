// META {"name":"Puppy","rarity":"Common","egg":"Meadow","anim":"Dog","accent":"#ffd84a","bg":"#16241a","cam":[5,3.2,-8],"look":[0,1.6,0]}
// ==== MODEL START
// PUPPY v2 (Common) - BLOCK BUILT like the owner's reference pets ("look at the example photos thats what i want it to
// look like": boxy brick animals, flat sides with studs, square eyes). A chunky golden pup: a big box head, a boxy
// snout with a black nose block, floppy brown ear slabs, square eyes (white block + black pupil block), a red collar
// with a glowing gold tag, four block legs with cream paws and a little up-tilted block tail.
const TAN = S(0xf2b25a), TAN2 = S(0xd9963f), BRN = S(0x8c5530), CRM = S(0xfff0d6), RED = S(0xe8443a);
const WHT = P(0xffffff), BLK = P(0x161014), PINK = P(0xff7a9a), TAG = G(0xffd84a);
// BODY
put(root, box(1.5, 1.2, 2.1), TAN, [0, 1.35, 0.35]);
put(root, box(1.1, 0.12, 1.5), CRM, [0, 0.72, 0.3]); // cream belly
put(root, box(1.0, 0.9, 0.12), CRM, [0, 1.35, -0.72]); // cream chest
// COLLAR + glowing tag
put(root, box(1.62, 0.26, 0.5), RED, [0, 1.98, -0.55]);
put(root, box(0.3, 0.3, 0.1), TAG, [0, 1.72, -0.84]);
// HEAD
const head = joint('Head', [0, 2.0, -0.5], { type: 'move', axis: [0, 0, 1], amp: 0.08, speed: 1.6 });
put(head, box(1.7, 1.5, 1.5), TAN, [0, 2.75, -0.85]);
put(head, box(0.95, 0.6, 0.55), CRM, [0, 2.32, -1.85]); // snout
put(head, box(0.42, 0.28, 0.12), BLK, [0, 2.52, -2.15]); // nose
put(head, box(0.34, 0.1, 0.06), PINK, [0, 2.06, -2.1]); // tongue
put(head, box(0.55, 0.45, 0.06), BRN, [0.42, 3.12, -1.61]); // a brown patch round one eye
[-1, 1].forEach((sd) => {
  // square eyes: a white block with a black pupil block (looking in + down a little, like the reference)
  put(head, box(0.42, 0.44, 0.06), WHT, [sd * 0.42, 3.0, -1.63]);
  put(head, box(0.22, 0.26, 0.06), BLK, [sd * 0.36, 2.94, -1.67]);
  // floppy ears: slabs hanging down the sides of the head
  put(head, box(0.22, 1.05, 0.65), BRN, [sd * 0.96, 2.85, -0.8], [0, 0, sd * 0.12]);
});
// LEGS: four blocks, cream paws
[[-0.35, 'F'], [1.05, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.48;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 0.95, z], { type: 'leg', phase: sd });
    put(L, box(0.45, 0.7, 0.45), fb === 'F' ? TAN : TAN2, [x, 0.55, z]);
    put(L, box(0.5, 0.22, 0.55), CRM, [x, 0.11, z - 0.04]);
  });
});
// TAIL: a little block tail tilted up
const tail = joint('Tail', [0, 1.75, 1.4], { type: 'move', axis: [0, 1, 0], amp: 0.5, speed: 7 });
put(tail, box(0.3, 0.3, 0.75), TAN, [0, 2.0, 1.62], [-0.7, 0, 0]);
put(tail, box(0.32, 0.32, 0.3), CRM, [0, 2.28, 1.88], [-0.7, 0, 0]);
// ---- ITS OWN TRICKS
act('Happy Wag', 1.6, [
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.8, c: 'wave', f: 10, t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 5, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.22, c: 'hold', t0: 0, t1: 1.6 },
]);
act('Hop Hop', 1.4, [
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0.7, t1: 1.3 },
]);
act('Roll Over', 1.8, [
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: Math.PI * 2, c: 'ramp', t0: 0.1, t1: 1.7 },
]);
// ==== MODEL END
