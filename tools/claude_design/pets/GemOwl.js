// META {"name":"Gem Owl","rarity":"Mythic","egg":"Crystal","anim":"Owl","accent":"#ffc21a","bg":"#100b14","cam":[0,4.6,20],"look":[0,4.2,0]}
// ==== MODEL START
// GEM OWL (MYTHIC, menacing): a war-owl grown from a crystal geode. Obsidian-black plumage under a breastplate of
// faceted topaz crystal scales with molten-gold seams. A huge head with a dark facial disc, two glaring gold orb
// eyes under heavy crystal lids, a hooked obsidian beak with a gilded edge, and great jagged topaz "ear" tufts
// growing like crystal horns. Crystal pauldrons on the shoulders, folded wings whose primaries are long crystal
// blades, a fan of crystal tail-blades, black talons gripping the ground - and above its head a cut topaz prism
// spinning inside a ring of orbiting shards.
const FEA = S(0x231c2a), FEA2 = S(0x16111b), FEA3 = S(0x342a3e), DISC = S(0x3b2f45);
const TOP = S(0xc98a1a), TOP2 = S(0x8a5410), TOP3 = S(0xe0a93a), OBS = S(0x1a1520), CLAW = S(0x0f0c12);
const DARK = P(0x070509);
const GOLD = G(0xffc21a), GOLD2 = G(0xffe9a0), AMB = G(0xff8a1a);
// a crystal: a 6-sided prism with a pointed tip from base along dir, optional glowing core line
const crystal = (parent, base, dir, len, rad, mat, core) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const tipBase = [base[0] + d.x * len * 0.7, base[1] + d.y * len * 0.7, base[2] + d.z * len * 0.7];
  limb(parent, base, tipBase, rad, rad, mat, 6);
  spike(parent, tipBase, dir, len * 0.3, rad, mat, 6);
  if (core) limb(parent, [base[0] + d.x * len * 0.15, base[1] + d.y * len * 0.15, base[2] + d.z * len * 0.15], [base[0] + d.x * len * 0.85, base[1] + d.y * len * 0.85, base[2] + d.z * len * 0.85], rad * 0.35, rad * 0.25, core, 4);
};
// a flat blade (feather): a 4-sided cone squashed flat, pointing along dir, its face toward upv
const blade = (parent, base, dir, len, w, th, mat, upv) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const geo = cone(w, len, 4); geo.rotateY(Math.PI / 4); geo.scale(1, 1, th / w);
  const m = new T.Mesh(geo, mat);
  const u = V(upv[0], upv[1], upv[2]).normalize();
  const x = new T.Vector3().crossVectors(d, u).normalize();
  const z = new T.Vector3().crossVectors(x, d).normalize();
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, d, z));
  const q = loc(parent, base);
  m.position.set(q[0], q[1], q[2]).add(d.clone().multiplyScalar(len / 2));
  parent.add(m);
  return m;
};

// ---- BODY: a tall egg of dark plumage, crystal-scale breastplate with gold seams
const BC = [0, 3.05, 0.2], BR = [1.55, 1.9, 1.45];
put(root, blob(BR[0], BR[1], BR[2], 2), FEA, BC);
put(root, blob(1.25, 0.75, 1.2, 1), FEA2, [0, 1.45, 0.3]); // low belly
put(root, blob(1.6, 0.85, 1.35, 1), FEA3, [0, 4.5, 0.2]); // broad hunched shoulders
// a ruff of dark feather blades round the neck, flaring out
put(root, blob(1.65, 0.55, 1.45, 1), FEA2, [0, 4.95, 0.25]);
for (let k = 0; k < 14; k++) {
  const a = (k / 14) * Math.PI * 2;
  if (Math.sin(a) < -0.75) continue; // (not over the breastplate)
  spike(root, [Math.cos(a) * 1.35, 5.05, 0.25 + Math.sin(a) * 1.2], [Math.cos(a), -0.6, Math.sin(a)], 0.95, 0.3, k % 2 ? FEA2 : FEA3, 4);
}
// breastplate: rows of faceted topaz scales, overlapping downward, with glowing seams between rows
for (let r = 0; r < 4; r++) {
  const y = 4.15 - r * 0.62, n = 4 - (r === 3 ? 1 : 0);
  for (let k = 0; k < n; k++) {
    const x = (k - (n - 1) / 2) * 0.62;
    const zf = -Math.sqrt(Math.max(0.05, 1 - (x / BR[0]) ** 2 - ((y - BC[1]) / BR[1]) ** 2)) * BR[2] + BC[2];
    put(root, blob(0.36, 0.42, 0.16, 0), (r + k) % 2 ? TOP : TOP2, [x, y, zf - 0.08], [0.25, x * 0.5, 0]);
  }
  limb(root, [-1.05, y - 0.32, -0.95 + r * 0.05], [1.05, y - 0.32, -0.95 + r * 0.05], 0.045, 0.045, GOLD, 4);
}
put(root, blob(0.3, 0.3, 0.14, 1), GOLD2, [0, 3.55, -1.5]); // a gold heart-gem in the breastplate
put(root, new T.TorusGeometry(0.34, 0.07, 4, 8), OBS, [0, 3.55, -1.45]);
// crystal pauldrons on the shoulders, clusters of topaz growing out
[-1, 1].forEach((sd) => {
  put(root, blob(0.65, 0.5, 0.75, 0), TOP2, [sd * 1.35, 4.35, 0.1], [0, 0, -sd * 0.4]);
  crystal(root, [sd * 1.5, 4.6, 0.0], [sd * 0.6, 1, -0.1], 1.1, 0.2, TOP3, GOLD);
  crystal(root, [sd * 1.65, 4.45, 0.4], [sd * 0.9, 0.8, 0.3], 0.8, 0.16, TOP, GOLD);
  crystal(root, [sd * 1.4, 4.65, -0.35], [sd * 0.5, 0.9, -0.5], 0.6, 0.13, TOP);
});
// crystal shards breaking through the back
[[4.4, 1.15, 0.9], [3.6, 1.45, 0.75], [2.8, 1.5, 0.6]].forEach(([y, z, l], i) => {
  crystal(root, [0, y, z], [0, 0.6, 1], l, 0.2, i % 2 ? TOP : TOP3, GOLD);
  [-1, 1].forEach((sd) => crystal(root, [sd * 0.45, y - 0.15, z - 0.1], [sd * 0.5, 0.5, 1], l * 0.65, 0.14, TOP2));
});

// ---- TAIL: a fan of crystal tail-blades
const tail = joint('Tail', [0, 1.85, 1.35], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 1.2 });
for (let k = -3; k <= 3; k++) {
  const dir = [k * 0.3, -0.35, 1];
  blade(tail, [k * 0.12, 1.9, 1.3], dir, 1.9 - Math.abs(k) * 0.15, 0.3, 0.07, k % 2 ? FEA2 : FEA3, [0, 1, 0.35]);
  if (k % 2 === 0) crystal(tail, [k * 0.14, 1.95, 1.4], [k * 0.32, -0.15, 1], 1.6 - Math.abs(k) * 0.12, 0.11, TOP3, GOLD);
}

// ---- LEGS: short shaggy legs, black hooked talons gripping the floor
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.65, 1.45, 0.15], { type: 'leg', phase: sd });
  put(L, blob(0.5, 0.55, 0.5, 1), FEA3, [sd * 0.68, 1.15, 0.1]);
  for (let k = 0; k < 3; k++) spike(L, [sd * (0.5 + k * 0.15), 0.95, -0.25 + k * 0.25], [sd * 0.2, -1, -0.1], 0.45, 0.14, FEA2, 4);
  limb(L, [sd * 0.7, 0.8, 0.1], [sd * 0.72, 0.25, 0.0], 0.17, 0.14, OBS, 6);
  put(L, new T.TorusGeometry(0.17, 0.05, 4, 8), TOP, [sd * 0.71, 0.55, 0.05], [Math.PI / 2, 0, 0]);
  [-0.55, 0, 0.55].forEach((a) => {
    const ux = Math.sin(a), uz = -Math.cos(a), b = [sd * 0.72, 0.22, 0.0];
    chain(L, [b, [b[0] + ux * 0.45, 0.2, b[2] + uz * 0.45], [b[0] + ux * 0.75, 0.12, b[2] + uz * 0.75], [b[0] + ux * 0.85, 0.0, b[2] + uz * 0.8]], 0.1, 0.03, CLAW, 4);
  });
  chain(L, [[sd * 0.72, 0.22, 0.0], [sd * 0.72, 0.15, 0.45], [sd * 0.72, 0.0, 0.55]], 0.09, 0.03, CLAW, 4);
});

// ---- WINGS: folded at the sides, armoured leading edge, primaries of long crystal blades
[-1, 1].forEach((sd) => {
  const W = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 1.35, 4.2, 0.2], { type: 'wing', sd });
  // the folded wing: a dark feather slab down the side
  put(W, blob(0.45, 1.45, 1.05, 1), FEA3, [sd * 1.6, 3.2, 0.55], [0.15, 0, sd * 0.08]);
  // coverts: rows of dark feather blades
  for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) {
    blade(W, [sd * 1.85, 4.0 - r * 0.6, 0.0 + k * 0.4], [sd * 0.08, -1, 0.35], 0.95, 0.24, 0.07, (r + k) % 2 ? FEA : FEA2, [sd, 0, 0]);
  }
  // the leading edge: a crystal-armoured ridge
  limb(W, [sd * 1.55, 4.3, -0.15], [sd * 1.9, 3.0, -0.4], 0.2, 0.16, TOP2, 6);
  put(W, blob(0.25, 0.25, 0.25, 0), TOP3, [sd * 1.9, 3.0, -0.4]);
  spike(W, [sd * 1.75, 4.15, -0.2], [sd * 0.4, 1, -0.4], 0.6, 0.12, TOP3, 6);
  // primaries: long crystal blades sweeping back + down past the tail
  for (let k = 0; k < 4; k++) {
    crystal(W, [sd * (1.85 - k * 0.06), 2.6 - k * 0.1, 0.4 + k * 0.28], [sd * 0.12, -0.55 + k * 0.08, 1], 2.0 - k * 0.2, 0.15, k % 2 ? TOP : TOP3, k % 2 ? null : GOLD);
  }
});

// ---- HEAD: a huge round head, dark facial disc, glaring orb eyes, hooked beak, crystal horn tufts
const head = joint('Head', [0, 4.75, 0.0], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 0.7 });
const HC = [0, 5.65, -0.15];
put(head, blob(1.6, 1.3, 1.4, 2), FEA3, HC);
put(head, blob(1.25, 0.5, 1.1, 1), FEA, [0, 4.7, 0.0]); // the neck ruff
// facial disc: two dark hollows round the eyes, a feather ridge between them
[-1, 1].forEach((sd) => {
  put(head, blob(0.72, 0.75, 0.3, 1), DISC, [sd * 0.58, 5.6, -1.25], [0, sd * 0.35, 0]);
  styledEye('cat', head, [sd * 0.6, 5.6, -1.5], [sd * 0.35, 0.02, -1], 0.5, 0xffc21a, TOP2);
  // heavy crystal brow blade, low over the inner eye: a scowl
  crystal(head, [sd * 0.12, 6.0, -1.55], [sd * 1, 0.42, 0.25], 1.35, 0.13, TOP3, GOLD);
  // disc rim of short feather blades
  for (let k = 0; k < 4; k++) {
    const a = -0.9 + k * 0.6;
    blade(head, [sd * (0.58 + Math.cos(a) * 0.72), 5.6 + Math.sin(a) * 0.72, -1.15], [sd * Math.cos(a), Math.sin(a), 0.3], 0.5, 0.2, 0.06, FEA2, [0, 0, -1]);
  }
  // THE EAR TUFTS: great jagged topaz crystal horns
  crystal(head, [sd * 0.75, 6.55, -0.5], [sd * 0.55, 1, 0.25], 2.0, 0.26, TOP3, GOLD);
  crystal(head, [sd * 0.95, 6.35, -0.2], [sd * 0.9, 0.8, 0.45], 1.35, 0.19, TOP, GOLD);
  crystal(head, [sd * 0.55, 6.6, -0.1], [sd * 0.25, 1, 0.6], 1.0, 0.15, TOP2);
});
put(head, box(0.18, 0.75, 0.25), FEA2, [0, 5.6, -1.4]); // the ridge between the eyes
// the hooked beak: obsidian, gilded cutting edge
const bk = curvePts([[0, 5.45, -1.4], [0, 5.25, -1.85], [0, 4.85, -2.0], [0, 4.55, -1.85]], 5);
chain(head, bk, 0.3, 0.06, OBS, 6);
[-1, 1].forEach((sd) => limb(head, [sd * 0.16, 5.15, -1.75], [sd * 0.08, 4.75, -1.9], 0.035, 0.03, GOLD, 4));
put(head, box(0.5, 0.08, 0.2), DARK, [0, 4.95, -1.6]); // the gape
// crystal crown growing out of the back of the skull
[[0, 6.75, 0.3, [0, 1, 0.8], 0.9], [0.35, 6.5, 0.6, [0.4, 0.8, 1], 0.7], [-0.35, 6.5, 0.6, [-0.4, 0.8, 1], 0.7]].forEach(([x, y, z, d, l]) => crystal(head, [x, y, z], d, l, 0.16, TOP2, GOLD));

// (the head sits lower into the shoulders than drawn)
head.children.forEach((o) => { o.position.y -= 0.3; });

// ---- THE PRISM: a cut topaz spinning above its head inside a ring of orbiting shards
const PC = [0, 8.75, 0.0];
const gem = joint('Prism', PC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.4 });
const oct = new T.OctahedronGeometry(0.75, 0); oct.scale(1, 1.45, 1);
put(gem, oct, TOP3, PC);
const oct2 = new T.OctahedronGeometry(0.42, 0); oct2.scale(1, 1.45, 1);
put(gem, oct2, GOLD2, [PC[0], PC[1], PC[2] - 0.38]);
put(gem, oct2, GOLD2, [PC[0], PC[1], PC[2] + 0.38]);
put(gem, new T.TorusGeometry(1.45, 0.05, 4, 24), GOLD, PC, [Math.PI / 2 + 0.2, 0, 0]);
for (let k = 0; k < 5; k++) {
  const a = (k / 5) * Math.PI * 2;
  const p = [PC[0] + Math.cos(a) * 1.45, PC[1] + Math.sin(a) * 0.29, PC[2] + Math.sin(a) * 1.42];
  crystal(gem, [p[0], p[1] - 0.3, p[2]], [0, 1, 0], 0.6, 0.12, k % 2 ? TOP : TOP2);
}

// ---- VFX
fx('Prism', [PC[0], PC[1], PC[2]], 'stars', { rate: 8, color: 0xffe9a0, color2: 0xffc21a, light: 6 });
fx('body', [0, 3.2, 0.2], 'aura', { onPart: true, rate: 4, color: 0xffa21a, color2: 0x3a1a04 });
fx('Head', [0, 7.5, -0.3], 'glitter', { rate: 10, color: 0xffd34a, color2: 0xffffff });
fx('Head', [0, 5.3, -1.9], 'sparks', { rate: 6, color: 0xffc21a, color2: 0xfff1c0, light: 4 });

// ---- ITS OWN TRICKS
act('Dread Glare', 2.2, [
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 1.3, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: -1.3, c: 'bump', t0: 1.0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Prism', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
]);
act('Crystal Wing Burst', 2.0, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -1.1, c: 'hold', t0: 0, t1: 1.9 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 1.1, c: 'hold', t0: 0, t1: 1.9 },
  { p: 'body', k: 'lift', a: 1.0, c: 'bump', t0: 0.2, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'bump', t0: 0.2, t1: 1.6 },
  { p: 'Prism', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0, t1: 1.9 },
]);
act('Talon Strike', 1.8, [
  { p: 'body', k: 'lift', a: 1.2, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'bump', t0: 0.3, t1: 1.0 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'bump', t0: 0.3, t1: 1.0 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'wave', f: 4, t0: 0, t1: 1.1 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'wave', f: 4, t0: 0, t1: 1.1 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 1.0, t1: 1.8 },
]);
act('Prism Screech', 2.2, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.1, c: 'wave', f: 11, t0: 0.4, t1: 1.9 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Prism', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Prism', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 2.2 },
]);
// ==== MODEL END
