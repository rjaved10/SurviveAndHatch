// META {"name":"Deep Octopus","rarity":"Secret","egg":"Abyss","anim":"Slime","accent":"#2ef6ff","bg":"#03070f","cam":[0,4.6,21],"look":[0,3.3,0]}
// ==== MODEL START
// DEEP OCTOPUS (SECRET): the thing at the bottom of the trench. A hulking blood-crimson octopus squatting on a
// spread of thick arms, its huge MANTLE swelling up behind it, crusted with bone plates and barnacles and
// freckled with glowing cyan photophores, a ridge of hooked spines down its crown. Its face is a cluster of SIX
// glaring orb eyes under barnacled brows, over a round MAW of hooked teeth ringed round a glowing red throat.
// Four great arms rise to strike, studded with glowing suckers and ending in bone hooks, four more grip the
// floor, and a long ANGLER LURE arcs over its head carrying a blazing abyss light in a cage of teeth.
const RED = S(0x4a0a18), RED2 = S(0x2c060f), RED3 = S(0x6e1426), PURP = S(0x34102c), BELLY = S(0x7a3038);
const BONE = S(0xa89880), BONE2 = S(0x7a6c5a), BARN = S(0x5e5a60), HOOK = S(0x1c1418), DARK = P(0x050204);
const CY = G(0x2ef6ff), CY2 = G(0xbffcff), CY3 = G(0x1a9cff), MAW = G(0xff2a4a), MAW2 = G(0xff9a8a);
// ---- local helpers
const surf = (c, r, d, o) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const k = 1 / Math.sqrt((u.x / r[0]) ** 2 + (u.y / r[1]) ** 2 + (u.z / r[2]) ** 2);
  const n = V(u.x / (r[0] * r[0]), u.y / (r[1] * r[1]), u.z / (r[2] * r[2])).normalize();
  const oo = o || 0;
  return { p: [c[0] + u.x * k + n.x * oo, c[1] + u.y * k + n.y * oo, c[2] + u.z * k + n.z * oo], n: [n.x, n.y, n.z] };
};
// a barnacle: a little cone with a dark hole on top, sitting on a surface
const barnacle = (parent, p, n, r) => {
  const m = put(parent, new T.CylinderGeometry(r * 0.5, r, r * 0.9, 6), BARN, p);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), V(n[0], n[1], n[2]).normalize());
  const N = V(n[0], n[1], n[2]).normalize();
  put(parent, ball(r * 0.35, 0), DARK, [p[0] + N.x * r * 0.45, p[1] + N.y * r * 0.45, p[2] + N.z * r * 0.45]);
};
// a tentacle through points: a tapering chain; glowing suckers on one side (offset 'side' from the centreline),
// hooked bone barbs on the other, a bone hook at the tip
const tentacle = (parent, pts, r1, r2, side, barbs) => {
  chain(parent, pts, r1, r2, RED, 7);
  for (let i = 1; i < pts.length - 1; i++) {
    const r = r1 + (r2 - r1) * (i / (pts.length - 1));
    const d = V(...pts[i + 1]).sub(V(...pts[i - 1])).normalize();
    const sv = V(...side).sub(d.clone().multiplyScalar(V(...side).dot(d))).normalize();
    const sp = [pts[i][0] + sv.x * r * 0.85, pts[i][1] + sv.y * r * 0.85, pts[i][2] + sv.z * r * 0.85];
    const m = put(parent, new T.CylinderGeometry(r * 0.42, r * 0.5, r * 0.3, 6), BELLY, sp);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), sv);
    put(parent, ball(r * 0.22, 0), i % 2 ? CY : CY3, [sp[0] + sv.x * r * 0.15, sp[1] + sv.y * r * 0.15, sp[2] + sv.z * r * 0.15]);
    if (barbs && i % 2 === 0) spike(parent, [pts[i][0] - sv.x * r * 0.8, pts[i][1] - sv.y * r * 0.8, pts[i][2] - sv.z * r * 0.8], [-sv.x + d.x * 0.6, -sv.y + d.y * 0.6, -sv.z + d.z * 0.6], r * 1.1, r * 0.3, BONE2, 4);
  }
  const t = pts[pts.length - 1], b = pts[pts.length - 2];
  const d = V(...t).sub(V(...b)).normalize();
  chain(parent, curvePts([t, [t[0] + d.x * 0.35, t[1] + d.y * 0.35, t[2] + d.z * 0.35], [t[0] + d.x * 0.45 + side[0] * 0.35, t[1] + d.y * 0.45 + side[1] * 0.35, t[2] + d.z * 0.45 + side[2] * 0.35]], 3), r2 * 1.1, 0.03, HOOK, 4);
};

// ================= BODY: the squat head-body, heavy brows, the face =================
const BC = [0, 2.35, -0.1], BR = [1.75, 1.45, 1.6];
put(root, blob(BR[0], BR[1], BR[2], 2), RED, BC);
put(root, blob(1.45, 0.7, 1.4, 1), BELLY, [0, 1.15, -0.1]); // pale underside / skirt
// the web skirt joining the floor arms
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
  put(root, blob(0.75, 0.32, 0.75, 1), k % 2 ? RED2 : PURP, [Math.cos(a) * 1.55, 0.55, -0.1 + Math.sin(a) * 1.45]);
}
// photophores + barnacles on the head-body
sphereDirs(16).forEach((d, i) => {
  if (d[1] < -0.25 || (d[2] < -0.55 && Math.abs(d[0]) < 0.75)) return; // (keep the face clear)
  const s = surf(BC, BR, d, 0.0);
  if (i % 3 === 0) barnacle(root, s.p, s.n, 0.2);
  else put(root, ball(0.1 + (i % 2) * 0.05, 0), i % 2 ? CY : CY2, s.p);
});
// SIX ORB EYES under barnacled bone brows
const EYES = [[0.55, 0.42, -0.8, 0.34], [1.0, 0.18, -0.55, 0.22], [0.28, 0.82, -0.62, 0.2]];
[-1, 1].forEach((sd) => {
  EYES.forEach(([x, y, z, r], i) => {
    const s = surf(BC, BR, [sd * x, y, z], 0.03);
    put(root, blob(r * 1.25, r * 1.1, r * 0.5, 1), RED2, s.p); // eye socket swell
    styledEye('orb', root, [s.p[0] + s.n[0] * r * 0.25, s.p[1] + s.n[1] * r * 0.25, s.p[2] + s.n[2] * r * 0.25], s.n, r, i ? 0x2ef6ff : 0xbffcff, RED2);
  });
  // brow ridge of bone + barnacles over the big eye, angled down to the middle
  const bp = surf(BC, BR, [sd * 0.5, 0.72, -0.72], 0.05).p;
  put(root, box(0.95, 0.22, 0.55), RED2, bp, [0.35, sd * 0.35, sd * 0.4]);
  for (let k = 0; k < 3; k++) spike(root, [bp[0] - sd * 0.3 + sd * k * 0.3, bp[1] + 0.12 + k * 0.1, bp[2] + 0.05], [sd * 0.3, 1, 0.4], 0.4 + k * 0.08, 0.08, BONE2, 4); // bone spines on the brow
  barnacle(root, [bp[0] + sd * 0.35, bp[1] + 0.18, bp[2] + 0.1], [sd * 0.3, 1, -0.3], 0.16);
  spike(root, [bp[0] + sd * 0.45, bp[1] + 0.05, bp[2]], [sd * 0.8, 0.6, 0.2], 0.55, 0.12, BONE2, 4);
});

// ================= THE MAW: a round mouth of hooked teeth round a glowing throat (it gnashes) =================
const MC = surf(BC, BR, [0, -0.35, -1], 0.0).p;
const maw = joint('Maw', MC, { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 2.4 });
put(maw, new T.TorusGeometry(0.62, 0.26, 5, 10), RED2, [MC[0], MC[1], MC[2] - 0.05]);
put(maw, blob(0.5, 0.5, 0.2, 1), DARK, [MC[0], MC[1], MC[2] + 0.05]);
put(maw, blob(0.32, 0.32, 0.12, 1), MAW, [MC[0], MC[1], MC[2] - 0.02]);
put(maw, ball(0.14, 1), MAW2, [MC[0], MC[1], MC[2] - 0.1]);
for (let k = 0; k < 10; k++) { // hooked teeth pointing into the throat
  const a = (k / 10) * Math.PI * 2;
  const p = [MC[0] + Math.cos(a) * 0.62, MC[1] + Math.sin(a) * 0.62, MC[2] - 0.2];
  spike(maw, p, [-Math.cos(a), -Math.sin(a), 0.35], 0.5, 0.12, BONE, 4);
  if (k % 2) spike(maw, [MC[0] + Math.cos(a) * 0.82, MC[1] + Math.sin(a) * 0.82, MC[2] - 0.15], [Math.cos(a) * 0.3, Math.sin(a) * 0.3, -1], 0.3, 0.07, BONE2, 4); // outer hooks
}
// four short mouth-feelers hanging round the maw
[[-0.75, -0.35], [0.75, -0.35], [-0.35, -0.7], [0.35, -0.7]].forEach(([x, y], i) => {
  const b = [MC[0] + x, MC[1] + y, MC[2] - 0.1];
  chain(maw, curvePts([b, [b[0] + x * 0.4, b[1] - 0.4, b[2] - 0.3], [b[0] + x * 0.2, b[1] - 0.7, b[2] - 0.45]], 3), 0.12, 0.04, RED3, 5);
  put(maw, ball(0.05, 0), CY, [b[0] + x * 0.2, b[1] - 0.72, b[2] - 0.45]);
});

// ================= MANTLE: the huge sac swelling up behind (it breathes) =================
const mantle = joint('Mantle', [0, 3.3, 0.6], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 0.7 });
const MN = [0, 4.75, 1.2], MNR = [1.55, 2.0, 1.55];
put(mantle, blob(MNR[0], MNR[1], MNR[2], 2), RED, MN, [0.4, 0, 0]);
const MQ = new T.Quaternion().setFromEuler(new T.Euler(0.4, 0, 0));
const msurf = (d, o) => { // a point + normal on the tilted mantle
  const s = surf([0, 0, 0], MNR, d, o);
  const p = V(...s.p).applyQuaternion(MQ), n = V(...s.n).applyQuaternion(MQ);
  return { p: [p.x + MN[0], p.y + MN[1], p.z + MN[2]], n: [n.x, n.y, n.z] };
};
put(mantle, blob(1.2, 1.1, 1.25, 1), RED3, [0, 3.55, 0.55]); // the neck where it joins
// bone plates down the back of the mantle, barnacles on them
[[-0.45, 0.6], [0.0, 0.95], [0.45, 0.85], [0.8, 0.55]].forEach(([y, z], k) => {
  const m = msurf([0, y, z], 0.02);
  const pl = put(mantle, blob(0.8 - k * 0.08, 0.5, 0.22, 0), k % 2 ? BONE2 : BONE, m.p);
  pl.quaternion.setFromUnitVectors(V(0, 0, 1), V(...m.n));
  const b2 = msurf([0.3, y + 0.08, z], 0.2);
  barnacle(mantle, b2.p, b2.n, 0.14);
});
// a crown ridge of hooked spines over the top of the mantle
[[-0.15, 0.9, -0.5], [0, 1, -0.15], [0, 1, 0.25], [0, 0.85, 0.6]].forEach((d, i) => {
  const m = msurf(d, -0.08);
  spike(mantle, m.p, [m.n[0], m.n[1], m.n[2] + 0.4], 0.75 - i * 0.06, 0.17, HOOK, 4);
});
// glowing photophore rows down each side of the mantle + scattered barnacles + frilled fins
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 6; k++) {
    const m = msurf([sd, -0.7 + k * 0.32, 0.15 + Math.sin(k * 1.3) * 0.25], 0.0);
    put(mantle, ball(0.13 - Math.abs(k - 2.5) * 0.01, 0), k % 2 ? CY : CY3, m.p);
  }
  [[sd, -0.2, 0.6], [sd * 0.7, 0.55, 0.55]].forEach((d) => { const m = msurf(d, 0); barnacle(mantle, m.p, m.n, 0.18); });
  const f = msurf([sd, 0.2, 0.2], -0.1);
  const fn = spike(mantle, f.p, [sd, 0.55, 0.45], 1.1, 0.42, PURP, 4); fn.scale.set(1, 1, 0.3);
  limb(mantle, f.p, [f.p[0] + sd * 0.65, f.p[1] + 0.6, f.p[2] + 0.45], 0.05, 0.03, CY, 3);
});

// ================= FLOOR ARMS: four thick arms gripping the ground, curling at the tips =================
[[-1, 0.15], [1, 0.15], [-1, 1.1], [1, 1.1]].forEach(([sd, back], i) => {
  const ang = sd < 0 ? Math.PI - 0.35 - back * 0.9 : 0.35 + back * 0.9; // round the sides + back
  const dx = Math.cos(ang), dz = Math.sin(ang);
  const pts = curvePts([[dx * 1.2, 0.9, -0.1 + dz * 1.1], [dx * 2.1, 0.45, -0.1 + dz * 2.0], [dx * 3.0, 0.38, -0.1 + dz * 2.85], [dx * 3.7, 0.5, -0.1 + dz * 3.4], [dx * 3.95, 1.05, -0.1 + dz * 3.55]], 8);
  tentacle(root, pts, 0.5, 0.13, [-dx * 0.2, 1, -dz * 0.2], false);
});

// ================= STRIKING ARMS: four great arms raised to strike =================
const TT = {};
[-1, 1].forEach((sd) => {
  // front pair: low out front, rising up into hooks
  const F = joint(sd < 0 ? 'TentFN' : 'TentFP', [sd * 1.1, 1.4, -1.0], { type: 'move', axis: [0, 0, 1], amp: 0.08, speed: 1.1, phase: sd });
  const fp = curvePts([[sd * 1.1, 1.3, -1.05], [sd * 1.55, 0.62, -2.0], [sd * 2.2, 1.05, -2.85], [sd * 2.75, 2.35, -3.05], [sd * 2.85, 3.65, -2.5], [sd * 2.45, 4.25, -1.85]], 10);
  tentacle(F, fp, 0.46, 0.12, [-sd, 0.1, 0.3], true);
  TT['F' + sd] = fp[fp.length - 1];
  // back pair: high, out to the sides, curling over
  const B = joint(sd < 0 ? 'TentBN' : 'TentBP', [sd * 1.3, 2.4, 0.75], { type: 'move', axis: [0, 0, 1], amp: 0.1, speed: 0.9, phase: -sd });
  const bp = curvePts([[sd * 1.25, 2.4, 0.75], [sd * 2.35, 2.55, 1.25], [sd * 3.3, 3.6, 1.45], [sd * 3.55, 5.05, 0.95], [sd * 3.15, 5.95, 0.3], [sd * 2.55, 5.75, -0.15]], 10);
  tentacle(B, bp, 0.44, 0.11, [-sd, -0.2, -0.4], true);
  TT['B' + sd] = bp[bp.length - 1];
});

// ================= ANGLER LURE: a long stalk arcing over its head to a blazing light caged in teeth =================
const lure = joint('Lure', [0, 6.2, 0.3], { type: 'move', axis: [1, 0, 0.3], amp: 0.12, speed: 1.0 });
const lp = curvePts([[0, 6.25, 0.3], [0, 7.45, -0.3], [0, 7.75, -1.4], [0, 7.2, -2.35], [0, 6.45, -2.75]], 8);
chain(lure, lp, 0.17, 0.07, RED3, 5);
lp.forEach((p, i) => { if (i % 3 === 1) put(lure, new T.TorusGeometry(0.15, 0.04, 3, 7), CY3, p, [Math.PI / 2, 0, 0]); });
const LB = [0, 6.05, -2.85];
put(lure, ball(0.36, 1), CY, LB);
put(lure, ball(0.2, 1), CY2, [0, 6.05, -3.05]);
for (let k = 0; k < 6; k++) { // a cage of curved teeth round the light
  const a = (k / 6) * Math.PI * 2;
  const b = [LB[0] + Math.cos(a) * 0.22, LB[1] + 0.32, LB[2] + Math.sin(a) * 0.22];
  chain(lure, curvePts([b, [LB[0] + Math.cos(a) * 0.55, LB[1], LB[2] + Math.sin(a) * 0.55], [LB[0] + Math.cos(a) * 0.3, LB[1] - 0.5, LB[2] + Math.sin(a) * 0.3]], 3), 0.06, 0.02, BONE, 4);
}

// ================= VFX =================
fx('Lure', LB, 'stars', { color: 0xbffcff, color2: 0x2ef6ff, rate: 8, light: 8 });
fx('Maw', [MC[0], MC[1], MC[2] - 0.3], 'bubbles', { color: 0xbff4ff, color2: 0xffffff, rate: 6, light: 4 });
fx('body', [0, 2.4, 0], 'aura', { color: 0x1a9cff, color2: 0x02101e, rate: 4, onPart: true });
fx('body', [0, 0.6, 0.6], 'smoke', { color: 0x1a0a14, color2: 0x050205, rate: 5, size: [0.6, 1.8] }); // ink
fx('TentBN', TT['B-1'], 'drip', { color: 0x2ef6ff, color2: 0x1a6cff, rate: 4 });
fx('TentBP', TT.B1, 'drip', { color: 0x2ef6ff, color2: 0x1a6cff, rate: 4 });

// ================= ITS OWN TRICKS =================
act('Kraken Rise', 2.6, [
  { p: 'body', k: 'lift', a: 1.4, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'TentFN', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'TentFP', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'TentBN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'wave', f: 1.5, t0: 0, t1: 2.5 },
  { p: 'TentBP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'wave', f: 1.5, t0: 0, t1: 2.5 },
  { p: 'Mantle', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0.2, t1: 2.4 },
  { p: 'Maw', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'wave', f: 4, t0: 0.5, t1: 2.2 },
]);
act('Tentacle Crush', 1.8, [
  { p: 'TentFN', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'TentFP', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'TentFN', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0.6, t1: 1.2 },
  { p: 'TentFP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0.6, t1: 1.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 11, t0: 1.1, t1: 1.8 },
]);
act('Abyss Lure', 2.4, [
  { p: 'Lure', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Lure', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 1.2, t0: 0.2, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Maw', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'wave', f: 3, t0: 0.6, t1: 2.2 },
  { p: 'TentBN', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'TentBP', k: 'rot', ax: [0, 0, 1], a: -0.3, c: 'hold', t0: 0, t1: 2.3 },
]);
act('Ink Eruption', 2.2, [
  { p: 'body', k: 'lift', a: -0.4, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'body', k: 'lift', a: 1.6, c: 'bump', t0: 0.5, t1: 1.6 },
  { p: 'Mantle', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'bump', t0: 0.4, t1: 1.4 },
  { p: 'TentFN', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'bump', t0: 0.5, t1: 1.8 },
  { p: 'TentFP', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'bump', t0: 0.5, t1: 1.8 },
  { p: 'TentBN', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'bump', t0: 0.5, t1: 1.8 },
  { p: 'TentBP', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'bump', t0: 0.5, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.5, t1: 1.8 },
]);
// ==== MODEL END
