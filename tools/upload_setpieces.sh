#!/bin/bash
# upload baked set-piece props v4: bash tools/upload_setpieces.sh <Stage> [Prop ...]
# appends "pr_<Stage>_<Prop> <modelId> <imageId>" lines to Models/Props_v4/ids.txt
ST=$1; shift
D=~/Desktop/SurviveAndHatch/Models/Props_v4
cd "$(dirname "$0")/.."
PROPS="$*"
[ -z "$PROPS" ] && PROPS=$(ls "$D/$ST"/pr_${ST}_*.fbx | sed "s#.*/pr_${ST}_##; s#\.fbx##")
for pr in $PROPS; do
  n="pr_${ST}_${pr}"
  out=$(python tools/roblox_upload.py "$D/$ST/$n.fbx" "$D/$ST/${n}_color.png")
  mid=$(echo "$out" | grep "^$n.fbx" | cut -f3)
  tid=$(echo "$out" | grep "^${n}_color.png" | cut -f3)
  if [ -n "$mid" ] && [ -n "$tid" ]; then
    printf "%s\t%s\t%s\n" "$n" "$mid" "$tid" >> "$D/ids.txt"
    echo "$n OK $mid $tid"
  else
    echo "$n FAILED: $out"
  fi
done
