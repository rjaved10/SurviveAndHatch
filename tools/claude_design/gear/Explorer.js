// META {"name":"Explorer Pack","rarity":"Epic","egg":"Gear","anim":"None","accent":"#3fb4e8","bg":"#1a2030","cam":[5.2,3.8,7.4],"look":[0,1.5,0.4],"top":2.35}
// ==== MODEL START
// TIER 3 (4 eggs): a big explorer pack on a steel frame - teal canvas with leather trim, a studded lid, a glowing
// lantern hanging off the frame, a compass on the back, a coiled rope, a water flask and an orange bedroll under it.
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
const TEAL = P(0x2f9ccc), TEAL2 = P(0x1f7aa6), LEATH = P(0x9a5a2a), DARK = P(0x4a2c18), STEEL = P(0x9aa6b4), STEEL2 = P(0x6a7684);
const GOLD = P(0xffc83c), ORNG = P(0xff8a2a), ORNG2 = P(0xd8661a), ROPE = P(0xcfa46a), GLASS = P(0xbfe8ff), RED = P(0xe8402a), WHITE = P(0xf4f0e6);
const LAMP = G(0xffc64a);
// body + bottom brick
put(root, box(2.0, 0.3, 1.15), DARK, [0, 0.55, 0.6]);
put(root, box(1.9, 1.9, 1.05), TEAL, [0, 1.6, 0.56]);
put(root, box(1.6, 1.5, 0.12), TEAL2, [0, 1.55, 1.12]);
// lid
put(root, box(2.04, 0.3, 1.14), LEATH, [0, 2.68, 0.57]);
studsTop([0, 2.83, 0.57], 4, 2, 0.46, LEATH);
put(root, box(1.5, 0.7, 0.14), LEATH, [0, 2.3, 1.2]);
// big back pocket: 3 x 2 studs + strap
put(root, box(1.5, 0.95, 0.32), TEAL2, [0, 1.15, 1.3]);
studsBack([0, 1.1, 1.46], 3, 2, 0.4, TEAL2);
put(root, box(1.54, 0.12, 0.36), LEATH, [0, 1.58, 1.3]);
[-0.55, 0.55].forEach((x) => { put(root, box(0.16, 1.3, 0.05), LEATH, [x, 2.1, 1.22]); put(root, box(0.24, 0.2, 0.07), GOLD, [x, 1.78, 1.25]); });
// compass on the lid flap
put(root, cylZ(0.3, 0.1, 18), GOLD, [0, 2.3, 1.3]);
put(root, cylZ(0.24, 0.06, 18), WHITE, [0, 2.3, 1.36]);
put(root, box(0.05, 0.36, 0.03), RED, [0, 2.3, 1.4], [0, 0, 0.6]);
// steel frame: two rails up the sides, a top bar with studs
[-1, 1].forEach((sd) => {
  put(root, box(0.16, 3.5, 0.16), STEEL, [sd * 1.08, 1.95, 0.25]);
  put(root, box(0.16, 0.16, 0.9), STEEL2, [sd * 1.08, 0.45, 0.6]);
});
put(root, box(2.32, 0.18, 0.2), STEEL, [0, 3.66, 0.25]);
studsTop([0, 3.75, 0.25], 5, 1, 0.42, STEEL);
// the lantern hanging off the right rail
put(root, box(0.1, 0.3, 0.1), STEEL2, [1.3, 3.1, 0.25]);
put(root, box(0.36, 0.06, 0.36), DARK, [1.3, 2.93, 0.25]);
put(root, box(0.3, 0.42, 0.3), GLASS, [1.3, 2.68, 0.25]);
put(root, box(0.2, 0.34, 0.2), LAMP, [1.3, 2.68, 0.25]);
put(root, box(0.36, 0.06, 0.36), DARK, [1.3, 2.44, 0.25]);
// coiled rope on the left
for (let i = 0; i < 3; i++) put(root, new T.TorusGeometry(0.32, 0.07, 6, 14), ROPE, [-1.22, 1.3 + i * 0.12, 0.6], [Math.PI / 2, 0, 0]);
// water flask on the right side
put(root, new T.CylinderGeometry(0.2, 0.2, 0.7, 12), STEEL2, [1.22, 1.35, 0.7]);
put(root, new T.CylinderGeometry(0.1, 0.1, 0.16, 10), DARK, [1.22, 1.78, 0.7]);
// orange bedroll strapped underneath
put(root, cylX(0.3, 2.2, 12), ORNG, [0, 0.3, 0.75]);
put(root, cylX(0.18, 2.24, 12), ORNG2, [0, 0.3, 0.75]);
[-0.6, 0.6].forEach((x) => put(root, new T.TorusGeometry(0.32, 0.05, 6, 14), DARK, [x, 0.3, 0.75], [0, Math.PI / 2, 0]));
[-0.55, 0.55].forEach((x) => put(root, box(0.3, 0.3, 0.2), DARK, [x, 2.25, 0.0]));
// ==== MODEL END
