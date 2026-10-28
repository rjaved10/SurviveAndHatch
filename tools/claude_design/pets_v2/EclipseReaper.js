// META {"name":"Eclipse Reaper","rarity":"Eternal","egg":"Shadow","anim":"Ghost","accent":"#ffb020","bg":"#07050c","cam":[12,8,-21],"look":[0,5.8,0]}
// ==== MODEL START
// ECLIPSE REAPER v3 (ETERNAL) - BLOCK BUILT (BLOCK_GUIDE.md, strong-pet rules). The wraith that swallows the sun:
// a towering four-armed spectre in stepped black robe blocks edged with old-gold trim bars, its lower body twisting
// away into a long trailing tail of shadow bars with ragged slope strips (it never touches the ground). A block hood
// with a drooping peak and a thick rim round a VOID face: two white-hot slit eyes over a tiny burning block eclipse,
// a gold ray crown and a silver crescent at the brow, a fan of gold ray slopes as a high collar. Behind its head a
// vast ECLIPSE HALO turns: a black octagon sun ringed in gold bar corona + flame slopes. Its upper right hand grips a
// great scythe (a silver moon blade of stepped bars forward, a gold sun blade back), the upper left bone claw is
// raised to call down the dark, the lower two claws cradle a black eclipse orb. A silver block crescent moon and a
// small sun circle it, forever chasing each other.
const ROBE = S(0x161220), ROBE2 = S(0x0c0a12), ROBE3 = S(0x231c33), LIN = S(0x2a1a3a);
const GOLD = S(0xc49a3a), GOLD2 = S(0x8a6a22), SILV = S(0xaab4c8), SILV2 = S(0x7a8498), BONE = S(0xcfc6b0), BONE2 = S(0x9c937c);
const VOID = P(0x020104);
const GG = G(0xffb020), GW = G(0xfff2c0), GM = G(0xbfd4ff);
// block helpers: bar = a square block from a to b; tip = a slope spike from p pointing along dir;
// slitEye = a strong pet's narrow glowing slit under a heavy brow slab (sd = side, the slit slants down to the middle)
const bar = (parent, a, b, w, mat, h) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, d.length(), h ?? w), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  return m;
};
const tip = (parent, p, dir, len, w, mat, h) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const m = put(parent, slope(w, h ?? w, len), mat, [p[0] + d.x * len / 2, p[1] + d.y * len / 2, p[2] + d.z * len / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, -1), d);
  return m;
};
const slitEye = (parent, x, y, z, sd, glow, brow, s) => {
  s = s ?? 1;
  put(parent, box(0.62 * s, 0.3 * s, 0.06), P(0x0b0710), [x, y, z], [0, 0, sd * 0.3]);
  put(parent, box(0.5 * s, 0.13 * s, 0.06), G(glow), [x, y - 0.01, z - 0.035], [0, 0, sd * 0.3]);
  put(parent, box(0.2 * s, 0.07 * s, 0.05), G(0xffffff), [x - sd * 0.06 * s, y - 0.03 * s, z - 0.06], [0, 0, sd * 0.3]);
  put(parent, box(0.78 * s, 0.2 * s, 0.3), brow, [x + sd * 0.02, y + 0.22 * s, z + 0.05], [0, 0, sd * 0.42]);
};
const add = (a, b, k) => [a[0] + b[0] * (k ?? 1), a[1] + b[1] * (k ?? 1), a[2] + b[2] * (k ?? 1)];
const nv = (d) => { const v = V(d[0], d[1], d[2]).normalize(); return [v.x, v.y, v.z]; };
// a flared sleeve from shoulder to wrist: two stepped bars, a gold cuff, ragged hem slopes
const sleeve = (A, sh, wr, w1, w2) => {
  const mid = add(sh, [wr[0] - sh[0], wr[1] - sh[1], wr[2] - sh[2]], 0.5);
  bar(A, sh, mid, w1, ROBE);
  bar(A, mid, wr, w2, ROBE3);
  const d = nv([wr[0] - sh[0], wr[1] - sh[1], wr[2] - sh[2]]);
  bar(A, add(wr, d, -0.12), add(wr, d, 0.03), w2 + 0.1, GOLD); // (runs 0.03 past the sleeve's end: the two ends were in one plane)
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => tip(A, add(wr, [a * w2 * 0.35, b * w2 * 0.35, 0]), [d[0] + a * 0.2, d[1] - 0.5, d[2]], 0.45, 0.18, ROBE2));
};
// a skeletal claw: palm + four long bony finger bars ending in slope talons
const claw = (A, at, dir, spread) => {
  put(A, box(0.5, 0.4, 0.5), BONE, at);
  const d = nv(dir), s = nv(spread);
  for (let k = -1.5; k <= 1.5; k += 1) {
    const b = add(at, s, k * 0.13);
    const m = add(b, [d[0] * 0.38 + s[0] * k * 0.08, d[1] * 0.38 + s[1] * k * 0.08, d[2] * 0.38 + s[2] * k * 0.08]);
    bar(A, b, m, 0.1, BONE2);
    tip(A, m, [d[0] + s[0] * k * 0.25, d[1] + s[1] * k * 0.25 - 0.3, d[2] + s[2] * k * 0.25], 0.34, 0.1, BONE);
  }
};
// ================= TORSO: tall, regal, robed =================
put(root, box(2.8, 2.3, 2.0), ROBE, [0, 6.1, 0.0]); // chest
[-1, 1].forEach((sd) => put(root, box(0.5, 0.5, 1.7), ROBE, [sd * 0.95, 7.35, 0.05])); // shoulders step, either side of the hood (one block ran through the hood)
put(root, box(2.1, 1.7, 1.7), ROBE3, [0, 4.85, 0.12]); // waist
[-1, 1].forEach((sd) => { // gold-edged robe front panels
  put(root, box(0.8, 2.4, 0.12), LIN, [sd * 0.5, 5.6, -1.05]);
  put(root, box(0.1, 2.44, 0.1), GOLD, [sd * 0.92, 5.6, -1.12]); // (2.44: ends were in the panel's planes)
  put(root, box(0.1, 2.44, 0.1), GOLD, [sd * 0.1, 5.6, -1.12]);
});
for (let k = 0; k < 3; k++) put(root, box(0.24, 0.24, 0.1), GOLD, [0, 6.5 - k * 0.6, -1.14], [0, 0, Math.PI / 4]); // gold sun studs
put(root, box(2.3, 0.3, 1.9), GOLD2, [0, 4.35, 0.12]); // belt
put(root, box(0.4, 0.4, 0.12), GG, [0, 4.35, -0.86], [0, 0, Math.PI / 4]);
for (let k = 0; k < 9; k++) { // the high collar: a fan of gold sun-ray slopes behind the head
  const a = -1.15 + k * (2.3 / 8);
  tip(root, [Math.sin(a) * 1.0, 7.3, 0.35 + Math.cos(a) * 0.5], [Math.sin(a) * 0.7, 1, 0.45], 1.25 - Math.abs(a) * 0.35, 0.3, k % 2 ? GOLD : GOLD2, 0.12);
}
// pauldrons: stepped dark cowls, gold trim, three ray spikes
[-1, 1].forEach((sd) => {
  put(root, box(1.2, 0.7, 1.64), ROBE3, [sd * 1.45, 6.85, 0.0], [0, 0, -sd * 0.3]); // (1.64: its front was in the shoulders' front plane)
  put(root, box(0.9, 0.35, 1.3), ROBE3, [sd * 1.35, 7.3, 0.0], [0, 0, -sd * 0.3]);
  put(root, box(1.25, 0.12, 1.65), GOLD, [sd * 1.5, 6.5, 0.0], [0, 0, -sd * 0.3]);
  [[-0.45, 0.8], [0.05, 1.0], [0.5, 0.75]].forEach(([z, l]) => tip(root, [sd * 1.75, 7.1, z], [sd * 0.9, 0.7, 0.1], l, 0.24, GOLD2));
});
// the eclipse orb cradled before its chest (black sun, gold corona)
const ORB = [0, 5.05, -2.0];
put(root, box(0.85, 0.85, 0.85), VOID, ORB, [0.6, 0.785, 0]);
put(root, box(0.95, 0.95, 0.1), GG, add(ORB, [0, 0, 0.5]), [0, 0, Math.PI / 4]); // the corona disc set just behind the black sun (it cut through it)
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  tip(root, add(ORB, [Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0]), [Math.cos(a), Math.sin(a), 0], k % 2 ? 0.3 : 0.5, 0.14, GG);
}
// ================= HEAD: a crowned hood around a void face =================
const HC = [0, 7.6, -0.2];
const head = joint('Head', [0, 7.0, -0.1], { type: 'move', axis: [0, 1, 0], amp: 0.08, speed: 0.7 });
put(head, box(1.9, 2.1, 1.9), ROBE3, HC);
put(head, box(1.6, 0.14, 1.6), ROBE3, add(HC, [0, 1.29, 0.1])); // the hood's top step, now a cap ON the gold crown band (the band was round the middle of it)
bar(head, add(HC, [0, 1.2, 0.4]), add(HC, [0, 1.45, 1.2]), 0.9, ROBE3); // drooping hood peak
bar(head, add(HC, [0, 1.45, 1.2]), add(HC, [0, 1.0, 1.75]), 0.5, ROBE3);
tip(head, add(HC, [0, 1.0, 1.75]), [0, -1, 0.4], 0.5, 0.36, ROBE3);
// the hood rim (a thick frame round the face) with a gold edge, the void inside
put(head, box(1.9, 0.35, 0.4), ROBE, add(HC, [0, 0.85, -1.0]));
put(head, box(1.9, 0.3, 0.4), ROBE, add(HC, [0, -0.95, -1.0]));
[-1, 1].forEach((sd) => {
  put(head, box(0.35, 2.1, 0.4), ROBE, add(HC, [sd * 0.78, -0.05, -1.0]));
  put(head, box(0.08, 2.1, 0.08), GOLD, add(HC, [sd * 0.96, -0.05, -1.22]));
});
put(head, box(1.95, 0.08, 0.08), GOLD, add(HC, [0, 1.04, -1.22]));
put(head, box(1.25, 1.55, 0.1), VOID, add(HC, [0, -0.05, -0.92]));
// the face in the dark: white-hot slit eyes over a tiny burning eclipse
[-1, 1].forEach((sd) => {
  put(head, box(0.56, 0.24, 0.06), GG, add(HC, [sd * 0.3, 0.25, -1.0]), [0, 0, sd * 0.32]);
  put(head, box(0.4, 0.1, 0.06), GW, add(HC, [sd * 0.29, 0.24, -1.04]), [0, 0, sd * 0.32]);
});
put(head, box(0.34, 0.34, 0.05), GG, add(HC, [0, -0.35, -1.0]), [0, 0, Math.PI / 4]);
put(head, box(0.22, 0.22, 0.05), VOID, add(HC, [0, -0.35, -1.04]), [0, 0, Math.PI / 4]);
// the sun crown: a gold band round the hood, ray slopes, a silver crescent at the brow
put(head, box(1.75, 0.2, 1.75), GOLD, add(HC, [0, 1.13, 0.1]));
for (let k = 0; k < 7; k++) {
  const a = -1.3 + k * (2.6 / 6);
  tip(head, add(HC, [Math.sin(a) * 0.8, 1.2, 0.1 - Math.cos(a) * 0.8]), [Math.sin(a) * 0.4, 1, -Math.cos(a) * 0.4], k === 3 ? 0.9 : 0.55, 0.18, k % 2 ? GOLD2 : GOLD);
}
[-1, 1].forEach((sd) => put(head, box(0.34, 0.12, 0.1), SILV, add(HC, [sd * 0.16, 0.85, -1.45]), [0, 0, sd * 0.6]));
put(head, box(0.14, 0.14, 0.08), GM, add(HC, [0, 0.78, -1.48]), [0, 0, Math.PI / 4]);
// ================= THE ECLIPSE HALO: a black sun in a blazing corona, turning =================
const HL = [0, 7.9, 1.25];
const halo = joint('Halo', HL, { type: 'move', axis: [0, 0, 1], amp: 0, speed: 0, spin: 0.45 });
put(halo, box(3.4, 1.4, 0.16), VOID, HL);
put(halo, box(1.4, 3.4, 0.16), VOID, HL);
put(halo, box(2.4, 2.4, 0.14), VOID, HL, [0, 0, Math.PI / 4]);
const ringBars = (r, n, w, mat, dz) => {
  for (let k = 0; k < n; k++) {
    const a0 = (k / n) * Math.PI * 2, a1 = ((k + 1) / n) * Math.PI * 2;
    bar(halo, add(HL, [Math.cos(a0) * r, Math.sin(a0) * r, dz]), add(HL, [Math.cos(a1) * r, Math.sin(a1) * r, dz]), w, mat);
  }
};
ringBars(1.85, 16, 0.24, GG, 0);
ringBars(2.05, 16, 0.1, GW, 0);
// the outer corona ring is broken where the gold rune diamonds sit, its ends sunk into them (it ran through them)
const RUA = (k) => (k / 6) * Math.PI * 2 + 0.26;
for (let k = 0; k < 20; k++) {
  let a0 = (k / 20) * Math.PI * 2; const a1 = ((k + 1) / 20) * Math.PI * 2;
  const P2 = (a) => add(HL, [Math.cos(a) * 2.95, Math.sin(a) * 2.95, 0.1]);
  for (let j = 0; j < 6; j++) { const a = RUA(j); if (a > a0 && a < a1) { bar(halo, P2(a0), P2(a - 0.03), 0.1, GG); a0 = a + 0.03; } }
  bar(halo, P2(a0), P2(a1), 0.1, GG);
}
let FLARE = null;
for (let k = 0; k < 20; k++) {
  const a = (k / 20) * Math.PI * 2;
  const len = [1.1, 0.6, 0.85, 0.5][k % 4];
  const p = add(HL, [Math.cos(a) * 2.08, Math.sin(a) * 2.08, 0]); // (rooted on the white ring, was through it)
  tip(halo, p, [Math.cos(a), Math.sin(a), 0], len, 0.3, k % 2 ? GW : GG, 0.12);
  if (k === 5) FLARE = add(p, [Math.cos(a) * len, Math.sin(a) * len, 0]);
}
for (let k = 0; k < 6; k++) { // gold rune diamonds on the outer ring
  const a = RUA(k);
  put(halo, box(0.28, 0.28, 0.2), GOLD, add(HL, [Math.cos(a) * 2.95, Math.sin(a) * 2.95, 0.1]), [0, 0, Math.PI / 4]);
}
// ================= FOUR ARMS =================
// upper right: grips the great scythe (silver moon blade forward, gold sun blade back)
const AP = joint('ArmP', [1.5, 6.6, -0.1], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 0.8 });
sleeve(AP, [1.5, 6.6, -0.1], [2.45, 6.25, -1.0], 0.75, 0.95);
put(AP, box(0.45, 0.55, 0.5), BONE, [2.55, 6.25, -1.25]); // fist round the staff
[0, 1, 2].forEach((k) => put(AP, box(0.6, 0.1, 0.14), BONE2, [2.55, 6.42 - k * 0.15, -1.48]));
put(AP, box(0.22, 7.6, 0.22), ROBE2, [2.55, 6.2, -1.25]); // the staff
[3.2, 5.0, 7.6, 9.2].forEach((y, k) => put(AP, box(0.32, 0.12, 0.32), k % 2 ? GOLD : SILV, [2.55, y, -1.25]));
tip(AP, [2.55, 2.4, -1.25], [0, -1, 0], 0.6, 0.2, GOLD2); // butt spike
const ST = [2.55, 10.0, -1.25];
put(AP, box(0.2, 0.8, 0.8), GOLD, ST, [Math.PI / 4, 0, 0]); // sun disc at the head (0.2 thick: its faces were in the moon blade's side planes)
put(AP, box(0.24, 0.5, 0.5), GG, ST, [Math.PI / 4, 0, 0]);
const arc = (cy, cz, R, a0, a1, n, w0, w1, mat, edge, sgn) => { // a blade of stepped bars along an arc in the YZ plane
  const pts = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * (i / n); pts.push([2.55, cy + R * Math.sin(a), cz - sgn * R * Math.cos(a)]); }
  for (let i = 0; i < n; i++) {
    const w = w0 + (w1 - w0) * (i / (n - 1));
    bar(AP, pts[i], pts[i + 1], 0.16, mat, w);
    // the glowing edge now a rim along the blade's OUTER edge (was a wider glow bar through the middle of the blade)
    const am = a0 + (a1 - a0) * ((i + 0.5) / n), rr = [0, Math.sin(am) * w / 2, -sgn * Math.cos(am) * w / 2];
    const dd = nv([pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]]);
    if (edge) bar(AP, add(add(pts[i], rr), dd, -0.03), add(add(pts[i + 1], rr), dd, 0.03), 0.12, edge, 0.1); // (0.03 past the blade block's ends: their end faces were in one plane)
  }
  return pts;
};
const MB = arc(ST[1] - 2.1, ST[2] - 0.3, 2.35, 1.7, 0.15, 7, 0.65, 0.2, SILV, GM, 1); // the moon blade: forward + down
tip(AP, MB[MB.length - 1], [0, -0.3, -1], 0.5, 0.16, SILV, 0.2);
arc(ST[1] - 1.2, ST[2] + 0.2, 1.35, Math.PI - 1.3, Math.PI - 0.05, 4, 0.45, 0.2, GOLD, GG, 1); // the sun blade: back + down
const MOONTIP = MB[MB.length - 1];
// upper left: raised, claw open, calling down the dark
const AN = joint('ArmN', [-1.5, 6.6, -0.1], { type: 'move', axis: [0, 0, 1], amp: 0.06, speed: 0.9 });
sleeve(AN, [-1.5, 6.6, -0.1], [-2.5, 7.9, -0.75], 0.75, 0.95);
put(AN, box(0.45, 0.12, 0.45), GG, [-2.62, 8.05, -0.82]);
claw(AN, [-2.65, 8.35, -0.85], [-0.2, 1, -0.4], [1, 0, 0]);
// lower pair: forward, hands cradling the eclipse orb
[-1, 1].forEach((sd) => {
  const A = joint(sd < 0 ? 'ArmN2' : 'ArmP2', [sd * 1.25, 5.55, -0.35], { type: 'move', axis: [0, 1, 0], amp: 0.04, speed: 1.0, phase: sd > 0 ? 0 : Math.PI });
  sleeve(A, [sd * 1.25, 5.55, -0.35], [sd * 1.0, 4.85, -1.45], 0.6, 0.78);
  claw(A, [sd * 0.78, 4.8, -1.75], [-sd * 0.6, 0.35, -0.6], [0, 1, 0.2]);
});
// ================= THE TRAILING SHADOW TAIL (its lower body; it never touches the ground) =================
const tail = joint('Tail', [0, 4.55, 0.15], { type: 'move', axis: [0, 1, 0], amp: 0.14, speed: 1.0 });
const TP = [[0, 4.55, 0.15], [0, 3.55, 0.35], [0.25, 2.65, 0.85], [0.15, 2.05, 1.7], [-0.25, 1.85, 2.65], [-0.5, 2.1, 3.5], [-0.35, 2.6, 4.1]];
for (let i = 0; i < TP.length - 1; i++) {
  const w = 2.04 - i * 0.32; // (2.04: the top block's sides were in the waist's side planes)
  bar(tail, TP[i], TP[i + 1], w, i % 2 ? ROBE2 : ROBE);
  if (i > 0) put(tail, box(w * 0.95, w * 0.95, w * 0.95), ROBE, TP[i]).quaternion.setFromUnitVectors(V(0, 1, 0), V(TP[i + 1][0] - TP[i - 1][0], TP[i + 1][1] - TP[i - 1][1], TP[i + 1][2] - TP[i - 1][2]).normalize()); // knuckle, turned along the tail like the bars it joins (square-on, its corners stuck out through them)
  if (i % 2 === 1) { const d = nv([TP[i + 1][0] - TP[i - 1][0], TP[i + 1][1] - TP[i - 1][1], TP[i + 1][2] - TP[i - 1][2]]); bar(tail, add(TP[i], d, -0.07), add(TP[i], d, 0.07), w + 0.08, GOLD2); }
  if (i < 4) [-1, 1].forEach((sd) => tip(tail, add(TP[i], [sd * w * 0.42, -w * 0.25, 0]), [sd * 0.35, -1, 0.5], 0.9 - i * 0.12, 0.4, i % 2 ? ROBE2 : LIN, 0.12)); // ragged robe strips
}
tip(tail, TP[TP.length - 1], [-0.1, 0.8, 0.6], 0.6, 0.35, ROBE);
[[0.9, 3.6, -0.5], [-0.95, 3.2, -0.35], [0.85, 2.5, 0.3], [-0.75, 2.2, 1.3], [0.5, 2.0, 2.2]].forEach((p) => put(tail, box(0.16, 0.16, 0.16), GW, p, [0.785, 0, 0.785])); // star-flecks
const TT = TP[TP.length - 1];
// ================= THE SUN AND MOON: circling it, chasing each other =================
const OC = [0, 5.4, 0.2];
const OA = V(0.25, 1, 0.15).normalize();
const orbit = joint('Orbit', OC, { type: 'move', axis: [+OA.x.toFixed(4), +OA.y.toFixed(4), +OA.z.toFixed(4)], amp: 0, speed: 0, spin: 0.7 });
const of = new T.Group(); of.position.set(...loc(orbit, OC)); orbit.add(of);
of.quaternion.setFromUnitVectors(V(0, 1, 0), OA);
const MOON = [4.1, 0, 0];
for (let i = 0; i < 5; i++) { // the crescent moon: stepped blocks along an arc
  const a = -1.2 + i * 0.6, s = 1 - Math.abs(i - 2) * 0.25;
  put(of, box(0.36 * s, 0.4, 0.3 * s + 0.1), SILV, [MOON[0] + Math.cos(a) * 0.65, MOON[1] + Math.sin(a) * 0.65, 0], [0, 0, a]);
}
put(of, box(0.2, 0.2, 0.2), GM, [MOON[0] + 0.4, 0, 0.2], [0.785, 0.785, 0]);
const SUN = [-4.1, 0.3, 0];
put(of, box(0.7, 0.7, 0.7), GG, SUN, [0.785, 0.785, 0]);
put(of, box(0.5, 0.5, 0.5), GW, SUN);
for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; tip(of, add(SUN, [Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0]), [Math.cos(a), Math.sin(a), 0], 0.35, 0.14, GG); }
root.updateMatrixWorld(true);
const MOONW = (() => { const v = V(...MOON).applyMatrix4(of.matrixWorld); return [v.x, v.y, v.z]; })();
// ================= VFX (6) =================
fx('Halo', FLARE, 'flame', { color: 0xffb020, color2: 0xfff2c0, rate: 16, size: [0.5, 0.1], spread: 30, light: 8 });
fx('Head', add(HC, [0, 0.1, -1.15]), 'embers', { color: 0xffb020, color2: 0xfff2c0, rate: 10, light: 5 });
fx('Tail', TT, 'smoke', { onPart: true, color: 0x1a1428, color2: 0x050308, rate: 6, size: [0.6, 1.8] });
fx('Tail', TT, 'souls', { color: 0xffc860, color2: 0x6a3aff, rate: 8, spread: 40 });
fx('body', ORB, 'lightning', { color: 0xffb020, color2: 0xffffff, rate: 10, size: [0.28, 0.08], speed: [2, 4], light: 5 });
fx('Orbit', MOONW, 'stars', { color: 0xbfd4ff, color2: 0xffffff, rate: 6, light: 4 });
// ---- ITS OWN TRICKS
act('Total Eclipse', 3.0, [
  { p: 'body', k: 'lift', a: 1.6, c: 'hold', t0: 0, t1: 3.0 },
  { p: 'Halo', k: 'rot', ax: [0, 0, 1], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 3.0 },
  { p: 'Halo', k: 'lift', a: 0.8, c: 'hold', t0: 0, t1: 3.0 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0, t1: 2.8 },
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'hold', t0: 0, t1: 2.8 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0.2, t1: 2.8 },
  { p: 'Orbit', k: 'rot', ax: [+OA.x.toFixed(4), +OA.y.toFixed(4), +OA.z.toFixed(4)], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 3.0 },
]);
act('Reaping Arc', 2.0, [
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: -1.1, c: 'bump', t0: 0.6, t1: 1.5 },
  { p: 'ArmP', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'bump', t0: 0.6, t1: 1.5 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: -0.5, c: 'bump', t0: 0.5, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'bump', t0: 0.6, t1: 1.5 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'bump', t0: 0.6, t1: 1.8 },
]);
act('Moonfall', 2.6, [
  { p: 'Orbit', k: 'rot', ax: [+OA.x.toFixed(4), +OA.y.toFixed(4), +OA.z.toFixed(4)], a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Orbit', k: 'lift', a: 1.5, c: 'bump', t0: 0, t1: 2.6 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.6, t1: 1.8 },
  { p: 'body', k: 'lift', a: -0.4, c: 'bump', t0: 1.0, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.04, c: 'wave', f: 12, t0: 1.2, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.8, t1: 2.0 },
]);
act('Corona Burst', 2.4, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'Halo', k: 'rot', ax: [0, 0, 1], a: -Math.PI * 8, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'ArmN2', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'ArmP2', k: 'rot', ax: [0, 1, 0], a: -0.6, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 2, t0: 0, t1: 2.4 },
]);
// ==== MODEL END
