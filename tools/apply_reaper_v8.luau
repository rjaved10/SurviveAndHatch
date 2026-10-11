--!nocheck
-- REAPER WRAITH v8 (Edit mode): the Shadow stage disaster rebuilt by tools/reaper_v8.py (more detail, scarier).
-- Loads the two uploaded meshes into ServerStorage.ModelInbox as d6_Shadow_Body / d6_Shadow_Spin, builds the
-- template with tools/apply_v6_disasters.luau (passed in as _G.SH_APPLY_D6 = its source), then scales it to
-- the OLD template's height and keeps its catch Radius, so the chase plays exactly the same.
-- The old one goes to ServerStorage.Backup_Disasters_Shadow_v7 first.
local RS, SS = game:GetService("ReplicatedStorage"), game:GetService("ServerStorage")
local IS = game:GetService("InsertService")
local folder = RS.V17Assets.Disasters
local old = folder:FindFirstChild("Shadow")
local _, oldExt = old:GetBoundingBox()
local oldRadius = old:GetAttribute("Radius")
if not SS:FindFirstChild("Backup_Disasters_Shadow_v7") then
	local b = old:Clone()
	b.Name = "Backup_Disasters_Shadow_v7"
	b.Parent = SS
end
local inbox = SS:FindFirstChild("ModelInbox") or Instance.new("Folder")
inbox.Name = "ModelInbox"
inbox.Parent = SS
for name, id in pairs({ d6_Shadow_Body = 132203086252161, d6_Shadow_Spin = 118975742817073 }) do
	local prev = inbox:FindFirstChild(name)
	if prev then
		prev:Destroy()
	end
	local m
	for _ = 1, 4 do
		local ok, res = pcall(function()
			return IS:LoadAsset(id)
		end)
		if ok then
			m = res
			break
		end
		task.wait(1)
	end
	if not m then
		return "load failed: " .. name
	end
	m.Name = name
	m.Parent = inbox
end
_G.SH_D6 = {
	Shadow = {
		body = {
			tex = "rbxassetid://105816187573495",
			center = Vector3.new(-0.853, 15.199, -1.427),
			size = Vector3.new(25.236, 33.141, 15.812),
		},
		spin = {
			tex = "rbxassetid://102501054572653",
			center = Vector3.new(0.038, 8.152, 0.066),
			size = Vector3.new(19.725, 14.654, 19.480),
		},
		eyes = {
			{ x = -0.75, y = 16.1, z = -2.95, w = 0.75, h = 0.6, col = Color3.fromRGB(255, 50, 70) },
			{ x = 0.75, y = 16.1, z = -2.95, w = 0.75, h = 0.6, col = Color3.fromRGB(255, 50, 70) },
		},
	},
}
local res = loadstring(_G.SH_APPLY_D6)()
local m = folder:FindFirstChild("Shadow")
local _, ext = m:GetBoundingBox()
local k = oldExt.Y / ext.Y
m:ScaleTo(k)
local cf2, ext2 = m:GetBoundingBox()
m:SetAttribute("Height", cf2.Position.Y + ext2.Y / 2 - m.PrimaryPart.Position.Y)
m:SetAttribute("Radius", oldRadius)
m:SetAttribute("Version", 8)
return res
	.. string.format("\nscaled x%.2f -> %.1f tall (old %.1f), radius %s", k, ext2.Y, oldExt.Y, tostring(oldRadius))
