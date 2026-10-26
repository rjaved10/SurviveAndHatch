--!strict
-- =====================================================================
--  MUTATION SKINS (client only) - owner 2026-10-25: "void and rainbow skins should be unique in their own way and
--  same with gold it just looks off". The block-built pets wear their texture in a SurfaceAppearance, so the old
--  tricks (part colour, PetSkins TextureID) did nothing and they only got a flat coloured wash. Now each pet part's
--  OWN texture has mutation versions, recoloured offline by tools/claude_design/mut_skins.py (MutSkins.luau maps the
--  original texture id -> its Golden / Void / Rainbow ids), swapped in here:
--    GOLDEN  - metallic gold: deep orange-gold shadows, cream highlights, the face and markings kept
--    VOID    - black-purple with a nebula and a starfield through it
--    RAINBOW - a pale pearly version the game CYCLES through the rainbow (SurfaceAppearance.Color), each part a step
--              behind the next, so colour waves across the pet
--  (Runtime image editing - EditableImage - would need the game's Security setting + an ID-verified owner: not used.)
-- =====================================================================
local RunService = game:GetService("RunService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local MutSkin = {}

local okSkins, Skins = pcall(function()
	return require(ReplicatedStorage:WaitForChild("MutSkins", 10)) :: any
end)
if not okSkins or type(Skins) ~= "table" then
	Skins = {}
end

-- rainbow parts: their SurfaceAppearance + a phase (a weak table: gone when the pet is)
local rainbow = setmetatable({}, { __mode = "k" }) :: { [SurfaceAppearance]: number }
local running = false
local function startRainbow()
	if running then
		return
	end
	running = true
	RunService.RenderStepped:Connect(function()
		local t = os.clock() * 0.25
		for sa, ph in pairs(rainbow) do
			if sa.Parent then
				sa.Color = Color3.fromHSV((t + ph) % 1, 0.62, 1)
			else
				rainbow[sa] = nil
			end
		end
	end)
end

-- true if this model has SurfaceAppearance textures (a block-built pet)
function MutSkin.supports(model: Instance): boolean
	return model:FindFirstChildWhichIsA("SurfaceAppearance", true) ~= nil
end

-- swaps every part's texture for its mutation version (mut = "Golden" / "Void" / "Rainbow"); returns how many parts
function MutSkin.apply(model: Instance, mut: string?): number
	if mut ~= "Golden" and mut ~= "Void" and mut ~= "Rainbow" then
		return 0
	end
	local n = 0
	local _, ext = (model :: any):GetBoundingBox()
	local cf = (model :: any):GetPivot()
	for _, sa in ipairs(model:GetDescendants()) do
		if sa:IsA("SurfaceAppearance") then
			local part = sa.Parent
			local id = string.match(sa.ColorMap, "%d+")
			local set = id and Skins[id]
			local new = set and set[mut :: string]
			if part and new and new ~= "" then
				sa.ColorMapContent = Content.fromUri("rbxassetid://" .. new)
				n += 1
				if mut == "Rainbow" and part:IsA("BasePart") then
					-- (the phase from how high + how far forward the part sits: the colour waves over the pet)
					local rel = cf:PointToObjectSpace(part.Position)
					rainbow[sa] = (rel.Y / math.max(ext.Y, 0.1)) * 0.35 + (rel.Z / math.max(ext.Z, 0.1)) * 0.2
					startRainbow()
				end
			end
		end
	end
	return n
end

return MutSkin
