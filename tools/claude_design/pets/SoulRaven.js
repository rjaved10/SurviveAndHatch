// META {"name":"Soul Raven","rarity":"Secret","egg":"Shadow","anim":"Bird","accent":"#b45cff","bg":"#0a0812","cam":[0,5.0,26],"look":[0,4.2,0]}
// ==== MODEL START
// SOUL RAVEN (SECRET): a REAPER RAVEN. A tall, hunched raven of ragged black feathers wearing a bleached SKULL MASK
// with a long hooked bone beak; its deep eye sockets burn with violet SOUL FIRE under a tattered feather hood. An
// exposed ribcage cages a burning soul heart. Its HUGE TATTERED WINGS are raised like a cloak, the ragged
// primaries burning away into soul flame, each wrist armed with a curved SCYTHE BLADE. Its feet end in long
// scythe-like talons, a ragged flaming tail trails behind, and three soul orbs circle it.
const INK = S(0x1a1626), INK2 = S(0x0f0d17), INK3 = S(0x29223d), VIO = S(0x3d2270), VIO2 = S(0x55309a);
const BONE = S(0xd8cfba), BONE2 = S(0xaea38a), BLADE = S(0x3c3a4c), LEG = S(0x1d1a28);
const DARK = P(0x050408);
const SOUL = G(0xb45cff), SOUL2 = G(0xe6b3ff), SOUL3 = G(0x7a3dff);
// a feather: a flat tapered leaf from base, pointing along dir, its flat face towards upv
const feather = (parent, base, dir, len, wid, mat, upv) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const m = new T.Mesh(blob(wid, 0.06, len / 2, 0), mat);
  const q = loc(parent, base);
  m.position.set(q[0], q[1], q[2]).add(d.clone().multiplyScalar(len / 2));
  const u = upv ? V(upv[0], upv[1], upv[2]).normalize() : V(0, 1, 0);
  const x = new T.Vector3().crossVectors(u, d).normalize();
  const y = new T.Vector3().crossVectors(d, x).normalize();
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, d));
  parent.add(m);
  return m;
};
// a ragged feather: two narrower blades split at the tip (tattered)
const ragged = (parent, base, dir, len, wid, mat, upv) => {
  feather(parent, base, dir, len * 0.75, wid, mat, upv);
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const mid = [base[0] + d.x * len * 0.6, base[1] + d.y * len * 0.6, base[2] + d.z * len * 0.6];
  const u = upv ? V(upv[0], upv[1], upv[2]).normalize() : V(0, 1, 0);
  const side = new T.Vector3().crossVectors(u, d).normalize().multiplyScalar(0.18);
  feather(parent, mid, [d.x + side.x, d.y + side.y, d.z + side.z], len * 0.45, wid * 0.5, mat, upv);
  feather(parent, mid, [d.x - side.x, d.y - side.y, d.z - side.z], len * 0.38, wid * 0.45, mat, upv);
};
// soul fire: a glowing teardrop with a curling tongue
const flame = (parent, p, dir, size) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  put(parent, ball(size * 0.5, 1), SOUL, p);
  spike(parent, p, [d.x, d.y, d.z], size * 1.7, size * 0.45, SOUL, 5);
  spike(parent, [p[0] + d.x * size * 0.6 + size * 0.2, p[1] + d.y * size * 0.6, p[2] + d.z * size * 0.6], [d.x + 0.45, d.y, d.z], size * 1.0, size * 0.22, SOUL2, 4);
};
// a curved blade (scythe / talon): tapering bent segments through a curve
const scythe = (parent, pts, r1, r2, mat, edge) => {
  chain(parent, pts, r1, r2, mat, 4);
  if (edge) for (let i = 0; i < pts.length - 1; i++) limb(parent, pts[i], pts[i + 1], 0.035, 0.02, edge, 3);
};
// ---- BODY: tall, hunched raven body, ragged breast feathers, an exposed ribcage over a burning soul heart
put(root, blob(1.55, 1.95, 1.6, 2), INK, [0, 3.55, 0.25], [-0.3, 0, 0]);
put(root, blob(1.35, 1.1, 1.3, 1), INK3, [0, 4.85, -0.35]); // hunched shoulders / neck
for (let r = 0; r < 4; r++) for (let k = -2; k <= 2; k++) { // ragged breast feathers hanging down
  if (r < 2 && Math.abs(k) < 2) continue; // (the ribcage sits here)
  ragged(root, [k * 0.42, 4.55 - r * 0.6, -1.25 + Math.abs(k) * 0.25 + r * 0.05], [k * 0.12, -1, -0.25], 0.95, 0.24, r % 2 ? INK3 : INK, [0, 0.2, -1]);
}
// the ribcage + soul heart
const HRT = [0, 3.9, -1.25];
put(root, blob(0.75, 0.95, 0.4, 1), INK2, [0, 3.85, -1.05]);
put(root, ball(0.48, 1), SOUL, HRT);
put(root, ball(0.24, 1), SOUL2, [0.08, 3.98, -1.62]);
put(root, box(0.16, 1.6, 0.16), BONE, [0, 3.9, -1.62]); // sternum
for (let k = 0; k < 4; k++) {
  const y = 4.5 - k * 0.38, w = 0.85 - k * 0.07;
  [-1, 1].forEach((sd) => scythe(root, curvePts([[0, y, -1.62], [sd * w * 0.7, y - 0.05, -1.55], [sd * w, y - 0.2, -1.15], [sd * w * 0.95, y - 0.35, -0.7]], 4), 0.09, 0.06, BONE));
}
// hood-mantle: ragged feathers draped over the shoulders + back
for (let r = 0; r < 3; r++) for (let k = -3; k <= 3; k++) {
  const a = k * 0.42;
  ragged(root, [Math.sin(a) * 1.25, 5.4 - r * 0.7, -0.2 + Math.cos(a) * 0.55 + r * 0.25], [Math.sin(a) * 0.45, -1, 0.35 + Math.cos(a) * 0.25], 1.35 - r * 0.1, 0.32, r === 2 ? VIO : (k + r) % 2 ? INK3 : INK, [Math.sin(a), 0.2, Math.cos(a)]);
}
// soul cracks glowing through the back
[[0, 4.6, 1.45], [0.3, 4.0, 1.7], [-0.2, 3.3, 1.8], [0.25, 2.6, 1.6]].forEach((p, i, a) => { if (i) limb(root, a[i - 1], p, 0.07, 0.05, SOUL3, 4); });
// ---- LEGS: shaggy feather pants, bony shins, long scythe talons
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.7, 2.0, 0.4], { type: 'leg', phase: sd });
  put(L, blob(0.6, 0.65, 0.65, 1), INK3, [sd * 0.75, 2.0, 0.4]);
  for (let k = 0; k < 4; k++) ragged(L, [sd * (0.55 + k * 0.12), 1.75, 0.1 + k * 0.22], [sd * 0.2, -1, 0.05], 0.8, 0.2, k % 2 ? VIO : INK3, [0, 0, -1]);
  limb(L, [sd * 0.75, 1.3, 0.35], [sd * 0.8, 0.3, 0.15], 0.2, 0.15, BONE2, 6);
  for (let k = 0; k < 3; k++) put(L, new T.TorusGeometry(0.15, 0.04, 4, 8), INK2, [sd * 0.78, 1.15 - k * 0.25, 0.3 - k * 0.05], [Math.PI / 2, 0, 0]);
  put(L, ball(0.2, 1), BONE2, [sd * 0.8, 0.25, 0.15]);
  [-0.5, 0, 0.5].forEach((a) => { // three long forward scythe talons + one back hook
    const ux = Math.sin(a), uz = -Math.cos(a);
    const b = [sd * 0.8, 0.2, 0.15];
    scythe(L, [b, [b[0] + ux * 0.45, 0.18, b[2] + uz * 0.45], [b[0] + ux * 0.95, 0.22, b[2] + uz * 0.95], [b[0] + ux * 1.3, 0.12, b[2] + uz * 1.25], [b[0] + ux * 1.42, 0.03, b[2] + uz * 1.38]], 0.1, 0.03, BLADE, SOUL3);
  });
  scythe(L, [[sd * 0.8, 0.2, 0.15], [sd * 0.8, 0.18, 0.6], [sd * 0.8, 0.07, 0.85]], 0.08, 0.03, BLADE);
});
// ---- TAIL: long ragged feathers burning into soul fire
const tail = joint('Tail', [0, 2.3, 1.7], { type: 'move', axis: [0, 1, 0], amp: 0.15, speed: 1.3 });
for (let k = -3; k <= 3; k++) {
  const dir = [k * 0.22, -0.45 + Math.abs(k) * 0.04, 1];
  const len = 3.2 - Math.abs(k) * 0.22;
  const base = [k * 0.12, 2.3, 1.65];
  const d = V(...dir).normalize();
  ragged(tail, base, dir, len, 0.3, Math.abs(k) % 2 ? INK : INK3, [0, 1, 0.3]);
  const tip = [base[0] + d.x * len * 0.95, base[1] + d.y * len * 0.95, base[2] + d.z * len * 0.95];
  if (k % 2 === 0) flame(tail, tip, [d.x * 0.5, 1, d.z * 0.5], 0.32);
}
// ---- HEAD: a bleached skull mask with a long hooked bone beak, soul-fire eye sockets, a ragged hood
const head = joint('Head', [0, 5.3, -0.7], { type: 'move', axis: [0, 1, 0], amp: 0.15, speed: 0.9 });
const HC = [0, 6.0, -1.25];
put(head, blob(1.05, 0.95, 1.1, 1), INK, [HC[0], HC[1], HC[2] + 0.3]); // the head under the mask
put(head, blob(0.95, 0.85, 0.75, 1), BONE, [HC[0], HC[1] + 0.05, HC[2] - 0.35]); // skull dome
put(head, box(1.35, 0.32, 0.6), BONE2, [HC[0], HC[1] + 0.32, HC[2] - 0.75], [0.2, 0, 0]); // heavy brow ridge
// eye sockets: deep, slanted, burning with soul fire
const EYE = {};
[-1, 1].forEach((sd) => {
  const E = [sd * 0.42, HC[1] + 0.05, HC[2] - 0.92];
  EYE[sd] = E;
  put(head, box(0.5, 0.36, 0.3), DARK, E, [0, sd * 0.25, sd * -0.35]);
  put(head, box(0.36, 0.14, 0.12), SOUL, [E[0], E[1] - 0.02, E[2] - 0.14], [0, sd * 0.25, sd * -0.35]);
  put(head, box(0.12, 0.08, 0.06), SOUL2, [E[0] - sd * 0.04, E[1] - 0.02, E[2] - 0.2]);
  spike(head, [E[0] + sd * 0.08, E[1] + 0.12, E[2] - 0.1], [sd * 0.3, 1, 0.3], 0.55, 0.12, SOUL, 4); // fire licking out of the socket
  put(head, box(0.55, 0.14, 0.4), BONE2, [sd * 0.45, HC[1] + 0.3, HC[2] - 0.92], [0.1, 0, sd * 0.45]); // angry brow
  put(head, box(0.12, 0.35, 0.5), BONE2, [sd * 0.78, HC[1] - 0.25, HC[2] - 0.6], [0, sd * 0.3, 0]); // cheekbone
});
// the long hooked beak: bone, cracked, with a dark nasal slit and a glowing crack
const bk = curvePts([[0, HC[1] - 0.05, HC[2] - 0.85], [0, HC[1] - 0.12, HC[2] - 1.75], [0, HC[1] - 0.25, HC[2] - 2.6], [0, HC[1] - 0.6, HC[2] - 3.1]], 7);
chain(head, bk, 0.42, 0.06, BONE, 6);
put(head, blob(0.3, 0.12, 0.85, 1), BONE2, [0, HC[1] - 0.5, HC[2] - 1.6], [0.3, 0, 0]); // lower beak, gaping
put(head, box(0.32, 0.08, 0.9), SOUL3, [0, HC[1] - 0.33, HC[2] - 1.5], [0.15, 0, 0]); // soul glow in the gape
[-1, 1].forEach((sd) => put(head, box(0.06, 0.06, 0.32), DARK, [sd * 0.16, HC[1] + 0.05, HC[2] - 1.55]));
limb(head, [0.12, HC[1] + 0.25, HC[2] - 1.2], [0.05, HC[1] + 0.1, HC[2] - 1.9], 0.03, 0.02, SOUL3, 3);
for (let k = -2; k <= 2; k++) spike(head, [k * 0.1, HC[1] - 0.32, HC[2] - 1.05 - Math.abs(k) * 0.05], [0, -1, -0.15], 0.18, 0.04, BONE2, 3); // little teeth
// the ragged hood: long black feathers swept back from the crown + violet edges
for (let r = 0; r < 2; r++) for (let k = -3; k <= 3; k++) {
  const a = k * 0.38;
  ragged(head, [Math.sin(a) * (0.75 + r * 0.15), HC[1] + 0.75 - r * 0.35, HC[2] - 0.2 + r * 0.3 + Math.abs(k) * 0.08], [Math.sin(a) * 0.55, 0.35 - r * 0.35, 1], 1.6 - Math.abs(k) * 0.1, 0.24, r ? VIO : (k % 2 ? INK3 : INK), [Math.sin(a) * 0.5, 1, 0]);
}
flame(head, [0, HC[1] + 0.95, HC[2] - 0.1], [0, 1, 0.5], 0.5); // a soul-fire crest
// ---- HUGE TATTERED WINGS raised like a reaper's cloak, primaries burning to soul flame, scythe at the wrist
const wingTip = {};
[-1, 1].forEach((sd) => {
  const W = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 1.15, 4.9, 0.3], { type: 'wing', sd });
  const gm = new T.Group(); gm.scale.x = sd; W.add(gm);
  const g = new T.Group(); g.rotation.set(0.05, -0.45, 0.42); gm.add(g); // the wing plane, built for +X
  const sh = [0, 0, 0], el = [1.9, 1.2, 0.5], wr = [3.6, 1.5, 1.0];
  chain(g, [sh, el, wr], 0.5, 0.25, INK, 6);
  put(g, ball(0.32, 1), INK3, el);
  // scythe blade sweeping up from the wrist
  scythe(g, curvePts([[wr[0], wr[1], wr[2]], [wr[0] + 0.25, wr[1] + 1.0, wr[2] - 0.3], [wr[0] - 0.2, wr[1] + 1.9, wr[2] - 0.5], [wr[0] - 1.1, wr[1] + 2.3, wr[2] - 0.3]], 6), 0.2, 0.04, BLADE, SOUL);
  // coverts along the arm
  for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) {
    const u = k / 6;
    const p = [wr[0] * u + 0.1, 1.2 * Math.sin(u * Math.PI * 0.8) + 0.25 - r * 0.5, wr[2] * u + 0.2 + r * 0.1];
    ragged(g, p, [0.25, -1, 0.35], 1.0 + r * 0.3, 0.3, r === 0 ? INK3 : r === 1 ? INK : INK2, [0, 0.2, -1]);
  }
  // primaries: a ragged fan from the wrist burning out into soul flames
  for (let k = 0; k < 8; k++) {
    const a = 0.25 - k * 0.27;
    const dir = [Math.cos(a), Math.sin(a), 0.35 + k * 0.08];
    const len = 3.9 - k * 0.22;
    const d = V(...dir).normalize();
    const base = [wr[0] - k * 0.22, wr[1] - k * 0.08, wr[2] + k * 0.06];
    ragged(g, base, dir, len * 0.75, 0.46, k % 2 ? INK : INK2, [0, 0.15, -1]);
    const mid = [base[0] + d.x * len * 0.6, base[1] + d.y * len * 0.6, base[2] + d.z * len * 0.6];
    ragged(g, mid, dir, len * 0.45, 0.4, k % 2 ? VIO : VIO2, [0, 0.15, -1]);
    limb(g, [base[0] + d.x * len * 0.35, base[1] + d.y * len * 0.35, base[2] + d.z * len * 0.35 - 0.07], [base[0] + d.x * len, base[1] + d.y * len, base[2] + d.z * len - 0.07], 0.04, 0.03, SOUL3, 4);
    const tip = [base[0] + d.x * len * 1.03, base[1] + d.y * len * 1.03, base[2] + d.z * len * 1.03];
    if (k % 2 === 0) flame(g, tip, [d.x * 0.5, 0.9, d.z], 0.36);
    if (k === 0) wingTip[sd] = tip;
  }
  // long ragged secondaries hanging from the forearm like a torn cloak
  for (let k = 0; k < 6; k++) {
    const u = (k + 0.5) / 6;
    const base = [wr[0] * u * 0.95, 0.35 + 0.6 * Math.sin(u * Math.PI), wr[2] * u + 0.3];
    ragged(g, base, [0.12, -1, 0.35], 2.6 - k * 0.12, 0.34, k % 2 ? INK : INK2, [0, 0.2, -1]);
    if (k % 2 === 0) flame(g, [base[0] + 0.3, base[1] - 2.4 + k * 0.1, base[2] + 0.85], [0.1, -0.2, 0.5], 0.24);
  }
  g.updateMatrixWorld(true);
});
// world positions of the wing tips (for the soul-flame VFX)
root.updateMatrixWorld(true);
const wingWorld = (sd) => {
  const W = parts.find((p) => p.name === (sd < 0 ? 'WingN' : 'WingP')).g;
  const g = W.children[0].children[0];
  const v = V(...wingTip[sd]).applyMatrix4(g.matrixWorld);
  return [v.x, v.y, v.z];
};
// ---- THREE SOUL ORBS circling it (spin)
const orb = joint('Orb', [0, 4.0, 0.2], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1, spin: 0.9 });
const ORB = [];
for (let k = 0; k < 3; k++) {
  const a = (k / 3) * Math.PI * 2 + 2.2, R = 3.9, y = 3.2 + k * 1.0;
  const p = [Math.cos(a) * R, y, 0.2 + Math.sin(a) * R];
  ORB.push(p);
  put(orb, ball(0.38, 1), SOUL, p);
  put(orb, ball(0.18, 1), SOUL2, [p[0], p[1] + 0.05, p[2]]);
  spike(orb, [p[0], p[1] + 0.25, p[2]], [Math.cos(a + 1.6) * 0.5, 1, Math.sin(a + 1.6) * 0.5], 0.75, 0.2, SOUL, 4);
  [-1, 1].forEach((s2) => put(orb, box(0.1, 0.07, 0.05), DARK, [p[0] + Math.sin(a) * 0.12 * s2, p[1] + 0.06, p[2] - Math.cos(a) * 0.12 * s2])); // a tiny wailing face
}
// ---- VFX: souls streaming off both wings, soul fire in the eye sockets (lit), dark smoke off the body,
// a violet death aura, stars round the orbs
fx('WingN', wingWorld(-1), 'souls', { color: 0xb46bff, color2: 0x5a2aff, rate: 9 });
fx('WingP', wingWorld(1), 'souls', { color: 0xb46bff, color2: 0x5a2aff, rate: 9 });
fx('Head', [0, HC[1] + 0.2, HC[2] - 1.05], 'flame', { color: 0xb45cff, color2: 0xe6b3ff, rate: 14, size: [0.35, 0.05], spread: 20, light: 6 });
fx('body', [0, 2.2, 0.4], 'smoke', { color: 0x2a2236, color2: 0x0c0a12, rate: 5 });
fx('body', [0, 3.6, 0.2], 'aura', { color: 0x8a3aff, color2: 0x1a0a3a, rate: 4, onPart: true });
fx('Orb', ORB[1], 'stars', { color: 0xe6b3ff, color2: 0x8a4dff, rate: 6, light: 4 });
// ---- ITS OWN TRICKS (boss moves)
act('Reaper Rise', 2.6, [
  { p: 'body', k: 'lift', a: 1.8, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.9, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.9, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'wave', f: 2, t0: 0.3, t1: 2.3 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.3, c: 'wave', f: 2, t0: 0.3, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0.2, t1: 2.4 },
  { p: 'Orb', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 2.6 },
]);
act('Soul Scream', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 10, t0: 0.4, t1: 1.9 },
  { p: 'WingN', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'WingP', k: 'rot', ax: [0, 1, 0], a: -0.6, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0, t1: 2.1 },
]);
act('Scythe Slash', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: -0.6, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'bump', t0: 0.8, t1: 1.7 },
  { p: 'WingP', k: 'rot', ax: [0, 1, 0], a: -1.2, c: 'bump', t0: 0.1, t1: 0.9 },
  { p: 'WingN', k: 'rot', ax: [0, 1, 0], a: 1.2, c: 'bump', t0: 0.9, t1: 1.7 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'bump', t0: 0.2, t1: 1.6 },
]);
act('Death Dive', 2.0, [
  { p: 'body', k: 'lift', a: 1.6, c: 'bump', t0: 0, t1: 1.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'bump', t0: 0.5, t1: 1.6 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'WingN', k: 'rot', ax: [0, 1, 0], a: -0.5, c: 'bump', t0: 0.6, t1: 1.6 },
  { p: 'WingP', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'bump', t0: 0.6, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 1.4, t1: 2.0 },
]);
// ==== MODEL END
