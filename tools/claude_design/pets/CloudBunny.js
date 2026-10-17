// META {"name":"Cloud Bunny","rarity":"Rare","egg":"Thunderstorm","anim":"Bunny","accent":"#fff04a","bg":"#141a2a","cam":[0,3.8,13],"look":[0,2.8,0]}
// ==== MODEL START
// CLOUD BUNNY (Rare, Thunderstorm): a lean slate-blue storm hare standing alert on four long legs, with a big puffy
// CLOUD MANE round its neck, a cloud-puff tail dripping glowing raindrops, long ears swept back by the wind and a
// glowing lightning-bolt mark on its forehead. Its own tiny storm cloud floats over its head, a glowing bolt
// flickering underneath. Glows: yellow lightning bolts + cyan raindrops.
const FUR = S(0x5a80d4), FUR2 = S(0x4263ad), BELLY = S(0xb9c6e2), CLOUD = S(0xdfe7f7), CLOUD2 = S(0xc0cde6);
const STORM = S(0x6f7a99), STORM2 = S(0x58627f), PINK = P(0xff9fb8);
const BOLT = G(0xfff04a), RAIN = G(0x5fd8ff);
const boltGeo = (s, d) => {
  const sh = new T.Shape();
  [[-0.12, 0.5], [0.2, 0.5], [0.04, 0.1], [0.24, 0.1], [-0.16, -0.55], [-0.02, -0.06], [-0.22, -0.06]].forEach(([x, y], i) => (i ? sh.lineTo(x * s, y * s) : sh.moveTo(x * s, y * s)));
  const g = new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false });
  g.translate(0, 0, -d / 2);
  return g;
};
const drop = (parent, p, r) => {
  put(parent, ball(r, 1), RAIN, p);
  spike(parent, [p[0], p[1] + r * 0.6, p[2]], [0, 1, 0], r * 1.3, r * 0.7, RAIN, 5);
};
// BODY: a lean hare body, rear a little higher than the chest
const BC = [0, 2.0, 0.3];
put(root, blob(1.0, 0.95, 1.55, 2), FUR, BC, [0.12, 0, 0]);
put(root, blob(0.72, 0.5, 1.15, 1), BELLY, [0, 1.38, 0.2], [0.1, 0, 0]);
// CLOUD MANE: puffs all round the neck + a fluffy bib on the chest
for (let k = 0; k < 11; k++) {
  const a = (k / 11) * Math.PI * 2;
  const r = 0.4 + (k % 3) * 0.07;
  put(root, ball(r, 1), k % 2 ? CLOUD2 : CLOUD, [Math.cos(a) * 1.0, 2.75 + Math.sin(a) * 0.95, -0.75 + Math.sin(a) * 0.15]);
}
[[0, 2.15, -1.25, 0.5], [-0.42, 2.35, -1.15, 0.38], [0.42, 2.35, -1.15, 0.38], [0, 1.75, -1.05, 0.36]].forEach(([x, y, z, r]) => put(root, ball(r, 1), CLOUD, [x, y, z]));
// TAIL: a big cloud puff with glowing raindrops dripping off it
const tail = joint('Tail', [0, 2.3, 1.75], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 3.5 });
[[0, 2.5, 2.1, 0.5], [0.35, 2.35, 2.0, 0.36], [-0.35, 2.35, 2.0, 0.36], [0, 2.85, 2.0, 0.36], [0, 2.3, 2.45, 0.34]].forEach(([x, y, z, r], i) => put(tail, ball(r, 1), i % 2 ? CLOUD2 : CLOUD, [x, y, z]));
[[-0.25, 1.6, 2.15, 0.11], [0.2, 1.48, 2.3, 0.13]].forEach(([x, y, z, r]) => {
  limb(tail, [x, 1.95, z], [x, y + r * 1.5, z], 0.02, 0.02, RAIN, 4);
  drop(tail, [x, y, z], r);
});
// LEGS: long front legs, big hare haunches + long hind feet
[-1, 1].forEach((sd) => {
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.55, 1.75, -0.75], { type: 'leg', phase: sd });
  limb(F, [sd * 0.55, 1.8, -0.75], [sd * 0.6, 0.25, -0.95], 0.36, 0.3, FUR, 7);
  put(F, ball(0.3, 1), FUR, [sd * 0.6, 0.3, -0.96]);
  put(F, blob(0.34, 0.19, 0.42, 1), CLOUD2, [sd * 0.6, 0.17, -1.08]);
  [-1, 0, 1].forEach((t) => put(F, ball(0.06, 1), PINK, [sd * 0.6 + t * 0.12, 0.1, -1.42]));
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 0.8, 2.0, 1.0], { type: 'leg', phase: -sd });
  put(B, blob(0.6, 0.82, 0.82, 1), FUR, [sd * 0.85, 1.65, 1.05]);
  limb(B, [sd * 0.9, 1.2, 1.35], [sd * 0.9, 0.3, 1.25], 0.34, 0.3, FUR2, 7);
  put(B, blob(0.38, 0.21, 0.92, 1), FUR2, [sd * 0.9, 0.18, 0.85]);
  put(B, blob(0.26, 0.11, 0.3, 1), CLOUD2, [sd * 0.9, 0.12, 0.15]);
});
// HEAD (tilts): a pointed hare face, forehead bolt
const head = joint('Head', [0, 3.0, -1.0], { type: 'move', axis: [0, 0, 1], amp: 0.08, speed: 1.9 });
const HC = [0, 3.55, -1.5];
put(head, blob(1.02, 0.95, 1.0, 2), FUR, HC);
put(head, blob(0.55, 0.4, 0.45, 2), BELLY, [0, 3.18, -2.2]);
[-1, 1].forEach((sd) => put(head, blob(0.28, 0.25, 0.25, 1), BELLY, [sd * 0.22, 3.16, -2.4]));
put(head, blob(0.14, 0.1, 0.08, 1), P(0xff6f9a), [0, 3.38, -2.58]);
put(head, ball(0.04, 1), P(0xffffff), [0.05, 3.43, -2.65]);
const smile = new T.TorusGeometry(0.09, 0.025, 4, 8, Math.PI);
smile.rotateZ(Math.PI);
[-1, 1].forEach((sd) => put(head, smile, P(0x2a2a4a), [sd * 0.09, 3.12, -2.62]));
[-1, 1].forEach((sd) => {
  eye(head, [sd * 0.44, 3.68, -2.28], [sd * 0.4, 0.08, -1], 0.31, 0x1c2c55);
  const ck = put(head, flat(0.17, 0.05, 0.13, 1), P(0xff8fb0), [sd * 0.72, 3.24, -2.1]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.7, -0.1, -0.7).normalize());
  // a wind-swept cloud tuft on each cheek
  put(head, ball(0.26, 1), CLOUD, [sd * 0.95, 3.35, -1.55]);
  put(head, ball(0.2, 1), CLOUD2, [sd * 1.12, 3.55, -1.25]);
});
const fb = put(head, boltGeo(0.55, 0.08), BOLT, [0, 4.12, -2.28]);
fb.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, 0.55, -1).normalize());
// EARS: long, swept back by the wind
[-1, 1].forEach((sd) => {
  const e = joint(sd < 0 ? 'EarN' : 'EarP', [sd * 0.42, 4.3, -1.35], { type: 'move', axis: [1, 0, 0], amp: 0.12, speed: 3.0, phase: sd });
  put(e, blob(0.4, 0.18, 1.2, 1), FUR, [sd * 0.62, 4.82, -0.35], [-0.42, sd * 0.16, 0]);
  put(e, blob(0.25, 0.08, 0.95, 1), P(0xffa8c4), [sd * 0.62, 4.95, -0.42], [-0.42, sd * 0.16, 0]);
  });
// ITS OWN STORM CLOUD: floats + bobs above its head, a glowing bolt beneath
const cloud = joint('Cloud', [0, 5.8, -1.3], { type: 'move', axis: [0, 0, 1], amp: 0.1, speed: 1.4 });
[[0, 5.90, -1.3, 0.5], [0.5, 5.75, -1.3, 0.38], [-0.5, 5.75, -1.3, 0.38], [0.22, 6.20, -1.25, 0.36], [-0.25, 6.15, -1.2, 0.32], [0, 5.70, -0.95, 0.34]].forEach(([x, y, z, r], i) => put(cloud, ball(r, 1), i % 2 ? STORM2 : STORM, [x, y, z]));
const cb = put(cloud, boltGeo(0.85, 0.12), BOLT, [0.05, 5.15, -1.4]);
cb.rotation.set(0, 0.5, 0.15);
// ---- ITS OWN TRICKS
act('Thunder Leap', 1.5, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'bump', t0: 0, t1: 0.35 },
  { p: 'body', k: 'lift', a: 2.0, c: 'bump', t0: 0.3, t1: 1.35 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0.3, t1: 1.35 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'bump', t0: 0.3, t1: 1.2 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'bump', t0: 0.3, t1: 1.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0.3, t1: 1.2 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0.3, t1: 1.2 },
  { p: 'Cloud', k: 'lift', a: 0.6, c: 'bump', t0: 0.4, t1: 1.5 },
]);
act('Cloud Shake', 1.7, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 6, t0: 0, t1: 1.5 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'wave', f: 7, t0: 0.1, t1: 1.6 },
  { p: 'EarN', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 7, t0: 0.1, t1: 1.6 },
  { p: 'EarP', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 7, t0: 0.1, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 6, t0: 0, t1: 1.5 },
]);
act('Storm Spin', 1.6, [
  { p: 'Cloud', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.1, t1: 1.5 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0.1, t1: 1.5 },
]);
act('Alert Ears', 1.8, [
  { p: 'EarN', k: 'rot', ax: [1, 0, 0], a: -0.75, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'EarP', k: 'rot', ax: [1, 0, 0], a: -0.75, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0.1, t1: 1.7 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'wave', f: 1, t0: 0.3, t1: 1.7 },
]);
// ==== MODEL END
