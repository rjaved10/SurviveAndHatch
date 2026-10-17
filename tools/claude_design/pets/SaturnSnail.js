// META {"name":"Saturn Snail","rarity":"Legendary","egg":"Cosmic","anim":"Slime","accent":"#ffe27a","bg":"#18132e","cam":[0,3.0,12],"look":[0,1.9,0.2]}
// ==== MODEL START
// SATURN SNAIL: a soft lavender snail with a big round head, huge shiny eyes and antennae tipped with glowing gold
// stars. Its shell is a little purple planet: gold whorl rings round a glowing pink core on each side, a glowing
// gold spiral, glowing star freckles, a golden crown knob. A tilted Saturn ring of gold and glowing cyan bands
// circles the shell and turns slowly, carrying three little moons.
const BOD = S(0xb98be0), BOD2 = S(0x9c6fcf), SHL = S(0x7b3fc4), SHL2 = S(0x5e2aa3), GOLD = S(0xffc845), GOLD2 = S(0xd9952a);
const STAR = G(0xffe27a), CORE = G(0xff6fb0), RINGG = G(0x9ff0ff), MOON = S(0xc9c3dc);
// a little 5-point star (flat, extruded) facing +Z
const starGeo = (r, d) => {
  const sh = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
    if (i === 0) sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  const g = new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false });
  g.translate(0, 0, -d / 2);
  return g;
};
const starAt = (parent, p, n, r, mat, d) => {
  const m = put(parent, starGeo(r, d || 0.08), mat, p);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), V(n[0], n[1], n[2]).normalize());
  return m;
};
// FOOT: a long soft slug body lying on the floor, a paler skirt, a tapering tail
put(root, blob(0.95, 0.6, 2.25, 2), BOD, [0, 0.6, 0.25]);
put(root, blob(1.02, 0.18, 2.3, 1), BOD2, [0, 0.2, 0.25]);
put(root, blob(0.5, 0.32, 0.7, 1), BOD, [0, 0.36, 2.35]);
// neck rising to the head
limb(root, [0, 0.75, -1.45], [0, 1.95, -1.85], 0.66, 0.56, BOD, 9);
// SHELL: a purple planet sitting on its back
const SC = [0, 2.1, 0.95], SR = 1.45;
put(root, ball(SR, 2), SHL, SC);
[-1, 1].forEach((sd) => {
  // gold whorl rings round a glowing core on each side
  [[1.12, 0.12, GOLD], [0.8, 0.1, SHL2], [0.5, 0.09, GOLD]].forEach(([r, t, mat]) => {
    const rg = put(root, new T.TorusGeometry(r, t, 5, 20), mat, [sd * Math.sqrt(SR * SR - r * r), SC[1], SC[2]]);
    rg.rotation.y = Math.PI / 2;
  });
  put(root, blob(0.1, 0.32, 0.32, 1), CORE, [sd * (SR - 0.02), SC[1], SC[2]]);
  put(root, blob(0.06, 0.12, 0.12, 1), P(0xffffff), [sd * (SR + 0.06), SC[1] + 0.12, SC[2] - 0.1]);
  // a glowing gold spiral winding in from the rim
  const sp = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14, a = u * Math.PI * 2.6 + 0.6, r = 1.38 - u * 0.62;
    const y = Math.sin(a) * r, z = Math.cos(a) * r;
    sp.push([sd * Math.sqrt(Math.max(SR * SR - y * y - z * z, 0) + 0.004) , SC[1] + y, SC[2] + z]);
  }
  chain(root, sp.map((p) => [p[0] + sd * 0.02, p[1], p[2]]), 0.06, 0.05, STAR, 4);
});
// glowing star freckles over the top of the shell
[[0.3, 0.92, -0.25, 0.22], [-0.35, 0.85, 0.4, 0.2], [0.1, 0.75, 0.66, 0.17], [-0.15, 0.7, -0.7, 0.17], [0.5, 0.6, 0.62, 0.15], [-0.55, 0.62, -0.5, 0.15]].forEach(([x, y, z, r]) => {
  const n = V(x, y, z).normalize();
  starAt(root, [SC[0] + n.x * (SR + 0.02), SC[1] + n.y * (SR + 0.02), SC[2] + n.z * (SR + 0.02)], [n.x, n.y, n.z], r, STAR);
});
// a golden crown knob on top
put(root, new T.CylinderGeometry(0.28, 0.36, 0.22, 8), GOLD, [0, SC[1] + SR - 0.02, SC[2]]);
spike(root, [0, SC[1] + SR + 0.08, SC[2]], [0, 1, 0], 0.4, 0.22, GOLD2, 6);
put(root, ball(0.1, 1), STAR, [0, SC[1] + SR + 0.5, SC[2]]);
// HEAD (sways): big round head, huge eyes, rosy cheeks, a tiny smile, freckles
const head = joint('Head', [0, 1.9, -1.85], { type: 'move', axis: [0, 0, 1], amp: 0.08, speed: 1.3 });
const HC = [0, 2.45, -2.05];
put(head, blob(0.88, 0.8, 0.8, 2), BOD, HC);
[-1, 1].forEach((sd) => {
  eye(head, [sd * 0.38, 2.55, -2.77], [sd * 0.45, 0.08, -1], 0.37, 0x1d3a5e);
  const ck = put(head, flat(0.17, 0.05, 0.12, 1), P(0xff8fb0), [sd * 0.66, 2.2, -2.6]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.7, -0.1, -0.7).normalize());
  [[0.1, 0.05], [0.18, -0.06]].forEach(([dx, dy]) => put(head, ball(0.025, 1), P(0x7a4aa0), [sd * dx, 2.26 + dy, -2.82]));
});
const smile = new T.TorusGeometry(0.09, 0.025, 4, 10, Math.PI);
smile.rotateZ(Math.PI);
put(head, smile, P(0x5a2a5a), [0, 2.14, -2.8]);
// ANTENNAE (bob) with glowing gold star tips
[-1, 1].forEach((sd) => {
  const a = joint(sd < 0 ? 'AntennaN' : 'AntennaP', [sd * 0.3, 3.1, -2.1], { type: 'move', axis: [1, 0, 0], amp: 0.15, speed: 2.6, phase: sd });
  const pts = curvePts([[sd * 0.3, 3.05, -2.1], [sd * 0.45, 3.6, -2.2], [sd * 0.6, 4.05, -2.1]], 4);
  chain(a, pts, 0.08, 0.06, GOLD2, 5);
  const tip = pts[pts.length - 1];
  starAt(a, [tip[0], tip[1] + 0.2, tip[2]], [0, 0, -1], 0.3, STAR, 0.14);
});
// THE SATURN RING: tilted (front edge up, behind the head), gold + glowing bands, three moons; spins in its plane
const TILT = 0.35, RC = [0, 2.15, 0.95];
const tiltV = (x, y, z) => [x, y * Math.cos(TILT) - z * Math.sin(TILT), y * Math.sin(TILT) + z * Math.cos(TILT)];
const ring = joint('Ring', RC, { type: 'move', axis: [0, Math.cos(TILT), Math.sin(TILT)], amp: 0, speed: 0, spin: 0.9 });
[[1.85, 0.11, GOLD], [1.6, 0.06, RINGG], [2.08, 0.07, GOLD2], [2.22, 0.04, RINGG]].forEach(([r, t, mat]) => {
  const g = new T.TorusGeometry(r, t, 4, 36);
  g.scale(1, 1, 0.45);
  g.rotateX(Math.PI / 2);
  g.rotateX(TILT);
  put(ring, g, mat, RC);
});
// spokes of glow linking the bands so the ring is one piece
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + 0.26;
  const p1 = tiltV(Math.cos(a) * 1.6, 0, Math.sin(a) * 1.6), p2 = tiltV(Math.cos(a) * 2.22, 0, Math.sin(a) * 2.22);
  limb(ring, [RC[0] + p1[0], RC[1] + p1[1], RC[2] + p1[2]], [RC[0] + p2[0], RC[1] + p2[1], RC[2] + p2[2]], 0.035, 0.035, GOLD2, 4);
}
[[0.9, 0.22, MOON], [3.0, 0.17, STAR], [5.0, 0.19, CORE]].forEach(([a, r, mat]) => {
  const q = tiltV(Math.cos(a) * 1.96, 0.0, Math.sin(a) * 1.96);
  put(ring, ball(r, 1), mat, [RC[0] + q[0], RC[1] + q[1], RC[2] + q[2]]);
});
// ---- ITS OWN TRICKS
act('Ring Spin', 2.4, [
  { p: 'Ring', k: 'rot', ax: [0, Math.cos(0.35), Math.sin(0.35)], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.2, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0.2, t1: 2.2 },
]);
act('Shell Peek', 2.4, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'hold', t0: 0, t1: 1.2 },
  { p: 'AntennaN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'hold', t0: 0, t1: 1.2 },
  { p: 'AntennaP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'hold', t0: 0, t1: 1.2 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.2, c: 'wave', f: 2.5, t0: 1.2, t1: 2.4 },
  { p: 'AntennaN', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'wave', f: 4, t0: 1.2, t1: 2.4 },
  { p: 'AntennaP', k: 'rot', ax: [0, 0, 1], a: -0.3, c: 'wave', f: 4, t0: 1.2, t1: 2.4 },
]);
act('Stargaze', 2.2, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'AntennaN', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'wave', f: 2, t0: 0, t1: 2.2 },
  { p: 'AntennaP', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'wave', f: 2, t0: 0, t1: 2.2 },
  { p: 'Ring', k: 'rot', ax: [0, Math.cos(0.35), Math.sin(0.35)], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 2.2 },
]);
act('Orbit Wobble', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 2.2, t0: 0, t1: 1.8 },
  { p: 'body', k: 'lift', a: 0.25, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'lift', a: 0.25, c: 'bump', t0: 0.9, t1: 1.8 },
  { p: 'Ring', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'wave', f: 2.2, t0: 0, t1: 1.8 },
]);
// ==== MODEL END
