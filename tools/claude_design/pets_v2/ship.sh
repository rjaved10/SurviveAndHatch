#!/usr/bin/env bash
# bash tools/claude_design/pets_v2/ship.sh [Name ...]   (pets_v2/<Name>.js -> V17Assets.Pets3D.Pet_<Name>; none = every pet)
# export -> sa_bake (--tex 1024 --studs 7: full Roblox resolution - owner 2026-10-28 "this problem is on the pets too
# very low quality", they were 512) -> upload (sa_upload.txt, retries 429) -> studio_<Name>.luau (127.0.0.1:8765)
HERE="$(cd "$(dirname "$0")/.." && pwd)"
B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"
O="$HOME/Desktop/SurviveAndHatch/Models/NewPets/game"
L="$@"; [ -z "$L" ] && L="$(cd "$HERE/pets_v2" && ls *.js | sed 's/\.js$//')"
for k in $L; do
  d="$O/$k"; w="$(cygpath -w "$d")"
  node "$HERE/pet_export.js" "$HERE/pets_v2/$k.js" "$HERE/vendor/three.r128.min.js" "$w" > /dev/null || { echo "$k EXPORT FAILED"; continue; }
  rm -f "$d"/tex_*.png "$d"/nrm_*.png
  "$B" -b -P "$HERE/sa_bake.py" -- "$w" --tex 1024 --studs 7 2>&1 | grep -qE "^DONE" || { echo "$k BAKE FAILED"; continue; }
  ok=0
  for t in 1 2 3 4 5 6; do
    (cd "$d" && python "$HERE/../roblox_upload.py" pet.fbx tex_*.png nrm_*.png > sa_upload.txt 2> sa_upload_err.txt)
    want=$(ls "$d"/tex_*.png "$d"/nrm_*.png | wc -l); got=$(grep -c "	" "$d/sa_upload.txt")
    if grep -q "pet.fbx" "$d/sa_upload.txt" && [ "$got" -ge $((want + 1)) ]; then ok=1; break; fi
    echo "$k upload try $t short ($got/$((want + 1))), waiting"; sleep 45
  done
  [ $ok = 1 ] || { echo "$k UPLOAD FAILED"; continue; }
  python "$HERE/pet_studio.py" "$d" > "$TEMP/claude/sh_models/studio_$k.luau"
  echo "$k ok"
done
