# BLOCK-BUILT pets (owner-approved 2026-10-24) - the style EVERY pet is rebuilt in

Owner: "look at the example photos thats what i want it to look like" -> boxy brick animals (like the top Roblox
pet games), then "rebuild all other pets just like this because it wont make sense there all gonna look different".

The approved examples - READ THEM FIRST and match them: `pets_v2/Puppy.js` (Common), `pets_v2/FrostOwl.js` (Rare),
`pets_v2/FireFox.js` (Epic). Same file format, META line, joints and `act()` tricks as DESIGN_GUIDE.md - only the
SHAPES change.

## The look (what made it work - every rule came from an owner round)
1. **Built from BLOCKS only.** `box(sx, sy, sz)` for nearly everything + `slope(sx, sy, sz)` (pet_lib: a box with one
   sloped face - full height at +Z, nothing at -Z; rotate it with put's rot) for fins, beaks, ear tips, tapers, horns,
   spikes, claws, tail tips. NO blob / ball / spike / limb / chain / curvePts / eye() - no round shapes at all.
   (A diamond = a box rotated 45 deg on two axes; a "cylinder" = a box.)
2. **SHAPED out of LAYERED blocks, not one cube per part.** Heads = skull + darker brow slab + muzzle (often 2 steps,
   tapering) + jaw + nose block + cheek blocks. Bodies = chest / middle / hips (slightly different sizes) + a neck.
   Legs = thigh + shin + paw (back thighs thicker). Tails = several blocks stepping/curving, bigger or smaller along it.
   Taper with steps (each block a bit smaller) or with slopes, like a real brick build.
3. **TWO-TONE + markings.** A darker back / saddle / brow / crown cap, a lighter belly / bib / muzzle / paws;
   stripes, spots, bands, chevrons as thin slabs (0.04-0.14 thick) laid on the surface. 2-3 shades of the main colour.
4. **Real animal proportions** (a neck, a proper body length, thick thighs) - readable at a glance, not a toy cube.
   Heads a little big (the face must read from pen distance).
5. **Faces**: eyes are WIDE + FLAT white blocks (about 0.5 wide x 0.32 tall) with the coloured iris / black pupil block
   tucked toward the INNER corner + a tiny white shine block; a mouth line slab; nose block; tongue / teeth / fangs as
   small blocks or slopes. Strong pets: see below.
6. Materials as before: `S(hex)` studded (almost everything - the bake adds small dense studs), `P(hex)` plain for
   eyes / pupils / mouth lines / tongue, `G(hex)` glow (Neon) for glowing details.
7. Overlaps: blocks may sink into each other (that's how brick builds join) but no z-fighting faces: a slab laid ON a
   face sits 0.03+ proud of it, never exactly flush.
8. **LEGS vs BODY (owner: "im seeing overlapping ... the back legs")**: a leg block's side must NEVER be flush with (or a
   hair inside) the body's side - the faces fight, and when the leg swings it pokes out at odd angles. Either keep legs
   clearly INSIDE the body's width (0.1+ in) or make them clearly PROUD of it (0.06+ out) as their own haunch/shoulder
   block. Put a leg joint at the TOP of the leg's top block (it pivots from there), not halfway down it.

## Rarity ladder (same as DESIGN_GUIDE.md, in blocks)
- Common / Uncommon: clean + cute, one small glow accent.
- Rare: + a clear theme feature, 2 glow accents. Epic: + glow woven in (veins, tips, gems), a richer silhouette.
- Legendary: bigger + ornate: crowns, jewels, armour trim blocks, many glow details, an extra moving feature.
- Mythic / Cosmic / Secret / Eternal / Omega: the STRONG PETS rules of DESIGN_GUIDE.md still apply - MENACING not cute:
  narrow angled glowing slit eyes (G blocks under heavy brow slabs, no big round eyes), fangs / tusks as slopes,
  armour plates, horns, spikes, crests (slopes), several eyes for the highest tiers, dark rich palettes with intense
  glow, aggressive stance, spinning / floating pieces (joints with spin), and KEEP their fx() VFX (copy the old pet's
  fx calls, moved onto the new shapes). Showpieces (Secret+) get many blocks and lots of detail.

## Keep from the OLD pet (pets/<Name>.js)
- The META line exactly (name, rarity, egg, anim, accent, bg) - only cam/look may change.
- Its animal + theme + colours + signature features (read its header comment).
- Its JOINT NAMES + types (Head, Tail, LegFN/LegFP/LegBN/LegBP, WingN/WingP, Jaw, ...) - the game's animation for
  its anim kind drives them - and its act() tricks (adjust angles only if needed).
- Its fx() effects (strong pets).
- Floor y = 0, the pet faces -Z, symmetric with `[-1, 1].forEach((sd) => ...)`. Flyers/floaters hover (lowest y >= 1.2).

## Check your work (loop until it's good)
```
node pet_export.js pets_v2/<Name>.js vendor/three.r128.min.js <out dir>
"/c/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b -P pet_render.py -- <out dir (Windows path)> <out dir>\render.png
```
Read render.png (front 3/4, side, back 3/4, top): reads as the animal, face clear, blocky + layered (not plain
cubes), two-tone, nothing floating, feet on the floor, symmetric, rarity flair right. Fix and re-render.
Do NOT bake / upload / touch Studio - the lead does that.
