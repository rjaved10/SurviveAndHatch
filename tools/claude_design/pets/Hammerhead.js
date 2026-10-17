// META {"name":"Hammerhead","rarity":"Cosmic","egg":"Abyss","anim":"Wolf","accent":"#2ef6ff","bg":"#05081a","cam":[0,4.2,19],"look":[0,3.4,0]}
// ==== MODEL START
// HAMMERHEAD (COSMIC): an abyssal cosmic predator. Midnight-black hide armoured with spined dorsal plates,
// jagged bioluminescent cyan stripes and glowing gill slits. Its wide hammer is ridged with armour and ends in
// eye-stalks: narrow glowing slit eyes under heavy angry brows, a row of glowing pit-eyes along the front edge.
// Its jaw hangs open in a snarl: rows of jagged teeth around a glowing abyss-light throat. Razor-edged fins,
// a spiked crescent tail, and a tilted ring of void shards + a counter-spinning ring of star blades orbit it.
const SKIN = S(0x161b3e), SKIN2 = S(0x0c1028), ARM = S(0x262a58), ARM2 = S(0x1c1f44), BELLY = S(0x2c3a5e);
const MOUTH = P(0x07040e), TOOTH = P(0xece6cf), BONE = S(0xcfc6aa), VOID = S(0x2a1450);
const GC = G(0x2ef6ff), GV = G(0x9b4dff), GW = G(0xd8fbff), GM = G(0xff3ad0);
// (local helpers: a point ON an ellipsoid surface in direction d + its outward normal; a thing lying on it)
const surf = (C, R, d, out) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const n = V(u.x / R[0], u.y / R[1], u.z / R[2]).normalize();
  const p = V(C[0] + u.x * R[0], C[1] + u.y * R[1], C[2] + u.z * R[2]).add(n.clone().multiplyScalar(out || 0));
  return { p: [p.x, p.y, p.z], n: [n.x, n.y, n.z] };
};
const onSurf = (parent, geo, mat, C, R, d, out) => {
  const s = surf(C, R, d, out);
  const m = put(parent, geo, mat, s.p);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), V(...s.n));
  return m;
};
// a swept shark fin (curved 2D outline, extruded thin): base = root of the leading edge, span = the way it
// sticks out, chordDir = backwards along its root. Returns world points along its trailing edge (tip first).
const fin = (parent, base, span, chordDir, h, chord, sweep, thick, mat) => {
  const sh = new T.Shape();
  sh.moveTo(0, 0);
  sh.quadraticCurveTo(sweep * 0.15, h * 0.75, sweep, h);
  sh.quadraticCurveTo(chord * 0.55 + sweep * 0.25, h * 0.3, chord, 0);
  sh.lineTo(0, 0);
  const g = new T.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: true, bevelThickness: thick * 0.4, bevelSize: thick * 0.4, bevelSegments: 1, curveSegments: 5 });
  g.translate(0, -thick * 0.6, -thick / 2);
  const U = V(...span).normalize();
  const C = V(...chordDir).normalize();
  C.sub(U.clone().multiplyScalar(C.dot(U))).normalize();
  const N = new T.Vector3().crossVectors(C, U);
  g.applyMatrix4(new T.Matrix4().makeBasis(C, U, N));
  const m = new T.Mesh(g, mat);
  const q = loc(parent, base);
  m.position.set(q[0], q[1], q[2]);
  parent.add(m);
  const W = (x, y) => { const v = U.clone().multiplyScalar(y).add(C.clone().multiplyScalar(x)); return [base[0] + v.x, base[1] + v.y, base[2] + v.z]; };
  // trailing edge (quadratic from the tip back to the root's end)
  const te = [];
  for (let i = 0; i <= 4; i++) {
    const t = i / 4, a = [sweep, h - thick], c = [chord * 0.55 + sweep * 0.25, h * 0.3], b = [chord, 0];
    te.push(W((1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]));
  }
  return te;
};
// razor serrations along a fin's trailing edge: little blades pointing back + outward
const serrate = (parent, te, out, mat) => {
  for (let i = 1; i < te.length - 1; i++) {
    const a = te[i - 1], b = te[i + 1];
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    spike(parent, te[i], [out[0] - d[0] * 0.3, out[1] - d[1] * 0.3, out[2] - d[2] * 0.3 + 0.6], 0.42, 0.1, mat, 4);
  }
};
const shard = (parent, p, r, mat, rot) => { const o = new T.OctahedronGeometry(r, 0); o.scale(0.45, 1.6, 0.45); return put(parent, o, mat, p, rot); };
// ---- BODY: a long, low torpedo with a dark steel belly
const BC = [0, 3.4, 0.6], BR = [1.35, 1.2, 2.5];
put(root, blob(BR[0], BR[1], BR[2], 2), SKIN, BC);
onSurf(root, blob(1.1, 0.42, 2.0, 2), BELLY, BC, BR, [0, -1, -0.1], -0.36);
// jagged bioluminescent stripes (zig-zag lightning) down each flank + glowing spots
[-1, 1].forEach((sd) => {
  [[0.38, GC, 0.075], [-0.12, GV, 0.06]].forEach(([y0, mat, r]) => {
    const pts = [];
    for (let i = 0; i <= 9; i++) {
      const z = -0.62 + i * 0.17;
      pts.push(surf(BC, BR, [sd, y0 + (i % 2 ? 0.16 : -0.06) - i * 0.012, z], 0.0).p);
    }
    chain(root, pts, r, r * 0.7, mat, 4);
  });
  // GLOWING GILL SLITS behind the head
  for (let k = 0; k < 4; k++) {
    const z = -0.78 + k * 0.11;
    const a = surf(BC, BR, [sd, 0.22, z], -0.02).p, b = surf(BC, BR, [sd, -0.32, z + 0.03], -0.02).p;
    limb(root, a, b, 0.07, 0.05, GC, 4);
  }
  [[0.6, 0.15], [0.75, 0.35], [0.5, 0.55]].forEach(([y, z], k) => put(root, ball(0.08, 0), k % 2 ? GM : GC, surf(BC, BR, [sd * 0.75, y, z], 0).p));
});
// ARMOURED SPINE: overlapping plates down the back, each with a hooked blade
for (let i = 0; i < 7; i++) {
  const z = -0.8 + i * 0.56;
  if (Math.abs(z - 0.25) < 0.45) continue; // (the dorsal fin sits here)
  const s = surf(BC, BR, [0, 1, z / 2.5 * 1.6], -0.05);
  const pl = put(root, box(0.85 - Math.abs(i - 3) * 0.06, 0.16, 0.6), i % 2 ? ARM : ARM2, s.p);
  pl.quaternion.setFromUnitVectors(V(0, 1, 0), V(...s.n));
  spike(root, s.p, [0, 0.8, 1], 0.55 - Math.abs(i - 3) * 0.04, 0.13, BONE, 4);
  put(root, box(0.1, 0.05, 0.4), GC, [s.p[0], s.p[1] + 0.06, s.p[2] - 0.05]);
}
// side armour scutes over the shoulders
[-1, 1].forEach((sd) => [[-0.5, 0.55], [0.2, 0.6], [0.9, 0.5]].forEach(([z, y]) => {
  const s = surf(BC, BR, [sd * 0.8, y, z / 2.5 * 1.6], -0.05);
  const pl = put(root, box(0.55, 0.12, 0.5), ARM2, s.p);
  pl.quaternion.setFromUnitVectors(V(0, 1, 0), V(...s.n));
}));
// DORSAL FIN: tall, swept, serrated, glowing leading tip
const db = surf(BC, BR, [0, 1, 0.12], -0.2).p;
const dte = fin(root, db, [0, 1, 0], [0, 0, 1], 2.3, 1.7, 1.45, 0.22, SKIN2);
serrate(root, dte, [0, 0.2, 0], ARM);
spike(root, dte[0], [0, 0.4, 1], 0.7, 0.13, GC, 4);
put(root, ball(0.14, 1), GC, dte[0]);
// ---- HEAD: snout + a wide armoured hammer
const SN = [0, 3.28, -1.95], SNR = [1.12, 0.92, 1.05];
put(root, blob(SNR[0], SNR[1], SNR[2], 2), SKIN, SN);
put(root, blob(2.55, 0.3, 0.72, 1), SKIN, [0, 3.72, -2.45]);
put(root, blob(2.35, 0.14, 0.6, 1), SKIN2, [0, 3.48, -2.4]); // (underside lip)
put(root, box(1.0, 0.2, 0.9), ARM, [0, 4.02, -2.3], [0.12, 0, 0]); // centre crest plate
spike(root, [0, 4.1, -2.0], [0, 0.6, 1], 0.7, 0.18, BONE, 4);
[-1, 1].forEach((sd) => {
  // swept hammer wings ending in eye-stalks
  put(root, blob(1.0, 0.27, 0.6, 1), SKIN, [sd * 2.45, 3.74, -2.25], [0, sd * 0.25, sd * 0.06]);
  put(root, box(0.8, 0.16, 0.55), ARM2, [sd * 1.15, 3.98, -2.4], [0.1, sd * 0.12, sd * 0.12]); // ridge plates
  put(root, box(0.7, 0.14, 0.5), ARM, [sd * 2.0, 3.93, -2.3], [0.1, sd * 0.2, sd * 0.1]);
  // glowing pit-eyes along the front edge
  for (let k = 0; k < 3; k++) put(root, blob(0.14, 0.09, 0.07, 0), k === 1 ? GM : GC, [sd * (0.75 + k * 0.55), 3.72, -3.12 + k * 0.05]);
  // eye stalk + socket + narrow glowing slits + heavy angry brow
  limb(root, [sd * 2.7, 3.72, -2.2], [sd * 3.15, 4.25, -2.4], 0.36, 0.3, SKIN, 6);
  const E = [sd * 3.2, 4.38, -2.45];
  put(root, blob(0.52, 0.44, 0.5, 1), SKIN2, E);
  put(root, blob(0.46, 0.13, 0.12, 1), GC, [sd * 3.15, 4.36, -2.93], [0, sd * 0.25, sd * 0.4]);
  put(root, blob(0.12, 0.11, 0.34, 1), GC, [sd * 3.7, 4.4, -2.5], [0.3, 0, 0]); // (side slit)
  put(root, blob(0.07, 0.07, 0.03, 0), P(0xffffff), [sd * 3.0, 4.3, -3.03]);
  put(root, box(0.95, 0.18, 0.62), ARM, [sd * 3.12, 4.66, -2.6], [0.28, sd * 0.2, sd * 0.5]);
  spike(root, [sd * 3.45, 4.75, -2.45], [sd * 0.6, 0.7, 1], 0.85, 0.15, BONE, 4); // brow horn
  spike(root, [sd * 3.65, 4.2, -2.3], [sd * 1, -0.2, 0.5], 0.55, 0.11, ARM2, 4);
  put(root, blob(0.5, 0.3, 0.55, 1), SKIN, [sd * 0.75, 2.6, -1.75]); // (jaw muscle, joins the jaw)
});
// SNARLING MOUTH: dark gullet, glowing throat, a row of jagged upper teeth
put(root, blob(0.88, 0.36, 0.7, 1), MOUTH, [0, 2.55, -2.35]);
put(root, blob(0.62, 0.16, 0.5, 1), GC, [0, 2.5, -2.35]);
put(root, blob(0.5, 0.12, 0.3, 1), GC, [0, 2.5, -2.62]); // (the abyss-light tongue, seen from the front)
for (let i = 0; i <= 8; i++) {
  const t = -1.15 + i * (2.3 / 8);
  const p = [Math.sin(t) * 0.86, 2.72, -1.95 - Math.cos(t) * 0.9];
  spike(root, p, [-Math.sin(t) * 0.1, -1, -Math.cos(t) * 0.12], i % 2 ? 0.34 : 0.46, 0.08, TOOTH, 4);
}
// ---- LOWER JAW (snaps): hangs open, its own teeth pointing up
const jaw = joint('Jaw', [0, 2.7, -1.3], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.4 });
put(jaw, blob(0.98, 0.27, 1.05, 1), SKIN, [0, 2.18, -2.0], [-0.22, 0, 0]);
put(jaw, blob(0.82, 0.18, 0.85, 1), BELLY, [0, 2.04, -1.9], [-0.22, 0, 0]);
put(jaw, blob(0.7, 0.1, 0.75, 1), MOUTH, [0, 2.4, -2.0], [-0.22, 0, 0]);
for (let i = 0; i <= 7; i++) {
  const t = -1.1 + i * (2.2 / 7);
  const z = -1.95 - Math.cos(t) * 0.92;
  const p = [Math.sin(t) * 0.82, 2.36 + (z + 1.95) * 0.22, z];
  spike(jaw, p, [0, 1, -0.1], i % 2 ? 0.3 : 0.4, 0.075, TOOTH, 4);
}
spike(jaw, [0, 2.0, -2.6], [0, -0.4, -1], 0.5, 0.16, ARM, 4); // chin barb
// ---- PECTORAL + PELVIC FINS (paddle): razor-edged armoured blades
[-1, 1].forEach((sd) => {
  const fb = surf(BC, BR, [sd * 0.9, -0.45, -0.5], -0.25).p;
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', fb, { type: 'leg', phase: sd });
  const te = fin(F, [fb[0], fb[1], fb[2] - 0.2], [sd * 1, -0.42, 0.25], [0, 0, 1], 2.2, 1.2, 1.15, 0.18, SKIN2);
  serrate(F, te, [sd * 0.5, -0.3, 0], ARM);
  spike(F, te[0], [sd * 1, -0.35, 0.6], 0.6, 0.1, GC, 4);
  put(F, box(0.55, 0.14, 0.7), ARM, [fb[0] + sd * 0.35, fb[1] - 0.12, fb[2] + 0.1], [0, 0, sd * -0.4]);
  const bb = surf(BC, BR, [sd * 0.5, -0.8, 0.6], -0.2).p;
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', bb, { type: 'leg', phase: -sd });
  const te2 = fin(B, bb, [sd * 0.55, -0.85, 0.15], [0, 0, 1], 0.95, 0.75, 0.6, 0.14, SKIN2);
  spike(B, te2[0], [sd * 0.4, -0.6, 0.6], 0.35, 0.07, GV, 4);
});
// ---- TAIL (lashes): spiked stalk + crescent blade with glowing tips
const tail = joint('Tail', [0, 3.45, 2.6], { type: 'move', axis: [0, 1, 0], amp: 0.32, speed: 2.6 });
limb(tail, [0, 3.45, 2.5], [0, 3.65, 4.0], 0.9, 0.32, SKIN, 8);
put(tail, ball(0.34, 1), SKIN2, [0, 3.65, 4.0]);
[[3.0, 0.42], [3.5, 0.3]].forEach(([z, l]) => spike(tail, [0, 3.95 + (z - 3) * 0.1, z], [0, 1, 0.8], l, 0.12, BONE, 4));
[-1, 1].forEach((sd) => put(tail, blob(0.18, 0.06, 0.6, 0), GC, [sd * 0.52, 3.55, 3.2], [0, sd * 0.1, 0]));
const tu = fin(tail, [0, 3.6, 3.7], [0, 1, 0.3], [0, 0, 1], 2.0, 0.8, 1.3, 0.18, SKIN2);
const tl = fin(tail, [0, 3.75, 3.75], [0, -1, 0.4], [0, 0, 1], 1.35, 0.65, 0.7, 0.18, SKIN2);
spike(tail, tu[0], [0, 0.5, 1], 0.6, 0.11, GC, 4);
spike(tail, tl[0], [0, -0.5, 1], 0.45, 0.1, GC, 4);
serrate(tail, tu, [0, 0, 0.2], ARM);
// ---- VOID RING (spins): a tilted ring of jagged void shards orbiting it
const orbit = joint('Orbit', [0, 3.4, 0.5], { type: 'move', axis: [0, 1, 0], spin: 0.7 });
const OR = 3.9, tilt = 0.3;
const ringG = new T.TorusGeometry(OR, 0.05, 3, 48); ringG.rotateX(Math.PI / 2); ringG.rotateZ(tilt);
put(orbit, ringG, GV, [0, 3.4, 0.5]);
const onRing = (a, r) => [Math.cos(a) * r * Math.cos(tilt), 3.4 + Math.cos(a) * r * Math.sin(tilt), 0.5 + Math.sin(a) * r];
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2 + 0.3;
  shard(orbit, onRing(a, OR), k % 2 ? 0.3 : 0.42, k % 3 === 0 ? GM : VOID, [0.4 * k, a, 0.5]);
  if (k % 3 !== 0) shard(orbit, onRing(a + 0.12, OR + 0.1), 0.18, GC, [0.2, a, -0.6]);
}
// ---- STAR BLADES (counter-spin): four-point glowing stars on a wider, flatter ring
const blades = joint('Orbit2', [0, 3.6, 0.5], { type: 'move', axis: [0, 1, 0], spin: -1.1 });
for (let k = 0; k < 5; k++) {
  const a = (k / 5) * Math.PI * 2;
  const p = [Math.cos(a) * 4.5, 4.4 + Math.sin(a * 2) * 0.35, 0.5 + Math.sin(a) * 4.5];
  const m = k % 2 ? GW : GC;
  const s1 = new T.OctahedronGeometry(0.32, 0); s1.scale(0.25, 1, 0.25);
  const s2 = new T.OctahedronGeometry(0.32, 0); s2.scale(1, 0.25, 0.25);
  put(blades, s1, m, p); put(blades, s2, m, p);
}
// ---- VFX
fx('body', [0, 3.4, 0.6], 'aura', { onPart: true, color: 0x1a6cff, color2: 0x5a1aa8, rate: 4 });
fx('Jaw', [0, 2.4, -2.4], 'bubbles', { color: 0x7ff8ff, color2: 0x2ef6ff, rate: 8, light: 6 });
fx('Orbit', [0, 3.4, 0.5], 'stars', { onPart: true, color: 0xffffff, color2: 0x9b4dff, rate: 8 });
fx('body', [-3.15, 4.36, -2.95], 'sparks', { color: 0x2ef6ff, color2: 0xffffff, rate: 6, speed: [1.2, 2.2], light: 3 });
fx('body', [3.15, 4.36, -2.95], 'sparks', { color: 0x2ef6ff, color2: 0xffffff, rate: 6, speed: [1.2, 2.2], light: 3 });
// ---- ITS OWN TRICKS
act('Frenzy Lunge', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'bump', t0: 0.55, t1: 1.3 },
  { p: 'body', k: 'lift', a: -0.6, c: 'bump', t0: 0.55, t1: 1.3 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'hold', t0: 0, t1: 0.7 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'wave', f: 6, t0: 0.7, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 4, t0: 0, t1: 1.6 },
]);
act('Death Roll', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: Math.PI * 2, c: 'ramp', t0: 0.1, t1: 1.5 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 1.8 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 5, t0: 0, t1: 1.8 },
]);
act('Jaw Snap', 1.4, [
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'wave', f: 3.5, t0: 0, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.18, c: 'wave', f: 3.5, t0: 0, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'hold', t0: 0, t1: 1.4 },
]);
act('Abyss Vortex', 2.4, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'body', k: 'lift', a: 1.4, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Orbit2', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0.2, t1: 2.2 },
]);
// ==== MODEL END
