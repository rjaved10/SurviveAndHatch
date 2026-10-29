"""python sa_studio.py [Group ...] > <served dir>/sa_studio.luau   (run the .luau in Studio EDIT, then Ctrl+S)
Builds ReplicatedStorage.SHMeshes.<Group>.<Part> = MeshPart + SurfaceAppearance(colour, stud normal map) for every
model sa_bake.py baked (sa_upload.txt in its folder: the FBX + tex_/nrm_ image ids). Glow parts = Neon + TextureID.
The game clones these (src/shared/SHMeshes.luau); a script can't set SurfaceAppearance maps at runtime."""
import os
import sys

M = os.path.join(os.path.expanduser("~"), "Desktop", "SurviveAndHatch", "Models")
GROUPS = [("Boss_Volcano", "Bosses/MoltenGuardian", {}), ("Boss_Meadow", "Bosses/MeadowGolem", {}), ("Boss_Desert", "Bosses/SandScorpion", {}), ("Boss_Frozen", "Bosses/BlizzardYeti", {}), ("Boss_Storm", "Bosses/ThunderColossus", {}), ("Boss_Cosmic", "Bosses/VoidHorror", {}), ("Boss_Jungle", "Bosses/VenomSerpent", {}), ("Boss_Abyss", "Bosses/KrakenCaptain", {}), ("Boss_Candy", "Bosses/GingerbreadTitan", {}), ("Boss_Crystal", "Bosses/CrystalGolemClassic", {}), ("Boss_Wasteland", "Bosses/MutantBeast", {}), ("Boss_Shadow", "Bosses/ShadowKingClassic", {}),
          ("Dis_Meadow", "Disasters/QueenSwarm", {"GlowBody": "BodyGlow", "GlowSpin": "SpinGlow"}),
          ("Strike_Meadow", "Disasters/StrikeBee", {}),
          ("Dis_Desert", "Disasters/SandTornado", {"GlowBody": "BodyGlow", "GlowSpin": "SpinGlow"}),
          ("Strike_Desert", "Disasters/StrikeTornado", {}), ("Burst_Desert", "Disasters/SandGeyser", {}),
          ("Dis_Frozen", "Disasters/FrostSpirit", {"GlowBody": "BodyGlow", "GlowSpin": "SpinGlow"}),
          ("Strike_Frozen", "Disasters/StrikeIcicle", {}), ("Rim_Frozen", "Disasters/IceRim", {}),
          ("Dis_Volcano", "Disasters/LivingMeteor", {"GlowBody": "BodyGlow", "GlowSpin": "SpinGlow"}),
          ("Strike_Volcano", "Disasters/StrikeFireball", {}),
          ("Dis_Storm", "Disasters/Thunderhead", {"GlowBody": "BodyGlow", "GlowSpin": "SpinGlow"}),
          ("Strike_Storm", "Disasters/StormTwister", {}),
          ("Dis_Cosmic", "Disasters/Devourer", {"GlowBody": "BodyGlow", "GlowSpin": "SpinGlow"}),
          ("Rift_Cosmic", "Disasters/VoidRiftTear", {}), ("Hole_Cosmic", "Disasters/MiniHole", {}),
          ("Dis_Jungle", "Disasters/ToxicFlytrap", {"GlowBody": "BodyGlow", "GlowSpin": "SpinGlow"}),
          ("Shroom_Jungle", "Disasters/SporeShroom", {}),
          ("Dis_Abyss", "Disasters/LivingTsunami", {"GlowBody": "BodyGlow", "GlowSpin": "SpinGlow"}),
          ("Pool_Abyss", "Disasters/Maelstrom", {}),
          ("Dis_Candy", "Disasters/GumballGobbler", {"GlowBody": "BodyGlow", "GlowSpin": "SpinGlow"}),
          ("Dis_Crystal", "Disasters/LivingGeode", {"GlowBody": "BodyGlow", "GlowSpin": "SpinGlow"}),
          ("Cluster_Crystal", "Disasters/CrystalCluster", {}),
          ("Dis_Wasteland", "Disasters/SludgeMonster", {"GlowBody": "BodyGlow", "GlowSpin": "SpinGlow"}),
          ("Barrel_Wasteland", "Disasters/ToxicBarrel", {}),
          ("Dis_Shadow", "Disasters/ReaperClassic", {"GlowBody": "BodyGlow", "GlowSpin": "SpinGlow", "GlowScythe": "ScytheGlow"}),
          ("Claw_Shadow", "Disasters/ShadowClaw", {})]
for s in ["Desert", "Frozen", "Volcano", "Storm", "Cosmic", "Jungle", "Abyss", "Candy", "Crystal", "Wasteland", "Shadow"]:
    GROUPS.append(("Arch_" + s, "Props/Arch_" + s, {}))  # (the Portal Hall arches)
GROUPS.append(("Arch_Grand", "Props/Arch_Grand", {}))  # (the one Grand Portal in the hub)
GROUPS.append(("Arch_PortalLock", "Props/Arch_PortalLock", {}))  # (its chains + padlock while locked)
import glob as _glob  # noqa: E402
for _d in sorted(_glob.glob(os.path.join(os.path.expanduser("~"), "Desktop", "SurviveAndHatch", "Models", "Props", "LM_*")) + _glob.glob(os.path.join(os.path.expanduser("~"), "Desktop", "SurviveAndHatch", "Models", "Props", "EP_*"))):
    GROUPS.append((os.path.basename(_d), "Props/" + os.path.basename(_d), {}))  # (the stage landmarks)
for s in ["Meadow", "Desert", "Frozen", "Volcano", "Storm", "Cosmic", "Jungle", "Abyss", "Candy", "Crystal", "Wasteland", "Shadow"]:
    GROUPS.append(("CP_" + s, "Checkpoints/" + s, {}))
for s in ["Volcano", "Jungle", "Crystal", "Shadow"]:
    GROUPS.append(("Gate_" + s, "Props/Gate_" + s, {}))  # (the block-built boss gates - gates/make_gates.py)
    GROUPS.append(("Arena_" + s, "Props/Arena_" + s, {}))  # (the block-built boss arenas - arenas/make_arenas.py)
    GROUPS.append(("Shrine_" + s, "Props/Shrine_" + s, {}))  # (the boss shrines at the gates - shrines/make_shrines.py)
for i, t in enumerate(["Satchel", "Sack", "Explorer", "Jetpack", "Dragon"]):
    GROUPS.append(("Pack_%d" % (i + 1), "Gear/" + t, {}))

print('local HS = game:GetService("HttpService")')
print('local IS = game:GetService("InsertService")')
print('local RS = game:GetService("ReplicatedStorage")')
print('local root = RS:FindFirstChild("SHMeshTemplates") or Instance.new("Folder") -- (NOT inside the SHMeshes module: Rojo wipes those)')
print('root.Name = "SHMeshTemplates"')
print('root.Parent = RS')
print('local out = {}')
print('local function build(group, modelId, tex, nrm, rename)')
print('\tlocal was = HS.HttpEnabled')
print('\tHS.HttpEnabled = false')
print('\tlocal ok, m = pcall(function() return IS:LoadAsset(modelId) end)')
print('\tHS.HttpEnabled = was')
print('\tif not ok then table.insert(out, group .. " FAIL " .. tostring(m)) return end')
print('\tlocal old = root:FindFirstChild(group) if old then old:Destroy() end')
print('\tlocal f = Instance.new("Folder") f.Name = group')
print('\tlocal n = 0')
print('\tfor _, d in ipairs(m:GetDescendants()) do')
print('\t\tif d:IsA("MeshPart") then')
print('\t\t\tlocal p = d:Clone()')
print('\t\t\tfor _, c in ipairs(p:GetChildren()) do c:Destroy() end')
print('\t\t\tp.Anchored, p.CanCollide, p.CanQuery, p.CanTouch = true, false, false, false')
print('\t\t\tp.Color = Color3.new(1, 1, 1)')
print('\t\t\tp.RenderFidelity = Enum.RenderFidelity.Precise -- (Automatic dropped small bits - eyes - at a distance)')
print('\t\t\tlocal key = d.Name')
print('\t\t\tif key:sub(1, 4) == "Glow" then')
print('\t\t\t\tp.Material = Enum.Material.Neon')
print('\t\t\t\tp.TextureID = tex[key] or ""')
print('\t\t\t\tp.CastShadow = false')
print('\t\t\telse')
print('\t\t\t\tp.Material = Enum.Material.SmoothPlastic')
print('\t\t\t\tlocal sa = Instance.new("SurfaceAppearance")')
print('\t\t\t\tsa.ColorMap = tex[key] or ""')
print('\t\t\t\tsa.NormalMap = nrm[key] or ""')
print('\t\t\t\tsa.Parent = p')
print('\t\t\tend')
print('\t\t\tp.Name = rename[key] or key')
print('\t\t\tp.CFrame = CFrame.new()')
print('\t\t\tp.Parent = f')
print('\t\t\tn += 1')
print('\t\tend')
print('\tend')
print('\tm:Destroy()')
print('\tf.Parent = root')
print('\ttable.insert(out, group .. " " .. n)')
print('end')
ONLY = sys.argv[1:]  # (python sa_studio.py Boss_Meadow ... : just those groups)
for group, rel, rename in GROUPS:
    if ONLY and group not in ONLY:
        continue
    d = os.path.join(M, rel)
    model, tex, nrm = None, {}, {}
    for line in open(os.path.join(d, "sa_upload.txt"), encoding="utf-8"):
        f = line.strip().split("\t")
        if len(f) != 3:
            continue
        if f[0] == "pet.fbx":
            model = f[2]
        elif f[0].startswith("tex_"):
            tex[f[0][4:-4]] = "rbxassetid://" + f[2]
        elif f[0].startswith("nrm_"):
            nrm[f[0][4:-4]] = "rbxassetid://" + f[2]
    lt = lambda t: "{" + ", ".join('["%s"] = "%s"' % kv for kv in t.items()) + "}"
    print('build("%s", %s, %s, %s, %s)' % (group, model, lt(tex), lt(nrm), lt(rename)))
    print('task.wait()')
print('return table.concat(out, "\\n")')
