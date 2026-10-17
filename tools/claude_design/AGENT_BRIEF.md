# Brief: redesign existing pets as Claude Design studded pets (owner: "a redesign of every other pet ... same rules")

Project: C:\Users\booms\Desktop\SurviveAndHatch\Project. Use the Bash tool (Git Bash).

READ FIRST, fully:
- tools/claude_design/DESIGN_GUIDE.md - ALL of it, including the later sections (strong pets = menacing + VFX,
  eye styles by rarity, no smiles on Epic+, Eternal tier).
- tools/claude_design/pet_lib.js (helpers, joint(), act(), fx() + FX_PRESETS, eye(), styledEye(), fierceEye()).
- Examples the owner approved: pets/Ladybug.js + Hedgehog.js (cute low tiers), pets/CupcakeCat.js + Mammoth.js
  (Legendary with styledEye, no smile), pets/MagmaRhino.js + ThunderRam.js (Mythic menacing + VFX),
  pets/SoulRaven.js + MutantBehemoth.js (Secret), pets/TheOmega.js (Omega), TriWyrm_Model3D.dc.html (favourite).
- Glance at the other files in pets/ so YOUR pets look different from what exists (many wolves, dragons and
  phoenixes exist - every one must have its own silhouette, palette and idea).

THE RULES (owner's words over the project): stud style, chunky Roblox look; "the higher the rarity the crazier and
cooler"; Common-Rare cute (eye() ok); Epic and up: NO cute eyes, NO blush, NO smiles - use styledEye with the style
that matches the creature; Mythic, Cosmic, Secret, Eternal, Omega: MENACING (not cute), dark rich palettes with
intense glows, fangs/spikes/armour, aggressive tricks, and fx() VFX (Mythic 3-4, Cosmic 4-5, Secret/Eternal 5-6).
Every pet: 3-4 named tricks via act() that suit it, joints per the guide, deterministic code (no Math.random),
triangle budget per the guide, walkers' lowest point y = 0, flyers/floaters/swimmers lowest point >= 1.2.
Original designs only - nothing copyrighted/brand-like.

FILES: one per pet, tools/claude_design/pets/<NameWithoutSpaces>.js, META "name" = the exact pet name given,
"rarity", "egg", "anim" = exactly as given in your task.

Optional concept art: `python tools/flux.py <out.png> "<prompt>" <seed>` (local FLUX, ComfyUI running; save under
C:/Users/booms/Desktop/SurviveAndHatch/Models/NewPets/redesign/<your folder>/). Prompt ending: ", chunky stylised
Roblox game creature, full body, front three-quarter view, plain grey background, no text, generic original design".

CHECK LOOP per pet (repeat until it is genuinely great):
  node tools/claude_design/pet_export.js tools/claude_design/pets/X.js tools/claude_design/vendor/three.r128.min.js C:/Users/booms/Desktop/SurviveAndHatch/Models/NewPets/game/X
  "/c/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b -P tools/claude_design/pet_render.py -- "C:\Users\booms\Desktop\SurviveAndHatch\Models\NewPets\game\X" "C:\Users\booms\Desktop\SurviveAndHatch\Models\NewPets\game\X\render.png"
Read render.png (4 views; no studs, glow looks pale, VFX don't show - expected). Fix floating bits (deliberate
orbiting pieces are fine), poke-through, unreadable face, feet, symmetry, attitude for its rarity.

RULES: only create files in tools/claude_design/pets/ (your pets only) and their output folders + your scratch
folder. Do NOT edit pet_lib.js, other tools, other pets, src/, git, Roblox Studio; do not upload anything.
REPORT at the end: per pet - file, look in one line, tricks, fx, triangles, doubts.
