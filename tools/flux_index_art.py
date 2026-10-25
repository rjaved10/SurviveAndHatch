"""Index stage art: one tall painted scene per egg/stage for the Pet Index's left art panel.

python tools/flux_index_art.py [Key ...]   (needs ComfyUI on 127.0.0.1:8188; writes UI/index_art/<Key>.png)
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import json  # noqa: E402
import time  # noqa: E402

from flux import get, post  # noqa: E402

# (flux1-schnell isn't installed any more; FLUX.1 Kontext dev - the model kontext.py uses - draws text-only too)
UNET = "flux1-dev-kontext_fp8_scaled.safetensors"


def run(out, prompt, seed=1, w=576, h=1024, steps=20, guidance=3.0):
    g = {
        "1": {"class_type": "UNETLoader", "inputs": {"unet_name": UNET, "weight_dtype": "default"}},
        "2": {"class_type": "DualCLIPLoader", "inputs": {"clip_name1": "t5xxl_fp16.safetensors", "clip_name2": "clip_l.safetensors", "type": "flux"}},
        "3": {"class_type": "VAELoader", "inputs": {"vae_name": "ae.safetensors"}},
        "4": {"class_type": "CLIPTextEncode", "inputs": {"text": prompt, "clip": ["2", 0]}},
        "10": {"class_type": "FluxGuidance", "inputs": {"conditioning": ["4", 0], "guidance": guidance}},
        "5": {"class_type": "CLIPTextEncode", "inputs": {"text": "", "clip": ["2", 0]}},
        "6": {"class_type": "EmptySD3LatentImage", "inputs": {"width": w, "height": h, "batch_size": 1}},
        "7": {
            "class_type": "KSampler",
            "inputs": {
                "model": ["1", 0], "positive": ["10", 0], "negative": ["5", 0], "latent_image": ["6", 0],
                "seed": seed, "steps": steps, "cfg": 1.0, "sampler_name": "euler", "scheduler": "simple", "denoise": 1.0,
            },
        },
        "8": {"class_type": "VAEDecode", "inputs": {"samples": ["7", 0], "vae": ["3", 0]}},
        "9": {"class_type": "SaveImage", "inputs": {"images": ["8", 0], "filename_prefix": "idx"}},
    }
    pid = post("/prompt", {"prompt": g})["prompt_id"]
    t0 = time.time()
    while True:
        hist = json.loads(get("/history/" + pid))
        if pid in hist:
            st = hist[pid].get("status", {})
            if st.get("status_str") == "error":
                raise SystemExit("ComfyUI error: " + json.dumps(st)[:800])
            im = hist[pid]["outputs"]["9"]["images"][0]
            open(out, "wb").write(get(f"/view?filename={im['filename']}&subfolder={im['subfolder']}&type={im['type']}"))
            print(f"{out}  ({time.time() - t0:.0f}s)", flush=True)
            return
        if time.time() - t0 > 900:
            raise SystemExit("timed out")
        time.sleep(2)

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "UI", "index_art")
STYLE = (
    "vertical portrait digital painting of {scene}, vibrant saturated colors, dramatic soft light, "
    "painterly fantasy game concept art, highly detailed, cinematic depth, no characters, no people, "
    "no animals, no text, no logo, no border"
)
SCENES = {
    "Meadow": "a lush green forest path with sun rays streaming through tall trees, moss and ferns",
    "Desert": "towering orange sand dunes under a bright blue sky with soft white clouds",
    "Frozen": "a snowy frozen valley with icy blue glaciers, pine trees covered in snow and falling snow",
    "Volcano": "an erupting volcano with glowing rivers of lava, black rocks and an orange smoky sky",
    "Storm": "dark stormy sky with purple lightning bolts striking rocky cliffs, heavy rain clouds",
    "Cosmic": "a colorful galaxy nebula with planets and floating crystal asteroids, deep space stars",
    "Jungle": "a dense tropical jungle with giant leaves, vines, a waterfall and ancient stone ruins",
    "Abyss": "the deep ocean abyss with glowing bioluminescent coral, light beams from far above",
    "Candy": "a candy land with lollipop trees, pink cotton candy clouds and chocolate rivers",
    "Crystal": "a glowing crystal cave full of giant pink and cyan gemstones and sparkling light",
    "Wasteland": "a post-apocalyptic rusty wasteland with broken towers, dust storm and a hazy orange sun",
    "Shadow": "a dark shadow realm with a black castle, red glowing moon and swirling purple mist",
    "Thunderstorm": "a giant thunderstorm over a stormy sea, blue electric lightning and towering clouds",
    "Secret": "a mysterious secret vault glowing with white and gold light, floating runes in darkness",
}

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    keys = sys.argv[1:] or list(SCENES)
    for i, k in enumerate(keys):
        seed = int(os.environ.get("SEED", "7")) + i
        run(os.path.join(OUT, k + ".png"), STYLE.format(scene=SCENES[k]), seed, 576, 1024)
