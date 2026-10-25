// META {"name":"Ice Wolf","rarity":"Legendary","egg":"Frozen","anim":"Wolf","accent":"#6ff4ff","bg":"#0e1828","cam":[8,6,-14],"look":[0,3.5,0.4]}
// ==== MODEL START
// ICE WOLF v3 (Legendary) - BLOCK BUILT (BLOCK_GUIDE.md). A hulking GLACIER WARLORD dire-wolf, head held high.
// Deep steel-blue fur: a high chest, middle + hips with a darker saddle, a pale belly, a huge shaggy frost MANE of
// pale blocks and swept-back slope tufts round the neck. Glacier-ice armour: a chest plate with silver trim and a
// glowing ice gem, faceted ice pauldrons with silver edges and crystal shards, silver bracers with glowing gems.
// Jagged glowing ice-crystal clusters erupt along its spine and tail. The head: a skull under a heavy darker brow, a
// long stepped muzzle (slope bridge, upper lip, nose block), burning cyan slit eyes in dark sockets, tall stepped
// ears swept back, pale cheek ruffs, and a silver ICE CROWN of crystal spires with a glowing brow gem. Extra moving
// feature: the JAW works, open on fangs over a frost-glowing mouth and throat, breathing frost.
const FUR = S(0x2f5a94), FUR2 = S(0x1f3f6e), FUR3 = S(0x4673ad), MANE = S(0xb4d8f4), MANE2 = S(0x8ec0e6);
const ICE = S(0x7ae8ff), ICE2 = S(0x3fb8e8), SIL = S(0xd2e2ef), SIL2 = S(0x9fb4c6), NOSE = S(0x141a28);
const FANG = P(0xf2f8ff), DARK = P(0x060a14), GL = G(0x6ff4ff), GL2 = G(0xbffbff);
const Q = Math.PI / 4;
// a crystal shard: a tall diamond-turned block with a smaller cap on top; tilt = [rx, rz]
const shard = (parent, at, h, w, mat, tilt) => {
  const r = [tilt ? tilt[0] : 0, Q, tilt ? tilt[1] : 0];
  put(parent, box(w, h, w), mat, at, r);
  const up = V(0, h * 0.55, 0).applyEuler(new T.Euler(r[0], r[1], r[2]));
  put(parent, box(w * 0.55, h * 0.3, w * 0.55), mat, [at[0] + up.x, at[1] + up.y, at[2] + up.z], r);
};
// ---- BODY: heavy, high-shouldered
put(root, box(2.3, 2.0, 1.4), FUR, [0, 3.2, -0.9]);
put(root, box(2.1, 1.7, 1.4), FUR, [0, 3.05, 0.5]);
put(root, box(2.2, 1.8, 1.1), FUR, [0, 3.1, 1.65]);
put(root, box(1.6, 0.16, 2.6), FUR2, [0, 3.96, 1.0]); // darker saddle
put(root, box(1.6, 0.14, 2.8), MANE2, [0, 2.2, 0.5]); // pale belly
[-1, 1].forEach((sd) => [0.2, 0.75, 1.3].forEach((z, i) => put(root, box(0.06, 0.12, 0.42), FUR2, [sd * (i === 2 ? 1.13 : 1.08), 3.35 - i * 0.12, z], [sd * 0.25, 0, 0]))); // flank stripes
// FROST MANE round the neck + shoulders, swept-back tufts
put(root, box(2.6, 1.3, 1.1), MANE, [0, 4.0, -1.2]);
put(root, box(1.4, 1.2, 1.0), FUR, [0, 4.4, -1.7]); // neck
put(root, box(2.2, 0.5, 1.0), MANE2, [0, 4.7, -1.1]);
[-1, 1].forEach((sd) => {
  [[4.4, 0.0], [3.75, 0.1]].forEach(([y, dz], k) => put(root, slope(0.5, 0.55, 0.9), k ? MANE2 : MANE, [sd * 1.2, y, -0.55 + dz], [0, Math.PI, 0]));
});
put(root, slope(1.2, 0.5, 0.9), MANE, [0, 5.0, -0.7], [0, Math.PI, 0]);
// ice chest plate + silver trim + glowing gem
put(root, box(1.5, 1.3, 0.12), ICE2, [0, 3.0, -1.66]);
put(root, box(1.62, 0.12, 0.18), SIL, [0, 3.66, -1.68]);
put(root, box(1.62, 0.12, 0.18), SIL, [0, 2.34, -1.68]);
put(root, box(0.36, 0.36, 0.14), SIL2, [0, 3.0, -1.73], [0, 0, Q]);
put(root, box(0.24, 0.24, 0.12), GL2, [0, 3.0, -1.8], [0, 0, Q]);
// glacier pauldrons with silver edges + crystal shards
[-1, 1].forEach((sd) => {
  put(root, box(0.8, 0.55, 1.1), ICE, [sd * 1.25, 4.1, -0.9], [0, 0, -sd * 0.35]);
  put(root, box(0.85, 0.1, 1.15), SIL, [sd * 1.4, 3.8, -0.9], [0, 0, -sd * 0.35]);
  shard(root, [sd * 1.35, 4.5, -1.05], 0.7, 0.22, GL, [0, -sd * 0.5]);
  shard(root, [sd * 1.5, 4.35, -0.6], 0.5, 0.18, ICE2, [0.3, -sd * 0.7]);
});
// ICE CLUSTERS along the spine
[[-0.2, 1.0], [0.75, 0.85], [1.6, 0.7]].forEach(([z, s], i) => {
  shard(root, [0, 4.25, z], 0.9 * s, 0.28 * s, i % 2 ? ICE : GL, [0.25, 0]);
  shard(root, [0.25, 4.1, z + 0.15], 0.55 * s, 0.2 * s, ICE2, [0.3, -0.5]);
  shard(root, [-0.25, 4.1, z + 0.15], 0.55 * s, 0.2 * s, ICE2, [0.3, 0.5]);
});
// ---- LEGS: thick, silver bracers + glowing gems on the front, ice claws, pale feathering
[[-1.0, 'F'], [1.7, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.85;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [sd * 0.9, fb === 'F' ? 2.9 : 3.22, z], { type: 'leg', phase: sd }); // (proud of the body: own shoulder / haunch blocks)
    let zp = z;
    if (fb === 'F') {
      put(L, box(0.85, 1.2, 0.95), FUR, [sd * 0.9, 2.3, z]);
      put(L, box(0.62, 1.25, 0.66), FUR, [sd * 0.92, 1.05, z - 0.05]);
      put(L, box(0.72, 0.42, 0.76), SIL, [sd * 0.92, 1.15, z - 0.05]);
      put(L, box(0.76, 0.08, 0.8), SIL2, [sd * 0.92, 1.38, z - 0.05]);
      put(L, box(0.18, 0.18, 0.08), GL, [sd * 0.92, 1.15, z - 0.46], [0, 0, Q]);
      zp = z - 0.1;
    } else {
      put(L, box(0.95, 1.45, 1.25), FUR, [sd * 0.9, 2.5, z]);
      put(L, box(0.62, 1.0, 0.62), FUR, [sd * 0.92, 1.35, z + 0.2]);
      put(L, box(0.56, 0.85, 0.56), FUR2, [sd * 0.92, 0.6, z + 0.05]);
      zp = z - 0.05;
    }
    put(L, box(0.3, 0.6, 0.12), MANE2, [sd * 0.92, 1.2, zp + (fb === 'F' ? 0.4 : 0.38)]); // feathering
    put(L, box(0.76, 0.36, 1.0), FUR2, [sd * 0.92, 0.18, zp - 0.1]);
    put(L, box(0.6, 0.06, 0.5), MANE2, [sd * 0.92, 0.38, zp - 0.3]);
    [-1, 0, 1].forEach((c) => put(L, slope(0.13, 0.18, 0.32), GL2, [sd * 0.92 + c * 0.22, 0.09, zp - 0.75]));
  });
});
// ---- TAIL: heavy stepped frost tail, crystals along it, a crystal tip
const tail = joint('Tail', [0, 3.4, 2.2], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 1.6 });
put(tail, box(0.7, 0.7, 0.8), FUR, [0, 3.6, 2.5], [-0.3, 0, 0]);
put(tail, box(0.88, 0.88, 0.8), FUR, [0, 3.55, 3.15]);
put(tail, box(0.92, 0.12, 0.84), FUR2, [0, 4.0, 3.15]);
put(tail, box(0.82, 0.8, 0.72), MANE, [0, 3.2, 3.75], [0.35, 0, 0]);
put(tail, box(0.62, 0.6, 0.55), MANE2, [0, 2.8, 4.18], [0.6, 0, 0]);
shard(tail, [0, 4.15, 2.95], 0.6, 0.2, GL, [0.4, 0]);
shard(tail, [0, 3.85, 3.65], 0.55, 0.18, ICE, [0.7, 0]);
shard(tail, [0, 2.6, 4.45], 0.7, 0.24, GL, [1.9, 0]);
// ---- HEAD (high + proud)
const head = joint('Head', [0, 4.0, -1.75], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.2 });
put(head, box(1.7, 1.4, 1.5), FUR, [0, 4.85, -2.4]);
put(head, box(1.76, 0.3, 0.4), FUR2, [0, 5.4, -3.05]); // heavy brow
put(head, slope(0.8, 0.35, 0.7), FUR, [0, 4.95, -3.45]); // nose bridge
put(head, box(1.0, 0.55, 1.1), FUR3, [0, 4.5, -3.65]); // upper muzzle
put(head, box(0.4, 0.06, 0.9), FUR2, [0, 4.8, -3.7]); // darker stripe down the muzzle
put(head, box(0.38, 0.26, 0.2), NOSE, [0, 4.66, -4.25]);
put(head, box(0.9, 0.14, 1.0), MANE2, [0, 4.18, -3.65]); // upper lip
put(head, box(0.7, 0.08, 0.95), GL, [0, 4.07, -3.55]); // frost glow in the open mouth
put(head, box(0.6, 0.35, 0.3), GL2, [0, 4.05, -3.0]); // glowing throat
[-1, 1].forEach((sd) => {
  put(head, box(0.1, 0.3, 0.1), FANG, [sd * 0.36, 3.98, -4.0]);
  put(head, box(0.08, 0.18, 0.08), FANG, [sd * 0.32, 4.04, -3.6]);
  // burning cyan slit eyes in dark sockets, an angry brow slab (inner ends low)
  put(head, box(0.58, 0.3, 0.06), DARK, [sd * 0.47, 5.02, -3.17], [0, 0, sd * 0.28]);
  put(head, box(0.46, 0.12, 0.06), GL, [sd * 0.47, 5.0, -3.2], [0, 0, sd * 0.28]);
  put(head, box(0.2, 0.06, 0.05), GL2, [sd * 0.45, 5.0, -3.23], [0, 0, sd * 0.28]);
  put(head, box(0.7, 0.18, 0.3), FUR2, [sd * 0.47, 5.24, -3.2], [0, 0, sd * 0.4]);
  // pale cheek ruffs (swept back)
  put(head, box(0.4, 0.8, 0.9), MANE, [sd * 0.92, 4.5, -2.35]);
  put(head, slope(0.36, 0.6, 0.7), MANE2, [sd * 1.0, 4.35, -1.65], [0, Math.PI, 0]);
  // tall stepped ears swept back, pale inside
  put(head, box(0.52, 0.55, 0.45), FUR, [sd * 0.55, 5.78, -2.0]);
  put(head, box(0.4, 0.45, 0.36), FUR, [sd * 0.6, 6.2, -1.9], [0.2, 0, 0]);
  put(head, box(0.24, 0.38, 0.24), FUR2, [sd * 0.62, 6.55, -1.78], [0.35, 0, 0]);
  put(head, box(0.3, 0.6, 0.05), MANE2, [sd * 0.56, 5.95, -2.25], [0.1, 0, 0]);
});
// ICE CROWN: a silver circlet with crystal spires, tallest in the middle, a glowing brow gem
put(head, box(1.8, 0.18, 0.12), SIL, [0, 5.62, -3.16]);
[-1, 1].forEach((sd) => put(head, box(0.12, 0.18, 1.5), SIL, [sd * 0.88, 5.62, -2.4]));
shard(head, [0, 6.1, -3.1], 1.0, 0.26, GL, [-0.15, 0]);
[-1, 1].forEach((sd) => {
  shard(head, [sd * 0.4, 5.95, -3.12], 0.7, 0.2, ICE, [-0.15, -sd * 0.25]);
  shard(head, [sd * 0.75, 5.85, -3.1], 0.5, 0.16, GL, [-0.15, -sd * 0.45]);
});
put(head, box(0.26, 0.26, 0.1), GL2, [0, 5.4, -3.3], [0, 0, Q]);
// ---- JAW (works: frost breath)
const jaw = joint('Jaw', [0, 4.05, -2.75], { type: 'move', axis: [1, 0, 0], amp: 0.08, speed: 1.1 });
put(jaw, box(0.85, 0.25, 1.1), FUR2, [0, 3.86, -3.55]);
put(jaw, box(0.55, 0.25, 0.45), MANE, [0, 3.7, -3.2]); // chin tuft
[-1, 1].forEach((sd) => put(jaw, box(0.08, 0.2, 0.08), FANG, [sd * 0.3, 4.05, -3.95]));
// ---- VFX
fx('Jaw', [0, 3.95, -4.2], 'smoke', { rate: 6, size: [0.25, 1.0], speed: [0.8, 1.4], color: 0xcff6ff, color2: 0x7fcfff, accel: [0, 0.3, -0.4] });
fx('body', [0, 4.6, 1.2], 'glitter', { rate: 10, color: 0x9ff8ff, color2: 0xffffff, light: 4 });
// ---- ITS OWN TRICKS
act('Glacier Howl', 2.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.18, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.3, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 8, t0: 0.6, t1: 2.1 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0.2, t1: 2.4 },
]);
act('Frost Breath', 2.2, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0.2, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'wave', f: 0.8, t0: 0.3, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.08, c: 'hold', t0: 0, t1: 2.2 },
]);
act('Avalanche Pounce', 1.7, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0, t1: 0.55 },
  { p: 'body', k: 'lift', a: 1.5, c: 'bump', t0: 0.45, t1: 1.45 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.45, t1: 1.45 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.45, t1: 1.45 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.45, t1: 1.45 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0.9, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 10, t0: 1.4, t1: 1.7 },
]);
act('Shard Shake', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.16, c: 'wave', f: 5, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: -0.22, c: 'wave', f: 5, t0: 0, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 5, t0: 0, t1: 1.6 },
]);
// ==== MODEL END
