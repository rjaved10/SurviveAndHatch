// META {"name":"Frost Lemming","rarity":"Uncommon","egg":"Frozen","anim":"Rat","accent":"#8ff0ff","bg":"#141e2c","cam":[5,3.2,-8],"look":[0,1.5,0]}
// ==== MODEL START
// FROST LEMMING v3 (Uncommon) - BLOCK BUILT (BLOCK_GUIDE.md). A low round SNOWBALL of a lemming built from stepped
// blocks (a core, a wider middle band, a smaller top + bottom so it reads round), frost-blue fluff with a chestnut
// stripe down its back and a chestnut cap, no neck - a big face on the front of the ball: wide flat eyes, a pink
// nose block, rosy cheek blocks, two buck teeth. Spiky frosty fur tufts (slopes with icy-white tips) on its cheeks,
// crown, shoulders and hips, tiny chestnut paws, and its glowing accent: a cluster of glowing icicle slopes as a tail.
const FRO = S(0x9ccbf0), FRO2 = S(0x7eb2e2), FRO3 = S(0xb7dcf7), BRN = S(0x7a4a32), BRN2 = S(0x5e3624);
const MZL = S(0xe6e2f6), ICE = S(0xe2f4ff), PINK = P(0xff8fa8), ROSE = P(0xf6a8c0);
const WHT = P(0xffffff), BLK = P(0x10182a), DRK = P(0x3a2a3a), ICY = G(0x8ff0ff), ICY2 = G(0xd8fbff);
// BODY: a stepped snowball - core, wider middle band, smaller top + bottom layers
put(root, box(2.3, 1.7, 2.6), FRO, [0, 1.45, 0.3]);
put(root, box(2.6, 1.1, 2.3), FRO, [0, 1.45, 0.3]);
put(root, box(2.0, 0.35, 2.2), FRO, [0, 2.4, 0.3]);
put(root, box(1.9, 0.35, 2.2), FRO3, [0, 0.55, 0.3]); // pale belly underneath
put(root, box(2.0, 1.3, 0.35), FRO, [0, 1.45, 1.7]); // round back end
put(root, box(2.8, 0.6, 1.7), FRO, [0, 1.45, 0.3]); // widest band (reads round)
put(root, box(1.5, 0.9, 0.3), FRO, [0, 1.5, 1.9]);
[-1, 1].forEach((sd) => [1.0, 1.85].forEach((y) => put(root, box(0.06, 0.12, 1.5), FRO2, [sd * 1.33, y, 0.4]))); // darker fluff bands
// chestnut stripe down the back (two-tone saddle) + a pale belly bib
put(root, box(0.7, 0.12, 2.3), BRN, [0, 2.62, 0.4]);
put(root, box(0.4, 0.6, 0.12), BRN, [0, 2.1, 1.92]);
put(root, box(1.4, 0.08, 2.0), FRO2, [0, 2.6, 0.3]); // darker frost under the stripe
// HEAD: the front of the ball - a face block, cap, muzzle
const head = joint('Head', [0, 1.6, -0.8], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 2.4 });
put(head, box(2.2, 1.75, 0.9), FRO, [0, 1.55, -1.1]);
put(head, box(1.8, 0.3, 0.8), FRO, [0, 2.55, -1.05]);
put(head, box(1.6, 0.14, 0.95), BRN, [0, 2.75, -1.0]); // chestnut cap
put(head, box(1.2, 0.2, 0.1), BRN2, [0, 2.55, -1.47]); // cap front edge (brow)
put(head, box(1.0, 0.6, 0.35), MZL, [0, 1.25, -1.62]); // muzzle
put(head, box(1.3, 0.3, 0.25), MZL, [0, 0.95, -1.55]); // chin
put(head, box(0.34, 0.24, 0.18), PINK, [0, 1.48, -1.85]); // nose
put(head, box(0.5, 0.05, 0.05), DRK, [0, 1.12, -1.81]); // mouth line
[-1, 1].forEach((sd) => {
  put(head, box(0.15, 0.2, 0.06), WHT, [sd * 0.09, 0.98, -1.8]); // buck teeth
  // wide flat eyes, pupils tucked in, a shine
  put(head, box(0.52, 0.36, 0.06), WHT, [sd * 0.55, 1.95, -1.57]);
  put(head, box(0.24, 0.28, 0.06), BLK, [sd * 0.44, 1.93, -1.605]);
  put(head, box(0.08, 0.08, 0.04), WHT, [sd * 0.48, 2.0, -1.64]);
  put(head, box(0.32, 0.18, 0.05), ROSE, [sd * 0.78, 1.5, -1.57]); // rosy cheeks
  // round little ears (stepped)
  put(head, box(0.4, 0.38, 0.22), FRO2, [sd * 0.78, 2.78, -0.85]);
  put(head, box(0.24, 0.24, 0.06), PINK, [sd * 0.78, 2.78, -0.97]);
  // frosty cheek tufts: slopes pointing out, icy tips
  put(head, slope(0.5, 0.2, 0.55), FRO3, [sd * 1.3, 1.35, -1.2], [0, -sd * Math.PI / 2, 0]);
  put(head, slope(0.4, 0.16, 0.4), FRO3, [sd * 1.28, 1.6, -1.1], [0, -sd * Math.PI / 2, sd * 0.4]);
  put(head, box(0.14, 0.1, 0.14), ICE, [sd * 1.58, 1.3, -1.2]);
});
// crown tuft: three slopes pointing up
[-0.25, 0, 0.25].forEach((x, i) => {
  put(head, slope(0.18, 0.18, 0.5), FRO3, [x, 3.05 + (i === 1 ? 0.1 : 0), -0.85], [Math.PI / 2, 0, 0]);
});
put(head, box(0.12, 0.12, 0.12), ICE, [0, 3.35, -0.85]);
// shoulder + hip tufts
[-1, 1].forEach((sd) => [[-0.4, 1.9], [1.15, 1.8]].forEach(([z, y]) => {
  put(root, slope(0.45, 0.18, 0.5), FRO3, [sd * 1.45, y, z], [0, -sd * Math.PI / 2, sd * 0.5]);
  put(root, box(0.12, 0.1, 0.12), ICE, [sd * 1.72, y + 0.14, z]);
}));
// LEGS: tiny chestnut paws peeking under the ball
[[-0.45, 'F'], [1.05, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.75;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 0.6, z], { type: 'leg', phase: sd });
    put(L, box(0.42, 0.45, 0.42), BRN, [x, 0.38, z]);
    put(L, box(0.46, 0.16, 0.55), BRN2, [x, 0.08, z - 0.05]);
    [-0.1, 0.1].forEach((dx) => put(L, box(0.06, 0.08, 0.08), ICE, [x + dx, 0.08, z - 0.34]));
  });
});
// TAIL: a cluster of glowing icicles
const tail = joint('Tail', [0, 1.55, 1.65], { type: 'move', axis: [0, 1, 0], amp: 0.35, speed: 3.0 });
put(tail, box(0.45, 0.45, 0.3), FRO3, [0, 1.6, 1.95]);
put(tail, slope(0.22, 0.22, 0.7), ICY, [0, 1.75, 2.35], [0, Math.PI, 0]);
[-1, 1].forEach((sd) => put(tail, slope(0.18, 0.18, 0.55), ICY, [sd * 0.17, 1.5, 2.25], [0, Math.PI + sd * 0.4, 0]));
put(tail, slope(0.16, 0.16, 0.5), ICY2, [0, 2.0, 2.15], [-0.7, Math.PI, 0]);
// ---- ITS OWN TRICKS
act('Snowball Roll', 2.2, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -Math.PI * 2, c: 'ramp', t0: 0.3, t1: 1.9 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0.2, t1: 2.0 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'hold', t0: 0.1, t1: 2.1 },
]);
act('Frost Shiver', 1.5, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 11, t0: 0, t1: 1.5 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.12, c: 'wave', f: 9, t0: 0, t1: 1.5 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 7, t0: 0, t1: 1.5 },
]);
act('Burrow Peek', 2.4, [
  { p: 'body', k: 'lift', a: -0.9, c: 'hold', t0: 0, t1: 1.4 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.45, c: 'wave', f: 1, t0: 0.3, t1: 1.3 },
  { p: 'body', k: 'lift', a: 1.1, c: 'bump', t0: 1.35, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 1.35, t1: 2.2 },
]);
act('Icicle Flick', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'bump', t0: 0, t1: 0.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.9, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0.5, t1: 1.2 },
  { p: 'body', k: 'lift', a: 0.45, c: 'bump', t0: 0.7, t1: 1.3 },
]);
// ==== MODEL END
