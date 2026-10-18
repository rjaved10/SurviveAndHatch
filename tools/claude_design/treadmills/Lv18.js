// META {"name":"Treadmill Lv18 Ocean King","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#5ff8ff","bg":"#04223a","cam":[16,11,19],"look":[0,5.5,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV18 OCEAN KING: a sea-king's chariot. Deep-sea blue hull with curling teal wave crests along the pods,
// pearl strings and starfish on the sides, branching pink + orange coral glowing at the tips, two great webbed
// gold-ribbed FINS spreading from the console, the king's golden TRIDENT towering behind the console, and a cresting
// WAVE ARCH over the back of the belt (deep blue rising to foam) crowned by an open giant clam holding a glowing pearl.
// fx: bubbles off the coral (2), glitter off the giant pearl, sparkles round the trident head.
const SEA = S(0x0f3a6a), SEA2 = S(0x0a2748), TEAL = S(0x1a8a9a), TEAL2 = S(0x2ab8c0), FOAM = S(0xe6f6f8),
  CORAL = S(0xff5a7a), CORAL2 = S(0xff9a52), PEARL = S(0xf2ece0), GOLD = S(0xf2b51c), GOLD2 = S(0xc98a12),
  SHELL = S(0xf6c0a0), SHELL2 = S(0xe08a7a), STEEL = S(0x7a90a8);
const GA = joint('GlowA', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const GB = joint('GlowB', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const GC = joint('GlowC', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const AQUA = G(0x5ff8ff), PGLOW = G(0xffe0f4), BIO = G(0x7dffb0);
const TILT = -0.349;
const starfish = (p, r, mat, nx) => { // a flat 5-armed star on a side face (nx = +-1)
  put(root, blob(0.06, r * 0.35, r * 0.35, 0), mat, p);
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; spike(root, p, [0, Math.cos(a), Math.sin(a)], r, r * 0.22, mat, 4); }
};
const coral = (base, sd, h, mat, tipJ, tipM, seed) => { // a branching coral: trunk + 3 branches, glowing tips
  const top = [base[0] + sd * 0.3, base[1] + h, base[2]];
  chain(root, [base, [base[0] + sd * 0.1, base[1] + h * 0.5, base[2]], top], 0.26, 0.16, mat, 5);
  put(tipJ, ball(0.16, 0), tipM, top);
  [[0.5, 0.7, 0.45], [0.35, -0.6, 0.6], [0.7, 0.2, 0.3]].forEach(([t, dz, dx], k) => {
    const s0 = [base[0] + sd * 0.1, base[1] + h * t, base[2]];
    const e = [s0[0] + sd * (dx + 0.2 * ((seed + k) % 2)), s0[1] + h * 0.42, s0[2] + dz];
    chain(root, [s0, [(s0[0] + e[0]) / 2 + sd * 0.15, (s0[1] + e[1]) / 2, (s0[2] + e[2]) / 2], e], 0.15, 0.09, mat, 4);
    put(tipJ, ball(0.12, 0), tipM, e);
  });
};

// ---------- CHASSIS ----------
put(root, box(5.0, 0.7, 11.8), SEA2, [0, 0.35, 0]);
[-5.75, 5.75].forEach((z) => limb(root, [-2.45, 0.46, z], [2.45, 0.46, z], 0.42, 0.42, STEEL, 8));
[-1, 1].forEach((sd) => {
  const x = sd * 3.42;
  put(root, box(1.75, 1.8, 12.6), SEA, [x, 0.9, 0.1]);
  put(root, box(1.35, 0.26, 12.4), TEAL, [sd * 3.2, 1.9, 0.1]);
  put(GA, box(0.2, 0.1, 12.0), AQUA, [sd * 2.62, 2.05, 0.1]);
  put(root, box(0.14, 0.5, 12.4), GOLD2, [sd * 4.5, 0.35, 0.1]);
  // curling wave crests along the outer top edge of the pod
  for (let k = 0; k < 6; k++) {
    const z = -4.9 + k * 2.05;
    put(root, new T.TorusGeometry(0.6, 0.26, 5, 9, Math.PI * 1.4), k % 2 ? TEAL2 : TEAL, [sd * 4.15, 2.1, z], [0, sd > 0 ? 0 : Math.PI, 0.3]);
    put(root, blob(0.36, 0.26, 0.36, 0), FOAM, [sd * 4.5, 2.7, z + 0.1]);
  }
  // a pearl string swagging along the side, starfish in between
  const sw = curvePts([[sd * 4.62, 1.5, -5.6], [sd * 4.66, 0.75, -3.1], [sd * 4.62, 1.5, -0.6], [sd * 4.66, 0.75, 1.9], [sd * 4.62, 1.5, 4.4]], 24);
  sw.forEach((p, k) => put(k % 4 ? root : GB, ball(0.13, 0), k % 4 ? PEARL : PGLOW, p));
  [-3.1, 1.9].forEach((z) => starfish([sd * 4.6, 1.45, z], 0.45, CORAL2));
  // console tower with a scallop cap
  put(root, box(1.25, 6.4, 1.7), SEA, [sd * 3.3, 3.2, -5.35]);
  put(root, box(1.32, 0.24, 1.8), GOLD, [sd * 3.32, 2.2, -5.35]);
  put(root, box(1.32, 0.24, 1.8), GOLD, [sd * 3.32, 4.9, -5.35]);
  put(GA, box(0.1, 2.2, 0.5), AQUA, [sd * 3.95, 3.55, -5.35]);
  put(root, new T.CylinderGeometry(0.85, 0.85, 0.3, 10, 1, false, 0, Math.PI), SHELL, [sd * 3.4, 6.55, -5.5], [Math.PI / 2, 0, 0]);
  // gold handlebar
  limb(root, [sd * 2.8, 4.6, -4.75], [sd * 2.8, 4.6, -2.1], 0.15, 0.15, GOLD, 6);
  limb(root, [sd * 2.8, 2.0, -2.6], [sd * 2.8, 4.6, -2.6], 0.13, 0.13, GOLD, 6);
  put(root, blob(0.2, 0.2, 0.7, 1), TEAL2, [sd * 2.82, 4.6, -2.3]);
  // coral garden on the rear of the pod
  coral([sd * 3.5, 2.0, 2.6], sd, 2.9, CORAL, GC, BIO, 0);
  coral([sd * 3.7, 2.0, 4.6], sd, 2.2, CORAL2, GC, BIO, 1);
  coral([sd * 3.4, 2.0, -0.8], sd, 1.8, CORAL2, GC, BIO, 2);
  // shell-horn exhaust out the back
  limb(root, [x, 1.2, 6.2], [x, 1.2, 7.6], 0.45, 0.8, SHELL, 8);
  put(root, new T.TorusGeometry(0.78, 0.1, 4, 10), SHELL2, [x, 1.2, 7.6]);
  put(GA, new T.CylinderGeometry(0.66, 0.66, 0.06, 9), AQUA, [x, 1.2, 7.58], [Math.PI / 2, 0, 0]);
});
put(root, box(7.6, 1.4, 1.2), SEA, [0, 0.7, -6.6]); // nose
put(root, box(7.2, 0.3, 1.0), TEAL, [0, 1.5, -6.6]);
put(GA, box(6.0, 0.12, 0.08), AQUA, [0, 1.0, -7.24]);
put(root, box(7.4, 0.8, 0.9), SEA2, [0, 0.4, 6.85]);
put(root, box(4.8, 3.0, 1.2), SEA2, [0, 2.2, -5.25]);
put(GA, box(3.6, 0.12, 0.08), AQUA, [0, 1.6, -4.62]);
put(root, box(5.8, 4.0, 0.6), SEA2, [0, 5.27, -4.96], [TILT, 0, 0]); // SCREEN HOUSING
put(root, box(6.4, 4.6, 0.4), GOLD2, [0, 5.15, -5.3], [TILT, 0, 0]);
[-1, 1].forEach((sd) => put(GA, box(0.12, 4.3, 0.12), AQUA, [sd * 3.05, 5.2, -5.05], [TILT, 0, 0]));
put(root, box(7.6, 0.8, 1.6), SEA, [0, 7.65, -5.95]); // top cap
put(root, box(7.8, 0.2, 1.7), GOLD, [0, 7.2, -5.95]);
put(GA, box(6.0, 0.12, 0.1), AQUA, [0, 7.4, -5.12]);
for (let k = 0; k < 7; k++) put(root, blob(0.45, 0.3, 0.45, 0), k % 2 ? FOAM : TEAL2, [-3.0 + k, 8.1, -5.95]); // foam crest

// ---------- THE TRIDENT behind the console ----------
const TZ = -7.05;
limb(root, [0, 1.4, TZ], [0, 12.6, TZ], 0.24, 0.24, GOLD, 8);
[3.5, 7.0, 9.6].forEach((y) => put(root, new T.CylinderGeometry(0.36, 0.36, 0.3, 8), GOLD2, [0, y, TZ]));
put(root, box(1.0, 0.5, 1.2), GOLD2, [0, 8.0, -6.55]); // collar tying it to the cap
put(root, new T.CylinderGeometry(0.5, 0.3, 0.6, 8), GOLD2, [0, 12.6, TZ]);
put(root, box(3.6, 0.42, 0.5), GOLD, [0, 13.0, TZ]); // crossbar
put(root, new T.TorusGeometry(0.55, 0.12, 4, 12), GOLD2, [0, 13.0, TZ - 0.1]);
{ const g = new T.OctahedronGeometry(0.42, 0); g.scale(1, 1.3, 0.6); put(GA, g, AQUA, [0, 13.0, TZ - 0.18]); }
[-1, 0, 1].forEach((k) => {
  const x = k * 1.6, top = k ? 15.2 : 16.0;
  if (k) limb(root, [x, 13.0, TZ], [x, 13.6, TZ], 0.2, 0.2, GOLD, 6);
  limb(root, [x, 13.2, TZ], [x, top - 0.9, TZ], 0.2, 0.18, GOLD, 6);
  spike(root, [x, top - 0.95, TZ], [0, 1, 0], 1.0, 0.36, GOLD, 4); // prong point
  spike(root, [x - (k >= 0 ? 0.15 : -0.15), top - 0.9, TZ], [k >= 0 ? -1 : 1, -1.2, 0], 0.55, 0.13, GOLD2, 4); // barb
  if (!k) spike(root, [x + 0.15, top - 0.9, TZ], [1, -1.2, 0], 0.55, 0.13, GOLD2, 4);
  put(GA, ball(0.16, 0), AQUA, [x, top - 1.25, TZ - 0.18]);
});

// ---------- THE GREAT FINS spreading from the console ----------
[-1, 1].forEach((sd) => {
  const R = [sd * 3.95, 6.0, -5.9];
  const NR = 7, tips = [];
  for (let k = 0; k < NR; k++) {
    const a = (-18 + k * 16) * Math.PI / 180, L = 3.4 + Math.sin(k / (NR - 1) * Math.PI) * 1.75 + k * 0.15;
    tips.push([Math.cos(a) * L, Math.sin(a) * L]);
  }
  // the webbed membrane: a scalloped outline (dips between the ribs) extruded thin
  const sh = new T.Shape();
  sh.moveTo(0, 0.2);
  tips.forEach((t, k) => {
    sh.lineTo(sd * t[0], t[1]);
    if (k < NR - 1) { const n = tips[k + 1]; sh.lineTo(sd * (t[0] + n[0]) * 0.42, (t[1] + n[1]) * 0.42); }
  });
  sh.lineTo(0, -0.2);
  const g = new T.ExtrudeGeometry(sh, { depth: 0.18, bevelEnabled: false });
  g.translate(0, 0, -0.09);
  put(root, g, TEAL2, R, [0, -sd * 0.35, 0]);
  // gold ribs + glowing tips (in the same swept plane)
  const sw = (u, v) => [R[0] + sd * u * Math.cos(0.35), R[1] + v, R[2] + u * Math.sin(0.35)];
  tips.forEach((t, k) => {
    limb(root, sw(0, 0), sw(t[0] * 0.98, t[1] * 0.98), 0.16, 0.07, GOLD, 5);
    put(k % 2 ? GA : GB, ball(0.17, 0), k % 2 ? AQUA : PGLOW, sw(t[0] * 1.0, t[1] * 1.0));
  });
  put(root, ball(0.65, 1), GOLD, R); // fin root boss
  put(GB, ball(0.3, 1), PGLOW, [R[0], R[1], R[2] - 0.55]);
});

// ---------- THE WAVE ARCH over the back of the belt ----------
const AZ = 4.6, ACY = 5.8, AXX = 4.75, AYY = 4.2, NV = 14;
const WAVE = [SEA2, SEA, SEA, TEAL, TEAL, TEAL2, TEAL2];
[-1, 1].forEach((sd) => {
  put(root, box(1.8, 0.6, 1.8), SEA2, [sd * AXX, 0.3, AZ]);
  put(root, box(1.2, 5.6, 1.2), SEA, [sd * AXX, 3.4, AZ]);
  put(GA, box(0.1, 4.6, 0.36), AQUA, [sd * (AXX - 0.61), 3.4, AZ]);
  [1.8, 3.6, 5.2].forEach((y, k) => put(k % 2 ? root : root, new T.TorusGeometry(0.48, 0.16, 4, 8, Math.PI * 1.3), TEAL2, [sd * (AXX + 0.55), y, AZ], [0, Math.PI / 2, sd * 0.4]));
  coral([sd * (AXX + 1.2), 0, AZ + 1.0], sd, 3.4, CORAL, GC, BIO, 3);
});
for (let i = 0; i < NV; i++) {
  const t0 = Math.PI - i / NV * Math.PI, t1 = Math.PI - (i + 1) / NV * Math.PI, tm = (t0 + t1) / 2;
  const p0 = [Math.cos(t0) * AXX, ACY + Math.sin(t0) * AYY], p1 = [Math.cos(t1) * AXX, ACY + Math.sin(t1) * AYY];
  const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
  const nx = -Math.sin(ang), ny = Math.cos(ang), mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
  const shade = WAVE[Math.min(6, Math.round(Math.sin(tm) * 6))];
  put(root, box(len + 0.08, 1.05, 1.25), shade, [mx, my, AZ], [0, 0, ang]);
  [-1, 1].forEach((fz) => put(GA, box(len, 0.1, 0.08), AQUA, [mx - nx * 0.45, my - ny * 0.45, AZ + fz * 0.64], [0, 0, ang]));
  // curling foam on the crest of the wave
  put(root, new T.TorusGeometry(0.5, 0.22, 4, 8, Math.PI * 1.3), FOAM, [mx + nx * 0.7, my + ny * 0.7, AZ], [0, 0, ang]);
  if (i % 2) put(GB, ball(0.14, 0), PGLOW, [mx + nx * 0.62, my + ny * 0.62, AZ + 0.66]);
}
// the giant clam on the crest, open, holding a glowing pearl
const CY = ACY + AYY + 0.5;
put(root, box(2.2, 0.4, 1.4), GOLD2, [0, CY + 0.05, AZ]);
put(root, new T.CylinderGeometry(1.8, 1.8, 0.3, 12, 1, false, -Math.PI / 2, Math.PI), SHELL, [0, CY + 0.35, AZ - 0.1]); // lower shell (flat half disc, opening to the runner)
for (let k = 0; k < 7; k++) { // ridges on the upper shell, fanned up behind the pearl
  const a = Math.PI * (0.1 + k * 0.8 / 6);
  limb(root, [0, CY + 0.5, AZ - 0.9], [Math.cos(a) * 2.15, CY + 0.5 + Math.sin(a) * 2.15, AZ - 0.9], 0.24, 0.16, k % 2 ? SHELL : SHELL2, 5);
}
put(root, new T.CylinderGeometry(2.25, 2.25, 0.22, 12, 1, false, -Math.PI / 2, Math.PI), SHELL2, [0, CY + 0.5, AZ - 1.1], [-Math.PI / 2, 0, 0]);
put(GB, ball(0.95, 2), PGLOW, [0, CY + 1.45, AZ + 0.1]); // THE PEARL
put(GA, new T.TorusGeometry(1.35, 0.06, 3, 18), AQUA, [0, CY + 1.45, AZ + 0.1], [0.4, 0, 0]);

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
[-1, 1].forEach((sd) => fx('body', [sd * 3.6, 3.6, 3.4], 'bubbles', { color: 0xbff4ff, color2: 0xffffff, rate: 6 }));
fx('body', [0, CY + 1.45, AZ + 0.1], 'glitter', { color: 0xffe0f4, color2: 0x5ff8ff, rate: 10, light: 6 });
fx('body', [0, 14.4, TZ], 'stars', { color: 0x5ff8ff, color2: 0xffffff, rate: 6, light: 5 });
// ==== MODEL END
