// META {"name":"Thunder Pup","rarity":"Common","egg":"Thunderstorm","anim":"Dog","accent":"#fff27a","bg":"#141a2c","cam":[5,3.6,-8.5],"look":[0,1.9,0.2]}
// ==== MODEL START
// THUNDER PUP v3 (Common) - BLOCK BUILT (BLOCK_GUIDE.md). A lean, zippy electric-yellow pup: chest / middle / hips
// with a charcoal ZIGZAG saddle down its back (chevron slabs) printed with little yellow bolt marks, a cream bib +
// belly, a neck; a skull with a darker brow, a cream muzzle + jaw with an excited open smile (tongue), wide flat eyes,
// tall pointy lightning-bolt ears (charcoal stepped blocks with yellow insides), a charcoal collar with a glowing bolt
// badge, charcoal socks, and its tail IS a glowing zigzag lightning bolt sticking straight up.
const YEL = S(0xffc928), YEL2 = S(0xe8a816), YEL3 = S(0xd09010), CHR = S(0x3a3a4a), CHR2 = S(0x26262f);
const CRM = S(0xfff1cf), CRM2 = S(0xf2dca8), WHT = P(0xffffff), BLK = P(0x161420), DRK = P(0x3a2a1a);
const PINK = P(0xff7a9a), MOUTH = P(0x5a1a22), BOLT = G(0xfff27a), BOLT2 = G(0xffffff);
// BODY: chest, middle, hips (a bit leaner + longer than the meadow puppy)
put(root, box(1.35, 1.2, 0.9), YEL, [0, 1.5, -0.5]);
put(root, box(1.25, 1.05, 1.05), YEL, [0, 1.47, 0.42]);
put(root, box(1.35, 1.15, 0.8), YEL, [0, 1.5, 1.25]);
put(root, box(0.95, 0.12, 2.0), CRM, [0, 0.93, 0.4]); // belly
put(root, box(0.9, 0.9, 0.1), CRM, [0, 1.4, -0.97]); // bib
// the charcoal saddle + its zigzag edge (chevron slabs down each flank)
put(root, box(1.1, 0.14, 2.2), CHR, [0, 2.1, 0.45]);
[-1, 1].forEach((sd) => {
  [-0.2, 0.45, 1.1].forEach((z) => {
    put(root, box(0.06, 0.32, 0.36), CHR, [sd * 0.66, 1.92, z - 0.15], [0.6, 0, 0]);
    put(root, box(0.06, 0.32, 0.36), CHR, [sd * 0.66, 1.92, z + 0.15], [-0.6, 0, 0]);
  });
});
// little yellow bolts printed on the saddle (two offset slabs each)
[[-0.22, -0.05], [0.22, 0.5], [0, 1.05]].forEach(([x, z]) => {
  put(root, box(0.12, 0.05, 0.22), YEL2, [x - 0.04, 2.19, z - 0.09], [0, 0.5, 0]);
  put(root, box(0.12, 0.05, 0.22), YEL2, [x + 0.04, 2.19, z + 0.09], [0, 0.5, 0]);
});
put(root, box(0.95, 0.75, 0.65), YEL, [0, 2.0, -0.82]); // neck
// COLLAR + glowing bolt badge
put(root, box(1.05, 0.22, 0.75), CHR2, [0, 1.95, -0.82]);
put(root, box(0.12, 0.2, 0.06), BOLT, [-0.03, 1.8, -1.24], [0, 0, -0.4]);
put(root, box(0.12, 0.2, 0.06), BOLT, [0.03, 1.64, -1.24], [0, 0, -0.4]);
// HEAD
const head = joint('Head', [0, 2.15, -0.9], { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 2.4 });
put(head, box(1.55, 1.2, 1.25), YEL, [0, 2.8, -1.35]);
put(head, box(1.6, 0.22, 0.35), YEL3, [0, 3.3, -1.85]); // brow
put(head, box(1.1, 0.12, 0.9), CHR, [0, 3.44, -1.2]); // charcoal cap
put(head, slope(0.3, 0.28, 0.3), YEL, [0, 2.85, -2.12]);
put(head, box(0.85, 0.4, 0.6), CRM, [0, 2.52, -2.2]); // muzzle
put(head, box(0.55, 0.3, 0.2), CRM2, [0, 2.55, -2.55]); // muzzle tip
put(head, box(0.36, 0.22, 0.16), BLK, [0, 2.68, -2.62]); // nose
put(head, box(0.72, 0.2, 0.5), CRM, [0, 2.12, -2.12]); // jaw (dropped open)
put(head, box(0.62, 0.14, 0.06), MOUTH, [0, 2.28, -2.37]); // open smile
put(head, box(0.28, 0.08, 0.3), PINK, [0, 2.25, -2.3]); // tongue
[-1, 1].forEach((sd) => {
  put(head, box(0.3, 0.35, 0.45), CRM, [sd * 0.58, 2.45, -2.05]); // cheeks
  put(head, box(0.48, 0.32, 0.06), WHT, [sd * 0.45, 3.02, -2.0]);
  put(head, box(0.22, 0.26, 0.06), BLK, [sd * 0.34, 2.99, -2.035]);
  put(head, box(0.07, 0.07, 0.04), WHT, [sd * 0.38, 3.07, -2.07]);
  // tall bolt ears: charcoal stepped blocks with a kink, yellow insides, a pointed tip
  put(head, box(0.48, 0.45, 0.3), CHR, [sd * 0.5, 3.55, -1.15]);
  put(head, box(0.36, 0.42, 0.26), CHR, [sd * 0.62, 3.95, -1.15], [0, 0, -sd * 0.35]);
  put(head, box(0.28, 0.4, 0.22), CHR, [sd * 0.6, 4.32, -1.15], [0, 0, sd * 0.3]);
  put(head, slope(0.22, 0.3, 0.2), CHR2, [sd * 0.62, 4.62, -1.15], [Math.PI / 2, 0, 0]);
  put(head, box(0.24, 0.32, 0.05), YEL2, [sd * 0.5, 3.6, -1.32]);
  put(head, box(0.18, 0.32, 0.05), YEL2, [sd * 0.62, 4.0, -1.3], [0, 0, -sd * 0.35]);
});
// LEGS (rule 8): front legs clearly inside the chest, back legs are haunches standing proud of the hips; each
// joint at the top of its top block. Yellow thighs, charcoal socks, cream paws with toe lines
[[-0.55, 'F'], [1.25, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    if (fb === 'F') {
      const x = sd * 0.35;
      const L = joint('LegF' + (sd < 0 ? 'N' : 'P'), [x, 1.25, z], { type: 'leg', phase: sd });
      put(L, box(0.44, 0.5, 0.44), YEL, [x, 1.0, z]); // outer face 0.57, chest 0.675
      put(L, box(0.4, 0.55, 0.4), CHR, [x, 0.5, z]);
      put(L, box(0.44, 0.18, 0.56), CRM, [x, 0.09, z - 0.06]);
      [-0.08, 0.08].forEach((dx) => put(L, box(0.03, 0.11, 0.04), DRK, [x + dx, 0.1, z - 0.35]));
    } else {
      const x = sd * 0.56;
      const L = joint('LegB' + (sd < 0 ? 'N' : 'P'), [x, 1.72, z], { type: 'leg', phase: sd });
      put(L, box(0.5, 0.85, 0.75), YEL, [x, 1.3, z]); // haunch: outer face 0.81, hips 0.675
      put(L, box(0.4, 0.6, 0.4), CHR, [x, 0.55, z + 0.05]);
      put(L, box(0.44, 0.18, 0.56), CRM, [x, 0.09, z - 0.01]);
      [-0.08, 0.08].forEach((dx) => put(L, box(0.03, 0.11, 0.04), DRK, [x + dx, 0.1, z - 0.3]));
    }
  });
});
// TAIL: a glowing zigzag lightning bolt sticking straight up
const tail = joint('Tail', [0, 1.9, 1.62], { type: 'move', axis: [0, 1, 0], amp: 0.5, speed: 10 });
put(tail, box(0.28, 0.3, 0.3), YEL2, [0, 1.95, 1.72]);
put(tail, box(0.3, 0.6, 0.3), BOLT, [0, 2.3, 1.78], [-0.5, 0, 0]);
put(tail, box(0.3, 0.3, 0.5), BOLT, [0, 2.55, 1.85]);
put(tail, box(0.3, 0.6, 0.3), BOLT, [0, 2.88, 1.92], [-0.5, 0, 0]);
put(tail, box(0.3, 0.3, 0.45), BOLT, [0, 3.12, 1.98]);
put(tail, slope(0.3, 0.5, 0.3), BOLT, [0, 3.45, 2.05], [Math.PI / 2, 0, 0]);
put(tail, box(0.1, 0.3, 0.1), BOLT2, [0, 2.88, 1.92], [-0.5, 0, 0]);
// ---- ITS OWN TRICKS
act('Zap Zoomies', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 1.4 },
  { p: 'body', k: 'lift', a: 0.25, c: 'wave', f: 6, t0: 0, t1: 1.4 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 10, t0: 0, t1: 1.6 },
]);
act('Static Shake', 1.2, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.2, c: 'wave', f: 9, t0: 0, t1: 1.2 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'wave', f: 9, t0: 0, t1: 1.2 },
  { p: 'Tail', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 9, t0: 0, t1: 1.2 },
]);
act('Bolt Hop', 1.4, [
  { p: 'body', k: 'lift', a: 1.5, c: 'bump', t0: 0.1, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0.1, t1: 1.0 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0.1, t1: 1.0 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0.1, t1: 1.0 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0.1, t1: 1.0 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0.1, t1: 1.0 },
]);
act('Thunder Bark', 1.3, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 1.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0.1, t1: 0.5 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0.6, t1: 1.0 },
  { p: 'body', k: 'lift', a: 0.2, c: 'bump', t0: 0.1, t1: 0.5 },
  { p: 'body', k: 'lift', a: 0.2, c: 'bump', t0: 0.6, t1: 1.0 },
]);
// ==== MODEL END
