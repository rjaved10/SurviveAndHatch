// META {"name":"Venom Serpent","rarity":"Rare","egg":"Guardian","anim":"Boss","accent":"#7dff4a","bg":"#0f1a10","cam":[-30,15,-38],"look":[0,10,0]}
// ==== MODEL START
// THE VENOM SERPENT (Jungle's guardian, redesigned - owner: "everything from now on 10000x cooler"): a colossal KING
// COBRA rearing up out of a coil of its own body. Emerald scales with a gold belly, a HUGE flared hood painted with a
// glowing toxic-green eye pattern and studded with temple jewels, a golden temple crown with a ruby. Its face: a SLY
// SNAKE GRIN (one corner of its mouth curled up), slit-pupil eyes half-hooded, a long forked tongue flicking out, two
// big fangs dripping glowing venom. A rattling tail tip of emerald crystal. Eyes / Lids / Jaw are own pieces.
// Faces -Z, ground y = 0, ~22 tall. Bones: Coil (the base), Neck1..3 up the rearing body, Head, Jaw, Tail1..3, Hood.
const SC = S(0x1f8a4c), SC2 = S(0x156b39), SC3 = S(0x2fae62), BELLY = S(0xf2c84a), BELLY2 = S(0xd9a92e);
const GOLD = S(0xffcf3a), GOLD2 = S(0xe0a020), DARK = P(0x0b140c), WHITE = P(0xffffff), MOUTH = P(0x3a0d16);
const TOX = G(0x7dff4a), TOX2 = G(0xc8ff5a), EYE = G(0xffe14a), RUBY = G(0xff2d55), JADE = G(0x3dffb0), VENOM = G(0x9dff3d), TONGUE = S(0xd8344f);
const COIL = bone('Coil', null, [0, 2, 0]);
const N1 = bone('Neck1', 'Coil', [0, 4.5, 1.5]);
const N2 = bone('Neck2', 'Neck1', [0, 9.0, 0.6]);
const N3 = bone('Neck3', 'Neck2', [0, 13.5, -0.8]);
const HOOD = bone('Hood', 'Neck3', [0, 15.5, -0.4]);
const HEAD = bone('Head', 'Neck3', [0, 17.8, -1.8]);
const JAW = bone('Jaw', 'Head', [0, 17.3, -2.4]);
const EYES = bone('Eyes', 'Head', [0, 19.5, -4.6]);
const LIDS = bone('Lids', 'Head', [0, 19.5, -4.6]);
const T1 = bone('Tail1', 'Coil', [3.8, 1.2, 3.6]);
const T2 = bone('Tail2', 'Tail1', [6.4, 1.0, 6.4]);
const T3 = bone('Tail3', 'Tail2', [6.6, 1.8, 9.6]);
// a body segment: a thick scaly tube a -> b with a gold belly strip along its front + a ring of darker scale bands
const seg = (B, a, b, r1, r2, belly) => {
  limb(B, a, b, r1, r2, SC, 8);
  put(B, ball(r1 * 0.98, 1), SC3, a);
  if (belly) { // the belly plates: gold slabs stacked up the front (-Z side)
    for (let k = 0; k < 4; k++) {
      const u = (k + 0.5) / 4, p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
      const r = r1 + (r2 - r1) * u;
      put(B, box(r * 1.15, (Math.hypot(b[1] - a[1], b[2] - a[2]) / 4) * 0.85, 0.4), k % 2 ? BELLY : BELLY2, [p[0], p[1], p[2] - r * 0.86]);
    }
  }
};
// ---- the COIL: its body wound round in a thick ring on the ground (a torus of scales), the base it rears out of
put(COIL, new T.TorusGeometry(4.2, 1.9, 10, 28), SC, [0, 1.9, 0.6]).rotation.x = Math.PI / 2;
put(COIL, new T.TorusGeometry(4.2, 1.92, 10, 28, Math.PI * 0.9), SC2, [0, 1.9, 0.6]).rotation.set(Math.PI / 2, 0, 1.2); // a darker band over part of it
for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; put(COIL, box(0.8, 0.25, 1.2), TOX, [Math.cos(a) * 4.2, 3.8, 0.6 + Math.sin(a) * 4.2], [0, -a, 0]); } // glowing scale marks on top
// ---- rearing up: three thick neck segments curving up and forward
seg(N1, [0, 3.0, 1.6], [0, 9.0, 0.6], 1.9, 1.75, true);
seg(N2, [0, 9.0, 0.6], [0, 13.5, -0.8], 1.75, 1.55, true);
seg(N3, [0, 13.5, -0.8], [0, 16.8, -1.6], 1.55, 1.45, true);
// glowing toxic diamond markings down its back
[[0, 6, 3.4], [0, 10.6, 2.3], [0, 14.4, 0.7]].forEach((p, i) => { const d = put(i < 1 ? N1 : i < 2 ? N2 : N3, new T.OctahedronGeometry(0.6, 0), TOX, p); d.scale.set(1, 1.3, 0.3); });
// ---- the HOOD: a huge flared fan behind the head, gold-rimmed, a glowing eye pattern, jewels
const hood = (sd) => {
  const g = new T.SphereGeometry(4.6, 12, 10, 0, Math.PI, 0, Math.PI); // a half-shell
  const h = put(HOOD, g, SC2, [sd * 0.0, 15.8, 0.2]); h.scale.set(1.0, 1.05, 0.28); h.rotation.y = Math.PI; // front = the open side
};
hood(0);
put(HOOD, new T.TorusGeometry(4.6, 0.22, 4, 30, Math.PI), GOLD, [0, 15.8, 0.2]).scale.set(1.0, 1.05, 0.4); // its gold rim (top half)
// dark ribs radiating out across the hood (the bones that spread it)
for (let k = 0; k < 9; k++) { const a = (k / 8 - 0.5) * 2.6; limb(HOOD, [Math.sin(a) * 1.3, 15.8 + Math.cos(a) * 1.3, -0.5], [Math.sin(a) * 4.3, 15.8 + Math.cos(a) * 4.5, -0.6], 0.12, 0.08, SC2, 4); }
// the hood's eye pattern (on its inner face, either side of the neck): glowing rings, like eyes staring
[-1, 1].forEach((sd) => {
  put(HOOD, new T.TorusGeometry(0.9, 0.22, 5, 20), TOX, [sd * 2.7, 17.4, -0.4]);
  put(HOOD, ball(0.4, 1), TOX2, [sd * 2.7, 17.4, -0.45]);
  put(HOOD, new T.OctahedronGeometry(0.42, 0), [JADE, RUBY][sd < 0 ? 0 : 1], [sd * 3.6, 14.8, -0.3]); // temple jewels
  put(HOOD, new T.OctahedronGeometry(0.35, 0), JADE, [sd * 1.6, 19.4, -0.3]);
});
// ---- the HEAD: a broad wedge, the snout, scales, a golden temple crown with a ruby
put(HEAD, box(4.0, 2.6, 4.4), SC, [0, 18.6, -2.4]); // y 17.3..19.9, z -4.6..-0.2
put(HEAD, box(3.2, 1.4, 1.6), SC3, [0, 18.4, -5.4]); // the snout (z -4.6..-6.2)
put(HEAD, box(3.6, 0.5, 4.0), SC2, [0, 20.15, -2.4]); // the brow ridge plate on top
[-0.55, 0.55].forEach((x) => put(HEAD, box(0.28, 0.28, 0.1), DARK, [x, 18.7, -6.25])); // nostrils
put(HEAD, box(3.0, 0.5, 1.6), GOLD, [0, 20.65, -1.8]); // the crown band
[-1.0, 0, 1.0].forEach((x, i) => spike(HEAD, [x, 20.9, -1.8], [0, 1, 0.1], i === 1 ? 1.6 : 1.0, 0.3, GOLD2, 4));
put(HEAD, new T.OctahedronGeometry(0.4, 0), RUBY, [0, 20.65, -2.75]);
// eyes (own bone): slit-pupil gold eyes, half-hooded by heavy scale lids (sly), on the head's front corners
[-1, 1].forEach((sd) => {
  put(EYES, box(1.4, 0.75, 0.4), EYE, [sd * 1.25, 19.5, -4.8]); // above the snout (y 19.12..19.88; thick: z -4.6..-5.0)
  put(EYES, box(0.2, 0.7, 0.06), DARK, [sd * 1.25, 19.5, -5.03]); // the slit
  put(HEAD, box(1.6, 0.32, 0.5), SC2, [sd * 1.25, 19.92, -4.85], [0, 0, sd * -0.22]); // the lazy lid over its top edge (sly)
  put(LIDS, box(1.45, 0.8, 0.45), SC2, [sd * 1.25, 19.5, -4.82]);
  put(LIDS, box(1.2, 0.12, 0.06), DARK, [sd * 1.25, 19.4, -5.06]);
});
// ---- the JAW (own bone): the lower jaw under the snout, the mouth line with its SLY curl, fangs, a forked tongue
put(JAW, box(3.0, 0.8, 4.2), SC3, [0, 16.9, -3.9]); // y 16.5..17.3, z -1.8..-6.0
put(JAW, box(2.6, 0.18, 0.1), MOUTH, [-0.2, 17.35, -6.05]); // the mouth line along its front
put(JAW, box(0.8, 0.18, 0.1), MOUTH, [1.25, 17.55, -6.05], [0, 0, 0.6]); // ...curling UP at the right corner (the sly grin)
[-0.9, 0.9].forEach((x) => { spike(HEAD, [x, 17.4, -5.9], [0, -1, -0.1], 1.4, 0.24, WHITE, 4); put(HEAD, ball(0.14, 1), VENOM, [x, 15.95, -6.05]); }); // fangs, a drop of venom on each
chain(JAW, [[0, 17.0, -6.0], [0, 16.8, -7.2], [-0.3, 16.6, -8.0], [-0.5, 16.8, -8.6]], 0.16, 0.1, TONGUE, 4); // the tongue, flicking out...
chain(JAW, [[0, 16.6, -7.9], [0.4, 16.4, -8.5], [0.5, 16.7, -8.9]], 0.1, 0.07, TONGUE, 4); // ...forked
// ---- the TAIL: trailing out of the coil, ending in a rattle of emerald crystal
seg(T1, [3.8, 1.2, 3.6], [6.4, 1.0, 6.4], 1.3, 1.0, false);
seg(T2, [6.4, 1.0, 6.4], [6.6, 1.8, 9.6], 1.0, 0.7, false);
for (let k = 0; k < 4; k++) { const c = put(T3, new T.OctahedronGeometry(0.6 - k * 0.08, 0), k % 2 ? JADE : TOX, [6.6, 2.0 + k * 0.6, 9.8 + k * 0.5]); c.scale.set(1, 0.6, 1); }

// ==== ANIMATIONS (degrees): +X neck/head = lean back, -X jaw = open; the hood flares (scale via Hood X)
const A = (t, b, r, e) => ({ t, b, r, e });
const mix = (...o) => Object.assign({}, ...o);
const sway = (k) => ({ Neck1: [0, 0, 4 * k], Neck2: [0, 0, -6 * k], Neck3: [0, 8 * k, 4 * k], Head: [0, -6 * k, -3 * k], Tail2: [0, 18 * k, 0], Tail3: [0, 24 * k, 0] });
anim('Idle', { dur: 3, loop: true, keys: [A(0, mix(sway(1), { Jaw: [0, 0, 0] })), A(1.5, mix(sway(-1), { Jaw: [-4, 0, 0] }), { y: 0.1 })] });
anim('Walk', { dur: 1.2, loop: true, keys: [ // a slither: the body waving side to side
  A(0, mix(sway(2), { Coil: [0, 10, 0], Neck1: [-8, 0, 8] }), { y: 0 }),
  A(0.6, mix(sway(-2), { Coil: [0, -10, 0], Neck1: [-8, 0, -8] }), { y: 0 }),
] });
// SLEEP: the neck curled down, head resting on its own coil, hood folded
const sleepPose = (k) => ({ Neck1: [-35, 0, 0], Neck2: [-45, 0, 10], Neck3: [-40 + k, 10, 0], Head: [10, 0, 0], Hood: [0, 0, 0], Tail3: [0, 20 + k * 3, 0] });
anim('Sleep', { dur: 4, loop: true, keys: [A(0, sleepPose(0)), A(2, sleepPose(4))] });
anim('Wake', { dur: 1.2, keys: [
  A(0, sleepPose(0)),
  A(0.3, mix(sleepPose(0), { Head: [30, 0, 0] }), {}, 'o'),
  A(0.8, mix(sway(1), { Head: [8, 14, 0] }), {}, 'b'),
  A(1.0, mix(sway(-1), { Head: [8, -14, 0] })),
  A(1.2, {}),
] });
// ROAR: rears HIGHER, head back, jaw wide - a hiss; then strikes forward
const rear = { Neck1: [12, 0, 0], Neck2: [10, 0, 0], Neck3: [12, 0, 0], Head: [26, 0, 0], Jaw: [-40, 0, 0], Tail3: [0, 0, 30] };
anim('Roar', { dur: 2.3, keys: [
  A(0, {}),
  A(0.5, rear, { y: 0.8 }, 'o'),
  A(0.7, mix(rear, { Tail3: [0, 0, -30] }), { y: 0.8 }),
  A(0.9, mix(rear, { Tail3: [0, 0, 30] }), { y: 0.8 }),
  A(1.1, mix(rear, { Tail3: [0, 0, -30] }), { y: 0.8 }),
  A(1.5, { Neck1: [-10, 0, 0], Neck2: [-12, 0, 0], Neck3: [-10, 0, 0], Head: [-6, 0, 0], Jaw: [-30, 0, 0] }, { f: 1.2 }, 'b'), // the strike!
  A(2.3, {}),
] });
// CHARGE: head low + forward, aimed at you, tongue flicking
anim('Charge', { dur: 1.4, keys: [
  A(0, {}),
  A(0.35, { Neck2: [-14, -10, 0], Neck3: [-12, -8, 0], Head: [6, -6, 0], Jaw: [-14, 0, 0] }, { f: 0.6 }, 'b'),
  A(1.1, { Neck2: [-16, -12, 0], Neck3: [-14, -10, 0], Head: [6, -8, 0], Jaw: [-8, 0, 0] }, { f: 0.7 }),
  A(1.4, {}),
] });
// ==== MODEL END
