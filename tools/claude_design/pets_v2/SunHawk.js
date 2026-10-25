// META {"name":"Sun Hawk","rarity":"Legendary","egg":"Desert","anim":"Bird","accent":"#ff9a1a","bg":"#2a1c10","cam":[8,5.5,-13],"look":[0,3.8,0.3]}
// ==== MODEL START
// SUN HAWK v3 (Legendary) - BLOCK BUILT (BLOCK_GUIDE.md). A fierce desert war-hawk standing tall with its huge
// wings raised in a mantle: a stepped upright rust body (chest / belly / hips), a sand chest with rows of dark
// chevron bars, a gold pectoral collar of blocks set with glowing turquoise jewels and dangling sun drops, slab
// wings with banded rust primaries ending in glowing sun tips, gold bracers with jewels, a block head with a hooked
// stepped dark beak and gold cere, burning orange slit eyes under a heavy brow (Legendary: fierce), dark falcon
// "tear" stripes, a fan of banded tail feathers, yellow scaled legs with gold bands and big black slope talons.
// Its extra feature: a CREST of sun plumes on the crown carrying a gold sun disc of blocks, which flares up.
const RUST = S(0xb8501c), RUST2 = S(0x8a3412), BAR = S(0x4a2010), SAND = S(0xf0c88a), SAND2 = S(0xd8a462);
const GOLD = S(0xffc23a), GOLD2 = S(0xd9951c), SCALE = S(0xe8a81c), SCALE2 = S(0xc4861a), BEAK = S(0x2a1e18), TAL = S(0x15100c);
const SUN = G(0xff9a1a), SUN2 = G(0xffd24a), TURQ = G(0x2ef0d8), DARK = P(0x120a06);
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
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const along = (a, d, s) => { const v = V(d[0], d[1], d[2]).normalize(); return [a[0] + v.x * s, a[1] + v.y * s, a[2] + v.z * s]; };
const feather = (parent, base, dir, len, wid, mat) => bar(parent, base, along(base, dir, len), wid, mat, 0.14);
// ---- BODY: an upright, deep-chested raptor
put(root, box(2.3, 1.6, 2.0), RUST, [0, 3.8, 0.0], [-0.3, 0, 0]); // chest
put(root, box(2.1, 1.4, 1.9), RUST, [0, 2.65, 0.4], [-0.3, 0, 0]); // belly
put(root, box(1.6, 0.9, 1.4), RUST2, [0, 2.0, 0.9], [-0.3, 0, 0]); // hips
put(root, box(1.9, 0.14, 1.6), RUST2, [0, 4.55, 0.35], [-0.3, 0, 0]); // darker shoulders / back
put(root, box(1.7, 2.2, 0.2), SAND, [0, 3.2, -0.95], [-0.3, 0, 0]); // pale chest
const cg = new T.Group(); cg.position.set(0, 3.2, -0.95); cg.rotation.x = -0.3; root.add(cg); // the chest's own frame
for (let r = 0; r < 4; r++) for (let k = -1; k <= 1; k++) { // dark chevron bars
  [-1, 1].forEach((s2) => put(cg, box(0.24, 0.07, 0.06), BAR, [k * 0.45 + s2 * 0.09, 0.5 - r * 0.42 + 0.03, -0.13], [0, 0, s2 * 0.45]));
}
// gold pectoral collar: blocks round the neck, turquoise jewels, dangling sun drops
put(root, box(1.9, 0.3, 1.8), GOLD, [0, 4.55, -0.15], [-0.3, 0, 0]);
put(cg, box(1.6, 0.22, 0.12), GOLD, [0, 1.0, -0.14]);
[-0.55, 0, 0.55].forEach((x) => {
  put(cg, box(0.26, 0.26, 0.1), TURQ, [x, 1.0, -0.22], [0, 0, Math.PI / 4]);
  put(cg, box(0.14, 0.3, 0.08), SUN2, [x, 0.75, -0.15]);
});
[-1, 1].forEach((sd) => { // flank feathers layered over the hips
  for (let k = 0; k < 4; k++) feather(root, [sd * (1.0 + k * 0.03), 3.0 - k * 0.15, 0.1 + k * 0.35], [sd * 0.15, -1, 0.35], 1.0, 0.36, k % 2 ? RUST2 : RUST);
});
// ---- WINGS: raised in a mantle, banded primaries with glowing sun tips, gold bracers
[-1, 1].forEach((sd) => {
  const SH = [sd * 0.95, 4.15, 0.25];
  const W = joint(sd < 0 ? 'WingN' : 'WingP', SH, { type: 'wing', sd });
  const E = [sd * 2.15, 5.0, 0.55], WR = [sd * 3.15, 5.95, 0.7];
  bar(W, SH, E, 0.7, RUST, 0.5);
  bar(W, E, WR, 0.55, RUST, 0.42);
  put(W, box(0.6, 0.6, 0.5), RUST2, E);
  bar(W, lerp(E, WR, 0.35), lerp(E, WR, 0.75), 0.68, GOLD, 0.56); // gold bracer
  put(W, box(0.22, 0.22, 0.1), TURQ, add3(lerp(E, WR, 0.55), [0, 0, -0.3]), [0, 0, Math.PI / 4]);
  for (let k = 0; k < 6; k++) { // primaries
    const t = k / 5, dir = [sd * (0.25 + t * 0.95), 1 - t * 1.3, 0.15], len = 2.5 - t * 0.6, base = lerp(WR, E, t * 0.25);
    feather(W, base, dir, len, 0.5, k % 2 ? RUST2 : RUST);
    bar(W, along(base, dir, len * 0.45), along(base, dir, len * 0.6), 0.54, BAR, 0.18); // a dark band
    put(W, box(0.3, 0.3, 0.2), SUN, along(base, dir, len * 0.95));
  }
  for (let k = 0; k < 6; k++) feather(W, lerp(SH, WR, 0.08 + k * 0.15), [sd * 0.6, -0.8, 0.3], 1.1, 0.46, k % 2 ? RUST : SAND2); // coverts
});
function add3(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
// ---- LEGS: feathered thighs (inside the body), yellow scaled shanks, gold bands, black talons
[-1, 1].forEach((sd) => {
  const x = sd * 0.6;
  const L = joint(sd < 0 ? 'LegN' : 'LegP', [x, 2.3, 0.4], { type: 'leg', phase: sd });
  put(L, box(0.6, 0.8, 0.7), RUST2, [x, 1.9, 0.4]);
  put(L, box(0.62, 0.12, 0.72), BAR, [x, 1.6, 0.4]);
  put(L, box(0.34, 1.2, 0.34), SCALE, [x, 0.9, 0.3]);
  [0.8, 1.05].forEach((y) => put(L, box(0.42, 0.1, 0.42), GOLD, [x, y, 0.3]));
  put(L, box(0.44, 0.24, 0.44), SCALE2, [x, 0.17, 0.25]);
  [-0.55, 0, 0.55].forEach((a) => {
    const ux = Math.sin(a), uz = -Math.cos(a);
    const b = [x, 0.12, 0.2], e = [x + ux * 0.65, 0.12, 0.2 + uz * 0.65];
    bar(L, b, e, 0.16, SCALE);
    tip(L, [e[0], 0.12, e[2]], [ux, -0.5, uz], 0.32, 0.14, TAL);
  });
  bar(L, [x, 0.12, 0.25], [x, 0.12, 0.7], 0.14, SCALE);
  tip(L, [x, 0.12, 0.7], [0, -0.5, 1], 0.28, 0.12, TAL);
});
// ---- TAIL: a fan of long banded feathers
const tail = joint('Tail', [0, 2.3, 1.2], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 1.6 });
for (let k = -3; k <= 3; k++) {
  const dir = [k * 0.3, -0.38, 1], len = 2.6 - Math.abs(k) * 0.15, base = [k * 0.1, 2.35, 1.15];
  bar(tail, base, along(base, dir, len), 0.5, Math.abs(k) % 2 ? RUST2 : RUST, 0.12);
  [0.45, 0.75].forEach((t) => bar(tail, along(base, dir, len * t), along(base, dir, len * (t + 0.1)), 0.54, BAR, 0.16));
  put(tail, box(0.22, 0.12, 0.22), k % 2 ? SUN2 : GOLD, along(base, dir, len * 0.97));
}
// ---- HEAD: hooked stepped beak, slit eyes under a heavy brow, falcon tear stripes
const head = joint('Head', [0, 4.35, -0.45], { type: 'move', axis: [0, 1, 0], amp: 0.14, speed: 0.9 });
const HC = [0, 4.95, -0.8];
put(head, box(1.6, 1.4, 1.6), RUST, HC);
put(head, box(1.4, 0.2, 1.4), RUST2, [0, 5.7, -0.8]); // dark crown
put(head, box(1.66, 0.25, 0.4), RUST2, [0, 5.45, -1.45]); // heavy brow
put(head, box(1.2, 0.7, 0.3), SAND, [0, 4.6, -1.62]); // pale cheeks + throat
put(head, box(0.6, 0.4, 0.3), GOLD, [0, 5.0, -1.72]); // gold cere
put(head, box(0.5, 0.45, 0.45), BEAK, [0, 4.9, -2.05]); // hooked beak, stepping down
put(head, box(0.38, 0.4, 0.3), BEAK, [0, 4.65, -2.3]);
tip(head, [0, 4.5, -2.32], [0, -1, -0.2], 0.3, 0.3, BEAK, 0.26);
put(head, box(0.36, 0.14, 0.4), BEAK, [0, 4.42, -1.9]); // lower beak
[-1, 1].forEach((sd) => {
  slitEye(head, sd * 0.45, 5.15, -1.63, sd, 0xff9a1a, S(0x5a2410), 0.95);
  put(head, box(0.14, 0.55, 0.06), BAR, [sd * 0.5, 4.75, -1.79]); // falcon tear stripe
  put(head, box(0.06, 0.06, 0.08), DARK, [sd * 0.14, 5.05, -1.9]); // nostril
  bar(head, [sd * 0.75, 4.95, -0.7], along([sd * 0.75, 4.95, -0.7], [sd * 0.7, 0.1, 1], 0.9), 0.28, RUST2, 0.12); // cheek plumes
});
// THE SUN CREST: plumes from the crown carrying a gold sun disc (it flares)
const crest = joint('Crest', [0, 5.5, -0.65], { type: 'move', axis: [1, 0, 0], amp: 0.1, speed: 1.4 });
for (let k = -2; k <= 2; k++) {
  const dir = [k * 0.3, 1, 0.75 - Math.abs(k) * 0.08], len = 1.9 - Math.abs(k) * 0.25, base = [k * 0.12, 5.75, -0.7];
  bar(crest, base, along(base, dir, len), 0.26, k % 2 ? RUST : RUST2, 0.12);
  put(crest, box(0.2, 0.2, 0.2), SUN, along(base, dir, len), [0.785, 0, 0.785]);
  put(crest, box(0.3, 0.1, 0.3), GOLD, along(base, dir, len * 0.5));
}
const SD = [0, 6.75, 0.05];
const dg = new T.Group(); dg.position.set(...loc(crest, SD)); dg.rotation.x = -0.55; crest.add(dg);
put(dg, box(1.1, 1.1, 0.12), SUN, [0, 0, 0]);
put(dg, box(1.1, 1.1, 0.1), SUN, [0, 0, 0], [0, 0, Math.PI / 4]);
put(dg, box(0.5, 0.5, 0.2), SUN2, [0, 0, -0.04]);
[[0, 0.62, 1.3, 0.14], [0, -0.62, 1.3, 0.14], [0.62, 0, 0.14, 1.3], [-0.62, 0, 0.14, 1.3]].forEach(([x, y, w, h]) => put(dg, box(w, h, 0.16), GOLD, [x, y, 0]));
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
  tip(dg, [Math.cos(a) * 0.75, Math.sin(a) * 0.75, 0], [Math.cos(a), Math.sin(a), 0], k % 2 ? 0.3 : 0.5, 0.16, GOLD2, 0.1);
}
// ---- VFX
fx('Crest', [SD[0], SD[1] + 0.3, SD[2]], 'embers', { rate: 10, color: 0xff9a1a, color2: 0xffe08a, light: 5 });
fx('Tail', [0, 1.4, 3.2], 'glitter', { rate: 6, color: 0xffd24a, color2: 0x2ef0d8 });
// ---- ITS OWN TRICKS
act('Wing Mantle', 2.4, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.45, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.45, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Crest', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'hold', t0: 0.2, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0.2, t1: 2.2 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0, t1: 2.4 },
]);
act('Sun Dive', 2.0, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'wave', f: 3, t0: 0, t1: 0.9 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'wave', f: 3, t0: 0, t1: 0.9 },
  { p: 'body', k: 'lift', a: 2.4, c: 'bump', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0.8, t1: 1.8 },
  { p: 'LegN', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.9, t1: 1.8 },
  { p: 'LegP', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.9, t1: 1.8 },
]);
act('Talon Strike', 1.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0, t1: 1.4 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0.1, t1: 1.2 },
  { p: 'LegN', k: 'rot', ax: [1, 0, 0], a: 1.1, c: 'bump', t0: 0.3, t1: 1.0 },
  { p: 'LegP', k: 'rot', ax: [1, 0, 0], a: 1.1, c: 'bump', t0: 0.4, t1: 1.1 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'bump', t0: 0.1, t1: 1.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'bump', t0: 0.1, t1: 1.2 },
]);
act('Solar Screech', 2.0, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 9, t0: 0.4, t1: 1.6 },
  { p: 'Crest', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0.1, t1: 1.9 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 4, t0: 0.3, t1: 1.7 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.25, c: 'wave', f: 4, t0: 0.3, t1: 1.7 },
]);
// ==== MODEL END
