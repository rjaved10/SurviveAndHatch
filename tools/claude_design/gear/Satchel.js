// META {"name":"Starter Satchel","rarity":"Common","egg":"Gear","anim":"None","accent":"#d9a86a","bg":"#1a2030","cam":[3.2,2.2,4.6],"look":[0,0.7,0.3],"top":1.25}
// ==== MODEL START
// TIER 1 (2 eggs): a small, short canvas satchel - a rounded pouch, a leather flap with one gold button stud and a
// row of studs on top. Design units = game studs; the wearer's back is at z = 0, the bag sticks out toward +z.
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
const CANV = P(0xe0b273), CANV2 = P(0xc9975a), FLAP = P(0xa8642e), STRAP = P(0x5a3418), GOLD = P(0xffc83c);
put(root, cylX(0.3, 1.4, 14), CANV2, [0, 0.32, 0.34]);
put(root, box(1.4, 0.75, 0.6), CANV, [0, 0.7, 0.34]);
put(root, box(1.46, 0.16, 0.66), FLAP, [0, 1.14, 0.34]);
studsTop([0, 1.22, 0.34], 3, 1, 0.42, FLAP);
put(root, box(1.0, 0.5, 0.1), FLAP, [0, 0.86, 0.69]);
put(root, cylZ(0.25, 0.1, 14), FLAP, [0, 0.62, 0.69]);
put(root, studGeo, GOLD, [0, 0.64, 0.78], [Math.PI / 2, 0, 0]);
// side seams + a little loop on the side
[-1, 1].forEach((sd) => put(root, box(0.06, 0.82, 0.62), CANV2, [sd * 0.71, 0.68, 0.34]));
put(root, new T.TorusGeometry(0.13, 0.04, 6, 12), STRAP, [0.75, 0.95, 0.34], [0, Math.PI / 2, 0]);
[-0.45, 0.45].forEach((x) => put(root, box(0.26, 0.24, 0.16), STRAP, [x, 1.08, 0.0]));
// ==== MODEL END
