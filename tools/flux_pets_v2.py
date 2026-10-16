"""PET REDESIGN v2 concepts (owner: "1000 times cooler", "creative crazy designs", "the 8 pets", one final crazy
rarity = OMEGA). Every stage egg has 8 pets on the rarity ladder; each pet its OWN body idea (never a recolour).
Style = the owner's reference shots: angular low-poly sculpt, square studs, simple faces, gold gems / neon.
How wild a pet is grows with its rarity (cute starters -> god-like Eternals -> the one OMEGA).
The approved image is the blueprint for the studded-block build - never image-to-3D.
python tools/flux_pets_v2.py <out_dir> [egg|name ...]     (SEED shifts the seeds)
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import flux  # noqa: E402

STYLE = (
    "an angular low-poly blocky 3D game model with flat-shaded chunky facets, every surface tiled with small "
    "raised square studs like a studded plastic baseplate, matte plastic, "
)
FRAME = ("full body, centred, three-quarter front view, whole creature in frame, plain light grey background, "
         "no text, generic original design, NO brand logos")
TIER = {
    "cute": "adorable little pet for a Roblox pet simulator game, {d}, " + STYLE
            + "simple chunky shapes, a simple happy face with round glossy eyes, bright cheerful colours, " + FRAME,
    "cool": "cool pet for a Roblox pet simulator game, {d}, " + STYLE
            + "{pal}, one standout feature, confident face, bright saturated colours, "
              "bold silhouette, " + FRAME,
    "epic": "epic legendary pet creature for a Roblox pet simulator game, {d}, " + STYLE
            + "{pal}, glowing neon accents in those colours, dynamic powerful pose, fierce glowing eyes, "
              "dramatic rim light, bold iconic silhouette, " + FRAME,
    "mega": "colossal god-like boss creature for a top Roblox pet simulator game, {d}, " + STYLE
            + "{pal}, glowing neon energy zig-zags running along its body in those colours, a huge aura of light, "
              "floating glowing particles, intricate faceted details, towering majestic pose, glowing eyes, "
              "extremely epic and awe-inspiring, " + FRAME,
    "omega": "the single rarest most powerful creature in a Roblox pet simulator game, {d}, " + STYLE
             + "black and gold, cracks of blinding golden light across its body, a glitching distorted aura, "
               "floating gold rings and shattered fragments orbiting it, reality bending around it, ultimate "
               "final boss, overwhelming, " + FRAME,
}
TIER_OF = {"Common": "cute", "Uncommon": "cute", "Rare": "cool", "Epic": "cool", "Legendary": "epic",
           "Mythic": "epic", "Cosmic": "mega", "Secret": "mega", "Eternal": "mega", "Omega": "omega"}

# each stage's own colours for its cool / epic / mega pets (so they don't all come out black + gold)
PALETTE = {
    "Meadow": "fresh grass green, sunny yellow and petal pink colours",
    "Desert": "sand gold, terracotta and turquoise colours",
    "Frozen": "ice blue, frost white and silver colours",
    "Volcano": "obsidian black, lava orange and magma red colours",
    "Storm": "storm grey-blue, cloud white and electric yellow colours",
    "Cosmic": "deep space purple, nebula pink and starlight cyan colours",
    "Jungle": "jungle green, jade and tropical orange colours",
    "Abyss": "deep ocean blue, bioluminescent aqua and coral pink colours",
    "Candy": "candy pink, mint green and frosting white colours",
    "Crystal": "crystal lavender, prism cyan and rainbow sparkle colours",
    "Wasteland": "rusty brown, hazard yellow and toxic green colours",
    "Shadow": "void black, ghostly violet and soul-fire purple colours",
}

# egg -> [(name, rarity, idea)] in ladder order (NEW = a brand-new pet for the empty slot)
PETS = {
    "Meadow": [
        ("Puppy", "Common", "a chubby golden puppy with one floppy ear, a tiny red bandana and its tongue out"),
        ("Ladybug", "Common", "NEW: a round ladybug with a shiny red shell and big black spots, little antennae"),
        ("Kitty", "Uncommon", "a sleepy grey tabby kitten curled in a flower pot, one eye open"),
        ("Hedgehog", "Uncommon", "NEW: a hedgehog whose spikes are little daisies, holding a strawberry"),
        ("Bunny", "Rare", "a bunny wearing a hollowed-out carrot as a helmet, carrot leaves sticking out the top"),
        ("Sprout Deer", "Epic", "NEW: a fawn whose antlers are blooming tree branches with pink blossoms"),
        ("Sunny Fox", "Legendary", "a fox with a blazing sun-disc halo, three tails like golden sunbeams"),
        ("Rainbow Slime", "Mythic", "a rainbow slime king, a wobbling jelly cube with a floating crown, "
                                    "rainbow drips, a sparkling star core inside it"),
    ],
    "Desert": [
        ("Sand Bunny", "Common", "a bunny made of packed sand with pebble eyes and long ears, sand trickling off"),
        ("Cactus Slime", "Uncommon", "a slime shaped like a round cactus with a pink flower on top, tiny spines"),
        ("Scarab", "Uncommon", "NEW: a chunky scarab beetle with a shiny turquoise and gold shell, rolling a sun ball"),
        ("Tumble Armadillo", "Rare", "NEW: an armadillo curled half into a ball, its shell banded like a desert canyon"),
        ("Desert Fox", "Epic", "a fennec fox with giant ears, wearing a nomad scarf and goggles, sand swirling"),
        ("Mirage Cobra", "Legendary", "NEW: a cobra whose hood is a shimmering heat-haze mirage of gold, hieroglyph markings"),
        ("Sun Hawk", "Legendary", "a hawk with wings made of layered golden sun-plates, a ruby on its brow"),
        ("Golden Sphinx", "Mythic", "a golden sphinx lion with feathered wings, a pharaoh headdress, glowing turquoise eyes"),
    ],
    "Frozen": [
        ("Penguin", "Common", "a round penguin chick in a knitted scarf and earmuffs, sliding on its belly"),
        ("Snow Seal", "Uncommon", "NEW: a fluffy white seal pup with a snowball balanced on its nose"),
        ("Frost Owl", "Rare", "an owl whose feathers are frost crystals, a snowflake pattern on its chest"),
        ("Ice Yak", "Epic", "NEW: a shaggy yak with icicle horns and a frozen beard, carrying a little ice lantern"),
        ("Ice Wolf", "Legendary", "a wolf made of cracked glacier ice with an aurora-glowing mane"),
        ("Mammoth", "Legendary", "NEW: a woolly mammoth with huge spiral ice tusks and snow on its back"),
        ("Polar Bear", "Mythic", "a polar bear warrior in ice-crystal armour, an icy blue gem in its chest"),
        ("Frost Phoenix", "Cosmic", "a colossal phoenix of living ice, giant crystal wings, a blizzard swirling round it"),
    ],
    "Volcano": [
        ("Magma Slime", "Uncommon", "a bubbling magma slime with a cooled rock crust cracking on top"),
        ("Ember Salamander", "Rare", "NEW: a salamander with glowing ember spots and a flame-tipped tail"),
        ("Fire Fox", "Epic", "a fox whose tail is a crackling bonfire and whose paws leave burning prints"),
        ("Lava Turtle", "Epic", "NEW: a turtle carrying a tiny erupting volcano as its shell"),
        ("Lava Bear", "Legendary", "a bear of black obsidian rock with rivers of lava glowing between the plates"),
        ("Phoenix", "Mythic", "a blazing phoenix with flame feathers and a crown of fire"),
        ("Magma Rhino", "Mythic", "NEW: a rhino whose horn is a molten lava drill, cracked volcanic armour"),
        ("Inferno Dragon", "Secret", "a gigantic dragon made of erupting volcano rock, lava waterfalls pouring off its wings"),
    ],
    "Storm": [
        ("Storm Pup", "Uncommon", "a puppy with a little raincloud floating over its head, a lightning-bolt tail"),
        ("Puddle Duck", "Rare", "NEW: a duck in a yellow raincoat and boots, splashing a puddle"),
        ("Rain Owl", "Epic", "an owl with an umbrella-shaped wing and raindrop feathers"),
        ("Tornado Ferret", "Legendary", "NEW: a ferret with ONE head, its lower body spinning into a little tornado"),
        ("Storm Wolf", "Mythic", "a wolf of dark thunderclouds with crackling lightning running through its fur"),
        ("Thunder Ram", "Mythic", "NEW: a ram with tesla-coil horns sparking electricity between them"),
        ("Thunderbird", "Cosmic", "a colossal thunderbird whose wings are storm fronts, lightning bolts as feathers"),
        ("Storm Pegasus", "Secret", "a gigantic pegasus of storm clouds rearing up, lightning wings, a hurricane mane"),
    ],
    "Cosmic": [
        ("Star Bunny", "Rare", "a bunny in a little space helmet with star-shaped ears"),
        ("Comet Corgi", "Epic", "NEW: a corgi in a jetpack with a comet-trail tail"),
        ("Moon Cat", "Legendary", "a cat sitting on a crescent moon, craters on its fur, a glowing moon gem"),
        ("Saturn Snail", "Legendary", "NEW: a snail whose shell is a ringed planet"),
        ("Galaxy Unicorn", "Mythic", "a unicorn whose body is a starry galaxy, a horn of crystal light"),
        ("Black Hole Jelly", "Cosmic", "NEW: a giant jellyfish with a black hole for a body, tentacles of starlight"),
        ("Nebula Phoenix", "Cosmic", "a colossal phoenix whose wings are colourful swirling nebulas"),
        ("Void Dragon", "Secret", "a gigantic dragon made of the void of space, planets orbiting its body, starry wings"),
    ],
    "Jungle": [
        ("Poison Frog", "Rare", "a bright blue poison dart frog with yellow warning spots, sitting on a leaf"),
        ("Leaf Chameleon", "Epic", "NEW: a chameleon with a curled tail and leaf-shaped crest, changing colour"),
        ("Vine Monkey", "Legendary", "a monkey swinging from glowing jungle vines, a banana-leaf headband"),
        ("Toucan", "Mythic", "a toucan with a giant rainbow-gem beak and tropical feather crest"),
        ("Temple Tiger", "Mythic", "NEW: a tiger in carved jade temple armour with golden stripes"),
        ("Carnivorous Plant", "Cosmic", "NEW: a giant venus-flytrap beast with snapping jaws and vine tentacles"),
        ("Shadow Jaguar", "Secret", "a gigantic black jaguar with glowing green rune spots and a shadow mist"),
        ("Jade Kong", "Eternal", "a titanic gorilla king of living jade and ancient temple stone, glowing green runes, a crown of leaves"),
    ],
    "Abyss": [
        ("Snap Crab", "Epic", "a crab with one huge glowing claw and a sea-shell hat"),
        ("Lantern Fish", "Legendary", "NEW: an angler fish with a glowing lantern lure and sharp teeth"),
        ("Ice Seal", "Legendary", "a seal riding on a little iceberg, a pearl necklace"),
        ("Axolotl", "Mythic", "an axolotl with glowing coral frills and bioluminescent spots"),
        ("Hammerhead", "Cosmic", "NEW: a giant hammerhead shark with treasure-gold armour plates"),
        ("Reef Shark", "Cosmic", "a colossal shark whose back is a living coral reef with tiny fish"),
        ("Deep Octopus", "Secret", "a gigantic deep sea octopus with bioluminescent rings, eight glowing tentacles"),
        ("Leviathan", "Eternal", "a titanic sea serpent leviathan with crashing wave fins, a whirlpool around it, ancient runes"),
    ],
    "Candy": [
        ("Gummy Bear", "Epic", "a translucent gummy bear in rainbow layers"),
        ("Cupcake Cat", "Legendary", "NEW: a cat that is a cupcake, frosting ears and a cherry on top"),
        ("Jelly Slime", "Mythic", "a jelly slime with candy inside it, a lollipop antenna"),
        ("Donut Dragon", "Mythic", "NEW: a little dragon whose body is a sprinkle donut and wings are wafers"),
        ("Candy Fox", "Cosmic", "a colossal fox of swirling candy floss with candy-cane tails"),
        ("Sprinkle Unicorn", "Secret", "a gigantic unicorn of whipped cream and sprinkles, an ice-cream cone horn"),
        ("Cake Golem", "Secret", "NEW: a gigantic layered cake golem with candle crown and dripping icing"),
        ("Gummy Octopus", "Eternal", "a titanic gummy octopus kraken, translucent rainbow jelly, candy-corn teeth, a candy crown"),
    ],
    "Crystal": [
        ("Crystal Penguin", "Legendary", "a penguin carved from amethyst with gem eyes"),
        ("Geode Turtle", "Mythic", "NEW: a turtle whose shell is a cracked-open geode full of crystals"),
        ("Gem Owl", "Mythic", "an owl with faceted gem feathers and diamond eyes"),
        ("Prism Moth", "Cosmic", "NEW: a giant moth with prism wings that split light into rainbows"),
        ("Diamond Wolf", "Cosmic", "a colossal wolf that is a living geode, crystals bursting out of its back"),
        ("Crystal Hydra", "Secret", "NEW: a gigantic three-headed hydra of glowing crystal"),
        ("Prism Phoenix", "Eternal", "a titanic phoenix made of floating crystal shards held together by light"),
        ("Prism Titan", "Eternal", "a titanic crystal golem with a rainbow prism core and shard crown"),
    ],
    "Wasteland": [
        ("Rad Rat", "Legendary", "a mutant rat with a gas mask and glowing green tail"),
        ("Junk Robot Dog", "Mythic", "NEW: a robot dog built from scrap metal and car parts, one glowing eye"),
        ("Mutant Toad", "Cosmic", "a colossal toxic toad with glowing green warts and bubbling slime"),
        ("Radioactive Beetle", "Cosmic", "NEW: a giant beetle with a radioactive green glowing shell"),
        ("Scrap Hound", "Secret", "a gigantic mechanical hound made of junkyard metal, glowing green core"),
        ("Toxic Hydra", "Secret", "NEW: a gigantic three-headed toxic sludge hydra dripping green ooze"),
        ("Glow Scorpion", "Eternal", "a titanic scorpion of glowing radioactive crystal, a nuclear stinger"),
        ("Sludge Serpent", "Eternal", "a titanic toxic cobra with a glowing hazard-sign hood, dripping fangs"),
    ],
    "Shadow": [
        ("Shade Bat", "Mythic", "a bat made of living shadow with glowing violet eyes"),
        ("Ghost Lantern", "Cosmic", "NEW: a ghost spirit holding a lantern of purple soul fire"),
        ("Phantom Fox", "Cosmic", "a colossal phantom fox of smoke with nine ghostly tails"),
        ("Soul Raven", "Secret", "NEW: a gigantic raven with soul-fire wings and skull mask"),
        ("Nightmare Wolf", "Secret", "a gigantic nightmare wolf with a mouth of void and shadow horns"),
        ("Shadow Reaper", "Eternal", "a titanic hooded shadow reaper with a huge scythe of purple light"),
        ("Eclipse Reaper", "Eternal", "a titanic reaper with a golden eclipse ring behind its head, burning eyes"),
        ("The Omega", "Omega", "NEW: a world-ending cosmic god-beast, a dragon-like titan with six wings of shattered "
                               "gold, a black void body, an eye of pure light in its chest"),
    ],
}

if __name__ == "__main__":
    out = sys.argv[1]
    want = set(sys.argv[2:])
    os.makedirs(out, exist_ok=True)
    base = int(os.environ.get("SEED", 7000))
    i = 0
    for egg, pets in PETS.items():
        for name, rar, idea in pets:
            i += 1
            if want and egg not in want and name not in want:
                continue
            idea = idea.replace("NEW: ", "")
            f = os.path.join(out, f"{egg}_{name.replace(' ', '_')}.png")
            if os.path.exists(f):
                continue
            flux.run(f, TIER[TIER_OF[rar]].format(d=idea, pal=PALETTE[egg]), seed=base + i)
            print("done", egg, name, rar, flush=True)
