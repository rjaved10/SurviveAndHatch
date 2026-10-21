// META {"name":"Wasteland Checkpoint","rarity":"Rare","egg":"Gear","anim":"Boss","accent":"#aaff3c","bg":"#141a24","cam":[-44,24,-56],"look":[2,16,0],"top":0}
// ==== MODEL START
// A CHECKPOINT PILLAR (owner: the block checkpoints were "kinda trash" -> "proper 3D models"): one of a pair standing
// either side of the path at every stage's checkpoint (the game mirrors it). A stepped base, a carved shaft with
// glowing rune strips and real studs on every ledge, a shield plate with the checkpoint flag, a crowned capital, a
// glowing crystal cluster on top and a long banner hanging off a bracket toward the path. Each stage = its own
// palette + stone. Design units = studs, ground y = 0, front = -Z, the path side = +X.
// shared gear helpers (pasted into each gear model where it says //STUDS - by gear/expand.py)
const studGeo = new T.CylinderGeometry(0.15, 0.15, 0.11, 16);
const studsTop = (c, nx, nz, p, mat) => {
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++)
    put(root, studGeo, mat, [c[0] + (i - (nx - 1) / 2) * p, c[1] + 0.055, c[2] + (k - (nz - 1) / 2) * p]);
};
const studsBack = (c, nx, ny, p, mat) => {
  for (let i = 0; i < nx; i++) for (let k = 0; k < ny; k++)
    put(root, studGeo, mat, [c[0] + (i - (nx - 1) / 2) * p, c[1] + (k - (ny - 1) / 2) * p, c[2] + 0.055], [Math.PI / 2, 0, 0]);
};
const studsSide = (c, sd, ny, nz, p, mat) => {
  for (let i = 0; i < ny; i++) for (let k = 0; k < nz; k++)
    put(root, studGeo, mat, [c[0] + sd * 0.055, c[1] + (i - (ny - 1) / 2) * p, c[2] + (k - (nz - 1) / 2) * p], [0, 0, Math.PI / 2]);
};
const cylX = (r, len, seg) => { const g = new T.CylinderGeometry(r, r, len, seg || 12); g.rotateZ(Math.PI / 2); return g; };
const cylZ = (r, len, seg) => { const g = new T.CylinderGeometry(r, r, len, seg || 12); g.rotateX(Math.PI / 2); return g; };
// a flat triangle panel (both sides drawn: one copy per side, the back copy nudged by `back`)
const tri = (a, b, c, mat, back, mat2) => {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c], 3));
  g.computeVertexNormals();
  put(root, g, mat);
  const g2 = new T.BufferGeometry();
  const o = back || [0, 0, -0.03];
  g2.setAttribute('position', new T.Float32BufferAttribute([a[0] + o[0], a[1] + o[1], a[2] + o[2], c[0] + o[0], c[1] + o[1], c[2] + o[2], b[0] + o[0], b[1] + o[1], b[2] + o[2]], 3));
  g2.computeVertexNormals();
  put(root, g2, mat2 || mat);
};
const STONE = S(0x6c6650), STONE2 = S(0x524d3c), TRIM = S(0x3b3a2e), CLOTH = P(0x5a6a22), CLOTH2 = P(0xc8e83a);
const DARK = S(0x312e24), POLE = P(0x3a2a20), FLAGC = P(0xff3b30);
const GLOW = G(0xaaff3c), GLOW2 = G(0xffffff);
const root_ = bone('Root', null, [0, 0, 0]);
// ---- the stepped base, studs round each step
put(root_, box(13, 1.6, 13), STONE2, [0, 0.8, 0]);
put(root_, box(11, 1.6, 11), STONE, [0, 2.4, 0]);
put(root_, box(9.4, 1.4, 9.4), TRIM, [0, 3.9, 0]);
for (let i = 0; i < 4; i++) {
  const a = i * Math.PI / 2;
  const dx = Math.round(Math.cos(a)), dz = Math.round(Math.sin(a));
  for (let k = -2; k <= 2; k++) {
    const x = dx * 6 + (dz !== 0 ? k * 2.2 : 0), z = dz * 6 + (dx !== 0 ? k * 2.2 : 0);
    put(root_, studGeo, STONE2, [x * 0.92, 1.66, z * 0.92]);
  }
}
// ---- the shaft: three carved blocks, a glowing rune strip up each face, studded ledges between them
const blocks = [[4.6, 8.2, 7.6], [11.4, 7.6, 6.8], [17.6, 7.0, 6.2]]; // [y bottom, width, height]
blocks.forEach(([y0, w, h], i) => {
  put(root_, box(w, h, w), i % 2 ? STONE2 : STONE, [0, y0 + h / 2, 0]);
  // carved inset panels on all four faces
  [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([fx, fz]) => {
    const px = fx * (w / 2 + 0.05), pz = fz * (w / 2 + 0.05);
    const pw = w * 0.62, ph = h * 0.72;
    put(root_, box(fx ? 0.25 : pw, ph, fz ? 0.25 : pw), DARK, [px, y0 + h / 2, pz]);
    put(root_, box(fx ? 0.32 : 0.55, ph * 0.86, fz ? 0.32 : 0.55), GLOW, [px * 1.01, y0 + h / 2, pz * 1.01]);
  });
  // the ledge above it, studs along the edge
  const lw = w + 0.9;
  put(root_, box(lw, 0.8, lw), TRIM, [0, y0 + h + 0.4, 0]);
  for (let k = 0; k < 4; k++) {
    const t = (k - 1.5) * (lw / 4.6);
    put(root_, studGeo, TRIM, [t, y0 + h + 0.86, -lw / 2 + 0.5]);
    put(root_, studGeo, TRIM, [t, y0 + h + 0.86, lw / 2 - 0.5]);
  }
});
// ---- the shield plate on the front + back with the checkpoint flag on it
[-1, 1].forEach((sz) => {
  const z = sz * 4.25;
  put(root_, box(5.2, 5.6, 0.6), TRIM, [0, 8.4, z]);
  put(root_, new T.CylinderGeometry(2.6, 2.6, 0.6, 3), TRIM, [0, 5.0, z], [Math.PI / 2, 0, Math.PI]); // the shield's point
  put(root_, box(4.2, 4.6, 0.5), CLOTH, [0, 8.5, z + sz * 0.12]);
  put(root_, box(0.35, 3.8, 0.4), POLE, [-0.9, 8.4, z + sz * 0.4]);
  const flag = new T.BufferGeometry();
  flag.setAttribute('position', new T.Float32BufferAttribute([-0.7, 10.2, 0, -0.7, 8.6, 0, 1.6, 9.4, 0], 3));
  flag.computeVertexNormals();
  put(root_, flag, FLAGC, [0, 0, z + sz * 0.45]);
  const flag2 = new T.BufferGeometry();
  flag2.setAttribute('position', new T.Float32BufferAttribute([-0.7, 10.2, 0, 1.6, 9.4, 0, -0.7, 8.6, 0], 3));
  put(root_, flag2, FLAGC, [0, 0, z + sz * 0.45]);
});
// ---- the capital: a wide crown block with corner spikes, studs on top
put(root_, box(8.6, 1.6, 8.6), STONE, [0, 25.6, 0]);
put(root_, box(9.6, 1.2, 9.6), TRIM, [0, 27, 0]);
[[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sx, sz]) => {
  spike(root_, [sx * 4.2, 27.6, sz * 4.2], [sx * 0.3, 1, sz * 0.3], 2.4, 0.7, TRIM, 4);
  put(root_, ball(0.35, 1), GLOW, [sx * 4.6, 30.3, sz * 4.6]);
});
studsTop([0, 27.6, 0], 3, 3, 1.6, TRIM);
// ---- the crystal cluster on top (glowing)
const gem = (x, y, z, s, rz, rx) => { const m = put(root_, new T.OctahedronGeometry(1, 0), GLOW, [x, y, z], [rx || 0, 0, rz || 0]); m.scale.set(s * 0.8, s * 1.7, s * 0.8); };
gem(0, 31.6, 0, 1.9);
gem(1.6, 30.0, 0.6, 1.0, -0.4);
gem(-1.5, 30.1, -0.5, 1.1, 0.45);
gem(0.2, 29.9, 1.6, 0.8, 0, 0.4);
put(root_, ball(0.8, 1), GLOW2, [0, 31.6, 0]);
// ---- the banner: a bracket out toward the path (+X), a long cloth with a V-cut tail, trim + emblem
put(root_, box(5.4, 0.7, 0.7), POLE, [6.9, 23.6, 0]);
put(root_, box(0.7, 2.2, 0.7), POLE, [4.6, 22.6, 0]);
put(root_, ball(0.45, 1), TRIM, [9.6, 23.6, 0]);
const bx = 8.4;
put(root_, box(0.3, 11, 3.6), CLOTH, [bx, 17.6, 0]);
put(root_, box(0.34, 0.8, 3.7), CLOTH2, [bx, 22.8, 0]);
put(root_, box(0.34, 0.6, 3.7), CLOTH2, [bx, 14, 0]);
[-1, 1].forEach((sz) => {
  const tail = new T.BufferGeometry();
  const x0 = bx + 0.15 * sz;
  tail.setAttribute('position', new T.Float32BufferAttribute(sz > 0
    ? [x0, 12.1, -1.8, x0, 12.1, 1.8, x0, 9.6, -1.8, x0, 12.1, 1.8, x0, 9.6, 1.8, x0, 10.9, 0]
    : [x0, 12.1, 1.8, x0, 12.1, -1.8, x0, 9.6, -1.8, x0, 9.6, 1.8, x0, 12.1, 1.8, x0, 10.9, 0], 3));
  tail.computeVertexNormals();
  put(root_, tail, CLOTH);
  put(root_, box(0.4, 2.4, 2.4), GLOW, [bx + sz * 0.2, 18.2, 0], [Math.PI / 4, 0, 0]); // the emblem: a glowing diamond
});
anim('Idle', { dur: 2, loop: true, keys: [{ t: 0, b: {} }, { t: 1, b: {} }] });
// ==== MODEL END
