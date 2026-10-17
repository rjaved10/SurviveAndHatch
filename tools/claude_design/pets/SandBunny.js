// META {"name":"Sand Bunny","rarity":"Common","egg":"Desert","anim":"Bunny","accent":"#ffb33a","bg":"#2a2014","cam":[0,3.0,11],"look":[0,2.3,0]}
// ==== MODEL START
// SAND BUNNY: a round sandy-gold desert bunny sitting up, with very long ears (dark sand tips, pink insides),
// two dune stripes on its forehead, a cream belly + muzzle, big shiny eyes and a twitchy pink nose, a teal desert
// scarf with a fluttering end and a little glowing amber sun gem pinned to it, big hind feet and a cotton tail.
const SAND = S(0xe6b866), SAND2 = S(0xcc9746), DUNE = S(0xa8702e), CRM = S(0xfcefd6), CRM2 = S(0xeedcb6);
const PINK = S(0xffa0b4), TEAL = S(0x2ab3a6), TEAL2 = S(0x1c8a80), SUN = G(0xffb33a);
// BODY: a round pear, sitting up
const BC = [0, 1.45, 0.3], BR = [1.15, 1.15, 1.15];
put(root, blob(BR[0], BR[1], BR[2], 2), SAND, BC);
put(root, blob(0.8, 0.85, 0.5, 1), CRM, [0, 1.35, -0.55]);
// SCARF: a band + a knot + a fluttering end, the sun gem on the knot
const sb = new T.TorusGeometry(0.72, 0.15, 5, 18);
const sm0 = put(root, sb, TEAL, [0, 2.38, -0.15]);
sm0.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, 1, -0.25).normalize());
put(root, blob(0.26, 0.22, 0.18, 1), TEAL2, [0.0, 2.2, -0.88]);
const tl = put(root, blob(0.2, 0.48, 0.08, 1), TEAL, [0.32, 1.86, -0.92], [0.2, 0, 0.5]);
put(root, ball(0.15, 1), SUN, [0, 2.22, -1.04]);
for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; spike(root, [Math.cos(a) * 0.15, 2.22 + Math.sin(a) * 0.15, -1.04], [Math.cos(a), Math.sin(a), -0.1], 0.1, 0.04, SUN, 4); }
// HEAD (nods)
const head = joint('Head', [0, 2.5, -0.1], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 2.2 });
const HC = [0, 3.15, -0.3];
put(head, blob(0.98, 0.88, 0.88, 2), SAND, HC);
[-1, 1].forEach((sd) => put(head, blob(0.42, 0.36, 0.4, 1), SAND, [sd * 0.62, 2.85, -0.62])); // chubby cheeks
// dune stripes on the forehead
[0, 1].forEach((i) => {
  const arc = new T.TorusGeometry(0.42 - i * 0.12, 0.06, 4, 10, Math.PI * 0.7);
  arc.rotateZ(Math.PI * 0.15);
  const m = put(head, arc, DUNE, [0, 3.35 + i * 0.22, -1.05 + i * 0.12]);
  m.rotation.x = -0.5;
});
put(head, blob(0.3, 0.22, 0.2, 1), CRM, [-0.15, 2.78, -1.08]);
put(head, blob(0.3, 0.22, 0.2, 1), CRM, [0.15, 2.78, -1.08]);
put(head, blob(0.13, 0.09, 0.08, 1), P(0xff6f8f), [0, 2.95, -1.2]);
put(head, box(0.12, 0.12, 0.05), P(0xffffff), [0, 2.64, -1.2]); // buck teeth
[-1, 1].forEach((sd) => {
  eye(head, [sd * 0.42, 3.25, -1.0], [sd * 0.38, 0.05, -1], 0.29, 0x5a3a1a);
  const ck = put(head, flat(0.15, 0.05, 0.11, 1), P(0xff9fb0), [sd * 0.75, 2.85, -0.9]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.6, 0, -1).normalize());
});
// EARS (long, they flop a little)
[-1, 1].forEach((sd) => {
  const e = joint(sd < 0 ? 'EarN' : 'EarP', [sd * 0.38, 3.9, -0.2], { type: 'move', axis: [0, 0, 1], amp: 0.1, speed: 2.4, phase: sd });
  const m = put(e, blob(0.3, 1.0, 0.2, 1), SAND, [sd * 0.62, 4.75, -0.15]);
  m.rotation.z = -sd * 0.28;
  const n = put(e, blob(0.18, 0.75, 0.08, 1), PINK, [sd * 0.6, 4.7, -0.32]);
  n.rotation.z = -sd * 0.28;
  const t = put(e, blob(0.24, 0.32, 0.17, 1), DUNE, [sd * 0.86, 5.6, -0.12]);
  t.rotation.z = -sd * 0.28;
});
// FRONT PAWS (little, tucked at the chest) + BIG HIND FEET
[-1, 1].forEach((sd) => {
  const F = joint('LegF' + (sd < 0 ? 'N' : 'P'), [sd * 0.45, 0.85, -0.72], { type: 'leg', phase: sd });
  limb(F, [sd * 0.45, 0.85, -0.72], [sd * 0.45, 0.3, -0.95], 0.24, 0.22, SAND2, 6);
  put(F, blob(0.26, 0.17, 0.32, 1), CRM2, [sd * 0.45, 0.17, -1.05]);
  const B = joint('LegB' + (sd < 0 ? 'N' : 'P'), [sd * 0.85, 0.9, 0.6], { type: 'leg', phase: -sd });
  put(B, blob(0.48, 0.55, 0.62, 1), SAND, [sd * 0.88, 0.85, 0.65]);
  put(B, blob(0.34, 0.2, 0.75, 1), CRM2, [sd * 0.9, 0.2, 0.1]);
});
// COTTON TAIL
const tail = joint('Tail', [0, 1.3, 1.4], { type: 'move', axis: [0, 1, 0], amp: 0.2, speed: 5 });
put(tail, ball(0.42, 1), CRM, [0, 1.3, 1.52]);
[[0.2, 0.15, 0.15], [-0.2, 0.15, 0.12], [0, -0.2, 0.15]].forEach(([x, y, z]) => put(tail, ball(0.24, 1), CRM2, [x, 1.3 + y, 1.52 + z]));
// ---- ITS OWN TRICKS
act('Binky', 1.2, [
  { p: 'body', k: 'lift', a: 1.4, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'bump', t0: 0.1, t1: 0.8 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0.1, t1: 0.8 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0.1, t1: 0.8 },
]);
act('Ear Twitch', 1.4, [
  { p: 'EarN', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'bump', t0: 0, t1: 0.4 },
  { p: 'EarP', k: 'rot', ax: [0, 0, 1], a: -0.3, c: 'bump', t0: 0.4, t1: 0.8 },
  { p: 'EarN', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'wave', f: 4, t0: 0.8, t1: 1.4 },
  { p: 'EarP', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'wave', f: 4, t0: 0.8, t1: 1.4 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 1.4, t0: 0, t1: 1.4 },
]);
act('Dune Dig', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'wave', f: 5, t0: 0.2, t1: 1.6 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'wave', f: 5, t0: 0.2, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 5, t0: 0.2, t1: 1.6 },
]);
act('Sun Stretch', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.3, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -1.2, c: 'hold', t0: 0.1, t1: 1.9 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -1.2, c: 'hold', t0: 0.1, t1: 1.9 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0.1, t1: 1.9 },
]);
// ==== MODEL END
