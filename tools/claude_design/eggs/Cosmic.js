// META {"name":"Cosmic Egg","rarity":"Tier 6","egg":"Cosmic","anim":"Egg","accent":"#b98cff","bg":"#0b0a1e","cam":[0,2.2,9],"look":[0,1.6,0]}
// ==== MODEL START
// COSMIC EGG (tier 6): a deep-space egg - a navy-to-violet shell with a glowing galaxy swirl on its front
// (a bright core + two spiral arms), star specks scattered all over, and a Saturn-style planet ring hugging its
// middle (the ring's inner edge sits in the shell, so it's attached). One gentle fx: drifting stars.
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
const SPACE = S(0x1b1752), SPACE2 = S(0x110e38), VIO = S(0x4a2a9a), NEB = S(0x7a3fc8), PINK = S(0xc04aa8);
const GOLD = S(0xe0b04a), GOLD2 = S(0xb07a2a), LAV = S(0x9d86e8);
const GW = G(0xffffff), GV = G(0xc79bff), GP = G(0xff8ad8), GC = G(0x8fd8ff);
// shell: dark navy, a violet top cap, a deeper bottom
put(root, eggGeo(0, Math.PI, 14, 16), SPACE);
put(root, eggGeo(Math.PI * 0.72, Math.PI, 5, 16, 0.012), VIO);
put(root, eggGeo(0, Math.PI * 0.22, 4, 16, 0.012), SPACE2);
// galaxy swirl on the front: a glowing core + two spiral arms of nebula dabs, brighter toward the middle
const GC0 = [2.05, 0]; // (height, angle) of the galaxy centre
onS(flat(0.13, 0.05, 0.13, 1), GW, GC0[0], GC0[1], 0.02);
onS(flat(0.28, 0.03, 0.28, 1), GV, GC0[0], GC0[1], 0.0);
[0, Math.PI].forEach((ph) => {
  for (let i = 1; i <= 10; i++) {
    const th = ph + i * 0.5, rr = 0.14 + i * 0.062;
    const y = GC0[0] + Math.sin(th) * rr, a = GC0[1] + Math.cos(th) * rr * 0.95;
    const s = 0.17 - i * 0.008;
    onS(flat(s, 0.025, s * 0.75, 1), i < 5 ? GP : i % 2 ? NEB : PINK, y, a, 0.0, th);
    if (i % 3 === 0) onS(ball(0.04, 0), GW, y + 0.06, a + 0.05, 0.03);
  }
});
// star specks: tiny glows spread over the whole shell (not on the ring band)
sphereDirs(34).forEach(([x, y, z], i) => {
  const h = 1.6 + y * 1.45, a = Math.atan2(x, -z);
  if (Math.abs(h - 1.35) < 0.28) return; // the ring covers here
  if (Math.hypot(h - GC0[0], a - GC0[1]) < 0.75) return; // keep the galaxy clean
  const s = i % 5 === 0 ? 0.075 : 0.045;
  onS(i % 5 === 0 ? new T.OctahedronGeometry(s, 0) : ball(s, 0), i % 3 === 0 ? GC : GW, h, a, 0.02);
});
// a couple of tiny four-point sparkle stars
[[2.75, 0.9], [0.75, -0.7], [2.3, 2.6]].forEach(([h, a]) => {
  const p = ePt(h, a, 0.04), n = eN(h, a);
  const g = new T.Group(); g.position.set(...p); g.quaternion.setFromUnitVectors(V(0, 0, 1), V(...n)); root.add(g);
  g.add(Object.assign(new T.Mesh(box(0.3, 0.05, 0.05), GW)));
  g.add(Object.assign(new T.Mesh(box(0.05, 0.3, 0.05), GW)));
});
// PLANET RING round the middle, tipped a little: a gold outer band, a lavender inner band, a glowing gap
const RING = new T.Group(); RING.position.set(0, 1.35, 0); RING.rotation.set(0.14, 0, 0.1); root.add(RING);
const band = (r0, r1, h, mat) => {
  const g = new T.LatheGeometry([new T.Vector2(r0, -h / 2), new T.Vector2(r1, -h / 2), new T.Vector2(r1, h / 2), new T.Vector2(r0, h / 2), new T.Vector2(r0, -h / 2)], 24);
  RING.add(new T.Mesh(g, mat));
};
band(1.0, 1.32, 0.14, LAV);
band(1.36, 1.42, 0.08, GV);
band(1.46, 1.86, 0.12, GOLD);
band(1.86, 1.94, 0.09, GOLD2);
// little moon-rocks riding the ring
[[0.7, 0.13, GOLD2], [2.6, 0.1, LAV], [4.4, 0.12, NEB]].forEach(([ang, r, m]) => {
  const k = new T.Mesh(ball(r, 1), m); k.position.set(Math.sin(ang) * 1.68, 0.06 + r * 0.6, Math.cos(ang) * 1.68); RING.add(k);
});
// ---- fx: soft stars drifting off the shell
fx('body', [0, 1.8, 0], 'stars', { onPart: true, color: 0xffffff, color2: 0xb98cff, rate: 5, size: [0.22, 0], speed: [0.1, 0.35] });
// ==== MODEL END
