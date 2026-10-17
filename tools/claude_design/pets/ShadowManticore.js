// META {"name":"Shadow Manticore","rarity":"Eternal","egg":"Shadow","anim":"Cat","accent":"#ff2bd6","bg":"#0a0610","cam":[0,5.0,27],"look":[0,3.8,0.3]}
// ==== MODEL START
// SHADOW MANTICORE (ETERNAL): the nightmare that hunts other nightmares. A huge, muscle-heavy lion made of living
// shadow, stalking with its head low between raised shoulders, magenta cracks of hellfire glowing through its
// hide. Its MANE IS BLACK FLAME - two rings of dark fire tongues rising and streaming back, magenta cores burning
// inside them. A snarling face: forward-hooked demon horns, four burning magenta eyes (two great cat eyes and
// two small slits above), and jaws gaping on ROWS of fangs over a glowing throat. Huge LEATHERY BAT WINGS rise
// from its shoulders, fingers clawed, membranes veined with magenta. A SEGMENTED SCORPION TAIL of black chitin
// arcs high over its back, each joint glowing, ending in a venom bulb and a hooked stinger that drips light.
// A ring of poisoned quills (the ones it fires from its tail) circles its legs.
const SH = S(0x1c1428), SH2 = S(0x0e0a16), SH3 = S(0x2e2042), SKIN = S(0x3a1446), SKIN2 = S(0x261030);
const CHIT = S(0x130d1a), CHIT2 = S(0x2a1a34), FANG = S(0xe4d8c6), CLAW = S(0x0a0810), DARK = P(0x050307);
const MAG = G(0xff2bd6), MAG2 = G(0xffb8f2), MAG3 = G(0xa01aff);
// ---- local helpers
const add = (a, b, k) => [a[0] + b[0] * (k ?? 1), a[1] + b[1] * (k ?? 1), a[2] + b[2] * (k ?? 1)];
const memb = (parent, tris, mat, th) => { // flat membrane triangles with a little thickness (both faces)
  const arr = [];
  tris.forEach((t) => {
    const p = t.map((q) => V(...loc(parent, q)));
    const n = new T.Vector3().crossVectors(p[1].clone().sub(p[0]), p[2].clone().sub(p[0])).normalize().multiplyScalar(th / 2);
    const f = p.map((q) => q.clone().add(n)), b = p.map((q) => q.clone().sub(n));
    [f[0], f[1], f[2], b[0], b[2], b[1]].forEach((v) => arr.push(v.x, v.y, v.z));
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(arr, 3));
  g.computeVertexNormals();
  const m = new T.Mesh(g, mat);
  parent.add(m);
  return m;
};
// a tongue of black fire: rises and streams back from its base b, pushed outward along out
const flameT = (parent, b, out, L, r, mat) => {
  const p1 = add(b, [out[0] * 0.5 * L, out[1] * 0.5 * L + 0.05 * L, 0.2 * L]);
  const p2 = add(b, [out[0] * 0.78 * L, out[1] * 0.8 * L + 0.18 * L, 0.42 * L]);
  const p3 = add(b, [out[0] * 0.9 * L, out[1] * 0.95 * L + 0.38 * L, 0.62 * L]);
  limb(parent, b, p1, r, r * 0.8, mat, 5);
  put(parent, blob(r * 0.8, r * 0.8, r * 0.8, 0), mat, p1);
  limb(parent, p1, p2, r * 0.8, r * 0.45, mat, 5);
  limb(parent, p2, p3, r * 0.45, 0.02, mat, 4);
  return [p1, p2, p3];
};

// ================= BODY: a heavy shadow lion, shoulders raised, chest deep =================
const BC = [0, 2.65, 0.45];
put(root, blob(1.25, 1.05, 1.9, 2), SH, BC);
put(root, blob(1.35, 1.2, 1.05, 1), SH, [0, 3.0, -0.9]); // raised shoulders
put(root, blob(1.0, 0.95, 0.65, 1), SH3, [0, 2.45, -1.55]); // chest
put(root, blob(0.85, 0.45, 1.4, 1), SH2, [0, 1.85, 0.35]); // tucked belly
// hellfire cracks glowing through the hide (three jagged arcs per flank)
[-1, 1].forEach((sd) => {
  [[-0.6, 0.25], [0.35, 0.2], [1.25, 0.15]].forEach(([z, w], j) => {
    const pts = [[1.0, 3.35, z], [1.2, 2.95, z + w], [1.26, 2.55, z - w * 0.5], [1.15, 2.15, z + w * 0.4]].map((p) => [sd * (p[0] + (j === 0 ? 0.12 : 0)), p[1], p[2]]);
    for (let i = 1; i < pts.length; i++) limb(root, pts[i - 1], pts[i], 0.065, 0.045, i === 1 ? MAG2 : MAG, 4);
  });
  put(root, blob(0.75, 0.4, 0.8, 1), SH2, [sd * 1.05, 3.55, -0.85], [0, 0, -sd * 0.55]); // shoulder blade ridge
});
// spine of black bone spikes, magenta at the roots
for (let k = 0; k < 6; k++) {
  const z = -0.3 + k * 0.42, y = 3.75 - k * 0.07;
  spike(root, [0, y - 0.15, z], [0, 1, 0.55], 0.65 - k * 0.05, 0.16, CLAW, 4);
  put(root, ball(0.08, 0), MAG, [0, y - 0.02, z - 0.02]);
}

// ================= MANE OF BLACK FLAME (its own joint, rides with the head) =================
const HP = [0, 3.1, -1.7];
const HM = { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.2 };
const mane = joint('Mane', HP, HM);
const MC = [0, 3.15, -1.95];
const FL = [SH2, SKIN2, CHIT];
[[1.0, 12, 1.35, 0.32, -2.1], [1.3, 14, 1.95, 0.4, -1.7]].forEach(([R, n, L, r, z], ring) => {
  for (let k = 0; k < n; k++) {
    const a = -2.55 + (k / (n - 1)) * 5.1 + ring * 0.12;
    const out = [Math.sin(a), Math.cos(a), 0];
    const b = [MC[0] + out[0] * R, MC[1] + out[1] * R * 0.95, z];
    const len = L * (1 - Math.abs(a) * 0.12);
    flameT(mane, b, out, len, r, FL[(k + ring) % 3]);
    if ((k + ring) % 2 === 0) { // a magenta core burning inside the black fire
      const cb = add(b, [out[0] * 0.15, out[1] * 0.15, -0.18]);
      flameT(mane, cb, out, len * 0.62, r * 0.45, k % 4 ? MAG3 : MAG);
    }
  }
});
put(mane, blob(1.15, 1.1, 0.75, 1), SH2, [0, 3.2, -1.55]); // the dark ruff the flames grow from
for (let k = 0; k < 3; k++) flameT(mane, [0, 3.95 - k * 0.15, -1.0 + k * 0.45], [0, 0.4, 0], 1.5 - k * 0.2, 0.28, k % 2 ? SKIN2 : SH2); // mane running down the neck

// ================= HEAD: low and forward, snarling, rows of fangs, four burning eyes, demon horns =================
const headJ = joint('Head', HP, HM);
const HS = 1.2, hs = (p) => [HP[0] + (p[0] - HP[0]) * HS, HP[1] + (p[1] - HP[1]) * HS, HP[2] + (p[2] - HP[2]) * HS];
const head = new T.Group(); head.userData.joint = HP; head.scale.setScalar(HS); headJ.add(head); // built at 1x, shown 1.2x
const HC = [0, 3.0, -2.55];
put(head, blob(1.0, 0.85, 0.95, 2), SH, HC);
put(head, blob(0.74, 0.42, 0.64, 1), SH, [0, 2.72, -3.38]); // muzzle
put(head, box(0.9, 0.16, 0.5), SH2, [0, 2.45, -3.55], [0.1, 0, 0]); // snarling upper lip
put(head, blob(0.45, 0.2, 0.5, 1), SH, [0, 3.12, -3.45], [0.35, 0, 0]); // nose bridge
put(head, box(0.32, 0.18, 0.16), DARK, [0, 2.98, -4.0], [0.3, 0, 0]); // nose
[0, 1, 2].forEach((k) => put(head, box(0.5 - k * 0.08, 0.06, 0.08), DARK, [0, 3.2 + k * 0.09, -3.66 + k * 0.12], [0.6, 0, 0])); // snarl wrinkles
put(head, blob(0.58, 0.2, 0.62, 1), SH2, [0, 1.95, -3.2], [-0.45, 0, 0]); // dropped lower jaw
put(head, box(0.78, 0.1, 0.95), MAG, [0, 2.22, -3.25], [-0.25, 0, 0]); // hellfire in the open jaw
put(head, ball(0.32, 1), MAG2, [0, 2.32, -2.75]); // glowing throat
[-1, 1].forEach((sd) => {
  // ROWS OF FANGS: an outer row + an inner row on top, a row below, and two great canines each side
  for (let k = 0; k < 5; k++) {
    const t = k / 4, x = sd * (0.52 - t * 0.28), z = -3.0 - t * 0.85;
    spike(head, [x, 2.38, z], [0, -1, -0.05], 0.26, 0.06, FANG, 4);
    spike(head, [x * 0.68, 2.36, z + 0.12], [0, -1, 0.05], 0.2, 0.05, FANG, 4);
    spike(head, [x * 0.92, 1.95 - t * 0.28, z + 0.08], [0, 1, 0.08], 0.22, 0.055, FANG, 4);
  }
  spike(head, [sd * 0.33, 2.45, -3.82], [-sd * 0.05, -1, -0.12], 0.8, 0.11, FANG, 5); // upper canine
  spike(head, [sd * 0.3, 1.72, -3.62], [-sd * 0.05, 1, -0.2], 0.48, 0.08, FANG, 5); // lower canine
  // eyes: two great burning cat eyes + two smaller slits above them
  styledEye('cat', head, [sd * 0.48, 3.22, -3.35], [sd * 0.45, 0.15, -0.88], 0.25, 0xff2bd6, SH2);
  styledEye('slit', head, [sd * 0.3, 3.6, -3.2], [sd * 0.3, 0.55, -0.8], 0.14, 0xff2bd6, SH2);
  // forward-hooked demon horns
  const hp = curvePts([[sd * 0.5, 3.65, -2.55], [sd * 0.95, 4.4, -2.35], [sd * 1.15, 5.15, -2.5], [sd * 0.95, 5.55, -3.05], [sd * 0.7, 5.45, -3.4]], 8);
  chain(head, hp, 0.24, 0.04, CLAW, 5);
  [2, 4, 6].forEach((i) => put(head, new T.TorusGeometry(0.19 - i * 0.018, 0.035, 3, 8), MAG, hp[i], [Math.PI / 2, 0, 0]));
  // torn ears pinned back
  spike(head, [sd * 0.75, 3.55, -2.2], [sd * 0.6, 0.4, 1], 0.7, 0.26, SH, 4);
  spike(head, [sd * 0.98, 3.68, -1.95], [sd * 0.6, 0.4, 1], 0.32, 0.14, SKIN, 4);
  // cheek spikes + whisker scars of glow
  [[0.05, 0], [-0.25, -0.1]].forEach(([dy, dz]) => spike(head, [sd * 0.9, 2.85 + dy, -2.55 + dz], [sd, -0.2 + dy, 0.5], 0.55, 0.14, SH2, 4));
  limb(head, [sd * 0.62, 2.82, -3.45], [sd * 0.78, 2.7, -2.95], 0.035, 0.03, MAG3, 3);
});

// ================= LEGS: thick shadow limbs, bracers of glow, black hooked claws =================
const paw = (L, at, sd) => {
  put(L, blob(0.5, 0.28, 0.58, 1), SH2, at);
  [-1.5, -0.5, 0.5, 1.5].forEach((k) => {
    const b = add(at, [k * 0.17, 0.02, -0.45]);
    put(L, ball(0.12, 0), SH3, b);
    spike(L, b, [k * 0.12, -0.45, -1], 0.42, 0.075, CLAW, 4);
  });
};
[-1, 1].forEach((sd) => {
  // front
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.85, 2.6, -1.15], { type: 'leg', phase: sd });
  put(F, blob(0.6, 0.85, 0.68, 1), SH, [sd * 0.95, 2.55, -1.15]);
  limb(F, [sd * 0.95, 2.4, -1.15], [sd * 0.98, 1.3, -1.1], 0.5, 0.4, SH, 7);
  limb(F, [sd * 0.98, 1.3, -1.1], [sd * 1.0, 0.42, -1.3], 0.4, 0.36, SH, 7);
  put(F, ball(0.4, 1), SH3, [sd * 0.98, 1.3, -1.1]);
  const br = new T.TorusGeometry(0.41, 0.08, 4, 8); br.rotateX(Math.PI / 2);
  put(F, br, CHIT2, [sd * 0.99, 0.82, -1.2]);
  put(F, box(0.07, 0.24, 0.05), MAG, [sd * 0.99, 0.82, -1.63]);
  spike(F, [sd * 1.35, 0.85, -1.15], [sd, 0.5, 0.35], 0.42, 0.1, CLAW, 4);
  paw(F, [sd * 1.0, 0.28, -1.5], sd);
  // back (big haunch, digitigrade)
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 0.85, 2.55, 1.6], { type: 'leg', phase: -sd });
  put(B, blob(0.65, 0.95, 0.9, 1), SH, [sd * 0.95, 2.45, 1.6]);
  limb(B, [sd * 0.97, 2.1, 1.75], [sd * 0.98, 1.05, 2.15], 0.46, 0.34, SH, 7);
  put(B, ball(0.34, 1), SH3, [sd * 0.98, 1.05, 2.15]);
  limb(B, [sd * 0.98, 1.05, 2.15], [sd * 0.98, 0.4, 1.85], 0.32, 0.3, SH, 7);
  spike(B, [sd * 0.98, 1.1, 2.4], [0, 0.3, 1], 0.4, 0.1, CLAW, 4); // hock spur
  paw(B, [sd * 0.98, 0.28, 1.65], sd);
});

// ================= BAT WINGS: leathery, clawed fingers, magenta veins =================
const WT = {};
[-1, 1].forEach((sd) => {
  const W = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 0.85, 3.85, -0.5], { type: 'wing', sd });
  const g = new T.Group();
  g.position.set(0, 0, 0);
  g.rotation.set(-0.1, sd * 0.4, sd * 0.45); g.scale.setScalar(1.15); // raised + swept back (mirrored per side, no negative scale)
  W.add(g);
  const X = (p) => [sd * p[0], p[1], p[2]];
  const sh = X([0, 0, 0]), el = X([1.5, 0.9, 0.55]), wr = X([2.8, 1.75, 0.85]);
  chain(g, [sh, el, wr], 0.26, 0.15, SH, 6);
  put(g, ball(0.22, 1), SH3, el);
  put(g, ball(0.2, 1), SH3, wr);
  spike(g, wr, X([0.2, 1, -0.6]), 0.6, 0.1, CLAW, 4); // thumb claw
  const tips = [X([3.9, 3.6, 0.95]), X([4.9, 2.3, 1.35]), X([4.7, 0.6, 1.75]), X([3.7, -0.55, 2.0])];
  const body = X([0.15, -0.75, 1.75]);
  tips.forEach((t, i) => {
    const kn = [wr[0] + (t[0] - wr[0]) * 0.5, wr[1] + (t[1] - wr[1]) * 0.5 + 0.12, wr[2] + (t[2] - wr[2]) * 0.5];
    chain(g, [wr, kn, t], 0.12, 0.05, CHIT, 5);
    spike(g, t, [t[0] - wr[0], t[1] - wr[1], t[2] - wr[2]], 0.35, 0.06, CLAW, 4);
    limb(g, add(wr, [0, 0, -0.05]), add(kn, [0, 0, -0.06]), 0.04, 0.035, MAG, 3); // glowing vein along the finger
    limb(g, add(kn, [0, 0, -0.06]), add(t, [0, 0, -0.06], 0.9), 0.035, 0.025, MAG3, 3);
  });
  // membrane panels, scalloped between the finger tips
  const scal = (a, b, k) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; return [m[0] + (wr[0] - m[0]) * k, m[1] + (wr[1] - m[1]) * k, m[2] + (wr[2] - m[2]) * k]; };
  for (let i = 0; i < 3; i++) {
    const m = scal(tips[i], tips[i + 1], 0.3);
    memb(g, [[wr, tips[i], m], [wr, m, tips[i + 1]]], i % 2 ? SKIN2 : SKIN, 0.08);
  }
  const mb = scal(tips[3], body, 0.2);
  memb(g, [[wr, tips[3], el], [el, tips[3], mb], [el, mb, body], [sh, el, body]], SKIN2, 0.08);
  limb(g, el, add(mb, [0, 0, -0.06]), 0.04, 0.03, MAG3, 3);
  g.updateMatrixWorld(true);
  WT[sd] = tips[1];
});

// ================= SCORPION TAIL: segmented black chitin arcing over the back =================
const TB = [0, 3.0, 2.2];
const tail = joint('Tail', TB, { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.3 });
const tp = curvePts([TB, [0, 3.9, 3.15], [0, 5.25, 3.4], [0, 6.4, 2.85], [0, 7.0, 1.85], [0, 6.75, 0.85]], 14);
for (let i = 0; i < tp.length; i++) {
  const r = 0.52 - i * 0.016;
  const nx = tp[Math.min(i + 1, tp.length - 1)], pv = tp[Math.max(i - 1, 0)];
  const d = V(nx[0] - pv[0], nx[1] - pv[1], nx[2] - pv[2]).normalize();
  const seg = put(tail, blob(r, r * 0.92, r * 1.35, 1), i % 2 ? CHIT : CHIT2, tp[i]);
  seg.quaternion.setFromUnitVectors(V(0, 0, 1), d);
  const up = V(0, d.z, -d.y).multiplyScalar(-1); // the outer (top) side of the arc
  const top = add(tp[i], [up.x, up.y, up.z], r * 0.8);
  put(tail, blob(r * 0.75, r * 0.25, r * 0.6, 1), CHIT, top).quaternion.setFromUnitVectors(V(0, 1, 0), up);
  if (i < tp.length - 1 && i % 2 === 0) { // a glowing joint ring between segments
    const mid = [(tp[i][0] + tp[i + 1][0]) / 2, (tp[i][1] + tp[i + 1][1]) / 2, (tp[i][2] + tp[i + 1][2]) / 2];
    put(tail, new T.TorusGeometry(r * 0.93, 0.07, 3, 10), MAG, mid).quaternion.setFromUnitVectors(V(0, 0, 1), d);
  }
  if (i % 3 === 1) [-1, 1].forEach((sd) => spike(tail, add(top, [sd * r * 0.4, 0, 0]), [sd * 0.5, up.y, up.z], 0.38, 0.08, CLAW, 4));
}
// venom bulb + hooked stinger
const TE = tp[tp.length - 1];
const BU = [0, 6.35, 0.25];
put(tail, blob(0.55, 0.5, 0.7, 1), CHIT2, BU, [-0.6, 0, 0]);
[-1, 1].forEach((sd) => limb(tail, [sd * 0.5, 6.6, 0.6], [sd * 0.45, 6.15, -0.05], 0.06, 0.05, MAG3, 4)); // venom glowing through the bulb

const st = curvePts([[0, 6.15, -0.15], [0, 5.9, -0.55], [0, 5.45, -0.75], [0, 5.05, -0.6]], 5);
chain(tail, st, 0.2, 0.03, CLAW, 5);
const ST = st[st.length - 1];
put(tail, ball(0.1, 1), MAG2, ST);
limb(tail, st[1], st[3], 0.05, 0.03, MAG, 3);

// ================= QUILL WARD: poisoned tail-quills circling its legs =================
const QC = [0, 1.4, 0.3];
const quills = joint('Quills', QC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.8 });
const QP = [];
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + 0.3, R = 3.7, y = QC[1] + (k % 2 ? 0.35 : -0.1);
  const p = [Math.cos(a) * R, y, QC[2] + Math.sin(a) * R];
  QP.push(p);
  const tg = [-Math.sin(a), 0.1, Math.cos(a)]; // pointing along the spin
  spike(quills, add(p, tg, -0.55), tg, 1.25, 0.11, CLAW, 4);
  spike(quills, add(p, tg, 0.45), tg, 0.45, 0.07, MAG, 4);
  put(quills, new T.TorusGeometry(0.12, 0.035, 3, 8), MAG3, add(p, tg, -0.3)).quaternion.setFromUnitVectors(V(0, 0, 1), V(...tg).normalize());
}

// ================= VFX (6) =================
fx('Mane', MC, 'flame', { onPart: true, color: 0xff2bd6, color2: 0x3a0a4a, rate: 18, size: [0.55, 0.05], light: 6 });
fx('Tail', ST, 'drip', { color: 0xff2bd6, color2: 0x8a0a7a, rate: 5, light: 5 });
fx('Head', hs([0, 3.35, -3.5]), 'embers', { color: 0xff2bd6, color2: 0xffb8f2, rate: 10, size: [0.16, 0], light: 4 }); // burning eyes
fx('body', [0, 0.4, 0.3], 'smoke', { color: 0x1c1428, color2: 0x050307, rate: 6, size: [0.7, 2.2] }); // shadow pooling under it
fx('body', BC, 'aura', { onPart: true, color: 0xc01aff, color2: 0x12061a, rate: 4 });
fx('Quills', QP[0], 'sparks', { color: 0xff2bd6, color2: 0xffffff, rate: 8, light: 3 });

// ================= ITS OWN TRICKS (boss moves) =================
act('Nightmare Roar', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.1, t1: 2.2 },
  { p: 'Mane', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.1, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 10, t0: 0.5, t1: 1.9 },
  { p: 'Mane', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 10, t0: 0.5, t1: 1.9 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'wave', f: 3, t0: 0, t1: 2.4 },
]);
act('Stinger Strike', 1.8, [
  { p: 'body', k: 'lift', a: -0.25, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.75, c: 'bump', t0: 0.55, t1: 1.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'bump', t0: 0.55, t1: 1.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'Mane', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'WingN', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'WingP', k: 'rot', ax: [0, 1, 0], a: -0.4, c: 'bump', t0: 0.5, t1: 1.3 },
]);
act('Quill Volley', 2.2, [
  { p: 'body', k: 'lift', a: -0.2, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Tail', k: 'rot', ax: [0, 0, 1], a: 0.18, c: 'wave', f: 9, t0: 0.2, t1: 2.0 },
  { p: 'Quills', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Mane', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 3, t0: 0, t1: 2.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.25, c: 'wave', f: 3, t0: 0, t1: 2.2 },
]);
act('Shadow Pounce', 2.0, [
  { p: 'body', k: 'lift', a: -0.3, c: 'hold', t0: 0, t1: 0.7 },
  { p: 'body', k: 'lift', a: 1.8, c: 'bump', t0: 0.65, t1: 1.7 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.65, t1: 1.7 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'wave', f: 2.5, t0: 0.6, t1: 1.8 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'wave', f: 2.5, t0: 0.6, t1: 1.8 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'bump', t0: 0.7, t1: 1.6 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'bump', t0: 0.7, t1: 1.6 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.7, t1: 1.6 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.7, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.7, t1: 1.6 },
  { p: 'Mane', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.7, t1: 1.6 },
]);
// ==== MODEL END
