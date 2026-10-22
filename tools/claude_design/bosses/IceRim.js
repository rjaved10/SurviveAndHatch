// META {"name":"Ice Patch Rim","rarity":"Common","egg":"Strike","anim":"Boss","accent":"#8fd8ff","bg":"#13202c","cam":[-18,12,-20],"look":[0,0,0]}
// ==== MODEL START
// FROZEN'S ICE PATCH strike: the crust round the sheet of ice - jagged ice crystals sticking up round an oval
// (radius 1 x 1, the game stretches it to the patch's size), frost lumps between them, glowing frost sparkles.
// Designed at 10 x 8 (half-sizes); ground y = 0.
const ICE = S(0xbfe9ff), ICE2 = S(0x9fd8f6), ICE3 = S(0x7fc0ea), SNOW = S(0xf4f9ff), SPARK = G(0xe8fbff);
const RIM = bone('Rim', null, [0, 0, 0]);
const RX = 10, RZ = 8;
for (let k = 0; k < 30; k++) {
  const a = k / 30 * Math.PI * 2;
  const p = [Math.cos(a) * RX, 0, Math.sin(a) * RZ];
  const out = [Math.cos(a) * 0.35, 1, Math.sin(a) * 0.35];
  spike(RIM, p, out, 1.2 + ((k * 7) % 5) * 0.45, 0.45 + (k % 3) * 0.12, [ICE, ICE2, ICE3][k % 3], 5); // a crystal
  spike(RIM, [Math.cos(a - 0.06) * (RX - 0.7), 0, Math.sin(a - 0.06) * (RZ - 0.7)], [Math.cos(a) * 0.6, 1, Math.sin(a) * 0.6], 0.8 + (k % 2) * 0.4, 0.3, ICE, 4); // a small one leaning out beside it
  if (k % 2) put(RIM, blob(0.7, 0.35, 0.6, 1), SNOW, [Math.cos(a + 0.14) * RX, 0.2, Math.sin(a + 0.14) * RZ]); // frost lump
}
for (let k = 0; k < 8; k++) { // sparkles over the sheet
  const a = k / 8 * Math.PI * 2 + 0.3, d = 0.35 + (k % 3) * 0.2;
  const p = [Math.cos(a) * RX * d, 0.6, Math.sin(a) * RZ * d];
  put(RIM, box(0.7, 0.12, 0.12), SPARK, p);
  put(RIM, box(0.12, 0.12, 0.7), SPARK, p);
}
anim('Idle', { dur: 1, loop: true, keys: [{ t: 0, b: {} }] });
// ==== MODEL END
