// META {"name":"Void Dragon","rarity":"Secret","egg":"Cosmic","anim":"Dragon","accent":"#7a5cff","bg":"#05041a","cam":[16,10,-19],"look":[0,4.4,0.4]}
// ==== MODEL START
// VOID DRAGON v3 (SECRET) - BLOCK BUILT (BLOCK_GUIDE.md). A starving WYVERN from the space between stars, stalking
// on its hind legs and the knuckles of its folded wings like a giant bat, body tipped up: hips / middle / chest blocks
// in void-black with indigo armour plates and glowing ultraviolet veins, bone belly plates, bone shards down its back.
// A long block neck with bone throat plates carries a narrow skull-like head: a single great GOLDEN VOID EYE in its
// forehead (pinched by armour lids into a glare), three narrow star-white slit eyes down each side, crescent horns
// hooking back with gold inlay, a beak hook and a gaping jaw of bone teeth glowing ultraviolet. Its chest is split by a
// glowing RIFT full of stars, ringed with teeth. Its dark wings are stepped membrane panels between long finger bones,
// scattered with stars, glowing veins on the bones; a whip tail ends in a three-point star blade. SHATTERED VERTEBRAE
// float above its spine, and a tiny BLACK HOLE with a blazing accretion ring of blocks and orbiting debris spins over
// its back.
const VO = S(0x17152c), VO2 = S(0x0c0b1a), VO3 = S(0x221f42), PLATE = S(0x3b2c86), PLATE2 = S(0x2a1f66);
const MEMB = S(0x2e1660), MEMB2 = S(0x1e0f45), BONE = S(0xcfc6ea), CLAW = S(0x0b0a16), DARK = P(0x030208), HOLE = P(0x010103);
const UV = G(0x7a5cff), UV2 = G(0xb46bff), STAR = G(0xe8f4ff), GOLD = G(0xffc35a), GOLD2 = G(0xff8a2a), ICE = G(0x9fe8ff);
// ---- local helpers
const lerp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const add = (a, d, s) => [a[0] + d[0] * s, a[1] + d[1] * s, a[2] + d[2] * s];
const nrm = (d) => { const v = V(d[0], d[1], d[2]).normalize(); return [v.x, v.y, v.z]; };
const seg = (parent, a, b, w, d, mat) => { // a block stretched from a to b
  const dir = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, dir.length() + Math.min(w, d) * 0.5, d), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
  return m;
};
const segY = (parent, a, b, w, h, mat, dy) => { // an upright block from a to b (necks, tails)
  const dx = b[0] - a[0], dyy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dyy, dz);
  const m = put(parent, box(w, h, len + Math.min(w, h) * 0.4), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (dy || 0), (a[2] + b[2]) / 2]);
  m.rotation.order = 'YXZ';
  m.rotation.set(-Math.asin(dyy / len), Math.atan2(dx, dz), 0);
  return m;
};
// the local z axis seg() gives a block from a to b (so slabs can be laid ON its faces)
const zAx = (a, b) => { const z = V(0, 0, 1).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize())); return [z.x, z.y, z.z]; };
// segN = seg with its d side facing nr (a finger bone turned flat to its membrane); onFaces = a thin slab laid on BOTH
// d faces of such a block from a to b, `off` out from its middle (nr omitted = seg()'s own twist)
const segN = (parent, a, b, w, d, mat, nr) => {
  const m = seg(parent, a, b, w, d, mat);
  if (!nr) return m;
  const y = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
  const z = V(...nr).sub(y.clone().multiplyScalar(V(...nr).dot(y))).normalize(), x = y.clone().cross(z);
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
  return m;
};
const onFaces = (parent, a, b, off, w, d, mat, nr) => {
  let z = zAx(a, b);
  if (nr) { const y = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), zz = V(...nr).sub(y.clone().multiplyScalar(V(...nr).dot(y))).normalize(); z = [zz.x, zz.y, zz.z]; }
  [1, -1].forEach((s) => segN(parent, add(a, z, s * off), add(b, z, s * off), w, d, mat, z));
};
// a stepped block shard from p along dir, with an optional glowing vein (laid on both faces of its base block - it
// used to be one fin stuck through both blocks)
const shard = (parent, p, dir, len, w, mat, glow) => {
  const d = nrm(dir);
  seg(parent, p, add(p, d, len * 0.6), w, w * 0.6, mat);
  seg(parent, add(p, d, len * 0.55), add(p, d, len), w * 0.5, w * 0.35, mat);
  if (glow) onFaces(parent, p, add(p, d, len * 0.5), w * 0.3 + 0.012, w * 0.3, 0.04, glow);
};
// a stepped membrane panel: the triangle o-a-b filled with thin stepped blocks (narrow near o, wide near a-b). Each
// step follows the triangle's own two sides and pokes past a side by at most ova / ovb (0.1 = still inside the finger
// bone along that side) - the old two big blocks stuck out through the bones and into the next panel. Steps abut
// (no shared faces to flicker).
const panel = (parent, o, a, b, th, mat, mat2, ova, ovb, umax) => {
  ova = ova ?? 0.1; ovb = ovb ?? 0.1;
  const m = lerp(a, b, 0.5);
  const Y = V(m[0] - o[0], m[1] - o[1], m[2] - o[2]); const L = Y.length(); Y.normalize();
  const X = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  X.sub(Y.clone().multiplyScalar(X.dot(Y))).normalize();
  const Z = new T.Vector3().crossVectors(X, Y).normalize();
  const q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Z));
  const p2 = (p) => { const v = V(p[0] - o[0], p[1] - o[1], p[2] - o[2]); return [v.dot(X), v.dot(Y)]; };
  const [ax, ay] = p2(a), [bx, by] = p2(b);
  const xl = (y) => ax * y / ay, xr = (y) => bx * y / by;
  const U = [0.1, 0.27, 0.43, 0.58, 0.73, 0.86, 0.97].map((u) => u * (umax || 0.97) / 0.97);
  for (let k = 0; k < U.length - 1; k++) {
    const y0 = U[k] * L, y1 = U[k + 1] * L, ym = (y0 + y1) / 2;
    const x0 = Math.max(xl(ym), xl(y0) - ova), x1 = Math.min(xr(ym), xr(y0) + ovb);
    const c = [o[0] + X.x * (x0 + x1) / 2 + Y.x * ym, o[1] + X.y * (x0 + x1) / 2 + Y.y * ym, o[2] + X.z * (x0 + x1) / 2 + Y.z * ym];
    put(parent, box(x1 - x0, y1 - y0, th), ym > 0.56 * L ? mat : (mat2 || mat), c).quaternion.copy(q);
  }
  return Z;
};
// ================= BODY: tipped up, stepping from hips to chest =================
put(root, box(2.0, 1.9, 2.2), VO, [0, 3.5, 1.15]);
put(root, box(2.6, 2.4, 2.2), VO3, [0, 4.0, 0.05]);
put(root, box(2.5, 2.6, 2.0), VO, [0, 4.6, -1.0]);
put(root, box(2.0, 0.3, 3.4), VO2, [0, 5.35, -0.2]); // darker back
[-1, 1].forEach((sd) => {
  [[4.9, -1.0], [4.2, -0.6], [4.4, 0.4], [3.6, 0.6]].forEach(([y, z], k) => put(root, box(0.2, 0.9, 1.0), k % 2 ? PLATE : PLATE2, [sd * (1.3 + k * 0.03), y, z])); // (each a little further out: overlapping plates' faces fought)
  seg(root, [sd * 1.43, 5.3, -1.4], [sd * 1.43, 4.5, -0.8], 0.08, 0.1, UV); // ultraviolet veins
  seg(root, [sd * 1.43, 4.5, -0.8], [sd * 1.43, 3.8, 0.2], 0.08, 0.1, UV);
  seg(root, [sd * 1.08, 3.8, 0.6], [sd * 1.08, 3.0, 1.4], 0.08, 0.1, UV);
});
for (let k = 0; k < 5; k++) put(root, box(1.4, 0.2, 0.55), BONE, [0, 2.5 + k * 0.32, 1.7 - k * 0.65], [0.4, 0, 0]); // belly plates
// THE RIFT: a glowing tear down the chest, full of stars, ringed with teeth
const RF = [0, 4.6, -2.05];
put(root, box(1.3, 2.3, 0.2), VO2, [RF[0], RF[1], RF[2] + 0.08]);
put(root, box(0.7, 1.95, 0.14), UV, [RF[0], RF[1], RF[2] - 0.02]);
put(root, box(0.34, 1.5, 0.1), UV2, [RF[0], RF[1], RF[2] - 0.08]);
put(root, box(0.08, 1.4, 0.08), STAR, [RF[0], RF[1], RF[2] - 0.12]); // (shorter than the violet core it sits on, was through its ends)
[[0.1, 0.35], [-0.12, -0.2], [0.06, -0.55], [-0.06, 0.62]].forEach(([x, y]) => put(root, box(0.14, 0.14, 0.08), STAR, [RF[0] + x, RF[1] + y, RF[2] - 0.15], [0, 0, Math.PI / 4]));
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) put(root, slope(0.14, 0.12, 0.4 - Math.abs(k - 1.5) * 0.05), BONE, [RF[0] + sd * 0.45, RF[1] + 0.75 - k * 0.5, RF[2] - 0.05], [0, -sd * Math.PI / 2, 0]);
});
[[5.6, -1.1, 0.8], [5.5, -0.2, 0.85], [5.45, 0.65, 0.75], [4.5, 1.6, 0.6]].forEach(([y, z, l]) => shard(root, [0, y, z], [0, 1, 0.55], l, 0.34, BONE, UV)); // back shards
// ================= NECK =================
const neck = [[0, 5.3, -1.55], [0, 6.0, -1.95], [0, 6.55, -2.2], [0, 6.95, -2.75]];
for (let i = 0; i < neck.length - 1; i++) {
  const r = 0.78 - 0.12 * i;
  segY(root, neck[i], neck[i + 1], r * 2, r * 2, i % 2 ? VO : VO3);
  const p = neck[i + 1];
  put(root, box(r * 1.3, 0.2, 0.42), BONE, [p[0], p[1] - r * 0.85, p[2] - r * 0.45], [0.8, 0, 0]); // throat plates
  if (i < neck.length - 2) {
    put(root, box(0.22, 0.22, 0.22), UV, [p[0], p[1] + r * 0.95, p[2] + r * 0.2], [Math.PI / 4, 0, Math.PI / 4]);
    shard(root, [p[0], p[1] + r * 0.9, p[2] + r * 0.35], [0, 0.7, 1], 0.6, 0.24, PLATE, null);
  }
}
// ================= HEAD: narrow skull, void eye, six star eyes, crescent horns =================
const head = joint('Head', [0, 6.95, -2.75], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 0.9 });
put(head, box(1.4, 1.2, 1.9), VO, [0, 7.15, -3.45]);
put(head, box(1.2, 0.2, 1.7), VO2, [0, 7.82, -3.4]);
segY(head, [0, 7.05, -4.2], [0, 6.9, -5.2], 0.85, 0.65, VO3); // long snout, stepping down
segY(head, [0, 6.95, -5.0], [0, 6.85, -5.45], 0.55, 0.45, VO3);
put(head, box(0.5, 0.18, 0.8), PLATE, [0, 7.33, -4.85], [-0.12, 0, 0]); // snout ridge plate (stops at the void eye, was run into it)
put(head, slope(0.3, 0.3, 0.45), BONE, [0, 6.75, -5.75], [-Math.PI / 2 - 0.3, 0, 0]); // beak hook
[-1, 1].forEach((sd) => {
  put(head, box(0.16, 0.06, 0.25), DARK, [sd * 0.15, 7.0, -5.45], [0, 0, -sd * 0.5]);
  for (let k = 0; k < 5; k++) put(head, slope(0.08, 0.08, k === 0 ? 0.5 : 0.28), BONE, [sd * (0.36 - k * 0.04), 6.5, -4.1 - k * 0.27], [-Math.PI / 2, 0, 0]);
  // three narrow star-white slit eyes down each side, under armour brows
  [[7.35, -4.05, 0.42], [7.4, -3.55, 0.34], [7.35, -3.05, 0.26]].forEach(([y, z, l]) => {
    put(head, box(0.06, 0.2, l + 0.1), DARK, [sd * 0.71, y, z]);
    put(head, box(0.06, 0.09, l), ICE, [sd * 0.74, y, z], [-sd * 0.25, 0, 0]);
    put(head, box(0.16, 0.12, l + 0.1), PLATE2, [sd * 0.73, y + 0.17, z], [sd * 0.25, 0, 0]); // (out of the skull side, was half inside it)
  });
  // crescent horns hooking back, with a gold inlay
  const hp = [[sd * 0.45, 7.85, -3.1], [sd * 0.7, 8.25, -2.45], [sd * 0.95, 8.3, -1.6], [sd * 0.95, 7.85, -0.85], [sd * 0.7, 7.3, -0.6]];
  for (let i = 0; i < hp.length - 1; i++) seg(head, hp[i], hp[i + 1], 0.42 - i * 0.07, 0.42 - i * 0.07, VO2);
  seg(head, [hp[1][0] - sd * 0.1, hp[1][1], hp[1][2]], [hp[3][0] - sd * 0.15, hp[3][1], hp[3][2]], 0.1, 0.1, GOLD);
  seg(head, [sd * 0.65, 7.0, -3.0], [sd * 1.15, 6.85, -2.1], 0.2, 0.2, BONE); // bone cheek horn
  shard(head, [sd * 0.7, 6.75, -3.2], [sd * 0.8, -0.2, 0.7], 0.65, 0.22, PLATE2, null);
});
// the great GOLDEN VOID EYE in the forehead, pinched into a glare by armour lids
put(head, box(0.7, 0.85, 0.2), DARK, [0, 7.6, -4.33]);
put(head, box(0.5, 0.7, 0.12), GOLD, [0, 7.58, -4.4]);
put(head, box(0.26, 0.5, 0.1), GOLD2, [0, 7.56, -4.44]);
put(head, box(0.08, 0.46, 0.04), HOLE, [0, 7.56, -4.505]); // (a slit ON the iris, was through it)
put(head, box(0.08, 0.08, 0.06), STAR, [0.12, 7.8, -4.5]);
[-1, 1].forEach((sd) => put(head, box(0.18, 0.8, 0.2), PLATE2, [sd * 0.3, 7.65, -4.4], [0, 0, sd * 0.45]));
put(head, box(0.85, 0.16, 0.3), PLATE2, [0, 8.05, -4.35]); // brow bar
for (let k = 0; k < 3; k++) shard(head, [0, 7.9, -3.35 + k * 0.42], [0, 1, 0.6], 0.55 - k * 0.08, 0.24, PLATE, UV); // crest
// ---- JAW
const jaw = joint('Jaw', [0, 6.75, -3.15], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.2 });
segY(jaw, [0, 6.5, -3.4], [0, 6.05, -4.85], 0.7, 0.35, VO3);
put(jaw, box(0.5, 0.12, 1.3), UV, [0, 6.42, -4.1], [-0.33, 0, 0]);
put(jaw, box(0.6, 0.45, 0.6), UV2, [0, 6.68, -3.5]);
put(jaw, box(0.26, 0.26, 0.26), STAR, [0, 6.75, -3.75], [Math.PI / 4, 0, Math.PI / 4]);
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) put(jaw, slope(0.08, 0.08, k === 3 ? 0.36 : 0.24), BONE, [sd * (0.28 - k * 0.04), 6.55 - k * 0.14, -3.85 - k * 0.3], [Math.PI / 2, 0, 0]);
  shard(jaw, [sd * 0.35, 6.3, -3.6], [sd * 0.6, -0.6, 0.4], 0.45, 0.18, PLATE2, null);
});
// ================= HIND LEGS: thick thighs standing proud of the hips (rule 8), knee forward, hock back
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 1.4, 3.85, 1.0], { type: 'leg', phase: sd });
  put(L, box(0.95, 1.6, 1.5), VO3, [sd * 1.4, 3.05, 1.0]); // thigh: outer face 1.875, hips 1.0
  put(L, box(0.2, 1.3, 1.4), PLATE, [sd * 1.95, 3.15, 1.0]);
  seg(L, [sd * 2.07, 3.6, 0.6], [sd * 2.07, 2.7, 1.35], 0.08, 0.1, UV);
  seg(L, [sd * 1.5, 2.5, 0.9], [sd * 1.7, 1.75, 0.35], 0.8, 0.8, VO); // thigh -> knee (forward)
  put(L, box(0.75, 0.75, 0.75), VO3, [sd * 1.7, 1.75, 0.35]);
  shard(L, [sd * 1.75, 1.8, 0.0], [0, 0.3, -1], 0.5, 0.22, BONE, null); // knee spur
  seg(L, [sd * 1.7, 1.75, 0.35], [sd * 1.65, 0.85, 1.4], 0.6, 0.6, VO3); // shin -> ankle (back)
  put(L, box(0.55, 0.55, 0.55), VO, [sd * 1.65, 0.85, 1.4]);
  seg(L, [sd * 1.65, 0.85, 1.4], [sd * 1.6, 0.3, 0.95], 0.5, 0.5, VO);
  put(L, box(1.0, 0.45, 1.1), VO2, [sd * 1.6, 0.23, 0.8]);
  [-1, 0, 1].forEach((c) => {
    seg(L, [sd * 1.6 + c * 0.25, 0.22, 0.6], [sd * 1.6 + c * 0.4, 0.2, 0.05], 0.24, 0.22, VO3);
    put(L, slope(0.16, 0.18, 0.4), CLAW, [sd * 1.6 + c * 0.42, 0.12, -0.25], [0.3, -c * 0.3, 0]);
  });
  put(L, slope(0.14, 0.16, 0.35), CLAW, [sd * 1.6, 0.12, 1.5], [0.3, Math.PI, 0]);
});
// ================= WINGS: folded bat wings walking on the knuckles, stepped membranes, stars =================
const WTIP = {};
[-1, 1].forEach((sd) => {
  const W = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 1.15, 5.0, -0.9], { type: 'wing', sd });
  const Sh = [sd * 1.15, 5.0, -0.9], E = [sd * 2.75, 4.3, -1.65], Wr = [sd * 3.3, 0.85, -2.2];
  const tips = [[sd * 4.4, 7.5, -0.2], [sd * 5.2, 5.9, 1.3], [sd * 4.8, 3.9, 2.5], [sd * 3.6, 2.3, 3.0]];
  const att = [sd * 1.3, 3.3, 1.75]; // where the membrane meets the flank
  put(W, box(0.95, 0.95, 0.95), VO3, Sh);
  seg(W, Sh, E, 0.85, 0.85, VO);
  put(W, box(0.8, 0.8, 0.8), PLATE, E);
  shard(W, E, [sd * 0.3, 1, -0.4], 0.8, 0.3, BONE, UV); // elbow spur
  seg(W, E, Wr, 0.65, 0.65, VO);
  onFaces(W, lerp(E, Wr, 0.15), lerp(E, Wr, 0.75), 0.365, 0.3, 0.12, PLATE2); // forearm plates ON both faces (were one
  onFaces(W, lerp(E, Wr, 0.2), lerp(E, Wr, 0.7), 0.435, 0.08, 0.04, UV); //   fin through the bone, the glow through both)
  put(W, box(0.85, 0.75, 0.85), VO3, Wr);
  [-1, 0, 1].forEach((c) => put(W, slope(0.18, 0.2, 0.55), CLAW, [Wr[0] + c * 0.25, 0.4, Wr[2] - 0.6], [0.5, -c * 0.3, 0]));
  shard(W, [Wr[0] - sd * 0.3, 0.95, Wr[2] - 0.3], [-sd * 0.4, 0.5, -1], 0.65, 0.2, BONE, null); // thumb
  const pts = [...tips, att];
  // each finger bone is turned flat to the membrane on both sides of it, its glow vein laid on the bone's two faces
  // (the vein was a fin stuck through the bone, poking out into the membrane)
  const triN = (a, b) => V(a[0] - Wr[0], a[1] - Wr[1], a[2] - Wr[2]).cross(V(b[0] - Wr[0], b[1] - Wr[1], b[2] - Wr[2])).normalize();
  tips.forEach((t, j) => {
    const nb = (j > 0 ? triN(pts[j - 1], t) : V()).add(triN(t, pts[j + 1])).normalize(), nr = [nb.x, nb.y, nb.z];
    segN(W, Wr, t, 0.28, 0.28, VO2, nr);
    shard(W, t, nrm([t[0] - Wr[0], t[1] - Wr[1], t[2] - Wr[2]]), 0.6, 0.2, CLAW, null);
    onFaces(W, lerp(Wr, t, 0.25), lerp(Wr, t, 0.9), 0.15, 0.08, 0.04, UV, nr);
  });
  for (let i = 0; i < pts.length - 1; i++) {
    const n = panel(W, Wr, pts[i], pts[i + 1], 0.1, i % 2 ? MEMB : MEMB2, i % 2 ? MEMB2 : MEMB, 0.1, i === pts.length - 2 ? 0 : 0.1);
    [0.5, 0.78].forEach((u, k) => { // stars scattered on both faces of the membrane
      const c = lerp(Wr, lerp(pts[i], pts[i + 1], 0.3 + k * 0.4), u);
      [1, -1].forEach((s2) => put(W, box(0.16, 0.16, 0.04), STAR, [c[0] + n.x * 0.07 * s2, c[1] + n.y * 0.07 * s2, c[2] + n.z * 0.07 * s2]).quaternion.setFromUnitVectors(V(0, 0, 1), n));
    });
  }
  panel(W, Wr, Sh, E, 0.1, MEMB2, null, 0, 0.25); // the web from shoulder down to the flank
  panel(W, Wr, att, Sh, 0.1, MEMB, MEMB2, 0, 0, 0.88); // (stops just short of the flank: it ran through the flank plates)
  WTIP[sd] = tips[1];
});
// ================= TAIL: a whip of blocks ending in a three-point star blade =================
const tail = joint('Tail', [0, 3.3, 2.2], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 1.0 });
const tp = [[0, 3.45, 1.8], [0, 2.8, 3.25], [0.2, 1.9, 4.3], [0.9, 1.35, 5.3], [1.9, 1.4, 5.95], [2.7, 1.85, 6.1]];
for (let i = 0; i < tp.length - 1; i++) {
  const r = 0.75 - 0.13 * i;
  segY(tail, tp[i], tp[i + 1], r * 2, r * 1.9, i % 2 ? VO : VO3);
  const m = lerp(tp[i], tp[i + 1], 0.5);
  if (i % 2 === 0) shard(tail, [m[0], m[1] + r * 0.85, m[2]], [0, 1, 0.5], 0.6 - i * 0.05, 0.24, BONE, null);
  else put(tail, box(r * 0.6, r * 0.6, r * 0.6), UV, [m[0], m[1] + r * 0.9, m[2]], [Math.PI / 4, 0, Math.PI / 4]);
}
const TT = tp[tp.length - 1];
put(tail, box(0.5, 0.5, 0.5), PLATE, TT, [Math.PI / 4, Math.PI / 4, 0]);
[[0.6, 1, 0.3], [1, -0.2, 0.2], [0.4, -0.1, 1]].forEach((d, i) => shard(tail, TT, d, 1.1 - i * 0.12, 0.4, VO2, i ? UV : STAR));
// ================= SHATTERED VERTEBRAE floating above the spine =================
const shards = joint('Shards', [0, 6.1, 0.2], { type: 'move', axis: [1, 0, 0], amp: 0.04, speed: 0.7 });
[[6.35, -0.55, 0.95], [6.4, 0.25, 0.85], [6.05, 1.0, 0.7], [5.55, 1.7, 0.55]].forEach(([y, z, l], i) => {
  put(shards, box(0.45 - i * 0.05, 0.45 - i * 0.05, 0.45 - i * 0.05), PLATE, [0, y, z], [Math.PI / 4, Math.PI / 4, 0]);
  shard(shards, [0, y + 0.2, z], [0, 1, 0.45], l, 0.34, BONE, UV);
  [-1, 1].forEach((sd) => shard(shards, [sd * 0.2, y, z], [sd, 0.35, 0.25], l * 0.6, 0.22, PLATE2, null));
  put(shards, box(0.18, 0.18, 0.18), UV2, [0, y - 0.35, z], [Math.PI / 4, 0, Math.PI / 4]);
});
// ================= THE SINGULARITY: a black hole with a blazing accretion ring of blocks + orbiting debris =================
const SG = [0, 8.9, 2.3];
const sing = joint('Singularity', SG, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.4 });
put(sing, box(1.0, 1.0, 1.0), HOLE, SG);
put(sing, box(1.0, 1.0, 1.0), HOLE, SG, [Math.PI / 4, Math.PI / 4, 0]);
const tilt = new T.Euler(0.35, 0, 0.2);
[[1.15, 22, 0.3, GOLD], [0.85, 16, 0.2, STAR], [1.5, 26, 0.16, GOLD2]].forEach(([R, n, s, m]) => {
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    const v = V(Math.cos(a) * R, 0, Math.sin(a) * R).applyEuler(tilt);
    const b = put(sing, box(s * 1.5, s * 0.6, s), m, [SG[0] + v.x, SG[1] + v.y, SG[2] + v.z]);
    b.rotation.order = 'ZXY'; b.rotation.set(0.35, -a + Math.PI / 2, 0.2);
  }
});
for (let k = 0; k < 14; k++) { // the bent light ring round the hole (faces the viewer)
  const a = (k / 14) * Math.PI * 2;
  put(sing, box(0.3, 0.12, 0.12), UV2, [SG[0] + Math.cos(a) * 0.72, SG[1] + Math.sin(a) * 0.72, SG[2] - 0.1], [0, 0, a + Math.PI / 2]);
}
for (let k = 0; k < 5; k++) {
  const a = (k / 5) * Math.PI * 2 + 0.4, R = 2.05 + (k % 2) * 0.25;
  const p = [SG[0] + Math.cos(a) * R, SG[1] + Math.sin(a * 2) * 0.3, SG[2] + Math.sin(a) * R];
  put(sing, box(0.4 + (k % 2) * 0.1, 0.4 + (k % 2) * 0.1, 0.4), k % 2 ? PLATE : VO2, p, [a, a * 0.7, 0]);
  put(sing, box(0.14, 0.14, 0.14), k % 2 ? GOLD : STAR, [p[0], p[1] + 0.35, p[2]], [Math.PI / 4, 0, Math.PI / 4]);
}
// ================= VFX =================
fx('Jaw', [0, 6.4, -4.6], 'flame', { color: 0x7a5cff, color2: 0xe8f4ff, rate: 16, size: [0.5, 0.06], speed: [1.2, 2.2], spread: 15, accel: [0, 0.4, -1.2], light: 6 });
fx('Singularity', SG, 'souls', { color: 0xffc35a, color2: 0x7a5cff, rate: 9, speed: [0.3, 0.7], accel: [0, 0.5, 0], light: 7 });
fx('body', RF, 'stars', { color: 0xe8f4ff, color2: 0xb46bff, rate: 8, light: 5 });
fx('body', [0, 4.0, 0.2], 'aura', { color: 0x5a3aff, color2: 0x0c0830, rate: 4, onPart: true });
fx('WingN', WTIP[-1], 'stars', { color: 0xe8f4ff, color2: 0x7a5cff, rate: 6 });
fx('WingP', WTIP[1], 'stars', { color: 0xe8f4ff, color2: 0x7a5cff, rate: 6 });
// ================= ITS OWN TRICKS =================
act('Void Breath', 2.6, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0.5, t1: 2.5 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 0.8, t0: 0.8, t1: 2.4 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0.4, t1: 2.5 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'hold', t0: 0.4, t1: 2.5 },
  { p: 'Singularity', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.6 },
]);
act('Event Horizon', 2.8, [
  { p: 'body', k: 'lift', a: 1.8, c: 'hold', t0: 0, t1: 2.8 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -1.0, c: 'hold', t0: 0, t1: 2.7 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 1.0, c: 'hold', t0: 0, t1: 2.7 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'wave', f: 1.6, t0: 0.4, t1: 2.5 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.35, c: 'wave', f: 1.6, t0: 0.4, t1: 2.5 },
  { p: 'Singularity', k: 'lift', a: 1.6, c: 'bump', t0: 0, t1: 2.8 },
  { p: 'Singularity', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.8 },
  { p: 'Shards', k: 'lift', a: 0.9, c: 'bump', t0: 0.2, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.3, t1: 2.6 },
]);
act('Wing Eclipse', 2.2, [
  { p: 'WingN', k: 'rot', ax: [0, 1, 0], a: 1.0, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'WingP', k: 'rot', ax: [0, 1, 0], a: -1.0, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.2 },
]);
act('Rift Roar', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0.2, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.09, c: 'wave', f: 9, t0: 0.5, t1: 2.0 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 4, t0: 0, t1: 2.4 },
  { p: 'Shards', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'wave', f: 6, t0: 0.5, t1: 2.0 },
]);
// ==== MODEL END
