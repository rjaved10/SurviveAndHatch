--!nocheck
-- PROTOTYPE: a hand-built studded Meadow guardian (boulder golem) at a preview spot, to compare
-- against the AI meshes. Separate "Face" part with a SurfaceGui (eyes + mouth drawn as frames).
local STUD = "rbxassetid://85966910078391"
local PREVIEW = CFrame.new(0, 300, 0)
local old = workspace:FindFirstChild("GuardianTest")
if old then
	old:Destroy()
end
local m = Instance.new("Model")
m.Name = "GuardianTest"
local function studs(p)
	for _, f in ipairs(Enum.NormalId:GetEnumItems()) do
		local t = Instance.new("Texture")
		t.Texture = STUD
		t.Face = f
		t.StudsPerTileU, t.StudsPerTileV = 1, 1
		t.Parent = p
	end
end
local function part(name, size, cf, color, shape)
	local p = Instance.new("Part")
	p.Name = name
	if shape then
		p.Shape = shape
	end
	p.Size = size
	p.CFrame = PREVIEW * cf
	p.Color = color
	p.Material = Enum.Material.SmoothPlastic
	p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
	p.Anchored = true
	studs(p)
	p.Parent = m
	return p
end
local G1, G2, G3 = Color3.fromRGB(128, 128, 136), Color3.fromRGB(104, 104, 112), Color3.fromRGB(150, 150, 158)
-- legs
for _, x in ipairs({ -2.6, 2.6 }) do
	part("Leg", Vector3.new(3, 3.4, 3.2), CFrame.new(x, 1.7, 0), G2)
	part("Foot", Vector3.new(3.6, 1, 4.2), CFrame.new(x, 0.5, -0.4), G1)
end
-- body: a big boulder block with chunky stones stuck on
part("Body", Vector3.new(9, 6.5, 6.4), CFrame.new(0, 6.6, 0), G1)
part("Belly", Vector3.new(6, 4, 0.6), CFrame.new(0, 6.2, -3.4), G3)
part("ChestRock", Vector3.new(3, 2, 1.2), CFrame.new(-2.4, 8.4, -3.3) * CFrame.Angles(0, 0, math.rad(8)), G2)
part("ChestRock", Vector3.new(2.6, 1.8, 1.2), CFrame.new(2.6, 8.2, -3.3) * CFrame.Angles(0, 0, math.rad(-10)), G2)
-- shoulders + arms + big rock fists
for _, s in ipairs({ -1, 1 }) do
	part("Shoulder", Vector3.new(3.6, 3.2, 3.6), CFrame.new(s * 5.6, 9, 0), G2)
	part("Arm", Vector3.new(2.4, 4, 2.4), CFrame.new(s * 6.2, 6, 0) * CFrame.Angles(0, 0, math.rad(s * 8)), G1)
	part("Fist", Vector3.new(3.4, 3.2, 3.4), CFrame.new(s * 6.7, 3.4, -0.3), G3)
end
-- head: a rounder boulder on top + grass tuft
local head = part("Head", Vector3.new(6, 4.6, 5.4), CFrame.new(0, 11.9, -0.2), G3)
part("Grass", Vector3.new(4, 0.8, 3.6), CFrame.new(0, 14.6, -0.2), Color3.fromRGB(80, 200, 60))
for i, x in ipairs({ -1.2, 0, 1.3 }) do
	part(
		"Blade",
		Vector3.new(0.6, 1.2 + i * 0.2, 0.6),
		CFrame.new(x, 15.4, -0.4 + i * 0.2),
		Color3.fromRGB(100, 220, 70)
	)
end
-- the FACE: its own thin part on the front of the head, with a SurfaceGui (swappable expressions)
local face = Instance.new("Part")
face.Name = "Face"
face.Size = Vector3.new(5, 3.4, 0.1)
face.CFrame = head.CFrame * CFrame.new(0, -0.1, -2.76)
face.Transparency = 1
face.Anchored, face.CanCollide = true, false
face.Parent = m
local sg = Instance.new("SurfaceGui")
sg.Face = Enum.NormalId.Front
sg.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud
sg.PixelsPerStud = 60
sg.LightInfluence = 0
sg.Parent = face
local function box(x, y, w, h, color, rot, round)
	local f = Instance.new("Frame")
	f.AnchorPoint = Vector2.new(0.5, 0.5)
	f.Position = UDim2.fromScale(x, y)
	f.Size = UDim2.fromScale(w, h)
	f.Rotation = rot or 0
	f.BackgroundColor3 = color
	f.BorderSizePixel = 0
	local c = Instance.new("UICorner")
	c.CornerRadius = UDim.new(round or 0.25, 0)
	c.Parent = f
	f.Parent = sg
	return f
end
-- angry face: white eyes with red pupils, slanted brows, toothy frown
local BLACK, WHITE, RED = Color3.fromRGB(25, 25, 30), Color3.new(1, 1, 1), Color3.fromRGB(230, 40, 40)
for _, s in ipairs({ -1, 1 }) do
	box(0.5 + s * 0.2, 0.38, 0.2, 0.26, WHITE, 0, 0.5)
	box(0.5 + s * 0.2, 0.4, 0.09, 0.13, RED, 0, 0.5)
	box(0.5 + s * 0.2, 0.18, 0.26, 0.07, BLACK, s * -18, 0.4)
end
box(0.5, 0.74, 0.46, 0.13, BLACK, 0, 0.3)
for i = -2, 2 do
	box(0.5 + i * 0.08, 0.72, 0.05, 0.07, WHITE, 0, 0.2)
end
m.PrimaryPart = m:FindFirstChild("Body")
m.Parent = workspace
return "built " .. #m:GetChildren() .. " parts"
