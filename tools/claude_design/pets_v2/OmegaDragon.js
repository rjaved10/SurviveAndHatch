// META {"name":"Omega Dragon","rarity":"Mythic","egg":"Secret","anim":"Dragon","accent":"#1aff6a","bg":"#070c09","cam":[12,7.5,-15],"look":[0,3.2,-0.6]}
// ==== MODEL START
// OMEGA DRAGON v3 (Mythic, menacing) - BLOCK BUILT (BLOCK_GUIDE.md, strong-pet rules). A stalking bone-sentinel dragon,
// low and broad, its long block neck held low and forward like a predator about to strike. Obsidian-green hide (chest /
// barrel / hips) under ivory bone armour plates split by glowing toxic-emerald crack slabs, bone spires down its spine.
// A long wedge crocodile skull under a bone mask, narrow emerald slit eyes under bone brows, a gaping jaw of bone fang
// spires with a burning green throat, and behind the head its signature: a horseshoe OMEGA CROWN of bone blocks with
// radiating horns. Wings that are fans of long flat bone blades with glowing edges, proud shoulder / haunch blocks over
// bone-greaved legs with black hooked claws, a long plated tail ending in a three-pronged bone spear, and a floating
// Omega sigil turning above its back.
const HIDE = S(0x1a2420), HIDE2 = S(0x10171a), HIDE3 = S(0x24302a), BONE = S(0xd6ccb4), BONE2 = S(0xa89c80), BONE3 = S(0x7a705a);
const OBS = S(0x18181d), CLAW = S(0x0d0d10), DARK = P(0x050806);
const GRN = G(0x1aff6a), GRN2 = G(0x9dffbf), HOT = G(0xe6ffee);
const DIA = [Math.PI / 4, 0, Math.PI / 4];
// a SPIRE: n stacked blocks shrinking along dir from base p (a stepped brick taper: spikes, horns, claws, fangs)
const spire = (parent, mat, p, w, h, dir, n) => {
  const g = new T.Group(); const q = loc(parent, p);
  g.position.set(q[0], q[1], q[2]);
  g.quaternion.setFromUnitVectors(V(0, 1, 0), V(dir[0], dir[1], dir[2]).normalize());
  parent.add(g);
  const k = n || 4;
  for (let i = 0; i < k; i++) {
    const m = new T.Mesh(box(w * (1 - i / k), h / k + 0.02, w * (1 - i / k)), mat);
    m.position.set(0, (i + 0.5) * h / k, 0); g.add(m);
  }
  return g;
};
const seg = (parent, a, b, w, h, mat) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, h, d.length() + Math.min(w, h) * 0.5), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
};
const crack = (parent, pts, r) => { for (let i = 0; i < pts.length - 1; i++) seg(parent, pts[i], pts[i + 1], r || 0.09, r || 0.09, GRN); };
// ---- BODY: broad chest, barrel, hips - low and heavy
put(root, box(2.9, 2.4, 2.0), HIDE, [0, 2.85, -0.75]);
put(root, box(2.5, 2.1, 1.6), HIDE, [0, 2.6, 0.75]);
put(root, box(2.3, 2.1, 1.2), HIDE3, [0, 2.7, 1.75]);
put(root, box(2.0, 0.25, 3.6), HIDE2, [0, 1.6, 0.3]);
for (let k = 0; k < 5; k++) put(root, box(1.6 - k * 0.06, 0.1, 0.38), BONE3, [0, 1.44, -0.9 + k * 0.55]); // belly bone bands
// DORSAL BONE ARMOUR: overlapping plates down the spine, green cracks, a bone spire from each
[[-1.3, 4.1, 1.0], [-0.5, 4.0, 0.95], [0.3, 3.75, 0.9], [1.1, 3.8, 0.85], [1.9, 3.7, 0.8]].forEach(([z, y, w], i) => {
  put(root, box(w * 2, 0.35, 0.7), i % 2 ? BONE : BONE2, [0, y, z], [0.25, 0, 0]);
  crack(root, [[-w * 0.7, y + 0.16, z + 0.05], [0, y + 0.22, z - 0.1], [w * 0.7, y + 0.16, z + 0.05]], 0.07);
  spire(root, BONE, [0, y + 0.1, z], 0.4, 0.95 - i * 0.08, [0, 1, 0.55], 3);
  [-1, 1].forEach((sd) => spire(root, BONE2, [sd * w * 0.8, y, z], 0.24, 0.5, [sd * 0.8, 0.8, 0.4], 3));
});
// bone shoulder plates + hip plates, cracked
[-1, 1].forEach((sd) => {
  put(root, box(0.75, 0.7, 1.2), BONE, [sd * 1.45, 3.65, -0.85], [0, 0, -sd * 0.45]);
  crack(root, [[sd * 1.82, 3.75, -1.3], [sd * 1.88, 3.5, -0.9], [sd * 1.8, 3.35, -0.45]], 0.08);
  for (let k = 0; k < 3; k++) spire(root, BONE2, [sd * (1.6 + k * 0.05), 3.9 - k * 0.12, -1.2 + k * 0.4], 0.3, 0.75 - k * 0.12, [sd * 0.75, 1, 0.2 + k * 0.1], 3);
  put(root, box(0.6, 0.6, 0.85), BONE2, [sd * 1.2, 3.55, 1.8], [0, 0, -sd * 0.35]);
  spire(root, BONE3, [sd * 1.42, 3.75, 1.85], 0.24, 0.5, [sd * 0.8, 0.9, 0.4], 3);
});
// the long low neck, bone plates on top
const NK = [[0, 3.4, -1.5], [0, 3.95, -2.4], [0, 3.9, -3.2]];
seg(root, NK[0], NK[1], 1.6, 1.6, HIDE3);
seg(root, NK[1], NK[2], 1.35, 1.35, HIDE3);
NK.slice(1).forEach((p, i) => {
  put(root, box(1.0, 0.3, 0.75), BONE2, [p[0], p[1] + 0.75 - i * 0.1, p[2]], [0.3, 0, 0]);
  spire(root, BONE, [p[0], p[1] + 0.85 - i * 0.1, p[2]], 0.26, 0.5, [0, 1, 0.6], 3);
});
// ---- TAIL: long, plated, ending in a three-pronged bone spear
const tail = joint('Tail', [0, 2.7, 2.5], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 1.3 });
const tp = [[0, 2.75, 2.3], [0, 2.4, 3.6], [0.4, 1.6, 4.7], [0.2, 0.9, 5.8], [-0.3, 0.6, 6.7]];
for (let i = 0; i < tp.length - 1; i++) {
  const w = 1.1 - i * 0.2;
  seg(tail, tp[i], tp[i + 1], w, w, i % 2 ? HIDE3 : HIDE);
  put(tail, box(w * 0.75, 0.2, 0.55), BONE2, [tp[i + 1][0], tp[i + 1][1] + w * 0.5, tp[i + 1][2]]);
  spire(tail, BONE, [tp[i + 1][0], tp[i + 1][1] + w * 0.55, tp[i + 1][2]], 0.22, 0.5 - i * 0.05, [0, 1, 0.4], 3);
}
const TT = tp[tp.length - 1], TD = V(TT[0] - tp[tp.length - 2][0], TT[1] - tp[tp.length - 2][1], TT[2] - tp[tp.length - 2][2]).normalize();
put(tail, box(0.5, 0.5, 0.5), BONE2, TT, DIA);
spire(tail, BONE, TT, 0.36, 1.3, [TD.x, TD.y, TD.z], 4);
[-1, 1].forEach((sd) => spire(tail, BONE, TT, 0.24, 0.8, [TD.x + sd * 0.7, TD.y + 0.2, TD.z], 3));
seg(tail, TT, [TT[0] + TD.x * 0.9, TT[1] + TD.y * 0.9, TT[2] + TD.z * 0.9], 0.4, 0.07, GRN);
// ---- LEGS: shoulder / haunch blocks PROUD of the body, bone greaves, wide stance, black hooked claws
[[-0.95, 'F'], [1.75, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * (fb === 'F' ? 1.5 : 1.3), xf = sd * (fb === 'F' ? 1.6 : 1.45), zk = z + (fb === 'B' ? 0.2 : -0.1);
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 3.2, z], { type: 'leg', phase: sd });
    put(L, box(0.8, 1.2, 0.95), HIDE3, [x, 2.6, z]); // shoulder / haunch block: well proud of the body side
    put(L, box(0.72, 1.1, 0.72), HIDE, [xf, 1.6, zk]);
    put(L, box(0.5, 0.5, 0.2), BONE2, [xf, 1.65, zk + (fb === 'B' ? 0.42 : -0.42)]); // knee cap
    spire(L, BONE, [xf, 1.75, zk + (fb === 'B' ? 0.5 : -0.5)], 0.22, 0.5, fb === 'B' ? [0, 0.4, 1] : [0, 0.4, -1], 3);
    put(L, box(0.66, 0.9, 0.66), HIDE, [xf, 0.75, z - 0.05]);
    put(L, box(0.84, 0.55, 0.84), BONE, [xf, 0.8, z - 0.05]); // greave
    crack(L, [[xf, 1.02, z - 0.49], [xf + sd * 0.1, 0.8, z - 0.5], [xf, 0.58, z - 0.49]], 0.07);
    put(L, box(0.95, 0.35, 1.15), HIDE2, [xf, 0.18, z - 0.2]); // foot
    [-0.3, 0, 0.3].forEach((c) => spire(L, CLAW, [xf + c, 0.2, z - 0.72], 0.2, 0.45, [c * 0.3, -0.45, -1], 3));
  });
});
// ---- WINGS: fans of long flat bone blades with glowing edges, half raised
[-1, 1].forEach((sd) => {
  const W = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 1.25, 3.95, -0.55], { type: 'wing', sd });
  const gm = new T.Group(); gm.scale.x = sd; W.add(gm);
  const g = new T.Group(); g.rotation.set(0.1, -0.55, 0.2); gm.add(g); // built for +X
  const S0 = [0, 0, 0], E = [1.6, 1.4, 0.2], Wr = [3.1, 2.3, 0.4];
  seg(g, S0, E, 0.6, 0.5, HIDE3); seg(g, E, Wr, 0.5, 0.4, HIDE3);
  put(g, box(0.7, 0.7, 0.7), BONE, E); put(g, box(0.6, 0.6, 0.6), BONE, Wr);
  spire(g, BONE, Wr, 0.3, 0.85, [0.3, 1, -0.2], 3); // wrist horn
  spire(g, BONE2, E, 0.24, 0.55, [-0.1, 1, -0.2], 3);
  for (let k = 0; k < 7; k++) {
    const u = k / 6;
    const base = [Wr[0] * (1 - u * 0.75), Wr[1] * (1 - u * 0.7), Wr[2] * (1 - u * 0.5)];
    const a = 0.55 - u * 1.85, d = V(Math.cos(a), Math.sin(a), 0.35 + u * 0.5).normalize();
    const len = 3.6 - Math.abs(u - 0.25) * 1.9;
    const at = (t, s) => [base[0] + d.x * len * t + s[0], base[1] + d.y * len * t + s[1], base[2] + d.z * len * t + s[2]];
    seg(g, at(0.05, [0, 0, 0]), at(0.6, [0, 0, 0]), 0.1, 0.5, k % 2 ? BONE2 : BONE);
    seg(g, at(0.6, [0, 0, 0]), at(0.88, [0, 0, 0]), 0.08, 0.32, k % 2 ? BONE2 : BONE);
    spire(g, k % 2 ? BONE2 : BONE, at(0.9, [0, 0, 0]), 0.16, len * 0.12, [d.x, d.y, d.z], 2);
    const sv = new T.Vector3().crossVectors(d, V(0, 0, 1)).normalize();
    seg(g, at(0.12, [sv.x * 0.24, sv.y * 0.24, 0]), at(0.8, [sv.x * 0.14, sv.y * 0.14, 0]), 0.07, 0.07, GRN); // glowing edge
  }
  put(g, box(1.8, 1.1, 0.1), HIDE2, [1.6, 1.15, 0.3], [0, 0, 0.6]); // membrane web at the root of the fan
});
// ---- HEAD: long wedge skull, bone mask, slit eyes, gaping jaw, the OMEGA CROWN
const head = joint('Head', [0, 3.9, -3.2], { type: 'move', axis: [0, 1, 0], amp: 0.1, speed: 0.9 });
put(head, box(1.6, 1.3, 1.9), HIDE3, [0, 4.15, -3.95]); // skull
put(head, box(1.15, 0.8, 1.9), HIDE, [0, 3.95, -5.0]); // long upper snout
put(head, box(1.0, 0.2, 1.7), BONE, [0, 4.45, -4.6], [-0.12, 0, 0]); // the bone mask
put(head, box(0.6, 0.16, 0.9), BONE2, [0, 4.4, -5.45], [-0.2, 0, 0]);
crack(head, [[0, 4.6, -3.95], [0.12, 4.58, -4.4], [-0.1, 4.52, -4.9], [0, 4.46, -5.3]], 0.08);
put(head, box(1.0, 0.34, 1.9), HIDE2, [0, 3.3, -4.75], [-0.28, 0, 0]); // dropped lower jaw
put(head, box(0.7, 0.14, 1.2), GRN, [0, 3.55, -4.7], [-0.16, 0, 0]); // green glow in the open maw
put(head, box(0.9, 0.6, 0.8), HOT, [0, 3.65, -4.0]); // burning throat
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 5; k++) {
    spire(head, BONE, [sd * (0.48 - k * 0.05), 3.58, -4.3 - k * 0.32], k === 1 ? 0.18 : 0.13, k === 1 ? 0.5 : 0.3, [0, -1, -0.08], 2);
    spire(head, BONE, [sd * (0.42 - k * 0.05), 3.4 - k * 0.09, -4.3 - k * 0.3], 0.11, 0.26, [0, 1, 0], 2);
  }
  put(head, box(0.18, 0.08, 0.12), GRN2, [sd * 0.22, 4.12, -5.95], [0, 0, -sd * 0.4]); // nostril slits
  // narrow emerald slit eyes on the skull sides under bone brows
  put(head, box(0.05, 0.28, 0.62), DARK, [sd * 0.81, 4.35, -4.5], [-0.3, 0, 0]);
  put(head, box(0.06, 0.1, 0.52), GRN, [sd * 0.83, 4.35, -4.5], [-0.3, 0, 0]);
  put(head, box(0.06, 0.05, 0.22), HOT, [sd * 0.85, 4.35, -4.55], [-0.3, 0, 0]);
  put(head, box(0.3, 0.18, 0.75), BONE2, [sd * 0.78, 4.58, -4.5], [-0.45, 0, 0]);
  put(head, box(0.4, 0.8, 0.9), BONE2, [sd * 0.85, 3.95, -3.6], [0, 0, -sd * 0.25]); // cheek plates
  spire(head, BONE, [sd * 1.0, 3.7, -3.5], 0.26, 0.6, [sd, -0.3, 0.5], 3);
});
// THE OMEGA CROWN: a horseshoe of bone blocks behind the head, open at the bottom, flared feet + radiating horns
const OC = [0, 4.75, -3.35], OR = 1.25;
const arc = [];
for (let i = 0; i <= 12; i++) {
  const a = -0.85 + (i / 12) * (Math.PI + 1.7);
  arc.push([OC[0] + Math.cos(a) * OR, OC[1] + Math.sin(a) * OR, OC[2] + 0.08 * Math.sin(a)]);
}
for (let i = 0; i < arc.length - 1; i++) {
  seg(head, arc[i], arc[i + 1], 0.42, 0.42, i % 2 ? BONE2 : BONE);
  seg(head, [arc[i][0] * 0.8, OC[1] + (arc[i][1] - OC[1]) * 0.8, arc[i][2] - 0.12], [arc[i + 1][0] * 0.8, OC[1] + (arc[i + 1][1] - OC[1]) * 0.8, arc[i + 1][2] - 0.12], 0.1, 0.1, GRN);
}
[-1, 1].forEach((sd) => {
  const e = sd < 0 ? arc[arc.length - 1] : arc[0];
  seg(head, e, [e[0] + sd * 0.75, e[1] - 0.12, e[2] + 0.1], 0.38, 0.3, BONE);
  spire(head, BONE2, [e[0] + sd * 0.85, e[1] - 0.12, e[2] + 0.1], 0.26, 0.45, [sd, 0.15, 0.2], 3);
});
arc.forEach((p, i) => {
  if (i % 2 || i === 0 || i === 12) return;
  spire(head, i === 6 ? BONE : BONE2, p, 0.3, 0.85 + (i === 6 ? 0.5 : 0), [p[0] - OC[0], p[1] - OC[1], 0.35], 3);
});
put(head, box(0.36, 0.36, 0.36), HOT, [OC[0], OC[1] + OR, OC[2] - 0.25], DIA);
// ---- THE SIGIL: a floating block omega emblem turning above its back
const SC = [0, 6.5, 0.2];
const sig = joint('Sigil', SC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.2 });
const om = [];
for (let i = 0; i <= 10; i++) { const a = -Math.PI * 0.275 + (i / 10) * Math.PI * 1.55 + Math.PI * 0.0; om.push([SC[0] + Math.cos(a - Math.PI * 0.5 + Math.PI) * 0.9, SC[1] + Math.sin(a - Math.PI * 0.5 + Math.PI) * 0.9, SC[2]]); }
for (let i = 0; i < om.length - 1; i++) {
  seg(sig, om[i], om[i + 1], 0.26, 0.26, GRN);
  seg(sig, [om[i][0], om[i][1], om[i][2] + 0.2], [om[i + 1][0], om[i + 1][1], om[i + 1][2] + 0.2], 0.36, 0.36, OBS);
}
[-1, 1].forEach((sd) => put(sig, box(0.6, 0.2, 0.2), GRN, [SC[0] + sd * 0.75, SC[1] - 0.72, SC[2]]));
for (let k = 0; k < 3; k++) {
  const a = (k / 3) * Math.PI * 2 + 0.5;
  spire(sig, BONE, [SC[0] + Math.cos(a) * 1.7, SC[1] - 0.3, SC[2] + Math.sin(a) * 1.7], 0.28, 0.8, [0, 1, 0], 3);
  put(sig, box(0.2, 0.2, 0.2), GRN2, [SC[0] + Math.cos(a) * 1.7, SC[1] - 0.3, SC[2] + Math.sin(a) * 1.7], DIA);
}
// ---- VFX
fx('Head', [0, 3.55, -5.4], 'flame', { rate: 14, size: [0.45, 0.05], color: 0x1aff6a, color2: 0xc8ffd8, light: 6 });
fx('body', [0, 3.9, 0.3], 'embers', { onPart: true, rate: 12, color: 0x1aff6a, color2: 0xb0ffc8 });
fx('Sigil', SC, 'stars', { rate: 6, color: 0x9dffbf, color2: 0x1aff6a, light: 4 });
fx('body', [0, 2.0, 0.3], 'smoke', { rate: 5, color: 0x1e2a24, color2: 0x0a0f0c });
// ---- ITS OWN TRICKS
act('Omega Roar', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 10, t0: 0.4, t1: 2.0 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Sigil', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Sigil', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 2.4 },
]);
act('Stalking Pounce', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'hold', t0: 0, t1: 0.8 },
  { p: 'body', k: 'lift', a: -0.35, c: 'hold', t0: 0, t1: 0.8 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0, t1: 0.8 },
  { p: 'body', k: 'lift', a: 1.6, c: 'bump', t0: 0.75, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.75, t1: 1.6 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0.8, t1: 1.6 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0.8, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 1.55, t1: 2.0 },
]);
act('Blade Wing Spread', 2.0, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -1.0, c: 'hold', t0: 0, t1: 1.9 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 1.0, c: 'hold', t0: 0, t1: 1.9 },
  { p: 'WingN', k: 'rot', ax: [0, 1, 0], a: -0.5, c: 'hold', t0: 0.2, t1: 1.9 },
  { p: 'WingP', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'hold', t0: 0.2, t1: 1.9 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 1.9 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 1.9 },
]);
act('Spear Tail Sweep', 1.8, [
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.9, c: 'wave', f: 1.2, t0: 0, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: -0.35, c: 'wave', f: 1.2, t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 1.2, t0: 0, t1: 1.8 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0.3, t1: 1.2 },
]);
// ==== MODEL END
