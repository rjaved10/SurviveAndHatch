// META {"name":"Donut Dragon","rarity":"Mythic","egg":"Candy","anim":"Dragon","accent":"#ff2a7a","bg":"#1c0a14","cam":[0,4.4,20],"look":[0,3.4,-0.3]}
// ==== MODEL START
// DONUT DRAGON (MYTHIC, menacing): a sugar-crazed candy beast. Dark-chocolate hide under black licorice armour,
// dripping raspberry glaze studded with glowing sprinkles, a spine of jagged candy-glass shards glowing pink and
// sour-blue, twisted red-and-black licorice horns, narrow sour-blue slit eyes under licorice brow plates, a gaping
// maw of sugar fangs with a glowing jam throat drooling jam, tattered raspberry wings veined with glowing jam,
// sugar-glass claws, a rock-candy mace on its tail, and a spiked glazed donut spinning over its back like a saw.
const CHOC = S(0x4a2618), CHOC2 = S(0x2e170f), LIC = S(0x1c1219), LIC2 = S(0x2e1b28), RLIC = S(0xa0122e);
const GLZ = S(0x8e1248), GLZ2 = S(0x6a0c36), MEM = S(0x4e0c2a), MEM2 = S(0x2c0718), SUGAR = S(0xf2e6d8), DOUGH = S(0x7a4422);
const DARK = P(0x080406);
const JAM = G(0xff2a7a), JAM2 = G(0xff9ccb), SOUR = G(0x5af2ff);
const SPR = [JAM, SOUR, G(0xfff15a), G(0x9dff5a), JAM2];
// (local helpers: a point ON an ellipsoid surface in direction d + its outward normal)
const surf = (C, R, d, out) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const n = V(u.x / R[0], u.y / R[1], u.z / R[2]).normalize();
  const p = V(C[0] + u.x * R[0], C[1] + u.y * R[1], C[2] + u.z * R[2]).add(n.clone().multiplyScalar(out || 0));
  return { p: [p.x, p.y, p.z], n: [n.x, n.y, n.z] };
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
// a jagged candy-glass shard: a tall faceted spike + a short side shard, glowing
const shard = (parent, at, dir, len, rad, mat) => {
  spike(parent, at, dir, len, rad, mat, 4);
  spike(parent, at, [dir[0] + 0.35, dir[1] * 0.7, dir[2] + 0.25], len * 0.5, rad * 0.6, mat, 4);
};
// raspberry glaze over a dome: a cap hugging the top, wavy drips hanging off its edge
const glazeCap = (parent, C, R, th, n, seed) => {
  const g = new T.SphereGeometry(1, 14, 6, 0, Math.PI * 2, 0, th);
  g.scale(R[0] * 1.04, R[1] * 1.04, R[2] * 1.04);
  put(parent, g, GLZ, C);
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + seed;
    const len = 0.24 + ((k * 7 + seed * 3) % 4) * 0.09;
    const t = th + len * 0.35;
    const p = [C[0] + Math.sin(t) * Math.cos(a) * R[0] * 1.03, C[1] + Math.cos(t) * R[1] * 1.03, C[2] + Math.sin(t) * Math.sin(a) * R[2] * 1.03];
    const m = put(parent, blob(0.2, len, 0.09, 1), k % 2 ? GLZ2 : GLZ, p);
    const Yd = V(-Math.cos(t) * Math.cos(a) * R[0], Math.sin(t) * R[1], -Math.cos(t) * Math.sin(a) * R[2]).normalize();
    const Zd = V(Math.sin(t) * Math.cos(a) / R[0], Math.cos(t) / R[1], Math.sin(t) * Math.sin(a) / R[2]).normalize();
    m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(Yd, Zd), Yd, Zd));
    put(parent, ball(0.13, 1), GLZ, [p[0] + Yd.x * len * 0.85, p[1] + Yd.y * len * 0.85, p[2] + Yd.z * len * 0.85]);
  }
};
// ---- BODY: a heavy chocolate barrel, deep chest, licorice belly plates, raspberry glaze over the back
const BC = [0, 2.6, 0.35], BR = [1.55, 1.4, 1.95];
put(root, blob(BR[0], BR[1], BR[2], 2), CHOC, BC);
const CH = [0, 3.0, -0.95], CHR = [1.3, 1.35, 1.05];
put(root, blob(CHR[0], CHR[1], CHR[2], 2), CHOC, CH);
for (let k = 0; k < 4; k++) { // licorice belly plates with glowing jam seams
  const y = 3.55 - k * 0.5, w = 0.9 - Math.abs(k - 1.2) * 0.12, z = -1.82 + Math.abs(k - 1.4) * 0.1;
  put(root, blob(w, 0.24, 0.32, 1), k % 2 ? LIC2 : LIC, [0, y, z], [-0.25 + k * 0.12, 0, 0]);
  put(root, box(w * 1.3, 0.05, 0.1), JAM, [0, y - 0.25, z - 0.12], [-0.25 + k * 0.12, 0, 0]);
}
glazeCap(root, BC, BR, 1.25, 14, 0.2);
sprinkles(root, BC, BR, 46, 0.6, 0);
// licorice shoulder pauldrons, each with candy-glass shards
[-1, 1].forEach((sd) => {
  const s = surf(CH, CHR, [sd, 0.35, -0.1], 0.05);
  const pl = put(root, blob(0.7, 0.28, 0.7, 0), LIC, s.p);
  pl.quaternion.setFromUnitVectors(V(0, 1, 0), V(...s.n));
  const rr = put(root, new T.TorusGeometry(0.62, 0.07, 3, 8), RLIC, s.p);
  rr.quaternion.setFromUnitVectors(V(0, 0, 1), V(...s.n));
  shard(root, s.p, [s.n[0] + sd * 0.2, s.n[1] + 0.7, s.n[2] + 0.2], 0.85, 0.16, sd < 0 ? JAM : SOUR);
});
// SPINE: jagged candy-glass shards, pink and sour-blue
const crest = curvePts([[0, 4.25, -1.2], [0, 4.1, -0.2], [0, 3.95, 0.7], [0, 3.5, 1.7], [0, 2.9, 2.35]], 7);
crest.forEach((p, i) => {
  const L = 1.0 - Math.abs(i - 2.5) * 0.1;
  spike(root, [p[0], p[1] - 0.2, p[2]], [0, 1, 0.45], L, 0.24, i % 2 ? SOUR : JAM, 4);
  spike(root, [p[0], p[1] - 0.15, p[2] + 0.2], [0, 1, 1.0], L * 0.5, 0.14, LIC, 4);
});
// NECK: arched, licorice throat plates
const np = curvePts([[0, 3.6, -1.3], [0, 4.25, -1.85], [0, 4.7, -2.15]], 4);
chain(root, np, 0.75, 0.6, CHOC, 8);
np.slice(1, 4).forEach((p, i) => put(root, box(0.75, 0.24, 0.28), i % 2 ? LIC2 : LIC, [p[0], p[1] - 0.15, p[2] - 0.55], [0.6, 0, 0]));
// ---- HEAD (low + forward): wedge skull, gaping maw of sugar fangs, jam throat, slit eyes, licorice horns
const head = joint('Head', [0, 4.55, -2.0], { type: 'move', axis: [1, 0, 0], amp: 0.07, speed: 1.5 });
const HC = [0, 4.95, -2.55], HR = [1.02, 0.85, 0.95];
put(head, blob(HR[0], HR[1], HR[2], 2), CHOC, HC);
const sn = limb(head, [0, 4.92, -2.75], [0, 4.72, -4.25], 0.6, 0.34, CHOC, 6); // long tapering snout
sn.scale.set(1, 1, 0.72); // (flattened: the cylinder's local z is the snout's height)
put(head, box(0.42, 0.18, 1.3), LIC, [0, 5.12, -3.55], [-0.14, 0, 0]); // licorice nose plate
spike(head, [0, 5.05, -4.1], [0, 1, -0.35], 0.5, 0.13, LIC2, 4); // nose horn
const jw = limb(head, [0, 4.1, -2.65], [0, 3.62, -3.9], 0.5, 0.3, CHOC2, 6); // dropped lower jaw
jw.scale.set(1, 1, 0.5);
put(head, box(0.62, 0.1, 1.05), JAM, [0, 4.28, -3.25], [-0.25, 0, 0]); // glowing jam in the open maw
put(head, blob(0.42, 0.28, 0.36, 1), JAM2, [0, 4.42, -2.75]); // glowing throat
put(head, box(1.25, 0.24, 0.6), LIC, [0, 5.4, -3.0], [-0.15, 0, 0]); // licorice brow ridge
[-1, 1].forEach((sd) => {
  // rows of sugar fangs, top and bottom (long ones at the front)
  for (let k = 0; k < 5; k++) {
    spike(head, [sd * (0.48 - k * 0.02), 4.56 - k * 0.04, -2.85 - k * 0.27], [0, -1, -0.1], k === 3 ? 0.5 : 0.28, k === 3 ? 0.09 : 0.06, SUGAR, 4);
    spike(head, [sd * (0.42 - k * 0.02), 4.15 - k * 0.13, -2.85 - k * 0.24], [0, 1, 0.1], k === 2 ? 0.4 : 0.22, 0.06, SUGAR, 4);
  }
  put(head, box(0.16, 0.06, 0.12), DARK, [sd * 0.2, 4.85, -4.38], [0.25, 0, -sd * 0.5]); // nostril slits
  // EYE: dark socket, narrow sour-blue slit (inner end low), a heavy licorice brow plate over it
  put(head, box(0.54, 0.28, 0.14), DARK, [sd * 0.55, 5.18, -3.3], [0, -sd * 0.5, sd * 0.3]);
  put(head, box(0.48, 0.11, 0.1), SOUR, [sd * 0.56, 5.17, -3.36], [0, -sd * 0.5, sd * 0.32]);
  put(head, box(0.74, 0.22, 0.46), LIC2, [sd * 0.55, 5.4, -3.25], [-0.2, -sd * 0.5, sd * 0.45]);
  // twisted red + black licorice horns sweeping back, a sharp sugar-glass point
  const hp = curvePts([[sd * 0.5, 5.55, -2.65], [sd * 0.95, 6.15, -2.25], [sd * 1.25, 6.55, -1.55], [sd * 1.3, 6.65, -0.85]], 7);
  for (let i = 0; i < hp.length - 1; i++) limb(head, hp[i], hp[i + 1], 0.27 - i * 0.03, 0.25 - i * 0.03, i % 2 ? LIC : RLIC, 6);
  for (let i = 1; i < hp.length - 1; i++) put(head, ball(0.255 - i * 0.03, 1), i % 2 ? RLIC : LIC, hp[i]);
  const hd = V(hp[7][0] - hp[6][0], hp[7][1] - hp[6][1], hp[7][2] - hp[6][2]).normalize();
  spike(head, hp[7], [hd.x, hd.y, hd.z], 0.5, 0.06, JAM, 4);
  // licorice cheek frills
  spike(head, [sd * 0.85, 4.75, -2.35], [sd * 1, -0.15, 0.7], 0.75, 0.2, LIC, 4);
  spike(head, [sd * 0.8, 4.45, -2.45], [sd * 1, -0.5, 0.6], 0.55, 0.15, LIC2, 4);
});
// a crest of candy-glass shards behind the horns
[[0, 5.65, -2.35, 0.7], [0, 5.55, -1.95, 0.6], [0, 5.3, -1.6, 0.5]].forEach(([x, y, z, l], i) => spike(head, [x, y, z], [0, 1, 0.7], l, 0.16, i % 2 ? SOUR : JAM, 4));
glazeCap(head, [HC[0], HC[1] + 0.05, HC[2] + 0.25], [HR[0] * 0.95, HR[1], HR[2] * 0.9], 0.85, 7, 0.5);
// ---- WINGS (flap): chocolate bones, tattered raspberry membrane, glowing jam veins, sugar talons
[-1, 1].forEach((sd) => {
  const sh = [sd * 1.0, 3.95, -0.55];
  const w = joint(sd < 0 ? 'WingN' : 'WingP', sh, { type: 'wing', sd });
  const elbow = [sd * 2.2, 5.35, -0.15], wrist = [sd * 3.35, 6.35, 0.2];
  const tips = [[sd * 4.9, 5.4, 0.65], [sd * 4.5, 4.0, 1.15], [sd * 3.45, 3.2, 1.3], [sd * 2.2, 3.15, 0.9]];
  limb(w, sh, elbow, 0.25, 0.19, CHOC2, 6);
  put(w, ball(0.22, 1), LIC, elbow);
  limb(w, elbow, wrist, 0.19, 0.15, CHOC2, 6);
  put(w, ball(0.21, 1), LIC, wrist);
  spike(w, wrist, [sd * 0.2, 1, 0.1], 0.6, 0.12, SUGAR, 4); // wrist talon
  tips.forEach((t) => {
    limb(w, wrist, t, 0.11, 0.06, CHOC2, 5);
    spike(w, t, [t[0] - wrist[0], t[1] - wrist[1], t[2] - wrist[2]], 0.35, 0.07, SUGAR, 4);
  });
  // membrane with deep tattered notches between the fingers
  const sc = (a, b) => [wrist[0] + ((a[0] + b[0]) / 2 - wrist[0]) * 0.72, wrist[1] + ((a[1] + b[1]) / 2 - wrist[1]) * 0.72, (a[2] + b[2]) / 2 - 0.1];
  const ring = [sh, elbow, wrist, tips[0], sc(tips[0], tips[1]), tips[1], sc(tips[1], tips[2]), tips[2], sc(tips[2], tips[3]), tips[3], [sd * 1.25, 3.3, 0.2]];
  membrane(w, ring, MEM);
  // glowing jam veins zig-zagging across the membrane (both faces)
  [tips[1], tips[2]].forEach((t) => {
    const a = wrist, m1 = [(a[0] * 2 + t[0]) / 3 + 0.15, (a[1] * 2 + t[1]) / 3 + 0.12, (a[2] * 2 + t[2]) / 3], m2 = [(a[0] + t[0] * 2) / 3 - 0.1, (a[1] + t[1] * 2) / 3, (a[2] + t[2] * 2) / 3];
    [-0.06, 0.06].forEach((dz) => chain(w, [[a[0], a[1], a[2] + dz], [m1[0], m1[1], m1[2] + dz], [m2[0], m2[1], m2[2] + dz]], 0.05, 0.04, JAM, 4));
  });
});
// ---- LEGS: thick chocolate legs, licorice greaves with jam slots, hooked sugar-glass claws
[[-0.95, 'F'], [1.3, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 1.1, xf = sd * 1.28;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 2.0, z], { type: 'leg', phase: sd });
    put(L, blob(fb === 'B' ? 0.75 : 0.62, fb === 'B' ? 0.95 : 0.8, fb === 'B' ? 0.9 : 0.68, 1), CHOC, [x * 1.05, 1.75, z]);
    limb(L, [x * 1.08, 1.5, z], [xf, 0.45, z - 0.08], 0.55, 0.48, CHOC, 7);
    put(L, new T.CylinderGeometry(0.55, 0.58, 0.5, 7), LIC, [xf * 0.99, 0.9, z - 0.06]);
    put(L, box(0.08, 0.3, 0.05), JAM, [xf * 0.99, 0.9, z - 0.64]);
    spike(L, [xf * 0.99 + sd * 0.45, 1.05, z - 0.06], [sd, 0.5, 0.1], 0.4, 0.12, LIC2, 4);
    put(L, blob(0.6, 0.32, 0.72, 1), CHOC2, [xf, 0.32, z - 0.2]);
    [-1, 0, 1].forEach((t) => spike(L, [xf + t * 0.28, 0.24, z - 0.82], [t * 0.2, -0.35, -1], 0.4, 0.12, SUGAR, 4));
  });
});
// ---- TAIL (lashes): chocolate, licorice bands, candy-glass shards, a rock-candy mace at the end
const tail = joint('Tail', [0, 2.4, 2.1], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.2 });
const tp = curvePts([[0, 2.4, 2.0], [0, 1.65, 3.2], [0, 1.45, 4.3], [0, 1.9, 5.1], [0, 2.55, 5.3]], 9);
chain(tail, tp, 0.6, 0.22, CHOC, 7);
tp.forEach((p, i) => {
  if (i > 0 && i < tp.length - 1 && i % 2 === 1) spike(tail, [p[0], p[1] + 0.35 - i * 0.03, p[2]], [0, 1, 0.35], 0.6 - i * 0.03, 0.16, i % 4 === 1 ? JAM : SOUR, 4);
  if (i > 0 && i < tp.length - 1 && i % 2 === 0) {
    const d = V(tp[i + 1][0] - tp[i - 1][0], tp[i + 1][1] - tp[i - 1][1], tp[i + 1][2] - tp[i - 1][2]).normalize();
    const r = put(tail, new T.TorusGeometry(0.62 - i * 0.045, 0.08, 3, 8), RLIC, p);
    r.quaternion.setFromUnitVectors(V(0, 0, 1), d);
  }
});
const tt = tp[tp.length - 1];
put(tail, blob(0.42, 0.38, 0.42, 0), LIC, tt);
[[0, 1, -0.2], [0.9, 0.4, 0.1], [-0.9, 0.4, 0.1], [0, 0.3, 1], [0.5, -0.3, 0.6], [-0.5, -0.3, 0.6]].forEach((d, i) => {
  const u = V(...d).normalize();
  spike(tail, [tt[0] + u.x * 0.3, tt[1] + u.y * 0.28, tt[2] + u.z * 0.3], d, 0.5, 0.13, i % 2 ? SOUR : JAM, 4);
});
// ---- THE SAW DONUT (spins fast) over its back: glazed, glowing sprinkles, a rim of candy-glass teeth
const DN = [0, 5.9, 1.35];
const donut = joint('Donut', DN, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1, spin: 2.4 });
const tiltD = 0.4;
const dg = new T.TorusGeometry(0.75, 0.38, 6, 12); dg.rotateX(Math.PI / 2 - tiltD);
put(donut, dg, DOUGH, DN);
const gz = new T.TorusGeometry(0.75, 0.33, 5, 12); gz.rotateX(Math.PI / 2); gz.scale(1.02, 0.7, 1.02); gz.rotateX(-tiltD);
put(donut, gz, GLZ, [DN[0], DN[1] + 0.14 * Math.cos(tiltD), DN[2] + 0.14 * Math.sin(tiltD)]);
for (let k = 0; k < 12; k++) {
  const a = (k / 12) * Math.PI * 2, r = 0.72 + ((k * 3) % 5 - 2) * 0.09;
  const lp = V(Math.cos(a) * r, 0.4, Math.sin(a) * r).applyAxisAngle(V(1, 0, 0), -tiltD);
  const m = put(donut, box(0.07, 0.07, 0.22), SPR[k % 5], [DN[0] + lp.x, DN[1] + lp.y, DN[2] + lp.z]);
  m.rotation.set(-tiltD, a + k, 0);
  // saw teeth: raked candy-glass shards round the outer rim
  const o = V(Math.cos(a) * 1.1, 0, Math.sin(a) * 1.1).applyAxisAngle(V(1, 0, 0), -tiltD);
  const dd = V(Math.cos(a) - Math.sin(a) * 0.6, 0, Math.sin(a) + Math.cos(a) * 0.6).applyAxisAngle(V(1, 0, 0), -tiltD);
  spike(donut, [DN[0] + o.x, DN[1] + o.y, DN[2] + o.z], [dd.x, dd.y, dd.z], 0.45, 0.11, k % 2 ? JAM : SOUR, 4);
}
// ---- VFX
fx('Head', [0, 4.05, -3.95], 'drip', { rate: 6, size: [0.2, 0.12], color: 0xff2a7a, color2: 0xa00a40 });
fx('Head', [0, 4.45, -3.7], 'flame', { rate: 10, size: [0.4, 0.05], speed: [0.6, 1.4], color: 0xff2a7a, color2: 0xffb0d8, light: 5 });
fx('Donut', DN, 'sparks', { rate: 12, color: 0xff9ccb, color2: 0x5af2ff });
fx('body', [0, 3.0, 0.3], 'glitter', { onPart: true, rate: 10, color: 0xff9ccb, color2: 0x5af2ff });
// ---- ITS OWN TRICKS
act('Sugar Rush Dive', 2.4, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'wave', f: 3.5, t0: 0, t1: 1.5 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'wave', f: 3.5, t0: 0, t1: 1.5 },
  { p: 'body', k: 'lift', a: 2.2, c: 'bump', t0: 0.05, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0.05, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'bump', t0: 1.3, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 1.3, t1: 2.3 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 1.4, t1: 2.3 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 1.4, t1: 2.3 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0.2, t1: 2.2 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0.2, t1: 2.2 },
]);
act('Saw Donut Fling', 2.0, [
  { p: 'Donut', k: 'lift', a: 2.6, c: 'bump', t0: 0, t1: 1.6 },
  { p: 'Donut', k: 'rot', ax: [0, 1, 0], a: Math.PI * 8, c: 'ramp', t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0, t1: 1.7 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'bump', t0: 0, t1: 0.8 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 1.4, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 3, t0: 1.4, t1: 2.0 },
]);
act('Candy Roar', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.1, c: 'wave', f: 9, t0: 0.4, t1: 1.7 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.75, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.75, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Donut', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.0 },
]);
act('Mace Tail Slam', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: -0.9, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0.8, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 11, t0: 1.0, t1: 1.7 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: -0.3, c: 'bump', t0: 0, t1: 1.0 },
]);
// ==== MODEL END
