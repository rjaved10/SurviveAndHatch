// META {"name":"Rain Owl","rarity":"Epic","egg":"Storm","anim":"Owl","accent":"#5fe0ff","bg":"#0e1624","cam":[0,3.6,14],"look":[0,2.9,0]}
// ==== MODEL START
// RAIN OWL (Epic, Storm): a tall, sleek storm-blue owl that stands like a cloaked sentinel. A dark heart-shaped face
// disc rimmed in glowing rain-blue, big glaring ORB eyes under heavy lids, a hooked gold beak, long horn tufts swept
// back like wind-blown feathers with glowing tips, rain-streak chevrons down its chest, long folded wings that hang
// like a cloak with glowing raindrops dripping off every primary feather, a long fanned tail with glowing tips,
// and dark talons. No cute eyes / blush / smile (Epic).
const FEA = S(0x2f4a68), FEA2 = S(0x1f3249), FEA3 = S(0x3e5e82), BELLY = S(0x5d7f9e), STREAK = S(0x34506e);
const DISC = S(0x1b2a3c), BEAK = S(0xd2a43a), BEAK2 = S(0xa77c22), TAL = S(0x14161c), LEG = S(0x46607c);
const RAIN = G(0x5fe0ff), RAIN2 = G(0xbff4ff);
const drop = (parent, p, r) => {
  put(parent, ball(r, 1), RAIN, p);
  spike(parent, [p[0], p[1] + r * 0.6, p[2]], [0, 1, 0], r * 1.4, r * 0.7, RAIN, 5);
};
// BODY: a tall egg, pale storm-grey chest with rain-streak chevrons + glowing drops on the lowest ones
const BC = [0, 2.3, 0.2];
put(root, blob(1.15, 1.6, 1.05, 2), FEA, BC);
put(root, blob(0.86, 1.25, 0.42, 2), BELLY, [0, 2.15, -0.62]);
[[0, 3.05], [-0.4, 2.65], [0.4, 2.65], [0, 2.25], [-0.45, 1.85], [0.45, 1.85], [0, 1.45]].forEach(([x, y], i) => {
  const v = new T.TorusGeometry(0.15, 0.045, 3, 6, Math.PI * 0.75);
  v.rotateZ(Math.PI * 1.125);
  const z = -0.62 - 0.42 * Math.sqrt(Math.max(0, 1 - (x / 0.86) ** 2 - ((y - 2.15) / 1.25) ** 2)) + 0.02;
  put(root, v, STREAK, [x, y, z]);
  if (i >= 4) put(root, ball(0.05, 1), RAIN2, [x, y - 0.17, z - 0.02]);
});
// TAIL: a long fan of feathers sweeping back + down, glowing tips
[-2, -1, 0, 1, 2].forEach((k) => {
  const a = [k * 0.18, 1.35, 1.0], b = [k * 0.45, 0.45, 2.15 - Math.abs(k) * 0.12];
  limb(root, a, b, 0.2, 0.17, k % 2 ? FEA2 : FEA, 5);
  spike(root, b, [k * 0.25, -0.35, 1], 0.4, 0.17, RAIN, 5);
});
// HEAD (swivels): dark face disc with a glowing rim, orb eyes under heavy lids, hooked beak, horn tufts
const head = joint('Head', [0, 3.7, 0.05], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 0.9 });
const HC = [0, 4.45, 0.0];
put(head, blob(1.15, 0.95, 1.02, 2), FEA, HC);
put(head, blob(1.0, 0.82, 0.3, 2), DISC, [0, 4.38, -0.82]);
{
  const rim = new T.TorusGeometry(1, 0.06, 4, 24, Math.PI * 1.6);
  rim.rotateZ(-Math.PI * 1.3);
  rim.scale(0.9, 0.76, 1);
  put(head, rim, RAIN, [0, 4.38, -0.99]);
}
[-1, 1].forEach((sd) => {
  styledEye('orb', head, [sd * 0.43, 4.48, -1.02], [sd * 0.28, 0, -1], 0.4, 0x5fe0ff, FEA2);
  // horn tufts: long feathers swept back by the wind, glowing tips
  [[0.62, 5.0, -0.45, 0.45, 0.78, 0.85, 1.45, 0.22], [0.82, 4.9, -0.2, 0.7, 0.6, 0.95, 1.0, 0.17]].forEach(([x, y, z, dx, dy, dz, l, r], i) => {
    const d = V(sd * dx, dy, dz).normalize();
    spike(head, [sd * x, y, z], [d.x, d.y, d.z], l, r, i ? FEA3 : FEA2, 5);
    spike(head, [sd * x + d.x * l * 0.82, y + d.y * l * 0.82, z + d.z * l * 0.82], [d.x, d.y, d.z], 0.32, r * 0.42, RAIN, 5);
  });
  // feathered cheek ruffs at the sides of the disc
  put(head, blob(0.22, 0.55, 0.3, 1), FEA3, [sd * 0.98, 4.2, -0.6], [0, sd * 0.4, sd * 0.2]);
});
// hooked beak
put(head, blob(0.17, 0.2, 0.2, 1), BEAK, [0, 4.18, -1.1]);
spike(head, [0, 4.08, -1.22], [0, -1, -0.45], 0.32, 0.12, BEAK2, 5);
// WINGS: long folded wings hanging like a cloak, primaries drip glowing rain (flap)
[-1, 1].forEach((sd) => {
  const w = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 1.0, 3.3, 0.2], { type: 'wing', sd });
  put(w, blob(0.32, 1.45, 0.85, 1), FEA2, [sd * 1.2, 2.45, 0.35], [0.12, 0, sd * 0.08]);
  put(w, blob(0.26, 0.6, 0.72, 1), FEA3, [sd * 1.28, 3.0, 0.2], [0.1, 0, sd * 0.1]); // the coverts
  [-0.45, -0.15, 0.15, 0.45].forEach((dz, i) => {
    const top = [sd * 1.28, 1.6, 0.35 + dz], tip = [sd * 1.33, 0.6 + i * 0.12, 0.55 + dz * 1.2];
    limb(w, top, tip, 0.2, 0.11, i % 2 ? FEA : FEA2, 5);
    drop(w, [tip[0], tip[1] - 0.18, tip[2]], 0.09);
  });
  // a glowing vein down the wing's edge
  chain(w, curvePts([[sd * 1.45, 3.15, -0.15], [sd * 1.5, 2.4, -0.3], [sd * 1.47, 1.6, -0.2]], 4), 0.04, 0.04, RAIN, 4);
});
// LEGS: feathered shins, dark hooked talons
[-1, 1].forEach((sd) => {
  const x = sd * 0.48;
  const L = joint(sd < 0 ? 'LegN' : 'LegP', [x, 1.0, -0.05], { type: 'leg', phase: sd });
  limb(L, [x, 1.0, -0.05], [x, 0.25, -0.15], 0.25, 0.2, LEG, 6);
  [-1, 0, 1].forEach((k) => {
    limb(L, [x, 0.15, -0.2], [x + k * 0.26, 0.1, -0.68 + Math.abs(k) * 0.12], 0.1, 0.08, BEAK2, 5);
    spike(L, [x + k * 0.3, 0.12, -0.72 + Math.abs(k) * 0.12], [k * 0.3, -0.6, -1], 0.24, 0.07, TAL, 4);
  });
  limb(L, [x, 0.15, -0.15], [x, 0.1, 0.25], 0.08, 0.07, BEAK2, 4);
  spike(L, [x, 0.1, 0.25], [0, -0.5, 1], 0.2, 0.06, TAL, 4);
});
// ---- ITS OWN TRICKS
act('Storm Cloak', 2.2, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -1.4, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 1.4, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.35, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0.2, t1: 2.0 },
]);
act('Full Swivel', 2.4, [
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 2.4, c: 'hold', t0: 0, t1: 1.2 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: -2.4, c: 'hold', t0: 1.2, t1: 2.4 },
]);
act('Downpour Shake', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 6, t0: 0, t1: 1.6 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.45, c: 'wave', f: 8, t0: 0, t1: 1.6 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.45, c: 'wave', f: 8, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 7, t0: 0.1, t1: 1.7 },
]);
act('Swoop Hop', 1.7, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0, t1: 0.4 },
  { p: 'body', k: 'lift', a: 1.8, c: 'bump', t0: 0.3, t1: 1.6 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -1.3, c: 'bump', t0: 0.3, t1: 1.6 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 1.3, c: 'bump', t0: 0.3, t1: 1.6 },
  { p: 'LegN', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0.4, t1: 1.5 },
  { p: 'LegP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0.4, t1: 1.5 },
]);
// ==== MODEL END
