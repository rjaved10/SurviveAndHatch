// META {"name":"Toucan","rarity":"Mythic","egg":"Jungle","anim":"Bird","accent":"#7dff3a","bg":"#0a140a","cam":[8.5,6,-12.5],"look":[0,3.4,0]}
// ==== MODEL START
// TOUCAN v3 (Mythic, menacing) - BLOCK BUILT (BLOCK_GUIDE.md). The WAR-TOUCAN: a hulking black jungle raptor standing
// tall on bone-armoured legs, a stepped torso shingled with ragged black feather slabs, a toxic-yellow war-bib with
// black war-paint stripes and glowing green rune slashes, bone shoulder guards with spikes, wings half-raised like
// blades (black feather slabs edged in venom glow, bone wrist blades). Its gigantic stepped beak is a war-axe: orange
// blocks with a black war-stripe and a black hooked tip, a glowing venom ridge, serrated fangs, cracked open on a
// glowing poison-green throat. A carved bone war-mask with narrow venom slit eyes + rune slashes, mask horns, a tall
// crest of jagged blade feathers with glowing tips, a fan of black blade tail feathers, and a ring of poison darts
// spinning round it.
const INK = S(0x161a14), INK2 = S(0x0d100c), INK3 = S(0x262c22), BEAK = S(0xe8661a), BEAK2 = S(0xb8400f);
const BTIP = S(0x1a1210), BIB = S(0xe8d81a), BIB2 = S(0xa89a10), BONE = S(0xd8cfb4), BONE2 = S(0xa89c80);
const FANG = S(0xf0e8d0), CLAW = S(0x14100c), DARK = P(0x050704);
const VEN = G(0x7dff3a), VEN2 = G(0xd4ff8a);
// ---- BODY: a stepped upright torso, a war-bib, shingled back feathers, bone shoulder guards
put(root, box(1.9, 1.4, 1.9), INK, [0, 2.85, 0.3]);
put(root, box(2.0, 1.3, 1.7), INK, [0, 4.0, 0.05]);
put(root, box(1.4, 1.15, 0.1), BIB, [0, 3.9, -0.84]);
put(root, box(1.1, 0.8, 0.1), BIB2, [0, 2.85, -0.69]);
[4.25, 3.9, 3.55].forEach((y, i) => put(root, box(1.2 - i * 0.15, 0.08, 0.06), INK2, [0, y, -0.91]));
[-1, 1].forEach((sd) => {
  put(root, box(0.05, 0.3, 0.05), VEN, [sd * 0.3, 4.08, -0.92], [0, 0, sd * 0.5]);
  put(root, box(0.05, 0.3, 0.05), VEN, [sd * 0.3, 3.72, -0.92], [0, 0, -sd * 0.5]);
});
[[4.4, 0.97], [3.95, 0.97], [3.3, 1.32], [2.85, 1.32]].forEach(([y, z], r) => {
  [-1, 0, 1].forEach((k) => put(root, box(0.62, 0.55, 0.1), (k + r) % 2 ? INK3 : INK2, [k * 0.58 + (r % 2 ? 0.15 : 0), y, z], [-0.25, 0, 0]));
});
[-1, 1].forEach((sd) => {
  put(root, box(0.6, 0.45, 0.85), BONE2, [sd * 1.05, 4.6, -0.1], [0, 0, -sd * 0.4]);
  put(root, box(0.16, 0.6, 0.16), BONE, [sd * 1.3, 5.0, -0.25], [0, 0, -sd * 0.6]);
  put(root, box(0.13, 0.45, 0.13), BONE, [sd * 1.4, 4.75, 0.2], [0.3, 0, -sd * 1.0]);
  put(root, box(0.05, 0.05, 0.6), VEN, [sd * 1.2, 4.72, -0.1], [0, 0, -sd * 0.4]);
});
// ---- LEGS: bone-armoured shins with black bands, a spur, hooked black talons
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.55, 2.3, 0.3], { type: 'leg', phase: sd });
  put(L, box(0.6, 0.7, 0.65), INK3, [sd * 0.55, 1.95, 0.3]);
  put(L, box(0.3, 1.45, 0.3), BONE2, [sd * 0.58, 0.95, 0.15]);
  [1.3, 1.0, 0.7].forEach((y) => put(L, box(0.36, 0.08, 0.36), INK2, [sd * 0.58, y, 0.15]));
  put(L, slope(0.1, 0.12, 0.35), BONE, [sd * 0.58, 1.15, 0.45], [0, Math.PI, 0]); // spur
  put(L, box(0.42, 0.22, 0.42), BONE2, [sd * 0.58, 0.15, 0.1]);
  [-0.4, 0, 0.4].forEach((a) => {
    put(L, box(0.13, 0.13, 0.5), CLAW, [sd * 0.58 + Math.sin(a) * 0.35, 0.1, 0.1 - Math.cos(a) * 0.35], [0, -a, 0]);
    put(L, slope(0.12, 0.12, 0.25), CLAW, [sd * 0.58 + Math.sin(a) * 0.68, 0.06, 0.1 - Math.cos(a) * 0.68], [0, -a, 0]);
  });
  put(L, box(0.12, 0.12, 0.4), CLAW, [sd * 0.58, 0.08, 0.45]);
});
// ---- TAIL: a fan of long black blade feathers with glowing green edges
const tail = joint('Tail', [0, 2.3, 1.2], { type: 'move', axis: [0, 1, 0], amp: 0.15, speed: 1.8 });
for (let k = -2; k <= 2; k++) {
  const ky = k * 0.22, len = 2.3 - Math.abs(k) * 0.25, t = 0.5;
  const d = [Math.sin(ky) * Math.cos(t), -Math.sin(t), Math.cos(ky) * Math.cos(t)];
  const b = [k * 0.12, 2.4, 1.15];
  put(tail, box(0.34, 0.08, len), k % 2 ? INK3 : INK, [b[0] + d[0] * len / 2, b[1] + d[1] * len / 2, b[2] + d[2] * len / 2], [t, ky, 0]);
  put(tail, box(0.06, 0.05, len * 0.85), VEN, [b[0] + d[0] * len / 2, b[1] + d[1] * len / 2 + 0.07, b[2] + d[2] * len / 2], [t, ky, 0]);
}
// ---- WINGS: half-raised like blades, black feather slabs edged with venom glow, bone wrist blades
[-1, 1].forEach((sd) => {
  const S0 = [sd * 0.95, 4.0, 0.15];
  const W = joint(sd < 0 ? 'WingN' : 'WingP', S0, { type: 'wing', sd });
  put(W, box(1.0, 0.45, 0.6), INK, [sd * 1.35, 4.3, 0.3], [0, 0, sd * 0.5]);
  put(W, box(0.95, 0.38, 0.5), INK, [sd * 2.05, 4.95, 0.5], [0, 0, sd * 0.9]);
  put(W, box(0.18, 0.75, 0.18), BONE, [sd * 2.42, 5.6, 0.45], [0, 0, -sd * 0.3]);
  put(W, box(0.14, 0.45, 0.14), BONE, [sd * 1.75, 4.75, 0.2], [-0.5, 0, -sd * 0.5]);
  for (let k = 0; k < 6; k++) {
    const u = 0.15 + k * 0.17, a = 0.55 + k * 0.12, len = 2.4 - k * 0.15;
    const b = [sd * (1.0 + u * 1.45), 4.1 + u * 1.3, 0.45];
    const d = [0, -Math.sin(a), Math.cos(a)];
    const c = [b[0], b[1] + d[1] * len / 2, b[2] + d[2] * len / 2];
    put(W, box(0.09, 0.4, len), k % 2 ? INK3 : INK2, c, [a, 0, 0]);
    put(W, box(0.11, 0.06, len * 0.9), VEN, [c[0], c[1] - Math.cos(a) * 0.2, c[2] - Math.sin(a) * 0.2], [a, 0, 0]);
  }
});
// ---- HEAD: neck, skull, bone war-mask, venom slit eyes, a jagged blade crest, and THE WAR-AXE BEAK
const head = joint('Head', [0, 4.5, -0.45], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.4 });
put(head, box(1.1, 0.8, 1.0), INK, [0, 4.75, -0.35]);
put(head, box(1.4, 1.3, 1.4), INK, [0, 5.2, -0.7]);
put(head, box(1.2, 0.12, 1.2), INK3, [0, 5.88, -0.65]);
put(head, box(1.5, 0.55, 0.25), BONE, [0, 5.25, -1.45]); // the bone war-mask
put(head, box(1.56, 0.16, 0.36), BONE2, [0, 5.56, -1.45]);
[-1, 1].forEach((sd) => {
  put(head, box(0.44, 0.2, 0.05), DARK, [sd * 0.4, 5.27, -1.6], [0, 0, sd * 0.3]);
  put(head, box(0.36, 0.08, 0.05), VEN, [sd * 0.4, 5.26, -1.63], [0, 0, sd * 0.3]);
  put(head, box(0.12, 0.05, 0.04), VEN2, [sd * 0.38, 5.25, -1.66], [0, 0, sd * 0.3]);
  put(head, box(0.05, 0.32, 0.05), VEN, [sd * 0.66, 5.2, -1.6], [0, 0, sd * 0.4]); // rune slash
  put(head, box(0.14, 0.55, 0.14), BONE, [sd * 0.82, 5.65, -1.3], [0.4, 0, -sd * 0.8]); // mask horns
});
// crest: tall jagged blade feathers, black + orange, glowing green tips
for (let k = 0; k < 5; k++) {
  const len = 1.3 - k * 0.12, a = 0.3 + k * 0.22;
  const b = [0, 5.85, -0.95 + k * 0.25];
  const c = [0, b[1] + Math.cos(a) * len / 2, b[2] + Math.sin(a) * len / 2];
  put(head, box(0.12, len, 0.3), k % 2 ? BEAK2 : INK3, c, [a, 0, 0]);
  put(head, box(0.14, 0.18, 0.18), VEN, [0, b[1] + Math.cos(a) * len, b[2] + Math.sin(a) * len], [a, 0, 0]);
}
// THE BEAK: stepped orange blocks tapering forward + down to a black hooked tip
[[0.78, 1.0, 0.7, 4.95, -1.75, BEAK2], [0.7, 0.9, 0.7, 4.9, -2.4, BEAK], [0.6, 0.76, 0.7, 4.76, -3.05, BEAK], [0.5, 0.56, 0.55, 4.58, -3.6, BTIP]].forEach(([w, h, d, y, z, m]) => {
  put(head, box(w, h, d), m, [0, y, z]);
  put(head, box(0.14, 0.06, d * 0.9), VEN, [0, y + h / 2 + 0.02, z]); // venom ridge
});
put(head, box(0.36, 0.5, 0.3), BTIP, [0, 4.15, -3.82]); // hooked tip
put(head, box(0.74, 0.96, 0.12), INK2, [0, 4.9, -2.07]); // black war-stripe
// lower beak, gaping, a glowing poison throat
put(head, box(0.62, 0.36, 0.7), BEAK2, [0, 3.95, -1.75]);
put(head, box(0.52, 0.3, 0.7), BEAK2, [0, 3.86, -2.4], [-0.12, 0, 0]);
put(head, box(0.4, 0.25, 0.5), BTIP, [0, 3.76, -2.95], [-0.12, 0, 0]);
put(head, box(0.5, 0.36, 0.7), VEN, [0, 4.27, -1.85]);
put(head, box(0.3, 0.2, 0.3), VEN2, [0, 4.27, -1.5]);
// serrated fangs along both cutting edges
[-1, 1].forEach((sd) => {
  [-2.0, -2.35, -2.7, -3.05, -3.35].forEach((z, i) => put(head, box(0.08, 0.24 - i * 0.02, 0.08), FANG, [sd * (0.24 - i * 0.02), 4.38 + i * 0.05 * (i > 2 ? 1 : 0), z]));
  [-2.1, -2.45, -2.8].forEach((z, i) => put(head, box(0.07, 0.18, 0.07), FANG, [sd * 0.18, 4.1 - i * 0.05, z]));
});
// ---- DART RING: poison darts spinning round it
const DC = [0, 3.4, 0.2];
const darts = joint('Darts', DC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.5 });
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2, R = 2.9;
  const p = [Math.cos(a) * R, DC[1] + (k % 2 ? 0.45 : -0.2), DC[2] + Math.sin(a) * R];
  const t = [-Math.sin(a), 0, Math.cos(a)];
  put(darts, box(0.1, 0.1, 0.9), INK3, p, [0, -a, 0]);
  put(darts, slope(0.16, 0.16, 0.4), VEN, [p[0] + t[0] * 0.62, p[1], p[2] + t[2] * 0.62], [0, -a + Math.PI, 0]);
  put(darts, box(0.04, 0.3, 0.25), k % 2 ? BEAK : BIB, [p[0] - t[0] * 0.35, p[1], p[2] - t[2] * 0.35], [0, -a, 0]);
  put(darts, box(0.3, 0.04, 0.25), k % 2 ? BEAK : BIB, [p[0] - t[0] * 0.35, p[1], p[2] - t[2] * 0.35], [0, -a, 0]);
}
// ---- VFX
fx('Head', [0, 3.85, -3.85], 'drip', { rate: 6, color: 0x7dff3a, color2: 0x2a9a10, light: 4 });
fx('Head', [0, 4.25, -2.3], 'smoke', { rate: 5, size: [0.25, 1.0], speed: [0.6, 1.2], color: 0x5aff2a, color2: 0x143a0a });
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
