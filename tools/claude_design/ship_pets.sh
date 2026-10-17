#!/usr/bin/env bash
# bash tools/claude_design/ship_pets.sh Pet1 Pet2 ...   (names without spaces, as in pets/<Name>.js)
# For each: export -> stud bake (Blender) -> upload (Open Cloud) -> Studio Luau (served on 127.0.0.1:8765 as studio_<Name>.luau)
#           + the Claude Design board (Models/NewPets/boards/<Name>.dc.html)
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"
GAME="$HOME/Desktop/SurviveAndHatch/Models/NewPets/game"
TILE="$(cygpath -w "$HERE/stud_tile.png")"
for n in "$@"; do
  d="$GAME/$n"
  echo "== $n"
  node "$HERE/pet_export.js" "$HERE/pets/$n.js" "$HERE/vendor/three.r128.min.js" "$d"
  rm -f "$d"/tex_*.png
  "$B" -b -P "$HERE/pet_bake.py" -- "$(cygpath -w "$d")" "$TILE" 2>&1 | grep -E "^DONE|Error" || true
  python "$HERE/../roblox_upload.py" "$d/pet.fbx" "$d"/tex_*.png 2>&1 | tail -40 > "$d/upload.txt"
  grep -q "pet.fbx" "$d/upload.txt" || { echo "upload failed for $n"; cat "$d/upload.txt"; exit 1; }
  python "$HERE/pet_studio.py" "$d" > "$TEMP/claude/sh_models/studio_$n.luau"
  python "$HERE/make_board.py" "$HERE/pets/$n.js" "$HOME/Desktop/SurviveAndHatch/Models/NewPets/boards/$n.dc.html" > /dev/null
  echo "shipped $n"
done
