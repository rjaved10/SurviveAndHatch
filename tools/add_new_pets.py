"""8 PETS AN EGG (owner): add the brand-new pets of tools/flux_pets_v2.py to Config.Eggs, each in its ladder slot
(the egg's Pets list then runs Common -> top, the index order). Rarity / Chance / Boost are then set by
tools/rebalance_pets.py. Until a pet's own studded model is built it uses the closest Kind template, recoloured.
python tools/add_new_pets.py
"""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from flux_pets_v2 import PETS  # noqa: E402

CONFIG = "src/shared/Config.luau"
# new pet -> (fallback Kind, C1, C2)
LOOK = {
    "Ladybug": ("Slime", (220, 40, 40), (30, 30, 30)),
    "Hedgehog": ("Bunny", (150, 110, 80), (255, 245, 220)),
    "Sprout Deer": ("Unicorn", (200, 150, 100), (255, 180, 210)),
    "Scarab": ("Slime", (40, 170, 160), (230, 180, 60)),
    "Tumble Armadillo": ("Bear", (190, 140, 90), (230, 200, 150)),
    "Mirage Cobra": ("Cobra", (240, 190, 70), (60, 160, 170)),
    "Snow Seal": ("Penguin", (240, 245, 255), (170, 200, 230)),
    "Ice Yak": ("Bear", (120, 150, 190), (200, 235, 255)),
    "Mammoth": ("Bear", (130, 90, 60), (210, 240, 255)),
    "Ember Salamander": ("Fox", (230, 90, 40), (255, 200, 60)),
    "Lava Turtle": ("Slime", (70, 60, 60), (255, 120, 30)),
    "Magma Rhino": ("Bear", (60, 50, 50), (255, 110, 30)),
    "Puddle Duck": ("Bird", (255, 220, 60), (255, 150, 40)),
    "Tornado Ferret": ("Fox", (180, 190, 210), (120, 140, 170)),
    "Thunder Ram": ("Unicorn", (90, 100, 140), (255, 235, 90)),
    "Comet Corgi": ("Dog", (230, 150, 70), (140, 200, 255)),
    "Saturn Snail": ("Slime", (200, 160, 110), (170, 120, 255)),
    "Black Hole Jelly": ("Kraken", (30, 20, 50), (170, 100, 255)),
    "Leaf Chameleon": ("Fox", (90, 200, 80), (255, 200, 60)),
    "Temple Tiger": ("Cat", (230, 140, 50), (60, 180, 110)),
    "Carnivorous Plant": ("Kraken", (70, 160, 60), (220, 50, 80)),
    "Lantern Fish": ("Slime", (40, 50, 90), (120, 240, 255)),
    "Hammerhead": ("Wolf", (110, 130, 150), (230, 190, 70)),
    "Cupcake Cat": ("Cat", (255, 190, 220), (150, 90, 60)),
    "Donut Dragon": ("Dragon", (230, 170, 100), (255, 120, 200)),
    "Cake Golem": ("Titan", (255, 230, 200), (255, 110, 170)),
    "Geode Turtle": ("Slime", (120, 110, 130), (190, 120, 255)),
    "Prism Moth": ("Bird", (220, 220, 255), (140, 230, 255)),
    "Crystal Hydra": ("Dragon", (150, 200, 255), (220, 150, 255)),
    "Junk Robot Dog": ("Dog", (120, 120, 110), (150, 255, 60)),
    "Radioactive Beetle": ("Slime", (40, 60, 30), (150, 255, 60)),
    "Toxic Hydra": ("Cobra", (60, 90, 40), (150, 255, 60)),
    "Ghost Lantern": ("Ghost", (60, 40, 90), (190, 120, 255)),
    "Soul Raven": ("Bird", (25, 20, 35), (190, 80, 255)),
    "The Omega": ("Dragon", (15, 12, 18), (255, 200, 60)),
}


def entry(name, kind, c1, c2):
    return (f'\t\t\t{{\n\t\t\t\tName = "{name}",\n\t\t\t\tRarity = "Common",\n\t\t\t\tChance = 1,\n'
            f'\t\t\t\tBoost = 10,\n\t\t\t\tKind = "{kind}",\n'
            f'\t\t\t\tC1 = Color3.fromRGB({c1[0]}, {c1[1]}, {c1[2]}),\n'
            f'\t\t\t\tC2 = Color3.fromRGB({c2[0]}, {c2[1]}, {c2[2]}),\n\t\t\t}},\n')


def main():
    s = open(CONFIG, encoding="utf8").read()
    eggs_at = s.index("Config.Eggs")
    for egg, pets in PETS.items():
        m = re.search(r"\n\t" + egg + r" = \{\n\t\tTier = \d+,", s[eggs_at:])
        start = eggs_at + m.end()
        p0 = s.index("\t\tPets = {\n", start) + len("\t\tPets = {\n")
        p1 = s.index("\n\t\t},\n", p0)  # end of Pets
        body = s[p0:p1 + 1]
        # split into pet blocks
        blocks = re.findall(r"\t\t\t\{\n.*?\n\t\t\t\},\n", body, re.S)
        byname = {re.search(r'Name = "([^"]+)"', b).group(1): b for b in blocks}
        out = []
        for name, _, _ in pets:
            if name in byname:
                out.append(byname.pop(name))
            elif name in LOOK:
                out.append(entry(name, *LOOK[name]))
            else:
                raise SystemExit(f"{egg}: no look for new pet {name}")
        out.extend(byname.values())  # (anything not in the lineup stays, at the end)
        s = s[:p0] + "".join(out) + s[p1 + 1:]
    open(CONFIG, "w", encoding="utf8", newline="").write(s)
    print("ok")


if __name__ == "__main__":
    main()
