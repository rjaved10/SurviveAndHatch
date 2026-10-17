// META {"name":"Candy Emergence","rarity":"Site","egg":"Candy","anim":"Site","accent":"#ff8ad0","bg":"#2a0f20","cam":[0,7,12],"look":[0,0.6,0]}
// ==== MODEL START
// CRACKED CANDY CRUST (Gumball + Caramel): a pink sugar-crust floor shattered open on a glowing caramel pool. Big
// hard-candy shards snap up and outward round the break, caramel oozes over the lip, sprinkles everywhere, gumballs
// and peppermints roll on the rim. Caramel drips off the lip and sugar glitter sparkles up out of the pool.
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

const CRUST = S(0xff7ab8), CRUST2 = S(0xe0559a), CREAM = S(0xffe2ef), CAR = S(0xd0761e), CAR2 = S(0xa8561a);
const SH = [0xff3a6a, 0x4ac8ff, 0xffd23a, 0x9a5aff, 0x5aef8a, 0xff8a3a].map((h) => S(h));
const GUM = [0xff3a4a, 0x3a9aff, 0xffd43a, 0x4ae07a, 0xb45aff, 0xff7ad0].map((h) => S(h));
const SPR = [0xffffff, 0xff3a6a, 0x3ac8ff, 0xffe03a, 0x7aff6a, 0xb47aff].map((h) => S(h));

// the crust: a cracked pink sugar lip with a cream icing band, sloping out to the floor
crater([[2.25, 0.0], [2.32, 0.5], [2.6, 0.78], [3.1, 0.66], [3.8, 0.36], [4.6, 0.12], [5.0, 0.0]], 30, CRUST, 21, 0.3, 0.5);
crater([[2.55, 0.74], [2.8, 0.86], [3.15, 0.74]], 30, CREAM, 21, 0.3, 0.5);
// the pool: dark burnt-sugar edge, glowing caramel, molten-gold core
disc(2.45, 0.02, S(0x4a1e08), 24);
disc(2.15, 0.035, G(0xff8a1a), 24);
disc(1.3, 0.05, G(0xffb84a), 20);
disc(0.55, 0.065, G(0xfff0b0), 14);
put(root, new T.TorusGeometry(2.25, 0.12, 4, 28), CAR2, [0, 0.07, 0], [Math.PI / 2, 0, 0]);

// HARD-CANDY SHARDS: broken plates of crust snapped up and leaning outward round the break
for (let i = 0; i < 11; i++) {
  const a = i * Math.PI * 2 / 11 + rnd(i + 50) * 0.25, r = 2.65 + rnd(i + 51) * 0.5;
  const L = (i % 3 === 0 ? 2.5 : 1.6) + rnd(i + 52) * 0.6, w = 0.85 + rnd(i + 53) * 0.45;
  const g = new T.ConeGeometry(w, L, 4); g.scale(1, 1, 0.34);
  const lean = 0.5 + rnd(i + 54) * 0.45; // tip leans outward
  const dir = V(Math.cos(a) * Math.sin(lean), Math.cos(lean), Math.sin(a) * Math.sin(lean));
  const m = new T.Mesh(g, SH[i % SH.length]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), dir);
  m.quaternion.multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 2 - a + rnd(i) * 0.4)); // face the hole
  const base = pol(r, a, 0.25);
  m.position.set(base[0], base[1], base[2]).add(dir.clone().multiplyScalar(L * 0.42));
  root.add(m);
  // a glossy caramel glaze running down the shard's foot
  put(root, blob(w * 0.55, 0.22, w * 0.45, 0), CAR, pol(r - 0.05, a, 0.42));
}

// glowing caramel cracks running out across the crust
for (let i = 0; i < 9; i++) {
  const a = i * Math.PI * 2 / 9 + 0.18 + rnd(i + 90) * 0.15;
  put(root, box(1.5, 0.06, 0.1), G(0xffa63a), pol(3.85, a, 0.42), [0, -a, -0.36]);
  put(root, box(0.6, 0.06, 0.08), G(0xffa63a), pol(4.35, a + 0.12, 0.25), [0, -a - 0.5, -0.3]);
}
// caramel oozing over the lip in tongues, with stalactite drips hanging into the pool
for (let i = 0; i < 9; i++) {
  const a = i * Math.PI * 2 / 9 + 0.35 + rnd(i + 60) * 0.2;
  put(root, flat(0.42, 0.1, 0.3, 1), CAR, pol(2.5, a, 0.7), [0, -a, -0.9]);
  spike(root, pol(2.3, a, 0.55), [0, -1, 0], 0.4, 0.09, CAR2, 5);
}

// SPRINKLES scattered on the crust
for (let i = 0; i < 46; i++) {
  const a = i * 2.39996 + rnd(i + 70), r = 3.2 + rnd(i + 71) * 1.6;
  const y = r < 3.8 ? 0.66 - (r - 3.1) * 0.43 : 0.36 - (r - 3.8) * 0.3;
  put(root, box(0.26, 0.08, 0.08), SPR[i % SPR.length], pol(r, a, y + 0.05), [0, rnd(i + 72) * 6, 0.15]);
}

// GUMBALLS + PEPPERMINTS on the rim
for (let i = 0; i < 9; i++) {
  const a = i * Math.PI * 2 / 9 + 0.1 + rnd(i + 80) * 0.3, s = 0.3 + rnd(i + 81) * 0.16, r = 4.25 + rnd(i + 82) * 0.4;
  const y = Math.max(0.12, 0.36 - (r - 3.8) * 0.3) + s * 0.9;
  put(root, ball(s, 1), GUM[i % GUM.length], pol(r, a, y));
  put(root, ball(s * 0.18, 0), P(0xffffff), [Math.cos(a) * r - s * 0.35, y + s * 0.55, Math.sin(a) * r - s * 0.35]);
}
[[4.1, 0.75], [4.0, 2.85], [4.15, 4.9]].forEach(([r, a], i) => {
  const c = pol(r, a, 0.4);
  put(root, new T.CylinderGeometry(0.42, 0.42, 0.16, 12), S(0xfff6fa), c, [0.5, -a, 0.25]);
  for (let k = 0; k < 4; k++) put(root, box(0.8, 0.18, 0.12), S(0xff2a4a), c, [0.5, -a + k * 0.785, 0.25]);
});

// FX: caramel drips off the lip, sugar glitter out of the pool, a rising sweet steam
fx('body', [0, 0.1, 0], 'glitter', { rate: 12, color: 0xffffff, color2: 0xff8ad0, speed: [0.6, 1.2], accel: [0, 1.5, 0], light: 6 });
fx('body', [2.3, 0.6, 0.6], 'drip', { rate: 6, color: 0xffa63a, color2: 0xd0761e });
fx('body', [-1.6, 0.6, -1.7], 'drip', { rate: 6, color: 0xffa63a, color2: 0xd0761e });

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
