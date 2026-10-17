// META {"name":"Eclipse Reaper","rarity":"Eternal","egg":"Shadow","anim":"Ghost","accent":"#ffb020","bg":"#07050c","cam":[0,6.0,26],"look":[0,5.6,0]}
// ==== MODEL START
// ECLIPSE REAPER (ETERNAL): the wraith that swallows the sun. A towering four-armed spectre in black robes edged
// with old gold, its lower body twisting away into a long trailing tail of shadow (it never touches the ground).
// Under a crowned hood, a void face: two white-hot slit eyes over a tiny burning eclipse. Behind its head a vast
// ECLIPSE HALO turns: a black sun ringed in a blazing gold corona of flame. Its upper right hand grips a great
// scythe crowned with a silver moon blade and a gold sun blade; its upper left claw is raised to call down the
// dark; its lower two hands cradle a black eclipse orb before its chest. A silver crescent moon and a small sun
// circle it, forever chasing each other.
const ROBE = S(0x161220), ROBE2 = S(0x0c0a12), ROBE3 = S(0x231c33), LIN = S(0x2a1a3a);
const GOLD = S(0xc49a3a), GOLD2 = S(0x8a6a22), SILV = S(0xaab4c8), SILV2 = S(0x7a8498), BONE = S(0xcfc6b0), BONE2 = S(0x9c937c);
const VOID = P(0x020104);
const GG = G(0xffb020), GW = G(0xfff2c0), GM = G(0xbfd4ff);
// ---- local helpers
const add = (a, b, k) => [a[0] + b[0] * (k ?? 1), a[1] + b[1] * (k ?? 1), a[2] + b[2] * (k ?? 1)];
const frame = (parent, at, rot) => {
  const g = new T.Group();
  const q = loc(parent, at);
  g.position.set(q[0], q[1], q[2]);
  if (rot) g.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
  parent.add(g);
  return g;
};
const ringAt = (parent, at, r, th, mat, dir) => {
  const m = put(parent, new T.TorusGeometry(r, th, 4, 16), mat, at);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), V(...dir).normalize());
  return m;
};
// a crescent in a frame's local XY plane
const crescent = (g, R, w, a0, a1, mat, depth) => {
  const sh = new T.Shape();
  sh.absarc(0, 0, R, a0, a1, false);
  sh.absarc(w, 0, R - w * 0.4, a1 - 0.1, a0 + 0.1, true);
  return put(g, new T.ExtrudeGeometry(sh, { depth: depth || 0.16, bevelEnabled: false, curveSegments: 10 }), mat, [0, 0, -(depth || 0.16) / 2]);
};
// a flared sleeve from shoulder to wrist, gold cuff, ragged hem points
const sleeve = (A, sh, wr, r1, r2) => {
  limb(A, sh, wr, r1, r2, ROBE, 8);
  ringAt(A, wr, r2 * 0.98, 0.07, GOLD, [wr[0] - sh[0], wr[1] - sh[1], wr[2] - sh[2]]);
  const d = V(wr[0] - sh[0], wr[1] - sh[1], wr[2] - sh[2]).normalize();
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    const u = new T.Vector3(Math.cos(a), Math.sin(a), 0.3).normalize();
    spike(A, add(wr, [u.x * r2 * 0.85, u.y * r2 * 0.85, u.z * r2 * 0.85]), [d.x + u.x * 0.2, d.y + u.y * 0.2 - 0.4, d.z], 0.45, 0.12, ROBE2, 3);
  }
};
// a skeletal claw: palm + four long bony fingers spread along dir
const claw = (A, at, dir, spread) => {
  put(A, blob(0.28, 0.22, 0.3, 0), BONE, at);
  const d = V(...dir).normalize();
  const s = V(...spread).normalize();
  for (let k = -1.5; k <= 1.5; k += 1) {
    const b = add(at, [s.x * k * 0.13, s.y * k * 0.13, s.z * k * 0.13]);
    const m = add(b, [d.x * 0.35 + s.x * k * 0.08, d.y * 0.35 + s.y * k * 0.08, d.z * 0.35 + s.z * k * 0.08]);
    limb(A, b, m, 0.055, 0.045, BONE2, 4);
    spike(A, m, [d.x + s.x * k * 0.25, d.y + s.y * k * 0.25 - 0.3, d.z + s.z * k * 0.25], 0.32, 0.045, BONE, 3);
  }
};

// ================= TORSO: tall, regal, robed =================
put(root, blob(1.5, 1.35, 1.1, 2), ROBE, [0, 6.05, 0.0]); // chest
put(root, blob(1.15, 1.05, 0.95, 1), ROBE3, [0, 4.85, 0.12]); // waist
// gold-edged robe front panels + a column of gold sun studs
[-1, 1].forEach((sd) => {
  put(root, box(0.95, 2.3, 0.18), LIN, [sd * 0.5, 5.4, -1.0], [0.08, sd * 0.25, 0]);
  limb(root, [sd * 0.08, 6.6, -1.13], [sd * 0.55, 4.25, -0.98], 0.06, 0.06, GOLD, 4);
});
for (let k = 0; k < 3; k++) put(root, new T.CylinderGeometry(0.13, 0.13, 0.08, 8), GOLD, [0, 6.4 - k * 0.55, -1.12 + k * 0.03], [Math.PI / 2, 0, 0]);
put(root, new T.TorusGeometry(1.15, 0.12, 4, 16), GOLD2, [0, 4.4, 0.12], [Math.PI / 2, 0, 0]); // belt
// the high collar: a fan of gold sun-ray blades behind the head
for (let k = 0; k < 9; k++) {
  const a = -1.15 + k * (2.3 / 8);
  const b = [Math.sin(a) * 1.0, 7.0, 0.2 + Math.cos(a) * 0.55];
  spike(root, b, [Math.sin(a) * 0.7, 1, 0.45], 1.15 - Math.abs(a) * 0.35, 0.15, k % 2 ? GOLD : GOLD2, 4);
}
// pauldrons: dark cowls edged in gold with three ray spikes
[-1, 1].forEach((sd) => {
  put(root, blob(0.85, 0.55, 0.9, 1), ROBE3, [sd * 1.35, 6.75, 0.0], [0, 0, sd * -0.4]);
  put(root, new T.TorusGeometry(0.72, 0.07, 4, 14), GOLD, [sd * 1.45, 6.6, 0.0], [Math.PI / 2, 0, sd * -0.4]);
  [[-0.4, 0.8], [0.05, 1.0], [0.5, 0.75]].forEach(([z, l]) => spike(root, [sd * 1.7, 6.95, z], [sd * 0.9, 0.7, 0.1], l, 0.13, GOLD2, 4));
});
// the eclipse orb cradled before its chest (black sun, gold corona)
const ORB = [0, 5.05, -2.0];
put(root, ball(0.55, 1), VOID, ORB);
ringAt(root, ORB, 0.72, 0.08, GG, [0, 0.3, -1]);
ringAt(root, ORB, 0.92, 0.035, GW, [0.2, 1, -0.3]);
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  spike(root, add(ORB, [Math.cos(a) * 0.65, Math.sin(a) * 0.65, 0]), [Math.cos(a), Math.sin(a), 0], k % 2 ? 0.3 : 0.5, 0.08, GG, 3);
}

// ================= HEAD: a crowned hood around a void face =================
const HC = [0, 7.55, -0.2];
const head = joint('Head', [0, 7.0, -0.1], { type: 'move', axis: [0, 1, 0], amp: 0.08, speed: 0.7 });
put(head, blob(1.05, 1.2, 1.1, 2), ROBE3, HC);
const pk = curvePts([add(HC, [0, 0.9, 0.2]), add(HC, [0, 1.45, 0.6]), add(HC, [0, 1.55, 1.2]), add(HC, [0, 1.2, 1.65])], 5);
chain(head, pk, 0.55, 0.08, ROBE3, 7); // drooping hood peak
const rim = new T.TorusGeometry(0.82, 0.18, 5, 14); rim.scale(1, 1.2, 1);
put(head, rim, ROBE, add(HC, [0, -0.15, -0.95]), [0.15, 0, 0]);
put(head, new T.TorusGeometry(0.98, 0.05, 4, 16), GOLD, add(HC, [0, -0.15, -1.02]), [0.15, 0, 0]).scale.set(1, 1.2, 1);
put(head, blob(0.78, 0.95, 0.35, 1), VOID, add(HC, [0, -0.15, -0.92]), [0.15, 0, 0]);
// the face in the dark: white-hot slit eyes over a tiny burning eclipse
[-1, 1].forEach((sd) => {
  put(head, box(0.42, 0.09, 0.08), GW, add(HC, [sd * 0.3, 0.12, -1.12]), [0, 0, sd * 0.3]);
  put(head, box(0.55, 0.16, 0.06), GG, add(HC, [sd * 0.31, 0.12, -1.08]), [0, 0, sd * 0.3]);
});
put(head, new T.TorusGeometry(0.2, 0.05, 4, 12), GG, add(HC, [0, -0.45, -1.1]));
put(head, new T.CylinderGeometry(0.16, 0.16, 0.06, 10), VOID, add(HC, [0, -0.45, -1.14]), [Math.PI / 2, 0, 0]);
// the sun crown: a gold circlet over the hood, ray spikes, a silver crescent at the brow
put(head, new T.TorusGeometry(0.95, 0.08, 4, 16), GOLD, add(HC, [0, 0.62, -0.15]), [Math.PI / 2 - 0.25, 0, 0]);
for (let k = 0; k < 7; k++) {
  const a = -1.3 + k * (2.6 / 6);
  spike(head, add(HC, [Math.sin(a) * 0.93, 0.62 + Math.cos(a) * 0.15, -0.15 - Math.cos(a) * 0.9]), [Math.sin(a) * 0.4, 1, -Math.cos(a) * 0.4], k === 3 ? 0.85 : 0.5, 0.09, k % 2 ? GOLD2 : GOLD, 4);
}
const cr = frame(head, add(HC, [0, 0.95, -1.05]), [0.15, 0, 0]);
crescent(cr, 0.32, 0.18, -0.6, Math.PI + 0.6, SILV, 0.08);
put(cr, ball(0.07, 0), GM, [0, 0.15, 0.05]);

// ================= THE ECLIPSE HALO: a black sun in a blazing corona, turning =================
const HL = [0, 7.9, 1.05];
const halo = joint('Halo', HL, { type: 'move', axis: [0, 0, 1], amp: 0, speed: 0, spin: 0.45 });
put(halo, new T.CylinderGeometry(1.75, 1.75, 0.16, 18), VOID, HL, [Math.PI / 2, 0, 0]);
put(halo, new T.TorusGeometry(1.85, 0.13, 4, 30), GG, HL);
put(halo, new T.TorusGeometry(2.0, 0.05, 4, 30), GW, HL);
put(halo, new T.TorusGeometry(2.95, 0.05, 4, 36), GG, add(HL, [0, 0, 0.1]));
let FLARE = null;
for (let k = 0; k < 20; k++) {
  const a = (k / 20) * Math.PI * 2;
  const len = [1.1, 0.6, 0.85, 0.5][k % 4];
  const p = add(HL, [Math.cos(a) * 1.9, Math.sin(a) * 1.9, 0]);
  spike(halo, p, [Math.cos(a), Math.sin(a), 0], len, 0.17, k % 2 ? GW : GG, 4);
  if (k === 5) FLARE = add(p, [Math.cos(a) * len, Math.sin(a) * len, 0]);
}
for (let k = 0; k < 6; k++) { // gold rune studs on the outer ring
  const a = (k / 6) * Math.PI * 2 + 0.26;
  put(halo, new T.OctahedronGeometry(0.16, 0), GOLD, add(HL, [Math.cos(a) * 2.95, Math.sin(a) * 2.95, 0.1]));
}

// ================= FOUR ARMS =================
// upper right: grips the great scythe (silver moon blade forward, gold sun blade back)
const AP = joint('ArmP', [1.5, 6.6, -0.1], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 0.8 });
sleeve(AP, [1.5, 6.6, -0.1], [2.45, 6.25, -1.0], 0.42, 0.55);
put(AP, blob(0.24, 0.3, 0.26, 0), BONE, [2.5, 6.25, -1.15]); // fist round the staff
[0, 1, 2].forEach((k) => limb(AP, [2.32, 6.4 - k * 0.12, -1.3], [2.68, 6.4 - k * 0.12, -1.3], 0.06, 0.06, BONE2, 4));
limb(AP, [2.55, 2.4, -1.25], [2.55, 10.0, -1.25], 0.11, 0.1, ROBE2, 6); // the staff
[3.2, 5.0, 7.6, 9.2].forEach((y, k) => put(AP, new T.TorusGeometry(0.15, 0.05, 4, 8), k % 2 ? GOLD : SILV, [2.55, y, -1.25], [Math.PI / 2, 0, 0]));
spike(AP, [2.55, 2.4, -1.25], [0, -1, 0], 0.6, 0.11, GOLD2, 4); // butt spike
const ST = [2.55, 10.0, -1.25];
put(AP, new T.CylinderGeometry(0.42, 0.42, 0.12, 10), GOLD, ST, [0, 0, Math.PI / 2]); // sun disc at the head
put(AP, new T.CylinderGeometry(0.28, 0.28, 0.16, 10), GG, ST, [0, 0, Math.PI / 2]);
const sb = frame(AP, ST, [0, Math.PI / 2, 0]); // local X = forward (-Z), Y = up
const mb = frame(sb, [0, 0, 0]); mb.position.set(0.3, -2.1, 0);
crescent(mb, 2.35, 0.55, 0.15, 1.7, SILV); // the moon blade: forward + down
const mbe = new T.Shape();
mbe.absarc(0.55, 0, 2.35 - 0.55 * 0.4 + 0.1, 0.25, 1.6, false);
mbe.absarc(0.55, 0, 2.35 - 0.55 * 0.4, 1.6, 0.25, true);
put(mb, new T.ExtrudeGeometry(mbe, { depth: 0.2, bevelEnabled: false, curveSegments: 10 }), GM, [0, 0, -0.1]);
const gb = frame(sb, [0, 0, 0]); gb.position.set(-0.2, -1.2, 0);
crescent(gb, 1.35, 0.4, Math.PI - 1.3, Math.PI - 0.05, GOLD); // the sun blade: back + down
put(gb, new T.TorusGeometry(1.36, 0.04, 3, 12, 1.2), GG, [0, 0, 0], [0, 0, Math.PI - 1.25]);
const MOONTIP = add(ST, [0, -2.1, -2.6]);
// upper left: raised, claw open, calling down the dark
const AN = joint('ArmN', [-1.5, 6.6, -0.1], { type: 'move', axis: [0, 0, 1], amp: 0.06, speed: 0.9 });
sleeve(AN, [-1.5, 6.6, -0.1], [-2.5, 7.9, -0.75], 0.42, 0.55);
ringAt(AN, [-2.62, 8.1, -0.82], 0.2, 0.05, GG, [-0.6, 1, -0.4]);
claw(AN, [-2.65, 8.3, -0.85], [-0.2, 1, -0.4], [1, 0, 0]);
const CLAWN = [-2.75, 8.95, -1.05];
// lower pair: forward, hands cradling the eclipse orb
[-1, 1].forEach((sd) => {
  const A = joint(sd < 0 ? 'ArmN2' : 'ArmP2', [sd * 1.25, 5.55, -0.35], { type: 'move', axis: [0, 1, 0], amp: 0.04, speed: 1.0, phase: sd > 0 ? 0 : Math.PI });
  sleeve(A, [sd * 1.25, 5.55, -0.35], [sd * 1.0, 4.85, -1.45], 0.34, 0.45);
  claw(A, [sd * 0.78, 4.8, -1.75], [-sd * 0.6, 0.35, -0.6], [0, 1, 0.2]);
});

// ================= THE TRAILING SHADOW TAIL (its lower body; it never touches the ground) =================
const tail = joint('Tail', [0, 4.55, 0.15], { type: 'move', axis: [0, 1, 0], amp: 0.14, speed: 1.0 });
const TP = curvePts([[0, 4.55, 0.15], [0, 3.55, 0.35], [0.25, 2.6, 0.85], [0.15, 1.95, 1.7], [-0.25, 1.75, 2.65], [-0.5, 2.05, 3.5], [-0.35, 2.6, 4.1]], 14);
chain(tail, TP, 1.2, 0.12, ROBE, 9);
for (let i = 1; i < TP.length - 1; i++) {
  const r = 1.2 - (1.08 * i) / (TP.length - 1);
  if (i % 3 === 1) {
    const d = V(TP[i + 1][0] - TP[i - 1][0], TP[i + 1][1] - TP[i - 1][1], TP[i + 1][2] - TP[i - 1][2]);
    ringAt(tail, TP[i], r * 1.0, 0.06, GOLD2, [d.x, d.y, d.z]);
  }
  // ragged robe strips peeling off it
  if (i < 9) [-1, 1].forEach((sd) => spike(tail, add(TP[i], [sd * r * 0.85, -r * 0.2, 0]), [sd * 0.35, -1, 0.5], 0.75 - i * 0.04, 0.22, i % 2 ? ROBE2 : LIN, 3));
}
// gold star-flecks on the robe lining
[[0.7, 3.4, -0.6], [-0.75, 3.0, -0.4], [0.5, 2.4, 0.2], [-0.4, 2.0, 1.2], [0.3, 1.9, 2.0]].forEach((p) => put(tail, new T.OctahedronGeometry(0.1, 0), GW, p));
const TT = TP[TP.length - 1];

// ================= THE SUN AND MOON: circling it, chasing each other =================
const OC = [0, 5.4, 0.2];
const OA = V(0.25, 1, 0.15).normalize();
const orbit = joint('Orbit', OC, { type: 'move', axis: [+OA.x.toFixed(4), +OA.y.toFixed(4), +OA.z.toFixed(4)], amp: 0, speed: 0, spin: 0.7 });
const of = frame(orbit, OC);
of.quaternion.setFromUnitVectors(V(0, 1, 0), OA);
const MOON = [3.9, 0, 0];
const mf = frame(of, MOON, [0, 0, 0.3]);
crescent(mf, 0.7, 0.42, -1.2, 1.2, SILV, 0.3);
put(mf, ball(0.12, 0), GM, [0.5, 0, 0.2]);
const SUN = [-3.9, 0.3, 0];
put(of, ball(0.42, 1), GG, SUN);
put(of, ball(0.24, 1), GW, add(SUN, [0, 0, 0]));
for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; spike(of, add(SUN, [Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0]), [Math.cos(a), Math.sin(a), 0], 0.3, 0.08, GG, 3); }
root.updateMatrixWorld(true);
const MOONW = (() => { const v = V(...MOON).applyMatrix4(of.matrixWorld); return [v.x, v.y, v.z]; })();

// ================= VFX (6) =================
fx('Halo', FLARE, 'flame', { color: 0xffb020, color2: 0xfff2c0, rate: 16, size: [0.5, 0.1], spread: 30, light: 8 });
fx('Head', add(HC, [0, 0.1, -1.15]), 'embers', { color: 0xffb020, color2: 0xfff2c0, rate: 10, light: 5 });
fx('Tail', TT, 'smoke', { onPart: true, color: 0x1a1428, color2: 0x050308, rate: 6, size: [0.6, 1.8] });
fx('Tail', TT, 'souls', { color: 0xffc860, color2: 0x6a3aff, rate: 8, spread: 40 });
fx('body', ORB, 'lightning', { color: 0xffb020, color2: 0xffffff, rate: 10, size: [0.28, 0.08], speed: [2, 4], light: 5 });
fx('Orbit', MOONW, 'stars', { color: 0xbfd4ff, color2: 0xffffff, rate: 6, light: 4 });

// ================= ITS OWN TRICKS =================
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
