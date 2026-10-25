// META {"name":"Diamond Wolf","rarity":"Cosmic","egg":"Crystal","anim":"Wolf","accent":"#ffd34a","bg":"#0a0c14","cam":[10,7,-16],"look":[0,3.6,-0.2]}
// ==== MODEL START
// DIAMOND WOLF v3 (COSMIC) - BLOCK BUILT (BLOCK_GUIDE.md): a colossal dire wolf of living stone, shoulders towering,
// head slung low to hunt. A gunmetal block body (towering chest / middle / lean hips) split by GLOWING molten gold
// vein bars, a huge MANE of stepped diamond shard blocks bristling round its neck, diamond spines down its back, proud
// shoulder + haunch blocks, diamond gauntlets with gold bands + spikes and diamond claws, a crystal brush tail. A long
// stepped wolf muzzle snarling open on a gold-lit throat, rows of diamond fangs, burning gold slit eyes under heavy
// diamond brows, tall diamond shard ears. Cut diamond blocks orbit it on a glowing ring and a crown of diamond spikes
// spins above its back.
const HIDE = S(0x1f2232), HIDE2 = S(0x13151f), HIDE3 = S(0x2c3046), DIA = S(0xb4c6f2), DIA2 = S(0x8a98d8), DIA3 = S(0xd2c2f0);
const DARK = P(0x04050a);
const GG = G(0xffd34a), GW = G(0xfff6d8), GL = G(0xb8a8ff);
// a block stretched from a to b (links overlap like bricks)
const bar = (parent, a, b, w, h, mat, ext) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, h, d.length() + (ext ?? 0.15)), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
};
const DS = [DIA3, DIA, DIA2];
// a diamond shard block: a diamond-section prism + a thinner stepped point (gold-tipped if core), from p along dir
const shard = (parent, p, dir, len, w, k, core) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const at = (f) => [p[0] + d.x * len * f, p[1] + d.y * len * f, p[2] + d.z * len * f];
  bar(parent, p, at(0.65), w, w, DS[k % 3], 0.05).rotateZ(Math.PI / 4);
  bar(parent, at(0.58), at(1), w * 0.52, w * 0.52, core ? GG : DS[(k + 1) % 3], 0).rotateZ(Math.PI / 4);
};
// a cut gem: a flat table block + a diamond pavilion under it
const gem = (parent, p, r, mat) => {
  put(parent, box(r * 1.6, r * 0.5, r * 1.6), mat, p, [0, Math.PI / 4, 0]);
  put(parent, box(r * 1.15, r * 1.15, r * 1.15), mat, [p[0], p[1] - r * 0.45, p[2]], [Math.PI / 4, 0, Math.PI / 4]);
};
// ---- BODY: towering chest, middle, lean hips, a darker belly
put(root, box(2.8, 2.7, 2.3), HIDE, [0, 3.75, -0.8]);
put(root, box(2.3, 2.1, 1.5), HIDE, [0, 3.5, 0.65]);
put(root, box(2.2, 2.0, 1.2), HIDE3, [0, 3.45, 1.6]);
put(root, box(1.8, 0.15, 3.3), HIDE2, [0, 2.4, 0.4]);
put(root, box(2.0, 0.15, 2.2), HIDE3, [0, 5.15, -0.8]); // darker saddle over the shoulders
// glowing molten gold veins down the flanks
[-1, 1].forEach((sd) => {
  [[[1.43, 4.6, -1.5], [1.43, 4.0, -1.1]], [[1.43, 4.0, -1.1], [1.43, 3.4, -1.4]], [[1.43, 4.0, -1.1], [1.43, 3.6, -0.3]],
   [[1.18, 4.1, 0.2], [1.18, 3.5, 0.6]], [[1.18, 3.5, 0.6], [1.18, 3.0, 1.0]], [[1.13, 4.0, 1.3], [1.13, 3.2, 1.8]]].forEach(([a, b]) => bar(root, [sd * a[0], a[1], a[2]], [sd * b[0], b[1], b[2]], 0.06, 0.12, GG, 0.08));
});
// diamond spines down the back
[[0.25, 4.5, 1.3], [0.9, 4.45, 1.1], [1.55, 4.4, 0.9], [2.1, 4.2, 0.7]].forEach(([z, y, l], i) => {
  shard(root, [0, y, z], [0, 1, 0.55], l, 0.4, i, true);
  [-1, 1].forEach((sd) => shard(root, [sd * 0.6, y - 0.1, z + 0.1], [sd * 0.7, 1, 0.45], l * 0.65, 0.28, i + 1, false));
});
// THE DIAMOND MANE: two rings of shards bristling out + back round the neck, longest on top
const MC = [0, 4.35, -1.55];
put(root, box(2.0, 1.9, 1.4), HIDE3, MC); // the neck under the mane
[0, 1].forEach((ring) => {
  for (let k = 0; k < 11; k++) {
    const a = -0.5 + (k / 10) * (Math.PI + 1.0) + ring * 0.14;
    const c = Math.cos(a), s = Math.sin(a);
    const base = [MC[0] + c * 1.05, MC[1] + s * 0.95, MC[2] - 0.3 + ring * 0.7];
    const len = 1.2 + Math.max(0, s) * 1.1 + (k % 3) * 0.15 - ring * 0.2;
    shard(root, base, [c, s + 0.25, 0.75], len, 0.4 - ring * 0.06, k + ring, k % 2 === 0);
  }
});
// ---- LEGS (rule 8): proud shoulder + haunch blocks, the joint at the top of each; diamond gauntlets + claws
[[-1.0, 'F'], [1.6, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * (fb === 'F' ? 1.25 : 1.05);
    const top = fb === 'F' ? 3.85 : 3.95;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, top, z], { type: 'leg', phase: fb === 'F' ? sd : -sd });
    let fz = z;
    if (fb === 'F') {
      put(L, box(0.75, 1.6, 1.1), HIDE3, [x, 3.05, z]);
      put(L, box(0.6, 1.3, 0.62), HIDE, [x, 1.8, z - 0.1]);
      fz = z - 0.1;
    } else {
      put(L, box(0.8, 1.7, 1.3), HIDE3, [x, 3.1, z]);
      bar(L, [x, 2.4, z + 0.15], [x, 1.5, z + 0.5], 0.6, 0.6, HIDE);
      bar(L, [x, 1.5, z + 0.5], [x, 0.6, z + 0.25], 0.55, 0.55, HIDE);
      fz = z + 0.25;
    }
    put(L, box(0.62, 0.9, 0.62), HIDE, [x, 0.6, fz]);
    // diamond gauntlet: a diamond block band, a gold ring, a spike
    put(L, box(0.82, 0.6, 0.82), DIA2, [x, 1.05, fz]);
    put(L, box(0.86, 0.1, 0.86), GG, [x, 1.38, fz]);
    shard(L, [x + sd * 0.4, 1.15, fz], [sd * 1, 0.7, 0.3], 0.8, 0.24, 1, true);
    put(L, box(0.85, 0.32, 1.0), HIDE2, [x, 0.16, fz - 0.2]); // paw
    [-0.3, -0.1, 0.1, 0.3].forEach((dx) => put(L, slope(0.14, 0.2, 0.32), DIA, [x + dx, 0.1, fz - 0.85]));
  });
});
// ---- TAIL (sways): a crystal brush of shards
const tail = joint('Tail', [0, 3.7, 2.2], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 1.6 });
const TP = [[0, 3.75, 2.15], [0, 3.85, 3.0], [0, 3.55, 3.7], [0, 3.0, 4.15]];
for (let i = 0; i < TP.length - 1; i++) bar(tail, TP[i], TP[i + 1], 0.7 - i * 0.14, 0.7 - i * 0.14, i % 2 ? HIDE3 : HIDE, 0.25);
TP.slice(1).forEach((p, i) => [-1, 0, 1].forEach((k) => shard(tail, p, [k * 0.8, 0.75 - i * 0.2, 0.6], 0.9 - i * 0.08, 0.26, i + k + 2, k === 0)));
shard(tail, TP[3], [0, -0.4, 1], 1.1, 0.34, 0, true);
// ---- HEAD (low, hunting): long stepped wolf skull, snarling open jaw, diamond fangs, gold slit eyes, shard ears
const head = joint('Head', [0, 4.25, -2.0], { type: 'move', axis: [0, 1, 0], amp: 0.1, speed: 0.9 });
put(head, box(1.95, 1.6, 1.7), HIDE, [0, 4.0, -2.8]);
put(head, box(1.25, 0.95, 0.8), HIDE3, [0, 3.85, -4.0]); // muzzle
put(head, box(0.95, 0.75, 0.6), HIDE3, [0, 3.85, -4.65]); // muzzle tip
put(head, box(0.5, 0.3, 0.2), DARK, [0, 4.1, -5.0]); // nose
put(head, box(0.42, 0.18, 1.5), DIA2, [0, 4.36, -4.0], [-0.12, 0, 0]); // diamond nose ridge
put(head, box(2.0, 0.3, 0.4), DIA2, [0, 4.62, -3.55]); // heavy diamond brow
put(head, box(1.0, 0.3, 1.5), HIDE2, [0, 3.05, -3.9], [-0.3, 0, 0]); // dropped lower jaw
put(head, box(0.85, 0.1, 1.2), GG, [0, 3.32, -3.75], [-0.18, 0, 0]); // gold-lit throat
[-1, 1].forEach((sd) => {
  for (let i = 0; i < 4; i++) { // diamond fangs, upper (long at the front) + lower
    put(head, slope(0.12, i === 0 ? 0.42 : 0.24, 0.12), DIA3, [sd * (0.4 - i * 0.02), 3.25, -4.85 + i * 0.32], [-Math.PI / 2, 0, 0]);
    put(head, slope(0.1, 0.2, 0.1), DIA3, [sd * 0.36, 3.3 - i * 0.05 + (3 - i) * 0.0, -4.3 + i * 0.3], [Math.PI / 2, 0, 0]);
  }
  // slit eyes: dark socket, a burning gold slit (inner end low), a white-hot core, the brow above
  put(head, box(0.55, 0.26, 0.06), DARK, [sd * 0.55, 4.3, -3.66], [0, 0, sd * 0.28]);
  put(head, box(0.48, 0.1, 0.06), GG, [sd * 0.55, 4.29, -3.7], [0, 0, sd * 0.28]);
  put(head, box(0.2, 0.05, 0.04), GW, [sd * 0.53, 4.29, -3.73], [0, 0, sd * 0.28]);
  put(head, box(0.7, 0.2, 0.3), DIA, [sd * 0.55, 4.5, -3.75], [0, 0, sd * 0.35]);
  [0, 1].forEach((k) => put(head, box(0.3, 0.06, 0.06), DARK, [sd * 0.35, 4.05 - k * 0.15, -4.42 - k * 0.1], [0, 0, sd * 0.45])); // snarl wrinkles
  shard(head, [sd * 0.65, 4.65, -2.5], [sd * 0.4, 1, 0.25], 1.8, 0.46, 1, true); // tall shard ears
  shard(head, [sd * 0.95, 3.75, -2.4], [sd * 1, -0.1, 0.6], 0.85, 0.26, 2, false); // cheek shards
  bar(head, [sd * 0.99, 4.4, -3.3], [sd * 0.99, 3.7, -2.6], 0.06, 0.1, GG, 0.05); // gold vein on the cheek
});
[-1, 0, 1].forEach((k) => shard(head, [k * 0.32, 4.75, -3.0 + Math.abs(k) * 0.2], [k * 0.3, 0.6, 1], 1.1 - Math.abs(k) * 0.2, 0.3, k + 3, k === 0)); // forehead crest
// ---- CUT DIAMONDS (orbit) on a glowing ring
const OC = [0, 3.4, 0.2];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], spin: 0.65 });
const ringP = (a) => [Math.cos(a) * 4.0 * Math.cos(-0.2), OC[1] + Math.cos(a) * 4.0 * Math.sin(-0.2), OC[2] + Math.sin(a) * 4.0];
for (let k = 0; k < 24; k++) bar(orbit, ringP((k / 24) * Math.PI * 2), ringP(((k + 1) / 24) * Math.PI * 2), 0.09, 0.09, GL, 0.04);
const DM = [];
for (let k = 0; k < 6; k++) {
  const p = ringP((k / 6) * Math.PI * 2 + 0.3);
  DM.push(p);
  gem(orbit, [p[0], p[1] + 0.3, p[2]], k % 2 ? 0.42 : 0.32, k % 2 ? DIA3 : DIA);
  put(orbit, box(0.14, 0.14, 0.14), GW, [p[0], p[1] + 0.62, p[2]], [Math.PI / 4, 0, Math.PI / 4]);
}
// ---- DIAMOND CROWN (spins) above its shoulders
const CC = [0, 7.2, -0.9];
const crown = joint('Halo', CC, { type: 'move', axis: [0, 1, 0], spin: -1.0 });
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  put(crown, box(0.98, 0.16, 0.16), GG, [CC[0] + Math.cos(a) * 1.2, CC[1], CC[2] + Math.sin(a) * 1.2], [0, -a + Math.PI / 2, 0]);
}
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2 + 0.2;
  shard(crown, [CC[0] + Math.cos(a) * 1.2, CC[1], CC[2] + Math.sin(a) * 1.2], [Math.cos(a) * 0.2, 1, Math.sin(a) * 0.2], k % 2 ? 0.8 : 1.1, 0.28, k, false);
}
// ---- VFX
fx('Orbit', DM[0], 'glitter', { onPart: true, color: 0xffffff, color2: 0xb8a8ff, rate: 10 });
fx('body', [0, 5.0, -1.3], 'sparks', { color: 0xffd34a, color2: 0xfff6d8, rate: 8, speed: [1.2, 2.5], light: 5 });
fx('Halo', CC, 'stars', { onPart: true, color: 0xfff6d8, color2: 0xffd34a, rate: 6 });
fx('body', [0, 3.5, 0.2], 'aura', { onPart: true, color: 0xffc23a, color2: 0x2a1a4a, rate: 4 });
fx('Head', [0, 3.2, -3.9], 'embers', { color: 0xffd34a, color2: 0xffffff, rate: 10, spread: 30, accel: [0, 0.5, -1.0], light: 6 });
// ---- ITS OWN TRICKS
act('Shatter Howl', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.85, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 9, t0: 0.5, t1: 2.0 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Halo', k: 'lift', a: 0.9, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0, t1: 2.3 },
]);
act('Crystal Lunge', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'body', k: 'lift', a: 1.2, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.5, t1: 1.0 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'bump', t0: 0.9, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 12, t0: 1.3, t1: 1.8 },
]);
act('Gem Storm', 2.4, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.2, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Orbit', k: 'lift', a: 1.4, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 3, t0: 0, t1: 2.4 },
]);
act('Bristle Snarl', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.25, c: 'wave', f: 2.5, t0: 0.2, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 10, t0: 0.3, t1: 1.5 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0, t1: 1.8 },
]);
// ==== MODEL END
