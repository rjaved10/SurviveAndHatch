# Brief: PEN THEME KITS (owner: "pen upgrades should include different designs based on your pen level, the higher
# the cooler looking" -> 6 themes, one every 3 pen levels; "use claude design to make it")

Project: C:\Users\booms\Desktop\SurviveAndHatch\Project (Git Bash). READ FIRST: tools/claude_design/DESIGN_GUIDE.md
(materials S/P/G, helpers, fx()) and tools/claude_design/pet_lib.js. Look at sites/Meadow.js for the file format.

Each theme is a KIT of 4 pieces the game snaps together round any pen size (pens are 88 x 88..190 studs).
FILE: tools/claude_design/pens/Theme<N>.js
// META {"name":"Pen Theme <N> <Name>","rarity":"Kit","egg":"Pen","anim":"Kit","accent":"#hex","bg":"#hex","cam":[20,9,26],"look":[20,3,0]}
// ==== MODEL START ... // ==== MODEL END

1 DESIGN UNIT = 1 STUD. Ground = y 0, nothing below 0. Build each piece at its own spot along X so they don't overlap:

- POST = the root (build into `root`, it exports as "Body"). Centred x = 0, z = 0. Footprint <= 1.8 x 1.8, main
  height 4.6 (a cap/ornament may rise to ~5.6). Fence posts stand every ~9 studs.
- RAIL: `const RAIL = joint('Rail', [8, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });` build into it,
  spanning EXACTLY x = 3.5 .. 12.5 (length 9, flat ends, no end caps - posts cover the joins), the rail bars at about
  y 2.2 .. 4.3, depth (z) <= 1.0. The game STRETCHES it along X (0.7x .. 1.4x), so keep it uniform along its length:
  bars, planks, chains, beams - no single centred ornament that would smear.
- ARCH (the pen's gate): `joint('Arch', [24, 0, 0], ...)`. Two legs centred at x = 24 +- 5.8 (each <= 1.8 wide), a
  crossbeam/crest across the top at y ~7.5 .. 9.5 (crown/ornament may rise to ~11). The opening |x - 24| < 4.8,
  y < 7.2 MUST stay clear (players walk through). Depth <= 2.2. This is the showpiece of the theme.
- PILLAR (pen corners): `joint('Pillar', [40, 0, 0], ...)`. Footprint <= 2.6 x 2.6, height 6.5 .. 8.5, with a
  lamp / crystal / brazier / statue top - usually glowing (G).

THE 6 THEMES (higher = cooler; chunky studded Roblox style, readable from far away):
1 FARM (pen levels 1-3): warm wood posts with rope/plank rails, wooden gate with a little roof + hanging lantern,
  corner hay-bale posts with a lantern. Gentle, cosy. Glow: 1 warm lantern colour only.
2 STONE (4-6): grey stone block posts with moss, stone rails, a stone archway with keystone, corner torches (fire
  glow, fx flame/embers on the pillar).
3 STEEL (7-9): dark gunmetal posts with bolts + yellow/black hazard stripes, steel I-beam rails, an industrial gate
  with warning lights, corner pylons with blue spotlight glow.
4 CRYSTAL (10-12): pale stone posts topped with glowing cyan crystals, crystal-studded rails, a crystal arch with a big
  floating gem, corner crystal clusters (glitter fx).
5 NEON (13-15): black posts with neon pink/cyan strips, glowing neon tube rails, a cyber gate with a glowing ring,
  corner light towers (sparks fx).
6 ROYAL (16-18): gold + royal purple posts with crowns, gold rails with purple velvet, a grand golden arch with a
  crown + gems, corner gold statues/obelisks with star glow (stars/glitter fx). The most impressive by far.

RULES: studded S() for most surfaces, G() for glow, P() rarely. Budget <= 9k triangles per kit. Deterministic (no
Math.random - use a seeded rnd like sites/Meadow.js if needed). No act(). 0-2 fx() per kit on 'Pillar' or 'Arch'
(rate <= 10). Original designs only.

CHECK LOOP per kit:
  node tools/claude_design/pet_export.js tools/claude_design/pens/ThemeN.js tools/claude_design/vendor/three.r128.min.js C:/Users/booms/Desktop/SurviveAndHatch/Models/PenKits/game/ThemeN
  "/c/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b -P tools/claude_design/pet_render.py -- "C:\Users\booms\Desktop\SurviveAndHatch\Models\PenKits\game\ThemeN" "C:\Users\booms\Desktop\SurviveAndHatch\Models\PenKits\game\ThemeN\render.png"
Read render.png (no studs, glow pale, fx don't show - expected). Check: the 4 pieces sit side by side, right sizes,
arch opening clear, rail spans exactly 3.5..12.5, each theme clearly cooler than the one before, nothing floating.
Also check pet.json: parts = Rail, Arch, Pillar (+ Body).

RULES: only create tools/claude_design/pens/<your themes>.js and their output folders. Do NOT edit other files, src/,
git, Roblox Studio; do not upload. REPORT: per kit - file, look in one line, triangles, doubts.
