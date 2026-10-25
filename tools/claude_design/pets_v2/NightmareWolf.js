// META {"name":"Nightmare Wolf","rarity":"Secret","egg":"Shadow","anim":"Wolf","accent":"#ff1a2a","bg":"#0c0507","cam":[10,7.5,-15],"look":[0,4.0,0]}
// ==== MODEL START
// NIGHTMARE WOLF v3 (Secret) - BLOCK BUILT (BLOCK_GUIDE.md). The wolf from the bad dream: a tall, gaunt, starved wolf
// of ragged black fur (a deep chest, a starved waist, high hips) bristling with jagged fur slopes; its spine breaks
// out of the back as bone vertebra blocks with spikes, its RIBS push out of the waist, and burning red slit eyes OPEN
// between them and on its flanks. A bleached block WOLF-SKULL face with SIX burning blood-red slit eyes, a long
// stepped snout, cracks leaking red light, long fangs, and a jaw gaping wide over a glowing red throat that drips.
// Torn ears, a bristling MANE of bone spikes + black shards over its shoulders that rattles, gaunt knobbly legs on
// proud shoulder / haunch blocks with broken iron shackles and long black claws, a huge ragged stepped tail burning
// at the tip, and behind it a BLOOD MOON - a thorn-ringed block crescent - turning slowly in the dark.
const FUR = S(0x161016), FUR2 = S(0x0d090d), FUR3 = S(0x281a22), BONE = S(0xd6ccba), BONE2 = S(0xa2967f);
const IRON = S(0x2e2a2e), CLAW = S(0x0a0708), DARK = P(0x050203), BLOODS = S(0x5a0a12);
const BLOOD = G(0xff1a2a), EMBER = G(0xff6a3a), PALE = G(0xffd0c0), BLOOD2 = G(0xb0000e);
// a ragged fur shard lying back along the body (thick at the front, thin tip streaming back)
const shard = (parent, p, w, h, len, mat, rz) => put(parent, slope(w, h, len), mat, p, [0, Math.PI, rz || 0]);
// a burning slit eye on a surface facing nrm ('x' side or '-z' front), inner end low
const slitEye = (parent, p, s, face, sd) => {
  const rz = face === 'z' ? sd * 0.35 : 0;
  if (face === 'z') {
    put(parent, box(0.4 * s, 0.18 * s, 0.05), DARK, p, [0, 0, rz]);
    put(parent, box(0.34 * s, 0.08 * s, 0.05), BLOOD, [p[0], p[1], p[2] - 0.025], [0, 0, rz]);
    put(parent, box(0.12 * s, 0.04 * s, 0.04), PALE, [p[0] - sd * 0.02, p[1], p[2] - 0.045], [0, 0, rz]);
  } else {
    put(parent, box(0.05, 0.18 * s, 0.4 * s), DARK, p, [sd * 0.35, 0, 0]);
    put(parent, box(0.05, 0.08 * s, 0.34 * s), BLOOD, [p[0] + sd * 0.025, p[1], p[2]], [sd * 0.35, 0, 0]);
    put(parent, box(0.04, 0.04 * s, 0.12 * s), PALE, [p[0] + sd * 0.045, p[1], p[2]], [sd * 0.35, 0, 0]);
  }
};
// ================= BODY: deep chest, starved waist, high hips =================
put(root, box(2.0, 2.2, 1.9), FUR, [0, 3.65, -0.95]);
put(root, box(1.3, 1.4, 1.2), FUR3, [0, 3.6, 0.55]);
put(root, box(1.6, 1.6, 1.1), FUR, [0, 3.65, 1.6]);
put(root, box(1.7, 0.14, 1.6), FUR2, [0, 4.8, -0.95]); // darker back
// ragged fur streaming back off the chest + hips
[-1, 1].forEach((sd) => {
  [[4.3, -1.2], [3.7, -0.9], [3.1, -1.3], [4.0, -0.4], [3.35, -0.35]].forEach(([y, z], i) => shard(root, [sd * 1.05, y, z + 0.35], 0.12, 0.38, 0.7, i % 2 ? FUR3 : FUR2));
  [[4.1, 1.5], [3.5, 1.75], [3.0, 1.45]].forEach(([y, z], i) => shard(root, [sd * 0.85, y, z + 0.3], 0.12, 0.34, 0.6, i % 2 ? FUR2 : FUR3));
});
[[-1.7, 0.5], [-1.2, 0.0], [-0.6, -0.5]].forEach(([z, x]) => shard(root, [x * 0.6, 4.9, z + 0.3], 0.35, 0.18, 0.7, FUR3));
// bone RIBS pushing out of the starved waist, glowing eyes opening between them
for (let k = 0; k < 4; k++) {
  const z = 0.1 + k * 0.3;
  put(root, box(1.5, 0.1, 0.12), BONE, [0, 4.35, z]);
  [-1, 1].forEach((sd) => {
    put(root, box(0.1, 0.75, 0.12), BONE, [sd * 0.74, 3.95, z], [0, 0, sd * 0.12]);
    put(root, box(0.1, 0.6, 0.12), BONE2, [sd * 0.72, 3.25, z + 0.04], [0, 0, -sd * 0.15]);
  });
}
[-1, 1].forEach((sd) => {
  [[3.75, 0.25], [3.35, 0.55], [3.7, 0.85]].forEach(([y, z], i) => slitEye(root, [sd * 0.68, y, z], 0.8 - i * 0.1, 'x', sd));
  slitEye(root, [sd * 1.03, 3.6, -0.55], 1.0, 'x', sd); // a flank eye on the chest side
});
// THE SPINE: vertebrae breaking out of the back, a bone spike on each
[[-1.45, 4.85], [-0.9, 4.85], [-0.35, 4.85], [0.2, 4.45], [0.7, 4.45], [1.2, 4.55], [1.75, 4.55]].forEach(([z, y], i) => {
  put(root, box(0.42, 0.26, 0.36), BONE2, [0, y, z]);
  const l = 0.55 - Math.abs(i - 3) * 0.05;
  put(root, box(0.14, l, 0.14), BONE, [0, y + 0.1 + l * 0.42, z + l * 0.2], [0.45, 0, 0]);
  if (i % 2) put(root, box(0.12, 0.12, 0.06), BLOOD, [0, y, z - 0.2]);
});
// ================= MANE: a bristling crest of bone spikes + black shards over the shoulders (rattles) =================
const mane = joint('Mane', [0, 4.75, -1.0], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 2.2 });
for (let r = 0; r < 2; r++) for (let k = -3; k <= 3; k++) {
  const a = k * 0.42, len = 1.2 - Math.abs(k) * 0.1 - r * 0.15;
  const p = [Math.sin(a) * (0.75 + r * 0.25), 4.85 - r * 0.25 - Math.abs(k) * 0.1, -1.35 + r * 0.45 + Math.abs(k) * 0.08];
  const c = [p[0] + Math.sin(a) * len * 0.3, p[1] + len * 0.35, p[2] + len * 0.3];
  if ((k + r) % 2) put(mane, box(0.15, len, 0.15), BONE, c, [0.7, 0, -a * 0.9]);
  else put(mane, box(0.32, len * 1.05, 0.1), r ? FUR3 : FUR, c, [0.7, 0, -a * 0.9]);
}
[-1, 0, 1].forEach((k) => put(mane, box(0.14, 0.14, 0.14), BLOOD, [k * 0.45, 5.05 - Math.abs(k) * 0.12, -1.25], [Math.PI / 4, 0, Math.PI / 4]));
// ================= NECK =================
put(root, box(1.3, 1.2, 1.0), FUR, [0, 4.3, -2.0]);
[-1, 1].forEach((sd) => shard(root, [sd * 0.68, 4.1, -1.7], 0.12, 0.4, 0.6, FUR3));
// ================= HEAD: a bleached wolf skull with six burning eyes =================
const head = joint('Head', [0, 4.25, -2.1], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.2 });
put(head, box(1.4, 1.3, 1.1), FUR, [0, 4.3, -2.65]);
put(head, box(1.25, 1.1, 0.6), BONE, [0, 4.35, -3.15]); // the skull
put(head, box(1.35, 0.22, 0.4), BONE2, [0, 4.86, -3.3]); // brow
put(head, box(0.75, 0.55, 0.8), BONE, [0, 4.15, -3.8]); // long snout
put(head, box(0.55, 0.42, 0.5), BONE, [0, 4.07, -4.4]);
put(head, box(0.3, 0.08, 1.2), BONE2, [0, 4.46, -4.0]); // snout ridge
put(head, box(0.24, 0.14, 0.05), DARK, [0, 4.14, -4.67]); // nasal hole
[-1, 1].forEach((sd) => {
  put(head, box(0.07, 0.16, 0.05), DARK, [sd * 0.13, 4.0, -4.67], [0, 0, sd * 0.3]);
  [[0.15, -3.0, 0.5], [0.35, -3.2, -0.6]].forEach(([x, z, r]) => put(head, box(0.05, 0.05, 0.35), BLOOD, [sd * x, 4.92, z], [0, sd * r, 0])); // cracks
  // SIX EYES: three pairs of burning slits on the skull
  slitEye(head, [sd * 0.42, 4.5, -3.48], 1.0, 'z', sd);
  slitEye(head, [sd * 0.5, 4.2, -3.48], 0.7, 'z', sd);
  slitEye(head, [sd * 0.13, 4.62, -3.48], 0.45, 'z', sd);
  // upper fangs: long and many
  [-3.55, -3.8, -4.05, -4.3].forEach((z, k) => put(head, box(0.07, 0.24, 0.07), BONE, [sd * (0.3 - k * 0.02), 3.78, z]));
  put(head, box(0.1, 0.6, 0.1), BONE, [sd * 0.22, 3.68, -4.5]);
  // cheekbones + tall torn ears + a ragged ruff
  put(head, box(0.14, 0.3, 0.6), BONE2, [sd * 0.68, 4.0, -3.0], [0, sd * 0.25, 0]);
  put(head, box(0.42, 0.95, 0.3), FUR, [sd * 0.5, 5.3, -2.5], [0.3, 0, -sd * 0.3]);
  put(head, box(0.26, 0.35, 0.16), FUR3, [sd * 0.78, 5.62, -2.36], [0.3, 0, -sd * 0.9]); // the torn flap
  put(head, box(0.05, 0.7, 0.05), BLOOD2, [sd * 0.48, 5.3, -2.67], [0.3, 0, -sd * 0.3]);
  [[4.55, 0.4], [4.1, 0.2], [3.75, -0.1]].forEach(([y, rz], k) => shard(head, [sd * 0.75, y, -2.3], 0.14, 0.38, 0.7, k % 2 ? FUR3 : FUR, sd * rz));
});
// ---- JAW: gaping wide, long fangs, a red throat that drips
const jaw = joint('Jaw', [0, 3.8, -2.6], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.6 });
put(jaw, box(0.9, 0.5, 0.8), FUR3, [0, 3.45, -2.85]);
put(jaw, box(0.65, 0.25, 1.6), BONE, [0, 3.25, -3.6], [-0.5, 0, 0]);
put(jaw, box(0.5, 0.08, 1.2), BLOOD, [0, 3.4, -3.45], [-0.5, 0, 0]); // tongue
put(jaw, box(0.6, 0.5, 0.4), EMBER, [0, 3.75, -3.0]); // glowing throat
put(jaw, box(0.26, 0.26, 0.2), PALE, [0, 3.75, -3.15]);
[-1, 1].forEach((sd) => {
  [[3.33, -3.92], [3.19, -4.19], [3.47, -3.66]].forEach(([y, z], k) => put(jaw, box(0.07, k === 1 ? 0.4 : 0.25, 0.07), BONE, [sd * 0.24, y + (k === 1 ? 0.06 : 0), z]));
});
put(jaw, box(0.08, 0.32, 0.08), BLOOD, [0, 2.75, -4.3]);
put(jaw, box(0.1, 0.1, 0.1), BLOOD2, [0, 2.5, -4.3]);
// ================= LEGS: gaunt, knobbly, broken shackles, long black claws =================
const paw = (L, x, z) => {
  put(L, box(0.6, 0.3, 0.75), FUR2, [x, 0.15, z]);
  [-1, 0, 1].forEach((c) => {
    put(L, box(0.16, 0.18, 0.2), FUR3, [x + c * 0.2, 0.1, z - 0.44]);
    put(L, slope(0.1, 0.12, 0.35), CLAW, [x + c * 0.2, 0.06, z - 0.7]);
  });
};
const shackle = (L, x, y, z) => {
  put(L, box(0.56, 0.3, 0.56), IRON, [x, y, z]);
  put(L, box(0.6, 0.06, 0.6), BLOOD2, [x, y + 0.16, z]);
  put(L, box(0.1, 0.16, 0.06), IRON, [x, y - 0.25, z - 0.3]);
  put(L, box(0.06, 0.16, 0.1), IRON, [x, y - 0.42, z - 0.3]);
};
[-1, 1].forEach((sd) => {
  const x = sd * 1.15;
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [x, 3.9, -1.0], { type: 'leg', phase: sd });
  put(F, box(0.6, 1.3, 0.8), FUR, [x, 3.25, -1.0]); // shoulder (proud of the chest)
  shard(F, [sd * 1.47, 3.2, -0.75], 0.12, 0.4, 0.6, FUR3);
  put(F, box(0.42, 1.1, 0.45), FUR3, [x, 2.15, -0.92]);
  put(F, box(0.5, 0.36, 0.5), BONE2, [x, 1.58, -0.9]); // knobbly elbow bone
  put(F, box(0.36, 1.3, 0.38), FUR, [x, 0.85, -1.0]);
  shackle(F, x, 1.0, -1.0);
  paw(F, x, -1.15);
  const xb = sd * 0.95;
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [xb, 4.0, 1.6], { type: 'leg', phase: -sd });
  put(B, box(0.6, 1.5, 1.0), FUR, [xb, 3.25, 1.6]); // haunch (proud of the hips)
  shard(B, [sd * 1.27, 3.0, 1.95], 0.12, 0.4, 0.6, FUR3);
  put(B, box(0.42, 0.95, 0.42), FUR3, [xb, 2.15, 1.4]);
  put(B, box(0.46, 0.3, 0.46), BONE2, [xb, 1.62, 1.42]);
  put(B, box(0.34, 0.8, 0.34), FUR, [xb, 1.2, 1.62], [0.35, 0, 0]);
  put(B, box(0.38, 0.28, 0.38), BONE2, [xb, 0.82, 1.75]); // hock bone
  put(B, slope(0.1, 0.12, 0.4), BONE, [xb, 0.85, 2.1], [0, Math.PI, 0]);
  put(B, box(0.32, 0.7, 0.32), FUR, [xb, 0.45, 1.6]);
  shackle(B, xb, 0.55, 1.6);
  paw(B, xb, 1.45);
});
// ================= TAIL: huge, ragged, burning at the tip =================
const tail = joint('Tail', [0, 4.0, 2.2], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 1.4 });
[[0.6, 0.6, 0.8, 4.15, 2.5, 0, FUR], [0.78, 0.72, 0.8, 4.1, 3.2, 0.1, FUR2], [0.72, 0.7, 0.75, 3.6, 3.85, 0.45, FUR], [0.56, 0.6, 0.6, 3.0, 4.25, 0.75, FUR2]].forEach(([w, h, d, y, z, r, m], i) => {
  put(tail, box(w, h, d), m, [0, y, z], [r, 0, 0]);
  if (i) [-1, 1].forEach((sd) => shard(tail, [sd * (w / 2 + 0.02), y + 0.1, z + 0.2], 0.12, 0.3, 0.55, FUR3, 0));
  if (i) shard(tail, [0, y + h / 2, z + 0.15], 0.3, 0.12, 0.55, FUR3);
});
put(tail, box(0.5, 0.7, 0.45), BLOOD, [0, 2.5, 4.45], [0.3, 0, 0]);
[-1, 1].forEach((sd) => put(tail, box(0.22, 0.55, 0.22), EMBER, [sd * 0.25, 2.45, 4.5], [0.2, 0, -sd * 0.5]));
put(tail, box(0.24, 0.5, 0.2), EMBER, [0, 2.4, 4.75], [0.6, 0, 0]);
put(tail, box(0.24, 0.24, 0.24), PALE, [0, 2.6, 4.48]);
// ================= THE BLOOD MOON: a thorn-ringed block crescent turning slowly behind its shoulders =================
const MC = [0, 6.45, -0.35];
const moon = joint('Moon', MC, { type: 'move', axis: [0, 0.18, -1], amp: 0, speed: 0, spin: 0.5 });
const mg = new T.Group();
mg.rotation.x = -0.18;
moon.add(mg);
for (let k = 0; k < 20; k++) {
  const a = (k / 20) * Math.PI * 2;
  put(mg, box(0.48, 0.16, 0.16), BLOOD2, [Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0], [0, 0, a + Math.PI / 2]);
  put(mg, box(0.54, 0.08, 0.1), IRON, [Math.cos(a) * 1.56, Math.sin(a) * 1.56, 0], [0, 0, a + Math.PI / 2]);
}
for (let k = 0; k < 12; k++) { // thorns round the ring
  const a = (k / 12) * Math.PI * 2, l = k % 2 ? 0.35 : 0.6;
  put(mg, box(0.13, l, 0.13), k % 2 ? BONE2 : IRON, [Math.cos(a) * (1.6 + l / 2), Math.sin(a) * (1.6 + l / 2), 0], [0, 0, a - Math.PI / 2]);
}
// the crescent: fat in the middle, needle-thin horns, a dark rim behind it
for (let i = 0; i < 12; i++) {
  const t = (i + 0.5) / 12, th = Math.PI * 0.4 + t * Math.PI * 1.2, w = 0.1 + 0.6 * Math.sin(Math.PI * t), r = 1.25 - w * 0.5;
  put(mg, box(0.36, w, 0.24), BLOOD, [Math.cos(th) * r, Math.sin(th) * r, 0], [0, 0, th + Math.PI / 2]);
  put(mg, box(0.38, w + 0.08, 0.12), BLOODS, [Math.cos(th) * r, Math.sin(th) * r, 0.16], [0, 0, th + Math.PI / 2]);
}
[[1.0, 0.85], [1.15, 0.75], [0.88, 0.75]].forEach(([th, r]) => put(mg, box(0.1, 0.1, 0.1), PALE, [Math.cos(th * Math.PI) * r, Math.sin(th * Math.PI) * r, -0.15], [Math.PI / 4, 0, Math.PI / 4]));
// ================= VFX =================
fx('Jaw', [0, 2.4, -4.3], 'drip', { color: 0xff1a2a, color2: 0x6a0008, rate: 6, light: 5 });
fx('Moon', [MC[0] - 0.85, MC[1] - 0.2, MC[2]], 'embers', { color: 0xff1a2a, color2: 0xff8a6a, rate: 10, light: 6 });
fx('body', [0, 3.6, 0.3], 'aura', { color: 0xc0001a, color2: 0x200006, rate: 4, onPart: true });
fx('body', [0, 3.6, 0.3], 'smoke', { color: 0x1a1014, color2: 0x050203, rate: 6, onPart: true, size: [0.5, 1.4] });
fx('Mane', [0, 5.3, -1.0], 'souls', { color: 0xff3a3a, color2: 0x6a0010, rate: 7 });
fx('Tail', [0, 2.5, 4.5], 'flame', { color: 0xff1a2a, color2: 0xff8a4a, rate: 14, size: [0.45, 0.05], light: 4 });
// ================= ITS OWN TRICKS =================
act('Nightmare Howl', 2.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.22, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.95, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'hold', t0: 0.3, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 7, t0: 0.6, t1: 2.3 },
  { p: 'Moon', k: 'rot', ax: [0, 0.18, -1], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Mane', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0.2, t1: 2.4 },
]);
act('Blood Moon Rise', 2.6, [
  { p: 'body', k: 'lift', a: 1.5, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'Moon', k: 'lift', a: 1.6, c: 'bump', t0: 0, t1: 2.6 },
  { p: 'Moon', k: 'rot', ax: [0, 0.18, -1], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0.4, t1: 2.3 },
]);
act('Dream Lunge', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'body', k: 'lift', a: 1.2, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.5, t1: 1.1 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0.5, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 10, t0: 1.3, t1: 1.8 },
]);
act('Bristle', 2.2, [
  { p: 'Mane', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'wave', f: 6, t0: 0, t1: 2.1 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 8, t0: 0, t1: 2.1 },
  { p: 'body', k: 'lift', a: -0.3, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0.2, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 3, t0: 0, t1: 2.2 },
]);
// ==== MODEL END
