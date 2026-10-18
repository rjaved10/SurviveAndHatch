#!/usr/bin/env bash
# bash tools/claude_design/ship_pens.sh Theme1 ...   (pens/<Theme>.js -> V17Assets.PenKits.<Theme>, PEN_BRIEF.md)
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"
GAME="$HOME/Desktop/SurviveAndHatch/Models/PenKits/game"
TILE="$(cygpath -w "$HERE/stud_tile.png")"
for k in "$@"; do
  d="$GAME/$k"
  echo "== $k"
  node "$HERE/pet_export.js" "$HERE/pens/$k.js" "$HERE/vendor/three.r128.min.js" "$d"
  "$B" -b -P "$HERE/pet_bake.py" -- "$(cygpath -w "$d")" "$TILE" 2>&1 | grep -E "^DONE|Error" || true
  python "$HERE/../roblox_upload.py" "$d/pet.fbx" "$d"/tex_*.png 2>&1 | tail -40 > "$d/upload.txt"
  grep -q "pet.fbx" "$d/upload.txt" || { echo "upload failed for $k"; cat "$d/upload.txt"; exit 1; }
  python "$HERE/pen_studio.py" "$d" "$k" > "$TEMP/claude/sh_models/studio_pen_$k.luau"
  echo "shipped $k"
done
