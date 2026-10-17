// META {"name":"Candy Egg","rarity":"Tier 9","egg":"Candy","anim":"Egg","accent":"#ff5fa8","bg":"#2a1028","cam":[0,2.6,10],"look":[0,1.9,0]}
// ==== MODEL START
// CANDY EGG (tier 9): a glossy blue candy-shell egg with a thick hot-pink strawberry frosting cap DRIPPING down
// its sides (a lumpy piped rim, big drips), rainbow sprinkles all over the frosting, a red/white PEPPERMINT
// SWIRL BAND round its belly with a big peppermint emblem on the front, glowing gumdrops round the crown and a
// LOLLIPOP CROWN on top (five swirl pops in a ring + a tall glowing one in the middle). 2 fx: sugar sparkle + drips.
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
const SHELL = S(0x6fb6ff), SHELL2 = S(0x4a8fe0), FROST = S(0xff5fa8), FROST2 = S(0xe8448e), CREAM = S(0xffc4dc);
const MINT = S(0xff3a4a), PWHITE = S(0xfff2f2), STICK = S(0xf3ead8);
const SPR = [S(0xffe14a), S(0x5ff0b0), S(0x7a5cff), S(0xfff6ff), S(0xff8a2a), S(0x4ad0ff)];
const GPK = G(0xff7ac8), GYE = G(0xffe86a), GMI = G(0x6affc8), GPU = G(0xb68aff), GRD = G(0xff4a6a);
// a frame on the shell (local +Y = outward normal)
const frameOn = (y, a, off, spin) => {
  const g = new T.Group(); g.position.set(...ePt(y, a, off));
  const n = eN(y, a); g.quaternion.setFromUnitVectors(V(0, 1, 0), V(...n)); if (spin) g.rotateY(spin);
  root.add(g); return g;
};
const at = (g, geo, mat, p, r) => { const m = new T.Mesh(geo, mat); if (p) m.position.set(...p); if (r) m.rotation.set(...r); g.add(m); return m; };
// shell: blue candy, darker base
put(root, eggGeo(0, Math.PI, 14, 16), SHELL);
put(root, eggGeo(0, Math.PI * 0.2, 3, 16, 0.012), SHELL2);
// FROSTING CAP (thick) with a lumpy piped rim and big drips
const FT = Math.PI * 0.6, FY = eY(FT); // frosting edge
put(root, eggGeo(FT, Math.PI, 6, 16, 0.045), FROST);
for (let i = 0; i < 16; i++) {
  const a = (i / 16) * Math.PI * 2;
  put(root, ball(0.15, 0), i % 2 ? FROST : FROST2, ePt(FY + 0.02, a, 0.04));
}
const DRIPS = [];
for (let i = 0; i < 9; i++) {
  const a = (i / 9) * Math.PI * 2 + Math.PI / 9, L = 0.3 + ((i * 7) % 5) * 0.11;
  const top = ePt(FY + 0.05, a, 0.05), mid = ePt(FY - L * 0.55, a, 0.05), end = ePt(FY - L, a, 0.06);
  limb(root, top, mid, 0.13, 0.11, FROST, 6);
  limb(root, mid, end, 0.11, 0.1, FROST, 6);
  put(root, ball(0.135, 1), FROST2, end);
  DRIPS.push(end);
}
// rainbow sprinkles on the frosting (some glow)
for (let i = 0; i < 34; i++) {
  const a = i * 2.39996, y = FY + 0.18 + ((i * 37) % 100) / 100 * (EH - FY - 0.45);
  const g = frameOn(y, a, 0.07, i * 1.3);
  at(g, box(0.15, 0.045, 0.045), i % 7 === 3 ? GYE : SPR[i % SPR.length], [0, 0, 0], [0, 0, 0.25]);
}
// PEPPERMINT SWIRL BAND round the belly: alternating red/white wedges, piped edges
const B0 = tAt(0.88), B1 = tAt(1.38);
for (let k = 0; k < 14; k++) {
  const pts = [];
  for (let i = 0; i <= 3; i++) { const t = B0 + (B1 - B0) * (i / 3); pts.push(new T.Vector2(eR(t) * 1.05, eY(t))); }
  // a twisted wedge: the top row is turned a bit further than the bottom (swirl)
  const g = new T.LatheGeometry(pts, 2, (k / 14) * Math.PI * 2, Math.PI * 2 / 14);
  const pos = g.attributes.position;
  for (let v = 0; v < pos.count; v++) {
    const y = pos.getY(v), tw = (y - 0.88) * 0.55, x = pos.getX(v), z = pos.getZ(v);
    pos.setXYZ(v, x * Math.cos(tw) - z * Math.sin(tw), y, x * Math.sin(tw) + z * Math.cos(tw));
  }
  g.computeVertexNormals();
  put(root, g, k % 2 ? MINT : PWHITE);
}
[0.86, 1.4].forEach((y) => { const r = eR(tAt(y)) * 1.06; put(root, new T.TorusGeometry(r, 0.05, 4, 24), GPK, [0, y, 0], [Math.PI / 2, 0, 0]); });
// the big peppermint emblem on the front, framed by a glowing ring
{
  const g = frameOn(1.72, 0, 0.03);
  for (let k = 0; k < 8; k++) at(g, new T.CylinderGeometry(0.34, 0.34, 0.08, 3, 1, false, (k / 8) * Math.PI * 2, Math.PI / 4), k % 2 ? MINT : PWHITE);
  at(g, new T.CylinderGeometry(0.08, 0.08, 0.1, 6), GRD, [0, 0.01, 0]);
  at(g, new T.TorusGeometry(0.37, 0.04, 4, 16), GPK, [0, 0, 0], [Math.PI / 2, 0, 0]);
}
// glowing gumdrops ringed round the crown
[GPK, GMI, GPU, GYE, GMI, GPK, GPU].forEach((gm, i) => {
  const a = (i / 7) * Math.PI * 2 + 0.45, g = frameOn(2.78, a, 0.04);
  at(g, new T.CylinderGeometry(0.07, 0.13, 0.17, 6), gm, [0, 0.05, 0]);
});
// LOLLIPOP CROWN: five swirl pops leaning out in a ring + one tall glowing pop in the middle
const pop = (base, tip, r, c1, c2, glow, face) => {
  limb(root, base, tip, 0.045, 0.045, STICK, 5);
  const g = new T.Group(); g.position.set(...tip); g.lookAt(tip[0] + face[0], tip[1] + face[1], tip[2] + face[2]); root.add(g);
  at(g, new T.CylinderGeometry(r, r, 0.12, 12), c1, [0, 0, 0], [Math.PI / 2, 0, 0]);
  for (let k = 0; k < 3; k++) at(g, new T.TorusGeometry(r * (0.32 + k * 0.24), 0.035, 3, 12, Math.PI * 1.6), k === 1 ? glow : c2, [0, 0, 0.07 - k * 0.001], [0, 0, k * 1.7]);
  at(g, ball(0.055, 0), glow, [0, 0, 0.08]);
};
const POPC = [[S(0xff4a8a), PWHITE, GPK], [S(0x4ad0ff), PWHITE, GMI], [S(0xffd23a), MINT, GYE], [S(0x8a5cff), PWHITE, GPU], [S(0x3ad08a), PWHITE, GMI]];
for (let i = 0; i < 5; i++) {
  const a = (i / 5) * Math.PI * 2, b = ePt(2.98, a, 0.02), n = eN(2.98, a);
  const tip = [b[0] + n[0] * 0.5, b[1] + 0.6, b[2] + n[2] * 0.5];
  const [c1, c2, gl] = POPC[i];
  pop(b, tip, 0.27, c1, c2, gl, [Math.sin(a), 0.3, -Math.cos(a)]);
}
pop([0, 3.2, 0], [0, 4.05, 0], 0.36, S(0xff2a6a), CREAM, GPK, [0, 0.15, -1]);
// ---- fx: sugar sparkle round the egg, frosting drips off the front drip
fx('body', [0, 2.2, 0], 'glitter', { onPart: true, color: 0xffffff, color2: 0xff7ac8, rate: 7, size: [0.14, 0], speed: [0.15, 0.4] });
fx('body', DRIPS[0], 'drip', { color: 0xff5fa8, color2: 0xe8448e, rate: 3, size: [0.14, 0.08] });
// ==== MODEL END
