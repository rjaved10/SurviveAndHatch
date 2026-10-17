// META {"name":"Cosmic Emergence","rarity":"Site","egg":"Cosmic","anim":"Site","accent":"#c46bff","bg":"#0a0716","cam":[0,7,12],"look":[0,0.8,0]}
// ==== MODEL START
// COSMIC EMERGENCE (BlackHole + VoidRift): a VOID PORTAL - the ground is torn away into deep space: a starry
// black hole (pitch black, scattered star points) ringed by a glowing ACCRETION RIM (magenta + white-hot inner band,
// glowing spiral arms swirling into it), dark violet rock cracked with void light round it, and a ring of
// FLOATING ROCK SHARDS hanging in the air round the portal (purple crystal veins, glowing undersides) with
// little rubble pedestals beneath them.
// fx: stars twinkling up out of the void, purple void souls drifting off the rim, glitter round the shards.
let _s = 97; const rnd = () => { _s = (_s * 16807) % 2147483647; return (_s - 1) / 2147483646; };
const R = (a, b) => a + (b - a) * rnd();
const lathe = (pts, seg) => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), seg || 18);
const PROF = [[2.35, 0.05], [2.6, 0.35], [3.1, 0.5], [3.9, 0.35], [4.6, 0.12], [5.0, 0.0]];
const surfY = (r) => { for (let i = 0; i < PROF.length - 1; i++) { const [a, ya] = PROF[i], [b, yb] = PROF[i + 1]; if (r <= b) return ya + (yb - ya) * Math.max(0, (r - a) / (b - a)); } return 0; };
const at = (a, r, up) => [Math.sin(a) * r, surfY(r) + (up || 0), -Math.cos(a) * r];
const ROCK = S(0x2c2240), ROCK2 = S(0x1c1630), ROCK3 = S(0x40325c), VOID = P(0x050309),
  RIM = G(0xc46bff), RIM2 = G(0xff5ad8), HOT = G(0xf4e8ff), CY = G(0x6ad8ff), STAR = G(0xffffff);
// the black hole: pitch-black void with star points scattered in it
put(root, new T.CylinderGeometry(2.3, 2.3, 0.05, 24), VOID, [0, 0.025, 0]);
for (let i = 0; i < 26; i++) {
  const a = i * 2.39996, r = 0.25 + Math.sqrt((i + 0.5) / 26) * 1.75, s = (i % 4 === 0) ? 0.07 : 0.04;
  put(root, ball(s, 0), i % 5 === 0 ? CY : STAR, [Math.sin(a) * r, 0.06, -Math.cos(a) * r]);
}
// the ACCRETION RIM: a fat glowing magenta torus, a white-hot inner band, a thin cyan outer band
const tor = (r, t, mat, y) => { const g = new T.TorusGeometry(r, t, 5, 32); g.rotateX(Math.PI / 2); put(root, g, mat, [0, y, 0]); };
tor(2.12, 0.16, RIM, 0.16);
tor(1.93, 0.07, HOT, 0.1);
tor(2.4, 0.05, CY, 0.08);
// glowing spiral arms swirling into the rim (lying flat on the void)
for (let i = 0; i < 5; i++) {
  const a0 = i / 5 * Math.PI * 2, pts = [];
  for (let k = 0; k <= 6; k++) { const u = k / 6, a = a0 + u * 2.2, r = 1.85 - u * 1.1; pts.push([Math.sin(a) * r, 0.07, -Math.cos(a) * r]); }
  chain(root, pts, 0.07, 0.025, i % 2 ? RIM2 : RIM, 4);
}
// the torn ground round the portal: dark violet rock with a pitch-black inner lip
put(root, lathe(PROF, 24), ROCK, [0, 0, 0]);
put(root, lathe([[2.3, 0.06], [2.48, 0.22], [2.62, 0.36]], 24), ROCK2, [0, 0, 0]);
// void cracks glowing across the rock
for (let i = 0; i < 8; i++) {
  let a = i / 8 * Math.PI * 2 + 0.2, r = 2.5;
  let p = at(a, r, 0.04);
  for (let k = 0; k < 4; k++) {
    r += R(0.45, 0.6); a += R(-0.15, 0.15);
    const q = at(a, r, 0.04);
    limb(root, p, q, 0.065 - k * 0.01, 0.055 - k * 0.01, k < 2 ? RIM : CY, 4);
    p = q;
  }
}
// FLOATING ROCK SHARDS ringing the portal: jagged rocks (pointed bottoms), crystal veins, glowing undersides
const shard = (a, r, y, s, spin) => {
  const g = new T.Group(); g.position.set(Math.sin(a) * r, y, -Math.cos(a) * r); g.rotation.set(0.15, spin, 0.2); root.add(g);
  const add = (geo, m, x, yy, z, rx, rz) => { const k = new T.Mesh(geo, m); k.position.set(x, yy, z); k.rotation.set(rx || 0, 0, rz || 0); g.add(k); return k; };
  add(blob(s, s * 0.45, s * 0.85, 0), ROCK3, 0, 0, 0);
  add(cone(s * 0.8, s * 1.4, 5), ROCK2, 0, -s * 0.85, 0, Math.PI, 0); // pointed bottom
  add(new T.ConeGeometry(s * 0.22, s * 0.9, 5), RIM, s * 0.35, s * 0.45, 0, 0, -0.3); // a crystal growing out of it
  add(new T.ConeGeometry(s * 0.16, s * 0.6, 5), CY, -s * 0.3, s * 0.35, s * 0.2, 0.3, 0.4);
  add(ball(s * 0.18, 0), HOT, 0, -s * 1.5, 0); // a glowing drip at the tip
};
for (let i = 0; i < 8; i++) {
  const a = i / 8 * Math.PI * 2 + 0.2, r = 3.6 + (i % 2) * 0.55;
  const y = 1.3 + (i % 3) * 0.55, s = 0.5 + (i % 2 ? 0 : 0.18);
  shard(a, r, y, s, i * 0.9);
  // the rubble pedestal it tore free from
  put(root, blob(0.45, 0.2, 0.4, 0), ROCK2, at(a, r, 0.12), [0, a, 0]);
  put(root, cone(0.14, 0.32, 4), i % 2 ? RIM : CY, at(a, r, 0.32));
}
// tiny floating pebbles hanging closer in (still outside the open centre)
for (let i = 0; i < 10; i++) {
  const a = i / 10 * Math.PI * 2 + 0.55, r = R(2.8, 3.2);
  put(root, blob(0.13, 0.1, 0.12, 0), ROCK3, [Math.sin(a) * r, R(0.9, 1.6), -Math.cos(a) * r], [R(0, 2), R(0, 2), 0]);
}
// a few tall rock spires leaning out at the edge, crystal tipped
[0.65, 2.75, 4.85].forEach((a, i) => {
  const base = at(a, 4.5, 0), dir = [Math.sin(a) * 0.3, 1, -Math.cos(a) * 0.3], h = 2.2 + i * 0.3;
  limb(root, base, [base[0] + dir[0] * h, base[1] + h, base[2] + dir[2] * h], 0.42, 0.16, ROCK, 5);
  spike(root, [base[0] + dir[0] * h, base[1] + h, base[2] + dir[2] * h], dir, 0.6, 0.18, RIM, 5);
});
// nothing may dip under the ground (y = 0): lift any piece that does
root.updateMatrixWorld(true);
root.children.slice().forEach((m) => { const b = new T.Box3().setFromObject(m); if (b.min.y < 0) m.position.y -= b.min.y; });
// fx
fx('body', [0, 0.2, 0], 'stars', { color: 0xffffff, color2: 0xc46bff, rate: 10, speed: [0.4, 1.0], spread: 30, accel: [0, 0.5, 0], light: 8 });
fx('body', [0, 0.25, 0], 'souls', { color: 0xc46bff, color2: 0x5a2aff, rate: 8, spread: 40 });
fx('body', [0, 1.8, 0], 'glitter', { color: 0xff9af0, color2: 0x6ad8ff, rate: 8 });
// ==== MODEL END
