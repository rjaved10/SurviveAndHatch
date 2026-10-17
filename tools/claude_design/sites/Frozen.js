// META {"name":"Frozen Emergence","rarity":"Site","egg":"Frozen","anim":"Site","accent":"#5fd8ff","bg":"#0e1a2a","cam":[0,7,12],"look":[0,0.6,0]}
// ==== MODEL START
// FROZEN EMERGENCE (Icicles): a SHATTERED ICE SHEET - the frozen ground has burst upward: thick jagged ice plates
// are shoved up and tilted round a deep blue glowing hole (inner edges raised, glowing cyan along the break),
// smaller shards and snow chunks lie scattered, and a crown of ICICLE SPIKES juts up and out round the edge.
// fx: frost glitter swirling out of the hole, a cold mist, sparkles on the icicles.
let _s = 37; const rnd = () => { _s = (_s * 16807) % 2147483647; return (_s - 1) / 2147483646; };
const R = (a, b) => a + (b - a) * rnd();
const lathe = (pts, seg) => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), seg || 18);
const PROF = [[2.1, 0.03], [2.35, 0.3], [2.9, 0.42], [3.8, 0.3], [4.6, 0.1], [5.0, 0.0]];
const surfY = (r) => { for (let i = 0; i < PROF.length - 1; i++) { const [a, ya] = PROF[i], [b, yb] = PROF[i + 1]; if (r <= b) return ya + (yb - ya) * Math.max(0, (r - a) / (b - a)); } return 0; };
const at = (a, r, up) => [Math.sin(a) * r, surfY(r) + (up || 0), -Math.cos(a) * r];
const SNOW = S(0xe8f4ff), SNOW2 = S(0xc6dcf2), ICE = S(0x9fe0ff), ICE2 = S(0x6cc2f0), ICE3 = S(0x3a8ad0), DEEP = S(0x0e2a52),
  CYAN = G(0x5fd8ff), HOT = G(0xd6f6ff);
// the hole: deep navy floor, a blue glow, a white-hot icy core
put(root, new T.CylinderGeometry(2.2, 2.2, 0.04, 20), DEEP, [0, 0.02, 0]);
put(root, new T.CylinderGeometry(1.7, 1.7, 0.03, 18), CYAN, [0, 0.05, 0]);
put(root, new T.CylinderGeometry(0.8, 0.8, 0.03, 14), HOT, [0, 0.07, 0]);
// the frozen ground sheet (snowy ice with a darker blue inner wall)
put(root, lathe(PROF, 22), SNOW2, [0, 0, 0]);
put(root, lathe([[2.08, 0.04], [2.25, 0.2], [2.38, 0.31]], 22), ICE3, [0, 0, 0]);
// cracks across the sheet: glowing cyan zig-zags from the hole outward
for (let i = 0; i < 8; i++) {
  let a = i / 8 * Math.PI * 2 + 0.2, r = 2.3;
  let p = at(a, r, 0.03);
  for (let k = 0; k < 4; k++) {
    r += R(0.5, 0.7); a += R(-0.15, 0.15);
    const q = at(a, r, 0.03);
    limb(root, p, q, 0.06 - k * 0.01, 0.05 - k * 0.01, CYAN, 4);
    p = q;
  }
}
// THE SHOVED-UP ICE PLATES: thick jagged slabs, inner edge lifted toward the hole, a glowing break along that edge
const plate = (a, r, w, d, th, tilt, roll, mat) => {
  const g = new T.Group();
  g.position.set(...at(a, r, 0.1)); g.rotation.set(0, -a, 0, 'YXZ'); root.add(g);
  const t = new T.Group(); t.rotation.x = -tilt; t.rotation.z = roll; g.add(t);
  const add = (geo, m, x, y, z, ry) => { const k = new T.Mesh(geo, m); k.position.set(x, y, z); k.rotation.y = ry || 0; t.add(k); return k; };
  add(box(w, th, d), mat, 0, th / 2, 0);
  add(box(w * 0.5, th * 0.3, d * 0.45), SNOW, -w * 0.2, th + th * 0.1, -d * 0.22); // a snow crust on top
  add(box(w * 0.55, th * 0.9, d * 0.3), mat, w * 0.18, th * 0.45, d * 0.55, 0.5); // a jagged extra corner
  add(box(w * 0.85, th * 0.5, 0.08), CYAN, 0, th * 0.55, d / 2 + 0.03); // the glowing break (faces the hole)
};
for (let i = 0; i < 10; i++) {
  const a = i / 10 * Math.PI * 2 + R(-0.1, 0.1);
  plate(a, R(2.8, 3.2), R(1.0, 1.45), R(0.9, 1.25), R(0.26, 0.36), R(0.8, 1.15), R(-0.25, 0.25), [ICE, ICE2, ICE][i % 3]);
}
// a second, outer ring of smaller tilted shards (between the big plates)
for (let i = 0; i < 10; i++) {
  const a = (i + 0.5) / 10 * Math.PI * 2 + R(-0.1, 0.1);
  plate(a, R(3.7, 4.0), R(0.6, 0.85), R(0.5, 0.7), 0.2, R(0.3, 0.6), R(-0.3, 0.3), i % 2 ? ICE2 : ICE);
}
// ICICLE SPIKES round the edge: clusters of tall ice spikes leaning up and out
for (let i = 0; i < 9; i++) {
  const a = i / 9 * Math.PI * 2 + 0.35;
  const base = at(a, R(4.3, 4.6), 0);
  const out = [Math.sin(a), 0, -Math.cos(a)];
  const L = R(1.8, 3.0);
  spike(root, base, [out[0] * 0.45, 1, out[2] * 0.45], L, 0.32, i % 2 ? ICE : ICE2, 6);
  [-1, 1].forEach((sd) => {
    const side = [Math.cos(a) * sd * 0.35, 0, Math.sin(a) * sd * 0.35];
    spike(root, [base[0] + side[0], base[1], base[2] + side[2]], [out[0] * 0.7 + side[0], 1, out[2] * 0.7 + side[2]], L * R(0.45, 0.6), 0.2, ICE2, 5);
  });
  put(root, blob(0.45, 0.22, 0.4, 0), SNOW, [base[0], base[1] + 0.12, base[2]], [0, a, 0]); // a snow drift at its foot
  put(root, ball(0.09, 0), HOT, [base[0] + out[0] * 0.45 * L * 0.6, base[1] + L * 0.55, base[2] + out[2] * 0.45 * L * 0.6]); // a glint in the ice
}
// small icicles hanging-down style spikes poking up out of the hole's wall (pointing inward)
for (let i = 0; i < 12; i++) {
  const a = i / 12 * Math.PI * 2 + 0.1;
  spike(root, at(a, 2.45, 0.05), [-Math.sin(a) * 0.9, 0.7, Math.cos(a) * 0.9], R(0.5, 0.8), 0.12, i % 2 ? ICE : ICE2, 5);
}
// loose ice chunks + snow lumps scattered on the sheet
for (let i = 0; i < 14; i++) {
  const a = R(0, Math.PI * 2), r = R(3.3, 4.9), s = R(0.14, 0.3);
  put(root, blob(s, s * 0.7, s * 1.1, 0), i % 3 ? SNOW : ICE, at(a, r, s * 0.5), [R(0, 2), R(0, 3), 0]);
}
// nothing may dip under the ground (y = 0): lift any piece that does
root.updateMatrixWorld(true);
root.children.slice().forEach((m) => { const b = new T.Box3().setFromObject(m); if (b.min.y < 0) m.position.y -= b.min.y; });
// fx
fx('body', [0, 0.15, 0], 'glitter', { color: 0xd6f6ff, color2: 0x5fd8ff, rate: 12, speed: [0.8, 1.8], spread: 35, accel: [0, 0.6, 0], light: 6 });
fx('body', [0, 0.2, 0], 'smoke', { color: 0xd8f0ff, color2: 0x8ab8e0, rate: 5, size: [0.8, 2.2], speed: [0.5, 1.0], spread: 30 });
fx('body', [0, 1.6, 0], 'stars', { color: 0xffffff, color2: 0x9fe0ff, rate: 6, size: [0.2, 0], speed: [0.2, 0.5] }); // sparkles hanging over the hole
// ==== MODEL END
