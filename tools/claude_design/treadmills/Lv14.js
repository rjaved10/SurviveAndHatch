// META {"name":"Treadmill Lv14 Royal","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#ffc93a","bg":"#1a0a2a","cam":[15,10,17],"look":[0,4.5,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV14 ROYAL: a king's treadmill in polished gold and royal purple velvet. Velvet side pods on gold
// plinths studded with jewels in gold bezels, a gold BALUSTRADE (handrail, turned balusters, orb finials, velvet
// swags) along both sides, fluted gold columns for console towers, a jewelled entablature roof carrying a big
// JEWELLED CROWN with a glowing star in front of a golden sunburst, and two tall gold banner poles on the back
// corners flying purple swallow-tail banners with gold crowns.
const GOLD = S(0xf2b51c), GOLD2 = S(0xcf8c0e), GOLD3 = S(0x9a6106), PUR = S(0x5b1d9e), PUR2 = S(0x3d1072),
  VEL = S(0x7b2cc8), VEL2 = S(0x5a1a99), IVORY = S(0xf6ecd2);
const GA = joint('GlowA', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 }); // ruby
const GB = joint('GlowB', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 }); // sapphire
const GC = joint('GlowC', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 }); // emerald
const GD = joint('GlowD', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 }); // star gold-white
const RUBY = G(0xff2a5c), SAPH = G(0x3f8cff), EMER = G(0x2bffa8), STAR = G(0xfff0a0);
const JP = new Map([[RUBY, GA], [SAPH, GB], [EMER, GC], [STAR, GD]]);
const gp = (geo, mat, p, rot) => put(JP.get(mat), geo, mat, p, rot); // put a glow piece in its colour's joint
const B = (mat, sx, sy, sz, p, rot) => put(root, box(sx, sy, sz), mat, p, rot);
const cylX = (r, len, seg) => { const g = new T.CylinderGeometry(r, r, len, seg || 10); g.rotateZ(Math.PI / 2); return g; };
const tubeZ = (r1, r2, len, seg) => { const g = new T.CylinderGeometry(r2, r1, len, seg || 10); g.rotateX(Math.PI / 2); return g; };
const oct = (rt, rb, h) => new T.CylinderGeometry(rt, rb, h, 8);
const TILT = -0.349, /* (top leans away, -Z) */ SN = [0, -Math.sin(TILT), Math.cos(TILT)];
const gem = (p, r, mat, n) => { // a cut gem in a gold bezel facing along n ([+-1,0,0] or [0,0,+-1])
  const rot = n[0] ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0];
  put(root, new T.CylinderGeometry(r * 1.4, r * 1.4, 0.12, 8), GOLD2, p, rot);
  const g = new T.OctahedronGeometry(r, 0); g.scale(n[0] ? 0.6 : 1, 1, n[2] ? 0.6 : 1);
  gp(g, mat, [p[0] + n[0] * 0.08, p[1], p[2] + n[2] * 0.08]);
};
const swag = (pts, r, mat) => { for (let i = 0; i < pts.length - 1; i++) limb(root, pts[i], pts[i + 1], r, r, mat, 5); };
const crown = (c, r, h, pts, gems, sx) => { // a jewelled crown standing on c, glowing star on top
  const cyl = (rt, rb, hh, seg) => { const g = new T.CylinderGeometry(rt, rb, hh, seg); g.scale(sx, 1, 1); return g; };
  put(root, cyl(r * 0.82, r * 0.82, h * 0.6, 12), VEL, [c[0], c[1] + h * 0.3, c[2]]);
  put(root, cyl(r, r * 0.92, h * 0.32, 12), GOLD, [c[0], c[1] + h * 0.16, c[2]]);
  put(root, blob(r * 0.62 * sx, r * 0.6, r * 0.62, 1), VEL2, [c[0], c[1] + h * 0.58, c[2]]);
  for (let i = 0; i < pts; i++) {
    const a = i / pts * Math.PI * 2;
    const x = c[0] + Math.sin(a) * r * 0.92 * sx, z = c[2] - Math.cos(a) * r * 0.92;
    spike(root, [x, c[1] + h * 0.25, z], [Math.sin(a) * 0.2, 1, -Math.cos(a) * 0.2], h * 0.75, r * 0.24, GOLD, 4);
    gp(ball(r * 0.13, 0), gems[i % gems.length], [x + Math.sin(a) * h * 0.13, c[1] + h * 0.98, z - Math.cos(a) * h * 0.13]);
    gp(blob(r * 0.12, r * 0.16, r * 0.12, 0), gems[(i + 1) % gems.length], [c[0] + Math.sin(a + Math.PI / pts) * r * sx * 1.01, c[1] + h * 0.16, c[2] - Math.cos(a + Math.PI / pts) * r * 1.01]);
  }
  limb(root, [c[0], c[1] + h * 0.75, c[2]], [c[0], c[1] + h * 0.98, c[2]], r * 0.07, r * 0.07, GOLD, 5);
  const st = c[1] + h * 0.98 + r * 0.28;
  gp(ball(r * 0.14, 1), STAR, [c[0], st, c[2]]);
  [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach((d) => spike(GD, [c[0], st, c[2]], d, r * 0.42, r * 0.09, STAR, 4));
};

// ---------- BASE ----------
B(GOLD3, 7.8, 0.24, 13.6, [0, 0.14, 0]);
B(PUR2, 4.9, 0.56, 11.8, [0, 0.42, 0.1]);
[-5.75, 5.95].forEach((z) => put(root, cylX(0.3, 4.8), GOLD2, [0, 0.46, z]));
B(GOLD2, 4.9, 0.1, 11.6, [0, 0.72, 0.1]);

// ---------- VELVET PODS + GOLD BALUSTRADE ----------
[-1, 1].forEach((sd) => {
  const x = sd * 3.45, ox = x + sd * 0.9;
  B(GOLD2, 1.9, 0.3, 12.4, [x + sd * 0.05, 0.3, 0.2]); // plinth
  B(VEL, 1.8, 1.1, 12.0, [x, 0.98, 0.2]); // velvet
  B(GOLD, 1.9, 0.22, 12.3, [x + sd * 0.05, 1.62, 0.2]); // cornice
  B(GOLD2, 1.5, 0.1, 12.0, [x + sd * 0.05, 1.77, 0.2]);
  B(GOLD, 0.06, 0.1, 11.8, [ox + sd * 0.02, 1.3, 0.2]); // gold piping
  B(GOLD, 0.06, 0.1, 11.8, [ox + sd * 0.02, 0.62, 0.2]);
  const GM = [RUBY, SAPH, EMER, SAPH, RUBY, SAPH, EMER];
  for (let k = 0; k < 7; k++) gem([ox + sd * 0.04, 0.96, -5.1 + k * 1.7], 0.2, GM[k], [sd, 0, 0]);
  // balustrade: posts with orb finials, turned balusters, gold handrail, velvet swags
  const RX = x + sd * 0.15, Z0 = -1.0, Z1 = 5.0;
  [Z0, 2.0, Z1].forEach((z) => {
    B(GOLD2, 0.5, 1.4, 0.5, [RX, 2.5, z]);
    B(GOLD, 0.6, 0.12, 0.6, [RX, 3.25, z]);
    put(root, ball(0.24, 1), GOLD, [RX, 3.5, z]);
  });
  for (let k = 0; k < 8; k++) {
    const z = Z0 + 0.4 + k * 0.75;
    if (Math.abs(z - 2.0) < 0.3) continue;
    limb(root, [RX, 1.82, z], [RX, 3.0, z], 0.08, 0.08, GOLD2, 6);
    put(root, blob(0.13, 0.2, 0.13, 0), GOLD, [RX, 2.2, z]);
  }
  B(GOLD, 0.3, 0.2, Z1 - Z0, [RX, 3.05, (Z0 + Z1) / 2]);
  [[Z0, 2.0], [2.0, Z1]].forEach(([a, b]) => {
    const m = (a + b) / 2;
    swag(curvePts([[RX + sd * 0.12, 2.9, a + 0.3], [RX + sd * 0.16, 2.35, m], [RX + sd * 0.12, 2.9, b - 0.3]], 6), 0.1, VEL2);
    spike(root, [RX + sd * 0.16, 2.3, m], [0, -1, 0], 0.3, 0.09, GOLD, 4);
  });
  // ---------- BANNER POLE on the back corner ----------
  const PX = sd * 3.7, PZ = 5.75;
  B(GOLD2, 1.0, 0.5, 1.0, [PX, 2.0, PZ]);
  limb(root, [PX, 2.2, PZ], [PX, 10.6, PZ], 0.14, 0.12, GOLD, 8);
  put(root, ball(0.3, 1), GOLD, [PX, 10.85, PZ]);
  spike(root, [PX, 11.05, PZ], [0, 1, 0], 0.7, 0.16, GOLD, 4);
  gp(new T.OctahedronGeometry(0.16, 0), sd < 0 ? RUBY : SAPH, [PX, 10.85, PZ + 0.28]);
  put(root, cylX(0.07, 1.9, 6), GOLD2, [PX + sd * 0.9, 10.0, PZ]); // crossbar
  put(root, ball(0.12, 0), GOLD, [PX + sd * 1.85, 10.0, PZ]);
  B(VEL, 1.6, 3.0, 0.1, [PX + sd * 0.95, 8.45, PZ]); // the banner
  [-1, 1].forEach((h) => put(root, box(0.8, 0.9, 0.1), VEL, [PX + sd * 0.95 + h * 0.4, 6.75, PZ], [0, 0, h * 0.35])); // swallow tail
  B(GOLD, 0.08, 3.1, 0.12, [PX + sd * 0.17, 8.45, PZ]);
  B(GOLD, 0.08, 3.1, 0.12, [PX + sd * 1.73, 8.45, PZ]);
  // crown emblem on both faces of the banner
  [-1, 1].forEach((fz) => {
    B(GOLD, 0.8, 0.22, 0.06, [PX + sd * 0.95, 8.4, PZ + fz * 0.08]);
    [-0.3, 0, 0.3].forEach((dx, k) => spike(root, [PX + sd * 0.95 + dx, 8.5, PZ + fz * 0.08], [0, 1, 0], k === 1 ? 0.5 : 0.36, 0.09, GOLD, 4));
    gp(ball(0.09, 0), RUBY, [PX + sd * 0.95, 8.4, PZ + fz * 0.13]);
  });
  // handlebars: gold with velvet grips + an orb end
  put(root, tubeZ(0.14, 0.14, 3.0, 8), GOLD, [sd * 3.0, 4.6, -3.4]);
  put(root, tubeZ(0.22, 0.22, 1.0, 8), VEL, [sd * 3.0, 4.6, -2.3]);
  put(root, ball(0.26, 1), GOLD, [sd * 3.0, 4.6, -1.7]);
  limb(root, [sd * 3.0, 4.55, -3.0], [sd * 3.15, 1.85, -2.6], 0.1, 0.12, GOLD2, 6);
});

// ---------- CONSOLE ----------
B(GOLD2, 7.8, 0.3, 2.4, [0, 0.3, -6.7]);
B(PUR, 7.4, 1.6, 2.0, [0, 1.25, -6.7]);
B(GOLD, 7.7, 0.26, 2.3, [0, 2.15, -6.7]);
B(VEL, 3.6, 1.1, 0.1, [0, 1.25, -7.72]);
B(GOLD, 3.8, 0.1, 0.12, [0, 1.84, -7.74]); B(GOLD, 3.8, 0.1, 0.12, [0, 0.66, -7.74]);
gem([0, 1.25, -7.78], 0.34, RUBY, [0, 0, -1]);
[-1, 1].forEach((sd) => { gem([sd * 1.2, 1.25, -7.78], 0.2, EMER, [0, 0, -1]); gem([sd * 2.9, 1.25, -7.72], 0.24, SAPH, [0, 0, -1]); });
[-1, 1].forEach((sd) => { // fluted gold columns as towers
  const cx = sd * 3.45, cz = -5.6;
  B(GOLD2, 1.6, 0.4, 2.0, [cx, 2.5, cz]);
  put(root, oct(0.68, 0.72, 3.8), GOLD, [cx, 4.6, cz]);
  for (let k = 0; k < 8; k++) {
    const a = k / 8 * Math.PI * 2 + Math.PI / 8;
    put(root, box(0.1, 3.4, 0.1), GOLD3, [cx + Math.cos(a) * 0.69, 4.6, cz + Math.sin(a) * 0.69], [0, -a, 0]);
  }
  put(root, oct(0.78, 0.78, 0.2), PUR2, [cx, 2.8, cz]);
  put(root, oct(0.78, 0.78, 0.2), PUR2, [cx, 6.35, cz]);
  put(root, oct(0.9, 0.7, 0.4), GOLD2, [cx, 6.65, cz]);
  B(GOLD, 1.8, 0.4, 2.0, [cx, 7.0, cz]);
  gem([cx + sd * 0.91, 7.0, cz], 0.18, EMER, [sd, 0, 0]);
});
// (keep the column clear of the screen edge: its inner side sits at |x| 2.7)
B(PUR2, 2.8, 3.4, 1.2, [0, 3.6, -6.05]);
// a royal crest on the back of the console: velvet shield, gold rim, crown + gems
B(GOLD, 1.9, 2.2, 0.1, [0, 4.0, -6.68]);
B(VEL, 1.6, 1.9, 0.12, [0, 4.0, -6.72]);
put(root, new T.ConeGeometry(0.8, 0.8, 4), VEL, [0, 2.65, -6.72], [Math.PI, Math.PI / 4, 0]);
gem([0, 4.1, -6.8], 0.3, SAPH, [0, 0, -1]);
[-1, 1].forEach((sd) => gem([sd * 0.5, 3.4, -6.8], 0.14, RUBY, [0, 0, -1]));
put(root, box(5.8, 4.0, 0.5), PUR2, [0, 5.27 - SN[1] * 0.05, -4.96 - SN[2] * 0.05], [TILT, 0, 0]);
put(root, box(6.4, 4.6, 0.4), GOLD, [0, 5.27 - SN[1] * 0.45, -4.96 - SN[2] * 0.45], [TILT, 0, 0]);
// entablature roof: gold architrave, velvet frieze set with gems, gold cornice
B(GOLD2, 7.6, 0.3, 2.0, [0, 7.35, -5.65]);
B(PUR, 7.4, 0.6, 1.8, [0, 7.8, -5.65]);
B(GOLD, 8.0, 0.28, 2.3, [0, 8.24, -5.65]);
const FG = [RUBY, EMER, SAPH, RUBY, SAPH, EMER, RUBY];
FG.forEach((m, k) => gp(ball(0.15, 0), m, [-3.0 + k * 1.0, 7.8, -4.72]));
for (let k = 0; k < 6; k++) swag(curvePts([[-3.0 + k + 0.12, 7.86, -4.68], [-2.5 + k, 7.55, -4.64], [-2.0 + k - 0.12, 7.86, -4.68]], 4), 0.06, GOLD);
// THE CROWN + a golden sunburst behind it
B(GOLD2, 3.6, 0.24, 2.1, [0, 8.5, -5.75]);
crown([0, 8.62, -5.75], 1.3, 1.9, 9, [RUBY, SAPH, EMER], 1.25);
for (let i = 1; i <= 7; i++) {
  const t = i / 8 * Math.PI, c = Math.cos(t), sn = Math.sin(t);
  const len = i % 2 ? 3.6 : 2.8;
  put(root, box(i % 2 ? 0.42 : 0.28, len, 0.16), i % 2 ? GOLD : GOLD2, [c * len / 2 * 1.2, 8.6 + sn * len / 2, -6.75], [0, 0, t - Math.PI / 2]);
  gp(ball(i % 2 ? 0.2 : 0.14, 0), i % 2 ? STAR : RUBY, [c * len * 1.2, 8.6 + sn * len, -6.75]);
}
// gold urns with flames on the roof corners
[-1, 1].forEach((sd) => {
  put(root, oct(0.3, 0.42, 0.2), GOLD2, [sd * 3.55, 8.5, -5.65]);
  put(root, blob(0.38, 0.32, 0.38, 1), GOLD, [sd * 3.55, 8.82, -5.65]);
  gp(blob(0.22, 0.38, 0.22, 0), STAR, [sd * 3.55, 9.3, -5.65]);
});
// ---------- REAR ----------
B(GOLD, 4.9, 0.5, 0.6, [0, 0.38, 6.55]);
[-1.5, 0, 1.5].forEach((x, k) => gem([x, 0.4, 6.86], 0.16, [SAPH, RUBY, SAPH][k], [0, 0, 1]));
fx('body', [0, 11.0, -5.75], 'glitter', { color: 0xffe07a, color2: 0xff9ae0, rate: 10, light: 6 });
[-1, 1].forEach((sd) => fx('body', [sd * 3.7, 11.2, 5.75], 'stars', { color: 0xfff3b0, color2: 0xd9a0ff, rate: 5 }));
// ==== MODEL END
