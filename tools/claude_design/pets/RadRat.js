// META {"name":"Rad Rat","rarity":"Legendary","egg":"Wasteland","anim":"Bunny","accent":"#7dff2a","bg":"#10140a","cam":[0,3.8,16],"look":[0,2.6,0]}
// ==== MODEL START
// RAD RAT (LEGENDARY): the mutant RAT KING of the wasteland, crouched on huge hopping hind legs. Scruffy dark fur
// with glowing green mutation pustules and veins, rusty scrap armour with hazard stripes and rivets, a glowing
// toxic canister strapped to its back with tubes into its body, a crown of rusty bolts round a bottle-cap rim with
// a glowing toxic shard, big ragged ears with nut earrings, burning green slit eyes, long yellowed incisors.
// Its extra feature: a long, segmented TAIL ringed with glowing bands, ending in a spiked toxic barb.
const FUR = S(0x5a4a32), FUR2 = S(0x3e3222), FUR3 = S(0x6e5c40), SKIN = S(0x9a7a7a), SKIN2 = S(0x7a5c5c);
const RUST = S(0x8a4a22), RUST2 = S(0x5e3014), HAZ = S(0xe8c020), MET = S(0x4b4f58), MET2 = S(0x2e3138), TOOTH = P(0xf0e0a0), DARK = P(0x0a0806);
const TOX = G(0x7dff2a), TOX2 = G(0xd0ff7a), TOX3 = G(0x3adf1a);
const surf = (C, R, d, out) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const n = V(u.x / R[0], u.y / R[1], u.z / R[2]).normalize();
  const p = V(C[0] + u.x * R[0], C[1] + u.y * R[1], C[2] + u.z * R[2]).add(n.clone().multiplyScalar(out || 0));
  return { p: [p.x, p.y, p.z], n: [n.x, n.y, n.z] };
};
// ---- BODY: hunched, front raised
const BC = [0, 2.35, 0.45], BR = [1.2, 1.2, 1.75];
put(root, blob(BR[0], BR[1], BR[2], 2), FUR, BC, [0.25, 0, 0]);
const CC = [0, 2.85, -0.75], CR = [1.05, 1.05, 0.9];
put(root, blob(CR[0], CR[1], CR[2], 2), FUR, CC);
put(root, blob(0.75, 0.6, 1.3, 1), FUR3, [0, 1.6, 0.2]); // belly
// scruffy fur spikes over the back
sphereDirs(60).forEach((d, i) => {
  if (d[1] < 0.15 || d[2] < -0.6) return;
  const b = [BC[0] + d[0] * BR[0] * 0.95, BC[1] + d[1] * BR[1] * 0.95 + d[2] * 0.3, BC[2] + d[2] * BR[2] * 0.95];
  spike(root, b, [d[0] * 0.6, 0.6, d[2] * 0.4 + 0.7], 0.6, 0.2, i % 3 ? FUR2 : FUR3, 4);
});
// glowing mutation pustules + veins
[[0.9, 0.25, 0.2, 0.2], [-0.95, 0.1, 0.45, 0.17], [0.7, -0.2, 0.75, 0.14], [-0.6, 0.5, -0.1, 0.13], [1.0, -0.1, -0.35, 0.12], [-0.85, -0.3, -0.5, 0.15]].forEach(([x, y, z, r]) => {
  const s = surf(BC, BR, [x, y, z], -0.04);
  put(root, ball(r, 1), TOX, s.p);
  put(root, ball(r * 0.5, 0), TOX2, [s.p[0] + s.n[0] * r * 0.6, s.p[1] + s.n[1] * r * 0.6, s.p[2] + s.n[2] * r * 0.6]);
});
[-1, 1].forEach((sd) => chain(root, [[sd * 1.0, 2.9, -0.4], [sd * 1.18, 2.4, 0.0], [sd * 1.12, 2.0, 0.55], [sd * 1.05, 1.6, 0.8]].map((p) => surf(BC, BR, [p[0], p[1] - BC[1], p[2] - BC[2]], 0.0).p), 0.05, 0.04, TOX3, 4));
// RUSTY SCRAP ARMOUR: shoulder plates with hazard stripes (yellow + dark bars) + rivets
[-1, 1].forEach((sd) => {
  put(root, blob(0.7, 0.18, 0.8, 0), RUST, [sd * 0.95, 3.55, -0.75], [0, 0, -sd * 0.55]);
  for (let k = 0; k < 4; k++) put(root, box(0.16, 0.06, 0.62), k % 2 ? MET2 : HAZ, [sd * (0.75 + k * 0.13), 3.72 - k * 0.09, -0.75], [0, 0, -sd * 0.55]);
  [-0.4, 0.4].forEach((z) => put(root, ball(0.06, 0), MET, [sd * 1.35, 3.25, -0.75 + z]));
  spike(root, [sd * 1.25, 3.5, -0.85], [sd * 0.8, 0.8, 0], 0.45, 0.11, MET, 4);
});
// TOXIC CANISTER strapped on the back, tubes into the body
const CN = [0, 3.85, 0.65];
put(root, new T.CylinderGeometry(0.42, 0.42, 1.2, 10), TOX, CN, [0.35, 0, 0]);
put(root, new T.CylinderGeometry(0.47, 0.47, 0.2, 10), MET2, [CN[0], CN[1] + 0.58, CN[2] - 0.2], [0.35, 0, 0]);
put(root, new T.CylinderGeometry(0.47, 0.47, 0.2, 10), MET2, [CN[0], CN[1] - 0.58, CN[2] + 0.2], [0.35, 0, 0]);
[-1, 0, 1].forEach((k) => put(root, box(0.06, 1.0, 0.06), MET, [Math.sin(k * 2.1) * 0.46, CN[1], CN[2] + Math.cos(k * 2.1) * 0.46], [0.35, 0, 0]));
spike(root, [CN[0], CN[1] + 0.68, CN[2] - 0.24], [0, 1, -0.35], 0.3, 0.12, RUST, 5);
const strap = new T.TorusGeometry(1.22, 0.09, 4, 16);
put(root, strap, RUST2, [0, 2.4, 0.75], [0.25, 0, 0]);
put(root, box(0.3, 0.3, 0.12), MET, [0, 1.2, 0.45], [0.25, 0, 0]); // buckle
[-1, 1].forEach((sd) => chain(root, [[sd * 0.3, CN[1] - 0.45, CN[2] + 0.25], [sd * 0.75, 3.0, 0.9], [sd * 1.0, 2.5, 0.75]], 0.07, 0.07, MET2, 5));
// ---- HIND LEGS: big hopping haunches, long feet
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 0.9, 1.75, 1.05], { type: 'leg', phase: sd });
  put(L, blob(0.65, 0.85, 0.95, 1), FUR, [sd * 0.95, 1.55, 1.05]);
  limb(L, [sd * 0.98, 1.0, 1.4], [sd * 1.02, 0.3, 1.15], 0.3, 0.24, FUR2, 6);
  put(L, blob(0.34, 0.18, 0.85, 1), SKIN2, [sd * 1.02, 0.18, 0.55]);
  [-1, 0, 1].forEach((c) => spike(L, [sd * 1.02 + c * 0.14, 0.12, -0.25], [c * 0.15, -0.3, -1], 0.24, 0.06, DARK, 4));
  put(L, new T.TorusGeometry(0.3, 0.06, 4, 8), RUST, [sd * 1.0, 0.65, 1.3], [Math.PI / 2, 0, 0]);
});
// ---- FRONT LEGS: thin clawed arms, rusty bracers
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.65, 2.3, -1.05], { type: 'leg', phase: sd });
  put(L, blob(0.38, 0.5, 0.42, 1), FUR, [sd * 0.68, 2.2, -1.1]);
  limb(L, [sd * 0.68, 2.1, -1.1], [sd * 0.78, 0.3, -1.4], 0.24, 0.18, FUR3, 6);
  put(L, blob(0.24, 0.16, 0.32, 1), SKIN, [sd * 0.8, 0.16, -1.55]);
  [-1, 0, 1].forEach((c) => spike(L, [sd * 0.8 + c * 0.1, 0.1, -1.8], [c * 0.15, -0.3, -1], 0.2, 0.045, DARK, 4));
  put(L, new T.CylinderGeometry(0.24, 0.26, 0.4, 7), RUST, [sd * 0.75, 0.85, -1.31]);
  put(L, ball(0.07, 1), TOX, [sd * 0.75, 0.85, -1.56]);
});
// ---- TAIL: long, segmented, glowing bands, spiked toxic barb
const tail = joint('Tail', [0, 2.0, 2.15], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.2 });
const tp = curvePts([[0, 2.0, 2.1], [0, 1.6, 3.0], [0, 1.6, 3.9], [0, 2.3, 4.6], [0, 3.3, 4.75], [0, 4.1, 4.35]], 16);
for (let i = 0; i < tp.length - 1; i++) limb(tail, tp[i], tp[i + 1], 0.24 - i * 0.011, 0.23 - i * 0.011, i % 2 ? SKIN : SKIN2, 6);
for (let i = 3; i < tp.length - 1; i += 3) {
  const r = put(tail, new T.TorusGeometry(0.24 - i * 0.011, 0.05, 4, 10), TOX, tp[i]);
  r.quaternion.setFromUnitVectors(V(0, 0, 1), V(tp[i + 1][0] - tp[i - 1][0], tp[i + 1][1] - tp[i - 1][1], tp[i + 1][2] - tp[i - 1][2]).normalize());
}
const TT = tp[tp.length - 1];
put(tail, new T.OctahedronGeometry(0.28, 0).scale(1, 1.6, 1), TOX, [TT[0], TT[1] + 0.25, TT[2] - 0.1]);
[[1, 0.3, 0], [-1, 0.3, 0], [0, 0.3, 1], [0, 1, -0.4]].forEach((d) => spike(tail, TT, d, 0.45, 0.08, MET, 4));
// ---- HEAD: long snout, incisors, slit eyes, ragged ears, bolt crown
const head = joint('Head', [0, 3.25, -1.35], { type: 'move', axis: [0, 1, 0], amp: 0.14, speed: 1.6 });
const HC = [0, 3.75, -1.9], HR = [0.92, 0.82, 0.92];
put(head, blob(HR[0], HR[1], HR[2], 2), FUR, HC);
put(head, blob(0.5, 0.42, 0.95, 1), FUR3, [0, 3.48, -2.85], [-0.15, 0, 0]); // snout
put(head, blob(0.2, 0.15, 0.15, 1), SKIN2, [0, 3.55, -3.78]); // nose
put(head, ball(0.06, 0), TOX, [0, 3.62, -3.9]);
put(head, blob(0.36, 0.14, 0.55, 1), FUR2, [0, 3.05, -2.75], [-0.2, 0, 0]); // lower jaw
[-1, 1].forEach((sd) => {
  put(head, box(0.15, 0.42, 0.1), TOOTH, [sd * 0.085, 3.0, -3.5], [-0.15, 0, 0]); // big yellowed incisors
  styledEye('slit', head, [sd * 0.45, 3.95, -2.62], [sd * 0.6, 0.1, -1], 0.32, 0x7dff2a, FUR2);
  [0.05, -0.08].forEach((dy) => limb(head, [sd * 0.38, 3.5 + dy, -3.4], [sd * 1.2, 3.55 + dy * 2.5, -3.2], 0.02, 0.015, FUR2, 3)); // whiskers
  // ragged ears: thin round discs with a notch, a nut earring
  const e = put(head, new T.CylinderGeometry(0.62, 0.62, 0.1, 9), FUR2, [sd * 0.95, 4.55, -1.6]);
  e.rotation.set(Math.PI / 2, 0, sd * 0.5); e.rotateX(0.35);
  const ei = put(head, new T.CylinderGeometry(0.46, 0.46, 0.1, 9), SKIN, [sd * 0.93, 4.53, -1.66]);
  ei.rotation.set(Math.PI / 2, 0, sd * 0.5); ei.rotateX(0.35);
  put(head, new T.TorusGeometry(0.1, 0.045, 4, 6), MET, [sd * 1.45, 4.15, -1.7], [0, sd * 1.1, 0]);
  limb(head, [sd * 0.62, 3.65, -2.55], [sd * 0.9, 3.45, -2.1], 0.035, 0.03, TOX3, 3); // a glowing scar vein
});
// BOLT CROWN: a rusty bottle-cap rim, rusty bolts as spikes, a glowing toxic shard
const cap = new T.CylinderGeometry(0.62, 0.66, 0.24, 14, 1, true);
put(head, cap, RUST, [0, 4.6, -1.95], [-0.1, 0, 0]);
for (let k = 0; k < 14; k++) { // the crimped edge
  const a = (k / 14) * Math.PI * 2;
  put(head, box(0.1, 0.2, 0.08), k % 2 ? RUST2 : HAZ, [Math.cos(a) * 0.66, 4.52, -1.95 + Math.sin(a) * 0.66], [0, -a, 0]);
}
for (let k = 0; k < 5; k++) {
  const a = Math.PI / 2 + (k - 2) * 0.6 + Math.PI;
  const b = [Math.cos(a) * 0.56, 4.7, -1.95 + Math.sin(a) * 0.56];
  put(head, new T.CylinderGeometry(0.07, 0.07, 0.55 + (k === 2 ? 0.2 : 0), 6), MET, [b[0], b[1] + 0.28, b[2]]);
  put(head, new T.CylinderGeometry(0.14, 0.14, 0.1, 6), MET2, [b[0], b[1] + 0.6 + (k === 2 ? 0.2 : 0), b[2]]);
}
put(head, new T.OctahedronGeometry(0.22, 0).scale(1, 1.8, 1), TOX, [0, 5.05, -2.0]);
// ---- VFX
fx('Head', [0, 2.95, -3.55], 'drip', { rate: 5, color: 0x7dff2a, color2: 0x3adf1a, light: 3 });
fx('body', [CN[0], CN[1] + 0.85, CN[2] - 0.3], 'bubbles', { rate: 5, color: 0xb8ff6a, color2: 0x7dff2a });
// ---- ITS OWN TRICKS
act('Toxic Hop', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'bump', t0: 0, t1: 0.45 },
  { p: 'body', k: 'lift', a: 2.0, c: 'bump', t0: 0.35, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0.35, t1: 1.4 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0.35, t1: 1.4 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0.35, t1: 1.4 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0.35, t1: 1.4 },
]);
act('Gnaw', 1.6, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 9, t0: 0.15, t1: 1.45 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 1.6 },
]);
act('Barb Whip', 1.6, [
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 1.2, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
]);
act('Rad Rage', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.4, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.3, c: 'wave', f: 3, t0: 0.2, t1: 2.0 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -1.3, c: 'wave', f: 3, t0: 0.2, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 10, t0: 0.5, t1: 1.8 },
]);
// ==== MODEL END
