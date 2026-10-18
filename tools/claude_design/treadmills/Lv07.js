// META {"name":"Treadmill Lv7 Turbo","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#9cff2a","bg":"#111412","cam":[13,9,15],"look":[0,3.5,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV7 - TURBO: a carbon-fibre race machine. Wedge-profile carbon pods with lime side panels and air vents,
// twin turbines on the back of the pods with glowing cores, big swept lime shark fins, exhaust tips spitting lime
// flame, angular carbon console towers with lime blade fins, a hood scoop on the front and a race spoiler on top.
// Glow: lime light lines (GlowA), white-hot turbine/exhaust cores (GlowB), red tail lights (GlowC). fx: 2 exhausts.
const CARB = S(0x24272b), CARB2 = S(0x31353b), CARB3 = S(0x181a1d), LIME = S(0x8fe01e), LIME2 = S(0x5fa312),
  STEEL = S(0x8a9199), DECK = S(0x1c1e21);
const GA = joint('GlowA', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const GB = joint('GlowB', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const GC = joint('GlowC', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const GLIME = G(0xa6ff2e), GHOT = G(0xeaffc0), GTAIL = G(0xff3030);
const TILT = -20 * Math.PI / 180, /* (the live screen leans its top AWAY from the runner, -Z) */ cT = Math.cos(TILT), sT = Math.sin(TILT);
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => (y0 = Math.max(y0, 0.05), put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot));
const cyl = (par, mat, r, h, p, rot, seg) => put(par, new T.CylinderGeometry(r, r, h, seg || 8), mat, p, rot);
const scr = (u, v, w) => [u, 5.4 + v * cT - w * sT, -4.6 + v * sT + w * cT];
const sbx = (par, mat, u0, u1, v0, v1, w0, w1) => put(par, box(u1 - u0, v1 - v0, w1 - w0), mat, scr((u0 + u1) / 2, (v0 + v1) / 2, (w0 + w1) / 2), [TILT, 0, 0]);
const extZ = (par, mat, pts, z0, z1) => {
  const sh = new T.Shape(); sh.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach((p) => sh.lineTo(p[0], p[1]));
  return put(par, new T.ExtrudeGeometry(sh, { depth: z1 - z0, bevelEnabled: false }), mat, [0, 0, z0]);
};
const extX = (par, mat, pts, x0, x1) => {
  const sh = new T.Shape(); sh.moveTo(-pts[0][0], pts[0][1]); pts.slice(1).forEach((p) => sh.lineTo(-p[0], p[1]));
  return put(par, new T.ExtrudeGeometry(sh, { depth: x1 - x0, bevelEnabled: false }), mat, [x0, 0, 0], [0, Math.PI / 2, 0]);
};
const xs = (sd, a, b) => (sd > 0 ? [a, b] : [-b, -a]);                  // an x range a..b (a < b, positive) on side sd

// ---- deck + rear roller (steel)
bx(root, DECK, -2.45, 2.45, 0, 0.74, -5.5, 5.6);
cyl(root, STEEL, 0.4, 4.9, [0, 0.48, 5.75], [0, 0, Math.PI / 2], 10);

// ---- pods: wedge carbon body, lime side panel with vents, glow lines, turbine + shark fin at the back
[-1, 1].forEach((sd) => {
  const P = (a) => a.map(([x, y]) => [sd * x, y]);
  extZ(root, CARB, P([[2.5, 0.1], [4.15, 0.1], [4.3, 0.55], [3.9, 1.6], [2.5, 1.75]]), -4.4, 5.4);
  extZ(root, CARB3, P([[2.5, 1.75], [3.9, 1.6], [3.9, 1.68], [2.5, 1.84]]), -4.4, 5.4);       // dark top skin
  extZ(root, LIME, P([[4.16, 0.2], [4.31, 0.6], [4.27, 0.7], [4.12, 0.3]]), -4.3, 5.3);      // lime chine
  bx(GA, GLIME, ...xs(sd, 2.52, 2.62), 1.82, 1.92, -4.3, 5.2);         // glow line on the inner top edge
  // lime side panel with 4 dark vents (on the sloped upper face)
  const ang = sd * Math.atan2(0.4, 1.05);                             // lean of the upper outer face
  put(root, box(0.06, 0.95, 4.2), LIME, [sd * 4.13, 1.09, -1.8], [0, 0, ang]);
  for (let k = 0; k < 4; k++) put(root, box(0.08, 0.6, 0.38), CARB3, [sd * 4.17, 1.1, -3.3 + k * 1.0], [0, 0, ang]);
  // turbine on the back half of the pod, facing out
  cyl(root, CARB2, 1.0, 0.5, [sd * 4.35, 1.22, 3.2], [0, 0, Math.PI / 2], 12);
  put(root, new T.TorusGeometry(1.0, 0.13, 4, 14), LIME, [sd * 4.6, 1.22, 3.2], [0, Math.PI / 2, 0]);
  cyl(root, CARB3, 0.86, 0.06, [sd * 4.6, 1.22, 3.2], [0, 0, Math.PI / 2], 12);
  for (let k = 0; k < 8; k++) put(root, box(0.06, 0.7, 0.18), STEEL, [sd * 4.63, 1.22 + Math.cos(k * Math.PI / 4) * 0.45, 3.2 + Math.sin(k * Math.PI / 4) * 0.45], [k * Math.PI / 4 + 0.5, 0, 0]);
  cyl(GB, GHOT, 0.26, 0.1, [sd * 4.66, 1.22, 3.2], [0, 0, Math.PI / 2], 8);
  put(GA, new T.TorusGeometry(0.62, 0.05, 3, 14), GLIME, [sd * 4.64, 1.22, 3.2], [0, Math.PI / 2, 0]);
  for (let k = 0; k < 9; k++) [0, 1].forEach((c) => { if ((k + c) % 2) bx(root, CARB2, ...xs(sd, 2.75 + c * 0.55, 3.25 + c * 0.55), 1.8, 1.9, -4.0 + k * 1.0, -3.55 + k * 1.0); }); // carbon weave
  bx(GA, GLIME, ...xs(sd, 4.0, 4.18), 0.08, 0.16, -4.2, 5.2);                 // lime underglow strip
  // big swept lime shark fin on the back of the pod
  extX(root, LIME, [[1.6, 1.75], [5.4, 1.62], [6.4, 5.3], [5.6, 5.3], [3.4, 2.5]], ...xs(sd, 3.05, 3.4));
  extX(GA, GLIME, [[5.62, 5.3], [6.4, 5.3], [6.45, 5.45], [5.66, 5.45]], ...xs(sd, 3.0, 3.45));
  extX(GA, GLIME, [[3.42, 2.5], [5.6, 5.3], [5.5, 5.3], [3.3, 2.55]], ...xs(sd, 3.0, 3.45));            // glow leading edge
  extX(root, LIME2, [[0.4, 1.75], [2.4, 1.7], [2.9, 3.1], [2.4, 3.1], [1.4, 2.2]], ...xs(sd, 3.1, 3.35)); // small front fin
  extX(root, CARB2, [[2.6, 1.75], [5.0, 1.68], [5.2, 2.7], [4.4, 2.6]], ...xs(sd, 2.95, 3.5));
  // exhaust tips out the back with a white-hot core + lime flame
  bx(root, CARB3, ...xs(sd, 2.75, 4.05), 0.2, 1.5, 5.4, 5.75);             // exhaust block
  [[0.55, 0], [0.55, 1], [1.15, 0], [1.15, 1]].forEach(([y, i]) => {
    const x = sd * (3.1 + i * 0.62);
    cyl(root, STEEL, 0.26, 1.0, [x, y, 5.95], [Math.PI / 2, 0, 0], 8);
    put(root, new T.TorusGeometry(0.26, 0.06, 3, 8), CARB3, [x, y, 6.45]);
    cyl(GB, GHOT, 0.17, 0.06, [x, y, 6.42], [Math.PI / 2, 0, 0], 6);
  });
  fx('body', [sd * 3.4, 0.85, 6.55], 'flame', { color: 0xa6ff2e, color2: 0xeaffc0, rate: 10, size: [0.35, 0.05], speed: [1.2, 2.2], accel: [0, 0.8, 2.5], light: 4 });
  bx(GC, GTAIL, ...xs(sd, 2.8, 4.0), 1.55, 1.7, 5.6, 5.78);           // tail light
});

// ---- rear diffuser step (low)
bx(root, CARB3, -2.55, 2.55, 0, 0.45, 6.05, 6.9);
bx(root, CARB2, -2.55, 2.55, 0.45, 0.55, 6.1, 6.85);
for (let k = -2; k <= 2; k++) bx(root, CARB, k * 0.95 - 0.05, k * 0.95 + 0.05, 0.05, 0.42, 6.9, 7.15);  // diffuser blades
bx(GA, GLIME, -2.3, 2.3, 0.56, 0.6, 6.4, 6.5);

// ---- console: angular dash with a hood scoop, wedge towers with lime blade fins, the housing, a race spoiler
extX(root, CARB, [[-7.1, 0.05], [-5.45, 0.05], [-5.45, 3.4], [-6.0, 3.65], [-7.1, 1.6]], -3.0, 3.0);
extX(root, CARB3, [[-7.0, 1.0], [-6.3, 1.0], [-6.2, 2.95], [-6.55, 3.0]], -1.3, 1.3);        // hood scoop
bx(root, CARB3, -1.15, 1.15, 1.15, 2.7, -7.05, -6.95);
for (let k = 0; k < 4; k++) bx(GA, GLIME, -1.0, 1.0, 1.35 + k * 0.38, 1.45 + k * 0.38, -7.1, -7.04); // glowing scoop grille
bx(root, CARB2, -2.95, 2.95, 3.5, 7.35, -6.4, -6.0);                    // back wall
// lime turbo "T" chevrons on the back wall
[[6.5, LIME], [5.75, LIME2]].forEach(([y, m]) => [-1, 1].forEach((sd) => put(root, box(1.7, 0.36, 0.1), m, [sd * 0.58, y, -6.45], [0, 0, -sd * 0.55])));
bx(GA, GLIME, -0.12, 0.12, 3.9, 5.5, -6.48, -6.42);
[-1, 1].forEach((sd) => {
  extX(root, CARB, [[-6.6, 0.05], [-4.4, 0.05], [-4.4, 6.2], [-5.0, 7.5], [-6.6, 7.5]], ...xs(sd, 2.9, 4.0));
  extX(root, CARB2, [[-6.0, 0.4], [-4.9, 0.4], [-4.9, 6.0], [-6.0, 6.0]], ...xs(sd, 4.0, 4.08));  // inset panel
  bx(GA, GLIME, ...xs(sd, 2.98, 3.9), 0.3, 6.1, -4.42, -4.34);           // glow edge on the front of the tower
  extX(GA, GLIME, [[-6.2, 1.0], [-5.95, 1.0], [-5.95, 5.6], [-6.2, 5.6]], ...xs(sd, 4.06, 4.12));
  // lime blade fins sweeping up and back off the tower tops
  extX(root, LIME, [[-6.6, 7.5], [-4.6, 7.5], [-5.4, 8.1], [-7.4, 9.6], [-7.0, 8.2]], ...xs(sd, 3.4, 3.75));
  extX(root, LIME2, [[-6.6, 7.5], [-5.2, 7.5], [-6.6, 8.6], [-7.0, 8.2]], ...xs(sd, 3.75, 3.95));
  // handlebar: carbon bar, lime grip, steel end cap, a glow ring
  limb(root, [sd * 3.3, 4.6, -4.35], [sd * 3.3, 4.6, -1.5], 0.16, 0.16, CARB3, 8);
  cyl(root, LIME, 0.23, 1.5, [sd * 3.3, 4.6, -2.35], [Math.PI / 2, 0, 0], 8);
  for (let k = 0; k < 3; k++) cyl(root, LIME2, 0.24, 0.1, [sd * 3.3, 4.6, -2.85 + k * 0.5], [Math.PI / 2, 0, 0], 8);
  cyl(root, STEEL, 0.25, 0.15, [sd * 3.3, 4.6, -1.52], [Math.PI / 2, 0, 0], 8);
  put(GA, new T.TorusGeometry(0.24, 0.05, 4, 10), GLIME, [sd * 3.3, 4.6, -3.4]);
  limb(root, [sd * 3.3, 3.0, -4.4], [sd * 3.3, 4.45, -3.5], 0.1, 0.1, CARB2, 6);           // brace
});
put(root, box(5.8, 4.0, 0.6), CARB2, [0, 5.27, -4.96], [TILT, 0, 0]);
sbx(root, CARB3, -2.98, -2.66, -2.25, 1.95, -0.2, 0.08);
sbx(root, CARB3, 2.66, 2.98, -2.25, 1.95, -0.2, 0.08);
sbx(root, CARB3, -2.98, 2.98, 1.76, 1.98, -0.34, -0.06);
sbx(root, CARB3, -2.98, 2.98, -2.25, -1.76, -0.2, 0.08);
sbx(GA, GLIME, -2.95, -2.75, -2.1, 1.7, 0.08, 0.12);
sbx(GA, GLIME, 2.75, 2.95, -2.1, 1.7, 0.08, 0.12);
// top block + race spoiler (wing on two struts, lime end plates)
extX(root, CARB, [[-6.6, 7.3], [-4.5, 7.3], [-4.45, 7.7], [-5.1, 8.1], [-6.6, 8.1]], -2.95, 2.95);
bx(GA, GLIME, -2.7, 2.7, 7.4, 7.52, -4.52, -4.45);
[-1.6, 1.6].forEach((x) => extX(root, CARB2, [[-6.2, 8.05], [-5.4, 8.05], [-5.9, 9.0], [-6.4, 9.0]], x - 0.12, x + 0.12));
extX(root, CARB3, [[-7.0, 9.0], [-5.0, 9.0], [-5.1, 9.2], [-6.9, 9.45]], -3.4, 3.4);       // wing
extX(GA, GLIME, [[-5.08, 9.18], [-5.0, 9.0], [-4.95, 9.05], [-5.03, 9.24]], -3.3, 3.3);    // glowing trailing edge
[-1, 1].forEach((sd) => extX(root, LIME, [[-7.2, 8.6], [-4.9, 8.75], [-4.9, 9.7], [-7.2, 9.7]], ...xs(sd, 3.4, 3.55)));
// ==== MODEL END
