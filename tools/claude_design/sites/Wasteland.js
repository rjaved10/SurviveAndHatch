// META {"name":"Wasteland Emergence","rarity":"Site","egg":"Wasteland","anim":"Site","accent":"#9aff3a","bg":"#1a1a0a","cam":[0,7,12],"look":[0,0.6,0]}
// ==== MODEL START
// TOXIC SLUDGE PIT (AcidGeyser + RadZone): cracked wasteland dirt caved in on a pool of bubbling radioactive goo. A
// broken ring of rusty pipe circles the pit (flanges, burst ends), two pipes rise up and bend over it leaking goo,
// dented hazard barrels stand, lie and spill round the edge, yellow-black hazard plates are thrown about, glowing
// green cracks run out through the dirt. Goo bubbles + green smoke + drips from the pipes.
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

const DIRT = S(0x6a5a3e), DIRT2 = S(0x54462e), RUST = S(0x9a4a22), RUST2 = S(0x6e3418), STEEL = S(0x5a5e62);
const YEL = S(0xf0c020), BLK = S(0x1e1c1a), BAR = [S(0xd8b020), S(0x4a6a2a), S(0xa8401e)];
const GOO = G(0x8aff1a), GOO2 = G(0xc8ff3a), GOO3 = G(0xf4ffa0);

// caved-in dirt crater
crater([[2.25, 0.0], [2.35, 0.42], [2.65, 0.66], [3.2, 0.56], [4.0, 0.3], [5.0, 0.0]], 28, DIRT, 41, 0.25, 0.5);
// the goo: dark sludge edge, glowing pool, white-hot centre, swelling bubbles, a crust of scum round it
disc(2.45, 0.02, S(0x1a2a08), 24);
disc(2.15, 0.035, GOO, 24);
disc(1.35, 0.05, GOO2, 20);
disc(0.55, 0.065, GOO3, 14);
[[0.8, 0.5, 0.3], [1.5, 1.7, 0.24], [1.2, 2.9, 0.34], [1.9, 3.7, 0.2], [0.55, 4.4, 0.24], [1.6, 5.4, 0.28], [1.95, 0.6, 0.18]].forEach(([r, a, s], i) => {
  put(root, ball(s, 1), i % 2 ? GOO2 : GOO, pol(r, a, 0.02));
  put(root, new T.TorusGeometry(s * 1.15, s * 0.18, 4, 8), GOO2, pol(r, a, 0.06), [Math.PI / 2, 0, 0]);
});
put(root, new T.TorusGeometry(2.28, 0.1, 4, 28), S(0x2e3a10), [0, 0.06, 0], [Math.PI / 2, 0, 0]);

// THE PIPE RING: four broken arcs of rusty pipe on the rim, flanges at the burst ends
[[0.15, 1.15], [1.75, 1.2], [3.3, 1.05], [4.75, 1.2]].forEach(([a0, arc], i) => {
  put(root, new T.TorusGeometry(2.75, 0.26, 6, 12, arc), i % 2 ? RUST : RUST2, [0, 0.62, 0], [Math.PI / 2, 0, a0]);
  [a0, a0 + arc].forEach((a, k) => {
    // TorusGeometry arcs run counter-clockwise in its own plane: after the flat-lay, angle a maps to -a round Y
    const p = pol(2.75, -a, 0.62);
    put(root, new T.CylinderGeometry(0.36, 0.36, 0.12, 8), STEEL, p, [0, a, Math.PI / 2]);
  });
  put(root, ball(0.16, 0), GOO2, pol(2.75, -(a0 + arc) - 0.05, 0.42)); // goo leaking from the break
});
// two pipes rising out of the dirt, elbowing over the pit, spewing goo
[[0.95, 2.6], [4.0, 2.1]].forEach(([a, H], i) => {
  const b = pol(3.7, a, 0), top = pol(3.7, a, H), end = pol(2.9, a, H + 0.05);
  limb(root, b, top, 0.3, 0.3, RUST, 8);
  put(root, ball(0.33, 1), RUST2, top);
  limb(root, top, end, 0.28, 0.28, RUST, 8);
  put(root, new T.CylinderGeometry(0.38, 0.38, 0.14, 8), STEEL, pol(3.7, a, 0.9), []);
  const fl = put(root, new T.CylinderGeometry(0.38, 0.38, 0.14, 8), STEEL, end);
  fl.quaternion.setFromUnitVectors(V(0, 1, 0), V(Math.cos(a), 0, Math.sin(a)));
  put(root, blob(0.2, 0.32, 0.2, 0), GOO2, pol(2.85, a, H - 0.3));
  put(root, blob(0.14, 0.3, 0.14, 0), GOO, pol(2.82, a, H - 0.85));
});

// HAZARD BARRELS: upright, knocked over, one tipping into the pit
const barrel = (p, rot, mat, open) => {
  const g = new T.Group(); g.position.set(p[0], p[1], p[2]); g.rotation.set(rot[0], rot[1], rot[2]); root.add(g);
  const m = (geo, mt, y) => { const k = new T.Mesh(geo, mt); k.position.y = y; g.add(k); };
  m(new T.CylinderGeometry(0.42, 0.42, 1.05, 9), mat, 0);
  m(new T.TorusGeometry(0.43, 0.05, 4, 9).rotateX(Math.PI / 2), BLK, 0.25);
  m(new T.TorusGeometry(0.43, 0.05, 4, 9).rotateX(Math.PI / 2), BLK, -0.25);
  m(new T.CylinderGeometry(0.36, 0.36, 0.04, 9), open ? GOO : RUST2, 0.53);
};
barrel(pol(3.55, 2.2, 0.53), [0, 0.4, 0], BAR[0], true);
barrel(pol(4.15, 2.65, 0.53), [0, 1.2, 0], BAR[1], false);
barrel(pol(3.75, 5.6, 0.4), [Math.PI / 2, 0, 0.3], BAR[2], true);
barrel(pol(4.3, 3.6, 0.4), [Math.PI / 2, 0.0, 1.6], BAR[0], false);
barrel(pol(2.85, 5.0, 0.8), [0, -5.0, 0.75], BAR[1], true); // tipping in
put(root, flat(0.55, 0.06, 0.4, 1), GOO, pol(2.25, 5.0, 0.12));
barrel(pol(4.4, 0.2, 0.53), [0, 0.7, 0], BAR[2], false);
barrel(pol(3.6, 1.55, 0.4), [Math.PI / 2, 0.2, 2.4], BAR[0], true);

// HAZARD PLATES: yellow-black striped debris thrown about, some jammed upright
[[3.4, 0.55, 0.2, 0.9], [4.35, 1.3, 0.25, 0.15], [3.45, 3.0, 0.3, 1.1], [4.4, 4.3, 0.2, 0.2], [3.5, 4.75, 0.25, 0.6]].forEach(([r, a, y, tilt], i) => {
  const g = new T.Group(); const p = pol(r, a, y + Math.sin(tilt) * 0.5); g.position.set(p[0], p[1], p[2]); g.rotation.set(0, -a + 1.2 + i, tilt); root.add(g);
  const pl = new T.Mesh(box(1.4, 0.08, 0.62), YEL); g.add(pl);
  for (let k = 0; k < 4; k++) { const s = new T.Mesh(box(0.16, 0.1, 0.8), BLK); s.position.set(-0.5 + k * 0.33, 0.01, 0); s.rotation.y = 0.7; s.scale.set(1, 1, 0.82); g.add(s); }
});

// glowing radioactive cracks through the dirt + scrap bolts and rubble
for (let i = 0; i < 9; i++) {
  const a = i * Math.PI * 2 / 9 + 0.3 + rnd(i + 60) * 0.15;
  put(root, box(1.5, 0.06, 0.1), GOO, pol(3.9, a, 0.34), [0, -a, -0.3]);
  put(root, box(0.6, 0.06, 0.08), GOO, pol(4.45, a + 0.12, 0.18), [0, -a - 0.5, -0.28]);
}
for (let i = 0; i < 10; i++) {
  const a = i * 2.39996 + 1.1, s = 0.18 + rnd(i + 70) * 0.18;
  put(root, blob(s * 1.3, s, s, 0), i % 3 ? DIRT2 : STEEL, pol(4.2 + rnd(i + 71) * 0.7, a, s * 0.4), [rnd(i) * 3, rnd(i + 2) * 3, 0]);
}

// FX: radioactive bubbles, green smoke, goo dripping from the pipe mouths
fx('body', [0, 0.1, 0], 'bubbles', { rate: 10, color: 0x9aff3a, color2: 0xe8ffa0, size: [0.22, 0.34], light: 7 });
fx('body', [0, 0.3, 0], 'smoke', { rate: 6, color: 0x4a9a1a, color2: 0x1e3a0a, size: [0.9, 2.6] });
fx('body', [2.9 * Math.cos(0.95), 2.4, 2.9 * Math.sin(0.95)], 'drip', { rate: 5, color: 0x9aff3a, color2: 0x4abb1a });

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
