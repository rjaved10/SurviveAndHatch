// META {"name":"Golden Sphinx","rarity":"Mythic","egg":"Desert","anim":"Cat","accent":"#2affe0","bg":"#1a1208","cam":[10,7,-14],"look":[0,3.9,0.3]}
// ==== MODEL START
// GOLDEN SPHINX v3 (MYTHIC, menacing) - BLOCK BUILT (BLOCK_GUIDE.md). The tomb guardian: a burnished-gold war-lion
// standing tall and proud, chest out - deep chest / middle / haunches, a darker belly, a dark bronze MANE ruff of slope
// spikes round its neck. A striped gold-and-lapis royal HEADDRESS whose lappets frame a snarling lion face: narrow
// GLOWING turquoise slit eyes under a heavy gold brow, a stepped muzzle, an open jaw of ivory slope fangs with a
// turquoise curse-light throat, black block RAM HORNS curling back from the crown and a rearing gold COBRA on its
// brow. A stepped jewelled collar of gold / lapis bands set with turquoise beads, a gold saddle plate with obelisk
// spines, lapis skirt panels carved with GLOWING glyph runes, gold bracers on the legs, black-gold slope claws.
// Bladed falcon WINGS of long gold blade feathers with lapis tips rise from its shoulders, a segmented SCORPION TAIL
// arcs over its back to a glowing stinger, and a SUN DISC of blade rays spins above it.
const HIDE = S(0x93601a), HIDE2 = S(0x5e3c10), HIDE3 = S(0xa8701e), GOLD = S(0xf2c23a), GOLD2 = S(0xb8841c);
const LAP = S(0x1c2a6e), LAP2 = S(0x111a48), HORN = S(0x1c1814), CLAW = S(0x15110c), FANG = S(0xeee2c4);
const MANE = S(0x5a3410), MANE2 = S(0x3e230a), DARK = P(0x070503);
const TQ = G(0x2affe0), TQ2 = G(0xb8fff4), SUN = G(0xffc83a), SUN2 = G(0xfff0a8);
// a block stretched from a to b (w wide in X, d deep)
const seg = (parent, a, b, w, d, mat) => {
  const dir = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, dir.length() + Math.min(w, d) * 0.5, d), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
  return m;
};
// a glowing glyph rune (an eye over a bar) on a side face at x (sx = which way it faces)
const glyph = (parent, x, y, z, s) => {
  put(parent, box(0.05, s * 0.12, s * 0.9), TQ, [x, y + s * 0.3, z]);
  put(parent, box(0.05, s * 0.7, s * 0.12), TQ, [x, y - s * 0.1, z]);
  put(parent, box(0.05, s * 0.2, s * 0.2), TQ, [x, y + s * 0.55, z], [Math.PI / 4, 0, 0]);
};
// ---- BODY: deep raised chest, lean middle, strong haunches, darker belly
put(root, box(2.0, 2.0, 1.4), HIDE, [0, 3.3, -0.95]);
put(root, box(1.75, 1.55, 1.4), HIDE, [0, 3.0, 0.4]);
put(root, box(1.95, 1.7, 1.1), HIDE3, [0, 3.0, 1.5]);
put(root, box(1.4, 0.16, 3.2), HIDE2, [0, 2.2, 0.4]);
// MANE: a ruff of dark bronze blocks + slope spikes round the neck
put(root, box(2.4, 2.1, 0.7), MANE, [0, 4.1, -1.25]);
for (let k = 0; k < 12; k++) {
  const a = (k / 12) * Math.PI * 2;
  put(root, slope(0.45, 0.45, 0.9), k % 2 ? MANE : MANE2, [Math.cos(a) * 1.35, 4.15 + Math.sin(a) * 1.15, -1.0], [0, 0, a - Math.PI / 2]);
}
// GOLD BACK ARMOUR: a stepped saddle plate + obelisk spines with glowing tips
put(root, box(2.0, 0.25, 2.3), GOLD2, [0, 3.85, 0.45]);
put(root, box(1.7, 0.2, 2.0), GOLD, [0, 4.05, 0.45]);
[[-0.2, 0.8], [0.45, 0.95], [1.1, 0.8], [1.7, 0.6]].forEach(([z, l]) => {
  put(root, box(0.3, l, 0.3), GOLD, [0, 4.1 + l / 2, z], [0.3, 0, 0]);
  put(root, slope(0.3, 0.3, 0.3), TQ, [0, 4.25 + l, z + l * 0.3], [Math.PI / 2 + 0.3, 0, 0]);
});
// lapis skirt panels with gold bands + glowing glyph runes
[-1, 1].forEach((sd) => {
  put(root, box(0.16, 1.1, 2.2), LAP, [sd * 0.94, 3.25, 0.45]);
  [3.85, 2.7].forEach((y) => put(root, box(0.2, 0.14, 2.24), GOLD, [sd * 0.95, y, 0.45]));
  glyph(root, sd * 1.04, 3.2, 0.0, 0.5);
  glyph(root, sd * 1.04, 3.2, 0.9, 0.5);
});
// the BROAD JEWELLED COLLAR: stepped gold / lapis / gold bands over the chest, turquoise beads
put(root, box(1.9, 0.3, 0.12), GOLD, [0, 4.0, -1.68]);
put(root, box(1.6, 0.3, 0.12), LAP, [0, 3.7, -1.68]);
put(root, box(1.3, 0.3, 0.12), GOLD, [0, 3.4, -1.68]);
put(root, box(0.9, 0.28, 0.12), LAP, [0, 3.1, -1.68]);
[-0.75, -0.45, -0.15, 0.15, 0.45, 0.75].forEach((x) => put(root, box(0.16, 0.16, 0.08), TQ, [x, 3.55 - Math.abs(x) * 0.4, -1.77], [0, 0, Math.PI / 4]));
seg(root, [0, 3.8, -1.2], [0, 4.55, -1.75], 1.2, 1.0, HIDE); // neck
// ---- LEGS: lion legs in gold bracers with lapis bands + a glyph, big paws with black-gold slope claws
[[-1.15, 'F', 1.0], [1.55, 'B', 1.1]].forEach(([z, fb, s]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.75;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, fb === 'F' ? 2.8 : 3.0, z], { type: 'leg', phase: sd });
    if (fb === 'B') put(L, box(0.85, 1.3, 1.05), HIDE3, [x, 2.35, z + 0.05]); // thick haunch
    else put(L, box(0.75, 1.0, 0.8), HIDE, [x, 2.3, z]);
    put(L, box(0.62 * s, 1.5, 0.62 * s), HIDE, [x, 1.15, z - 0.05]);
    put(L, box(0.72 * s, 0.55, 0.72 * s), GOLD, [x, 0.95, z - 0.05]); // bracer
    [1.18, 0.72].forEach((y) => put(L, box(0.76 * s, 0.1, 0.76 * s), LAP, [x, y, z - 0.05]));
    put(L, box(0.18, 0.18, 0.05), TQ, [x, 0.95, z - 0.05 - 0.37 * s], [0, 0, Math.PI / 4]);
    put(L, box(0.8, 0.3, 1.0), HIDE2, [x, 0.15, z - 0.2]); // paw
    [-0.25, 0, 0.25].forEach((dx) => {
      put(L, box(0.22, 0.24, 0.25), HIDE3, [x + dx, 0.14, z - 0.75]);
      put(L, slope(0.14, 0.18, 0.3), CLAW, [x + dx, 0.1, z - 1.0], [0.3, 0, 0]);
    });
  });
});
// ---- SCORPION TAIL: armoured gold segments arcing up over the back, turquoise joints, horn spines, a stinger
const tail = joint('Tail', [0, 2.9, 2.1], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 1.6 });
const tp = [[0, 2.9, 1.95], [0, 3.6, 2.9], [0, 4.55, 3.35], [0, 5.5, 3.25], [0, 6.25, 2.7], [0, 6.6, 1.95], [0, 6.4, 1.25]];
for (let i = 0; i < tp.length - 1; i++) {
  const r = 0.78 - i * 0.06;
  seg(tail, tp[i], tp[i + 1], r, r, i % 2 ? GOLD2 : GOLD);
  put(tail, box(r * 0.8, r * 0.8, r * 0.8), TQ, tp[i + 1]);
  if (i % 2 === 0 && i < 5) {
    const mid = [0, (tp[i][1] + tp[i + 1][1]) / 2, (tp[i][2] + tp[i + 1][2]) / 2];
    const d = V(0, tp[i + 1][1] - tp[i][1], tp[i + 1][2] - tp[i][2]).normalize();
    const out = [0, -d.z, d.y]; // away from the back
    seg(tail, [0, mid[1] + out[1] * r * 0.4, mid[2] + out[2] * r * 0.4], [0, mid[1] + out[1] * (r * 0.4 + 0.45), mid[2] + out[2] * (r * 0.4 + 0.45)], 0.16, 0.16, HORN);
  }
}
const ST = tp[tp.length - 1];
put(tail, box(0.7, 0.65, 0.8), GOLD, [0, ST[1] - 0.05, ST[2] - 0.25]); // venom bulb
put(tail, box(0.5, 0.45, 0.6), TQ, [0, ST[1] - 0.18, ST[2] - 0.32]);
seg(tail, [0, ST[1] - 0.2, ST[2] - 0.6], [0, ST[1] - 0.5, ST[2] - 1.05], 0.26, 0.26, HORN);
seg(tail, [0, ST[1] - 0.5, ST[2] - 1.05], [0, ST[1] - 0.95, ST[2] - 1.2], 0.18, 0.18, HORN);
const stingTip = [0, ST[1] - 1.25, ST[2] - 1.22];
put(tail, slope(0.14, 0.14, 0.3), TQ2, [0, ST[1] - 1.12, ST[2] - 1.22], [-Math.PI / 2, 0, 0]);
// ---- WINGS: bladed falcon wings raised up + back, long gold blade feathers with lapis tips + turquoise veins
[-1, 1].forEach((sd) => {
  const S0 = [sd * 0.95, 3.85, -0.45];
  const W = joint(sd < 0 ? 'WingN' : 'WingP', S0, { type: 'wing', sd });
  const E = [sd * 1.85, 4.85, 0.15], WR = [sd * 2.25, 6.0, 0.85];
  seg(W, S0, E, 0.55, 0.55, GOLD2);
  seg(W, E, WR, 0.45, 0.45, GOLD2);
  put(W, box(0.5, 0.5, 0.5), GOLD, E);
  put(W, box(0.36, 0.36, 0.36), TQ, WR, [Math.PI / 4, 0, Math.PI / 4]);
  for (let k = 0; k < 7; k++) { // primaries: a fan of long blade feathers from the wrist
    const a = k / 6;
    const dir = V(sd * (0.25 + a * 0.25), 1.0 - a * 0.85, 0.35 + a * 1.0).normalize();
    const len = 2.6 - Math.abs(a - 0.35) * 1.2;
    const b0 = [WR[0] - sd * a * 0.1, WR[1] - a * 0.45, WR[2] + a * 0.2];
    const b1 = [b0[0] + dir.x * len * 0.68, b0[1] + dir.y * len * 0.68, b0[2] + dir.z * len * 0.68];
    const b2 = [b0[0] + dir.x * len, b0[1] + dir.y * len, b0[2] + dir.z * len];
    seg(W, b0, b1, 0.1, 0.34, k % 2 ? GOLD : GOLD2);
    seg(W, b1, b2, 0.1, 0.3, LAP);
    seg(W, [b0[0] + sd * 0.06, b0[1] + dir.y * 0.3, b0[2] + dir.z * 0.3], [b1[0] + sd * 0.06, b1[1], b1[2]], 0.04, 0.06, TQ);
  }
  for (let k = 0; k < 5; k++) { // secondaries hanging back off the arm
    const u = (k + 0.5) / 5;
    const b0 = [S0[0] + (WR[0] - S0[0]) * u, S0[1] + (WR[1] - S0[1]) * u, S0[2] + (WR[2] - S0[2]) * u];
    const l = 1.7 - u * 0.4;
    seg(W, b0, [b0[0] + sd * 0.15 * l * 0.6, b0[1] - 0.35 * l * 0.6, b0[2] + l * 0.95], 0.1, 0.3, k % 2 ? GOLD2 : LAP);
  }
});
// ---- HEAD: snarling lion face, striped royal headdress, ram horns, cobra
const head = joint('Head', [0, 4.5, -1.7], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.2 });
put(head, box(1.6, 1.45, 1.4), HIDE, [0, 4.95, -2.15]);
put(head, box(1.15, 0.55, 0.6), HIDE3, [0, 4.62, -3.0]); // muzzle
put(head, box(0.32, 0.4, 0.5), HIDE2, [0, 4.98, -3.0], [0.3, 0, 0]); // nose ridge
put(head, box(0.4, 0.2, 0.16), DARK, [0, 4.82, -3.32]); // nose
put(head, box(1.0, 0.28, 0.85), HIDE2, [0, 3.98, -2.75], [-0.3, 0, 0]); // dropped lower jaw
put(head, box(0.8, 0.2, 0.7), TQ, [0, 4.22, -2.75], [-0.15, 0, 0]); // curse-light in the open mouth
put(head, box(0.5, 0.3, 0.3), TQ2, [0, 4.35, -2.45]);
[-1, 1].forEach((sd) => {
  put(head, slope(0.14, 0.14, 0.5), FANG, [sd * 0.38, 4.15, -3.15], [-Math.PI / 2, 0, 0]); // big upper fangs
  put(head, slope(0.1, 0.1, 0.28), FANG, [sd * 0.18, 4.25, -3.22], [-Math.PI / 2, 0, 0]);
  put(head, slope(0.1, 0.1, 0.3), FANG, [sd * 0.3, 4.12, -3.05], [Math.PI / 2, 0, 0]);
  put(head, box(0.45, 0.5, 0.5), HIDE3, [sd * 0.6, 4.55, -2.85]); // snarl cheeks
  // narrow glowing slit eyes under a heavy gold brow, slanting down to the middle
  put(head, box(0.56, 0.24, 0.06), DARK, [sd * 0.45, 5.15, -2.87], [0, 0, sd * 0.22]);
  put(head, box(0.48, 0.12, 0.06), TQ, [sd * 0.45, 5.14, -2.9], [0, 0, sd * 0.22]);
  put(head, box(0.18, 0.05, 0.05), TQ2, [sd * 0.45, 5.14, -2.93], [0, 0, sd * 0.22]);
  put(head, box(0.7, 0.2, 0.3), GOLD2, [sd * 0.45, 5.35, -2.82], [0, 0, sd * 0.3]);
  put(head, box(0.32, 0.06, 0.08), HIDE2, [sd * 0.3, 4.95, -3.27], [0, 0, sd * 0.5]); // scowl creases
});
// THE HEADDRESS: a stepped gold crown cap, a lapis brow band, striped lappets, a braid down the back
put(head, box(1.85, 0.4, 1.5), GOLD, [0, 5.75, -2.05]);
put(head, box(1.4, 0.25, 1.2), GOLD2, [0, 6.05, -2.0]);
put(head, box(1.9, 0.2, 0.2), LAP, [0, 5.5, -2.85]);
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 6; k++) {
    const y = 5.35 - k * 0.32, w = 0.95 + k * 0.08;
    put(head, box(0.22, 0.32, w), k % 2 ? LAP : GOLD, [sd * (0.92 + k * 0.06), y, -2.05 - k * 0.04]);
  }
  put(head, box(0.24, 0.14, 1.45), GOLD2, [sd * 1.25, 3.5, -2.3]); // lappet hem
  // swept-back black block ram horns curling out of the crown, turquoise inlay
  const hp = [[sd * 0.7, 5.85, -1.85], [sd * 1.35, 6.15, -1.45], [sd * 1.75, 5.85, -0.85], [sd * 1.7, 5.25, -0.7], [sd * 1.45, 4.95, -1.15]];
  for (let i = 0; i < hp.length - 1; i++) seg(head, hp[i], hp[i + 1], 0.5 - i * 0.09, 0.5 - i * 0.09, HORN);
  put(head, box(0.12, 0.12, 0.5), TQ, [sd * 1.6, 6.15, -1.15], [0.6, sd * 0.5, 0]);
});
for (let k = 0; k < 4; k++) put(head, box(1.0 - k * 0.12, 0.3, 0.32), k % 2 ? LAP : GOLD, [0, 5.25 - k * 0.32, -1.3 + k * 0.1]); // braid
// the rearing cobra on the brow: a gold neck, lapis + gold hood, turquoise eyes, fang
seg(head, [0, 5.6, -2.95], [0, 6.25, -3.05], 0.22, 0.22, GOLD);
put(head, box(0.62, 0.66, 0.08), LAP, [0, 6.2, -3.0]);
put(head, box(0.5, 0.56, 0.08), GOLD, [0, 6.2, -3.06]);
put(head, box(0.28, 0.24, 0.36), GOLD, [0, 6.5, -3.15]);
[-1, 1].forEach((sd) => put(head, box(0.06, 0.05, 0.04), TQ, [sd * 0.08, 6.54, -3.34]));
// ---- THE SUN DISC: a blazing core, a gold ring of blocks, blade rays (spins)
const SC = [0, 7.6, -0.4];
const sun = joint('Sun', SC, { type: 'move', axis: [0, 0, 1], amp: 0, speed: 0, spin: 1.1 });
put(sun, box(0.9, 0.9, 0.22), SUN, SC);
put(sun, box(0.9, 0.9, 0.22), SUN, SC, [0, 0, Math.PI / 4]);
put(sun, box(0.45, 0.45, 0.3), SUN2, [SC[0], SC[1], SC[2] - 0.08], [0, 0, Math.PI / 4]);
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
  put(sun, box(0.36, 0.2, 0.24), GOLD, [SC[0] + c * 0.75, SC[1] + s * 0.75, SC[2]], [0, 0, a + Math.PI / 2]);
  put(sun, slope(0.24, 0.32, 1.0), k % 2 ? GOLD2 : GOLD, [SC[0] + c * 1.35, SC[1] + s * 1.35, SC[2]], [0, Math.PI / 2, a + Math.PI]);
  put(sun, box(0.5, 0.08, 0.06), TQ, [SC[0] + c * 1.2, SC[1] + s * 1.2, SC[2] - 0.15], [0, 0, a]);
}
// ---- VFX
fx('Sun', [SC[0], SC[1], SC[2] - 0.2], 'glitter', { rate: 12, color: 0xffc83a, color2: 0xfff0a8, light: 6 });
fx('Tail', stingTip, 'drip', { rate: 5, color: 0x2affe0, color2: 0x0aa08a, light: 4 });
fx('body', [0, 3.2, 0.3], 'embers', { onPart: true, rate: 10, color: 0x2affe0, color2: 0xb8fff4 });
fx('body', [0, 0.2, 0.2], 'smoke', { rate: 5, size: [0.5, 1.6], speed: [0.3, 0.7], color: 0xc9a46a, color2: 0x7a6040 });
// ---- ITS OWN TRICKS
act('Riddle Roar', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 9, t0: 0.5, t1: 2.0 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Sun', k: 'rot', ax: [0, 0, 1], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.4 },
]);
act('Scorpion Sting', 1.8, [
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.55, t1: 1.15 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'bump', t0: 0.55, t1: 1.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 6, t0: 1.1, t1: 1.8 },
]);
act('Sun Wings', 2.4, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.9, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.9, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'wave', f: 2, t0: 0.3, t1: 2.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.35, c: 'wave', f: 2, t0: 0.3, t1: 2.2 },
  { p: 'body', k: 'lift', a: 1.0, c: 'bump', t0: 0.2, t1: 2.2 },
  { p: 'Sun', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'Sun', k: 'rot', ax: [0, 0, 1], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.4 },
]);
act('Pharaoh Pounce', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0.55, t1: 1.2 },
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0.55, t1: 1.25 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'bump', t0: 0.55, t1: 1.25 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'bump', t0: 0.55, t1: 1.25 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0.9, t1: 1.6 },
]);
// ==== MODEL END
