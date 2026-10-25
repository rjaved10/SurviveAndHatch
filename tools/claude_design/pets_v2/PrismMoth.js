// META {"name":"Prism Moth","rarity":"Cosmic","egg":"Crystal","anim":"Bird","accent":"#ff2fd0","bg":"#0c0818","cam":[9,6.5,-15],"look":[0,4.4,0]}
// ==== MODEL START
// PRISM MOTH v3 (COSMIC) - BLOCK BUILT (BLOCK_GUIDE.md): a crystal death-moth. A bristling obsidian-plum block thorax
// with a bone-white SKULL slab on its back (glowing pinprick eyes in the sockets, a row of teeth), a low block hunting
// head with big glowing magenta compound eyes narrowed under heavy armoured brow bars, crystal fang bars with glowing
// tips and swept-back barbed antennae. Two raptorial SCYTHE forelegs: stepped crystal blades with glowing cutting
// edges + teeth. A segmented stinger abdomen with glowing bands, four spined hind legs, and razor prism wings built
// from fanned jewel-coloured plank facets with glowing leading edges, saw-tooth tips and glowing slit "eyes" staring
// from the wings. A crown of crystal blades spins above it and a ring of razor shards circles below.
const FUZ = S(0x2a1840), FUZ2 = S(0x1c1030), FUZ3 = S(0x3a2258), INK = S(0x120a1e), INK2 = S(0x0a0612);
const BONE = S(0xd9cfb6), BONE2 = S(0xa89c80), HOLE = P(0x07030c), FANG = S(0xe7dcff);
const FACETS = [S(0x5a1460), S(0x0e4a5e), S(0x3a1f7a), S(0x6e0f2e), S(0x231c46), S(0x1f5470)];
const GM = G(0xff2fd0), GC = G(0x4ff0ff), GV = G(0x9a4dff), GW = G(0xf3dcff);
// a block stretched from a to b (links overlap like bricks)
const bar = (parent, a, b, w, h, mat, ext) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, h, d.length() + (ext ?? 0.15)), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
};
// a flat PLANK from base along dir: wid wide, th thick, its flat face toward upv
const plank = (parent, base, dir, len, wid, th, mat, upv) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const u = V(upv[0], upv[1], upv[2]).normalize();
  const x = new T.Vector3().crossVectors(u, d).normalize();
  const y = new T.Vector3().crossVectors(d, x).normalize();
  const m = put(parent, box(wid, th, len), mat, [base[0] + d.x * len / 2, base[1] + d.y * len / 2, base[2] + d.z * len / 2]);
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, d));
  return m;
};
// a pointed crystal block from p along dir (a square bar + a thinner stepped point, turned 45 deg)
const prong = (parent, p, dir, len, w, mat, tip) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const at = (k) => [p[0] + d.x * len * k, p[1] + d.y * len * k, p[2] + d.z * len * k];
  bar(parent, p, at(0.62), w, w, mat, 0.05).rotateZ(Math.PI / 4);
  bar(parent, at(0.55), at(1), w * 0.5, w * 0.5, tip || mat, 0).rotateZ(Math.PI / 4);
};
// ---- THORAX: a bristling dark block + the SKULL on its back
put(root, box(2.0, 1.8, 1.9), FUZ, [0, 4.25, 0.1]);
put(root, box(1.7, 0.3, 1.6), FUZ3, [0, 3.25, 0.15]);
[-1, 1].forEach((sd) => [[4.7, -0.4], [4.0, -0.2], [4.6, 0.5], [3.8, 0.6]].forEach(([y, z], i) => prong(root, [sd * 0.95, y, z], [sd, 0.25, 0.6], 0.6 + (i % 2) * 0.15, 0.2, i % 2 ? FUZ2 : FUZ3)));
[[-0.5, 4.8], [0, 4.4], [0.5, 4.8], [-0.4, 3.8], [0.4, 3.8]].forEach(([x, y], i) => prong(root, [x, y, 1.0], [x * 0.6, 0.3, 1], 0.55, 0.2, i % 2 ? FUZ2 : FUZ3));
// the death's-head skull lying on top, its brow toward the head
put(root, box(1.25, 0.1, 1.05), BONE, [0, 5.2, -0.05]);
put(root, box(0.8, 0.1, 0.4), BONE2, [0, 5.2, 0.62]); // jaw
[-1, 1].forEach((sd) => {
  put(root, box(0.36, 0.06, 0.32), HOLE, [sd * 0.28, 5.27, -0.15]);
  put(root, box(0.1, 0.06, 0.1), GM, [sd * 0.28, 5.31, -0.15]);
});
put(root, box(0.14, 0.06, 0.14), HOLE, [0, 5.27, 0.18], [0, Math.PI / 4, 0]); // nose hole
for (let k = -2; k <= 2; k++) put(root, box(0.06, 0.06, 0.18), HOLE, [k * 0.14, 5.27, 0.62]); // teeth gaps
// ---- ABDOMEN (curls + sways): stepped dark segments, glowing bands, spines, a crystal stinger
const tail = joint('Tail', [0, 3.75, 0.95], { type: 'move', axis: [1, 0, 0], amp: 0.08, speed: 1.6 });
const ap = [[0, 3.8, 1.25], [0, 3.3, 1.95], [0, 2.8, 2.45], [0, 2.4, 2.8]];
[[1.4, FUZ2], [1.15, INK], [0.9, FUZ2], [0.62, INK]].forEach(([s, m], i) => {
  put(tail, box(s, s * 0.9, s * 0.8), m, ap[i], [0.55, 0, 0]);
  put(tail, box(s * 1.04, s * 0.94, 0.1), i % 2 ? GV : GM, [ap[i][0], ap[i][1] - s * 0.05, ap[i][2] - s * 0.3], [0.55, 0, 0]);
  prong(tail, [ap[i][0], ap[i][1] + s * 0.35, ap[i][2]], [0, 1, 0.7], 0.5 - i * 0.07, 0.16, INK2);
});
prong(tail, [0, 2.3, 3.0], [0, -0.7, 1], 1.0, 0.24, FANG, GM);
// ---- HEAD: low, forward, compound eyes narrowed by heavy brows, crystal fangs
put(root, box(1.6, 1.25, 0.8), FUZ2, [0, 4.05, -0.85]); // neck ruff
put(root, box(1.45, 1.15, 1.1), INK, [0, 3.95, -1.35]);
put(root, box(1.1, 0.5, 0.4), INK2, [0, 3.6, -1.95]); // mouth plate
[-1, 1].forEach((sd) => {
  // big glowing compound eye + a lattice line, an armoured brow bar that narrows it into a glare, a lower lid
  put(root, box(0.62, 0.42, 0.3), GM, [sd * 0.45, 4.0, -1.85]);
  put(root, box(0.03, 0.44, 0.04), INK2, [sd * 0.45, 4.0, -2.01]);
  put(root, box(0.64, 0.03, 0.04), INK2, [sd * 0.45, 4.0, -2.01]);
  bar(root, [sd * 0.08, 4.12, -1.98], [sd * 0.85, 4.38, -1.9], 0.22, 0.26, INK2, 0.05);
  put(root, box(0.62, 0.1, 0.34), INK2, [sd * 0.45, 3.76, -1.92]);
  prong(root, [sd * 0.7, 4.35, -1.75], [sd * 0.7, 0.4, 0.9], 0.65, 0.16, INK2); // brow spur
  // crystal fangs (chelicerae) hooking down and inward, glowing tips
  bar(root, [sd * 0.25, 3.5, -1.95], [sd * 0.3, 3.1, -2.15], 0.18, 0.18, FANG);
  bar(root, [sd * 0.3, 3.1, -2.15], [sd * 0.14, 2.8, -2.15], 0.13, 0.13, FANG);
  put(root, box(0.1, 0.18, 0.1), GC, [sd * 0.1, 2.68, -2.15]);
  put(root, box(0.08, 0.08, 0.06), GC, [sd * 0.15, 4.42, -1.92]); // ocelli
});
prong(root, [0, 4.45, -1.6], [0, 1, 0.55], 1.0, 0.24, FACETS[2], GC); // a dark crystal horn
// ---- ANTENNAE (bristle): swept back like horns, bladed barbs, glowing tips
[-1, 1].forEach((sd) => {
  const base = [sd * 0.32, 4.45, -1.5];
  const A = joint(sd < 0 ? 'AntennaN' : 'AntennaP', base, { type: 'move', axis: [1, 0, 0], amp: 0.1, speed: 2.2, phase: sd });
  const pts = [base, [sd * 0.75, 5.35, -1.35], [sd * 1.25, 6.2, -0.7], [sd * 1.5, 6.6, 0.25]];
  for (let i = 0; i < 3; i++) {
    bar(A, pts[i], pts[i + 1], 0.16 - i * 0.03, 0.16 - i * 0.03, INK);
    bar(A, pts[i + 1], [pts[i + 1][0] + sd * 0.25, pts[i + 1][1] - 0.15, pts[i + 1][2] + 0.4], 0.07, 0.07, INK2, 0); // barb
  }
  bar(A, pts[3], [pts[3][0] + sd * 0.05, pts[3][1] + 0.1, pts[3][2] + 0.45], 0.12, 0.12, GM, 0);
});
// ---- SCYTHE FORELEGS (ArmN / ArmP): raised, folded, a stepped crystal blade with a glowing edge
[-1, 1].forEach((sd) => {
  const sh = [sd * 0.75, 3.65, -0.85];
  const A = joint(sd < 0 ? 'ArmN' : 'ArmP', sh, { type: 'move', axis: [1, 0, 0], amp: 0.07, speed: 1.4, phase: sd });
  const el = [sd * 1.2, 4.45, -1.85];
  put(A, box(0.4, 0.4, 0.4), INK, sh);
  bar(A, sh, el, 0.34, 0.3, INK);
  bar(A, [sh[0], sh[1] + 0.2, sh[2] - 0.2], [el[0], el[1] + 0.2, el[2] + 0.1], 0.3, 0.14, FACETS[0], -0.3); // armour
  put(A, box(0.4, 0.4, 0.4), INK2, el);
  const bl = [el, [sd * 1.28, 4.0, -2.45], [sd * 1.12, 3.2, -2.7], [sd * 0.82, 2.6, -2.4]];
  for (let i = 0; i < 3; i++) {
    bar(A, bl[i], bl[i + 1], 0.3 - i * 0.06, 0.16, FACETS[2]);
    const e0 = [bl[i][0] - sd * 0.05, bl[i][1], bl[i][2] + 0.12], e1 = [bl[i + 1][0] - sd * 0.05, bl[i + 1][1], bl[i + 1][2] + 0.12];
    if (i) bar(A, e0, e1, 0.08, 0.08, GC, 0.05); // the glowing cutting edge
    put(A, slope(0.08, 0.1, 0.25), FANG, [(e0[0] + e1[0]) / 2, (e0[1] + e1[1]) / 2, (e0[2] + e1[2]) / 2 + 0.12], [0, Math.PI, 0]); // a tooth
  }
  bar(A, bl[3], [bl[3][0] - sd * 0.15, bl[3][1] - 0.25, bl[3][2] + 0.25], 0.12, 0.12, GM, 0); // hooked tip
  prong(A, el, [sd * 0.4, 1, 0.3], 0.5, 0.16, INK2); // elbow spur
});
// ---- FOUR DANGLING HIND LEGS: thin, spined, glowing claws
[0.0, 0.6].forEach((z) => {
  [-1, 1].forEach((sd) => {
    const hip = [sd * 0.6, 3.3, z], knee = [sd * 1.15, 2.85, z + 0.1], foot = [sd * 1.25, 2.1, z + 0.4];
    bar(root, hip, knee, 0.16, 0.16, INK);
    put(root, box(0.2, 0.2, 0.2), INK2, knee);
    prong(root, knee, [sd * 0.4, 0.8, 0.4], 0.3, 0.1, INK2);
    bar(root, knee, foot, 0.13, 0.13, INK);
    put(root, box(0.1, 0.2, 0.1), GM, [foot[0], foot[1] - 0.1, foot[2]]);
  });
});
// ---- RAZOR PRISM WINGS (flap): fanned jewel plank facets, glowing leading edges, saw-tooth tips, staring wing-eyes
[-1, 1].forEach((sd) => {
  const w = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 0.9, 4.6, 0.3], { type: 'wing', sd });
  const up = [0, 0, -1];
  const FR = [sd * 1.0, 4.9, 0.4];
  // forewing: planks fanning up + out, longest in the middle
  [[0.95, 3.6, 0.85], [0.75, 4.6, 1.0], [0.55, 5.0, 1.0], [0.35, 4.6, 0.95], [0.15, 3.8, 0.85]].forEach(([a, len, wd], i) => {
    const dir = [sd * Math.cos(a), Math.sin(a), -0.05];
    plank(w, [FR[0], FR[1], FR[2] + i * 0.03], dir, len, wd, 0.1, FACETS[(i * 2) % 6], up);
    plank(w, [FR[0] + sd * Math.cos(a) * len * 0.55, FR[1] + Math.sin(a) * len * 0.55, FR[2] + i * 0.03 - 0.06], dir, len * 0.42, wd * 0.55, 0.08, FACETS[(i * 2 + 3) % 6], up); // inner facet
    const tip = [FR[0] + sd * Math.cos(a) * len, FR[1] + Math.sin(a) * len, FR[2] + i * 0.03];
    plank(w, tip, [sd * Math.cos(a - 0.2), Math.sin(a - 0.2), 0], 0.5, 0.2, 0.1, FANG, up); // saw tooth
    if (i === 0) plank(w, [FR[0], FR[1] + 0.35, FR[2] - 0.08], dir, len, 0.16, 0.08, GC, up); // glowing leading edge
  });
  // hindwing: planks fanning down + out
  const HR = [sd * 1.0, 4.2, 0.65];
  [[-0.15, 3.0, 0.85], [-0.45, 3.2, 0.9], [-0.8, 3.0, 0.85], [-1.15, 2.5, 0.75]].forEach(([a, len, wd], i) => {
    const dir = [sd * Math.cos(a), Math.sin(a), 0.1];
    plank(w, [HR[0], HR[1], HR[2] + i * 0.03], dir, len, wd, 0.1, FACETS[(i * 2 + 1) % 6], up);
    const tip = [HR[0] + sd * Math.cos(a) * len, HR[1] + Math.sin(a) * len, HR[2] + i * 0.03];
    plank(w, tip, [sd * Math.cos(a - 0.3), Math.sin(a - 0.3), 0], 0.45, 0.18, 0.1, FANG, up);
    if (i === 0) plank(w, [HR[0], HR[1] + 0.35, HR[2] - 0.08], dir, len, 0.12, 0.08, GV, up);
  });
  // dark veins from the root
  [0.75, 0.35].forEach((a) => plank(w, [FR[0], FR[1], FR[2] - 0.12], [sd * Math.cos(a), Math.sin(a), 0], 3.6, 0.08, 0.06, INK2, up));
  // the staring wing-eyes: a dark almond, a glowing slit, a white pupil (forewing big, hindwing small)
  [[[sd * 3.7, 7.1, 0.2], 1.0, GM], [[sd * 2.9, 2.9, 0.6], 0.65, GC]].forEach(([p, r, g]) => {
    put(w, box(r, r * 0.45, 0.08), INK2, [p[0], p[1], p[2] - 0.12], [0, 0, sd * 0.45]);
    put(w, box(r * 0.75, r * 0.14, 0.08), g, [p[0], p[1], p[2] - 0.18], [0, 0, sd * 0.45]);
    put(w, box(r * 0.16, r * 0.3, 0.06), GW, [p[0], p[1], p[2] - 0.22]);
  });
});
// ---- CROWN OF CRYSTAL BLADES (spins) above it
const HC = [0, 6.9, 0.0];
const halo = joint('Halo', HC, { type: 'move', axis: [0, 1, 0], spin: 1.5 });
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  put(halo, box(0.78, 0.14, 0.14), GV, [Math.cos(a) * 0.95, HC[1], Math.sin(a) * 0.95], [0, -a + Math.PI / 2, 0]);
  prong(halo, [Math.cos(a + 0.4) * 0.95, HC[1], Math.sin(a + 0.4) * 0.95], [Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5], k % 2 ? 0.5 : 0.8, 0.16, k % 2 ? GM : FACETS[2], k % 2 ? null : GM);
}
// ---- RAZOR SHARD RING (spins the other way) circling below it
const OC = [0, 2.2, 0.2];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], spin: -0.9 });
for (let k = 0; k < 16; k++) {
  const a = (k / 16) * Math.PI * 2;
  put(orbit, box(0.9, 0.06, 0.06), GM, [Math.cos(a + 0.2) * 2.3, OC[1], OC[2] + Math.sin(a + 0.2) * 2.3], [0, -(a + 0.2) + Math.PI / 2, 0]);
}
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2;
  const s = k % 2 ? 0.26 : 0.36;
  const p = [Math.cos(a) * 2.3, OC[1] + Math.sin(a * 2) * 0.2, OC[2] + Math.sin(a) * 2.3];
  put(orbit, box(s * 0.7, s * 2.4, s * 0.7), k % 2 ? [GC, GM, GV][k % 3] : FACETS[k % 6], p, [0.5, a, 0.3]);
}
// ---- VFX
fx('WingN', [-3.4, 5.6, 0.3], 'glitter', { onPart: true, color: 0xff6ae0, color2: 0x7af7ff, rate: 10 });
fx('WingP', [3.4, 5.6, 0.3], 'glitter', { onPart: true, color: 0xff6ae0, color2: 0x7af7ff, rate: 10 });
fx('body', [0, 4.2, 0.1], 'aura', { onPart: true, color: 0xb02aff, color2: 0x3a0a5a, rate: 4 });
fx('Orbit', [0, 2.2, 0.2], 'stars', { onPart: true, color: 0xffffff, color2: 0xff7ae8, rate: 7 });
fx('Halo', [0, 6.9, 0.0], 'lightning', { color: 0xff5ae8, color2: 0x9fefff, rate: 10, light: 6 });
// ---- ITS OWN TRICKS
act('Scythe Slash', 1.5, [
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.45, t1: 0.9 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.6, t1: 1.05 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.4, t1: 1.2 },
  { p: 'body', k: 'lift', a: -0.5, c: 'bump', t0: 0.4, t1: 1.2 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 5, t0: 0, t1: 1.5 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'wave', f: 5, t0: 0, t1: 1.5 },
]);
act('Wing Flare', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'lift', a: 1.2, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'Halo', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 2.2 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0, t1: 2.2 },
]);
act('Death Dive', 1.8, [
  { p: 'body', k: 'lift', a: 1.6, c: 'bump', t0: 0, t1: 0.8 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0.6, t1: 1.6 },
  { p: 'body', k: 'lift', a: -0.8, c: 'bump', t0: 0.8, t1: 1.6 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'hold', t0: 0.6, t1: 1.6 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'hold', t0: 0.6, t1: 1.6 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0.7, t1: 1.6 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0.7, t1: 1.6 },
]);
act('Razor Cyclone', 2.2, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 2.2 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.35, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'hold', t0: 0, t1: 2.2 },
]);
// ==== MODEL END
