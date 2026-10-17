// META {"name":"Static Kitty","rarity":"Uncommon","egg":"Thunderstorm","anim":"Cat","accent":"#fff04a","bg":"#121428","cam":[0,3.2,11.5],"look":[0,2.2,0]}
// ==== MODEL START
// STATIC KITTY: a violet kitten whose fur is standing on end with static: its back and cheeks are puffed into
// chunky spiky tufts (a few tips crackle with glowing yellow), a lilac face, big startled golden eyes and a little
// "o" mouth, tufted ears, a zig-zag puffed-up tail ending in a glowing spark, and a zig-zag tuft on its head.
const VI = S(0x7a5ae0), VI2 = S(0x5e40c0), VI3 = S(0x9a7cf0), LIL = S(0xd9ccff), LIL2 = S(0xbfaef2);
const ZAP = G(0xfff04a);
// BODY: short, arched, puffed
const BC = [0, 1.75, 0.3], BR = [0.95, 0.88, 1.3];
put(root, blob(BR[0], BR[1], BR[2], 2), VI, BC);
put(root, blob(0.62, 0.62, 0.42, 1), LIL, [0, 1.7, -0.86]);
put(root, blob(0.58, 0.36, 0.95, 1), LIL, [0, 1.15, 0.3]);
// the static fur: chunky tufts all over the back + sides, sticking straight out (a few glowing tips)
sphereDirs(70).forEach((d, i) => {
  if (d[1] < -0.15) return;
  if (d[2] < -0.55) return; // (the chest stays smooth)
  const base = [BC[0] + d[0] * BR[0] * 0.9, BC[1] + d[1] * BR[1] * 0.9, BC[2] + d[2] * BR[2] * 0.9];
  const n = V(d[0] / BR[0], d[1] / BR[1], d[2] / BR[2]).normalize();
  const len = 0.5 + ((i * 29) % 5) * 0.05;
  spike(root, base, [n.x, n.y + 0.15, n.z], len, 0.22, i % 2 ? VI : VI3, 5);
  if (i % 9 === 0) spike(root, [base[0] + n.x * len * 0.8, base[1] + (n.y + 0.15) * len * 0.8, base[2] + n.z * len * 0.8], [n.x, n.y + 0.15, n.z], 0.16, 0.07, ZAP, 4);
});
// HEAD (tilts)
const head = joint('Head', [0, 2.45, -1.0], { type: 'move', axis: [0, 0, 1], amp: 0.1, speed: 2.0 });
const HC = [0, 3.15, -1.25];
put(head, blob(1.0, 0.88, 0.88, 2), VI, HC);
// puffed cheek tufts (spiky, sideways)
[-1, 1].forEach((sd) => {
  [[0.1, 0.0], [-0.15, 0.25], [-0.3, -0.25]].forEach(([dy, dz]) => spike(head, [sd * 0.8, 2.9 + dy, -1.5 + dz], [sd, -0.2 + dy, -0.2], 0.45, 0.2, VI3, 5));
});
// zig-zag tuft on the crown
spike(head, [0, 3.85, -1.3], [0.3, 1, 0.1], 0.45, 0.2, VI3, 5);
spike(head, [0.1, 4.2, -1.25], [-0.5, 1, 0.1], 0.38, 0.14, VI3, 5);
spike(head, [-0.08, 4.5, -1.22], [0.4, 1, 0.1], 0.3, 0.09, ZAP, 4);
// face: lilac muzzle, nose, "o" mouth, whiskers sticking out stiff
put(head, blob(0.5, 0.32, 0.32, 1), LIL, [0, 2.8, -1.98]);
put(head, blob(0.12, 0.09, 0.08, 1), P(0xff6fb0), [0, 2.98, -2.27]);
put(head, new T.TorusGeometry(0.07, 0.03, 4, 10), P(0x3a1a4a), [0, 2.7, -2.27], [0.2, 0, 0]);
[-1, 1].forEach((sd) => {
  [-0.04, 0.08].forEach((dy) => limb(head, [sd * 0.42, 2.85 + dy, -2.15], [sd * 1.1, 2.95 + dy * 3, -2.0], 0.018, 0.012, P(0x3a1a4a), 4));
  eye(head, [sd * 0.4, 3.3, -2.0], [sd * 0.35, 0.08, -1], 0.33, 0xc89a10);
  const ck = put(head, flat(0.15, 0.05, 0.11, 1), P(0xff9fd8), [sd * 0.68, 2.9, -1.85]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.6, 0, -1).normalize());
  // tall ears with lilac insides and a spiky tuft on the tip
  const eb = [sd * 0.55, 3.75, -1.15], ed = V(sd * 0.5, 1, 0.05).normalize();
  spike(head, eb, [ed.x, ed.y, ed.z], 0.85, 0.38, VI, 4);
  spike(head, [eb[0], eb[1] + 0.02, eb[2] - 0.12], [ed.x, ed.y, ed.z], 0.62, 0.22, LIL2, 4);
  spike(head, [eb[0] + ed.x * 0.75, eb[1] + ed.y * 0.75, eb[2]], [ed.x * 1.6, ed.y, 0], 0.32, 0.08, VI3, 4);
});
// LEGS: slim, lilac paws, braced wide (startled stance)
[[-0.7, 'F'], [1.2, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.55;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 1.3, z], { type: 'leg', phase: sd });
    limb(L, [x, 1.45, z], [sd * 0.68, 0.38, z], 0.34, 0.29, VI2, 7);
    put(L, blob(0.31, 0.2, 0.38, 1), LIL2, [sd * 0.68, 0.2, z - 0.1]);
  });
});
// TAIL (twitchy): puffed zig-zag, ending in a glowing spark
const tail = joint('Tail', [0, 2.1, 1.55], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 5 });
const tp = [[0, 2.1, 1.55], [0, 2.7, 2.15], [0, 3.1, 1.85], [0, 3.7, 2.35], [0, 4.1, 2.05]];
chain(tail, tp, 0.3, 0.24, VI, 6);
[1, 2, 3].forEach((i) => [-1, 1].forEach((sd) => spike(tail, tp[i], [sd, 0.3, 0.2], 0.4, 0.16, VI3, 4)));
put(tail, ball(0.3, 1), ZAP, tp[4]);
[[1, 0.6, 0], [-1, 0.6, 0], [0, 1, 0.3], [0, 0.4, 1]].forEach((d) => spike(tail, tp[4], d, 0.36, 0.08, ZAP, 4));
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
