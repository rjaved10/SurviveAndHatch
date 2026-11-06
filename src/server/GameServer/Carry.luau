-- =====================================================================
--  CARRY  (GameServer > Carry)
--  Take an egg from a nest -> carry it in front of you (bigger = slower).
--  The stage's disaster chases you until you cross the SAFE ZONE line.
--  Caught: "CAUGHT!", you ragdoll / get thrown back and the egg flies back to its nest.
--  (A Bat hit DROPS the egg right there: anyone can grab it; untouched for DROP_TIME it
--  flies back.) Made it: the egg goes to your hotbar. Nothing else is ever lost.
-- =====================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage:WaitForChild("Config"))
local EggVisual = require(ReplicatedStorage:WaitForChild("EggVisual"))

return function(Ctx)
	local API = {}
	local Data, notify = Ctx.Data, Ctx.notify
	local Nests, Hazards = Ctx.Nests, Ctx.Hazards
	local FxEvent = Ctx.FxEvent
	local Carrying = {} -- [plr] = {Eggs = {{EggKey, SizeKey, Nest, Stage, Model}}, Chase = {...}}
	API.Carrying = Carrying
	local DropEvent = Ctx.remote("RemoteEvent", "DropEgg")
	local CarryEvent = Ctx.remote("RemoteEvent", "CarryEvent") -- client UI: ("Start"|"Secured"|"Caught"|"Dropped", ...)

	local function rootOf(plr)
		return plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
	end
	local function capacity(plr)
		-- the sack: Config.SackSize (2) + the Gear Shop's sack upgrades (GameServer sets the SackSize attribute for the HUD)
		local d = Data[plr]
		return (Config.SackSize or 2) + (d and tonumber(d.SackExtra) or 0)
	end

	API.capacity = capacity -- (Studio perk test reads it)

	-- the "!" over a nest while its egg is being carried
	local function setAlert(nest, on)
		on = false -- (no "!" over nests any more: the only "!" is on the guardian's head)
		local pt = nest.Model:FindFirstChild("PromptPoint")
		if not pt then
			return
		end
		local bb = pt:FindFirstChild("Alert")
		if on and not bb then
			bb = Instance.new("BillboardGui")
			bb.Name = "Alert"
			bb.Size = UDim2.fromOffset(60, 70)
			bb.StudsOffsetWorldSpace = Vector3.new(0, 6, 0)
			bb.MaxDistance = 250
			bb.LightInfluence = 0
			bb.AlwaysOnTop = true
			local l = Instance.new("TextLabel")
			l.Size = UDim2.fromScale(1, 1)
			l.BackgroundTransparency = 1
			l.Text = "!"
			l.TextScaled = true
			l.Font = Enum.Font.FredokaOne
			l.TextColor3 = Color3.fromRGB(255, 50, 50)
			local st = Instance.new("UIStroke")
			st.Thickness = 4
			st.Color = Color3.new(1, 1, 1)
			st.Parent = l
			l.Parent = bb
			bb.Parent = pt
		elseif not on and bb then
			bb:Destroy()
		end
	end

	-- egg models held in front of the chest (stacked when carrying 2)
	local function attachEggs(plr)
		local c = Carrying[plr]
		local root = rootOf(plr)
		if not c or not root then
			return
		end
		for i, e in ipairs(c.Eggs) do
			if not e.Model or not e.Model.Parent then
				-- (eggs 2+ ride in a pack on your BACK, a bit smaller - a tower of 3 in front hid you)
				local onBack = i > 1
				-- (owner 2026-10-28: "i was holding a crazy big egg while running and it was small" + "only big eggs
				-- ontop of head": a GIANT PET egg in your arms is its full nest size now, lifted OVER YOUR HEAD like a
				-- trophy - in front it hid you, which is why it used to be shrunk to CarryShrink). Other eggs: as before
				local overhead = not onBack and (Config.EggSizes[e.SizeKey or ""] or {}).Giant == true
				local m, eroot = EggVisual.BuildWelded(
					e.EggKey,
					e.SizeKey,
					-- (the egg in your arms = its full nest size - owner: "keep it 100"; the backpack ones stay small)
					(onBack and 0.62 * 0.7 or 1)
						* EggVisual.KGScale(e.EggKey, e.SizeKey, e.EggKG, e.EggF)
						* (overhead and 1 or (Config.EggSizes[e.SizeKey or ""] or {}).CarryShrink or 1),
					e.SecretMut
				)
				m.Name = "CarriedEgg"
				m:SetAttribute("Overhead", overhead or nil) -- (ClientFX fades it on its carrier's own screen)
				local _, ext = m:GetBoundingBox()
				-- held against the chest: welded to the torso so it bobs and leans with the run
				local chest = plr.Character:FindFirstChild("UpperTorso")
					or plr.Character:FindFirstChild("Torso")
					or root
				local w = Instance.new("Weld")
				w.Part0 = chest
				w.Part1 = eroot
				if onBack then
					-- in the backpack, peeking out of its top: egg 2 left, 3 right, 4 middle, 5+ outer
					local SPOTS = { -0.45, 0.45, 0, -0.9, 0.9 }
					local bx = SPOTS[i - 1] or 0
					local back = (chest.Size.Z or 1) / 2
					w.C0 = CFrame.new(bx, 0.75 + ext.Y * 0.25, back + 0.6)
				elseif overhead then
					w.C0 = CFrame.new(0, chest.Size.Y / 2 + 1.8 + ext.Y / 2, 0)
				elseif chest == root then
					w.C0 = CFrame.new(0, 0.2 + ext.Y / 2 - 0.6, -1.1 - ext.Z / 2)
				else
					w.C0 = CFrame.new(0, -0.55 + ext.Y / 2 - 0.5, -0.55 - ext.Z * 0.45)
				end
				w.Parent = eroot
				m.Parent = plr.Character
				e.Model = m
				e.Height = ext.Y
			end
		end
	end

	local function updateSlow(plr)
		local c = Carrying[plr]
		if not c or #c.Eggs == 0 then
			Ctx.carrySlow[plr] = nil
			plr:SetAttribute("CarryCount", 0)
			plr:SetAttribute("CarryEggF", nil)
		else
			local m, heavy = 1, 1
			for _, e in ipairs(c.Eggs) do
				heavy = math.max(heavy, e.EggF or 1)
				m = math.min(m, Config.EggSizes[e.SizeKey].Carry * Config.EggCarrySlow(e.EggF))
			end
			-- (only the heaviest egg slows you: three heavy eggs used to stack into a crawl)
			Ctx.carrySlow[plr] = m
			plr:SetAttribute("CarryCount", #c.Eggs)
			plr:SetAttribute("CarryEggF", heavy > 1 and heavy or nil) -- (the wave: heavy eggs need more Speed)
		end
		Ctx.applyStats(plr)
	end

	local function clear(plr)
		local c = Carrying[plr]
		if c then
			for _, e in ipairs(c.Eggs) do
				if e.Model then
					e.Model:Destroy()
				end
				setAlert(e.Nest, false)
			end
		end
		if c and c.Chaser then
			c.Chaser.Stop()
		end
		Carrying[plr] = nil
		plr:SetAttribute("WakeAt", nil)
		plr:SetAttribute("Chased", nil)
		plr:SetAttribute("ChaseKind", nil)
		updateSlow(plr)
	end

	-- eggs go back to their nests (flying from where you are)
	local function returnEggs(plr)
		local c = Carrying[plr]
		if not c then
			return
		end
		for _, e in ipairs(c.Eggs) do
			local from = (e.Model and e.Model.PrimaryPart and e.Model.PrimaryPart.Position)
				or (rootOf(plr) and rootOf(plr).Position)
			if e.Nest.TakenBy == plr then
				Nests.giveBack(e.Nest, from, e.NestSeq)
			end
		end
		clear(plr)
	end
	API.returnEggs = returnEggs

	function API.isCarrying(plr, nest)
		local c = Carrying[plr]
		if not c then
			return false
		end
		if not nest then
			return #c.Eggs > 0
		end
		for _, e in ipairs(c.Eggs) do
			if e.Nest == nest then
				return true
			end
		end
		return false
	end
	function API.isChased(plr)
		return Carrying[plr] ~= nil and plr:GetAttribute("Chased") == true
	end

	-- the egg is safe: it goes to your hotbar
	local function secure(plr, quiet, checkpoint)
		local c = Carrying[plr]
		local d = Data[plr]
		if not c or not d then
			return
		end
		local got = {}
		local gems = 0
		local boxes = {} -- (gear boxes: they open once banked - Gear.openBox - instead of going to the hotbar)
		for _, e in ipairs(c.Eggs) do
			-- 💎 for bringing an egg home: the stage number (x2 for a giant egg)
			gems += (e.Stage and e.Stage.Index or 1) * (e.SizeKey == "Giant" and 2 or 1)
			if Config.isGearBox(e.EggKey) then
				table.insert(boxes, e.EggKey)
				if e.Nest.Seq == e.NestSeq then
					e.Nest.TakenBy = nil
				end
				setAlert(e.Nest, false)
				d.BestStage = math.max(d.BestStage or 0, e.Stage and e.Stage.Index or 0)
				continue
			end
			local key = e.SizeKey == "Small" and e.EggKey or (e.EggKey .. "|" .. e.SizeKey)
			d.EggInv[key] = (d.EggInv[key] or 0) + 1
			d.EggsHome = (d.EggsHome or 0) + 1 -- (the 🥚 MOST EGGS STOLEN board)
			d.BestStage = math.max(d.BestStage or 0, e.Stage and e.Stage.Index or 0) -- (⬇️ DEEPEST STAGE)
			-- its weight goes along: placed on the pen floor it starts at x EggF KG (newest brought home first: the one in your hands)
			d.EggKG = type(d.EggKG) == "table" and d.EggKG or {}
			d.EggKG[key] = d.EggKG[key] or {}
			table.insert(d.EggKG[key], e.EggF or 1)
			if e.EggKey == "Secret" then -- (its mutation + stage strength wait for the hatch, oldest first)
				d.SecretMeta = d.SecretMeta or {}
				table.insert(d.SecretMeta, { Mut = e.SecretMut, Power = e.SecretPower })
			end
			-- the nest stays empty until the night reset (it doesn't get this egg back)
			if e.Nest.Seq == e.NestSeq then -- (the nest refilled meanwhile: that's someone else's egg now)
				e.Nest.TakenBy = nil
			end
			setAlert(e.Nest, false)
			table.insert(got, { EggKey = e.EggKey, SizeKey = e.SizeKey })
		end
		clear(plr)
		if not quiet then
			d.Diamonds = (d.Diamonds or 0) + gems
		end
		if Ctx.Gear then
			for i, boxKey in ipairs(boxes) do
				task.delay(0.4 + (i - 1) * 2.2, function() -- (one opening at a time)
					if plr.Parent then
						Ctx.Gear.openBox(plr, boxKey)
					end
				end)
			end
		end
		-- the egg you brought home stays in your hands (it's now your picked hotbar egg) - not at a checkpoint out in
		-- the stages: your hands stay free to grab the next one
		local first = got[1]
		if not quiet and not checkpoint and first and API.holdAfterSecure then
			API.holdAfterSecure(
				plr,
				first.SizeKey == "Small" and first.EggKey or (first.EggKey .. "|" .. first.SizeKey)
			)
		end
		Ctx.questProgress(plr, "Steal", #got)
		Ctx.sync(plr)
		if not quiet then
			CarryEvent:FireClient(plr, "Secured", got, checkpoint and checkpoint.Key or nil)
			FxEvent:FireClient(plr, "Sound", "Survive")
		end
	end
	API.secure = secure

	-- ===================== DROPPED EGGS =====================
	-- caught: the eggs fall where you were. Anyone can grab one (E "Grab"); left alone for
	-- DROP_TIME seconds it flies back to its nest.
	local DROP_TIME = 20
	local RAGDOLL_TIME = 3 -- seconds you're limp after being caught (the flight + lying there)
	local FLING_OUT = 70 -- caught in the first stage: how hard you're thrown away from the disaster (studs/s)
	local FLING_UP = 60 -- ...and up (deeper stages throw you back 2 whole stages instead: see caught())
	local flinging = {}
	local dropFolder = Instance.new("Folder")
	dropFolder.Name = "DroppedEggs"
	dropFolder.Parent = workspace
	local groundParams = RaycastParams.new()
	groundParams.FilterType = Enum.RaycastFilterType.Include
	groundParams.FilterDescendantsInstances = { workspace:WaitForChild("Stages"), workspace:WaitForChild("MapParts") }
	local function groundAt(p)
		local hit = workspace:Raycast(Vector3.new(p.X, p.Y + 12, p.Z), Vector3.new(0, -60, 0), groundParams)
		return hit and hit.Position or Vector3.new(p.X, 0, p.Z)
	end
	local pickUp -- (below)
	local entries = {} -- [model] = dropped entry
	workspace:GetAttributeChangedSignal("Resetting"):Connect(function()
		if workspace:GetAttribute("Resetting") then
			for m, entry in pairs(entries) do
				entry.Gone = true
				m:Destroy()
			end
			table.clear(entries)
		end
	end)

	local function dropEggs(plr, pos, onlyOne)
		local c = Carrying[plr]
		if not c then
			return
		end
		local eggs
		if onlyOne and #c.Eggs > 1 then
			-- (a Bat hit knocks ONE egg out of the sack - the rest stay with you, restacked)
			eggs = { table.remove(c.Eggs) }
			for _, e in ipairs(c.Eggs) do
				if e.Model then
					e.Model:Destroy()
					e.Model = nil
				end
			end
			if eggs[1].Model then
				eggs[1].Model:Destroy()
				eggs[1].Model = nil
			end
			attachEggs(plr)
			updateSlow(plr)
		else
			eggs = c.Eggs
			c.Eggs = {} -- (so clear() doesn't touch them)
			for _, e in ipairs(eggs) do
				if e.Model then
					e.Model:Destroy()
					e.Model = nil
				end
			end
			clear(plr)
		end
		local made = {}
		for i, e in ipairs(eggs) do
			if e.Nest.Seq == e.NestSeq then -- (only if the nest hasn't refilled since this egg left it)
				e.Nest.TakenBy = nil -- still out of its nest (Taken), but nobody's carrying it
				e.Nest.Dropped = true -- (lying on the ground: the Meadow top-up mustn't refill this nest)
			end
			setAlert(e.Nest, true)
			-- (never right at the safe line, where someone could grab it from safety and be home at once)
			local at = Vector3.new(pos.X, pos.Y, math.min(pos.Z, Config.SafeZoneZ - 12))
			local spot = groundAt(at + Vector3.new((i - 1) * 3.5, 0, 0))
			local m = EggVisual.Build(
				e.EggKey,
				e.SizeKey,
				0.9 * EggVisual.KGScale(e.EggKey, e.SizeKey, e.EggKG, e.EggF),
				e.SecretMut
			)
			m.Name = "DroppedEgg"
			m:PivotTo(CFrame.new(spot) * CFrame.Angles(0, math.random() * 6, 0.35))
			local anchor = Instance.new("Part")
			anchor.Name = "Grab"
			anchor.Size = Vector3.new(3, 3, 3)
			anchor.Transparency = 1
			anchor.Anchored, anchor.CanCollide, anchor.CanQuery, anchor.CanTouch = true, false, false, false
			anchor.CFrame = CFrame.new(spot + Vector3.new(0, 1.5, 0))
			anchor.Parent = m
			local glow = Instance.new("ParticleEmitter")
			glow.Texture = "rbxasset://textures/particles/sparkles_main.dds"
			glow.Color = ColorSequence.new(Color3.fromRGB(255, 240, 120))
			glow.LightEmission = 1
			glow.Rate = 10
			glow.Lifetime = NumberRange.new(0.5, 1)
			glow.Speed = NumberRange.new(2, 4)
			glow.Size = NumberSequence.new(0.7, 0)
			glow.SpreadAngle = Vector2.new(180, 180)
			glow.Parent = anchor
			local light = Instance.new("PointLight")
			light.Color, light.Range, light.Brightness = Color3.fromRGB(255, 230, 120), 10, 1.5
			light.Parent = anchor
			local egg = Config.Eggs[e.EggKey] or Config.Gear.Boxes[e.EggKey]
			local pr = Instance.new("ProximityPrompt")
			pr.ActionText = "Grab"
			pr.ObjectText = egg and egg.DisplayName or "Egg"
			pr.HoldDuration = 0.15
			pr.MaxActivationDistance = 10
			pr.RequiresLineOfSight = false
			pr.Parent = anchor
			m.Parent = dropFolder
			local entry = { Egg = e, Model = m, Pos = spot, Gone = false }
			entries[m] = entry
			table.insert(made, entry)
			pr.Triggered:Connect(function(who)
				pickUp(who, entry)
			end)
			task.delay(DROP_TIME, function()
				entries[m] = nil
				if not entry.Gone then
					entry.Gone = true
					m:Destroy()
					if not e.Nest.TakenBy then
						setAlert(e.Nest, false)
						Nests.giveBack(e.Nest, spot + Vector3.new(0, 2, 0), e.NestSeq)
					end
				end
			end)
		end
		return made
	end

	-- the disaster got you: ragdoll right there and drop the egg
	local SLAP_HIT = 0.55 -- seconds from the guardian appearing to the hit (ClientFX "Slap" uses the same)
	local function caught(plr, kind, pos)
		if flinging[plr] then
			return
		end
		flinging[plr] = true
		local root = rootOf(plr)
		local at = root and root.Position or pos
		-- THE SLAP (owner: "a custom kill animation when u get caught like the guardian slaps u and u fly"): the
		-- disaster that chases you (the stage your eggs came from) rises up behind you and swats you - everyone sees it
		-- (ClientFX "Slap") - and the throw below starts on the hit, SLAP_HIT seconds later.
		local c = Carrying[plr]
		local slapStage = (c and c.Stage and c.Stage.Key) or (Config.StageAt(at.Z) or {}).Key
		FxEvent:FireAllClients("Slap", plr, slapStage)
		plr:SetAttribute("FreedAt", os.clock() + SLAP_HIT + 0.3) -- (nothing else hits you during the wind-up)
		-- the egg flies straight back to its nest (owner, 2026-10-18: being caught and grabbing your own dropped egg
		-- again "saved" your progress - leapfrogging home from stages you're too slow for). A Bat hit still knocks
		-- eggs loose for anyone to steal (dropEggs).
		returnEggs(plr)
		plr:SetAttribute("LastCaughtBy", kind) -- what got you (shown in tests / logs)
		CarryEvent:FireClient(plr, "Caught", kind)
		-- caught past the first stage: thrown back 2 stages (the deeper you are, the bigger the throw;
		-- from stage 2 that's all the way home). In the first stage you just tumble where you are.
		task.wait(SLAP_HIT) -- (the wind-up: the throw starts on the hit)
		root = rootOf(plr)
		if not root then
			flinging[plr] = nil
			return
		end
		local st = Config.StageAt(at.Z)
		if st and st.Index >= 2 then
			local back = Config.Stages[st.Index - 2]
			local z = back and (back.Z0 + back.Z1) / 2 or Config.SafeZoneZ + 15
			local land = groundAt(Vector3.new(math.clamp(at.X, -45, 45), at.Y, z)) + Vector3.new(0, 3, 0)
			local dur = math.clamp(1.4 + (land - at).Magnitude / 350, 1.6, 4) -- (farther = longer flight)
			plr:SetAttribute(
				"ACGrace",
				math.max(plr:GetAttribute("ACGrace") or 0, workspace:GetServerTimeNow() + (dur or 3) + 2)
			) -- (anti-cheat: a game force)
			FxEvent:FireClient(plr, "Fling", land, dur)
			plr:SetAttribute("FreedAt", os.clock() + dur + 0.5) -- (no hazard hits while you fly)
			task.delay(dur + 0.8, function()
				flinging[plr] = nil
			end)
			return
		end
		local away = root and ((root.Position - pos) * Vector3.new(1, 0, 1)) or Vector3.zero
		local dir = away.Magnitude > 0.1 and away.Unit or Vector3.new(0, 0, 1)
		plr:SetAttribute("ACGrace", math.max(plr:GetAttribute("ACGrace") or 0, workspace:GetServerTimeNow() + 4)) -- (anti-cheat: a game force)
		FxEvent:FireClient(plr, "Ragdoll", dir * FLING_OUT + Vector3.new(0, FLING_UP, 0), RAGDOLL_TIME)
		plr:SetAttribute("FreedAt", os.clock() + RAGDOLL_TIME) -- (no hazard hits while you're down)
		task.delay(RAGDOLL_TIME + 0.3, function()
			flinging[plr] = nil
		end)
	end

	-- hazards call this when they hit someone; true = we handled it
	Ctx.onHit = function(plr, kind, pos, stage)
		if flinging[plr] then
			return true
		end
		if plr:GetAttribute("God") then
			return true
		end -- admin God Mode: disasters can't touch you
		if Carrying[plr] and #Carrying[plr].Eggs > 0 then
			task.spawn(caught, plr, kind, pos) -- (it waits for the slap's wind-up)
			return true
		end
		return false
	end
	Ctx.isCarrying = API.isCarrying
	-- the stage your carried egg(s) came from (the deepest one): its wave is the one that chases you
	Ctx.carryStageKey = function(plr)
		local c = Carrying[plr]
		return c and c.Stage and c.Stage.Key or nil
	end
	Ctx.isChased = API.isChased

	-- a GIANT pet egg (Secret / Cosmic / Eternal Pet) needs the next stage's Speed to lift (Config.SecretPetSpeed)
	local function secretPetOK(plr, sizeKey, stage)
		if not Config.GiantEggNeedsSpeed or not Config.isGiantPetEgg(sizeKey) then
			return true
		end
		local need = Config.SecretPetSpeed(stage)
		if (tonumber(plr:GetAttribute("Speed")) or 0) >= need then
			return true
		end
		local g = Config.EggSizes[sizeKey]
		notify(
			plr,
			g.Icon
				.. " You need "
				.. Config.Format(Config.ShowSpeed(need, plr:GetAttribute("Rebirths")))
				.. " Speed to lift the "
				.. g.Name
				.. " Egg!",
			"warn"
		)
		return false
	end

	-- E "Take" at a nest
	Ctx.onTake = function(plr, nest)
		local d = Data[plr]
		local root = rootOf(plr)
		if not d or not root or flinging[plr] then
			return
		end
		if workspace:GetAttribute("Resetting") then
			return
		end
		if plr:GetAttribute("Stealing") then
			notify(plr, "Take the stolen egg home first!", "hint")
			return
		end
		local c = Carrying[plr]
		if c and #c.Eggs >= capacity(plr) then
			notify(plr, "🎒 Your sack is full! Run it home to bank it 🏠", "hint")
			return
		end
		-- a GIANT / Secret egg takes the whole sack (only that one)
		local big = nest.SizeKey == "Secret" or nest.EggKey == "Secret" or Config.isGiantPetEgg(nest.SizeKey)
		if c and #c.Eggs > 0 and (big or c.Big) then
			notify(plr, "🎒 A giant egg needs the whole sack - bank your eggs at home first! 🏠", "hint")
			return
		end
		if not secretPetOK(plr, nest.SizeKey, nest.Stage) then
			return
		end
		local info = Nests.take(nest, plr)
		if not info then
			return
		end
		c = c or { Eggs = {}, Char = plr.Character } -- (the body that took it: a respawn doesn't carry it home)
		Carrying[plr] = c
		c.Big = c.Big or big
		table.insert(c.Eggs, {
			EggKey = info.EggKey,
			SizeKey = info.SizeKey,
			Nest = nest,
			Stage = nest.Stage,
			SecretMut = info.SecretMut,
			SecretPower = info.SecretPower,
			EggKG = info.EggKG, -- (its weight: x EggF pet KG, and a little slower to carry)
			EggF = info.EggF,
			NestSeq = info.Seq,
		})
		-- the deepest stage you took from chases you
		local newStage = not c.Stage or nest.Stage.Index > c.Stage.Index
		if newStage then
			c.Stage = nest.Stage
		end
		setAlert(nest, true)
		do -- the stolen egg takes your hands
			local held = plr.Character and plr.Character:FindFirstChild("HeldEgg")
			if held then
				held:Destroy()
			end
		end
		attachEggs(plr)
		updateSlow(plr)
		-- ("Chased" = the RUN!! banner: only once the guardian is really after you - not in the grab window)
		plr:SetAttribute("Chased", c.Chaser ~= nil or nil)
		plr:SetAttribute("ChaseKind", c.Stage.Disasters[1])
		CarryEvent:FireClient(plr, "Start", info.EggKey, info.SizeKey, c.Stage.Key)
		-- SPOTTED: the stage's disaster gives chase - after the GRAB WINDOW on your first egg (the carry loop wakes it
		-- at WakeAt); once it's after you, a deeper stage's egg switches the chase at once
		if c.Chaser then
			if newStage then
				c.Chaser.Stop()
				c.Chaser = Ctx.Guardians.wake(c.Stage, plr)
			end
		elseif not c.WakeAt then
			local win = Config.GrabWindowFor(c.Stage, capacity(plr)) -- (more time for a bigger bag)
			c.WakeAt = os.clock() + win
			local r0 = rootOf(plr)
			c.GrabPos = r0 and r0.Position
			plr:SetAttribute("WakeAt", workspace:GetServerTimeNow() + win) -- (the HUD's ⏳)
		end
	end

	-- grab a dropped egg: it's yours to carry home (and the stage's disaster comes for you)
	pickUp = function(plr, entry)
		local e = entry.Egg
		if entry.Gone or flinging[plr] or not Data[plr] or not rootOf(plr) then
			return
		end
		if workspace:GetAttribute("Resetting") or plr:GetAttribute("Stealing") then
			return
		end
		if rootOf(plr).Position.Z >= Config.SafeZoneZ then
			return -- grab it from out in the stage, not from the safe zone
		end
		local c = Carrying[plr]
		if c and #c.Eggs >= capacity(plr) then
			notify(plr, "🎒 Your sack is full!", "hint")
			return
		end
		local bigDrop = e.SizeKey == "Secret" or e.EggKey == "Secret" or Config.isGiantPetEgg(e.SizeKey)
		if c and #c.Eggs > 0 and (bigDrop or c.Big) then
			notify(plr, "🎒 A giant egg needs the whole sack!", "hint")
			return
		end
		if not secretPetOK(plr, e.SizeKey, e.Stage) then
			return
		end
		entry.Gone = true
		entry.Model:Destroy()
		if e.Nest.Seq == e.NestSeq then
			e.Nest.TakenBy = plr
			e.Nest.Dropped = nil
		end
		entries[entry.Model or entry] = nil
		c = c or { Eggs = {}, Char = plr.Character } -- (the body that took it: a respawn doesn't carry it home)
		Carrying[plr] = c
		c.Big = c.Big or bigDrop
		e.Model = nil
		table.insert(c.Eggs, e)
		local newStage = not c.Stage or e.Stage.Index > c.Stage.Index
		if newStage then
			c.Stage = e.Stage
		end
		setAlert(e.Nest, true)
		local held = plr.Character and plr.Character:FindFirstChild("HeldEgg")
		if held then
			held:Destroy()
		end
		attachEggs(plr)
		updateSlow(plr)
		plr:SetAttribute("Chased", true)
		plr:SetAttribute("ChaseKind", c.Stage.Disasters[1])
		plr:SetAttribute("FreedAt", os.clock()) -- a moment to start running
		CarryEvent:FireClient(plr, "Start", e.EggKey, e.SizeKey, c.Stage.Key)
		-- the guardian comes after you again, just like taking it from the nest
		-- (dropping it stopped your chaser; without this a re-grabbed egg was a free walk home)
		if newStage or not c.Chaser then
			if c.Chaser then
				c.Chaser.Stop()
			end
			c.Chaser = Ctx.Guardians.wake(c.Stage, plr) -- (wake also starts the stage's wave)
		end
	end

	-- Studio only: ServerStorage.SH_TestGrab:Invoke(player) = grab the nearest dropped egg (prompts can't be scripted)
	if game:GetService("RunService"):IsStudio() then
		local hook = Instance.new("BindableFunction")
		hook.Name = "SH_TestGrab"
		hook.OnInvoke = function(plr)
			local r = rootOf(plr)
			local best, bd = nil, 1e9
			for _, m in ipairs(dropFolder:GetChildren()) do
				local d = r and (m:GetPivot().Position - r.Position).Magnitude or 0
				if d < bd then
					best, bd = m, d
				end
			end
			if best and entries[best] then
				pickUp(plr, entries[best])
				return true
			end
			return false
		end
		hook.Parent = game:GetService("ServerStorage")
	end

	-- CHECKPOINT GATES (walk through = bank; the Meadow's is the safe line). Owner: "these check points and safe zone
	-- arches look bad" -> "themed stone gate per stage": two chunky stepped stone pillars in the stage's own stone, a
	-- glowing crystal + a hanging banner on each, and a glowing line across the floor - nothing across the path.
	local okCP, CheckpointModels = pcall(require, script.Parent:WaitForChild("CheckpointModels", 5))
	if not okCP or type(CheckpointModels) ~= "table" then
		CheckpointModels = {}
	end
	local cpCache = {}
	local SHMeshes = require(ReplicatedStorage:WaitForChild("SHMeshes"))
	local function checkpointMesh(spec, group)
		local c = cpCache[spec.Mesh .. spec.Tex]
		if c == nil then
			local tmpl = group and SHMeshes.get(group, spec.Name)
			local ok, mp = true, tmpl
			if not tmpl then
				ok, mp = pcall(function()
					return game:GetService("AssetService"):CreateMeshPartAsync(Content.fromUri(spec.Mesh))
				end)
			end
			if ok and mp then
				mp.TextureID = spec.Tex
				mp.Anchored, mp.CanQuery, mp.CanTouch = true, false, false
				mp.CanCollide = not spec.Glow
				mp.Material = spec.Glow and Enum.Material.Neon or Enum.Material.SmoothPlastic
				mp.Color = Color3.new(1, 1, 1)
				mp.CastShadow = not spec.Glow
				c = mp
			else
				c = false
			end
			cpCache[spec.Mesh .. spec.Tex] = c
		end
		return c or nil
	end
	task.spawn(function() -- (the meshes take a moment: built in the background)
		-- (owner 2026-10-25: "remove these" - the two green banner pillars at the safe line were all that was left of
		-- the checkpoints; nothing is built now. Config.ShowCheckpointPillars = true brings them back)
		if not Config.ShowCheckpointPillars then
			return
		end
		-- (all the meshes load at once - ~1 s each one after another was half a minute)
		local left = 0
		for stKey, spec in pairs(CheckpointModels) do
			for _, ps in ipairs(spec) do
				left += 1
				task.spawn(function()
					checkpointMesh(ps, "CP_" .. stKey)
					left -= 1
				end)
			end
		end
		local t0 = os.clock()
		while left > 0 and os.clock() - t0 < 20 do
			task.wait(0.1)
		end
		local folder = Instance.new("Folder")
		folder.Name = "Checkpoints"
		local HW = Config.PathHalfWidth or 100
		local GLOW = {
			Meadow = Color3.fromRGB(124, 240, 90),
			Desert = Color3.fromRGB(255, 196, 70),
			Frozen = Color3.fromRGB(120, 220, 255),
			Volcano = Color3.fromRGB(255, 110, 40),
			Storm = Color3.fromRGB(255, 240, 90),
			Cosmic = Color3.fromRGB(190, 120, 255),
			Jungle = Color3.fromRGB(120, 255, 110),
			Abyss = Color3.fromRGB(70, 220, 255),
			Candy = Color3.fromRGB(255, 120, 200),
			Crystal = Color3.fromRGB(150, 240, 255),
			Wasteland = Color3.fromRGB(170, 255, 60),
			Shadow = Color3.fromRGB(200, 80, 255),
		}
		local MAT = {
			Desert = Enum.Material.Sandstone,
			Frozen = Enum.Material.Ice,
			Volcano = Enum.Material.Basalt,
			Crystal = Enum.Material.Glass,
			Candy = Enum.Material.SmoothPlastic,
		}
		local function part(parent, name, size, cf, color, mat, glow)
			local p = Instance.new("Part")
			p.Name = name
			p.Size = size
			p.CFrame = cf
			p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch = true, not glow, false, false
			p.CastShadow = not glow
			p.Color = color
			p.Material = glow and Enum.Material.Neon or (mat or Enum.Material.Slate)
			p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
			p.Parent = parent
			return p
		end
		for _, st in ipairs(Config.Stages) do
			local z = st.Z0
			-- (owner: "remove the check point": only the safe line's gate is built - no stage checkpoints)
			if z and z <= Config.SafeZoneZ and z >= Config.SafeZoneZ then
				local home = true
				local m = Instance.new("Model")
				m.Name = "Checkpoint_" .. st.Key
				local glow = home and Color3.fromRGB(124, 240, 90) or GLOW[st.Key] or Color3.fromRGB(124, 240, 90)
				local stone = (st.Wall and st.Wall[1]) or Color3.fromRGB(140, 130, 120)
				local stone2 = stone:Lerp(Color3.new(0, 0, 0), 0.25)
				local mat = MAT[st.Key]
				local k = home and 1.35 or 1 -- (the safe line: a bigger gate)
				-- the two pillars: the stage's Claude Design model (CheckpointModels, meshes made at runtime) - or plain
				-- stone blocks if the meshes can't load. Each pillar's banner leans in over the path.
				local spec = CheckpointModels[home and "Meadow" or st.Key]
				-- (owner: "removing checkpoints would be better" - the pillars stand only at the safe line now; a stage's
				-- banking line + its name stay on the floor)
				for _, sd in ipairs(home and { -1, 1 } or {}) do
					local x = sd * (HW - 12)
					local placed = false
					if spec then
						local s = k * 1.05
						-- (the model's banner is on its +X side; the meshes load turned half round)
						local base = CFrame.new(x, 0, z) * CFrame.Angles(0, sd < 0 and 0 or math.pi, 0)
						for _, pspec in ipairs(spec) do
							local mp = checkpointMesh(pspec, "CP_" .. (home and "Meadow" or st.Key))
							if mp then
								local c = mp:Clone()
								c.Size = pspec.Size * s
								c.CFrame = base * CFrame.new(pspec.Centre * s) * CFrame.Angles(0, math.pi, 0)
								c.Parent = m
								placed = true
							end
						end
					end
					if not placed then
						part(m, "Base", Vector3.new(12, 4, 12) * k, CFrame.new(x, 2 * k, z), stone2, mat)
						part(m, "Shaft", Vector3.new(8, 18, 8) * k, CFrame.new(x, (4 + 9) * k, z), stone, mat)
						part(m, "Band", Vector3.new(8.6, 1.2, 8.6) * k, CFrame.new(x, 10 * k, z), glow, nil, true)
						part(m, "Capital", Vector3.new(11, 3, 11) * k, CFrame.new(x, 23.5 * k, z), stone2, mat)
					end
					local l = Instance.new("PointLight")
					l.Color, l.Range, l.Brightness = glow, 26, 1.6
					local lp = part(m, "Light", Vector3.one, CFrame.new(x, 32 * k, z), glow, nil, true)
					lp.Transparency = 1
					l.Parent = lp
				end
				-- the line on the floor between them (where you bank) + the name. (Not at the safe line: the hub floor
				-- already has its painted SAFE ZONE + red line - owner: "2 safe zones")
				if home then
					m.Parent = folder
					continue
				end
				local line = part(m, "Line", Vector3.new(HW * 2 - 30, 0.2, 2), CFrame.new(0, 0.12, z), glow, nil, true)
				line.Transparency = 0.15
				part(m, "LineGlow", Vector3.new(HW * 2 - 30, 0.1, 6), CFrame.new(0, 0.08, z), glow, nil, true).Transparency =
					0.75
				-- the name, between the pillars
				local tag = part(m, "Tag", Vector3.one, CFrame.new(0, 14 * k, z), glow, nil, true)
				tag.Transparency = 1
				local bb = Instance.new("BillboardGui")
				bb.Size = UDim2.fromScale(34, 5)
				bb.LightInfluence = 0
				bb.MaxDistance = 400
				local l = Instance.new("TextLabel")
				l.Size = UDim2.fromScale(1, 1)
				l.BackgroundTransparency = 1
				l.Font = Enum.Font.FredokaOne
				l.TextScaled = true
				l.TextColor3 = glow
				l.Text = home and "🏠 HOME · SAFE ZONE"
					or ("🚩 " .. string.upper(st.Name or st.Key) .. " CHECKPOINT")
				local stroke = Instance.new("UIStroke")
				stroke.Thickness = 3
				stroke.Color = Color3.fromRGB(20, 14, 10)
				stroke.Parent = l
				l.Parent = bb
				bb.Parent = tag
				m.Parent = folder
			end
		end
		folder.Parent = workspace
	end)

	-- 🏠 GO HOME (the banked toast's button): straight back to the hub - only with an EMPTY sack (eggs still have to be
	-- run to a checkpoint), never mid-fling
	local HomeEvent = Ctx.remote("RemoteEvent", "GoHome")
	local lastHome = {}
	HomeEvent.OnServerEvent:Connect(function(plr)
		local root = rootOf(plr)
		if not root or flinging[plr] or (Carrying[plr] and #Carrying[plr].Eggs > 0) then
			return
		end
		if root.Position.Z >= Config.SafeZoneZ or os.clock() - (lastHome[plr] or 0) < 3 then
			return
		end
		lastHome[plr] = os.clock()
		plr:SetAttribute("ACGrace", workspace:GetServerTimeNow() + 3) -- (anti-cheat: the game moved them)
		plr.Character:PivotTo(Ctx.spawnCFrame(plr))
		FxEvent:FireClient(plr, "Sound", "Click")
	end)
	Players.PlayerRemoving:Connect(function(plr)
		lastHome[plr] = nil
	end)

	DropEvent.OnServerEvent:Connect(function(plr)
		if Carrying[plr] then
			returnEggs(plr)
			CarryEvent:FireClient(plr, "Dropped")
		end
	end)

	-- carriers who reach the SAFE ZONE keep their eggs (the chaser does the chasing)
	-- ...by RUNNING there: a carrier who jumps further in one tick than their legs could take them (a teleport
	-- exploit), with no game move to explain it (ACGrace), loses the egg instead of banking it - the anti-cheat
	-- checks less often than this loop, so it used to come too late
	local function tooFar(plr, c, root)
		local now = os.clock()
		local last, lastT = c.LastPos, c.LastT
		c.LastPos, c.LastT = root.Position, now
		if not last then
			return false
		end
		if (plr:GetAttribute("ACGrace") or 0) > workspace:GetServerTimeNow() then
			return false
		end
		local hum = plr.Character and plr.Character:FindFirstChildOfClass("Humanoid")
		local dt = math.max(now - lastT, 0.1)
		local flat = ((root.Position - last) * Vector3.new(1, 0, 1)).Magnitude
		return flat > math.max(hum and hum.WalkSpeed or 16, 16) * dt * 2.5 + 12
	end
	task.spawn(function()
		while true do
			task.wait(0.1)
			for plr, c in pairs(Carrying) do
				-- (one player's error mustn't stop every carrier's eggs for the rest of the server)
				local ok, err = pcall(function()
					local root = rootOf(plr)
					if not plr.Parent or not root or (c.Char and plr.Character ~= c.Char) then
						returnEggs(plr)
					elseif tooFar(plr, c, root) then
						returnEggs(plr)
						CarryEvent:FireClient(plr, "Dropped")
					elseif root.Position.Z >= Config.SafeZoneZ then
						-- (the same line where your disaster gives up: no band where it's gone but the egg isn't safe)
						secure(plr)
					else
						-- (the grab window is for grabbing MORE eggs at the nests: run off with them - 30 studs from where
						-- you took the first - and it wakes right away. Owner: "why aren't the disaster guardians chasing"
						-- - the short stages were banked before the 5 s window ran out)
						-- (2026-10-24: "ran off" = more than 20 studs from EVERY nest of the stage, not 30 from your first
						-- egg - the nests are 30-136 studs apart, so walking to the 3rd one woke it: owner "the time is too
						-- short u cant even grab 4 eggs". And a FULL bag wakes it at once - nothing left to grab.)
						local ranOff = false
						if c.WakeAt and not c.Chaser and c.Stage then
							ranOff = #c.Eggs >= capacity(plr)
							if not ranOff then
								local near = false
								for _, nest in ipairs(Nests.inStage and Nests.inStage(c.Stage) or {}) do
									if ((root.Position - nest.Center) * Vector3.new(1, 0, 1)).Magnitude < 20 then
										near = true
										break
									end
								end
								ranOff = not near
							end
						end
						if not c.Chaser and c.WakeAt and (os.clock() >= c.WakeAt or ranOff) and c.Stage then
							c.Chaser = Ctx.Guardians.wake(c.Stage, plr) -- (the grab window is over: here it comes)
							plr:SetAttribute("WakeAt", nil)
							plr:SetAttribute("Chased", true) -- (the RUN!! banner)
						end
						-- (no checkpoints - owner: "remove the check point": eggs bank only back home, past the safe line)
					end
				end)
				if not ok then
					warn("[Carry] " .. tostring(err))
					pcall(returnEggs, plr)
				end
			end
		end
	end)

	-- leaving / respawning: the eggs go home
	Players.PlayerRemoving:Connect(function(plr)
		if Carrying[plr] then
			returnEggs(plr)
		end
		flinging[plr] = nil
	end)
	-- THE SACK YOU WEAR (owner: "this should be like actually wearable"): a backpack welded to your back, always on.
	-- Eggs 2+ you carry sit in it. Each sack tier is its OWN model (owner: "the starter should be small and short the
	-- upgrades should look crazy"): Starter Satchel -> Adventure Sack -> Explorer Pack -> Expedition Jetpack -> Dragon
	-- Hoard. Claude Design models with real 3D studs, baked in Blender (tools/claude_design/gear), data in
	-- BackpackModels. Meshes are made at runtime with CreateMeshPartAsync, so nothing lives in the place file.
	local BackpackModels = require(script.Parent:WaitForChild("BackpackModels"))
	local SACK_SCALE = 0.85 -- (design units = studs; a touch smaller on the character)
	local meshCache = {} -- [mesh id] = template MeshPart | false
	local function meshPart(spec, group)
		local c = meshCache[spec.Mesh .. spec.Tex]
		if c == nil then
			local tmpl = group and SHMeshes.get(group, spec.Name)
			local ok, mp = true, tmpl
			if not tmpl then
				ok, mp = pcall(function()
					return game:GetService("AssetService"):CreateMeshPartAsync(Content.fromUri(spec.Mesh))
				end)
			end
			if ok and mp then
				mp.TextureID = spec.Tex
				if spec.Glow then
					mp.Material = Enum.Material.Neon
					mp.Color = Color3.new(1, 1, 1)
				else
					mp.Material = Enum.Material.SmoothPlastic
				end
				mp.Anchored, mp.CanCollide, mp.CanQuery, mp.CanTouch, mp.Massless = false, false, false, false, true
				c = mp
			else
				warn("[Carry] backpack mesh didn't load: " .. tostring(mp))
				c = false
			end
			meshCache[spec.Mesh .. spec.Tex] = c
		end
		return c or nil
	end
	local function tierOf(plr)
		local dbg = game:GetService("RunService"):IsStudio() and plr:GetAttribute("DebugSackTier") -- (Studio test hook)
		if dbg then
			return math.clamp(dbg, 1, #BackpackModels)
		end
		return math.clamp(capacity(plr) - (Config.SackSize or 2) + 1, 1, #BackpackModels)
	end
	-- design point -> the torso: the model's Top sits at the shoulders, design +z = out of the back (the meshes load
	-- turned 180 degrees, hence the half turn)
	local function placeOn(torso, bp, spec, s)
		local anchor = torso.CFrame * CFrame.new(0, torso.Size.Y / 2 + 0.1 - bp.Top * s, torso.Size.Z / 2)
		return anchor * CFrame.new(spec.Centre * s) * CFrame.Angles(0, math.pi, 0)
	end
	local function wearSack(plr)
		local char = plr.Character
		local torso = char and (char:FindFirstChild("UpperTorso") or char:FindFirstChild("Torso"))
		if not torso then
			return
		end
		local old = char:FindFirstChild("Sack")
		if old then
			old:Destroy()
		end
		local m = Instance.new("Model")
		m.Name = "Sack"
		local tier = tierOf(plr)
		local bp = BackpackModels[tier]
		m:SetAttribute("Tier", tier)
		local function weld(p)
			local w = Instance.new("WeldConstraint")
			w.Part0, w.Part1 = torso, p
			w.Parent = p
			p.Parent = m
		end
		local s = SACK_SCALE
		for _, spec in ipairs(bp.Parts) do
			local t = meshPart(spec, "Pack_" .. tier)
			if t then
				local mp = t:Clone()
				mp.Name = spec.Name == "Body" and "Bag" or spec.Name
				mp.Size = spec.Size * s
				mp.CastShadow = not spec.Glow
				mp.CFrame = placeOn(torso, bp, spec, s)
				weld(mp)
				if spec.Glow and tier >= 3 then
					local l = Instance.new("PointLight")
					l.Range, l.Brightness = 7, 1.2
					l.Color = tier == 5 and Color3.fromRGB(200, 100, 255)
						or tier == 4 and Color3.fromRGB(80, 230, 255)
						or Color3.fromRGB(255, 200, 90)
					l.Parent = mp
				end
				if spec.Glow and tier == 5 then
					local pe = Instance.new("ParticleEmitter") -- (the Dragon Hoard sheds sparkles)
					pe.Texture = "rbxasset://textures/particles/sparkles_main.dds"
					pe.Color = ColorSequence.new(Color3.fromRGB(255, 120, 230), Color3.fromRGB(180, 90, 255))
					pe.Size = NumberSequence.new(0.35, 0)
					pe.Lifetime = NumberRange.new(0.6, 1.2)
					pe.Rate = 10
					pe.Speed = NumberRange.new(0.5, 1.5)
					pe.SpreadAngle = Vector2.new(180, 180)
					pe.LightEmission = 1
					pe.Parent = mp
				end
			elseif spec.Name == "Body" then
				local p = Instance.new("Part") -- (the mesh didn't load: a plain bag so the sack still shows)
				p.Name = "Bag"
				p.Size = spec.Size * s
				p.Color = Color3.fromRGB(170, 110, 60)
				p.CanCollide, p.CanQuery, p.CanTouch, p.Massless = false, false, false, true
				p.CFrame = placeOn(torso, bp, spec, s)
				weld(p)
			end
		end
		-- straps over the shoulders, each with a gold stud button in front
		local STRAP, GOLD = Color3.fromRGB(70, 44, 26), Color3.fromRGB(255, 200, 60)
		local function part(name, size, cf, color, shape)
			local p = Instance.new("Part")
			p.Name = name
			p.Size = size
			p.Color = color
			p.Material = Enum.Material.SmoothPlastic
			p.CanCollide, p.CanQuery, p.CanTouch, p.Massless = false, false, false, true
			if shape then
				p.Shape = shape
			end
			p.CFrame = torso.CFrame * cf
			weld(p)
		end
		local front = -torso.Size.Z / 2 - 0.05
		for _, sx in ipairs({ -0.55, 0.55 }) do
			part("Strap", Vector3.new(0.3, 0.16, torso.Size.Z + 0.3), CFrame.new(sx, torso.Size.Y / 2 - 0.05, 0), STRAP)
			part("StrapFront", Vector3.new(0.3, torso.Size.Y * 0.75, 0.12), CFrame.new(sx, 0.15, front), STRAP)
			part(
				"Stud",
				Vector3.new(0.12, 0.22, 0.22),
				CFrame.new(sx, 0.1, front - 0.1) * CFrame.Angles(0, math.pi / 2, 0),
				GOLD,
				Enum.PartType.Cylinder
			)
		end
		m.Parent = char
	end
	-- every tier as a ready Model in ReplicatedStorage.Backpacks (the Gear Shop shows them in 3D)
	task.spawn(function()
		local folder = Instance.new("Folder")
		folder.Name = "Backpacks"
		for i, bp in ipairs(BackpackModels) do
			local mdl = Instance.new("Model")
			mdl.Name = tostring(i)
			mdl:SetAttribute("DisplayName", bp.Name)
			for _, spec in ipairs(bp.Parts) do
				local t = meshPart(spec, "Pack_" .. i)
				if t then
					local mp = t:Clone()
					mp.Anchored = true
					mp.Size = spec.Size
					mp.CFrame = CFrame.new(spec.Centre) * CFrame.Angles(0, math.pi, 0)
					mp.Parent = mdl
				end
			end
			mdl.Parent = folder
		end
		folder.Parent = ReplicatedStorage
	end)
	API.wearSack = wearSack
	Players.PlayerAdded:Connect(function(plr)
		plr:GetAttributeChangedSignal("SackSize"):Connect(function()
			wearSack(plr)
		end)
		plr:GetAttributeChangedSignal("DebugSackTier"):Connect(function()
			wearSack(plr)
		end)
	end)
	for _, plr in ipairs(Players:GetPlayers()) do
		plr:GetAttributeChangedSignal("SackSize"):Connect(function()
			wearSack(plr)
		end)
		plr:GetAttributeChangedSignal("DebugSackTier"):Connect(function()
			wearSack(plr)
		end)
	end

	function API.onCharacter(plr)
		if Carrying[plr] then
			returnEggs(plr)
		end
		task.defer(wearSack, plr)
	end

	-- ---------------------------------------------------------------
	-- HOLD: the egg you picked in the hotbar sits in your hands (HeldEgg).
	-- Hidden while you carry a stolen egg; gone when you run out of it.
	-- ---------------------------------------------------------------
	local HoldEvent = Ctx.remote("RemoteEvent", "HoldEgg")
	local Want, Held = {}, {} -- [plr] = inventory key they picked / {Key, Model} currently in hands
	local function dropHeld(plr)
		local h = Held[plr]
		if h and h.Model then
			h.Model:Destroy()
		end
		Held[plr] = nil
		if plr.Parent then
			plr:SetAttribute("Holding", nil)
		end
	end
	local function buildHeld(plr, key)
		local root = rootOf(plr)
		if not root then
			return
		end
		local eggKey, sizeKey = string.match(key, "^(.-)|(%a+)$")
		eggKey, sizeKey = eggKey or key, sizeKey or "Small"
		local d = Data[plr]
		local nextMeta = eggKey == "Secret" and d and type(d.SecretMeta) == "table" and d.SecretMeta[1]
		local mutKey = nextMeta and nextMeta.Mut or nil
		-- the SAME size as when you carried it (owner: "the secret eggs and the big eggs appear the small size in ur
		-- hand"): sized by its weight (its saved factor x its stage's base kg) and its size tier
		-- (the NEWEST weight: the egg you just brought home - the oldest one shrank a big egg in your hands the moment
		-- you got home, owner: "i had a big egg i got into safe zone and it got smaller". PenEggs places that one next)
		local kl = d and type(d.EggKG) == "table" and type(d.EggKG[key]) == "table" and d.EggKG[key]
		local f = kl and tonumber(kl[#kl]) or 1
		local st = Config.StageIndex[eggKey]
		local stIdx = st and st.Index or Config.PotionStage(d and d.Speed or 0) -- (a Secret egg: your stage)
		local kg = Config.EggKGBase(stIdx) * f
		-- a GIANT pet egg stays over your head at full size, like when you carried it (it used to drop to CarryShrink)
		local overhead = (Config.EggSizes[sizeKey] or {}).Giant == true
		local mul = 1 -- (full nest size, like the carried one)
			* EggVisual.KGScale(eggKey, sizeKey, kg, f)
			* (overhead and 1 or (Config.EggSizes[sizeKey] or {}).CarryShrink or 1)
		local ok, m, eroot = pcall(EggVisual.BuildWelded, eggKey, sizeKey, mul, mutKey)
		if not ok or not m or not eroot then
			return
		end
		m.Name = "HeldEgg"
		m:SetAttribute("Overhead", overhead or nil) -- (ClientFX fades it on its holder's own screen)
		local _, ext = m:GetBoundingBox()
		local chest = plr.Character:FindFirstChild("UpperTorso") or plr.Character:FindFirstChild("Torso") or root
		local w = Instance.new("Weld")
		w.Part0 = chest
		w.Part1 = eroot
		-- hugged against the chest exactly like a carried egg (ClientFX poses the arms round it)
		w.C0 = overhead and CFrame.new(0, chest.Size.Y / 2 + 1.8 + ext.Y / 2, 0)
			or chest == root and CFrame.new(0, 0.2 + ext.Y / 2 - 0.6, -1.1 - ext.Z / 2)
			or CFrame.new(0, -0.55 + ext.Y / 2 - 0.5, -0.55 - ext.Z * 0.45)
		w.Parent = eroot
		for _, p in ipairs(m:GetDescendants()) do
			if p:IsA("BasePart") then
				p.CanCollide, p.CanQuery, p.CanTouch, p.Massless = false, false, false, true
			end
		end
		m.Parent = plr.Character
		Held[plr] = { Key = key, Model = m }
		plr:SetAttribute("Holding", key)
	end
	local function syncHeld(plr)
		local d = Data[plr]
		local key = Want[plr]
		local should = key and d and (d.EggInv[key] or 0) > 0 and not Carrying[plr] and rootOf(plr) ~= nil
		local h = Held[plr]
		if should then
			if not h or h.Key ~= key or not h.Model.Parent or h.Model.Parent ~= plr.Character then
				dropHeld(plr)
				buildHeld(plr, key)
			end
		elseif h then
			dropHeld(plr)
			if key and d and (d.EggInv[key] or 0) <= 0 then
				Want[plr] = nil
			end
		end
	end
	function API.holdAfterSecure(plr, key)
		Want[plr] = key
		syncHeld(plr)
	end
	HoldEvent.OnServerEvent:Connect(function(plr, key)
		Want[plr] = type(key) == "string" and #key < 64 and key or nil
		syncHeld(plr)
	end)
	task.spawn(function()
		while true do
			task.wait(0.4)
			for plr in pairs(Want) do
				if plr.Parent then
					syncHeld(plr)
				else
					Want[plr], Held[plr] = nil, nil
				end
			end
		end
	end)
	Players.PlayerRemoving:Connect(function(plr)
		Want[plr], Held[plr] = nil, nil
	end)

	-- night reset: carried eggs are KEPT (they go straight to your hotbar)
	-- night: an egg you're still carrying is NOT yours - it flies back to its nest (you only keep
	-- eggs you got home before dark). (It used to be kept: grab one right before night = a free egg.)
	-- BAT HIT (GameServer > Bat): the victim's eggs get knocked loose and the hitter grabs the first one
	-- (the stage's guardian comes after the hitter now); one the hitter can't hold stays on the ground
	function API.batSteal(attacker, victim)
		local c = Carrying[victim]
		local root = rootOf(victim)
		if not c or #c.Eggs == 0 or not root or flinging[victim] then
			return false
		end
		-- the egg falls on the ground where they were hit: anyone can grab it (the hitter is right there,
		-- the victim is knocked a few studs away)
		local made = dropEggs(victim, root.Position, true) or {}
		CarryEvent:FireClient(victim, Carrying[victim] and "LostOne" or "Dropped")
		return true, #made
	end

	function API.secureAll()
		for plr in pairs(Carrying) do
			if plr.Parent then
				returnEggs(plr)
				CarryEvent:FireClient(plr, "Dropped")
				notify(plr, "🌙 Night fell before you got home - the egg flew back to its nest!", "warn")
			end
		end
	end

	return API
end
