"""Batch: make the HUD icons with local FLUX (ComfyUI) on a magenta background, for keying.
python tools/flux_icons.py <out_dir> [name ...]   (no names = all)
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import flux  # noqa: E402

TEMPLATE = (
    "Single game UI icon: {desc}, Roblox simulator game icon style, glossy painted 3D cartoon render, "
    "bold thick dark outline, vibrant saturated colors, soft highlights and shading, centered, "
    "isolated on a flat solid pure magenta (#FF00FF) background, no text, no shadow on background, "
    "generic original design, NO brand logos"
)
ICONS = {
    "hud_quests": "an open treasure map scroll with a red X and a golden quill, quest icon",
    "hud_shop": "a woven shopping basket overflowing with colourful eggs, gold coins and a gift box",
    "hud_index": "a thick blue storybook with a pink heart on the cover and a small egg peeking out",
    "hud_speed": "a single bright blue and white running sneaker with motion streaks",
    "hud_cash": "a thick stack of green paper money bills with a gold band",
    "hud_eggs": "a straw bird nest holding three spotted colourful eggs",
    "hud_pets": "a cute round baby dragon pet face, big shiny eyes, smiling",
    "hud_moon": "a sleepy yellow crescent moon wearing a nightcap on a small cloud",
    "hud_admin": "a silver hammer and a red wrench crossed over a small golden shield, admin tools",
    # Index version tabs (owner: "emojis dont match get flux to generate new ones") - one family: a cute egg each
    "idx_limited": "a glossy dark purple egg with a glowing yellow lightning bolt crack and a small gold crown on top, limited edition",
    "idx_normal": "a cute plain cream-white spotted egg with a small shine, simple and friendly",
    "idx_golden": "a shiny solid gold egg sparkling with glints and little stars",
    "idx_void": "a dark purple and black egg with a swirling violet galaxy vortex and tiny stars",
    "idx_rainbow": "a glossy egg striped in bright rainbow colours with a sparkle",
    "hud_rebirth": "a glowing purple and gold phoenix egg cracking open with two curved circular arrows around it, rebirth icon",
}

if __name__ == "__main__":
    out = sys.argv[1]
    names = sys.argv[2:] or list(ICONS)
    os.makedirs(out, exist_ok=True)
    for i, n in enumerate(names):
        flux.run(os.path.join(out, n + ".png"), TEMPLATE.format(desc=ICONS[n]), seed=100 + i)
