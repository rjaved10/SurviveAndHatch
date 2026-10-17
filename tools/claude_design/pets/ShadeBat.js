// META {"name":"Shade Bat","rarity":"Mythic","egg":"Shadow","anim":"Bird","accent":"#ff1f4f","bg":"#0b0710","cam":[0,5.2,24],"look":[0,4.8,0]}
// ==== MODEL START
// SHADE BAT (MYTHIC, menacing): a hovering vampire bat-fiend. A hunched barrel of night-black fur under an
// obsidian chest plate carved with blood-red runes, a spiked fur collar and rune-cut pauldrons where its arms
// meet the wings. A pug-snouted demon face: a jagged nose-leaf, a gaping maw with two long dripping fangs and a
// burning red throat, FOUR narrow blood-red slit eyes under brow plates, and huge torn ears lined with glowing
// veins. Enormous scalloped wings of dark membrane on bony fingers, hooked thumb claws, crimson veins. Hooked
// hanging talons, a barbed tail, and a jagged BLOOD MOON crescent spinning like a sickle behind its head.
const FUR = S(0x241b30), FUR2 = S(0x16101e), FUR3 = S(0x352847), ARM = S(0x2b2633), ARM2 = S(0x1a1720);
const MEM = S(0x3a1530), MEM2 = S(0x26101f), EARIN = S(0x5c0b25), BONE = S(0xcfc3b2), CLAW = S(0x120e16);
const DARK = P(0x060407);
const RED = G(0xff1f4f), RED2 = G(0xff7a96), HOT = G(0xffd0d8);
// a flat blade (ear, nose-leaf, frill): a 4-sided cone squashed flat, pointing along dir, its face toward upv
const fin = (parent, base, dir, len, w, th, mat, upv) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const geo = cone(w, len, 4); geo.rotateY(Math.PI / 4); geo.scale(1, 1, th / w);
  const m = new T.Mesh(geo, mat);
  const u = V(upv[0], upv[1], upv[2]).normalize();
  const x = new T.Vector3().crossVectors(d, u).normalize();
  const z = new T.Vector3().crossVectors(x, d).normalize();
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, d, z));
  const q = loc(parent, base);
  m.position.set(q[0], q[1], q[2]).add(d.clone().multiplyScalar(len / 2));
  parent.add(m);
  return m;
};
// a double-sided thin triangle (wing membrane)
const tri = (parent, a, b, c, mat, th) => {
  const t = th || 0.05;
  const nrm = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(V(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize().multiplyScalar(t);
  const A = V(...loc(parent, a)), B = V(...loc(parent, b)), C2 = V(...loc(parent, c));
  const pos = [];
  const f = (p, q, r, o) => pos.push(p.x + o.x, p.y + o.y, p.z + o.z, q.x + o.x, q.y + o.y, q.z + o.z, r.x + o.x, r.y + o.y, r.z + o.z);
  f(A, B, C2, nrm); f(A, C2, B, nrm.clone().negate());
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  parent.add(new T.Mesh(g, mat));
};
// a glowing rune line through points
const rune = (parent, pts, r) => { for (let i = 0; i < pts.length - 1; i++) limb(parent, pts[i], pts[i + 1], r || 0.05, r || 0.05, RED, 4); };

// ---- BODY: a hunched furry barrel, pelvis, belly tufts
const BC = [0, 4.35, 0.3];
put(root, blob(1.45, 1.55, 1.35, 2), FUR, BC, [-0.25, 0, 0]);
put(root, blob(1.25, 0.95, 1.15, 1), FUR3, [0, 5.35, -0.1]); // hunched shoulders
put(root, blob(0.95, 0.85, 0.95, 1), FUR2, [0, 3.0, 0.75]); // pelvis
for (let k = -2; k <= 2; k++) spike(root, [k * 0.38, 3.15, -0.2 + Math.abs(k) * 0.2], [k * 0.15, -1, -0.2], 0.7, 0.2, k % 2 ? FUR2 : FUR, 4); // belly tufts
// obsidian chest plate, rune-carved
put(root, blob(1.0, 1.05, 0.32, 1), ARM, [0, 4.45, -1.08], [0.28, 0, 0]);
put(root, blob(0.7, 0.75, 0.22, 1), ARM2, [0, 4.35, -1.22], [0.28, 0, 0]);
rune(root, [[0, 5.15, -1.4], [0, 4.35, -1.48], [0, 3.75, -1.3]], 0.065);
rune(root, [[-0.45, 4.85, -1.36], [0, 4.6, -1.46], [0.45, 4.85, -1.36]], 0.05);
rune(root, [[-0.4, 4.0, -1.32], [0, 4.2, -1.44], [0.4, 4.0, -1.32]], 0.05);
put(root, blob(0.2, 0.2, 0.1, 1), HOT, [0, 4.6, -1.5]); // a burning rune heart
// spiked fur collar round the neck
for (let k = 0; k < 10; k++) {
  const a = (k / 9) * Math.PI * 1.3 - Math.PI * 0.65 - Math.PI / 2;
  const dx = Math.cos(a), dz = Math.sin(a);
  spike(root, [dx * 0.95, 5.75, -0.35 + dz * 0.75], [dx, 0.55, dz * 0.6 + 0.35], 0.85, 0.24, k % 2 ? FUR2 : FUR3, 4);
}
// back spines down the hunch, glowing roots
[[5.95, 0.4, 0.85], [5.55, 1.05, 0.75], [4.95, 1.5, 0.6], [4.25, 1.7, 0.5]].forEach(([y, z, l]) => {
  spike(root, [0, y, z], [0, 0.8, 1], l, 0.2, ARM2, 4);
  put(root, ball(0.13, 1), RED, [0, y, z]);
});
// rune-cut pauldrons where the wings join
[-1, 1].forEach((sd) => {
  const pc = [sd * 1.25, 5.3, 0.05];
  put(root, blob(0.62, 0.48, 0.7, 0), ARM, pc, [0, 0, -sd * 0.5]);
  put(root, blob(0.66, 0.12, 0.74, 1), ARM2, [sd * 1.35, 5.0, 0.05], [0, 0, -sd * 0.5]);
  spike(root, [sd * 1.45, 5.55, -0.2], [sd * 0.7, 1, -0.1], 0.7, 0.16, ARM2, 4);
  spike(root, [sd * 1.5, 5.45, 0.3], [sd * 0.8, 0.9, 0.3], 0.55, 0.13, ARM2, 4);
  rune(root, [[sd * 1.55, 5.45, -0.35], [sd * 1.75, 5.15, 0.0], [sd * 1.62, 5.0, 0.4]], 0.045);
});

// ---- TAIL: a short barbed tail
const tail = joint('Tail', [0, 2.9, 1.45], { type: 'move', axis: [0, 1, 0], amp: 0.2, speed: 1.6 });
const tp = curvePts([[0, 2.95, 1.4], [0, 2.6, 2.1], [0, 2.4, 2.8], [0, 2.55, 3.35]], 5);
chain(tail, tp, 0.26, 0.1, FUR2, 6);
const TT = tp[tp.length - 1];
spike(tail, TT, [0, 0.3, 1], 0.6, 0.2, ARM2, 4);
[-1, 1].forEach((sd) => spike(tail, [TT[0], TT[1], TT[2] - 0.1], [sd, 0.4, 0.3], 0.45, 0.12, ARM2, 4));
put(tail, ball(0.14, 1), RED, TT);

// ---- LEGS: dangling furry legs, bony shins, hooked black talons
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.7, 3.2, 0.7], { type: 'leg', phase: sd });
  put(L, blob(0.5, 0.6, 0.5, 1), FUR, [sd * 0.75, 3.0, 0.75]);
  limb(L, [sd * 0.8, 2.7, 0.75], [sd * 0.92, 1.9, 0.55], 0.2, 0.15, BONE, 6);
  put(L, ball(0.24, 1), FUR2, [sd * 0.92, 1.85, 0.55]);
  [-0.55, 0, 0.55].forEach((a) => {
    const ux = Math.sin(a) * 0.5, b = [sd * 0.92 + ux * 0.3, 1.8, 0.45];
    chain(L, [b, [b[0] + ux * 0.35, 1.65, 0.05], [b[0] + ux * 0.45, 1.35, -0.1], [b[0] + ux * 0.4, 1.25, 0.12]], 0.08, 0.03, CLAW, 4);
  });
});

// ---- HEAD: pug-snouted demon face, nose-leaf, gaping fanged maw, four slit eyes, huge torn ears
const head = joint('Head', [0, 5.8, -0.55], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 1.1 });
const HC = [0, 6.2, -1.0];
put(head, blob(1.12, 0.98, 1.0, 2), FUR3, HC);
put(head, blob(0.75, 0.45, 0.5, 1), FUR, [0, 6.6, -1.55]); // brow mass
put(head, blob(0.68, 0.5, 0.55, 1), FUR2, [0, 5.85, -1.75]); // snout
fin(head, [0, 6.05, -2.2], [0, 1, -0.25], 0.95, 0.38, 0.08, ARM2, [0, 0, -1]); // the jagged nose-leaf
fin(head, [0, 6.0, -2.24], [0, 1, -0.25], 0.55, 0.2, 0.06, RED, [0, 0, -1]);
[-1, 1].forEach((sd) => put(head, box(0.14, 0.08, 0.1), RED, [sd * 0.2, 5.85, -2.28], [0, 0, sd * 0.5])); // glowing nostrils
// the open maw: dark mouth, burning throat, dropped jaw
put(head, box(0.95, 0.5, 0.5), DARK, [0, 5.42, -1.85]);
put(head, blob(0.42, 0.24, 0.3, 1), RED, [0, 5.4, -1.62]);
put(head, blob(0.2, 0.12, 0.15, 1), HOT, [0, 5.42, -1.85]);
put(head, blob(0.6, 0.18, 0.55, 1), FUR2, [0, 5.05, -1.75], [-0.35, 0, 0]);
[-1, 1].forEach((sd) => {
  spike(head, [sd * 0.34, 5.65, -2.12], [sd * 0.08, -1, -0.12], 0.75, 0.11, BONE, 4); // the two long fangs
  for (let k = 0; k < 3; k++) spike(head, [sd * (0.1 + k * 0.08), 5.62, -2.12 + k * 0.08], [0, -1, 0], 0.22, 0.05, BONE, 3);
  spike(head, [sd * 0.3, 5.15, -2.05], [0, 1, -0.1], 0.32, 0.07, BONE, 3); // lower fangs
  spike(head, [sd * 0.12, 5.15, -2.1], [0, 1, -0.1], 0.2, 0.05, BONE, 3);
  // FOUR eyes: big main slits + two small ones above, all blood red
  styledEye('slit', head, [sd * 0.5, 6.4, -1.82], [sd * 0.45, 0.1, -1], 0.3, 0xff1f4f, ARM);
  styledEye('slit', head, [sd * 0.3, 6.82, -1.62], [sd * 0.3, 0.35, -1], 0.17, 0xff1f4f, ARM2);
  // cheek spikes
  spike(head, [sd * 0.95, 5.95, -1.2], [sd, -0.3, -0.3], 0.6, 0.16, FUR2, 4);
  // HUGE torn ears: dark outer, red inner with a glowing vein, notches, a spike at the tip
  const eb = [sd * 0.62, 6.85, -0.75], ed = [sd * 0.55, 1, 0.12];
  fin(head, eb, ed, 2.4, 0.75, 0.16, FUR, [0, 0.1, -1]);
  fin(head, [eb[0], eb[1] + 0.05, eb[2] - 0.12], ed, 2.0, 0.55, 0.06, EARIN, [0, 0.1, -1]);
  const en = V(...ed).normalize();
  limb(head, [eb[0] + en.x * 0.2, eb[1] + en.y * 0.2, eb[2] - 0.2], [eb[0] + en.x * 1.7, eb[1] + en.y * 1.7, eb[2] + en.z * 1.7 - 0.17], 0.05, 0.03, RED, 4);
  [0.6, 1.1].forEach((u) => spike(head, [eb[0] + en.x * 2.0 * u + sd * 0.3, eb[1] + en.y * 2.0 * u, eb[2] + en.z * 2.0 * u], [sd, 0.25, 0.1], 0.35, 0.1, FUR2, 4));
  spike(head, [eb[0] + en.x * 2.2, eb[1] + en.y * 2.2, eb[2] + en.z * 2.2], ed, 0.45, 0.1, ARM2, 4);
});
// brow horns
[-1, 1].forEach((sd) => spike(head, [sd * 0.55, 6.95, -1.35], [sd * 0.4, 1, 0.6], 0.6, 0.12, ARM2, 4));

// ---- WINGS: enormous scalloped membranes on bony fingers, hooked thumb claws, crimson veins
[-1, 1].forEach((sd) => {
  const W = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 1.3, 5.2, 0.2], { type: 'wing', sd });
  const gm = new T.Group(); gm.scale.x = sd; W.add(gm);
  const g = new T.Group(); g.rotation.set(0.05, -0.3, 0.12); gm.add(g); // the wing plane, built for +X
  const S0 = [0, 0, 0], E = [1.9, 1.35, 0.2], Wr = [3.7, 2.25, 0.35];
  const tips = [[6.6, 2.7, 0.7], [6.4, 0.3, 0.9], [5.3, -1.7, 0.9], [3.5, -2.6, 0.7]];
  const anchor = [0.35, -2.05, 0.25];
  const notch = (a, b) => [(a[0] + b[0]) / 2 * 0.74 + Wr[0] * 0.26, (a[1] + b[1]) / 2 * 0.74 + Wr[1] * 0.26, (a[2] + b[2]) / 2];
  for (let i = 0; i < tips.length - 1; i++) {
    const n = notch(tips[i], tips[i + 1]);
    tri(g, Wr, tips[i], n, i % 2 ? MEM : MEM2);
    tri(g, Wr, n, tips[i + 1], i % 2 ? MEM2 : MEM);
  }
  const n4 = [(tips[3][0] + anchor[0]) / 2 + 0.25, (tips[3][1] + anchor[1]) / 2 + 0.55, 0.45];
  tri(g, S0, Wr, tips[3], MEM);
  tri(g, S0, tips[3], n4, MEM2);
  tri(g, S0, n4, anchor, MEM);
  tri(g, S0, E, Wr, MEM2);
  // bones
  limb(g, S0, E, 0.32, 0.24, FUR2, 6); limb(g, E, Wr, 0.24, 0.18, FUR2, 6);
  put(g, blob(0.32, 0.32, 0.32, 0), ARM, E); put(g, blob(0.3, 0.3, 0.3, 0), ARM, Wr);
  spike(g, E, [-0.2, 1, 0], 0.5, 0.12, ARM2, 4);
  chain(g, curvePts([Wr, [Wr[0] + 0.1, Wr[1] + 0.6, Wr[2] - 0.2], [Wr[0] - 0.25, Wr[1] + 1.05, Wr[2] - 0.45], [Wr[0] - 0.55, Wr[1] + 0.95, Wr[2] - 0.6]], 4), 0.13, 0.03, CLAW, 4); // hooked thumb claw
  tips.forEach((t) => {
    limb(g, Wr, t, 0.13, 0.06, FUR2, 5);
    spike(g, t, [t[0] - Wr[0], t[1] - Wr[1], t[2] - Wr[2]], 0.5, 0.07, CLAW, 4);
  });
  // glowing veins on both faces
  const vein = (pts) => [0.07, -0.07].forEach((z) => { for (let i = 0; i < pts.length - 1; i++) limb(g, [pts[i][0], pts[i][1], pts[i][2] + z], [pts[i + 1][0], pts[i + 1][1], pts[i + 1][2] + z], 0.05, 0.04, RED, 4); });
  vein([[3.9, 1.7, 0.45], [4.6, 1.0, 0.6], [5.3, 1.25, 0.7], [5.9, 0.6, 0.8]]);
  vein([[3.4, 1.0, 0.4], [3.9, 0.0, 0.55], [4.6, -0.5, 0.7], [4.7, -1.2, 0.8]]);
  vein([[1.2, 0.2, 0.2], [1.9, -0.6, 0.35], [2.6, -0.4, 0.45], [2.9, -1.4, 0.55]]);
  [[5.0, 0.2, 0.75, 0.2], [2.4, -1.1, 0.5, 0.17]].forEach(([x, y, z, r]) => [0.08, -0.08].forEach((dz) => put(g, blob(r, r, 0.04, 1), RED2, [x, y, z + dz])));
});

// ---- THE BLOOD MOON: a jagged crescent sickle spinning behind its head
const MC = [0, 7.75, 0.75];
const moon = joint('Moon', MC, { type: 'move', axis: [0, 0, 1], amp: 0, speed: 0, spin: 1.6 });
const cres = new T.Shape();
cres.absarc(0, 0, 1.45, -0.55, Math.PI + 0.55, false);
cres.absarc(0, -0.75, 1.25, Math.PI + 0.35, -0.35, true);
const cg = new T.ExtrudeGeometry(cres, { depth: 0.26, bevelEnabled: false, curveSegments: 7 }); cg.translate(0, 0.3, -0.13);
put(moon, cg, ARM2, MC);
const cg2 = new T.ExtrudeGeometry(cres, { depth: 0.36, bevelEnabled: false, curveSegments: 7 }); cg2.translate(0, 0.3, -0.18); cg2.scale(0.86, 0.86, 1);
put(moon, cg2, RED, MC);
for (let k = 0; k < 7; k++) { // jagged teeth round the outer rim
  const a = -0.45 + (k / 6) * (Math.PI + 0.9);
  spike(moon, [MC[0] + Math.cos(a) * 1.4, MC[1] + 0.3 + Math.sin(a) * 1.4, MC[2]], [Math.cos(a), Math.sin(a), 0], 0.45, 0.13, ARM, 4);
}
put(moon, ball(0.22, 1), HOT, [MC[0], MC[1] + 1.55, MC[2]]);

// ---- VFX
fx('body', [0, 4.4, 0.3], 'smoke', { onPart: true, rate: 6, color: 0x2a1a36, color2: 0x0a060e });
fx('body', [0, 4.6, 0.2], 'aura', { onPart: true, rate: 4, color: 0xff1f4f, color2: 0x3a0616 });
fx('Head', [0, 5.0, -2.15], 'drip', { rate: 5, color: 0xff1f4f, color2: 0x8a0018, light: 5 });
fx('Moon', [MC[0], MC[1] + 1.2, MC[2]], 'sparks', { rate: 10, color: 0xff1f4f, color2: 0xffd0d8, light: 4 });

// ---- ITS OWN TRICKS
act('Shadow Swoop', 2.0, [
  { p: 'body', k: 'lift', a: 1.4, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0.6, t1: 1.7 },
  { p: 'body', k: 'lift', a: -0.8, c: 'bump', t0: 0.9, t1: 1.7 },
  { p: 'WingN', k: 'rot', ax: [0, 1, 0], a: -0.6, c: 'bump', t0: 0.6, t1: 1.7 },
  { p: 'WingP', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'bump', t0: 0.6, t1: 1.7 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.7, t1: 1.6 },
]);
act('Sonic Screech', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.1, c: 'wave', f: 12, t0: 0.4, t1: 1.9 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Moon', k: 'rot', ax: [0, 0, 1], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
]);
act('Cloak Of Night', 2.4, [
  { p: 'WingN', k: 'rot', ax: [0, 1, 0], a: 1.1, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'WingP', k: 'rot', ax: [0, 1, 0], a: -1.1, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'lift', a: -0.4, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 1.6, t1: 2.3 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 1.6, t1: 2.4 },
]);
act('Blood Moon Spin', 2.0, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.6 },
  { p: 'body', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 1.8 },
  { p: 'Moon', k: 'rot', ax: [0, 0, 1], a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'wave', f: 4, t0: 0, t1: 1.8 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 4, t0: 0, t1: 1.8 },
]);
// ==== MODEL END
