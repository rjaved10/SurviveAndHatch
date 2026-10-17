// META {"name":"Ice Wolf","rarity":"Legendary","egg":"Frozen","anim":"Wolf","accent":"#6ff4ff","bg":"#0e1828","cam":[0,4.4,19],"look":[0,3.2,-0.3]}
// ==== MODEL START
// ICE WOLF (LEGENDARY): a hulking GLACIER WARLORD dire-wolf, head held high. Deep steel-blue fur under a huge
// shaggy frost mane, glacier-ice armour (faceted shoulder pauldrons and a chest plate with silver trim and a
// glowing ice gem), jagged ice-crystal clusters erupting along its spine, an ice crown of crystal spikes on its
// brow, burning cyan slit eyes, a long muzzle with an open fanged jaw glowing with frost light, ice-claw paws,
// and a heavy frost tail tipped with crystals. Extra feature: the JAW works, breathing frost.
const FUR = S(0x2f5a94), FUR2 = S(0x1f3f6e), FUR3 = S(0x4673ad), MANE = S(0xb4d8f4), MANE2 = S(0x8ec0e6);
const ICE = S(0x7ae8ff), ICE2 = S(0x3fb8e8), SIL = S(0xd2e2ef), SIL2 = S(0x9fb4c6), NOSE = S(0x141a28), FANG = P(0xf2f8ff);
const GL = G(0x6ff4ff), GL2 = G(0xbffbff), DARK = P(0x060a14);
const crystal = (parent, at, dir, len, r, mat) => {
  const g = new T.OctahedronGeometry(1, 0);
  g.scale(r, len / 2, r);
  const m = new T.Mesh(g, mat);
  const d = V(...dir).normalize();
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d);
  const q = loc(parent, at);
  m.position.set(q[0], q[1], q[2]).add(d.clone().multiplyScalar(len * 0.42));
  parent.add(m);
  return m;
};
// a cluster: a tall glowing shard with icy shards round it
const cluster = (parent, at, up, s) => {
  crystal(parent, at, up, 1.35 * s, 0.26 * s, GL);
  [[0.6, 0.2], [-0.6, -0.1], [0.1, -0.6], [-0.2, 0.6]].forEach(([a, b], i) => crystal(parent, [at[0] + a * 0.18 * s, at[1], at[2] + b * 0.18 * s], [up[0] + a, up[1], up[2] + b], (0.95 - i * 0.08) * s, 0.2 * s, i % 2 ? ICE : ICE2));
};
// ---- BODY: heavy, high-shouldered
const BC = [0, 2.95, 0.45], BR = [1.3, 1.2, 2.05];
put(root, blob(BR[0], BR[1], BR[2], 2), FUR, BC);
put(root, blob(1.4, 1.45, 1.15, 2), FUR, [0, 3.35, -1.0]); // shoulders + chest
put(root, blob(0.95, 0.5, 1.6, 1), FUR2, [0, 2.0, 0.4]); // dark belly
// FROST MANE: shaggy pale spikes all round the neck and shoulders
const MC = [0, 3.75, -1.25];
sphereDirs(120).forEach((d, i) => {
  if (d[2] > 0.45 || d[1] < -0.55) return;
  if (d[2] < -0.75 && Math.abs(d[0]) < 0.5 && d[1] < 0.3) return; // (leave the chest front for the plate)
  const base = [MC[0] + d[0] * 1.2, MC[1] + d[1] * 1.15, MC[2] + d[2] * 0.95];
  const dir = V(d[0], d[1] * 0.6 + 0.15, d[2] * 0.4 + 0.75).normalize();
  spike(root, base, [dir.x, dir.y, dir.z], 1.3 + ((i * 7) % 4) * 0.15, 0.46, i % 3 ? MANE : MANE2, 4);
});
// ice chest plate + silver trim + glowing gem
put(root, blob(0.85, 0.85, 0.3, 0), ICE2, [0, 3.0, -2.05], [0.2, 0, 0]);
put(root, blob(0.7, 0.7, 0.22, 0), ICE, [0, 3.02, -2.15], [0.2, 0, 0]);
put(root, new T.TorusGeometry(0.8, 0.07, 4, 6), SIL, [0, 3.0, -2.12], [0.2, 0, Math.PI / 6]);
put(root, new T.OctahedronGeometry(0.28, 0), GL, [0, 3.05, -2.4]);
put(root, ball(0.1, 1), GL2, [0, 3.06, -2.6]);
// glacier pauldrons
[-1, 1].forEach((sd) => {
  put(root, blob(0.85, 0.65, 0.95, 0), ICE2, [sd * 1.25, 3.85, -0.95], [0, 0, -sd * 0.45]);
  put(root, blob(0.9, 0.18, 1.0, 1), SIL2, [sd * 1.42, 3.4, -0.95], [0, 0, -sd * 0.6]);
  for (let k = 0; k < 3; k++) crystal(root, [sd * (1.45 + k * 0.08), 4.0 - k * 0.12, -1.35 + k * 0.4], [sd * 0.7, 1, 0.2 + k * 0.15], 0.95 - k * 0.15, 0.17, k % 2 ? ICE : GL);
  put(root, ball(0.12, 1), GL2, [sd * 1.82, 3.62, -1.45]);
  // silver hip plates
  put(root, blob(0.62, 0.5, 0.75, 0), ICE2, [sd * 1.1, 3.55, 1.85], [0, 0, -sd * 0.35]);
});
// ICE CLUSTERS along the spine
[[0.1, 4.0, 1.9], [0.95, 3.95, 1.7], [1.8, 3.7, 1.35], [2.45, 3.35, 0.95]].forEach(([z, y, s], i) => cluster(root, [0, y, z], [0, 1, 0.35 + i * 0.1], s));
// ---- LEGS: thick, ice claws, silver bracers on the front
[[-1.3, 'F'], [1.75, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.85, xf = sd * 0.95;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 2.4, z], { type: 'leg', phase: sd });
    if (fb === 'B') put(L, blob(0.65, 0.95, 0.85, 1), FUR, [x * 1.05, 2.35, z]);
    else put(L, blob(0.6, 0.85, 0.65, 1), FUR, [x * 1.05, 2.4, z]);
    limb(L, [x, 2.2, z], [xf, 0.4, z - 0.05], 0.45, 0.36, FUR, 7);
    put(L, blob(0.46, 0.27, 0.58, 1), FUR2, [xf, 0.27, z - 0.18]);
    [1.7, 1.25].forEach((y, k) => spike(L, [xf * 0.98, y, z + 0.25], [sd * 0.2, -0.6, 1], 0.7 - k * 0.15, 0.24, k ? MANE2 : MANE, 4)); // fur feathering
    [-1, 0, 1].forEach((c) => crystal(L, [xf + c * 0.24, 0.16, z - 0.6], [c * 0.2, -0.25, -1], 0.42, 0.08, GL2));
    if (fb === 'F') {
      put(L, new T.CylinderGeometry(0.44, 0.44, 0.5, 6), SIL, [xf * 0.98, 1.0, z - 0.04]);
      put(L, new T.OctahedronGeometry(0.15, 0), GL, [xf * 0.98, 1.0, z - 0.5]);
      crystal(L, [xf * 0.98 + sd * 0.35, 1.15, z], [sd, 0.6, 0.2], 0.55, 0.11, ICE);
    }
  });
});
// ---- TAIL: heavy frost tail with ice shards along it, crystal tip
const tail = joint('Tail', [0, 3.4, 2.4], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 1.6 });
const tp = curvePts([[0, 3.4, 2.4], [0, 3.55, 3.2], [0, 3.25, 3.9], [0, 2.65, 4.35]], 10);
tp.forEach((p, i) => {
  const t = i / (tp.length - 1);
  const r = 0.38 + 0.25 * Math.sin(Math.PI * t);
  put(tail, blob(r, r, r * 1.2, 1), t > 0.7 ? MANE : FUR, p);
  if (i % 3 === 1) crystal(tail, [p[0], p[1] + r * 0.7, p[2]], [0, 1, 0.5], 0.6, 0.12, i % 2 ? ICE : GL);
});
cluster(tail, tp[tp.length - 1], [0, -0.6, 1], 0.7);
// ---- HEAD (high + proud): long muzzle, ice crown, slit eyes, swept ears
const head = joint('Head', [0, 4.0, -1.75], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.2 });
const HC = [0, 4.75, -2.5];
put(head, blob(1.0, 0.88, 1.0, 2), FUR, HC);
put(head, blob(0.58, 0.46, 1.15, 1), FUR3, [0, 4.42, -3.6], [-0.08, 0, 0]); // upper muzzle
put(head, blob(0.5, 0.3, 0.7, 1), FUR, [0, 4.75, -3.3], [-0.25, 0, 0]); // brow-to-nose bridge
put(head, blob(0.22, 0.16, 0.16, 1), NOSE, [0, 4.62, -4.72]); // nose
put(head, blob(0.55, 0.12, 0.95, 1), MANE2, [0, 4.02, -3.65]); // upper lip
put(head, box(0.7, 0.08, 0.95), GL, [0, 3.95, -3.5]); // frost glow in the open mouth
put(head, blob(0.4, 0.28, 0.35, 1), GL2, [0, 3.95, -2.85]); // glowing throat
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 3; k++) spike(head, [sd * (0.42 - k * 0.07), 4.0, -3.5 - k * 0.35], [0, -1, -0.05], k === 0 ? 0.42 : 0.24, k === 0 ? 0.09 : 0.06, FANG, 4);
  styledEye('slit', head, [sd * 0.52, 4.95, -3.25], [sd * 0.6, 0.05, -1], 0.36, 0x6ff4ff, FUR2);
  // cheek ruff
  [0, 1, 2].forEach((k) => spike(head, [sd * 0.85, 4.55 - k * 0.2, -2.55 + k * 0.1], [sd, -0.3 - k * 0.15, 0.55], 0.75, 0.24, k % 2 ? MANE2 : MANE, 4));
  // tall ears swept back
  const ed = V(sd * 0.35, 1, 0.45).normalize();
  spike(head, [sd * 0.55, 5.3, -2.2], [ed.x, ed.y, ed.z], 1.15, 0.36, FUR, 4);
  spike(head, [sd * 0.55, 5.35, -2.32], [ed.x, ed.y, ed.z], 0.8, 0.2, MANE2, 4);
});
// ICE CROWN: a silver circlet with crystal spikes, tallest in the middle, glowing brow gem
const cr = new T.TorusGeometry(0.9, 0.09, 4, 16);
cr.rotateX(Math.PI / 2 - 0.3);
put(head, cr, SIL, [0, 5.4, -2.4]);
for (let k = -2; k <= 2; k++) {
  const a = k * 0.42;
  const b = [Math.sin(a) * 0.88, 5.45 + Math.cos(a) * 0.12, -2.4 - Math.cos(a) * 0.82];
  crystal(head, b, [Math.sin(a) * 0.35, 1, -0.25], k === 0 ? 1.4 : 1.0 - Math.abs(k) * 0.15, k === 0 ? 0.2 : 0.14, k % 2 ? ICE : GL);
}
put(head, new T.OctahedronGeometry(0.2, 0), GL2, [0, 5.32, -3.32]);
// ---- JAW (works: frost breath)
const jaw = joint('Jaw', [0, 4.05, -2.75], { type: 'move', axis: [1, 0, 0], amp: 0.08, speed: 1.1 });
put(jaw, blob(0.48, 0.2, 0.9, 1), FUR2, [0, 3.72, -3.5], [-0.18, 0, 0]);
[-1, 1].forEach((sd) => { for (let k = 0; k < 2; k++) spike(jaw, [sd * (0.3 - k * 0.08), 3.82, -3.6 - k * 0.35], [0, 1, 0.05], 0.22, 0.06, FANG, 4); });
// ---- VFX
fx('Jaw', [0, 3.9, -4.35], 'smoke', { rate: 6, size: [0.25, 1.0], speed: [0.8, 1.4], color: 0xcff6ff, color2: 0x7fcfff, accel: [0, 0.3, -0.4] });
fx('body', [0, 4.6, 1.2], 'glitter', { rate: 10, color: 0x9ff8ff, color2: 0xffffff, light: 4 });
// ---- ITS OWN TRICKS
act('Glacier Howl', 2.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.18, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.3, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 8, t0: 0.6, t1: 2.1 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0.2, t1: 2.4 },
]);
act('Frost Breath', 2.2, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0.2, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'wave', f: 0.8, t0: 0.3, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.08, c: 'hold', t0: 0, t1: 2.2 },
]);
act('Avalanche Pounce', 1.7, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0, t1: 0.55 },
  { p: 'body', k: 'lift', a: 1.5, c: 'bump', t0: 0.45, t1: 1.45 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.45, t1: 1.45 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.45, t1: 1.45 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.45, t1: 1.45 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0.9, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 10, t0: 1.4, t1: 1.7 },
]);
act('Shard Shake', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.16, c: 'wave', f: 5, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: -0.22, c: 'wave', f: 5, t0: 0, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 5, t0: 0, t1: 1.6 },
]);
// ==== MODEL END
