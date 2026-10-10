--!nocheck
-- BAKED TREADMILLS (Edit mode): swaps every pen's block-built StudBuild for the Blender-baked mesh
-- (tools/blender_treadmill.py -> ServerStorage.ModelInbox.tm_baked). Run build_treadmills.luau first
-- (it sizes the upgrade screen and shows the belt + slats). Numbers come from treadmill.json.
local SS = game:GetService("ServerStorage")
local COLOR, NORMAL = "rbxassetid://97972820086320", "rbxassetid://125470117926107"
local CENTER = Vector3.new(0, 3.203, 0) -- bbox centre, treadmill-pivot space
local SIZE = Vector3.new(6.6, 7.216, 12.6)
local src = SS.ModelInbox.tm_baked:FindFirstChildWhichIsA("MeshPart", true)
assert(src, "tm_baked mesh not inserted yet")
local out = {}
for _, pen in ipairs(workspace.Hub.Pens:GetChildren()) do
	local tm = pen:FindFirstChild("Treadmill")
	if not tm then
		continue
	end
	for _, n in ipairs({ "StudBuild", "Baked" }) do
		local old = tm:FindFirstChild(n)
		if old then
			old:Destroy()
		end
	end
	local mp = src:Clone()
	for _, ch in ipairs(mp:GetChildren()) do
		ch:Destroy()
	end
	mp.Name = "Baked"
	mp.Size = SIZE
	mp.CFrame = tm:GetPivot() * CFrame.new(CENTER) * CFrame.Angles(0, math.pi, 0) -- the FBX arrives facing +Z
	mp.Anchored, mp.CanCollide, mp.CanQuery, mp.CanTouch = true, false, false, false
	mp.Material = Enum.Material.SmoothPlastic
	local sa = Instance.new("SurfaceAppearance")
	sa.ColorMap, sa.NormalMap = COLOR, NORMAL
	sa.Parent = mp
	mp.Parent = tm
	table.insert(out, pen.Name)
end
table.sort(out)
return "baked treadmill on " .. table.concat(out, ", ")
