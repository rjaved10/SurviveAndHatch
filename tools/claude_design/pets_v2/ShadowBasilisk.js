// META {"name":"Shadow Basilisk","rarity":"Secret","egg":"Jungle","anim":"Cobra","accent":"#b45cff","bg":"#07120a","cam":[12,7.5,-15],"look":[0,3.2,0.4]}
// ==== MODEL START
// SHADOW BASILISK v3 (Secret) - BLOCK BUILT (BLOCK_GUIDE.md, strong-pet rules). The jungle's king of serpents: a
// heavy, low-slung block lizard body on four sprawled clawed legs (hip / shoulder blocks proud of the body) whose rear
// half turns into a great SERPENT COIL of blocks piled on the ground, the tail rising out of it in a spade-bladed
// rattle. A long S-necked serpent head: flat wedge skull, gaping jaws of fang spires over a violet venom throat, a
// forked tongue, a CROWN OF HORNS and THREE PETRIFYING EYES burning violet. Behind the head a HUGE SPIKED FRILL (its
// own joint) fans out like a war-banner of black spines and jungle-green membrane blocks, rimmed in violet fire and
// painted with glowing false eyes. Dark jungle-green + black scales, violet rune cracks, black dorsal blades with
// glowing cores, and petrified stone shards circle it.
const GRN = S(0x163020), GRN2 = S(0x0d1c12), GRN3 = S(0x24482a), MOSS = S(0x3a5a26), BLK = S(0x0e0e12), BLK2 = S(0x1b1a22);
const BELLY = S(0x4a5a2a), BELLY2 = S(0x36441e), BONE = S(0xd8cfba), STONE = S(0x6b6672), STONE2 = S(0x46424e);
const TONG = S(0x5a1a5e), DARK = P(0x050408);
const VIO = G(0xb45cff), VIO2 = G(0xe6c2ff), VIO3 = G(0x7a2dff), EYE = G(0xc77dff);
const add = (a, b, k) => [a[0] + b[0] * (k ?? 1), a[1] + b[1] * (k ?? 1), a[2] + b[2] * (k ?? 1)];
// a SPIRE: n stacked blocks shrinking along dir from base p (a stepped brick taper: blades, horns, fangs, claws)
const spire = (parent, mat, p, w, h, dir, n) => {
  const g = new T.Group(); const q = loc(parent, p);
  g.position.set(q[0], q[1], q[2]);
  g.quaternion.setFromUnitVectors(V(0, 1, 0), V(dir[0], dir[1], dir[2]).normalize());
  parent.add(g);
  const k = n || 4;
  for (let i = 0; i < k; i++) {
    const m = new T.Mesh(box(w * (1 - i / k), h / k + 0.02, w * (1 - i / k)), mat);
    m.position.set(0, (i + 0.5) * h / k, 0); g.add(m);
  }
  return g;
};
// ext (optional): how far past each end it runs, x its thickness (default 0.25)
const seg = (parent, a, b, w, h, mat, ext) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, h, d.length() + Math.min(w, h) * 2 * (ext ?? 0.25)), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
};
// a black blade whose violet glowing core burns out of its tip (the core used to sit wholly INSIDE the blade - unseen,
// its base face fighting the blade's - now it grows out of the blade's end, a little narrower)
const blade = (parent, base, dir, len, w) => {
  spire(parent, BLK, base, w, len * 0.82, dir, 3);
  const D = V(dir[0], dir[1], dir[2]).normalize();
  spire(parent, VIO3, add(base, [D.x, D.y, D.z], len * 0.8), w * 0.28, len * 0.2, dir, 1);
};
// ================= BODY: heavy low lizard torso =================
put(root, box(2.7, 1.9, 3.6), GRN, [0, 1.8, 0.35]);
put(root, box(2.4, 1.8, 1.2), GRN, [0, 2.0, -1.5]); // chest / shoulders
put(root, box(2.1, 0.3, 3.6), BELLY, [0, 0.82, 0.1]);
for (let k = 0; k < 5; k++) put(root, box(1.7 - Math.abs(k - 2) * 0.12, 0.08, 0.3), BELLY2, [0, 0.65, -1.0 + k * 0.6]); // belly scutes
put(root, box(2.0, 0.14, 3.4), GRN2, [0, 2.8, 0.2]); // darker back
for (let k = 0; k < 6; k++) {
  const z = -1.4 + k * 0.62;
  [-1, 1].forEach((sd) => put(root, box(0.7, 0.1, 0.32), k % 2 ? GRN3 : MOSS, [sd * 0.55, 2.86, z], [0, sd * 0.5, sd * -0.2])); // scale chevrons
  blade(root, [0, 2.85, z], [0, 1, 0.45], 0.95 - Math.abs(k - 2) * 0.1, 0.42);
}
[-1, 1].forEach((sd) => {
  const pts = [[1.37, 2.15, -0.9], [1.37, 1.75, -0.3], [1.37, 2.15, 0.3], [1.37, 1.7, 0.9], [1.37, 2.0, 1.5]].map((p) => [sd * p[0], p[1], p[2]]);
  // (alternate cracks a hair further out: where two met, their faces fought)
  for (let i = 1; i < pts.length; i++) seg(root, add(pts[i - 1], [sd * (i % 2) * 0.025, 0, 0]), add(pts[i], [sd * (i % 2) * 0.025, 0, 0]), 0.08, 0.1, i % 2 ? VIO : VIO3);
  pts.forEach((p) => put(root, box(0.16, 0.16, 0.16), VIO2, p, [0, 0, Math.PI / 4]));
  put(root, box(0.9, 0.3, 1.2), GRN2, [sd * 1.15, 2.85, -1.2], [0, 0, -sd * 0.5]); // shoulder scute
  for (let k = 0; k < 3; k++) blade(root, [sd * (1.35 + k * 0.05), 2.95 - k * 0.08, -1.55 + k * 0.38], [sd * 0.9, 0.9, 0.3], 0.62 - k * 0.1, 0.26);
  put(root, box(0.8, 0.28, 1.0), GRN2, [sd * 1.15, 2.7, 1.45], [0, 0, -sd * 0.5]); // hip scute
});
// ================= THE SERPENT COIL: the rear body piles into rings on the ground =================
const CC = [0, 0, 3.75];
const coil = [[0, 1.55, 1.9], [0, 1.0, 2.25]];
for (let i = 0; i <= 22; i++) {
  const th = (i / 22) * Math.PI * 2 * 1.08, R = 1.75 - (i / 22) * 0.75;
  coil.push([Math.sin(th) * R, 0.62 + (i / 22) * 0.95, CC[2] - Math.cos(th) * R]);
}
for (let i = 0; i < coil.length - 1; i++) {
  const u = i / (coil.length - 1), w = 1.3 - u * 0.48;
  // (one green coil, each block only running a short way into the next - they used to run half a block deep into each
  // other, every other one a different colour, and their sides fought - with the black / dark-green rings now as bands
  // round it, a little bigger, turned with it)
  seg(root, coil[i], coil[i + 1], w, w, GRN, 0.08);
  if (i % 2) {
    const r = seg(root, coil[i], coil[i + 1], w + 0.05, w + 0.05, i % 4 === 1 ? BLK2 : GRN3, 0);
    r.scale.z = 0.86;
  }
  if (i > 1 && i % 3 === 0) {
    blade(root, add(coil[i], [0, w * 0.45, 0]), [coil[i][0] * 0.25, 1, (coil[i][2] - CC[2]) * 0.25], 0.55, 0.26);
    put(root, box(0.3, 0.07, 0.3), VIO3, add(coil[i], [coil[i][0] * 0.2, w * 0.52, (coil[i][2] - CC[2]) * 0.2]));
  }
}
const CE = coil[coil.length - 1];
// ================= TAIL: rises out of the coil, a spade-bladed rattle =================
const TB = [CE[0], CE[1] + 0.1, CE[2]];
const tail = joint('Tail', TB, { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 1.4 });
const tp = [TB, add(TB, [-0.05, 0.9, 0.2]), add(TB, [-0.1, 1.7, -0.1]), add(TB, [-0.05, 2.2, -0.6])];
for (let i = 0; i < 3; i++) seg(tail, tp[i], tp[i + 1], 0.8 - i * 0.18, 0.8 - i * 0.18, i % 2 ? GRN3 : GRN);
[1, 2].forEach((i) => blade(tail, add(tp[i], [0, 0, 0.3]), [0, 0.3, 1], 0.45, 0.2));
const TT = tp[3];
for (let k = 0; k < 3; k++) put(tail, box(0.5 - k * 0.08, 0.32, 0.5 - k * 0.08), k % 2 ? BLK2 : BLK, add(TT, [0, 0.1 + k * 0.24, -0.08 * k])); // rattle
[[0, 1, -0.3], [0.9, 0.55, -0.15], [-0.9, 0.55, -0.15]].forEach((d, k) => {
  const b = add(TT, [0, 0.55, -0.2]);
  spire(tail, BLK, b, k ? 0.36 : 0.48, (k ? 0.8 : 1.15) * 0.85, d, 3); // spade blades
  const D = V(...d).normalize(), sl = k ? 0.8 : 1.15; // (the glow core was hidden inside: now it burns out of the tip)
  spire(tail, VIO, add(b, [D.x, D.y, D.z], sl * 0.83), k ? 0.1 : 0.14, sl * 0.17, d, 1);
});
// ================= NECK: a thick S-bend, belly scutes on the throat, blades down its back =================
const NP = [[0, 2.2, -1.5], [0, 3.15, -1.85], [0, 4.15, -2.05], [0, 4.85, -2.55]];
for (let i = 0; i < NP.length - 1; i++) {
  const w = 1.6 - i * 0.15;
  seg(root, NP[i], NP[i + 1], w, w, i % 2 ? GRN3 : GRN);
  const m = add(NP[i], NP[i + 1]).map((v) => v / 2);
  seg(root, add(m, [0, -0.2, -w / 2 - 0.04]), add(m, [0, 0.2, -w / 2 - 0.06]), w * 0.75, 0.1, i % 2 ? BELLY : BELLY2);
  blade(root, add(m, [0, 0, w / 2 - 0.1]), [0, 0.5, 1], 0.6, 0.28);
}
// ================= HEAD: wedge skull, gaping fanged jaws, three petrifying eyes, crown of horns =================
const HP = [0, 4.85, -2.45];
const HM = { type: 'move', axis: [0, 1, 0], amp: 0.08, speed: 0.8 };
const headJ = joint('Head', HP, HM);
const HS = 1.25, hs = (p) => [HP[0] + (p[0] - HP[0]) * HS, HP[1] + (p[1] - HP[1]) * HS, HP[2] + (p[2] - HP[2]) * HS];
const head = new T.Group(); head.userData.joint = HP; head.scale.setScalar(HS); headJ.add(head); // built at 1x, shown 1.25x
const HC = [0, 5.0, -3.0];
put(head, box(1.7, 1.2, 2.0), GRN, HC);
put(head, box(1.2, 0.7, 1.6), GRN, [0, 4.95, -3.95]); // snout
put(head, box(1.0, 0.2, 1.3), GRN3, [0, 5.35, -3.85]); // snout ridge
[-1, 1].forEach((sd) => put(head, box(0.1, 0.07, 0.2), DARK, [sd * 0.24, 5.12, -4.76])); // nostrils
put(head, box(1.1, 0.35, 1.8), GRN2, [0, 4.3, -3.6], [-0.4, 0, 0]); // dropped lower jaw
put(head, box(0.95, 0.12, 1.6), BELLY, [0, 4.15, -3.55], [-0.4, 0, 0]); // chin scutes
put(head, box(0.72, 0.12, 1.15), VIO, [0, 4.56, -3.6], [-0.22, 0, 0]); // venom glow in the gape
put(head, box(0.6, 0.5, 0.5), VIO2, [0, 4.62, -2.95]); // glowing throat
seg(head, [0, 4.5, -3.6], [0, 4.38, -4.75], 0.12, 0.08, TONG); // forked tongue
[-1, 1].forEach((sd) => spire(head, TONG, [0, 4.38, -4.72], 0.08, 0.4, [sd * 0.45, -0.15, -1], 2));
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) {
    spire(head, BONE, [sd * (0.5 - k * 0.04), 4.62, -3.3 - k * 0.32], 0.1, 0.22, [0, -1, -0.05], 2);
    spire(head, BONE, [sd * (0.42 - k * 0.04), 4.38 - k * 0.12, -3.3 - k * 0.3], 0.1, 0.2, [0, 1, 0.05], 2);
  }
  spire(head, BONE, [sd * 0.38, 4.62, -4.5], 0.2, 0.62, [-sd * 0.05, -1, -0.12], 3); // huge front fangs
  // a petrifying reptile eye on the skull side under a black horned lid
  put(head, box(0.06, 0.46, 0.56), DARK, [sd * 0.86, 5.15, -3.55]);
  put(head, box(0.07, 0.38, 0.44), EYE, [sd * 0.905, 5.14, -3.55]); // (eye + pupil laid on, not sunk through each other)
  put(head, box(0.08, 0.34, 0.08), DARK, [sd * 0.945, 5.14, -3.55]);
  put(head, box(0.26, 0.2, 0.7), BLK, [sd * 0.86, 5.44, -3.55], [0.15, 0, sd * 0.25]);
  spire(head, BLK, [sd * 0.85, 5.5, -3.4], 0.2, 0.5, [sd * 0.7, 0.35, 0.6], 3); // brow horn
  for (let k = 0; k < 3; k++) spire(head, BLK2, [sd * 0.9, 4.75 - k * 0.2, -2.7 - k * 0.08], 0.22, 0.55 - k * 0.1, [sd, -0.25 - k * 0.2, 0.08], 3); // (set further forward + aimed less far back: they stabbed through the frill)
  put(head, box(0.12, 0.5, 0.7), GRN3, [sd * 0.88, 4.7, -2.7]); // cheek scales
  // the CROWN: a big horn curling up from each side of the brow
  const hp = [[sd * 0.5, 5.5, -3.2], [sd * 0.8, 5.95, -3.12], [sd * 1.0, 6.5, -2.92], [sd * 0.92, 6.88, -2.78]];
  for (let i = 0; i < 3; i++) seg(head, hp[i], hp[i + 1], 0.36 - i * 0.09, 0.36 - i * 0.09, BLK);
  put(head, box(0.14, 0.14, 0.14), VIO2, hp[3], [0, 0, Math.PI / 4]);
  [1, 2].forEach((i) => put(head, box(0.34 - i * 0.06, 0.06, 0.34 - i * 0.06), VIO3, hp[i]));
});
// the third eye in the forehead (biggest, burns brightest)
put(head, box(0.5, 0.06, 0.42), DARK, [0, 5.62, -3.6]);
put(head, box(0.4, 0.07, 0.32), VIO2, [0, 5.64, -3.6]);
put(head, box(0.08, 0.08, 0.3), DARK, [0, 5.67, -3.6]);
put(head, box(0.6, 0.18, 0.16), BLK, [0, 5.7, -3.36]);
for (let k = -2; k <= 2; k++) {
  const a = k * 0.32, b = [Math.sin(a) * 0.55, 5.58, -2.95 + Math.abs(k) * 0.05];
  spire(head, k % 2 ? BLK2 : BLK, b, 0.24, 0.95 - Math.abs(k) * 0.18, [Math.sin(a) * 0.5, 1, 0.12], 3);
}
// ================= THE FRILL: a huge spiked fan behind the head (its own joint - flares forward) =================
const frill = joint('Frill', HP, HM);
const FC = [0, 5.0, -2.25];
const fg = new T.Group();
fg.position.set(...loc(frill, FC));
fg.rotation.x = 0.3; fg.scale.setScalar(1.3);
frill.add(fg);
const NS = 13, A0 = 1.85;
const spines = [];
for (let i = 0; i < NS; i++) {
  const a = -A0 + (i / (NS - 1)) * A0 * 2, L = 2.45 - 0.55 * Math.abs(a) / A0, d = [Math.sin(a), Math.cos(a), 0];
  spines.push({ a, L, d, in: [d[0] * 0.55, d[1] * 0.55, 0.05], out: [d[0] * L, d[1] * L, -0.05 * L] });
}
for (let i = 0; i < NS; i++) {
  const s = spines[i];
  seg(fg, s.in, s.out, 0.2, 0.2, BLK);
  spire(fg, BLK, s.out, 0.16, 0.5, [s.d[0], s.d[1], -0.05], 2);
  seg(fg, [s.d[0] * s.L * 0.3, s.d[1] * s.L * 0.3, -0.12], [s.d[0] * s.L * 0.9, s.d[1] * s.L * 0.9, -0.14 - 0.05 * s.L * 0.9], 0.06, 0.06, VIO);
  if (i === NS - 1) continue;
  const t = spines[i + 1], am = (s.a + t.a) / 2, Lm = (s.L + t.L) / 2;
  // (neighbouring membranes on alternate layers, shingled: they overlapped edge to edge in one plane and flickered)
  const ml = i % 2 ? 0.09 : 0; // (behind the spines' glow lines)
  const mem = (r0, r1, w, mt) => put(fg, box(w, r1 - r0, 0.08), mt, [Math.sin(am) * (r0 + r1) / 2, Math.cos(am) * (r0 + r1) / 2, -0.03 * (r0 + r1) + ml], [0, 0, -am]);
  mem(0.55, 1.25, 0.22, i % 2 ? GRN2 : GRN3); // (a little narrower: they ran deep into the spines either side)
  mem(1.2, Lm * 0.92, 0.48, i % 2 ? GRN3 : GRN2);
  put(fg, box(0.5, 0.08, 0.1), VIO3, [Math.sin(am) * Lm * 0.93, Math.cos(am) * Lm * 0.93, -0.05 * Lm], [0, 0, -am]); // violet fire rim
  if (i % 2 === 0) { // a glowing false eye painted on the membrane
    const e = [Math.sin(am) * Lm * 0.7, Math.cos(am) * Lm * 0.7, -0.14 + ml]; // (moved with its membrane's layer)
    put(fg, box(0.4, 0.4, 0.05), VIO, e, [0, 0, Math.PI / 4]);
    put(fg, box(0.26, 0.26, 0.05), BLK, add(e, [0, 0, -0.03]), [0, 0, Math.PI / 4]);
    put(fg, box(0.06, 0.24, 0.05), VIO2, add(e, [0, 0, -0.06]));
  }
}
for (let k = 0; k < 8; k++) { // the collar the frill grows from + violet studs
  const a = (k / 8) * Math.PI * 2;
  put(fg, box(0.5, 0.26, 0.26), BLK2, [Math.sin(a) * 0.62, Math.cos(a) * 0.62, 0], [0, 0, -a + Math.PI / 2]);
  if (Math.cos(a) > -0.6) put(fg, box(0.12, 0.12, 0.12), VIO, [Math.sin(a) * 0.62, Math.cos(a) * 0.62, -0.16], [0, 0, Math.PI / 4]);
}
fg.updateMatrixWorld(true);
// ================= LEGS: sprawled; shoulder / hip blocks proud of the body, joint at their top =================
[[-1.0, 'F'], [1.45, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const top = [sd * 1.55, 2.15, z], elb = [sd * 2.05, 1.35, z - 0.05], ank = [sd * 2.15, 0.42, z - 0.15];
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), top, { type: 'leg', phase: sd });
    put(L, box(0.75, 0.8, 1.0), GRN3, [sd * 1.55, 1.75, z]); // 1.93 out: proud of the 1.35 body side
    seg(L, [sd * 1.7, 1.65, z], elb, 0.75, 0.7, GRN);
    put(L, box(0.86, 0.84, 0.86), GRN3, elb); // (a knee block wrapping the leg ends - it was the same size and their sides crossed)
    seg(L, elb, ank, 0.62, 0.62, GRN);
    spire(L, BLK, add(elb, [sd * 0.3, 0.2, 0.1]), 0.24, 0.5, [sd * 0.8, 0.6, 0.6], 3); // elbow spur
    put(L, box(0.72, 0.12, 0.72), BLK2, add(ank, [0, 0.4, 0]));
    put(L, box(0.12, 0.12, 0.08), VIO, add(ank, [0, 0.4, -0.38]), [0, 0, Math.PI / 4]);
    const ft = add(ank, [0, -0.2, -0.25]);
    put(L, box(0.9, 0.42, 1.1), GRN2, ft);
    [-1, 0, 1].forEach((k) => {
      const b = add(ft, [k * 0.28, 0.02, -0.55]);
      put(L, box(0.22, 0.22, 0.22), GRN3, b);
      spire(L, BLK, b, 0.16, 0.42, [k * 0.25, -0.28, -1], 2);
    });
    spire(L, BLK, add(ft, [0, 0.02, 0.55]), 0.14, 0.3, [0, -0.2, 1], 2); // back dew-claw
  });
});
// ================= PETRIFIED SHARDS circling it (stone with violet cracks) =================
const OC = [0, 0, 0.6];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.55 });
const SHD = [];
for (let k = 0; k < 5; k++) {
  const a = (k / 5) * Math.PI * 2 + 0.6, R = 4.25, y = 2.7 + (k % 3) * 0.55, s = 0.55 - (k % 2) * 0.12;
  const p = [Math.cos(a) * R, y, OC[2] + Math.sin(a) * R];
  SHD.push(p);
  put(orbit, box(s * 0.9, s * 1.6, s * 0.9), k % 2 ? STONE2 : STONE, p, [0.3 * k, a + Math.PI / 4, 0.3]);
  spire(orbit, k % 2 ? STONE2 : STONE, add(p, [0, s * 0.7, 0]), s * 0.8, s * 0.7, [0.2, 1, 0], 2);
  put(orbit, box(s * 0.6, s * 0.6, s * 0.6), STONE2, add(p, [0.42, -0.35, 0.1]), [0.5, a, 0.2]);
  seg(orbit, add(p, [0, s * 0.7, -s * 0.46]), add(p, [0.06, -s * 0.7, -s * 0.46]), 0.07, 0.07, VIO);
}
// ================= VFX =================
fx('Head', hs([0, 5.3, -3.9]), 'lightning', { color: 0xc77dff, color2: 0xffffff, rate: 10, size: [0.25, 0.05], light: 6 }); // the petrifying gaze crackling
fx('Head', hs([0, 4.25, -4.4]), 'drip', { color: 0xb45cff, color2: 0x5a1aa0, rate: 5, light: 4 }); // venom off the fangs
fx('Frill', FC, 'souls', { onPart: true, color: 0xb45cff, color2: 0x3a0a7a, rate: 8 });
fx('body', [0, 0.3, 1.5], 'smoke', { color: 0x1d3a22, color2: 0x07120a, rate: 5, size: [0.7, 2.0] }); // jungle mist
fx('body', [0, 1.8, 0.8], 'aura', { onPart: true, color: 0x8a3aff, color2: 0x0c2a12, rate: 4 });
fx('Orbit', SHD[0], 'embers', { color: 0xb45cff, color2: 0xe6c2ff, rate: 10, light: 4 });
// ================= ITS OWN TRICKS (boss moves) =================
act('Frill Flare', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Frill', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 9, t0: 0.4, t1: 2.0 },
  { p: 'Frill', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 9, t0: 0.4, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'wave', f: 7, t0: 0, t1: 2.4 },
]);
act('Petrify Gaze', 2.8, [
  { p: 'body', k: 'lift', a: 0.6, c: 'hold', t0: 0, t1: 2.7 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.7 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0.2, t1: 2.6 },
  { p: 'Frill', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0.2, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.03, c: 'wave', f: 12, t0: 0.6, t1: 2.3 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 2.8 },
]);
act('Venom Lunge', 1.8, [
  { p: 'body', k: 'lift', a: -0.25, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'Frill', k: 'rot', ax: [1, 0, 0], a: 0.1, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.18, c: 'bump', t0: 0.55, t1: 1.2 },
  { p: 'body', k: 'lift', a: 0.35, c: 'bump', t0: 0.55, t1: 1.1 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0.55, t1: 1.1 },
  { p: 'Frill', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0.55, t1: 1.1 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0.55, t1: 1.2 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0.55, t1: 1.2 },
]);
act('Coil Lash', 2.0, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.25, c: 'wave', f: 1.5, t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: -0.25, c: 'wave', f: 1.5, t0: 0, t1: 2.0 },
  { p: 'Frill', k: 'rot', ax: [0, 1, 0], a: -0.25, c: 'wave', f: 1.5, t0: 0, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'wave', f: 4, t0: 0, t1: 2.0 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: -Math.PI, c: 'ramp', t0: 0, t1: 2.0 },
]);
// ==== MODEL END
