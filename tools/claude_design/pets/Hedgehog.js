// META {"name":"Hedgehog","rarity":"Uncommon","egg":"Meadow","anim":"Rat","accent":"#7dffc8","bg":"#1a2418","cam":[0,3.2,10],"look":[0,1.6,0]}
// ==== MODEL START
// HEDGEHOG: a round caramel ball of chunky spikes with glowing mint tips, a soft cream face with a big pink nose,
// shiny eyes and rosy cheeks, little paws on its belly, stubby feet, a daisy and a leaf caught in its spikes.
const FUR = S(0x9a5b2e), FUR2 = S(0x7d4622), SPK = S(0xb06a33), SPK2 = S(0x8c5126), CREAM = S(0xf6e2bf), CREAM2 = S(0xe9cc9d);
const MINT = G(0x7dffc8);
const BC = [0, 1.5, 0.15], BR = [1.45, 1.38, 1.42];
put(root, blob(BR[0], BR[1], BR[2], 2), FUR, BC);
// spikes: every direction over the back + top + sides (not the face or the belly)
sphereDirs(190).forEach((d, i) => {
  if (d[1] < -0.35) return;
  if (d[2] < -0.35 && d[1] < 0.55 && Math.abs(d[0]) < 0.8) return; // (keep the face + belly clear)
  const base = [BC[0] + d[0] * BR[0] * 0.9, BC[1] + d[1] * BR[1] * 0.9, BC[2] + d[2] * BR[2] * 0.9];
  const dir = V(d[0], d[1] + 0.12, d[2] + 0.38).normalize(); // (they sweep back, like a real hedgehog)
  const len = 0.62 + ((i * 37) % 7) * 0.03;
  spike(root, base, [dir.x, dir.y, dir.z], len, 0.25, i % 2 ? SPK : SPK2, 5);
  const tip = [base[0] + dir.x * len * 0.82, base[1] + dir.y * len * 0.82, base[2] + dir.z * len * 0.82];
  spike(root, tip, [dir.x, dir.y, dir.z], 0.24, 0.1, MINT, 5);
});
// belly + little paws
put(root, blob(0.82, 0.72, 0.42, 2), CREAM, [0, 1.0, -1.1]);
[-1, 1].forEach((sd) => put(root, blob(0.24, 0.2, 0.28, 1), CREAM2, [sd * 0.42, 0.98, -1.42], [0.3, 0, sd * 0.4]));
// FACE (nods: the face, snout, eyes and ears)
const head = joint('Head', [0, 1.5, -0.7], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 2.0 });
put(head, blob(0.9, 0.8, 0.5, 2), CREAM, [0, 1.55, -1.15]);
put(head, blob(0.38, 0.3, 0.36, 1), CREAM, [0, 1.36, -1.58]);
put(head, ball(0.17, 1), P(0xff7b8f), [0, 1.44, -1.92]);
put(head, ball(0.05, 1), P(0xffffff), [0.05, 1.52, -2.06]);
const smile = new T.TorusGeometry(0.12, 0.03, 4, 10, Math.PI);
smile.rotateZ(Math.PI);
put(head, smile, P(0x7a3a2a), [0, 1.14, -1.86]);
[-1, 1].forEach((sd) => {
  eye(head, [sd * 0.38, 1.7, -1.56], [sd * 0.3, 0.15, -1], 0.27);
  const ck = put(head, flat(0.2, 0.05, 0.15, 1), P(0xff8fa0), [sd * 0.62, 1.32, -1.5]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.6, 0, -1).normalize());
  put(head, blob(0.26, 0.24, 0.12, 1), CREAM2, [sd * 0.72, 2.18, -0.98], [0, sd * 0.4, 0]);
  put(head, blob(0.15, 0.14, 0.08, 1), P(0xffa3b4), [sd * 0.72, 2.18, -1.06], [0, sd * 0.4, 0]);
});
// a daisy and a leaf stuck in the spikes
const DZ = [0.75, 2.85, 0.25];
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  put(root, flat(0.17, 0.05, 0.08, 1), S(0xffffff), [DZ[0] + Math.cos(a) * 0.2, DZ[1], DZ[2] + Math.sin(a) * 0.2], [0, -a, 0]);
}
put(root, ball(0.1, 1), S(0xffd34d), [DZ[0], DZ[1] + 0.04, DZ[2]]);
put(root, flat(0.4, 0.06, 0.18, 1), S(0x5cc85a), [-0.85, 2.7, 0.45], [0.2, 0.6, 0.4]);
// FEET (stubby)
[[-0.6, 'F'], [0.8, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [sd * 0.62, 0.55, z], { type: 'leg', phase: sd });
    limb(L, [sd * 0.62, 0.6, z], [sd * 0.64, 0.2, z - 0.05], 0.22, 0.2, FUR2, 6);
    put(L, blob(0.27, 0.16, 0.36, 1), CREAM2, [sd * 0.64, 0.14, z - 0.12]);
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
