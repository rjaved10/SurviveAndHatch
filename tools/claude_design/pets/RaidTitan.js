// META {"name":"Raid Titan","rarity":"Mythic","egg":"Raid","anim":"Bear","accent":"#ffb21a","bg":"#14110c","cam":[0,6.4,30],"look":[0,5.2,-0.4]}
// ==== MODEL START
// RAID TITAN (MYTHIC RAID BOSS): a colossal living siege-fortress. A hunched, knuckle-walking giant of grey granite
// split by molten-gold rune cracks, armoured in battered bronze: two shoulder pauldrons crowned with crenellated
// WATCHTOWERS whose windows burn gold, a great bronze helm with a burning T-visor and curling bronze horns over a
// small sunken head with ember eyes and stone tusks, a blazing rune-wheel core in its chest, colossal fists in
// spiked bronze knuckle-guards, a stone greatsword strapped across its back, and a ring of rune-carved boulders
// orbiting its waist.
const GRAN = S(0x4a4e58), GRAN2 = S(0x33363e), GRAN3 = S(0x5e636e), BRZ = S(0xb07a2a), BRZ2 = S(0x7a5218), BRZ3 = S(0xc8923a);
const STONE = S(0x6a6458), STONE2 = S(0x4a4438), TUSK = S(0xd8ceb0), LEATH = S(0x3a2414), DARK = P(0x060504);
const GOLD = G(0xffb21a), HOT = G(0xfff0b0), EMB = G(0xff7a1a);
// point on an ellipsoid (centre c, radii r) in direction d
const on = (c, r, d, out) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const n = V(u.x / r[0], u.y / r[1], u.z / r[2]).normalize();
  const o = out || 0;
  return [c[0] + u.x * r[0] + n.x * o, c[1] + u.y * r[1] + n.y * o, c[2] + u.z * r[2] + n.z * o];
};
const crack = (parent, c, r, ds, w) => chain(parent, ds.map((d) => on(c, r, d, 0.03)), w || 0.1, (w || 0.1) * 0.8, GOLD, 4);
const rivet = (parent, p) => put(parent, ball(0.12, 0), BRZ3, p);
// ---- TORSO: a huge hunched granite chest + hips
const TC = [0, 6.0, 0.0], TR = [2.6, 2.2, 2.2];
put(root, blob(TR[0], TR[1], TR[2], 2), GRAN, TC);
const HP = [0, 4.4, 1.6], HR = [2.0, 1.6, 1.7];
put(root, blob(HR[0], HR[1], HR[2], 1), GRAN2, HP);
put(root, blob(1.6, 0.9, 1.3, 1), GRAN3, [0, 4.6, -1.0]); // gut
// rune cracks over the stone
[-1, 1].forEach((sd) => {
  crack(root, TC, TR, [[sd * 0.95, -0.3, -0.2], [sd * 0.8, 0.1, -0.5], [sd * 0.9, 0.35, -0.1], [sd * 0.65, 0.7, 0.2]], 0.11);
  crack(root, TC, TR, [[sd * 0.8, 0.1, -0.5], [sd * 0.45, -0.2, -0.85]], 0.08);
  crack(root, HP, HR, [[sd * 0.95, 0.1, 0.2], [sd * 0.8, -0.3, 0.5], [sd * 0.85, -0.6, 0.2]], 0.09);
  crack(root, TC, TR, [[sd * 0.3, 0.9, 0.3], [sd * 0.15, 0.7, 0.7], [sd * 0.4, 0.4, 0.9]], 0.08);
});
// BRONZE BREASTPLATE with the blazing rune-wheel core
put(root, blob(1.9, 1.5, 0.55, 1), BRZ2, [0, 6.0, -2.0], [0.15, 0, 0]);
put(root, blob(1.75, 1.35, 0.5, 1), BRZ, [0, 6.0, -2.08], [0.15, 0, 0]);
const RC = [0, 6.05, -2.62];
put(root, new T.TorusGeometry(0.95, 0.16, 5, 16), BRZ3, RC, [0.15, 0, 0]);
put(root, new T.TorusGeometry(0.7, 0.07, 4, 16), GOLD, [RC[0], RC[1], RC[2] - 0.05], [0.15, 0, 0]);
put(root, ball(0.48, 1), GOLD, [RC[0], RC[1], RC[2] + 0.05]);
put(root, ball(0.26, 1), HOT, [RC[0], RC[1], RC[2] - 0.25]);
for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; put(root, box(0.1, 0.38, 0.1), GOLD, [RC[0] + Math.cos(a) * 0.95, RC[1] + Math.sin(a) * 0.95, RC[2] - 0.18], [0, 0, a]); }
for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; rivet(root, [Math.cos(a) * 1.5, 6.0 + Math.sin(a) * 1.15, -2.45]); }
// war-belt + a plated loincloth
const belt = new T.TorusGeometry(2.05, 0.3, 4, 16); belt.rotateX(Math.PI / 2); belt.scale(1, 1, 0.9);
put(root, belt, BRZ2, [0, 3.9, 1.3]);
put(root, box(1.5, 1.6, 0.25), LEATH, [0, 3.0, -0.25], [0.12, 0, 0]);
for (let k = 0; k < 3; k++) put(root, box(1.55, 0.18, 0.3), BRZ, [0, 3.6 - k * 0.55, -0.32 + k * 0.06], [0.12, 0, 0]);
// back plate + the stone GREATSWORD strapped across the back
put(root, blob(2.1, 1.7, 0.6, 1), BRZ2, [0, 6.5, 1.85], [-0.2, 0, 0]);
const sw0 = [-2.6, 3.6, 2.7], sw1 = [2.9, 10.2, 2.3];
const swd = V(sw1[0] - sw0[0], sw1[1] - sw0[1], sw1[2] - sw0[2]);
const bl = put(root, box(1.0, swd.length(), 0.3), STONE, [(sw0[0] + sw1[0]) / 2, (sw0[1] + sw1[1]) / 2, (sw0[2] + sw1[2]) / 2]);
bl.quaternion.setFromUnitVectors(V(0, 1, 0), swd.clone().normalize());
limb(root, [sw0[0] + swd.x * 0.12, sw0[1] + swd.y * 0.12, sw0[2] - 0.17], [sw1[0] - swd.x * 0.1, sw1[1] - swd.y * 0.1, sw1[2] - 0.17], 0.07, 0.06, GOLD, 3); // rune channel
spike(root, sw1, [swd.x, swd.y, swd.z], 1.0, 0.55, STONE, 4); // point
const gd = [sw0[0] + swd.x * 0.08, sw0[1] + swd.y * 0.08, sw0[2]];
const gu = put(root, box(2.2, 0.35, 0.45), BRZ, gd); gu.quaternion.setFromUnitVectors(V(0, 1, 0), swd.clone().normalize());
limb(root, gd, [sw0[0] - swd.x * 0.1, sw0[1] - swd.y * 0.1, sw0[2]], 0.22, 0.22, LEATH, 6); // grip
put(root, ball(0.35, 1), BRZ3, [sw0[0] - swd.x * 0.11, sw0[1] - swd.y * 0.11, sw0[2]]);
[-1, 1].forEach((sd) => limb(root, [sd * 2.2, 7.6, 0.9], [-sd * 1.6, 4.4, 2.6], 0.13, 0.13, LEATH, 4)); // cross straps
// ---- SHOULDERS: granite boulders under bronze pauldrons crowned with burning WATCHTOWERS
[-1, 1].forEach((sd) => {
  put(root, blob(1.65, 1.45, 1.55, 1), GRAN3, [sd * 2.6, 6.9, -0.35]);
  const PC = [sd * 2.95, 7.85, -0.3];
  put(root, blob(1.75, 0.8, 1.7, 1), BRZ, PC, [0, 0, -sd * 0.22]);
  put(root, blob(1.8, 0.3, 1.75, 1), BRZ2, [sd * 3.1, 7.35, -0.3], [0, 0, -sd * 0.3]);
  for (let k = 0; k < 5; k++) rivet(root, [sd * (2.0 + k * 0.5), 7.55 - Math.abs(k - 2) * 0.12, -1.85]);
  // the watchtower: a round stone keep with battlements + glowing arrow-slit windows
  const TW = [sd * 3.1, 8.55, -0.3];
  put(root, new T.CylinderGeometry(0.75, 0.9, 1.6, 8), STONE, [TW[0], TW[1] + 0.6, TW[2]]);
  put(root, new T.CylinderGeometry(0.95, 0.95, 0.25, 8), STONE2, [TW[0], TW[1] + 1.45, TW[2]]);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    put(root, box(0.36, 0.42, 0.3), STONE, [TW[0] + Math.cos(a) * 0.8, TW[1] + 1.78, TW[2] + Math.sin(a) * 0.8], [0, -a, 0]);
  }
  [-1.2, -0.3, 0.6, 2.0].forEach((a) => put(root, box(0.12, 0.42, 0.1), GOLD, [TW[0] + Math.sin(a) * 0.82, TW[1] + 0.75, TW[2] - Math.cos(a) * 0.82], [0, a, 0]));
  put(root, ball(0.3, 1), EMB, [TW[0], TW[1] + 1.6, TW[2]]); // the beacon fire
  spike(root, [TW[0], TW[1] + 1.6, TW[2]], [0, 1, 0], 0.9, 0.25, GOLD, 5);
  // jagged granite spikes off the shoulder
  spike(root, [sd * 4.3, 7.4, -0.8], [sd * 1, 0.4, -0.3], 1.0, 0.3, GRAN2, 4);
  spike(root, [sd * 4.2, 7.3, 0.4], [sd * 1, 0.3, 0.4], 0.8, 0.26, GRAN2, 4);
});
// ---- ARMS (front legs): colossal knuckle-walking arms, bronze gauntlets, spiked knuckle-guards
const fist = {};
[-1, 1].forEach((sd) => {
  const A = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 2.9, 6.6, -0.6], { type: 'leg', phase: sd });
  limb(A, [sd * 2.95, 6.5, -0.6], [sd * 3.45, 4.1, -1.3], 1.05, 0.88, GRAN, 8);
  crack(A, [sd * 3.2, 5.3, -0.95], [0.95, 1.2, 0.95], [[sd * 0.9, 0.6, -0.3], [sd * 1, 0.1, -0.2], [sd * 0.85, -0.4, -0.5]], 0.08);
  put(A, ball(0.95, 1), GRAN3, [sd * 3.45, 4.1, -1.3]); // elbow
  limb(A, [sd * 3.45, 4.0, -1.35], [sd * 3.35, 1.55, -1.95], 0.95, 1.05, GRAN, 8);
  put(A, new T.CylinderGeometry(1.15, 1.08, 1.5, 8), BRZ, [sd * 3.38, 2.5, -1.7], [-0.24, 0, 0]);
  put(A, new T.CylinderGeometry(1.2, 1.2, 0.22, 8), BRZ2, [sd * 3.4, 3.2, -1.53], [-0.24, 0, 0]);
  put(A, new T.TorusGeometry(1.12, 0.07, 4, 12), GOLD, [sd * 3.38, 2.5, -1.7], [Math.PI / 2 - 0.24, 0, 0]);
  for (let k = 0; k < 3; k++) spike(A, [sd * 4.4, 2.2 + k * 0.45, -1.8 + k * 0.1], [sd, 0.25, 0], 0.75, 0.2, BRZ2, 4);
  // the fist: knuckles down on the ground, bronze knuckle-guard with spikes
  const F = [sd * 3.3, 0.95, -2.25];
  fist[sd] = F;
  put(A, blob(1.25, 0.95, 1.15, 1), GRAN2, F);
  for (let k = 0; k < 4; k++) {
    const x = F[0] + (k - 1.5) * 0.55;
    put(A, box(0.5, 0.6, 0.6), k % 2 ? GRAN3 : GRAN, [x, 0.42, F[2] - 0.85]);
    put(A, box(0.55, 0.35, 0.3), BRZ, [x, 0.95, F[2] - 1.12]);
    spike(A, [x, 1.0, F[2] - 1.25], [0, 0.35, -1], 0.6, 0.16, BRZ3, 5);
  }
  put(A, blob(0.45, 0.55, 0.5, 1), GRAN3, [F[0] - sd * 1.05, 1.0, F[2] - 0.45]); // thumb
});
// ---- LEGS (back): short, massive pillars with bronze greaves
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 1.6, 3.9, 1.8], { type: 'leg', phase: -sd });
  put(L, blob(1.2, 1.25, 1.25, 1), GRAN, [sd * 1.75, 3.5, 1.85]);
  limb(L, [sd * 1.85, 2.9, 1.9], [sd * 2.0, 0.7, 1.75], 0.95, 0.85, GRAN3, 8);
  put(L, new T.CylinderGeometry(1.0, 1.05, 1.1, 8), BRZ, [sd * 1.98, 1.4, 1.78]);
  put(L, box(0.12, 0.8, 0.1), GOLD, [sd * 1.98, 1.4, 0.72]);
  spike(L, [sd * 1.98, 1.9, 0.8], [0, 0.3, -1], 0.6, 0.18, BRZ2, 4); // knee spike
  put(L, blob(1.15, 0.45, 1.3, 1), GRAN2, [sd * 2.0, 0.42, 1.5]);
  for (let k = -1; k <= 1; k++) put(L, box(0.5, 0.55, 0.6), GRAN, [sd * 2.0 + k * 0.6, 0.3, 0.45]);
});
// ---- HEAD: a small sunken head inside a great bronze helm: burning T-visor, ember eyes, horns, stone tusks
const head = joint('Head', [0, 7.4, -1.7], { type: 'move', axis: [0, 1, 0], amp: 0.08, speed: 0.6 });
const HC = [0, 7.5, -2.4];
put(head, blob(1.05, 1.1, 1.05, 1), GRAN2, [0, 7.3, -2.1]);
put(head, blob(1.1, 1.05, 1.1, 2), BRZ, HC); // the great helm
put(head, box(2.3, 0.3, 0.4), BRZ2, [0, 7.95, -3.15], [0.1, 0, 0]); // brow ridge
put(head, box(1.3, 0.38, 0.3), DARK, [0, 7.65, -3.42]); // visor slot
put(head, box(0.36, 1.0, 0.3), DARK, [0, 7.05, -3.42]);
put(head, box(1.1, 0.12, 0.12), GOLD, [0, 7.65, -3.6]);
put(head, box(0.12, 0.8, 0.12), GOLD, [0, 7.05, -3.6]);
[-1, 1].forEach((sd) => {
  styledEye('deep', head, [sd * 0.42, 7.62, -3.48], [0, 0, -1], 0.26, 0xff7a1a, BRZ2);
  for (let k = 0; k < 3; k++) rivet(head, [sd * (0.95 - k * 0.05), 7.9 - k * 0.45, -2.95 - k * 0.05]);
  // curling bronze horns
  const hp = curvePts([[sd * 0.95, 8.0, -2.3], [sd * 1.9, 8.45, -2.1], [sd * 2.45, 9.25, -2.45], [sd * 2.3, 10.0, -3.05]], 7);
  chain(head, hp, 0.42, 0.1, BRZ3, 6);
  [2, 4].forEach((i) => put(head, new T.TorusGeometry(0.4 - i * 0.04, 0.07, 4, 10), BRZ2, hp[i], [0, Math.PI / 2, 0]));
  // stone jaw guard with up-curving tusks
  chain(head, curvePts([[sd * 0.55, 6.6, -3.2], [sd * 0.9, 6.9, -3.65], [sd * 0.95, 7.5, -3.75]], 4), 0.2, 0.05, TUSK, 5);
  put(head, box(0.3, 0.8, 0.9), BRZ2, [sd * 1.0, 7.15, -2.8], [0, sd * 0.2, 0]);
});
put(head, box(1.4, 0.45, 0.8), GRAN3, [0, 6.6, -3.0]); // stone jaw
spike(head, [0, 8.6, -2.55], [0, 1, 0.1], 0.9, 0.28, BRZ3, 5); // helm crest spike
for (let k = 0; k < 4; k++) put(head, box(0.18, 0.4, 0.5), BRZ2, [0, 8.55 - k * 0.12, -2.0 + k * 0.45], [0.3, 0, 0]); // crest fins
// (the head sits higher + further forward than drawn, so the helm rises clear of the breastplate)
head.children.forEach((o) => { o.position.y += 0.75; o.position.z -= 0.35; });
// ---- THE BOULDER RING: rune-carved boulders orbiting its waist
const OC = [0, 4.6, 0.2];
const ring = joint('Boulders', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.55 });
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + 0.3, R = 5.6;
  const p = [Math.cos(a) * R, OC[1] + (k % 2 ? 0.8 : -0.2), OC[2] + Math.sin(a) * R];
  put(ring, blob(0.7, 0.6, 0.65, 0), k % 2 ? GRAN : STONE, p, [k * 0.7, k, 0.3]);
  put(ring, box(0.1, 0.55, 0.1), GOLD, [p[0] + Math.cos(a) * 0.62, p[1], p[2] + Math.sin(a) * 0.62], [0, -a, 0]);
  [-1, 1].forEach((s2) => { // an arrow-rune: a bar with a chevron head
    const rr = put(ring, box(0.1, 0.32, 0.1), GOLD, [p[0] + Math.cos(a) * 0.64 - Math.sin(a) * s2 * 0.1, p[1] + 0.2, p[2] + Math.sin(a) * 0.64 + Math.cos(a) * s2 * 0.1]);
    rr.rotation.set(0, Math.PI / 2 - a, 0); rr.rotateX(s2 * 0.75);
  });
  put(ring, ball(0.2, 0), GRAN2, [p[0] - Math.sin(a) * 0.75, p[1] - 0.2, p[2] + Math.cos(a) * 0.75]); // a pebble trailing it
}
// ---- VFX
fx('body', [0, 6.0, 0.0], 'embers', { onPart: true, rate: 16, color: 0xffb21a, color2: 0xfff0b0 });
fx('body', [RC[0], RC[1], RC[2] - 0.4], 'sparks', { rate: 12, color: 0xffd36b, color2: 0xffffff, light: 8 });
fx('LegFP', [fist[1][0], 0.2, fist[1][2] - 0.6], 'smoke', { rate: 6, size: [0.7, 2.2], color: 0x8a7a60, color2: 0x3a3428 });
fx('body', [0, 5.0, 0.2], 'aura', { onPart: true, rate: 4, size: [2.2, 3.4], color: 0xffa21a, color2: 0x4a2a08 });
// ---- ITS OWN TRICKS (raid boss moves)
act('Siege Slam', 2.6, [
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 2.4, c: 'bump', t0: 0, t1: 1.5 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 2.4, c: 'bump', t0: 0, t1: 1.5 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0, t1: 0.95 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'bump', t0: 0.9, t1: 1.7 },
  { p: 'body', k: 'lift', a: 1.2, c: 'bump', t0: 0.1, t1: 1.1 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 12, t0: 1.3, t1: 2.5 },
  { p: 'Boulders', k: 'lift', a: 1.5, c: 'bump', t0: 1.2, t1: 2.6 },
]);
act('Titan Roar', 2.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 2.8 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.1, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 9, t0: 0.6, t1: 2.3 },
  { p: 'LegFN', k: 'rot', ax: [0, 0, 1], a: -0.8, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'LegFP', k: 'rot', ax: [0, 0, 1], a: 0.8, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'Boulders', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.8 },
]);
act('Chest Pound', 2.4, [
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.5, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.5, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'LegFN', k: 'rot', ax: [0, 1, 0], a: -0.6, c: 'wave', f: 3, t0: 0.2, t1: 2.2 },
  { p: 'LegFP', k: 'rot', ax: [0, 1, 0], a: -0.6, c: 'wave', f: 3, t0: 0.2, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'body', k: 'lift', a: 0.8, c: 'hold', t0: 0, t1: 2.4 },
]);
act('Earthshaker', 2.2, [
  { p: 'body', k: 'lift', a: 1.6, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 12, t0: 1.0, t1: 2.0 },
  { p: 'Boulders', k: 'lift', a: -1.0, c: 'bump', t0: 0.9, t1: 2.2 },
  { p: 'Boulders', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 2, c: 'ramp', t0: 0.9, t1: 2.2 },
]);
// ==== MODEL END
