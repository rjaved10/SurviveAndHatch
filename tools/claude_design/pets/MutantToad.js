// META {"name":"Mutant Toad","rarity":"Cosmic","egg":"Wasteland","anim":"Slime","accent":"#ffb01a","bg":"#120a10","cam":[0,3.6,17],"look":[0,2.4,0]}
// ==== MODEL START
// MUTANT TOAD (COSMIC): a squat, bloated wasteland horror. Bruised-purple warty hide studded with GLOWING
// acid pustules, rusted iron plates bolted into its flesh, a ridge of bone spikes and two rusted exhaust
// stacks smoking on its back between swollen glowing toxic sacs. A huge wide head with SIX glowing reptile eyes
// (two on bulging stalks), a gaping jaw of crooked fangs round a molten acid throat, a drooling tongue, and a
// bloated glowing throat sac. Thick splayed legs with clawed webbed feet. Toxic barrels and sludge blobs
// circle it, and a ring of mutant spores spins over its back.
const HIDE = S(0x3a2048), HIDE2 = S(0x26142f), HIDE3 = S(0x4c2a5c), BELLY = S(0x6a6a2c), BELLY2 = S(0x4e4e20);
const RUST = S(0x7a3e18), RUST2 = S(0x52280e), IRON = S(0x3a3a40), BONE = S(0xbfb08a), CLAW = S(0x15101a);
const MOUTH = P(0x0a0408), TOOTH = P(0xd8cfa8), TONGUE = S(0x8a2a5a);
const GA = G(0xffb01a), GM = G(0xff2aa0), GY = G(0xfff07a);
// a glowing pustule sunk into the hide
const pustule = (parent, p, r, mat) => { put(parent, ball(r * 1.25, 0), HIDE3, p); put(parent, ball(r, 1), mat, [p[0], p[1] + r * 0.45, p[2]]); };
// a point on an ellipsoid (centre C, radii R) in direction d
const on = (C, R, d) => { const u = V(d[0], d[1], d[2]).normalize(); return [C[0] + u.x * R[0], C[1] + u.y * R[1], C[2] + u.z * R[2]]; };
// ---- BODY: a squat, bloated dome
const BC = [0, 2.2, 0.45], BR = [2.15, 1.45, 2.05];
put(root, blob(BR[0], BR[1], BR[2], 2), HIDE, BC);
put(root, blob(1.8, 0.7, 1.7, 1), BELLY, [0, 1.15, 0.35]); // pale olive belly
// warts + glowing acid pustules over the back
sphereDirs(40).forEach((d, i) => {
  if (d[1] < 0.15 || d[2] < -0.55) return;
  const p = on(BC, BR, d);
  if (i % 3 === 0) pustule(root, p, 0.17 + (i % 4) * 0.03, i % 2 ? GA : GM);
  else put(root, ball(0.16 + (i % 5) * 0.03, 0), i % 2 ? HIDE3 : HIDE2, p);
});
// rusted iron plates bolted into its flesh, glowing seams
[[-1, 0.55, 0.65, 0.2], [1, 0.6, 0.55, 0.85]].forEach(([sd, y, x, z]) => {
  const p = on(BC, BR, [sd * x, y, z]);
  const m = put(root, box(1.0, 0.12, 0.9), RUST, p);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * x / BR[0], y / BR[1], z / BR[2]).normalize());
  [[-0.35, -0.3], [0.35, -0.3], [-0.35, 0.3], [0.35, 0.3]].forEach(([a, b]) => put(m, ball(0.07, 0), IRON, [a, 0.08, b])); // rivets (local)
  limb(root, [p[0] - sd * 0.4, p[1] - 0.15, p[2] - 0.5], [p[0] - sd * 0.5, p[1] - 0.35, p[2] + 0.45], 0.045, 0.045, GA, 4); // a glowing stitched seam
});
// spine ridge of bone spikes
[[-0.6, 0.7], [0.0, 0.85], [0.6, 0.8], [1.2, 0.65], [1.8, 0.45]].forEach(([z, l], i) => {
  const p = on(BC, BR, [0, 1, z / BR[2] * 1.2]);
  spike(root, [p[0], p[1] - 0.12, p[2]], [0, 1, 0.35], l, 0.18, BONE, 4);
});
// two rusted exhaust stacks + swollen toxic sacs on the back
const STACK = [];
[-1, 1].forEach((sd) => {
  const b = on(BC, BR, [sd * 0.5, 0.85, 0.35]);
  const t = [b[0] + sd * 0.35, b[1] + 1.25, b[2] + 0.35];
  limb(root, [b[0], b[1] - 0.2, b[2]], t, 0.26, 0.22, RUST, 7);
  put(root, new T.CylinderGeometry(0.3, 0.3, 0.12, 7), RUST2, [b[0] + sd * 0.12, b[1] + 0.4, b[2] + 0.12]);
  put(root, new T.TorusGeometry(0.22, 0.07, 4, 10), GA, t, [Math.PI / 2 - 0.25, 0, -sd * 0.25]);
  STACK.push(t);
  const sc = on(BC, BR, [sd * 0.85, 0.5, -0.1]);
  put(root, blob(0.5, 0.45, 0.55, 1), HIDE3, sc);
  put(root, blob(0.36, 0.34, 0.42, 1), GM, [sc[0] + sd * 0.12, sc[1] + 0.12, sc[2]]);
});
// ---- HEAD: wide and flat, six glowing eyes, upper fangs
const HC = [0, 2.4, -1.25];
put(root, blob(1.95, 1.05, 1.35, 2), HIDE, HC);
put(root, blob(1.75, 0.35, 1.0, 1), HIDE2, [0, 1.6, -1.75]); // upper lip overhang
[-1, 1].forEach((sd) => {
  put(root, blob(0.62, 0.6, 0.6, 1), HIDE3, [sd * 1.15, 3.2, -1.55]); // eye bulge
  styledEye('reptile', root, [sd * 1.22, 3.35, -2.05], [sd * 0.35, 0.25, -1], 0.42, 0xffb01a, HIDE2);
  styledEye('reptile', root, [sd * 0.45, 3.1, -2.38], [sd * 0.2, 0.35, -1], 0.22, 0xff2aa0, HIDE2);
  styledEye('reptile', root, [sd * 1.75, 2.45, -2.0], [sd * 0.8, 0.1, -0.6], 0.2, 0xff2aa0, HIDE2);
  for (let k = 0; k < 4; k++) put(root, ball(0.12 + (k % 2) * 0.05, 0), HIDE3, [sd * (0.6 + k * 0.32), 2.75 + (k % 2) * 0.2, -2.45 + k * 0.12]); // face warts
  put(root, box(0.16, 0.06, 0.1), MOUTH, [sd * 0.3, 2.55, -2.58], [0, 0, sd * 0.4]); // nostrils
});
// crooked upper fangs along the lip
for (let i = 0; i <= 10; i++) {
  const t = -1.25 + i * (2.5 / 10);
  spike(root, [Math.sin(t) * 1.6, 1.45, -1.55 - Math.cos(t) * 1.0], [Math.sin(i * 3.1) * 0.2, -1, -0.1], i % 3 === 0 ? 0.55 : 0.32, 0.08, TOOTH, 4);
}
put(root, blob(1.45, 0.4, 0.9, 1), MOUTH, [0, 1.35, -1.45]); // the gape
put(root, blob(0.9, 0.22, 0.6, 1), GA, [0, 1.25, -1.35]); // molten acid throat
// ---- JAW (gapes): wide lower jaw, crooked lower fangs, a bloated glowing throat sac
const jaw = joint('Jaw', [0, 1.45, -0.5], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.2 });
put(jaw, blob(1.85, 0.42, 1.25, 1), HIDE, [0, 0.95, -1.4], [-0.12, 0, 0]);
put(jaw, blob(1.55, 0.25, 1.0, 1), BELLY2, [0, 0.82, -1.35], [-0.12, 0, 0]);
for (let i = 0; i <= 8; i++) {
  const t = -1.15 + i * (2.3 / 8);
  spike(jaw, [Math.sin(t) * 1.5, 1.22, -1.4 - Math.cos(t) * 1.0], [Math.sin(i * 2.3) * 0.25, 1, -0.1], i % 2 ? 0.3 : 0.45, 0.08, TOOTH, 4);
}
put(jaw, blob(0.95, 0.55, 0.8, 1), HIDE3, [0, 0.62, -0.85]); // throat sac skin
put(jaw, blob(0.75, 0.42, 0.62, 1), GM, [0, 0.6, -1.0]); // glowing through it
// the tongue: fat, lolling out over the lip, dripping
const TG = curvePts([[0, 1.25, -1.0], [0, 1.3, -2.0], [0.15, 1.05, -2.6], [0.25, 0.55, -2.75]], 6);
chain(jaw, TG, 0.32, 0.2, TONGUE, 6);
put(jaw, blob(0.28, 0.16, 0.3, 1), GA, [0.25, 0.42, -2.75]); // acid drop on the tip
// ---- LEGS: front legs splayed wide with clawed webbed hands; huge back haunches
[-1, 1].forEach((sd) => {
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 1.6, 1.8, -0.75], { type: 'leg', phase: sd });
  chain(F, [[sd * 1.6, 1.8, -0.75], [sd * 2.6, 1.55, -1.0], [sd * 2.62, 0.35, -1.5]], 0.42, 0.28, HIDE3, 7);
  put(F, blob(0.5, 0.45, 0.5, 1), HIDE, [sd * 2.0, 1.75, -0.85]); // shoulder muscle
  put(F, blob(0.75, 0.2, 0.7, 1), HIDE2, [sd * 2.65, 0.2, -1.65]); // webbed hand
  [-0.55, 0, 0.55].forEach((a) => {
    const b = [sd * 2.65 + Math.sin(a) * 0.55, 0.2, -1.65 - Math.cos(a) * 0.55];
    put(F, ball(0.17, 0), HIDE3, b);
    spike(F, [b[0], 0.18, b[2]], [Math.sin(a), -0.15, -Math.cos(a)], 0.42, 0.11, CLAW, 4);
  });
  pustule(F, [sd * 2.3, 1.55, -1.0], 0.13, GA);
  spike(F, [sd * 2.45, 1.6, -0.95], [sd * 0.7, 0.8, 0.2], 0.55, 0.13, BONE, 4); // elbow spike
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 1.8, 1.9, 1.35], { type: 'leg', phase: -sd });
  put(B, blob(1.0, 1.05, 1.25, 1), HIDE, [sd * 1.95, 1.65, 1.3]); // haunch
  put(B, blob(0.7, 0.32, 1.05, 1), HIDE3, [sd * 2.55, 0.3, 0.7], [0, -sd * 0.4, 0]); // folded shin
  put(B, blob(0.7, 0.16, 0.85, 1), HIDE2, [sd * 2.75, 0.15, -0.05], [0, -sd * 0.35, 0]); // long webbed foot
  [-0.5, -0.15, 0.2, 0.55].forEach((a) => {
    const b = [sd * 2.75 + Math.sin(a + sd * 0.35) * 0.75, 0.15, -0.05 - Math.cos(a + sd * 0.35) * 0.75];
    spike(B, b, [Math.sin(a + sd * 0.35), -0.12, -Math.cos(a + sd * 0.35)], 0.4, 0.1, CLAW, 4);
  });
  pustule(B, on([sd * 1.95, 1.65, 1.3], [1.0, 1.05, 1.25], [sd * 0.6, 0.7, 0.1]), 0.18, GM);
  pustule(B, on([sd * 1.95, 1.65, 1.3], [1.0, 1.05, 1.25], [sd * 0.8, 0.2, 0.5]), 0.14, GA);
});
// ---- TOXIC JUNK (orbits): rusted barrels with glowing bands + sludge blobs
const OC = [0, 2.6, 0.4];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], spin: 0.7 });
const JUNK = [];
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + 0.4, R = 4.1;
  const p = [Math.cos(a) * R, OC[1] + (k % 2 ? 0.7 : -0.2), OC[2] + Math.sin(a) * R];
  JUNK.push(p);
  if (k % 2 === 0) {
    put(orbit, new T.CylinderGeometry(0.38, 0.38, 0.95, 8), k % 4 ? RUST2 : RUST, p, [0.5, a, 0.6]);
    put(orbit, new T.CylinderGeometry(0.4, 0.4, 0.12, 8), GA, p, [0.5, a, 0.6]);
    put(orbit, blob(0.22, 0.12, 0.22, 0), GM, [p[0], p[1] + 0.5, p[2]]); // sludge spilling out
  } else {
    put(orbit, blob(0.36, 0.3, 0.34, 1), GM, p);
    put(orbit, ball(0.14, 0), GY, [p[0] + 0.15, p[1] + 0.2, p[2]]);
    spike(orbit, p, [0, -1, 0], 0.5, 0.12, GM, 4);
  }
}
// ---- SPORE RING (spins) over its back
const SC = [0, 5.3, 0.5];
const halo = joint('Halo', SC, { type: 'move', axis: [0, 1, 0], spin: -1.2 });
const hr = new T.TorusGeometry(1.4, 0.06, 3, 24); hr.rotateX(Math.PI / 2);
put(halo, hr, GA, SC);
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2;
  const p = [SC[0] + Math.cos(a) * 1.4, SC[1] + (k % 2) * 0.25, SC[2] + Math.sin(a) * 1.4];
  put(halo, ball(0.24, 1), k % 2 ? GM : GA, p);
  for (let j = 0; j < 3; j++) spike(halo, p, sphereDirs(3)[j], 0.4, 0.07, GY, 3); // spiky spore
}
// (stand it exactly on the floor)
root.updateMatrixWorld(true);
let DY = 1e9;
{ const v = new T.Vector3(); root.traverse((o) => { if (!o.isMesh) return; const pa = o.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(o.matrixWorld); DY = Math.min(DY, v.y); } }); }
root.children.forEach((o) => { o.position.y -= DY; if (o.userData.joint) o.userData.joint = [o.userData.joint[0], o.userData.joint[1] - DY, o.userData.joint[2]]; });
const Y = (p) => [p[0], p[1] - DY, p[2]];
// ---- VFX
fx('Jaw', Y([0.25, 0.4, -2.75]), 'drip', { color: 0xffb01a, color2: 0xff6a00, rate: 6, light: 5 });
fx('body', Y(STACK[0]), 'smoke', { color: 0x5a4a3a, color2: 0x1e1814, rate: 5 });
fx('body', Y(STACK[1]), 'smoke', { color: 0x5a3a5a, color2: 0x1e1420, rate: 5 });
fx('body', [0, 3.0, 0.4], 'bubbles', { onPart: true, color: 0xff2aa0, color2: 0xffb01a, rate: 8 });
fx('body', [0, 2.2, 0.4], 'aura', { onPart: true, color: 0xffa01a, color2: 0x5a0a3a, rate: 4 });
// ---- ITS OWN TRICKS
act('Toxic Croak', 2.2, [
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 9, t0: 0.4, t1: 1.9 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Halo', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 2.2 },
]);
act('Belly Slam', 2.0, [
  { p: 'body', k: 'lift', a: 2.4, c: 'bump', t0: 0, t1: 1.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0, t1: 1.2 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 11, t0: 1.2, t1: 2.0 },
  { p: 'Orbit', k: 'lift', a: -0.8, c: 'bump', t0: 1.1, t1: 2.0 },
]);
act('Acid Spit', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.6, t1: 1.3 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.55, t1: 1.4 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0.6, t1: 1.2 },
]);
act('Mutate Frenzy', 2.4, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.2, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.6, c: 'wave', f: 3, t0: 0, t1: 2.4 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'wave', f: 5, t0: 0, t1: 2.4 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
]);
// ==== MODEL END
