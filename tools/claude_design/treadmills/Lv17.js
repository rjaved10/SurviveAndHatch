// META {"name":"Treadmill Lv17 Inferno","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#ff6a1a","bg":"#1a0806","cam":[16,11,19],"look":[0,5.5,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV17 INFERNO: an obsidian machine cracked open on a river of lava. Jagged black pods split by glowing
// zig-zag lava seams with rows of obsidian spikes leaning out, a giant horned DEMON SKULL glaring over the console
// (molten eye slits, fanged jaw spilling lava, ram horns curling out with burning rings), a jagged obsidian arch over
// the back of the belt with lava running down its inner edge and a crown of molten-cored spikes, and four flame jets
// roaring out the back. fx: flames from the jets (2), embers rising off the skull, smoke off the arch crown.
const OBS = S(0x1d171f), OBS2 = S(0x2e2430), OBS3 = S(0x4a3640), ROCK = S(0x3a2622), MAGMA = S(0x7a200e),
  BONE = S(0xd6c6a4), BONE2 = S(0xa8946e), STEEL = S(0x5a5058);
const GA = joint('GlowA', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const GB = joint('GlowB', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const GC = joint('GlowC', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const LAVA = G(0xff6a1a), HOT = G(0xffd23a), RED = G(0xff2a12);
const TILT = -0.349;
const seg = (parent, a, b, w, h, mat) => { // a flat bar from a to b (for zig-zag seams), w = thickness across, h = height
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d);
  const m = put(parent, box(w, h, L), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), V(d[0], d[1], d[2]).normalize());
  return m;
};
const shard = (parent, p, h, r, mat, rot) => { const g = new T.OctahedronGeometry(r, 0); g.scale(1, h / (2 * r), 0.8); return put(parent, g, mat, p, rot); };

// ---------- CHASSIS ----------
put(root, box(5.0, 0.7, 11.8), OBS, [0, 0.35, 0]); // deck under the belt
[-5.75, 5.75].forEach((z) => limb(root, [-2.45, 0.46, z], [2.45, 0.46, z], 0.42, 0.42, STEEL, 8));
[-1, 1].forEach((sd) => {
  const x = sd * 3.42;
  put(root, box(1.75, 1.8, 12.6), OBS2, [x, 0.9, 0.1]); // obsidian pod
  limb(root, [sd * 3.98, 1.7, -6.2], [sd * 3.98, 1.7, 6.4], 0.5, 0.5, OBS2, 6);
  put(root, box(1.35, 0.26, 12.4), OBS3, [sd * 3.2, 1.9, 0.1]);
  put(GA, box(0.2, 0.1, 12.0), LAVA, [sd * 2.62, 2.05, 0.1]); // lava edge along the belt
  put(root, box(0.14, 1.5, 12.4), ROCK, [sd * 4.5, 0.85, 0.1]); // rough rock skin on the outside
  // zig-zag lava seam down the side (hot core + lava rim)
  let prev = null;
  for (let k = 0; k <= 10; k++) {
    const pnt = [sd * 4.6, k % 2 ? 1.3 : 0.45, -5.6 + k * 1.16];
    if (prev) { seg(GA, prev, pnt, 0.07, 0.26, LAVA); seg(GB, [prev[0] + sd * 0.04, prev[1], prev[2]], [pnt[0] + sd * 0.04, pnt[1], pnt[2]], 0.05, 0.1, HOT); }
    prev = pnt;
  }
  // obsidian spikes leaning out along the pod, molten at the root
  for (let k = 0; k < 6; k++) {
    const z = -3.8 + k * 1.75, h = 1.9 + (k % 2) * 1.0;
    spike(root, [sd * 4.0, 2.0, z], [sd * 0.55, 1, 0.15], h, 0.46, k % 2 ? OBS : OBS3, 4);
    put(GA, ball(0.24, 0), LAVA, [sd * 4.02, 2.05, z]);
  }
  // console tower: stacked jagged blocks with a lava core window
  put(root, box(1.25, 6.4, 1.7), OBS2, [sd * 3.3, 3.2, -5.35]);
  put(root, box(1.4, 0.5, 1.85), OBS3, [sd * 3.33, 2.0, -5.35], [0, 0, sd * 0.05]);
  put(root, box(1.4, 0.5, 1.85), OBS3, [sd * 3.33, 4.6, -5.35], [0, 0, -sd * 0.05]);
  put(GA, box(0.1, 1.6, 0.9), LAVA, [sd * 3.95, 3.3, -5.35]);
  put(GB, box(0.12, 0.8, 0.4), HOT, [sd * 3.97, 3.3, -5.35]);
  spike(root, [sd * 3.6, 6.4, -5.35], [sd * 0.4, 1, 0], 1.4, 0.45, OBS3, 4);
  // bone handlebar
  limb(root, [sd * 2.8, 4.6, -4.75], [sd * 2.8, 4.6, -2.1], 0.15, 0.15, BONE2, 6);
  limb(root, [sd * 2.8, 2.0, -2.6], [sd * 2.8, 4.6, -2.6], 0.13, 0.13, BONE2, 6);
  put(root, blob(0.2, 0.2, 0.7, 1), OBS3, [sd * 2.82, 4.6, -2.3]);
  // FLAME JETS out the back (two per side)
  [-0.42, 0.42].forEach((dy) => {
    const y = 1.15 + dy;
    limb(root, [x, y, 6.1], [x, y, 7.4], 0.42, 0.5, OBS3, 7);
    put(root, new T.TorusGeometry(0.5, 0.09, 4, 9), MAGMA, [x, y, 7.4]);
    put(GA, new T.CylinderGeometry(0.4, 0.4, 0.06, 8), LAVA, [x, y, 7.44], [Math.PI / 2, 0, 0]);
    spike(GB, [x, y, 7.4], [0, 0, 1], 0.9, 0.3, HOT, 6);
  });
});
put(root, box(7.6, 1.4, 1.2), OBS2, [0, 0.7, -6.6]); // nose
put(root, box(7.2, 0.3, 1.0), OBS3, [0, 1.5, -6.6]);
for (let k = 0; k < 5; k++) spike(root, [-2.4 + k * 1.2, 0.7, -7.2], [0, 0, -1], 0.7, 0.28, OBS3, 4); // nose fangs
put(GA, box(6.0, 0.12, 0.08), LAVA, [0, 1.25, -7.24]);
put(root, box(7.4, 0.8, 0.9), OBS2, [0, 0.4, 6.85]); // rear bumper
put(GC, box(1.0, 0.28, 0.08), RED, [-1.6, 0.45, 7.32]); put(GC, box(1.0, 0.28, 0.08), RED, [1.6, 0.45, 7.32]);
put(root, box(4.8, 3.0, 1.2), OBS2, [0, 2.2, -5.25]); // dash
put(GA, box(3.6, 0.12, 0.08), LAVA, [0, 1.6, -4.62]);
put(root, box(5.8, 4.0, 0.6), OBS, [0, 5.27, -4.96], [TILT, 0, 0]); // SCREEN HOUSING
put(root, box(6.4, 4.6, 0.4), OBS3, [0, 5.15, -5.3], [TILT, 0, 0]);
[-1, 1].forEach((sd) => put(GA, box(0.12, 4.3, 0.12), LAVA, [sd * 3.05, 5.2, -5.05], [TILT, 0, 0]));
put(root, box(7.6, 0.8, 1.6), OBS2, [0, 7.65, -5.95]); // top cap
put(GA, box(6.0, 0.12, 0.1), LAVA, [0, 7.4, -5.15]);
// lava falling down the back of the console (seen from the -Z side)
[-1.6, 0, 1.6].forEach((x, k) => {
  put(GA, box(0.5, 5.6, 0.12), LAVA, [x, 4.6, -6.14]);
  put(GB, box(0.2, 5.2, 0.12), HOT, [x, 4.7, -6.24]);
  put(GA, flat(0.6, 0.18, 0.45, 1), LAVA, [x, 0.12, -7.5 + (k === 1 ? 0 : 0.2)]);
});
put(root, box(4.6, 6.0, 0.2), ROCK, [0, 4.4, -5.98]);

// ---------- THE DEMON SKULL looming over the console (above y 8.4, so it may lean out over the belt's front) ----------
const DK = P(0x120808);
put(root, blob(2.2, 1.85, 1.95, 1), BONE, [0, 10.45, -5.7]); // cranium
put(root, blob(1.7, 1.0, 1.2, 1), BONE, [0, 9.45, -4.6]); // muzzle
[-1, 0, 1].forEach((x, k) => spike(root, [x * 0.9, 11.9 - Math.abs(x) * 0.3, -5.9 - (k === 1 ? 0.3 : 0)], [x * 0.3, 1, -0.3], k === 1 ? 1.6 : 1.1, 0.34, OBS3, 4)); // crest
[-1, 1].forEach((sd) => {
  put(root, box(1.9, 0.55, 0.9), BONE2, [sd * 0.9, 11.05, -3.95], [0.2, 0, sd * 0.3]); // angry brow plate
  put(root, blob(0.66, 0.44, 0.3, 1), DK, [sd * 0.85, 10.38, -3.82], [0, 0, sd * 0.3]); // socket
  put(GB, box(0.86, 0.16, 0.1), HOT, [sd * 0.85, 10.36, -3.6], [0, 0, sd * 0.3]); // molten slit
  put(GC, box(1.06, 0.3, 0.06), RED, [sd * 0.85, 10.36, -3.66], [0, 0, sd * 0.3]);
  put(root, blob(0.5, 0.6, 0.8, 1), BONE2, [sd * 1.75, 9.6, -4.9]); // cheekbone
  spike(root, [sd * 2.05, 9.4, -4.7], [sd * 1, -0.5, 0.5], 1.0, 0.24, BONE2, 4); // cheek spur
});
put(root, box(0.5, 0.5, 0.3), DK, [0, 9.75, -3.7], [0, 0, 0.785]); // nose
put(root, box(2.4, 0.4, 1.0), BONE2, [0, 9.0, -4.35]); // upper teeth bar
[-0.9, -0.45, 0, 0.45, 0.9].forEach((x, k) => spike(root, [x, 8.95, -3.98], [0, -1, 0], k % 2 ? 0.3 : 0.42, 0.13, BONE, 4));
put(GA, box(1.9, 0.6, 1.0), LAVA, [0, 8.62, -4.95]); // molten throat
put(GB, box(1.1, 0.4, 0.6), HOT, [0, 8.66, -4.6]);
put(root, box(2.4, 0.42, 1.4), BONE2, [0, 8.12, -5.25]); // lower jaw
[-0.8, 0, 0.8].forEach((x) => spike(root, [x, 8.3, -4.72], [0, 1, 0], 0.4, 0.13, BONE, 4));
// RAM HORNS curling out of the temples, burning rings round them
[-1, 1].forEach((sd) => {
  const pts = curvePts([[sd * 1.8, 11.2, -6.0], [sd * 3.8, 12.0, -6.6], [sd * 6.0, 11.2, -6.2], [sd * 7.2, 12.8, -5.6], [sd * 6.7, 14.8, -5.0], [sd * 5.3, 15.4, -4.8]], 12);
  chain(root, pts, 0.85, 0.12, OBS3, 6);
  [3, 6, 9].forEach((k) => put(GA, new T.TorusGeometry(0.7 - k * 0.045, 0.09, 4, 10), LAVA, pts[k], [0, Math.PI / 2, 0]));
  spike(GB, pts[pts.length - 1], [-sd * 0.8, 0.3, 0.3], 0.5, 0.12, HOT, 4);
  chain(root, curvePts([[sd * 1.3, 11.8, -6.6], [sd * 2.3, 13.2, -7.2], [sd * 2.7, 14.4, -7.8]], 5), 0.45, 0.06, OBS2, 5);
});

// ---------- HELLFIRE BRAZIERS on the rear corners ----------
[-1, 1].forEach((sd) => {
  const x = sd * 6.6, z = 6.2;
  put(root, box(2.0, 0.6, 2.0), ROCK, [x, 0.3, z]);
  put(root, new T.CylinderGeometry(0.62, 0.8, 3.6, 6), OBS2, [x, 2.4, z]);
  [1.4, 3.0].forEach((y) => put(GA, new T.TorusGeometry(0.72, 0.07, 4, 10), LAVA, [x, y, z], [Math.PI / 2, 0, 0]));
  put(root, new T.CylinderGeometry(1.25, 0.7, 0.9, 7), OBS3, [x, 4.6, z]); // bowl
  for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; spike(root, [x + Math.cos(a) * 1.1, 4.95, z + Math.sin(a) * 1.1], [Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5], 0.7, 0.18, OBS, 4); }
  put(GA, blob(1.0, 0.3, 1.0, 1), LAVA, [x, 5.05, z]);
  spike(GA, [x, 5.0, z], [0, 1, 0], 2.6, 0.85, LAVA, 6); // the flame
  spike(GA, [x + 0.5, 5.0, z - 0.3], [0.25, 1, 0], 1.6, 0.45, LAVA, 5);
  spike(GA, [x - 0.45, 5.0, z + 0.35], [-0.25, 1, 0.1], 1.4, 0.4, LAVA, 5);
  spike(GB, [x, 5.0, z], [0, 1, 0], 1.7, 0.5, HOT, 6);
  // a chain of obsidian links tying the brazier to the arch foot
  chain(root, [[x - sd * 0.6, 3.2, z - 0.4], [sd * 5.6, 2.6, 5.0], [sd * 5.3, 3.2, 4.6]], 0.14, 0.14, STEEL, 4);
});

// ---------- THE JAGGED ARCH over the back of the belt ----------
const AZ = 4.6, ACY = 5.8, AXX = 4.75, AYY = 4.2, NV = 14;
[-1, 1].forEach((sd) => {
  put(root, box(1.8, 0.8, 1.8), ROCK, [sd * AXX, 0.4, AZ]);
  put(root, box(1.15, 5.6, 1.15), OBS2, [sd * AXX, 3.4, AZ]);
  put(root, box(1.3, 0.5, 1.3), OBS3, [sd * AXX, 2.1, AZ], [0, sd * 0.4, 0]);
  put(root, box(1.3, 0.5, 1.3), OBS3, [sd * AXX, 4.6, AZ], [0, -sd * 0.4, 0]);
  put(GA, box(0.1, 4.4, 0.4), LAVA, [sd * (AXX - 0.58), 3.4, AZ]);
  put(GB, box(0.1, 4.0, 0.16), HOT, [sd * (AXX - 0.6), 3.4, AZ]);
  [[0.7, 1.6, 0.5], [-0.4, 2.2, -0.6], [0.2, 1.3, 1.0]].forEach(([dz, h, lean], k) => shard(root, [sd * (AXX + 0.9 + k * 0.2), h * 0.42, AZ + dz], h, 0.45, k % 2 ? OBS : OBS3, [lean * 0.3, 0, -sd * 0.3]));
});
for (let i = 0; i < NV; i++) {
  const t0 = Math.PI - i / NV * Math.PI, t1 = Math.PI - (i + 1) / NV * Math.PI, tm = (t0 + t1) / 2;
  const p0 = [Math.cos(t0) * AXX, ACY + Math.sin(t0) * AYY], p1 = [Math.cos(t1) * AXX, ACY + Math.sin(t1) * AYY];
  const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
  const nx = -Math.sin(ang), ny = Math.cos(ang), mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
  put(root, box(len + 0.1, 1.1, 1.2), i % 2 ? OBS2 : OBS, [mx + nx * 0.1, my + ny * 0.1, AZ], [0.06 * (i % 3 - 1), 0, ang]);
  [-1, 1].forEach((fz) => put(GA, box(len, 0.14, 0.08), LAVA, [mx - nx * 0.42, my - ny * 0.42, AZ + fz * 0.62], [0, 0, ang]));
  // a jagged spike on the outside of every block
  spike(root, [mx + nx * 0.6, my + ny * 0.6, AZ], [nx, ny, 0], i % 2 ? 1.0 : 1.6, 0.34, i % 2 ? OBS3 : OBS2, 4);
  // lava dripping off the inner edge (only where it stays well clear of the runner)
  const iy = my - ny * 0.55;
  if (i % 2 === 0 && (Math.abs(mx) > 2.6 || iy - 0.6 > 8.6)) spike(GA, [mx - nx * 0.5, iy, AZ], [0, -1, 0], 0.55, 0.13, LAVA, 4);
}
// crown of molten-cored spikes on top
put(root, box(2.8, 0.6, 1.5), OBS3, [0, ACY + AYY + 0.65, AZ]);
[-1, -0.5, 0, 0.5, 1].forEach((x, k) => {
  const h = 2.6 - Math.abs(x) * 1.2;
  spike(root, [x * 1.2, ACY + AYY + 0.9, AZ], [x * 0.35, 1, 0], h, 0.42, k % 2 ? OBS2 : OBS3, 4);
  spike(GB, [x * 1.2, ACY + AYY + 0.95, AZ + 0.36], [x * 0.35, 1, 0], h * 0.55, 0.14, HOT, 4);
});
put(GA, ball(0.55, 1), LAVA, [0, ACY + AYY + 0.7, AZ + 0.72]); // a molten core in the crown's base
put(GC, new T.TorusGeometry(1.7, 0.08, 4, 18), RED, [0, ACY + AYY + 1.8, AZ], [0, 0, 0]); // a burning ring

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
[-1, 1].forEach((sd) => fx('body', [sd * 6.6, 6.2, 6.2], 'flame', { color: 0xff4a12, color2: 0xffd23a, rate: 12, light: 6 }));
fx('body', [0, 11.0, -5.6], 'embers', { color: 0xff6a1a, color2: 0xffd23a, rate: 10, light: 6 });
fx('body', [0, ACY + AYY + 2.4, AZ], 'smoke', { color: 0x3a3036, color2: 0x1a1418, rate: 5 });
// ==== MODEL END
