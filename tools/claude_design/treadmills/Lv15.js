// META {"name":"Treadmill Lv15 Galaxy","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#58f0ff","bg":"#0c0826","cam":[14,10,17],"look":[0,4.5,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV15 GALAXY: a deep-space machine. Indigo hull with nebula side panels set with glowing stars, cyan
// running lights, a ringed orange planet riding on the console with a magenta ring and a cyan outer ring, little
// moons on the console towers, violet crystal clusters growing off the rear pods, twin cyan ion thrusters out the
// back, and the HALO: a tall starry arch over the back of the belt traced in cyan with orbiting moons and a big
// glowing star wrapped in a halo ring on top. fx: stars off the halo star, glitter round the planet.
const SP = S(0x23196e), SP2 = S(0x130d3a), SP3 = S(0x3c2aa0), NEB = S(0x5a2a9a), NEB2 = S(0x2a4fb0),
  STEEL = S(0x8a90b8), CRY = S(0x6a58f0), CRY2 = S(0x9a7cff), PLAN = S(0xff8a3a), PLAN2 = S(0xc8502a), PLAN3 = S(0xffc27a),
  MOON = S(0xb8bcd8);
const GA = joint('GlowA', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const GB = joint('GlowB', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const GC = joint('GlowC', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const CYAN = G(0x58f0ff), MAG = G(0xff58d8), STAR = G(0xfff0a0);
const TILT = -0.349; // the screen's tilt about X
const starG = (parent, c, r, mat) => { // a glowing 3D star: 6 long spikes + a core
  put(parent, ball(r * 0.4, 1), mat, c);
  [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach((d) => spike(parent, c, d, r * (d[2] ? 0.6 : 1), r * 0.22, mat, 4));
};
const gemS = (parent, p, r, mat) => { const g = new T.OctahedronGeometry(r, 0); put(parent, g, mat, p); };

// ---------- CHASSIS ----------
put(root, box(5.0, 0.7, 11.8), SP2, [0, 0.35, 0]); // deck under the belt
[-5.75, 5.75].forEach((z) => limb(root, [-2.45, 0.46, z], [2.45, 0.46, z], 0.42, 0.42, STEEL, 8)); // belt rollers
[-1, 1].forEach((sd) => {
  const x = sd * 3.4;
  put(root, box(1.7, 1.5, 12.6), SP, [x, 0.75, 0.1]); // side pod
  limb(root, [sd * 3.95, 1.45, -6.2], [sd * 3.95, 1.45, 6.4], 0.5, 0.5, SP, 8); // rounded outer top edge
  put(root, box(1.3, 0.24, 12.4), SP3, [sd * 3.15, 1.6, 0.1]); // pod top plate
  put(GA, box(0.22, 0.1, 12.0), CYAN, [sd * 2.62, 1.74, 0.1]); // cyan running light
  put(root, box(0.14, 0.9, 12.2), SP2, [sd * 4.47, 0.6, 0.1]); // dark side band
  // nebula side panels with glowing stars
  [-3.6, 0.2, 4.0].forEach((z, k) => {
    put(root, box(0.1, 0.7, 2.8), k % 2 ? NEB2 : NEB, [sd * 4.55, 0.65, z]);
    [[-0.9, 0.12], [0.1, -0.15], [0.85, 0.2]].forEach(([dz, dy], j) => gemS(GC, [sd * 4.64, 0.65 + dy, z + dz], j === 1 ? 0.17 : 0.12, STAR));
  });
  // console tower with a moon on top
  put(root, box(1.25, 6.3, 1.7), SP, [sd * 3.3, 3.15, -5.35]);
  put(root, box(1.3, 0.3, 1.85), SP3, [sd * 3.32, 6.42, -5.35]);
  put(GA, box(0.1, 5.2, 0.14), CYAN, [sd * 3.95, 3.4, -4.52]); // tower edge light
  limb(root, [sd * 3.3, 6.55, -5.35], [sd * 3.3, 7.05, -5.35], 0.14, 0.18, STEEL, 6);
  put(root, ball(0.55, 1), MOON, [sd * 3.3, 7.55, -5.35]);
  put(root, flat(0.2, 0.06, 0.2, 0), SP2, [sd * (3.3 + 0.25), 7.8, -5.0]);
  put(GB, new T.TorusGeometry(0.85, 0.05, 3, 14), MAG, [sd * 3.3, 7.55, -5.35], [1.2, 0, sd * 0.4]);
  // handlebar
  limb(root, [sd * 2.8, 4.6, -4.75], [sd * 2.8, 4.6, -2.1], 0.15, 0.15, STEEL, 6);
  limb(root, [sd * 2.8, 1.7, -2.6], [sd * 2.8, 4.6, -2.6], 0.13, 0.13, STEEL, 6);
  put(root, blob(0.2, 0.2, 0.7, 1), SP2, [sd * 2.82, 4.6, -2.3]);
  // ion thruster out the back
  limb(root, [x, 1.0, 6.2], [x, 1.0, 7.3], 0.6, 0.72, STEEL, 8);
  put(root, new T.TorusGeometry(0.66, 0.1, 4, 10), SP3, [x, 1.0, 7.3]);
  put(GA, new T.CylinderGeometry(0.5, 0.5, 0.06, 10), CYAN, [x, 1.0, 7.32], [Math.PI / 2, 0, 0]);
  // crystal cluster on the rear of the pod (leaning outward, away from the belt)
  [[3.3, 1.8, 2.6, 1.6], [3.6, 1.8, 3.4, 2.4], [3.2, 1.8, 4.1, 1.3]].forEach(([cx, cy, cz, h], k) => {
    const g = new T.OctahedronGeometry(0.42, 0); g.scale(1, h / 0.84, 1);
    const m = put(root, g, k === 1 ? CRY2 : CRY, [sd * (cx + 0.15 * k), cy + h * 0.4, cz], [0.15 * (k - 1), 0, -sd * (0.2 + k * 0.1)]);
    gemS(GA, [sd * (cx + 0.15 * k + h * 0.42 * Math.sin(0.2 + k * 0.1)), cy + h * 0.82, cz], 0.14, CYAN);
  });
});
put(root, box(7.6, 1.3, 1.2), SP, [0, 0.65, -6.6]); // nose
put(root, box(7.0, 0.3, 1.0), SP3, [0, 1.42, -6.6]);
put(GB, box(5.0, 0.16, 0.08), MAG, [0, 0.9, -7.22]);
put(root, box(7.4, 0.8, 0.9), SP2, [0, 0.4, 6.85]); // rear bumper
[-1, 1].forEach((sd) => put(GB, box(1.0, 0.28, 0.08), MAG, [sd * 1.6, 0.45, 7.32])); // tail lights
put(root, box(4.8, 3.0, 1.2), SP2, [0, 2.2, -5.25]); // dash under the screen
put(GA, box(3.6, 0.12, 0.08), CYAN, [0, 1.6, -4.62]);
put(root, box(5.8, 4.0, 0.6), SP2, [0, 5.27, -4.96], [TILT, 0, 0]); // SCREEN HOUSING
put(root, box(6.4, 4.6, 0.4), SP3, [0, 5.15, -5.3], [TILT, 0, 0]); // back bezel
[-1, 1].forEach((sd) => put(GA, box(0.12, 4.2, 0.12), CYAN, [sd * 3.05, 5.2, -5.05], [TILT, 0, 0]));
put(root, box(7.4, 0.8, 1.4), SP, [0, 7.65, -5.95]); // top cap
put(GA, box(6.0, 0.12, 0.1), CYAN, [0, 7.4, -5.22]);

// ---------- THE PLANET on the console ----------
limb(root, [0, 8.0, -5.95], [0, 8.6, -5.95], 0.32, 0.5, STEEL, 8);
put(root, ball(1.4, 2), PLAN, [0, 9.75, -5.95]);
put(root, new T.CylinderGeometry(1.33, 1.38, 0.32, 14), PLAN2, [0, 10.15, -5.95]);
put(root, new T.CylinderGeometry(1.38, 1.33, 0.26, 14), PLAN3, [0, 9.35, -5.95]);
put(root, flat(0.4, 0.3, 0.12, 1), PLAN2, [0.5, 9.9, -4.6]); // a crater-spot facing the runner
put(GB, new T.TorusGeometry(2.25, 0.13, 4, 26), MAG, [0, 9.75, -5.95], [Math.PI / 2 - 0.35, 0, 0.22]);
put(GA, new T.TorusGeometry(2.7, 0.06, 3, 28), CYAN, [0, 9.75, -5.95], [Math.PI / 2 - 0.35, 0, 0.22]);

// ---------- THE HALO ARCH over the back of the belt ----------
const AZ = 5.0, ACY = 5.8, AXX = 4.75, AYY = 4.1, NV = 14;
[-1, 1].forEach((sd) => {
  put(root, box(1.4, 0.5, 1.5), SP2, [sd * AXX, 0.25, AZ]);
  put(root, box(1.0, 5.6, 1.0), SP, [sd * AXX, 3.1, AZ]);
  put(GA, box(0.1, 4.6, 0.1), CYAN, [sd * (AXX - 0.52), 3.4, AZ - 0.46]);
  put(GA, box(0.1, 4.6, 0.1), CYAN, [sd * (AXX - 0.52), 3.4, AZ + 0.46]);
  gemS(GC, [sd * (AXX + 0.53), 2.2, AZ], 0.22, STAR);
  gemS(GB, [sd * (AXX + 0.53), 3.8, AZ], 0.2, MAG);
});
for (let i = 0; i < NV; i++) {
  const t0 = Math.PI - i / NV * Math.PI, t1 = Math.PI - (i + 1) / NV * Math.PI, tm = (t0 + t1) / 2;
  const p0 = [Math.cos(t0) * AXX, ACY + Math.sin(t0) * AYY], p1 = [Math.cos(t1) * AXX, ACY + Math.sin(t1) * AYY];
  const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
  const nx = -Math.sin(ang), ny = Math.cos(ang);
  const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
  put(root, box(len + 0.08, 1.0, 1.0), i % 2 ? SP3 : SP, [mx, my, AZ], [0, 0, ang]);
  [-1, 1].forEach((fz) => put(GA, box(len, 0.1, 0.08), CYAN, [mx - nx * 0.42, my - ny * 0.42, AZ + fz * 0.52], [0, 0, ang]));
  if (i % 3 === 1) { // moons riding the outside of the arch
    const m = [Math.cos(tm) * (AXX + 0.75), ACY + Math.sin(tm) * (AYY + 0.75)];
    put(root, ball(0.36, 1), i % 2 ? MOON : PLAN3, [m[0], m[1], AZ]);
  }
  if (i % 3 === 2) gemS(GC, [Math.cos(tm) * (AXX + 0.6), ACY + Math.sin(tm) * (AYY + 0.6), AZ], 0.22, STAR);
}
// the halo star on the crown of the arch
put(root, box(1.8, 0.5, 1.2), SP3, [0, ACY + AYY + 1.15, AZ]);
limb(root, [0, ACY + AYY + 1.3, AZ], [0, ACY + AYY + 1.7, AZ], 0.25, 0.25, SP3, 6);
starG(GC, [0, ACY + AYY + 2.1, AZ], 1.35, STAR);
put(GB, new T.TorusGeometry(2.0, 0.12, 4, 24), MAG, [0, ACY + AYY + 2.1, AZ], [0, 0, 0]);
put(GA, new T.TorusGeometry(2.5, 0.07, 3, 26), CYAN, [0, ACY + AYY + 2.1, AZ], [0.5, 0, 0]);

// outer ring of the halo arch: a thinner lavender band, tied on with struts, studded with stars
const AO = 0.95;
for (let i = 0; i < NV; i++) {
  const t0 = Math.PI - i / NV * Math.PI, t1 = Math.PI - (i + 1) / NV * Math.PI, tm = (t0 + t1) / 2;
  const p0 = [Math.cos(t0) * (AXX + AO), ACY + Math.sin(t0) * (AYY + AO)], p1 = [Math.cos(t1) * (AXX + AO), ACY + Math.sin(t1) * (AYY + AO)];
  const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
  put(root, box(len + 0.06, 0.42, 0.62), i % 2 ? CRY : CRY2, [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, AZ], [0, 0, ang]);
  [-1, 1].forEach((fz) => put(GB, box(len, 0.08, 0.06), MAG, [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, AZ + fz * 0.33], [0, 0, ang]));
}
[-1, 1].forEach((sd) => put(root, box(0.62, ACY - 0.4, 0.62), CRY, [sd * (AXX + AO), (ACY + 0.4) / 2 + 0.2, AZ]));
// galaxy spiral on the back of the console (seen from the -Z side)
{
  const n = [0, Math.sin(0.349), Math.cos(0.349)], up = [0, Math.cos(0.349), -Math.sin(0.349)];
  const c = [0, 5.0, -5.62];
  const at = (a, b, f) => [a, c[1] + b * up[1] + f * n[1], c[2] + b * up[2] + f * n[2]];
  put(root, new T.CylinderGeometry(1.75, 1.75, 0.16, 16), SP2, at(0, 0, 0), [Math.PI / 2 + TILT, 0, 0]);
  put(GC, ball(0.38, 1), STAR, at(0, 0, -0.12));
  for (let arm = 0; arm < 2; arm++) for (let k = 0; k < 8; k++) {
    const r = 0.45 + k * 0.16, a = arm * Math.PI + k * 0.55;
    put(k % 2 ? GA : GB, box(0.2 - k * 0.012, 0.2 - k * 0.012, 0.1), k % 2 ? CYAN : MAG, at(Math.cos(a) * r, Math.sin(a) * r, -0.12));
  }
}
// swept star-fins on the console towers
[-1, 1].forEach((sd) => [0, 1].forEach((k) => {
  const y = 4.6 + k * 1.3, L = 2.0 - k * 0.5;
  put(root, box(L, 0.6, 0.7), k ? SP3 : SP, [sd * (3.9 + L / 2 - 0.2), y + L * 0.18, -5.6], [0, 0, sd * 0.38]);
  put(GA, box(L * 0.9, 0.08, 0.84), CYAN, [sd * (3.9 + L / 2 - 0.2), y + L * 0.18 + 0.33, -5.6], [0, 0, sd * 0.38]);
  gemS(GC, [sd * (3.9 + L - 0.15), y + L * 0.36 + 0.05, -5.6], 0.2, STAR);
}));
// big crystal spires at the arch feet
[-1, 1].forEach((sd) => [[0.0, 4.2, 0.5], [0.6, 2.8, -0.7], [-0.4, 2.2, 0.9]].forEach(([dz, h, lean], k) => {
  const g = new T.OctahedronGeometry(0.55, 0); g.scale(1, h / 1.1, 1);
  put(root, g, k ? CRY : CRY2, [sd * (AXX + 1.6 + k * 0.25), h * 0.45, AZ + 1.4 + dz], [lean * 0.3, 0, -sd * (0.25 + k * 0.15)]);
  gemS(GA, [sd * (AXX + 1.6 + k * 0.25 + h * 0.45 * Math.sin(0.25 + k * 0.15)), h * 0.88, AZ + 1.4 + dz + lean * 0.3 * h * 0.4], 0.16, CYAN);
}));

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
fx('body', [0, ACY + AYY + 2.1, AZ], 'stars', { color: 0xfff0a0, color2: 0x58f0ff, rate: 6, light: 6 });
fx('body', [0, 9.75, -5.95], 'glitter', { color: 0xff58d8, color2: 0x58f0ff, rate: 8 });
// ==== MODEL END
