// META {"name":"Black Hole Jelly","rarity":"Cosmic","egg":"Cosmic","anim":"Kraken","accent":"#ff3ad0","bg":"#07051a","cam":[0,4.3,16],"look":[0,4.0,0]}
// ==== MODEL START
// BLACK HOLE JELLY (Cosmic): an ELDRITCH VOID JELLYFISH. A pitch-dark violet bell veined with glowing magenta,
// split at the front by a round VOID MAW: a glowing ring of hooked teeth spiralling into a black throat with a
// hot core. Nine narrow glowing eyes cluster round the maw, each under a heavy brow. A barbed rim, six long
// barbed tentacles ending in glowing hooks, glowing oral ribbons. A tilted accretion disc tears round the bell,
// jagged debris + a burning comet orbit on another tilt, and a crown of void thorns spins overhead.
const BELL = S(0x24123f), BELL2 = S(0x170a2b), RIM = S(0x341a5a), TEN = S(0x2a1548), TEN2 = S(0x3a1d63), BARB = S(0x120818);
const VOID = P(0x030206), MAG = G(0xff3ad0), VIO = G(0x8a4bff), HOTC = G(0xffd0f4), WSTAR = G(0xfff1e0), EYEG = G(0xff5ae0);
const C = [0, 4.4, 0], R = 1.9;
// surface point of the bell in direction d (+ outward offset) and its normal
const onBell = (d, out) => { const n = V(d[0], d[1], d[2]).normalize(); return { p: [C[0] + n.x * (R + (out || 0)), C[1] + n.y * (R + (out || 0)), C[2] + n.z * (R + (out || 0))], n }; };
// BELL: a dome a little past half a sphere, a rim, a closed underside
const dome = new T.SphereGeometry(R, 20, 11, 0, Math.PI * 2, 0, Math.PI / 2 + 0.25);
put(root, dome, BELL, C);
const RY = C[1] + R * Math.cos(Math.PI / 2 + 0.25), RR = R * Math.sin(Math.PI / 2 + 0.25);
const rimT = new T.TorusGeometry(RR, 0.18, 5, 28);
rimT.rotateX(Math.PI / 2);
put(root, rimT, RIM, [0, RY, 0]);
put(root, blob(RR - 0.05, 0.22, RR - 0.05, 1), BELL2, [0, RY + 0.02, 0]);
// barbed rim: hooked spikes raking down and out, every other one glowing
for (let k = 0; k < 16; k++) {
  const a = (k / 16) * Math.PI * 2 + 0.1;
  spike(root, [Math.cos(a) * (RR + 0.1), RY - 0.05, Math.sin(a) * (RR + 0.1)], [Math.cos(a), -0.9, Math.sin(a)], k % 2 ? 0.5 : 0.36, 0.13, k % 2 ? BARB : MAG, 4);
}
// glowing veins crawling down the bell (back + sides; the front is the maw and eyes)
for (let k = 0; k < 9; k++) {
  const a = (k / 9) * Math.PI * 1.6 - Math.PI * 0.3; // (from the right side round the back to the left)
  const pts = [];
  for (let i = 0; i <= 6; i++) {
    const el = 1.35 - i * 0.24, w = Math.sin(i * 2.3 + k) * 0.09;
    const d = [Math.cos(a + w) * Math.cos(el), Math.sin(el), Math.sin(a + w) * Math.cos(el)];
    pts.push(onBell(d, 0.0).p);
  }
  chain(root, pts, 0.055, 0.035, k % 3 === 0 ? VIO : MAG, 4);
}
// specks of starlight in the bell
sphereDirs(50).forEach((d, i) => {
  if (d[1] < 0.1 || d[2] < -0.2) return;
  if (i % 2) return;
  put(root, ball(0.05 + (i % 3) * 0.02, 0), i % 4 === 0 ? MAG : WSTAR, onBell(d, 0.01).p);
});
// ---- THE VOID MAW: round, ringed with hooked teeth spiralling inward, a black throat with a hot core
const MD = V(0, -0.05, -1).normalize();
const mq = new T.Quaternion().setFromUnitVectors(V(0, 0, 1), MD);
const onMaw = (x, y, h) => { const v = V(x, y, h).applyQuaternion(mq); return [C[0] + MD.x * R + v.x, C[1] + MD.y * R + v.y, C[2] + MD.z * R + v.z]; };
const mawIn = (x, y, h) => V(x, y, h).applyQuaternion(mq);
const lip = put(root, new T.TorusGeometry(0.84, 0.15, 6, 20), RIM, onMaw(0, 0, -0.14)); lip.quaternion.copy(mq);
const lipG = put(root, new T.TorusGeometry(0.62, 0.07, 4, 20), MAG, onMaw(0, 0, -0.08)); lipG.quaternion.copy(mq);
const hole = put(root, blob(0.68, 0.68, 0.2, 2), VOID, onMaw(0, 0, -0.22)); hole.quaternion.copy(mq);
const core = put(root, blob(0.2, 0.2, 0.08, 1), HOTC, onMaw(0, 0, -0.1)); core.quaternion.copy(mq);
const ring2 = put(root, new T.TorusGeometry(0.33, 0.04, 3, 14), VIO, onMaw(0, 0, -0.13)); ring2.quaternion.copy(mq);
// teeth: an outer ring + an inner ring, pointing inward and in (towards the throat), twisted = a spiral
for (let k = 0; k < 14; k++) {
  const a = (k / 14) * Math.PI * 2;
  const dir = mawIn(-Math.cos(a + 0.35), -Math.sin(a + 0.35), -0.3);
  spike(root, onMaw(Math.cos(a) * 0.74, Math.sin(a) * 0.74, -0.06), [dir.x, dir.y, dir.z], 0.55, 0.12, k % 2 ? S(0xd8c8e8) : S(0xb8a0d0), 4);
}
for (let k = 0; k < 9; k++) {
  const a = (k / 9) * Math.PI * 2 + 0.3;
  const dir = mawIn(-Math.cos(a + 0.5), -Math.sin(a + 0.5), -0.7);
  spike(root, onMaw(Math.cos(a) * 0.45, Math.sin(a) * 0.45, -0.12), [dir.x, dir.y, dir.z], 0.32, 0.08, S(0xc8b4dc), 4);
}
// four big fangs: two hang from the top of the maw, two jut up from the bottom
[Math.PI / 2 - 0.42, Math.PI / 2 + 0.42, -Math.PI / 2 - 0.42, -Math.PI / 2 + 0.42].forEach((a) => {
  const t = mawIn(-Math.cos(a) * 0.25, -Math.sin(a), 0.3);
  spike(root, onMaw(Math.cos(a) * 0.78, Math.sin(a) * 0.78, 0.02), [t.x, t.y, t.z], 0.5, 0.13, S(0xe2d4ee), 5);
});
// ---- NINE EYES round the maw: dark socket bar, glowing slit, a heavy brow; inner ends low = a glare
const UP = V(0, 1, 0);
const eyeSlit = (d, len) => {
  const s = onBell(d, 0);
  const N = s.n;
  const e2 = UP.clone().sub(N.clone().multiplyScalar(UP.dot(N))).normalize(); // tangent "up"
  const e1 = e2.clone().cross(N).normalize(); // tangent "sideways"
  const side = Math.sign(d[0]);
  const ang = side * (e1.x > 0 ? 1 : -1) * 0.42; // outer end up = a glare (0 for the middle eye)
  const q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(e1, e2, N));
  const piece = (geo, mat, out, dy, extra) => {
    const m = put(root, geo, mat, [s.p[0] + N.x * out, s.p[1] + N.y * out, s.p[2] + N.z * out]);
    m.quaternion.copy(q);
    m.rotateZ(ang + (extra || 0));
    if (dy) m.translateY(dy);
    return m;
  };
  piece(blob(len * 0.62, len * 0.24, 0.12, 1), VOID, 0.0);
  piece(blob(len * 0.52, len * 0.08, 0.08, 1), EYEG, 0.07);
  piece(blob(len * 0.12, len * 0.06, 0.05, 1), HOTC, 0.12);
  piece(box(len * 1.4, len * 0.22, len * 0.4), RIM, 0.06, len * 0.24, (ang ? 0.18 * Math.sign(ang) : 0)); // heavy brow over it
};
[[0, 0.62, -0.78, 0.55], [-0.42, 0.42, -0.8, 0.5], [0.42, 0.42, -0.8, 0.5], [-0.72, 0.12, -0.68, 0.42], [0.72, 0.12, -0.68, 0.42],
 [-0.26, 0.82, -0.5, 0.34], [0.26, 0.82, -0.5, 0.34], [-0.62, -0.08, -0.78, 0.28], [0.62, -0.08, -0.78, 0.28]].forEach(([x, y, z, l]) => eyeSlit([x, y, z], l));
// glowing oral ribbons hanging in the middle
[0, 2.09, 4.19].forEach((a, k) => {
  const pts = [];
  for (let i = 0; i <= 6; i++) {
    const u = i / 6;
    pts.push([Math.cos(a) * (0.3 + Math.sin(u * 7 + k) * 0.2), RY - 0.1 - u * 1.5, Math.sin(a) * (0.3 + Math.sin(u * 7 + k) * 0.2)]);
  }
  chain(root, pts, 0.14, 0.04, k % 2 ? MAG : VIO, 5);
});
// ---- TENTACLES (six, each sways): long, dark, barbed, ending in a glowing hook
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
  const ca = Math.cos(a), sa = Math.sin(a);
  const root0 = [ca * 1.2, RY - 0.05, sa * 1.2];
  const tn = joint('Tentacle' + (k + 1), root0, { type: 'move', axis: [-sa, 0, ca], amp: 0.14, speed: 1.6, phase: k * 1.1 });
  const pts = curvePts([[ca * 1.2, RY - 0.05, sa * 1.2], [ca * 1.6, 3.0, sa * 1.6], [ca * 1.75, 2.2, sa * 1.75], [ca * 2.2, 1.6, sa * 2.2], [ca * 2.75, 1.5, sa * 2.75], [ca * 3.0, 1.9, sa * 3.0]], 12);
  chain(tn, pts, 0.3, 0.09, k % 2 ? TEN : TEN2, 6);
  // barbs along the outside, raking back towards the bell
  for (let i = 2; i < 12; i += 2) {
    const r = 0.3 - (0.21 * i) / 12;
    const nx = pts[i + 1][0] - pts[i - 1][0], ny = pts[i + 1][1] - pts[i - 1][1], nz = pts[i + 1][2] - pts[i - 1][2];
    put(tn, ball(0.04 + r * 0.25, 0), MAG, [pts[i][0] + ca * r * 0.9, pts[i][1] + 0.05, pts[i][2] + sa * r * 0.9]);
    spike(tn, [pts[i][0] + ca * r * 0.7, pts[i][1], pts[i][2] + sa * r * 0.7], [ca - nx * 0.8, 0.3 - ny * 0.8, sa - nz * 0.8], 0.18 + r * 0.6, 0.05 + r * 0.25, BARB, 4);
  }
  // the hooked glowing tip
  const tp = pts[pts.length - 1];
  put(tn, ball(0.13, 1), MAG, tp);
  spike(tn, tp, [ca * 0.4, 1, sa * 0.4], 0.4, 0.1, MAG, 4);
  spike(tn, tp, [-ca, 0.2, -sa], 0.32, 0.08, HOTC, 4);
}
// ---- ACCRETION DISC (spins round the bell, tilted low at the front so the maw stays clear)
const DAX = [0.2, 1, -0.32];
const disk = joint('Disk', C, { type: 'move', axis: DAX, amp: 0, speed: 0, spin: 1.6 });
const dq = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), V(...DAX).normalize());
const inDisk = (r, a, h) => { const v = V(Math.cos(a) * r, h || 0, Math.sin(a) * r).applyQuaternion(dq); return [C[0] + v.x, C[1] + v.y, C[2] + v.z]; };
[[2.5, 0.06, VIO], [2.75, 0.11, MAG], [3.0, 0.05, HOTC], [3.25, 0.04, VIO]].forEach(([r, t, mat]) => {
  const g = new T.TorusGeometry(r, t, 4, 44);
  g.rotateX(Math.PI / 2);
  const m = put(disk, g, mat, C);
  m.quaternion.copy(dq);
});
[0.3, 1.1, 1.9, 2.6, 3.4, 4.2, 4.9, 5.7].forEach((a, i) => {
  const o = new T.OctahedronGeometry(0.16 + (i % 3) * 0.05, 0); o.scale(1.4, 0.8, 1);
  put(disk, o, i % 2 ? BELL2 : WSTAR, inDisk(2.6 + (i % 3) * 0.3, a, 0.05), [i, i * 0.7, 0]);
});
// ---- DEBRIS: jagged void shards + a burning comet on another tilt, turning the other way
const OAX = [-0.4, 1, -0.25];
const moons = joint('Moons', C, { type: 'move', axis: OAX, amp: 0, speed: 0, spin: -0.9 });
const oq = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), V(...OAX).normalize());
const inOrb = (r, a, h) => { const v = V(Math.cos(a) * r, h || 0, Math.sin(a) * r).applyQuaternion(oq); return [C[0] + v.x, C[1] + v.y, C[2] + v.z]; };
[[0.4, 0.42], [2.5, 0.34]].forEach(([a, s], i) => {
  const p = inOrb(3.6, a);
  const o = new T.OctahedronGeometry(s, 0); o.scale(1, 1.7, 1);
  put(moons, o, BELL2, p, [0.3, i, 0.4]);
  const o2 = new T.OctahedronGeometry(s * 0.55, 0); o2.scale(1, 1.7, 1);
  put(moons, o2, i ? VIO : MAG, p, [0.3, i + 0.8, 0.4]);
  put(moons, new T.TorusGeometry(s * 1.3, 0.04, 3, 12), i ? MAG : VIO, p, [Math.PI / 2 - 0.4, 0, 0.3]);
});
const cmt = inOrb(3.6, 4.4);
put(moons, ball(0.22, 1), HOTC, cmt);
const cb = inOrb(3.6, 4.0), cd = V(cb[0] - cmt[0], cb[1] - cmt[1], cb[2] - cmt[2]);
spike(moons, cmt, [cd.x, cd.y, cd.z], 0.9, 0.2, MAG, 5);
// ---- CROWN OF VOID THORNS spinning over the bell
const HL = [0, C[1] + R + 0.6, 0];
const halo = joint('Halo', HL, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.4 });
const hr = new T.TorusGeometry(0.9, 0.08, 4, 24);
hr.rotateX(Math.PI / 2);
put(halo, hr, MAG, HL);
for (let k = 0; k < 9; k++) {
  const a = (k / 9) * Math.PI * 2;
  const p = [HL[0] + Math.cos(a) * 0.9, HL[1], HL[2] + Math.sin(a) * 0.9];
  spike(halo, p, [Math.cos(a) * 0.45, 1, Math.sin(a) * 0.45], k % 3 === 0 ? 0.8 : 0.5, 0.11, k % 3 === 0 ? VIO : BELL2, 4);
  spike(halo, p, [Math.cos(a), -0.15, Math.sin(a)], 0.3, 0.08, BELL2, 4);
}
// ---- VFX
fx('body', C, 'aura', { onPart: true, color: 0x7a1aff, color2: 0x12002a, rate: 4 });
fx('body', C, 'souls', { onPart: true, color: 0xff3ad0, color2: 0x5a2aff, rate: 7 });
fx('Disk', C, 'stars', { onPart: true, color: 0xffffff, color2: 0xff9ae8, rate: 10 });
fx('Halo', HL, 'lightning', { color: 0xd46bff, color2: 0xffffff, rate: 12, light: 6 });
fx('body', onMaw(0, -0.75, 0.1), 'drip', { color: 0xff3ad0, color2: 0x7a1aff, rate: 5, light: 4 });
// ---- ITS OWN TRICKS
const TN = [1, 2, 3, 4, 5, 6].map((i) => 'Tentacle' + i);
const tAx = (i) => { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; return [-Math.sin(a), 0, Math.cos(a)]; };
act('Void Scream', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.9, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 11, t0: 0.4, t1: 1.9 },
  ...TN.map((n, i) => ({ p: n, k: 'rot', ax: tAx(i), a: -0.6, c: 'hold', t0: 0.1, t1: 2.1 })),
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.2 },
]);
act('Tentacle Lash', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.2, t1: 1.2 },
  { p: 'body', k: 'lift', a: -0.3, c: 'bump', t0: 0.2, t1: 1.2 },
  ...TN.map((n, i) => ({ p: n, k: 'rot', ax: tAx(i), a: 0.8, c: 'wave', f: 2.5, t0: i * 0.06, t1: 1.8 })),
]);
act('Event Horizon', 2.6, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.2, t1: 2.4 },
  { p: 'Disk', k: 'rot', ax: DAX, a: Math.PI * 8, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Moons', k: 'rot', ax: OAX, a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.6 },
  ...TN.map((n, i) => ({ p: n, k: 'rot', ax: tAx(i), a: -0.7, c: 'hold', t0: 0.2, t1: 2.4 })),
]);
act('Devour', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 1.4 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0, t1: 0.7 },
  ...TN.map((n, i) => ({ p: n, k: 'rot', ax: tAx(i), a: -0.7, c: 'bump', t0: 0, t1: 0.6 })),
  ...TN.map((n, i) => ({ p: n, k: 'rot', ax: tAx(i), a: 0.6, c: 'hold', t0: 0.6, t1: 1.9 })),
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 9, t0: 0.8, t1: 1.9 },
]);
// ==== MODEL END
