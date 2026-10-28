// META {"name":"Leviathan","rarity":"Eternal","egg":"Abyss","anim":"Dragon","accent":"#2affb0","bg":"#040a16","cam":[17,11,-20],"look":[0,4.6,1.2]}
// ==== MODEL START
// LEVIATHAN v3 (ETERNAL) - BLOCK BUILT (BLOCK_GUIDE.md). The drowned god of the deep: a colossal sea serpent of
// upright stepped blocks swimming up out of its own spinning MAELSTROM, its long abyss-navy body arching through the
// water in great humps (a darker back strip, a pale sea-green belly stripe), bound by three ancient gold RUNE RINGS
// with glowing bands, crusted with bone barnacle blocks and lit by rows of glowing sea-green photophores. A webbed
// dorsal SAIL of stepped membrane panels between bone spines (glowing tips) runs its whole length. Its huge armoured
// head (skull, wedge snout steps, armoured ridge + brow plates) rears high and glares down with FOUR glowing deep-sea
// orb eyes under heavy lids, a crown of webbed spine-FRILLS and back-swept block horns with gold bands; its jaws hang
// open on rows of slope needle teeth around a glowing throat, with bony barbels, and a golden ANGLER LURE dangles over
// its snout. Two great webbed pectoral fins spread like wings and the tail ends in a crescent block fluke.
const HIDE = S(0x13243f), HIDE2 = S(0x0b1628), HIDE3 = S(0x1d3a5c), BELLY = S(0x2f5a63), MEM = S(0x16405a), MEM2 = S(0x0f2e44);
const BONE = S(0x8f8a76), BONE2 = S(0x6b6656), GOLD = S(0xb08a2e), TOOTH = S(0xe6e2d2), DARK = P(0x03060a);
const WAT = S(0x1a4a6a), WAT2 = S(0x0f3350);
const GS = G(0x2affb0), GS2 = G(0xc6fff0), GL = G(0xffd36b), GL2 = G(0xfff6d0);
// ---- local helpers
const lerp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const add = (a, b, k) => [a[0] + b[0] * (k ?? 1), a[1] + b[1] * (k ?? 1), a[2] + b[2] * (k ?? 1)];
const nrm = (d) => { const v = V(d[0], d[1], d[2]).normalize(); return [v.x, v.y, v.z]; };
const seg = (parent, a, b, w, d, mat) => { // a block stretched from a to b
  const dir = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, dir.length() + Math.min(w, d) * 0.5, d), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
  return m;
};
const segY = (parent, a, b, w, h, mat, dy) => { // an upright block from a to b (yaw + pitch, no twist)
  const dx = b[0] - a[0], dyy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dyy, dz);
  const m = put(parent, box(w, h, len + Math.min(w, h) * 0.3), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.rotation.order = 'YXZ';
  m.rotation.set(-Math.asin(dyy / len), Math.atan2(dx, dz), 0);
  if (dy) m.translateY(dy);
  return m;
};
// a thin block filling the quad a0-a1 (one edge) to b0-b1 (the other edge)
const quad = (parent, a0, a1, b0, b1, th, mat, wk, hk, off) => { // (wk, hk: width / height factors, off: laid off along its face)
  const A = lerp(a0, a1, 0.5), B = lerp(b0, b1, 0.5);
  const X = V(B[0] - A[0], B[1] - A[1], B[2] - A[2]); const W = X.length(); X.normalize();
  const H0 = V(a1[0] - a0[0], a1[1] - a0[1], a1[2] - a0[2]), H1 = V(b1[0] - b0[0], b1[1] - b0[1], b1[2] - b0[2]);
  const Y = H0.clone().add(H1); const H = Y.length() / 2;
  Y.sub(X.clone().multiplyScalar(Y.dot(X))).normalize();
  const Z = new T.Vector3().crossVectors(X, Y).normalize();
  const Z0 = new T.Vector3().crossVectors(X, Y).normalize();
  const m = put(parent, box(W * (wk || 1.04), H * (hk || 0.9), th), mat, add(lerp(A, B, 0.5), [Z0.x, Z0.y, Z0.z], off || 0));
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Z));
  return m;
};
// a stepped membrane fan triangle o-a-b (narrow near o, wide near a-b); off = how far it is laid off the rays' plane
// along its face (neighbours on opposite faces of the bone rays - they used to sit in the rays' plane, every panel
// cutting through its two rays and the next panel)
// (the inner step is 0.03 thicker: the two steps overlap a little and their faces were in one plane)
const panel = (parent, o, a, b, th, mat, mat2, off) => {
  const m = lerp(a, b, 0.5);
  const Y = V(m[0] - o[0], m[1] - o[1], m[2] - o[2]); const L = Y.length(); Y.normalize();
  const X = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const W = X.length();
  X.sub(Y.clone().multiplyScalar(X.dot(Y))).normalize();
  const Z = new T.Vector3().crossVectors(X, Y).normalize();
  const q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Z));
  [[0.1, 0.58, 0.42], [0.55, 0.97, 0.88]].forEach(([u0, u1, ws], k) => put(parent, box(W * ws, L * (u1 - u0), th + (k ? 0 : 0.03)), k ? mat : (mat2 || mat), add(lerp(o, m, (u0 + u1) / 2), [Z.x, Z.y, Z.z], off || 0)).quaternion.copy(q));
};
const frame = (parent, at, rot) => { // a local frame (the head is built in its own tipped space)
  const g = new T.Group();
  const q = loc(parent, at);
  g.position.set(q[0], q[1], q[2]);
  if (rot) g.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
  parent.add(g);
  return g;
};
// the body's own up + side at a point of a path
const frameAt = (pts, i) => {
  const a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, pts.length - 1)];
  const t = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
  const side = new T.Vector3().crossVectors(t, V(0, 1, 0)).normalize();
  const up = new T.Vector3().crossVectors(side, t).normalize();
  return { t: [t.x, t.y, t.z], side: [side.x, side.y, side.z], up: [up.x, up.y, up.z] };
};
// ================= THE SERPENT BODY: humps of upright stepped blocks =================
const CP = [[0, 7.7, -2.65], [0, 6.1, -1.95], [0.2, 4.1, -1.15], [0.5, 2.35, 0.0], [0.6, 2.45, 1.35], [0.4, 4.2, 2.3],
  [0, 5.25, 3.35], [-0.4, 4.2, 4.45], [-0.7, 2.45, 5.25], [-0.8, 2.35, 6.4], [-0.6, 3.3, 7.2]];
const BP = [];
CP.forEach((p, i) => { BP.push(p); if (i < CP.length - 1) BP.push(lerp(p, CP[i + 1], 0.5)); });
const RB = (i) => 1.2 - 0.72 * (i / (BP.length - 1)); // body half-size along the path
for (let i = 0; i < BP.length - 1; i++) {
  const r = (RB(i) + RB(i + 1)) / 2;
  segY(root, BP[i], BP[i + 1], r * 2, r * 2, i % 2 ? HIDE : HIDE3);
  // pale belly stripe: same outer face as before, but only sunk 0.05 into the body (was shoved deep into it)
  const tb = r * 0.075 + 0.05;
  segY(root, BP[i], BP[i + 1], r * 1.4, tb, BELLY, -(r * 1.075 - tb / 2)); // pale belly stripe
  segY(root, BP[i], BP[i + 1], r * 1.1, r * 0.3, HIDE2, r * 0.92); // darker back strip
}
for (let i = 1; i < BP.length - 1; i++) {
  const { side, up, t } = frameAt(BP, i), r = RB(i);
  // knuckle block, now tipped along the body like the blocks it joins (it only turned, so on the steep humps its
  // corners stuck out through them) and 1.94 not 1.9 (its faces lay in the body blocks' planes)
  const kn = put(root, box(r * 1.94, r * 1.94, r * 1.94), HIDE, BP[i]);
  kn.rotation.order = 'YXZ'; kn.rotation.set(-Math.asin(t[1]), Math.atan2(t[0], t[2]), 0);
  [-1, 1].forEach((sd) => { // photophores
    put(root, box(0.2, 0.2, 0.2), GS, add(add(BP[i], side, sd * (r * 1.0 + 0.04)), up, -r * 0.3), [Math.PI / 4, 0, Math.PI / 4]);
    if (i % 3 === 0) put(root, box(0.14, 0.14, 0.14), GS2, add(add(BP[i], side, sd * (r * 0.98 + 0.04)), up, -r * 0.65));
  });
}
[[3, 1], [4, -1], [11, 1], [12, -1], [16, 1]].forEach(([i, sd]) => { // barnacle crusts
  const { side, up } = frameAt(BP, i), r = RB(i);
  for (let k = 0; k < 4; k++) put(root, box(0.22, 0.2, 0.22), k % 2 ? BONE : BONE2, add(add(BP[i], side, sd * r * (0.75 + k * 0.08)), up, r * (0.75 - k * 0.15)), [0, k, 0]);
});
[3, 9, 15].forEach((i) => { // ancient gold rune rings with glowing bands
  const r = RB(i);
  const { t } = frameAt(BP, i);
  segY(root, add(BP[i], t, -0.22), add(BP[i], t, 0.22), r * 2 + 0.3, r * 2 + 0.3, GOLD);
  segY(root, add(BP[i], t, -0.07), add(BP[i], t, 0.07), r * 2 + 0.42, r * 2 + 0.42, GS);
});
// the webbed DORSAL SAIL: bone spines with glowing tips, stepped membrane panels between
const SP = [];
// (the spines lean less - they followed the body's up all the way, so in the dips between humps neighbouring spines
// leant into each other and crossed in an X; the one in the first dip, a hair from its neighbour, is gone)
for (let i = 2; i < BP.length - 1; i += 2) {
  if (i === 8) continue;
  const { up } = frameAt(BP, i), r = RB(i);
  const len = 1.7 - 0.8 * (i / BP.length) + (i % 4 ? 0 : 0.3);
  const lean = nrm([up[0], up[1] + 2.5, up[2]]);
  const base = add(BP[i], up, r * 0.85), tip = add(add(base, lean, len), [0, 0, 0.35]);
  SP.push([base, tip]);
  seg(root, base, tip, 0.18, 0.18, BONE2);
  seg(root, tip, add(tip, nrm([lean[0], lean[1], lean[2] + 0.4]), 0.35), 0.14, 0.14, GS);
}
for (let k = 0; k < SP.length - 1; k++) {
  // (the sail webbing: 3 stepped strips laid on alternate faces of the spines, the glowing vein laid on the web - one
  // long rectangle in the spines' plane stuck out through both spines and the next panel, the vein crossed them all)
  const A_ = (u) => lerp(SP[k][0], SP[k][1], u), B_ = (u) => lerp(SP[k + 1][0], SP[k + 1][1], u), zs = k % 2 ? 1 : -1;
  for (let j = 0; j < 4; j++) {
    const u0 = 0.14 + j * 0.2, u1 = u0 + 0.2; // (from the back strip's top up: it used to start inside it)
    quad(root, A_(u0), A_(u1), B_(u0), B_(u1), 0.1, k % 2 ? MEM : MEM2, 0.94, 1.0, zs * 0.13);
  }
  quad(root, A_(0.52), A_(0.58), B_(0.52), B_(0.58), 0.08, GS, 0.9, 1.0, zs * 0.21);
}
// ================= TAIL + crescent FLUKE =================
const TJ = BP[BP.length - 1];
const tail = joint('Tail', TJ, { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 1.4 });
const TP = [TJ, [-0.2, 4.3, 7.85], [0.35, 5.0, 8.35], [0.9, 5.4, 8.6]];
for (let i = 0; i < TP.length - 1; i++) {
  const r = 0.48 - i * 0.1;
  segY(tail, TP[i], TP[i + 1], r * 2, r * 2, i % 2 ? HIDE3 : HIDE);
  [-1, 1].forEach((sd) => put(tail, box(0.14, 0.14, 0.14), GS, add(lerp(TP[i], TP[i + 1], 0.5), [sd * (r + 0.04), -0.12, 0])));
}
const TT = TP[TP.length - 1];
put(tail, box(0.55, 0.55, 0.6), HIDE3, TT);
const fl = frame(tail, TT, [0, 0.55, 0]);
[-1, 1].forEach((sd) => { // the fluke: two swept lobes of stepped panels, a bone edge, a glowing rim
  const a = [0, 0, 0], b = [sd * 1.7, 1.15, 0.9], c = [sd * 1.25, 0.05, 1.3], d = [sd * 0.4, -0.2, 0.55];
  panel(fl, a, b, c, 0.12, MEM, MEM2, 0.13); // (laid behind the bone edge, was through it)
  panel(fl, a, c, d, 0.12, MEM2, null, 0.13);
  seg(fl, a, b, 0.22, 0.16, BONE2);
  seg(fl, b, c, 0.1, 0.1, GS);
});
// ================= HEAD: rearing high, tipped forward to glare down =================
const head = joint('Head', [0, 7.85, -2.7], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 0.7 });
put(head, box(2.1, 2.0, 2.1), HIDE, [0, 8.05, -2.85]); // neck top
const HC = [0, 8.75, -3.65];
const hd = frame(head, HC, [0.22, 0, 0]);
hd.scale.setScalar(1.25);
put(hd, box(2.1, 1.7, 2.3), HIDE, [0, 0.1, 0.25]); // skull
put(hd, box(1.4, 0.62, 1.2), HIDE3, [0, 0.12, -0.75]); // long upper snout in steps
put(hd, box(1.1, 0.52, 1.0), HIDE3, [0, 0.12, -1.75]);
put(hd, box(0.85, 0.42, 0.55), HIDE3, [0, 0.1, -2.45]);
put(hd, box(0.9, 0.22, 1.9), HIDE2, [0, 0.5, -1.35]); // armoured snout ridge
put(hd, box(1.8, 0.35, 0.9), HIDE2, [0, 0.98, -0.35], [-0.15, 0, 0]); // brow plate
[-1, 1].forEach((sd) => put(hd, box(0.1, 0.06, 0.3), DARK, [sd * 0.2, 0.33, -2.6], [0, sd * 0.3, 0])); // nostrils
// the open jaw hanging down, a glowing throat
const JH = [0, -0.25, -0.1], JA = -0.6;
const jdir = [0, Math.sin(JA), -Math.cos(JA)], jup = [0, Math.cos(JA), Math.sin(JA)];
const jp = (d, x, u) => [x, JH[1] + jdir[1] * d + jup[1] * (u || 0), JH[2] + jdir[2] * d + jup[2] * (u || 0)];
put(hd, box(1.2, 0.34, 2.3), HIDE3, jp(1.15, 0, -0.08), [JA, 0, 0]);
put(hd, box(0.95, 0.08, 1.9), GS, jp(1.05, 0, 0.12), [JA, 0, 0]);
put(hd, box(1.0, 0.1, 1.9), BELLY, jp(1.1, 0, -0.27), [JA, 0, 0]);
put(hd, box(1.0, 0.75, 0.7), GS, [0, -0.3, -0.35]);
put(hd, box(0.5, 0.4, 0.4), GS2, [0, -0.25, -0.6]);
put(hd, box(0.95, 0.07, 1.8), GS, [0, -0.2, -1.4], [0.06, 0, 0]);
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 7; k++) { // rows of needle teeth
    const z = -0.5 - k * 0.3, big = k === 6 || k === 3;
    put(hd, slope(0.1, 0.1, big ? 0.6 : 0.36), TOOTH, [sd * (0.55 - k * 0.03), -0.25 - (big ? 0.22 : 0.12), z], [-Math.PI / 2, 0, 0]);
    put(hd, slope(0.08, 0.08, k === 5 ? 0.5 : 0.3), TOOTH, add(jp(0.45 + k * 0.27, sd * (0.5 - k * 0.025), 0.17), jup, k === 5 ? 0.2 : 0.12), [JA + Math.PI / 2, 0, 0]);
  }
  // bony barbels hanging off the jaw, glowing tips
  const b0 = jp(1.9, sd * 0.45, -0.15), b1 = add(jp(2.0, sd * 0.6, -0.6), [0, -0.3, 0]), b2 = add(jp(2.1, sd * 0.75, -1.2), [0, -0.6, 0.3]);
  seg(hd, b0, b1, 0.12, 0.12, HIDE3); seg(hd, b1, b2, 0.08, 0.08, HIDE3);
  put(hd, box(0.16, 0.16, 0.16), GS, b2, [Math.PI / 4, 0, Math.PI / 4]);
  // FOUR glowing deep-sea orb eyes under heavy lids (a big pair, a smaller pair behind)
  [[0.42, -0.85, 0.42], [0.2, -0.3, 0.3]].forEach(([y, z, s]) => {
    put(hd, box(0.08, s * 1.1, s * 1.3), DARK, [sd * 1.06, y, z]);
    put(hd, box(0.08, s * 0.85, s * 1.05), GS, [sd * 1.09, y, z]);
    put(hd, box(0.06, s * 0.35, s * 0.35), DARK, [sd * 1.13, y - s * 0.05, z - s * 0.2]);
    put(hd, box(0.05, s * 0.14, s * 0.14), GS2, [sd * 1.15, y + s * 0.15, z - s * 0.3]);
    put(hd, box(0.3, s * 0.5, s * 1.5), HIDE2, [sd * 1.0, y + s * 0.6, z], [0, 0, -sd * 0.35]); // heavy half-lid
  });
  // the crown of webbed spine-frills fanning back
  const fb = [sd * 0.9, 0.35, 0.35];
  const tips = [[sd * 1.7, 1.75, 0.9], [sd * 2.25, 1.15, 1.35], [sd * 2.45, 0.35, 1.7], [sd * 2.2, -0.45, 1.85], [sd * 1.6, -0.95, 1.65]];
  tips.forEach((t, k) => {
    seg(hd, fb, t, 0.18, 0.18, BONE);
    seg(hd, t, add(t, nrm([t[0] - fb[0], t[1] - fb[1], t[2] - fb[2]]), 0.35), 0.12, 0.12, GS);
    if (k < tips.length - 1) panel(hd, fb, t, tips[k + 1], 0.08, k % 2 ? MEM : MEM2, null, k % 2 ? 0.12 : -0.12); // (alternate faces of the spines)
  });
  // back-swept block horns with a gold band
  const hp = [[sd * 0.55, 0.85, 0.2], [sd * 0.75, 1.35, 0.9], [sd * 0.85, 1.7, 1.8], [sd * 0.7, 1.75, 2.6]];
  for (let i = 0; i < hp.length - 1; i++) seg(hd, hp[i], hp[i + 1], 0.44 - i * 0.1, 0.44 - i * 0.1, HIDE2);
  put(hd, box(0.4, 0.14, 0.4), GOLD, hp[2]);
  for (let k = 0; k < 3; k++) seg(hd, [sd * 1.0, -0.15 - k * 0.2, 0.3 + k * 0.25], add([sd * 1.0, -0.15 - k * 0.2, 0.3 + k * 0.25], nrm([sd * 0.8, -0.3, 0.9]), 0.75 - k * 0.15), 0.16, 0.16, BONE); // cheek spines
});
// the golden ANGLER LURE dangling over the snout
const lp = [[0, 0.95, -0.3], [0, 1.85, -0.75], [0, 2.05, -1.75], [0, 1.6, -2.55]];
for (let i = 0; i < lp.length - 1; i++) seg(hd, lp[i], lp[i + 1], 0.18 - i * 0.03, 0.18 - i * 0.03, HIDE3);
const LB = add(lp[lp.length - 1], [0, -0.35, -0.05]);
seg(hd, lp[lp.length - 1], LB, 0.07, 0.07, HIDE3);
put(hd, box(0.55, 0.55, 0.55), GL, LB, [Math.PI / 4, 0, Math.PI / 4]);
put(hd, box(0.28, 0.28, 0.28), GL2, add(LB, [0, -0.05, -0.25]));
[[1, 0, 0], [-1, 0, 0], [0, -1, 0], [0, 0, -1], [0, 0, 1]].forEach((d) => seg(hd, add(LB, d, 0.3), add(LB, d, 0.5), 0.07, 0.07, BONE));
put(hd, box(0.3, 0.5, 0.2), GS, [0, 1.05, -0.8], [0.3, 0, Math.PI / 4]); // a glowing gem on the brow
put(hd, box(0.6, 0.1, 0.14), GOLD, [0, 0.9, -0.82], [-0.2, 0, 0]);
// ================= PECTORAL FINS (spread like wings): bone rays, stepped webbing, glowing rims =================
[-1, 1].forEach((sd) => {
  const W = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 0.95, 5.6, -1.75], { type: 'wing', sd });
  const g = new T.Group(); g.rotation.set(0.15, -0.55 * sd, -0.25 * sd); W.add(g);
  const X = (p) => [p[0] * sd, p[1], p[2]];
  const tips = [[3.1, 1.9, 0], [3.9, 0.6, 0], [3.7, -0.7, 0], [2.9, -1.7, 0], [1.6, -2.1, 0]].map(X);
  const O = [0, 0, 0], R0 = X([0.5, 0.05, 0]);
  seg(g, O, X([0.6, 0.1, 0]), 0.75, 0.6, HIDE);
  tips.forEach((t, k) => {
    seg(g, R0, t, 0.2, 0.2, BONE);
    seg(g, t, add(t, nrm([t[0] - R0[0], t[1] - R0[1], 0]), 0.45), 0.12, 0.12, GS);
    if (k < tips.length - 1) {
      // (webbing laid BEHIND the rays, shingled - every other panel one layer further back - with its glowing rib on
      // its front face: rays, webbing and ribs all used to share one plane and cut through each other)
      const zl = (k % 2) * 0.1;
      panel(g, R0, t, tips[k + 1], 0.1, k % 2 ? MEM : MEM2, null, 0.13 + zl);
      seg(g, add(lerp(R0, t, 0.72), [0, 0, 0.06 + zl]), add(lerp(R0, tips[k + 1], 0.72), [0, 0, 0.06 + zl]), 0.08, 0.1, GS);
    }
  });
  put(g, box(0.8, 0.8, 0.8), HIDE3, R0);
  put(g, box(0.2, 0.75, 0.75), GOLD, X([0.3, 0.03, 0]));
});
// ================= THE MAELSTROM: spinning arcs of water blocks + spray crests =================
const MC = [0, 1.45, 2.4];
const mael = joint('Maelstrom', MC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.3 });
[[4.3, 0.28, WAT, 0], [3.7, 0.16, GS, 1.1], [4.9, 0.18, WAT2, 2.3], [3.1, 0.22, WAT, 3.6], [5.3, 0.12, GS2, 4.4], [4.0, 0.14, GS, 5.3]].forEach(([R, th, mat, a0], k) => {
  const arc = Math.PI * (0.8 + (k % 3) * 0.2), n = Math.round(arc * R / 0.55);
  for (let j = 0; j < n; j++) {
    const a = a0 + (j / n) * arc;
    put(mael, box(0.6, th, th * 1.6), mat, [MC[0] + Math.cos(a) * R, MC[1] + (k % 2) * 0.12, MC[2] + Math.sin(a) * R], [0, -a + Math.PI / 2, 0]);
  }
});
let SPRAY = null;
for (let k = 0; k < 8; k++) { // spray crests riding the current
  const a = (k / 8) * Math.PI * 2, R = 4.3 + (k % 2) * 0.5;
  const p = [MC[0] + Math.cos(a) * R, MC[1] + 0.05, MC[2] + Math.sin(a) * R];
  if (k === 2) SPRAY = p;
  const l = 0.7 + (k % 3) * 0.2;
  seg(mael, p, add(p, nrm([-Math.sin(a) * 0.6, 1, Math.cos(a) * 0.6]), l * 0.6), 0.32, 0.32, k % 2 ? GS : WAT);
  seg(mael, add(p, nrm([-Math.sin(a) * 0.6, 1, Math.cos(a) * 0.6]), l * 0.55), add(p, nrm([-Math.sin(a) * 0.6, 1, Math.cos(a) * 0.6]), l), 0.16, 0.16, k % 2 ? GS2 : GS);
}
// ================= VFX =================
const toW = (o, p) => { root.updateMatrixWorld(true); const v = V(...p).applyMatrix4(o.matrixWorld); return [v.x, v.y, v.z]; };
fx('Head', toW(hd, [0, -0.3, -1.6]), 'bubbles', { color: 0x2affb0, color2: 0xe0fff6, rate: 12, size: [0.22, 0.3], speed: [1.0, 2.0], spread: 25, accel: [0, 1.0, -0.4], light: 6 });
fx('Head', toW(hd, LB), 'stars', { color: 0xffd36b, color2: 0xfff6d0, rate: 8, light: 6 });
fx('body', [0, 3.5, 1.5], 'aura', { onPart: true, color: 0x1affb0, color2: 0x02121a, rate: 4, size: [1.5, 2.4] });
fx('Maelstrom', SPRAY, 'bubbles', { onPart: true, color: 0x8ff6ff, color2: 0xffffff, rate: 12, size: [0.2, 0.28] });
fx('body', [0, 5.9, 3.35], 'drip', { color: 0x8ff6ff, color2: 0x2a8fd0, rate: 6, spread: 40 });
fx('body', [0, 6.6, 3.4], 'souls', { color: 0x2affb0, color2: 0x0a4a5a, rate: 8, size: [0.32, 0], spread: 50, light: 4 });
// ================= ITS OWN TRICKS =================
act('Tidal Rise', 3.0, [
  { p: 'body', k: 'lift', a: 2.0, c: 'hold', t0: 0, t1: 3.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.18, c: 'hold', t0: 0, t1: 3.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0.2, t1: 2.8 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'hold', t0: 0, t1: 2.9 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'hold', t0: 0, t1: 2.9 },
  { p: 'Maelstrom', k: 'rot', ax: [0, 1, 0], a: Math.PI * 8, c: 'ramp', t0: 0, t1: 3.0 },
  { p: 'Maelstrom', k: 'lift', a: -2.0, c: 'hold', t0: 0, t1: 3.0 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 2, t0: 0, t1: 3.0 },
]);
act('Abyss Roar', 2.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.12, c: 'wave', f: 9, t0: 0.4, t1: 2.3 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'wave', f: 3, t0: 0.2, t1: 2.4 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'wave', f: 3, t0: 0.2, t1: 2.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.03, c: 'wave', f: 11, t0: 0.4, t1: 2.3 },
]);
act('Whirlpool', 2.8, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'body', k: 'lift', a: 1.2, c: 'bump', t0: 0, t1: 2.8 },
  { p: 'Maelstrom', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 10, c: 'ramp', t0: 0, t1: 2.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 3, t0: 0, t1: 2.8 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'hold', t0: 0, t1: 2.7 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'hold', t0: 0, t1: 2.7 },
]);
act('Deep Strike', 2.0, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0.6, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'bump', t0: 0.6, t1: 1.5 },
  { p: 'body', k: 'lift', a: -0.3, c: 'bump', t0: 0.6, t1: 1.5 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0.6, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.04, c: 'wave', f: 12, t0: 1.3, t1: 2.0 },
]);
// ==== MODEL END
