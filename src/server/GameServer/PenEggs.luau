-- =====================================================================
--  PEN EGGS  (GameServer > PenEggs)
--  Place a hotbar egg on your pen floor -> it sits in a little nest with
--  its name and a countdown -> "Ready!" -> hatch it with E (Hatch!) or
--  with "Open" in the Growing Eggs panel. Grow All places every egg.
-- =====================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local Config = require(ReplicatedStorage:WaitForChild("Config"))
local EggVisual = require(ReplicatedStorage:WaitForChild("EggVisual"))
local Assets = ReplicatedStorage:WaitForChild("V17Assets")

return function(Ctx)
	local API = {}
	local Data, notify, PenOf = Ctx.Data, Ctx.notify, Ctx.PenOf
	local PlaceFn = Ctx.remote("RemoteFunction", "PlaceEgg")
	local GrowAllFn = Ctx.remote("RemoteFunction", "GrowAll")
	local OpenFn = Ctx.remote("RemoteFunction", "OpenEgg")
	local Visuals = {} -- [plr] = {[id] = {Model, Timer, Prompt, Entry}}
	local busy = {}

	local function splitKey(key)
		local egg, size = string.match(key, "^(.-)|(%a+)$")
		return egg or key, size or "Small"
	end
	function API.maxFloor(d)
		return Config.PenFloorSlots(d and d.PenLevel or 1)
	end
	local function growTime(plr, eggKey, sizeKey)
		local t = plr:GetAttribute("Tutorial")
		local d = Data[plr]
		-- only the tutorial's FIRST egg is quick (staying "in the tutorial" mustn't make every egg 10 s)
		if type(t) == "number" and t < 99 and d and not d.TutBank then -- (TutBank = the tutorial egg already hatched)
			return Config.TutorialHatchTime
		end
		local base = Config.HatchTime[eggKey] or 20
		local size = Config.EggSizes[sizeKey] or Config.EggSizes.Small
		return math.floor(base * size.Hatch * (Ctx.hasPass(plr, "FastHatch") and 0.5 or 1) + 0.5)
	end

	API.growTime = growTime -- (Studio perk test reads it)
	local quickFor = {} -- [player] = the egg id their "Hatch Now" purchase is for
	local tapNext = {} -- [player] = when they can tap an egg again

	-- free floor spots in a pen (grid), not too close to other eggs or the gate
	local function spots(pen)
		local list = {}
		local half = pen.Size / 2 - 4
		local halfZ = (pen.Depth or pen.Size) / 2 - 4
		for x = -half, half, 6 do
			for z = -halfZ, halfZ - 6, 6 do -- keep the front row (gate side, +z... see below) clear
				table.insert(list, Vector3.new(x, 0, -z))
			end
		end
		return list
	end
	local function freeSpot(plr, pen, want)
		local d = Data[plr]
		local best, bestD = nil, math.huge
		for _, s in ipairs(spots(pen)) do
			local ok = true
			for _, e in ipairs(d.PenEggs) do
				if (Vector3.new(e.X, 0, e.Z) - s).Magnitude < 5 then
					ok = false
					break
				end
			end
			if ok then
				local dist = want and (s - want).Magnitude or (s.Magnitude + math.random())
				if dist < bestD then
					best, bestD = s, dist
				end
			end
		end
		return best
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

	local function clearVisuals(plr)
		for _, v in pairs(Visuals[plr] or {}) do
			v.Model:Destroy()
		end
		Visuals[plr] = {}
	end

	local function makeVisual(plr, pen, e)
		local m = Instance.new("Model")
		m.Name = "FloorEgg"
		m:SetAttribute("Owner", plr.UserId)
		m:SetAttribute("EggId", e.Id)
		local pos = pen.Center + Vector3.new(e.X, 0, e.Z)
		local size = Config.EggSizes[e.Size] or Config.EggSizes.Small
		local grow = e.Growth or 1
		-- grown eggs are bigger (x5000 = ~5.5x size); a Secret egg keeps its full nest size
		local base = (e.Size == "Secret" or Config.isGiantPetEgg(e.Size)) and 1 or 0.8
		-- (sizes fixed at spawn: it looks as big as the size it rolled in its nest - Config.EggSizeLook)
		local scale = base * (Config.EggsGrowInPen and math.min(grow, 5000) ^ 0.2 or Config.EggSizeLook(grow))
		-- ...and an ordinary egg is drawn EXACTLY like it was in its nest (owner: "it looks way bigger than how it was
		-- in the nest" - the pen had its own formula): its stage's base kg x its size factor
		local st = Config.StageIndex and Config.StageIndex[e.Egg]
		-- (a GIANT pet egg too: its own formula drew it ~9% smaller than in the nest and in your arms)
		if not Config.EggsGrowInPen and st and e.Size ~= "Secret" then
			local f = math.clamp(grow, 1, Config.EggKGMaxFactor)
			scale = EggVisual.KGScale(e.Egg, e.Size, Config.EggKGBase(st.Index) * f, f)
		end
		local egg = EggVisual.Build(e.Egg, e.Size, scale, e.SecretMut)
		egg:PivotTo(CFrame.new(pos + Vector3.new(0, 0.3, 0)))
		egg.Parent = m
		local _, ext = egg:GetBoundingBox()
		-- a big (night-grown) egg is drawn moved IN from the fences so it stays inside its pen: grown over the front
		-- fence it swallowed the Upgrade Pen sign and caught every click on it (owner: "it wont let me upgrade pen")
		do
			local hx = math.max(0, pen.Size / 2 - ext.X / 2 - 1)
			local hz = math.max(0, (pen.Depth or pen.Size) / 2 - ext.Z / 2 - 1)
			local x, z = math.clamp(e.X, -hx, hx), math.clamp(e.Z, -hz, hz)
			if x ~= e.X or z ~= e.Z then
				pos = pen.Center + Vector3.new(x, 0, z)
				egg:PivotTo(CFrame.new(pos + Vector3.new(0, 0.3, 0)))
			end
		end
		local anchor = Instance.new("Part")
		anchor.Name = "EggAnchor"
		local wide = math.max(3, math.min(ext.X, ext.Z) * 0.8) -- (a big egg is a big tap target)
		anchor.Size = Vector3.new(wide, ext.Y, wide)
		anchor.Transparency = 1
		-- (CanQuery on: the mouse has to "see" it for the tap-to-speed-up ClickDetector)
		anchor.Anchored, anchor.CanCollide, anchor.CanQuery, anchor.CanTouch = true, false, true, false
		anchor.CFrame = CFrame.new(pos + Vector3.new(0, ext.Y / 2, 0))
		anchor.Parent = m
		local bb = Instance.new("BillboardGui")
		bb.Size = UDim2.fromOffset(120, 60)
		bb.StudsOffsetWorldSpace = Vector3.new(0, ext.Y / 2 + 1.6, 0)
		-- (only up close: every pen's labels piled up on screen - but a GIANT egg's label sits up at its top, so it
		-- reaches further: owner "it dont show time and things for the big egg in pen")
		bb.MaxDistance = 32 + ext.Y * 1.5
		bb.LightInfluence = 0
		bb.Parent = anchor
		local eggDef = Config.Eggs[e.Egg] or EggVisual.Extra[e.Egg]
		local nameL = label(
			bb,
			(e.Size ~= "Small" and e.Size ~= e.Egg and (string.upper(size.Name or e.Size) .. " ") or "")
				.. (eggDef and eggDef.DisplayName or "Egg"),
			UDim2.new(1, 0, 0.36, 0),
			UDim2.new(),
			eggDef and eggDef.Spots:Lerp(Color3.new(1, 1, 1), 0.3) or Color3.new(1, 1, 1)
		)
		local timer = label(bb, "", UDim2.new(1, 0, 0.64, 0), UDim2.fromScale(0, 0.36), Color3.new(1, 1, 1))
		local tapHint -- ("Tap to hatch faster!": made with the other labels below)
		-- TAP YOUR EGG while it's hatching: each tap takes a couple of seconds off (up to a quarter of its time)
		local cd = Instance.new("ClickDetector")
		cd.MaxActivationDistance = 40
		cd.Parent = anchor
		cd.MouseClick:Connect(function(who)
			local now = os.time()
			if who ~= plr or not e.Ready or os.clock() < (tapNext[plr] or 0) then
				return
			end
			-- READY: one tap hatches it (owner: "tap to hatch")
			if e.Ready <= now then
				tapNext[plr] = os.clock() + 0.6
				local ok, msg = API.open(plr, e.Id)
				if not ok and msg then
					notify(plr, msg, "warn")
				end
				return
			end
			tapNext[plr] = os.clock() + 0.15
			e.Total = e.Total or growTime(plr, e.Egg, e.Size)
			local room = e.Total * Config.EggTapMax - (e.TapCut or 0)
			if room <= 0 then
				notify(plr, "That's as fast as tapping goes - it's almost ready!", "hint")
				return
			end
			local cut = math.min(Config.EggTapSeconds, room)
			e.TapCut = (e.TapCut or 0) + cut
			e.Ready = math.max(now, e.Ready - cut)
			Ctx.FxEvent:FireClient(plr, "Sound", "EggTap")
			Ctx.FxEvent:FireClient(plr, "EggTapFx", m, cut) -- (the egg wiggles + "-2s" pops out: it worked!)
			if e.Total * Config.EggTapMax - e.TapCut <= 0 then
				tapHint.Visible = false -- (taps are used up for this egg)
			end
		end)
		e.DrawnAt = e.Growth or 1
		bb.Size = UDim2.fromOffset(130, 104)
		nameL.Size, timer.Size, timer.Position =
			UDim2.new(1, 0, 0.22, 0), UDim2.new(1, 0, 0.36, 0), UDim2.fromScale(0, 0.22)
		local growL = label(
			bb,
			"📈 x" .. string.format("%.1f", e.Growth or 1) .. " KG",
			UDim2.new(1, 0, 0.22, 0),
			UDim2.fromScale(0, 0.58),
			Color3.fromRGB(190, 160, 255)
		)
		growL.Visible = Config.EggsGrowInPen == true -- (sizes are fixed at spawn: nothing to show)
		-- so kids KNOW they can tap it: shown while it's hatching and taps still help
		tapHint = label(
			bb,
			"👆 Tap to hatch faster!",
			UDim2.new(1, 0, 0.2, 0),
			UDim2.fromScale(0, 0.8),
			Color3.fromRGB(255, 220, 60)
		)
		tapHint.Name = "TapHint"
		tapHint.Visible = os.time() < (e.Ready or 0)
		local pp = Instance.new("ProximityPrompt")
		pp.Name = "HatchPrompt"
		pp.ActionText = "Hatch!"
		pp.ObjectText = eggDef and eggDef.DisplayName or "Egg"
		pp.HoldDuration = 0.3
		-- the prompts hang at CHEST height (not the egg's middle): a giant egg's middle is way up - you had to jump to
		-- reach it (owner: "large eggs u have to jump to get"); they reach out past its side too
		local promptAt = Instance.new("Attachment")
		promptAt.Name = "PromptPoint"
		promptAt.Position = Vector3.new(0, -ext.Y / 2 + math.min(2.5, ext.Y / 2), 0)
		promptAt.Parent = anchor
		local reach = 9 + math.max(0, math.max(ext.X, ext.Z) / 2 - 1.5)
		pp.MaxActivationDistance = reach
		pp.RequiresLineOfSight = false
		pp.Enabled = false
		pp.Parent = promptAt
		pp.Triggered:Connect(function(who)
			if who == plr then
				local ok, msg = API.open(plr, e.Id)
				if not ok and msg then
					notify(plr, msg, "warn") -- (e.g. "Pet storage full!")
				end
			end
		end)
		-- QUICK HATCH (Robux): while it's still hatching, "Hatch Now" instead of waiting
		local qp = Instance.new("ProximityPrompt")
		qp.Name = "QuickHatchPrompt"
		qp.ActionText = "Hatch Now (" .. Config.QuickHatchPrice .. " R$)"
		qp.ObjectText = eggDef and eggDef.DisplayName or "Egg"
		qp.HoldDuration = 0.3
		qp.MaxActivationDistance = reach
		qp.RequiresLineOfSight = false
		-- (BESIDE the egg: on it, taps hit the prompt instead of the egg; above, it hid the name + timer)
		qp.UIOffset = Vector2.new(160, 0)
		qp.Enabled = os.time() < (e.Ready or 0)
		qp.Parent = promptAt
		qp.Triggered:Connect(function(who)
			if who ~= plr or os.time() >= (e.Ready or 0) then
				return
			end
			local id = Config.Products.QuickHatch or 0
			if id == 0 then
				notify(plr, "Hatch Now is coming soon!", "info")
				return
			end
			quickFor[plr] = e.Id -- (the receipt hatches THIS egg)
			game:GetService("MarketplaceService"):PromptProductPurchase(plr, id)
		end)
		m.Parent = pen.Model
		return {
			Model = m,
			Timer = timer,
			Prompt = pp,
			Quick = qp,
			Entry = e,
			Egg = egg,
			Growth = growL,
			TapHint = tapHint,
		}
	end

	-- (re)draw every egg on a player's pen floor
	function API.refresh(plr)
		local pen = PenOf[plr]
		local d = Data[plr]
		clearVisuals(plr)
		if not pen or not d or not pen.Center then
			return
		end
		for _, e in ipairs(d.PenEggs) do
			-- keep eggs inside the pen even if it was bigger before
			local half = pen.Size / 2 - 3
			local halfZ = (pen.Depth or pen.Size) / 2 - 3
			e.X, e.Z = math.clamp(e.X, -half, half), math.clamp(e.Z, -halfZ, halfZ)
			Visuals[plr][e.Id] = makeVisual(plr, pen, e)
		end
		API.tick(plr)
	end

	-- an egg's KG multiplier keeps climbing while it waits (doubling every EggDoubleTime, faster in a
	-- live forecast of its stage). e.GrownAt = when we last added growth (works across leaving/rejoining)
	local function grow(e, now)
		-- SIZES ARE FIXED AT SPAWN (owner 2026-10-25, like Steal an Egg: "yes sizes fixed at spawn") - an egg's size
		-- rolls when it appears in its nest and it never grows in your pen. (Eggs that grew before keep their Growth.)
		if Config.EggsGrowInPen ~= true then
			e.GrownAt = now
			return false
		end
		local last = e.GrownAt or now
		e.GrownAt = now
		-- eggs only grow once they're READY: hatching time isn't growing time (a 4-hour Shadow egg used to
		-- sit through ~46 nights + 4 hours of growth before it could even hatch: x400 KG for free)
		if e.Ready and now <= e.Ready then
			return false
		end
		last = math.max(last, e.Ready or last)
		local dt = now - last
		if dt <= 0 then
			return false
		end
		local rate = (workspace:GetAttribute("Forecast") == e.Egg) and Config.EggForecastBoost or 1
		-- a gap of more than a minute = you were away (we tick every second while you're here)
		if dt > 60 then
			rate = Config.EggOfflineGrowth
		end
		local before = e.Growth or 1
		e.Growth = math.min(Config.MaxEggGrowth, before * 2 ^ (dt * rate / Config.EggDoubleTime))
		return e.Growth > before
	end
	API.grow = grow
	-- NIGHT = HATCH x30 (owner, like Steal an Egg: "30x growth speed yes stay in the server"): while it's night, the
	-- eggs of everyone IN the server count down NightGrowMult x faster (API.tick). It used to make them x30 BIGGER,
	-- which stacked into a huge cash jump.

	-- QUICK HATCH bought (GameServer receipt): the egg you picked (or the one with the longest wait left)
	-- is ready right now. No egg waiting? It's saved and your next egg hatches straight away.
	function API.quickHatch(plr)
		local d = Data[plr]
		if not d then
			return false
		end
		local now = os.time()
		local pick, best = nil, 0
		for _, e in ipairs(d.PenEggs or {}) do
			if e.Id == quickFor[plr] and (e.Ready or 0) > now then
				pick = e
				break
			end
			if (e.Ready or 0) - now > best then
				pick, best = e, e.Ready - now
			end
		end
		quickFor[plr] = nil
		if pick then
			pick.Ready = now
			pick.GrownAt = now
			API.refresh(plr)
			notify(plr, "⚡ Your egg is ready - hatch it! Thank you! 💖", "legendary")
		else
			d.QuickHatchCredit = (d.QuickHatchCredit or 0) + 1
			notify(plr, "⚡ Saved! Your next egg hatches straight away. Thank you! 💖", "legendary")
		end
		return true
	end

	local lastTick = {}
	function API.tick(plr)
		local now = os.time()
		local d = Data[plr]
		local redraw = false
		-- while you PLAY your eggs hatch OnlineHatchSpeed x faster, and the Quick Hatch Potion doubles that:
		-- each second here takes (rate) seconds off the countdown
		local dt = math.min(now - (lastTick[plr] or now), 5) -- (a long gap = you weren't here)
		lastTick[plr] = now
		local quick = d and type(d.Potions) == "table" and (d.Potions.Hatch or 0) > now
		local gs = game:GetService("ReplicatedStorage"):FindFirstChild("GameState")
		local night = gs and gs:GetAttribute("Night") == true
		local rate = (Config.OnlineHatchSpeed or 1) * (quick and 2 or 1) * (night and (Config.NightGrowMult or 1) or 1)
		if dt > 0 and rate > 1 then
			for _, e in ipairs(d.PenEggs or {}) do
				if e.Ready and e.Ready > now then
					e.Ready = math.max(now, e.Ready - dt * (rate - 1))
				end
			end
		end
		-- "your egg is ready!" once, wherever you are (so you come back and hatch it)
		for _, e in ipairs(d and d.PenEggs or {}) do
			if e.Ready and e.Ready <= now and not e.ReadyTold then
				e.ReadyTold = true
				local def = Config.Eggs[e.Egg] or EggVisual.Extra[e.Egg]
				notify(plr, "🥚 Your " .. (def and def.DisplayName or "egg") .. " is ready to hatch!", "good")
				Ctx.FxEvent:FireClient(plr, "Sound", "Reward")
			end
		end
		for _, e in ipairs(d and d.PenEggs or {}) do
			local before = e.Growth or 1
			grow(e, now)
			-- the egg model gets visibly bigger every +25%
			if (e.Growth or 1) >= (e.DrawnAt or 1) * 1.25 then
				redraw = true
			end
			local v = Visuals[plr] and Visuals[plr][e.Id]
			if v and v.Growth and (e.Growth or 1) ~= before then
				v.Growth.Text = "📈 x"
					.. (e.Growth >= 100 and string.format("%.0f", e.Growth) or string.format("%.1f", e.Growth))
					.. " KG"
			end
		end
		if redraw then
			API.refresh(plr)
			return
		end
		for _, v in pairs(Visuals[plr] or {}) do
			local left = math.ceil(v.Entry.Ready - now) -- (whole seconds: "5.5s" looked broken)
			if left <= 0 then
				if v.Quick then
					v.Quick.Enabled = false
				end
				if v.TapHint and v.TapHint.Text ~= "👆 Tap to hatch!" then
					v.TapHint.Text = "👆 Tap to hatch!" -- (a ready egg hatches with one tap)
					v.TapHint.Visible = true
				end
				if not v.Prompt.Enabled then
					v.Prompt.Enabled = true
					v.Timer.Text = "Ready!"
					v.Timer.TextColor3 = Color3.fromRGB(110, 255, 110)
				end
			else
				v.Timer.Text = (left >= 60 and string.format("%dm %02ds", left // 60, left % 60) or (left .. "s"))
					.. (rate > 1 and (" ⚡x" .. rate) or "") -- (hatching faster while you play)
			end
		end
	end

	local function place(plr, key, want)
		local d = Data[plr]
		local pen = PenOf[plr]
		if not d or not pen then
			return false
		end
		if type(key) ~= "string" or (d.EggInv[key] or 0) <= 0 then
			return false, "You don't have that egg!"
		end
		local eggKey, sizeKey = splitKey(key)
		if not (Config.Eggs[eggKey] or EggVisual.Extra[eggKey]) then
			return false
		end
		if #d.PenEggs >= API.maxFloor(d) then
			return false, "Your pen floor is full! Hatch some eggs or upgrade your pen."
		end
		local spot = freeSpot(plr, pen, want)
		if not spot then
			return false, "No room on your pen floor!"
		end
		d.EggInv[key] -= 1
		if d.EggInv[key] <= 0 then
			d.EggInv[key] = nil
		end
		d.NextEggId = (d.NextEggId or 0) + 1
		-- a Secret egg takes its mutation + stage strength along (oldest brought home first)
		local meta = eggKey == "Secret" and type(d.SecretMeta) == "table" and table.remove(d.SecretMeta, 1) or nil
		-- its weight from the nest (Config.RollEggKG): it starts growing from x that KG. (The list is trimmed to the
		-- eggs still owned, so eggs sold / used another way don't leave old weights behind.)
		local kgF = 1
		local kl = type(d.EggKG) == "table" and d.EggKG[key]
		if type(kl) == "table" then
			while #kl > (d.EggInv[key] or 0) + 1 do -- (+1: this egg was just taken off the count)
				table.remove(kl, 1)
			end
			-- (the NEWEST one: the egg you just brought home and are holding - Carry buildHeld sizes it the same)
			kgF = math.clamp(tonumber(table.remove(kl)) or 1, 1, Config.EggKGMaxFactor)
			if #kl == 0 then
				d.EggKG[key] = nil
			end
		end
		-- a bigger egg takes longer to hatch (x size ^ EggHatchPow - like Steal an Egg's giant eggs)
		local hatchFor = math.floor(growTime(plr, eggKey, sizeKey) * kgF ^ (Config.EggHatchPow or 0) + 0.5)
		local e = {
			Id = d.NextEggId,
			Egg = eggKey,
			Size = sizeKey,
			SecretMut = meta and meta.Mut or nil,
			SecretPower = meta and meta.Power or nil,
			Ready = (plr:GetAttribute("InstantEggs") or (d.QuickHatchCredit or 0) > 0) and os.time() -- (admin toggle / a saved Hatch Now)
				or (os.time() + hatchFor),
			GrownAt = os.time(),
			Growth = kgF > 1 and kgF or nil,
			Total = hatchFor, -- (taps can take up to EggTapMax of this off)
			X = spot.X,
			Z = spot.Z,
		}
		if (d.QuickHatchCredit or 0) > 0 and not plr:GetAttribute("InstantEggs") then
			d.QuickHatchCredit -= 1 -- (a "Hatch Now" bought with no egg waiting: used on this one)
		end
		table.insert(d.PenEggs, e)
		Visuals[plr] = Visuals[plr] or {}
		local v = makeVisual(plr, pen, e)
		Visuals[plr][e.Id] = v
		-- place animation (ClientFX "EggPlace"): every client flies the egg from your hands to the spot
		local root = plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
		Ctx.FxEvent:FireAllClients(
			"EggPlace",
			v.Egg,
			root and (root.CFrame * CFrame.new(0, -0.6, -1.6)).Position or nil
		)
		API.tick(plr)
		return true
	end

	PlaceFn.OnServerInvoke = function(plr, key, worldPos)
		local pen = PenOf[plr]
		if not pen then
			return false
		end
		if not Ctx.inOwnPen(plr, 6) then
			return false, "Go to your pen (the one with the 🏠) to place eggs!"
		end
		local want = nil
		if typeof(worldPos) == "Vector3" then
			local rel = worldPos - pen.Center
			want = Vector3.new(rel.X, 0, rel.Z)
		else
			local root = plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
			if root then
				local rel = (root.Position + root.CFrame.LookVector * 4) - pen.Center
				want = Vector3.new(rel.X, 0, rel.Z)
			end
		end
		local ok, msg = place(plr, key, want)
		Ctx.sync(plr)
		return ok, msg
	end

	GrowAllFn.OnServerInvoke = function(plr)
		local d = Data[plr]
		if not d or not PenOf[plr] then
			return false
		end
		local n = 0
		local keys = {}
		for k, c in pairs(d.EggInv) do
			if c > 0 then
				table.insert(keys, k)
			end
		end
		table.sort(keys)
		for _, k in ipairs(keys) do
			while (d.EggInv[k] or 0) > 0 and #d.PenEggs < API.maxFloor(d) do
				if not place(plr, k, nil) then
					break
				end
				n += 1
			end
		end
		Ctx.sync(plr)
		if n == 0 then
			return false,
				#d.PenEggs >= API.maxFloor(d) and "Your pen floor is full!"
					or "No eggs to grow - get some from the stages!"
		end
		return true, "🥚 " .. n .. " egg" .. (n == 1 and "" or "s") .. " placed in your pen!"
	end

	-- hatch: the pet goes to your inventory (and into your pen if there's room)
	function API.open(plr, id)
		local d = Data[plr]
		if not d or busy[plr] then
			return false
		end
		for i, e in ipairs(d.PenEggs) do
			if e.Id == id then
				if os.time() < e.Ready then
					return false, "Not ready yet!"
				end
				-- storage full: keep the (grown) egg on the floor instead of trading it for a small refund
				local tut = plr:GetAttribute("Tutorial")
				local tutorialEgg = type(tut) == "number" and tut < 99 and not d.TutBank
				-- (the tutorial's egg always hatches: during the tutorial the menu to sell pets is hidden)
				if not tutorialEgg and Ctx.maxPets and #d.Pets >= Ctx.maxPets(plr) then
					return false, "Pet storage full! Sell or fuse some pets first."
				end
				busy[plr] = true
				grow(e, os.time())
				table.remove(d.PenEggs, i)
				local v = Visuals[plr] and Visuals[plr][id]
				local eggCF, eggScale
				if v then
					Visuals[plr][id] = nil
					if v.Egg and v.Egg.Parent then
						eggCF, eggScale = v.Egg:GetPivot(), v.Egg:GetScale()
					end
					v.Model:Destroy()
				end
				local secretMeta = e.SecretMut and { Mut = e.SecretMut, Power = e.SecretPower } or nil
				local names, infos = Ctx.grantEggs(plr, e.Egg, 1, "pen", e.Size, e.Growth or 1, secretMeta)
				-- tutorial: the first pet "earns" the treadmill money straight away, into the cash pad,
				-- so the next step teaches collecting it
				local tut = plr:GetAttribute("Tutorial")
				if type(tut) == "number" and tut < 99 and not d.TutBank then
					d.TutBank = true
					d.PenBank = (d.PenBank or 0) + Config.TreadUnlockCost
					local pen = Ctx.PenOf and Ctx.PenOf[plr]
					if pen and Ctx.PensApi then
						Ctx.PensApi.showBank(pen)
					end
				end
				-- hatch animation (ClientFX "EggHatch"): everyone sees the egg wobble, crack and the pet pop out
				if eggCF and names and names[1] then
					Ctx.FxEvent:FireAllClients("EggHatch", {
						CF = eggCF,
						Scale = eggScale,
						Egg = e.Egg,
						Size = e.Size,
						Pet = names[1],
						Info = infos and infos[1] or {},
						Owner = plr.UserId,
					})
				end
				task.delay(0.5, function()
					busy[plr] = nil
				end)
				return true
			end
		end
		return false
	end
	OpenFn.OnServerInvoke = function(plr, id)
		if type(id) ~= "number" then
			return false
		end
		return API.open(plr, id)
	end

	-- remove one egg (stealing) and hand back its entry
	function API.takeEntry(owner, id)
		local d = Data[owner]
		if not d then
			return nil
		end
		for i, e in ipairs(d.PenEggs) do
			if e.Id == id then
				table.remove(d.PenEggs, i)
				local v = Visuals[owner] and Visuals[owner][id]
				if v then
					Visuals[owner][id] = nil
					v.Model:Destroy()
				end
				return e
			end
		end
		return nil
	end
	function API.addEntry(owner, e)
		local d = Data[owner]
		local pen = PenOf[owner]
		if not d then
			return
		end
		table.insert(d.PenEggs, e)
		if pen then
			Visuals[owner] = Visuals[owner] or {}
			Visuals[owner][e.Id] = makeVisual(owner, pen, e)
			API.tick(owner)
		end
	end
	API.Visuals = Visuals

	-- NIGHT: every egg on your pen floor gets a growth spurt automatically (the bonus fades a little
	-- every night it has grown), on top of the steady growth while it waits
	function API.nightGrowth()
		if Config.EggsGrowInPen ~= true then -- (sizes are fixed at spawn: no overnight spurt either)
			return
		end
		for _, plr in ipairs(Players:GetPlayers()) do
			local d = Data[plr]
			if d and #d.PenEggs > 0 then
				local best = 1
				for _, e in ipairs(d.PenEggs) do
					if not e.Ready or os.time() >= e.Ready then -- (still hatching: no night growth yet)
						local bonus = (Config.NightGrowth - 1) * (Config.NightGrowthFade or 1) ^ (e.Nights or 0)
						e.Growth = math.min(Config.MaxEggGrowth, (e.Growth or 1) * (1 + bonus))
						e.Nights = (e.Nights or 0) + 1
						e.Tended = nil
						best = math.max(best, e.Growth or 1)
					end
				end
				API.refresh(plr)
				if best > 1 then -- (only ready eggs grow: nothing to say if they're all still hatching)
					notify(
						plr,
						"🌙 Your eggs grew overnight! Biggest is now x" .. string.format("%.1f", best) .. " KG.",
						"legendary"
					)
				end
			end
		end
	end

	-- Studio only: ServerStorage.SH_AgeEggs:Invoke(player, seconds) = pretend that much time passed
	if game:GetService("RunService"):IsStudio() then
		local hook = Instance.new("BindableFunction")
		hook.Name = "SH_AgeEggs"
		hook.OnInvoke = function(plr, secs)
			local d = Data[plr]
			local out = {}
			for _, e in ipairs(d and d.PenEggs or {}) do
				e.GrownAt = (e.GrownAt or os.time()) - secs
				e.Ready -= secs
				table.insert(out, e)
			end
			API.tick(plr)
			local r = {}
			for _, e in ipairs(out) do
				table.insert(r, string.format("%s x%.2f", e.Egg, e.Growth or 1))
			end
			return table.concat(r, ", ")
		end
		hook.Parent = game:GetService("ServerStorage")
	end

	Players.PlayerRemoving:Connect(function(plr)
		clearVisuals(plr)
		Visuals[plr] = nil
		busy[plr] = nil
		lastTick[plr] = nil
	end)

	task.spawn(function()
		while true do
			task.wait(1)
			for plr in pairs(Visuals) do
				if plr.Parent then
					API.tick(plr)
				end
			end
		end
	end)

	return API
end
