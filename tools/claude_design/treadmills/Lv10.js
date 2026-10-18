// META {"name":"Treadmill Lv10 Blaze","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#ff7a1a","bg":"#1c120c","cam":[13,9,15],"look":[0,3.5,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV10 BLAZE: a black-and-orange hot rod. Flame decals lick down the black side pods, chrome exhaust
// headers run along them into three tall chrome STACKS on each back corner (glowing tips, real flames), the roof
// carries a big supercharger BLOWER with a chrome scoop and a glowing intake, glowing orange vents everywhere.
const BLK = S(0x1e1c1f), BLK2 = S(0x2e2a2e), ORG = S(0xff7a1a), ORG2 = S(0xd2550c), YEL = S(0xffc928),
  CHR = S(0xd9dde3), CHR2 = S(0x9aa1ab), RUB = S(0x141315);
const GA = joint('GlowA', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 }); // orange heat
const GB = joint('GlowB', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 }); // yellow-hot
const GC = joint('GlowC', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 }); // red tail lights
const HOT = G(0xff7a1a), HOT2 = G(0xffd84a), TAIL = G(0xff2a2a);
const B = (mat, sx, sy, sz, p, rot, par) => put(par || root, box(sx, sy, sz), mat, p, rot);
const cylX = (r, len, seg) => { const g = new T.CylinderGeometry(r, r, len, seg || 10); g.rotateZ(Math.PI / 2); return g; };
const tubeZ = (r1, r2, len, seg) => { const g = new T.CylinderGeometry(r2, r1, len, seg || 10); g.rotateX(Math.PI / 2); return g; };
const cyl = (rt, rb, h, seg) => new T.CylinderGeometry(rt, rb, h, seg || 10);
const TILT = -0.349, /* (top leans away, -Z) */ SN = [0, -Math.sin(TILT), Math.cos(TILT)];
// a flame decal (flat, in the YZ plane, licking back toward +Z) on the side x = px facing out sd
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

// ---------- BASE ----------
B(BLK, 7.6, 0.24, 13.4, [0, 0.14, 0]);
B(BLK2, 4.9, 0.56, 11.8, [0, 0.42, 0.1]);
[-5.75, 5.95].forEach((z) => put(root, cylX(0.3, 4.8), CHR2, [0, 0.46, z]));
B(CHR2, 4.9, 0.1, 11.6, [0, 0.72, 0.1]);

// ---------- PODS ----------
[-1, 1].forEach((sd) => {
  const x = sd * 3.45, ox = x + sd * 0.92; // ox = the pod's outer face
  B(BLK, 1.8, 1.5, 12.0, [x, 0.95, 0.2]);
  B(ORG, 1.9, 0.24, 12.2, [x + sd * 0.05, 1.78, 0.2]); // orange top
  B(ORG2, 1.92, 0.1, 12.24, [x + sd * 0.06, 1.62, 0.2]);
  B(BLK2, 1.4, 0.08, 11.4, [x, 1.93, 0.2]);
  // flame decals (orange flame with a yellow core) licking back along the pod
  [-4.6, -0.9, 2.8].forEach((z0, k) => {
    const f1 = flameGeo(3.4, 1.0); f1.translate(ox + sd * 0.03 + (sd < 0 ? 0 : 0.05), 0.45, z0);
    put(root, f1, ORG);
    const f2 = flameGeo(2.2, 0.62); f2.translate(ox + sd * 0.07 + (sd < 0 ? 0 : 0.05), 0.55, z0 + 0.15);
    put(root, f2, YEL);
  });
  // glowing vents on the pod top, near the front
  for (let k = 0; k < 4; k++) { B(BLK, 1.2, 0.1, 0.3, [x, 1.93, -3.2 + k * 0.55]); put(GA, box(1.0, 0.06, 0.14), HOT, [x, 1.96, -3.2 + k * 0.55]); }
  // chrome exhaust header along the outside of the pod, into the stacks
  const hp = [[ox + sd * 0.2, 1.3, -4.8], [ox + sd * 0.25, 1.3, -1.0], [ox + sd * 0.25, 1.3, 3.2], [ox + sd * 0.2, 1.6, 4.6], [x + sd * 0.2, 2.0, 5.1]];
  chain(root, curvePts(hp, 10), 0.17, 0.2, CHR, 8);
  put(root, cylX(0.26, 0.4, 8), CHR2, [ox + sd * 0.1, 1.3, -4.8]);
  // three chrome stacks on the back corner, angled out, glowing tips
  B(BLK, 1.9, 0.5, 1.6, [x, 2.15, 5.2]);
  [[-0.5, 0.0, 4.7], [0.0, 0.0, 5.7], [0.5, 0.0, 5.0]].forEach(([dx, dz, h], k) => {
    const bx = x + dx * 0.9, bz = 5.2 + (k - 1) * 0.5;
    const top = [bx + sd * 0.25, 2.2 + h - 1.2, bz + 0.35];
    limb(root, [bx, 2.3, bz], top, 0.27, 0.27, CHR, 8);
    put(root, cyl(0.31, 0.31, 0.16, 8), CHR2, [bx + sd * 0.1, 3.6, bz + 0.14]);
    put(root, cyl(0.36, 0.3, 0.34, 8), CHR2, [top[0], top[1] + 0.05, top[2]]);
    put(GA, cyl(0.26, 0.26, 0.1, 8), HOT, [top[0], top[1] + 0.24, top[2]]);
  });
  // handlebars
  put(root, tubeZ(0.14, 0.14, 3.0, 8), CHR, [sd * 3.0, 4.6, -3.4]);
  put(root, tubeZ(0.22, 0.22, 1.0, 8), RUB, [sd * 3.0, 4.6, -2.3]);
  put(root, new T.SphereGeometry(0.24, 8, 6), ORG, [sd * 3.0, 4.6, -1.75]);
  limb(root, [sd * 3.0, 4.55, -3.0], [sd * 3.15, 2.0, -2.6], 0.1, 0.12, CHR2, 6);
});

// ---------- CONSOLE ----------
B(BLK, 7.6, 2.0, 2.2, [0, 1.15, -6.7]);
B(ORG, 7.7, 0.26, 2.3, [0, 2.2, -6.7]);
// front grille with hazard chevrons + headlights
B(BLK2, 4.4, 1.2, 0.2, [0, 1.15, -7.85]);
for (let k = 0; k < 7; k++) B(CHR, 0.1, 1.0, 0.14, [-1.8 + k * 0.6, 1.15, -7.95]);
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 3; k++) B(k % 2 ? BLK : YEL, 0.4, 1.4, 0.1, [sd * (2.75 + k * 0.42), 1.15, -7.86], [0, 0, sd * 0.5]);
  put(root, tubeZ(0.36, 0.36, 0.2, 10), CHR, [sd * 3.0, 2.0, -7.9]);
  put(GB, tubeZ(0.28, 0.28, 0.1, 10), HOT2, [sd * 3.0, 2.0, -8.02]);
});
[-1, 1].forEach((sd) => { // towers: black with an orange flank + glowing slots
  B(BLK, 1.3, 6.4, 1.8, [sd * 3.4, 3.4, -5.6]);
  B(ORG, 0.1, 6.0, 1.4, [sd * 4.08, 3.5, -5.6]);
  for (let k = 0; k < 4; k++) put(GA, box(0.08, 0.16, 0.9), HOT, [sd * 4.14, 2.0 + k * 0.5, -5.6]);
  put(root, flameGeo(1.8, 1.2).translate(sd * 4.16 + (sd < 0 ? 0 : 0.05), 4.3, -6.3).rotateX(0), YEL);
  B(ORG2, 1.4, 0.3, 1.9, [sd * 3.4, 6.55, -5.6]);
});
B(BLK2, 2.8, 3.4, 1.2, [0, 3.6, -6.05]);
// screen housing
put(root, box(5.8, 4.0, 0.5), BLK2, [0, 5.27 - SN[1] * 0.05, -4.96 - SN[2] * 0.05], [TILT, 0, 0]);
put(root, box(6.4, 4.6, 0.4), ORG, [0, 5.27 - SN[1] * 0.45, -4.96 - SN[2] * 0.45], [TILT, 0, 0]);
// roof + SUPERCHARGER BLOWER
B(BLK, 7.4, 0.9, 2.0, [0, 7.55, -5.65]);
B(ORG, 7.6, 0.22, 2.2, [0, 8.05, -5.65]);
B(CHR2, 3.0, 0.3, 1.8, [0, 8.3, -5.7]); // blower base plate
B(CHR, 2.4, 1.1, 1.5, [0, 9.0, -5.7]); // blower case
for (let k = 0; k < 6; k++) B(CHR2, 0.1, 1.0, 1.56, [-1.0 + k * 0.4, 9.0, -5.7]); // ribs
put(root, cylX(0.35, 2.6, 10), CHR2, [0, 9.0, -6.5]); // pulley drive
put(root, cylX(0.5, 0.3, 10), BLK, [1.45, 9.0, -6.5]);
B(BLK, 2.6, 0.3, 1.7, [0, 9.7, -5.7]); // scoop base
put(root, box(2.4, 1.0, 1.6), CHR, [0, 10.25, -5.75], [0.12, 0, 0]); // scoop body
put(root, box(2.0, 0.7, 0.1), BLK, [0, 10.3, -4.93], [0.12, 0, 0]); // scoop mouth (faces the runner)
for (let k = 0; k < 4; k++) put(GB, box(0.36, 0.56, 0.06), HOT2, [-0.72 + k * 0.48, 10.3, -4.86], [0.12, 0, 0]);
put(root, box(2.6, 0.14, 1.8), ORG, [0, 10.8, -5.8], [0.12, 0, 0]);
// two little turbo fans on the roof corners
[-1, 1].forEach((sd) => {
  put(root, cyl(0.6, 0.6, 0.3, 12), BLK2, [sd * 2.9, 8.35, -5.6]);
  for (let k = 0; k < 5; k++) put(root, box(1.0, 0.06, 0.2), ORG, [sd * 2.9, 8.52, -5.6], [0, k * Math.PI / 5, 0]);
  put(GA, cyl(0.16, 0.16, 0.1, 8), HOT, [sd * 2.9, 8.56, -5.6]);
});

// ---------- REAR ----------
B(BLK, 4.9, 0.5, 0.6, [0, 0.38, 6.55]);
for (let k = 0; k < 6; k++) B(k % 2 ? BLK : YEL, 0.36, 0.44, 0.06, [-1.9 + k * 0.76, 0.38, 6.87], [0, 0, 0.5]);
[-1, 1].forEach((sd) => put(GC, box(0.8, 0.26, 0.1), TAIL, [sd * 3.45, 1.2, 6.25]));
[-1, 1].forEach((sd) => fx('body', [sd * 3.7, 6.95, 5.55], 'flame', { color: 0xff6a1a, color2: 0xffd34a, rate: 12, spread: 12, speed: [1.2, 2.2] }));
fx('body', [0, 11.0, -5.8], 'embers', { color: 0xff8a2a, color2: 0xffd36b, rate: 8 });
// ==== MODEL END
