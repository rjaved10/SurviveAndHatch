--!nocheck
-- COOL EGGS (Edit mode): the themed studded eggs (tools/egg_models.py + blender_parts_bake.py, loaded as
-- ServerStorage.ModelInbox.egg_<Key>) become ReplicatedStorage.V17Assets.Eggs3D.Egg_<Key>
-- (EggVisual uses them for nests, carried eggs, pen floors and UI). Each is scaled to the game's egg
-- height (2.1 studs; EggVisual scales it per egg size) with its pivot at the bottom centre.
-- Old ones go to ServerStorage.Backup_Eggs3D_v1 first.
-- _G.SH_EGGS = { Key = "rbxassetid://<colour texture>", ... }
local SS, RS = game:GetService("ServerStorage"), game:GetService("ReplicatedStorage")
local folder = RS.V17Assets:FindFirstChild("Eggs3D")
if not folder then
	folder = Instance.new("Folder")
	folder.Name = "Eggs3D"
	folder.Parent = RS.V17Assets
end
if not SS:FindFirstChild("Backup_Eggs3D_v1") then
	local b = folder:Clone()
	b.Name = "Backup_Eggs3D_v1"
	b.Parent = SS
end
local HEIGHT = 2.1
local out = {}
for key, tex in pairs(_G.SH_EGGS) do
	local src = SS.ModelInbox:FindFirstChild("egg_" .. key)
	local mp = src and src:FindFirstChildWhichIsA("MeshPart", true)
	if not mp then
		table.insert(out, key .. ": no mesh")
		continue
	end
	local shell = mp:Clone()
	for _, ch in ipairs(shell:GetChildren()) do
		ch:Destroy()
	end
	shell.Name = "Shell"
	shell.TextureID = tex
	shell.Color = Color3.new(1, 1, 1)
	shell.Size = shell.Size * (HEIGHT / shell.Size.Y)
	shell.Anchored, shell.CanCollide, shell.CanQuery, shell.CanTouch = true, false, false, false
	shell.CFrame = CFrame.new(0, shell.Size.Y / 2, 0) * CFrame.Angles(0, math.pi, 0)
	local m = Instance.new("Model")
	m.Name = "Egg_" .. key
	shell.Parent = m
	m.PrimaryPart = shell
	m.WorldPivot = CFrame.new(0, 0, 0)
	local old = folder:FindFirstChild(m.Name)
	if old then
		old:Destroy()
	end
	m.Parent = folder
	table.insert(out, string.format("%s %s", key, tostring(shell.Size)))
end
table.sort(out)
return table.concat(out, "\n")
