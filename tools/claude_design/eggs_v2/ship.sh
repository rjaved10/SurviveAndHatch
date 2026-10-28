#!/usr/bin/env bash
# bash tools/claude_design/eggs_v2/ship.sh [Key ...]   (eggs_v2/<Key>.js -> V17Assets.Eggs3D.Egg_<Key>)
# export -> sa_bake (--tex 1024 --studs 7) -> upload (sa_upload.txt, retries 429) -> studio_egg_<Key>.luau
# (served on 127.0.0.1:8765 for Studio Edit)
HERE="$(cd "$(dirname "$0")/.." && pwd)"
B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"
O="$HOME/Desktop/SurviveAndHatch/Models/Eggs_v2"
L="$@"; [ -z "$L" ] && L="Meadow Desert Frozen Volcano Storm Thunderstorm Cosmic Jungle Abyss Candy Crystal Wasteland Shadow Raid Secret"
for k in $L; do
  d="$O/$k"; w="$(cygpath -w "$d")"
  node "$HERE/pet_export.js" "$HERE/eggs_v2/$k.js" "$HERE/vendor/three.r128.min.js" "$w" > /dev/null || { echo "$k EXPORT FAILED"; continue; }
  rm -f "$d"/tex_*.png "$d"/nrm_*.png
  "$B" -b -P "$HERE/sa_bake.py" -- "$w" --tex 1024 --studs 7 2>&1 | grep -qE "^DONE" || { echo "$k BAKE FAILED"; continue; }
  ok=0
  for t in 1 2 3 4 5; do
    (cd "$d" && python "$HERE/../roblox_upload.py" pet.fbx tex_*.png nrm_*.png > sa_upload.txt 2> sa_upload_err.txt)
    want=$(ls "$d"/tex_*.png "$d"/nrm_*.png | wc -l); got=$(grep -c "	" "$d/sa_upload.txt")
    if grep -q "pet.fbx" "$d/sa_upload.txt" && [ "$got" -ge $((want + 1)) ]; then ok=1; break; fi
    echo "$k upload try $t short ($got/$((want + 1))), waiting"; sleep 30
  done
  [ $ok = 1 ] || { echo "$k UPLOAD FAILED"; continue; }
  python "$HERE/egg_studio.py" "$d" "$k" > "$TEMP/claude/sh_models/studio_egg_$k.luau"
  echo "$k ok"
done
