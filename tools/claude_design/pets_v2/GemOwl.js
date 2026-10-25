// META {"name":"Gem Owl","rarity":"Mythic","egg":"Crystal","anim":"Owl","accent":"#ffc21a","bg":"#100b14","cam":[7,6.2,-14],"look":[0,4.4,0]}
// ==== MODEL START
// GEM OWL v3 (MYTHIC, menacing) - BLOCK BUILT (BLOCK_GUIDE.md). A war-owl grown from a crystal geode: a stepped
// obsidian-black body (low belly / middle / hunched shoulders) under a breastplate of staggered topaz scale blocks with
// GLOWING molten-gold seams + a gold heart-gem, a ruff of dark feather slopes. A huge head with a dark facial disc,
// two glaring glowing gold cat eyes under heavy topaz brow blades (a scowl), a hooked obsidian beak with glowing gold
// edges, great stepped topaz crystal "ear" horns with glowing tips and a crystal crown at the back of the skull.
// Crystal pauldrons with crystal clusters, folded slab wings whose primaries are long crystal blades, a fan of dark
// feather + crystal tail-blades, black hooked talons - and above its head a cut topaz prism spinning inside a gold
// ring of orbiting shards.
const FEA = S(0x231c2a), FEA2 = S(0x16111b), FEA3 = S(0x342a3e), DISC = S(0x3b2f45);
const TOP = S(0xc98a1a), TOP2 = S(0x8a5410), TOP3 = S(0xe0a93a), OBS = S(0x1a1520), CLAW = S(0x0f0c12);
const DARK = P(0x070509), WHT = P(0xffffff);
const GOLD = G(0xffc21a), GOLD2 = G(0xffe9a0), AMB = G(0xff8a1a);
// a block stretched from a to b (links overlap like bricks)
const bar = (parent, a, b, w, h, mat, ext) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, h, d.length() + (ext ?? 0.15)), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
};
// a block crystal: a diamond-section prism + a thinner stepped tip (optionally glowing), from base along dir
const xtal = (parent, base, dir, len, w, mat, tipMat) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const at = (k) => [base[0] + d.x * len * k, base[1] + d.y * len * k, base[2] + d.z * len * k];
  bar(parent, base, at(0.68), w, w, mat, 0.05).rotateZ(Math.PI / 4);
  bar(parent, at(0.6), at(1), w * 0.55, w * 0.55, tipMat || mat, 0).rotateZ(Math.PI / 4);
};
const dia = (parent, p, s, mat) => put(parent, box(s, s, s), mat, p, [Math.PI / 4, 0, Math.PI / 4]);
// ---- BODY: low belly, middle, broad hunched shoulders, a ruff
put(root, box(2.3, 1.3, 2.1), FEA2, [0, 1.75, 0.25]);
put(root, box(2.9, 1.5, 2.5), FEA, [0, 3.0, 0.2]);
put(root, box(3.2, 1.0, 2.5), FEA3, [0, 4.2, 0.2]);
put(root, box(3.0, 0.5, 2.6), FEA2, [0, 4.85, 0.25]);
for (let k = 0; k < 12; k++) { // ruff of dark feather slopes flaring out and down
  const a = (k / 12) * Math.PI * 2;
  if (Math.sin(a) < -0.6) continue;
  put(root, box(0.55, 0.14, 0.9), k % 2 ? FEA2 : FEA3, [Math.cos(a) * 1.55, 4.75, 0.25 + Math.sin(a) * 1.35], [0, -a + Math.PI / 2, 0]).rotateX(0.45);
}
// breastplate: staggered topaz scale blocks, glowing gold seams between the rows, a gold heart-gem
[4.15, 3.55, 2.95, 2.35].forEach((y, r) => {
  const n = r === 3 ? 3 : 4;
  for (let k = 0; k < n; k++) {
    const x = (k - (n - 1) / 2) * 0.58 + (r % 2 ? 0.0 : 0.0);
    put(root, box(0.54, 0.56, 0.16), (r + k) % 2 ? TOP : TOP2, [x, y, -1.07 - (r === 0 ? -0.05 : 0)], [0.22, 0, 0]);
  }
  put(root, box(r === 3 ? 1.6 : 2.2, 0.06, 0.06), GOLD, [0, y - 0.31, -1.12]);
});
put(root, box(0.62, 0.62, 0.12), OBS, [0, 3.25, -1.22]);
dia(root, [0, 3.25, -1.3], 0.38, GOLD2);
// crystal pauldrons on the shoulders, topaz clusters growing out
[-1, 1].forEach((sd) => {
  put(root, box(0.95, 0.6, 1.2), TOP2, [sd * 1.55, 4.5, 0.1], [0, 0, -sd * 0.35]);
  put(root, box(0.98, 0.1, 1.24), TOP3, [sd * 1.5, 4.25, 0.1], [0, 0, -sd * 0.35]);
  xtal(root, [sd * 1.6, 4.65, 0.0], [sd * 0.6, 1, -0.1], 1.4, 0.32, TOP3, GOLD);
  xtal(root, [sd * 1.75, 4.5, 0.45], [sd * 0.9, 0.8, 0.3], 1.0, 0.26, TOP, GOLD);
  xtal(root, [sd * 1.45, 4.7, -0.4], [sd * 0.5, 0.9, -0.5], 0.75, 0.22, TOP2);
});
// crystal shards breaking out of the back
[[4.3, 1.35, 1.2], [3.5, 1.4, 1.0], [2.6, 1.35, 0.8]].forEach(([y, z, l], i) => {
  xtal(root, [0, y, z], [0, 0.6, 1], l, 0.34, i % 2 ? TOP : TOP3, GOLD);
  [-1, 1].forEach((sd) => xtal(root, [sd * 0.55, y - 0.15, z - 0.1], [sd * 0.5, 0.5, 1], l * 0.7, 0.24, TOP2));
});
// ---- TAIL: a fan of dark feather blades + crystal blades
const tail = joint('Tail', [0, 1.85, 1.35], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 1.2 });
for (let k = -3; k <= 3; k++) {
  const d = V(k * 0.3, -0.35, 1).normalize(), L = 1.9 - Math.abs(k) * 0.15;
  bar(tail, [k * 0.14, 1.9, 1.3], [k * 0.14 + d.x * L, 1.9 + d.y * L, 1.3 + d.z * L], 0.32, 0.08, k % 2 ? FEA2 : FEA3);
  if (k % 2 === 0) xtal(tail, [k * 0.16, 2.0, 1.4], [k * 0.32, -0.15, 1], 1.7 - Math.abs(k) * 0.12, 0.2, TOP3, GOLD);
}
// ---- LEGS: shaggy thighs, obsidian shins with a topaz band, black hooked talons gripping the floor
[-1, 1].forEach((sd) => {
  const x = sd * 0.62; // (rule 8: the thigh sits 0.13 inside the belly's side)
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', [x, 1.55, 0.1], { type: 'leg', phase: sd });
  put(L, box(0.8, 0.7, 0.85), FEA3, [x, 1.2, 0.1]);
  [-0.25, 0.25].forEach((dz) => put(L, slope(0.3, 0.4, 0.3), FEA2, [x + sd * 0.25, 0.75, 0.1 + dz], [-Math.PI / 2, 0, 0]));
  put(L, box(0.34, 0.75, 0.34), OBS, [x, 0.55, 0.05]);
  put(L, box(0.42, 0.12, 0.42), TOP, [x, 0.6, 0.05]);
  [-0.5, 0, 0.5].forEach((a) => {
    const ux = Math.sin(a), uz = -Math.cos(a);
    bar(L, [x, 0.2, 0.0], [x + ux * 0.6, 0.15, uz * 0.6], 0.16, 0.16, CLAW);
    put(L, slope(0.12, 0.2, 0.22), CLAW, [x + ux * 0.75, 0.1, uz * 0.75], [0, -a, 0]);
  });
  bar(L, [x, 0.2, 0.0], [x, 0.12, 0.5], 0.14, 0.14, CLAW);
});
// ---- WINGS: folded slabs, layered coverts, an armoured leading edge, primaries of long crystal blades
[-1, 1].forEach((sd) => {
  const W = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 1.35, 4.2, 0.2], { type: 'wing', sd });
  put(W, box(0.4, 2.4, 1.7), FEA3, [sd * 1.65, 3.2, 0.5], [0.12, 0, sd * 0.08]);
  for (let r = 0; r < 3; r++) put(W, box(0.1, 0.5, 1.5 - r * 0.15), r % 2 ? FEA : FEA2, [sd * 1.88, 4.0 - r * 0.62, 0.45 + r * 0.08], [0.12, 0, sd * 0.08]);
  bar(W, [sd * 1.6, 4.3, -0.3], [sd * 1.85, 2.9, -0.45], 0.36, 0.36, TOP2);
  dia(W, [sd * 1.88, 2.85, -0.45], 0.36, TOP3);
  xtal(W, [sd * 1.75, 4.2, -0.3], [sd * 0.4, 1, -0.4], 0.8, 0.22, TOP3, GOLD);
  for (let k = 0; k < 4; k++) xtal(W, [sd * (1.85 - k * 0.06), 2.6 - k * 0.1, 0.5 + k * 0.28], [sd * 0.12, -0.55 + k * 0.08, 1], 2.2 - k * 0.2, 0.26, k % 2 ? TOP : TOP3, k % 2 ? null : GOLD);
});
// ---- HEAD: a huge block head, dark facial disc, glaring cat eyes, hooked beak, crystal horn tufts
const head = joint('Head', [0, 4.75, 0.0], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 0.7 });
put(head, box(2.8, 2.0, 2.3), FEA3, [0, 5.95, -0.15]);
put(head, box(2.4, 0.3, 2.0), FEA, [0, 7.0, -0.1]); // crown
put(head, box(2.2, 0.4, 2.0), FEA, [0, 4.95, 0.0]); // neck ruff
[-1, 1].forEach((sd) => {
  put(head, box(1.15, 1.25, 0.14), DISC, [sd * 0.62, 5.85, -1.33]); // facial disc
  put(head, box(0.14, 1.35, 0.3), FEA2, [sd * 1.25, 5.85, -1.25]); // disc rim
  // glaring cat eyes: dark socket, glowing gold iris tucked in, a slit pupil, a white-hot glint
  put(head, box(0.8, 0.5, 0.06), DARK, [sd * 0.62, 5.9, -1.42]);
  put(head, box(0.6, 0.38, 0.06), GOLD, [sd * 0.56, 5.88, -1.46]);
  put(head, box(0.1, 0.36, 0.05), DARK, [sd * 0.5, 5.88, -1.5]);
  put(head, box(0.08, 0.08, 0.04), WHT, [sd * 0.68, 5.98, -1.52]);
  // heavy topaz brow blade, low over the inner eye: a scowl
  bar(head, [sd * 0.05, 6.1, -1.5], [sd * 1.25, 6.55, -1.45], 0.28, 0.26, TOP3);
  put(head, box(0.5, 0.05, 0.05), GOLD, [sd * 0.62, 6.27, -1.66], [0, 0, sd * 0.36]);
  // THE EAR TUFTS: great stepped topaz crystal horns with glowing tips
  xtal(head, [sd * 0.95, 6.8, -0.6], [sd * 0.55, 1, 0.25], 2.2, 0.46, TOP3, GOLD);
  xtal(head, [sd * 1.2, 6.6, -0.1], [sd * 0.9, 0.8, 0.45], 1.5, 0.34, TOP, GOLD);
  xtal(head, [sd * 0.6, 6.95, 0.0], [sd * 0.25, 1, 0.6], 1.1, 0.28, TOP2);
  put(head, box(0.12, 0.3, 0.6), AMB, [sd * 1.42, 5.4, -0.6]); // glowing cheek vents
});
put(head, box(0.22, 0.9, 0.3), FEA2, [0, 5.85, -1.38]); // ridge between the eyes
// the hooked obsidian beak, glowing gold cutting edges
put(head, box(0.55, 0.5, 0.45), OBS, [0, 5.45, -1.5]);
put(head, slope(0.48, 0.35, 0.45), OBS, [0, 5.7, -1.85], [0.3, 0, 0]);
put(head, box(0.4, 0.55, 0.3), OBS, [0, 5.1, -1.8]);
put(head, box(0.26, 0.3, 0.22), OBS, [0, 4.78, -1.72]); // the hook
[-1, 1].forEach((sd) => put(head, box(0.05, 0.6, 0.05), GOLD, [sd * 0.21, 5.1, -1.96]));
put(head, box(0.6, 0.08, 0.2), DARK, [0, 5.0, -1.55]);
// crystal crown at the back of the skull
[[0, 7.0, 0.5, [0, 1, 0.8], 1.1], [0.45, 6.9, 0.7, [0.4, 0.8, 1], 0.85], [-0.45, 6.9, 0.7, [-0.4, 0.8, 1], 0.85]].forEach(([x, y, z, d, l]) => xtal(head, [x, y, z], d, l, 0.28, TOP2, GOLD));
// ---- THE PRISM: a cut topaz spinning above its head inside a gold ring of orbiting shards
const PC = [0, 9.4, 0.0];
const gem = joint('Prism', PC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.4 });
put(gem, box(0.8, 1.3, 0.8), TOP3, PC, [0, Math.PI / 4, 0]);
dia(gem, [PC[0], PC[1] + 0.75, PC[2]], 0.6, TOP3);
dia(gem, [PC[0], PC[1] - 0.75, PC[2]], 0.6, TOP3);
put(gem, box(0.4, 1.0, 0.4), GOLD2, [PC[0], PC[1], PC[2] - 0.35], [0, Math.PI / 4, 0]);
put(gem, box(0.4, 1.0, 0.4), GOLD2, [PC[0], PC[1], PC[2] + 0.35], [0, Math.PI / 4, 0]);
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  put(gem, box(1.15, 0.1, 0.1), GOLD, [PC[0] + Math.cos(a) * 1.42, PC[1], PC[2] + Math.sin(a) * 1.42], [0, -a + Math.PI / 2, 0]);
}
for (let k = 0; k < 5; k++) {
  const a = (k / 5) * Math.PI * 2 + 0.3;
  xtal(gem, [PC[0] + Math.cos(a) * 1.42, PC[1] - 0.3, PC[2] + Math.sin(a) * 1.42], [0, 1, 0], 0.75, 0.2, k % 2 ? TOP : TOP2, GOLD);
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
