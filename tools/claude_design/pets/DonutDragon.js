// META {"name":"Donut Dragon","rarity":"Mythic","egg":"Candy","anim":"Dragon","accent":"#ff6fb5","bg":"#2a1622","cam":[0,4.6,19],"look":[0,3.6,0]}
// ==== MODEL START
// DONUT DRAGON (MYTHIC): a chunky golden-dough baby dragon dripping with strawberry glaze and glowing sprinkles,
// huge candy-cane horns, hard-candy armour plates with glowing jam seams, a crest of glowing jam flames down its
// spine, pink glaze wings with glowing tips, and a giant glazed donut floating and spinning over its back.
const DOUGH = S(0xe6a157), DOUGH2 = S(0xc98340), CREAM = S(0xfbe2bd), CREAM2 = S(0xeec997);
const GLAZE = S(0xff7fbf), GLAZE2 = S(0xf0569f), MEM = S(0xff9bd0), MEM2 = S(0xf27ab8);
const CANE = S(0xff3b5c), WHITE = S(0xfff7f2), CANDY = S(0xff4f8b), CANDY2 = S(0x56d9c8);
const JAM = G(0xff4f8b), JAMO = G(0xff9a4a);
const SPR = [G(0xff5ad1), G(0x6af2ff), G(0xfff15a), G(0x8dff6a), G(0xb07bff)];
// (local helpers: a point ON an ellipsoid surface in direction d + its outward normal; a thing lying on it)
const surf = (C, R, d, out) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const n = V(u.x / R[0], u.y / R[1], u.z / R[2]).normalize();
  const p = V(C[0] + u.x * R[0], C[1] + u.y * R[1], C[2] + u.z * R[2]).add(n.clone().multiplyScalar(out || 0));
  return { p: [p.x, p.y, p.z], n: [n.x, n.y, n.z] };
};
const onSurf = (parent, geo, mat, C, R, d, out) => {
  const s = surf(C, R, d, out);
  const m = put(parent, geo, mat, s.p);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), V(...s.n));
  return m;
};
// a wing membrane: a fan of triangles from pts[0] round the outline, two-sided (front + back, a hair apart)
const membrane = (parent, pts, mat) => {
  const L = pts.map((p) => V(...loc(parent, p)));
  const pos = [];
  const nrm = new T.Vector3().crossVectors(L[1].clone().sub(L[0]), L[2].clone().sub(L[0])).normalize().multiplyScalar(0.04);
  for (let i = 1; i < L.length - 1; i++) {
    const a = L[0], b = L[i], c = L[i + 1];
    [[a, b, c, 1], [a, c, b, -1]].forEach(([p, q, r, s]) => [p, q, r].forEach((v) => pos.push(v.x + nrm.x * s, v.y + nrm.y * s, v.z + nrm.z * s)));
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  parent.add(new T.Mesh(g, mat));
};
const sprinkles = (parent, C, R, n, yMin, seed) => {
  sphereDirs(n).forEach((d, i) => {
    if (d[1] < yMin) return;
    const s = surf(C, R, d, 0.02);
    const m = put(parent, box(0.07, 0.07, 0.22), SPR[(i + seed) % 5], s.p);
    m.rotation.set(i * 0.9 + seed, i * 1.7, i * 0.5);
  });
};
// ---- BODY: a round dough belly-bean, cream tummy with ridges, a glaze blanket over the back
const BC = [0, 2.6, 0.35], BR = [1.55, 1.45, 1.95];
put(root, blob(BR[0], BR[1], BR[2], 2), DOUGH, BC);
const CH = [0, 3.0, -0.95], CHR = [1.25, 1.35, 1.05];
put(root, blob(CHR[0], CHR[1], CHR[2], 2), DOUGH, CH);
put(root, blob(0.95, 1.2, 0.6, 2), CREAM, [0, 2.65, -1.45]);
for (let k = 0; k < 4; k++) { // tummy ridges
  const r = new T.TorusGeometry(0.62 - Math.abs(k - 1.5) * 0.08, 0.06, 3, 12, Math.PI); r.rotateZ(Math.PI); r.rotateX(-0.3);
  put(root, r, CREAM2, [0, 3.35 - k * 0.42, -1.85 + Math.abs(k - 1.5) * 0.12]);
}
// strawberry glaze over the back: a cap hugging the top, wavy drips hanging off its edge
const glazeCap = (parent, C, R, th, n, seed) => {
  const g = new T.SphereGeometry(1, 16, 6, 0, Math.PI * 2, 0, th);
  g.scale(R[0] * 1.04, R[1] * 1.04, R[2] * 1.04);
  put(parent, g, GLAZE, C);
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + seed;
    const len = 0.22 + ((k * 7 + seed * 3) % 4) * 0.08;
    const t = th + len * 0.35;
    const p = [C[0] + Math.sin(t) * Math.cos(a) * R[0] * 1.03, C[1] + Math.cos(t) * R[1] * 1.03, C[2] + Math.sin(t) * Math.sin(a) * R[2] * 1.03];
    const m = put(parent, blob(0.2, len, 0.09, 1), k % 2 ? GLAZE2 : GLAZE, p);
    const Yd = V(-Math.cos(t) * Math.cos(a) * R[0], Math.sin(t) * R[1], -Math.cos(t) * Math.sin(a) * R[2]).normalize(); // down the slope
    const Zd = V(Math.sin(t) * Math.cos(a) / R[0], Math.cos(t) / R[1], Math.sin(t) * Math.sin(a) / R[2]).normalize();
    m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(Yd, Zd), Yd, Zd));
    put(parent, ball(0.13, 1), GLAZE, [p[0] + Yd.x * len * 0.85, p[1] + Yd.y * len * 0.85, p[2] + Yd.z * len * 0.85]);
  }
};
glazeCap(root, BC, BR, 1.3, 16, 0.2);
sprinkles(root, BC, BR, 70, 0.55, 0);
// HARD-CANDY ARMOUR: shoulder + hip plates with glowing jam seams
[[CH, CHR, [1, 0.25, -0.1], CANDY2]].forEach(([C, R, d, mat]) => {
  [-1, 1].forEach((sd) => {
    const s = surf(C, R, [sd * d[0], d[1], d[2]], 0.02);
    const pl = put(root, blob(0.55, 0.2, 0.55, 1), mat, s.p);
    pl.quaternion.setFromUnitVectors(V(0, 1, 0), V(...s.n));
    const s2 = surf(C, R, [sd * d[0], d[1], d[2]], 0.14);
    const sm = put(root, new T.TorusGeometry(0.36, 0.05, 3, 6), JAM, s2.p);
    sm.quaternion.setFromUnitVectors(V(0, 0, 1), V(...s2.n));
    const x1 = put(root, box(0.06, 0.06, 0.5), JAM, s2.p);
    x1.quaternion.setFromUnitVectors(V(0, 0, 1), V(...s2.n));
    x1.rotateZ(0.6);
  });
});
// SPINE CREST: glowing jam flames
const crest = curvePts([[0, 4.3, -1.15], [0, 4.15, -0.2], [0, 4.05, 0.7], [0, 3.6, 1.7], [0, 3.0, 2.35]], 7);
crest.forEach((p, i) => {
  const L = 0.75 - Math.abs(i - 2.5) * 0.08;
  spike(root, [p[0], p[1] - 0.15, p[2]], [0, 1, 0.45], L, 0.24, i % 2 ? JAM : JAMO, 5);
  spike(root, [p[0], p[1] - 0.1, p[2] + 0.18], [0, 1, 0.9], L * 0.55, 0.15, JAMO, 5);
});
// NECK
chain(root, curvePts([[0, 3.6, -1.3], [0, 4.4, -1.75], [0, 5.0, -2.0]], 4), 0.72, 0.58, DOUGH, 8);
put(root, blob(0.45, 0.7, 0.32, 1), CREAM, [0, 4.25, -2.08], [0.45, 0, 0]);
// ---- HEAD (nods): round dough head, glaze cap with sprinkles, candy-cane horns, big shiny eyes
const head = joint('Head', [0, 4.9, -1.95], { type: 'move', axis: [1, 0, 0], amp: 0.08, speed: 1.6 });
const HC = [0, 5.55, -2.25], HR = [1.2, 1.05, 1.12];
put(head, blob(HR[0], HR[1], HR[2], 2), DOUGH, HC);
const SN = [0, 5.2, -3.05], SNR = [0.8, 0.58, 0.72];
put(head, blob(SNR[0], SNR[1], SNR[2], 2), DOUGH, SN);
put(head, blob(0.66, 0.26, 0.6, 1), CREAM, [0, 4.82, -2.95]); // pale lower jaw
[-1, 1].forEach((sd) => {
  onSurf(head, blob(0.09, 0.05, 0.07, 1), P(0x5a2a14), SN, SNR, [sd * 0.35, 0.45, -1], -0.01); // nostrils
  const e = surf(HC, HR, [sd * 0.55, 0.12, -1], -0.07);
  eye(head, e.p, [e.n[0] * 0.8, e.n[1], e.n[2]], 0.44, 0x4a1a3a);
  onSurf(head, flat(0.2, 0.05, 0.15, 1), P(0xff7fa8), HC, HR, [sd * 0.85, -0.4, -0.65], -0.01);
  // candy-cane horns: big, curling back
  const hp = curvePts([surf(HC, HR, [sd * 0.5, 0.85, 0.1], -0.15).p, [sd * 0.95, 6.9, -1.75], [sd * 1.25, 7.45, -1.2], [sd * 1.2, 7.6, -0.6]], 8);
  for (let i = 0; i < hp.length - 1; i++) limb(head, hp[i], hp[i + 1], 0.26 - i * 0.025, 0.24 - i * 0.025, i % 2 ? WHITE : CANE, 7);
  for (let i = 1; i < hp.length - 1; i++) put(head, ball(0.245 - i * 0.025, 1), i % 2 ? CANE : WHITE, hp[i]);
  put(head, ball(0.1, 1), JAM, hp[hp.length - 1]);
  // little ear frills
  spike(head, surf(HC, HR, [sd * 1, 0.1, 0.35], -0.1).p, [sd * 1, 0.2, 0.6], 0.6, 0.18, GLAZE2, 5);
});
const smile = new T.TorusGeometry(0.28, 0.045, 4, 10, Math.PI); smile.rotateZ(Math.PI);
put(head, smile, P(0x6a2a1a), surf(SN, SNR, [0, -0.2, -1], -0.02).p);
// glaze cap with drips + sprinkles
glazeCap(head, [HC[0], HC[1], HC[2] + 0.05], HR, 0.95, 8, 0.5);
sprinkles(head, [HC[0], HC[1] + 0.12, HC[2]], [HR[0], HR[1], HR[2]], 40, 0.6, 2);
// ---- WINGS (flap): dough bones, glaze membrane with scalloped edges, glowing tips
[-1, 1].forEach((sd) => {
  const sh = [sd * 1.0, 3.95, -0.55];
  const w = joint(sd < 0 ? 'WingN' : 'WingP', sh, { type: 'wing', sd });
  const elbow = [sd * 2.1, 5.3, -0.2], wrist = [sd * 3.2, 6.3, 0.15];
  const tips = [[sd * 4.6, 5.5, 0.6], [sd * 4.3, 4.3, 1.1], [sd * 3.4, 3.55, 1.25], [sd * 2.2, 3.4, 0.9]];
  limb(w, sh, elbow, 0.24, 0.19, DOUGH, 7);
  put(w, ball(0.2, 1), DOUGH2, elbow);
  limb(w, elbow, wrist, 0.19, 0.15, DOUGH, 7);
  put(w, ball(0.2, 1), DOUGH2, wrist);
  spike(w, wrist, [sd * 0.2, 1, 0.1], 0.45, 0.12, CREAM, 5); // thumb claw
  tips.forEach((t, i) => { limb(w, wrist, t, 0.12, 0.07, DOUGH2, 5); put(w, ball(0.15, 1), JAM, t); });
  // membrane: from the shoulder round wrist, tips, back to the body, scalloped between tips
  const sc = (a, b, k) => [(a[0] + b[0]) / 2 - sd * 0.25 * k, (a[1] + b[1]) / 2 + 0.05, (a[2] + b[2]) / 2 - 0.12 * k];
  const ring = [sh, elbow, wrist, tips[0], sc(tips[0], tips[1], 1), tips[1], sc(tips[1], tips[2], 1), tips[2], sc(tips[2], tips[3], 1), tips[3], [sd * 1.25, 3.4, 0.2]];
  membrane(w, ring, MEM);
  // membrane veins of a darker pink
  [tips[1], tips[2]].forEach((t) => limb(w, wrist, [(wrist[0] + t[0]) / 2, (wrist[1] + t[1]) / 2, (wrist[2] + t[2]) / 2], 0.09, 0.06, MEM2, 4));
});
// ---- LEGS: short chunky dough legs with big round thighs, cream toe claws
[[-0.95, 'F'], [1.25, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 1.05;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 2.0, z], { type: 'leg', phase: sd });
    put(L, blob(fb === 'B' ? 0.72 : 0.6, fb === 'B' ? 0.95 : 0.8, fb === 'B' ? 0.9 : 0.68, 1), DOUGH, [x * 1.08, 1.75, z]);
    limb(L, [x * 1.1, 1.5, z], [x * 1.12, 0.45, z - 0.08], 0.56, 0.5, DOUGH, 8);
    put(L, blob(0.6, 0.34, 0.72, 1), DOUGH2, [x * 1.12, 0.32, z - 0.2]);
    [-1, 0, 1].forEach((t) => spike(L, [x * 1.12 + t * 0.28, 0.17, z - 0.8], [t * 0.2, -0.2, -1], 0.28, 0.12, WHITE, 5));
  });
});
// ---- TAIL (sways): curls up at the end into a glazed tuft with glowing jam spikes
const tail = joint('Tail', [0, 2.4, 2.1], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.2 });
const tp = curvePts([[0, 2.4, 2.0], [0, 1.6, 3.2], [0, 1.4, 4.3], [0, 2.0, 5.1], [0, 2.75, 5.2]], 9);
chain(tail, tp, 0.62, 0.22, DOUGH, 7);
tp.forEach((p, i) => { if (i > 0 && i < tp.length - 1 && i % 2 === 1) spike(tail, [p[0], p[1] + 0.35 - i * 0.03, p[2]], [0, 1, 0.3], 0.5 - i * 0.03, 0.15, i % 4 === 1 ? JAM : GLAZE2, 5); });
const tt = tp[tp.length - 1];
put(tail, blob(0.35, 0.3, 0.35, 1), GLAZE, tt);
spike(tail, tt, [0, 1, -0.2], 0.55, 0.18, JAMO, 5);
spike(tail, tt, [0.6, 0.8, 0.1], 0.45, 0.14, JAM, 5);
spike(tail, tt, [-0.6, 0.8, 0.1], 0.45, 0.14, JAM, 5);
// ---- THE FLOATING DONUT (spins) over its back, glazed + glowing sprinkles
const DN = [0, 5.75, 1.3];
const donut = joint('Donut', DN, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1, spin: 1.4 });
const tiltD = 0.45;
const dg = new T.TorusGeometry(0.75, 0.4, 7, 14); dg.rotateX(Math.PI / 2 - tiltD);
put(donut, dg, DOUGH, DN);
const gz = new T.TorusGeometry(0.75, 0.34, 5, 14); gz.rotateX(Math.PI / 2); gz.scale(1.02, 0.7, 1.02); gz.rotateX(-tiltD);
put(donut, gz, GLAZE, [DN[0], DN[1] + 0.14 * Math.cos(tiltD), DN[2] + 0.14 * Math.sin(tiltD)]);
for (let k = 0; k < 14; k++) {
  const a = (k / 14) * Math.PI * 2, r = 0.72 + ((k * 3) % 5 - 2) * 0.09;
  const lp = V(Math.cos(a) * r, 0.42, Math.sin(a) * r).applyAxisAngle(V(1, 0, 0), -tiltD);
  const m = put(donut, box(0.07, 0.07, 0.22), SPR[k % 5], [DN[0] + lp.x, DN[1] + lp.y, DN[2] + lp.z]);
  m.rotation.set(-tiltD, a + k, 0);
}
const jr = new T.TorusGeometry(1.35, 0.05, 3, 24); jr.rotateX(Math.PI / 2 + 0.3); // a glowing jam ring round it
put(donut, jr, JAM, DN);
// ---- ITS OWN TRICKS
act('Flap Hover', 2.4, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.55, c: 'wave', f: 3, t0: 0, t1: 2.4 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.55, c: 'wave', f: 3, t0: 0, t1: 2.4 },
  { p: 'body', k: 'lift', a: 2.0, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0.2, t1: 2.2 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0.2, t1: 2.2 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0.2, t1: 2.2 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0.2, t1: 2.2 },
]);
act('Donut Toss', 2.0, [
  { p: 'Donut', k: 'lift', a: 2.4, c: 'bump', t0: 0, t1: 1.6 },
  { p: 'Donut', k: 'rot', ax: [1, 0, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0, t1: 1.7 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 1.4, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 3, t0: 1.4, t1: 2.0 },
]);
act('Sprinkle Roar', 1.9, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 1.9 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 1.9 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 7, t0: 0.4, t1: 1.6 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'hold', t0: 0, t1: 1.9 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'hold', t0: 0, t1: 1.9 },
]);
act('Tail Twirl', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.5 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.8, c: 'wave', f: 3, t0: 0, t1: 1.6 },
]);
// ==== MODEL END
