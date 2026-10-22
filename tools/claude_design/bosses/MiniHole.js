// META {"name":"Mini Black Hole","rarity":"Common","egg":"Strike","anim":"Boss","accent":"#c77dff","bg":"#0d0a1c","cam":[-16,9,-18],"look":[0,5,0]}
// ==== MODEL START
// COSMIC'S BLACK HOLE strike (the Devourer spits out a little one that wanders + sucks you in): a dark sphere, a
// glowing photon ring, a tilted accretion disk of orange -> magenta, sparks spiralling in. Centre y 5.
const VOIDC = P(0x05030c), D1 = G(0xffb04a), D2 = G(0xff5ad8), D3 = G(0x9a5cff), PH = G(0xfff3d6);
const H = bone('Hole', null, [0, 5, 0]);
put(H, ball(2.4, 3), VOIDC, [0, 5, 0]);
put(H, new T.TorusGeometry(2.55, 0.12, 6, 36), PH, [0, 5, 0]);
[[3.4, 0.35, D1], [4.3, 0.3, D2], [5.0, 0.22, D3]].forEach(([r, t, m]) => { const d = put(H, new T.TorusGeometry(r, t, 5, 48), m, [0, 5, 0]); d.rotation.set(Math.PI / 2 - 0.4, 0, 0.15); d.scale.set(1, 1, 0.35); });
for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, r = 3.6 + (k % 3) * 0.6; put(H, ball(0.18, 1), k % 2 ? PH : D1, [Math.cos(a) * r, 5 + Math.sin(a) * r * 0.45, Math.sin(a) * r * 0.75]); }
anim('Idle', { dur: 1, loop: true, keys: [{ t: 0, b: {} }] });
// ==== MODEL END
