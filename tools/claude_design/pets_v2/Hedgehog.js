// META {"name":"Hedgehog","rarity":"Uncommon","egg":"Meadow","anim":"Rat","accent":"#7dffc8","bg":"#1a2418","cam":[4.5,3.4,-8],"look":[0,1.4,0]}
// ==== MODEL START
// HEDGEHOG v3 (Uncommon) - BLOCK BUILT (BLOCK_GUIDE.md). A chunky caramel body (octagon of layered blocks) covered in
// rows of sawtooth slope quills (two shades) with glowing mint tips, a cream face mask with a stepped snout and a big
// pink nose, wide flat eyes, rosy cheeks, round-ish block ears, little cream paws on the belly, stubby feet, a daisy
// and a leaf caught in its quills.
const FUR = S(0x9a5b2e), FUR2 = S(0x7d4622), SPK = S(0xb06a33), SPK2 = S(0x8c5126), CREAM = S(0xf6e2bf), CREAM2 = S(0xe9cc9d);
const WHT = P(0xffffff), BLK = P(0x1a100a), NOSE = P(0xff7b8f), PINK = P(0xff8fa0), DRK = P(0x7a3a2a), MINT = G(0x7dffc8);
const BY = 1.45, BZ = 0.25;
// BODY: an octagon cross-section from two crossed blocks, a smaller rear cap
put(root, box(2.6, 1.4, 2.4), FUR, [0, BY, BZ]);
put(root, box(2.0, 2.0, 2.4), FUR, [0, BY, BZ]);
put(root, box(1.8, 1.5, 0.4), FUR2, [0, BY, BZ + 1.3]);
// QUILLS: rows of slopes (tall end toward the back = swept back) all round the top + sides, mint tips
[-0.6, 0.0, 0.6, 1.2, 1.65].forEach((z, row) => {
  const st = row % 2 ? 0 : 15;
  for (let deg = -105 + st; deg <= 105 - st + 0.1; deg += 30) {
    const f = deg * Math.PI / 180, sn = Math.abs(Math.sin(f)), cs = Math.abs(Math.cos(f));
    const s = Math.min(sn > 1e-3 ? 1.3 / sn : 99, cs > 1e-3 ? 1.0 / cs : 99, 2.0 / (sn + cs)) - 0.08;
    const k = row === 4 ? 0.62 : 1;
    if (row === 4 && Math.abs(deg) > 80) continue;
    const px = -Math.sin(f) * s * k, py = BY + Math.cos(f) * s * k;
    const h = 0.78, ln = 0.68;
    put(root, slope(0.36, h, ln), (row + Math.round(deg / 30)) % 2 ? SPK : SPK2, [px, py, z], [0, 0, f]);
    // the tip: the top of the tall back edge (local [0, h/2, ln/2])
    put(root, box(0.26, 0.2, 0.2), MINT, [px - Math.sin(f) * (h / 2 - 0.06), py + Math.cos(f) * (h / 2 - 0.06), z + ln / 2 - 0.08], [0, 0, f]);
  }
});
// belly + little paws
put(root, box(1.4, 0.5, 0.1), CREAM, [0, 0.78, -0.98]);
[-1, 1].forEach((sd) => put(root, box(0.3, 0.22, 0.28), CREAM2, [sd * 0.42, 0.9, -1.1]));
// FACE (nods): cream mask, brown brow, stepped snout, big pink nose
const head = joint('Head', [0, 1.5, -0.7], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 2.0 });
put(head, box(1.8, 1.1, 0.5), CREAM, [0, 1.55, -1.1]);
put(head, box(1.9, 0.26, 0.45), FUR2, [0, 2.16, -1.1]); // brow
put(head, box(0.8, 0.5, 0.45), CREAM, [0, 1.35, -1.55]);
put(head, box(0.5, 0.38, 0.25), CREAM2, [0, 1.38, -1.88]);
put(head, box(0.36, 0.28, 0.16), NOSE, [0, 1.48, -2.04]);
put(head, box(0.07, 0.07, 0.04), WHT, [0.07, 1.56, -2.13]);
put(head, box(0.4, 0.04, 0.05), DRK, [0, 1.17, -1.8]);
[-1, 1].forEach((sd) => {
  put(head, box(0.48, 0.32, 0.06), WHT, [sd * 0.44, 1.8, -1.38]);
  put(head, box(0.22, 0.26, 0.06), BLK, [sd * 0.34, 1.78, -1.415]);
  put(head, box(0.07, 0.07, 0.04), WHT, [sd * 0.38, 1.84, -1.45]);
  put(head, box(0.24, 0.12, 0.05), PINK, [sd * 0.68, 1.36, -1.37]);
  // ears
  put(head, box(0.38, 0.34, 0.2), CREAM2, [sd * 0.75, 2.36, -1.05]);
  put(head, box(0.22, 0.2, 0.06), PINK, [sd * 0.75, 2.36, -1.17]);
});
// a daisy and a leaf caught in the quills
const DZ = [0.65, 2.95, 0.35];
[0, Math.PI / 4, Math.PI / 2, Math.PI * 0.75].forEach((a) => put(root, box(0.56, 0.06, 0.15), S(0xffffff), DZ, [0, a, 0]));
put(root, box(0.2, 0.12, 0.2), S(0xffd34d), [DZ[0], DZ[1] + 0.05, DZ[2]]);
put(root, box(0.5, 0.07, 0.22), S(0x5cc85a), [-0.75, 2.85, 0.6], [0.2, 0.6, 0.3]);
// FEET (stubby)
[[-0.45, 'F'], [0.95, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [sd * 0.66, 0.57, z], { type: 'leg', phase: sd });
    put(L, box(0.42, 0.42, 0.42), FUR2, [sd * 0.66, 0.36, z]);
    put(L, box(0.48, 0.16, 0.56), CREAM2, [sd * 0.66, 0.08, z - 0.06]);
  });
});
// ---- ITS OWN TRICKS
act('Curl Roll', 2.4, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -Math.PI * 2, c: 'ramp', t0: 0.35, t1: 2.05 },
  { p: 'body', k: 'lift', a: 0.55, c: 'bump', t0: 0.25, t1: 2.15 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'hold', t0: 0.1, t1: 2.3 },
]);
act('Sniff Sniff', 1.8, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.1, c: 'wave', f: 5, t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'hold', t0: 0, t1: 0.9 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: -0.4, c: 'hold', t0: 0.9, t1: 1.8 },
]);
act('Happy Hop', 1.3, [
  { p: 'body', k: 'lift', a: 0.75, c: 'bump', t0: 0, t1: 0.62 },
  { p: 'body', k: 'lift', a: 0.75, c: 'bump', t0: 0.66, t1: 1.28 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 1.5, t0: 0, t1: 1.3 },
]);
// ==== MODEL END
