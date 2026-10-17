// META {"name":"The Omega","rarity":"Omega","egg":"Shadow","anim":"Dragon","accent":"#ff2a2a","bg":"#0c0709","cam":[0,6.0,30],"look":[0,5.6,0]}
// ==== MODEL START
// THE OMEGA: the world-ender. An apocalyptic dark dragon god standing tall on two digitigrade legs, hunched
// forward like a boss about to charge, head thrust forward and low in a snarl. Black obsidian armour split by
// molten red + white-hot cracks; a sculpted lofted warrior torso (broad V chest, pinched waist, heavy hips);
// clawed arms; SIX narrow glowing slit eyes under angry brow plates; a huge jagged crown of horns; jaws locked
// open on rows of fangs and a burning throat. FOUR enormous tattered wings with glowing veins. A floating
// OMEGA CORE crystal in its chest. A long spiked tail ending in a crescent blade. Behind its head a HALO OF
// FLOATING SWORDS spins; red energy shards orbit it on a tilted ring.
const ARM = S(0x1b1920), ARM2 = S(0x28242f), ARM3 = S(0x0e0d12), MEM = S(0x861020), MEM2 = S(0x4e0912);
const TOOTH = S(0xeee6da), GR = G(0xff2222), GW = G(0xfff1e6), GO = G(0xff5a1a);
// ---- small helpers (local to this pet)
// a frame: a group inside a part at a world point (optionally turned) - build in its own local coordinates
const frame = (parent, at, rot) => {
  const g = new T.Group();
  const q = loc(parent, at);
  g.position.set(q[0], q[1], q[2]);
  if (rot) g.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
  parent.add(g);
  return g;
};
// a zig-zag molten crack through points; every 3rd segment white-hot
const crack = (parent, pts, r, hot) => { for (let i = 0; i < pts.length - 1; i++) limb(parent, pts[i], pts[i + 1], r || 0.05, r || 0.05, hot && i % 3 === 1 ? GW : GR, 4); };
// a double-sided thin triangle (wing membrane)
const tri = (parent, a, b, c, mat, th) => {
  const t = th || 0.05;
  const nrm = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(V(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize().multiplyScalar(t);
  const A = V(...loc(parent, a)), B = V(...loc(parent, b)), C2 = V(...loc(parent, c));
  const P = [];
  const f = (p, q, r, o) => P.push(p.x + o.x, p.y + o.y, p.z + o.z, q.x + o.x, q.y + o.y, q.z + o.z, r.x + o.x, r.y + o.y, r.z + o.z);
  f(A, B, C2, nrm); f(A, C2, B, nrm.clone().negate());
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.computeVertexNormals();
  const m = new T.Mesh(g, mat);
  parent.add(m);
  return m;
};
// a molten diamond inlay (red, white-hot heart) facing along n
const gem = (parent, at, n, r) => {
  const g = frame(parent, at);
  g.quaternion.setFromUnitVectors(V(0, 0, 1), V(n[0], n[1], n[2]).normalize());
  put(g, box(r * 1.5, r * 1.5, 0.16), ARM3, [0, 0, -0.04], [0, 0, Math.PI / 4]);
  put(g, box(r, r, 0.16), GR, [0, 0, 0.02], [0, 0, Math.PI / 4]);
  put(g, box(r * 0.4, r * 0.4, 0.16), GW, [0, 0, 0.05], [0, 0, Math.PI / 4]);
  return g;
};
// the Tri-Wyrm loft: one faceted hull through squarish-octagon cross-sections. rings: [y, halfW, frontD, backD, zOff]
const loft = (rings, seg) => {
  const P = [];
  const ringPts = rings.map(([y, w, df, db, zo]) => {
    const pts = [];
    for (let k = 0; k < seg; k++) {
      const a = (k / seg) * Math.PI * 2;
      const c = Math.cos(a), sn = Math.sin(a);
      const sq = 1 / Math.max(Math.abs(c), Math.abs(sn) * 0.92, 0.72);
      pts.push([c * w * Math.min(sq, 1.18), y, (sn < 0 ? sn * df : sn * db) * Math.min(sq, 1.18) + zo]);
    }
    return pts;
  });
  for (let r = 0; r < ringPts.length - 1; r++) {
    const A = ringPts[r], B = ringPts[r + 1];
    for (let k = 0; k < seg; k++) {
      const k2 = (k + 1) % seg;
      P.push(...A[k], ...B[k], ...B[k2], ...A[k], ...B[k2], ...A[k2]);
    }
  }
  const capTop = ringPts[ringPts.length - 1], capBot = ringPts[0];
  const cen = (cp) => cp.reduce((s, p) => [s[0] + p[0] / seg, s[1] + p[1] / seg, s[2] + p[2] / seg], [0, 0, 0]);
  const cTop = cen(capTop), cBot = cen(capBot);
  for (let k = 0; k < seg; k++) {
    const k2 = (k + 1) % seg;
    P.push(...capTop[k], ...cTop, ...capTop[k2]);
    P.push(...capBot[k], ...capBot[k2], ...cBot);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.computeVertexNormals();
  return g;
};

// ================= BODY: a hunched, armoured warrior torso leaning forward =================
//            y    halfW frontD backD  zOff
const hull = [
  [3.3, 1.15, 0.9, 1.05, 0.65], // under the hips
  [4.0, 1.6, 1.15, 1.35, 0.6], // heavy hips
  [4.8, 1.3, 1.0, 1.15, 0.4], // pinched waist
  [5.6, 1.7, 1.3, 1.3, 0.1], // lower ribs
  [6.4, 2.2, 1.55, 1.45, -0.25], // broad chest
  [7.1, 2.45, 1.45, 1.5, -0.45], // shoulders - widest
  [7.6, 1.8, 1.15, 1.3, -0.65], // collar
  [7.9, 1.2, 0.9, 1.0, -0.85], // neck base
];
put(root, loft(hull, 14), ARM);
// V chest plates meeting at a ridge, each with a molten seam under it
[-1, 1].forEach((sd) => {
  put(root, box(1.7, 1.2, 0.34), ARM2, [sd * 0.9, 6.75, -1.95], [0.22, sd * 0.32, sd * 0.3]);
  put(root, box(1.45, 0.14, 0.12), GR, [sd * 0.9, 6.15, -2.1], [0.22, sd * 0.32, sd * 0.3]);
  crack(root, [[sd * 0.5, 7.15, -2.18], [sd * 0.95, 6.9, -2.18], [sd * 1.2, 7.05, -2.05], [sd * 1.55, 6.7, -1.9]], 0.05, true);
});
// THE OMEGA CORE socket: a black hexagon frame with four prongs, the crystal FLOATS in front of it
const CORE = [0, 5.4, -2.3];
put(root, new T.CylinderGeometry(0.72, 0.8, 0.3, 6), ARM3, [0, 5.4, -1.5], [Math.PI / 2, 0, 0]);
put(root, new T.CylinderGeometry(0.52, 0.52, 0.32, 6), GR, [0, 5.4, -1.56], [Math.PI / 2, 0, 0]);
[[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([a, b]) => spike(root, [a * 0.55, 5.4 + b * 0.55, -1.6], [a * 0.15, b * 0.15, -1], 0.75, 0.12, ARM2, 4));
put(root, new T.OctahedronGeometry(0.42, 0), GR, CORE, [0, 0.4, 0]).scale.set(0.85, 1.55, 0.85);
put(root, new T.OctahedronGeometry(0.22, 0), GW, CORE, [0, 0.4, 0]).scale.set(0.9, 1.6, 0.9);
put(root, new T.TorusGeometry(0.72, 0.045, 4, 18), GO, CORE, [0, 0, 0.3]);
put(root, new T.TorusGeometry(0.95, 0.03, 4, 20), GW, CORE, [0.2, 0, -0.3]);
// abs: two columns of plates tapering into the waist, glowing seams between
for (let i = 1; i < 4; i++) {
  const y = 5.25 - i * 0.48, w = 0.66 - i * 0.05, z = -1.55 + i * 0.12;
  [-1, 1].forEach((sd) => put(root, box(w, 0.38, 0.24), ARM2, [sd * (w / 2 + 0.06), y, z], [-0.15, 0, 0]));
  put(root, box(0.07, 0.42, 0.12), i % 2 ? GR : GW, [0, y, z - 0.08]);
  put(root, box(1.3 - i * 0.1, 0.05, 0.1), GR, [0, y - 0.22, z - 0.06]);
}
// rib bands sweeping round the flanks + molten cracks down the sides
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 3; k++) put(root, box(0.24, 0.26, 1.7), ARM2, [sd * (1.85 - k * 0.12), 6.0 - k * 0.42, 0.0], [0, sd * 0.25, sd * -0.15]);
  crack(root, [[sd * 2.25, 6.9, 0.2], [sd * 2.1, 6.3, 0.55], [sd * 1.85, 5.7, 0.3], [sd * 1.6, 5.1, 0.75], [sd * 1.55, 4.5, 0.5], [sd * 1.75, 3.9, 0.9]], 0.06, true);
  crack(root, [[sd * 1.85, 5.7, 0.3], [sd * 1.75, 5.4, -0.4], [sd * 1.5, 5.0, -0.7]], 0.045);
  crack(root, [[sd * 2.0, 6.6, 1.2], [sd * 1.5, 6.0, 1.45], [sd * 1.2, 5.3, 1.4], [sd * 1.25, 4.7, 1.55]], 0.05, true);
});
// heavy armoured pauldrons with a fan of spikes + glowing trim
[-1, 1].forEach((sd) => {
  put(root, blob(1.05, 0.72, 1.1, 0), ARM2, [sd * 2.35, 7.35, -0.45], [0, 0, sd * -0.35]);
  put(root, box(1.3, 0.2, 1.4), ARM3, [sd * 2.45, 6.85, -0.45], [0, 0, sd * -0.45]);
  put(root, box(1.25, 0.06, 0.08), GR, [sd * 2.42, 6.88, -1.18], [0, 0, sd * -0.45]);
  gem(root, [sd * 2.45, 7.4, -1.35], [sd * 0.35, 0.25, -1], 0.36);
  crack(root, [[sd * 2.0, 8.0, -0.9], [sd * 2.4, 7.85, -0.6], [sd * 2.6, 7.7, -0.1], [sd * 3.0, 7.4, 0.1]], 0.05, true);
  for (let k = 0; k < 4; k++) {
    const len = 1.25 - k * 0.15;
    const b = [sd * (2.5 + k * 0.1), 7.75 - k * 0.12, -0.95 + k * 0.38], d = [sd * 0.75, 1, 0.15 + k * 0.12];
    spike(root, b, d, len, 0.22, k % 2 ? ARM : ARM3, 5);
    const n = Math.hypot(...d), e = [b[0] + d[0] / n * len * 0.8, b[1] + d[1] / n * len * 0.8, b[2] + d[2] / n * len * 0.8];
    spike(root, e, d, len * 0.3, 0.07, GR, 4);
  }
});
// the collar: a ring of jagged upturned plates round the neck
for (let k = 0; k < 10; k++) {
  const a = (k / 10) * Math.PI * 2;
  const x = Math.cos(a) * 1.3, z = Math.sin(a) * 1.0 - 0.8;
  const pl = put(root, box(0.6, k % 2 ? 0.7 : 0.5, 0.16), k % 2 ? ARM3 : ARM2, [x, 7.9, z]);
  pl.lookAt(x * 3, 7.7, (z + 0.8) * 3 - 0.8);
  pl.rotateX(-0.5);
}
// back: dorsal plates + spikes down the lower spine (the halo floats above them), glowing joins
for (let i = 0; i < 6; i++) {
  const y = 6.3 - i * 0.62, z = 1.3 + (i > 2 ? 0.15 : 0) - (i < 1 ? 0.05 : 0);
  put(root, box(1.15 - i * 0.07, 0.48, 0.26), ARM2, [0, y, z], [-0.35, 0, 0]);
  spike(root, [0, y + 0.1, z + 0.15], [0, 0.4, 1], 1.0 - i * 0.08, 0.24, i % 2 ? ARM : ARM3, 5);
  put(root, box(0.1, 0.07, 0.32), GR, [0, y - 0.3, z + 0.05]);
}
// a belt of heavy hip plates with a glowing buckle
[-1, 1].forEach((sd) => {
  put(root, box(1.05, 0.75, 0.3), ARM2, [sd * 0.78, 3.75, -0.62], [0.12, sd * 0.4, 0]);
  crack(root, [[sd * 0.4, 4.0, -0.82], [sd * 0.75, 3.75, -0.85], [sd * 1.1, 3.95, -0.7]], 0.045, true);
});
put(root, box(0.5, 0.5, 0.2), GR, [0, 3.85, -0.75], [0, 0, Math.PI / 4]);
// ---- NECK: thick, armoured, jutting forward
const np = curvePts([[0, 7.4, -0.75], [0, 7.75, -1.6], [0, 7.6, -2.35]], 5);
chain(root, np, 0.98, 0.8, ARM, 8);
for (let i = 1; i < np.length; i++) {
  put(root, box(1.0 - i * 0.06, 0.24, 0.5), ARM2, [np[i][0], np[i][1] - 0.78, np[i][2]], [0.2, 0, 0]); // throat plates
  spike(root, [np[i][0], np[i][1] + 0.72, np[i][2] + 0.1], [0, 1, 0.55], 0.75, 0.17, ARM3, 4);
  put(root, box(0.8, 0.05, 0.3), GR, [np[i][0], np[i][1] - 0.62, np[i][2] + 0.18]);
}

// ================= HEAD (forward + low, jaws locked open in a snarl) =================
const HC = [0, 7.95, -3.25];
const head = joint('Head', [0, 7.65, -2.2], { type: 'move', axis: [0, 1, 0], amp: 0.1, speed: 0.8 });
const hd = frame(head, HC, [-0.06, 0, 0]);
hd.scale.setScalar(1.2);
// a box whose front (-z) end is tapered to fx x fy (wedge snouts)
const wedge = (sx, sy, sz, fx, fy) => {
  const g = box(sx, sy, sz), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) if (a.getZ(i) < 0) { a.setX(i, a.getX(i) * fx); a.setY(i, a.getY(i) * fy); }
  g.computeVertexNormals();
  return g;
};
put(hd, blob(1.3, 1.05, 1.3, 1), ARM, [0, 0.1, 0.3]); // skull
put(hd, wedge(1.4, 0.7, 2.1, 0.66, 0.72), ARM, [0, 0.08, -1.35], [0.1, 0, 0]); // upper snout
put(hd, wedge(0.95, 0.5, 0.7, 0.7, 0.8), ARM, [0, 0.16, -2.6], [0.2, 0, 0]); // snout tip
put(hd, wedge(1.0, 0.32, 1.1, 0.6, 0.8), ARM3, [0, 0.72, -0.55], [-0.12, 0, 0]); // brow ridge
put(hd, wedge(0.6, 0.2, 1.6, 0.6, 1), ARM2, [0, 0.48, -1.65], [0.1, 0, 0]); // snout ridge plate
spike(hd, [0, 0.5, -2.55], [0, 1, -0.45], 0.7, 0.2, ARM3, 5); // nose horn
spike(hd, [0, 0.55, -1.75], [0, 1, -0.1], 0.45, 0.14, ARM3, 4);
crack(hd, [[0, 0.62, -2.2], [0.12, 0.62, -1.6], [-0.1, 0.65, -1.0], [0.1, 0.85, -0.5]], 0.045, true);
[-1, 1].forEach((sd) => {
  put(hd, box(0.1, 0.05, 0.3), P(0x050405), [sd * 0.24, 0.42, -2.62], [0.2, sd * 0.4, 0]); // nostril slits on top
  spike(hd, [sd * 0.4, 0.3, -2.4], [sd * 0.5, 0.6, -0.4], 0.35, 0.08, ARM3, 4); // snout barbs
});
// THE JAW: dropped wide open (part of the head)
const JH = [0, -0.3, -0.15], JA = -0.5; // hinge + open angle
const jdir = [0, Math.sin(JA), -Math.cos(JA)], jup = [0, Math.cos(JA), Math.sin(JA)];
const jp = (d, x, u) => [x, JH[1] + jdir[1] * d + jup[1] * (u || 0), JH[2] + jdir[2] * d + jup[2] * (u || 0)];
put(hd, box(1.1, 0.34, 2.3), ARM2, jp(1.15, 0, -0.05), [JA, 0, 0]);
put(hd, box(0.85, 0.08, 1.9), GO, jp(1.05, 0, 0.14), [JA, 0, 0]); // burning tongue / jaw floor
put(hd, box(0.7, 0.28, 0.6), ARM3, jp(1.9, 0, -0.3), [JA, 0, 0]); // chin plate
spike(hd, jp(2.0, 0, -0.35), [0, -0.6, -1], 0.5, 0.14, ARM3, 4); // chin spike
// the burning throat + palate
put(hd, blob(0.55, 0.45, 0.4, 1), GO, [0, -0.3, -0.35]);
put(hd, blob(0.3, 0.25, 0.25, 1), GW, [0, -0.3, -0.55]);
put(hd, box(0.9, 0.08, 1.8), GR, [0, -0.25, -1.4], [0.1, 0, 0]);
[-1, 1].forEach((sd) => {
  // rows of fangs, top and bottom (big fangs at the front)
  for (let k = 0; k < 6; k++) {
    const z = -0.6 - k * 0.36, x = sd * (0.55 - k * 0.02);
    const big = k === 5 || k === 2;
    spike(hd, [x, -0.2 - k * 0.012, z], [sd * 0.05, -1, -0.12], big ? 0.75 : 0.42, big ? 0.11 : 0.075, TOOTH, 4);
    const lb = jp(0.5 + k * 0.3, sd * (0.46 - k * 0.015), 0.15);
    spike(hd, lb, [0, jup[1], jup[2]], k === 4 ? 0.62 : 0.36, k === 4 ? 0.1 : 0.07, TOOTH, 4);
  }
  // SIX EYES: three narrow glowing slits a side, climbing back up the brow, each under an angry plate
  [[0.66, 0.36, -1.05, 1.0], [0.86, 0.58, -0.62, 0.85], [0.97, 0.78, -0.22, 0.7]].forEach(([x, y, z, s]) => {
    const ey = frame(hd, [sd * x, y, z]);
    ey.rotation.order = 'YXZ'; ey.rotation.set(-0.38, sd * 0.95, 0); // faces forward-out, inner end low (angry)
    put(ey, box(0.3, 0.46 * s, 0.86 * s), ARM3, [-sd * 0.08, 0, 0]); // socket
    put(ey, box(0.14, 0.24 * s, 0.7 * s), P(0x060407), [sd * 0.04, -0.02, 0]);
    put(ey, box(0.1, 0.15 * s, 0.6 * s), GR, [sd * 0.09, -0.02, 0]);
    put(ey, box(0.08, 0.07 * s, 0.36 * s), GW, [sd * 0.13, -0.02, -0.04]);
    put(ey, box(0.3, 0.13, 0.95 * s), ARM2, [sd * 0.05, 0.2 * s, 0.02], [0.18, 0, 0]); // angry lid plate
  });
  // cheek blades sweeping back
  for (let k = 0; k < 3; k++) spike(hd, [sd * 1.05, 0.0 - k * 0.28, 0.15 + k * 0.2], [sd * 0.9, -0.15 - k * 0.2, 0.8], 1.05 - k * 0.22, 0.17, k === 0 ? ARM3 : ARM2, 4);
  crack(hd, [[sd * 1.12, 0.45, -0.1], [sd * 1.22, 0.15, 0.25], [sd * 1.1, -0.15, 0.55]], 0.04, true);
  // THE CROWN OF HORNS
  // 1) the great horns: up, back and out, banded with molten rings, white-hot tips
  const h1 = curvePts([[sd * 0.65, 0.8, 0.0], [sd * 1.15, 1.6, 0.35], [sd * 1.55, 2.45, 0.9], [sd * 1.6, 3.15, 1.75]], 9);
  chain(hd, h1, 0.4, 0.07, ARM3, 6);
  for (let k = 1; k < h1.length - 1; k += 2) put(hd, new T.TorusGeometry(0.38 - k * 0.035, 0.05, 4, 10), GR, h1[k], [Math.PI / 2 - 0.55, 0, sd * 0.35]);
  spike(hd, h1[h1.length - 1], [sd * 0.05, 0.4, 1], 0.4, 0.07, GW, 4);
  for (let k = 2; k < h1.length - 2; k += 3) spike(hd, h1[k], [sd * 0.6, 0.2, -0.6], 0.5 - k * 0.03, 0.09, ARM2, 4); // jagged barbs
  // 2) the side horns: sweeping out sideways like a crown's wings
  const h2 = curvePts([[sd * 0.95, 0.45, 0.35], [sd * 1.75, 0.75, 0.6], [sd * 2.45, 1.35, 0.9], [sd * 2.75, 2.1, 1.35]], 7);
  chain(hd, h2, 0.28, 0.05, ARM3, 6);
  for (let k = 2; k < h2.length - 1; k += 3) put(hd, new T.TorusGeometry(0.22 - k * 0.015, 0.04, 4, 10), GR, h2[k], [0, sd * 1.2, 0.6]);
  spike(hd, h2[h2.length - 1], [sd * 0.3, 1, 0.5], 0.3, 0.05, GW, 4);
  // 3) jaw horns hooking down + back
  const h3 = curvePts([[sd * 0.9, -0.25, 0.55], [sd * 1.35, -0.55, 1.1], [sd * 1.5, -1.0, 1.55]], 4);
  chain(hd, h3, 0.2, 0.05, ARM2, 5);
});
// 4) the jagged crest: a row of spikes up the middle, red-tipped, + a forehead crystal
for (let k = 0; k < 5; k++) {
  const b = [0, 0.95 - k * 0.04, -0.3 + k * 0.38], d = [0, 1, 0.45 + k * 0.2], len = (k % 2 ? 0.8 : 1.2) - k * 0.08;
  spike(hd, b, d, len, 0.17, k % 2 ? ARM2 : ARM3, 4);
  const n = Math.hypot(...d);
  spike(hd, [b[0], b[1] + d[1] / n * len * 0.78, b[2] + d[2] / n * len * 0.78], d, len * 0.3, 0.06, GR, 4);
}
put(hd, new T.OctahedronGeometry(0.22, 0), GR, [0, 0.9, -0.95], [0.4, 0, 0]).scale.set(0.8, 1.5, 0.6);
put(hd, new T.OctahedronGeometry(0.1, 0), GW, [0, 0.92, -1.02], [0.4, 0, 0]).scale.set(0.8, 1.5, 0.6);

// ================= ARMS (clawed, armoured; hang forward ready to strike) =================
[-1, 1].forEach((sd) => {
  const A = joint(sd < 0 ? 'ArmN' : 'ArmP', [sd * 2.35, 7.0, -0.55], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.1, phase: sd > 0 ? 0 : Math.PI });
  const sh = [sd * 2.45, 6.9, -0.6], el = [sd * 3.05, 5.4, -0.8], wr = [sd * 3.0, 4.55, -2.25];
  limb(A, sh, el, 0.58, 0.46, ARM, 7);
  put(A, blob(0.5, 0.5, 0.5, 0), ARM2, el);
  spike(A, el, [sd * 0.3, -0.2, 1], 0.75, 0.16, ARM3, 4); // elbow spike
  limb(A, el, wr, 0.5, 0.4, ARM, 7);
  put(A, box(0.62, 0.3, 1.2), ARM2, [sd * 3.22, 5.05, -1.5], [-0.75, 0, sd * 0.3]); // forearm plate
  crack(A, [[sd * 3.38, 5.3, -1.15], [sd * 3.42, 5.0, -1.55], [sd * 3.34, 4.75, -1.85]], 0.045, true);
  [0, 1].forEach((k) => spike(A, [sd * 3.3, 5.1 - k * 0.4, -1.2 - k * 0.55], [sd * 1, 0.5, 0.6], 0.5, 0.11, ARM3, 4)); // forearm blades
  gem(A, [el[0] + sd * 0.4, el[1], el[2] - 0.22], [sd * 0.9, 0, -0.5], 0.3); // elbow
  // hand + four long talons, white-hot at the root
  put(A, blob(0.55, 0.42, 0.6, 1), ARM, [sd * 3.0, 4.35, -2.5]);
  [-1.5, -0.5, 0.5, 1.5].forEach((k) => {
    const b = [sd * 3.0 + k * 0.24, 4.25 - Math.abs(k) * 0.05, -2.85];
    const d = [k * 0.3, -0.5, -1];
    spike(A, b, d, 1.05 - Math.abs(k) * 0.1, 0.13, ARM3, 5);
    put(A, ball(0.07, 0), GR, b);
  });
  spike(A, [sd * 2.75, 4.45, -2.55], [-sd * 0.8, -0.3, -0.6], 0.6, 0.11, ARM3, 5); // thumb claw
});

// ================= LEGS (thick, digitigrade, taloned; wide boss stance) =================
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 1.45, 4.0, 0.55], { type: 'leg', phase: sd });
  const X = sd * 1.65;
  put(L, blob(1.05, 1.4, 1.2, 1), ARM, [sd * 1.5, 3.55, 0.55]); // haunch
  put(L, blob(0.78, 0.55, 0.9, 0), ARM2, [sd * 1.8, 4.2, 0.65], [0, 0, sd * -0.5]); // hip plate
  crack(L, [[sd * 2.45, 4.0, 0.2], [sd * 2.55, 3.55, 0.6], [sd * 2.45, 3.1, 0.3], [sd * 2.3, 2.6, 0.7]], 0.05, true);
  limb(L, [X, 3.2, 0.4], [X, 2.15, -0.55], 0.7, 0.52, ARM, 7); // thigh -> knee
  put(L, blob(0.52, 0.5, 0.48, 0), ARM2, [X, 2.2, -0.75]); // knee plate
  gem(L, [X, 2.2, -1.2], [0, 0.1, -1], 0.34);
  spike(L, [X, 2.6, -0.95], [0, 0.8, -1], 0.5, 0.13, ARM3, 4);
  gem(L, [sd * 2.5, 3.5, 0.5], [sd, 0, -0.15], 0.42);
  limb(L, [X, 2.15, -0.55], [X, 0.95, 0.55], 0.5, 0.4, ARM, 7); // shin -> ankle
  put(L, box(0.5, 1.0, 0.25), ARM2, [X, 1.55, -0.2], [0.8, 0, 0]); // shin guard
  crack(L, [[X + sd * 0.27, 1.9, -0.35], [X + sd * 0.3, 1.55, -0.05], [X + sd * 0.27, 1.2, 0.25]], 0.04, true);
  limb(L, [X, 0.95, 0.55], [X, 0.4, -0.15], 0.42, 0.38, ARM, 7);
  put(L, blob(0.48, 0.42, 0.48, 0), ARM2, [X, 1.0, 0.62]);
  spike(L, [X, 1.0, 0.85], [0, 0.4, 1], 0.6, 0.13, ARM3, 4); // heel spur
  put(L, box(1.35, 0.5, 1.75), ARM2, [X, 0.25, -0.45]); // foot
  put(L, box(1.0, 0.06, 0.08), GR, [X, 0.52, -1.25]);
  for (let k = -1; k <= 1; k++) {
    spike(L, [X + k * 0.4, 0.3, -1.3], [k * 0.15, -0.38, -1], 0.75, 0.15, ARM3, 5);
    put(L, ball(0.07, 0), GR, [X + k * 0.4, 0.38, -1.32]);
  }
});

// ================= TAIL (long, spiked, molten-ringed, a crescent blade at the end) =================
const tail = joint('Tail', [0, 3.75, 1.35], { type: 'move', axis: [0, 1, 0], amp: 0.18, speed: 1.1 });
const tp = curvePts([[0, 3.75, 1.35], [0.15, 2.75, 2.9], [0.9, 1.6, 4.5], [2.3, 1.05, 5.6], [3.9, 1.2, 5.9], [5.0, 1.9, 5.45]], 14);
chain(tail, tp, 0.9, 0.18, ARM, 7);
for (let i = 1; i < tp.length - 1; i++) {
  const r = 0.9 - (0.72 * i) / (tp.length - 1);
  if (i % 2 === 0) {
    const len = 0.85 - i * 0.035;
    spike(tail, [tp[i][0], tp[i][1] + r * 0.75, tp[i][2]], [0, 1, 0.35], len, 0.18, ARM3, 4);
    spike(tail, [tp[i][0], tp[i][1] + r * 0.75 + len * 0.75, tp[i][2] + len * 0.25], [0, 1, 0.35], len * 0.32, 0.07, GR, 4);
    [-1, 1].forEach((sd) => spike(tail, [tp[i][0] + sd * r * 0.8, tp[i][1], tp[i][2]], [sd, 0.3, 0.3], len * 0.55, 0.11, ARM2, 4));
  }
  if (i % 3 === 1) put(tail, new T.TorusGeometry(r * 1.0, 0.055, 4, 12), GR, tp[i], [Math.PI / 2, 0, 0.5]);
}
const TT = tp[tp.length - 1];
const cres = new T.Shape();
cres.absarc(0, 0, 1.35, -0.45, Math.PI + 0.45, false);
cres.absarc(0, -0.8, 1.2, Math.PI + 0.25, -0.25, true);
put(tail, new T.ExtrudeGeometry(cres, { depth: 0.3, bevelEnabled: false, curveSegments: 8 }), ARM3, [TT[0], TT[1] + 0.25, TT[2]], [0, 0.95, 0.3]);
put(tail, new T.ExtrudeGeometry(cres, { depth: 0.12, bevelEnabled: false, curveSegments: 8 }), GR, [TT[0] - 0.06, TT[1] + 0.2, TT[2] + 0.02], [0, 0.95, 0.3]).scale.set(1.1, 1.12, 1);
put(tail, blob(0.4, 0.4, 0.4, 0), ARM2, TT);

// ================= FOUR ENORMOUS TATTERED WINGS =================
const wing = (name, sd, sh, rot, sc, motion) => {
  const w = joint(name, sh, motion);
  const gm = new T.Group(); gm.scale.x = sd; w.add(gm);
  const g = new T.Group(); g.rotation.set(rot[0], rot[1], rot[2]); g.scale.setScalar(sc); gm.add(g);
  const S0 = [0, 0, 0], E = [2.1, 1.9, 0], W = [4.2, 3.2, 0];
  const tips = [[7.3, 3.7, 0], [7.0, 1.1, 0], [6.0, -1.1, 0], [4.3, -2.5, 0], [2.2, -2.8, 0]];
  // tattered: a deep torn notch between every pair of fingers + a ragged rip half way
  const notch = (a, b, k) => [(a[0] + b[0]) / 2 * 0.78 + W[0] * 0.22, (a[1] + b[1]) / 2 * 0.78 + W[1] * 0.22 - 0.1 * k, 0];
  for (let i = 0; i < tips.length - 1; i++) {
    const n = notch(tips[i], tips[i + 1], i % 2);
    const ra = [tips[i][0] * 0.7 + n[0] * 0.3 + 0.12, tips[i][1] * 0.7 + n[1] * 0.3 - 0.15, 0];
    const rb = [tips[i + 1][0] * 0.7 + n[0] * 0.3 - 0.1, tips[i + 1][1] * 0.7 + n[1] * 0.3 + 0.12, 0];
    tri(g, W, tips[i], ra, i % 2 ? MEM : MEM2);
    tri(g, W, ra, n, i % 2 ? MEM2 : MEM);
    tri(g, W, n, rb, i % 2 ? MEM : MEM2);
    tri(g, W, rb, tips[i + 1], i % 2 ? MEM2 : MEM);
  }
  tri(g, S0, E, W, MEM2); tri(g, S0, W, tips[4], MEM); tri(g, S0, tips[4], [0.6, -1.9, 0], MEM2);
  // bones: arm + fingers, armoured knuckles, black claws, glowing red joints
  limb(g, S0, E, 0.4, 0.3, ARM, 6); limb(g, E, W, 0.3, 0.24, ARM, 6);
  put(g, blob(0.42, 0.42, 0.42, 0), ARM2, E); put(g, blob(0.38, 0.38, 0.38, 0), ARM2, W);
  put(g, ball(0.2, 0), GR, [W[0], W[1], 0.25]); put(g, ball(0.2, 0), GR, [W[0], W[1], -0.25]);
  spike(g, W, [0.25, 1, 0], 1.1, 0.2, ARM3, 5); // wrist talon
  spike(g, E, [-0.25, 1, 0], 0.75, 0.16, ARM3, 4);
  spike(g, [1.05, 0.95, 0], [-0.3, 1, 0], 0.5, 0.12, ARM3, 4);
  spike(g, [3.15, 2.55, 0], [-0.2, 1, 0], 0.55, 0.12, ARM3, 4);
  tips.forEach((t) => {
    limb(g, W, t, 0.16, 0.07, ARM, 5);
    spike(g, t, [t[0] - W[0], t[1] - W[1], 0], 0.7, 0.1, ARM3, 4);
  });
  // glowing veins (both faces) + molten spots on the membrane
  const vein = (pts, mat) => [0.075, -0.075].forEach((z) => { for (let i = 0; i < pts.length - 1; i++) limb(g, [pts[i][0], pts[i][1], z], [pts[i + 1][0], pts[i + 1][1], z], 0.065, 0.05, mat || GR, 4); });
  vein([[0.9, 0.4], [1.9, 0.0], [2.7, 0.5], [3.5, -0.4], [4.4, 0.0], [5.3, -0.9]]);
  vein([[3.2, 1.9], [3.9, 1.3], [4.7, 1.7], [5.6, 1.1], [6.3, 1.6]]);
  vein([[1.3, -0.8], [1.9, -1.5], [2.7, -1.2], [3.1, -2.0]]);
  vein([[4.4, 0.0], [4.6, -0.9], [4.3, -1.5]], GW);
  [[5.4, 2.4, 0.26], [3.6, -1.2, 0.22], [2.2, -0.3, 0.2]].forEach(([x, y, r]) => {
    [0.07, -0.07].forEach((z) => put(g, blob(r, r, 0.04, 1), GO, [x, y, z]));
  });
};
wing('WingN', -1, [-1.15, 7.55, 0.95], [0.12, -0.5, 0.05], 1.15, { type: 'wing', sd: -1 });
wing('WingP', 1, [1.15, 7.55, 0.95], [0.12, -0.5, 0.05], 1.15, { type: 'wing', sd: 1 });
wing('WingN2', -1, [-1.15, 6.3, 1.25], [0.0, -0.72, -0.28], 0.8, { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 1.8, phase: 0 });
wing('WingP2', 1, [1.15, 6.3, 1.25], [0.0, -0.72, -0.28], 0.8, { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 1.8, phase: Math.PI });

// ================= THE HALO OF FLOATING SWORDS (an upright ring behind the head, spinning) =================
const HLC = [0, 9.25, 1.15];
const HN = V(0, -0.22, -1).normalize(); // the ring faces forward, leaning back a touch at the top
const halo = joint('Halo', HLC, { type: 'move', axis: [0, +HN.y.toFixed(4), +HN.z.toFixed(4)], spin: 1.0 });
const hf = frame(halo, HLC);
hf.quaternion.setFromUnitVectors(V(0, 0, 1), HN); // local XY = the ring's plane
const ringT = (r, th, mat) => put(hf, new T.TorusGeometry(r, th, 5, 40), mat, [0, 0, 0]);
ringT(1.3, 0.11, GR); ringT(1.52, 0.05, GW); ringT(1.08, 0.05, GO);
for (let k = 0; k < 12; k++) put(hf, box(0.22, 0.22, 0.22), k % 2 ? GW : ARM3, [Math.cos(k * Math.PI / 6 + 0.26) * 1.3, Math.sin(k * Math.PI / 6 + 0.26) * 1.3, 0], [0, 0, Math.PI / 4]);
for (let k = 0; k < 10; k++) {
  const a = (k / 10) * Math.PI * 2;
  const s = frame(hf, [0, 0, 0], [0, 0, a - Math.PI / 2]); // local +Y points outward along this sword
  const L = k % 2 ? 1.15 : 1.55; // long + short swords alternate
  put(s, box(0.5, 0.1, 0.12), ARM2, [0, 1.62, 0]); // crossguard
  put(s, box(0.08, 0.06, 0.14), GR, [0, 1.62, -0.08]);
  put(s, box(0.12, 0.26, 0.12), ARM3, [0, 1.44, 0]); // hilt
  put(s, blob(0.1, 0.1, 0.1, 0), GR, [0, 1.28, 0]); // pommel
  put(s, blob(0.28, L * 0.5, 0.06, 0), ARM3, [0, 1.68 + L * 0.5, 0]); // blade
  put(s, blob(0.09, L * 0.42, 0.08, 0), GR, [0, 1.7 + L * 0.48, 0]); // glowing fuller
  put(s, blob(0.06, 0.16, 0.06, 0), GW, [0, 1.62 + L * 0.95, 0]); // white-hot point
}

// ================= ORBITING RED ENERGY SHARDS (a second ring, tilted, spinning the other way) =================
const EC = [0, 5.6, 0.2];
const EN = V(0.3, 1, -0.25).normalize();
const nrg = joint('Energy', EC, { type: 'move', axis: [+EN.x.toFixed(4), +EN.y.toFixed(4), +EN.z.toFixed(4)], spin: -0.7 });
const ef = frame(nrg, EC);
ef.quaternion.setFromUnitVectors(V(0, 1, 0), EN); // local XZ = the orbit plane
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2 + 0.2, R = 4.15 + (k % 2) * 0.3, y = (k % 3 - 1) * 0.25;
  const p = [Math.cos(a) * R, y, Math.sin(a) * R];
  const s = 0.26 + (k % 3) * 0.06;
  put(ef, new T.OctahedronGeometry(s, 0), GR, p, [0.3 * k, a, 0.4]).scale.set(0.55, 1.7, 0.55);
  put(ef, new T.OctahedronGeometry(s * 0.45, 0), GW, [p[0] * 1.06, p[1] + 0.55, p[2] * 1.06], [0, a, 0]);
}

// ================= VFX (6) =================
const MOUTH = [0, HC[1] - 0.5, HC[2] - 1.6];
fx('Head', MOUTH, 'flame', { color: 0xff3a12, color2: 0xfff0b0, rate: 18, size: [0.6, 0.1], speed: [1.2, 2.2], spread: 18, accel: [0, 1.6, -0.6], light: 8 });
fx('body', [0, 5.6, 0.2], 'embers', { onPart: true, color: 0xff2a14, color2: 0xffe0b0, rate: 16, size: [0.2, 0], speed: [0.5, 1.2] });
fx('Halo', HLC, 'lightning', { color: 0xff2a2a, color2: 0xffffff, rate: 12, size: [0.36, 0.1], speed: [3, 5.5], light: 6 });
fx('body', [0, 6.0, 0], 'aura', { onPart: true, color: 0xff1a2e, color2: 0x1a0006, rate: 4, size: [1.6, 2.6] });
fx('body', [0, 7.9, 1.6], 'souls', { color: 0xff2a3a, color2: 0x2a0008, rate: 10, size: [0.42, 0], spread: 70, speed: [0.6, 1.2], accel: [0, 1.6, 0.4] });
fx('body', CORE, 'glitter', { color: 0xffffff, color2: 0xff2a2a, rate: 12, size: [0.2, 0], speed: [0.4, 0.9], light: 5 });

// ================= ITS OWN TRICKS =================
const HAX = [0, +HN.y.toFixed(4), +HN.z.toFixed(4)];
act('Omega Rise', 3.0, [
  { p: 'body', k: 'lift', a: 1.8, c: 'hold', t0: 0, t1: 3.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.32, c: 'hold', t0: 0, t1: 3.0 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.55, c: 'hold', t0: 0, t1: 3.0 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.55, c: 'hold', t0: 0, t1: 3.0 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.25, c: 'wave', f: 1.5, t0: 0.3, t1: 3.0 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 1.5, t0: 0.3, t1: 3.0 },
  { p: 'WingN2', k: 'rot', ax: [0, 0, 1], a: -0.45, c: 'hold', t0: 0.1, t1: 3.0 },
  { p: 'WingP2', k: 'rot', ax: [0, 0, 1], a: 0.45, c: 'hold', t0: 0.1, t1: 3.0 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'hold', t0: 0.1, t1: 2.9 },
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'hold', t0: 0.1, t1: 2.9 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0.2, t1: 2.9 },
  { p: 'Halo', k: 'lift', a: 0.8, c: 'hold', t0: 0, t1: 3.0 },
  { p: 'Halo', k: 'rot', ax: HAX, a: Math.PI * 6, c: 'ramp', t0: 0, t1: 3.0 },
  { p: 'Energy', k: 'rot', ax: [+EN.x.toFixed(4), +EN.y.toFixed(4), +EN.z.toFixed(4)], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 3.0 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0.1, t1: 2.9 },
]);
act('Apocalypse Roar', 2.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.14, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.03, c: 'wave', f: 11, t0: 0.4, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.08, c: 'wave', f: 9, t0: 0.4, t1: 2.3 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.65, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.65, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'WingN2', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0.15, t1: 2.5 },
  { p: 'WingP2', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0.15, t1: 2.5 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: -0.45, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: 0.45, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'wave', f: 3, t0: 0.3, t1: 2.4 },
  { p: 'Halo', k: 'rot', ax: HAX, a: Math.PI * 3, c: 'ramp', t0: 0, t1: 2.6 },
]);
act('Blade Storm', 2.6, [
  { p: 'Halo', k: 'rot', ax: HAX, a: Math.PI * 12, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Halo', k: 'lift', a: 1.4, c: 'bump', t0: 0, t1: 2.6 },
  { p: 'Energy', k: 'rot', ax: [+EN.x.toFixed(4), +EN.y.toFixed(4), +EN.z.toFixed(4)], a: -Math.PI * 8, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 1.1, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 1.1, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 2.6 },
]);
act('Wing Quake', 2.6, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'wave', f: 3, t0: 0, t1: 1.4 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'wave', f: 3, t0: 0, t1: 1.4 },
  { p: 'WingN2', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'wave', f: 3, t0: 0, t1: 1.4 },
  { p: 'WingP2', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'wave', f: 3, t0: 0, t1: 1.4 },
  { p: 'body', k: 'lift', a: 2.4, c: 'bump', t0: 0, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'bump', t0: 0, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'bump', t0: 1.3, t1: 1.9 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 1.35, t1: 2.5 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 1.25, t1: 2.0 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.2, t1: 1.5 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.2, t1: 1.5 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 1.3, t1: 2.2 },
]);
// ==== MODEL END
