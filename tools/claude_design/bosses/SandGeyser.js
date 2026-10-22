// META {"name":"Sand Geyser","rarity":"Common","egg":"Strike","anim":"Boss","accent":"#ffb02e","bg":"#241a10","cam":[-20,12,-24],"look":[0,6,0]}
// ==== MODEL START
// DESERT'S SAND BURST strike (owner: "every disaster strike ... 1000x better looking"): a crater of broken rock
// opens in the ground (Rim - stays on the ground) and a GEYSER of chunky sand blasts up out of it (Column - the game
// grows it up from the ground and lets it pour back down): stacked rings of sand blocks, wider as it climbs, a
// splashing crown of blocks flung outward at the top, glowing hot grains. Ground y = 0, ~15 tall, ~8 wide (the hit
// circle is 8 studs across... radius 8).
const SAND = S(0xe8b864), SAND2 = S(0xd09a48), SAND3 = S(0xf5d595), DUST = S(0xc78a3c);
const ROCK = S(0x9a7b5c), ROCK2 = S(0x7d6248), DARK = S(0x4a3420), GRAIN = G(0xffe07a);
const RIM = bone('Rim', null, [0, 0, 0]);
const COL = bone('Column', null, [0, 0, 0]);
// ---- the crater: a dark pit floor, broken rock slabs tipped up round its edge (each one resting on the ground)
put(RIM, new T.CylinderGeometry(4.4, 4.4, 0.2, 10), DARK, [0, 0.1, 0]);
for (let k = 0; k < 10; k++) {
  const a = k / 10 * Math.PI * 2 + (k % 2) * 0.12;
  const d = 5.0 + (k % 3) * 0.3;
  const h = 1.2 + (k % 3) * 0.45;
  const slab = put(RIM, box(2.0, h, 0.9), k % 2 ? ROCK : ROCK2, [Math.cos(a) * d, h / 2 - 0.1, Math.sin(a) * d]);
  slab.rotation.set(0, -a + Math.PI / 2, 0); // facing out of the crater
  slab.rotateX(-0.35); // tipped back, away from the hole (its bottom edge stays at the ground)
}
// ---- the column: 7 rings of sand blocks, each ring a bit wider and twisted from the last
for (let i = 0; i < 7; i++) {
  const y = 0.9 + i * 1.8;
  const r = 1.6 + i * 0.45;
  const n = 6 + Math.floor(i / 2);
  for (let k = 0; k < n; k++) {
    const a = k / n * Math.PI * 2 + i * 0.4;
    const b = put(COL, box(1.9, 1.8, 1.4), (i + k) % 3 === 0 ? SAND3 : (i + k) % 3 === 1 ? SAND : SAND2, [Math.cos(a) * r, y, Math.sin(a) * r]);
    b.rotation.y = -a + Math.PI / 2;
  }
  put(COL, new T.CylinderGeometry(r - 0.2, r - 0.2, 1.8, 8), DUST, [0, y, 0]); // the core, so it's solid
}
// ---- the splash crown: blocks flung up + out from the top, a few clumps falling back down
for (let k = 0; k < 9; k++) {
  const a = k / 9 * Math.PI * 2;
  const r = 4.2 + (k % 2) * 0.8;
  const b = put(COL, box(1.4, 1.4, 1.4), k % 2 ? SAND3 : SAND, [Math.cos(a) * r, 13.4 + (k % 3) * 0.6, Math.sin(a) * r]);
  b.rotation.set(0.5 * (k % 2 ? 1 : -1), -a, 0.4);
}
for (let k = 0; k < 6; k++) {
  const a = k / 6 * Math.PI * 2 + 0.3;
  put(COL, box(0.8, 0.8, 0.8), SAND2, [Math.cos(a) * 6.2, 10.5 - (k % 3) * 1.6, Math.sin(a) * 6.2]);
}
// glowing hot grains in the spray
for (let k = 0; k < 8; k++) {
  const a = k / 8 * Math.PI * 2 + 0.2;
  put(COL, ball(0.22, 1), GRAIN, [Math.cos(a) * 5.3, 12.2 + (k % 3) * 0.9, Math.sin(a) * 5.3]);
}
anim('Idle', { dur: 1, loop: true, keys: [{ t: 0, b: {} }] });
// ==== MODEL END
