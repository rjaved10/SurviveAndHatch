// META {"name":"Frost Phoenix","rarity":"Cosmic","egg":"Frozen","anim":"Bird","accent":"#5ff0ff","bg":"#060c1c","cam":[10,6.5,-17],"look":[0,4.8,0]}
// ==== MODEL START
// FROST PHOENIX v3 (Cosmic) - BLOCK BUILT (BLOCK_GUIDE.md), menacing: a glacier warbird hovering on outstretched
// blades. A stepped glacier-blue block torso armoured with rows of pale crystal slope plates and a glowing seam;
// its WINGS are wide fans of razor block ICE SWORDS (slope tips, glowing cyan cores) with icicles hanging from the
// edges. A raptor head of layered blocks: a stepped hooked crystal beak gaping on a glowing frost throat, burning
// cyan slit eyes under angled ice brows and a swept-back CROWN of slope ice spikes. Tucked black-ice talons, long
// icicle sword tail streamers, a spinning block SNOWFLAKE HALO behind its head and a tilted ring of frozen shards
// circling below it.
const ICE = S(0x23467e), ICE2 = S(0x16305e), ICE3 = S(0x3466a6), CRY = S(0x7fb3e0), CRY2 = S(0x5c8fc4);
const NAVY = S(0x0f1932), TAL = S(0x0b1124), DARK = P(0x04060c);
const GC = G(0x5ff0ff), GW = G(0xe6fdff), GB = G(0x3a7bff);
const along = (a, d, s) => [a[0] + d[0] * s, a[1] + d[1] * s, a[2] + d[2] * s];
const nrm = (d) => { const v = V(d[0], d[1], d[2]).normalize(); return [v.x, v.y, v.z]; };
// orient a mesh so its local +Z runs along d and its local +Y faces upv (the flat face of a blade)
const aim = (m, d, upv) => {
  const D = V(d[0], d[1], d[2]).normalize(), U = V(...(upv || [0, 1, 0])).normalize();
  const x = new T.Vector3().crossVectors(U, D).normalize(), y = new T.Vector3().crossVectors(D, x).normalize();
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, D));
  return m;
};
// a flat block blade from base along dir: a box body + a slope tip (w wide, t thick, flat face toward upv)
const bladeB = (parent, base, dir, len, w, t, mat, upv) => {
  const d = nrm(dir);
  aim(put(parent, box(w, t, len * 0.72), mat, along(base, d, len * 0.36)), d, upv);
  const tip = slope(w, t, len * 0.3); tip.rotateY(Math.PI);
  aim(put(parent, tip, mat, along(base, d, len * 0.85)), d, upv);
};
// an ice sword feather: a crystal blade with a glowing core inlaid on both faces (was one glow bar thicker than the
// blade, stuck straight through it)
const sword = (parent, base, dir, len, wid, mat, upv) => {
  bladeB(parent, base, dir, len, wid, 0.14, mat, upv);
  const d = nrm(dir), D = V(...d), U = V(...(upv || [0, 1, 0])).normalize();
  const y = new T.Vector3().crossVectors(D, new T.Vector3().crossVectors(U, D).normalize()).normalize();
  [-1, 1].forEach((f) => aim(put(parent, box(wid * 0.3, 0.04, len * 0.62), GC, along(along(base, d, len * 0.42), [y.x, y.y, y.z], f * 0.08)), d, upv));
};
// a spike: a slope whose thin end points along dir
const spk = (parent, base, dir, len, w, mat) => {
  const d = nrm(dir), g = slope(w, w, len); g.rotateY(Math.PI);
  return aim(put(parent, g, mat, along(base, d, len / 2)), d, Math.abs(d[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]);
};
// a square bar from a to b
const bar = (parent, a, b, w, mat) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d);
  return aim(put(parent, box(w, w, L + w * 0.5), mat, along(a, d, 0.5)), d, Math.abs(d[1] / L) > 0.9 ? [0, 0, 1] : [0, 1, 0]);
};
// ---- BODY: a stepped, forward-leaning glacier torso with a shard breastplate
put(root, box(1.7, 1.4, 1.4), ICE2, [0, 3.75, 0.55], [-0.2, 0, 0]); // dark under-belly
put(root, box(2.4, 1.7, 2.2), ICE, [0, 4.4, 0.25], [-0.3, 0, 0]);
put(root, box(2.0, 0.9, 1.8), ICE3, [0, 5.3, -0.15]); // shoulders
put(root, box(1.6, 0.2, 1.3), ICE2, [0, 5.75, 0.35]); // (starts at the neck now - the neck bar ran through its front)
// shard breastplate: rows of crystal slope plates pointing down, a glowing seam
for (let r = 0; r < 3; r++) for (let k = -2; k <= 2; k++) {
  if (r === 2 && Math.abs(k) === 2) continue;
  spk(root, [k * 0.36, 5.15 - r * 0.55, -1.05 + r * 0.22 + Math.abs(k) * 0.15], [k * 0.08, -1, -0.3], 0.8 - r * 0.1, 0.32, (k + r) % 2 ? CRY : CRY2);
}
put(root, box(0.14, 1.6, 0.1), GC, [0, 4.4, -1.18], [-0.3, 0, 0]); // glowing breast seam
[-1, 1].forEach((sd) => { // crystal pauldrons where the wings join, with ice spikes
  put(root, box(1.0, 0.7, 1.1), CRY2, [sd * 1.05, 5.5, 0.05], [0, 0, -sd * 0.4]);
  spk(root, [sd * 1.25, 5.75, -0.1], [sd * 0.6, 1, -0.3], 0.85, 0.26, CRY);
  spk(root, [sd * 1.35, 5.55, 0.5], [sd * 0.8, 0.8, 0.5], 0.65, 0.22, CRY); // (a bit further back: its tip was in the halo's plane)
});
// back: a ridge of ice spikes between the wings, glowing cores
[[5.7, 0.2], [5.35, 0.75], [4.9, 1.25]].forEach(([y, z], i) => {
  spk(root, [0, y, z], [0, 0.7, 1], 0.95 - i * 0.15, 0.3, CRY2);
  spk(root, [0, y + 0.05, z + 0.05], [0, 0.7, 1], 0.5 - i * 0.07, 0.12, GC);
});
// neck + a ruff of crystal plumes
bar(root, [0, 5.3, -0.4], [0, 6.15, -0.95], 1.05, ICE3);
for (let k = 0; k < 6; k++) {
  const a = -0.5 + (k / 5) * (Math.PI + 1.0);
  spk(root, [Math.cos(a) * 0.55, 5.85, -0.7 + Math.sin(a) * 0.4], [Math.cos(a) * 0.6, -0.5, 0.6], 1.0, 0.3, k % 2 ? CRY : ICE3);
}
// ---- HEAD: raptor skull, stepped hooked crystal beak gaping on a frost throat, slit eyes, crown of ice spikes
const head = joint('Head', [0, 6.0, -0.9], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 0.9 });
put(head, box(1.65, 1.45, 1.8), ICE, [0, 6.75, -1.45]);
put(head, box(1.75, 0.25, 0.5), ICE2, [0, 7.4, -2.15]); // brow cap
put(head, box(1.3, 0.85, 0.6), ICE3, [0, 6.43, -2.4]); // cheeks / beak root (0.02 down: its underside was in the skull's)
put(head, box(0.85, 0.55, 0.6), CRY, [0, 6.75, -2.85]); // upper beak, stepped
put(head, box(0.62, 0.45, 0.5), CRY, [0, 6.62, -3.3]);
put(head, slope(0.5, 0.4, 0.55), CRY, [0, 6.15, -3.45], [-Math.PI / 2, 0, 0]); // the hook
put(head, box(0.1, 0.08, 1.0), GC, [0, 7.06, -2.95]); // glowing ridge on the beak
put(head, box(0.6, 0.2, 0.9), CRY2, [0, 5.9, -2.75], [0.4, 0, 0]); // gaping lower beak
put(head, box(0.55, 0.3, 0.6), GC, [0, 6.12, -2.55]); // frost light in the throat
[-1, 1].forEach((sd) => {
  put(head, slope(0.08, 0.08, 0.22), GW, [sd * 0.2, 6.25, -3.0], [-Math.PI / 2, 0, 0]); // ice teeth
  // slit eyes: dark socket, burning cyan slit, white-hot core, angled ice brow
  put(head, box(0.6, 0.3, 0.08), DARK, [sd * 0.5, 6.95, -2.4], [0, 0, sd * 0.3]);
  put(head, box(0.5, 0.12, 0.06), GC, [sd * 0.5, 6.94, -2.45], [0, 0, sd * 0.3]);
  put(head, box(0.14, 0.08, 0.04), GW, [sd * 0.42, 6.92, -2.49]);
  put(head, box(0.75, 0.2, 0.4), CRY2, [sd * 0.5, 7.2, -2.35], [0, 0, sd * 0.42]);
  spk(head, [sd * 0.75, 6.3, -1.4], [sd * 0.6, -0.35, 0.8], 0.8, 0.24, CRY2); // jaw spikes
  // the crown: ice spikes raking back from the brow, glowing cores
  [[0.3, 7.4, -1.7, 1.7], [0.55, 7.3, -1.3, 1.4], [0.72, 7.1, -0.95, 1.1]].forEach(([x, y, z, l], i) => {
    spk(head, [sd * x, y, z], [sd * (0.3 + i * 0.2), 0.75, 0.9], l, 0.3, i % 2 ? CRY : CRY2);
    spk(head, [sd * x, y + 0.05, z + 0.05], [sd * (0.3 + i * 0.2), 0.75, 0.9], l * 0.55, 0.12, GC);
  });
});
spk(head, [0, 7.45, -1.85], [0, 0.85, 0.6], 2.2, 0.36, CRY); // tall centre crown spike
spk(head, [0, 7.5, -1.8], [0, 0.85, 0.6], 1.15, 0.14, GW);
// ---- WINGS: raised wide, fans of block ice swords showing their faces, icicle drips
const WT = {};
[-1, 1].forEach((sd) => {
  const sh = [sd * 0.95, 5.2, 0.45];
  const W = joint(sd < 0 ? 'WingN' : 'WingP', sh, { type: 'wing', sd });
  const el = [sd * 2.35, 6.3, 0.75], wr = [sd * 3.55, 7.65, 0.95];
  const F = [0, 0, -1]; // the blades show their flat faces to the front
  { // the solid inner web: now flat in the layer just BEHIND the hanging ice swords (it was a slab turned edge-on
    // across the wing, cutting straight through the swords)
    const A = V(wr[0] - sh[0], wr[1] - sh[1], wr[2] - sh[2]).normalize(), Bd = V(sd * 0.55, -1, 0.2).normalize();
    const N = new T.Vector3().crossVectors(A, Bd).normalize(); if (N.z < 0) N.negate();
    const Y = new T.Vector3().crossVectors(N, A).normalize(); if (Y.dot(Bd) < 0) Y.negate();
    const X = new T.Vector3().crossVectors(Y, N).normalize();
    const c = V(sh[0] + (wr[0] - sh[0]) * 0.45, sh[1] + (wr[1] - sh[1]) * 0.45, sh[2] + (wr[2] - sh[2]) * 0.45 + 0.2).addScaledVector(Y, 0.5).addScaledVector(N, 0.18);
    put(W, box(2.0, 1.0, 0.2), ICE2, [c.x, c.y, c.z]).quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, N));
  }
  bar(W, sh, el, 0.7, ICE3);
  bar(W, el, wr, 0.5, ICE3);
  put(W, box(0.6, 0.6, 0.6), CRY2, el, [0.5, 0.5, 0]);
  put(W, box(0.55, 0.55, 0.55), CRY, wr, [0.5, 0.5, 0]);
  spk(W, wr, [sd * 0.2, 1, -0.35], 1.0, 0.28, CRY); // wrist spur
  spk(W, wr, [sd * 0.2, 1, -0.35], 0.55, 0.12, GC);
  spk(W, el, [sd * 0.1, 0.8, -0.8], 0.7, 0.22, CRY2);
  // primaries: a fan of long ice swords from the wrist, from straight up round to out
  for (let k = 0; k < 7; k++) {
    const a = 1.45 - k * 0.27;
    const dir = [sd * Math.cos(a), Math.sin(a), 0.12 + k * 0.03];
    const len = 3.9 - Math.abs(k - 2) * 0.35;
    const base = [wr[0] - sd * k * 0.05, wr[1] - k * 0.12, wr[2] + 0.1 + k * 0.03];
    sword(W, base, dir, len, 0.6, k % 2 ? CRY2 : CRY, F);
    if (k === 2) WT[sd] = along(base, nrm(dir), len);
  }
  // secondaries: ice swords hanging down + out from the forearm, icicle drips
  for (let k = 0; k < 7; k++) {
    const u = (k + 0.5) / 7;
    const base = [sh[0] + (wr[0] - sh[0]) * u, sh[1] + (wr[1] - sh[1]) * u, sh[2] + (wr[2] - sh[2]) * u + 0.2];
    const dir = [sd * (0.25 + u * 0.6), -1, 0.2], len = 1.9 + u * 1.3;
    sword(W, base, dir, len, 0.5, k % 2 ? CRY : CRY2, F);
    if (k % 2 === 0) spk(W, along(base, nrm(dir), len - 0.1), [0, -1, 0], 0.45, 0.14, GW);
  }
  // coverts: short dark blue blades layered over the forearm
  for (let k = 0; k < 7; k++) {
    const u = (k + 0.3) / 7;
    const base = [sh[0] + (wr[0] - sh[0]) * u, sh[1] + (wr[1] - sh[1]) * u + 0.1, sh[2] + (wr[2] - sh[2]) * u - 0.05];
    bladeB(W, base, [sd * 0.35, -1, 0.1], 1.25, 0.45, 0.14, k % 2 ? ICE : ICE3, F);
  }
});
// ---- LEGS (tucked under while hovering): plumed thighs, crystal shins, black-ice talons
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.52, 3.75, 0.45], { type: 'leg', phase: sd });
  put(L, box(0.75, 0.9, 0.8), ICE2, [sd * 0.52, 3.3, 0.45]);
  for (let k = 0; k < 3; k++) spk(L, [sd * (0.4 + k * 0.15), 3.05, 0.25 + k * 0.2], [sd * 0.15, -1, 0.3], 0.6, 0.24, CRY2);
  bar(L, [sd * 0.55, 2.95, 0.4], [sd * 0.58, 2.05, 0.15], 0.28, CRY2);
  put(L, box(0.34, 0.34, 0.34), NAVY, [sd * 0.58, 2.0, 0.15]);
  [-0.5, 0, 0.5].forEach((a) => {
    const b = [sd * 0.58, 1.98, 0.15], m = [b[0] + Math.sin(a) * 0.35, 1.85, b[2] - Math.cos(a) * 0.35];
    bar(L, b, m, 0.14, TAL);
    spk(L, m, [Math.sin(a) * 0.4, -1, -0.6], 0.4, 0.12, TAL);
  });
  spk(L, [sd * 0.58, 1.98, 0.3], [0, -0.6, 1], 0.45, 0.12, TAL);
});
// ---- TAIL: long icicle sword streamers trailing back
const tail = joint('Tail', [0, 3.6, 1.25], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 1.2 });
put(tail, box(1.0, 0.8, 1.1), ICE2, [0, 3.65, 1.4]);
for (let k = -3; k <= 3; k++) {
  const dir = [k * 0.22, -0.32 + Math.abs(k) * 0.03, 1], len = 3.8 - Math.abs(k) * 0.4, base = [k * 0.12, 3.6, 1.6];
  sword(tail, base, dir, len, 0.34, Math.abs(k) % 2 ? CRY2 : CRY, [0, 1, 0.3]);
  if (k % 2 === 0) spk(tail, along(base, nrm(dir), len * 0.95), dir, 0.55, 0.14, GW);
}
// ---- SNOWFLAKE HALO (spins) behind the head: a ring of glowing bars, six spokes with branches
const HL = [0, 7.15, 0.35];
const halo = joint('Halo', HL, { type: 'move', axis: [0, 0, 1], spin: 0.8 });
for (let k = 0; k < 12; k++) {
  const a = (k / 12) * Math.PI * 2 + Math.PI / 12;
  put(halo, box(0.24, 0.75, 0.16), GB, [HL[0] + Math.cos(a) * 1.35, HL[1] + Math.sin(a) * 1.35, HL[2]], [0, 0, a]);
}
put(halo, box(0.4, 0.4, 0.3), GW, HL, [0, 0, Math.PI / 4]);
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
  // (each spoke in two: in to the ring and on out from it - one bar used to run straight through the ring)
  put(halo, box(1.3, 0.2, 0.14), GC, [HL[0] + c * 0.65, HL[1] + s * 0.65, HL[2]], [0, 0, a]);
  put(halo, box(0.6, 0.2, 0.14), GC, [HL[0] + c * 1.645, HL[1] + s * 1.645, HL[2]], [0, 0, a]);
  // (branches set a little further off their spoke so they don't poke out its far side, the outer pair clear of the ring)
  [0.9, 1.58].forEach((r, j) => [-1, 1].forEach((t) => {
    const b = [HL[0] + c * r, HL[1] + s * r, HL[2]];
    put(halo, box(0.55 - j * 0.15, 0.12, 0.12), j ? GW : GC, [b[0] + (c - s * t * 1.2) * 0.16, b[1] + (s + c * t * 1.2) * 0.16, HL[2]], [0, 0, a + t * 0.9]);
  }));
  put(halo, box(0.36, 0.36, 0.19), GW, [HL[0] + c * 2.05, HL[1] + s * 2.05, HL[2]], [0, 0, a + Math.PI / 4]); // (0.19 thick: its faces were in the spokes' planes)
}
// ---- SHARD RING (spins the other way): a tilted ring of frozen shards circling below it
const OC = [0, 3.2, 0.3];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], spin: -0.7 });
const OR = 3.4, tl = 0.22;
const RP = (a) => [Math.cos(a) * OR * Math.cos(tl), OC[1] + Math.cos(a) * OR * Math.sin(tl), OC[2] + Math.sin(a) * OR];
// (the ring is broken where each shard + its glow shard sit, its ends sunk into them - it ran straight through them)
const SA = (k) => (k / 7) * Math.PI * 2 + 0.2, GAP = 0.35 / OR;
for (let k = 0; k < 21; k++) {
  let a0 = (k / 21) * Math.PI * 2, a1 = ((k + 1) / 21) * Math.PI * 2;
  const cuts = [];
  for (let j = 0; j < 7; j++) { const a = SA(j); if (a + 0.02 > a0 && a - GAP < a1) cuts.push([a - GAP, a + 0.02]); }
  const segs = [];
  cuts.sort((p, q) => p[0] - q[0]).forEach(([c0, c1]) => { if (c0 > a0) segs.push([a0, c0]); a0 = Math.max(a0, c1); });
  if (a1 > a0) segs.push([a0, a1]);
  segs.forEach(([u, v]) => { if (v - u > 0.04) bar(orbit, RP(u), RP(v), 0.08, GB); });
}
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2 + 0.2, p = RP(a);
  put(orbit, box(0.4, 1.2, 0.4), k % 2 ? CRY : CRY2, p, [0.3 * k * 0.3, a, 0.4]);
  put(orbit, box(0.2, 0.7, 0.2), GC, [p[0] + Math.sin(a) * 0.35, p[1] + 0.2, p[2] - Math.cos(a) * 0.35], [0.2, a, -0.5]);
}
// ---- VFX
fx('body', [0, 4.4, 0.2], 'aura', { onPart: true, color: 0x3ad8ff, color2: 0x0a2a6a, rate: 4 });
fx('Head', [0, 6.1, -2.9], 'smoke', { color: 0xbff4ff, color2: 0x5fb8ff, rate: 6, size: [0.25, 1.0], speed: [1.2, 2.0], spread: 12, accel: [0, -0.4, -0.6], light: 6 });
fx('Halo', HL, 'glitter', { onPart: true, color: 0xe6fdff, color2: 0x5ff0ff, rate: 10 });
fx('WingN', WT[-1], 'stars', { color: 0xffffff, color2: 0x7ff6ff, rate: 6, accel: [0, -0.8, 0] });
fx('WingP', WT[1], 'stars', { color: 0xffffff, color2: 0x7ff6ff, rate: 6, accel: [0, -0.8, 0] });
// ---- ITS OWN TRICKS
act('Blizzard Screech', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.1, c: 'wave', f: 10, t0: 0.4, t1: 2.0 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Halo', k: 'rot', ax: [0, 0, 1], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.4 },
]);
act('Glacier Dive', 2.0, [
  { p: 'body', k: 'lift', a: 1.6, c: 'bump', t0: 0, t1: 1.1 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.55, c: 'bump', t0: 0.6, t1: 1.7 },
  { p: 'body', k: 'lift', a: -0.8, c: 'bump', t0: 1.0, t1: 1.7 },
  { p: 'WingN', k: 'rot', ax: [0, 1, 0], a: -0.6, c: 'bump', t0: 0.6, t1: 1.7 },
  { p: 'WingP', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'bump', t0: 0.6, t1: 1.7 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 1.5, t1: 2.0 },
]);
act('Shard Storm', 2.4, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.1, t1: 1.9 },
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Orbit', k: 'lift', a: 1.2, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 3, t0: 0, t1: 2.4 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'wave', f: 3, t0: 0, t1: 2.4 },
]);
act('Frost Wingbeat', 1.8, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'wave', f: 2.2, t0: 0, t1: 1.8 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'wave', f: 2.2, t0: 0, t1: 1.8 },
  { p: 'body', k: 'lift', a: 0.5, c: 'wave', f: 2.2, t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'wave', f: 2.2, t0: 0, t1: 1.8 },
]);
// ==== MODEL END
