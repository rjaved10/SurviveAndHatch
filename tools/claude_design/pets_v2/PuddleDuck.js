// META {"name":"Puddle Duck","rarity":"Rare","egg":"Storm","anim":"Bird","accent":"#5fd2ff","bg":"#16202c","cam":[4.5,3.4,-8],"look":[0,2.3,0]}
// ==== MODEL START
// PUDDLE DUCK v3 (Rare) - BLOCK BUILT (BLOCK_GUIDE.md). A chubby sunny duckling snug in a mustard RAINCOAT HOOD: a
// stepped body (wider middle, a darker back, a pale belly with feather chevrons), a slope tail flick, a hood of blocks
// wrapped round the back / top / sides of its head with a thick darker rim + a slope peak + a seam, a collar, wide
// flat eyes (pupil tucked in), a stepped orange bill, slab wings with feather bars, orange legs + webbed feet.
// Rare glows: the raindrop drawstrings and raindrop pins on the hood.
const YEL = S(0xffd43b), YEL2 = S(0xf2b51e), YEL3 = S(0xffe878), HOOD = S(0xe0761a), HOOD2 = S(0xa8520e);
const BILL = S(0xff8a2a), BILL2 = S(0xe96d18), WHT = P(0xffffff), BLK = P(0x1a1410), DRK = P(0x8a3a10);
const DROP = G(0x5fd2ff), PINK = P(0xff8fa6);
const drop = (parent, p, r) => { // a raindrop: a diamond block + a slope point on top
  put(parent, box(r, r, r), DROP, p, [Math.PI / 4, 0, Math.PI / 4]);
  put(parent, box(r * 0.5, r * 0.6, r * 0.5), DROP, [p[0], p[1] + r * 0.7, p[2]], [0, Math.PI / 4, 0]);
};
// BODY
put(root, box(2.0, 0.8, 2.0), YEL, [0, 1.25, 0.05]);
put(root, box(2.3, 1.0, 2.3), YEL, [0, 2.1, 0.05]);
put(root, box(1.9, 0.6, 1.9), YEL, [0, 2.85, 0.05]);
put(root, box(2.0, 0.12, 1.4), YEL2, [0, 2.65, 0.55]); // darker back
put(root, box(1.5, 1.5, 0.1), YEL3, [0, 1.8, -1.18]); // pale belly
[1.4, 1.85].forEach((y) => [-1, 1].forEach((sd) => put(root, box(0.3, 0.07, 0.05), YEL2, [sd * 0.13, y, -1.25], [0, 0, -sd * 0.45])));
// tail flick: two slopes stepping up the back
put(root, slope(0.8, 0.45, 0.6), YEL2, [0, 2.6, 1.4], [-0.5, Math.PI, 0]);
put(root, slope(0.5, 0.35, 0.45), YEL2, [0, 3.0, 1.55], [-0.9, Math.PI, 0]);
// the hood's collar round the neck
put(root, box(2.0, 0.3, 2.0), HOOD2, [0, 3.2, -0.05]);
// drawstrings + glowing raindrops
[-1, 1].forEach((sd) => {
  put(root, box(0.08, 0.55, 0.08), HOOD2, [sd * 0.42, 2.85, -1.07]);
  drop(root, [sd * 0.42, 2.45, -1.1], 0.2);
});
// HEAD
const head = joint('Head', [0, 3.2, -0.1], { type: 'move', axis: [1, 0, 0], amp: 0.08, speed: 2.4 });
put(head, box(1.8, 1.55, 1.7), YEL, [0, 4.1, -0.2]);
[-1, 1].forEach((sd) => {
  // wide flat eyes
  put(head, box(0.5, 0.36, 0.06), WHT, [sd * 0.42, 4.3, -1.07]);
  put(head, box(0.24, 0.3, 0.06), BLK, [sd * 0.34, 4.28, -1.105]);
  put(head, box(0.07, 0.07, 0.04), WHT, [sd * 0.38, 4.35, -1.14]);
  put(head, box(0.3, 0.06, 0.05), DRK, [sd * 0.44, 4.58, -1.08], [0, 0, -sd * 0.2]); // little brows
  put(head, box(0.24, 0.12, 0.05), PINK, [sd * 0.7, 3.8, -1.07]); // rosy cheeks
});
// stepped bill: upper bill (two steps) + lower bill, nostrils
put(head, box(0.95, 0.24, 0.5), BILL, [0, 3.82, -1.25]);
put(head, box(0.75, 0.16, 0.25), BILL, [0, 3.84, -1.55]);
put(head, box(0.7, 0.14, 0.45), BILL2, [0, 3.62, -1.25]);
[-1, 1].forEach((sd) => put(head, box(0.06, 0.04, 0.06), DRK, [sd * 0.12, 3.95, -1.5]));
// THE HOOD: back, sides, top + a thick rim framing the face, a slope peak, a seam, raindrop pins
put(head, box(2.1, 1.9, 0.4), HOOD, [0, 4.15, 0.8]); // back
put(head, box(2.1, 0.36, 1.6), HOOD, [0, 5.0, 0.15]); // top
[-1, 1].forEach((sd) => {
  put(head, box(0.28, 1.8, 1.6), HOOD, [sd * 0.98, 4.1, 0.15]); // sides
  put(head, box(0.34, 1.8, 0.22), HOOD2, [sd * 1.0, 4.1, -0.68]); // rim sides
  drop(head, [sd * 1.17, 4.2, 0.1], 0.2);
});
put(head, box(2.3, 0.34, 0.22), HOOD2, [0, 5.05, -0.68]); // rim top
put(head, box(0.12, 0.08, 1.6), HOOD2, [0, 5.21, 0.15]); // seam
put(head, slope(0.8, 0.7, 0.8), HOOD, [0, 5.5, 0.6], [0, 0, 0]); // the pointy hood peak (rises toward the back)
put(head, box(0.5, 0.2, 0.2), HOOD2, [0, 5.75, 0.95]);
// WINGS: slabs with feather bars, stepped tips
[-1, 1].forEach((sd) => {
  const w = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 1.15, 2.5, 0.05], { type: 'wing', sd });
  put(w, box(0.25, 1.1, 1.3), YEL2, [sd * 1.25, 2.1, 0.1]);
  put(w, box(0.22, 0.4, 0.8), YEL2, [sd * 1.25, 1.4, 0.3]);
  [2.3, 1.95].forEach((y) => put(w, box(0.04, 0.08, 1.1), YEL3, [sd * 1.39, y, 0.1]));
});
// LEGS + webbed feet (LegN / LegP)
[-1, 1].forEach((sd) => {
  const x = sd * 0.55;
  const L = joint(sd < 0 ? 'LegN' : 'LegP', [x, 0.9, 0.1], { type: 'leg', phase: sd });
  put(L, box(0.24, 0.85, 0.24), BILL, [x, 0.5, 0.05]);
  put(L, box(0.6, 0.14, 0.55), BILL, [x, 0.07, -0.2]);
  [-1, 0, 1].forEach((k) => put(L, box(0.16, 0.12, 0.3), BILL2, [x + k * 0.22, 0.06, -0.55 + Math.abs(k) * 0.08]));
});
// ---- ITS OWN TRICKS
act('Puddle Stomp', 2.0, [
  { p: 'body', k: 'lift', a: 0.7, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'body', k: 'lift', a: 0.7, c: 'bump', t0: 0.6, t1: 1.1 },
  { p: 'body', k: 'lift', a: 1.1, c: 'bump', t0: 1.2, t1: 1.95 },
  { p: 'LegN', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'LegP', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0.6, t1: 1.1 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.9, c: 'bump', t0: 1.2, t1: 1.95 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.9, c: 'bump', t0: 1.2, t1: 1.95 },
]);
act('Shake Off Rain', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'wave', f: 6, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'wave', f: 7, t0: 0.1, t1: 1.7 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'wave', f: 8, t0: 0, t1: 1.6 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'wave', f: 8, t0: 0, t1: 1.6 },
  { p: 'body', k: 'lift', a: 0.15, c: 'wave', f: 6, t0: 0, t1: 1.6 },
]);
act('Waddle Flap', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.18, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'wave', f: 5, t0: 0, t1: 1.6 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'wave', f: 5, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'wave', f: 5, t0: 0, t1: 1.6 },
]);
act('Quack!', 1.2, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0, t1: 0.45 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0.55, t1: 1.0 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0, t1: 0.45 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0.55, t1: 1.0 },
]);
// ==== MODEL END
