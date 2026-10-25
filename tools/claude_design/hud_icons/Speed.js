// META {"name":"HudSpeed","rarity":"Common","egg":"Meadow","anim":"None","accent":"#3aa0ff","bg":"#1a1a24","cam":[0,1.1,-6],"look":[0,1.0,0]}
// ==== MODEL START
// HUD SPEED ICON (owner: "i need a redesign of the shoe it looks bad") - BLOCK-BUILT running sneaker seen from the
// side, toe to the viewer's right (-X): a chunky two-tone sole with a dark tread, a toe that steps down and rounds
// off, a padded collar with a tongue, crossed white laces, a yellow lightning bolt on the side and a big white wing
// on the heel. No stripes that read as a brand logo.
const BLUE = S(0x2f8cff), BLUE2 = S(0x1f6fe0), NAVY = S(0x14285c), WHITE = S(0xffffff), GREY = S(0xd9dee8);
const TREAD = S(0x3a3f4c), SKY = S(0x8fd0ff), RED = S(0xff4a3a), BOLT = G(0xffe14a);
// sole: dark tread, white body, a sky-blue midsole line; the toe end steps UP (toe spring) instead of a point
put(root, box(3.0, 0.1, 1.28), TREAD, [0.2, 0.05, 0]);
put(root, box(3.0, 0.34, 1.3), WHITE, [0.2, 0.27, 0]);
put(root, box(2.96, 0.1, 1.32), SKY, [0.2, 0.38, 0]);
put(root, box(0.4, 0.34, 1.26), WHITE, [-1.45, 0.35, 0]);
put(root, box(0.3, 0.3, 1.2), WHITE, [-1.72, 0.48, 0]);
// the upper: blocks stepping DOWN from the heel to the toe, so the top line slopes like a real sneaker
[[0.55, 1.0, 1.0], [-0.1, 0.62, 0.86], [-0.65, 0.5, 0.74], [-1.1, 0.45, 0.62], [-1.5, 0.36, 0.5]].forEach(([x, w, h]) =>
  put(root, box(w, h, 1.16), BLUE, [x, 0.43 + h / 2, 0])
);
put(root, box(0.5, 0.16, 1.2), WHITE, [-1.3, 0.52, 0]); // toe guard
// heel counter (darker) and a red pull tab
put(root, box(0.7, 1.15, 1.18), BLUE2, [1.25, 1.02, 0]);
put(root, box(0.22, 0.5, 0.5), RED, [1.66, 1.6, 0]);
// padded collar + the opening + the tongue leaning forward
put(root, box(1.2, 0.36, 1.18), BLUE2, [0.95, 1.62, 0]);
put(root, box(1.24, 0.12, 1.22), WHITE, [0.95, 1.84, 0]); // padding rim
put(root, box(0.9, 0.1, 0.8), NAVY, [0.95, 1.9, 0]);
put(root, box(0.3, 0.7, 0.8), BLUE2, [0.3, 1.72, 0], [0, 0, 0.35]); // tongue
// laces: three flat white bars across the top of the upper, stepping down with it
[[0.0, 1.34], [-0.38, 1.26], [-0.74, 1.15]].forEach(([x, y]) => put(root, box(0.16, 0.08, 1.2), WHITE, [x, y, 0]));
// the lightning bolt on the side (front face z = -0.58)
put(root, box(0.22, 0.5, 0.08), BOLT, [0.4, 1.12, -0.62], [0, 0, 0.42]);
put(root, box(0.4, 0.14, 0.08), BOLT, [0.4, 0.9, -0.63]);
put(root, box(0.22, 0.5, 0.08), BOLT, [0.4, 0.68, -0.62], [0, 0, 0.42]);
// a big white wing on the heel: four feathers, long to short, sky-blue tips, sweeping back and up
[0, 1, 2, 3].forEach((k) => {
  const L = 1.15 - k * 0.2, y = 2.0 - k * 0.24, a = -0.55 + k * 0.14;
  const cx = 1.7 + L / 2 - 0.15;
  put(root, box(L, 0.22, 0.1), WHITE, [cx, y, -0.6], [0, 0, a]);
  put(root, box(0.22, 0.22, 0.12), SKY, [cx + (L / 2) * Math.cos(a), y + (L / 2) * Math.sin(a), -0.6], [0, 0, a]);
});
// ==== MODEL END
