// META {"name":"Raid Egg","rarity":"Tier 15","egg":"Raid","anim":"Egg","accent":"#ff2a2a","bg":"#0c0708","cam":[0,2.8,11.5],"look":[0,2.1,0]}
// ==== MODEL START
// RAID EGG (tier 15, the craziest): a WAR TROPHY egg. Clad in rows of black armour plates edged in gold, it sits
// in a black-gold trophy cup; a CROWN OF BLADES rings its top round a burning war gem. Its front bears a gold-rimmed
// shield with two crossed swords. Battle scars (claw slashes, gashes, a split down the back) leak red light with
// white-hot cores. Two war banners on spear poles are strapped to its back, and heavy chains hang between them.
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

const BK = S(0x16131a), PL = S(0x252029), PL2 = S(0x121016), GD = S(0xe3b23c), GD2 = S(0xa5781f);
const STL = S(0xbfc3cc), STL2 = S(0x7c808c), RED = S(0xa3121c), RED2 = S(0x650a12), IRN = S(0x3a3640);
const GR = G(0xff2a2a), GW = G(0xfff0e0), GO = G(0xff7a1a);

// ================= SHELL + ARMOUR =================
put(root, shellGeo(14, 16), BK);
// trophy cup: a low black-gold cup the egg sits in
put(root, new T.CylinderGeometry(0.95, 0.75, 0.3, 10), PL2, [0, 0.15, 0]);
const cupR = new T.TorusGeometry(0.95, 0.07, 4, 16); cupR.rotateX(Math.PI / 2);
put(root, cupR, GD, [0, 0.3, 0]);
put(root, new T.CylinderGeometry(0.8, 0.8, 0.05, 10), GD2, [0, 0.03, 0]);
// gold bands between the plate rows
[0.38, 1.12, 1.88].forEach((y) => band(y, 0.07, 0.055, GD, 20));
[1.02, 1.78].forEach((y) => band(y, 0.03, 0.03, GR, 20)); // red light leaking from under the plate rows
// two rows of 8 armour plates (the upper dome stays bare, scarred shell), each with a gold lower trim and a gold rivet spike
[[0.75, 0], [1.5, 1]].forEach(([y, off], row) => {
  for (let k = 0; k < 8; k++) {
    const th = k * Math.PI / 4 + off * Math.PI / 8;
    const f = fr(y, th, 0.05);
    const w = 0.88 - row * 0.12;
    put(f, box(w, 0.66, 0.1), k % 2 ? PL : PL2, [0, 0, 0], [-0.08, 0, 0]);
    put(f, box(w + 0.02, 0.07, 0.13), GD2, [0, -0.32, 0.02]);
    spike(f, [0, 0.05, 0.04], [0, 0, 1], 0.22, 0.08, GD, 4);
    if ((k + row) % 2) { put(f, box(0.16, 0.16, 0.06), GR, [0.24 * (w / 0.88), 0.18, 0.05], [0, 0, Math.PI / 4]); put(f, box(0.07, 0.07, 0.06), GW, [0.24 * (w / 0.88), 0.18, 0.08], [0, 0, Math.PI / 4]); }
    else put(f, box(0.05, 0.42, 0.06), GR, [-0.26 * (w / 0.88), 0.02, 0.05], [0, 0, 0.5]);
  }
});

// upper dome: gold rivet studs + short black horn spikes ringing it
for (let k = 0; k < 8; k++) {
  const th = k * Math.PI / 4;
  const n = sn(2.3, th);
  spike(root, sp(2.3, th, -0.02), [n.x, n.y + 0.4, n.z], 0.4, 0.13, PL2, 4);
  face(box(0.12, 0.12, 0.08), GD, 2.3, th + Math.PI / 8, 0.02, Math.PI / 4);
}

// ================= BATTLE SCARS (leaking red light) =================
const scar = (c, r) => { path(onShell(c, 0.1), r * 1.25, GR, 4, GO); path(onShell(c, 0.14), r * 0.5, GW, 3); };
// three claw slashes across the right flank
[0, 1, 2].forEach((i) => scar([[2.25 - i * 0.1, 1.05 + i * 0.2], [1.85 - i * 0.1, 1.2 + i * 0.2], [1.45 - i * 0.1, 1.38 + i * 0.2], [1.05 - i * 0.1, 1.55 + i * 0.2]], 0.05));
// a jagged gash on the left
scar([[2.35, -1.2], [2.05, -1.45], [1.8, -1.25], [1.5, -1.6], [1.2, -1.4], [0.9, -1.7]], 0.06);
// a split down the back
scar([[2.7, 3.1], [2.35, 2.95], [2.0, 3.25], [1.65, 3.0], [1.3, 3.3], [0.95, 3.05], [0.6, 3.25]], 0.065);
scar([[1.0, 0.7], [0.8, 0.9], [0.6, 0.75]], 0.045);

// ================= FRONT: SHIELD + CROSSED SWORDS =================
const F = fr(1.55, 0, 0.22);
put(F, box(0.98, 1.0, 0.1), GD, [0, 0.12, -0.02]);
put(F, box(0.84, 0.88, 0.12), RED, [0, 0.12, 0.02]);
const pt = new T.ConeGeometry(0.62, 0.55, 4); pt.rotateY(Math.PI / 4); pt.rotateZ(Math.PI); pt.scale(0.8, 1, 0.12);
put(F, pt, GD, [0, -0.6, -0.02]);
const pt2 = new T.ConeGeometry(0.52, 0.45, 4); pt2.rotateY(Math.PI / 4); pt2.rotateZ(Math.PI); pt2.scale(0.8, 1, 0.14);
put(F, pt2, RED, [0, -0.54, 0.02]);
[-1, 1].forEach((sd) => {
  const s = new T.Group(); s.position.set(0, 0, 0.14); s.rotation.z = sd * 0.72; F.add(s);
  put(s, box(0.13, 1.35, 0.06), STL, [0, 0.25, 0]);
  put(s, box(0.04, 1.2, 0.08), STL2, [0, 0.22, 0]);
  const tip = cone(0.065, 0.24, 4); tip.rotateY(Math.PI / 4); tip.scale(1, 1, 0.5);
  put(s, tip, STL, [0, 1.04, 0]);
  put(s, box(0.48, 0.09, 0.12), GD, [0, -0.45, 0]);
  put(s, box(0.08, 0.3, 0.08), RED2, [0, -0.64, 0]);
  put(s, ball(0.08, 0), GD, [0, -0.82, 0]);
});
put(F, new T.OctahedronGeometry(0.17, 0), GR, [0, 0.0, 0.24]).scale.set(1, 1.3, 0.6);
put(F, new T.OctahedronGeometry(0.08, 0), GW, [0, 0.0, 0.3]);

// ================= CROWN OF BLADES =================
band(2.88, 0.06, 0.11, GD, 18);
band(2.98, 0.05, 0.06, GD2, 16);
for (let k = 0; k < 8; k++) {
  const th = k * Math.PI / 4 + Math.PI / 8, tall = k % 2 === 0;
  const len = tall ? 1.05 : 0.7, al = tall ? 0.28 : 0.42;
  const base = cp(2.9, th, 0.08);
  const dir = [Math.sin(th) * Math.sin(al), Math.cos(al), -Math.cos(th) * Math.sin(al)];
  const bl = put(root, cone(0.2, len, 4), STL, [base[0] + dir[0] * len / 2, base[1] + dir[1] * len / 2, base[2] + dir[2] * len / 2]);
  bl.rotation.set(-al, -th, 0, 'YXZ'); bl.scale.set(1, 1, 0.28);
  put(root, box(0.26, 0.2, 0.14), GD, [base[0], base[1] + 0.05, base[2]], [0, -th, 0]);
  if (tall) put(root, box(0.1, 0.1, 0.1), GR, cp(3.0, th, 0.18), [0, -th, Math.PI / 4]);
  spike(root, cp(2.88, th + Math.PI / 8, 0.12), [Math.sin(th + Math.PI / 8) * 0.5, 1, -Math.cos(th + Math.PI / 8) * 0.5], 0.3, 0.07, GD, 4);
}
put(root, new T.OctahedronGeometry(0.28, 0), GR, [0, 3.38, 0]).scale.set(0.9, 1.5, 0.9);
put(root, new T.OctahedronGeometry(0.14, 0), GW, [0, 3.38, 0]).scale.set(0.9, 1.5, 0.9);

// ================= WAR BANNERS (strapped to the back) =================
[-1, 1].forEach((sd) => {
  const th = sd * 2.25, px = 1.42 * Math.sin(th), pz = -1.42 * Math.cos(th);
  limb(root, [px, 0.0, pz], [px, 4.25, pz], 0.07, 0.06, BK, 5);
  [0.9, 2.3].forEach((y) => {
    limb(root, [px, y, pz], sp(y, th, 0.0), 0.06, 0.06, GD2, 4);
    const rg = new T.TorusGeometry(0.1, 0.04, 3, 8); rg.rotateX(Math.PI / 2);
    put(root, rg, GD, [px, y, pz]);
  });
  const tip = cone(0.13, 0.5, 4); tip.scale(1, 1, 0.35);
  put(root, tip, STL, [px, 4.5, pz], [0, -th, 0]);
  put(root, box(0.3, 0.1, 0.14), GD, [px, 4.22, pz], [0, -th, 0]);
  // the flag hangs from a crossbar, facing outward
  const fg = new T.Group(); fg.position.set(px, 0, pz); fg.rotation.y = -th + sd * 0.35; root.add(fg);
  put(fg, box(0.85, 0.08, 0.08), GD, [0, 4.05, 0]);
  put(fg, box(0.72, 1.25, 0.05), RED, [0, 3.38, -0.06]);
  put(fg, box(0.74, 0.08, 0.07), GD2, [0, 3.98, -0.07]);
  [-1, 1].forEach((s2) => { const tg = cone(0.18, 0.36, 3); tg.rotateZ(Math.PI); tg.scale(1, 1, 0.2); put(fg, tg, RED2, [s2 * 0.18, 2.6, -0.06]); });
  put(fg, box(0.3, 0.3, 0.06), GD, [0, 3.45, -0.1], [0, 0, Math.PI / 4]);
  put(fg, box(0.14, 0.14, 0.06), GR, [0, 3.45, -0.13], [0, 0, Math.PI / 4]);
  put(fg, box(0.06, 0.5, 0.06), BK, [0, 3.45, -0.15]);
});

// ================= CHAINS (hanging round the front and the back) =================
const links = (pts) => {
  for (let i = 0; i < pts.length - 1; i++) {
    const p = pts[i], q = pts[i + 1];
    const d = V(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize();
    const m = put(root, new T.TorusGeometry(0.12, 0.042, 3, 6), i % 2 ? IRN : STL2, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]);
    m.quaternion.setFromUnitVectors(V(1, 0, 0), d);
    if (i % 2) m.rotateX(Math.PI / 2);
    m.scale.set(1.35, 1, 1);
  }
};
{
  const pts = [], N = 22;
  for (let i = 0; i <= N; i++) { const th = -2.1 + 4.2 * i / N; pts.push(sp(0.62 + 0.55 * Math.pow(th / 2.1, 2), th, 0.18)); }
  links(pts);
  const pb = [];
  for (let i = 0; i <= 8; i++) { const th = 2.3 + (2 * Math.PI - 4.6) * i / 8; pb.push(sp(1.95 + 0.35 * Math.pow((th - Math.PI) / 0.84, 2), th, 0.18)); }
  links(pb);
}

// ================= VFX (4) =================
fx('body', [0, 3.45, 0], 'flame', { color: 0xff2a12, color2: 0xffd08a, rate: 8, size: [0.55, 0.1], speed: [1.0, 1.8], light: 7 });
fx('body', [0, 1.6, 0], 'embers', { onPart: true, color: 0xff2a14, color2: 0xffe0b0, rate: 8 });
fx('body', [0, 1.55, -1.4], 'sparks', { color: 0xffd34a, color2: 0xffffff, rate: 6, light: 5 });
fx('body', [0, 1.6, 0], 'aura', { onPart: true, color: 0xff1a2e, color2: 0x1a0006, rate: 3, size: [1.4, 2.4] });
// ==== MODEL END
