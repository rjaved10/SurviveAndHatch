// META {"name":"Cake Golem","rarity":"Secret","egg":"Candy","anim":"Titan","accent":"#ff3d5a","bg":"#1a0a08","cam":[0,5.4,25],"look":[0,4.6,0]}
// ==== MODEL START
// CAKE GOLEM (SECRET): a NIGHTMARE CAKE COLOSSUS. A hunched, gorilla-shouldered titan of burnt dark chocolate
// sponge, armoured in slabs of cracked blood-red frosting whose cracks glow with molten jam. Its low, forward-thrust
// cake-tier skull has a split jaw full of jagged sugar-glass teeth around a glowing jam throat, narrow burning jam
// eyes under a heavy chocolate brow, and two huge twisted CANDLE HORNS burning with real fire. Melted candles burn
// along its back hump, sugar-glass shards jut from its shoulders, and its knuckle-walking arms end in enormous
// MOLTEN-CHOCOLATE FISTS split by glowing orange cracks and dripping hot chocolate.
const CH = S(0x3b1d10), CH2 = S(0x26120a), CH3 = S(0x51291a), SP = S(0x5e3220); // burnt chocolate sponge
const FR = S(0x8e1f38), FR2 = S(0x6a1429), FR3 = S(0xb02a48); // blood-red frosting armour
const WAX = S(0xe9d6b8), WAX2 = S(0x7a1428), WICK = S(0x140806); // candle wax (bone + dark red stripes)
const GLASS = P(0xd6f1ff), GLASS2 = P(0xa8d8f0), DARK = P(0x0c0505);
const JAM = G(0xff1f4a), JAM2 = G(0xff5a7a), MOLT = G(0xff7a1a), FIRE = G(0xffb02e), FIRE2 = G(0xfff07a);
// ---- local helpers
const loft = (rings, seg) => { // rings: [y, halfWidth, frontDepth, backDepth, zOffset] -> a faceted hull
  const P = [];
  const rp = rings.map(([y, w, df, db, zo]) => {
    const pts = [];
    for (let k = 0; k < seg; k++) {
      const a = (k / seg) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
      const sq = Math.min(1 / Math.max(Math.abs(c), Math.abs(sn) * 0.92, 0.72), 1.18);
      pts.push([c * w * sq, y, (sn < 0 ? sn * df : sn * db) * sq + zo]);
    }
    return pts;
  });
  for (let r = 0; r < rp.length - 1; r++) for (let k = 0; k < seg; k++) {
    const k2 = (k + 1) % seg, A = rp[r], B = rp[r + 1];
    P.push(...A[k], ...B[k], ...B[k2], ...A[k], ...B[k2], ...A[k2]);
  }
  const cen = (ring) => ring.reduce((s, p) => [s[0] + p[0] / seg, s[1] + p[1] / seg, s[2] + p[2] / seg], [0, 0, 0]);
  const top = rp[rp.length - 1], bot = rp[0], ct = cen(top), cb = cen(bot);
  for (let k = 0; k < seg; k++) { const k2 = (k + 1) % seg; P.push(...top[k], ...ct, ...top[k2], ...bot[k], ...bot[k2], ...cb); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.computeVertexNormals();
  return g;
};
// orient a mesh so its local +Z points along n and local +Y is as close to up as possible
const aim = (m, n, up) => {
  const Z = V(n[0], n[1], n[2]).normalize();
  const U = up ? V(up[0], up[1], up[2]) : V(0, 1, 0);
  const X = new T.Vector3().crossVectors(U, Z).normalize();
  const Y = new T.Vector3().crossVectors(Z, X).normalize();
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Z));
  return m;
};
// a jagged sugar-glass shard (a 4-sided cone, slightly crooked)
const shard = (parent, p, dir, len, rad, mat) => spike(parent, p, dir, len, rad, mat || GLASS, 4);
// a flame: hot core + taller pale tongue
const fire = (parent, p, s) => {
  put(parent, blob(s * 0.55, s * 0.8, s * 0.55, 1), MOLT, [p[0], p[1] + s * 0.4, p[2]]);
  spike(parent, [p[0], p[1] + s * 0.5, p[2]], [0, 1, 0], s * 1.6, s * 0.42, FIRE, 5);
  spike(parent, [p[0], p[1] + s * 0.7, p[2]], [0.15, 1, 0.1], s * 1.0, s * 0.22, FIRE2, 4);
};
// ---- BODY: a hunched colossus torso (huge back hump + shoulders, head slung low in front)
//            y    halfW frontD backD zOff
const hull = [
  [2.5, 1.25, 1.0, 1.05, 0.45],
  [3.2, 1.75, 1.3, 1.35, 0.4],
  [4.0, 1.7, 1.3, 1.45, 0.3],
  [4.9, 2.15, 1.55, 1.75, 0.15],
  [5.8, 2.6, 1.7, 2.0, -0.05],
  [6.6, 2.7, 1.6, 2.1, -0.15],
  [7.3, 2.2, 1.2, 2.0, 0.05],
  [7.85, 1.5, 0.7, 1.6, 0.3],
  [8.15, 0.75, 0.35, 0.95, 0.45],
];
put(root, loft(hull, 14), CH);
// sample the hull: point on its surface at height y, angle a (0 = +X, -PI/2 = front), + outward normal
const hullAt = (y, a, out) => {
  let i = 0;
  while (i < hull.length - 2 && hull[i + 1][0] < y) i++;
  const A = hull[i], B = hull[i + 1], u = Math.min(Math.max((y - A[0]) / (B[0] - A[0]), 0), 1);
  const L = A.map((v, k) => v + (B[k] - v) * u);
  const c = Math.cos(a), sn = Math.sin(a);
  const sq = Math.min(1 / Math.max(Math.abs(c), Math.abs(sn) * 0.92, 0.72), 1.18);
  const d = sn < 0 ? L[2] : L[3];
  const n = V(c / L[1], 0, sn / d).normalize();
  const o = out || 0;
  return { p: [c * L[1] * sq + n.x * o, y, sn * d * sq + L[4] + n.z * o], n: [n.x, 0, n.z] };
};
// sponge layers showing between the armour: glowing jam filling bands
[3.55, 4.75, 6.05].forEach((y, i) => {
  for (let k = 0; k < 28; k++) {
    const a0 = (k / 28) * Math.PI * 2, a1 = ((k + 1) / 28) * Math.PI * 2;
    limb(root, hullAt(y, a0, 0.02).p, hullAt(y, a1, 0.02).p, 0.11, 0.11, i === 1 ? JAM : JAM2, 4);
  }
});
// CRACKED FROSTING ARMOUR: thick slabs over the chest, flanks and hump, each with drips + a glowing crack
let pk = 0;
[[4.15, 10, 0.0], [5.35, 12, 0.13], [6.55, 12, 0.0]].forEach(([y, n, off]) => {
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + off;
    if (y > 6 && Math.abs(a - Math.PI * 1.5) < 0.45) continue; // (keep the head socket clear)
    const s = hullAt(y, a, 0.12);
    const w = (y > 5 ? 1.15 : 0.95) + ((pk * 7) % 3) * 0.08;
    const pl = put(root, box(w, 1.0, 0.26), pk % 3 === 0 ? FR2 : pk % 3 === 1 ? FR : FR3, s.p);
    aim(pl, s.n);
    pl.rotateZ(((pk * 5) % 7 - 3) * 0.06);
    pl.rotateX(y > 6 ? -0.25 : 0.08);
    // frosting drip hanging off the slab's lower edge
    const dp = hullAt(y - 0.6, a + 0.12, 0.2);
    put(root, blob(0.13, 0.3 + (pk % 3) * 0.08, 0.1, 1), pk % 2 ? FR : FR2, dp.p);
    // glowing jagged crack across the slab
    const c0 = hullAt(y + 0.35, a - 0.12, 0.27), c1 = hullAt(y, a + 0.04, 0.29), c2 = hullAt(y - 0.3, a - 0.06, 0.27);
    if (pk % 2 === 0) { limb(root, c0.p, c1.p, 0.05, 0.04, JAM, 4); limb(root, c1.p, c2.p, 0.04, 0.03, JAM, 4); }
    pk++;
  }
});
// THE JAM HEART: a cracked-open cavity in the chest with a glowing core + sugar-glass shards ringing it
const HC = hullAt(5.05, -Math.PI / 2, 0.0).p;
put(root, ball(0.62, 1), JAM, [HC[0], HC[1], HC[2] - 0.05]);
put(root, ball(0.32, 1), FIRE2, [HC[0], HC[1] + 0.05, HC[2] - 0.45]);
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2;
  shard(root, [HC[0] + Math.cos(a) * 0.62, HC[1] + Math.sin(a) * 0.62, HC[2] - 0.15], [Math.cos(a) * 0.6, Math.sin(a) * 0.6, -1], 0.6 + (k % 2) * 0.25, 0.13);
}
put(root, new T.TorusGeometry(0.8, 0.16, 4, 9), CH2, [HC[0], HC[1], HC[2] - 0.12]);
// back hump: a ridge of sugar-glass shards + melted, burning candles
for (let i = 0; i < 6; i++) {
  const y = 7.3 - i * 0.62, s = hullAt(y, Math.PI / 2, 0.05);
  shard(root, s.p, [0, 0.7, 1], 1.1 - i * 0.08, 0.26, i % 2 ? GLASS2 : GLASS);
}
const backCandles = [[-0.85, 7.4, 1.55, 1.5], [0.85, 7.4, 1.55, 1.5], [-1.65, 6.6, 1.85, 1.1], [1.65, 6.6, 1.85, 1.1]];
backCandles.forEach(([x, y, z, h]) => {
  for (let i = 0; i < 3; i++) limb(root, [x, y + (h * i) / 3, z], [x, y + (h * (i + 1)) / 3, z], 0.26, 0.26, i % 2 ? WAX2 : WAX, 6);
  put(root, blob(0.36, 0.15, 0.36, 1), WAX, [x, y + h, z]); // melted lip
  put(root, blob(0.1, 0.35, 0.08, 1), WAX, [x + 0.15, y + h - 0.3, z - 0.12]); // wax run
  fire(root, [x, y + h + 0.05, z], 0.34);
});
// ---- HEAD: a low, forward-thrust cake-tier skull with a split jaw, sugar-glass teeth and CANDLE HORNS
const head = joint('Head', [0, 6.9, -1.7], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 0.7 });
const HX = 0, HY = 6.95, HZ = -2.85; // skull centre
const skull = new T.CylinderGeometry(1.45, 1.55, 1.5, 10); skull.scale(1, 1, 0.9);
put(head, skull, CH3, [HX, HY + 0.15, HZ], [0.12, 0, 0]);
// frosting cap with drips, cracked
const capG = new T.CylinderGeometry(1.55, 1.58, 0.36, 10); capG.scale(1, 1, 0.92);
put(head, capG, FR, [HX, HY + 0.98, HZ - 0.05], [0.12, 0, 0]);
for (let k = 0; k < 10; k++) {
  const a = (k / 10) * Math.PI * 2 + 0.3;
  if (Math.sin(a) < -0.6) continue;
  put(head, blob(0.14, 0.3 + (k % 3) * 0.1, 0.1, 1), k % 2 ? FR2 : FR, [HX + Math.cos(a) * 1.53, HY + 0.55, HZ + Math.sin(a) * 1.4]);
}
limb(head, [HX - 0.7, HY + 1.18, HZ - 0.6], [HX + 0.1, HY + 1.2, HZ + 0.1], 0.05, 0.04, JAM, 4);
limb(head, [HX + 0.1, HY + 1.2, HZ + 0.1], [HX + 0.8, HY + 1.17, HZ - 0.2], 0.04, 0.03, JAM, 4);
// heavy jutting brow + narrow, angry, glowing jam eyes
put(head, box(2.7, 0.48, 0.8), CH2, [HX, HY + 0.45, HZ - 1.3], [0.25, 0, 0]);
[-1, 1].forEach((sd) => {
  put(head, box(1.1, 0.34, 0.6), CH2, [HX + sd * 0.65, HY + 0.36, HZ - 1.45], [0.2, 0, sd * 0.32]); // angled brow
  put(head, box(0.72, 0.32, 0.2), DARK, [HX + sd * 0.65, HY + 0.04, HZ - 1.52], [0, sd * 0.2, sd * 0.25]); // socket
  put(head, box(0.6, 0.14, 0.12), JAM, [HX + sd * 0.65, HY + 0.04, HZ - 1.62], [0, sd * 0.2, sd * 0.25]); // eye slit
  put(head, box(0.16, 0.12, 0.06), FIRE2, [HX + sd * 0.58, HY + 0.04, HZ - 1.7], [0, 0, sd * 0.25]); // hot pupil
});
// upper jaw: a row of jagged sugar-glass teeth hanging down
put(head, box(2.4, 0.4, 0.9), CH3, [HX, HY - 0.45, HZ - 1.2]);
for (let k = 0; k < 8; k++) {
  const x = -0.98 + k * 0.28, big = k === 1 || k === 6;
  shard(head, [HX + x, HY - 0.6, HZ - 1.55 + Math.abs(x) * 0.18], [x * 0.15, -1, -0.15], big ? 0.75 : 0.42 + (k % 2) * 0.12, big ? 0.13 : 0.09);
}
// the lower jaw hangs open: a chocolate slab with upward glass fangs, glowing jam throat behind
put(head, box(2.05, 0.42, 1.5), CH2, [HX, HY - 1.45, HZ - 1.0], [-0.3, 0, 0]);
put(head, box(1.7, 0.1, 1.25), JAM, [HX, HY - 1.2, HZ - 0.95], [-0.3, 0, 0]); // molten tongue / throat glow
put(head, box(1.6, 0.8, 0.2), JAM2, [HX, HY - 0.8, HZ - 0.55]); // back of the throat
for (let k = 0; k < 7; k++) {
  const x = -0.84 + k * 0.28, big = k === 0 || k === 6;
  shard(head, [HX + x, HY - 1.3 - (0.25 - Math.abs(x) * 0.1), HZ - 1.6 + Math.abs(x) * 0.25], [x * 0.2, 1, -0.2], big ? 0.7 : 0.4, big ? 0.12 : 0.08, GLASS2);
}
// cheek plates + jaw spikes
[-1, 1].forEach((sd) => {
  put(head, box(0.32, 1.0, 1.1), FR2, [HX + sd * 1.3, HY - 0.65, HZ - 0.6], [0, sd * 0.25, sd * 0.1]);
  shard(head, [HX + sd * 1.35, HY - 1.3, HZ - 0.7], [sd * 0.8, -0.4, -0.3], 0.55, 0.12);
});
// CANDLE HORNS: huge twisted striped candles sweeping up, out and back, melted at the tip, burning
const hornTip = {};
[-1, 1].forEach((sd) => {
  const hp = curvePts([[HX + sd * 1.0, HY + 0.95, HZ - 0.2], [HX + sd * 2.1, HY + 1.65, HZ - 0.05], [HX + sd * 2.65, HY + 2.9, HZ + 0.4], [HX + sd * 2.45, HY + 4.1, HZ + 0.8]], 8);
  for (let i = 0; i < hp.length - 1; i++) {
    const r0 = 0.46 - i * 0.03, r1 = 0.46 - (i + 1) * 0.03;
    limb(head, hp[i], hp[i + 1], r0, r1, i % 2 ? WAX2 : WAX, 7);
    if (i > 0) put(head, ball(r0 * 1.02, 1), i % 2 ? WAX : WAX2, hp[i]);
  }
  put(head, new T.TorusGeometry(0.55, 0.13, 4, 9), CH2, hp[0], [0, sd * 0.9, 0.6]); // a chocolate horn collar
  const tp = hp[hp.length - 1];
  put(head, blob(0.3, 0.13, 0.3, 1), WAX, [tp[0], tp[1], tp[2]]); // melted lip
  put(head, blob(0.09, 0.42, 0.08, 1), WAX, [tp[0] - sd * 0.22, tp[1] - 0.35, tp[2] - 0.05]); // wax drip
  put(head, blob(0.08, 0.3, 0.08, 1), WAX, [tp[0] + sd * 0.1, tp[1] - 0.3, tp[2] + 0.2]);
  limb(head, [tp[0], tp[1], tp[2]], [tp[0], tp[1] + 0.2, tp[2]], 0.04, 0.03, WICK, 3);
  fire(head, [tp[0], tp[1] + 0.1, tp[2]], 0.42);
  hornTip[sd] = [tp[0], tp[1] + 0.75, tp[2]];
  // small back-swept spike candles behind each horn
  shard(head, [HX + sd * 0.7, HY + 0.95, HZ + 0.5], [sd * 0.4, 0.8, 0.8], 0.7, 0.14, GLASS2);
});
// ---- ARMS: huge knuckle-walking arms, frosting pauldrons with glass shards, MOLTEN-CHOCOLATE FISTS
const fistAt = {};
[-1, 1].forEach((sd) => {
  const sh = [sd * 2.55, 6.35, -0.15];
  const A = joint(sd < 0 ? 'ArmN' : 'ArmP', sh, { type: 'move', axis: [1, 0, 0], amp: 0.1, speed: 0.9, phase: sd * 1.4 });
  put(A, ball(1.05, 1), CH, [sd * 2.75, 6.25, -0.15]);
  // pauldron: stacked cracked frosting slabs + sugar-glass shards
  put(A, blob(1.35, 0.6, 1.3, 1), FR, [sd * 2.95, 6.95, -0.1], [0, 0, sd * -0.3]);
  put(A, blob(1.2, 0.35, 1.15, 1), FR2, [sd * 3.15, 6.5, -0.1], [0, 0, sd * -0.45]);
  limb(A, [sd * 2.4, 7.4, -0.8], [sd * 3.3, 7.2, 0.2], 0.05, 0.04, JAM, 4);
  for (let k = 0; k < 4; k++) shard(A, [sd * (2.75 + k * 0.22), 7.35 - k * 0.15, -0.65 + k * 0.42], [sd * 0.55, 1, 0.1 + k * 0.15], 1.25 - k * 0.15, 0.22, k % 2 ? GLASS2 : GLASS);
  for (let k = 0; k < 4; k++) put(A, blob(0.12, 0.32, 0.09, 1), FR2, [sd * (3.6 + (k % 2) * 0.1), 6.15, -0.75 + k * 0.45]);
  // upper arm + spiked elbow
  limb(A, [sd * 2.95, 5.9, -0.2], [sd * 3.4, 4.25, -0.55], 0.82, 0.7, CH3, 8);
  put(A, ball(0.72, 1), CH2, [sd * 3.42, 4.2, -0.55]);
  shard(A, [sd * 3.55, 4.3, -0.1], [sd * 0.4, 0.1, 1], 0.7, 0.17, GLASS2);
  // forearm: thickens to the fist, frosting bracer with a glowing crack
  limb(A, [sd * 3.42, 4.1, -0.6], [sd * 3.5, 2.35, -1.05], 0.72, 0.92, CH, 8);
  const br = new T.CylinderGeometry(0.98, 0.9, 0.7, 9);
  put(A, br, FR2, [sd * 3.47, 3.2, -0.83], [-0.25, 0, 0]);
  limb(A, [sd * 3.47 - sd * 0.4, 3.4, -1.65], [sd * 3.47 + sd * 0.3, 3.0, -1.68], 0.05, 0.04, JAM, 4);
  // THE MOLTEN FIST: a massive knuckled chocolate fist split by glowing molten cracks
  const F = [sd * 3.5, 1.42, -1.25];
  fistAt[sd] = F;
  put(A, blob(1.15, 0.95, 1.1, 1), CH2, F);
  for (let k = 0; k < 4; k++) put(A, blob(0.34, 0.36, 0.42, 1), CH3, [F[0] + (k - 1.5) * 0.5, F[1] + 0.05, F[2] - 0.92]); // knuckles
  put(A, blob(0.4, 0.5, 0.45, 1), CH3, [F[0] - sd * 0.95, F[1] + 0.1, F[2] - 0.45]); // thumb
  const cr = [[0.0, 0.85, -0.6], [0.35, 0.3, -1.0], [-0.1, -0.2, -1.05], [0.25, -0.75, -0.6]];
  for (let i = 0; i < cr.length - 1; i++) limb(A, [F[0] + cr[i][0], F[1] + cr[i][1], F[2] + cr[i][2]], [F[0] + cr[i + 1][0], F[1] + cr[i + 1][1], F[2] + cr[i + 1][2]], 0.08, 0.07, MOLT, 4);
  [[sd * 1.0, 0.2, 0.1], [sd * 0.75, -0.55, -0.4], [-sd * 0.6, 0.7, -0.2]].forEach(([dx, dy, dz]) => limb(A, [F[0] + dx * 0.95, F[1] + dy, F[2] + dz], [F[0] + dx * 1.08, F[1] + dy - 0.35, F[2] + dz - 0.25], 0.07, 0.05, MOLT, 4));
  put(A, blob(0.16, 0.34, 0.16, 1), MOLT, [F[0] + 0.3, F[1] - 0.95, F[2] - 0.75]); // a hanging molten drop
  for (let k = 0; k < 4; k++) shard(A, [F[0] + (k - 1.5) * 0.5, F[1] + 0.4, F[2] - 1.1], [0, 0.5, -1], 0.45, 0.11, GLASS2); // knuckle spikes
});
// ---- LEGS: short, massive, wide-set; armoured knees; heavy feet with glass claws
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegN' : 'LegP', [sd * 1.15, 3.0, 0.45], { type: 'leg', phase: sd });
  put(L, blob(1.05, 1.0, 1.1, 1), CH, [sd * 1.35, 2.75, 0.45]);
  limb(L, [sd * 1.45, 2.3, 0.4], [sd * 1.75, 1.15, 0.05], 0.85, 0.72, CH3, 8);
  put(L, blob(0.6, 0.55, 0.42, 1), FR, [sd * 1.75, 1.45, -0.6]); // knee plate
  shard(L, [sd * 1.75, 1.5, -0.95], [sd * 0.2, 0.3, -1], 0.5, 0.13);
  limb(L, [sd * 1.75, 1.2, 0.05], [sd * 1.8, 0.55, 0.15], 0.7, 0.75, CH, 8);
  put(L, box(1.55, 0.62, 2.0), CH2, [sd * 1.8, 0.31, -0.15]);
  put(L, box(1.6, 0.2, 2.05), FR2, [sd * 1.8, 0.7, -0.15]); // frosting rim on the foot
  for (let k = -1; k <= 1; k++) shard(L, [sd * 1.8 + k * 0.45, 0.25, -1.1], [0, -0.15, -1], 0.6, 0.15);
  put(L, blob(0.13, 0.28, 0.1, 1), FR, [sd * 2.55, 0.62, -0.2]);
});
// ---- VFX: fire on the candle horns (lit), embers off the back candles, molten chocolate drooling from the
// jaw, smoke curling off the back, sugar-glass glitter round the whole body
fx('Head', hornTip[-1], 'flame', { color: 0xff5a1a, color2: 0xffd34a, rate: 16, size: [0.55, 0.1], light: 6 });
fx('Head', hornTip[1], 'flame', { color: 0xff5a1a, color2: 0xffd34a, rate: 16, size: [0.55, 0.1], light: 6 });
fx('body', [0, 8.6, 1.6], 'embers', { color: 0xff6a1a, color2: 0xffd36b, rate: 14, spread: 50 });
fx('Head', [HX, HY - 1.7, HZ - 1.65], 'drip', { color: 0x6b3418, color2: 0xff7a1a, rate: 5, size: [0.22, 0.12] });
fx('body', [0, 9.0, 1.6], 'smoke', { color: 0x3a2a26, color2: 0x1a1210, rate: 4 });
fx('body', [0, 5.0, 0], 'glitter', { color: 0xd6f1ff, color2: 0xff5a7a, rate: 8, onPart: true });
// ---- ITS OWN TRICKS (boss moves)
act('Molten Ground Pound', 2.4, [
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 2.6, c: 'bump', t0: 0, t1: 1.4 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 2.6, c: 'bump', t0: 0, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'bump', t0: 0, t1: 0.85 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.8, t1: 1.7 },
  { p: 'body', k: 'lift', a: 1.0, c: 'bump', t0: 0.1, t1: 1.05 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 12, t0: 1.15, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0.9, t1: 1.9 },
]);
act('Candle Roar', 2.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.1, c: 'wave', f: 9, t0: 0.5, t1: 2.2 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: -1.1, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: 1.1, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'hold', t0: 0, t1: 2.5 },
]);
act('Colossus Stomp', 2.2, [
  { p: 'LegN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0, t1: 0.75 },
  { p: 'LegP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 1.0, t1: 1.75 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.14, c: 'bump', t0: 0, t1: 0.75 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: -0.14, c: 'bump', t0: 1.0, t1: 1.75 },
  { p: 'body', k: 'lift', a: -0.15, c: 'wave', f: 4, t0: 0.6, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 1, t0: 0, t1: 2.2 },
]);
act('Molten Haymaker', 2.0, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.55, c: 'bump', t0: 0, t1: 1.1 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: -0.45, c: 'bump', t0: 0.9, t1: 1.9 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 1.7, c: 'bump', t0: 0, t1: 1.2 },
  { p: 'ArmP', k: 'rot', ax: [0, 1, 0], a: -1.0, c: 'bump', t0: 0.6, t1: 1.5 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 1.7, c: 'bump', t0: 0.8, t1: 1.95 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0.6, t1: 1.6 },
]);
// ==== MODEL END
