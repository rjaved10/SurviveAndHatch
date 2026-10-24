#!/usr/bin/env bash
# bash tools/claude_design/ship_pets_sa.sh Pet1 Pet2 ...   - RE-BAKE pets with the stall recipe (owner: "its just the stud
# texture u know how were doing models now that how i need it"): export -> sa_bake (colour + stud normal map) ->
# upload (sa_upload.txt) -> Studio Luau (studio_<Name>.luau, SurfaceAppearance per part). Shapes/animations unchanged.
HERE="$(cd "$(dirname "$0")" && pwd)"
B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"
GAME="$HOME/Desktop/SurviveAndHatch/Models/NewPets/game"
for n in "$@"; do
  d="$GAME/$n"
  node "$HERE/pet_export.js" "$HERE/pets/$n.js" "$HERE/vendor/three.r128.min.js" "$d" > /dev/null 2>&1 || { echo "$n EXPORT FAILED"; continue; }
  rm -f "$d"/tex_*.png "$d"/nrm_*.png
  # (--studs 7: small dense studs like the owner's reference pets - 2.4 looked like waffles)
  "$B" -b -P "$HERE/sa_bake.py" -- "$(cygpath -w "$d")" --tex 512 --studs 7 2>&1 | grep -qE "^DONE" || { echo "$n BAKE FAILED"; continue; }
  (cd "$d" && python "$HERE/../roblox_upload.py" pet.fbx tex_*.png nrm_*.png > sa_upload.txt 2> sa_upload_err.txt)
  grep -q "pet.fbx" "$d/sa_upload.txt" || { echo "$n UPLOAD FAILED"; continue; }
  python "$HERE/pet_studio.py" "$d" > "$TEMP/claude/sh_models/studio_$n.luau"
  echo "$n ok $(wc -l < "$d/sa_upload.txt")"
done
