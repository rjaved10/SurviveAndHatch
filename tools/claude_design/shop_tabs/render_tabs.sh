#!/usr/bin/env bash
# bash tools/claude_design/shop_tabs/render_tabs.sh [Key ...]   (no keys = all)
# Shop side-tab icons, block-built (owner: "these icons need to be made with claude design too"):
# export -> sa_bake -> icon_render: Models/ShopTabs/<Key>/icon.png (transparent, 512)
set -e
HERE="$(cd "$(dirname "$0")/.." && pwd)"
B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"
OUT="$HOME/Desktop/SurviveAndHatch/Models/ShopTabs"
declare -A YAWS=([Featured]=180 [Speed]=165 [Money]=150)
declare -A PITCHES=([Featured]=8 [Speed]=14 [Money]=24)
KEYS="${@:-Featured Speed Money}"
for k in $KEYS; do
  d="$OUT/$k"
  node "$HERE/pet_export.js" "$HERE/shop_tabs/Tab$k.js" "$HERE/vendor/three.r128.min.js" "$d" > /dev/null
  rm -f "$d"/tex_*.png "$d"/nrm_*.png
  "$B" -b -P "$HERE/sa_bake.py" -- "$(cygpath -w "$d")" --tex 512 --studs ${STUDS:-1.5} 2>&1 | grep -qE "^DONE" || { echo "$k BAKE FAILED"; continue; }
  "$B" -b -P "$HERE/icon_render.py" -- "$(cygpath -w "$d")" "$(cygpath -w "$d/icon.png")" 512 ${YAWS[$k]} ${PITCHES[$k]} 2>&1 | grep -q "^ICON" && echo "$k ok" || echo "$k RENDER FAILED"
done
