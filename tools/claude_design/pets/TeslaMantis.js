// META {"name":"Tesla Mantis","rarity":"Mythic","egg":"Thunderstorm","anim":"Scorpion","accent":"#5af0ff","bg":"#06101a","cam":[0,4.6,20],"look":[0,3.6,-0.6]}
// ==== MODEL START
// TESLA MANTIS (MYTHIC, menacing): a living storm-engine of a praying mantis, reared up to strike. Gunmetal-teal
// chitin plated like armour, a long prothorax wound with COPPER COILS that hum with electric-blue light, a wide
// triangular hunter's head with huge glowing faceted compound eyes under spiked brow plates and fanged mandibles.
// Two colossal serrated SCYTHE forelimbs are raised to strike, their cutting edges blazing and lightning arcing
// along them. Its antennae are TESLA COILS (stacked copper windings topped with glowing spheres), folded wing
// cases on its long segmented abdomen are veined with current, and a copper tesla ring floats spinning above it.
const CH = S(0x18292e), CH2 = S(0x0e191d), CH3 = S(0x26414a), CH4 = S(0x325662);
const CU = S(0xb4602a), CU2 = S(0x7a3c18), CLAW = S(0x0a1114), FANG = S(0xd9e6e0), DARK = P(0x04080a);
const GE = G(0x5af0ff), GY = G(0xf2ff6a), GW = G(0xe8ffff);
const add = (a, b, k) => [a[0] + b[0] * (k ?? 1), a[1] + b[1] * (k ?? 1), a[2] + b[2] * (k ?? 1)];
const lerp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
// a lightning zig-zag from a to b (n kinks, sideways wobble w along side)
const zig = (parent, a, b, n, w, side, mat, r) => {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, k = (i === 0 || i === n) ? 0 : (i % 2 ? 1 : -1) * w;
    pts.push([a[0] + (b[0] - a[0]) * u + side[0] * k, a[1] + (b[1] - a[1]) * u + side[1] * k, a[2] + (b[2] - a[2]) * u + side[2] * k]);
  }
  chain(parent, pts, r, r * 0.6, mat, 4);
};
// a copper coil ring wrapped round an axis (a -> b) at u along it, radius r
const coil = (parent, a, b, u, r, mat) => {
  const ring = put(parent, new T.TorusGeometry(r, 0.07, 4, 12), mat || CU, lerp(a, b, u));
  ring.quaternion.setFromUnitVectors(V(0, 0, 1), V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize());
  return ring;
};

// ================= ABDOMEN: long, segmented, tipped up behind; folded wing cases on top =================
const AB = curvePts([[0, 2.25, 0.35], [0, 2.2, 1.6], [0, 2.4, 2.9], [0, 2.85, 4.0]], 6);
AB.forEach((p, i) => {
  const r = 0.92 - i * 0.07;
  put(root, blob(r * 1.05, r * 0.85, 0.62, 1), i % 2 ? CH : CH3, p);
  if (i < AB.length - 1) {
    const ring = put(root, new T.TorusGeometry(r * 0.88, 0.06, 4, 12), GE, lerp(p, AB[i + 1], 0.5));
    ring.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, AB[i + 1][1] - p[1], AB[i + 1][2] - p[2]).normalize());
  }
  [-1, 1].forEach((sd) => { if (i % 2 === 0 && i < 6) spike(root, [sd * r * 0.85, p[1] - 0.1, p[2]], [sd, -0.2, 0.3], 0.35, 0.1, CH2, 4); });
});
spike(root, add(AB[6], [0, 0, 0.3]), [0, 0.5, 1], 0.6, 0.14, CH2, 4); // tail point
put(root, ball(0.12, 0), GY, add(AB[6], [0, 0.05, 0.42]));
// folded wing cases: long armour leaves over the back, current veins + a copper rim
[-1, 1].forEach((sd) => {
  const wc = [sd * 0.38, 3.12, 2.0];
  put(root, blob(0.62, 0.14, 2.15, 1), CH4, wc, [0.12, sd * 0.06, sd * 0.12]);
  put(root, blob(0.64, 0.08, 2.2, 1), CU2, [sd * 0.4, 3.02, 2.02], [0.12, sd * 0.06, sd * 0.12]);
  zig(root, [sd * 0.32, 3.3, 0.35], [sd * 0.42, 2.98, 3.8], 6, 0.12, [1, 0, 0], GE, 0.045);
  limb(root, [sd * 0.55, 3.18, 1.0], [sd * 0.85, 3.02, 2.4], 0.035, 0.035, GE, 4);
});

// ================= THORAX + PROTHORAX: armoured, wound with glowing copper coils =================
put(root, blob(0.82, 0.72, 0.95, 1), CH, [0, 2.3, -0.35]);
put(root, blob(0.7, 0.32, 0.8, 1), CH3, [0, 2.85, -0.3]);
const PA = [0, 2.6, -0.8], PB = [0, 4.75, -1.85];
limb(root, PA, PB, 0.52, 0.42, CH, 8);
put(root, blob(0.45, 0.45, 0.45, 1), CH, PB);
put(root, blob(0.5, 0.5, 0.5, 1), CH, PA);
limb(root, lerp(PA, PB, 0.05), lerp(PA, PB, 0.95), 0.56, 0.47, GE, 6).scale.set(0.5, 1, 1.12); // (the glow core showing through)
[0.18, 0.34, 0.5, 0.66, 0.82].forEach((u, i) => coil(root, PA, PB, u, 0.58 - u * 0.1, i % 2 ? CU2 : CU));
// armour plates on the back of the prothorax with spikes, and a chest spike row
[0.25, 0.55, 0.85].forEach((u, i) => {
  const p = add(lerp(PA, PB, u), [0, 0.32, 0.32]);
  put(root, box(0.7 - i * 0.08, 0.16, 0.5), CH3, p, [-0.75, 0, 0]);
  spike(root, p, [0, 0.6, 1], 0.55 - i * 0.08, 0.13, CH2, 4);
  put(root, box(0.1, 0.05, 0.3), GY, add(p, [0, 0.1, 0.02]), [-0.75, 0, 0]);
});
// a high armour collar where the neck meets the head
for (let k = 0; k < 6; k++) {
  const a = Math.PI * (0.15 + k * 0.14);
  spike(root, add(PB, [Math.cos(a) * 0.45, -0.1 + Math.sin(a) * 0.25, 0.22]), [Math.cos(a) * 0.9, Math.sin(a) * 0.6, 0.6], 0.5, 0.13, CH3, 4);
}

// ================= HEAD (joint): wide triangle, huge faceted compound eyes, fanged mandibles, tesla antennae =====
const head = joint('Head', PB, { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 1.1 });
const HC = [0, 5.05, -2.35];
put(head, blob(1.1, 0.68, 0.66, 1), CH, HC);
put(head, blob(0.55, 0.65, 0.5, 1), CH3, [0, 4.55, -2.55]); // face plate tapering down
put(head, blob(0.36, 0.3, 0.32, 1), CH, [0, 4.05, -2.65]); // jaw block
put(head, box(0.42, 0.14, 0.2), GE, [0, 4.0, -2.95]); // glowing maw
// mandibles: hooked fangs closing in front of the mouth
[-1, 1].forEach((sd) => {
  const md = curvePts([[sd * 0.25, 4.05, -2.8], [sd * 0.38, 3.75, -3.05], [sd * 0.18, 3.5, -3.15]], 3);
  chain(head, md, 0.12, 0.05, CH2, 5);
  spike(head, md[md.length - 1], [-sd * 0.8, -0.3, -0.3], 0.28, 0.06, FANG, 4);
  spike(head, [sd * 0.3, 4.12, -2.95], [0, -1, -0.3], 0.3, 0.06, FANG, 4);
});
// compound eyes: big glowing bulbs at the head corners, studded with dark facets, a spiked brow plate over each
const eyeTips = [];
[-1, 1].forEach((sd) => {
  const E = [sd * 1.08, 5.15, -2.42];
  put(head, blob(0.56, 0.54, 0.56, 1), GE, E);
  put(head, blob(0.22, 0.14, 0.22, 1), GW, add(E, [sd * 0.18, -0.08, -0.38]));
  sphereDirs(16).forEach((d) => {
    if (d[0] * sd < -0.2) return; // (facets only on the outer face)
    put(head, ball(0.07, 0), DARK, add(E, [d[0] * 0.56, d[1] * 0.54, d[2] * 0.56]));
  });
  put(head, box(0.85, 0.22, 0.62), CH2, add(E, [-sd * 0.08, 0.4, -0.18]), [-0.3, 0, sd * 0.42]); // angled scowling brow plate (inner end low)
  put(head, box(0.7, 0.08, 0.1), GY, add(E, [-sd * 0.06, 0.28, -0.5]), [0, 0, sd * 0.42]); // a hot rim under the brow
  spike(head, add(E, [sd * 0.2, 0.55, 0.1]), [sd * 0.8, 0.7, 0.4], 0.6, 0.13, CH2, 4); // brow horn
  // three small glowing ocelli between the eyes
  put(head, ball(0.08, 0), GY, [sd * 0.22, 5.55, -2.7]);
  eyeTips.push(E);
});
put(head, ball(0.09, 0), GY, [0, 5.62, -2.75]);
// TESLA ANTENNAE: stacked copper windings up a dark rod, crowned by a glowing sphere in a copper ring
const antTips = [];
[-1, 1].forEach((sd) => {
  const ap = curvePts([[sd * 0.3, 5.5, -2.55], [sd * 0.55, 6.3, -2.6], [sd * 0.95, 7.0, -2.3], [sd * 1.25, 7.5, -1.85]], 6);
  chain(head, ap, 0.1, 0.07, CH2, 5);
  [1, 2, 3, 4].forEach((i) => {
    const ring = put(head, new T.TorusGeometry(0.17 - i * 0.012, 0.06, 4, 10), i % 2 ? CU : CU2, ap[i]);
    ring.quaternion.setFromUnitVectors(V(0, 0, 1), V(ap[i + 1][0] - ap[i - 1][0], ap[i + 1][1] - ap[i - 1][1], ap[i + 1][2] - ap[i - 1][2]).normalize());
  });
  const tip = ap[ap.length - 1];
  put(head, ball(0.24, 1), GW, tip);
  put(head, new T.TorusGeometry(0.3, 0.07, 4, 12), CU, add(tip, [0, -0.12, 0]), [Math.PI / 2, 0, 0]);
  antTips.push(tip);
});
// an arc of lightning leaping between the two tesla tips
zig(head, add(antTips[0], [0.2, 0.05, 0]), add(antTips[1], [-0.2, 0.05, 0]), 7, 0.18, [0, 1, 0], GY, 0.05);

// ================= SCYTHE FORELIMBS (ArmN / ArmP): raised to strike, serrated, blazing edges, lightning =========
// the blade: a crescent outline in the arm's side plane (u = forward, v = up), extruded thin
const blade = (parent, at, pts, th, mat, sd) => {
  const sh = new T.Shape();
  sh.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]);
  const g = new T.ExtrudeGeometry(sh, { depth: th, bevelEnabled: true, bevelThickness: th * 0.3, bevelSize: th * 0.3, bevelSegments: 1, curveSegments: 3 });
  g.translate(0, 0, -th / 2);
  g.rotateY(Math.PI / 2); // shape x -> world -z (forward), shape y -> up
  return put(parent, g, mat, at, [0, 0, -sd * 0.18]);
};
const quad = (a, c, b, n) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n; o.push([(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]]); } return o; };
const armTips = {};
[-1, 1].forEach((sd) => {
  const SH = [sd * 0.5, 3.75, -1.45];
  const A = joint(sd < 0 ? 'ArmN' : 'ArmP', SH, { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.6, phase: sd > 0 ? 0 : 1.2 });
  const CX = [sd * 1.15, 3.05, -2.2]; // coxa (down + forward)
  const FE = [sd * 1.55, 4.15, -2.95]; // femur top (raised, in front of the chest)
  limb(A, SH, CX, 0.34, 0.3, CH3, 7);
  put(A, blob(0.34, 0.34, 0.34, 1), CH, CX);
  coil(A, SH, CX, 0.5, 0.36, CU);
  // femur: a thick armoured blade-arm with a spine row and a glowing edge on its inner (front) face
  limb(A, CX, FE, 0.36, 0.3, CH, 7);
  put(A, blob(0.34, 0.34, 0.34, 1), CH3, FE);
  [0.3, 0.6].forEach((u) => coil(A, CX, FE, u, 0.38, u < 0.5 ? CU : CU2));
  for (let k = 1; k <= 5; k++) {
    const p = lerp(CX, FE, k / 6.2);
    spike(A, add(p, [0, 0.05, -0.28]), [0, -0.3, -1], 0.42 - (k % 2) * 0.14, 0.08, CLAW, 4);
  }
  spike(A, add(FE, [sd * 0.2, 0.25, 0.15]), [sd * 0.4, 1, 0.5], 0.55, 0.13, CH2, 4); // elbow spike
  // tibia SCYTHE: a crescent blade hooking forward and down from the top of the femur
  const outer = quad([0, 0.32], [1.9, 0.6], [2.45, -1.95], 6); // back edge (outer curve), to the tip
  const inner = quad([2.45, -1.95], [1.4, -0.25], [0, -0.3], 6); // cutting edge (inner curve), back to the root
  blade(A, FE, outer.concat(inner.slice(1)), 0.2, CH2, sd);
  const W = (u, v) => { const x = Math.sin(-sd * 0.18) * -v; return [FE[0] + x, FE[1] + v * Math.cos(sd * 0.18), FE[2] - u]; };
  // blazing cutting edge + serration teeth on the inner curve
  chain(A, inner.map(([u, v]) => W(u - 0.06, v + 0.07)), 0.07, 0.07, GE, 4);
  for (let i = 1; i < inner.length - 1; i++) {
    const [u, v] = inner[i];
    spike(A, W(u, v), [0, 0.45, 0.9], 0.3, 0.07, FANG, 4);
  }
  // spines on the back edge and a copper guard at the blade root
  [2, 4].forEach((i) => spike(A, W(outer[i][0], outer[i][1]), [0, 1, -0.4], 0.38, 0.09, CH2, 4));
  put(A, new T.TorusGeometry(0.34, 0.08, 4, 10), CU, FE, [0, Math.PI / 2, 0]);
  // lightning crackling along the blade, and a white-hot point
  zig(A, W(0.5, 0.05), W(2.15, -1.3), 5, 0.14, [0, 1, 0], GY, 0.05);
  spike(A, W(2.38, -1.8), [0, -0.9, -0.3], 0.42, 0.08, GW, 4);
  armTips[sd] = W(2.45, -1.95);
});

// ================= LEGS: four long spindly legs, spiky knees, copper bands, glowing joints =================
const leg = (L, sd, hip, knee, foot) => {
  limb(L, hip, knee, 0.27, 0.22, CH, 6);
  put(L, blob(0.26, 0.26, 0.26, 0), CH3, knee);
  spike(L, knee, [sd * 0.3, 1, 0], 0.4, 0.08, CH2, 4);
  put(L, ball(0.1, 0), GE, add(knee, [sd * 0.12, -0.1, -0.12]));
  limb(L, knee, add(foot, [0, 0.12, 0]), 0.21, 0.11, CH, 6);
  coil(L, knee, foot, 0.3, 0.22, CU);
  spike(L, lerp(knee, foot, 0.55), [sd, 0.3, 0], 0.3, 0.07, CH2, 4);
  put(L, blob(0.16, 0.12, 0.24, 0), CH2, add(foot, [0, 0.1, 0]));
  [-1, 1].forEach((c) => spike(L, add(foot, [c * 0.07, 0.07, -0.05]), [c * 0.4, -0.25, -1], 0.24, 0.05, CLAW, 4));
};
[-1, 1].forEach((sd) => {
  leg(joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.6, 2.15, -0.55], { type: 'leg', phase: sd }), sd, [sd * 0.6, 2.15, -0.55], [sd * 2.0, 3.05, -1.05], [sd * 2.5, 0, -1.7]);
  leg(joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 0.6, 2.1, 0.1], { type: 'leg', phase: -sd }), sd, [sd * 0.6, 2.1, 0.1], [sd * 2.2, 2.95, 0.85], [sd * 2.7, 0, 1.8]);
});

// ================= TESLA RING (spins): a floating copper toroid over its back, crackling =================
const RC = [0, 4.9, 2.4];
const ringJ = joint('Coil', RC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.3 });
const tor = new T.TorusGeometry(1.0, 0.24, 6, 18); tor.rotateX(Math.PI / 2);
put(ringJ, tor, CU, RC);
const tor2 = new T.TorusGeometry(1.0, 0.1, 4, 18); tor2.rotateX(Math.PI / 2);
put(ringJ, tor2, GE, add(RC, [0, 0.2, 0]));
for (let k = 0; k < 4; k++) {
  const a = (k / 4) * Math.PI * 2;
  const p = add(RC, [Math.cos(a) * 1.0, 0, Math.sin(a) * 1.0]);
  put(ringJ, ball(0.2, 1), GW, add(p, [Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22]));
  zig(ringJ, add(p, [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3]), add(p, [Math.cos(a) * 1.0, -0.35, Math.sin(a) * 1.0]), 3, 0.12, [Math.sin(a), 0, -Math.cos(a)], GY, 0.05);
}
put(ringJ, ball(0.24, 1), GE, RC);
[0, 2.09, 4.19].forEach((a) => limb(ringJ, RC, add(RC, [Math.cos(a) * 0.85, 0, Math.sin(a) * 0.85]), 0.05, 0.05, CU2, 4));

// ================= VFX (4) =================
fx('ArmN', armTips[-1], 'lightning', { color: 0x5af0ff, color2: 0xf2ff6a, rate: 12, light: 5 });
fx('ArmP', armTips[1], 'lightning', { color: 0x5af0ff, color2: 0xf2ff6a, rate: 12, light: 5 });
fx('Head', [(antTips[0][0] + antTips[1][0]) / 2, antTips[0][1] + 0.2, antTips[0][2]], 'lightning', { color: 0xf2ff6a, color2: 0xffffff, rate: 10, size: [0.4, 0.1], light: 6 });
fx('Coil', RC, 'sparks', { onPart: true, color: 0x5af0ff, color2: 0xe8ffff, rate: 10, speed: [1.5, 3] });

// ================= ITS OWN TRICKS =================
act('Scythe Strike', 1.6, [
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: -1.2, c: 'bump', t0: 0.55, t1: 1.2 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: -1.2, c: 'bump', t0: 0.6, t1: 1.25 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0.55, t1: 1.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'bump', t0: 0.5, t1: 1.3 },
]);
act('Tesla Overload', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'body', k: 'lift', a: 0.5, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 14, t0: 0.4, t1: 2.1 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Coil', k: 'rot', ax: [0, 1, 0], a: Math.PI * 8, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Coil', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 2.4 },
]);
act('Lightning Lunge', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'bump', t0: 0.55, t1: 1.3 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0.5, t1: 1.2 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0.6, t1: 1.3 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0.6, t1: 1.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.6, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 1.2, t1: 1.8 },
]);
act('Threat Display', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 1.2, t0: 0.2, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.12, c: 'wave', f: 1.2, t0: 0.2, t1: 2.0 },
]);
// ==== MODEL END
