// META {"name":"Galaxy Unicorn","rarity":"Mythic","egg":"Cosmic","anim":"Unicorn","accent":"#ff4fd8","bg":"#070820","cam":[0,4.6,19],"look":[0,3.8,-0.3]}
// ==== MODEL START
// GALAXY UNICORN (MYTHIC, menacing): the VOID STALLION. A towering black-navy warhorse whose hide is split by
// glowing magenta + cyan nebula rifts, clad in star-forged violet barding engraved with glowing constellations. A
// long spiral horn of blazing star-crystal, a mane and tail of jagged crystal shards lit with stars, narrow
// glowing almond eyes under armoured brows, a snarling muzzle of fangs with burning nostrils, hooves ringed in
// cyan fire, and a tilted ring of dark planets + star shards orbiting it.
const HIDE = S(0x141a3a), HIDE2 = S(0x0c1028), HIDE3 = S(0x1e2650), BARD = S(0x2a2050), BARD2 = S(0x1a1436);
const CRY = S(0x3a3a8a), CRY2 = S(0x5a3aa8), HOOF = S(0x0a0a14), FANG = S(0xe6e0ff), DARK = P(0x04040c);
const PLN = S(0x2a1a4a), PLN2 = S(0x1a3a5a);
const MAG = G(0xff4fd8), CYN = G(0x4ff0ff), STAR = G(0xfff6ff), VIO = G(0x9a5cff);
// point on an ellipsoid (centre c, radii r) in direction d
const on = (c, r, d, out) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const n = V(u.x / r[0], u.y / r[1], u.z / r[2]).normalize();
  const o = out || 0;
  return [c[0] + u.x * r[0] + n.x * o, c[1] + u.y * r[1] + n.y * o, c[2] + u.z * r[2] + n.z * o];
};
// a glowing rift across a surface: a chain through surface points
const rift = (parent, c, r, ds, mat, w) => chain(parent, ds.map((d) => on(c, r, d, 0.02)), w, w * 0.7, mat, 4);
// a constellation: star dots joined by thin lines
const constellation = (parent, pts) => {
  pts.forEach((p, i) => { put(parent, ball(i % 2 ? 0.09 : 0.12, 1), STAR, p); if (i) limb(parent, pts[i - 1], p, 0.025, 0.025, VIO, 3); });
};
// a jagged crystal shard with a star at its root
const shard = (parent, at, dir, len, rad, k) => {
  spike(parent, at, dir, len, rad, k % 2 ? CRY : CRY2, 4);
  spike(parent, at, dir, len * 1.08, rad * 0.4, k % 3 === 0 ? MAG : CYN, 4);
};
// ---- BODY: a tall warhorse barrel with a deep chest
const BC = [0, 3.25, 0.3], BR = [1.1, 1.0, 1.85];
put(root, blob(BR[0], BR[1], BR[2], 2), HIDE, BC);
const CC = [0, 3.45, -1.15], CR = [1.05, 1.15, 0.95];
put(root, blob(CR[0], CR[1], CR[2], 1), HIDE, CC);
put(root, blob(0.8, 0.4, 1.4, 1), HIDE2, [0, 2.45, 0.2]);
[-1, 1].forEach((sd) => put(root, blob(0.65, 0.85, 0.85, 1), HIDE3, [sd * 0.55, 3.1, 1.45])); // haunches
// nebula rifts across the hide
[-1, 1].forEach((sd) => {
  rift(root, BC, BR, [[sd, -0.3, -0.5], [sd * 0.9, 0.0, -0.1], [sd * 0.95, -0.2, 0.3], [sd * 0.85, 0.15, 0.7]], MAG, 0.08);
  rift(root, BC, BR, [[sd * 0.9, 0.0, -0.1], [sd * 0.7, 0.55, 0.05]], CYN, 0.06);
  rift(root, CC, CR, [[sd * 0.6, -0.5, -0.6], [sd * 0.9, -0.1, -0.3], [sd * 0.8, 0.3, -0.5]], CYN, 0.07);
});
// STAR-FORGED BARDING: a saddle plate + crupper + flank plates engraved with glowing constellations
put(root, blob(1.18, 0.4, 1.15, 1), BARD, [0, 4.0, 0.25]);
put(root, blob(1.05, 0.35, 0.8, 1), BARD2, [0, 3.9, 1.5]);
[-1, 1].forEach((sd) => {
  const pl = put(root, box(0.14, 1.0, 1.6), BARD, [sd * 1.12, 3.35, 0.3], [0, 0, sd * 0.2]);
  put(root, box(0.16, 0.12, 1.65), BARD2, [sd * 1.08, 3.85, 0.3], [0, 0, sd * 0.2]);
  constellation(root, [[sd * 1.24, 3.55, -0.3], [sd * 1.26, 3.25, 0.05], [sd * 1.25, 3.45, 0.45], [sd * 1.27, 3.05, 0.75], [sd * 1.25, 2.9, 0.3]]);
  // shoulder pauldrons with blade crests
  put(root, blob(0.6, 0.45, 0.65, 0), BARD, [sd * 0.95, 4.05, -1.2], [0, 0, -sd * 0.45]);
  for (let k = 0; k < 3; k++) spike(root, [sd * (1.1 + k * 0.04), 4.3 - k * 0.07, -1.5 + k * 0.32], [sd * 0.7, 1, 0.3], 0.65 - k * 0.12, 0.13, BARD2, 4);
  constellation(root, [[sd * 1.35, 4.05, -1.45], [sd * 1.42, 3.85, -1.15], [sd * 1.35, 3.9, -0.85]]);
});
// chest plate with a star gem
put(root, blob(0.75, 0.75, 0.26, 0), BARD, [0, 3.35, -2.0], [0.15, 0, 0]);
put(root, ball(0.24, 1), MAG, [0, 3.45, -2.2]);
put(root, ball(0.12, 1), STAR, [0, 3.5, -2.38]);
// ---- NECK + MANE: an arched armoured neck, a mane of crystal shards
const np = curvePts([[0, 3.85, -1.35], [0, 4.6, -1.65], [0, 5.15, -2.0]], 4);
chain(root, np, 0.72, 0.55, HIDE, 8);
for (let k = 0; k < 4; k++) put(root, box(0.95 - k * 0.08, 0.14, 0.55), BARD2, [0, 3.95 + k * 0.38, -1.95 - k * 0.1], [0.75, 0, 0]); // throat plates
for (let k = 0; k < 7; k++) {
  const u = k / 6, p = [0, 4.0 + u * 1.45, -1.05 - u * 0.95];
  shard(root, p, [0, 0.7, 1], 1.3 - u * 0.25, 0.22, k);
  [-1, 1].forEach((sd) => shard(root, [sd * 0.25, p[1] - 0.15, p[2] + 0.1], [sd * 0.8, 0.5, 0.9], 0.9 - u * 0.2, 0.16, k + 1));
}
// ---- LEGS: long armoured legs, star-gem knee plates, black hooves ringed in cyan fire
[[-1.25, 'F'], [1.5, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.62, xf = sd * 0.68;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 2.95, z], { type: 'leg', phase: fb === 'F' ? sd : -sd });
    limb(L, [x, 3.0, z], [xf, 1.55, z + (fb === 'B' ? 0.2 : -0.05)], 0.4, 0.3, HIDE, 7);
    limb(L, [xf, 1.55, z + (fb === 'B' ? 0.2 : -0.05)], [xf, 0.45, z], 0.26, 0.24, HIDE, 7);
    put(L, blob(0.34, 0.36, 0.3, 0), BARD, [xf, 1.55, z - 0.22 + (fb === 'B' ? 0.2 : 0)]);
    put(L, ball(0.12, 1), CYN, [xf, 1.55, z - 0.5 + (fb === 'B' ? 0.2 : 0)]);
    spike(L, [xf, 1.65, z - 0.4 + (fb === 'B' ? 0.2 : 0)], [0, 0.6, -1], 0.35, 0.09, BARD2, 4);
    put(L, new T.TorusGeometry(0.34, 0.07, 4, 10), CYN, [xf, 0.55, z], [Math.PI / 2, 0, 0]);
    put(L, new T.CylinderGeometry(0.36, 0.42, 0.45, 8), HOOF, [xf, 0.22, z]);
    // feathered crystal fetlock spurs
    spike(L, [xf, 0.6, z + 0.2], [sd * 0.3, -0.2, 1], 0.4, 0.1, CRY2, 4);
  });
});
// ---- TAIL: a sweeping fall of crystal shards, lit with stars
const tail = joint('Tail', [0, 3.75, 2.05], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 1.6 });
const tp = curvePts([[0, 3.75, 2.05], [0, 3.6, 2.7], [0, 2.85, 3.1], [0, 1.9, 3.15]], 5);
chain(tail, tp, 0.3, 0.12, HIDE2, 6);
tp.forEach((p, i) => { if (i) [-1, 0, 1].forEach((sd) => shard(tail, p, [sd * 0.6, -0.5, 0.8], 0.9 - i * 0.06, 0.17, i + sd + 2)); });
// ---- HEAD: long armoured skull, snarling fanged muzzle, almond eyes, spiral star-crystal horn
const head = joint('Head', [0, 5.0, -1.95], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.3 });
const HC = [0, 5.35, -2.35];
put(head, blob(0.58, 0.62, 0.7, 2), HIDE, HC);
put(head, blob(0.42, 0.44, 0.78, 1), HIDE, [0, 4.85, -3.0], [-0.55, 0, 0]); // long muzzle
put(head, blob(0.38, 0.32, 0.4, 1), HIDE3, [0, 4.5, -3.45]); // nose end
put(head, box(0.5, 0.12, 0.55), MAG, [0, 4.3, -3.35], [-0.5, 0, 0]); // nebula light between the jaws
put(head, blob(0.34, 0.14, 0.42, 1), HIDE2, [0, 4.15, -3.25], [-0.75, 0, 0]); // dropped lower jaw
[-1, 1].forEach((sd) => {
  spike(head, [sd * 0.22, 4.38, -3.6], [0, -1, -0.2], 0.32, 0.07, FANG, 4);
  spike(head, [sd * 0.16, 4.12, -3.5], [0, 1, 0], 0.2, 0.05, FANG, 4);
  put(head, box(0.16, 0.06, 0.1), CYN, [sd * 0.17, 4.6, -3.82], [0.4, 0, -sd * 0.5]); // burning nostrils
  styledEye('slit', head, [sd * 0.45, 5.45, -2.8], [sd * 0.7, 0.05, -1], 0.27, 0xff4fd8, BARD);
  // armoured champron cheek plates
  put(head, box(0.12, 0.5, 0.75), BARD, [sd * 0.55, 5.0, -2.55], [0.3, sd * 0.2, 0]);
  constellation(head, [[sd * 0.63, 5.15, -2.85], [sd * 0.64, 4.95, -2.55], [sd * 0.62, 5.1, -2.3]]);
  // swept-back blade ears
  spike(head, [sd * 0.32, 5.85, -2.15], [sd * 0.3, 1, 0.6], 0.8, 0.17, BARD2, 4);
});
put(head, box(0.6, 0.18, 0.95), BARD, [0, 5.62, -2.75], [-0.55, 0, 0]); // champron
put(head, box(0.85, 0.2, 0.25), BARD2, [0, 5.72, -2.62], [0, 0, 0]); // brow bar
// THE HORN: a long spiral star-crystal horn with a dark twist and a blazing tip
const H0 = [0, 5.85, -2.85], HD = V(0, 1, -0.75).normalize(), HL = 2.6;
spike(head, H0, [HD.x, HD.y, HD.z], HL, 0.3, MAG, 6);
const tw = [];
for (let i = 0; i <= 14; i++) {
  const u = i / 14, r = 0.31 * (1 - u) + 0.02, a = u * Math.PI * 6;
  const side = V(1, 0, 0), up2 = new T.Vector3().crossVectors(HD, side).normalize();
  tw.push([H0[0] + HD.x * HL * u + Math.cos(a) * r * side.x + Math.sin(a) * r * up2.x, H0[1] + HD.y * HL * u + Math.cos(a) * r * side.y + Math.sin(a) * r * up2.y, H0[2] + HD.z * HL * u + Math.cos(a) * r * side.z + Math.sin(a) * r * up2.z]);
}
chain(head, tw.slice(0, 13), 0.08, 0.03, CRY, 4);
put(head, new T.CylinderGeometry(0.33, 0.36, 0.2, 8), BARD2, [H0[0] + HD.x * 0.05, H0[1] + HD.y * 0.05, H0[2] + HD.z * 0.05], [-0.64, 0, 0]);
const HT = [H0[0] + HD.x * HL, H0[1] + HD.y * HL, H0[2] + HD.z * HL];
put(head, ball(0.14, 1), STAR, HT);
// ---- THE ORBIT: dark planets + star shards on a tilted ring circling it
const OC = [0, 3.7, 0.0], OR = 4.3;
const orbit = joint('Orbit', OC, { type: 'move', axis: [0.25, 1, 0.1], amp: 0, speed: 0, spin: 0.9 });
const tilt = (p) => { const v = V(p[0], p[1] - OC[1], p[2] - OC[2]).applyAxisAngle(V(1, 0, 0), -0.1).applyAxisAngle(V(0, 0, 1), 0.28); return [v.x + OC[0], v.y + OC[1], v.z + OC[2]]; };
const ringG = new T.TorusGeometry(OR, 0.05, 4, 36); ringG.rotateX(Math.PI / 2); ringG.rotateX(-0.1); ringG.rotateZ(0.28);
put(orbit, ringG, VIO, OC);
const PL = [];
[[0, 0.42, PLN, MAG], [2.1, 0.3, PLN2, CYN], [4.2, 0.36, PLN, CYN]].forEach(([a, r, m, gm], i) => {
  const p = tilt([Math.cos(a) * OR, OC[1], OC[2] + Math.sin(a) * OR]);
  PL.push(p);
  put(orbit, ball(r, 1), m, p);
  const pr = put(orbit, new T.TorusGeometry(r * 1.6, 0.05, 4, 14), gm, p); pr.rotation.set(1.2, 0.3 * i, 0.4);
});
[1.05, 3.15, 5.25].forEach((a) => {
  const p = tilt([Math.cos(a) * OR, OC[1], OC[2] + Math.sin(a) * OR]);
  spike(orbit, p, [0, 1, 0], 0.5, 0.15, STAR, 4);
  spike(orbit, p, [0, -1, 0], 0.5, 0.15, STAR, 4);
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
