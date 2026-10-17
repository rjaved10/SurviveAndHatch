// META {"name":"Bunny","rarity":"Rare","egg":"Meadow","anim":"Bunny","accent":"#ffd84a","bg":"#18241a","cam":[0,3.6,12],"look":[0,2.4,0]}
// ==== MODEL START
// BUNNY (Rare, Meadow): the classic meadow bunny - a round honey-tan bunny sitting up tall, with long upright
// ears (pink insides), a cream muzzle + belly, big shiny eyes, rosy cheeks, two little buck teeth, big hind feet
// and a cotton-ball tail. Theme: a DAISY CROWN round its head. Glows: the daisies' golden centres and a lucky
// four-leaf clover charm hanging from a ribbon collar.
const FUR = S(0xd9954f), FUR2 = S(0xb8743a), CRM = S(0xfbe6c8), CRM2 = S(0xecd0a6), PINK = P(0xff9fb4);
const VINE = S(0x4f9a3a), RIB = S(0xe8506a), RIB2 = S(0xc23a54), PETAL = S(0xfff8ee);
const GOLD = G(0xffd84a), CLOVER = G(0x7dff6a);
// BODY: a pear sitting up, cream belly
const BC = [0, 1.55, 0.35], BR = [1.2, 1.25, 1.3];
put(root, blob(BR[0], BR[1], BR[2], 2), FUR, BC);
put(root, blob(0.82, 0.95, 0.5, 2), CRM, [0, 1.45, -0.6]);
put(root, blob(0.92, 0.55, 0.9, 1), FUR, [0, 2.45, -0.25]); // the chest/neck under the head
// TAIL: a cotton ball
const tail = joint('Tail', [0, 1.4, 1.55], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 4 });
put(tail, ball(0.45, 1), CRM, [0, 1.45, 1.75]);
[[0.25, 0.2, 1.9], [-0.25, 0.25, 1.88], [0, 0.45, 1.85], [0, 0.05, 2.0]].forEach(([x, y, z]) => put(tail, ball(0.24, 1), CRM2, [x, 1.25 + y, z]));
// HIND LEGS: big haunches + long flat feet
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 0.9, 1.1, 0.75], { type: 'leg', phase: sd });
  put(L, blob(0.55, 0.62, 0.7, 1), FUR, [sd * 0.98, 0.85, 0.7]);
  put(L, blob(0.36, 0.2, 0.82, 1), FUR2, [sd * 1.0, 0.2, 0.15]);
  put(L, blob(0.3, 0.12, 0.3, 1), CRM2, [sd * 1.0, 0.14, -0.55]);
  [-1, 0, 1].forEach((t) => put(L, ball(0.08, 1), PINK, [sd * 1.0 + t * 0.14, 0.1, -0.84]));
});
// FRONT PAWS: little arms resting on the ground in front of the belly
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.55, 1.35, -0.75], { type: 'leg', phase: -sd });
  limb(L, [sd * 0.55, 1.35, -0.75], [sd * 0.6, 0.3, -1.0], 0.33, 0.28, FUR, 7);
  put(L, ball(0.3, 1), FUR, [sd * 0.6, 0.32, -1.02]);
  put(L, blob(0.32, 0.18, 0.38, 1), CRM2, [sd * 0.6, 0.17, -1.15]);
  [-1, 0, 1].forEach((t) => put(L, ball(0.07, 1), PINK, [sd * 0.6 + t * 0.13, 0.1, -1.5]));
});
// COLLAR: a pink ribbon with a glowing four-leaf clover charm
const col = new T.TorusGeometry(0.82, 0.11, 5, 18);
const cm = put(root, col, RIB, [0, 2.42, -0.35]);
cm.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, 1, -0.35).normalize());
[-1, 1].forEach((sd) => put(root, blob(0.22, 0.14, 0.08, 1), RIB2, [sd * 0.2, 2.2, -1.17], [0, 0, sd * 0.5])); // bow loops
const CL = [0, 1.92, -1.2];
limb(root, [0, 2.2, -1.15], CL, 0.03, 0.03, RIB2, 4);
[[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(([dx, dy]) => {
  const m = put(root, blob(0.13, 0.13, 0.05, 1), CLOVER, [CL[0] + dx * 0.12, CL[1] + dy * 0.12, CL[2] - 0.05]);
  m.rotation.z = Math.atan2(dy, dx);
});
// HEAD (tilts)
const head = joint('Head', [0, 2.55, -0.45], { type: 'move', axis: [0, 0, 1], amp: 0.08, speed: 1.8 });
const HC = [0, 3.35, -0.65];
put(head, blob(1.26, 1.08, 1.05, 2), FUR, HC);
put(head, blob(0.58, 0.42, 0.4, 2), CRM, [0, 3.0, -1.47]); // muzzle
[-1, 1].forEach((sd) => put(head, blob(0.32, 0.28, 0.26, 1), CRM, [sd * 0.24, 2.98, -1.69]));
put(head, blob(0.15, 0.11, 0.08, 1), P(0xff6f8f), [0, 3.2, -1.85]);
put(head, ball(0.04, 1), P(0xffffff), [0.05, 3.25, -1.92]);
[-1, 1].forEach((sd) => put(head, box(0.12, 0.17, 0.06), P(0xffffff), [sd * 0.07, 2.74, -1.85])); // buck teeth
const smile = new T.TorusGeometry(0.1, 0.025, 4, 8, Math.PI);
smile.rotateZ(Math.PI);
[-1, 1].forEach((sd) => put(head, smile, P(0x7a3a2a), [sd * 0.1, 2.95, -1.89]));
[-1, 1].forEach((sd) => {
  eye(head, [sd * 0.5, 3.52, -1.56], [sd * 0.38, 0.08, -1], 0.33, 0x3a2414);
  const ck = put(head, flat(0.19, 0.05, 0.14, 1), P(0xff8fa6), [sd * 0.8, 3.08, -1.38]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.7, -0.1, -0.7).normalize());
  // whiskers
  [0.06, -0.06].forEach((dy) => limb(head, [sd * 0.45, 3.0 + dy, -1.6], [sd * 1.1, 3.05 + dy * 3, -1.45], 0.018, 0.012, P(0x8a5a3a), 4));
});
// EARS: tall, upright, a gentle outward lean, pink insides (they twitch)
[-1, 1].forEach((sd) => {
  const e = joint(sd < 0 ? 'EarN' : 'EarP', [sd * 0.42, 4.15, -0.55], { type: 'move', axis: [1, 0, 0], amp: 0.1, speed: 2.6, phase: sd });
  put(e, blob(0.34, 1.12, 0.2, 1), FUR, [sd * 0.62, 5.15, -0.5], [0, 0, -sd * 0.18]);
  put(e, blob(0.2, 0.86, 0.08, 1), P(0xffa8bc), [sd * 0.6, 5.1, -0.66], [0, 0, -sd * 0.18]);
  });
// DAISY CROWN: a green vine ring round the head, daisies with glowing golden centres
const CR = [0, 4.08, -0.68];
const vine = new T.TorusGeometry(1, 0.07, 4, 22);
vine.rotateX(Math.PI / 2);
vine.scale(0.92, 1, 0.8);
put(head, vine, VINE, CR, [-0.08, 0, 0]);
[-90, -45, -135, 0, 180, 60, 120].forEach((deg, i) => {
  const a = deg * Math.PI / 180;
  const n = V(Math.cos(a), 0.45, Math.sin(a)).normalize();
  const c = V(CR[0] + Math.cos(a) * 0.94, CR[1] + 0.06 + (Math.sin(a) < 0 ? 0.04 : 0), CR[2] + Math.sin(a) * 0.82);
  const u = V(0, 1, 0).cross(n).normalize(), v = n.clone().cross(u).normalize();
  const r = i === 0 ? 0.22 : 0.16;
  for (let k = 0; k < 7; k++) {
    const t = (k / 7) * Math.PI * 2;
    const p = c.clone().add(u.clone().multiplyScalar(Math.cos(t) * r)).add(v.clone().multiplyScalar(Math.sin(t) * r));
    const m = put(head, flat(r * 0.62, r * 0.28, r * 0.25, 1), PETAL, [p.x, p.y, p.z]);
    m.quaternion.setFromUnitVectors(V(1, 0, 0), p.clone().sub(c).normalize());
  }
  put(head, ball(r * 0.55, 1), GOLD, [c.x + n.x * 0.04, c.y + n.y * 0.04, c.z + n.z * 0.04]);
  if (i % 2) put(head, flat(0.2, 0.04, 0.09, 1), VINE, [c.x - n.x * 0.02, c.y - 0.12, c.z + 0.15], [0, a, 0.3]); // a leaf
});
// ---- ITS OWN TRICKS
act('Binky', 1.4, [
  { p: 'body', k: 'lift', a: 1.5, c: 'bump', t0: 0, t1: 1.1 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 1, t0: 0.1, t1: 1.1 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'bump', t0: 0.2, t1: 1.0 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'bump', t0: 0.15, t1: 0.9 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'bump', t0: 0.15, t1: 0.9 },
  { p: 'EarN', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0.1, t1: 1.2 },
  { p: 'EarP', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0.1, t1: 1.2 },
]);
act('Flower Sniff', 2.0, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.05, c: 'wave', f: 7, t0: 0.3, t1: 1.7 },
  { p: 'EarN', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'hold', t0: 0.2, t1: 1.8 },
  { p: 'EarP', k: 'rot', ax: [0, 0, 1], a: -0.3, c: 'hold', t0: 0.2, t1: 1.8 },
]);
act('Foot Thump', 1.6, [
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'wave', f: 3, t0: 0, t1: 1.4 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'wave', f: 3, t0: 0, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'hold', t0: 0, t1: 1.5 },
  { p: 'EarN', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'wave', f: 6, t0: 0, t1: 1.4 },
  { p: 'EarP', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'wave', f: 6, t0: 0, t1: 1.4 },
]);
act('Ear Flop', 1.8, [
  { p: 'EarN', k: 'rot', ax: [0, 0, 1], a: 1.0, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'EarP', k: 'rot', ax: [0, 0, 1], a: -1.0, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 1.5, t0: 0.2, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 4, t0: 0, t1: 1.8 },
]);
// ==== MODEL END
