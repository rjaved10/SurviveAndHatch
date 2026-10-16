-- =====================================================================
--  PET MODELS  (ReplicatedStorage > PetModels)
--  Builds a cute, detailed pet model out of parts for any pet in Config.
--  PetModels.Build(def, scale) -> Model (PrimaryPart = Root, faces -Z)
--  PetModels.BuildEgg(eggDef, scale) -> Model
-- =====================================================================
local PetModels = {}

local BLACK = Color3.fromRGB(25, 25, 30)
local WHITE = Color3.fromRGB(255, 255, 255)
local PINK = Color3.fromRGB(255, 150, 170)
local BEAK = Color3.fromRGB(255, 170, 40)

local function makePart(model, name, shape, size, cf, color, material, transparency)
	local p = Instance.new("Part")
	p.Name = name
	p.Anchored = true
	p.CanCollide = false
	p.CanQuery = false
	p.CanTouch = false
	p.CastShadow = false
	p.Massless = true
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	p.Material = material or Enum.Material.SmoothPlastic
	p.Color = color
	p.Transparency = transparency or 0
	if shape == "Ball" then
		p.Shape = Enum.PartType.Ball
	elseif shape == "Cylinder" then
		p.Shape = Enum.PartType.Cylinder
	elseif shape == "Ellipsoid" then
		local m = Instance.new("SpecialMesh")
		m.MeshType = Enum.MeshType.Sphere
		m.Parent = p
	elseif shape == "Wedge" then
		local m = Instance.new("SpecialMesh")
		m.MeshType = Enum.MeshType.Wedge
		m.Parent = p
	end
	p.Size = size
	p.CFrame = cf
	p.Parent = model
	return p
end

local function builder(model, scale)
	local B = {}
	function B.add(name, shape, size, pos, color, rot, material, transparency)
		local cf = CFrame.new(pos * scale)
		if rot then
			cf = cf * CFrame.Angles(math.rad(rot.X), math.rad(rot.Y), math.rad(rot.Z))
		end
		return makePart(model, name, shape, size * scale, cf, color, material, transparency)
	end
	B.scale = scale
	-- mark a part as a moving limb: the client swings/steps/flaps/wags it around `pivot`
	function B.anim(part, kind, pivot, phase)
		part:SetAttribute("Anim", kind)
		part:SetAttribute("Pivot", pivot * scale)
		part:SetAttribute("Phase", phase or 1)
		return part
	end
	return B
end

-- Big shiny cartoon eyes
local function eyes(B, headPos, headR, spread, height)
	for _, side in ipairs({ -1, 1 }) do
		local base = headPos + Vector3.new(side * spread, height, -headR * 0.86)
		B.add("EyeWhite", "Ellipsoid", Vector3.new(0.44, 0.5, 0.3), base, WHITE)
		B.add(
			"Iris",
			"Ellipsoid",
			Vector3.new(0.34, 0.4, 0.2),
			base + Vector3.new(0, -0.03, -0.08),
			B.eyeColor or Color3.fromRGB(70, 45, 30)
		)
		B.add("Pupil", "Ellipsoid", Vector3.new(0.22, 0.28, 0.16), base + Vector3.new(0, -0.04, -0.13), BLACK)
		B.add(
			"Shine",
			"Ball",
			Vector3.new(0.11, 0.11, 0.11),
			base + Vector3.new(side * -0.06, 0.08, -0.2),
			WHITE,
			nil,
			Enum.Material.Neon
		)
		B.add(
			"Shine",
			"Ball",
			Vector3.new(0.05, 0.05, 0.05),
			base + Vector3.new(side * 0.05, -0.1, -0.2),
			WHITE,
			nil,
			Enum.Material.Neon
		)
	end
	-- blush
	for _, side in ipairs({ -1, 1 }) do
		B.add(
			"Blush",
			"Ellipsoid",
			Vector3.new(0.3, 0.14, 0.1),
			headPos + Vector3.new(side * (spread + 0.2), height - 0.28, -headR * 0.8),
			PINK,
			nil,
			nil,
			0.25
		)
	end
end

local function legs(B, color, hipY, xs, zs, pawColor)
	-- hipY: height of the hip joints (they sit INSIDE the body so the legs never float)
	local legLen = hipY + 0.86 -- paws always end on the ground (y = -1)
	for i, x in ipairs(xs) do
		for j, z in ipairs(zs) do
			local phase = ((i + j) % 2 == 0) and 1 or -1
			local hip = Vector3.new(x, hipY, z)
			B.anim(B.add("Thigh", "Ball", Vector3.new(0.66, 0.66, 0.66), hip, color), "Swing", hip, phase)
			B.anim(
				B.add(
					"Leg",
					"Cylinder",
					Vector3.new(legLen, 0.4, 0.4),
					hip - Vector3.new(0, legLen / 2, 0),
					color,
					Vector3.new(0, 0, 90)
				),
				"Swing",
				hip,
				phase
			)
			local paw = Vector3.new(x, -0.86, z - 0.06)
			B.anim(B.add("Paw", "Ellipsoid", Vector3.new(0.56, 0.3, 0.66), paw, pawColor or color), "Swing", hip, phase)
			for t = -1, 1 do
				B.anim(
					B.add("Toe", "Ball", Vector3.new(0.13, 0.13, 0.13), paw + Vector3.new(t * 0.15, -0.02, -0.3), PINK),
					"Swing",
					hip,
					phase
				)
			end
		end
	end
end

-- (rarity rank - the same ladder as Config.Rarities; PetModels doesn't require Config)
local RANK = {
	Common = 1,
	Uncommon = 2,
	Rare = 3,
	Epic = 4,
	Legendary = 5,
	Mythic = 6,
	Cosmic = 7,
	Secret = 8,
	Eternal = 9,
	Omega = 10,
}
local function atLeast(rarity, than)
	return (RANK[rarity or ""] or 0) >= RANK[than]
end

local function accent(def)
	if atLeast(def.Rarity, "Legendary") then
		return Enum.Material.Neon
	end
	return Enum.Material.SmoothPlastic
end

-- ---------------- Body plans ----------------
local Kinds = {}

local function quadruped(B, def, opts)
	local c1, c2 = def.C1, def.C2
	local headPos = Vector3.new(0, 0.95, -0.85)
	local bs = opts.body or Vector3.new(1.5, 1.25, 1.9)
	B.eyeColor = opts.eye or c1:Lerp(BLACK, 0.55)
	-- two overlapping body shapes read as a real chest and hips
	B.add("Chest", "Ellipsoid", Vector3.new(bs.X, bs.Y * 1.05, bs.Z * 0.72), Vector3.new(0, 0.22, -0.05), c1)
	B.add("Hips", "Ellipsoid", Vector3.new(bs.X * 0.94, bs.Y * 0.95, bs.Z * 0.7), Vector3.new(0, 0.18, 0.55), c1)
	B.add("Belly", "Ellipsoid", Vector3.new(bs.X * 0.72, bs.Y * 0.75, bs.Z * 0.62), Vector3.new(0, 0.02, 0.05), c2)
	B.add("Neck", "Ball", Vector3.new(1.0, 1.0, 1.0), Vector3.new(0, 0.55, -0.48), c1)
	B.add("ChestFluff", "Ellipsoid", Vector3.new(0.85, 0.75, 0.5), Vector3.new(0, 0.35, -0.72), c2)
	B.add("Head", "Ball", Vector3.new(1.7, 1.7, 1.7), headPos, c1)
	for _, sx in ipairs({ -1, 1 }) do
		B.add("Cheek", "Ball", Vector3.new(0.62, 0.55, 0.55), headPos + Vector3.new(sx * 0.55, -0.38, -0.32), c1)
	end
	local snoutLen = opts.snout or 0.55
	B.add(
		"Snout",
		"Ellipsoid",
		Vector3.new(0.85, 0.58, snoutLen + 0.25),
		headPos + Vector3.new(0, -0.24, -0.66 - snoutLen * 0.3),
		c2
	)
	B.add(
		"Nose",
		"Ellipsoid",
		Vector3.new(0.3, 0.2, 0.2),
		headPos + Vector3.new(0, -0.07, -0.86 - snoutLen * 0.55),
		BLACK
	)
	B.add(
		"NoseShine",
		"Ball",
		Vector3.new(0.07, 0.07, 0.07),
		headPos + Vector3.new(0.06, -0.02, -0.95 - snoutLen * 0.55),
		WHITE,
		nil,
		Enum.Material.Neon
	)
	-- open happy mouth with a tongue
	B.add(
		"Mouth",
		"Ellipsoid",
		Vector3.new(0.42, 0.24, 0.12),
		headPos + Vector3.new(0, -0.44, -0.86 - snoutLen * 0.35),
		Color3.fromRGB(120, 30, 40)
	)
	B.add(
		"Tongue",
		"Ellipsoid",
		Vector3.new(0.24, 0.12, 0.1),
		headPos + Vector3.new(0, -0.5, -0.9 - snoutLen * 0.35),
		Color3.fromRGB(255, 110, 130)
	)
	eyes(B, headPos, 0.82, 0.33, 0.14)
	legs(B, c1, -0.08, { -0.43, 0.43 }, { -0.28, 0.78 }, c2:Lerp(c1, 0.4))
	B.top, B.back = headPos + Vector3.new(0, 0.85, 0), Vector3.new(0, 0.85, 0.35)
	return headPos
end

Kinds.Dog = function(B, def)
	local h = quadruped(B, def, {})
	for _, s in ipairs({ -1, 1 }) do
		B.add(
			"Ear",
			"Ellipsoid",
			Vector3.new(0.3, 0.85, 0.55),
			h + Vector3.new(s * 0.72, -0.05, 0.05),
			def.C1:Lerp(BLACK, 0.25),
			Vector3.new(0, 0, s * 18)
		)
	end
	B.anim(
		B.add(
			"Tail",
			"Cylinder",
			Vector3.new(0.8, 0.22, 0.22),
			Vector3.new(0, 0.75, 1.3),
			def.C1,
			Vector3.new(0, 90, 55)
		),
		"Wag",
		Vector3.new(0, 0.5, 1.0)
	)
	B.add(
		"Collar",
		"Cylinder",
		Vector3.new(0.18, 1.05, 1.05),
		h + Vector3.new(0, -0.62, 0.25),
		Color3.fromRGB(220, 50, 60),
		Vector3.new(80, 90, 0)
	)
end

local function pointyEars(B, h, c1, c2, size)
	size = size or 1
	for _, s in ipairs({ -1, 1 }) do
		B.add(
			"Ear",
			"Wedge",
			Vector3.new(0.18, 0.6 * size, 0.5 * size),
			h + Vector3.new(s * 0.45, 0.78, 0.05),
			c1,
			Vector3.new(0, 0, s * -15)
		)
		B.add(
			"EarIn",
			"Wedge",
			Vector3.new(0.1, 0.42 * size, 0.3 * size),
			h + Vector3.new(s * 0.45, 0.72, -0.04),
			c2,
			Vector3.new(0, 0, s * -15)
		)
	end
end

Kinds.Cat = function(B, def)
	local h = quadruped(B, def, { snout = 0.25 })
	pointyEars(B, h, def.C1, PINK)
	B.anim(
		B.add(
			"Tail1",
			"Cylinder",
			Vector3.new(0.9, 0.22, 0.22),
			Vector3.new(0, 0.55, 1.35),
			def.C1,
			Vector3.new(0, 90, 35)
		),
		"Wag",
		Vector3.new(0, 0.5, 1.0)
	)
	B.anim(
		B.add(
			"Tail2",
			"Cylinder",
			Vector3.new(0.7, 0.22, 0.22),
			Vector3.new(0, 1.15, 1.6),
			def.C1,
			Vector3.new(0, 90, 80)
		),
		"Wag",
		Vector3.new(0, 0.5, 1.0)
	)
	B.anim(
		B.add("TailTip", "Ball", Vector3.new(0.28, 0.28, 0.28), Vector3.new(0, 1.5, 1.62), def.C2),
		"Wag",
		Vector3.new(0, 0.5, 1.0)
	)
	for _, s in ipairs({ -1, 1 }) do
		B.add(
			"Whisker",
			"Block",
			Vector3.new(0.5, 0.03, 0.03),
			h + Vector3.new(s * 0.5, -0.25, -0.78),
			BLACK,
			Vector3.new(0, 0, s * 8)
		)
	end
end

Kinds.Fox = function(B, def)
	local h = quadruped(B, def, { snout = 0.75 })
	pointyEars(B, h, def.C1, def.C2, 1.3)
	B.anim(
		B.add(
			"Tail",
			"Ellipsoid",
			Vector3.new(0.75, 0.75, 1.6),
			Vector3.new(0, 0.75, 1.55),
			def.C1,
			Vector3.new(-35, 0, 0),
			accent(def)
		),
		"Wag",
		Vector3.new(0, 0.5, 1.0)
	)
	B.anim(
		B.add("TailTip", "Ellipsoid", Vector3.new(0.6, 0.6, 0.6), Vector3.new(0, 1.2, 2.15), def.C2),
		"Wag",
		Vector3.new(0, 0.5, 1.0)
	)
end

Kinds.Wolf = function(B, def)
	local h = quadruped(B, def, { snout = 0.9, body = Vector3.new(1.55, 1.3, 2.1) })
	pointyEars(B, h, def.C1, def.C2, 1.2)
	B.add("Mane", "Ellipsoid", Vector3.new(1.6, 1.2, 0.9), h + Vector3.new(0, -0.55, 0.45), def.C2)
	B.anim(
		B.add(
			"Tail",
			"Ellipsoid",
			Vector3.new(0.6, 0.6, 1.5),
			Vector3.new(0, 0.55, 1.6),
			def.C1,
			Vector3.new(-20, 0, 0)
		),
		"Wag",
		Vector3.new(0, 0.5, 1.0)
	)
	for i = -1, 1 do
		B.add(
			"Bolt",
			"Block",
			Vector3.new(0.1, 0.5, 0.1),
			Vector3.new(i * 0.35, 0.95, 0.4),
			Color3.fromRGB(255, 240, 90),
			Vector3.new(0, 0, 25),
			Enum.Material.Neon
		)
	end
end

Kinds.Bear = function(B, def)
	local h = quadruped(B, def, { snout = 0.4, body = Vector3.new(1.9, 1.5, 2.0) })
	for _, s in ipairs({ -1, 1 }) do
		B.add("Ear", "Ball", Vector3.new(0.55, 0.55, 0.55), h + Vector3.new(s * 0.6, 0.6, 0.1), def.C1)
		B.add("EarIn", "Ball", Vector3.new(0.32, 0.32, 0.32), h + Vector3.new(s * 0.6, 0.6, -0.08), def.C2)
	end
	B.anim(
		B.add("Tail", "Ball", Vector3.new(0.45, 0.45, 0.45), Vector3.new(0, 0.3, 1.25), def.C1),
		"Wag",
		Vector3.new(0, 0.5, 1.0)
	)
	for i = 1, 4 do
		B.add(
			"Crack",
			"Block",
			Vector3.new(0.08, 0.08, 0.7),
			Vector3.new(-0.5 + i * 0.22, 0.85, 0.2 + (i % 2) * 0.2),
			def.C2,
			Vector3.new(0, i * 30, 0),
			Enum.Material.Neon
		)
	end
end

Kinds.Bunny = function(B, def)
	local h = quadruped(B, def, { snout = 0.2, body = Vector3.new(1.4, 1.2, 1.6) })
	for _, s in ipairs({ -1, 1 }) do
		B.add(
			"Ear",
			"Ellipsoid",
			Vector3.new(0.38, 1.3, 0.26),
			h + Vector3.new(s * 0.32, 1.25, 0.1),
			def.C1,
			Vector3.new(-10, 0, s * -12)
		)
		B.add(
			"EarIn",
			"Ellipsoid",
			Vector3.new(0.22, 1.0, 0.1),
			h + Vector3.new(s * 0.32, 1.22, -0.03),
			def.C2,
			Vector3.new(-10, 0, s * -12)
		)
	end
	B.anim(
		B.add("Tail", "Ball", Vector3.new(0.55, 0.55, 0.55), Vector3.new(0, 0.35, 1.15), def.C2, nil, accent(def)),
		"Wag",
		Vector3.new(0, 0.5, 1.0)
	)
	for _, s in ipairs({ -1, 1 }) do
		B.add("Tooth", "Block", Vector3.new(0.1, 0.16, 0.05), h + Vector3.new(s * 0.06, -0.48, -0.86), WHITE)
	end
end

Kinds.Unicorn = function(B, def)
	local h = quadruped(B, def, { snout = 0.85, body = Vector3.new(1.5, 1.35, 2.2) })
	pointyEars(B, h, def.C1, def.C2, 0.9)
	-- spiral horn (stacked rings)
	for i = 0, 4 do
		local s = 0.34 - i * 0.06
		B.add(
			"Horn",
			"Cylinder",
			Vector3.new(0.22, s, s),
			h + Vector3.new(0, 0.85 + i * 0.2, -0.35 - i * 0.06),
			Color3.fromRGB(255, 225, 120),
			Vector3.new(0, 0, 90 - 15),
			Enum.Material.Neon
		)
	end
	-- rainbow mane
	local mane = { Color3.fromRGB(255, 90, 140), Color3.fromRGB(255, 200, 80), Color3.fromRGB(110, 230, 140), def.C2 }
	for i, c in ipairs(mane) do
		B.add("Mane", "Ball", Vector3.new(0.55, 0.55, 0.55), h + Vector3.new(0, 0.55 - i * 0.22, 0.45 + i * 0.25), c)
	end
	B.anim(
		B.add(
			"Tail",
			"Ellipsoid",
			Vector3.new(0.45, 0.45, 1.4),
			Vector3.new(0, 0.5, 1.6),
			def.C2,
			Vector3.new(-30, 0, 0),
			Enum.Material.Neon
		),
		"Wag",
		Vector3.new(0, 0.5, 1.0)
	)
end

Kinds.Dragon = function(B, def)
	local c1, c2 = def.C1, def.C2
	local mat = accent(def)
	local dark = c1:Lerp(BLACK, 0.3)
	-- long scaly body with belly plates
	B.add("Body", "Ellipsoid", Vector3.new(1.45, 1.3, 2.5), Vector3.new(0, 0.35, 0.35), c1)
	for i = 0, 3 do
		B.add(
			"Belly",
			"Ellipsoid",
			Vector3.new(1.0 - i * 0.08, 0.35, 0.55),
			Vector3.new(0, -0.18 + i * 0.03, -0.45 + i * 0.5),
			c2
		)
	end
	-- S-shaped neck up to the head
	local neck = { Vector3.new(0, 0.95, -0.7), Vector3.new(0, 1.4, -1.0), Vector3.new(0, 1.8, -1.2) }
	for i, p in ipairs(neck) do
		B.add("Neck", "Ball", Vector3.new(0.95 - i * 0.08, 0.95 - i * 0.08, 0.95 - i * 0.08), p, c1)
		B.add("NeckPlate", "Ellipsoid", Vector3.new(0.6, 0.3, 0.5), p + Vector3.new(0, -0.25, -0.28), c2)
	end
	-- head: skull, long snout, jaw, nostrils, brow ridges and horns
	local h = Vector3.new(0, 2.15, -1.55)
	B.top, B.back = h + Vector3.new(0, 0.55, 0.1), Vector3.new(0, 1.0, 0.6)
	B.add("Head", "Ellipsoid", Vector3.new(1.15, 1.0, 1.25), h, c1)
	B.add("Snout", "Ellipsoid", Vector3.new(0.78, 0.55, 1.05), h + Vector3.new(0, -0.15, -0.8), c1)
	B.add("Jaw", "Ellipsoid", Vector3.new(0.7, 0.3, 0.95), h + Vector3.new(0, -0.42, -0.65), c2)
	for _, sx in ipairs({ -1, 1 }) do
		B.add("Nostril", "Ball", Vector3.new(0.13, 0.13, 0.13), h + Vector3.new(sx * 0.18, -0.02, -1.3), BLACK)
		B.add(
			"Brow",
			"Wedge",
			Vector3.new(0.12, 0.25, 0.5),
			h + Vector3.new(sx * 0.32, 0.35, -0.38),
			dark,
			Vector3.new(0, 180, sx * 20)
		)
		-- two-part curved horns sweeping back
		B.add(
			"Horn",
			"Cylinder",
			Vector3.new(0.65, 0.2, 0.2),
			h + Vector3.new(sx * 0.36, 0.55, 0.25),
			c2,
			Vector3.new(0, 90, 55),
			mat
		)
		B.add(
			"HornTip",
			"Cylinder",
			Vector3.new(0.5, 0.13, 0.13),
			h + Vector3.new(sx * 0.4, 0.85, 0.62),
			c2,
			Vector3.new(0, 90, 25),
			mat
		)
		B.add(
			"Frill",
			"Wedge",
			Vector3.new(0.08, 0.45, 0.45),
			h + Vector3.new(sx * 0.55, 0.05, 0.3),
			c2,
			Vector3.new(0, 0, sx * -35),
			mat
		)
		B.add(
			"Fang",
			"Wedge",
			Vector3.new(0.07, 0.16, 0.1),
			h + Vector3.new(sx * 0.22, -0.4, -1.12),
			WHITE,
			Vector3.new(180, 0, 0)
		)
	end
	eyes(B, h + Vector3.new(0, 0.05, 0.05), 0.6, 0.3, 0.1)
	-- big bat wings: arm, three fingers and a membrane between each
	for _, s in ipairs({ -1, 1 }) do
		local shoulder = Vector3.new(s * 0.6, 0.95, -0.1)
		B.anim(
			B.add(
				"WingArm",
				"Cylinder",
				Vector3.new(1.4, 0.2, 0.2),
				shoulder + Vector3.new(s * 0.65, 0.35, 0),
				dark,
				Vector3.new(0, 0, s * 28)
			),
			"Flap",
			shoulder,
			s
		)
		local hand = shoulder + Vector3.new(s * 1.25, 0.7, 0)
		for f = 0, 2 do
			local tip = hand + Vector3.new(s * (0.9 - f * 0.15), -0.35 - f * 0.45, 0.35 + f * 0.55)
			local mid = (hand + tip) / 2
			local len = (tip - hand).Magnitude
			local finger = B.add("WingFinger", "Block", Vector3.new(0.1, 0.1, len), mid, dark)
			finger.CFrame = CFrame.lookAt(mid * B.scale, tip * B.scale)
			B.anim(finger, "Flap", shoulder, s)
			-- membrane: a thin sheet hanging from the finger down towards the body
			local mem = B.add(
				"Wing",
				"Block",
				Vector3.new(0.05, 0.85, len * 0.95),
				mid + Vector3.new(-s * 0.12, -0.4, 0),
				c2,
				nil,
				mat,
				0.1
			)
			mem.CFrame = CFrame.lookAt(mid * B.scale, tip * B.scale)
				* CFrame.new(0, -0.42 * B.scale, 0)
				* CFrame.Angles(0, 0, math.rad(s * -25))
			B.anim(mem, "Flap", shoulder, s)
		end
	end
	-- spikes down the back
	for i = 0, 4 do
		B.add(
			"Spike",
			"Wedge",
			Vector3.new(0.12, 0.42 - i * 0.04, 0.38),
			Vector3.new(0, 1.05 - i * 0.06, -0.35 + i * 0.42),
			c2,
			nil,
			mat
		)
	end
	-- four legs with claws
	legs(B, c1, -0.05, { -0.48, 0.48 }, { -0.2, 0.95 }, dark)
	-- long tail curling up with a spade tip
	local prev = Vector3.new(0, 0.35, 1.5)
	for i = 1, 5 do
		local p = Vector3.new(0, 0.3 + i * 0.12, 1.5 + i * 0.42)
		B.anim(
			B.add("Tail", "Ball", Vector3.new(0.62 - i * 0.08, 0.62 - i * 0.08, 0.62 - i * 0.08), p, c1),
			"Wag",
			Vector3.new(0, 0.4, 1.3)
		)
		if i % 2 == 0 then
			B.anim(
				B.add("TailSpike", "Wedge", Vector3.new(0.1, 0.3, 0.3), p + Vector3.new(0, 0.3, 0), c2, nil, mat),
				"Wag",
				Vector3.new(0, 0.4, 1.3)
			)
		end
		prev = p
	end
	B.anim(
		B.add(
			"TailTip",
			"Wedge",
			Vector3.new(0.12, 0.55, 0.6),
			prev + Vector3.new(0, 0.1, 0.4),
			c2,
			Vector3.new(-90, 0, 0),
			mat
		),
		"Wag",
		Vector3.new(0, 0.4, 1.3)
	)
end

Kinds.Slime = function(B, def)
	B.top, B.back = Vector3.new(0, 1.3, 0.1), Vector3.new(0, 0.9, 0.4)
	B.add(
		"Body",
		"Ellipsoid",
		Vector3.new(2.1, 1.6, 2.0),
		Vector3.new(0, 0.1, 0),
		def.C1,
		nil,
		Enum.Material.Glass,
		0.15
	)
	B.add("Core", "Ball", Vector3.new(1.0, 1.0, 1.0), Vector3.new(0.2, 0.1, 0.25), def.C2, nil, Enum.Material.Neon, 0.3)
	B.add(
		"Shine",
		"Ellipsoid",
		Vector3.new(0.5, 0.3, 0.3),
		Vector3.new(-0.5, 0.65, -0.55),
		WHITE,
		nil,
		Enum.Material.Neon,
		0.3
	)
	B.add(
		"Drop",
		"Ellipsoid",
		Vector3.new(0.5, 0.7, 0.5),
		Vector3.new(0, 1.05, 0.1),
		def.C1,
		nil,
		Enum.Material.Glass,
		0.15
	)
	eyes(B, Vector3.new(0, 0.2, 0.15), 1.0, 0.35, 0.05)
	B.add("Mouth", "Ellipsoid", Vector3.new(0.35, 0.15, 0.1), Vector3.new(0, -0.15, -0.88), BLACK)
end

Kinds.Penguin = function(B, def)
	B.top, B.back = Vector3.new(0, 1.3, 0), Vector3.new(0, 0.6, 0.6)
	B.add("Body", "Ellipsoid", Vector3.new(1.5, 2.0, 1.4), Vector3.new(0, 0.3, 0), def.C1)
	B.add("Belly", "Ellipsoid", Vector3.new(1.15, 1.6, 0.8), Vector3.new(0, 0.15, -0.35), def.C2)
	eyes(B, Vector3.new(0, 0.7, 0), 0.75, 0.28, 0.15)
	B.add("Beak", "Ellipsoid", Vector3.new(0.4, 0.22, 0.5), Vector3.new(0, 0.62, -0.78), BEAK)
	for _, s in ipairs({ -1, 1 }) do
		B.anim(
			B.add(
				"Flipper",
				"Ellipsoid",
				Vector3.new(0.25, 1.0, 0.55),
				Vector3.new(s * 0.8, 0.2, 0.05),
				def.C1,
				Vector3.new(0, 0, s * 20)
			),
			"Flap",
			Vector3.new(s * 0.5, 0.6, 0.2),
			s
		)
		do -- leg + three-toed foot that rests on the ground
			local fx, fz = s * 0.3, -0.2
			local legH = -0.55 + 0.9
			B.anim(
				B.add(
					"BirdLeg",
					"Cylinder",
					Vector3.new(legH, 0.14, 0.14),
					Vector3.new(fx, -0.55 - legH / 2, fz),
					BEAK,
					Vector3.new(0, 0, 90)
				),
				"Step",
				Vector3.zero,
				s
			)
			for t = -1, 1 do
				B.anim(
					B.add(
						"Foot",
						"Ellipsoid",
						Vector3.new(0.13, 0.12, 0.42),
						Vector3.new(fx + t * 0.13, -0.93, fz - 0.12),
						BEAK,
						Vector3.new(0, t * 25, 0)
					),
					"Step",
					Vector3.zero,
					s
				)
			end
		end
	end
	B.add(
		"Scarf",
		"Cylinder",
		Vector3.new(0.2, 1.3, 1.3),
		Vector3.new(0, 0.95, 0),
		Color3.fromRGB(80, 160, 255),
		Vector3.new(0, 0, 90)
	)
end

Kinds.Owl = function(B, def)
	B.top, B.back = Vector3.new(0, 1.3, 0), Vector3.new(0, 0.6, 0.65)
	B.add("Body", "Ellipsoid", Vector3.new(1.6, 1.9, 1.5), Vector3.new(0, 0.3, 0), def.C1)
	B.add("Belly", "Ellipsoid", Vector3.new(1.1, 1.3, 0.8), Vector3.new(0, 0.1, -0.4), def.C2)
	for _, s in ipairs({ -1, 1 }) do
		local e = Vector3.new(s * 0.36, 0.75, -0.62)
		B.add("EyeRing", "Cylinder", Vector3.new(0.1, 0.7, 0.7), e, WHITE, Vector3.new(0, 90, 0))
		B.add(
			"Iris",
			"Cylinder",
			Vector3.new(0.12, 0.45, 0.45),
			e + Vector3.new(0, 0, -0.03),
			Color3.fromRGB(255, 200, 40),
			Vector3.new(0, 90, 0)
		)
		B.add(
			"Pupil",
			"Cylinder",
			Vector3.new(0.14, 0.25, 0.25),
			e + Vector3.new(0, 0, -0.05),
			BLACK,
			Vector3.new(0, 90, 0)
		)
		B.add(
			"Tuft",
			"Wedge",
			Vector3.new(0.15, 0.5, 0.4),
			Vector3.new(s * 0.5, 1.35, 0),
			def.C1,
			Vector3.new(0, 0, s * -20)
		)
		B.anim(
			B.add(
				"Wing",
				"Ellipsoid",
				Vector3.new(0.3, 1.2, 0.9),
				Vector3.new(s * 0.82, 0.2, 0.1),
				def.C1:Lerp(BLACK, 0.2),
				Vector3.new(0, 0, s * 12)
			),
			"Flap",
			Vector3.new(s * 0.5, 0.6, 0.2),
			s
		)
		do -- leg + three-toed foot that rests on the ground
			local fx, fz = s * 0.3, -0.15
			local legH = -0.5 + 0.9
			B.anim(
				B.add(
					"BirdLeg",
					"Cylinder",
					Vector3.new(legH, 0.14, 0.14),
					Vector3.new(fx, -0.5 - legH / 2, fz),
					BEAK,
					Vector3.new(0, 0, 90)
				),
				"Step",
				Vector3.zero,
				s
			)
			for t = -1, 1 do
				B.anim(
					B.add(
						"Foot",
						"Ellipsoid",
						Vector3.new(0.13, 0.12, 0.36),
						Vector3.new(fx + t * 0.13, -0.93, fz - 0.12),
						BEAK,
						Vector3.new(0, t * 25, 0)
					),
					"Step",
					Vector3.zero,
					s
				)
			end
		end
	end
	B.add("Beak", "Wedge", Vector3.new(0.18, 0.3, 0.2), Vector3.new(0, 0.5, -0.75), BEAK, Vector3.new(180, 0, 0))
end

Kinds.Bird = function(B, def)
	B.top, B.back = Vector3.new(0, 1.65, -0.5), Vector3.new(0, 0.85, 0.5)
	local mat = accent(def)
	B.add("Body", "Ellipsoid", Vector3.new(1.3, 1.3, 1.9), Vector3.new(0, 0.2, 0.2), def.C1, Vector3.new(-15, 0, 0))
	local h = Vector3.new(0, 1.0, -0.6)
	B.add("Head", "Ball", Vector3.new(1.2, 1.2, 1.2), h, def.C1)
	eyes(B, h, 0.6, 0.27, 0.1)
	B.add("Beak", "Ellipsoid", Vector3.new(0.3, 0.25, 0.55), h + Vector3.new(0, -0.1, -0.7), BEAK)
	for i = -1, 1 do
		B.add(
			"Crest",
			"Ellipsoid",
			Vector3.new(0.15, 0.7, 0.3),
			h + Vector3.new(i * 0.15, 0.65, 0.15 + math.abs(i) * 0.1),
			def.C2,
			Vector3.new(-25, 0, i * 20),
			mat
		)
	end
	for _, s in ipairs({ -1, 1 }) do
		B.anim(
			B.add(
				"Wing",
				"Ellipsoid",
				Vector3.new(1.9, 0.18, 1.0),
				Vector3.new(s * 1.2, 0.6, 0.3),
				def.C1,
				Vector3.new(0, s * 10, s * 25)
			),
			"Flap",
			Vector3.new(s * 0.5, 0.6, 0.2),
			s
		)
		B.anim(
			B.add(
				"WingTip",
				"Ellipsoid",
				Vector3.new(1.2, 0.2, 0.6),
				Vector3.new(s * 1.9, 0.95, 0.45),
				def.C2,
				Vector3.new(0, s * 10, s * 30),
				mat
			),
			"Flap",
			Vector3.new(s * 0.5, 0.6, 0.2),
			s
		)
		do -- leg + three-toed foot that rests on the ground
			local fx, fz = s * 0.25, 0.15
			local legH = -0.3 + 0.9
			B.anim(
				B.add(
					"BirdLeg",
					"Cylinder",
					Vector3.new(legH, 0.14, 0.14),
					Vector3.new(fx, -0.3 - legH / 2, fz),
					BEAK,
					Vector3.new(0, 0, 90)
				),
				"Step",
				Vector3.zero,
				s
			)
			for t = -1, 1 do
				B.anim(
					B.add(
						"Foot",
						"Ellipsoid",
						Vector3.new(0.13, 0.12, 0.34),
						Vector3.new(fx + t * 0.13, -0.93, fz - 0.12),
						BEAK,
						Vector3.new(0, t * 25, 0)
					),
					"Step",
					Vector3.zero,
					s
				)
			end
		end
	end
	for i = -1, 1 do
		B.anim(
			B.add(
				"TailFeather",
				"Ellipsoid",
				Vector3.new(0.3, 0.15, 1.3),
				Vector3.new(i * 0.3, 0.1, 1.45),
				def.C2,
				Vector3.new(15, i * 20, 0),
				mat
			),
			"Wag",
			Vector3.new(0, 0.5, 1.0)
		)
	end
end

-- ---------------- Little decorations ----------------
local NEON = Enum.Material.Neon
local GOLDC = Color3.fromRGB(255, 205, 60)
local function V(x, y, z)
	return Vector3.new(x, y, z)
end

local function flame(B, pos, s, hot)
	-- a 3-layer cartoon flame (outer orange, middle yellow, white-hot tip)
	B.add("Flame", "Ellipsoid", V(0.55, 0.8, 0.55) * s, pos, hot or Color3.fromRGB(255, 110, 30), nil, NEON, 0.1)
	B.add(
		"Flame",
		"Ellipsoid",
		V(0.36, 0.6, 0.36) * s,
		pos + V(0, 0.22 * s, 0),
		Color3.fromRGB(255, 200, 60),
		nil,
		NEON
	)
	B.add(
		"Flame",
		"Ellipsoid",
		V(0.18, 0.34, 0.18) * s,
		pos + V(0, 0.48 * s, 0),
		Color3.fromRGB(255, 250, 200),
		nil,
		NEON
	)
end

local function bolt(B, pos, s, color, tilt)
	-- zig-zag lightning bolt in the X/Y plane
	tilt = tilt or 0
	color = color or Color3.fromRGB(255, 235, 70)
	B.add("Bolt", "Block", V(0.12, 0.42, 0.08) * s, pos + V(-0.05, 0.2, 0) * s, color, V(0, 0, -28 + tilt), NEON)
	B.add("Bolt", "Block", V(0.12, 0.3, 0.08) * s, pos, color, V(0, 0, 62 + tilt), NEON)
	B.add("Bolt", "Block", V(0.12, 0.42, 0.08) * s, pos + V(0.05, -0.2, 0) * s, color, V(0, 0, -28 + tilt), NEON)
end

local function star(B, pos, s, color, yaw)
	-- 5-pointed star facing -Z (yaw turns it)
	color = color or GOLDC
	yaw = yaw or 0
	for i = 0, 4 do
		local a = math.rad(i * 72)
		local off = CFrame.Angles(0, math.rad(yaw), 0) * V(math.sin(a) * 0.17 * s, math.cos(a) * 0.17 * s, 0)
		B.add("Star", "Block", V(0.13, 0.42, 0.06) * s, pos + off, color, V(0, yaw, -i * 72), NEON)
	end
	B.add("Star", "Ball", V(0.24, 0.24, 0.1) * s, pos, color, V(0, yaw, 0), NEON)
end

local function cloud(B, pos, s, color, mat)
	color = color or Color3.fromRGB(235, 240, 250)
	B.add("Cloud", "Ball", V(0.8, 0.8, 0.8) * s, pos, color, nil, mat)
	B.add("Cloud", "Ball", V(0.6, 0.6, 0.6) * s, pos + V(-0.5, -0.1, 0.05) * s, color, nil, mat)
	B.add("Cloud", "Ball", V(0.62, 0.62, 0.62) * s, pos + V(0.5, -0.08, -0.05) * s, color, nil, mat)
	B.add("Cloud", "Ball", V(0.5, 0.5, 0.5) * s, pos + V(0.15, 0.3, 0.1) * s, color, nil, mat)
end

local function crescent(B, pos, s, color, yaw)
	color = color or Color3.fromRGB(255, 240, 160)
	for i = 0, 6 do
		local a = math.rad(-110 + i * 36.6)
		local r = 0.32 * s
		local size = (0.13 + 0.09 * math.sin(math.rad(i * 30))) * s
		local off = CFrame.Angles(0, math.rad(yaw or 0), 0) * V(math.sin(a) * r, math.cos(a) * r, 0)
		B.add("Moon", "Ball", V(size, size, size), pos + off, color, nil, NEON)
	end
end

local function sparkles(B, center, radius, n, color, seed)
	local rng = Random.new(seed or 7)
	for _ = 1, n do
		local a, b = rng:NextNumber(0, math.pi * 2), rng:NextNumber(-0.4, 0.9)
		local p = center + V(math.cos(a) * radius, b * radius, math.sin(a) * radius)
		B.add("Sparkle", "Ball", V(0.14, 0.14, 0.14), p, color or WHITE, nil, NEON)
	end
end

local QH = V(0, 0.95, -0.85) -- head centre for four-legged pets
local BH = V(0, 1.0, -0.6) -- head centre for birds

-- ---------------- Per-pet details (so each one looks like its name) ----------------
local Extras = {}

Extras["Puppy"] = function(B, def)
	B.add("Tongue", "Ellipsoid", V(0.26, 0.08, 0.34), QH + V(0, -0.5, -1.02), Color3.fromRGB(255, 110, 130))
	B.add("Tag", "Cylinder", V(0.06, 0.28, 0.28), QH + V(0, -0.88, -0.32), GOLDC, V(0, 90, 0), NEON)
	B.add("Spot", "Ellipsoid", V(0.2, 0.75, 0.8), V(0.72, 0.42, 0.45), def.C1:Lerp(BLACK, 0.45))
	B.add("EyePatch", "Ellipsoid", V(0.45, 0.42, 0.12), QH + V(0.33, 0.14, -0.66), def.C1:Lerp(BLACK, 0.45))
end

Extras["Kitty"] = function(B, def)
	local stripe = def.C1:Lerp(Color3.fromRGB(150, 60, 10), 0.6)
	for _, z in ipairs({ -0.2, 0.2, 0.6, 1.0 }) do
		B.add("Stripe", "Ellipsoid", V(1.35, 0.14, 0.2), V(0, 0.78, z), stripe)
	end
	for i = -1, 1 do
		B.add("Stripe", "Ellipsoid", V(0.08, 0.32, 0.12), QH + V(i * 0.16, 0.55, -0.62), stripe, V(-30, 0, 0))
	end
	B.add("PinkNose", "Ball", V(0.18, 0.14, 0.14), QH + V(0, -0.08, -0.98), Color3.fromRGB(255, 130, 160))
	-- a ball of yarn to play with
	B.add("Yarn", "Ball", V(0.6, 0.6, 0.6), V(0.75, -0.55, -1.55), Color3.fromRGB(90, 160, 255))
	B.add(
		"YarnLine",
		"Cylinder",
		V(0.62, 0.05, 0.05),
		V(0.75, -0.55, -1.55),
		Color3.fromRGB(60, 120, 220),
		V(0, 30, 40)
	)
end

Extras["Bunny"] = function(B, def)
	B.add("PinkNose", "Ball", V(0.16, 0.12, 0.12), QH + V(0, -0.12, -0.88), Color3.fromRGB(255, 130, 160))
	-- a carrot
	B.add("Carrot", "Ellipsoid", V(0.32, 0.32, 1.0), V(0.55, -0.45, -1.55), Color3.fromRGB(255, 140, 30), V(0, 20, 0))
	for i = -1, 1 do
		B.add(
			"CarrotTop",
			"Ellipsoid",
			V(0.1, 0.4, 0.1),
			V(0.72 + i * 0.07, -0.25, -1.1),
			Color3.fromRGB(80, 190, 70),
			V(25, 0, i * 25)
		)
	end
end

Extras["Sunny Fox"] = function(B, def)
	-- a sun halo behind the head + cool sunglasses
	B.add(
		"SunDisc",
		"Cylinder",
		V(0.08, 1.7, 1.7),
		QH + V(0, 0.35, 0.5),
		Color3.fromRGB(255, 220, 70),
		V(0, 90, 0),
		NEON
	)
	for i = 0, 9 do
		local a = math.rad(i * 36)
		B.add(
			"SunRay",
			"Wedge",
			V(0.06, 0.45, 0.25),
			QH + V(math.sin(a) * 1.08, 0.35 + math.cos(a) * 1.08, 0.52),
			Color3.fromRGB(255, 180, 40),
			V(0, 90, -i * 36),
			NEON
		)
	end
	for _, sx in ipairs({ -1, 1 }) do
		B.add(
			"Shades",
			"Ellipsoid",
			V(0.48, 0.32, 0.08),
			QH + V(sx * 0.33, 0.13, -0.83),
			Color3.fromRGB(20, 20, 25),
			nil,
			Enum.Material.Glass
		)
	end
	B.add("ShadesBridge", "Block", V(0.25, 0.06, 0.06), QH + V(0, 0.18, -0.84), Color3.fromRGB(20, 20, 25))
end

Extras["Rainbow Slime"] = function(B, def)
	local cols = {
		Color3.fromRGB(255, 70, 80),
		Color3.fromRGB(255, 200, 60),
		Color3.fromRGB(90, 220, 110),
		Color3.fromRGB(80, 150, 255),
	}
	for band, c in ipairs(cols) do
		local r = 1.45 - band * 0.17
		for i = 0, 6 do
			local a = math.rad(-75 + i * 25)
			B.add(
				"Rainbow",
				"Ball",
				V(0.24, 0.24, 0.24),
				V(math.sin(a) * r, 0.75 + math.cos(a) * r, 0.25),
				c,
				nil,
				NEON
			)
		end
	end
	cloud(B, V(-1.35, 0.85, 0.25), 0.5)
	cloud(B, V(1.35, 0.85, 0.25), 0.5)
end

Extras["Penguin"] = function(B, def)
	-- a cosy beanie with a pompom
	B.add("Beanie", "Ellipsoid", V(1.2, 0.7, 1.15), V(0, 1.18, 0.02), Color3.fromRGB(230, 60, 70))
	B.add("BeanieBand", "Cylinder", V(0.22, 1.24, 1.24), V(0, 0.95, 0.02), WHITE, V(0, 0, 90))
	B.add("Pompom", "Ball", V(0.42, 0.42, 0.42), V(0, 1.62, 0.05), WHITE)
	-- a fish snack
	B.add("Fish", "Ellipsoid", V(0.2, 0.3, 0.7), V(0.95, 0.0, -0.25), Color3.fromRGB(120, 190, 230), V(0, 0, 20))
	B.add("FishTail", "Wedge", V(0.06, 0.3, 0.25), V(0.95, 0.05, 0.15), Color3.fromRGB(100, 170, 220))
end

Extras["Rain Owl"] = function(B, def)
	cloud(B, V(0, 2.05, 0.05), 0.9, Color3.fromRGB(150, 160, 185))
	for i = -1, 1 do
		B.add(
			"RainDrop",
			"Ellipsoid",
			V(0.12, 0.26, 0.12),
			V(i * 0.45, 1.45 - math.abs(i) * 0.15, -0.35),
			Color3.fromRGB(90, 170, 255),
			nil,
			NEON
		)
	end
	-- little yellow rain boots
	for _, sx in ipairs({ -1, 1 }) do
		B.add(
			"Boot",
			"Cylinder",
			V(0.35, 0.36, 0.36),
			V(sx * 0.3, -0.62, -0.18),
			Color3.fromRGB(255, 205, 40),
			V(0, 0, 90)
		)
	end
end

Extras["Storm Wolf"] = function(B, def)
	cloud(B, V(0, 1.15, 0.65), 0.7, Color3.fromRGB(80, 85, 105))
	bolt(B, V(0.55, 0.15, 1.2), 1, nil, 10)
	bolt(B, V(-0.6, 0.3, 0.1), 0.9, nil, -10)
	for _, sx in ipairs({ -1, 1 }) do
		B.add(
			"GlowEye",
			"Ball",
			V(0.18, 0.18, 0.1),
			QH + V(sx * 0.33, 0.1, -0.86),
			Color3.fromRGB(120, 230, 255),
			nil,
			NEON
		)
	end
end

Extras["Thunderbird"] = function(B, def)
	for _, sx in ipairs({ -1, 1 }) do
		bolt(B, V(sx * 1.35, 0.95, 0.3), 1.2, Color3.fromRGB(70, 140, 255), sx * 25)
	end
	bolt(B, V(0, 0.45, 1.75), 1.0, Color3.fromRGB(70, 140, 255), 90)
	-- sharp eagle brow
	for _, sx in ipairs({ -1, 1 }) do
		B.add(
			"Brow",
			"Block",
			V(0.36, 0.08, 0.1),
			BH + V(sx * 0.27, 0.32, -0.53),
			def.C1:Lerp(BLACK, 0.5),
			V(0, 0, sx * 18)
		)
	end
	cloud(B, V(0, 2.05, 0.3), 0.6, Color3.fromRGB(110, 115, 140))
end

Extras["Storm Dragon"] = function(B, def)
	for i = 0, 2 do
		cloud(B, V(0, 1.02, -0.05 + i * 0.6), 0.45, Color3.fromRGB(230, 235, 250))
	end
	for _, sx in ipairs({ -1, 1 }) do
		bolt(B, QH + V(sx * 0.5, 1.15, 0.35), 0.9, nil, sx * 20)
	end
	bolt(B, V(0, 0.75, 2.6), 1.0, nil, 80)
end

Extras["Magma Slime"] = function(B, def)
	local rock = Color3.fromRGB(55, 40, 40)
	local rng = Random.new(5)
	for i = 1, 6 do
		local a = i / 6 * math.pi * 2
		B.add(
			"Rock",
			"Block",
			V(0.45, 0.32, 0.4),
			V(math.cos(a) * 0.55, 0.78 + rng:NextNumber(-0.05, 0.1), math.sin(a) * 0.5 + 0.1),
			rock,
			V(rng:NextNumber(-20, 20), rng:NextNumber(0, 90), rng:NextNumber(-20, 20))
		)
	end
	flame(B, V(0, 1.15, 0.1), 0.9)
	for _, sx in ipairs({ -1, 1 }) do
		B.add(
			"Drip",
			"Ellipsoid",
			V(0.22, 0.45, 0.22),
			V(sx * 0.95, -0.35, -0.2),
			Color3.fromRGB(255, 140, 30),
			nil,
			NEON
		)
	end
end

Extras["Fire Fox"] = function(B, def)
	flame(B, V(0, 1.45, 2.3), 1.1)
	for _, sx in ipairs({ -1, 1 }) do
		flame(B, QH + V(sx * 0.48, 1.25, 0.05), 0.45)
	end
	B.add("Mane", "Ellipsoid", V(1.2, 0.6, 0.6), QH + V(0, -0.55, 0.45), Color3.fromRGB(255, 160, 50), nil, NEON, 0.15)
end

Extras["Lava Bear"] = function(B, def)
	local lava = Color3.fromRGB(255, 120, 30)
	for _, p in ipairs({ V(0.75, 0.3, -0.1), V(-0.78, 0.15, 0.5), V(0.3, 0.6, 0.9) }) do
		B.add("LavaDrip", "Ellipsoid", V(0.25, 0.55, 0.25), p, lava, nil, NEON)
	end
	for i = 0, 3 do
		B.add(
			"RockSpike",
			"Wedge",
			V(0.4, 0.55, 0.4),
			V(0, 1.05, -0.2 + i * 0.4),
			Color3.fromRGB(45, 35, 35),
			V(0, 0, 0)
		)
	end
	for _, sx in ipairs({ -1, 1 }) do
		B.add("GlowEye", "Ball", V(0.17, 0.17, 0.1), QH + V(sx * 0.33, 0.1, -0.86), lava, nil, NEON)
	end
end

Extras["Phoenix"] = function(B, def)
	for i = -1, 1 do
		flame(B, BH + V(i * 0.22, 0.62, 0.05), 0.6)
	end
	for i = -1, 1 do
		flame(B, V(i * 0.35, 0.05, 2.05), 0.8)
	end
	for _, sx in ipairs({ -1, 1 }) do
		flame(B, V(sx * 2.45, 1.05, 0.45), 0.55)
	end
end

Extras["Inferno Dragon"] = function(B, def)
	-- breathing fire!
	-- a cone of fire: long thin white-hot core inside wider orange flames
	local cols = { Color3.fromRGB(255, 245, 190), Color3.fromRGB(255, 195, 60), Color3.fromRGB(255, 110, 30) }
	for i = 0, 2 do
		B.add(
			"FireBreath",
			"Ellipsoid",
			V(0.22 + i * 0.22, 0.22 + i * 0.22, 1.0 + i * 0.35),
			QH + V(0, -0.3 - i * 0.04, -1.85 - i * 0.25),
			cols[i + 1],
			V(-6, 0, 0),
			NEON,
			i * 0.2
		)
	end
	for _, sx in ipairs({ -1, 1 }) do
		B.add(
			"FireBreath",
			"Ellipsoid",
			V(0.3, 0.3, 0.6),
			QH + V(sx * 0.3, -0.18, -2.55),
			Color3.fromRGB(255, 140, 40),
			V(0, sx * 20, 0),
			NEON,
			0.3
		)
	end
	flame(B, V(0, 0.55, 2.55), 0.9)
	for i = 0, 3 do
		flame(B, V(0, 0.95 - i * 0.05, -0.15 + i * 0.4), 0.35)
	end
end

Extras["Star Bunny"] = function(B, def)
	star(B, QH + V(0, 0.42, -0.79), 0.7)
	for _, sx in ipairs({ -1, 1 }) do
		star(B, QH + V(sx * 0.36, 2.0, 0.05), 0.55)
	end
	sparkles(B, V(0, 0.8, 0.2), 1.5, 6, Color3.fromRGB(255, 245, 170), 11)
end

Extras["Moon Cat"] = function(B, def)
	crescent(B, QH + V(0, 0.48, -0.86), 0.8)
	crescent(B, V(0.9, 2.1, 0.3), 1.5)
	sparkles(B, V(0, 0.9, 0.2), 1.6, 5, Color3.fromRGB(220, 230, 255), 21)
end

Extras["Galaxy Unicorn"] = function(B, def)
	local rng = Random.new(31)
	for _ = 1, 9 do
		local a = rng:NextNumber(0, math.pi * 2)
		local y = rng:NextNumber(-0.1, 0.6)
		B.add(
			"Starry",
			"Ball",
			V(0.12, 0.12, 0.12),
			V(math.cos(a) * 0.78, 0.2 + y, 0.25 + math.sin(a) * 0.95),
			WHITE,
			nil,
			NEON
		)
	end
	star(B, V(0, 0.55, 2.4), 0.6, Color3.fromRGB(255, 230, 140))
	sparkles(B, V(0, 1.0, 0.2), 1.7, 6, Color3.fromRGB(180, 220, 255), 41)
end

Extras["Nebula Phoenix"] = function(B, def)
	for _, sx in ipairs({ -1, 1 }) do
		B.add(
			"Nebula",
			"Ball",
			V(1.1, 0.8, 1.0),
			V(sx * 1.85, 0.85, 0.4),
			Color3.fromRGB(255, 100, 220),
			nil,
			NEON,
			0.55
		)
		B.add(
			"Nebula",
			"Ball",
			V(0.8, 0.6, 0.8),
			V(sx * 2.25, 1.05, 0.5),
			Color3.fromRGB(100, 180, 255),
			nil,
			NEON,
			0.5
		)
	end
	star(B, BH + V(0, 0.95, 0.1), 0.6, WHITE)
	sparkles(B, V(0, 0.9, 0.4), 1.9, 8, WHITE, 51)
end

Extras["Void Dragon"] = function(B, def)
	local glow = Color3.fromRGB(190, 90, 255)
	for _, sx in ipairs({ -1, 1 }) do
		B.add("GlowEye", "Ball", V(0.2, 0.2, 0.1), QH + V(sx * 0.33, 0.1, -0.86), glow, nil, NEON)
	end
	-- orbiting void orbs
	for i = 0, 2 do
		local a = i / 3 * math.pi * 2
		local p = V(math.cos(a) * 1.7, 1.3, 0.3 + math.sin(a) * 1.7)
		B.add("VoidOrb", "Ball", V(0.42, 0.42, 0.42), p, Color3.fromRGB(10, 5, 20))
		B.add("VoidRing", "Cylinder", V(0.05, 0.62, 0.62), p, glow, V(0, 0, 90), NEON)
	end
	sparkles(B, V(0, 0.9, 0.3), 1.4, 5, glow, 61)
end

-- ---------------- Egg themes (from the Figma pet sheet) ----------------
-- every egg has its own accent pieces; Legendary/Mythic pets get bigger ones
local Themes = {}
Themes.Meadow = function(B, def, big)
	local top = B.top
	local cols = {
		Color3.fromRGB(255, 120, 165),
		Color3.fromRGB(255, 215, 75),
		Color3.fromRGB(185, 140, 255),
		Color3.fromRGB(125, 225, 120),
	}
	for i = 0, 3 do -- little flower crown
		local a = i / 4 * math.pi * 2
		local p = top + Vector3.new(math.cos(a) * 0.42, -0.08, math.sin(a) * 0.42)
		for k = 0, 4 do
			local b2 = k / 5 * math.pi * 2
			B.add(
				"Petal",
				"Ball",
				Vector3.new(0.17, 0.17, 0.17),
				p + Vector3.new(math.cos(b2) * 0.11, 0.02, math.sin(b2) * 0.11),
				cols[i + 1]
			)
		end
		B.add(
			"FlowerMid",
			"Ball",
			Vector3.new(0.12, 0.12, 0.12),
			p + Vector3.new(0, 0.05, 0),
			Color3.fromRGB(255, 245, 160)
		)
	end
end
Themes.Storm = function(B, def, big)
	local s = big and 1.4 or 1
	local top = B.top
	B.add(
		"Bolt",
		"Block",
		Vector3.new(0.12, 0.45 * s, 0.22),
		top + Vector3.new(0.05, 0.2 * s, 0),
		Color3.fromRGB(255, 235, 70),
		Vector3.new(0, 0, 25),
		Enum.Material.Neon
	)
	B.add(
		"Bolt",
		"Block",
		Vector3.new(0.12, 0.42 * s, 0.22),
		top + Vector3.new(-0.05, 0.55 * s, 0),
		Color3.fromRGB(255, 235, 70),
		Vector3.new(0, 0, -25),
		Enum.Material.Neon
	)
	for i = -1, 1 do -- cloud puff on the back
		B.add(
			"Cloud",
			"Ball",
			Vector3.new(0.5, 0.5, 0.5),
			B.back + Vector3.new(i * 0.3, 0.12 + math.abs(i) * -0.08, 0.1),
			Color3.fromRGB(235, 240, 250)
		)
	end
end
Themes.Volcano = function(B, def, big)
	local s = big and 1.4 or 1
	local top = B.top
	B.add(
		"FlameA",
		"Wedge",
		Vector3.new(0.14, 0.6 * s, 0.4 * s),
		top + Vector3.new(0, 0.25 * s, 0),
		Color3.fromRGB(255, 120, 30),
		nil,
		Enum.Material.Neon
	)
	B.add(
		"FlameB",
		"Wedge",
		Vector3.new(0.12, 0.45 * s, 0.3 * s),
		top + Vector3.new(0.2, 0.18 * s, 0.05),
		Color3.fromRGB(255, 200, 60),
		Vector3.new(0, 0, -15),
		Enum.Material.Neon
	)
	B.add(
		"FlameC",
		"Wedge",
		Vector3.new(0.12, 0.45 * s, 0.3 * s),
		top + Vector3.new(-0.2, 0.18 * s, 0.05),
		Color3.fromRGB(255, 200, 60),
		Vector3.new(0, 0, 15),
		Enum.Material.Neon
	)
	for i = 0, 2 do -- glowing magma cracks
		B.add(
			"Crack",
			"Block",
			Vector3.new(0.06, 0.04, 0.5),
			B.back + Vector3.new(-0.3 + i * 0.3, 0.05, i * 0.1),
			Color3.fromRGB(255, 140, 40),
			Vector3.new(0, i * 35 - 30, 0),
			Enum.Material.Neon
		)
	end
end
Themes.Cosmic = function(B, def, big)
	local top = B.top + Vector3.new(0, big and 0.6 or 0.45, 0)
	for k = 0, 4 do -- star floating over the head
		local a = k / 5 * math.pi * 2
		B.add(
			"Star",
			"Wedge",
			Vector3.new(0.06, 0.28, 0.14),
			top + Vector3.new(math.sin(a) * 0.14, math.cos(a) * 0.14, 0),
			Color3.fromRGB(255, 240, 150),
			Vector3.new(0, 0, -math.deg(a)),
			Enum.Material.Neon
		)
	end
	B.add(
		"StarCore",
		"Ball",
		Vector3.new(0.18, 0.18, 0.18),
		top,
		Color3.fromRGB(255, 250, 200),
		nil,
		Enum.Material.Neon
	)
	for i = -1, 1, 2 do
		B.add(
			"Spot",
			"Ball",
			Vector3.new(0.14, 0.14, 0.14),
			B.back + Vector3.new(i * 0.35, -0.1, -0.2),
			Color3.fromRGB(200, 230, 255),
			nil,
			Enum.Material.Neon
		)
	end
end
Themes.Candy = function(B, def, big)
	local s = big and 1.3 or 1
	local top = B.top
	for i = 0, 4 do -- candy-cane horn
		B.add(
			"Cane",
			"Cylinder",
			Vector3.new(0.13, 0.2 * s, 0.2 * s),
			top + Vector3.new(0, i * 0.12 * s, -i * 0.02),
			i % 2 == 0 and Color3.fromRGB(240, 50, 70) or WHITE,
			Vector3.new(0, 0, 90)
		)
	end
	B.add(
		"CaneTop",
		"Ball",
		Vector3.new(0.22 * s, 0.22 * s, 0.22 * s),
		top + Vector3.new(0, 0.62 * s, -0.12),
		Color3.fromRGB(240, 50, 70)
	)
	local sp = {
		Color3.fromRGB(255, 90, 140),
		Color3.fromRGB(90, 200, 255),
		Color3.fromRGB(255, 230, 80),
		Color3.fromRGB(130, 230, 120),
	}
	for k = 1, 8 do -- sprinkles
		local a = k * 2.1
		B.add(
			"Sprinkle",
			"Block",
			Vector3.new(0.05, 0.05, 0.18),
			B.back + Vector3.new(math.cos(a) * 0.45, -0.05 + (k % 3) * 0.07, math.sin(a) * 0.35),
			sp[k % 4 + 1],
			Vector3.new(0, k * 47, 0)
		)
	end
end
Themes.Crystal = function(B, def, big)
	local s = big and 1.4 or 1
	for i = 0, 2 do -- crystal shards down the back
		local h = (0.55 + i * 0.12) * s
		B.add(
			"Shard",
			"Block",
			Vector3.new(0.2, h, 0.2),
			B.back + Vector3.new((i - 1) * 0.25, h * 0.4, -0.1 + i * 0.15),
			Color3.fromRGB(140, 230, 255),
			Vector3.new(-15, i * 25, (i - 1) * -18),
			Enum.Material.Neon,
			0.15
		)
	end
	B.add(
		"Gem",
		"Ball",
		Vector3.new(0.2, 0.2, 0.2),
		B.top + Vector3.new(0, -0.45, -0.6),
		Color3.fromRGB(120, 220, 255),
		nil,
		Enum.Material.Neon
	)
end
Themes.Secret = function(B, def, big)
	local g = Color3.fromRGB(0, 255, 140)
	for k = 0, 3 do -- floating glitch cubes
		local a = k / 4 * math.pi * 2
		B.add(
			"Glitch",
			"Block",
			Vector3.new(0.22, 0.22, 0.22),
			B.top + Vector3.new(math.cos(a) * 0.9, 0.2 + (k % 2) * 0.3, math.sin(a) * 0.9),
			g,
			Vector3.new(k * 20, k * 35, 0),
			Enum.Material.Neon
		)
	end
	for i = 0, 2 do
		B.add(
			"Stripe",
			"Block",
			Vector3.new(0.9, 0.04, 0.08),
			B.back + Vector3.new(0, 0.02, -0.3 + i * 0.3),
			g,
			nil,
			Enum.Material.Neon
		)
	end
end

-- ---------------- Public API ----------------
-- v17: chunky voxel pets made in Blender (ReplicatedStorage > V17Assets > Pets),
-- one template per kind, tinted with the pet's two colours. Plain colours, no neon.
local Templates = game:GetService("ReplicatedStorage"):WaitForChild("V17Assets"):WaitForChild("Pets")
local FIXED = {
	Eye = Color3.fromRGB(25, 25, 30),
	White = Color3.fromRGB(255, 255, 255),
	Pink = Color3.fromRGB(255, 150, 170),
	Beak = Color3.fromRGB(255, 170, 40),
	Gold = Color3.fromRGB(255, 215, 90),
	Red = Color3.fromRGB(255, 90, 140),
	Yellow = Color3.fromRGB(255, 210, 80),
	Green = Color3.fromRGB(110, 230, 140),
}
function PetModels.Build(def, scale)
	scale = scale or 1
	-- smooth Blender pet (one textured mesh) when we have one for this pet
	local p3 = Templates.Parent:FindFirstChild("Pets3D")
	local mesh = p3 and p3:FindFirstChild("Pet_" .. string.gsub(def.Name, " ", ""))
	if mesh then
		local model = mesh:Clone()
		model.Name = def.Name
		if scale ~= 1 then
			model:ScaleTo(scale)
		end
		return model
	end
	local tpl = Templates:FindFirstChild(def.Kind or "") or Templates:FindFirstChild("Dog")
	if not tpl then
		return PetModels.BuildOld(def, scale)
	end
	local model = tpl:Clone()
	model.Name = def.Name
	local c1, c2 = def.C1, def.C2
	for _, p in ipairs(model:GetChildren()) do
		if p:IsA("BasePart") then
			local role = p:GetAttribute("Role")
			if role == "C1" then
				p.Color = c1
			elseif role == "C2" then
				p.Color = c2
			elseif role == "Dark" then
				p.Color = c1:Lerp(BLACK, 0.35)
			elseif FIXED[role] then
				p.Color = FIXED[role]
			end
			p.Material = Enum.Material.SmoothPlastic
		end
	end
	if scale ~= 1 then
		model:ScaleTo(scale)
		for _, p in ipairs(model:GetChildren()) do
			local pv = p:GetAttribute("Pivot")
			if pv then
				p:SetAttribute("Pivot", pv * scale)
			end
		end
	end
	return model
end

function PetModels.BuildOld(def, scale)
	scale = scale or 1
	local model = Instance.new("Model")
	model.Name = def.Name
	local root = makePart(model, "Root", "Block", Vector3.new(0.2, 0.2, 0.2), CFrame.new(), WHITE, nil, 1)
	model.PrimaryPart = root
	local B = builder(model, scale)
	local fn = Kinds[def.Kind] or Kinds.Dog
	fn(B, def)
	local extra = Extras[def.Name]
	if extra then
		extra(B, def)
	elseif def.Egg and Themes[def.Egg] and B.top then
		-- pets without their own extras get their egg's theme pieces
		Themes[def.Egg](B, def, atLeast(def.Rarity, "Legendary"))
	end
	if atLeast(def.Rarity, "Mythic") then
		local haloAt = def.Kind == "Dragon" and Vector3.new(0, 3.25, -1.5) or Vector3.new(0, 2.15, 0)
		B.add(
			"Halo",
			"Cylinder",
			Vector3.new(0.08, 1.1, 1.1),
			haloAt,
			Color3.fromRGB(255, 240, 150),
			Vector3.new(0, 0, 90),
			Enum.Material.Neon
		)
	end
	return model
end

function PetModels.BuildEgg(egg, scale)
	scale = scale or 1
	local model = Instance.new("Model")
	model.Name = egg.DisplayName
	local root = makePart(model, "Root", "Block", Vector3.new(0.2, 0.2, 0.2), CFrame.new(), WHITE, nil, 1)
	model.PrimaryPart = root
	local B = builder(model, scale)
	local glow = egg.Tier >= 3 and Enum.Material.Neon or Enum.Material.SmoothPlastic
	B.add("Shell", "Ellipsoid", Vector3.new(2.4, 3.1, 2.4), Vector3.new(0, 0, 0), egg.Color)
	local rng = Random.new(egg.Tier * 99)
	for _ = 1, 9 do
		local yaw = rng:NextNumber(0, math.pi * 2)
		local y = rng:NextNumber(-0.9, 1.0)
		local r = 1.2 * math.sqrt(math.max(0.05, 1 - (y / 1.55) ^ 2))
		local pos = Vector3.new(math.cos(yaw) * r, y, math.sin(yaw) * r)
		local look = CFrame.lookAt(pos, pos * 2)
		local spot = B.add("Spot", "Ellipsoid", Vector3.new(0.55, 0.55, 0.12), Vector3.zero, egg.Spots, nil, glow)
		spot.CFrame = CFrame.new(pos * scale) * look.Rotation
	end
	B.add(
		"Band",
		"Cylinder",
		Vector3.new(0.14, 2.42, 2.42),
		Vector3.new(0, -0.25, 0),
		egg.Spots,
		Vector3.new(0, 0, 90),
		glow
	)
	return model
end

return PetModels
