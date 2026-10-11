-- =====================================================================
--  EGG VISUAL  (ReplicatedStorage > EggVisual)
--  Builds the chunky voxel egg (made in Blender) in an egg's colours and
--  size. Used by nests, carried eggs, pen floors and UI previews.
-- =====================================================================
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage:WaitForChild("Config"))
local Assets = ReplicatedStorage:WaitForChild("V17Assets")

local EggVisual = {}
EggVisual.BaseScale = 1.5 -- a small egg is ~3 studs tall

-- extra egg looks for eggs that aren't in Config.Eggs (e.g. the weekly limited egg)
EggVisual.Extra = {}

function EggVisual.Colors(eggKey)
	local egg = Config.Eggs[eggKey] or EggVisual.Extra[eggKey]
	if not egg then
		return Color3.new(1, 1, 1), Color3.fromRGB(150, 150, 150)
	end
	return egg.Color, egg.Spots
end

-- LIVE EGG FX: glow + sparkles per egg (later eggs shine more), and the SECRET egg's mutation aura:
-- a shimmering energy shell, a glowing ring round its base, sparks - all in its mutation's colour
local FX = { -- [eggKey] = { light colour (or nil), sparkle colour (or nil), sparkle rate }
	Frozen = { nil, Color3.fromRGB(210, 240, 255), 2 },
	Volcano = { Color3.fromRGB(255, 120, 40), Color3.fromRGB(255, 150, 60), 3 },
	Storm = { Color3.fromRGB(255, 230, 90), Color3.fromRGB(255, 240, 120), 2 },
	Cosmic = { Color3.fromRGB(150, 200, 255), Color3.fromRGB(200, 220, 255), 4 },
	Jungle = { nil, Color3.fromRGB(200, 255, 100), 3 },
	Abyss = { Color3.fromRGB(80, 220, 255), Color3.fromRGB(150, 240, 255), 3 },
	Candy = { Color3.fromRGB(255, 160, 220), Color3.fromRGB(255, 200, 240), 4 },
	Crystal = { Color3.fromRGB(150, 230, 255), Color3.fromRGB(220, 180, 255), 5 },
	Wasteland = { Color3.fromRGB(150, 255, 70), Color3.fromRGB(170, 255, 90), 4 },
	Shadow = { Color3.fromRGB(190, 80, 255), Color3.fromRGB(210, 120, 255), 5 },
	Thunderstorm = { Color3.fromRGB(255, 230, 80), Color3.fromRGB(255, 240, 120), 6 },
}
local SPARK = "rbxasset://textures/particles/sparkles_main.dds"
local RAINBOW = ColorSequence.new({
	ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 90, 90)),
	ColorSequenceKeypoint.new(0.25, Color3.fromRGB(255, 220, 80)),
	ColorSequenceKeypoint.new(0.5, Color3.fromRGB(90, 255, 140)),
	ColorSequenceKeypoint.new(0.75, Color3.fromRGB(90, 170, 255)),
	ColorSequenceKeypoint.new(1, Color3.fromRGB(220, 110, 255)),
})
local function sparkles(parent, color, rate, size, rainbow)
	local e = Instance.new("ParticleEmitter")
	e.Name = "EggSparkles"
	e.Texture = SPARK
	e.Color = rainbow and RAINBOW or ColorSequence.new(color)
	e.LightEmission = 1
	e.Rate = rate
	e.Lifetime = NumberRange.new(0.8, 1.4)
	e.Speed = NumberRange.new(0.5, 2)
	e.SpreadAngle = Vector2.new(180, 180)
	e.Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, size), NumberSequenceKeypoint.new(1, 0) })
	e.RotSpeed = NumberRange.new(-90, 90)
	e.Parent = parent
	return e
end
-- mutKey: the Secret egg's mutation (Golden / Rainbow / Void) - colours its aura
function EggVisual.Dress(m, eggKey, mutKey)
	local shell = m.PrimaryPart or m:FindFirstChildWhichIsA("BasePart", true)
	if not shell then
		return
	end
	local _, ext = m:GetBoundingBox()
	local h = ext.Y
	if eggKey == "Secret" then
		local mut = mutKey and Config.Mutations[mutKey]
		local col = mut and mut.Color or Color3.fromRGB(255, 70, 90)
		-- a shimmering energy shell just outside the egg (ForceField material = animated shimmer)
		for _, p in ipairs(m:GetDescendants()) do
			if p:IsA("BasePart") and p.Transparency < 0.5 and p.Material ~= Enum.Material.Neon then
				local aura = p:Clone()
				for _, ch in ipairs(aura:GetChildren()) do
					ch:Destroy()
				end
				aura.Name = "SecretAura"
				if aura:IsA("MeshPart") then
					aura.TextureID = ""
				end
				aura.Material = Enum.Material.ForceField
				aura.Color = col
				aura.Transparency = 0
				aura.Size = aura.Size * 1.12
				aura.CFrame = p.CFrame
				aura.CastShadow = false
				aura.Parent = p.Parent
			end
		end
		-- a glowing ring round its base
		local ring = Instance.new("Part")
		ring.Name = "SecretRing"
		ring.Shape = Enum.PartType.Cylinder
		ring.Material = Enum.Material.Neon
		ring.Color = col
		ring.Transparency = 0.2
		ring.Size = Vector3.new(0.15, ext.X * 1.45, ext.X * 1.45)
		ring.CFrame = CFrame.new(m:GetPivot().Position + Vector3.new(0, 0.1, 0)) * CFrame.Angles(0, 0, math.pi / 2)
		ring.Anchored = shell.Anchored
		ring.CanCollide, ring.CanQuery, ring.CanTouch, ring.CastShadow = false, false, false, false
		ring.Parent = m
		local l = Instance.new("PointLight")
		l.Color, l.Range, l.Brightness, l.Shadows = col, math.clamp(h * 4, 10, 28), 2.5, false
		l.Parent = shell
		sparkles(shell, col, 14, math.clamp(h * 0.18, 0.4, 1.4), mutKey == "Rainbow")
		return
	end
	local fx = FX[eggKey]
	if not fx then
		return
	end
	if fx[1] then
		local l = Instance.new("PointLight")
		l.Color, l.Range, l.Brightness, l.Shadows = fx[1], math.clamp(h * 3, 6, 16), 1, false
		l.Parent = shell
	end
	if fx[2] then
		sparkles(shell, fx[2], fx[3], math.clamp(h * 0.12, 0.25, 0.9))
	end
end

-- returns a Model with its pivot at the bottom centre
function EggVisual.Build(eggKey, sizeKey, scaleMul, mutKey)
	local size = Config.EggSizes[sizeKey or "Small"] or Config.EggSizes.Small
	local base, spot = EggVisual.Colors(eggKey)
	-- smooth Blender egg for this egg type (falls back to the old recoloured voxel egg)
	local eggs3D = Assets:FindFirstChild("Eggs3D")
	local tpl = eggs3D and eggs3D:FindFirstChild("Egg_" .. tostring(eggKey))
	local m = (tpl or Assets:WaitForChild("Egg")):Clone()
	m.Name = "Egg"
	for _, p in ipairs(m:GetDescendants()) do
		if p:IsA("BasePart") then
			p.Anchored = true
			p.CanCollide = false
			p.CanQuery = false
			p.CanTouch = false
			if not tpl then
				p.Color = (p.Name == "Spot") and spot or base
			end
		end
	end
	m:ScaleTo(EggVisual.BaseScale * size.Scale * (scaleMul or 1))
	m:SetAttribute("EggKey", eggKey)
	m:SetAttribute("Size", sizeKey or "Small")
	EggVisual.Dress(m, eggKey, mutKey)
	return m
end

-- unanchored + welded to one root part (for carrying in your arms)
function EggVisual.BuildWelded(eggKey, sizeKey, scaleMul, mutKey)
	local m = EggVisual.Build(eggKey, sizeKey, scaleMul, mutKey)
	local cf, ext = m:GetBoundingBox()
	local root = Instance.new("Part")
	root.Name = "EggRoot"
	root.Size = ext
	root.CFrame = cf
	root.Transparency = 1
	root.CanCollide, root.CanQuery, root.CanTouch = false, false, false
	root.Massless = true
	root.Parent = m
	for _, p in ipairs(m:GetDescendants()) do
		if p:IsA("BasePart") then
			p.Anchored = false
			p.Massless = true
			if p ~= root then
				local w = Instance.new("WeldConstraint")
				w.Part0, w.Part1 = root, p
				w.Parent = root
			end
		end
	end
	m.PrimaryPart = root
	return m, root
end

return EggVisual
