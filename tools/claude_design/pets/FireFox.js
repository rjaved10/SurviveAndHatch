// META {"name":"Fire Fox","rarity":"Epic","egg":"Volcano","anim":"Fox","accent":"#ff7a1a","bg":"#2a1410","cam":[0,3.6,14],"look":[0,2.6,0.3]}
// ==== MODEL START
// FIRE FOX (Epic, Volcano): a sturdy scarlet fox with charcoal socks and ear-backs, standing proud. Its huge tail
// IS a living flame - a red core licked by tongues of glowing orange + gold fire - and a ruff of flame-feather
// fur flares round its neck. Narrow burning slit eyes under charcoal brows, glowing ember stripes on its cheeks,
// flame-tipped ears, and glowing ember cracks running down its charcoal socks to hot claws.
const RED = S(0xd8401c), RED2 = S(0xa82a10), RED3 = S(0xe85a28), ORA = S(0xf28a3a), CHAR = S(0x2a1a18), CHAR2 = S(0x3d2622);
const NOSE = P(0x120a08), FL = G(0xff7a1a), FL2 = G(0xffd34a), EMB = G(0xff5a10);
// BODY: sturdy, orange chest + belly
const BC = [0, 2.05, 0.3];
put(root, blob(1.0, 0.92, 1.5, 2), RED, BC);
put(root, blob(0.75, 0.8, 0.5, 1), ORA, [0, 1.95, -0.92]);
put(root, blob(0.7, 0.38, 1.15, 1), ORA, [0, 1.38, 0.25]);
put(root, blob(0.72, 0.78, 0.7, 1), RED, [0, 2.6, -0.95]); // neck
// FLAME RUFF: flame-feather fur round the neck, flaring up + back, glowing tips
for (let k = 0; k < 9; k++) {
  const a = Math.PI * (-0.1 + (k / 8) * 1.2); // over the top + down the sides
  const base = [Math.cos(a) * 0.72, 2.75 + Math.sin(a) * 0.62, -0.7];
  const d = V(Math.cos(a) * 0.7, Math.sin(a) * 0.6 + 0.3, 1.1).normalize();
  const len = 0.85 + (k % 2) * 0.2;
  spike(root, base, [d.x, d.y, d.z], len, 0.38, k % 2 ? RED2 : RED3, 6);
  spike(root, [base[0] + d.x * len * 0.7, base[1] + d.y * len * 0.7, base[2] + d.z * len * 0.7], [d.x, d.y, d.z], 0.45, 0.14, k % 2 ? FL : FL2, 5);
}
// TAIL: a living flame - a red core with glowing tongues of fire licking up + back
const tail = joint('Tail', [0, 2.3, 1.65], { type: 'move', axis: [0, 1, 0], amp: 0.35, speed: 2.8 });
const tp = curvePts([[0, 2.3, 1.65], [0, 2.45, 2.4], [0, 3.1, 3.0], [0, 4.0, 3.2], [0, 4.85, 2.9]], 10);
tp.forEach((p, i) => {
  const t = i / (tp.length - 1);
  const r = 0.3 + Math.sin(Math.min(t * 1.2, 1) * Math.PI * 0.8) * 0.42;
  put(tail, ball(r, 1), i % 3 === 2 ? RED3 : RED, p);
  if (i >= 2) { // big tongues of fire licking up off the sides + back
    [-1, 1].forEach((sd) => {
      const d = V(sd * (i % 2 ? 0.6 : 0.4), 0.85, i % 2 ? 0.2 : 0.5).normalize();
      spike(tail, [p[0] + sd * r * 0.45, p[1] - r * 0.3, p[2]], [d.x, d.y, d.z], 1.0 + t * 0.6, r * 0.8, i % 2 ? FL : EMB, 6);
      spike(tail, [p[0] + sd * r * 0.5, p[1] - r * 0.1, p[2] - 0.08], [d.x, d.y, d.z], 0.7 + t * 0.3, r * 0.42, FL2, 6);
    });
    const d = V(0, 0.6, 1).normalize();
    spike(tail, [p[0], p[1] - r * 0.3, p[2] + r * 0.4], [d.x, d.y, d.z], 0.9 + t * 0.4, r * 0.65, i % 4 === 1 ? FL2 : FL, 6);
  }
});
{
  const tip = tp[tp.length - 1];
  spike(tail, tip, [0, 1, -0.3], 1.4, 0.55, FL, 6);
  spike(tail, [tip[0], tip[1] + 0.1, tip[2] - 0.05], [0, 1, -0.3], 0.75, 0.24, FL2, 6);
}
// LEGS: red tops, charcoal socks with glowing ember cracks, hot claw tips
const leg = (L, top, foot, r) => {
  limb(L, top, [foot[0], 0.95, foot[2] + (top[2] - foot[2]) * 0.3], r, r * 0.88, RED, 6);
  limb(L, [foot[0], 1.05, foot[2] + (top[2] - foot[2]) * 0.3], [foot[0], 0.25, foot[2]], r * 0.92, r * 0.85, CHAR, 6);
  chain(L, [[foot[0] - 0.02, 0.95, foot[2] - r * 0.85], [foot[0] + 0.06, 0.65, foot[2] - r * 0.85], [foot[0] - 0.04, 0.4, foot[2] - r * 0.85]], 0.035, 0.035, EMB, 4);
  put(L, blob(r * 1.05, 0.17, r * 1.45, 1), CHAR2, [foot[0], 0.16, foot[2] - 0.12]);
  [-1, 0, 1].forEach((t) => spike(L, [foot[0] + t * r * 0.55, 0.12, foot[2] - 0.12 - r * 1.3], [0, -0.3, -1], 0.16, 0.06, FL2, 4));
};
[-1, 1].forEach((sd) => {
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.5, 1.75, -0.75], { type: 'leg', phase: sd });
  leg(F, [sd * 0.5, 1.8, -0.75], [sd * 0.52, 0, -0.9], 0.31);
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 0.58, 2.0, 1.05], { type: 'leg', phase: -sd });
  put(B, blob(0.48, 0.68, 0.66, 1), RED, [sd * 0.62, 1.8, 1.1]);
  leg(B, [sd * 0.64, 1.45, 1.35], [sd * 0.64, 0, 1.22], 0.31);
});
// HEAD (tilts): sharp snout, burning slit eyes, ember cheek stripes, flame-tipped ears
const head = joint('Head', [0, 2.85, -1.2], { type: 'move', axis: [0, 0, 1], amp: 0.07, speed: 1.5 });
const HC = [0, 3.3, -1.6];
put(head, blob(0.98, 0.82, 0.9, 2), RED, HC);
put(head, blob(0.46, 0.34, 0.62, 1), RED3, [0, 3.06, -2.35]); // snout
put(head, blob(0.4, 0.2, 0.52, 1), ORA, [0, 2.86, -2.28]); // pale jaw
[-1, 1].forEach((sd) => put(head, blob(0.36, 0.42, 0.42, 1), ORA, [sd * 0.58, 2.98, -1.95])); // cheek fluff
put(head, blob(0.15, 0.12, 0.11, 1), NOSE, [0, 3.18, -2.95]);
put(head, ball(0.035, 1), P(0xffffff), [0.04, 3.25, -3.04]);
put(head, box(0.34, 0.035, 0.04), P(0x3a1208), [0, 2.92, -2.85]);
[-1, 1].forEach((sd) => {
  styledEye('slit', head, [sd * 0.4, 3.45, -2.27], [sd * 0.5, 0.1, -1], 0.3, 0xffa21a, CHAR);
  // ember stripes on the cheeks (three each, sweeping back)
  [0, 1, 2].forEach((j) => {
    const m = put(head, box(0.42 - j * 0.08, 0.05, 0.05), EMB, [sd * (0.88 + j * 0.02), 3.2 - j * 0.16, -1.85 + j * 0.1]);
    m.rotation.set(0, sd * 0.9, sd * 0.25);
  });
  // ears: flat charcoal-backed blades with flame tips (twitch)
  const e = joint(sd < 0 ? 'EarN' : 'EarP', [sd * 0.5, 3.85, -1.5], { type: 'move', axis: [1, 0, 0], amp: 0.1, speed: 2.4, phase: sd });
  const ed = V(sd * 0.42, 1, 0.15).normalize();
  const base = [sd * 0.5, 3.75, -1.5];
  const slab = (from, len, rad, depth, mat) => {
    const g = cone(rad, len, 6); g.scale(1, 1, depth);
    const m = put(e, g, mat, [from[0] + ed.x * len / 2, from[1] + ed.y * len / 2, from[2] + ed.z * len / 2]);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), ed);
  };
  slab(base, 1.45, 0.58, 0.5, CHAR);
  slab([base[0], base[1] + 0.05, base[2] - 0.1], 1.2, 0.48, 0.4, RED);
  slab([base[0] + ed.x * 0.1, base[1] + 0.1, base[2] - 0.2], 0.95, 0.3, 0.2, P(0xff9a6a));
  spike(e, [base[0] + ed.x * 1.1, base[1] + ed.y * 1.1, base[2] + ed.z * 1.1], [ed.x, ed.y, ed.z - 0.2], 0.6, 0.16, FL, 5);
});
// ---- ITS OWN TRICKS
act('Blaze Pounce', 1.7, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0, t1: 0.45 },
  { p: 'body', k: 'lift', a: 1.8, c: 'bump', t0: 0.4, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'hold', t0: 0.9, t1: 1.6 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.5, t1: 1.4 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.5, t1: 1.4 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0.4, t1: 1.5 },
]);
act('Tail Flare', 2.0, [
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.8, c: 'wave', f: 2, t0: 0, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'hold', t0: 0.1, t1: 1.9 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: -0.6, c: 'hold', t0: 0.2, t1: 1.8 },
]);
act('Fire Twirl', 1.5, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 2, c: 'ramp', t0: 0, t1: 1.3 },
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0, t1: 1.3 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'hold', t0: 0, t1: 1.4 },
]);
act('Ember Shake', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.16, c: 'wave', f: 6, t0: 0, t1: 1.4 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: -0.25, c: 'wave', f: 6, t0: 0, t1: 1.5 },
  { p: 'EarN', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'wave', f: 7, t0: 0, t1: 1.5 },
  { p: 'EarP', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'wave', f: 7, t0: 0, t1: 1.5 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 6, t0: 0, t1: 1.5 },
]);
// ==== MODEL END
