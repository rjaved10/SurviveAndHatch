// META {"name":"Inferno Dragon","rarity":"Secret","egg":"Volcano","anim":"Dragon","accent":"#ff7a10","bg":"#140806","cam":[17,11,-20],"look":[0,4.0,0.4]}
// ==== MODEL START
// INFERNO DRAGON v3 (SECRET) - BLOCK BUILT (BLOCK_GUIDE.md). A living VOLCANO on four legs: a hulking, low-slung
// charcoal-and-crimson dragon of heavy blocks (a deep chest, a barrel, hips) under crimson armour bands split by
// glowing LAVA CRACKS, dark belly plates with white-hot seams, its back a ridge of stepped smoking VOLCANIC CHIMNEYS
// with glowing craters and lava dribbling down, its chest a FURNACE GRILLE of white-hot slits between iron bars, and
// jagged obsidian spikes (glowing lava at their roots) everywhere. A long arched block neck with throat plates and a
// glowing seam carries a layered wedge head: a crown of great ridged back-swept horns banded in lava, a second lower
// pair, FOUR burning slit eyes under crimson brow armour, cheek blades, a nose horn, and a gaping jaw full of slope
// fangs around a white-hot throat dripping lava. Its huge WINGS OF FIRE: dark crimson panels near the bones, the outer
// membranes long slabs of living flame with flame tongues licking off the torn edge. Lava-cracked armoured legs end in
// black slope talons, the tail ends in a cracked MOLTEN METEOR mace, and a ring of fire blades circles its feet.
const SC = S(0x2b1d1e), SC2 = S(0x1a1112), SC3 = S(0x3f2b2a), CRIM = S(0x7a1712), CRIM2 = S(0x52100d);
const BELLY = S(0x5e2c1c), HORN = S(0x1e1517), HORN2 = S(0x33231f), FANG = S(0xe6d2a8), CLAW = S(0x110b0c);
const DARK = P(0x070303);
const LAVA = G(0xff5a0a), FIRE = G(0xff9a1c), FIRE2 = G(0xff6a12), HOT = G(0xffe07a), WHITE = G(0xfff3d6);
// ---- local helpers
const lerp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const add = (a, d, s) => [a[0] + d[0] * s, a[1] + d[1] * s, a[2] + d[2] * s];
const nrm = (d) => { const v = V(d[0], d[1], d[2]).normalize(); return [v.x, v.y, v.z]; };
// a block stretched from a to b (w wide, d deep)
const seg = (parent, a, b, w, d, mat) => {
  const dir = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, dir.length() + Math.min(w, d) * 0.5, d), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
  return m;
};
// an upright block from a to b (yaw + pitch, no twist): necks + tails
const segY = (parent, a, b, w, h, mat, dy) => {
  const dx = b[0] - a[0], dyy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dyy, dz);
  const m = put(parent, box(w, h, len + Math.min(w, h) * 0.4), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (dy || 0), (a[2] + b[2]) / 2]);
  m.rotation.order = 'YXZ';
  m.rotation.set(-Math.asin(dyy / len), Math.atan2(dx, dz), 0);
  return m;
};
// a stepped block spike from at along dir (two tapering blocks)
const spk = (parent, at, dir, len, w, mat) => {
  const d = nrm(dir);
  seg(parent, at, add(at, d, len * 0.6), w, w, mat);
  seg(parent, add(at, d, len * 0.55), add(at, d, len), w * 0.5, w * 0.5, mat);
};
// a jagged obsidian spike with a glowing lava root
const jag = (parent, at, dir, len, w) => {
  spk(parent, at, dir, len, w, HORN);
  put(parent, box(w * 1.3, w * 1.3, w * 1.3), LAVA, at, [Math.PI / 4, 0, Math.PI / 4]);
};
// a glowing lava crack: zigzag thin blocks through points
// (every other link a hair thicker: links of one crack met with their faces in the same planes and flickered)
const crack = (parent, pts, t) => { for (let i = 0; i < pts.length - 1; i++) seg(parent, pts[i], pts[i + 1], (t || 0.1) * (i % 2 ? 1.2 : 1), (t || 0.1) * (i % 2 ? 1.2 : 1), i % 3 === 1 ? HOT : LAVA); };
// a flame tongue: a glowing block with a flame + a hot inner tongue
const flame = (parent, p, dir, size) => {
  const d = nrm(dir);
  put(parent, box(size * 0.8, size * 0.8, size * 0.8), FIRE2, p, [0, Math.PI / 4, 0]);
  seg(parent, p, add(p, d, size * 1.7), size * 0.6, size * 0.6, FIRE);
  seg(parent, add(p, d, size * 0.3), add(p, d, size * 1.2), size * 0.3, size * 0.3, HOT);
};
// ================= BODY: a heavy, low barrel, chest high and forward =================
put(root, box(3.3, 2.6, 3.4), SC, [0, 3.15, 0.45]);
put(root, box(3.0, 2.8, 2.2), SC3, [0, 3.55, -1.4]); // deep chest
put(root, box(2.8, 2.3, 1.8), SC, [0, 3.05, 2.1]); // hips
// crimson armour bands over the back, split by lava cracks
[[-0.25, CRIM2], [1.2, CRIM]].forEach(([z, m]) => {
  put(root, box(3.5, 0.5, 1.15), m, [0, 4.4, z]);
  [-1, 1].forEach((sd) => {
    put(root, box(0.3, 1.6, 1.15), m, [sd * 1.7, 3.75, z]);
    crack(root, [[sd * 1.87, 4.3, z - 0.4], [sd * 1.87, 3.9, z + 0.1], [sd * 1.87, 3.5, z - 0.25], [sd * 1.87, 3.1, z + 0.2]], 0.12);
  });
  crack(root, [[-1.0, 4.67, z - 0.3], [-0.3, 4.67, z + 0.2], [0.4, 4.67, z - 0.2], [1.1, 4.67, z + 0.3]], 0.12);
});
// belly: dark plates with white-hot seams (a furnace underneath)
for (let k = 0; k < 5; k++) {
  const z = -1.7 + k * 0.85;
  put(root, box(2.2 - Math.abs(k - 2) * 0.2, 0.3, 0.65), BELLY, [0, 1.92, z]);
  if (k < 4) put(root, box(1.9, 0.12, 0.16), LAVA, [0, 1.84, z + 0.43]);
}
// FURNACE GRILLE on the chest: iron-black bars over white-hot slits
const GZ = -2.55;
put(root, box(2.2, 2.0, 0.3), SC2, [0, 3.45, GZ + 0.1]);
for (let k = 0; k < 4; k++) {
  const y = 4.1 - k * 0.42;
  put(root, box(1.8 - Math.abs(k - 1.5) * 0.25, 0.14, 0.1), k % 2 ? HOT : LAVA, [0, y - 0.21, GZ - 0.08]);
  put(root, box(2.1 - Math.abs(k - 1.5) * 0.25, 0.24, 0.3), SC2, [0, y, GZ - 0.1]);
}
put(root, box(0.3, 1.9, 0.2), CRIM2, [0, 3.45, GZ - 0.32]); // the centre bar laid ON the front of the grille bars (was crossed through them)
[-1, 1].forEach((sd) => jag(root, [sd * 1.2, 4.3, GZ], [sd * 0.5, 0.5, -1], 0.7, 0.24));
// VOLCANIC CHIMNEYS down the spine: stepped blocks with glowing craters + lava running down
const chimTop = [];
[[4.6, 0.15, 1.25], [4.6, 1.2, 1.05], [4.2, 2.2, 0.85]].forEach(([y, z, h], i) => {
  const m = i % 2 ? SC2 : HORN;
  put(root, box(1.25 * h, 0.45 * h, 1.25 * h), m, [0, y + 0.22 * h + i * 0.03, z]); // (+i*0.03: neighbouring chimney bases shared a floor plane)
  put(root, box(0.95 * h, 0.4 * h, 0.95 * h), m, [0, y + 0.62 * h, z + 0.08 * h]);
  put(root, box(0.75 * h, 0.35 * h, 0.75 * h), m, [0, y + 0.98 * h, z + 0.16 * h]);
  const top = [0, y + 1.2 * h, z + 0.16 * h];
  [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([dx, dz]) => put(root, box(dx ? 0.14 * h : 0.8 * h, 0.14 * h, dz ? 0.14 * h : 0.8 * h), LAVA, [top[0] + dx * 0.36 * h, top[1], top[2] + dz * 0.36 * h]));
  put(root, box(0.45 * h, 0.2 * h, 0.45 * h), HOT, [top[0], top[1] - 0.05, top[2]]);
  [-1, 1].forEach((sd) => seg(root, [sd * 0.4 * h, top[1] - 0.1, top[2] - 0.2 * h], [sd * 0.62 * h, y + 0.1, z - 0.3 * h], 0.1, 0.1, LAVA)); // lava dribbling down
  chimTop.push(top);
});
// jagged spikes flanking the chimney ridge + shoulder armour with a fan of spikes
[-1, 1].forEach((sd) => {
  [[-0.65, 4.65, 0.8], [0.6, 4.65, 0.75], [1.75, 4.2, 0.65], [2.7, 3.8, 0.5]].forEach(([z, y, l]) => jag(root, [sd * 0.95, y, z], [sd * 0.7, 1, 0.35], l, 0.26));
  put(root, box(1.0, 0.7, 1.7), CRIM2, [sd * 1.45, 4.85, -1.35]);
  for (let k = 0; k < 3; k++) jag(root, [sd * 1.85, 5.1 - k * 0.15, -1.85 + k * 0.5], [sd * 0.9, 0.8, 0.1 + k * 0.2], 0.95 - k * 0.15, 0.26);
});
// ================= NECK: a long armoured arch of blocks rising forward =================
const neck = [[0, 3.8, -2.05], [0, 4.6, -2.75], [0, 5.35, -3.15], [0, 5.9, -3.5]];
for (let i = 0; i < neck.length - 1; i++) {
  const r = 0.98 - 0.09 * i;
  segY(root, neck[i], neck[i + 1], r * 2, r * 2, i % 2 ? SC3 : SC);
  put(root, box(r * 1.3, 0.25, 0.5), BELLY, [0, neck[i][1] - r * 0.55 + 0.1, neck[i][2] - r * 0.75], [0.7, 0, 0]); // throat plates
  seg(root, [0, neck[i][1] - 0.45, neck[i][2] - 0.95], [0, neck[i + 1][1] - 0.4, neck[i + 1][2] - 0.8], 0.1, 0.1, LAVA); // glowing throat seam
  if (i > 0) jag(root, [0, neck[i][1] + r * 0.85, neck[i][2] + r * 0.4], [0, 0.8, 0.8], 0.85 - i * 0.08, 0.26);
}
// ================= HEAD: layered wedge skull, crown of banded horns, four burning slit eyes =================
const head = joint('Head', [0, 5.85, -3.5], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.1 });
put(head, box(1.9, 1.5, 2.0), SC, [0, 6.2, -4.3]);
put(head, box(1.45, 0.9, 1.5), SC3, [0, 6.1, -5.45]); // upper snout
put(head, box(1.15, 0.75, 0.6), SC, [0, 6.05, -6.3]); // snout tip
put(head, box(1.95, 0.3, 1.2), CRIM2, [0, 7.0, -4.55], [-0.15, 0, 0]); // brow armour slab
put(head, box(1.5, 0.18, 1.4), CRIM2, [0, 6.6, -5.45]);
spk(head, [0, 6.45, -6.35], [0, 0.6, -0.8], 0.65, 0.28, HORN); // nose horn
[-1, 1].forEach((sd) => {
  put(head, box(0.2, 0.08, 0.06), DARK, [sd * 0.28, 6.12, -6.62], [0, 0, -sd * 0.5]); // nostrils
  put(head, box(0.12, 0.05, 0.05), LAVA, [sd * 0.28, 6.1, -6.66], [0, 0, -sd * 0.5]);
  for (let k = 0; k < 4; k++) put(head, slope(0.12, 0.12, k === 0 ? 0.55 : 0.32), FANG, [sd * (0.6 - k * 0.05), 5.55, -5.0 - k * 0.35], [-Math.PI / 2, 0, 0]); // upper fangs
  // EYES: a big burning slit + a smaller one behind it (four in all), under crimson brows
  put(head, box(0.06, 0.3, 0.7), DARK, [sd * 0.96, 6.45, -4.75]);
  put(head, box(0.06, 0.14, 0.6), G(0xffc23a), [sd * 0.99, 6.44, -4.77], [-sd * 0.25, 0, 0]);
  put(head, box(0.05, 0.07, 0.25), WHITE, [sd * 1.02, 6.44, -4.8]);
  put(head, box(0.06, 0.1, 0.4), FIRE2, [sd * 0.99, 6.55, -3.85], [-sd * 0.2, 0, 0]);
  put(head, box(0.35, 0.22, 1.0), CRIM2, [sd * 0.88, 6.72, -4.6], [sd * 0.3, 0, -sd * 0.35]);
  // cheek blades sweeping back
  jag(head, [sd * 0.95, 5.95, -4.0], [sd * 0.7, 0.1, 1], 1.0, 0.26);
  jag(head, [sd * 0.95, 5.6, -4.4], [sd * 0.8, -0.25, 0.9], 0.75, 0.2);
  // THE CROWN: two great ridged horns sweeping back + up, banded with lava blocks, a white-hot tip
  const hp = [[sd * 0.6, 6.95, -4.05], [sd * 0.95, 7.3, -3.45], [sd * 1.15, 7.5, -2.65], [sd * 1.05, 7.95, -1.95], [sd * 0.8, 8.5, -1.75]];
  for (let i = 0; i < hp.length - 1; i++) seg(head, hp[i], hp[i + 1], 0.6 - i * 0.11, 0.6 - i * 0.11, HORN);
  // lava bands ROUND the horn, along it (were square slabs set across the bend, poking out of the horn)
  [1, 2, 3].forEach((i) => seg(head, lerp(hp[i - 1], hp[i], 0.68), lerp(hp[i - 1], hp[i], 0.78), 0.66 - (i - 1) * 0.11, 0.66 - (i - 1) * 0.11, i === 2 ? HOT : LAVA));
  seg(head, hp[4], [hp[4][0], hp[4][1] + 0.35, hp[4][2] + 0.1], 0.14, 0.14, HOT);
  // a second, lower pair of horns sweeping straight back
  seg(head, [sd * 0.85, 6.45, -3.85], [sd * 1.2, 6.55, -3.2], 0.36, 0.36, HORN2);
  seg(head, [sd * 1.2, 6.55, -3.2], [sd * 1.45, 6.4, -2.45], 0.24, 0.24, HORN2);
});
for (let k = 0; k < 4; k++) jag(head, [0, 7.15 - k * 0.05, -4.4 + k * 0.38], [0, 1, 0.5], 0.6 - k * 0.07, 0.22); // crown ridge
// ---- JAW: dropped wide open, fangs + a white-hot throat
const jaw = joint('Jaw', [0, 5.75, -3.85], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.6 });
put(jaw, box(1.25, 0.45, 2.2), SC3, [0, 5.15, -5.0], [-0.32, 0, 0]);
put(jaw, box(1.0, 0.14, 1.9), LAVA, [0, 5.42, -4.9], [-0.3, 0, 0]); // molten tongue / glow in the maw
put(jaw, box(0.8, 0.6, 0.7), HOT, [0, 5.6, -4.2]); // the throat
put(jaw, box(0.36, 0.3, 0.36), WHITE, [0, 5.65, -4.5]);
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) put(jaw, slope(0.1, 0.1, k === 3 ? 0.42 : 0.26), FANG, [sd * (0.48 - k * 0.05), 5.5 - k * 0.2, -4.75 - k * 0.33], [Math.PI / 2, 0, 0]);
  jag(jaw, [sd * 0.62, 5.0, -4.55], [sd * 0.8, -0.5, 0.4], 0.5, 0.18); // jaw spurs
});
put(jaw, box(0.3, 0.45, 0.25), LAVA, [0, 4.6, -5.85]); // a drip of lava off the chin
put(jaw, box(0.22, 0.22, 0.22), HOT, [0, 4.3, -5.88]);
// ================= LEGS: shoulder / hip blocks standing proud of the body (rule 8), lava-cracked armour, talons
const foot = (L, x, z) => {
  put(L, box(1.15, 0.5, 1.3), SC2, [x, 0.25, z - 0.1]);
  [-1, 0, 1].forEach((c) => {
    put(L, box(0.32, 0.36, 0.5), SC3, [x + c * 0.38, 0.2, z - 0.85 + Math.abs(c) * 0.1]); // (0.02 up: its sole sat in the foot's sole plane)
    put(L, slope(0.22, 0.24, 0.45), CLAW, [x + c * 0.4, 0.12, z - 1.3 + Math.abs(c) * 0.1]);
  });
  put(L, slope(0.2, 0.2, 0.4), CLAW, [x, 0.12, z + 0.75], [0, Math.PI, 0]); // back dew claw
};
[-1, 1].forEach((sd) => {
  // front legs: sprawled wide, elbows out, heavy armoured forearms
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 1.85, 3.8, -1.45], { type: 'leg', phase: sd });
  put(F, box(1.0, 1.6, 1.4), SC3, [sd * 1.85, 3.0, -1.45]); // shoulder: outer face 2.35, chest 1.5
  seg(F, [sd * 1.95, 2.5, -1.4], [sd * 2.1, 1.75, -1.35], 1.1, 1.1, SC);
  put(F, box(1.05, 1.0, 1.05), SC3, [sd * 2.1, 1.75, -1.35]);
  seg(F, [sd * 2.1, 1.75, -1.4], [sd * 2.0, 0.45, -1.95], 0.9, 0.9, SC);
  put(F, box(0.9, 1.2, 0.3), CRIM2, [sd * 2.05, 1.1, -2.42], [-0.4, 0, 0]); // forearm plate
  crack(F, [[sd * 1.9, 1.5, -2.6], [sd * 2.15, 1.05, -2.62], [sd * 2.0, 0.7, -2.5]], 0.09);
  jag(F, [sd * 2.6, 1.85, -1.25], [sd, 0.3, 0.4], 0.7, 0.24); // elbow spur
  foot(F, sd * 2.0, -2.05);
  // back legs: thick thigh in a crimson hip plate, knee forward, hock back
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 1.75, 3.65, 1.95], { type: 'leg', phase: -sd });
  put(B, box(1.0, 1.8, 1.7), SC, [sd * 1.75, 2.75, 1.95]); // thigh: outer face 2.25, hips 1.4
  put(B, box(0.25, 1.4, 1.5), CRIM2, [sd * 2.3, 2.92, 1.95]); // (0.03 down: its top was in the thigh's top plane)
  crack(B, [[sd * 2.44, 3.5, 1.5], [sd * 2.44, 3.1, 2.0], [sd * 2.44, 2.65, 1.7], [sd * 2.44, 2.35, 2.2]], 0.09);
  jag(B, [sd * 2.3, 3.6, 1.9], [sd * 0.8, 1, 0.3], 0.7, 0.24);
  seg(B, [sd * 1.8, 2.1, 1.7], [sd * 2.0, 1.4, 1.2], 1.0, 1.0, SC3);
  put(B, box(0.9, 0.9, 0.9), SC3, [sd * 2.0, 1.4, 1.2]);
  seg(B, [sd * 2.0, 1.4, 1.2], [sd * 1.95, 0.75, 2.2], 0.8, 0.8, SC);
  seg(B, [sd * 1.95, 0.75, 2.2], [sd * 1.9, 0.35, 1.8], 0.75, 0.75, SC);
  put(B, box(0.8, 0.8, 0.8), SC3, [sd * 1.95, 0.75, 2.2]);
  jag(B, [sd * 1.95, 0.9, 2.55], [sd * 0.2, 0.4, 1], 0.55, 0.2); // hock spur
  foot(B, sd * 1.9, 1.75);
});
// ================= TAIL: long, spiked blocks, ending in a cracked molten meteor =================
const tail = joint('Tail', [0, 3.05, 3.0], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 1.2 });
const tp = [[0, 3.05, 2.9], [0, 2.7, 3.9], [0, 2.15, 4.9], [0.3, 1.9, 5.9], [0.45, 2.15, 6.75]];
for (let i = 0; i < tp.length - 1; i++) {
  const r = 0.68 - 0.11 * i;
  segY(tail, tp[i], tp[i + 1], r * 2, r * 1.9, i % 2 ? SC3 : SC);
  segY(tail, tp[i], tp[i + 1], r * 1.2, r * 0.3, CRIM2, r * 0.95);
  const m = lerp(tp[i], tp[i + 1], 0.5);
  jag(tail, [m[0], m[1] + r * 1.12, m[2]], [0, 1, 0.4], 0.8 - i * 0.1, 0.24); // (rooted ON the crimson stripe, was through it)
  if (i % 2) [-1, 1].forEach((sd) => spk(tail, [m[0] + sd * r, m[1] + r * 0.2, m[2]], [sd, 0.25, 0.3], 0.45, 0.16, HORN));
}
const MT = [0.5, 2.3, 7.25];
put(tail, box(1.3, 1.25, 1.3), HORN, MT);
put(tail, box(1.25, 1.2, 1.25), HORN2, MT, [Math.PI / 4, Math.PI / 4, 0]);
put(tail, box(1.0, 1.0, 1.0), HOT, MT, [0, Math.PI / 4, Math.PI / 4]); // (the molten core shows through the cracks)
crack(tail, [[MT[0] - 0.68, MT[1] + 0.1, MT[2] - 0.2], [MT[0] - 0.3, MT[1] + 0.66, MT[2]], [MT[0] + 0.3, MT[1] + 0.66, MT[2] - 0.1], [MT[0] + 0.68, MT[1] + 0.1, MT[2] + 0.2]], 0.12);
sphereDirs(9).forEach((d, i) => { if (d[2] < -0.6) return; spk(tail, add(MT, d, 0.55), d, 0.65 + (i % 3) * 0.12, 0.28, i % 2 ? HORN : SC2); });
// ================= WINGS OF FIRE: crimson panels near the bones, outer membranes of living flame =================
const WTIP = {};
const wing = (name, sd, sh) => {
  const w = joint(name, sh, { type: 'wing', sd });
  const g = new T.Group(); g.rotation.set(0.1, -0.55 * sd, 0.12 * sd); w.add(g); // the wing plane, swept back
  const X = (p) => [p[0] * sd, p[1], p[2]];
  const S0 = [0, 0, 0], E = X([1.8, 2.0, 0]), W = X([3.3, 3.4, 0]);
  const tips = [[5.6, 6.1, 0], [7.1, 4.1, 0], [7.2, 1.7, 0], [6.1, -0.3, 0], [4.3, -1.6, 0], [2.2, -1.7, 0]].map(X);
  tips.forEach((t, i) => {
    const L = V(t[0] - W[0], t[1] - W[1], 0).length();
    const wid = L * 0.36;
    // (the membranes were all in the bone plane - every panel cut through its finger bone and its neighbours: now
    // they lie BEHIND the bones, shingled - alternate fingers one layer further back - so neighbours never cross)
    const Z = (p, z) => [p[0], p[1], z + (i % 2) * 0.12];
    seg(g, Z(W, 0.19), Z(lerp(W, t, 0.53), 0.19), wid * 0.9, 0.12, i % 2 ? CRIM : CRIM2); // dark membrane near the bones
    seg(g, Z(lerp(W, t, 0.56), 0.18), Z(lerp(W, t, 0.92), 0.18), wid * 1.05, 0.1, i % 2 ? FIRE : FIRE2); // the outer membrane is living flame
    seg(g, Z(lerp(W, t, 0.52), 0.2), Z(lerp(W, t, 0.55), 0.2), wid * 1.12, 0.16, HOT); // the white-hot seam between (a band over both ends)
    flame(g, Z(lerp(W, t, 0.9), 0.22), [t[0] - W[0], t[1] - W[1] + 0.4 * L, 0], 0.4);
    seg(g, W, t, 0.28, 0.28, SC2); // finger bone
    put(g, slope(0.18, 0.18, 0.6), CLAW, add(t, nrm([t[0] - W[0], t[1] - W[1], 0]), 0.25), [0, 0, 0]).quaternion.setFromUnitVectors(V(0, 0, -1), V(...nrm([t[0] - W[0], t[1] - W[1], 0])));
  });
  seg(g, [0, 0, 0.4], [...lerp(W, tips[5], 0.4).slice(0, 2), 0.4], 1.8, 0.12, CRIM2); // the inner membrane down to the body (laid on the back of the arm bone, was through it)
  seg(g, S0, E, 0.7, 0.7, SC); seg(g, E, W, 0.55, 0.55, SC); // the arm bones
  put(g, box(0.75, 0.75, 0.75), SC3, E); put(g, box(0.7, 0.7, 0.7), SC3, W);
  [-1, 1].forEach((s) => put(g, box(0.3, 0.3, 0.06), LAVA, [W[0], W[1], s * 0.37])); // lava on both faces of the wrist (was a bar stuck through it)
  jag(g, W, [0.1 * sd, 1, 0], 1.1, 0.3); // wrist talon
  jag(g, E, [-0.3 * sd, 1, 0], 0.7, 0.24);
  WTIP[sd] = { g, p: tips[1] };
};
wing('WingN', -1, [-1.15, 4.45, -0.75]);
wing('WingP', 1, [1.15, 4.45, -0.75]);
root.updateMatrixWorld(true);
const wingWorld = (sd) => { const v = V(...WTIP[sd].p).applyMatrix4(WTIP[sd].g.matrixWorld); return [v.x, v.y, v.z]; };
// ================= HELLFIRE RING: blades of fire circling its feet (spins) =================
const RC = [0, 0.55, 0.6];
const ring = joint('Ring', RC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.3 });
for (let k = 0; k < 32; k++) {
  const a = (k / 32) * Math.PI * 2;
  put(ring, box(0.86, 0.16, 0.16), LAVA, [Math.cos(a) * 4.3, 0.2, RC[2] + Math.sin(a) * 4.3], [0, -a + Math.PI / 2, 0]);
  if (k % 2 === 0) put(ring, box(0.7, 0.1, 0.1), HOT, [Math.cos(a) * 4.55, 0.2, RC[2] + Math.sin(a) * 4.55], [0, -a + Math.PI / 2, 0]);
}
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2 + 0.2;
  const p = [Math.cos(a) * 4.3, 0.6, RC[2] + Math.sin(a) * 4.3];
  const tg = [-Math.sin(a), 0, Math.cos(a)]; // leaning along the spin
  put(ring, box(0.75, 0.5, 0.75), HORN, [p[0], 0.28, p[2]], [0, a, 0]); // a burning ember rock on the fire circle
  flame(ring, p, [tg[0] * 0.5, 1, tg[2] * 0.5], 0.62 - (k % 2) * 0.16);
}
// ================= VFX =================
fx('Jaw', [0, 5.4, -5.6], 'flame', { color: 0xff6a12, color2: 0xffe07a, rate: 18, size: [0.6, 0.08], speed: [1.5, 2.6], spread: 15, accel: [0, 0.6, -1.5], light: 7 });
fx('body', chimTop[0], 'flame', { color: 0xff4a0a, color2: 0xffc23a, rate: 14, size: [0.55, 0.05], light: 5 });
fx('body', chimTop[1], 'smoke', { color: 0x3a2e2c, color2: 0x120c0c, rate: 5, size: [0.4, 1.5] });
fx('WingN', wingWorld(-1), 'embers', { color: 0xff7a10, color2: 0xffe07a, rate: 12 });
fx('WingP', wingWorld(1), 'embers', { color: 0xff7a10, color2: 0xffe07a, rate: 12 });
fx('Tail', MT, 'drip', { color: 0xffa62a, color2: 0xff3a00, rate: 5, size: [0.22, 0.1], light: 4 });
// ================= ITS OWN TRICKS (boss moves) =================
act('Inferno Breath', 2.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.18, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 0.7 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'hold', t0: 0.6, t1: 2.5 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'wave', f: 0.8, t0: 0.8, t1: 2.4 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'hold', t0: 0.5, t1: 2.5 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'hold', t0: 0, t1: 2.5 },
]);
act('Wings of Fire', 2.6, [
  { p: 'body', k: 'lift', a: 1.6, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.55, c: 'wave', f: 2, t0: 0, t1: 2.5 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.55, c: 'wave', f: 2, t0: 0, t1: 2.5 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0.3, t1: 2.4 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0.6, t1: 2.2 },
  { p: 'Ring', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 2.6 },
]);
act('Meteor Tail Slam', 2.0, [
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.9, c: 'bump', t0: 0, t1: 0.8 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0.1, t1: 0.8 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'bump', t0: 0.8, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: -0.45, c: 'bump', t0: 0.4, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 11, t0: 1.2, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'bump', t0: 0.4, t1: 1.6 },
]);
act('Eruption Roar', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0.3, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 9, t0: 0.6, t1: 2.0 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.8, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.8, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Ring', k: 'lift', a: 1.5, c: 'bump', t0: 0.3, t1: 2.4 },
]);
// ==== MODEL END
