// META {"name":"Abyss Warlord","rarity":"Mythic","egg":"Raid","anim":"Bear","accent":"#ff2a3a","bg":"#0a0610","cam":[0,6.4,30],"look":[0,5.0,-0.6]}
// ==== MODEL START
// SHADOW KING (MYTHIC RAID BOSS): a tyrant beast-king of the dark. A towering black lion-bear with high hunched
// shoulders and its head thrust low and forward, wreathed in a huge mane of shadow tendrils tipped with crimson
// fire. SIX narrow crimson eyes glare from a skull-like face under a heavy brow, its jaws gape on rows of fangs
// and a burning throat, and a black-and-gold crown of blades is fixed to its skull. Black-iron armour with violet
// runes, bone SKULL pauldrons with burning sockets, a tattered royal cape of deep purple and gold trailing behind,
// long black claws, a spiked tail-blade, and a floating ring of swords - the crown of its fallen enemies - turning
// above it.
const FUR = S(0x15121c), FUR2 = S(0x0c0a10), FUR3 = S(0x241e30), ARM = S(0x221a2e), ARM2 = S(0x120e18);
const ROY = S(0x3a1450), ROY2 = S(0x24082f), GLD = S(0xb08a2a), GLD2 = S(0x7a5a18), BONE = S(0xcfc6b0), BONE2 = S(0x9a907a);
const FANG = S(0xe8e0d0), CLAW = S(0x08060c), STEEL = S(0x5a5a6a), DARK = P(0x030205);
const CRIM = G(0xff2a3a), CRIM2 = G(0xffb0b8), VIO = G(0xb04bff);
// point on an ellipsoid (centre c, radii r) in direction d
const on = (c, r, d, out) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const n = V(u.x / r[0], u.y / r[1], u.z / r[2]).normalize();
  const o = out || 0;
  return [c[0] + u.x * r[0] + n.x * o, c[1] + u.y * r[1] + n.y * o, c[2] + u.z * r[2] + n.z * o];
};
const rune = (parent, pts) => chain(parent, pts, 0.07, 0.06, VIO, 3);
// a shadow tendril: a curving dark spike tipped with crimson fire
const tendril = (parent, a, mid, b, r, mat) => {
  const pts = curvePts([a, mid, b], 4);
  chain(parent, pts, r, r * 0.35, mat, 5);
  const d = V(b[0] - pts[3][0], b[1] - pts[3][1], b[2] - pts[3][2]).normalize();
  spike(parent, b, [d.x, d.y, d.z], r * 2.6, r * 0.45, CRIM, 4);
};
// ---- BODY: a long powerful beast with high hunched shoulders
const BC = [0, 4.5, 0.6], BR = [1.9, 1.7, 2.6];
put(root, blob(BR[0], BR[1], BR[2], 2), FUR, BC);
const SH = [0, 5.5, -1.3], SR = [2.05, 1.85, 1.6];
put(root, blob(SR[0], SR[1], SR[2], 1), FUR3, SH);
put(root, blob(1.5, 0.7, 2.1, 1), FUR2, [0, 3.1, 0.5]); // belly
// BLACK-IRON ARMOUR: a spined back plate + flank plates with violet runes
put(root, blob(2.0, 0.6, 1.7, 1), ARM, [0, 5.95, 0.6]);
for (let k = 0; k < 5; k++) spike(root, [0, 6.35 - k * 0.12, -0.6 + k * 0.6], [0, 1, 0.4], 1.3 - k * 0.12, 0.28, ARM2, 4);
[-1, 1].forEach((sd) => {
  const pl = put(root, box(0.2, 1.4, 2.4), ARM, [sd * 1.9, 4.75, 0.7], [0, 0, sd * 0.18]);
  rune(root, [[sd * 2.04, 5.3, 0.7], [sd * 2.06, 4.85, 1.2], [sd * 2.06, 4.4, 0.7], [sd * 2.06, 4.85, 0.2], [sd * 2.04, 5.3, 0.7]]); // a diamond sigil
  put(root, ball(0.14, 1), CRIM, [sd * 2.08, 4.85, 0.7]);
  rune(root, [[sd * 2.04, 5.0, -0.35], [sd * 2.04, 4.6, -0.35]]); rune(root, [[sd * 2.04, 5.0, 1.75], [sd * 2.04, 4.6, 1.75]]);
  put(root, box(0.22, 0.16, 2.45), GLD2, [sd * 1.82, 5.4, 0.7], [0, 0, sd * 0.18]);
});
// ---- THE ROYAL CAPE: deep purple with gold trim, draped from the shoulders, tattered at the hem
const CAPE = [];
const panel = (A, B, w, mat, ry) => {
  const d = V(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
  const pn = put(root, box(w, d.length() + 0.15, 0.12), mat, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2]);
  pn.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
  pn.rotateY(ry);
};
[-3, -2, -1, 1, 2, 3].forEach((k) => { // (a slit up the middle for the tail)
  const a = k * 0.36 - Math.sign(k) * 0.1, sx = Math.sin(a);
  const top = [sx * 2.0, 6.95 - Math.abs(k) * 0.2, -0.5 + Math.abs(k) * 0.1];
  const mid = [sx * 2.2, 6.75 - Math.abs(k) * 0.35, 2.55 - Math.abs(k) * 0.2];
  const bot = [sx * 2.55, 1.3 + Math.abs(k) * 0.3, 4.3 - Math.abs(k) * 0.35];
  const m = k % 2 ? ROY : ROY2;
  panel(top, mid, 0.95, m, -a);
  panel(mid, bot, 1.0, m, -a);
  spike(root, bot, [sx * 0.2, -1, 0.35], 0.6 + (k % 2 ? 0.25 : 0), 0.34, m, 4); // tattered hem point
  CAPE.push(bot);
});
for (let i = 0; i < CAPE.length - 1; i++) if (i !== 2) limb(root, [CAPE[i][0], CAPE[i][1] + 0.45, CAPE[i][2] + 0.1], [CAPE[i + 1][0], CAPE[i + 1][1] + 0.45, CAPE[i + 1][2] + 0.1], 0.08, 0.08, GLD, 4);
const clasp = [0, 6.75, -0.55];
const cl = put(root, new T.TorusGeometry(2.0, 0.14, 4, 16, Math.PI), GLD, clasp); cl.rotation.set(Math.PI / 2 - 0.25, 0, Math.PI);
// ---- SKULL PAULDRONS: great bone skulls with burning sockets on black-iron plates
[-1, 1].forEach((sd) => {
  const P0 = [sd * 2.15, 6.35, -1.45];
  put(root, blob(1.05, 0.6, 1.1, 0), ARM, P0, [0, 0, -sd * 0.35]);
  put(root, blob(1.1, 0.2, 1.15, 1), GLD2, [sd * 2.3, 5.85, -1.45], [0, 0, -sd * 0.45]);
  const SK = [sd * 2.55, 6.7, -1.9];
  put(root, blob(0.62, 0.58, 0.62, 1), BONE, SK);
  put(root, box(0.6, 0.3, 0.45), BONE2, [SK[0], SK[1] - 0.45, SK[2] - 0.2]); // skull jaw
  [-1, 1].forEach((s2) => {
    put(root, box(0.26, 0.18, 0.2), DARK, [SK[0] + s2 * 0.22, SK[1] + 0.05, SK[2] - 0.52], [0, 0, s2 * 0.35]);
    put(root, box(0.16, 0.06, 0.08), CRIM, [SK[0] + s2 * 0.22, SK[1] + 0.03, SK[2] - 0.62], [0, 0, s2 * 0.35]);
  });
  for (let k = 0; k < 4; k++) spike(root, [SK[0] + (k - 1.5) * 0.12, SK[1] - 0.58, SK[2] - 0.42], [0, -1, -0.1], 0.15, 0.04, BONE, 3);
  spike(root, [sd * 2.75, 7.0, -1.4], [sd * 0.6, 1, 0.3], 1.1, 0.22, ARM2, 4);
  spike(root, [sd * 2.95, 6.4, -0.9], [sd * 1, 0.4, 0.3], 0.9, 0.2, ARM2, 4);
});
// ---- MANE: a huge ruff of shadow tendrils round the neck, crimson-tipped
for (let k = 0; k < 14; k++) {
  const a = (k / 14) * Math.PI * 2;
  const c = [0, 5.6, -2.35], r0 = 1.25;
  const s = [Math.cos(a) * r0, c[1] + Math.sin(a) * r0 * 0.95, c[2]];
  const len = 1.9 + (k % 2) * 0.5;
  tendril(root, s, [s[0] + Math.cos(a) * len * 0.5, s[1] + Math.sin(a) * len * 0.45, c[2] + 0.6], [s[0] + Math.cos(a) * len * 0.75, s[1] + Math.sin(a) * len * 0.7 + 0.3, c[2] + 1.6], 0.28, k % 2 ? FUR3 : FUR2);
}
// ---- LEGS: thick, black-iron gauntlets with violet runes, long black claws
[[-1.6, 'F', 1.0], [2.0, 'B', 0.9]].forEach(([z, fb, s]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 1.45, xf = sd * 1.75;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 4.3, z], { type: 'leg', phase: fb === 'F' ? sd : -sd });
    put(L, blob(1.05 * s, 1.2, 1.1, 1), FUR, [x, 4.0, z]);
    limb(L, [x, 3.6, z], [xf, 0.6, z - 0.2], 0.8 * s, 0.65 * s, FUR, 8);
    put(L, new T.CylinderGeometry(0.75 * s, 0.82 * s, 1.4, 8), ARM, [xf * 0.98, 1.3, z - 0.15]);
    put(L, new T.CylinderGeometry(0.86 * s, 0.86 * s, 0.16, 8), GLD2, [xf * 0.98, 2.0, z - 0.12]);
    rune(L, [[xf * 0.98 - 0.25, 1.75, z - 0.95], [xf * 0.98, 1.3, z - 1.0], [xf * 0.98 + 0.25, 0.85, z - 0.93]]);
    spike(L, [xf * 0.98 + sd * 0.7, 1.7, z - 0.15], [sd, 0.4, 0], 0.7, 0.17, ARM2, 4);
    put(L, blob(0.95 * s, 0.4, 1.05, 1), FUR2, [xf, 0.38, z - 0.45]); // paw
    [-1.5, -0.5, 0.5, 1.5].forEach((c) => {
      const b = [xf + c * 0.34 * s, 0.32, z - 1.3];
      chain(L, [b, [b[0] + c * 0.05, 0.3, b[2] - 0.45], [b[0] + c * 0.07, 0.04, b[2] - 0.75]], 0.14, 0.03, CLAW, 4);
    });
  });
});
// ---- TAIL: long and lashing, ending in a spiked blade wreathed in violet
const tail = joint('Tail', [0, 4.9, 3.1], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 1.3 });
const tp = curvePts([[0, 4.9, 3.1], [0, 5.5, 4.1], [0, 5.0, 5.0], [0, 4.2, 5.6]], 6);
chain(tail, tp, 0.45, 0.18, FUR, 6);
for (let i = 1; i < tp.length - 1; i += 2) spike(tail, tp[i], [0, 1, 0.3], 0.55, 0.15, ARM2, 4);
const TT = tp[tp.length - 1];
spike(tail, TT, [0, -0.4, 1], 1.4, 0.32, STEEL, 4);
[-1, 1].forEach((sd) => spike(tail, TT, [sd * 1, 0.2, 0.4], 0.7, 0.17, STEEL, 4));
limb(tail, TT, [TT[0], TT[1] - 0.5, TT[2] + 1.25], 0.06, 0.04, VIO, 3);
// ---- HEAD (low and forward): a skull-like lion face, gaping fanged jaws, SIX crimson eyes, a fixed crown of blades
const head = joint('Head', [0, 5.6, -2.5], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 0.9 });
const HC = [0, 5.55, -3.35];
put(head, blob(1.15, 1.05, 1.15, 2), FUR3, HC);
put(head, blob(0.8, 0.6, 0.85, 1), FUR, [0, 5.15, -4.35]); // heavy muzzle
put(head, blob(0.3, 0.14, 0.18, 1), DARK, [0, 5.5, -5.1], [0.3, 0, 0]); // nose
put(head, box(0.3, 0.16, 0.9), FUR2, [0, 5.75, -4.7], [0.35, 0, 0]); // nose ridge
put(head, blob(0.8, 0.28, 0.85, 1), FUR2, [0, 4.15, -4.15], [-0.4, 0, 0]); // dropped jaw
put(head, box(1.1, 0.14, 1.0), CRIM, [0, 4.45, -4.15], [-0.25, 0, 0]); // burning maw
put(head, blob(0.55, 0.32, 0.4, 1), CRIM2, [0, 4.6, -3.5]);
put(head, box(1.9, 0.38, 0.6), ARM, [0, 6.12, -4.0], [0.3, 0, 0]); // heavy brow
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) {
    spike(head, [sd * (0.62 - k * 0.1), 4.68, -3.95 - k * 0.3], [0, -1, -0.1], k === 0 ? 0.75 : 0.42, k === 0 ? 0.13 : 0.08, FANG, 4);
    spike(head, [sd * (0.55 - k * 0.1), 4.2 - k * 0.12, -3.9 - k * 0.28], [0, 1, 0.1], k === 0 ? 0.55 : 0.32, 0.08, FANG, 4);
  }
  // six eyes: three a side, stepping back along the brow
  [[0.48, 5.78, -4.45, 0.36], [0.88, 5.98, -4.05, 0.3], [1.1, 5.6, -3.65, 0.26]].forEach(([x, y, z, r]) => styledEye('slit', head, [sd * x, y, z], [sd * 0.5, 0.05, -1], r, 0xff2a3a, ARM2));
  put(head, box(0.5, 0.08, 0.1), FUR2, [sd * 0.38, 5.55, -4.95], [0.3, 0, sd * 0.45]); // snarl crease
  // swept-back horns under the crown
  chain(head, curvePts([[sd * 0.85, 6.2, -3.3], [sd * 1.5, 6.5, -2.9], [sd * 1.9, 6.4, -2.2], [sd * 2.0, 6.9, -1.7]], 5), 0.26, 0.06, ARM2, 5);
});
// the fixed crown of blades on its skull
const CR = [0, 6.55, -3.3];
const crg = new T.TorusGeometry(0.9, 0.16, 4, 12); crg.rotateX(Math.PI / 2 - 0.3);
put(head, crg, GLD, CR);
for (let k = 0; k < 7; k++) {
  const a = Math.PI * (0.05 + 0.9 * k / 6) + Math.PI;
  const b = [Math.cos(a) * 0.9, CR[1] - Math.sin(a) * 0.27, CR[2] + Math.sin(a) * 0.86];
  spike(head, b, [Math.cos(a) * 0.2, 1, Math.sin(a) * 0.2], k === 3 ? 1.3 : 0.9, 0.16, k % 2 ? ARM2 : GLD, 4);
  if (k % 2 === 0) put(head, ball(0.12, 1), CRIM, [b[0], b[1] + 0.15, b[2] - 0.05]);
}
// ---- THE FLOATING SWORD-CROWN: a ring of fallen enemies' swords, blades down, turning above it
const FC = [0, 9.6, -1.2];
const crown = joint('SwordCrown', FC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.7 });
const fr = new T.TorusGeometry(2.2, 0.1, 4, 24); fr.rotateX(Math.PI / 2);
put(crown, fr, GLD, FC);
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2, p = [Math.cos(a) * 2.2, FC[1], FC[2] + Math.sin(a) * 2.2];
  put(crown, box(0.22, 1.5, 0.06), STEEL, [p[0], p[1] - 0.45, p[2]], [0, -a, 0]); // blade (down)
  spike(crown, [p[0], p[1] - 1.2, p[2]], [0, -1, 0], 0.35, 0.13, STEEL, 4);
  put(crown, box(0.7, 0.12, 0.14), k % 2 ? GLD : GLD2, [p[0], p[1] + 0.35, p[2]], [0, -a, 0]); // crossguard
  limb(crown, [p[0], p[1] + 0.4, p[2]], [p[0], p[1] + 0.85, p[2]], 0.07, 0.07, ARM2, 4); // grip
  put(crown, ball(0.12, 1), k % 2 ? CRIM : VIO, [p[0], p[1] + 0.92, p[2]]); // pommel gem
}
// ---- VFX
fx('body', [0, 6.0, -1.8], 'souls', { onPart: true, rate: 9, color: 0xb04bff, color2: 0x3a0a6a });
fx('body', [0, 0.4, 0.4], 'smoke', { rate: 6, size: [0.8, 2.4], color: 0x1a1022, color2: 0x050308 });
fx('Head', [0, 4.45, -4.7], 'flame', { rate: 16, size: [0.55, 0.05], color: 0xff2a3a, color2: 0xff8a5a, light: 7 });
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
