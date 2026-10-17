// META {"name":"Abyss Egg","rarity":"Tier 8","egg":"Abyss","anim":"Egg","accent":"#3affea","bg":"#050d1c","cam":[0,2.6,10],"look":[0,1.9,0]}
// ==== MODEL START
// ABYSS EGG (tier 8): a deep-sea egg - midnight-navy shell with rows of glowing photophore spots (cyan + magenta,
// like a lanternfish), a spiny back fin, five purple tentacles rising out of the seabed and curling up round it
// (glowing sucker rows, glowing tips curling outward), and a glowing ANGLER LURE arching over the front from the
// top tip. 2 fx: rising bubbles + the lure's glimmer (with a light).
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
const DEEP = S(0x123358), DEEP2 = S(0x0a1e3a), DEEP3 = S(0x1d4a72), TENT = S(0x5f2a8f), TENT2 = S(0x46206c);
const SUCK = S(0xd59ae0), FIN = S(0x1f5f7a), STALK = S(0x2a2a52), ROCK = S(0x24304a);
const GCY = G(0x3affea), GMA = G(0xff4fd8), GLURE = G(0xe8ff6a), GW = G(0xffffff);
// shell: navy, a darker base, a lighter top cap
put(root, eggGeo(0, Math.PI, 14, 16), DEEP);
put(root, eggGeo(0, Math.PI * 0.25, 4, 16, 0.012), DEEP2);
put(root, eggGeo(Math.PI * 0.8, Math.PI, 3, 16, 0.012), DEEP3);
// PHOTOPHORES: three wavy rows of glowing spots round the shell, plus a few big lone ones
[[0.95, 0.1, GCY], [1.7, 0.0, GMA], [2.4, 0.15, GCY]].forEach(([y0, ph, gm], row) => {
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + row * 0.22, y = y0 + Math.sin(a * 3 + ph) * 0.08;
    const s = row === 1 ? 0.07 : i % 2 ? 0.06 : 0.085;
    onS(flat(s, 0.03, s, 0), gm, y, a, 0.0);
  }
});
[[2.0, 0.35, 0.16], [1.3, -0.45, 0.13], [2.0, 3.0, 0.14], [1.25, 2.4, 0.12]].forEach(([y, a, s]) => {
  onS(flat(s * 1.35, 0.03, s * 1.35, 0), DEEP2, y, a, 0.0);
  onS(flat(s, 0.05, s, 0), GCY, y, a, 0.01);
});
// SPINY BACK FIN: a row of rays with a membrane, down the back (+Z)
for (let i = 0; i < 6; i++) {
  const y = 2.7 - i * 0.32, b = ePt(y, Math.PI, -0.02), n = eN(y, Math.PI);
  const len = 0.55 - Math.abs(i - 2) * 0.06;
  spike(root, b, [n[0], n[1] + 0.35, n[2]], len + 0.15, 0.08, STALK, 4);
  const fm = put(root, box(0.05, 0.3, len * 0.85), FIN, ePt(y - 0.1, Math.PI, len * 0.3)); fm.rotation.set(-0.3 - i * 0.05, 0, 0);
}
// FIVE TENTACLES out of the seabed, hugging the shell, curling outward at the top
for (let k = 0; k < 5; k++) {
  const a0 = (k / 5) * Math.PI * 2 + Math.PI / 5, tw = (k % 2 ? 1 : -1) * 0.35;
  const top = 1.9 + (k % 3) * 0.28;
  const n = eN(top, a0 + tw), sp = ePt(top, a0 + tw, 0.1);
  const ctrl = [
    [Math.sin(a0 - tw) * 0.78, 0.13, -Math.cos(a0 - tw) * 0.78],
    ePt(0.4, a0 - tw * 0.7, 0.08), ePt(0.75, a0 - tw * 0.4, 0.06), ePt(1.15, a0 - tw * 0.1, 0.06), ePt(top - 0.4, a0 + tw * 0.6, 0.06), sp,
    [sp[0] + n[0] * 0.45, sp[1] + 0.3, sp[2] + n[2] * 0.45],
    [sp[0] + n[0] * 0.75, sp[1] + 0.12, sp[2] + n[2] * 0.75],
    [sp[0] + n[0] * 0.7, sp[1] - 0.15, sp[2] + n[2] * 0.7],
    [sp[0] + n[0] * 0.52, sp[1] - 0.12, sp[2] + n[2] * 0.52],
  ];
  const P2 = curvePts(ctrl, 13);
  for (let i = 0; i < P2.length - 1; i++) {
    const r1 = 0.2 - i * 0.012, r2 = 0.2 - (i + 1) * 0.012;
    limb(root, P2[i], P2[i + 1], r1, r2, i % 2 ? TENT : TENT2, 5);
    if (i % 2 === 1 || i > 8) put(root, ball(r1, 0), TENT, P2[i]);
    // suckers face away from the shell, glowing every few
    if (i > 1 && i < 11 && i % 2 === 0) {
      const p = P2[i], rr = Math.hypot(p[0], p[2]) || 1;
      put(root, ball(r1 * 0.42, 0), i % 4 === 0 ? GMA : SUCK, [p[0] + p[0] / rr * r1 * 0.85, p[1], p[2] + p[2] / rr * r1 * 0.85]);
    }
  }
  put(root, ball(0.08, 0), GMA, P2[P2.length - 1]);
}
// seabed rocks round the roots
[[0.6, 1.25, 0.24], [2.4, 1.3, 0.2], [4.3, 1.2, 0.26], [3.4, 1.35, 0.16]].forEach(([a, r, s]) =>
  put(root, blob(s * 1.3, s * 0.7, s, 0), ROCK, [Math.sin(a) * r, s * 0.45, -Math.cos(a) * r], [0, a, 0]));
// THE ANGLER LURE: a jointed stalk out of the top tip arching over the front, a big glowing bulb
const LP = curvePts([[0, 3.12, 0.05], [0, 3.62, 0.2], [0, 4.02, -0.2], [0, 4.0, -0.8], [0, 3.72, -1.12]], 8);
for (let i = 0; i < LP.length - 1; i++) { limb(root, LP[i], LP[i + 1], 0.1 - i * 0.005, 0.1 - (i + 1) * 0.005, STALK, 5); if (i) put(root, ball(0.1 - i * 0.005, 0), STALK, LP[i]); }
LP.forEach((p, i) => { if (i % 3 === 1) put(root, ball(0.06, 0), GCY, [p[0], p[1] + 0.07, p[2]]); });
const BULB = [0, 3.5, -1.2];
limb(root, LP[LP.length - 1], [0, 3.62, -1.18], 0.06, 0.05, STALK, 5);
put(root, ball(0.24, 1), GLURE, BULB);
put(root, ball(0.1, 0), GW, [0, 3.53, -1.42]);
[-1, 1].forEach((sd) => put(root, flat(0.04, 0.16, 0.12, 0), FIN, [sd * 0.2, 3.6, -1.15], [0, 0, sd * 0.5])); // little frills
put(root, new T.TorusGeometry(0.27, 0.025, 4, 12), STALK, BULB, [0, 0, 0]);
// ---- fx: bubbles rising off the seabed, a glimmer round the lure
fx('body', [0, 0.4, 0], 'bubbles', { color: 0xbff4ff, color2: 0x3affea, rate: 5, spread: 60 });
fx('body', BULB, 'glitter', { color: 0xe8ff6a, color2: 0x3affea, rate: 6, size: [0.13, 0], speed: [0.15, 0.4], light: 5 });
// ==== MODEL END
