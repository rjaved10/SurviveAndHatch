// META {"name":"Thunderstorm Egg","rarity":"Tier 11","egg":"Thunderstorm","anim":"Egg","accent":"#6fe6ff","bg":"#0b1024","cam":[0,2.6,10.5],"look":[0,1.9,0]}
// ==== MODEL START
// THUNDERSTORM EGG (tier 11): an electric reactor egg. A storm-blue studded shell held in copper bands and ribs,
// a glowing reactor CORE WINDOW on the front with a lightning bolt in it, lightning-vein cracks across the shell.
// Three copper TESLA COILS stand round it on an iron reactor plate, braced to the shell, each throwing zig-zag
// lightning ARCS into the egg. A copper lightning rod crowns the top with a crackling glow ball.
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

const STORM = S(0x2c3f7c), STORM2 = S(0x1b2656), COP = S(0xc8732e), COP2 = S(0x8c481b), IRON = S(0x2b2b35);
const GB = G(0x6fe6ff), GW = G(0xf2fdff), GY = G(0xffee5a);

// ================= SHELL =================
put(root, shellGeo(14, 16), STORM);
// dark storm-cloud mottling pressed onto the shell
[[0.9, 2.3], [2.25, -2.0], [1.4, 2.9], [2.45, 1.0], [0.75, -1.1], [1.85, -2.85], [2.0, 1.9]].forEach(([y, th], i) => face(flat(0.42, 0.3, 0.06, 1), STORM2, y, th, 0.0, i * 0.7));
// copper bands top + bottom, with iron rivets
band(0.5, 0.03, 0.09, COP, 20);
band(2.6, 0.03, 0.08, COP, 18);
for (let k = 0; k < 8; k++) {
  const th = (k + 0.5) * Math.PI / 4;
  face(box(0.12, 0.12, 0.1), IRON, 0.5, th, 0.12, 0.78);
  face(box(0.11, 0.11, 0.1), IRON, 2.6, th, 0.1, 0.78);
}
// four copper ribs joining the bands
[0.785, -0.785, 2.356, -2.356].forEach((th) => path(onShell([0.5, 0.85, 1.2, 1.55, 1.9, 2.25, 2.6].map((y) => [y, th]), 0.03), 0.055, COP2, 4));
// lightning-vein cracks across the shell (blue with white-hot kinks)
const cr = [
  [[2.0, 0.28], [2.2, 0.18], [2.35, 0.42], [2.55, 0.3]],
  [[1.95, -0.3], [2.15, -0.5], [2.3, -0.35], [2.5, -0.6]],
  [[1.0, 0.35], [0.85, 0.55], [0.7, 0.42], [0.55, 0.65]],
  [[1.0, -0.38], [0.82, -0.25], [0.68, -0.5]],
  [[2.4, 2.6], [2.0, 2.85], [1.7, 2.6], [1.35, 2.95], [1.0, 2.7], [0.65, 3.0]],
  [[2.3, -2.6], [1.95, -2.9], [1.6, -2.65], [1.25, -3.05]],
  [[1.7, 1.3], [1.45, 1.5], [1.2, 1.3], [0.95, 1.6]],
  [[1.7, -1.3], [1.45, -1.55], [1.2, -1.35], [0.95, -1.65]],
];
cr.forEach((c) => path(onShell(c, 0.02), 0.04, GB, 4, GW));

// ================= THE CORE WINDOW (front) =================
const W = fr(1.5, 0, 0.0);
put(W, new T.TorusGeometry(0.52, 0.13, 5, 14), COP, [0, 0, 0.05]);
put(W, new T.TorusGeometry(0.72, 0.045, 4, 18), GB, [0, 0, 0.0]);
put(W, cylZ(0.44, 0.08, 10), GB, [0, 0, 0.02]);
put(W, cylZ(0.27, 0.08, 10), GW, [0, 0, 0.06]);
// the bolt in the window
put(W, box(0.12, 0.34, 0.06), GY, [0.06, 0.15, 0.13], [0, 0, 0.45]);
put(W, box(0.26, 0.08, 0.06), GY, [0, 0, 0.13]);
put(W, box(0.12, 0.34, 0.06), GY, [-0.06, -0.15, 0.13], [0, 0, 0.45]);
for (let k = 0; k < 4; k++) { const a = (k + 0.5) * Math.PI / 2; put(W, box(0.13, 0.13, 0.12), IRON, [Math.cos(a) * 0.52, Math.sin(a) * 0.52, 0.17], [0, 0, a]); }
// copper conduit clamps on either side of the window
[-1, 1].forEach((sd) => face(box(0.18, 0.5, 0.12), COP2, 1.5, sd * 0.68, 0.05));

// ================= REACTOR PLATE + TESLA COILS =================
put(root, new T.CylinderGeometry(2.25, 2.3, 0.12, 12), IRON, [0, 0.06, 0]);
const ringG = new T.TorusGeometry(2.27, 0.06, 4, 24); ringG.rotateX(Math.PI / 2);
put(root, ringG, COP, [0, 0.12, 0]);
const RC = 1.88;
[-1.25, 1.25, Math.PI].forEach((th, ci) => {
  const cx = RC * Math.sin(th), cz = -RC * Math.cos(th);
  put(root, box(0.6, 0.22, 0.6), IRON, [cx, 0.2, cz], [0, -th, 0]);
  put(root, new T.CylinderGeometry(0.14, 0.18, 2.3, 6), COP2, [cx, 1.3, cz]);
  for (let k = 0; k < 7; k++) {
    const tg = new T.TorusGeometry(0.25 - k * 0.012, 0.065, 3, 8); tg.rotateX(Math.PI / 2);
    put(root, tg, COP, [cx, 0.55 + k * 0.24, cz]);
  }
  put(root, new T.CylinderGeometry(0.3, 0.3, 0.06, 8), IRON, [cx, 2.28, cz]);
  const tt = new T.TorusGeometry(0.36, 0.11, 4, 10); tt.rotateX(Math.PI / 2);
  put(root, tt, COP, [cx, 2.55, cz]);
  put(root, ball(0.21, 1), GB, [cx, 2.66, cz]);
  put(root, ball(0.11, 1), GW, [cx, 2.84, cz]);
  // braces: coil -> shell (top) and coil foot -> egg foot (cable on the plate)
  limb(root, [cx * 0.94, 2.05, cz * 0.94], sp(2.05, th, 0.0), 0.06, 0.06, COP2, 4);
  limb(root, [cx * 0.94, 2.05, cz * 0.94], [cx, 2.05, cz], 0.08, 0.08, IRON, 4);
  limb(root, [cx * 0.85, 0.2, cz * 0.85], sp(0.22, th, 0.0), 0.07, 0.07, COP2, 4);
  // lightning ARCS from the coil top into the egg
  const top = [cx * 0.92, 2.72, cz * 0.92];
  path(bolt(top, sp(2.75, th * 0.82, 0.02), 4, 0.14), 0.045, GB, 4, GW);
  path(bolt(top, sp(1.65, th + (ci === 2 ? 0.5 : -Math.sign(th) * 0.45), 0.02), 5, 0.16), 0.04, GB, 4, GW);
});

// ================= LIGHTNING ROD (top) =================
limb(root, [0, 3.08, 0], [0, 3.72, 0], 0.07, 0.045, COP, 5);
const rr = new T.TorusGeometry(0.15, 0.04, 3, 8); rr.rotateX(Math.PI / 2);
put(root, rr, COP2, [0, 3.35, 0]);
put(root, rr, COP2, [0, 3.5, 0]);
put(root, ball(0.17, 1), GB, [0, 3.84, 0]);
put(root, ball(0.08, 1), GW, [0, 3.84, -0.12]);
path(bolt([0, 3.84, 0], sp(2.9, 1.3, 0.02), 3, 0.12), 0.035, GW, 4);
path(bolt([0, 3.84, 0], sp(2.95, -2.4, 0.02), 3, 0.12), 0.035, GW, 4);

// ================= VFX (3) =================
fx('body', [0, 3.84, 0], 'lightning', { color: 0x6fe6ff, color2: 0xffffff, rate: 8, size: [0.3, 0.08], speed: [3, 5], light: 6 });
fx('body', [0, 1.5, -1.3], 'sparks', { color: 0x9ff2ff, color2: 0xffffff, rate: 8, light: 5 });
fx('body', [0, 1.6, 0], 'aura', { onPart: true, color: 0x46b8ff, color2: 0x10204e, rate: 3, size: [1.2, 2.0] });
// ==== MODEL END
