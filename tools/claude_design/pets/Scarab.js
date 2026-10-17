// META {"name":"Scarab","rarity":"Uncommon","egg":"Desert","anim":"Slime","accent":"#ffd34d","bg":"#2a2014","cam":[0,3.4,10.5],"look":[0,1.6,0]}
// ==== MODEL START
// SCARAB: a chunky jewel-teal beetle with a glossy split shell, a golden helmet + curved golden horn,
// a round white face with big shiny eyes and rosy cheeks, a glowing golden sun disc on each shell half,
// six legs with gold-banded thighs.
const TEAL = S(0x14a39a), TEAL2 = S(0x0c7d78), INK = S(0x1f2a33), INK2 = S(0x141b22), GOLD = S(0xf2b632), GOLD2 = S(0xcf8f1c);
const FACE = S(0xf6efe4), SUN = G(0xffd34d);
const SC = [0, 1.62, 0.6], SR = [1.6, 1.35, 1.72]; // shell centre + radii
// SHELL HALVES (WingN / WingP: lift open for the buzz)
[-1, 1].forEach((sd) => {
  const w = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 0.05, SC[1], SC[2]], { type: 'wing', sd });
  const g = new T.SphereGeometry(1, 12, 8, sd < 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI, 0, 1.95);
  g.scale(SR[0], SR[1], SR[2]);
  put(w, g, TEAL, [SC[0] + sd * 0.04, SC[1], SC[2]]);
  const rim = new T.TorusGeometry(1, 0.06, 4, 24, Math.PI);
  rim.rotateX(Math.PI / 2); rim.rotateY(sd < 0 ? -Math.PI / 2 : Math.PI / 2);
  rim.scale(SR[0] * Math.sin(1.95), 1, SR[2] * Math.sin(1.95));
  put(w, rim, TEAL2, [SC[0] + sd * 0.04, SC[1] + SR[1] * Math.cos(1.95), SC[2]]);
  // the golden sun disc with a glowing heart + little rays
  const d = V(sd * 0.62, 0.72, 0.15).normalize();
  const n = V(d.x / SR[0], d.y / SR[1], d.z / SR[2]).normalize();
  const at = [SC[0] + sd * 0.04 + d.x * SR[0], SC[1] + d.y * SR[1], SC[2] + d.z * SR[2]];
  const disc = put(w, new T.CylinderGeometry(0.42, 0.46, 0.12, 10), GOLD, at);
  disc.quaternion.setFromUnitVectors(V(0, 1, 0), n);
  const core = put(w, new T.CylinderGeometry(0.24, 0.24, 0.1, 10), SUN, [at[0] + n.x * 0.07, at[1] + n.y * 0.07, at[2] + n.z * 0.07]);
  core.quaternion.setFromUnitVectors(V(0, 1, 0), n);
  // a ring of tiny gold studs round the disc
  const u = V(0, 1, 0).cross(n).normalize(), v2 = n.clone().cross(u).normalize();
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2, r = 0.6;
    const p = V(...at).add(u.clone().multiplyScalar(Math.cos(a) * r)).add(v2.clone().multiplyScalar(Math.sin(a) * r)).add(n.clone().multiplyScalar(-0.04));
    put(w, ball(0.07, 1), GOLD2, [p.x, p.y, p.z]);
  }
});
// underside + a teal collar where the shell meets the head
put(root, blob(1.4, 0.6, 1.6, 1), INK, [0, 1.12, 0.6]);
put(root, blob(1.15, 0.8, 0.6, 1), TEAL2, [0, 1.5, -0.95]);
// HEAD (nods): big round teal head, golden helmet, white face, horn
const head = joint('Head', [0, 1.55, -1.2], { type: 'move', axis: [1, 0, 0], amp: 0.07, speed: 2.0 });
put(head, blob(1.2, 1.1, 1.0, 2), TEAL, [0, 1.65, -1.9]);
put(head, blob(1.02, 0.95, 0.5, 2), FACE, [0, 1.6, -2.42]);
// golden helmet over the top of the head with a brim over the brow
put(head, blob(1.24, 0.55, 1.0, 2), GOLD, [0, 2.42, -1.78]);
put(head, blob(0.95, 0.13, 0.32, 1), GOLD2, [0, 2.3, -2.5]);
// the horn curves up and forward then back
const horn = curvePts([[0, 2.85, -2.0], [0, 3.3, -2.4], [0, 3.75, -2.55], [0, 4.1, -2.35]], 7);
chain(head, horn, 0.32, 0.08, GOLD, 7);
spike(head, horn[horn.length - 1], [0, 0.6, 0.8], 0.25, 0.08, GOLD, 5);
// face
[-1, 1].forEach((sd) => {
  eye(head, [sd * 0.44, 1.72, -2.86], [sd * 0.3, 0.05, -1], 0.36);
  const ck = put(head, flat(0.2, 0.05, 0.14, 1), P(0xff6f8a), [sd * 0.72, 1.32, -2.74]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.55, 0, -1).normalize());
  // tiny golden mandibles
  const mp = curvePts([[sd * 0.42, 1.0, -2.72], [sd * 0.34, 0.86, -2.92], [sd * 0.16, 0.84, -3.02]], 4);
  chain(head, mp, 0.09, 0.045, GOLD2, 5);
});
const smile = new T.TorusGeometry(0.14, 0.035, 4, 10, Math.PI);
smile.rotateZ(Math.PI);
put(head, smile, P(0x3a2a2a), [0, 1.3, -2.9]);
// SIX LEGS (gold thighs, dark shins, maroon feet)
[[-0.4, 'F'], [0.55, ''], [1.45, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const nm = fb === '' ? (sd < 0 ? 'LegN2' : 'LegP2') : 'Leg' + fb + (sd < 0 ? 'N' : 'P');
    const hip = [sd * 1.0, 1.0, z];
    const L = joint(nm, hip, { type: 'leg', phase: (fb === '' ? -sd : sd) });
    const dz = fb === 'F' ? -0.35 : fb === 'B' ? 0.35 : 0;
    const knee = [sd * 1.6, 1.0, z + dz * 0.6];
    const foot = [sd * 1.85, 0.1, z + dz];
    limb(L, hip, knee, 0.25, 0.21, GOLD, 6);
    put(L, ball(0.21, 1), INK2, knee);
    limb(L, knee, foot, 0.18, 0.13, INK2, 6);
    put(L, blob(0.2, 0.1, 0.3, 1), S(0x5a2430), [foot[0], 0.1, foot[2] + (fb === 'B' ? 0.08 : -0.08)]);
  });
});
// ---- ITS OWN TRICKS
act('Shell Buzz', 2.2, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.8, c: 'hold', t0: 0.05, t1: 2.15 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.8, c: 'hold', t0: 0.05, t1: 2.15 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 14, t0: 0.3, t1: 2.0 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.12, c: 'wave', f: 14, t0: 0.3, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0.35, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 2, t0: 0.4, t1: 2.0 },
]);
act('Horn Toss', 1.6, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0, t1: 0.45 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'bump', t0: 0.45, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'bump', t0: 0.45, t1: 1.05 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0.5, t1: 1.05 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 3, t0: 1.0, t1: 1.6 },
]);
act('Sun Salute', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'body', k: 'lift', a: 0.35, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'LegFN', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'wave', f: 2.5, t0: 0.3, t1: 2.1 },
  { p: 'LegFP', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'wave', f: 2.5, t0: 0.3, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0.2, t1: 2.2 },
]);
act('Scuttle Spin', 1.4, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.4 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0, t1: 1.4 },
]);
// ==== MODEL END
