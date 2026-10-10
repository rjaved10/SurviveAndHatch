--!nocheck
-- PET GLOW (Edit mode): adds the glowing details from tools/blender_pet_glow.py to every pet in Pets3D.
--   Glow     = the stage's disaster design (lightning / lava / frost / sand / cosmic), Neon, always lit
--   StudGlow = studs that light up only on mutated pets (ClientFX colours them), Neon, hidden here
-- Both meshes share the Body's bounds, so they take the Body's Size + CFrame exactly.
-- _G.SH_GLOW = { meshes = { Pet_X = assetId }, themes = { Pet_X = "Lightning" }, colors = { Pet_X = Color3 } }
-- Backs up Pets3D to ServerStorage.Backup_Pets3D_v5 first. Safe to run again (replaces old glow parts).
local RS, SS = game:GetService("ReplicatedStorage"), game:GetService("ServerStorage")
local IS = game:GetService("InsertService")
local P3 = RS:FindFirstChild("Pets3D", true)
local CFG = _G.SH_GLOW
if not SS:FindFirstChild("Backup_Pets3D_v5") then
	local b = P3:Clone()
	b.Name = "Backup_Pets3D_v5"
	b.Parent = SS
end
local done, bad = 0, {}
for petName, id in pairs(CFG.meshes) do
	local pet = P3:FindFirstChild(petName)
	local body = pet and pet:FindFirstChild("Body")
	if not body then
		table.insert(bad, petName .. ": no Body")
		continue
	end
	local ok, src = pcall(function()
		return IS:LoadAsset(id)
	end)
	if not ok then
		table.insert(bad, petName .. ": load failed")
		continue
	end
	for _, nm in ipairs({ "Glow", "StudGlow" }) do
		local old = pet:FindFirstChild(nm)
		if old then
			old:Destroy()
		end
		local m = src:FindFirstChild(nm, true)
		if m and m:IsA("MeshPart") then
			local g = m:Clone()
			for _, ch in ipairs(g:GetChildren()) do
				ch:Destroy()
			end
			g.Name = nm
			g.Size = body.Size
			g.CFrame = body.CFrame
			g.TextureID = ""
			g.Material = Enum.Material.Neon
			g.Color = nm == "Glow" and (CFG.colors[petName] or Color3.new(1, 1, 1)) or Color3.fromRGB(255, 205, 50)
			g.Transparency = nm == "Glow" and 0 or 1
			g.Anchored = body.Anchored
			g.CanCollide, g.CanQuery, g.CanTouch, g.CastShadow, g.Massless = false, false, false, false, true
			if nm == "Glow" then
				g:SetAttribute("Theme", CFG.themes[petName])
			end
			g.Parent = pet
		end
	end
	src:Destroy()
	done += 1
end
return done .. " pets got glow\n" .. table.concat(bad, "\n")
