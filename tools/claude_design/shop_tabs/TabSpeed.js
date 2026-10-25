// META {"name":"TabSpeed","rarity":"Common","egg":"Meadow","anim":"None","accent":"#3aa0ff","bg":"#1a1a24","cam":[0,1.1,-6],"look":[0,1.0,0]}
// ==== MODEL START
// SHOP SIDE TAB "Speed" - BLOCK-BUILT: a chunky blue running SNEAKER seen from the side (toe to the viewer's
// right = -X), thick white sole, white laces, a glowing yellow lightning bolt on the side and a little white
// wing on the heel. No stripes, no logos.
const BLUE = S(0x2f8cff), BLUE2 = S(0x1c5fd0), NAVY = S(0x16306e), WHITE = S(0xffffff), GREY = S(0xd6dce6), RED = S(0xff4a3a);
const BOLT = G(0xffe14a);
put(root, box(3.1, 0.42, 1.24), WHITE, [0, 0.21, 0]); // sole
put(root, box(3.0, 0.1, 1.2), GREY, [0, 0.47, 0]); // sole top line
put(root, box(0.42, 0.34, 1.24), WHITE, [-1.5, 0.56, 0]); // toe bumper
put(root, box(2.3, 0.92, 1.12), BLUE, [0.25, 0.98, 0]); // the upper
put(root, box(0.9, 0.62, 1.12), BLUE, [-1.05, 0.82, 0]); // toe box
put(root, box(0.62, 0.62, 1.08), BLUE, [-1.05, 0.82, 0], [0, 0, Math.PI / 4]); // rounded toe
put(root, box(1.15, 0.8, 1.12), BLUE2, [0.8, 1.68, 0]); // ankle collar
put(root, box(0.92, 0.14, 0.88), NAVY, [0.8, 2.08, 0]); // the opening
put(root, box(0.26, 0.56, 0.62), RED, [1.4, 1.86, 0]); // heel tab
[-0.5, -0.12, 0.26].forEach((x) => put(root, box(0.2, 0.1, 1.16), WHITE, [x, 1.48, 0])); // laces across the top
// the lightning bolt on the side (front face z = -0.56)
put(root, box(0.2, 0.52, 0.08), BOLT, [0.2, 1.16, -0.6], [0, 0, 0.42]);
put(root, box(0.36, 0.14, 0.08), BOLT, [0.2, 0.94, -0.61]);
put(root, box(0.2, 0.52, 0.08), BOLT, [0.2, 0.72, -0.6], [0, 0, 0.42]);
put(root, box(0.12, 0.12, 0.08), BOLT, [0.31, 0.47, -0.6], [0, 0, Math.PI / 4]);
// a little white wing on the heel: three feathers, long to short, sweeping back and up from the collar
[0, 1, 2].forEach((k) => put(root, box(0.9 - k * 0.2, 0.2, 0.08), WHITE, [1.55 + (0.9 - k * 0.2) / 2 - 0.1, 2.05 - k * 0.22, -0.58], [0, 0, -0.5 + k * 0.15]));
// ==== MODEL END
