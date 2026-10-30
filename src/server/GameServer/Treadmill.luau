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
	local STUD = "rbxassetid://85966910078391"
	local steps = {}

	local function level(d)
		return math.clamp(d and d.TreadLevel or 1, 1, #Config.TreadLevels)
	end
	function API.perStep(plr)
		local d = Data[plr]
		return Config.TreadLevels[level(d)].Step * Ctx.speedMult(plr)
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
			bb.StudsOffsetWorldSpace = Vector3.new(0, 12, 0) -- (7.5 sat on the dash screen, over its "TREADMILL")
			bb.MaxDistance = 45 -- (the "+N/step" over each treadmill: only near it)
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
				f.Name = "BuyButton" -- pulses on the owner's screen when they can afford it (ClientUI)
				local g = Instance.new("UIGradient")
				g.Color = ColorSequence.new(Color3.new(1, 1, 1), Color3.fromRGB(200, 200, 200))
				g.Rotation = 90
				g.Parent = f
				local st = Instance.new("UIStroke")
				st.Color, st.Thickness = Color3.fromRGB(30, 27, 46), 4
				st.Parent = f
				return label(f, "", UDim2.fromScale(0.9, 0.8), UDim2.fromScale(0.05, 0.1), Color3.new(1, 1, 1))
			end
			m.CashL = pill(0.28, Color3.fromRGB(60, 200, 80), "E")
			local function prompt(text, key, offset)
				local pp = Instance.new("ProximityPrompt")
				pp.ActionText = text
				pp.KeyboardKeyCode = key
				pp.HoldDuration = 0.3
				pp.MaxActivationDistance = 12
				pp.RequiresLineOfSight = false
				pp.UIOffset = offset
				-- (kept unparented: refresh still updates it, but players CLICK the treadmill screen instead of pressing E)
				local cd = Instance.new("ClickDetector")
				cd.MaxActivationDistance = 40
				cd.Parent = sign
				cd.MouseClick:Connect(function(plr)
					API.upgrade(plr, pen)
				end)
				return pp
			end
			m.CashPrompt = prompt("Upgrade ($)", Enum.KeyCode.E, Vector2.new(0, 0))
			-- LOCKED / EMPTY: remember how every piece looks so the treadmill can vanish and come back
			m.Looks = {}
			local pieces = tm:GetDescendants()
			table.insert(pieces, sign)
			for _, d in ipairs(sign:GetDescendants()) do -- the upgrade screen (its SurfaceGui) too
				table.insert(pieces, d)
			end
			for _, d in ipairs(pieces) do
				if d:IsA("BasePart") then
					m.Looks[d] = { Kind = "Part", T = d.Transparency, C = d.CanCollide }
				elseif d:IsA("LayerCollector") then
					m.Looks[d] = { Kind = "Gui" }
				elseif d:IsA("Decal") or d:IsA("Texture") then
					m.Looks[d] = { Kind = "Decal", T = d.Transparency }
				end
			end
			m.BeltVel = belt.AssemblyLinearVelocity
			-- the "UNLOCK TREADMILL" sign stands where the treadmill will be (studded, like the pen board)
			local base = tm:GetPivot()
			local us = Instance.new("Part")
			us.Name = "UnlockSign"
			us.Size = Vector3.new(8, 4.6, 0.8)
			us.CFrame = base * CFrame.new(0, 3.0, -2)
			us.Color = Color3.fromRGB(196, 100, 74)
			us.Material = Enum.Material.SmoothPlastic
			us.TopSurface, us.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
			us.Anchored, us.CanCollide = true, false -- walk-through (its buy button still works)
			for _, f in ipairs({ Enum.NormalId.Front, Enum.NormalId.Back, Enum.NormalId.Top }) do
				local t = Instance.new("Texture")
				t.Texture = STUD
				t.Face = f
				t.StudsPerTileU, t.StudsPerTileV = 1, 1
				t.Parent = us
			end
			local legs = {}
			for _, dx in ipairs({ -3.4, 3.4 }) do
				local leg = Instance.new("Part")
				leg.Name = "UnlockLeg"
				leg.Size = Vector3.new(0.9, 1.4, 0.9)
				leg.CFrame = base * CFrame.new(dx, 0.3, -2)
				leg.Color = Color3.fromRGB(122, 56, 40)
				leg.Material = Enum.Material.SmoothPlastic
				leg.Anchored, leg.CanCollide = true, false
				leg.Parent = pen.Model
				table.insert(legs, leg)
			end
			local usg = Instance.new("SurfaceGui")
			usg.Face = Enum.NormalId.Front -- faces the way the treadmill's console faces (toward the hub)
			usg.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud
			usg.PixelsPerStud = 40
			usg.LightInfluence = 0
			usg.Parent = us
			label(usg, "UNLOCK TREADMILL", UDim2.fromScale(0.92, 0.3), UDim2.fromScale(0.04, 0.08), Color3.new(1, 1, 1))
			local ub = Instance.new("Frame")
			ub.Name = "BuyButton" -- pulses on the owner's screen when they can afford it (ClientUI)
			ub.Size = UDim2.fromScale(0.72, 0.36)
			ub.Position = UDim2.fromScale(0.14, 0.52)
			ub.BackgroundColor3 = Color3.new(1, 1, 1)
			local ug = Instance.new("UIGradient")
			ug.Color = ColorSequence.new(Color3.fromRGB(60, 210, 60), Color3.fromRGB(240, 230, 40))
			ug.Parent = ub
			local ust = Instance.new("UIStroke")
			ust.Thickness = 3
			ust.ApplyStrokeMode = Enum.ApplyStrokeMode.Border
			ust.Parent = ub
			local uc = Instance.new("UICorner")
			uc.CornerRadius = UDim.new(0.3, 0)
			uc.Parent = ub
			ub.Parent = usg
			label(
				ub,
				"$" .. Format(Config.TreadUnlockCost),
				UDim2.fromScale(0.9, 0.8),
				UDim2.fromScale(0.05, 0.1),
				Color3.new(1, 1, 1)
			)
			local back = usg:Clone() -- readable from both sides
			back.Face = Enum.NormalId.Back
			back.Parent = us
			local ucd = Instance.new("ClickDetector")

			ucd.MaxActivationDistance = 40
			ucd.Parent = us
			ucd.MouseClick:Connect(function(plr)
				API.unlock(plr, pen)
			end)
			us.Parent = pen.Model
			m.Unlock, m.UnlockLegs = us, legs
			mills[pen] = m
		end
	end

	-- the treadmill only shows on a TAKEN pen whose owner has unlocked it; until then a new player sees
	-- the UNLOCK sign in its place (an empty pen shows neither)
	-- =================================================================
	-- LEVEL LOOKS: every treadmill level is its own machine (TreadmillLooks: the baked mesh + live Neon
	-- glow + effects). A level-up swaps the old look for the new one, with a burst of sparkles.
	-- =================================================================
	local AssetService = game:GetService("AssetService")
	local Looks = require(ReplicatedStorage:WaitForChild("TreadmillLooks"))
	local meshes = {} -- level -> MeshPart template (false = failed)
	local loading = {}
	local function meshFor(lv)
		while loading[lv] do
			task.wait(0.1)
		end
		if meshes[lv] ~= nil then
			return meshes[lv] or nil
		end
		loading[lv] = true
		local id = Looks[lv].MeshId
		local ok, mp = pcall(function()
			return AssetService:CreateMeshPartAsync(Content.fromUri(id))
		end)
		if not ok then
			ok, mp = pcall(function()
				return (AssetService :: any):CreateMeshPartAsync(id)
			end)
		end
		meshes[lv] = ok and mp or false
		loading[lv] = nil
		if not ok then
			warn("[Treadmill] couldn't load the level " .. lv .. " look:", mp)
		end
		return ok and mp or nil
	end
	-- load every level's mesh once at startup, in the background: a level-up then swaps instantly (owner: "it
	-- should instantly switch and be there")
	task.spawn(function()
		for lv = 1, #Looks do
			meshFor(lv)
		end
	end)
	local FX_TEX = {
		Fire = "rbxasset://textures/particles/fire_main.dds",
		Smoke = "rbxasset://textures/particles/smoke_main.dds",
		Sparkle = "rbxasset://textures/particles/sparkles_main.dds",
		Stars = "rbxasset://textures/particles/sparkles_main.dds",
		Snow = "rbxasset://textures/particles/sparkles_main.dds",
	}
	local function effect(kind, color, at)
		local e = Instance.new("ParticleEmitter")
		e.Texture = FX_TEX[kind] or FX_TEX.Sparkle
		e.LightEmission = (kind == "Smoke") and 0 or 1
		e.Color = ColorSequence.new(color, kind == "Fire" and Color3.fromRGB(255, 220, 80) or color)
		if kind == "Fire" then -- (the attachment's +Y points out the back: a jet of flame)
			e.Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 1.1), NumberSequenceKeypoint.new(1, 0) })
			e.Speed, e.Lifetime, e.Rate = NumberRange.new(7, 10), NumberRange.new(0.25, 0.4), 40
			e.SpreadAngle = Vector2.new(8, 8)
		elseif kind == "Smoke" then
			e.Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.6), NumberSequenceKeypoint.new(1, 2.2) })
			e.Transparency =
				NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.6), NumberSequenceKeypoint.new(1, 1) })
			e.Speed, e.Lifetime, e.Rate = NumberRange.new(2, 4), NumberRange.new(1, 1.6), 6
			e.Acceleration = Vector3.new(0, 3, 0)
		elseif kind == "Snow" then
			e.Size = NumberSequence.new(0.35)
			e.Speed, e.Lifetime, e.Rate = NumberRange.new(1, 3), NumberRange.new(2.5, 3.5), 14
			e.SpreadAngle = Vector2.new(180, 180)
			e.Acceleration = Vector3.new(0, -2.5, 0)
		else -- Sparkle / Stars: twinkles around the top
			e.Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.6), NumberSequenceKeypoint.new(1, 0) })
			e.Speed, e.Lifetime, e.Rate =
				NumberRange.new(1.5, 4), NumberRange.new(0.8, 1.4), kind == "Stars" and 12 or 9
			e.SpreadAngle = Vector2.new(180, 180)
			e.RotSpeed = NumberRange.new(-90, 90)
		end
		e.Parent = at
		return e
	end
	local function lookParts(look)
		local list = { look }
		for _, d in ipairs(look:GetDescendants()) do
			table.insert(list, d)
		end
		return list
	end
	-- CLAUDE DESIGN TREADMILLS (owner: "redo the treadmills in Claude Design, all 26"): V17Assets.TreadKits.Lv<level>
	-- = the whole machine as one Model (pivot = the ground under the treadmill pivot). Cloned in at once (no
	-- download wait); a level without a kit falls back to the old baked look below.
	local FX_KIND = { flame = "Fire", embers = "Fire", smoke = "Smoke", stars = "Stars", souls = "Smoke" }
	-- (BLOCK-BUILT since 2026-10-25, tools/claude_design/treads_v2: same 26 machines. The endgame levels past the
	-- last kit keep the top machine, Lv26 Divine)
	local function kitFor(level)
		local a = ReplicatedStorage:FindFirstChild("V17Assets")
		local k = a and a:FindFirstChild("TreadKits")
		if not k then
			return nil
		end
		local kit = k:FindFirstChild("Lv" .. level)
		if not kit and level > 26 then
			kit = k:FindFirstChild("Lv26")
		end
		return kit
	end
	local function finishLook(m, look, key, anchorPart, piv)
		-- out with the old (the place's original "Baked" mesh, or the last level's look)
		for _, name in ipairs({ "Baked", "LevelLook" }) do
			local old = m.Model:FindFirstChild(name)
			if old then
				for _, d in ipairs(lookParts(old)) do
					m.Looks[d] = nil
				end
				old:Destroy()
			end
		end
		look.Parent = m.Model
		m.LookLv = key
		for _, d in ipairs(lookParts(look)) do
			if d:IsA("BasePart") then
				m.Looks[d] = { Kind = "Part", T = d.Transparency, C = false }
				if m.Shown == false then
					d.Transparency = 1
				end
			elseif d:IsA("ParticleEmitter") or d:IsA("Light") then
				m.Looks[d] = { Kind = "Gui" }
				d.Enabled = m.Shown ~= false
			end
		end
		if m.LevelUpFx and m.Shown ~= false and anchorPart then -- the level-up moment: a big burst
			m.LevelUpFx = nil
			local at = Instance.new("Attachment")
			at.Parent = anchorPart
			at.WorldPosition = piv.Position + Vector3.new(0, 3, 0)
			local e = effect("Sparkle", Color3.fromRGB(255, 230, 120), at)
			e.Speed = NumberRange.new(10, 18)
			e:Emit(60)
			e.Enabled = false
			task.delay(2, function()
				at:Destroy()
			end)
		end
	end
	local function applyLook(m, lv)
		local kit = kitFor(lv)
		if kit then
			local key = "kit" .. lv
			if m.LookLv == key then
				return
			end
			m.LookWant = key
			local piv = m.Model:GetPivot()
			local look = kit:Clone()
			look.Name = "LevelLook"
			look:PivotTo(piv * CFrame.new(0, -0.4, 0))
			local first = look:FindFirstChildWhichIsA("BasePart")
			local ok, list = pcall(function()
				return game:GetService("HttpService"):JSONDecode(kit:GetAttribute("FX") or "[]")
			end)
			if ok and first then
				for i, f in ipairs(list) do
					if i > 4 then
						break
					end
					local at = Instance.new("Attachment")
					at.Parent = first
					at.WorldCFrame = piv
						* CFrame.new(0, -0.4, 0)
						* CFrame.new(f.pos[1], f.pos[2], f.pos[3])
						* CFrame.Angles(math.rad(90), 0, 0)
					local function c3(h)
						return Color3.fromRGB(math.floor(h / 65536) % 256, math.floor(h / 256) % 256, h % 256)
					end
					effect(
						FX_KIND[f.preset] or (f.preset == "snow" and "Snow") or "Sparkle",
						c3(f.color or 0xffffff),
						at
					)
				end
			end
			finishLook(m, look, key, first, piv)
			return
		end
		local def = Config.TreadLevels[lv]
		lv = math.clamp(def and def.Look or lv, 1, #Looks) -- (several cheap early levels share a look)
		if m.LookLv == lv or m.LookWant == lv then
			return
		end
		m.LookWant = lv
		task.spawn(function()
			local tpl = meshFor(lv)
			if not tpl or m.LookWant ~= lv then
				return
			end
			local L = Looks[lv]
			local piv = m.Model:GetPivot()
			local look = Instance.new("Model")
			look.Name = "LevelLook"
			local mp = tpl:Clone()
			mp.Name = "Body"
			mp.Size = L.Size
			mp.TextureID = L.TextureID
			mp.CFrame = piv * CFrame.new(L.Center) * CFrame.Angles(0, math.pi, 0) -- (the FBX arrives turned 180)
			mp.Anchored, mp.CanCollide, mp.CanQuery, mp.CanTouch = true, false, false, false
			mp.Parent = look
			for _, g in ipairs(L.Neon) do
				local p = Instance.new("Part")
				p.Name = "Glow"
				p.Shape = Enum.PartType[g.Shape]
				p.Size, p.Color, p.Material = g.Size, g.Color, Enum.Material.Neon
				p.CFrame = piv * g.CF
				p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.CastShadow = true, false, false, false, false
				p.Parent = look
			end
			if #L.Neon > 0 then
				local light = Instance.new("PointLight")
				light.Color, light.Range, light.Brightness, light.Shadows = L.Neon[1].Color, 12, 1.2, false
				light.Parent = mp
			end
			for _, f in ipairs(L.FX) do
				local at = Instance.new("Attachment")
				at.Parent = mp
				at.WorldCFrame = piv * CFrame.new(f.Pos) * CFrame.Angles(math.rad(90), 0, 0) -- +Y = out the back
				effect(f.Kind, f.Color, at)
			end
			-- out with the old (the place's original "Baked" mesh, or the last level's look)
			for _, name in ipairs({ "Baked", "LevelLook" }) do
				local old = m.Model:FindFirstChild(name)
				if old then
					for _, d in ipairs(lookParts(old)) do
						m.Looks[d] = nil
					end
					old:Destroy()
				end
			end
			look.Parent = m.Model
			m.LookLv = lv
			-- it vanishes with the rest of the treadmill when the pen is empty / locked
			for _, d in ipairs(lookParts(look)) do
				if d:IsA("BasePart") then
					m.Looks[d] = { Kind = "Part", T = 0, C = false }
					if m.Shown == false then
						d.Transparency = 1
					end
				elseif d:IsA("ParticleEmitter") or d:IsA("Light") then
					m.Looks[d] = { Kind = "Gui" }
					d.Enabled = m.Shown ~= false
				end
			end
			if m.LevelUpFx and m.Shown ~= false then -- the level-up moment: a big burst
				m.LevelUpFx = nil
				local at = Instance.new("Attachment")
				at.Parent = mp
				at.WorldPosition = piv.Position + Vector3.new(0, 3, 0)
				local e = effect("Sparkle", Color3.fromRGB(255, 230, 120), at)
				e.Speed = NumberRange.new(10, 18)
				e:Emit(60)
				e.Enabled = false
				task.delay(2, function()
					at:Destroy()
				end)
			end
		end)
	end

	local function stateOf(pen)
		local d = pen.Owner and Data[pen.Owner]
		if not d then
			return "Empty"
		end
		return d.TreadUnlocked == false and "Locked" or "Open"
	end
	local function show(m, on)
		if m.Shown == on then
			return
		end
		m.Shown = on
		for inst, look in pairs(m.Looks) do
			if inst.Parent then
				if look.Kind == "Part" then
					inst.Transparency = on and look.T or 1
					inst.CanCollide = on and look.C or false
				elseif look.Kind == "Gui" then
					inst.Enabled = on
				else
					inst.Transparency = on and look.T or 1
				end
			end
		end
		m.Belt.AssemblyLinearVelocity = on and m.BeltVel or Vector3.zero
		for _, cd in ipairs(m.Sign:GetChildren()) do
			if cd:IsA("ClickDetector") then
				cd.MaxActivationDistance = on and 40 or 0
			end
		end
	end
	local function showUnlock(m, on)
		m.Unlock.Parent = on and m.Pen.Model or nil
		for _, leg in ipairs(m.UnlockLegs) do
			leg.Parent = on and m.Pen.Model or nil
		end
	end
	function API.applyState(pen)
		local m = mills[pen]
		if not m then
			return
		end
		local st = stateOf(pen)
		show(m, st == "Open")
		showUnlock(m, st == "Locked")
		pen.Model:SetAttribute("TreadState", st)
	end
	function API.isOpen(pen)
		return stateOf(pen) == "Open"
	end
	function API.unlock(plr, pen)
		local d = Data[plr]
		if pen.Owner ~= plr or not d or d.TreadUnlocked ~= false then
			return
		end
		if d.Coins < Config.TreadUnlockCost then
			notify(plr, "You need $" .. Format(Config.TreadUnlockCost) .. "!", "warn")
			return
		end
		d.Coins -= Config.TreadUnlockCost
		d.TreadUnlocked = true
		API.applyState(pen)
		API.refresh(pen)
		Ctx.sync(plr)
		notify(plr, "👟 Treadmill unlocked! Run on it to get faster!", "legendary")
		Ctx.FxEvent:FireClient(plr, "Sound", "Unlock")
	end

	function API.refresh(pen)
		local m = mills[pen]
		if not m then
			return
		end
		local d = pen.Owner and Data[pen.Owner]
		local lv = level(d)
		local nx = Config.TreadLevels[lv + 1]
		local show = pen.Owner and Config.SpeedShowMult(pen.Owner:GetAttribute("Rebirths")) or 1
		m.StepLabel.Text = "👟 +" .. Format((pen.Owner and API.perStep(pen.Owner) or 1) * show) .. "/step"
		m.LevelL.Text = nx and ("Lv " .. lv .. "  →  Lv " .. (lv + 1)) or ("Lv " .. lv .. "  (MAX)")
		local mult = (pen.Owner and Ctx.speedMult(pen.Owner) or 1) * show
		m.StepL.Text = nx
				and ("+" .. Format(Config.TreadLevels[lv].Step * mult) .. " → +" .. Format(nx.Step * mult) .. " speed per step")
			or ("+" .. Format(Config.TreadLevels[lv].Step * mult) .. " speed per step")
		local cost = nx and Config.TreadCost(nx, pen.Owner and pen.Owner:GetAttribute("Rebirths"))
		m.CashL.Text = nx and ("$" .. Format(cost)) or "MAX"
		m.CashPrompt.Enabled = nx ~= nil
		m.CashPrompt.ObjectText = nx and ("$" .. Format(cost)) or ""
		pen.Model:SetAttribute("TreadLevel", lv)
		applyLook(m, lv) -- (each level is its own machine)
		-- same sign on the other side too, so it reads from both directions
		local old = m.Sign:FindFirstChild("SurfaceGuiFront")
		if old then
			old:Destroy()
		end
		local front = m.SG:Clone()
		front.Enabled = m.Shown ~= false
		front.Name = "SurfaceGuiFront"
		front.Face = Enum.NormalId.Front
		front.Parent = m.Sign
	end

	local function levelUp(plr, pen)
		local d = Data[plr]
		d.TreadLevel = level(d) + 1
		local m = mills[pen]
		if m then
			m.LevelUpFx = true -- (the new look arrives with a burst of sparkles)
		end
		API.refresh(pen)
		Ctx.sync(plr)
		notify(
			plr,
			"👟 Treadmill LEVEL "
				.. d.TreadLevel
				.. "! Now +"
				.. Format(API.perStep(plr) * Config.SpeedShowMult(d.Rebirths))
				.. " speed per step!",
			"legendary"
		)
		Ctx.FxEvent:FireClient(plr, "Sound", "Upgrade")
	end

	function API.upgrade(plr, pen)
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
		local cost = Config.TreadCost(nx, d.Rebirths)
		if d.Coins < cost then
			notify(plr, "You need $" .. Format(cost) .. "!", "warn")
			return
		end
		d.Coins -= cost
		levelUp(plr, pen)
	end

	-- Studio only: ServerStorage.SH_SetTread:Invoke(player, level) = jump your treadmill to that level (look test)
	if game:GetService("RunService"):IsStudio() then
		local hook = Instance.new("BindableFunction")
		hook.Name = "SH_SetTread"
		hook.OnInvoke = function(plr, lv)
			local d, pen = Data[plr], PenOf[plr]
			if not d or not pen then
				return false
			end
			d.TreadLevel = math.clamp(lv, 1, #Config.TreadLevels)
			local m = mills[pen]
			if m then
				m.LevelUpFx = true
			end
			API.refresh(pen)
			return true
		end
		hook.Parent = game:GetService("ServerStorage")
	end

	UpgradeEvent.OnServerEvent:Connect(function(plr)
		local pen = PenOf[plr]
		if pen and API.isOpen(pen) then -- (same rule as the sign: unlock the treadmill first)
			API.upgrade(plr, pen)
		end
	end)

	-- after a speed boost: redraw your treadmill's "+N/step" sign
	function API.refreshFor(plr)
		local pen = PenOf[plr]
		if pen then
			API.refresh(pen)
		end
	end

	-- a step: the client tells us, we check you're really on YOUR belt
	StepEvent.OnServerEvent:Connect(function(plr)
		local d = Data[plr]
		local pen = PenOf[plr]
		local m = pen and mills[pen]
		local root = plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
		if not d or not m or not root or not API.isOpen(pen) then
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
			sv.Value = Config.Format(Config.ShowSpeed(Ctx.effSpeed(plr), plr:GetAttribute("Rebirths")))
		end
		if steps[plr] % 6 == 0 then
			Ctx.applyStats(plr)
		end
		StepEvent:FireClient(plr, gain)
		Ctx.questProgress(plr, "Speed", gain)
	end)

	Players.PlayerRemoving:Connect(function(plr)
		lastStep[plr], steps[plr] = nil, nil
	end)
	-- keep every sign in step with its owner (new owner, upgrades, leaving)
	task.spawn(function()
		while true do
			for pen in pairs(mills) do
				API.applyState(pen)
				API.refresh(pen)
			end
			task.wait(2)
		end
	end)
	return API
end
