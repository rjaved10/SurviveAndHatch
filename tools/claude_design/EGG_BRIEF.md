# Brief: Claude Design EGGS (owner: "egg design going from least craziest to super crazy")

Project: C:\Users\booms\Desktop\SurviveAndHatch\Project. Use the Bash tool (Git Bash).
READ FIRST: tools/claude_design/DESIGN_GUIDE.md (materials, helpers, fx), tools/claude_design/pet_lib.js, and two
approved pets for the quality bar: pets/Ladybug.js (cute, low tier) and pets/TheOmega.js (top tier, crazy).

An egg file: tools/claude_design/eggs/<EggKey>.js, same format as a pet file:
// META {"name":"<Egg name> Egg","rarity":"Tier <n>","egg":"<EggKey>","anim":"Egg","accent":"#hex","bg":"#hex","cam":[0,2.2,9],"look":[0,1.6,0]}
// ==== MODEL START ... // ==== MODEL END

EGG RULES
- It must ALWAYS read as an egg: one big studded egg shell (oval, taller than wide, ~3.2 design units tall,
  ~2.2 wide), standing on y = 0 (bottom touches 0), centred on x = z = 0. Build the shell from a lathe / scaled
  blob so it's egg-shaped (wider low, narrower top). Decoration wraps AROUND / ON it - never hides the egg shape.
- NO joint() parts and NO act() tricks: eggs don't animate (everything is one static Body + glow). Floating
  pieces are fine only if attached/touching visually (they won't spin).
- Studs: S() for the shell and solid decoration, G() for glow, P() rarely.
- Theme = its egg's world (below). Front = -Z (put the main emblem/face on the front).
- CRAZINESS LADDER by tier (the owner's main point): Tier 1 is a clean, simple, cute egg; every tier up gets
  clearly more: more glow, more decoration wrapping around it, cracks leaking light, armour/cages/crowns, and
  fx() particles. Top tiers are insane showpieces (but still an egg).
- fx(): tier 1-3 none; tier 4-6: 1 gentle fx; tier 7-9: 2; tier 10+: 3 (max 4). Rates <= 8 (many eggs at once).
- Triangle budget (many eggs in a nest, phones): tier 1-3 <= 3k, tier 4-8 <= 5k, tier 9+ <= 8k.
- Deterministic (no Math.random). Original designs only.

CHECK LOOP per egg (until it's great):
  node tools/claude_design/pet_export.js tools/claude_design/eggs/X.js tools/claude_design/vendor/three.r128.min.js C:/Users/booms/Desktop/SurviveAndHatch/Models/NewEggs/game/X
  "/c/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b -P tools/claude_design/pet_render.py -- "C:\Users\booms\Desktop\SurviveAndHatch\Models\NewEggs\game\X" "C:\Users\booms\Desktop\SurviveAndHatch\Models\NewEggs\game\X\render.png"
Read render.png (4 views; no studs, glow pale, fx don't show - expected). Check: egg silhouette clear, bottom on
y = 0, nothing floating, tier-appropriate craziness compared with the eggs below/above it.

RULES: only create tools/claude_design/eggs/<your eggs>.js and their output folders + your scratch folder. Do NOT
edit pet_lib.js, other tools, pets, src/, git, Studio; do not upload. REPORT per egg: look, fx, triangles, doubts.
