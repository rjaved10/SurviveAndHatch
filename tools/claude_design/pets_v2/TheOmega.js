// META {"name":"The Omega","rarity":"Omega","egg":"Shadow","anim":"Dragon","accent":"#ff2a2a","bg":"#0c0709","cam":[15,9,-22],"look":[0,5.6,0.5]}
// ==== MODEL START
// THE OMEGA v3 (OMEGA) - BLOCK BUILT (BLOCK_GUIDE.md, strong-pet rules). The world-ender: an apocalyptic dark dragon
// god standing tall on two digitigrade legs, hunched forward like a boss about to charge, head thrust forward and low
// in a snarl. A stepped block warrior torso (broad V chest of plates, pinched waist, heavy hips) in black obsidian
// armour split by molten red + white-hot crack bars; stepped pauldrons with fans of slope spikes; clawed block arms;
// SIX narrow glowing slit eyes climbing the brow under angry lid plates; a huge crown of horns (great horns, side
// horns, jaw horns) banded with molten rings; jaws locked open on rows of fang slopes over a burning throat. FOUR
// enormous tattered wings (bar bones, torn membrane plates, glowing vein bars). A floating OMEGA CORE crystal in a
// hexagon socket in its chest. A long spiked tail of stepped bars ending in a crescent blade. Behind its head a HALO
// OF FLOATING SWORDS spins; red energy shards orbit it on a tilted ring.
const ARM = S(0x1b1920), ARM2 = S(0x28242f), ARM3 = S(0x0e0d12), MEM = S(0x861020), MEM2 = S(0x4e0912);
const TOOTH = S(0xeee6da), GR = G(0xff2222), GW = G(0xfff1e6), GO = G(0xff5a1a), DK = P(0x050405);
// block helpers: bar = a square block from a to b; tip = a slope spike from p pointing along dir;
// slitEye = a strong pet's narrow glowing slit under a heavy brow slab (sd = side, the slit slants down to the middle)
const bar = (parent, a, b, w, mat, h) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, d.length(), h ?? w), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  return m;
};
const tip = (parent, p, dir, len, w, mat, h) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const m = put(parent, slope(w, h ?? w, len), mat, [p[0] + d.x * len / 2, p[1] + d.y * len / 2, p[2] + d.z * len / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, -1), d);
  return m;
};
const slitEye = (parent, x, y, z, sd, glow, brow, s) => {
  s = s ?? 1;
  put(parent, box(0.62 * s, 0.3 * s, 0.06), P(0x0b0710), [x, y, z], [0, 0, sd * 0.3]);
  put(parent, box(0.5 * s, 0.13 * s, 0.06), G(glow), [x, y - 0.01, z - 0.035], [0, 0, sd * 0.3]);
  put(parent, box(0.2 * s, 0.07 * s, 0.05), G(0xffffff), [x - sd * 0.06 * s, y - 0.03 * s, z - 0.06], [0, 0, sd * 0.3]);
  put(parent, box(0.78 * s, 0.2 * s, 0.3), brow, [x + sd * 0.02, y + 0.22 * s, z + 0.05], [0, 0, sd * 0.42]);
};
const frame = (parent, at, rot) => {
  const g = new T.Group();
  const q = loc(parent, at);
  g.position.set(q[0], q[1], q[2]);
  if (rot) g.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
  parent.add(g);
  return g;
};
const crack = (parent, pts, w, hot) => { for (let i = 0; i < pts.length - 1; i++) bar(parent, pts[i], pts[i + 1], w || 0.09, hot && i % 3 === 1 ? GW : GR); };
const tri = (parent, a, b, c, mat, th) => { // a flat membrane plate (an extruded triangle)
  const t = (th || 0.09) / 2;
  const A = V(...loc(parent, a)), B = V(...loc(parent, b)), C2 = V(...loc(parent, c));
  const n = B.clone().sub(A).cross(C2.clone().sub(A)).normalize().multiplyScalar(t);
  const f = [A, B, C2].map((p) => p.clone().add(n)), k = [A, B, C2].map((p) => p.clone().sub(n));
  const pos = [];
  [f[0], f[1], f[2], k[0], k[2], k[1]].forEach((v) => pos.push(v.x, v.y, v.z));
  for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; [f[i], k[i], k[j], f[i], k[j], f[j]].forEach((v) => pos.push(v.x, v.y, v.z)); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  parent.add(new T.Mesh(g, mat));
};
const gem = (parent, at, n, r) => { // a molten diamond inlay (red, white-hot heart) facing along n
  const g = frame(parent, at);
  g.quaternion.setFromUnitVectors(V(0, 0, 1), V(n[0], n[1], n[2]).normalize());
  put(g, box(r * 1.5, r * 1.5, 0.16), ARM3, [0, 0, -0.04], [0, 0, Math.PI / 4]);
  put(g, box(r, r, 0.06), GR, [0, 0, 0.05], [0, 0, Math.PI / 4]); // (thin layers stacked ON the setting, were
  put(g, box(r * 0.4, r * 0.4, 0.04), GW, [0, 0, 0.09], [0, 0, Math.PI / 4]); // three thick blocks inside each other)
  return g;
};
// ================= BODY: a hunched, stepped armour torso leaning forward =================
//            y    halfW frontD backD  zOff
const hull = [[3.3, 1.15, 0.9, 1.05, 0.65], [4.0, 1.6, 1.15, 1.35, 0.6], [4.8, 1.3, 1.0, 1.15, 0.4], [5.6, 1.7, 1.3, 1.3, 0.1],
  [6.4, 2.2, 1.55, 1.45, -0.25], [7.1, 2.45, 1.45, 1.5, -0.45], [7.6, 1.8, 1.15, 1.3, -0.65], [7.9, 1.2, 0.9, 1.0, -0.85]];
for (let i = 0; i < hull.length - 1; i++) { // each band a block (and a narrower block for the rounded corners)
  const [y0, w0, f0, b0, z0] = hull[i], [y1, w1, f1, b1, z1] = hull[i + 1];
  const w = Math.max(w0, w1) * 0.95, f = Math.max(f0, f1) * 0.95, b = Math.max(b0, b1) * 0.95, zc = (z0 + z1) / 2 + (b - f) / 2;
  put(root, box(w * 2, y1 - y0 + 0.02, f + b), i % 2 ? ARM : ARM2, [0, (y0 + y1) / 2, zc]);
  // the rounded-corner block as a front + a back block, each sunk 0.05 into the band from its own side (was one block
  // stuck straight through the band, poking out top + bottom too)
  // (no front block on the top three bands: it ran through the chest plates that cover them)
  [-1, 1].forEach((s) => { if (s > 0 || i < 4) put(root, box(w * 2 - 0.5, y1 - y0, 0.2), ARM, [0, (y0 + y1) / 2, zc + s * ((f + b) / 2 + 0.05)]); });
}
// V chest plates meeting at a ridge, molten seams under them
[-1, 1].forEach((sd) => {
  // (plates, seams + cracks 0.1 further forward: the torso's corner blocks ran through the plates)
  const pf = frame(root, [sd * 0.9, 6.75, -2.1], [0.22, sd * 0.32, sd * 0.3]);
  put(pf, box(1.7, 1.2, 0.34), ARM2, [0, 0, 0]);
  put(pf, box(0.95, 0.14, 0.06), GR, [sd * 0.27, -0.6, -0.18]); // (a thin seam ON the plate's lower edge, shorter: was sunk in it + crossing the core's prongs)
  crack(root, [[sd * 0.5, 7.2, -2.3], [sd * 0.95, 6.95, -2.3], [sd * 1.2, 7.1, -2.18], [sd * 1.55, 6.75, -2.05]], 0.08, true);
});
// THE OMEGA CORE socket: a black hexagon block frame with four prongs, the crystal FLOATS in front of it
const CORE = [0, 5.4, -2.4];
put(root, box(1.4, 1.2, 0.3), ARM3, [0, 5.4, -1.62]);
put(root, box(1.0, 1.4, 0.3), ARM3, [0, 5.4, -1.62]);
put(root, box(0.9, 0.9, 0.32), GR, [0, 5.4, -1.68], [0, 0, Math.PI / 4]);
[[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([a, b]) => tip(root, [a * 0.6, 5.4 + b * 0.6, -1.75], [a * 0.15, b * 0.15, -1], 0.75, 0.2, ARM2));
put(root, box(0.5, 1.1, 0.5), GR, CORE, [0, Math.PI / 4, 0]);
tip(root, [0, 5.95, -2.4], [0, 1, 0], 0.45, 0.35, GR, 0.35);
tip(root, [0, 4.85, -2.4], [0, -1, 0], 0.45, 0.35, GR, 0.35);
put(root, box(0.26, 0.9, 0.26), GW, CORE, [0, Math.PI / 4, 0]);
for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; put(root, box(0.1, 0.1, 0.1), GO, [Math.cos(a) * 0.8, 5.4 + Math.sin(a) * 0.8, -2.4]); }
// abs: two columns of plates tapering into the waist, glowing seams between
for (let i = 1; i < 4; i++) {
  const y = 5.25 - i * 0.48, w = 0.66 - i * 0.05, z = -1.68 + i * 0.12;
  [-1, 1].forEach((sd) => put(root, box(w, 0.38, 0.24), ARM2, [sd * (w / 2 + 0.06), y, z]));
  put(root, box(0.07, 0.42, 0.12), i % 2 ? GR : GW, [0, y, z - 0.08]);
  put(root, box(1.3 - i * 0.1, 0.05, 0.1), GR, [0, y - 0.22, z - 0.06]);
}
[-1, 1].forEach((sd) => { // rib bands round the flanks + molten cracks down the sides
  for (let k = 0; k < 3; k++) put(root, box(0.24, 0.26, 1.7), ARM2, [sd * (2.18 - k * 0.25), 6.0 - k * 0.42, 0.0]);
  crack(root, [[sd * 2.36, 6.9, 0.2], [sd * 2.13, 6.3, 0.55], [sd * 1.82, 5.7, 0.3], [sd * 1.72, 5.1, 0.75], [sd * 1.42, 4.5, 0.5], [sd * 1.55, 3.9, 0.9]], 0.1, true);
  crack(root, [[sd * 2.0, 6.6, 1.25], [sd * 1.7, 6.0, 1.45], [sd * 1.45, 5.3, 1.4], [sd * 1.35, 4.7, 1.55]], 0.09, true);
});
[-1, 1].forEach((sd) => { // heavy stepped pauldrons with a fan of spikes + glowing trim
  put(root, box(1.8, 1.0, 2.0), ARM2, [sd * 2.4, 7.35, -0.45], [0, 0, -sd * 0.35]);
  put(root, box(1.3, 0.5, 1.6), ARM2, [sd * 2.25, 7.85, -0.45], [0, 0, -sd * 0.35]);
  // the trim lip: same tilt as the pauldron, laid right under it (was tilted differently, cutting across its bottom)
  put(root, box(1.9, 0.2, 2.1), ARM3, [sd * 2.48, 6.72, -0.45], [0, 0, -sd * 0.35]);
  put(root, box(1.2, 0.07, 0.08), GR, [sd * 2.48, 6.72, -1.52], [0, 0, -sd * 0.35]);
  gem(root, [sd * 2.45, 7.4, -1.47], [sd * 0.35, 0.25, -1], 0.36);
  for (let k = 0; k < 4; k++) {
    const len = 1.25 - k * 0.15, b = [sd * (2.5 + k * 0.1), 7.95 - k * 0.12, -0.95 + k * 0.38], d = [sd * 0.75, 1, 0.15 + k * 0.12];
    tip(root, b, d, len, 0.4, k % 2 ? ARM : ARM3);
    const n = Math.hypot(...d);
    tip(root, [b[0] + d[0] / n * len * 0.75, b[1] + d[1] / n * len * 0.75, b[2] + d[2] / n * len * 0.75], d, len * 0.3, 0.14, GR);
  }
});
for (let k = 0; k < 10; k++) { // the collar: a ring of jagged upturned slope plates round the neck
  const a = (k / 10) * Math.PI * 2, x = Math.cos(a) * 1.3, z = Math.sin(a) * 1.0 - 0.8;
  tip(root, [x, 7.8, z], [Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5], k % 2 ? 0.75 : 0.55, 0.55, k % 2 ? ARM3 : ARM2, 0.16);
}
for (let i = 0; i < 6; i++) { // back: dorsal plates + spikes, glowing joins
  const y = 6.3 - i * 0.62, z = 1.55 + (i > 2 ? 0.05 : 0);
  put(root, box(1.15 - i * 0.07, 0.48, 0.3), ARM2, [0, y, z], [-0.35, 0, 0]);
  tip(root, [0, y + 0.1, z + 0.15], [0, 0.4, 1], 1.0 - i * 0.08, 0.4, i % 2 ? ARM : ARM3);
  put(root, box(0.1, 0.07, 0.32), GR, [0, y - 0.3, z + 0.05]);
}
[-1, 1].forEach((sd) => { // a belt of hip plates with a glowing buckle
  put(root, box(1.05, 0.75, 0.3), ARM2, [sd * 0.78, 3.75, -0.72], [0.12, sd * 0.4, 0]);
  crack(root, [[sd * 0.4, 4.0, -0.92], [sd * 0.75, 3.75, -0.95], [sd * 1.1, 3.95, -0.8]], 0.08, true);
});
put(root, box(0.5, 0.5, 0.2), GR, [0, 3.85, -0.88], [0, 0, Math.PI / 4]);
// ---- NECK: thick stepped bars, jutting forward
const NP = [[0, 7.4, -0.75], [0, 7.75, -1.6], [0, 7.6, -2.35]];
bar(root, NP[0], NP[1], 1.85, ARM); bar(root, NP[1], NP[2], 1.6, ARM);
put(root, box(1.75, 1.75, 1.75), ARM, NP[1]);
NP.slice(1).forEach((p) => {
  put(root, box(1.0, 0.24, 0.6), ARM2, [p[0], p[1] - 0.85, p[2]], [0.2, 0, 0]); // throat plates
  tip(root, [p[0], p[1] + 0.8, p[2] + 0.1], [0, 1, 0.55], 0.75, 0.32, ARM3);
  put(root, box(0.8, 0.05, 0.3), GR, [p[0], p[1] - 0.99, p[2] + 0.18]);
});
// ================= HEAD (forward + low, jaws locked open in a snarl) =================
const HC = [0, 7.95, -3.25];
const head = joint('Head', [0, 7.65, -2.2], { type: 'move', axis: [0, 1, 0], amp: 0.1, speed: 0.8 });
const hd = frame(head, HC, [-0.06, 0, 0]);
hd.scale.setScalar(1.2);
put(hd, box(2.3, 1.9, 2.3), ARM, [0, 0.1, 0.3]); // skull
put(hd, box(1.9, 0.3, 1.9), ARM2, [0, 1.1, 0.35]);
put(hd, box(1.4, 0.7, 2.1), ARM, [0, 0.12, -1.35]); // upper snout, stepping down + narrower
put(hd, box(1.0, 0.55, 0.8), ARM, [0, 0.12, -2.6]);
tip(hd, [0, 0.12, -3.0], [0, -0.2, -1], 0.35, 0.8, ARM, 0.5);
put(hd, box(1.8, 0.32, 1.1), ARM3, [0, 0.82, -0.6], [-0.12, 0, 0]); // brow ridge
put(hd, box(0.6, 0.2, 1.62), ARM2, [0, 0.55, -1.94]); // snout ridge plate (ends at the forehead crystal, was through it)
tip(hd, [0, 0.4, -2.65], [0, 1, -0.45], 0.7, 0.36, ARM3); // nose horn
tip(hd, [0, 0.6, -1.85], [0, 1, -0.1], 0.45, 0.26, ARM3);
crack(hd, [[0, 0.68, -2.3], [0.12, 0.68, -1.6], [-0.1, 0.68, -1.0], [0.1, 0.98, -0.5]], 0.08, true);
[-1, 1].forEach((sd) => {
  put(hd, box(0.1, 0.05, 0.3), DK, [sd * 0.24, 0.41, -2.65], [0, sd * 0.4, 0]); // nostril slits
  tip(hd, [sd * 0.5, 0.3, -2.4], [sd * 0.5, 0.6, -0.4], 0.35, 0.14, ARM3); // snout barbs
});
// THE JAW: dropped wide open
const JH = [0, -0.3, -0.15], JA = -0.5;
const jdir = [0, Math.sin(JA), -Math.cos(JA)], jup = [0, Math.cos(JA), Math.sin(JA)];
const jp = (d, x, u) => [x, JH[1] + jdir[1] * d + jup[1] * (u || 0), JH[2] + jdir[2] * d + jup[2] * (u || 0)];
put(hd, box(1.2, 0.36, 2.3), ARM2, jp(1.15, 0, -0.05), [JA, 0, 0]);
put(hd, box(0.95, 0.08, 1.9), GO, jp(1.05, 0, 0.15), [JA, 0, 0]); // burning tongue / jaw floor
put(hd, box(0.8, 0.3, 0.6), ARM3, jp(1.9, 0, -0.3), [JA, 0, 0]); // chin plate
tip(hd, jp(2.0, 0, -0.35), [0, -0.6, -1], 0.5, 0.26, ARM3); // chin spike
put(hd, box(1.0, 0.8, 0.5), GO, [0, -0.3, -0.85]); // the burning throat
put(hd, box(0.5, 0.4, 0.3), GW, [0, -0.3, -1.05]);
put(hd, box(1.0, 0.08, 1.17), GR, [0, -0.22, -1.765]); // palate (ends at the throat glow, was run through it)
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 6; k++) { // rows of fangs (big at the front)
    const z = -0.6 - k * 0.36, x = sd * (0.55 - k * 0.02), big = k === 5 || k === 2;
    tip(hd, [x, -0.22, z], [sd * 0.05, -1, -0.12], big ? 0.75 : 0.42, big ? 0.2 : 0.14, TOOTH);
    tip(hd, jp(0.5 + k * 0.3, sd * (0.46 - k * 0.015), 0.18), [0, jup[1], jup[2]], k === 4 ? 0.62 : 0.36, k === 4 ? 0.18 : 0.13, TOOTH);
  }
  // SIX EYES: three narrow glowing slits a side climbing back up the brow, each under an angry plate
  [[0.62, 0.42, -1.0, 1.0], [0.92, 0.6, -0.86, 0.8], [1.15, 0.78, -0.7, 0.62]].forEach(([x, y, z, s]) => {
    put(hd, box(0.7 * s, 0.32 * s, 0.1), DK, [sd * x, y, z - 0.02], [0, -sd * 0.35, sd * 0.32]);
    put(hd, box(0.58 * s, 0.14 * s, 0.05), GR, [sd * x, y - 0.01, z - 0.085], [0, -sd * 0.35, sd * 0.32]); // (thin layers ON the socket)
    put(hd, box(0.28 * s, 0.07 * s, 0.04), GW, [sd * (x - 0.06), y - 0.02, z - 0.12], [0, -sd * 0.35, sd * 0.32]);
    put(hd, box(0.85 * s, 0.16, 0.36), ARM2, [sd * x, y + 0.24 * s, z], [0, -sd * 0.35, sd * 0.48]); // angry lid plate
  });
  for (let k = 0; k < 3; k++) tip(hd, [sd * 1.15, 0.0 - k * 0.28, 0.15 + k * 0.2], [sd * 0.9, -0.15 - k * 0.2, 0.8], 1.05 - k * 0.22, 0.32, k === 0 ? ARM3 : ARM2); // cheek blades
  crack(hd, [[sd * 1.18, 0.45, -0.3], [sd * 1.18, 0.15, 0.25], [sd * 1.18, -0.15, 0.55]], 0.07, true);
  // THE CROWN OF HORNS: great horns (molten bands, white-hot tips), side horns, jaw horns
  const h1 = [[sd * 0.65, 1.1, 0.0], [sd * 1.15, 1.6, 0.35], [sd * 1.55, 2.45, 0.9], [sd * 1.6, 3.15, 1.75]];
  for (let i = 0; i < h1.length - 1; i++) {
    const w = 0.7 - i * 0.18;
    bar(hd, h1[i], h1[i + 1], w, ARM3);
    if (i > 0) { // knuckle + molten ring turned ALONG the horn (were square to the world, cutting across it)
      const d = V(...h1[i + 1]).sub(V(...h1[i - 1])).normalize(), at = (k) => [h1[i][0] + d.x * k, h1[i][1] + d.y * k, h1[i][2] + d.z * k];
      bar(hd, at(-(w + 0.06) / 2), at((w + 0.06) / 2), w + 0.2, ARM3);
      bar(hd, at(-0.05), at(0.05), w + 0.28, GR);
    }
    tip(hd, h1[i + 1], [sd * 0.6, 0.2, -0.6], 0.45 - i * 0.08, 0.16, ARM2); // jagged barbs
  }
  tip(hd, h1[3], [sd * 0.05, 0.4, 1], 0.45, 0.18, GW);
  const h2 = [[sd * 1.05, 0.45, 0.35], [sd * 1.75, 0.75, 0.6], [sd * 2.45, 1.35, 0.9], [sd * 2.75, 2.1, 1.35]];
  for (let i = 0; i < h2.length - 1; i++) { bar(hd, h2[i], h2[i + 1], 0.5 - i * 0.13, ARM3); if (i === 1) { const d = V(...h2[2]).sub(V(...h2[1])).normalize().multiplyScalar(0.06); bar(hd, [h2[2][0] - d.x, h2[2][1] - d.y, h2[2][2] - d.z], [h2[2][0] + d.x, h2[2][1] + d.y, h2[2][2] + d.z], 0.45, GR); } } // (a band round the horn, was a flat slab across it)
  tip(hd, h2[3], [sd * 0.3, 1, 0.5], 0.35, 0.14, GW);
  const h3 = [[sd * 0.95, -0.25, 0.55], [sd * 1.35, -0.55, 1.1], [sd * 1.52, -0.95, 1.4]]; // (a touch shorter: its end was stuck in the chest)
  bar(hd, h3[0], h3[1], 0.36, ARM2); bar(hd, h3[1], h3[2], 0.24, ARM2);
  tip(hd, h3[2], [0, -1, 0.5], 0.3, 0.16, ARM2);
});
for (let k = 0; k < 5; k++) { // the jagged crest + a forehead crystal
  const b = [0, 1.2 - k * 0.04, -0.3 + k * 0.38], d = [0, 1, 0.45 + k * 0.2], len = (k % 2 ? 0.8 : 1.2) - k * 0.08;
  tip(hd, b, d, len, 0.3, k % 2 ? ARM2 : ARM3);
  const n = Math.hypot(...d);
  tip(hd, [b[0], b[1] + d[1] / n * len * 0.75, b[2] + d[2] / n * len * 0.75], d, len * 0.3, 0.12, GR);
}
put(hd, box(0.28, 0.5, 0.14), GR, [0, 0.62, -1.0], [0, 0, Math.PI / 4]);
put(hd, box(0.12, 0.22, 0.14), GW, [0, 0.62, -1.04], [0, 0, Math.PI / 4]);
// ================= ARMS (clawed, armoured; hang forward ready to strike) =================
[-1, 1].forEach((sd) => {
  const A = joint(sd < 0 ? 'ArmN' : 'ArmP', [sd * 2.35, 7.0, -0.55], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.1, phase: sd > 0 ? 0 : Math.PI });
  const sh = [sd * 2.55, 6.9, -0.6], el = [sd * 3.15, 5.4, -0.8], wr = [sd * 3.1, 4.55, -2.25];
  bar(A, sh, el, 1.0, ARM);
  put(A, box(0.95, 0.95, 0.95), ARM2, el);
  tip(A, el, [sd * 0.3, -0.2, 1], 0.75, 0.3, ARM3); // elbow spike
  bar(A, el, wr, 0.85, ARM);
  put(A, box(0.6, 0.3, 1.3), ARM2, [sd * 3.55, 5.0, -1.5], [-0.55, 0, 0]); // forearm plate
  crack(A, [[sd * 3.62, 5.35, -1.05], [sd * 3.62, 5.0, -1.5], [sd * 3.62, 4.7, -1.9]], 0.07, true);
  [0, 1].forEach((k) => tip(A, [sd * 3.6, 5.1 - k * 0.4, -1.2 - k * 0.5], [sd, 0.5, 0.6], 0.5, 0.2, ARM3)); // forearm blades
  gem(A, [el[0] + sd * 0.5, el[1], el[2] - 0.1], [sd * 0.9, 0, -0.5], 0.3);
  put(A, box(1.0, 0.75, 1.0), ARM, [sd * 3.1, 4.35, -2.5]); // hand + four long talons, white-hot at the root
  [-1.5, -0.5, 0.5, 1.5].forEach((k) => {
    const b = [sd * 3.1 + k * 0.24, 4.2 - Math.abs(k) * 0.05, -3.0];
    tip(A, b, [k * 0.3, -0.5, -1], 1.05 - Math.abs(k) * 0.1, 0.22, ARM3);
    put(A, box(0.14, 0.14, 0.14), GR, [b[0], b[1] + 0.16, b[2] - 0.05]); // (on the knuckle above the talon, was half inside the hand)
  });
  tip(A, [sd * 2.6, 4.45, -2.6], [-sd * 0.8, -0.3, -0.6], 0.6, 0.2, ARM3); // thumb claw
});
// ================= LEGS (thick, digitigrade, taloned; haunches proud of the hips) =================
[-1, 1].forEach((sd) => {
  const X = sd * 1.75;
  const L = joint(sd < 0 ? 'LegBN' : 'LegBP', [X, 4.75, 0.55], { type: 'leg', phase: sd });
  put(L, box(1.6, 2.4, 2.0), ARM, [X, 3.55, 0.55]); // haunch
  put(L, box(1.3, 0.5, 1.6), ARM2, [sd * 2.0, 4.55, 0.6], [0, 0, -sd * 0.5]); // hip plate
  crack(L, [[sd * 2.58, 4.2, 0.2], [sd * 2.58, 3.7, 0.6], [sd * 2.58, 3.15, 0.3], [sd * 2.58, 2.6, 0.7]], 0.08, true);
  bar(L, [X, 3.0, 0.3], [X, 2.15, -0.55], 1.1, ARM); // thigh -> knee
  put(L, box(0.95, 0.9, 0.9), ARM2, [X, 2.2, -0.75]); // knee plate
  gem(L, [X, 2.2, -1.22], [0, 0.1, -1], 0.34);
  tip(L, [X, 2.6, -1.0], [0, 0.8, -1], 0.5, 0.24, ARM3);
  gem(L, [sd * 2.57, 3.5, 0.95], [sd, 0, -0.15], 0.38);
  bar(L, [X, 2.15, -0.55], [X, 0.95, 0.55], 0.82, ARM); // shin -> ankle
  put(L, box(0.5, 1.0, 0.25), ARM2, [X, 1.6, -0.3], [0.8, 0, 0]); // shin guard
  crack(L, [[X + sd * 0.43, 1.9, -0.35], [X + sd * 0.43, 1.55, -0.05], [X + sd * 0.43, 1.2, 0.25]], 0.07, true);
  bar(L, [X, 0.95, 0.55], [X, 0.45, -0.15], 0.72, ARM);
  put(L, box(0.85, 0.75, 0.85), ARM2, [X, 1.0, 0.62]);
  tip(L, [X, 1.0, 1.0], [0, 0.4, 1], 0.6, 0.24, ARM3); // heel spur
  put(L, box(1.35, 0.5, 1.75), ARM2, [X, 0.25, -0.45]); // foot
  put(L, box(1.0, 0.06, 0.08), GR, [X, 0.52, -1.36]);
  for (let k = -1; k <= 1; k++) {
    tip(L, [X + k * 0.4, 0.25, -1.3], [k * 0.15, -0.38, -1], 0.75, 0.28, ARM3);
    put(L, box(0.14, 0.14, 0.14), GR, [X + k * 0.4, 0.42, -1.34]);
  }
});
// ================= TAIL (long, spiked, molten-banded stepped bars, a crescent blade at the end) =================
const tail = joint('Tail', [0, 3.75, 1.35], { type: 'move', axis: [0, 1, 0], amp: 0.18, speed: 1.1 });
const TK = [[0, 3.75, 1.35], [0.15, 2.75, 2.9], [0.9, 1.6, 4.5], [2.3, 1.05, 5.6], [3.9, 1.2, 5.9], [5.0, 1.9, 5.45]];
const tp = [];
TK.forEach((p, i) => { tp.push(p); if (i < TK.length - 1) tp.push([(p[0] + TK[i + 1][0]) / 2, (p[1] + TK[i + 1][1]) / 2, (p[2] + TK[i + 1][2]) / 2]); });
for (let i = 0; i < tp.length - 1; i++) {
  const r = 0.9 - (0.7 * i) / (tp.length - 1);
  // the bars end just inside the knuckles (they ran right through them); each knuckle is turned along the tail and a
  // bit bigger than the bars so it caps both bar ends (was square to the world: the turned bars poked out its sides)
  const hk = (j) => (j > 0 && j < tp.length - 1 ? (0.9 - (0.7 * j) / (tp.length - 1)) * 0.5 + 0.01 : 0);
  const bd = V(tp[i + 1][0] - tp[i][0], tp[i + 1][1] - tp[i][1], tp[i + 1][2] - tp[i][2]).normalize();
  const ba = [tp[i][0] + bd.x * hk(i), tp[i][1] + bd.y * hk(i), tp[i][2] + bd.z * hk(i)];
  const bb = [tp[i + 1][0] - bd.x * hk(i + 1), tp[i + 1][1] - bd.y * hk(i + 1), tp[i + 1][2] - bd.z * hk(i + 1)];
  bar(tail, ba, bb, r * 1.8, i % 2 ? ARM2 : ARM);
  const kd = i > 0 ? V(tp[i + 1][0] - tp[i - 1][0], tp[i + 1][1] - tp[i - 1][1], tp[i + 1][2] - tp[i - 1][2]).normalize() : null;
  const along = (k) => [[tp[i][0] - kd.x * k, tp[i][1] - kd.y * k, tp[i][2] - kd.z * k], [tp[i][0] + kd.x * k, tp[i][1] + kd.y * k, tp[i][2] + kd.z * k]];
  if (i > 0) bar(tail, ...along(r * 0.5 + 0.06), r * 1.8 + 0.14, ARM);
  if (i % 2 === 1) {
    const len = 0.85 - i * 0.04;
    tip(tail, [tp[i][0], tp[i][1] + r * 0.8, tp[i][2]], [0, 1, 0.35], len, 0.34, ARM3);
    tip(tail, [tp[i][0], tp[i][1] + r * 0.8 + len * 0.7, tp[i][2] + len * 0.25], [0, 1, 0.35], len * 0.32, 0.12, GR);
  }
  if (i % 3 === 1) bar(tail, ...along(0.06), r * 1.8 + 0.22, GR); // molten band round the knuckle
}
const TT = tp[tp.length - 1];
for (let i = 0; i < 9; i++) { // the crescent blade: stepped blocks along an arc, a glowing edge
  const a = -0.45 + (i / 8) * (Math.PI + 0.9), s = 1 - Math.abs(i - 4) * 0.14;
  const c = [TT[0] + Math.cos(a) * 1.2 * 0.8, TT[1] + 0.3 + Math.sin(a) * 1.2, TT[2] - Math.cos(a) * 1.2 * 0.6];
  put(tail, box(0.55 * s + 0.12, 0.45, 0.24), ARM3, c, [0, 0.95, a + Math.PI / 2]);
  put(tail, box(0.45 * s + 0.1, 0.12, 0.2), GR, [TT[0] + Math.cos(a) * 1.47 * 0.8, TT[1] + 0.3 + Math.sin(a) * 1.47, TT[2] - Math.cos(a) * 1.47 * 0.6], [0, 0.95, a + Math.PI / 2]);
}
put(tail, box(0.8, 0.8, 0.8), ARM2, TT, [0.785, 0.785, 0]);
// ================= FOUR ENORMOUS TATTERED WINGS =================
const wing = (name, sd, sh, rot, sc, motion) => {
  const w = joint(name, sh, motion);
  const g = new T.Group(); g.rotation.set(rot[0], sd * rot[1], sd * rot[2]); g.scale.setScalar(sc); w.add(g);
  const X = (p) => [sd * p[0], p[1], p[2]];
  const S0 = X([0, 0, 0]), E = X([2.1, 1.9, 0]), W = X([4.2, 3.2, 0]);
  const TW = [[7.3, 3.7, 0], [7.0, 1.1, 0], [6.0, -1.1, 0], [4.3, -2.5, 0], [2.2, -2.8, 0]], tipsW = TW.map(X);
  const notch = (a, b, k) => [(a[0] + b[0]) / 2 * 0.78 + W[0] * 0.22, (a[1] + b[1]) / 2 * 0.78 + W[1] * 0.22 - 0.1 * k, 0];
  for (let i = 0; i < tipsW.length - 1; i++) {
    const n = notch(tipsW[i], tipsW[i + 1], i % 2);
    const ra = [tipsW[i][0] * 0.7 + n[0] * 0.3 + sd * 0.12, tipsW[i][1] * 0.7 + n[1] * 0.3 - 0.15, 0];
    const rb = [tipsW[i + 1][0] * 0.7 + n[0] * 0.3 - sd * 0.1, tipsW[i + 1][1] * 0.7 + n[1] * 0.3 + 0.12, 0];
    tri(g, W, tipsW[i], ra, i % 2 ? MEM : MEM2);
    tri(g, W, ra, n, i % 2 ? MEM2 : MEM);
    tri(g, W, n, rb, i % 2 ? MEM : MEM2);
    tri(g, W, rb, tipsW[i + 1], i % 2 ? MEM2 : MEM);
  }
  tri(g, S0, E, W, MEM2); tri(g, S0, W, tipsW[4], MEM); tri(g, S0, tipsW[4], X([0.6, -1.9, 0]), MEM2);
  bar(g, S0, E, 0.7, ARM); bar(g, E, W, 0.55, ARM);
  put(g, box(0.75, 0.75, 0.75), ARM2, E); put(g, box(0.7, 0.7, 0.7), ARM2, W);
  [-1, 1].forEach((s) => put(g, box(0.36, 0.36, 0.06), GR, [W[0], W[1], s * 0.365])); // glow caps on the wrist (was one bar through it)
  tip(g, W, [sd * 0.25, 1, 0], 1.1, 0.36, ARM3); // wrist talon
  tip(g, E, [-sd * 0.25, 1, 0], 0.75, 0.3, ARM3);
  tip(g, X([1.05, 0.95, 0]), [-sd * 0.3, 1, 0], 0.5, 0.22, ARM3);
  tip(g, X([3.15, 2.55, 0]), [-sd * 0.2, 1, 0], 0.55, 0.22, ARM3);
  tipsW.forEach((t) => {
    bar(g, W, t, 0.24, ARM);
    tip(g, t, [t[0] - W[0], t[1] - W[1], 0], 0.7, 0.2, ARM3);
  });
  // glowing veins laid on both faces of the membrane, SPLIT where they meet a bone (they ran straight through the
  // finger bones + knuckles): each vein segment is cut into the stretches that stay clear of every bone
  const BONES = [[[0, 0], [2.1, 1.9], 0.35], [[2.1, 1.9], [4.2, 3.2], 0.28], [[2.1, 1.9], [2.1, 1.9], 0.53], [[4.2, 3.2], [4.2, 3.2], 0.5]]
    .concat(TW.map((t) => [[4.2, 3.2], t, 0.12]));
  const segD = (q, a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
    const u = L2 ? Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / L2)) : 0;
    return Math.hypot(q[0] - a[0] - dx * u, q[1] - a[1] - dy * u);
  };
  const vein = (pts, mat, zz) => [zz || 0.072, -(zz || 0.072)].forEach((z) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], at = (u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), N = 48;
      let u0 = null;
      for (let j = 0; j <= N; j++) {
        const free = BONES.every(([p0, p1, r]) => segD(at(j / N), p0, p1) > r + 0.1);
        if (free && u0 === null) u0 = j / N;
        if ((!free || j === N) && u0 !== null) {
          const u1 = free ? 1 : (j - 1) / N;
          if ((u1 - u0) * len > 0.15) { const p = at(u0), q = at(u1); bar(g, X([p[0], p[1], z]), X([q[0], q[1], z]), 0.11, mat || GR, 0.06); }
          u0 = null;
        }
      }
    }
  });
  vein([[0.9, 0.4], [1.9, 0.0], [2.7, 0.5], [3.5, -0.4], [4.4, 0.0], [5.3, -0.9]]);
  vein([[3.2, 1.9], [3.9, 1.3], [4.7, 1.7], [5.6, 1.1], [6.3, 1.6]]);
  vein([[1.3, -0.8], [1.9, -1.5], [2.7, -1.2], [3.1, -2.0]]);
  vein([[4.47, -0.16], [4.6, -0.9], [4.3, -1.5]], GW); // (starts just off the red vein, was laid over its end)
  [[5.4, 2.4, 0.4], [3.6, -1.2, 0.34], [2.2, -0.3, 0.3]].forEach(([x, y, r]) => [0.062, -0.062].forEach((z) => put(g, box(r, r, 0.04), GO, X([x, y, z]), [0, 0, Math.PI / 4])));
};
wing('WingN', -1, [-1.15, 7.55, 0.95], [0.12, -0.5, 0.05], 1.15, { type: 'wing', sd: -1 });
wing('WingP', 1, [1.15, 7.55, 0.95], [0.12, -0.5, 0.05], 1.15, { type: 'wing', sd: 1 });
wing('WingN2', -1, [-1.15, 6.3, 1.25], [0.0, -0.72, -0.28], 0.8, { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 1.8, phase: 0 });
wing('WingP2', 1, [1.15, 6.3, 1.25], [0.0, -0.72, -0.28], 0.8, { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 1.8, phase: Math.PI });
// ================= THE HALO OF FLOATING SWORDS (an upright ring behind the head, spinning) =================
const HLC = [0, 9.25, 1.15];
const HN = V(0, -0.22, -1).normalize();
const halo = joint('Halo', HLC, { type: 'move', axis: [0, +HN.y.toFixed(4), +HN.z.toFixed(4)], spin: 1.0 });
const hf = frame(halo, HLC);
hf.quaternion.setFromUnitVectors(V(0, 0, 1), HN); // local XY = the ring's plane
// (the rings now sit in a layer BEHIND the swords - the hilts + pommels rest on the red ring, the white ring runs behind
// the crossguards - they used to run straight through the hilts; the beads are slabs on the red ring's face between
// the swords instead of cubes threaded on it)
const ringB = (r, w, mat, n, z) => { for (let k = 0; k < n; k++) { const a0 = (k / n) * Math.PI * 2, a1 = ((k + 1) / n) * Math.PI * 2; bar(hf, [Math.cos(a0) * r, Math.sin(a0) * r, z], [Math.cos(a1) * r, Math.sin(a1) * r, z], w, mat); } };
ringB(1.3, 0.2, GR, 16, -0.15); ringB(1.62, 0.09, GW, 16, -0.1); ringB(1.17, 0.09, GO, 12, -0.15);
for (let k = 0; k < 10; k++) put(hf, box(0.26, 0.26, 0.06), k % 2 ? GW : ARM3, [Math.cos((k + 0.5) * Math.PI / 5) * 1.3, Math.sin((k + 0.5) * Math.PI / 5) * 1.3, -0.03], [0, 0, Math.PI / 4]);
for (let k = 0; k < 10; k++) {
  const a = (k / 10) * Math.PI * 2;
  const s = frame(hf, [0, 0, 0], [0, 0, a - Math.PI / 2]); // local +Y points outward along this sword
  const Ls = k % 2 ? 1.15 : 1.55;
  put(s, box(0.55, 0.12, 0.14), ARM2, [0, 1.62, 0]); // crossguard
  put(s, box(0.1, 0.07, 0.04), GR, [0, 1.62, 0.08]);
  put(s, box(0.14, 0.26, 0.12), ARM3, [0, 1.44, 0]); // hilt (thinner than the guard: their faces fought)
  put(s, box(0.16, 0.16, 0.16), GR, [0, 1.28, 0], [0, 0, Math.PI / 4]); // pommel
  put(s, box(0.36, Ls, 0.1), ARM3, [0, 1.68 + Ls * 0.5, 0]); // blade
  [-1, 1].forEach((f) => put(s, box(0.12, Ls * 0.8, 0.04), GR, [0, 1.7 + Ls * 0.42, f * 0.06])); // glowing fuller, laid on both faces (was one bar through the blade)
  tip(s, [0, 1.68 + Ls, 0], [0, 1, 0], 0.4, 0.36, ARM3, 0.1);
  [-1, 1].forEach((f) => put(s, box(0.1, 0.12, 0.04), GW, [0, 1.6 + Ls, f * 0.06])); // (on the blade faces, was through the tip)
}
// ================= ORBITING RED ENERGY SHARDS (a second ring, tilted, spinning the other way) =================
const EC = [0, 5.6, 0.2];
const EN = V(0.3, 1, -0.25).normalize();
const nrg = joint('Energy', EC, { type: 'move', axis: [+EN.x.toFixed(4), +EN.y.toFixed(4), +EN.z.toFixed(4)], spin: -0.7 });
const ef = frame(nrg, EC);
ef.quaternion.setFromUnitVectors(V(0, 1, 0), EN); // local XZ = the orbit plane
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2 + 0.2, R = 4.6 + (k % 2) * 0.3, y = (k % 3 - 1) * 0.25;
  const p = [Math.cos(a) * R, y, Math.sin(a) * R];
  const s = 0.3 + (k % 3) * 0.06;
  put(ef, box(s, s * 2.6, s), GR, p, [0.3 * k, a, 0.4]);
  put(ef, box(s * 0.5, s * 0.5, s * 0.5), GW, [p[0] * 1.06, p[1] + 0.7, p[2] * 1.06], [0.785, a, 0.785]);
}
// ================= VFX (6) =================
const MOUTH = [0, HC[1] - 0.5, HC[2] - 1.6];
fx('Head', MOUTH, 'flame', { color: 0xff3a12, color2: 0xfff0b0, rate: 18, size: [0.6, 0.1], speed: [1.2, 2.2], spread: 18, accel: [0, 1.6, -0.6], light: 8 });
fx('body', [0, 5.6, 0.2], 'embers', { onPart: true, color: 0xff2a14, color2: 0xffe0b0, rate: 16, size: [0.2, 0], speed: [0.5, 1.2] });
fx('Halo', HLC, 'lightning', { color: 0xff2a2a, color2: 0xffffff, rate: 12, size: [0.36, 0.1], speed: [3, 5.5], light: 6 });
fx('body', [0, 6.0, 0], 'aura', { onPart: true, color: 0xff1a2e, color2: 0x1a0006, rate: 4, size: [1.6, 2.6] });
fx('body', [0, 7.9, 1.6], 'souls', { color: 0xff2a3a, color2: 0x2a0008, rate: 10, size: [0.42, 0], spread: 70, speed: [0.6, 1.2], accel: [0, 1.6, 0.4] });
fx('body', CORE, 'glitter', { color: 0xffffff, color2: 0xff2a2a, rate: 12, size: [0.2, 0], speed: [0.4, 0.9], light: 5 });
const HAX = [0, +HN.y.toFixed(4), +HN.z.toFixed(4)];
// ---- ITS OWN TRICKS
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
