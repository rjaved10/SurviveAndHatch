// META {"name":"The Omega","rarity":"Omega","egg":"Shadow","anim":"Dragon","accent":"#ff2a2a","bg":"#0c0709","cam":[0,6.5,27],"look":[0,5.2,0]}
// ==== MODEL START
// THE OMEGA: the dark dragon god - the top pet of the whole game. A chunky, proud chibi dragon in black armour
// split by glowing red + white-hot cracks. SIX glowing eyes (two big expressive ones + two smaller pairs up the
// brow), a red crystal on its forehead, huge swept horns banded with glowing red, cheek blades and a jaw that
// opens on a molten throat. FOUR enormous wings (a giant upper pair + a lower pair) with dark-red membranes,
// glowing veins and blazing spots. A cracked molten belly, armoured shoulders, red claws, a spiked tail ending in
// a glowing crescent blade. Above its head a HALO OF FLOATING BLADES spins; red energy shards orbit it.
const ARM = S(0x1e1c25), ARM2 = S(0x2b2834), ARM3 = S(0x131217), MEM = S(0x9e1220), MEM2 = S(0x6e0c16), RED = S(0xd0202b);
const CLAW = G(0xff2a2a), TOOTH = S(0xf2ece4), GR = G(0xff2a2a), GW = G(0xffe6e0), GO = G(0xff5a2a);
// ---- small helpers (local to this pet)
// a zig-zag glowing crack through points; every 3rd segment white-hot
const crack = (parent, pts, r, hot) => { for (let i = 0; i < pts.length - 1; i++) limb(parent, pts[i], pts[i + 1], r || 0.05, r || 0.05, hot && i % 3 === 1 ? GW : GR, 4); };
// a double-sided flat triangle (wing membrane), slightly thick so it reads from both sides
const tri = (parent, a, b, c, mat, th) => {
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
// a glowing eye: dark socket, glowing iris, a white-hot slit pupil, a glint. at = centre, n = outward normal
const geye = (parent, at, n, r, hot) => {
  const g = new T.Group();
  const q = loc(parent, at);
  g.position.set(q[0], q[1], q[2]);
  g.quaternion.setFromUnitVectors(V(0, 0, 1), V(n[0], n[1], n[2]).normalize());
  parent.add(g);
  const m = (geo, mat, z, x, y) => { const k = new T.Mesh(geo, mat); k.position.set(x || 0, y || 0, z); g.add(k); return k; };
  m(blob(r * 1.25, r * 1.0, r * 0.45, 1), P(0x09080c), 0);
  m(blob(r * 1.02, r * 0.84, r * 0.4, 1), GR, r * 0.12);
  m(blob(r * 0.5, r * 0.5, r * 0.3, 1), GO, r * 0.2);
  m(blob(r * 0.17, r * 0.7, r * 0.2, 1), hot ? GW : P(0x16020a), r * 0.34);
  m(blob(r * 0.22, r * 0.22, r * 0.12, 1), P(0xffffff), r * 0.46, r * 0.42, r * 0.3);
  return g;
};
// ---- BODY: a chunky sitting torso
put(root, blob(1.85, 2.15, 1.7, 2), ARM, [0, 3.15, 0.25], [-0.18, 0, 0]);
put(root, blob(1.6, 1.0, 1.55, 1), ARM2, [0, 1.55, 0.35]); // seat
// THE MOLTEN BELLY: a red plate with a network of glowing cracks + white-hot joins
put(root, blob(1.3, 1.75, 0.42, 1), MEM2, [0, 2.95, -1.2], [-0.16, 0, 0]);
const BZ = (x, y) => -1.2 - 0.42 * Math.sqrt(Math.max(0, 1 - (x / 1.3) ** 2 - ((y - 2.95) / 1.75) ** 2)) + (y - 2.95) * 0.16 - 0.02;
const bp = (x, y) => [x, y, BZ(x, y)];
crack(root, [bp(0, 4.35), bp(0.05, 3.85), bp(-0.15, 3.35), bp(0.1, 2.8), bp(-0.05, 2.25), bp(0.1, 1.7)], 0.09, true);
crack(root, [bp(0.05, 3.85), bp(0.55, 3.6), bp(0.85, 3.1)], 0.075, true);
crack(root, [bp(-0.15, 3.35), bp(-0.65, 3.15), bp(-0.9, 2.6)], 0.075, true);
crack(root, [bp(0.1, 2.8), bp(0.6, 2.45), bp(0.75, 1.9)], 0.075, true);
crack(root, [bp(-0.05, 2.25), bp(-0.55, 1.95), bp(-0.6, 1.6)], 0.075, true);
crack(root, [bp(-0.15, 3.35), bp(-0.45, 3.85), bp(-0.75, 4.05)], 0.045);
crack(root, [bp(0.55, 3.6), bp(0.45, 4.1)], 0.045);
// V chest plates over the top of the belly (black armour chevrons, glowing seams)
[-1, 1].forEach((sd) => {
  put(root, box(1.25, 0.75, 0.3), ARM2, [sd * 0.6, 4.45, -1.08], [0.35, sd * 0.25, sd * 0.42]);
  put(root, box(1.05, 0.08, 0.1), GR, [sd * 0.58, 4.12, -1.22], [0.35, sd * 0.25, sd * 0.42]);
});
// the OMEGA CORE: a red crystal set in the chest between the plates, white-hot inside
put(root, box(0.62, 0.62, 0.2), ARM3, [0, 4.32, -1.32], [0.3, 0, Math.PI / 4]);
put(root, box(0.44, 0.44, 0.22), GR, [0, 4.32, -1.4], [0.3, 0, Math.PI / 4]);
put(root, box(0.2, 0.2, 0.24), GW, [0, 4.32, -1.46], [0.3, 0, Math.PI / 4]);
// rows of armour scales down the flanks
[-1, 1].forEach((sd) => {
  for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) {
    const a = -0.5 + k * 0.55, y = 4.2 - r * 0.62;
    const rr = 1.75 - Math.abs(y - 3.15) * 0.18;
    const p = [sd * Math.cos(a) * rr, y, 0.25 + Math.sin(a) * rr * 0.9];
    const m = put(root, blob(0.34, 0.06, 0.3, 1), (r + k) % 2 ? ARM2 : ARM3, p);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * Math.cos(a), 0.15, Math.sin(a)).normalize());
  }
});
// cracks over the black armour (sides + back)
[-1, 1].forEach((sd) => {
  crack(root, [[sd * 1.72, 4.0, 0.2], [sd * 1.82, 3.5, 0.55], [sd * 1.78, 3.0, 0.2], [sd * 1.8, 2.4, 0.6], [sd * 1.62, 1.9, 0.3]], 0.05, true);
  crack(root, [[sd * 1.82, 3.5, 0.55], [sd * 1.6, 3.3, 1.1]], 0.04);
  crack(root, [[sd * 1.0, 4.6, 1.2], [sd * 0.6, 4.1, 1.55], [sd * 0.9, 3.4, 1.65], [sd * 0.5, 2.8, 1.7]], 0.05, true);
});
// back: overlapping dorsal plates, each with a red-tipped spike
for (let i = 0; i < 6; i++) {
  const y = 5.0 - i * 0.62, z = 1.15 + Math.sin(i * 0.5) * 0.25 + (i > 2 ? 0.2 : 0);
  put(root, box(1.0 - i * 0.06, 0.45, 0.24), ARM2, [0, y, z], [-0.4, 0, 0]);
  spike(root, [0, y + 0.1, z + 0.12], [0, 0.6, 1], 0.95 - i * 0.07, 0.24, ARM3, 5);
  spike(root, [0, y + 0.1 + 0.57 * (0.95 - i * 0.07) * 0.82, z + 0.12 + 0.95 * (0.95 - i * 0.07) * 0.82], [0, 0.6, 1], 0.25, 0.09, GR, 4);
}
// ---- NECK
put(root, blob(1.15, 1.0, 1.05, 1), ARM, [0, 4.95, -0.4]);
for (let k = 0; k < 3; k++) put(root, box(0.95 - k * 0.12, 0.2, 0.3), ARM2, [0, 5.15 - k * 0.32, -1.3 + k * 0.08], [0.3, 0, 0]); // throat plates
// ---- ARMOURED SHOULDERS (pauldrons with cracks + spikes)
[-1, 1].forEach((sd) => {
  put(root, blob(0.85, 0.6, 0.9, 1), ARM2, [sd * 1.55, 4.4, -0.35], [0, 0, sd * -0.4]);
  crack(root, [[sd * 1.6, 4.95, -0.7], [sd * 1.85, 4.7, -0.4], [sd * 1.75, 4.55, 0.0], [sd * 2.05, 4.3, 0.2]], 0.045, true);
  for (let k = 0; k < 3; k++) spike(root, [sd * (1.75 + k * 0.1), 4.75 - k * 0.1, -0.6 + k * 0.35], [sd * 0.8, 1, 0.1 + k * 0.15], 0.8 - k * 0.12, 0.17, k === 1 ? ARM : ARM3, 5);
});
// ---- FRONT LEGS (straight, armoured, red claws on the floor)
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 1.15, 3.7, -0.55], { type: 'leg', phase: sd });
  put(L, blob(0.62, 0.8, 0.65, 1), ARM, [sd * 1.25, 3.35, -0.7]);
  limb(L, [sd * 1.25, 3.0, -0.8], [sd * 1.15, 0.6, -1.3], 0.52, 0.42, ARM, 7);
  put(L, box(0.75, 0.9, 0.3), ARM2, [sd * 1.17, 1.6, -1.42], [-0.2, 0, 0]); // shin plate
  crack(L, [[sd * 1.12, 2.0, -1.6], [sd * 1.25, 1.65, -1.6], [sd * 1.1, 1.3, -1.58]], 0.04, true);
  put(L, blob(0.6, 0.38, 0.7, 1), ARM, [sd * 1.15, 0.38, -1.45]);
  [-1, 0, 1].forEach((k) => spike(L, [sd * 1.15 + k * 0.3, 0.24, -1.95], [k * 0.25, -0.3, -1], 0.45, 0.13, CLAW, 5));
});
// ---- HAUNCHES + HIND FEET (it sits on them)
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 1.3, 1.7, 0.4], { type: 'leg', phase: -sd });
  put(L, blob(1.0, 1.15, 1.3, 1), ARM, [sd * 1.4, 1.4, 0.45]);
  put(L, blob(0.7, 0.45, 0.85, 1), ARM2, [sd * 1.55, 2.15, 0.55], [0, 0, sd * -0.5]); // thigh plate
  crack(L, [[sd * 2.25, 1.8, 0.0], [sd * 2.38, 1.4, 0.35], [sd * 2.3, 1.0, 0.1], [sd * 2.35, 0.65, 0.5]], 0.045, true);
  put(L, blob(0.6, 0.36, 0.95, 1), ARM, [sd * 1.75, 0.36, -0.55]);
  [-1, 0, 1].forEach((k) => spike(L, [sd * 1.75 + k * 0.28, 0.24, -1.35], [k * 0.25, -0.3, -1], 0.4, 0.12, CLAW, 5));
});
// ---- TAIL (lashes): long, spiked with glowing red spines, a glowing crescent blade at the end
const tail = joint('Tail', [0, 1.3, 1.5], { type: 'move', axis: [0, 1, 0], amp: 0.2, speed: 1.3 });
const tp = curvePts([[0, 1.3, 1.5], [0.4, 0.75, 2.8], [1.5, 0.62, 3.9], [2.9, 0.78, 4.35], [3.9, 1.45, 4.05], [4.25, 2.35, 3.55]], 14);
chain(tail, tp, 0.8, 0.2, ARM, 7);
for (let i = 2; i < tp.length - 1; i += 2) {
  const r = 0.8 - (0.6 * i) / (tp.length - 1);
  spike(tail, [tp[i][0], tp[i][1] + r * 0.75, tp[i][2]], [0, 1, 0.25], 0.62 - i * 0.025, 0.16, ARM3, 4);
  spike(tail, [tp[i][0], tp[i][1] + r * 0.75 + 0.45, tp[i][2] + 0.1], [0, 1, 0.25], 0.22, 0.07, GR, 4);
  if (i % 4 === 0) put(tail, new T.TorusGeometry(r * 0.98, 0.05, 4, 12), GR, tp[i], [Math.PI / 2, 0, 0.5]);
}
const TT = tp[tp.length - 1];
const cres = new T.Shape();
cres.absarc(0, 0, 0.95, -0.3, Math.PI + 0.3, false);
cres.absarc(0, -0.3, 0.75, Math.PI + 0.1, -0.1, true);
const cm = put(tail, new T.ExtrudeGeometry(cres, { depth: 0.12, bevelEnabled: false, curveSegments: 6 }), GR, [TT[0] + 0.05, TT[1] + 0.05, TT[2] - 0.06], [0, 0.9, 0.25]);
const cm2 = put(tail, new T.ExtrudeGeometry(cres, { depth: 0.2, bevelEnabled: false, curveSegments: 6 }), ARM3, [TT[0] + 0.02, TT[1] - 0.08, TT[2] - 0.1], [0, 0.9, 0.25]);
cm2.scale.setScalar(0.82);
// ---- HEAD (proud: nods, looks about)
const head = joint('Head', [0, 5.2, -0.5], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 0.9 });
put(head, blob(1.65, 1.4, 1.45, 2), ARM, [0, 6.3, -0.7]);
put(head, blob(0.9, 0.58, 0.6, 1), ARM, [0, 5.85, -1.8]); // snout
put(head, blob(0.62, 0.18, 0.55, 1), ARM2, [0, 6.22, -2.0], [0.35, 0, 0]); // snout ridge plate
[-1, 1].forEach((sd) => {
  put(head, blob(0.1, 0.05, 0.12, 1), P(0x050405), [sd * 0.24, 6.25, -2.22], [0.6, 0, sd * 0.3]); // nostrils, glowing deep inside
  put(head, ball(0.04, 1), GR, [sd * 0.24, 6.25, -2.2]);
});
// closed-mouth smirk line + two fangs peeking out
const smirk = new T.TorusGeometry(0.55, 0.04, 4, 14, Math.PI * 0.8);
smirk.rotateZ(Math.PI * 1.1);
put(head, smirk, P(0x050405), [0, 5.88, -2.25], [0.35, 0, 0]);
[-1, 1].forEach((sd) => spike(head, [sd * 0.38, 5.42, -2.3], [0, -1, -0.1], 0.2, 0.07, TOOTH, 4));
// SIX EYES: the two big ones + two smaller pairs climbing the brow
[-1, 1].forEach((sd) => {
  geye(head, [sd * 0.68, 6.42, -1.98], [sd * 0.42, 0.1, -0.9], 0.58, false);
  put(head, box(0.85, 0.14, 0.32), ARM3, [sd * 0.7, 6.92, -1.8], [0.45, -sd * 0.3, -sd * 0.32]); // stern brow
  geye(head, [sd * 0.5, 7.24, -1.66], [sd * 0.35, 0.6, -0.75], 0.21, true);
  geye(head, [sd * 0.3, 7.52, -1.36], [sd * 0.2, 0.8, -0.6], 0.15, true);
  // cheek blades
  for (let k = 0; k < 3; k++) spike(head, [sd * 1.35, 6.1 - k * 0.3, -0.85 + k * 0.25], [sd * 1, -0.15 - k * 0.2, 0.55], 0.95 - k * 0.2, 0.17, k === 0 ? ARM3 : ARM2, 4);
  crack(head, [[sd * 1.42, 6.6, -0.6], [sd * 1.5, 6.3, -0.3], [sd * 1.4, 6.0, -0.1]], 0.04, true);
  // HORNS: huge, swept back and up, banded with glowing red
  const hp = curvePts([[sd * 0.62, 7.2, -0.5], [sd * 1.05, 8.1, -0.15], [sd * 1.5, 8.85, 0.55], [sd * 1.62, 9.3, 1.35]], 9);
  chain(head, hp, 0.34, 0.06, ARM3, 6);
  for (let k = 1; k < hp.length - 1; k += 2) put(head, new T.TorusGeometry(0.31 - k * 0.03, 0.045, 4, 10), GR, hp[k], [Math.PI / 2 - 0.5, 0, sd * 0.4]);
  spike(head, hp[hp.length - 1], [sd * 0.1, 0.5, 1], 0.3, 0.06, GW, 4);
  // a smaller pair of back horns
  const hb = curvePts([[sd * 1.0, 6.9, 0.0], [sd * 1.55, 7.2, 0.5], [sd * 1.85, 7.25, 1.1]], 5);
  chain(head, hb, 0.2, 0.05, ARM2, 5);
});
// forehead crystal (red, white-hot core) + a crest of spikes down the back of the head
put(head, blob(0.2, 0.32, 0.12, 0), GR, [0, 7.42, -1.55], [-0.75, 0, 0]);
put(head, blob(0.09, 0.16, 0.08, 0), GW, [0, 7.45, -1.63], [-0.75, 0, 0]);
for (let k = 0; k < 4; k++) spike(head, [0, 7.5 - k * 0.32, -0.6 + k * 0.45], [0, 1, 0.7], 0.6 - k * 0.08, 0.14, ARM3, 4);
crack(head, [[0, 7.62, -1.1], [0.25, 7.5, -0.7], [-0.1, 7.45, -0.3], [0.2, 7.2, 0.15]], 0.04, true);
// ---- JAW (opens on a molten throat for its roar)
const jaw = joint('Jaw', [0, 5.6, -1.0], { type: 'move', axis: [1, 0, 0], amp: 0.03, speed: 1.2 });
put(jaw, blob(0.8, 0.28, 0.82, 1), ARM2, [0, 5.38, -1.75]);
put(jaw, blob(0.62, 0.14, 0.66, 1), GO, [0, 5.52, -1.78]); // molten mouth (shows when it opens)
for (let k = 0; k < 4; k++) [-1, 1].forEach((sd) => spike(jaw, [sd * (0.48 - k * 0.04), 5.54, -1.4 - k * 0.22], [0, 1, 0], 0.18, 0.06, TOOTH, 4));
put(jaw, blob(0.45, 0.14, 0.4, 1), ARM3, [0, 5.15, -1.45]); // chin plate
// ---- FOUR ENORMOUS WINGS
const wing = (name, sd, sh, rot, sc, motion) => {
  const w = joint(name, sh, motion);
  const gm = new T.Group(); gm.scale.x = sd; w.add(gm);
  const g = new T.Group(); g.rotation.set(rot[0], rot[1], rot[2]); g.scale.setScalar(sc); gm.add(g);
  const S0 = [0, 0, 0], E = [2.0, 1.7, 0], W = [4.0, 3.0, 0];
  const tips = [[6.9, 3.4, 0], [6.6, 1.0, 0], [5.6, -1.0, 0], [4.0, -2.2, 0], [2.1, -2.4, 0]];
  const notch = (a, b) => [(a[0] + b[0]) / 2 * 0.84 + W[0] * 0.16, (a[1] + b[1]) / 2 * 0.84 + W[1] * 0.16, 0];
  for (let i = 0; i < tips.length - 1; i++) {
    const n = notch(tips[i], tips[i + 1]);
    tri(g, W, tips[i], n, i % 2 ? MEM : MEM2);
    tri(g, W, n, tips[i + 1], i % 2 ? MEM2 : MEM);
  }
  tri(g, S0, E, W, MEM2); tri(g, S0, W, tips[4], MEM); tri(g, S0, tips[4], [0.3, -1.4, 0], MEM2);
  // bones: arm + fingers, armoured knuckles, red claws at the tips + wrist
  limb(g, S0, E, 0.36, 0.28, ARM, 6); limb(g, E, W, 0.28, 0.22, ARM, 6);
  put(g, blob(0.38, 0.38, 0.38, 0), ARM2, E); put(g, blob(0.34, 0.34, 0.34, 0), ARM2, W);
  spike(g, W, [0.25, 1, 0], 0.85, 0.18, CLAW, 5);
  spike(g, E, [-0.2, 1, 0], 0.55, 0.14, ARM3, 4);
  tips.forEach((t) => {
    limb(g, W, t, 0.14, 0.06, ARM, 5);
    spike(g, t, [t[0] - W[0], t[1] - W[1], 0], 0.55, 0.09, CLAW, 4);
  });
  // glowing veins (both faces) + blazing spots on the membrane
  const vein = (pts) => [0.08, -0.08].forEach((z) => { for (let i = 0; i < pts.length - 1; i++) limb(g, [pts[i][0], pts[i][1], z], [pts[i + 1][0], pts[i + 1][1], z], 0.06, 0.05, GR, 4); });
  vein([[1.0, 0.4], [1.9, 0.0], [2.6, 0.5], [3.4, -0.4], [4.2, 0.0], [5.1, -0.8]]);
  vein([[3.0, 1.7], [3.7, 1.2], [4.4, 1.6], [5.3, 1.1], [6.0, 1.6]]);
  vein([[1.4, -0.7], [1.9, -1.3], [2.6, -1.1], [3.0, -1.8]]);
  [[5.2, 2.3, 0.26], [4.6, 0.5, 0.22], [3.5, -1.2, 0.2], [2.2, -0.2, 0.2], [5.7, -0.1, 0.17]].forEach(([x, y, r]) => {
    [0.07, -0.07].forEach((z) => put(g, blob(r, r, 0.04, 1), z > 0 ? GR : GO, [x, y, z]));
  });
};
wing('WingN', -1, [-1.05, 4.75, 0.75], [0.1, -0.5, 0.32], 1.0, { type: 'wing', sd: -1 });
wing('WingP', 1, [1.05, 4.75, 0.75], [0.1, -0.5, 0.32], 1.0, { type: 'wing', sd: 1 });
wing('WingN2', -1, [-1.15, 3.55, 1.0], [0.0, -0.75, -0.3], 0.62, { type: 'move', axis: [0, 0, 1], amp: 0.14, speed: 2.0, phase: 0 });
wing('WingP2', 1, [1.15, 3.55, 1.0], [0.0, -0.75, -0.3], 0.62, { type: 'move', axis: [0, 0, 1], amp: 0.14, speed: 2.0, phase: Math.PI });
// ---- THE HALO OF FLOATING BLADES (spins above its head, tipped towards you so it reads as a crown of swords)
const HC = [0, 10.3, 0.45], HT = 0.38; // centre + tilt
const HAX = V(0, 1, 0).applyAxisAngle(V(1, 0, 0), -HT); // the halo's own up axis
const halo = joint('Halo', HC, { type: 'move', axis: [HAX.x, +HAX.y.toFixed(4), +HAX.z.toFixed(4)], spin: 0.9 });
const hpt = (r, a, up) => { const v = V(Math.cos(a) * r, up || 0, Math.sin(a) * r).applyAxisAngle(V(1, 0, 0), -HT); return [HC[0] + v.x, HC[1] + v.y, HC[2] + v.z]; };
const ring = (r, th, mat) => { const g = new T.TorusGeometry(r, th, 5, 36); g.rotateX(Math.PI / 2); g.rotateX(-HT); put(halo, g, mat, HC); };
ring(1.35, 0.1, GR); ring(1.62, 0.05, GW); ring(1.1, 0.05, GO);
for (let k = 0; k < 12; k++) {
  const a = (k / 12) * Math.PI * 2;
  const base = hpt(1.75, a), mid = hpt(2.45, a, 0.1), tip = hpt(3.2, a, 0.2);
  // a blade: a long black diamond pointing outward, glowing red core, a white-hot point, a hilt by the ring
  const dir = V(tip[0] - base[0], tip[1] - base[1], tip[2] - base[2]).normalize();
  const up = V(0, 1, 0).applyAxisAngle(V(1, 0, 0), -HT);
  const side = new T.Vector3().crossVectors(up, dir).normalize();
  const nrm = new T.Vector3().crossVectors(dir, side).normalize();
  const orient = (m) => { m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(side, nrm, dir)); return m; };
  orient(put(halo, blob(0.26, 0.07, 0.78, 0), ARM3, mid));
  orient(put(halo, blob(0.09, 0.1, 0.7, 0), GR, mid));
  orient(put(halo, blob(0.07, 0.07, 0.16, 0), GW, tip));
  orient(put(halo, box(0.5, 0.12, 0.12), ARM2, base));
}
// ---- COSMIC RED ENERGY: crystal shards + white sparks orbiting it
const nrg = joint('Energy', [0, 4.5, 0.3], { type: 'move', axis: [0, 1, 0], spin: -0.5 });
[[0.3, 4.6, 2.2, 0.32], [1.35, 4.9, 6.4, 0.26], [2.4, 4.7, 3.6, 0.36], [3.5, 5.0, 7.4, 0.24], [4.5, 4.6, 1.6, 0.3], [5.5, 4.9, 5.2, 0.28]].forEach(([a, R, y, s], k) => {
  const p = [Math.cos(a) * R, y, 0.3 + Math.sin(a) * R];
  put(nrg, new T.OctahedronGeometry(s, 0), GR, p, [0.3 * k, a, 0.4]).scale.set(0.6, 1.6, 0.6);
  put(nrg, ball(0.08, 0), GW, [p[0] + 0.35, p[1] + 0.5, p[2]]);
});
// ---- ITS OWN TRICKS
act('Omega Rise', 2.8, [
  { p: 'body', k: 'lift', a: 2.2, c: 'hold', t0: 0, t1: 2.8 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'hold', t0: 0, t1: 2.8 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'wave', f: 2, t0: 0, t1: 2.8 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'wave', f: 2, t0: 0, t1: 2.8 },
  { p: 'WingN2', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'wave', f: 2, t0: 0.1, t1: 2.8 },
  { p: 'WingP2', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 2, t0: 0.1, t1: 2.8 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.8 },
  { p: 'Energy', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.8 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0.1, t1: 2.7 },
]);
act('Blade Halo Spin', 2.0, [
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: Math.PI * 8, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'Halo', k: 'lift', a: 0.9, c: 'bump', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.25, c: 'wave', f: 1, t0: 0, t1: 2.0 },
]);
act('Godly Roar', 2.4, [
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0.2, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 10, t0: 0.5, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'WingN2', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0.15, t1: 2.3 },
  { p: 'WingP2', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0.15, t1: 2.3 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 3, t0: 0.3, t1: 2.2 },
]);
act('Wing Storm', 2.2, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'wave', f: 4, t0: 0, t1: 2.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'wave', f: 4, t0: 0, t1: 2.2 },
  { p: 'WingN2', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'wave', f: 4, t0: 0, t1: 2.2 },
  { p: 'WingP2', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'wave', f: 4, t0: 0, t1: 2.2 },
  { p: 'body', k: 'lift', a: 1.4, c: 'bump', t0: 0, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.3, t1: 1.9 },
]);
// ==== MODEL END
