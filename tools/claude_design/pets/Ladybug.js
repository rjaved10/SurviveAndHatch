// META {"name":"Ladybug","rarity":"Common","egg":"Meadow","anim":"Rat","accent":"#7dff8a","bg":"#16241a","cam":[0,3.2,10.5],"look":[0,1.5,0]}
// ==== MODEL START
// LADYBUG: a glossy studded red dome split into two shell halves (they lift a little as it walks), black spots,
// a round dark head with big shiny eyes and rosy cheeks, curly antennae with glowing green tips, six legs.
const RED = S(0xe8322f), RED2 = S(0xc4221f), INK = S(0x26232f), INK2 = S(0x17151d), WHITE = S(0xf4f1ea);
const SC = [0, 1.55, 0.15], SR = [1.55, 1.25, 1.75]; // shell centre + radii
// shell halves (WingN / WingP)
[-1, 1].forEach((sd) => {
  const w = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 0.05, SC[1], SC[2]], { type: 'wing', sd });
  const g = new T.SphereGeometry(1, 12, 8, sd < 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI, 0, 1.95);
  g.scale(SR[0], SR[1], SR[2]);
  put(w, g, RED, [SC[0] + sd * 0.04, SC[1], SC[2]]);
  // the rim: a darker red lip round the bottom edge of the half
  const rim = new T.TorusGeometry(1, 0.05, 4, 24, Math.PI);
  rim.rotateX(Math.PI / 2); rim.rotateY(sd < 0 ? -Math.PI / 2 : Math.PI / 2);
  rim.scale(SR[0] * Math.sin(1.95), 1, SR[2] * Math.sin(1.95));
  put(w, rim, RED2, [SC[0] + sd * 0.04, SC[1] + SR[1] * Math.cos(1.95), SC[2]]);
  // spots sit on the dome surface, flat against it
  [[0.55, 0.62, -0.45, 0.42], [0.62, 0.55, 0.45, 0.4], [0.9, 0.05, 0.05, 0.36], [0.3, 0.9, 0.05, 0.3], [0.45, 0.2, 0.85, 0.3]].forEach(([x, y, z, s]) => {
    const d = V(sd * x, y, z).normalize();
    const p = [SC[0] + sd * 0.04 + d.x * SR[0], SC[1] + d.y * SR[1], SC[2] + d.z * SR[2]];
    const n = V(d.x / SR[0], d.y / SR[1], d.z / SR[2]).normalize();
    const m = put(w, flat(s, 0.09, s, 1), INK2, p);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), n);
  });
});
// underside
put(root, blob(1.35, 0.6, 1.6, 1), INK, [0, 1.05, 0.2]);
// HEAD (nods)
const head = joint('Head', [0, 1.3, -1.1], { type: 'move', axis: [1, 0, 0], amp: 0.08, speed: 2.2 });
put(head, blob(1.18, 1.02, 0.98, 2), INK, [0, 1.42, -1.78]);
[-1, 1].forEach((sd) => {
  const pm = put(head, flat(0.32, 0.08, 0.24, 1), WHITE, [sd * 0.62, 2.12, -1.85]); // white head markings
  pm.rotation.set(0.5, 0, -sd * 0.5);
  eye(head, [sd * 0.44, 1.56, -2.6], [sd * 0.35, 0.1, -1], 0.36);
  const ck = put(head, flat(0.2, 0.05, 0.15, 1), P(0xff6f8a), [sd * 0.74, 1.1, -2.42]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.5, 0, -1).normalize());
});
const smile = new T.TorusGeometry(0.14, 0.035, 4, 10, Math.PI);
smile.rotateZ(Math.PI);
put(head, smile, P(0xff9fb0), [0, 1.08, -2.72]);
// ANTENNAE (bob), glowing tips
[-1, 1].forEach((sd) => {
  const a = joint(sd < 0 ? 'AntennaN' : 'AntennaP', [sd * 0.3, 2.3, -2.0], { type: 'move', axis: [1, 0, 0], amp: 0.18, speed: 3.2, phase: sd });
  const pts = curvePts([[sd * 0.3, 2.3, -2.0], [sd * 0.45, 2.9, -2.3], [sd * 0.8, 3.4, -2.15], [sd * 1.05, 3.5, -1.85]], 6);
  chain(a, pts, 0.07, 0.05, INK2, 5);
  put(a, ball(0.19, 1), G(0x7dff8a), pts[pts.length - 1]);
});
// SIX LEGS (tripod-ish: front + back on one side and the middle on the other move together)
[[-0.75, 'F'], [0.25, ''], [1.15, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const nm = fb === '' ? (sd < 0 ? 'LegN2' : 'LegP2') : 'Leg' + fb + (sd < 0 ? 'N' : 'P');
    const hip = [sd * 0.95, 0.95, z];
    const L = joint(nm, hip, { type: 'leg', phase: (fb === '' ? -sd : sd) });
    const knee = [sd * 1.45, 0.78, z + (fb === 'F' ? -0.25 : fb === 'B' ? 0.25 : 0)];
    const foot = [sd * 1.62, 0.1, z + (fb === 'F' ? -0.4 : fb === 'B' ? 0.4 : 0)];
    limb(L, hip, knee, 0.17, 0.14, INK2, 6);
    put(L, ball(0.15, 1), INK2, knee);
    limb(L, knee, foot, 0.14, 0.1, INK2, 6);
    put(L, blob(0.17, 0.1, 0.22, 1), INK, foot);
  });
});
// ---- ITS OWN TRICKS
act('Shell Buzz', 2.2, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.85, c: 'hold', t0: 0.05, t1: 2.15 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.85, c: 'hold', t0: 0.05, t1: 2.15 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 14, t0: 0.3, t1: 2.0 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.12, c: 'wave', f: 14, t0: 0.3, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.7, c: 'bump', t0: 0.35, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 2, t0: 0.4, t1: 2.0 },
  { p: 'AntennaN', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'wave', f: 4, t0: 0.2, t1: 2.1 },
  { p: 'AntennaP', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'wave', f: 4, t0: 0.2, t1: 2.1 },
]);
act('Happy Spin', 1.4, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.4 },
  { p: 'body', k: 'lift', a: 0.35, c: 'bump', t0: 0, t1: 1.4 },
]);
act('Antenna Wiggle', 1.6, [
  { p: 'AntennaN', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 3, t0: 0, t1: 1.6 },
  { p: 'AntennaP', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 3, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 1.5, t0: 0, t1: 1.6 },
]);
// ==== MODEL END
