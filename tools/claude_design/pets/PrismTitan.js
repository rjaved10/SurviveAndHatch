// META {"name":"Prism Titan","rarity":"Eternal","egg":"Crystal","anim":"Titan","accent":"#5ff2ff","bg":"#070a14","cam":[0,6.0,28],"look":[0,5.2,0]}
// ==== MODEL START
// PRISM TITAN (ETERNAL): the ancient guardian colossus of the crystal deep. A towering knight-golem of dark slate
// stone, a broad V-shaped stone torso and pillar legs, split everywhere by glowing ice-cyan seams. Great clusters of
// amethyst + ice CRYSTAL burst from its shoulders and spine. Its faceless stone helm glares through a single
// burning T-shaped visor under a crown of crystal spires. A huge PRISM CORE blazes in its chest. Its left arm ends
// in a fist of crystal, its right forearm grows into a massive crystal BLADE. A halo of crystal shards turns
// behind its head and ancient rune-stones circle its waist.
const ST = S(0x2a2f45), ST2 = S(0x1b1f2e), ST3 = S(0x3a4058), CRY = S(0x3a2a6a), CRY2 = S(0x1f4a6a), CRY3 = S(0x55408f);
const DARK = P(0x04060c);
const GI = G(0x5ff2ff), GV = G(0xb56bff), GW = G(0xeafcff);
// ---- local helpers
const add = (a, b, k) => [a[0] + b[0] * (k ?? 1), a[1] + b[1] * (k ?? 1), a[2] + b[2] * (k ?? 1)];
const frame = (parent, at, rot) => {
  const g = new T.Group();
  const q = loc(parent, at);
  g.position.set(q[0], q[1], q[2]);
  if (rot) g.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
  parent.add(g);
  return g;
};
const seam = (parent, pts, r, hot) => { for (let i = 0; i < pts.length - 1; i++) limb(parent, pts[i], pts[i + 1], r || 0.05, r || 0.05, hot && i % 2 ? GW : GI, 4); };
// a crystal shard (stretched bipyramid) from base along dir
const shard = (parent, base, dir, len, wid, mat, twist) => {
  const d = V(...dir).normalize();
  const g = new T.OctahedronGeometry(1, 0);
  g.scale(wid, len / 2, wid);
  g.rotateY(twist || 0.4);
  const m = new T.Mesh(g, mat);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d);
  const q = loc(parent, base);
  m.position.set(q[0], q[1], q[2]).add(d.clone().multiplyScalar(len / 2));
  parent.add(m);
  return add(base, [d.x, d.y, d.z], len);
};
// a crystal cluster: a dark crystal with a glowing core crystal inside, plus two smaller ones
const cluster = (parent, base, dir, len, wid, k) => {
  const d = V(...dir).normalize();
  const side = new T.Vector3().crossVectors(d, V(0.3, 0.2, 1)).normalize();
  shard(parent, base, dir, len, wid, k % 2 ? CRY : CRY2, k);
  shard(parent, add(base, [d.x, d.y, d.z], len * 0.05), dir, len * 0.92, wid * 0.55, k % 2 ? GV : GI, k + 0.7);
  shard(parent, add(base, [side.x, side.y, side.z], wid * 0.8), [d.x + side.x * 0.5, d.y + side.y * 0.5, d.z + side.z * 0.5], len * 0.55, wid * 0.55, k % 2 ? CRY3 : CRY, k + 1.3);
  shard(parent, add(base, [side.x, side.y, side.z], -wid * 0.8), [d.x - side.x * 0.5, d.y - side.y * 0.5, d.z - side.z * 0.5], len * 0.45, wid * 0.45, k % 2 ? GI : GV, k + 2.1);
};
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
    for (let k = 0; k < seg; k++) { const k2 = (k + 1) % seg; P.push(...A[k], ...B[k], ...B[k2], ...A[k], ...B[k2], ...A[k2]); }
  }
  const cen = (cp) => cp.reduce((s, p) => [s[0] + p[0] / seg, s[1] + p[1] / seg, s[2] + p[2] / seg], [0, 0, 0]);
  const cT = cen(ringPts[ringPts.length - 1]), cB = cen(ringPts[0]);
  for (let k = 0; k < seg; k++) {
    const k2 = (k + 1) % seg;
    P.push(...ringPts[ringPts.length - 1][k], ...cT, ...ringPts[ringPts.length - 1][k2]);
    P.push(...ringPts[0][k], ...ringPts[0][k2], ...cB);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.computeVertexNormals();
  return g;
};

// ================= TORSO: a broad V of slate stone, cracked with cyan seams =================
put(root, loft([[3.3, 1.3, 0.95, 1.0, 0.3], [4.0, 1.55, 1.05, 1.1, 0.3], [4.8, 1.35, 1.0, 1.05, 0.25], [5.7, 1.85, 1.25, 1.2, 0.1], [6.6, 2.5, 1.45, 1.35, 0.0], [7.3, 2.7, 1.35, 1.4, 0.05], [7.8, 1.9, 1.05, 1.15, 0.1], [8.05, 1.1, 0.8, 0.9, 0.1]], 12), ST);
// chest slabs + abs, glowing seams between
[-1, 1].forEach((sd) => {
  put(root, box(1.8, 1.25, 0.4), ST3, [sd * 0.95, 6.75, -1.45], [0.15, sd * 0.3, sd * 0.1]);
  put(root, box(1.6, 0.12, 0.12), GI, [sd * 0.95, 6.1, -1.58], [0.15, sd * 0.3, sd * 0.1]);
  for (let k = 0; k < 3; k++) put(root, box(0.62, 0.42, 0.28), k % 2 ? ST3 : ST2, [sd * 0.38, 5.35 - k * 0.5, -1.15 + k * 0.07], [-0.1, 0, 0]);
  seam(root, [[sd * 2.4, 7.2, -0.6], [sd * 2.1, 6.6, -0.95], [sd * 1.95, 5.9, -0.7], [sd * 1.6, 5.2, -0.9], [sd * 1.4, 4.5, -0.75]], 0.06, true);
  seam(root, [[sd * 2.5, 7.0, 0.6], [sd * 2.0, 6.3, 1.05], [sd * 1.6, 5.4, 1.1]], 0.05);
  // belt slabs at the hips
  put(root, box(1.1, 0.6, 0.35), ST3, [sd * 0.8, 3.75, -0.75], [0.1, sd * 0.35, 0]);
});
for (let k = 0; k < 3; k++) put(root, box(0.07, 0.42, 0.12), GI, [0, 5.35 - k * 0.5, -1.3 + k * 0.07]);
// THE PRISM CORE: a great crystal in a stepped stone frame, light leaking out in rays
const CORE = [0, 6.55, -1.75];
put(root, new T.CylinderGeometry(0.85, 0.95, 0.35, 6), ST2, [0, 6.55, -1.5], [Math.PI / 2, 0, 0]);
put(root, new T.OctahedronGeometry(0.62, 0), GW, CORE, [0, 0.3, 0]).scale.set(0.8, 1.35, 0.7);
put(root, new T.OctahedronGeometry(0.85, 0), CRY2, add(CORE, [0, 0, 0.18]), [0, 0.3, 0]).scale.set(0.8, 1.3, 0.5);
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
  const d = [Math.cos(a), Math.sin(a), -0.25];
  limb(root, add(CORE, [Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0.1]), add(CORE, [Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0.15]), 0.06, 0.04, k % 2 ? GV : GI, 4);
  spike(root, add(CORE, [Math.cos(a) * 0.85, Math.sin(a) * 0.85, 0.2]), d, 0.4, 0.1, ST3, 4);
}
// CRYSTAL CLUSTERS bursting from the shoulders + spine
[-1, 1].forEach((sd) => {
  put(root, box(1.9, 0.75, 1.9), ST3, [sd * 2.55, 7.55, 0.0], [0, 0, sd * -0.25]); // stone pauldron
  put(root, box(2.0, 0.12, 2.0), GI, [sd * 2.6, 7.2, 0.0], [0, 0, sd * -0.25]);
  cluster(root, [sd * 2.6, 7.85, -0.35], [sd * 0.4, 1, -0.15], 3.4, 0.62, 0);
  cluster(root, [sd * 3.05, 7.75, 0.55], [sd * 0.8, 1, 0.35], 2.5, 0.5, 1);
  cluster(root, [sd * 2.05, 7.95, 0.45], [sd * 0.1, 1, 0.35], 2.0, 0.42, 2);
  cluster(root, [sd * 3.2, 7.5, -0.7], [sd, 0.45, -0.5], 1.6, 0.36, 3);
  shard(root, [sd * 3.3, 7.4, -0.3], [sd, 0.35, -0.2], 1.3, 0.3, CRY3);
});
[[7.6, 1.4, 3.6, 0.66], [6.6, 1.55, 3.1, 0.58], [5.6, 1.4, 2.5, 0.5], [4.6, 1.3, 1.9, 0.42]].forEach(([y, z, l, w], k) => {
  cluster(root, [0, y, z], [0, 0.65, 1], l, w, k);
  [-1, 1].forEach((sd) => shard(root, [sd * 0.75, y - 0.1, z - 0.15], [sd * 0.55, 0.5, 1], l * 0.5, w * 0.55, k % 2 ? CRY : CRY3));
});

// ================= HEAD: a faceless stone helm, a burning T visor, a crown of crystal spires =================
const HC = [0, 8.75, -0.35];
const head = joint('Head', [0, 8.05, -0.1], { type: 'move', axis: [0, 1, 0], amp: 0.1, speed: 0.6 });
put(head, box(1.35, 1.35, 1.45), ST, HC);
put(head, box(1.5, 0.35, 1.55), ST3, add(HC, [0, 0.55, -0.02])); // brow band
put(head, new T.CylinderGeometry(0.7, 0.85, 0.35, 6), ST2, add(HC, [0, -0.75, 0.05])); // gorget
[-1, 1].forEach((sd) => {
  put(head, box(0.3, 1.1, 1.2), ST3, add(HC, [sd * 0.78, -0.1, 0.0]), [0, 0, sd * 0.06]); // cheek guards
  spike(head, add(HC, [sd * 0.8, 0.0, -0.55]), [sd * 0.3, -0.2, -1], 0.4, 0.1, ST2, 4);
});
// the T visor: a dark recess, a burning slit across the eyes, a burning bar down the face
put(head, box(1.1, 0.32, 0.12), DARK, add(HC, [0, 0.2, -0.74]));
put(head, box(0.95, 0.15, 0.12), GI, add(HC, [0, 0.2, -0.78]), [0, 0, 0]);
put(head, box(0.42, 0.08, 0.12), GW, add(HC, [0, 0.2, -0.8]));
put(head, box(0.3, 0.75, 0.12), DARK, add(HC, [0, -0.25, -0.74]));
put(head, box(0.14, 0.62, 0.12), GI, add(HC, [0, -0.25, -0.78]));
[-1, 1].forEach((sd) => put(head, box(0.55, 0.1, 0.14), ST2, add(HC, [sd * 0.33, 0.43, -0.78]), [0, 0, sd * -0.35])); // angled brows over the slit
// the crown of crystal spires
let CROWN = null;
[[0, 1.7, 0.36], [0.45, 1.2, 0.28], [-0.45, 1.2, 0.28], [0.75, 0.85, 0.22], [-0.75, 0.85, 0.22]].forEach(([x, l, w], k) => {
  const t = shard(head, add(HC, [x, 0.65, 0.05 + Math.abs(x) * 0.1]), [x * 0.6, 1, 0.15], l, w, k % 2 ? CRY : CRY2, k);
  shard(head, add(HC, [x, 0.7, 0.05 + Math.abs(x) * 0.1]), [x * 0.6, 1, 0.15], l * 0.85, w * 0.5, k % 2 ? GV : GI, k + 1);
  if (k === 0) CROWN = t;
});

// the helm is built at 1.2x round its centre
const HCL = V(...HC).sub(head.position);
head.children.forEach((c) => { c.position.sub(HCL).multiplyScalar(1.2).add(HCL); c.scale.multiplyScalar(1.2); });
// ================= ARMS: a crystal fist (left) and a crystal blade (right) =================
let FIST = null, BLADE = null;
[-1, 1].forEach((sd) => {
  const SH = [sd * 2.75, 7.0, 0.0];
  const A = joint(sd < 0 ? 'ArmN' : 'ArmP', SH, { type: 'move', axis: [1, 0, 0], amp: 0.08, speed: 0.8, phase: sd * 1.3 });
  const EL = [sd * 3.35, 5.05, 0.05], WR = [sd * 3.45, 3.35, -0.75];
  put(A, blob(0.95, 1.0, 0.95, 1), ST, [sd * 2.95, 6.65, 0.0]); // shoulder
  limb(A, [sd * 3.0, 6.4, 0.0], EL, 0.75, 0.62, ST, 7);
  put(A, blob(0.62, 0.6, 0.62, 0), ST3, EL);
  shard(A, add(EL, [sd * 0.3, 0, 0.3]), [sd * 0.6, -0.1, 1], 0.9, 0.2, CRY);
  limb(A, EL, WR, 0.7, 0.6, ST, 7);
  put(A, box(0.5, 1.5, 0.95), ST3, add(EL, [sd * 0.45, -0.85, -0.4]), [-0.35, 0, sd * 0.05]); // forearm plate
  seam(A, [add(EL, [sd * 0.72, -0.3, -0.2]), add(EL, [sd * 0.74, -0.9, -0.45]), add(EL, [sd * 0.7, -1.4, -0.65])], 0.05, true);
  if (sd < 0) { // THE CRYSTAL FIST
    const F = [sd * 3.5, 2.75, -0.95];
    put(A, blob(0.85, 0.75, 0.85, 1), ST2, F);
    for (let k = 0; k < 4; k++) cluster(A, add(F, [sd * (-0.4 + k * 0.27), 0.05 - k * 0.05, -0.55]), [sd * (0.1 * k - 0.15), -0.25 + (k % 2) * 0.3, -1], 1.15, 0.34, k);
    cluster(A, add(F, [sd * 0.6, 0.3, 0.1]), [sd, 0.6, 0.2], 1.5, 0.38, 3);
    cluster(A, add(F, [0, 0.5, 0.2]), [0, 1, 0.4], 1.3, 0.34, 2);
    cluster(A, add(F, [sd * 0.2, -0.5, -0.1]), [sd * 0.3, -1, -0.3], 0.9, 0.3, 1);
    FIST = add(F, [0, 0, -1.0]);
  } else { // THE CRYSTAL BLADE: growing out of the forearm, pointing down + forward
    put(A, blob(0.62, 0.55, 0.62, 1), ST2, WR);
    const g = new T.OctahedronGeometry(1, 0); g.scale(0.55, 1.75, 0.16);
    const bl = put(A, g, CRY2, add(WR, [0.05, -1.55, -0.6]), [0.35, 0, 0]);
    const g2 = new T.OctahedronGeometry(1, 0); g2.scale(0.3, 1.6, 0.2);
    put(A, g2, GI, add(WR, [0.05, -1.55, -0.6]), [0.35, 0, 0]);
    shard(A, add(WR, [0.45, -0.1, -0.1]), [0.8, -0.5, -0.4], 0.9, 0.2, CRY3);
    shard(A, add(WR, [-0.3, -0.15, -0.2]), [-0.5, -0.8, -0.4], 0.75, 0.18, CRY);
    BLADE = add(WR, [0.05, -2.9, -1.05]);
  }
});

// ================= LEGS: stone pillars, crystal knee spikes, wide feet =================
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegN' : 'LegP', [sd * 1.25, 3.4, 0.3], { type: 'leg', phase: sd });
  put(L, blob(1.0, 1.05, 1.05, 1), ST, [sd * 1.35, 3.2, 0.3]); // thigh
  limb(L, [sd * 1.4, 2.8, 0.3], [sd * 1.5, 1.7, 0.1], 0.82, 0.7, ST, 8);
  put(L, box(0.95, 0.75, 0.55), ST3, [sd * 1.5, 1.8, -0.55], [0.15, 0, 0]); // knee plate
  cluster(L, [sd * 1.5, 2.1, -0.75], [sd * 0.2, 0.6, -1], 1.6, 0.36, sd > 0 ? 1 : 0);
  limb(L, [sd * 1.5, 1.7, 0.1], [sd * 1.55, 0.55, 0.15], 0.72, 0.8, ST2, 8);
  seam(L, [[sd * 2.25, 1.5, 0.3], [sd * 2.3, 1.0, 0.1], [sd * 2.25, 0.6, 0.35]], 0.05, true);
  put(L, box(1.6, 0.55, 2.0), ST, [sd * 1.55, 0.275, -0.15]); // foot
  put(L, box(1.65, 0.1, 0.12), GI, [sd * 1.55, 0.45, -1.15]);
  for (let k = -1; k <= 1; k++) shard(L, [sd * 1.55 + k * 0.48, 0.28, -1.12], [k * 0.15, -0.05, -1], 0.5, 0.18, CRY2);
});

// ================= THE CRYSTAL HALO behind its head =================
const HL = [0, 9.2, 1.15];
const halo = joint('Halo', HL, { type: 'move', axis: [0, 0, 1], amp: 0, speed: 0, spin: 0.5 });
put(halo, new T.TorusGeometry(1.9, 0.1, 4, 30), GI, HL);
put(halo, new T.TorusGeometry(1.6, 0.05, 4, 30), GV, HL);
let HSH = null;
for (let k = 0; k < 12; k++) {
  const a = (k / 12) * Math.PI * 2;
  const p = add(HL, [Math.cos(a) * 1.9, Math.sin(a) * 1.9, 0]);
  const t = shard(halo, p, [Math.cos(a), Math.sin(a), 0], k % 2 ? 0.75 : 1.2, k % 2 ? 0.16 : 0.24, k % 3 === 0 ? GW : k % 2 ? CRY3 : CRY2, a);
  if (k === 3) HSH = t;
}

// ================= RUNE-STONES circling its waist =================
const OC = [0, 4.6, 0.3];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: -0.6 });
let RUNE = null;
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + 0.3, R = 4.6;
  const p = [Math.cos(a) * R, OC[1] + (k % 2 ? 0.5 : -0.3), OC[2] + Math.sin(a) * R];
  if (k === 2) RUNE = p;
  const f = frame(orbit, p, [0.1 * (k % 3), Math.atan2(-Math.cos(a), -Math.sin(a)), 0.15]);
  put(f, box(0.85, 1.25, 0.32), ST3, [0, 0, 0]);
  put(f, box(0.6, 0.1, 0.36), GI, [0, 0.3, 0]);
  put(f, box(0.1, 0.65, 0.36), GI, [0, -0.1, 0]);
  put(f, box(0.4, 0.1, 0.36), GV, [0, -0.35, 0], [0, 0, 0.6]);
  shard(f, [0, 0.6, 0], [0, 1, 0], 0.45, 0.14, CRY);
}

// ================= VFX (6) =================
fx('Head', add(HC, [0, 0.24, -1.0]), 'flame', { color: 0x5ff2ff, color2: 0xeafcff, rate: 12, size: [0.35, 0.05], spread: 25, accel: [0, 1.4, 0], light: 6 });
fx('body', CORE, 'lightning', { color: 0xb56bff, color2: 0xeafcff, rate: 12, size: [0.34, 0.08], speed: [2.5, 4.5], light: 6 });
fx('ArmP', BLADE, 'sparks', { color: 0x5ff2ff, color2: 0xffffff, rate: 8 });
fx('ArmN', FIST, 'glitter', { color: 0xb56bff, color2: 0x5ff2ff, rate: 10, light: 4 });
fx('Halo', HSH, 'stars', { color: 0xeafcff, color2: 0x5ff2ff, rate: 8, light: 4 });
fx('body', [0, 6.0, 0.2], 'aura', { onPart: true, color: 0x3ad8ff, color2: 0x060a20, rate: 4, size: [1.6, 2.6] });

// ================= ITS OWN TRICKS =================
act('Titan Slam', 2.2, [
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 2.0, c: 'bump', t0: 0, t1: 1.1 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 2.0, c: 'bump', t0: 0, t1: 1.1 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.18, c: 'bump', t0: 0.85, t1: 1.4 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 1.1, t1: 2.1 },
  { p: 'Orbit', k: 'lift', a: 1.2, c: 'bump', t0: 1.0, t1: 2.2 },
]);
act('Prism Beam', 2.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'hold', t0: 0, t1: 2.8 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0.1, t1: 2.7 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'hold', t0: 0.1, t1: 2.7 },
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'hold', t0: 0.1, t1: 2.7 },
  { p: 'Halo', k: 'rot', ax: [0, 0, 1], a: Math.PI * 8, c: 'ramp', t0: 0, t1: 2.8 },
  { p: 'Halo', k: 'lift', a: 0.8, c: 'hold', t0: 0, t1: 2.8 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.025, c: 'wave', f: 14, t0: 0.6, t1: 2.4 },
]);
act('Crystal Quake', 2.4, [
  { p: 'LegN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0, t1: 0.8 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: -0.1, c: 'bump', t0: 0, t1: 0.8 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0, t1: 0.8 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 0.8, t1: 1.6 },
  { p: 'LegP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 1.2, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.1, c: 'bump', t0: 1.2, t1: 2.0 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.4 },
]);
act('Blade Sweep', 2.0, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: -1.0, c: 'bump', t0: 0.6, t1: 1.6 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 1.3, c: 'bump', t0: 0.4, t1: 1.6 },
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'bump', t0: 0.4, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: -0.3, c: 'bump', t0: 0.5, t1: 1.6 },
]);
// ==== MODEL END
