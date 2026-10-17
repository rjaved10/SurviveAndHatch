#!/usr/bin/env bash
# bash tools/claude_design/ship_sites.sh Meadow ...   (sites/<StageKey>.js -> V17Assets.EmergeSites.Site_<Key>)
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"
GAME="$HOME/Desktop/SurviveAndHatch/Models/EmergeSites/game"
TILE="$(cygpath -w "$HERE/stud_tile.png")"
for k in "$@"; do
  d="$GAME/$k"
  echo "== $k"
  node "$HERE/pet_export.js" "$HERE/sites/$k.js" "$HERE/vendor/three.r128.min.js" "$d"
  "$B" -b -P "$HERE/pet_bake.py" -- "$(cygpath -w "$d")" "$TILE" 2>&1 | grep -E "^DONE|Error" || true
  python "$HERE/../roblox_upload.py" "$d/pet.fbx" "$d"/tex_*.png 2>&1 | tail -40 > "$d/upload.txt"
  grep -q "pet.fbx" "$d/upload.txt" || { echo "upload failed for $k"; cat "$d/upload.txt"; exit 1; }
  python "$HERE/egg_studio.py" "$d" "$k" 3 EmergeSites Site_ > "$TEMP/claude/sh_models/studio_site_$k.luau"
  echo "shipped $k"
done
