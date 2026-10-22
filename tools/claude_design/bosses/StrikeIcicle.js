// META {"name":"Giant Icicle","rarity":"Common","egg":"Strike","anim":"Boss","accent":"#8fd8ff","bg":"#13202c","cam":[-14,8,-16],"look":[0,6,0]}
// ==== MODEL START
// FROZEN'S ICICLES strike (owner: "every disaster strike ... 1000x better looking"): a GIANT icicle cluster - a big
// main spike with smaller ones round it, all hanging from a frozen chunk capped with snow - that drops out of the
// sky point-first and spears the ground. Point at y = 0 (the ground it hits), ~12 tall.
const ICE = S(0xbfe9ff), ICE2 = S(0x9fd8f6), ICE3 = S(0x7fc0ea), SNOW = S(0xf4f9ff), SNOW2 = S(0xdde9f5), CORE = G(0xd9f8ff);
const BODY = bone('Icicle', null, [0, 6, 0]);
// the frozen chunk at the top (y 9.4..11.2) + its snow cap (y 11.2..12.0)
put(BODY, new T.CylinderGeometry(2.6, 2.9, 1.8, 7).rotateY(0.3), ICE3, [0, 10.3, 0]);
put(BODY, new T.CylinderGeometry(2.4, 2.8, 0.8, 7).rotateY(0.3), SNOW, [0, 11.6, 0]);
for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; put(BODY, blob(0.8, 0.5, 0.8, 1), SNOW2, [Math.cos(a) * 1.7, 12.2, Math.sin(a) * 1.7]); }
// the main spike: from the chunk's bottom (y 9.4) down to the point (y 0)
spike(BODY, [0, 9.4, 0], [0, -1, 0], 9.4, 1.9, ICE, 7);
put(BODY, new T.OctahedronGeometry(0.7, 0), CORE, [0, 6.5, -1.3]).scale.set(0.4, 1.6, 0.4); // a glint inside its front face
// smaller spikes round it, also hanging from the chunk's bottom
for (let k = 0; k < 6; k++) {
  const a = k / 6 * Math.PI * 2 + 0.4;
  const r = 2.0;
  spike(BODY, [Math.cos(a) * r, 9.4, Math.sin(a) * r], [Math.cos(a) * 0.12, -1, Math.sin(a) * 0.12], 3.0 + (k % 3) * 1.4, 0.6, k % 2 ? ICE2 : ICE, 5);
}
anim('Idle', { dur: 1, loop: true, keys: [{ t: 0, b: {} }] });
// ==== MODEL END
