// META {"name":"Treadmill Lv12 Cyber","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#ff3ad8","bg":"#0c0a16","cam":[13,9,15],"look":[0,3.5,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV12 CYBER: a black neon rave rig. Angular black pods traced with glowing circuit lines, two tall
// SPEAKER STACKS on the back corners (woofers ringed in pink, tweeters in cyan) joined high above the step-on by
// a neon truss carrying an EQUALISER (pink + cyan bars), a visor roof with antenna spikes and a neon grille nose.
const BK = S(0x15131d), BK2 = S(0x262036), GRY = S(0x46405a), PAN = S(0x1f1c2a), MET = S(0x7a7590);
const GA = joint('GlowA', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 }); // neon pink
const GB = joint('GlowB', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 }); // neon cyan
const GC = joint('GlowC', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 }); // violet
const PNK = G(0xff3ad8), CYN = G(0x3af0ff), VIO = G(0x9a5aff);
const B = (mat, sx, sy, sz, p, rot, par) => put(par || root, box(sx, sy, sz), mat, p, rot);
const cylX = (r, len, seg) => { const g = new T.CylinderGeometry(r, r, len, seg || 10); g.rotateZ(Math.PI / 2); return g; };
const tubeZ = (r1, r2, len, seg) => { const g = new T.CylinderGeometry(r2, r1, len, seg || 10); g.rotateX(Math.PI / 2); return g; };
const cyl = (rt, rb, h, seg) => new T.CylinderGeometry(rt, rb, h, seg || 10);
const TILT = -0.349, /* (top leans away, -Z) */ SN = [0, -Math.sin(TILT), Math.cos(TILT)];
// a speaker cone on a face: n = facing axis ('z' or 'x'), sgn = +-1
const speaker = (p, r, axis, sgn, ring) => {
  const rot = axis === 'z' ? [sgn * Math.PI / 2, 0, 0] : [0, 0, -sgn * Math.PI / 2];
  const o = (d) => (axis === 'z' ? [p[0], p[1], p[2] + sgn * d] : [p[0] + sgn * d, p[1], p[2]]);
  put(root, cyl(r * 1.05, r * 1.05, 0.14, 14), BK2, o(0.0), rot);
  put(root, cyl(r * 0.3, r * 0.92, 0.3, 14), PAN, o(0.05), [rot[0] + (axis === 'z' ? Math.PI : 0), 0, rot[2] + (axis === 'x' ? Math.PI : 0)]);
  put(root, ball(r * 0.26, 1), MET, o(0.12));
  const tg = new T.TorusGeometry(r * 1.0, r * 0.09, 4, 16);
  if (axis === 'x') tg.rotateY(Math.PI / 2);
  put(ring === PNK ? GA : GB, tg, ring, o(0.1));
};

// ---------- BASE ----------
B(BK, 7.6, 0.24, 13.4, [0, 0.14, 0]);
B(BK2, 4.9, 0.56, 11.8, [0, 0.42, 0.1]);
[-5.75, 5.95].forEach((z) => put(root, cylX(0.3, 4.8), GRY, [0, 0.46, z]));
B(GRY, 4.9, 0.1, 11.6, [0, 0.72, 0.1]);
put(GC, box(7.4, 0.06, 0.1), VIO, [0, 0.27, 6.72]);

// ---------- PODS: angular, with circuit traces ----------
[-1, 1].forEach((sd) => {
  const x = sd * 3.45, ox = x + sd * 0.9;
  B(BK, 1.8, 1.2, 12.0, [x, 0.8, 0.2]);
  put(root, box(1.3, 0.5, 12.0), BK2, [x + sd * 0.12, 1.52, 0.2], [0, 0, -sd * 0.35]); // chamfered top
  B(PAN, 1.2, 0.2, 12.1, [x - sd * 0.25, 1.6, 0.2]);
  put(GB, box(0.08, 0.08, 11.8), CYN, [ox - sd * 0.02, 1.38, 0.2]); // cyan edge line
  put(GA, box(0.08, 0.08, 11.8), PNK, [ox + sd * 0.02, 0.28, 0.2]); // pink base line
  // circuit traces on the side: horizontal runs with steps + node dots (alternating colours)
  const tr = [[-5.0, -2.6, 0.95, 0.6], [-2.6, 0.2, 0.6, 1.0], [0.2, 3.0, 1.0, 0.65], [3.0, 5.4, 0.65, 0.95]];
  tr.forEach(([z0, z1, y0, y1], k) => {
    const par = k % 2 ? GA : GB, m = k % 2 ? PNK : CYN;
    put(par, box(0.05, 0.06, (z1 - z0) * 0.6), m, [ox + sd * 0.03, y0, z0 + (z1 - z0) * 0.3]);
    put(par, box(0.05, Math.abs(y1 - y0) + 0.06, 0.06), m, [ox + sd * 0.03, (y0 + y1) / 2, z0 + (z1 - z0) * 0.6]);
    put(par, box(0.05, 0.06, (z1 - z0) * 0.4), m, [ox + sd * 0.03, y1, z0 + (z1 - z0) * 0.8]);
    put(par, box(0.07, 0.18, 0.18), m, [ox + sd * 0.03, y1, z1]);
  });
  // ---------- SPEAKER STACK on the back corner ----------
  const sx = sd * 3.6;
  B(BK2, 2.0, 5.4, 2.0, [sx, 4.3, 5.3]);
  B(GRY, 2.1, 0.2, 2.1, [sx, 7.05, 5.3]);
  B(GRY, 2.1, 0.2, 2.1, [sx, 1.62, 5.3]);
  put(GC, box(0.08, 5.2, 0.08), VIO, [sx - sd * 1.02, 4.3, 6.32]); // violet edges
  put(GC, box(0.08, 5.2, 0.08), VIO, [sx + sd * 1.02, 4.3, 6.32]);
  speaker([sx, 3.2, 6.3], 0.78, 'z', 1, PNK);
  speaker([sx, 5.4, 6.3], 0.5, 'z', 1, CYN);
  speaker([sx + sd * 1.0, 3.6, 5.3], 0.68, 'x', sd, CYN);
  speaker([sx + sd * 1.0, 5.6, 5.3], 0.42, 'x', sd, PNK);
  // truss post up to the bridge
  [-0.6, 0.6].forEach((dz) => limb(root, [sx, 7.1, 5.3 + dz], [sx, 9.0, 5.3 + dz], 0.1, 0.1, MET, 5));
  for (let k = 0; k < 2; k++) limb(root, [sx, 7.2 + k * 0.9, 4.75], [sx, 8.0 + k * 0.9, 5.85], 0.05, 0.05, MET, 4);
  // handlebars
  put(root, tubeZ(0.14, 0.14, 3.0, 8), MET, [sd * 3.0, 4.6, -3.4]);
  put(root, tubeZ(0.22, 0.22, 1.0, 8), BK2, [sd * 3.0, 4.6, -2.3]);
  put(GA, tubeZ(0.23, 0.23, 0.1, 8), PNK, [sd * 3.0, 4.6, -2.75]);
  put(GB, tubeZ(0.23, 0.23, 0.1, 8), CYN, [sd * 3.0, 4.6, -1.85]);
  limb(root, [sd * 3.0, 4.55, -3.0], [sd * 3.15, 1.8, -2.6], 0.1, 0.12, GRY, 6);
});
// ---------- NEON TRUSS BRIDGE + EQUALISER (above y 8.4 over the step-on) ----------
B(BK, 9.2, 0.5, 1.6, [0, 9.25, 5.3]);
put(GB, box(9.0, 0.08, 0.08), CYN, [0, 9.0, 6.12]);
put(GA, box(9.0, 0.08, 0.08), PNK, [0, 9.5, 6.12]);
put(GB, box(9.0, 0.08, 0.08), CYN, [0, 9.0, 4.48]);
const EQ = [0.6, 1.1, 1.6, 1.0, 1.9, 1.4, 0.8, 1.3, 1.8, 1.2, 0.7];
EQ.forEach((h, k) => {
  const x = -3.75 + k * 0.75;
  put(k % 2 ? GA : GB, box(0.5, h, 0.5), k % 2 ? PNK : CYN, [x, 9.5 + h / 2, 5.3]);
  B(BK2, 0.56, 0.08, 0.56, [x, 9.52 + h, 5.3]);
});

[-1, 1].forEach((sd) => { // spotlight cans on the bridge ends, aimed down at the runner
  put(root, cyl(0.32, 0.4, 0.8, 10), BK2, [sd * 4.1, 8.75, 5.0], [0.7, 0, -sd * 0.3]);
  put(GB, cyl(0.3, 0.3, 0.06, 10), CYN, [sd * 4.24, 8.47, 4.74], [0.7, 0, -sd * 0.3]);
  put(GA, box(0.08, 0.08, 11.6), PNK, [sd * 2.52, 0.95, 0.2]); // inner neon line along the belt
});
// ---------- CONSOLE ----------
B(BK, 7.6, 2.0, 2.2, [0, 1.15, -6.7]);
put(root, box(7.6, 0.6, 1.4), BK2, [0, 2.2, -6.95], [0.4, 0, 0]);
for (let k = 0; k < 4; k++) put(GA, box(4.2 - k * 0.6, 0.08, 0.08), PNK, [0, 0.6 + k * 0.32, -7.83]); // neon grille
B(PAN, 4.6, 1.4, 0.1, [0, 1.08, -7.78]);
[-1, 1].forEach((sd) => {
  put(root, box(1.2, 0.5, 0.2), BK2, [sd * 3.0, 1.5, -7.85]);
  put(GB, box(1.0, 0.16, 0.1), CYN, [sd * 3.0, 1.5, -7.97], [0, 0, sd * 0.25]);
});
[-1, 1].forEach((sd) => { // angular towers with neon strips + a holo-fin
  B(BK, 1.3, 6.4, 1.8, [sd * 3.4, 3.4, -5.6]);
  put(root, box(0.6, 6.0, 1.8), BK2, [sd * 4.0, 3.6, -5.6], [0, 0, sd * 0.08]);
  put(GA, box(0.08, 5.4, 0.08), PNK, [sd * 4.3, 3.8, -4.72]);
  put(GB, box(0.08, 5.4, 0.08), CYN, [sd * 4.3, 3.8, -6.48]);
  for (let k = 0; k < 5; k++) put(GC, box(0.06, 0.12, 0.8), VIO, [sd * 4.33, 1.6 + k * 0.35, -5.6]);
  // a translucent-looking holo fin (thin violet glow blade, tall)
  put(root, box(0.16, 3.4, 0.9), BK2, [sd * 4.5, 7.5, -5.9], [-0.3, 0, -sd * 0.18]);
  put(GC, box(0.05, 3.0, 0.5), VIO, [sd * 4.6, 7.55, -5.85], [-0.3, 0, -sd * 0.18]);
  B(BK2, 1.4, 0.3, 1.9, [sd * 3.4, 6.55, -5.6]);
});
B(BK2, 2.8, 3.4, 1.2, [0, 3.6, -6.05]);
// a big hex badge on the back of the console
put(root, new T.CylinderGeometry(1.0, 1.0, 0.12, 6), BK, [0, 4.1, -6.7], [Math.PI / 2, 0, 0]);
put(GA, new T.TorusGeometry(0.85, 0.07, 3, 6), PNK, [0, 4.1, -6.78], [0, 0, Math.PI / 2]);
put(GB, new T.CylinderGeometry(0.4, 0.4, 0.1, 6), CYN, [0, 4.1, -6.8], [Math.PI / 2, 0, 0]);
put(root, box(5.8, 4.0, 0.5), PAN, [0, 5.27 - SN[1] * 0.05, -4.96 - SN[2] * 0.05], [TILT, 0, 0]);
put(root, box(6.4, 4.6, 0.4), BK2, [0, 5.27 - SN[1] * 0.45, -4.96 - SN[2] * 0.45], [TILT, 0, 0]);
// neon frame edges around the housing back plate
[[1, 0], [-1, 0]].forEach(([s]) => put(GB, box(0.08, 4.4, 0.08), CYN, [s * 3.22, 5.27 - SN[1] * 0.3, -4.96 - SN[2] * 0.3], [TILT, 0, 0]));
// visor roof + equaliser + antenna spikes
B(BK, 7.4, 0.9, 2.0, [0, 7.55, -5.65]);
put(root, box(7.8, 0.3, 2.2), BK2, [0, 8.1, -5.72], [-0.12, 0, 0]);
put(GA, box(7.6, 0.08, 0.08), PNK, [0, 8.0, -4.6]);
const EQ2 = [0.5, 0.9, 1.3, 0.8, 1.1, 0.6];
EQ2.forEach((h, k) => put(k % 2 ? GA : GB, box(0.5, h, 0.5), k % 2 ? PNK : CYN, [-2.25 + k * 0.9, 8.3 + h / 2, -5.9]));
[-1, 1].forEach((sd) => {
  spike(root, [sd * 3.3, 8.2, -6.2], [sd * 0.25, 1, -0.15], 2.2, 0.16, MET, 5);
  put(GA, ball(0.16, 1), PNK, [sd * 3.86, 10.36, -6.52]);
});
// ---------- REAR ----------
B(BK2, 4.9, 0.5, 0.6, [0, 0.38, 6.55]);
fx('body', [0, 10.6, 5.3], 'glitter', { color: 0xff3ad8, color2: 0x3af0ff, rate: 10, light: 6 });
fx('body', [0, 9.6, -5.9], 'sparks', { color: 0x3af0ff, color2: 0xffffff, rate: 8 });
// ==== MODEL END
