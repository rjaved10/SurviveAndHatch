-- =====================================================================
--  NESTS  (GameServer > Nests)
--  Every stage has nests with an egg in them (all eggs are the same size, but
--  each rolls its own KG - shown over it - which multiplies the pet's KG).
--  Press E "Take" to pick one up. A taken nest grows a new egg after
--  Config.NestRespawn seconds; the night reset refills every nest.
--  Nests are the models tagged "Nest" (CollectionService); stage = the
--  stage folder it sits in, or its "Stage" attribute outside one.
-- =====================================================================
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local CollectionService = game:GetService("CollectionService")
local Config = require(ReplicatedStorage:WaitForChild("Config"))
local EggVisual = require(ReplicatedStorage:WaitForChild("EggVisual"))

return function(Ctx)
	local API = {}
	local Nests, ById = {}, {}
	API.Nests, API.ById = Nests, ById
	local rng = Random.new()
	local buildKGCard -- (below: the weight card over each nest egg)

	-- what egg a nest gets this night
	local function roll(stage)
		local sizeKey = "Small" -- every egg is the same size
		local eggKey = stage.Egg
		-- (GEAR PILOT: some of this stage's nests hold a gear box instead - Config.Gear.Boxes)
		local box = Config.GearBoxByStage[stage.Key]
		if box and rng:NextNumber() < box.Chance then
			return box.Key, sizeKey
		end
		-- (no more lucky nests - owner, 2026-10-17: "remove lucky eggs")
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

	-- the weight card (UI template: heavy GothamSSm, ink outlines, shadow + gradient + gloss depth stack)
	local INK = Color3.fromRGB(20, 21, 28)
	local FONT = Font.new("rbxasset://fonts/families/GothamSSm.json", Enum.FontWeight.Heavy)
	local TIERS = { -- (weight meter fill: up to this share of the x1..x5 range)
		-- (= Config.EggSizeTiers: Normal x1-1.4, Big x2-3, Huge x4-5)
		{ 0.11, "NORMAL", Color3.fromRGB(150, 255, 120) },
		{ 0.5, "⬆️ BIG", Color3.fromRGB(255, 180, 40) },
		{ 1.01, "🔥 HUGE", Color3.fromRGB(255, 60, 90) },
	}
	local function corner(parent, r)
		local c = Instance.new("UICorner")
		c.CornerRadius = r or UDim.new(0, 8)
		c.Parent = parent
	end
	local function frame(parent, props)
		local f = Instance.new("Frame")
		f.BorderSizePixel = 0
		for k, v in pairs(props) do
			(f :: any)[k] = v
		end
		f.Parent = parent
		return f
	end
	local function text(parent, props, strokePx)
		local l = Instance.new("TextLabel")
		l.BackgroundTransparency = 1
		l.FontFace = FONT
		l.TextScaled = true
		l.TextColor3 = Color3.new(1, 1, 1)
		for k, v in pairs(props) do
			(l :: any)[k] = v
		end
		local st = Instance.new("UIStroke")
		st.Color = INK
		st.Thickness = strokePx or 2
		st.ApplyStrokeMode = Enum.ApplyStrokeMode.Contextual
		st.Parent = l
		l.Parent = parent
		return l
	end
	function buildKGCard(nest, m, eggTop)
		local k = math.clamp(((nest.EggF or 1) - 1) / (Config.EggKGMaxFactor - 1), 0, 1)
		local tier = TIERS[#TIERS]
		for _, t in ipairs(TIERS) do
			if k <= t[1] then
				tier = t
				break
			end
		end
		local col = tier[3]
		local anchorPart = m.PrimaryPart or m:FindFirstChildWhichIsA("BasePart", true)
		if not anchorPart then
			return
		end
		local at = Instance.new("Attachment")
		at.Name = "KGAt"
		at.Parent = anchorPart
		at.WorldPosition = eggTop + Vector3.new(0, 0.35, 0) -- (right over the middle of the egg)
		local bb = Instance.new("BillboardGui")
		bb.Name = "KGTag"
		bb.Size = UDim2.fromOffset(150, 84) -- (laid out in px, then turned to studs below)
		bb.SizeOffset = Vector2.new(0, 0.5) -- (its bottom edge sits on the anchor)
		bb.LightInfluence = 0
		bb.MaxDistance = 90
		bb.Adornee = at
		local need = Config.EggSpeedNeeded(nest.Stage, nest.EggF)
		bb:SetAttribute("Need", need)
		-- the card: shadow (offset down, ink shifted blue), face (gradient), gloss strip, ink outline
		frame(bb, {
			Name = "Shadow",
			Size = UDim2.new(1, -6, 0, 52),
			Position = UDim2.fromOffset(3, 7),
			BackgroundColor3 = Color3.fromRGB(14, 16, 34),
			BackgroundTransparency = 0.25,
		})
		corner(bb.Shadow)
		local face = frame(bb, {
			Name = "Face",
			Size = UDim2.new(1, -6, 0, 52),
			Position = UDim2.fromOffset(3, 3),
			BackgroundColor3 = Color3.fromRGB(52, 52, 64),
		})
		corner(face)
		local fs = Instance.new("UIStroke")
		fs.Color = INK
		fs.Thickness = 2.5
		fs.ApplyStrokeMode = Enum.ApplyStrokeMode.Border
		fs.Parent = face
		local g = Instance.new("UIGradient")
		g.Rotation = 90
		g.Color = ColorSequence.new(Color3.new(1, 1, 1), Color3.fromRGB(196, 196, 206))
		g.Parent = face
		local gloss = frame(face, {
			Name = "Gloss",
			Size = UDim2.new(1, -8, 0, 7),
			Position = UDim2.fromOffset(4, 3),
			BackgroundColor3 = Color3.new(1, 1, 1),
			BackgroundTransparency = 0.86,
		})
		corner(gloss, UDim.new(0, 4))
		-- the weight, big
		-- (a GIANT pet egg shows its x10 weight - owner: "that is not 163 kg". Only the card: EggKG itself sizes the
		-- egg, and the hatched pet's x10 comes from EggSizes.KG)
		local shownKG = nest.EggKG
			* (Config.isGiantPetEgg(nest.SizeKey) and (Config.EggSizes[nest.SizeKey].KG or 1) or 1)
		local kgTxt = shownKG >= 1000 and Config.Format(shownKG)
			or shownKG >= 100 and string.format("%.0f", shownKG)
			or string.format("%.1f", shownKG)
		local big = text(face, {
			Name = "KG",
			Size = UDim2.new(1, -12, 0, 30),
			Position = UDim2.fromOffset(6, 2),
			Text = kgTxt .. " KG",
			TextColor3 = col,
		}, 2.5)
		local bg = Instance.new("UIGradient")
		bg.Rotation = 90
		bg.Color = ColorSequence.new(Color3.new(1, 1, 1), Color3.fromRGB(205, 205, 205))
		bg.Parent = big
		-- the meter: 5 steps (x1 .. x5) + its tier word
		local meter = frame(face, {
			Name = "Meter",
			Size = UDim2.new(0.56, 0, 0, 10),
			Position = UDim2.new(0, 8, 0, 35),
			BackgroundTransparency = 1,
		})
		local ll = Instance.new("UIListLayout")
		ll.FillDirection = Enum.FillDirection.Horizontal
		ll.Padding = UDim.new(0, 3)
		ll.VerticalAlignment = Enum.VerticalAlignment.Center
		ll.Parent = meter
		local filled = math.clamp(math.floor((nest.EggF or 1) + 0.5), 1, 5)
		for i = 1, 5 do
			local seg = frame(meter, {
				Name = "Seg" .. i,
				Size = UDim2.new(0.2, -3, 1, 0),
				BackgroundColor3 = i <= filled and col or Color3.fromRGB(78, 78, 92),
			})
			corner(seg, UDim.new(0, 3))
			local ss = Instance.new("UIStroke")
			ss.Color = INK
			ss.Thickness = 1.5
			ss.ApplyStrokeMode = Enum.ApplyStrokeMode.Border
			ss.Parent = seg
		end
		text(face, {
			Name = "Tier",
			Size = UDim2.new(0.4, -10, 0, 13),
			Position = UDim2.new(0.6, 2, 0, 33),
			Text = tier[2],
			TextColor3 = col,
			TextXAlignment = Enum.TextXAlignment.Center,
		}, 1.5)
		-- the Speed chip, hanging off the bottom of the card (your client colours it for YOUR Speed)
		local chip = frame(bb, {
			Name = "Need",
			AnchorPoint = Vector2.new(0.5, 0),
			Size = UDim2.fromOffset(104, 24),
			Position = UDim2.new(0.5, 0, 0, 56),
			BackgroundColor3 = Color3.fromRGB(255, 196, 40),
		})
		corner(chip, UDim.new(1, 0))
		local cs = Instance.new("UIStroke")
		cs.Color = INK
		cs.Thickness = 2.5
		cs.ApplyStrokeMode = Enum.ApplyStrokeMode.Border
		cs.Parent = chip
		local cg = Instance.new("UIGradient")
		cg.Rotation = 90
		cg.Color = ColorSequence.new(Color3.new(1, 1, 1), Color3.fromRGB(215, 215, 215))
		cg.Parent = chip
		text(chip, {
			Name = "Label",
			Size = UDim2.new(1, -12, 1, -6),
			Position = UDim2.fromOffset(6, 3),
			Text = "⚡ " .. Config.Format(need),
		}, 2)
		-- in STUDS, like a sign on the egg: far-away cards shrink with distance instead of piling over each other
		-- (the px layout above becomes fractions of each parent; text is TextScaled)
		local function toScale(gui, pw, ph)
			for _, c in ipairs(gui:GetChildren()) do
				if c:IsA("GuiObject") then
					local w = c.Size.X.Scale * pw + c.Size.X.Offset
					local h = c.Size.Y.Scale * ph + c.Size.Y.Offset
					local x = c.Position.X.Scale * pw + c.Position.X.Offset
					local y = c.Position.Y.Scale * ph + c.Position.Y.Offset
					c.Size = UDim2.fromScale(w / pw, h / ph)
					c.Position = UDim2.fromScale(x / pw, y / ph)
					toScale(c, w, h)
				elseif c:IsA("UIListLayout") then
					c.Padding = UDim.new(c.Padding.Offset / pw, 0)
				end
			end
		end
		toScale(bb, 150, 84)
		local studsW = 5.4
		bb.Size = UDim2.fromScale(studsW, studsW * 84 / 150)
		bb.Parent = at
		CollectionService:AddTag(bb, "EggKGTag")
	end

	local function showEgg(nest)
		if nest.Visual then
			nest.Visual:Destroy()
		end
		local m = EggVisual.Build(
			nest.EggKey,
			nest.SizeKey,
			EggVisual.KGScale(nest.EggKey, nest.SizeKey, nest.EggKG, nest.EggF), -- (its size; the nest grows to hug it)
			nest.EggKey == "Secret" and nest.SecretMut or nil
		)
		local bcf, bext = m:GetBoundingBox()
		buildBowl(nest, bext)
		-- egg bottom rests on the nest floor
		local lift = m:GetPivot().Y - (bcf.Y - bext.Y / 2)
		m:PivotTo(
			CFrame.new(nest.Center + Vector3.new(0, BASE_H + lift - 0.05, 0))
				* CFrame.Angles(0, rng:NextNumber(0, math.pi * 2), 0)
		)
		m.Name = "NestEgg"
		local eggCF, eggExt = m:GetBoundingBox()
		local eggTop = eggCF.Position + Vector3.new(0, eggExt.Y / 2, 0)
		local secretPet = Config.isGiantPetEgg(nest.SizeKey) -- (Secret / Cosmic / Eternal Pet egg)
		local giant = secretPet and Config.EggSizes[nest.SizeKey]
		if nest.SizeKey == "Secret" or secretPet then
			-- the SECRET EGG: a pillar of light you can see from anywhere in the stage
			-- (the SECRET PET egg: a wider white one)
			local beam = Instance.new("Part")
			beam.Name = "SecretBeam"
			beam.Shape = Enum.PartType.Cylinder
			beam.Size = Vector3.new(160, 4, 4)
			beam.CFrame = CFrame.new(nest.Center + Vector3.new(0, 80, 0)) * CFrame.Angles(0, 0, math.pi / 2)
			local mut = nest.SecretMut and Config.Mutations[nest.SecretMut]
			beam.Color = giant and (giant.Beam or Config.RarityColors[giant.Rarity])
				or mut and mut.Color
				or Color3.fromRGB(80, 255, 170) -- (its mutation's colour)
			if secretPet then
				beam.Size = Vector3.new(220, 7, 7)
				beam.CFrame = CFrame.new(nest.Center + Vector3.new(0, 110, 0)) * CFrame.Angles(0, 0, math.pi / 2)
			end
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
			l.Text = giant
					and (giant.Icon .. " " .. string.upper(giant.Name) .. " EGG!" .. (Config.GiantEggNeedsSpeed and ("\nNeeds " .. Config.Format(
						Config.SecretPetSpeed(nest.Stage)
					) .. " Speed") or ""))
				or "🥚 SECRET EGG!"
			l.TextColor3 = giant and (giant.Beam or Config.RarityColors[giant.Rarity]) or Color3.fromRGB(90, 255, 170)
			local st = Instance.new("UIStroke")
			st.Thickness = 3
			st.Parent = l
			l.Parent = tag
			tag.Adornee = beam
			-- (owner: labels overlapped + floated too high) right above the egg's top, sized in STUDS so it shrinks
			-- with distance like the egg (a fixed pixel size made two far-off labels pile on top of each other)
			-- (above the weight card that sits on the egg's top)
			tag.Size = UDim2.fromScale(36, 7)
			tag.StudsOffsetWorldSpace = Vector3.new(0, eggTop.Y + 11 - beam.Position.Y, 0)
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
		nest.Visual = m
		local egg = Config.Eggs[nest.EggKey] or EggVisual.Extra[nest.EggKey] or Config.Gear.Boxes[nest.EggKey]
		nest.Prompt.ObjectText = egg and egg.DisplayName or "Egg"
		nest.Model:SetAttribute("HasEgg", true)
		-- (a raid is on in this stage: the egg waits out of sight until it's over - API.setRaid)
		-- ITS WEIGHT CARD, centred over the egg (owner: "make the kg ui better and in the middle of the pet ... 100000x
		-- better"): the kg in big heavy type coloured by how heavy it is, a 5-step weight meter + LIGHT / HEAVY / HUGE /
		-- MASSIVE, and a Speed chip that each player's own client turns green (you can carry it) or red (ClientFX)
		if nest.EggKG then
			buildKGCard(nest, m, eggTop)
		end
		m.Parent = not nest.RaidHidden and nest.Model or nil
		nest.Prompt.Enabled = not nest.RaidHidden
	end

	function API.fill(nest)
		nest.EggKey, nest.SizeKey = roll(nest.Stage)
		nest.EggKG, nest.EggF = Config.RollEggKG(nest.Stage.Index, rng:NextNumber())
		if Config.isGearBox(nest.EggKey) then -- (a gear box has no weight: no KG card, no slowdown)
			nest.EggKG, nest.EggF = nil, nil
		end
		nest.Model:SetAttribute("EggKG", nest.EggKG)
		nest.Seq = (nest.Seq or 0) + 1
		if workspace:GetAttribute("Forecast") == nest.Stage.Key and not Config.isGearBox(nest.EggKey) then
			nest.SizeKey = "Storm"
		end
		nest.Taken = false
		nest.TakenBy = nil
		nest.Dropped = nil
		showEgg(nest)
	end

	-- the first stage never stays empty: new players (and the tutorial's "steal an egg in the Meadow")
	-- always have one to take. If every Meadow nest is empty, one gets a new egg (others wait for night).
	task.spawn(function()
		while true do
			task.wait(10)
			if not workspace:GetAttribute("Resetting") then
				local first = Config.Stages[1]
				local any, spare = false, nil
				for _, nest in ipairs(Nests) do
					if nest.Stage == first or nest.Stage.Key == first.Key then
						if not nest.Taken and nest.EggKey then
							any = true
						elseif nest.Taken and not nest.TakenBy and not nest.Dropped then
							spare = spare or nest -- (its egg was banked: nobody is carrying it)
						end
					end
				end
				if not any and spare then
					API.fill(spare)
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
		if not nest.EggKG then -- (it was a gear box: an egg needs its weight back)
			nest.EggKG, nest.EggF = Config.RollEggKG(nest.Stage.Index, rng:NextNumber())
			nest.Model:SetAttribute("EggKG", nest.EggKG)
		end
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

	-- GIANT PET EGG: the stage's own egg turns HUGE and hatches a pet of one rarity (Config.EggSizes.SecretPet /
	-- CosmicPet / EternalPet - sizeKey, or rolled from Config.GiantPetEggs); in a random free nest of one of
	-- Config.SecretPetStages (or this stage). Returns its stage and the egg kind.
	function API.spawnSecretPet(stageKey, sizeKey)
		local pool = {}
		for _, nest in ipairs(Nests) do
			local ok = stageKey and nest.Stage.Key == stageKey
				or (not stageKey and table.find(Config.SecretPetStages, nest.Stage.Key))
			if ok and not nest.Taken and not nest.RaidHidden and nest.EggKey and nest.EggKey ~= "Secret" then
				table.insert(pool, nest)
			end
		end
		if #pool == 0 then
			return nil
		end
		local nest = pool[rng:NextInteger(1, #pool)]
		local kind = Config.isGiantPetEgg(sizeKey) and sizeKey or Config.rollGiantPetEgg(rng:NextNumber())
		nest.EggKey, nest.SizeKey = nest.Stage.Egg, kind
		if not nest.EggKG then -- (it was a gear box: an egg needs its weight back)
			nest.EggKG, nest.EggF = Config.RollEggKG(nest.Stage.Index, rng:NextNumber())
			nest.Model:SetAttribute("EggKG", nest.EggKG)
		end
		showEgg(nest)
		return nest.Stage, kind
	end

	-- BIOME EGGS (each night): every stage rolls for a Golden / Rainbow / Void version of its own egg in one
	-- free nest. Returns { {Stage, Mut}, ... } for the ones that appeared.
	function API.spawnBiomeEggs(forceStageKey, forceMut)
		local made = {}
		if not Config.BiomeEggsOn and not forceStageKey then
			return made -- (switched off for now; the admin button still forces one for testing)
		end
		local byStage = {}
		for _, nest in ipairs(Nests) do
			if
				not nest.Taken
				and nest.EggKey
				and nest.EggKey ~= "Secret"
				and nest.SizeKey ~= "Secret"
				and not Config.isGiantPetEgg(nest.SizeKey)
				and not Config.isGearBox(nest.EggKey)
			then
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
			local special = nest.SizeKey == "Secret"
				or Config.isGiantPetEgg(nest.SizeKey)
				or (Config.EggSizes[nest.SizeKey or ""] or {}).Mut
				or Config.isGearBox(nest.EggKey)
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
	-- the nests of a stage (Carry: "have you left the nest area?")
	function API.inStage(stage)
		local list = {}
		for _, nest in ipairs(Nests) do
			if nest.Stage == stage then
				table.insert(list, nest)
			end
		end
		return list
	end
	function API.take(nest, plr)
		if nest.Taken or not nest.EggKey or nest.RaidHidden then
			return nil
		end
		nest.Taken = true
		nest.TakenBy = plr
		clearEgg(nest)
		nest.Model:SetAttribute("HasEgg", false)
		local info = { EggKey = nest.EggKey, SizeKey = nest.SizeKey, Nest = nest, EggKG = nest.EggKG, EggF = nest.EggF }
		-- a new egg grows here after Config.NestRespawn s (unless the night reset / a give-back refills it first)
		nest.Seq = (nest.Seq or 0) + 1
		local seq = nest.Seq
		info.Seq = seq
		task.delay(Config.NestRespawn, function()
			while workspace:GetAttribute("Resetting") and nest.Seq == seq do
				task.wait(1)
			end
			-- (a rare egg lying dropped on the ground keeps its nest waiting for it: it flies back when the drop
			-- runs out - refilling here made a dropped Secret Pet egg vanish without a word)
			while
				nest.Seq == seq
				and nest.Dropped
				and (Config.isGiantPetEgg(nest.SizeKey) or nest.EggKey == "Secret")
			do
				task.wait(1)
			end
			if nest.Seq == seq and nest.Taken then
				-- (still being carried: the carrier keeps that egg, the nest just gets a new one - like the night refill)
				nest.TakenBy = nil
				API.fill(nest)
			end
		end)
		if nest.EggKey == "Secret" then
			info.SecretMut, info.SecretPower = nest.SecretMut, nest.SecretPower
		end
		return info
	end

	-- the egg flies back to its nest (dropped or the carrier got caught)
	function API.giveBack(nest, fromPos, seq)
		-- (seq: the egg's own take - if the nest has refilled since, it already has a new egg)
		if not nest.Taken or (seq and nest.Seq ~= seq) then
			return
		end
		nest.Taken = false
		nest.TakenBy = nil
		nest.Dropped = nil
		nest.Seq = (nest.Seq or 0) + 1
		if fromPos then
			local flyer = EggVisual.Build(
				nest.EggKey,
				nest.SizeKey,
				EggVisual.KGScale(nest.EggKey, nest.SizeKey, nest.EggKG, nest.EggF),
				nest.EggKey == "Secret" and nest.SecretMut or nil
			)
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

	-- NESTS = models tagged "Nest". The map's nest models (workspace.Stages/<stage>/Nests/*) get the tag here,
	-- so a nest added later (or by hand in Studio with the tag + a Stage attribute) just works.
	local function stageOf(m)
		-- (the stage folder it sits in wins: nests copied between stages kept a stale "Stage" attribute)
		local folder = m.Parent
		local sf = folder and folder.Name == "Nests" and folder.Parent
		local st = sf and Config.StageIndex[sf.Name]
		return st or Config.StageIndex[m:GetAttribute("Stage") or ""]
	end
	local function register(m)
		if not m:IsA("Model") or m:FindFirstChild("PromptPoint") then -- (already a nest)
			return nil
		end
		local stage = stageOf(m)
		if not stage then
			return nil
		end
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
		return nest
	end
	for _, sf in ipairs(workspace:WaitForChild("Stages"):GetChildren()) do
		local folder = sf:FindFirstChild("Nests")
		if folder then
			for _, m in ipairs(folder:GetChildren()) do
				if m:IsA("Model") then
					CollectionService:AddTag(m, "Nest")
				end
			end
		end
	end
	for _, m in ipairs(CollectionService:GetTagged("Nest")) do
		register(m)
	end
	CollectionService:GetInstanceAddedSignal("Nest"):Connect(function(m)
		local nest = register(m)
		if nest then
			API.fill(nest)
		end
	end)
	for _, nest in ipairs(Nests) do
		API.fill(nest)
	end
	return API
end
