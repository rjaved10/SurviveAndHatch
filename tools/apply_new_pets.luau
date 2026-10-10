--!nocheck
-- NEW PETS (Edit mode): single-mesh faceted + studded pets (Models/Pets_v6, loaded as ServerStorage.ModelInbox.np_<Pet_Key>)
-- become ReplicatedStorage.V17Assets.Pets3D.Pet_<Key>, the same shape as the slimes: an invisible Root at the
-- origin + a textured Body 2.8 studs tall centred at y = 0.4 (PetModels.Build clones it; ClientFX animates it).
-- Glow / StudGlow layers come after with apply_pet_glow.luau. Safe to run again (replaces the pet).
-- _G.SH_NEWPETS = { Pet_Key = "rbxassetid://<colour texture>", ... }
local SS, RS = game:GetService("ServerStorage"), game:GetService("ReplicatedStorage")
local P3 = RS:FindFirstChild("Pets3D", true)
local out = {}
for petName, tex in pairs(_G.SH_NEWPETS) do
	local src = SS.ModelInbox:FindFirstChild("np_" .. petName)
	local mp = src and src:FindFirstChildWhichIsA("MeshPart", true)
	if not mp then
		table.insert(out, petName .. ": no mesh")
		continue
	end
	local m = Instance.new("Model")
	m.Name = petName
	local root = Instance.new("Part")
	root.Name = "Root"
	root.Size = Vector3.new(0.2, 0.2, 0.2)
	root.Transparency = 1
	root.Anchored, root.CanCollide, root.CanQuery, root.CanTouch = true, false, false, false
	root.CFrame = CFrame.new()
	root.Parent = m
	local body = mp:Clone()
	for _, ch in ipairs(body:GetChildren()) do
		ch:Destroy()
	end
	body.Name = "Body"
	body.TextureID = tex
	body.Color = Color3.new(1, 1, 1)
	body.Size = body.Size * (2.8 / body.Size.Y)
	body.CFrame = CFrame.new(0, 0.4, 0)
	body.Anchored, body.CanCollide, body.CanQuery, body.CanTouch = true, false, false, false
	body.Parent = m
	m.PrimaryPart = root
	local old = P3:FindFirstChild(petName)
	if old then
		old:Destroy()
	end
	m.Parent = P3
	table.insert(out, petName .. " " .. tostring(body.Size))
end
table.sort(out)
return table.concat(out, "\n")
