// META {"name":"Ghost Lantern","rarity":"Cosmic","egg":"Shadow","anim":"Ghost","accent":"#c45cff","bg":"#140f22","cam":[0,4.4,16],"look":[0,3.8,0]}
// ==== MODEL START
// GHOST LANTERN: a tall soft lavender bean of a ghost with a curl on top, big glossy eyes, worried little brows,
// rosy cheeks and a tiny cat "w" mouth. It holds up an old brass + iron lantern with a purple ghost-flame in
// one mitten, a chain draped from that hand across its tummy to the other. Its lower sheet fades into a starry
// galaxy and ends in two stubby wisps and a curling tail. Cosmic flair: a flickering flame halo, glowing stars
// and broken spectral chains orbit it. It hovers (lowest point above 1.2).
const LAV = S(0xb8a3ff), LAV2 = S(0x9f88f2), LAV3 = S(0x7f66da), LAV4 = S(0x6249bb), LAV5 = S(0x47339a);
const IRON = S(0x3d3647), IRON2 = S(0x2a2533), BRASS = S(0xa8833f), BRASS2 = S(0x7d5f2a), GLASS = P(0xd6c2ff);
const FL = G(0xb24dff), FL2 = G(0xe39bff), STAR = G(0x8fe8ff), PINKG = G(0xff8fd8);
// ---- BODY: one tall bean (upper ellipsoid) + a fuller lower sheet
const C = [0, 4.0, 0.05], R = [1.45, 2.05, 1.38];
put(root, blob(R[0], R[1], R[2], 2), LAV, C);
put(root, blob(1.52, 1.15, 1.45, 2), LAV2, [0, 2.75, 0.1]);
// a point on the front of the bean at (x, y), and its outward normal
const surf = (x, y, push) => {
  const dy = (y - C[1]) / R[1], dx = x / R[0];
  const dz = -Math.sqrt(Math.max(0.0001, 1 - dx * dx - dy * dy));
  const n = V(dx / R[0], dy / R[1], dz / R[2]).normalize();
  const p = [x, y, C[2] + dz * R[2]];
  const k = push || 0;
  return { p: [p[0] + n.x * k, p[1] + n.y * k, p[2] + n.z * k], n };
};
// galaxy specks on the lower sheet (stars inside it)
[[-2.2, -0.35, STAR], [-1.2, -0.1, PINKG], [-0.5, -0.55, FL2], [0.3, -0.25, STAR], [1.2, -0.55, PINKG], [2.2, 0.05, FL2], [3.0, -0.4, STAR], [3.8, 0.1, FL2], [4.6, -0.45, PINKG], [5.4, -0.15, STAR], [0.9, 0.35, FL2], [2.6, 0.4, STAR]].forEach(([a, e, m]) => {
  const d = V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e));
  put(root, ball(0.09, 1), m, [d.x * 1.52, 2.75 + d.y * 1.15, 0.1 + d.z * 1.45]);
});
// FACE
[-1, 1].forEach((sd) => {
  const e = surf(sd * 0.6, 4.5, -0.05);
  eye(root, e.p, [e.n.x, e.n.y, e.n.z], 0.42, 0x1c1636);
  const c = surf(sd * 0.98, 3.98, 0.0);
  const ck = put(root, flat(0.24, 0.05, 0.16, 1), P(0xff8fc8), c.p);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), c.n);
  const b = surf(sd * 0.58, 5.1, 0.02); // worried little brows (tilted up in the middle)
  put(root, blob(0.2, 0.05, 0.06, 1), LAV4, b.p, [0.45, sd * 0.3, sd * 0.35]);
});
// the cat "w" mouth: two tiny smile arcs
[-1, 1].forEach((sd) => {
  const m = surf(sd * 0.1, 3.98, 0.0);
  const g = new T.TorusGeometry(0.1, 0.03, 4, 8, Math.PI);
  g.rotateZ(Math.PI);
  put(root, g, P(0x2a1640), m.p);
});
// the curl on top (with a glowing purple tip)
const tuft = curvePts([[0, 5.85, 0.1], [0.15, 6.3, 0.1], [0.5, 6.5, 0.2], [0.75, 6.35, 0.35], [0.7, 6.1, 0.4]], 8);
chain(root, tuft, 0.4, 0.12, LAV, 8);
put(root, ball(0.1, 1), FL2, [0.66, 5.98, 0.42]);
// two stubby wisps under the front
[-1, 1].forEach((sd) => {
  put(root, blob(0.46, 0.55, 0.46, 1), LAV3, [sd * 0.62, 1.85, -0.4]);
  put(root, blob(0.3, 0.3, 0.32, 1), LAV4, [sd * 0.7, 1.55, -0.55]);
});
// ---- TAIL (a curling wisp off the back of the hem)
const tail = joint('Tail', [0.3, 2.0, 0.95], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 1.8 });
const tp = curvePts([[0.2, 2.25, 0.8], [0.7, 1.95, 1.45], [1.2, 1.9, 1.85], [1.55, 2.2, 2.0], [1.6, 2.65, 1.85]], 10);
chain(tail, tp.slice(0, 6), 0.68, 0.4, LAV3, 8);
chain(tail, tp.slice(5), 0.4, 0.1, LAV4, 8);
spike(tail, tp[tp.length - 1], [-0.3, 1, -0.2], 0.35, 0.12, FL, 5);
put(tail, ball(0.07, 1), STAR, [tp[4][0], tp[4][1] + 0.42, tp[4][2]]);
// ---- ARMS: the left mitten reaches across the front holding the chain, the right one holds the lantern up
const armN = joint('ArmN', [-1.3, 3.6, -0.3], { type: 'move', axis: [0, 0, 1], amp: 0.08, speed: 1.8 });
limb(armN, [-1.2, 3.65, -0.2], [-1.45, 3.15, -1.15], 0.38, 0.3, LAV, 7);
put(armN, ball(0.36, 1), LAV, [-1.45, 3.1, -1.25]);
for (let k = 0; k < 3; k++) put(armN, ball(0.13, 1), LAV2, [-1.28 + k * 0.03, 3.26 - k * 0.15, -1.53]);
const armP = joint('ArmP', [1.3, 3.9, -0.2], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.6 });
limb(armP, [1.2, 3.95, -0.15], [2.05, 3.75, -0.6], 0.38, 0.3, LAV, 7);
put(armP, ball(0.36, 1), LAV, [2.12, 3.72, -0.62]);
for (let k = 0; k < 3; k++) put(armP, ball(0.13, 1), LAV2, [1.98 + k * 0.14, 3.55, -0.88]);
// the chain draped from the lantern hand across the tummy to the other hand (iron links, a few glowing)
const dr = curvePts([[1.95, 3.5, -0.85], [1.35, 2.85, -1.55], [0.4, 2.45, -1.72], [-0.6, 2.55, -1.7], [-1.3, 2.95, -1.5]], 13);
for (let i = 0; i < dr.length; i++) {
  const a = dr[Math.max(0, i - 1)], b = dr[Math.min(dr.length - 1, i + 1)];
  const m = put(root, new T.TorusGeometry(0.15, 0.045, 4, 8), i % 4 === 2 ? FL : IRON, dr[i]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize());
  if (i % 2) m.rotateOnAxis(V(0, 1, 0), Math.PI / 2);
}
// ---- THE LANTERN (hangs from the hand and swings)
const LX = 2.15, LZ = -0.62;
const lan = joint('Lantern', [LX, 3.6, LZ], { type: 'move', axis: [1, 0, 0], amp: 0.1, speed: 1.6 });
put(lan, new T.TorusGeometry(0.2, 0.05, 4, 10), IRON, [LX, 3.42, LZ], [0, Math.PI / 2, 0]); // ring (in the mitten)
limb(lan, [LX, 3.25, LZ], [LX, 3.1, LZ], 0.08, 0.08, IRON, 5);
put(lan, cone(0.42, 0.3, 8), BRASS, [LX, 2.98, LZ]); // roof
put(lan, new T.CylinderGeometry(0.48, 0.48, 0.12, 10), BRASS2, [LX, 2.8, LZ]);
put(lan, new T.CylinderGeometry(0.38, 0.42, 0.75, 10), GLASS, [LX, 2.38, LZ]); // glass
for (let k = 0; k < 6; k++) { // iron cage bars + a hoop
  const a = (k / 6) * Math.PI * 2;
  limb(lan, [LX + Math.cos(a) * 0.45, 2.78, LZ + Math.sin(a) * 0.45], [LX + Math.cos(a) * 0.45, 1.98, LZ + Math.sin(a) * 0.45], 0.04, 0.04, IRON, 4);
}
put(lan, new T.TorusGeometry(0.45, 0.04, 4, 12), IRON, [LX, 2.38, LZ], [Math.PI / 2, 0, 0]);
put(lan, new T.CylinderGeometry(0.5, 0.44, 0.2, 10), BRASS2, [LX, 1.92, LZ]); // base
put(lan, new T.CylinderGeometry(0.44, 0.48, 0.08, 10), BRASS, [LX, 1.79, LZ]);
// the purple ghost flame: a fat flame that pokes out through the glass (reads from any angle)
put(lan, blob(0.28, 0.34, 0.28, 1), FL, [LX, 2.24, LZ]);
spike(lan, [LX, 2.4, LZ], [0, 1, 0], 0.32, 0.18, FL, 5);
put(lan, ball(0.14, 1), FL2, [LX, 2.18, LZ]);
// ---- FLOATING BROKEN CHAINS (orbit slowly), a shackle on each end
const chains = joint('Chains', [0, 3.6, 0.1], { type: 'move', axis: [0, 1, 0], spin: 0.5 });
const link = (p, tng, k) => {
  const m = put(chains, new T.TorusGeometry(0.17, 0.05, 4, 8), k % 3 === 1 ? FL : IRON, p);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), tng);
  if (k % 2) m.rotateOnAxis(V(0, 1, 0), Math.PI / 2);
  return m;
};
[[1.0, 0.25, 4.9], [4.1, -0.3, 2.6]].forEach(([a0, tilt, y0]) => {
  const n = 9, RR = 3.15;
  for (let k = 0; k < n; k++) {
    const a = a0 + k * 0.12;
    const p = V(Math.cos(a) * RR, Math.sin(k * 0.6) * 0.12, Math.sin(a) * RR).applyAxisAngle(V(1, 0, 0), tilt);
    const t = V(-Math.sin(a), 0, Math.cos(a)).applyAxisAngle(V(1, 0, 0), tilt);
    link([p.x, y0 + p.y, 0.1 + p.z], t, k);
  }
  const ae = a0 + n * 0.12 + 0.08;
  const pe = V(Math.cos(ae) * RR, 0, Math.sin(ae) * RR).applyAxisAngle(V(1, 0, 0), tilt);
  put(chains, new T.TorusGeometry(0.3, 0.09, 5, 10), IRON2, [pe.x, y0 + pe.y, 0.1 + pe.z], [0, -ae, 0]);
});
// ---- STARS (orbit the other way): four-point sparkles
const stars = joint('Stars', [0, 3.8, 0.1], { type: 'move', axis: [0, 1, 0], spin: -0.4 });
[[0.9, 2.9, 5.7, STAR], [2.4, 2.7, 2.4, FL2], [3.6, 3.0, 5.0, PINKG], [5.3, 2.8, 2.0, STAR], [1.7, 3.1, 6.5, FL2], [4.6, 2.9, 3.6, STAR]].forEach(([a, RR, y, m], k) => {
  const p = [Math.cos(a) * RR, y, 0.1 + Math.sin(a) * RR];
  const s = 0.34 - (k % 2) * 0.1;
  put(stars, blob(s, s * 0.22, s * 0.22, 0), m, p);
  put(stars, blob(s * 0.22, s, s * 0.22, 0), m, p);
  put(stars, blob(s * 0.22, s * 0.22, s, 0), m, p);
});
// ---- HALO (a flickering ring of little purple flames, tilted back a touch)
const halo = joint('Halo', [0, 7.05, 0.2], { type: 'move', axis: [0, 1, 0], spin: 1.1 });
const HR = new T.TorusGeometry(0.85, 0.07, 5, 24);
HR.rotateX(Math.PI / 2);
put(halo, HR, FL2, [0, 7.05, 0.2]);
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  spike(halo, [Math.cos(a) * 0.85, 7.05, 0.2 + Math.sin(a) * 0.85], [0, 1, 0], k % 2 ? 0.22 : 0.36, 0.08, FL, 4);
}
// ---- ITS OWN TRICKS
act('Lantern Swing', 2.2, [
  { p: 'Lantern', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'wave', f: 1.4, t0: 0, t1: 2.2 },
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.1, c: 'wave', f: 1.4, t0: 0, t1: 2.2 },
]);
act('Vanish Spin', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 1.8 },
  { p: 'body', k: 'lift', a: 1.2, c: 'bump', t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 1.8 },
]);
act('Boo!', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.3, t1: 1.2 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: -0.9, c: 'hold', t0: 0.2, t1: 1.4 },
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'hold', t0: 0.2, t1: 1.4 },
  { p: 'Lantern', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0.3, t1: 1.4 },
]);
act('Chain Whirl', 2.4, [
  { p: 'Chains', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Stars', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Halo', k: 'lift', a: 0.6, c: 'bump', t0: 0.2, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.4, c: 'wave', f: 1.2, t0: 0, t1: 2.4 },
]);
// ==== MODEL END
