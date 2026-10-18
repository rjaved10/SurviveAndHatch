// META {"name":"Treadmill Lv19 Celestial","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#ffe27a","bg":"#3a5a8a","cam":[16,11,19],"look":[0,6,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV19 CELESTIAL: a temple machine riding on clouds. Pale marble pods with gold trim and sky-blue light
// inlays sit in a bank of fluffy clouds; the console stands between fluted marble columns with gold capitals, and a
// golden SUNBURST with a glowing sun and halo blazes up behind it. Over the back of the belt rises the HEAVEN GATE: a
// marble arch on columns, gold-banded, cloud-topped, spreading a pair of great feathered wings, with a sky gem keystone
// and a big golden HALO standing on top. Marble steps lead up onto the belt from behind.
// fx: glitter off the halo, stars off the sun, a soft golden aura round the gate, sparkles off the wing tips.
const MAR = S(0xe9e5f0), MAR2 = S(0xcdc8dc), MAR3 = S(0xb4aec8), GOLD = S(0xf2b51c), GOLD2 = S(0xc98a12),
  CLOUD = S(0xf4f6fb), CLOUD2 = S(0xdde6f4), SKYB = S(0x7fb6ee), WING = S(0xf6f2ea), WING2 = S(0xdfe6f2), STEEL = S(0xb8bccc);
const GA = joint('GlowA', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const GB = joint('GlowB', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const GC = joint('GlowC', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const HALO = G(0xffe27a), SUN = G(0xfff6c8), SKY = G(0x8fd8ff);
const TILT = -0.349;
const cloud = (c, s, det) => { // a cloud: 3-4 puffs
  put(root, blob(s * 1.0, s * 0.62, s * 0.8, det ?? 1), CLOUD, c);
  put(root, blob(s * 0.62, s * 0.5, s * 0.6, det ?? 1), CLOUD2, [c[0] + s * 0.75, c[1] - s * 0.1, c[2] + s * 0.2]);
  put(root, blob(s * 0.6, s * 0.5, s * 0.55, det ?? 1), CLOUD, [c[0] - s * 0.7, c[1] - s * 0.12, c[2] - s * 0.15]);
  put(root, blob(s * 0.5, s * 0.45, s * 0.5, 0), CLOUD2, [c[0] + s * 0.1, c[1] + s * 0.45, c[2] - s * 0.1]);
};
const column = (x, z, y0, y1, r) => { // a fluted marble column with gold base + capital
  put(root, box(r * 2.4, 0.35, r * 2.4), GOLD2, [x, y0 + 0.175, z]);
  put(root, new T.CylinderGeometry(r * 1.15, r * 1.25, 0.3, 8), MAR2, [x, y0 + 0.5, z]);
  put(root, new T.CylinderGeometry(r, r * 1.05, y1 - y0 - 1.3, 8), MAR, [x, (y0 + y1) / 2, z]);
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + Math.PI / 8; put(root, box(0.08, y1 - y0 - 1.5, 0.08), MAR3, [x + Math.cos(a) * r * 0.98, (y0 + y1) / 2, z + Math.sin(a) * r * 0.98], [0, -a, 0]); }
  put(root, new T.CylinderGeometry(r * 1.35, r, 0.45, 8), GOLD, [x, y1 - 0.42, z]);
  put(root, box(r * 2.5, 0.3, r * 2.5), GOLD2, [x, y1 - 0.08, z]);
};
const feather = (R, sd, a, L, w, th, mat, dz) => {
  const dx = sd * Math.cos(a), dy = Math.sin(a);
  put(root, blob(L / 2, w / 2, th, 1), mat, [R[0] + dx * L / 2, R[1] + dy * L / 2, R[2] + dz], [0, 0, Math.atan2(dy, dx)]);
};

// ---------- CHASSIS ----------
put(root, box(5.0, 0.7, 11.8), MAR3, [0, 0.35, 0]);
[-5.75, 5.75].forEach((z) => limb(root, [-2.45, 0.46, z], [2.45, 0.46, z], 0.42, 0.42, STEEL, 8));
[-1, 1].forEach((sd) => {
  const x = sd * 3.42;
  put(root, box(1.75, 1.8, 12.6), MAR, [x, 0.9, 0.1]);
  put(root, box(1.9, 0.2, 12.8), GOLD, [x, 1.9, 0.1]); // gold cornice
  put(root, box(1.4, 0.2, 12.4), MAR2, [sd * 3.25, 2.08, 0.1]);
  put(GA, box(0.2, 0.1, 12.0), HALO, [sd * 2.62, 2.22, 0.1]);
  put(GC, box(0.08, 0.2, 11.0), SKY, [sd * 4.32, 1.35, 0.1]); // sky-blue inlay
  // a bank of clouds hugging the outside of the pod
  [-5.0, -2.4, 0.2, 2.8, 5.4].forEach((z, k) => cloud([sd * (4.75 + (k % 2) * 0.25), 0.6, z], 1.3 + (k % 2) * 0.3, 1));
  // console column
  column(sd * 3.44, -5.45, 0, 7.2, 0.62);
  put(GC, ball(0.3, 1), SKY, [sd * 3.38, 4.1, -6.1]);
  // gold handlebar
  limb(root, [sd * 2.8, 4.6, -4.7], [sd * 2.8, 4.6, -2.1], 0.15, 0.15, GOLD, 6);
  limb(root, [sd * 2.8, 2.15, -2.6], [sd * 2.8, 4.6, -2.6], 0.13, 0.13, GOLD, 6);
  put(root, blob(0.2, 0.2, 0.7, 1), MAR2, [sd * 2.82, 4.6, -2.3]);
});
put(root, box(7.6, 1.4, 1.2), MAR, [0, 0.7, -6.6]); // nose
put(root, box(7.8, 0.22, 1.3), GOLD, [0, 1.48, -6.6]);
put(GC, box(5.6, 0.14, 0.08), SKY, [0, 0.8, -7.24]);
[-3, -1, 1, 3].forEach((x) => cloud([x * 1.0, 0.5, -7.6], 1.15, 1)); // clouds under the nose
put(root, box(7.4, 0.8, 0.9), MAR2, [0, 0.4, 6.85]);
// marble steps up onto the belt from behind
[[7.65, 0.55], [8.35, 0.3]].forEach(([z, h]) => { put(root, box(5.4, h, 0.7), MAR, [0, h / 2, z]); put(root, box(5.5, 0.08, 0.74), GOLD, [0, h, z]); });
put(root, box(4.8, 3.0, 1.2), MAR2, [0, 2.2, -5.25]);
put(GA, box(3.6, 0.12, 0.08), HALO, [0, 1.6, -4.62]);
put(root, box(5.8, 4.0, 0.6), MAR3, [0, 5.27, -4.96], [TILT, 0, 0]); // SCREEN HOUSING
put(root, box(6.4, 4.6, 0.4), GOLD, [0, 5.15, -5.3], [TILT, 0, 0]);
put(root, box(8.0, 0.9, 1.7), MAR, [0, 7.65, -5.85]); // entablature over the columns
put(root, box(8.2, 0.22, 1.8), GOLD, [0, 8.2, -5.85]);
put(root, box(7.8, 0.22, 1.7), GOLD2, [0, 7.1, -5.85]);
put(GA, box(6.0, 0.12, 0.1), HALO, [0, 7.42, -4.98]);
// a marble pediment on top
{ const sh = new T.Shape(); sh.moveTo(-4.0, 0); sh.lineTo(4.0, 0); sh.lineTo(0, 1.35); sh.lineTo(-4.0, 0);
  const g = new T.ExtrudeGeometry(sh, { depth: 1.3, bevelEnabled: false }); g.translate(0, 0, -0.65);
  put(root, g, MAR, [0, 8.3, -5.85]);
  put(GC, new T.OctahedronGeometry(0.3, 0), SKY, [0, 8.75, -5.15]); }

// ---------- THE SUNBURST behind the console ----------
const SC = [0, 10.4, -7.0];
put(GB, ball(1.45, 2), SUN, SC);
put(GA, new T.TorusGeometry(2.05, 0.16, 4, 26), HALO, SC);
put(root, new T.TorusGeometry(2.4, 0.12, 4, 26), GOLD, SC);
for (let k = 0; k <= 16; k++) {
  const a = -0.35 + k / 16 * (Math.PI + 0.7), L = k % 2 ? 1.5 : 2.7;
  const r0 = 2.55, c = [SC[0] + Math.cos(a) * (r0 + L / 2), SC[1] + Math.sin(a) * (r0 + L / 2), SC[2]];
  put(root, box(L, k % 2 ? 0.3 : 0.48, 0.2), k % 2 ? GOLD2 : GOLD, c, [0, 0, a]);
  if (!(k % 2)) put(GA, new T.OctahedronGeometry(0.22, 0), HALO, [SC[0] + Math.cos(a) * (r0 + L + 0.15), SC[1] + Math.sin(a) * (r0 + L + 0.15), SC[2]]);
}
limb(root, [0, 8.3, -6.9], [0, 8.9, -6.9], 0.4, 0.4, GOLD2, 8); // the sun's mount

// ---------- THE HEAVEN GATE over the back of the belt ----------
const AZ = 4.6, ACY = 6.0, AXX = 4.75, AYY = 4.1, NV = 14;
[-1, 1].forEach((sd) => {
  column(sd * AXX, AZ, 0, ACY + 0.4, 0.62);
  cloud([sd * (AXX + 0.8), 0.7, AZ + 0.9], 1.6, 1);
});
for (let i = 0; i < NV; i++) {
  const t0 = Math.PI - i / NV * Math.PI, t1 = Math.PI - (i + 1) / NV * Math.PI, tm = (t0 + t1) / 2;
  const p0 = [Math.cos(t0) * AXX, ACY + Math.sin(t0) * AYY], p1 = [Math.cos(t1) * AXX, ACY + Math.sin(t1) * AYY];
  const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
  const nx = -Math.sin(ang), ny = Math.cos(ang), mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
  put(root, box(len + 0.08, 0.95, 1.2), i % 2 ? MAR2 : MAR, [mx, my, AZ], [0, 0, ang]);
  put(root, box(len + 0.06, 0.24, 1.3), GOLD, [mx + nx * 0.55, my + ny * 0.55, AZ], [0, 0, ang]);
  [-1, 1].forEach((fz) => put(GA, box(len, 0.09, 0.07), HALO, [mx - nx * 0.42, my - ny * 0.42, AZ + fz * 0.62], [0, 0, ang]));
  if (i % 2 === 0 && i > 1 && i < NV - 2 && i !== 6) put(root, blob(0.8, 0.52, 0.8, 1), CLOUD, [mx + nx * 0.85, my + ny * 0.85, AZ]);
}
// keystone with a sky gem, little wings + the HALO standing on it
const KY = ACY + AYY;
put(root, box(1.4, 1.5, 1.4), GOLD, [0, KY + 0.25, AZ]);
put(root, new T.CylinderGeometry(0.45, 0.45, 0.12, 8), GOLD2, [0, KY + 0.25, AZ + 0.72], [Math.PI / 2, 0, 0]);
{ const g = new T.OctahedronGeometry(0.38, 0); g.scale(1, 1.3, 0.6); put(GC, g, SKY, [0, KY + 0.25, AZ + 0.82]); }
put(root, new T.TorusGeometry(2.1, 0.32, 5, 26), GOLD, [0, KY + 3.1, AZ], [0.25, 0, 0]);
put(GB, new T.TorusGeometry(2.1, 0.16, 4, 26), SUN, [0, KY + 3.1, AZ + 0.12], [0.25, 0, 0]);
put(GA, new T.TorusGeometry(2.6, 0.07, 3, 28), HALO, [0, KY + 3.1, AZ], [0.25, 0, 0]);
[-1, 1].forEach((sd) => [[0.15, 1.7], [0.55, 1.5], [0.95, 1.2]].forEach(([a, L], k) => feather([sd * 0.6, KY + 0.6, AZ], sd, a, L, 0.55, 0.12, k % 2 ? WING2 : WING, 0.3)));
// the GREAT WINGS spreading from the gate's shoulders
[-1, 1].forEach((sd) => {
  const R = [sd * (AXX + 0.3), ACY + 1.6, AZ - 0.1];
  put(root, ball(0.7, 1), GOLD, R);
  const NF = 9;
  for (let i = 0; i < NF; i++) {
    const t = i / (NF - 1), a = (8 + t * 92) * Math.PI / 180;
    const L = Math.min(3.65 / Math.max(0.2, Math.cos(a)), 7.0) * (0.92 + 0.08 * Math.sin(t * Math.PI));
    feather(R, sd, a, L, 1.15, 0.2, i % 2 ? WING : WING2, -0.25); // primaries (behind)
    feather(R, sd, a + 0.03, L * 0.62, 1.2, 0.22, i % 2 ? WING2 : WING, 0.05); // secondaries
    feather(R, sd, a + 0.05, L * 0.3, 1.0, 0.16, i % 2 ? GOLD : GOLD2, 0.32); // gold coverts
    if (i % 2 === 0) put(GA, new T.OctahedronGeometry(0.16, 0), HALO, [R[0] + sd * Math.cos(a) * (L + 0.1), R[1] + Math.sin(a) * (L + 0.1), R[2] - 0.25]);
  }
});

// (the anti-flicker pad grows grounded pieces a hair below y 0: clamp them back onto the ground)
root.updateMatrixWorld(true);
root.traverse((o) => {
  if (!o.isMesh) return;
  const a = o.geometry.attributes.position, inv = o.matrixWorld.clone().invert(), v = new T.Vector3();
  for (let i = 0; i < a.count; i++) {
    v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld);
    if (v.y < 0) { v.y = 0; v.applyMatrix4(inv); a.setXYZ(i, v.x, v.y, v.z); }
  }
});
fx('body', [0, KY + 3.1, AZ], 'glitter', { color: 0xffe27a, color2: 0xffffff, rate: 10, light: 6 });
fx('body', SC, 'stars', { color: 0xfff6c8, color2: 0xffe27a, rate: 6, light: 6 });
fx('body', [0, ACY, AZ], 'aura', { color: 0xfff0b0, color2: 0xffe27a, rate: 3 });
// ==== MODEL END
