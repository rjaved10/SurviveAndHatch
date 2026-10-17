// META {"name":"Wasteland Egg","rarity":"Tier 12","egg":"Wasteland","anim":"Egg","accent":"#7dff3a","bg":"#141a0c","cam":[0,2.6,10.5],"look":[0,1.9,0]}
// ==== MODEL START
// WASTELAND EGG (tier 12): a radioactive egg LOCKED IN A RUSTY HAZARD CAGE. A sick olive studded shell split by
// glowing toxic-green cracks, a yellow-and-black hazard belt, a big radiation trefoil on the front. Radioactive goo
// pools on its crown and drips down the shell into a glowing puddle round its foot. Riveted rust bars + rings cage
// it, capped by a hub and lifting hook; two leaking toxic canisters pump glowing goo into it through hoses.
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

const SH = S(0x5d6b2b), SH2 = S(0x414b1d), RUST = S(0x8e4a22), RUST2 = S(0x5c2f17), STEEL = S(0x4b4c53);
const YEL = S(0xf0be1c), BLK = S(0x1d1b1e);
const GOO = G(0x7dff3a), GOO2 = G(0xdcff70);

// ================= SHELL =================
put(root, shellGeo(14, 16), SH);
// corrosion patches + rust blooms
[[0.7, 2.2], [2.3, -1.9], [1.5, 2.8], [2.45, 1.2], [1.35, -2.6], [2.1, 2.4]].forEach(([y, th], i) => face(flat(0.4, 0.3, 0.06, 1), i % 2 ? RUST2 : SH2, y, th, 0.0, i * 0.9));
// glowing toxic cracks (green, hot yellow-green kinks)
[
  [[2.35, 0.55], [2.1, 0.75], [1.9, 0.6], [1.65, 0.9], [1.4, 0.75]],
  [[2.35, -0.6], [2.15, -0.8], [1.85, -0.62], [1.6, -0.95]],
  [[2.5, 2.5], [2.1, 2.75], [1.8, 2.5], [1.45, 2.85], [1.15, 2.6]],
  [[2.4, -2.3], [2.05, -2.55], [1.75, -2.3], [1.45, -2.6]],
  [[1.9, 1.6], [1.6, 1.8], [1.4, 1.55], [1.15, 1.75]],
  [[1.9, -1.55], [1.6, -1.8], [1.35, -1.6]],
].forEach((c) => path(onShell(c, 0.02), 0.045, GOO, 4, GOO2));

// ================= HAZARD BELT =================
const hb = new T.CylinderGeometry(shR(1.06) + 0.05, shR(0.64) + 0.05, 0.42, 20, 1, true);
put(root, hb, BLK, [0, 0.85, 0]);
for (let k = 0; k < 14; k++) face(box(0.17, 0.5, 0.05), YEL, 0.85, (k / 14) * Math.PI * 2, 0.08, 0.6);
band(1.07, 0.06, 0.045, STEEL, 20);
band(0.63, 0.06, 0.045, STEEL, 18);

// ================= RADIATION EMBLEM (front) =================
const E = fr(1.9, 0, 0.0);
put(E, cylZ(0.46, 0.08, 12), YEL, [0, 0, 0.04]);
put(E, new T.TorusGeometry(0.47, 0.06, 4, 14), BLK, [0, 0, 0.06]);
put(E, new T.TorusGeometry(0.62, 0.045, 4, 16), GOO, [0, 0, 0.0]);
for (let k = 0; k < 3; k++) {
  const sg = new T.CylinderGeometry(0.38, 0.38, 0.06, 4, 1, false, k * Math.PI * 2 / 3 + Math.PI / 3, Math.PI / 3);
  sg.rotateX(Math.PI / 2);
  put(E, sg, BLK, [0, 0, 0.1]);
}
put(E, cylZ(0.13, 0.06, 8), YEL, [0, 0, 0.11]);
put(E, cylZ(0.08, 0.06, 8), BLK, [0, 0, 0.14]);

// ================= RADIOACTIVE GOO: crown, drips, puddle =================
put(root, blob(0.66, 0.22, 0.66, 1), GOO, [0, 3.02, 0]);
put(root, blob(0.36, 0.14, 0.36, 1), GOO2, [0, 3.17, 0]);
let dripEnd = null;
[[0.35, 2.35], [1.15, 1.7], [1.9, 2.1], [2.7, 1.45], [-0.4, 2.4], [-1.2, 1.55], [-2.0, 2.0], [-2.75, 1.6]].forEach(([th, yEnd], i) => {
  const ys = []; for (let y = 2.95; y > yEnd; y -= 0.22) ys.push([y, th + 0.04 * Math.sin(y * 5 + i)]);
  ys.push([yEnd, th]);
  const pts = onShell(ys, 0.03);
  for (let s = 0; s < pts.length - 1; s++) { const r = 0.1 - 0.035 * s / pts.length; limb(root, pts[s], pts[s + 1], r, r, GOO, 4); }
  const d = sp(yEnd - 0.1, th, 0.07);
  put(root, blob(0.11, 0.14, 0.11, 1), GOO2, d);
  if (i === 0) dripEnd = d;
});
put(root, blob(1.55, 0.05, 1.55, 1), GOO, [0, 0.02, 0]);
[[0.9, 0.04, -0.95], [-1.15, 0.04, -0.55], [0.55, 0.04, 1.2], [-0.7, 0.04, 1.05]].forEach((p) => put(root, ball(0.12, 1), GOO2, p));

// ================= THE RUST CAGE =================
const CO = 0.34;
[[0.2, 0.09], [1.55, 0.075], [2.85, 0.07]].forEach(([y, t]) => band(y, CO, t, RUST, 22));
const CY = [0.2, 0.62, 1.05, 1.55, 2.0, 2.45, 2.85];
for (let k = 0; k < 8; k++) {
  const th = Math.PI / 8 + k * Math.PI / 4;
  path(CY.map((y) => cp(y, th, CO)), 0.07, k % 2 ? RUST : RUST2, 4);
  [0.2, 1.55, 2.85].forEach((y) => put(root, box(0.17, 0.17, 0.17), STEEL, cp(y, th, CO), [0, -th, 0]));
  if (k % 2 === 0) limb(root, cp(2.85, th, CO), [0, 3.55, 0], 0.06, 0.05, RUST2, 4);
}
put(root, new T.CylinderGeometry(0.2, 0.24, 0.22, 8), STEEL, [0, 3.55, 0]);
put(root, new T.TorusGeometry(0.2, 0.06, 4, 10), RUST, [0, 3.83, 0]);
// warning stripes on the bottom cage ring
for (let k = 0; k < 10; k++) { const th = (k + 0.5) * Math.PI / 5; put(root, box(0.12, 0.16, 0.05), YEL, cp(0.2, th, CO + 0.09), [0, -th, 0.6]); }

// ================= TOXIC CANISTERS + HOSES =================
[-1, 1].forEach((sd) => {
  const th = sd * 2.45, R = 2.0;
  const cx = R * Math.sin(th), cz = -R * Math.cos(th);
  put(root, new T.CylinderGeometry(0.34, 0.36, 1.35, 8), STEEL, [cx, 0.68, cz]);
  put(root, new T.CylinderGeometry(0.37, 0.37, 0.16, 8), RUST, [cx, 0.12, cz]);
  put(root, new T.CylinderGeometry(0.37, 0.37, 0.16, 8), RUST, [cx, 1.3, cz]);
  put(root, new T.CylinderGeometry(0.36, 0.36, 0.2, 8, 1, true), YEL, [cx, 0.42, cz]);
  put(root, new T.CylinderGeometry(0.355, 0.355, 0.4, 8, 1, true), GOO, [cx, 0.85, cz]);
  put(root, new T.CylinderGeometry(0.14, 0.18, 0.2, 6), RUST2, [cx, 1.48, cz]);
  // hose: canister top -> arcs over -> plugs into the shell (steel hose, glowing glass sections)
  const end = sp(2.25, sd * 1.75, 0.02);
  const hp = curvePts([[cx, 1.55, cz], [cx * 0.95, 2.45, cz * 0.95], [cx * 0.72, 2.85, cz * 0.72], [end[0] * 1.25, end[1] + 0.25, end[2] * 1.25], end], 9);
  for (let s = 0; s < hp.length - 1; s++) limb(root, hp[s], hp[s + 1], 0.1, 0.1, s % 2 ? GOO : STEEL, 6);
  face(cylZ(0.17, 0.16, 8), RUST, 2.25, sd * 1.75, 0.04);
  // leak: goo dribbling down the canister
  limb(root, [cx * 0.83, 1.3, cz * 0.83], [cx * 0.83, 0.7, cz * 0.83], 0.06, 0.04, GOO, 4);
  put(root, blob(0.08, 0.11, 0.08, 1), GOO2, [cx * 0.83, 0.62, cz * 0.83]);
});

// ================= VFX (3) =================
fx('body', dripEnd, 'drip', { color: 0x7dff3a, color2: 0x3dbb1f, rate: 4 });
fx('body', [0, 0.1, 0], 'bubbles', { color: 0x9dff5a, color2: 0xe6ffb0, rate: 6, spread: 60, light: 5 });
fx('body', [0, 3.25, 0], 'smoke', { color: 0x5ed13a, color2: 0x24401a, rate: 4 });
// ==== MODEL END
