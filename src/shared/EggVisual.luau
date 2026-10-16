-- =====================================================================
--  EGG VISUAL  (ReplicatedStorage > EggVisual)
--  Builds the chunky voxel egg (made in Blender) in an egg's colours and
--  size. Used by nests, carried eggs, pen floors and UI previews.
-- =====================================================================
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage:WaitForChild("Config"))
local Assets = ReplicatedStorage:WaitForChild("V17Assets")
local CollectionService = game:GetService("CollectionService")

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
-- the best eggs' colour for their extra-epic dressing (EggVisual.Dress)
local EPIC = {
	Candy = Color3.fromRGB(255, 120, 210),
	Crystal = Color3.fromRGB(140, 230, 255),
	Wasteland = Color3.fromRGB(150, 255, 60),
	Shadow = Color3.fromRGB(190, 80, 255),
	Thunderstorm = Color3.fromRGB(255, 240, 110),
}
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
-- a shimmering energy shell just outside the egg (ForceField material = animated shimmer)
local function auraShell(m, col, name)
	for _, p in ipairs(m:GetDescendants()) do
		if p:IsA("BasePart") and p.Transparency < 0.5 and p.Material ~= Enum.Material.Neon then
			local aura = p:Clone()
			for _, ch in ipairs(aura:GetChildren()) do
				ch:Destroy()
			end
			aura.Name = name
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
end

-- STORM EGGS (a Disaster Forecast turned this stage's eggs): an electric shell, a little storm cloud
-- raining over it and a lightning bolt down to the egg (ClientFX flickers the bolt)
local function stormDress(m, shell, ext)
	local h = ext.Y
	local base = m:GetPivot().Position
	auraShell(m, Color3.fromRGB(110, 200, 255), "StormAura")
	local function piece(name, size, cf, color, mat, tr, shape)
		local q = Instance.new("Part")
		q.Name = name
		if shape then
			q.Shape = shape
		end
		q.Size, q.CFrame, q.Color = size, cf, color
		q.Material = mat
		q.Transparency = tr or 0
		q.Anchored = shell.Anchored
		q.CanCollide, q.CanQuery, q.CanTouch, q.CastShadow = false, false, false, false
		q.Parent = m
		return q
	end
	local top = base + Vector3.new(0, h * 1.35, 0)
	local w = ext.X
	local puffs = { { 0, 0, 0, 1 }, { -0.42, -0.05, 0.1, 0.75 }, { 0.42, -0.05, -0.1, 0.8 }, { 0.1, 0.2, 0.15, 0.7 } }
	local cloud
	for i, f in ipairs(puffs) do
		local d = w * 0.95 * f[4]
		local c = piece(
			"StormCloud",
			Vector3.new(d * 1.3, d * 0.75, d),
			CFrame.new(top + Vector3.new(f[1] * w, f[2] * h, f[3] * w)),
			i % 2 == 0 and Color3.fromRGB(42, 44, 58) or Color3.fromRGB(62, 66, 84),
			Enum.Material.SmoothPlastic,
			0,
			nil
		)
		local mesh = Instance.new("SpecialMesh")
		mesh.MeshType = Enum.MeshType.Sphere
		mesh.Parent = c
		cloud = cloud or c
	end
	-- rain falling out of the cloud
	local e = Instance.new("ParticleEmitter")
	e.Name = "StormRain"
	e.Texture = "rbxassetid://107181572552725"
	e.Color = ColorSequence.new(Color3.fromRGB(190, 220, 255))
	e.Orientation = Enum.ParticleOrientation.FacingCameraWorldUp
	e.EmissionDirection = Enum.NormalId.Bottom
	e.Size = NumberSequence.new(math.clamp(h * 0.15, 0.25, 0.8))
	e.Speed = NumberRange.new(h * 2.5, h * 3)
	e.Lifetime = NumberRange.new(0.3, 0.4)
	e.Rate = 25
	e.Transparency = NumberSequence.new(0.3)
	e.Parent = cloud
	-- a jagged bolt from the cloud to the egg's top (flickers on the client)
	local from, to = top - Vector3.new(0, h * 0.2, 0), base + Vector3.new(0, h * 0.95, 0)
	local pts = { from }
	for k = 1, 2 do
		local p = from:Lerp(to, k / 3)
		table.insert(pts, p + Vector3.new((k % 2 == 0 and 1 or -1) * w * 0.12, 0, 0))
	end
	table.insert(pts, to)
	for k = 1, #pts - 1 do
		local a1, b1 = pts[k], pts[k + 1]
		local seg = piece(
			"StormBolt",
			Vector3.new(w * 0.07, w * 0.07, (b1 - a1).Magnitude),
			CFrame.lookAt((a1 + b1) / 2, b1),
			Color3.fromRGB(255, 240, 120),
			Enum.Material.Neon,
			0
		)
		CollectionService:AddTag(seg, "StormBolt")
	end
	local l = Instance.new("PointLight")
	l.Color, l.Range, l.Brightness, l.Shadows = Color3.fromRGB(150, 210, 255), math.clamp(h * 4, 8, 22), 1.5, false
	l.Parent = shell
	sparkles(shell, Color3.fromRGB(255, 235, 110), 10, math.clamp(h * 0.14, 0.3, 1))
end

-- BIOME EGGS (Golden / Rainbow / Void version of a stage's egg): the SHELL itself changes, so each one
-- looks nothing like the normal egg - gold foil / a shell that cycles every colour / a pitch-black void egg
local function biomeDress(m, shell, ext, mutKey)
	local h = ext.Y
	local base = m:GetPivot().Position
	local R = ext.X * 0.62
	local function repaint(color, material)
		for _, p in ipairs(m:GetDescendants()) do
			if p:IsA("BasePart") and p.Transparency < 0.5 then
				if p:IsA("MeshPart") then
					p.TextureID = "" -- (the stage egg's painted texture would hide the new colour)
				end
				p.Color = color
				p.Material = material
			end
		end
	end
	local function deco(name, size, cf, color, mat, tr, shape)
		local q = Instance.new("Part")
		q.Name = name
		if shape then
			q.Shape = shape
		end
		q.Size, q.CFrame, q.Color = size, cf, color
		q.Material = mat or Enum.Material.Neon
		q.Transparency = tr or 0
		q.Anchored = shell.Anchored
		q.CanCollide, q.CanQuery, q.CanTouch, q.CastShadow = false, false, false, false
		q.Parent = m
		return q
	end
	local l = Instance.new("PointLight")
	l.Range, l.Shadows = math.clamp(h * 3.5, 8, 22), false
	l.Parent = shell
	if mutKey == "Golden" then
		repaint(Color3.fromRGB(255, 185, 30), Enum.Material.Metal) -- (polished gold: Foil + a bright light blew out)
		l.Color, l.Brightness, l.Range = Color3.fromRGB(255, 200, 80), 0.8, math.clamp(h * 2, 6, 12)
		local g = sparkles(shell, Color3.fromRGB(255, 225, 100), 14, math.clamp(h * 0.18, 0.35, 1.3))
		g.Acceleration = Vector3.new(0, -2, 0)
		g.Lifetime = NumberRange.new(1.2, 2)
	elseif mutKey == "Rainbow" then
		repaint(Color3.fromRGB(255, 120, 220), Enum.Material.SmoothPlastic)
		for _, p in ipairs(m:GetDescendants()) do
			if p:IsA("BasePart") then
				CollectionService:AddTag(p, "RainbowCycle") -- (ClientFX spins the hue)
			end
		end
		auraShell(m, Color3.fromRGB(255, 255, 255), "RainbowAura")
		for _, p in ipairs(m:GetDescendants()) do
			if p.Name == "RainbowAura" then
				p:SetAttribute("HueOffset", 0.5) -- (the shimmer is the opposite colour to the shell)
				CollectionService:AddTag(p, "RainbowCycle")
			end
		end
		l.Color, l.Brightness = Color3.fromRGB(255, 255, 255), 2
		sparkles(shell, Color3.new(1, 1, 1), 18, math.clamp(h * 0.16, 0.35, 1.2), true)
	elseif mutKey == "Void" then
		repaint(Color3.fromRGB(16, 6, 30), Enum.Material.SmoothPlastic)
		auraShell(m, Color3.fromRGB(150, 70, 255), "VoidAura")
		l.Color, l.Brightness = Color3.fromRGB(150, 70, 255), 2.5
		local field = deco(
			"VoidField",
			Vector3.new(R * 2.8, R * 2.8, R * 2.8),
			CFrame.new(base + Vector3.new(0, h * 0.5, 0)),
			Color3.fromRGB(150, 70, 255),
			Enum.Material.SmoothPlastic,
			1,
			Enum.PartType.Ball
		)
		local e = Instance.new("ParticleEmitter")
		e.Name = "VoidPull"
		e.Texture = SPARK
		e.Color = ColorSequence.new(Color3.fromRGB(200, 120, 255), Color3.fromRGB(60, 10, 120))
		e.LightEmission = 0.8
		e.Shape = Enum.ParticleEmitterShape.Sphere
		e.ShapeStyle = Enum.ParticleEmitterShapeStyle.Surface
		e.ShapeInOut = Enum.ParticleEmitterShapeInOut.Inward
		e.Speed = NumberRange.new(R * 2, R * 2.6)
		e.Lifetime = NumberRange.new(0.5, 0.6)
		e.Rate = 26
		e.Size = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 0.15),
			NumberSequenceKeypoint.new(0.7, math.clamp(h * 0.12, 0.3, 1)),
			NumberSequenceKeypoint.new(1, 0),
		})
		e.Parent = field
	end
end

-- mutKey: the Secret egg's mutation (Golden / Rainbow / Void) - colours its aura
function EggVisual.Dress(m, eggKey, mutKey)
	local shell = m.PrimaryPart or m:FindFirstChildWhichIsA("BasePart", true)
	if not shell then
		return
	end
	local _, ext = m:GetBoundingBox()
	local h = ext.Y
	if m:GetAttribute("Size") == "Storm" and eggKey ~= "Secret" then
		stormDress(m, shell, ext)
		return
	end
	if eggKey ~= "Secret" and mutKey and Config.Mutations[mutKey] then
		biomeDress(m, shell, ext, mutKey)
		return
	end
	if eggKey == "Secret" then
		local mut = mutKey and Config.Mutations[mutKey]
		local col = mut and mut.Color or Color3.fromRGB(255, 70, 90)
		auraShell(m, col, "SecretAura")
		local base = m:GetPivot().Position
		local R = ext.X * 0.72 -- (just outside the egg)
		local function deco(name, size, cf, color, mat, tr, shape)
			local q = Instance.new("Part")
			q.Name = name
			if shape then
				q.Shape = shape
			end
			q.Size, q.CFrame, q.Color = size, cf, color
			q.Material = mat or Enum.Material.Neon
			q.Transparency = tr or 0
			q.Anchored = shell.Anchored
			q.CanCollide, q.CanQuery, q.CanTouch, q.CastShadow = false, false, false, false
			q.Parent = m
			return q
		end
		local l = Instance.new("PointLight")
		l.Color, l.Range, l.Brightness, l.Shadows = col, math.clamp(h * 4, 10, 28), 2.5, false
		l.Parent = shell
		if mutKey == "Rainbow" then
			-- RAINBOW: the aura cycles through every colour (ClientFX spins the hue)
			for _, a in ipairs(m:GetDescendants()) do
				if a.Name == "SecretAura" then
					CollectionService:AddTag(a, "RainbowCycle")
				end
			end
			sparkles(shell, col, 18, math.clamp(h * 0.18, 0.4, 1.4), true)
		elseif mutKey == "Void" then
			-- VOID: purple specks sucked INTO the egg, like a black hole
			local field = deco(
				"VoidField",
				Vector3.new(R * 3.2, R * 3.2, R * 3.2),
				CFrame.new(base + Vector3.new(0, h * 0.5, 0)),
				col,
				Enum.Material.SmoothPlastic,
				1,
				Enum.PartType.Ball
			)
			local e = Instance.new("ParticleEmitter")
			e.Name = "VoidPull"
			e.Texture = SPARK
			e.Color = ColorSequence.new(Color3.fromRGB(200, 120, 255), Color3.fromRGB(60, 10, 120))
			e.LightEmission = 0.8
			e.Shape = Enum.ParticleEmitterShape.Sphere
			e.ShapeStyle = Enum.ParticleEmitterShapeStyle.Surface
			e.ShapeInOut = Enum.ParticleEmitterShapeInOut.Inward
			e.Speed = NumberRange.new(R * 2.2, R * 2.8)
			e.Lifetime = NumberRange.new(0.5, 0.6)
			e.Rate = 30
			e.Size = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 0.15),
				NumberSequenceKeypoint.new(0.7, math.clamp(h * 0.12, 0.3, 1)),
				NumberSequenceKeypoint.new(1, 0),
			})
			e.Parent = field
			sparkles(shell, col, 6, math.clamp(h * 0.14, 0.3, 1.1))
		else
			-- GOLDEN: gold glitter drifting down
			local g = sparkles(shell, Color3.fromRGB(255, 215, 80), 16, math.clamp(h * 0.2, 0.4, 1.5))
			g.Acceleration = Vector3.new(0, -2, 0)
			g.Lifetime = NumberRange.new(1.2, 2)
		end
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
	-- THE BEST EGGS (owner: "10000x cooler" - and each DIFFERENT): every one its own effect
	local epic = EPIC[eggKey]
	if epic then
		local pos = m:GetPivot().Position
		local R = ext.X * 0.6
		local function emitter(name, parent, props)
			local e = Instance.new("ParticleEmitter")
			e.Name = name
			e.Texture = SPARK
			for k, v in pairs(props) do
				(e :: any)[k] = v
			end
			e.Parent = parent
			return e
		end
		local function zone(name, size, cf) -- an invisible part the effect comes out of
			local z = Instance.new("Part")
			z.Name = name
			z.Size, z.CFrame = size, cf
			z.Transparency = 1
			z.Anchored = shell.Anchored
			z.CanCollide, z.CanQuery, z.CanTouch, z.CastShadow = false, false, false, false
			z.Parent = m
			return z
		end
		local px = math.clamp(h * 0.14, 0.3, 1.2)
		if eggKey == "Candy" then -- rainbow sprinkles raining down
			local top =
				zone("SprinkleSky", Vector3.new(R * 3, 0.2, R * 3), CFrame.new(pos + Vector3.new(0, h * 1.3, 0)))
			emitter("Sprinkles", top, {
				Texture = "rbxasset://textures/particles/SquareParticle.png",
				Color = ColorSequence.new({
					ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 90, 170)),
					ColorSequenceKeypoint.new(0.33, Color3.fromRGB(120, 220, 255)),
					ColorSequenceKeypoint.new(0.66, Color3.fromRGB(255, 220, 80)),
					ColorSequenceKeypoint.new(1, Color3.fromRGB(140, 255, 120)),
				}),
				EmissionDirection = Enum.NormalId.Bottom,
				Speed = NumberRange.new(h * 0.6, h),
				Rotation = NumberRange.new(0, 360),
				RotSpeed = NumberRange.new(-200, 200),
				Lifetime = NumberRange.new(1.2, 1.6),
				Rate = 30,
				Size = NumberSequence.new(px * 0.35),
				Squash = NumberSequence.new(1.6),
				LightEmission = 0.3,
			})
		elseif eggKey == "Crystal" then -- rainbow prism sparkles + light shafts rising
			local ground = zone(
				"PrismGround",
				Vector3.new(0.2, R * 2.4, R * 2.4),
				CFrame.new(pos + Vector3.new(0, 0.1, 0)) * CFrame.Angles(0, 0, math.pi / 2)
			)
			ground.Shape = Enum.PartType.Cylinder
			emitter("Shafts", ground, {
				Color = ColorSequence.new(Color3.new(1, 1, 1), epic),
				Shape = Enum.ParticleEmitterShape.Disc,
				EmissionDirection = Enum.NormalId.Right,
				Speed = NumberRange.new(h * 1.2, h * 2),
				Lifetime = NumberRange.new(0.8, 1.3),
				Rate = 14,
				Squash = NumberSequence.new(2.5),
				Size = NumberSequence.new(px, 0),
				Transparency = NumberSequence.new(0.1, 1),
				LightEmission = 1,
			})
			emitter("Prism", shell, {
				Color = ColorSequence.new({
					ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 120, 200)),
					ColorSequenceKeypoint.new(0.5, Color3.fromRGB(120, 230, 255)),
					ColorSequenceKeypoint.new(1, Color3.fromRGB(200, 140, 255)),
				}),
				SpreadAngle = Vector2.new(180, 180),
				Speed = NumberRange.new(1, 3),
				Lifetime = NumberRange.new(0.8, 1.4),
				Rate = 20,
				Size = NumberSequence.new(px, 0),
				LightEmission = 1,
			})
		elseif eggKey == "Wasteland" then -- toxic bubbles rising + a low green fog
			local ground =
				zone("ToxicGround", Vector3.new(R * 2.4, 0.2, R * 2.4), CFrame.new(pos + Vector3.new(0, 0.3, 0)))
			emitter("Bubbles", ground, {
				Texture = "rbxasset://textures/particles/forcefield_glow_main.dds",
				Color = ColorSequence.new(Color3.fromRGB(150, 255, 60)),
				EmissionDirection = Enum.NormalId.Top,
				Speed = NumberRange.new(h * 0.4, h * 0.8),
				Lifetime = NumberRange.new(1.2, 2),
				Rate = 12,
				Size = NumberSequence.new({
					NumberSequenceKeypoint.new(0, px * 0.4),
					NumberSequenceKeypoint.new(1, px * 0.9),
				}),
				Transparency = NumberSequence.new(0.2, 1),
				LightEmission = 0.6,
			})
			emitter("Fog", ground, {
				Texture = "rbxasset://textures/particles/smoke_main.dds",
				Color = ColorSequence.new(Color3.fromRGB(110, 200, 50)),
				Speed = NumberRange.new(0.3, 0.8),
				SpreadAngle = Vector2.new(80, 10),
				Lifetime = NumberRange.new(2, 3),
				Rate = 5,
				Size = NumberSequence.new(px * 2.5, px * 4),
				Transparency = NumberSequence.new(0.7, 1),
			})
		elseif eggKey == "Shadow" then -- dark smoke rising + purple embers pulled in
			-- (dark and unlit, rising from round its base: lit smoke showed pale grey and hid the whole egg)
			local base = zone("SmokeBase", Vector3.new(R * 2.6, 0.2, R * 2.6), CFrame.new(pos + Vector3.new(0, 0.4, 0)))
			emitter("ShadowSmoke", base, {
				Texture = "rbxasset://textures/particles/smoke_main.dds",
				Color = ColorSequence.new(Color3.fromRGB(14, 4, 24)),
				LightInfluence = 0,
				EmissionDirection = Enum.NormalId.Top,
				Speed = NumberRange.new(0.8, 1.8),
				SpreadAngle = Vector2.new(20, 20),
				Lifetime = NumberRange.new(1.2, 2),
				Rate = 6,
				Size = NumberSequence.new(px * 1.2, px * 2.6),
				Transparency = NumberSequence.new(0.5, 1),
			})
			local field =
				zone("EmberField", Vector3.new(R * 3.4, R * 3.4, R * 3.4), CFrame.new(pos + Vector3.new(0, h * 0.5, 0)))
			field.Shape = Enum.PartType.Ball
			emitter("Embers", field, {
				Color = ColorSequence.new(Color3.fromRGB(220, 120, 255), Color3.fromRGB(90, 20, 160)),
				Shape = Enum.ParticleEmitterShape.Sphere,
				ShapeStyle = Enum.ParticleEmitterShapeStyle.Surface,
				ShapeInOut = Enum.ParticleEmitterShapeInOut.Inward,
				Speed = NumberRange.new(R * 1.6, R * 2.2),
				Lifetime = NumberRange.new(0.7, 0.9),
				Rate = 18,
				Size = NumberSequence.new(px * 0.5, 0),
				LightEmission = 1,
			})
		elseif eggKey == "Thunderstorm" then -- electric sparks crackling
			emitter("Sparks", shell, {
				Color = ColorSequence.new(Color3.new(1, 1, 1), Color3.fromRGB(255, 240, 110)),
				SpreadAngle = Vector2.new(180, 180),
				Speed = NumberRange.new(6, 12),
				Lifetime = NumberRange.new(0.08, 0.18),
				Rate = 40,
				Squash = NumberSequence.new(3),
				Size = NumberSequence.new(px * 0.6, 0),
				LightEmission = 1,
			})
		end
		local l = Instance.new("PointLight")
		l.Color, l.Range, l.Brightness, l.Shadows = epic, math.clamp(h * 5, 12, 30), 2.2, false
		l.Parent = shell
	end
end

-- returns a Model with its pivot at the bottom centre
function EggVisual.Build(eggKey, sizeKey, scaleMul, mutKey)
	local size = Config.EggSizes[sizeKey or "Small"] or Config.EggSizes.Small
	mutKey = mutKey or size.Mut -- (a Golden / Rainbow / Void biome egg wears its mutation)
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
