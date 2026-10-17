// META {"name":"Comet Corgi","rarity":"Epic","egg":"Cosmic","anim":"Dog","accent":"#ffe066","bg":"#141530","cam":[0,3.0,12.5],"look":[0,2.2,0.2]}
// ==== MODEL START
// COMET CORGI: a chunky orange-and-cream corgi space cadet: big fox ears, a white blaze, big shiny eyes, a happy
// open smile, a grey space-suit collar ring with glowing lights, a harness with a glowing star badge, glowing
// stardust freckles on its back, and its fluffy tail bursts into a blazing comet trail (yellow + cyan streamers).
const OR = S(0xf0892c), OR2 = S(0xd56d1b), CRM = S(0xfbe9d2), CRM2 = S(0xead2b2), SUIT = S(0x8e97b0), SUIT2 = S(0x666f8a);
const COMET = G(0xffe066), COMET2 = G(0x7ff3ff), PINK = P(0xff9fb0);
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
const starAt = (parent, p, n, r, mat) => {
  const m = put(parent, starGeo(r, 0.08), mat, p);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), V(n[0], n[1], n[2]).normalize());
  return m;
};
// BODY: long, chunky, low; cream chest + belly
const BC = [0, 1.75, 0.3], BR = [1.15, 0.98, 1.7];
put(root, blob(BR[0], BR[1], BR[2], 2), OR, BC);
put(root, blob(0.82, 0.85, 0.5, 1), CRM, [0, 1.72, -1.12]);
put(root, blob(0.8, 0.45, 1.35, 1), CRM, [0, 1.15, 0.25]);
// the famous fluffy corgi bottom
put(root, blob(1.0, 0.85, 0.6, 1), OR, [0, 1.8, 1.55]);
[-1, 1].forEach((sd) => put(root, blob(0.5, 0.55, 0.32, 1), CRM, [sd * 0.38, 1.55, 1.95]));
// stardust freckles on its back (little glowing stars lying on the fur)
[[0.45, 0.85, -0.2, 0.17], [-0.4, 0.88, 0.45, 0.15], [0.25, 0.9, 0.95, 0.13], [-0.55, 0.75, -0.55, 0.12], [0.6, 0.7, 1.25, 0.12]].forEach(([x, y, z, r]) => {
  const d = V(x / BR[0], y / BR[1], z / BR[2]).normalize();
  const n = V(d.x / BR[0], d.y / BR[1], d.z / BR[2]).normalize();
  const k = 1 / Math.sqrt((d.x * d.x) + (d.y * d.y) + (d.z * d.z));
  const p = [BC[0] + d.x * BR[0] * k + n.x * 0.03, BC[1] + d.y * BR[1] * k + n.y * 0.03, BC[2] + d.z * BR[2] * k + n.z * 0.03];
  starAt(root, p, [n.x, n.y, n.z], r, COMET);
});
// the harness: a grey band round the chest, a badge with a glowing star
const hb = new T.TorusGeometry(1, 0.1, 5, 18);
hb.scale(1.08, 0.94, 1);
put(root, hb, SUIT, [0, 1.75, -0.55]);
put(root, box(0.6, 0.42, 0.14), SUIT2, [0, 1.85, -1.6], [0.18, 0, 0]);
starAt(root, [0, 1.86, -1.69], [0, 0.18, -1], 0.18, COMET);
// SPACE COLLAR: the ring a bubble helmet locks onto, with glowing lights + side knobs
const col = new T.TorusGeometry(0.8, 0.16, 6, 18);
const cm = put(root, col, SUIT, [0, 2.6, -1.42]);
cm.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, 0.9, -0.42).normalize());
[-1, 1].forEach((sd) => {
  const kn = put(root, new T.CylinderGeometry(0.17, 0.17, 0.18, 8), SUIT2, [sd * 0.86, 2.6, -1.42]);
  kn.rotation.z = Math.PI / 2;
});
[-0.5, 0, 0.5].forEach((x) => put(root, ball(0.09, 1), COMET2, [x, 2.4 + Math.abs(x) * 0.12, -2.02 + Math.abs(x) * 0.36]));
// HEAD (tilts): round head, cream muzzle, white blaze, big ears, open happy smile
const head = joint('Head', [0, 2.55, -1.35], { type: 'move', axis: [0, 0, 1], amp: 0.1, speed: 1.6 });
const HC = [0, 3.3, -1.65];
put(head, blob(1.1, 0.98, 1.0, 2), OR, HC);
put(head, blob(0.78, 0.5, 0.6, 1), CRM, [0, 2.88, -2.3]);
put(head, blob(0.44, 0.34, 0.5, 1), CRM, [0, 3.0, -2.62]);
put(head, blob(0.22, 0.15, 0.13, 1), P(0x1d1a22), [0, 3.2, -3.1]);
put(head, ball(0.05, 1), P(0xffffff), [0.06, 3.26, -3.2]);
// the blaze: a cream stripe from the crown down between the eyes
const bl = curvePts([[0, 4.25, -1.6], [0, 4.0, -2.3], [0, 3.55, -2.6]], 4);
bl.forEach((p, i) => { const m = put(head, flat(0.24 - i * 0.025, 0.06, 0.3, 1), CRM, p); m.quaternion.setFromUnitVectors(V(0, 1, 0), V(0, p[1] - HC[1], p[2] - HC[2]).normalize()); });
// open smile + tongue
const sm = new T.TorusGeometry(0.2, 0.04, 4, 12, Math.PI);
sm.rotateZ(Math.PI);
put(head, sm, P(0x5a2a2a), [0, 2.88, -2.85]);
put(head, blob(0.17, 0.08, 0.15, 1), PINK, [0, 2.7, -2.82], [0.4, 0, 0]);
[-1, 1].forEach((sd) => {
  eye(head, [sd * 0.45, 3.45, -2.5], [sd * 0.45, 0.06, -1], 0.33, 0x3a1a10);
  const ck = put(head, flat(0.19, 0.05, 0.14, 1), PINK, [sd * 0.78, 3.0, -2.25]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.7, -0.1, -0.7).normalize());
  put(head, flat(0.13, 0.05, 0.1, 1), CRM, [sd * 0.42, 3.95, -2.35], [0.6, 0, 0]); // little cream eyebrow spots
  // big corgi ears with pink insides and glowing tips
  const eb = [sd * 0.6, 3.95, -1.55], ed = V(sd * 0.42, 1, 0.08).normalize();
  spike(head, eb, [ed.x, ed.y, ed.z], 1.15, 0.42, OR, 4);
  const ein = spike(head, [eb[0] - 0.02 * sd, eb[1] + 0.05, eb[2] - 0.12], [ed.x, ed.y, ed.z], 0.88, 0.28, PINK, 4);
  ein.rotateY(0);
  spike(head, [eb[0] + ed.x * 1.0, eb[1] + ed.y * 1.0, eb[2] + ed.z * 1.0], [ed.x, ed.y, ed.z], 0.28, 0.11, COMET, 4);
});
// LEGS: short stubby corgi legs, cream socks
[[-0.85, 'F'], [1.35, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.66;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 1.2, z], { type: 'leg', phase: sd });
    limb(L, [x, 1.35, z], [x, 0.45, z], 0.32, 0.28, OR, 7);
    limb(L, [x, 0.5, z], [x, 0.2, z - 0.04], 0.28, 0.27, CRM, 7);
    put(L, blob(0.32, 0.2, 0.42, 1), CRM, [x, 0.17, z - 0.14]);
  });
});
// TAIL (wags): a fluffy plume that bursts into a blazing comet: a glowing core and wide streamers trailing back
const tail = joint('Tail', [0, 2.15, 1.95], { type: 'move', axis: [0, 1, 0], amp: 0.45, speed: 6.5 });
put(tail, blob(0.38, 0.36, 0.55, 1), OR, [0, 2.4, 2.3], [-0.6, 0, 0]);
put(tail, blob(0.34, 0.3, 0.3, 1), CRM, [0, 2.72, 2.62]);
const CO = [0, 2.92, 2.85];
put(tail, ball(0.48, 1), COMET, CO);
[[0, 0.3, 1, 2.3, 0.52, COMET], [0.45, 0.15, 1, 1.7, 0.38, COMET2], [-0.45, 0.15, 1, 1.7, 0.38, COMET2], [0, 0.95, 0.7, 1.5, 0.36, COMET2], [0.35, 0.65, 0.9, 1.3, 0.3, COMET], [-0.35, 0.65, 0.9, 1.3, 0.3, COMET]].forEach(([x, y, z, len, r, mat]) => {
  spike(tail, CO, [x, y, z], len, r, mat, 6);
});
// sparkly stars riding the trail
[[0.45, 0.15, 1, 1.1], [-0.45, 0.15, 1, 1.1], [0, 0.95, 0.7, 1.0]].forEach(([x, y, z, u], i) => {
  const d = V(x, y, z).normalize();
  starAt(tail, [CO[0] + d.x * u + (x ? Math.sign(x) * 0.3 : 0), CO[1] + d.y * u + (x ? 0.1 : 0.3), CO[2] + d.z * u], [0, 0.3, 1], 0.24, COMET);
});
// ---- ITS OWN TRICKS
act('Zoomies', 2.4, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 1.7, t0: 0, t1: 2.4 },
  { p: 'body', k: 'lift', a: 0.35, c: 'wave', f: 5, t0: 0, t1: 2.3 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 1.7, t0: 0, t1: 2.4 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'wave', f: 5, t0: 0, t1: 2.3 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'wave', f: 5, t0: 0, t1: 2.3 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'wave', f: 5, t0: 0, t1: 2.3 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'wave', f: 5, t0: 0, t1: 2.3 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 8, t0: 0, t1: 2.4 },
]);
act('Comet Hop', 1.8, [
  { p: 'body', k: 'lift', a: 2.0, c: 'bump', t0: 0.15, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -Math.PI * 2, c: 'ramp', t0: 0.3, t1: 1.45 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'hold', t0: 0.2, t1: 1.6 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'hold', t0: 0.2, t1: 1.6 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'hold', t0: 0.2, t1: 1.6 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'hold', t0: 0.2, t1: 1.6 },
]);
act('Play Bow', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: -0.25, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'hold', t0: 0.3, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.7, c: 'wave', f: 9, t0: 0, t1: 2.0 },
]);
act('Moon Howl', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 6, t0: 0.5, t1: 1.9 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 3, t0: 0, t1: 2.2 },
]);
// ==== MODEL END
