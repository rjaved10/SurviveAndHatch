// META {"name":"Storm Wolf","rarity":"Mythic","egg":"Storm","anim":"Wolf","accent":"#b04bff","bg":"#0a0a1c","cam":[8,5.2,-12.5],"look":[0,2.7,0.2]}
// ==== MODEL START
// STORM WOLF v3 (Mythic, menacing) - BLOCK BUILT (BLOCK_GUIDE.md, strong-pet rules). A lean storm-navy hunter prowling
// low, hackles up: a deep chest above a tucked waist + hips, a crest of stepped lightning-shard fur (dark spires with
// glowing violet tips) down the spine and a ruff of shards round the neck; storm-iron armour - pauldrons with blade
// spikes, a chest plate, haunch plates - split by glowing violet crack slabs; long jointed legs with iron greaves,
// electric veins and black claws (back legs bent like a wolf's). A long snout under a horned storm helm, narrow angled
// glowing slit eyes under iron brow plates, an open jaw of fangs with a violet storm throat, blade ears with an
// electric edge, a zig-zag lightning-bolt tail, and three ball-lightning orbs chained by bolts circling it.
const FUR = S(0x2a2f4a), FUR2 = S(0x1c2034), FUR3 = S(0x3a4266), BELLY = S(0x4a5378);
const IRON = S(0x3a3550), IRON2 = S(0x24202f), FANG = S(0xe2dcf0), CLAW = S(0x121018), DARK = P(0x05040a);
const VIO = G(0xb04bff), ELEC = G(0x7ff4ff), WHT = G(0xf0e8ff), EYE = G(0xd8b0ff);
const DIA = [Math.PI / 4, 0, Math.PI / 4];
// a SPIRE: n stacked blocks shrinking along dir from base p (a stepped brick taper: shards, spikes, claws, fangs)
const spire = (parent, mat, p, w, h, dir, n) => {
  const g = new T.Group(); const q = loc(parent, p);
  g.position.set(q[0], q[1], q[2]);
  g.quaternion.setFromUnitVectors(V(0, 1, 0), V(dir[0], dir[1], dir[2]).normalize());
  parent.add(g);
  const k = n || 4;
  for (let i = 0; i < k; i++) {
    const m = new T.Mesh(box(w * (1 - i / k), h / k + 0.02, w * (1 - i / k)), mat);
    m.position.set(0, (i + 0.5) * h / k, 0); g.add(m);
  }
  return g;
};
// a SEG: a block from a to b (w x h cross-section)
const seg = (parent, a, b, w, h, mat) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, h, d.length() + Math.min(w, h) * 0.5), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
};
// a lightning-shard of fur: a dark stepped spire with a glowing violet tip
const shard = (parent, p, dir, len, w, mat) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  spire(parent, mat || FUR2, p, w, len * 0.7, dir, 3);
  spire(parent, VIO, [p[0] + d.x * len * 0.66, p[1] + d.y * len * 0.66, p[2] + d.z * len * 0.66], w * 0.42, len * 0.36, dir, 2);
};
// a zig-zag bolt of segs from a to b (n kinks, wobble w along side)
const zig = (parent, a, b, n, w, side, mat, r) => {
  let prev = a;
  for (let i = 1; i <= n; i++) {
    const u = i / n, k = i === n ? 0 : (i % 2 ? 1 : -1) * w;
    const p = [a[0] + (b[0] - a[0]) * u + side[0] * k, a[1] + (b[1] - a[1]) * u + side[1] * k, a[2] + (b[2] - a[2]) * u + side[2] * k];
    seg(parent, prev, p, r, r, mat);
    prev = p;
  }
};
// ---- BODY: deep chest high, tucked waist, hips lower (prowling)
put(root, box(1.8, 1.7, 1.4), FUR, [0, 2.85, -1.0]);
put(root, box(1.5, 1.3, 1.2), FUR, [0, 2.6, 0.3]);
put(root, box(1.6, 1.4, 1.0), FUR, [0, 2.6, 1.3]);
put(root, box(1.4, 0.14, 1.3), FUR2, [0, 3.74, -1.0]);
put(root, box(1.1, 0.14, 2.2), FUR2, [0, 3.29, 0.75]);
put(root, box(1.0, 0.14, 2.6), BELLY, [0, 1.95, 0.2]);
put(root, box(1.24, 0.9, 0.12), BELLY, [0, 2.35, -1.74]);
put(root, box(1.2, 1.0, 0.8), FUR, [0, 3.15, -1.85], [-0.4, 0, 0]); // neck
// hackles: shards down the spine, tallest at the shoulders
for (let k = 0; k < 9; k++) {
  const z = -1.5 + k * 0.42, y = z < -0.3 ? 3.7 : 3.25;
  shard(root, [0, y - 0.05, z], [0, 1, 0.55 + k * 0.05], 1.6 - k * 0.12, 0.34);
  if (k % 2 === 0 && k < 8) [-1, 1].forEach((sd) => shard(root, [sd * 0.45, y - 0.08, z + 0.1], [sd * 0.7, 1, 0.5], 0.9 - k * 0.06, 0.22, FUR3));
}
// ruff of shards round the neck
for (let k = 0; k < 9; k++) {
  const a = Math.PI * (-0.1 + 1.2 * k / 8);
  shard(root, [Math.cos(a) * 0.7, 3.05 + Math.sin(a) * 0.65, -1.6], [Math.cos(a) * 0.9, Math.sin(a) * 0.8, 0.75], 1.0, 0.28, k % 2 ? FUR2 : FUR3);
}
// STORM-IRON ARMOUR: pauldrons with blade spikes + violet cracks, a chest plate
[-1, 1].forEach((sd) => {
  put(root, box(0.5, 0.6, 1.0), IRON, [sd * 0.98, 3.25, -1.05]);
  put(root, box(0.56, 0.12, 1.06), IRON2, [sd * 1.0, 2.98, -1.05]);
  [-1.4, -1.1, -0.8].forEach((z, i) => put(root, box(0.04, 0.08, 0.36), VIO, [sd * 1.245, 3.28, z], [i % 2 ? 0.5 : -0.5, 0, 0]));
  spire(root, IRON2, [sd * 1.08, 3.5, -1.3], 0.26, 0.75, [sd * 0.8, 1, 0.3], 3);
  spire(root, IRON2, [sd * 1.1, 3.48, -0.85], 0.2, 0.55, [sd * 0.8, 1, 0.3], 3);
});
put(root, box(1.16, 1.0, 0.14), IRON, [0, 2.65, -1.82]); // (a hair narrower than the neck + bib: their sides were flush)
zig(root, [0, 3.1, -1.9], [0, 2.2, -1.9], 3, 0.15, [1, 0, 0], VIO, 0.08);
// ---- LEGS: shoulder / haunch blocks proud of the body, iron greaves, electric veins, black claws
[-1, 1].forEach((sd) => {
  const x = sd * 0.72;
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [x, 2.9, -1.2], { type: 'leg', phase: sd });
  put(F, box(0.55, 0.94, 0.75), FUR3, [x, 2.43, -1.2]); // shoulder: 1.0 out, the chest is 0.9 (bottom just below the chest's)
  put(F, box(0.42, 1.0, 0.42), FUR, [x, 1.55, -1.3]);
  put(F, box(0.48, 0.42, 0.48), IRON, [x, 0.85, -1.35]);
  put(F, box(0.36, 0.62, 0.36), FUR, [x, 0.5, -1.38]);
  put(F, box(0.5, 0.22, 0.62), FUR2, [x, 0.11, -1.5]);
  [-0.15, 0, 0.15].forEach((c) => spire(F, CLAW, [x + c, 0.12, -1.75], 0.11, 0.3, [0, -0.4, -1], 2));
  zig(F, [x + sd * 0.24, 2.0, -1.25], [x + sd * 0.23, 1.1, -1.35], 3, 0.07, [0, 0, 1], ELEC, 0.05);
  const xb = sd * 0.75;
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [xb, 3.2, 1.35], { type: 'leg', phase: -sd });
  put(B, box(0.58, 1.34, 1.0), FUR3, [xb, 2.53, 1.35]); // haunch: 1.04 out, the hips are 0.8 (bottom just below the hips')
  put(B, box(0.66, 0.4, 1.04), IRON, [xb, 2.95, 1.35]); // (wraps the haunch, was cut through by it)
  zig(B, [xb + sd * 0.34, 3.0, 0.95], [xb + sd * 0.34, 2.9, 1.75], 3, 0.08, [0, 1, 0], VIO, 0.05);
  put(B, box(0.4, 0.95, 0.4), FUR, [xb, 1.55, 1.72]);
  put(B, box(0.34, 1.0, 0.34), FUR, [xb, 0.62, 1.55]);
  put(B, box(0.42, 0.38, 0.42), IRON, [xb, 0.75, 1.55]);
  spire(B, IRON2, [xb, 1.35, 1.9], 0.18, 0.45, [0, 0.3, 1], 3); // hock spur
  zig(B, [xb + sd * 0.21, 2.0, 1.72], [xb + sd * 0.2, 1.15, 1.72], 3, 0.07, [0, 0, 1], ELEC, 0.05);
  put(B, box(0.48, 0.22, 0.6), FUR2, [xb, 0.11, 1.4]);
  [-0.14, 0, 0.14].forEach((c) => spire(B, CLAW, [xb + c, 0.12, 1.15], 0.1, 0.28, [0, -0.4, -1], 2));
});
// ---- TAIL: a zig-zag lightning bolt of blocks with a violet core stripe + shard fur
const add3 = (p, v, k) => [p[0] + v.x * k, p[1] + v.y * k, p[2] + v.z * k];
const tail = joint('Tail', [0, 2.75, 2.1], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.4 });
const tb = [[0, 2.8, 1.75], [0, 3.35, 2.75], [0, 3.05, 3.15], [0, 3.85, 3.75], [0, 3.55, 4.05], [0, 4.4, 4.6]];
for (let i = 0; i < tb.length - 1; i++) {
  const w = 0.5 - i * 0.06;
  const m = seg(tail, tb[i], tb[i + 1], w, w, FUR2);
  // the violet core stripe: thin slabs laid on the bolt's top + bottom faces (was one fin stuck through the bolt)
  const up = V(0, 1, 0).applyQuaternion(m.quaternion), o = w / 2 + 0.01;
  const t0 = i ? tb[i] : tb[0].map((v, j) => v + (tb[1][j] - v) * 0.35); // (the first starts clear of the hips + hackles)
  [-1, 1].forEach((s) => seg(tail, add3(t0, up, s * o), add3(tb[i + 1], up, s * o), w * 0.35, 0.04, VIO));
}
for (let i = 1; i < tb.length; i++) [-1, 1].forEach((sd) => spire(tail, FUR3, tb[i], 0.22, 0.65 - i * 0.06, [sd * 0.8, 0.3, 0.6], 3));
spire(tail, ELEC, tb[5], 0.26, 0.6, [0, 0.85, 0.6], 3);
// ---- HEAD (low + forward)
const head = joint('Head', [0, 3.05, -1.85], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.6 });
put(head, box(1.3, 1.15, 1.2), FUR, [0, 3.2, -2.45]);
put(head, box(0.7, 0.5, 0.95), FUR, [0, 3.0, -3.45]); // long snout
put(head, slope(0.6, 0.25, 0.8), FUR2, [0, 3.37, -3.42]); // snout ridge
put(head, box(0.32, 0.2, 0.16), DARK, [0, 3.15, -3.97]); // nose
put(head, box(0.62, 0.2, 0.9), FUR2, [0, 2.48, -3.3], [-0.3, 0, 0]); // dropped jaw
put(head, box(0.5, 0.1, 0.75), VIO, [0, 2.68, -3.2]); // storm light in the jaws
put(head, box(0.34, 0.24, 0.2), WHT, [0, 2.76, -2.97]);
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 3; k++) {
    spire(head, FANG, [sd * (0.28 - k * 0.04), 2.78, -3.2 - k * 0.25], k ? 0.09 : 0.13, k ? 0.26 : 0.42, [0, -1, -0.1], 2);
    spire(head, FANG, [sd * (0.24 - k * 0.04), 2.5 - k * 0.12, -3.05 - k * 0.25], 0.08, 0.24, [0, 1, 0.1], 2);
  }
  put(head, box(0.32, 0.05, 0.06), FUR2, [sd * 0.24, 3.27, -3.6], [0.2, 0, sd * 0.4]); // snarl crease
  // narrow angled glowing slit eyes under iron brow plates
  put(head, box(0.52, 0.22, 0.05), DARK, [sd * 0.36, 3.4, -3.07], [0, 0, sd * 0.35]);
  put(head, box(0.42, 0.09, 0.06), EYE, [sd * 0.36, 3.4, -3.09], [0, 0, sd * 0.35]);
  put(head, box(0.18, 0.045, 0.05), WHT, [sd * 0.36, 3.4, -3.11], [0, 0, sd * 0.35]);
  put(head, box(0.62, 0.16, 0.22), IRON, [sd * 0.38, 3.57, -3.1], [0, 0, sd * 0.45]);
  // cheek ruff shards
  [0, 1].forEach((k) => shard(head, [sd * 0.6, 2.95 - k * 0.3, -2.35 + k * 0.1], [sd, -0.2 - k * 0.4, 0.6], 0.75, 0.22, FUR3));
  // tall blade ears swept back with an electric edge
  spire(head, IRON2, [sd * 0.42, 3.95, -2.15], 0.4, 1.15, [sd * 0.35, 1, 0.65], 4);
  seg(head, [sd * 0.5, 4.0, -2.3], [sd * 0.78, 4.7, -1.75], 0.05, 0.05, ELEC);
  // horn blades sweeping forward off the helm
  seg(head, [sd * 0.55, 3.88, -2.6], [sd * 0.9, 4.22, -2.6], 0.24, 0.24, IRON2);
  seg(head, [sd * 0.9, 4.22, -2.6], [sd * 1.0, 4.6, -2.85], 0.2, 0.2, IRON2);
  spire(head, IRON2, [sd * 1.0, 4.6, -2.85], 0.18, 0.5, [0, 0.8, -1], 3);
});
// the storm helm: a plate over the skull, a nose guard, a glowing bolt rune
put(head, box(1.36, 0.3, 1.0), IRON, [0, 3.85, -2.5]);
put(head, box(0.3, 0.14, 0.8), IRON2, [0, 3.55, -3.25], [-0.25, 0, 0]);
zig(head, [0, 4.02, -2.15], [0, 4.02, -2.9], 3, 0.1, [1, 0, 0], VIO, 0.07);
// ---- BALL LIGHTNING: three crackling orbs circling it, chained together by bolts
const OC = [0, 3.2, 0.3];
const orbs = joint('Orbs', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.8 });
const OP = [];
for (let k = 0; k < 3; k++) {
  const a = (k / 3) * Math.PI * 2 + 0.5;
  const p = [Math.cos(a) * 2.7, OC[1] + 1.1 + (k === 1 ? 0.3 : 0), OC[2] + Math.sin(a) * 2.7];
  OP.push(p);
  // (the white core shows as glowing squares ON the orb's faces - it was a cube whose corners stuck out through them;
  // the iron band is turned with the orb so it rings it; the sparks grow out of its surface, not its middle)
  const og = new T.Group(); og.position.set(...loc(orbs, p)); og.rotation.set(...DIA); orbs.add(og);
  put(og, box(0.55, 0.55, 0.55), VIO, [0, 0, 0]);
  [[0.04, 0.1, 0.2], [0.2, 0.04, 0.2], [0.2, 0.1, 0.04]].forEach((sz, ax) => [-1, 1].forEach((s) => {
    const q = [0, ax === 1 ? 0 : 0.12, 0]; q[ax] = s * 0.285; put(og, box(...sz), WHT, q); // (the side ones above the band)
  }));
  put(og, box(0.62, 0.1, 0.62), IRON2, [0, 0, 0]); // a storm-iron cage band
  for (let j = 0; j < 4; j++) { const b = (j / 4) * Math.PI * 2, d = V(Math.cos(b), j % 2 ? 0.6 : -0.6, Math.sin(b)).normalize(); spire(orbs, ELEC, add3(p, d, 0.3), 0.12, 0.3, [d.x, d.y, d.z], 2); }
}
for (let k = 0; k < 3; k++) { // (the bolts start at the orbs' surfaces, not their middles)
  const a = OP[k], b = OP[(k + 1) % 3], d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
  zig(orbs, add3(a, d, 0.25), add3(b, d, -0.25), 6, 0.22, [0, 1, 0], ELEC, 0.06);
}
// ---- VFX
fx('Head', [0, 4.4, -2.0], 'lightning', { rate: 12, color: 0xb04bff, color2: 0x7ff4ff, light: 5 });
fx('Tail', [0, 4.9, 4.9], 'lightning', { rate: 10, color: 0x7ff4ff, color2: 0xffffff });
fx('Orbs', OP[0], 'sparks', { rate: 12, color: 0xd8b0ff, color2: 0x7ff4ff, light: 5 });
fx('body', [0, 2.6, 0.2], 'aura', { onPart: true, rate: 4, color: 0x8a3aff, color2: 0x1a0a4a });
// ---- ITS OWN TRICKS
act('Thunder Howl', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.95, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 8, t0: 0.5, t1: 2.0 },
  { p: 'Orbs', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Orbs', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0, t1: 2.3 },
]);
act('Lightning Lunge', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0, t1: 0.55 },
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0.5, t1: 1.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.5, t1: 1.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.5, t1: 1.2 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.5, t1: 1.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0.8, t1: 1.4 },
]);
act('Static Shake', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.16, c: 'wave', f: 9, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 9, t0: 0, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 9, t0: 0, t1: 1.6 },
  { p: 'Orbs', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 1.8 },
]);
act('Storm Snap', 1.6, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 1.5 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.45, c: 'wave', f: 3, t0: 0, t1: 1.5 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'hold', t0: 0, t1: 1.5 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'wave', f: 3, t0: 0, t1: 1.5 },
]);
// ==== MODEL END
