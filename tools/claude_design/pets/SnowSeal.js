// META {"name":"Snow Seal","rarity":"Uncommon","egg":"Frozen","anim":"Penguin","accent":"#8ff3ff","bg":"#16202c","cam":[0,3.0,10],"look":[0,1.7,0]}
// ==== MODEL START
// SNOW SEAL: a round icy-blue egg of a seal pup with a puffy white muzzle, a little heart nose, whiskers,
// huge shiny eyes with worried brows, rosy cheeks, a glowing snowflake on its chest, a snow tuft on its head,
// stubby front flippers and a little tail fin.
const ICE = S(0x8fc6f4), ICE2 = S(0x6aa9e6), FLIP = S(0x5d9be0), FLIP2 = S(0x4a83c8), SNOW = S(0xf2f8ff), MUZ = S(0xf4f8fd);
const FLAKE = G(0x8ff3ff);
const BC = [0, 1.66, 0.2], BR = [1.7, 1.66, 1.75];
// BODY: the round egg + a paler belly
put(root, blob(BR[0], BR[1], BR[2], 2), ICE, BC);
put(root, blob(1.2, 1.05, 0.5, 2), S(0xcde6fa), [0, 1.2, -1.02]);
put(root, blob(1.2, 0.95, 1.3, 2), ICE, [0, 0.95, 1.35]); // the rear tapering to the tail
// a snow tuft on top
[[0, 3.28, 0.0, 0.28], [0.26, 3.2, 0.1, 0.2], [-0.24, 3.22, 0.12, 0.21], [0.05, 3.18, 0.32, 0.2], [0.08, 3.45, 0.08, 0.16]].forEach(([x, y, z, r]) => put(root, ball(r, 1), SNOW, [x, y, z]));
// glowing snowflake on the chest
{
  const at = [0, 1.08, -1.56], rx = -0.3;
  for (let k = 0; k < 3; k++) {
    put(root, box(0.5, 0.07, 0.06), FLAKE, at, [rx, 0, (k * Math.PI) / 3]);
    [-1, 1].forEach((e) => {
      const a = (k * Math.PI) / 3, ex = Math.cos(a) * 0.2 * e, ey = Math.sin(a) * 0.2 * e;
      put(root, box(0.14, 0.05, 0.05), FLAKE, [ex, at[1] + ey * Math.cos(rx), at[2] - ey * Math.sin(rx) * -1], [rx, 0, a + 0.9]);
      put(root, box(0.14, 0.05, 0.05), FLAKE, [ex, at[1] + ey * Math.cos(rx), at[2] - ey * Math.sin(rx) * -1], [rx, 0, a - 0.9]);
    });
  }
  put(root, ball(0.07, 1), FLAKE, [0, at[1], at[2] - 0.02]);
}
// HEAD bits (the face nods a little: it is the front of the egg)
const head = joint('Head', [0, 1.8, -0.6], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.8 });
[-1, 1].forEach((sd) => {
  eye(head, [sd * 0.58, 2.1, -1.36], [sd * 0.38, 0.3, -1], 0.46);
  const br = put(head, flat(0.18, 0.05, 0.07, 1), P(0x2a3448), [sd * 0.52, 2.62, -1.1]);
  br.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.3, 0.6, -1).normalize());
  br.rotateY(-sd * 0.35);
  const ck = put(head, flat(0.26, 0.05, 0.17, 1), P(0xff9fb3), [sd * 0.98, 1.55, -1.25]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.7, 0, -1).normalize());
  // puffy muzzle cheeks
  put(head, blob(0.34, 0.27, 0.26, 1), MUZ, [sd * 0.22, 1.56, -1.66]);
  // whiskers
  [-0.07, 0.04, 0.15].forEach((dy, i) => limb(head, [sd * 0.45, 1.6 + dy, -1.7], [sd * 1.05, 1.6 + dy * 2.4 + 0.03, -1.6], 0.018, 0.012, P(0x3a4458), 4));
});
put(head, blob(0.16, 0.12, 0.1, 1), P(0x7a2235), [0, 1.78, -1.9]);
put(head, ball(0.04, 1), P(0xffffff), [0.05, 1.82, -1.98]);
const smile = new T.TorusGeometry(0.1, 0.03, 4, 10, Math.PI);
smile.rotateZ(Math.PI);
put(head, smile, P(0x3a4458), [0, 1.36, -1.86], [0.25, 0, 0]);
// FRONT FLIPPERS (paddle as it waddles)
[-1, 1].forEach((sd) => {
  const L = joint('LegF' + (sd < 0 ? 'N' : 'P'), [sd * 1.3, 0.5, -0.7], { type: 'leg', phase: sd });
  put(L, blob(0.48, 0.4, 0.48, 1), ICE, [sd * 1.12, 0.55, -0.72]);
  put(L, blob(0.7, 0.17, 0.4, 1), FLIP, [sd * 1.62, 0.17, -0.98], [0, sd * 0.5, -sd * 0.12]);
  [-1, 0, 1].forEach((c) => put(L, blob(0.13, 0.08, 0.1, 1), FLIP2, [sd * 1.8 + c * 0.16 * sd, 0.12, -1.4 + Math.abs(c) * 0.12], [0, sd * 0.5, 0]));
});
// TAIL FIN (two little flippers at the back)
const tail = joint('Tail', [0, 0.45, 2.4], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 3.0 });
limb(tail, [0, 0.5, 2.3], [0, 0.24, 2.85], 0.38, 0.25, ICE2, 7);
[-1, 1].forEach((sd) => put(tail, blob(0.55, 0.15, 0.32, 1), FLIP, [sd * 0.4, 0.15, 3.05], [0, -sd * 0.6, 0]));
// ---- ITS OWN TRICKS
act('Belly Slide', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 1, t0: 0.2, t1: 2.2 },
  { p: 'LegFN', k: 'rot', ax: [0, 1, 0], a: -0.6, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'LegFP', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0.1, t1: 2.3 },
]);
act('Flipper Clap', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'LegFN', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'wave', f: 3, t0: 0.2, t1: 1.6 },
  { p: 'LegFP', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'wave', f: 3, t0: 0.2, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 1.5, t0: 0, t1: 1.8 },
]);
act('Snowball Roll', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: Math.PI * 2, c: 'ramp', t0: 0.1, t1: 1.5 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0.1, t1: 1.5 },
]);
act('Happy Bounce', 1.4, [
  { p: 'body', k: 'lift', a: 0.7, c: 'bump', t0: 0, t1: 0.45 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0.48, t1: 0.9 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0.93, t1: 1.35 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 4, t0: 0, t1: 1.4 },
]);
// ==== MODEL END
