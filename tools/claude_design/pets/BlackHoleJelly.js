// META {"name":"Black Hole Jelly","rarity":"Cosmic","egg":"Cosmic","anim":"Kraken","accent":"#d46bff","bg":"#0e0a24","cam":[0,4.2,15.5],"look":[0,4.0,0]}
// ==== MODEL START
// BLACK HOLE JELLY: a floating deep-violet jellyfish bell with a swirling black hole on its brow (a pitch-black
// core, a glowing event-horizon ring and spiral arms of magenta + violet light), big shiny eyes and a happy smile
// under it, a scalloped glowing rim, six curling tentacles with glowing tips and star spots, glowing frills.
// COSMIC: a tilted accretion disk spinning round the bell, two little planets + a comet orbiting on another tilt,
// a spinning star halo overhead, and galaxy sparkles all over the bell.
const BELL = S(0x5a35c0), BELL2 = S(0x452697), RIM = S(0x7a52e0), TEN = S(0x6c46d6), TEN2 = S(0x8d66f0);
const VOID = P(0x07050d), MAG = G(0xe16bff), VIO = G(0x8f78ff), WSTAR = G(0xfff1c2), PINKG = G(0xff7ac8);
const C = [0, 4.4, 0], R = 1.9;
// BELL: a dome a little past half a sphere, a rim, a closed underside
const dome = new T.SphereGeometry(R, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2 + 0.25);
put(root, dome, BELL, C);
const RY = C[1] + R * Math.cos(Math.PI / 2 + 0.25), RR = R * Math.sin(Math.PI / 2 + 0.25);
const rimT = new T.TorusGeometry(RR, 0.16, 5, 28);
rimT.rotateX(Math.PI / 2);
put(root, rimT, RIM, [0, RY, 0]);
put(root, blob(RR - 0.05, 0.22, RR - 0.05, 1), BELL2, [0, RY + 0.02, 0]);
// scallops round the rim, every other one glowing
for (let k = 0; k < 14; k++) {
  const a = (k / 14) * Math.PI * 2;
  put(root, blob(0.26, 0.2, 0.26, 1), k % 2 ? RIM : VIO, [Math.cos(a) * (RR + 0.05), RY - 0.12, Math.sin(a) * (RR + 0.05)]);
}
// galaxy sparkles over the bell (kept off the face + the black hole)
sphereDirs(60).forEach((d, i) => {
  if (d[1] < 0.05) return;
  if (d[2] < -0.35) return;
  put(root, ball(0.05 + (i % 3) * 0.02, 0), i % 4 === 0 ? PINKG : WSTAR, [C[0] + d[0] * (R + 0.01), C[1] + d[1] * (R + 0.01), C[2] + d[2] * (R + 0.01)]);
});
// THE BLACK HOLE on the brow: a frame on the dome surface (n = outward), core, horizon ring, spiral arms
const BH = V(0, 0.7, -0.72).normalize();
const bq = new T.Quaternion().setFromUnitVectors(V(0, 0, 1), BH);
const onBH = (x, y, h) => { const v = V(x, y, h).applyQuaternion(bq); return [C[0] + BH.x * R + v.x, C[1] + BH.y * R + v.y, C[2] + BH.z * R + v.z]; };
const core = put(root, blob(0.5, 0.5, 0.14, 2), VOID, onBH(0, 0, 0.02));
core.quaternion.copy(bq);
const hz = put(root, new T.TorusGeometry(0.56, 0.07, 5, 20), MAG, onBH(0, 0, 0.06));
hz.quaternion.copy(bq);
for (let arm = 0; arm < 4; arm++) {
  const pts = [];
  for (let i = 0; i <= 10; i++) {
    const u = i / 10, a = arm * Math.PI / 2 + u * Math.PI * 1.0, r = 0.62 + u * 0.42;
    pts.push(onBH(Math.cos(a) * r, Math.sin(a) * r, 0.03 - u * u * 0.25));
  }
  chain(root, pts, 0.075, 0.03, arm % 2 ? VIO : MAG, 4);
}
// FACE under the black hole: big eyes, cheeks, a happy smile
[-1, 1].forEach((sd) => {
  eye(root, [sd * 0.6, 4.38, -1.78], [sd * 0.32, 0.0, -1], 0.42, 0x2a1450);
  const ck = put(root, flat(0.18, 0.05, 0.13, 1), P(0xff8fd0), [sd * 0.98, 4.12, -1.58]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.5, 0, -0.85).normalize());
});
const smile = new T.TorusGeometry(0.17, 0.035, 4, 12, Math.PI);
smile.rotateZ(Math.PI);
put(root, smile, P(0x1a0a2a), [0, 4.06, -1.88]);
// glowing frills under the bell (the oral arms), wavy ribbons hanging in the middle
[0, 2.09, 4.19].forEach((a, k) => {
  const pts = [];
  for (let i = 0; i <= 6; i++) {
    const u = i / 6;
    pts.push([Math.cos(a) * (0.3 + Math.sin(u * 7 + k) * 0.18), RY - 0.1 - u * 1.4, Math.sin(a) * (0.3 + Math.sin(u * 7 + k) * 0.18)]);
  }
  chain(root, pts, 0.13, 0.05, k % 2 ? MAG : VIO, 5);
});
// TENTACLES (six, each sways): curling ribbons with star spots and glowing tips
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
  const ca = Math.cos(a), sa = Math.sin(a);
  const root0 = [ca * 1.15, RY - 0.05, sa * 1.15];
  const tn = joint('Tentacle' + (k + 1), root0, { type: 'move', axis: [-sa, 0, ca], amp: 0.16, speed: 1.8, phase: k * 1.1 });
  const pts = curvePts([[ca * 1.15, RY - 0.05, sa * 1.15], [ca * 1.45, 3.05, sa * 1.45], [ca * 1.5, 2.3, sa * 1.5], [ca * 1.85, 1.62, sa * 1.85], [ca * 2.25, 1.62, sa * 2.25], [ca * 2.35, 1.95, sa * 2.35]], 10);
  chain(tn, pts, 0.3, 0.1, k % 2 ? TEN : TEN2, 6);
  put(tn, ball(0.17, 1), MAG, pts[pts.length - 1]);
  [3, 6].forEach((i) => put(tn, ball(0.07, 0), WSTAR, [pts[i][0] - ca * 0.0 + sa * 0.0, pts[i][1], pts[i][2]].map((v, j) => v + [ca, 0, sa][j] * (0.27 - i * 0.025))));
}
// ACCRETION DISK (spins round the bell, tilted: low at the front so the face stays clear)
const disk = joint('Disk', C, { type: 'move', axis: [0.2, 1, -0.32], amp: 0, speed: 0, spin: 1.4 });
const dq = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), V(0.2, 1, -0.32).normalize());
const inDisk = (r, a, h) => { const v = V(Math.cos(a) * r, h || 0, Math.sin(a) * r).applyQuaternion(dq); return [C[0] + v.x, C[1] + v.y, C[2] + v.z]; };
[[2.45, 0.06, VIO], [2.7, 0.1, MAG], [2.95, 0.045, PINKG]].forEach(([r, t, mat]) => {
  const g = new T.TorusGeometry(r, t, 4, 40);
  g.rotateX(Math.PI / 2);
  const m = put(disk, g, mat, C);
  m.quaternion.copy(dq);
});
[0.3, 1.5, 2.6, 3.7, 4.9].forEach((a, i) => put(disk, blob(0.16 + (i % 2) * 0.06, 0.12, 0.14, 0), i % 2 ? S(0x6a5a8a) : WSTAR, inDisk(2.7, a, 0.04)));
// ORBITERS: two little planets and a comet on another tilt, turning the other way
const moons = joint('Moons', C, { type: 'move', axis: [-0.4, 1, -0.25], amp: 0, speed: 0, spin: -0.8 });
const mq = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), V(-0.4, 1, -0.25).normalize());
const inOrb = (r, a, h) => { const v = V(Math.cos(a) * r, h || 0, Math.sin(a) * r).applyQuaternion(mq); return [C[0] + v.x, C[1] + v.y, C[2] + v.z]; };
const p1 = inOrb(3.4, 0.4);
put(moons, ball(0.34, 1), S(0xff8a5c), p1);
const pr = new T.TorusGeometry(0.52, 0.05, 4, 16);
pr.rotateX(Math.PI / 2 - 0.4);
put(moons, pr, G(0xffd27a), p1);
put(moons, ball(0.26, 1), S(0x5ad0c8), inOrb(3.4, 2.5));
const cmt = inOrb(3.4, 4.4);
put(moons, ball(0.2, 1), WSTAR, cmt);
const cb = inOrb(3.4, 4.0), cd = V(cb[0] - cmt[0], cb[1] - cmt[1], cb[2] - cmt[2]);
spike(moons, cmt, [cd.x, cd.y, cd.z], 1.0, 0.18, PINKG, 5);
// HALO: a spinning ring of stars floating over the bell
const HL = [0, C[1] + R + 0.55, 0];
const halo = joint('Halo', HL, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.2 });
const hr = new T.TorusGeometry(0.85, 0.06, 4, 24);
hr.rotateX(Math.PI / 2);
put(halo, hr, WSTAR, HL);
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2;
  spike(halo, [HL[0] + Math.cos(a) * 0.85, HL[1], HL[2] + Math.sin(a) * 0.85], [Math.cos(a), 0.25, Math.sin(a)], 0.32, 0.09, k % 2 ? MAG : WSTAR, 4);
}
// ---- ITS OWN TRICKS
const TN = [1, 2, 3, 4, 5, 6].map((i) => 'Tentacle' + i);
const tAx = (i) => { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; return [-Math.sin(a), 0, Math.cos(a)]; };
act('Jelly Pulse', 2.2, [
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 1.1, t1: 2.1 },
  ...TN.map((n, i) => ({ p: n, k: 'rot', ax: tAx(i), a: 0.55, c: 'bump', t0: 0, t1: 0.5 })),
  ...TN.map((n, i) => ({ p: n, k: 'rot', ax: tAx(i), a: 0.55, c: 'bump', t0: 1.1, t1: 1.6 })),
]);
act('Event Horizon', 2.6, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.2, t1: 2.4 },
  { p: 'Disk', k: 'rot', ax: [0.2, 1, -0.32], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.6 },
  ...TN.map((n, i) => ({ p: n, k: 'rot', ax: tAx(i), a: 0.7, c: 'hold', t0: 0.2, t1: 2.4 })),
]);
act('Gravity Slurp', 2.4, [
  { p: 'Moons', k: 'rot', ax: [-0.4, 1, -0.25], a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0, t1: 2.4 },
  ...TN.map((n, i) => ({ p: n, k: 'rot', ax: tAx(i), a: -0.35, c: 'hold', t0: 0.1, t1: 2.3 })),
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 8, t0: 0.6, t1: 1.9 },
]);
act('Space Drift', 2.4, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 0.9, t0: 0, t1: 2.4 },
  { p: 'body', k: 'lift', a: 0.5, c: 'wave', f: 0.9, t0: 0, t1: 2.4 },
  ...TN.map((n, i) => ({ p: n, k: 'rot', ax: tAx(i), a: 0.3, c: 'wave', f: 2, t0: i * 0.08, t1: 2.4 })),
]);
// ==== MODEL END
