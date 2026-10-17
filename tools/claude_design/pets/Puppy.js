// META {"name":"Puppy","rarity":"Common","egg":"Meadow","anim":"Dog","accent":"#7dff6a","bg":"#16241a","cam":[0,2.9,10.5],"look":[0,2.0,0]}
// ==== MODEL START
// PUPPY: a chubby golden-tan meadow pup with big floppy brown ears, a cream muzzle + chest, a shiny button nose,
// a happy open smile with its tongue out, a brown patch over one eye, a red bandana with a little glowing clover
// tag, cream socks and a short stubby tail that never stops wagging.
const TAN = S(0xe0a253), TAN2 = S(0xc4843a), BRN = S(0x8a5228), BRN2 = S(0x6e3e1c), CRM = S(0xfbe8cc), CRM2 = S(0xedd2aa);
const RED = S(0xe2383a), RED2 = S(0xb8242a), CLOVER = G(0x7dff6a);
// BODY: short + round, cream chest and belly
const BC = [0, 1.55, 0.35], BR = [1.05, 0.92, 1.35];
put(root, blob(BR[0], BR[1], BR[2], 2), TAN, BC);
put(root, blob(0.78, 0.72, 0.5, 1), CRM, [0, 1.5, -0.82]);
put(root, blob(0.72, 0.4, 1.1, 1), CRM, [0, 0.98, 0.3]);
put(root, blob(0.7, 0.55, 0.85, 1), BRN, [0.32, 1.98, 0.75], [0, 0.4, 0.1]); // a brown patch on its back
// RED BANDANA: a band round the neck + a triangle hanging on the chest, with a glowing clover tag
const nb = new T.TorusGeometry(0.78, 0.13, 5, 18);
const nm = put(root, nb, RED, [0, 2.15, -0.95]);
nm.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, 0.85, -0.5).normalize());
const tsh = new T.Shape();
tsh.moveTo(-0.62, 0.3); tsh.lineTo(0.62, 0.3); tsh.lineTo(0, -0.55); tsh.lineTo(-0.62, 0.3);
const tg = new T.ExtrudeGeometry(tsh, { depth: 0.12, bevelEnabled: false });
put(root, tg, RED2, [0, 1.75, -1.5], [0.35, Math.PI, 0]);
// four-leaf clover tag (four glowing hearts-ish leaves)
[[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([a, b]) => put(root, blob(0.1, 0.1, 0.05, 1), CLOVER, [a * 0.08, 1.62 + b * 0.08, -1.68], [0.35, 0, 0]));
put(root, box(0.03, 0.14, 0.03), CLOVER, [0.02, 1.47, -1.66], [0.35, 0, 0.3]);
// HEAD (tilts side to side like a curious pup)
const head = joint('Head', [0, 2.2, -1.05], { type: 'move', axis: [0, 0, 1], amp: 0.1, speed: 1.6 });
const HC = [0, 3.0, -1.25];
put(head, blob(1.12, 1.0, 0.98, 2), TAN, HC);
put(head, blob(0.38, 0.36, 0.14, 1), BRN, [0.48, 3.2, -2.08], [0, 0.45, 0]); // the eye patch (its left)
put(head, blob(0.72, 0.48, 0.55, 1), CRM, [0, 2.62, -1.95]);
put(head, blob(0.48, 0.34, 0.45, 1), CRM, [0, 2.75, -2.3]);
put(head, blob(0.22, 0.16, 0.14, 1), P(0x231a1c), [0, 2.95, -2.72]);
put(head, ball(0.05, 1), P(0xffffff), [0.07, 3.02, -2.83]);
const sm = new T.TorusGeometry(0.2, 0.04, 4, 12, Math.PI);
sm.rotateZ(Math.PI);
put(head, sm, P(0x4a2418), [0, 2.6, -2.62], [0.3, 0, 0]);
put(head, blob(0.15, 0.06, 0.2, 1), P(0xff7f9a), [0, 2.4, -2.62], [-0.5, 0, 0]); // tongue out
[-1, 1].forEach((sd) => {
  eye(head, [sd * 0.45, 3.25, -2.12], [sd * 0.38, 0.1, -1], 0.3);
  const ck = put(head, flat(0.18, 0.05, 0.13, 1), P(0xff9fb0), [sd * 0.78, 2.75, -1.85]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.6, 0, -1).normalize());
});
// FLOPPY EARS (they bounce)
[-1, 1].forEach((sd) => {
  const e = joint(sd < 0 ? 'EarN' : 'EarP', [sd * 0.85, 3.6, -1.15], { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 3.2, phase: sd });
  const m = put(e, blob(0.38, 0.85, 0.28, 1), BRN, [sd * 1.15, 3.0, -1.2]);
  m.rotation.set(0, 0, sd * 0.35);
  put(e, blob(0.3, 0.32, 0.26, 1), BRN2, [sd * 0.95, 3.62, -1.18]);
});
// LEGS: short, chunky, cream socks
[[-0.55, 'F'], [1.2, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.6;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 1.1, z], { type: 'leg', phase: sd });
    limb(L, [x, 1.25, z], [x, 0.42, z], 0.3, 0.27, TAN2, 7);
    limb(L, [x, 0.48, z], [x, 0.2, z - 0.04], 0.27, 0.26, CRM, 7);
    put(L, blob(0.31, 0.19, 0.4, 1), CRM2, [x, 0.19, z - 0.12]);
  });
});
// TAIL (wags fast): a short upturned stub with a cream tip
const tail = joint('Tail', [0, 2.0, 1.6], { type: 'move', axis: [0, 1, 0], amp: 0.55, speed: 9 });
limb(tail, [0, 2.0, 1.6], [0, 2.65, 2.05], 0.22, 0.18, TAN, 6);
put(tail, ball(0.24, 1), CRM, [0, 2.72, 2.1]);
// ---- ITS OWN TRICKS
act('Waggy Wiggle', 1.6, [
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 7, t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.18, c: 'wave', f: 3.5, t0: 0, t1: 1.6 },
  { p: 'body', k: 'lift', a: 0.15, c: 'wave', f: 3.5, t0: 0, t1: 1.6 },
  { p: 'EarN', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 3.5, t0: 0, t1: 1.6 },
  { p: 'EarP', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 3.5, t0: 0, t1: 1.6 },
]);
act('Play Bow', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 6, t0: 0.2, t1: 1.7 },
]);
act('Roll Over', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: Math.PI * 2, c: 'ramp', t0: 0.1, t1: 1.6 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0.1, t1: 1.6 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'hold', t0: 0, t1: 1.8 },
]);
act('Happy Bark', 1.2, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0, t1: 0.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.5, t1: 0.9 },
  { p: 'body', k: 'lift', a: 0.35, c: 'bump', t0: 0, t1: 0.4 },
  { p: 'body', k: 'lift', a: 0.35, c: 'bump', t0: 0.5, t1: 0.9 },
  { p: 'EarN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'EarP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'bump', t0: 0, t1: 0.9 },
]);
// ==== MODEL END
