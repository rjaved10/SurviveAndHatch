// META {"name":"Soul Raven","rarity":"Secret","egg":"Shadow","anim":"Bird","accent":"#b45cff","bg":"#0a0812","cam":[13,8.5,-19],"look":[0,4.2,0]}
// ==== MODEL START
// SOUL RAVEN v3 (SECRET) - BLOCK BUILT (BLOCK_GUIDE.md): a REAPER RAVEN. A tall hunched raven of ragged black plank
// feathers wearing a bleached block SKULL MASK with a long stepped hooked bone beak; its deep eye sockets burn with
// violet SOUL FIRE under angry bone brows and a tattered feather hood. An exposed bone ribcage cages a burning soul
// heart. Its HUGE TATTERED WINGS are raised like a cloak, the ragged plank primaries burning away into soul-flame
// blocks, each wrist armed with a stepped curved SCYTHE BLADE with a glowing edge. Its feet end in long scythe
// talons, a ragged flaming tail trails behind, soul cracks glow through its back and three soul orbs circle it.
const INK = S(0x1a1626), INK2 = S(0x0f0d17), INK3 = S(0x29223d), VIO = S(0x3d2270), VIO2 = S(0x55309a);
const BONE = S(0xd8cfba), BONE2 = S(0xaea38a), BLADE = S(0x3c3a4c);
const DARK = P(0x050408);
const SOUL = G(0xb45cff), SOUL2 = G(0xe6b3ff), SOUL3 = G(0x7a3dff);
// a block stretched from a to b (links overlap like bricks)
const bar = (parent, a, b, w, h, mat, ext) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, h, d.length() + (ext ?? 0.12)), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
};
// a flat PLANK feather from base along dir, its flat face toward upv
const plank = (parent, base, dir, len, wid, th, mat, upv) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const u = V(upv[0], upv[1], upv[2]).normalize();
  const x = new T.Vector3().crossVectors(u, d).normalize();
  const y = new T.Vector3().crossVectors(d, x).normalize();
  const m = put(parent, box(wid, th, len), mat, [base[0] + d.x * len / 2, base[1] + d.y * len / 2, base[2] + d.z * len / 2]);
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, d));
  return m;
};
// a RAGGED feather: a plank that splits into two narrower tattered tips
const ragged = (parent, base, dir, len, wid, mat, upv) => {
  plank(parent, base, dir, len * 0.72, wid, 0.1, mat, upv);
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const u = V(upv[0], upv[1], upv[2]).normalize();
  const side = new T.Vector3().crossVectors(u, d).normalize();
  const mid = [base[0] + d.x * len * 0.62, base[1] + d.y * len * 0.62, base[2] + d.z * len * 0.62];
  [[1, 0.45], [-1, 0.36]].forEach(([s, l]) => plank(parent, [mid[0] + side.x * s * wid * 0.25, mid[1] + side.y * s * wid * 0.25, mid[2] + side.z * s * wid * 0.25],
    [d.x + side.x * s * 0.15, d.y + side.y * s * 0.15, d.z + side.z * s * 0.15], len * l, wid * 0.42, 0.09, mat, upv));
};
// a block SOUL FLAME: a glowing block, a stepped tongue + a pale inner tongue, along dir
const flame = (parent, p, dir, s) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  put(parent, box(s, s, s), SOUL, p, [0, Math.PI / 4, 0]);
  bar(parent, p, [p[0] + d.x * s * 1.6, p[1] + d.y * s * 1.6, p[2] + d.z * s * 1.6], s * 0.6, s * 0.6, SOUL, 0).rotateZ(Math.PI / 4);
  bar(parent, [p[0] + d.x * s * 1.1 + s * 0.15, p[1] + d.y * s * 1.1, p[2] + d.z * s * 1.1], [p[0] + d.x * s * 2.2 + s * 0.35, p[1] + d.y * s * 2.2, p[2] + d.z * s * 2.2], s * 0.3, s * 0.3, SOUL2, 0).rotateZ(Math.PI / 4);
};
// a stepped curved blade through points (scythe / talon), thinning, with an optional glowing edge
const scythe = (parent, pts, w1, w2, mat, edge) => {
  for (let i = 0; i < pts.length - 1; i++) {
    const w = w1 + (w2 - w1) * (i / (pts.length - 2 || 1));
    bar(parent, pts[i], pts[i + 1], w * 0.6, w * 1.6, mat);
    if (edge) bar(parent, [pts[i][0], pts[i][1] - w * 0.8, pts[i][2]], [pts[i + 1][0], pts[i + 1][1] - w * 0.8, pts[i + 1][2]], 0.06, 0.06, edge, 0.02);
  }
};
// ---- BODY: tall, hunched block body, ragged breast feathers, an exposed ribcage over a burning soul heart
put(root, box(2.5, 3.0, 2.6), INK, [0, 3.55, 0.25], [-0.3, 0, 0]);
put(root, box(2.4, 1.3, 2.2), INK3, [0, 4.9, -0.35], [-0.2, 0, 0]); // hunched shoulders / neck
for (let r = 0; r < 4; r++) for (let k = -2; k <= 2; k++) { // ragged breast feathers hanging down
  if (r < 2 && Math.abs(k) < 2) continue; // (the ribcage sits here)
  ragged(root, [k * 0.42, 4.6 - r * 0.6, -1.3 + Math.abs(k) * 0.12 + r * 0.22], [k * 0.12, -1, -0.25], 1.0, 0.36, r % 2 ? INK3 : INK, [0, 0.2, -1]);
}
// the ribcage + soul heart
put(root, box(1.4, 1.8, 0.4), INK2, [0, 3.9, -1.15], [-0.3, 0, 0]);
put(root, box(0.8, 0.8, 0.8), SOUL, [0, 3.9, -1.3], [0, Math.PI / 4, 0]);
put(root, box(0.24, 0.24, 0.24), SOUL2, [0.3, 3.865, -1.62], [0, Math.PI / 4, 0]); // (peeks out BETWEEN the ribs, beside the sternum - it was stuck through the sternum)
bar(root, [0, 4.7, -1.95], [0, 3.15, -1.5], 0.18, 0.18, BONE); // sternum
for (let k = 0; k < 4; k++) {
  const y = 4.5 - k * 0.38, w = 0.85 - k * 0.07, z0 = -1.89 + k * 0.11;
  [-1, 1].forEach((sd) => {
    bar(root, [0, y, z0], [sd * w, y - 0.15, z0 + 0.2], 0.14, 0.14, BONE);
    bar(root, [sd * w, y - 0.15, z0 + 0.2], [sd * w * 1.05, y - 0.35, z0 + 0.75], 0.12, 0.12, BONE2);
  });
}
// hood-mantle: ragged feathers draped over the shoulders + back
for (let r = 0; r < 3; r++) for (let k = -3; k <= 3; k++) {
  const a = k * 0.42;
  ragged(root, [Math.sin(a) * 1.25, 5.45 - r * 0.7, -0.2 + Math.cos(a) * 0.6 + r * 0.25], [Math.sin(a) * 0.45, -1, 0.35 + Math.cos(a) * 0.25], 1.4 - r * 0.1, 0.42, r === 2 ? VIO : (k + r) % 2 ? INK3 : INK, [Math.sin(a), 0.2, Math.cos(a)]);
}
// soul cracks glowing through the back
[[0, 4.6, 1.55], [0.3, 4.0, 1.75], [-0.2, 3.3, 1.9], [0.25, 2.6, 1.75]].forEach((p, i, a) => { if (i) bar(root, a[i - 1], p, 0.1, 0.1, SOUL3, 0.06); });
// ---- LEGS (rule 8: the thigh block sits 0.15 inside the body, the joint at its top): feather pants, bone shins, scythe talons
[-1, 1].forEach((sd) => {
  const x = sd * 0.7;
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', [x, 2.5, 0.4], { type: 'leg', phase: sd });
  put(L, box(0.9, 1.0, 1.0), INK3, [x, 2.0, 0.4]);
  for (let k = 0; k < 4; k++) ragged(L, [x + sd * (k * 0.1 - 0.1), 1.8, 0.05 + k * 0.25], [sd * 0.2, -1, 0.05], 0.85, 0.26, k % 2 ? VIO : INK3, [0, 0, -1]);
  bar(L, [x, 1.4, 0.35], [x + sd * 0.05, 0.3, 0.15], 0.34, 0.34, BONE2);
  for (let k = 0; k < 3; k++) put(L, box(0.42, 0.08, 0.42), INK2, [x + sd * 0.02, 1.15 - k * 0.25, 0.3 - k * 0.05]);
  put(L, box(0.42, 0.36, 0.42), BONE2, [x + sd * 0.05, 0.25, 0.15]);
  [-0.5, 0, 0.5].forEach((a) => { // three long forward scythe talons + one back hook
    const ux = Math.sin(a), uz = -Math.cos(a), b = [x + sd * 0.05, 0.2, 0.15];
    scythe(L, [b, [b[0] + ux * 0.5, 0.2, b[2] + uz * 0.5], [b[0] + ux * 1.0, 0.22, b[2] + uz * 1.0], [b[0] + ux * 1.38, 0.08, b[2] + uz * 1.32]], 0.18, 0.08, BLADE, SOUL3);
  });
  scythe(L, [[x + sd * 0.05, 0.2, 0.15], [x + sd * 0.05, 0.18, 0.6], [x + sd * 0.05, 0.07, 0.85]], 0.15, 0.08, BLADE);
});
// ---- TAIL: long ragged feathers burning into soul fire
const tail = joint('Tail', [0, 2.3, 1.7], { type: 'move', axis: [0, 1, 0], amp: 0.15, speed: 1.3 });
for (let k = -3; k <= 3; k++) {
  const dir = [k * 0.22, -0.45 + Math.abs(k) * 0.04, 1];
  const len = 3.2 - Math.abs(k) * 0.22;
  const base = [k * 0.14, 2.3 + (Math.abs(k) % 2) * 0.1, 1.65]; // (odd feathers a layer up, shingled: neighbours crossed)
  const d = V(...dir).normalize();
  ragged(tail, base, dir, len, 0.42, Math.abs(k) % 2 ? INK : INK3, [0, 1, 0.3]);
  if (k % 2 === 0) flame(tail, [base[0] + d.x * len * 0.95, base[1] + d.y * len * 0.95, base[2] + d.z * len * 0.95], [d.x * 0.5, 1, d.z * 0.5], 0.32);
}
// ---- HEAD: a bleached block skull mask, a long stepped hooked bone beak, soul-fire eye sockets, a ragged hood
const head = joint('Head', [0, 5.3, -0.7], { type: 'move', axis: [0, 1, 0], amp: 0.15, speed: 0.9 });
const HC = [0, 6.0, -1.25];
put(head, box(1.8, 1.6, 1.7), INK, [0, 6.0, -0.85]); // the head under the mask
put(head, box(1.7, 1.45, 0.7), BONE, [0, 6.05, -1.85]); // skull mask
put(head, box(1.3, 0.3, 0.6), BONE, [0, 6.85, -1.65]); // dome
put(head, box(1.64, 0.3, 0.5), BONE2, [0, 6.5, -2.12]); // heavy brow ridge (1.64: inside the mask's width - it stuck out through both sides)
[-1, 1].forEach((sd) => {
  // eye sockets: deep, slanted, burning with soul fire, a flame licking out
  put(head, box(0.55, 0.38, 0.1), DARK, [sd * 0.45, 6.1, -2.22], [0, 0, -sd * 0.3]);
  put(head, box(0.4, 0.13, 0.08), SOUL, [sd * 0.45, 6.07, -2.27], [0, 0, -sd * 0.3]);
  put(head, box(0.14, 0.08, 0.06), SOUL2, [sd * 0.4, 6.07, -2.31]);
  bar(head, [sd * 0.55, 6.12, -2.34], [sd * 0.78, 6.75, -2.52], 0.14, 0.14, SOUL, 0).rotateZ(Math.PI / 4); // (licks up IN FRONT of the brow - it ran straight up through it)
  put(head, box(0.6, 0.16, 0.4), BONE2, [sd * 0.45, 6.33, -2.2], [0, 0, sd * 0.4]); // angry brow
  put(head, box(0.18, 0.4, 0.6), BONE2, [sd * 0.8, 5.65, -1.93]); // cheekbone (its front was flush with the mask's)
  put(head, box(0.06, 0.06, 0.35), DARK, [sd * 0.16, 5.98, -2.75]); // nasal slit
});
// the long hooked beak: stepped bone blocks, gaping, a soul glow inside, a glowing crack
const bk = [[0, 5.95, -2.1], [0, 5.88, -3.0], [0, 5.75, -3.8], [0, 5.42, -4.3], [0, 5.12, -4.35]];
for (let i = 0; i < bk.length - 1; i++) bar(head, bk[i], bk[i + 1], 0.75 - i * 0.16, 0.6 - i * 0.12, i % 2 ? BONE2 : BONE);
put(head, box(0.5, 0.18, 1.5), BONE2, [0, 5.42, -2.85], [0.3, 0, 0]); // lower beak, gaping
put(head, box(0.42, 0.08, 1.3), SOUL3, [0, 5.55, -2.75], [0.15, 0, 0]); // soul glow in the gape (under the beak now, not cut into it)
bar(head, [0.12, 6.2, -2.4], [0.05, 6.05, -3.1], 0.05, 0.05, SOUL3, 0);
for (let k = -2; k <= 2; k++) put(head, slope(0.08, 0.2, 0.1), BONE2, [k * 0.11, 5.55, -2.4 - Math.abs(k) * 0.05], [-Math.PI / 2, 0, 0]); // little teeth
// the ragged hood: long feathers swept back from the crown, violet edges, a soul-fire crest
for (let r = 0; r < 2; r++) for (let k = -3; k <= 3; k++) {
  const a = k * 0.38;
  // (the lower violet row starts further back, nearer the head's back face: it ran a long way buried in the head)
  ragged(head, [Math.sin(a) * (0.75 + r * 0.15), HC[1] + 0.85 - r * 0.35, HC[2] - 0.2 + r * 0.9 + Math.abs(k) * 0.08], [Math.sin(a) * 0.55, 0.35 - r * 0.35, 1], 1.7 - Math.abs(k) * 0.1 - r * 0.6, 0.36, r ? VIO : (k % 2 ? INK3 : INK), [Math.sin(a) * 0.5, 1, 0]);
}
flame(head, [0, HC[1] + 1.05, HC[2] - 0.1], [0, 1, 0.5], 0.5);
// ---- HUGE TATTERED WINGS raised like a reaper's cloak, primaries burning to soul flame, a scythe at the wrist
const wingTip = {};
[-1, 1].forEach((sd) => {
  const W = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 1.15, 4.9, 0.3], { type: 'wing', sd });
  const gm = new T.Group(); gm.scale.x = sd; W.add(gm);
  const g = new T.Group(); g.rotation.set(0.05, -0.45, 0.42); gm.add(g); // the wing plane, built for +X
  const sh = [0, 0, 0], el = [1.9, 1.2, 0.5], wr = [3.6, 1.5, 1.0];
  bar(g, sh, el, 0.9, 0.8, INK);
  bar(g, el, wr, 0.6, 0.55, INK);
  put(g, box(0.65, 0.65, 0.65), INK3, el);
  // scythe blade sweeping up from the wrist
  scythe(g, [wr, [wr[0] + 0.25, wr[1] + 1.0, wr[2] - 0.3], [wr[0] - 0.2, wr[1] + 1.9, wr[2] - 0.5], [wr[0] - 1.1, wr[1] + 2.3, wr[2] - 0.3]], 0.38, 0.14, BLADE, SOUL);
  // coverts along the arm
  for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) {
    const u = k / 6;
    ragged(g, [wr[0] * u + 0.1, 1.2 * Math.sin(u * Math.PI * 0.8) + 0.25 - r * 0.5, wr[2] * u + 0.2 + r * 0.1], [0.25, -1, 0.35], 1.0 + r * 0.3, 0.42, r === 0 ? INK3 : r === 1 ? INK : INK2, [0, 0.2, -1]);
  }
  // primaries: a ragged fan from the wrist burning out into soul flames, glowing shafts
  for (let k = 0; k < 8; k++) {
    const a = 0.25 - k * 0.27;
    const dir = [Math.cos(a), Math.sin(a), 0.35 + k * 0.08];
    const len = 3.9 - k * 0.22;
    const d = V(...dir).normalize();
    const base = [wr[0] - k * 0.22, wr[1] - k * 0.08, wr[2] + k * 0.06];
    ragged(g, base, dir, len * 0.75, 0.6, k % 2 ? INK : INK2, [0, 0.15, -1]);
    // the violet burning tip: a layer BEHIND its feather (shingled), not in the same plane overlapping its split tips
    const nb = V(0, 0.15, -1).sub(d.clone().multiplyScalar(V(0, 0.15, -1).dot(d))).normalize().multiplyScalar(-0.09);
    ragged(g, [base[0] + d.x * len * 0.6 + nb.x, base[1] + d.y * len * 0.6 + nb.y, base[2] + d.z * len * 0.6 + nb.z], dir, len * 0.45, 0.5, k % 2 ? VIO : VIO2, [0, 0.15, -1]);
    plank(g, [base[0] + d.x * len * 0.3, base[1] + d.y * len * 0.3, base[2] + d.z * len * 0.3 - 0.09], dir, len * 0.68, 0.07, 0.05, SOUL3, [0, 0.15, -1]);
    const tip = [base[0] + d.x * len * 1.03, base[1] + d.y * len * 1.03, base[2] + d.z * len * 1.03];
    if (k % 2 === 0) flame(g, tip, [d.x * 0.5, 0.9, d.z], 0.36);
    if (k === 0) wingTip[sd] = tip;
  }
  // long ragged secondaries hanging from the forearm like a torn cloak
  for (let k = 0; k < 6; k++) {
    const u = (k + 0.5) / 6;
    const base = [wr[0] * u * 0.95, 0.35 + 0.6 * Math.sin(u * Math.PI), wr[2] * u + 0.52]; // (a layer behind the coverts: it was in the middle row's plane)
    ragged(g, base, [0.12, -1, 0.35], 2.6 - k * 0.12, 0.46, k % 2 ? INK : INK2, [0, 0.2, -1]);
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
// ---- THREE SOUL ORBS circling it (spin): a glowing block, a pale core, a flame, a tiny wailing face
const orb = joint('Orb', [0, 4.0, 0.2], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1, spin: 0.9 });
const ORB = [];
for (let k = 0; k < 3; k++) {
  const a = (k / 3) * Math.PI * 2 + 2.2, R = 3.9, y = 3.2 + k * 1.0;
  const p = [Math.cos(a) * R, y, 0.2 + Math.sin(a) * R];
  ORB.push(p);
  put(orb, box(0.66, 0.66, 0.66), SOUL, p, [0, a, 0]);
  put(orb, box(0.32, 0.32, 0.32), SOUL2, [p[0] + Math.cos(a) * 0.27, p[1], p[2] + Math.sin(a) * 0.27], [0, a, 0]);
  bar(orb, [p[0], p[1] + 0.3, p[2]], [p[0] + Math.cos(a + 1.6) * 0.3, p[1] + 0.95, p[2] + Math.sin(a + 1.6) * 0.3], 0.3, 0.3, SOUL, 0).rotateZ(Math.PI / 4);
  [-1, 1].forEach((s2) => put(orb, box(0.1, 0.08, 0.06), DARK, [p[0] - Math.sin(a) * 0.12 * s2 + Math.cos(a) * 0.34, p[1] + 0.08, p[2] + Math.cos(a) * 0.12 * s2 + Math.sin(a) * 0.34], [0, -a, 0]));
}
// ---- VFX: souls streaming off both wings, soul fire in the eye sockets (lit), dark smoke off the body,
// a violet death aura, stars round the orbs
fx('WingN', wingWorld(-1), 'souls', { color: 0xb46bff, color2: 0x5a2aff, rate: 9 });
fx('WingP', wingWorld(1), 'souls', { color: 0xb46bff, color2: 0x5a2aff, rate: 9 });
fx('Head', [0, HC[1] + 0.1, HC[2] - 1.05], 'flame', { color: 0xb45cff, color2: 0xe6b3ff, rate: 14, size: [0.35, 0.05], spread: 20, light: 6 });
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
