// META {"name":"Magma Mail","rarity":"Epic","egg":"Gear","anim":"None","accent":"#ff5a10","bg":"#1a1214","cam":[3.0,2.0,-5.0],"look":[0,0.15,0]}
// ==== MODEL START
// MAGMA MAIL (Epic Volcano armor): dark volcanic plate split by real lava FISSURES (wandering, tapering, scorched
// edges - like the gear box), a glowing magma core in the chest, a raised collar, spiked layered pauldrons.
// Origin = UpperTorso centre (2 x 1.6 x 1), front -Z.
const PI = Math.PI;
const ROCK = S(0x2b1d1a), ROCK2 = S(0x3a2722), SCORCH = S(0x120a08), LAVA = G(0xff5a10), LAVA2 = G(0xffc04a), CORE = G(0xffe08a);
const OBS = S(0x16100f);
// a fissure on a face at depth z (points [x, y]), thick middle -> thin tips, scorched groove behind
const fissure = (z, pts, wm) => {
  const n = pts.length - 1;
  for (let k = 0; k < n; k++) {
    const [u0, v0] = pts[k], [u1, v1] = pts[k + 1], w = wm * (0.3 + 0.7 * Math.sin(PI * (k + 0.5) / n));
    const len = Math.hypot(u1 - u0, v1 - v0) + w * 0.7, ang = Math.atan2(v1 - v0, u1 - u0);
    put(root, box(len, w + 0.06, 0.04), SCORCH, [(u0 + u1) / 2, (v0 + v1) / 2, z + Math.sign(z) * -0.01], [0, 0, ang]);
    put(root, box(len, w, 0.06), LAVA, [(u0 + u1) / 2, (v0 + v1) / 2, z], [0, 0, ang]);
  }
};
// chest + back plates, sides
put(root, box(1.9, 1.38, 0.16), ROCK, [0, -0.06, -0.58]);
put(root, box(1.9, 1.38, 0.16), ROCK2, [0, -0.06, 0.58]);
[-1, 1].forEach((sx) => put(root, box(0.14, 1.24, 1.14), ROCK2, [sx * 1.04, -0.12, 0]));
// raised pecs (two slabs) framing the core
[-1, 1].forEach((sx) => put(root, box(0.72, 0.5, 0.1), ROCK2, [sx * 0.48, 0.3, -0.68], [0, sx * 0.12, 0]));
// THE MAGMA CORE: an obsidian ring with a glowing heart
put(root, box(0.5, 0.5, 0.1), OBS, [0, 0.12, -0.72], [0, 0, PI / 4]);
put(root, box(0.36, 0.36, 0.12), LAVA, [0, 0.12, -0.74], [0, 0, PI / 4]);
put(root, box(0.18, 0.18, 0.14), CORE, [0, 0.12, -0.77], [0, 0, PI / 4]);
// fissures spreading out of the core + one on the back
fissure(-0.67, [[0.1, -0.08], [0.24, -0.3], [0.2, -0.48], [0.4, -0.66]], 0.1);
fissure(-0.67, [[-0.12, -0.06], [-0.36, -0.22], [-0.5, -0.46], [-0.74, -0.58]], 0.09);
fissure(0.67, [[-0.5, 0.5], [-0.24, 0.2], [0.02, 0.12], [0.18, -0.2], [0.5, -0.42]], 0.12);
// the collar: a raised guard round the neck (front split, high at the back)
put(root, box(1.1, 0.34, 0.14), ROCK2, [0, 0.86, 0.38]);
[-1, 1].forEach((sx) => put(root, box(0.14, 0.3, 0.6), ROCK2, [sx * 0.52, 0.84, 0.06]));
// PAULDRONS: layered + two obsidian spikes each, lava under the edges
[-1, 1].forEach((sx) => {
  [[0.9, 1.0, 1.2, 0.0], [0.7, 0.9, 1.26, 0.34], [0.5, 0.76, 1.2, 0.66]].forEach(([y, w, d, tilt], i) => {
    put(root, box(w, 0.22, d), i % 2 ? ROCK2 : ROCK, [sx * (1.02 + i * 0.13), y, 0], [0, 0, -sx * tilt]);
    put(root, box(w * 0.9, 0.06, d * 0.9), LAVA, [sx * (1.05 + i * 0.13), y - 0.13, 0], [0, 0, -sx * tilt]);
  });
  spike(root, [sx * 1.08, 1.0, -0.22], [sx * 0.45, 1, 0], 0.62, 0.14, OBS, 4);
  spike(root, [sx * 1.12, 0.98, 0.26], [sx * 0.6, 0.9, 0.2], 0.46, 0.11, OBS, 4);
});
// belt: obsidian with lava-lit studs
put(root, box(2.2, 0.22, 1.32), OBS, [0, -0.74, 0]);
[-0.7, -0.35, 0.35, 0.7].forEach((x) => put(root, box(0.12, 0.12, 0.06), LAVA2, [x, -0.74, -0.68], [0, 0, PI / 4]));
// ==== MODEL END
