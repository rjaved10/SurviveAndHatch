// META {"name":"Adventure Sack","rarity":"Rare","egg":"Gear","anim":"None","accent":"#ffc83c","bg":"#1a2030","cam":[4.2,3.2,6.4],"look":[0,1.0,0.3],"top":2.2}
// ==== MODEL START
// THE WEARABLE RUN SACK (owner: "a real 3d model made by studs"): a chunky adventurer's backpack built like the stud
// pets - blocky pieces with REAL round 3D studs on their tops (no stud texture). Design units = game studs. The
// wearer's back is at z = 0, the bag sticks out toward +z, the top is +y.
const LEATH = P(0xc47e40), LEATH2 = P(0xa8642e), LID = P(0x83491f), BASE = P(0x5a3418);
const ROLL = P(0x5cae3e), ROLL2 = P(0x478e2e), STRAP = P(0x3a2416), GOLD = P(0xffc83c), GOLD2 = P(0xd99a1e);
const studGeo = new T.CylinderGeometry(0.15, 0.15, 0.11, 16);
// a grid of real studs on a flat top (centre c of the top face, nx x nz studs, pitch p)
const studsTop = (c, nx, nz, p, mat) => {
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++)
    put(root, studGeo, mat, [c[0] + (i - (nx - 1) / 2) * p, c[1] + 0.055, c[2] + (k - (nz - 1) / 2) * p]);
};
// ... and on a face that points out of the back (+z)
const studsBack = (c, nx, ny, p, mat) => {
  for (let i = 0; i < nx; i++) for (let k = 0; k < ny; k++)
    put(root, studGeo, mat, [c[0] + (i - (nx - 1) / 2) * p, c[1] + (k - (ny - 1) / 2) * p, c[2] + 0.055], [Math.PI / 2, 0, 0]);
};
// ---- the main bag: a base brick + the body
put(root, box(1.9, 0.3, 1.05), BASE, [0, 0.15, 0.55]);
put(root, box(1.8, 1.6, 0.95), LEATH, [0, 1.1, 0.5]);
// soft bulge on the back (so it isn't a plain box)
put(root, box(1.5, 1.3, 0.12), LEATH2, [0, 1.05, 1.02]);
// ---- the lid: a slab over the top that folds down the back, with 2 x 4 studs on top
put(root, box(1.95, 0.26, 1.08), LID, [0, 2.03, 0.52]);
studsTop([0, 2.16, 0.52], 4, 2, 0.44, LID);
put(root, box(1.4, 0.7, 0.16), LID, [0, 1.75, 1.1]);
// gold clasp where the lid closes
put(root, box(0.36, 0.3, 0.1), GOLD2, [0, 1.48, 1.2]);
put(root, studGeo, GOLD, [0, 1.48, 1.27], [Math.PI / 2, 0, 0]);
// ---- the front pocket on the back, 3 x 2 studs facing out
put(root, box(1.3, 0.75, 0.3), LEATH2, [0, 0.72, 1.18]);
studsBack([0, 0.72, 1.33], 3, 2, 0.36, LEATH2);
put(root, box(1.34, 0.1, 0.34), STRAP, [0, 1.08, 1.18]);
// ---- side pockets, studs on top
[-1, 1].forEach((sd) => {
  put(root, box(0.3, 0.9, 0.7), LEATH2, [sd * 1.03, 0.75, 0.55]);
  studsTop([sd * 1.03, 1.2, 0.55], 1, 2, 0.34, LEATH2);
});
// ---- a rolled blanket strapped on top (a faceted log) + two straps round it
const roll = put(root, new T.CylinderGeometry(0.34, 0.34, 2.1, 10), ROLL, [0, 2.5, 0.45], [0, 0, Math.PI / 2]);
put(root, new T.CylinderGeometry(0.2, 0.2, 2.14, 10), ROLL2, [0, 2.5, 0.45], [0, 0, Math.PI / 2]); // (the rolled-up edge, seen at the ends)
[-0.55, 0.55].forEach((x) => {
  put(root, new T.TorusGeometry(0.36, 0.05, 6, 14), STRAP, [x, 2.5, 0.45], [0, Math.PI / 2, 0]);
  put(root, box(0.14, 0.1, 0.04), GOLD, [x, 2.5, 0.83]);
});
// ---- two straps down the back of the lid with gold buckles
[-0.5, 0.5].forEach((x) => {
  put(root, box(0.16, 1.1, 0.04), STRAP, [x, 1.55, 1.2]);
  put(root, box(0.24, 0.18, 0.06), GOLD, [x, 1.25, 1.23]);
});
// ---- shoulder-strap roots at the top of the bag (the real straps over the shoulders are separate parts in game)
[-0.55, 0.55].forEach((x) => put(root, box(0.3, 0.3, 0.2), STRAP, [x, 1.95, 0.0]));
// ==== MODEL END
