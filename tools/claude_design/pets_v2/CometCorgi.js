// META {"name":"Comet Corgi","rarity":"Epic","egg":"Cosmic","anim":"Dog","accent":"#ffe066","bg":"#141530","cam":[5.5,3.6,-9],"look":[0,2.0,0.3]}
// ==== MODEL START
// COMET CORGI v3 (Epic) - BLOCK BUILT (BLOCK_GUIDE.md). A chunky orange-and-cream corgi space cadet: a long low body
// (chest / middle / fluffy bottom) with a darker saddle, cream bib + belly + a cream-split bottom, short stubby legs
// with cream socks, a skull with a darker brow, a cream blaze + muzzle (two steps) + jaw, wide flat eyes with cyan
// irises, BIG slope-tipped ears with pink insides. Epic flair woven in: a grey space-suit collar with glowing lights,
// a harness band with a glowing star badge, glowing stardust diamonds on its back, glowing ear tips, and its tail
// bursts into a blazing COMET (a glowing core with yellow + cyan slope streamers trailing back).
const OR = S(0xf0892c), OR2 = S(0xd56d1b), OR3 = S(0xb85a14), CRM = S(0xfbe9d2), CRM2 = S(0xead2b2);
const SUIT = S(0x8e97b0), SUIT2 = S(0x666f8a), WHT = P(0xffffff), BLK = P(0x1d1a22), IRIS = P(0x2aa8c8), DRK = P(0x5a2a10);
const PINK = S(0xff9fb0), COMET = G(0xffe066), COMET2 = G(0x7ff3ff);
const star = (parent, p, r, rot) => { // a block star: two crossed diamonds
  put(parent, box(r, r, r * 0.3), COMET, p, [rot[0], rot[1], (rot[2] || 0) + Math.PI / 4]);
  put(parent, box(r * 0.5, r * 1.4, r * 0.32), COMET, p, rot);
  put(parent, box(r * 1.4, r * 0.5, r * 0.32), COMET, p, rot);
};
// BODY: long, low
put(root, box(1.5, 1.15, 0.9), OR, [0, 1.25, -0.75]);
put(root, box(1.4, 1.05, 1.2), OR, [0, 1.23, 0.25]);
put(root, box(1.55, 1.15, 0.9), OR, [0, 1.27, 1.2]);
put(root, box(1.2, 0.14, 2.6), OR3, [0, 1.85, 0.2]); // darker saddle
put(root, box(1.0, 0.95, 0.1), CRM, [0, 1.2, -1.23]); // bib
put(root, box(1.0, 0.14, 2.4), CRM, [0, 0.65, 0.2]); // belly
[-1, 1].forEach((sd) => put(root, box(0.55, 0.75, 0.1), CRM, [sd * 0.4, 1.1, 1.68])); // the fluffy cream bottom
put(root, box(1.0, 0.8, 0.65), OR, [0, 1.8, -1.0]); // neck
// stardust diamonds on the back
[[0.35, -0.3], [-0.3, 0.3], [0.25, 0.9], [-0.4, 1.3]].forEach(([x, z], i) => put(root, box(0.2, 0.06, 0.2), i % 2 ? COMET2 : COMET, [x, 1.95, z], [0, Math.PI / 4, 0]));
// the harness: a grey band round the middle + a badge with a glowing star
put(root, box(1.5, 1.15, 0.24), SUIT, [0, 1.25, -0.25]);
put(root, box(1.24, 0.2, 2.0), SUIT2, [0, 1.95, -0.5]); // strap along the back
put(root, box(0.6, 0.5, 0.14), SUIT2, [0, 1.3, -1.3]);
star(root, [0, 1.31, -1.4], 0.32, [0, 0, 0]);
// SPACE COLLAR: a thick ring of blocks round the neck with glowing lights + side knobs
put(root, box(1.25, 0.32, 0.95), SUIT, [0, 1.9, -1.05]);
[-1, 1].forEach((sd) => put(root, box(0.2, 0.3, 0.3), SUIT2, [sd * 0.68, 1.9, -1.05]));
[-0.35, 0, 0.35].forEach((x) => put(root, box(0.12, 0.12, 0.06), COMET2, [x, 1.9, -1.55]));
// HEAD
const head = joint('Head', [0, 2, -1.05], { type: 'move', axis: [0, 0, 1], amp: 0.1, speed: 1.6 });
put(head, box(1.6, 1.2, 1.25), OR, [0, 2.7, -1.5]);
put(head, box(1.64, 0.2, 0.32), OR3, [0, 3.2, -2.0]); // brow
put(head, box(0.28, 0.8, 0.06), CRM, [0, 2.9, -2.15]); // the blaze up the forehead
put(head, box(0.28, 0.06, 0.9), CRM, [0, 3.32, -1.6]); // ...over the crown
put(head, box(0.9, 0.42, 0.55), CRM, [0, 2.37, -2.3]); // muzzle
put(head, box(0.6, 0.34, 0.3), CRM, [0, 2.37, -2.68]); // muzzle tip
put(head, box(0.32, 0.22, 0.14), BLK, [0, 2.51, -2.84]); // nose
put(head, box(0.75, 0.2, 0.5), CRM2, [0, 2.07, -2.25]); // jaw
put(head, box(0.6, 0.04, 0.05), DRK, [0, 2.19, -2.52]); // mouth line
[-1, 1].forEach((sd) => {
  put(head, box(0.32, 0.45, 0.6), CRM, [sd * 0.75, 2.3, -1.8]); // cream cheeks
  // wide flat eyes, cyan iris
  put(head, box(0.5, 0.32, 0.06), WHT, [sd * 0.44, 2.87, -2.15]);
  put(head, box(0.26, 0.28, 0.06), IRIS, [sd * 0.37, 2.85, -2.185]);
  put(head, box(0.12, 0.2, 0.05), BLK, [sd * 0.35, 2.85, -2.22]);
  put(head, box(0.06, 0.06, 0.04), WHT, [sd * 0.4, 2.93, -2.245]);
  put(head, box(0.16, 0.08, 0.05), CRM, [sd * 0.42, 3.15, -2.18]); // cream eyebrow spots
  // BIG corgi ears: a block + a slope tip, pink inside, glowing tips
  put(head, box(0.62, 0.55, 0.32), OR, [sd * 0.55, 3.5, -1.3], [0, 0, -sd * 0.15]);
  put(head, slope(0.5, 0.3, 0.7), OR, [sd * 0.62, 4.1, -1.3], [Math.PI / 2, 0, -sd * 0.15]);
  put(head, box(0.34, 0.65, 0.05), PINK, [sd * 0.57, 3.6, -1.48], [0, 0, -sd * 0.15]);
  put(head, box(0.16, 0.2, 0.16), COMET, [sd * 0.69, 4.37, -1.4], [0, 0, -sd * 0.15]);
});
// LEGS: short stubby, cream socks
[[-0.75, 'F'], [1.2, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.4; // (legs 0.12+ inside the body's sides - BLOCK_GUIDE rule 8)
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 0.78, z], { type: 'leg', phase: sd });
    put(L, box(fb === 'F' ? 0.44 : 0.5, 0.35, fb === 'F' ? 0.5 : 0.6), OR, [x, 0.6, z]);
    put(L, box(0.46, 0.3, 0.46), CRM, [x, 0.28, z]);
    put(L, box(0.52, 0.16, 0.6), CRM2, [x, 0.08, z - 0.06]);
    [-0.09, 0.09].forEach((dx) => put(L, box(0.03, 0.1, 0.04), DRK, [x + dx, 0.09, z - 0.37]));
  });
});
// TAIL: a fluffy stub that bursts into a blazing comet
const tail = joint('Tail', [0, 1.65, 1.6], { type: 'move', axis: [0, 1, 0], amp: 0.45, speed: 6.5 });
put(tail, box(0.5, 0.5, 0.5), OR, [0, 1.8, 1.8], [-0.5, 0, 0]);
put(tail, box(0.42, 0.4, 0.3), CRM, [0, 2.05, 2.05]);
const CO = [0, 2.3, 2.3];
put(tail, box(0.6, 0.6, 0.6), COMET, CO, [Math.PI / 4, 0, Math.PI / 4]);
// streamers: slopes trailing back (tall at the core, thin at the end)
[[0, 0.15, 1.6, 0.5, COMET], [0.35, -0.05, 1.2, 0.36, COMET2], [-0.35, -0.05, 1.2, 0.36, COMET2], [0, 0.55, 1.1, 0.34, COMET2], [0.3, 0.4, 0.9, 0.28, COMET], [-0.3, 0.4, 0.9, 0.28, COMET]].forEach(([x, y, len, w, mat]) => {
  put(tail, slope(w, w, len), mat, [CO[0] + x, CO[1] + y, CO[2] + len / 2 + 0.1], [0, Math.PI, 0]);
});
star(tail, [0.45, 2.7, 3.1], 0.28, [0, 0, 0]);
star(tail, [-0.45, 2.7, 3.1], 0.28, [0, 0, 0]);
// ---- ITS OWN TRICKS
act('Zoomies', 2.4, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 1.7, t0: 0, t1: 2.4 },
  { p: 'body', k: 'lift', a: 0.35, c: 'wave', f: 5, t0: 0, t1: 2.3 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 1.7, t0: 0, t1: 2.4 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'wave', f: 5, t0: 0, t1: 2.3 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'wave', f: 5, t0: 0, t1: 2.3 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'wave', f: 5, t0: 0, t1: 2.3 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'wave', f: 5, t0: 0, t1: 2.3 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 8, t0: 0, t1: 2.4 },
]);
act('Comet Hop', 1.8, [
  { p: 'body', k: 'lift', a: 2.0, c: 'bump', t0: 0.15, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -Math.PI * 2, c: 'ramp', t0: 0.3, t1: 1.45 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'hold', t0: 0.2, t1: 1.6 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'hold', t0: 0.2, t1: 1.6 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'hold', t0: 0.2, t1: 1.6 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'hold', t0: 0.2, t1: 1.6 },
]);
act('Play Bow', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: -0.25, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'hold', t0: 0.3, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.7, c: 'wave', f: 9, t0: 0, t1: 2.0 },
]);
act('Moon Howl', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 6, t0: 0.5, t1: 1.9 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 3, t0: 0, t1: 2.2 },
]);
// ==== MODEL END
