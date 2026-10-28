// META {"name":"Abyss Warlord","rarity":"Mythic","egg":"Raid","anim":"Bear","accent":"#ff2a3a","bg":"#0a0610","cam":[14,9,-20],"look":[0,5.0,-0.6]}
// ==== MODEL START
// SHADOW KING v3 (MYTHIC RAID BOSS) - BLOCK BUILT (BLOCK_GUIDE.md). A tyrant beast-king of the dark: a towering black
// lion-bear of stacked blocks with high hunched shoulders and its head thrust low and forward, wreathed in a mane
// of shadow-tendril bars tipped with crimson fire. SIX narrow crimson slit eyes glare from a skull-like face under
// a heavy iron brow, its dropped jaw gapes on slope fangs and a burning throat, a black-and-gold crown of blades is
// fixed to its skull. Black-iron armour with violet runes, bone SKULL pauldrons with burning sockets, a tattered
// royal cape of deep purple panels with gold trim draped down its back, thick gauntleted legs with long black slope
// claws, a spiked tail-blade, and a floating ring of swords - the crown of its fallen enemies - turning above it.
const FUR = S(0x15121c), FUR2 = S(0x0c0a10), FUR3 = S(0x241e30), ARM = S(0x221a2e), ARM2 = S(0x120e18);
const ROY = S(0x3a1450), ROY2 = S(0x24082f), GLD = S(0xb08a2a), GLD2 = S(0x7a5a18), BONE = S(0xcfc6b0), BONE2 = S(0x9a907a);
const FANG = S(0xe8e0d0), CLAW = S(0x08060c), STEEL = S(0x5a5a6a), DARK = P(0x030205);
const CRIM = G(0xff2a3a), CRIM2 = G(0xffb0b8), VIO = G(0xb04bff), HOTW = G(0xffffff);
const bar = (parent, a, b, w, d, mat) => { // a block stretched from a to b
  const dv = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, dv.length(), d), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), dv.normalize());
  return m;
};
const point = (parent, at, dir, w, len, mat) => { // a slope spike at `at` aimed along dir
  const m = put(parent, slope(w, w, len), mat, at);
  m.quaternion.setFromUnitVectors(V(0, 0, -1), V(dir[0], dir[1], dir[2]).normalize());
  return m;
};
const runeLine = (parent, pts) => { for (let i = 0; i < pts.length - 1; i++) bar(parent, pts[i], pts[i + 1], 0.09, 0.09, VIO); };
// ---- BODY: hindquarters + high hunched shoulders, a dark belly
put(root, box(3.4, 3.0, 3.2), FUR, [0, 4.5, 1.4]);
put(root, box(3.8, 3.4, 2.4), FUR3, [0, 5.3, -1.0]);
put(root, box(3.2, 0.3, 2.0), FUR, [0, 7.05, -1.0]); // the hump
put(root, box(2.6, 0.6, 4.2), FUR2, [0, 3.0, 0.3]); // belly
// BLACK-IRON ARMOUR: a spined back plate + flank plates with violet runes
put(root, box(3.0, 0.4, 3.0), ARM, [0, 6.15, 1.4]);
put(root, box(3.1, 0.12, 3.1), GLD2, [0, 5.95, 1.4]);
[[0, 7.2, -1.6, 1.4], [0, 7.2, -0.6, 1.25], [0, 6.35, 0.6, 1.1], [0, 6.35, 1.5, 1.0], [0, 6.35, 2.4, 0.85]].forEach(([x, y, z, l]) => put(root, slope(0.4, 0.6, l), ARM2, [x, y + l / 2, z], [Math.PI / 2 - 0.4, 0, 0]));
[-1, 1].forEach((sd) => {
  put(root, box(0.2, 1.8, 2.8), ARM, [sd * 1.78, 4.75, 1.4]);
  put(root, box(0.22, 0.16, 2.85), GLD2, [sd * 1.8, 5.6, 1.4]);
  runeLine(root, [[sd * 1.92, 5.25, 1.4], [sd * 1.92, 4.8, 1.9], [sd * 1.92, 4.3, 1.4], [sd * 1.92, 4.8, 0.9], [sd * 1.92, 5.25, 1.4]]);
  put(root, box(0.1, 0.26, 0.26), CRIM, [sd * 1.93, 4.8, 1.4], [Math.PI / 4, 0, 0]);
  runeLine(root, [[sd * 1.92, 5.1, 0.35], [sd * 1.92, 4.5, 0.35]]);
  runeLine(root, [[sd * 1.92, 5.1, 2.45], [sd * 1.92, 4.5, 2.45]]);
});
// ---- THE ROYAL CAPE: deep purple panels draped over the back + down behind, gold trim, tattered hem
const hem = [];
[-3, -2, -1, 1, 2, 3].forEach((k) => {
  // (neighbouring panels overlap, so every other one lies a layer further out - shingled - instead of in one plane)
  const x = k * 0.62 - Math.sign(k) * 0.2, m = k % 2 ? ROY : ROY2, ly = (k % 2 ? 0.16 : 0);
  const top = [x * 1.0, 6.5 + ly, -0.3], mid = [x * 1.08, 6.5 + ly, 2.9 + ly], bot = [x * 1.2, 1.6 + Math.abs(k) * 0.25, 3.35 + ly];
  bar(root, top, mid, 0.95, 0.14, m);
  const pm = bar(root, mid, bot, 0.95, 0.14, m);
  put(root, slope(0.95, 0.14, 0.7 + (k % 2 ? 0.3 : 0)), m, [bot[0], bot[1] - 0.3, bot[2]], [-Math.PI / 2, 0, 0]); // tattered hem point
  // gold hem trim: a band round the panel, turned with it (it sat square and the slanted panel cut through it)
  const dn = V(mid[0] - bot[0], mid[1] - bot[1], mid[2] - bot[2]).normalize();
  put(root, box(0.99, 0.18, 0.2), GLD, [bot[0] + dn.x * 0.35, bot[1] + dn.y * 0.35, bot[2] + dn.z * 0.35]).quaternion.copy(pm.quaternion);
  hem.push(bot);
});
put(root, box(4.2, 0.3, 0.3), GLD, [0, 6.75, -0.35]); // the gold clasp bar across the shoulders
[-1, 1].forEach((sd) => put(root, box(0.4, 0.4, 0.4), CRIM, [sd * 1.5, 6.75, -0.55], [Math.PI / 4, 0, Math.PI / 4]));
// ---- SKULL PAULDRONS: great bone skulls with burning sockets on black-iron plates
[-1, 1].forEach((sd) => {
  put(root, box(1.4, 0.7, 1.9), ARM, [sd * 2.1, 6.6, -1.3], [0, 0, -sd * 0.35]);
  put(root, box(1.45, 0.18, 1.95), GLD2, [sd * 2.3, 6.15, -1.3], [0, 0, -sd * 0.35]);
  const SK = [sd * 2.55, 7.15, -1.85];
  put(root, box(1.0, 0.9, 1.0), BONE, SK);
  put(root, box(0.8, 0.35, 0.6), BONE2, [SK[0], SK[1] - 0.55, SK[2] - 0.23]); // skull jaw (a hair forward: its face fought the skull's)
  [-1, 1].forEach((s2) => {
    put(root, box(0.3, 0.22, 0.1), DARK, [SK[0] + s2 * 0.22, SK[1] + 0.05, SK[2] - 0.52], [0, 0, s2 * 0.3]);
    put(root, box(0.2, 0.08, 0.06), CRIM, [SK[0] + s2 * 0.22, SK[1] + 0.03, SK[2] - 0.57], [0, 0, s2 * 0.3]);
  });
  for (let k = 0; k < 4; k++) put(root, box(0.1, 0.16, 0.08), BONE, [SK[0] + (k - 1.5) * 0.16, SK[1] - 0.42, SK[2] - 0.52]);
  put(root, slope(0.3, 0.3, 1.1), ARM2, [sd * 2.7, 7.95, -1.4], [Math.PI / 2, 0, -sd * 0.5]);
  point(root, [sd * 3.2, 6.6, -0.8], [sd, 0.4, 0.3], 0.3, 0.9, ARM2);
});
// ---- MANE: a ruff of shadow-tendril bars round the neck, crimson-tipped
for (let k = 0; k < 14; k++) {
  const a = (k / 14) * Math.PI * 2;
  const c = [0, 5.6, -2.3], r0 = 1.3, len = 1.7 + (k % 2) * 0.5;
  const s = [Math.cos(a) * r0, c[1] + Math.sin(a) * r0 * 0.95, c[2]];
  const e = [s[0] + Math.cos(a) * len * 0.75, s[1] + Math.sin(a) * len * 0.7 + 0.3, c[2] + 1.4];
  // (the crimson tip grows out of the tendril's end - it was centred on the end, half buried in it; same overall length)
  const dd = V(e[0] - s[0], e[1] - s[1], e[2] - s[2]).normalize(), e2 = [e[0] - dd.x * 0.3, e[1] - dd.y * 0.3, e[2] - dd.z * 0.3];
  bar(root, s, e2, 0.42, 0.42, k % 2 ? FUR3 : FUR2);
  point(root, [e2[0] + dd.x * 0.3, e2[1] + dd.y * 0.3, e2[2] + dd.z * 0.3], [dd.x, dd.y, dd.z], 0.3, 0.7, CRIM);
}
// ---- LEGS: shoulder / haunch blocks standing PROUD of the body (BLOCK_GUIDE rule 8), pivoting from their top;
// black-iron gauntlets with violet runes, long black slope claws
[[-1.5, 'F'], [2.2, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * (fb === 'F' ? 2.05 : 1.95);
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 5.6, z], { type: 'leg', phase: fb === 'F' ? sd : -sd });
    put(L, box(1.2, 2.4, fb === 'F' ? 1.5 : 1.7), FUR, [x, 4.4, z]);
    put(L, box(1.25, 0.14, 1.0), FUR3, [x, 5.3, z]);
    put(L, box(1.0, 1.6, 1.05), FUR, [x, 2.5, z - 0.15]);
    put(L, box(1.15, 1.3, 1.2), ARM, [x, 1.25, z - 0.2]);
    put(L, box(1.2, 0.16, 1.25), GLD2, [x, 1.95, z - 0.2]);
    runeLine(L, [[x - 0.25, 1.65, z - 0.82], [x, 1.25, z - 0.82], [x + 0.25, 0.85, z - 0.82]]);
    point(L, [x + sd * 0.75, 1.5, z - 0.2], [sd, 0.4, 0], 0.26, 0.7, ARM2);
    put(L, box(1.25, 0.45, 1.5), FUR2, [x, 0.22, z - 0.45]); // paw
    [-1.5, -0.5, 0.5, 1.5].forEach((c) => put(L, slope(0.2, 0.3, 0.6), CLAW, [x + c * 0.28, 0.15, z - 1.45], [0, 0, 0]));
  });
});
// ---- TAIL: long and lashing, ending in a spiked blade wreathed in violet
const tail = joint('Tail', [0, 4.9, 3.0], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 1.3 });
const tp = [[0, 4.9, 2.9], [0, 5.5, 3.9], [0, 5.3, 4.8], [0, 4.6, 5.5]];
for (let i = 0; i < tp.length - 1; i++) {
  bar(tail, tp[i], tp[i + 1], 0.75 - i * 0.15, 0.75 - i * 0.15, FUR);
  put(tail, slope(0.22, 0.3, 0.55), ARM2, [tp[i + 1][0], tp[i + 1][1] + 0.4 - i * 0.05, tp[i + 1][2]], [Math.PI / 2 - 0.3, 0, 0]);
}
const TT = tp[3];
point(tail, [TT[0], TT[1] - 0.2, TT[2] + 0.6], [0, -0.4, 1], 0.45, 1.4, STEEL);
[-1, 1].forEach((sd) => point(tail, [TT[0] + sd * 0.4, TT[1], TT[2] + 0.1], [sd, 0.2, 0.4], 0.24, 0.7, STEEL));
bar(tail, [TT[0], TT[1] - 0.05, TT[2] + 0.3], [TT[0], TT[1] - 0.6, TT[2] + 1.3], 0.08, 0.08, VIO);
// ---- HEAD (low and forward): a skull-like lion face, gaping fanged jaws, SIX crimson eyes, a fixed crown of blades
const head = joint('Head', [0, 5.6, -2.5], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 0.9 });
put(head, box(2.1, 1.9, 1.9), FUR3, [0, 5.55, -3.4]);
put(head, box(1.45, 0.95, 1.1), FUR, [0, 5.1, -4.75]); // heavy muzzle
put(head, box(0.55, 0.3, 0.2), DARK, [0, 5.45, -5.35]); // nose
put(head, box(0.4, 0.2, 1.1), FUR2, [0, 5.62, -4.75]); // nose ridge
put(head, box(1.5, 0.4, 1.5), FUR2, [0, 4.15, -4.35], [-0.35, 0, 0]); // dropped jaw
put(head, box(1.2, 0.14, 1.2), CRIM, [0, 4.45, -4.35], [-0.25, 0, 0]); // burning maw
put(head, box(1.0, 0.5, 0.25), CRIM2, [0, 4.75, -3.75]); // burning throat
put(head, box(2.35, 0.45, 0.8), ARM, [0, 6.42, -4.05], [0.25, 0, 0]); // heavy brow
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) {
    put(head, slope(0.14, 0.14, k === 0 ? 0.75 : 0.42), FANG, [sd * (0.6 - k * 0.14), 4.4, -4.8 - k * 0.15], [-Math.PI / 2, 0, 0]);
    put(head, slope(0.12, 0.12, k === 0 ? 0.5 : 0.3), FANG, [sd * (0.55 - k * 0.14), 4.3, -4.85 - k * 0.12], [Math.PI / 2, 0, 0]);
  }
  // six eyes: three a side, narrow glowing slits slanting down to the middle
  [[0.42, 5.95, 0.42], [0.85, 6.1, 0.36], [0.85, 5.72, 0.32]].forEach(([x, y, w]) => {
    put(head, box(w, w * 0.45, 0.08), DARK, [sd * x, y, -4.37], [0, 0, sd * 0.3]);
    put(head, box(w * 0.85, w * 0.18, 0.06), CRIM, [sd * x, y, -4.42], [0, 0, sd * 0.3]);
    put(head, box(w * 0.3, w * 0.09, 0.05), HOTW, [sd * (x - w * 0.12), y - 0.03, -4.45], [0, 0, sd * 0.3]);
  });
  put(head, box(0.55, 0.08, 0.1), FUR2, [sd * 0.4, 5.5, -5.33], [0, 0, sd * 0.45]); // snarl crease
  // swept-back horns under the crown
  bar(head, [sd * 0.95, 6.2, -3.3], [sd * 1.6, 6.5, -2.6], 0.42, 0.42, ARM2);
  bar(head, [sd * 1.6, 6.5, -2.6], [sd * 1.95, 6.5, -1.9], 0.32, 0.32, ARM2);
  point(head, [sd * 2.05, 6.75, -1.6], [sd * 0.2, 1, 0.5], 0.26, 0.6, ARM2);
});
// the fixed crown of blades on its skull: a gold band, alternating gold / iron blades, crimson gems
put(head, box(1.8, 0.3, 1.6), GLD, [0, 6.6, -3.3]);
[-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75].forEach((x, k) => {
  const h = k === 3 ? 1.3 : 0.9 - Math.abs(x) * 0.3;
  put(head, slope(0.24, 0.24, h), k % 2 ? ARM2 : GLD, [x, 6.75 + h / 2, -4.0], [Math.PI / 2, 0, 0]);
  if (k % 2 === 0) put(head, box(0.16, 0.16, 0.16), CRIM, [x, 6.62, -4.12], [Math.PI / 4, 0, Math.PI / 4]);
});
// ---- THE FLOATING SWORD-CROWN: a ring of fallen enemies' swords, blades down, turning above it
const FC = [0, 9.6, -1.2];
const crown = joint('SwordCrown', FC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.7 });
// the ring: 16 gold bars corner to corner, each sword hanging AT a corner (the bars stop at its blade - they used to
// run straight through the blades)
for (let k = 0; k < 16; k++) {
  const a0 = (k / 16) * Math.PI * 2, a1 = ((k + 1) / 16) * Math.PI * 2;
  const P0 = V(Math.cos(a0) * 2.2, FC[1], FC[2] + Math.sin(a0) * 2.2), P1 = V(Math.cos(a1) * 2.2, FC[1], FC[2] + Math.sin(a1) * 2.2);
  const d = P1.clone().sub(P0), L = d.length(), t0 = k % 2 ? 0.04 : -0.02, t1 = k % 2 ? -0.02 : 0.04; // (sword at even corners)
  const len = L - t0 - t1, mid = P0.clone().add(d.clone().normalize().multiplyScalar(t0 + len / 2));
  const m = put(crown, box(0.16, 0.16, len), GLD, [mid.x, mid.y, mid.z]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
}
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2, p = [Math.cos(a) * 2.2, FC[1], FC[2] + Math.sin(a) * 2.2];
  put(crown, box(0.24, 1.5, 0.08), STEEL, [p[0], p[1] - 0.45, p[2]], [0, -a, 0]); // blade (down)
  put(crown, slope(0.08, 0.24, 0.4), STEEL, [p[0], p[1] - 1.4, p[2]], [-Math.PI / 2, -a + Math.PI / 2, 0]);
  put(crown, box(0.7, 0.12, 0.14), k % 2 ? GLD : GLD2, [p[0], p[1] + 0.35, p[2]], [0, -a, 0]); // crossguard
  put(crown, box(0.12, 0.45, 0.12), ARM2, [p[0], p[1] + 0.62, p[2]]); // grip
  put(crown, box(0.2, 0.2, 0.2), k % 2 ? CRIM : VIO, [p[0], p[1] + 0.92, p[2]], [Math.PI / 4, 0, Math.PI / 4]); // pommel gem
}
// ---- VFX
fx('body', [0, 6.0, -1.8], 'souls', { onPart: true, rate: 9, color: 0xb04bff, color2: 0x3a0a6a });
fx('body', [0, 0.4, 0.4], 'smoke', { rate: 6, size: [0.8, 2.4], color: 0x1a1022, color2: 0x050308 });
fx('Head', [0, 4.45, -4.9], 'flame', { rate: 16, size: [0.55, 0.05], color: 0xff2a3a, color2: 0xff8a5a, light: 7 });
fx('SwordCrown', [2.2, 9.6, -1.2], 'glitter', { rate: 10, color: 0xff2a3a, color2: 0xb04bff, light: 4 });
// ---- ITS OWN TRICKS (raid boss moves)
act('Royal Decree', 2.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'body', k: 'lift', a: 1.2, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0.2, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 8, t0: 0.8, t1: 2.2 },
  { p: 'SwordCrown', k: 'lift', a: 1.5, c: 'bump', t0: 0, t1: 2.8 },
  { p: 'SwordCrown', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.8 },
]);
act('Shadow Pounce', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 0.7 },
  { p: 'body', k: 'lift', a: 1.6, c: 'bump', t0: 0.6, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0.6, t1: 1.4 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.1, c: 'bump', t0: 0.6, t1: 1.4 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.1, c: 'bump', t0: 0.6, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 12, t0: 1.4, t1: 2.0 },
]);
act('Swords Fall', 2.4, [
  { p: 'SwordCrown', k: 'lift', a: -3.0, c: 'bump', t0: 0.3, t1: 1.6 },
  { p: 'SwordCrown', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 3, t0: 0, t1: 2.2 },
]);
act('Tyrant Roar', 2.4, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.65, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 1.5, t0: 0.3, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 10, t0: 0.5, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0, t1: 2.3 },
]);
// ==== MODEL END
