// META {"name":"Carnivorous Plant","rarity":"Cosmic","egg":"Jungle","anim":"Kraken","accent":"#ff4fd8","bg":"#160f24","cam":[0,3.6,15],"look":[0,3.0,0]}
// ==== MODEL START
// CARNIVOROUS PLANT: a goofy cosmic flytrap on a curving purple stem. Its round mint trap-head has magenta lips,
// rows of cream teeth and a GALAXY inside its mouth (a glowing magenta maw full of star specks), two big eyes on
// little mounds, blushing cheeks and a crest of pink tendrils with glowing tips. Purple leaves with glowing veins
// fan out at its base over curling roots it stands on. COSMIC: glowing spore bubbles orbit it on a spinning ring,
// a halo of glowing thorns turns over its head, and stardust sparkles along its stem and leaves.
const STEM = S(0x7b3fb0), STEM2 = S(0x5f2c8e), LEAF = S(0x9a5ad6), LEAF2 = S(0x7d44b8), MINT = S(0xa8e08a), MINT2 = S(0x84c86a);
const LIP = S(0xd8448f), TOOTH = S(0xf6efd8), MAW = G(0xff4fd8), SPEC = G(0xfff1c2), VEIN = G(0xd9a8ff), TIP = G(0xff7ae0);
// ROOTS: a bulb at the base and six roots curling out over the floor (it stands on these)
put(root, blob(0.95, 0.62, 0.95, 2), STEM, [0, 0.62, 0]);
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + Math.PI / 6, ca = Math.cos(a), sa = Math.sin(a);
  const pts = curvePts([[ca * 0.6, 0.55, sa * 0.6], [ca * 1.2, 0.3, sa * 1.2], [ca * 1.75, 0.2, sa * 1.75], [ca * 2.1, 0.3, sa * 2.1], [ca * 2.15, 0.55, sa * 2.15]], 7);
  chain(root, pts, 0.28, 0.08, k % 2 ? STEM : STEM2, 6);
}
// STEM: curving up and forward to the head, a glowing vine spiralling round it, stardust specks
const stem = curvePts([[0, 0.9, 0.05], [0, 2.0, 0.3], [0, 3.0, 0.1], [0, 3.7, -0.3]], 8);
chain(root, stem, 0.45, 0.34, STEM, 8);
const vine = [];
for (let i = 0; i <= 16; i++) {
  const u = i / 16, j = Math.min(Math.floor(u * 8), 7), f = u * 8 - j;
  const p = stem[j].map((v, q) => v + (stem[j + 1][q] - v) * f), r = 0.45 - u * 0.1, a = u * Math.PI * 4;
  vine.push([p[0] + Math.cos(a) * r, p[1], p[2] + Math.sin(a) * r]);
}
chain(root, vine, 0.05, 0.04, VEIN, 4);
// BASE LEAVES: purple leaves fanning out, glowing midribs (the two big front ones sway as their own parts)
const leafAt = (parent, base, a, len, tilt, mat) => {
  const d = V(Math.cos(a) * Math.cos(tilt), Math.sin(tilt), Math.sin(a) * Math.cos(tilt));
  const c = [base[0] + d.x * len * 0.55, base[1] + d.y * len * 0.55, base[2] + d.z * len * 0.55];
  const m = put(parent, blob(0.42, 0.07, len * 0.55, 1), mat, c);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d);
  const rib = [base, [base[0] + d.x * len * 0.5, base[1] + d.y * len * 0.5 + 0.08, base[2] + d.z * len * 0.5], [base[0] + d.x * len * 0.95, base[1] + d.y * len * 0.95 + 0.06, base[2] + d.z * len * 0.95]];
  chain(parent, rib, 0.045, 0.03, VEIN, 4);
  put(parent, ball(0.05, 0), SPEC, [c[0] + 0.12, c[1] + 0.09, c[2]]);
};
[[Math.PI / 2, 1.6, 0.55], [Math.PI / 2 + 1.25, 1.4, 0.65], [Math.PI / 2 - 1.25, 1.4, 0.65]].forEach(([a, len, t], i) => leafAt(root, [Math.cos(a) * 0.5, 1.05, Math.sin(a) * 0.5], a, len, t, i % 2 ? LEAF2 : LEAF));
[-1, 1].forEach((sd) => {
  const a = sd < 0 ? Math.PI + 0.55 : -0.55;
  const base = [Math.cos(a) * 0.45, 1.25, Math.sin(a) * 0.45];
  const lf = joint(sd < 0 ? 'LeafN' : 'LeafP', base, { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 1.6, phase: sd });
  leafAt(lf, base, a, 1.75, 0.6, LEAF);
});
// HEAD: the upper trap (hinged at the back), eyes on mounds, cheeks, tendril crest
const HG = [0, 4.15, 0.05]; // the hinge
const HC = [0, 4.3, -1.0];
const head = joint('Head', HG, { type: 'move', axis: [1, 0, 0], amp: 0.04, speed: 1.6 });
const up = new T.SphereGeometry(1, 16, 7, 0, Math.PI * 2, 0, Math.PI / 2);
up.scale(1.12, 0.78, 1.25);
put(head, up, MINT, HC);
put(head, blob(1.08, 0.06, 1.2, 1), S(0xb0306e), [HC[0], HC[1] + 0.02, HC[2]]); // roof of the mouth
put(head, blob(0.95, 0.3, 0.72, 1), MINT, [0, 4.28, -0.32]);
const lipU = new T.TorusGeometry(1, 0.09, 4, 28);
lipU.rotateX(Math.PI / 2);
lipU.scale(1.12, 1, 1.25);
put(head, lipU, LIP, HC);
// upper teeth round the front of the rim
for (let k = 0; k < 9; k++) {
  const a = Math.PI + 0.35 + (k / 8) * (Math.PI - 0.7);
  spike(head, [HC[0] + Math.cos(a) * 1.02, HC[1] - 0.02, HC[2] + Math.sin(a) * 1.15], [0, -1, 0], k % 2 ? 0.22 : 0.3, 0.09, TOOTH, 4);
}
[-1, 1].forEach((sd) => {
  const M = [sd * 0.45, 4.95, -1.4];
  put(head, blob(0.42, 0.4, 0.42, 1), MINT, M);
  eye(head, [sd * 0.45, 5.02, -1.8], [sd * 0.25, 0.12, -1], 0.36, 0x6a1a6a);
  const ck = put(head, flat(0.2, 0.05, 0.14, 1), P(0xff8fc0), [sd * 0.92, 4.55, -1.6]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.7, 0.3, -0.6).normalize());
  put(head, ball(0.035, 1), P(0x3a5a2a), [sd * 0.18, 4.72, -2.18]); // nostrils
});
// tendril crest sweeping back, glowing tips
[[-0.5, -0.4], [-0.25, -0.15], [0, 0.0], [0.25, -0.15], [0.5, -0.4]].forEach(([x, dz], i) => {
  const b = [x, 4.95 + (i === 2 ? 0.1 : 0), -0.75 + dz * 0.5];
  const pts = curvePts([b, [x * 1.3, b[1] + 0.6, b[2] + 0.2], [x * 1.6, b[1] + 0.95, b[2] + 0.7], [x * 1.8, b[1] + 0.9, b[2] + 1.05]], 5);
  chain(head, pts, 0.11, 0.05, i % 2 ? LIP : S(0xe85aa8), 5);
  put(head, ball(0.1, 1), TIP, pts[pts.length - 1]);
});
// JAW: the lower trap with the glowing galaxy maw and lower teeth
const jaw = joint('Jaw', HG, { type: 'move', axis: [1, 0, 0], amp: 0.07, speed: 1.6, phase: Math.PI });
const JC = [0, 3.84, -0.95];
const lo = new T.SphereGeometry(1, 16, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
lo.scale(1.02, 0.6, 1.15);
put(jaw, lo, MINT2, JC);
put(jaw, blob(0.96, 0.2, 1.08, 1), MAW, [JC[0], JC[1] + 0.02, JC[2]]);
// the hinge at the back: closes the mouth round the sides + back (only the front opens)
put(jaw, blob(0.92, 0.36, 0.75, 1), MINT2, [0, 4.02, -0.3]);
const lipL = new T.TorusGeometry(1, 0.08, 4, 28);
lipL.rotateX(Math.PI / 2);
lipL.scale(1.02, 1, 1.15);
put(jaw, lipL, LIP, JC);
for (let k = 0; k < 8; k++) {
  const a = Math.PI + 0.45 + (k / 7) * (Math.PI - 0.9);
  spike(jaw, [JC[0] + Math.cos(a) * 0.92, JC[1] + 0.02, JC[2] + Math.sin(a) * 1.04], [0, 1, 0], k % 2 ? 0.2 : 0.26, 0.08, TOOTH, 4);
}
// star specks in the maw
[[0.3, -1.2], [-0.35, -0.8], [0.05, -0.5], [-0.15, -1.45], [0.45, -0.6]].forEach(([x, z], i) => put(jaw, ball(i % 2 ? 0.06 : 0.08, 0), SPEC, [x, JC[1] + 0.2, z]));
// SPORES: glowing bubbles orbiting the plant on a slowly turning ring
const SP = [0, 2.6, 0];
const spores = joint('Spores', SP, { type: 'move', axis: [0.15, 1, 0.1], amp: 0, speed: 0, spin: 0.7 });
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2, h = Math.sin(k * 2.1) * 0.45, r = 2.65;
  const p = [SP[0] + Math.cos(a) * r, SP[1] + h, SP[2] + Math.sin(a) * r];
  put(spores, ball(0.22 - (k % 3) * 0.04, 1), k % 2 ? VEIN : TIP, p);
  put(spores, ball(0.06, 0), SPEC, [p[0] + 0.08, p[1] + 0.12, p[2] - 0.08]);
  spike(spores, [p[0], p[1] - 0.1, p[2]], [0, -1, 0], 0.22, 0.08, k % 2 ? VEIN : TIP, 4);
}
const sr = new T.TorusGeometry(2.65, 0.025, 3, 48);
sr.rotateX(Math.PI / 2);
put(spores, sr, VEIN, SP);
// HALO: a ring of glowing thorns turning over its head
const HL = [0, 6.35, -0.7];
const halo = joint('Halo', HL, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.1 });
const hr = new T.TorusGeometry(0.8, 0.06, 4, 24);
hr.rotateX(Math.PI / 2);
put(halo, hr, TIP, HL);
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  spike(halo, [HL[0] + Math.cos(a) * 0.8, HL[1], HL[2] + Math.sin(a) * 0.8], [Math.cos(a), 0.35, Math.sin(a)], 0.34, 0.1, k % 2 ? VEIN : SPEC, 4);
}
// ---- ITS OWN TRICKS
act('Chomp Chomp', 2.0, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'bump', t0: 0.65, t1: 1.25 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.65, t1: 1.25 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'bump', t0: 0.3, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 10, t0: 1.3, t1: 2.0 },
]);
act('Galaxy Gulp', 2.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.75, c: 'hold', t0: 0.1, t1: 1.8 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0.1, t1: 1.8 },
  { p: 'Spores', k: 'rot', ax: [0.15, 1, 0.1], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 1.8, t1: 2.5 },
]);
act('Leaf Wave', 1.8, [
  { p: 'LeafN', k: 'rot', ax: [0, 0, 1], a: 0.45, c: 'wave', f: 2.5, t0: 0, t1: 1.8 },
  { p: 'LeafP', k: 'rot', ax: [0, 0, 1], a: 0.45, c: 'wave', f: 2.5, t0: 0, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 1.25, t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'bump', t0: 0.4, t1: 1.4 },
]);
act('Root Bounce', 1.8, [
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 0.55 },
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0.65, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.65, t1: 1.4 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0.65, t1: 1.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'bump', t0: 0.65, t1: 1.4 },
]);
// ==== MODEL END
