# Designing a Claude Design pet (owner-approved look: Tri-Wyrm, Ladybug, Hedgehog, Sprout Deer)

One file per pet: `pets/<NameNoSpaces>.js`. Copy the shape of `pets/Ladybug.js` / `Hedgehog.js` / `SproutDeer.js`.

```
// META {"name":"<exact Config name>","rarity":"<Rarity>","egg":"<Egg>","anim":"<Kind>","accent":"#hex","bg":"#hex","cam":[x,y,z],"look":[x,y,z]}
// ==== MODEL START
...three.js code using pet_lib.js helpers...
// ==== MODEL END
```

## Space + size
- Design units. **Floor is y = 0. The pet faces -Z** (its face/head toward -Z, tail toward +Z). +X is its left-hand side as you look at it... just keep left/right symmetric with `[-1, 1].forEach((sd) => ...)`.
- Size: ground pets 3.5-7 units tall; cute small pets ~4, big Legendary+ beasts 6-9. (The game scales it.)
- Walkers stand ON y = 0 (feet touch 0). **Flyers / floaters** (fish, jelly, ghost, moth, bird in flight) are built hovering: lowest point at y >= 1.2.
- Set META cam/look so the whole pet fits (cam ~2.2x its height away).

## Materials (always through these, never Math.random - the board and the export must build the same thing)
- `S(0xRRGGBB)` studded (almost everything). `P(hex)` plain: eyes, glints, cheeks, mouth lines only.
- `G(hex)` glow -> Neon in Roblox. Use it for glowing details; it shows as bright solid colour.
- Rich saturated colours with a darker shade for depth (like RED/RED2). Avoid near-white bodies (they wash out).

## Helpers (pet_lib.js) - coordinates are always WORLD design units
`put(parent, geo, mat, [x,y,z], [rx,ry,rz])`, `blob(sx,sy,sz,det)`, `ball(r)`, `flat(...)` (squashed blob),
`box`, `cone`, `spike(parent, base, dir, len, rad, mat)`, `limb(parent, a, b, r1, r2, mat, seg)`,
`chain(parent, points, r1, r2, mat, seg)`, `curvePts([[..],[..]], n)`, `eye(parent, at, normal, r, irisHex)`,
`sphereDirs(n)`. `root` = the body. Low-poly faceted is the style (det 1-2).

## Moving parts = joints
`const g = joint(name, [x,y,z] joint position, motion)`; build that part's meshes into `g` (still world coords).
- `LegFN LegFP LegBN LegBP` (+ `LegN2 LegP2` for 6 legs): `{ type: 'leg', phase: sd }` (joint = hip). N = the -X side.
- `WingN WingP`: `{ type: 'wing', sd }` (joint = shoulder).
- anything else (Head, Tail, Jaw, AntennaN, Tentacle1, Halo, Ring ...): `{ type: 'move', axis: [x,y,z], amp, speed, phase, spin }`
  (amp radians of idle sway; spin = radians/second continuous spin, e.g. an orbiting ring or halo).
- A glow mesh inside a joint rides with it automatically.
- Keep part count sensible (<= 14 joints).

## Its own tricks (3-4 per pet, named, fun, fit the creature)
`act('Name', seconds, [tracks])`; track `{ p: 'body' | joint name, k: 'rot' | 'lift', ax: [x,y,z], a, c, f, t0, t1 }`
- c: `bump` (up and back down), `hold` (ease in, hold, ease out), `wave` (shake at f per second), `ramp` (0 -> a: use a full 2*PI for spins/rolls).
- body rot about X: + tips the FRONT UP (rear up), - tips the front down. Head rot X: - = looks down.
- Lift is in design units. Tricks should read clearly from far away.

## The rarity ladder (owner: "the higher the rarity the crazier and 1000000000x cooler")
- Common / Uncommon: cute, clean, readable; one small glow accent.
- Rare: + a clear theme feature and 2 glow accents.
- Epic: + glowing details woven in (veins, tips, gems), a richer silhouette.
- Legendary: bigger + ornate: crowns, jewels, armour trim, many glow details, an extra moving feature.
- Mythic: armour plates with glowing cracks / runes, energy pieces (flame/lightning shapes), dramatic horns/spikes,
  a spinning or floating element.
- Cosmic: otherworldly: orbiting rings / floating pieces (move parts with spin), galaxy/star glows, halo.
- Secret: showpiece (Tri-Wyrm level): multiple heads or huge wings, dense detail, lots of glow, several moving features.
- Omega: beyond everything: giant dark god design, spinning blade halo, six eyes, enormous wings, glow everywhere.

## Budget (phones must not lag)
Triangles per part <= 15,000; whole pet: Common-Epic <= 12k, Legendary-Mythic <= 20k, Cosmic-Secret <= 30k, Omega <= 45k.
Use det 1 blobs for most things, det 2 only for big round heads/bodies. Cones with 5-6 segments.

## Check your work (loop until it's great)
```
node tools/claude_design/pet_export.js tools/claude_design/pets/X.js tools/claude_design/vendor/three.r128.min.js <Models/NewPets/game/X>
"/c/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b -P tools/claude_design/pet_render.py -- <game dir (Windows path)> <game dir>\render.png
```
Read render.png (front 3/4, side, back 3/4, top). Check: matches the mockup's idea, cute face reads, no floating
bits, nothing poking through, feet on the floor (walkers), symmetric, proportions chunky + cute, rarity flair right.
