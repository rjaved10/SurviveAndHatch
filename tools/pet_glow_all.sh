#!/bin/bash
# Glow meshes for every pet (tools/blender_pet_glow.py): the pet's stage disaster decides the design.
# bash tools/pet_glow_all.sh  ->  Models/Pets_v5/glow/Pet_X_glow.fbx (+ preview .png)
cd "$(dirname "$0")/../.."
B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"
O=Models/Pets_v5/glow
theme() {
  case "$1" in
    SandBunny|CactusSlime|DesertFox|SunHawk|SandDragon) echo Sand ;;
    Penguin|FrostOwl|IceWolf|PolarBear|IceDragon) echo Frost ;;
    StormPup|RainOwl|StormWolf|Thunderbird|StormDragon) echo Lightning ;;
    ThunderPup|StaticKitty|CloudBunny|VoltWolf|ThunderDragon|SuperchargedDragon) echo Lightning ;;
    MagmaSlime|FireFox|LavaBear|Phoenix|InfernoDragon) echo Lava ;;
    StarBunny|MoonCat|GalaxyUnicorn|NebulaPhoenix|VoidDragon) echo Cosmic ;;
    *) echo None ;; # Meadow (as is) + the Candy / Crystal / Secret eggs (no stage disaster)
  esac
}
for f in Models/Pets_v5/out/Pet_*.fbx; do
  p=$(basename "$f" .fbx)
  p=${p#Pet_}
  "$B" -b -P Project/tools/blender_pet_glow.py -- "$f" $O "$(theme $p)" 2>&1 | grep -E "^GLOW|Error|Traceback" | head -3
done
