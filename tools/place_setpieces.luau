--!nocheck
-- STAGE SET PIECES (Edit mode): instead of props sprinkled along the walls, each stage gets designed
-- vignettes (a junkyard, a graveyard, a reactor yard...) at chosen spots, open ground between them,
-- and a calm, spaced skyline on the wall tops. Rebuilds MapParts.<Stage>.Detail.
-- _G.SH_SET = { Stage, Props = { Name = { tex, size, light = Color3? } } }
-- The props are ServerStorage.ModelInbox.pr_<Stage>_<Name> (baked meshes). The running lane near the
-- middle, the nests, the speed sign and the guardian stay clear (anything that would land there is skipped).
local SS = game:GetService("ServerStorage")
local C = _G.SH_SET
local STAGE = C.Stage
local mp = workspace.MapParts[STAGE]
local old = mp:FindFirstChild("Detail")
if old then
	old:Destroy()
end
local folder = Instance.new("Folder")
folder.Name = "Detail"
local HALF = mp.Floor:FindFirstChildWhichIsA("BasePart").Size.X / 2 -- (the real width: require(Config) can be a stale copy in Studio)
-- the layouts below were drawn for a 140-wide stage (HALF 70): floor props spread out to the real width,
-- wall-top props follow the walls, and {abs = true} positions (round the guardian) are used as they are
local XS = HALF / 70

local rp = RaycastParams.new()
rp.FilterType = Enum.RaycastFilterType.Include
rp.FilterDescendantsInstances = { workspace.MapParts, workspace.Stages }
local function groundAt(x, z)
	local r = workspace:Raycast(Vector3.new(x, 80, z), Vector3.new(0, -120, 0), rp)
	return r and r.Position.Y
end

local sf = workspace.Stages[STAGE]
local keepOut = {}
for _, n in ipairs(sf.Nests:GetChildren()) do
	table.insert(keepOut, { p = n:GetPivot().Position, r = 13 })
end
local sign = sf:FindFirstChild("SpeedSign")
if sign then
	table.insert(keepOut, { p = sign:GetPivot().Position, r = 9 })
end
local GP = sf:GetAttribute("GuardianPos") or Vector3.zero
table.insert(keepOut, { p = GP, r = 30 })

-- floor props: never in the middle lane, never near nests/sign/guardian; wall-top props skip the checks
local LANE = 20
local function clear(x, z, r)
	r = r or 0
	if math.abs(x) - r < LANE or math.abs(x) + r > HALF - 1 - (mp:GetAttribute("EdgeKeep") or 0) then -- (EdgeKeep: the wall channels, tools/dress_stage.luau)
		return false
	end
	for _, k in ipairs(keepOut) do
		if (Vector3.new(x, 0, z) - k.p * Vector3.new(1, 0, 1)).Magnitude < k.r + r then
			return false
		end
	end
	return true
end

local made, skipped = 0, 0
-- yaw: the prop's front is -Z; FACE.hub = toward the hub (+Z), FACE.lane(x) = toward the middle
local FACE = {
	hub = math.pi,
	deep = 0,
	lane = function(x)
		return x < 0 and -math.pi / 2 or math.pi / 2
	end,
}
local function put(name, x, z, scale, yaw, opts)
	opts = opts or {}
	local def = C.Props[name]
	local src = SS.ModelInbox:FindFirstChild("pr_" .. STAGE .. "_" .. name)
	src = src and src:FindFirstChildWhichIsA("MeshPart", true)
	if not (def and src) then
		warn("set piece: missing prop " .. name)
		return
	end
	scale = scale or 1
	if opts.top then
		x = (x < 0 and -1 or 1) * (math.abs(x) - 70 + HALF)
	elseif not opts.abs then
		x *= XS
	end
	local size = def.size * scale
	if not opts.top and not clear(x, z, math.max(size.X, size.Z) * 0.35) then
		skipped += 1
		return
	end
	local y = opts.y or groundAt(x, z)
	if not y then
		skipped += 1
		return
	end
	local m = src:Clone()
	for _, ch in ipairs(m:GetChildren()) do
		ch:Destroy()
	end
	m.Name = name
	m.Size = size
	m.TextureID = def.tex
	m.Color = Color3.new(1, 1, 1)
	m.CFrame = CFrame.new(x, y + size.Y / 2 - 0.05 + (opts.sink or 0), z)
		* CFrame.Angles(0, (yaw or 0) + math.pi, 0) -- (the baked FBX arrives turned 180 deg: + pi puts its front where FACE says)
		* CFrame.Angles(opts.tilt or 0, 0, opts.roll or 0)
	m.Anchored, m.CanCollide, m.CanQuery, m.CanTouch = true, false, false, false
	m.CastShadow = true
	if def.smoke then -- (steam rising out of the top: cooling towers)
		local at = Instance.new("Attachment")
		at.Position = Vector3.new(0, size.Y / 2, 0)
		at.Parent = m
		local pe = Instance.new("ParticleEmitter")
		pe.Texture = "rbxasset://textures/particles/smoke_main.dds"
		pe.Color = ColorSequence.new(Color3.fromRGB(235, 235, 230))
		pe.Size = NumberSequence.new({
			NumberSequenceKeypoint.new(0, size.X * 0.35),
			NumberSequenceKeypoint.new(1, size.X * 0.9),
		})
		pe.Transparency = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.45), NumberSequenceKeypoint.new(1, 1) })
		pe.Lifetime = NumberRange.new(5, 8)
		pe.Rate = 3
		pe.Speed = NumberRange.new(5, 8)
		pe.SpreadAngle = Vector2.new(12, 12)
		pe.Acceleration = Vector3.new(2, 0.5, 0)
		pe.LightInfluence = 0.6
		pe.Parent = at
	end
	if def.light then
		local l = Instance.new("PointLight")
		l.Color = def.light
		l.Range = math.clamp(math.max(size.X, size.Z) * 1.4, 10, 26)
		l.Brightness = 1.6
		l.Shadows = false
		l.Parent = m
	end
	m.Parent = folder
	made += 1
	return m
end
-- a group of props laid out round an origin, turned by yaw (dx/dz in the group's own frame)
local function group(ox, oz, yaw, items)
	local cy, sy = math.cos(yaw), math.sin(yaw)
	for _, it in ipairs(items) do
		local dx, dz = it[2], it[3]
		local x, z = ox + dx * cy + dz * sy, oz - dx * sy + dz * cy
		put(it[1], x, z, it[4] or 1, (it[5] or 0) + yaw, it[6])
	end
end
local rng = Random.new(C.Seed or 7)
local function jitter(a)
	return rng:NextNumber(-a, a)
end

local fl = mp.Floor:FindFirstChildWhichIsA("BasePart")
local Z0, Z1 = fl.Position.Z + fl.Size.Z / 2, fl.Position.Z - fl.Size.Z / 2 -- hub end, far end
local TOPY = 31 -- wall caps (read from the cap itself below: the walls were raised once already)
for _, p in ipairs(mp.BrickWalls:GetChildren()) do
	if p.Name == "Cap" then
		TOPY = p.Position.Y + p.Size.Y / 2
	end
end
local LAYOUT = {}

-- ===================================================================== WASTELAND: meltdown zone
LAYOUT.Wasteland = function()
	-- entry checkpoint: billboards angled at you, warning signs and drums at their feet
	for _, s in ipairs({ -1, 1 }) do
		group(s * 40, Z0 - 22, s * 0.35 + FACE.hub, {
			{ "RadBillboard", 0, 0, 1.3 },
			{ "WarnSign", -7, -3, 1.1, 0.3 },
			{ "Barrels", 7, -2, 1.2, 0.8 },
		})
	end
	-- the power line: pylons marching down the right wall, evenly spaced (a rhythm, not a scatter)
	for z = Z0 - 60, Z1 + 30, -62 do
		put("PowerPylon", 60, z, 1.25, math.pi / 2)
	end
	-- junkyard (left): heaps, wrecks stacked on each other, the crashed bus, tyre stacks
	group(-44, Z0 - 95, 0.2, {
		{ "ScrapHeap", 0, 0, 1.7 },
		{ "WreckedCar", 12, 6, 1.2, 1.2 },
		{ "WreckedCar", 11, 6, 1.1, 2.2, { y = 4.5, tilt = 0.15 } }, -- stacked on top
		{ "Tires", -10, 8, 1.4 },
		{ "Tires", -6, 12, 1.1 },
		{ "Barrels", 4, 14, 1.1 },
	})
	group(-48, Z0 - 170, -0.15, {
		{ "Bus", 0, 0, 1.5, 0.4 },
		{ "ScrapHeap", -6, -20, 1.3 },
		{ "Tires", 8, -12, 1.3 },
		{ "WarnSign", 10, 10, 1.1, 0.5 },
	})
	-- toxic marsh (right, inside the pylons): glowing pools ringed with mutant mushrooms
	group(40, Z0 - 120, 0, {
		{ "ToxicPool", 0, 0, 1.55 },
		{ "MutantShrooms", -11, 11, 1.5 },
		{ "MutantShrooms", 10, -12, 1.1 },
		{ "Pipes", 2, 13, 1.1, 0.4 },
		{ "DeadTree", -10, -9, 1.3 },
	})
	group(42, Z0 - 205, 0.6, {
		{ "ToxicPool", 0, 0, 1.3 },
		{ "MutantShrooms", 10, 7, 1.6 },
		{ "Barrels", -9, 4, 1.2, 1.1 },
		{ "DeadTree", 4, -10, 1.2 },
	})
	-- a pipeline running along the left wall from the junkyard back to the reactor yard
	for z = Z0 - 210, Z1 + 50, -14.5 do
		put("Pipes", -64, z, 1.0, 0)
	end
	-- around the guardian: a loose ring of drums and signs at a distance
	for i = 0, 7 do
		local a = i / 8 * math.pi * 2 + 0.2
		local x, z = GP.X + math.cos(a) * 46, GP.Z + math.sin(a) * 46
		put(i % 2 == 0 and "Barrels" or "WarnSign", x, z, 1.1, a, { abs = true })
	end
	-- reactor yard (the far end): two cooling towers with pipes, a pool between, signs
	group(-46, Z1 + 26, 0, {
		{ "CoolingTower", 0, 0, 1.1 },
		{ "Pipes", 14, 4, 1.3, math.pi / 2 },
		{ "Barrels", 10, -8, 1.2 },
	})
	group(48, Z1 + 30, 0, {
		{ "CoolingTower", 0, 0, 0.95, math.pi },
		{ "MutantShrooms", -12, 4, 1.1 },
	})
	-- skyline: cooling towers and pylons on the wall tops, spaced out (big silhouettes, not clutter)
	for i, z in ipairs({ Z0 - 70, Z0 - 230, Z0 - 380 }) do
		put("CoolingTower", (i % 2 == 0 and -1 or 1) * 88, z, 1.3, 0, { top = true, y = TOPY })
	end
	for i, z in ipairs({ Z0 - 150, Z0 - 300, Z0 - 440 }) do
		put("PowerPylon", (i % 2 == 0 and 1 or -1) * 86, z, 1.2, 0, { top = true, y = TOPY })
	end
	for z = Z0 - 30, Z1 + 20, -48 do
		put("DeadTree", -80 + jitter(4), z + jitter(10), 1.2, rng:NextNumber(0, 6.28), { top = true, y = TOPY })
		put("WarnSign", 80 + jitter(4), z - 24 + jitter(8), 1.1, -math.pi / 2, { top = true, y = TOPY })
	end
end

-- ===================================================================== SHADOW: eclipse cathedral
LAYOUT.Shadow = function()
	-- cathedral avenue: ruined arches flanking the lane in pairs, candelabras between them
	for i, z in ipairs({ Z0 - 24, Z0 - 58, Z0 - 92 }) do
		-- (face-on to the players coming in, so you see the whole arch; the broken side alternates)
		put("RuinedArch", -32, z, 1.2, FACE.hub + (i % 2 == 0 and math.pi or 0))
		put("RuinedArch", 32, z, 1.2, FACE.hub + (i % 2 == 0 and 0 or math.pi))
		put("Candelabra", -24, z - 17, 1.2, FACE.lane(-1))
		put("Candelabra", 24, z - 17, 1.2, FACE.lane(1))
	end
	-- graveyard (left): tombstone rows behind a spike fence, a weeping angel in the middle, lanterns
	local gx, gz = -48, Z0 - 150
	for r = 0, 2 do
		for c = 0, 2 do
			put("Tombstones", gx - 9 + c * 9, gz - 12 + r * 10, 1.0, FACE.hub + jitter(0.15))
		end
	end
	put("AngelStatue", gx, gz - 26, 1.3, FACE.hub)
	-- a fence across the front with a gap (the gate) in the middle, and one down the lane side
	put("SpikeFence", gx + 10, gz + 10, 1.1, 0)
	put("SpikeFence", gx - 10, gz + 10, 1.1, 0)
	put("SpikeFence", gx + 18, gz - 6, 1.1, math.pi / 2)
	put("Lantern", gx + 16, gz + 12, 1.2, FACE.lane(-1))
	put("Lantern", gx - 16, gz + 12, 1.2, FACE.lane(-1))
	put("BonePile", gx + 6, gz - 34, 1.2, 0.6)
	-- crypt (right): the mausoleum faces the lane, a raven tree at its shoulder, shards hovering
	group(48, Z0 - 140, 0, {
		{ "Mausoleum", 0, 0, 1.2, math.pi / 2 },
		{ "RavenTree", 2, -24, 1.2 },
		{ "FloatingShards", 0, 24, 1.0 },
		{ "Lantern", -12, 10, 1.2, math.pi / 2 },
		{ "Lantern", -12, -10, 1.2, math.pi / 2 },
	})
	-- around the guardian: candelabras in a ring at a respectful distance
	for i = 0, 7 do
		local a = i / 8 * math.pi * 2
		put("Candelabra", GP.X + math.cos(a) * 44, GP.Z + math.sin(a) * 44, 1.3, a, { abs = true })
	end
	-- portal shrine (the far end, behind the guardian): the portal, statues guarding it, shards
	group(0, Z1 + 20, 0, {
		{ "ShadowPortal", 0, 0, 1.5, FACE.hub },
		{ "AngelStatue", -16, 4, 1.1, FACE.hub },
		{ "AngelStatue", 16, 4, 1.1, FACE.hub },
		{ "FloatingShards", -34, 2, 1.1 },
		{ "FloatingShards", 34, 2, 1.1 },
	})
	-- skyline: raven trees, gothic pillars and lanterns on the wall tops, evenly spaced
	for i, z in ipairs({ Z0 - 40, Z0 - 130, Z0 - 220, Z0 - 310, Z0 - 400, Z0 - 480 }) do
		local s = i % 2 == 0 and -1 or 1
		put("RavenTree", s * 86, z, 1.3, rng:NextNumber(0, 6.28), { top = true, y = TOPY })
		put("GothicPillar", -s * 80, z - 30, 1.3, 0, { top = true, y = TOPY })
		put("Lantern", -s * 92, z - 45, 1.3, 0, { top = true, y = TOPY })
	end
end

-- shared helpers for the v4 layouts
-- a row of props along one wall (x), every `step` studs from z0 to z1, cycling through names
local function wallRow(names, x, z0, z1, step, scale, yaw)
	local i = 0
	for z = z0, z1, -step do
		i += 1
		put(
			names[(i - 1) % #names + 1],
			x + jitter(3),
			z + jitter(step * 0.2),
			scale or 1.1,
			yaw or rng:NextNumber(0, 6.28)
		)
	end
end
-- the skyline: big silhouettes on both wall tops, evenly spaced, alternating sides
local function skyline(names, step, scale)
	local i = 0
	for z = Z0 - 30, Z1 + 20, -step do
		i += 1
		local s = i % 2 == 0 and -1 or 1
		put(
			names[(i - 1) % #names + 1],
			s * (84 + jitter(4)),
			z + jitter(8),
			scale or 1.2,
			rng:NextNumber(0, 6.28),
			{ top = true, y = TOPY }
		)
		put(
			names[i % #names + 1],
			-s * (86 + jitter(4)),
			z - step / 2 + jitter(8),
			(scale or 1.2) * 0.9,
			rng:NextNumber(0, 6.28),
			{ top = true, y = TOPY }
		)
	end
end
-- a loose ring of small things round the guardian, at a respectful distance
local function guardianRing(names, r, n)
	for i = 0, n - 1 do
		local a = i / n * math.pi * 2 + 0.3
		put(names[i % #names + 1], GP.X + math.cos(a) * r, GP.Z + math.sin(a) * r, 1.1, a, { abs = true })
	end
end
-- a straight fence line of 12-stud segments from (x0, z0) to (x1, z1)
local function fenceLine(name, x0, z0, x1, z1)
	local dx, dz = x1 - x0, z1 - z0
	local len = math.sqrt(dx * dx + dz * dz)
	local n = math.max(1, math.floor(len / 12 + 0.5))
	local yaw = math.atan2(-dz, dx) -- (the segment runs along its local X)
	for k = 0, n - 1 do
		local t = (k + 0.5) / n
		put(name, x0 + dx * t, z0 + dz * t, 1, yaw)
	end
end

-- ===================================================================== MEADOW: the farm
LAYOUT.Meadow = function()
	-- the farm gate: fence rows either side of the path in
	fenceLine("WoodFence", -24, Z0 - 12, -66, Z0 - 12)
	fenceLine("WoodFence", 24, Z0 - 12, 66, Z0 - 12)
	-- farmyard (left): the barn facing the path, a hay cart, a paddock fence along the path
	group(-48, Z0 - 46, 0, {
		{ "RedBarn", 0, 0, 1.15, FACE.lane(-1) },
		{ "HayCart", 10, -26, 1.0, 0.5 },
		{ "Bush", -12, 14, 1.3 },
		{ "Flowers", 8, 16, 1.3 },
	})
	fenceLine("WoodFence", -27, Z0 - 24, -27, Z0 - 84)
	-- the windmill on its hill (left, further in), sails turned to the players coming in
	group(-48, Z0 - 112, 0, {
		{ "Windmill", 0, 0, 1.25, FACE.hub },
		{ "Rock", 10, 8, 1.4 },
		{ "Flowers", -8, 12, 1.4 },
		{ "Bush", 12, -10, 1.3 },
	})
	-- scarecrow field (right, behind the nests): crops in rows, the well at the corner
	group(44, Z0 - 112, 0, {
		{ "Scarecrow", 0, 0, 1.3, FACE.hub },
		{ "Flowers", -8, 6, 1.2 },
		{ "Flowers", 8, 6, 1.2 },
		{ "Flowers", -8, -8, 1.2 },
		{ "Flowers", 8, -8, 1.2 },
		{ "StoneWell", 12, -28, 1.1, FACE.lane(1) },
	})
	fenceLine("WoodFence", 27, Z0 - 96, 27, Z0 - 150)
	-- orchard at the far end: two rows of trees
	for _, s in ipairs({ -1, 1 }) do
		for k = 0, 2 do
			put(
				k % 2 == 0 and "TreeWide" or "TreeTall",
				s * (34 + k * 13),
				Z1 + 14 + jitter(3),
				1.1,
				rng:NextNumber(0, 6.28)
			)
		end
	end
	guardianRing({ "Flowers", "Bush", "Rock" }, 38, 8)
	skyline({ "TreeTall", "TreeWide", "TreeTall", "Windmill" }, 34, 1.2)
end

-- ===================================================================== DESERT: lost oasis + ruins
LAYOUT.Desert = function()
	-- the gate: two obelisks either side of the path
	put("Obelisk", -32, Z0 - 18, 1.0, FACE.hub)
	put("Obelisk", 32, Z0 - 18, 1.0, FACE.hub)
	-- the oasis (left) with a nomad camp beside it
	group(-46, Z0 - 58, 0, {
		{ "Oasis", 0, 0, 1.05, FACE.lane(-1) },
		{ "SmallCactus", 13, 12, 1.3 },
	})
	group(-46, Z0 - 112, 0, {
		{ "NomadTent", 0, 0, 1.0, FACE.lane(-1) },
		{ "SandRock", 12, -12, 1.3 },
		{ "Bones", -10, 14, 1.2, 0.6 },
	})
	-- ruins (right, behind the nests): the gateway and the giant ribcage
	put("SandstoneArch", 44, Z0 - 106, 1.0, FACE.hub)
	put("GiantRibcage", 44, Z0 - 150, 1.0, FACE.lane(1))
	-- the great cat statue watching over the far end
	put("CatStatue", -40, Z1 + 22, 1.15, FACE.hub)
	put("Cactus", 36, Z1 + 16, 1.2)
	wallRow({ "Cactus", "SandRock", "DeadTree" }, -64, Z0 - 20, Z1 + 30, 22, 1.1)
	guardianRing({ "SandRock", "Bones", "SmallCactus" }, 38, 8)
	skyline({ "Cactus", "Obelisk", "DeadTree", "Cactus" }, 36, 1.2)
end

-- ===================================================================== FROZEN: the arctic outpost
LAYOUT.Frozen = function()
	put("IceArch", -44, Z0 - 22, 1.0, FACE.hub)
	put("PineTall", 44, Z0 - 16, 1.2)
	-- the log cabin (right, before the nests) with its sled
	group(46, Z0 - 56, 0, {
		{ "LogCabin", 0, 0, 1.0, FACE.lane(1) },
		{ "SupplySled", -2, -24, 1.0, 0.3 },
		{ "Snowman", -12, 14, 1.2, FACE.lane(1) },
		{ "Pine", 10, 18, 1.1 },
	})
	-- igloo village (left)
	group(-46, Z0 - 92, 0, {
		{ "Igloo", 0, 0, 1.0, FACE.lane(-1) },
		{ "Igloo", 4, -30, 0.85, FACE.lane(-1) + 0.4 },
		{ "Snowman", 14, -14, 1.2, FACE.lane(-1) },
		{ "IceRock", -8, 16, 1.3 },
	})
	-- the frozen mammoth (left, deeper in)
	put("FrozenMammoth", -44, Z0 - 170, 1.0, FACE.hub + 0.3)
	-- the frozen waterfall at the far end (right) with crystals at its foot
	group(44, Z1 + 26, 0, {
		{ "FrozenWaterfall", 0, 0, 1.0, FACE.hub },
		{ "Crystals", -14, 10, 1.3 },
	})
	put("IceArch", -44, Z1 + 20, 0.9, FACE.hub)
	wallRow({ "Pine", "PineTall", "IceRock" }, -64, Z0 - 40, Z1 + 30, 20, 1.1)
	wallRow({ "PineTall", "Pine" }, 64, Z0 - 90, Z1 + 30, 22, 1.1)
	guardianRing({ "IceRock", "Crystals", "Snowman" }, 38, 8)
	skyline({ "PineTall", "Pine", "FrozenWaterfall", "PineTall" }, 36, 1.2)
end

-- ===================================================================== VOLCANO: the dragon's forge
LAYOUT.Volcano = function()
	-- the way in: a fire temple (left) and basalt columns (right)
	put("FireTemple", -44, Z0 - 36, 1.0, FACE.hub)
	put("BasaltColumns", 46, Z0 - 40, 1.0, FACE.hub)
	-- the lava fall (left) and the dragon skull (right, before the nests)
	group(-46, Z0 - 104, 0, {
		{ "LavaFall", 0, 0, 1.05, FACE.lane(-1) },
		{ "Embers", 12, 14, 1.3 },
		{ "LavaRock", 12, -14, 1.3 },
	})
	put("DragonSkull", 44, Z0 - 96, 1.1, FACE.lane(1))
	-- the vent field (left, deep) and the obsidian spire (right, behind the nests)
	group(-44, Z0 - 196, 0, {
		{ "VolcanicVent", 0, 0, 1.0, FACE.lane(-1) },
		{ "Basalt", 12, 16, 1.2 },
		{ "Embers", 14, -14, 1.3 },
	})
	put("ObsidianSpire", 44, Z0 - 222, 1.1, FACE.hub)
	put("ObsidianSpire", -46, Z1 + 20, 0.9, FACE.hub + 0.5)
	put("BasaltColumns", 44, Z1 + 22, 0.9, FACE.hub)
	wallRow({ "BurntTree", "Basalt", "LavaRock" }, -64, Z0 - 60, Z1 + 30, 22, 1.1)
	guardianRing({ "LavaRock", "Embers", "Basalt" }, 38, 8)
	skyline({ "ObsidianSpire", "BurntTree", "VolcanicVent", "Basalt" }, 38, 1.15)
end

-- ===================================================================== STORM: the wrecked coast
LAYOUT.Storm = function()
	put("TeslaTower", 44, Z0 - 40, 1.1, FACE.hub)
	group(-46, Z0 - 50, 0, {
		{ "WreckedBoat", 0, 0, 1.0, FACE.lane(-1) },
		{ "StormRock", 12, 14, 1.3 },
		{ "Puddle", 10, -12, 1.4 },
	})
	put("StruckTree", 44, Z0 - 110, 1.1)
	group(-44, Z0 - 130, 0, {
		{ "WeatherStation", 0, 0, 1.0, FACE.lane(-1) },
		{ "Rod", 12, 12, 1.2 },
		{ "Rod", 12, -12, 1.2 },
	})
	put("WreckedWindmill", -46, Z0 - 214, 1.0, FACE.hub)
	put("StruckTree", 44, Z0 - 236, 1.0)
	-- the lighthouse at the end of the coast, rocks at its feet
	group(-42, Z1 + 26, 0, {
		{ "Lighthouse", 0, 0, 1.0, FACE.hub },
		{ "StormRock", 14, 8, 1.4 },
	})
	put("TeslaTower", 44, Z1 + 24, 0.9, FACE.hub)
	-- a line of lightning rods marching down the right wall
	for z = Z0 - 70, Z1 + 40, -30 do
		put("Rod", 63, z, 1.2, 0)
	end
	wallRow({ "StormTree", "StormRock", "Puddle" }, -64, Z0 - 80, Z1 + 50, 24, 1.1)
	guardianRing({ "StormRock", "Puddle", "Rod" }, 38, 8)
	skyline({ "StormTree", "Lighthouse", "StormTree", "TeslaTower" }, 40, 1.1)
end

-- ===================================================================== COSMIC: the alien landing site
LAYOUT.Cosmic = function()
	group(-44, Z0 - 44, 0, {
		{ "CrashedUFO", 0, 0, 1.0, FACE.hub },
		{ "Asteroid", 14, 12, 1.3 },
		{ "Crystal", -6, -16, 1.2 },
	})
	put("SatelliteDish", 46, Z0 - 50, 1.0, FACE.hub)
	put("RingedPlanet", 46, Z0 - 112, 1.0, FACE.lane(1))
	group(-44, Z0 - 128, 0, {
		{ "Rover", 0, 0, 1.0, FACE.lane(-1) },
		{ "AlienPlant", 12, 14, 1.2 },
		{ "Shroom", -8, -14, 1.3 },
	})
	put("Monolith", -44, Z0 - 214, 1.1, FACE.lane(-1))
	put("SatelliteDish", 46, Z0 - 262, 0.9, FACE.hub + 0.5)
	-- the launch site at the far end
	group(-40, Z1 + 28, 0, {
		{ "Rocket", 0, 0, 1.0, FACE.hub },
		{ "Asteroid", 16, 6, 1.4 },
	})
	put("Monolith", 44, Z1 + 24, 0.9, FACE.hub)
	wallRow({ "Crystal", "AlienPlant", "Asteroid", "Shroom" }, -64, Z0 - 70, Z1 + 50, 22, 1.1)
	wallRow({ "AlienPlant", "Crystal" }, 64, Z0 - 140, Z1 + 50, 26, 1.1)
	guardianRing({ "Crystal", "Shroom", "Asteroid" }, 38, 8)
	skyline({ "Crystal", "SatelliteDish", "AlienPlant", "Rocket" }, 40, 1.1)
end

-- ===================================================================== JUNGLE: the lost temple
LAYOUT.Jungle = function()
	-- the totems mark the trail in
	put("IdolTotem", -26, Z0 - 16, 1.0, FACE.hub)
	put("IdolTotem", 26, Z0 - 16, 1.0, FACE.hub)
	put("StoneHead", -46, Z0 - 44, 1.1, FACE.lane(-1))
	group(46, Z0 - 64, 0, {
		{ "Treehouse", 0, 0, 1.0, FACE.lane(1) },
		{ "Fern", -10, 16, 1.0 },
	})
	group(-46, Z0 - 128, 0, {
		{ "WaterfallCliff", 0, 0, 1.0, FACE.lane(-1) },
		{ "BigFlower", 14, 14, 1.3 },
	})
	group(44, Z0 - 140, 0, {
		{ "ExplorerCamp", 0, 0, 1.0, FACE.lane(1) },
		{ "Palm", 6, 18, 1.1 },
	})
	put("StoneHead", -46, Z0 - 230, 0.9, FACE.lane(-1) + 0.3)
	put("IdolTotem", -26, Z0 - 290, 1.0, FACE.hub)
	put("IdolTotem", 26, Z0 - 290, 1.0, FACE.hub)
	-- the step temple at the end of the trail
	group(-38, Z1 + 30, 0, {
		{ "StepTemple", 0, 0, 1.1, FACE.hub },
		{ "Ruin", 20, 4, 1.2 },
	})
	put("Ruin", 44, Z1 + 20, 1.2, FACE.hub)
	wallRow({ "JungleTree", "Palm", "Fern", "BigFlower" }, -64, Z0 - 70, Z1 + 50, 18, 1.1)
	wallRow({ "Palm", "JungleTree", "Shrooms" }, 64, Z0 - 170, Z1 + 50, 20, 1.1)
	guardianRing({ "Fern", "Shrooms", "BigFlower" }, 38, 8)
	skyline({ "JungleTree", "Palm", "JungleTree", "StepTemple" }, 34, 1.15)
end

-- ===================================================================== ABYSS: the sunken city
LAYOUT.Abyss = function()
	group(-46, Z0 - 50, 0, {
		{ "ShipBow", 0, 0, 1.0, FACE.lane(-1) },
		{ "Anchor", 12, -14, 1.2 },
		{ "Coral", 12, 14, 1.3 },
	})
	group(46, Z0 - 56, 0, {
		{ "TreasurePile", 0, 0, 1.0, FACE.lane(1) },
		{ "Clam", -12, 12, 1.2 },
	})
	group(-46, Z0 - 140, 0, {
		{ "SunkenColumns", 0, 0, 1.0, FACE.lane(-1) },
		{ "Kelp", 14, 12, 1.2 },
	})
	put("Submarine", 46, Z0 - 150, 1.0, FACE.lane(1))
	put("GiantJellyfish", -46, Z0 - 214, 1.1, FACE.hub)
	put("WhaleSkeleton", -44, Z0 - 320, 1.0, FACE.lane(-1))
	group(44, Z1 + 26, 0, {
		{ "GiantJellyfish", 0, 0, 1.0, FACE.hub },
		{ "ReefRock", -12, 8, 1.3 },
	})
	put("Wreck", -44, Z1 + 20, 1.2, FACE.hub)
	wallRow({ "Kelp", "Coral", "ReefRock", "Kelp" }, -64, Z0 - 70, Z1 + 40, 18, 1.1)
	wallRow({ "Kelp", "Coral" }, 64, Z0 - 80, Z0 - 200, 20, 1.1)
	guardianRing({ "Coral", "Clam", "ReefRock" }, 40, 8)
	skyline({ "Kelp", "Coral", "Kelp", "SunkenColumns" }, 36, 1.15)
end

-- ===================================================================== CANDY: the sweet kingdom
LAYOUT.Candy = function()
	put("GummyBearStatue", -28, Z0 - 18, 1.0, FACE.hub)
	put("GummyBearStatue", 28, Z0 - 18, 1.0, FACE.hub)
	group(-46, Z0 - 54, 0, {
		{ "GingerbreadHouse", 0, 0, 1.05, FACE.lane(-1) },
		{ "Gumdrops", 12, 14, 1.3 },
		{ "LollipopTree", 12, -14, 1.2 },
	})
	put("CandyCastleTower", 46, Z0 - 48, 1.0, FACE.hub)
	group(-44, Z0 - 150, 0, {
		{ "ChocolateFountain", 0, 0, 1.0, FACE.lane(-1) },
		{ "Cupcake", 12, 14, 1.2 },
		{ "Donut", 12, -14, 1.2, FACE.lane(-1) },
	})
	put("GiantCake", 44, Z0 - 140, 1.0, FACE.lane(1))
	-- cotton-candy grove deeper in
	for k = 0, 2 do
		put("CottonCandyTree", -46 + jitter(4), Z0 - 250 - k * 34, 1.0 + k * 0.08, rng:NextNumber(0, 6.28))
	end
	put("CottonCandyTree", 46, Z0 - 330, 1.1)
	put("CandyCastleTower", -42, Z1 + 22, 1.1, FACE.hub)
	put("GiantCake", 44, Z1 + 24, 0.9, FACE.hub)
	wallRow({ "CandyCane", "IceCream", "LollipopTree", "Cupcake" }, -64, Z0 - 80, Z1 + 50, 20, 1.1)
	wallRow({ "LollipopTree", "CandyCane" }, 64, Z0 - 80, Z0 - 210, 22, 1.1)
	guardianRing({ "Gumdrops", "Donut", "Cupcake" }, 40, 8)
	skyline({ "CandyCane", "CottonCandyTree", "IceCream", "CandyCastleTower" }, 36, 1.15)
end

-- ===================================================================== CRYSTAL: the crystal mine
LAYOUT.Crystal = function()
	put("CrystalGolemStatue", -30, Z0 - 20, 1.0, FACE.hub)
	put("CrystalGolemStatue", 30, Z0 - 20, 1.0, FACE.hub)
	group(-46, Z0 - 60, 0, {
		{ "MineCart", 0, 0, 1.0, FACE.lane(-1) },
		{ "SmallShards", -10, 14, 1.3 },
	})
	group(46, Z0 - 64, 0, {
		{ "MinerCamp", 0, 0, 1.0, FACE.lane(1) },
		{ "BigCluster", 10, -18, 1.1 },
	})
	put("SplitGeode", -46, Z0 - 150, 1.0, FACE.lane(-1))
	put("CrystalArch", 44, Z0 - 150, 1.3, FACE.hub)
	put("MineCart", -46, Z0 - 230, 0.9, FACE.lane(-1))
	put("CrystalThrone", 44, Z0 - 360, 1.0, FACE.hub)
	-- the mine itself at the far end
	group(-38, Z1 + 26, 0, {
		{ "MineEntrance", 0, 0, 1.05, FACE.hub },
		{ "ShardPillar", 18, 6, 1.1 },
	})
	put("SplitGeode", 44, Z1 + 24, 0.9, FACE.hub)
	wallRow({ "CrystalTree", "BigCluster", "ShardPillar", "Geode" }, -64, Z0 - 90, Z1 + 50, 20, 1.1)
	wallRow({ "ShardPillar", "CrystalTree" }, 64, Z0 - 90, Z0 - 220, 22, 1.1)
	guardianRing({ "SmallShards", "Geode", "BigCluster" }, 40, 8)
	skyline({ "ShardPillar", "BigCluster", "CrystalTree", "MineEntrance" }, 36, 1.15)
end

local fn = LAYOUT[STAGE]
if not fn then
	return "no set-piece layout for " .. STAGE
end
fn()
folder.Parent = mp
return STAGE .. ": " .. made .. " set-piece props placed, " .. skipped .. " skipped (blocked)"
