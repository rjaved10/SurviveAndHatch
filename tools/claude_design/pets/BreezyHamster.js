// META {"name":"Breezy Hamster","rarity":"Uncommon","egg":"Storm","anim":"Rat","accent":"#5fd8ff","bg":"#141c2a","cam":[0,3.4,11],"look":[0,1.8,0]}
// ==== MODEL START
// BREEZY HAMSTER: a chubby honey-orange hamster with a cream belly and face, HUGE stuffed cheek pouches, two little
// buck teeth, big shiny eyes and rosy cheeks, tiny paws hugging a sunflower seed. The fur on its back puffs up into
// a soft blue-grey RAIN CLOUD (fluffy puffs with a darker storm underside) that bobs as it breathes, a cloudy
// forelock curl on its head, and its one glowing accent: tiny cyan raindrops dripping off the cloud's edge.
const FUR = S(0xf09a3e), FUR2 = S(0xd47a26), CRM = S(0xffe4b4), CRM2 = S(0xf2cf96), PINK = P(0xff9fb2);
const CLD = S(0xc3d0e8), CLD2 = S(0xa7b7d6), CLD3 = S(0x7f90b4), SEED = S(0x3a3340), SEED2 = S(0xe9e1cc);
const DROP = G(0x5fd8ff);
// a glowing raindrop hanging at p (round bottom, pointed top)
const drop = (parent, p, r) => {
  put(parent, ball(r, 1), DROP, p);
  put(parent, cone(r * 0.78, r * 1.5, 6), DROP, [p[0], p[1] + r * 0.95, p[2]]);
};
// ---- BODY: a round pear of a hamster, wide at the bottom
const BC = [0, 1.45, 0.25], BR = [1.55, 1.3, 1.65];
put(root, blob(BR[0], BR[1], BR[2], 2), FUR, BC);
put(root, blob(1.05, 0.95, 0.6, 2), CRM, [0, 1.2, -1.02]); // cream belly
put(root, blob(1.2, 0.5, 1.3, 1), CRM2, [0, 0.62, 0.25]); // underside
// tiny tail nub
put(root, ball(0.22, 1), FUR2, [0, 1.15, 1.9]);
// ---- THE RAIN CLOUD (its puffed-up back fur), bobbing as it breathes
const CC = [0, 2.55, 0.55];
const cloud = joint('Cloud', [0, 2.2, 0.5], { type: 'move', axis: [1, 0, 0], amp: 0.04, speed: 1.6 });
[[0, 0.35, 0.05, 0.85], [-0.75, 0.05, -0.1, 0.62], [0.75, 0.05, -0.1, 0.62], [-0.55, 0.1, 0.7, 0.6], [0.55, 0.1, 0.7, 0.6],
 [0, 0.12, -0.6, 0.62], [0, 0.0, 1.05, 0.55], [-1.05, -0.35, 0.35, 0.48], [1.05, -0.35, 0.35, 0.48],
 [-0.35, 0.62, -0.25, 0.5], [0.4, 0.58, 0.4, 0.48]].forEach(([x, y, z, r], i) => {
  put(cloud, blob(r, r * 0.86, r, 1), i % 3 === 2 ? CLD2 : CLD, [CC[0] + x, CC[1] + y, CC[2] + z]);
});
// darker storm underside peeking out round the cloud's rim
[[-1.5, -0.6, 0.0], [1.5, -0.6, 0.0], [-1.3, -0.55, 0.85], [1.3, -0.55, 0.85], [0, -0.45, 1.45], [-1.35, -0.45, -0.75], [1.35, -0.45, -0.75]].forEach(([x, y, z]) => {
  put(cloud, blob(0.42, 0.24, 0.42, 1), CLD3, [CC[0] + x, CC[1] + y, CC[2] + z]);
});
// raindrops dripping from the rim
drop(cloud, [-1.78, 1.5, 0.1], 0.13);
drop(cloud, [1.72, 1.58, 0.75], 0.11);
drop(cloud, [0.2, 1.62, 1.95], 0.12);
// ---- HEAD (nods): round hamster face, huge stuffed cheeks
const head = joint('Head', [0, 1.9, -0.8], { type: 'move', axis: [1, 0, 0], amp: 0.07, speed: 2.1 });
const HC = [0, 2.05, -1.35];
put(head, blob(1.25, 1.1, 1.05, 2), FUR, HC);
put(head, blob(0.85, 0.65, 0.5, 2), CRM, [0, 1.8, -2.0]); // cream face
[-1, 1].forEach((sd) => {
  put(head, blob(0.66, 0.62, 0.66, 2), FUR, [sd * 1.0, 1.62, -1.55]); // stuffed cheek pouch
  put(head, blob(0.58, 0.52, 0.45, 2), CRM, [sd * 0.85, 1.52, -1.98]);
  eye(head, [sd * 0.45, 2.25, -2.2], [sd * 0.35, 0.1, -1], 0.28);
  const ck = put(head, flat(0.2, 0.05, 0.15, 1), PINK, [sd * 0.95, 1.7, -2.36]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.4, 0.05, -1).normalize());
  // round ears
  put(head, blob(0.36, 0.34, 0.14, 1), FUR2, [sd * 0.8, 3.0, -1.15], [0, sd * 0.25, sd * 0.2]);
  put(head, blob(0.24, 0.22, 0.08, 1), PINK, [sd * 0.8, 2.99, -1.26], [0, sd * 0.25, sd * 0.2]);
  // whiskers
  [0.05, -0.08].forEach((dy) => limb(head, [sd * 0.4, 1.8 + dy, -2.42], [sd * 1.05, 1.88 + dy * 2.5, -2.52], 0.02, 0.015, P(0x8a5a3a), 4));
});
put(head, blob(0.15, 0.11, 0.1, 1), PINK, [0, 1.94, -2.48]); // nose
put(head, ball(0.04, 1), P(0xffffff), [0.04, 2.0, -2.57]);
const smile = new T.TorusGeometry(0.1, 0.028, 4, 10, Math.PI);
smile.rotateZ(Math.PI);
put(head, smile, P(0x7a3a2a), [0, 1.76, -2.47]);
[-1, 1].forEach((sd) => put(head, box(0.1, 0.16, 0.05), P(0xffffff), [sd * 0.055, 1.6, -2.44])); // buck teeth
// cloudy forelock curl with a glowing drop
put(head, blob(0.44, 0.3, 0.42, 1), CLD, [0.1, 3.08, -1.72]);
put(head, blob(0.32, 0.25, 0.32, 1), CLD2, [-0.28, 3.12, -1.4]);
drop(head, [0.3, 2.72, -2.22], 0.1);
// ---- FRONT PAWS hugging a sunflower seed under the chin
[-1, 1].forEach((sd) => put(root, blob(0.2, 0.17, 0.22, 1), CRM2, [sd * 0.3, 1.2, -1.78], [0.3, 0, sd * 0.5]));
put(root, blob(0.2, 0.32, 0.12, 1), SEED, [0, 1.25, -1.9], [0, 0, 0.3]);
put(root, blob(0.05, 0.25, 0.03, 1), SEED2, [0.03, 1.26, -2.03], [0, 0, 0.3]);
// ---- LEGS (stubby)
[[-0.7, 'F'], [1.05, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.92;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 0.55, z], { type: 'leg', phase: sd });
    limb(L, [x, 0.6, z], [x * 1.04, 0.2, z - 0.04], 0.24, 0.21, FUR2, 6);
    put(L, blob(0.27, 0.15, 0.36, 1), CRM2, [x * 1.04, 0.15, z - 0.12]);
    [-1, 0, 1].forEach((t) => put(L, ball(0.06, 1), PINK, [x * 1.04 + t * 0.11, 0.08, z - 0.45]));
  });
});
// ---- ITS OWN TRICKS
act('Cheek Stuff', 1.8, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.08, c: 'wave', f: 6, t0: 0.5, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 1.5, t0: 0.5, t1: 1.8 },
  { p: 'body', k: 'lift', a: 0.2, c: 'wave', f: 3, t0: 0.5, t1: 1.6 },
]);
act('Rain Shake', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.18, c: 'wave', f: 5, t0: 0, t1: 1.6 },
  { p: 'Cloud', k: 'rot', ax: [0, 0, 1], a: -0.25, c: 'wave', f: 5, t0: 0.05, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: -0.2, c: 'wave', f: 5, t0: 0, t1: 1.6 },
]);
act('Cloud Puff', 2.0, [
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'Cloud', k: 'lift', a: 0.7, c: 'bump', t0: 0.15, t1: 1.6 },
  { p: 'Cloud', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.3, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0.2, t1: 1.9 },
]);
act('Wheel Run', 2.2, [
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'wave', f: 6, t0: 0, t1: 2.2 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'wave', f: 6, t0: 0, t1: 2.2 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'wave', f: 6, t0: 0, t1: 2.2 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'wave', f: 6, t0: 0, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.15, c: 'wave', f: 6, t0: 0, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.4, t1: 1.9 },
]);
// ==== MODEL END
