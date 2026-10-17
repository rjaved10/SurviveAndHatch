// META {"name":"Poison Frog","rarity":"Rare","egg":"Jungle","anim":"Slime","accent":"#a8ff2a","bg":"#12241a","cam":[0,3.0,11],"look":[0,1.4,0]}
// ==== MODEL START
// POISON FROG (Rare, Jungle): a squat, chubby electric-blue dart frog with ink-black spots, a pale blue belly,
// big shiny eyes up on bulging lids, a huge happy smile and rosy cheeks. It wears a jungle-leaf cap with a curly
// stem and a glowing lime POISON DEWDROP, and its toe pads glow yellow (careful - don't touch!).
const BLUE = S(0x2a6ae8), BLUE2 = S(0x1c4cb8), BELLY = S(0x6fb4ff), INK = S(0x16162a), LEAF = S(0x3fae3a), LEAF2 = S(0x2a8a2a);
const TOX = G(0xa8ff2a), PAD = G(0xffe03a);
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
// BODY: a squat round frog body, pale belly, black spots
const BC = [0, 1.2, 0.35], BR = [1.45, 1.0, 1.35];
put(root, blob(BR[0], BR[1], BR[2], 2), BLUE, BC);
put(root, blob(1.1, 0.6, 1.0, 1), BELLY, [0, 0.62, 0.1]);
[[0.5, 0.8, 0.2, 0.3], [-0.55, 0.75, 0.45, 0.26], [0.2, 0.7, 0.85, 0.22], [-0.25, 0.9, -0.1, 0.18], [0.85, 0.4, 0.55, 0.22], [-0.9, 0.35, 0.2, 0.24], [0.65, 0.45, 1.0, 0.16], [-0.6, 0.55, 0.95, 0.2]].forEach(([x, y, z, r]) => {
  onSurf(root, flat(r, 0.06, r * 0.85, 1), INK, BC, BR, [x, y, z], -0.02);
});
// HEAD (bobs): a wide frog face on the front, eyes on bulges, big smile
const head = joint('Head', [0, 1.4, -0.4], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 2.0 });
const HC = [0, 1.55, -0.85], HR = [1.32, 0.82, 1.0];
put(head, blob(HR[0], HR[1], HR[2], 2), BLUE, HC);
put(head, blob(1.0, 0.4, 0.75, 1), BELLY, [0, 1.05, -1.05]); // pale chin
[-1, 1].forEach((sd) => {
  put(head, ball(0.5, 1), BLUE, [sd * 0.72, 2.2, -1.0]); // eye bulge
  put(head, blob(0.42, 0.18, 0.44, 1), BLUE2, [sd * 0.72, 2.6, -1.0], [0, 0, -sd * 0.2]); // lid
  eye(head, [sd * 0.78, 2.22, -1.42], [sd * 0.35, 0.15, -1], 0.37, 0x14123a);
  const ck = put(head, flat(0.2, 0.05, 0.15, 1), P(0xff8fb8), [sd * 1.0, 1.45, -1.55]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.6, 0, -0.8).normalize());
  put(head, ball(0.04, 1), P(0x0e0e1e), [sd * 0.16, 1.82, -1.82]); // nostrils
  onSurf(head, flat(0.17, 0.05, 0.15, 1), INK, HC, HR, [sd * 0.9, 0.35, -0.2], -0.02); // head spots
});
{ // a wide smile that follows the face
  const pts = [];
  for (let k = 0; k <= 8; k++) { const u = (k / 8 - 0.5) * 1.5; pts.push(surf(HC, HR, [Math.sin(u) * 0.75, -0.02 - Math.cos(u) * 0.26 + 0.26 * Math.abs(Math.sin(u)), -1], 0.0).p); }
  chain(head, pts, 0.045, 0.045, P(0x0e0e2a), 4);
}
// LEAF CAP: a jungle leaf on the crown, a curly stem, a glowing poison dewdrop
{
  const LC = [0, 2.42, -0.15];
  put(head, blob(0.6, 0.1, 1.0, 1), LEAF, LC, [0.25, 0, 0]);
  limb(head, [0, 2.6, -0.95], [0, 2.32, 0.95], 0.04, 0.03, LEAF2, 4); // midrib
  [-1, 1].forEach((sd) => [-0.4, 0.1, 0.55].forEach((z) => limb(head, [0, 2.5 - z * 0.25, z], [sd * 0.45, 2.48 - z * 0.25, z + 0.25], 0.025, 0.02, LEAF2, 3)));
  chain(head, curvePts([[0, 2.62, -0.95], [0, 2.85, -1.1], [0.15, 3.0, -0.95], [0.1, 2.95, -0.75]], 5), 0.05, 0.04, LEAF2, 4);
  put(head, ball(0.2, 1), TOX, [0.12, 2.6, 0.2]);
  spike(head, [0.12, 2.7, 0.2], [0, 1, 0.15], 0.24, 0.13, TOX, 5);
}
// LEGS: front legs splayed, big folded back legs, glowing toe pads
const toes = (L, at, fwd, n) => {
  for (let k = 0; k < n; k++) {
    const a = (k - (n - 1) / 2) * 0.45;
    const d = V(Math.sin(a) + fwd[0] * 0.3, 0, -Math.cos(a)).normalize();
    const tip = [at[0] + d.x * 0.42, 0.1, at[2] + d.z * 0.42];
    limb(L, [at[0], 0.12, at[2]], tip, 0.08, 0.06, BLUE2, 4);
    put(L, ball(0.11, 1), PAD, tip);
  }
};
[-1, 1].forEach((sd) => {
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.85, 0.95, -0.85], { type: 'leg', phase: sd });
  limb(F, [sd * 0.85, 0.95, -0.85], [sd * 1.1, 0.2, -1.25], 0.32, 0.25, BLUE, 6);
  put(F, ball(0.26, 1), BLUE2, [sd * 1.1, 0.26, -1.25]);
  toes(F, [sd * 1.1, 0.12, -1.3], [sd, 0, 0], 3);
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 1.15, 1.0, 0.8], { type: 'leg', phase: -sd });
  put(B, blob(0.52, 0.48, 0.85, 1), BLUE, [sd * 1.3, 0.75, 0.7], [0.2, sd * 0.3, 0]);
  onSurf(B, flat(0.18, 0.05, 0.16, 1), INK, [sd * 1.3, 0.75, 0.7], [0.52, 0.48, 0.85], [sd * 0.6, 0.8, 0.1], -0.02);
  put(B, blob(0.3, 0.13, 0.75, 1), BLUE2, [sd * 1.5, 0.14, 0.1]);
  toes(B, [sd * 1.5, 0.12, -0.45], [sd, 0, 0], 4);
});
// ---- ITS OWN TRICKS
act('Mega Leap', 1.6, [
  { p: 'body', k: 'lift', a: -0.2, c: 'bump', t0: 0, t1: 0.35 },
  { p: 'body', k: 'lift', a: 2.6, c: 'bump', t0: 0.3, t1: 1.5 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0.3, t1: 1.5 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.3, t1: 1.2 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.3, t1: 1.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.3, t1: 1.2 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.3, t1: 1.2 },
]);
act('Croak Puff', 1.8, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'body', k: 'lift', a: 0.12, c: 'wave', f: 4, t0: 0.2, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.08, c: 'wave', f: 4, t0: 0.2, t1: 1.6 },
]);
act('Lily Spin', 1.5, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.4 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 1.4 },
]);
act('Toxic Wiggle', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.18, c: 'wave', f: 3, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: -0.2, c: 'wave', f: 3, t0: 0, t1: 1.6 },
  { p: 'LegFN', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 3, t0: 0, t1: 1.6 },
  { p: 'LegFP', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 3, t0: 0, t1: 1.6 },
]);
// ==== MODEL END
