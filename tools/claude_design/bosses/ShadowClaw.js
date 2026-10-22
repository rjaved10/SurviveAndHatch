// META {"name":"Shadow Claw","rarity":"Common","egg":"Disaster","anim":"Boss","accent":"#b06aff","bg":"#0a0614","cam":[-12,7,-14],"look":[0,3.5,0]}
// ==== MODEL START
// SHADOW'S STRIKE (the Night Terror's): a huge clawed SHADOW HAND bursting up out of a glowing crack in the floor,
// fingers curled to snatch, violet claws, wisps peeling off it. Grabs whoever stands on the warning circle. Faces -Z
// (the palm opens toward -Z), ground y = 0, ~7.5 tall.
const ARM = S(0x22163a), ARM2 = S(0x30205a), VOIDC = P(0x05030a), CRACK = G(0xb06aff), CLAW = G(0xe0b0ff), WISP = S(0x3a2866);
const CLAWB = bone('Claw', null, [0, 0, 0]);
// the crack in the floor: a dark puddle, glowing fissures radiating out
put(CLAWB, new T.CylinderGeometry(3.0, 3.2, 0.2, 14), VOIDC, [0, 0.1, 0]);
for (let k = 0; k < 7; k++) {
  const a = k / 7 * Math.PI * 2 + 0.2, L = 1.6 + (k % 3) * 0.6;
  put(CLAWB, box(L, 0.12, 0.28), CRACK, [Math.cos(a) * (2.6 + L / 2), 0.08, Math.sin(a) * (2.6 + L / 2)], [0, -a, 0]);
}
// the forearm, rising + leaning forward a little
limb(CLAWB, [0, 0, 0.6], [0, 4.0, 0], 1.1, 0.9, ARM, 7);
put(CLAWB, new T.TorusGeometry(1.0, 0.14, 4, 12), CRACK, [0, 2.6, 0.2], [Math.PI / 2, 0, 0]); // a glowing band round the wrist
// the palm + four curled fingers (two segments each) reaching forward, a thumb
put(CLAWB, blob(1.3, 1.1, 0.7, 1), ARM2, [0, 4.9, -0.2]);
[-0.9, -0.3, 0.3, 0.9].forEach((x, i) => {
  const b = [x * 1.05, 5.8, -0.3], m = [x * 1.25, 7.0 + (i === 1 || i === 2 ? 0.3 : 0), -0.9], t = [x * 1.3, 7.2 + (i === 1 || i === 2 ? 0.3 : 0), -2.0];
  limb(CLAWB, b, m, 0.32, 0.28, ARM2, 6);
  limb(CLAWB, m, t, 0.28, 0.24, ARM, 6);
  spike(CLAWB, t, [0, -0.6, -1], 1.0, 0.24, CLAW, 4); // the claw, curling down toward you
});
limb(CLAWB, [-1.2, 4.6, -0.4], [-2.2, 5.6, -1.4], 0.34, 0.3, ARM2, 6); // thumb
spike(CLAWB, [-2.2, 5.6, -1.4], [0.2, -0.3, -1], 0.9, 0.22, CLAW, 4);
// wisps of shadow peeling off the arm
[[0.9, 1.6, 0.8, 1], [-1.0, 2.4, 0.6, -1], [0.7, 3.4, 0.9, 1]].forEach(([x, y, z, sd]) => spike(CLAWB, [x, y, z], [sd * 0.8, 0.6, 0.4], 1.4, 0.35, WISP, 4));
anim('Idle', { dur: 2, loop: true, keys: [{ t: 0, b: { Claw: [0, 0, 0] } }, { t: 1, b: { Claw: [0, 0, 0] } }] });
// ==== MODEL END
