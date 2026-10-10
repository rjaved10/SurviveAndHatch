"""Shop v5 art with local FLUX: card backgrounds (no subject, light rays) + item icons on magenta (keyed later).
python tools/flux_shop.py <out_dir> [name ...]   (no names = all)
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import flux  # noqa: E402
from flux_icons import TEMPLATE  # noqa: E402

BG = (
    "Painted cartoon landscape scenery, {desc}, bright radial sunburst light rays from the centre, glossy painted "
    "cartoon style, vibrant saturated colours, soft glow in the middle, empty centre, no characters, no objects "
    "in the middle, absolutely no text, no letters, no words, no signs, no logos"
)
BGS = {
    "bg_passes": "a magical purple and pink sky with a soft rainbow arc and sparkles, beanstalk silhouettes at the bottom",
    "bg_gold": "a warm golden orange sky with shining coins piled on green hills at the bottom",
    "bg_speed": "a bright blue sky with white swirling wind streaks and speed lines, orange sunset clouds at the edges",
    "bg_money": "an emerald green treasury with stacks of gold coins at the bottom edges, green glow",
    "bg_codes": "a teal and cyan sky with floating paper tickets and confetti at the edges",
}
ICONS = {
    # passes
    "pass_vip": "a shiny golden royal crown studded with blue diamonds",
    "pass_autocollect": "a big red horseshoe magnet pulling in green dollar bills and gold coins",
    "pass_carry2": "two big spotted eggs, one blue and one orange, stacked together with a small sparkle",
    "pass_fasthatch": "a round rainbow-rimmed stopwatch with a big white fast-forward symbol of three right-pointing triangles over its lower half",
    "pass_eggluck": "a shiny golden egg with a green four-leaf clover on it and sparkles",
    "codes_ticket": "a golden raffle ticket with a star on it and a small gift box beside it",
    # money tiers
    "cash_1": "a single neat stack of green paper money bills with a yellow paper band",
    "cash_2": "three green dollar bills fanned out on top of a small stack of cash",
    "cash_3": "a tall double stack of green paper money bills, slightly tilted",
    "cash_4": "a grey cloth money sack tied with gold rope, overflowing with green dollar bills",
    "cash_5": "a wooden treasure chest with a gold lock overflowing with green dollar bills",
    "cash_6": "a huge open steel bank vault door with mountains of green cash and gold coins inside",
    # speed tiers
    "speed_1": "a single chunky cartoon running sneaker, bright blue with white sole and a yellow lightning bolt on the side, plain with no stripes and no logos",
    "speed_2": "exactly two chunky cartoon running sneaker, bright blue with white sole and a yellow lightning bolt on the side, plain with no stripes and no logoss side by side as a pair",
    "speed_3": "three chunky cartoon running sneaker, bright blue with white sole and a yellow lightning bolt on the side, plain with no stripes and no logoss piled together",
    "speed_4": "a big pile of many chunky cartoon running sneaker, bright blue with white sole and a yellow lightning bolt on the side, plain with no stripes and no logoss with a few flying out",
    "speed_5": "a round blue drawstring sack overflowing with chunky cartoon running sneaker, bright blue with white sole and a yellow lightning bolt on the side, plain with no stripes and no logoss",
    "speed_6": "a golden treasure chest overflowing with glowing chunky cartoon running sneaker, bright blue with white sole and a yellow lightning bolt on the side, plain with no stripes and no logoss",
}

if __name__ == "__main__":
    out = sys.argv[1]
    names = sys.argv[2:] or (list(BGS) + list(ICONS))
    os.makedirs(out, exist_ok=True)
    for i, n in enumerate(names):
        if n in BGS:
            flux.run(os.path.join(out, n + ".png"), BG.format(desc=BGS[n]), seed=int(os.environ.get("SEED", 500)) + i, w=1024, h=768)
        else:
            flux.run(os.path.join(out, n + ".png"), TEMPLATE.format(desc=ICONS[n]), seed=int(os.environ.get("SEED", 600)) + i)
