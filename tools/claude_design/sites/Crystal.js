// META {"name":"Crystal Emergence","rarity":"Site","egg":"Crystal","anim":"Site","accent":"#b47aff","bg":"#140a24","cam":[0,7,12],"look":[0,0.6,0]}
// ==== MODEL START
// ERUPTING GEODE (CrystalSpikes + PrismBeam): the ground cracked open like a split geode: a dark rock shell with an
// amethyst lining round a glowing prism core, and a ring of huge crystal clusters bursting up and OUTWARD from the
// break (violet, cyan, pink, glowing tips), shards flung across the floor, light leaking from the cracks.
// Prism glitter + sparks fly off the core.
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

const ROCK = S(0x463d55), ROCK2 = S(0x342c42), LINE = S(0x7a4ac8);
const CR = [S(0x9a5aff), S(0x4ad8ff), S(0xff6ad8), S(0x7a7aff)];
const TIP = [G(0xd8b8ff), G(0xb8f6ff), G(0xffc8f0), G(0xc8c8ff)];
// a hexagonal crystal: prism body + pointed tip, from base along dir
const crystal = (base, dir, len, rad, mat, tipMat) => {
  const d = V(dir[0], dir[1], dir[2]).normalize(), q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d);
  const b = V(base[0], base[1], base[2]), body = len * 0.72;
  const m1 = new T.Mesh(new T.CylinderGeometry(rad, rad * 1.08, body, 6), mat);
  m1.quaternion.copy(q); m1.position.copy(b).add(d.clone().multiplyScalar(body / 2)); root.add(m1);
  const m2 = new T.Mesh(new T.ConeGeometry(rad, len - body, 6), tipMat || mat);
  m2.quaternion.copy(q); m2.position.copy(b).add(d.clone().multiplyScalar(body + (len - body) / 2)); root.add(m2);
};

// the geode shell: broken dark rock lip, amethyst lining on its inner face
crater([[2.25, 0.0], [2.35, 0.55], [2.7, 0.85], [3.3, 0.7], [4.2, 0.32], [5.0, 0.0]], 26, ROCK, 31, 0.3, 0.45);
crater([[2.22, 0.02], [2.28, 0.45], [2.5, 0.72], [2.72, 0.84]], 26, LINE, 31, 0.3, 0.45);
// the prism core: dark cavity, violet glow, cyan heart, a white-hot hex facet
disc(2.45, 0.02, S(0x1a0a30), 24);
disc(2.15, 0.035, G(0x9a5aff), 24);
disc(1.4, 0.05, G(0x5ae0ff), 6);
disc(0.7, 0.065, G(0xf2e8ff), 6);
// little crystals lining the cavity floor round the core (low, so the centre stays open)
for (let i = 0; i < 12; i++) {
  const a = i * Math.PI * 2 / 12 + rnd(i + 5) * 0.3, p = pol(1.85 + rnd(i + 6) * 0.25, a, 0.0);
  crystal(p, [Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5], 0.35 + rnd(i + 7) * 0.2, 0.09, CR[i % 4], TIP[i % 4]);
}

// THE ERUPTION: clusters of big crystals bursting up and out of the rim
for (let i = 0; i < 10; i++) {
  const a = i * Math.PI * 2 / 10 + rnd(i + 10) * 0.2, big = i % 2 === 0;
  const R = 2.75 + rnd(i + 11) * 0.35, n = big ? 5 : 4, c = i % 4;
  for (let k = 0; k < n; k++) {
    const off = (k - (n - 1) / 2) * 0.32, aa = a + off * 0.35, lean = 0.45 + Math.abs(off) * 0.6 + rnd(i * 9 + k) * 0.15;
    const len = (big ? 3.3 : 2.6) * (k === Math.floor(n / 2) ? 1 : 0.62 + rnd(i * 7 + k) * 0.2);
    const dir = [Math.cos(aa) * Math.sin(lean), Math.cos(lean), Math.sin(aa) * Math.sin(lean)];
    crystal(pol(R + Math.abs(off) * 0.3, aa, 0.2), dir, len, (big ? 0.36 : 0.3) * (k === Math.floor(n / 2) ? 1 : 0.75), CR[(c + k) % 4], k === Math.floor(n / 2) ? TIP[c] : null);
  }
  put(root, blob(0.7, 0.35, 0.6, 0), ROCK2, pol(R + 0.1, a, 0.3), [0, -a, 0]); // the rock it broke out of
}

// glowing cracks running out through the rock
for (let i = 0; i < 8; i++) {
  const a = i * Math.PI * 2 / 8 + Math.PI / 8 + rnd(i + 40) * 0.15;
  put(root, box(1.4, 0.07, 0.1), G(0xb47aff), pol(3.9, a, 0.5), [0, -a, -0.42]);
  put(root, box(0.6, 0.07, 0.08), G(0x7af0ff), pol(4.5, a + 0.1, 0.22), [0, -a - 0.5, -0.4]);
}
// shards flung across the floor
for (let i = 0; i < 12; i++) {
  const a = i * 2.39996 + 0.4, r = 4.1 + rnd(i + 50) * 0.75, lean = 1.0 + rnd(i + 51) * 0.4;
  crystal(pol(r, a, 0.0), [Math.cos(a + 0.6) * Math.sin(lean), Math.cos(lean), Math.sin(a + 0.6) * Math.sin(lean)], 0.5 + rnd(i + 52) * 0.35, 0.12, CR[i % 4]);
}

// FX: prism glitter out of the core, sparks cracking off, a few slow stars drifting over the clusters
fx('body', [0, 0.2, 0], 'glitter', { rate: 12, color: 0xd8b8ff, color2: 0x7af0ff, speed: [0.8, 1.6], accel: [0, 1.2, 0], light: 7 });
fx('body', [0, 0.3, 0], 'sparks', { rate: 8, color: 0x7af0ff, color2: 0xffffff });
fx('body', [0, 2.0, 0], 'stars', { rate: 5, color: 0xffc8f0, color2: 0xb8f6ff });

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
