-- =====================================================================
--  NESTS  (GameServer > Nests)
--  Every stage has nests with an egg in them, each rolled Small / Medium / Giant (Config.NestSizeOdds;
--  deeper stages roll Giants more often). Press E "Take" to pick one up. Once a taken egg is safe home, its
--  nest refills Config.NestRespawn seconds later with a NEW roll (Steal an Egg: clear the small ones to
--  reroll); a dropped egg flies back, and the night reset refills every nest.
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

	-- what egg a nest gets this night
	local function roll(stage)
		-- the size: Small / Medium / Giant, Giants a little likelier the deeper the stage
		local odds = Config.NestSizeOdds
		local giant = odds.Giant + (odds.GiantPerStage or 0) * ((stage.Index or 1) - 1)
		local r = rng:NextNumber() * (odds.Small + odds.Medium + giant)
		local sizeKey = r < giant and "Giant" or (r < giant + odds.Medium and "Medium" or "Small")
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
	end

	local function showEgg(nest)
		if nest.Visual then
			nest.Visual:Destroy()
		end
		local m = EggVisual.Build(nest.EggKey, nest.SizeKey, nil, nest.EggKey == "Secret" and nest.SecretMut or nil)
		local bcf, bext = m:GetBoundingBox()
		buildBowl(nest, bext)
		-- egg bottom rests on the nest floor
		local lift = m:GetPivot().Y - (bcf.Y - bext.Y / 2)
		m:PivotTo(
			CFrame.new(nest.Center + Vector3.new(0, BASE_H + lift - 0.05, 0))
				* CFrame.Angles(0, rng:NextNumber(0, math.pi * 2), 0)
		)
		m.Name = "NestEgg"
		if nest.SizeKey == "Secret" then
			-- the SECRET EGG: a pillar of light you can see from anywhere in the stage
			local beam = Instance.new("Part")
			beam.Name = "SecretBeam"
			beam.Shape = Enum.PartType.Cylinder
			beam.Size = Vector3.new(160, 4, 4)
			beam.CFrame = CFrame.new(nest.Center + Vector3.new(0, 80, 0)) * CFrame.Angles(0, 0, math.pi / 2)
			local mut = nest.SecretMut and Config.Mutations[nest.SecretMut]
			beam.Color = mut and mut.Color or Color3.fromRGB(80, 255, 170) -- (its mutation's colour)
			beam.Material = Enum.Material.Neon
			beam.Transparency = 0.55
			beam.Anchored, beam.CanCollide, beam.CanQuery, beam.CanTouch, beam.CastShadow =
				true, false, false, false, false
			beam.Parent = m
			local tag = Instance.new("BillboardGui")
			tag.Size = UDim2.fromOffset(240, 60)
			tag.StudsOffsetWorldSpace = Vector3.new(0, 9, 0)
			tag.AlwaysOnTop = true
			tag.LightInfluence = 0
			tag.MaxDistance = 600
			local l = Instance.new("TextLabel")
			l.Size = UDim2.fromScale(1, 1)
			l.BackgroundTransparency = 1
			l.Font = Enum.Font.FredokaOne
			l.TextScaled = true
			l.Text = "🥚 SECRET EGG!"
			l.TextColor3 = Color3.fromRGB(90, 255, 170)
			local st = Instance.new("UIStroke")
			st.Thickness = 3
			st.Parent = l
			l.Parent = tag
			tag.Adornee = beam
			tag.StudsOffsetWorldSpace = Vector3.new(0, -70, 0)
			tag.Parent = beam
			local light = Instance.new("PointLight")
			light.Color, light.Range, light.Brightness = Color3.fromRGB(80, 255, 170), 22, 3
			light.Parent = beam
		end
		local bmut = (Config.EggSizes[nest.SizeKey or ""] or {}).Mut
		if bmut and Config.Mutations[bmut] then
			-- a GOLDEN / RAINBOW / VOID biome egg: a thinner pillar of light in its colour + its name
			local mi = Config.Mutations[bmut]
			local beam = Instance.new("Part")
			beam.Name = "BiomeBeam"
			beam.Shape = Enum.PartType.Cylinder
			beam.Size = Vector3.new(90, 2.2, 2.2)
			beam.CFrame = CFrame.new(nest.Center + Vector3.new(0, 45, 0)) * CFrame.Angles(0, 0, math.pi / 2)
			beam.Color = mi.Color
			beam.Material = Enum.Material.Neon
			beam.Transparency = 0.6
			beam.Anchored, beam.CanCollide, beam.CanQuery, beam.CanTouch, beam.CastShadow =
				true, false, false, false, false
			beam.Parent = m
			local tag = Instance.new("BillboardGui")
			tag.Size = UDim2.fromOffset(220, 50)
			tag.AlwaysOnTop = true
			tag.LightInfluence = 0
			tag.MaxDistance = 400
			local l = Instance.new("TextLabel")
			l.Size = UDim2.fromScale(1, 1)
			l.BackgroundTransparency = 1
			l.Font = Enum.Font.FredokaOne
			l.TextScaled = true
			l.Text = mi.Icon .. " " .. string.upper(mi.Name) .. " EGG!"
			l.TextColor3 = mi.Color
			local st = Instance.new("UIStroke")
			st.Thickness = 3
			st.Parent = l
			l.Parent = tag
			tag.Adornee = beam
			tag.StudsOffsetWorldSpace = Vector3.new(0, -38, 0)
			tag.Parent = beam
			local light = Instance.new("PointLight")
			light.Color, light.Range, light.Brightness = mi.Color, 16, 2.5
			light.Parent = beam
		end
		if nest.SizeKey == "Storm" then
			-- a STORM EGG (Disaster Forecast): it crackles with light so you can spot it from afar
			local core = m.PrimaryPart or m:FindFirstChildWhichIsA("BasePart", true)
			if core then
				local light = Instance.new("PointLight")
				light.Color, light.Range, light.Brightness = Color3.fromRGB(255, 230, 90), 14, 2.5
				light.Parent = core
				local sp = Instance.new("ParticleEmitter")
				sp.Texture = "rbxasset://textures/particles/sparkles_main.dds"
				sp.Color = ColorSequence.new(Color3.fromRGB(255, 240, 120), Color3.fromRGB(120, 220, 255))
				sp.LightEmission = 1
				sp.Rate = 14
				sp.Lifetime = NumberRange.new(0.5, 1)
				sp.Speed = NumberRange.new(2, 5)
				sp.SpreadAngle = Vector2.new(180, 180)
				sp.Size = NumberSequence.new(0.9, 0)
				sp.Parent = core
			end
		end
		-- a LUCKY NEST (4%: the next stage's egg): a green clover tag + green sparkles, so it reads as a lucky
		-- find, not a mistake (owner: "frozen egg here?")
		local lucky = nest.EggKey ~= nest.Stage.Egg and nest.EggKey ~= "Secret" and nest.SizeKey ~= "Secret"
		if lucky then
			local core = m.PrimaryPart or m:FindFirstChildWhichIsA("BasePart", true)
			if core then
				local tag = Instance.new("BillboardGui")
				tag.Name = "LuckyTag"
				tag.Size = UDim2.fromOffset(170, 44)
				tag.StudsOffsetWorldSpace = Vector3.new(0, 5.5, 0)
				tag.AlwaysOnTop = true
				tag.LightInfluence = 0
				tag.MaxDistance = 220
				local l = Instance.new("TextLabel")
				l.Size = UDim2.fromScale(1, 1)
				l.BackgroundTransparency = 1
				l.Font = Enum.Font.FredokaOne
				l.TextScaled = true
				l.Text = "🍀 LUCKY!"
				l.TextColor3 = Color3.fromRGB(120, 255, 120)
				local st = Instance.new("UIStroke")
				st.Thickness = 3
				st.Parent = l
				l.Parent = tag
				tag.Adornee = core
				tag.Parent = core
				local sp = Instance.new("ParticleEmitter")
				sp.Name = "LuckySparkles"
				sp.Texture = "rbxasset://textures/particles/sparkles_main.dds"
				sp.Color = ColorSequence.new(Color3.fromRGB(140, 255, 140), Color3.fromRGB(255, 240, 120))
				sp.LightEmission = 1
				sp.Rate = 10
				sp.Lifetime = NumberRange.new(0.6, 1.1)
				sp.Speed = NumberRange.new(2, 4)
				sp.SpreadAngle = Vector2.new(180, 180)
				sp.Size = NumberSequence.new(0.8, 0)
				sp.Parent = core
			end
		end
		nest.Visual = m
		local egg = Config.Eggs[nest.EggKey] or EggVisual.Extra[nest.EggKey]
		nest.Prompt.ObjectText = (lucky and "🍀 Lucky " or "") .. (egg and egg.DisplayName or "Egg")
		nest.Model:SetAttribute("HasEgg", true)
		-- (a raid is on in this stage: the egg waits out of sight until it's over - API.setRaid)
		m.Parent = not nest.RaidHidden and nest.Model or nil
		nest.Prompt.Enabled = not nest.RaidHidden
	end

	function API.fill(nest)
		nest.EggKey, nest.SizeKey = roll(nest.Stage)
		if workspace:GetAttribute("Forecast") == nest.Stage.Key then
			nest.SizeKey = "Storm"
		end
		nest.Taken = false
		nest.TakenBy = nil
		nest.Dropped = nil
		nest.BankedAt = nil
		showEgg(nest)
	end

	-- RESPAWN (Steal an Egg): once a nest's egg is safe home (taken, nobody carrying it, not dropped), the nest
	-- gets a new egg - a new size roll - Config.NestRespawn seconds later. (Replaces "the Meadow never stays
	-- empty": every nest comes back now.)
	task.spawn(function()
		while true do
			task.wait(2)
			if not workspace:GetAttribute("Resetting") then
				local now = os.clock()
				for _, nest in ipairs(Nests) do
					if nest.Taken and not nest.TakenBy and not nest.Dropped then
						nest.BankedAt = nest.BankedAt or now
						if now - nest.BankedAt >= (Config.NestRespawn or 20) then
							API.fill(nest)
						end
					else
						nest.BankedAt = nil
					end
				end
			end
		end
	end)

	function API.refillAll()
		for _, nest in ipairs(Nests) do
			if nest.Taken and nest.TakenBy and Ctx.isCarrying and Ctx.isCarrying(nest.TakenBy, nest) then
				-- someone is carrying this egg right now: they keep it, the nest gets a new one
				nest.TakenBy = nil
			end
			API.fill(nest)
		end
	end

	-- SECRET EGG: puts one in a random free nest (harder stages more likely); returns its stage
	function API.spawnSecret(stageKey, forceMut)
		local pool = {}
		for _, nest in ipairs(Nests) do
			local deepEnough = stageKey or nest.Stage.Index >= (Config.SecretMinStage or 1) -- (admin can pick any)
			if not nest.Taken and deepEnough and (not stageKey or nest.Stage.Key == stageKey) then
				for _ = 1, nest.Stage.Index do -- weight: stage 12 is 12x as likely as stage 1
					table.insert(pool, nest)
				end
			end
		end
		if #pool == 0 then
			return nil
		end
		local nest = pool[rng:NextInteger(1, #pool)]
		nest.EggKey, nest.SizeKey = "Secret", "Secret"
		-- its guaranteed mutation + the strength of this stage (Config.SecretMuts / SecretPower)
		local total, r = 0, 0
		for _, m in ipairs(Config.SecretMuts) do
			total += m[2]
		end
		r = rng:NextNumber() * total
		nest.SecretMut = Config.SecretMuts[1][1]
		for _, m in ipairs(Config.SecretMuts) do
			if r < m[2] then
				nest.SecretMut = m[1]
				break
			end
			r -= m[2]
		end
		if forceMut and Config.Mutations[forceMut] then -- (admin: pick the mutation)
			nest.SecretMut = forceMut
		end
		nest.SecretPower = Config.SecretPower(nest.Stage)
		showEgg(nest)
		return nest.Stage, nest.SecretMut
	end

	-- BIOME EGGS (each night): every stage rolls for a Golden / Rainbow / Void version of its own egg in one
	-- free nest. Returns { {Stage, Mut}, ... } for the ones that appeared.
	function API.spawnBiomeEggs(forceStageKey, forceMut)
		local made = {}
		local byStage = {}
		for _, nest in ipairs(Nests) do
			if not nest.Taken and nest.EggKey and nest.EggKey ~= "Secret" and nest.SizeKey ~= "Secret" then
				byStage[nest.Stage] = byStage[nest.Stage] or {}
				table.insert(byStage[nest.Stage], nest)
			end
		end
		for stage, list in pairs(byStage) do
			local mut = nil
			if forceStageKey then
				mut = stage.Key == forceStageKey and (forceMut or "Golden") or nil
			else
				for _, b in ipairs(Config.BiomeEggs) do
					if rng:NextNumber() < b[2] then
						mut = b[1]
						break
					end
				end
			end
			if mut then
				local nest = list[rng:NextInteger(1, #list)]
				nest.SizeKey = mut
				showEgg(nest)
				table.insert(made, { Stage = stage, Mut = mut })
			end
		end
		return made
	end

	-- Disaster Forecast: every egg still sitting in this stage's nests turns into a Storm egg (and back)
	function API.setForecast(stageKey, on)
		for _, nest in ipairs(Nests) do
			local special = nest.SizeKey == "Secret" or (Config.EggSizes[nest.SizeKey or ""] or {}).Mut
			if nest.Stage.Key == stageKey and nest.EggKey and not special then
				-- (back to a freshly rolled size afterwards, not always Small)
				if on then
					nest.SizeKey = "Storm"
				elseif nest.SizeKey == "Storm" then
					local _, size = roll(nest.Stage)
					nest.SizeKey = size == "Storm" and "Small" or size
				end
				if not nest.Taken then
					showEgg(nest)
				end
			end
		end
	end

	-- RAID in a stage: its nest eggs vanish while the boss fights there, and come back when it's over
	function API.setRaid(stageKey, on)
		for _, nest in ipairs(Nests) do
			if nest.Stage.Key == stageKey then
				nest.RaidHidden = on or nil
				if nest.Visual and not nest.Taken then
					nest.Visual.Parent = (not on) and nest.Model or nil
					nest.Prompt.Enabled = not on
				end
			end
		end
	end

	-- someone takes the egg: returns {EggKey, SizeKey, Nest} or nil
	function API.take(nest, plr)
		if nest.Taken or not nest.EggKey or nest.RaidHidden then
			return nil
		end
		nest.Taken = true
		nest.TakenBy = plr
		clearEgg(nest)
		nest.Model:SetAttribute("HasEgg", false)
		local info = { EggKey = nest.EggKey, SizeKey = nest.SizeKey, Nest = nest }
		if nest.EggKey ~= nest.Stage.Egg and nest.EggKey ~= "Secret" and nest.SizeKey ~= "Secret" and Ctx.notify then
			local egg = Config.Eggs[nest.EggKey]
			Ctx.notify(plr, "🍀 Lucky nest! A " .. (egg and egg.DisplayName or "rare egg") .. "!", "good")
		end
		if nest.EggKey == "Secret" then
			info.SecretMut, info.SecretPower = nest.SecretMut, nest.SecretPower
		end
		return info
	end

	-- the egg flies back to its nest (dropped or the carrier got caught)
	function API.giveBack(nest, fromPos)
		if not nest.Taken then
			return
		end
		nest.Taken = false
		nest.TakenBy = nil
		nest.Dropped = nil
		if fromPos then
			local flyer =
				EggVisual.Build(nest.EggKey, nest.SizeKey, nil, nest.EggKey == "Secret" and nest.SecretMut or nil)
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
				local nest = {
					Model = m,
					Stage = stage,
					Center = center,
					Prompt = pp,
					Id = m:GetAttribute("Id") or m.Name,
				}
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
