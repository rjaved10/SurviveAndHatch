// META {"name":"Ember Vest","rarity":"Common","egg":"Gear","anim":"None","accent":"#ff8a2a","bg":"#1a1214","cam":[2.6,1.6,-4.6],"look":[0,0,0]}
// ==== MODEL START
// EMBER VEST (Common Volcano armor): a scorched leather vest with rock shoulder chips and ONE glowing ember gem.
// Worn on the UpperTorso: origin = torso centre, the torso is 2 x 1.6 x 1 (front = -Z). Simple + clean (tier 1).
const PI = Math.PI;
const LEATH = S(0x6b3a22), LEATH2 = S(0x56301c), DARK = S(0x2a1810), ROCK = S(0x3a2a24), STITCH = P(0xd9a066);
const GOLD = S(0xd9962a), EMBER = G(0xff6a1a), EMBER2 = G(0xffc04a);
// front + back panels, side panels
put(root, box(1.8, 1.32, 0.12), LEATH, [0, -0.08, -0.57]);
put(root, box(1.8, 1.32, 0.12), LEATH2, [0, -0.08, 0.57]);
[-1, 1].forEach((sx) => put(root, box(0.12, 1.2, 1.1), LEATH2, [sx * 1.03, -0.12, 0]));
// the vest opens in a V at the neck: two darker lapels
[-1, 1].forEach((sx) => put(root, box(0.38, 0.6, 0.06), DARK, [sx * 0.32, 0.42, -0.64], [0, 0, sx * 0.35]));
// stitching down the front edges
for (let k = 0; k < 5; k++) [-1, 1].forEach((sx) => put(root, box(0.05, 0.12, 0.04), STITCH, [sx * 0.82, 0.4 - k * 0.24, -0.64]));
// shoulder straps over the top + rock chips on the shoulders
[-1, 1].forEach((sx) => {
  put(root, box(0.5, 0.12, 1.26), LEATH, [sx * 0.6, 0.84, 0]);
  put(root, box(0.62, 0.26, 0.74), ROCK, [sx * 1.0, 0.78, 0], [0, 0, -sx * 0.28]);
  put(root, box(0.3, 0.14, 0.4), DARK, [sx * 1.12, 0.94, -0.08], [0, 0.3, -sx * 0.4]);
});
// belt + gold buckle
put(root, box(2.16, 0.22, 1.28), DARK, [0, -0.7, 0]);
put(root, box(0.34, 0.28, 0.06), GOLD, [0, -0.7, -0.66]);
put(root, box(0.18, 0.14, 0.04), DARK, [0, -0.7, -0.7]);
// THE EMBER GEM over the heart (left chest), in a little dark setting
put(root, box(0.34, 0.34, 0.06), DARK, [0.45, 0.22, -0.65], [0, 0, PI / 4]);
put(root, box(0.24, 0.24, 0.08), EMBER, [0.45, 0.22, -0.68], [0, 0, PI / 4]);
put(root, box(0.11, 0.11, 0.08), EMBER2, [0.45, 0.22, -0.71], [0, 0, PI / 4]);
// two scorch marks
put(root, box(0.3, 0.08, 0.04), DARK, [-0.45, -0.25, -0.64], [0, 0, 0.3]);
put(root, box(0.2, 0.06, 0.04), DARK, [-0.3, -0.38, -0.64], [0, 0, -0.2]);
// ==== MODEL END
