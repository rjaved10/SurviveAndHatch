// META {"name":"Kitty","rarity":"Uncommon","egg":"Meadow","anim":"Cat","accent":"#ffe34d","bg":"#1c2418","cam":[5,3.4,-8.5],"look":[0,1.9,0.2]}
// ==== MODEL START
// KITTY v3 (Uncommon) - BLOCK BUILT (BLOCK_GUIDE.md). A sleek peach-orange tabby: chest / middle / hips with dark
// tabby stripe slabs over the back + sides, a cream bib + belly, a neck; a wide skull with forehead stripe bars,
// fluffy cheek blocks, a small cream two-lobe muzzle, pink nose, a "w" mouth of slabs and whisker slabs, wide flat
// green eyes with slit pupils; pointy stepped ears (slope tips) with pink insides, a pink daisy behind one ear, a pink
// collar with a GLOWING gold bell, slim legs with cream paws and a long striped tail curling up high, cream tip.
const OR = S(0xf3a15a), OR2 = S(0xd9803c), STR = S(0xbd5e22), CRM = S(0xfcebd6), CRM2 = S(0xf0d5b4);
const PINK = S(0xff8fb8), PINK2 = S(0xe86a9a), YEL = S(0xffd34d);
const WHT = P(0xffffff), BLK = P(0x14100c), GRN = P(0x3f8a3a), DRK = P(0x5a2a22), NOSE = P(0xff6f9a), BELL = G(0xffe34d);
// BODY
put(root, box(1.25, 1.05, 0.85), OR, [0, 1.5, -0.55]);
put(root, box(1.15, 0.95, 1.1), OR, [0, 1.45, 0.4]);
put(root, box(1.25, 1.05, 0.8), OR, [0, 1.5, 1.25]);
put(root, box(0.9, 0.85, 0.1), CRM, [0, 1.45, -1.0]); // bib
put(root, box(0.85, 0.12, 2.1), CRM, [0, 0.93, 0.35]); // belly
// tabby stripes: across the back and down the sides
[-0.5, 0.15, 0.7, 1.3].forEach((z) => {
  put(root, box(1.0, 0.08, 0.2), STR, [0, 2.05, z]);
  [-1, 1].forEach((sd) => put(root, box(0.08, 0.5, 0.18), STR, [sd * 0.64, 1.75, z], [0, 0, sd * 0.15]));
});
put(root, box(0.95, 0.8, 0.65), OR, [0, 2.0, -0.85]); // neck
// COLLAR + glowing bell
put(root, box(1.05, 0.2, 0.75), PINK, [0, 2.0, -0.85]);
put(root, box(0.28, 0.28, 0.28), BELL, [0, 1.78, -1.28], [0, Math.PI / 4, 0]);
put(root, box(0.2, 0.04, 0.05), DRK, [0, 1.74, -1.44]);
// HEAD (tilts)
const head = joint('Head', [0, 2.2, -0.9], { type: 'move', axis: [0, 0, 1], amp: 0.09, speed: 1.4 });
put(head, box(1.65, 1.2, 1.2), OR, [0, 2.85, -1.3]);
put(head, box(1.5, 0.2, 1.0), OR2, [0, 3.5, -1.25]); // darker crown
[-0.26, 0, 0.26].forEach((x, i) => put(head, box(0.1, i === 1 ? 0.4 : 0.3, 0.06), STR, [x, 3.28 - (i === 1 ? 0 : 0.04), -1.92])); // forehead bars
put(head, box(0.42, 0.3, 0.3), CRM, [-0.18, 2.5, -2.0]); // muzzle lobes
put(head, box(0.42, 0.3, 0.3), CRM, [0.18, 2.5, -2.0]);
put(head, box(0.5, 0.18, 0.25), CRM2, [0, 2.3, -1.95]); // chin
put(head, box(0.24, 0.14, 0.1), NOSE, [0, 2.66, -2.16]);
put(head, box(0.04, 0.12, 0.04), DRK, [0, 2.54, -2.17]);
[-1, 1].forEach((sd) => {
  put(head, box(0.18, 0.04, 0.04), DRK, [sd * 0.1, 2.47, -2.17], [0, 0, sd * 0.35]); // w mouth
  [0.06, -0.06].forEach((dy) => put(head, box(0.55, 0.03, 0.03), DRK, [sd * 0.62, 2.55 + dy, -1.95], [0, sd * 0.25, sd * dy * 2])); // whiskers
  put(head, box(0.35, 0.5, 0.65), OR, [sd * 0.82, 2.55, -1.35]); // fluffy cheeks
  put(head, box(0.2, 0.3, 0.5), CRM2, [sd * 0.98, 2.45, -1.35]);
  // wide flat eyes, green iris + slit pupil in the inner corner
  put(head, box(0.5, 0.32, 0.06), WHT, [sd * 0.42, 2.95, -1.93]);
  put(head, box(0.26, 0.28, 0.06), GRN, [sd * 0.33, 2.93, -1.965]);
  put(head, box(0.07, 0.24, 0.05), BLK, [sd * 0.32, 2.93, -2.0]);
  put(head, box(0.06, 0.06, 0.04), WHT, [sd * 0.38, 3.0, -2.02]);
  // pointy stepped ears, pink insides, slope tips
  put(head, box(0.55, 0.35, 0.35), OR, [sd * 0.5, 3.6, -1.2]);
  put(head, box(0.4, 0.3, 0.3), OR, [sd * 0.53, 3.9, -1.2]);
  put(head, slope(0.3, 0.3, 0.3), OR2, [sd * 0.55, 4.18, -1.2], [Math.PI / 2, 0, 0]);
  put(head, box(0.28, 0.45, 0.05), PINK, [sd * 0.5, 3.75, -1.39]);
});
// a pink daisy behind its left ear
const DZ = [0.92, 3.62, -0.98];
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2;
  put(head, box(0.1, 0.16, 0.06), k % 2 ? PINK2 : PINK, [DZ[0] + 0.03, DZ[1] + Math.sin(a) * 0.16, DZ[2] + Math.cos(a) * 0.16], [a, 0, 0]);
}
put(head, box(0.1, 0.12, 0.12), YEL, [DZ[0] + 0.07, DZ[1], DZ[2]]);
// LEGS: slim, shin + cream paw with toe lines
[[-0.55, 'F'], [1.25, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    // legs vs body (BLOCK_GUIDE rule 8): front legs 0.1 inside the chest, back legs proud haunches
    const x = sd * (fb === 'F' ? 0.32 : 0.5);
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, fb === 'F' ? 1.2 : 1.42, z], { type: 'leg', phase: sd });
    if (fb === 'F') put(L, box(0.4, 0.5, 0.42), OR, [x, 0.95, z]);
    else put(L, box(0.5, 0.75, 0.6), OR, [x, 1.05, z]);
    put(L, box(0.36, 0.55, 0.36), OR2, [x, 0.45, z]);
    put(L, box(0.44, 0.18, 0.52), CRM2, [x, 0.09, z - 0.06]);
    [-0.08, 0.08].forEach((dx) => put(L, box(0.03, 0.12, 0.04), DRK, [x + dx, 0.1, z - 0.33]));
  });
});
// TAIL (sways): a long block chain curling up high, stripes, cream tip
const tail = joint('Tail', [0, 1.8, 1.6], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.2 });
// (a block stretched from point a to point b, a little longer so the links overlap like bricks)
const bar = (parent, a, b, w, h, mat, ext) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, h, d.length() + (ext ?? 0.12)), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
};
const TP = [[0, 1.85, 1.55], [0, 2.1, 1.95], [0, 2.55, 2.2], [0, 3.05, 2.25], [0, 3.5, 2.1], [0, 3.8, 1.8]];
for (let i = 0; i < TP.length - 1; i++) {
  bar(tail, TP[i], TP[i + 1], 0.32 - i * 0.012, 0.32 - i * 0.012, OR, 0.2);
  if (i % 2 === 1) bar(tail, TP[i], TP[i + 1], 0.36, 0.36, STR, -0.32);
}
put(tail, box(0.38, 0.38, 0.38), CRM, [0, 3.9, 1.65], [0.6, 0, 0]);
// ---- ITS OWN TRICKS
act('Big Stretch', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.75, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.75, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0.2, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 2.2 },
]);
act('Paw Swat', 1.4, [
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -1.1, c: 'bump', t0: 0, t1: 0.45 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -1.1, c: 'bump', t0: 0.5, t1: 0.95 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -1.1, c: 'bump', t0: 0.9, t1: 1.4 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'hold', t0: 0, t1: 1.4 },
]);
act('Pounce', 1.5, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 6, t0: 0, t1: 0.6 },
  { p: 'body', k: 'lift', a: 1.3, c: 'bump', t0: 0.6, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.6, t1: 1.3 },
]);
act('Happy Purr', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.04, c: 'wave', f: 9, t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 1.5, t0: 0, t1: 1.8 },
]);
// ==== MODEL END
