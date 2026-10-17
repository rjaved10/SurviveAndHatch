// META {"name":"Toucan","rarity":"Mythic","egg":"Jungle","anim":"Bird","accent":"#7dff3a","bg":"#0a140a","cam":[0,4.2,18],"look":[0,3.4,-0.6]}
// ==== MODEL START
// TOUCAN (MYTHIC, menacing): the WAR-TOUCAN. A hulking black jungle raptor standing tall on bone-armoured legs,
// wings half-raised like blades. Its gigantic beak is a war-axe: blazing orange and black, serrated with jagged
// teeth, a glowing venom-green ridge running its length, cracked open on a poison-green throat and dripping
// venom. A carved bone war-mask with glowing green runes covers its face, narrow venom slit eyes glare from it,
// a tall crest of jagged blade feathers rises behind, a toxic-yellow war-bib marks its chest, and a ring of
// poison darts spins round it.
const INK = S(0x161a14), INK2 = S(0x0d100c), INK3 = S(0x262c22), BEAK = S(0xe8661a), BEAK2 = S(0xb8400f);
const BTIP = S(0x1a1210), BIB = S(0xe8d81a), BIB2 = S(0xa89a10), BONE = S(0xd8cfb4), BONE2 = S(0xa89c80);
const FANG = S(0xf0e8d0), CLAW = S(0x14100c), DARK = P(0x050704);
const VEN = G(0x7dff3a), VEN2 = G(0xd4ff8a), ORG = G(0xff8a1a);
// a flat blade feather from base along dir, its flat face towards upv
const feather = (parent, base, dir, len, wid, mat, upv) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const m = new T.Mesh(blob(wid, 0.07, len / 2, 0), mat);
  const q = loc(parent, base);
  m.position.set(q[0], q[1], q[2]).add(d.clone().multiplyScalar(len / 2));
  const u = V(upv[0], upv[1], upv[2]).normalize();
  const x = new T.Vector3().crossVectors(u, d).normalize();
  const y = new T.Vector3().crossVectors(d, x).normalize();
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, d));
  parent.add(m);
  return m;
};
// ---- BODY: a big upright raptor torso leaning forward, a toxic-yellow war-bib on the chest
put(root, blob(1.15, 1.45, 1.2, 2), INK, [0, 3.25, 0.25], [-0.3, 0, 0]);
put(root, blob(0.95, 1.05, 0.55, 1), BIB, [0, 3.6, -0.6], [-0.3, 0, 0]);
put(root, blob(0.75, 0.55, 0.45, 1), BIB2, [0, 2.7, -0.55], [-0.3, 0, 0]);
// war-paint stripes + glowing runes on the bib
[[3.95, 0.3], [3.55, 0.35], [3.15, 0.3]].forEach(([y, w], i) => {
  put(root, box(1.25 - i * 0.15, 0.1, 0.12), INK2, [0, y, -1.0 + (3.95 - y) * 0.3], [-0.3, 0, 0]);
});
[-1, 1].forEach((sd) => {
  limb(root, [sd * 0.35, 4.15, -0.95], [sd * 0.15, 3.75, -1.08], 0.05, 0.04, VEN, 3);
  limb(root, [sd * 0.15, 3.75, -1.08], [sd * 0.4, 3.35, -1.0], 0.05, 0.04, VEN, 3);
});
// ragged black feathers over the back + flanks
for (let r = 0; r < 3; r++) for (let k = -2; k <= 2; k++) {
  const a = k * 0.5;
  feather(root, [Math.sin(a) * 1.05, 4.15 - r * 0.6, 0.55 + Math.cos(a) * 0.55 + r * 0.1], [Math.sin(a) * 0.3, -0.7, 1], 1.2, 0.3, (k + r) % 2 ? INK3 : INK2, [Math.sin(a), 1, 0.4]);
}
// bone shoulder guards strapped on with spikes
[-1, 1].forEach((sd) => {
  put(root, blob(0.55, 0.42, 0.62, 0), BONE2, [sd * 0.95, 4.25, -0.15], [0, 0, -sd * 0.5]);
  spike(root, [sd * 1.25, 4.45, -0.25], [sd * 0.7, 1, -0.1], 0.6, 0.14, BONE, 4);
  spike(root, [sd * 1.3, 4.2, 0.15], [sd * 0.9, 0.5, 0.3], 0.45, 0.11, BONE, 4);
  limb(root, [sd * 1.15, 4.0, -0.45], [sd * 1.25, 4.35, 0.15], 0.04, 0.04, VEN, 3);
});
// ---- LEGS: bone-armoured, hooked black talons
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.55, 2.2, 0.3], { type: 'leg', phase: sd });
  put(L, blob(0.5, 0.6, 0.55, 1), INK3, [sd * 0.6, 2.05, 0.3]);
  limb(L, [sd * 0.62, 1.7, 0.3], [sd * 0.65, 0.35, 0.05], 0.2, 0.15, BONE2, 6);
  for (let k = 0; k < 3; k++) put(L, new T.TorusGeometry(0.2, 0.05, 4, 8), INK2, [sd * 0.64, 1.35 - k * 0.3, 0.22 - k * 0.05], [Math.PI / 2 - 0.15, 0, 0]);
  spike(L, [sd * 0.64, 1.25, 0.35], [0, 0.2, 1], 0.4, 0.09, BONE, 4); // spur
  put(L, ball(0.2, 1), BONE2, [sd * 0.65, 0.3, 0.05]);
  [-0.45, 0, 0.45].forEach((a) => {
    const ux = Math.sin(a), uz = -Math.cos(a), b = [sd * 0.65, 0.25, 0.05];
    chain(L, [b, [b[0] + ux * 0.45, 0.2, b[2] + uz * 0.45], [b[0] + ux * 0.8, 0.18, b[2] + uz * 0.8], [b[0] + ux * 0.95, 0.04, b[2] + uz * 0.92]], 0.1, 0.03, CLAW, 4);
  });
  chain(L, [[sd * 0.65, 0.25, 0.05], [sd * 0.65, 0.2, 0.5], [sd * 0.65, 0.05, 0.7]], 0.08, 0.03, CLAW, 4);
});
// ---- TAIL: long black blade feathers with glowing green edges
const tail = joint('Tail', [0, 2.3, 1.2], { type: 'move', axis: [0, 1, 0], amp: 0.15, speed: 1.8 });
for (let k = -2; k <= 2; k++) {
  const dir = [k * 0.22, -0.55, 1], base = [k * 0.12, 2.35, 1.15];
  const d = V(...dir).normalize(), len = 2.3 - Math.abs(k) * 0.25;
  feather(tail, base, dir, len, 0.32, k % 2 ? INK3 : INK, [0, 1, 0.5]);
  limb(tail, [base[0] + d.x * 0.4, base[1] + d.y * 0.4 + 0.07, base[2] + d.z * 0.4], [base[0] + d.x * len * 0.95, base[1] + d.y * len * 0.95 + 0.07, base[2] + d.z * len * 0.95], 0.035, 0.03, VEN, 3);
}
// ---- WINGS: half-raised like blades, black blade feathers edged with venom glow, bone wrist spikes
[-1, 1].forEach((sd) => {
  const S0 = [sd * 0.95, 4.0, 0.15];
  const W = joint(sd < 0 ? 'WingN' : 'WingP', S0, { type: 'wing', sd });
  const E = [sd * 1.75, 4.45, 0.55], WR = [sd * 2.3, 5.2, 0.95];
  chain(W, [S0, E, WR], 0.36, 0.2, INK, 6);
  spike(W, WR, [sd * 0.4, 1, -0.4], 0.8, 0.15, BONE, 4); // wrist blade
  spike(W, E, [sd * 0.6, 0.4, -0.6], 0.5, 0.11, BONE, 4);
  const up = [sd, 0.1, -0.3];
  for (let k = 0; k < 6; k++) { // primaries sweeping back + down
    const a = k / 5;
    const dir = [sd * (0.3 - a * 0.15), 0.6 - a * 1.2, 1];
    const len = 2.6 - a * 0.5;
    const base = [WR[0] - sd * a * 0.2, WR[1] - a * 0.3, WR[2] + a * 0.1];
    const d = V(...dir).normalize();
    feather(W, base, dir, len, 0.32, k % 2 ? INK3 : INK2, up);
    limb(W, [base[0] + sd * 0.06 + d.x * 0.3, base[1] + d.y * 0.3, base[2] + d.z * 0.3], [base[0] + sd * 0.06 + d.x * len * 0.95, base[1] + d.y * len * 0.95, base[2] + d.z * len * 0.95], 0.035, 0.03, VEN, 3);
  }
  for (let k = 0; k < 4; k++) {
    const u = (k + 0.5) / 4;
    feather(W, [S0[0] + (WR[0] - S0[0]) * u, S0[1] + (WR[1] - S0[1]) * u, S0[2] + (WR[2] - S0[2]) * u], [sd * 0.2, -1, 0.6], 1.6 - u * 0.3, 0.3, k % 2 ? INK : INK3, up);
  }
});
// ---- HEAD: bone war-mask, venom slit eyes, a jagged blade crest, and THE WAR-AXE BEAK
const head = joint('Head', [0, 4.5, -0.45], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.4 });
const HC = [0, 5.05, -0.65];
put(head, blob(0.75, 0.75, 0.8, 2), INK, HC);
limb(head, [0, 4.3, -0.2], [0, 4.85, -0.55], 0.62, 0.58, INK, 7); // thick neck
// the bone war-mask over the eyes with green runes
put(head, blob(0.72, 0.42, 0.42, 1), BONE, [0, 5.15, -1.1]);
put(head, box(1.45, 0.16, 0.3), BONE2, [0, 5.45, -1.15], [0.1, 0, 0]);
[-1, 1].forEach((sd) => {
  styledEye('slit', head, [sd * 0.4, 5.15, -1.45], [sd * 0.45, 0.05, -1], 0.24, 0x7dff3a, BONE2);
  limb(head, [sd * 0.6, 5.3, -1.25], [sd * 0.72, 4.95, -1.05], 0.035, 0.03, VEN, 3); // rune slash
  spike(head, [sd * 0.62, 5.45, -1.0], [sd * 0.8, 0.5, 0.5], 0.55, 0.1, BONE, 4); // mask horns
});
// crest: tall jagged blade feathers, black + orange, glowing green tips
for (let k = 0; k < 5; k++) {
  const p = [0, 5.65 - k * 0.12, -0.75 + k * 0.28];
  const dir = [0, 1 - k * 0.12, 0.35 + k * 0.25];
  feather(head, p, dir, 1.6 - k * 0.15, 0.22, k % 2 ? BEAK2 : INK3, [1, 0, 0]);
  const d = V(...dir).normalize();
  spike(head, [p[0], p[1] + d.y * (1.5 - k * 0.15), p[2] + d.z * (1.5 - k * 0.15)], dir, 0.35, 0.08, VEN, 3);
}
// THE BEAK: a huge curved blade - tall + narrow, orange with a black tip, a glowing venom ridge, serrated teeth
// along its cutting edge, a gaping lower beak and a poison-green throat
const tube = (pts, r0, r1, sx, sy, matAt) => {
  for (let i = 0; i < pts.length - 1; i++) {
    const u = i / (pts.length - 1);
    const m = limb(head, pts[i], pts[i + 1], r0 + (r1 - r0) * u, r0 + (r1 - r0) * (u + 1 / (pts.length - 1)), matAt(u), 7);
    m.scale.set(sx, 1, sy); // (segments point along -Z: local x = world x, local z = world height)
  }
};
const UB = curvePts([[0, 5.0, -1.3], [0, 4.95, -2.2], [0, 4.7, -3.1], [0, 4.25, -3.85]], 8);
tube(UB, 0.5, 0.06, 0.72, 1.3, (u) => (u > 0.7 ? BTIP : (u < 0.12 ? BEAK2 : BEAK)));
const LB = curvePts([[0, 4.35, -1.35], [0, 4.2, -2.1], [0, 4.05, -2.85]], 5);
tube(LB, 0.32, 0.06, 0.7, 1.0, (u) => (u > 0.75 ? BTIP : BEAK2));
// glowing venom ridge along the top of the beak
const ridge = UB.slice(0, 7).map((p, i) => [p[0], p[1] + (0.5 + (0.06 - 0.5) * (i / 8)) * 1.3 - 0.04, p[2]]);
chain(head, ridge, 0.07, 0.05, VEN, 4);
put(head, new T.TorusGeometry(0.42, 0.08, 4, 10), INK2, [0, 4.98, -2.05], [0, 0, 0], ).scale.set(0.75, 1.3, 1); // black war-stripe
put(head, box(0.5, 0.35, 0.65), VEN, [0, 4.5, -1.95], [0.12, 0, 0]); // venom light in the gape
put(head, blob(0.3, 0.2, 0.3, 1), VEN2, [0, 4.55, -1.45]);
// serrated teeth along both cutting edges
[-1, 1].forEach((sd) => {
  for (let i = 1; i < 7; i++) {
    const u = i / 8, p = UB[i], r = 0.5 + (0.06 - 0.5) * u;
    spike(head, [sd * r * 0.5, p[1] - r * 1.05, p[2]], [sd * 0.15, -1, -0.25], 0.32 - u * 0.15, 0.07, FANG, 4);
  }
  for (let i = 1; i < 4; i++) { const p = LB[i]; spike(head, [sd * 0.14, p[1] + 0.22, p[2]], [sd * 0.1, 1, -0.1], 0.22, 0.06, FANG, 4); }
});
const BT = UB[UB.length - 1];
spike(head, [0, BT[1] + 0.05, BT[2] + 0.05], [0, -1, -0.3], 0.45, 0.1, BTIP, 4); // hooked tip
// ---- DART RING: poison darts spinning round it
const DC = [0, 3.4, 0.2];
const darts = joint('Darts', DC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.5 });
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2, R = 2.9;
  const p = [Math.cos(a) * R, DC[1] + (k % 2 ? 0.45 : -0.2), DC[2] + Math.sin(a) * R];
  const t = [-Math.sin(a), 0, Math.cos(a)];
  limb(darts, [p[0] - t[0] * 0.55, p[1], p[2] - t[2] * 0.55], [p[0] + t[0] * 0.4, p[1], p[2] + t[2] * 0.4], 0.05, 0.05, INK3, 4);
  spike(darts, [p[0] + t[0] * 0.4, p[1], p[2] + t[2] * 0.4], t, 0.45, 0.09, VEN, 4);
  [0, 2.1, 4.2].forEach((b) => feather(darts, [p[0] - t[0] * 0.3, p[1], p[2] - t[2] * 0.3], [-t[0], 0, -t[2]], 0.4, 0.1, k % 2 ? BEAK : BIB, [Math.cos(b) * t[2], Math.sin(b), -Math.cos(b) * t[0]]));
}
// ---- VFX
fx('Head', [0, BT[1] - 0.45, BT[2] - 0.1], 'drip', { rate: 6, color: 0x7dff3a, color2: 0x2a9a10, light: 4 });
fx('Head', [0, 4.55, -2.3], 'smoke', { rate: 5, size: [0.25, 1.0], speed: [0.6, 1.2], color: 0x5aff2a, color2: 0x143a0a });
fx('body', [0, 3.2, 0.2], 'aura', { onPart: true, rate: 4, color: 0x5aff2a, color2: 0x0a3a0a });
fx('Darts', [2.9, 3.4, 0.2], 'sparks', { rate: 8, color: 0xd4ff8a, color2: 0x7dff3a, light: 4 });
// ---- ITS OWN TRICKS
act('Beak Hammer', 1.8, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -1.1, c: 'bump', t0: 0.55, t1: 1.15 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'bump', t0: 0.55, t1: 1.2 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 12, t0: 1.1, t1: 1.8 },
]);
act('War Cry', 2.2, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.1, c: 'wave', f: 10, t0: 0.4, t1: 1.9 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.9, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.9, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0, t1: 2.1 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0, t1: 2.1 },
]);
act('Wing Blades', 1.8, [
  { p: 'WingN', k: 'rot', ax: [0, 1, 0], a: 1.0, c: 'bump', t0: 0, t1: 0.8 },
  { p: 'WingP', k: 'rot', ax: [0, 1, 0], a: -1.0, c: 'bump', t0: 0.7, t1: 1.5 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 1.1, t0: 0, t1: 1.6 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0.3, t1: 1.3 },
]);
act('Dart Storm', 2.2, [
  { p: 'Darts', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Darts', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.3, t1: 1.9 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'hold', t0: 0.2, t1: 2.0 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'hold', t0: 0.2, t1: 2.0 },
]);
// ==== MODEL END
