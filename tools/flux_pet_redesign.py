"""Concept art for the PET REDESIGN (owner: the pets don't look cool - keep the same stud look; "not the epic for
the starting off pets"; "all of them having their own unique designs").
Every pet is built from chunky studded toy blocks (the game's stud style) and has its OWN design (never a recolour).
How cool it looks GROWS with rarity (and with the stage): starter pets are cute and simple, legendaries are cool,
mythics are epic. The approved image is the blueprint for the studded-block build (tools/pet_models_v8.py) - never
image-to-3D.
python tools/flux_pet_redesign.py <out_dir> [name ...]      (SEED env var shifts the seeds; VARIANTS=n per pet)
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import flux  # noqa: E402

BRICKS = (
    # (owner's reference shots: angular low-poly sculpted bodies covered in small RAISED SQUARE studs - the map's box
    # studs - simple faces, faceted gold gems / glowing flame tips on the rarer ones; NOT stacked toy bricks, NOT
    # smooth cartoon fur)
    "an angular low-poly blocky 3D game model, flat-shaded with sharp chunky facets, every surface of the body "
    "tiled with a grid of small raised square bumps like a studded plastic baseplate, the square studs clearly "
    "visible all over the body, legs and head, matte plastic, flat solid colour blocks, "
    "simple minimal face: two round glossy eyes, a small nose and a thin line mouth, "
)
FRAME = (
    "full body, centred, three-quarter front view, whole creature in frame, standing on the ground, "
    "plain light grey background, no text, generic original design, NO brand logos"
)
TIERS = {
    # starter pets: adorable, simple, happy - one small fun detail, no armour, no glow, no weapons
    "cute": "adorable little pet for a Roblox pet simulator game, {desc}, " + BRICKS
            + "simple chunky rounded shapes, cheerful friendly face, soft even lighting, "
              "bright cheerful colours, small and cute, no armour, no weapons, no glow, " + FRAME,
    # rarer pets: cute but with a clear theme and one standout feature, a little sparkle
    "cool": "stylish pet for a Roblox pet simulator game, {desc}, " + BRICKS
            + "faceted shiny gold gem accents, a few glowing tips, confident cool expression, playful pose, soft lighting with a "
              "light rim light, bright saturated colours, bold readable silhouette, " + FRAME,
    # mythics (and the late-stage legendaries): epic
    "epic": "epic legendary pet creature for a top Roblox pet simulator game, {desc}, " + BRICKS
            + "faceted gold gem armour accents, glowing flame and energy tips, dynamic heroic pose, dramatic rim lighting, bright saturated colours, "
              "bold iconic silhouette, fierce confident face with glowing eyes, extremely cool, " + FRAME,
}

PETS = {
    # ---- Meadow egg (the pilot set: the very first pets)
    "puppy": ("cute", "a happy puppy (common), cream fur with one brown patch over an eye, floppy ears, a little "
                      "red bandana, tongue out, wagging tail, sitting"),
    "kitty": ("cute", "a sleepy kitty (uncommon), soft grey fur with darker stripes, a pink nose, a little gold bell "
                      "collar, curled question-mark tail, one eye winking"),
    "bunny": ("cute", "a fluffy bunny (rare), white fur with pastel blue inner ears, very long ears with one bent, "
                      "a tiny flower crown of daisies, holding a small carrot, big cheeks"),
    "sunny_fox": ("cool", "a sunny fox (legendary), golden-orange fur, two big fluffy tails with warm glowing tips, "
                          "a little sun-shaped mark on its forehead, a scarf of yellow, bright smile, sparkles"),
    "rainbow_slime": ("epic", "a rainbow slime king (mythic), a big glossy jelly body with swirling rainbow "
                              "colours inside, a floating golden crown with gems, a short royal cape, a proud "
                              "grin, rainbow orbs and stars orbiting it"),
}

if __name__ == "__main__":
    out = sys.argv[1]
    names = sys.argv[2:] or list(PETS)
    os.makedirs(out, exist_ok=True)
    base = int(os.environ.get("SEED", 4100))
    variants = int(os.environ.get("VARIANTS", 1))
    for i, n in enumerate(names):
        tier, desc = PETS[n]
        for v in range(variants):
            flux.run(os.path.join(out, f"{n}_{v + 1}.png"), TIERS[tier].format(desc=desc), seed=base + i * 17 + v)
            print("done", n, v + 1, flush=True)
