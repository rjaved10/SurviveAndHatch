// META {"name":"Treadmill Lv20 Void","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#b05aff","bg":"#07040e","cam":[17,11,20],"look":[0,6,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV20 VOID: a machine torn out of the void. Pitch-black hull split by violet rifts, dark crystal shards
// bursting out of the pods, and the PORTAL: a colossal black ring standing over the back of the belt (the belt runs
// right through it - the ring dives into the pods), lined with violet, pink and indigo energy rings, its upper half
// filled with a swirling event horizon, spiked with crystal shards round the rim and circled by floating shards on
// energy tethers. On the console a giant glaring VOID EYE stares down the belt from a crown of shards.
// fx: souls rising out of the portal, glitter off its crown, lightning crackling in the eye's shard crown + an aura round it.
const VD = S(0x110b1a), VD2 = S(0x1f1430), VD3 = S(0x34204f), CRY = S(0x3c1f6e), CRY2 = S(0x5a2fa0), STEEL = S(0x3a3448),
  HOR = S(0x1a0b2e), DK = P(0x05030a);
const GA = joint('GlowA', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const GB = joint('GlowB', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const GC = joint('GlowC', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const GD = joint('GlowD', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const VIO = G(0xb05aff), PINK = G(0xff4ad8), LIL = G(0xe6d4ff), IND = G(0x5a3aff);
const TILT = -0.349;
const shard = (parent, p, dir, h, r, mat) => { // a crystal shard (stretched octahedron) pointing along dir
  const g = new T.OctahedronGeometry(r, 0); g.scale(1, h / (2 * r), 0.75);
  const m = new T.Mesh(g, mat);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), V(dir[0], dir[1], dir[2]).normalize());
  const q = loc(parent, p); m.position.set(q[0], q[1], q[2]);
  parent.add(m);
  return m;
};
const seg3 = (parent, a, b, w, h, mat) => { // a bar from a to b
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d);
  const m = put(parent, box(w, h, L + 0.06), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), V(d[0], d[1], d[2]).normalize());
  return m;
};
// the belt zone (nothing may enter it except the console end): the portal pieces test themselves against it
const clear = (x, y, pad) => Math.abs(x) - pad > 2.55 || y - pad > 8.65;

// ---------- CHASSIS ----------
put(root, box(5.0, 0.7, 11.8), VD, [0, 0.35, 0]);
[-5.75, 5.75].forEach((z) => limb(root, [-2.45, 0.46, z], [2.45, 0.46, z], 0.42, 0.42, STEEL, 8));
[-1, 1].forEach((sd) => {
  const x = sd * 3.42;
  put(root, box(1.75, 1.8, 12.6), VD2, [x, 0.9, 0.1]);
  limb(root, [sd * 3.98, 1.7, -6.2], [sd * 3.98, 1.7, 6.4], 0.5, 0.5, VD2, 6);
  put(root, box(1.35, 0.26, 12.4), VD3, [sd * 3.2, 1.9, 0.1]);
  put(GA, box(0.2, 0.1, 12.0), VIO, [sd * 2.62, 2.05, 0.1]);
  put(root, box(0.14, 1.5, 12.4), VD, [sd * 4.5, 0.85, 0.1]);
  // violet rifts tearing across the side (jagged, glowing)
  [[-5.2, 0.4, -3.6, 1.4, -2.4, 0.7], [-1.2, 1.4, 0.4, 0.5, 1.6, 1.2], [2.6, 0.5, 3.6, 1.3, 4.8, 0.8]].forEach((r) => {
    for (let k = 0; k < 2; k++) {
      const a = [sd * 4.6, r[k * 2 + 1], r[k * 2]], b = [sd * 4.6, r[k * 2 + 3], r[k * 2 + 2]];
      const d = [0, b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[1], d[2]);
      put(GA, box(0.07, 0.24, L + 0.1), VIO, [a[0], (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [-Math.atan2(d[1], d[2]), 0, 0]);
      put(GB, box(0.09, 0.08, L), PINK, [a[0] + sd * 0.03, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [-Math.atan2(d[1], d[2]), 0, 0]);
    }
  });
  // crystal shards bursting out of the pods (leaning away from the belt)
  [[-3.4, 2.8, 0.3], [-1.3, 4.0, -0.2], [0.8, 2.6, 0.25], [2.8, 3.4, -0.15]].forEach(([z, h, tw], k) => {
    shard(root, [sd * 3.9, 1.9 + h * 0.4, z], [sd * 0.6, 1, tw], h, 0.5, k % 2 ? CRY : CRY2);
    shard(GC, [sd * 3.85, 1.95 + h * 0.2, z + 0.15], [sd * 0.55, 1, tw], h * 0.45, 0.16, LIL);
  });
  // console tower
  put(root, box(1.25, 6.4, 1.7), VD2, [sd * 3.3, 3.2, -5.35]);
  put(GA, box(0.1, 5.2, 0.14), VIO, [sd * 3.95, 3.4, -4.52]);
  put(GD, box(0.1, 5.2, 0.14), IND, [sd * 3.95, 3.4, -6.18]);
  put(root, box(1.3, 0.34, 1.86), VD3, [sd * 3.32, 6.5, -5.35]);
  // handlebar
  limb(root, [sd * 2.8, 4.6, -4.75], [sd * 2.8, 4.6, -2.1], 0.15, 0.15, STEEL, 6);
  limb(root, [sd * 2.8, 2.0, -2.6], [sd * 2.8, 4.6, -2.6], 0.13, 0.13, STEEL, 6);
  put(root, blob(0.2, 0.2, 0.7, 1), VD3, [sd * 2.82, 4.6, -2.3]);
  // void thrusters out the back
  limb(root, [x, 1.0, 6.2], [x, 1.0, 7.4], 0.6, 0.75, VD3, 8);
  put(root, new T.TorusGeometry(0.72, 0.1, 4, 10), CRY2, [x, 1.0, 7.4]);
  put(GD, new T.CylinderGeometry(0.6, 0.6, 0.06, 10), IND, [x, 1.0, 7.43], [Math.PI / 2, 0, 0]);
  put(GB, new T.CylinderGeometry(0.28, 0.28, 0.07, 8), PINK, [x, 1.0, 7.46], [Math.PI / 2, 0, 0]);
});
put(root, box(7.6, 1.4, 1.2), VD2, [0, 0.7, -6.6]);
put(root, box(7.2, 0.3, 1.0), VD3, [0, 1.5, -6.6]);
put(GA, box(6.0, 0.12, 0.08), VIO, [0, 1.0, -7.24]);
put(root, box(7.4, 0.8, 0.9), VD, [0, 0.4, 6.85]);
put(root, box(4.8, 3.0, 1.2), VD2, [0, 2.2, -5.25]);
put(GA, box(3.6, 0.12, 0.08), VIO, [0, 1.6, -4.62]);
put(root, box(5.8, 4.0, 0.6), VD, [0, 5.27, -4.96], [TILT, 0, 0]); // SCREEN HOUSING
put(root, box(6.4, 4.6, 0.4), VD3, [0, 5.15, -5.3], [TILT, 0, 0]);
[-1, 1].forEach((sd) => put(GB, box(0.12, 4.3, 0.12), PINK, [sd * 3.05, 5.2, -5.05], [TILT, 0, 0]));
put(root, box(7.6, 0.8, 1.6), VD2, [0, 7.65, -5.95]);
put(GA, box(6.0, 0.12, 0.1), VIO, [0, 7.4, -5.12]);

// a violet rift torn down the back of the console
{ let prev = [0.3, 7.3, -6.12];
  [[-0.5, 6.1], [0.6, 4.9], [-0.4, 3.7], [0.5, 2.5], [-0.2, 1.6]].forEach(([x, y]) => {
    const p = [x, y, -6.12]; seg3(GA, prev, p, 0.36, 0.06, VIO); seg3(GB, [prev[0], prev[1], -6.16], [x, y, -6.16], 0.14, 0.06, PINK); prev = p; }); }
put(root, box(4.6, 6.2, 0.2), VD2, [0, 4.3, -6.0]);

// ---------- THE VOID EYE on the console, in a crown of shards ----------
const EC = [0, 10.0, -5.9];
for (let k = 0; k < 9; k++) { // the crown: shards fanning up and out behind the eye
  const a = (15 + k * 18.75) * Math.PI / 180, h = k % 2 ? 2.4 : 3.6;
  shard(root, [EC[0] + Math.cos(a) * 1.5, EC[1] + Math.sin(a) * 1.5, EC[2] - 0.5], [Math.cos(a), Math.sin(a), -0.15], h, 0.42, k % 2 ? CRY : CRY2);
  if (k % 2 === 0) shard(GC, [EC[0] + Math.cos(a) * 1.7, EC[1] + Math.sin(a) * 1.7, EC[2] - 0.22], [Math.cos(a), Math.sin(a), -0.15], h * 0.5, 0.14, LIL);
}
put(root, blob(1.9, 1.75, 1.3, 1), VD, [EC[0], EC[1], EC[2] - 0.1]); // the socket
put(root, new T.TorusGeometry(1.55, 0.28, 5, 18), VD3, [EC[0], EC[1], EC[2] + 0.45]);
put(GA, ball(1.3, 2), VIO, [EC[0], EC[1], EC[2] + 0.2]); // the glowing iris
put(GB, new T.TorusGeometry(0.8, 0.09, 4, 16), PINK, [EC[0], EC[1], EC[2] + 1.2]);
put(root, box(0.36, 1.6, 0.2), DK, [EC[0], EC[1], EC[2] + 1.48]); // slit pupil
put(GC, ball(0.16, 1), LIL, [EC[0] + 0.5, EC[1] + 0.5, EC[2] + 1.3]); // glint
[-1, 1].forEach((sd) => { // heavy half-lids: it glares
  put(root, box(2.2, 0.55, 1.2), VD2, [sd * 0.75, EC[1] + 1.2, EC[2] + 0.75], [0.35, 0, sd * 0.32]);
  put(root, box(1.6, 0.35, 0.9), VD2, [sd * 0.7, EC[1] - 1.25, EC[2] + 0.6], [-0.3, 0, -sd * 0.2]);
});
limb(root, [0, 8.05, -5.95], [0, 8.6, -5.95], 0.7, 0.9, VD3, 8); // the eye's mount on the cap

// ---------- THE PORTAL over the back of the belt (the belt runs through it) ----------
const PZ = 5.0, PCY = 6.9, PR = 6.55, NS = 40;
const ringPt = (r, a) => [Math.cos(a) * r, PCY + Math.sin(a) * r];
const arc = (parent, r, th, dep, mat, z, pad) => { // a ring of boxes, leaving out every piece that would enter the belt zone
  for (let i = 0; i < NS; i++) {
    const a0 = i / NS * Math.PI * 2, a1 = (i + 1) / NS * Math.PI * 2;
    const p0 = ringPt(r, a0), p1 = ringPt(r, a1);
    if (!clear(p0[0], p0[1], pad) || !clear(p1[0], p1[1], pad)) continue;
    const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    put(parent, box(len + 0.06, th, dep), mat, [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, z], [0, 0, Math.atan2(p1[1] - p0[1], p1[0] - p0[0])]);
  }
};
arc(root, PR, 1.05, 1.4, VD2, PZ, 0.75); // the black ring
arc(root, PR + 0.62, 0.28, 1.1, VD3, PZ, 0.9); // outer rim
[-1, 1].forEach((fz) => {
  arc(GA, PR - 0.5, 0.16, 0.08, VIO, PZ + fz * 0.72, 0.3); // violet lining, both faces
  arc(GB, PR - 1.0, 0.12, 0.08, PINK, PZ + fz * 0.3, 0.25); // energy rings inside
});
arc(GD, PR - 1.5, 0.12, 0.08, IND, PZ, 0.25);
// the ring dives into the pods: black sockets where it meets them
[-1, 1].forEach((sd) => {
  put(root, box(2.0, 2.4, 2.0), VD3, [sd * 3.55, 1.2, PZ]);
  put(root, box(2.2, 0.3, 2.2), CRY2, [sd * 3.55, 2.45, PZ]);
  put(GA, box(0.08, 1.6, 1.0), VIO, [sd * 4.58, 1.2, PZ]);
});
// the event horizon: a dark membrane filling the ring's upper part (well above the runner), a swirl of light on it
{
  const yb = 8.75, r = PR - 0.4, a0 = Math.asin((yb - PCY) / r);
  const sh = new T.Shape();
  for (let k = 0; k <= 20; k++) { const a = a0 + (Math.PI - 2 * a0) * k / 20; const q = ringPt(r, a); k ? sh.lineTo(q[0], q[1]) : sh.moveTo(q[0], q[1]); }
  sh.lineTo(Math.cos(a0) * r, PCY + Math.sin(a0) * r);
  const g = new T.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }); g.translate(0, 0, -0.06);
  put(root, g, HOR, [0, 0, PZ]);
  [-1, 1].forEach((fz) => {
    for (let arm = 0; arm < 3; arm++) for (let k = 0; k < 9; k++) {
      const ang = arm * Math.PI * 2 / 3 + k * 0.42, rr = 0.5 + k * 0.62;
      const px = Math.cos(ang) * rr * 1.1, py = 11.4 + Math.sin(ang) * rr * 0.5;
      if (py < yb + 0.25 || Math.hypot(px, py - PCY) > r - 0.3) continue;
      put(k % 2 ? GA : GB, box(0.5 - k * 0.03, 0.14, 0.06), k % 2 ? VIO : PINK, [px, py, PZ + fz * 0.1], [0, 0, ang + Math.PI / 2]);
    }
  });
  put(GC, ball(0.55, 1), LIL, [0, 11.4, PZ]); // the singularity
  put(GD, new T.TorusGeometry(0.85, 0.1, 4, 14), IND, [0, 11.4, PZ]);
}
// crystal shards spiking out of the rim
for (let k = 0; k < 11; k++) {
  const a = (8 + k * 16.4) * Math.PI / 180, p = ringPt(PR + 0.5, a), h = k % 2 ? 1.6 : 2.6;
  shard(root, [p[0] + Math.cos(a) * h * 0.35, p[1] + Math.sin(a) * h * 0.35, PZ], [Math.cos(a), Math.sin(a), 0], h, 0.4, k % 2 ? CRY : CRY2);
  if (k % 2 === 0) shard(GC, [p[0] + Math.cos(a) * h * 0.25, p[1] + Math.sin(a) * h * 0.25, PZ + 0.3], [Math.cos(a), Math.sin(a), 0], h * 0.4, 0.13, LIL);
}
// floating shards circling the portal, each held on a thin energy tether
[[18, 8.4, 1.3], [44, 8.5, -1.1], [70, 8.4, 1.2], [110, 8.4, -1.2], [136, 8.5, 1.1], [162, 8.4, -1.3]].forEach(([deg, r, dz], k) => {
  const a = deg * Math.PI / 180, p = ringPt(r, a), q = ringPt(PR + 0.7, a);
  p[1] = Math.min(p[1], 14.6);
  shard(root, [p[0], p[1], PZ + dz], [Math.cos(a) * 0.5, 1, 0.2], 2.3, 0.5, k % 2 ? CRY2 : CRY);
  shard(GC, [p[0], p[1], PZ + dz + 0.3], [Math.cos(a) * 0.5, 1, 0.2], 1.0, 0.16, LIL);
  limb(GD, [q[0], q[1], PZ], [p[0], p[1] - 0.4, PZ + dz], 0.05, 0.05, IND, 4);
});
// a second ring orbiting the portal like a gyroscope, tilted round the upright (again leaving the belt zone clear)
{
  const R2 = 7.9, phi = 0.55, N2 = 44;
  const gp = (a) => [Math.cos(a) * R2 * Math.cos(phi), PCY + Math.sin(a) * R2, PZ + Math.cos(a) * R2 * Math.sin(phi)];
  for (let i = 0; i < N2; i++) {
    const p0 = gp(i / N2 * Math.PI * 2), p1 = gp((i + 1) / N2 * Math.PI * 2);
    if (!clear(p0[0], p0[1], 0.6) || !clear(p1[0], p1[1], 0.6) || p0[1] < 0.6 || p1[1] < 0.6) continue;
    const m = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2, mz = (p0[2] + p1[2]) / 2;
    const s0 = seg3(i % 2 ? root : root, p0, p1, 0.42, 0.42, i % 2 ? VD2 : VD3);
    if (i % 2) seg3(GD, [p0[0], p0[1] + 0.26, p0[2]], [p1[0], p1[1] + 0.26, p1[2]], 0.1, 0.1, IND);
    else seg3(GB, [p0[0], p0[1] + 0.26, p0[2]], [p1[0], p1[1] + 0.26, p1[2]], 0.1, 0.1, PINK);
  }
}
// void tendrils curling up out of the portal sockets, glowing at the tips
[-1, 1].forEach((sd) => [[-1, 1.0], [1, 0.8]].forEach(([dz, sc], k) => {
  const pts = curvePts([[sd * 4.2, 2.2, PZ + dz * 0.6], [sd * 6.2, 2.0 + k, PZ + dz * 1.8], [sd * 7.4, 4.2 + k, PZ + dz * 1.2], [sd * 7.6, 6.6 + k * 1.5, PZ + dz * 0.2], [sd * 7.2, 8.0 + k * 1.6, PZ - dz * 0.6]].map((q) => [q[0] * (k ? 0.95 : 1), q[1] * sc + (1 - sc) * 2, q[2]]), 10);
  chain(root, pts, 0.42, 0.08, VD3, 5);
  pts.forEach((q, j) => { if (j % 3 === 1) put(GA, ball(0.12, 0), VIO, [q[0], q[1] + 0.3 - j * 0.02, q[2]]); });
  put(GB, ball(0.18, 1), PINK, pts[pts.length - 1]);
}));

// (the anti-flicker pad grows grounded pieces a hair below y 0: clamp them back onto the ground)
root.updateMatrixWorld(true);
root.traverse((o) => {
  if (!o.isMesh) return;
  const a = o.geometry.attributes.position, inv = o.matrixWorld.clone().invert(), v = new T.Vector3();
  for (let i = 0; i < a.count; i++) {
    v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld);
    if (v.y < 0) { v.y = 0; v.applyMatrix4(inv); a.setXYZ(i, v.x, v.y, v.z); }
  }
});
fx('body', [0, 11.4, PZ], 'souls', { color: 0xb05aff, color2: 0x5a3aff, rate: 8, light: 6 });
fx('body', [0, 12.4, -6.3], 'lightning', { color: 0xd8a0ff, color2: 0xffffff, rate: 10 });
fx('body', EC, 'aura', { color: 0xb05aff, color2: 0x3a0a6a, rate: 3, light: 6 });
fx('body', [0, PCY + PR + 0.6, PZ], 'glitter', { color: 0xe6d4ff, color2: 0xff4ad8, rate: 8 });
// ==== MODEL END
