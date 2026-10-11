--!nocheck
-- COOL EGGS v3 (Edit mode): the new eggs (tools/setpieces/Eggs.py, baked + uploaded, loaded as
-- ServerStorage.ModelInbox.egg3_<Key>) become ReplicatedStorage.V17Assets.Eggs3D.Egg_<Key>: the baked
-- shell + its live Neon glow parts, scaled so the SHELL is the game's egg height (2.1 studs; EggVisual
-- scales it per egg size), pivot at the bottom centre. The old ones go to ServerStorage.Backup_Eggs3D_v2.
-- Needs _G.SH_EGGS3 (tools/eggs_v3_cfg.luau).
local SS, RS = game:GetService("ServerStorage"), game:GetService("ReplicatedStorage")
local folder = RS.V17Assets:FindFirstChild("Eggs3D")
if not SS:FindFirstChild("Backup_Eggs3D_v2") then
	local b = folder:Clone()
	b.Name = "Backup_Eggs3D_v2"
	b.Parent = SS
end
local HEIGHT = 2.1
local K = HEIGHT / 8 -- kit units -> studs (the shell is 8 kit units tall)
local out = {}
for key, cfg in pairs(_G.SH_EGGS3) do
	local src = SS.ModelInbox:FindFirstChild("egg3_" .. key)
	local mp = src and src:FindFirstChildWhichIsA("MeshPart", true)
	if not mp then
		table.insert(out, key .. ": no mesh loaded")
		continue
	end
	local shell = mp:Clone()
	for _, ch in ipairs(shell:GetChildren()) do
		ch:Destroy()
	end
	shell.Name = "Shell"
	shell.TextureID = cfg.Tex
	shell.Color = Color3.new(1, 1, 1)
	shell.Size = cfg.Size * K
	shell.Anchored, shell.CanCollide, shell.CanQuery, shell.CanTouch = true, false, false, false
	shell.CFrame = CFrame.new(cfg.Center * K) * CFrame.Angles(0, math.pi, 0) -- (the FBX arrives turned 180)
	local m = Instance.new("Model")
	m.Name = "Egg_" .. key
	shell.Parent = m
	for _, g in ipairs(cfg.Neon) do
		local p = Instance.new("Part")
		p.Name = "Glow"
		p.Shape = Enum.PartType[g.Shape]
		p.Material = Enum.Material.Neon
		p.Color = g.Color
		p.Size = g.Size * K
		p.CFrame = CFrame.new(g.CF.Position * K) * g.CF.Rotation
		p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.CastShadow = true, false, false, false, false
		p.Parent = m
	end
	-- the uploaded mesh carries its own (tipped) pivot: put it at the egg's bottom centre, upright
	shell.PivotOffset = shell.CFrame:Inverse() * CFrame.new(0, 0, 0)
	m.PrimaryPart = shell
	local old = folder:FindFirstChild(m.Name)
	if old then
		old:Destroy()
	end
	m.Parent = folder
	table.insert(out, string.format("%s: shell %s + %d glow parts", key, tostring(shell.Size), #cfg.Neon))
end
table.sort(out)
return table.concat(out, "\n")
