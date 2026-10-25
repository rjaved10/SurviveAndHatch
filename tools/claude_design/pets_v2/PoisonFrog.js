// META {"name":"Poison Frog","rarity":"Rare","egg":"Jungle","anim":"Slime","accent":"#a8ff2a","bg":"#12241a","cam":[5,3.4,-7.5],"look":[0,1.3,0]}
// ==== MODEL START
// POISON FROG v3 (Rare) - BLOCK BUILT (BLOCK_GUIDE.md). A squat, chubby electric-blue dart frog: a wide stepped body
// (darker blue back, pale blue belly + throat), ink-black spots as slabs all over, a wide flat head with two big eye
// bumps (wide flat eyes with the pupil tucked in), a huge smile line with upturned corners, rosy cheeks; big folded
// back haunches, short front arms, splayed toes. Rare flair: a jungle-leaf cap with a curly block stem and a GLOWING
// lime POISON DEWDROP, and GLOWING yellow toe pads (careful - don't touch!).
const BLUE = S(0x2a6ae8), BLUE2 = S(0x163c96), BLUE3 = S(0x4a8af5), BELLY = S(0x6fb4ff), INK = S(0x16162a);
const LEAF = S(0x3fae3a), LEAF2 = S(0x2a8a2a), WHT = P(0xffffff), BLK = P(0x10121c), CHEEK = P(0xff7a9a);
const MOUTH = P(0x0e1a40), TOX = G(0xa8ff2a), PAD = G(0xffe03a);
// BODY: wide + low, stepped up toward the back, pale belly
put(root, box(2.0, 0.75, 1.9), BLUE, [0, 0.7, 0.35]);
put(root, box(1.7, 0.45, 1.6), BLUE2, [0, 1.25, 0.4]); // darker back
put(root, box(1.2, 0.2, 1.2), BLUE2, [0, 1.55, 0.45]);
put(root, box(1.7, 0.12, 1.7), BELLY, [0, 0.3, 0.3]);
put(root, box(1.6, 0.6, 0.1), BELLY, [0, 0.75, -0.62]);
// ink spots (slabs proud of the surface)
[[-0.5, 1.48, 0.0, 0.32], [0.45, 1.48, 0.7, 0.28], [-0.2, 1.66, 0.75, 0.24], [0.3, 1.66, 0.2, 0.22], [-0.55, 1.48, 1.0, 0.2]].forEach(([x, y, z, s]) => put(root, box(s, 0.06, s), INK, [x, y, z]));
[-1, 1].forEach((sd) => {
  [[0.75, 0.0, 0.3], [0.85, 0.6, 0.24], [0.62, 1.05, 0.2]].forEach(([y, z, s]) => put(root, box(0.06, s, s), INK, [sd * 1.02, y, z]));
});
// HEAD: wide flat head, eye bumps, smile
const head = joint('Head', [0, 1.3, -0.4], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 2.0 });
put(head, box(2.1, 0.6, 1.3), BLUE, [0, 1.3, -0.95]);
put(head, box(1.8, 0.2, 1.05), BLUE2, [0, 1.65, -0.85]); // darker top
put(head, slope(1.8, 0.2, 0.25), BLUE2, [0, 1.65, -1.5]); // sloped brow down to the snout
put(head, box(1.9, 0.3, 1.15), BELLY, [0, 0.92, -1.0]); // pale throat / jaw
put(head, box(1.6, 0.1, 0.06), MOUTH, [0, 1.1, -1.62]); // the big smile
[-1, 1].forEach((sd) => {
  put(head, box(0.1, 0.1, 0.06), MOUTH, [sd * 0.83, 1.15, -1.62]); // upturned corners
  put(head, box(0.28, 0.12, 0.05), CHEEK, [sd * 0.72, 1.3, -1.62]);
  put(head, box(0.12, 0.08, 0.05), BLK, [sd * 0.2, 1.42, -1.62]); // nostrils
  // eye bumps on the outer corners: stacked blocks with a darker cap
  put(head, box(0.66, 0.5, 0.66), BLUE, [sd * 0.74, 1.9, -1.05]);
  put(head, box(0.5, 0.12, 0.5), BLUE2, [sd * 0.74, 2.18, -1.02]);
  put(head, box(0.5, 0.34, 0.06), WHT, [sd * 0.74, 1.9, -1.41]);
  put(head, box(0.24, 0.28, 0.06), BLK, [sd * 0.64, 1.88, -1.445]);
  put(head, box(0.08, 0.08, 0.04), WHT, [sd * 0.68, 1.97, -1.48]);
  put(head, box(0.06, 0.18, 0.18), INK, [sd * 1.08, 1.85, -0.95]); // a spot on the bump
});
// LEAF CAP: a leaf (diamond slab) with a midrib + a slope tip, a curly stem, a glowing dewdrop
put(head, box(0.75, 0.1, 0.75), LEAF, [0, 1.8, -0.75], [0, Math.PI / 4, 0]);
put(head, box(0.08, 0.06, 0.95), LEAF2, [0, 1.87, -0.8]);
put(head, box(0.12, 0.3, 0.12), LEAF2, [0, 2.0, -0.4]);
put(head, box(0.3, 0.12, 0.12), LEAF2, [0.1, 2.18, -0.4]);
put(head, box(0.12, 0.18, 0.12), LEAF2, [0.22, 2.1, -0.4]);
put(head, box(0.24, 0.24, 0.24), TOX, [0, 1.98, -1.0], [Math.PI / 4, 0, Math.PI / 4]);
// LEGS: front arms + splayed hands, big folded back haunches + long flat feet, glowing toe pads
[-1, 1].forEach((sd) => {
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.95, 0.85, -0.85], { type: 'leg', phase: sd });
  put(F, box(0.38, 0.6, 0.38), BLUE, [sd * 0.95, 0.55, -0.85]);
  put(F, box(0.55, 0.12, 0.55), BLUE2, [sd * 1.0, 0.08, -1.0]);
  [-0.18, 0, 0.18].forEach((dx) => put(F, box(0.12, 0.1, 0.12), PAD, [sd * 1.0 + dx, 0.07, -1.3]));
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 1.2, 1.12, 0.75], { type: 'leg', phase: -sd });
  put(B, box(0.55, 0.75, 1.1), BLUE, [sd * 1.2, 0.65, 0.75]); // haunch
  put(B, box(0.06, 0.3, 0.3), INK, [sd * 1.49, 0.7, 0.8]);
  put(B, box(0.57, 0.14, 1.0), BLUE2, [sd * 1.2, 1.05, 0.75]);
  put(B, box(0.5, 0.15, 1.0), BLUE2, [sd * 1.3, 0.08, 0.2]); // long foot
  [-0.18, 0, 0.18].forEach((dx) => put(B, box(0.13, 0.1, 0.13), PAD, [sd * 1.3 + dx, 0.07, -0.35]));
});
// ---- ITS OWN TRICKS
act('Mega Leap', 1.6, [
  { p: 'body', k: 'lift', a: -0.2, c: 'bump', t0: 0, t1: 0.35 },
  { p: 'body', k: 'lift', a: 2.6, c: 'bump', t0: 0.3, t1: 1.5 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0.3, t1: 1.5 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.3, t1: 1.2 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.3, t1: 1.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.3, t1: 1.2 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.3, t1: 1.2 },
]);
act('Croak Puff', 1.8, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'body', k: 'lift', a: 0.12, c: 'wave', f: 4, t0: 0.2, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.08, c: 'wave', f: 4, t0: 0.2, t1: 1.6 },
]);
act('Lily Spin', 1.5, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.4 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 1.4 },
]);
act('Toxic Wiggle', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.18, c: 'wave', f: 3, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: -0.2, c: 'wave', f: 3, t0: 0, t1: 1.6 },
  { p: 'LegFN', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 3, t0: 0, t1: 1.6 },
  { p: 'LegFP', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 3, t0: 0, t1: 1.6 },
]);
// ==== MODEL END
