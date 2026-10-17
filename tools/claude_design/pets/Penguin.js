// META {"name":"Penguin","rarity":"Common","egg":"Frozen","anim":"Penguin","accent":"#7ff0ff","bg":"#16202c","cam":[0,3.2,11],"look":[0,2.3,0]}
// ==== MODEL START
// PENGUIN: a tall, round navy-blue penguin chick with a big cream belly + heart-shaped face, big shiny eyes, a
// little orange beak, rosy cheeks, a knitted ice-blue scarf with striped tassel ends, a fluffy head tuft with a
// little glowing ice crystal in it, flapping flippers and big orange feet. Upright + tall where the seal is round.
const NAV = S(0x2b3f7e), NAV2 = S(0x1f2e60), CRM = S(0xf3efe2), CRM2 = S(0xe2dccb), ORA = S(0xff9a2a), ORA2 = S(0xe8781a);
const SCF = S(0x6fc8f0), SCF2 = S(0x4aa2d8), ICE = G(0x7ff0ff);
// BODY: a tall egg, the belly patch on the front
const BC = [0, 2.0, 0.1], BR = [1.2, 1.7, 1.12];
put(root, blob(BR[0], BR[1], BR[2], 2), NAV, BC);
put(root, blob(0.95, 1.25, 0.55, 2), CRM, [0, 1.7, -0.62]);
// SCARF: a knitted band + two hanging ends with stripes
const sb = new T.TorusGeometry(0.98, 0.17, 6, 20);
sb.rotateX(Math.PI / 2);
put(root, sb, SCF, [0, 2.72, 0.06]);
[[-0.35, 0], [-0.12, 0.08]].forEach(([x, i], k) => {
  const e = put(root, box(0.32, 0.8, 0.12), k ? SCF2 : SCF, [0.4 + x * 0.6, 2.25, -1.24 + k * 0.05], [0.25, 0, 0.12 + k * 0.15]);
  put(root, box(0.34, 0.08, 0.14), CRM2, [0.4 + x * 0.6 + 0.04, 2.1, -1.27 + k * 0.05], [0.25, 0, 0.12 + k * 0.15]);
});
// HEAD bits (the top of the egg nods)
const head = joint('Head', [0, 2.9, 0.0], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.6 });
// heart-shaped face patch: two cream lobes over the eyes
[-1, 1].forEach((sd) => {
  const m = put(head, blob(0.48, 0.46, 0.2, 2), CRM, [sd * 0.36, 3.12, -0.76]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), V(sd * 0.3, 0.1, -1).normalize());
  eye(head, [sd * 0.38, 3.16, -0.95], [sd * 0.3, 0.05, -1], 0.27, 0x1a2040);
  const ck = put(head, flat(0.15, 0.05, 0.11, 1), P(0xff9fb0), [sd * 0.68, 2.84, -0.82]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.6, 0, -1).normalize());
});
spike(head, [0, 2.86, -0.92], [0, -0.3, -1], 0.45, 0.19, ORA, 5); // beak
put(head, blob(0.18, 0.1, 0.14, 1), ORA2, [0, 2.8, -0.95]);
// fluffy head tuft + the glowing ice crystal in it
[[0, 3.78, 0.0, 0.22], [0.18, 3.72, 0.1, 0.16], [-0.17, 3.73, 0.08, 0.16], [0.05, 3.95, -0.02, 0.13]].forEach(([x, y, z, r]) => put(head, ball(r, 1), NAV2, [x, y, z]));
spike(head, [0.05, 3.85, 0.0], [0.1, 1, 0.1], 0.55, 0.12, ICE, 5);
spike(head, [0.1, 3.8, 0.02], [0.8, 0.9, 0.2], 0.35, 0.08, ICE, 5);
spike(head, [0.0, 3.8, 0.02], [-0.8, 0.9, 0.2], 0.32, 0.07, ICE, 5);
// FLIPPERS (flap)
[-1, 1].forEach((sd) => {
  const W = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 1.08, 2.45, 0.1], { type: 'wing', sd });
  const m = put(W, blob(0.2, 0.85, 0.45, 1), NAV2, [sd * 1.3, 1.85, 0.1]);
  m.rotation.z = sd * 0.35;
});
// FEET (big orange paddles)
[-1, 1].forEach((sd) => {
  const L = joint('LegF' + (sd < 0 ? 'N' : 'P'), [sd * 0.5, 0.45, -0.1], { type: 'leg', phase: sd });
  limb(L, [sd * 0.5, 0.5, -0.1], [sd * 0.52, 0.2, -0.3], 0.18, 0.16, ORA2, 5);
  put(L, blob(0.38, 0.13, 0.48, 1), ORA, [sd * 0.55, 0.13, -0.6], [0, sd * 0.25, 0]);
  [-1, 0, 1].forEach((c) => put(L, ball(0.11, 1), ORA2, [sd * 0.55 + c * 0.22, 0.12, -1.02 + Math.abs(c) * 0.08]));
});
// TAIL (a little wedge that wiggles)
const tail = joint('Tail', [0, 0.8, 0.72], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 3 });
spike(tail, [0, 0.8, 0.72], [0, -0.35, 1], 0.6, 0.3, NAV2, 5);
// ---- ITS OWN TRICKS
act('Belly Slide', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -1.35, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.2, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0.1, t1: 2.1 },
]);
act('Flipper Flap', 1.4, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'wave', f: 5, t0: 0, t1: 1.4 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'wave', f: 5, t0: 0, t1: 1.4 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0.2, t1: 1.2 },
]);
act('Waddle Twirl', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 3, t0: 0, t1: 1.6 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'wave', f: 3, t0: 0, t1: 1.6 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'wave', f: 3, t0: 0, t1: 1.6 },
]);
act('Brrr Shiver', 1.2, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 12, t0: 0, t1: 1.2 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.25, c: 'hold', t0: 0, t1: 1.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'hold', t0: 0, t1: 1.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 1.2 },
]);
// ==== MODEL END
