#!/usr/bin/env bash
# bash tools/claude_design/treads_v2/ship.sh [NN ...]   (treads_v2/Lv<NN>.js -> V17Assets.TreadKits.Lv<N>)
# export -> sa_bake (--tex 1024 --studs 1: GOLEM-STYLE, 1 stud per real stud - owner 2026-10-28 "i need whatever u did for the golem") -> upload (sa_upload.txt, retries 429) -> studio_tread_Lv<N>.luau
# (served on 127.0.0.1:8765 for Studio Edit)
HERE="$(cd "$(dirname "$0")/.." && pwd)"
B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"
O="$HOME/Desktop/SurviveAndHatch/Models/TreadKits/v2"
L="$@"; [ -z "$L" ] && L="$(seq -w 1 38)"
for k in $L; do
  d="$O/Lv$k"; w="$(cygpath -w "$d")"; n=$((10#$k))
  node "$HERE/pet_export.js" "$HERE/treads_v2/Lv$k.js" "$HERE/vendor/three.r128.min.js" "$w" > /dev/null || { echo "Lv$k EXPORT FAILED"; continue; }
  # (owner 2026-10-29 "treadmil bakes look bad": one Body = one 1024 texture over ~3000 sq studs - blurry close up.
  # GOLEM-STYLE: cut the body into chunks of at most ~350 sq studs (big flat faces cut first), each its own texture)
  rm -f "$d"/pet_whole.obj
  SPLIT_SUB=6 SPLIT_AMAX=${AMAX:-350} python "$HERE/split_obj.py" "$d" 64 0 300 xz 1800 > /dev/null || { echo "Lv$k SPLIT FAILED"; continue; }
  rm -f "$d"/tex_*.png "$d"/nrm_*.png
  "$B" -b -P "$HERE/sa_bake.py" -- "$w" --tex 1024 --studs 1 2>&1 | grep -qE "^DONE" || { echo "Lv$k BAKE FAILED"; continue; }
  ok=0
  for t in 1 2 3 4 5; do
    (cd "$d" && python "$HERE/../roblox_upload.py" pet.fbx tex_*.png nrm_*.png > sa_upload.txt 2> sa_upload_err.txt)
    want=$(ls "$d"/tex_*.png "$d"/nrm_*.png | wc -l); got=$(grep -c "	" "$d/sa_upload.txt")
    if grep -q "pet.fbx" "$d/sa_upload.txt" && [ "$got" -ge $((want + 1)) ]; then ok=1; break; fi
    echo "Lv$k upload try $t short ($got/$((want + 1))), waiting"; sleep 30
  done
  [ $ok = 1 ] || { echo "Lv$k UPLOAD FAILED"; continue; }
  python "$HERE/tread_studio_sa.py" "$d" "Lv$n" > "$TEMP/claude/sh_models/studio_tread_Lv$n.luau"
  echo "Lv$k ok"
done
