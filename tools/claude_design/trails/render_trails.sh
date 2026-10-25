#!/usr/bin/env bash
# bash tools/claude_design/trails/render_trails.sh [Key ...]  (no keys = all)
# make_trails.py -> export -> sa_bake -> icon_render: Models/Trails/<Key>/icon.png (transparent, 512)
set -e
HERE="$(cd "$(dirname "$0")/.." && pwd)"
B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"
OUT="$HOME/Desktop/SurviveAndHatch/Models/Trails"
python "$HERE/trails/make_trails.py" > /dev/null
KEYS="${@:-Sparkle Bubble Fire Candy Hot Lightning Ice Moonlight Toxic Laser Inferno Spooky Rainbow Money Galaxy Diamond Legend Void Reborn Phoenix}"
for k in $KEYS; do
  d="$OUT/$k"
  node "$HERE/pet_export.js" "$HERE/trails/Trail$k.js" "$HERE/vendor/three.r128.min.js" "$d" > /dev/null
  rm -f "$d"/tex_*.png "$d"/nrm_*.png
  "$B" -b -P "$HERE/sa_bake.py" -- "$(cygpath -w "$d")" --tex 512 --studs ${STUDS:-1.5} 2>&1 | grep -qE "^DONE" || { echo "$k BAKE FAILED"; continue; }
  "$B" -b -P "$HERE/icon_render.py" -- "$(cygpath -w "$d")" "$(cygpath -w "$d/icon.png")" 512 ${YAW:-135} ${PITCH:-14} 2>&1 | grep -q "^ICON" && echo "$k ok" || echo "$k RENDER FAILED"
done
