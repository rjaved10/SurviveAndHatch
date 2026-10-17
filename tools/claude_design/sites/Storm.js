// META {"name":"Storm Emergence","rarity":"Site","egg":"Storm","anim":"Site","accent":"#7ad8ff","bg":"#12141f","cam":[0,7,12],"look":[0,0.6,0]}
// ==== MODEL START
// STORM EMERGENCE (Lightning + Tornado): a SCORCHED LIGHTNING CRATER - blackened ground split open by a strike,
// BRANCHING glowing electric cracks fork out across the charred rim, flat charred slabs heaved up along the splits,
// iron lightning rods and crackling standing stones (glowing rune bands, glowing tips) lean round the edge, and down in
// the hole a churning DARK CLOUD SWIRL spirals round a bright electric eye (kept flat: the disaster rises through it).
// fx: lightning crackling in the hole, sparks off the rods, dark storm smoke.
let _s = 71; const rnd = () => { _s = (_s * 16807) % 2147483647; return (_s - 1) / 2147483646; };
const R = (a, b) => a + (b - a) * rnd();
const lathe = (pts, seg) => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), seg || 18);
const PROF = [[2.1, 0.04], [2.35, 0.45], [2.8, 0.7], [3.4, 0.6], [4.1, 0.3], [4.7, 0.1], [5.0, 0.0]];
const surfY = (r) => { for (let i = 0; i < PROF.length - 1; i++) { const [a, ya] = PROF[i], [b, yb] = PROF[i + 1]; if (r <= b) return ya + (yb - ya) * Math.max(0, (r - a) / (b - a)); } return 0; };
const at = (a, r, up) => [Math.sin(a) * r, surfY(r) + (up || 0), -Math.cos(a) * r];
const CHAR = S(0x2a2a30), CHAR2 = S(0x18181d), ASH = S(0x4a4a52), SLATE = S(0x5a5e6a), IRON = S(0x3a3e48), IRON2 = S(0x6a6e7a),
  CLOUD = S(0x3a3450), CLOUD2 = S(0x52486e), CLOUD3 = S(0x26223a), ZAP = G(0x7ad8ff), ZAP2 = G(0xfff27a), HOT = G(0xeaffff);
// the hole: a dark storm floor with a bright electric eye in the middle
put(root, new T.CylinderGeometry(2.2, 2.2, 0.04, 22), CLOUD3, [0, 0.02, 0]);
put(root, new T.CylinderGeometry(0.9, 0.9, 0.03, 16), ZAP, [0, 0.05, 0]);
put(root, new T.CylinderGeometry(0.45, 0.45, 0.03, 12), HOT, [0, 0.07, 0]);
// the churning cloud swirl: flat puffy arms spiralling round the eye (low, so the centre stays open)
for (let i = 0; i < 4; i++) {
  const a0 = i / 4 * Math.PI * 2;
  for (let k = 0; k < 7; k++) {
    const u = k / 7, a = a0 + u * 3.2, r = 2.05 - u * 1.05, s = 0.42 - u * 0.2;
    put(root, blob(s * 1.5, 0.1 + s * 0.2, s, 1), [CLOUD, CLOUD2, CLOUD3][(i + k) % 3], [Math.sin(a) * r, 0.12, -Math.cos(a) * r], [0, -a, 0]);
  }
  // a glowing streak between the arms (lightning inside the cloud)
  const pts = [];
  for (let k = 0; k <= 4; k++) { const u = k / 4, a = a0 + 1.0 + u * 1.8, r = 1.95 - u * 0.95; pts.push([Math.sin(a) * r, 0.1, -Math.cos(a) * r]); }
  chain(root, pts, 0.05, 0.04, i % 2 ? ZAP : ZAP2, 4);
}
// the scorched crater rim + a black scorched inner wall + an ash skirt
put(root, lathe(PROF, 22), CHAR, [0, 0, 0]);
put(root, lathe([[2.08, 0.05], [2.25, 0.3], [2.4, 0.5]], 22), CHAR2, [0, 0, 0]);
put(root, lathe([[4.3, 0.22], [4.75, 0.08], [5.1, 0.0]], 22), ASH, [0, 0, 0]);
// BRANCHING electric cracks: a main bolt-shaped crack out from the hole, forking twice
const bolt = (a, r, len, rad, depth) => {
  let p = at(a, r, 0.04);
  const n = 3;
  for (let k = 0; k < n; k++) {
    const r2 = r + len / n, a2 = a + (k % 2 ? 1 : -1) * R(0.08, 0.16) * (3 / r2) * 2;
    const q = at(a2, r2, 0.04);
    limb(root, p, q, rad, rad * 0.85, depth === 0 ? ZAP : ZAP2, 4);
    if (k === 1 && depth < 2) bolt(a2, r2, len * 0.55, rad * 0.7, depth + 1);
    if (k === 1 && depth === 0) { // a second fork the other way
      const a3 = a2 + (rnd() > 0.5 ? 0.25 : -0.25);
      limb(root, q, at(a3, r2 + 0.5, 0.04), rad * 0.7, rad * 0.5, ZAP2, 4);
    }
    p = q; r = r2; a = a2;
  }
};
for (let i = 0; i < 6; i++) bolt(i / 6 * Math.PI * 2 + 0.3, 2.15, 1.95, 0.1, 0);
// split charred slabs heaved up along the cracks
for (let i = 0; i < 8; i++) {
  const a = i / 8 * Math.PI * 2 + 0.05, r = R(2.9, 3.4);
  const g = new T.Group(); g.position.set(...at(a, r, 0.05)); g.rotation.set(0, -a, 0, 'YXZ'); root.add(g);
  const t = new T.Group(); t.rotation.x = -R(0.4, 0.75); t.rotation.z = R(-0.25, 0.25); g.add(t);
  const m = new T.Mesh(box(R(0.8, 1.1), 0.24, R(0.7, 0.9)), i % 2 ? CHAR2 : SLATE); m.position.y = 0.12; t.add(m);
  const e = new T.Mesh(box(0.7, 0.08, 0.06), ZAP); e.position.set(0, 0.12, 0.42); t.add(e); // glowing broken edge
}
// IRON LIGHTNING RODS leaning round the edge (glowing tips + a coil band)
[0.6, 1.85, 3.2, 4.4, 5.6].forEach((a, i) => {
  const base = at(a, 4.15, 0), h = 2.4 + (i % 2) * 0.7;
  const dir = [-Math.sin(a) * 0.22 + Math.cos(a) * (i % 2 ? 0.12 : -0.12), 1, Math.cos(a) * 0.22 + Math.sin(a) * (i % 2 ? 0.12 : -0.12)];
  const top = [base[0] + dir[0] * h, base[1] + h, base[2] + dir[2] * h];
  put(root, new T.CylinderGeometry(0.32, 0.4, 0.3, 6), IRON2, [base[0], base[1] + 0.15, base[2]]); // a footing
  limb(root, base, top, 0.09, 0.07, IRON, 6);
  [0.35, 0.55].forEach((u) => put(root, new T.CylinderGeometry(0.15, 0.15, 0.08, 6), ZAP, [base[0] + dir[0] * h * u, base[1] + h * u, base[2] + dir[2] * h * u]));
  spike(root, top, dir, 0.4, 0.09, IRON2, 5);
  put(root, ball(0.16, 1), HOT, [top[0] + dir[0] * 0.42, top[1] + 0.42, top[2] + dir[2] * 0.42]);
});
// CRACKLING STANDING STONES between the rods (a glowing rune band, a cracked top)
[1.25, 2.55, 3.8, 5.0, 6.15].forEach((a, i) => {
  const base = at(a, 4.3, 0), h = 1.2 + (i % 3) * 0.3;
  const m = put(root, box(0.6, h, 0.42), i % 2 ? SLATE : IRON, [base[0], base[1] + h / 2, base[2]]);
  m.rotation.set(0.12, -a, (i % 2 ? 0.1 : -0.1), 'YXZ');
  const b = put(root, box(0.64, 0.1, 0.46), ZAP2, [base[0], base[1] + h * 0.6, base[2]]);
  b.rotation.copy(m.rotation);
  const tp = put(root, cone(0.36, 0.4, 4), SLATE, [base[0], base[1] + h + 0.15, base[2]]);
  tp.rotation.set(0.12, -a + Math.PI / 4, (i % 2 ? 0.1 : -0.1), 'YXZ');
});
// scorched rubble
for (let i = 0; i < 14; i++) {
  const a = R(0, Math.PI * 2), r = R(3.0, 4.9), s = R(0.15, 0.32);
  put(root, blob(s * 1.1, s * 0.7, s, 0), i % 2 ? CHAR2 : ASH, at(a, r, s * 0.45), [R(0, 2), R(0, 3), 0]);
}
// nothing may dip under the ground (y = 0): lift any piece that does
root.updateMatrixWorld(true);
root.children.slice().forEach((m) => { const b = new T.Box3().setFromObject(m); if (b.min.y < 0) m.position.y -= b.min.y; });
// fx
fx('body', [0, 0.3, 0], 'lightning', { color: 0x7ad8ff, color2: 0xffffff, rate: 12, light: 8 });
fx('body', [0, 1.0, 0], 'sparks', { color: 0xfff27a, color2: 0x7ad8ff, rate: 10, spread: 180 });
fx('body', [0, 0.2, 0], 'smoke', { color: 0x3a3450, color2: 0x1a1824, rate: 6, size: [1.0, 2.6], speed: [0.6, 1.2], spread: 30 });
// ==== MODEL END
