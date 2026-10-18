// META {"name":"Treadmill Lv9 Chrome","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#3fa8ff","bg":"#101826","cam":[13,9,15],"look":[0,3.5,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV9 CHROME: a mirror-steel jet machine. Each side pod carries a chrome JET NACELLE (intake ring at the
// front, swept tail fins, a dark nozzle with a blue jet core out the back), the console towers are swept chrome
// blades, the roof is an aero spoiler with a blue light bar, blue light lines run the whole length.
const CHR = S(0xdfe5ee), CHR2 = S(0xaab4c3), CHR3 = S(0x7d8899), DARK = S(0x262c36), DARK2 = S(0x3a4250),
  RUB = S(0x1c1f24);
const GA = joint('GlowA', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 }); // jet blue
const GB = joint('GlowB', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 }); // ice-white strips
const JET = G(0x3fa8ff), WHT = G(0xc8f0ff);
const B = (mat, sx, sy, sz, p, rot, par) => put(par || root, box(sx, sy, sz), mat, p, rot);
const cylX = (r, len, seg) => { const g = new T.CylinderGeometry(r, r, len, seg || 10); g.rotateZ(Math.PI / 2); return g; };
const tubeZ = (r1, r2, len, seg) => { const g = new T.CylinderGeometry(r2, r1, len, seg || 12); g.rotateX(Math.PI / 2); return g; }; // r1 at -Z, r2 at +Z
const cyl = (rt, rb, h, seg) => new T.CylinderGeometry(rt, rb, h, seg || 10);
const TILT = -0.349, /* (top leans away, -Z) */ SN = [0, -Math.sin(TILT), Math.cos(TILT)];

// ---------- BASE ----------
B(DARK, 7.6, 0.24, 13.4, [0, 0.14, 0]);
B(DARK2, 4.9, 0.56, 11.8, [0, 0.42, 0.1]);
[-5.75, 5.95].forEach((z) => put(root, cylX(0.3, 4.8), CHR3, [0, 0.46, z]));
B(CHR3, 4.9, 0.1, 11.6, [0, 0.72, 0.1]);

// ---------- JET NACELLE PODS ----------
[-1, 1].forEach((sd) => {
  const x = sd * 3.4;
  B(CHR2, 1.7, 1.2, 11.8, [x, 0.75, 0.2]); // lower pod
  B(CHR, 1.8, 0.16, 12.0, [x, 1.4, 0.2]);
  put(GB, box(0.08, 0.16, 11.2), WHT, [x + sd * 0.87, 0.95, 0.2]); // light line along the pod side
  put(GA, box(0.1, 0.1, 11.4), JET, [x + sd * 0.82, 0.24, 0.2]); // blue under-glow
  for (let k = 0; k < 5; k++) put(root, tubeZ(0.82, 0.82, 0.12, 12), CHR3, [x, 2.2, -2.2 + k * 0.5]); // cooling rings
  B(DARK, 0.06, 0.4, 11.4, [x + sd * 0.86, 0.5, 0.2]);
  // the nacelle: chrome tube, intake at the front, nozzle at the back
  put(root, tubeZ(0.72, 0.8, 7.6, 12), CHR, [x, 2.2, 0.6]);
  put(root, tubeZ(0.62, 0.74, 1.1, 12), CHR2, [x, 2.2, -3.65]); // intake lip
  put(root, tubeZ(0.86, 0.86, 0.22, 12), CHR3, [x, 2.2, -4.25]);
  put(root, tubeZ(0.5, 0.5, 0.2, 10), DARK, [x, 2.2, -4.3]);
  put(root, cyl(0.12, 0.42, 0.5, 8), CHR3, [x, 2.2, -4.48], [-Math.PI / 2, 0, 0]); // intake spinner cone
  put(root, tubeZ(0.86, 0.86, 0.22, 12), CHR3, [x, 2.2, 1.0]); // band
  put(root, tubeZ(0.8, 0.62, 1.0, 12), DARK2, [x, 2.2, 4.9]); // nozzle
  put(root, tubeZ(0.66, 0.66, 0.4, 12), DARK, [x, 2.2, 5.55]);
  put(GA, tubeZ(0.5, 0.5, 0.12, 12), JET, [x, 2.2, 5.74]);
  put(GB, tubeZ(0.22, 0.22, 0.14, 8), WHT, [x, 2.2, 5.78]);
  put(GA, box(0.06, 0.12, 6.4), JET, [x + sd * 0.8, 2.2, 0.6]); // blue stripe along the nacelle
  // pylon joining nacelle to pod
  B(CHR2, 0.5, 0.5, 7.0, [x, 1.65, 0.6]);
  // swept tail fins: one up, one out
  B(CHR, 0.16, 1.5, 1.6, [x, 3.15, 4.1], [0.5, 0, 0]);
  B(CHR3, 0.18, 0.2, 1.4, [x, 3.8, 4.55], [0.5, 0, 0]);
  B(CHR, 1.4, 0.14, 1.4, [x + sd * 1.1, 2.2, 4.2], [0, sd * 0.45, 0]);
  put(GA, box(0.1, 0.1, 1.1), JET, [x, 3.9, 4.4], [0.5, 0, 0]);
  // handlebars: chrome tube with dark grip, strut to the pod
  put(root, tubeZ(0.13, 0.13, 3.0, 8), CHR, [sd * 3.0, 4.6, -3.4]);
  put(root, tubeZ(0.2, 0.2, 1.0, 8), RUB, [sd * 3.0, 4.6, -2.3]);
  put(root, new T.SphereGeometry(0.22, 8, 6), CHR2, [sd * 3.0, 4.6, -1.75]);
  limb(root, [sd * 3.0, 4.55, -3.0], [sd * 3.15, 2.9, -2.6], 0.1, 0.12, CHR3, 6);
});

// ---------- CONSOLE ----------
// rounded chrome nose with a light visor
B(CHR2, 7.6, 1.8, 2.0, [0, 1.05, -6.7]);
put(root, cylX(0.9, 7.6, 12), CHR, [0, 1.05, -7.7]);
B(CHR, 7.7, 0.2, 2.2, [0, 1.98, -6.7]);
put(GB, box(5.6, 0.16, 0.1), WHT, [0, 1.05, -8.62]);
[-1, 1].forEach((sd) => put(GA, tubeZ(0.3, 0.3, 0.1, 10), JET, [sd * 3.0, 1.1, -8.55]));
[-1, 1].forEach((sd) => {
  // swept tower: chrome core + a big swept-back blade on the outside
  B(CHR2, 1.3, 6.4, 1.7, [sd * 3.4, 3.4, -5.6]);
  B(CHR, 1.36, 0.3, 1.76, [sd * 3.4, 6.55, -5.6]);
  put(GA, box(0.08, 5.0, 0.12), JET, [sd * 4.08, 3.9, -4.8]);
  // swept jet tail fin rising off the tower, blue leading edge
  const fs = new T.Shape();
  [[-6.5, 1.9], [-4.9, 1.9], [-2.7, 9.9], [-3.5, 10.1], [-6.4, 4.2]].forEach(([u, v], i) => (i ? fs.lineTo(u, v) : fs.moveTo(u, v)));
  const fg = new T.ExtrudeGeometry(fs, { depth: 0.24, bevelEnabled: false });
  fg.rotateY(-Math.PI / 2); fg.translate(sd * 4.3 + 0.12, 0, 0);
  put(root, fg, CHR);
  limb(GA, [sd * 4.3, 1.9, -4.9], [sd * 4.3, 9.9, -2.7], 0.13, 0.08, JET, 6);
  limb(root, [sd * 4.3, 4.2, -6.4], [sd * 4.3, 10.1, -3.5], 0.15, 0.1, CHR3, 6);
  [3.6, 5.6, 7.6].forEach((y) => B(CHR3, 0.34, 0.18, 1.0, [sd * 4.3, y, -6.1 + (y - 2) * 0.27], [-0.27, 0, 0]));
  [2.4, 4.0, 5.6].forEach((y) => B(CHR, 1.4, 0.14, 1.8, [sd * 3.4, y, -5.6])); // chrome ribs on the tower
  B(CHR3, 0.6, 0.6, 0.6, [sd * 3.4, 1.6, -4.7]);
});
B(DARK2, 2.8, 3.4, 1.2, [0, 3.6, -6.05]);
// turbine on the console back: chrome ring, dark throat, fan blades, glowing hub
put(root, new T.TorusGeometry(1.15, 0.22, 6, 16), CHR, [0, 3.95, -6.75]);
put(root, new T.CylinderGeometry(1.05, 1.05, 0.2, 16), DARK, [0, 3.95, -6.7], [Math.PI / 2, 0, 0]);
for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; put(root, box(0.95, 0.22, 0.06), CHR3, [Math.cos(a) * 0.55, 3.95 + Math.sin(a) * 0.55, -6.82], [0.35, 0, a]); }
put(GA, new T.CylinderGeometry(0.32, 0.32, 0.16, 10), JET, [0, 3.95, -6.88], [Math.PI / 2, 0, 0]);
put(GB, ball(0.14, 1), WHT, [0, 3.95, -6.98]);
// screen housing: dark glass panel in a chrome frame
put(root, box(5.8, 4.0, 0.5), DARK, [0, 5.27 - SN[1] * 0.05, -4.96 - SN[2] * 0.05], [TILT, 0, 0]); // housing (face just behind the live screen)
put(root, box(6.4, 4.6, 0.4), CHR, [0, 5.27 - SN[1] * 0.45, -4.96 - SN[2] * 0.45], [TILT, 0, 0]);
put(GA, box(6.0, 0.1, 0.1), JET, [0, 5.27 - SN[1] * 0.52 + 2.32 * Math.cos(TILT), -4.96 - SN[2] * 0.52 + 2.32 * Math.sin(TILT)], [TILT, 0, 0]);
// aero spoiler roof
B(CHR2, 7.4, 0.8, 2.0, [0, 7.5, -5.65]);
B(CHR, 7.0, 0.22, 2.6, [0, 8.0, -5.75]);
put(root, box(8.4, 0.18, 1.6), CHR, [0, 8.6, -6.0], [0.12, 0, 0]);
[-1, 1].forEach((sd) => {
  B(CHR3, 0.3, 0.6, 0.8, [sd * 2.4, 8.3, -6.0]);
  B(CHR, 0.14, 0.9, 1.7, [sd * 4.25, 8.55, -6.0]); // spoiler end plates
});
put(GA, box(8.0, 0.08, 0.1), JET, [0, 8.7, -5.22], [0.12, 0, 0]);
put(GB, box(6.6, 0.1, 0.1), WHT, [0, 7.5, -4.62]);

// a central shark-fin crest on the roof, blue edge
{
  const cs = new T.Shape();
  [[-6.9, 8.7], [-4.9, 8.7], [-5.6, 9.4], [-6.7, 10.6]].forEach(([u, v], i) => (i ? cs.lineTo(u, v) : cs.moveTo(u, v)));
  const cg = new T.ExtrudeGeometry(cs, { depth: 0.22, bevelEnabled: false });
  cg.rotateY(-Math.PI / 2); cg.translate(0.11, 0, 0);
  put(root, cg, CHR);
  limb(GA, [0, 8.75, -4.95], [0, 10.55, -6.65], 0.09, 0.06, JET, 6);
}
// ---------- REAR ----------
for (let k = 0; k < 5; k++) B(CHR3, 0.12, 0.42, 0.7, [-1.6 + k * 0.8, 0.36, 6.95]); // diffuser fins
B(CHR2, 4.9, 0.5, 0.6, [0, 0.38, 6.55]);
[-1, 1].forEach((sd) => put(GA, box(1.2, 0.18, 0.1), JET, [sd * 1.3, 0.42, 6.88]));
[-1, 1].forEach((sd) => fx('body', [sd * 3.4, 2.2, 6.0], 'flame', { color: 0x3fa8ff, color2: 0xc8f0ff, rate: 10, spread: 15, accel: [0, 0.3, 4.5], speed: [0.6, 1.2] }));
// ==== MODEL END
