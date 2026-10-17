// META {"name":"Storm Pup","rarity":"Uncommon","egg":"Storm","anim":"Dog","accent":"#5fe0ff","bg":"#141c2a","cam":[0,3.1,11],"look":[0,2.0,0]}
// ==== MODEL START
// STORM PUP: a fluffy slate-blue rain pup with a big puffy rain-cloud ruff round its neck, round upright ears,
// a pale-blue muzzle + belly, a glowing raindrop mark on its forehead, sleepy-happy big eyes, chunky paws and a
// fluffy rain-cloud tail with glowing raindrops dripping off it.
const SL = S(0x5a7fd0), SL2 = S(0x4462b0), PALE = S(0xcfe0f3), PALE2 = S(0xb4c9e4), CLD = S(0xf2f6fc), CLD2 = S(0xd2dcec);
const DROP = G(0x5fe0ff);
// a raindrop: a ball with a cone point on top
const drop = (parent, p, r, mat) => {
  put(parent, ball(r, 1), mat, p);
  spike(parent, [p[0], p[1] + r * 0.55, p[2]], [0, 1, 0], r * 1.3, r * 0.8, mat, 6);
};
// BODY: chunky + fluffy
const BC = [0, 1.6, 0.35], BR = [1.12, 0.95, 1.4];
put(root, blob(BR[0], BR[1], BR[2], 2), SL, BC);
put(root, blob(0.8, 0.42, 1.1, 1), PALE, [0, 1.0, 0.3]);
[-1, 1].forEach((sd) => put(root, blob(0.5, 0.55, 0.7, 1), SL, [sd * 0.75, 1.75, 1.25])); // fluffy hips
// CLOUD RUFF: a ring of puffy cloud balls round the neck
for (let k = 0; k < 11; k++) {
  const a = (k / 11) * Math.PI * 2;
  const r = 0.36 + (k % 3) * 0.05;
  put(root, ball(r, 1), k % 2 ? CLD : CLD2, [Math.cos(a) * 0.88, 2.25 + Math.sin(a) * 0.72, -0.95 + Math.sin(a) * 0.32]);
}
put(root, blob(0.6, 0.5, 0.4, 1), CLD, [0, 1.75, -1.25]);
// HEAD (sways)
const head = joint('Head', [0, 2.4, -1.1], { type: 'move', axis: [0, 0, 1], amp: 0.08, speed: 1.3 });
const HC = [0, 3.1, -1.3];
put(head, blob(1.08, 0.95, 0.95, 2), SL, HC);
put(head, blob(0.7, 0.45, 0.55, 1), PALE, [0, 2.72, -1.98]);
put(head, blob(0.45, 0.32, 0.42, 1), PALE, [0, 2.85, -2.3]);
put(head, blob(0.22, 0.15, 0.14, 1), P(0x232a3a), [0, 3.04, -2.7]);
put(head, ball(0.05, 1), P(0xffffff), [0.07, 3.1, -2.8]);
const sm = new T.TorusGeometry(0.15, 0.035, 4, 10, Math.PI);
sm.rotateZ(Math.PI);
put(head, sm, P(0x2a3448), [0, 2.66, -2.62], [0.3, 0, 0]);
// glowing raindrop on the forehead
{
  const m = put(head, ball(0.2, 1), DROP, [0, 3.7, -2.1]);
  m.scale.set(1, 1, 0.5);
  const s2 = spike(head, [0, 3.8, -2.08], [0, 1, 0.12], 0.3, 0.16, DROP, 6);
  s2.scale.set(1, 1, 0.5);
}
[-1, 1].forEach((sd) => {
  eye(head, [sd * 0.45, 3.28, -2.15], [sd * 0.38, 0.08, -1], 0.3, 0x1f3f6a);
  const br = put(head, flat(0.15, 0.04, 0.06, 1), P(0x2a3448), [sd * 0.46, 3.66, -2.02]); // soft brows
  br.rotation.set(-0.3, 0, -sd * 0.25);
  const ck = put(head, flat(0.17, 0.05, 0.12, 1), P(0xa8c8ff), [sd * 0.76, 2.85, -1.9]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.6, 0, -1).normalize());
  // round upright ears with pale insides
  put(head, blob(0.36, 0.42, 0.18, 1), SL2, [sd * 0.72, 3.9, -1.25], [0, 0, -sd * 0.3]);
  put(head, blob(0.24, 0.28, 0.08, 1), PALE2, [sd * 0.7, 3.88, -1.4], [0, 0, -sd * 0.3]);
});
// LEGS: short + chunky, pale paws
[[-0.6, 'F'], [1.25, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.64;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 1.1, z], { type: 'leg', phase: sd });
    limb(L, [x, 1.25, z], [x, 0.38, z], 0.38, 0.34, SL2, 7);
    put(L, blob(0.36, 0.22, 0.44, 1), PALE2, [x, 0.22, z - 0.1]);
  });
});
// TAIL (wags slow): a fluffy rain cloud on a short stub, glowing drops hanging under it
const tail = joint('Tail', [0, 2.0, 1.65], { type: 'move', axis: [0, 1, 0], amp: 0.35, speed: 4 });
limb(tail, [0, 2.0, 1.6], [0, 2.5, 2.0], 0.24, 0.2, SL, 6);
[[0, 2.85, 2.15, 0.42], [0.38, 2.7, 2.2, 0.32], [-0.38, 2.7, 2.2, 0.32], [0.18, 3.15, 2.2, 0.3], [-0.2, 3.1, 2.1, 0.28], [0, 2.75, 2.5, 0.3]].forEach(([x, y, z, r], i) => put(tail, ball(r, 1), i % 2 ? CLD2 : CLD, [x, y, z]));
[[-0.3, 2.22, 2.25, 0.09], [0.32, 2.18, 2.3, 0.1]].forEach(([x, y, z, r]) => drop(tail, [x, y, z], r, DROP));
limb(tail, [-0.3, 2.45, 2.25], [-0.3, 2.3, 2.25], 0.02, 0.02, DROP, 4);
limb(tail, [0.32, 2.45, 2.3], [0.32, 2.28, 2.3], 0.02, 0.02, DROP, 4);
// ---- ITS OWN TRICKS
act('Rain Shake', 1.4, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.28, c: 'wave', f: 7, t0: 0, t1: 1.4 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: -0.3, c: 'wave', f: 7, t0: 0, t1: 1.4 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 7, t0: 0, t1: 1.4 },
]);
act('Cloud Bounce', 1.6, [
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0, t1: 0.75 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0.8, t1: 1.5 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 1.2, t0: 0, t1: 1.6 },
]);
act('Storm Howl', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0.1, t1: 1.9 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 5, t0: 0.4, t1: 1.7 },
]);
act('Puddle Stomp', 1.4, [
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0, t1: 0.35 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0.35, t1: 0.7 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0.7, t1: 1.05 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 1.05, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 1.4, t0: 0, t1: 1.4 },
]);
// ==== MODEL END
