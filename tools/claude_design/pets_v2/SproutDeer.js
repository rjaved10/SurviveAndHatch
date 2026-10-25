// META {"name":"Sprout Deer","rarity":"Epic","egg":"Meadow","anim":"Unicorn","accent":"#8dff6a","bg":"#142218","cam":[6.5,5.2,-12],"look":[0,3.7,0]}
// ==== MODEL START
// SPROUT DEER v3 (Epic) - BLOCK BUILT (BLOCK_GUIDE.md). A slender spotted fawn in spring green: chest / middle / hips
// with a darker saddle sprinkled with white spots, a cream belly + bib, a long stepped neck with a cream throat; a
// skull with a darker brow, a tapering cream muzzle (slope roof + two steps), wide flat eyes with glowing green irises,
// pink-lined side ears. Antlers of living wood built from stepping blocks, sprouting leaf slabs and pink cross-shaped
// blossoms with glowing hearts. Epic glow woven in: a glowing vine zig-zagging down its spine, a glowing leafy mane,
// a glowing sprout on its crown and glowing hooves. A little tail with a sprout on top.
const GRN = S(0x7cc45e), GRN2 = S(0x5fa847), GRN3 = S(0x4f8a3a), CRM = S(0xf2efd8), SPOT = S(0xffffff);
const WOOD = S(0x8a5a35), WOOD2 = S(0x6e4527), LEAF = S(0x6fd35b), LEAF2 = S(0x4fb544), PINK = S(0xffb6d0);
const WHT = P(0xffffff), BLK = P(0x2a1d1f), MTH = P(0x3a2a20), PNK = P(0xffb3c3);
const HOOF = G(0x8dff6a), VN = G(0x9dff6e), BUD = G(0xfff27a);
// BODY
put(root, box(1.4, 1.3, 1.0), GRN, [0, 3.05, -0.9]);
put(root, box(1.3, 1.15, 1.2), GRN, [0, 3.0, 0.2]);
put(root, box(1.4, 1.25, 0.9), GRN, [0, 3.05, 1.2]);
put(root, box(1.1, 0.14, 2.9), GRN3, [0, 3.63, 0.15]); // darker saddle
put(root, box(1.0, 0.12, 2.6), CRM, [0, 2.42, 0.15]); // belly
put(root, box(1.0, 0.9, 0.1), CRM, [0, 2.95, -1.43]); // bib
// white spots on the back + flanks
[[0.3, -0.6], [-0.3, -0.2], [0.32, 0.4], [-0.3, 0.85], [0.25, 1.3]].forEach(([x, z]) => put(root, box(0.2, 0.05, 0.2), SPOT, [x, 3.72, z]));
[-1, 1].forEach((sd) => {
  [[0.68, 3.2, 0.0], [0.68, 2.95, 0.45], [0.73, 3.25, 1.05], [0.73, 3.25, -1.05]].forEach(([x, y, z]) => put(root, box(0.05, 0.18, 0.18), SPOT, [sd * x, y, z]));
});
// glowing vine zig-zagging down the spine
for (let i = 0; i < 6; i++) put(root, box(0.1, 0.06, 0.48), VN, [i % 2 ? 0.12 : -0.12, 3.73, -1.05 + i * 0.45], [0, i % 2 ? 0.5 : -0.5, 0]);
// NECK: two blocks stepping up and forward, a cream throat, a glowing leafy mane
put(root, box(0.85, 0.85, 0.75), GRN, [0, 3.85, -1.25], [-0.35, 0, 0]);
put(root, box(0.72, 0.85, 0.62), GRN, [0, 4.45, -1.55], [-0.35, 0, 0]);
put(root, box(0.44, 0.75, 0.12), CRM, [0, 3.75, -1.65], [-0.35, 0, 0]);
put(root, box(0.4, 0.7, 0.12), CRM, [0, 4.35, -1.88], [-0.35, 0, 0]);
[0, 1, 2].forEach((k) => put(root, box(0.3, 0.07, 0.16), VN, [k % 2 ? 0.1 : -0.1, 4.75 - k * 0.38, -1.25 + k * 0.17], [0.3, 0, k % 2 ? -0.5 : 0.5]));
// HEAD (nods, with its antlers + ears)
const head = joint('Head', [0, 4.75, -1.8], { type: 'move', axis: [1, 0, 0], amp: 0.09, speed: 1.6 });
put(head, box(1.38, 1.12, 1.2), GRN, [0, 5.2, -1.95]);
put(head, box(1.43, 0.2, 0.3), GRN3, [0, 5.66, -2.45]); // brow
put(head, slope(0.55, 0.26, 0.45), GRN, [0, 5.28, -2.68]); // muzzle roof
put(head, box(0.72, 0.45, 0.55), CRM, [0, 4.92, -2.7]); // muzzle
put(head, box(0.5, 0.36, 0.3), CRM, [0, 4.94, -3.05]); // muzzle tip
put(head, box(0.3, 0.18, 0.1), BLK, [0, 5.04, -3.22]); // nose
put(head, box(0.56, 0.16, 0.5), CRM, [0, 4.66, -2.72]); // jaw
put(head, box(0.34, 0.04, 0.05), MTH, [0, 4.78, -3.215]); // mouth line
[-1, 1].forEach((sd) => {
  put(head, box(0.3, 0.42, 0.5), CRM, [sd * 0.62, 4.86, -2.35]); // cheeks
  // wide flat eyes, glowing green iris tucked in
  put(head, box(0.5, 0.32, 0.06), WHT, [sd * 0.4, 5.3, -2.58]);
  put(head, box(0.22, 0.26, 0.06), VN, [sd * 0.33, 5.28, -2.615]);
  put(head, box(0.11, 0.17, 0.05), BLK, [sd * 0.31, 5.28, -2.65]);
  put(head, box(0.05, 0.05, 0.04), WHT, [sd * 0.37, 5.35, -2.67]);
  // ears sticking out sideways, pink inside
  put(head, box(0.5, 0.3, 0.16), GRN2, [sd * 0.9, 5.52, -1.75], [0, 0, sd * 0.3]);
  put(head, box(0.3, 0.22, 0.12), GRN2, [sd * 1.22, 5.64, -1.75], [0, 0, sd * 0.3]);
  put(head, box(0.5, 0.15, 0.04), PNK, [sd * 1.0, 5.56, -1.85], [0, 0, sd * 0.3]);
  // ANTLERS: stepping wood blocks up and out, a forward tine and an outward tine
  put(head, box(0.24, 0.42, 0.24), WOOD, [sd * 0.35, 5.85, -1.85]);
  put(head, box(0.21, 0.48, 0.21), WOOD, [sd * 0.48, 6.18, -1.8], [0, 0, -sd * 0.3]);
  put(head, box(0.19, 0.48, 0.19), WOOD, [sd * 0.68, 6.58, -1.68], [0.2, 0, -sd * 0.45]);
  put(head, box(0.16, 0.48, 0.16), WOOD2, [sd * 0.92, 6.95, -1.5], [0.3, 0, -sd * 0.5]);
  put(head, box(0.14, 0.52, 0.14), WOOD2, [sd * 0.58, 6.9, -1.98], [-0.6, 0, -sd * 0.1]); // forward tine
  put(head, box(0.5, 0.13, 0.13), WOOD2, [sd * 1.2, 7.08, -1.45], [0, 0, sd * 0.45]); // outward tine
  put(head, box(0.42, 0.12, 0.12), WOOD2, [sd * 0.82, 6.2, -1.78], [0, 0, sd * 0.5]); // low tine
  // leaves (slabs) + blossoms (pink cross with a glowing heart)
  const leaf = (p, r, m) => put(head, box(0.36, 0.06, 0.18), m, p, r);
  leaf([sd * 1.06, 7.3, -1.42], [0.3, sd * 0.4, sd * 0.6], LEAF);
  leaf([sd * 0.55, 7.2, -2.15], [0.4, -sd * 0.6, -sd * 0.4], LEAF2);
  leaf([sd * 1.5, 7.3, -1.45], [0.2, sd * 0.2, sd * 0.3], LEAF2);
  leaf([sd * 1.08, 6.38, -1.72], [0.3, sd * 0.9, sd * 0.5], LEAF);
  leaf([sd * 0.42, 6.15, -2.0], [0.5, -sd * 0.4, -sd * 0.6], LEAF);
  const bloom = (p, s) => {
    put(head, box(0.3 * s, 0.1, 0.1 * s), PINK, p);
    put(head, box(0.1 * s, 0.1, 0.3 * s), PINK, p);
    put(head, box(0.12 * s, 0.14, 0.12 * s), BUD, [p[0], p[1] + 0.04, p[2]]);
  };
  bloom([sd * 0.7, 6.88, -1.66], 1.1);
  bloom([sd * 1.3, 7.2, -1.42], 0.9);
  bloom([sd * 0.6, 7.2, -2.08], 0.85);
});
// glowing sprout on its crown
put(head, box(0.07, 0.36, 0.07), VN, [0, 5.9, -1.9]);
put(head, box(0.22, 0.05, 0.12), VN, [0.12, 6.06, -1.9], [0, 0, 0.5]);
put(head, box(0.22, 0.05, 0.12), VN, [-0.12, 6.12, -1.9], [0, 0, -0.5]);
// LEGS: thigh, long shin, cannon, cream sock band, glowing hooves
[[-1.0, 'F'], [1.25, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * (fb === 'F' ? 0.35 : 0.5); // front legs 0.1 inside the chest, back haunches proud of the hips
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, fb === 'F' ? 2.77 : 2.97, z], { type: 'leg', phase: sd });
    if (fb === 'F') {
      put(L, box(0.52, 0.75, 0.56), GRN, [x, 2.4, z]);
      put(L, box(0.36, 1.0, 0.36), GRN2, [x, 1.5, z]);
      put(L, box(0.32, 0.8, 0.32), GRN2, [x, 0.6, z - 0.02]);
    } else {
      put(L, box(0.56, 0.95, 0.75), GRN, [x, 2.5, z]);
      put(L, box(0.38, 0.9, 0.38), GRN2, [x, 1.55, z + 0.15]);
      put(L, box(0.32, 0.8, 0.32), GRN2, [x, 0.6, z + 0.08]);
    }
    const zz = fb === 'F' ? z - 0.02 : z + 0.08;
    put(L, box(0.36, 0.12, 0.36), CRM, [x, 0.32, zz]);
    put(L, box(0.38, 0.26, 0.44), HOOF, [x, 0.13, zz - 0.03]);
  });
});
// TAIL (flicks) with a little sprout
const tail = joint('Tail', [0, 3.45, 1.62], { type: 'move', axis: [0, 1, 0], amp: 0.35, speed: 5.0 });
put(tail, box(0.34, 0.45, 0.28), GRN, [0, 3.58, 1.78], [0.5, 0, 0]);
put(tail, box(0.24, 0.32, 0.06), CRM, [0, 3.5, 1.95], [0.5, 0, 0]);
put(tail, box(0.06, 0.32, 0.06), LEAF2, [0, 3.95, 1.86]);
put(tail, box(0.2, 0.05, 0.1), LEAF, [0.1, 4.08, 1.86], [0, 0, 0.5]);
put(tail, box(0.2, 0.05, 0.1), LEAF, [-0.1, 4.12, 1.86], [0, 0, -0.5]);
// ---- ITS OWN TRICKS
act('Rear Up', 2.3, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0.05, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0.05, t1: 2.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'wave', f: 2.2, t0: 0.3, t1: 2.0 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'wave', f: 2.2, t0: 0.3, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0.2, t1: 2.1 },
]);
act('Bloom Shake', 1.8, [
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'wave', f: 3, t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 6, t0: 0, t1: 1.8 },
]);
act('Prance', 1.7, [
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0, t1: 0.82 },
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0.86, t1: 1.68 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'wave', f: 1.2, t0: 0, t1: 1.7 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0.05, t1: 0.8 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0.9, t1: 1.65 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0.05, t1: 0.8 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0.9, t1: 1.65 },
]);
act('Graze', 2.6, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.75, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.08, c: 'wave', f: 3, t0: 0.6, t1: 2.1 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 4, t0: 0.5, t1: 2.4 },
]);
// ==== MODEL END
