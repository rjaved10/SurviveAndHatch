"""Concept art for the NEW MYTHICS (one fierce, majestic creature per stage, none of them dragons).
These images feed TRELLIS (image -> 3D), so: one creature, whole body, plain grey background.
python tools/flux_mythics.py <out_dir> [name ...]      (SEED env var shifts the seeds)
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import flux  # noqa: E402

STYLE = (
    "single legendary mythical creature, {desc}, full body, centred, three-quarter front view, whole creature in frame, "
    "standing on the ground, plain light grey background, soft even lighting, no shadow on ground, "
    "stylized 3D game creature render, chunky bold shapes, bright saturated colors, glowing magical details, "
    "majestic, powerful and fierce, epic boss creature, not cute, not chibi, no text, generic original design, NO brand logos"
)

MYTHICS = {
    # Desert
    "golden_sphinx": "a golden winged sphinx, a muscular lion body made of polished gold armour, a proud regal face "
                     "wearing a blue and gold striped pharaoh headdress, glowing turquoise eyes, two large golden feathered "
                     "wings folded up behind it, sitting upright like a statue",
    # Frozen
    "frost_phoenix": "a frost phoenix, a majestic ice bird with wings spread wide, feathers made of pale blue ice "
                     "crystals, a long flowing tail of icy plumes, a crest of sharp icicle feathers, glowing white-blue "
                     "eyes, standing on two talons",
    # Storm
    "storm_pegasus": "a storm pegasus, a powerful dark blue winged horse rearing up, a mane and tail made of swirling "
                     "storm clouds, crackling yellow lightning running along its body and hooves, huge feathered wings "
                     "raised high, glowing yellow eyes",
    # Jungle
    "jade_kong": "a giant jungle gorilla king, huge muscular arms, dark green fur, carved glowing jade armour plates on "
                 "its shoulders and chest, a golden crown of leaves, glowing green eyes, standing on its knuckles, angry",
    # Candy
    "gummy_octopus": "a giant gummy candy octopus, a translucent glossy pink and purple jelly body, eight thick "
                     "tentacles raised menacingly, a fierce kraken face with sharp candy-corn teeth and angry glowing eyes, rainbow sprinkles, a jagged candy crown",
    # Crystal
    "prism_titan": "a crystal titan golem, a huge humanoid body made of faceted glowing blue and purple crystals, "
                   "a rainbow prism core shining in its chest, crystal shards growing out of its shoulders, massive fists",
    # Wasteland
    "sludge_serpent": "a giant toxic cobra, a huge coiled snake body with green and black scales, a wide cobra hood "
                      "with glowing radioactive green markings, dripping green slime fangs, glowing green eyes, rising up to strike",
    # Shadow
    "eclipse_reaper": "an eclipse reaper, a floating hooded shadow spirit in a tattered black cloak, a glowing golden "
                      "eclipse ring behind its head, burning orange eyes in a dark hood, skeletal hands holding a big "
                      "golden scythe, wisps of purple smoke",
}

if __name__ == "__main__":
    out = sys.argv[1]
    names = sys.argv[2:] or list(MYTHICS)
    os.makedirs(out, exist_ok=True)
    base = int(os.environ.get("SEED", 2026))
    for i, n in enumerate(names):
        flux.run(os.path.join(out, n + ".png"), STYLE.format(desc=MYTHICS[n]), seed=base + i)
