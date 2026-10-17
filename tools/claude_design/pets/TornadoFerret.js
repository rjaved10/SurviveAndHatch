// META {"name":"Tornado Ferret","rarity":"Legendary","egg":"Storm","anim":"Fox","accent":"#7ff3ff","bg":"#141c2c","cam":[0,3.2,14.5],"look":[0,2.3,0.4]}
// ==== MODEL START
// TORNADO FERRET: a long slinky storm-grey ferret with a white chest + muzzle, big shiny eyes, coral-pink ears and
// a wild white tuft, wearing gold-framed storm-pilot goggles with glowing cyan lenses. Its fluffy tail curls up
// into a spinning tornado funnel wrapped in a glowing wind helix with whirling debris. Legendary trim: glowing wind
// swirls on its flanks, a lightning streak down its spine, a gold collar with a lightning pendant, gold cuffs.
const FUR = S(0x4f5677), FUR2 = S(0x3b405c), WHT = S(0xe6e9f2), WHT2 = S(0xc9cfdd), EAR = P(0xff8a84);
const GOLD = S(0xffc63d), GOLD2 = S(0xd8962a), CLOUD = S(0xb6c4e2), CLOUD2 = S(0x8d9fc8), STRAP = S(0x4a3a6a);
const WIND = G(0x7ff3ff), BOLT = G(0xffe95a), GEM = G(0xb47bff);
// BODY: a long low ferret body (chest, middle, hips), a white belly + chest
const BC = [0, 1.6, 0.3], BR = [0.92, 0.82, 2.1];
put(root, blob(BR[0], BR[1], BR[2], 2), FUR, BC);
put(root, blob(0.9, 0.92, 0.85, 2), FUR, [0, 1.8, -1.35]);
put(root, blob(0.9, 0.86, 0.85, 1), FUR, [0, 1.65, 1.8]);
put(root, blob(0.64, 0.42, 1.8, 1), WHT, [0, 1.18, 0.1]);
put(root, blob(0.6, 0.72, 0.4, 1), WHT, [0, 1.75, -1.92]);
// neck (with a white throat)
limb(root, [0, 2.15, -1.45], [0, 2.75, -2.05], 0.62, 0.52, FUR, 8);
limb(root, [0, 1.95, -1.85], [0, 2.6, -2.4], 0.4, 0.32, WHT, 7);
// glowing wind swirls on the flanks (spirals lying on the body's surface)
const onBody = (sd, y, z) => {
  const u = 1 - ((y - BC[1]) / BR[1]) ** 2 - ((z - BC[2]) / BR[2]) ** 2;
  return [sd * (BR[0] * Math.sqrt(Math.max(u, 0)) + 0.01), y, z];
};
[-1, 1].forEach((sd) => {
  const pts = [];
  for (let i = 0; i <= 13; i++) {
    const a = i / 13 * Math.PI * 3.0, r = 0.08 + i / 13 * 0.46;
    pts.push(onBody(sd, 1.7 + Math.sin(a) * r * 0.85, 0.35 + Math.cos(a) * r * 1.35));
  }
  chain(root, pts, 0.05, 0.075, WIND, 5);
});
// a lightning streak zig-zagging down the spine
const spine = [];
[[-0.85, 0], [-0.4, 0.22], [0.05, -0.2], [0.5, 0.22], [0.95, -0.2], [1.4, 0.18], [1.8, 0]].forEach(([z, x]) => {
  const u = 1 - (x / BR[0]) ** 2 - ((z - BC[2]) / BR[2]) ** 2;
  spine.push([x, BC[1] + BR[1] * Math.sqrt(Math.max(u, 0)) + 0.02, z]);
});
chain(root, spine, 0.08, 0.06, BOLT, 5);
// gold collar + a glowing lightning pendant
const cm = put(root, new T.TorusGeometry(0.6, 0.11, 5, 14), GOLD, [0, 2.45, -1.72]);
cm.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, 0.6, -0.8).normalize());
put(root, ball(0.14, 1), GOLD2, [0, 2.06, -2.2]);
chain(root, [[0, 1.96, -2.27], [0.12, 1.78, -2.3], [-0.08, 1.7, -2.3], [0.06, 1.46, -2.24]], 0.07, 0.04, BOLT, 5);
// fluffy tail curling up from the hips (the tornado sits on its tip)
const tailPts = curvePts([[0, 1.85, 2.4], [0, 2.2, 3.0], [0, 2.8, 3.25], [0, 3.2, 3.15]], 6);
chain(root, tailPts, 0.42, 0.32, FUR, 7);
put(root, ball(0.34, 1), WHT2, [0, 3.22, 3.15]);
// HEAD (looks around): round head, white muzzle + cheeks, nose, ears, white tuft, goggles
const head = joint('Head', [0, 2.75, -2.0], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 1.4 });
const HC = [0, 3.15, -2.45];
put(head, blob(0.92, 0.82, 0.95, 2), FUR, HC);
put(head, blob(0.5, 0.36, 0.72, 1), WHT, [0, 2.9, -3.2]);
[-1, 1].forEach((sd) => put(head, blob(0.42, 0.34, 0.42, 1), WHT, [sd * 0.42, 2.9, -2.82]));
put(head, blob(0.18, 0.13, 0.13, 1), P(0x5a2a30), [0, 3.04, -3.88]);
put(head, ball(0.04, 1), P(0xffffff), [0.05, 3.1, -3.98]);
const smile = new T.TorusGeometry(0.1, 0.028, 4, 10, Math.PI);
smile.rotateZ(Math.PI);
[-1, 1].forEach((sd) => put(head, smile, P(0x4a2b33), [sd * 0.09, 2.8, -3.8]));
[-1, 1].forEach((sd) => {
  const n = V(sd * 0.45, 0.05, -1).normalize();
  eye(head, [sd * 0.4, 3.3, -3.18], [n.x, n.y, n.z], 0.35);
  const ck = put(head, flat(0.16, 0.05, 0.12, 1), P(0xff8fa6), [sd * 0.72, 2.9, -2.98]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.7, -0.1, -0.7).normalize());
  // whiskers
  [0.06, -0.08].forEach((dy) => limb(head, [sd * 0.4, 2.93 + dy, -3.38], [sd * 1.05, 2.98 + dy * 2.5, -3.3], 0.018, 0.012, WHT2, 3));
  // big round ears, coral inside
  put(head, blob(0.36, 0.38, 0.13, 1), FUR2, [sd * 0.78, 3.72, -2.15], [0, sd * 0.35, -sd * 0.3]);
  put(head, blob(0.24, 0.26, 0.06, 1), EAR, [sd * 0.76, 3.7, -2.25], [0, sd * 0.35, -sd * 0.3]);
});
// a wild white tuft sweeping back
[[-0.22, 0.2], [0, 0], [0.22, -0.2], [-0.1, 0.5], [0.12, -0.5]].forEach(([x, tw], i) => {
  spike(head, [x, 3.82, -2.55 + Math.abs(x) * 0.6 + (i > 2 ? 0.3 : 0)], [tw, 0.55, 1.0], 0.5 - (i > 2 ? 0.12 : 0), 0.15, i % 2 ? WHT2 : WHT, 5);
});
// GOGGLES pushed up on the forehead: a strap round the head, gold frames, glowing lenses, a gem on the bridge
const strap = new T.TorusGeometry(1, 0.075, 4, 18);
strap.rotateX(Math.PI / 2);
strap.scale(0.82, 1, 0.84);
const sm = put(head, strap, STRAP, [0, 3.7, -2.45]);
sm.rotation.x = -0.35;
[-1, 1].forEach((sd) => {
  const n = V(sd * 0.3, 0.75, -0.6).normalize();
  const c = V(sd * 0.36, 3.85, -2.8).add(n.clone().multiplyScalar(0.06));
  const fr = put(head, new T.TorusGeometry(0.27, 0.085, 5, 12), GOLD, [c.x, c.y, c.z]);
  fr.quaternion.setFromUnitVectors(V(0, 0, 1), n);
  const cup = put(head, new T.CylinderGeometry(0.27, 0.3, 0.16, 10), GOLD2, [c.x - n.x * 0.06, c.y - n.y * 0.06, c.z - n.z * 0.06]);
  cup.quaternion.setFromUnitVectors(V(0, 1, 0), n);
  const ln = put(head, blob(0.24, 0.24, 0.06, 1), WIND, [c.x + n.x * 0.04, c.y + n.y * 0.04, c.z + n.z * 0.04]);
  ln.quaternion.setFromUnitVectors(V(0, 0, 1), n);
});
put(head, box(0.2, 0.08, 0.1), GOLD2, [0, 3.88, -2.86], [-0.9, 0, 0]);
put(head, blob(0.09, 0.11, 0.06, 1), GEM, [0, 3.92, -2.91], [-0.9, 0, 0]);
// TORNADO (spins on the tail tip): a grey funnel, cloud rings, a glowing wind helix, whirling debris
const TW = [0, 3.2, 3.15];
const tw = joint('Twister', TW, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 3.2 });
const fun = new T.ConeGeometry(0.9, 1.55, 9, 1, true);
fun.rotateX(Math.PI);
put(tw, fun, CLOUD2, [TW[0], TW[1] + 0.9, TW[2]]);
put(tw, blob(0.88, 0.2, 0.88, 1), CLOUD2, [TW[0], TW[1] + 1.66, TW[2]]);
for (let k = 0; k < 5; k++) {
  const r = 0.36 + k * 0.15, y = TW[1] + 0.32 + k * 0.32;
  const ring = new T.TorusGeometry(r, 0.1 + k * 0.02, 5, 14);
  ring.rotateX(Math.PI / 2);
  const m = put(tw, ring, k % 2 ? CLOUD : CLOUD2, [TW[0] + (k % 2 ? 0.05 : -0.05), y, TW[2]]);
  m.rotation.z = (k % 2 ? 0.1 : -0.1);
}
const hel = [];
for (let i = 0; i <= 20; i++) {
  const u = i / 20, a = u * Math.PI * 4.5, r = 0.4 + u * 0.72;
  hel.push([TW[0] + Math.cos(a) * r, TW[1] + 0.3 + u * 1.42, TW[2] + Math.sin(a) * r]);
}
chain(tw, hel, 0.05, 0.075, WIND, 5);
[[0, 'leaf'], [2.1, 'bolt'], [4.2, 'puff']].forEach(([a, kind]) => {
  const p = [TW[0] + Math.cos(a) * 1.12, TW[1] + 1.62, TW[2] + Math.sin(a) * 1.12];
  if (kind === 'leaf') put(tw, flat(0.26, 0.06, 0.13, 1), S(0x6fd35b), p, [0.4, a, 0.5]);
  if (kind === 'puff') put(tw, blob(0.24, 0.19, 0.21, 1), CLOUD, p);
  if (kind === 'bolt') chain(tw, [[p[0], p[1] + 0.2, p[2]], [p[0] + 0.1, p[1], p[2]], [p[0] - 0.08, p[1] - 0.02, p[2]], [p[0] + 0.02, p[1] - 0.24, p[2]]], 0.07, 0.04, BOLT, 5);
});
// LEGS: short chunky ferret legs, dark paws with little claws, gold cuffs with a glowing band
[[-1.3, 'F'], [1.75, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.6;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 1.35, z], { type: 'leg', phase: sd });
    if (fb === 'B') put(L, blob(0.38, 0.52, 0.52, 1), FUR, [x, 1.35, z]);
    limb(L, [x, 1.45, z], [x, 0.28, z - 0.05], 0.29, 0.23, FUR2, 7);
    put(L, blob(0.3, 0.17, 0.4, 1), FUR2, [x, 0.17, z - 0.15]);
    [-1, 0, 1].forEach((k) => spike(L, [x + k * 0.13, 0.1, z - 0.5], [0, -0.3, -1], 0.16, 0.05, S(0xf2dca0), 4));
    const cuff = new T.TorusGeometry(0.26, 0.08, 4, 10);
    cuff.rotateX(Math.PI / 2);
    put(L, cuff, GOLD, [x, 0.5, z - 0.04]);
    const cuff2 = new T.TorusGeometry(0.27, 0.04, 4, 10);
    cuff2.rotateX(Math.PI / 2);
    put(L, cuff2, WIND, [x, 0.61, z - 0.04]);
  });
});
// ---- ITS OWN TRICKS
act('Tornado Spin', 2.4, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0.1, t1: 2.2 },
  { p: 'body', k: 'lift', a: 1.2, c: 'bump', t0: 0.1, t1: 2.3 },
  { p: 'Twister', k: 'rot', ax: [0, 1, 0], a: Math.PI * 8, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'hold', t0: 0.1, t1: 2.3 },
]);
act('Gust Dash', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'lift', a: 0.3, c: 'wave', f: 5, t0: 0, t1: 1.5 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'wave', f: 5, t0: 0, t1: 1.5 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'wave', f: 5, t0: 0, t1: 1.5 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'wave', f: 5, t0: 0, t1: 1.5 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'wave', f: 5, t0: 0, t1: 1.5 },
  { p: 'Twister', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 1.6 },
]);
act('Weasel War Dance', 2.2, [
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.9, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0.55, t1: 1.05 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: -0.9, c: 'bump', t0: 0.55, t1: 1.05 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 1.1, t1: 1.7 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 3, t0: 1.1, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 3, t0: 0, t1: 2.2 },
]);
act('Storm Rear', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0.05, t1: 2.1 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0.05, t1: 2.1 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'wave', f: 2.5, t0: 0.3, t1: 1.9 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'wave', f: 2.5, t0: 0.3, t1: 1.9 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0.2, t1: 2.0 },
  { p: 'Twister', k: 'rot', ax: [0, 1, 0], a: Math.PI * 3, c: 'ramp', t0: 0, t1: 2.2 },
]);
// ==== MODEL END
