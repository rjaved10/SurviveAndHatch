"""python gear/expand.py  -> gear/<Name>.js from gear/<Name>.src.js (pastes _studs.js where it says //STUDS)"""
import glob
import os

HERE = os.path.dirname(os.path.abspath(__file__))
studs = open(os.path.join(HERE, "_studs.js"), encoding="utf-8").read()
for src in glob.glob(os.path.join(HERE, "*.src.js")):
    out = src.replace(".src.js", ".js")
    open(out, "w", encoding="utf-8").write(open(src, encoding="utf-8").read().replace("//STUDS\n", studs))
    print("wrote", os.path.basename(out))
