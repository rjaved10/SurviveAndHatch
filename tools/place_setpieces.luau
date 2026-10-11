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
local HALF = 70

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
	if math.abs(x) - r < LANE or math.abs(x) + r > HALF - 1 then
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
local TOPY = 31 -- wall caps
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
		put(i % 2 == 0 and "Barrels" or "WarnSign", x, z, 1.1, a)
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
		put("Candelabra", GP.X + math.cos(a) * 44, GP.Z + math.sin(a) * 44, 1.3, a)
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

local fn = LAYOUT[STAGE]
if not fn then
	return "no set-piece layout for " .. STAGE
end
fn()
folder.Parent = mp
return STAGE .. ": " .. made .. " set-piece props placed, " .. skipped .. " skipped (blocked)"
