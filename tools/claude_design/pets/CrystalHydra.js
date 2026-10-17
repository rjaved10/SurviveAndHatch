// META {"name":"Crystal Hydra","rarity":"Secret","egg":"Crystal","anim":"Dragon","accent":"#7af2ff","bg":"#120f2a","cam":[0,5.4,25],"look":[0,4.4,0]}
// ==== MODEL START
// CRYSTAL HYDRA (SECRET): a chunky three-headed crystal dragon, sapphire blue fading to rose pink. The middle head
// wears a huge glowing diamond crown, the side heads have glowing crystal crests; every neck carries a row of
// glowing crystal spines. Fans of crystal-blade wings, a glowing heart gem in its chest, glowing crystal claws,
// a curling tail ending in a crystal cluster, and a ring of crystal shards orbiting its body.
const BLU = S(0x4f7ff0), BLU2 = S(0x3a62d0), BLU3 = S(0x6f9cff), PNK = S(0xf26ad0), PNK2 = S(0xd94fb8), PNK3 = S(0xff8fe0);
const BELLY = S(0xff9fe0), BELLY2 = S(0xf27fd0), HORN = S(0x2a3f9a), WHITE = P(0xfffaff), MOUTH = P(0x2a1040);
const GC = G(0x7af2ff), GP = G(0xff6ae0), GW = G(0xffffff), GV = G(0xa07bff);
// (local helpers: a point ON an ellipsoid surface in direction d + its outward normal; a thing lying on it)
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
// a hexagonal crystal: prism + pointed tip, from base p along dir
const crystal = (parent, p, dir, len, rad, mat, tipMat) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const end = [p[0] + d.x * len * 0.7, p[1] + d.y * len * 0.7, p[2] + d.z * len * 0.7];
  limb(parent, p, end, rad, rad, mat, 6);
  spike(parent, end, dir, len * 0.3, rad, tipMat || mat, 6);
  return end;
};
// a diamond-shaped scale lying on a surface
const scale = (parent, C, R, d, s, mat) => {
  const g = new T.OctahedronGeometry(1, 0); g.scale(s * 0.8, s * 0.22, s);
  return onSurf(parent, g, mat, C, R, d, -0.02);
};
// ---- BODY: chunky crouched dragon body, blue back, pink chest + belly with chevron scales
const BC = [0, 2.85, 0.6], BR = [1.85, 1.6, 2.15];
put(root, blob(BR[0], BR[1], BR[2], 2), BLU, BC);
const CH = [0, 3.35, -0.85], CHR = [1.6, 1.65, 1.25];
put(root, blob(CHR[0], CHR[1], CHR[2], 2), BLU, CH);
onSurf(root, blob(1.25, 0.5, 1.9, 2), BELLY, BC, BR, [0, -1, -0.25], -0.4);
put(root, blob(1.1, 1.35, 0.55, 2), BELLY, [0, 3.15, -1.75]);
for (let k = 0; k < 5; k++) { // chest chevrons
  const y = 4.05 - k * 0.42, w = 0.8 - Math.abs(k - 1.5) * 0.08;
  [-1, 1].forEach((sd) => limb(root, [0, y - 0.18, -2.22 + k * 0.03], [sd * w, y, -2.0 + k * 0.03 + w * 0.15], 0.07, 0.07, BELLY2, 4));
}
// THE HEART GEM glowing in its chest
const hg = new T.OctahedronGeometry(0.45, 0); hg.scale(1, 1.3, 0.6);
put(root, hg, GP, [0, 3.35, -2.3]);
const hgr = new T.TorusGeometry(0.55, 0.08, 4, 6); put(root, hgr, GC, [0, 3.35, -2.24]);
// crystal scales over the back + glowing crystal spines down the spine
sphereDirs(60).forEach((d, i) => {
  if (d[1] < 0.15) return;
  scale(root, BC, BR, d, 0.32, [BLU2, BLU3, PNK2][i % 3]);
});
curvePts([[0, 4.5, -0.5], [0, 4.45, 0.4], [0, 4.2, 1.4], [0, 3.6, 2.4]], 6).forEach((p, i) => {
  crystal(root, [p[0], p[1] - 0.15, p[2]], [0, 1, 0.35], 0.95 - i * 0.07, 0.17, i % 2 ? PNK : BLU3, i % 2 ? GP : GC);
  [-1, 1].forEach((sd) => crystal(root, [sd * 0.38, p[1] - 0.3, p[2] + 0.1], [sd * 0.6, 1, 0.3], 0.5, 0.1, BLU3, GC));
});
// ---- A HEAD (one per neck): skull, snout, pale jaw, big eyes, fangs, crystal horns; style 'crown' or 'crest'
const makeHead = (J, H, f, s, SK, SK2, style) => {
  const F = V(f[0], 0, f[2]).normalize(), R = V(-F.z, 0, F.x), U = V(0, 1, 0);
  const hp = (a, b, c) => [H[0] + R.x * a + F.x * c, H[1] + b, H[2] + R.z * a + F.z * c];
  const dir = (a, b, c) => [R.x * a + F.x * c, b, R.z * a + F.z * c];
  const ry = Math.atan2(F.x, F.z);
  put(J, blob(1.0 * s, 0.92 * s, 1.0 * s, 2), SK, H);
  put(J, blob(0.74 * s, 0.52 * s, 0.85 * s, 2), SK, hp(0, -0.25 * s, 0.85 * s), [0, ry, 0]);
  put(J, blob(0.62 * s, 0.24 * s, 0.75 * s, 1), BELLY, hp(0, -0.58 * s, 0.78 * s), [0, ry, 0]);
  [-1, 1].forEach((sd) => {
    const n = dir(sd * 0.55, 0.12, 1);
    eye(J, hp(sd * 0.47 * s, 0.14 * s, 0.72 * s), n, 0.4 * s, 0x1a1050);
    put(J, blob(0.08 * s, 0.05 * s, 0.05 * s, 1), MOUTH, hp(sd * 0.22 * s, -0.02 * s, 1.66 * s));
    spike(J, hp(sd * 0.3 * s, -0.42 * s, 1.42 * s), [0, -1, 0], 0.22 * s, 0.07 * s, WHITE, 4);
    const ck = put(J, flat(0.18 * s, 0.04, 0.12 * s, 1), P(0xff9fd0), hp(sd * 0.72 * s, -0.25 * s, 0.6 * s));
    ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(...dir(sd * 0.8, 0, 0.6)).normalize());
    // horns: dark crystal, swept back
    crystal(J, hp(sd * 0.48 * s, 0.6 * s, -0.15 * s), dir(sd * 0.35, 1, -0.75), 1.25 * s, 0.13 * s, HORN, GC);
    // crest frills: crystals fanning back from the cheeks
    [[0.25, -0.4, 0.7], [0.0, -0.6, 0.55], [-0.25, -0.7, 0.45]].forEach(([b, c, l], k) => {
      crystal(J, hp(sd * 0.82 * s, (0.05 + b) * s, -0.15 * s), dir(sd * 0.9, b * 1.6, c), l * s * 1.2, 0.09 * s, k % 2 ? SK2 : PNK3, k === 0 ? GP : GC);
    });
  });
  const sm = new T.TorusGeometry(0.42 * s, 0.035 * s, 4, 10, Math.PI); sm.rotateZ(Math.PI); sm.scale(1, 0.45, 1);
  put(J, sm, MOUTH, hp(0, -0.36 * s, 1.5 * s), [0, ry, 0]);
  if (style === 'crown') { // a huge glowing diamond crown with side gems
    const c0 = hp(0, 0.82 * s, 0.1 * s);
    crystal(J, c0, dir(0, 1, 0.12), 1.7 * s, 0.24 * s, GC, GW);
    const dg = new T.OctahedronGeometry(0.42 * s, 0); dg.scale(1, 1.5, 0.7); dg.rotateY(ry);
    put(J, dg, GP, hp(0, 0.6 * s, 0.75 * s));
    [-1, 1].forEach((sd) => crystal(J, hp(sd * 0.32 * s, 0.75 * s, 0.05 * s), dir(sd * 0.5, 1, 0.05), 1.0 * s, 0.15 * s, BLU3, GC));
  } else { // a glowing crystal crest down the middle of the skull
    [[0.25, 1.0], [-0.15, 1.2], [-0.55, 0.95]].forEach(([c, l], k) => crystal(J, hp(0, 0.75 * s, c * s), dir(0, 1, -0.35), l * s, 0.15 * s, k === 1 ? GP : PNK3, GW));
  }
};
// ---- THREE NECKS + HEADS (Head1 = middle, Head2 = left/-X, Head3 = right/+X): each head + upper neck is a joint
const neck = (pts, mid, name, f, s, SK, SK2, style, motion) => {
  const P0 = curvePts(pts, 8);
  const lower = P0.slice(0, mid + 1), upper = P0.slice(mid);
  chain(root, lower, 0.72, 0.6, SK, 8);
  const J = joint(name, P0[mid], motion);
  put(J, ball(0.6, 1), SK, P0[mid]);
  chain(J, upper, 0.6, 0.5, SK, 8);
  // pale throat stripe + glowing crystal spines on the back of the neck
  P0.forEach((p, i) => {
    if (i === 0 || i >= P0.length - 1) return;
    const par = i < mid ? root : J;
    const nx = P0[i + 1], tg = V(nx[0] - p[0], nx[1] - p[1], nx[2] - p[2]).normalize();
    const back = V(-f[0], 0, -f[2]).normalize(), up = back.clone().sub(tg.clone().multiplyScalar(back.dot(tg))).normalize();
    put(par, blob(0.42, 0.28, 0.3, 1), BELLY, [p[0] - up.x * 0.42, p[1] - up.y * 0.42, p[2] - up.z * 0.42]);
    if (i % 2 === 1) crystal(par, [p[0] + up.x * 0.4, p[1] + up.y * 0.4, p[2] + up.z * 0.4], [up.x + tg.x * 0.4, up.y + 0.4, up.z + tg.z * 0.4], 0.75, 0.13, i % 4 === 1 ? PNK : BLU3, i % 4 === 1 ? GP : GC);
  });
  const last = P0[P0.length - 1];
  makeHead(J, [last[0] + f[0] * 0.35 * s, last[1] + 0.35 * s, last[2] + f[2] * 0.35 * s], f, s, SK, SK2, style);
};
neck([[0, 4.0, -1.45], [0, 5.0, -2.0], [0, 6.0, -2.15], [0, 6.75, -2.05]], 4, 'Head1', [0, 0, -1], 1.12, BLU, BLU2, 'crown', { type: 'move', axis: [1, 0, 0], amp: 0.08, speed: 1.3 });
[-1, 1].forEach((sd) => {
  neck([[sd * 0.9, 3.8, -1.1], [sd * 1.75, 4.55, -1.45], [sd * 2.45, 5.25, -1.55], [sd * 2.85, 5.75, -1.5]], 4, sd < 0 ? 'Head2' : 'Head3', [sd * 0.4, 0, -1], 0.98, PNK, PNK2, 'crest', { type: 'move', axis: [0, 0, 1], amp: 0.1, speed: 1.6, phase: sd * 1.3 });
});
// ---- CRYSTAL-BLADE WINGS (flap): a fan of long crystal blades with glowing tips, joined by a glowing arm
[-1, 1].forEach((sd) => {
  const sh = [sd * 1.25, 4.05, 0.25];
  const w = joint(sd < 0 ? 'WingN' : 'WingP', sh, { type: 'wing', sd });
  const arm = [sd * 2.1, 4.95, 0.65];
  limb(w, sh, arm, 0.3, 0.24, BLU2, 7);
  put(w, ball(0.3, 1), BLU3, arm);
  [[0.45, 1, 0.45, 3.9], [0.85, 0.9, 0.55, 4.4], [1, 0.55, 0.65, 4.1], [1, 0.2, 0.75, 3.4], [0.85, -0.12, 0.85, 2.6]].forEach(([x, y, z, len], k) => {
    const e = crystal(w, arm, [sd * x, y, z], len, 0.24 - k * 0.02, k % 2 ? PNK : BLU3, k % 2 ? GP : GC);
    // a thin glowing vein running along each blade
    limb(w, arm, e, 0.05, 0.03, GV, 3);
  });
});
// ---- LEGS: chunky, scaly, glowing crystal claws
[[-0.75, 'F'], [1.75, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 1.4;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 2.2, z], { type: 'leg', phase: sd });
    put(L, blob(fb === 'B' ? 0.78 : 0.62, fb === 'B' ? 0.95 : 0.8, fb === 'B' ? 0.95 : 0.7, 1), fb === 'B' ? BLU : BLU2, [x * 1.05, 1.95, z]);
    limb(L, [x * 1.08, 1.6, z], [x * 1.12, 0.45, z - 0.1], 0.52, 0.45, BLU2, 8);
    put(L, blob(0.58, 0.32, 0.72, 1), PNK2, [x * 1.12, 0.32, z - 0.25]);
    [-1, 0, 1].forEach((t) => crystal(L, [x * 1.12 + t * 0.28, 0.25, z - 0.82], [t * 0.25, -0.3, -1], 0.42, 0.09, PNK3, GP));
    crystal(L, [x * 1.18, 1.95, z + 0.1], [sd * 1, 0.6, 0.2], 0.6, 0.11, BLU3, GC); // elbow/knee spur
  });
});
// ---- TAIL (sways): thick, curling up, crystal spines, a crystal cluster at the tip
const tail = joint('Tail', [0, 2.8, 2.6], { type: 'move', axis: [0, 1, 0], amp: 0.28, speed: 1.8 });
const tp = curvePts([[0, 2.8, 2.55], [0, 2.0, 3.8], [0, 1.75, 5.0], [0, 2.35, 5.9], [0, 3.35, 6.1]], 10);
chain(tail, tp, 0.85, 0.3, BLU, 8);
tp.forEach((p, i) => {
  if (i === 0 || i >= tp.length - 1) return;
  const r = 0.85 - (0.55 * i) / tp.length;
  put(tail, blob(r * 0.8, r * 0.45, r * 0.9, 1), BELLY, [p[0], p[1] - r * 0.6, p[2]]);
  if (i % 2 === 1) crystal(tail, [p[0], p[1] + r * 0.7, p[2]], [0, 1, 0.3], 0.8 - i * 0.04, 0.14, i % 4 === 1 ? PNK : BLU3, i % 4 === 1 ? GP : GC);
});
const tt = tp[tp.length - 1];
[[0, 1, -0.1, 1.1, GC], [0.6, 0.8, 0.2, 0.8, GP], [-0.6, 0.8, 0.2, 0.8, GP], [0, 0.6, 0.8, 0.75, GC], [0.4, 0.3, -0.6, 0.6, GW], [-0.4, 0.3, -0.6, 0.6, GW]].forEach(([x, y, z, l, g], k) => {
  crystal(tail, tt, [x, y, z], l, 0.16, k % 2 ? PNK : BLU3, g);
});
put(tail, ball(0.36, 1), BLU2, tt);
// ---- ORBITING SHARDS (spin) circling its body
const orbit = joint('Orbit', [0, 3.6, 0.6], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1, spin: 0.8 });
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + 0.5;
  const sh = new T.OctahedronGeometry(0.42, 0); sh.scale(0.6, 1.6, 0.6);
  put(orbit, sh, k % 2 ? [GC, GP, GW][k % 3] : [BLU3, PNK3][(k / 2) % 2], [Math.cos(a) * 3.3, 3.6 + Math.sin(a * 3) * 0.25, 0.6 + Math.sin(a) * 3.3]);
}
// ---- ITS OWN TRICKS
act('Triple Snap', 1.8, [
  { p: 'Head2', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'Head1', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0.4, t1: 0.9 },
  { p: 'Head3', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0.8, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.15, c: 'wave', f: 1.1, t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 2, t0: 0, t1: 1.8 },
]);
act('Hydra Roar', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head1', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Head2', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Head3', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Head1', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 9, t0: 0.5, t1: 2.0 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'hold', t0: 0, t1: 2.4 },
]);
act('Crystal Storm', 2.2, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 2.2 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'wave', f: 3, t0: 0, t1: 2.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'wave', f: 3, t0: 0, t1: 2.2 },
]);
act('Head Bob Trio', 2.0, [
  { p: 'Head1', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'wave', f: 2, t0: 0, t1: 2.0 },
  { p: 'Head2', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'wave', f: 2, t0: 0.15, t1: 2.0 },
  { p: 'Head3', k: 'rot', ax: [0, 0, 1], a: -0.3, c: 'wave', f: 2, t0: 0.3, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.4, c: 'wave', f: 2, t0: 0, t1: 2.0 },
]);
// ==== MODEL END
