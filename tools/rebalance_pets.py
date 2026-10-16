"""PET REBALANCE (owner: "pets need earning more, move the numbers up" - match Steal an Egg).
Each stage egg's pets take their slot on the RARITY LADDER (8 slots an egg, sliding up stage by stage; the 5 pets
we have now fill 5 of them, the 3 new pets per egg come later), and earn
    income = RARITY_BASE[rarity] * GROWTH ^ (tier - 1)            ($/s, before size / mutation / pen level)
- the reference's ranges: rarity matters far more than the stage (Forest: $1, $2, $8, $35, $45, $180, $1,800).
Hatch chances come from rarity weights. Run once; it rewrites Rarity / Chance / Boost in src/shared/Config.luau.
python tools/rebalance_pets.py [--dry]
"""
import re
import sys

CONFIG = "src/shared/Config.luau"

# the 8 slots of each stage egg (owner-approved ladder)
LADDER = {
    "Meadow": "C C U U R E L M",
    "Desert": "C U U R E L L M",
    "Frozen": "C U R E L L M Co",
    "Volcano": "U R E E L M M S",
    "Storm": "U R E L M M Co S",
    "Cosmic": "R E L L M Co Co S",
    "Jungle": "R E L M M Co S Et",
    "Abyss": "E L L M Co Co S Et",
    "Candy": "E L M M Co S S Et",
    "Crystal": "L M M Co Co S Et Et",
    "Wasteland": "L M Co Co S S Et Et",
    "Shadow": "M Co Co S S Et Et Om",  # (the one OMEGA: the final crazy rarity)
}
NAMES = {"C": "Common", "U": "Uncommon", "R": "Rare", "E": "Epic", "L": "Legendary", "M": "Mythic",
         "Co": "Cosmic", "S": "Secret", "Et": "Eternal", "Om": "Omega"}
# which ladder slots today's pets take (the 3 left over are for the new pets)
PICK5 = [0, 2, 4, 6, 7]
PICK6 = [0, 2, 3, 5, 6, 7]

RARITY_BASE = {"Common": 1.5, "Uncommon": 6, "Rare": 30, "Epic": 150, "Legendary": 1200, "Mythic": 8000,
               "Cosmic": 60000, "Secret": 600000, "Eternal": 5000000,
               "Omega": 40000000}
GROWTH = 1.3
WEIGHT = {"Common": 50, "Uncommon": 30, "Rare": 15, "Epic": 8, "Legendary": 3, "Mythic": 1, "Cosmic": 0.25,
          "Secret": 0.05, "Eternal": 0.008, "Omega": 0.0015}


def income(rarity, tier):
    return RARITY_BASE[rarity] * GROWTH ** (tier - 1)


def nice(x):
    """round to 2 significant figures"""
    if x <= 0:
        return 0
    from math import floor, log10
    e = floor(log10(x)) - 1
    return round(x / 10 ** e) * 10 ** e


def main():
    dry = "--dry" in sys.argv
    s = open(CONFIG, encoding="utf8").read()
    eggs_at = s.index("Config.Eggs")
    out = []
    pos = 0
    # (back to front: editing an egg shifts every position after it)
    for m in reversed(list(re.finditer(r"\n\t(\w+) = \{\n\t\tTier = (\d+),", s[eggs_at:]))):
        key, tier = m.group(1), int(m.group(2))
        start = eggs_at + m.end()
        end = s.index("\n\t},", start)
        body = s[start:end]
        pets = list(re.finditer(r'\{\n\t\t\t\tName = "([^"]+)",\n\t\t\t\tRarity = "(\w+)",\n\t\t\t\tChance = ([\d.e+]+),\n'
                                r'\t\t\t\tBoost = ([\d.e+]+),', body))
        if not pets:
            continue
        if key in LADDER:
            slots = LADDER[key].split()
            if len(pets) >= 8:  # the full 8-pet lineup, in ladder order (tools/add_new_pets.py)
                rar = [NAMES[x] for x in slots] + [p.group(2) for p in pets[8:]]
            else:
                pick = PICK6 if len(pets) == 6 else PICK5
                rar = [NAMES[slots[i]] for i in pick[: len(pets)]]
        else:  # special eggs keep their rarities; only their income follows the curve
            rar = [p.group(2) for p in pets]
        tot = sum(WEIGHT[r] for r in rar)
        new_body = body
        for p, r in zip(pets, rar):
            ch = WEIGHT[r] / tot * 100
            ch = round(ch, 3) if ch < 1 else round(ch, 2)
            boost = nice(income(r, tier) * 10)
            line = (f'{{\n\t\t\t\tName = "{p.group(1)}",\n\t\t\t\tRarity = "{r}",\n\t\t\t\tChance = {ch:g},\n'
                    f'\t\t\t\tBoost = {boost:.0f},')
            new_body = new_body.replace(p.group(0), line, 1)
            out.append(f"{key:12} {p.group(1):20} {p.group(2):10} -> {r:10} {ch:7.3f}%  ${boost / 10:,.0f}/s")
        s = s[:start] + new_body + s[end:]
    print("\n".join(reversed(out)))
    if not dry:
        open(CONFIG, "w", encoding="utf8", newline="").write(s)
        print("written")


if __name__ == "__main__":
    main()
