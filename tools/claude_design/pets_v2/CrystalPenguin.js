// META {"name":"Crystal Penguin","rarity":"Legendary","egg":"Crystal","anim":"Penguin","accent":"#d06bff","bg":"#120a1e","cam":[6,5.4,-12],"look":[0,3.6,0]}
// ==== MODEL START
// CRYSTAL PENGUIN v3 (LEGENDARY) - BLOCK BUILT (BLOCK_GUIDE.md). A tall imperious EMPEROR penguin of a crystal cave:
// a stepped violet-black body (hips / belly / chest / shoulders) with a pale lavender front, a mantle of big stepped
// amethyst crystal blocks bursting from its shoulders + back, slab flippers edged with glowing crystal diamonds and gold
// bracers, a stepped gold beak with a glowing crystal tip, glowing magenta slit eyes under heavy brows, glowing cheek
// crests, a gold crown ring of amethyst spires, a gold chain with a huge glowing chest gem, gold feet with crystal
// claws and a crystal tail fan. Its extra feature: a great CROWN GEM hovering and spinning above its head.
const BACK = S(0x2a1a48), BACK2 = S(0x1c1032), BACK3 = S(0x3d2766), FRONT = S(0x9c8ad0), FRONT2 = S(0x8070b8);
const AME = S(0x8a3ad0), AME2 = S(0x6a2aa8), AME3 = S(0xb46af0), GOLD = S(0xffc23a), GOLD2 = S(0xd08e1c), DARK = P(0x0a0612);
const GPU = G(0xd06bff), GPK = G(0xff6bd8), GW = G(0xffe6ff);
// a block stretched from a to b (links overlap like bricks)
const bar = (parent, a, b, w, h, mat, ext) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, h, d.length() + (ext ?? 0.15)), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
};
// a block crystal: a diamond-section prism + a thinner stepped tip, from base along dir
const xtal = (parent, base, dir, len, w, mat, tipMat) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const at = (k) => [base[0] + d.x * len * k, base[1] + d.y * len * k, base[2] + d.z * len * k];
  bar(parent, base, at(0.68), w, w, mat, 0.05).rotateZ(Math.PI / 4);
  bar(parent, at(0.6), at(1), w * 0.55, w * 0.55, tipMat || mat, 0).rotateZ(Math.PI / 4);
};
const dia = (parent, p, s, mat) => put(parent, box(s, s, s), mat, p, [Math.PI / 4, 0, Math.PI / 4]);
// ---- BODY: tall, upright, stepped
put(root, box(2.3, 1.3, 2.0), BACK, [0, 1.25, 0.15]);
put(root, box(2.6, 1.3, 2.2), BACK, [0, 2.5, 0.15]);
put(root, box(2.4, 1.2, 2.0), BACK, [0, 3.7, 0.15]);
put(root, box(2.0, 0.6, 1.8), BACK3, [0, 4.55, 0.15]);
put(root, box(1.6, 1.1, 0.12), FRONT2, [0, 1.3, -0.88]); // lavender front, stepped
put(root, box(1.9, 1.2, 0.12), FRONT, [0, 2.5, -0.98]);
put(root, box(1.7, 1.1, 0.12), FRONT, [0, 3.65, -0.88]);
[1.85, 3.1].forEach((y) => put(root, box(1.2, 0.06, 0.06), FRONT2, [0, y, -1.06]));
// CRYSTAL MANTLE: amethyst crystals bursting from the shoulders + back
xtal(root, [0, 4.4, 0.7], [0, 1, 0.55], 2.4, 0.5, AME, GPU);
[-1, 1].forEach((sd) => {
  xtal(root, [sd * 0.75, 4.3, 0.55], [sd * 0.6, 1, 0.45], 2.0, 0.42, AME3, GPU);
  xtal(root, [sd * 1.1, 4.0, 0.0], [sd * 1, 0.9, 0.1], 1.4, 0.34, AME2);
  xtal(root, [sd * 0.35, 3.6, 1.1], [sd * 0.3, 0.7, 1], 1.6, 0.36, sd < 0 ? AME3 : AME2);
  xtal(root, [sd * 0.8, 2.6, 1.0], [sd * 0.8, 0.3, 1], 1.0, 0.26, AME2, GPK);
  xtal(root, [sd * 0.6, 1.6, 1.0], [sd * 0.5, 0.2, 1], 0.7, 0.2, AME3);
});
xtal(root, [0, 2.9, 1.15], [0, 0.4, 1], 1.4, 0.36, AME, GPU);
// gold chain (a V of links) + a huge glowing chest gem on a gold mount
for (let k = -4; k <= 4; k++) put(root, box(0.16, 0.12, 0.12), k % 2 ? GOLD2 : GOLD, [k * 0.22, 4.3 - (4 - Math.abs(k)) * 0.11, -0.95 + Math.abs(k) * 0.02]);
put(root, box(0.7, 0.8, 0.12), GOLD2, [0, 3.62, -1.0]);
put(root, box(0.42, 0.42, 0.42), GPK, [0, 3.62, -1.08], [0, 0, Math.PI / 4]);
put(root, box(0.14, 0.14, 0.1), GW, [0, 3.66, -1.32]);
// ---- FLIPPERS (wings): glowing crystal edge, gold bracers, a crystal claw at the tip
[-1, 1].forEach((sd) => {
  const W = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 1.3, 3.95, 0.05], { type: 'wing', sd });
  put(W, box(0.3, 2.3, 1.0), BACK2, [sd * 1.45, 2.85, 0.1], [0, 0, sd * 0.16]);
  put(W, box(0.08, 1.8, 0.7), BACK3, [sd * 1.61, 2.8, 0.1], [0, 0, sd * 0.16]);
  for (let k = 0; k < 5; k++) dia(W, [sd * (1.38 + k * 0.06), 3.55 - k * 0.42, 0.66], 0.22 - Math.abs(k - 2) * 0.02, k % 2 ? GPU : GPK);
  put(W, box(0.5, 0.42, 1.12), GOLD, [sd * 1.35, 3.55, 0.1], [0, 0, sd * 0.16]);
  put(W, box(0.52, 0.08, 1.14), GOLD2, [sd * 1.35, 3.4, 0.1], [0, 0, sd * 0.16]);
  dia(W, [sd * 1.36, 3.55, -0.48], 0.2, GPU);
  xtal(W, [sd * 1.62, 1.85, 0.1], [sd * 0.25, -1, 0], 0.7, 0.2, AME3, GPU);
});
// ---- FEET: gold, crystal claws
[-1, 1].forEach((sd) => {
  const L = joint('LegF' + (sd < 0 ? 'N' : 'P'), [sd * 0.6, 0.75, -0.15], { type: 'leg', phase: sd });
  put(L, box(0.45, 0.55, 0.45), GOLD2, [sd * 0.6, 0.5, -0.15]);
  put(L, box(0.8, 0.2, 0.95), GOLD, [sd * 0.62, 0.1, -0.45]);
  [-0.25, 0, 0.25].forEach((dx) => put(L, slope(0.14, 0.14, 0.3), GPU, [sd * 0.62 + dx, 0.08, -1.05]));
});
// ---- TAIL: a crystal fan
const tail = joint('Tail', [0, 1.1, 1.25], { type: 'move', axis: [0, 1, 0], amp: 0.2, speed: 2.6 });
put(tail, box(1.1, 0.45, 0.6), BACK2, [0, 0.95, 1.35]);
[-2, -1, 0, 1, 2].forEach((k) => xtal(tail, [k * 0.2, 0.95, 1.5], [k * 0.4, -0.15, 1], 1.0 - Math.abs(k) * 0.12, 0.2, k % 2 ? AME2 : k === 0 ? AME : AME3, k === 0 ? GPU : null));
// ---- HEAD: gold beak, glowing slit eyes under heavy brows, crown of amethyst spires
const head = joint('Head', [0, 4.7, -0.1], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 1.0 });
put(head, box(1.9, 1.55, 1.8), BACK, [0, 5.6, -0.2]);
put(head, box(1.7, 0.2, 1.6), BACK2, [0, 6.42, -0.2]); // cap
put(head, box(1.5, 0.7, 0.12), FRONT, [0, 5.1, -1.12]); // pale cheeks / throat
[-1, 1].forEach((sd) => {
  put(head, box(0.12, 0.5, 0.7), GPK, [sd * 0.98, 5.15, -0.6]); // glowing cheek crest (an emperor's ear patch)
  put(head, box(0.12, 0.25, 0.4), GW, [sd * 1.0, 5.15, -0.6]);
  // slit eyes: dark socket, a glowing magenta slit, a white-hot core, a heavy brow slanting down to the middle
  put(head, box(0.6, 0.3, 0.06), DARK, [sd * 0.45, 5.7, -1.13], [0, 0, sd * 0.2]);
  put(head, box(0.5, 0.1, 0.06), GPK, [sd * 0.45, 5.68, -1.17], [0, 0, sd * 0.2]);
  put(head, box(0.22, 0.06, 0.04), GW, [sd * 0.43, 5.68, -1.2], [0, 0, sd * 0.2]);
  put(head, box(0.72, 0.2, 0.3), BACK2, [sd * 0.45, 5.92, -1.15], [0, 0, sd * 0.3]);
});
// stepped gold beak, crystal tip
put(head, box(0.55, 0.4, 0.4), GOLD, [0, 5.3, -1.3]);
put(head, slope(0.42, 0.25, 0.5), GOLD, [0, 5.42, -1.7]);
put(head, box(0.42, 0.14, 0.5), GOLD2, [0, 5.22, -1.7]); // lower beak
put(head, box(0.5, 0.04, 0.06), DARK, [0, 5.3, -1.52]);
dia(head, [0, 5.25, -2.0], 0.2, GPU);
// GOLD CROWN: a square ring + amethyst spires
[[0, -0.95, 1.9, 0.18], [0, 0.55, 1.9, 0.18], [-0.86, -0.2, 0.18, 1.6], [0.86, -0.2, 0.18, 1.6]].forEach(([x, z, sx, sz]) => put(head, box(sx, 0.35, sz), GOLD, [x, 6.55, z]));
[[0, -0.95], [0, 0.55], [-0.86, -0.2], [0.86, -0.2]].forEach(([x, z]) => put(head, box(x ? 0.22 : 0.4, 0.1, x ? 0.4 : 0.22), GOLD2, [x, 6.42, z]));
xtal(head, [0, 6.6, -0.95], [0, 1, -0.15], 1.1, 0.3, AME, GPU);
[[-0.6, -0.95], [0.6, -0.95], [-0.86, -0.2], [0.86, -0.2], [-0.6, 0.55], [0.6, 0.55]].forEach(([x, z], i) => {
  xtal(head, [x, 6.6, z], [x * 0.3, 1, z * 0.3], 0.75, 0.22, i % 2 ? AME3 : AME2);
  dia(head, [x * 1.04, 6.55, z + (z < 0 ? -0.1 : 0.1)], 0.12, GPK);
});
// ---- THE CROWN GEM (hovers + spins)
const CG = [0, 7.85, -0.2];
const cgem = joint('CrownGem', CG, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.5 });
put(cgem, box(0.55, 0.9, 0.55), GPK, CG, [0, Math.PI / 4, 0]);
put(cgem, box(0.38, 0.38, 0.38), GPK, [CG[0], CG[1] + 0.5, CG[2]], [Math.PI / 4, 0, Math.PI / 4]);
put(cgem, box(0.38, 0.38, 0.38), GPK, [CG[0], CG[1] - 0.5, CG[2]], [Math.PI / 4, 0, Math.PI / 4]);
put(cgem, box(0.3, 0.5, 0.3), GW, CG, [0, Math.PI / 4, 0]);
[[0, 0.65, 1.42, 0.12], [0, -0.65, 1.42, 0.12], [0.65, 0, 0.12, 1.42], [-0.65, 0, 0.12, 1.42]].forEach(([x, z, sx, sz]) => put(cgem, box(sx, 0.12, sz), GOLD, [CG[0] + x, CG[1], CG[2] + z]));
[[0.65, 0.65], [-0.65, 0.65], [0, -0.65]].forEach(([x, z]) => dia(cgem, [CG[0] + x, CG[1], CG[2] + z], 0.2, AME3));
// ---- VFX
fx('body', [0, 4.6, 0.8], 'glitter', { rate: 10, color: 0xff6bd8, color2: 0xd06bff, light: 4 });
fx('CrownGem', CG, 'stars', { rate: 5, color: 0xffe6ff, color2: 0xd06bff, light: 4 });
// ---- ITS OWN TRICKS
act('Crystal Slide', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -1.2, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'body', k: 'lift', a: -0.6, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0.1, t1: 2.3 },
]);
act('Gem Flare', 2.2, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -1.1, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 1.1, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'CrownGem', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'CrownGem', k: 'lift', a: 0.9, c: 'bump', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0, t1: 2.2 },
]);
act('Shatter Stomp', 1.6, [
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'bump', t0: 0.5, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 2, t0: 0, t1: 1.0 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 1.0, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 11, t0: 1.35, t1: 1.6 },
]);
act('Royal Bow', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0.1, t1: 1.9 },
  { p: 'WingP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'hold', t0: 0.1, t1: 1.9 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0.1, t1: 1.9 },
]);
// ==== MODEL END
