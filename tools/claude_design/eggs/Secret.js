// META {"name":"Secret Egg","rarity":"Tier 14","egg":"Secret","anim":"Egg","accent":"#5ff2ff","bg":"#07060f","cam":[0,2.7,11],"look":[0,2.0,0]}
// ==== MODEL START
// SECRET EGG (tier 14): a FORBIDDEN egg. Polished obsidian studded shell laced with gold filigree scrollwork and
// gold bands set with glowing gems; a huge glowing QUESTION RUNE on a gold-ringed plaque on the front. Around it
// stands a cage of gold bars (from a base ring on the ground to a crown ring tied to the egg's finial) carrying a
// floating belt of rune tablets on a glowing energy ring; a magenta diamond hovers on the gold spire on top.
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

const OB = S(0x16121f), OB2 = S(0x0a0811), GD = S(0xdcaa3c), GD2 = S(0x9c7222);
const GC = G(0x5ff2ff), GM = G(0xff4ae6), GW = G(0xf2ffff);

// ================= SHELL =================
put(root, shellGeo(14, 16), OB);
[[0.8, 2.2], [2.3, -1.95], [1.5, 2.9], [2.45, 1.15], [1.25, -2.55], [0.7, -1.2]].forEach(([y, th], i) => face(flat(0.42, 0.3, 0.06, 1), OB2, y, th, 0.0, i * 0.8));
// gold bands set with gems
band(0.38, 0.03, 0.08, GD, 20);
band(2.72, 0.03, 0.07, GD, 18);
for (let k = 0; k < 8; k++) {
  const th = (k + 0.5) * Math.PI / 4;
  face(box(0.14, 0.14, 0.08), k % 2 ? GM : GC, 0.38, th, 0.11, Math.PI / 4);
  face(box(0.12, 0.12, 0.08), k % 2 ? GC : GM, 2.72, th, 0.1, Math.PI / 4);
}
// gold filigree scrollwork: S-curves between the bands, curled ends + gold beads
[1.0, -1.0, 2.05, -2.05, Math.PI].forEach((th0, j) => {
  const pts = [];
  for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([0.55 + t * 2.0, th0 + 0.2 * Math.sin(t * Math.PI * 2 + j)]); }
  path(onShell(pts, 0.02), 0.035, GD, 4);
  [[0.55, 1], [2.55, -1]].forEach(([y0, s]) => {
    const c = pts[s > 0 ? 0 : 10][1], curl = [];
    for (let a = 0; a <= 6; a++) curl.push([y0 + s * 0.12 * (1 - Math.cos(a * 0.9)), c + 0.13 * Math.sin(a * 0.9) * (1 - a / 9)]);
    path(onShell(curl, 0.02), 0.03, GD2, 4);
  });
  put(root, ball(0.06, 0), GD, sp(1.55, th0 + 0.2 * Math.sin(Math.PI + j), 0.04));
  // little glowing rune ticks along the scroll
  face(box(0.05, 0.16, 0.05), GC, 1.05, th0 + 0.25, 0.03, 0.3);
  face(box(0.05, 0.16, 0.05), GM, 2.1, th0 - 0.25, 0.03, -0.3);
});

// ================= THE QUESTION RUNE (front) =================
const R = fr(1.65, 0, 0.0);
put(R, cylZ(0.58, 0.08, 12), OB2, [0, 0, 0.03]);
put(R, new T.TorusGeometry(0.58, 0.08, 4, 16), GD, [0, 0, 0.06]);
put(R, new T.TorusGeometry(0.74, 0.035, 3, 18), GM, [0, 0, 0.02]);
for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; put(R, box(0.16, 0.16, 0.1), GD2, [Math.cos(a) * 0.66, Math.sin(a) * 0.66, 0.06], [0, 0, Math.PI / 4]); }
const q = [];
for (let i = 0; i <= 7; i++) { const a = (150 - i * 240 / 7) * Math.PI / 180; q.push([0.2 * Math.cos(a), 0.14 + 0.2 * Math.sin(a), 0.11]); }
q.push([0, -0.18, 0.11]);
for (let i = 0; i < q.length - 1; i++) limb(R, q[i], q[i + 1], 0.06, 0.06, GC, 4);
for (let i = 0; i < q.length - 1; i++) limb(R, [q[i][0], q[i][1], 0.16], [q[i + 1][0], q[i + 1][1], 0.16], 0.025, 0.025, GW, 3);
put(R, box(0.13, 0.13, 0.1), GC, [0, -0.34, 0.11], [0, 0, Math.PI / 4]);
put(R, box(0.06, 0.06, 0.1), GW, [0, -0.34, 0.16], [0, 0, Math.PI / 4]);

// ================= THE RUNE CAGE =================
const CO = 0.5;
const ringAt = (y, t, mat) => { const g = new T.TorusGeometry(shR(y) + CO, t, 4, 24); g.rotateX(Math.PI / 2); return put(root, g, mat, [0, y, 0]); };
ringAt(0.1, 0.1, GD);
ringAt(2.95, 0.07, GD);
ringAt(1.6, 0.04, GC);
const CY = [0.1, 0.5, 1.0, 1.6, 2.2, 2.65, 2.95];
const glyphs = [[[0, 0.1, 0.06, 0.2, 0], [0, -0.08, 0.2, 0.05, 0]], [[0, 0, 0.18, 0.05, 0.8], [0, 0, 0.18, 0.05, -0.8]], [[-0.05, 0, 0.05, 0.26, 0], [0.05, 0.05, 0.05, 0.16, 0]], [[0, 0.06, 0.16, 0.05, 0], [0, -0.06, 0.16, 0.05, 0], [0, 0, 0.05, 0.22, 0]]];
for (let k = 0; k < 8; k++) {
  const th = Math.PI / 8 + k * Math.PI / 4;
  path(CY.map((y) => cp(y, th, CO)), 0.055, GD, 4);
  [0.6, 2.4].forEach((y) => put(root, box(0.08, 0.14, 0.08), k % 2 ? GM : GC, cp(y, th, CO + 0.05), [0, -th, 0]));
  // rune tablet on the bar, riding the energy ring (the two in front of the rune are left off)
  if (k === 0 || k === 7) continue;
  const t = new T.Group(); const p = cp(1.6, th, CO + 0.06);
  t.position.set(p[0], p[1], p[2]); t.rotation.y = -th; root.add(t);
  put(t, box(0.34, 0.46, 0.08), OB2, [0, 0, 0]);
  put(t, box(0.4, 0.06, 0.1), GD, [0, 0.24, 0]);
  put(t, box(0.4, 0.06, 0.1), GD, [0, -0.24, 0]);
  glyphs[k % 4].forEach(([x, y, w, h, rz]) => put(t, box(w, h, 0.06), k % 2 ? GM : GC, [x, y, -0.05], [0, 0, rz]));
  if (k % 2 === 0) limb(root, cp(2.95, th, CO), [0, 3.3, 0], 0.045, 0.04, GD2, 4);
}

// forbidden glow cracks in the obsidian (cyan, magenta kinks) radiating from the rune
[
  [[2.3, 0.4], [2.5, 0.62], [2.62, 0.45]],
  [[2.3, -0.42], [2.48, -0.6], [2.62, -0.5]],
  [[1.0, 0.4], [0.82, 0.6], [0.62, 0.48]],
  [[1.0, -0.42], [0.8, -0.58], [0.6, -0.45]],
  [[2.4, 2.6], [2.1, 2.8], [1.85, 2.55], [1.55, 2.75], [1.25, 2.5], [0.95, 2.7]],
  [[1.9, 1.45], [1.65, 1.62], [1.4, 1.45]],
  [[1.9, -1.45], [1.65, -1.62], [1.4, -1.48]],
].forEach((c) => path(onShell(c, 0.02), 0.04, GC, 4, GM));
// a second, tilted energy ring (magenta) threading through the cage bars
const tr = new T.TorusGeometry(1.55, 0.04, 3, 28); tr.rotateX(Math.PI / 2);
put(root, tr, GM, [0, 1.65, 0], [0.3, 0, 0.18]);
// obsidian shards erupting from the base ring between the bars
for (let k = 0; k < 8; k++) {
  const th = k * Math.PI / 4, d = cp(0.1, th, CO);
  if (k === 0) continue;
  spike(root, [d[0] * 0.92, 0.15, d[2] * 0.92], [Math.sin(th) * 0.45, 1, -Math.cos(th) * 0.45], 0.7 + (k % 3) * 0.15, 0.17, OB2, 4);
  spike(root, [d[0] * 0.92, 0.15, d[2] * 0.92], [Math.sin(th) * 0.45, 1, -Math.cos(th) * 0.45], 0.45 + (k % 3) * 0.1, 0.07, k % 2 ? GM : GC, 4);
}

// ================= SPIRE + HOVERING DIAMOND =================
put(root, new T.CylinderGeometry(0.16, 0.26, 0.24, 8), GD, [0, 3.2, 0]);
spike(root, [0, 3.3, 0], [0, 1, 0], 0.5, 0.1, GD, 5);
put(root, new T.OctahedronGeometry(0.24, 0), GM, [0, 3.95, 0]).scale.set(0.9, 1.5, 0.9);
put(root, new T.OctahedronGeometry(0.12, 0), GW, [0, 3.95, 0]).scale.set(0.9, 1.5, 0.9);
const hr = new T.TorusGeometry(0.34, 0.03, 3, 14); hr.rotateX(Math.PI / 2);
put(root, hr, GC, [0, 3.95, 0]);
[0, 2.09, 4.19].forEach((a) => limb(root, [0, 3.78, 0], [Math.cos(a) * 0.34, 3.95, Math.sin(a) * 0.34], 0.025, 0.025, GD, 3));

// ================= VFX (3) =================
fx('body', [0, 1.65, -1.35], 'glitter', { color: 0x5ff2ff, color2: 0xffe08a, rate: 8, light: 5 });
fx('body', [0, 1.6, 0], 'stars', { onPart: true, color: 0xffffff, color2: 0xff4ae6, rate: 5 });
fx('body', [0, 3.95, 0], 'souls', { color: 0xff4ae6, color2: 0x5ff2ff, rate: 5, size: [0.3, 0], light: 5 });
// ==== MODEL END
