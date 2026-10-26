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

local Ready = ReplicatedStorage:WaitForChild("MutSAs", 10) -- (the ready mutation SurfaceAppearances)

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
				if not pcall(function()
					sa.Color = Color3.fromHSV((t + ph) % 1, 0.62, 1)
				end) then
					rainbow[sa] = nil -- (can't tint here: it keeps its pearly look)
				end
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
local function apply(model: Instance, mut: string?): number
	if mut ~= "Golden" and mut ~= "Void" and mut ~= "Rainbow" then
		return 0
	end
	local n = 0
	local _, ext = (model :: any):GetBoundingBox()
	local cf = (model :: any):GetPivot()
	local list = {}
	for _, d in ipairs(model:GetDescendants()) do
		if d:IsA("SurfaceAppearance") then
			table.insert(list, d)
		end
	end
	for _, sa in ipairs(list) do
		do
			local part = sa.Parent
			-- (ColorMap itself is plugin-only to read: games read ColorMapContent)
			local okUri, uri = pcall(function()
				return sa.ColorMapContent.Uri
			end)
			local id = okUri and type(uri) == "string" and string.match(uri, "%d+") or nil
			-- (a game can't change a SurfaceAppearance's maps, only swap in a ready one: ReplicatedStorage.MutSAs holds
			-- a copy of every pet texture per mutation, "<originalId>_<Mut>", made in Studio from MutSkins)
			local ready = id and Ready and Ready:FindFirstChild(id .. "_" .. (mut :: string))
			if part and ready then
				local c = ready:Clone()
				c.Name = sa.Name
				sa:Destroy()
				c.Parent = part
				n += 1
				if mut == "Rainbow" and part:IsA("BasePart") then
					-- (the phase from how high + how far forward the part sits: the colour waves over the pet)
					local rel = cf:PointToObjectSpace(part.Position)
					rainbow[c] = (rel.Y / math.max(ext.Y, 0.1)) * 0.35 + (rel.Z / math.max(ext.Z, 0.1)) * 0.2
					startRainbow()
				end
			end
		end
	end
	return n
end
-- (never lets a skin problem break whatever is building the pet - the pen, a window)
function MutSkin.apply(model: Instance, mut: string?): number
	local ok, n = pcall(apply, model, mut)
	if not ok then
		warn("[MutSkin] " .. tostring(n))
		return 0
	end
	return n
end

return MutSkin
