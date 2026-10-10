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
		return 4 + math.floor((d and d.PenLevel or 1) / 2)
	end
	local function growTime(plr, eggKey, sizeKey)
		local base = Config.HatchTime[eggKey] or 20
		local size = Config.EggSizes[sizeKey] or Config.EggSizes.Small
		return math.floor(base * size.Hatch * (Ctx.hasPass(plr, "FastHatch") and 0.5 or 1) + 0.5)
	end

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
		local egg = EggVisual.Build(e.Egg, e.Size, 0.8 * grow ^ 0.3) -- grown eggs are bigger (x25 growth = ~2.6x size)
		egg:PivotTo(CFrame.new(pos + Vector3.new(0, 0.3, 0)))
		egg.Parent = m
		local _, ext = egg:GetBoundingBox()
		local anchor = Instance.new("Part")
		anchor.Name = "EggAnchor"
		anchor.Size = Vector3.new(3, ext.Y, 3)
		anchor.Transparency = 1
		anchor.Anchored, anchor.CanCollide, anchor.CanQuery, anchor.CanTouch = true, false, false, false
		anchor.CFrame = CFrame.new(pos + Vector3.new(0, ext.Y / 2, 0))
		anchor.Parent = m
		local bb = Instance.new("BillboardGui")
		bb.Size = UDim2.fromOffset(120, 60)
		bb.StudsOffsetWorldSpace = Vector3.new(0, ext.Y / 2 + 1.6, 0)
		bb.MaxDistance = 70
		bb.LightInfluence = 0
		bb.Parent = anchor
		local eggDef = Config.Eggs[e.Egg] or EggVisual.Extra[e.Egg]
		local nameL = label(
			bb,
			(e.Size ~= "Small" and (string.upper(e.Size) .. " ") or "") .. (eggDef and eggDef.DisplayName or "Egg"),
			UDim2.new(1, 0, 0.36, 0),
			UDim2.new(),
			eggDef and eggDef.Spots:Lerp(Color3.new(1, 1, 1), 0.3) or Color3.new(1, 1, 1)
		)
		local timer = label(bb, "", UDim2.new(1, 0, 0.64, 0), UDim2.fromScale(0, 0.36), Color3.new(1, 1, 1))
		if (e.Growth or 1) > 1.01 then
			bb.Size = UDim2.fromOffset(120, 84)
			nameL.Size, timer.Size, timer.Position =
				UDim2.new(1, 0, 0.27, 0), UDim2.new(1, 0, 0.45, 0), UDim2.fromScale(0, 0.27)
			label(
				bb,
				"🌙 x" .. string.format("%.1f", e.Growth) .. " KG",
				UDim2.new(1, 0, 0.28, 0),
				UDim2.fromScale(0, 0.72),
				Color3.fromRGB(190, 160, 255)
			)
		end
		local pp = Instance.new("ProximityPrompt")
		pp.Name = "HatchPrompt"
		pp.ActionText = "Hatch!"
		pp.ObjectText = eggDef and eggDef.DisplayName or "Egg"
		pp.HoldDuration = 0.3
		pp.MaxActivationDistance = 9
		pp.RequiresLineOfSight = false
		pp.Enabled = false
		pp.Parent = anchor
		pp.Triggered:Connect(function(who)
			if who == plr then
				API.open(plr, e.Id)
			end
		end)
		-- TEND: look after your egg today and it grows tonight (untended eggs don't)
		local tp = Instance.new("ProximityPrompt")
		tp.Name = "TendPrompt"
		tp.ActionText = "Tend 💧"
		tp.ObjectText = "Grows tonight"
		tp.HoldDuration = 0.5
		tp.KeyboardKeyCode = Enum.KeyCode.R
		tp.MaxActivationDistance = 9
		tp.RequiresLineOfSight = false
		tp.UIOffset = Vector2.new(0, 70)
		-- (no tending during the tutorial: it comes back once the tutorial is done)
		local function tutoring()
			local t = plr:GetAttribute("Tutorial")
			return type(t) == "number" and t < 99
		end
		tp.Enabled = not e.Tended and not tutoring()
		local tutConn = plr:GetAttributeChangedSignal("Tutorial"):Connect(function()
			tp.Enabled = not e.Tended and not tutoring()
		end)
		m.Destroying:Connect(function()
			tutConn:Disconnect()
		end)
		tp.Parent = anchor
		local tendL =
			label(bb, "💧 Tended", UDim2.new(1, 0, 0.3, 0), UDim2.fromScale(0, -0.32), Color3.fromRGB(120, 200, 255))
		tendL.Visible = e.Tended == true
		tp.Triggered:Connect(function(who)
			if who ~= plr or e.Tended then
				return
			end
			e.Tended = true
			tp.Enabled = false
			tendL.Visible = true
			Ctx.FxEvent:FireClient(plr, "Sound", "Splash")
			notify(plr, "💧 Egg tended! It will grow tonight.", "good")
		end)
		m.Parent = pen.Model
		return { Model = m, Timer = timer, Prompt = pp, Tend = tp, Entry = e, Egg = egg }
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

	function API.tick(plr)
		local now = os.time()
		for _, v in pairs(Visuals[plr] or {}) do
			local left = v.Entry.Ready - now
			if left <= 0 then
				if not v.Prompt.Enabled then
					v.Prompt.Enabled = true
					v.Timer.Text = "Ready!"
					v.Timer.TextColor3 = Color3.fromRGB(110, 255, 110)
				end
			else
				v.Timer.Text = left >= 60 and string.format("%dm %02ds", left // 60, left % 60) or (left .. "s")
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
		local e = {
			Id = d.NextEggId,
			Egg = eggKey,
			Size = sizeKey,
			Ready = os.time() + growTime(plr, eggKey, sizeKey),
			X = spot.X,
			Z = spot.Z,
		}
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
				busy[plr] = true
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
				local names, infos = Ctx.grantEggs(plr, e.Egg, 1, "pen", e.Size, e.Growth or 1)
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

	-- NIGHT: eggs you TENDED today grow (the bonus fades a little every night it has grown);
	-- then everyone's eggs need tending again
	function API.nightGrowth()
		for _, plr in ipairs(Players:GetPlayers()) do
			local d = Data[plr]
			if d and #d.PenEggs > 0 then
				local best, grew, missed = 1, 0, 0
				for _, e in ipairs(d.PenEggs) do
					if e.Tended then
						local bonus = (Config.NightGrowth - 1) * (Config.NightGrowthFade or 1) ^ (e.Nights or 0)
						e.Growth = math.min(Config.MaxEggGrowth, (e.Growth or 1) * (1 + bonus))
						e.Nights = (e.Nights or 0) + 1
						grew += 1
					else
						missed += 1
					end
					e.Tended = nil
					best = math.max(best, e.Growth or 1)
				end
				API.refresh(plr)
				if grew > 0 then
					notify(
						plr,
						"🌙 "
							.. grew
							.. " tended egg"
							.. (grew == 1 and "" or "s")
							.. " grew overnight! Biggest is now x"
							.. string.format("%.1f", best)
							.. " KG.",
						"legendary"
					)
				elseif missed > 0 and (tonumber(d.Tutorial) or 99) >= 99 then
					notify(plr, "💧 Tend your pen eggs during the day so they grow at night!", "hint")
				end
			end
		end
	end

	Players.PlayerRemoving:Connect(function(plr)
		clearVisuals(plr)
		Visuals[plr] = nil
		busy[plr] = nil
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
