// META {"name":"Glow Scorpion","rarity":"Eternal","egg":"Wasteland","anim":"Fox","accent":"#ffc21a","bg":"#120e06","cam":[0,5.4,24],"look":[0,3.0,-0.6]}
// ==== MODEL START
// GLOW SCORPION (ETERNAL): the irradiated emperor of the dead wastes. A huge ancient scorpion of black gunmetal
// chitin, every armour plate split by molten-amber RADIATION seams. A spiked crown-shield guards its head; two
// narrow burning eyes glare from the top and rows of glowing bead-eyes line its brow; fanged chelicerae drip.
// Two colossal serrated PINCERS are raised to crush, their inner edges blazing. Its segmented tail arches high
// over its back, ring after glowing ring, to a swollen radioactive STINGER CORE with a black hooked barb.
// Eight armoured legs splay wide, and burning shards of fallout crystal orbit it.
const CH = S(0x1c1d22), CH2 = S(0x121317), CH3 = S(0x2c2e36), BRZ = S(0x5a4a2a), BRZ2 = S(0x3e321c);
const CLAW = S(0x0d0d10), DARK = P(0x050505);
const GA = G(0xffc21a), GA2 = G(0xfff3a0), GO = G(0xff6a1a);
// ---- local helpers
const add = (a, b, k) => [a[0] + b[0] * (k ?? 1), a[1] + b[1] * (k ?? 1), a[2] + b[2] * (k ?? 1)];
const seam = (parent, pts, r, hot) => { for (let i = 0; i < pts.length - 1; i++) limb(parent, pts[i], pts[i + 1], r || 0.05, r || 0.05, hot && i % 2 ? GA2 : GA, 4); };
// a ring of short spikes round an axis (for tail segments)
const spikeRing = (parent, c, r, n, len, rad, mat, upOnly) => {
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    const d = [Math.cos(a), Math.sin(a), 0];
    if (upOnly && d[1] < -0.2) continue;
    spike(parent, add(c, d, r * 0.9), d, len, rad, mat, 4);
  }
};

// ================= BODY: head shield + seven armoured segments =================
// head shield (prosoma)
put(root, blob(1.6, 0.85, 1.2, 1), CH, [0, 1.9, -2.45]);
put(root, blob(1.3, 0.45, 1.0, 1), CH3, [0, 2.2, -2.5]);
// its spiked crown on the shield
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 3; k++) spike(root, [sd * (0.55 + k * 0.38), 2.45 - k * 0.12, -2.3 + k * 0.25], [sd * (0.3 + k * 0.3), 1, 0.35], 0.75 - k * 0.12, 0.15, CH2, 4);
  seam(root, [[sd * 0.15, 2.62, -3.1], [sd * 0.6, 2.55, -2.6], [sd * 1.0, 2.35, -2.2], [sd * 1.4, 2.0, -2.0]], 0.05, true);
});
spike(root, [0, 2.55, -2.0], [0, 1, 0.4], 0.95, 0.2, CH2, 4);
// segments (mesosoma)
const SEG = [];
for (let i = 0; i < 7; i++) {
  const z = -1.45 + i * 0.68, w = 1.55 + Math.sin((i + 1) / 8 * Math.PI) * 0.35, y = 1.75 + Math.sin((i + 1) / 8 * Math.PI) * 0.15;
  SEG.push([z, w, y]);
  put(root, blob(w, 0.85, 0.6, 1), i % 2 ? CH : CH2, [0, y, z]);
  put(root, box(w * 1.55, 0.3, 0.72), i % 2 ? CH3 : CH, [0, y + 0.66, z], [0.14, 0, 0]); // top plate
  put(root, box(w * 1.6, 0.12, 0.2), BRZ, [0, y + 0.6, z + 0.33], [0.14, 0, 0]); // bronze rim
  put(root, box(w * 1.4, 0.07, 0.1), GA, [0, y + 0.5, z + 0.42]); // radiation seam between plates
  [-1, 1].forEach((sd) => {
    spike(root, [sd * w * 0.62, y + 0.75, z], [sd * 0.25, 1, 0.3], 0.55 + (i % 2) * 0.25, 0.14, CH2, 4);
    put(root, box(0.36, 0.42, 0.5), CH3, [sd * w * 0.92, y + 0.15, z], [0, 0, sd * -0.6]); // side plates
    if (i % 2 === 0) put(root, ball(0.09, 0), GA, [sd * w * 1.04, y + 0.18, z - 0.1]);
  });
  spike(root, [0, y + 0.78, z], [0, 1, 0.4], 0.75, 0.16, i % 2 ? CH2 : BRZ2, 4); // spine
}
put(root, blob(1.3, 0.45, 2.4, 1), CH2, [0, 1.25, 0.6]); // belly
seam(root, [[0, 2.42, -1.45], [0.12, 2.48, 0.2], [-0.1, 2.5, 1.6], [0, 2.4, 2.65]], 0.06, true);

// ================= FACE: burning eyes, bead-eyes, dripping chelicerae =================
[-1, 1].forEach((sd) => {
  styledEye('slit', root, [sd * 0.42, 2.5, -3.2], [sd * 0.35, 0.45, -0.9], 0.4, 0xffc21a, CH2);
  [0, 1, 2].forEach((k) => put(root, ball(0.14 - k * 0.02, 0), k % 2 ? GA2 : GA, [sd * (1.05 + k * 0.2), 2.2 - k * 0.06, -3.2 + k * 0.25]));
  // chelicerae: short armoured fangs at the mouth
  limb(root, [sd * 0.32, 1.65, -3.35], [sd * 0.3, 1.45, -3.85], 0.18, 0.14, CH3, 5);
  spike(root, [sd * 0.3, 1.45, -3.85], [-sd * 0.4, -0.7, -0.6], 0.42, 0.1, CLAW, 4);
  put(root, ball(0.07, 0), GA, [sd * 0.25, 1.2, -4.05]);
});
put(root, box(0.8, 0.1, 0.45), GO, [0, 1.55, -3.4]); // the glowing maw

// ================= PINCERS: colossal, raised, serrated, blazing inner edges =================
let CLAWTIP = {};
[-1, 1].forEach((sd) => {
  const C = joint(sd < 0 ? 'ClawN' : 'ClawP', [sd * 1.2, 1.75, -2.7], { type: 'move', axis: [0, 1, 0], amp: 0.1, speed: 1.3, phase: sd > 0 ? 0 : Math.PI });
  const sh = [sd * 1.2, 1.75, -2.7], el = [sd * 2.55, 2.25, -3.2], wr = [sd * 2.45, 2.55, -4.45];
  limb(C, sh, el, 0.4, 0.36, CH, 7);
  put(C, blob(0.42, 0.4, 0.42, 1), CH3, el);
  put(C, ball(0.12, 0), GA, add(el, [sd * 0.38, 0.1, 0]));
  spike(C, el, [sd * 0.6, 0.6, 0.6], 0.6, 0.13, CH2, 4);
  limb(C, el, wr, 0.4, 0.42, CH, 7);
  [0.35, 0.65].forEach((u) => put(C, new T.TorusGeometry(0.4, 0.05, 4, 10), GA, [el[0] + (wr[0] - el[0]) * u, el[1] + (wr[1] - el[1]) * u, el[2] + (wr[2] - el[2]) * u], [0.2, 0, 0]));
  // the palm: a swollen armoured hand
  const PM = [sd * 2.4, 2.75, -5.3];
  put(C, blob(1.0, 0.85, 1.2, 1), CH, PM);
  put(C, blob(0.62, 0.3, 0.85, 1), CH3, add(PM, [0, 0.55, 0]));
  for (let k = 0; k < 3; k++) spike(C, add(PM, [sd * 0.45, 0.5, -0.5 + k * 0.5]), [sd * 0.6, 1, 0.1], 0.55, 0.13, CH2, 4);
  seam(C, [add(PM, [sd * 0.86, 0.1, 0.6]), add(PM, [sd * 0.88, 0.25, 0]), add(PM, [sd * 0.8, 0.0, -0.6])], 0.05, true);
  // fixed (outer) finger + movable (inner) finger, gaping, with teeth + glowing edges
  const FO = curvePts([add(PM, [sd * 0.3, 0.15, -0.85]), add(PM, [sd * 0.45, 0.3, -1.8]), add(PM, [sd * 0.15, 0.25, -2.55]), add(PM, [-sd * 0.25, 0.1, -2.85])], 5);
  const FI = curvePts([add(PM, [-sd * 0.35, -0.2, -0.8]), add(PM, [-sd * 0.75, -0.25, -1.6]), add(PM, [-sd * 0.6, -0.15, -2.3]), add(PM, [-sd * 0.2, 0.0, -2.6])], 5);
  chain(C, FO, 0.46, 0.07, CH, 6);
  chain(C, FI, 0.4, 0.07, CH3, 6);
  for (let i = 1; i < FO.length - 1; i++) {
    spike(C, FO[i], [-sd, -0.2, 0], 0.32, 0.07, CLAW, 4);
    spike(C, FI[i], [sd, 0.2, 0], 0.28, 0.06, CLAW, 4);
  }
  for (let i = 0; i < FO.length - 1; i++) {
    limb(C, add(FO[i], [-sd * 0.22, -0.05, 0]), add(FO[i + 1], [-sd * 0.15, -0.05, 0]), 0.045, 0.045, GA, 4);
    limb(C, add(FI[i], [sd * 0.2, 0.06, 0]), add(FI[i + 1], [sd * 0.14, 0.04, 0]), 0.045, 0.045, GA, 4);
  }
  CLAWTIP[sd] = add(PM, [0, 0.05, -2.4]);
});

// ================= EIGHT LEGS (front pair, middle four, back pair) =================
const leg = (L, sd, z, k) => {
  const hip = [sd * 1.3, 1.65, z], knee = [sd * (2.6 + k * 0.05), 2.75 - k * 0.05, z - 0.15 + k * 0.1];
  const ank = [sd * (3.35 + k * 0.05), 1.1, z - 0.3 + k * 0.25], foot = [sd * (3.6 + k * 0.05), 0.0, z - 0.45 + k * 0.4];
  limb(L, hip, knee, 0.36, 0.3, CH, 6);
  put(L, blob(0.36, 0.36, 0.36, 0), CH3, knee);
  spike(L, knee, [sd * 0.2, 1, 0.1], 0.5, 0.1, CH2, 4);
  put(L, ball(0.09, 0), GA, add(knee, [sd * 0.18, -0.08, -0.16]));
  limb(L, knee, ank, 0.3, 0.22, CH, 6);
  put(L, box(0.28, 0.8, 0.3), BRZ2, add(knee, [sd * 0.3, -0.6, -0.05]), [0, 0, sd * 0.5]); // shin plate
  limb(L, ank, foot, 0.22, 0.05, CH2, 5);
  put(L, ball(0.22, 0), CH3, ank);
  put(L, new T.TorusGeometry(0.24, 0.05, 4, 8), GA, add(ank, [0, 0.35, 0]), [Math.PI / 2, 0, 0]);
};
[-1, 1].forEach((sd) => {
  leg(joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 1.3, 1.65, -1.25], { type: 'leg', phase: sd }), sd, -1.25, 0);
  const M = joint(sd < 0 ? 'LegN2' : 'LegP2', [sd * 1.3, 1.65, 0.0], { type: 'leg', phase: -sd });
  leg(M, sd, -0.4, 1); leg(M, sd, 0.4, 2);
  leg(joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 1.3, 1.65, 1.25], { type: 'leg', phase: sd }), sd, 1.25, 3);
});

// ================= THE TAIL: arching over the back, glowing ring joints, radioactive stinger core =================
const TJ = [0, 1.95, 2.55];
const tail = joint('Tail', TJ, { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.2 });
const TP = [[0, 2.0, 2.75], [0, 2.85, 3.75], [0, 4.25, 4.25], [0, 5.65, 3.95], [0, 6.6, 3.05], [0, 6.95, 1.85]];
TP.forEach((p, i) => {
  const r = 0.62 - i * 0.04;
  if (i) limb(tail, TP[i - 1], p, r + 0.02, r - 0.02, CH2, 7);
  put(tail, blob(r * 1.1, r * 1.05, r * 1.1, 1), i % 2 ? CH : CH3, p);
  if (i < TP.length - 1) {
    const n = TP[i + 1], mid = [(p[0] + n[0]) / 2, (p[1] + n[1]) / 2, (p[2] + n[2]) / 2];
    const ring = put(tail, new T.TorusGeometry(r * 0.98, 0.07, 4, 12), GA, mid);
    ring.quaternion.setFromUnitVectors(V(0, 0, 1), V(n[0] - p[0], n[1] - p[1], n[2] - p[2]).normalize());
    // a crest of spikes on the outer side of the arch
    const out = V(0, n[2] - p[2], -(n[1] - p[1])).normalize().negate();
    spike(tail, add(p, [out.x, out.y, out.z], r * 0.85), [out.x, out.y, out.z], 0.6, 0.14, CH2, 4);
    [-1, 1].forEach((sd) => spike(tail, add(p, [sd * r * 0.9, 0, 0]), [sd, out.y * 0.5, out.z * 0.5], 0.38, 0.1, CH3, 4));
  }
});
// the stinger: a swollen glowing core in a black cage, the hooked barb pointing forward + down
const SC = [0, 6.7, 0.95];
put(tail, ball(0.72, 1), GA, SC);
put(tail, ball(0.38, 1), GA2, add(SC, [0, 0, -0.4]));
for (let k = 0; k < 6; k++) { // the cage ribs
  const a = (k / 6) * Math.PI * 2;
  const rib = curvePts([add(SC, [0, 0, 0.8]), add(SC, [Math.cos(a) * 0.78, Math.sin(a) * 0.78, 0.05]), add(SC, [Math.cos(a) * 0.35, Math.sin(a) * 0.35, -0.75])], 4);
  chain(tail, rib, 0.08, 0.06, CH2, 4);
}
put(tail, blob(0.45, 0.45, 0.4, 1), CH, add(SC, [0, 0.1, 0.85]));
const BB = curvePts([add(SC, [0, -0.15, -0.7]), add(SC, [0, -0.5, -1.35]), add(SC, [0, -1.25, -1.6]), add(SC, [0, -1.85, -1.3])], 6);
chain(tail, BB, 0.3, 0.04, CLAW, 6);
put(tail, ball(0.07, 0), GA2, BB[BB.length - 1]);

// ================= FALLOUT SHARDS: burning crystals orbiting it =================
const OC = [0, 3.0, 0.0];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.8 });
let SHARD = null;
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2 + 0.3, R = 4.9 + (k % 2) * 0.4;
  const p = [Math.cos(a) * R, OC[1] + Math.sin(k * 1.7) * 0.6, OC[2] + Math.sin(a) * R];
  if (k === 0) SHARD = p;
  const s = 0.3 + (k % 3) * 0.08;
  put(orbit, new T.OctahedronGeometry(s, 0), k % 2 ? GA : GO, p, [0.4 * k, a, 0.3]).scale.set(0.6, 1.6, 0.6);
  put(orbit, new T.OctahedronGeometry(s * 0.8, 0), CH2, add(p, [0, -s * 1.2, 0]), [0, a, 0]).scale.set(0.9, 0.6, 0.9);
}

// ================= VFX (6) =================
fx('Tail', add(BB[BB.length - 1], [0, -0.05, 0]), 'drip', { color: 0xffd23a, color2: 0xff6a1a, rate: 6, light: 6 });
fx('Tail', SC, 'lightning', { color: 0xffc21a, color2: 0xffffff, rate: 10, size: [0.3, 0.08], speed: [2.5, 4.5], light: 5 });
fx('ClawN', CLAWTIP[-1], 'sparks', { color: 0xffc21a, color2: 0xfff3a0, rate: 8 });
fx('ClawP', CLAWTIP[1], 'sparks', { color: 0xffc21a, color2: 0xfff3a0, rate: 8 });
fx('body', [0, 1.8, 0], 'aura', { onPart: true, color: 0xffb21a, color2: 0x2a1600, rate: 4, size: [1.4, 2.2] });
fx('Orbit', SHARD, 'embers', { onPart: true, color: 0xff8a1a, color2: 0xffe27a, rate: 12, light: 4 });

// ================= ITS OWN TRICKS =================
act('Stinger Strike', 1.8, [
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.75, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'ClawN', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'ClawP', k: 'rot', ax: [0, 1, 0], a: -0.4, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.04, c: 'wave', f: 12, t0: 1.1, t1: 1.8 },
]);
act('Pincer Crush', 2.2, [
  { p: 'ClawN', k: 'rot', ax: [0, 1, 0], a: -0.45, c: 'wave', f: 3, t0: 0, t1: 2.0 },
  { p: 'ClawP', k: 'rot', ax: [0, 1, 0], a: 0.45, c: 'wave', f: 3, t0: 0, t1: 2.0 },
  { p: 'ClawN', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'ClawP', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Tail', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 2, t0: 0, t1: 2.2 },
]);
act('Fallout Burst', 2.4, [
  { p: 'body', k: 'lift', a: 1.2, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 0.9, t1: 1.8 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Orbit', k: 'lift', a: 1.5, c: 'bump', t0: 0.6, t1: 2.4 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'wave', f: 6, t0: 0.2, t1: 2.2 },
  { p: 'ClawN', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'bump', t0: 0, t1: 1.2 },
  { p: 'ClawP', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'bump', t0: 0, t1: 1.2 },
]);
act('Death Spin', 2.4, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 2.0 },
  { p: 'ClawN', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'ClawP', k: 'rot', ax: [0, 1, 0], a: -0.6, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: -0.5, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.4 },
]);
// ==== MODEL END
