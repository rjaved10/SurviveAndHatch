// META {"name":"Cake Golem","rarity":"Secret","egg":"Candy","anim":"Titan","accent":"#ffb03b","bg":"#26140f","cam":[0,5.6,24],"look":[0,4.6,0]}
// ==== MODEL START
// CAKE GOLEM (SECRET): a towering two-legged birthday-cake titan. Its body is a three-layer chocolate cake with
// glowing strawberry-jam seams and a glowing jam heart, its head a frosted vanilla tier dripping pink glaze with
// a crown of five lit candles, fierce glowing ember eyes, a sugar-cube grin, chocolate-glazed cake-slice shoulder
// pads with cherries + candles, huge chocolate fists, and a spinning ring of glowing gumdrops floating overhead.
const CHOC = S(0x7a3f22), CHOC2 = S(0x5c2c16), CHOC3 = S(0x9a5530), CREAM = S(0xffe3bf), CREAM2 = S(0xf2cc9c);
const VAN = S(0xf0c48e), VAN2 = S(0xdba870), GLAZE = S(0xff86bf), GLAZE2 = S(0xf0619f), BERRY = S(0xe8344e);
const CAND = S(0xff7aa8), WHITE = S(0xfff3e6), SUGAR = P(0xfffaf2), MOUTH = P(0x2a0e08);
const JAM = G(0xff3d6e), FLAME = G(0xffb03b), FLAME2 = G(0xfff27a), EMBER = G(0xff7a1a);
const GUM = [G(0xff5ad1), G(0x6af2ff), G(0xfff15a), G(0x8dff6a), G(0xb07bff), G(0xff8a3d)];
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
// turn a mesh so its local +Z faces outward along n (horizontal) and its Y stays up
const faceOut = (m, n) => {
  const Z = V(n[0], 0, n[2]).normalize(), Y = V(0, 1, 0);
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(Y, Z), Y, Z));
  return m;
};
// a lit candle: striped stick, wick, a glowing two-tone flame
const candle = (parent, p, h, r) => {
  const n = 4;
  for (let i = 0; i < n; i++) limb(parent, [p[0], p[1] + (h * i) / n, p[2]], [p[0], p[1] + (h * (i + 1)) / n, p[2]], r, r, i % 2 ? WHITE : CAND, 6);
  limb(parent, [p[0], p[1] + h, p[2]], [p[0], p[1] + h + 0.12, p[2]], 0.03, 0.03, CHOC2, 3);
  put(parent, blob(r * 1.15, r * 1.5, r * 1.15, 1), FLAME, [p[0], p[1] + h + 0.3, p[2]]);
  spike(parent, [p[0], p[1] + h + 0.42, p[2]], [0, 1, 0], r * 2.4, r * 0.9, FLAME2, 5);
};
// ---- THE CAKE BODY: hip skirt, two chocolate sponge layers, cream fillings with glowing jam seams, a top tier
const ring = (rad, tube, y, mat) => { const g = new T.TorusGeometry(rad, tube, 4, 28); g.rotateX(Math.PI / 2); g.scale(1, 1, 0.86); put(root, g, mat, [0, y, 0.1]); };
const tier = (r1, r2, y0, y1, mat) => { const g = new T.CylinderGeometry(r2, r1, y1 - y0, 18); g.scale(1, 1, 0.86); put(root, g, mat, [0, (y0 + y1) / 2, 0.1]); };
tier(1.55, 1.85, 2.25, 2.95, CHOC2);
tier(1.95, 2.05, 2.9, 3.85, CHOC);
tier(2.1, 2.1, 3.85, 4.12, CREAM);
ring(2.1, 0.07, 3.98, JAM);
tier(2.05, 2.0, 4.12, 5.05, CHOC3);
tier(2.12, 2.12, 5.05, 5.3, CREAM);
ring(2.12, 0.07, 5.17, JAM);
// sponge crumb texture: little dark crumbs on the layers
for (let k = 0; k < 36; k++) {
  const a = k * 2.399, y = 3.0 + ((k * 5) % 9) * 0.21;
  if (y > 3.78 && y < 4.2) continue;
  const r = 2.03 - (y > 4.1 ? 0.02 : 0);
  put(root, ball(0.07, 0), k % 2 ? CHOC2 : CHOC3, [Math.cos(a) * r, y, 0.1 + Math.sin(a) * r * 0.86]);
}
// cream filling oozing out + jam drips down the layers
for (let k = 0; k < 14; k++) {
  const a = (k / 14) * Math.PI * 2;
  const c = Math.cos(a), s = Math.sin(a);
  put(root, blob(0.3, 0.22, 0.2, 1), CREAM2, [c * 2.12, 3.93, 0.1 + s * 2.12 * 0.86]).lookAt(V(c * 9, 3.93, s * 9));
  if (k % 2 === 0) {
    const m = put(root, blob(0.13, 0.36, 0.08, 1), JAM, [c * 2.08, 4.88, 0.1 + s * 2.08 * 0.86]);
    m.lookAt(V(c * 9, 4.88, 0.1 + s * 9));
  }
}
// top frosting rim of the body with strawberries
for (let k = 0; k < 12; k++) {
  const a = (k / 12) * Math.PI * 2 + 0.13;
  const c = Math.cos(a), s = Math.sin(a);
  if (s < -0.8) continue; // (keep the grin clear)
  put(root, blob(0.36, 0.3, 0.36, 1), CREAM, [c * 1.9, 5.42, 0.1 + s * 1.9 * 0.86]);
  if (k % 3 === 1) { put(root, blob(0.24, 0.3, 0.24, 1), BERRY, [c * 1.95, 5.72, 0.1 + s * 1.95 * 0.86]); put(root, cone(0.14, 0.12, 5), S(0x4fa83a), [c * 1.95, 6.02, 0.1 + s * 1.95 * 0.86]); }
}
// skirt drips (chocolate)
for (let k = 0; k < 12; k++) {
  const a = (k / 12) * Math.PI * 2;
  const m = put(root, blob(0.2, 0.3 + (k % 3) * 0.08, 0.1, 1), CHOC3, [Math.cos(a) * 1.72, 2.55, 0.1 + Math.sin(a) * 1.72 * 0.86]);
  m.lookAt(V(Math.cos(a) * 9, 2.55, Math.sin(a) * 9));
}
// THE JAM HEART glowing in its chest, framed in chocolate
const HZ = 0.1 - 2.05 * 0.86;
[-1, 1].forEach((sd) => put(root, ball(0.36, 1), JAM, [sd * 0.27, 4.5, HZ - 0.05]));
put(root, cone(0.6, 0.65, 6), JAM, [0, 4.07, HZ - 0.05], [Math.PI, 0, 0]);
const hf = new T.TorusGeometry(0.78, 0.09, 4, 14); put(root, hf, CHOC2, [0, 4.35, HZ + 0.02]);
// ---- HEAD (looks about): a frosted vanilla tier dripping pink glaze, crowned with lit candles
const head = joint('Head', [0, 5.4, 0.1], { type: 'move', axis: [0, 1, 0], amp: 0.1, speed: 0.8 });
// the head is a round cake tier (a squat cylinder): HR = radius, HY = bottom..top, ZS = front-back squash
const HR = 1.68, HY0 = 5.45, HY1 = 7.6, ZS = 0.86, HZ0 = -0.1;
const hg = new T.CylinderGeometry(HR, HR * 1.04, HY1 - HY0, 20); hg.scale(1, 1, ZS);
put(head, hg, VAN, [0, (HY0 + HY1) / 2, HZ0]);
const hb = new T.TorusGeometry(HR * 1.0, 0.16, 4, 24); hb.rotateX(Math.PI / 2); hb.scale(1, 1, ZS);
put(head, hb, VAN2, [0, HY0 + 0.1, HZ0]);
// a point on the tier's side at height y, angle a (0 = straight ahead), + its outward normal
const side = (a, y, out) => {
  const n = V(Math.sin(a) / HR, 0, -Math.cos(a) / (HR * ZS)).normalize();
  const o = out || 0;
  return { p: [Math.sin(a) * HR + n.x * o, y, HZ0 - Math.cos(a) * HR * ZS + n.z * o], n: [n.x, 0, n.z] };
};
// pink glaze lid with a rounded rim and drips down the sides
const lid = new T.CylinderGeometry(HR * 1.05, HR * 1.05, 0.3, 20); lid.scale(1, 1, ZS);
put(head, lid, GLAZE, [0, HY1 + 0.02, HZ0]);
const lr = new T.TorusGeometry(HR * 1.03, 0.2, 4, 24); lr.rotateX(Math.PI / 2); lr.scale(1, 1, ZS);
put(head, lr, GLAZE, [0, HY1 - 0.08, HZ0]);
for (let k = 0; k < 16; k++) {
  const a = (k / 16) * Math.PI * 2 + 0.2;
  const fr = Math.cos(a) > 0.55; // (short drips over the face)
  const len = fr ? 0.16 : 0.25 + ((k * 7 + 3) % 4) * 0.12;
  const sp = side(a, HY1 - 0.15 - len * 0.6, 0.06);
  faceOut(put(head, blob(0.22, len, 0.09, 1), k % 2 ? GLAZE2 : GLAZE, sp.p), sp.n);
  put(head, ball(0.15, 1), GLAZE, [sp.p[0], sp.p[1] - len * 0.85, sp.p[2]]);
}
// whipped cream swirls round the top edge
for (let k = 0; k < 12; k++) {
  const a = (k / 12) * Math.PI * 2 + 0.26;
  const p = [Math.sin(a) * HR * 0.82, HY1 + 0.2, HZ0 - Math.cos(a) * HR * 0.82 * ZS];
  put(head, blob(0.26, 0.2, 0.26, 1), CREAM, p);
  spike(head, [p[0], p[1] + 0.1, p[2]], [0, 1, 0], 0.32, 0.17, CREAM, 5);
  if (k % 4 === 2) put(head, blob(0.2, 0.25, 0.2, 1), BERRY, [p[0] * 0.8, p[1] + 0.2, HZ0 + (p[2] - HZ0) * 0.8]);
}
// the candles: tall one in the middle
[[0, 0.05, 1.35, 0.16], [0.7, 0.2, 1.0, 0.13], [-0.7, 0.2, 1.0, 0.13], [0.4, -0.55, 0.85, 0.12], [-0.4, -0.55, 0.85, 0.12], [0, 0.75, 0.9, 0.12]].forEach(([x, z, h, r]) => {
  candle(head, [x, HY1 + 0.12, HZ0 + z], h, r);
});
// FACE: heavy chocolate brow, glowing ember eyes, a sugar-cube grin
[-1, 1].forEach((sd) => {
  const e = side(sd * 0.36, 6.5, -0.08);
  const en = V(e.n[0] * 0.7, 0, e.n[2]).normalize();
  const sock = put(head, new T.TorusGeometry(0.5, 0.11, 4, 14), EMBER, e.p);
  sock.quaternion.setFromUnitVectors(V(0, 0, 1), en.clone().negate());
  eye(head, e.p, [en.x, en.y, en.z], 0.46, 0xff6a00);
  const b = curvePts([side(sd * 0.1, 6.95, 0.02).p, side(sd * 0.36, 7.1, 0.06).p, side(sd * 0.62, 6.88, 0.02).p], 4);
  chain(head, b, 0.14, 0.11, CHOC2, 5);
  const ck = put(head, flat(0.26, 0.05, 0.17, 1), P(0xff8fa8), side(sd * 0.62, 6.0, 0.0).p);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(...side(sd * 0.62, 6.0).n));
});
const MC = side(0, 5.82, 0).p;
const mouthG = new T.CylinderGeometry(0.46, 0.46, 1.5, 10, 1, false, 0, Math.PI);
mouthG.rotateZ(Math.PI / 2); mouthG.rotateX(-Math.PI / 2); mouthG.scale(1, 0.72, 0.3);
put(head, mouthG, MOUTH, [MC[0], MC[1] + 0.12, MC[2] + 0.08]);
for (let k = -2; k <= 2; k++) { // sugar-cube teeth on top, two fangs below
  const sp = side(k * 0.16, 5.9, 0.02);
  faceOut(put(head, box(0.22, 0.2, 0.12), SUGAR, sp.p), sp.n);
}
[-1, 1].forEach((sd) => spike(head, side(sd * 0.26, 5.56, 0.0).p, [0, 1, -0.25], 0.26, 0.1, SUGAR, 4));
// ---- ARMS (sway): cake-slice shoulder pads with cream, a cherry + a candle; chocolate gauntlets and fists
[-1, 1].forEach((sd) => {
  const sh = [sd * 2.15, 4.95, 0.1];
  const A = joint(sd < 0 ? 'ArmN' : 'ArmP', sh, { type: 'move', axis: [1, 0, 0], amp: 0.12, speed: 1.1, phase: sd * 1.5 });
  put(A, ball(0.75, 1), CHOC, [sd * 2.3, 4.85, 0.1]);
  // the cake-slice pauldron: a chocolate dome with a cream layer, glaze drips, cherry, candle
  put(A, blob(1.1, 0.42, 1.0, 2), CHOC3, [sd * 2.45, 5.45, 0.1]);
  put(A, blob(1.15, 0.16, 1.05, 1), CREAM, [sd * 2.45, 5.22, 0.1]);
  put(A, blob(1.02, 0.28, 0.92, 1), CHOC2, [sd * 2.45, 5.62, 0.1]);
  put(A, blob(0.34, 0.24, 0.34, 1), CREAM, [sd * 2.55, 5.95, 0.35]);
  put(A, ball(0.24, 1), JAM, [sd * 2.55, 6.22, 0.35]);
  limb(A, [sd * 2.55, 6.42, 0.35], [sd * 2.45, 6.72, 0.48], 0.03, 0.025, S(0x4fa83a), 3);
  candle(A, [sd * 2.75, 5.85, -0.35], 0.55, 0.1);
  // upper arm (cream), elbow, chocolate gauntlet with a cream drip band + glowing jam studs, big fist
  limb(A, [sd * 2.4, 4.7, 0.1], [sd * 2.75, 3.55, 0.0], 0.6, 0.55, CREAM2, 8);
  put(A, ball(0.56, 1), CHOC2, [sd * 2.75, 3.5, 0.0]);
  limb(A, [sd * 2.78, 3.45, 0.0], [sd * 2.92, 2.3, -0.12], 0.68, 0.78, CHOC, 8);
  const band = new T.TorusGeometry(0.76, 0.12, 4, 14); band.rotateX(Math.PI / 2);
  put(A, band, CREAM, [sd * 2.88, 2.55, -0.1]);
  [0, 1, 2].forEach((k) => put(A, ball(0.1, 1), JAM, [sd * (2.86 + 0.66 * Math.cos(k - 1)), 3.1 - k * 0.04, -0.06 + 0.66 * Math.sin(k - 1) * -1]));
  put(A, blob(0.88, 0.78, 0.9, 2), CHOC2, [sd * 2.95, 1.85, -0.18]);
  [-1, 0, 1].forEach((t) => spike(A, [sd * 2.95 + t * 0.32, 1.45, -0.75], [t * 0.15, -0.6, -1], 0.42, 0.16, CHOC3, 5));
  spike(A, [sd * 2.6, 1.9, -0.75], [-sd * 0.6, -0.2, -1], 0.36, 0.15, CHOC3, 5); // thumb
});
// ---- LEGS (stomp): chocolate thighs, cream knee caps, big cake feet with sugar toes
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegN' : 'LegP', [sd * 1.0, 2.55, 0.15], { type: 'leg', phase: sd });
  put(L, blob(0.85, 0.85, 0.85, 1), CHOC, [sd * 1.05, 2.15, 0.15]);
  limb(L, [sd * 1.08, 1.8, 0.15], [sd * 1.15, 0.6, 0.1], 0.74, 0.68, CHOC3, 8);
  put(L, blob(0.42, 0.4, 0.3, 1), CREAM, [sd * 1.1, 1.55, -0.55]);
  put(L, ball(0.12, 1), JAM, [sd * 1.1, 1.6, -0.86]);
  put(L, blob(0.95, 0.5, 1.2, 1), CHOC2, [sd * 1.17, 0.45, -0.1]);
  [-1, 0, 1].forEach((t) => put(L, blob(0.24, 0.2, 0.22, 1), CREAM, [sd * 1.17 + t * 0.4, 0.2, -1.18]));
});
// ---- GUMDROP HALO (spins) floating over the candles
const halo = joint('Halo', [0, 9.75, -0.1], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1, spin: 1.2 });
const hr = new T.TorusGeometry(1.45, 0.07, 4, 28); hr.rotateX(Math.PI / 2);
put(halo, hr, S(0xffcf4a), [0, 9.75, -0.1]); // (studded gold ring; the gumdrops glow)
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2;
  const p = [Math.cos(a) * 1.45, 9.75, -0.1 + Math.sin(a) * 1.45];
  put(halo, blob(0.24, 0.2, 0.24, 1), GUM[k], p);
  put(halo, cone(0.2, 0.22, 6), GUM[k], [p[0], p[1] + 0.2, p[2]]);
}
// ---- ITS OWN TRICKS
act('Ground Slam', 2.2, [
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 2.4, c: 'bump', t0: 0, t1: 1.3 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 2.4, c: 'bump', t0: 0, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'bump', t0: 0, t1: 0.8 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'bump', t0: 0.75, t1: 1.6 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0.1, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 10, t0: 1.1, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0.9, t1: 1.6 },
]);
act('Candle Roar', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.22, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 8, t0: 0.4, t1: 1.9 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: -0.9, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: 0.9, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Halo', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 2.2 },
]);
act('Cake Stomp', 2.0, [
  { p: 'LegN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'LegP', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'bump', t0: 0.9, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.1, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: -0.1, c: 'bump', t0: 0.9, t1: 1.6 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'wave', f: 1, t0: 0, t1: 2.0 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'wave', f: 1, t0: 0, t1: 2.0 },
]);
act('Party Spin', 2.0, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.8 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 2.0 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: -1.2, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: 1.2, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.0 },
]);
// ==== MODEL END
