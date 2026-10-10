#!/bin/bash
# Glow meshes for the stage 7-12 pets (+ the raid pet), reusing tools/blender_pet_glow.py's designs:
#   Jungle (acid) -> Lava cracks, Abyss (tsunami) -> Sand swirls (waves), Candy -> Sand swirls,
#   Crystal -> Frost crystals, Wasteland (acid geysers) -> Lava cracks, Shadow -> Cosmic spirals + stars,
#   Raid Titan -> Lava cracks. (The colours are set when they're applied in Studio.)
# bash tools/pet_glow_v2.sh  ->  Models/Pets_v6/glow/Pet_X_glow.fbx
cd "$(dirname "$0")/../.."
B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"
O=Models/Pets_v6/glow
theme() {
  case "$1" in
    PoisonFrog|VineMonkey|Toucan|ShadowJaguar|JungleDragon) echo Lava ;;
    SnapCrab|IceSeal|Axolotl|ReefShark|DeepOctopus|Leviathan) echo Sand ;;
    GummyBear|JellySlime|CandyFox|SprinkleUnicorn|SugarDragon) echo Sand ;;
    CrystalPenguin|GemOwl|DiamondWolf|PrismPhoenix|CrystalDragon) echo Frost ;;
    RadRat|MutantToad|ScrapHound|GlowScorpion|NuclearDragon) echo Lava ;;
    ShadeBat|PhantomFox|NightmareWolf|ShadowReaper|EclipseDragon) echo Cosmic ;;
    RaidTitan) echo Lava ;;
    *) echo None ;;
  esac
}
for f in Models/Pets_v6/out/Pet_*.fbx Models/Pets_v5/out/Pet_{GummyBear,JellySlime,CandyFox,SprinkleUnicorn,SugarDragon,CrystalPenguin,GemOwl,DiamondWolf,PrismPhoenix,CrystalDragon}.fbx; do
  [ -f "$f" ] || continue
  p=$(basename "$f" .fbx)
  p=${p#Pet_}
  "$B" -b -P Project/tools/blender_pet_glow.py -- "$f" $O "$(theme $p)" 2>&1 | grep -E "^GLOW|Error|Traceback" | head -3
done
