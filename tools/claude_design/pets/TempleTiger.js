// META {"name":"Temple Tiger","rarity":"Mythic","egg":"Jungle","anim":"Cat","accent":"#3dff9a","bg":"#0e1a12","cam":[0,3.4,16],"look":[0,2.5,-0.3]}
// ==== MODEL START
// TEMPLE TIGER (MYTHIC, menacing): a sabre-toothed temple guardian crouched to pounce, head low and level with its
// raised shoulders. Burnt-orange hide with heavy black stripes, a snarling open jaw glowing with jade spirit light
// and two huge sabre fangs, narrow jade slit eyes under a golden war-mask with swept-back horn prongs, ears pinned
// back. Dark-gold temple armour (spiked pauldrons, chest plate, gauntlets) carved with glowing jade runes, black
// hooked claws, a spine of gold blade plates, a tail ringed with spiked gold ending in a jade spirit flame, and a
// golden wheel of jade-glyph blades spinning behind its shoulders.
const ORG = S(0xae4a16), ORG2 = S(0x82360d), SAND = S(0xb59468), INK = S(0x16100d), INK2 = S(0x261a14);
const GOLD = S(0xc9922a), GOLD2 = S(0x8a5e18), LTH = S(0x4a1e16), STONE = S(0x1e4a36), FANG = S(0xe8dcc0);
const CLAW = S(0x15100e), DARK = P(0x050806);
const JG = G(0x3dff9a), JG2 = G(0xb6ffd8), AMB = G(0xffb52a);
// ---- BODY: crouched - shoulders raised, chest deep, hips a little lower
const BC = [0, 2.0, 0.35], BR = [1.12, 0.92, 1.65];
put(root, blob(BR[0], BR[1], BR[2], 2), ORG, BC);
const SH = [0, 2.45, -0.75], SHR = [1.12, 1.0, 0.95];
put(root, blob(SHR[0], SHR[1], SHR[2], 1), ORG, SH); // shoulder hump
put(root, blob(0.8, 0.45, 1.35, 1), SAND, [0, 1.35, 0.2]); // belly
put(root, blob(0.75, 0.75, 0.5, 1), SAND, [0, 1.95, -1.35]); // chest
// heavy black stripes arching over the back
const bandAt = (C, R, z, w) => {
  const k = Math.sqrt(Math.max(1 - ((z - C[2]) / R[2]) ** 2, 0));
  const pts = [];
  for (let i = 0; i <= 6; i++) {
    const th = -1.2 + i * (2.4 / 6);
    pts.push([Math.sin(th) * R[0] * k * 1.01, C[1] + Math.cos(th) * R[1] * k * 1.01, z + (i % 2 ? w : -w)]);
  }
  return pts;
};
[0.35, 0.85, 1.35].forEach((z) => chain(root, bandAt(BC, BR, z, 0.13), 0.1, 0.1, INK, 4));
[-0.95, -0.45].forEach((z) => chain(root, bandAt(SH, SHR, z, 0.12), 0.1, 0.1, INK, 4));
// spine: gold blade plates with jade edges
[[-0.75, 3.45], [-0.15, 3.25], [0.45, 2.95], [1.05, 2.9], [1.6, 2.7]].forEach(([z, y], i) => {
  spike(root, [0, y - 0.12, z], [0, 1, 0.55], 0.6 - i * 0.05, 0.2, i % 2 ? GOLD2 : GOLD, 4);
  put(root, box(0.06, 0.06, 0.28), JG, [0, y - 0.04, z - 0.02], [0.5, 0, 0]);
});
// ARMOUR: a leather chest plate with a gold medallion (glowing jade heart), spiked gold pauldrons with jade runes
put(root, blob(0.6, 0.62, 0.22, 1), LTH, [0, 1.95, -1.78], [0.15, 0, 0]);
const med = put(root, new T.CylinderGeometry(0.3, 0.3, 0.12, 8), GOLD, [0, 2.05, -1.98]);
med.rotation.x = Math.PI / 2 + 0.15;
put(root, blob(0.16, 0.16, 0.07, 1), JG, [0, 2.05, -2.06], [0.15, 0, 0]);
[-1, 1].forEach((sd) => {
  const pc = [sd * 1.0, 2.95, -0.85];
  put(root, blob(0.62, 0.42, 0.7, 0), GOLD2, pc, [0, 0, -sd * 0.5]);
  put(root, blob(0.66, 0.12, 0.74, 1), GOLD, [sd * 1.12, 2.68, -0.85], [0, 0, -sd * 0.5]);
  for (let k = 0; k < 3; k++) spike(root, [sd * (1.2 + k * 0.03), 3.15 - k * 0.05, -1.2 + k * 0.35], [sd * 0.75, 1, 0.15 + k * 0.1], 0.65 - k * 0.12, 0.14, GOLD, 4);
  // a glowing jade rune ring on the plate's outer face
  const n = V(sd * 0.85, 0.5, 0).normalize();
  const rc = [pc[0] + n.x * 0.5, pc[1] + n.y * 0.4, pc[2] + 0.05];
  const rr = put(root, new T.TorusGeometry(0.18, 0.04, 4, 8), JG, rc);
  rr.quaternion.setFromUnitVectors(V(0, 0, 1), n);
  put(root, box(0.05, 0.05, 0.3), JG, rc, [0, 0, 0]);
});
// gold hip guards with a jade slit + a rear spike
[-1, 1].forEach((sd) => {
  put(root, blob(0.55, 0.4, 0.75, 0), GOLD2, [sd * 0.95, 2.5, 1.35], [0, 0, -sd * 0.45]);
  put(root, box(0.06, 0.06, 0.5), JG, [sd * 1.28, 2.42, 1.35], [0, 0, -sd * 0.45]);
  spike(root, [sd * 1.05, 2.75, 1.55], [sd * 0.6, 0.7, 0.6], 0.55, 0.13, GOLD, 4);
});
// ---- HEAD (low + forward): skull, open snarl, sabre fangs, slit eyes, golden war-mask, pinned ears
const head = joint('Head', [0, 2.5, -1.45], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.3 });
const HC = [0, 2.55, -2.2];
put(head, blob(1.0, 0.82, 0.92, 2), ORG, HC);
put(head, blob(0.62, 0.32, 0.56, 1), ORG2, [0, 2.3, -2.86]); // snarling upper muzzle
put(head, blob(0.58, 0.14, 0.5, 1), SAND, [0, 2.06, -2.9]); // upper lip
put(head, blob(0.38, 0.22, 0.45, 1), ORG, [0, 2.55, -2.9], [0.3, 0, 0]); // nose bridge
[0, 1, 2].forEach((k) => put(head, box(0.5 - k * 0.08, 0.06, 0.08), INK, [0, 2.6 + k * 0.1, -3.1 + k * 0.1], [0.5, 0, 0])); // snarl wrinkles
spike(head, [0, 2.56, -3.3], [0, -1, -0.25], 0.24, 0.19, INK, 3); // nose
put(head, blob(0.42, 0.14, 0.52, 1), SAND, [0, 1.52, -2.66], [-0.5, 0, 0]); // dropped lower jaw
put(head, box(0.58, 0.1, 0.62), JG, [0, 1.84, -2.72], [-0.28, 0, 0]); // jade spirit light in the open jaw
put(head, blob(0.36, 0.22, 0.3, 1), JG2, [0, 1.95, -2.35]); // glowing throat
// cheek ruff: dark-tipped spikes sweeping back
[-1, 1].forEach((sd) => {
  [[0.1, 0.2], [-0.15, 0.05], [-0.4, -0.1]].forEach(([dy, dz], k) => {
    spike(head, [sd * 0.85, 2.4 + dy, -2.0 + dz], [sd * 1, -0.2 + dy, 0.6], 0.6, 0.19, k % 2 ? ORG2 : ORG, 4);
    spike(head, [sd * 1.25, 2.33 + dy * 1.2, -1.8 + dz], [sd * 1, -0.2 + dy, 0.6], 0.22, 0.09, INK, 4);
  });
  // SABRE FANGS from the upper jaw + a row of small teeth top and bottom
  limb(head, [sd * 0.3, 2.0, -3.1], [sd * 0.27, 1.55, -3.2], 0.11, 0.08, FANG, 5);
  spike(head, [sd * 0.27, 1.56, -3.2], [-sd * 0.05, -1, -0.1], 0.4, 0.08, FANG, 5);
  for (let k = 0; k < 3; k++) {
    spike(head, [sd * (0.42 - k * 0.04), 2.0, -2.5 - k * 0.2], [0, -1, 0], 0.18, 0.05, FANG, 4);
    spike(head, [sd * (0.32 - k * 0.07), 1.62 - k * 0.1, -2.6 - k * 0.15], [0, 1, 0.1], 0.2, 0.05, FANG, 4);
  }
  // EYE: dark socket, narrow jade slit (inner end low), gold mask brow plate over it
  put(head, box(0.5, 0.24, 0.12), DARK, [sd * 0.48, 2.73, -2.92], [0, -sd * 0.45, sd * 0.3]);
  put(head, box(0.44, 0.1, 0.08), JG2, [sd * 0.48, 2.72, -2.98], [0, -sd * 0.45, sd * 0.32]);
  put(head, box(0.7, 0.18, 0.4), GOLD, [sd * 0.5, 2.94, -2.84], [-0.25, -sd * 0.45, sd * 0.45]);
  // pinned-back ears, black tipped
  spike(head, [sd * 0.62, 3.15, -1.85], [sd * 0.55, 0.35, 1], 0.75, 0.3, ORG, 4);
  spike(head, [sd * (0.62 + 0.55 * 0.5), 3.15 + 0.35 * 0.5, -1.85 + 0.5], [sd * 0.55, 0.35, 1], 0.32, 0.17, INK, 4);
  // war-mask horn prongs sweeping back over the head
  const hp = curvePts([[sd * 0.32, 3.2, -2.55], [sd * 0.5, 3.6, -2.2], [sd * 0.62, 3.85, -1.6], [sd * 0.7, 3.9, -1.0]], 6);
  chain(head, hp, 0.13, 0.04, GOLD, 5);
  put(head, ball(0.07, 1), JG, hp[hp.length - 1]);
  // black whisker stripes on the cheeks
  [0, 1].forEach((k) => limb(head, [sd * 0.93, 2.78 - k * 0.25, -2.4 + k * 0.05], [sd * 0.98, 2.62 - k * 0.25, -1.85 + k * 0.05], 0.06, 0.03, INK, 4));
});
// GOLD WAR-MASK: a V-shaped forehead shield with a glowing jade glyph + a jade gem; forehead stripes behind it
put(head, box(0.95, 0.38, 0.14), GOLD2, [0, 3.18, -2.68], [-0.75, 0, 0]);
[-1, 1].forEach((sd) => put(head, box(0.5, 0.2, 0.16), GOLD, [sd * 0.24, 3.05, -2.82], [-0.65, 0, sd * 0.4]));
put(head, box(0.06, 0.3, 0.05), JG, [0, 3.22, -2.78], [-0.75, 0, 0]);
put(head, box(0.24, 0.06, 0.05), JG, [0, 3.26, -2.76], [-0.75, 0, 0]);
put(head, blob(0.13, 0.13, 0.08, 1), AMB, [0, 3.46, -2.55], [-0.75, 0, 0]);
spike(head, [0, 3.45, -2.5], [0, 1, 0.5], 0.5, 0.12, GOLD, 4);
[[-0.35, 0.3], [0.35, -0.3]].forEach(([x, r]) => put(head, flat(0.09, 0.05, 0.3, 1), INK, [x, 3.32, -2.1], [0.6, r, 0]));
// ---- LEGS: front legs planted wide with gold gauntlets + black hooked claws, big haunches behind
[[-1.1, 'F'], [1.35, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.72, xf = sd * (fb === 'F' ? 0.9 : 0.82);
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 1.6, z], { type: 'leg', phase: sd });
    if (fb === 'B') put(L, blob(0.52, 0.72, 0.72, 1), ORG, [x * 1.05, 1.75, z]);
    else put(L, blob(0.48, 0.65, 0.55, 1), ORG, [x * 1.05, 1.85, z]);
    limb(L, [x, 1.75, z], [xf, 0.38, z - 0.05], 0.36, 0.31, ORG, 7);
    put(L, blob(0.42, 0.25, 0.52, 1), ORG2, [xf, 0.25, z - 0.18]); // paw
    [-1, 0, 1].forEach((k) => spike(L, [xf + k * 0.2, 0.2, z - 0.6], [k * 0.15, -0.35, -1], 0.3, 0.075, CLAW, 4));
    const st = new T.TorusGeometry(0.34, 0.07, 4, 8);
    st.rotateX(Math.PI / 2);
    put(L, st, INK, [(x + xf) / 2, 1.15, z - 0.02]);
    if (fb === 'F') { // gold gauntlet with a jade rune + spur
      put(L, new T.CylinderGeometry(0.39, 0.39, 0.34, 8), GOLD2, [xf * 0.97, 0.66, z - 0.04]);
      [0.5, 0.82].forEach((y) => { const g = new T.TorusGeometry(0.39, 0.045, 4, 8); g.rotateX(Math.PI / 2); put(L, g, GOLD, [xf * 0.97, y, z - 0.04]); });
      put(L, box(0.07, 0.2, 0.05), JG, [xf * 0.97, 0.66, z - 0.44]);
      put(L, box(0.18, 0.06, 0.05), JG, [xf * 0.97, 0.7, z - 0.44]);
      spike(L, [xf * 0.97 + sd * 0.35, 0.7, z], [sd, 0.4, 0.3], 0.35, 0.09, GOLD, 4);
    }
  });
});
// ---- TAIL (lashes): striped, ringed with spiked gold, ending in a jade spirit flame
const tail = joint('Tail', [0, 2.3, 1.85], { type: 'move', axis: [0, 1, 0], amp: 0.32, speed: 2.4 });
const tp = curvePts([[0, 2.3, 1.85], [0, 2.55, 2.55], [0, 3.15, 2.95], [0, 3.8, 2.8]], 7);
chain(tail, tp, 0.25, 0.16, ORG, 6);
[2, 4, 6].forEach((i) => {
  const d = V(tp[i + 1][0] - tp[i - 1][0], tp[i + 1][1] - tp[i - 1][1], tp[i + 1][2] - tp[i - 1][2]).normalize();
  const r = put(tail, new T.TorusGeometry(0.22 - i * 0.008, 0.07, 4, 8), i === 4 ? GOLD : INK, tp[i]);
  r.quaternion.setFromUnitVectors(V(0, 0, 1), d);
  if (i === 4) [-1, 1].forEach((sd) => spike(tail, [tp[i][0] + sd * 0.2, tp[i][1], tp[i][2]], [sd, 0.2, 0.3], 0.3, 0.08, GOLD, 4));
});
const TT = tp[tp.length - 1];
put(tail, ball(0.24, 1), JG, TT);
spike(tail, [TT[0], TT[1] + 0.1, TT[2]], [0, 1, 0.15], 0.7, 0.22, JG, 5);
spike(tail, [TT[0] + 0.12, TT[1], TT[2]], [0.6, 1, 0.2], 0.45, 0.13, JG2, 5);
spike(tail, [TT[0] - 0.12, TT[1], TT[2]], [-0.6, 1, 0.2], 0.45, 0.13, JG2, 5);
// ---- THE BLADE WHEEL: a golden ring of jade-glyph blades spinning behind its shoulders
const SW = [0, 4.45, 0.45];
const wheel = joint('SunWheel', SW, { type: 'move', axis: [0, 0, 1], amp: 0, speed: 0, spin: 0.9 });
put(wheel, new T.TorusGeometry(1.35, 0.08, 5, 28), GOLD2, SW);
put(wheel, new T.TorusGeometry(1.15, 0.035, 4, 28), JG, SW);
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  const p = [SW[0] + Math.cos(a) * 1.35, SW[1] + Math.sin(a) * 1.35, SW[2]];
  const tb = put(wheel, box(0.3, 0.38, 0.12), k % 2 ? GOLD : GOLD2, p);
  tb.rotation.z = a - Math.PI / 2;
  const gl = put(wheel, box(0.12, 0.2, 0.04), k % 2 ? JG : AMB, [p[0], p[1], p[2] - 0.07]);
  gl.rotation.z = a - Math.PI / 2;
  // a hooked blade: out along the radius, raked forward in the spin direction
  const o = [SW[0] + Math.cos(a) * 1.5, SW[1] + Math.sin(a) * 1.5, SW[2]];
  spike(wheel, o, [Math.cos(a) - Math.sin(a) * 0.5, Math.sin(a) + Math.cos(a) * 0.5, 0], 0.55, 0.11, GOLD, 4);
}
// ---- VFX
fx('Tail', [TT[0], TT[1] + 0.35, TT[2]], 'flame', { rate: 16, size: [0.45, 0.05], color: 0x3dff9a, color2: 0x0a8a4a, light: 5 });
fx('body', [0, 2.2, 0.3], 'souls', { onPart: true, rate: 6, color: 0x3dff9a, color2: 0x0a5a32 });
fx('SunWheel', SW, 'glitter', { onPart: true, rate: 10, color: 0xffd34a, color2: 0xfff0b0 });
fx('Head', [0, 1.9, -3.05], 'embers', { rate: 10, size: [0.16, 0], color: 0xb6ffd8, color2: 0x1aff8a, light: 4 });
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
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.7, t1: 1.6 },
]);
act('Temple Roar', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0.1, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 10, t0: 0.5, t1: 1.8 },
  { p: 'SunWheel', k: 'rot', ax: [0, 0, 1], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 4, t0: 0, t1: 2.2 },
]);
act('Claw Rake', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.18, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.2, c: 'bump', t0: 0.1, t1: 0.6 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.2, c: 'bump', t0: 0.55, t1: 1.05 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.2, c: 'bump', t0: 1.0, t1: 1.5 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.2, c: 'wave', f: 2, t0: 0, t1: 1.6 },
]);
act('Sabre Lunge', 1.7, [
  { p: 'body', k: 'lift', a: -0.25, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0.55, t1: 1.15 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.55, t1: 1.05 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0.55, t1: 1.05 },
  { p: 'SunWheel', k: 'rot', ax: [0, 0, 1], a: -Math.PI * 2, c: 'ramp', t0: 0.4, t1: 1.7 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 5, t0: 0, t1: 1.7 },
]);
// ==== MODEL END
