// META {"name":"Ice Seal","rarity":"Legendary","egg":"Abyss","anim":"Penguin","accent":"#3ff0ff","bg":"#050c1e","cam":[0,3.8,17],"look":[0,2.3,0]}
// ==== MODEL START
// ICE SEAL (LEGENDARY): a great ABYSSAL LEOPARD SEAL risen from the frozen deep, chest raised and head high. A
// sleek deep-navy hide with rows of glowing bioluminescent spots, a frost-plated spine of ice armour cracked with
// cyan light, a silver band crown of glowing icicles, big glaring abyss orb eyes, a long reptilian jaw open on
// fangs and a glowing throat, glowing whiskers, ice-tipped flippers and wide tail flukes. Its extra feature: a
// tilted ring of ICE SHARDS that slowly swirls round its body like a frozen whirlpool.
const HIDE = S(0x1d2f66), HIDE2 = S(0x121d44), HIDE3 = S(0x2c4486), BELLY = S(0x3a8aa0), BELLY2 = S(0x2c6e86);
const ICE = S(0x7ae2ff), ICE2 = S(0x3ab0e0), SIL = S(0xc6d6e6), SIL2 = S(0x8ea4bc), FANG = P(0xeef8ff), DARK = P(0x040812);
const GL = G(0x3ff0ff), GL2 = G(0xb8fbff), GV = G(0x6a8cff);
const crystal = (parent, at, dir, len, r, mat) => {
  const g = new T.OctahedronGeometry(1, 0);
  g.scale(r, len / 2, r);
  const m = new T.Mesh(g, mat);
  const d = V(...dir).normalize();
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d);
  const q = loc(parent, at);
  m.position.set(q[0], q[1], q[2]).add(d.clone().multiplyScalar(len * 0.42));
  parent.add(m);
  return m;
};
// ---- BODY: a long sleek seal, chest raised
const BC = [0, 1.55, 0.6], BR = [1.45, 1.35, 2.35];
put(root, blob(BR[0], BR[1], BR[2], 2), HIDE, BC, [0.18, 0, 0]);
const CC = [0, 2.45, -1.1], CR = [1.25, 1.45, 1.1];
put(root, blob(CR[0], CR[1], CR[2], 2), HIDE, CC, [0.3, 0, 0]);
put(root, blob(1.0, 1.25, 0.55, 2), BELLY, [0, 2.25, -1.75], [0.35, 0, 0]); // pale chest
put(root, blob(1.15, 0.5, 2.0, 1), BELLY2, [0, 0.5, 0.55]); // belly on the ground
put(root, blob(1.0, 0.95, 1.35, 1), HIDE, [0, 1.05, 2.55]); // tapering rear
// bioluminescent spots in rows along the flanks + back
[-1, 1].forEach((sd) => {
  for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) {
    const t = k / 5, y = 1.4 + r * 0.45 + Math.sin(t * Math.PI) * 0.2 - t * 0.35, z = -0.6 + t * 3.0;
    const xr = Math.sqrt(Math.max(0.05, 1 - ((y - BC[1]) / (BR[1] + 0.15)) ** 2 - ((z - BC[2]) / (BR[2] + 0.1)) ** 2)) * BR[0];
    put(root, ball(0.13 - r * 0.02 + (k % 2) * 0.03, 0), (k + r) % 3 ? GL : GV, [sd * (xr + 0.02), y, z]);
  }
});
// FROST-PLATED SPINE: ice plates with glowing cracks + short icicle spikes
[[-1.2, 3.55, 0.85], [-0.4, 3.05, 0.95], [0.45, 2.85, 0.9], [1.3, 2.65, 0.8], [2.1, 2.3, 0.65], [2.8, 1.9, 0.5]].forEach(([z, y, s], i) => {
  put(root, blob(0.62 * s, 0.22 * s, 0.55 * s, 0), i % 2 ? ICE2 : ICE, [0, y, z], [0.25 - i * 0.08, 0, 0]);
  put(root, box(0.08, 0.06, 0.6 * s), GL, [0, y + 0.18 * s, z], [0.25 - i * 0.08, 0, 0]);
  crystal(root, [0, y + 0.1, z], [0, 1, 0.5], 0.75 * s, 0.13, i % 2 ? GL : ICE);
  [-1, 1].forEach((sd) => crystal(root, [sd * 0.45 * s, y - 0.05, z], [sd * 0.8, 1, 0.4], 0.5 * s, 0.1, ICE2));
});
// ice pauldrons with silver trim over the flipper roots
[-1, 1].forEach((sd) => {
  put(root, blob(0.75, 0.5, 0.8, 0), ICE2, [sd * 1.15, 2.55, -1.2], [0, 0, -sd * 0.55]);
  put(root, blob(0.8, 0.14, 0.85, 1), SIL2, [sd * 1.35, 2.25, -1.2], [0, 0, -sd * 0.75]);
  for (let k = 0; k < 3; k++) crystal(root, [sd * (1.3 + k * 0.1), 2.75 - k * 0.15, -1.55 + k * 0.35], [sd * 0.8, 1, 0.1], 0.8 - k * 0.15, 0.13, k % 2 ? ICE : GL);
});
// a glowing abyss sigil on the chest: a silver ring with a glowing eye-gem and rays
put(root, new T.TorusGeometry(0.42, 0.07, 4, 14), SIL, [0, 2.15, -2.28], [0.35, 0, 0]);
put(root, blob(0.3, 0.2, 0.1, 1), GL2, [0, 2.15, -2.32], [0.35, 0, 0]);
for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + Math.PI / 6; put(root, box(0.06, 0.24, 0.05), GL, [Math.cos(a) * 0.62, 2.15 + Math.sin(a) * 0.58, -2.22 - Math.sin(a) * 0.2], [0.35, 0, a - Math.PI / 2]); }
// silver collar with a glowing abyss gem
const col = new T.TorusGeometry(0.95, 0.09, 4, 18); col.rotateX(Math.PI / 2 - 0.6);
put(root, col, SIL, [0, 3.25, -1.35]);
put(root, new T.OctahedronGeometry(0.22, 0), GL, [0, 2.98, -2.18]);
for (let k = -2; k <= 2; k++) if (k) crystal(root, [k * 0.38, 3.05 - Math.abs(k) * 0.05, -2.05 + Math.abs(k) * 0.12], [k * 0.1, -1, -0.2], 0.4, 0.07, ICE); // icicles hanging off the collar
// ---- FRONT FLIPPERS (paddle): big, ice-tipped
[-1, 1].forEach((sd) => {
  const L = joint('LegF' + (sd < 0 ? 'N' : 'P'), [sd * 1.15, 1.6, -1.2], { type: 'leg', phase: sd });
  put(L, blob(0.5, 0.65, 0.5, 1), HIDE, [sd * 1.2, 1.4, -1.25]);
  limb(L, [sd * 1.22, 1.3, -1.3], [sd * 1.5, 0.35, -1.7], 0.42, 0.3, HIDE, 7);
  const f = put(L, blob(0.55, 0.16, 1.05, 1), HIDE2, [sd * 1.6, 0.24, -2.0], [0.12, -sd * 0.35, -sd * 0.2]);
  [-1, 0, 1].forEach((c) => crystal(L, [sd * 1.75 + c * 0.2 + sd * 0.15, 0.2, -2.85 + Math.abs(c) * 0.12], [c * 0.2 + sd * 0.15, -0.15, -1], 0.42, 0.08, GL2));
  put(L, new T.TorusGeometry(0.42, 0.06, 4, 10), SIL, [sd * 1.3, 0.95, -1.45], [Math.PI / 2 - 0.4, 0, -sd * 0.4]);
});
// ---- TAIL FLUKES (swish)
const tail = joint('Tail', [0, 0.85, 3.45], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 2.4 });
limb(tail, [0, 0.9, 3.4], [0, 0.55, 4.1], 0.55, 0.35, HIDE, 7);
[-1, 1].forEach((sd) => {
  put(tail, blob(0.85, 0.15, 0.5, 1), HIDE2, [sd * 0.62, 0.35, 4.45], [0, -sd * 0.55, 0]);
  crystal(tail, [sd * 1.25, 0.35, 4.7], [sd, 0, 0.6], 0.6, 0.1, GL);
  [0, 1].forEach((k) => put(tail, ball(0.08, 0), GL, [sd * (0.45 + k * 0.4), 0.48, 4.3 + k * 0.15]));
});
// ---- HEAD: long leopard-seal skull, open fanged jaw, glaring orb eyes, icicle crown
const head = joint('Head', [0, 3.3, -1.55], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.2 });
const HC = [0, 3.95, -2.1];
put(head, blob(1.0, 0.85, 1.0, 2), HIDE, HC);
put(head, blob(0.6, 0.42, 0.95, 1), HIDE3, [0, 3.72, -3.05], [-0.1, 0, 0]); // long snout
put(head, blob(0.2, 0.13, 0.12, 1), DARK, [0, 3.88, -3.95]); // nose
put(head, blob(0.5, 0.2, 0.85, 1), BELLY2, [0, 3.08, -2.95], [-0.25, 0, 0]); // dropped jaw
put(head, box(0.62, 0.08, 1.0), GL, [0, 3.32, -3.0], [-0.12, 0, 0]); // abyss light in the mouth
put(head, blob(0.4, 0.28, 0.32, 1), GL2, [0, 3.38, -2.45]); // glowing throat
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) {
    spike(head, [sd * (0.42 - k * 0.07), 3.42, -2.65 - k * 0.3], [0, -1, -0.05], k === 1 ? 0.38 : 0.22, k === 1 ? 0.075 : 0.05, FANG, 4);
    spike(head, [sd * (0.36 - k * 0.07), 3.12 - k * 0.07, -2.7 - k * 0.28], [0, 1, 0.1], 0.2, 0.05, FANG, 4);
  }
  styledEye('orb', head, [sd * 0.58, 4.15, -2.85], [sd * 0.75, 0.1, -1], 0.32, 0x3ff0ff, HIDE2);
  // glowing whiskers
  [0.0, -0.12].forEach((dy) => limb(head, [sd * 0.5, 3.72 + dy, -3.45], [sd * 1.3, 3.8 + dy * 2.4, -3.25], 0.025, 0.015, GL, 3));
  // ear holes
  put(head, ball(0.08, 0), DARK, [sd * 0.92, 4.05, -1.8]);
});
// ICICLE CROWN: a silver band, glowing icicle spires, tallest in front
const cr = new T.TorusGeometry(0.85, 0.08, 4, 18); cr.rotateX(Math.PI / 2 - 0.25);
put(head, cr, SIL, [0, 4.6, -2.0]);
for (let k = -3; k <= 3; k++) {
  const a = k * 0.42;
  const b = [Math.sin(a) * 0.85, 4.62 + Math.cos(a) * 0.15, -2.0 - Math.cos(a) * 0.8];
  crystal(head, b, [Math.sin(a) * 0.3, 1, -0.15], k === 0 ? 1.15 : 0.85 - Math.abs(k) * 0.1, k === 0 ? 0.17 : 0.12, k % 2 ? ICE : GL);
}
put(head, new T.OctahedronGeometry(0.16, 0), GL2, [0, 4.55, -2.9]);
// ---- THE ICE RING (swirls round the body)
const RC = [0, 2.2, 0.4];
const ring = joint('IceRing', RC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.9 });
for (let k = 0; k < 12; k++) {
  const a = (k / 12) * Math.PI * 2;
  const p = [RC[0] + Math.cos(a) * 3.1, RC[1] + Math.sin(a) * 0.7, RC[2] + Math.sin(a) * 3.0];
  crystal(ring, p, [Math.cos(a + 1.3) * 0.6, 1, Math.sin(a + 1.3) * 0.6], 1.15 - (k % 3) * 0.2, 0.24, k % 2 ? ICE : GL);
}
// ---- VFX
fx('body', [0, 2.0, 0.3], 'bubbles', { onPart: true, rate: 6, color: 0x9ff8ff, color2: 0x3ff0ff });
fx('IceRing', [RC[0] + 3.0, RC[1], RC[2]], 'glitter', { onPart: true, rate: 8, color: 0x3ff0ff, color2: 0xffffff, light: 4 });
// ---- ITS OWN TRICKS
act('Abyss Roar', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 9, t0: 0.5, t1: 2.0 },
  { p: 'LegFN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'LegFP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'IceRing', k: 'rot', ax: [0, 1, 0], a: Math.PI * 3, c: 'ramp', t0: 0, t1: 2.4 },
]);
act('Belly Torpedo', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'lift', a: -0.3, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 3, t0: 0.2, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 4, t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.2 },
]);
act('Deep Snap', 1.4, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0.55, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'bump', t0: 0.5, t1: 1.1 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0.5, t1: 1.1 },
]);
act('Flipper Slam', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFN', k: 'rot', ax: [0, 0, 1], a: -0.8, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFP', k: 'rot', ax: [0, 0, 1], a: 0.8, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 11, t0: 0.9, t1: 1.6 },
  { p: 'IceRing', k: 'lift', a: 0.8, c: 'bump', t0: 0.85, t1: 1.8 },
]);
// ==== MODEL END
