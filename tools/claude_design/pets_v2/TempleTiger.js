// META {"name":"Temple Tiger","rarity":"Mythic","egg":"Jungle","anim":"Cat","accent":"#3dff9a","bg":"#0e1a12","cam":[7,4.6,-12],"look":[0,2.5,-0.3]}
// ==== MODEL START
// TEMPLE TIGER v3 (MYTHIC, menacing) - BLOCK BUILT (BLOCK_GUIDE.md). A sabre-toothed temple guardian crouched to
// pounce: raised shoulders / middle / hips of burnt-orange hide with heavy black stripe slabs over the back + down the
// sides, a sand belly + chest; a big block head held low with a snarling dropped jaw GLOWING with jade spirit light,
// two huge stepped sabre fangs, narrow jade slit eyes under a gold war-mask with swept-back horn prongs, pinned ears,
// a cheek ruff of slopes. Dark-gold temple armour (spiked pauldrons with jade runes, a leather chest plate with a
// jade medallion, hip guards, gauntlets), black hooked claws, a spine of gold blade slopes with jade edges, a tail
// banded black + spiked gold ending in a jade spirit flame, and a golden wheel of jade-glyph blades spinning behind
// its shoulders.
const ORG = S(0xae4a16), ORG2 = S(0x82360d), SAND = S(0xb59468), INK = S(0x16100d), INK2 = S(0x261a14);
const GOLD = S(0xc9922a), GOLD2 = S(0x8a5e18), LTH = S(0x4a1e16), FANG = S(0xe8dcc0);
const CLAW = S(0x15100e), DARK = P(0x050806);
const JG = G(0x3dff9a), JG2 = G(0xb6ffd8), AMB = G(0xffb52a);
// a block stretched from a to b (links overlap like bricks)
const bar = (parent, a, b, w, h, mat, ext) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, h, d.length() + (ext ?? 0.15)), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
};
// a pointed spike block from a along dir: a square bar + a thinner stepped point, turned 45 deg
const prong = (parent, a, dir, len, w, mat, tip) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const at = (k) => [a[0] + d.x * len * k, a[1] + d.y * len * k, a[2] + d.z * len * k];
  bar(parent, a, at(0.62), w, w, mat, 0.05).rotateZ(Math.PI / 4);
  bar(parent, at(0.55), at(1), w * 0.5, w * 0.5, tip || mat, 0).rotateZ(Math.PI / 4);
};
// ---- BODY: crouched - raised shoulders, deep chest, hips a little lower
put(root, box(2.3, 1.9, 1.3), ORG, [0, 2.5, -0.85]);
put(root, box(2.1, 1.65, 1.4), ORG, [0, 2.1, 0.25]);
put(root, box(2.0, 1.55, 1.3), ORG, [0, 2.0, 1.35]);
put(root, box(1.5, 0.12, 3.3), SAND, [0, 1.25, 0.3]); // belly
put(root, box(1.5, 1.3, 0.12), SAND, [0, 2.2, -1.53]); // chest
// heavy black stripes: across the back + down the sides
[[-1.15, 3.47, 2.3, 1.2], [-0.55, 3.47, 2.3, 1.2], [0.15, 2.95, 2.1, 1.0], [0.65, 2.95, 2.1, 1.0], [1.15, 2.8, 2.0, 0.9], [1.65, 2.8, 2.0, 0.9]].forEach(([z, y, w, h]) => {
  put(root, box(w * 0.7, 0.08, 0.22), INK, [0, y + 0.02, z], [0, 0.25, 0]);
  [-1, 1].forEach((sd) => put(root, box(0.08, h, 0.2), INK, [sd * (w / 2 + 0.03), y - h / 2 - 0.05, z], [sd * 0.25, 0, 0]));
});
// spine: gold blade slopes with jade edges
[[-0.85, 3.5], [-0.2, 3.5], [0.45, 2.98], [1.05, 2.98], [1.6, 2.83]].forEach(([z, y], i) => {
  put(root, slope(0.22, 0.6 - i * 0.05, 0.6), i % 2 ? GOLD2 : GOLD, [0, y + 0.25, z], [0, Math.PI, 0]);
  put(root, box(0.06, 0.06, 0.4), JG, [0, y + 0.06, z + 0.05]);
});
// ARMOUR: a leather chest plate + gold medallion with a glowing jade heart
put(root, box(1.15, 1.05, 0.16), LTH, [0, 2.1, -1.64]);
put(root, box(0.5, 0.5, 0.12), GOLD, [0, 2.2, -1.74], [0, 0, Math.PI / 4]);
put(root, box(0.24, 0.24, 0.08), JG, [0, 2.2, -1.82], [0, 0, Math.PI / 4]);
// spiked gold pauldrons with jade runes
[-1, 1].forEach((sd) => {
  put(root, box(0.95, 0.6, 1.2), GOLD2, [sd * 1.2, 3.35, -0.85], [0, 0, -sd * 0.45]);
  put(root, box(0.98, 0.12, 1.24), GOLD, [sd * 1.35, 3.08, -0.85], [0, 0, -sd * 0.45]);
  for (let k = 0; k < 3; k++) prong(root, [sd * (1.3 + k * 0.03), 3.5 - k * 0.05, -1.2 + k * 0.35], [sd * 0.75, 1, 0.15 + k * 0.1], 0.75 - k * 0.12, 0.2, GOLD);
  put(root, box(0.06, 0.32, 0.32), JG, [sd * 1.6, 3.25, -0.85], [0, 0, -sd * 0.45]);
  put(root, box(0.07, 0.16, 0.16), GOLD2, [sd * 1.62, 3.25, -0.85], [0, 0, -sd * 0.45]);
  // gold hip guards with a jade slit + a rear spike
  put(root, box(0.6, 0.45, 0.9), GOLD2, [sd * 0.95, 2.82, 1.35], [0, 0, -sd * 0.45]);
  put(root, box(0.06, 0.06, 0.6), JG, [sd * 1.22, 2.65, 1.35], [0, 0, -sd * 0.45]);
  prong(root, [sd * 1.05, 2.95, 1.6], [sd * 0.6, 0.7, 0.6], 0.6, 0.18, GOLD);
});
// ---- HEAD (low + forward): skull, open snarl, sabre fangs, slit eyes, golden war-mask, pinned ears
const head = joint('Head', [0, 2.5, -1.45], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.3 });
put(head, box(1.8, 1.4, 1.5), ORG, [0, 2.6, -2.2]);
put(head, box(1.6, 0.2, 1.2), ORG2, [0, 3.36, -2.15]); // crown
put(head, box(1.1, 0.5, 0.6), ORG2, [0, 2.4, -3.1]); // snarling upper muzzle
put(head, slope(0.7, 0.35, 0.55), ORG, [0, 2.8, -3.05]); // nose bridge
put(head, box(1.0, 0.2, 0.55), SAND, [0, 2.08, -3.1]); // upper lip
put(head, box(0.34, 0.2, 0.14), INK, [0, 2.6, -3.44]); // nose
[0, 1].forEach((k) => put(head, box(0.5 - k * 0.1, 0.05, 0.06), INK, [0, 2.72 + k * 0.1, -3.2 + k * 0.12], [0.5, 0, 0])); // snarl wrinkles
put(head, box(0.85, 0.24, 0.9), SAND, [0, 1.55, -2.8], [-0.4, 0, 0]); // dropped lower jaw
put(head, box(0.8, 0.1, 0.75), JG, [0, 1.8, -2.75], [-0.25, 0, 0]); // jade spirit light in the open jaw
put(head, box(0.6, 0.35, 0.3), JG2, [0, 1.95, -2.4]); // glowing throat
[-1, 1].forEach((sd) => {
  // SABRE FANGS: a long stepped block + a point; small teeth top and bottom
  bar(head, [sd * 0.32, 2.05, -3.25], [sd * 0.3, 1.5, -3.32], 0.18, 0.16, FANG, 0.05);
  put(head, slope(0.1, 0.35, 0.12), FANG, [sd * 0.3, 1.3, -3.33], [-Math.PI / 2, 0, 0]);
  [0, 1, 2].forEach((k) => {
    put(head, box(0.08, 0.14, 0.08), FANG, [sd * (0.4 - k * 0.04), 1.92, -2.95 + k * 0.2]);
    put(head, box(0.08, 0.14, 0.08), FANG, [sd * (0.3 - k * 0.06), 1.62 - k * 0.04, -3.05 + k * 0.18]);
  });
  // cheek ruff: slopes sweeping back with ink tips
  [[0.15, 0], [-0.15, 0.1], [-0.45, 0.2]].forEach(([dy, dz], k) => {
    put(head, slope(0.3, 0.3, 0.7), k % 2 ? ORG2 : ORG, [sd * 0.98, 2.45 + dy, -1.85 + dz], [0, Math.PI - sd * 0.5, 0]);
    put(head, box(0.12, 0.12, 0.12), INK, [sd * 1.2, 2.4 + dy, -1.55 + dz]);
  });
  // EYE: dark socket, narrow jade slit (inner end low), a gold mask brow plate over it
  put(head, box(0.55, 0.26, 0.06), DARK, [sd * 0.48, 2.78, -2.97], [0, 0, sd * 0.3]);
  put(head, box(0.46, 0.1, 0.06), JG2, [sd * 0.48, 2.76, -3.01], [0, 0, sd * 0.3]);
  put(head, box(0.18, 0.05, 0.04), JG, [sd * 0.46, 2.76, -3.04], [0, 0, sd * 0.3]);
  put(head, box(0.72, 0.18, 0.4), GOLD, [sd * 0.48, 3.0, -2.92], [0, 0, sd * 0.45]);
  // pinned-back ears, black tipped
  put(head, slope(0.42, 0.25, 0.75), ORG, [sd * 0.62, 3.45, -1.75], [0, Math.PI - sd * 0.4, 0]);
  put(head, box(0.2, 0.12, 0.2), INK, [sd * 0.78, 3.42, -1.4]);
  // war-mask horn prongs sweeping back over the head, jade tips
  bar(head, [sd * 0.35, 3.3, -2.7], [sd * 0.5, 3.75, -2.2], 0.22, 0.22, GOLD);
  bar(head, [sd * 0.5, 3.75, -2.2], [sd * 0.64, 3.95, -1.55], 0.17, 0.17, GOLD);
  bar(head, [sd * 0.64, 3.95, -1.55], [sd * 0.72, 3.98, -1.0], 0.12, 0.12, GOLD2);
  put(head, box(0.14, 0.14, 0.14), JG, [sd * 0.73, 3.98, -0.92], [Math.PI / 4, 0, Math.PI / 4]);
  // black whisker stripes on the cheeks
  [0, 1].forEach((k) => put(head, box(0.06, 0.08, 0.55), INK, [sd * 0.93, 2.75 - k * 0.25, -2.15], [0.2, 0, 0]));
});
// GOLD WAR-MASK: a forehead shield with a glowing jade glyph + an amber gem, forehead stripes behind it
put(head, box(1.0, 0.42, 0.14), GOLD2, [0, 3.2, -2.97]);
[-1, 1].forEach((sd) => put(head, box(0.5, 0.2, 0.16), GOLD, [sd * 0.26, 3.04, -3.0], [0, 0, sd * 0.4]));
put(head, box(0.06, 0.3, 0.05), JG, [0, 3.22, -3.06]);
put(head, box(0.24, 0.06, 0.05), JG, [0, 3.26, -3.06]);
put(head, box(0.16, 0.16, 0.1), AMB, [0, 3.48, -2.97], [0, 0, Math.PI / 4]);
prong(head, [0, 3.45, -2.85], [0, 1, 0.5], 0.6, 0.18, GOLD);
[-0.35, 0.35].forEach((x) => put(head, box(0.12, 0.06, 0.6), INK, [x, 3.48, -2.2], [0, x, 0]));
// ---- LEGS (rule 8: shoulder + haunch blocks stand proud of the body, the joint at the top of each)
[[-1.1, 'F'], [1.35, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.95;
    const top = fb === 'F' ? 2.55 : 2.5;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, top, z], { type: 'leg', phase: sd });
    if (fb === 'F') {
      put(L, box(0.72, 0.9, 0.85), ORG, [x, 2.1, z]);
      put(L, box(0.6, 1.5, 0.6), ORG, [x * 1.04, 0.95, z - 0.05]);
      put(L, box(0.72, 0.38, 0.72), GOLD2, [x * 1.04, 0.66, z - 0.05]); // gold gauntlet
      [0.47, 0.85].forEach((y) => put(L, box(0.76, 0.06, 0.76), GOLD, [x * 1.04, y, z - 0.05]));
      put(L, box(0.07, 0.2, 0.05), JG, [x * 1.04, 0.66, z - 0.43]);
      put(L, box(0.18, 0.06, 0.05), JG, [x * 1.04, 0.7, z - 0.43]);
      prong(L, [x * 1.04 + sd * 0.35, 0.7, z], [sd, 0.4, 0.3], 0.4, 0.14, GOLD);
    } else {
      put(L, box(0.75, 1.3, 1.2), ORG, [x, 1.85, z]);
      put(L, box(0.08, 0.6, 0.2), INK, [x + sd * 0.4, 1.9, z - 0.2]);
      put(L, box(0.08, 0.6, 0.2), INK, [x + sd * 0.4, 1.9, z + 0.25]);
      put(L, box(0.5, 1.1, 0.5), ORG2, [x, 0.7, z + 0.15]);
    }
    put(L, box(0.64, 0.1, 0.64), INK, [x * 1.02, 1.25, z - (fb === 'F' ? 0.05 : -0.15)]); // stripe ring
    put(L, box(0.75, 0.28, 0.85), ORG2, [x * 1.02, 0.14, z - 0.2]); // paw
    [-0.22, 0, 0.22].forEach((dx) => put(L, slope(0.12, 0.18, 0.3), CLAW, [x * 1.02 + dx, 0.09, z - 0.75]));
  });
});
// ---- TAIL (lashes): stepped blocks, black bands, a spiked gold ring, ending in a jade spirit flame
const tail = joint('Tail', [0, 2.3, 1.95], { type: 'move', axis: [0, 1, 0], amp: 0.32, speed: 2.4 });
const tp = [[0, 2.3, 1.95], [0, 2.55, 2.55], [0, 3.1, 2.95], [0, 3.75, 2.85]];
for (let i = 0; i < tp.length - 1; i++) {
  bar(tail, tp[i], tp[i + 1], 0.42 - i * 0.06, 0.42 - i * 0.06, ORG, 0.2);
  bar(tail, tp[i], tp[i + 1], 0.48 - i * 0.06, 0.48 - i * 0.06, i === 1 ? GOLD : INK, -0.5);
}
[-1, 1].forEach((sd) => prong(tail, [sd * 0.2, 2.82, 2.75], [sd, 0.2, 0.3], 0.4, 0.12, GOLD));
const TT = tp[tp.length - 1];
put(tail, box(0.45, 0.45, 0.45), JG, TT, [0, Math.PI / 4, 0]);
prong(tail, [TT[0], TT[1] + 0.1, TT[2]], [0, 1, 0.15], 0.8, 0.32, JG, JG2);
prong(tail, [TT[0] + 0.12, TT[1], TT[2]], [0.6, 1, 0.2], 0.5, 0.2, JG2);
prong(tail, [TT[0] - 0.12, TT[1], TT[2]], [-0.6, 1, 0.2], 0.5, 0.2, JG2);
// ---- THE BLADE WHEEL: a golden ring of jade-glyph blades spinning behind its shoulders
const SW = [0, 4.75, 0.45];
const wheel = joint('SunWheel', SW, { type: 'move', axis: [0, 0, 1], amp: 0, speed: 0, spin: 0.9 });
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
  put(wheel, box(1.1, 0.18, 0.18), GOLD2, [SW[0] + Math.cos(a) * 1.35, SW[1] + Math.sin(a) * 1.35, SW[2]], [0, 0, a + Math.PI / 2]);
  put(wheel, box(0.88, 0.07, 0.07), JG, [SW[0] + Math.cos(a) * 1.12, SW[1] + Math.sin(a) * 1.12, SW[2] - 0.05], [0, 0, a + Math.PI / 2]);
}
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  const p = [SW[0] + Math.cos(a) * 1.4, SW[1] + Math.sin(a) * 1.4, SW[2]];
  put(wheel, box(0.34, 0.4, 0.2), k % 2 ? GOLD : GOLD2, p, [0, 0, a - Math.PI / 2]);
  put(wheel, box(0.14, 0.22, 0.04), k % 2 ? JG : AMB, [p[0], p[1], p[2] - 0.12], [0, 0, a - Math.PI / 2]);
  // a hooked blade: out along the radius, raked forward in the spin direction
  prong(wheel, [SW[0] + Math.cos(a) * 1.55, SW[1] + Math.sin(a) * 1.55, SW[2]], [Math.cos(a) - Math.sin(a) * 0.5, Math.sin(a) + Math.cos(a) * 0.5, 0], 0.6, 0.18, GOLD);
}
// ---- VFX
fx('Tail', [TT[0], TT[1] + 0.35, TT[2]], 'flame', { rate: 16, size: [0.45, 0.05], color: 0x3dff9a, color2: 0x0a8a4a, light: 5 });
fx('body', [0, 2.2, 0.3], 'souls', { onPart: true, rate: 6, color: 0x3dff9a, color2: 0x0a5a32 });
fx('SunWheel', SW, 'glitter', { onPart: true, rate: 10, color: 0xffd34a, color2: 0xfff0b0 });
fx('Head', [0, 1.9, -3.05], 'embers', { rate: 10, size: [0.16, 0], color: 0xb6ffd8, color2: 0x1aff8a, light: 4 });
// ---- ITS OWN TRICKS
act('Pounce', 2.0, [
  { p: 'body', k: 'lift', a: -0.3, c: 'hold', t0: 0, t1: 0.7 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'hold', t0: 0, t1: 0.7 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 6, t0: 0, t1: 0.7 },
  { p: 'body', k: 'lift', a: 1.6, c: 'bump', t0: 0.65, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0.65, t1: 1.6 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'bump', t0: 0.7, t1: 1.6 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'bump', t0: 0.7, t1: 1.6 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.7, t1: 1.6 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.7, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.7, t1: 1.6 },
]);
act('Temple Roar', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0.1, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 10, t0: 0.5, t1: 1.8 },
  { p: 'SunWheel', k: 'rot', ax: [0, 0, 1], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 4, t0: 0, t1: 2.2 },
]);
act('Claw Rake', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.18, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.2, c: 'bump', t0: 0.1, t1: 0.6 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.2, c: 'bump', t0: 0.55, t1: 1.05 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.2, c: 'bump', t0: 1.0, t1: 1.5 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.2, c: 'wave', f: 2, t0: 0, t1: 1.6 },
]);
act('Sabre Lunge', 1.7, [
  { p: 'body', k: 'lift', a: -0.25, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0.55, t1: 1.15 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.55, t1: 1.05 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0.55, t1: 1.05 },
  { p: 'SunWheel', k: 'rot', ax: [0, 0, 1], a: -Math.PI * 2, c: 'ramp', t0: 0.4, t1: 1.7 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 5, t0: 0, t1: 1.7 },
]);
// ==== MODEL END
