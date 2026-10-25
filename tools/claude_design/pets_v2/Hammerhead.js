// META {"name":"Hammerhead","rarity":"Cosmic","egg":"Abyss","anim":"Wolf","accent":"#2ef6ff","bg":"#05081a","cam":[10,7,-15],"look":[0,3.4,0]}
// ==== MODEL START
// HAMMERHEAD v3 (COSMIC) - BLOCK BUILT (BLOCK_GUIDE.md). An abyssal cosmic predator: a stepped torpedo of midnight-
// black hide blocks (a darker back, a steel-blue belly), armoured spine plates with hooked bone slopes, jagged
// bioluminescent zig-zag stripes and glowing gill slits. Its wide block hammer is ridged with armour plates and ends
// in eye-stalks: narrow glowing slit eyes under heavy angry brows + bone brow horns, a row of glowing pit-eyes along
// the front edge. Its jaw hangs open in a snarl: rows of slope teeth around a glowing abyss-light throat. Stepped
// razor fins, a tall swept dorsal fin, a crescent tail, a tilted ring of void shards + a counter-spinning ring of
// star blades orbiting it.
const SKIN = S(0x161b3e), SKIN2 = S(0x0c1028), ARM = S(0x262a58), ARM2 = S(0x1c1f44), BELLY = S(0x2c3a5e);
const MOUTH = P(0x07040e), TOOTH = P(0xece6cf), BONE = S(0xcfc6aa), VOID = S(0x2a1450);
const GC = G(0x2ef6ff), GV = G(0x9b4dff), GW = G(0xd8fbff), GM = G(0xff3ad0);
const bar = (parent, a, b, w, d, mat) => { // a block stretched from a to b
  const dv = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, dv.length(), d), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), dv.normalize());
  return m;
};
const point = (parent, at, dir, w, len, mat) => { // a slope spike at `at` aimed along dir
  const m = put(parent, slope(w, w, len), mat, at);
  m.quaternion.setFromUnitVectors(V(0, 0, -1), V(dir[0], dir[1], dir[2]).normalize());
  return m;
};
const zig = (parent, pts, w, mat) => { for (let i = 0; i < pts.length - 1; i++) bar(parent, pts[i], pts[i + 1], w, w, mat); };
// ---- BODY: a stepped torpedo
put(root, box(2.3, 2.0, 1.0), SKIN, [0, 3.35, -1.0]);
put(root, box(2.5, 2.2, 2.0), SKIN, [0, 3.4, 0.45]);
put(root, box(2.0, 1.8, 1.0), SKIN, [0, 3.45, 1.9]);
put(root, box(1.4, 1.3, 0.8), SKIN, [0, 3.5, 2.75]);
put(root, box(1.9, 0.14, 3.6), SKIN2, [0, 4.52, 0.6]); // darker back
put(root, box(1.9, 0.2, 3.4), BELLY, [0, 2.27, 0.4]); // belly
[-1, 1].forEach((sd) => {
  // jagged bioluminescent stripes + glowing spots
  zig(root, [[sd * 1.27, 3.9, -0.4], [sd * 1.27, 3.6, 0.0], [sd * 1.27, 3.95, 0.45], [sd * 1.27, 3.6, 0.9], [sd * 1.27, 3.9, 1.35]], 0.09, GC);
  zig(root, [[sd * 1.27, 3.2, -0.2], [sd * 1.27, 2.95, 0.3], [sd * 1.27, 3.2, 0.8], [sd * 1.27, 2.95, 1.3]], 0.07, GV);
  [[4.2, 1.0], [4.3, 0.2]].forEach(([y, z], k) => put(root, box(0.06, 0.14, 0.14), k ? GM : GC, [sd * 1.27, y, z]));
  // GLOWING GILL SLITS behind the head
  for (let k = 0; k < 4; k++) put(root, box(0.06, 0.7, 0.08), GC, [sd * 1.18, 3.3, -1.3 + k * 0.17]);
  // side armour scutes
  [[-0.9, 4.25], [0.2, 4.4], [1.3, 4.25]].forEach(([z, y]) => put(root, box(0.5, 0.14, 0.55), ARM2, [sd * 0.95, y, z], [0, 0, -sd * 0.4]));
});
// ARMOURED SPINE: plates down the back, each with a hooked bone slope + a glow strip
[-1.0, 1.4, 2.0, 2.6].forEach((z, i) => {
  const y = z > 2.3 ? 4.15 : 4.5;
  put(root, box(0.8 - i * 0.08, 0.16, 0.5), i % 2 ? ARM : ARM2, [0, y + 0.1, z]);
  put(root, slope(0.2, 0.45 - i * 0.05, 0.5), BONE, [0, y + 0.42, z + 0.05], [Math.PI / 2 - 0.5, 0, 0]);
  put(root, box(0.1, 0.05, 0.4), GC, [0, y + 0.2, z - 0.05]);
});
// DORSAL FIN: tall, swept, stepped, serrated, glowing tip
put(root, slope(0.26, 1.4, 1.6), SKIN2, [0, 5.25, 0.45]);
put(root, slope(0.22, 1.0, 1.0), SKIN2, [0, 6.35, 0.85]);
[5.0, 5.6, 6.2].forEach((y, k) => put(root, slope(0.12, 0.14, 0.4), ARM, [0, y, 1.38 + k * 0.05], [0, Math.PI, 0]));
put(root, box(0.2, 0.2, 0.2), GC, [0, 6.85, 1.3], [Math.PI / 4, 0, Math.PI / 4]);
// ---- HEAD: snout + a wide armoured hammer
put(root, box(2.0, 1.6, 1.4), SKIN, [0, 3.3, -2.0]);
put(root, box(5.0, 0.55, 1.2), SKIN, [0, 3.75, -2.45]);
put(root, box(4.6, 0.18, 1.0), SKIN2, [0, 3.42, -2.4]); // (underside lip)
put(root, box(1.0, 0.2, 0.9), ARM, [0, 4.12, -2.3], [0.12, 0, 0]); // centre crest plate
put(root, slope(0.3, 0.4, 0.7), BONE, [0, 4.42, -2.0], [Math.PI / 2 - 0.5, 0, 0]);
[-1, 1].forEach((sd) => {
  put(root, box(0.9, 0.16, 0.7), ARM2, [sd * 1.0, 4.08, -2.4]); // ridge plates
  put(root, box(0.8, 0.14, 0.6), ARM, [sd * 1.85, 4.06, -2.35]);
  // glowing pit-eyes along the front edge
  for (let k = 0; k < 3; k++) put(root, box(0.2, 0.12, 0.06), k === 1 ? GM : GC, [sd * (0.75 + k * 0.55), 3.72, -3.07]);
  // eye stalk + socket + narrow glowing slit + heavy angry brow + bone horn
  put(root, box(0.8, 0.9, 0.9), SKIN, [sd * 2.75, 3.95, -2.45]);
  const E = [sd * 3.2, 4.35, -2.45];
  put(root, box(0.95, 0.85, 0.95), SKIN2, E);
  put(root, box(0.7, 0.36, 0.06), MOUTH, [sd * 3.15, 4.3, -2.95], [0, 0, sd * 0.25]);
  put(root, box(0.6, 0.14, 0.06), GC, [sd * 3.15, 4.3, -2.99], [0, 0, sd * 0.25]);
  put(root, box(0.2, 0.06, 0.05), GW, [sd * 3.05, 4.28, -3.02], [0, 0, sd * 0.25]);
  put(root, box(0.06, 0.14, 0.5), GC, [sd * 3.69, 4.35, -2.45]); // (side slit)
  put(root, box(1.1, 0.2, 0.6), ARM, [sd * 3.15, 4.85, -2.65], [0.25, 0, sd * 0.4]);
  point(root, [sd * 3.5, 5.0, -2.35], [sd * 0.6, 0.7, 1], 0.24, 0.85, BONE); // brow horn
  point(root, [sd * 3.75, 4.1, -2.3], [sd, -0.2, 0.5], 0.2, 0.55, ARM2);
});
// SNARLING MOUTH: dark gullet, glowing throat, a row of jagged upper teeth
put(root, box(1.7, 0.6, 1.0), MOUTH, [0, 2.5, -2.2]);
put(root, box(1.2, 0.3, 0.12), GC, [0, 2.5, -1.75]);
for (let i = 0; i <= 8; i++) put(root, slope(0.12, 0.12, i % 2 ? 0.32 : 0.45), TOOTH, [-0.8 + i * 0.2, 2.42, -2.62], [-Math.PI / 2, 0, 0]);
// ---- LOWER JAW (snaps): hangs open, its own teeth pointing up
const jaw = joint('Jaw', [0, 2.7, -1.3], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.4 });
put(jaw, box(1.8, 0.45, 1.8), SKIN, [0, 2.0, -2.0], [-0.22, 0, 0]);
put(jaw, box(1.6, 0.14, 1.6), BELLY, [0, 1.77, -1.95], [-0.22, 0, 0]);
put(jaw, box(1.4, 0.06, 1.4), MOUTH, [0, 2.24, -1.95], [-0.22, 0, 0]);
put(jaw, box(0.9, 0.08, 0.6), GC, [0, 2.28, -1.75], [-0.22, 0, 0]); // the abyss-light tongue
for (let i = 0; i <= 7; i++) put(jaw, slope(0.12, 0.12, i % 2 ? 0.28 : 0.38), TOOTH, [-0.7 + i * 0.2, 2.42, -2.72], [Math.PI / 2, 0, 0]);
point(jaw, [0, 1.85, -3.0], [0, -0.4, -1], 0.3, 0.5, ARM); // chin barb
// ---- PECTORAL + PELVIC FINS (paddle): stepped razor blades swept out + back
[-1, 1].forEach((sd) => {
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 1.1, 2.7, -0.5], { type: 'leg', phase: sd });
  put(F, box(0.9, 0.2, 1.2), SKIN2, [sd * 1.5, 2.55, -0.3], [0, 0, -sd * 0.4]);
  put(F, box(0.8, 0.18, 0.9), SKIN2, [sd * 2.2, 2.2, 0.0], [0, -sd * 0.3, -sd * 0.4]);
  put(F, box(0.6, 0.16, 0.6), SKIN2, [sd * 2.75, 1.95, 0.4], [0, -sd * 0.5, -sd * 0.4]);
  put(F, box(0.5, 0.16, 0.5), ARM, [sd * 1.45, 2.7, -0.3], [0, 0, -sd * 0.4]);
  [0.0, 0.35].forEach((dz, k) => point(F, [sd * (2.0 + k * 0.5), 2.2 - k * 0.2, 0.5 + dz], [sd * 0.3, -0.2, 1], 0.12, 0.4, ARM));
  point(F, [sd * 3.05, 1.85, 0.75], [sd, -0.3, 0.6], 0.16, 0.6, GC);
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 0.7, 2.3, 1.5], { type: 'leg', phase: -sd });
  put(B, box(0.7, 0.16, 0.7), SKIN2, [sd * 1.0, 2.05, 1.65], [0, 0, -sd * 0.6]);
  put(B, box(0.5, 0.14, 0.5), SKIN2, [sd * 1.35, 1.7, 1.9], [0, -sd * 0.4, -sd * 0.6]);
  point(B, [sd * 1.6, 1.5, 2.15], [sd * 0.4, -0.6, 0.6], 0.12, 0.35, GV);
});
// ---- TAIL (lashes): stepped stalk + crescent blade with glowing tips
const tail = joint('Tail', [0, 3.45, 2.9], { type: 'move', axis: [0, 1, 0], amp: 0.32, speed: 2.6 });
put(tail, box(1.0, 1.0, 0.8), SKIN, [0, 3.5, 3.4]);
put(tail, box(0.7, 0.7, 0.7), SKIN, [0, 3.55, 4.1]);
put(tail, box(0.5, 0.5, 0.4), SKIN2, [0, 3.6, 4.6]);
[3.4, 4.0].forEach((z, k) => put(tail, slope(0.16, 0.3, 0.4 - k * 0.1), BONE, [0, 4.15 - k * 0.15, z], [Math.PI / 2 - 0.5, 0, 0]));
[-1, 1].forEach((sd) => put(tail, box(0.06, 0.1, 0.7), GC, [sd * 0.52, 3.55, 3.4]));
bar(tail, [0, 3.7, 4.6], [0, 5.3, 5.6], 0.24, 0.5, SKIN2); // upper lobe
bar(tail, [0, 3.5, 4.6], [0, 2.4, 5.2], 0.22, 0.42, SKIN2); // lower lobe
point(tail, [0, 5.45, 5.7], [0, 0.6, 0.6], 0.2, 0.6, GC);
point(tail, [0, 2.25, 5.3], [0, -0.6, 0.5], 0.18, 0.45, GC);
[4.2, 4.7].forEach((y) => point(tail, [0, y, 5.2 + (y - 4.2) * 0.6], [0, 0.1, 1], 0.12, 0.4, ARM));
// ---- VOID RING (spins): a tilted ring of jagged void shards orbiting it
const orbit = joint('Orbit', [0, 3.4, 0.5], { type: 'move', axis: [0, 1, 0], spin: 0.7 });
const OR = 3.9, tilt = 0.3;
const onRing = (a, r) => [Math.cos(a) * r * Math.cos(tilt), 3.4 + Math.cos(a) * r * Math.sin(tilt), 0.5 + Math.sin(a) * r];
for (let k = 0; k < 28; k++) {
  const a = (k / 28) * Math.PI * 2, p = onRing(a, OR), q = onRing(a + 0.2, OR);
  bar(orbit, p, q, 0.07, 0.07, GV);
}
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2 + 0.3;
  const s = k % 2 ? 0.3 : 0.42;
  put(orbit, box(s * 0.7, s * 2.6, s * 0.7), k % 3 === 0 ? GM : VOID, onRing(a, OR), [0.4 * k, a + Math.PI / 4, 0.5]);
  if (k % 3 !== 0) put(orbit, box(0.14, 0.5, 0.14), GC, onRing(a + 0.12, OR + 0.1), [0.2, a, -0.6]);
}
// ---- STAR BLADES (counter-spin): four-point glowing stars on a wider, flatter ring
const blades = joint('Orbit2', [0, 3.6, 0.5], { type: 'move', axis: [0, 1, 0], spin: -1.1 });
for (let k = 0; k < 5; k++) {
  const a = (k / 5) * Math.PI * 2;
  const p = [Math.cos(a) * 4.5, 4.4 + Math.sin(a * 2) * 0.35, 0.5 + Math.sin(a) * 4.5];
  const m = k % 2 ? GW : GC;
  put(blades, box(0.14, 0.8, 0.14), m, p, [0, -a, 0]);
  put(blades, box(0.8, 0.14, 0.14), m, p, [0, -a, 0]);
  put(blades, box(0.24, 0.24, 0.24), m, p, [0, -a, Math.PI / 4]);
}
// ---- VFX
fx('body', [0, 3.4, 0.6], 'aura', { onPart: true, color: 0x1a6cff, color2: 0x5a1aa8, rate: 4 });
fx('Jaw', [0, 2.3, -2.4], 'bubbles', { color: 0x7ff8ff, color2: 0x2ef6ff, rate: 8, light: 6 });
fx('Orbit', [0, 3.4, 0.5], 'stars', { onPart: true, color: 0xffffff, color2: 0x9b4dff, rate: 8 });
fx('body', [-3.15, 4.3, -3.0], 'sparks', { color: 0x2ef6ff, color2: 0xffffff, rate: 6, speed: [1.2, 2.2], light: 3 });
fx('body', [3.15, 4.3, -3.0], 'sparks', { color: 0x2ef6ff, color2: 0xffffff, rate: 6, speed: [1.2, 2.2], light: 3 });
// ---- ITS OWN TRICKS
act('Frenzy Lunge', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'bump', t0: 0.55, t1: 1.3 },
  { p: 'body', k: 'lift', a: -0.6, c: 'bump', t0: 0.55, t1: 1.3 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'hold', t0: 0, t1: 0.7 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'wave', f: 6, t0: 0.7, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 4, t0: 0, t1: 1.6 },
]);
act('Death Roll', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: Math.PI * 2, c: 'ramp', t0: 0.1, t1: 1.5 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 1.8 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 5, t0: 0, t1: 1.8 },
]);
act('Jaw Snap', 1.4, [
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'wave', f: 3.5, t0: 0, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.18, c: 'wave', f: 3.5, t0: 0, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'hold', t0: 0, t1: 1.4 },
]);
act('Abyss Vortex', 2.4, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'body', k: 'lift', a: 1.4, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Orbit2', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0.2, t1: 2.2 },
]);
// ==== MODEL END
