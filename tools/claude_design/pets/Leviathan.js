// META {"name":"Leviathan","rarity":"Eternal","egg":"Abyss","anim":"Dragon","accent":"#2affb0","bg":"#040a16","cam":[0,5.4,27],"look":[0,4.4,0.6]}
// ==== MODEL START
// LEVIATHAN (ETERNAL): the drowned god of the deep. A colossal sea serpent swimming up out of its own spinning
// MAELSTROM: a long abyss-navy body arching through the water in great humps, bound by three ancient gold rune
// rings, crusted with barnacles and lit by rows of sea-green photophores. A webbed dorsal sail runs its whole
// length. Its huge armoured head rears high and glares down with FOUR glowing deep-sea orb eyes under a crown of
// webbed spine-frills and back-swept horns; its jaws hang open on rows of needle teeth around a glowing throat,
// and a golden ANGLER LURE dangles over its snout. Two great webbed pectoral fins spread like wings and the tail
// ends in a crescent fluke.
const HIDE = S(0x13243f), HIDE2 = S(0x0b1628), HIDE3 = S(0x1d3a5c), BELLY = S(0x2f5a63), MEM = S(0x16405a), MEM2 = S(0x0f2e44);
const BONE = S(0x8f8a76), BONE2 = S(0x6b6656), GOLD = S(0xb08a2e), TOOTH = S(0xe6e2d2), DARK = P(0x03060a);
const GS = G(0x2affb0), GS2 = G(0xc6fff0), GL = G(0xffd36b);
// ---- local helpers
const frame = (parent, at, rot) => {
  const g = new T.Group();
  const q = loc(parent, at);
  g.position.set(q[0], q[1], q[2]);
  if (rot) g.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
  parent.add(g);
  return g;
};
const tri = (parent, a, b, c, mat, th) => { // a thin double-sided triangle (fin membrane)
  const t = th || 0.05;
  const nrm = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(V(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize().multiplyScalar(t);
  const A = V(...loc(parent, a)), B = V(...loc(parent, b)), C2 = V(...loc(parent, c));
  const P = [];
  const f = (p, q, r, o) => P.push(p.x + o.x, p.y + o.y, p.z + o.z, q.x + o.x, q.y + o.y, q.z + o.z, r.x + o.x, r.y + o.y, r.z + o.z);
  f(A, B, C2, nrm); f(A, C2, B, nrm.clone().negate());
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.computeVertexNormals();
  const m = new T.Mesh(g, mat);
  parent.add(m);
  return m;
};
const add = (a, b, k) => [a[0] + b[0] * (k ?? 1), a[1] + b[1] * (k ?? 1), a[2] + b[2] * (k ?? 1)];
// side + up vectors across a path at point i (for things placed round the body)
const frameAt = (pts, i) => {
  const a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, pts.length - 1)];
  const t = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
  const side = new T.Vector3().crossVectors(t, V(0, 1, 0)).normalize();
  const up = new T.Vector3().crossVectors(side, t).normalize();
  return { t, side: [side.x, side.y, side.z], up: [up.x, up.y, up.z] };
};
// a torus ring hugging the body at point i
const bodyRing = (parent, pts, i, r, th, mat) => {
  const { t } = frameAt(pts, i);
  const m = put(parent, new T.TorusGeometry(r, th, 4, 14), mat, pts[i]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), t);
  return m;
};

// ================= THE BODY: great humps through the water =================
const BP = curvePts([[0, 7.7, -2.65], [0, 6.1, -1.95], [0.2, 4.1, -1.15], [0.5, 2.35, 0.0], [0.6, 2.45, 1.35], [0.4, 4.2, 2.3],
  [0, 5.25, 3.35], [-0.4, 4.2, 4.45], [-0.7, 2.45, 5.25], [-0.8, 2.35, 6.4], [-0.6, 3.3, 7.2]], 32);
const RB = (i) => 1.2 - 0.72 * (i / (BP.length - 1)); // body radius along the path
for (let i = 0; i < BP.length - 1; i++) {
  limb(root, BP[i], BP[i + 1], RB(i), RB(i + 1), HIDE, 8);
  if (i > 0) put(root, blob(RB(i), RB(i), RB(i), 1), i % 2 ? HIDE : HIDE3, BP[i]);
}
// pale belly scales underneath, armour scutes on top, photophores down both flanks, barnacles
for (let i = 1; i < BP.length - 1; i++) {
  const { side, up } = frameAt(BP, i), r = RB(i);
  put(root, blob(r * 0.78, r * 0.4, r * 0.75, 1), BELLY, add(BP[i], up, -r * 0.62));
  if (i % 2 === 0) {
    const sc = put(root, box(r * 1.1, 0.22, r * 0.9), HIDE2, add(BP[i], up, r * 0.92));
    sc.quaternion.setFromUnitVectors(V(0, 1, 0), V(...up));
  }
  [-1, 1].forEach((sd) => {
    if (i % 2 === 1) put(root, ball(0.11, 0), GS, add(add(BP[i], side, sd * r * 0.92), up, -r * 0.25));
    if (i % 3 === 0) put(root, ball(0.08, 0), GS2, add(add(BP[i], side, sd * r * 0.75), up, -r * 0.6));
  });
}
[[5, 1], [6, -1], [16, 1], [17, -1], [24, 1]].forEach(([i, sd]) => { // barnacle crusts
  const { side, up } = frameAt(BP, i), r = RB(i);
  for (let k = 0; k < 4; k++) {
    const p = add(add(BP[i], side, sd * r * (0.55 + k * 0.08)), up, r * (0.7 - k * 0.12));
    put(root, new T.CylinderGeometry(0.06, 0.16, 0.22, 5), k % 2 ? BONE : BONE2, add(p, [k * 0.12 - 0.15, 0, k % 2 ? 0.15 : -0.1]));
  }
});
// three ancient GOLD RUNE RINGS binding the body
[4, 14, 24].forEach((i) => {
  const r = RB(i) + 0.06;
  bodyRing(root, BP, i, r, 0.13, GOLD);
  bodyRing(root, BP, i, r + 0.08, 0.05, GS);
});
// THE DORSAL SAIL: spines along the back, webbed membranes between, glowing tips + veins
const SP = [];
for (let i = 2; i < BP.length - 1; i += 2) {
  const { up } = frameAt(BP, i), r = RB(i);
  const len = 1.7 - 0.8 * (i / BP.length) + (i % 4 ? 0 : 0.3);
  const base = add(BP[i], up, r * 0.8), tip = add(add(base, up, len), [0, 0, 0.35]);
  SP.push([base, tip]);
  limb(root, base, tip, 0.1, 0.04, BONE2, 4);
  spike(root, tip, [up[0], up[1], up[2] + 0.4], 0.28, 0.06, GS, 4);
}
for (let k = 0; k < SP.length - 1; k++) {
  tri(root, SP[k][0], SP[k][1], SP[k + 1][0], k % 2 ? MEM : MEM2);
  tri(root, SP[k][1], SP[k + 1][1], SP[k + 1][0], k % 2 ? MEM2 : MEM);
  limb(root, add(SP[k][0], [0, 0.35, 0.06]), add(SP[k + 1][1], [0, -0.2, 0.06]), 0.04, 0.04, GS, 3);
}

// ================= TAIL: the last stretch + a crescent fluke =================
const TJ = BP[BP.length - 1];
const tail = joint('Tail', TJ, { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 1.4 });
const TP = curvePts([TJ, [-0.2, 4.3, 7.85], [0.35, 5.0, 8.35], [0.9, 5.4, 8.6]], 8);
chain(tail, TP, 0.48, 0.18, HIDE, 7);
for (let i = 1; i < TP.length; i += 2) [-1, 1].forEach((sd) => put(tail, ball(0.08, 0), GS, add(TP[i], [sd * 0.3, -0.12, 0])));
const TT = TP[TP.length - 1];
const fl = frame(tail, TT, [0, 0.55, 0]);
[-1, 1].forEach((sd) => { // the fluke: two swept lobes
  const a = [0, 0, 0], b = [sd * 1.7, 1.15, 0.9], c = [sd * 1.25, 0.05, 1.3], d = [sd * 0.4, -0.2, 0.55];
  tri(fl, a, b, c, MEM); tri(fl, a, c, d, MEM2);
  limb(fl, a, b, 0.12, 0.04, BONE2, 4); limb(fl, b, c, 0.05, 0.05, GS, 3);
});
put(tail, blob(0.28, 0.28, 0.35, 0), HIDE3, TT);

// ================= THE HEAD: rearing high, glaring down, jaws open =================
const HC = [0, 8.75, -3.65];
const head = joint('Head', [0, 7.85, -2.7], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 0.7 });
put(head, blob(1.1, 1.05, 1.1, 1), HIDE, [0, 8.05, -2.85]); // neck top
const hd = frame(head, HC, [0.22, 0, 0]); // tipped forward: it looks down at you
hd.scale.setScalar(1.25);
const wedge = (sx, sy, sz, fx, fy) => {
  const g = box(sx, sy, sz), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) if (a.getZ(i) < 0) { a.setX(i, a.getX(i) * fx); a.setY(i, a.getY(i) * fy); }
  g.computeVertexNormals();
  return g;
};
put(hd, blob(1.1, 0.9, 1.25, 1), HIDE, [0, 0.1, 0.25]); // skull
put(hd, wedge(1.5, 0.62, 2.3, 0.6, 0.7), HIDE3, [0, 0.12, -1.35], [0.06, 0, 0]); // long upper snout
put(hd, wedge(1.05, 0.25, 1.9, 0.55, 1), HIDE2, [0, 0.48, -1.3], [0.08, 0, 0]); // armoured snout ridge
put(hd, wedge(1.3, 0.35, 1.0, 0.7, 1), HIDE2, [0, 0.75, -0.25], [-0.15, 0, 0]); // brow plate
[-1, 1].forEach((sd) => put(hd, box(0.08, 0.05, 0.3), DARK, [sd * 0.2, 0.45, -2.42], [0, sd * 0.3, 0])); // nostrils
// the jaw: hanging open, a glowing throat, rows of needle teeth
const JH = [0, -0.25, -0.1], JA = -0.6;
const jdir = [0, Math.sin(JA), -Math.cos(JA)], jup = [0, Math.cos(JA), Math.sin(JA)];
const jp = (d, x, u) => [x, JH[1] + jdir[1] * d + jup[1] * (u || 0), JH[2] + jdir[2] * d + jup[2] * (u || 0)];
put(hd, box(1.2, 0.34, 2.3), HIDE3, jp(1.15, 0, -0.08), [JA, 0, 0]);
put(hd, box(0.95, 0.08, 1.9), GS, jp(1.05, 0, 0.12), [JA, 0, 0]);
put(hd, box(1.0, 0.1, 1.9), BELLY, jp(1.1, 0, -0.27), [JA, 0, 0]);
put(hd, blob(0.55, 0.42, 0.4, 1), GS, [0, -0.25, -0.35]);
put(hd, blob(0.28, 0.22, 0.22, 1), GS2, [0, -0.25, -0.55]);
put(hd, box(0.95, 0.07, 1.8), GS, [0, -0.18, -1.4], [0.06, 0, 0]);
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 7; k++) {
    const z = -0.5 - k * 0.3, big = k === 6 || k === 3;
    spike(hd, [sd * (0.6 - k * 0.035), -0.16, z], [sd * 0.08, -1, -0.15], big ? 0.62 : 0.36, big ? 0.09 : 0.06, TOOTH, 4);
    spike(hd, jp(0.45 + k * 0.27, sd * (0.5 - k * 0.025), 0.15), [0, jup[1], jup[2] - 0.15], k === 5 ? 0.55 : 0.32, k === 5 ? 0.08 : 0.055, TOOTH, 4);
  }
  // barbels hanging from the chin, glowing tips
  const bb = curvePts([jp(1.9, sd * 0.4, -0.15), add(jp(2.0, sd * 0.6, -0.6), [0, -0.3, 0]), add(jp(2.1, sd * 0.75, -1.2), [0, -0.6, 0.3])], 4);
  chain(hd, bb, 0.07, 0.03, HIDE3, 4);
  put(hd, ball(0.1, 0), GS, bb[bb.length - 1]);
  // FOUR deep-sea orb eyes, glaring from under the brow
  styledEye('orb', hd, [sd * 0.62, 0.42, -0.85], [sd * 0.55, 0.1, -0.85], 0.25, 0x2affb0, HIDE2);
  styledEye('orb', hd, [sd * 0.85, 0.2, -0.3], [sd * 0.7, 0, -0.7], 0.18, 0x2affb0, HIDE2);
  // the crown: a webbed frill of five spines fanning back off each side of the head
  const fb = [sd * 0.9, 0.35, 0.35];
  const tips = [[sd * 1.7, 1.75, 0.9], [sd * 2.25, 1.15, 1.35], [sd * 2.45, 0.35, 1.7], [sd * 2.2, -0.45, 1.85], [sd * 1.6, -0.95, 1.65]];
  tips.forEach((t, k) => {
    limb(hd, fb, t, 0.11, 0.04, BONE, 4);
    spike(hd, t, [t[0] - fb[0], t[1] - fb[1], t[2] - fb[2]], 0.35, 0.05, GS, 4);
    if (k < tips.length - 1) {
      tri(hd, fb, t, tips[k + 1], k % 2 ? MEM : MEM2);
      limb(hd, [t[0] * 0.75 + fb[0] * 0.25, t[1] * 0.75 + fb[1] * 0.25, t[2] * 0.75 + fb[2] * 0.25], [tips[k + 1][0] * 0.75 + fb[0] * 0.25, tips[k + 1][1] * 0.75 + fb[1] * 0.25, tips[k + 1][2] * 0.75 + fb[2] * 0.25], 0.035, 0.035, GS, 3);
    }
  });
  // great back-swept horns
  const hp = curvePts([[sd * 0.5, 0.75, 0.2], [sd * 0.75, 1.35, 0.9], [sd * 0.85, 1.7, 1.8], [sd * 0.7, 1.75, 2.6]], 6);
  chain(hd, hp, 0.24, 0.05, HIDE2, 6);
  put(hd, new T.TorusGeometry(0.2, 0.04, 4, 8), GOLD, hp[2], [Math.PI / 2 - 0.5, 0, 0]);
  // cheek spines
  for (let k = 0; k < 3; k++) spike(hd, [sd * 0.95, -0.15 - k * 0.2, 0.3 + k * 0.25], [sd * 0.8, -0.3, 0.9], 0.75 - k * 0.15, 0.1, BONE, 4);
});
// the angler LURE: a jointed stalk from the brow, a golden glowing bulb dangling over the snout
const lp = curvePts([[0, 0.95, -0.3], [0, 1.85, -0.75], [0, 2.05, -1.75], [0, 1.6, -2.55]], 7);
chain(hd, lp, 0.1, 0.05, HIDE3, 5);
const LB = add(lp[lp.length - 1], [0, -0.35, -0.05]);
limb(hd, lp[lp.length - 1], LB, 0.04, 0.04, HIDE3, 4);
put(hd, ball(0.34, 1), GL, LB);
put(hd, ball(0.16, 1), G(0xfff6d0), add(LB, [0, -0.05, -0.2]));
[[1, 0, 0], [-1, 0, 0], [0, -1, 0], [0, 0, -1], [0, 0, 1]].forEach((d) => spike(hd, add(LB, d, 0.28), d, 0.2, 0.05, BONE, 3));
// a gold rune circlet on the brow
put(hd, new T.OctahedronGeometry(0.2, 0), GS, [0, 0.95, -0.72], [0.3, 0, 0]).scale.set(0.8, 1.4, 0.6);
put(hd, box(0.6, 0.1, 0.12), GOLD, [0, 0.82, -0.78], [-0.2, 0, 0]);

// ================= GREAT WEBBED PECTORAL FINS =================
[-1, 1].forEach((sd) => {
  const W = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 0.95, 5.6, -1.75], { type: 'wing', sd });
  const gm = new T.Group(); gm.scale.x = sd; W.add(gm);
  const g = new T.Group(); g.rotation.set(0.15, -0.55, -0.25); gm.add(g);
  const tips = [[3.1, 1.9, 0], [3.9, 0.6, 0], [3.7, -0.7, 0], [2.9, -1.7, 0], [1.6, -2.1, 0]];
  const O = [0, 0, 0];
  limb(g, O, [0.6, 0.1, 0], 0.4, 0.3, HIDE, 6);
  tips.forEach((t, k) => {
    limb(g, [0.5, 0.05, 0], t, 0.12, 0.04, BONE, 4);
    spike(g, t, [t[0] - 0.5, t[1], 0], 0.45, 0.06, GS, 4);
    if (k < tips.length - 1) {
      tri(g, [0.5, 0.05, 0], t, tips[k + 1], k % 2 ? MEM : MEM2);
      const m1 = [t[0] * 0.7 + 0.15, t[1] * 0.7, 0], m2 = [tips[k + 1][0] * 0.7 + 0.15, tips[k + 1][1] * 0.7, 0];
      [0.06, -0.06].forEach((z) => limb(g, [m1[0], m1[1], z], [m2[0], m2[1], z], 0.04, 0.04, GS, 3));
    }
  });
  put(g, blob(0.42, 0.42, 0.42, 0), HIDE3, [0.5, 0.05, 0]);
  put(g, new T.TorusGeometry(0.34, 0.06, 4, 10), GOLD, [0.35, 0.03, 0], [0, Math.PI / 2, 0]);
});

// ================= THE MAELSTROM: a spinning ring of water + glowing currents it swims out of =================
const MC = [0, 1.45, 2.4];
const mael = joint('Maelstrom', MC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.3 });
const WAT = S(0x1a4a6a), WAT2 = S(0x0f3350);
[[4.3, 0.14, WAT, 0], [3.7, 0.07, GS, 1.1], [4.9, 0.08, WAT2, 2.3], [3.1, 0.11, WAT, 3.6], [5.3, 0.05, GS2, 4.4], [4.0, 0.06, GS, 5.3]].forEach(([R, th, mat, a0], k) => {
  const m = put(mael, new T.TorusGeometry(R, th, 4, 18, Math.PI * (0.8 + (k % 3) * 0.2)), mat, [MC[0], MC[1] + (k % 2) * 0.12, MC[2]], [Math.PI / 2, 0, a0]);
  m.scale.z = 1;
});
let SPRAY = null;
for (let k = 0; k < 8; k++) { // spray crests riding the current
  const a = (k / 8) * Math.PI * 2, R = 4.3 + (k % 2) * 0.5;
  const p = [MC[0] + Math.cos(a) * R, MC[1] + 0.05, MC[2] + Math.sin(a) * R];
  if (k === 2) SPRAY = p;
  spike(mael, p, [-Math.sin(a) * 0.6, 1, Math.cos(a) * 0.6], 0.7 + (k % 3) * 0.2, 0.16, k % 2 ? GS : WAT, 4);
}

// ================= VFX (6) =================
const toW = (o, p) => { root.updateMatrixWorld(true); const v = V(...p).applyMatrix4(o.matrixWorld); return [v.x, v.y, v.z]; };
fx('Head', toW(hd, [0, -0.3, -1.6]), 'bubbles', { color: 0x2affb0, color2: 0xe0fff6, rate: 12, size: [0.22, 0.3], speed: [1.0, 2.0], spread: 25, accel: [0, 1.0, -0.4], light: 6 });
fx('Head', toW(hd, LB), 'stars', { color: 0xffd36b, color2: 0xfff6d0, rate: 8, light: 6 });
fx('body', [0, 3.5, 1.5], 'aura', { onPart: true, color: 0x1affb0, color2: 0x02121a, rate: 4, size: [1.5, 2.4] });
fx('Maelstrom', SPRAY, 'bubbles', { onPart: true, color: 0x8ff6ff, color2: 0xffffff, rate: 12, size: [0.2, 0.28] });
fx('body', [0, 5.9, 3.35], 'drip', { color: 0x8ff6ff, color2: 0x2a8fd0, rate: 6, spread: 40 });
fx('body', [0, 6.6, 3.4], 'souls', { color: 0x2affb0, color2: 0x0a4a5a, rate: 8, size: [0.32, 0], spread: 50, light: 4 });

// ================= ITS OWN TRICKS =================
act('Tidal Rise', 3.0, [
  { p: 'body', k: 'lift', a: 2.0, c: 'hold', t0: 0, t1: 3.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.18, c: 'hold', t0: 0, t1: 3.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0.2, t1: 2.8 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'hold', t0: 0, t1: 2.9 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'hold', t0: 0, t1: 2.9 },
  { p: 'Maelstrom', k: 'rot', ax: [0, 1, 0], a: Math.PI * 8, c: 'ramp', t0: 0, t1: 3.0 },
  { p: 'Maelstrom', k: 'lift', a: -2.0, c: 'hold', t0: 0, t1: 3.0 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 2, t0: 0, t1: 3.0 },
]);
act('Abyss Roar', 2.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.12, c: 'wave', f: 9, t0: 0.4, t1: 2.3 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'wave', f: 3, t0: 0.2, t1: 2.4 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'wave', f: 3, t0: 0.2, t1: 2.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.03, c: 'wave', f: 11, t0: 0.4, t1: 2.3 },
]);
act('Whirlpool', 2.8, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'body', k: 'lift', a: 1.2, c: 'bump', t0: 0, t1: 2.8 },
  { p: 'Maelstrom', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 10, c: 'ramp', t0: 0, t1: 2.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 3, t0: 0, t1: 2.8 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'hold', t0: 0, t1: 2.7 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'hold', t0: 0, t1: 2.7 },
]);
act('Deep Strike', 2.0, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0.6, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'bump', t0: 0.6, t1: 1.5 },
  { p: 'body', k: 'lift', a: -0.3, c: 'bump', t0: 0.6, t1: 1.5 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0.6, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.04, c: 'wave', f: 12, t0: 1.3, t1: 2.0 },
]);
// ==== MODEL END
