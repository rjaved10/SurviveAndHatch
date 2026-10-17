// META {"name":"Jungle Emergence","rarity":"Site","egg":"Jungle","anim":"Site","accent":"#8aff3a","bg":"#102014","cam":[0,7,12],"look":[0,0.6,0]}
// ==== MODEL START
// THORNY ROOT PIT (AcidRain + SporeCloud): the jungle floor split open on a glowing green toxic pool. Gnarled roots
// arch over the torn mossy rim and dip into the goo, thorn vines curl up round the edge, giant leaves lie flattened
// outward, glowing spore pods sprout between them. Spores (glitter) + toxic bubbles + green haze rise from the pool.
const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const pol = (r, a, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
const tube = (pts, r1, r2, mat, rad) => { // tapering faceted tube through points (cheap: no knuckles)
  rad = rad || 5;
  const curve = new T.CatmullRomCurve3(pts.map((p) => V(p[0], p[1], p[2])));
  const n = (pts.length - 1) * 3;
  const g = new T.TubeGeometry(curve, n, 1, rad, false);
  const pos = g.attributes.position;
  for (let i = 0; i <= n; i++) {
    const c = curve.getPointAt(i / n), r = r1 + (r2 - r1) * (i / n);
    for (let j = 0; j <= rad; j++) {
      const k = i * (rad + 1) + j;
      pos.setXYZ(k, c.x + (pos.getX(k) - c.x) * r, c.y + (pos.getY(k) - c.y) * r, c.z + (pos.getZ(k) - c.z) * r);
    }
  }
  g.computeVertexNormals();
  return put(root, g, mat);
};
const crater = (prof, segs, mat, seed, jag) => { // a jagged lathe rim (profile = [[radius, height]...] inner -> outer)
  const g = new T.LatheGeometry(prof.map(([x, y]) => new T.Vector2(x, y)), segs);
  const pos = g.attributes.position, np = prof.length;
  for (let i = 0; i <= segs; i++) {
    const ii = i % segs, h = 0.6 + 0.8 * rnd(ii * 7 + seed), w = (rnd(ii * 13 + seed) - 0.5) * jag;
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

const EARTH = S(0x4a3523), EARTH2 = S(0x36261a), MOSS = S(0x3d6a2a), ROOT = S(0x5e3d25), ROOT2 = S(0x4a2f1c);
const VINE = S(0x2d6a26), VINE2 = S(0x24561f), THORN = S(0x8c2420), LEAF = S(0x2f8f2c), LEAF2 = S(0x3fae3a), RIB = S(0x23701f);
const TOX = G(0x5dff2a), TOX2 = G(0xa6ff4a), TOX3 = G(0xe4ffa0);

// torn ground: a jagged earth rim lip with a mossy top band, then a low outer apron
crater([[2.25, 0.0], [2.35, 0.45], [2.6, 0.8], [3.05, 0.7], [3.7, 0.38], [4.5, 0.14], [5.0, 0.0]], 30, EARTH, 3, 0.25);
crater([[2.75, 0.62], [3.0, 0.78], [3.4, 0.62], [3.8, 0.4]], 30, MOSS, 3, 0.25);
// the hole: dark muck, then the glowing pool, brighter toward the deep middle
disc(2.45, 0.02, S(0x0e1f0c), 24);
disc(2.2, 0.035, TOX, 24);
disc(1.35, 0.05, TOX2, 20);
disc(0.6, 0.065, TOX3, 14);
// toxic bubbles swelling on the pool surface (cut flat at the ground)
[[0.9, 0.3, 0.26], [1.6, 1.4, 0.2], [1.25, 2.6, 0.3], [1.85, 3.5, 0.18], [0.5, 4.2, 0.22], [1.55, 5.2, 0.24], [1.95, 0.9, 0.16]].forEach(([r, a, s], i) => {
  put(root, ball(s, 1), i % 2 ? TOX2 : TOX, pol(r, a, 0.02));
});
// a dark slime ring where the goo meets the earth wall
put(root, new T.TorusGeometry(2.3, 0.1, 4, 28), S(0x1d3a12), [0, 0.06, 0], [Math.PI / 2, 0, 0]);

// GNARLED ROOTS: arch out of the ground beyond the rim, over the lip, and plunge into the pool edge
for (let i = 0; i < 8; i++) {
  const a = i * Math.PI * 2 / 8 + 0.2 + rnd(i) * 0.3, w = (rnd(i + 20) - 0.5) * 0.5, top = 1.0 + rnd(i + 40) * 0.5;
  const pts = [pol(4.75, a + w, -0.15), pol(4.2, a + w * 0.6, 0.45), pol(3.6, a - w * 0.4, top * 0.95), pol(2.95, a + w * 0.3, top), pol(2.45, a, 0.55), pol(2.3, a - w * 0.2, -0.1)];
  tube(pts, 0.34, 0.14, i % 2 ? ROOT : ROOT2, 6);
  // a side rootlet curling off the arch
  const b = a + (rnd(i + 60) > 0.5 ? 0.25 : -0.25);
  tube([pol(3.7, a - w * 0.4, top * 0.9), pol(4.1, b, top * 1.15), pol(4.4, b + 0.1, top * 0.8), pol(4.55, b + 0.12, 0.3)], 0.13, 0.05, ROOT2, 5);
  // glowing goo dripping off the root where it dives in
  put(root, blob(0.16, 0.24, 0.16, 0), TOX2, pol(2.4, a, 0.35));
}

// THORN VINES: corkscrew up round the edge, hook over at the top, red thorns all the way up
for (let i = 0; i < 6; i++) {
  const a = i * Math.PI * 2 / 6 + 0.62, R = 3.55 + rnd(i + 80) * 0.4, H = 2.4 + rnd(i + 90) * 1.0, c = pol(R, a, 0);
  const out = V(Math.cos(a), 0, Math.sin(a)), side = V(-Math.sin(a), 0, Math.cos(a));
  const pts = [];
  for (let k = 0; k <= 7; k++) {
    const t = k / 7, sp = 0.42 * (1 - t * 0.4), ang = t * 4.4 + i;
    const hook = t > 0.75 ? (t - 0.75) * 4 : 0; // hooks back outward over the top
    pts.push([c[0] + side.x * Math.cos(ang) * sp + out.x * (Math.sin(ang) * sp + hook * 0.7),
      -0.1 + t * H - hook * hook * 0.5,
      c[2] + side.z * Math.cos(ang) * sp + out.z * (Math.sin(ang) * sp + hook * 0.7)]);
  }
  tube(pts, 0.22, 0.07, i % 2 ? VINE : VINE2, 5);
  const cv = new T.CatmullRomCurve3(pts.map((p) => V(p[0], p[1], p[2])));
  for (let k = 1; k < 8; k++) {
    const p = cv.getPointAt(k / 8.5), tg = cv.getTangentAt(k / 8.5);
    const d = V(tg.z, 0.4, -tg.x).normalize().multiplyScalar(k % 2 ? 1 : -1).add(V(0, 0.35, 0)).normalize();
    spike(root, [p.x, p.y, p.z], [d.x, d.y, d.z], 0.46 - k * 0.025, 0.09, THORN, 4);
  }
  const tp = pts[pts.length - 1];
  put(root, ball(0.2, 0), TOX2, tp); // a glowing bud on the tip
}

// GIANT LEAVES flattened outward round the rim (some curl up at their tips)
for (let i = 0; i < 9; i++) {
  const a = i * Math.PI * 2 / 9 + 0.05 + rnd(i + 100) * 0.2, r = 3.6 + rnd(i + 110) * 0.3, tilt = 0.18 + rnd(i + 120) * 0.35;
  const L = 1.05 + rnd(i + 130) * 0.3;
  put(root, flat(L, 0.07, L * 0.48, 1), i % 2 ? LEAF : LEAF2, pol(r, a, 0.22 + tilt * 0.7), [0, -a, tilt]);
  put(root, box(L * 1.7, 0.06, 0.07), RIB, pol(r, a, 0.27 + tilt * 0.7), [0, -a, tilt]);
}

// SPORE PODS: stubby stalks with glowing puffball caps between the leaves
[[3.25, 0.1], [3.4, 1.75], [3.15, 3.05], [3.45, 4.45], [3.3, 5.6]].forEach(([r, a], i) => {
  const h = 0.55 + rnd(i + 140) * 0.35, p = pol(r, a, 0);
  limb(root, [p[0], 0.4, p[2]], [p[0], 0.5 + h, p[2]], 0.09, 0.07, S(0x6b5a3a), 5);
  put(root, blob(0.3, 0.24, 0.3, 1), G(0xd6ff4a), [p[0], 0.62 + h, p[2]]);
  put(root, blob(0.36, 0.08, 0.36, 1), S(0x56781e), [p[0], 0.52 + h, p[2]]);
});

// rubble clods of torn earth on the rim
for (let i = 0; i < 12; i++) {
  const a = i * Math.PI * 2 / 12 + rnd(i + 150) * 0.4, s = 0.2 + rnd(i + 160) * 0.22;
  put(root, blob(s * 1.3, s, s, 0), i % 3 ? EARTH2 : MOSS, pol(3.9 + rnd(i + 170) * 0.7, a, s * 0.4), [rnd(i) * 3, rnd(i + 1) * 3, 0]);
}

// FX: spores drifting up, toxic bubbles popping, a green haze off the pool
fx('body', [0, 0.3, 0], 'glitter', { rate: 10, color: 0xd6ff4a, color2: 0x7dff3a, speed: [0.4, 0.9], light: 6 });
fx('body', [0, 0.1, 0], 'bubbles', { rate: 8, color: 0x8aff4a, color2: 0xe4ffa0, size: [0.2, 0.3] });
fx('body', [0, 0.2, 0], 'smoke', { rate: 4, color: 0x3a8a2a, color2: 0x1a3a12, size: [0.8, 2.2] });

// settle: bake every mesh into world space and flatten anything below the ground onto y = 0
root.updateMatrixWorld(true);
root.children.forEach((o) => {
  if (!o.isMesh) return;
  const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld);
  const p = g.attributes.position;
  for (let k = 0; k < p.count; k++) if (p.getY(k) < 0) p.setY(k, 0);
  g.computeVertexNormals();
  o.geometry = g; o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1);
});
// ==== MODEL END
