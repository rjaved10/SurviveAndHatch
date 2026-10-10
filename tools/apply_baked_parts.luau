--!nocheck
-- BAKED SHOPS (Edit mode): swaps the visible parts of each Hub.ShopModels build for its Blender-baked mesh
-- (tools/blender_parts_bake.py -> ServerStorage.ModelInbox.bk_<Name>). The same parts the baker used
-- (solid, not Neon/Glass/ForceField, no SurfaceGui, plain block/cylinder/ball) turn invisible and keep
-- their collision; their stud textures are hidden too. Neon, glass, screens, lights + particles stay live.
-- A full copy of each original goes to ServerStorage.Backup_ShopModels first. Safe to run again.
local SS = game:GetService("ServerStorage")
local CFG = {
	FuseMachine = {
		c = Vector3.new(0, 9.18, 0),
		s = Vector3.new(21.06, 18.36, 15.66),
		tex = { "rbxassetid://121729127560876", "rbxassetid://112676340710092" },
	},
	SellStall = {
		c = Vector3.new(0, 5.6566, -5.0301),
		s = Vector3.new(15, 11.3133, 19.9397),
		tex = { "rbxassetid://136641822658336", "rbxassetid://93553934589322" },
	},
	TrailsShop = {
		c = Vector3.new(0, 5.6566, -5.0301),
		s = Vector3.new(15, 11.3133, 19.9397),
		tex = { "rbxassetid://130048142709477", "rbxassetid://123697652534667" },
	},
	PotionShop = {
		c = Vector3.new(0, 7.55, -4.2),
		s = Vector3.new(16.2, 15.1, 21.6),
		tex = { "rbxassetid://119782582176079", "rbxassetid://138610016726429" },
	},
	FreeChest = {
		c = Vector3.new(0, 1.1, 0),
		s = Vector3.new(15, 7, 15),
		tex = { "rbxassetid://124051164067868", "rbxassetid://87907469927649" },
	},
}
local SKIP = { Neon = true, Glass = true, ForceField = true }
local function baked(p)
	if not p:IsA("Part") or p:FindFirstChildOfClass("SpecialMesh") or p:FindFirstChildOfClass("SurfaceGui") then
		return false
	end
	local sh = p.Shape.Name
	return p.Transparency < 0.5 and not SKIP[p.Material.Name] and (sh == "Block" or sh == "Cylinder" or sh == "Ball")
end
local bk = SS:FindFirstChild("Backup_ShopModels") or Instance.new("Folder")
bk.Name = "Backup_ShopModels"
bk.Parent = SS
local out = {}
for name, c in pairs(CFG) do
	local m = workspace.Hub.ShopModels:FindFirstChild(name)
	local src = SS.ModelInbox:FindFirstChild("bk_" .. name)
	src = src and src:FindFirstChildWhichIsA("MeshPart", true)
	if not (m and src) then
		table.insert(out, name .. ": missing model or mesh")
		continue
	end
	if not bk:FindFirstChild(name) then
		m:Clone().Parent = bk
	end
	local old = m:FindFirstChild("Baked")
	if old then
		old:Destroy()
	end
	local n = 0
	for _, p in ipairs(m:GetDescendants()) do
		if p:IsA("BasePart") and baked(p) then
			p:SetAttribute("BakedFrom", p.Transparency)
			p.Transparency = 1
			for _, t in ipairs(p:GetChildren()) do
				if t:IsA("Texture") or t:IsA("Decal") then
					t.Transparency = 1
				end
			end
			n += 1
		end
	end
	local mp = src:Clone()
	for _, ch in ipairs(mp:GetChildren()) do
		ch:Destroy()
	end
	mp.Name = "Baked"
	mp.Size = c.s
	mp.CFrame = m:GetPivot() * CFrame.new(c.c) * CFrame.Angles(0, math.pi, 0) -- the FBX arrives turned 180
	mp.Anchored, mp.CanCollide, mp.CanQuery, mp.CanTouch = true, false, false, false
	local sa = Instance.new("SurfaceAppearance")
	sa.ColorMap, sa.NormalMap = c.tex[1], c.tex[2]
	sa.Parent = mp
	mp.Parent = m
	table.insert(out, string.format("%s: %d parts baked into the mesh", name, n))
end
table.sort(out)
return table.concat(out, "\n")
