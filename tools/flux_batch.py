"""Model skill step 1 in bulk: FLUX images for many models, on a magenta key background.

python tools/flux_batch.py <spec.json> <out_dir> [name ...]
spec.json: {"tail": "...", "items": {"name": {"prompt": "...", "seeds": [1, 2]}}}
Saves <out_dir>/<name>_s<seed>.png and a contact sheet <out_dir>/_sheet_<name>.jpg per model.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import flux  # noqa: E402
from PIL import Image  # noqa: E402

spec = json.load(open(sys.argv[1], encoding="utf-8"))
out = sys.argv[2]
names = sys.argv[3:] or list(spec["items"])
os.makedirs(out, exist_ok=True)
for n in names:
    it = spec["items"][n]
    files = []
    for seed in it.get("seeds", [1, 2]):
        f = os.path.join(out, f"{n}_s{seed}.png")
        if not os.path.exists(f):
            flux.run(f, it["prompt"] + spec["tail"], seed)
        files.append(f)
    ims = [Image.open(f).convert("RGB").resize((384, 384)) for f in files]
    sheet = Image.new("RGB", (384 * len(ims), 384))
    for i, im in enumerate(ims):
        sheet.paste(im, (i * 384, 0))
    sheet.save(os.path.join(out, f"_sheet_{n}.jpg"), quality=85)
    print("done", n, flush=True)
