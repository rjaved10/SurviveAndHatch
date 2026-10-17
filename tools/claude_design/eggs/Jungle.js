// META {"name":"Jungle Egg","rarity":"Tier 7","egg":"Jungle","anim":"Egg","accent":"#7dff4a","bg":"#0f2414","cam":[0,2.4,9.5],"look":[0,1.8,0]}
// ==== MODEL START
// JUNGLE EGG (tier 7): a leafy green egg strangled by three thick spiralling vines with big two-tone leaves,
// five glowing jungle flowers dotted round it, and a CARNIVOROUS-PLANT CROWN on top: a ring of jagged leaves
// round a snapping flytrap mouth (toothy lobes, glowing pink throat) that opens to the front. 2 fx: pollen + drool.
// ---- egg kit (shared shape for every egg: 3.2 tall, 2.2 wide, wider low, bottom on y = 0, front = -Z)
const EH = 3.2, ER = 1.1;
const eR = (t) => ER * Math.sin(t) * (1 + 0.13 * Math.cos(t)); // t: 0 = bottom tip .. PI = top tip
const eY = (t) => (EH / 2) * (1 - Math.cos(t));
const tAt = (y) => Math.acos(1 - (2 * Math.min(Math.max(y, 0.001), EH - 0.001)) / EH);
// outward normal of the shell at height y, angle a (a = 0 is the front, -Z; + turns toward +X)
const eN = (y, a) => {
  const t = tAt(y), dr = (eR(t + 0.001) - eR(t - 0.001)) / 0.002, dy = (EH / 2) * Math.sin(t);
  const L = Math.hypot(dr, dy);
  return [(dy / L) * Math.sin(a), -dr / L, (-dy / L) * Math.cos(a)];
};
// a point on the shell (pushed out along the normal by off)
const ePt = (y, a, off) => {
  const r = eR(tAt(y)), n = eN(y, a), o = off || 0;
  return [r * Math.sin(a) + n[0] * o, y + n[1] * o, -r * Math.cos(a) + n[2] * o];
};
// the shell (or a band of it, t0..t1), grown by g about its middle
const eggGeo = (t0, t1, rows, seg, g) => {
  const pts = [];
  for (let i = 0; i <= rows; i++) {
    const t = t0 + (t1 - t0) * (i / rows);
    pts.push(new T.Vector2(Math.max(eR(t) * (1 + (g || 0)), 0.0001), EH / 2 + (eY(t) - EH / 2) * (1 + (g || 0))));
  }
  return new T.LatheGeometry(pts, seg);
};
// put a mesh on the shell: its +Y points out of the shell, then turned by spin round that normal
const onS = (geo, mat, y, a, off, spin) => {
  const m = put(root, geo, mat, ePt(y, a, off));
  const n = eN(y, a);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), V(n[0], n[1], n[2]));
  if (spin) m.rotateY(spin);
  return m;
};
const LEAFG = S(0x2f9a6a), LEAFG2 = S(0x1f6a4a), MOSS = S(0x5fc07a), VINE = S(0x7a5228), VINE2 = S(0x5a3a1a);
const BIG1 = S(0x6fd23a), BIG2 = S(0x3fa52a), TRAP = S(0x6fbf2a), TRAPR = S(0xb8323a), TOOTH = S(0xf2ecc8);
const GY = G(0xfff04a), GPK = G(0xff4fb8), GOR = G(0xffa12a), GGR = G(0x7dff4a), GTH = G(0xff3a7a);
// shell: green, a darker mossy base, lime patches
put(root, eggGeo(0, Math.PI, 14, 16), LEAFG);
put(root, eggGeo(0, Math.PI * 0.26, 4, 16, 0.012), LEAFG2);
[[1.9, 0.5, 0.3], [1.15, -1.0, 0.26], [2.5, 2.2, 0.24], [1.0, 2.9, 0.3], [2.3, -2.4, 0.22], [1.6, 1.6, 0.2]].forEach(([y, a, s]) =>
  onS(flat(s, 0.04, s * 0.8, 0), MOSS, y, a, 0.0, a));
// a frame on the shell (local +Y = outward normal)
const frameOn = (y, a, off, spin) => {
  const g = new T.Group(); g.position.set(...ePt(y, a, off));
  const n = eN(y, a); g.quaternion.setFromUnitVectors(V(0, 1, 0), V(...n)); if (spin) g.rotateY(spin);
  root.add(g); return g;
};
const at = (g, geo, mat, p, r) => { const m = new T.Mesh(geo, mat); m.position.set(...p); if (r) m.rotation.set(...r); g.add(m); return m; };
// THREE THICK VINES spiralling up from the ground, big leaves sprouting off them
const vinePts = [];
for (let v = 0; v < 3; v++) {
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const y = 0.3 + i * 0.2, a = v * (Math.PI * 2 / 3) + 0.4 + i * 0.42;
    pts.push([y, a]);
  }
  vinePts.push(pts);
  const W = pts.map(([y, a]) => ePt(y, a, 0.07));
  for (let i = 0; i < W.length - 1; i++) {
    const r = 0.13 - i * 0.006;
    limb(root, W[i], W[i + 1], r, r - 0.006, i % 2 ? VINE : VINE2, 6);
    if (i) put(root, ball(r * 1.05, 0), VINE, W[i]);
  }
  // big leaves every few knots, alternating sides of the vine
  pts.forEach(([y, a], i) => {
    if (i % 3 !== 1 || y > 2.75) return;
    const sd = i % 2 ? 1 : -1;
    const g = frameOn(y + 0.05, a + sd * 0.22, 0.12, sd * 0.9 + a);
    at(g, flat(0.46, 0.05, 0.24, 1), (i + v) % 2 ? BIG1 : BIG2, [0.28, 0, 0], [0, 0, 0.2]);
    at(g, box(0.62, 0.03, 0.04), VINE2, [0.26, 0.04, 0], [0, 0, 0.2]); // midrib
  });
}
// FIVE GLOWING JUNGLE FLOWERS (between the vines)
[[1.75, 0.0, GPK], [2.4, 1.3, GOR], [1.0, 2.2, GPK], [2.25, -1.5, GOR], [0.9, -0.9, GPK]].forEach(([y, a, pm], k) => {
  const g = frameOn(y, a, 0.06, k);
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2;
    at(g, flat(0.15, 0.04, 0.09, 0), i % 2 && k % 2 ? S(0xff8ad0) : pm, [Math.cos(ang) * 0.15, 0.0, Math.sin(ang) * 0.15], [0, -ang, 0.15]);
  }
  at(g, ball(0.09, 0), GY, [0, 0.05, 0]);
});
// THE CARNIVOROUS CROWN: a ring of jagged leaves standing round the top
for (let i = 0; i < 7; i++) {
  const a = (i / 7) * Math.PI * 2 + 0.2;
  const b = ePt(2.92, a, -0.02), n = eN(2.92, a);
  const d = [n[0] * 0.8, 1.0, n[2] * 0.8];
  spike(root, b, d, 0.75, 0.2, i % 2 ? BIG1 : BIG2, 4);
  const L = Math.hypot(...d);
  spike(root, [b[0] + d[0] / L * 0.3, b[1] + d[1] / L * 0.3, b[2] + d[2] / L * 0.3], [d[0] * 1.6, d[1], d[2] * 1.6], 0.42, 0.12, i % 2 ? BIG2 : BIG1, 4);
}
// the flytrap: a stalk out of the tip, two toothy lobes hinged at the bottom, opening up-and-forward
const TOP = [0, 3.15, 0];
limb(root, [0, 2.95, 0], [0, 3.38, -0.05], 0.18, 0.16, VINE, 6);
const MOUTH = new T.Group(); MOUTH.position.set(0, 3.4, -0.06); MOUTH.rotation.set(-0.45, 0, 0); root.add(MOUTH);
[-1, 1].forEach((sd) => {
  const lobe = new T.Group(); lobe.rotation.set(0, 0, -sd * 0.7); MOUTH.add(lobe); // hinge at the bottom, opened wide
  const sh = new T.Mesh(new T.SphereGeometry(0.62, 8, 4, 0, Math.PI), TRAP); // a half dome = one lobe
  sh.scale.set(0.55, 1, 0.8); sh.rotation.set(0, sd > 0 ? Math.PI / 2 : -Math.PI / 2, 0); sh.position.set(0, 0.5, 0); lobe.add(sh);
  const inner = new T.Mesh(flat(0.05, 0.5, 0.42, 1), GTH); inner.position.set(-sd * 0.02, 0.5, 0); lobe.add(inner);
  for (let k = 0; k < 7; k++) { // teeth round the rim, pointing out of it
    const u = (k + 0.5) / 7 * Math.PI, dir = V(0, Math.sin(u), Math.cos(u));
    const t = new T.Mesh(cone(0.055, 0.26, 4), TOOTH);
    t.quaternion.setFromUnitVectors(V(0, 1, 0), dir);
    t.position.set(-sd * 0.03, 0.5 + dir.y * 0.62 + dir.y * 0.1, dir.z * 0.5 + dir.z * 0.1); lobe.add(t);
  }
});
// ---- fx: golden pollen drifting off the flowers, glowing drool off the trap
fx('body', [0, 1.7, -0.9], 'glitter', { color: 0xfff04a, color2: 0xff8ad0, rate: 6, size: [0.14, 0], speed: [0.2, 0.5], spread: 160 });
fx('body', [0, 3.5, -0.35], 'drip', { color: 0x9dff4a, color2: 0x3dbb1f, rate: 3 });
// ==== MODEL END
