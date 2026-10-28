#!/usr/bin/env bash
# bash tools/claude_design/treads_v2/board.sh [NN ...]  - export + bake + icon every preview (Lv<NN>_preview.js), then
# a lineup board (Models/TreadKits/v2/board.png) for the owner's OK
HERE="$(cd "$(dirname "$0")/.." && pwd)"
B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"
O="$HOME/Desktop/SurviveAndHatch/Models/TreadKits/v2"
L="$@"; [ -z "$L" ] && L="$(seq -w 1 26)"
for k in $L; do
  d="$O/P$k"; w="$(cygpath -w "$d")"
  node "$HERE/pet_export.js" "$HERE/treads_v2/Lv${k}_preview.js" "$HERE/vendor/three.r128.min.js" "$w" | tail -1
  rm -f "$d"/tex_*.png "$d"/nrm_*.png
  "$B" -b -P "$HERE/sa_bake.py" -- "$w" --tex 1024 --studs 1 2>&1 | grep -qE "^DONE" || echo "BAKE FAILED $k"
  "$B" -b -P "$HERE/icon_render.py" -- "$w" "$w\icon.png" 500 32 20 > /dev/null 2>&1
done
python "$HERE/treads_v2/board.py" "$O"
