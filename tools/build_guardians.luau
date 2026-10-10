--!nocheck
-- BUILD GUARDIANS (Edit mode): hand-built studded guardians that look like their disaster.
-- Writes ReplicatedStorage.V17Assets.Guardians.<Stage> = Root + Sleep (body + sleeping face) + Awake
-- (body + angry face). Front of a guardian = +Z (what GameServer.Guardians expects). Old templates go to
-- ServerStorage.ModelBackup.Guardian_<Stage>_meshes (first run only).
local RS, SS = game:GetService("ReplicatedStorage"), game:GetService("ServerStorage")
local STUD = "rbxassetid://85966910078391"
local folder = RS.V17Assets.Guardians

local function studs(p)
	for _, f in ipairs(Enum.NormalId:GetEnumItems()) do
		local t = Instance.new("Texture")
		t.Texture = STUD
		t.Face = f
		t.StudsPerTileU, t.StudsPerTileV = 1, 1
		t.Parent = p
	end
end

-- a builder collects parts into a list (cloned later into Sleep and Awake)
local function newBody()
	local B = { parts = {}, top = 0, r = 0 }
	function B.part(size, cf, color, o)
		o = o or {}
		local p = Instance.new("Part")
		p.Name = o.Name or "Part"
		if o.Shape then
			p.Shape = o.Shape
		end
		p.Size = size
		p.CFrame = cf
		p.Color = color
		p.Material = o.Material or Enum.Material.SmoothPlastic
		p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
		p.Anchored = true
		p.CanCollide, p.CanQuery, p.CanTouch = false, false, false
		p.CastShadow = o.Shadow ~= false
		if o.Transparency then
			p.Transparency = o.Transparency
		end
		if o.Studs ~= false and p.Material ~= Enum.Material.Neon then
			studs(p)
		end
		table.insert(B.parts, p)
		local ext = cf.Position + Vector3.new(0, size.Y / 2, 0)
		B.top = math.max(B.top, ext.Y)
		B.r =
			math.max(B.r, math.abs(cf.X) + math.max(size.X, size.Z) / 2, math.abs(cf.Z) + math.max(size.X, size.Z) / 2)
		return p
	end
	-- a chunky rounded block: a core plus 3 shells sticking out on each axis (reads as a voxel ball)
	function B.round(size, cf, color, o)
		local k = math.min(size.X, size.Y, size.Z) * 0.16
		B.part(size - Vector3.new(k, k, k) * 2, cf, color, o)
		B.part(size - Vector3.new(0, k * 2.6, k * 2.6), cf, color, o)
		B.part(size - Vector3.new(k * 2.6, 0, k * 2.6), cf, color, o)
		B.part(size - Vector3.new(k * 2.6, k * 2.6, 0), cf, color, o)
	end
	return B
end

-- faces: built from little blocks on the plane z = zf, centred on (fx, fy), w = face width
local BLACK, WHITE, RED = Color3.fromRGB(25, 25, 32), Color3.new(1, 1, 1), Color3.fromRGB(255, 40, 40)
local function face(B, mood, fx, fy, zf, w, light)
	local ink = light and Color3.fromRGB(240, 240, 255) or BLACK
	local e = w * 0.22 -- eye size
	local dx = w * 0.24
	local function bar(x, y, sx, sy, rot, color, mat)
		return B.part(
			Vector3.new(sx, sy, 0.3),
			CFrame.new(fx + x, fy + y, zf + 0.15) * CFrame.Angles(0, 0, math.rad(rot or 0)),
			color,
			{ Name = "Face", Studs = false, Material = mat }
		)
	end
	if mood == "sleep" then
		for _, s in ipairs({ -1, 1 }) do
			-- closed eye: a little "u" made of two tilted bars
			bar(s * dx - e * 0.22, 0, e * 0.55, e * 0.16, -18, ink)
			bar(s * dx + e * 0.22, 0, e * 0.55, e * 0.16, 18, ink)
		end
		bar(0, -e * 1.0, e * 0.5, e * 0.16, 0, ink)
	else
		for _, s in ipairs({ -1, 1 }) do
			bar(s * dx, 0, e, e * 1.1, 0, WHITE)
			bar(s * dx + s * -e * 0.12, -e * 0.08, e * 0.45, e * 0.5, 0, RED, Enum.Material.Neon)
			-- angry brow tilted down toward the middle
			bar(s * dx, e * 0.78, e * 1.25, e * 0.26, s * 20, ink)
		end
		bar(0, -e * 1.15, e * 2.2, e * 0.6, 0, ink)
		for i = -2, 2 do
			bar(i * e * 0.4, -e * 0.95, e * 0.24, e * 0.24, 0, WHITE)
		end
	end
end

-- ================================================================ the six designs
local DESIGNS = {}

DESIGNS.Meadow = function(B) -- BOULDER: a living boulder with rock fists and a grass tuft
	local G1, G2, G3 = Color3.fromRGB(132, 132, 140), Color3.fromRGB(104, 104, 112), Color3.fromRGB(156, 156, 164)
	B.round(Vector3.new(11, 10, 10), CFrame.new(0, 7, 0), G1)
	B.round(Vector3.new(4, 3.4, 3.4), CFrame.new(-3.6, 10.6, -2.4), G3)
	B.round(Vector3.new(3.6, 3, 3.2), CFrame.new(3.8, 4.4, -2.6), G2)
	B.round(Vector3.new(3.2, 3.2, 3.2), CFrame.new(-4, 3.6, 3), G2)
	for _, x in ipairs({ -3, 3 }) do
		B.part(Vector3.new(3, 2.4, 3.4), CFrame.new(x, 1.2, 0.4), G2)
	end
	for _, s in ipairs({ -1, 1 }) do
		B.part(Vector3.new(2, 3.6, 2), CFrame.new(s * 6.6, 7.6, 0.6) * CFrame.Angles(0, 0, math.rad(s * -10)), G2)
		B.round(Vector3.new(3.8, 3.6, 3.8), CFrame.new(s * 7.4, 4.8, 1.2), G3)
	end
	local GR = Color3.fromRGB(90, 200, 60)
	B.part(Vector3.new(5, 0.8, 4), CFrame.new(0, 12.3, 0), GR)
	for i, x in ipairs({ -1.6, -0.4, 0.8, 1.9 }) do
		B.part(Vector3.new(0.7, 1.2 + (i % 2) * 0.6, 0.7), CFrame.new(x, 13 + (i % 2) * 0.3, -0.3 + i * 0.2), GR)
	end
	return { fx = 0, fy = 8.4, zf = 5.05, w = 7 }
end

DESIGNS.Desert = function(B) -- SANDSTORM: a sand tornado, wider and twisting as it goes up
	local S = { Color3.fromRGB(236, 196, 120), Color3.fromRGB(214, 170, 96), Color3.fromRGB(245, 214, 150) }
	local layers = 9
	for i = 0, layers - 1 do
		local k = i / (layers - 1)
		local w = 3 + k * 8
		B.part(
			Vector3.new(w, 1.5, w),
			CFrame.new(math.sin(i * 0.9) * 0.6, 0.8 + i * 1.45, 0) * CFrame.Angles(0, math.rad(i * 17), 0),
			S[i % 3 + 1]
		)
	end
	-- the head: the wide top of the funnel
	B.round(Vector3.new(10, 5, 9), CFrame.new(0, 14.6, 0), S[3])
	-- sand chunks swirling around it
	for i = 0, 5 do
		local a = i / 6 * math.pi * 2
		B.part(
			Vector3.new(1.2, 1.2, 1.2),
			CFrame.new(math.cos(a) * (5.5 + i % 2), 3 + i * 1.8, math.sin(a) * (5.5 + i % 2)) * CFrame.Angles(a, a, 0),
			S[2]
		)
	end
	for _, s in ipairs({ -1, 1 }) do
		B.round(Vector3.new(2.6, 2.6, 2.6), CFrame.new(s * 6.4, 12, 0.8), S[1])
	end
	return { fx = 0, fy = 14.8, zf = 4.5, w = 6.6 }
end

DESIGNS.Frozen = function(B) -- BLIZZARD: a puffy snow cloud with an icy swirl ring and snowflakes
	local W1, W2, ICE = Color3.fromRGB(240, 246, 255), Color3.fromRGB(214, 230, 248), Color3.fromRGB(130, 200, 255)
	B.round(Vector3.new(10, 8, 9), CFrame.new(0, 9, 0), W1)
	B.round(Vector3.new(5.4, 5, 5), CFrame.new(-5, 7.6, 0.4), W2)
	B.round(Vector3.new(5, 4.6, 4.6), CFrame.new(5.2, 8, 0.2), W2)
	B.round(Vector3.new(5, 4.4, 4.4), CFrame.new(0, 13.4, -0.4), W1)
	-- the whirlwind under it
	for i = 0, 4 do
		B.part(
			Vector3.new(6 - i * 0.8, 1.2, 6 - i * 0.8),
			CFrame.new(0, 4.4 - i * 1.05, 0) * CFrame.Angles(0, math.rad(i * 22), 0),
			i % 2 == 0 and W2 or ICE
		)
	end
	-- icy swirl ring around the cloud
	for i = 0, 11 do
		local a = i / 12 * math.pi * 2
		B.part(
			Vector3.new(2.4, 0.5, 0.9),
			CFrame.new(math.cos(a) * 8, 9 + math.sin(a * 2) * 1.2, math.sin(a) * 7) * CFrame.Angles(0, -a, 0),
			ICE,
			{ Material = Enum.Material.Neon }
		)
	end
	-- snowflakes (little crosses)
	for i = 0, 5 do
		local a = i / 6 * math.pi * 2 + 0.4
		local c = CFrame.new(math.cos(a) * 10, 6 + (i % 3) * 3.5, math.sin(a) * 9)
		B.part(Vector3.new(1.4, 0.3, 0.3), c, Color3.new(1, 1, 1), { Material = Enum.Material.Neon })
		B.part(Vector3.new(0.3, 1.4, 0.3), c, Color3.new(1, 1, 1), { Material = Enum.Material.Neon })
	end
	return { fx = 0, fy = 9.4, zf = 4.5, w = 6.4 }
end

DESIGNS.Volcano = function(B) -- METEOR STORM: a meteor rock with lava cracks, a flame, meteors orbiting
	local R1, R2 = Color3.fromRGB(58, 54, 56), Color3.fromRGB(44, 40, 42)
	local LAVA, FIRE, YEL = Color3.fromRGB(255, 120, 30), Color3.fromRGB(255, 80, 20), Color3.fromRGB(255, 210, 60)
	B.round(Vector3.new(11, 11, 10), CFrame.new(0, 7.6, 0), R1)
	for _, x in ipairs({ -3, 3 }) do
		B.part(Vector3.new(3, 2.2, 3.2), CFrame.new(x, 1.1, 0.4), R2)
	end
	-- glowing cracks on the surface
	local cracks = {
		{ Vector3.new(3.4, 0.4, 0.3), CFrame.new(-3, 4.2, 5.05) * CFrame.Angles(0, 0, math.rad(24)) },
		{ Vector3.new(2.6, 0.4, 0.3), CFrame.new(3.4, 3.6, 5.05) * CFrame.Angles(0, 0, math.rad(-30)) },
		{ Vector3.new(0.3, 0.4, 3.2), CFrame.new(5.55, 9, 1) * CFrame.Angles(math.rad(30), 0, 0) },
		{ Vector3.new(0.3, 0.4, 3.6), CFrame.new(-5.55, 7, -1) * CFrame.Angles(math.rad(-25), 0, 0) },
		{ Vector3.new(3, 0.4, 0.3), CFrame.new(1, 10, -5.05) * CFrame.Angles(0, 0, math.rad(15)) },
	}
	for _, c in ipairs(cracks) do
		B.part(c[1], c[2], LAVA, { Material = Enum.Material.Neon })
	end
	-- the flame on top
	B.part(Vector3.new(3.4, 2.4, 3.4), CFrame.new(0, 14, 0), FIRE, { Material = Enum.Material.Neon })
	B.part(
		Vector3.new(2.2, 2, 2.2),
		CFrame.new(0.2, 15.8, 0) * CFrame.Angles(0, math.rad(20), 0),
		LAVA,
		{ Material = Enum.Material.Neon }
	)
	B.part(Vector3.new(1, 1.4, 1), CFrame.new(0.4, 17.2, 0), YEL, { Material = Enum.Material.Neon })
	-- meteors orbiting with fire trails
	for i, a in ipairs({ 0.6, 2.7, 4.6 }) do
		local p = Vector3.new(math.cos(a) * 9, 6 + i * 2.6, math.sin(a) * 8)
		B.round(Vector3.new(2.2, 2.2, 2.2), CFrame.new(p), R2)
		B.part(
			Vector3.new(1.4, 1.4, 2.6),
			CFrame.lookAt(p + Vector3.new(0, 0.8, 0), p + Vector3.new(0, 4, 0)) * CFrame.new(0, 0, -1.4),
			FIRE,
			{ Material = Enum.Material.Neon }
		)
	end
	return { fx = 0, fy = 8.4, zf = 5.05, w = 7 }
end

DESIGNS.Storm = function(B) -- LIGHTNING: a dark thundercloud with lightning bolts
	local C1, C2 = Color3.fromRGB(78, 84, 104), Color3.fromRGB(58, 62, 80)
	local BOLT = Color3.fromRGB(255, 225, 60)
	B.round(Vector3.new(11, 7.6, 9), CFrame.new(0, 10, 0), C1)
	B.round(Vector3.new(6, 5.4, 6), CFrame.new(-5.8, 9.2, 0.4), C2)
	B.round(Vector3.new(6, 5.6, 6), CFrame.new(5.8, 9.4, 0.2), C2)
	B.round(Vector3.new(6, 5, 5.6), CFrame.new(-1.2, 14.2, -0.6), C1)
	-- lightning bolts: zigzags of 3 bars
	local function bolt(x, z, y0, len)
		local seg = len / 3
		B.part(
			Vector3.new(0.7, seg, 0.7),
			CFrame.new(x, y0 - seg * 0.5, z) * CFrame.Angles(0, 0, math.rad(25)),
			BOLT,
			{ Material = Enum.Material.Neon }
		)
		B.part(
			Vector3.new(0.7, seg, 0.7),
			CFrame.new(x + 0.9, y0 - seg * 1.4, z) * CFrame.Angles(0, 0, math.rad(-25)),
			BOLT,
			{ Material = Enum.Material.Neon }
		)
		B.part(
			Vector3.new(0.7, seg, 0.7),
			CFrame.new(x + 0.2, y0 - seg * 2.3, z) * CFrame.Angles(0, 0, math.rad(25)),
			BOLT,
			{ Material = Enum.Material.Neon }
		)
	end
	bolt(-4.5, 1, 6.2, 5.4)
	bolt(1.5, 2, 6.2, 6)
	bolt(5.4, -0.5, 6.4, 4.6)
	-- bolt horns
	for _, s in ipairs({ -1, 1 }) do
		B.part(
			Vector3.new(0.8, 2.4, 0.8),
			CFrame.new(s * 2.6, 17.6, 0) * CFrame.Angles(0, 0, math.rad(s * -20)),
			BOLT,
			{ Material = Enum.Material.Neon }
		)
		B.part(
			Vector3.new(0.8, 1.8, 0.8),
			CFrame.new(s * 3.6, 19.2, 0) * CFrame.Angles(0, 0, math.rad(s * 25)),
			BOLT,
			{ Material = Enum.Material.Neon }
		)
	end
	return { fx = 0, fy = 10.4, zf = 4.5, w = 7, light = true }
end

DESIGNS.Cosmic = function(B) -- BLACK HOLE: a dark purple body, a black hole on its belly, a glowing ring
	local P1, P2 = Color3.fromRGB(70, 40, 120), Color3.fromRGB(50, 28, 92)
	local RING1, RING2 = Color3.fromRGB(190, 110, 255), Color3.fromRGB(255, 150, 60)
	B.round(Vector3.new(11, 11, 10), CFrame.new(0, 7.6, 0), P1)
	for _, x in ipairs({ -3, 3 }) do
		B.part(Vector3.new(3, 2.2, 3.2), CFrame.new(x, 1.1, 0.4), P2)
	end
	-- the black hole: a black disc with a glowing rim, on the belly
	B.part(
		Vector3.new(0.3, 5, 5),
		CFrame.new(0, 5.6, 5.1) * CFrame.Angles(0, math.rad(90), 0),
		Color3.new(0, 0, 0),
		{ Shape = Enum.PartType.Cylinder, Studs = false }
	)
	B.part(
		Vector3.new(0.2, 6, 6),
		CFrame.new(0, 5.6, 5.0) * CFrame.Angles(0, math.rad(90), 0),
		RING1,
		{ Shape = Enum.PartType.Cylinder, Studs = false, Material = Enum.Material.Neon }
	)
	-- the accretion ring around the body (tilted)
	for i = 0, 15 do
		local a = i / 16 * math.pi * 2
		local p = Vector3.new(math.cos(a) * 8.6, 8 + math.sin(a) * 2.2, math.sin(a) * 7.6)
		B.part(
			Vector3.new(2.6, 0.5, 1),
			CFrame.new(p) * CFrame.Angles(0, -a, math.rad(14)),
			i % 2 == 0 and RING1 or RING2,
			{ Material = Enum.Material.Neon }
		)
	end
	-- stars
	for i = 0, 5 do
		local a = i / 6 * math.pi * 2 + 0.3
		B.part(
			Vector3.new(0.6, 0.6, 0.6),
			CFrame.new(math.cos(a) * 11, 4 + (i % 3) * 4, math.sin(a) * 10) * CFrame.Angles(0.7, 0.7, 0),
			Color3.new(1, 1, 1),
			{ Material = Enum.Material.Neon }
		)
	end
	return { fx = 0, fy = 10.2, zf = 5.05, w = 6.4, light = true }
end

-- ================================================================ write the templates
local bk = SS:FindFirstChild("ModelBackup") or Instance.new("Folder")
bk.Name = "ModelBackup"
bk.Parent = SS
local out = {}
for stage, design in pairs(DESIGNS) do
	local old = folder:FindFirstChild(stage)
	if old and not bk:FindFirstChild("Guardian_" .. stage .. "_meshes") and not old:GetAttribute("HandBuilt") then
		local c = old:Clone()
		c.Name = "Guardian_" .. stage .. "_meshes"
		c.Parent = bk
	end
	local m = Instance.new("Model")
	m.Name = stage
	local root = Instance.new("Part")
	root.Name = "Root"
	root.Size = Vector3.new(1, 1, 1)
	root.Transparency = 1
	root.Anchored, root.CanCollide, root.CanQuery, root.CanTouch = true, false, false, false
	root.CFrame = CFrame.new()
	root.Parent = m
	local top, rad = 0, 0
	for _, mood in ipairs({ "sleep", "awake" }) do
		local B = newBody()
		local f = design(B)
		face(B, mood, f.fx, f.fy, f.zf, f.w, f.light)
		local sub = Instance.new("Model")
		sub.Name = mood == "sleep" and "Sleep" or "Awake"
		for _, p in ipairs(B.parts) do
			p.Parent = sub
		end
		sub.Parent = m
		top, rad = math.max(top, B.top), math.max(rad, B.r)
	end
	m.PrimaryPart = root
	m:SetAttribute("Height", top)
	m:SetAttribute("Radius", math.min(rad, 11))
	m:SetAttribute("HandBuilt", true)
	if old then
		old:Destroy()
	end
	m.Parent = folder
	table.insert(
		out,
		string.format("%s: %d parts each pose, height %.1f, radius %.1f", stage, #m.Sleep:GetChildren(), top, rad)
	)
end
table.sort(out)
return table.concat(out, "\n")
