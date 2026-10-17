// META {"name":"Sprout Deer","rarity":"Epic","egg":"Meadow","anim":"Unicorn","accent":"#8dff6a","bg":"#142218","cam":[0,4.2,18],"look":[0,3.5,0]}
// ==== MODEL START
// SPROUT DEER: a slender spotted fawn in soft spring green, antlers of living wood sprouting leaves and pink
// blossoms, big shiny eyes, pink-lined ears, glowing green hooves and a little sprout on its tail.
const GRN = S(0x7cc45e), GRN2 = S(0x5fa847), CRM = S(0xf2efd8), WOOD = S(0x8a5a35), WOOD2 = S(0x6e4527);
const LEAF = S(0x6fd35b), LEAF2 = S(0x4fb544), PINK = S(0xffb6d0), GOLD = S(0xffe066), HOOF = G(0x8dff6a);
// body
put(root, blob(0.95, 0.88, 1.75, 2), GRN, [0, 3.0, 0.25]);
put(root, blob(0.76, 0.55, 1.45, 1), CRM, [0, 2.7, 0.2]);
put(root, blob(0.82, 0.88, 0.85, 2), GRN, [0, 3.2, -1.2]);
put(root, blob(0.55, 0.62, 0.45, 1), CRM, [0, 3.05, -1.75]);
// white spots along the back
[[0.45, 0.62, -0.3], [-0.45, 0.62, -0.1], [0.3, 0.8, 0.5], [-0.32, 0.8, 0.85], [0.55, 0.45, 1.1], [-0.55, 0.45, 0.45], [0.0, 0.88, -0.75], [0.6, 0.5, 0.35], [-0.6, 0.5, 1.25]].forEach(([x, y, z]) => {
  const d = V(x / 0.95, y / 0.88, z / 1.75).normalize();
  const p = [d.x * 0.95, 3.0 + d.y * 0.88, 0.25 + d.z * 1.75];
  const m = put(root, flat(0.17, 0.05, 0.17, 1), S(0xffffff), p);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), V(d.x / 0.95, d.y / 0.88, d.z / 1.75).normalize());
});
// neck
limb(root, [0, 3.5, -1.3], [0, 4.75, -1.8], 0.44, 0.34, GRN, 8);
limb(root, [0, 3.35, -1.62], [0, 4.55, -2.02], 0.2, 0.16, CRM, 6);
// HEAD (nods, with its antlers + ears)
const head = joint('Head', [0, 4.75, -1.8], { type: 'move', axis: [1, 0, 0], amp: 0.09, speed: 1.6 });
put(head, blob(0.74, 0.7, 0.8, 2), GRN, [0, 5.15, -1.95]);
put(head, blob(0.5, 0.42, 0.5, 1), CRM, [0, 4.95, -2.2]);
put(head, blob(0.38, 0.33, 0.55, 1), CRM, [0, 4.92, -2.55], [0.15, 0, 0]);
put(head, ball(0.14, 1), P(0x2a1d1f), [0, 5.05, -3.05]);
put(head, ball(0.04, 1), P(0xffffff), [0.04, 5.11, -3.17]);
[-1, 1].forEach((sd) => {
  eye(head, [sd * 0.44, 5.3, -2.38], [sd * 0.55, 0.1, -0.85], 0.31, 0x3a2414);
  const ck = put(head, flat(0.15, 0.04, 0.11, 1), P(0xff9fb5), [sd * 0.56, 4.95, -2.4]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.7, 0, -0.7).normalize());
  // ears
  put(head, blob(0.22, 0.56, 0.13, 1), GRN2, [sd * 0.78, 5.5, -1.75], [0, 0, -sd * 1.05]);
  put(head, blob(0.13, 0.38, 0.06, 1), P(0xffb3c3), [sd * 0.8, 5.48, -1.84], [0, 0, -sd * 1.05]);
  // antlers: a curving main beam, two tines, leaves + blossoms
  const beam = curvePts([[sd * 0.25, 5.6, -1.85], [sd * 0.55, 6.3, -1.75], [sd * 0.85, 6.95, -1.45], [sd * 1.0, 7.4, -1.15]], 6);
  chain(head, beam, 0.17, 0.09, WOOD, 6);
  const t1 = curvePts([beam[2], [sd * 0.5, 6.9, -2.05], [sd * 0.4, 7.2, -2.25]], 4);
  chain(head, t1, 0.11, 0.06, WOOD2, 5);
  const t2 = curvePts([beam[4], [sd * 1.35, 7.15, -1.55], [sd * 1.6, 7.3, -1.75]], 4);
  chain(head, t2, 0.1, 0.055, WOOD2, 5);
  const t3 = curvePts([beam[1], [sd * 0.95, 6.15, -2.0], [sd * 1.15, 6.3, -2.25]], 4);
  chain(head, t3, 0.09, 0.05, WOOD2, 5);
  let lk = 0;
  const leaf = (p, ry, rz, big) => put(head, flat(0.3 * big, 0.05, 0.14 * big, 1), (lk++ % 2) ? LEAF : LEAF2, p, [0.3, ry, rz]);
  leaf(beam[6], sd * 0.4, sd * 0.6, 1.1);
  leaf(t1[4], -sd * 0.6, -sd * 0.4, 1);
  leaf(t2[4], sd * 0.2, sd * 0.2, 1);
  leaf(beam[3], sd * 1.4, -sd * 0.3, 0.8);
  leaf(t3[4], sd * 0.9, sd * 0.5, 1.0);
  leaf(beam[5], -sd * 0.9, sd * 0.9, 0.9);
  leaf(t1[2], sd * 1.6, -sd * 0.6, 0.8);
  leaf(t2[2], -sd * 1.2, sd * 0.4, 0.8);
  const bloom = (p, s) => {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      put(head, ball(0.09 * s, 1), PINK, [p[0] + Math.cos(a) * 0.11 * s, p[1] + 0.02, p[2] + Math.sin(a) * 0.11 * s]);
    }
    put(head, ball(0.07 * s, 1), G(0xfff27a), [p[0], p[1] + 0.07, p[2]]);
  };
  bloom([sd * 0.72, 6.65, -1.62], 1.1);
  bloom([sd * 1.2, 7.15, -1.45], 0.9);
  bloom([sd * 0.45, 7.25, -2.2], 0.85);
});
// EPIC GLOW: a glowing vine curling down its spine with little glowing buds, and a glowing sprout on its crown
const vine = curvePts([[0, 4.1, -1.55], [0.18, 3.95, -0.9], [-0.18, 3.9, -0.2], [0.18, 3.88, 0.5], [-0.12, 3.8, 1.2], [0, 3.6, 1.75]], 18);
chain(root, vine, 0.09, 0.07, G(0x9dff6e), 5);
// a glowing leafy mane down the back of the neck
[0, 1, 2, 3].forEach((k) => put(root, flat(0.24, 0.06, 0.12, 1), G(0x9dff6e), [k % 2 ? 0.12 : -0.12, 4.55 - k * 0.27, -1.45 + k * 0.08], [0.4, 0, k % 2 ? -0.7 : 0.7]));
[3, 7, 11, 15].forEach((i, k) => put(root, flat(0.2, 0.05, 0.1, 1), G(0x9dff6e), [vine[i][0] + (k % 2 ? 0.16 : -0.16), vine[i][1] + 0.06, vine[i][2]], [0, k % 2 ? 0.4 : -0.4, k % 2 ? -0.5 : 0.5]));
limb(head, [0, 5.72, -1.9], [0, 6.05, -1.92], 0.05, 0.04, G(0x9dff6e), 5);
put(head, flat(0.2, 0.05, 0.1, 1), G(0x9dff6e), [0.13, 6.05, -1.92], [0, 0, 0.6]);
put(head, flat(0.2, 0.05, 0.1, 1), G(0x9dff6e), [-0.13, 6.1, -1.92], [0, 0, -0.6]);
// LEGS: slender, knees + hocks, glowing hooves
[[-1.05, 'F'], [1.3, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * (fb === 'F' ? 0.48 : 0.55);
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 2.7, z], { type: 'leg', phase: sd });
    if (fb === 'F') {
      limb(L, [x, 2.85, z], [x, 1.45, z - 0.05], 0.26, 0.15, GRN, 7);
      put(L, ball(0.15, 1), GRN2, [x, 1.45, z - 0.05]);
      limb(L, [x, 1.45, z - 0.05], [x, 0.36, z], 0.14, 0.12, GRN2, 7);
      limb(L, [x, 0.36, z], [x, 0.0, z - 0.06], 0.13, 0.17, HOOF, 6);
    } else {
      put(L, blob(0.42, 0.72, 0.62, 1), GRN, [x, 2.65, z]);
      limb(L, [x, 2.2, z + 0.1], [x, 1.25, z + 0.35], 0.22, 0.14, GRN, 7);
      put(L, ball(0.14, 1), GRN2, [x, 1.25, z + 0.35]);
      limb(L, [x, 1.25, z + 0.35], [x, 0.36, z + 0.1], 0.13, 0.12, GRN2, 7);
      limb(L, [x, 0.36, z + 0.1], [x, 0.0, z + 0.04], 0.13, 0.17, HOOF, 6);
    }
  });
});
// TAIL (flicks) with a little sprout
const tail = joint('Tail', [0, 3.45, 1.85], { type: 'move', axis: [0, 1, 0], amp: 0.35, speed: 5.0 });
put(tail, blob(0.24, 0.38, 0.2, 1), GRN, [0, 3.62, 2.02], [-0.5, 0, 0]);
put(tail, blob(0.16, 0.28, 0.12, 1), CRM, [0, 3.58, 2.12], [-0.5, 0, 0]);
limb(tail, [0, 3.88, 2.08], [0, 4.25, 2.15], 0.04, 0.03, LEAF2, 5);
put(tail, flat(0.18, 0.04, 0.09, 1), LEAF, [0.12, 4.25, 2.15], [0, 0, 0.6]);
put(tail, flat(0.18, 0.04, 0.09, 1), LEAF, [-0.12, 4.3, 2.15], [0, 0, -0.6]);
// ---- ITS OWN TRICKS
act('Rear Up', 2.3, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0.05, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0.05, t1: 2.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'wave', f: 2.2, t0: 0.3, t1: 2.0 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'wave', f: 2.2, t0: 0.3, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0.2, t1: 2.1 },
]);
act('Bloom Shake', 1.8, [
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'wave', f: 3, t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 6, t0: 0, t1: 1.8 },
]);
act('Prance', 1.7, [
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0, t1: 0.82 },
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0.86, t1: 1.68 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'wave', f: 1.2, t0: 0, t1: 1.7 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0.05, t1: 0.8 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0.9, t1: 1.65 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0.05, t1: 0.8 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0.9, t1: 1.65 },
]);
act('Graze', 2.6, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.75, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.08, c: 'wave', f: 3, t0: 0.6, t1: 2.1 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 4, t0: 0.5, t1: 2.4 },
]);
// ==== MODEL END
