-- =====================================================================
--  BOSS FIGHTS  (GameServer > BossFights) - DESIGN_runs_and_bosses.md "New boss fight system" (a brand-new system,
--  NOT the old raids). Config.Bosses / Config.BossFight; the look + animation is the client's (BossClient).
--
--  THE GATE: where the boss's Gate stage starts (its checkpoint line) stands a BOSS GATE. You can't walk past it
--  (or take a Run Portal past it) until you've beaten that boss (once - it stays beaten through rebirths). Its prompt starts / joins a fight.
--  THE FIGHT: everyone who joins is put in a closed round arena up in the sky over the stage. The server runs the
--  boss: it picks an attack -> sends it to the clients (they play the wind-up + ground markers) -> after the wind-up
--  it checks who got hit -> some attacks leave it STUNNED (bats + pets hit far harder). Phases at 66% / 33% HP.
--  WIN: every fighter who did damage gets the gate opened + the stage's egg. LOSE (time / everyone knocked out):
--  you're put back at the gate, nothing banked is lost.
-- =====================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage:WaitForChild("Config"))

local BF = Config.BossFight
local SHMeshes = require(ReplicatedStorage:WaitForChild("SHMeshes"))

return function(Ctx)
	local API = {}
	local Data, notify = Ctx.Data, Ctx.notify
	local BossEvent = Ctx.remote("RemoteEvent", "BossEvent")
	local function now()
		return workspace:GetServerTimeNow()
	end
	local function rootOf(plr)
		return plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
	end
	local function beaten(plr, key)
		local d = Data[plr]
		return d and type(d.Bosses) == "table" and d.Bosses[key] == true
	end
	-- (the client reads Boss_<Key> to open its gate)
	local function syncAttrs(plr)
		local d = Data[plr]
		for key in pairs(Config.Bosses) do
			plr:SetAttribute("Boss_" .. key, beaten(plr, key) or nil)
			-- (when this boss's rematch is ready again, os.time() - the shrine's sign counts down to it)
			plr:SetAttribute("Rematch_" .. key, d and type(d.BossRematch) == "table" and d.BossRematch[key] or nil)
		end
	end
	API.syncAttrs = syncAttrs
	API.beaten = beaten
	-- the first boss gate (in stage order) between you and stage st that you haven't beaten
	function API.lockedBy(plr, st)
		if plr:GetAttribute("PassBorders") then -- (admin "Pass Borders": no gate holds them)
			return nil
		end
		for _, s in ipairs(Config.Stages) do
			if s.Index > st.Index then
				break
			end
			local b = Config.BossByGate[s.Key]
			if b and not beaten(plr, b.Key) then
				return b
			end
		end
		return nil
	end

	-- ---------------------------------------------------------------- the arenas + the gates (built at start)
	local arenaFolder = Instance.new("Folder")
	arenaFolder.Name = "BossArenas"
	local gateFolder = Instance.new("Folder")
	gateFolder.Name = "BossGates"
	local Boss = {} -- [key] = { Cfg, Center, GateZ, Fight }
	local function anchored(p)
		p.Anchored, p.TopSurface, p.BottomSurface = true, Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
		return p
	end
	for key, b in pairs(Config.Bosses) do
		local st = Config.StageIndex[key]
		local gateSt = Config.StageIndex[b.Gate]
		if st and gateSt then
			local center = Vector3.new(0, BF.ArenaHeight, (st.Z0 + st.Z1) / 2)
			local R = BF.ArenaRadius
			local m = Instance.new("Model")
			m.Name = key
			local floorCol = (st.Floor and st.Floor[1]) or Color3.fromRGB(90, 70, 60)
			local wallCol = (st.Wall and st.Wall[1]) or Color3.fromRGB(70, 50, 40)
			local fl = anchored(Instance.new("Part"))
			fl.Name = "Floor"
			fl.Shape = Enum.PartType.Cylinder
			fl.Size = Vector3.new(4, R * 2 + 12, R * 2 + 12)
			fl.CFrame = CFrame.new(center - Vector3.new(0, 2, 0)) * CFrame.Angles(0, 0, math.pi / 2)
			fl.Color = floorCol:Lerp(Color3.new(0, 0, 0), 0.35)
			fl.Material = Enum.Material.Slate
			fl.Parent = m
			-- the rim: a glowing ring + a low wall of blocks, and an invisible wall so nobody falls / walks out
			local n = 36
			for i = 1, n do
				local a = (i / n) * math.pi * 2
				local pos = center + Vector3.new(math.cos(a) * (R + 4), 0, math.sin(a) * (R + 4))
				local seg = (R + 4) * 2 * math.pi / n + 0.6
				-- (the rocky rim, the lava sea round the island etc. are drawn by each player's game - BossClient)
				local inv = anchored(Instance.new("Part"))
				inv.Name = "Wall"
				inv.Size = Vector3.new(seg, 80, 2)
				inv.CFrame = CFrame.lookAt(pos + Vector3.new(0, 40, 0), center + Vector3.new(0, 40, 0))
				inv.Transparency = 1
				inv.CanQuery = false
				inv.Parent = m
			end
			m:SetAttribute("Boss", key)
			m.Parent = arenaFolder
			-- (OutOfBounds keeps everyone inside MapBounds: the arena gets its own box)
			local bounds = workspace:FindFirstChild("MapBounds")
			if bounds then
				local bx = Instance.new("Part")
				bx.Name = "Arena_" .. key
				bx.Anchored, bx.CanCollide, bx.CanQuery, bx.CanTouch, bx.Transparency = true, false, false, false, 1
				bx.Size = Vector3.new(R * 2 + 30, 200, R * 2 + 30)
				bx.CFrame = CFrame.new(center + Vector3.new(0, 60, 0))
				bx.Parent = bounds
			end
			-- THE BOSS DOOR (owner: "just a little slab" -> "giant sealed boss door"): the door itself - huge, carved
			-- with the boss's face, lava chains - is drawn by each player's game (BossClient: sealed for you until you
			-- beat it, then it crumbles open). It stands just on this side of the next stage's checkpoint. Here: only the
			-- SUMMONING CIRCLE in front of it - step in to start the fight; everyone standing in it joins.
			-- (the FINAL boss - the Shadow King - guards the front of Shadow itself, like the others guard theirs)
			-- (owner 2026-10-28: "this gate should be replaced by the arch, all the gates": the boss gate IS the stage's
			-- own entrance arch now - MapParts.<Stage>.Dressing.Gate stands at Z0 - 4 - sealed in its opening; it used
			-- to be a separate giant gate 26 studs in front of it, and the two overlapped. The summoning pad: in front.)
			local gz = gateSt.Z0 - 4
			-- (owner: "i would remove the arches, replace em with the gates": the block-built boss gate stands right
			-- where the stage's entrance arch was - the arch (MapParts.<Stage>.Dressing.Gate) is removed)
			task.spawn(function()
				local mp = workspace:WaitForChild("MapParts", 60)
				local st0 = mp and mp:WaitForChild(gateSt.Key, 60)
				local dr = st0 and st0:WaitForChild("Dressing", 30)
				local arch = dr and dr:WaitForChild("Gate", 30)
				if arch then
					arch:Destroy()
				end
			end)
			local g = Instance.new("Model")
			g.Name = key
			g:SetAttribute("Boss", key)
			g:SetAttribute("GateZ", gz)
			local circle = anchored(Instance.new("Part"))
			circle.Name = "Circle"
			-- (a raised round stone dais you step up onto - owner: "it should only start on the platform")
			circle.Shape = Enum.PartType.Cylinder
			circle.Size = Vector3.new(1.6, 26, 26)
			circle.CFrame = CFrame.new(0, 0.8, gz + 26) * CFrame.Angles(0, 0, math.pi / 2)
			circle.Color = Color3.fromRGB(46, 32, 28)
			circle.Material = Enum.Material.Basalt
			-- (no pad any more - owner: "remove this little pad": an invisible marker the shrine + sign stand on)
			circle.Transparency = 1
			circle.CanCollide, circle.CanQuery, circle.CanTouch = false, false, false
			circle.Parent = g
			-- THE SHRINE (owner 2026-10-29: "a new way to start a boss fight"): walk up to it and press FIGHT - E, or tap
			-- (BossClient draws the boss's themed block shrine on the dais; this is just the prompt's anchor)
			local shrine = anchored(Instance.new("Part"))
			shrine.Name = "Shrine"
			shrine.Size = Vector3.new(4, 4, 4)
			shrine.CFrame = CFrame.new(0, 9, gz + 26)
			shrine.Transparency = 1
			shrine.CanCollide, shrine.CanQuery, shrine.CanTouch = false, false, false
			shrine.Parent = g
			local pp = Instance.new("ProximityPrompt")
			pp.Name = "FightPrompt"
			pp.ActionText = "FIGHT"
			pp.ObjectText = b.Name
			pp.KeyboardKeyCode = Enum.KeyCode.E
			pp.HoldDuration = 0.25
			pp.MaxActivationDistance = 18
			pp.RequiresLineOfSight = false
			pp.Parent = shrine
			-- THE REMATCH SPOT (owner 2026-10-29: "if u didn't beat it it should be in the middle and if u did it should
			-- be off to the side" - "the new shrine is on the side inside of the things"): the first CLEAR spot beside
			-- the path - nothing standing in a 18x22x18 box there. BossClient moves YOUR shrine there once you've
			-- beaten it; this second anchor + prompt is the one you use then (the middle one is hidden for you)
			local side = 0
			do
				local op = OverlapParams.new()
				op.FilterType = Enum.RaycastFilterType.Exclude
				op.FilterDescendantsInstances = { g }
				for _, x in ipairs({ -34, 34, -46, 46, -58, 58, -70, 70, -82, 82 }) do
					local clear = true
					for _, hit in
						ipairs(workspace:GetPartBoundsInBox(CFrame.new(x, 12, gz + 26), Vector3.new(18, 22, 18), op))
					do
						if hit.Transparency < 1 and hit.Position.Y - hit.Size.Y / 2 > 1.5 then -- (the floor doesn't count)
							clear = false
							break
						end
					end
					if clear then
						side = x
						break
					end
				end
				if side == 0 then
					side = -46
				end
			end
			g:SetAttribute("SideX", side)
			local shrineSide = shrine:Clone()
			shrineSide.Name = "ShrineSide"
			shrineSide.CFrame = CFrame.new(side, 9, gz + 26)
			shrineSide.FightPrompt.Name = "FightPromptSide"
			shrineSide.Parent = g
			g.Parent = gateFolder
			Boss[key] = {
				Cfg = b,
				Center = center,
				GateZ = gz,
				Stage = st,
				Circle = circle,
				Prompt = pp,
				SidePrompt = shrineSide.FightPromptSide,
			}
		end
	end
	arenaFolder.Parent = workspace
	gateFolder.Parent = workspace

	-- THE BOSS RIGS (owner: "proper rig + real animations"): each boss's meshes (one per bone - BossRigData, made with
	-- tools/claude_design/bosses) are made here at runtime and put in ReplicatedStorage.BossRigs.<Key> for every
	-- player's game to clone and animate (BossClient). Nothing in the place file.
	task.spawn(function()
		local okData, RigData = pcall(require, ReplicatedStorage:WaitForChild("BossRigData"))
		if not okData then
			return
		end
		local AssetService = game:GetService("AssetService")
		local rigs = Instance.new("Folder")
		rigs.Name = "BossRigs"
		for key, rd in pairs(RigData) do
			local m = Instance.new("Model")
			m.Name = key
			local okAll = true
			local left = #rd.Parts
			for _, spec in ipairs(rd.Parts) do
				task.spawn(function() -- (all at once: ~1 s each, one after another took half a minute)
					-- (the stall-recipe template if it's in the place, else the old runtime mesh)
					local tmpl = SHMeshes.get("Boss_" .. key, spec.Name)
					local ok, mp = true, tmpl
					if not tmpl then
						ok, mp = pcall(function()
							return AssetService:CreateMeshPartAsync(Content.fromUri(spec.Mesh))
						end)
					end
					if ok and mp then
						mp.Name = spec.Name
						mp.TextureID = spec.Tex
						mp.Anchored, mp.CanCollide, mp.CanQuery, mp.CanTouch = true, false, false, false
						mp.Material = spec.Glow and Enum.Material.Neon or Enum.Material.SmoothPlastic
						mp.Color = Color3.new(1, 1, 1)
						mp.CastShadow = not spec.Glow
						mp.Parent = m
					else
						okAll = false
						warn("[BossFights] boss mesh didn't load: " .. spec.Name .. " " .. tostring(mp))
					end
					left -= 1
				end)
			end
			local t0 = os.clock()
			while left > 0 and os.clock() - t0 < 30 do
				task.wait(0.1)
			end
			m:SetAttribute("Complete", okAll)
			m.Parent = rigs
		end
		rigs.Parent = ReplicatedStorage
	end)

	-- ---------------------------------------------------------------- fights
	local fighterOf = {} -- [plr] = fight
	local bossPos, runHazard, cloneSpots
	local function petsOf(plr)
		local out = {}
		local ok, shown = pcall(function()
			return (Ctx.PensApi.penPets and Ctx.PensApi.penPets(plr)) or {}
		end)
		if ok and shown then
			table.sort(shown, function(a, b)
				return (a.Income or 0) > (b.Income or 0)
			end)
			for i = 1, math.min(3, #shown) do
				local e = shown[i]
				table.insert(out, {
					Name = e.Pet.Name,
					Step = Config.RarityOrder[e.Def.Rarity] or 1,
					KOUntil = 0,
				})
			end
		end
		return out
	end
	local function send(F, ...)
		for plr in pairs(F.Players) do
			if plr.Parent then
				BossEvent:FireClient(plr, ...)
			end
		end
	end
	local function state(F)
		local list = {}
		for plr, f in pairs(F.Players) do
			table.insert(list, { Name = plr.DisplayName, UserId = plr.UserId, Dmg = math.floor(f.Dmg), KO = f.KO })
		end
		table.sort(list, function(a, b)
			return a.Dmg > b.Dmg
		end)
		return {
			HP = math.max(0, F.HP),
			MaxHP = F.MaxHP,
			Phase = F.Phase,
			EndsAt = F.EndsAt,
			Fighters = list,
			StunUntil = F.StunUntil,
			Pos = F.Pos,
		}
	end
	local function putIn(F, plr)
		local r = rootOf(plr)
		if not r then
			return
		end
		local B = Boss[F.Key]
		local n = 0
		for _ in pairs(F.Players) do
			n += 1
		end
		local a = n * 0.9
		local spot = B.Center + Vector3.new(math.sin(a) * BF.ArenaRadius * 0.6, 4, math.cos(a) * BF.ArenaRadius * 0.6)
		plr:SetAttribute("ACGrace", now() + 4)
		plr.Character:PivotTo(CFrame.lookAt(spot, Vector3.new(B.Center.X, spot.Y, B.Center.Z)))
		plr:SetAttribute("InBoss", F.Key)
		-- (owner: "if u reset it doesn't end the boss battle": dying / resetting in the arena = knocked out, right away)
		local hum = plr.Character:FindFirstChildOfClass("Humanoid")
		if hum then
			hum.Died:Once(function()
				if fighterOf[plr] == F and API.knockOut then
					API.knockOut(F, plr)
				end
			end)
		end
		if Ctx.applyStats then
			Ctx.applyStats(plr) -- (InBoss caps your walk speed: dodging has to mean something - speedFor)
		end
		task.delay(0.3, function()
			local f = F.Players[plr]
			if f then
				BossEvent:FireClient(plr, "Pets", f.Pets)
			end
		end)
	end
	local function takeOut(F, plr, won)
		local B = Boss[F.Key]
		F.Players[plr] = nil
		fighterOf[plr] = nil
		if not plr.Parent then
			return
		end
		plr:SetAttribute("InBoss", nil)
		if Ctx.applyStats then
			Ctx.applyStats(plr)
		end
		local r = rootOf(plr)
		if r then
			-- (owner 2026-10-29: "can u show the gate animation after u win and return back there": won or lost, you
			-- come back IN FRONT of the gate, facing it - a first win, it crumbles right in front of you - BossClient)
			local z = B.GateZ + 60 -- (in front of the shrine, not on it - on it you were straight back in another fight)
			plr:SetAttribute("ACGrace", now() + 4)
			plr.Character:PivotTo(CFrame.lookAt(Vector3.new(0, 5, z), Vector3.new(0, 5, z - 10)))
		end
	end
	local function knockOut(F, plr)
		local f = F.Players[plr]
		if not f or f.KO then
			return
		end
		f.KO = true
		BossEvent:FireClient(plr, "KO")
		-- (owner 2026-10-29: "when u die in the boss fight u dont die u just like get back up": the last hit's 1.1 s
		-- tumble ended and you stood up again before being sent out. Now you go limp and STAY down until you're out)
		Ctx.FxEvent:FireClient(plr, "Ragdoll", Vector3.new(0, 12, 0), 2.6, false)
		send(F, "State", state(F))
		task.delay(2.2, function()
			if fighterOf[plr] == F then
				notify(plr, "💫 Knocked out! Come back stronger - nothing you banked is lost.", "warn")
				-- (KO'd fighters who did damage still share a win: they stay on the list, but out of the arena)
				F.Out[plr] = F.Players[plr]
				takeOut(F, plr, false)
				BossEvent:FireClient(plr, "Left") -- (their boss screen closes: "End" only goes to who's still in)
			end
		end)
	end
	API.knockOut = knockOut
	-- HIGH PING (owner 2026-10-29: "people with high ping its hard for them to beat the boss"): the server sees a
	-- laggy player where they WERE - a dodge on their screen still gets hit there, a swing in reach there falls short.
	-- Past ~100 ms: less damage taken (up to -40%) and a longer reach (up to +8 studs), scaled by their real ping
	local function lagOf(plr)
		local ok, p = pcall(plr.GetNetworkPing, plr)
		return ok and math.clamp((p or 0) - 0.1, 0, 0.3) or 0 -- (0 .. 0.3 s past the first 100 ms)
	end
	-- element (optional): the attack's Config Element ("Lava"...) - armor with a matching Resist cuts it more
	local function hurt(F, plr, dmg, from, element)
		local f = F.Players[plr]
		if not f or f.KO or plr:GetAttribute("God") then
			return
		end
		if now() < (f.Immune or 0) then
			return
		end
		-- (your ARMOR cuts it too - Config.Gear, the Volcano pilot)
		-- (+ its stage resist vs that attack's element, e.g. Volcano armor vs Lava; the total cut is capped)
		local cut = Ctx.Gear and Ctx.Gear.damageCut(plr, element) or 0
		dmg = math.max(1, math.floor(dmg * (1 - lagOf(plr) * 4 / 3) * (1 - cut) + 0.5)) -- (-40% at 0.3 s of extra lag)
		f.Immune = now() + 0.6
		f.HP -= dmg
		-- one of your pets is knocked out for a few seconds too
		for _, p in ipairs(f.Pets) do
			if p.KOUntil < now() and math.random() < 0.5 then
				p.KOUntil = now() + 6
				break
			end
		end
		local r = rootOf(plr)
		local away = r and ((r.Position - (from or F.Center)) * Vector3.new(1, 0, 1)) or Vector3.zero
		away = away.Magnitude > 0.1 and away.Unit or Vector3.new(0, 0, 1)
		plr:SetAttribute("ACGrace", math.max(plr:GetAttribute("ACGrace") or 0, now() + 2))
		Ctx.FxEvent:FireClient(plr, "Ragdoll", away * 34 + Vector3.new(0, 30, 0), 1.1, true)
		BossEvent:FireClient(plr, "Hurt", math.max(0, f.HP), dmg, f.Pets)
		if f.HP <= 0 then
			knockOut(F, plr)
		end
	end

	-- where the hits land: each attack's shape, checked when it lands
	local function flat(v)
		return Vector3.new(v.X, 0, v.Z)
	end
	-- wait s seconds, but stop at once if the fight's over (the killing blow ends it NOW, not after the wind-up)
	local function sleep(F, s)
		local t1 = os.clock() + s
		while os.clock() < t1 and not F.Over do
			task.wait(math.min(0.1, t1 - os.clock()))
		end
	end
	-- the boss's HP hit 0: the fight ends right away (runFight sees F.Over and plays the win)
	local function checkDead(F)
		if F.HP <= 0 then
			F.Over = true
		end
	end
	local function onGround(r, F)
		return r.Position.Y - F.Center.Y < 6.5 -- (jumping over a shockwave works)
	end

	-- THE BOSS WALKS (owner: "the guardian is just too stiff"): between attacks it stomps toward the nearest fighter;
	-- its attacks come from wherever it stands. F.Move = { From, To, T0, Dur } (the clients play the same walk)
	bossPos = function(F)
		local m = F.Move
		if not m then
			return F.Pos
		end
		local u = math.clamp((now() - m.T0) / m.Dur, 0, 1)
		return m.From:Lerp(m.To, u)
	end
	local function walk(F, secs)
		local from = bossPos(F)
		local best, bd = nil, math.huge
		for plr, f in pairs(F.Players) do
			local r = not f.KO and rootOf(plr)
			if r then
				local d = flat(r.Position - from).Magnitude
				if d < bd then
					best, bd = r, d
				end
			end
		end
		local to = from
		if best and bd > 16 then
			local dir = flat(best.Position - from).Unit
			to = from + dir * math.min(bd - 14, (BF.BossWalk or 14) * secs)
			-- (stays well inside the arena)
			local off = flat(to - F.Center)
			local lim = math.min(BF.ArenaRadius - 16, (F.Inner or math.huge) - 10) -- (the Shadow King's arena shrinks)
			if off.Magnitude > lim then
				to = F.Center + off.Unit * lim
			end
			to = Vector3.new(to.X, F.Center.Y, to.Z)
		end
		F.Move = { From = from, To = to, T0 = now(), Dur = math.max(secs, 0.1) }
		send(F, "Move", from, to, F.Move.T0, F.Move.Dur)
		sleep(F, secs)
		F.Pos = to
		F.Move = nil
	end

	local function startAttack(F, key)
		local B = Boss[F.Key]
		-- (Charge = the phase-3 disaster's run across the arena: not one of the guardian's own moves)
		local A = B.Cfg.Attacks[key] or (key == "Charge" and { Name = "CHARGE", Windup = 1.2, Damage = 30 })
		if not A then
			return 0.5
		end
		local mult = F.Phase == 1 and 1 or F.Phase == 2 and 1.15 or 1.3
		local t0 = now()
		local wind = A.Windup / mult
		F.Pos = bossPos(F)
		local data = { Wind = wind, Origin = F.Pos }
		local live = {}
		for plr, f in pairs(F.Players) do
			if not f.KO and rootOf(plr) then
				table.insert(live, plr)
			end
		end
		if #live == 0 then
			return 0.5
		end
		if key == "MeteorRain" then
			local spots = {}
			for _, plr in ipairs(live) do
				table.insert(spots, flat(rootOf(plr).Position - F.Center))
			end
			while #spots < A.Count + F.Phase do
				local a, d = math.random() * math.pi * 2, math.random() * (BF.ArenaRadius - 8)
				table.insert(spots, Vector3.new(math.cos(a) * d, 0, math.sin(a) * d))
			end
			data.Spots, data.Radius = spots, A.Radius
		elseif key == "FlameSweep" then
			local target = live[math.random(1, #live)]
			local dir = flat(rootOf(target).Position - F.Pos)
			data.Dir = dir.Magnitude > 0.1 and dir.Unit or Vector3.new(0, 0, 1)
			data.Length, data.Angle = A.Length, A.Angle
			F.Face = data.Dir
		elseif key == "Eruption" then
			local off = math.random() * math.pi * 2
			data.Angles = {}
			for i = 1, A.Lines + (F.Phase - 2) do
				table.insert(data.Angles, off + (i / (A.Lines + (F.Phase - 2))) * math.pi * 2)
			end
			data.Width = A.Width
		elseif key == "LeapSlam" then
			-- it lands where its target is standing NOW (the shadow shows it - move!)
			local target = live[math.random(1, #live)]
			local p = flat(rootOf(target).Position - F.Center)
			local lim = BF.ArenaRadius - 14
			if p.Magnitude > lim then
				p = p.Unit * lim
			end
			data.Land = F.Center + p
			data.Radius = A.Radius
		elseif key == "FangStrike" then
			-- THE SERPENT lunges along the ground in a straight line at its target, on past where they stand (sidestep!)
			local target = live[math.random(1, #live)]
			local dir = flat(rootOf(target).Position - F.Pos)
			dir = dir.Magnitude > 0.1 and dir.Unit or F.Face
			local lim = BF.ArenaRadius - 14
			local stop = flat(rootOf(target).Position - F.Center) + dir * 14
			if stop.Magnitude > lim then
				stop = stop.Unit * lim
			end
			data.From, data.To = F.Pos, F.Center + stop
			data.Dir, data.Width, data.Dash = dir, A.Width, A.Dash or 0.3
			F.Face = dir
		elseif key == "PoisonSpit" then
			-- glowing pools at everyone's feet (+ spares round the arena) that stay a while
			local spots = {}
			for _, plr in ipairs(live) do
				table.insert(spots, flat(rootOf(plr).Position - F.Center))
			end
			while #spots < A.Count + F.Phase do
				local a, d = math.random() * math.pi * 2, math.random() * (BF.ArenaRadius - 8)
				table.insert(spots, Vector3.new(math.cos(a) * d, 0, math.sin(a) * d))
			end
			data.Spots, data.Radius, data.Linger = spots, A.Radius, A.Linger
		elseif key == "Burrow" or key == "ShadowHands" then
			data.Speed, data.Follow, data.Lock, data.Radius = A.Speed, A.Follow, A.Lock, A.Radius
		elseif key == "Constrict" then
			-- its body rings ONE player; the gap opens on the side away from the boss... or anywhere
			local target = live[math.random(1, #live)]
			data.Traps = {
				{
					C = flat(rootOf(target).Position - F.Center),
					R0 = A.R0,
					R1 = A.R1,
					Gap = math.random() * math.pi * 2,
				},
			}
			data.Live, data.GapW, data.GapClose = A.Squeeze, math.rad(A.Gap), A.GapClose
		elseif key == "CrystalPrison" then
			-- a cage round each player (up to 3), each with its own gap
			data.Traps = {}
			for i = 1, math.min(3, #live) do
				table.insert(data.Traps, {
					C = flat(rootOf(live[i]).Position - F.Center),
					R0 = A.Radius,
					R1 = A.Radius,
					Gap = math.random() * math.pi * 2,
				})
			end
			data.Live, data.GapW, data.GapClose = A.Live, math.rad(A.Gap), A.GapClose
		elseif key == "MirrorShards" then
			-- shards fired out from it in a spread (one straight at each player), bouncing off the arena's edge
			data.Shots = {}
			local o = flat(F.Pos - F.Center)
			for _, plr in ipairs(live) do
				local v = flat(rootOf(plr).Position - F.Pos)
				table.insert(data.Shots, { P = o, D = v.Magnitude > 0.1 and v.Unit or Vector3.new(1, 0, 0) })
			end
			local a0 = math.random() * math.pi * 2
			local n = A.Shots + F.Phase - 1
			for i = 1, n do
				local a = a0 + (i / n) * math.pi * 2
				table.insert(data.Shots, { P = o, D = Vector3.new(math.cos(a), 0, math.sin(a)) })
			end
			data.Speed, data.Life, data.R = A.Speed, A.Life, BF.ArenaRadius + 2
		elseif key == "CrystalTremor" then
			-- the safe (white) tiles: one a tile or two away from each player + a few more anywhere
			local T = A.Tile
			local lim = BF.ArenaRadius - T / 2
			local safe, seen = {}, {}
			local function add(i, j)
				local q = Vector3.new(i * T, 0, j * T)
				local id = i .. "," .. j
				if q.Magnitude <= lim and not seen[id] then
					seen[id] = true
					table.insert(safe, q)
					return true
				end
				return false
			end
			for _, plr in ipairs(live) do
				local v = flat(rootOf(plr).Position - F.Center)
				local ci, cj = math.floor(v.X / T + 0.5), math.floor(v.Z / T + 0.5)
				for _ = 1, 12 do
					local di, dj = math.random(-2, 2), math.random(-2, 2)
					if (di ~= 0 or dj ~= 0) and add(ci + di, cj + dj) then
						break
					end
				end
			end
			local n = 0
			for _ = 1, 60 do
				if n >= A.Extra then
					break
				end
				local m = math.floor(lim / T)
				if add(math.random(-m, m), math.random(-m, m)) then
					n += 1
				end
			end
			data.Tile, data.Safe = T, safe
		elseif key == "PrismLaser" then
			-- the beam starts just to one side of its target and SWEEPS through them: run round ahead of it
			local target = live[math.random(1, #live)]
			local v = flat(rootOf(target).Position - F.Pos)
			local a0 = math.atan2(v.Z, v.X)
			local sign = math.random() < 0.5 and -1 or 1
			data.Start, data.Sign = a0 - sign * math.rad(35), sign
			data.Arc, data.Sweep, data.Length, data.Width = math.rad(A.Arc), A.Sweep, A.Length, A.Width
			data.Beams = F.Phase >= 2 and 2 or 1 -- (phase 2: it splits in two - the 2nd beam opposite)
		elseif key == "Darkness" then
			data.Dur, data.Radius, data.Warn = A.Dur, A.Radius, A.Warn
			data.Strikes = A.Strikes + F.Phase - 1
		elseif key == "CrownBlades" then
			data.Origins = { F.Pos }
			for _, c in ipairs(F.Clones or {}) do
				table.insert(data.Origins, c)
			end
			data.Blades, data.CloneBlades = A.Blades + F.Phase - 1, 2
			data.Spin = A.Spin * (math.random() < 0.5 and -1 or 1)
			data.Speed, data.A0 = A.Speed, math.random() * math.pi * 2
			data.Dur = (BF.ArenaRadius + 4 - 6) / A.Speed
		elseif key == "VoidSlam" then
			-- it vanishes and reappears in the MIDDLE of the arena (the clones each at a new spot of their own)
			data.Land, data.Radius = F.Center, A.Radius
			data.Pull, data.PullSpeed = A.Pull, A.PullSpeed
			for _, plr in ipairs(live) do -- (the pull drags you: the anti-cheat knows)
				plr:SetAttribute("ACGrace", math.max(plr:GetAttribute("ACGrace") or 0, now() + wind + 1))
			end
			if F.Clones then
				F.Clones = cloneSpots(F)
				data.Clones, data.CloneRadius = F.Clones, A.CloneRadius
			end
		elseif key == "Charge" then
			-- (phase 3: its disaster charges across the arena along a lane through a player)
			local target = live[math.random(1, #live)]
			local p = flat(rootOf(target).Position - F.Center)
			local a = math.random() * math.pi
			local dir = Vector3.new(math.cos(a), 0, math.sin(a))
			data.Point, data.Dir, data.Width = p, dir, 14
		end
		send(F, "Attack", key, t0, data)
		if data.Traps then
			-- THE TRAPS (Constrict / Crystal Prison): the walls are live for the last data.Live s of the wind-up - touch
			-- one (anywhere but the open gap) = hit; then at the hit, anyone still inside = hit
			sleep(F, math.max(0, wind - data.Live))
			local hitSet = {}
			local tA, tB = now(), t0 + wind
			while now() < tB and not F.Over do
				local u = math.clamp((now() - tA) / math.max(tB - tA, 0.01), 0, 1)
				local gapOpen = now() < tB - data.GapClose
				for _, tr in ipairs(data.Traps) do
					local r = tr.R0 + (tr.R1 - tr.R0) * u
					for _, plr in ipairs(live) do
						local rt = rootOf(plr)
						if rt and not hitSet[plr] then
							local v = flat(rt.Position - F.Center) - tr.C
							local d = v.Magnitude
							local inGap = false
							if gapOpen and d > 0.1 then
								local da = math.atan2(v.Z, v.X) - tr.Gap
								da = (da + math.pi) % (math.pi * 2) - math.pi
								inGap = math.abs(da) < data.GapW / 2
							end
							if math.abs(d - r) < 2.2 and not inGap then
								hitSet[plr] = true
								hurt(F, plr, A.Damage, F.Center + tr.C, A.Element)
							end
						end
					end
				end
				task.wait(0.03)
			end
		else
			sleep(F, wind)
		end
		if F.Over then
			return 0
		end
		-- THE HIT
		local hitAt = now()
		if key == "LavaSlam" then
			-- a shockwave ring rolls out from the boss: jump over it as it passes
			local hitSet = {}
			local dur = 0.75
			while now() - hitAt < dur and not F.Over do
				local rad = 6 + (BF.ArenaRadius + 4) * ((now() - hitAt) / dur)
				for _, plr in ipairs(live) do
					local r = rootOf(plr)
					if r and not hitSet[plr] then
						local d = flat(r.Position - F.Pos).Magnitude
						if math.abs(d - rad) < 4.5 and onGround(r, F) then
							hitSet[plr] = true
							hurt(F, plr, A.Damage, F.Pos, A.Element)
						end
					end
				end
				task.wait(0.03)
			end
		elseif key == "MeteorRain" then
			for _, s in ipairs(data.Spots) do
				for _, plr in ipairs(live) do
					local r = rootOf(plr)
					if r and flat(r.Position - F.Center - s).Magnitude < data.Radius + 1.5 then
						hurt(F, plr, A.Damage, F.Center + s, A.Element)
					end
				end
			end
		elseif key == "FlameSweep" then
			for _, plr in ipairs(live) do
				local r = rootOf(plr)
				if r then
					local v = flat(r.Position - F.Pos)
					local ang = math.deg(math.acos(math.clamp(v.Unit:Dot(data.Dir), -1, 1)))
					if v.Magnitude < data.Length and ang < data.Angle / 2 then
						hurt(F, plr, A.Damage, F.Pos, A.Element)
					end
				end
			end
		elseif key == "Eruption" then
			for _, plr in ipairs(live) do
				local r = rootOf(plr)
				if r then
					local v = flat(r.Position - F.Pos)
					for _, a in ipairs(data.Angles) do
						local dir = Vector3.new(math.cos(a), 0, math.sin(a))
						local along = v:Dot(dir)
						local side = (v - dir * along).Magnitude
						if along > 0 and side < data.Width / 2 + 1 then
							hurt(F, plr, A.Damage, F.Pos, A.Element)
							break
						end
					end
				end
			end
		elseif key == "LeapSlam" then
			F.Pos = data.Land
			for _, plr in ipairs(live) do
				local r = rootOf(plr)
				if r and flat(r.Position - data.Land).Magnitude < data.Radius + 1.5 then
					hurt(F, plr, A.Damage, data.Land, A.Element)
				end
			end
		elseif key == "FangStrike" then
			-- it slides down the lane: whoever is in the lane between where it started and where it is now is hit
			local hitSet = {}
			local from, to = data.From, data.To
			local len = flat(to - from).Magnitude
			while not F.Over do
				local u = math.clamp((now() - hitAt) / data.Dash, 0, 1)
				for _, plr in ipairs(live) do
					local r = rootOf(plr)
					if r and not hitSet[plr] then
						local v = flat(r.Position - from)
						local along = v:Dot(data.Dir)
						local side = (v - data.Dir * along).Magnitude
						if along > -4 and along < len * u + 6 and side < data.Width / 2 + 1 then
							hitSet[plr] = true
							hurt(F, plr, A.Damage, from:Lerp(to, u), A.Element)
						end
					end
				end
				if u >= 1 then
					break
				end
				task.wait(0.03)
			end
			F.Pos = to
		elseif key == "PoisonSpit" then
			-- the splash, then the pools STAY: anyone standing in one is stung every 0.5 s while they last
			local pools = {}
			for _, s in ipairs(data.Spots) do
				table.insert(pools, F.Center + s)
				for _, plr in ipairs(live) do
					local r = rootOf(plr)
					if r and flat(r.Position - F.Center - s).Magnitude < data.Radius + 1.5 then
						hurt(F, plr, A.Damage, F.Center + s, A.Element)
					end
				end
			end
			task.spawn(function()
				local t1 = now() + (data.Linger or 4)
				while now() < t1 and not F.Over do
					task.wait(0.5)
					for plr, f in pairs(F.Players) do
						local r = not f.KO and rootOf(plr)
						if r and onGround(r, F) then
							for _, c in ipairs(pools) do
								if flat(r.Position - c).Magnitude < data.Radius then
									hurt(F, plr, A.Tick or 10, c, A.Element)
									break
								end
							end
						end
					end
				end
			end)
		elseif key == "Constrict" or key == "CrystalPrison" then
			-- the crush / the shatter: anyone still inside a ring
			for _, tr in ipairs(data.Traps) do
				for _, plr in ipairs(live) do
					local r = rootOf(plr)
					if r and (flat(r.Position - F.Center) - tr.C).Magnitude < tr.R1 + 1 then
						hurt(F, plr, A.Damage, F.Center + tr.C, A.Element)
					end
				end
			end
		elseif key == "Burrow" or key == "ShadowHands" then
			-- THE TRACKERS: the Serpent's bulge follows ONE player; a hand's shadow follows EACH player. They move at
			-- data.Speed for data.Follow s (every screen sees them - "Track"), stop ("TrackLock"), then strike there.
			local trackers = {}
			if key == "Burrow" then
				F.Burrowed = true -- (underground: bats can't reach it)
				table.insert(trackers, { Who = live[math.random(1, #live)], P = flat(F.Pos) })
			else
				for _, plr in ipairs(live) do
					table.insert(trackers, { Who = plr, P = flat(rootOf(plr).Position) })
				end
			end
			local last = now()
			while now() - hitAt < data.Follow and not F.Over do
				task.wait(0.1)
				local dt = now() - last
				last = now()
				local list = {}
				for _, tk in ipairs(trackers) do
					local r = rootOf(tk.Who)
					if r then
						local v = flat(r.Position) - tk.P
						local step = math.min(v.Magnitude, data.Speed * dt)
						if step > 0.01 then
							tk.P += v.Unit * step
						end
					end
					table.insert(list, tk.P)
				end
				send(F, "Track", list)
			end
			local spots = {}
			for _, tk in ipairs(trackers) do
				table.insert(spots, tk.P)
			end
			send(F, "TrackLock", spots, now() + data.Lock, data.Radius)
			task.wait(data.Lock)
			F.Burrowed = nil
			if F.Over then
				return 0
			end
			for _, sp in ipairs(spots) do
				for _, plr in ipairs(live) do
					local r = rootOf(plr)
					if r and flat(r.Position - sp).Magnitude < data.Radius + 1.5 then
						hurt(F, plr, A.Damage, sp + Vector3.new(0, F.Center.Y, 0), A.Element)
					end
				end
			end
			if key == "Burrow" then
				F.Pos = Vector3.new(spots[1].X, F.Center.Y, spots[1].Z) -- (it bursts up there)
				local off = flat(F.Pos - F.Center)
				local lim = BF.ArenaRadius - 14
				if off.Magnitude > lim then
					F.Pos = F.Center + off.Unit * lim
				end
			end
		elseif key == "MirrorShards" then
			-- the shards fly + bounce for data.Life s (Config.BossBounce - the same path on every screen): one hit each
			local hitSet = {}
			while not F.Over do
				local t = now() - hitAt
				for _, sh in ipairs(data.Shots) do
					local q = F.Center + Config.BossBounce(sh.P, sh.D, data.Speed * t, data.R)
					for _, plr in ipairs(live) do
						local r = rootOf(plr)
						if r and not hitSet[plr] and flat(r.Position - q).Magnitude < 3.2 then
							hitSet[plr] = true
							hurt(F, plr, A.Damage, q, A.Element)
						end
					end
				end
				if t >= data.Life then
					break
				end
				task.wait(0.03)
			end
		elseif key == "CrystalTremor" then
			-- the red tiles shatter: anyone not standing on a white one is hit (jumping doesn't save you)
			local half = data.Tile / 2 + 0.5
			for _, plr in ipairs(live) do
				local r = rootOf(plr)
				if r then
					local v = flat(r.Position - F.Center)
					local safe = false
					for _, q in ipairs(data.Safe) do
						if math.abs(v.X - q.X) <= half and math.abs(v.Z - q.Z) <= half then
							safe = true
							break
						end
					end
					if not safe then
						hurt(F, plr, A.Damage, F.Pos, A.Element)
					end
				end
			end
		elseif key == "PrismLaser" then
			-- the beam (or two) sweeps round: whoever it crosses is hit once
			local hitSet = {}
			while not F.Over do
				local u = math.clamp((now() - hitAt) / data.Sweep, 0, 1)
				local ang = data.Start + data.Sign * data.Arc * u
				for b = 0, data.Beams - 1 do
					local dir = Vector3.new(math.cos(ang + b * math.pi), 0, math.sin(ang + b * math.pi))
					for _, plr in ipairs(live) do
						local r = rootOf(plr)
						if r and not hitSet[plr] then
							local v = flat(r.Position - F.Pos)
							local along = v:Dot(dir)
							if
								along > 3
								and along < data.Length
								and (v - dir * along).Magnitude < data.Width / 2 + 1
							then
								hitSet[plr] = true
								hurt(F, plr, A.Damage, F.Pos, A.Element)
							end
						end
					end
				end
				if u >= 1 then
					break
				end
				task.wait(0.03)
			end
		elseif key == "Darkness" then
			-- in the dark it strikes again and again where people stand (each strike glows Warn s before it lands)
			local gap = data.Dur / data.Strikes
			for _ = 1, data.Strikes do
				if F.Over then
					break
				end
				local pool = {}
				for plr, f in pairs(F.Players) do
					if not f.KO and rootOf(plr) then
						table.insert(pool, plr)
					end
				end
				if #pool > 0 then
					local who = pool[math.random(1, #pool)]
					local a = math.random() * math.pi * 2
					local spot = flat(rootOf(who).Position - F.Center)
						+ Vector3.new(math.cos(a), 0, math.sin(a)) * math.random() * 3
					send(F, "Strike", spot, now() + data.Warn, data.Radius)
					task.delay(data.Warn, function()
						if F.Over then
							return
						end
						for plr, f in pairs(F.Players) do
							local r = not f.KO and rootOf(plr)
							if r and flat(r.Position - F.Center - spot).Magnitude < data.Radius + 1 then
								hurt(F, plr, A.Damage, F.Center + spot, A.Element)
							end
						end
					end)
				end
				task.wait(gap)
			end
			task.wait(data.Warn)
		elseif key == "CrownBlades" then
			-- spinning blades orbit outward from it (and from each clone): one hit per person
			local hitSet = {}
			while not F.Over do
				local t = now() - hitAt
				local u = math.clamp(t / data.Dur, 0, 1)
				local rad = 6 + data.Speed * t
				for o, origin in ipairs(data.Origins) do
					local n = o == 1 and data.Blades or data.CloneBlades
					for i = 1, n do
						local a = data.A0 + o + (i / n) * math.pi * 2 + data.Spin * t
						local bp = origin + Vector3.new(math.cos(a) * rad, 0, math.sin(a) * rad)
						for _, plr in ipairs(live) do
							local r = rootOf(plr)
							if r and not hitSet[plr] and flat(r.Position - bp).Magnitude < 4.5 then
								hitSet[plr] = true
								hurt(F, plr, A.Damage, bp, A.Element)
							end
						end
					end
				end
				if u >= 1 then
					break
				end
				task.wait(0.03)
			end
		elseif key == "VoidSlam" then
			F.Pos = data.Land
			for _, plr in ipairs(live) do
				local r = rootOf(plr)
				if r then
					local p = flat(r.Position)
					if flat(p - data.Land).Magnitude < data.Radius + 1.5 then
						hurt(F, plr, A.Damage, data.Land, A.Element)
					else
						for _, c in ipairs(data.Clones or {}) do
							if flat(p - c).Magnitude < data.CloneRadius + 1.5 then
								hurt(F, plr, A.Damage, c, A.Element)
								break
							end
						end
					end
				end
			end
		elseif key == "Charge" then
			for _, plr in ipairs(live) do
				local r = rootOf(plr)
				if r then
					local v = flat(r.Position - F.Center) - data.Point
					local side = (v - data.Dir * v:Dot(data.Dir)).Magnitude
					if side < data.Width / 2 + 1 then
						hurt(F, plr, 30, F.Center + data.Point)
					end
				end
			end
		end
		-- STUNNED: the hit window
		local stun = A.Stun
		if stun then
			F.StunUntil = now() + stun
			send(F, "Stun", F.StunUntil)
			send(F, "State", state(F))
			-- pets dash in while it's stunned
			while now() < F.StunUntil and not F.Over do
				for plr, f in pairs(F.Players) do
					if not f.KO then
						local total = 0
						for _, p in ipairs(f.Pets) do
							if p.KOUntil < now() then
								total += BF.PetHit * (1 + 0.6 * (p.Step - 1))
							end
						end
						local charm, charmV = nil, 0
						if Ctx.Gear then
							charm, charmV = Ctx.Gear.charm(plr)
						end
						if charm == "PetDmg" then -- (the Coal Charm)
							total *= 1 + charmV
						end
						if total > 0 then
							F.HP -= total
							f.Dmg += total
							checkDead(F)
							send(F, "PetHit", plr.UserId, math.floor(total))
						end
					end
				end
				send(F, "State", state(F))
				task.wait(0.5)
			end
			return 0.4
		end
		return 0.9 / mult
	end

	-- THE SHADOW CLONES (the Shadow King, phase 2+): where they stand - spread round the arena
	cloneSpots = function(F)
		local out = {}
		local n = Boss[F.Key].Cfg.Clones or 2
		local a0 = math.random() * math.pi * 2
		local lim = math.min(BF.ArenaRadius - 18, (F.Inner or math.huge) - 10)
		for i = 1, n do
			local a = a0 + (i / (n + 1)) * math.pi * 2
			local d = lim * (0.6 + math.random() * 0.4)
			table.insert(out, F.Center + Vector3.new(math.cos(a) * d, 0, math.sin(a) * d))
		end
		return out
	end
	-- THE HAZARDS (Cfg.Hazard, from its Phase on, running beside the attacks):
	--  Flood (the Serpent): the swamp floods the outer ring with poison for a while, again and again
	--  Shrink (the Shadow King): the void eats everything but the middle Radius studs, for good
	--  Pillars (the Crystal Golem): the rim's crystal pillars fire shards at people (circles, Warn s to move)
	local function stingOutside(F, inner, dmg)
		for plr, f in pairs(F.Players) do
			local r = not f.KO and rootOf(plr)
			if r and onGround(r, F) then
				local off = flat(r.Position - F.Center)
				if off.Magnitude > inner and off.Magnitude > 0.1 then
					hurt(F, plr, dmg, F.Center + off.Unit * (BF.ArenaRadius + 30)) -- (pushed back inward)
				end
			end
		end
	end
	runHazard = function(F)
		local H = Boss[F.Key].Cfg.Hazard
		task.wait(2.4) -- (after its roar)
		if H.Kind == "Flood" then
			local inner = BF.ArenaRadius + 3 - H.Width -- (you can walk to ~3 past ArenaRadius: the wall's at +4)
			while not F.Over do
				local t0 = now() + H.Warn
				local t1 = t0 + H.Dur
				send(F, "Flood", inner, t0, t1)
				task.wait(H.Warn)
				while now() < t1 and not F.Over do
					stingOutside(F, inner, H.Tick)
					task.wait(0.5)
				end
				task.wait(math.max(1, H.Every - H.Dur - H.Warn))
			end
		elseif H.Kind == "Shrink" then
			send(F, "Flood", H.Radius, now() + H.Warn, now() + 1e6, "Void")
			task.wait(H.Warn)
			F.Inner = H.Radius
			if F.Clones then
				F.Clones = cloneSpots(F)
				send(F, "Clones", F.Clones)
			end
			while not F.Over do
				stingOutside(F, H.Radius, H.Tick)
				task.wait(0.5)
			end
		elseif H.Kind == "Pillars" then
			while not F.Over do
				task.wait(H.Every)
				local pool = {}
				for plr, f in pairs(F.Players) do
					if not f.KO and rootOf(plr) then
						table.insert(pool, plr)
					end
				end
				if not F.Over and #pool > 0 then
					local shots = {}
					for _ = 1, H.Shots do
						local who = pool[math.random(1, #pool)]
						local a = (math.random(1, H.Pillars) / H.Pillars) * math.pi * 2
						local R8 = BF.ArenaRadius + 8
						table.insert(shots, {
							From = F.Center + Vector3.new(math.cos(a) * R8, 26, math.sin(a) * R8),
							Spot = flat(rootOf(who).Position - F.Center),
						})
					end
					send(F, "Pillars", shots, now() + H.Warn, H.Radius)
					task.wait(H.Warn)
					for _, sh in ipairs(shots) do
						for plr, f in pairs(F.Players) do
							local r = not f.KO and rootOf(plr)
							if r and flat(r.Position - F.Center - sh.Spot).Magnitude < H.Radius + 1 then
								hurt(F, plr, H.Damage, F.Center + sh.Spot)
							end
						end
					end
				end
			end
		end
	end

	local function runFight(F)
		local B = Boss[F.Key]
		send(F, "Start", F.Key, B.Center, state(F), now())
		task.wait(B.Cfg.Intro or 3.2) -- (the intro: it rises and roars)
		local last
		local sinceStun = 0
		while not F.Over do
			-- FROZEN solid by a weapon special (Ice Hammer / Void Scythe): no new attack until it thaws
			while now() < (F.FrozenUntil or 0) and not F.Over do
				task.wait(0.1)
			end
			-- phases at 66% / 33%: it roars, gets faster, in the last one its disaster joins
			local want = F.HP <= F.MaxHP * 0.33 and 3 or F.HP <= F.MaxHP * 0.66 and 2 or 1
			if want > F.Phase then
				F.Phase = want
				F.Invuln = now() + 2.2
				send(F, "Phase", want, now())
				send(F, "State", state(F))
				local H = B.Cfg.Hazard
				if H and want >= H.Phase and not F.HazardOn then
					F.HazardOn = true
					task.spawn(runHazard, F)
				end
				if want >= 2 and B.Cfg.Clones and not F.Clones then
					F.Clones = cloneSpots(F)
					send(F, "Clones", F.Clones)
				end
				task.wait(2.4)
			end
			-- pick the next attack: its phase's moves, never the same twice, a stun one at least every 3
			local pool = {}
			for key, A in pairs(B.Cfg.Attacks) do
				if A.Phase <= F.Phase and key ~= last then
					if sinceStun < 2 or A.Stun then
						-- (Weight3: phase 3 picks it this many times as often - the Serpent spits twice as often)
						for _ = 1, (F.Phase >= 3 and A.Weight3) or 1 do
							table.insert(pool, key)
						end
					end
				end
			end
			if F.Phase >= 3 and B.Cfg.Disaster and last ~= "Charge" and math.random() < 0.35 then
				pool = { "Charge" }
			end
			if F.Force and (B.Cfg.Attacks[F.Force] or F.Force == "Charge") then -- (tests: SH_Debug "bossforce")
				pool = { F.Force }
			end
			F.Force = nil
			local key = pool[math.random(1, #pool)]
			last = key
			if key ~= "Charge" and B.Cfg.Attacks[key].Stun then
				sinceStun = 0
			else
				sinceStun += 1
			end
			local gap = startAttack(F, key)
			walk(F, gap + 0.6)
			-- over? beaten, out of time, or nobody left standing
			local anyone = false
			for _, f in pairs(F.Players) do
				if not f.KO then
					anyone = true
				end
			end
			if F.HP <= 0 or now() > F.EndsAt or not anyone then
				break
			end
		end
		F.Over = true
		local won = F.HP <= 0
		send(F, "End", won, state(F))
		local everyone = {}
		for plr, f in pairs(F.Players) do
			everyone[plr] = f
		end
		for plr, f in pairs(F.Out) do
			everyone[plr] = everyone[plr] or f
		end
		if won then
			for plr, f in pairs(everyone) do
				local d = Data[plr]
				if d and plr.Parent and f.Dmg > 0 then
					d.Bosses = type(d.Bosses) == "table" and d.Bosses or {}
					local first = not d.Bosses[F.Key]
					d.Bosses[F.Key] = true
					d.BossKills = (d.BossKills or 0) + 1
					syncAttrs(plr)
					if f.Rematch then
						-- a REMATCH win: cash (CashSecs of your income), then the cooldown
						d.BossRematch = type(d.BossRematch) == "table" and d.BossRematch or {}
						d.BossRematch[F.Key] = os.time() + Config.BossRematch.Cooldown
						syncAttrs(plr)
						local inc = Ctx.potionIncomeOf and Ctx.potionIncomeOf(plr) or 0
						local cash = math.max(1000, math.floor(inc * Config.BossRematch.CashSecs))
						d.Coins = (d.Coins or 0) + cash
						Ctx.sync(plr)
						-- (owner: "it didn't show the reward for winning the fight again": toasts are hidden under the
						-- fight screen - the VICTORY card shows it too)
						BossEvent:FireClient(plr, "Reward", cash)
					elseif Ctx.giveEgg then
						Ctx.giveEgg(plr, F.Key)
					end
					-- GEAR: every win opens this boss's gear box, + a 1% roll for its exclusive piece
					if Ctx.Gear then
						task.delay(
							7,
							function() -- (after you're back from the arena: no box card under the fight screen)
								if plr.Parent then
									Ctx.Gear.bossWin(plr, F.Key)
								end
							end
						)
					end
					notify(
						plr,
						"🏆 You beat the "
							.. B.Cfg.Name
							.. "! "
							.. (
								(first and B.Cfg.Final and "👑 You are the new SHADOW KING!")
								or (first and ("The way to the " .. Config.StageIndex[B.Cfg.Gate].Name .. " is open!"))
								or ""
							),
						"legendary"
					)
				end
			end
		end
		if not won then
			-- (owner: "on a loss show 'So close! The Venom Serpent had X% left'") - you can try again
			local left = math.max(1, math.ceil(100 * math.max(0, F.HP) / math.max(F.MaxHP, 1)))
			for plr in pairs(everyone) do
				if plr.Parent then
					notify(plr, "😤 So close! The " .. B.Cfg.Name .. " had " .. left .. "% left - try again!", "warn")
				end
			end
		end
		task.wait(won and 6 or 3.5)
		for plr in pairs(F.Players) do
			takeOut(F, plr, won)
		end
		B.Fight = nil
	end

	function API.join(plr, key)
		local B = Boss[key]
		local d = Data[plr]
		if not B or not d or fighterOf[plr] then
			return
		end
		-- (beaten before = a REMATCH: once every Config.BossRematch.Cooldown s per boss)
		local wait = beaten(plr, key) and API.rematchWait(plr, key) or 0
		if wait > 0 then
			return -- (resting: the shrine's prompt + sign are hidden on your screen till it's ready - BossClient)
		end
		if Ctx.isCarrying and Ctx.isCarrying(plr) then
			notify(plr, "🎒 Bank your eggs first - no eggs in a boss fight!", "hint")
			return
		end
		local F = B.Fight
		-- (owner 2026-10-29: "can u make it so after it starts u cant join and the card dissapears": no late joins -
		-- once the lobby has closed, wait for the next fight)
		if F and (F.Started or F.Closing) then
			notify(plr, "⚔ A fight is on - wait for it to finish!", "hint")
			return
		end
		if not F then
			local reb = (d.Rebirths or 0)
			F = {
				Key = key,
				Center = B.Center,
				Players = {},
				Out = {},
				Phase = 1,
				HP = 0,
				MaxHP = 0,
				Base = B.Cfg.HP * Config.BossBalance.HPMult * (1 + Config.BossBalance.RebirthHP * reb),
				Face = Vector3.new(0, 0, 1),
				StunUntil = 0,
				Pos = B.Center,
			}
			B.Fight = F
			-- the gate stays open for others for a few seconds, then everyone goes in together
			F.StartAt = now() + (BF.LobbyTime or 15)
			B.Circle:SetAttribute("StartsAt", F.StartAt) -- (the circle shows a countdown - BossClient)
			task.spawn(function()
				-- THE LOBBY: until the countdown ends - or everyone in it pressed READY
				while now() < F.StartAt do
					task.wait(0.25)
					local any, all = false, true
					for _, f in pairs(F.Players) do
						any = true
						all = all and f.Ready == true
					end
					if not any then
						break
					end
					if all then
						break
					end
				end
				B.Circle:SetAttribute("StartsAt", nil)
				-- whoever left the game, died, or is carrying eggs again drops out (nobody left = no fight)
				for p in pairs(F.Players) do
					local r = rootOf(p)
					local hum = p.Character and p.Character:FindFirstChildOfClass("Humanoid")
					if
						not p.Parent
						or not r
						or not hum
						or hum.Health <= 0
						or (Ctx.isCarrying and Ctx.isCarrying(p))
					then
						API.leaveLobby(p, true)
					end
				end
				F.Closing = true
				send(F, "LobbyClosed", F.Key)
				if next(F.Players) == nil then
					B.Fight = nil
					return
				end
				-- the gate rumbles + the screen fades (BossClient), then everyone drops into the arena
				send(F, "Rumble", F.Key)
				-- (the invites go the moment it starts: no joining after that)
				for _, other in ipairs(Players:GetPlayers()) do
					if not F.Players[other] then
						BossEvent:FireClient(other, "InviteClosed", F.Key)
					end
				end
				task.wait(1.4)
				F.Started = true
				-- (owner 2026-10-29: "increase the timer by like a minute if they are fighting by them self": alone
				-- you have no one splitting the damage - Config.BossSoloBonus extra seconds)
				local count = 0
				for _ in pairs(F.Players) do
					count += 1
				end
				F.EndsAt = now() + B.Cfg.Time + 3 + (count == 1 and (Config.BossSoloBonus or 0) or 0)
				for p in pairs(F.Players) do
					putIn(F, p)
				end
				-- (an error must never leave a fight frozen with everyone stuck in the sky: end it, put them back)
				local ok, err = pcall(runFight, F)
				if not ok then
					warn("[BossFights] " .. tostring(err))
					F.Over = true
					send(F, "End", false, state(F))
					task.wait(2)
					for p in pairs(F.Players) do
						takeOut(F, p, false)
					end
					B.Fight = nil
				end
			end)
		end
		local n = 0
		for _ in pairs(F.Players) do
			n += 1
		end
		local add = F.Base * (n == 0 and 1 or 0.7)
		F.Players[plr] = { HP = BF.PlayerHP, Dmg = 0, Pets = petsOf(plr), Add = add, Rematch = beaten(plr, key) }
		fighterOf[plr] = F
		F.MaxHP += add
		F.HP += add
		if F.Started then
			putIn(F, plr)
			BossEvent:FireClient(plr, "Start", key, B.Center, state(F), now())
		else
			API.lobby(F)
			-- the first one in: everyone else who has unlocked this stage (and hasn't beaten it) gets a JOIN invite
			if n == 0 then
				for _, other in ipairs(Players:GetPlayers()) do
					if other ~= plr and API.canJoin(other, key) then
						BossEvent:FireClient(other, "Invite", key, plr.DisplayName, F.StartAt)
					end
				end
			end
		end
		send(F, "State", state(F))
	end
	-- the lobby card on every fighter's screen: who's in + ready, and when it starts
	function API.lobby(F)
		local list = {}
		for p, f in pairs(F.Players) do
			table.insert(list, { Name = p.DisplayName, UserId = p.UserId, Ready = f.Ready == true })
		end
		send(F, "Lobby", F.Key, list, F.StartAt)
	end
	-- (owner: "only if they have that same volcano like unlocked"): the invite goes to players who've unlocked the
	-- boss's stage (their speed reaches it), aren't in a fight and haven't beaten this boss
	function API.rematchWait(plr, key)
		local d = Data[plr]
		local at = d and type(d.BossRematch) == "table" and d.BossRematch[key] or 0
		return math.max(0, math.ceil(at - os.time()))
	end
	-- (invites + JOIN: you've unlocked the stage, and it's not a rematch still on its cooldown)
	function API.canJoin(plr, key)
		local st = Config.StageIndex[key]
		return Data[plr] ~= nil
			and not fighterOf[plr]
			and (not beaten(plr, key) or API.rematchWait(plr, key) == 0)
			and (tonumber(plr:GetAttribute("Speed")) or 0) >= ((st and st.Speed) or 0)
	end
	-- your hits under the stage's recommended speed are weaker (Config.BossBalance)
	local function speedMult(plr, key)
		local st = Config.StageIndex[key]
		local need = (st and st.Speed) or 0
		if need <= 0 then
			return 1
		end
		local mine = tonumber(plr:GetAttribute("Speed")) or 0
		return math.clamp(mine / need, Config.BossBalance.MinMult, 1)
	end
	-- out of the lobby before the fight starts (LEAVE, or dropped at the start)
	function API.leaveLobby(plr, quiet)
		local F = fighterOf[plr]
		if not F or F.Started then
			return
		end
		local f = F.Players[plr]
		F.Players[plr] = nil
		fighterOf[plr] = nil
		if f then
			F.MaxHP -= f.Add or 0
			F.HP = math.min(F.HP, F.MaxHP)
		end
		BossEvent:FireClient(plr, "LobbyClosed", F.Key)
		if not quiet then
			API.lobby(F)
		end
	end

	-- WEAPON SPECIALS (Config.WeaponSpecials): every SpecialEvery-th swing at the boss (in reach) is your weapon's
	-- special move. GameServer Bat asks this BEFORE the swing (so every screen plays the special's own animation).
	local function inReach(F, r, extra)
		local radius = 6 * (Boss[F.Key].Cfg.Scale or 1)
		return flat(r.Position - bossPos(F)).Magnitude <= radius + BF.Reach + (extra or 0)
	end
	function API.nextSwing(plr, weaponKey)
		local F = fighterOf[plr]
		local f = F and F.Players[plr]
		local r = rootOf(plr)
		local sp = Config.WeaponSpecials[weaponKey]
		if not F or not f or f.KO or F.Over or not F.Started or not r or not sp then
			return nil
		end
		local wpn = Config.WeaponByKey[weaponKey]
		local style = Config.SwingStyles[wpn and wpn.Swing or "Bat"] or {}
		if not inReach(F, r, (sp.Reach or 0) + (style.Reach or 0)) then
			return nil
		end
		f.Swings = (f.Swings or 0) + 1
		if f.Swings % Config.SpecialEvery == 0 then
			return sp
		end
		return nil
	end

	-- the bat (GameServer Bat): a swing at the boss from close enough lands (sp = this swing is a SPECIAL)
	function API.batHit(plr, sp, weaponKey)
		local F = fighterOf[plr]
		local f = F and F.Players[plr]
		local r = rootOf(plr)
		if not F or not f or f.KO or F.Over or not F.Started or not r then
			return false
		end
		-- (the weapon's TYPE - Config.SwingStyles: the scythe's longer reach, the hammer's heavier hits, the sword's combo)
		local wStyle = Config.SwingStyles[(Ctx.Bat and Ctx.Bat.weaponOf and Ctx.Bat.weaponOf(plr) or {}).Swing or "Bat"]
			or {}
		if not inReach(F, r, (sp and sp.Reach or 0) + (wStyle.Reach or 0) + lagOf(plr) * 27) then -- (+8 studs at 0.3 s of extra lag)
			return false
		end
		if now() < (F.Invuln or 0) or F.Burrowed then
			return true -- (it's roaring into the next phase / it's underground: the swing bounces off)
		end
		local w = Ctx.Bat and Ctx.Bat.weaponOf and Ctx.Bat.weaponOf(plr)
		local base = BF.BatHit * ((w and w.Damage) or 1) * speedMult(plr, F.Key)
		-- GEAR: the weapon's +level, and your charm (Config.Gear)
		local charm, charmV = nil, 0
		if Ctx.Gear then
			base *= Ctx.Gear.weaponMult(plr)
			charm, charmV = Ctx.Gear.charm(plr)
			if charm == "WeaponDmg" then
				base *= 1 + charmV
			end
		end
		if sp then
			send(F, "Special", plr.UserId, weaponKey, sp.Name)
			if sp.Freeze then
				F.FrozenUntil = math.max(F.FrozenUntil or 0, now() + sp.Freeze)
			end
			local hold = sp.Freeze or sp.Stun
			if hold and now() + hold > F.StunUntil then
				F.StunUntil = now() + hold
				send(F, "Stun", F.StunUntil)
			end
		end
		local stunned = now() < F.StunUntil
		local dmg = base * (sp and sp.Mult or 1) * (stunned and BF.StunMult or 1) * (wStyle.DmgMult or 1)
		if stunned and wStyle.StunBonus then -- (hammers + axes: heavy hitters in the stun windows)
			dmg *= wStyle.StunBonus
		end
		if wStyle.Combo then -- (swords: every Every-th hit in a quick chain is a big one)
			local c = wStyle.Combo
			f.Combo = (now() - (f.LastHitAt or 0) <= c.Window) and (f.Combo or 0) + 1 or 1
			if f.Combo % c.Every == 0 then
				dmg *= c.Mult
				send(F, "Combo", plr.UserId, weaponKey) -- (a small pop, not the big special effect)
			end
		end
		f.LastHitAt = now()
		if stunned and charm == "StunDmg" then
			dmg *= 1 + charmV
		end
		F.HP -= dmg
		f.Dmg += dmg
		if charm == "Heal" and f.HP < BF.PlayerHP then -- (the Phoenix Feather: a little HP back per hit)
			f.HP = math.min(BF.PlayerHP, f.HP + charmV)
			BossEvent:FireClient(plr, "Heal", f.HP)
		end
		checkDead(F)
		send(F, "BossHit", plr.UserId, math.floor(dmg), stunned or sp ~= nil)
		send(F, "State", state(F))
		-- follow-up damage: burn / bleed ticks, chain lightning
		local extra = {}
		if sp and sp.Dot then
			for i = 1, sp.Dot.Ticks do
				table.insert(extra, { i * 0.5, sp.Dot.Mult })
			end
		end
		if sp and sp.Chain then
			for i = 1, sp.Chain do
				table.insert(extra, { i * 0.22, sp.ChainMult })
			end
		end
		if #extra > 0 then
			task.spawn(function()
				local t0 = os.clock()
				for _, e in ipairs(extra) do
					task.wait(math.max(0, t0 + e[1] - os.clock()))
					if F.Over or F.HP <= 0 then
						return
					end
					local d = base * e[2] * (now() < F.StunUntil and BF.StunMult or 1)
					F.HP -= d
					f.Dmg += d
					checkDead(F)
					send(F, "BossHit", plr.UserId, math.floor(d), false)
					send(F, "State", state(F))
				end
			end)
		end
		return true
	end

	-- THE SHRINE's FIGHT prompt + the lobby card's buttons (READY / LEAVE) + the invite's JOIN
	for key, B in pairs(Boss) do
		B.Prompt.Triggered:Connect(function(plr)
			API.join(plr, key) -- (beaten before = a rematch: API.join checks its cooldown)
		end)
		B.SidePrompt.Triggered:Connect(function(plr)
			if beaten(plr, key) then -- (the side shrine is only for rematches)
				API.join(plr, key)
			end
		end)
	end
	BossEvent.OnServerEvent:Connect(function(plr, action, key)
		if type(key) ~= "string" or not Boss[key] then
			return
		end
		local F = fighterOf[plr]
		if action == "Ready" then
			if F and F.Key == key and not F.Started and F.Players[plr] then
				F.Players[plr].Ready = true
				API.lobby(F)
			end
		elseif action == "Leave" then
			if F and F.Key == key then
				local B = Boss[key]
				API.leaveLobby(plr)
				if next(F.Players) == nil and B.Fight == F and not F.Started then
					B.Fight = nil
					B.Circle:SetAttribute("StartsAt", nil)
				end
			end
		elseif action == "Join" then
			-- (owner 2026-10-29: "this ui doesn't work it doesn't teleport u and show the menu": READY started the
			-- fight early, and JOIN only worked before the start. Now it joins a running fight too - its first
			-- LateJoin seconds, straight into the arena - and says why when it can't)
			local B = Boss[key]
			if not B.Fight or B.Fight.Started or B.Fight.Closing then
				notify(plr, "⚔ That fight already started!", "hint")
			elseif not API.canJoin(plr, key) then
				notify(plr, "⚔ You can't join that fight!", "hint")
			else
				API.join(plr, key)
			end
		end
	end)
	-- the gate: walking past it without beating the boss puts you back (the client also shows it solid)
	task.spawn(function()
		while true do
			task.wait(0.25)
			for _, plr in ipairs(Players:GetPlayers()) do
				local r = rootOf(plr)
				if r and not fighterOf[plr] and r.Position.Y < 400 and not plr:GetAttribute("PassBorders") then
					for key, B in pairs(Boss) do
						local z = r.Position.Z
						if z < B.GateZ - 2 and z > B.GateZ - 60 and not beaten(plr, key) then
							plr:SetAttribute("ACGrace", now() + 3)
							plr.Character:PivotTo(
								CFrame.lookAt(
									Vector3.new(r.Position.X, r.Position.Y + 2, B.GateZ + 10),
									Vector3.new(r.Position.X, r.Position.Y + 2, B.GateZ + 30)
								)
							)
							notify(plr, "🔒 Beat the " .. B.Cfg.Name .. " to go on! (the gate's pedestal)", "warn")
						end
					end
				end
			end
		end
	end)
	Players.PlayerAdded:Connect(function(plr)
		task.delay(3, syncAttrs, plr)
	end)
	Players.PlayerRemoving:Connect(function(plr)
		local F = fighterOf[plr]
		if F then
			F.Players[plr] = nil
			fighterOf[plr] = nil
		end
	end)
	-- dying / respawning in the arena = knocked out
	function API.onCharacter(plr)
		local F = fighterOf[plr]
		if F then
			F.Out[plr] = F.Players[plr] -- (any damage they did still counts toward a shared win)
			F.Players[plr] = nil
			fighterOf[plr] = nil
			plr:SetAttribute("InBoss", nil)
			BossEvent:FireClient(plr, "Left")
			send(F, "State", state(F))
		end
		syncAttrs(plr)
	end
	API.fighterOf = fighterOf
	return API
end
