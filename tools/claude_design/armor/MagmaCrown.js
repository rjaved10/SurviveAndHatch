// META {"name":"Magma Crown","rarity":"Exclusive","egg":"Gear","anim":"None","accent":"#ff5028","bg":"#1a1214","cam":[1.6,1.6,-2.8],"look":[0,0.4,0]}
// ==== MODEL START
// MAGMA CROWN (the Molten Guardian's EXCLUSIVE drop, 1%): an antique-gold band set with lava gems, a ring of tall
// obsidian spires with molten tips, the tallest at the front with a big lava gem, and a floating ring of embers
// over it. Worn on the Head: origin = the crown's base centre (sits on top of a ~1.2 wide head), front -Z.
const PI = Math.PI;
const GOLD = S(0xd9962a), GOLDD = S(0x9a6414), OBS = S(0x161011), LAVA = G(0xff5a10), LAVA2 = G(0xffb03a), CORE = G(0xffe9a0);
const R = 0.62, N = 14;
// the band: two gold rings (a thick lower one, a thin upper lip) round the head
for (let k = 0; k < N; k++) {
  const a = (k / N) * PI * 2, L = 2 * R * Math.tan(PI / N) + 0.04;
  put(root, box(L, 0.26, 0.12), k % 2 ? GOLDD : GOLD, [Math.sin(a) * R, 0.13, -Math.cos(a) * R], [0, -a, 0]);
  put(root, box(L, 0.06, 0.16), GOLD, [Math.sin(a) * (R + 0.01), 0.29, -Math.cos(a) * (R + 0.01)], [0, -a, 0]);
}
// lava gems round the band
for (let k = 0; k < 7; k++) {
  const a = ((k + 0.5) / 7) * PI * 2;
  put(root, box(0.14, 0.14, 0.06), LAVA, [Math.sin(a) * (R + 0.07), 0.13, -Math.cos(a) * (R + 0.07)], [0, -a, PI / 4]);
}
// SPIRES: 7 obsidian spikes, tallest at the front, each with a molten tip
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * PI * 2, front = Math.cos(a); // 1 at the front
  const h = 0.55 + 0.45 * Math.max(0, front) + (k % 2 ? 0 : 0.12);
  const base = [Math.sin(a) * R, 0.3, -Math.cos(a) * R], dir = [Math.sin(a) * 0.18, 1, -Math.cos(a) * 0.18];
  spike(root, base, dir, h, 0.13, OBS, 4);
  const d = Math.hypot(dir[0], dir[1], dir[2]);
  spike(root, [base[0] + dir[0] / d * h * 0.55, base[1] + dir[1] / d * h * 0.55, base[2] + dir[2] / d * h * 0.55], dir, h * 0.5, 0.075, LAVA2, 4); // (the molten tip sheathes the spike's top half - no gap)
}
// the front gem: big, gold-set, white-hot core
put(root, box(0.36, 0.36, 0.08), GOLD, [0, 0.42, -R - 0.08], [0, 0, PI / 4]);
put(root, box(0.26, 0.26, 0.1), LAVA, [0, 0.42, -R - 0.11], [0, 0, PI / 4]);
put(root, box(0.13, 0.13, 0.12), CORE, [0, 0.42, -R - 0.14], [0, 0, PI / 4]);
// a floating ring of embers over the crown
for (let k = 0; k < 10; k++) {
  const a = (k / 10) * PI * 2;
  put(root, box(0.08, 0.08, 0.08), k % 2 ? LAVA : LAVA2, [Math.sin(a) * 0.4, 1.32 + (k % 2) * 0.05, -Math.cos(a) * 0.4], [PI / 4, a, PI / 4]);
}
fx("Body", [0, 1.1, 0], "embers", { rate: 5 });
// ==== MODEL END
