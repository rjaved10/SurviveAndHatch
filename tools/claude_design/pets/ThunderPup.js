// META {"name":"Thunder Pup","rarity":"Common","egg":"Thunderstorm","anim":"Dog","accent":"#fff27a","bg":"#141a2c","cam":[0,3.1,11],"look":[0,2.1,0]}
// ==== MODEL START
// THUNDER PUP: a lean, zippy electric-yellow pup with a charcoal zigzag saddle down its back, tall pointy
// lightning-bolt ears (charcoal with yellow insides), a cream muzzle, an excited open smile, a charcoal collar with
// a bolt badge, and its tail IS a glowing lightning bolt that sticks straight up.
const YEL = S(0xffc928), YEL2 = S(0xe8a816), CHR = S(0x3a3a4a), CHR2 = S(0x26262f), CRM = S(0xfff1cf), CRM2 = S(0xf2dca8);
const BOLT = G(0xfff27a);
// a lightning bolt (flat, extruded) standing in the XY plane, tip at the bottom
const boltGeo = (s, d) => {
  const sh = new T.Shape();
  const pts = [[-0.05, 1.0], [0.42, 1.0], [0.16, 0.3], [0.46, 0.3], [-0.24, -1.0], [-0.02, -0.08], [-0.32, -0.08]];
  sh.moveTo(pts[0][0] * s, pts[0][1] * s);
  for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0] * s, pts[i][1] * s);
  sh.lineTo(pts[0][0] * s, pts[0][1] * s);
  const g = new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false });
  g.translate(0, 0, -d / 2);
  return g;
};
// BODY: leaner + a bit longer than the meadow puppy
const BC = [0, 1.75, 0.3], BR = [0.92, 0.82, 1.45];
put(root, blob(BR[0], BR[1], BR[2], 2), YEL, BC);
put(root, blob(0.66, 0.66, 0.42, 1), CRM, [0, 1.72, -0.92]);
put(root, blob(0.6, 0.35, 1.05, 1), CRM, [0, 1.18, 0.3]);
// the charcoal zigzag saddle: a row of flat diamonds zig-zagging down the spine
put(root, blob(0.78, 0.5, 1.15, 2), CHR, [0, 2.12, 0.4]);
// three little yellow bolts printed on the saddle
[[-0.25, 0.0], [0.25, 0.5], [0, 1.0]].forEach(([x, z], i) => {
  const k = Math.sqrt(1 - Math.pow((z - 0.4) / 1.15, 2) - Math.pow(x / 0.78, 2));
  const m = put(root, boltGeo(0.2, 0.06), S(0xfff27a), [x, 2.12 + 0.5 * k + 0.02, z]);
  m.rotation.set(-Math.PI / 2, 0, 0.4 - i * 0.4);
});
// COLLAR + bolt badge
const cb = new T.TorusGeometry(0.68, 0.11, 5, 18);
const cm = put(root, cb, CHR2, [0, 2.32, -0.95]);
cm.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, 0.8, -0.6).normalize());
put(root, new T.CylinderGeometry(0.22, 0.22, 0.08, 10), CHR, [0, 1.98, -1.42], [Math.PI / 2 - 0.4, 0, 0]);
put(root, boltGeo(0.17, 0.06), S(0xfff27a), [0, 1.99, -1.48], [-0.4, 0, 0]);
// HEAD (perky tilt)
const head = joint('Head', [0, 2.5, -1.1], { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 2.4 });
const HC = [0, 3.15, -1.35];
put(head, blob(1.0, 0.9, 0.9, 2), YEL, HC);
put(head, blob(0.62, 0.42, 0.55, 1), CRM, [0, 2.8, -2.0]);
put(head, blob(0.42, 0.3, 0.42, 1), CRM, [0, 2.92, -2.3]);
put(head, blob(0.2, 0.14, 0.13, 1), P(0x1d1a22), [0, 3.1, -2.7]);
put(head, ball(0.045, 1), P(0xffffff), [0.06, 3.16, -2.8]);
const sm = new T.TorusGeometry(0.2, 0.04, 4, 12, Math.PI);
sm.rotateZ(Math.PI);
put(head, sm, P(0x3a1a12), [0, 2.76, -2.58], [0.3, 0, 0]);
put(head, blob(0.13, 0.05, 0.16, 1), P(0xff7f9a), [0, 2.6, -2.58], [-0.4, 0, 0]);
[-1, 1].forEach((sd) => {
  eye(head, [sd * 0.42, 3.38, -2.12], [sd * 0.35, 0.08, -1], 0.29, 0x2d5fd8);
  const ck = put(head, flat(0.16, 0.05, 0.12, 1), P(0xff9fb0), [sd * 0.72, 2.92, -1.95]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.6, 0, -1).normalize());
  // tall lightning-bolt ears: charcoal bolt, a yellow bolt inset in front
  const ear = put(head, boltGeo(0.72, 0.28), CHR, [sd * 0.62, 4.35, -1.2], [0, 0, Math.PI + sd * 0.25]);
  ear.scale.set(sd, 1, 1);
  const ein = put(head, boltGeo(0.48, 0.06), YEL2, [sd * 0.6, 4.33, -1.36], [0, 0, Math.PI + sd * 0.25]);
  ein.scale.set(sd, 1, 1);
});
// LEGS: a bit longer, charcoal socks
[[-0.75, 'F'], [1.25, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.52;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 1.3, z], { type: 'leg', phase: sd });
    limb(L, [x, 1.45, z], [x, 0.5, z], 0.32, 0.28, YEL2, 7);
    limb(L, [x, 0.55, z], [x, 0.2, z - 0.04], 0.28, 0.28, CHR, 7);
    put(L, blob(0.29, 0.18, 0.37, 1), CHR2, [x, 0.18, z - 0.12]);
  });
});
// TAIL (wags fast): a glowing lightning bolt sticking up off the rump
const tail = joint('Tail', [0, 2.2, 1.6], { type: 'move', axis: [0, 1, 0], amp: 0.5, speed: 10 });
limb(tail, [0, 2.15, 1.55], [0, 2.55, 1.9], 0.22, 0.18, YEL, 6);
put(tail, ball(0.2, 1), YEL, [0, 2.55, 1.9]);
put(tail, boltGeo(0.8, 0.2), BOLT, [0, 3.32, 1.72], [0, Math.PI / 2, 0]);
// ---- ITS OWN TRICKS
act('Zap Zoomies', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 1.4 },
  { p: 'body', k: 'lift', a: 0.25, c: 'wave', f: 6, t0: 0, t1: 1.4 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 10, t0: 0, t1: 1.6 },
]);
act('Static Shake', 1.2, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.2, c: 'wave', f: 9, t0: 0, t1: 1.2 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'wave', f: 9, t0: 0, t1: 1.2 },
  { p: 'Tail', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 9, t0: 0, t1: 1.2 },
]);
act('Bolt Hop', 1.4, [
  { p: 'body', k: 'lift', a: 1.5, c: 'bump', t0: 0.1, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0.1, t1: 1.0 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0.1, t1: 1.0 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0.1, t1: 1.0 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0.1, t1: 1.0 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0.1, t1: 1.0 },
]);
act('Thunder Bark', 1.3, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 1.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0.1, t1: 0.5 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0.6, t1: 1.0 },
  { p: 'body', k: 'lift', a: 0.2, c: 'bump', t0: 0.1, t1: 0.5 },
  { p: 'body', k: 'lift', a: 0.2, c: 'bump', t0: 0.6, t1: 1.0 },
]);
// ==== MODEL END
