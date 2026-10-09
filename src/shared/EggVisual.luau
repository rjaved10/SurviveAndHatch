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

-- returns a Model with its pivot at the bottom centre
function EggVisual.Build(eggKey, sizeKey, scaleMul)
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
	return m
end

-- unanchored + welded to one root part (for carrying in your arms)
function EggVisual.BuildWelded(eggKey, sizeKey, scaleMul)
	local m = EggVisual.Build(eggKey, sizeKey, scaleMul)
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
