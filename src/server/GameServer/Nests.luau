-- =====================================================================
--  NESTS  (GameServer > Nests)
--  Every stage has nests with an egg in them (small / medium / giant).
--  Press E "Take" to pick one up. Taken eggs stay gone until the egg is
--  dropped (it flies back) or the night reset refills every nest.
-- =====================================================================
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local Config = require(ReplicatedStorage:WaitForChild("Config"))
local EggVisual = require(ReplicatedStorage:WaitForChild("EggVisual"))

return function(Ctx)
	local API = {}
	local Nests, ById = {}, {}
	API.Nests, API.ById = Nests, ById
	local rng = Random.new()

	local SIZE_COLOR = {
		Small = Color3.fromRGB(235, 235, 240),
		Medium = Color3.fromRGB(120, 220, 255),
		Giant = Color3.fromRGB(255, 120, 60),
	}

	local function label(parent, text, size, pos, color)
		local l = Instance.new("TextLabel")
		l.BackgroundTransparency = 1
		l.Size = size
		l.Position = pos
		l.Text = text
		l.TextScaled = true
		l.Font = Enum.Font.FredokaOne
		l.TextColor3 = color
		local st = Instance.new("UIStroke")
		st.Thickness = 2.5
		st.Parent = l
		l.Parent = parent
		return l
	end

	-- what egg a nest gets this night
	local function roll(stage)
		local r = rng:NextNumber()
		local sizeKey = (r < stage.Giant) and "Giant" or (r < stage.Giant + stage.Medium) and "Medium" or "Small"
		local eggKey = stage.Egg
		-- lucky nest: 4% chance of the next stage's egg
		local nextStage = Config.Stages[stage.Index + 1]
		if nextStage and rng:NextNumber() < 0.04 then
			eggKey = nextStage.Egg
		end
		return eggKey, sizeKey
	end

	-- studded block nest, rebuilt to hug whatever egg is in it (a giant egg gets a big nest)
	local STUD = "rbxassetid://85966910078391"
	local STRAW_A, STRAW_B = Color3.fromRGB(196, 138, 70), Color3.fromRGB(156, 100, 50)
	local BASE_H = 0.5
	local function studPart(name, size, cf, color, parent)
		local p = Instance.new("Part")
		p.Name = name
		p.Size = size
		p.CFrame = cf
		p.Color = color
		p.Material = Enum.Material.SmoothPlastic
		p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
		p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch = true, false, false, false
		for _, face in ipairs({ Enum.NormalId.Top, Enum.NormalId.Front, Enum.NormalId.Back }) do
			local t = Instance.new("Texture")
			t.Texture = STUD
			t.Face = face
			t.StudsPerTileU, t.StudsPerTileV = 1, 1
			t.Parent = p
		end
		p.Parent = parent
		return p
	end
	local function buildBowl(nest, ext)
		if nest.Bowl then
			nest.Bowl:Destroy()
		end
		local m = Instance.new("Model")
		m.Name = "StudNest"
		local w = math.max(ext.X, ext.Z)
		local r = w * 0.42 -- inner radius: the walls hug the egg
		local t = math.clamp(w * 0.18, 0.6, 1.2) -- wall thickness
		local h = math.max(0.9, ext.Y * 0.24) -- wall height
		local c = CFrame.new(nest.Center)
		-- octagon floor: two squares, one turned 45 degrees
		for i = 0, 1 do
			studPart(
				"Base",
				Vector3.new(2 * r + t * 0.3, BASE_H, 2 * r + t * 0.3),
				c * CFrame.new(0, BASE_H / 2, 0) * CFrame.Angles(0, i * math.pi / 4, 0),
				STRAW_B,
				m
			)
		end
		-- a ring of chunky blocks, leaning out like a bowl, two straw tones
		local n = 10
		local len = 2 * math.pi * (r + t / 2) / n * 1.12
		for i = 1, n do
			local a = i / n * math.pi * 2
			studPart(
				"Wall",
				Vector3.new(len, h, t),
				c
					* CFrame.Angles(0, a, 0)
					* CFrame.new(0, BASE_H + h / 2 - 0.15, -(r + t / 2))
					* CFrame.Angles(-math.rad(18), 0, 0),
				i % 2 == 0 and STRAW_A or STRAW_B,
				m
			)
		end
		m.Parent = nest.Model
		nest.Bowl = m
	end

	local function clearEgg(nest)
		if nest.Visual then
			nest.Visual:Destroy()
			nest.Visual = nil
		end
		nest.Prompt.Enabled = false
		nest.Tag.Enabled = false
	end

	local function showEgg(nest)
		if nest.Visual then
			nest.Visual:Destroy()
		end
		local m = EggVisual.Build(nest.EggKey, nest.SizeKey)
		local bcf, bext = m:GetBoundingBox()
		buildBowl(nest, bext)
		-- egg bottom rests on the nest floor
		local lift = m:GetPivot().Y - (bcf.Y - bext.Y / 2)
		m:PivotTo(
			CFrame.new(nest.Center + Vector3.new(0, BASE_H + lift - 0.05, 0))
				* CFrame.Angles(0, rng:NextNumber(0, math.pi * 2), 0)
		)
		m.Name = "NestEgg"
		m.Parent = nest.Model
		nest.Visual = m
		local egg = Config.Eggs[nest.EggKey] or EggVisual.Extra[nest.EggKey]
		local size = Config.EggSizes[nest.SizeKey]
		nest.EggName.Text = egg and egg.DisplayName or nest.EggKey
		nest.EggName.TextColor3 = egg and egg.Spots:Lerp(Color3.new(1, 1, 1), 0.35) or Color3.new(1, 1, 1)
		nest.SizeLabel.Text = string.upper(size.Name) .. (size.Icon ~= "" and (" " .. size.Icon) or "")
		nest.SizeLabel.TextColor3 = SIZE_COLOR[nest.SizeKey]
		-- how much speed you need to outrun the disaster with this egg (coloured per player on their screen)
		local need = Config.SpeedNeeded(nest.Stage, nest.SizeKey)
		if not nest.NeedLabel then
			local nl = nest.SizeLabel:Clone()
			nl.Name = "NeedLabel"
			nl.Parent = nest.SizeLabel.Parent
			-- three lines: egg name / size / speed needed
			nest.Tag.Size = UDim2.fromOffset(150, 68)
			nest.EggName.Size, nest.EggName.Position = UDim2.fromScale(1, 0.4), UDim2.fromScale(0, 0)
			nest.SizeLabel.Size, nest.SizeLabel.Position = UDim2.fromScale(1, 0.31), UDim2.fromScale(0, 0.4)
			nl.Size, nl.Position = UDim2.fromScale(1, 0.29), UDim2.fromScale(0, 0.71)
			nest.NeedLabel = nl
		end
		nest.NeedLabel.Text = need <= 0 and "👟 any speed" or ("👟 " .. Config.Format(need) .. " speed")
		nest.NeedLabel.TextColor3 = Color3.fromRGB(255, 255, 255)
		nest.Model:SetAttribute("NeedSpeed", need)
		local _, ext = m:GetBoundingBox()
		nest.Tag.StudsOffsetWorldSpace = Vector3.new(0, ext.Y + 2.2, 0)
		nest.Tag.Enabled = true
		nest.Prompt.ObjectText = (egg and egg.DisplayName or "Egg") .. " • " .. size.Name -- UI v3: "Meadow Egg • Giant"
		nest.Prompt.Enabled = true
		nest.Model:SetAttribute("HasEgg", true)
	end

	function API.fill(nest)
		nest.EggKey, nest.SizeKey = roll(nest.Stage)
		nest.Taken = false
		nest.TakenBy = nil
		showEgg(nest)
	end

	function API.refillAll()
		for _, nest in ipairs(Nests) do
			if nest.Taken and nest.TakenBy and Ctx.isCarrying and Ctx.isCarrying(nest.TakenBy, nest) then
				-- someone is carrying this egg right now: they keep it, the nest gets a new one
				nest.TakenBy = nil
			end
			API.fill(nest)
		end
	end

	-- someone takes the egg: returns {EggKey, SizeKey, Nest} or nil
	function API.take(nest, plr)
		if nest.Taken or not nest.EggKey then
			return nil
		end
		nest.Taken = true
		nest.TakenBy = plr
		clearEgg(nest)
		nest.Model:SetAttribute("HasEgg", false)
		return { EggKey = nest.EggKey, SizeKey = nest.SizeKey, Nest = nest }
	end

	-- the egg flies back to its nest (dropped or the carrier got caught)
	function API.giveBack(nest, fromPos)
		if not nest.Taken then
			return
		end
		nest.Taken = false
		nest.TakenBy = nil
		if fromPos then
			local flyer = EggVisual.Build(nest.EggKey, nest.SizeKey)
			flyer:PivotTo(CFrame.new(fromPos))
			flyer.Parent = workspace
			local target = nest.Center + Vector3.new(0, 0.45, 0)
			local start = fromPos
			local t0 = os.clock()
			local dist = (target - start).Magnitude
			local dur = math.clamp(dist / 90, 0.7, 2.2)
			local peak = math.clamp(dist * 0.35, 10, 60)
			task.spawn(function()
				while true do
					local a = math.clamp((os.clock() - t0) / dur, 0, 1)
					local p = start:Lerp(target, a) + Vector3.new(0, math.sin(a * math.pi) * peak, 0)
					flyer:PivotTo(CFrame.new(p) * CFrame.Angles(a * 8, a * 5, 0))
					if a >= 1 then
						break
					end
					task.wait()
				end
				flyer:Destroy()
				if not nest.Taken then
					showEgg(nest)
				end
			end)
		else
			showEgg(nest)
		end
	end

	for _, sf in ipairs(workspace:WaitForChild("Stages"):GetChildren()) do
		local stage = Config.StageIndex[sf.Name]
		local folder = sf:FindFirstChild("Nests")
		if stage and folder then
			for _, m in ipairs(folder:GetChildren()) do
				local center = m:GetPivot().Position
				local anchor = Instance.new("Part")
				anchor.Name = "PromptPoint"
				anchor.Size = Vector3.new(4, 3, 4)
				anchor.Transparency = 1
				anchor.Anchored, anchor.CanCollide, anchor.CanQuery, anchor.CanTouch = true, false, false, false
				anchor.CFrame = CFrame.new(center + Vector3.new(0, 1.5, 0))
				anchor.Parent = m
				local pp = Instance.new("ProximityPrompt")
				pp.Name = "TakePrompt"
				pp.ActionText = "Pick Up Egg"
				pp.ObjectText = "Egg"
				pp.HoldDuration = 0.35
				pp.MaxActivationDistance = 10
				pp.RequiresLineOfSight = false
				pp.Enabled = false
				pp.Parent = anchor
				local bb = Instance.new("BillboardGui")
				bb.Name = "EggTag"
				bb.Size = UDim2.fromOffset(150, 46)
				bb.MaxDistance = 30 -- only up close (the cluster stays readable)
				bb.LightInfluence = 0
				bb.Enabled = false
				bb.Adornee = anchor
				bb.Parent = anchor
				local nest = {
					Model = m,
					Stage = stage,
					Center = center,
					Prompt = pp,
					Tag = bb,
					Id = m:GetAttribute("Id") or m.Name,
				}
				nest.EggName = label(bb, "", UDim2.new(1, 0, 0.55, 0), UDim2.new(), Color3.new(1, 1, 1))
				nest.SizeLabel = label(bb, "", UDim2.new(1, 0, 0.45, 0), UDim2.fromScale(0, 0.55), Color3.new(1, 1, 1))
				pp.Triggered:Connect(function(plr)
					if Ctx.onTake then
						Ctx.onTake(plr, nest)
					end
				end)
				table.insert(Nests, nest)
				ById[nest.Id] = nest
			end
		end
	end
	for _, nest in ipairs(Nests) do
		API.fill(nest)
	end
	return API
end
