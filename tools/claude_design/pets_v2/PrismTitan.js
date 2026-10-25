// META {"name":"Prism Titan","rarity":"Eternal","egg":"Crystal","anim":"Titan","accent":"#5ff2ff","bg":"#070a14","cam":[15,9.5,-21],"look":[0,5.6,0]}
// ==== MODEL START
// PRISM TITAN v3 (ETERNAL) - BLOCK BUILT (BLOCK_GUIDE.md). The ancient guardian colossus of the crystal deep: a
// towering knight-golem of dark slate stone blocks - hips, waist, a torso stepping out into a broad V chest and
// shoulder line - split everywhere by glowing ice-cyan seams. Great clusters of amethyst + ice CRYSTAL blocks (dark
// crystals and glowing ones, capped like brick shards) burst from its stone pauldrons and spine. Its faceless block
// helm (brow band, cheek guards, gorget) glares through a single burning T-shaped visor under angled brows and a crown
// of crystal spires. A huge PRISM CORE blazes in its chest in a diamond frame with light rays. Its left arm ends in a
// stone fist sprouting crystals, its right forearm grows into a massive glowing crystal BLADE. Pillar legs with
// knee plates + knee crystals and wide feet. A halo of crystal shards turns behind its head and ancient glowing
// rune-stones circle its waist.
const ST = S(0x2a2f45), ST2 = S(0x1b1f2e), ST3 = S(0x3a4058), CRY = S(0x3a2a6a), CRY2 = S(0x1f4a6a), CRY3 = S(0x55408f);
const DARK = P(0x04060c);
const GI = G(0x5ff2ff), GV = G(0xb56bff), GW = G(0xeafcff);
const Q = Math.PI / 4;
// a crystal shard block from base, tilted by r = [rx, rz], with a smaller cap block at its end; returns the tip
const xtal = (parent, base, r, len, w, mat) => {
  const e = new T.Euler(r[0], Q, r[1]);
  const d = V(0, 1, 0).applyEuler(e);
  put(parent, box(w, len, w), mat, [base[0] + d.x * len / 2, base[1] + d.y * len / 2, base[2] + d.z * len / 2], [r[0], Q, r[1]]);
  put(parent, box(w * 0.55, len * 0.28, w * 0.55), mat, [base[0] + d.x * len * 1.08, base[1] + d.y * len * 1.08, base[2] + d.z * len * 1.08], [r[0], Q, r[1]]);
  return [base[0] + d.x * len * 1.2, base[1] + d.y * len * 1.2, base[2] + d.z * len * 1.2];
};
// a zig-zag glowing seam of short bars from a to b on a face (n = 'x' side face or 'z' front/back face)
const seam = (parent, pts) => {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz);
    const m = put(parent, box(0.07, L + 0.05, 0.07), i % 2 ? GW : GI, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), V(dx, dy, dz).normalize());
  }
};
// ================= TORSO: a broad V of slate stone blocks, cracked with cyan seams =================
put(root, box(2.6, 0.9, 1.9), ST, [0, 3.75, 0.3]);
put(root, box(2.2, 0.9, 1.9), ST, [0, 4.6, 0.25]);
put(root, box(3.2, 1.0, 2.3), ST, [0, 5.5, 0.15]);
put(root, box(4.6, 1.3, 2.7), ST, [0, 6.6, 0.05]);
put(root, box(4.0, 0.6, 2.4), ST, [0, 7.5, 0.1]);
put(root, box(2.0, 0.4, 1.6), ST2, [0, 7.95, 0.0]);
put(root, box(3.0, 0.12, 2.0), ST2, [0, 7.83, 0.1]);
// chest slabs, abs, belt slabs
[-1, 1].forEach((sd) => {
  put(root, box(1.7, 1.1, 0.3), ST3, [sd * 1.15, 6.75, -1.38], [0, sd * 0.12, 0]);
  put(root, box(1.6, 0.1, 0.1), GI, [sd * 1.15, 6.15, -1.38], [0, sd * 0.12, 0]);
  [[5.45, -1.07, ST3], [4.78, -0.78, ST2], [4.35, -0.78, ST3]].forEach(([y, z, m]) => put(root, box(0.6, 0.38, 0.22), m, [sd * 0.36, y, z]));
  put(root, box(1.1, 0.55, 0.3), ST3, [sd * 0.75, 3.8, -0.75]);
  seam(root, [[sd * 2.33, 7.1, -0.6], [sd * 2.33, 6.6, -0.95], [sd * 2.33, 6.2, -0.5], [sd * 2.33, 5.98, -0.8]]);
  seam(root, [[sd * 1.63, 5.9, -0.6], [sd * 1.63, 5.4, -0.2], [sd * 1.63, 5.05, -0.5]]);
  seam(root, [[sd * 1.8, 7.1, 1.43], [sd * 1.3, 6.6, 1.43], [sd * 1.5, 6.1, 1.43]]);
});
[5.45, 4.78, 4.35].forEach((y, k) => put(root, box(0.07, 0.36, 0.08), GI, [0, y, k ? -0.86 : -1.15]));
// THE PRISM CORE: a great crystal in a diamond stone frame, light leaking out in rays
const CORE = [0, 6.55, -1.85];
put(root, box(1.5, 1.5, 0.3), ST2, [0, 6.55, -1.55], [0, 0, Q]);
put(root, box(0.95, 0.95, 0.24), CRY2, [0, 6.55, -1.72], [0, 0, Q]);
put(root, box(0.55, 0.55, 0.24), GW, [0, 6.55, -1.8], [0, 0, Q]);
put(root, box(0.16, 1.2, 0.2), GW, [0, 6.55, -1.84]);
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
  put(root, box(0.55, 0.06, 0.06), k % 2 ? GV : GI, [Math.cos(a) * 1.15, 6.55 + Math.sin(a) * 1.15, -1.72], [0, 0, a]);
}
// stone pauldrons + CRYSTAL CLUSTERS bursting from the shoulders
[-1, 1].forEach((sd) => {
  put(root, box(1.9, 0.75, 1.9), ST3, [sd * 2.55, 7.55, 0.0], [0, 0, -sd * 0.25]);
  put(root, box(2.0, 0.1, 2.0), GI, [sd * 2.6, 7.2, 0.0], [0, 0, -sd * 0.25]);
  xtal(root, [sd * 2.6, 7.75, -0.35], [-0.15, -sd * 0.35], 2.8, 0.6, CRY);
  xtal(root, [sd * 2.6, 7.75, -0.35], [-0.15, -sd * 0.35], 2.4, 0.3, GI);
  xtal(root, [sd * 3.05, 7.65, 0.5], [0.35, -sd * 0.7], 2.0, 0.48, GV);
  xtal(root, [sd * 2.05, 7.9, 0.45], [0.35, -sd * 0.12], 1.7, 0.4, CRY3);
  xtal(root, [sd * 3.25, 7.4, -0.65], [-0.5, -sd * 1.05], 1.3, 0.34, GI);
  xtal(root, [sd * 3.3, 7.3, -0.1], [0.0, -sd * 1.25], 1.0, 0.28, CRY2);
});
// CRYSTAL CLUSTERS bursting from the spine
[[6.4, 1.45, 2.4, 0.56], [5.5, 1.3, 2.0, 0.48], [4.6, 1.15, 1.6, 0.4]].forEach(([y, z, l, w], k) => {
  xtal(root, [0, y, z], [1.15, 0], l, w, k % 2 ? GV : CRY);
  xtal(root, [0, y + 0.1, z], [1.15, 0], l * 0.8, w * 0.45, k % 2 ? CRY3 : GI);
  [-1, 1].forEach((sd) => xtal(root, [sd * 0.6, y - 0.1, z - 0.1], [1.0, -sd * 0.6], l * 0.5, w * 0.55, k % 2 ? CRY : CRY3));
});
// ================= HEAD: a faceless stone helm, a burning T visor, a crown of crystal spires =================
const HC = [0, 8.9, -0.35];
const head = joint('Head', [0, 8.05, -0.1], { type: 'move', axis: [0, 1, 0], amp: 0.1, speed: 0.6 });
put(head, box(1.6, 1.6, 1.75), ST, HC);
put(head, box(1.8, 0.42, 1.85), ST3, [0, 9.56, -0.35]); // brow band
put(head, box(1.4, 0.4, 1.4), ST2, [0, 8.1, -0.3]); // gorget
[-1, 1].forEach((sd) => {
  put(head, box(0.36, 1.3, 1.45), ST3, [sd * 0.92, 8.8, -0.35]); // cheek guards
  put(head, slope(0.16, 0.2, 0.5), ST2, [sd * 0.98, 8.75, -1.3]);
  put(head, box(0.66, 0.12, 0.16), ST2, [sd * 0.4, 9.4, -1.28], [0, 0, sd * 0.35]); // angled brows
});
// the T visor: a dark recess, a burning slit across the eyes, a burning bar down the face
put(head, box(1.3, 0.38, 0.08), DARK, [0, 9.14, -1.25]);
put(head, box(1.14, 0.18, 0.06), GI, [0, 9.14, -1.29]);
put(head, box(0.5, 0.1, 0.05), GW, [0, 9.14, -1.32]);
put(head, box(0.36, 0.9, 0.08), DARK, [0, 8.6, -1.25]);
put(head, box(0.17, 0.75, 0.06), GI, [0, 8.6, -1.29]);
// the crown of crystal spires
xtal(head, [0, 9.7, -0.3], [0.12, 0], 1.9, 0.42, CRY2);
xtal(head, [0, 9.72, -0.3], [0.12, 0], 1.6, 0.2, GI);
[-1, 1].forEach((sd) => {
  xtal(head, [sd * 0.55, 9.7, -0.25], [0.12, -sd * 0.3], 1.4, 0.32, sd > 0 ? GV : CRY);
  xtal(head, [sd * 0.88, 9.65, -0.2], [0.12, -sd * 0.6], 0.95, 0.26, CRY3);
});
// ================= ARMS: a crystal fist (left) and a crystal blade (right) =================
let FIST = null, BLADE = null;
[-1, 1].forEach((sd) => {
  const A = joint(sd < 0 ? 'ArmN' : 'ArmP', [sd * 2.75, 7.0, 0.0], { type: 'move', axis: [1, 0, 0], amp: 0.08, speed: 0.8, phase: sd * 1.3 });
  put(A, box(1.6, 1.6, 1.6), ST, [sd * 3.2, 6.75, 0.0]); // shoulder (proud of the chest)
  put(A, box(1.2, 1.5, 1.2), ST, [sd * 3.35, 5.3, 0.05]);
  put(A, box(1.3, 0.7, 1.3), ST3, [sd * 3.38, 4.55, 0.0]); // elbow
  xtal(A, [sd * 4.0, 4.6, 0.3], [0.9, -sd * 0.6], 0.9, 0.22, CRY);
  put(A, box(1.1, 1.7, 1.1), ST, [sd * 3.45, 3.6, -0.35], [0.35, 0, 0]);
  put(A, box(0.3, 1.5, 1.0), ST3, [sd * 4.03, 3.6, -0.35], [0.35, 0, 0]); // forearm plate
  seam(A, [[sd * 4.2, 4.1, -0.15], [sd * 4.2, 3.7, -0.45], [sd * 4.2, 3.2, -0.5]]);
  if (sd < 0) { // THE CRYSTAL FIST
    put(A, box(1.4, 1.2, 1.4), ST2, [-3.5, 2.55, -0.95]);
    put(A, box(1.45, 0.1, 1.45), GI, [-3.5, 3.0, -0.95]);
    [-0.45, -0.15, 0.15, 0.45].forEach((dx, k) => xtal(A, [-3.5 + dx, 2.6 + (k % 2) * 0.2, -1.6], [-1.45, 0], 0.9 - (k % 2) * 0.2, 0.3, k % 2 ? GV : CRY2));
    xtal(A, [-4.15, 2.9, -0.9], [0.2, 1.0], 1.2, 0.34, GI);
    xtal(A, [-3.5, 3.1, -0.8], [0.4, 0.1], 1.0, 0.3, CRY3);
    FIST = [-3.5, 2.6, -2.6];
  } else { // THE CRYSTAL BLADE: growing out of the forearm, pointing down + forward
    put(A, box(1.0, 0.9, 1.0), ST2, [3.5, 2.6, -0.85]);
    put(A, box(1.0, 2.4, 0.28), CRY2, [3.5, 1.45, -1.3], [0.35, 0, 0]);
    put(A, box(0.5, 2.3, 0.34), GI, [3.5, 1.45, -1.3], [0.35, 0, 0]);
    put(A, box(0.18, 0.5, 0.38), GW, [3.5, 0.45, -1.62], [0.35, 0, 0]);
    xtal(A, [3.95, 2.6, -0.8], [-0.3, -1.0], 0.8, 0.22, CRY3);
    xtal(A, [3.05, 2.5, -0.9], [-0.4, 1.0], 0.7, 0.2, CRY);
    BLADE = [3.5, 0.45, -1.7];
  }
});
// ================= LEGS: stone pillars, knee plates + crystals, wide feet =================
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegN' : 'LegP', [sd * 1.35, 3.9, 0.3], { type: 'leg', phase: sd });
  put(L, box(1.8, 1.6, 1.9), ST, [sd * 1.35, 3.1, 0.3]); // thigh (its own block, proud of the hips)
  put(L, box(1.4, 1.3, 1.4), ST, [sd * 1.5, 1.75, 0.15]);
  put(L, box(1.0, 0.8, 0.4), ST3, [sd * 1.5, 2.05, -0.65]); // knee plate
  xtal(L, [sd * 1.5, 2.2, -0.85], [-1.0, -sd * 0.2], 1.3, 0.34, sd > 0 ? GV : GI);
  put(L, box(1.5, 0.9, 1.5), ST2, [sd * 1.55, 0.95, 0.15]);
  seam(L, [[sd * 2.32, 1.35, 0.4], [sd * 2.32, 1.0, 0.0], [sd * 2.32, 0.65, 0.35]]);
  put(L, box(1.7, 0.55, 2.1), ST, [sd * 1.55, 0.275, -0.2]); // foot
  put(L, box(1.75, 0.1, 0.1), GI, [sd * 1.55, 0.45, -1.27]);
  [-0.5, 0, 0.5].forEach((dx) => put(L, slope(0.32, 0.3, 0.45), CRY2, [sd * 1.55 + dx, 0.2, -1.45]));
});
// ================= THE CRYSTAL HALO behind its head =================
const HL = [0, 9.5, 1.6];
const halo = joint('Halo', HL, { type: 'move', axis: [0, 0, 1], amp: 0, speed: 0, spin: 0.5 });
for (let k = 0; k < 24; k++) {
  const a = (k / 24) * Math.PI * 2;
  put(halo, box(0.52, 0.18, 0.14), GI, [Math.cos(a) * 1.9, HL[1] + Math.sin(a) * 1.9, HL[2]], [0, 0, a + Math.PI / 2]);
  put(halo, box(0.44, 0.08, 0.1), GV, [Math.cos(a) * 1.6, HL[1] + Math.sin(a) * 1.6, HL[2]], [0, 0, a + Math.PI / 2]);
}
let HSH = null;
for (let k = 0; k < 12; k++) {
  const a = ((k + 0.5) / 12) * Math.PI * 2, l = k % 2 ? 0.7 : 1.15, w = k % 2 ? 0.18 : 0.26;
  const r = 1.95 + l / 2;
  put(halo, box(w, l, w), k % 3 === 0 ? GW : k % 2 ? CRY3 : CRY2, [Math.cos(a) * r, HL[1] + Math.sin(a) * r, HL[2]], [0, 0, a - Math.PI / 2]);
  put(halo, box(w * 0.5, l * 0.3, w * 0.5), k % 3 === 0 ? GW : GI, [Math.cos(a) * (r + l * 0.6), HL[1] + Math.sin(a) * (r + l * 0.6), HL[2]], [0, 0, a - Math.PI / 2]);
  if (k === 3) HSH = [Math.cos(a) * (r + l * 0.6), HL[1] + Math.sin(a) * (r + l * 0.6), HL[2]];
}
// ================= RUNE-STONES circling its waist =================
const OC = [0, 4.6, 0.3];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: -0.6 });
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + 0.3, R = 5.0, ry = Math.PI / 2 - a;
  const p = [Math.cos(a) * R, OC[1] + (k % 2 ? 0.5 : -0.3), OC[2] + Math.sin(a) * R];
  const o = (d, dy) => [p[0] + Math.cos(a) * d, p[1] + dy, p[2] + Math.sin(a) * d];
  put(orbit, box(0.85, 1.25, 0.32), ST3, p, [0, ry, 0.12]);
  put(orbit, box(0.6, 0.1, 0.06), GI, o(0.18, 0.3), [0, ry, 0]);
  put(orbit, box(0.1, 0.65, 0.06), GI, o(0.18, -0.1), [0, ry, 0]);
  put(orbit, box(0.4, 0.1, 0.06), GV, o(0.19, -0.35), [0, ry, 0.6]);
  xtal(orbit, [p[0], p[1] + 0.6, p[2]], [0, 0], 0.45, 0.16, CRY);
}
// ================= VFX (6) =================
fx('Head', [0, 9.14, -1.5], 'flame', { color: 0x5ff2ff, color2: 0xeafcff, rate: 12, size: [0.35, 0.05], spread: 25, accel: [0, 1.4, 0], light: 6 });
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
