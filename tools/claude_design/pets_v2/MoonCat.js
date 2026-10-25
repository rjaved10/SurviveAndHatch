// META {"name":"Moon Cat","rarity":"Legendary","egg":"Cosmic","anim":"Cat","accent":"#c8a8ff","bg":"#0c0c24","cam":[6.5,4.8,-10.5],"look":[0,2.9,0.2]}
// ==== MODEL START
// MOON CAT v3 (Legendary) - BLOCK BUILT (BLOCK_GUIDE.md). A sleek midnight-indigo night cat, regal and cold: a long
// slender cat build (chest / middle / hips, a neck, thick back thighs), a darker back, a pale lavender chest + muzzle,
// fur dusted with tiny glowing star diamonds; a short royal-violet STARRY MANTLE over the shoulders with silver trim,
// gold star blocks and a glowing moonstone clasp; a skull with a darker brow, glowing lavender slit eyes under angled
// brows, little fangs, silver whiskers; tall stepped ears with lavender insides, silver cuffs and dangling star
// earrings; a silver tiara holding a glowing block CRESCENT on its brow; silver anklets; a long stepped tail curling
// up into a glowing crescent. Legendary extra: a big block CRESCENT MOON with a silver halo and two stars orbiting it.
const FUR = S(0x2c2c70), FUR2 = S(0x1c1c4a), FUR3 = S(0x3e3f92), CHEST = S(0x8e8ad0), INNER = S(0x7a5ab8);
const CAPE = S(0x4a2290), CAPE2 = S(0x351870), SIL = S(0xc8cce0), SIL2 = S(0x9aa0bc), DARK = P(0x08081a), FANG = P(0xf0eefa);
const MOON = G(0xfff0a8), MOON2 = G(0xffe070), LAV = G(0xc8a8ff), STAR = G(0xffffff);
// a 4-point star of two crossed thin blocks (facing ±Z by default)
const star4 = (parent, at, s, mat, ry) => {
  put(parent, box(s * 0.3, s, s * 0.3), mat, at, [0, ry || 0, 0]);
  put(parent, box(s, s * 0.3, s * 0.3), mat, at, [0, ry || 0, 0]);
};
// a block crescent: stepped blocks along 3/4 of a ring in the XY plane (turned by ry about Y), thick in the middle
const crescentB = (parent, c, r, s, mat, ry, a0) => {
  const n = 7;
  for (let k = 0; k < n; k++) {
    const a = (a0 || 0) + (k / (n - 1)) * Math.PI * 1.25;
    const t = 1 - Math.abs(k / (n - 1) - 0.5) * 1.3;
    const lx = Math.cos(a) * r, ly = Math.sin(a) * r;
    const cy = Math.cos(ry || 0), sy = Math.sin(ry || 0);
    put(parent, box(s * t, s * t, s * 0.7), mat, [c[0] + lx * cy, c[1] + ly, c[2] - lx * sy], [0, ry || 0, a]);
  }
};
// ---- BODY
put(root, box(1.5, 1.35, 1.0), FUR, [0, 2.2, -0.75]);
put(root, box(1.35, 1.15, 1.3), FUR, [0, 2.15, 0.4]);
put(root, box(1.5, 1.3, 1.0), FUR, [0, 2.2, 1.45]);
put(root, box(1.2, 0.14, 1.6), FUR2, [0, 2.8, 0.9]); // darker back
put(root, box(1.0, 0.14, 2.6), CHEST, [0, 1.52, 0.4]); // pale belly
put(root, box(0.95, 1.0, 0.1), CHEST, [0, 2.1, -1.28]); // pale chest
put(root, box(1.0, 0.9, 0.75), FUR, [0, 2.85, -1.1]); // neck
// star dust in the fur (tiny glowing diamonds on the flanks + back)
[-1, 1].forEach((sd) => {
  [[2.4, -0.3], [1.95, 0.4], [2.45, 1.0], [2.0, 1.6], [2.5, 0.2]].forEach(([y, z], k) => put(root, box(0.05, 0.12, 0.12), k % 2 ? LAV : STAR, [sd * (z > 0.9 || z < -0.2 ? 0.77 : 0.69), y, z], [Math.PI / 4, 0, 0]));
});
[[0.3, 1.2], [-0.3, 1.6], [0.1, 0.6]].forEach(([x, z]) => put(root, box(0.12, 0.05, 0.12), STAR, [x, 2.9, z], [0, Math.PI / 4, 0]));
// STARRY MANTLE: a violet cloak over the shoulders, silver trim, gold stars, glowing moonstone clasp
put(root, box(1.7, 0.3, 1.5), CAPE, [0, 2.95, -0.45]);
put(root, box(1.74, 0.1, 0.12), SIL, [0, 2.86, -1.22]); // front trim
[-1, 1].forEach((sd) => {
  put(root, box(0.14, 1.0, 1.5), CAPE2, [sd * 0.84, 2.5, -0.45]); // side flaps
  put(root, box(0.16, 0.1, 1.52), SIL, [sd * 0.85, 2.0, -0.45]); // hem trim
  star4(root, [sd * 0.92, 2.55, -0.75], 0.24, MOON, Math.PI / 2);
  star4(root, [sd * 0.92, 2.3, -0.15], 0.18, MOON, Math.PI / 2);
  put(root, box(0.14, 0.14, 0.14), LAV, [sd * 0.55, 3.14, -0.8], [Math.PI / 4, 0, Math.PI / 4]);
});
put(root, box(0.36, 0.36, 0.12), SIL, [0, 2.75, -1.3], [0, 0, Math.PI / 4]);
put(root, box(0.2, 0.2, 0.08), LAV, [0, 2.75, -1.38], [0, 0, Math.PI / 4]);
// ---- LEGS: thigh + shin + paw, silver anklets with a moon gem, silver claws
[[-0.85, 'F'], [1.5, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * (fb === 'F' ? 0.4 : 0.58); // rule 8: front 0.1 inside the chest, back haunch 0.14 proud
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, fb === 'F' ? 1.72 : 1.97, z], { type: 'leg', phase: sd });
    if (fb === 'F') put(L, box(0.48, 0.75, 0.48), FUR, [x, 1.35, z]);
    else put(L, box(0.62, 1.05, 0.82), FUR, [x, 1.45, z]);
    put(L, box(0.42, 0.95, 0.42), FUR, [x, 0.55, z]);
    put(L, box(0.5, 0.14, 0.5), SIL, [x, 0.55, z]); // anklet
    put(L, box(0.12, 0.12, 0.08), MOON, [x, 0.55, z - 0.28], [0, 0, Math.PI / 4]);
    put(L, box(0.5, 0.2, 0.64), FUR2, [x, 0.1, z - 0.08]);
    [-0.13, 0, 0.13].forEach((dx) => put(L, slope(0.07, 0.08, 0.16), SIL2, [x + dx, 0.06, z - 0.47]));
  });
});
// ---- TAIL: long stepped blocks curling up + forward, the curled tip a glowing crescent with silver rings
const tail = joint('Tail', [0, 2.6, 1.9], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 1.8 });
[[2.55, 2.1, 0.5], [2.85, 2.55, 0.9], [3.35, 2.9, 1.3], [3.95, 3.05, 1.6], [4.55, 2.95, 1.9], [5.0, 2.65, 2.3]].forEach(([y, z, a], i) => put(tail, box(0.36 - i * 0.015, 0.36 - i * 0.015, 0.6), i === 2 ? FUR3 : FUR, [0, y, z], [-a, 0, 0]));
put(tail, box(0.42, 0.1, 0.42), SIL, [0, 3.35, 2.9], [-1.3, 0, 0]);
put(tail, box(0.3, 0.3, 0.4), MOON, [0, 5.2, 2.25], [-2.6, 0, 0]);
put(tail, box(0.25, 0.25, 0.4), MOON, [0, 5.2, 1.9], [-3.3, 0, 0]);
put(tail, slope(0.2, 0.2, 0.35), MOON2, [0, 5.0, 1.62], [-0.6, 0, 0]);
// ---- HEAD
const head = joint('Head', [0, 3.0, -1.2], { type: 'move', axis: [0, 0, 1], amp: 0.06, speed: 1.3 });
put(head, box(1.75, 1.4, 1.4), FUR, [0, 3.75, -1.75]);
put(head, box(1.8, 0.22, 0.32), FUR2, [0, 4.28, -2.35]); // brow
put(head, box(0.85, 0.42, 0.45), CHEST, [0, 3.3, -2.6]); // muzzle
put(head, box(0.3, 0.16, 0.12), DARK, [0, 3.48, -2.86]); // nose
put(head, box(0.7, 0.2, 0.42), CHEST, [0, 3.02, -2.5]); // jaw
put(head, box(0.5, 0.04, 0.05), DARK, [0, 3.14, -2.83]); // stern mouth line
[-1, 1].forEach((sd) => {
  put(head, slope(0.07, 0.08, 0.16), FANG, [sd * 0.14, 3.0, -2.74], [Math.PI / 2, 0, 0]);
  put(head, box(0.4, 0.5, 0.55), FUR3, [sd * 0.78, 3.35, -2.2]); // cheek tufts
  // glowing lavender slit eyes under angled brows
  put(head, box(0.58, 0.34, 0.06), DARK, [sd * 0.44, 3.92, -2.47]);
  put(head, box(0.46, 0.25, 0.06), LAV, [sd * 0.44, 3.92, -2.5]);
  put(head, box(0.07, 0.25, 0.05), DARK, [sd * 0.36, 3.92, -2.53]);
  put(head, box(0.05, 0.05, 0.04), STAR, [sd * 0.53, 3.98, -2.55]);
  put(head, box(0.62, 0.12, 0.12), FUR2, [sd * 0.45, 4.12, -2.5], [0, 0, sd * 0.2]);
  // silver whiskers
  [0, 1].forEach((k) => put(head, box(0.75, 0.05, 0.05), SIL2, [sd * 0.8, 3.28 - k * 0.13, -2.66], [0, 0, sd * (0.08 - k * 0.12)]));
  // tall stepped ears, lavender insides, silver cuffs, a dangling star earring
  put(head, box(0.55, 0.45, 0.4), FUR, [sd * 0.55, 4.6, -1.55]);
  put(head, box(0.42, 0.42, 0.34), FUR, [sd * 0.62, 5.0, -1.55]);
  put(head, box(0.3, 0.38, 0.26), FUR, [sd * 0.68, 5.38, -1.55]);
  put(head, slope(0.2, 0.3, 0.2), FUR2, [sd * 0.7, 5.7, -1.55], [Math.PI / 2, 0, 0]);
  put(head, box(0.28, 0.75, 0.05), INNER, [sd * 0.6, 4.95, -1.77]);
  put(head, box(0.48, 0.12, 0.38), SIL, [sd * 0.62, 4.82, -1.55]); // cuff
  put(head, box(0.04, 0.3, 0.04), SIL, [sd * 0.88, 4.65, -1.55]);
  star4(head, [sd * 0.88, 4.42, -1.55], 0.2, LAV);
});
// SILVER TIARA with the glowing crescent moon
put(head, box(1.8, 0.12, 0.12), SIL, [0, 4.44, -2.38]);
put(head, box(0.34, 0.34, 0.1), SIL2, [0, 4.5, -2.42], [0, 0, Math.PI / 4]);
crescentB(head, [0, 4.85, -2.42], 0.28, 0.18, MOON, 0, -Math.PI * 0.12);
put(head, box(0.12, 0.12, 0.06), LAV, [0, 4.5, -2.5], [0, 0, Math.PI / 4]);
// ---- THE ORBITING MOON (spins round the cat)
const OC = [0, 3.4, 0.2];
const moon = joint('Moon', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.7 });
const MP = [OC[0] + 2.6, OC[1] + 1.3, OC[2]];
crescentB(moon, MP, 0.62, 0.42, MOON, Math.PI / 2, Math.PI * 0.4);
put(moon, box(0.2, 0.2, 0.2), MOON2, [MP[0], MP[1] + 0.1, MP[2] + 0.1], [Math.PI / 4, 0, Math.PI / 4]);
for (let k = 0; k < 10; k++) { // a silver halo ring of little blocks round the moon
  const a = (k / 10) * Math.PI * 2;
  put(moon, box(0.12, 0.12, 0.12), SIL, [MP[0] + Math.cos(a) * 0.3, MP[1] + Math.sin(a) * 0.95, MP[2] + Math.cos(a) * 0.9]);
}
star4(moon, [OC[0] - 2.4, OC[1] + 1.7, OC[2] + 0.9], 0.55, STAR);
star4(moon, [OC[0] - 1.3, OC[1] + 1.1, OC[2] - 2.3], 0.42, LAV);
// ---- VFX
fx('Moon', [MP[0], MP[1], MP[2]], 'stars', { rate: 6, color: 0xfff0a8, color2: 0xc8a8ff, light: 4 });
fx('Head', [0, 4.85, -2.42], 'glitter', { rate: 6, color: 0xc8a8ff, color2: 0xffffff });
// ---- ITS OWN TRICKS
act('Lunar Pounce', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'bump', t0: 0, t1: 0.55 },
  { p: 'body', k: 'lift', a: 1.6, c: 'bump', t0: 0.45, t1: 1.45 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.45, t1: 1.45 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.45, t1: 1.45 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.45, t1: 1.45 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0.45, t1: 1.45 },
]);
act('Eclipse Spin', 2.0, [
  { p: 'Moon', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'Moon', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.3, t1: 1.7 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0.1, t1: 1.9 },
]);
act('Night Arch', 2.0, [
  { p: 'body', k: 'lift', a: 0.45, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 3, t0: 0.3, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 7, t0: 0.4, t1: 1.6 },
]);
act('Moonlit Stretch', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.22, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'hold', t0: 0.05, t1: 2.1 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'hold', t0: 0.05, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0.2, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0.1, t1: 2.1 },
]);
// ==== MODEL END
