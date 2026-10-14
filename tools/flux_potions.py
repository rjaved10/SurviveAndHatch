"""Potion bottle icons with local FLUX (magenta background, keyed afterwards) - one per potion colour.
python tools/flux_potions.py <out_dir> [name ...]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import flux  # noqa: E402
from flux_icons import TEMPLATE  # noqa: E402

BOTTLE = (
    "a round glass potion bottle with a cork stopper, filled with glowing {liquid} liquid, a few bubbles, "
    "a shiny highlight on the glass, {extra}"
)
ICONS = {
    "potion_speed": BOTTLE.format(liquid="bright sky blue", extra="a small white lightning bolt on the label"),
    "potion_hatch": BOTTLE.format(liquid="hot pink", extra="a small cracked egg symbol on the label"),
    "potion_luck": BOTTLE.format(liquid="bright orange", extra="a small paw print symbol on the label"),
    "potion_cash": BOTTLE.format(liquid="golden yellow", extra="a small green dollar bill symbol on the label"),
}

if __name__ == "__main__":
    out = sys.argv[1]
    names = sys.argv[2:] or list(ICONS)
    os.makedirs(out, exist_ok=True)
    for i, n in enumerate(names):
        flux.run(os.path.join(out, n + ".png"), TEMPLATE.format(desc=ICONS[n]), seed=int(os.environ.get("SEED", 900)) + i)
