-- =====================================================================
--  STEAL  (GameServer > Steal)
--  Eggs growing on a pen floor can be stolen - but ONLY while the owner
--  is in the hub and away from their pen. Never while the owner is out in
--  the stages, and pets can never be stolen.
--  The thief carries the egg to their own pen to keep it. If the owner
--  TAGS the thief first (runs into them), the egg goes back.
--  New players are protected, and every pen has a LOCK button.
-- =====================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage:WaitForChild("Config"))
local EggVisual = require(ReplicatedStorage:WaitForChild("EggVisual"))

local PROTECT_SECONDS = 20 * 60 -- new players: 20 minutes of steal protection
local LOCK_TIME, LOCK_COOLDOWN = 60, 120

return function(Ctx)
	-- STEALING_OFF: stealing is switched off for now (no Steal prompts, no lock buttons).
	-- Delete this block to turn it back on.
	if true then
		return {
			stealable = function()
				return false
			end,
			onCharacter = function() end,
			isStealing = function()
				return false
			end,
		}
	end
	local API = {}
	local Data, notify, PenOf, Pens = Ctx.Data, Ctx.notify, Ctx.PenOf, Ctx.Pens
	local PenEggs = Ctx.PenEggs
	local Stolen = {} -- [thief] = {Owner, Entry, Model}
	local prompts = {} -- [visualModel] = prompt

	local function rootOf(plr)
		return plr and plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
	end
	local function protected(owner)
		local d = Data[owner]
		return d ~= nil and (d.PlayTime or 0) < PROTECT_SECONDS
	end
	local function penLocked(owner)
		local pen = PenOf[owner]
		return pen ~= nil and (pen.Model:GetAttribute("LockedUntil") or 0) > os.time()
	end
	-- can this owner's eggs be stolen right now?
	function API.stealable(owner)
		local r = rootOf(owner)
		if not r or not Data[owner] then
			return false
		end
		if r.Position.Z < Config.SafeZoneZ then
			return false
		end -- out in the stages: never
		if Ctx.inOwnPen(owner, 10) then
			return false
		end -- guarding the pen
		if protected(owner) or penLocked(owner) then
			return false
		end
		if workspace:GetAttribute("Resetting") then
			return false
		end
		return true
	end

	-- the egg in the thief's arms
	local function attach(thief, entry)
		local root = rootOf(thief)
		if not root then
			return nil
		end
		local m, eroot = EggVisual.BuildWelded(entry.Egg, entry.Size, 0.62)
		m.Name = "StolenEgg"
		local _, ext = m:GetBoundingBox()
		local w = Instance.new("Weld")
		w.Part0, w.Part1 = root, eroot
		w.C0 = CFrame.new(0, 0.2 + ext.Y / 2 - 0.6, -1.1 - ext.Z / 2)
		w.Parent = eroot
		local bb = Instance.new("BillboardGui")
		bb.Size = UDim2.fromOffset(160, 36)
		bb.StudsOffsetWorldSpace = Vector3.new(0, ext.Y + 2, 0)
		bb.AlwaysOnTop = true
		bb.LightInfluence = 0
		bb.MaxDistance = 200
		local l = Instance.new("TextLabel")
		l.Size = UDim2.fromScale(1, 1)
		l.BackgroundTransparency = 1
		l.Font = Enum.Font.FredokaOne
		l.TextScaled = true
		l.Text = "🥷 THIEF!"
		l.TextColor3 = Color3.fromRGB(255, 80, 80)
		local st = Instance.new("UIStroke")
		st.Thickness = 3
		st.Parent = l
		l.Parent = bb
		bb.Parent = eroot
		m.Parent = thief.Character
		return m
	end

	local function endSteal(thief)
		local s = Stolen[thief]
		if not s then
			return
		end
		Stolen[thief] = nil
		if s.Model then
			s.Model:Destroy()
		end
		thief:SetAttribute("Stealing", nil)
		thief:SetAttribute("CarryCount", 0)
		Ctx.carrySlow[thief] = nil
		if thief.Parent then
			Ctx.applyStats(thief)
		end
		return s
	end

	-- the owner gets the egg back (with the time it had left)
	local function giveBack(thief, why)
		local s = endSteal(thief)
		if not s then
			return
		end
		if why ~= "ownerleft" and s.Owner.Parent and Data[s.Owner] then
			PenEggs.addEntry(s.Owner, s.Entry)
			Ctx.sync(s.Owner)
			if why == "tag" then
				notify(s.Owner, "🛡️ You tagged " .. thief.DisplayName .. " and got your egg back!", "good")
				notify(thief, "😮 " .. s.Owner.DisplayName .. " tagged you! The egg went back.", "warn")
			else
				notify(s.Owner, "🥚 Your stolen egg came back to your pen!", "good")
				notify(thief, "The egg went back to its owner.", "info")
			end
		elseif Data[thief] then
			-- the owner left the game: the thief keeps it
			local key = s.Entry.Size == "Small" and s.Entry.Egg or (s.Entry.Egg .. "|" .. s.Entry.Size)
			Data[thief].EggInv[key] = (Data[thief].EggInv[key] or 0) + 1
			Ctx.sync(thief)
		end
	end

	local function steal(thief, owner, entryId)
		if thief == owner or Stolen[thief] or (thief:GetAttribute("CarryCount") or 0) > 0 then
			return
		end
		if not PenOf[thief] then
			return
		end
		if not API.stealable(owner) then
			notify(
				thief,
				protected(owner) and "🛡️ This player is new - their eggs are protected!"
					or penLocked(owner) and "🔒 This pen is locked!"
					or "You can't steal right now - the owner is close by or out in the stages!",
				"hint"
			)
			return
		end
		local entry = PenEggs.takeEntry(owner, entryId)
		if not entry then
			return
		end
		Ctx.sync(owner)
		Stolen[thief] = { Owner = owner, Entry = entry }
		Stolen[thief].Model = attach(thief, entry)
		thief:SetAttribute("Stealing", true)
		thief:SetAttribute("CarryCount", 1)
		Ctx.carrySlow[thief] = (Config.EggSizes[entry.Size] or Config.EggSizes.Small).Carry * 0.9
		Ctx.applyStats(thief)
		notify(thief, "🥷 Got it! Run to YOUR pen before " .. owner.DisplayName .. " tags you!", "legendary")
		notify(owner, "⚠️ " .. thief.DisplayName .. " is stealing your egg! Run into them to get it back!", "warn")
		Ctx.FxEvent:FireClient(owner, "Sound", "Error")
	end

	-- give every floor egg a "Steal" prompt (the owner's own screen hides it)
	local function syncPrompts()
		for owner, list in pairs(PenEggs.Visuals) do
			local can = owner.Parent ~= nil and API.stealable(owner)
			for id, v in pairs(list) do
				local pp = prompts[v.Model]
				if not pp and v.Model.Parent then
					local anchor = v.Model:FindFirstChild("EggAnchor")
					if anchor then
						pp = Instance.new("ProximityPrompt")
						pp.Name = "StealPrompt"
						pp.ActionText = "Steal"
						pp.ObjectText = owner.DisplayName .. "'s egg"
						pp.KeyboardKeyCode = Enum.KeyCode.F
						pp.HoldDuration = 1.2
						pp.MaxActivationDistance = 8
						pp.RequiresLineOfSight = false
						pp.UIOffset = Vector2.new(0, 70)
						pp:SetAttribute("Owner", owner.UserId)
						pp.Parent = anchor
						local entryId = id
						pp.Triggered:Connect(function(thief)
							steal(thief, owner, entryId)
						end)
						prompts[v.Model] = pp
						local model = v.Model
						model.Destroying:Connect(function()
							prompts[model] = nil
						end)
					end
				end
				if pp then
					pp.Enabled = can
				end
			end
		end
	end

	-- pen lock buttons
	local lastLock = {}
	for _, pen in ipairs(Pens) do
		pen.BuildLock = function()
			local built = pen.Model:FindFirstChild("Built")
			if not built or not pen.Center or built:FindFirstChild("LockButton") then
				return
			end
			local pos = Vector3.new((pen.VBack or pen.Back).X - 9, 0, pen.Front + 4.5)
			local base = Instance.new("Part")
			base.Name = "LockButtonBase"
			base.Anchored = true
			base.Size = Vector3.new(3.4, 1.2, 3.4)
			base.CFrame = CFrame.new(pos + Vector3.new(0, 0.6, 0))
			base.Color = Color3.fromRGB(60, 60, 70)
			base.Parent = built
			local b = Instance.new("Part")
			b.Name = "LockButton"
			b.Shape = Enum.PartType.Cylinder
			b.Anchored = true
			b.Size = Vector3.new(0.6, 2.6, 2.6)
			b.CFrame = CFrame.new(pos + Vector3.new(0, 1.45, 0)) * CFrame.Angles(0, 0, math.pi / 2)
			b.Color = Color3.fromRGB(230, 50, 50)
			b.Parent = built
			if pen.Orient then
				base.CFrame = pen.Orient(base.CFrame)
				b.CFrame = pen.Orient(b.CFrame)
			end
			local bb = Instance.new("BillboardGui")
			bb.Size = UDim2.fromOffset(120, 34)
			bb.StudsOffsetWorldSpace = Vector3.new(0, 2.6, 0)
			bb.MaxDistance = 60
			bb.LightInfluence = 0
			bb.Parent = b
			local l = Instance.new("TextLabel")
			l.Name = "Text"
			l.Size = UDim2.fromScale(1, 1)
			l.BackgroundTransparency = 1
			l.Font = Enum.Font.FredokaOne
			l.TextScaled = true
			l.TextColor3 = Color3.new(1, 1, 1)
			l.Text = "🔒 LOCK"
			local st = Instance.new("UIStroke")
			st.Thickness = 3
			st.Parent = l
			l.Parent = bb
			local pp = Instance.new("ProximityPrompt")
			pp.ActionText = "Lock Pen"
			pp.ObjectText = LOCK_TIME .. " seconds"
			pp.HoldDuration = 0.3
			pp.MaxActivationDistance = 8
			pp.RequiresLineOfSight = false
			pp.Parent = b
			pp.Triggered:Connect(function(plr)
				if pen.Owner ~= plr then
					notify(plr, "That's not your pen!", "warn")
					return
				end
				local now = os.time()
				if lastLock[plr] and now - lastLock[plr] < LOCK_TIME + LOCK_COOLDOWN then
					notify(
						plr,
						"🔒 Lock is recharging: " .. (LOCK_TIME + LOCK_COOLDOWN - (now - lastLock[plr])) .. "s",
						"hint"
					)
					return
				end
				lastLock[plr] = now
				pen.Model:SetAttribute("LockedUntil", now + LOCK_TIME)
				notify(plr, "🔒 Your pen is locked for " .. LOCK_TIME .. " seconds - nobody can steal!", "good")
			end)
		end
	end

	-- the glowing dome over a locked pen + the button label
	local barriers = {}
	local function updateLocks()
		local now = os.time()
		for _, pen in ipairs(Pens) do
			pen.BuildLock()
			if not pen.Owner then
				pen.Model:SetAttribute("LockedUntil", 0)
			end
			local left = (pen.Model:GetAttribute("LockedUntil") or 0) - now
			local built = pen.Model:FindFirstChild("Built")
			local btn = built and built:FindFirstChild("LockButton")
			local l = btn and btn:FindFirstChild("Text", true)
			if l then
				l.Text = left > 0 and ("🔒 " .. left .. "s") or "🔒 LOCK"
			end
			local bar = barriers[pen]
			if left > 0 and pen.Owner then
				if not bar or not bar.Parent or bar.Size.Z ~= (pen.Depth or pen.Size) + 1 then
					if bar then
						bar:Destroy()
					end
					bar = Instance.new("Part")
					bar.Name = "LockBarrier"
					bar.Anchored, bar.CanCollide, bar.CanQuery, bar.CanTouch = true, false, false, false
					bar.Material = Enum.Material.ForceField
					bar.Color = Color3.fromRGB(110, 180, 255)
					bar.Size = Vector3.new(pen.Size + 1, 8, (pen.Depth or pen.Size) + 1)
					bar.CFrame = CFrame.new(pen.Center + Vector3.new(0, 4, 0))
					bar.Parent = pen.Model
					barriers[pen] = bar
				end
			elseif bar then
				bar:Destroy()
				barriers[pen] = nil
			end
		end
	end

	-- main loop: prompts, locks, thieves reaching home / getting tagged
	task.spawn(function()
		local tick = 0
		while true do
			task.wait(0.2)
			tick += 1
			if tick % 3 == 0 then
				local ok, err = pcall(syncPrompts)
				if not ok then
					warn("[Steal] " .. tostring(err))
				end
				ok, err = pcall(updateLocks)
				if not ok then
					warn("[Steal] " .. tostring(err))
				end
			end
			for thief, s in pairs(Stolen) do
				local tr, orr = rootOf(thief), rootOf(s.Owner)
				if not thief.Parent or not tr or not s.Owner.Parent then
					giveBack(thief, "left")
				elseif orr and (orr.Position - tr.Position).Magnitude < 6 then
					giveBack(thief, "tag")
				elseif tr.Position.Z < Config.SafeZoneZ or workspace:GetAttribute("Resetting") then
					giveBack(thief, "away")
				elseif Ctx.inOwnPen(thief, 0) then
					-- made it home: the egg is theirs (it goes to their hotbar)
					endSteal(thief)
					local d = Data[thief]
					if d then
						local key = s.Entry.Size == "Small" and s.Entry.Egg or (s.Entry.Egg .. "|" .. s.Entry.Size)
						d.EggInv[key] = (d.EggInv[key] or 0) + 1
						Ctx.sync(thief)
					end
					notify(thief, "🥷 You stole an egg! It's in your hotbar.", "legendary")
					notify(s.Owner, "😢 " .. thief.DisplayName .. " got away with your egg!", "warn")
				end
			end
		end
	end)

	-- playtime for new-player protection
	task.spawn(function()
		while true do
			task.wait(10)
			for _, plr in ipairs(Players:GetPlayers()) do
				local d = Data[plr]
				if d then
					d.PlayTime = (d.PlayTime or 0) + 10
					local left = PROTECT_SECONDS - d.PlayTime
					plr:SetAttribute("Protected", left > 0 and left or nil)
				end
			end
		end
	end)

	Players.PlayerRemoving:Connect(function(plr)
		if Stolen[plr] then
			giveBack(plr, "left")
		end
		for thief, s in pairs(Stolen) do
			if s.Owner == plr then
				giveBack(thief, "ownerleft")
			end
		end
		lastLock[plr] = nil
	end)
	function API.onCharacter(plr)
		if Stolen[plr] then
			giveBack(plr, "left")
		end
	end
	function API.isStealing(plr)
		return Stolen[plr] ~= nil
	end
	return API
end
