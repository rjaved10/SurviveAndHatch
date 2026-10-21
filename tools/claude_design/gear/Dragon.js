// META {"name":"Dragon Hoard","rarity":"Mythic","egg":"Gear","anim":"None","accent":"#c45cff","bg":"#140a1e","cam":[7,4.6,9],"look":[0,1.6,0.4],"top":2.3}
// ==== MODEL START
// TIER 5 (6 eggs): a dragon treasure chest you wear - deep purple scales, gold bands, a domed gold lid with studs and
// spines, a huge glowing gem heart in a claw setting, curling horns and two great dragon wings spread wide (gold
// bones, violet membranes that glow on the inside), gold coins spilling from a pouch.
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
const PURP = P(0x4a1c78), PURP2 = P(0x34105a), GOLD = P(0xffc83c), GOLD2 = P(0xd9961e), BONE = P(0xf0e2c0), DARK = P(0x1a0a28);
const MEMB = P(0x7a2ccc), GEM = G(0xff4ad8), GLOW = G(0xc45cff), FIRE = G(0xffb02a);
// the chest
put(root, box(2.0, 1.9, 1.15), PURP, [0, 1.1, 0.6]);
// scale rows on the back
for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) put(root, box(0.42, 0.3, 0.08), (r + c) % 2 ? PURP2 : PURP, [-0.69 + c * 0.46 + (r % 2) * 0.12 - 0.06, 0.45 + r * 0.42, 1.2]);
// gold bands + corner caps
[0.2, 2.0].forEach((y) => put(root, box(2.08, 0.18, 1.23), GOLD2, [0, y, 0.6]));
[-1, 1].forEach((sx) => put(root, box(0.18, 1.98, 1.23), GOLD2, [sx * 0.97, 1.1, 0.6]));
// the domed lid with gold studs and spines
put(root, cylX(0.58, 2.04, 16), GOLD, [0, 2.1, 0.6]);
put(root, box(2.04, 0.12, 1.16), GOLD2, [0, 2.1, 0.6]);
for (let i = 0; i < 5; i++) put(root, studGeo, GOLD2, [-0.8 + i * 0.4, 2.71, 0.6]);
for (let i = 0; i < 4; i++) spike(root, [-0.6 + i * 0.4, 2.55, 0.95], [0, 0.6, 1], 0.5, 0.12, DARK, 5);
// horns curling back off the lid corners
[-1, 1].forEach((sd) => chain(root, curvePts([[sd * 0.85, 2.4, 0.3], [sd * 1.15, 3.0, 0.4], [sd * 1.05, 3.5, 0.9]], 4), 0.16, 0.05, BONE, 6));
// the gem heart in a claw setting
put(root, cylZ(0.55, 0.14, 18), GOLD, [0, 1.15, 1.25]);
const gem = put(root, new T.OctahedronGeometry(0.5, 0), GEM, [0, 1.15, 1.42]);
gem.scale.set(0.8, 1.15, 0.55);
for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2; spike(root, [Math.cos(a) * 0.5, 1.15 + Math.sin(a) * 0.5, 1.3], [-Math.cos(a) * 0.5, -Math.sin(a) * 0.5, 0.8], 0.4, 0.07, GOLD2, 4); }
// a coin pouch on the side spilling gold
put(root, blob(0.35, 0.4, 0.35, 1), PURP2, [1.25, 0.7, 0.7]);
for (let i = 0; i < 4; i++) put(root, new T.CylinderGeometry(0.11, 0.11, 0.04, 12), GOLD, [1.18 + (i % 2) * 0.12, 1.1 + i * 0.05, 0.7 + (i - 1.5) * 0.08], [0.3 * i, 0, 0.4]);
// THE WINGS: gold arm bones from the top corners, 3 finger bones, membrane panels between them
[-1, 1].forEach((sd) => {
  const S0 = [sd * 0.9, 2.2, 0.55], EL = [sd * 2.0, 3.1, 0.75], TIP = [sd * 3.1, 3.7, 0.9];
  chain(root, [S0, EL, TIP], 0.13, 0.07, GOLD, 6);
  const fingers = [[sd * 2.9, 1.7, 0.95], [sd * 2.4, 0.9, 0.95], [sd * 1.5, 0.6, 0.85]];
  let prev = TIP;
  fingers.forEach((f) => {
    limb(root, EL, f, 0.07, 0.04, GOLD2, 5);
    // outside (back) = violet membrane, inside (toward the wearer) = glowing
    if (sd > 0) tri(EL, prev, f, MEMB, [0, 0, -0.03], GLOW); else tri(EL, f, prev, MEMB, [0, 0, -0.03], GLOW);
    prev = f;
  });
  if (sd > 0) tri(EL, prev, S0, MEMB, [0, 0, -0.03], GLOW); else tri(EL, S0, prev, MEMB, [0, 0, -0.03], GLOW);
  spike(root, TIP, [sd * 0.6, 0.6, 0.1], 0.45, 0.08, BONE, 4); // a claw on the wing tip
  put(root, ball(0.14, 1), GOLD, EL);
});
// embers of the hoard: glowing studs on the lid
[-0.5, 0.5].forEach((x) => put(root, studGeo, FIRE, [x, 2.66, 0.95]));
[-0.55, 0.55].forEach((x) => put(root, box(0.3, 0.3, 0.2), DARK, [x, 2.2, 0.0]));
// ==== MODEL END
