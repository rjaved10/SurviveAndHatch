// META {"name":"Tumble Armadillo","rarity":"Rare","egg":"Desert","anim":"Bear","accent":"#ffb347","bg":"#2a2016","cam":[5.5,3.6,-8.5],"look":[0,1.8,0.3]}
// ==== MODEL START
// TUMBLE ARMADILLO v3 (Rare) - BLOCK BUILT (BLOCK_GUIDE.md). A round sandy armadillo: a domed shell made of
// alternating sandy / rust bands (each band a wide low block + a narrower top step so the dome reads round, a skirt
// rim along the bottom), a soft mauve underbody, a mauve skull with a long stepped pink snout, wide flat eyes, big
// tall ears lined with orange, stubby legs with cream claws and a banded stepping tail. Rare flair: glowing amber
// studs down its spine + tail tip, and yellow desert flowers with glowing hearts on its head and shell.
const SAND = S(0xf2a446), SAND2 = S(0xc0662a), SAND3 = S(0xd9853a), MAUVE = S(0xc4705c), MAUVE2 = S(0x96503f);
const CREAM = S(0xf7d9a8), PINK = S(0xe8907e), PINK2 = S(0xd0705e), CLAW = S(0xf4ead2), PETAL = S(0xffd24a), PETAL2 = S(0xffbe2e);
const WHT = P(0xffffff), BLK = P(0x1a1010), DRK = P(0x5a2a20), NOSE = P(0x6a3030), AMBER = G(0xffa53d), FCORE = G(0xfff27a);
const flower = (parent, p, s) => { // 4 petal blocks round a glowing heart, lying on top of a surface
  put(parent, box(0.26 * s, 0.12 * s, 0.26 * s), FCORE, [p[0], p[1] + 0.05 * s, p[2]]);
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => {
    put(parent, box(0.24 * s, 0.08 * s, 0.24 * s), (a + b) > 0 ? PETAL : PETAL2, [p[0] + a * 0.21 * s, p[1], p[2] + b * 0.21 * s], [0, Math.PI / 4, 0]);
  });
};
// UNDERBODY: mauve belly block under the shell
put(root, box(1.7, 0.7, 2.6), MAUVE, [0, 1.15, 0.35]);
put(root, box(1.4, 0.12, 2.2), CREAM, [0, 0.78, 0.35]);
// SHELL: bands along the body, alternating colours, each a wide low block + a narrower top step
const bands = [[-0.75, 0.42, SAND], [-0.33, 0.42, SAND2], [0.09, 0.42, SAND], [0.51, 0.42, SAND2], [0.93, 0.42, SAND], [1.35, 0.42, SAND2]];
bands.forEach(([z, d, M], i) => {
  const k = (i === 0 || i === bands.length - 1) ? 0.85 : 1;
  put(root, box(2.3 * k, 1.0 * k, d), M, [0, 1.75, z]);
  put(root, box(1.85 * k, 0.45, d), M, [0, 2.4 - (1 - k) * 0.7, z]);
  put(root, box(1.2 * k, 0.3, d), M, [0, 2.75 - (1 - k) * 0.8, z]);
});
// a darker skirt rim along the bottom of the shell + front / back caps
[-1, 1].forEach((sd) => put(root, box(0.22, 0.45, 2.75), SAND3, [sd * 1.15, 1.1, 0.3])); // low skirt hides the hips
put(root, box(1.8, 1.0, 0.25), SAND3, [0, 1.75, 1.65]);
put(root, box(1.2, 0.4, 0.2), SAND3, [0, 2.4, 1.6]);
// glowing amber studs down the spine
[-0.75, -0.33, 0.09, 0.51, 0.93, 1.35].forEach((z, i) => put(root, box(0.2, 0.12, 0.2), AMBER, [0, (i === 0 || i === 5) ? 2.62 : 2.92, z], [0, Math.PI / 4, 0]));
// a flower on the shell
flower(root, [0.5, 2.94, 0.3], 1);
// HEAD
const head = joint('Head', [0, 2.2, -1.25], { type: 'move', axis: [1, 0, 0], amp: 0.07, speed: 1.8 });
put(head, box(1.3, 1.1, 1.0), MAUVE, [0, 2.15, -1.4]); // skull
put(head, box(1.34, 0.18, 0.5), MAUVE2, [0, 2.7, -1.6]); // darker brow cap
put(head, box(0.8, 0.12, 0.4), SAND2, [0, 2.75, -1.25]); // little head plate
put(head, box(0.75, 0.55, 0.45), PINK, [0, 1.95, -2.05]); // snout (stepping down + narrower)
put(head, box(0.55, 0.42, 0.45), PINK, [0, 1.88, -2.45]);
put(head, box(0.42, 0.32, 0.18), PINK2, [0, 1.85, -2.75]);
put(head, box(0.3, 0.18, 0.06), NOSE, [0, 1.92, -2.86]);
put(head, box(0.42, 0.04, 0.05), DRK, [0, 1.73, -2.85]); // mouth line
put(head, box(0.9, 0.3, 0.5), CREAM, [0, 1.65, -1.85]); // pale chin
[-1, 1].forEach((sd) => {
  put(head, box(0.48, 0.32, 0.06), WHT, [sd * 0.36, 2.38, -1.93]);
  put(head, box(0.22, 0.26, 0.06), BLK, [sd * 0.27, 2.37, -1.965]);
  put(head, box(0.07, 0.07, 0.04), WHT, [sd * 0.31, 2.43, -2.0]);
  put(head, box(0.28, 0.2, 0.06), PINK, [sd * 0.5, 2.05, -1.93]); // cheeks
});
flower(head, [-0.3, 2.84, -1.3], 0.7);
// EARS (twitch): tall stepped, orange lining
[-1, 1].forEach((sd) => {
  const e = joint(sd < 0 ? 'EarN' : 'EarP', [sd * 0.62, 3.15, -1.75], { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 2.6, phase: sd });
  put(e, box(0.42, 0.5, 0.18), MAUVE, [sd * 0.55, 2.95, -1.55], [0, 0, -sd * 0.2]);
  put(e, box(0.36, 0.45, 0.16), MAUVE, [sd * 0.66, 3.4, -1.55], [0, 0, -sd * 0.3]);
  put(e, slope(0.28, 0.2, 0.16), MAUVE, [sd * 0.74, 3.72, -1.55], [Math.PI / 2, 0, -sd * 0.3]);
  put(e, box(0.24, 0.6, 0.05), SAND, [sd * 0.62, 3.25, -1.66], [0, 0, -sd * 0.25]);
});
// LEGS: stubby, mauve, cream claws
[[-0.6, 'F'], [1.15, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.7;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 1.3, z], { type: 'leg', phase: sd });
    put(L, box(0.45, 0.6, 0.6), MAUVE, [x, 1.0, z]);
    put(L, box(0.4, 0.55, 0.46), MAUVE2, [x, 0.45, z]);
    put(L, box(0.52, 0.18, 0.6), MAUVE, [x, 0.09, z - 0.06]);
    [-0.15, 0, 0.15].forEach((dx) => put(L, slope(0.1, 0.12, 0.22), CLAW, [x + dx, 0.08, z - 0.45]));
  });
});
// TAIL: banded blocks stepping down to the floor, glowing tip
const tail = joint('Tail', [0, 1.4, 1.9], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 2.4 });
[[1.35, 1.95, 0.5], [1.1, 2.35, 0.42], [0.85, 2.7, 0.34], [0.6, 3.0, 0.26]].forEach(([y, z, s], i) => {
  put(tail, box(s, s, 0.45), i % 2 ? SAND2 : SAND, [0, y, z], [0.5, 0, 0]);
});
put(tail, box(0.16, 0.16, 0.2), AMBER, [0, 0.45, 3.2], [0.5, 0, 0]);
// ---- ITS OWN TRICKS
act('Tumble Roll', 2.4, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -Math.PI * 4, c: 'ramp', t0: 0.3, t1: 2.1 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0.25, t1: 2.15 },
]);
act('Ear Twitch', 1.6, [
  { p: 'EarN', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'wave', f: 4, t0: 0, t1: 0.8 },
  { p: 'EarP', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'wave', f: 4, t0: 0.8, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.2, c: 'hold', t0: 0, t1: 0.8 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: -0.2, c: 'hold', t0: 0.8, t1: 1.6 },
]);
act('Dig Dig', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'wave', f: 5, t0: 0.2, t1: 1.8 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'wave', f: 5, t0: 0.2, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 4, t0: 0.2, t1: 1.9 },
]);
act('Happy Hop', 1.3, [
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 0.62 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0.66, t1: 1.28 },
  { p: 'EarN', k: 'rot', ax: [0, 0, 1], a: -0.3, c: 'wave', f: 1.5, t0: 0, t1: 1.3 },
  { p: 'EarP', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'wave', f: 1.5, t0: 0, t1: 1.3 },
]);
// ==== MODEL END
