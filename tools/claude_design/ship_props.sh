#!/usr/bin/env bash
# bash tools/claude_design/ship_props.sh <Models/Props dir name> <xz|xy> [cell] [near] [min]
# GOLEM-STYLE big props (arenas, gates): split_obj (small chunks, each its own texture; every studded chunk under
# 1800 triangles so the bake's bevel stays under Roblox's ~20k mesh limit) -> sa_bake (--tex 2048 --studs 1
# --glowtex 1024) -> upload with retries (sa_upload.txt). Then: arena_data.py / gate_data.py + sa_studio.py <group>.
# (Re-runnable: split_obj always starts from pet_whole.obj - re-export the design first to change it.)
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"
D="$HOME/Desktop/SurviveAndHatch/Models/Props/${1:?props dir}"
MODE="${2:-xz}"
python "$HERE/split_obj.py" "$D" "${3:-64}" "${4:-160}" "${5:-300}" "$MODE" 1800 || exit 1  # (env SPLIT_SUB=<studs> subdivides big flat faces first)
rm -f "${D:?}"/tex_*.png "${D:?}"/nrm_*.png
"$B" -b -P "$HERE/sa_bake.py" -- "$(cygpath -w "$D")" --tex ${TEX:-2048} --studs 1 --glowtex 1024 2>&1 | grep -qE "^DONE" || { echo "$1 BAKE FAILED"; exit 1; }
want=$(( $(ls "$D"/tex_*.png "$D"/nrm_*.png | wc -l) + 1 ))
for t in 1 2 3 4 5 6 7 8 9 10; do
  (cd "$D" && python "$HERE/../roblox_upload.py" pet.fbx tex_*.png nrm_*.png > sa_upload.txt 2> sa_upload_err.txt)
  got=$(grep -c "	" "$D/sa_upload.txt")
  if grep -q "pet.fbx" "$D/sa_upload.txt" && [ "$got" -ge "$want" ]; then echo "$1 ok ($got files)"; exit 0; fi
  echo "$1 upload try $t ($got/$want), waiting"; sleep 60
done
echo "$1 UPLOAD FAILED"; exit 1
