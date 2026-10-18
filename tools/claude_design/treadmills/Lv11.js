// META {"name":"Treadmill Lv11 Racer","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#ff2a3a","bg":"#200a0c","cam":[13,9,15],"look":[0,3.5,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV11 RACER: a red-and-white race car. Big slick tyres with chrome rims sit under swooping red FENDERS
// on both sides, white racing stripes run the full length and over the roof, flame licks on the side pods, a
// chequered band and number roundels on the console, and a huge two-element REAR WING up on swan-neck posts over
// the step-on (high above the runner) with glowing end plates. Twin exhausts spit flames out the back.
const RED = S(0xe0202e), RED2 = S(0x9c1220), WHT = S(0xf4f4f4), BLK = S(0x1b1b1f), BLK2 = S(0x2c2c32),
  CHR = S(0xd6dbe2), CHR2 = S(0x8f97a3), RUB = S(0x161618), ORG = S(0xff8a1f), YEL = S(0xffd23a);
const GA = joint('GlowA', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 }); // racing red
const GB = joint('GlowB', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 }); // exhaust orange
const GC = joint('GlowC', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 }); // headlight white
const LR = G(0xff2a3a), LO = G(0xff9a2a), LW = G(0xfff3d6);
const B = (mat, sx, sy, sz, p, rot, par) => put(par || root, box(sx, sy, sz), mat, p, rot);
const cylX = (r, len, seg) => { const g = new T.CylinderGeometry(r, r, len, seg || 10); g.rotateZ(Math.PI / 2); return g; };
const tubeZ = (r1, r2, len, seg) => { const g = new T.CylinderGeometry(r2, r1, len, seg || 10); g.rotateX(Math.PI / 2); return g; };
const cyl = (rt, rb, h, seg) => new T.CylinderGeometry(rt, rb, h, seg || 10);
const TILT = -0.349, /* (top leans away, -Z) */ SN = [0, -Math.sin(TILT), Math.cos(TILT)];
const flameGeo = (len, h) => {
  const s = new T.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0, h * 0.7, len * 0.25, h, len * 0.45, h * 0.85);
  s.bezierCurveTo(len * 0.38, h * 0.6, len * 0.6, h * 0.75, len * 0.75, h * 0.62);
  s.bezierCurveTo(len * 0.62, h * 0.45, len * 0.85, h * 0.4, len, h * 0.35);
  s.bezierCurveTo(len * 0.7, h * 0.15, len * 0.4, -h * 0.05, 0, 0);
  const g = new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false, curveSegments: 4 });
  g.rotateY(-Math.PI / 2);
  return g;
};
const roundel = (p, sd) => { // a white number disc with a black "1" on a side face (normal = sd in x)
  put(root, cylX(0.62, 0.06, 14), WHT, p);
  put(root, cylX(0.68, 0.04, 14), BLK, [p[0] - sd * 0.02, p[1], p[2]]);
  B(BLK, 0.08, 0.8, 0.16, [p[0] + sd * 0.04, p[1], p[2]]);
  B(BLK, 0.08, 0.14, 0.3, [p[0] + sd * 0.04, p[1] + 0.3, p[2] - 0.12], [0.6, 0, 0]);
  B(BLK, 0.08, 0.12, 0.42, [p[0] + sd * 0.04, p[1] - 0.38, p[2]]);
};

// ---------- BASE ----------
B(BLK, 7.6, 0.24, 13.4, [0, 0.14, 0]);
B(BLK2, 4.9, 0.56, 11.8, [0, 0.42, 0.1]);
[-5.75, 5.95].forEach((z) => put(root, cylX(0.3, 4.8), CHR2, [0, 0.46, z]));
B(CHR2, 4.9, 0.1, 11.6, [0, 0.72, 0.1]);

// ---------- SIDE PODS, WHEELS, FENDERS ----------
[-1, 1].forEach((sd) => {
  const x = sd * 3.45, ox = x + sd * 0.9;
  B(RED, 1.8, 1.5, 12.0, [x, 0.95, 0.2]);
  B(RED2, 1.86, 0.16, 12.1, [x + sd * 0.03, 0.26, 0.2]);
  B(WHT, 0.5, 0.06, 12.0, [x - sd * 0.22, 1.73, 0.2]); // twin white stripes on the pod top
  B(WHT, 0.2, 0.06, 12.0, [x + sd * 0.3, 1.73, 0.2]);
  // flame licks on the pod side between the wheels
  const f1 = flameGeo(3.6, 1.0); f1.translate(ox + sd * 0.03 + (sd < 0 ? 0 : 0.05), 0.42, -2.4); put(root, f1, ORG);
  const f2 = flameGeo(2.4, 0.62); f2.translate(ox + sd * 0.07 + (sd < 0 ? 0 : 0.05), 0.52, -2.25); put(root, f2, YEL);
  // two big slick tyres + chrome rims + red glow hubs, under swooping fenders
  [-4.4, 4.0].forEach((z) => {
    const wx = ox + sd * 0.42;
    put(root, cylX(1.05, 0.7, 14), RUB, [wx, 1.1, z]);
    put(root, cylX(0.66, 0.74, 10), CHR, [wx, 1.1, z]);
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; B(CHR2, 0.06, 0.95, 0.16, [wx + sd * 0.38, 1.1, z], [a, 0, 0]); }
    put(GA, cylX(0.2, 0.1, 8), LR, [wx + sd * 0.4, 1.1, z]);
    const fg = new T.TorusGeometry(1.3, 0.3, 6, 12, Math.PI);
    fg.rotateY(Math.PI / 2); fg.scale(2.6, 1, 1);
    put(root, fg, RED, [wx - sd * 0.1, 1.1, z]);
    const fs = new T.TorusGeometry(1.3, 0.08, 4, 12, Math.PI);
    fs.rotateY(Math.PI / 2); fs.scale(0.6, 1, 1);
    put(root, fs, WHT, [wx + sd * 0.72, 1.17, z]);
  });
  // side skirt between the wheels
  B(BLK, 0.2, 0.3, 5.6, [ox + sd * 0.12, 0.35, -0.2]);
  // handlebars
  put(root, tubeZ(0.14, 0.14, 3.0, 8), CHR, [sd * 3.0, 4.6, -3.4]);
  put(root, tubeZ(0.22, 0.22, 1.0, 8), BLK, [sd * 3.0, 4.6, -2.3]);
  put(root, new T.SphereGeometry(0.24, 8, 6), RED, [sd * 3.0, 4.6, -1.75]);
  limb(root, [sd * 3.0, 4.55, -3.0], [sd * 3.15, 2.0, -2.6], 0.1, 0.12, CHR2, 6);
  // swan-neck wing posts up from the back of the pods
  chain(root, curvePts([[x, 1.8, 4.9], [x - sd * 0.1, 4.8, 5.7], [x - sd * 0.15, 7.6, 5.4], [x - sd * 0.15, 8.75, 5.2]], 6), 0.3, 0.24, BLK, 6);
});

// ---------- THE REAR WING (above y 8.4, over the step-on) ----------
put(root, box(9.4, 0.3, 1.9), RED, [0, 9.05, 5.25], [-0.12, 0, 0]); // main plane
put(root, box(9.4, 0.08, 1.9), WHT, [0, 9.22, 5.25], [-0.12, 0, 0]);
put(root, box(9.4, 0.22, 0.9), RED2, [0, 9.75, 6.15], [-0.5, 0, 0]); // upper flap
[-1, 1].forEach((sd) => {
  B(BLK, 0.18, 2.0, 2.8, [sd * 4.8, 9.35, 5.55]); // end plates
  put(GA, box(0.06, 1.6, 0.12), LR, [sd * 4.9, 9.35, 6.85]);
  roundel([sd * 4.92, 9.4, 5.3], sd);
});
put(GA, box(9.0, 0.1, 0.1), LR, [0, 8.9, 6.2]); // glowing trailing edge
for (let k = 0; k < 20; k++) for (let j = 0; j < 2; j++) B((k + j) % 2 ? BLK : WHT, 0.42, 0.06, 0.42, [-3.99 + k * 0.42, 9.3 - j * 0.05, 4.62 + j * 0.42], [-0.12, 0, 0]); // chequered band

// ---------- CONSOLE ----------
B(RED, 7.6, 2.0, 2.2, [0, 1.15, -6.7]);
B(WHT, 1.0, 0.06, 2.3, [-0.65, 2.18, -6.7]); B(WHT, 1.0, 0.06, 2.3, [0.65, 2.18, -6.7]); // stripes over the nose
B(BLK, 8.6, 0.16, 1.4, [0, 0.32, -7.9]); // front splitter
B(BLK2, 3.6, 0.9, 0.2, [0, 1.1, -7.85]); // intake
for (let k = 0; k < 5; k++) B(BLK, 3.4, 0.08, 0.24, [0, 0.78 + k * 0.16, -7.92]);
[-1, 1].forEach((sd) => {
  put(root, box(1.4, 0.5, 0.2), BLK, [sd * 2.8, 1.65, -7.85]);
  put(GC, box(1.2, 0.3, 0.1), LW, [sd * 2.8, 1.65, -7.98]);
});
[-1, 1].forEach((sd) => { // towers + side mirror + roundel
  B(RED, 1.3, 6.4, 1.8, [sd * 3.4, 3.4, -5.6]);
  B(WHT, 0.06, 6.0, 0.3, [sd * 4.07, 3.6, -5.15]);
  B(WHT, 0.06, 6.0, 0.14, [sd * 4.07, 3.6, -4.85]);
  roundel([sd * 4.1, 3.0, -5.85], sd);
  limb(root, [sd * 4.0, 5.6, -5.0], [sd * 4.6, 5.9, -5.0], 0.07, 0.07, BLK, 5);
  put(root, box(0.2, 0.5, 0.8), RED2, [sd * 4.75, 5.95, -5.0], [0, sd * 0.3, 0]);
  B(RED2, 1.4, 0.3, 1.9, [sd * 3.4, 6.55, -5.6]);
});
B(BLK2, 2.8, 3.4, 1.2, [0, 3.6, -6.05]);
B(WHT, 0.5, 3.0, 0.06, [-0.45, 3.6, -6.67]); B(WHT, 0.5, 3.0, 0.06, [0.45, 3.6, -6.67]);
put(root, box(5.8, 4.0, 0.5), BLK, [0, 5.27 - SN[1] * 0.05, -4.96 - SN[2] * 0.05], [TILT, 0, 0]);
put(root, box(6.4, 4.6, 0.4), RED, [0, 5.27 - SN[1] * 0.45, -4.96 - SN[2] * 0.45], [TILT, 0, 0]);
// roof: chequered band + white stripes + a little roof scoop
B(RED, 7.4, 0.9, 2.0, [0, 7.55, -5.65]);
B(RED2, 7.6, 0.2, 2.2, [0, 8.05, -5.65]);
for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) B((i + j) % 2 ? BLK : WHT, 0.46, 0.4, 0.06, [-3.45 + i * 0.46, 7.35 + j * 0.4, -4.63]);
B(WHT, 1.0, 0.06, 2.2, [-0.65, 8.17, -5.65]); B(WHT, 1.0, 0.06, 2.2, [0.65, 8.17, -5.65]);
put(root, box(1.8, 0.7, 1.4), RED, [0, 8.5, -5.9], [0.15, 0, 0]);
put(root, box(1.4, 0.45, 0.1), BLK, [0, 8.5, -5.2], [0.15, 0, 0]);
// ---------- REAR ----------
B(RED2, 4.9, 0.5, 0.6, [0, 0.38, 6.55]);
B(BLK, 4.9, 0.2, 1.0, [0, 0.16, 6.7]); // diffuser
[-1, 1].forEach((sd) => {
  put(root, tubeZ(0.28, 0.32, 0.8, 10), CHR, [sd * 1.2, 0.5, 6.85]);
  put(GB, tubeZ(0.2, 0.2, 0.08, 8), LO, [sd * 1.2, 0.5, 7.26]);
  put(GA, box(0.9, 0.24, 0.1), LR, [sd * 3.45, 1.35, 6.25]);
  fx('body', [sd * 1.2, 0.5, 7.4], 'flame', { color: 0xff5a1a, color2: 0xffd34a, rate: 12, spread: 12, accel: [0, 0.6, 4.5], speed: [0.6, 1.2], size: [0.4, 0.1] });
});
// ==== MODEL END
