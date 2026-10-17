// META {"name":"Frost Phoenix","rarity":"Cosmic","egg":"Frozen","anim":"Bird","accent":"#5ff0ff","bg":"#060c1c","cam":[0,5.0,24],"look":[0,4.8,0]}
// ==== MODEL START
// FROST PHOENIX (COSMIC): a glacier warbird hovering on outstretched blades. Deep glacier-blue plumage
// armoured with pale crystal; its WINGS are flat and wide like two rows of razor ICE SWORDS with glowing cyan
// cores and icicles hanging from their edges. A raptor head with a hooked crystal beak gaping on a glowing
// frost throat, burning cyan slit eyes under ice brows and a swept-back CROWN of ice spikes. A shard
// breastplate, tucked black-ice talons, long icicle tail streamers, a spinning SNOWFLAKE HALO behind its head
// and a tilted ring of frozen shards circling below it.
const ICE = S(0x23467e), ICE2 = S(0x16305e), ICE3 = S(0x3466a6), CRY = S(0x7fb3e0), CRY2 = S(0x5c8fc4);
const NAVY = S(0x0f1932), TAL = S(0x0b1124), DARK = P(0x04060c);
const GC = G(0x5ff0ff), GW = G(0xe6fdff), GB = G(0x3a7bff);
// a flat diamond blade (ice sword / crystal feather) from base along dir, flat face toward upv
const blade = (parent, base, dir, len, wid, thick, mat, upv) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const o = new T.OctahedronGeometry(1, 0); o.scale(wid, thick, len / 2);
  const m = new T.Mesh(o, mat);
  const q = loc(parent, base);
  m.position.set(q[0], q[1], q[2]).add(d.clone().multiplyScalar(len / 2));
  const u = upv ? V(upv[0], upv[1], upv[2]).normalize() : V(0, 1, 0);
  const x = new T.Vector3().crossVectors(u, d).normalize();
  const y = new T.Vector3().crossVectors(d, x).normalize();
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, d));
  parent.add(m);
  return m;
};
const along = (a, d, s) => [a[0] + d[0] * s, a[1] + d[1] * s, a[2] + d[2] * s];
const nrm = (d) => { const v = V(d[0], d[1], d[2]).normalize(); return [v.x, v.y, v.z]; };
// an ice sword feather: crystal blade with a glowing core blade along it
const sword = (parent, base, dir, len, wid, mat, upv) => {
  blade(parent, base, dir, len, wid, 0.11, mat, upv);
  blade(parent, along(base, nrm(dir), len * 0.12), dir, len * 0.72, wid * 0.32, 0.14, GC, upv);
};
// ---- BODY: an upright, forward-leaning glacier torso with a shard breastplate
const BC = [0, 4.35, 0.25];
put(root, blob(1.25, 1.55, 1.35, 2), ICE, BC, [-0.32, 0, 0]);
put(root, blob(0.85, 1.05, 0.7, 1), ICE2, [0, 3.75, 0.55], [-0.2, 0, 0]); // dark under-belly
put(root, blob(0.95, 0.75, 0.95, 1), ICE3, [0, 5.25, -0.25]); // shoulders
// shard breastplate: rows of crystal plates pointing down, glowing seams
for (let r = 0; r < 3; r++) for (let k = -2; k <= 2; k++) {
  if (r === 2 && Math.abs(k) === 2) continue;
  const p = [k * 0.34, 5.05 - r * 0.52, -1.32 + r * 0.12 + Math.abs(k) * 0.2];
  blade(root, p, [k * 0.08, -1, -0.25], 0.85 - r * 0.1, 0.2, 0.08, (k + r) % 2 ? CRY : CRY2, [0, 0.2, -1]);
}
put(root, box(0.14, 1.5, 0.1), GC, [0, 4.45, -1.42], [-0.3, 0, 0]); // glowing breast seam
[-1, 1].forEach((sd) => { // crystal pauldrons where the wings join, with ice spikes
  put(root, blob(0.62, 0.42, 0.66, 0), CRY2, [sd * 1.05, 5.45, 0.05], [0, 0, -sd * 0.4]);
  spike(root, [sd * 1.25, 5.7, -0.1], [sd * 0.6, 1, -0.3], 0.8, 0.15, CRY, 4);
  spike(root, [sd * 1.35, 5.5, 0.35], [sd * 0.8, 0.8, 0.3], 0.6, 0.12, CRY, 4);
});
// back: a ridge of ice spikes between the wings
[[5.6, 0.0], [5.35, 0.55], [4.95, 1.05]].forEach(([y, z], i) => {
  spike(root, [0, y, z], [0, 0.7, 1], 0.9 - i * 0.15, 0.17, CRY2, 4);
  spike(root, [0, y + 0.05, z + 0.05], [0, 0.7, 1], 0.45 - i * 0.07, 0.07, GC, 4);
});
// neck
limb(root, [0, 5.3, -0.45], [0, 6.15, -0.95], 0.62, 0.5, ICE3, 8);
for (let k = 0; k < 6; k++) { // a ruff of crystal plumes round the neck
  const a = -0.5 + (k / 5) * (Math.PI + 1.0);
  blade(root, [Math.cos(a) * 0.5, 5.75, -0.7 + Math.sin(a) * 0.35], [Math.cos(a) * 0.6, -0.5, 0.6], 1.0, 0.2, 0.08, k % 2 ? CRY : ICE3, [Math.cos(a), 0, Math.sin(a)]);
}
// ---- HEAD: raptor skull, hooked crystal beak gaping on a frost throat, slit eyes, crown of ice spikes
const head = joint('Head', [0, 6.0, -0.9], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 0.9 });
const HC = [0, 6.55, -1.2];
put(head, blob(0.72, 0.66, 0.85, 2), ICE, HC);
put(head, blob(0.52, 0.42, 0.55, 1), ICE3, [0, 6.35, -1.75]); // cheeks / beak root
const bk = curvePts([[0, 6.55, -1.85], [0, 6.45, -2.45], [0, 6.15, -2.85], [0, 5.75, -2.9]], 6);
chain(head, bk, 0.33, 0.05, CRY, 6); // upper beak, hooked down
put(head, box(0.08, 0.06, 0.65), GC, [0, 6.75, -2.15], [0.12, 0, 0]); // glowing ridge on the beak
put(head, blob(0.24, 0.1, 0.55, 1), CRY2, [0, 5.95, -2.05], [0.42, 0, 0]); // gaping lower beak
put(head, blob(0.22, 0.12, 0.38, 1), GC, [0, 6.15, -1.92], [0.2, 0, 0]); // frost light in the throat
for (let k = -1; k <= 1; k += 2) spike(head, [k * 0.17, 6.26, -2.2], [0, -1, -0.2], 0.22, 0.05, GW, 3); // ice teeth
[-1, 1].forEach((sd) => {
  styledEye('slit', head, [sd * 0.45, 6.72, -1.78], [sd * 0.55, 0.1, -1], 0.27, 0x5ff0ff, CRY2);
  spike(head, [sd * 0.62, 6.2, -1.25], [sd * 0.6, -0.35, 0.8], 0.75, 0.12, CRY2, 4); // jaw spikes
  // the crown: ice spikes raking back from the brow
  [[0.25, 7.05, -1.4, 1.5], [0.48, 6.95, -1.1, 1.25], [0.62, 6.75, -0.8, 1.0]].forEach(([x, y, z, l], i) => {
    spike(head, [sd * x, y, z], [sd * (0.3 + i * 0.2), 0.75, 0.9], l, 0.16, i % 2 ? CRY : CRY2, 4);
    spike(head, [sd * x, y + 0.05, z + 0.05], [sd * (0.3 + i * 0.2), 0.75, 0.9], l * 0.55, 0.06, GC, 4);
  });
});
spike(head, [0, 7.1, -1.55], [0, 0.85, 0.6], 1.9, 0.2, CRY, 4); // tall centre crown spike
spike(head, [0, 7.15, -1.5], [0, 0.85, 0.6], 1.0, 0.07, GW, 4);
// (the head is drawn small: grow it 1.22x round its neck joint so the face reads)
head.children.forEach((o) => { o.position.multiplyScalar(1.22); o.scale.multiplyScalar(1.22); });
// ---- WINGS: raised wide, rows of ice swords showing their faces, icicle drips
const WT = {};
[-1, 1].forEach((sd) => {
  const sh = [sd * 0.95, 5.2, 0.45];
  const W = joint(sd < 0 ? 'WingN' : 'WingP', sh, { type: 'wing', sd });
  const el = [sd * 2.35, 6.3, 0.75], wr = [sd * 3.55, 7.65, 0.95];
  const F = [0, 0, -1]; // the blades show their flat faces to the front: a great spread display of ice swords
  put(W, blob(1.45, 1.25, 0.16, 1), ICE2, [sd * 2.25, 5.85, 0.95], [0, 0, sd * 0.75]); // the wing's solid inner web
  chain(W, [sh, el, wr], 0.42, 0.22, ICE3, 6);
  put(W, ball(0.32, 1), CRY2, el);
  put(W, blob(0.34, 0.34, 0.34, 0), CRY, wr);
  spike(W, wr, [sd * 0.2, 1, -0.35], 1.0, 0.15, CRY, 4); // wrist spur
  spike(W, wr, [sd * 0.2, 1, -0.35], 0.5, 0.06, GC, 4);
  spike(W, el, [sd * 0.1, 0.8, -0.8], 0.65, 0.12, CRY2, 4);
  // primaries: a fan of long ice swords from the wrist, from straight up round to out
  for (let k = 0; k < 7; k++) {
    const a = 1.45 - k * 0.27;
    const dir = [sd * Math.cos(a), Math.sin(a), 0.12 + k * 0.03];
    const len = 3.9 - Math.abs(k - 2) * 0.35;
    const base = [wr[0] - sd * k * 0.05, wr[1] - k * 0.12, wr[2] + 0.1 + k * 0.03];
    sword(W, base, dir, len, 0.6, k % 2 ? CRY2 : CRY, F);
    if (k === 2) WT[sd] = along(base, nrm(dir), len);
  }
  // secondaries: ice swords hanging down + out from the forearm
  for (let k = 0; k < 7; k++) {
    const u = (k + 0.5) / 7;
    const base = [sh[0] + (wr[0] - sh[0]) * u, sh[1] + (wr[1] - sh[1]) * u, sh[2] + (wr[2] - sh[2]) * u + 0.2];
    sword(W, base, [sd * (0.25 + u * 0.6), -1, 0.2], 1.9 + u * 1.3, 0.5, k % 2 ? CRY : CRY2, F);
    if (k % 2 === 0) spike(W, along(base, nrm([sd * (0.25 + u * 0.6), -1, 0.2]), 1.9 + u * 1.3), [0, -1, 0], 0.4, 0.07, GW, 4); // icicle drip
  }
  // coverts: short dark blue blades layered over the forearm
  for (let k = 0; k < 7; k++) {
    const u = (k + 0.3) / 7;
    const base = [sh[0] + (wr[0] - sh[0]) * u, sh[1] + (wr[1] - sh[1]) * u + 0.1, sh[2] + (wr[2] - sh[2]) * u + 0.05];
    blade(W, base, [sd * 0.35, -1, 0.1], 1.25, 0.42, 0.12, k % 2 ? ICE : ICE3, F);
  }
});
// ---- LEGS (tucked under while hovering): feathered thighs, crystal shins, black-ice talons
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.5, 3.45, 0.45], { type: 'leg', phase: sd });
  put(L, blob(0.45, 0.55, 0.5, 1), ICE2, [sd * 0.52, 3.3, 0.45]);
  for (let k = 0; k < 3; k++) blade(L, [sd * (0.4 + k * 0.15), 3.1, 0.25 + k * 0.2], [sd * 0.15, -1, 0.3], 0.6, 0.16, 0.06, CRY2, [0, 0, -1]);
  limb(L, [sd * 0.55, 2.95, 0.4], [sd * 0.58, 2.05, 0.15], 0.16, 0.12, CRY2, 6);
  put(L, ball(0.17, 1), NAVY, [sd * 0.58, 2.0, 0.15]);
  [-0.5, 0, 0.5].forEach((a) => {
    const b = [sd * 0.58, 1.98, 0.15];
    chain(L, [b, [b[0] + Math.sin(a) * 0.35, 1.85, b[2] - Math.cos(a) * 0.35], [b[0] + Math.sin(a) * 0.55, 1.55, b[2] - Math.cos(a) * 0.5]], 0.08, 0.03, TAL, 4);
  });
  chain(L, [[sd * 0.58, 1.98, 0.15], [sd * 0.58, 1.8, 0.45], [sd * 0.58, 1.55, 0.5]], 0.07, 0.03, TAL, 4);
});
// ---- TAIL: long icicle streamers trailing back
const tail = joint('Tail', [0, 3.6, 1.25], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 1.2 });
put(tail, blob(0.55, 0.45, 0.6, 1), ICE2, [0, 3.65, 1.3]);
for (let k = -3; k <= 3; k++) {
  const dir = [k * 0.22, -0.32 + Math.abs(k) * 0.03, 1];
  const len = 3.8 - Math.abs(k) * 0.4;
  const base = [k * 0.12, 3.6, 1.4];
  sword(tail, base, dir, len, 0.32, Math.abs(k) % 2 ? CRY2 : CRY, [0, 1, 0.3]);
  if (k % 2 === 0) spike(tail, along(base, nrm(dir), len * 0.95), dir, 0.55, 0.08, GW, 4);
}
// ---- SNOWFLAKE HALO (spins) behind the head
const HL = [0, 7.15, 0.35];
const halo = joint('Halo', HL, { type: 'move', axis: [0, 0, 1], spin: 0.8 });
put(halo, new T.TorusGeometry(1.35, 0.12, 4, 24), GB, HL);
put(halo, new T.TorusGeometry(0.55, 0.06, 4, 16), GC, HL);
put(halo, ball(0.22, 1), GW, HL);
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2;
  const c = Math.cos(a), s = Math.sin(a);
  const tip = [HL[0] + c * 1.95, HL[1] + s * 1.95, HL[2]];
  put(halo, box(1.95, 0.2, 0.14), GC, [HL[0] + c * 0.97, HL[1] + s * 0.97, HL[2]], [0, 0, a]);
  [0.9, 1.4].forEach((r, j) => [-1, 1].forEach((t) => {
    const b = [HL[0] + c * r, HL[1] + s * r, HL[2]];
    spike(halo, b, [c - s * t * 1.2, s + c * t * 1.2, 0], 0.6 - j * 0.15, 0.1, j ? GW : GC, 4);
  }));
  blade(halo, tip, [c, s, 0], 0.7, 0.26, 0.12, GW, [0, 0, 1]);
}
// ---- SHARD RING (spins the other way): a tilted ring of frozen shards circling below it
const OC = [0, 3.2, 0.3];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], spin: -0.7 });
const OR = 3.4, tl = 0.22;
const rg = new T.TorusGeometry(OR, 0.045, 3, 40); rg.rotateX(Math.PI / 2); rg.rotateZ(tl);
put(orbit, rg, GB, OC);
const ORB = [];
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2 + 0.2;
  const p = [Math.cos(a) * OR * Math.cos(tl), OC[1] + Math.cos(a) * OR * Math.sin(tl), OC[2] + Math.sin(a) * OR];
  ORB.push(p);
  const o = new T.OctahedronGeometry(0.42, 0); o.scale(0.5, 1.5, 0.5);
  put(orbit, o, k % 2 ? CRY : CRY2, p, [0.3 * k, a, 0.4]);
  const o2 = new T.OctahedronGeometry(0.2, 0); o2.scale(0.5, 1.6, 0.5);
  put(orbit, o2, GC, [p[0] + Math.sin(a) * 0.35, p[1] + 0.2, p[2] - Math.cos(a) * 0.35], [0.2, a, -0.5]);
}
// ---- VFX
fx('body', [0, 4.4, 0.2], 'aura', { onPart: true, color: 0x3ad8ff, color2: 0x0a2a6a, rate: 4 });
fx('Head', [0, 6.1, -2.4], 'smoke', { color: 0xbff4ff, color2: 0x5fb8ff, rate: 6, size: [0.25, 1.0], speed: [1.2, 2.0], spread: 12, accel: [0, -0.4, -0.6], light: 6 });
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
