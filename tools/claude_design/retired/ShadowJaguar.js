// META {"name":"Shadow Jaguar","rarity":"Secret","egg":"Jungle","anim":"Cat","accent":"#c04dff","bg":"#0a0712","cam":[0,4.0,19],"look":[0,2.9,0]}
// ==== MODEL START
// SHADOW JAGUAR (SECRET): a hunting phantom of the night jungle. A long, low, muscle-bound jaguar of ink-black hide
// whose ROSETTES burn ultraviolet, crouched to pounce with its shoulder blades high. Its head hangs low in a
// snarl: four narrow acid-yellow cat eyes, a dropped jaw of long fangs around a violet throat dripping shadow,
// ragged ears pinned back. A collar of shadow-flame spikes, a ridge of shadow blades down its spine. Two SHADOW
// TENDRILS rise from its shoulders and arch over its back like scorpion tails, each ending in a hooked glowing
// blade; its TWIN TAILS end in violet flame blades, and three floating SHADOW EYES circle it, always watching.
const INK = S(0x16121f), INK2 = S(0x0d0a14), INK3 = S(0x241d35), PLUM = S(0x3a2556), PLUM2 = S(0x2a1a40);
const FANG = S(0xe6dccb), CLAW = S(0x0a080e), DARK = P(0x040306);
const VIO = G(0xc04dff), VIO2 = G(0xe6a8ff), VIO3 = G(0x8a2bff), ACID = G(0xd8ff3a);
// ---- local helpers
const surf = (c, r, d, o) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const k = 1 / Math.sqrt((u.x / r[0]) ** 2 + (u.y / r[1]) ** 2 + (u.z / r[2]) ** 2);
  const n = V(u.x / (r[0] * r[0]), u.y / (r[1] * r[1]), u.z / (r[2] * r[2])).normalize();
  const oo = o || 0;
  return { p: [c[0] + u.x * k + n.x * oo, c[1] + u.y * k + n.y * oo, c[2] + u.z * k + n.z * oo], n: [n.x, n.y, n.z] };
};
// a jaguar rosette: a broken glowing ring with a glowing dot inside, flat on the hide
const rosette = (parent, c, r, d, size) => {
  const s = surf(c, r, d, 0.02);
  const g = new T.Group(); const q = loc(parent, s.p); g.position.set(q[0], q[1], q[2]);
  g.quaternion.setFromUnitVectors(V(0, 0, 1), V(...s.n)); parent.add(g);
  const ring = new T.Mesh(new T.TorusGeometry(size, size * 0.2, 3, 7, Math.PI * 1.6), VIO); ring.rotation.z = d[0] * 3 + d[2] * 2; g.add(ring);
  const dot = new T.Mesh(blob(size * 0.35, size * 0.35, 0.05, 0), VIO3); dot.position.z = 0.02; g.add(dot);
};
// a shadow flame: a dark curling spike with a glowing violet tip
const sflame = (parent, p, dir, len, rad) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  spike(parent, p, dir, len, rad, INK3, 4);
  spike(parent, [p[0] + d.x * len * 0.55, p[1] + d.y * len * 0.55, p[2] + d.z * len * 0.55], [d.x + 0.25, d.y, d.z + 0.3], len * 0.55, rad * 0.45, VIO, 4);
};
// a hooked blade: a curved dark blade with a glowing cutting edge
const hook = (parent, pts, r1, mat, edge) => {
  chain(parent, pts, r1, 0.03, mat, 4);
  for (let i = 0; i < pts.length - 1; i++) limb(parent, pts[i], pts[i + 1], 0.04, 0.025, edge, 3);
};

// ================= BODY: long, low, crouched; shoulders high, hips a touch lower =================
const CH = [0, 2.55, -0.85], CHR = [1.1, 1.12, 1.05];
const MID = [0, 2.3, 0.35], MIDR = [1.0, 0.92, 1.25];
const HP = [0, 2.45, 1.45], HPR = [1.0, 0.98, 0.95];
put(root, blob(CHR[0], CHR[1], CHR[2], 2), INK, CH);
put(root, blob(MIDR[0], MIDR[1], MIDR[2], 2), INK3, MID);
put(root, blob(HPR[0], HPR[1], HPR[2], 2), INK, HP);
put(root, blob(0.75, 0.4, 1.4, 1), PLUM2, [0, 1.55, 0.3]); // belly
put(root, blob(0.7, 0.7, 0.45, 1), PLUM2, [0, 2.15, -1.75]); // chest
// raised shoulder blades
[-1, 1].forEach((sd) => put(root, blob(0.38, 0.42, 0.8, 1), INK3, [sd * 0.68, 3.3, -0.8], [0, 0, -sd * 0.3]));
// ultraviolet ROSETTES over the hide
[[CH, CHR, [[0.9, 0.35, -0.2], [0.95, -0.15, 0.25], [0.6, 0.7, 0.35]]],
 [MID, MIDR, [[0.95, 0.3, -0.35], [0.9, -0.2, 0.2], [0.6, 0.75, 0.1], [0.85, 0.35, 0.65]]],
 [HP, HPR, [[0.9, 0.3, 0.1], [0.75, -0.1, 0.6], [0.5, 0.8, 0.3]]]].forEach(([c, r, ds]) => {
  [-1, 1].forEach((sd) => ds.forEach((d, i) => rosette(root, c, r, [sd * d[0], d[1], d[2]], 0.17 + (i % 2) * 0.05)));
});
[[MID, MIDR, [0.15, 1, -0.2]], [HP, HPR, [-0.2, 1, 0.1]]].forEach(([c, r, d]) => rosette(root, c, r, d, 0.18));
// a ridge of shadow blades down the spine
[[CH, CHR, -0.5, 0.75], [CH, CHR, 0.4, 0.65], [MID, MIDR, -0.15, 0.6], [MID, MIDR, 0.5, 0.55], [HP, HPR, 0.0, 0.5]].forEach(([c, r, z, l], i) => {
  const s = surf(c, r, [0, 1, z], -0.04);
  sflame(root, s.p, [0, 1, 0.65], l, 0.17);
});
// COLLAR of shadow-flame spikes round the neck
for (let k = 0; k < 9; k++) {
  const a = -Math.PI * 0.95 + (k / 8) * Math.PI * 1.9; // round the top + sides
  const d = [Math.sin(a), Math.cos(a) * 0.9 + 0.1, -0.2];
  const s = surf(CH, CHR, [d[0], d[1], -0.75], -0.05);
  sflame(root, s.p, [d[0], d[1] + 0.3, 0.9], 0.85 - Math.abs(k - 4) * 0.06, 0.2);
}

// ================= HEAD: low and forward, open snarl, four acid eyes =================
const head = joint('Head', [0, 2.75, -1.75], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.4 });
const HC = [0, 2.6, -2.45], HR = [0.9, 0.68, 0.88];
put(head, blob(HR[0], HR[1], HR[2], 2), INK, HC);
put(head, blob(0.55, 0.36, 0.66, 1), INK3, [0, 2.36, -3.2]); // long muzzle
put(head, blob(0.16, 0.08, 0.1, 1), DARK, [0, 2.6, -3.82]); // nose
put(head, box(0.14, 0.1, 0.7), INK2, [0, 2.78, -3.3], [0.3, 0, 0]); // snarl wrinkle ridge
[-1, 1].forEach((sd) => {
  limb(head, [sd * 0.42, 2.48, -2.75], [sd * 0.3, 2.42, -3.6], 0.08, 0.06, INK2, 4); // curled-back lips
  // upper fangs: two long, a row of short
  spike(head, [sd * 0.3, 2.15, -3.45], [0, -1, -0.1], 0.65, 0.1, FANG, 4);
  for (let k = 0; k < 3; k++) spike(head, [sd * (0.42 - k * 0.06), 2.15, -3.15 + k * 0.22], [0, -1, 0], 0.22, 0.05, FANG, 4);
  // FOUR narrow acid cat eyes under heavy angry brows: a big pair + a small pair above and outside
  const e1 = surf(HC, HR, [sd * 0.48, 0.22, -0.85], 0.02);
  styledEye('cat', head, e1.p, [sd * 0.45, 0.1, -0.9], 0.2, 0xd8ff3a, INK2);
  put(head, box(0.6, 0.16, 0.4), INK2, [e1.p[0] - sd * 0.02, e1.p[1] + 0.18, e1.p[2] + 0.05], [0.25, sd * 0.3, sd * 0.42]);
  const e2 = surf(HC, HR, [sd * 0.72, 0.5, -0.55], 0.02);
  styledEye('cat', head, e2.p, [sd * 0.7, 0.4, -0.6], 0.13, 0xd8ff3a, INK2);
  put(head, box(0.4, 0.12, 0.3), INK2, [e2.p[0], e2.p[1] + 0.13, e2.p[2] + 0.04], [0.2, sd * 0.5, sd * 0.45]);
  // ragged ears pinned back, with glowing inner edges
  const ep = surf(HC, HR, [sd * 0.6, 0.75, 0.25], -0.05).p;
  const ear = spike(head, ep, [sd * 0.55, 0.45, 1], 0.85, 0.28, INK3, 4); ear.scale.set(1, 1, 0.5);
  limb(head, [ep[0], ep[1] + 0.05, ep[2] + 0.05], [ep[0] + sd * 0.35, ep[1] + 0.3, ep[2] + 0.6], 0.04, 0.03, VIO, 3);
  // cheek ruff spikes
  for (let k = 0; k < 3; k++) sflame(head, surf(HC, HR, [sd, -0.3 + k * 0.3, 0.2], -0.05).p, [sd, -0.2 + k * 0.25, 0.7], 0.6, 0.14);
  rosette(head, HC, HR, [sd * 0.75, 0.55, 0.4], 0.12);
});
// a glowing violet mark down the forehead
put(head, box(0.08, 0.06, 0.6), VIO, [0, 3.25, -2.55], [0.45, 0, 0]);
// ---- JAW: dropped open, long lower fangs, violet throat
const jaw = joint('Jaw', [0, 2.3, -2.2], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.8 });
put(jaw, blob(0.5, 0.2, 0.62, 1), INK3, [0, 1.78, -2.95], [-0.3, 0, 0]);
put(jaw, box(0.6, 0.1, 0.8), VIO, [0, 1.96, -2.85], [-0.3, 0, 0]);
put(jaw, blob(0.36, 0.3, 0.3, 1), VIO2, [0, 2.12, -2.45]);
[-1, 1].forEach((sd) => {
  spike(jaw, [sd * 0.3, 1.95, -3.35], [0, 1, -0.05], 0.42, 0.08, FANG, 4);
  for (let k = 0; k < 2; k++) spike(jaw, [sd * (0.38 - k * 0.06), 1.95 - k * 0.05, -3.0 + k * 0.25], [0, 1, 0], 0.18, 0.05, FANG, 4);
});
put(jaw, blob(0.1, 0.24, 0.08, 1), VIO, [0, 1.42, -3.35]); // shadow drool
put(jaw, ball(0.09, 1), VIO2, [0, 1.15, -3.36]);

// ================= LEGS: heavy forearms, huge paws, hooked claws with violet tips =================
const paw = (L, x, z) => {
  put(L, blob(0.5, 0.3, 0.58, 1), INK3, [x, 0.3, z]);
  [-1.5, -0.5, 0.5, 1.5].forEach((c) => {
    put(L, blob(0.15, 0.17, 0.2, 1), INK, [x + c * 0.2, 0.2, z - 0.48]);
    spike(L, [x + c * 0.2, 0.2, z - 0.62], [c * 0.15, -0.5, -1], 0.36, 0.07, CLAW, 4);
    put(L, ball(0.04, 0), VIO, [x + c * 0.2 + c * 0.04, 0.08, z - 0.86]);
  });
};
[-1, 1].forEach((sd) => {
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.85, 2.7, -1.0], { type: 'leg', phase: sd });
  put(F, blob(0.5, 0.8, 0.62, 1), INK, [sd * 0.9, 2.35, -0.95]);
  limb(F, [sd * 0.98, 2.0, -0.9], [sd * 1.08, 1.15, -0.85], 0.52, 0.42, INK3, 7);
  limb(F, [sd * 1.08, 1.15, -0.85], [sd * 1.02, 0.35, -1.2], 0.42, 0.36, INK, 7);
  put(F, ball(0.42, 1), INK3, [sd * 1.08, 1.15, -0.85]);
  rosette(F, [sd * 0.9, 2.35, -0.95], [0.5, 0.8, 0.62], [sd, -0.1, 0], 0.15);
  sflame(F, [sd * 1.35, 1.25, -0.75], [sd * 0.6, 0.2, 0.8], 0.45, 0.1); // elbow spur
  paw(F, sd * 1.02, -1.3);
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 0.85, 2.6, 1.45], { type: 'leg', phase: -sd });
  put(B, blob(0.55, 0.85, 0.78, 1), INK, [sd * 0.88, 2.2, 1.5]);
  rosette(B, [sd * 0.88, 2.2, 1.5], [0.55, 0.85, 0.78], [sd, 0.2, -0.1], 0.16);
  limb(B, [sd * 0.95, 1.7, 1.25], [sd * 1.05, 1.0, 1.9], 0.45, 0.32, INK3, 7);
  put(B, ball(0.32, 1), INK3, [sd * 1.05, 1.0, 1.9]);
  limb(B, [sd * 1.05, 1.0, 1.9], [sd * 1.02, 0.35, 1.55], 0.32, 0.32, INK, 7);
  paw(B, sd * 1.02, 1.45);
});

// ================= TWIN TAILS: two long tails curling apart, flame blades at the tips =================
const tail = joint('Tail', [0, 2.75, 2.3], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 1.6 });
const TT = {};
[-1, 1].forEach((sd) => {
  const tp = curvePts([[0, 2.8, 2.25], [sd * 0.3, 3.1, 3.2], [sd * 0.8, 3.7, 4.0], [sd * 1.4, 4.6, 4.3], [sd * 1.75, 5.3, 3.9]], 8);
  chain(tail, tp, 0.3, 0.13, INK3, 6);
  tp.forEach((p, i) => { if (i > 0 && i < tp.length - 1 && i % 2 === 0) put(tail, new T.TorusGeometry(0.22 - i * 0.012, 0.045, 3, 8), VIO3, p, [Math.PI / 2 + 0.6, sd * 0.4, 0]); });
  const t = tp[tp.length - 1];
  TT[sd] = t;
  hook(tail, curvePts([t, [t[0] + sd * 0.25, t[1] + 0.55, t[2] - 0.3], [t[0] + sd * 0.1, t[1] + 0.95, t[2] - 0.85], [t[0] - sd * 0.25, t[1] + 0.9, t[2] - 1.2]], 5), 0.16, INK2, VIO);
  sflame(tail, t, [sd * 0.3, 1, 0.3], 0.55, 0.16);
});

// ================= SHADOW TENDRILS: rising from the shoulders, arching over like scorpion tails =================
const TEND = {};
[-1, 1].forEach((sd) => {
  const J = joint(sd < 0 ? 'TendrilN' : 'TendrilP', [sd * 0.75, 3.55, -0.6], { type: 'move', axis: [1, 0, 0.2 * sd], amp: 0.12, speed: 1.3, phase: sd > 0 ? 0 : 1.6 });
  const tp = curvePts([[sd * 0.75, 3.45, -0.55], [sd * 1.25, 4.5, 0.05], [sd * 1.6, 5.55, 0.8], [sd * 1.55, 6.3, 0.15], [sd * 1.35, 6.25, -0.75], [sd * 1.2, 5.75, -1.3]], 10);
  chain(J, tp, 0.24, 0.09, INK3, 6);
  put(J, ball(0.36, 1), PLUM, tp[0]);
  tp.forEach((p, i) => {
    if (i === 0 || i > tp.length - 2) return;
    if (i % 2) put(J, ball(0.12 - i * 0.005, 1), VIO, [p[0] + sd * 0.12, p[1] - 0.12, p[2] - 0.12]); // glowing nodes on the underside
    else spike(J, p, [sd * 0.4, 1, 0.5], 0.35, 0.08, INK2, 4);
  });
  const t = tp[tp.length - 1];
  // the hooked blade at the tip, pointing down + forward
  put(J, new T.OctahedronGeometry(0.22, 0), PLUM, t);
  hook(J, curvePts([t, [t[0], t[1] - 0.45, t[2] - 0.3], [t[0], t[1] - 0.95, t[2] - 0.35], [t[0], t[1] - 1.3, t[2] - 0.1]], 5), 0.17, INK2, VIO2);
  spike(J, t, [sd * 0.8, 0.5, -0.4], 0.45, 0.08, CLAW, 4);
  spike(J, t, [-sd * 0.5, 0.6, -0.5], 0.4, 0.07, CLAW, 4);
  TEND[sd] = t;
});

// ================= THREE FLOATING SHADOW EYES circling it (spin) =================
const OC = [0, 3.0, 0.3];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.7 });
const OE = [];
for (let k = 0; k < 3; k++) {
  const a = (k / 3) * Math.PI * 2 + 0.5, R = 3.1, y = OC[1] + 1.1 + (k % 2) * 0.6;
  const p = [Math.cos(a) * R, y, OC[2] + Math.sin(a) * R];
  OE.push(p);
  const out = [Math.cos(a), 0.1, Math.sin(a)];
  put(orbit, blob(0.42, 0.42, 0.42, 1), INK2, p);
  styledEye('cat', orbit, [p[0] + out[0] * 0.36, p[1], p[2] + out[2] * 0.36], out, 0.3, 0xd8ff3a, INK3);
  // wisps of shadow trailing behind it
  const tg = [-Math.sin(a), 0, Math.cos(a)];
  [-1, 1].forEach((s2) => sflame(orbit, [p[0] - tg[0] * 0.2, p[1] + s2 * 0.15, p[2] - tg[2] * 0.2], [-tg[0], s2 * 0.4, -tg[2]], 0.7, 0.14));
}

// ---- drop the whole beast into a low prowl: everything comes down DY, the legs squash to keep the paws planted
const DY = -0.35;
parts.forEach((pt) => {
  const j = pt.g.userData.joint;
  if (pt.motion.type === 'leg') pt.g.scale.y = (j[1] + DY) / j[1];
  pt.g.position.y += DY; j[1] += DY;
});
root.children.forEach((o) => { if (!o.userData.joint) o.position.y += DY; });
[TEND[-1], TEND[1], ...OE].forEach((p) => { p[1] += DY; });

// ================= VFX =================
fx('body', [0, 2.25, 0.3], 'aura', { color: 0x9a2bff, color2: 0x12061e, rate: 4, onPart: true });
fx('body', [0, 2.85, 0.4], 'smoke', { color: 0x2a1a3a, color2: 0x08050c, rate: 6, onPart: true, size: [0.5, 1.3] });
fx('Jaw', [0, 0.75, -3.36], 'drip', { color: 0xc04dff, color2: 0x5a1a9a, rate: 5 });
fx('TendrilN', TEND[-1], 'souls', { color: 0xc04dff, color2: 0x5a2aff, rate: 7, light: 5 });
fx('TendrilP', TEND[1], 'souls', { color: 0xc04dff, color2: 0x5a2aff, rate: 7, light: 5 });
fx('Orbit', OE[0], 'sparks', { color: 0xd8ff3a, color2: 0xffffff, rate: 6, speed: [1, 2], light: 4 });

// ================= ITS OWN TRICKS =================
act('Shadow Pounce', 2.0, [
  { p: 'body', k: 'lift', a: -0.45, c: 'hold', t0: 0, t1: 0.7 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 0.7 },
  { p: 'body', k: 'lift', a: 2.2, c: 'bump', t0: 0.6, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0.6, t1: 1.1 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'bump', t0: 1.1, t1: 1.7 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.6, t1: 1.6 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.6, t1: 1.6 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'bump', t0: 0.7, t1: 1.8 },
  { p: 'TendrilN', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0.8, t1: 1.8 },
  { p: 'TendrilP', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0.8, t1: 1.8 },
]);
act('Tendril Lash', 2.0, [
  { p: 'TendrilN', k: 'rot', ax: [1, 0, 0], a: -1.2, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'TendrilP', k: 'rot', ax: [1, 0, 0], a: -1.2, c: 'bump', t0: 0.6, t1: 1.5 },
  { p: 'TendrilN', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 3, t0: 1.0, t1: 2.0 },
  { p: 'TendrilP', k: 'rot', ax: [0, 1, 0], a: -0.5, c: 'wave', f: 3, t0: 1.0, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.1, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 2.0 },
]);
act('Night Snarl', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.55, c: 'hold', t0: 0.1, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.1, c: 'wave', f: 8, t0: 0.4, t1: 1.9 },
  { p: 'TendrilN', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'TendrilP', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 5, t0: 0, t1: 2.2 },
]);
act('Watching Eyes', 2.6, [
  { p: 'body', k: 'lift', a: -0.35, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.45, c: 'wave', f: 0.8, t0: 0, t1: 2.5 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Orbit', k: 'lift', a: 1.2, c: 'bump', t0: 0, t1: 2.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 1.5, t0: 0, t1: 2.6 },
]);
// ==== MODEL END
