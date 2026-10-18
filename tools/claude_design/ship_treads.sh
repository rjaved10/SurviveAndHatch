#!/usr/bin/env bash
# bash tools/claude_design/ship_treads.sh Lv01 ...   (treadmills/LvNN.js -> V17Assets.TreadKits.LvN, TREADMILL_BRIEF.md)
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"
GAME="$HOME/Desktop/SurviveAndHatch/Models/TreadKits/game"
TILE="$(cygpath -w "$HERE/stud_tile.png")"
for k in "$@"; do
  d="$GAME/$k"
  n=$((10#${k#Lv}))
  echo "== $k"
  node "$HERE/pet_export.js" "$HERE/treadmills/$k.js" "$HERE/vendor/three.r128.min.js" "$d"
  "$B" -b -P "$HERE/pet_bake.py" -- "$(cygpath -w "$d")" "$TILE" 2>&1 | grep -E "^DONE|Error" || true
  python "$HERE/../roblox_upload.py" "$d/pet.fbx" "$d"/tex_*.png 2>&1 | tail -40 > "$d/upload.txt"
  grep -q "pet.fbx" "$d/upload.txt" || { echo "upload failed for $k"; cat "$d/upload.txt"; exit 1; }
  python "$HERE/tread_studio.py" "$d" "Lv$n" > "$TEMP/claude/sh_models/studio_tread_Lv$n.luau"
  echo "shipped $k"
done
