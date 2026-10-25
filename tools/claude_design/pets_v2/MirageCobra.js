// META {"name":"Mirage Cobra","rarity":"Legendary","egg":"Desert","anim":"Cobra","accent":"#3ff5e6","bg":"#241c12","cam":[6,4.6,-11],"look":[0,3.0,0]}
// ==== MODEL START
// MIRAGE COBRA v3 (Legendary) - BLOCK BUILT (BLOCK_GUIDE.md). A golden-sand cobra coiled in two fat block rings
// (darker scale slabs + glowing turquoise studs on top), rising on a stepped neck with cream belly plates to a
// layered mint head (stepped snout, darker jaw, heavy gold lids over glowing turquoise slit eyes - Legendary: no
// smile). Its royal hood (two halves that flare) is teal with a glowing turquoise mosaic, gold trim blocks and a ruby
// on the back; it wears a stepped gold crown with slope spikes, a glowing diamond on the brow and ruby side gems,
// flicks a forked block tongue, and a ring of mirage gems orbits its coils.
const GOLDB = S(0xf0a830), GOLDB2 = S(0xc0701a), CREAM = S(0xf7e6b0), CREAM2 = S(0xe2c27e), MINT = S(0x9ff0cf), MINT2 = S(0x77d6b2);
const TEAL = S(0x0f6f73), TRIM = S(0xffc43a), TRIM2 = S(0xd9951c), TURQ = G(0x3ff5e6), RUBY = S(0xc4283c);
const WHT = P(0xffffff), BLK = P(0x0a1a16), NOST = P(0x2a3a34), TNG = S(0xe0405a), GGOLD = G(0xffd760), EYE = G(0x5fffe0);
const dia = (parent, at, s, mat) => put(parent, box(s, s, s), mat, at, [Math.PI / 4, 0, Math.PI / 4]); // a diamond block
// THE COILS: two fat octagon rings of blocks, darker scale slabs + glowing turquoise studs on top
[[1.55, 0.5, 1.0, 0.95, 8], [1.0, 1.32, 0.85, 0.8, 7]].forEach(([R, y, t, h, n], j) => {
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + j * 0.3, L = 2 * R * Math.sin(Math.PI / n) + t * 0.55;
    const p = [Math.cos(a) * R, y, 0.2 + Math.sin(a) * R];
    put(root, box(t, h, L), GOLDB, p, [0, -a, 0]);
    put(root, box(t * 0.7, 0.08, L * 0.6), GOLDB2, [p[0], y + h / 2 + 0.03, p[2]], [0, -a, 0]);
    put(root, box(0.06, h * 0.22, L * 0.8), GOLDB2, [Math.cos(a) * (R + t / 2 + 0.02), y + 0.1, 0.2 + Math.sin(a) * (R + t / 2 + 0.02)], [0, -a, 0]);
    put(root, box(t * 0.8, 0.06, L * 0.7), CREAM2, [Math.cos(a) * (R + 0.08), y - h / 2 - 0.0, 0.2 + Math.sin(a) * (R + 0.08)], [0, -a, 0]);
    if (k % 2 === 0) put(root, box(0.18, 0.08, 0.18), TURQ, [p[0], y + h / 2 + 0.09, p[2]], [0, -a + 0.78, 0]);
  }
});
put(root, box(1.4, 0.9, 1.4), GOLDB, [0, 0.6, 0.2]); // (fill the middle of the bottom coil)
// NECK: stepped blocks rising out of the coils, cream belly plates down its front
[[1.95, 0.25, 1.05], [2.55, 0.18, 1.0], [3.12, 0.05, 0.95], [3.62, -0.15, 0.9], [4.05, -0.42, 0.85]].forEach(([y, z, s], i) => {
  put(root, box(s, 0.68, s), GOLDB, [0, y, z]);
  put(root, box(s * 0.7, 0.1, s * 0.8), GOLDB2, [0, y + 0.3, z + 0.05]);
  put(root, box(s * 0.62, 0.5, 0.08), i % 2 ? CREAM2 : CREAM, [0, y, z - s / 2 - 0.03]);
});
// HOOD (two halves that flare): gold back slab, teal front, glowing mosaic tiles, gold trim, a ruby on the back
[-1, 1].forEach((sd) => {
  const h = joint(sd < 0 ? 'HoodN' : 'HoodP', [sd * 0.15, 3.9, -0.15], { type: 'move', axis: [0, 1, 0], amp: 0.05, speed: 1.4, phase: sd });
  [[0.85, 4.1, 1.65, 1.6], [0.7, 5.2, 1.2, 0.75], [0.7, 2.95, 1.25, 0.75]].forEach(([x, y, w, ht]) => {
    put(h, box(w, ht, 0.2), TRIM, [sd * x, y, 0.0], [0, 0, sd * 0.12]);
    put(h, box(w - 0.16, ht - 0.12, 0.12), TEAL, [sd * x, y, -0.14], [0, 0, sd * 0.12]);
  });
  put(h, slope(0.7, 0.2, 0.5), TRIM, [sd * 0.5, 5.8, 0.0], [Math.PI / 2, 0, 0]);
  // mosaic tiles (front face)
  [[0.6, 5.25], [1.1, 4.75], [1.4, 4.15], [1.1, 3.55], [0.6, 2.95], [0.6, 4.45], [0.75, 3.75], [1.0, 5.2], [1.0, 3.0]].forEach(([x, y], i) => {
    put(h, box(0.2, 0.2, 0.06), TURQ, [sd * (x + (y - 4) * -0.12 * 0), y, -0.23], [0, 0, Math.PI / 4]);
  });
  // gold trim blocks round the outer edge
  [[1.7, 4.1], [1.62, 4.8], [1.62, 3.4], [1.3, 5.45], [1.3, 2.75]].forEach(([x, y]) => put(h, box(0.18, 0.3, 0.3), TRIM2, [sd * x, y, -0.02], [0, 0, sd * 0.12]));
  // the back of the hood: gold studs + a ruby
  dia(h, [sd * 0.9, 4.3, 0.15], 0.3, RUBY);
  [[0.6, 5.2], [1.3, 3.7], [0.7, 3.0], [1.3, 4.8]].forEach(([x, y]) => put(h, box(0.16, 0.16, 0.08), TRIM2, [sd * x, y, 0.13]));
});
// HEAD (sways): skull, stepped snout, darker jaw, heavy lids over glowing slit eyes
const head = joint('Head', [0, 4.3, -0.6], { type: 'move', axis: [0, 0, 1], amp: 0.06, speed: 1.3 });
put(head, box(1.7, 1.1, 1.45), MINT, [0, 4.75, -1.0]);
put(head, box(1.3, 0.7, 0.6), MINT, [0, 4.55, -1.95]); // snout
put(head, box(0.95, 0.5, 0.3), MINT, [0, 4.5, -2.35]); // snout tip
put(head, box(1.2, 0.3, 1.3), MINT2, [0, 4.1, -1.65]); // jaw
put(head, box(1.35, 0.14, 0.9), MINT2, [0, 5.0, -1.9], [0.15, 0, 0]); // snout ridge
put(head, box(0.85, 0.05, 0.05), BLK, [0, 4.28, -2.51]); // mouth line
[-1, 1].forEach((sd) => {
  put(head, box(0.08, 0.06, 0.04), NOST, [sd * 0.2, 4.62, -2.51]);
  put(head, box(0.06, 0.05, 1.0), BLK, [sd * 0.62, 4.28, -1.95]); // mouth line down the sides
  put(head, box(0.55, 0.38, 0.06), WHT, [sd * 0.5, 4.95, -1.75]);
  put(head, box(0.3, 0.34, 0.06), EYE, [sd * 0.38, 4.93, -1.785]);
  put(head, box(0.08, 0.32, 0.05), BLK, [sd * 0.37, 4.93, -1.82]);
  put(head, box(0.66, 0.16, 0.16), GOLDB2, [sd * 0.5, 5.18, -1.78], [0, 0, sd * 0.22]); // heavy lid
  put(head, box(0.12, 0.6, 0.6), MINT2, [sd * 0.86, 4.6, -1.0]); // cheek scale plate
});
// CROWN: gold cap + band, slope spikes, glowing diamond on the brow, ruby side gems
put(head, box(1.5, 0.3, 1.25), TRIM, [0, 5.45, -0.95]);
put(head, box(1.62, 0.14, 1.38), TRIM2, [0, 5.32, -0.95]);
put(head, slope(0.36, 0.3, 0.9), TRIM, [0, 6.05, -1.25], [Math.PI / 2, 0, 0]);
[-1, 1].forEach((sd) => {
  put(head, slope(0.26, 0.24, 0.6), TRIM, [sd * 0.42, 5.88, -1.3], [Math.PI / 2, 0, 0]);
  put(head, slope(0.22, 0.2, 0.45), TRIM2, [sd * 0.68, 5.8, -0.8], [Math.PI / 2, 0, 0]);
  dia(head, [sd * 0.83, 5.36, -1.65], 0.18, RUBY);
});
put(head, box(0.5, 0.42, 0.12), TRIM2, [0, 5.48, -1.62]);
dia(head, [0, 5.48, -1.72], 0.3, TURQ);
dia(head, [0, 6.6, -1.25], 0.18, TURQ);
// TONGUE (flicks): a red block with a forked tip
const tongue = joint('Tongue', [0, 4.2, -2.15], { type: 'move', axis: [1, 0, 0], amp: 0.12, speed: 5 });
put(tongue, box(0.12, 0.08, 0.6), TNG, [0, 4.2, -2.6]);
[-1, 1].forEach((sd) => put(tongue, box(0.07, 0.07, 0.24), TNG, [sd * 0.07, 4.18, -2.98], [0, sd * 0.4, 0]));
// TAIL (swishes): stepped blocks slipping out of the bottom coil, glowing gem tip
const tail = joint('Tail', [0.3, 0.5, 1.7], { type: 'move', axis: [0, 1, 0], amp: 0.2, speed: 2 });
[[0.6, 0.42, 2.2, 0.75, 0.6], [1.25, 0.42, 2.5, 0.6, 0.9], [1.85, 0.6, 2.35, 0.48, 1.6], [2.15, 0.95, 2.0, 0.38, 2.2]].forEach(([x, y, z, s, ry]) => {
  put(tail, box(s, s, s * 1.4), GOLDB, [x, y, z], [0, ry, 0]);
  put(tail, box(s * 0.6, 0.06, s), GOLDB2, [x, y + s / 2 + 0.03, z], [0, ry, 0]);
});
dia(tail, [2.25, 1.32, 1.9], 0.3, TURQ);
// MIRAGE GEMS: a ring of shimmering gems orbiting the coils
const halo = joint('Halo', [0, 2.2, 0.2], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.9 });
for (let k = 0; k < 12; k++) {
  const a = (k / 12) * Math.PI * 2;
  put(halo, box(0.08, 0.08, 1.3), TURQ, [Math.cos(a + Math.PI / 12) * 2.45, 2.2, 0.2 + Math.sin(a + Math.PI / 12) * 2.45], [0, -a - Math.PI / 12, 0]);
}
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2;
  const at = [Math.cos(a) * 2.45, 2.2, 0.2 + Math.sin(a) * 2.45];
  dia(halo, at, 0.4, k % 2 ? TURQ : GGOLD);
  put(halo, box(0.62, 0.62, 0.08), TRIM, at, [0, -a + Math.PI / 2, 0]);
}
// ---- ITS OWN TRICKS
act('Hood Flare', 2.4, [
  { p: 'HoodN', k: 'rot', ax: [0, 1, 0], a: -0.5, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'HoodP', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'body', k: 'lift', a: 0.4, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 2, t0: 0.4, t1: 2.2 },
  { p: 'Tongue', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'wave', f: 8, t0: 0.6, t1: 1.6 },
]);
act('Mirage Sway', 2.6, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.2, c: 'wave', f: 1, t0: 0, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: -0.18, c: 'wave', f: 1, t0: 0, t1: 2.6 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Halo', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'wave', f: 1, t0: 0, t1: 2.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'wave', f: 2, t0: 0, t1: 2.6 },
]);
act('Strike', 1.3, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'bump', t0: 0, t1: 0.45 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'bump', t0: 0.45, t1: 0.9 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.45, t1: 0.9 },
  { p: 'HoodN', k: 'rot', ax: [0, 1, 0], a: -0.4, c: 'bump', t0: 0.3, t1: 1.0 },
  { p: 'HoodP', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'bump', t0: 0.3, t1: 1.0 },
]);
act('Tongue Taste', 1.6, [
  { p: 'Tongue', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'wave', f: 7, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'hold', t0: 0, t1: 0.8 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: -0.35, c: 'hold', t0: 0.8, t1: 1.6 },
]);
// ==== MODEL END
