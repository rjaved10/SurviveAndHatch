// META {"name":"Abyss Emergence","rarity":"Site","egg":"Abyss","anim":"Site","accent":"#3ae0ff","bg":"#06122a","cam":[0,7,12],"look":[0,0.6,0]}
// ==== MODEL START
// DEEP-SEA WHIRLPOOL (Tsunami + Whirlpool): the sea floor caves in to a spinning drain. Spiral water bands with
// white foam crests swirl down from a wet rock rim into a glowing abyssal deep; kraken tentacle tips curl up out of
// the water round the edge (pale suckers, bioluminescent spots). Bubbles stream up from the deep and the rim.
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

const ROCK = S(0x3b4656), ROCK2 = S(0x2a3240), WATER = S(0x1c58a0), WATER2 = S(0x2f86cc), DEEPW = S(0x123c78), FOAM = S(0xc8ecfa);
const TENT = S(0x7a2462), TENT2 = S(0x5c1a4c), SUCK = S(0xf0a8c8), BIO = G(0x3ae0ff);

// wet rock rim round the outside, then the water funnel sloping down into the drain
crater([[4.35, 0.55], [4.6, 1.05], [4.9, 0.95], [5.05, 0.45], [5.1, 0.0]], 28, ROCK, 5, 0.18);
crater([[2.25, 0.0], [2.7, 0.18], [3.3, 0.42], [3.9, 0.66], [4.45, 0.82], [4.7, 0.6]], 32, DEEPW, 9, 0.0, 0.12);
// the drain: black-blue throat, glowing deep, white-hot core
disc(2.45, 0.02, S(0x06122a), 24);
disc(1.95, 0.035, G(0x1a8cff), 24);
disc(1.2, 0.05, G(0x5ad8ff), 20);
disc(0.5, 0.065, G(0xd8fcff), 14);
put(root, new T.TorusGeometry(2.0, 0.07, 4, 28), G(0x2ab4ff), [0, 0.05, 0], [Math.PI / 2, 0, 0]);

// SWIRL: spiral water bands (flattened) with foam crests, all turning the same way into the drain
for (let m = 0; m < 6; m++) {
  const a0 = m * Math.PI * 2 / 6, pts = [], crest = [];
  for (let k = 0; k <= 8; k++) {
    const t = k / 8, r = 4.55 - t * 2.3, y = 0.82 * Math.pow(1 - t, 1.15) + 0.06, a = a0 + t * 2.3;
    pts.push(pol(r, a, y + 0.04));
    if (k <= 6) crest.push(pol(r - 0.05, a + 0.06, y + 0.17 - t * 0.05));
  }
  tube(pts, 0.42, 0.18, m % 2 ? WATER : WATER2, 6, 0.32);
  tube(crest, 0.1, 0.035, FOAM, 5, 0.6);
}
// foam spray clumps where the bands crash over the rim
for (let i = 0; i < 10; i++) {
  const a = i * Math.PI * 2 / 10 + rnd(i + 3) * 0.3, s = 0.16 + rnd(i + 7) * 0.12;
  put(root, blob(s * 1.4, s, s, 0), FOAM, pol(4.35 + rnd(i + 11) * 0.2, a, 0.85 + s * 0.4));
}

// KRAKEN TENTACLE TIPS: rise out of the water at the edge and curl in over the drain
[[0.35, 3.2], [1.6, 2.6], [2.75, 3.4], [3.95, 2.4], [5.1, 3.0]].forEach(([a, H], i) => {
  const s = H / 3.2, sp = i % 2 ? 1 : -1;
  const pts = [pol(4.35, a, -0.15), pol(4.15, a, 0.9 * s), pol(3.85, a + 0.06 * sp, 1.9 * s), pol(3.55, a + 0.12 * sp, 2.75 * s),
    pol(3.05, a + 0.2 * sp, 3.15 * s), pol(2.65, a + 0.26 * sp, 2.9 * s), pol(2.75, a + 0.33 * sp, 2.5 * s), pol(3.05, a + 0.32 * sp, 2.6 * s)];
  tube(pts, 0.46, 0.06, i % 2 ? TENT : TENT2, 6);
  // suckers on the inner (drain-facing) side + a few bioluminescent spots on the back
  const cv = new T.CatmullRomCurve3(pts.map((p) => V(p[0], p[1], p[2])));
  for (let k = 1; k <= 6; k++) {
    const t = 0.08 + k * 0.1, p = cv.getPointAt(t), r = 0.46 + (0.06 - 0.46) * t;
    const tg = cv.getTangentAt(t), inw = V(-p.x, 0, -p.z).normalize();
    const nrm = inw.clone().sub(tg.clone().multiplyScalar(inw.dot(tg))).normalize();
    const q = p.clone().add(nrm.clone().multiplyScalar(r * 0.9));
    const sk = put(root, new T.CylinderGeometry(r * 0.42, r * 0.5, 0.08, 7), SUCK, [q.x, q.y, q.z]);
    sk.quaternion.setFromUnitVectors(V(0, 1, 0), nrm);
    if (k % 2) {
      const b = p.clone().sub(nrm.clone().multiplyScalar(r * 0.92));
      put(root, ball(r * 0.22, 0), BIO, [b.x, b.y, b.z]);
    }
  }
  // a swell of water round the base where it breaks the surface
  put(root, new T.TorusGeometry(0.55, 0.14, 4, 10), FOAM, pol(4.35, a, 0.62), [Math.PI / 2, 0, 0]);
});

// barnacled boulders and shells on the rim
for (let i = 0; i < 9; i++) {
  const a = i * Math.PI * 2 / 9 + 0.3 + rnd(i + 30) * 0.3, s = 0.28 + rnd(i + 31) * 0.25;
  put(root, blob(s * 1.3, s, s * 1.1, 0), i % 2 ? ROCK2 : ROCK, pol(4.75 + rnd(i + 32) * 0.15, a, 0.75), [rnd(i) * 2, rnd(i + 1) * 3, 0]);
  if (i % 3 === 0) put(root, ball(0.1, 0), BIO, pol(4.6, a + 0.12, 1.1));
}

// FX: bubbles boiling up out of the deep, bubbles off the tentacles, bioluminescent glitter
fx('body', [0, 0.1, 0], 'bubbles', { rate: 10, color: 0xbff4ff, color2: 0xffffff, size: [0.2, 0.32], speed: [0.8, 1.6], light: 6 });
fx('body', [3.4, 0.8, 0], 'bubbles', { rate: 5, color: 0x8ae8ff, color2: 0xffffff });
fx('body', [0, 0.4, 0], 'glitter', { rate: 8, color: 0x3ae0ff, color2: 0xb8f6ff });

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
