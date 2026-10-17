// META {"name":"Shadow Egg","rarity":"Tier 13","egg":"Shadow","anim":"Egg","accent":"#a83cff","bg":"#0b0712","cam":[0,2.7,11],"look":[0,2.0,0]}
// ==== MODEL START
// SHADOW EGG (tier 13): a DEMONIC egg. A black studded shell split by cracks of violet fire, ONE HUGE GLOWING EYE
// glaring from the front under a heavy V brow, two great curling demon horns, a crown of violet flame tongues on
// top, dorsal spikes down the back, four black talons gripping its foot, and two iron chains wrapped round it,
// crossing at the front and locked with a padlock whose keyhole burns violet.
// ---- egg shell kit: a lathed egg ~3.2 tall, ~2.26 wide, flat little foot on y = 0, front = -Z
const Y0 = 1.6 * (1 - Math.cos(0.35)), KY = 3.2 / (3.2 - Y0);
const shR = (y) => { const c = Math.min(Math.max(1 - (y / KY + Y0) / 1.6, -1), 1); const a = Math.acos(c); return 1.12 * Math.sin(a) * (1 + 0.1 * Math.cos(a)); };
const shellGeo = (n, seg) => { const pts = [new T.Vector2(0, 0)]; for (let i = 0; i <= n; i++) { const a = 0.35 + (Math.PI - 0.35) * i / n; pts.push(new T.Vector2(Math.max(1.12 * Math.sin(a) * (1 + 0.1 * Math.cos(a)), 0.0001), (1.6 * (1 - Math.cos(a)) - Y0) * KY)); } return new T.LatheGeometry(pts, seg); };
const sn = (y, th) => { const d = (shR(Math.min(y + 0.01, 3.2)) - shR(y - 0.01)) / 0.02; return V(Math.sin(th), -d, -Math.cos(th)).normalize(); };
const sp = (y, th, off) => { const r = shR(y), n = sn(y, th), o = off || 0; return [r * Math.sin(th) + n.x * o, y + n.y * o, -r * Math.cos(th) + n.z * o]; };
const cp = (y, th, off) => { const r = shR(y) + (off || 0); return [r * Math.sin(th), y, -r * Math.cos(th)]; };
const fr = (y, th, off) => { const g = new T.Group(); const p = sp(y, th, off || 0); g.position.set(p[0], p[1], p[2]); const z = sn(y, th), x = V(0, 1, 0).cross(z).normalize(), yy = z.clone().cross(x); g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, yy, z)); root.add(g); return g; };
const face = (geo, mat, y, th, off, roll) => { const m = put(fr(y, th, off), geo, mat, [0, 0, 0]); if (roll) m.rotation.z = roll; return m; };
const band = (y, off, tube, mat, seg) => { const g = new T.TorusGeometry(shR(y) + off, tube, 4, seg || 20); g.rotateX(Math.PI / 2); return put(root, g, mat, [0, y, 0]); };
const path = (pts, r, mat, seg, alt) => { for (let i = 0; i < pts.length - 1; i++) limb(root, pts[i], pts[i + 1], r, r, alt && i % 3 === 1 ? alt : mat, seg || 4); };
const onShell = (yt, off) => yt.map(([y, th]) => sp(y, th, off));
const cylZ = (r, h, seg) => { const g = new T.CylinderGeometry(r, r, h, seg || 10); g.rotateX(Math.PI / 2); return g; };
// a zig-zag bolt from a to b: k kinks, sideways jitter w (deterministic)
const bolt = (a, b, k, w) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const sideA = V(0, 1, 0).cross(d).normalize(), sideB = d.clone().cross(sideA).normalize();
  const out = [a];
  for (let i = 1; i < k; i++) {
    const t = i / k, s = (i % 2 ? 1 : -1) * w * (0.6 + 0.4 * Math.sin(i * 2.7)), s2 = w * 0.5 * Math.cos(i * 1.9);
    out.push([a[0] + d.x * t + sideA.x * s + sideB.x * s2, a[1] + d.y * t + sideA.y * s + sideB.y * s2, a[2] + d.z * t + sideA.z * s + sideB.z * s2]);
  }
  out.push(b);
  return out;
};

const BK = S(0x17131f), BK2 = S(0x0b0910), DK = S(0x2b2338), IRN = S(0x3c3747), IRN2 = S(0x26222e);
const GV = G(0xa83cff), GW = G(0xf3dcff), GP = G(0xff3ad0);

// ================= SHELL =================
put(root, shellGeo(14, 16), BK);
[[0.8, 2.2], [2.3, -1.95], [1.5, 2.85], [2.5, 1.15], [1.3, -2.6]].forEach(([y, th], i) => face(flat(0.45, 0.32, 0.06, 1), i % 2 ? BK2 : DK, y, th, 0.0, i * 0.8));
// cracks of violet fire (white-hot kinks), several radiating from the eye
[
  [[2.3, 0.5], [2.5, 0.75], [2.65, 0.6], [2.85, 0.9]],
  [[2.3, -0.5], [2.5, -0.72], [2.7, -0.55], [2.88, -0.85]],
  [[1.6, 0.72], [1.45, 1.0], [1.65, 1.25], [1.4, 1.55], [1.55, 1.85]],
  [[1.6, -0.72], [1.4, -1.0], [1.6, -1.3], [1.35, -1.6], [1.5, -1.9]],
  [[2.7, 2.2], [2.35, 2.5], [2.05, 2.25], [1.7, 2.6], [1.35, 2.35], [1.0, 2.7]],
  [[2.6, -2.3], [2.25, -2.55], [1.9, -2.3], [1.55, -2.65], [1.2, -2.4]],
  [[1.15, 0.45], [0.95, 0.65], [0.7, 0.5], [0.45, 0.75]],
  [[1.15, -0.45], [0.92, -0.62], [0.7, -0.48], [0.45, -0.7]],
  [[2.8, 3.1], [2.5, 2.9], [2.2, 3.15], [1.9, 2.95]],
].forEach((c) => path(onShell(c, 0.02), 0.05, GV, 4, GW));

// ================= THE EYE =================
const E = fr(1.72, 0, 0.0);
put(E, blob(1.02, 0.68, 0.22, 1), BK2, [0, 0, 0.02]);
put(E, new T.TorusGeometry(0.98, 0.05, 3, 16), GV, [0, 0, 0.05]).scale.set(1, 0.66, 1);
put(E, blob(0.88, 0.56, 0.18, 1), GP, [0, -0.02, 0.1]);
put(E, cylZ(0.42, 0.1, 12), GW, [0, -0.02, 0.17]);
put(E, cylZ(0.33, 0.1, 12), GV, [0, -0.02, 0.21]);
put(E, box(0.12, 0.6, 0.1), P(0x050308), [0, -0.02, 0.28]);
put(E, ball(0.07, 1), G(0xffffff), [0.15, 0.15, 0.31]);
// heavy V brow (inner ends low = glaring) + lower lid
[-1, 1].forEach((sd) => {
  put(E, box(1.05, 0.26, 0.24), DK, [sd * 0.5, 0.56, 0.1], [0, 0, sd * 0.34]);
  spike(E, [sd * 1.0, 0.74, 0.04], [sd * 0.8, 0.6, 0.1], 0.42, 0.1, BK2, 4);
});
put(E, box(1.2, 0.14, 0.18), DK, [0, -0.6, 0.08]);

// ================= HORNS =================
[-1, 1].forEach((sd) => {
  const b = sp(2.5, sd * 0.95, -0.08);
  const hp = curvePts([b, [sd * 1.5, 2.95, -0.35], [sd * 1.95, 3.5, -0.3], [sd * 1.95, 4.05, -0.5], [sd * 1.65, 4.35, -0.8]], 8);
  for (let i = 0; i < hp.length - 1; i++) {
    const r1 = 0.32 - 0.28 * i / (hp.length - 1), r2 = 0.32 - 0.28 * (i + 1) / (hp.length - 1);
    limb(root, hp[i], hp[i + 1], r1, r2, i % 2 ? BK : BK2, 6);
  }
  const e = hp[hp.length - 1], e2 = hp[hp.length - 2];
  spike(root, e, [e[0] - e2[0], e[1] - e2[1], e[2] - e2[2]], 0.3, 0.05, GV, 4);
  // glowing rings round the horn base
  [1, 3].forEach((i) => {
    const d = V(hp[i + 1][0] - hp[i][0], hp[i + 1][1] - hp[i][1], hp[i + 1][2] - hp[i][2]).normalize();
    const m = put(root, new T.TorusGeometry(0.3 - 0.28 * i / 8 + 0.01, 0.04, 3, 10), GV, hp[i]);
    m.quaternion.setFromUnitVectors(V(0, 0, 1), d);
  });
  put(root, blob(0.36, 0.3, 0.36, 1), DK, b);
});

// ================= CROWN OF VIOLET FLAME =================
for (let k = 0; k < 6; k++) {
  const th = (k + 0.5) * Math.PI / 3, n = sn(2.85, th);
  const dir = [n.x * 0.6, 1, n.z * 0.6];
  spike(root, sp(2.85, th, -0.05), dir, 0.75 + (k % 2) * 0.25, 0.2, GV, 4);
  spike(root, sp(2.85, th, -0.02), dir, 0.45 + (k % 2) * 0.15, 0.1, GW, 4);
}
spike(root, [0, 3.05, 0], [0, 1, 0], 0.95, 0.24, GV, 5);
spike(root, [0, 3.1, 0], [0, 1, 0], 0.55, 0.12, GW, 4);

// ================= DORSAL SPIKES (back) =================
[0.75, 1.2, 1.65, 2.1, 2.5].forEach((y, i) => {
  const n = sn(y, Math.PI);
  spike(root, sp(y, Math.PI, -0.05), [n.x, n.y + 0.3, n.z], 0.6 - Math.abs(i - 2) * 0.08, 0.17, BK2, 5);
});

// ================= TALONS gripping the foot =================
[0.75, -0.75, 2.35, -2.35].forEach((th) => {
  const tp = [cp(0.1, th, 0.3), sp(0.45, th, 0.12), sp(0.9, th, 0.08), sp(1.3, th, 0.05)];
  for (let i = 0; i < tp.length - 1; i++) limb(root, tp[i], tp[i + 1], 0.15 - i * 0.04, 0.11 - i * 0.04, i === 1 ? DK : BK2, 5);
  spike(root, tp[0], [tp[0][0], -0.05, tp[0][2]], 0.4, 0.12, BK2, 4);
  const a = tp[2], b = tp[3];
  spike(root, b, [b[0] - a[0], b[1] - a[1], b[2] - a[2]], 0.35, 0.07, GV, 4);
});

// ================= CHAINS + PADLOCK =================
const links = (pts) => {
  for (let i = 0; i < pts.length - 1; i++) {
    const p = pts[i], q = pts[i + 1];
    const d = V(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize();
    const m = put(root, new T.TorusGeometry(0.13, 0.045, 3, 6), i % 2 ? IRN : IRN2, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]);
    m.quaternion.setFromUnitVectors(V(1, 0, 0), d);
    if (i % 2) m.rotateX(Math.PI / 2);
    m.scale.set(1.35, 1, 1);
  }
};
[1, -1].forEach((sg) => {
  const pts = [];
  for (let i = 0; i <= 26; i++) { const th = -Math.PI + i * 2 * Math.PI / 26; pts.push(sp(1.35 - 0.5 * Math.cos(th) + sg * 0.35 * Math.sin(th), th, 0.07)); }
  links(pts);
});
const PL = cp(0.85, 0, 0.12);
put(root, new T.TorusGeometry(0.15, 0.05, 4, 10), IRN, [0, 0.72, PL[2] - 0.05]);
put(root, box(0.48, 0.4, 0.2), IRN2, [0, 0.45, PL[2] - 0.12]);
put(root, box(0.08, 0.16, 0.06), GV, [0, 0.47, PL[2] - 0.24]);
put(root, box(0.05, 0.05, 0.06), GW, [0, 0.52, PL[2] - 0.26]);

// ================= VFX (3) =================
fx('body', [0, 3.5, 0], 'flame', { color: 0xa83cff, color2: 0xf3dcff, rate: 8, size: [0.55, 0.1], speed: [1.0, 1.8], light: 6 });
fx('body', [0, 1.8, 0], 'souls', { onPart: true, color: 0xb46bff, color2: 0x3a0a6e, rate: 6 });
fx('body', [0, 1.6, 0], 'aura', { onPart: true, color: 0x8a2aff, color2: 0x12001e, rate: 3, size: [1.3, 2.2] });
// ==== MODEL END
