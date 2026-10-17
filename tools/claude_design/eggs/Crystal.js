// META {"name":"Crystal Egg","rarity":"Tier 10","egg":"Crystal","anim":"Egg","accent":"#c58aff","bg":"#120a24","cam":[0,2.8,11],"look":[0,2.0,0]}
// ==== MODEL START
// CRYSTAL EGG (tier 10): a dark amethyst egg that is BURSTING with crystal - six clusters of hexagonal amethyst
// and white-hot diamond crystals erupt out of it (the biggest one out of a glowing crater on the front), every
// eruption cracks the shell with zig-zag cracks of light, a ring of crystals grows round its base on the ground,
// and a CRYSTAL CROWN (silver band, glowing gems, a ring of spires round one huge diamond) sits on top.
// 3 fx: crystal glitter, a purple aura, and stars shining off the crown (with a light).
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
const AME = S(0x2c1656), AME2 = S(0x1b0d38), AME3 = S(0x43237a), XT1 = S(0x9b4dff), XT2 = S(0x7a2fe0), XT3 = S(0xc79bff);
const SILV = S(0xb9b2d8), SILV2 = S(0x8a82b0);
const GV = G(0xc58aff), GW = G(0xf4eaff), GD = G(0x9fe8ff), GM = G(0xff7ae8);
put(root, eggGeo(0, Math.PI, 14, 16), AME);
put(root, eggGeo(0, Math.PI * 0.22, 3, 16, 0.012), AME2);
// facet plates (geode skin)
sphereDirs(14).forEach(([x, y, z], i) => {
  const h = 1.6 + y * 1.3, a = Math.atan2(x, -z);
  onS(blob(0.26, 0.04, 0.2, 0), AME3, h, a, 0.0, i);
});
// a hexagonal crystal from base along dir: a prism + a pointed tip
const xtal = (b, d, len, r, mat, tipMat) => {
  const D = V(...d).normalize(), body = len * 0.72;
  const e = [b[0] + D.x * body, b[1] + D.y * body, b[2] + D.z * body];
  limb(root, b, e, r, r * 0.92, mat, 6);
  spike(root, e, d, len - body, r * 0.92, tipMat || mat, 6);
  return [b[0] + D.x * len, b[1] + D.y * len, b[2] + D.z * len];
};
// tangents of the shell at (y, a)
const tang = (y, a) => { const n = V(...eN(y, a)); const t1 = V(0, 1, 0).cross(n).normalize(); const t2 = n.clone().cross(t1).normalize(); return [n, t1, t2]; };
// zig-zag crack of light along the shell from (y, a), heading (dy, da) (shell units), jagging side to side
const crack = (y, a, dy, da, n, w) => {
  const L = Math.hypot(dy, da), uy = dy / L, ua = da / L; // direction (height, arc)
  let p = [y, a];
  for (let i = 0; i < n; i++) {
    const zz = (i % 2 ? 1 : -1) * 0.09, st = 0.2 - i * 0.02;
    const ny = p[0] + uy * st - ua * zz, arc = ua * st + uy * zz;
    const q = [ny, p[1] + arc / Math.max(eR(tAt(ny)), 0.4)];
    if (q[0] < 0.25 || q[0] > 2.7) break;
    limb(root, ePt(p[0], p[1], 0.015), ePt(q[0], q[1], 0.015), w, w * 0.8, i % 3 === 1 ? GW : GV, 4);
    p = q;
  }
};
// THE ERUPTIONS: [height, angle, size]; spokes of crystals out of the shell + a glowing crater + cracks
const ERUPT = [[1.45, 0.0, 1.45], [2.2, 1.7, 1.05], [0.95, 2.4, 1.0], [2.1, -1.8, 1.05], [0.85, -1.15, 0.8], [1.8, 3.1, 0.95]];
ERUPT.forEach(([y, a, s], k) => {
  const [n, t1, t2] = tang(y, a);
  onS(flat(0.34 * s, 0.05, 0.3 * s, 0), GV, y, a, 0.0); // the crater glow
  onS(new T.TorusGeometry(0.3 * s, 0.07 * s, 4, 7), AME2, y, a, 0.02).rotateX(Math.PI / 2); // broken rim
  const b = ePt(y, a, -0.05);
  const spokes = [[0, 0, 1.0, 0.22], [0.75, 0.2, 0.85, 0.16], [-0.7, 0.35, 0.8, 0.15], [0.2, -0.8, 0.75, 0.14], [-0.35, -0.6, 0.6, 0.12]];
  spokes.forEach(([u, v, len, r], j) => {
    const d = n.clone().add(t1.clone().multiplyScalar(u)).add(t2.clone().multiplyScalar(v)).add(V(0, 0.55, 0)).normalize();
    const bb = [b[0] + t1.x * u * 0.12 + t2.x * v * 0.12, b[1] + t1.y * u * 0.12 + t2.y * v * 0.12, b[2] + t1.z * u * 0.12 + t2.z * v * 0.12];
    const white = (j + k) % 4 === 0;
    xtal(bb, [d.x, d.y, d.z], len * s, r * s, white ? GD : [XT1, XT2, XT3][(j + k) % 3], white ? GW : GV);
  });
  // cracks of light running away from the eruption
  [[1, 0.3], [-1, -0.2], [0.3, 1], [-0.2, -1], [0.7, -0.7]].forEach(([dy, da], c) => crack(y + dy * 0.3 * s, a + da * 0.3 * s / Math.max(eR(tAt(y)), 0.4), dy, da, 3 + (c % 2), 0.04));
});
// a ring of crystals growing out of the ground round the base, leaning on the egg
for (let i = 0; i < 9; i++) {
  const a = (i / 9) * Math.PI * 2 + 0.35, r0 = 0.62 + (i % 2) * 0.12;
  const b = [Math.sin(a) * r0, 0.09, -Math.cos(a) * r0];
  const len = 0.55 + ((i * 5) % 3) * 0.18;
  xtal(b, [Math.sin(a) * 0.75, 1, -Math.cos(a) * 0.75], len, 0.13 + (i % 3) * 0.02, i % 3 === 0 ? GD : i % 2 ? XT1 : XT2, i % 3 === 0 ? GW : GV);
}
// THE CRYSTAL CROWN: a silver band with glowing gems, a ring of spires and a huge diamond in the middle
const CY = 2.82, CR = eR(tAt(CY));
put(root, new T.CylinderGeometry(CR * 1.0 + 0.06, CR * 1.1 + 0.06, 0.24, 14, 1, true), SILV, [0, CY, 0]);
put(root, new T.TorusGeometry(CR * 1.12 + 0.05, 0.05, 4, 16), SILV2, [0, CY - 0.12, 0], [Math.PI / 2, 0, 0]);
for (let i = 0; i < 8; i++) {
  const a = (i / 8) * Math.PI * 2, p = [Math.sin(a) * (CR * 1.07 + 0.08), CY, -Math.cos(a) * (CR * 1.07 + 0.08)];
  const gm = put(root, new T.OctahedronGeometry(0.09, 0), i % 2 ? GM : GD, p); gm.scale.set(1, 1.4, 1);
  const b = [Math.sin(a) * CR * 0.95, CY + 0.1, -Math.cos(a) * CR * 0.95];
  xtal(b, [Math.sin(a) * 0.35, 1, -Math.cos(a) * 0.35], i % 2 ? 0.6 : 0.85, i % 2 ? 0.1 : 0.13, i % 2 ? XT3 : XT1, GV);
}
const DIA = [0, 3.15, 0];
xtal(DIA, [0, 1, 0], 1.35, 0.24, GD, GW);
[-1, 1].forEach((sd) => xtal([sd * 0.12, 3.1, 0.05], [sd * 0.4, 1, 0.15], 0.85, 0.15, XT1, GV));
xtal([0, 3.1, -0.14], [0, 1, -0.45], 0.8, 0.14, XT3, GV);
// ---- fx: glitter off the crystals, a soft purple aura, stars off the crown diamond
fx('body', [0, 1.6, 0], 'glitter', { onPart: true, color: 0xffffff, color2: 0xc58aff, rate: 8, size: [0.16, 0], speed: [0.2, 0.5] });
fx('body', [0, 1.6, 0], 'aura', { onPart: true, color: 0xa25aff, color2: 0x3a0a7a, rate: 3, size: [1.2, 2.0] });
fx('body', [0, 4.3, 0], 'stars', { color: 0xf4eaff, color2: 0x9fe8ff, rate: 5, size: [0.3, 0], speed: [0.2, 0.6], light: 6 });
// ==== MODEL END
