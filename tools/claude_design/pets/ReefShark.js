// META {"name":"Reef Shark","rarity":"Cosmic","egg":"Abyss","anim":"Wolf","accent":"#ff6a3a","bg":"#0c0508","cam":[0,4.2,20],"look":[0,3.6,0]}
// ==== MODEL START
// REEF SHARK (COSMIC): a dead reef come alive as a shark. A blood-maroon torpedo body overgrown with a living
// REEF: branching coral antlers erupt from its back and head, barnacle clusters and coral plates armour its
// flanks, glowing coral tips. A brutal UNDERBITE: the huge lower jaw juts forward, packed with rows of jagged
// teeth round a glowing gullet. Deep-sea orb eyes glare under coral brows and an angler LURE dangles from its
// brow. Tall coral-branched dorsal fin, ragged pectoral fins, a crescent tail. A school of bone fish circles it
// on a tilted glowing ring and a crown of floating coral shards spins above its back.
const HIDE = S(0x4a1622), HIDE2 = S(0x2e0c15), HIDE3 = S(0x5e1f2c), BELLY = S(0x6a3a3a);
const CORAL = S(0xc8462a), CORAL2 = S(0x9a2e1e), CORAL3 = S(0xe0703a), BARN = S(0x6e6458), BARN2 = S(0x4a4238);
const BONE = S(0xc9b99a), MOUTH = P(0x0a0306), TOOTH = P(0xe8dcc0);
const GO = G(0xff6a3a), GL = G(0xc6ff3a), GY = G(0xffd27a);
const surf = (C, R, d, out) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const n = V(u.x / R[0], u.y / R[1], u.z / R[2]).normalize();
  const p = V(C[0] + u.x * R[0], C[1] + u.y * R[1], C[2] + u.z * R[2]).add(n.clone().multiplyScalar(out || 0));
  return { p: [p.x, p.y, p.z], n: [n.x, n.y, n.z] };
};
// a swept fin (curved outline, extruded thin). Returns its tip.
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
  const v = U.clone().multiplyScalar(h).add(C.clone().multiplyScalar(sweep));
  return [base[0] + v.x, base[1] + v.y, base[2] + v.z];
};
// branching coral: a forked antler of tapering branches with glowing tips (deterministic)
const coral = (parent, base, dir, len, r, depth, k) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const tip = [base[0] + d.x * len, base[1] + d.y * len, base[2] + d.z * len];
  limb(parent, base, tip, r, r * 0.62, (k % 2) ? CORAL : CORAL2, 5);
  if (depth <= 0) { put(parent, ball(r * 0.85, 0), GO, tip); return; }
  put(parent, ball(r * 0.62, 0), CORAL3, tip);
  const side = new T.Vector3().crossVectors(d, V(0.3, 0.2, 1).normalize()).normalize();
  [-1, 1].forEach((s, i) => {
    const nd = d.clone().multiplyScalar(0.8).add(side.clone().multiplyScalar(s * 0.65)).add(V(0, 0.25, 0)).normalize();
    coral(parent, tip, [nd.x, nd.y, nd.z], len * 0.68, r * 0.62, depth - 1, k + i + 1);
  });
};
// a barnacle cluster: little volcano cones on a surface
const barnacles = (parent, C, R, d, n) => {
  for (let i = 0; i < n; i++) {
    const dd = [d[0] + Math.sin(i * 2.4) * 0.18, d[1] + Math.cos(i * 2.4) * 0.18, d[2] + Math.sin(i * 1.3) * 0.18];
    const s = surf(C, R, dd, -0.05);
    const m = put(parent, new T.CylinderGeometry(0.07, 0.16 - (i % 2) * 0.04, 0.22, 5), i % 2 ? BARN : BARN2, s.p);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), V(...s.n));
  }
};
// ---- BODY: a long, heavy torpedo, pale-scarred belly
const BC = [0, 3.4, 0.6], BR = [1.3, 1.22, 2.7];
put(root, blob(BR[0], BR[1], BR[2], 2), HIDE, BC);
{ const s = surf(BC, BR, [0, -1, -0.05], -0.38); put(root, blob(1.05, 0.45, 2.15, 2), BELLY, s.p); }
put(root, blob(1.1, 0.95, 1.25, 2), HIDE, [0, 3.45, -1.75]); // head mass
put(root, blob(0.85, 0.6, 0.85, 1), HIDE3, [0, 3.6, -2.75]); // snout
put(root, blob(0.55, 0.4, 0.4, 1), HIDE3, [0, 3.62, -3.42]); // snout tip
// dark mottling stripes across the back
for (let i = 0; i < 5; i++) {
  const s = surf(BC, BR, [0, 1, -0.55 + i * 0.32], -0.06);
  const m = put(root, box(2.0 - Math.abs(i - 2) * 0.25, 0.08, 0.3), HIDE2, s.p);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), V(...s.n));
}
// gill slits glowing coral-orange, five per side
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 5; k++) {
    const z = -1.05 + k * 0.22;
    limb(root, [sd * 1.08, 3.75, z], [sd * 1.1, 3.0, z + 0.08], 0.06, 0.05, GO, 4);
  }
  // coral plates + barnacles armouring the flanks
  [[0.35, 0.05, 0.5], [0.45, 0.35, -0.1], [0.25, 0.4, 0.95]].forEach(([y, z, w], i) => {
    const s = surf(BC, BR, [sd * 0.9, y, z], -0.08);
    const m = put(root, blob(0.55, 0.12, 0.45 + w * 0.2, 0), i % 2 ? CORAL2 : CORAL, s.p);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), V(...s.n));
    spike(root, s.p, [sd * 0.8, 0.5, 0.4], 0.5, 0.12, CORAL3, 4);
  });
  barnacles(root, BC, BR, [sd * 0.8, -0.1, 0.25], 6);
  barnacles(root, BC, BR, [sd * 0.6, 0.55, 0.75], 4);
  // glowing lime lateral line (bioluminescent dots)
  for (let k = 0; k < 6; k++) put(root, ball(0.07, 0), GL, surf(BC, BR, [sd, -0.25, -0.35 + k * 0.2], 0).p);
});
// ---- THE REEF ON ITS BACK: branching coral antlers erupting from the spine
[[0.0, 1.15, 0, 2], [0.45, 0.9, 1, 1], [-0.45, 0.85, 2, 1], [0.7, 0.75, 3, 1]].forEach(([z, l, k, dep]) => {
  [-1, 1].forEach((sd) => {
    const s = surf(BC, BR, [sd * 0.38, 1, z + 0.15], -0.12);
    coral(root, s.p, [sd * 0.55, 1, 0.2], l, 0.17, dep, k + (sd > 0 ? 1 : 0));
  });
});
// DORSAL FIN: tall, swept, with coral growing off its edge
const dt = fin(root, surf(BC, BR, [0, 1, -0.05], -0.25).p, [0, 1, 0], [0, 0, 1], 2.5, 1.9, 1.4, 0.24, HIDE2);
coral(root, [dt[0], dt[1] - 0.5, dt[2] - 0.3], [0, 0.6, -0.9], 0.75, 0.12, 1, 0);
put(root, ball(0.18, 1), GO, dt);
// ---- HEAD: coral brows, deep-sea orb eyes, angler lure, an upper row of teeth
[-1, 1].forEach((sd) => {
  styledEye('orb', root, [sd * 0.92, 3.95, -2.35], [sd, 0.15, -0.55], 0.3, 0xc6ff3a, CORAL2);
  coral(root, [sd * 0.75, 4.25, -2.05], [sd * 0.5, 1, 0.45], 0.7, 0.13, 1, sd > 0 ? 1 : 0); // coral horns over the brows
  spike(root, [sd * 0.7, 3.25, -3.0], [sd * 0.4, -0.2, -0.6], 0.4, 0.08, BARN, 4); // snout barbs
});
put(root, box(0.5, 0.06, 0.1), MOUTH, [0, 3.55, -3.78]); // nostril groove
// the angler lure: a bony stalk arching forward from the brow, a glowing bulb
const lure = joint('Lure', [0, 4.25, -2.3], { type: 'move', axis: [1, 0, 0], amp: 0.12, speed: 1.6 });
const LP = curvePts([[0, 4.25, -2.3], [0, 5.15, -2.6], [0, 5.25, -3.4], [0, 4.85, -3.9]], 6);
chain(lure, LP, 0.09, 0.05, BONE, 5);
const LB = LP[LP.length - 1];
put(lure, ball(0.3, 1), GL, [LB[0], LB[1] - 0.25, LB[2]]);
put(lure, ball(0.16, 1), GY, [LB[0], LB[1] - 0.25, LB[2] - 0.2]);
for (let k = 0; k < 4; k++) spike(lure, [LB[0], LB[1] - 0.25, LB[2]], [Math.cos(k * 1.57) * 0.5, -1, Math.sin(k * 1.57) * 0.5], 0.4, 0.05, GL, 3);
// gullet + upper teeth (the jaw below is the underbite)
put(root, blob(0.85, 0.35, 0.8, 1), MOUTH, [0, 2.75, -2.7]);
put(root, blob(0.55, 0.15, 0.55, 1), GO, [0, 2.72, -2.55]);
for (let i = 0; i <= 8; i++) {
  const t = -1.15 + i * (2.3 / 8);
  spike(root, [Math.sin(t) * 0.78, 3.02, -2.5 - Math.cos(t) * 0.82], [0, -1, -0.15], i % 2 ? 0.32 : 0.42, 0.075, TOOTH, 4);
}
// ---- UNDERBITE JAW (snaps): huge, jutting forward past the snout, two rows of teeth
const jaw = joint('Jaw', [0, 2.85, -1.4], { type: 'move', axis: [1, 0, 0], amp: 0.07, speed: 1.3 });
put(jaw, blob(1.05, 0.4, 1.35, 1), HIDE, [0, 2.35, -2.55], [-0.18, 0, 0]);
put(jaw, blob(0.85, 0.24, 1.1, 1), BELLY, [0, 2.15, -2.45], [-0.18, 0, 0]);
put(jaw, blob(0.8, 0.12, 1.05, 1), MOUTH, [0, 2.68, -2.6], [-0.18, 0, 0]);
for (let row = 0; row < 2; row++) for (let i = 0; i <= 9; i++) {
  const t = -1.2 + i * (2.4 / 9), rr = 0.95 - row * 0.25;
  const z = -2.45 - Math.cos(t) * (1.25 - row * 0.3);
  spike(jaw, [Math.sin(t) * rr, 2.6 + (z + 2.45) * 0.18 + row * 0.02, z], [Math.sin(t) * 0.15, 1, -0.25 + row * 0.2], (i % 2 ? 0.38 : 0.52) - row * 0.12, 0.08, TOOTH, 4);
}
barnacles(jaw, [0, 2.35, -2.55], [1.05, 0.4, 1.35], [0, -0.6, -0.8], 5);
spike(jaw, [0, 2.1, -3.65], [0, -0.3, -1], 0.45, 0.13, CORAL, 4); // chin spike
// ---- FINS AS LEGS: ragged pectorals + pelvics
[-1, 1].forEach((sd) => {
  const fb = surf(BC, BR, [sd * 0.92, -0.45, -0.55], -0.25).p;
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', fb, { type: 'leg', phase: sd });
  const t1 = fin(F, [fb[0], fb[1], fb[2] - 0.2], [sd * 1, -0.45, 0.2], [0, 0, 1], 2.1, 1.2, 1.1, 0.18, HIDE2);
  put(F, ball(0.12, 0), GO, t1);
  coral(F, [fb[0] + sd * 0.7, fb[1] - 0.15, fb[2] + 0.1], [sd * 0.4, 1, 0.3], 0.45, 0.09, 1, 0);
  const bb = surf(BC, BR, [sd * 0.55, -0.82, 0.55], -0.2).p;
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', bb, { type: 'leg', phase: -sd });
  const t2 = fin(B, bb, [sd * 0.55, -0.85, 0.2], [0, 0, 1], 0.95, 0.75, 0.6, 0.14, HIDE2);
  put(B, ball(0.08, 0), GL, t2);
});
// ---- TAIL (lashes): thick stalk, crescent fin, coral on the stalk
const tail = joint('Tail', [0, 3.45, 2.9], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.4 });
limb(tail, [0, 3.45, 2.8], [0, 3.6, 4.35], 0.85, 0.3, HIDE, 8);
put(tail, ball(0.32, 1), HIDE2, [0, 3.6, 4.35]);
const tu = fin(tail, [0, 3.55, 4.05], [0, 1, 0.35], [0, 0, 1], 2.1, 0.8, 1.35, 0.18, HIDE2);
const tl = fin(tail, [0, 3.7, 4.1], [0, -1, 0.4], [0, 0, 1], 1.3, 0.65, 0.7, 0.18, HIDE2);
put(tail, ball(0.13, 0), GO, tu); put(tail, ball(0.11, 0), GO, tl);
coral(tail, [0, 3.95, 3.3], [0, 1, 0.3], 0.6, 0.11, 1, 1);
[-1, 1].forEach((sd) => barnacles(tail, [0, 3.5, 3.5], [0.6, 0.55, 0.8], [sd, 0.1, 0], 3));
// ---- BONE-FISH SCHOOL (orbits) on a tilted glowing ring
const OC = [0, 3.4, 0.5];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], spin: 0.9 });
const OR = 4.1, tl2 = 0.28;
const rg = new T.TorusGeometry(OR, 0.05, 3, 44); rg.rotateX(Math.PI / 2); rg.rotateZ(tl2);
put(orbit, rg, GO, OC);
const FISH = [];
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + 0.25;
  const p = [Math.cos(a) * OR * Math.cos(tl2), OC[1] + Math.cos(a) * OR * Math.sin(tl2), OC[2] + Math.sin(a) * OR];
  FISH.push(p);
  // swimming round (tangent = facing direction for a +Y spin)
  const fwd = V(Math.sin(a), 0, -Math.cos(a));
  const tailP = [p[0] - fwd.x * 0.55, p[1], p[2] - fwd.z * 0.55], headP = [p[0] + fwd.x * 0.35, p[1], p[2] + fwd.z * 0.35];
  limb(orbit, tailP, headP, 0.05, 0.05, BONE, 4); // spine
  put(orbit, blob(0.18, 0.24, 0.24, 0), BONE, headP); // skull
  put(orbit, ball(0.07, 0), GL, [headP[0] + fwd.x * 0.1, headP[1] + 0.06, headP[2] + fwd.z * 0.1]);
  for (let r = 0; r < 3; r++) { // ribs
    const c = [p[0] - fwd.x * r * 0.17 + fwd.x * 0.1, p[1], p[2] - fwd.z * r * 0.17 + fwd.z * 0.1];
    limb(orbit, [c[0], c[1] + 0.2 - r * 0.04, c[2]], [c[0], c[1] - 0.2 + r * 0.04, c[2]], 0.035, 0.035, BONE, 3);
  }
  spike(orbit, tailP, [-fwd.x, 0.5, -fwd.z], 0.3, 0.1, BONE, 3);
  spike(orbit, tailP, [-fwd.x, -0.5, -fwd.z], 0.3, 0.1, BONE, 3);
}
// ---- CORAL CROWN (spins) floating above its back
const CC = [0, 6.6, 0.4];
const crown = joint('Halo', CC, { type: 'move', axis: [0, 1, 0], spin: -1.1 });
const cr = new T.TorusGeometry(1.25, 0.06, 3, 24); cr.rotateX(Math.PI / 2);
put(crown, cr, GL, CC);
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2;
  const p = [CC[0] + Math.cos(a) * 1.25, CC[1], CC[2] + Math.sin(a) * 1.25];
  const o = new T.OctahedronGeometry(0.32, 0); o.scale(0.5, 1.5, 0.5);
  put(crown, o, k % 2 ? CORAL : CORAL3, p, [0, a, 0.3]);
  put(crown, ball(0.1, 0), GO, [p[0], p[1] + 0.48, p[2]]);
}
// ---- VFX
fx('Jaw', [0, 2.7, -3.0], 'bubbles', { color: 0xffd0a0, color2: 0xff6a3a, rate: 8, light: 6 });
fx('Lure', [LB[0], LB[1] - 0.25, LB[2]], 'glitter', { color: 0xc6ff3a, color2: 0xffffff, rate: 8, light: 5 });
fx('body', [0, 3.4, 0.6], 'aura', { onPart: true, color: 0xff3a3a, color2: 0x3a0a14, rate: 4 });
fx('body', [0, 5.2, 0.4], 'embers', { color: 0xff8a4a, color2: 0xffd27a, rate: 10, spread: 60, accel: [0, 0.6, 0] });
fx('Orbit', FISH[0], 'bubbles', { onPart: true, color: 0xc6ff3a, color2: 0xffffff, rate: 6 });
// ---- ITS OWN TRICKS
act('Feeding Frenzy', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 4, t0: 0, t1: 1.8 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'wave', f: 4, t0: 0, t1: 1.8 },
  { p: 'body', k: 'lift', a: 0.4, c: 'wave', f: 2, t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.7, c: 'wave', f: 4, t0: 0, t1: 1.8 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 1.8 },
]);
act('Breach', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0, t1: 1.4 },
  { p: 'body', k: 'lift', a: 2.2, c: 'bump', t0: 0, t1: 1.4 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0.1, t1: 1.3 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 5, t0: 0, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 12, t0: 1.4, t1: 2.2 },
]);
act('Lure Trap', 2.4, [
  { p: 'Lure', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'wave', f: 1.5, t0: 0, t1: 1.5 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'hold', t0: 0, t1: 1.5 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.55, c: 'hold', t0: 0.6, t1: 1.6 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'bump', t0: 1.6, t1: 1.9 },
  { p: 'body', k: 'lift', a: -0.4, c: 'bump', t0: 1.5, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 1.5, t1: 2.1 },
]);
act('Reef Roll', 2.2, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: Math.PI * 2, c: 'ramp', t0: 0.1, t1: 1.7 },
  { p: 'body', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 2.2 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0, t1: 2.0 },
]);
// ==== MODEL END
