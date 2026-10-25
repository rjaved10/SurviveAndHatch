// META {"name":"Raid Titan","rarity":"Mythic","egg":"Raid","anim":"Bear","accent":"#ffb21a","bg":"#14110c","cam":[17,11,-22],"look":[0,5.0,-0.2]}
// ==== MODEL START
// RAID TITAN v3 (MYTHIC RAID BOSS) - BLOCK BUILT (BLOCK_GUIDE.md). A colossal living siege-fortress: a hunched,
// knuckle-walking giant of grey granite blocks (a huge chest + back hump, hips, a paler gut) split by GLOWING
// molten-gold rune CRACKS (zigzag slabs), armoured in battered bronze: two shoulder boulders under bronze pauldrons
// crowned with crenellated stone WATCHTOWERS whose arrow-slit windows burn gold and whose beacons blaze, a great
// stepped bronze HELM with a burning T-VISOR, ember slit eyes and curling block bronze horns over a stone jaw with
// up-curving tusks, a blazing RUNE-WHEEL core in its bronze breastplate, a war-belt + plated loincloth, colossal
// arms in bronze gauntlets with side spikes ending in fists on spiked bronze knuckle-guards, short pillar legs in
// bronze greaves, a stone GREATSWORD strapped across its back, and a ring of rune-carved BOULDERS orbiting its waist.
const GRAN = S(0x4a4e58), GRAN2 = S(0x33363e), GRAN3 = S(0x5e636e), BRZ = S(0xb07a2a), BRZ2 = S(0x7a5218), BRZ3 = S(0xc8923a);
const STONE = S(0x6a6458), STONE2 = S(0x4a4438), TUSK = S(0xd8ceb0), LEATH = S(0x3a2414), DARK = P(0x060504);
const GOLD = G(0xffb21a), HOT = G(0xfff0b0), EMB = G(0xff7a1a);
// a block stretched from a to b (w wide in X, d deep)
const seg = (parent, a, b, w, d, mat) => {
  const dir = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, dir.length() + Math.min(w, d) * 0.5, d), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
  return m;
};
// a glowing rune crack: a zigzag of thin slabs on a side face at x (or a front face when x is null)
const crackX = (parent, x, pts) => { for (let i = 0; i < pts.length - 1; i++) seg(parent, [x, pts[i][0], pts[i][1]], [x, pts[i + 1][0], pts[i + 1][1]], 0.08, 0.14, GOLD); };
const rivet = (parent, p) => put(parent, box(0.2, 0.2, 0.2), BRZ3, p, [Math.PI / 4, 0, Math.PI / 4]);
// ---- TORSO: huge hunched chest + back hump, hips, a paler gut
put(root, box(4.6, 3.6, 3.4), GRAN, [0, 6.0, 0.0]);
put(root, box(4.0, 1.1, 3.0), GRAN2, [0, 8.1, 0.4]); // hunched back hump
put(root, box(3.6, 2.6, 2.8), GRAN2, [0, 4.4, 1.7]); // hips
put(root, box(3.0, 1.6, 1.0), GRAN3, [0, 4.5, -1.3]); // gut
[-1, 1].forEach((sd) => {
  crackX(root, sd * 2.33, [[7.2, -1.2], [6.6, -0.6], [6.9, 0.1], [6.2, 0.7], [5.6, 0.4], [5.0, 1.0]]);
  crackX(root, sd * 1.83, [[5.2, 1.4], [4.5, 1.9], [4.0, 2.6]]);
});
[[-1.2, 7.6, -1.73], [1.3, 5.1, -1.73]].forEach(([x, y, z]) => { seg(root, [x, y, z], [x + 0.4, y - 0.5, z], 0.12, 0.08, GOLD); seg(root, [x + 0.4, y - 0.5, z], [x + 0.1, y - 1.0, z], 0.12, 0.08, GOLD); });
// BRONZE BREASTPLATE with the blazing RUNE-WHEEL core
put(root, box(3.6, 2.8, 0.4), BRZ2, [0, 6.1, -1.85]);
put(root, box(3.3, 2.5, 0.2), BRZ, [0, 6.1, -2.05]);
const RC = [0, 6.05, -2.3];
for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; put(root, box(0.6, 0.3, 0.3), BRZ3, [RC[0] + Math.cos(a) * 0.95, RC[1] + Math.sin(a) * 0.95, RC[2]], [0, 0, a + Math.PI / 2]); }
for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; seg(root, RC, [RC[0] + Math.cos(a) * 0.8, RC[1] + Math.sin(a) * 0.8, RC[2] - 0.05], 0.12, 0.12, GOLD); }
put(root, box(0.8, 0.8, 0.3), GOLD, RC, [0, 0, Math.PI / 4]);
put(root, box(0.45, 0.45, 0.2), HOT, [RC[0], RC[1], RC[2] - 0.2], [0, 0, Math.PI / 4]);
for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; rivet(root, [Math.cos(a) * 1.55, 6.1 + Math.sin(a) * 1.15, -2.15]); }
// war-belt + a plated loincloth
put(root, box(3.8, 0.5, 3.0), BRZ2, [0, 3.35, 1.7]);
put(root, box(1.6, 1.8, 0.25), LEATH, [0, 2.6, 0.2]);
for (let k = 0; k < 3; k++) put(root, box(1.66, 0.18, 0.3), BRZ, [0, 3.2 - k * 0.55, 0.15]);
// back plate + the stone GREATSWORD strapped across the back
put(root, box(3.6, 2.6, 0.4), BRZ2, [0, 6.5, 1.85]);
const sw0 = [-2.6, 3.6, 2.4], sw1 = [2.9, 10.2, 2.4];
const swd = V(sw1[0] - sw0[0], sw1[1] - sw0[1], 0).normalize();
seg(root, [sw0[0] + swd.x * 0.9, sw0[1] + swd.y * 0.9, 2.4], sw1, 1.0, 0.3, STONE);
seg(root, [sw0[0] + swd.x * 1.3, sw0[1] + swd.y * 1.3, 2.23], [sw1[0] - swd.x * 0.5, sw1[1] - swd.y * 0.5, 2.23], 0.12, 0.06, GOLD); // rune channel
seg(root, sw1, [sw1[0] + swd.x * 0.5, sw1[1] + swd.y * 0.5, 2.4], 0.65, 0.26, STONE); // tapering point
seg(root, [sw1[0] + swd.x * 0.5, sw1[1] + swd.y * 0.5, 2.4], [sw1[0] + swd.x * 0.9, sw1[1] + swd.y * 0.9, 2.4], 0.3, 0.22, STONE2);
const gd = [sw0[0] + swd.x * 0.9, sw0[1] + swd.y * 0.9, 2.4];
const gu = put(root, box(2.2, 0.35, 0.5), BRZ, gd); gu.quaternion.setFromUnitVectors(V(0, 1, 0), swd.clone());
seg(root, gd, sw0, 0.4, 0.4, LEATH); // grip
put(root, box(0.6, 0.6, 0.6), BRZ3, sw0, [Math.PI / 4, 0, Math.PI / 4]);
[-1, 1].forEach((sd) => seg(root, [sd * 2.0, 7.6, 2.08], [-sd * 1.6, 4.4, 2.08], 0.25, 0.1, LEATH)); // cross straps
// ---- SHOULDERS: granite boulders under bronze pauldrons crowned with burning WATCHTOWERS
[-1, 1].forEach((sd) => {
  put(root, box(2.1, 2.2, 2.6), GRAN3, [sd * 2.6, 6.9, -0.35]); // (rule 8: the arm stands 0.1+ proud of it)
  put(root, box(2.6, 0.8, 2.9), BRZ, [sd * 2.95, 8.05, -0.3]);
  put(root, box(2.7, 0.3, 3.0), BRZ2, [sd * 3.0, 7.55, -0.3]);
  for (let k = 0; k < 5; k++) rivet(root, [sd * (2.0 + k * 0.45), 8.05, -1.78]);
  // the watchtower: a stone keep, a cornice, battlements, glowing arrow-slit windows, a blazing beacon
  const TW = [sd * 3.1, 8.45, -0.3];
  put(root, box(1.5, 1.7, 1.5), STONE, [TW[0], TW[1] + 0.85, TW[2]]);
  put(root, box(1.8, 0.28, 1.8), STONE2, [TW[0], TW[1] + 1.8, TW[2]]);
  [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7], [0, -0.7], [0, 0.7], [-0.7, 0], [0.7, 0]].forEach(([dx, dz]) => put(root, box(0.38, 0.42, 0.38), STONE, [TW[0] + dx, TW[1] + 2.15, TW[2] + dz]));
  put(root, box(0.14, 0.5, 0.06), GOLD, [TW[0], TW[1] + 0.95, TW[2] - 0.77]);
  put(root, box(0.06, 0.5, 0.14), GOLD, [TW[0] + sd * 0.77, TW[1] + 0.95, TW[2]]);
  put(root, box(0.06, 0.5, 0.14), GOLD, [TW[0] - sd * 0.77, TW[1] + 0.95, TW[2] + 0.35]);
  put(root, box(0.6, 0.4, 0.6), EMB, [TW[0], TW[1] + 2.05, TW[2]], [0, Math.PI / 4, 0]); // the beacon fire
  put(root, slope(0.45, 0.8, 0.45), GOLD, [TW[0], TW[1] + 2.6, TW[2]], [Math.PI / 2, 0, 0]);
  // jagged granite spikes off the shoulder
  put(root, slope(0.5, 0.5, 1.1), GRAN2, [sd * 4.35, 7.3, -0.9], [0, sd * Math.PI / 2, sd * 0.3]);
  put(root, slope(0.45, 0.45, 0.9), GRAN2, [sd * 4.3, 7.2, 0.4], [0, sd * Math.PI / 2, sd * 0.25]);
});
// ---- HEAD: a sunken stone head in a great stepped bronze helm, T-visor, ember eyes, horns, tusks
const head = joint('Head', [0, 7.4, -1.7], { type: 'move', axis: [0, 1, 0], amp: 0.08, speed: 0.6 });
const HC = [0, 8.25, -2.75];
put(head, box(1.8, 1.7, 1.8), GRAN2, [0, 7.9, -2.2]);
put(head, box(2.2, 2.1, 2.1), BRZ, HC); // the great helm
put(head, box(1.8, 0.4, 1.8), BRZ2, [0, 9.45, -2.7]);
put(head, box(1.2, 0.3, 1.2), BRZ, [0, 9.75, -2.65]);
put(head, box(2.5, 0.35, 0.45), BRZ2, [0, 8.85, -3.85]); // brow ridge
put(head, box(1.4, 0.42, 0.1), DARK, [0, 8.4, -3.83]); // T-visor
put(head, box(0.42, 1.0, 0.1), DARK, [0, 7.8, -3.83]);
put(head, box(1.5, 0.08, 0.06), GOLD, [0, 8.65, -3.87]);
put(head, box(0.08, 1.0, 0.06), GOLD, [-0.26, 7.8, -3.87]);
put(head, box(0.08, 1.0, 0.06), GOLD, [0.26, 7.8, -3.87]);
put(head, box(2.0, 1.0, 0.8), GRAN3, [0, 7.0, -3.1]); // stone jaw
[-1, 1].forEach((sd) => {
  put(head, box(0.42, 0.14, 0.06), EMB, [sd * 0.4, 8.38, -3.87], [0, 0, sd * 0.2]); // ember slit eyes
  put(head, box(0.18, 0.08, 0.05), HOT, [sd * 0.4, 8.38, -3.9], [0, 0, sd * 0.2]);
  for (let k = 0; k < 3; k++) rivet(head, [sd * 1.0, 8.9 - k * 0.5, -3.83]);
  put(head, box(0.35, 1.4, 1.6), BRZ2, [sd * 1.15, 8.0, -2.7]); // cheek guards
  // curling block bronze horns
  const hp = [[sd * 1.1, 8.85, -2.5], [sd * 1.95, 9.3, -2.3], [sd * 2.45, 10.1, -2.6], [sd * 2.3, 10.85, -3.2]];
  for (let i = 0; i < hp.length - 1; i++) seg(head, hp[i], hp[i + 1], 0.75 - i * 0.18, 0.75 - i * 0.18, BRZ3);
  put(head, box(0.75, 0.16, 0.75), BRZ2, hp[1]);
  put(head, slope(0.25, 0.25, 0.5), BRZ3, [sd * 2.2, 11.2, -3.45], [Math.PI / 2 + 0.6, 0, 0]);
  // stone tusks curving up from the jaw
  seg(head, [sd * 0.8, 6.7, -3.4], [sd * 1.0, 7.3, -3.75], 0.3, 0.3, TUSK);
  put(head, slope(0.2, 0.2, 0.5), TUSK, [sd * 1.02, 7.65, -3.8], [Math.PI / 2, 0, 0]);
});
put(head, slope(0.35, 0.4, 1.0), BRZ3, [0, 10.4, -2.7], [Math.PI / 2, 0, 0]); // helm crest spike
for (let k = 0; k < 4; k++) put(head, box(0.18, 0.4, 0.5), BRZ2, [0, 9.95 - k * 0.15, -2.2 + k * 0.4], [0.3, 0, 0]); // crest fins
// ---- ARMS (front legs): colossal knuckle-walking arms, bronze gauntlets, spiked knuckle-guards
const fist = {};
[-1, 1].forEach((sd) => {
  const A = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 2.95, 7.0, -0.6], { type: 'leg', phase: sd });
  seg(A, [sd * 2.95, 6.8, -0.6], [sd * 3.45, 4.1, -1.3], 1.8, 1.8, GRAN);
  crackX(A, sd * 3.96, [[5.9, -0.9], [5.3, -1.1], [4.8, -0.9]]);
  put(A, box(1.7, 1.6, 1.7), GRAN3, [sd * 3.45, 4.1, -1.3]); // elbow
  seg(A, [sd * 3.45, 4.0, -1.35], [sd * 3.35, 1.55, -1.95], 1.7, 1.7, GRAN);
  put(A, box(2.1, 1.5, 2.1), BRZ, [sd * 3.38, 2.5, -1.7], [-0.24, 0, 0]); // gauntlet
  put(A, box(2.2, 0.22, 2.2), BRZ2, [sd * 3.4, 3.25, -1.53], [-0.24, 0, 0]);
  put(A, box(2.16, 0.12, 2.16), GOLD, [sd * 3.38, 2.5, -1.7], [-0.24, 0, 0]);
  for (let k = 0; k < 3; k++) put(A, slope(0.35, 0.35, 0.8), BRZ2, [sd * 4.75, 2.1 + k * 0.45, -1.8 + k * 0.1], [0, -sd * Math.PI / 2, 0]);
  // the fist: knuckles down on the ground, bronze knuckle-guard with spikes, a thumb
  const F = [sd * 3.3, 0.95, -2.25];
  fist[sd] = F;
  put(A, box(2.3, 1.7, 2.0), GRAN2, F);
  for (let k = 0; k < 4; k++) {
    const x = F[0] + (k - 1.5) * 0.55;
    put(A, box(0.5, 0.6, 0.6), k % 2 ? GRAN3 : GRAN, [x, 0.3, F[2] - 1.0]);
    put(A, box(0.55, 0.35, 0.3), BRZ, [x, 0.95, F[2] - 1.12]);
    put(A, slope(0.2, 0.2, 0.6), BRZ3, [x, 1.0, F[2] - 1.5]);
  }
  put(A, box(0.8, 1.0, 0.9), GRAN3, [F[0] - sd * 1.25, 1.0, F[2] - 0.45]); // thumb
});
// ---- LEGS (back): short massive pillars, haunches standing proud of the hips (rule 8), bronze greaves
[-1, 1].forEach((sd) => {
  const x = sd * 2.05;
  const L = joint(sd < 0 ? 'LegBN' : 'LegBP', [x, 4.5, 1.8], { type: 'leg', phase: -sd });
  put(L, box(1.3, 1.8, 1.7), GRAN, [x, 3.6, 1.85]); // haunch: outer face 2.7, hips 1.8
  put(L, box(1.6, 2.4, 1.6), GRAN3, [x, 1.6, 1.8]);
  put(L, box(1.8, 1.1, 1.8), BRZ, [x, 1.4, 1.78]);
  put(L, box(0.14, 0.8, 0.06), GOLD, [x, 1.4, 0.85]);
  put(L, slope(0.3, 0.3, 0.6), BRZ2, [x, 1.95, 0.72]); // knee spike
  put(L, box(1.9, 0.6, 2.2), GRAN2, [x, 0.3, 1.5]);
  for (let k = -1; k <= 1; k++) put(L, box(0.5, 0.5, 0.5), GRAN, [x + k * 0.6, 0.25, 0.25]);
});
// ---- THE BOULDER RING: rune-carved boulders orbiting its waist
const OC = [0, 4.6, 0.2];
const ring = joint('Boulders', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.55 });
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + 0.3, R = 5.6;
  const p = [Math.cos(a) * R, OC[1] + (k % 2 ? 0.8 : -0.2), OC[2] + Math.sin(a) * R];
  put(ring, box(1.1, 1.0, 1.1), k % 2 ? GRAN : STONE, p, [0, -a, 0]);
  put(ring, box(0.9, 0.8, 0.9), k % 2 ? GRAN3 : STONE2, [p[0], p[1] + 0.3, p[2]], [0.4, -a + 0.5, 0.3]);
  // an arrow rune on its outer face
  const o = [p[0] + Math.cos(a) * 0.58, p[1], p[2] + Math.sin(a) * 0.58];
  put(ring, box(0.1, 0.55, 0.12), GOLD, o, [0, -a, 0]);
  [-1, 1].forEach((s2) => put(ring, box(0.1, 0.3, 0.12), GOLD, [o[0] - Math.sin(a) * s2 * 0.1, o[1] + 0.2, o[2] + Math.cos(a) * s2 * 0.1], [0, -a, s2 * 0.0]).rotateX(s2 * 0.75));
  put(ring, box(0.35, 0.35, 0.35), GRAN2, [p[0] - Math.sin(a) * 0.85, p[1] - 0.2, p[2] + Math.cos(a) * 0.85], [0.5, a, 0.3]); // a pebble trailing it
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
