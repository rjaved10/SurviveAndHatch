"""GUARDIANS v9 (moving limbs): the grouped bake (blender_dragon_bake.py) + spec -> _G.SH_GV9 for apply_guardians_v9.luau.
python tools/make_v9_cfg.py <Models/Guardians_v9> <out.luau> <Stage>=<modelId>:<texId> [...]
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_v8_cfg import elist, v3  # noqa: E402

d, out = sys.argv[1], sys.argv[2]
spec = json.load(open(os.path.join(d, "guardians_v8_spec.json")))
L = ["_G.SH_GV9 = {"]
for arg in sys.argv[3:]:
    st, ids = arg.split("=")
    mid, tid = ids.split(":")
    if st == "Shadow":  # (the Shadow King: its own kit, keeps its own face + neon parts)
        s = {"anchor": [0, 0, 0], "faces": {"Sleep": [], "Notice": [], "Awake": []}, "neon": [], "glow": True,
             "joints": json.load(open(os.path.join(d, "king_joints.json"))), "keep": True}
    else:
        s = spec[st]
    b = json.load(open(os.path.join(d, "out", "G_%s.json" % st)))
    groups = {g: v for g, v in b.items() if not g.startswith("_")}
    lo = min(v["center"][1] - v["size"][1] / 2 for v in groups.values())
    hi = max(v["center"][1] + v["size"][1] / 2 for v in groups.values())
    L.append("\t%s = {" % st)
    L.append('\t\tmodel = %s, tex = "rbxassetid://%s", low = %.4f, high = %.4f, anchor = %s, glow = %s,'
             % (mid, tid, lo, hi, v3(s["anchor"]), "true" if s["glow"] else "false"))
    L.append("\t\tgroups = {")
    for g, v in groups.items():
        L.append("\t\t\t%s = { center = %s, size = %s }," % (g, v3(v["center"]), v3(v["size"])))
    L.append("\t\t},")
    L.append("\t\tjoints = {")
    for g, j in s.get("joints", {}).items():
        L.append("\t\t\t%s = %s," % (g, v3(j)))
    L.append("\t\t},")
    L.append("\t\tfaces = {")
    for state in ("Sleep", "Notice", "Awake"):
        L.append("\t\t\t%s = %s," % (state, elist(s["faces"][state], "\t\t\t")))
    L.append("\t\t},")
    L.append("\t\tneon = %s," % elist(s.get("neon", []), "\t\t"))
    if s.get("keep"):
        L.append("		keep = true,")
    L.append("\t},")
L.append("}")
open(out, "w").write("\n".join(L) + "\n")
print("wrote", out)
