--!nocheck
-- STUDDED TREADMILLS (Edit mode): replaces every pen's AI mesh (Treadmill3D, backed up to
-- ServerStorage.Removed_Treadmill3D) with a block-built studded treadmill. The working parts stay
-- where they are (invisible collision P-parts, Belt, Slat, TreadSign); Belt + Slats become visible.
-- Safe to run again: it rebuilds the "StudBuild" model each time.
local SS = game:GetService("ServerStorage")
local STUD = "rbxassetid://85966910078391"
local FRAME = Color3.fromRGB(52, 56, 72)
local ACCENT = Color3.fromRGB(60, 150, 255)
local LIGHT = Color3.fromRGB(225, 230, 240)
local BELT = Color3.fromRGB(30, 32, 40)
local SLAT = Color3.fromRGB(70, 74, 92)

local bk = SS:FindFirstChild("Removed_Treadmill3D") or Instance.new("Folder")
bk.Name = "Removed_Treadmill3D"
bk.Parent = SS

local function part(parent, name, size, cf, color, studs, shape)
	local p = Instance.new("Part")
	p.Name = name
	if shape then
		p.Shape = shape
	end
	p.Size = size
	p.CFrame = cf
	p.Color = color
	p.Material = Enum.Material.SmoothPlastic
	p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
	p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch = true, false, false, false
	if studs then
		for _, f in ipairs(studs) do
			local t = Instance.new("Texture")
			t.Texture = STUD
			t.Face = f
			t.StudsPerTileU, t.StudsPerTileV = 1, 1
			t.Parent = p
		end
	end
	p.Parent = parent
	return p
end
local TOP = { Enum.NormalId.Top }
local SIDES = { Enum.NormalId.Top, Enum.NormalId.Left, Enum.NormalId.Right, Enum.NormalId.Front, Enum.NormalId.Back }

local out = {}
for _, pen in ipairs(workspace.Hub.Pens:GetChildren()) do
	local tm = pen:FindFirstChild("Treadmill")
	local sign = pen:FindFirstChild("TreadSign")
	if not tm then
		continue
	end
	local mesh = tm:FindFirstChild("Treadmill3D")
	if mesh then
		mesh.Name = pen.Name
		mesh.Parent = bk
	end
	local old = tm:FindFirstChild("StudBuild")
	if old then
		old:Destroy()
	end
	local m = Instance.new("Model")
	m.Name = "StudBuild"
	local c = tm:GetPivot() -- y = 0.4 above the floor, front (console) = local -Z
	local function at(x, y, z)
		return c * CFrame.new(x, y, z)
	end
	-- deck: a chunky studded base, blue side rails, white end rollers
	part(m, "Deck", Vector3.new(6.6, 0.85, 12.6), at(0, 0.02, 0), FRAME, SIDES)
	for _, s in ipairs({ -1, 1 }) do
		part(m, "Rail", Vector3.new(0.9, 0.55, 12.6), at(s * 2.85, 0.72, 0), ACCENT, SIDES)
		part(m, "Foot", Vector3.new(1.2, 0.3, 1.4), at(s * 2.7, -0.25, 5.4), FRAME, nil)
	end
	for _, z in ipairs({ -5.75, 5.75 }) do
		part(m, "Roller", Vector3.new(4.7, 0.8, 0.8), at(0, 0.48, z), LIGHT, nil, Enum.PartType.Cylinder)
	end
	-- uprights + handlebars + top bar
	for _, s in ipairs({ -1, 1 }) do
		part(m, "Upright", Vector3.new(0.7, 4.6, 0.7), at(s * 2.85, 3.2, -5.2), ACCENT, SIDES)
		part(m, "Handle", Vector3.new(0.5, 0.5, 3.4), at(s * 2.85, 4.0, -3.35), LIGHT, TOP)
		part(m, "Grip", Vector3.new(0.62, 0.62, 1.3), at(s * 2.85, 4.0, -2.2), FRAME, nil)
	end
	part(m, "TopBar", Vector3.new(6.4, 0.7, 0.7), at(0, 5.5, -5.2), FRAME, SIDES)
	-- a bigger upgrade screen (TreadSign; its SurfaceGui is all scale, so the text grows with it),
	-- tilted 20 degrees toward the runner, between the uprights, with a studded housing behind
	if sign then
		local tilt = (tm:GetPivot():ToObjectSpace(sign.CFrame)).Rotation
		sign.Size = Vector3.new(5.2, 3.4, 0.15)
		sign.CFrame = c * CFrame.new(0, 5.0, -4.6) * tilt
		part(
			m,
			"Console",
			Vector3.new(sign.Size.X + 0.6, sign.Size.Y + 0.6, 0.6),
			sign.CFrame * CFrame.new(0, 0, -0.38),
			FRAME,
			SIDES
		)
	end
	m.Parent = tm
	-- the real belt + slats show now (the client slides the slats along the belt)
	local belt = tm:FindFirstChild("Belt")
	if belt then
		belt.Transparency = 0
		belt.Color = BELT
		belt.Material = Enum.Material.SmoothPlastic
	end
	local beltTop = belt and (belt.Position.Y + belt.Size.Y / 2) or 0
	for _, s in ipairs(tm:GetChildren()) do
		if s.Name == "Slat" then
			s.Transparency = 0
			s.Color = SLAT
			s.Size = Vector3.new(4.5, 0.06, 0.35)
			s.Position = Vector3.new(s.Position.X, beltTop + 0.03, s.Position.Z)
		end
	end
	table.insert(out, pen.Name .. ": rebuilt")
end
table.sort(out)
return table.concat(out, "\n")
