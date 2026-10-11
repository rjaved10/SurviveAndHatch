"""Write tools/setpieces_v4_cfg.luau: _G.SH_SETCFG.<Stage> for the 10 stages that got v4 set pieces
(tools/setpieces/<Stage>.py), merged with each stage's old kit props (placed by tools/place_setpieces.luau).
python tools/setpieces_v4_cfg.py
Sizes come from the baked .json, textures from Models/Props_v4/ids.txt (the last upload of a name wins).
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(os.path.expanduser("~"), "Desktop", "SurviveAndHatch", "Models", "Props_v4")

# the old kit props already in each stage (ServerStorage.ModelInbox.pr_<Stage>_<Name>): texture, size at scale 1
KIT = {
    "Meadow": {"TreeTall": ("86824935665368", (12.792, 18.012, 10.133)), "TreeWide": ("126657478463804", (14.619, 13.509, 11.581)),
               "Rock": ("130239869658366", (5.2, 3.6, 4.2)), "Bush": ("85918264743930", (5.4, 2.56, 3.2)), "Flowers": ("100837813484708", (5.0, 1.8, 3.0))},
    "Desert": {"Bones": ("136792277408667", (7.14, 2.05, 3.516)), "DeadTree": ("77697776030223", (8.655, 13.974, 3.674)),
               "Cactus": ("136602468896960", (8.7, 12.0, 3.0)), "SmallCactus": ("92462818110953", (2.8, 3.2, 1.8)), "SandRock": ("115151179799572", (6.6, 4.2, 5.05))},
    "Frozen": {"IceRock": ("97346368858850", (5.7, 4.5, 4.7)), "Crystals": ("115960248721287", (5.109, 5.141, 3.0)),
               "Pine": ("130798262531991", (10.0, 14.4, 10.0)), "Snowman": ("97057465749133", (3.6, 8.25, 3.7)), "PineTall": ("82741741347683", (10.0, 18.48, 10.0))},
    "Volcano": {"LavaRock": ("133633586532035", (6.5, 3.5, 5.0)), "Embers": ("134915988494523", (4.0, 1.8, 3.0)),
                "BurntTree": ("85762802969752", (6.785, 12.134, 2.55)), "Basalt": ("135383699639995", (7.3, 8.25, 3.9))},
    "Storm": {"Rod": ("108846148301693", (3.0, 13.2, 3.0)), "Puddle": ("123562164874271", (6.0, 1.4, 4.0)),
              "StormTree": ("136851709811220", (8.31, 13.38, 2.4)), "StormRock": ("138856819506880", (6.8, 4.7, 5.2))},
    "Cosmic": {"Crystal": ("140209187603147", (8.637, 10.192, 5.0)), "AlienPlant": ("126283197491709", (5.8, 12.8, 4.0)),
               "Shroom": ("128075654719750", (4.6, 4.2, 4.0)), "Asteroid": ("84271102640596", (6.5, 4.9, 5.2))},
    "Jungle": {"Fern": ("73446862816132", (11.494, 2.97, 11.671)), "Shrooms": ("78618955544595", (5.4, 4.108, 4.2)),
               "JungleTree": ("74475713961717", (14.7, 20.975, 11.125)), "BigFlower": ("104384569769804", (6.528, 4.75, 4.838)),
               "Ruin": ("79678540703281", (8.4, 9.6, 6.0)), "Palm": ("119086732258741", (11.247, 13.6, 11.532))},
    "Abyss": {"ReefRock": ("88962233039568", (6.0, 5.5, 5.114)), "Coral": ("80778962752492", (5.3, 8.499, 4.711)),
              "Clam": ("140619471462617", (6.0, 5.826, 6.511)), "Kelp": ("108796190473229", (5.388, 16.1, 2.3)),
              "Anchor": ("82368147072707", (8.689, 9.448, 1.05)), "Wreck": ("87596431768563", (10.362, 13.242, 6.5))},
    "Candy": {"Gumdrops": ("80952688099853", (6.9, 3.0, 5.9)), "Cupcake": ("72128220954293", (7.6, 10.9, 7.6)),
              "IceCream": ("76167198525204", (4.0, 17.25, 4.0)), "Donut": ("103036614075165", (8.4, 8.25, 3.0)),
              "LollipopTree": ("115709726828892", (7.0, 15.5, 1.61)), "CandyCane": ("126233151948735", (5.6, 18.302, 1.6))},
    "Crystal": {"CrystalArch": ("114394454753833", (13.353, 11.552, 2.4)), "CrystalTree": ("87744894354917", (5.727, 11.121, 6.987)),
                "BigCluster": ("121291198849844", (7.0, 11.7, 6.0)), "SmallShards": ("101708075319110", (4.885, 3.58, 3.0)),
                "ShardPillar": ("83990948803539", (4.0, 15.312, 4.0)), "Geode": ("75367789480174", (7.0, 5.2, 7.228))},
}
# glow (PointLight colour) and smoke per v4 prop (from the prop builders' notes)
LIGHT = {
    "Storm": {"Lighthouse": (255, 232, 120), "TeslaTower": (110, 230, 255), "StruckTree": (255, 150, 50), "WeatherStation": (255, 70, 60), "WreckedBoat": (255, 206, 110)},
    "Cosmic": {"CrashedUFO": (90, 220, 255), "SatelliteDish": (90, 255, 205), "Rocket": (90, 220, 255), "Rover": (90, 220, 255), "Monolith": (90, 255, 205), "RingedPlanet": (90, 220, 255)},
    "Jungle": {"StepTemple": (255, 150, 50), "StoneHead": (110, 255, 190), "Treehouse": (255, 210, 70), "ExplorerCamp": (255, 150, 40)},
    "Abyss": {"TreasurePile": (255, 210, 90), "SunkenColumns": (90, 240, 255), "Submarine": (255, 236, 150), "GiantJellyfish": (255, 130, 220)},
    "Frozen": {"Igloo": (255, 205, 110), "LogCabin": (255, 205, 110), "SupplySled": (255, 205, 110)},
    "Volcano": {"LavaFall": (255, 130, 40), "ObsidianSpire": (255, 120, 40), "DragonSkull": (255, 170, 40), "VolcanicVent": (255, 120, 30), "FireTemple": (255, 150, 50), "BasaltColumns": (255, 140, 40)},
    "Desert": {"NomadTent": (255, 200, 90)},
    "Candy": {"GingerbreadHouse": (255, 226, 120), "CandyCastleTower": (255, 226, 120), "GiantCake": (255, 190, 70)},
    "Crystal": {"MineEntrance": (255, 214, 120), "MineCart": (255, 214, 120), "SplitGeode": (200, 150, 255), "CrystalThrone": (255, 170, 230), "MinerCamp": (255, 214, 120), "CrystalGolemStatue": (130, 230, 255)},
}
SMOKE = {"Storm": {"Lighthouse", "StruckTree"}, "Cosmic": {"CrashedUFO", "Rocket"}, "Jungle": {"ExplorerCamp"}, "Frozen": {"LogCabin"},
         "Volcano": {"VolcanicVent", "FireTemple"}, "Candy": {"GingerbreadHouse"}, "Crystal": {"MinerCamp"}}
SEED = {"Meadow": 3, "Desert": 11, "Frozen": 23, "Volcano": 31, "Storm": 41, "Cosmic": 53, "Jungle": 61, "Abyss": 71, "Candy": 83, "Crystal": 97}

tex = {}
for line in open(os.path.join(D, "ids.txt")):
    p = line.split()
    if len(p) == 3:
        tex[p[0]] = (p[1], p[2])


def v3(s):
    return "V3(%.3f, %.3f, %.3f)" % tuple(s)


out = ["--!nocheck", "-- GENERATED by tools/setpieces_v4_cfg.py: set-piece config for 10 stages (old kit + v4 props).",
       "-- Run in Studio, then _G.SH_SET = _G.SH_SETCFG.<Stage> and tools/place_setpieces.luau.",
       "local V3, RGB = Vector3.new, Color3.fromRGB", "_G.SH_SETCFG = _G.SH_SETCFG or {}"]
missing = []
for st in KIT:
    out.append(f"_G.SH_SETCFG.{st} = {{")
    out.append(f'\tStage = "{st}",')
    out.append(f"\tSeed = {SEED[st]},")
    out.append("\tProps = {")
    out.append("\t\t-- old kit")
    for name, (t, s) in KIT[st].items():
        out.append(f'\t\t{name} = {{ tex = "rbxassetid://{t}", size = {v3(s)} }},')
    out.append("\t\t-- v4 set pieces")
    sd = os.path.join(D, st)
    for f in sorted(os.listdir(sd)) if os.path.isdir(sd) else []:
        if f.startswith(f"pr_{st}_") and f.endswith(".json"):
            name = f[len(f"pr_{st}_"):-5]
            key = f"pr_{st}_{name}"
            if key not in tex:
                missing.append(key)
                continue
            info = json.load(open(os.path.join(sd, f)))
            extra = ""
            if name in LIGHT.get(st, {}):
                extra += ", light = RGB(%d, %d, %d)" % LIGHT[st][name]
            if name in SMOKE.get(st, set()):
                extra += ", smoke = true"
            out.append(f'\t\t{name} = {{ tex = "rbxassetid://{tex[key][1]}", size = {v3(info["size"])}{extra}, model = {tex[key][0]} }},')
    out.append("\t},")
    out.append("}")
out.append('return "ok"')
path = os.path.join(ROOT, "tools", "setpieces_v4_cfg.luau")
open(path, "w", encoding="utf-8").write("\n".join(out) + "\n")
print("wrote", path, "missing uploads:", missing)
