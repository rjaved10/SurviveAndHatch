// META {"name":"Diamond Wolf","rarity":"Cosmic","egg":"Crystal","anim":"Wolf","accent":"#ffd34a","bg":"#0a0c14","cam":[0,4.4,21],"look":[0,3.6,-0.2]}
// ==== MODEL START
// DIAMOND WOLF (COSMIC): a colossal dire wolf of living stone, shoulders towering, head slung low to hunt.
// Gunmetal hide split by molten GOLD veins, a huge MANE OF DIAMOND SHARDS bristling round its neck and
// shoulders, diamond spines down its back, diamond gauntlets and claws, a crystal brush tail. A long wolf
// muzzle snarling open on a gold-lit throat, rows of diamond fangs, burning gold slit eyes under heavy brows
// and diamond shard ears. Cut diamonds orbit it on a ring and a crown of diamond spikes spins above its back.
const HIDE = S(0x1f2232), HIDE2 = S(0x13151f), HIDE3 = S(0x2c3046), DIA = S(0xb4c6f2), DIA2 = S(0x8a98d8), DIA3 = S(0xd2c2f0);
const CLAW = S(0x10121a), DARK = P(0x04050a);
const GG = G(0xffd34a), GW = G(0xfff6d8), GL = G(0xb8a8ff);
const along = (a, d, s) => [a[0] + d[0] * s, a[1] + d[1] * s, a[2] + d[2] * s];
const nrm = (d) => { const v = V(d[0], d[1], d[2]).normalize(); return [v.x, v.y, v.z]; };
// a diamond shard: a long faceted spike with a thin gold core
const shard = (parent, p, dir, len, r, k, core) => {
  const d = nrm(dir);
  const o = new T.OctahedronGeometry(1, 0); o.scale(r, len / 2, r * 0.8);
  const m = put(parent, o, k % 3 === 0 ? DIA3 : k % 2 ? DIA : DIA2, along(p, d, len * 0.45));
  m.quaternion.setFromUnitVectors(V(0, 1, 0), V(...d));
  if (core) { const o2 = new T.OctahedronGeometry(1, 0); o2.scale(r * 0.35, len * 0.38, r * 0.35); const m2 = put(parent, o2, GG, along(p, d, len * 0.5)); m2.quaternion.setFromUnitVectors(V(0, 1, 0), V(...d)); }
};
// a cut gem (table + crown + pavilion), point down
const gem = (parent, p, r, mat, rot) => {
  const g = new T.Group(); g.position.set(...loc(parent, p)); if (rot) g.rotation.set(...rot); parent.add(g);
  const c = new T.Mesh(new T.CylinderGeometry(r * 0.6, r, r * 0.4, 8), mat); c.position.y = r * 0.2; g.add(c);
  const b = new T.Mesh(new T.ConeGeometry(r, r * 1.1, 8), mat); b.rotation.x = Math.PI; b.position.y = -r * 0.55; g.add(b);
  return g;
};
// a molten gold vein over an ellipsoid surface
const vein = (parent, C, R, ds, w) => chain(parent, ds.map((d) => { const u = V(...d).normalize(); return [C[0] + u.x * (R[0] + 0.02), C[1] + u.y * (R[1] + 0.02), C[2] + u.z * (R[2] + 0.02)]; }), w, w, GG, 4);
// ---- BODY: towering shoulders, deep chest, tapering to lean hips
const CH = [0, 3.75, -0.75], CR = [1.45, 1.45, 1.3];
put(root, blob(CR[0], CR[1], CR[2], 2), HIDE, CH);
put(root, blob(1.15, 1.1, 1.35, 1), HIDE, [0, 3.45, 0.6]);
put(root, blob(1.1, 1.05, 0.95, 1), HIDE3, [0, 3.4, 1.55]); // hips
put(root, blob(0.9, 0.7, 1.4, 1), HIDE2, [0, 2.75, 0.2]); // under-belly
[-1, 1].forEach((sd) => {
  vein(root, CH, CR, [[sd, -0.3, 0.3], [sd * 0.95, 0.05, 0.1], [sd * 0.85, 0.35, 0.35], [sd * 0.6, 0.7, 0.15]], 0.065);
  vein(root, CH, CR, [[sd * 0.95, 0.05, 0.1], [sd * 0.9, -0.1, -0.4]], 0.05);
  vein(root, [0, 3.45, 0.6], [1.15, 1.1, 1.35], [[sd, 0.1, -0.3], [sd * 0.9, 0.3, 0.2], [sd * 0.95, -0.05, 0.6]], 0.055);
  vein(root, [0, 3.4, 1.55], [1.1, 1.05, 0.95], [[sd * 0.8, 0.5, -0.2], [sd * 0.95, 0.15, 0.3], [sd * 0.7, -0.3, 0.7]], 0.05);
});
// diamond spines down the back
[[0.15, 4.5, 1.2], [0.85, 4.35, 1.0], [1.5, 4.25, 0.85], [2.05, 4.0, 0.6]].forEach(([z, y, l], i) => {
  shard(root, [0, y, z], [0, 1, 0.55], l, 0.22, i, true);
  [-1, 1].forEach((sd) => shard(root, [sd * 0.55, y - 0.25, z + 0.1], [sd * 0.7, 1, 0.45], l * 0.6, 0.14, i + 1, false));
});
// THE DIAMOND MANE: shards bristling out round the neck + shoulders, longest on top
const MC = [0, 4.3, -1.35];
sphereDirs(46).forEach((d, i) => {
  if (d[2] > 0.55 || d[1] < -0.45) return;
  const out = [d[0], d[1] + 0.25, d[2] + 0.7];
  const base = [MC[0] + d[0] * 1.15, MC[1] + d[1] * 1.0, MC[2] + d[2] * 0.85];
  const len = 1.0 + Math.max(0, d[1]) * 1.0 + (i % 3) * 0.15;
  shard(root, base, out, len, 0.2 + (i % 2) * 0.04, i, i % 2 === 0);
});
put(root, blob(1.1, 1.0, 0.95, 1), HIDE3, MC); // the neck under the mane
// ---- LEGS: thick, wolf-jointed, diamond gauntlets + diamond claws
[[-0.95, 'F'], [1.6, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.9;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 3.3, z], { type: 'leg', phase: fb === 'F' ? sd : -sd });
    if (fb === 'F') {
      put(L, blob(0.6, 0.85, 0.7, 1), HIDE3, [x * 1.05, 3.1, z]);
      chain(L, [[x * 1.05, 3.0, z], [x * 1.1, 1.6, z - 0.15], [x * 1.1, 0.42, z - 0.05]], 0.44, 0.3, HIDE, 7);
    } else {
      put(L, blob(0.65, 0.95, 0.8, 1), HIDE3, [x * 1.05, 3.0, z + 0.05]);
      chain(L, [[x * 1.05, 2.8, z], [x * 1.1, 1.55, z + 0.55], [x * 1.1, 0.42, z + 0.25]], 0.45, 0.3, HIDE, 7);
    }
    const fz = fb === 'F' ? z - 0.05 : z + 0.25;
    // diamond gauntlet: a ring of shards round the shin
    put(L, new T.CylinderGeometry(0.42, 0.46, 0.55, 8), DIA2, [x * 1.1, 1.0, fz]);
    put(L, new T.TorusGeometry(0.44, 0.06, 4, 10), GG, [x * 1.1, 1.3, fz], [Math.PI / 2, 0, 0]);
    shard(L, [x * 1.1 + sd * 0.35, 1.15, fz], [sd * 1, 0.7, 0.3], 0.75, 0.14, 1, true); // gauntlet spike
    put(L, blob(0.5, 0.26, 0.62, 1), HIDE2, [x * 1.1, 0.26, fz - 0.2]); // paw
    [-0.45, -0.15, 0.15, 0.45].forEach((a) => {
      const b = [x * 1.1 + Math.sin(a) * 0.42, 0.2, fz - 0.2 - Math.cos(a) * 0.52];
      const o = new T.OctahedronGeometry(1, 0); o.scale(0.09, 0.26, 0.09);
      const m = put(L, o, DIA, [b[0] + Math.sin(a) * 0.1, 0.16, b[2] - 0.15]);
      m.quaternion.setFromUnitVectors(V(0, 1, 0), V(Math.sin(a) * 0.4, -0.25, -1).normalize());
    });
  });
});
// ---- TAIL (sways): a crystal brush of shards
const tail = joint('Tail', [0, 3.7, 2.35], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 1.6 });
const TP = curvePts([[0, 3.75, 2.3], [0, 3.85, 3.0], [0, 3.55, 3.7], [0, 3.0, 4.15]], 5);
chain(tail, TP, 0.36, 0.2, HIDE, 6);
TP.slice(1).forEach((p, i) => {
  [-1, 0, 1].forEach((k) => shard(tail, p, [k * 0.8, 0.75 - i * 0.2, 0.6], 0.8 - i * 0.08, 0.15, i + k + 2, k === 0));
});
shard(tail, TP[TP.length - 1], [0, -0.4, 1], 1.0, 0.2, 0, true);
// ---- HEAD (low, hunting): long wolf skull, snarling open jaw, diamond fangs, gold slit eyes, shard ears
const head = joint('Head', [0, 4.25, -2.0], { type: 'move', axis: [0, 1, 0], amp: 0.1, speed: 0.9 });
const HC = [0, 4.0, -2.7];
put(head, blob(0.98, 0.82, 1.0, 2), HIDE, HC);
put(head, blob(0.52, 0.46, 1.15, 1), HIDE3, [0, 3.8, -3.75], [-0.08, 0, 0]); // long wolf muzzle
put(head, blob(0.24, 0.18, 0.18, 1), DARK, [0, 3.98, -4.88]); // nose
put(head, box(0.36, 0.14, 1.2), DIA2, [0, 4.22, -3.7], [-0.15, 0, 0]); // diamond nose ridge
limb(head, [0, 3.25, -2.75], [0, 2.85, -4.3], 0.4, 0.2, HIDE2, 7); // dropped lower jaw
put(head, blob(0.38, 0.14, 0.75, 1), GG, [0, 3.28, -3.35], [0.3, 0, 0]); // gold-lit throat
for (let i = 0; i <= 6; i++) { // diamond fangs
  const t = -1.0 + i * (2.0 / 6);
  const o = new T.OctahedronGeometry(1, 0); o.scale(0.08, i === 1 || i === 5 ? 0.32 : 0.18, 0.08);
  put(head, o, DIA3, [Math.sin(t) * 0.42, 3.35, -3.7 - Math.cos(t) * 0.95]);
  const o2 = new T.OctahedronGeometry(1, 0); o2.scale(0.07, 0.16, 0.07);
  put(head, o2, DIA3, [Math.sin(t) * 0.34, 3.05, -3.6 - Math.cos(t) * 0.75]);
}
[-1, 1].forEach((sd) => {
  styledEye('slit', head, [sd * 0.55, 4.25, -3.38], [sd * 0.5, 0.1, -1], 0.27, 0xffd34a, DIA2);
  put(head, box(0.28, 0.06, 0.06), DARK, [sd * 0.3, 4.0, -4.35], [0, 0, sd * 0.45]); // snarl wrinkles
  put(head, box(0.24, 0.06, 0.06), DARK, [sd * 0.34, 3.9, -4.15], [0, 0, sd * 0.45]);
  shard(head, [sd * 0.62, 4.6, -2.45], [sd * 0.4, 1, 0.25], 1.7, 0.28, 1, true); // tall shard ears
  shard(head, [sd * 0.85, 3.75, -2.3], [sd * 1, -0.1, 0.6], 0.75, 0.15, 2, false); // cheek shards
  vein(head, HC, [0.98, 0.82, 1.0], [[sd * 0.7, 0.5, -0.6], [sd * 0.9, 0.1, -0.2], [sd * 0.85, -0.3, 0.1]], 0.045);
});
[-1, 0, 1].forEach((k) => shard(head, [k * 0.28, 4.7, -2.8 + Math.abs(k) * 0.2], [k * 0.3, 0.6, 1], 1.0 - Math.abs(k) * 0.2, 0.17, k + 3, k === 0)); // forehead crest
// ---- CUT DIAMONDS (orbit)
const OC = [0, 3.4, 0.2];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], spin: 0.65 });
const og = new T.TorusGeometry(4.0, 0.045, 3, 44); og.rotateX(Math.PI / 2); og.rotateZ(-0.2);
put(orbit, og, GL, OC);
const DM = [];
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + 0.3;
  const p = [Math.cos(a) * 4.0 * Math.cos(-0.2), OC[1] + Math.cos(a) * 4.0 * Math.sin(-0.2), OC[2] + Math.sin(a) * 4.0];
  DM.push(p);
  gem(orbit, p, k % 2 ? 0.42 : 0.32, k % 2 ? DIA3 : DIA, [0.3, a, 0.2]);
  put(orbit, ball(0.1, 0), GW, [p[0], p[1] + 0.25, p[2]]);
}
// ---- DIAMOND CROWN (spins) above its shoulders
const CC = [0, 7.0, -0.9];
const crown = joint('Halo', CC, { type: 'move', axis: [0, 1, 0], spin: -1.0 });
const cr = new T.TorusGeometry(1.2, 0.08, 4, 24); cr.rotateX(Math.PI / 2);
put(crown, cr, GG, CC);
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2;
  const p = [CC[0] + Math.cos(a) * 1.2, CC[1], CC[2] + Math.sin(a) * 1.2];
  shard(crown, p, [Math.cos(a) * 0.2, 1, Math.sin(a) * 0.2], k % 2 ? 0.7 : 1.0, 0.16, k, false);
}
// ---- VFX
fx('Orbit', DM[0], 'glitter', { onPart: true, color: 0xffffff, color2: 0xb8a8ff, rate: 10 });
fx('body', [0, 5.0, -1.3], 'sparks', { color: 0xffd34a, color2: 0xfff6d8, rate: 8, speed: [1.2, 2.5], light: 5 });
fx('Halo', CC, 'stars', { onPart: true, color: 0xfff6d8, color2: 0xffd34a, rate: 6 });
fx('body', [0, 3.5, 0.2], 'aura', { onPart: true, color: 0xffc23a, color2: 0x2a1a4a, rate: 4 });
fx('Head', [0, 3.2, -3.9], 'embers', { color: 0xffd34a, color2: 0xffffff, rate: 10, spread: 30, accel: [0, 0.5, -1.0], light: 6 });
// ---- ITS OWN TRICKS
act('Shatter Howl', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.85, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 9, t0: 0.5, t1: 2.0 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Halo', k: 'lift', a: 0.9, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0, t1: 2.3 },
]);
act('Crystal Lunge', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'body', k: 'lift', a: 1.2, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.5, t1: 1.0 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'bump', t0: 0.9, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 12, t0: 1.3, t1: 1.8 },
]);
act('Gem Storm', 2.4, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.2, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Orbit', k: 'lift', a: 1.4, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 3, t0: 0, t1: 2.4 },
]);
act('Bristle Snarl', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.25, c: 'wave', f: 2.5, t0: 0.2, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 10, t0: 0.3, t1: 1.5 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0, t1: 1.8 },
]);
// ==== MODEL END
