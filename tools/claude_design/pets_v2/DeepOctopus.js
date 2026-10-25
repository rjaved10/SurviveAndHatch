// META {"name":"Deep Octopus","rarity":"Secret","egg":"Abyss","anim":"Slime","accent":"#2ef6ff","bg":"#03070f","cam":[10,6.5,-15],"look":[0,3.3,0]}
// ==== MODEL START
// DEEP OCTOPUS v3 (Secret) - BLOCK BUILT (BLOCK_GUIDE.md), menacing: the thing at the bottom of the trench. A
// hulking blood-crimson block octopus squatting on a web skirt and four thick floor arms, its huge stepped MANTLE
// swelling up behind it, crusted with bone plates and block barnacles and freckled with glowing cyan photophores,
// a ridge of hooked slope spines down its crown and frilled fins. Its face is a cluster of SIX glaring block orb
// eyes under heavy lids and barnacled bone brows, over a square MAW ringed with hooked bone teeth round a glowing
// red throat. Four great block arms rise to strike, studded with glowing suckers and bone barbs and ending in bone
// hooks, and a long ANGLER LURE arcs over its head carrying a blazing abyss light in a cage of teeth.
const RED = S(0x4a0a18), RED2 = S(0x2c060f), RED3 = S(0x6e1426), PURP = S(0x34102c), BELLY = S(0x7a3038);
const BONE = S(0xa89880), BONE2 = S(0x7a6c5a), BARN = S(0x5e5a60), HOOK = S(0x1c1418), DARK = P(0x050204);
const CY = G(0x2ef6ff), CY2 = G(0xbffcff), CY3 = G(0x1a9cff), MAW = G(0xff2a4a), MAW2 = G(0xff9a8a);
const along = (a, d, s) => [a[0] + d[0] * s, a[1] + d[1] * s, a[2] + d[2] * s];
const nrm = (d) => { const v = V(d[0], d[1], d[2]).normalize(); return [v.x, v.y, v.z]; };
const aim = (m, d, upv) => {
  const D = V(d[0], d[1], d[2]).normalize(), U = V(...(upv || [0, 1, 0])).normalize();
  const x = new T.Vector3().crossVectors(U, D).normalize(), y = new T.Vector3().crossVectors(D, x).normalize();
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, D));
  return m;
};
const upOf = (d) => (Math.abs(nrm(d)[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]);
const spk = (parent, base, dir, len, w, mat) => { const g = slope(w, w, len); g.rotateY(Math.PI); return aim(put(parent, g, mat, along(base, nrm(dir), len / 2)), dir, upOf(dir)); };
const bar = (parent, a, b, w, mat, upv) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d);
  return aim(put(parent, box(w, w, L + w * 0.55), mat, along(a, d, 0.5)), d, upv || upOf(d));
};
const barnacle = (parent, p, s) => { // a stepped block barnacle with a dark hole on top
  put(parent, box(s, s * 0.5, s), BARN, p);
  put(parent, box(s * 0.65, s * 0.35, s * 0.65), BARN, [p[0], p[1] + s * 0.35, p[2]]);
  put(parent, box(s * 0.32, s * 0.1, s * 0.32), DARK, [p[0], p[1] + s * 0.53, p[2]]);
};
// a block tentacle through points: tapering bars, glowing suckers on the 'side', bone barbs opposite, a bone hook
const tent = (parent, pts, r1, r2, side, barbs) => {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) bar(parent, pts[i], pts[i + 1], (r1 + (r2 - r1) * (i / n)) * 2, i % 2 ? RED : RED3);
  for (let i = 1; i < n; i++) {
    const r = r1 + (r2 - r1) * (i / n);
    const d = V(...pts[i + 1]).sub(V(...pts[i - 1])).normalize();
    const sv = V(...side).sub(d.clone().multiplyScalar(V(...side).dot(d))).normalize();
    const sp = [pts[i][0] + sv.x * r, pts[i][1] + sv.y * r, pts[i][2] + sv.z * r];
    aim(put(parent, box(r * 1.1, r * 0.3, r * 1.1), BELLY, sp), [sv.x, sv.y, sv.z], [d.x, d.y, d.z]);
    put(parent, box(r * 0.5, r * 0.5, r * 0.5), i % 2 ? CY : CY3, along(sp, [sv.x, sv.y, sv.z], r * 0.12));
    if (barbs && i % 2 === 0) spk(parent, along(pts[i], [-sv.x, -sv.y, -sv.z], r * 0.9), [-sv.x + d.x * 0.6, -sv.y + d.y * 0.6, -sv.z + d.z * 0.6], 0.42, 0.14, HOOK);
  }
  const t = pts[n], b = pts[n - 1], d = nrm([t[0] - b[0], t[1] - b[1], t[2] - b[2]]);
  spk(parent, t, [d[0] + side[0] * 0.5, d[1] + side[1] * 0.5, d[2] + side[2] * 0.5], 0.55, r2 * 1.6, BONE);
};
// ================= BODY: the squat head-body, the web skirt, photophores, barnacles =================
put(root, box(3.3, 2.4, 3.0), RED, [0, 2.45, -0.1]);
put(root, box(2.8, 0.45, 2.6), RED3, [0, 3.8, -0.05]);
put(root, box(3.42, 0.7, 3.12), RED2, [0, 1.55, -0.1]); // darker lower band
put(root, box(2.8, 0.6, 2.7), BELLY, [0, 1.0, -0.1]); // pale underside / skirt
for (let k = 0; k < 8; k++) { // the web skirt joining the floor arms
  const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
  put(root, box(1.3, 0.55, 1.3), k % 2 ? RED2 : PURP, [Math.cos(a) * 1.55, 0.35, -0.1 + Math.sin(a) * 1.45], [0, -a, 0]);
}
[-1, 1].forEach((sd) => {
  [[2.9, 0.3], [2.3, 0.9], [3.2, 1.05], [2.0, -0.2]].forEach(([y, z], i) => put(root, box(0.06, 0.2, 0.2), i % 2 ? CY : CY2, [sd * 1.68, y, z]));
  barnacle(root, [sd * 1.0, 4.08, 0.6], 0.36);
});
[[-0.6, 0.2], [0.5, -0.4], [0.2, 0.8]].forEach(([x, z], i) => put(root, box(0.2, 0.06, 0.2), i % 2 ? CY : CY2, [x, 4.05, z]));
// SIX ORB EYES on the face: a socket frame, a glowing orb, a dark pupil, a heavy half-lid (it glares)
const orbEye = (x, y, s, sd, glow) => {
  const z = -1.6;
  put(root, box(s * 1.35, s * 1.35, 0.2), RED2, [x, y, z]);
  put(root, box(s, s, 0.12), glow, [x, y, z - 0.1]);
  put(root, box(s * 0.36, s * 0.36, 0.06), DARK, [x - sd * s * 0.1, y - s * 0.12, z - 0.17]);
  put(root, box(s * 0.14, s * 0.14, 0.04), CY2, [x - sd * s * 0.04, y - s * 0.02, z - 0.2]);
  put(root, box(s * 1.5, s * 0.5, 0.36), RED2, [x, y + s * 0.42, z - 0.08], [0, 0, sd * 0.25]); // heavy lid
};
[-1, 1].forEach((sd) => {
  orbEye(sd * 0.85, 2.85, 0.62, sd, CY2);
  orbEye(sd * 1.38, 2.35, 0.38, sd, CY);
  orbEye(sd * 0.4, 3.45, 0.34, sd, CY);
  // brow ridge of bone over the big eye, angled down to the middle, bone spikes + a barnacle
  put(root, box(1.0, 0.24, 0.5), BONE2, [sd * 0.85, 3.42, -1.62], [0, 0, sd * 0.4]);
  for (let k = 0; k < 3; k++) spk(root, [sd * (0.6 + k * 0.28), 3.4 + k * 0.12, -1.55], [sd * 0.3, 1, 0.4], 0.45 + k * 0.08, 0.16, BONE2);
  barnacle(root, [sd * 1.45, 3.7, -1.3], 0.3);
  spk(root, [sd * 1.6, 3.2, -1.5], [sd * 0.8, 0.6, 0.2], 0.6, 0.2, BONE2);
});
// ================= THE MAW: a square mouth of hooked teeth round a glowing throat (it gnashes) =================
const MC = [0, 1.75, -1.65];
const maw = joint('Maw', MC, { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 2.4 });
for (let k = 0; k < 8; k++) { // the lip ring
  const a = (k / 8) * Math.PI * 2;
  put(maw, box(0.5, 0.5, 0.4), RED2, [MC[0] + Math.cos(a) * 0.62, MC[1] + Math.sin(a) * 0.55, MC[2] - 0.05], [0, 0, a]);
}
put(maw, box(0.9, 0.8, 0.1), DARK, [MC[0], MC[1], MC[2] + 0.05]);
put(maw, box(0.6, 0.55, 0.1), MAW, [MC[0], MC[1], MC[2] - 0.02]);
put(maw, box(0.26, 0.26, 0.1), MAW2, [MC[0], MC[1], MC[2] - 0.08]);
for (let k = 0; k < 10; k++) { // hooked teeth pointing into the throat
  const a = (k / 10) * Math.PI * 2;
  spk(maw, [MC[0] + Math.cos(a) * 0.62, MC[1] + Math.sin(a) * 0.55, MC[2] - 0.28], [-Math.cos(a), -Math.sin(a), 0.35], 0.45, 0.16, BONE);
}
[[-0.75, -0.4], [0.75, -0.4], [-0.32, -0.62], [0.32, -0.62]].forEach(([x, y]) => { // mouth-feelers
  const b = [MC[0] + x, MC[1] + y, MC[2] - 0.15], c = [b[0] + x * 0.3, b[1] - 0.5, b[2] - 0.3];
  bar(maw, b, c, 0.18, RED3);
  put(maw, box(0.1, 0.1, 0.1), CY, along(c, [0, -1, 0], 0.12));
});
// ================= MANTLE: the huge stepped sac swelling up behind (it breathes) =================
const mantle = joint('Mantle', [0, 3.3, 0.6], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 0.7 });
put(mantle, box(2.7, 1.5, 2.6), RED3, [0, 4.15, 0.9]);
put(mantle, box(2.9, 1.5, 2.6), RED, [0, 5.25, 1.35]);
put(mantle, box(2.3, 1.1, 2.0), RED, [0, 6.35, 1.75]);
put(mantle, box(1.4, 0.6, 1.3), RED3, [0, 7.15, 2.0]);
put(mantle, box(2.4, 0.18, 0.08), PURP, [0, 4.9, -0.0]); // seam bands
// bone plates down the back of the mantle, barnacles on them
[[4.3, 2.22, 1.5], [5.3, 2.67, 1.6], [6.35, 2.77, 1.3], [7.1, 2.67, 0.8]].forEach(([y, z, w], k) => {
  put(mantle, box(w, 0.7, 0.18), k % 2 ? BONE2 : BONE, [0, y, z]);
  if (k < 3) barnacle(mantle, [0.35 - k * 0.3, y + 0.15, z + 0.2], 0.28);
});
// a crown ridge of hooked spines over the top of the mantle
[[7.45, 1.5], [7.45, 2.0], [7.45, 2.5], [6.9, 2.75]].forEach(([y, z], i) => spk(mantle, [0, y, z], [0, 1, 0.5], 0.85 - i * 0.08, 0.3, HOOK));
// glowing photophore rows down each side of the mantle, barnacles, frilled fins
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 6; k++) put(mantle, box(0.06, 0.22, 0.22), k % 2 ? CY : CY3, [sd * (k < 4 ? 1.48 : 1.18), 4.0 + k * 0.5, 1.0 + Math.sin(k * 1.3) * 0.5 + k * 0.12]);
  barnacle(mantle, [sd * 1.2, 6.0, 2.2], 0.3);
  put(mantle, slope(0.14, 1.0, 1.3), PURP, [sd * 1.55, 5.6, 1.6], [0, 0, -sd * 0.5]);
  put(mantle, box(0.08, 0.08, 1.0), CY, [sd * 1.75, 5.85, 1.75], [0, 0, -sd * 0.5]);
});
// ================= FLOOR ARMS: four thick arms gripping the ground, curling at the tips =================
[[-1, 0.15], [1, 0.15], [-1, 1.1], [1, 1.1]].forEach(([sd, back]) => {
  const ang = sd < 0 ? Math.PI - 0.35 - back * 0.9 : 0.35 + back * 0.9;
  const dx = Math.cos(ang), dz = Math.sin(ang), P0 = (r, y) => [dx * r, y, -0.1 + dz * r * 0.94];
  tent(root, [P0(1.3, 0.75), P0(2.1, 0.45), P0(2.9, 0.38), P0(3.6, 0.5), P0(3.95, 0.85), P0(3.75, 1.2)], 0.48, 0.15, [-dx * 0.2, 1, -dz * 0.2], false);
});
// ================= STRIKING ARMS: four great arms raised to strike =================
const TT = {};
[-1, 1].forEach((sd) => {
  const F = joint(sd < 0 ? 'TentFN' : 'TentFP', [sd * 1.1, 1.4, -1.0], { type: 'move', axis: [0, 0, 1], amp: 0.08, speed: 1.1, phase: sd });
  const fp = [[sd * 1.25, 1.3, -1.2], [sd * 1.6, 0.6, -2.0], [sd * 2.2, 1.0, -2.8], [sd * 2.75, 2.3, -3.05], [sd * 2.85, 3.6, -2.55], [sd * 2.45, 4.25, -1.85]];
  tent(F, fp, 0.46, 0.13, [-sd, 0.1, 0.3], true);
  TT['F' + sd] = fp[fp.length - 1];
  const B = joint(sd < 0 ? 'TentBN' : 'TentBP', [sd * 1.3, 2.4, 0.75], { type: 'move', axis: [0, 0, 1], amp: 0.1, speed: 0.9, phase: -sd });
  const bp = [[sd * 1.5, 2.4, 0.75], [sd * 2.35, 2.55, 1.25], [sd * 3.3, 3.6, 1.45], [sd * 3.55, 5.05, 0.95], [sd * 3.15, 5.95, 0.3], [sd * 2.55, 5.75, -0.15]];
  tent(B, bp, 0.44, 0.12, [-sd, -0.2, -0.4], true);
  TT['B' + sd] = bp[bp.length - 1];
});
// ================= ANGLER LURE: a long block stalk arcing over its head to a blazing light caged in teeth ======
const lure = joint('Lure', [0, 6.2, 0.6], { type: 'move', axis: [1, 0, 0.3], amp: 0.12, speed: 1.0 });
const lp = [[0, 6.1, 0.9], [0, 7.2, 0.35], [0, 7.75, -0.6], [0, 7.6, -1.6], [0, 7.05, -2.4], [0, 6.5, -2.8]];
for (let i = 0; i < lp.length - 1; i++) {
  bar(lure, lp[i], lp[i + 1], 0.32 - i * 0.04, RED3);
  if (i % 2 === 1) bar(lure, along(lp[i], nrm([lp[i + 1][0] - lp[i][0], lp[i + 1][1] - lp[i][1], lp[i + 1][2] - lp[i][2]]), 0.0), along(lp[i], nrm([lp[i + 1][0] - lp[i][0], lp[i + 1][1] - lp[i][1], lp[i + 1][2] - lp[i][2]]), 0.1), 0.42, CY3);
}
const LB = [0, 6.05, -2.85];
put(lure, box(0.62, 0.62, 0.62), CY, LB, [Math.PI / 4, 0, Math.PI / 4]);
put(lure, box(0.34, 0.34, 0.34), CY2, [0, 6.05, -3.1]);
for (let k = 0; k < 6; k++) { // a cage of bone teeth round the light
  const a = (k / 6) * Math.PI * 2, m = [LB[0] + Math.cos(a) * 0.55, LB[1], LB[2] + Math.sin(a) * 0.55];
  bar(lure, [LB[0] + Math.cos(a) * 0.2, LB[1] + 0.42, LB[2] + Math.sin(a) * 0.2], m, 0.09, BONE);
  spk(lure, m, [-Math.cos(a) * 0.5, -1, -Math.sin(a) * 0.5], 0.45, 0.12, BONE);
}
// ================= VFX =================
fx('Lure', LB, 'stars', { color: 0xbffcff, color2: 0x2ef6ff, rate: 8, light: 8 });
fx('Maw', [MC[0], MC[1], MC[2] - 0.3], 'bubbles', { color: 0xbff4ff, color2: 0xffffff, rate: 6, light: 4 });
fx('body', [0, 2.4, 0], 'aura', { color: 0x1a9cff, color2: 0x02101e, rate: 4, onPart: true });
fx('body', [0, 0.6, 0.6], 'smoke', { color: 0x1a0a14, color2: 0x050205, rate: 5, size: [0.6, 1.8] }); // ink
fx('TentBN', TT['B-1'], 'drip', { color: 0x2ef6ff, color2: 0x1a6cff, rate: 4 });
fx('TentBP', TT.B1, 'drip', { color: 0x2ef6ff, color2: 0x1a6cff, rate: 4 });
// ---- ITS OWN TRICKS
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
