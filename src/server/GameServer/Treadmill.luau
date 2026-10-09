-- =====================================================================
--  TREADMILL  (GameServer > Treadmill)
--  Every pen has a treadmill in front of it. The belt pushes you back;
--  every step you run on YOUR treadmill adds "+N" to your 👟 Speed.
--  The sign next to it upgrades it (cash or 💎 diamonds): more per step.
-- =====================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage:WaitForChild("Config"))

return function(Ctx)
	local API = {}
	local Data, notify, Format, PenOf = Ctx.Data, Ctx.notify, Ctx.Format, Ctx.PenOf
	local StepEvent = Ctx.remote("RemoteEvent", "TreadStep")
	-- Shop > Speed: "UPGRADE TREADMILL!" banner (cash), same rules as the treadmill sign
	local UpgradeEvent = Ctx.remote("RemoteEvent", "UpgradeTreadmill")
	local lastStep = {}
	local steps = {}

	local function level(d)
		return math.clamp(d and d.TreadLevel or 1, 1, #Config.TreadLevels)
	end
	function API.perStep(plr)
		local d = Data[plr]
		return Config.TreadLevels[level(d)].Step * (Ctx.hasPass(plr, "Speed2x") and 2 or 1)
	end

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
		st.Thickness = 3
		st.Parent = l
		l.Parent = parent
		return l
	end

	-- every pen's treadmill + its sign
	local mills = {}
	for _, pen in ipairs(Ctx.Pens) do
		local tm = pen.Model:FindFirstChild("Treadmill")
		local sign = pen.Model:FindFirstChild("TreadSign")
		if tm and sign then
			local belt = tm:FindFirstChild("Belt")
			-- anchored + velocity = a conveyor: it pushes whoever stands on it toward the back
			belt.AssemblyLinearVelocity = belt.CFrame:VectorToWorldSpace(Vector3.new(0, 0, Config.BeltSpeed)) -- works however the treadmill is turned
			local m = { Pen = pen, Belt = belt, Sign = sign, Model = tm }
			-- "+N/step" over the treadmill
			local bb = Instance.new("BillboardGui")
			bb.Size = UDim2.fromOffset(150, 40)
			bb.StudsOffsetWorldSpace = Vector3.new(0, 7.5, 0)
			bb.MaxDistance = 120
			bb.LightInfluence = 0
			bb.Parent = belt
			m.StepLabel = label(bb, "+1/step", UDim2.fromScale(1, 1), UDim2.new(), Color3.fromRGB(90, 180, 255))
			-- the upgrade screen on the treadmill's dash (cash or Robux)
			sign.Color = Color3.fromRGB(25, 28, 50)
			sign.Material = Enum.Material.SmoothPlastic
			local sg = Instance.new("SurfaceGui")
			sg.Face = Enum.NormalId.Back
			sg.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud
			sg.PixelsPerStud = 70
			sg.LightInfluence = 0
			sg.Brightness = 1.4
			sg.Parent = sign
			m.SG = sg
			local function frame(parent, size, pos, color, radius)
				local f = Instance.new("Frame")
				f.Size, f.Position, f.BackgroundColor3 = size, pos, color
				f.BorderSizePixel = 0
				local c = Instance.new("UICorner")
				c.CornerRadius = UDim.new(radius or 0.12, 0)
				c.Parent = f
				f.Parent = parent
				return f
			end
			local card =
				frame(sg, UDim2.fromScale(0.96, 0.94), UDim2.fromScale(0.02, 0.03), Color3.fromRGB(33, 38, 70), 0.08)
			local cs = Instance.new("UIStroke")
			cs.Color, cs.Thickness = Color3.fromRGB(30, 27, 46), 6
			cs.Parent = card
			-- header strip
			local head = frame(card, UDim2.fromScale(1, 0.26), UDim2.fromScale(0, 0), Color3.fromRGB(70, 150, 255), 0.3)
			local hg = Instance.new("UIGradient")
			hg.Color = ColorSequence.new(Color3.fromRGB(110, 190, 255), Color3.fromRGB(45, 110, 230))
			hg.Rotation = 90
			hg.Parent = head
			label(head, "👟 TREADMILL", UDim2.fromScale(0.92, 0.84), UDim2.fromScale(0.04, 0.08), Color3.new(1, 1, 1))
			m.LevelL = label(
				card,
				"Lv 1  →  Lv 2",
				UDim2.fromScale(0.9, 0.2),
				UDim2.fromScale(0.05, 0.29),
				Color3.new(1, 1, 1)
			)
			m.StepL = label(
				card,
				"+1 → +2 speed per step",
				UDim2.fromScale(0.9, 0.13),
				UDim2.fromScale(0.05, 0.49),
				Color3.fromRGB(130, 200, 255)
			)
			local function pill(x, color, key)
				local f = frame(card, UDim2.fromScale(0.44, 0.28), UDim2.fromScale(x, 0.66), color, 0.3)
				local g = Instance.new("UIGradient")
				g.Color = ColorSequence.new(Color3.new(1, 1, 1), Color3.fromRGB(200, 200, 200))
				g.Rotation = 90
				g.Parent = f
				local st = Instance.new("UIStroke")
				st.Color, st.Thickness = Color3.fromRGB(30, 27, 46), 4
				st.Parent = f
				return label(f, "", UDim2.fromScale(0.9, 0.8), UDim2.fromScale(0.05, 0.1), Color3.new(1, 1, 1))
			end
			m.CashL = pill(0.04, Color3.fromRGB(60, 200, 80), "E")
			m.GemL = pill(0.52, Color3.fromRGB(20, 160, 90), "R") -- Robux button
			local function prompt(text, key, offset, withRobux)
				local pp = Instance.new("ProximityPrompt")
				pp.ActionText = text
				pp.KeyboardKeyCode = key
				pp.HoldDuration = 0.3
				pp.MaxActivationDistance = 12
				pp.RequiresLineOfSight = false
				pp.UIOffset = offset
				pp.Parent = sign
				pp.Triggered:Connect(function(plr)
					API.upgrade(plr, pen, withRobux)
				end)
				return pp
			end
			m.CashPrompt = prompt("Upgrade ($)", Enum.KeyCode.E, Vector2.new(0, 0), false)
			m.GemPrompt = prompt("Upgrade (R$)", Enum.KeyCode.R, Vector2.new(0, 72), true)
			mills[pen] = m
		end
	end

	function API.refresh(pen)
		local m = mills[pen]
		if not m then
			return
		end
		local d = pen.Owner and Data[pen.Owner]
		local lv = level(d)
		local nx = Config.TreadLevels[lv + 1]
		m.StepLabel.Text = "👟 +" .. (pen.Owner and API.perStep(pen.Owner) or 1) .. "/step"
		m.LevelL.Text = nx and ("Lv " .. lv .. "  →  Lv " .. (lv + 1)) or ("Lv " .. lv .. "  (MAX)")
		local mult = (pen.Owner and Ctx.hasPass(pen.Owner, "Speed2x")) and 2 or 1
		m.StepL.Text = nx
				and ("+" .. Format(Config.TreadLevels[lv].Step * mult) .. " → +" .. Format(nx.Step * mult) .. " speed per step")
			or ("+" .. Format(Config.TreadLevels[lv].Step * mult) .. " speed per step")
		local rKey = nx and Config.TreadProductFor(lv + 1)
		local rPrice = rKey and API.robuxPrice(rKey)
		m.CashL.Text = nx and ("$" .. Format(nx.Cost)) or "MAX"
		m.GemL.Text = nx and ("R$ " .. tostring(rPrice or "?")) or "MAX"
		m.CashPrompt.Enabled = nx ~= nil
		m.GemPrompt.Enabled = nx ~= nil
		m.CashPrompt.ObjectText = nx and ("$" .. Format(nx.Cost)) or ""
		m.GemPrompt.ObjectText = nx and ("R$ " .. tostring(rPrice or "?") .. " - instant") or ""
		pen.Model:SetAttribute("TreadLevel", lv)
		-- same sign on the other side too, so it reads from both directions
		local old = m.Sign:FindFirstChild("SurfaceGuiFront")
		if old then
			old:Destroy()
		end
		local front = m.SG:Clone()
		front.Name = "SurfaceGuiFront"
		front.Face = Enum.NormalId.Front
		front.Parent = m.Sign
	end

	local MarketplaceService = game:GetService("MarketplaceService")
	local priceCache = {}
	-- the real Robux price once the product exists, otherwise the planned price from Config
	function API.robuxPrice(key)
		local id = Config.Products[key] or 0
		if id ~= 0 then
			if priceCache[id] == nil then
				local ok, info = pcall(function()
					return MarketplaceService:GetProductInfo(id, Enum.InfoType.Product)
				end)
				priceCache[id] = ok and info and info.PriceInRobux or false
			end
			if priceCache[id] then
				return priceCache[id]
			end
		end
		return Config.Prices and Config.Prices[key]
	end

	local function levelUp(plr, pen)
		local d = Data[plr]
		d.TreadLevel = level(d) + 1
		API.refresh(pen)
		Ctx.sync(plr)
		notify(
			plr,
			"👟 Treadmill LEVEL " .. d.TreadLevel .. "! Now +" .. API.perStep(plr) .. " speed per step!",
			"legendary"
		)
		Ctx.FxEvent:FireClient(plr, "Sound", "Coins")
	end

	function API.upgrade(plr, pen, withRobux)
		if pen.Owner ~= plr then
			notify(plr, "That's not your treadmill!", "warn")
			return
		end
		local d = Data[plr]
		if not d then
			return
		end
		local lv = level(d)
		local nx = Config.TreadLevels[lv + 1]
		if not nx then
			return
		end
		if withRobux then
			local id = Config.Products[Config.TreadProductFor(lv + 1)] or 0
			if id == 0 then
				notify(plr, "Robux upgrades are coming soon!", "info")
				return
			end
			MarketplaceService:PromptProductPurchase(plr, id)
			return -- the level is given when the purchase goes through (grantUpgrade)
		end
		if d.Coins < nx.Cost then
			notify(plr, "You need $" .. Format(nx.Cost) .. "!", "warn")
			return
		end
		d.Coins -= nx.Cost
		levelUp(plr, pen)
	end

	UpgradeEvent.OnServerEvent:Connect(function(plr)
		local pen = PenOf[plr]
		if pen then
			API.upgrade(plr, pen, false)
		end
	end)

	-- a bought Robux upgrade: one free level on your own treadmill
	function API.grantUpgrade(plr)
		local d = Data[plr]
		local pen = PenOf[plr]
		if not d or not pen then
			return
		end
		if not Config.TreadLevels[level(d) + 1] then
			return
		end
		levelUp(plr, pen)
	end

	-- a step: the client tells us, we check you're really on YOUR belt
	StepEvent.OnServerEvent:Connect(function(plr)
		local d = Data[plr]
		local pen = PenOf[plr]
		local m = pen and mills[pen]
		local root = plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
		if not d or not m or not root then
			return
		end
		local now = os.clock()
		if lastStep[plr] and now - lastStep[plr] < 0.26 then
			return
		end
		local rel = m.Belt.CFrame:PointToObjectSpace(root.Position)
		if math.abs(rel.X) > m.Belt.Size.X / 2 + 1 or math.abs(rel.Z) > m.Belt.Size.Z / 2 + 1 or rel.Y > 6 then
			return
		end
		lastStep[plr] = now
		local gain = API.perStep(plr)
		d.Speed = (d.Speed or 0) + gain
		steps[plr] = (steps[plr] or 0) + 1
		plr:SetAttribute("Speed", Ctx.effSpeed(plr))
		local ls = plr:FindFirstChild("leaderstats")
		local sv = ls and ls:FindFirstChild("Speed")
		if sv then
			sv.Value = math.floor(Ctx.effSpeed(plr))
		end
		if steps[plr] % 6 == 0 then
			Ctx.applyStats(plr)
		end
		StepEvent:FireClient(plr, gain)
		Ctx.questProgress(plr, "Speed", gain)
		if d.Tutorial == 5 and steps[plr] >= 10 then
			-- tutorial done: +$500 and a free Meadow egg, then the TUTORIAL COMPLETE card
			d.Tutorial = 99
			d.Coins += 500
			if Ctx.giveEgg then
				pcall(Ctx.giveEgg, plr, "Meadow")
			end
			Ctx.sync(plr)
			plr:SetAttribute("TutorialDone", os.clock())
		end
	end)

	Players.PlayerRemoving:Connect(function(plr)
		lastStep[plr], steps[plr] = nil, nil
	end)
	-- keep every sign in step with its owner (new owner, upgrades, leaving)
	task.spawn(function()
		while true do
			for pen in pairs(mills) do
				API.refresh(pen)
			end
			task.wait(2)
		end
	end)
	return API
end
