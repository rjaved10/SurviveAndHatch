// META {"name":"Shadow Basilisk","rarity":"Secret","egg":"Jungle","anim":"Cobra","accent":"#b45cff","bg":"#07120a","cam":[0,4.6,25],"look":[0,3.5,0.4]}
// ==== MODEL START
// SHADOW BASILISK (SECRET): the jungle's king of serpents. A heavy, low-slung lizard body on four sprawled,
// clawed legs whose rear half turns into a great SERPENT COIL piled on the ground, the tail rising out of the coil
// in a spade-bladed rattle. A long S-necked serpent head: flat wedge skull, gaping jaws of fangs over a violet
// venom throat, a forked tongue, and a CROWN OF HORNS. Its THREE PETRIFYING EYES burn violet. Behind the head a
// HUGE SPIKED FRILL (its own joint) fans out like a war-banner of black spines and jungle-green membrane, rimmed
// in violet fire and painted with glowing false eyes - it flares forward when the basilisk glares. Dark jungle-
// green and black scales, violet rune cracks, black dorsal blades, and petrified stone shards circle it.
const GRN = S(0x163020), GRN2 = S(0x0d1c12), GRN3 = S(0x24482a), MOSS = S(0x3a5a26), BLK = S(0x0e0e12), BLK2 = S(0x1b1a22);
const BELLY = S(0x4a5a2a), BELLY2 = S(0x36441e), BONE = S(0xd8cfba), STONE = S(0x6b6672), STONE2 = S(0x46424e);
const TONG = S(0x5a1a5e), DARK = P(0x050408);
const VIO = G(0xb45cff), VIO2 = G(0xe6c2ff), VIO3 = G(0x7a2dff);
// ---- local helpers
const add = (a, b, k) => [a[0] + b[0] * (k ?? 1), a[1] + b[1] * (k ?? 1), a[2] + b[2] * (k ?? 1)];
// flat membrane triangles with a little thickness (both faces), points in the parent's coords
const memb = (parent, tris, mat, th) => {
  const arr = [];
  tris.forEach((t) => {
    const p = t.map((q) => V(...loc(parent, q)));
    const n = new T.Vector3().crossVectors(p[1].clone().sub(p[0]), p[2].clone().sub(p[0])).normalize().multiplyScalar(th / 2);
    const f = p.map((q) => q.clone().add(n)), b = p.map((q) => q.clone().sub(n));
    [f[0], f[1], f[2], b[0], b[2], b[1]].forEach((v) => arr.push(v.x, v.y, v.z));
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(arr, 3));
  g.computeVertexNormals();
  const m = new T.Mesh(g, mat);
  parent.add(m);
  return m;
};
const shard = (parent, at, s, mat, rot) => {
  const g = new T.OctahedronGeometry(1, 0);
  g.scale(s * 0.6, s, s * 0.6);
  return put(parent, g, mat, at, rot);
};
// a black blade-spike with a violet glowing core line
const blade = (parent, base, dir, len, rad) => {
  spike(parent, base, dir, len, rad, BLK, 4);
  const d = V(...dir).normalize();
  limb(parent, add(base, [d.x, d.y, d.z], len * 0.05), add(base, [d.x, d.y, d.z], len * 0.55), rad * 0.35, rad * 0.15, VIO3, 3);
};

// ================= BODY: heavy low lizard torso =================
const BC = [0, 1.8, 0.35], BRD = [1.35, 1.0, 1.95];
put(root, blob(BRD[0], BRD[1], BRD[2], 2), GRN, BC);
put(root, blob(1.15, 0.95, 0.95, 1), GRN, [0, 2.0, -1.15]); // chest / shoulders
put(root, blob(1.05, 0.45, 1.75, 1), BELLY, [0, 1.15, 0.25]); // belly
for (let k = 0; k < 5; k++) put(root, box(1.5 - Math.abs(k - 2) * 0.12, 0.08, 0.3), BELLY2, [0, 0.82, -1.0 + k * 0.6]); // belly scutes
// back scale chevrons + black dorsal blades along the spine with violet cores
for (let k = 0; k < 6; k++) {
  const z = -1.4 + k * 0.62, y = 2.85 - Math.abs(z - 0.3) * 0.12;
  [-1, 1].forEach((sd) => put(root, flat(0.42, 0.1, 0.3, 1), k % 2 ? GRN2 : GRN3, [sd * 0.42, y - 0.12, z], [0, sd * 0.5, sd * -0.45]));
  blade(root, [0, y - 0.15, z], [0, 1, 0.45], 0.95 - Math.abs(k - 2) * 0.1, 0.22);
}
// violet rune cracks zig-zagging along both flanks
[-1, 1].forEach((sd) => {
  const pts = [[1.28, 2.1, -0.9], [1.34, 1.75, -0.3], [1.33, 2.15, 0.3], [1.3, 1.7, 0.9], [1.18, 2.0, 1.5]].map((p) => [sd * p[0], p[1], p[2]]);
  for (let i = 1; i < pts.length; i++) limb(root, pts[i - 1], pts[i], 0.06, 0.05, i % 2 ? VIO : VIO3, 4);
  pts.forEach((p) => put(root, ball(0.09, 0), VIO2, p));
  // armoured black shoulder scute with spikes over each front leg
  put(root, blob(0.6, 0.22, 0.7, 1), GRN2, [sd * 1.12, 2.5, -1.05], [0, 0, -sd * 0.6]);
  for (let k = 0; k < 3; k++) blade(root, [sd * (1.3 + k * 0.05), 2.55 - k * 0.08, -1.45 + k * 0.38], [sd * 0.9, 0.9, 0.3], 0.62 - k * 0.1, 0.14);
  put(root, blob(0.5, 0.2, 0.6, 1), GRN2, [sd * 1.12, 2.3, 1.45], [0, 0, -sd * 0.55]); // hip scute
});

// ================= THE SERPENT COIL: the rear body piles into two rings on the ground =================
const CC = [0, 0, 3.75];
const coil = [[0, 1.55, 1.9], [0, 1.0, 2.25]];
for (let i = 0; i <= 22; i++) {
  const th = (i / 22) * Math.PI * 2 * 1.08, R = 1.75 - (i / 22) * 0.75;
  coil.push([Math.sin(th) * R, 0.62 + (i / 22) * 0.95, CC[2] - Math.cos(th) * R]);
}
for (let i = 0; i < coil.length - 1; i++) {
  const u = i / (coil.length - 1), ra = 0.66 - u * 0.24, rb = 0.66 - (i + 1) / (coil.length - 1) * 0.24;
  limb(root, coil[i], coil[i + 1], ra, rb, i % 4 === 1 ? BLK2 : i % 4 === 3 ? GRN3 : GRN, 8);
  if (i > 0) put(root, blob(ra, ra, ra, 1), GRN, coil[i]);
  if (i > 1 && i % 3 === 0) { // dorsal blades + a violet scale glint along the top of the coil
    blade(root, add(coil[i], [0, ra * 0.8, 0]), [coil[i][0] * 0.25, 1, (coil[i][2] - CC[2]) * 0.25], 0.55, 0.14);
    put(root, flat(0.2, 0.07, 0.2, 1), VIO3, add(coil[i], [coil[i][0] * 0.3, ra * 0.55, (coil[i][2] - CC[2]) * 0.3]));
  }
  if (i > 1 && i % 3 === 1) put(root, flat(0.32, 0.08, 0.28, 1), BELLY2, add(coil[i], [coil[i][0] * 0.38, -ra * 0.25, (coil[i][2] - CC[2]) * 0.38]));
}
const CE = coil[coil.length - 1];

// ================= TAIL: rises out of the coil, a spade-bladed rattle =================
const TB = [CE[0], CE[1] + 0.1, CE[2]];
const tail = joint('Tail', TB, { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 1.4 });
const tp = curvePts([TB, [TB[0] - 0.05, TB[1] + 0.9, TB[2] + 0.2], [TB[0] - 0.1, TB[1] + 1.7, TB[2] - 0.1], [TB[0] - 0.05, TB[1] + 2.2, TB[2] - 0.6]], 6);
chain(tail, tp, 0.42, 0.18, GRN, 7);
[1, 3, 5].forEach((i) => blade(tail, tp[i], [0, 0.3, 1], 0.45 - i * 0.04, 0.1));
const TT = tp[tp.length - 1];
for (let k = 0; k < 3; k++) put(tail, blob(0.26 - k * 0.04, 0.17, 0.26 - k * 0.04, 1), k % 2 ? BLK2 : BLK, add(TT, [0, 0.1 + k * 0.22, -0.08 * k])); // rattle segments
[[0, 1, -0.3], [0.9, 0.55, -0.15], [-0.9, 0.55, -0.15]].forEach((d, k) => {
  const b = add(TT, [0, 0.55, -0.2]);
  spike(tail, b, d, k ? 0.8 : 1.15, k ? 0.2 : 0.26, BLK, 4); // spade blades
  spike(tail, b, d, k ? 0.55 : 0.8, k ? 0.1 : 0.13, VIO, 4);
});

// ================= NECK: a thick S-curve, belly scutes on the throat, spines down its back =================
const NP = curvePts([[0, 2.2, -1.25], [0, 3.15, -1.85], [0, 4.15, -2.05], [0, 4.85, -2.55]], 8);
chain(root, NP, 0.82, 0.62, GRN, 8);
for (let i = 1; i < NP.length - 1; i++) {
  const r = 0.82 - (i / (NP.length - 1)) * 0.2;
  const d = V(NP[i + 1][0] - NP[i - 1][0], NP[i + 1][1] - NP[i - 1][1], NP[i + 1][2] - NP[i - 1][2]).normalize();
  const fw = V(0, -d.z, d.y).multiplyScalar(-1); // throat side (towards -Z / down)
  const b = put(root, box(r * 1.2, 0.16, 0.3), i % 2 ? BELLY : BELLY2, add(NP[i], [fw.x, fw.y, fw.z], r * 0.82));
  b.quaternion.setFromUnitVectors(V(0, 1, 0), d);
  if (i % 2 === 0) blade(root, add(NP[i], [-fw.x, -fw.y, -fw.z], r * 0.8), [0, 0.5, 1], 0.6, 0.15);
}

// ================= HEAD: wedge skull, gaping fanged jaws, three petrifying eyes, crown of horns =================
const HP = [0, 4.85, -2.45];
const HM = { type: 'move', axis: [0, 1, 0], amp: 0.08, speed: 0.8 };
const headJ = joint('Head', HP, HM);
const HS = 1.25, hs = (p) => [HP[0] + (p[0] - HP[0]) * HS, HP[1] + (p[1] - HP[1]) * HS, HP[2] + (p[2] - HP[2]) * HS];
const head = new T.Group(); head.userData.joint = HP; head.scale.setScalar(HS); headJ.add(head); // built at 1x, shown 1.25x
const HC = [0, 5.0, -3.0];
put(head, blob(0.85, 0.62, 1.05, 2), GRN, HC);
put(head, blob(0.62, 0.36, 0.85, 1), GRN, [0, 4.95, -3.95]); // snout
put(head, blob(0.5, 0.12, 0.7, 1), GRN3, [0, 5.28, -3.75]); // snout ridge
[-1, 1].forEach((sd) => put(head, box(0.08, 0.06, 0.2), DARK, [sd * 0.22, 5.12, -4.66])); // nostrils
put(head, blob(0.55, 0.2, 0.95, 1), GRN2, [0, 4.3, -3.6], [-0.4, 0, 0]); // dropped lower jaw
put(head, blob(0.48, 0.12, 0.85, 1), BELLY, [0, 4.2, -3.55], [-0.4, 0, 0]); // chin scutes
put(head, box(0.72, 0.12, 1.15), VIO, [0, 4.56, -3.6], [-0.22, 0, 0]); // venom glow in the gape
put(head, ball(0.32, 1), VIO2, [0, 4.62, -2.95]); // glowing throat
// forked tongue
limb(head, [0, 4.5, -3.6], [0, 4.38, -4.75], 0.07, 0.05, TONG, 4);
[-1, 1].forEach((sd) => spike(head, [0, 4.38, -4.72], [sd * 0.45, -0.15, -1], 0.4, 0.05, TONG, 3));
[-1, 1].forEach((sd) => {
  // jaw-line teeth + two huge front fangs
  for (let k = 0; k < 4; k++) {
    spike(head, [sd * (0.5 - k * 0.04), 4.72, -3.3 - k * 0.32], [0, -1, -0.05], 0.22, 0.05, BONE, 4);
    spike(head, [sd * (0.42 - k * 0.04), 4.32 - k * 0.12, -3.3 - k * 0.3], [0, 1, 0.05], 0.2, 0.05, BONE, 4);
  }
  limb(head, [sd * 0.36, 4.8, -4.4], [sd * 0.36, 4.6, -4.5], 0.11, 0.1, BONE, 5);
  spike(head, [sd * 0.36, 4.62, -4.5], [-sd * 0.05, -1, -0.12], 0.62, 0.1, BONE, 5);
  // a petrifying reptile eye under a black horned brow
  styledEye('reptile', head, [sd * 0.66, 5.22, -3.6], [sd * 0.75, 0.15, -0.65], 0.25, 0xc77dff, BLK);
  spike(head, [sd * 0.75, 5.45, -3.5], [sd * 0.7, 0.35, 0.6], 0.5, 0.12, BLK, 4); // brow horn
  // jaw-hinge spikes + cheek scales
  for (let k = 0; k < 3; k++) spike(head, [sd * 0.78, 4.75 - k * 0.2, -2.55 - k * 0.08], [sd * 1, -0.25 - k * 0.2, 0.5], 0.55 - k * 0.1, 0.12, BLK2, 4);
  put(head, flat(0.2, 0.3, 0.42, 1), GRN3, [sd * 0.74, 4.82, -3.1], [0, sd * 0.3, 0]);
  // the CROWN: a big horn curling up from each side of the brow
  const hp = curvePts([[sd * 0.45, 5.45, -3.3], [sd * 0.8, 5.95, -3.12], [sd * 1.0, 6.5, -2.92], [sd * 0.92, 6.88, -2.78]], 6);
  chain(head, hp, 0.19, 0.05, BLK, 5);
  put(head, ball(0.08, 1), VIO2, hp[hp.length - 1]);
  [2, 4].forEach((i) => put(head, new T.TorusGeometry(0.15 - i * 0.015, 0.035, 3, 8), VIO3, hp[i], [Math.PI / 2, 0, 0]));
});
// the third eye in the forehead (biggest, burns brightest) + crown horns between the big ones
styledEye('reptile', head, [0, 5.5, -3.45], [0, 0.55, -1], 0.2, 0xe6c2ff, BLK);
for (let k = -2; k <= 2; k++) {
  const a = k * 0.32;
  const b = [Math.sin(a) * 0.55, 5.55 + Math.cos(a) * 0.05, -2.95 + Math.abs(k) * 0.05];
  spike(head, b, [Math.sin(a) * 0.5, 1, 0.12], 0.95 - Math.abs(k) * 0.18, 0.12, k % 2 ? BLK2 : BLK, 4);
  put(head, ball(0.05, 0), VIO, add(b, [Math.sin(a) * 0.1, 0.3, 0.02]));
}

// ================= THE FRILL: a huge spiked fan behind the head (its own joint - flares forward) =================
const frill = joint('Frill', HP, HM);
const FC = [0, 5.0, -2.25];
const fg = new T.Group();
fg.position.set(...loc(frill, FC));
fg.rotation.x = 0.3; fg.scale.setScalar(1.3); // resting tilted back; it flares forward in its tricks
frill.add(fg);
const NS = 13, A0 = 1.85;
const spines = [];
for (let i = 0; i < NS; i++) {
  const a = -A0 + (i / (NS - 1)) * A0 * 2;
  const L = 2.45 - 0.55 * Math.abs(a) / A0;
  const d = [Math.sin(a), Math.cos(a), 0];
  spines.push({ a, L, d, in: [d[0] * 0.55, d[1] * 0.55, 0.05], out: [d[0] * L, d[1] * L, -0.05 * L] });
}
for (let i = 0; i < NS; i++) {
  const s = spines[i];
  limb(fg, s.in, s.out, 0.12, 0.06, BLK, 5);
  spike(fg, s.out, [s.d[0], s.d[1], -0.05], 0.5, 0.08, BLK, 4);
  limb(fg, [s.d[0] * s.L * 0.3, s.d[1] * s.L * 0.3, -0.06], [s.d[0] * s.L * 0.9, s.d[1] * s.L * 0.9, -0.1 - 0.05 * s.L * 0.9], 0.04, 0.03, VIO, 3);
  if (i === NS - 1) continue;
  const t = spines[i + 1], am = (s.a + t.a) / 2, Lm = (s.L + t.L) / 2 * 0.74;
  const mid = [Math.sin(am) * Lm, Math.cos(am) * Lm, -0.05 * Lm];
  const o1 = [s.d[0] * s.L * 0.93, s.d[1] * s.L * 0.93, -0.05 * s.L * 0.93], o2 = [t.d[0] * t.L * 0.93, t.d[1] * t.L * 0.93, -0.05 * t.L * 0.93];
  memb(fg, [[s.in, o1, mid], [s.in, mid, t.in], [t.in, mid, o2]], i % 2 ? GRN2 : GRN3, 0.08);
  limb(fg, o1, mid, 0.04, 0.04, VIO3, 3); // violet fire rim (scalloped)
  limb(fg, mid, o2, 0.04, 0.04, VIO3, 3);
  if (i % 2 === 0) { // a glowing false eye painted on the membrane
    const e = [Math.sin(am) * Lm * 0.72, Math.cos(am) * Lm * 0.72, -0.12];
    put(fg, new T.TorusGeometry(0.2, 0.05, 3, 10), VIO, e);
    put(fg, blob(0.13, 0.13, 0.05, 1), BLK, add(e, [0, 0, -0.02]));
    put(fg, box(0.04, 0.16, 0.04), VIO2, add(e, [0, 0, -0.06]));
  }
}
put(fg, new T.TorusGeometry(0.62, 0.13, 4, 14), BLK2, [0, 0, 0]); // the collar the frill grows from
for (let k = 0; k < 8; k++) { const a = -2.2 + k * (4.4 / 7); put(fg, ball(0.08, 0), VIO, [Math.sin(a) * 0.62, Math.cos(a) * 0.62, -0.12]); }
fg.updateMatrixWorld(true);

// ================= LEGS: sprawled, armoured, black hooked claws =================
[[-1.0, 'F'], [1.45, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const hip = [sd * 1.05, 1.75, z], elb = [sd * 1.85, 1.35, z - 0.05], ank = [sd * 2.0, 0.42, z - 0.15];
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), hip, { type: 'leg', phase: sd });
    put(L, blob(0.55, 0.5, 0.6, 1), GRN, add(hip, [sd * 0.2, 0, 0]));
    limb(L, hip, elb, 0.5, 0.43, GRN, 7);
    put(L, ball(0.44, 1), GRN3, elb);
    limb(L, elb, ank, 0.42, 0.33, GRN, 7);
    spike(L, add(elb, [sd * 0.2, 0.15, 0.1]), [sd * 0.8, 0.6, 0.6], 0.5, 0.13, BLK, 4); // elbow spur
    const br = new T.TorusGeometry(0.33, 0.07, 4, 8); br.rotateX(Math.PI / 2);
    put(L, br, BLK2, add(ank, [0, 0.4, 0]));
    put(L, box(0.06, 0.06, 0.06), VIO, add(ank, [sd * 0.06, 0.4, -0.36]));
    const ft = add(ank, [0, -0.2, -0.25]);
    put(L, blob(0.46, 0.22, 0.56, 1), GRN2, ft);
    [-1, 0, 1].forEach((k) => {
      const b = add(ft, [k * 0.24, 0.02, -0.45]);
      put(L, ball(0.11, 0), GRN3, b);
      spike(L, b, [k * 0.25, -0.28, -1], 0.42, 0.08, BLK, 4);
    });
    spike(L, add(ft, [0, 0.02, 0.45]), [0, -0.2, 1], 0.3, 0.07, BLK, 4); // back dew-claw
  });
});

// ================= PETRIFIED SHARDS circling it (stone with violet cracks) =================
const OC = [0, 0, 0.6];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.55 });
const SHD = [];
for (let k = 0; k < 5; k++) {
  const a = (k / 5) * Math.PI * 2 + 0.6, R = 4.25, y = 2.7 + (k % 3) * 0.55;
  const p = [Math.cos(a) * R, y, OC[2] + Math.sin(a) * R];
  SHD.push(p);
  shard(orbit, p, 0.55 - (k % 2) * 0.12, k % 2 ? STONE2 : STONE, [0.3 * k, a, 0.4]);
  shard(orbit, add(p, [0.32, -0.3, 0.1]), 0.22, STONE2, [0.5, a, 0.2]);
  limb(orbit, add(p, [0, 0.35, 0]), add(p, [0.06, -0.3, 0.02]), 0.05, 0.04, VIO, 3);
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
