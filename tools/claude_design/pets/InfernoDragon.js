// META {"name":"Inferno Dragon","rarity":"Secret","egg":"Volcano","anim":"Dragon","accent":"#ff7a10","bg":"#140806","cam":[0,6.0,30],"look":[0,4.4,0.6]}
// ==== MODEL START
// INFERNO DRAGON (SECRET): a living VOLCANO on four legs. A hulking, low-slung charcoal-and-crimson dragon whose
// back is a ridge of smoking VOLCANIC CHIMNEYS spewing fire, its chest a FURNACE GRILLE of white-hot slits. A long
// arched neck carries a wedge head with a crown of ridged back-swept horns banded in lava, FOUR burning slit eyes,
// and a gaping jaw full of fangs around a white-hot throat dripping lava. Its huge wings are WINGS OF FIRE: dark
// crimson near the bones, the outer membranes a sheet of living flame torn into licking flame tongues. Lava-cracked
// armoured legs end in black talons, the tail ends in a cracked MOLTEN METEOR mace, and a ring of fire blades
// circles its feet.
const SC = S(0x2b1d1e), SC2 = S(0x1a1112), SC3 = S(0x3f2b2a), CRIM = S(0x7a1712), CRIM2 = S(0x52100d);
const BELLY = S(0x5e2c1c), HORN = S(0x1e1517), HORN2 = S(0x33231f), FANG = S(0xe6d2a8), CLAW = S(0x110b0c);
const DARK = P(0x070303);
const LAVA = G(0xff5a0a), FIRE = G(0xff9a1c), FIRE2 = G(0xff6a12), HOT = G(0xffe07a), WHITE = G(0xfff3d6);
// ---- local helpers
// a point on an ellipsoid (centre c, radii r) in direction d, pushed out by o, + its outward normal
const surf = (c, r, d, o) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const k = 1 / Math.sqrt((u.x / r[0]) ** 2 + (u.y / r[1]) ** 2 + (u.z / r[2]) ** 2);
  const n = V(u.x / (r[0] * r[0]), u.y / (r[1] * r[1]), u.z / (r[2] * r[2])).normalize();
  const oo = o || 0;
  return { p: [c[0] + u.x * k + n.x * oo, c[1] + u.y * k + n.y * oo, c[2] + u.z * k + n.z * oo], n: [n.x, n.y, n.z] };
};
// a double-sided thin triangle (wing membranes)
const tri = (parent, a, b, c, mat, th) => {
  const t = th || 0.05;
  const nrm = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(V(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize().multiplyScalar(t);
  const A = V(...loc(parent, a)), B = V(...loc(parent, b)), C2 = V(...loc(parent, c));
  const P2 = [];
  const f = (p, q, r, o) => P2.push(p.x + o.x, p.y + o.y, p.z + o.z, q.x + o.x, q.y + o.y, q.z + o.z, r.x + o.x, r.y + o.y, r.z + o.z);
  f(A, B, C2, nrm); f(A, C2, B, nrm.clone().negate());
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P2, 3));
  g.computeVertexNormals();
  const m = new T.Mesh(g, mat);
  parent.add(m);
  return m;
};
const lerp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
// a lava crack: a glowing zig-zag over an ellipsoid through directions ds
const crack = (parent, c, r, ds, w) => {
  const pts = ds.map((d) => surf(c, r, d, 0.02).p);
  for (let i = 0; i < pts.length - 1; i++) limb(parent, pts[i], pts[i + 1], w || 0.06, w || 0.06, i % 3 === 1 ? HOT : LAVA, 4);
};
// a jagged obsidian spike with a glowing root
const jag = (parent, at, dir, len, rad) => {
  spike(parent, at, dir, len, rad, HORN, 4);
  spike(parent, at, dir, len * 0.45, rad * 1.2, SC3, 4);
  put(parent, ball(rad * 0.7, 1), LAVA, at);
};
// a flame tongue: a glowing teardrop with a hot inner tongue
const flame = (parent, p, dir, size) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  put(parent, ball(size * 0.45, 1), FIRE2, p);
  spike(parent, p, [d.x, d.y, d.z], size * 1.8, size * 0.42, FIRE, 5);
  spike(parent, [p[0] + d.x * size * 0.3, p[1] + d.y * size * 0.3, p[2] + d.z * size * 0.3], [d.x, d.y, d.z], size * 1.0, size * 0.22, HOT, 4);
};

// ================= BODY: a heavy, low barrel, chest high and forward =================
const TC = [0, 3.15, 0.35], TR = [1.75, 1.45, 2.35];
put(root, blob(TR[0], TR[1], TR[2], 2), SC, TC);
const CC = [0, 3.55, -1.35], CR = [1.6, 1.5, 1.35];
put(root, blob(CR[0], CR[1], CR[2], 1), SC3, CC); // deep chest
const HC0 = [0, 3.05, 2.0], HR0 = [1.5, 1.25, 1.3];
put(root, blob(HR0[0], HR0[1], HR0[2], 1), SC, HC0); // hips
// crimson armour bands over the back, split by lava cracks
[[-0.2, 1.85, 1.6, 0.8], [1.15, 1.85, 1.55, 0.75]].forEach(([z, rx, ry, rz], i) => {
  const c = [0, 3.2, z];
  put(root, blob(rx, ry, rz, 1), i ? CRIM : CRIM2, c);
  [-1, 1].forEach((sd) => crack(root, c, [rx, ry, rz], [[sd, 0.05, -0.2], [sd * 0.85, 0.4, 0.2], [sd * 0.6, 0.65, -0.25], [sd * 0.3, 0.9, 0.1]], 0.06));
});
// belly: dark plates with white-hot seams (a furnace underneath), hugging the underside
const underY = (z) => {
  const t = (z - TC[2]) / TR[2], c = (z - CC[2]) / CR[2];
  const a = Math.abs(t) < 1 ? TC[1] - TR[1] * Math.sqrt(1 - t * t) : 9, b = Math.abs(c) < 1 ? CC[1] - CR[1] * Math.sqrt(1 - c * c) : 9;
  return Math.min(a, b);
};
for (let k = 0; k < 5; k++) {
  const z = -1.5 + k * 0.8;
  put(root, box(1.25 - Math.abs(k - 2) * 0.12, 0.26, 0.6), BELLY, [0, underY(z) + 0.1, z]);
  if (k < 4) put(root, box(1.0, 0.1, 0.14), LAVA, [0, underY(z + 0.4) + 0.06, z + 0.4]);
}
// FURNACE GRILLE on the chest: dark iron-black bars over white-hot slits, a molten heart behind
const GZ = surf(CC, CR, [0, -0.05, -1], 0).p[2];
put(root, blob(1.15, 1.0, 0.4, 1), SC2, [0, 3.45, GZ + 0.25]);
for (let k = 0; k < 4; k++) {
  const y = 3.95 - k * 0.32;
  put(root, box(1.45 - Math.abs(k - 1.5) * 0.2, 0.11, 0.12), k % 2 ? HOT : LAVA, [0, y - 0.16, GZ - 0.05]);
  put(root, box(1.65 - Math.abs(k - 1.5) * 0.2, 0.17, 0.32), SC2, [0, y, GZ - 0.02]);
}
put(root, box(0.2, 1.5, 0.36), CRIM2, [0, 3.45, GZ - 0.05]);
[-1, 1].forEach((sd) => jag(root, [sd * 0.95, 4.1, GZ + 0.05], [sd * 0.5, 0.5, -1], 0.55, 0.13));
// VOLCANIC CHIMNEYS down the spine: smoking cones with glowing craters + lava running down
const CHIM = [[0, 4.35, 0.15, 1.25], [0, 4.25, 1.15, 1.05], [0, 3.95, 2.1, 0.85]];
const chimTop = [];
CHIM.forEach(([x, y, z, h], i) => {
  const base = [x, y, z];
  const top = [x, y + h * 0.95, z + h * 0.32];
  const cm = put(root, new T.CylinderGeometry(0.3 * h, 0.62 * h, h, 6), i % 2 ? SC2 : HORN, lerp(base, top, 0.5));
  cm.quaternion.setFromUnitVectors(V(0, 1, 0), V(0, 0.95, 0.32).normalize());
  const rim = put(root, new T.TorusGeometry(0.32 * h, 0.08 * h, 4, 6), LAVA, top);
  rim.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, 0.95, 0.32).normalize());
  put(root, ball(0.24 * h, 1), HOT, top);
  [-1, 1].forEach((sd) => limb(root, [sd * 0.24 * h, top[1] - 0.05, top[2] - 0.05], [sd * 0.52 * h, y + 0.1, z - 0.05], 0.05, 0.07, LAVA, 4)); // lava dribbling down
  chimTop.push(top);
});
// jagged spikes flanking the chimney ridge + down the neck base
[-1, 1].forEach((sd) => {
  [[-0.55, 4.2, 0.7], [0.65, 4.15, 0.65], [1.65, 3.95, 0.55], [2.55, 3.6, 0.45]].forEach(([z, y, l]) => jag(root, [sd * 0.75, y, z], [sd * 0.7, 1, 0.35], l, 0.17));
  // shoulder armour: a heavy plate with a fan of spikes
  const sp = surf(CC, CR, [sd, 0.45, 0.1], 0);
  put(root, blob(0.75, 0.55, 0.9, 0), CRIM2, sp.p, [0, 0, -sd * 0.4]);
  for (let k = 0; k < 3; k++) jag(root, [sp.p[0] + sd * 0.2, sp.p[1] + 0.3 - k * 0.15, sp.p[2] - 0.45 + k * 0.45], [sd * 0.9, 0.8, 0.1 + k * 0.2], 0.8 - k * 0.15, 0.17);
});
// ================= NECK: a long armoured arch rising forward =================
const neck = curvePts([[0, 3.8, -2.05], [0, 4.6, -2.75], [0, 5.35, -3.15], [0, 5.9, -3.5]], 5);
chain(root, neck, 0.98, 0.72, SC, 8);
neck.forEach((p, i) => {
  if (i === 0 || i === neck.length - 1) return;
  const r = 0.98 - (0.26 * i) / (neck.length - 1);
  jag(root, [p[0], p[1] + r * 0.75, p[2] + r * 0.45], [0, 0.8, 0.8], 0.75 - i * 0.06, 0.16);
  put(root, box(r * 1.3, 0.2, 0.42), BELLY, [p[0], p[1] - r * 0.55, p[2] - r * 0.6], [0.7, 0, 0]); // throat plates
});
for (let i = 0; i < neck.length - 1; i++) {
  const a = neck[i], b = neck[i + 1];
  limb(root, [a[0], a[1] - 0.45, a[2] - 0.82], [b[0], b[1] - 0.4, b[2] - 0.66], 0.06, 0.06, LAVA, 4); // glowing throat seam
}
// ================= HEAD: wedge skull, crown of banded horns, four burning slit eyes =================
const head = joint('Head', [0, 5.85, -3.5], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.1 });
const HC = [0, 6.15, -4.25], HR = [0.95, 0.78, 1.15];
put(head, blob(HR[0], HR[1], HR[2], 2), SC, HC);
put(head, blob(0.72, 0.48, 0.95, 1), SC3, [0, 6.05, -5.3]); // upper snout
put(head, blob(0.55, 0.38, 0.5, 1), SC, [0, 6.0, -6.05]); // snout tip
put(head, box(0.9, 0.2, 1.0), CRIM2, [0, 6.85, -4.4], [-0.2, 0, 0]); // brow armour slab
spike(head, [0, 6.3, -6.25], [0, 0.6, -0.8], 0.55, 0.14, HORN, 4); // nose horn
[-1, 1].forEach((sd) => {
  put(head, box(0.18, 0.06, 0.14), DARK, [sd * 0.25, 6.1, -6.48], [0, 0, -sd * 0.5]); // nostrils
  put(head, box(0.1, 0.04, 0.05), LAVA, [sd * 0.25, 6.08, -6.53], [0, 0, -sd * 0.5]);
  // upper fangs along the snout
  for (let k = 0; k < 4; k++) spike(head, [sd * (0.5 - k * 0.05), 5.72, -4.95 - k * 0.32], [0, -1, -0.12], k === 0 ? 0.55 : 0.32, k === 0 ? 0.1 : 0.07, FANG, 4);
  // EYES: a big burning slit + a smaller one behind it (four in all)
  const e1 = surf(HC, HR, [sd * 0.55, 0.42, -0.8], 0.04);
  styledEye('slit', head, e1.p, [sd * 0.6, 0.25, -0.85], 0.37, 0xffc23a, CRIM2);
  const e2 = surf(HC, HR, [sd * 0.85, 0.55, -0.35], 0.03);
  styledEye('slit', head, e2.p, [sd * 0.9, 0.35, -0.4], 0.24, 0xff6a12, CRIM2);
  // cheek blades sweeping back
  jag(head, surf(HC, HR, [sd, -0.2, 0.1], 0).p, [sd * 0.7, 0.1, 1], 0.9, 0.16);
  jag(head, surf(HC, HR, [sd, -0.55, -0.1], 0).p, [sd * 0.8, -0.25, 0.9], 0.65, 0.12);
  // THE CROWN: two great ridged horns sweeping back + up, banded with lava rings
  const hp = curvePts([[sd * 0.55, 6.75, -4.05], [sd * 0.95, 7.2, -3.45], [sd * 1.15, 7.45, -2.65], [sd * 1.05, 7.95, -1.95], [sd * 0.8, 8.5, -1.75]], 7);
  chain(head, hp, 0.32, 0.06, HORN, 6);
  [1, 3, 5].forEach((i) => { const r = put(head, new T.TorusGeometry(0.3 - i * 0.03, 0.05, 4, 7), i === 3 ? HOT : LAVA, hp[i]); r.quaternion.setFromUnitVectors(V(0, 0, 1), V(...hp[i + 1]).sub(V(...hp[i - 1])).normalize()); });
  spike(head, hp[hp.length - 1], [0, 1, 0.3], 0.35, 0.08, HOT, 4);
  // a second, lower pair of horns sweeping straight back
  const h2 = curvePts([[sd * 0.75, 6.4, -3.85], [sd * 1.2, 6.5, -3.2], [sd * 1.45, 6.35, -2.45]], 4);
  chain(head, h2, 0.2, 0.05, HORN2, 5);
});
// a ridge of short spikes down the middle of the crown
for (let k = 0; k < 4; k++) jag(head, [0, 6.9 - k * 0.05, -4.4 + k * 0.38], [0, 1, 0.5], 0.55 - k * 0.06, 0.13);
// ---- JAW: dropped wide open, fangs + a white-hot throat
const jaw = joint('Jaw', [0, 5.75, -3.85], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.6 });
put(jaw, blob(0.62, 0.24, 1.15, 1), SC3, [0, 5.18, -5.0], [-0.32, 0, 0]);
put(jaw, box(0.95, 0.12, 1.25), LAVA, [0, 5.4, -4.85], [-0.3, 0, 0]); // molten tongue / glow in the maw
put(jaw, blob(0.45, 0.32, 0.45, 1), HOT, [0, 5.55, -4.2]); // the throat
put(jaw, blob(0.2, 0.15, 0.2, 1), WHITE, [0, 5.6, -4.45]);
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) spike(jaw, [sd * (0.45 - k * 0.05), 5.42 - k * 0.15, -4.75 - k * 0.3], [0, 1, 0.05], k === 3 ? 0.42 : 0.26, k === 3 ? 0.08 : 0.06, FANG, 4);
  jag(jaw, [sd * 0.55, 5.1, -4.55], [sd * 0.8, -0.5, 0.4], 0.45, 0.1); // jaw spurs
});
put(jaw, blob(0.18, 0.28, 0.14, 1), LAVA, [0, 4.75, -5.75]); // a drip of lava off the chin
put(jaw, ball(0.13, 1), HOT, [0, 4.45, -5.78]);

// ================= LEGS: thick, lava-cracked armour, black talons =================
const foot = (L, x, z) => {
  put(L, blob(0.62, 0.3, 0.72, 1), SC2, [x, 0.3, z - 0.1]);
  [-1, 0, 1].forEach((c) => {
    put(L, box(0.28, 0.3, 0.45), SC3, [x + c * 0.36, 0.22, z - 0.6 + Math.abs(c) * 0.1], [0, c * 0.2, 0]);
    spike(L, [x + c * 0.38, 0.22, z - 0.82 + Math.abs(c) * 0.1], [c * 0.25, -0.35, -1], 0.5, 0.12, CLAW, 4);
  });
  spike(L, [x, 0.3, z + 0.5], [0, -0.2, 1], 0.4, 0.1, CLAW, 4); // back dew claw
};
[-1, 1].forEach((sd) => {
  // front legs: sprawled wide, elbows out, heavy armoured forearms
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 1.3, 3.2, -1.45], { type: 'leg', phase: sd });
  put(F, blob(0.9, 1.0, 0.9, 1), SC3, [sd * 1.45, 3.0, -1.4]);
  limb(F, [sd * 1.6, 2.7, -1.4], [sd * 2.05, 1.75, -1.35], 0.72, 0.56, SC, 7);
  put(F, ball(0.58, 1), SC3, [sd * 2.05, 1.75, -1.35]);
  limb(F, [sd * 2.05, 1.75, -1.35], [sd * 1.95, 0.45, -1.95], 0.56, 0.48, SC, 7);
  const fp = put(F, blob(0.5, 0.75, 0.3, 0), CRIM2, [sd * 2.05, 1.05, -1.95], [-0.45, 0, 0]); // forearm plate
  limb(F, [sd * 1.95, 1.45, -2.18], [sd * 2.12, 1.0, -2.28], 0.05, 0.05, LAVA, 4);
  limb(F, [sd * 2.12, 1.0, -2.28], [sd * 1.98, 0.62, -2.35], 0.05, 0.05, HOT, 4);
  jag(F, [sd * 2.5, 1.85, -1.25], [sd, 0.3, 0.4], 0.6, 0.14); // elbow spur
  foot(F, sd * 1.95, -2.05);
  // back legs: thick thigh in a crimson hip plate, knee forward, hock back
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 1.3, 3.0, 1.95], { type: 'leg', phase: -sd });
  put(B, blob(0.85, 1.0, 1.0, 1), SC, [sd * 1.5, 2.75, 1.9]);
  put(B, blob(0.55, 0.75, 0.85, 0), CRIM2, [sd * 2.05, 2.95, 1.9], [0, 0, -sd * 0.25]);
  crack(B, [sd * 2.05, 2.95, 1.9], [0.55, 0.75, 0.85], [[sd, 0.6, -0.4], [sd, 0.2, 0.1], [sd, -0.3, -0.2], [sd, -0.6, 0.3]], 0.05);
  jag(B, [sd * 2.3, 3.35, 1.9], [sd * 0.8, 1, 0.3], 0.6, 0.14);
  limb(B, [sd * 1.65, 2.2, 1.6], [sd * 2.0, 1.4, 1.2], 0.66, 0.5, SC3, 7);
  put(B, ball(0.5, 1), SC3, [sd * 2.0, 1.4, 1.2]);
  limb(B, [sd * 2.0, 1.4, 1.2], [sd * 1.95, 0.75, 2.2], 0.48, 0.42, SC, 7);
  limb(B, [sd * 1.95, 0.75, 2.2], [sd * 1.9, 0.35, 1.8], 0.42, 0.42, SC, 7);
  put(B, ball(0.42, 1), SC3, [sd * 1.95, 0.75, 2.2]);
  jag(B, [sd * 1.95, 0.9, 2.5], [sd * 0.2, 0.4, 1], 0.5, 0.12); // hock spur
  foot(B, sd * 1.9, 1.75);
});

// ================= TAIL: long, spiked, ending in a cracked molten meteor =================
const tail = joint('Tail', [0, 3.05, 3.0], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 1.2 });
const tp = curvePts([[0, 3.05, 2.9], [0, 2.65, 3.95], [0, 2.05, 4.95], [0.3, 1.85, 5.95], [0.45, 2.15, 6.8]], 8);
chain(tail, tp, 0.68, 0.24, SC, 7);
tp.forEach((p, i) => {
  if (i === 0 || i > tp.length - 2) return;
  const r = 0.68 - 0.44 * (i / (tp.length - 1));
  jag(tail, [p[0], p[1] + r * 0.8, p[2]], [0, 1, 0.4], 0.75 - i * 0.05, 0.15);
  if (i % 2) [-1, 1].forEach((sd) => spike(tail, [p[0] + sd * r * 0.8, p[1] + r * 0.2, p[2]], [sd, 0.25, 0.3], 0.35, 0.09, HORN, 4));
});
const MT = [0.5, 2.3, 7.25], MR = [0.72, 0.68, 0.72];
put(tail, blob(MR[0], MR[1], MR[2], 1), HORN, MT);
put(tail, ball(0.52, 1), HOT, MT); // (the molten core shows through the cracks)
crack(tail, MT, MR, [[-1, 0.2, -0.3], [-0.4, 0.85, 0.1], [0.4, 0.8, -0.1], [1, 0.2, 0.3], [0.5, -0.6, 0.5]], 0.07);
crack(tail, MT, MR, [[-0.3, -0.5, -1], [0.2, 0.1, -1], [0.1, 0.7, -0.6]], 0.06);
sphereDirs(9).forEach((d, i) => { if (d[2] < -0.6) return; const s = surf(MT, MR, d, -0.05); spike(tail, s.p, d, 0.55 + (i % 3) * 0.1, 0.15, i % 2 ? HORN : SC2, 4); });

// ================= WINGS OF FIRE =================
const WTIP = {};
const wing = (name, sd, sh) => {
  const w = joint(name, sh, { type: 'wing', sd });
  const gm = new T.Group(); gm.scale.x = sd; w.add(gm);
  const g = new T.Group(); g.rotation.set(0.1, -0.55, 0.12); gm.add(g); // the wing plane, built for +X, swept back
  const S0 = [0, 0, 0], E = [1.8, 2.0, 0], W = [3.3, 3.4, 0];
  const tips = [[5.6, 6.1, 0], [7.1, 4.1, 0], [7.2, 1.7, 0], [6.1, -0.3, 0], [4.3, -1.6, 0], [2.2, -1.7, 0]];
  const inner = tips.map((t, i) => lerp(W, t, i % 2 ? 0.42 : 0.6));
  for (let i = 0; i < tips.length - 1; i++) {
    const a = inner[i], b = inner[i + 1];
    const n = lerp(lerp(tips[i], tips[i + 1], 0.5), W, 0.28); // the torn notch in the trailing edge
    tri(g, W, a, b, i % 2 ? CRIM : CRIM2); // dark membrane near the bones
    tri(g, a, tips[i], n, i % 2 ? FIRE : FIRE2); // the outer membrane is living flame
    tri(g, a, n, b, i % 2 ? FIRE2 : FIRE);
    tri(g, b, n, tips[i + 1], i % 2 ? FIRE : FIRE2);
    // a flame tongue licking off the notch
    const out = V(n[0] - W[0], n[1] - W[1], 0).normalize();
    flame(g, n, [out.x, out.y + 0.3, 0], 0.32);
    // the seam between dark and fire glows white-hot
    limb(g, a, b, 0.05, 0.05, HOT, 4);
  }
  tri(g, S0, E, W, CRIM2); tri(g, S0, W, inner[5], CRIM); tri(g, S0, inner[5], tips[5], CRIM2); tri(g, S0, tips[5], [0.4, -1.1, 0], CRIM);
  // bones: arm, armoured knuckles, fingers with black claws, lava at the joints
  limb(g, S0, E, 0.38, 0.28, SC, 6); limb(g, E, W, 0.28, 0.22, SC, 6);
  put(g, blob(0.4, 0.4, 0.4, 0), SC3, E); put(g, blob(0.36, 0.36, 0.36, 0), SC3, W);
  put(g, ball(0.18, 0), LAVA, [W[0], W[1], 0.28]); put(g, ball(0.18, 0), LAVA, [W[0], W[1], -0.28]);
  jag(g, W, [0.1, 1, 0], 1.0, 0.18); // wrist talon
  jag(g, E, [-0.3, 1, 0], 0.6, 0.14);
  tips.forEach((t) => {
    limb(g, W, t, 0.15, 0.06, SC2, 5);
    spike(g, t, [t[0] - W[0], t[1] - W[1], 0], 0.6, 0.1, CLAW, 4);
  });
  WTIP[sd] = { g, p: tips[1] };
};
wing('WingN', -1, [-1.15, 4.45, -0.75]);
wing('WingP', 1, [1.15, 4.45, -0.75]);
root.updateMatrixWorld(true);
const wingWorld = (sd) => { const v = V(...WTIP[sd].p).applyMatrix4(WTIP[sd].g.matrixWorld); return [v.x, v.y, v.z]; };

// ================= HELLFIRE RING: blades of fire circling its feet (spins) =================
const RC = [0, 0.55, 0.6];
const ring = joint('Ring', RC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.3 });
const rg = new T.TorusGeometry(4.3, 0.09, 4, 32); rg.rotateX(Math.PI / 2);
put(ring, rg, LAVA, [RC[0], 0.2, RC[2]]);
const rg2 = new T.TorusGeometry(4.55, 0.05, 4, 32); rg2.rotateX(Math.PI / 2);
put(ring, rg2, HOT, [RC[0], 0.2, RC[2]]);
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2 + 0.2;
  const R = 4.3;
  const p = [Math.cos(a) * R, 0.55, RC[2] + Math.sin(a) * R];
  const tg = [-Math.sin(a), 0, Math.cos(a)]; // leaning along the spin
  put(ring, blob(0.42, 0.26, 0.42, 0), HORN, [p[0], 0.28, p[2]]); // a burning ember rock on the fire circle
  flame(ring, p, [tg[0] * 0.5, 1, tg[2] * 0.5], 0.62 - (k % 2) * 0.16);
}

// ================= VFX =================
fx('Jaw', [0, 5.4, -5.6], 'flame', { color: 0xff6a12, color2: 0xffe07a, rate: 18, size: [0.6, 0.08], speed: [1.5, 2.6], spread: 15, accel: [0, 0.6, -1.5], light: 7 });
fx('body', chimTop[0], 'flame', { color: 0xff4a0a, color2: 0xffc23a, rate: 14, size: [0.55, 0.05], light: 5 });
fx('body', chimTop[1], 'smoke', { color: 0x3a2e2c, color2: 0x120c0c, rate: 5, size: [0.4, 1.5] });
fx('WingN', wingWorld(-1), 'embers', { color: 0xff7a10, color2: 0xffe07a, rate: 12 });
fx('WingP', wingWorld(1), 'embers', { color: 0xff7a10, color2: 0xffe07a, rate: 12 });
fx('Tail', MT, 'drip', { color: 0xffa62a, color2: 0xff3a00, rate: 5, size: [0.22, 0.1], light: 4 });

// ================= ITS OWN TRICKS (boss moves) =================
act('Inferno Breath', 2.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.18, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 0.7 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'hold', t0: 0.6, t1: 2.5 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'wave', f: 0.8, t0: 0.8, t1: 2.4 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'hold', t0: 0.5, t1: 2.5 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'hold', t0: 0, t1: 2.5 },
]);
act('Wings of Fire', 2.6, [
  { p: 'body', k: 'lift', a: 1.6, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.55, c: 'wave', f: 2, t0: 0, t1: 2.5 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.55, c: 'wave', f: 2, t0: 0, t1: 2.5 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0.3, t1: 2.4 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0.6, t1: 2.2 },
  { p: 'Ring', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 2.6 },
]);
act('Meteor Tail Slam', 2.0, [
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.9, c: 'bump', t0: 0, t1: 0.8 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0.1, t1: 0.8 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'bump', t0: 0.8, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: -0.45, c: 'bump', t0: 0.4, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 11, t0: 1.2, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'bump', t0: 0.4, t1: 1.6 },
]);
act('Eruption Roar', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0.3, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 9, t0: 0.6, t1: 2.0 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.8, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.8, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Ring', k: 'lift', a: 1.5, c: 'bump', t0: 0.3, t1: 2.4 },
]);
// ==== MODEL END
