--!nocheck
-- STAGE DRESSING (Edit mode): the walls and floor themselves become the place, not just props in the
-- middle. Per stage (its own theme, nothing copied): pillars with themed toppers, wall panels between them
-- (crystal ledges / pipes + hazard panels / gothic arches + rose windows + banners), falls pouring into
-- a channel at the wall foot (real water / toxic sludge / void), a themed aisle down the middle with
-- inlaid emblems, ground patches, and a big entrance gate. Builds MapParts.<Stage>.Dressing (rebuilt
-- each run) and marks MapParts.<Stage> with EdgeKeep so the set-piece layouts stay out of the channel.
-- _G.SH_DRESS = "Crystal" | "Wasteland" | "Shadow" | "Abyss" | "Candy"
local STAGE = _G.SH_DRESS
local mp = workspace.MapParts[STAGE]
local sf = workspace.Stages[STAGE]
local STUD = "rbxassetid://85966910078391"
local C = Color3.fromRGB
local old = mp:FindFirstChild("Dressing")
if old then
	old:Destroy()
end
local root = Instance.new("Folder")
root.Name = "Dressing"

local fl = mp.Floor:FindFirstChildWhichIsA("BasePart")
local HALF = fl.Size.X / 2
-- (the whole floor: a long stage's floor is split into pieces under the 2048-stud part limit - tools/remap_runs.luau)
local Z0, Z1 = -math.huge, math.huge
for _, p in ipairs(mp.Floor:GetChildren()) do
	if p:IsA("BasePart") then
		Z0 = math.max(Z0, p.Position.Z + p.Size.Z / 2)
		Z1 = math.min(Z1, p.Position.Z - p.Size.Z / 2)
	end
end
local TOPY = 41
for _, p in ipairs(mp.BrickWalls:GetChildren()) do
	if p.Name == "Cap" then
		TOPY = p.Position.Y + p.Size.Y / 2
	end
end
local LEN = Z0 - Z1
local CH = 7 -- channel width at each wall foot
mp:SetAttribute("EdgeKeep", CH + 2)

local rng = Random.new(#STAGE * 7919)
local count = 0
local function part1(parent, size, cf, color, mat, o)
	o = o or {}
	local p = Instance.new("Part")
	p.Anchored = true
	p.CanCollide = o.collide == true
	p.CanQuery, p.CanTouch = o.collide == true, false
	p.CastShadow = o.shadow == true
	p.Size = size
	p.CFrame = cf
	p.Color = color
	p.Material = mat or Enum.Material.SmoothPlastic
	p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
	if o.shape then
		p.Shape = o.shape
	end
	if o.tr then
		p.Transparency = o.tr
	end
	if o.studs then
		for _, f in ipairs(o.studs) do
			local t = Instance.new("Texture")
			t.Texture = STUD
			t.Face = f
			t.StudsPerTileU, t.StudsPerTileV = 1, 1
			t.Transparency = 0.55
			t.Parent = p
		end
	end
	p.Parent = parent
	count += 1
	return p
end
-- a part along the track longer than Roblox's 2048-stud limit (Wasteland / Shadow after tools/remap_runs.luau) is
-- built as several pieces end to end - one long part would be quietly clamped and leave a gap
local function part(parent, size, cf, color, mat, o)
	if size.Z <= 2000 or math.abs(cf.LookVector.Z) < 0.999 then
		return part1(parent, size, cf, color, mat, o)
	end
	local n = math.ceil(size.Z / 2000)
	local seg = size.Z / n
	local first
	for i = 0, n - 1 do
		local off = (i + 0.5) * seg - size.Z / 2
		local p = part1(parent, Vector3.new(size.X, size.Y, seg), cf * CFrame.new(0, 0, off), color, mat, o)
		first = first or p
	end
	return first
end
local function light(p, color, range, bright)
	local l = Instance.new("PointLight")
	l.Color, l.Range, l.Brightness, l.Shadows = color, range or 16, bright or 1.5, false
	l.Parent = p
end
local function emitter(p, props)
	local e = Instance.new("ParticleEmitter")
	for k, v in pairs(props) do
		e[k] = v
	end
	e.Parent = p
	return e
end
local SPARK = "rbxasset://textures/particles/sparkles_main.dds"
local SMOKE = "rbxasset://textures/particles/smoke_main.dds"
local FIRE = "rbxasset://textures/particles/fire_main.dds"
local STREAK = "rbxassetid://107181572552725"

-- keep-out on the floor: nests, the sign, the guardian
local keep = {}
for _, n in ipairs(sf.Nests:GetChildren()) do
	table.insert(keep, { p = n:GetPivot().Position, r = 12 })
end
local sign = sf:FindFirstChild("SpeedSign")
if sign then
	table.insert(keep, { p = sign:GetPivot().Position, r = 8 })
end
local GP = sf:GetAttribute("GuardianPos") or Vector3.zero
table.insert(keep, { p = GP, r = 26 })
local function free(x, z, r)
	for _, k in ipairs(keep) do
		if (Vector3.new(x, 0, z) - k.p * Vector3.new(1, 0, 1)).Magnitude < k.r + r then
			return false
		end
	end
	return true
end

-- ================================================================== THEMES
local T = ({
	Crystal = {
		Stone = C(74, 76, 104),
		Stone2 = C(54, 56, 80),
		Trim = C(160, 170, 215),
		Acc = C(120, 200, 255),
		Glow = C(110, 235, 255),
		Glow2 = C(205, 140, 255),
		Aisle = C(88, 92, 124),
		Border = C(130, 235, 255),
		Liquid = "water",
		LiquidColor = C(90, 200, 255),
		Fall = C(150, 225, 255),
		Patch = { C(80, 84, 112), C(66, 70, 96) },
		StoneMat = Enum.Material.Slate,
	},
	Wasteland = {
		Stone = C(112, 106, 94),
		Stone2 = C(86, 80, 70),
		Trim = C(150, 82, 42),
		Acc = C(250, 200, 40),
		Glow = C(140, 255, 80),
		Glow2 = C(255, 170, 40),
		Aisle = C(58, 58, 62),
		Border = C(250, 205, 40),
		Liquid = "sludge",
		LiquidColor = C(120, 255, 60),
		Fall = C(150, 255, 80),
		Patch = { C(104, 96, 78), C(92, 86, 72) },
		StoneMat = Enum.Material.Concrete,
	},
	Shadow = {
		Stone = C(48, 42, 62),
		Stone2 = C(32, 28, 44),
		Trim = C(205, 165, 75),
		Acc = C(125, 62, 195),
		Glow = C(195, 95, 255),
		Glow2 = C(255, 120, 200),
		Aisle = C(30, 26, 42),
		Border = C(205, 165, 75),
		Liquid = "void",
		LiquidColor = C(120, 45, 210),
		Fall = C(160, 90, 255),
		Patch = { C(42, 36, 56), C(36, 32, 48) },
		StoneMat = Enum.Material.Slate,
	},
	-- a SUNKEN TEMPLE: blue-grey stone, weathered bronze, coral, glowing sea life, a sand road (owner: "Abyss looks
	-- plainer than the other stages")
	Abyss = {
		Stone = C(58, 88, 124),
		Stone2 = C(40, 64, 96),
		Trim = C(196, 160, 92),
		Acc = C(255, 120, 110),
		Glow = C(80, 230, 255),
		Glow2 = C(255, 110, 190),
		Aisle = C(196, 176, 128),
		Border = C(214, 178, 104),
		Liquid = "water",
		LiquidColor = C(80, 190, 255),
		Fall = C(140, 215, 255),
		Patch = { C(80, 84, 112), C(66, 70, 96) },
		StoneMat = Enum.Material.Slate,
	},
	-- CANDY LAND: candy-cane pillars, wafer walls, a chocolate river, a frosting road (owner: "might as well do candy too")
	Candy = {
		Stone = C(255, 236, 244),
		Stone2 = C(240, 150, 190),
		Trim = C(150, 92, 52),
		Acc = C(255, 70, 90),
		Glow = C(255, 120, 200),
		Glow2 = C(120, 230, 255),
		Aisle = C(255, 214, 232),
		Border = C(255, 255, 255),
		Liquid = "choc",
		LiquidColor = C(110, 62, 34),
		Fall = C(150, 88, 48),
		Patch = { C(80, 84, 112), C(66, 70, 96) },
		StoneMat = Enum.Material.SmoothPlastic,
	},
})[STAGE]
assert(T, "no dressing theme for " .. tostring(STAGE))
-- (Abyss pieces) a coral branch: a few chunky segments bending up and out
local function coral(parent, at, h, color)
	local cf = CFrame.new(at)
	for k = 0, 3 do
		local seg = h / 4
		cf = cf * CFrame.Angles(rng:NextNumber(-0.35, 0.35), rng:NextNumber(0, 1), rng:NextNumber(-0.35, 0.35))
		part(
			parent,
			Vector3.new(0.9 - k * 0.12, seg, 0.9 - k * 0.12),
			cf * CFrame.new(0, seg / 2, 0),
			color,
			Enum.Material.SmoothPlastic
		)
		cf = cf * CFrame.new(0, seg, 0)
	end
	return cf
end
-- a starfish lying on the sand: five flat arms round a dot
local function starfish(parent, at, color)
	for k = 0, 4 do
		local a = k / 5 * math.pi * 2
		part(parent, Vector3.new(0.7, 0.14, 2), CFrame.new(at) * CFrame.Angles(0, a, 0) * CFrame.new(0, 0, 0.9), color)
	end
	part(
		parent,
		Vector3.new(1, 0.16, 1),
		CFrame.new(at),
		color,
		Enum.Material.SmoothPlastic,
		{ shape = Enum.PartType.Ball }
	)
end

-- (Candy pieces) a lollipop on a stick: a striped disc
local function lollipop(parent, at, r, c1, c2, facing)
	part(parent, Vector3.new(0.4, r * 1.6, 0.4), CFrame.new(at - Vector3.new(0, r * 0.8 + r, 0)), C(255, 255, 255))
	local cf = CFrame.new(at) * (facing or CFrame.identity)
	part(
		parent,
		Vector3.new(0.5, r * 2, r * 2),
		cf * CFrame.Angles(0, 0, 0),
		c1,
		Enum.Material.SmoothPlastic,
		{ shape = Enum.PartType.Cylinder }
	)
	part(
		parent,
		Vector3.new(0.55, r * 1.4, r * 1.4),
		cf,
		c2,
		Enum.Material.SmoothPlastic,
		{ shape = Enum.PartType.Cylinder }
	)
	part(
		parent,
		Vector3.new(0.6, r * 0.7, r * 0.7),
		cf,
		c1,
		Enum.Material.SmoothPlastic,
		{ shape = Enum.PartType.Cylinder }
	)
end
-- a gumdrop: a rounded sugar lump
local function gumdrop(parent, at, size, color)
	part(
		parent,
		Vector3.new(size, size * 0.8, size),
		CFrame.new(at + Vector3.new(0, size * 0.4, 0)),
		color,
		Enum.Material.SmoothPlastic,
		{ shape = Enum.PartType.Ball }
	)
	part(
		parent,
		Vector3.new(size * 1.05, size * 0.3, size * 1.05),
		CFrame.new(at + Vector3.new(0, size * 0.15, 0)),
		color,
		Enum.Material.SmoothPlastic,
		{ shape = Enum.PartType.Cylinder, tr = 0 }
	)
end
local CANDY = { C(255, 80, 110), C(120, 210, 255), C(255, 210, 60), C(150, 240, 120), C(200, 130, 255) }

-- ground patches: a shade either side of this stage's own floor colour (worn stone, not holes)
T.Patch = { fl.Color:Lerp(Color3.new(1, 1, 1), 0.1), fl.Color:Lerp(Color3.new(0, 0, 0), 0.1) }

local walls = Instance.new("Folder")
walls.Name = "Walls"
walls.Parent = root
local floor = Instance.new("Folder")
floor.Name = "Floor"
floor.Parent = root

-- ================================================================== CHANNELS at the wall feet
for _, s in ipairs({ -1, 1 }) do
	local xin = s * (HALF - CH) -- the channel's inner edge
	part(
		walls,
		Vector3.new(1.4, 1.4, LEN),
		CFrame.new(xin, 0.7, (Z0 + Z1) / 2),
		T.Trim,
		T.StoneMat,
		{ collide = true, studs = { Enum.NormalId.Top } }
	)
	local cx = s * (HALF - CH / 2 + 0.35)
	if T.Liquid == "water" then
		-- real animated water (terrain), shallow: you wade through it
		for z = Z0, Z1 + 1, -1000 do -- (in chunks: very long blocks)
			local zb = math.max(z - 1000, Z1)
			workspace.Terrain:FillBlock(
				CFrame.new(cx, 0.45, (z + zb) / 2),
				Vector3.new(CH - 0.8, 0.9, z - zb),
				Enum.Material.Water
			)
		end
		part(
			walls,
			Vector3.new(CH - 0.8, 0.1, LEN),
			CFrame.new(cx, 0.05, (Z0 + Z1) / 2),
			C(40, 90, 140),
			Enum.Material.Slate
		)
	elseif T.Liquid == "choc" then
		-- a chocolate river: glossy brown, with drifting marshmallows
		local liq = part(
			walls,
			Vector3.new(CH - 0.8, 0.5, LEN),
			CFrame.new(cx, 0.3, (Z0 + Z1) / 2),
			T.LiquidColor,
			Enum.Material.Glass,
			{ tr = 0 }
		)
		liq.Name = "Liquid"
		for z = Z0 - 14, Z1 + 14, -26 do
			part(
				walls,
				Vector3.new(1.6, 1.4, 1.6),
				CFrame.new(cx + rng:NextNumber(-1.2, 1.2), 0.7, z) * CFrame.Angles(0, rng:NextNumber(0, 3), 0),
				C(255, 250, 245),
				Enum.Material.SmoothPlastic,
				{ shape = Enum.PartType.Cylinder }
			)
		end
	else
		local liq = part(
			walls,
			Vector3.new(CH - 0.8, 0.5, LEN),
			CFrame.new(cx, 0.3, (Z0 + Z1) / 2),
			T.LiquidColor,
			Enum.Material.Neon,
			{ tr = 0.15 }
		)
		liq.Name = "Liquid"
		for z = Z0 - 20, Z1 + 20, -40 do -- bubbles rising along it
			local a = part(
				walls,
				Vector3.new(CH - 1, 0.2, 30),
				CFrame.new(cx, 0.6, z),
				T.LiquidColor,
				Enum.Material.Neon,
				{ tr = 1 }
			)
			emitter(a, {
				Texture = SPARK,
				Color = ColorSequence.new(T.Glow),
				LightEmission = 1,
				Rate = 6,
				Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.5), NumberSequenceKeypoint.new(1, 0) }),
				Speed = NumberRange.new(1, 3),
				Lifetime = NumberRange.new(0.6, 1.2),
				EmissionDirection = Enum.NormalId.Top,
			})
		end
	end
end

-- ================================================================== PILLARS + TOPPERS
local PSTEP = 36
local pillarZ = {}
for z = Z0 - 18, Z1 + 10, -PSTEP do
	table.insert(pillarZ, z)
end
local function topper(s, x, z, base)
	local y = base or TOPY -- (sits right on the pillar top)
	if STAGE == "Crystal" then
		for k = 0, 2 do -- a cluster of glowing crystals
			local h = 7 - k * 1.8
			local c = part(
				walls,
				Vector3.new(1.6 - k * 0.2, h, 1.6 - k * 0.2),
				CFrame.new(x + (k - 1) * 1.1, y + h / 2, z + (k % 2) * 0.8)
					* CFrame.Angles(0, k, math.rad((k - 1) * 18)),
				k == 1 and T.Glow2 or T.Glow,
				Enum.Material.Neon
			)
			if k == 0 then
				light(c, T.Glow, 22, 1.4)
			end
		end
	elseif STAGE == "Wasteland" then -- a floodlight on a mast + a warning beacon
		part(walls, Vector3.new(0.8, 6, 0.8), CFrame.new(x, y + 3, z), C(70, 70, 74), Enum.Material.Metal)
		local head = part(
			walls,
			Vector3.new(3.4, 2, 1.6),
			CFrame.new(x, y + 6.4, z) * CFrame.Angles(math.rad(-25), s > 0 and math.pi / 2 or -math.pi / 2, 0),
			C(60, 60, 64),
			Enum.Material.Metal
		)
		local lens = part(
			walls,
			Vector3.new(3, 1.6, 0.2),
			head.CFrame * CFrame.new(0, 0, -0.85),
			C(255, 245, 200),
			Enum.Material.Neon
		)
		light(lens, C(255, 240, 200), 30, 1.2)
		local b = part(
			walls,
			Vector3.new(0.9, 0.9, 0.9),
			CFrame.new(x, y + 7.9, z),
			T.Glow2,
			Enum.Material.Neon,
			{ shape = Enum.PartType.Ball }
		)
		light(b, T.Glow2, 10, 2)
	elseif STAGE == "Candy" then -- a cherry on a swirl of whipped cream
		for k = 0, 2 do
			part(
				walls,
				Vector3.new(3.6 - k * 0.9, 1.2, 3.6 - k * 0.9),
				CFrame.new(x, y + 0.6 + k * 1.1, z) * CFrame.Angles(0, k * 0.6, 0),
				C(255, 252, 248),
				Enum.Material.SmoothPlastic
			)
		end
		local ch = part(
			walls,
			Vector3.new(1.8, 1.8, 1.8),
			CFrame.new(x, y + 4.4, z),
			T.Acc,
			Enum.Material.SmoothPlastic,
			{ shape = Enum.PartType.Ball }
		)
		part(
			walls,
			Vector3.new(0.2, 1.4, 0.2),
			CFrame.new(x + 0.3, y + 5.8, z) * CFrame.Angles(0, 0, 0.4),
			C(90, 150, 60)
		)
		light(ch, C(255, 160, 200), 14, 0.8)
	elseif STAGE == "Abyss" then -- a coral crown with a glowing anemone
		for k = 0, 2 do
			coral(
				walls,
				Vector3.new(x + (k - 1) * 1.2, y, z + (k % 2) * 0.9),
				5 - k,
				k == 1 and T.Acc or C(255, 170, 90)
			)
		end
		local an = part(
			walls,
			Vector3.new(2, 2, 2),
			CFrame.new(x, y + 1, z - 1.2),
			T.Glow2,
			Enum.Material.Neon,
			{ shape = Enum.PartType.Ball }
		)
		light(an, T.Glow, 18, 1.4)
	else -- Shadow: a brazier with purple fire
		part(walls, Vector3.new(1.2, 3, 1.2), CFrame.new(x, y + 1.5, z), T.Trim, Enum.Material.Metal)
		local bowl = part(
			walls,
			Vector3.new(1.2, 4, 4),
			CFrame.new(x, y + 3.4, z) * CFrame.Angles(0, 0, math.rad(90)),
			T.Trim,
			Enum.Material.Metal,
			{ shape = Enum.PartType.Cylinder }
		)
		local f = part(walls, Vector3.new(2.6, 0.4, 2.6), CFrame.new(x, y + 4.1, z), T.Glow, Enum.Material.Neon)
		emitter(f, {
			Texture = FIRE,
			Color = ColorSequence.new(T.Glow, C(90, 30, 160)),
			LightEmission = 1,
			Rate = 22,
			Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 2.2), NumberSequenceKeypoint.new(1, 0) }),
			Speed = NumberRange.new(3, 6),
			Lifetime = NumberRange.new(0.6, 1),
			EmissionDirection = Enum.NormalId.Top,
		})
		light(bowl, T.Glow, 22, 2)
	end
end
for _, z in ipairs(pillarZ) do
	for _, s in ipairs({ -1, 1 }) do
		local x = s * (HALF - 1.5)
		part(
			walls,
			Vector3.new(5, TOPY, 5),
			CFrame.new(x, TOPY / 2, z),
			T.Stone,
			T.StoneMat,
			{ studs = { Enum.NormalId.Left, Enum.NormalId.Right }, shadow = true, collide = true }
		)
		part(walls, Vector3.new(7, 3, 7), CFrame.new(x - s * 0.5, 1.5, z), T.Stone2, T.StoneMat, { collide = true }) -- base
		part(walls, Vector3.new(7, 2, 7), CFrame.new(x - s * 0.5, TOPY - 1, z), T.Stone2, T.StoneMat) -- capital
		for _, y in ipairs({ TOPY * 0.35, TOPY * 0.7 }) do
			part(walls, Vector3.new(5.6, 0.8, 5.6), CFrame.new(x, y, z), T.Trim, Enum.Material.Metal) -- trim bands
		end
		if STAGE == "Crystal" then -- a crystal vein up the pillar face
			part(
				walls,
				Vector3.new(0.3, TOPY * 0.6, 0.6),
				CFrame.new(x - s * 2.6, TOPY * 0.45, z) * CFrame.Angles(math.rad(8), 0, 0),
				T.Glow,
				Enum.Material.Neon
			)
		elseif STAGE == "Wasteland" then -- hazard stripes round the foot
			for k = 0, 3 do
				part(
					walls,
					Vector3.new(5.3, 0.9, 5.3),
					CFrame.new(x, 3.5 + k * 1.8, z),
					k % 2 == 0 and T.Acc or C(30, 30, 30)
				)
			end
		elseif STAGE == "Candy" then -- red candy-cane stripes up the pillar
			for k = 0, math.floor(TOPY / 3) - 1 do
				part(
					walls,
					Vector3.new(5.15, 1.2, 5.15),
					CFrame.new(x, 2 + k * 3, z) * CFrame.Angles(0, 0, math.rad(18)),
					T.Acc,
					Enum.Material.SmoothPlastic
				)
			end
		elseif STAGE == "Abyss" then -- barnacles + a seaweed strand up the pillar
			for _ = 1, 5 do
				part(
					walls,
					Vector3.new(0.9, 0.9, 0.9),
					CFrame.new(x - s * 2.5, rng:NextNumber(3, TOPY * 0.6), z + rng:NextNumber(-1.8, 1.8)),
					C(150, 160, 150),
					Enum.Material.Pebble,
					{ shape = Enum.PartType.Ball }
				)
			end
			for k = 0, 5 do
				part(
					walls,
					Vector3.new(0.3, 3, 0.7),
					CFrame.new(x - s * 2.65, 1.5 + k * 2.8, z + math.sin(k) * 0.7)
						* CFrame.Angles(math.sin(k) * 0.3, 0, 0),
					C(50, 150, 80),
					Enum.Material.Grass
				)
			end
		else -- gold inlay strip + a glowing rune
			part(
				walls,
				Vector3.new(0.3, TOPY * 0.5, 0.8),
				CFrame.new(x - s * 2.6, TOPY * 0.5, z),
				T.Trim,
				Enum.Material.Metal
			)
			part(
				walls,
				Vector3.new(0.3, 1.6, 1.6),
				CFrame.new(x - s * 2.65, TOPY * 0.82, z) * CFrame.Angles(math.rad(45), 0, 0),
				T.Glow,
				Enum.Material.Neon
			)
		end
		topper(s, x, z)
	end
end

-- ================================================================== WALL PANELS between the pillars
local function falls(s, z)
	-- a fall pouring out of a spout high on the wall into the channel
	local x = s * (HALF - 0.6)
	local top = TOPY - 8
	part(walls, Vector3.new(3, 2.4, 7), CFrame.new(x - s * 1.2, top + 1, z), T.Stone2, T.StoneMat) -- spout
	local sheet = part(
		walls,
		Vector3.new(0.6, top, 5.2),
		CFrame.new(x - s * 2.2, top / 2, z),
		T.Fall,
		T.Liquid == "water" and Enum.Material.Glass or Enum.Material.Neon,
		{ tr = T.Liquid == "water" and 0.35 or 0.25 }
	)
	sheet.Name = "Fall"
	emitter(sheet, { -- streaks running down it
		Texture = STREAK,
		Color = ColorSequence.new(Color3.new(1, 1, 1):Lerp(T.Fall, 0.4)),
		LightEmission = 0.6,
		Rate = 30,
		Size = NumberSequence.new(1.6),
		Speed = NumberRange.new(28, 36),
		Lifetime = NumberRange.new(0.6, 0.9),
		EmissionDirection = Enum.NormalId.Bottom,
		SpreadAngle = Vector2.new(0, 10),
		Orientation = Enum.ParticleOrientation.FacingCameraWorldUp,
		Transparency = NumberSequence.new(0.3),
	})
	local foot =
		part(walls, Vector3.new(4, 0.4, 6), CFrame.new(x - s * 3.2, 0.8, z), T.Fall, Enum.Material.Neon, { tr = 1 })
	emitter(foot, { -- splash / mist where it lands
		Texture = SMOKE,
		Color = ColorSequence.new(Color3.new(1, 1, 1):Lerp(T.Fall, 0.5)),
		Rate = 8,
		Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 1.5), NumberSequenceKeypoint.new(1, 4) }),
		Transparency = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.5), NumberSequenceKeypoint.new(1, 1) }),
		Speed = NumberRange.new(2, 4),
		Lifetime = NumberRange.new(0.8, 1.4),
		EmissionDirection = Enum.NormalId.Top,
		SpreadAngle = Vector2.new(60, 60),
	})
	if T.Liquid ~= "water" then
		light(sheet, T.Fall, 18, 1.2)
	end
end

local function panelCrystal(s, za, zb)
	-- stepped rock ledges sticking out of the wall, crystal shards growing on them, a glowing vein
	local x = s * HALF
	local n = rng:NextInteger(3, 5)
	for k = 1, n do
		local w = rng:NextNumber(5, 12)
		local d = rng:NextNumber(1.5, 3.5)
		local y = rng:NextNumber(4, TOPY - 6)
		local z = rng:NextNumber(za - 4, zb + 4)
		part(
			walls,
			Vector3.new(d * 2, rng:NextNumber(1.5, 3), w),
			CFrame.new(x - s * d * 0.5, y, z),
			T.Stone2,
			T.StoneMat,
			{ studs = { Enum.NormalId.Top } }
		)
		for j = 1, rng:NextInteger(1, 3) do
			local h = rng:NextNumber(1.5, 3.5)
			part(
				walls,
				Vector3.new(0.7, h, 0.7),
				CFrame.new(x - s * rng:NextNumber(0.5, d), y + 1 + h / 2, z + rng:NextNumber(-w / 3, w / 3))
					* CFrame.Angles(rng:NextNumber(-0.4, 0.4), rng:NextNumber(0, 3), rng:NextNumber(-0.4, 0.4)),
				j % 2 == 0 and T.Glow2 or T.Glow,
				Enum.Material.Neon
			)
		end
	end
	-- a zig-zag vein across the panel
	local y = rng:NextNumber(8, 20)
	for k = 0, 3 do
		local z = za - 3 - k * (za - zb - 6) / 4
		part(
			walls,
			Vector3.new(0.3, 0.5, (za - zb - 6) / 4 + 0.6),
			CFrame.new(x - s * 0.15, y + (k % 2 == 0 and 2 or -2), z - (za - zb - 6) / 8)
				* CFrame.Angles(math.rad(k % 2 == 0 and -25 or 25), 0, 0),
			T.Glow,
			Enum.Material.Neon
		)
	end
end

local function panelWasteland(s, za, zb)
	local x = s * HALF
	-- corrugated rusty sheets
	local w = za - zb - 6
	for k = 0, math.floor(w / 1.2) do
		local z = za - 3 - k * 1.2
		part(
			walls,
			Vector3.new(0.4, 14, 0.6),
			CFrame.new(x - s * 0.2, 9, z),
			k % 2 == 0 and T.Trim or C(120, 66, 36),
			Enum.Material.CorrodedMetal
		)
	end
	-- a hazard sign (diamond, black trefoil-ish mark: three dark wedges round a dot)
	local zc = (za + zb) / 2
	part(walls, Vector3.new(0.3, 5, 5), CFrame.new(x - s * 0.6, 24, zc) * CFrame.Angles(math.rad(45), 0, 0), T.Acc)
	part(
		walls,
		Vector3.new(0.3, 4.2, 4.2),
		CFrame.new(x - s * 0.7, 24, zc) * CFrame.Angles(math.rad(45), 0, 0),
		C(30, 30, 30),
		Enum.Material.SmoothPlastic,
		{ tr = 0 }
	)
	part(walls, Vector3.new(0.3, 3.6, 3.6), CFrame.new(x - s * 0.8, 24, zc) * CFrame.Angles(math.rad(45), 0, 0), T.Acc)
	part(
		walls,
		Vector3.new(0.3, 0.9, 0.9),
		CFrame.new(x - s * 0.9, 24, zc),
		C(30, 30, 30),
		Enum.Material.SmoothPlastic,
		{ shape = Enum.PartType.Block }
	)
	for k = 0, 2 do
		local a = k / 3 * math.pi * 2
		part(
			walls,
			Vector3.new(0.3, 1.1, 0.9),
			CFrame.new(x - s * 0.9, 24 + math.cos(a) * 1.05, zc + math.sin(a) * 1.05) * CFrame.Angles(-a, 0, 0),
			C(30, 30, 30)
		)
	end
	-- a warning lamp + a broken vent grille
	local lamp = part(walls, Vector3.new(0.8, 1, 1), CFrame.new(x - s * 0.6, 30, zc), T.Glow2, Enum.Material.Neon)
	light(lamp, T.Glow2, 12, 1.5)
	part(walls, Vector3.new(0.6, 4, 6), CFrame.new(x - s * 0.4, 20, za - 5), C(60, 60, 64), Enum.Material.DiamondPlate)
end

local function panelShadow(s, za, zb)
	local x = s * HALF
	local zc = (za + zb) / 2
	local half = (za - zb) / 2 - 4
	-- a gothic arch recess: two slim columns, a pointed arch, dark inside
	part(
		walls,
		Vector3.new(0.4, 26, half * 2),
		CFrame.new(x - s * 0.15, 13, zc),
		C(16, 12, 24),
		Enum.Material.SmoothPlastic
	) -- the dark recess
	for _, d in ipairs({ -1, 1 }) do
		part(walls, Vector3.new(1.6, 26, 1.6), CFrame.new(x - s * 0.8, 13, zc + d * half), T.Stone, T.StoneMat)
		for k = 0, 5 do -- the arch rising to a point
			local t = k / 5
			local zz = zc + d * half * (1 - t)
			local yy = 26 + math.sin(t * math.pi / 2) * 8
			part(
				walls,
				Vector3.new(1.6, 1.6, 2.2),
				CFrame.new(x - s * 0.8, yy, zz) * CFrame.Angles(math.rad(d * (20 + t * 40)), 0, 0),
				k % 2 == 0 and T.Stone or T.Trim,
				T.StoneMat
			)
		end
	end
	-- a rose window of coloured glass high in the arch
	local rc = CFrame.new(x - s * 0.5, 27, zc)
	part(
		walls,
		Vector3.new(0.5, 7, 7),
		rc * CFrame.Angles(0, 0, math.rad(90)),
		T.Trim,
		Enum.Material.Metal,
		{ shape = Enum.PartType.Cylinder }
	)
	local cols = { T.Glow, T.Glow2, C(80, 120, 255), T.Glow2 }
	for k = 0, 7 do
		local a = k / 8 * math.pi * 2
		part(
			walls,
			Vector3.new(0.6, 1.4, 1.4),
			rc * CFrame.new(-s * 0.1, math.cos(a) * 2.1, math.sin(a) * 2.1),
			cols[k % 4 + 1],
			Enum.Material.Neon
		)
	end
	part(walls, Vector3.new(0.7, 1.3, 1.3), rc * CFrame.new(-s * 0.15, 0, 0), C(255, 220, 120), Enum.Material.Neon)
	-- a banner hanging in front of the recess, gold trim + emblem
	local b =
		part(walls, Vector3.new(0.3, 12, 5), CFrame.new(x - s * 1.4, 13, zc), C(86, 32, 140), Enum.Material.Fabric)
	part(walls, Vector3.new(0.35, 0.6, 5.4), b.CFrame * CFrame.new(0, 6, 0), T.Trim, Enum.Material.Metal)
	for _, d in ipairs({ -1, 1 }) do -- the swallow-tail end
		part(
			walls,
			Vector3.new(0.3, 2.2, 2.4),
			b.CFrame * CFrame.new(0, -6.6, d * 1.3) * CFrame.Angles(math.rad(d * 20), 0, 0),
			C(86, 32, 140),
			Enum.Material.Fabric
		)
	end
	part(
		walls,
		Vector3.new(0.4, 2.4, 2.4),
		b.CFrame * CFrame.new(-s * 0.05, 1, 0) * CFrame.Angles(math.rad(45), 0, 0),
		T.Trim,
		Enum.Material.Metal
	)
	part(
		walls,
		Vector3.new(0.45, 1.2, 1.2),
		b.CFrame * CFrame.new(-s * 0.1, 1, 0) * CFrame.Angles(math.rad(45), 0, 0),
		T.Glow,
		Enum.Material.Neon
	)
end

local function panelCandy(s, za, zb)
	-- a wafer wall: stacked biscuit strips with cream between, a big lollipop, gumdrops on a shelf
	local x = s * HALF
	local zc = (za + zb) / 2
	local w = za - zb - 6
	for k = 0, 7 do
		part(
			walls,
			Vector3.new(0.5, 1.6, w),
			CFrame.new(x - s * 0.3, 4 + k * 2.4, zc),
			C(214, 160, 92),
			Enum.Material.SmoothPlastic
		)
		part(walls, Vector3.new(0.45, 0.8, w), CFrame.new(x - s * 0.28, 5.2 + k * 2.4, zc), C(255, 240, 230))
	end
	for k = 0, math.floor(w / 3) do -- the wafer grid
		part(walls, Vector3.new(0.55, 18.4, 0.25), CFrame.new(x - s * 0.32, 12.6, za - 3 - k * 3), C(186, 132, 70))
	end
	local c = CANDY[rng:NextInteger(1, #CANDY)]
	lollipop(walls, Vector3.new(x - s * 1, 29, zc), 4, c, C(255, 255, 255), CFrame.Angles(0, 0, 0))
	-- a frosting drip along the wall top
	for k = 0, math.floor(w / 2) do
		part(
			walls,
			Vector3.new(0.6, rng:NextNumber(1, 3.2), 1.6),
			CFrame.new(x - s * 0.3, TOPY - 3, za - 3 - k * 2),
			C(255, 150, 200)
		)
	end
	-- a shelf of gumdrops
	part(walls, Vector3.new(2.4, 0.5, w * 0.6), CFrame.new(x - s * 1.4, 21, zc), T.Trim, Enum.Material.Wood)
	for k = 0, 3 do
		gumdrop(walls, Vector3.new(x - s * 1.5, 21.25, zc - w * 0.25 + k * w * 0.17), 1.4, CANDY[(k % #CANDY) + 1])
	end
end

local function panelAbyss(s, za, zb)
	-- sunken ruins: a big porthole glowing from inside, kelp rising from the channel, barnacle clusters
	local x = s * HALF
	local zc = (za + zb) / 2
	local pc = CFrame.new(x - s * 0.4, 22, zc)
	part(
		walls,
		Vector3.new(0.8, 11, 11),
		pc * CFrame.Angles(0, 0, math.rad(90)),
		T.Trim,
		Enum.Material.Metal,
		{ shape = Enum.PartType.Cylinder }
	)
	local glass = part(
		walls,
		Vector3.new(0.9, 8.6, 8.6),
		pc * CFrame.new(-s * 0.1, 0, 0) * CFrame.Angles(0, 0, math.rad(90)),
		T.Glow,
		Enum.Material.Glass,
		{ shape = Enum.PartType.Cylinder, tr = 0.25 }
	)
	light(glass, T.Glow, 16, 1)
	for k = 0, 7 do -- the bolts round the rim
		local a = k / 8 * math.pi * 2
		part(
			walls,
			Vector3.new(1, 0.7, 0.7),
			pc * CFrame.new(-s * 0.4, math.cos(a) * 4.9, math.sin(a) * 4.9),
			C(120, 100, 60),
			Enum.Material.Metal
		)
	end
	for k = 1, rng:NextInteger(3, 5) do -- kelp
		local z = rng:NextNumber(zb + 4, za - 4)
		local h = rng:NextNumber(8, 18)
		for j = 0, math.floor(h / 2.5) do
			part(
				walls,
				Vector3.new(0.4, 2.6, 1.1),
				CFrame.new(x - s * rng:NextNumber(1.5, 4), 1.3 + j * 2.5, z + math.sin(j * 0.9 + k) * 0.8)
					* CFrame.Angles(math.sin(j + k) * 0.25, 0, 0),
				j % 2 == 0 and C(50, 150, 80) or C(70, 175, 95),
				Enum.Material.Grass
			)
		end
	end
	for _ = 1, 6 do -- a barnacle crust
		part(
			walls,
			Vector3.new(1.1, 1.1, 1.1),
			CFrame.new(x - s * 0.4, rng:NextNumber(8, 14), zc + rng:NextNumber(-8, 8)),
			C(160, 165, 150),
			Enum.Material.Pebble,
			{ shape = Enum.PartType.Ball }
		)
	end
end

for i = 1, #pillarZ - 1 do
	local za, zb = pillarZ[i], pillarZ[i + 1]
	for _, s in ipairs({ -1, 1 }) do
		if i % 2 == (s > 0 and 1 or 0) then
			falls(s, (za + zb) / 2) -- every other bay has a fall (alternating sides)
			if STAGE == "Wasteland" then
				panelWasteland(s, za, zb)
			end
		elseif STAGE == "Crystal" then
			panelCrystal(s, za, zb)
		elseif STAGE == "Wasteland" then
			panelWasteland(s, za, zb)
		elseif STAGE == "Abyss" then
			panelAbyss(s, za, zb)
		elseif STAGE == "Candy" then
			panelCandy(s, za, zb)
		else
			panelShadow(s, za, zb)
		end
	end
end
if STAGE == "Wasteland" then -- two long pipes running the whole wall, on brackets at the pillars
	for _, s in ipairs({ -1, 1 }) do
		for _, y in ipairs({ 6, 17 }) do
			part(
				walls,
				Vector3.new(LEN, 1.6, 1.6),
				CFrame.new(s * (HALF - 3.4), y, (Z0 + Z1) / 2) * CFrame.Angles(0, math.rad(90), 0),
				y > 10 and C(90, 92, 96) or T.Trim,
				Enum.Material.Metal,
				{ shape = Enum.PartType.Cylinder }
			)
		end
	end
end
if STAGE == "Crystal" or STAGE == "Shadow" then -- hanging chains / crystal strands from the wall tops
	for _, z in ipairs(pillarZ) do
		for _, s in ipairs({ -1, 1 }) do
			local zz = z - PSTEP / 2
			local L = rng:NextNumber(6, 12)
			for k = 0, math.floor(L / 1.2) do
				part(
					walls,
					Vector3.new(0.35, 1.1, 0.35),
					CFrame.new(s * (HALF - 3.2), TOPY - 0.6 - k * 1.2, zz + 3) * CFrame.Angles(0, k * 0.8, 0),
					STAGE == "Crystal" and T.Glow or C(60, 56, 70),
					STAGE == "Crystal" and Enum.Material.Neon or Enum.Material.Metal
				)
			end
			if STAGE == "Shadow" then -- a lantern on the end of the chain
				local lt = part(
					walls,
					Vector3.new(1.4, 1.8, 1.4),
					CFrame.new(s * (HALF - 3.2), TOPY - 2 - L, zz + 3),
					T.Glow,
					Enum.Material.Neon
				)
				part(walls, Vector3.new(1.8, 0.4, 1.8), lt.CFrame * CFrame.new(0, 1.1, 0), T.Trim, Enum.Material.Metal)
				light(lt, T.Glow, 12, 1.3)
			end
		end
	end
end

-- ================================================================== THE AISLE + floor detail
local AW = 26
local zc = (Z0 + Z1) / 2
part(
	floor,
	Vector3.new(AW, 0.12, LEN - 4),
	CFrame.new(0, 0.06, zc),
	T.Aisle,
	STAGE == "Wasteland" and Enum.Material.Asphalt
		or STAGE == "Abyss" and Enum.Material.Sand
		or STAGE == "Candy" and Enum.Material.SmoothPlastic
		or Enum.Material.Marble
)
for _, s in ipairs({ -1, 1 }) do
	part(
		floor,
		Vector3.new(1, 0.16, LEN - 4),
		CFrame.new(s * (AW / 2 + 0.5), 0.08, zc),
		T.Border,
		STAGE == "Crystal" and Enum.Material.Neon or Enum.Material.Metal
	)
	if STAGE == "Shadow" then
		part(
			floor,
			Vector3.new(0.4, 0.18, LEN - 4),
			CFrame.new(s * (AW / 2 - 1.2), 0.09, zc),
			T.Glow,
			Enum.Material.Neon
		)
	end
end
local function emblem(z)
	local cf = CFrame.new(0, 0.14, z)
	if STAGE == "Crystal" then -- a glowing eight-point star on a pale disc
		part(
			floor,
			Vector3.new(0.1, 16, 16),
			cf * CFrame.Angles(0, 0, math.rad(90)),
			C(150, 160, 200),
			Enum.Material.Marble,
			{ shape = Enum.PartType.Cylinder }
		)
		for k = 0, 7 do
			local a = k / 8 * math.pi
			part(
				floor,
				Vector3.new(1.4, 0.1, k % 2 == 0 and 14 or 9),
				cf * CFrame.new(0, 0.04, 0) * CFrame.Angles(0, a, 0),
				k % 2 == 0 and T.Glow or T.Glow2,
				Enum.Material.Neon
			)
		end
	elseif STAGE == "Wasteland" then -- a manhole cover + hazard chevrons across the road
		part(
			floor,
			Vector3.new(0.1, 6, 6),
			cf * CFrame.Angles(0, 0, math.rad(90)),
			C(70, 72, 76),
			Enum.Material.DiamondPlate,
			{ shape = Enum.PartType.Cylinder }
		)
		part(
			floor,
			Vector3.new(0.12, 6.6, 6.6),
			cf * CFrame.new(0, -0.01, 0) * CFrame.Angles(0, 0, math.rad(90)),
			C(40, 40, 42),
			Enum.Material.Metal,
			{ shape = Enum.PartType.Cylinder }
		)
		for k = -3, 3 do
			part(
				floor,
				Vector3.new(2.6, 0.1, 1),
				cf * CFrame.new(k * 3.4, 0.02, 9) * CFrame.Angles(0, math.rad(35), 0),
				T.Acc
			)
		end
		-- cracks
		for k = 1, 3 do
			part(
				floor,
				Vector3.new(rng:NextNumber(3, 7), 0.1, 0.25),
				cf
					* CFrame.new(rng:NextNumber(-10, 10), 0.01, rng:NextNumber(-14, -4))
					* CFrame.Angles(0, rng:NextNumber(0, 3), 0),
				C(30, 30, 32)
			)
		end
	elseif STAGE == "Candy" then -- a giant peppermint: white disc, red swirl wedges
		part(
			floor,
			Vector3.new(0.1, 17, 17),
			cf * CFrame.Angles(0, 0, math.rad(90)),
			C(255, 255, 255),
			Enum.Material.SmoothPlastic,
			{ shape = Enum.PartType.Cylinder }
		)
		for k = 0, 5 do
			local a = k / 6 * math.pi * 2
			part(
				floor,
				Vector3.new(2.4, 0.1, 7.6),
				cf
					* CFrame.new(0, 0.04, 0)
					* CFrame.Angles(0, a, 0)
					* CFrame.new(0.9, 0, 3.6)
					* CFrame.Angles(0, 0.35, 0),
				T.Acc
			)
		end
		part(
			floor,
			Vector3.new(0.12, 3, 3),
			cf * CFrame.new(0, 0.05, 0) * CFrame.Angles(0, 0, math.rad(90)),
			T.Acc,
			Enum.Material.SmoothPlastic,
			{ shape = Enum.PartType.Cylinder }
		)
	elseif STAGE == "Abyss" then -- a mosaic: a bronze ring, deep-blue tiles, a glowing trident
		part(
			floor,
			Vector3.new(0.1, 18, 18),
			cf * CFrame.Angles(0, 0, math.rad(90)),
			T.Trim,
			Enum.Material.Metal,
			{ shape = Enum.PartType.Cylinder }
		)
		part(
			floor,
			Vector3.new(0.12, 16.2, 16.2),
			cf * CFrame.new(0, 0.01, 0) * CFrame.Angles(0, 0, math.rad(90)),
			C(36, 70, 120),
			Enum.Material.Slate,
			{ shape = Enum.PartType.Cylinder }
		)
		part(floor, Vector3.new(1.1, 0.1, 12), cf * CFrame.new(0, 0.05, 1), T.Glow, Enum.Material.Neon) -- the shaft
		part(floor, Vector3.new(7, 0.1, 1.1), cf * CFrame.new(0, 0.05, -4), T.Glow, Enum.Material.Neon) -- the crossbar
		for _, d in ipairs({ -3, 0, 3 }) do -- the three prongs
			part(floor, Vector3.new(1.1, 0.1, 3.4), cf * CFrame.new(d, 0.05, -5.6), T.Glow, Enum.Material.Neon)
		end
		for k = 0, 11 do -- shells round the rim
			local a = k / 12 * math.pi * 2
			part(
				floor,
				Vector3.new(0.9, 0.1, 0.9),
				cf * CFrame.new(math.cos(a) * 7.4, 0.05, math.sin(a) * 7.4),
				T.Glow2,
				Enum.Material.Neon
			)
		end
	else -- a rune circle: a gold ring, a glowing star, runes round it
		part(
			floor,
			Vector3.new(0.1, 18, 18),
			cf * CFrame.Angles(0, 0, math.rad(90)),
			T.Trim,
			Enum.Material.Metal,
			{ shape = Enum.PartType.Cylinder }
		)
		part(
			floor,
			Vector3.new(0.12, 16.4, 16.4),
			cf * CFrame.new(0, 0.01, 0) * CFrame.Angles(0, 0, math.rad(90)),
			C(22, 18, 32),
			Enum.Material.Marble,
			{ shape = Enum.PartType.Cylinder }
		)
		for k = 0, 4 do
			local a = k / 5 * math.pi * 2
			part(
				floor,
				Vector3.new(0.9, 0.1, 13),
				cf * CFrame.new(0, 0.05, 0) * CFrame.Angles(0, a + math.pi / 10, 0) * CFrame.new(0, 0, 0),
				T.Glow,
				Enum.Material.Neon
			)
		end
		for k = 0, 11 do
			local a = k / 12 * math.pi * 2
			part(
				floor,
				Vector3.new(0.8, 0.1, 0.8),
				cf * CFrame.new(math.cos(a) * 7.4, 0.05, math.sin(a) * 7.4) * CFrame.Angles(0, a, 0),
				T.Glow2,
				Enum.Material.Neon
			)
		end
	end
end
for z = Z0 - 30, Z1 + 30, -60 do
	if free(0, z, 10) then
		emblem(z)
	end
end
-- tile seams across the aisle (it reads as laid stone / road slabs)
for z = Z0 - 6, Z1 + 6, -12 do
	part(
		floor,
		Vector3.new(AW - 1, 0.13, 0.25),
		CFrame.new(0, 0.065, z),
		STAGE == "Crystal" and T.Glow or Color3.new(0, 0, 0):Lerp(T.Aisle, 0.5),
		STAGE == "Crystal" and Enum.Material.Neon or Enum.Material.SmoothPlastic,
		{ tr = STAGE == "Crystal" and 0.4 or 0 }
	)
end
-- ground patches on the open floor either side (breaks up the flat floor; never under nests/guardian)
for k = 1, math.floor(LEN / 9) do
	local s = k % 2 == 0 and -1 or 1
	local x = s * rng:NextNumber(AW / 2 + 6, HALF - CH - 6)
	local z = rng:NextNumber(Z1 + 6, Z0 - 6)
	local w = rng:NextNumber(6, 14)
	if free(x, z, w / 2) then
		part(
			floor,
			Vector3.new(w, 0.1, rng:NextNumber(6, 14)),
			CFrame.new(x, 0.05, z) * CFrame.Angles(0, rng:NextInteger(0, 3) * math.pi / 2, 0),
			T.Patch[k % 2 + 1],
			T.StoneMat
		)
		if STAGE == "Crystal" and k % 3 == 0 then
			part(
				floor,
				Vector3.new(0.8, rng:NextNumber(1.5, 3), 0.8),
				CFrame.new(x, 1, z) * CFrame.Angles(0.3, k, 0.2),
				T.Glow,
				Enum.Material.Neon
			)
		elseif STAGE == "Wasteland" and k % 3 == 0 then
			part(
				floor,
				Vector3.new(w * 0.6, 0.12, w * 0.4),
				CFrame.new(x, 0.08, z),
				T.LiquidColor,
				Enum.Material.Neon,
				{ tr = 0.3 }
			) -- a toxic puddle
		elseif STAGE == "Candy" and k % 2 == 0 then
			for _ = 1, 6 do -- sprinkles
				part(
					floor,
					Vector3.new(0.3, 0.14, 1),
					CFrame.new(x + rng:NextNumber(-w / 3, w / 3), 0.14, z + rng:NextNumber(-w / 3, w / 3))
						* CFrame.Angles(0, rng:NextNumber(0, 3), 0),
					CANDY[rng:NextInteger(1, #CANDY)]
				)
			end
			if k % 4 == 0 then
				gumdrop(floor, Vector3.new(x, 0.1, z), rng:NextNumber(1.6, 2.6), CANDY[rng:NextInteger(1, #CANDY)])
			end
		elseif STAGE == "Abyss" and k % 2 == 0 then
			starfish(
				floor,
				Vector3.new(x + rng:NextNumber(-2, 2), 0.18, z + rng:NextNumber(-2, 2)),
				k % 4 == 0 and T.Acc or C(255, 170, 90)
			)
			if k % 4 == 2 then
				coral(floor, Vector3.new(x, 0.1, z), rng:NextNumber(2.5, 4), T.Glow2)
			end
		elseif STAGE == "Shadow" and k % 3 == 0 then
			part(
				floor,
				Vector3.new(1.2, 0.12, 1.2),
				CFrame.new(x, 0.08, z) * CFrame.Angles(0, 0.78, 0),
				T.Glow,
				Enum.Material.Neon
			) -- a rune stone
		end
	end
end

-- ================================================================== THE ENTRANCE GATE
local gate = Instance.new("Folder")
gate.Name = "Gate"
gate.Parent = root
local gz = Z0 - 4
local GH = TOPY + 14
for _, s in ipairs({ -1, 1 }) do
	local x = s * (HALF - 6)
	part(
		gate,
		Vector3.new(12, GH, 8),
		CFrame.new(x, GH / 2, gz),
		T.Stone,
		T.StoneMat,
		{ studs = { Enum.NormalId.Front, Enum.NormalId.Back }, shadow = true, collide = true }
	)
	part(gate, Vector3.new(14, 3, 10), CFrame.new(x, GH + 1.5, gz), T.Stone2, T.StoneMat)
	part(gate, Vector3.new(12.6, 1.2, 8.6), CFrame.new(x, GH * 0.5, gz), T.Trim, Enum.Material.Metal)
	topper(s, x, gz, GH + 3)
end
-- the lintel high over the whole stage
part(
	gate,
	Vector3.new(HALF * 2 - 12, 5, 6),
	CFrame.new(0, GH - 2.5, gz),
	T.Stone2,
	T.StoneMat,
	{ studs = { Enum.NormalId.Front, Enum.NormalId.Back }, shadow = true }
)
part(gate, Vector3.new(HALF * 2 - 12, 0.8, 6.4), CFrame.new(0, GH - 5.4, gz), T.Trim, Enum.Material.Metal)
if STAGE == "Crystal" then -- a great crystal crowning the gate + a row of glowing shards under the lintel
	for k = 0, 4 do
		local h = 14 - math.abs(k - 2) * 3.5
		part(
			gate,
			Vector3.new(2.6, h, 2.6),
			CFrame.new((k - 2) * 2.6, GH + h / 2, gz) * CFrame.Angles(0, 0.78, math.rad((k - 2) * 8)),
			k % 2 == 0 and T.Glow or T.Glow2,
			Enum.Material.Neon
		)
	end
	for x = -HALF + 16, HALF - 16, 8 do
		part(
			gate,
			Vector3.new(1, rng:NextNumber(2, 4), 1),
			CFrame.new(x, GH - 7, gz) * CFrame.Angles(math.pi, rng:NextNumber(0, 3), 0),
			T.Glow,
			Enum.Material.Neon
		)
	end
elseif STAGE == "Wasteland" then -- a gantry: hazard-striped beam, hanging lamps, a big trefoil sign
	for x = -HALF + 14, HALF - 14, 4 do
		part(
			gate,
			Vector3.new(4, 1.2, 6.5),
			CFrame.new(x, GH - 7, gz),
			(math.floor(x / 4) % 2 == 0) and T.Acc or C(30, 30, 30)
		)
	end
	for x = -HALF + 24, HALF - 24, 24 do
		part(gate, Vector3.new(0.3, 4, 0.3), CFrame.new(x, GH - 9.5, gz), C(40, 40, 40), Enum.Material.Metal)
		local l = part(gate, Vector3.new(2, 1, 2), CFrame.new(x, GH - 12, gz), C(255, 240, 200), Enum.Material.Neon)
		light(l, C(255, 240, 200), 26, 1.2)
	end
	part(gate, Vector3.new(16, 16, 1), CFrame.new(0, GH + 6, gz) * CFrame.Angles(0, 0, math.rad(45)), T.Acc)
	part(gate, Vector3.new(3, 3, 1.2), CFrame.new(0, GH + 6, gz), C(30, 30, 30))
	for k = 0, 2 do
		local a = k / 3 * math.pi * 2
		part(
			gate,
			Vector3.new(4, 5, 1.2),
			CFrame.new(math.sin(a) * 4, GH + 6 + math.cos(a) * 4, gz) * CFrame.Angles(0, 0, -a),
			C(30, 30, 30)
		)
	end
elseif STAGE == "Candy" then -- frosting drips off the lintel, a row of lollipops on top, a big wrapped sweet
	for x = -HALF + 14, HALF - 14, 3 do
		part(gate, Vector3.new(2.6, rng:NextNumber(1.5, 4.5), 6.6), CFrame.new(x, GH - 6, gz), C(255, 150, 200))
	end
	for x = -HALF + 18, HALF - 18, 12 do
		lollipop(
			gate,
			Vector3.new(x, GH + 8, gz),
			3,
			CANDY[(math.floor(x / 12) % #CANDY) + 1],
			C(255, 255, 255),
			CFrame.Angles(0, math.rad(90), 0)
		)
	end
	local sweet = part(
		gate,
		Vector3.new(6, 6, 9),
		CFrame.new(0, GH + 7, gz) * CFrame.Angles(0, math.rad(90), 0),
		T.Acc,
		Enum.Material.SmoothPlastic,
		{ shape = Enum.PartType.Ball }
	)
	for _, d in ipairs({ -1, 1 }) do -- the twisted wrapper ends
		part(
			gate,
			Vector3.new(3.4, 4, 1),
			CFrame.new(d * 6.4, GH + 7, gz) * CFrame.Angles(0, 0, math.rad(d * 20)),
			C(255, 210, 60)
		)
	end
	light(sweet, C(255, 150, 190), 30, 1)
elseif STAGE == "Abyss" then -- a coral crown on the lintel, a hanging anchor, seaweed curtains
	for x = -HALF + 14, HALF - 14, 7 do
		coral(gate, Vector3.new(x, GH, gz), rng:NextNumber(4, 9), (math.floor(x / 7) % 2 == 0) and T.Acc or T.Glow2)
	end
	local ac = CFrame.new(0, GH - 14, gz)
	part(gate, Vector3.new(0.5, 8, 0.5), CFrame.new(0, GH - 9, gz), C(70, 70, 76), Enum.Material.Metal) -- chain
	part(gate, Vector3.new(1.2, 9, 1.2), ac, T.Trim, Enum.Material.Metal) -- shank
	part(gate, Vector3.new(6, 1.1, 1.1), ac * CFrame.new(0, 3.2, 0), T.Trim, Enum.Material.Metal) -- stock
	part(
		gate,
		Vector3.new(2.6, 0.6, 2.6),
		ac * CFrame.new(0, 5, 0) * CFrame.Angles(0, 0, math.rad(90)),
		T.Trim,
		Enum.Material.Metal,
		{ shape = Enum.PartType.Cylinder }
	) -- ring
	for _, d in ipairs({ -1, 1 }) do -- the curved arms + flukes
		part(
			gate,
			Vector3.new(4.4, 1.1, 1.1),
			ac * CFrame.new(d * 2, -4.2, 0) * CFrame.Angles(0, 0, math.rad(d * 25)),
			T.Trim,
			Enum.Material.Metal
		)
		part(
			gate,
			Vector3.new(1.8, 2.2, 1.2),
			ac * CFrame.new(d * 4.2, -3.2, 0) * CFrame.Angles(0, 0, math.rad(d * -30)),
			T.Trim,
			Enum.Material.Metal
		)
	end
	for x = -HALF + 16, HALF - 16, 5 do -- seaweed hanging from the lintel
		for j = 0, rng:NextInteger(2, 4) do
			part(
				gate,
				Vector3.new(0.4, 2.4, 1),
				CFrame.new(x, GH - 7 - j * 2.3, gz + 2.8) * CFrame.Angles(math.sin(j + x) * 0.2, 0, 0),
				C(50, 150, 80),
				Enum.Material.Grass
			)
		end
	end
else -- Shadow: a pointed arch rising from the lintel, a rose window, two hanging banners
	for _, d in ipairs({ -1, 1 }) do
		for k = 0, 7 do
			local t = k / 7
			part(
				gate,
				Vector3.new(3.2, 3.2, 6),
				CFrame.new(d * 22 * (1 - t), GH + math.sin(t * math.pi / 2) * 16, gz)
					* CFrame.Angles(0, 0, math.rad(-d * (15 + t * 50))),
				k % 2 == 0 and T.Stone or T.Trim,
				T.StoneMat
			)
		end
	end
	local rc = CFrame.new(0, GH + 7, gz)
	part(
		gate,
		Vector3.new(1, 13, 13),
		rc * CFrame.Angles(0, math.rad(90), 0),
		T.Trim,
		Enum.Material.Metal,
		{ shape = Enum.PartType.Cylinder }
	)
	local cols = { T.Glow, T.Glow2, C(80, 120, 255), T.Glow2 }
	for k = 0, 11 do
		local a = k / 12 * math.pi * 2
		part(
			gate,
			Vector3.new(2, 2, 1.2),
			rc * CFrame.new(math.cos(a) * 4.2, math.sin(a) * 4.2, 0),
			cols[k % 4 + 1],
			Enum.Material.Neon
		)
	end
	local core = part(gate, Vector3.new(2.6, 2.6, 1.3), rc, C(255, 220, 120), Enum.Material.Neon)
	light(core, T.Glow, 40, 2)
	for _, d in ipairs({ -1, 1 }) do
		local b = part(
			gate,
			Vector3.new(7, 18, 0.4),
			CFrame.new(d * 40, GH - 14, gz - 3.4),
			C(86, 32, 140),
			Enum.Material.Fabric
		)
		part(gate, Vector3.new(7.4, 0.8, 0.5), b.CFrame * CFrame.new(0, 9, 0), T.Trim, Enum.Material.Metal)
		part(
			gate,
			Vector3.new(3, 3, 0.5),
			b.CFrame * CFrame.new(0, 2, -0.05) * CFrame.Angles(0, 0, math.rad(45)),
			T.Trim,
			Enum.Material.Metal
		)
		part(
			gate,
			Vector3.new(1.6, 1.6, 0.55),
			b.CFrame * CFrame.new(0, 2, -0.1) * CFrame.Angles(0, 0, math.rad(45)),
			T.Glow,
			Enum.Material.Neon
		)
	end
end

root.Parent = mp
return STAGE .. ": dressed with " .. count .. " parts"
