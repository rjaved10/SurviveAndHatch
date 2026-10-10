--!nocheck
-- PETS v5 (Edit mode): swaps every pet's MeshParts (ReplicatedStorage...Pets3D.Pet_X) for the faceted,
-- studded versions (tools/blender_pet_facet.py), loaded into ServerStorage.ModelInbox.p5_Pet_X.
-- Each part keeps its name, CFrame, Size, TextureID, attributes and children (the leg animations,
-- texture and mutation skins all still fit: the new meshes keep the old UVs). Backup first.
-- Also writes the mutation skins: ReplicatedStorage.PetSkins attributes Pet_X_<MutKey> = image id.
-- _G.SH_PETS = { meshes = { Pet_X = id }, skins = { ["Pet_X_GoldenVoid"] = id, ... } }
local RS, SS = game:GetService("ReplicatedStorage"), game:GetService("ServerStorage")
local IS = game:GetService("InsertService")
local P3 = RS:FindFirstChild("Pets3D", true)
local CFG = _G.SH_PETS
if not SS:FindFirstChild("Backup_Pets3D_v4") then
	local b = P3:Clone()
	b.Name = "Backup_Pets3D_v4"
	b.Parent = SS
end
local inbox = SS:FindFirstChild("ModelInbox") or Instance.new("Folder")
inbox.Name = "ModelInbox"
inbox.Parent = SS
local done, bad = 0, {}
for petName, id in pairs(CFG.meshes) do
	local pet = P3:FindFirstChild(petName)
	if not pet then
		table.insert(bad, petName .. ": not in Pets3D")
		continue
	end
	local ok, src = pcall(function()
		return IS:LoadAsset(id)
	end)
	if not ok then
		table.insert(bad, petName .. ": load failed")
		continue
	end
	src.Name = "p5_" .. petName
	src.Parent = inbox
	local swapped = 0
	for _, old in ipairs(pet:GetChildren()) do
		if old:IsA("MeshPart") then
			local new = src:FindFirstChild(old.Name, true)
			if not new and old.Name == "Body" then -- single-mesh pets (slimes) export under the pet name
				new = src:FindFirstChild(petName, true)
			end
			if new and new:IsA("MeshPart") then
				local mp = new:Clone()
				for _, ch in ipairs(mp:GetChildren()) do
					ch:Destroy()
				end
				mp.Name = old.Name
				mp.Size = old.Size
				mp.CFrame = old.CFrame
				mp.TextureID = old.TextureID
				mp.Color = old.Color
				mp.Material = old.Material
				mp.Anchored, mp.CanCollide, mp.CanQuery, mp.CanTouch =
					old.Anchored, old.CanCollide, old.CanQuery, old.CanTouch
				mp.CastShadow, mp.Massless = old.CastShadow, old.Massless
				for k, v in pairs(old:GetAttributes()) do
					mp:SetAttribute(k, v)
				end
				for _, ch in ipairs(old:GetChildren()) do
					ch.Parent = mp
				end
				if pet.PrimaryPart == old then
					pet.PrimaryPart = mp
				end
				mp.Parent = pet
				old:Destroy()
				swapped += 1
			end
		end
	end
	if swapped == 0 then
		table.insert(bad, petName .. ": no matching parts")
	end
	done += 1
end
local skins = RS:FindFirstChild("PetSkins") or Instance.new("Folder")
skins.Name = "PetSkins"
skins.Parent = RS
local n = 0
for key, id in pairs(CFG.skins) do
	skins:SetAttribute(key, "rbxassetid://" .. tostring(id))
	n += 1
end
return done .. " pets swapped, " .. n .. " skins set\n" .. table.concat(bad, "\n")
