// META {"name":"Phoenix","rarity":"Mythic","egg":"Volcano","anim":"Bird","accent":"#ff4a1a","bg":"#1a0806","cam":[8,6.4,-15],"look":[0,4.8,0]}
// ==== MODEL START
// PHOENIX v3 (MYTHIC, menacing) - BLOCK BUILT (BLOCK_GUIDE.md): the INFERNO PHOENIX, hovering mid-rise. A charred
// crimson war-bird: a forward-leaning block torso with charred shoulders, an obsidian breastplate split by GLOWING
// molten cracks + a white-hot heart gem, layered crimson feather slabs; a block raptor head under an obsidian helm, a
// stepped hooked obsidian beak gaping on a white-hot throat, narrow burning gold slit eyes under jagged brow slabs +
// brow horns, a swept-back crest of fire planks and obsidian horns. Huge raised wings of crimson plank feathers with
// glowing shafts burning to flame blocks at the tips, a fan of long stepped streamer feathers ending in fire, hooked
// obsidian talons, and a crown of fire blades spinning over its head.
const CHAR = S(0x231616), CHAR2 = S(0x140c0c), CRIM = S(0x8a1a12), CRIM2 = S(0x5e0f0a), EMB = S(0xb8401a);
const OBS = S(0x2b2327), OBS2 = S(0x18131a), DARK = P(0x070303);
const FIRE = G(0xff4a1a), GOLDF = G(0xffb62a), HOT = G(0xfff0b0);
// a block stretched from a to b (links overlap like bricks)
const bar = (parent, a, b, w, h, mat, ext) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, h, d.length() + (ext ?? 0.15)), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
};
// a flat PLANK feather from base along dir: wid wide, th thick, its flat face toward upv
const plank = (parent, base, dir, len, wid, th, mat, upv) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const u = V(upv[0], upv[1], upv[2]).normalize();
  const x = new T.Vector3().crossVectors(u, d).normalize();
  const y = new T.Vector3().crossVectors(d, x).normalize();
  const m = put(parent, box(wid, th, len), mat, [base[0] + d.x * len / 2, base[1] + d.y * len / 2, base[2] + d.z * len / 2]);
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, d));
  return m;
};
// a block FLAME: a glowing block + a stepped tongue + a gold inner tongue, along dir
const flame = (parent, p, dir, s) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  put(parent, box(s, s, s), FIRE, p, [0, Math.PI / 4, 0]);
  bar(parent, p, [p[0] + d.x * s * 1.6, p[1] + d.y * s * 1.6, p[2] + d.z * s * 1.6], s * 0.6, s * 0.6, FIRE, 0).rotateZ(Math.PI / 4);
  bar(parent, [p[0] + d.x * s * 1.2, p[1] + d.y * s * 1.2, p[2] + d.z * s * 1.2], [p[0] + d.x * s * 2.3, p[1] + d.y * s * 2.3, p[2] + d.z * s * 2.3], s * 0.32, s * 0.32, GOLDF, 0).rotateZ(Math.PI / 4);
  put(parent, box(s * 0.4, s * 0.4, s * 0.4), HOT, [p[0] + d.x * s * 0.3, p[1] + d.y * s * 0.3 + s * 0.2, p[2] + d.z * s * 0.3]);
};
// ---- BODY: a hunched, forward-leaning war-bird torso
put(root, box(1.9, 2.3, 1.9), CRIM, [0, 4.3, 0.15], [-0.3, 0, 0]);
put(root, box(2.0, 0.9, 1.7), CHAR, [0, 5.2, -0.15], [-0.3, 0, 0]); // charred shoulders
put(root, box(1.5, 0.8, 1.4), CRIM2, [0, 3.2, 0.45], [-0.3, 0, 0]); // lower belly
// obsidian breastplate with glowing molten cracks + a white-hot heart gem
put(root, box(1.5, 1.9, 0.3), OBS, [0, 4.4, -0.85], [-0.3, 0, 0]);
[[[-0.45, 5.1, -1.24], [-0.15, 4.65, -1.12]], [[-0.15, 4.65, -1.12], [-0.4, 4.1, -0.96]], [[-0.4, 4.1, -0.96], [-0.1, 3.65, -0.82]],
 [[0.45, 5.0, -1.21], [0.2, 4.5, -1.07]], [[0.2, 4.5, -1.07], [0.42, 3.95, -0.92]]].forEach(([a, b], i) => bar(root, a, b, 0.09, 0.09, i < 3 ? FIRE : GOLDF, 0.05));
put(root, box(0.36, 0.36, 0.36), HOT, [0, 4.55, -1.06], [-0.3, Math.PI / 4, 0]);
// layered crimson feather slabs down the sides + back
[-1, 1].forEach((sd) => [0, 1, 2].forEach((r) => put(root, box(0.14, 0.75, 1.4 - r * 0.2), r % 2 ? CRIM2 : CRIM, [sd * (0.98 + r * 0.04), 4.75 - r * 0.6, 0.25 + r * 0.15], [-0.3, 0, sd * 0.06])));
[-0.5, 0, 0.5].forEach((x, i) => plank(root, [x, 5.0, 0.85], [x * 0.3, -0.6, 1], 1.3, 0.42, 0.1, i % 2 ? CHAR : CRIM2, [0, 1, 0.3]));
// ---- TALONS: hanging, hooked obsidian
[-1, 1].forEach((sd) => {
  const x = sd * 0.48;
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.48, 3.7, 0.2], { type: 'leg', phase: sd });
  put(L, box(0.75, 0.8, 0.8), CRIM2, [x, 3.3, 0.2]);
  bar(L, [x, 3.0, 0.15], [x, 2.25, -0.1], 0.3, 0.3, OBS);
  [0, 1, 2].forEach((k) => put(L, box(0.38, 0.08, 0.38), EMB, [x, 2.9 - k * 0.22, 0.12 - k * 0.07], [-0.3, 0, 0]));
  put(L, box(0.38, 0.3, 0.38), OBS2, [x, 2.15, -0.1]);
  [-0.45, 0, 0.45].forEach((a) => {
    const ux = Math.sin(a), uz = -Math.cos(a);
    bar(L, [x, 2.1, -0.1], [x + ux * 0.45, 1.95, -0.1 + uz * 0.45], 0.14, 0.14, OBS2);
    bar(L, [x + ux * 0.45, 1.95, -0.1 + uz * 0.45], [x + ux * 0.5, 1.55, -0.1 + uz * 0.4], 0.1, 0.1, OBS2, 0.05);
  });
  bar(L, [x, 2.1, -0.1], [x, 1.8, 0.3], 0.12, 0.12, OBS2);
});
// ---- TAIL: a fan of long stepped streamer feathers sweeping down + back, each ending in fire
const tail = joint('Tail', [0, 3.5, 0.9], { type: 'move', axis: [1, 0, 0], amp: 0.1, speed: 1.6 });
for (let k = -3; k <= 3; k++) {
  const sx = k * 0.3, a = Math.abs(k);
  const pts = [[k * 0.12, 3.5, 0.9], [sx, 3.0, 1.9], [sx * 1.4, 2.3 + a * 0.12, 2.6], [sx * 1.7, 1.85 + a * 0.2, 3.1 + (3 - a) * 0.15]];
  for (let i = 0; i < pts.length - 1; i++) bar(tail, pts[i], pts[i + 1], 0.36 - i * 0.08, 0.14, i === 2 ? EMB : a % 2 ? CRIM : CRIM2, 0.12);
  const end = pts[3];
  if (k % 2 === 0) flame(tail, end, [sx * 0.2, 0.6, 1], 0.32);
  else bar(tail, end, [end[0] + sx * 0.1, end[1] - 0.1, end[2] + 0.55], 0.14, 0.14, GOLDF, 0).rotateZ(Math.PI / 4);
}
// ---- WINGS: a huge raised V of crimson plank feathers burning to flame at the tips
const WT = {};
[-1, 1].forEach((sd) => {
  const S0 = [sd * 0.75, 5.2, 0.05];
  const W = joint(sd < 0 ? 'WingN' : 'WingP', S0, { type: 'wing', sd });
  const E = [sd * 2.2, 6.1, 0.4], WR = [sd * 3.5, 7.0, 0.25];
  bar(W, S0, E, 0.7, 0.6, CHAR, 0.2);
  bar(W, E, WR, 0.5, 0.45, CHAR, 0.2);
  put(W, box(0.6, 0.6, 0.6), OBS, E, [0, 0, sd * 0.6]);
  bar(W, E, [E[0] + sd * 0.1, E[1] + 0.6, E[2] + 0.25], 0.22, 0.22, OBS2, 0).rotateZ(Math.PI / 4); // elbow spur
  bar(W, WR, [WR[0] + sd * 0.35, WR[1] + 0.75, WR[2] - 0.15], 0.24, 0.24, OBS2, 0).rotateZ(Math.PI / 4); // wrist talon
  const up = [0, 0.15, -1];
  for (let k = 0; k < 8; k++) { // primaries fanning out + down from the wrist
    const a = 0.75 - k * 0.24;
    const dir = [sd * Math.cos(a), Math.sin(a), 0.25 + k * 0.05];
    const len = 3.1 - Math.abs(k - 2) * 0.18;
    const base = [WR[0] - sd * k * 0.12, WR[1] - k * 0.12, WR[2] + k * 0.04];
    const d = V(...dir).normalize();
    plank(W, base, dir, len * 0.68, 0.44, 0.12, k % 2 ? CRIM : CRIM2, up);
    plank(W, [base[0] + d.x * len * 0.6, base[1] + d.y * len * 0.6, base[2] + d.z * len * 0.6], dir, len * 0.4, 0.36, 0.1, EMB, up);
    plank(W, [base[0] + d.x * len * 0.25, base[1] + d.y * len * 0.25, base[2] + d.z * len * 0.25 - 0.08], dir, len * 0.7, 0.07, 0.05, GOLDF, up); // glowing shaft
    const tip = [base[0] + d.x * len, base[1] + d.y * len, base[2] + d.z * len];
    if (k % 2 === 0) flame(W, tip, [d.x * 0.6, 0.8, 0.2], 0.34);
    if (k === 0) WT[sd] = tip;
  }
  for (let k = 0; k < 6; k++) { // secondaries hanging down off the arm, glowing shafts
    const u = (k + 0.5) / 6;
    const base = [S0[0] + (WR[0] - S0[0]) * u, S0[1] + (WR[1] - S0[1]) * u - 0.1, S0[2] + (WR[2] - S0[2]) * u];
    const len = 2.3 - Math.abs(u - 0.6) * 1.2;
    plank(W, base, [sd * 0.15, -1, 0.25], len, 0.44, 0.12, k % 2 ? CRIM : CHAR, up);
    plank(W, [base[0], base[1] - 0.25, base[2] - 0.08], [sd * 0.15, -1, 0.25], len * 0.8, 0.07, 0.05, FIRE, up);
  }
});
// ---- HEAD: obsidian-helmed block raptor head, hooked beak gaping on a white-hot throat, burning slit eyes, fire crest
const head = joint('Head', [0, 5.55, -0.55], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 1.0 });
bar(head, [0, 5.3, -0.4], [0, 5.95, -0.95], 1.0, 0.95, CRIM); // neck
put(head, box(1.2, 1.05, 1.35), CRIM, [0, 6.15, -1.1]);
put(head, box(1.28, 0.32, 1.3), OBS, [0, 6.6, -1.1]); // helm cap
put(head, box(0.3, 0.12, 1.2), FIRE, [0, 6.8, -1.05]); // a molten seam along the helm
// the stepped hooked beak, gaping
put(head, box(0.62, 0.5, 0.5), OBS, [0, 6.2, -1.95]);
put(head, slope(0.5, 0.3, 0.45), OBS, [0, 6.5, -1.95]);
put(head, box(0.48, 0.5, 0.4), OBS, [0, 5.9, -2.3]);
put(head, box(0.3, 0.35, 0.25), OBS2, [0, 5.55, -2.38]); // the hook
put(head, box(0.45, 0.14, 0.65), OBS2, [0, 5.62, -1.85], [0.35, 0, 0]); // lower beak, dropped open
put(head, box(0.36, 0.08, 0.55), HOT, [0, 5.84, -1.8], [0.2, 0, 0]); // white-hot throat light
put(head, box(0.04, 0.4, 0.04), FIRE, [0, 6.15, -2.21]); // a crack down the beak
[-1, 1].forEach((sd) => {
  // slit eyes: dark socket, a burning gold slit (inner end low), a white-hot core, a jagged brow slab
  put(head, box(0.42, 0.24, 0.06), DARK, [sd * 0.38, 6.3, -1.79], [0, 0, sd * 0.25]);
  put(head, box(0.36, 0.08, 0.06), GOLDF, [sd * 0.38, 6.29, -1.83], [0, 0, sd * 0.25]);
  put(head, box(0.14, 0.05, 0.04), HOT, [sd * 0.36, 6.29, -1.86], [0, 0, sd * 0.25]);
  put(head, box(0.55, 0.18, 0.3), OBS2, [sd * 0.38, 6.5, -1.75], [0, 0, sd * 0.4]);
  bar(head, [sd * 0.5, 6.55, -1.55], [sd * 0.95, 6.8, -1.2], 0.18, 0.18, OBS2, 0).rotateZ(Math.PI / 4); // brow horn
  // swept-back crest: planks of fire + an obsidian horn
  for (let k = 0; k < 3; k++) plank(head, [sd * (0.25 + k * 0.08), 6.65 - k * 0.12, -1.0 + k * 0.25], [sd * 0.3, 0.7 - k * 0.15, 1], 1.4 - k * 0.2, 0.26, 0.1, k % 2 ? GOLDF : FIRE, [sd, 0.3, 0]);
  bar(head, [sd * 0.45, 6.6, -0.9], [sd * 0.7, 7.05, -0.5], 0.22, 0.22, OBS2);
  bar(head, [sd * 0.7, 7.05, -0.5], [sd * 0.78, 7.35, -0.05], 0.14, 0.14, OBS2);
});
plank(head, [0, 6.75, -1.05], [0, 0.8, 1], 1.6, 0.34, 0.12, FIRE, [1, 0, 0]);
plank(head, [0, 6.8, -0.95], [0, 0.9, 1], 1.0, 0.18, 0.14, GOLDF, [1, 0, 0]);
// ---- CROWN OF FIRE BLADES spinning over its head
const CC = [0, 7.85, -0.7];
const crown = joint('Crown', CC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.6 });
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  put(crown, box(0.78, 0.14, 0.14), OBS, [CC[0] + Math.cos(a) * 0.95, CC[1], CC[2] + Math.sin(a) * 0.95], [0, -a + Math.PI / 2, 0]);
}
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2;
  const b = [CC[0] + Math.cos(a) * 0.95, CC[1], CC[2] + Math.sin(a) * 0.95];
  plank(crown, b, [Math.cos(a) * 0.5 - Math.sin(a) * 0.5, 1, Math.sin(a) * 0.5 + Math.cos(a) * 0.5], 0.9, 0.24, 0.08, k % 2 ? GOLDF : FIRE, [Math.cos(a), 0, Math.sin(a)]);
  put(crown, box(0.16, 0.16, 0.16), HOT, b, [0, a, 0]);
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
