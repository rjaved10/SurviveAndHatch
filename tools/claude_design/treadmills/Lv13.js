// META {"name":"Treadmill Lv13 Frost","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#7ff0ff","bg":"#0c1a2c","cam":[15,10,17],"look":[0,4.5,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV13 FROST: a frozen machine. Packed-ice pods under drifts of snow with icicles hanging off the edges,
// glowing crystal clusters bursting out along the sides and back, huge CRYSTAL WINGS fanning up and out of the
// console towers (glowing cyan shards between pale ice ones), and a crystal spire crown on the snowy roof.
const ICE = S(0xa8e4ff), ICE2 = S(0x6cb8ec), ICE3 = S(0x3d7fc4), SNOW = S(0xf2f8ff), STL = S(0xc8d6e6), DEEP = S(0x24477e);
const GA = joint('GlowA', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 }); // cyan crystal
const GB = joint('GlowB', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 }); // pale frost light
const CY = G(0x6ff0ff), FR = G(0xd6f6ff);
const B = (mat, sx, sy, sz, p, rot, par) => put(par || root, box(sx, sy, sz), mat, p, rot);
const cylX = (r, len, seg) => { const g = new T.CylinderGeometry(r, r, len, seg || 10); g.rotateZ(Math.PI / 2); return g; };
const tubeZ = (r1, r2, len, seg) => { const g = new T.CylinderGeometry(r2, r1, len, seg || 10); g.rotateX(Math.PI / 2); return g; };
const TILT = -0.349, /* (top leans away, -Z) */ SN = [0, -Math.sin(TILT), Math.cos(TILT)];
// a hexagonal crystal shard from base along dir: prism + pointed tip (one mesh pair)
const crystal = (par, p, dir, len, r, mat) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d);
  const body = new T.CylinderGeometry(r, r * 0.92, len * 0.72, 6);
  const tip = new T.ConeGeometry(r, len * 0.28, 6);
  tip.translate(0, len * 0.72 / 2 + len * 0.14, 0);
  [body, tip].forEach((g) => {
    g.translate(0, len * 0.36, 0);
    g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(q));
    g.translate(p[0], p[1], p[2]);
    put(par, g, mat);
  });
};
const icicle = (p, len, r) => spike(root, p, [0, -1, 0], len, r, ICE, 5);
const snow = (p, sx, sz, h) => put(root, flat(sx, h || 0.22, sz, 1), SNOW, p);

// ---------- BASE ----------
B(DEEP, 7.6, 0.24, 13.4, [0, 0.14, 0]);
B(ICE3, 4.9, 0.56, 11.8, [0, 0.42, 0.1]);
[-5.75, 5.95].forEach((z) => put(root, cylX(0.3, 4.8), STL, [0, 0.46, z]));
B(STL, 4.9, 0.1, 11.6, [0, 0.72, 0.1]);

// ---------- ICE PODS ----------
[-1, 1].forEach((sd) => {
  const x = sd * 3.45, ox = x + sd * 0.9;
  B(ICE2, 1.8, 1.5, 12.0, [x, 0.95, 0.2]);
  B(ICE, 1.9, 0.2, 12.2, [x + sd * 0.05, 1.78, 0.2]);
  put(GB, box(0.06, 0.1, 11.6), FR, [ox + sd * 0.02, 1.2, 0.2]); // frost light line
  for (let k = 0; k < 6; k++) put(root, box(0.06, 0.9, 0.9), ICE, [ox + sd * 0.01, 0.75, -4.6 + k * 1.95], [Math.PI / 4, 0, 0]); // diamond facets
  // snow drifts along the top (kept outside the belt)
  for (let k = 0; k < 6; k++) snow([x + sd * 0.15, 1.92, -5.0 + k * 2.0], 0.75, 1.15, 0.24);
  // icicles hanging off the outer lip
  for (let k = 0; k < 12; k++) icicle([ox + sd * 0.1, 1.7, -5.4 + k * 1.0], 0.45 + ((k * 7) % 5) * 0.12, 0.11);
  // crystal clusters bursting out of the pod (lean outward + up)
  [-3.0, 1.0].forEach((z, j) => {
    crystal(root, [x + sd * 0.3, 1.8, z], [sd * 0.45, 1, -0.15], 2.2 + j * 0.3, 0.32, ICE);
    crystal(GA, [x + sd * 0.45, 1.8, z + 0.45], [sd * 0.75, 1, 0.25], 1.7, 0.24, CY);
    crystal(root, [x + sd * 0.2, 1.8, z - 0.5], [sd * 0.2, 1, -0.5], 1.3, 0.2, ICE2);
  });
  // back-corner cluster, bigger
  crystal(GA, [x, 1.8, 5.0], [sd * 0.25, 1, 0.3], 3.4, 0.42, CY);
  crystal(root, [x + sd * 0.3, 1.8, 5.5], [sd * 0.8, 1, 0.5], 2.4, 0.32, ICE);
  crystal(root, [x - sd * 0.1, 1.8, 4.3], [sd * 0.3, 1, -0.4], 2.0, 0.28, ICE2);
  crystal(root, [x + sd * 0.4, 1.8, 4.7], [sd * 1, 0.6, 0], 1.5, 0.22, ICE);
  // handlebars (frosted steel)
  put(root, tubeZ(0.14, 0.14, 3.0, 8), STL, [sd * 3.0, 4.6, -3.4]);
  put(root, tubeZ(0.22, 0.22, 1.0, 8), ICE3, [sd * 3.0, 4.6, -2.3]);
  put(GA, new T.OctahedronGeometry(0.28, 0), CY, [sd * 3.0, 4.6, -1.7]);
  limb(root, [sd * 3.0, 4.55, -3.0], [sd * 3.15, 2.0, -2.6], 0.1, 0.12, STL, 6);
});

// ---------- CONSOLE ----------
B(ICE2, 7.6, 2.0, 2.2, [0, 1.15, -6.7]);
B(ICE, 7.7, 0.2, 2.3, [0, 2.2, -6.7]);
for (let k = 0; k < 7; k++) snow([-3.0 + k * 1.0, 2.35, -6.7 + ((k % 2) - 0.5) * 0.5], 0.6, 0.7, 0.2);
for (let k = 0; k < 9; k++) icicle([-3.6 + k * 0.9, 2.12, -7.85], 0.5 + ((k * 3) % 4) * 0.15, 0.12);
put(root, box(4.0, 1.2, 0.1), DEEP, [0, 1.15, -7.82]);
for (let k = 0; k < 3; k++) put(GB, new T.OctahedronGeometry(0.3, 0), FR, [-1.2 + k * 1.2, 1.15, -7.9]); // snowflake gems
[-1, 1].forEach((sd) => {
  B(ICE2, 1.3, 6.4, 1.8, [sd * 3.4, 3.4, -5.6]);
  for (let k = 0; k < 3; k++) put(root, box(0.1, 1.2, 1.2), ICE, [sd * 4.07, 2.2 + k * 1.6, -5.6], [Math.PI / 4, 0, 0]);
  put(GA, box(0.06, 5.6, 0.1), CY, [sd * 4.1, 3.6, -4.75]);
  B(ICE, 1.4, 0.3, 1.9, [sd * 3.4, 6.55, -5.6]);
  // ---------- CRYSTAL WINGS ----------
  const R = [sd * 4.1, 6.4, -5.7];
  put(root, new T.OctahedronGeometry(0.9, 0), ICE3, R); // wing root gem mount
  const W = [[14, 4.8, 0.36, ICE], [28, 5.5, 0.42, ICE], [42, 6.4, 0.46, ICE2], [56, 7.0, 0.48, ICE], [70, 6.6, 0.44, ICE2], [84, 5.0, 0.36, ICE]];
  W.forEach(([a, L, r, m], k) => {
    const t = a * Math.PI / 180;
    crystal(root, R, [sd * Math.cos(t), Math.sin(t), 0.22], L, r, m);
    // a glowing shard tucked between each pair
    if (k < W.length - 1) {
      const t2 = (a + 7.5) * Math.PI / 180;
      crystal(GA, [R[0], R[1], R[2] + 0.25], [sd * Math.cos(t2), Math.sin(t2), 0.2], L * 0.72, r * 0.6, CY);
    }
  });
  // small lower feathers
  [[-8, 2.6], [-22, 2.0]].forEach(([a, L]) => {
    const t = a * Math.PI / 180;
    crystal(root, R, [sd * Math.cos(t), Math.sin(t), 0.1], L, 0.26, ICE2);
  });
});
B(ICE3, 2.8, 3.4, 1.2, [0, 3.6, -6.05]);
// a big snowflake on the back of the console
{
  const c = [0, 4.1, -6.72];
  for (let k = 0; k < 3; k++) put(GB, box(0.16, 2.2, 0.08), FR, c, [0, 0, k * Math.PI / 3]);
  for (let k = 0; k < 6; k++) {
    const a = k * Math.PI / 3, px = c[0] + Math.sin(a) * 0.7, py = c[1] + Math.cos(a) * 0.7;
    put(GB, box(0.1, 0.5, 0.08), FR, [px, py, c[2]], [0, 0, -a + 0.7]);
    put(GB, box(0.1, 0.5, 0.08), FR, [px, py, c[2]], [0, 0, -a - 0.7]);
  }
  put(GA, new T.OctahedronGeometry(0.28, 0), CY, [0, 4.1, -6.78]);
}
put(root, box(5.8, 4.0, 0.5), DEEP, [0, 5.27 - SN[1] * 0.05, -4.96 - SN[2] * 0.05], [TILT, 0, 0]);
put(root, box(6.4, 4.6, 0.4), ICE, [0, 5.27 - SN[1] * 0.45, -4.96 - SN[2] * 0.45], [TILT, 0, 0]);
// snowy roof + icicles + crystal spire crown
B(ICE2, 7.4, 0.9, 2.0, [0, 7.55, -5.65]);
B(ICE, 7.6, 0.2, 2.2, [0, 8.05, -5.65]);
for (let k = 0; k < 5; k++) snow([-2.6 + k * 1.3, 8.22, -5.7 + ((k % 2) - 0.5) * 0.4], 0.8, 0.95, 0.28);
for (let k = 0; k < 8; k++) icicle([-3.3 + k * 0.94, 7.12, -4.7], 0.3 + ((k * 5) % 3) * 0.1, 0.1);
crystal(GA, [0, 8.1, -5.8], [0, 1, -0.05], 4.2, 0.5, CY);
crystal(root, [-0.6, 8.1, -5.7], [-0.4, 1, 0], 3.0, 0.38, ICE);
crystal(root, [0.6, 8.1, -5.7], [0.4, 1, 0], 3.0, 0.38, ICE);
crystal(root, [-1.3, 8.1, -5.9], [-0.8, 1, -0.1], 2.0, 0.3, ICE2);
crystal(root, [1.3, 8.1, -5.9], [0.8, 1, -0.1], 2.0, 0.3, ICE2);
crystal(GA, [0, 8.1, -6.3], [0, 1, -0.6], 2.2, 0.28, CY);
// ---------- REAR ----------
B(ICE3, 4.9, 0.5, 0.6, [0, 0.38, 6.55]);
for (let k = 0; k < 6; k++) icicle([-2.1 + k * 0.84, 0.63, 6.9], 0.3, 0.09);
put(GB, box(4.4, 0.1, 0.08), FR, [0, 0.45, 6.88]);
fx('body', [0, 11.5, -1.0], 'stars', { color: 0xffffff, color2: 0xbfeaff, rate: 10, accel: [0, -0.9, 0], speed: [0.2, 0.6], size: [0.22, 0.05] }); // falling snow
fx('body', [0, 12.2, -5.8], 'glitter', { color: 0x9ff4ff, color2: 0xffffff, rate: 10, light: 6 });
// ==== MODEL END
