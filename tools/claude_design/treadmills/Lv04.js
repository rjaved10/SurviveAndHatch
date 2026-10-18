// META {"name":"Treadmill Lv4 Sport","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#3fc8ff","bg":"#121722","cam":[13,9,15],"look":[0,3.5,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV4 - SPORT: the first real gym machine. Sculpted blue side pods with a sloped white fairing and white
// speed slashes, swept console towers with a white racing stripe, a visor cap, chrome handlebars with black grips.
// FIRST GLOW: cyan light lines down the pods, up the tower fronts and along the visor (GlowA), red tail lights (GlowB).
const BLUE = S(0x2f7fe8), BLUE2 = S(0x1f56a8), NAVY = S(0x1b2440), WHITE = S(0xeef2f8), CHROME = S(0xb9c3cf),
  GRIP = S(0x23262c), DECK = S(0x22252c);
const GA = joint('GlowA', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const GB = joint('GlowB', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const CY = G(0x3fd8ff), TAIL = G(0xff3a3a);
const TILT = -20 * Math.PI / 180, /* (the live screen leans its top AWAY from the runner, -Z) */ cT = Math.cos(TILT), sT = Math.sin(TILT);
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => (y0 = Math.max(y0, 0.05), put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot));
const cyl = (par, mat, r, h, p, rot, seg) => put(par, new T.CylinderGeometry(r, r, h, seg || 8), mat, p, rot);
const scr = (u, v, w) => [u, 5.4 + v * cT - w * sT, -4.6 + v * sT + w * cT];
const sbx = (par, mat, u0, u1, v0, v1, w0, w1) => put(par, box(u1 - u0, v1 - v0, w1 - w0), mat, scr((u0 + u1) / 2, (v0 + v1) / 2, (w0 + w1) / 2), [TILT, 0, 0]);
// a cross-section (x, y pairs) extruded along Z from z0 to z1
const extZ = (par, mat, pts, z0, z1) => {
  const sh = new T.Shape(); sh.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach((p) => sh.lineTo(p[0], p[1]));
  return put(par, new T.ExtrudeGeometry(sh, { depth: z1 - z0, bevelEnabled: false }), mat, [0, 0, z0]);
};
// a side profile (z, y pairs) extruded along X from x0 to x1
const extX = (par, mat, pts, x0, x1) => {
  const sh = new T.Shape(); sh.moveTo(-pts[0][0], pts[0][1]); pts.slice(1).forEach((p) => sh.lineTo(-p[0], p[1]));
  return put(par, new T.ExtrudeGeometry(sh, { depth: x1 - x0, bevelEnabled: false }), mat, [x0, 0, 0], [0, Math.PI / 2, 0]);
};

// ---- deck + rear roller
bx(root, DECK, -2.45, 2.45, 0, 0.74, -5.5, 5.6);
cyl(root, CHROME, 0.4, 4.9, [0, 0.48, 5.75], [0, 0, Math.PI / 2], 10);

// ---- sculpted side pods: blue body, white sloped fairing, cyan light line, white speed slashes
[-1, 1].forEach((sd) => {
  const P = (a) => a.map(([x, y]) => [sd * x, y]);
  extZ(root, BLUE, P([[2.5, 0.12], [4.0, 0.12], [4.1, 0.9], [3.6, 1.55], [2.5, 1.55]]), -4.4, 5.3);
  extZ(root, WHITE, P([[2.5, 1.55], [3.6, 1.55], [3.75, 1.36], [2.5, 1.36]].map(([x, y]) => [x, y + 0.1])), -4.4, 5.3);
  bx(root, NAVY, sd * 2.6, sd * 3.95, 0, 0.14, -4.3, 5.2);             // dark skid
  extZ(GA, CY, P([[2.55, 1.79], [2.85, 1.79], [2.85, 1.7], [2.55, 1.7]]), -4.2, 5.1); // cyan line on top inner edge
  for (let k = 0; k < 3; k++) {                                        // white speed slashes on the outer face
    const z = 1.2 + k * 0.85;
    put(root, box(0.08, 1.05, 0.42), WHITE, [sd * 4.07, 0.62, z], [0.55, 0, 0]);
  }
  // rear pod end: a rounded fin with a tail light
  extX(root, BLUE2, [[5.3, 0.12], [6.3, 0.12], [6.3, 0.75], [5.6, 1.55], [5.3, 1.55]], sd > 0 ? 2.6 : -4.05, sd > 0 ? 4.05 : -2.6);
  bx(GB, TAIL, sd * 2.95, sd * 3.85, 0.42, 0.7, 6.28, 6.36);
});

// ---- rear step plate (low)
bx(root, NAVY, -2.6, 2.6, 0, 0.5, 6.15, 6.9);
bx(root, WHITE, -2.6, 2.6, 0.5, 0.58, 6.2, 6.85);
[-1.6, 0, 1.6].forEach((x) => bx(root, GRIP, x - 0.5, x + 0.5, 0.58, 0.62, 6.35, 6.7));

// ---- console: sloped white dash, swept towers, the housing, a visor cap
extX(root, NAVY, [[-7.0, 0.05], [-5.45, 0.05], [-5.45, 3.4], [-6.3, 3.6], [-7.0, 2.2]], -3.0, 3.0); // dash body
extX(root, WHITE, [[-7.08, 1.8], [-6.95, 1.8], [-6.25, 3.5], [-6.4, 3.62]], -2.95, 2.95);            // white nose stripe
bx(root, BLUE2, -2.95, 2.95, 3.5, 7.35, -6.4, -6.0);                     // back wall
[-1, 1].forEach((sd) => {
  const x0 = sd > 0 ? 2.9 : -3.95, x1 = sd > 0 ? 3.95 : -2.9;
  extX(root, BLUE, [[-6.5, 0.05], [-4.4, 0.05], [-4.4, 6.5], [-4.75, 7.45], [-6.5, 7.45]], x0, x1);
  const sx0 = sd > 0 ? 3.95 : -4.02, sx1 = sd > 0 ? 4.02 : -3.95;      // white racing stripe on the outer face
  extX(root, WHITE, [[-5.75, 0.05], [-5.2, 0.05], [-5.2, 7.45], [-5.75, 7.45]], sx0, sx1);
  bx(GA, CY, sd * 3.0, sd * 3.85, 0.3, 6.4, -4.42, -4.34);             // cyan light up the tower front
  // chrome handlebar with a black grip and a cyan ring
  limb(root, [sd * 3.25, 4.6, -4.35], [sd * 3.25, 4.6, -1.6], 0.15, 0.15, CHROME, 8);
  cyl(root, GRIP, 0.22, 1.5, [sd * 3.25, 4.6, -2.5], [Math.PI / 2, 0, 0], 8);
  for (let k = 0; k < 4; k++) cyl(root, NAVY, 0.235, 0.08, [sd * 3.25, 4.6, -3.0 + k * 0.33], [Math.PI / 2, 0, 0], 8);
  put(GA, new T.TorusGeometry(0.24, 0.05, 4, 10), CY, [sd * 3.25, 4.6, -3.45]);
  cyl(root, CHROME, 0.24, 0.12, [sd * 3.25, 4.6, -1.62], [Math.PI / 2, 0, 0], 8);
});
put(root, box(5.8, 4.0, 0.6), NAVY, [0, 5.27, -4.96], [TILT, 0, 0]);
sbx(root, WHITE, -2.98, -2.66, -2.25, 1.95, -0.2, 0.08);
sbx(root, WHITE, 2.66, 2.98, -2.25, 1.95, -0.2, 0.08);
sbx(root, WHITE, -2.98, 2.98, 1.76, 1.98, -0.34, -0.06);
sbx(root, WHITE, -2.98, 2.98, -2.25, -1.76, -0.2, 0.08);
// visor cap: a blue block with a swept white visor and a cyan light bar under its lip
extX(root, BLUE, [[-6.6, 7.3], [-4.5, 7.3], [-4.45, 7.75], [-5.0, 8.25], [-6.6, 8.25]], -4.1, 4.1);
extX(root, WHITE, [[-6.7, 8.25], [-5.0, 8.25], [-4.42, 7.8], [-4.42, 8.0], [-4.9, 8.45], [-6.7, 8.45]], -4.15, 4.15);
bx(GA, CY, -3.6, 3.6, 7.42, 7.55, -4.52, -4.44);
// big speed chevrons on the front of the console (seen from the front), cyan glow chevron in the middle
[[6.3, WHITE, root], [5.45, CY, GA], [4.6, WHITE, root]].forEach(([y, m, par]) => [-1, 1].forEach((sd) =>
  put(par, box(1.9, 0.42, 0.12), m, [sd * 0.62, y, -6.47], [0, 0, -sd * 0.6])));
// transport wheels at the nose + a water bottle in a cup on each tower
[-1, 1].forEach((sd) => {
  cyl(root, GRIP, 0.4, 0.4, [sd * 3.55, 0.45, -6.75], [0, 0, Math.PI / 2], 10);
  cyl(root, CHROME, 0.2, 0.44, [sd * 3.55, 0.45, -6.75], [0, 0, Math.PI / 2], 8);
  bx(root, NAVY, sd * 4.0, sd * 4.15, 2.3, 2.7, -5.4, -4.9);
  put(root, new T.CylinderGeometry(0.34, 0.3, 0.6, 8), WHITE, [sd * 4.42, 2.5, -5.15]);
  cyl(root, BLUE2, 0.27, 1.0, [sd * 4.42, 3.1, -5.15], null, 8);
  cyl(root, WHITE, 0.15, 0.25, [sd * 4.42, 3.72, -5.15], null, 8);
  cyl(GA, CY, 0.08, 0.12, [sd * 4.42, 3.9, -5.15], null, 6);
});
// a dumbbell rack on each back corner of the pods: white cradle, two navy-and-blue dumbbells
[-1, 1].forEach((sd) => {
  bx(root, WHITE, sd * 2.75, sd * 3.85, 1.65, 1.95, 3.4, 5.2);
  [3.75, 4.85].forEach((z) => {
    bx(root, NAVY, sd * 2.8, sd * 3.8, 1.95, 2.1, z - 0.3, z + 0.3);
    cyl(root, CHROME, 0.07, 1.3, [sd * 3.3, 2.45, z], [0, 0, Math.PI / 2], 6);
    [-1, 1].forEach((e) => cyl(root, e < 0 ? BLUE : BLUE2, 0.34, 0.26, [sd * 3.3 + e * 0.5, 2.45, z], [0, 0, Math.PI / 2], 6));
  });
});
// racing stripes over the visor
[-0.45, 0.45].forEach((x) => bx(root, BLUE, x - 0.22, x + 0.22, 8.45, 8.5, -6.7, -4.9));
bx(root, NAVY, -1.3, 1.3, 8.45, 8.6, -6.2, -5.0);                        // little roof fin
extX(root, BLUE2, [[-6.2, 8.6], [-5.2, 8.6], [-5.8, 9.2], [-6.2, 9.2]], -0.15, 0.15);
// ==== MODEL END
