// META {"name":"Shadow Emergence","rarity":"Site","egg":"Shadow","anim":"Site","accent":"#b46bff","bg":"#0a0410","cam":[0,7,12],"look":[0,0.6,0]}
// ==== MODEL START
// VOID RIFT (ShadowHands + DarkOrb): black stone ground torn open on a violet-glowing abyss. Broken slabs of the
// crust heave up round the tear, violet light bleeds out of branching cracks, and huge shadow hands reach up out of
// the dark at the edge, long jointed fingers curling in over the rift with glowing claw tips; eyes glint in the
// void. Souls rise out of it, black smoke rolls over the lip, violet embers drift off the cracks.
const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const pol = (r, a, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
const tube = (pts, r1, r2, mat, rad, fy) => { // tapering faceted tube through points (cheap: no knuckles); fy flattens it
  rad = rad || 5;
  const curve = new T.CatmullRomCurve3(pts.map((p) => V(p[0], p[1], p[2])));
  const n = (pts.length - 1) * 3;
  const g = new T.TubeGeometry(curve, n, 1, rad, false);
  const pos = g.attributes.position;
  for (let i = 0; i <= n; i++) {
    const c = curve.getPointAt(i / n), r = r1 + (r2 - r1) * (i / n);
    for (let j = 0; j <= rad; j++) {
      const k = i * (rad + 1) + j;
      pos.setXYZ(k, c.x + (pos.getX(k) - c.x) * r, c.y + (pos.getY(k) - c.y) * r * (fy || 1), c.z + (pos.getZ(k) - c.z) * r);
    }
  }
  g.computeVertexNormals();
  return put(root, g, mat);
};
const crater = (prof, segs, mat, seed, jag, hj) => { // a jagged lathe rim (profile = [[radius, height]...] inner -> outer)
  const g = new T.LatheGeometry(prof.map(([x, y]) => new T.Vector2(x, y)), segs);
  const pos = g.attributes.position, np = prof.length;
  for (let i = 0; i <= segs; i++) {
    const ii = i % segs, h = 1 + (hj ?? 0.8) * (rnd(ii * 7 + seed) - 0.5), w = (rnd(ii * 13 + seed) - 0.5) * jag;
    for (let j = 0; j < np; j++) {
      const k = i * np + j, x = pos.getX(k), z = pos.getZ(k), r = Math.hypot(x, z) || 1;
      const nr = r + (j > 0 && j < np - 1 ? w : 0);
      pos.setXYZ(k, x / r * nr, pos.getY(k) * h, z / r * nr);
    }
  }
  g.computeVertexNormals();
  const nrm = g.attributes.normal; let up = 0;
  for (let k = 0; k < nrm.count; k++) up += nrm.getY(k);
  if (up < 0) { const ix = g.index.array; for (let k = 0; k < ix.length; k += 3) { const t = ix[k]; ix[k] = ix[k + 1]; ix[k + 1] = t; } g.computeVertexNormals(); }
  return put(root, g, mat);
};
const disc = (r, y, mat, seg) => put(root, new T.CylinderGeometry(r, r, 0.03, seg || 20), mat, [0, y, 0]);

const STONE = S(0x1f1b26), STONE2 = S(0x15121a), SLAB = S(0x2a2434), SHADE = S(0x16101e), SHADE2 = S(0x231832);
const VIO = G(0x9a4aff), VIO2 = G(0xc890ff), CLAW = G(0xd8b0ff);

// torn black stone rim
crater([[2.25, 0.0], [2.32, 0.45], [2.6, 0.7], [3.2, 0.55], [4.1, 0.25], [5.0, 0.0]], 28, STONE, 51, 0.35, 0.7);
// the abyss: pitch-black edge, violet glow deepening to a pale heart
disc(2.45, 0.02, S(0x0a0410), 24);
disc(2.15, 0.035, G(0x5a1aaa), 24);
disc(1.4, 0.05, VIO, 20);
disc(0.6, 0.065, G(0xead8ff), 14);
// heaved-up slabs of crust leaning over the tear (jagged edge instead of a clean circle)
for (let i = 0; i < 13; i++) {
  const a = i * Math.PI * 2 / 13 + rnd(i + 5) * 0.2, w = 0.8 + rnd(i + 6) * 0.5, tilt = 0.25 + rnd(i + 7) * 0.35;
  put(root, box(1.1 + rnd(i + 8) * 0.4, 0.22, w), i % 2 ? SLAB : STONE2, pol(2.75 + rnd(i + 9) * 0.25, a, 0.45 + tilt * 0.4), [0, -a, tilt]);
}
// eyes glinting in the dark ring of the void
[[2.3, 0.7], [2.25, 2.4], [2.3, 4.1], [2.28, 5.5]].forEach(([r, a]) => {
  [-1, 1].forEach((sd) => put(root, box(0.16, 0.05, 0.06), VIO2, pol(r - 0.05, a + sd * 0.07, 0.08), [0, -a + Math.PI / 2, sd * 0.3]));
});

// BRANCHING VIOLET CRACKS bleeding light out through the stone
for (let i = 0; i < 10; i++) {
  const a = i * Math.PI * 2 / 10 + 0.15 + rnd(i + 20) * 0.15;
  put(root, box(1.5, 0.06, 0.11), VIO, pol(3.85, a, 0.38), [0, -a, -0.32]);
  put(root, box(0.65, 0.06, 0.08), VIO, pol(4.45, a + 0.13, 0.17), [0, -a - 0.55, -0.26]);
  put(root, box(0.55, 0.06, 0.08), VIO, pol(4.4, a - 0.11, 0.18), [0, -a + 0.5, -0.26]);
}

// SHADOW HANDS reaching up out of the dark at the edge, fingers curling in over the rift
const finger = (pts, r1, mat) => {
  tube(pts, r1, r1 * 0.45, mat, 5);
  const a = pts[pts.length - 2], b = pts[pts.length - 1];
  spike(root, b, [b[0] - a[0], b[1] - a[1], b[2] - a[2]], r1 * 2.2, r1 * 0.55, CLAW, 4);
};
[[0.4, 1.0], [1.65, 0.8], [2.9, 1.05], [4.15, 0.85], [5.35, 0.95]].forEach(([a, s], i) => {
  const out = V(Math.cos(a), 0, Math.sin(a)), tan = V(-Math.sin(a), 0, Math.cos(a));
  const at = (r, y, t) => [out.x * r + tan.x * t, y, out.z * r + tan.z * t];
  tube([at(4.0, -0.1, 0), at(3.75, 0.55 * s, 0), at(3.55, 1.0 * s, 0)], 0.46 * s, 0.4 * s, SHADE, 6); // forearm
  put(root, blob(0.62 * s, 0.38 * s, 0.5 * s, 1), SHADE2, at(3.5, 1.15 * s, 0), [0, -a, 0.6]); // palm
  [-0.42, -0.14, 0.14, 0.42].forEach((t, k) => {
    const L = (k === 1 || k === 2 ? 1 : 0.85) * s, tt = t * s;
    finger([at(3.45, 1.3 * s, tt), at(3.55, 1.9 * L + 0.3, tt * 1.25), at(3.35, 2.65 * L + 0.3, tt * 1.4),
      at(2.95, 3.0 * L + 0.3, tt * 1.4), at(2.6, 2.75 * L + 0.3, tt * 1.3)], 0.15 * s, k % 2 ? SHADE : SHADE2);
  });
  // thumb hooking sideways
  const sd = i % 2 ? 1 : -1;
  finger([at(3.45, 1.1 * s, 0.4 * sd * s), at(3.3, 1.5 * s, 0.75 * sd * s), at(3.0, 1.8 * s, 0.85 * sd * s)], 0.14 * s, SHADE);
});
// lone clawed tendrils clawing out between the hands
[1.05, 2.3, 3.55, 4.75].forEach((a, i) => {
  const H = 1.4 + rnd(i + 40) * 0.6;
  finger([pol(3.4, a, -0.1), pol(3.35, a + 0.05, H * 0.55), pol(3.05, a + 0.08, H), pol(2.7, a + 0.06, H * 0.85)], 0.15, SHADE2);
});

// rubble shards
for (let i = 0; i < 10; i++) {
  const a = i * 2.39996 + 0.7, s = 0.18 + rnd(i + 60) * 0.2;
  put(root, blob(s * 1.4, s, s, 0), i % 2 ? STONE2 : SLAB, pol(4.2 + rnd(i + 61) * 0.7, a, s * 0.4), [rnd(i) * 3, rnd(i + 3) * 3, 0]);
}

// FX: souls rising out of the rift, black smoke rolling over it, violet embers drifting off the cracks
fx('body', [0, 0.2, 0], 'souls', { rate: 9, color: 0xb46bff, color2: 0x5a2aff, light: 7 });
fx('body', [0, 0.3, 0], 'smoke', { rate: 6, color: 0x1a1022, color2: 0x050308, size: [0.9, 2.6] });
fx('body', [0, 0.4, 0], 'embers', { rate: 8, color: 0xc890ff, color2: 0x7a2aff, spread: 70 });

// settle: bake every mesh into world space and flatten anything below the ground onto y = 0
root.updateMatrixWorld(true);
const settleAll = []; root.traverse((o) => { if (o.isMesh) settleAll.push(o); });
settleAll.forEach((o) => {
  const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld);
  const p = g.attributes.position;
  for (let k = 0; k < p.count; k++) if (p.getY(k) < 0) p.setY(k, 0);
  g.computeVertexNormals();
  o.geometry = g; o.parent.remove(o); root.add(o);
  o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1);
});
// ==== MODEL END
