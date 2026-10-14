"""Turn the v8 uploads + bake info + face/neon spec into a Luau config for the apply scripts.
python tools/make_v8_cfg.py guardians <models dir> <out.luau>   (uses ids.txt, out/G_<Stage>.json, guardians_v8_spec.json)
python tools/make_v8_cfg.py disasters <models dir> <out.luau>   (uses ids.txt, out/D_<Stage>_Body/Spin.json, disasters_v8_spec.json)
"""
import json
import os
import sys


def v3(v):
    return "Vector3.new(%.4f, %.4f, %.4f)" % tuple(v)


def col(v):
    return "Color3.new(%.4f, %.4f, %.4f)" % tuple(min(1, max(0, x)) for x in v)


def elem(e):
    parts = ['shape = "%s"' % e["shape"], "size = " + v3(e["size"]), "pos = " + v3(e["pos"]), "col = " + col(e["col"])]
    for k in ("tilt", "rz", "tr"):
        if e.get(k):
            parts.append("%s = %.3f" % (k, e[k]))
    if e.get("pop"):
        parts.append("pop = true")
    if e.get("spin"):
        parts.append("spin = true")
    if e.get("light"):
        parts.append("light = %s" % e["light"])
    if e.get("limb"):
        parts.append('limb = "%s"' % e["limb"])
    return "{ " + ", ".join(parts) + " }"


def elist(lst, ind):
    return "{\n" + "".join(ind + "\t" + elem(e) + ",\n" for e in lst) + ind + "}"


def ids_of(d):
    ids = {}
    for line in open(os.path.join(d, "ids.txt")):
        p = line.strip().split("\t")
        if len(p) == 3:
            ids[p[0]] = p[2]
    return ids


def main():
    kind, d, out = sys.argv[1], sys.argv[2], sys.argv[3]
    ids = ids_of(d)
    L = []
    if kind == "guardians":
        spec = json.load(open(os.path.join(d, "guardians_v8_spec.json")))
        L.append("_G.SH_GV8 = {")
        for st, s in spec.items():
            b = json.load(open(os.path.join(d, "out", "G_%s.json" % st)))
            L.append("\t%s = {" % st)
            L.append('\t\tmodel = %s, tex = "rbxassetid://%s",' % (ids["G_%s.fbx" % st], ids["G_%s_color.png" % st]))
            L.append("\t\tcenter = %s, size = %s, anchor = %s, glow = %s," % (v3(b["center"]), v3(b["size"]), v3(s["anchor"]), "true" if s["glow"] else "false"))
            L.append("\t\tfaces = {")
            for state in ("Sleep", "Notice", "Awake"):
                L.append("\t\t\t%s = %s," % (state, elist(s["faces"][state], "\t\t\t")))
            L.append("\t\t},")
            L.append("\t\tneon = %s," % elist(s["neon"], "\t\t"))
            L.append("\t},")
        L.append("}")
    else:
        spec = json.load(open(os.path.join(d, "disasters_v8_spec.json")))
        L.append("_G.SH_DV8 = {")
        for st, s in spec.items():
            bb = json.load(open(os.path.join(d, "out", "D_%s_Body.json" % st)))
            bs = json.load(open(os.path.join(d, "out", "D_%s_Spin.json" % st)))
            L.append("\t%s = {" % st)
            L.append('\t\tbody = { model = %s, tex = "rbxassetid://%s", center = %s, size = %s },' % (
                ids["D_%s_Body.fbx" % st], ids["D_%s_Body_color.png" % st], v3(bb["center"]), v3(bb["size"])))
            L.append('\t\tspin = { model = %s, tex = "rbxassetid://%s", center = %s, size = %s },' % (
                ids["D_%s_Spin.fbx" % st], ids["D_%s_Spin_color.png" % st], v3(bs["center"]), v3(bs["size"])))
            L.append("\t\tanchor = %s, spinAt = %s, glow = %s," % (v3(s["anchor"]), v3(s["spinAt"]), "true" if s["glow"] else "false"))
            L.append("\t\tface = %s," % elist(s["face"], "\t\t"))
            L.append("\t\tneon = %s," % elist(s["neon"], "\t\t"))
            L.append("\t},")
        L.append("}")
    open(out, "w", encoding="utf-8").write("\n".join(L) + "\n")
    print("wrote", out)


if __name__ == "__main__":
    main()
