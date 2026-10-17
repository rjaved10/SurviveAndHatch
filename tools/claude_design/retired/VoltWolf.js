// META {"name":"Volt Wolf","rarity":"Legendary","egg":"Thunderstorm","anim":"Wolf","accent":"#ffe03a","bg":"#0e0e1e","cam":[0,3.8,18],"look":[0,2.6,-0.4]}
// ==== MODEL START
// VOLT WOLF (LEGENDARY): a lean, low-slung STORM HUNTER, head down and forward, stalking. Dark storm-violet fur
// streaked with glowing blue-white electric veins, a crest of jagged glowing LIGHTNING BOLTS standing up along its
// neck and spine, tall blade ears edged with light, burning yellow slit eyes, a snarl with a crackling yellow
// throat. It wears a brass storm harness: a coil collar, shoulder tesla rods with glowing tips, banded greaves,
// and a brass DYNAMO on its back whose glowing rotor spins (its extra feature). Its tail is a zigzag bolt.
const FUR = S(0x2e2a52), FUR2 = S(0x1c1934), FUR3 = S(0x413b70), BRASS = S(0xd09a3a), BRASS2 = S(0x9a6a24), COP = S(0xc0602a);
const IRON = S(0x23222c), CLAW = S(0x0e0d14), FANG = P(0xf4f0e0), DARK = P(0x07060c);
const BOLT = G(0xffe03a), BOLT2 = G(0xfff7b0), VEIN = G(0x8fe8ff);
// a lightning bolt: a zigzag of flat glowing slabs from base, rising along dir (side = the zig direction)
const bolt = (parent, base, dir, side, len, w, mat) => {
  const d = V(...dir).normalize(), sv = V(...side).normalize();
  const pts = [[0, 0], [0.42, 0.4], [-0.12, 0.6], [0.3, 1.0]].map(([a, b]) => [base[0] + sv.x * a * len * 0.85 + d.x * b * len, base[1] + sv.y * a * len * 0.85 + d.y * b * len, base[2] + sv.z * a * len * 0.85 + d.z * b * len]);
  for (let i = 0; i < pts.length - 1; i++) {
    limb(parent, pts[i], pts[i + 1], w * (1 - i * 0.2), w * (1 - (i + 1) * 0.2), mat, 4);
    if (i) put(parent, ball(w * (1 - i * 0.2) * 1.05, 0), mat, pts[i]);
  }
  spike(parent, pts[pts.length - 1], [d.x + sv.x * 0.3, d.y + sv.y * 0.3, d.z + sv.z * 0.3], len * 0.25, w * 0.4, mat, 4);
};
// an electric vein over an ellipsoid surface
const vein = (parent, c, r, ds) => {
  const pts = ds.map((d) => { const u = V(...d).normalize(); return [c[0] + u.x * (r[0] + 0.02), c[1] + u.y * (r[1] + 0.02), c[2] + u.z * (r[2] + 0.02)]; });
  chain(parent, pts, 0.05, 0.04, VEIN, 4);
};
// ---- BODY: lean, deep chest, tucked waist
const BC = [0, 2.5, 0.5], BR = [0.95, 0.9, 1.9];
put(root, blob(BR[0], BR[1], BR[2], 2), FUR, BC);
const CC = [0, 2.85, -0.95], CR = [1.08, 1.12, 1.0];
put(root, blob(CR[0], CR[1], CR[2], 2), FUR, CC);
put(root, blob(0.7, 0.4, 1.3, 1), FUR2, [0, 1.75, 0.6]); // tucked belly
[-1, 1].forEach((sd) => {
  vein(root, BC, BR, [[sd * 0.9, 0.3, -0.5], [sd * 0.95, 0.1, -0.1], [sd * 0.85, 0.4, 0.2], [sd * 0.9, 0.15, 0.55], [sd * 0.75, 0.55, 0.75]]);
  vein(root, CC, CR, [[sd * 0.85, 0.5, 0.0], [sd * 0.95, 0.1, -0.2], [sd * 0.8, -0.3, -0.5]]);
});
// LIGHTNING CREST along the neck + spine
[[-1.6, 3.85, 2.0], [-0.95, 3.75, 1.8], [-0.3, 3.3, 1.2], [0.95, 3.2, 1.35], [1.65, 3.1, 1.2], [2.25, 2.85, 0.9]].forEach(([z, y, l], i) => {
  bolt(root, [0, y - 0.2, z], [0, 1, 0.45 + i * 0.06], [0, 0, i % 2 ? 1 : -1], l, 0.27, i % 2 ? BOLT : BOLT2);
  if (i < 2 || i > 2) [-1, 1].forEach((sd) => bolt(root, [sd * 0.45, y - 0.35, z + 0.15], [sd * 0.6, 1, 0.5], [0, 0, 1], l * 0.6, 0.15, BOLT));
});
// ---- BRASS STORM HARNESS
// coil collar: stacked copper rings round the neck
for (let k = 0; k < 3; k++) {
  const c = new T.TorusGeometry(0.98 - k * 0.04, 0.08, 4, 16);
  c.rotateX(Math.PI / 2 - 0.55);
  put(root, c, k % 2 ? BRASS : COP, [0, 3.25 + k * 0.12, -1.55 - k * 0.08]);
}
put(root, new T.CylinderGeometry(0.22, 0.22, 0.14, 8), BRASS, [0, 2.75, -2.1], [Math.PI / 2 - 0.4, 0, 0]);
put(root, ball(0.16, 1), BOLT, [0, 2.73, -2.2]);
// back strap + dynamo housing
const strap = new T.TorusGeometry(1.0, 0.07, 4, 18);
put(root, strap, BRASS2, [0, 2.55, 0.1], [0, Math.PI / 2, 0]);
const DY = [0, 3.85, 0.15];
put(root, new T.CylinderGeometry(0.8, 0.92, 0.6, 10), BRASS2, [0, 3.45, 0.15]);
put(root, new T.CylinderGeometry(0.72, 0.72, 0.14, 10), IRON, [0, 3.78, 0.15]);
for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; put(root, ball(0.07, 1), BRASS, [Math.cos(a) * 0.86, 3.6, 0.15 + Math.sin(a) * 0.86]); }
[-1, 1].forEach((sd) => {
  put(root, new T.CylinderGeometry(0.24, 0.24, 0.8, 8), COP, [sd * 0.98, 3.4, 0.15], [0, 0, Math.PI / 2]); // side coils
  for (let k = -1; k <= 1; k++) put(root, new T.TorusGeometry(0.26, 0.05, 4, 8), BRASS, [sd * (0.98 + k * 0.22), 3.4, 0.15], [0, Math.PI / 2, 0]);
  put(root, ball(0.14, 1), VEIN, [sd * 1.4, 3.4, 0.15]);
  // shoulder tesla rods with glowing tips
  limb(root, [sd * 0.75, 3.55, -1.0], [sd * 1.05, 4.6, -0.8], 0.09, 0.07, BRASS, 6);
  [0.25, 0.5, 0.75].forEach((t) => put(root, new T.TorusGeometry(0.14, 0.04, 4, 8), COP, [sd * (0.75 + 0.3 * t), 3.55 + 1.05 * t, -1.0 + 0.2 * t], [Math.PI / 2 - 0.2, 0, -sd * 0.28]));
  put(root, ball(0.2, 1), BOLT, [sd * 1.07, 4.68, -0.8]);
  put(root, ball(0.1, 1), BOLT2, [sd * 1.07, 4.68, -0.92]);
  put(root, blob(0.55, 0.32, 0.65, 0), BRASS2, [sd * 0.88, 3.45, -1.0], [0, 0, -sd * 0.5]); // pauldron
});
// THE DYNAMO ROTOR (spins)
const rot = joint('Dynamo', DY, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 4.5 });
put(rot, new T.CylinderGeometry(0.16, 0.16, 0.5, 8), BRASS, [DY[0], DY[1] + 0.05, DY[2]]);
for (let k = 0; k < 4; k++) {
  const a = (k / 4) * Math.PI * 2;
  const tip = [DY[0] + Math.cos(a) * 0.95, DY[1] + 0.1, DY[2] + Math.sin(a) * 0.95];
  const b = put(rot, box(0.85, 0.07, 0.28), BRASS, [DY[0] + Math.cos(a) * 0.48, DY[1] + 0.1, DY[2] + Math.sin(a) * 0.48]);
  b.rotation.set(0.35, -a, 0);
  put(rot, ball(0.17, 1), BOLT, tip);
  spike(rot, tip, [0, 1, 0], 0.35, 0.08, BOLT2, 4);
}
put(rot, new T.TorusGeometry(0.95, 0.05, 4, 20), VEIN, [DY[0], DY[1] + 0.1, DY[2]], [Math.PI / 2, 0, 0]);
put(rot, ball(0.24, 1), BOLT2, [DY[0], DY[1] + 0.4, DY[2]]);
// ---- LEGS: long and lean, brass greaves on the front, iron claws, wide stance
[[-1.15, 'F'], [1.75, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.7, xf = sd * 0.88;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 2.15, z], { type: 'leg', phase: sd });
    if (fb === 'B') {
      put(L, blob(0.55, 0.85, 0.75, 1), FUR, [x * 1.05, 2.1, z]);
      limb(L, [x, 1.9, z + 0.1], [xf, 1.0, z + 0.45], 0.36, 0.26, FUR, 7); // hock bends back
      limb(L, [xf, 1.0, z + 0.45], [xf, 0.3, z + 0.15], 0.26, 0.22, FUR2, 7);
      put(L, ball(0.26, 1), FUR2, [xf, 1.0, z + 0.45]);
    } else {
      put(L, blob(0.5, 0.75, 0.55, 1), FUR, [x * 1.05, 2.15, z]);
      limb(L, [x, 2.0, z], [xf, 0.3, z - 0.05], 0.34, 0.26, FUR, 7);
      put(L, new T.CylinderGeometry(0.33, 0.36, 0.55, 8), BRASS2, [xf * 0.97, 0.85, z - 0.04]);
      put(L, box(0.06, 0.4, 0.06), BOLT, [xf * 0.97, 0.85, z - 0.39], [0, 0, 0.5]);
      spike(L, [xf * 0.97 + sd * 0.3, 1.0, z], [sd, 0.5, 0.2], 0.4, 0.09, BRASS, 4);
    }
    const fz = fb === 'B' ? z + 0.05 : z - 0.15;
    put(L, blob(0.36, 0.22, 0.48, 1), FUR2, [xf, 0.22, fz]);
    [-1, 0, 1].forEach((c) => spike(L, [xf + c * 0.17, 0.15, fz - 0.42], [c * 0.15, -0.35, -1], 0.3, 0.07, CLAW, 4));
    vein(L, [xf, 1.1, fb === 'B' ? z + 0.3 : z - 0.02], [0.3, 0.6, 0.3], [[sd, 0.5, 0], [sd * 0.9, 0, -0.4], [sd, -0.5, 0]]);
  });
});
// ---- TAIL: dark fur root becoming a zigzag lightning bolt
const tail = joint('Tail', [0, 2.85, 2.3], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.6 });
chain(tail, [[0, 2.85, 2.3], [0, 3.05, 2.85], [0, 3.35, 3.2]], 0.32, 0.24, FUR, 6);
[[0, 3.35, 3.2], [0, 3.95, 3.25], [0, 3.8, 3.75], [0, 4.55, 3.95], [0, 4.4, 4.45], [0, 5.15, 4.75]].forEach((p, i, a) => {
  if (i) { limb(tail, a[i - 1], p, 0.32 - i * 0.03, 0.3 - i * 0.03, i % 2 ? BOLT : BOLT2, 4); put(tail, ball(0.3 - i * 0.03, 0), i % 2 ? BOLT : BOLT2, p); }
});
spike(tail, [0, 5.15, 4.75], [0, 1, 0.6], 0.7, 0.16, BOLT, 4);
// ---- HEAD (low + forward): long wedge snout, snarl, slit eyes, blade ears
const head = joint('Head', [0, 3.05, -1.75], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.3 });
const HC = [0, 3.25, -2.55];
put(head, blob(0.88, 0.75, 0.92, 2), FUR, HC);
put(head, blob(0.5, 0.38, 1.05, 1), FUR3, [0, 2.95, -3.55], [-0.12, 0, 0]); // long upper muzzle
put(head, blob(0.42, 0.24, 0.6, 1), FUR, [0, 3.3, -3.2], [-0.3, 0, 0]); // bridge
put(head, blob(0.2, 0.14, 0.14, 1), DARK, [0, 3.12, -4.55]); // nose
put(head, blob(0.42, 0.16, 0.85, 1), FUR2, [0, 2.32, -3.35], [-0.32, 0, 0]); // dropped jaw
put(head, box(0.6, 0.08, 0.95), BOLT, [0, 2.58, -3.4], [-0.16, 0, 0]); // crackling mouth light
put(head, blob(0.36, 0.24, 0.3, 1), BOLT2, [0, 2.65, -2.85]); // throat
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 3; k++) {
    spike(head, [sd * (0.36 - k * 0.06), 2.72, -3.3 - k * 0.38], [0, -1, -0.1], k === 0 ? 0.42 : 0.24, k === 0 ? 0.08 : 0.055, FANG, 4);
    spike(head, [sd * (0.3 - k * 0.06), 2.38 - k * 0.12, -3.3 - k * 0.32], [0, 1, 0.1], 0.22, 0.05, FANG, 4);
  }
  styledEye('slit', head, [sd * 0.45, 3.45, -3.25], [sd * 0.55, 0.05, -1], 0.33, 0xffe03a, IRON);
  // blade ears: tall, swept back, edged in light
  const ed = V(sd * 0.3, 0.75, 0.8).normalize();
  spike(head, [sd * 0.48, 3.75, -2.35], [ed.x, ed.y, ed.z], 1.3, 0.32, FUR, 4);
  limb(head, [sd * 0.62, 3.75, -2.45], [sd * 0.48 + ed.x * 1.25, 3.75 + ed.y * 1.25, -2.35 + ed.z * 1.25], 0.05, 0.03, BOLT, 3);
  // jagged cheek tufts
  [0, 1].forEach((k) => spike(head, [sd * 0.75, 3.05 - k * 0.25, -2.4 + k * 0.1], [sd, -0.4, 0.7], 0.65, 0.2, k ? FUR3 : FUR, 4));
  // brass brow studs + veins on the face
  put(head, ball(0.08, 1), BRASS, [sd * 0.62, 3.7, -3.05]);
  vein(head, HC, [0.88, 0.75, 0.92], [[sd * 0.55, 0.6, -0.55], [sd * 0.85, 0.35, -0.2], [sd * 0.9, 0.0, 0.25]]);
});
// a bolt-shaped brow blaze
bolt(head, [0, 3.85, -2.95], [0, 1, 0.5], [1, 0, 0], 0.9, 0.12, BOLT);
// ---- VFX
fx('Dynamo', [DY[0], DY[1] + 0.4, DY[2]], 'lightning', { rate: 10, color: 0xffe03a, color2: 0x8fe8ff, light: 6 });
fx('Tail', [0, 5.3, 4.85], 'sparks', { rate: 10, color: 0xfff7b0, color2: 0xffe03a });
// ---- ITS OWN TRICKS
act('Thunder Stalk', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'body', k: 'lift', a: -0.35, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 0.6, t0: 0.2, t1: 2.2 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.2, c: 'wave', f: 4, t0: 0, t1: 2.4 },
]);
act('Bolt Lunge', 1.5, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'body', k: 'lift', a: 1.2, c: 'bump', t0: 0.4, t1: 1.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.1, c: 'bump', t0: 0.4, t1: 1.2 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.1, c: 'bump', t0: 0.4, t1: 1.2 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0.4, t1: 1.2 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0.4, t1: 1.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'bump', t0: 0.7, t1: 1.3 },
]);
act('Overcharge', 2.2, [
  { p: 'Dynamo', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Dynamo', k: 'lift', a: 0.5, c: 'bump', t0: 0, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 12, t0: 0.3, t1: 1.9 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0.2, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0.2, t1: 2.0 },
]);
act('Static Snarl', 1.8, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 10, t0: 0.2, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.1, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'body', k: 'lift', a: -0.25, c: 'hold', t0: 0, t1: 1.8 },
]);
// ==== MODEL END
