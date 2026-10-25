// META {"name":"Penguin","rarity":"Common","egg":"Frozen","anim":"Penguin","accent":"#7ff0ff","bg":"#16202c","cam":[4,3.4,-8.5],"look":[0,2.2,0]}
// ==== MODEL START
// PENGUIN v3 (Common) - BLOCK BUILT (BLOCK_GUIDE.md). A tall navy penguin chick: a stepped body (hips / belly /
// chest) with a darker back, a big cream belly + a heart-shaped cream face of two slabs, wide flat eyes with the
// pupil tucked in, a stepped orange beak (slope top), rosy cheek blocks, a knitted ice-blue scarf with striped
// hanging ends, a stepped head tuft with a small GLOWING ice crystal, slab flippers and big orange paddle feet.
const NAV = S(0x2b3f7e), NAV2 = S(0x1f2e60), NAV3 = S(0x3a529a), CRM = S(0xf3efe2), CRM2 = S(0xe2dccb);
const ORA = S(0xff9a2a), ORA2 = S(0xe8781a), SCF = S(0x6fc8f0), SCF2 = S(0x4aa2d8);
const WHT = P(0xffffff), BLK = P(0x141a30), CHK = P(0xff9fb0), ICE = G(0x7ff0ff);
// BODY: hips, belly, chest (stepping in toward the top), a darker back, a cream belly
put(root, box(2.0, 0.9, 1.75), NAV, [0, 0.9, 0.1]);
put(root, box(2.2, 0.9, 1.9), NAV, [0, 1.6, 0.1]);
put(root, box(1.95, 0.8, 1.7), NAV, [0, 2.4, 0.08]);
put(root, box(1.7, 2.1, 0.14), NAV2, [0, 1.65, 1.07]); // darker back
put(root, box(1.3, 0.75, 0.12), CRM, [0, 0.95, -0.81]); // belly, stepped like the body
put(root, box(1.5, 0.85, 0.12), CRM, [0, 1.62, -0.88]);
put(root, box(1.3, 0.7, 0.12), CRM, [0, 2.35, -0.8]);
put(root, box(0.9, 0.06, 0.06), CRM2, [0, 1.25, -0.95]); // fluff lines
put(root, box(0.7, 0.06, 0.06), CRM2, [0, 1.95, -0.95]);
// SCARF: a knitted band round the neck + two hanging striped ends
put(root, box(2.05, 0.34, 1.8), SCF, [0, 2.88, 0.08]);
put(root, box(2.08, 0.08, 1.83), SCF2, [0, 2.88, 0.08]);
put(root, box(0.36, 0.85, 0.14), SCF, [0.42, 2.38, -0.93], [0.1, 0, 0.12]);
put(root, box(0.34, 0.7, 0.14), SCF2, [0.68, 2.42, -0.88], [0.08, 0, 0.3]);
put(root, box(0.38, 0.08, 0.16), CRM2, [0.47, 2.06, -0.96], [0.1, 0, 0.12]);
put(root, box(0.38, 0.08, 0.16), CRM2, [0.47, 2.22, -0.96], [0.1, 0, 0.12]);
put(root, box(0.36, 0.08, 0.16), CRM2, [0.78, 2.17, -0.9], [0.08, 0, 0.3]);
// HEAD (nods): skull, crown cap, heart face, eyes, beak, cheeks, tuft
const head = joint('Head', [0, 2.9, 0.0], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.6 });
put(head, box(1.9, 1.35, 1.65), NAV, [0, 3.65, 0.0]);
put(head, box(1.7, 0.2, 1.45), NAV2, [0, 4.38, 0.05]); // crown cap
put(head, box(1.95, 0.5, 0.5), NAV2, [0, 4.05, 0.65]); // darker back of the head
[-1, 1].forEach((sd) => {
  put(head, box(0.78, 0.8, 0.12), CRM, [sd * 0.42, 3.62, -0.86]); // heart face (two lobes)
  put(head, box(0.5, 0.2, 0.12), CRM, [sd * 0.4, 4.08, -0.86]);
  // wide flat eyes, pupil in the inner corner, a shine
  put(head, box(0.5, 0.34, 0.06), WHT, [sd * 0.42, 3.72, -0.94]);
  put(head, box(0.22, 0.26, 0.06), BLK, [sd * 0.31, 3.69, -0.975]);
  put(head, box(0.07, 0.07, 0.04), WHT, [sd * 0.35, 3.76, -1.01]);
  put(head, box(0.3, 0.14, 0.08), CHK, [sd * 0.62, 3.35, -0.95]); // rosy cheeks
});
put(head, box(0.12, 0.3, 0.12), CRM, [0, 3.45, -0.86]); // the heart's point
put(head, box(0.5, 0.18, 0.3), ORA2, [0, 3.36, -1.0]); // beak base
put(head, slope(0.4, 0.2, 0.4), ORA, [0, 3.5, -1.18]); // beak top, sloping to the tip
put(head, box(0.3, 0.1, 0.3), ORA2, [0, 3.32, -1.2]); // lower beak
// stepped tuft + a glowing ice crystal
put(head, box(0.6, 0.25, 0.6), NAV2, [0, 4.55, 0.05]);
put(head, box(0.36, 0.25, 0.36), NAV2, [0.05, 4.75, 0.08], [0, 0.4, 0]);
put(head, box(0.28, 0.28, 0.28), ICE, [-0.18, 4.95, 0.0], [0, Math.PI / 4, Math.PI / 4]);
put(head, box(0.16, 0.16, 0.16), ICE, [0.18, 4.92, 0.1], [0, Math.PI / 4, Math.PI / 4]);
// FLIPPERS (flap): a slab + a darker tip
[-1, 1].forEach((sd) => {
  const W = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 1.08, 2.45, 0.1], { type: 'wing', sd });
  put(W, box(0.22, 1.2, 0.8), NAV2, [sd * 1.2, 1.9, 0.1], [0, 0, sd * 0.22]);
  put(W, box(0.2, 0.45, 0.55), NAV2, [sd * 1.38, 1.15, 0.15], [0, 0, sd * 0.3]);
  put(W, box(0.04, 0.9, 0.5), NAV3, [sd * 1.32, 1.8, 0.1], [0, 0, sd * 0.22]);
});
// FEET (big orange paddles + toes)
[-1, 1].forEach((sd) => {
  const L = joint('LegF' + (sd < 0 ? 'N' : 'P'), [sd * 0.55, 0.52, -0.1], { type: 'leg', phase: sd });
  put(L, box(0.4, 0.35, 0.4), ORA2, [sd * 0.55, 0.35, -0.1]);
  put(L, box(0.7, 0.18, 0.9), ORA, [sd * 0.58, 0.09, -0.45]);
  [-0.22, 0, 0.22].forEach((dx) => put(L, box(0.16, 0.14, 0.2), ORA2, [sd * 0.58 + dx, 0.07, -0.95]));
});
// TAIL: a slope wedge out the back
const tail = joint('Tail', [0, 0.8, 0.95], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 3 });
put(tail, slope(0.9, 0.35, 0.6), NAV2, [0, 0.62, 1.15], [0, Math.PI, 0]);
// ---- ITS OWN TRICKS
act('Belly Slide', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -1.35, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.2, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0.1, t1: 2.1 },
]);
act('Flipper Flap', 1.4, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'wave', f: 5, t0: 0, t1: 1.4 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'wave', f: 5, t0: 0, t1: 1.4 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0.2, t1: 1.2 },
]);
act('Waddle Twirl', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 3, t0: 0, t1: 1.6 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'wave', f: 3, t0: 0, t1: 1.6 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'wave', f: 3, t0: 0, t1: 1.6 },
]);
act('Brrr Shiver', 1.2, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 12, t0: 0, t1: 1.2 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.25, c: 'hold', t0: 0, t1: 1.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'hold', t0: 0, t1: 1.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 1.2 },
]);
// ==== MODEL END
