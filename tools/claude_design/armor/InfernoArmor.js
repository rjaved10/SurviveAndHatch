// META {"name":"Inferno Armor","rarity":"Legendary","egg":"Gear","anim":"None","accent":"#ffb03a","bg":"#1a1214","cam":[3.2,2.2,-5.4],"look":[0,0.3,0]}
// ==== MODEL START
// INFERNO ARMOR (Legendary Volcano armor): obsidian plate edged in antique gold, a blazing lava heart in a gold
// sunburst frame, glowing ribs, HUGE three-tier pauldrons crowned with flame-tipped spikes, curling horns rising
// off the back of the collar. Menacing, top tier. Origin = UpperTorso centre (2 x 1.6 x 1), front -Z.
const PI = Math.PI;
const OBS = S(0x161011), OBS2 = S(0x241a1a), GOLD = S(0xd9962a), GOLDD = S(0x9a6414);
const LAVA = G(0xff5a10), LAVA2 = G(0xffb03a), CORE = G(0xffe9a0), FLAME = G(0xff8a1a);
// chest + back plates, sides, gold edging
put(root, box(1.94, 1.4, 0.16), OBS, [0, -0.05, -0.58]);
put(root, box(1.94, 1.4, 0.16), OBS2, [0, -0.05, 0.58]);
[-1, 1].forEach((sx) => {
  put(root, box(0.14, 1.26, 1.16), OBS2, [sx * 1.05, -0.12, 0]);
  put(root, box(0.1, 1.36, 0.1), GOLD, [sx * 0.94, -0.05, -0.68]); // gold edge down the front
});
put(root, box(1.98, 0.1, 0.12), GOLD, [0, 0.62, -0.68]);
// GLOWING RIBS: 3 lava bars each side under the heart, sweeping down + out
[-1, 1].forEach((sx) => [0, 1, 2].forEach((k) => {
  put(root, box(0.56 - k * 0.06, 0.08, 0.06), LAVA, [sx * (0.42 + k * 0.03), -0.18 - k * 0.2, -0.68], [0, 0, sx * (0.32 + k * 0.08)]);
}));
// THE LAVA HEART: gold sunburst rays, a gold frame, a big glowing gem with a white-hot core
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * PI * 2;
  put(root, box(0.1, 0.26, 0.05), GOLDD, [Math.sin(a) * 0.42, 0.22 + Math.cos(a) * 0.42, -0.68], [0, 0, -a]);
}
put(root, box(0.62, 0.62, 0.1), GOLD, [0, 0.22, -0.72], [0, 0, PI / 4]);
put(root, box(0.46, 0.46, 0.12), LAVA, [0, 0.22, -0.75], [0, 0, PI / 4]);
put(root, box(0.26, 0.26, 0.14), CORE, [0, 0.22, -0.79], [0, 0, PI / 4]);
// collar + HORNS curling up off the back (segment chains, obsidian -> lava tips)
put(root, box(1.2, 0.36, 0.16), OBS2, [0, 0.9, 0.4]);
put(root, box(1.24, 0.08, 0.18), GOLD, [0, 1.08, 0.4]);
[-1, 1].forEach((sx) => {
  chain(root, [[sx * 0.48, 0.92, 0.42], [sx * 0.72, 1.32, 0.56], [sx * 0.78, 1.72, 0.44], [sx * 0.64, 1.98, 0.18]], 0.13, 0.05, OBS, 5);
  put(root, box(0.1, 0.1, 0.1), LAVA2, [sx * 0.64, 1.98, 0.18], [PI / 4, 0, PI / 4]);
});
// HUGE PAULDRONS: 3 tiers, gold rims, lava glowing under each, then 3 flame-tipped spikes
[-1, 1].forEach((sx) => {
  [[0.96, 1.1, 1.32, 0.0], [0.74, 1.0, 1.38, 0.34], [0.52, 0.86, 1.3, 0.68]].forEach(([y, w, d, tilt], i) => {
    const x = sx * (1.06 + i * 0.15);
    put(root, box(w, 0.24, d), i % 2 ? OBS2 : OBS, [x, y, 0], [0, 0, -sx * tilt]);
    put(root, box(w * 0.94, 0.06, d + 0.04), GOLD, [x, y + 0.13, 0], [0, 0, -sx * tilt]);
    put(root, box(w * 0.9, 0.06, d * 0.9), LAVA, [x + sx * 0.03, y - 0.14, 0], [0, 0, -sx * tilt]);
  });
  [[-0.34, 0.8, 0.16], [0.02, 1.0, 0.2], [0.36, 0.7, 0.14]].forEach(([z, len, r]) => {
    const base = [sx * 1.12, 1.06, z], dir = [sx * 0.4, 1, z * 0.6];
    spike(root, base, dir, len, r, OBS, 4);
    const d = Math.hypot(dir[0], dir[1], dir[2]);
    spike(root, [base[0] + dir[0] / d * len * 0.55, base[1] + dir[1] / d * len * 0.55, base[2] + dir[2] / d * len * 0.55], dir, len * 0.5, r * 0.55, FLAME, 4); // (flame sheathes the top half - no gap)
  });
});
// belt: gold with a lava gem buckle + hanging obsidian tassets
put(root, box(2.24, 0.24, 1.34), OBS, [0, -0.76, 0]);
put(root, box(2.26, 0.06, 1.36), GOLD, [0, -0.64, 0]);
put(root, box(0.44, 0.36, 0.1), GOLD, [0, -0.76, -0.7]);
put(root, box(0.22, 0.22, 0.12), LAVA2, [0, -0.76, -0.75], [0, 0, PI / 4]);
[-1, 1].forEach((sx) => {
  put(root, box(0.56, 0.4, 0.1), OBS2, [sx * 0.6, -1.06, -0.66], [0.15, 0, 0]);
  put(root, box(0.5, 0.05, 0.11), LAVA, [sx * 0.6, -1.2, -0.68], [0.15, 0, 0]);
});
fx("Body", [0, 0.22, -0.8], "embers", { rate: 6 });
// ==== MODEL END
