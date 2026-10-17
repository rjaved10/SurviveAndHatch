// META {"name":"Hammerhead","rarity":"Cosmic","egg":"Abyss","anim":"Wolf","accent":"#5ef2ff","bg":"#0a0f24","cam":[0,4.4,17],"look":[0,3.4,0]}
// ==== MODEL START
// HAMMERHEAD (COSMIC): a chunky deep-space shark that swims through the air: midnight-violet skin full of galaxy
// sparkles, glowing cyan tide stripes, a big hammer head with huge shiny eyes on its glowing eye-pods, a toothy
// grin, a star on its tall dorsal fin, a spinning star halo and a tilted ring of little planets orbiting it.
const SKIN = S(0x2b2d7a), SKIN2 = S(0x1f2060), BELLY = S(0x8ec8f5), BELLY2 = S(0x6aaee6), MOUTH = P(0x14102a), TOOTH = P(0xffffff);
const GC = G(0x5ef2ff), GPK = G(0xff7ae8), GW = G(0xffffff), GV = G(0xa06bff), GY = G(0xffe27a);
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
// a real shark fin: a curved swept 2D fin shape, extruded thin with a soft bevel. base = root of the fin's
// leading edge, span = direction it sticks out, chordDir = backwards along its root; h, chord, sweep in units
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
  // returns the world point of the fin's tip (for a glowing tip)
  const tip = U.clone().multiplyScalar(h - thick).add(C.clone().multiplyScalar(sweep * 0.97));
  return [base[0] + tip.x, base[1] + tip.y, base[2] + tip.z];
};
const star = (parent, p, r, mat) => { // a little 4-point star (two crossed flat diamonds)
  const a = new T.OctahedronGeometry(r, 0); a.scale(0.35, 1, 0.35);
  const b = new T.OctahedronGeometry(r, 0); b.scale(1, 0.35, 0.35);
  put(parent, a, mat, p); put(parent, b, mat, p);
};
// ---- BODY: a chubby torpedo with a pale belly
const BC = [0, 3.4, 0.5], BR = [1.55, 1.45, 2.2];
put(root, blob(BR[0], BR[1], BR[2], 2), SKIN, BC);
onSurf(root, blob(1.25, 0.5, 1.8, 2), BELLY, BC, BR, [0, -1, -0.15], -0.44);
// glowing cyan tide stripes down each flank + galaxy sparkles on the back
[-1, 1].forEach((sd) => {
  [[-0.35, 0.75], [0.05, 0.6], [0.45, 0.45]].forEach(([z, h]) => {
    const pts = [];
    for (let i = 0; i <= 4; i++) { const y = -0.25 + (i / 4) * h; pts.push(surf(BC, BR, [sd, y, z + y * 0.35], 0.0).p); }
    chain(root, pts, 0.07, 0.05, GC, 4);
  });
});
sphereDirs(40).forEach((d, i) => {
  if (d[1] < 0.2 || Math.abs(d[0]) > 0.75) return;
  const s = surf(BC, BR, d, 0.0);
  put(root, ball(i % 3 === 0 ? 0.11 : 0.07, 0), [GW, GPK, GC][i % 3], s.p);
});
// DORSAL FIN with a glowing star
const db = surf(BC, BR, [0, 1, -0.25], -0.2).p;
put(root, ball(0.12, 1), GC, fin(root, db, [0, 1, 0], [0, 0, 1], 1.85, 1.6, 1.1, 0.22, SKIN2));
star(root, [0.0, db[1] + 0.9, db[2] + 0.85], 0.3, GY);
// ---- HEAD (nods): round snout, the hammer with big eye-pods on its ends, a toothy grin underneath
const head = joint('Head', [0, 3.4, -0.9], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.5 });
const SN = [0, 3.45, -1.3], SNR = [1.3, 1.15, 1.12];
put(head, blob(SNR[0], SNR[1], SNR[2], 2), SKIN, SN);
put(head, blob(1.9, 0.42, 0.62, 2), SKIN, [0, 4.05, -1.72]);
put(head, blob(1.5, 0.1, 0.4, 1), SKIN2, [0, 4.44, -1.62]); // ridge on top of the hammer
[-1, 1].forEach((sd) => {
  const pod = [sd * 1.9, 4.0, -1.82];
  put(head, ball(0.6, 2), SKIN, pod);
  const en = V(sd * 0.3, 0.05, -1).normalize();
  const ep = [pod[0] + en.x * 0.5, pod[1] + en.y * 0.5, pod[2] + en.z * 0.5];
  eye(head, ep, [en.x, en.y, en.z], 0.47, 0x10306a);
  const ring = put(head, new T.TorusGeometry(0.53, 0.07, 4, 16), GC, [ep[0] + en.x * 0.04, ep[1], ep[2] + en.z * 0.04]);
  ring.quaternion.setFromUnitVectors(V(0, 0, 1), en);
  put(head, blob(0.16, 0.28, 0.28, 1), GC, [sd * 2.48, 4.0, -1.8]); // glowing pod tips
  onSurf(head, flat(0.22, 0.05, 0.15, 1), P(0xff86c0), SN, SNR, [sd * 0.62, -0.05, -0.8], -0.01);
});
// pale chin + the grin
const CC = [0, 3.0, -1.72], CR = [1.05, 0.7, 0.88];
put(head, blob(CR[0], CR[1], CR[2], 2), BELLY, CC);
const grin = [];
for (let i = 0; i <= 10; i++) { const t = -1 + i / 5; grin.push(surf(CC, CR, [t * 0.85, 0.25 + 0.35 * t * t, -1], 0.02).p); }
chain(head, grin, 0.08, 0.08, MOUTH, 5);
for (let i = 1; i < 10; i++) spike(head, [grin[i][0], grin[i][1] + 0.02, grin[i][2] - 0.02], [0, -1, -0.25], 0.22, 0.08, TOOTH, 4);
// a glowing star mark on the forehead
star(head, surf(SN, SNR, [0, 0.55, -1], 0.05).p, 0.22, GC);
// ---- PECTORAL + PELVIC FINS (paddle as it swims)
[-1, 1].forEach((sd) => {
  const fb = surf(BC, BR, [sd * 0.9, -0.4, -0.45], -0.25).p;
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', fb, { type: 'leg', phase: sd });
  put(F, ball(0.12, 1), GC, fin(F, [fb[0], fb[1], fb[2] - 0.2], [sd * 1, -0.5, 0.15], [0, 0, 1], 1.9, 1.1, 0.9, 0.18, SKIN2));
  const bb = surf(BC, BR, [sd * 0.5, -0.8, 0.6], -0.2).p;
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', bb, { type: 'leg', phase: -sd });
  fin(B, bb, [sd * 0.55, -0.85, 0.1], [0, 0, 1], 0.85, 0.75, 0.5, 0.14, SKIN2);
});
// ---- TAIL (swishes): tapering stalk + crescent fin with glowing edges
const tail = joint('Tail', [0, 3.45, 2.4], { type: 'move', axis: [0, 1, 0], amp: 0.32, speed: 3.0 });
limb(tail, [0, 3.45, 2.3], [0, 3.65, 3.75], 0.95, 0.34, SKIN, 8);
put(tail, ball(0.36, 1), SKIN2, [0, 3.65, 3.75]);
put(tail, ball(0.14, 1), GC, fin(tail, [0, 3.6, 3.45], [0, 1, 0.25], [0, 0, 1], 1.8, 0.75, 1.15, 0.18, SKIN2));
put(tail, ball(0.12, 1), GC, fin(tail, [0, 3.75, 3.5], [0, -1, 0.35], [0, 0, 1], 1.2, 0.6, 0.6, 0.18, SKIN2));
// ---- STAR HALO (spins) floating over its head
const halo = joint('Halo', [0, 5.45, -1.1], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1, spin: 1.8 });
const hr = new T.TorusGeometry(0.85, 0.08, 4, 20); hr.rotateX(Math.PI / 2);
put(halo, hr, S(0xffcf4a), [0, 5.45, -1.1]); // (a studded gold ring; its stars glow)
for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; star(halo, [Math.cos(a) * 0.85, 5.45, -1.1 + Math.sin(a) * 0.85], 0.2, k % 2 ? GC : GW); }
// ---- PLANET RING (spins): a tilted ring of little planets orbiting the shark
const orbit = joint('Orbit', [0, 3.4, 0.4], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1, spin: 0.7 });
const OR = 3.45, tilt = 0.28;
const ringG = new T.TorusGeometry(OR, 0.05, 3, 48); ringG.rotateX(Math.PI / 2); ringG.rotateZ(tilt);
put(orbit, ringG, GV, [0, 3.4, 0.4]);
const onRing = (a) => [Math.cos(a) * OR * Math.cos(tilt), 3.4 + Math.cos(a) * OR * Math.sin(tilt), 0.4 + Math.sin(a) * OR];
put(orbit, ball(0.32, 1), GPK, onRing(0.4));
const sat = onRing(2.5);
put(orbit, ball(0.38, 1), S(0x4fd0e8), sat); // (the ringed planet is solid, its ring glows)
const sr = new T.TorusGeometry(0.58, 0.05, 3, 16); sr.rotateX(Math.PI / 2 - 0.4);
put(orbit, sr, GY, sat);
put(orbit, ball(0.26, 1), S(0xb07bff), onRing(4.3));
star(orbit, onRing(5.5), 0.3, GW);
// ---- ITS OWN TRICKS
act('Barrel Roll', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: Math.PI * 2, c: 'ramp', t0: 0.1, t1: 1.4 },
  { p: 'body', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 4, t0: 0, t1: 1.6 },
]);
act('Hammer Bonk', 1.5, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.55, c: 'bump', t0: 0.55, t1: 1.1 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'bump', t0: 0.6, t1: 1.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 6, t0: 1.0, t1: 1.5 },
]);
act('Star Whirl', 2.2, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: 1.6, c: 'bump', t0: 0, t1: 2.2 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Halo', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 2.2 },
]);
act('Tail Slap', 1.4, [
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.9, c: 'wave', f: 2.5, t0: 0, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: -0.3, c: 'wave', f: 2.5, t0: 0, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 2.5, t0: 0, t1: 1.4 },
]);
// ==== MODEL END
