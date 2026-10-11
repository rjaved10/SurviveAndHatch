--!nocheck
-- SHADOW KING neon (Edit mode): real glowing Neon parts on the body (tools/shadow_king_v8.py positions, kit space)
-- added to each state of ReplicatedStorage.V17Assets.Guardians.Shadow, so they move with it. Dim while it
-- sleeps, full glow when it notices you, blazing (with purple light) while it hunts. Safe to run again.
--   the void heart + cracks across the armour, the crown gem, the belt gem, the scepter orb (core + glow
--   shell), the eyes in its palms + neon claw tips, a neon ring round the dark-sun halo + its spike tips,
--   the pauldron skulls' eyes, the floating skulls' eyes, the glowing tips of the cloak's tendrils
local KIT_CENTER = Vector3.new(-0.511, 14.433, 1.011)
local KIT_SIZE_Y = 30.310
local g = game:GetService("ReplicatedStorage").V17Assets.Guardians.Shadow

local PU = Color3.fromRGB(175, 70, 255)
local PU2 = Color3.fromRGB(255, 175, 255)
local MAG = Color3.fromRGB(255, 70, 230)

-- every glowing piece: { shape, kit position, kit size, z-rotation (deg), colour, extra transparency, light range }
local E = {}
local function add(shape, pos, size, rz, col, tr, light)
	table.insert(E, { shape = shape, pos = pos, size = size, rz = rz or 0, col = col, tr = tr or 0, light = light })
end
local V = Vector3.new

-- the void heart + six cracks across the breastplate
add("Block", V(0, 15.2, -3.05), V(1.7, 1.7, 0.2), 45, PU2, 0, 46)
add("Block", V(0, 15.2, -3.0), V(2.5, 2.5, 0.12), 45, PU, 0.25)
for k = 0, 5 do
	local a = k / 6 * math.pi * 2 + 0.3
	local L = 2.6 + (k % 2) * 0.8
	local mid = V(math.cos(a) * (1.0 + L) / 2, 15.2 + math.sin(a) * (1.0 + L) / 2, -2.78)
	add("Block", mid, V(L - 1.0, 0.18, 0.08), math.deg(a), MAG)
end
-- gems
add("Block", V(0, 24.1, -2.78), V(0.8, 0.8, 0.12), 45, PU2)
add("Block", V(0, 12.4, -2.62), V(0.7, 0.7, 0.12), 45, PU2)
-- the scepter orb: a hot core + a translucent glow shell
add("Ball", V(-9.6, 24.0, -4.6), V(1.7, 1.7, 1.7), 0, PU2, 0, 34)
add("Ball", V(-9.6, 24.0, -4.6), V(3.1, 3.1, 3.1), 0, PU, 0.45)
-- palms + claw tips
for _, sd in ipairs({ -1, 1 }) do
	local gp = V(sd * 9.6, 13.0, -3.0)
	add("Ball", gp + V(0, 0, -1.95), V(1.2, 1.2, 1.2), 0, MAG, 0, 18)
	for f = 0, 3 do
		local fx = (f - 1.5) * 0.8
		local tip = gp + V(fx, -1.2, -1.4) + V(fx * 0.2, -3.0, -0.6)
		add("Block", tip + V(0, -0.75, 0.22), V(0.32, 1.0, 0.32), 0, PU)
	end
	-- the pauldron skulls' eyes
	local sk = V(sd * 5.6, 17.6, 0.4) + V(sd * 0.2, 0, -2.45)
	for _, e in ipairs({ -1, 1 }) do
		add("Block", sk + V(e * 0.4, 0.2, -0.4), V(0.42, 0.42, 0.08), 0, MAG)
	end
end
-- the halo: a neon ring + glowing spike tips
local hc = V(0, 22.0, 3.6)
for k = 0, 23 do
	local a = k / 24 * math.pi * 2
	add("Block", hc + V(math.cos(a) * 3.75, math.sin(a) * 3.75, 0), V(1.05, 0.3, 0.12), math.deg(a) + 90, PU)
end
for k = 0, 15 do
	local a = k / 16 * math.pi * 2
	local L = (k % 2 == 1) and 2.6 or 3.8
	add(
		"Block",
		hc + V(math.cos(a) * (3.8 + L * 0.85), math.sin(a) * (3.8 + L * 0.85), 0.1),
		V(0.3, 0.6, 0.3),
		math.deg(a) - 90,
		PU2
	)
end
-- the floating skulls' eyes
for k = 0, 5 do
	local a = k / 6 * math.pi * 2 + 0.4
	local p = V(math.cos(a) * 8.5, 6 + (k % 3) * 3.0, math.sin(a) * 6.5 + 1)
	for _, e in ipairs({ -1, 1 }) do
		add("Block", p + V(e * 0.28, 0.1, -0.66), V(0.32, 0.32, 0.06), 0, MAG)
	end
end
-- the cloak's tendril tips
for i = 0, 11 do
	local a = i / 12 * math.pi * 2
	local p = V(math.sin(a) * 6.8, 0.6, -math.cos(a) * 5.4 + 0.6)
	local tip = p + V(math.sin(a + 0.4) * 3.6, 0.2, -math.cos(a + 0.4) * 3.0)
	add("Ball", tip, V(1.0, 1.0, 1.0), 0, PU, 0, i % 3 == 0 and 16 or nil)
end

-- per state: how bright, and whether the lights are on
local MOOD =
	{ Sleep = { tr = 0.55, lights = false }, Notice = { tr = 0, lights = true }, Awake = { tr = 0, lights = true } }
local out = {}
for stateName, mood in pairs(MOOD) do
	local state = g:FindFirstChild(stateName)
	local body = state and state:FindFirstChild("Body")
	if not body then
		continue
	end
	for _, p in ipairs(state:GetChildren()) do
		if p.Name == "Neon" then
			p:Destroy()
		end
	end
	local k = body.Size.Y / KIT_SIZE_Y
	-- kit space -> world: the kit faces -Z, the model faces +Z (turned half round)
	local F = body.CFrame * CFrame.Angles(0, math.pi, 0) * CFrame.new(-KIT_CENTER * k)
	for _, e in ipairs(E) do
		local p = Instance.new("Part")
		p.Name = "Neon"
		p.Shape = e.shape == "Ball" and Enum.PartType.Ball or Enum.PartType.Block
		p.Size = e.size * k
		p.CFrame = F * CFrame.new(e.pos * k) * CFrame.Angles(0, 0, math.rad(e.rz))
		p.Color = e.col
		p.Material = Enum.Material.Neon
		p.Transparency = math.clamp(e.tr + mood.tr * (1 - e.tr), 0, 0.9)
		p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.CastShadow = true, false, false, false, false
		if e.light and mood.lights then
			local l = Instance.new("PointLight")
			l.Color = e.col
			l.Brightness = stateName == "Awake" and 5 or 3
			l.Range = e.light
			l.Parent = p
		end
		p.Parent = state
	end
	table.insert(out, stateName .. " " .. #E)
end
return table.concat(out, ", ")
