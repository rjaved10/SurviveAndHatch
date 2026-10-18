# Brief: TREADMILL LEVELS 1-26 in Claude Design (owner: "redo the treadmills in Claude Design, all 26 - keep it
# simple, then better and better; the max levels should be insane, looking crazy")

Project: C:\Users\booms\Desktop\SurviveAndHatch\Project (Git Bash). READ FIRST: tools/claude_design/DESIGN_GUIDE.md
(materials S/P/G, helpers, fx(), the rarity ladder idea), tools/claude_design/pet_lib.js, and pens/Theme6.js +
pens/Theme3.js as examples of a non-pet Claude Design build. Look at the CURRENT treadmills for the theme of each
level: tools/setpieces/Treadmill.py (old block builds) - you're redesigning them, much better.

FILE: tools/claude_design/treadmills/Lv<NN>.js (two digits: Lv01 .. Lv26)
// META {"name":"Treadmill Lv<N> <Theme>","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#hex","bg":"#hex","cam":[13,9,15],"look":[0,3.5,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
...
// ==== MODEL END

SPACE (1 design unit = 1 stud). Ground = y 0, nothing below 0. The machine faces -Z: the CONSOLE/screen end is at
-Z, the runner steps on from +Z and runs facing -Z.
THE LIVE PARTS (the game keeps these, you must leave room):
- the BELT: a flat strip at y 0.85, 4.6 wide (x -2.3..2.3), 10.8 long (z -5.4..5.4). Build a DECK under it
  (top <= y 0.8) and side rails/pods beside it, but NOTHING over the belt zone |x| < 2.4 below y 8.4, except the
  console end at z < -4.4.
- the UPGRADE SCREEN: a live sign 5.2 x 3.4 centred at (0, 5.4, -4.6), tilted back 20 deg (its TOP leans AWAY from the runner, toward -Z: rotation x = -20 deg),
  facing the runner (+Z). Build its HOUSING behind it: a panel ~5.8 x 4.0 x 0.6 centred (0, 5.27, -4.96), same
  tilt, plus the console towers / dash around it. Nothing in front (+Z side) of the screen face.
- Handlebars at about y 4.6 are nice (beside the belt, |x| >= 2.4).
SIZE: level 1 ~ 8 wide x 8.5 tall x 14 long. Higher levels may grow: wings/arches/halos up to x +-9, height up to
~16 (an arch OVER the back of the belt is fine if it stays above y 8.4 over the belt).

GLOW: pet_export makes ONE glow colour per part. Put every glow colour in its own joint:
  const GA = joint('GlowA', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });  (GlowB, GlowC ...)
and build that colour's G() meshes into it (non-glow meshes go in `root`). Up to 4 glow joints.
The game shows the parts exactly as built (no animation), so don't use amp/spin.
fx(): 0 at low levels, 1-2 mid, 3-4 at the top (rates <= 12), attached to 'body' at sensible spots (exhaust
flames out the back at +Z, sparks/stars on crests, snow, smoke...). Presets: embers sparks stars smoke bubbles
drip souls flame glitter aura lightning.

THE LADDER (each level a clear step up from the one before; keep the theme names):
 1 Starter (plain wood, simple)    2 Barn (red + white)        3 Garden (green, flowers)    4 Sport (blue + white, first glow)
 5 Arcade (teal, pixel lights)     6 Candy (pink + mint)       7 Turbo (carbon + lime fins) 8 Army (camo, crates, siren)
 9 Chrome (mirror steel, jets)    10 Blaze (orange, exhausts)  11 Racer (red, fenders, flames) 12 Cyber (black + neon, speakers)
13 Frost (ice, crystal wings)     14 Royal (gold, gems, crown) 15 Galaxy (space, planet, halo) 16 Legend (gold, angel wings, boosters)
17 Inferno (obsidian + lava, horns) 18 Ocean King (coral, pearls, trident) 19 Celestial (marble, gold, clouds, halo)
20 Void (black + violet, portal ring, floating shards) 21 Mythic (prism crystal, rainbow, crown + wings)
22 Dragon (red scales + gold, dragon head, bat wings) 23 Thunder (storm grey + electric yellow, storm cloud)
24 Cosmic Throne (space + gold, planets on a galaxy arch) 25 Shadow Emperor (black + pink, skull crown, shadow hands)
26 Divine (white + gold + rainbow, triple wings, giant halo) - THE MOST INSANE THING IN THE GAME.
Levels 1-6: simple, clean, cute. 7-15: richer, more glow. 16-21: big showpieces. 22-26: INSANE - huge wings,
arches, floating rings, dense glow, 3-4 fx, crazy silhouettes - each crazier than the last.
Chunky studded Roblox style (S for most surfaces), readable from far away. Original designs only.
Budget: 1-6 <= 5k triangles, 7-15 <= 9k, 16-21 <= 14k, 22-26 <= 20k. Deterministic (no Math.random).

CHECK LOOP per level:
  node tools/claude_design/pet_export.js tools/claude_design/treadmills/LvNN.js tools/claude_design/vendor/three.r128.min.js C:/Users/booms/Desktop/SurviveAndHatch/Models/TreadKits/game/LvNN
  "/c/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b -P tools/claude_design/pet_render.py -- "C:\Users\booms\Desktop\SurviveAndHatch\Models\TreadKits\game\LvNN" "C:\Users\booms\Desktop\SurviveAndHatch\Models\TreadKits\game\LvNN\render.png"
Read render.png (no studs, glow pale, fx don't show - expected). Check: belt zone clear, screen housing in place,
nothing floating, nothing below 0, clearly better than the level before. Also measure from pet.obj (write a tiny
script in YOUR scratch folder) that nothing besides allowed parts enters the belt zone.

RULES: only create tools/claude_design/treadmills/<your levels>.js and their output folders + your own scratch
folder (use a subfolder named after your levels, other agents share the scratchpad). Do NOT edit other files,
src/, git, Studio; do not upload. REPORT per level: file, look in one line, triangles, doubts.
