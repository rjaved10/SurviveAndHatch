// META {"name":"Thunder Ram","rarity":"Mythic","egg":"Storm","anim":"Unicorn","accent":"#ffe95a","bg":"#161a28","cam":[0,3.6,16],"look":[0,2.9,0]}
// ==== MODEL START
// THUNDER RAM: a chunky ram of puffy storm-cloud wool with a dark slate face, big amber eyes and a soft muzzle.
// Huge curled ridged horns split by glowing lightning cracks, a storm-iron forehead plate with a glowing bolt
// rune, iron pauldrons + chest plate cracked with light, glowing cracks down its dark legs, and its own little
// thundercloud floating and turning above its back, dripping lightning.
const WOOL = S(0xb4bdd4), WOOL2 = S(0x96a1bd), WOOL3 = S(0x7d88a6), FACE = S(0x585d72), FACE2 = S(0x474b5e), MUZ = S(0xc3c7d4);
const HORN = S(0x6e5242), HORN2 = S(0x4d3a2f), IRON = S(0x5d6784), IRON2 = S(0x434b66), LEG = S(0x3b3e4e), HOOF = S(0x26272f);
const STORM = S(0x4c5370), STORM2 = S(0x3a3f58), BOLT = G(0xffe95a), ARC = G(0x9ff3ff);
// a little helper: a lightning zig-zag from a to b (n kinks, sideways wobble w along side)
const zig = (parent, a, b, n, w, side, mat, r) => {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, k = (i === 0 || i === n) ? 0 : (i % 2 ? 1 : -1) * w;
    pts.push([a[0] + (b[0] - a[0]) * u + side[0] * k, a[1] + (b[1] - a[1]) * u + side[1] * k, a[2] + (b[2] - a[2]) * u + side[2] * k]);
  }
  chain(parent, pts, r, r * 0.6, mat, 4);
};
// BODY: a woolly core covered in cloud puffs
const BC = [0, 2.75, 0.35], BR = [1.35, 1.12, 1.85];
put(root, blob(BR[0], BR[1], BR[2], 2), WOOL, BC);
sphereDirs(46).forEach((d, i) => {
  if (d[1] < -0.5) return;
  const p = [BC[0] + d[0] * BR[0] * 0.9, BC[1] + d[1] * BR[1] * 0.9, BC[2] + d[2] * BR[2] * 0.9];
  const r = 0.46 + ((i * 7) % 5) * 0.04;
  put(root, blob(r, r * 0.9, r, 1), i % 3 === 0 ? WOOL2 : WOOL, p);
});
// a few lightning crackles across the wool
[[0.95, 0.55, -0.2], [-0.95, 0.55, 0.5], [0.7, 0.7, 1.1], [-0.6, 0.75, -0.6]].forEach(([x, y, z]) => {
  const d = V(x, y, z).normalize();
  const a = [BC[0] + d.x * (BR[0] + 0.32), BC[1] + d.y * (BR[1] + 0.3), BC[2] + d.z * (BR[2] + 0.3)];
  zig(root, a, [a[0], a[1] - 0.55, a[2] + 0.2], 3, 0.12, [0, 0, 1], BOLT, 0.06);
});
// neck with a wool collar
limb(root, [0, 3.0, -1.0], [0, 3.6, -1.65], 0.72, 0.6, WOOL2, 8);
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2;
  put(root, blob(0.36, 0.32, 0.34, 1), k % 2 ? WOOL : WOOL2, [Math.cos(a) * 0.68, 3.3 + Math.sin(a) * 0.6, -1.35 - Math.sin(a) * 0.15]);
}
// fluffy tail
put(root, blob(0.36, 0.34, 0.32, 1), WOOL, [0, 3.2, 2.3]);
put(root, blob(0.24, 0.22, 0.22, 1), WOOL2, [0, 3.05, 2.55]);
// IRON ARMOUR: pauldrons on the shoulders + a chest plate, all cracked with glowing light
[-1, 1].forEach((sd) => {
  const pc = [sd * 1.22, 3.05, -0.85];
  const pd = put(root, blob(0.62, 0.48, 0.66, 1), IRON, pc);
  pd.rotation.set(0, 0, -sd * 0.55);
  const rim = put(root, blob(0.66, 0.12, 0.7, 1), IRON2, [sd * 1.36, 2.82, -0.85]);
  rim.rotation.set(0, 0, -sd * 0.55);
  spike(root, [sd * 1.35, 3.35, -0.85], [sd * 0.7, 1, 0], 0.55, 0.16, IRON2, 5);
  zig(root, [sd * 1.5, 3.25, -1.25], [sd * 1.75, 2.8, -0.5], 4, 0.1, [0, 0, 1], BOLT, 0.05);
});
put(root, blob(0.78, 0.62, 0.28, 1), IRON, [0, 2.45, -1.58], [0.25, 0, 0]);
put(root, blob(0.55, 0.45, 0.22, 1), IRON2, [0, 2.48, -1.66], [0.25, 0, 0]);
zig(root, [0.05, 2.85, -1.86], [-0.05, 2.1, -1.74], 3, 0.15, [1, 0, 0], BOLT, 0.07);
// HEAD (nods): slate face, pale muzzle, big amber eyes, forehead plate, the great curled horns
const head = joint('Head', [0, 3.35, -1.45], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.5 });
const HC = [0, 3.75, -2.0];
put(head, blob(1.0, 0.94, 0.98, 2), FACE, HC);
put(head, blob(0.6, 0.48, 0.58, 1), MUZ, [0, 3.36, -2.68]);
put(head, blob(0.2, 0.12, 0.1, 1), P(0x22232c), [0, 3.55, -3.22]);
const smile = new T.TorusGeometry(0.1, 0.028, 4, 10, Math.PI);
smile.rotateZ(Math.PI);
[-1, 1].forEach((sd) => put(head, smile, P(0x2a2a33), [sd * 0.09, 3.2, -3.18]));
[-1, 1].forEach((sd) => {
  const n = V(sd * 0.5, 0.05, -1).normalize();
  const e = eye(head, [sd * 0.45, 3.92, -2.86], [n.x, n.y, n.z], 0.36, 0xe0901a);
  const pu = new T.Mesh(blob(0.15, 0.17, 0.08, 1), P(0x1a1420));
  pu.position.set(0, -0.02, 0.1);
  e.add(pu);
  const ck = put(head, flat(0.16, 0.05, 0.12, 1), P(0xff8fa6), [sd * 0.72, 3.45, -2.6]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.7, -0.1, -0.7).normalize());
  // a determined little brow
  put(head, box(0.32, 0.07, 0.08), FACE2, [sd * 0.46, 4.36, -2.74], [0.3, 0, sd * 0.25]);
});
// forehead wool tuft + storm-iron plate with a glowing bolt rune
put(head, blob(0.5, 0.3, 0.36, 1), WOOL, [0, 4.62, -1.72]);
put(head, blob(0.46, 0.36, 0.16, 1), IRON, [0, 4.42, -2.62], [-0.65, 0, 0]);
zig(head, [0.02, 4.64, -2.66], [-0.02, 4.2, -2.88], 3, 0.1, [1, 0, 0], BOLT, 0.055);
// the horns: a shrinking spiral flaring out from the top of the head (up, back, down, forward round the cheek),
// ridged, with glowing lightning cracks and a crackling glowing tip
[-1, 1].forEach((sd) => {
  const pts = [], N = 16, C = [HC[1] + 0.05, HC[2] + 0.45], a0 = -0.41, R0 = 0.88;
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = a0 + t * Math.PI * 2 * 0.72, R = R0 * (1 - 0.42 * t);
    pts.push([sd * (0.38 + 0.95 * Math.sqrt(t)), C[0] + R * Math.cos(a), C[1] + R * Math.sin(a)]);
  }
  const rad = (i) => 0.38 - 0.26 * (i / N);
  chain(head, pts, 0.38, 0.12, HORN, 7);
  for (let i = 2; i < N; i += 2) {
    const d = V(pts[i + 1][0] - pts[i - 1][0], pts[i + 1][1] - pts[i - 1][1], pts[i + 1][2] - pts[i - 1][2]).normalize();
    const rg = put(head, new T.TorusGeometry(rad(i) - 0.01, 0.045, 5, 10), HORN2, pts[i]);
    rg.quaternion.setFromUnitVectors(V(0, 0, 1), d);
  }
  // glowing cracks on the outer face of the horn
  [[3, 5], [7, 9], [11, 13]].forEach(([i0, i1]) => {
    const a = [pts[i0][0] + sd * (rad(i0) - 0.03), pts[i0][1], pts[i0][2]];
    const b = [pts[i1][0] + sd * (rad(i1) - 0.03), pts[i1][1], pts[i1][2]];
    zig(head, a, b, 3, 0.08, [0, 1, 0], BOLT, 0.05);
  });
  put(head, ball(0.15, 1), ARC, pts[N]);
});
// LEGS: dark legs with glowing cracks, iron knee guards, heavy hooves
[[-0.95, 'F'], [1.55, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.72;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 1.75, z], { type: 'leg', phase: sd });
    limb(L, [x, 1.95, z], [x, 0.4, z], 0.34, 0.27, LEG, 7);
    put(L, blob(0.3, 0.26, 0.18, 1), IRON, [x, 1.05, z - 0.26]);
    put(L, new T.CylinderGeometry(0.32, 0.38, 0.42, 8), HOOF, [x, 0.21, z - 0.03]);
    zig(L, [x + sd * 0.31, 1.65, z], [x + sd * 0.28, 0.55, z], 3, 0.08, [0, 0, 1], BOLT, 0.05);
  });
});
// THE THUNDERCLOUD: floats above its back, turning slowly, three lightning bolts crackling underneath
const CL = [0, 5.1, 0.55];
const cloud = joint('Cloud', CL, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.1 });
put(cloud, blob(0.62, 0.42, 0.6, 1), STORM, CL);
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2;
  put(cloud, blob(0.42, 0.34, 0.4, 1), k % 2 ? STORM : STORM2, [CL[0] + Math.cos(a) * 0.62, CL[1] - 0.05 + (k % 2) * 0.1, CL[2] + Math.sin(a) * 0.62]);
}
put(cloud, blob(0.4, 0.36, 0.4, 1), STORM, [CL[0] + 0.15, CL[1] + 0.35, CL[2] - 0.1]);
[0.5, 2.6, 4.7].forEach((a) => {
  const s = [CL[0] + Math.cos(a) * 0.55, CL[1] - 0.25, CL[2] + Math.sin(a) * 0.55];
  zig(cloud, s, [s[0] * 1.2, s[1] - 0.55, s[2] + Math.sin(a) * 0.12], 3, 0.12, [Math.sin(a), 0, -Math.cos(a)], BOLT, 0.07);
});
const halo = new T.TorusGeometry(1.15, 0.04, 4, 24);
halo.rotateX(Math.PI / 2);
put(cloud, halo, ARC, [CL[0], CL[1] - 0.05, CL[2]]);
[0, 2.09, 4.19].forEach((a) => put(cloud, ball(0.11, 1), ARC, [CL[0] + Math.cos(a) * 1.15, CL[1] - 0.05, CL[2] + Math.sin(a) * 1.15]));
// (everything but the legs was drawn 0.4 higher: lower it onto the shorter legs)
const DROP = 0.4;
root.children.forEach((o) => { if (!o.userData.joint) o.position.y -= DROP; });
parts.forEach((pt) => { if (!pt.name.startsWith('Leg')) { pt.g.position.y -= DROP; pt.g.userData.joint = [pt.g.userData.joint[0], pt.g.userData.joint[1] - DROP, pt.g.userData.joint[2]]; } });
// ---- ITS OWN TRICKS
act('Thunder Headbutt', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 0.9 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.28, c: 'bump', t0: 0.85, t1: 1.45 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.85, t1: 1.5 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0.8, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 1.3, t1: 2.0 },
  { p: 'Cloud', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0.6, t1: 2.0 },
]);
act('Storm Stomp', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'bump', t0: 1.05, t1: 1.95 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 1.05, t1: 1.95 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 1.05, t1: 1.95 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 1.05, t1: 1.95 },
  { p: 'Cloud', k: 'lift', a: 0.5, c: 'bump', t0: 0.2, t1: 2.1 },
]);
act('Cloud Burst', 2.0, [
  { p: 'Cloud', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'Cloud', k: 'lift', a: 0.9, c: 'bump', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.04, c: 'wave', f: 10, t0: 0.4, t1: 1.8 },
]);
act('Horn Shake', 1.6, [
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.28, c: 'wave', f: 3.5, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.12, c: 'wave', f: 3.5, t0: 0, t1: 1.6 },
]);
// ==== MODEL END
