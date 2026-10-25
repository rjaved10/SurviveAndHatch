--!strict
-- PotionBottle: the potion bottle model (a round glass flask with coloured liquid, a neck and a cork).
-- Used for the drinkable Tool in your hand (GameServer > Potions) and the hotbar / shop pictures (ClientUI).
-- Build(key) returns a Model whose PrimaryPart "Handle" is where the hand holds it (the bottle stands up
-- along the Handle's +Y).
local Config = require(script.Parent:WaitForChild("Config"))

local PotionBottle = {}

local function part(shape: Enum.PartType, size: Vector3, color: Color3, material: Enum.Material, parent: Instance)
	local p = Instance.new("Part")
	p.Shape = shape
	p.Size = size
	p.Color = color
	p.Material = material
	p.CanCollide = false
	p.CanQuery = false
	p.CanTouch = false
	p.Massless = true
	p.CastShadow = false
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	p.Parent = parent
	return p
end

-- the BLOCK-BUILT bottle (owner: "remake potions too with the new model system"): the baked model from
-- tools/claude_design/potions (installed in Studio as ReplicatedStorage.V17Assets.Potions3D.Pet_Potion<Key>), sized
-- to the old flask (2 studs tall, its base 0.5 under the hand) and welded to an invisible Handle. nil = not installed.
local function blockBottle(key: string, color: Color3): Model?
	local assets = game:GetService("ReplicatedStorage"):FindFirstChild("V17Assets")
	local folder = assets and assets:FindFirstChild("Potions3D")
	local tmpl = folder and folder:FindFirstChild("Pet_Potion" .. key)
	if not tmpl or not tmpl:IsA("Model") then
		return nil
	end
	local m = Instance.new("Model")
	m.Name = "Bottle"
	local handle = part(Enum.PartType.Block, Vector3.new(0.5, 0.5, 0.5), color, Enum.Material.SmoothPlastic, m)
	handle.Name = "Handle"
	handle.Transparency = 1
	m.PrimaryPart = handle
	local c = tmpl:Clone()
	local _, ext0 = c:GetBoundingBox()
	if ext0.Y > 0 then
		c:ScaleTo(c:GetScale() * (2 / ext0.Y))
	end
	local cf, ext = c:GetBoundingBox()
	-- (its middle over the hand, the base 0.5 below it)
	c:PivotTo(CFrame.new(handle.Position + Vector3.new(0, -0.5 + ext.Y / 2, 0) - cf.Position) * c:GetPivot())
	for _, p in ipairs(c:GetDescendants()) do
		if p:IsA("BasePart") then
			p.Anchored = false
			p.CanCollide, p.CanQuery, p.CanTouch = false, false, false
			p.Massless = true
			p.CastShadow = false
			p.Parent = m
			local w = Instance.new("WeldConstraint")
			w.Part0 = handle
			w.Part1 = p
			w.Parent = p
			if p.Name:sub(1, 4) == "Glow" then -- (a soft glow in the potion's colour, off the liquid)
				local light = Instance.new("PointLight")
				light.Color = color
				light.Range = 5
				light.Brightness = 0.8
				light.Parent = p
			end
		end
	end
	c:Destroy()
	return m
end

function PotionBottle.Build(key: string): Model
	local def = Config.Potions[key]
	local color = def and def.Color or Color3.fromRGB(200, 120, 255)
	local block = blockBottle(key, color)
	if block then
		return block
	end
	local m = Instance.new("Model")
	m.Name = "Bottle"
	local handle = part(Enum.PartType.Block, Vector3.new(0.5, 0.5, 0.5), color, Enum.Material.SmoothPlastic, m)
	handle.Name = "Handle"
	handle.Transparency = 1
	m.PrimaryPart = handle
	local base = handle.CFrame
	local pieces = {}
	-- the round flask (glass) with the coloured liquid inside
	local glass =
		part(Enum.PartType.Ball, Vector3.new(1.3, 1.3, 1.3), Color3.fromRGB(220, 240, 255), Enum.Material.Glass, m)
	glass.Name = "Glass"
	glass.Transparency = 0.7
	pieces[glass] = CFrame.new(0, 0.15, 0)
	local liquid = part(Enum.PartType.Ball, Vector3.new(1.15, 1.15, 1.15), color, Enum.Material.SmoothPlastic, m)
	liquid.Name = "Liquid"
	liquid.Transparency = 0
	pieces[liquid] = CFrame.new(0, 0.12, 0)
	-- neck, rim and cork
	local neck = part(
		Enum.PartType.Cylinder,
		Vector3.new(0.55, 0.42, 0.42),
		Color3.fromRGB(220, 240, 255),
		Enum.Material.Glass,
		m
	)
	neck.Transparency = 0.35
	pieces[neck] = CFrame.new(0, 0.95, 0) * CFrame.Angles(0, 0, math.rad(90))
	local rim = part(
		Enum.PartType.Cylinder,
		Vector3.new(0.12, 0.52, 0.52),
		Color3.fromRGB(235, 245, 255),
		Enum.Material.SmoothPlastic,
		m
	)
	pieces[rim] = CFrame.new(0, 1.2, 0) * CFrame.Angles(0, 0, math.rad(90))
	local cork =
		part(Enum.PartType.Cylinder, Vector3.new(0.34, 0.36, 0.36), Color3.fromRGB(160, 110, 70), Enum.Material.Wood, m)
	cork.Name = "Cork"
	pieces[cork] = CFrame.new(0, 1.38, 0) * CFrame.Angles(0, 0, math.rad(90))
	-- a soft glow in the potion's colour
	local light = Instance.new("PointLight")
	light.Color = color
	light.Range = 5
	light.Brightness = 0.8
	light.Parent = liquid
	for p, off in pairs(pieces) do
		p.CFrame = base * off
		local w = Instance.new("WeldConstraint")
		w.Part0 = handle
		w.Part1 = p
		w.Parent = p
	end
	return m
end

return PotionBottle
