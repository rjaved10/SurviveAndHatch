// META {"name":"Phoenix","rarity":"Mythic","egg":"Volcano","anim":"Bird","accent":"#ff4a1a","bg":"#1a0806","cam":[0,5.0,21],"look":[0,4.6,0]}
// ==== MODEL START
// PHOENIX (MYTHIC, menacing): the INFERNO PHOENIX, hovering mid-rise. A charred crimson war-bird with an obsidian
// breastplate split by molten cracks, a hooked obsidian beak gaping on a white-hot throat, narrow burning gold
// slit eyes under jagged brow plates and a swept-back crest of fire blades and horns. Huge raised wings of
// crimson blade feathers burning away to flame at the tips, a fan of long streamer feathers ending in fire,
// hooked obsidian talons, and a crown of fire blades spinning over its head.
const CHAR = S(0x231616), CHAR2 = S(0x140c0c), CRIM = S(0x8a1a12), CRIM2 = S(0x5e0f0a), EMB = S(0xb8401a);
const OBS = S(0x2b2327), OBS2 = S(0x18131a), DARK = P(0x070303);
const FIRE = G(0xff4a1a), GOLDF = G(0xffb62a), HOT = G(0xfff0b0);
// a flat blade feather from base along dir, its flat face towards upv
const feather = (parent, base, dir, len, wid, mat, upv) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const m = new T.Mesh(blob(wid, 0.07, len / 2, 0), mat);
  const q = loc(parent, base);
  m.position.set(q[0], q[1], q[2]).add(d.clone().multiplyScalar(len / 2));
  const u = V(upv[0], upv[1], upv[2]).normalize();
  const x = new T.Vector3().crossVectors(u, d).normalize();
  const y = new T.Vector3().crossVectors(d, x).normalize();
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, d));
  parent.add(m);
  return m;
};
// a flame tongue: a glowing teardrop + a curling second tongue
const flame = (parent, p, dir, size) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  put(parent, ball(size * 0.5, 1), FIRE, p);
  spike(parent, p, [d.x, d.y, d.z], size * 1.8, size * 0.45, FIRE, 5);
  spike(parent, [p[0] + d.x * size * 0.5, p[1] + d.y * size * 0.5 + size * 0.1, p[2] + d.z * size * 0.5], [d.x + 0.4, d.y, d.z], size * 1.0, size * 0.22, GOLDF, 4);
};
// ---- BODY: a hunched, forward-leaning war-bird torso
const BC = [0, 4.3, 0.15];
put(root, blob(1.05, 1.35, 1.1, 2), CRIM, BC, [-0.3, 0, 0]);
put(root, blob(0.9, 0.9, 0.9, 1), CHAR, [0, 5.15, -0.3]); // shoulders
// obsidian breastplate with molten cracks
put(root, blob(0.85, 1.1, 0.45, 1), OBS, [0, 4.35, -0.75], [-0.3, 0, 0]);
[[-0.4, 5.1, -1.0], [-0.1, 4.6, -1.15], [-0.35, 4.05, -1.05], [0.05, 3.55, -0.85]].forEach((p, i, a) => { if (i) limb(root, a[i - 1], p, 0.07, 0.06, FIRE, 4); });
[[0.45, 5.0, -1.0], [0.2, 4.45, -1.15], [0.4, 3.95, -1.0]].forEach((p, i, a) => { if (i) limb(root, a[i - 1], p, 0.06, 0.05, GOLDF, 4); });
put(root, ball(0.22, 1), HOT, [0, 4.6, -1.18]); // a burning heart-gem
// layered breast + back feathers
for (let r = 0; r < 3; r++) for (let k = -2; k <= 2; k++) {
  feather(root, [k * 0.38, 4.0 - r * 0.45, -0.55 + Math.abs(k) * 0.2 + r * 0.15], [k * 0.15, -1, -0.15], 0.85, 0.24, (k + r) % 2 ? CRIM2 : CRIM, [0, 0.2, -1]);
}
for (let k = -2; k <= 2; k++) feather(root, [k * 0.35, 5.0, 0.6], [k * 0.15, -0.6, 1], 1.1, 0.26, k % 2 ? CHAR : CRIM2, [0, 1, 0.3]);
// ---- TALONS: hanging, hooked obsidian
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.45, 3.45, 0.15], { type: 'leg', phase: sd });
  put(L, blob(0.4, 0.45, 0.42, 1), CRIM2, [sd * 0.45, 3.35, 0.15]);
  limb(L, [sd * 0.45, 3.1, 0.15], [sd * 0.5, 2.25, -0.1], 0.16, 0.12, OBS, 5);
  for (let k = 0; k < 3; k++) put(L, new T.TorusGeometry(0.14, 0.04, 4, 8), EMB, [sd * 0.47, 2.95 - k * 0.22, 0.1 - k * 0.06], [Math.PI / 2, 0, 0]);
  put(L, ball(0.16, 1), OBS2, [sd * 0.5, 2.2, -0.1]);
  [-0.45, 0, 0.45].forEach((a) => {
    const ux = Math.sin(a), uz = -Math.cos(a), b = [sd * 0.5, 2.2, -0.1];
    chain(L, [b, [b[0] + ux * 0.35, 2.05, b[2] + uz * 0.35], [b[0] + ux * 0.55, 1.75, b[2] + uz * 0.5], [b[0] + ux * 0.45, 1.5, b[2] + uz * 0.35]], 0.08, 0.025, OBS2, 4);
  });
  chain(L, [[sd * 0.5, 2.2, -0.1], [sd * 0.5, 2.0, 0.25], [sd * 0.5, 1.75, 0.3]], 0.07, 0.025, OBS2, 4);
});
// ---- TAIL: a fan of long streamer feathers sweeping down + back, each ending in fire
const tail = joint('Tail', [0, 3.5, 0.9], { type: 'move', axis: [1, 0, 0], amp: 0.1, speed: 1.6 });
for (let k = -3; k <= 3; k++) {
  const sx = k * 0.3, len = 3.0 - Math.abs(k) * 0.25;
  const pts = curvePts([[k * 0.12, 3.5, 0.9], [sx, 3.0, 1.9], [sx * 1.4, 2.25 + Math.abs(k) * 0.12, 2.6], [sx * 1.7, 1.75 + Math.abs(k) * 0.2, 2.9 + len * 0.15]], 5);
  chain(tail, pts, 0.2, 0.08, Math.abs(k) % 2 ? CRIM : CRIM2, 5);
  feather(tail, pts[3], [sx * 0.3, -0.35, 1], 1.0, 0.24, EMB, [0, 1, 0]);
  if (k % 2 === 0) flame(tail, pts[pts.length - 1], [sx * 0.2, 0.6, 1], 0.32);
  else spike(tail, pts[pts.length - 1], [sx * 0.2, -0.2, 1], 0.5, 0.1, GOLDF, 4);
}
// ---- WINGS: huge raised V of crimson blade feathers burning to flame at the tips
const WT = {};
[-1, 1].forEach((sd) => {
  const S0 = [sd * 0.75, 5.2, 0.05];
  const W = joint(sd < 0 ? 'WingN' : 'WingP', S0, { type: 'wing', sd });
  const E = [sd * 2.2, 6.1, 0.4], WR = [sd * 3.5, 7.0, 0.25];
  chain(W, [S0, E, WR], 0.42, 0.2, CHAR, 6);
  put(W, ball(0.3, 1), OBS, E);
  spike(W, E, [sd * 0.2, 1, 0.4], 0.55, 0.13, OBS2, 4); // elbow spur
  spike(W, WR, [sd * 0.5, 1, -0.2], 0.75, 0.15, OBS2, 4); // wrist talon
  const up = [0, 0.15, -1];
  for (let k = 0; k < 8; k++) { // primaries fanning out + down from the wrist
    const a = 0.75 - k * 0.24;
    const dir = [sd * Math.cos(a), Math.sin(a), 0.25 + k * 0.05];
    const len = 3.1 - Math.abs(k - 2) * 0.18;
    const base = [WR[0] - sd * k * 0.12, WR[1] - k * 0.12, WR[2] + k * 0.04];
    const d = V(...dir).normalize();
    feather(W, base, dir, len * 0.7, 0.36, k % 2 ? CRIM : CRIM2, up);
    feather(W, [base[0] + d.x * len * 0.55, base[1] + d.y * len * 0.55, base[2] + d.z * len * 0.55], dir, len * 0.45, 0.32, EMB, up);
    limb(W, [base[0] + d.x * len * 0.3, base[1] + d.y * len * 0.3, base[2] + d.z * len * 0.3 - 0.08], [base[0] + d.x * len * 0.95, base[1] + d.y * len * 0.95, base[2] + d.z * len * 0.95 - 0.08], 0.04, 0.03, GOLDF, 3);
    const tip = [base[0] + d.x * len, base[1] + d.y * len, base[2] + d.z * len];
    if (k % 2 === 0) flame(W, tip, [d.x * 0.6, 0.8, 0.2], 0.36);
    if (k === 0) WT[sd] = tip;
  }
  for (let k = 0; k < 6; k++) { // secondaries hanging down off the arm
    const u = (k + 0.5) / 6;
    const base = [S0[0] + (WR[0] - S0[0]) * u, S0[1] + (WR[1] - S0[1]) * u - 0.1, S0[2] + (WR[2] - S0[2]) * u];
    const len = 2.3 - Math.abs(u - 0.6) * 1.2;
    feather(W, base, [sd * 0.15, -1, 0.25], len, 0.32, k % 2 ? CRIM : CHAR, up);
    limb(W, [base[0], base[1] - 0.3, base[2] - 0.09], [base[0] + sd * 0.1, base[1] - len * 0.9, base[2] + len * 0.2 - 0.09], 0.035, 0.03, FIRE, 3);
  }
});
// ---- HEAD: obsidian-helmed raptor head, hooked beak gaping on a white-hot throat, burning slit eyes, fire crest
const head = joint('Head', [0, 5.55, -0.55], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 1.0 });
limb(head, [0, 5.3, -0.4], [0, 5.95, -0.95], 0.55, 0.45, CRIM, 7); // neck
const HC = [0, 6.15, -1.1];
put(head, blob(0.58, 0.55, 0.68, 2), CRIM, HC);
put(head, blob(0.6, 0.3, 0.62, 1), OBS, [0, 6.48, -1.2]); // helm cap
const bk = curvePts([[0, 6.2, -1.6], [0, 6.12, -2.15], [0, 5.85, -2.55], [0, 5.45, -2.6]], 6);
chain(head, bk, 0.36, 0.05, OBS, 6);
put(head, blob(0.24, 0.1, 0.5, 1), OBS2, [0, 5.72, -1.95], [0.35, 0, 0]); // lower beak, gaping
put(head, box(0.3, 0.08, 0.55), HOT, [0, 5.88, -1.85], [0.2, 0, 0]); // white-hot throat light
put(head, blob(0.2, 0.15, 0.2, 1), FIRE, [0, 5.9, -1.5]);
limb(head, [0, 6.32, -1.75], [0, 6.05, -2.35], 0.035, 0.03, FIRE, 3); // a crack down the beak
[-1, 1].forEach((sd) => {
  styledEye('slit', head, [sd * 0.38, 6.28, -1.58], [sd * 0.55, 0.05, -1], 0.24, 0xffc23a, OBS2);
  spike(head, [sd * 0.42, 6.5, -1.45], [sd * 0.7, 0.35, 0.7], 0.6, 0.11, OBS2, 4); // brow horn
  // swept-back crest: blades of fire + obsidian horns
  for (let k = 0; k < 3; k++) spike(head, [sd * (0.2 + k * 0.08), 6.6 - k * 0.1, -1.0 + k * 0.25], [sd * 0.3, 0.7 - k * 0.15, 1], 1.3 - k * 0.2, 0.16, k % 2 ? GOLDF : FIRE, 4);
  chain(head, curvePts([[sd * 0.4, 6.55, -0.9], [sd * 0.7, 7.0, -0.55], [sd * 0.75, 7.35, -0.05]], 4), 0.13, 0.04, OBS2, 5);
});
spike(head, [0, 6.75, -1.05], [0, 0.8, 1], 1.5, 0.2, FIRE, 4);
// ---- CROWN OF FIRE BLADES spinning over its head
const CC = [0, 7.75, -0.7];
const crown = joint('Crown', CC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.6 });
const cr = new T.TorusGeometry(0.95, 0.07, 4, 16); cr.rotateX(Math.PI / 2);
put(crown, cr, OBS, CC);
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2;
  const b = [CC[0] + Math.cos(a) * 0.95, CC[1], CC[2] + Math.sin(a) * 0.95];
  spike(crown, b, [Math.cos(a) * 0.5 - Math.sin(a) * 0.5, 1, Math.sin(a) * 0.5 + Math.cos(a) * 0.5], 0.85, 0.16, k % 2 ? GOLDF : FIRE, 4);
  put(crown, ball(0.1, 1), HOT, b);
}
// ---- VFX
root.updateMatrixWorld(true);
fx('WingN', WT[-1], 'flame', { rate: 16, size: [0.55, 0.05], color: 0xff4a1a, color2: 0xffc23a, light: 6 });
fx('WingP', WT[1], 'flame', { rate: 16, size: [0.55, 0.05], color: 0xff4a1a, color2: 0xffc23a });
fx('body', [0, 4.3, 0.1], 'embers', { onPart: true, rate: 16, color: 0xff5a1a, color2: 0xffd36b });
fx('Crown', [CC[0], CC[1] + 0.3, CC[2]], 'sparks', { rate: 10, color: 0xffe08a, color2: 0xff6a1a, light: 4 });
// ---- ITS OWN TRICKS
act('Inferno Dive', 2.0, [
  { p: 'body', k: 'lift', a: 1.4, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0.6, t1: 1.6 },
  { p: 'body', k: 'lift', a: -0.6, c: 'bump', t0: 0.9, t1: 1.6 },
  { p: 'WingN', k: 'rot', ax: [0, 1, 0], a: -0.7, c: 'bump', t0: 0.6, t1: 1.6 },
  { p: 'WingP', k: 'rot', ax: [0, 1, 0], a: 0.7, c: 'bump', t0: 0.6, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0.6, t1: 1.8 },
]);
act('Wing Blaze', 2.2, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'wave', f: 3, t0: 0, t1: 2.0 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'wave', f: 3, t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.4, c: 'wave', f: 3, t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Crown', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
]);
act('Rebirth Spiral', 2.6, [
  { p: 'body', k: 'lift', a: 2.0, c: 'bump', t0: 0, t1: 2.6 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.2, t1: 2.2 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Crown', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 2.6 },
  { p: 'Crown', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 2.6 },
]);
act('Searing Screech', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0, t1: 1.9 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.1, c: 'wave', f: 11, t0: 0.4, t1: 1.7 },
  { p: 'WingN', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'hold', t0: 0, t1: 1.9 },
  { p: 'WingP', k: 'rot', ax: [0, 1, 0], a: -0.5, c: 'hold', t0: 0, t1: 1.9 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0, t1: 1.9 },
]);
// ==== MODEL END
