// META {"name":"Frost Owl","rarity":"Rare","egg":"Frozen","anim":"Owl","accent":"#8feaff","bg":"#141c2a","cam":[0,3.0,11],"look":[0,2.3,0]}
// ==== MODEL START
// FROST OWL (Rare, Frozen): a round little snowball owl in icy blue, a soft frosty face disc with huge shiny eyes,
// a tiny gold beak and rosy cheeks, a chunky red knitted scarf with a striped tail, fluffy feathered feet with gold
// talons. Its ear tufts are glowing ICE CRYSTALS and a glowing snowflake shines on its belly.
const FEA = S(0x86b8ea), FEA2 = S(0x6496d0), FACE = S(0xd2e5f8), FACE2 = S(0xb7d0ee), BEAK = S(0xf2b84a), BEAK2 = S(0xd8962a);
const SCARF = S(0xd8404a), SCARF2 = S(0xb02c38), WOOL = S(0xf4ecdf);
const ICE = G(0x8feaff), ICE2 = G(0x5fd0ff), FLAKE = G(0xbff6ff);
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
// BODY: a round snowball, a pale belly with little chevron feathers + a glowing snowflake
const BC = [0, 1.8, 0.1];
put(root, blob(1.35, 1.4, 1.25, 2), FEA, BC);
put(root, blob(0.98, 1.05, 0.5, 2), FACE, [0, 1.62, -0.85]);
[[-0.35, 2.05], [0.35, 2.05], [-0.6, 1.55], [0.6, 1.55], [-0.35, 1.05], [0.35, 1.05], [0, 0.85]].forEach(([x, y]) => {
  const v = new T.TorusGeometry(0.1, 0.035, 3, 6, Math.PI * 0.7);
  v.rotateZ(Math.PI * 1.15);
  const z = -0.85 - 0.5 * Math.sqrt(Math.max(0, 1 - (x / 0.98) ** 2 - ((y - 1.62) / 1.05) ** 2)) + 0.02;
  put(root, v, FACE2, [x, y, z]);
});
const SF = [0, 1.55, -1.36];
for (let k = 0; k < 3; k++) {
  put(root, box(0.62, 0.08, 0.06), FLAKE, SF, [0, 0, (k * Math.PI) / 3]);
  [-1, 1].forEach((e) => {
    const a = (k * Math.PI) / 3, cx = Math.cos(a) * 0.22 * e, cy = Math.sin(a) * 0.22 * e;
    put(root, box(0.16, 0.05, 0.05), FLAKE, [SF[0] + cx, SF[1] + cy, SF[2] - 0.01], [0, 0, a + Math.PI / 2]);
  });
}
put(root, ball(0.08, 1), FLAKE, [SF[0], SF[1], SF[2] - 0.03]);
// TAIL: a short fan of feathers
[-1, 0, 1].forEach((k) => put(root, blob(0.25, 0.12, 0.55, 1), FEA2, [k * 0.3, 0.95, 1.42], [0.5, k * 0.35, 0]));
// SCARF: a chunky knitted ring round the neck + a striped tail hanging down one side
const sc = new T.TorusGeometry(1.0, 0.32, 6, 18);
sc.rotateX(Math.PI / 2);
put(root, sc, SCARF, [0, 2.85, -0.05]);
for (let k = 0; k < 9; k++) { // knit ribs
  const a = (k / 9) * Math.PI * 2;
  put(root, blob(0.09, 0.3, 0.14, 1), SCARF2, [Math.cos(a) * 1.18, 2.85, -0.05 + Math.sin(a) * 1.1], [0, -a, 0]);
}
[0, 1, 2, 3].forEach((i) => put(root, box(0.55, 0.36, 0.16), i % 2 ? WOOL : SCARF, [0.82, 2.42 - i * 0.35, -1.02 + i * 0.03], [0.05, 0.4, 0.12]));
[-1, 0, 1].forEach((k) => limb(root, [0.82 + k * 0.17, 1.25, -0.93], [0.82 + k * 0.19, 1.02, -0.91], 0.04, 0.03, SCARF2, 4)); // fringe
// HEAD (turns - owls look around): round head, face disc, huge eyes, little beak, crystal ear tufts
const head = joint('Head', [0, 3.0, -0.1], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 1.1 });
const HC = [0, 3.7, -0.15];
put(head, blob(1.32, 1.08, 1.15, 2), FEA, HC);
put(head, blob(1.1, 0.85, 0.35, 2), FACE, [0, 3.62, -0.98]);
[-1, 1].forEach((sd) => {
  put(head, blob(0.48, 0.46, 0.16, 1), FACE2, [sd * 0.48, 3.66, -1.17]); // eye rings
  eye(head, [sd * 0.48, 3.68, -1.3], [sd * 0.25, 0.05, -1], 0.42, 0x1a3a6a);
  const ck = put(head, flat(0.17, 0.05, 0.12, 1), P(0xff9fb8), [sd * 0.92, 3.22, -0.98]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.6, -0.1, -0.8).normalize());
  // a soft feathered brow sweeping up into the tuft
  put(head, blob(0.5, 0.12, 0.2, 1), FEA2, [sd * 0.55, 4.24, -0.95], [0, 0, sd * 0.35]);
  // ICE-CRYSTAL EAR TUFTS
  crystal(head, [sd * 0.85, 4.3, -0.55], [sd * 0.45, 1, 0.15], 1.5, 0.28, ICE);
  crystal(head, [sd * 0.6, 4.4, -0.3], [sd * 0.15, 1, 0.3], 1.0, 0.2, ICE2);
  crystal(head, [sd * 1.05, 4.1, -0.3], [sd * 0.9, 0.7, 0.2], 0.8, 0.18, ICE2);
});
put(head, cone(0.17, 0.42, 5), BEAK, [0, 3.3, -1.3], [-Math.PI * 0.82, 0, 0]);
put(head, ball(0.15, 1), BEAK2, [0, 3.42, -1.26]);
// WINGS: round wings with feather fingers (flap)
[-1, 1].forEach((sd) => {
  const w = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 1.2, 2.55, 0.15], { type: 'wing', sd });
  put(w, blob(0.32, 1.0, 0.8, 1), FEA2, [sd * 1.4, 1.85, 0.2], [0.1, 0, sd * 0.15]);
  [-0.35, 0, 0.35].forEach((dz) => put(w, blob(0.15, 0.36, 0.16, 1), FEA, [sd * (1.55 - Math.abs(dz) * 0.2), 0.95 + Math.abs(dz) * 0.4, 0.25 + dz], [dz * 0.5, 0, sd * 0.25]));
});
// LEGS: fluffy feathered feet with gold talons
[-1, 1].forEach((sd) => {
  const x = sd * 0.55;
  const L = joint(sd < 0 ? 'LegN' : 'LegP', [x, 0.7, -0.2], { type: 'leg', phase: sd });
  put(L, blob(0.38, 0.34, 0.4, 1), FACE2, [x, 0.42, -0.3]);
  [-1, 0, 1].forEach((k) => {
    put(L, blob(0.12, 0.1, 0.24, 1), BEAK, [x + k * 0.2, 0.1, -0.68 + Math.abs(k) * 0.06], [0, k * 0.3, 0]);
    spike(L, [x + k * 0.24, 0.1, -0.88 + Math.abs(k) * 0.08], [k * 0.3, -0.5, -1], 0.16, 0.06, BEAK2, 4);
  });
});
// ---- ITS OWN TRICKS
act('Owl Swivel', 2.2, [
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 1.6, c: 'hold', t0: 0, t1: 1.0 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: -1.6, c: 'hold', t0: 1.0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.2, c: 'bump', t0: 0.8, t1: 1.4 },
]);
act('Snow Flutter', 1.8, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -1.1, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 1.1, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 6, t0: 0.2, t1: 1.6 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'wave', f: 6, t0: 0.2, t1: 1.6 },
  { p: 'body', k: 'lift', a: 1.3, c: 'bump', t0: 0.2, t1: 1.7 },
]);
act('Puff Up', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 5, t0: 0, t1: 1.4 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.35, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'lift', a: 0.2, c: 'bump', t0: 0, t1: 1.6 },
]);
act('Curious Tilt', 1.8, [
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.45, c: 'hold', t0: 0, t1: 0.9 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: -0.45, c: 'hold', t0: 0.9, t1: 1.8 },
  { p: 'body', k: 'lift', a: 0.35, c: 'bump', t0: 0.7, t1: 1.1 },
]);
// ==== MODEL END
