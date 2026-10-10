"""After baking: copy every stage prop's textures to the local file server (for Studio's upload_image)
and print the upload list + each prop's size (for place_stage_props.luau).
python tools/stage_props_collect.py <Models/Map dir> <serve dir> Stage [Stage ...]
"""
import json
import os
import shutil
import sys

root, serve, stages = sys.argv[1], sys.argv[2], sys.argv[3:]
info = {}
for st in stages:
    d = os.path.join(root, "Props_" + st)
    for k in json.load(open(os.path.join(d, "kit.json"))):
        meta = json.load(open(os.path.join(d, k + ".json")))
        for kind, short in (("color", "c"), ("normal", "n")):
            shutil.copy(os.path.join(d, f"{k}_{kind}.png"), os.path.join(serve, f"s_{st}_{k}_{short}.png"))
        info.setdefault(st, {})[k] = {"size": meta["size"], "fbx": os.path.join(d, k + ".fbx")}
json.dump(info, open(os.path.join(root, "props_info.json"), "w"), indent=1)
for st, props in info.items():
    print(st, {k: [round(x, 2) for x in v["size"]] for k, v in props.items()})
