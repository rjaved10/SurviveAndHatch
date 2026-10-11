#!/bin/bash
# bake set-piece props v4: bash tools/bake_setpieces.sh <Stage> [Prop ...]   (no props = all of that stage)
# -> ~/Desktop/SurviveAndHatch/Models/Props_v4/<Stage>/pr_<Stage>_<Prop>.fbx/_color.png/.json + _front3q/_back3q renders
BL="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"
ST=$1; shift
D=~/Desktop/SurviveAndHatch/Models/Props_v4/$ST
mkdir -p "$D"
cd "$(dirname "$0")/.."
python tools/stage_props_v3.py "$D/$ST.json" "$ST" || exit 1
PROPS="$*"
[ -z "$PROPS" ] && PROPS=$(python -c "import json,sys;print(' '.join(json.load(open(sys.argv[1]))))" "$D/$ST.json")
for pr in $PROPS; do
  "$BL" -b -P tools/blender_parts_bake.py -- "$D/$ST.json" "$pr" "$D" "pr_${ST}_${pr}" > "$D/log_${pr}.txt" 2>&1
  echo "$pr: $(grep '^RESULT' "$D/log_${pr}.txt" | cut -d' ' -f3- || echo FAIL)"
done
