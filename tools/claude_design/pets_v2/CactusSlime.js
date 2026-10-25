// META {"name":"Cactus Slime","rarity":"Uncommon","egg":"Desert","anim":"Slime","accent":"#ff5ab4","bg":"#2a2416","cam":[4.5,3.4,-8],"look":[0,1.8,0]}
// ==== MODEL START
// CACTUS SLIME v3 (Uncommon) - BLOCK BUILT (BLOCK_GUIDE.md). A tall bouncy saguaro slime stacked from tapering
// blocks (wide gooey base -> body -> shoulders -> cap), ribbed with darker green slab ridges studded with little
// cream spine blocks, a lighter green belly panel, a gooey drip ring of blocks round its base, two stubby block
// cactus arms (an elbow up) that wave, a happy face (wide flat eyes, pupils tucked in, pink cheek blocks, a stepped
// smile), and a glowing pink block flower on top (with a glowing bud on one arm).
const GRN = S(0x5ec24a), GRN2 = S(0x45a03a), RIB = S(0x3a8a32), GOO = S(0x7ad85e), GOO2 = S(0x92e874), SPN = S(0xfff3c8);
const WHT = P(0xffffff), BLK = P(0x1e3a14), CHK = P(0xff8fa8), FLW = G(0xff5ab4), FLW2 = S(0xffd34d);
// BODY: stacked tapering blocks; [y, h, w, d]
const LAY = [[1.0, 1.2, 2.4, 2.3], [2.05, 1.0, 2.15, 2.05], [2.8, 0.6, 1.75, 1.65], [3.18, 0.3, 1.15, 1.05]];
// (each layer = two crossed blocks: stepped corners, like a brick build)
LAY.forEach(([y, h, w, d], i) => {
  put(root, box(w, h, d - 0.36), i === 3 ? GRN2 : GRN, [0, y, 0.1]);
  put(root, box(w - 0.36, h, d), i === 3 ? GRN2 : GRN, [0, y, 0.1]);
});
// gooey base: a wide slab + drip blocks round the edge
put(root, box(2.7, 0.42, 2.6), GOO, [0, 0.21, 0.1]);
[[-1.2, -1.0], [0.3, -1.25], [1.25, -0.6], [1.3, 0.7], [0.6, 1.3], [-0.7, 1.3], [-1.32, 0.3], [-0.6, -1.25], [1.0, -1.15]].forEach(([x, z], i) => {
  const s = i % 2 ? 0.34 : 0.44;
  put(root, box(s, 0.36, s), i % 3 ? GOO : GOO2, [x * 1.02, 0.18, 0.1 + z * 1.02]);
});
// lighter belly panel on the front
put(root, box(1.6, 0.85, 0.06), GOO2, [0, 0.95, -1.08]);
// ribs: dark vertical slabs on the sides + back of each layer, with cream spine blocks
LAY.slice(0, 3).forEach(([y, h, w, d], li) => {
  [-1, 1].forEach((sd) => {
    [-0.45, 0.25, 0.85].forEach((z) => {
      if (z * (d / 2.3) + 0.1 > d / 2 + 0.1) return;
      put(root, box(0.06, h * 0.9, 0.14), RIB, [sd * (w / 2 + 0.03), y, 0.1 + z * (d / 2.3)]);
      put(root, box(0.1, 0.06, 0.06), SPN, [sd * (w / 2 + 0.08), y + h * 0.2, 0.1 + z * (d / 2.3)]);
    });
  });
  [-0.55, 0, 0.55].forEach((x) => {
    put(root, box(0.14, h * 0.9, 0.06), RIB, [x * (w / 2.4), y, 0.1 + d / 2 + 0.03]);
    put(root, box(0.06, 0.06, 0.1), SPN, [x * (w / 2.4), y - h * 0.15 + li * 0.05, 0.1 + d / 2 + 0.08]);
  });
});
[-0.3, 0.3].forEach((x) => put(root, box(0.12, 0.05, 0.9), RIB, [x, 3.35, 0.1]));
// FACE (a joint so it can squish + look round)
const head = joint('Head', [0, 2.0, -0.9], { type: 'move', axis: [0, 1, 0], amp: 0.06, speed: 1.4 });
[-1, 1].forEach((sd) => {
  put(head, box(0.56, 0.38, 0.06), WHT, [sd * 0.46, 2.2, -0.95]);
  put(head, box(0.25, 0.3, 0.06), BLK, [sd * 0.34, 2.17, -0.98]);
  put(head, box(0.08, 0.08, 0.04), WHT, [sd * 0.39, 2.25, -1.0]);
  put(head, box(0.3, 0.14, 0.05), CHK, [sd * 0.78, 1.85, -0.95]);
  put(head, box(0.08, 0.12, 0.05), BLK, [sd * 0.2, 1.8, -0.95]); // smile corners
});
put(head, box(0.34, 0.07, 0.05), BLK, [0, 1.72, -0.95]); // smile
// ARMS: little saguaro arms that wave (an elbow up)
[-1, 1].forEach((sd) => {
  const A = joint(sd < 0 ? 'ArmN' : 'ArmP', [sd * 1.2, 1.7, 0.1], { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 2.4, phase: sd });
  put(A, box(0.8, 0.5, 0.5), GRN2, [sd * 1.4, 1.7, 0.1]);
  put(A, box(0.5, 0.9, 0.5), GRN2, [sd * 1.78, 2.15, 0.1]);
  put(A, box(0.4, 0.14, 0.4), GRN, [sd * 1.78, 2.65, 0.1]);
  put(A, box(0.06, 0.7, 0.12), RIB, [sd * 2.06, 2.15, 0.1]);
  [[1.45, 1.98, 0.1, 0.08, 0.06, 0.1], [2.1, 2.3, 0.1, 0.1, 0.06, 0.06], [1.78, 2.4, -0.17, 0.06, 0.06, 0.1]].forEach(([x, y, z, a, b, c]) => put(A, box(a, b, c), SPN, [sd * x, y, z]));
  if (sd > 0) {
    put(A, box(0.22, 0.16, 0.22), FLW, [1.78, 2.79, 0.1]); // a little glowing bud
    put(A, box(0.1, 0.1, 0.1), FLW2, [1.78, 2.9, 0.1]);
  }
});
// THE FLOWER on top (sways): a cross of petal blocks + diagonal petals, a gold heart
const flw = joint('Flower', [0, 3.5, 0.1], { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 1.8 });
put(flw, box(1.0, 0.14, 0.3), FLW, [0, 3.42, 0.1]);
put(flw, box(0.3, 0.14, 1.0), FLW, [0, 3.42, 0.1]);
put(flw, box(0.8, 0.12, 0.26), FLW, [0, 3.4, 0.1], [0, Math.PI / 4, 0]);
put(flw, box(0.8, 0.12, 0.26), FLW, [0, 3.4, 0.1], [0, -Math.PI / 4, 0]);
put(flw, box(0.32, 0.22, 0.32), FLW2, [0, 3.55, 0.1]);
// ---- ITS OWN TRICKS
act('Cactus Wave', 1.6, [
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 1.25, t0: 0, t1: 1.6 },
  { p: 'Flower', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
]);
act('Big Boing', 1.4, [
  { p: 'body', k: 'lift', a: 1.6, c: 'bump', t0: 0.1, t1: 1.1 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'bump', t0: 0.1, t1: 1.1 },
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'bump', t0: 0.1, t1: 1.1 },
  { p: 'Flower', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0.6, t1: 1.3 },
]);
act('Flower Twirl', 1.6, [
  { p: 'Flower', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.2, t1: 1.4 },
]);
act('Goo Wobble', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'wave', f: 3, t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 2.2, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.2, c: 'wave', f: 2, t0: 0, t1: 1.6 },
]);
// ==== MODEL END
