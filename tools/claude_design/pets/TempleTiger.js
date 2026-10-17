// META {"name":"Temple Tiger","rarity":"Mythic","egg":"Jungle","anim":"Cat","accent":"#3dff9a","bg":"#1a1a12","cam":[0,3.4,15],"look":[0,2.8,0]}
// ==== MODEL START
// TEMPLE TIGER: a chunky orange tiger cub with a big round head, jade-green eyes, a cream muzzle and fluffy cheek
// tufts, wearing a golden temple crown set with glowing jade + amber gems and a gold forehead shield. MYTHIC:
// leather + gold temple armour (pauldrons, chest plate, wrist cuffs) cut with glowing jade runes, a tail ending in
// a jade spirit flame, and a golden sun-wheel of glowing glyph tablets turning slowly behind its head.
const ORG = S(0xf07a1e), ORG2 = S(0xd8641a), CRM = S(0xf6ead6), CRM2 = S(0xe2d2b8), INK = S(0x33201a);
const GOLD = S(0xffc63d), GOLD2 = S(0xd8962a), LTH = S(0x8a3326), LTH2 = S(0x5e2219), JADE = S(0x23b46a);
const JG = G(0x3dff9a), AMB = G(0xffa53a), CLAW = S(0xf2e6c8);
// BODY: chunky, cream belly + chest
const BC = [0, 1.85, 0.25], BR = [1.05, 0.95, 1.55];
put(root, blob(BR[0], BR[1], BR[2], 2), ORG, BC);
put(root, blob(0.75, 0.5, 1.3, 1), CRM, [0, 1.3, 0.2]);
put(root, blob(0.78, 0.82, 0.55, 1), CRM, [0, 1.95, -1.05]);
// stripes: dark bands arching over the back, each with a little zig
const bandAt = (z, w) => {
  const k = Math.sqrt(Math.max(1 - ((z - BC[2]) / BR[2]) ** 2, 0));
  const pts = [];
  for (let i = 0; i <= 6; i++) {
    const th = -1.15 + i * (2.3 / 6);
    pts.push([Math.sin(th) * BR[0] * k * 1.01, BC[1] + Math.cos(th) * BR[1] * k * 1.01, z + (i % 2 ? w : -w)]);
  }
  return pts;
};
[-0.35, 0.15, 0.65, 1.15].forEach((z, i) => chain(root, bandAt(z, 0.1), 0.08, 0.08, INK, 4));
// ARMOUR: a leather chest plate with a gold medallion (glowing jade heart), pauldrons with jade runes
put(root, blob(0.62, 0.66, 0.24, 1), LTH, [0, 1.95, -1.52], [0.15, 0, 0]);
const med = put(root, new T.CylinderGeometry(0.3, 0.3, 0.12, 10), GOLD, [0, 2.05, -1.74]);
med.rotation.x = Math.PI / 2 + 0.15;
const mr = put(root, new T.TorusGeometry(0.3, 0.05, 4, 12), GOLD2, [0, 2.05, -1.8]);
mr.rotation.x = 0.15;
put(root, blob(0.15, 0.15, 0.07, 1), JG, [0, 2.05, -1.83], [0.15, 0, 0]);
[-1, 1].forEach((sd) => {
  const pc = [sd * 0.98, 2.4, -0.95];
  put(root, blob(0.55, 0.42, 0.62, 1), LTH, pc, [0, 0, -sd * 0.5]);
  put(root, blob(0.6, 0.13, 0.66, 1), GOLD, [sd * 1.08, 2.17, -0.95], [0, 0, -sd * 0.5]);
  // a glowing jade rune: a ring + a cross on the plate's outer face
  const n = V(sd * 0.85, 0.5, 0).normalize();
  const rc = [pc[0] + n.x * 0.45, pc[1] + n.y * 0.42, pc[2]];
  const rr = put(root, new T.TorusGeometry(0.17, 0.035, 4, 10), JG, rc);
  rr.quaternion.setFromUnitVectors(V(0, 0, 1), n);
  limb(root, [rc[0] - n.y * 0.14, rc[1] + n.x * 0.14, rc[2]], [rc[0] + n.y * 0.14, rc[1] - n.x * 0.14, rc[2]], 0.03, 0.03, JG, 4);
  limb(root, [rc[0], rc[1], rc[2] - 0.14], [rc[0], rc[1], rc[2] + 0.14], 0.03, 0.03, JG, 4);
  spike(root, [sd * 1.25, 2.6, -0.95], [sd * 0.6, 1, 0], 0.4, 0.13, GOLD2, 5);
});
// HEAD (nods): big round head, cream muzzle, cheek tufts, jade eyes, ears, stripes, crown
const head = joint('Head', [0, 2.45, -1.2], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.4 });
const HC = [0, 3.2, -1.6];
put(head, blob(1.2, 1.05, 1.05, 2), ORG, HC);
put(head, blob(0.78, 0.52, 0.55, 1), CRM, [0, 2.78, -2.35]);
put(head, blob(0.5, 0.36, 0.4, 1), CRM, [0, 2.92, -2.6]);
put(head, blob(0.2, 0.13, 0.12, 1), P(0xff8a8a), [0, 3.08, -2.98]);
put(head, ball(0.04, 1), P(0xffffff), [0.05, 3.13, -3.08]);
const smile = new T.TorusGeometry(0.12, 0.03, 4, 10, Math.PI);
smile.rotateZ(Math.PI);
[-1, 1].forEach((sd) => put(head, smile, P(0x3a1a14), [sd * 0.11, 2.78, -2.92]));
[-1, 1].forEach((sd) => spike(head, [sd * 0.18, 2.72, -2.86], [0, -1, -0.2], 0.16, 0.06, CLAW, 4)); // tiny fangs
[-1, 1].forEach((sd) => {
  const n = V(sd * 0.45, 0.05, -1).normalize();
  const e = eye(head, [sd * 0.48, 3.35, -2.52], [n.x, n.y, n.z], 0.38, 0x1fbf5a);
  const pu = new T.Mesh(blob(0.16, 0.19, 0.08, 1), P(0x0f2a18));
  pu.position.set(0, -0.02, 0.1);
  e.add(pu);
  // cream brow patch + cheek tufts
  put(head, flat(0.24, 0.05, 0.12, 1), CRM, [sd * 0.5, 3.82, -2.4], [0.7, 0, -sd * 0.25]);
  [[0.05, 0.25], [-0.2, 0.1], [-0.45, -0.05]].forEach(([dy, dz]) => spike(head, [sd * 0.95, 2.95 + dy, -1.85 + dz], [sd * 1, -0.35 + dy, -0.1], 0.55, 0.2, CRM2, 5));
  // whisker stripes on the cheeks
  [0, 1].forEach((k) => put(head, flat(0.28, 0.04, 0.06, 1), INK, [sd * 1.0, 3.3 - k * 0.22, -1.95 + k * 0.1], [0, sd * 0.5, sd * 0.2]));
  const ck = put(head, flat(0.17, 0.05, 0.12, 1), P(0xff8f8f), [sd * 0.78, 2.92, -2.3]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.7, -0.1, -0.7).normalize());
  // ears with jade insides
  const eb = [sd * 0.78, 3.95, -1.45], ed = V(sd * 0.4, 1, 0.1).normalize();
  spike(head, eb, [ed.x, ed.y, ed.z], 0.82, 0.42, ORG, 4);
  spike(head, [eb[0] - sd * 0.02, eb[1] + 0.06, eb[2] - 0.13], [ed.x, ed.y, ed.z], 0.6, 0.27, JADE, 4);
});
// forehead stripes
[[-0.32, 0.25], [0.32, -0.25], [0, 0]].forEach(([x, r], i) => {
  const p = [x, 3.75 - (i === 2 ? 0.08 : 0), -2.42 + Math.abs(x) * 0.25];
  put(head, flat(0.08, 0.04, 0.25, 1), INK, p, [0.9, r, 0]);
});
// the temple crown: a gold band, a forehead shield with a glowing jade glyph, three prongs, gems
const CR = [0, 4.22, -1.6];
put(head, new T.CylinderGeometry(0.55, 0.62, 0.3, 10), GOLD, CR);
const cb = new T.TorusGeometry(0.62, 0.06, 4, 16);
cb.rotateX(Math.PI / 2);
put(head, cb, GOLD2, [CR[0], CR[1] - 0.14, CR[2]]);
put(head, blob(0.42, 0.42, 0.12, 1), GOLD, [0, 3.98, -2.32], [-0.35, 0, 0]);
put(head, blob(0.3, 0.3, 0.06, 1), GOLD2, [0, 3.98, -2.42], [-0.35, 0, 0]);
limb(head, [0, 4.14, -2.5], [0, 3.82, -2.4], 0.035, 0.035, JG, 4);
limb(head, [-0.13, 3.98, -2.46], [0.13, 3.98, -2.46], 0.035, 0.035, JG, 4);
[[-0.42, 0.65, JG], [0, 0.95, AMB], [0.42, 0.65, JG]].forEach(([x, h, gm]) => {
  const b = [x, CR[1] + 0.12, CR[2] - 0.35];
  spike(head, b, [x * 0.5, 1, -0.15], h, 0.16, GOLD, 5);
  put(head, ball(x === 0 ? 0.2 : 0.14, 1), gm, [b[0] + x * 0.1, b[1] + h * 0.55, b[2] - 0.12]);
});
// LEGS: chunky striped legs, big paws with cream claws, gold-trimmed leather cuffs with jade runes (front)
[[-0.85, 'F'], [1.35, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.66;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 1.55, z], { type: 'leg', phase: sd });
    if (fb === 'B') put(L, blob(0.45, 0.6, 0.6, 1), ORG, [x, 1.6, z]);
    limb(L, [x, 1.7, z], [x, 0.35, z], 0.34, 0.3, ORG, 7);
    put(L, blob(0.38, 0.24, 0.46, 1), ORG2, [x, 0.22, z - 0.12]);
    [-1, 0, 1].forEach((k) => spike(L, [x + k * 0.17, 0.16, z - 0.5], [0, -0.2, -1], 0.14, 0.06, CLAW, 4));
    const st = new T.TorusGeometry(0.33, 0.06, 4, 10);
    st.rotateX(Math.PI / 2);
    put(L, st, INK, [x, 1.1, z]);
    if (fb === 'F') {
      put(L, new T.CylinderGeometry(0.37, 0.37, 0.3, 10), LTH, [x, 0.62, z]);
      [0.48, 0.76].forEach((y) => { const g = new T.TorusGeometry(0.37, 0.04, 4, 12); g.rotateX(Math.PI / 2); put(L, g, GOLD, [x, y, z]); });
      put(L, box(0.06, 0.18, 0.04), JG, [x, 0.62, z - 0.38]);
      put(L, box(0.16, 0.05, 0.04), JG, [x, 0.66, z - 0.38]);
    }
  });
});
// TAIL (swishes): striped, curving up, ending in a jade spirit flame
const tail = joint('Tail', [0, 2.2, 1.7], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.4 });
const tp = curvePts([[0, 2.2, 1.7], [0, 2.4, 2.4], [0, 2.95, 2.8], [0, 3.55, 2.7]], 7);
chain(tail, tp, 0.26, 0.18, ORG, 6);
[2, 4, 6].forEach((i) => {
  const d = V(tp[i + 1][0] - tp[i - 1][0], tp[i + 1][1] - tp[i - 1][1], tp[i + 1][2] - tp[i - 1][2]).normalize();
  const r = put(tail, new T.TorusGeometry(0.22 - i * 0.008, 0.06, 4, 10), INK, tp[i]);
  r.quaternion.setFromUnitVectors(V(0, 0, 1), d);
});
const TT = tp[tp.length - 1];
put(tail, ball(0.24, 1), JG, TT);
spike(tail, [TT[0], TT[1] + 0.1, TT[2]], [0, 1, 0.15], 0.62, 0.22, JG, 5);
spike(tail, [TT[0] + 0.12, TT[1], TT[2]], [0.6, 1, 0.2], 0.4, 0.13, JG, 5);
spike(tail, [TT[0] - 0.12, TT[1], TT[2]], [-0.6, 1, 0.2], 0.4, 0.13, JG, 5);
// THE SUN-WHEEL: a golden ring of glyph tablets floating behind its head, turning slowly
const SW = [0, 4.7, 0.0];
const wheel = joint('SunWheel', SW, { type: 'move', axis: [0, 0, 1], amp: 0, speed: 0, spin: 0.8 });
put(wheel, new T.TorusGeometry(1.45, 0.08, 5, 36), GOLD, SW);
put(wheel, new T.TorusGeometry(1.25, 0.035, 4, 36), JG, SW);
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  const p = [SW[0] + Math.cos(a) * 1.45, SW[1] + Math.sin(a) * 1.45, SW[2]];
  const tb = put(wheel, box(0.32, 0.42, 0.12), k % 2 ? GOLD : GOLD2, p);
  tb.rotation.z = a - Math.PI / 2;
  const gl = put(wheel, box(0.14, 0.22, 0.04), k % 2 ? JG : AMB, [p[0], p[1], p[2] - 0.07]);
  gl.rotation.z = a - Math.PI / 2;
  spike(wheel, [SW[0] + Math.cos(a) * 1.62, SW[1] + Math.sin(a) * 1.62, SW[2]], [Math.cos(a), Math.sin(a), 0], 0.32, 0.1, GOLD, 4);
}
// ---- ITS OWN TRICKS
act('Pounce', 2.0, [
  { p: 'body', k: 'lift', a: -0.3, c: 'hold', t0: 0, t1: 0.7 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'hold', t0: 0, t1: 0.7 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 6, t0: 0, t1: 0.7 },
  { p: 'body', k: 'lift', a: 1.6, c: 'bump', t0: 0.65, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0.65, t1: 1.6 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'bump', t0: 0.7, t1: 1.6 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'bump', t0: 0.7, t1: 1.6 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.7, t1: 1.6 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.7, t1: 1.6 },
]);
act('Temple Roar', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.22, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0.1, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 9, t0: 0.5, t1: 1.8 },
  { p: 'SunWheel', k: 'rot', ax: [0, 0, 1], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 4, t0: 0, t1: 2.2 },
]);
act('Paw Swipe', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.1, c: 'bump', t0: 0.1, t1: 0.7 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.1, c: 'bump', t0: 0.75, t1: 1.35 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.2, c: 'wave', f: 1.5, t0: 0, t1: 1.6 },
]);
act('Crown Shine', 2.0, [
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 1.5, t0: 0, t1: 2.0 },
  { p: 'SunWheel', k: 'rot', ax: [0, 0, 1], a: -Math.PI * 2, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0.6, t1: 1.4 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'wave', f: 3, t0: 0, t1: 2.0 },
]);
// ==== MODEL END
