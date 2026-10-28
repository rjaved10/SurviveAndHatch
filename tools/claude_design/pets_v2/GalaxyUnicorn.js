// META {"name":"Galaxy Unicorn","rarity":"Mythic","egg":"Cosmic","anim":"Unicorn","accent":"#ff4fd8","bg":"#070820","cam":[9,6.5,-13.5],"look":[0,3.8,-0.3]}
// ==== MODEL START
// GALAXY UNICORN v3 (Mythic, menacing) - BLOCK BUILT (BLOCK_GUIDE.md, strong-pet rules). The VOID STALLION: a towering
// black-navy block warhorse (chest / barrel / hips) whose hide is split by glowing magenta + cyan nebula rift slabs,
// clad in star-forged violet barding (saddle, crupper, flank plates, bladed pauldrons, a chest plate with a star gem)
// engraved with glowing constellations. A long stepped star-crystal horn wound with a dark crystal spiral, a mane and
// tail of jagged crystal spires with glowing cores, narrow angled glowing slit eyes under armoured brows, a snarling
// muzzle of fangs with burning nostrils, hooves ringed in cyan fire, and a tilted ring of dark planets + star shards.
const HIDE = S(0x141a3a), HIDE2 = S(0x0c1028), HIDE3 = S(0x1e2650), BARD = S(0x2a2050), BARD2 = S(0x1a1436);
const CRY = S(0x3a3a8a), CRY2 = S(0x5a3aa8), HOOF = S(0x0a0a14), FANG = S(0xe6e0ff), DARK = P(0x04040c);
const PLN = S(0x2a1a4a), PLN2 = S(0x1a3a5a);
const MAG = G(0xff4fd8), CYN = G(0x4ff0ff), STAR = G(0xfff6ff), VIO = G(0x9a5cff);
const DIA = [Math.PI / 4, 0, Math.PI / 4];
// a SPIRE: n stacked blocks shrinking along dir from base p (a stepped brick taper: shards, spikes, the horn)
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
const seg = (parent, a, b, w, h, mat) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, h, d.length() + Math.min(w, h) * 0.5), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
};
// a constellation: star blocks joined by thin glowing lines
const constellation = (parent, pts) => pts.forEach((p, i) => {
  put(parent, box(i % 2 ? 0.14 : 0.18, i % 2 ? 0.14 : 0.18, 0.14), STAR, p, [0, 0, Math.PI / 4]);
  if (i) seg(parent, pts[i - 1], p, 0.04, 0.04, VIO);
});
// a jagged crystal shard: a crystal spire with a glowing core tip sunk into its top block (the core used to be a
// second spire the whole length inside it, their bottom faces fighting)
const shard = (parent, at, dir, len, w, k) => {
  spire(parent, k % 2 ? CRY : CRY2, at, w, len, dir, 3);
  const d = V(dir[0], dir[1], dir[2]).normalize();
  spire(parent, k % 3 === 0 ? MAG : CYN, [at[0] + d.x * (len - 0.03), at[1] + d.y * (len - 0.03), at[2] + d.z * (len - 0.03)], w * 0.2, len * 0.13, dir, 1);
};
// ---- BODY: chest / barrel / hips, a darker belly
put(root, box(2.0, 2.1, 1.6), HIDE, [0, 3.4, -1.0]);
put(root, box(1.9, 1.8, 1.6), HIDE, [0, 3.25, 0.5]);
put(root, box(2.0, 1.96, 1.2), HIDE3, [0, 3.37, 1.7]); // (bottom 0.04 up: it shared the barrel's bottom face)
put(root, box(1.4, 0.2, 3.4), HIDE2, [0, 2.36, 0.4]);
// nebula rifts across the hide
[-1, 1].forEach((sd) => {
  seg(root, [sd * 1.02, 2.8, -1.5], [sd * 1.02, 3.3, -1.1], 0.08, 0.1, CYN);
  seg(root, [sd * 1.02, 3.3, -1.1], [sd * 1.02, 3.0, -0.5], 0.08, 0.1, CYN);
  seg(root, [sd * 1.01, 2.7, 1.4], [sd * 1.01, 3.2, 1.8], 0.08, 0.1, MAG);
  seg(root, [sd * 1.01, 3.2, 1.8], [sd * 1.01, 2.9, 2.2], 0.08, 0.1, MAG);
});
// STAR-FORGED BARDING
put(root, box(2.1, 0.35, 1.7), BARD, [0, 4.3, 0.45]);
put(root, box(2.06, 0.3, 1.0), BARD2, [0, 4.45, 1.7]);
[-1, 1].forEach((sd) => {
  put(root, box(0.12, 1.1, 1.7), BARD, [sd * 1.01, 3.55, 0.45]);
  put(root, box(0.16, 0.14, 1.75), BARD2, [sd * 1.05, 4.1, 0.45]);
  constellation(root, [[sd * 1.08, 3.75, -0.1], [sd * 1.08, 3.4, 0.25], [sd * 1.08, 3.6, 0.65], [sd * 1.08, 3.2, 0.95], [sd * 1.08, 3.15, 0.45]]);
  put(root, box(0.55, 0.55, 1.1), BARD, [sd * 0.95, 4.3, -1.1], [0, 0, -sd * 0.4]); // pauldron
  for (let k = 0; k < 3; k++) spire(root, BARD2, [sd * (1.05 + k * 0.04), 4.45 - k * 0.07, -1.45 + k * 0.32], 0.24, 0.7 - k * 0.12, [sd * 0.7, 1, 0.3], 3);
  constellation(root, [[sd * 1.24, 4.2, -1.45], [sd * 1.28, 4.0, -1.1], [sd * 1.24, 4.05, -0.75]]);
});
put(root, box(1.5, 1.4, 0.14), BARD, [0, 3.35, -1.86]); // chest plate + star gem
put(root, box(0.42, 0.42, 0.12), MAG, [0, 3.5, -1.94], [0, 0, Math.PI / 4]);
put(root, box(0.16, 0.16, 0.08), STAR, [0, 3.5, -2.0], [0, 0, Math.PI / 4]);
// ---- NECK + MANE
seg(root, [0, 4.0, -1.2], [0, 5.0, -1.85], 1.2, 1.3, HIDE);
for (let k = 0; k < 3; k++) put(root, box(1.0 - k * 0.08, 0.14, 0.55), BARD2, [0, 3.95 + k * 0.38, -2.0 - k * 0.1], [0.75, 0, 0]); // throat plates
for (let k = 0; k < 7; k++) {
  const u = k / 6, p = [0, 4.35 + u * 1.2, -0.85 - u * 1.0];
  shard(root, p, [0, 0.7, 1], 1.3 - u * 0.25, 0.4 + (k % 2) * 0.04, k); // (neighbours alternate widths: their sides were flush)
  [-1, 1].forEach((sd) => shard(root, [sd * 0.3, p[1] - 0.15, p[2] + 0.1], [sd * 0.8, 0.5, 0.9], 0.9 - u * 0.2, 0.28 + (k % 2) * 0.03, k + 1));
}
// ---- LEGS: long armoured legs (inside the body width), star-gem knee plates, hooves ringed in cyan fire
[[-1.25, 'F'], [1.6, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.6;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 3.0, z], { type: 'leg', phase: fb === 'F' ? sd : -sd });
    put(L, box(0.56, 1.35, 0.62), fb === 'B' ? HIDE3 : HIDE, [x, 2.35, z]);
    put(L, box(0.44, 1.2, 0.44), HIDE, [x, 1.1, z]);
    put(L, box(0.5, 0.45, 0.2), BARD, [x, 1.55, z - 0.28]);
    put(L, box(0.16, 0.16, 0.1), CYN, [x, 1.55, z - 0.42], [0, 0, Math.PI / 4]);
    spire(L, BARD2, [x, 1.7, z - 0.35], 0.14, 0.35, [0, 0.6, -1], 2);
    put(L, box(0.58, 0.12, 0.58), CYN, [x, 0.47, z]); // (between shin + hoof, was round the shin and floating over the hoof)
    put(L, box(0.62, 0.42, 0.66), HOOF, [x, 0.21, z - 0.02]);
    spire(L, CRY2, [x, 0.6, z + 0.2], 0.16, 0.4, [sd * 0.3, -0.2, 1], 2);
  });
});
// ---- TAIL: a sweeping fall of crystal shards
const tail = joint('Tail', [0, 3.75, 2.05], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 1.6 });
const tp = [[0, 3.75, 2.2], [0, 3.6, 2.7], [0, 2.85, 3.1], [0, 1.9, 3.15]];
for (let i = 0; i < 3; i++) seg(tail, tp[i], tp[i + 1], 0.55 - i * 0.1, 0.55 - i * 0.1, HIDE2);
tp.forEach((p, i) => { if (i) [-1, 0, 1].forEach((sd) => shard(tail, p, [sd * 0.6, -0.5, 0.8], 0.95 - i * 0.06, 0.3 + (i % 2) * 0.03, i + sd + 2)); });
// ---- HEAD: long armoured skull, snarling fanged muzzle, slit eyes, the star-crystal horn
const head = joint('Head', [0, 5.0, -1.95], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.3 });
const HC = [0, 5.35, -2.35];
put(head, box(1.1, 1.1, 1.2), HIDE, HC);
put(head, box(0.85, 0.75, 1.15), HIDE, [0, 4.88, -3.0], [-0.55, 0, 0]); // long muzzle
put(head, box(0.75, 0.6, 0.6), HIDE3, [0, 4.5, -3.45]); // nose end
put(head, box(0.5, 0.12, 0.55), MAG, [0, 4.3, -3.35], [-0.5, 0, 0]); // nebula light between the jaws
put(head, box(0.6, 0.2, 0.8), HIDE2, [0, 4.12, -3.25], [-0.75, 0, 0]); // dropped lower jaw
put(head, box(0.36, 0.18, 1.0), BARD, [0, 5.66, -2.75], [-0.55, 0, 0]); // champron
put(head, box(1.0, 0.2, 0.25), BARD2, [0, 5.85, -2.75]); // brow bar
[-1, 1].forEach((sd) => {
  spire(head, FANG, [sd * 0.22, 4.38, -3.6], 0.12, 0.32, [0, -1, -0.2], 2);
  spire(head, FANG, [sd * 0.16, 4.12, -3.5], 0.1, 0.2, [0, 1, 0], 2);
  put(head, box(0.18, 0.08, 0.1), CYN, [sd * 0.18, 4.62, -3.76], [0, 0, -sd * 0.5]); // burning nostrils
  // narrow angled glowing slit eyes under armoured brows
  put(head, box(0.42, 0.2, 0.05), DARK, [sd * 0.36, 5.5, -2.97], [0, 0, sd * 0.35]);
  put(head, box(0.36, 0.08, 0.06), MAG, [sd * 0.36, 5.5, -2.99], [0, 0, sd * 0.35]);
  put(head, box(0.16, 0.04, 0.05), STAR, [sd * 0.36, 5.5, -3.02], [0, 0, sd * 0.35]);
  put(head, box(0.5, 0.14, 0.22), BARD, [sd * 0.36, 5.67, -3.0], [0, 0, sd * 0.45]);
  put(head, box(0.12, 0.6, 0.8), BARD, [sd * 0.59, 5.05, -2.5]); // cheek plates
  constellation(head, [[sd * 0.66, 5.2, -2.8], [sd * 0.66, 4.95, -2.5], [sd * 0.66, 5.15, -2.25]]);
  spire(head, BARD2, [sd * 0.32, 5.85, -2.1], 0.3, 0.85, [sd * 0.3, 1, 0.6], 3); // blade ears
});
// THE HORN: a long stepped star-crystal spire, a dark crystal spiral, a blazing tip
const H0 = [0, 5.85, -2.85], HD = V(0, 1, -0.75).normalize(), HL = 2.6;
spire(head, MAG, H0, 0.55, HL, [HD.x, HD.y, HD.z], 6);
const side = V(1, 0, 0), up2 = new T.Vector3().crossVectors(HD, side).normalize();
for (let i = 1; i < 12; i++) {
  const u = i / 14, r = 0.3 * (1 - u) + 0.07, a = u * Math.PI * 6; // (a little further out: it was sunk into the horn)
  put(head, box(0.12, 0.12, 0.12), CRY, [H0[0] + HD.x * HL * u + Math.cos(a) * r * side.x + Math.sin(a) * r * up2.x, H0[1] + HD.y * HL * u + Math.cos(a) * r * side.y + Math.sin(a) * r * up2.y, H0[2] + HD.z * HL * u + Math.cos(a) * r * side.z + Math.sin(a) * r * up2.z], [a, 0, 0]);
}
spire(head, BARD2, [H0[0] + HD.x * 0.03, H0[1] + HD.y * 0.03, H0[2] + HD.z * 0.03], 0.7, 0.22, [HD.x, HD.y, HD.z], 1); // (a collar, not flush with the horn's base)
const HT = [H0[0] + HD.x * HL, H0[1] + HD.y * HL, H0[2] + HD.z * HL];
put(head, box(0.2, 0.2, 0.2), STAR, HT, DIA);
// ---- THE ORBIT: dark planets + star shards on a tilted ring
const OC = [0, 3.7, 0.0], OR = 4.3;
const orbit = joint('Orbit', OC, { type: 'move', axis: [0.25, 1, 0.1], amp: 0, speed: 0, spin: 0.9 });
const tilt = (p) => { const v = V(p[0], p[1] - OC[1], p[2] - OC[2]).applyAxisAngle(V(1, 0, 0), -0.1).applyAxisAngle(V(0, 0, 1), 0.28); return [v.x + OC[0], v.y + OC[1], v.z + OC[2]]; };
for (let k = 0; k < 36; k++) {
  const a0 = (k / 36) * Math.PI * 2, a1 = ((k + 1) / 36) * Math.PI * 2;
  seg(orbit, tilt([Math.cos(a0) * OR, OC[1], OC[2] + Math.sin(a0) * OR]), tilt([Math.cos(a1) * OR, OC[1], OC[2] + Math.sin(a1) * OR]), 0.07, 0.07, VIO);
}
const PL = [];
[[0, 0.42, PLN, MAG], [2.1, 0.3, PLN2, CYN], [4.2, 0.36, PLN, CYN]].forEach(([a, r, m, gm], i) => {
  const p = tilt([Math.cos(a) * OR, OC[1], OC[2] + Math.sin(a) * OR]);
  PL.push(p);
  // the planet's glowing ring is a square frame ROUND it (was one slab straight through the planet); the planet is
  // turned square to its ring
  const pg = new T.Group(); pg.position.set(...loc(orbit, p)); pg.rotation.set(0.4, 0.3 * i + 0.8, 0.3); orbit.add(pg);
  put(pg, box(r * 1.8, r * 1.8, r * 1.8), m, [0, 0, 0]);
  [-1, 1].forEach((s) => {
    put(pg, box(r * 3.2, 0.08, r * 0.72), gm, [0, 0, s * r * 1.24]);
    put(pg, box(r * 0.72, 0.08, r * 1.76), gm, [s * r * 1.24, 0, 0]);
  });
});
[1.05, 3.15, 5.25].forEach((a) => {
  const p = tilt([Math.cos(a) * OR, OC[1], OC[2] + Math.sin(a) * OR]);
  spire(orbit, STAR, p, 0.26, 0.5, [0, 1, 0], 3);
  spire(orbit, STAR, p, 0.26, 0.5, [0, -1, 0], 3);
});
// ---- VFX
fx('Head', [HT[0], HT[1] + 0.1, HT[2]], 'flame', { rate: 14, size: [0.45, 0.05], color: 0xff4fd8, color2: 0xfff6ff, light: 6 });
fx('body', [0, 3.3, 0.3], 'stars', { onPart: true, rate: 8, color: 0xfff6ff, color2: 0x9fd8ff });
fx('body', [0, 3.3, 0.3], 'aura', { onPart: true, rate: 4, color: 0x9a5cff, color2: 0x1a0a4a });
fx('Orbit', PL[0], 'glitter', { rate: 8, color: 0xff4fd8, color2: 0x4ff0ff, light: 4 });
// ---- ITS OWN TRICKS
act('Nova Rear', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'hold', t0: 0, t1: 1.9 },
  { p: 'body', k: 'lift', a: 1.0, c: 'hold', t0: 0, t1: 1.9 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'wave', f: 2.5, t0: 0.2, t1: 1.8 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -1.0, c: 'wave', f: 2.5, t0: 0.2, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0.1, t1: 1.9 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 11, t0: 1.9, t1: 2.4 },
]);
act('Horn Charge', 1.8, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0.3, t1: 1.6 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'wave', f: 3, t0: 0, t1: 0.8 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0.7, t1: 1.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 1.0, t1: 1.5 },
]);
act('Starfall Stomp', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 12, t0: 0.9, t1: 1.6 },
  { p: 'Orbit', k: 'lift', a: -0.9, c: 'bump', t0: 0.8, t1: 2.0 },
]);
act('Void Toss', 1.8, [
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'wave', f: 2, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 3, t0: 0, t1: 1.6 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 2, c: 'ramp', t0: 0, t1: 1.8 },
]);
// ==== MODEL END
