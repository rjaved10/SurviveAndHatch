// META {"name":"Candy Fox","rarity":"Cosmic","egg":"Candy","anim":"Fox","accent":"#ff3d8a","bg":"#140608","cam":[0,3.6,18],"look":[0,3.0,0.2]}
// ==== MODEL START
// CANDY FOX (COSMIC): a sugar-crazed demon fox, crouched low and wide. Dark-chocolate hide with cherry-red
// markings, melted chocolate dripping down its flanks and a ridge of glowing ROCK-CANDY crystals erupting from its
// spine. A broad skull with a short brutal muzzle full of glowing hard-candy fangs, burning pink cat eyes under
// heavy brows, notched ears and two hooked CANDY-CANE HORNS curling back. Its one huge tail arches over its back
// like a scorpion's and ends in a spiked LOLLIPOP MACE. Three spinning peppermint saw blades orbit it and a ring
// of wrapped bonbons spins over its head.
const CHOC = S(0x3a1e16), CHOC2 = S(0x26120c), CHOC3 = S(0x4c2a1e), CHER = S(0x8a1428), CHER2 = S(0x5e0c1a);
const CREAM = S(0xe8c8a8), PINK = S(0xd84a7a), PINK2 = S(0xa82a5a), MINT = S(0x3aa88a), CLAW = S(0x1a0a0a);
const DARK = P(0x0a0304);
const GP = G(0xff3d8a), GM = G(0x3dffb4), GW = G(0xffe0f0);
const along = (a, d, s) => [a[0] + d[0] * s, a[1] + d[1] * s, a[2] + d[2] * s];
const nrm = (d) => { const v = V(d[0], d[1], d[2]).normalize(); return [v.x, v.y, v.z]; };
// a striped candy tube through points (alternating colours per segment)
const cane = (parent, pts, r1, r2, A, B) => {
  for (let i = 0; i < pts.length - 1; i++) {
    const ra = r1 + (r2 - r1) * (i / (pts.length - 1)), rb = r1 + (r2 - r1) * ((i + 1) / (pts.length - 1));
    limb(parent, pts[i], pts[i + 1], ra, rb, i % 2 ? B : A, 7);
    if (i > 0) put(parent, ball(ra, 1), i % 2 ? B : A, pts[i]);
  }
};
// a rock-candy crystal: a pink/mint faceted shard with a glowing core
const crystal = (parent, p, dir, len, r, k) => {
  const d = nrm(dir);
  const o = new T.OctahedronGeometry(1, 0); o.scale(r, len / 2, r);
  const m = put(parent, o, k % 2 ? MINT : PINK, along(p, d, len * 0.45));
  m.quaternion.setFromUnitVectors(V(0, 1, 0), V(...d));
  const o2 = new T.OctahedronGeometry(1, 0); o2.scale(r * 0.45, len * 0.4, r * 0.45);
  const m2 = put(parent, o2, k % 2 ? GM : GP, along(p, d, len * 0.5));
  m2.quaternion.setFromUnitVectors(V(0, 1, 0), V(...d));
};
// a melted chocolate drip running down from p
const drip = (parent, p, len, r) => {
  limb(parent, p, [p[0], p[1] - len, p[2]], r, r * 0.8, CHOC2, 5);
  put(parent, ball(r * 1.15, 1), CHOC2, [p[0], p[1] - len, p[2]]);
};
// ---- BODY: crouched, broad shoulders, low back
const BC = [0, 2.25, 0.4], BR = [1.35, 1.1, 1.7];
put(root, blob(BR[0], BR[1], BR[2], 2), CHOC, BC);
put(root, blob(1.35, 1.12, 1.05, 1), CHOC3, [0, 2.65, -0.65]); // shoulder hump
put(root, blob(1.0, 0.55, 1.35, 1), CHER, [0, 1.55, 0.25]); // cherry belly
[-1, 1].forEach((sd) => {
  // cherry flank stripes
  [-0.4, 0.4, 1.15].forEach((z, i) => put(root, box(0.12, 0.85 - i * 0.12, 0.28), CHER2, [sd * 1.28, 2.3, z], [0, 0, sd * 0.25]));
  // chocolate drips running down the sides
  [[-0.9, 3.25, 0.7], [-0.2, 3.1, 0.5], [0.6, 3.05, 0.85], [1.3, 2.9, 0.55]].forEach(([z, y, l], i) => {
    const x = sd * (1.05 + (i % 2) * 0.12);
    drip(root, [x * 0.97, y - 0.25, z], l, 0.14);
  });
});
// glowing rock-candy crystals erupting from the spine
[[-1.1, 3.55, 1.25], [-0.45, 3.65, 1.4], [0.25, 3.3, 1.15], [0.95, 3.15, 0.95], [1.6, 2.9, 0.7]].forEach(([z, y, l], i) => {
  crystal(root, [0, y - 0.15, z], [0, 1, 0.35], l, 0.24, i);
  [-1, 1].forEach((sd) => crystal(root, [sd * 0.5, y - 0.3, z + 0.15], [sd * 0.7, 1, 0.3], l * 0.6, 0.16, i + 1));
});
// ---- LEGS: short, thick, planted wide, candy-tipped claws
[[-0.85, 'F'], [1.35, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 1.0;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 2.0, z], { type: 'leg', phase: fb === 'F' ? sd : -sd });
    put(L, blob(0.62, 0.75, 0.68, 1), CHOC3, [x * 1.02, 1.9, z]);
    chain(L, [[x * 1.05, 1.7, z], [x * 1.2, 0.9, z - 0.1], [x * 1.22, 0.3, z - 0.15]], 0.42, 0.3, CHOC, 7);
    put(L, new T.CylinderGeometry(0.36, 0.36, 0.14, 7), CHER, [x * 1.21, 0.62, z - 0.13]); // cherry cuff
    put(L, blob(0.42, 0.22, 0.5, 1), CHOC2, [x * 1.22, 0.2, z - 0.3]);
    [-0.4, 0, 0.4].forEach((a) => {
      const b = [x * 1.22 + Math.sin(a) * 0.3, 0.16, z - 0.3 - Math.cos(a) * 0.42];
      spike(L, b, [Math.sin(a) * 0.3, -0.3, -1], 0.36, 0.1, CLAW, 4);
      put(L, ball(0.07, 0), GP, [b[0], 0.26, b[2] + 0.05]);
    });
    if (fb === 'F') crystal(L, [x * 1.3, 1.4, z + 0.05], [sd * 1, 0.6, 0.2], 0.6, 0.12, 1); // elbow crystal
  });
});
// ---- TAIL (sways): one huge tail arched over its back like a scorpion's, ending in a spiked lollipop mace
const tail = joint('Tail', [0, 2.75, 1.95], { type: 'move', axis: [0, 0, 1], amp: 0.1, speed: 1.4 });
const TP = curvePts([[0, 2.75, 1.95], [0, 3.55, 2.85], [0, 4.75, 2.95], [0, 5.55, 2.25]], 7);
for (let i = 0; i < TP.length - 1; i++) limb(tail, TP[i], TP[i + 1], 0.46 - i * 0.03, 0.43 - i * 0.03, CHOC, 7);
for (let i = 1; i < TP.length - 1; i++) {
  put(tail, ball(0.46 - i * 0.03, 1), i % 2 ? CHOC3 : CHOC, TP[i]);
  const d = nrm([TP[i + 1][0] - TP[i - 1][0], TP[i + 1][1] - TP[i - 1][1], TP[i + 1][2] - TP[i - 1][2]]);
  const r = put(tail, new T.TorusGeometry(0.46 - i * 0.03, 0.08, 4, 12), i % 2 ? PINK : CREAM, TP[i]);
  r.quaternion.setFromUnitVectors(V(0, 0, 1), V(...d));
  if (i % 2 === 0) spike(tail, TP[i], [0, 0.7, 0.9], 0.6, 0.13, PINK2, 4);
}
const LC = [0, 6.15, 1.75], LN = nrm([0, 0.35, -1]);
limb(tail, TP[TP.length - 1], LC, 0.3, 0.2, CREAM, 6); // the stick
{
  const g = new T.Group(); g.position.set(...loc(tail, LC)); g.quaternion.setFromUnitVectors(V(0, 0, 1), V(...LN)); tail.add(g);
  const disc = new T.CylinderGeometry(1.05, 1.05, 0.34, 16); disc.rotateX(Math.PI / 2);
  g.add(new T.Mesh(disc, CHER2));
  [0.92, 0.62, 0.32].forEach((r, i) => { const t = new T.Mesh(new T.TorusGeometry(r, 0.11, 4, 18), i % 2 ? CREAM : PINK); t.position.z = 0.0; g.add(t); });
  const sp = []; // a glowing spiral swirl on both faces
  for (let i = 0; i <= 14; i++) { const a = i * 0.75, r = 0.12 + i * 0.065; sp.push([Math.cos(a) * r, Math.sin(a) * r, 0]); }
  [-1, 1].forEach((f) => {
    for (let i = 0; i < sp.length - 1; i++) {
      const a = V(sp[i][0], sp[i][1], f * 0.19), b = V(sp[i + 1][0], sp[i + 1][1], f * 0.19), d = b.clone().sub(a);
      const m = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, d.length(), 4), GP);
      m.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); m.position.copy(a).add(d.multiplyScalar(0.5)); g.add(m);
    }
  });
  for (let k = 0; k < 10; k++) { // spikes round the rim
    const a = (k / 10) * Math.PI * 2;
    const m = new T.Mesh(cone(0.14, 0.6, 4), k % 2 ? GM : PINK);
    m.position.set(Math.cos(a) * 1.3, Math.sin(a) * 1.3, 0); m.rotation.z = a - Math.PI / 2; g.add(m);
  }
}
// ---- HEAD: broad skull, short brutal muzzle, glowing hard-candy fangs, cat eyes, notched ears, candy-cane horns
const head = joint('Head', [0, 2.95, -1.35], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.3 });
const HC = [0, 3.15, -2.05];
put(head, blob(1.02, 0.86, 0.92, 2), CHOC, HC);
put(head, blob(0.62, 0.48, 0.8, 1), CHOC3, [0, 2.85, -2.85]); // short brutal muzzle
put(head, blob(0.24, 0.16, 0.16, 1), DARK, [0, 3.05, -3.6]); // nose
put(head, box(0.3, 0.1, 0.7), CHER2, [0, 3.3, -2.95], [-0.25, 0, 0]); // snout ridge
[-1, 0, 1].forEach((k) => crystal(head, [k * 0.3, 3.85, -1.95 + Math.abs(k) * 0.2], [k * 0.4, 1, 0.5], 0.75 - Math.abs(k) * 0.2, 0.15, k + 1)); // a crest of candy crystals
put(head, blob(0.62, 0.22, 0.55, 1), CHER2, [0, 2.2, -2.55], [-0.3, 0, 0]); // dropped lower jaw
put(head, blob(0.5, 0.16, 0.45, 1), GP, [0, 2.45, -2.55], [-0.15, 0, 0]); // molten-candy gullet
for (let i = 0; i <= 6; i++) { // glowing hard-candy fangs, upper and lower
  const t = -1.0 + i * (2.0 / 6);
  spike(head, [Math.sin(t) * 0.55, 2.62, -2.65 - Math.cos(t) * 0.5], [0, -1, -0.1], i === 1 || i === 5 ? 0.55 : 0.28, 0.08, i % 2 ? GM : GP, 4);
  spike(head, [Math.sin(t) * 0.45, 2.3, -2.55 - Math.cos(t) * 0.45], [0, 1, -0.1], 0.25, 0.06, GW, 3);
}
[-1, 1].forEach((sd) => {
  styledEye('cat', head, [sd * 0.5, 3.4, -2.75], [sd * 0.45, 0.1, -1], 0.27, 0xff3d8a, CHOC2);
  put(head, blob(0.36, 0.3, 0.5, 0), CHOC2, [sd * 0.82, 2.8, -2.2], [0, sd * 0.3, -sd * 0.2]); // armoured jowl plates
  spike(head, [sd * 0.98, 2.75, -2.2], [sd * 1, -0.3, 0.3], 0.55, 0.13, CREAM, 4); // jowl spikes
  spike(head, [sd * 0.95, 2.95, -1.95], [sd * 1, 0.1, 0.5], 0.45, 0.11, PINK2, 4);
  put(head, box(0.62, 0.2, 0.42), CHOC2, [sd * 0.45, 3.68, -2.62], [-0.25, -sd * 0.3, sd * 0.42]); // heavy scowling brow plate
  // notched ears
  const eb = [sd * 0.72, 3.75, -1.75];
  spike(head, eb, [sd * 0.55, 1, 0.3], 0.95, 0.34, CHOC3, 4);
  spike(head, [eb[0], eb[1], eb[2] - 0.08], [sd * 0.55, 1, 0.3], 0.65, 0.17, PINK, 4);
  // candy-cane horns: up out of the brow, hooking back and down
  const hp = curvePts([[sd * 0.42, 3.8, -2.15], [sd * 0.6, 4.55, -2.15], [sd * 0.85, 5.15, -1.65], [sd * 1.0, 5.1, -0.95], [sd * 1.0, 4.6, -0.65]], 8);
  cane(head, hp, 0.24, 0.13, CREAM, CHER);
  spike(head, hp[hp.length - 1], [0, -1, 0.3], 0.35, 0.1, CHER, 4);
});
// ---- PEPPERMINT SAW BLADES (orbit)
const OC = [0, 2.4, 0.3];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], spin: 1.1 });
const SAW = [];
for (let k = 0; k < 3; k++) {
  const a = (k / 3) * Math.PI * 2 + 0.2, R = 3.7;
  const c = [Math.cos(a) * R, OC[1] + (k === 1 ? 0.7 : 0), OC[2] + Math.sin(a) * R];
  SAW.push(c);
  const g = new T.Group(); g.position.set(...loc(orbit, c)); g.rotation.y = -a; orbit.add(g); // the blade faces outward
  const disc = new T.CylinderGeometry(0.72, 0.72, 0.16, 16); disc.rotateZ(Math.PI / 2);
  g.add(new T.Mesh(disc, CREAM));
  for (let w = 0; w < 4; w++) { // red peppermint wedges
    const m = new T.Mesh(blob(0.06, 0.62, 0.17, 0), CHER); m.position.set(0.05, Math.cos(w * 0.785) * 0.3, Math.sin(w * 0.785) * 0.3); m.rotation.x = -w * 0.785; g.add(m);
    const m2 = new T.Mesh(blob(0.06, 0.62, 0.17, 0), CHER); m2.position.set(-0.05, Math.cos(w * 0.785) * 0.3, Math.sin(w * 0.785) * 0.3); m2.rotation.x = -w * 0.785; g.add(m2);
  }
  for (let t = 0; t < 12; t++) { // saw teeth
    const b = (t / 12) * Math.PI * 2;
    const m = new T.Mesh(cone(0.1, 0.32, 4), t % 2 ? GP : GW);
    m.position.set(0, Math.cos(b) * 0.82, Math.sin(b) * 0.82); m.rotation.x = b; g.add(m);
  }
  const hub = new T.Mesh(ball(0.16, 1), GM); hub.position.set(0.1, 0, 0); g.add(hub);
}
// ---- BONBON RING (spins) over its head
const BB = [0, 5.55, -1.7];
const halo = joint('Halo', BB, { type: 'move', axis: [0, 1, 0], spin: -1.4 });
const hr = new T.TorusGeometry(0.95, 0.05, 3, 24); hr.rotateX(Math.PI / 2);
put(halo, hr, GM, BB);
for (let k = 0; k < 5; k++) {
  const a = (k / 5) * Math.PI * 2;
  const p = [BB[0] + Math.cos(a) * 0.95, BB[1], BB[2] + Math.sin(a) * 0.95], t = [-Math.sin(a), 0, Math.cos(a)];
  put(halo, ball(0.24, 1), k % 2 ? GP : PINK, p);
  [-1, 1].forEach((s2) => spike(halo, along(p, t, s2 * 0.18), [t[0] * s2, 0, t[2] * s2], 0.3, 0.16, k % 2 ? CREAM : GM, 4)); // twisted wrapper ends
}
// (stand it exactly on the floor)
root.updateMatrixWorld(true);
let DY = 1e9;
{ const v = new T.Vector3(); root.traverse((o) => { if (!o.isMesh) return; const pa = o.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(o.matrixWorld); DY = Math.min(DY, v.y); } }); }
root.children.forEach((o) => { o.position.y -= DY; if (o.userData.joint) o.userData.joint = [o.userData.joint[0], o.userData.joint[1] - DY, o.userData.joint[2]]; });
const Y = (p) => [p[0], p[1] - DY, p[2]];
// ---- VFX
fx('Head', [0, 2.35, -2.9], 'drip', { color: 0xff3d8a, color2: 0xa0103a, rate: 6, light: 5 });
fx('Tail', Y(LC), 'glitter', { color: 0xff7ab0, color2: 0x3dffb4, rate: 10, light: 6 });
fx('body', [0, 3.3, 0.3], 'sparks', { color: 0xff3d8a, color2: 0xffe0f0, rate: 8, speed: [1.5, 3] });
fx('body', [0, 2.3, 0.4], 'aura', { onPart: true, color: 0xff2a7a, color2: 0x3a0a1a, rate: 4 });
fx('Orbit', Y(SAW[0]), 'sparks', { onPart: true, color: 0x3dffb4, color2: 0xffffff, rate: 10 });
// ---- ITS OWN TRICKS
act('Sugar Rush', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.2 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 1.2 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 4, t0: 0, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 12, t0: 1.2, t1: 1.8 },
]);
act('Lollipop Smash', 2.0, [
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0, t1: 0.8 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -1.3, c: 'bump', t0: 0.7, t1: 1.5 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'bump', t0: 0.7, t1: 1.5 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 11, t0: 1.1, t1: 1.9 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 1.8 },
]);
act('Cavity Roar', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 10, t0: 0.4, t1: 1.9 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Halo', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 2.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0, t1: 2.1 },
]);
act('Horn Gore', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0.5, t1: 1.0 },
  { p: 'body', k: 'lift', a: 0.35, c: 'bump', t0: 0.5, t1: 1.0 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 3, t0: 1.0, t1: 1.6 },
]);
// ==== MODEL END
