// META {"name":"Thunderhead","rarity":"Common","egg":"Disaster","anim":"Boss","accent":"#5ff2ff","bg":"#121626","cam":[-34,16,-40],"look":[0,11,0]}
// ==== MODEL START
// STORM'S DISASTER, redesigned (owner: "make storm 100000x cooler", "everything from now on 10000x cooler"): the
// THUNDERHEAD - a living storm cloud, a towering cumulonimbus with a flat ANVIL top, made of dark navy-purple puffs
// with glowing lightning crackling in the gaps between them. Its face: a cackling MANIAC - eyes squeezed into gleeful
// glowing arcs, a huge U grin full of electricity. Three big forked bolts hang out of its belly. Round it (Spin): a
// ring of little storm clouds, each dripping a bolt and rain, and glowing sparks. Faces -Z, centre ~y 12.
const C1 = S(0x2a2f55), C2 = S(0x3b3f73), C3 = S(0x4f5590), C4 = S(0x6a72b0), BELLY = S(0x1d2140);
const BOLT = G(0xffe14a), ARC = G(0x5ff2ff), GLEE = G(0xfff27a), RAIN = G(0x9fd8ff), DARK = P(0x0a0c18), WHITE = P(0xffffff);
const BODY = bone('Body', null, [0, 12, 0]);
const SPIN = bone('Spin', null, [0, 12, 0]);
const zig = (B, a, b, n, amp, mat, r) => {
  const pts = [a];
  for (let i = 1; i < n; i++) {
    const u = i / n, s = i % 2 ? amp : -amp;
    pts.push([a[0] + (b[0] - a[0]) * u + s, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + s * 0.5]);
  }
  pts.push(b);
  for (let i = 0; i < pts.length - 1; i++) limb(B, pts[i], pts[i + 1], r, r * 0.8, mat, 4);
};
// ---- the cloud body: a dark core, layers of puffs, lighter on top, an ANVIL spreading flat across the top
put(BODY, blob(7.0, 4.6, 6.0, 1), C1, [0, 12, 0]);
for (let k = 0; k < 14; k++) { // the middle ring of puffs
  const a = k / 14 * Math.PI * 2, r = 6.2;
  if (Math.sin(a) < -0.75) continue; // (the front - its face goes there)
  put(BODY, blob(2.6, 2.2, 2.4, 1), [C2, C1, C3][k % 3], [Math.cos(a) * r, 12 + (k % 2) * 0.8, Math.sin(a) * r * 0.85]);
}
for (let k = 0; k < 10; k++) { // the upper ring, lighter
  const a = k / 10 * Math.PI * 2 + 0.3;
  put(BODY, blob(2.4, 2.0, 2.2, 1), [C3, C4][k % 2], [Math.cos(a) * 4.6, 16.0, Math.sin(a) * 3.8]);
}
put(BODY, new T.CylinderGeometry(9.5, 6.0, 1.6, 12), C4, [0, 18.6, 0.4]); // the ANVIL: flat + wide (y 17.8..19.4)
for (let k = 0; k < 12; k++) { // its rolling edge
  const a = k / 12 * Math.PI * 2;
  put(BODY, blob(1.6, 0.9, 1.5, 1), k % 2 ? C4 : C3, [Math.cos(a) * 9.2, 18.9, Math.sin(a) * 9.2 + 0.4]);
}
put(BODY, blob(6.0, 1.6, 5.0, 1), BELLY, [0, 8.2, 0]); // the dark belly underneath
// lightning crackling in the gaps between the puffs (glowing, on the surface)
[[-5.5, 13.5, -3.4, -3.0, 10.0, -4.6], [5.8, 14.2, -2.6, 3.4, 10.6, -4.4], [-6.4, 12.4, 2.4, -4.2, 15.6, 3.8], [6.0, 11.4, 2.8, 3.0, 15.0, 4.2], [0, 16.6, 3.8, 0, 13.0, 5.4]]
  .forEach(([x1, y1, z1, x2, y2, z2], i) => zig(BODY, [x1, y1, z1], [x2, y2, z2], 4, 0.35, i % 2 ? ARC : BOLT, 0.14));
// ---- the FACE: a big lighter puff on the front, the maniac face on it
put(BODY, blob(5.2, 3.8, 1.8, 1), C3, [0, 12.2, -5.4]); // front face z ~-7.2
const F = (x, y, d) => { // the face puff's surface at (x, y), d out from it
  const q = 1 - (x / 5.2) ** 2 - ((y - 12.2) / 3.8) ** 2;
  return [x, y, -5.4 - 1.8 * Math.sqrt(Math.max(q, 0.02)) - d];
};
// gleeful eyes squeezed shut into arcs (^ ^): two glowing bars each, tilted into a peak
[-1, 1].forEach((sd) => {
  const cx = sd * 1.7, cy = 13.6;
  put(BODY, box(1.2, 0.3, 0.4), GLEE, F(cx - 0.42, cy - 0.05, 0.1), [0, 0, 0.55]);
  put(BODY, box(1.2, 0.3, 0.4), GLEE, F(cx + 0.42, cy - 0.05, 0.1), [0, 0, -0.55]);
  put(BODY, box(1.3, 0.2, 0.3), DARK, F(cx, cy + 0.95, 0.05), [0, 0, sd * -0.25]); // a brow, raised high (glee)
});
// the huge U grin: a dark mouth along a smile curve, glowing electricity inside, a row of teeth along its top
for (let k = 0; k < 9; k++) {
  const x = -2.4 + k * 0.6, y = 10.9 + x * x * 0.17;
  put(BODY, box(0.66, 1.0, 0.3), DARK, F(x, y, 0.05));
  put(BODY, box(0.5, 0.35, 0.3), BOLT, F(x, y - 0.18, 0.12));
  if (k > 0 && k < 8) put(BODY, box(0.42, 0.3, 0.3), WHITE, F(x, y + 0.36, 0.14));
}
// ---- three big forked bolts hanging out of its belly
[[-3.0, -0.6], [0.4, 0.6], [3.2, -0.2]].forEach(([x, z], i) => {
  zig(BODY, [x, 7.0, z], [x + (i - 1) * 0.6, 1.2, z - 0.4], 5, 0.5, BOLT, 0.24);
  zig(BODY, [x + 0.3, 4.2, z], [x + 1.4, 2.0, z - 0.2], 2, 0.3, BOLT, 0.14); // its fork
});

// ---- SPIN: a ring of little storm clouds, each dripping a bolt + rain, sparks between them
for (let k = 0; k < 6; k++) {
  const a = k / 6 * Math.PI * 2, r = 12.5, y = 13 + (k % 2) * 2;
  const c = [Math.cos(a) * r, y, Math.sin(a) * r];
  put(SPIN, blob(1.9, 1.2, 1.7, 1), C2, c);
  put(SPIN, blob(1.3, 1.0, 1.2, 1), C3, [c[0] + Math.cos(a + 1.57) * 1.5, c[1] + 0.5, c[2] + Math.sin(a + 1.57) * 1.5]);
  zig(SPIN, [c[0], c[1] - 1.0, c[2]], [c[0] + 0.4, c[1] - 6.0, c[2]], 3, 0.35, k % 2 ? ARC : BOLT, 0.16);
  for (let j = 0; j < 4; j++) put(SPIN, box(0.08, 1.2, 0.08), RAIN, [c[0] + (j - 1.5) * 0.6, c[1] - 2.2 - (j % 2) * 0.8, c[2] + (j % 2 ? 0.4 : -0.4)]);
}
for (let k = 0; k < 10; k++) {
  const a = k / 10 * Math.PI * 2 + 0.3;
  put(SPIN, ball(0.25, 1), k % 2 ? ARC : BOLT, [Math.cos(a) * 9.5, 9 + (k * 7) % 9, Math.sin(a) * 9.5]);
}
anim('Idle', { dur: 2, loop: true, keys: [{ t: 0, e: 'l', b: { Spin: [0, 0, 0] } }, { t: 1, e: 'l', b: { Spin: [0, 180, 0] } }] });
// ==== MODEL END
