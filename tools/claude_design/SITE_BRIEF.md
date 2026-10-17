# Brief: DISASTER EMERGENCE SITES (owner: "custom ground disaster guardian designs - what the disasters come out of -
# change it to what they are ... use claude design")

When a guardian points, its stage's disaster climbs UP OUT OF THE GROUND at a spot in the stage. Each stage gets its
own themed site it bursts out of. Project: C:\Users\booms\Desktop\SurviveAndHatch\Project (Git Bash).
READ FIRST: tools/claude_design/DESIGN_GUIDE.md (materials S/P/G, helpers, fx()), tools/claude_design/pet_lib.js.

FILE: tools/claude_design/sites/<StageKey>.js, same format as a pet:
// META {"name":"<Stage> Emergence","rarity":"Site","egg":"<StageKey>","anim":"Site","accent":"#hex","bg":"#hex","cam":[0,7,12],"look":[0,0.6,0]}
// ==== MODEL START ... // ==== MODEL END

SITE RULES
- A wide, LOW ground feature: about 9-10 design units across (radius ~4.5-5), height mostly under 1.5 (a few spikes /
  shards / tentacle tips / pillars may rise to ~3.5 round the EDGE). Centred on x = z = 0.
- NOTHING below y = 0 (the ground is y = 0): show depth with a dark/glowing "hole" disc lying at y = 0.02-0.08 in
  the middle, rings/rims/rubble around it. The CENTRE (radius ~2.2) must stay open: the disaster rises out of it.
- It reads as "the ground tore open and THIS is what's underneath" - strongly themed to the stage's disaster, so you
  know which stage it is at a glance. Studded (S), with G() glow inside the hole and in cracks, P() rarely.
- NO joint(), NO act() (it doesn't animate itself; the game raises it out of the ground and sinks it).
- 2-3 fx() (e.g. embers, smoke, sparks, bubbles, souls, lightning, glitter, drip), rates <= 12, placed at the hole
  or edges (part 'body').
- Budget <= 8k triangles. Deterministic (no Math.random). Original designs.

CHECK LOOP per site:
  node tools/claude_design/pet_export.js tools/claude_design/sites/X.js tools/claude_design/vendor/three.r128.min.js C:/Users/booms/Desktop/SurviveAndHatch/Models/EmergeSites/game/X
  "/c/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b -P tools/claude_design/pet_render.py -- "C:\Users\booms\Desktop\SurviveAndHatch\Models\EmergeSites\game\X" "C:\Users\booms\Desktop\SurviveAndHatch\Models\EmergeSites\game\X\render.png"
Read render.png (4 views incl. top-down; no studs, glow pale, fx don't show). Check: low + wide, open centre, nothing
below 0, clearly themed, looks like a dramatic hole in the ground.

RULES: only create tools/claude_design/sites/<your sites>.js + their output folders + your scratch folder. Do NOT
edit pet_lib.js, other tools, pets, eggs, src/, git, Studio; do not upload. REPORT per site: look, fx, triangles.
