--!nocheck
-- BUILD FREE CHEST (Edit mode): the studded red + gold treasure chest next to the Trails shop
-- (Workspace.Hub.ShopModels.FreeChest). The server adds the "Open" prompt (on ChestBody) and the
-- floating "FREE!" label. Front of the chest = the pivot's -Z.
local STUD = "rbxassetid://85966910078391"
local CHS = game:GetService("ChangeHistoryService")
local function studs(p)
	for _, face in ipairs(Enum.NormalId:GetEnumItems()) do
		local t = Instance.new("Texture")
		t.Name = "SH_StudTex"
		t.Texture = STUD
		t.Face = face
		t.StudsPerTileU, t.StudsPerTileV = 1, 1
		t.Parent = p
	end
end
local function mk(m, root, name, size, cf, color, o)
	o = o or {}
	local p = Instance.new("Part")
	if o.Shape then
		p.Shape = o.Shape
	end
	p.Name = name
	p.Size = size
	p.CFrame = root * cf
	p.Color = color
	p.Material = o.Material or Enum.Material.SmoothPlastic
	p.Anchored = true
	p.CanCollide = o.Collide ~= false
	p.CanQuery, p.CanTouch = o.Query == true, false
	p.CastShadow = o.Shadow ~= false
	p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
	if o.Transparency then
		p.Transparency = o.Transparency
	end
	if o.Studs ~= false then
		studs(p)
	end
	p.Parent = m
	return p
end

local RED, DRED = Color3.fromRGB(215, 40, 35), Color3.fromRGB(165, 25, 25)
local GOLD, DGOLD = Color3.fromRGB(255, 200, 40), Color3.fromRGB(220, 160, 20)
local W, D, H, LID = 7, 5, 3.6, 1.8 -- body width / depth / height, lid height

local rec = CHS:TryBeginRecording("Free chest")
local models = workspace.Hub.ShopModels
local old = models:FindFirstChild("FreeChest")
if old then
	old:Destroy()
end
local trails = models:FindFirstChild("TrailsShop")
local tp = trails and trails.WorldPivot or CFrame.new(69, 0.02, -9.4)
-- beside the Trails shop, toward the middle of the hub, turned the same way
local root = CFrame.new(tp.X - 17, tp.Y, tp.Z + 4) * tp.Rotation
local m = Instance.new("Model")
m.Name = "FreeChest"
local y0 = 0.6
-- gold plinth
mk(m, root, "Plinth", Vector3.new(W + 1.2, 0.6, D + 1.2), CFrame.new(0, 0.3, 0), DGOLD)
-- body
local body = mk(m, root, "ChestBody", Vector3.new(W, H, D), CFrame.new(0, y0 + H / 2, 0), RED, { Query = true })
-- lid (a touch wider) + its dark edge
mk(m, root, "Lid", Vector3.new(W + 0.3, LID, D + 0.3), CFrame.new(0, y0 + H + LID / 2, 0), RED)
mk(m, root, "LidTop", Vector3.new(W - 0.6, 0.5, D - 0.6), CFrame.new(0, y0 + H + LID + 0.25, 0), DRED)
-- gold bands: around the bottom, at the lid seam, and two vertical straps over the top
mk(m, root, "BandBottom", Vector3.new(W + 0.2, 0.5, D + 0.2), CFrame.new(0, y0 + 0.25, 0), GOLD)
mk(m, root, "BandSeam", Vector3.new(W + 0.45, 0.45, D + 0.45), CFrame.new(0, y0 + H, 0), GOLD)
for _, x in ipairs({ -W / 2 + 1.3, W / 2 - 1.3 }) do
	mk(
		m,
		root,
		"Strap",
		Vector3.new(0.9, H + LID + 0.6, D + 0.5),
		CFrame.new(x, y0 + (H + LID + 0.6) / 2 - 0.05, 0),
		GOLD
	)
end
-- gold corner posts with little spikes on top
for _, sx in ipairs({ -1, 1 }) do
	for _, sz in ipairs({ -1, 1 }) do
		local x, z = sx * (W / 2 + 0.05), sz * (D / 2 + 0.05)
		mk(m, root, "Corner", Vector3.new(0.8, H + LID + 0.1, 0.8), CFrame.new(x, y0 + (H + LID + 0.1) / 2, z), GOLD)
		mk(
			m,
			root,
			"Spike",
			Vector3.new(0.5, 0.9, 0.5),
			CFrame.new(x, y0 + H + LID + 0.55, z),
			GOLD,
			{ Studs = false, Material = Enum.Material.Metal }
		)
	end
end
-- lock plate on the front (-Z) with a black keyhole, and the green gem above it
local fz = -D / 2 - 0.25
mk(m, root, "LockPlate", Vector3.new(2.2, 2.4, 0.4), CFrame.new(0, y0 + H - 0.6, fz), GOLD, { Studs = false })
mk(
	m,
	root,
	"Keyhole",
	Vector3.new(0.5, 0.5, 0.2),
	CFrame.new(0, y0 + H - 0.4, fz - 0.15),
	Color3.fromRGB(20, 20, 20),
	{ Shape = Enum.PartType.Cylinder, Studs = false }
).CFrame = root
	* CFrame.new(0, y0 + H - 0.4, fz - 0.15)
	* CFrame.Angles(0, math.rad(90), 0)
mk(
	m,
	root,
	"KeySlot",
	Vector3.new(0.25, 0.7, 0.2),
	CFrame.new(0, y0 + H - 0.85, fz - 0.15),
	Color3.fromRGB(20, 20, 20),
	{
		Studs = false,
	}
)
local gem = mk(
	m,
	root,
	"Gem",
	Vector3.new(0.9, 0.9, 0.5),
	CFrame.new(0, y0 + H + 0.75, -D / 2 - 0.3),
	Color3.fromRGB(60, 230, 80),
	{ Studs = false, Material = Enum.Material.Neon }
)
local gl = Instance.new("PointLight")
gl.Color = Color3.fromRGB(80, 255, 100)
gl.Range = 8
gl.Brightness = 1.5
gl.Parent = gem
-- sparkles
local sp = Instance.new("ParticleEmitter")
sp.Texture = "rbxasset://textures/particles/sparkles_main.dds"
sp.Color = ColorSequence.new(Color3.fromRGB(255, 240, 150))
sp.LightEmission = 1
sp.Rate = 4
sp.Lifetime = NumberRange.new(0.6, 1.1)
sp.Speed = NumberRange.new(0.5, 1.5)
sp.SpreadAngle = Vector2.new(180, 180)
sp.Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.6), NumberSequenceKeypoint.new(1, 0) })
sp.Parent = body
-- glowing green studded ring on the ground (like the shops)
local disc = mk(
	m,
	root,
	"RingDisc",
	Vector3.new(0.2, 15, 15),
	CFrame.new(0, 0.12, 0) * CFrame.Angles(0, 0, math.rad(90)),
	Color3.fromRGB(70, 220, 60),
	{ Shape = Enum.PartType.Cylinder, Collide = false, Transparency = 0.15, Shadow = false }
)
mk(
	m,
	root,
	"RingRim",
	Vector3.new(0.16, 15.9, 15.9),
	CFrame.new(0, 0.1, 0) * CFrame.Angles(0, 0, math.rad(90)),
	Color3.fromRGB(120, 255, 100),
	{
		Shape = Enum.PartType.Cylinder,
		Collide = false,
		Studs = false,
		Material = Enum.Material.Neon,
		Transparency = 0.15,
		Shadow = false,
	}
)
local rl = Instance.new("PointLight")
rl.Color = Color3.fromRGB(120, 255, 100)
rl.Range = 12
rl.Brightness = 1.2
rl.Parent = disc
m.PrimaryPart = body
m.WorldPivot = root
m.Parent = models
if rec then
	CHS:FinishRecording(rec, Enum.FinishRecordingOperation.Commit)
end
return "FreeChest at " .. tostring(root.Position)
