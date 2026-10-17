// META {"name":"Void Dragon","rarity":"Secret","egg":"Cosmic","anim":"Dragon","accent":"#7a5cff","bg":"#05041a","cam":[0,5.8,28],"look":[0,4.4,0.4]}
// ==== MODEL START
// VOID DRAGON (SECRET): a starving WYVERN from the space between stars. It stalks on its hind legs and the knuckles
// of its folded wings like a giant bat, body tipped up, a long serpent neck carrying a narrow skull-like head:
// a single great GOLDEN VOID EYE in its forehead, three narrow star-white eyes down each side, crescent horns
// hooking back and a gaping jaw glowing ultraviolet. Its chest is split by a glowing RIFT full of stars, its
// dark wings are scattered with stars and torn at the edges, a whip tail ends in a three-point star blade.
// SHATTERED VERTEBRAE float above its spine, and a tiny BLACK HOLE with a blazing accretion ring and its own
// orbiting debris spins over its back.
const VO = S(0x17152c), VO2 = S(0x0c0b1a), VO3 = S(0x221f42), PLATE = S(0x3b2c86), PLATE2 = S(0x2a1f66);
const MEMB = S(0x2e1660), MEMB2 = S(0x1e0f45), BONE = S(0xcfc6ea), CLAW = S(0x0b0a16), DARK = P(0x030208), HOLE = P(0x010103);
const UV = G(0x7a5cff), UV2 = G(0xb46bff), STAR = G(0xe8f4ff), GOLD = G(0xffc35a), GOLD2 = G(0xff8a2a), ICE = G(0x9fe8ff);
// ---- local helpers
const surf = (c, r, d, o) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const k = 1 / Math.sqrt((u.x / r[0]) ** 2 + (u.y / r[1]) ** 2 + (u.z / r[2]) ** 2);
  const n = V(u.x / (r[0] * r[0]), u.y / (r[1] * r[1]), u.z / (r[2] * r[2])).normalize();
  const oo = o || 0;
  return { p: [c[0] + u.x * k + n.x * oo, c[1] + u.y * k + n.y * oo, c[2] + u.z * k + n.z * oo], n: [n.x, n.y, n.z] };
};
const tri = (parent, a, b, c, mat, th) => {
  const t = th || 0.05;
  const nrm = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(V(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize().multiplyScalar(t);
  const A = V(...loc(parent, a)), B = V(...loc(parent, b)), C2 = V(...loc(parent, c));
  const P2 = [];
  const f = (p, q, r, o) => P2.push(p.x + o.x, p.y + o.y, p.z + o.z, q.x + o.x, q.y + o.y, q.z + o.z, r.x + o.x, r.y + o.y, r.z + o.z);
  f(A, B, C2, nrm); f(A, C2, B, nrm.clone().negate());
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P2, 3));
  g.computeVertexNormals();
  const m = new T.Mesh(g, mat);
  parent.add(m);
  return m;
};
const lerp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const nrmOf = (a, b, c) => V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(V(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize();
// a little 4-point star sparkle lying on a surface (both faces of a membrane)
const sparkle = (parent, p, n, r) => {
  const N = V(n[0], n[1], n[2]).normalize();
  [1, -1].forEach((s2) => {
    const q = [p[0] + N.x * 0.07 * s2, p[1] + N.y * 0.07 * s2, p[2] + N.z * 0.07 * s2];
    const m = put(parent, new T.OctahedronGeometry(r, 0), STAR, q);
    m.quaternion.setFromUnitVectors(V(0, 0, 1), N);
    m.scale.set(1, 1, 0.3);
  });
};
// a dark armour shard: a squashed crystal with a glowing edge
const shard = (parent, p, dir, len, rad, mat, glow) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const m = spike(parent, p, dir, len, rad, mat, 4);
  m.scale.set(1, 1, 0.45);
  if (glow) limb(parent, p, [p[0] + d.x * len * 0.75, p[1] + d.y * len * 0.75, p[2] + d.z * len * 0.75], 0.045, 0.03, glow, 3);
  return m;
};

// ================= BODY: tipped up like a stalking bat (hips low behind, chest high in front) =================
const HIP = [0, 3.5, 1.15], HIPR = [1.05, 1.0, 1.15];
const MID = [0, 4.0, 0.05], MIDR = [1.35, 1.25, 1.2];
const CH = [0, 4.6, -1.0], CHR = [1.3, 1.3, 1.1];
put(root, blob(HIPR[0], HIPR[1], HIPR[2], 1), VO, HIP);
put(root, blob(MIDR[0], MIDR[1], MIDR[2], 2), VO3, MID);
put(root, blob(CHR[0], CHR[1], CHR[2], 1), VO, CH);
// ribbed armour plates wrapping the flanks
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) {
    const c = k < 2 ? CH : MID, r = k < 2 ? CHR : MIDR;
    const s = surf(c, r, [sd, 0.25 - (k % 2) * 0.5, k % 2 ? 0.2 : -0.2], 0.0);
    const pl = put(root, blob(0.2, 0.62, 0.8, 0), k % 2 ? PLATE : PLATE2, s.p);
    pl.quaternion.setFromUnitVectors(V(1, 0, 0), V(...s.n));
  }
  // glowing seams between the flank plates
  chain(root, [surf(CH, CHR, [sd, 0.6, -0.3], 0.03).p, surf(CH, CHR, [sd, 0.0, 0.1], 0.03).p, surf(MID, MIDR, [sd, -0.2, -0.1], 0.03).p, surf(MID, MIDR, [sd, -0.5, 0.5], 0.03).p, surf(HIP, HIPR, [sd, -0.3, 0.3], 0.03).p], 0.05, 0.04, UV, 4);
});
// belly scutes
for (let k = 0; k < 5; k++) {
  const c = k < 2 ? CH : k < 4 ? MID : HIP, r = k < 2 ? CHR : k < 4 ? MIDR : HIPR;
  const s = surf(c, r, [0, -1, k % 2 ? 0.25 : -0.35], -0.05);
  const pl = put(root, box(0.95, 0.18, 0.55), BONE, s.p);
  pl.quaternion.setFromUnitVectors(V(0, -1, 0), V(...s.n));
}
// THE RIFT: a glowing tear down the chest full of stars, held open by jagged dark plates
const RF = surf(CH, CHR, [0, -0.05, -1], 0).p;
put(root, blob(0.62, 1.15, 0.3, 1), VO2, [RF[0], RF[1], RF[2] + 0.12]);
put(root, blob(0.36, 0.98, 0.16, 1), UV, [RF[0], RF[1], RF[2] - 0.02]);
put(root, blob(0.16, 0.72, 0.1, 1), UV2, [RF[0], RF[1], RF[2] - 0.1]);
put(root, box(0.05, 0.9, 0.08), STAR, [RF[0], RF[1], RF[2] - 0.15]);
[[0.08, 0.35], [-0.1, -0.2], [0.05, -0.55], [-0.05, 0.62]].forEach(([x, y]) => put(root, new T.OctahedronGeometry(0.09, 0), STAR, [RF[0] + x, RF[1] + y, RF[2] - 0.18]));
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) {
    const y = RF[1] + 0.75 - k * 0.5;
    shard(root, [RF[0] + sd * 0.55, y, RF[2] + 0.02], [-sd, -0.15, -0.35], 0.5 - Math.abs(k - 1.5) * 0.06, 0.12, VO2, null); // teeth of the rift
  }
});
// dorsal ridge of bone spikes down the back (attached), with floating shards above (see Shards)
[[CH, -0.2, 0.75], [MID, -0.35, 0.8], [MID, 0.35, 0.7], [HIP, 0.0, 0.6]].forEach(([c, z, l], i) => {
  const s = surf(c, i === 0 ? CHR : i < 3 ? MIDR : HIPR, [0, 1, z], -0.05);
  shard(root, s.p, [0, 1, 0.55], l, 0.2, BONE, UV);
});

// ================= NECK: long, serpentine, bone-plated, glowing vertebra nodes =================
const neck = curvePts([[0, 5.3, -1.55], [0, 6.0, -1.95], [0, 6.55, -2.2], [0, 6.95, -2.75]], 6);
chain(root, neck, 0.78, 0.5, VO3, 7);
neck.forEach((p, i) => {
  if (i === 0) return;
  const r = 0.78 - 0.28 * (i / (neck.length - 1));
  put(root, box(r * 1.05, 0.16, 0.38), BONE, [p[0], p[1] - r * 0.6, p[2] - r * 0.55], [0.8, 0, 0]); // throat plates
  if (i < neck.length - 1) {
    put(root, ball(0.13, 1), UV, [p[0], p[1] + r * 0.92, p[2] + r * 0.25]);
    shard(root, [p[0], p[1] + r * 0.85, p[2] + r * 0.3], [0, 0.7, 1], 0.55, 0.12, PLATE, null);
  }
});

// ================= HEAD: narrow skull, golden void eye, six star-white eyes, crescent horns =================
const head = joint('Head', [0, 6.95, -2.75], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 0.9 });
const HC = [0, 7.1, -3.45], HR = [0.7, 0.6, 0.95];
put(head, blob(HR[0], HR[1], HR[2], 2), VO, HC);
limb(head, [0, 7.05, -3.95], [0, 6.85, -5.25], 0.5, 0.26, VO3, 6); // long snout
put(head, box(0.45, 0.16, 1.0), PLATE, [0, 7.12, -4.85], [-0.16, 0, 0]); // snout ridge plate
spike(head, [0, 7.0, -5.2], [0, 0.4, -1], 0.4, 0.12, BONE, 4); // beak hook
[-1, 1].forEach((sd) => {
  put(head, box(0.15, 0.05, 0.25), DARK, [sd * 0.14, 6.98, -5.15], [0, 0, -sd * 0.5]);
  // upper fangs (bone white, long at the back)
  for (let k = 0; k < 5; k++) spike(head, [sd * (0.36 - k * 0.04), 6.72, -4.0 - k * 0.27], [0, -1, -0.05], k === 0 ? 0.5 : 0.28, k === 0 ? 0.09 : 0.06, BONE, 4);
  // three narrow star-white eyes down each side of the skull
  [[0.75, 0.25, -0.65, 0.19], [0.9, 0.3, -0.25, 0.15], [0.95, 0.25, 0.15, 0.12]].forEach(([x, y, z, r]) => {
    const e = surf(HC, HR, [sd * x, y, z], 0.03);
    styledEye('slit', head, e.p, [sd * x, y * 0.6, z - 0.2], r, 0x9fe8ff, PLATE2);
  });
  // crescent horns hooking back (dark, a glowing inner edge)
  const hp = curvePts([[sd * 0.4, 7.5, -3.1], [sd * 0.7, 7.95, -2.45], [sd * 0.95, 8.1, -1.6], [sd * 0.95, 7.75, -0.85], [sd * 0.7, 7.25, -0.55]], 8);
  chain(head, hp, 0.24, 0.05, VO2, 6);
  limb(head, [hp[2][0] - sd * 0.02, hp[2][1] - 0.15, hp[2][2]], [hp[5][0] - sd * 0.02, hp[5][1] - 0.1, hp[5][2] - 0.12], 0.05, 0.04, GOLD, 4);
  limb(head, [hp[5][0] - sd * 0.02, hp[5][1] - 0.1, hp[5][2] - 0.12], [hp[7][0], hp[7][1] - 0.05, hp[7][2] - 0.1], 0.04, 0.03, GOLD2, 4);
  // a lower pair of short back-swept horns + cheek spikes
  chain(head, curvePts([[sd * 0.62, 7.0, -3.0], [sd * 0.95, 7.05, -2.55], [sd * 1.15, 6.85, -2.1]], 3), 0.14, 0.04, BONE, 5);
  shard(head, surf(HC, HR, [sd, -0.45, 0.1], -0.05).p, [sd * 0.8, -0.2, 0.7], 0.6, 0.12, PLATE2, null);
});
// the GOLDEN VOID EYE in the forehead: a tall burning almond with a black slit pupil, under heavy bone lids
const VE = surf(HC, HR, [0, 0.62, -0.78], 0.06).p;
const ve = new T.Group(); ve.position.set(...loc(head, VE)); head.add(ve);
ve.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, 0.4, -1).normalize());
put(ve, blob(0.36, 0.5, 0.18, 1), DARK, [0, 0, 0]);
put(ve, blob(0.24, 0.42, 0.12, 1), GOLD, [0, 0, 0.1]);
put(ve, blob(0.12, 0.3, 0.1, 1), GOLD2, [0, 0, 0.16]);
put(ve, box(0.06, 0.5, 0.1), HOLE, [0, 0, 0.22]);
put(ve, ball(0.05, 0), STAR, [0.07, 0.14, 0.26]);
[-1, 1].forEach((sd) => put(ve, box(0.16, 0.62, 0.16), PLATE2, [sd * 0.27, 0.12, 0.12], [0, 0, sd * 0.45])); // lids pinching it into a glare
put(ve, box(0.7, 0.14, 0.2), PLATE2, [0, 0.52, 0.1]); // brow bar
for (let k = 0; k < 3; k++) shard(head, [0, 7.65 - k * 0.02, -3.35 + k * 0.38], [0, 1, 0.6], 0.5 - k * 0.08, 0.12, PLATE, UV); // crest
// ---- JAW: dropped open, ultraviolet maw
const jaw = joint('Jaw', [0, 6.75, -3.15], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.2 });
limb(jaw, [0, 6.55, -3.4], [0, 6.05, -4.85], 0.4, 0.2, VO3, 6);
put(jaw, box(0.5, 0.1, 1.3), UV, [0, 6.48, -4.1], [-0.33, 0, 0]);
put(jaw, blob(0.36, 0.28, 0.4, 1), UV2, [0, 6.68, -3.5]);
put(jaw, ball(0.15, 1), STAR, [0, 6.72, -3.7]);
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) spike(jaw, [sd * (0.28 - k * 0.04), 6.5 - k * 0.12, -3.85 - k * 0.27], [0, 1, 0.08], k === 3 ? 0.36 : 0.24, 0.06, BONE, 4);
  shard(jaw, [sd * 0.35, 6.3, -3.6], [sd * 0.6, -0.6, 0.4], 0.4, 0.09, PLATE2, null);
});

// ================= HIND LEGS: digitigrade wyvern legs, bone-plated, long talons =================
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 1.15, 3.45, 1.2], { type: 'leg', phase: sd });
  put(L, blob(0.68, 0.95, 0.85, 1), VO3, [sd * 1.3, 3.05, 1.0]);
  const pl = put(L, blob(0.25, 0.7, 0.8, 0), PLATE, [sd * 2.0, 3.2, 1.0], [0, 0, -sd * 0.15]);
  limb(L, [sd * 2.18, 3.6, 0.7], [sd * 2.2, 2.7, 1.35], 0.05, 0.04, UV, 4);
  limb(L, [sd * 1.5, 2.6, 0.9], [sd * 1.7, 1.75, 0.35], 0.58, 0.42, VO, 7); // thigh -> knee (forward)
  put(L, ball(0.42, 1), VO3, [sd * 1.7, 1.75, 0.35]);
  shard(L, [sd * 1.75, 1.8, 0.0], [0, 0.3, -1], 0.45, 0.12, BONE, null); // knee spur
  limb(L, [sd * 1.7, 1.75, 0.35], [sd * 1.65, 0.85, 1.4], 0.4, 0.3, VO3, 6); // shin -> ankle (back)
  put(L, ball(0.3, 1), VO, [sd * 1.65, 0.85, 1.4]);
  limb(L, [sd * 1.65, 0.85, 1.4], [sd * 1.6, 0.3, 0.95], 0.3, 0.3, VO, 6);
  put(L, blob(0.5, 0.28, 0.55, 1), VO2, [sd * 1.6, 0.28, 0.8]);
  [-1, 0, 1].forEach((c) => {
    limb(L, [sd * 1.6 + c * 0.25, 0.25, 0.6], [sd * 1.6 + c * 0.42, 0.22, 0.05], 0.13, 0.11, VO3, 5);
    spike(L, [sd * 1.6 + c * 0.42, 0.2, 0.0], [c * 0.3, -0.35, -1], 0.5, 0.11, CLAW, 4);
  });
  spike(L, [sd * 1.6, 0.25, 1.2], [0, -0.3, 1], 0.4, 0.09, CLAW, 4);
});

// ================= WING-ARMS: it walks on its wing knuckles; star-scattered membranes torn at the edge =================
const WTIP = {};
[-1, 1].forEach((sd) => {
  const W = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 1.15, 5.0, -0.9], { type: 'wing', sd });
  const Sh = [sd * 1.15, 5.0, -0.9], E = [sd * 2.75, 4.3, -1.65], Wr = [sd * 3.3, 0.85, -2.2];
  const tips = [[sd * 4.4, 7.5, -0.2], [sd * 5.2, 5.9, 1.3], [sd * 4.8, 3.9, 2.5], [sd * 3.6, 2.3, 3.0]];
  const att = [sd * 1.3, 3.3, 1.75]; // where the membrane meets the flank
  put(W, ball(0.55, 1), VO3, Sh);
  limb(W, Sh, E, 0.5, 0.36, VO, 7);
  put(W, blob(0.42, 0.42, 0.42, 1), PLATE, E);
  shard(W, E, [sd * 0.3, 1, -0.4], 0.75, 0.16, BONE, UV); // elbow spur
  limb(W, E, Wr, 0.36, 0.3, VO, 7);
  put(W, blob(0.2, 0.75, 0.5, 0), PLATE2, lerp(E, Wr, 0.45), [0, 0, sd * 0.1]); // forearm plate
  limb(W, lerp(E, Wr, 0.2), lerp(E, Wr, 0.7), 0.05, 0.05, UV, 4);
  put(W, blob(0.45, 0.4, 0.45, 1), VO3, Wr);
  // knuckle claws planted on the ground + a hooked thumb
  [-1, 0, 1].forEach((c) => spike(W, [Wr[0] + c * 0.22, 0.55, Wr[2] - 0.25], [c * 0.3, -0.75, -1], 0.62, 0.12, CLAW, 4));
  spike(W, [Wr[0] - sd * 0.25, 0.95, Wr[2] - 0.3], [-sd * 0.4, 0.5, -1], 0.6, 0.11, BONE, 4);
  // finger bones fanning up + back from the wrist
  tips.forEach((t, i) => {
    limb(W, Wr, t, 0.17, 0.06, VO2, 5);
    spike(W, t, [t[0] - Wr[0], t[1] - Wr[1], t[2] - Wr[2]], 0.55, 0.09, CLAW, 4);
    limb(W, lerp(Wr, t, 0.25), lerp(Wr, t, 0.9), 0.04, 0.03, UV, 3);
  });
  // membranes: torn notches between the fingers; the inner web runs to the flank
  const pts = [...tips, att];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const n = lerp(lerp(a, b, 0.5), Wr, i === pts.length - 2 ? 0.1 : 0.3);
    tri(W, Wr, a, n, i % 2 ? MEMB : MEMB2);
    tri(W, Wr, n, b, i % 2 ? MEMB2 : MEMB);
    if (i < pts.length - 2) { limb(W, a, n, 0.045, 0.04, UV, 3); limb(W, n, b, 0.045, 0.04, UV, 3); }
    const N = nrmOf(Wr, a, b);
    [0.45, 0.7].forEach((u, k) => sparkle(W, lerp(Wr, lerp(a, n, 0.4 + k * 0.4), u), [N.x, N.y, N.z], 0.12 + ((i + k) % 2) * 0.05));
  }
  tri(W, Sh, E, Wr, MEMB2); tri(W, Sh, Wr, att, MEMB); // the web from shoulder down to the flank
  const N2 = nrmOf(Sh, Wr, att);
  sparkle(W, lerp(lerp(Sh, Wr, 0.5), att, 0.3), [N2.x, N2.y, N2.z], 0.13);
  WTIP[sd] = tips[1];
});

// ================= TAIL: a long whip curling aside, ending in a three-point star blade =================
const tail = joint('Tail', [0, 3.3, 2.2], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 1.0 });
const tp = curvePts([[0, 3.45, 1.8], [0, 2.8, 3.25], [0.2, 1.9, 4.3], [0.9, 1.35, 5.3], [1.9, 1.4, 5.95], [2.7, 1.85, 6.1]], 9);
chain(tail, tp, 0.8, 0.13, VO3, 6);
tp.forEach((p, i) => {
  if (i === 0 || i > tp.length - 2) return;
  const r = 0.55 - 0.42 * (i / (tp.length - 1));
  if (i % 2) shard(tail, [p[0], p[1] + r * 0.8, p[2]], [0, 1, 0.5], 0.5 - i * 0.03, 0.12, BONE, null);
  else put(tail, ball(r * 0.35, 1), UV, [p[0], p[1] + r * 0.85, p[2]]);
});
const TT = tp[tp.length - 1];
put(tail, new T.OctahedronGeometry(0.32, 0), PLATE, TT);
[[0.6, 1, 0.3], [1, -0.2, 0.2], [0.4, -0.1, 1]].forEach((d, i) => {
  shard(tail, TT, d, 1.0 - i * 0.12, 0.22, VO2, null);
  const u = V(...d).normalize();
  spike(tail, [TT[0] + u.x * 0.15, TT[1] + u.y * 0.15, TT[2] + u.z * 0.15], d, 0.8 - i * 0.1, 0.08, i ? UV : STAR, 4);
});

// ================= SHARDS: shattered vertebrae floating above the spine (they bob) =================
const shards = joint('Shards', [0, 6.1, 0.2], { type: 'move', axis: [1, 0, 0], amp: 0.04, speed: 0.7 });
[[5.95, -0.55, 0.95], [6.0, 0.25, 0.85], [5.65, 1.0, 0.7], [5.15, 1.7, 0.55]].forEach(([y, z, l], i) => {
  put(shards, new T.OctahedronGeometry(0.28 - i * 0.03, 0), PLATE, [0, y, z]);
  shard(shards, [0, y + 0.15, z], [0, 1, 0.45], l, 0.2, BONE, UV);
  [-1, 1].forEach((sd) => shard(shards, [sd * 0.15, y, z], [sd, 0.35, 0.25], l * 0.6, 0.12, PLATE2, null));
  put(shards, ball(0.1, 1), UV2, [0, y - 0.3, z]);
});

// ================= SINGULARITY: a tiny black hole over its back, blazing accretion ring + debris (spins) =================
const SG = [0, 8.7, 2.3];
const sing = joint('Singularity', SG, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.4 });
put(sing, ball(0.62, 2), HOLE, SG);
const disk = new T.TorusGeometry(1.15, 0.16, 4, 20); disk.rotateX(Math.PI / 2 - 0.35); disk.rotateZ(0.2);
put(sing, disk, GOLD, SG);
const disk2 = new T.TorusGeometry(0.82, 0.1, 4, 18); disk2.rotateX(Math.PI / 2 - 0.35); disk2.rotateZ(0.2);
put(sing, disk2, STAR, SG);
const disk3 = new T.TorusGeometry(1.48, 0.07, 4, 22); disk3.rotateX(Math.PI / 2 - 0.35); disk3.rotateZ(0.2);
put(sing, disk3, GOLD2, SG);
const lens = new T.TorusGeometry(0.72, 0.07, 4, 16); // the bent light ring round the hole
put(sing, lens, UV2, SG);
for (let k = 0; k < 5; k++) {
  const a = (k / 5) * Math.PI * 2 + 0.4, R = 2.05 + (k % 2) * 0.25;
  const p = [SG[0] + Math.cos(a) * R, SG[1] + Math.sin(a * 2) * 0.3, SG[2] + Math.sin(a) * R];
  put(sing, new T.OctahedronGeometry(0.22 + (k % 2) * 0.06, 0), k % 2 ? PLATE : VO2, p, [a, a * 0.7, 0]);
  put(sing, ball(0.08, 0), k % 2 ? GOLD : STAR, [p[0], p[1] + 0.28, p[2]]);
}

// ================= VFX =================
fx('Jaw', [0, 6.4, -4.6], 'flame', { color: 0x7a5cff, color2: 0xe8f4ff, rate: 16, size: [0.5, 0.06], speed: [1.2, 2.2], spread: 15, accel: [0, 0.4, -1.2], light: 6 });
fx('Singularity', SG, 'souls', { color: 0xffc35a, color2: 0x7a5cff, rate: 9, speed: [0.3, 0.7], accel: [0, 0.5, 0], light: 7 });
fx('body', RF, 'stars', { color: 0xe8f4ff, color2: 0xb46bff, rate: 8, light: 5 });
fx('body', [0, 4.0, 0.2], 'aura', { color: 0x5a3aff, color2: 0x0c0830, rate: 4, onPart: true });
fx('WingN', WTIP[-1], 'stars', { color: 0xe8f4ff, color2: 0x7a5cff, rate: 6 });
fx('WingP', WTIP[1], 'stars', { color: 0xe8f4ff, color2: 0x7a5cff, rate: 6 });

// ================= ITS OWN TRICKS =================
act('Void Breath', 2.6, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0.5, t1: 2.5 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 0.8, t0: 0.8, t1: 2.4 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0.4, t1: 2.5 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'hold', t0: 0.4, t1: 2.5 },
  { p: 'Singularity', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.6 },
]);
act('Event Horizon', 2.8, [
  { p: 'body', k: 'lift', a: 1.8, c: 'hold', t0: 0, t1: 2.8 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -1.0, c: 'hold', t0: 0, t1: 2.7 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 1.0, c: 'hold', t0: 0, t1: 2.7 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'wave', f: 1.6, t0: 0.4, t1: 2.5 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.35, c: 'wave', f: 1.6, t0: 0.4, t1: 2.5 },
  { p: 'Singularity', k: 'lift', a: 1.6, c: 'bump', t0: 0, t1: 2.8 },
  { p: 'Singularity', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.8 },
  { p: 'Shards', k: 'lift', a: 0.9, c: 'bump', t0: 0.2, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.3, t1: 2.6 },
]);
act('Wing Eclipse', 2.2, [
  { p: 'WingN', k: 'rot', ax: [0, 1, 0], a: 1.0, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'WingP', k: 'rot', ax: [0, 1, 0], a: -1.0, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.2 },
]);
act('Rift Roar', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0.2, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.09, c: 'wave', f: 9, t0: 0.5, t1: 2.0 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 4, t0: 0, t1: 2.4 },
  { p: 'Shards', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'wave', f: 6, t0: 0.5, t1: 2.0 },
]);
// ==== MODEL END
