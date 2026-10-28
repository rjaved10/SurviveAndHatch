// META {"name":"Glow Scorpion","rarity":"Eternal","egg":"Wasteland","anim":"Fox","accent":"#ffc21a","bg":"#120e06","cam":[11,7.5,-15],"look":[0,2.8,-0.6]}
// ==== MODEL START
// GLOW SCORPION v3 (Eternal) - BLOCK BUILT (BLOCK_GUIDE.md, strong-pet rules). The irradiated emperor of the dead
// wastes: a huge scorpion of black gunmetal chitin blocks, every shingled armour plate edged in bronze and split by
// molten-amber RADIATION seams. A spiked crown-shield guards its head; two narrow burning slit eyes glare from its front
// under heavy brows, rows of glowing bead-eyes line its brow, fanged chelicerae drip over a glowing maw. Two colossal
// block PINCERS are raised to crush, serrated with blazing inner edges and glowing bands. Its segmented tail arches high
// over its back, block after block with glowing ring bands, to a swollen radioactive STINGER CORE in a black cage with
// a hooked barb. Eight armoured legs splay wide, and burning shards of fallout crystal orbit it.
const CH = S(0x1c1d22), CH2 = S(0x121317), CH3 = S(0x2c2e36), BRZ = S(0x5a4a2a), BRZ2 = S(0x3e321c);
const CLAW = S(0x0d0d10), DARK = P(0x050505);
const GA = G(0xffc21a), GA2 = G(0xfff3a0), GO = G(0xff6a1a);
const add = (a, b, k) => [a[0] + b[0] * (k ?? 1), a[1] + b[1] * (k ?? 1), a[2] + b[2] * (k ?? 1)];
// a SPIRE: n stacked blocks shrinking along dir from base p (a stepped brick taper: spikes, claws, barbs)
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
// a SEG: a block from a to b (w x h cross-section); a BAND: a thin square ring block across the a->b direction at u
const seg = (parent, a, b, w, h, mat) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, h, d.length() + Math.min(w, h) * 0.5), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
};
const band = (parent, a, b, u, w, mat) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, w, 0.14), mat, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
};
// ================= BODY: head shield + seven shingled armour segments =================
put(root, box(3.0, 1.2, 2.0), CH, [0, 1.9, -2.45]);
put(root, box(2.4, 0.4, 1.6), CH3, [0, 2.65, -2.5]);
put(root, slope(2.4, 0.4, 0.4), CH3, [0, 2.65, -3.5]);
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 3; k++) spire(root, CH2, [sd * (0.55 + k * 0.38), 2.8 - k * 0.15, -2.3 + k * 0.25], 0.3, 0.8 - k * 0.12, [sd * (0.3 + k * 0.3), 1, 0.35], 3);
  put(root, box(0.07, 0.07, 1.4), GA, [sd * 0.75, 2.87, -2.5]);
  put(root, box(0.26, 0.07, 0.07), GA, [sd * 1.33, 2.525, -2.0]); // (on the shield beside the crown plate, was half inside it)
});
spire(root, CH2, [0, 2.8, -2.0], 0.36, 1.0, [0, 1, 0.4], 3);
for (let i = 0; i < 7; i++) {
  const z = -1.45 + i * 0.68, w = 1.55 + Math.sin((i + 1) / 8 * Math.PI) * 0.35, y = 1.75 + Math.sin((i + 1) / 8 * Math.PI) * 0.15;
  put(root, box(w * 1.8, 1.4, 0.62), i % 2 ? CH : CH2, [0, y, z]);
  const tpl = new T.Group(); tpl.position.set(0, y + 0.8, z); tpl.rotation.x = 0.14; root.add(tpl);
  put(tpl, box(w * 1.9, 0.3, 0.74), i % 2 ? CH3 : CH, [0, 0, 0]); // top plate
  if (i > 0) put(tpl, box(w * 1.86, 0.12, 0.08), BRZ, [0, 0.11, -0.39]); // bronze rim ON the plate's raised front lip (was a bar through it, under the next plate)
  put(root, box(w * 1.7, 0.07, 0.1), GA, [0, y + 0.6, z + 0.34]); // radiation seam in the gap between plates (was inside the next one)
  [-1, 1].forEach((sd) => {
    spire(root, CH2, [sd * w * 0.62, y + 0.93, z], 0.26, 0.55 + (i % 2) * 0.25, [sd * 0.25, 1, 0.3], 3);
    put(root, box(0.42, 0.5, 0.56), CH3, [sd * w * 0.95, y + 0.2, z], [0, 0, sd * -0.6]); // side plates
    if (i % 2 === 0) put(root, box(0.16, 0.16, 0.16), GA, [sd * (w * 0.95 + 0.31), y + 0.2, z - 0.1], [0, 0, Math.PI / 4]); // (ON the plate's face, was half inside it)
  });
  spire(root, i % 2 ? CH2 : BRZ2, [0, y + 0.93, z], 0.3, 0.75, [0, 1, 0.4], 3); // spine (spikes sit ON the plate, were sunk in it)
}
put(root, box(2.4, 0.4, 4.6), CH2, [0, 1.0, 0.6]); // belly
// ================= FACE: burning slit eyes, bead-eyes, dripping chelicerae =================
[-1, 1].forEach((sd) => {
  put(root, box(0.72, 0.32, 0.06), DARK, [sd * 0.5, 2.15, -3.47], [0, 0, sd * 0.35]);
  put(root, box(0.6, 0.12, 0.07), GA, [sd * 0.5, 2.15, -3.49], [0, 0, sd * 0.35]);
  put(root, box(0.26, 0.05, 0.06), GA2, [sd * 0.5, 2.15, -3.52], [0, 0, sd * 0.35]);
  put(root, box(0.9, 0.22, 0.3), CH2, [sd * 0.5, 2.38, -3.52], [0, 0, sd * 0.45]);
  [0, 1, 2].forEach((k) => put(root, box(0.18 - k * 0.02, 0.18 - k * 0.02, 0.08), k % 2 ? GA2 : GA, [sd * (1.0 + k * 0.17), 2.2 - k * 0.12, -3.48], [0, 0, Math.PI / 4]));
  seg(root, [sd * 0.32, 1.6, -3.4], [sd * 0.3, 1.45, -3.9], 0.32, 0.3, CH3);
  spire(root, CLAW, [sd * 0.3, 1.45, -3.95], 0.18, 0.45, [-sd * 0.4, -0.7, -0.6], 3);
  put(root, box(0.12, 0.12, 0.12), GA, [sd * 0.2, 1.15, -4.1]);
});
put(root, box(0.8, 0.1, 0.45), GO, [0, 1.5, -3.45]); // the glowing maw
// ================= PINCERS =================
let CLAWTIP = {};
[-1, 1].forEach((sd) => {
  const C = joint(sd < 0 ? 'ClawN' : 'ClawP', [sd * 1.2, 1.75, -2.7], { type: 'move', axis: [0, 1, 0], amp: 0.1, speed: 1.3, phase: sd > 0 ? 0 : Math.PI });
  const sh = [sd * 1.2, 1.75, -2.7], el = [sd * 2.55, 2.25, -3.2], wr = [sd * 2.45, 2.55, -4.45];
  seg(C, sh, el, 0.75, 0.7, CH);
  put(C, box(0.85, 0.8, 0.85), CH3, el);
  put(C, box(0.2, 0.2, 0.2), GA, add(el, [sd * 0.44, 0.1, 0]), [0, 0, Math.PI / 4]);
  spire(C, CH2, add(el, [0, 0.3, 0]), 0.26, 0.6, [sd * 0.6, 0.6, 0.6], 3);
  seg(C, el, wr, 0.78, 0.78, CH);
  [0.35, 0.65].forEach((u) => band(C, el, wr, u, 0.9, GA));
  const PM = [sd * 2.4, 2.75, -5.3];
  put(C, box(1.8, 1.5, 2.2), CH, PM);
  put(C, box(1.2, 0.5, 1.6), CH3, add(PM, [0, 0.9, 0]));
  for (let k = 0; k < 3; k++) spire(C, CH2, add(PM, [sd * 0.45, 1.1, -0.5 + k * 0.5]), 0.26, 0.55, [sd * 0.6, 1, 0.1], 3);
  put(C, box(0.06, 0.08, 1.6), GA, add(PM, [sd * 0.92, 0.15, 0]));
  put(C, box(0.06, 0.8, 0.08), GA, add(PM, [sd * 0.92, 0.0, 0.5]));
  const FO = [add(PM, [sd * 0.3, 0.15, -1.0]), add(PM, [sd * 0.45, 0.3, -1.8]), add(PM, [sd * 0.15, 0.25, -2.55]), add(PM, [-sd * 0.25, 0.1, -2.9])];
  const FI = [add(PM, [-sd * 0.35, -0.25, -1.0]), add(PM, [-sd * 0.75, -0.25, -1.6]), add(PM, [-sd * 0.6, -0.15, -2.3]), add(PM, [-sd * 0.2, 0.0, -2.6])];
  for (let i = 0; i < 3; i++) {
    seg(C, FO[i], FO[i + 1], 0.8 - i * 0.22, 0.8 - i * 0.22, i % 2 ? CH3 : CH);
    seg(C, FI[i], FI[i + 1], 0.7 - i * 0.2, 0.7 - i * 0.2, i % 2 ? CH : CH3);
    seg(C, add(FO[i], [-sd * (0.38 - i * 0.1), -0.05, 0]), add(FO[i + 1], [-sd * (0.28 - i * 0.08), -0.05, 0]), 0.08, 0.08, GA);
    seg(C, add(FI[i], [sd * (0.33 - i * 0.09), 0.06, 0]), add(FI[i + 1], [sd * (0.24 - i * 0.07), 0.04, 0]), 0.08, 0.08, GA);
    if (i > 0) {
      spire(C, CLAW, add(FO[i], [-sd * 0.3, 0, 0]), 0.14, 0.32, [-sd, -0.2, 0], 2);
      spire(C, CLAW, add(FI[i], [sd * 0.25, 0, 0]), 0.12, 0.28, [sd, 0.2, 0], 2);
    }
  }
  spire(C, CLAW, FO[3], 0.24, 0.4, [-sd, 0, -0.6], 3);
  CLAWTIP[sd] = add(PM, [0, 0.05, -2.4]);
});
// ================= EIGHT LEGS =================
const leg = (L, sd, z, k) => {
  const hip = [sd * 1.3, 1.65, z], knee = [sd * (2.6 + k * 0.05), 2.75 - k * 0.05, z - 0.15 + k * 0.1];
  const ank = [sd * (3.35 + k * 0.05), 1.1, z - 0.3 + k * 0.25], foot = [sd * (3.6 + k * 0.05), 0.0, z - 0.45 + k * 0.4];
  seg(L, hip, knee, 0.62, 0.55, CH);
  put(L, box(0.66, 0.66, 0.66), CH3, knee);
  spire(L, CH2, add(knee, [0, 0.3, 0]), 0.2, 0.5, [sd * 0.2, 1, 0.1], 3);
  put(L, box(0.16, 0.16, 0.16), GA, add(knee, [sd * 0.34, -0.08, -0.2]), [0, 0, Math.PI / 4]);
  // (the shin now ends just inside the knee + ankle blocks, its plate sits on it, the glow band is a collar round the
  // ankle block - they used to run through each other)
  const sv = V(ank[0] - knee[0], ank[1] - knee[1], ank[2] - knee[2]), sl = sv.length(); sv.normalize();
  seg(L, add(knee, [sv.x, sv.y, sv.z], 0.33 - 0.05 + 0.1125), add(ank, [sv.x, sv.y, sv.z], -(0.21 - 0.05 + 0.1125)), 0.5, 0.45, CH);
  put(L, box(0.24, 0.8, 0.34), BRZ2, add(knee, [sd * 0.6, -0.58, -0.05]), [0, 0, sd * 0.42]); // shin plate
  put(L, box(0.42, 0.42, 0.42), CH3, ank);
  band(L, ank, foot, 0, 0.48, GA); // a glowing collar round the ankle block
  const dd = V(foot[0] - ank[0], foot[1] - ank[1], foot[2] - ank[2]);
  spire(L, CH2, ank, 0.34, dd.length(), [dd.x, dd.y, dd.z], 4);
};
[-1, 1].forEach((sd) => {
  leg(joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 1.3, 1.65, -1.25], { type: 'leg', phase: sd }), sd, -1.25, 0);
  const M = joint(sd < 0 ? 'LegN2' : 'LegP2', [sd * 1.3, 1.65, 0.0], { type: 'leg', phase: -sd });
  leg(M, sd, -0.4, 1); leg(M, sd, 0.4, 2);
  leg(joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 1.3, 1.65, 1.25], { type: 'leg', phase: sd }), sd, 1.25, 3);
});
// ================= THE TAIL: arching over the back, glowing ring bands, radioactive stinger core =================
const TJ = [0, 1.95, 2.55];
const tail = joint('Tail', TJ, { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.2 });
const TP = [[0, 2.0, 2.75], [0, 2.85, 3.75], [0, 4.25, 4.25], [0, 5.65, 3.95], [0, 6.6, 3.05], [0, 6.95, 1.85]];
// (each knuckle is turned along the tail and a bit shorter, the bar between ends just inside the two knuckles: the
// square knuckles + bars used to stick through each other at every bend)
const TR = (i) => 0.62 - i * 0.04, TD = (i) => { const a = TP[Math.max(0, i - 1)], b = TP[Math.min(TP.length - 1, i + 1)]; return V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); };
TP.forEach((p, i) => {
  const r = TR(i);
  put(tail, box(r * 2.2, r * 2.1, r * 1.7), i % 2 ? CH : CH3, p).quaternion.setFromUnitVectors(V(0, 0, 1), TD(i));
  if (i < TP.length - 1) {
    const n = TP[i + 1], dv = V(n[0] - p[0], n[1] - p[1], n[2] - p[2]).normalize(), d3 = [dv.x, dv.y, dv.z];
    seg(tail, add(p, d3, r * 0.85 + r * 0.9 - 0.05), add(n, d3, -(TR(i + 1) * 0.85 + r * 0.9 - 0.05)), r * 1.8, r * 1.8, CH2);
    band(tail, p, n, 0.5, r * 1.95, GA);
    const out = V(0, n[2] - p[2], -(n[1] - p[1])).normalize().negate();
    spire(tail, CH2, add(p, [out.x, out.y, out.z], r * 1.0), 0.28, 0.65, [out.x, out.y, out.z], 3);
    [-1, 1].forEach((sd) => spire(tail, CH3, add(p, [sd * r * 1.05, 0, 0]), 0.2, 0.4, [sd, out.y * 0.5, out.z * 0.5], 2));
  }
});
// the stinger: a swollen glowing core in a black cage, the hooked barb pointing forward + down
const SC = [0, 6.7, 0.95];
put(tail, box(1.25, 1.25, 1.4), GA, SC);
put(tail, box(0.75, 0.75, 0.6), GA2, add(SC, [0, 0, -0.55]));
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + Math.PI / 6, c = Math.cos(a), s = Math.sin(a);
  // (the cage bars run round OUTSIDE the core now - they used to dive through its corners)
  const A = add(SC, [c * 0.4, s * 0.4, 0.95]), B = add(SC, [c * 0.85, s * 0.85, 0.78]), B2 = add(SC, [c * 0.85, s * 0.85, -0.78]), Cc = add(SC, [c * 0.55, s * 0.55, -0.98]);
  seg(tail, A, B, 0.14, 0.14, CH2);
  seg(tail, B, B2, 0.14, 0.14, CH2);
  seg(tail, B2, Cc, 0.14, 0.14, CH2);
}
put(tail, box(0.9, 0.9, 0.6), CH, add(SC, [0, 0.1, 0.9]));
const BB = [add(SC, [0, -0.15, -0.7]), add(SC, [0, -0.5, -1.35]), add(SC, [0, -1.25, -1.6]), add(SC, [0, -1.85, -1.3])];
seg(tail, BB[0], BB[1], 0.55, 0.55, CLAW);
seg(tail, BB[1], BB[2], 0.38, 0.38, CLAW);
spire(tail, CLAW, BB[2], 0.3, 0.68, [0, -0.6, 0.3], 3);
put(tail, box(0.12, 0.12, 0.12), GA2, BB[3]);
// ================= FALLOUT SHARDS: burning crystals orbiting it =================
const OC = [0, 3.0, 0.0];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.8 });
let SHARD = null;
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2 + 0.3, R = 4.9 + (k % 2) * 0.4;
  const p = [Math.cos(a) * R, OC[1] + Math.sin(k * 1.7) * 0.6, OC[2] + Math.sin(a) * R];
  if (k === 0) SHARD = p;
  const s = 0.3 + (k % 3) * 0.08, mt = k % 2 ? GA : GO;
  put(orbit, box(s * 1.1, s * 1.6, s * 1.1), mt, p, [0, a + Math.PI / 4, 0.2]);
  spire(orbit, mt, add(p, [0, s * 0.7, 0]), s * 1.0, s * 1.6, [0.15, 1, 0], 3);
  spire(orbit, CH2, add(p, [0, -s * 0.7, 0]), s * 1.3, s * 0.9, [0, -1, 0], 2);
}
// ================= VFX (6) =================
fx('Tail', add(BB[BB.length - 1], [0, -0.05, 0]), 'drip', { color: 0xffd23a, color2: 0xff6a1a, rate: 6, light: 6 });
fx('Tail', SC, 'lightning', { color: 0xffc21a, color2: 0xffffff, rate: 10, size: [0.3, 0.08], speed: [2.5, 4.5], light: 5 });
fx('ClawN', CLAWTIP[-1], 'sparks', { color: 0xffc21a, color2: 0xfff3a0, rate: 8 });
fx('ClawP', CLAWTIP[1], 'sparks', { color: 0xffc21a, color2: 0xfff3a0, rate: 8 });
fx('body', [0, 1.8, 0], 'aura', { onPart: true, color: 0xffb21a, color2: 0x2a1600, rate: 4, size: [1.4, 2.2] });
fx('Orbit', SHARD, 'embers', { onPart: true, color: 0xff8a1a, color2: 0xffe27a, rate: 12, light: 4 });
// ================= ITS OWN TRICKS =================
act('Stinger Strike', 1.8, [
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.75, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'ClawN', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'ClawP', k: 'rot', ax: [0, 1, 0], a: -0.4, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.04, c: 'wave', f: 12, t0: 1.1, t1: 1.8 },
]);
act('Pincer Crush', 2.2, [
  { p: 'ClawN', k: 'rot', ax: [0, 1, 0], a: -0.45, c: 'wave', f: 3, t0: 0, t1: 2.0 },
  { p: 'ClawP', k: 'rot', ax: [0, 1, 0], a: 0.45, c: 'wave', f: 3, t0: 0, t1: 2.0 },
  { p: 'ClawN', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'ClawP', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Tail', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 2, t0: 0, t1: 2.2 },
]);
act('Fallout Burst', 2.4, [
  { p: 'body', k: 'lift', a: 1.2, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 0.9, t1: 1.8 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Orbit', k: 'lift', a: 1.5, c: 'bump', t0: 0.6, t1: 2.4 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'wave', f: 6, t0: 0.2, t1: 2.2 },
  { p: 'ClawN', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'bump', t0: 0, t1: 1.2 },
  { p: 'ClawP', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'bump', t0: 0, t1: 1.2 },
]);
act('Death Spin', 2.4, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 2.0 },
  { p: 'ClawN', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'ClawP', k: 'rot', ax: [0, 1, 0], a: -0.6, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: -0.5, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.4 },
]);
// ==== MODEL END
