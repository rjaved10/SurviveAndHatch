// META {"name":"Static Kitty","rarity":"Uncommon","egg":"Thunderstorm","anim":"Cat","accent":"#fff04a","bg":"#121428","cam":[5,3.4,-8],"look":[0,2.0,0]}
// ==== MODEL START
// STATIC KITTY v3 (Uncommon) - BLOCK BUILT (BLOCK_GUIDE.md). A violet kitten whose fur stands on end with static:
// chest / middle / hips with a darker saddle, a lilac bib + belly, rows of slope-block fur tufts sticking up along its
// back and out of its cheeks, a lilac muzzle, wide flat golden eyes (pupil tucked in), a little "o" mouth, tall
// slope ears with lilac insides, a zig-zag crown tuft, a zig-zag block tail ending in a glowing spark (its one glow).
const VI = S(0x7a5ae0), VI2 = S(0x5e40c0), VI3 = S(0x9a7cf0), LIL = S(0xd9ccff), LIL2 = S(0xbfaef2);
const WHT = P(0xffffff), BLK = P(0x1a1024), GOLD = P(0xe0aa18), DRK = P(0x3a1a4a), PINK = P(0xff6fb0);
const ZAP = G(0xfff04a);
// BODY
put(root, box(1.25, 1.05, 0.8), VI, [0, 1.45, -0.4]);
put(root, box(1.15, 0.95, 0.9), VI, [0, 1.45, 0.4]);
put(root, box(1.25, 1.05, 0.7), VI, [0, 1.5, 1.1]);
put(root, box(1.0, 0.14, 2.1), VI2, [0, 2.02, 0.35]); // darker saddle
put(root, box(0.85, 0.85, 0.1), LIL, [0, 1.4, -0.84]); // bib
put(root, box(0.85, 0.12, 1.7), LIL, [0, 0.9, 0.35]); // belly
put(root, box(0.85, 0.7, 0.6), VI, [0, 1.95, -0.65]); // neck
// static fur: slope tufts standing up along the back, alternating shades, leaning back
[-0.3, 0.2, 0.7, 1.15].forEach((z, i) => {
  [-0.32, 0, 0.32].forEach((x, j) => {
    put(root, slope(0.26, 0.5 - Math.abs(x) * 0.4, 0.3), (i + j) % 2 ? VI3 : VI, [x, 2.28 - Math.abs(x) * 0.15, z], [0, 0, x * 0.8]);
  });
});
// side tufts sticking out of the flanks + darker zig-zag static stripes
[-1, 1].forEach((sd) => {
  [0.0, 0.7].forEach((z) => put(root, slope(0.3, 0.3, 0.35), VI3, [sd * 0.72, 1.75, z], [0, sd * Math.PI / 2, 0]));
  [-0.2, 0.5, 1.15].forEach((z) => {
    put(root, box(0.06, 0.3, 0.12), VI2, [sd * 0.66, 1.5, z], [0.5, 0, 0]);
    put(root, box(0.06, 0.3, 0.12), VI2, [sd * 0.66, 1.25, z + 0.06], [-0.5, 0, 0]);
  });
});
// HEAD
const head = joint('Head', [0, 2.15, -0.75], { type: 'move', axis: [0, 0, 1], amp: 0.1, speed: 2.0 });
put(head, box(1.5, 1.15, 1.15), VI, [0, 2.8, -1.15]);
put(head, box(1.54, 0.2, 0.3), VI2, [0, 3.3, -1.6]); // brow
put(head, box(1.3, 0.16, 0.9), VI2, [0, 3.42, -1.1]); // crown cap
put(head, box(0.7, 0.36, 0.3), LIL, [0, 2.45, -1.82]); // muzzle
put(head, box(0.5, 0.18, 0.3), LIL, [0, 2.2, -1.78]); // chin
put(head, box(0.2, 0.14, 0.08), PINK, [0, 2.6, -2.0]); // nose
put(head, box(0.14, 0.14, 0.05), DRK, [0, 2.36, -1.98]); // "o" mouth
put(head, box(0.06, 0.06, 0.04), PINK, [0, 2.36, -2.01]);
[-1, 1].forEach((sd) => {
  // wide flat startled eyes, golden iris + pupil tucked in, a shine
  put(head, box(0.5, 0.36, 0.06), WHT, [sd * 0.4, 2.92, -1.75]);
  put(head, box(0.26, 0.3, 0.06), GOLD, [sd * 0.33, 2.9, -1.785]);
  put(head, box(0.1, 0.24, 0.05), BLK, [sd * 0.31, 2.9, -1.82]);
  put(head, box(0.06, 0.06, 0.04), WHT, [sd * 0.37, 2.98, -1.85]);
  // stiff whiskers
  [2.42, 2.52].forEach((y) => put(head, box(0.5, 0.03, 0.03), DRK, [sd * 0.6, y, -1.85], [0, 0, sd * (y - 2.47) * 3]));
  // puffed cheek tufts: slopes pointing out sideways
  put(head, slope(0.3, 0.32, 0.42), VI3, [sd * 0.88, 2.55, -1.3], [0, sd * Math.PI / 2, 0]);
  put(head, slope(0.26, 0.26, 0.34), VI, [sd * 0.86, 2.85, -1.05], [0, sd * Math.PI / 2, 0]);
  // tall ears: a block + a slope tip, lilac inside, a little tuft
  put(head, box(0.45, 0.35, 0.3), VI, [sd * 0.5, 3.55, -0.95]);
  put(head, slope(0.45, 0.3, 0.55), VI, [sd * 0.5, 3.98, -0.95], [Math.PI / 2, 0, 0]);
  put(head, box(0.24, 0.42, 0.05), LIL2, [sd * 0.5, 3.6, -1.12]);
  put(head, box(0.1, 0.18, 0.1), VI3, [sd * 0.5, 4.25, -0.95]);
});
// zig-zag crown tuft
put(head, box(0.22, 0.3, 0.22), VI3, [0, 3.62, -1.2], [0, 0, 0.3]);
put(head, box(0.18, 0.28, 0.18), VI3, [0.06, 3.86, -1.2], [0, 0, -0.4]);
put(head, box(0.12, 0.2, 0.12), ZAP, [0, 4.06, -1.2], [0, 0, 0.4]);
// LEGS: slim, lilac paws
[[-0.45, 'F'], [1.1, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    // (legs stand PROUD of the body as their own shoulder / haunch blocks, pivoting from the top - BLOCK_GUIDE rule 8)
    const x = sd * (fb === 'F' ? 0.48 : 0.5);
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, fb === 'F' ? 1.18 : 1.33, z], { type: 'leg', phase: sd });
    if (fb === 'F') put(L, box(0.42, 0.45, 0.42), VI, [x, 0.95, z]);
    else put(L, box(0.5, 0.65, 0.58), VI, [x, 1.0, z]);
    put(L, box(0.36, 0.55, 0.36), VI2, [x, 0.45, z]);
    put(L, box(0.42, 0.18, 0.5), LIL2, [x, 0.09, z - 0.05]);
    [-0.07, 0.07].forEach((dx) => put(L, box(0.03, 0.1, 0.04), DRK, [x + dx, 0.1, z - 0.31]));
  });
});
// TAIL: zig-zag blocks, puffed, ending in a glowing spark
const tail = joint('Tail', [0, 1.75, 1.4], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 5 });
put(tail, box(0.3, 0.3, 0.6), VI, [0, 1.95, 1.65], [-0.7, 0, 0]);
put(tail, box(0.34, 0.5, 0.34), VI3, [0, 2.4, 1.85], [0, 0, 0.5]);
put(tail, box(0.32, 0.5, 0.32), VI, [0, 2.8, 1.85], [0, 0, -0.5]);
put(tail, box(0.3, 0.45, 0.3), VI3, [0, 3.2, 1.85], [0, 0, 0.5]);
put(tail, box(0.3, 0.3, 0.3), ZAP, [0, 3.55, 1.85], [Math.PI / 4, 0, Math.PI / 4]);
[-1, 1].forEach((sd) => put(tail, slope(0.08, 0.08, 0.3), ZAP, [sd * 0.25, 3.6, 1.85], [0, sd * Math.PI / 2, sd * 0.4]));
// ---- ITS OWN TRICKS
act('Static Puff', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0, t1: 0.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 12, t0: 0.3, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 1.6 },
]);
act('Zap Hiss', 1.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 1.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0.1, t1: 1.3 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 8, t0: 0.3, t1: 1.2 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 6, t0: 0, t1: 1.4 },
]);
act('Spark Pounce', 1.5, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 0.55 },
  { p: 'body', k: 'lift', a: 1.4, c: 'bump', t0: 0.55, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.55, t1: 1.3 },
]);
act('Fur Shake', 1.2, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 8, t0: 0, t1: 1.2 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: -0.3, c: 'wave', f: 8, t0: 0, t1: 1.2 },
]);
// ==== MODEL END
