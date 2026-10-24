// META {"name":"Puppy","rarity":"Common","egg":"Meadow","anim":"Dog","accent":"#ffd84a","bg":"#16241a","cam":[5,3.4,-8],"look":[0,1.7,0]}
// ==== MODEL START
// PUPPY v3 (Common) - BLOCK BUILT like the owner's reference pets, v2 "idk its just missing something": now SHAPED
// out of layered blocks like the reference wolf (skull + brow + muzzle + jaw, chest / belly / hips, thighs + shins),
// TWO-TONE (a darker saddle + brow over golden fur, cream bib / belly / muzzle / paws), WEDGES for the slopes, and real
// dog proportions (a neck, a longer body). Square eyes with a shine, a tongue out, floppy two-tone ears, a red collar
// with a glowing gold tag, toe lines on the paws and a curled block tail with a cream tip.
const TAN = S(0xf2b25a), TAN2 = S(0xe0a048), TAN3 = S(0xc98536), BRN = S(0x8c5530), BRN2 = S(0x6e3f22);
const CRM = S(0xfff0d6), RED = S(0xe8443a), WHT = P(0xffffff), BLK = P(0x161014), DRK = P(0x5a3a22);
const PINK = P(0xff7a9a), TAG = G(0xffd84a);
// a WEDGE: a block with one sloped face - full height at +Z, down to nothing at -Z (rotate it to point it elsewhere)
const wdg = (sx, sy, sz) => {
  const sh = new T.Shape();
  sh.moveTo(-sz / 2, -sy / 2);
  sh.lineTo(sz / 2, -sy / 2);
  sh.lineTo(sz / 2, sy / 2);
  sh.lineTo(-sz / 2, -sy / 2);
  const g = new T.ExtrudeGeometry(sh, { depth: sx, bevelEnabled: false });
  g.rotateY(-Math.PI / 2);
  g.translate(sx / 2, 0, 0);
  return g;
};
// BODY: chest, middle, hips - a darker saddle along the back, a cream belly + bib
put(root, box(1.45, 1.3, 0.9), TAN, [0, 1.45, -0.45]);
put(root, box(1.35, 1.15, 1.0), TAN, [0, 1.42, 0.45]);
put(root, box(1.45, 1.25, 0.75), TAN, [0, 1.45, 1.25]);
put(root, box(1.2, 0.14, 2.3), TAN3, [0, 2.1, 0.45]);
put(root, box(1.0, 0.14, 1.9), CRM, [0, 0.84, 0.4]);
put(root, box(0.95, 0.95, 0.1), CRM, [0, 1.35, -0.92]);
put(root, box(1.0, 0.8, 0.7), TAN, [0, 2.0, -0.75]); // neck
// COLLAR + glowing tag
put(root, box(1.1, 0.22, 0.8), RED, [0, 1.95, -0.75]);
put(root, box(0.26, 0.3, 0.08), TAG, [0, 1.72, -1.2]);
// HEAD: skull, darker brow, cream muzzle + jaw, a wedge "stop" sloping from the forehead down to the muzzle
const head = joint('Head', [0, 2.1, -0.8], { type: 'move', axis: [0, 0, 1], amp: 0.08, speed: 1.6 });
put(head, box(1.62, 1.28, 1.3), TAN, [0, 2.8, -1.25]); // (a bit bigger: the face reads from pen distance)
put(head, box(1.66, 0.22, 0.35), TAN3, [0, 3.32, -1.77]);
put(head, box(0.26, 0.5, 0.06), CRM, [0, 2.92, -1.92]); // forehead blaze
put(head, wdg(0.3, 0.3, 0.35), TAN, [0, 2.86, -2.04]);
put(head, box(0.9, 0.42, 0.6), CRM, [0, 2.5, -2.12]); // muzzle
put(head, box(0.42, 0.26, 0.2), BLK, [0, 2.64, -2.45]); // nose
put(head, box(0.75, 0.22, 0.5), CRM, [0, 2.18, -2.05]); // jaw
put(head, box(0.7, 0.05, 0.05), DRK, [0, 2.29, -2.33]); // mouth line
put(head, box(0.26, 0.32, 0.06), PINK, [0, 2.1, -2.32]); // tongue out
[-1, 1].forEach((sd) => {
  put(head, box(0.3, 0.35, 0.45), CRM, [sd * 0.6, 2.42, -2.0]); // cheeks
  // square eyes: white, a black pupil looking in, a little shine
  put(head, box(0.5, 0.32, 0.06), WHT, [sd * 0.47, 3.0, -1.93]); // wide + flat, like the reference
  put(head, box(0.22, 0.24, 0.06), BLK, [sd * 0.36, 2.97, -1.965]); // the pupil tucked in the inner corner
  put(head, box(0.07, 0.07, 0.04), WHT, [sd * 0.4, 3.04, -2.0]);
  // floppy ears: a fold on top, a hanging slab, a darker tip
  put(head, box(0.32, 0.25, 0.55), BRN, [sd * 0.8, 3.4, -1.1]);
  put(head, box(0.2, 0.9, 0.6), BRN, [sd * 0.94, 2.9, -1.1]);
  put(head, box(0.22, 0.25, 0.62), BRN2, [sd * 0.94, 2.35, -1.1]);
});
// LEGS (owner: "im seeing overlapping ... the back legs": the thigh's side was FLUSH with the hips - the faces fought
// and it poked out at angles as it swung): the back legs are HAUNCHES that stand proud of the hips on purpose (their
// own clear block, like the reference wolf), pivoting from the top of the haunch; front legs sit a touch proud too.
[[-0.5, 'F'], [1.2, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    if (fb === 'F') {
      const x = sd * 0.5;
      const L = joint('LegF' + (sd < 0 ? 'N' : 'P'), [x, 1.2, z], { type: 'leg', phase: sd });
      put(L, box(0.55, 0.6, 0.55), TAN, [x, 0.95, z]);
      put(L, box(0.44, 0.5, 0.44), TAN2, [x, 0.45, z]);
      put(L, box(0.52, 0.2, 0.62), CRM, [x, 0.1, z - 0.06]);
      [-0.09, 0.09].forEach((dx) => put(L, box(0.03, 0.12, 0.04), DRK, [x + dx, 0.11, z - 0.38]));
    } else {
      const x = sd * 0.56;
      const L = joint('LegB' + (sd < 0 ? 'N' : 'P'), [x, 1.6, z], { type: 'leg', phase: sd });
      put(L, box(0.5, 0.9, 0.8), TAN, [x, 1.4, z]); // the haunch: outer face 0.81 out, the hips are 0.725
      put(L, box(0.42, 0.62, 0.42), TAN2, [x, 0.62, z + 0.08]); // shin
      put(L, box(0.5, 0.2, 0.6), CRM, [x, 0.1, z + 0.02]);
      [-0.09, 0.09].forEach((dx) => put(L, box(0.03, 0.12, 0.04), DRK, [x + dx, 0.11, z - 0.29]));
    }
  });
});
// TAIL: a curl of blocks up and over, cream tip
const tail = joint('Tail', [0, 1.85, 1.62], { type: 'move', axis: [0, 1, 0], amp: 0.5, speed: 7 });
put(tail, box(0.28, 0.28, 0.55), TAN, [0, 2.0, 1.78], [-0.6, 0, 0]);
put(tail, box(0.26, 0.26, 0.42), TAN3, [0, 2.36, 1.98], [-1.1, 0, 0]);
put(tail, box(0.28, 0.28, 0.26), CRM, [0, 2.62, 2.05], [-1.3, 0, 0]);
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
