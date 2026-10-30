-- =====================================================================
--  HAZARDS  (GameServer > Hazards)
--  Disasters only happen when someone grabs an egg (see API.chase). Everything warns
--  first (red circles, yellow rings, a red lane, a dust swirl...). Getting
--  hit only knocks you back - unless you're carrying an egg (see Carry).
--  Hazards.attack(stageKey, plr) aims that stage's disaster at a player
--  (used for the chase).
-- =====================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local Debris = game:GetService("Debris")
local RunService = game:GetService("RunService")
local Config = require(ReplicatedStorage:WaitForChild("Config"))

return function(Ctx)
	local API = {}
	local FxEvent = Ctx.FxEvent
	local rng = Random.new()
	local folder = Instance.new("Folder")
	folder.Name = "Hazards"
	folder.Parent = workspace
	local HW = Config.PathHalfWidth

	-- STRIKE OWNERS (owner: "it shows other peoples run so when ur in a run u confuse it for ur disaster strike"): a
	-- chase's strikes belong to the runner they're for. Every thread a strike runs in knows its owner (the threads it
	-- starts inherit it); the parts it makes are tagged "StrikeFor" = that runner's UserId - ClientFX hides other
	-- runners' strikes - and hitNear only hits the owner. Strikes with no owner (a LIVE forecast) are everyone's.
	local strikeOwner = setmetatable({}, { __mode = "k" }) -- [thread] = Player
	-- [thread] = { T0 = when the strike was fired, Done }: shared by a strike's threads, so its FIRST impact (hitNear)
	-- measures how long that kind REALLY takes to land - the aim uses that (see meetPoint)
	local strikeInfo = setmetatable({}, { __mode = "k" })
	local gtask = task
	local function carry(f)
		local th = coroutine.running()
		local o, info = strikeOwner[th], strikeInfo[th]
		if o == nil or type(f) ~= "function" then
			return f
		end
		return function(...)
			strikeOwner[coroutine.running()] = o
			strikeInfo[coroutine.running()] = info
			return f(...)
		end
	end
	local task = setmetatable({
		spawn = function(f, ...)
			return gtask.spawn(carry(f), ...)
		end,
		defer = function(f, ...)
			return gtask.defer(carry(f), ...)
		end,
		delay = function(t, f, ...)
			return gtask.delay(t, carry(f), ...)
		end,
	}, { __index = gtask })
	local function ownerNow()
		return strikeOwner[coroutine.running()]
	end
	local function own(inst)
		local o = ownerNow()
		if o then
			inst:SetAttribute("StrikeFor", o.UserId)
		end
		return inst
	end

	local function part(props)
		local p = Instance.new("Part")
		p.Anchored = true
		p.CanCollide = false
		p.CanQuery = false
		p.CanTouch = false
		p.CastShadow = false
		p.TopSurface = Enum.SurfaceType.Smooth
		p.BottomSurface = Enum.SurfaceType.Smooth
		-- (no position given = it's moved into place later: wait out of sight, not at the map's origin - the hub's safe
		-- line - where a LIVE disaster's pieces showed up meanwhile)
		p.CFrame = CFrame.new(0, -500, 0)
		for k, v in pairs(props) do
			p[k] = v
		end
		own(p)
		p.Parent = props.Parent or folder
		return p
	end

	-- a baked hazard mesh (ReplicatedStorage.V17Assets.Hazards.<name>, tools/disaster_models.py), its
	-- longest side scaled to `size`; nil = not imported yet (the old part shapes are used instead)
	local function meshOf(name, size)
		local hz = ReplicatedStorage:FindFirstChild("V17Assets")
			and ReplicatedStorage.V17Assets:FindFirstChild("Hazards")
		local t = hz and hz:FindFirstChild(name)
		if not t then
			return nil
		end
		local m = t:Clone()
		m.Anchored, m.CanCollide, m.CanQuery, m.CanTouch = true, false, false, false
		if size then
			m.Size = m.Size * (size / math.max(m.Size.X, m.Size.Y, m.Size.Z))
		end
		m.CFrame = CFrame.new(0, -500, 0) -- (out of sight until the strike places it: it sat at the map's origin = the
		-- hub's safe line - owner: "why theres little disaster strikes spawning here i keep seing them")
		own(m)
		m.Parent = folder
		return m
	end

	-- Claude Design strike meshes (stall-recipe templates in ReplicatedStorage.SHMeshes)
	local SHMeshesMod = require(ReplicatedStorage:WaitForChild("SHMeshes"))
	-- (every strike mesh starts OUT OF SIGHT until its strike places it - fresh clones sat at the map's origin = the hub's
	-- safe line for a moment: owner "why theres little disaster strikes spawning here i keep seing them")
	local SHMeshes = setmetatable({
		get = function(...)
			local mp = SHMeshesMod.get(...)
			if mp and mp:IsA("BasePart") then
				mp.CFrame = CFrame.new(0, -500, 0)
			end
			return mp
		end,
	}, { __index = SHMeshesMod })

	local function rootOf(plr)
		return plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
	end
	-- SWEPT HITS (owner 2026-10-29: "im going through them there not getting me" - Wasteland): a strike checked who
	-- stood in it every 0.1-0.25 s, and at ~200 studs/s a runner covers 20-50 studs in that time, straight through
	-- a 5-stud geyser. Every player's path over the last half second is kept (each frame), and passedNear asks
	-- whether that PATH since the strike's last check came within its radius - not just where they are now
	local trail = {} -- [plr] = { {T, Pos}, ... } (the last 0.5 s)
	RunService.Heartbeat:Connect(function()
		local t = os.clock()
		for _, plr in ipairs(Players:GetPlayers()) do
			local r = rootOf(plr)
			local list = trail[plr]
			if not list then
				list = {}
				trail[plr] = list
			end
			if r then
				table.insert(list, { T = t, Pos = r.Position })
			end
			while list[1] and t - list[1].T > 0.5 do
				table.remove(list, 1)
			end
		end
	end)
	Players.PlayerRemoving:Connect(function(plr)
		trail[plr] = nil
	end)
	local function flatSegDist(p, a, b)
		local ab = Vector3.new(b.X - a.X, 0, b.Z - a.Z)
		local ap = Vector3.new(p.X - a.X, 0, p.Z - a.Z)
		local len2 = ab:Dot(ab)
		local u = len2 > 0 and math.clamp(ap:Dot(ab) / len2, 0, 1) or 0
		return (ap - ab * u).Magnitude
	end
	local function passedNear(plr, pos, radius, since)
		local list = trail[plr]
		local r = rootOf(plr)
		if not r then
			return false
		end
		local prev = nil
		for _, e in ipairs(list or {}) do
			if e.T >= since - 0.05 then
				if prev and flatSegDist(pos, prev, e.Pos) <= radius then
					return true
				end
				prev = e.Pos
			end
		end
		return flatSegDist(pos, prev or r.Position, r.Position) <= radius
	end
	-- a BYSTANDER: someone else's chase can't touch you (owner: "disaster strikes and disasters dont do
	-- nothing to other players, they can just walk through it when someone else is in a chase").
	-- Only players carrying an egg are hit - plus everyone in a stage with a Forecast (the scheduled
	-- weather is for everyone) or in a raid there.
	local function bystander(plr, stage)
		if Ctx.isCarrying and Ctx.isCarrying(plr) then
			return false
		end
		if stage and workspace:GetAttribute("Forecast") == stage.Key then
			return false
		end
		if stage and Ctx.GameState and Ctx.GameState:GetAttribute("Raid") == stage.Key then
			return false
		end
		return true
	end

	function API.playersInStage(stage, margin)
		local list = {}
		for _, plr in ipairs(Players:GetPlayers()) do
			local r = rootOf(plr)
			if r and r.Position.Z <= stage.Z0 + (margin or 0) and r.Position.Z >= stage.Z1 - (margin or 0) then
				table.insert(list, plr)
			end
		end
		return list
	end

	-- a random spot in the stage - but never on top of someone who can't move: a thief frozen
	-- watching the summon (or just let go) would be hit the moment they're free, with no way to dodge
	local function randomPoint(stage)
		local zMax = math.min(stage.Z0, Config.SafeZoneZ) - 6
		local pick
		for _ = 1, 8 do
			pick = Vector3.new(rng:NextNumber(-HW + 6, HW - 6), 0, rng:NextNumber(stage.Z1 + 6, zMax))
			local clear = true
			for _, plr in ipairs(Players:GetPlayers()) do
				local root = plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
				local helpless = plr:GetAttribute("SummonFrozen")
					or os.clock() - (plr:GetAttribute("FreedAt") or -99) < 2
				-- (along the path only: beams and waves span the whole width; and the stretch AHEAD of them,
				-- toward home, that they run through in the first second once they can move)
				local dz = pick.Z - (root and root.Position.Z or 0)
				if root and helpless and dz > -28 and dz < 150 then
					clear = false
					break
				end
			end
			if clear then
				break
			end
		end
		return pick
	end

	-- knock a player back (their own client moves them: smooth, no lag)
	function API.knock(plr, fromPos, power, up)
		local r = rootOf(plr)
		if not r then
			return
		end
		local flat = (r.Position - fromPos) * Vector3.new(1, 0, 1)
		local dir = flat.Magnitude > 0.1 and flat.Unit or Vector3.new(0, 0, 1)
		plr:SetAttribute("ACGrace", math.max(plr:GetAttribute("ACGrace") or 0, workspace:GetServerTimeNow() + 2)) -- (anti-cheat: a game force)
		FxEvent:FireClient(plr, "Knock", dir * (power or 45) + Vector3.new(0, up or 35, 0), 0.9)
	end

	-- one player gets hit (carrying an egg = caught; otherwise just knocked back)
	local lastHit = {}
	local frontOf -- (the chase waves, below)
	local function hitPlayer(plr, pos, kind, stage)
		if bystander(plr, stage) then
			return
		end
		-- in a chase, only YOUR chase's disaster can hit you (not other stages', other players' or a forecast's)
		local mine = frontOf and frontOf[plr]
		if mine and stage and mine.Stage ~= stage.Key then
			return
		end
		if plr:GetAttribute("SummonFrozen") or os.clock() - (plr:GetAttribute("FreedAt") or -99) < 1.2 then
			return -- frozen watching a guardian summon (or just let go): you couldn't dodge, so nothing hits you
		end
		-- a stage's disaster (and a raid boss's attacks) only hits people IN that stage: rolling / flying
		-- across the border into the next zone, it can't hurt anyone there
		-- (except YOUR chase: it follows you through the other stages all the way home)
		local r = rootOf(plr)
		local myChase = mine and stage and mine.Stage == stage.Key
		if stage and stage.Z0 and stage.Z1 and r and not myChase then
			local z = r.Position.Z
			if z > stage.Z0 + 4 or z < stage.Z1 - 4 then
				return
			end
		end
		if not lastHit[plr] or os.clock() - lastHit[plr] > 0.6 then
			lastHit[plr] = os.clock()
			if Ctx.onAnyHit then
				Ctx.onAnyHit(plr, kind, pos, stage) -- (raids: a hit costs raid HP)
			end
			local handled = Ctx.onHit and Ctx.onHit(plr, kind, pos, stage)
			if not handled then
				API.knock(plr, pos, 45, 35)
			end
		end
	end
	-- every player within radius of pos gets hit
	-- every strike's thread, per stage: when a stage's storm calms, its strikes still in progress are CANCELLED
	-- (a tornado / black hole / pool loop kept hitting and pulling for up to 16 s after its model was cleaned up -
	-- invisible disasters)
	local strikeThreads = {}
	local caramelFn -- (set below, once H.Caramel exists)
	local honeyFn -- (Meadow's honey puddle: the same, it lets go of you itself)
	local function spawnStrikeFor(plr, fn, stage, ...)
		local info = { T0 = os.clock() }
		local th = gtask.spawn(function(...)
			strikeOwner[coroutine.running()] = plr
			strikeInfo[coroutine.running()] = info
			fn(...)
		end, stage, ...)
		if stage and fn ~= caramelFn and fn ~= honeyFn and coroutine.status(th) ~= "dead" then
			local list = strikeThreads[stage.Key] or {}
			strikeThreads[stage.Key] = list
			table.insert(list, th)
		end
		return th
	end
	local function spawnStrike(fn, stage, ...)
		local th = task.spawn(fn, stage, ...)
		-- (Caramel slows players and puts their speed back at its end: it stops itself when its pool is cleaned up
		-- instead of being cancelled halfway)
		if stage and fn ~= caramelFn and fn ~= honeyFn and coroutine.status(th) ~= "dead" then
			local list = strikeThreads[stage.Key] or {}
			strikeThreads[stage.Key] = list
			table.insert(list, th)
		end
		return th
	end
	local function cancelStrikes(stage)
		for _, th in ipairs(strikeThreads[stage.Key] or {}) do
			if coroutine.status(th) ~= "dead" then
				pcall(task.cancel, th)
			end
		end
		strikeThreads[stage.Key] = nil
	end
	-- how long each kind REALLY takes from being fired to going off (a running average of the chase strikes' first
	-- impacts: warning + the disaster's lunge + the flight + server lag) - owner: "alot of disaster strikes that re
	-- delayed and not on time" -> they landed behind the runner, aimed with guessed times
	local landTime = {} -- [kind] = seconds
	local function hitNear(pos, radius, kind, stage, since)
		local info = strikeInfo[coroutine.running()]
		if info and not info.Done and kind then
			info.Done = true
			local took = math.clamp(os.clock() - info.T0, 0.2, 4)
			landTime[kind] = landTime[kind] and (landTime[kind] * 0.7 + took * 0.3) or took
		end
		local only = ownerNow()
		for _, plr in ipairs(Players:GetPlayers()) do
			local r = (only == nil or plr == only) and rootOf(plr)
			if r and r.Position.Z < Config.SafeZoneZ then
				local d = r.Position - pos
				local inside = since and passedNear(plr, pos, radius, since)
					or Vector3.new(d.X, 0, d.Z).Magnitude <= radius
				if inside and math.abs(d.Y) < radius + 6 then
					hitPlayer(plr, pos, kind, stage)
				end
			end
		end
	end

	-- a stage's sounds: only for players out in the stages near it - never in the safe zone
	-- (the Meadow starts right at the safe line, so its margin used to reach into the hub)
	-- (one sound per stage + kind at most every 0.55 s: crystal spikes / meteors land several a second,
	-- and every one playing its sound "sounded like someone spamming" - owner)
	local lastSound = {}
	-- HELD while a guardian summons in this stage (owner: "only start the disaster sounds after the disaster
	-- guardian is spawned"): its sounds and strikes wait until the disaster bursts out. Only the spotted alert
	-- gets through. (A time, not a flag: it lets go by itself if a summon never finishes.)
	local heldUntil = {}
	function API.hold(stage, on)
		heldUntil[stage.Key] = on and os.clock() + 10 or nil
	end
	local function held(stage)
		return heldUntil[stage.Key] ~= nil and os.clock() < heldUntil[stage.Key]
	end
	local function stageSound(stage, name)
		if name ~= "Alert" and held(stage) then
			return
		end
		local key = stage.Key .. name
		local now = os.clock()
		if lastSound[key] and now - lastSound[key] < 0.55 then
			return
		end
		lastSound[key] = now
		-- players out in this stage, PLUS whoever its chase is after - wherever they've run to (owner: "i stop
		-- hearing the frozen disaster after i pass it, i should still hear it"), until they're home
		-- (owner: "im hearing other peoples runs disaster strikes": only YOUR chase's strikes reach you - everyone in the
		-- stage hears them only while it's a LIVE forecast disaster, which is everyone's)
		local to = {}
		if workspace:GetAttribute("Forecast") == stage.Key or name == "Alert" then
			for _, plr in ipairs(API.playersInStage(stage, 60)) do
				to[plr] = true
			end
		end
		for plr, f in pairs(frontOf or {}) do
			if f.Stage == stage.Key then
				to[plr] = true
			end
		end
		for plr in pairs(to) do
			local r = rootOf(plr)
			if r and r.Position.Z < Config.SafeZoneZ then
				FxEvent:FireClient(plr, "Sound", name)
			end
		end
	end
	API.stageSound = stageSound

	-- flat warning ring on the ground that fills in, then disappears
	local function warnCircle(pos, radius, color, dur)
		local ring = part({
			Name = "Warning",
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(0.2, radius * 2, radius * 2),
			Color = color,
			Material = Enum.Material.Neon,
			Transparency = 0.45,
			CFrame = CFrame.new(pos + Vector3.new(0, 0.15, 0)) * CFrame.Angles(0, 0, math.pi / 2),
		})
		local fill = part({
			Name = "WarningFill",
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(0.22, 0.5, 0.5),
			Color = color,
			Material = Enum.Material.Neon,
			Transparency = 0.15,
			CFrame = ring.CFrame,
		})
		TweenService
			:Create(
				fill,
				TweenInfo.new(dur, Enum.EasingStyle.Linear),
				{ Size = Vector3.new(0.22, radius * 2, radius * 2) }
			)
			:Play()
		task.delay(dur, function()
			ring:Destroy()
			fill:Destroy()
		end)
	end

	local function burst(pos, color, n, size)
		for _ = 1, n do
			local p = part({
				Size = Vector3.new(size, size, size),
				Color = color,
				Material = Enum.Material.SmoothPlastic,
				CFrame = CFrame.new(pos + Vector3.new(0, 1, 0)),
			})
			local to = pos + Vector3.new(rng:NextNumber(-8, 8), rng:NextNumber(2, 8), rng:NextNumber(-8, 8))
			TweenService:Create(p, TweenInfo.new(0.6, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
				CFrame = CFrame.new(to) * CFrame.Angles(rng:NextNumber(0, 6), rng:NextNumber(0, 6), 0),
				Transparency = 1,
			}):Play()
			Debris:AddItem(p, 0.7)
		end
	end

	-- THE DISASTER LAUNCHES THE STRIKES (owner: "the disaster guardian should chase u and launch disasters at u"):
	-- where this strike flies out of (the chasing disaster in this stage nearest to it - it lunges as it fires), or
	-- nil (no disaster out there: the strike comes out of the sky like before)
	local function launchFrom(stage, target)
		local G = Ctx.Guardians
		return G and G.launcher and G.launcher(stage, target) or nil
	end
	-- fly a part (or several, with an "Off" offset attribute each) on an arc from -> to over dur seconds
	-- (peak = how high the arc bows up), spinning a bit; blocks until it lands, then removes it
	local function lob(from, to, dur, obj, peak, spin)
		local list = obj:IsA("BasePart") and { obj } or {}
		if not obj:IsA("BasePart") then
			for _, c in ipairs(obj:GetChildren()) do
				if c:IsA("BasePart") then
					table.insert(list, c)
				end
			end
		end
		local mid = (from + to) / 2 + Vector3.new(0, peak or ((from - to).Magnitude * 0.25 + 6), 0)
		local t0 = os.clock()
		while os.clock() - t0 < dur and obj.Parent do
			local u = (os.clock() - t0) / dur
			local q = 1 - u
			local p = from * (q * q) + mid * (2 * q * u) + to * (u * u)
			local cf
			if spin == "face" then -- (pointed along its flight: its front (+Z) leading, a tail trailing)
				local ahead = from * ((1 - u - 0.02) ^ 2)
					+ mid * (2 * (1 - u - 0.02) * (u + 0.02))
					+ to * ((u + 0.02) ^ 2)
				cf = (ahead - p).Magnitude > 1e-3 and CFrame.lookAt(p, p - (ahead - p)) or CFrame.new(p)
			else
				cf = CFrame.new(p) * CFrame.Angles(u * (spin or 6), u * (spin or 6) * 0.7, 0)
			end
			for _, c in ipairs(list) do
				c.CFrame = cf * CFrame.new(c:GetAttribute("Off") or Vector3.zero)
			end
			task.wait()
		end
		obj:Destroy()
	end
	-- a glowing ball shot out of the disaster at a strike's spot, landing as the warning runs out
	local function launchOrb(stage, to, dur, color, size, material, from)
		from = from or launchFrom(stage, to)
		if not from then
			return
		end
		-- (owner: "u sure its the pollen" - the old plain NEON BALL read as random yellow blobs on the ground: now a
		-- spinning studded CHUNK in the stage's colour with a soft glow, so it's clearly something the disaster threw)
		local orb = part({
			Name = "LaunchOrb",
			Size = Vector3.one * (size or 2.4) * 0.8,
			Color = color:Lerp(Color3.new(0, 0, 0), 0.12),
			Material = Enum.Material.SmoothPlastic,
			CFrame = CFrame.new(from) * CFrame.Angles(0.6, 0.6, 0),
		})
		local stud = Instance.new("Texture")
		stud.Texture = "rbxassetid://85966910078391" -- (the game's stud texture - Pens / Nests)
		stud.StudsPerTileU, stud.StudsPerTileV = 1, 1
		stud.Transparency = 0.55
		for _, face in ipairs(Enum.NormalId:GetEnumItems()) do
			local t = stud:Clone()
			t.Face = face
			t.Parent = orb
		end
		local glow = Instance.new("PointLight")
		glow.Color, glow.Range, glow.Brightness = color, 9, 1.4
		glow.Parent = orb
		_ = material
		local a0, a1 = Instance.new("Attachment"), Instance.new("Attachment")
		a0.Position, a1.Position = Vector3.new(0, 0.6, 0), Vector3.new(0, -0.6, 0)
		a0.Parent, a1.Parent = orb, orb
		local tr = Instance.new("Trail")
		tr.Attachment0, tr.Attachment1 = a0, a1
		tr.Color = ColorSequence.new(color)
		tr.Transparency = NumberSequence.new(0.2, 1)
		tr.LightEmission = 0.5
		tr.Lifetime = 0.3
		tr.FaceCamera = true
		tr.Parent = orb
		task.spawn(lob, from, to + Vector3.new(0, 0.6, 0), dur, orb, nil, 6) -- (tumbling as it flies)
	end

	-- a Claude Design strike model made of SHMeshes pieces: offs = { [piece] = its design centre, x/z already flipped
	-- (the meshes load turned half round) }. Returns nil if not in the place, else { place(cf, k) } (k = size 0..1)
	local function shModel(group, offs, scale)
		local ps = {}
		for name in pairs(offs) do
			local mp = SHMeshes.get(group, name)
			if mp then
				mp:SetAttribute("Full", mp.Size * scale)
				mp.CFrame = CFrame.new(0, -500, 0) -- (out of sight until M.place puts it in the stage)
				own(mp)
				mp.Parent = folder
				ps[name] = mp
			end
		end
		if not next(ps) then
			return nil
		end
		local M = { Parts = ps }
		function M.place(cf, k, ky)
			for name, mp in pairs(ps) do
				local full = mp:GetAttribute("Full")
				local kk = Vector3.new(k, ky or k, k)
				mp.Size = Vector3.new(
					math.max(full.X * kk.X, 0.05),
					math.max(full.Y * kk.Y, 0.05),
					math.max(full.Z * kk.Z, 0.05)
				)
				mp.CFrame = cf * CFrame.new(offs[name] * scale * kk)
			end
		end
		function M.destroy()
			for _, mp in pairs(ps) do
				mp:Destroy()
			end
		end
		return M
	end

	-- ===================== the disasters =====================
	local H = {}

	local FIREBALL_SCALE = 2.2
	local FIREBALL_GLOW_OFF = Vector3.new(0.05, 0, -2.0) -- (its flames, behind its centre; loaded turned half round)
	-- METEOR: red circle, then a burning rock smashes down
	function H.Meteor(stage, target)
		local pos = target or randomPoint(stage)
		local warn = math.max(0.9, 1.6 - stage.Index * 0.1)
		warnCircle(pos, 8, Color3.fromRGB(255, 50, 40), warn)
		-- (spat out of the Living Meteor, if it's out: it lunges + fires 1 s before the hit, an arc out of its mouth)
		task.wait(math.max(0, warn - 1.0))
		local from = launchFrom(stage, pos)
		if not from then
			task.wait(math.max(0, 1.0 - 0.45))
		end
		-- the FIREBALL (Claude Design SHMeshes Strike_Volcano: a burning basalt chunk with a tail of flames)
		local fb = SHMeshes.get("Strike_Volcano", "Fireball")
		if fb and from then
			local m = Instance.new("Model")
			m.Name = "Meteor"
			fb.Size *= FIREBALL_SCALE
			fb:SetAttribute("Off", Vector3.zero)
			fb.Parent = m
			local glow = SHMeshes.get("Strike_Volcano", "GlowFireball")
			if glow then
				glow.Size *= FIREBALL_SCALE
				glow:SetAttribute("Off", FIREBALL_GLOW_OFF * FIREBALL_SCALE)
				glow.Parent = m
			end
			own(m)
			m.Parent = folder
			lob(from, pos + Vector3.new(0, 2, 0), math.min(1.0, warn), m, nil, "face") -- (flames trailing behind it)
		end
		local rock = (not (fb and from)) and meshOf("Meteor", 7.5) or nil
		if fb and from then
			rock = nil
		elseif rock then
			rock.Name = "Meteor"
			rock.CFrame = CFrame.new(pos + Vector3.new(30, 110, 18))
		else
			rock = part({
				Name = "Meteor",
				Shape = Enum.PartType.Ball,
				Size = Vector3.new(6, 6, 6),
				Color = Color3.fromRGB(60, 45, 40),
				Material = Enum.Material.Slate,
				CFrame = CFrame.new(pos + Vector3.new(30, 110, 18)),
			})
		end
		if rock then
			local fire = Instance.new("Fire")
			fire.Size, fire.Heat, fire.Color, fire.SecondaryColor =
				9, 15, Color3.fromRGB(255, 140, 40), Color3.fromRGB(255, 60, 20)
			fire.Parent = rock
		end
		if fb and from then
			-- (already flown in, above)
			fb = nil
		elseif from then
			lob(from, pos + Vector3.new(0, 2, 0), math.min(1.0, warn), rock, nil, 5) -- (an arc out of its mouth)
		else
			TweenService:Create(
				rock,
				TweenInfo.new(0.45, Enum.EasingStyle.Linear),
				{ CFrame = CFrame.new(pos + Vector3.new(0, 2, 0)) * CFrame.Angles(2.5, 1.6, 0.8) }
			):Play()
			task.wait(0.45)
			rock:Destroy()
		end
		burst(pos, Color3.fromRGB(255, 120, 40), 8, 1.4)
		local boom = part({
			Shape = Enum.PartType.Ball,
			Size = Vector3.new(4, 4, 4),
			Color = Color3.fromRGB(255, 160, 60),
			Material = Enum.Material.Neon,
			Transparency = 0.2,
			CFrame = CFrame.new(pos),
		})
		TweenService:Create(boom, TweenInfo.new(0.35), { Size = Vector3.new(18, 18, 18), Transparency = 1 }):Play()
		Debris:AddItem(boom, 0.4)
		stageSound(stage, "Explosion")
		hitNear(pos, 8.5, "Meteor", stage)
	end

	-- SAND BURST (Desert's own strike - owner: "every disaster strike ... 1000x better looking"): a sandy circle with
	-- cracks spreading across it, then the ground breaks into a crater of tipped-up rock and a GEYSER of chunky sand
	-- blasts up out of it (Claude Design SHMeshes Burst_Desert, stall-recipe baked) - rocks fly, a dust ring rolls
	-- out - and it pours back down into the hole. Same warning time and reach as before. (Old sand column if the
	-- meshes aren't in the place.)
	-- design size + centre of each piece (studs, ground y = 0; the meshes load turned half round: x / z flipped)
	local GEYSER = {
		Rim = { Size = Vector3.new(12.085, 2.308, 12.759), Centre = Vector3.new(0.414, 0.936, 0) },
		Column = { Size = Vector3.new(12.646, 15.781, 12.891), Centre = Vector3.new(0, 7.891, 0) },
		GlowColumn = { Size = Vector3.new(10.829, 2.24, 10.829), Centre = Vector3.new(0, 13.1, 0) },
	}
	local GEYSER_SCALE = 1.25 -- (the crater just fills the 8-stud hit circle)
	function H.SandBurst(stage, target)
		local pos = target or randomPoint(stage)
		local warn = math.max(0.9, 1.6 - stage.Index * 0.1)
		warnCircle(pos, 8, Color3.fromRGB(235, 190, 110), warn)
		local sand = Color3.fromRGB(222, 184, 120)
		launchOrb(stage, pos, warn, sand, 2.6, Enum.Material.Sand) -- (flung out of the Sand Tornado)
		-- cracks spread out from the middle while it warns
		local cracks = {}
		for i = 1, 6 do
			local ang = i / 6 * math.pi * 2 + rng:NextNumber(-0.25, 0.25)
			local len = rng:NextNumber(5, 7.5)
			local c = part({
				Name = "SandCrack",
				Size = Vector3.new(0.45, 0.1, 0.2),
				Color = Color3.fromRGB(80, 55, 30),
				Material = Enum.Material.SmoothPlastic,
				CFrame = CFrame.new(pos + Vector3.new(0, 0.34, 0)) * CFrame.Angles(0, ang, 0),
			})
			TweenService:Create(c, TweenInfo.new(warn * 0.9, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
				Size = Vector3.new(0.45, 0.1, len),
				CFrame = CFrame.new(pos + Vector3.new(0, 0.34, 0))
					* CFrame.Angles(0, ang, 0)
					* CFrame.new(0, 0, -len / 2),
			}):Play()
			table.insert(cracks, c)
		end
		task.wait(warn)
		for _, c in ipairs(cracks) do
			c:Destroy()
		end
		local pieces = {}
		for name in pairs(GEYSER) do
			local mp = SHMeshes.get("Burst_Desert", name)
			if mp then
				own(mp)
				mp.Parent = folder
				pieces[name] = mp
			end
		end
		local function geyserAt(k) -- the column at k (0..1) of its full height, growing up from the ground
			for name, mp in pairs(pieces) do
				local g = GEYSER[name]
				local ky = name == "Rim" and 1 or math.max(k, 0.03)
				mp.Size = Vector3.new(g.Size.X, g.Size.Y * ky, g.Size.Z) * GEYSER_SCALE
				mp.CFrame = CFrame.new(pos + Vector3.new(g.Centre.X, g.Centre.Y * ky, g.Centre.Z) * GEYSER_SCALE)
			end
		end
		local col
		if pieces.Column then
			geyserAt(0.03)
			-- BLAST: up in 0.18 s
			task.spawn(function()
				local t0 = os.clock()
				while os.clock() - t0 < 0.18 do
					local u = (os.clock() - t0) / 0.18
					geyserAt(1 - (1 - u) ^ 3)
					task.wait()
				end
				geyserAt(1)
			end)
		else
			col = part({
				Name = "SandBurst",
				Shape = Enum.PartType.Cylinder,
				Size = Vector3.new(1, 9, 9),
				Color = sand,
				Material = Enum.Material.Sand,
				CFrame = CFrame.new(pos) * CFrame.Angles(0, 0, math.pi / 2),
			})
			TweenService:Create(col, TweenInfo.new(0.18, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
				Size = Vector3.new(22, 11, 11),
				CFrame = CFrame.new(pos + Vector3.new(0, 11, 0)) * CFrame.Angles(0, 0, math.pi / 2),
			}):Play()
		end
		burst(pos, sand, 12, 1.6)
		burst(pos, Color3.fromRGB(125, 98, 72), 6, 1.3) -- (rocks)
		-- a dust ring rolling out along the ground
		local ring = part({
			Name = "DustRing",
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(1.2, 10, 10),
			Color = sand,
			Material = Enum.Material.SmoothPlastic,
			Transparency = 0.35,
			CFrame = CFrame.new(pos + Vector3.new(0, 0.6, 0)) * CFrame.Angles(0, 0, math.pi / 2),
		})
		TweenService:Create(ring, TweenInfo.new(0.6, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
			Size = Vector3.new(0.4, 30, 30),
			Transparency = 1,
		}):Play()
		Debris:AddItem(ring, 0.65)
		stageSound(stage, "SandBlast")
		hitNear(pos, 8.5, "SandBurst", stage)
		task.wait(0.45)
		if pieces.Column then
			-- it pours back down into the hole, then the crater fades away
			local t0 = os.clock()
			while os.clock() - t0 < 0.5 do
				local u = (os.clock() - t0) / 0.5
				geyserAt(1 - u * u)
				task.wait()
			end
			if pieces.Column then
				pieces.Column:Destroy()
			end
			if pieces.GlowColumn then
				pieces.GlowColumn:Destroy()
			end
			if pieces.Rim then
				TweenService:Create(pieces.Rim, TweenInfo.new(0.8), {
					CFrame = pieces.Rim.CFrame - Vector3.new(0, 2.4, 0),
				}):Play()
				Debris:AddItem(pieces.Rim, 0.85)
			end
		elseif col then
			TweenService:Create(col, TweenInfo.new(0.5, Enum.EasingStyle.Quad, Enum.EasingDirection.In), {
				Size = Vector3.new(1, 12, 12),
				CFrame = CFrame.new(pos) * CFrame.Angles(0, 0, math.pi / 2),
				Transparency = 1,
			}):Play()
			Debris:AddItem(col, 0.55)
		end
	end

	-- ICICLES (Frozen - owner: "every disaster strike ... 1000x better looking"): a red circle with the icicle's
	-- shadow growing in it, then a GIANT icicle cluster (Claude Design SHMeshes Strike_Frozen - a big spike, smaller
	-- ones round it, hanging from a snow-capped frozen chunk) drops out of the sky and SPEARS the ground: a frost ring
	-- bursts out, it sticks there a moment, cracks, and shatters into shards. (The old meshes / parts as a fallback.)
	-- design size + centre of the pieces (point at y = 0; loaded turned half round: x / z flipped)
	local ICICLE = {
		Icicle = Vector3.new(0.096, 6.35, 0.049),
		GlowIcicle = Vector3.new(0, 6.5, 1.3),
	}
	local ICICLE_SINK = 1.4 -- (how far the point buries itself)
	function H.Icicles(stage, target)
		local pos = target or randomPoint(stage)
		local warn = 1.25
		warnCircle(pos, 6, Color3.fromRGB(255, 70, 70), warn)
		local pieces = {}
		for name in pairs(ICICLE) do
			local mp = SHMeshes.get("Strike_Frozen", name)
			if mp then
				own(mp)
				mp.Parent = folder
				pieces[name] = mp
			end
		end
		if not pieces.Icicle then
			for _, mp in pairs(pieces) do
				mp:Destroy()
			end
			return H.IciclesOld(stage, pos, warn)
		end
		-- its shadow, growing as it falls
		local shadow = part({
			Name = "IcicleShadow",
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(0.1, 1, 1),
			Color = Color3.fromRGB(40, 60, 90),
			Material = Enum.Material.SmoothPlastic,
			Transparency = 0.8,
			CFrame = CFrame.new(pos + Vector3.new(0, 0.32, 0)) * CFrame.Angles(0, 0, math.pi / 2),
		})
		TweenService:Create(shadow, TweenInfo.new(warn, Enum.EasingStyle.Quad, Enum.EasingDirection.In), {
			Size = Vector3.new(0.1, 6, 6),
			Transparency = 0.45,
		}):Play()
		local spin = rng:NextNumber(0, math.pi * 2)
		local function at(y, shake)
			local base = CFrame.new(pos + Vector3.new(0, y, 0)) * CFrame.Angles(0, spin, 0) * (shake or CFrame.identity)
			for name, mp in pairs(pieces) do
				mp.CFrame = base * CFrame.new(ICICLE[name])
			end
		end
		local from = launchFrom(stage, pos) -- (hurled by the Blizzard Spirit, if it's out)
		if from then
			-- an arc from the spirit, point-first, landing as the warning runs out
			local dest = pos - Vector3.new(0, ICICLE_SINK, 0)
			local mid = (from + dest) / 2 + Vector3.new(0, 10 + (from - dest).Magnitude * 0.3, 0)
			local t0 = os.clock()
			while os.clock() - t0 < warn do
				local u = (os.clock() - t0) / warn
				local q = 1 - u
				local p = from * (q * q) + mid * (2 * q * u) + dest * (u * u)
				local base = CFrame.new(p) * CFrame.Angles(0, spin, 0)
				for name, mp in pairs(pieces) do
					mp.CFrame = base * CFrame.new(ICICLE[name])
				end
				task.wait()
			end
		else
			at(80)
			task.wait(warn - 0.35)
			-- the drop: 0.35 s, accelerating
			local t0 = os.clock()
			while os.clock() - t0 < 0.35 do
				local u = (os.clock() - t0) / 0.35
				at(80 - (80 + ICICLE_SINK) * u * u)
				task.wait()
			end
		end
		at(-ICICLE_SINK)
		shadow:Destroy()
		-- IMPACT: a frost ring, a spray of ice + snow, the hit
		stageSound(stage, "IcicleCrack")
		burst(pos, Color3.fromRGB(200, 240, 255), 12, 1)
		burst(pos, Color3.fromRGB(245, 250, 255), 6, 1.4)
		local frost = part({
			Name = "FrostRing",
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(0.25, 3, 3),
			Color = Color3.fromRGB(215, 245, 255),
			Material = Enum.Material.Ice,
			Transparency = 0.1,
			CFrame = CFrame.new(pos + Vector3.new(0, 0.3, 0)) * CFrame.Angles(0, 0, math.pi / 2),
		})
		TweenService:Create(frost, TweenInfo.new(0.35, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
			Size = Vector3.new(0.2, 14, 14),
		}):Play()
		hitNear(pos, 6.5, "Icicles", stage)
		-- stuck in the ground a moment, quivering, then it cracks + SHATTERS
		local q0 = os.clock()
		while os.clock() - q0 < 0.7 do
			local k = os.clock() - q0
			at(-ICICLE_SINK, CFrame.Angles(math.sin(k * 45) * 0.03 * (1 - k), 0, math.cos(k * 39) * 0.03 * (1 - k)))
			task.wait()
		end
		stageSound(stage, "GlassSmash")
		for _ = 1, 10 do -- shards flying off it
			local sh = part({
				Name = "IceShard",
				Size = Vector3.new(0.6, rng:NextNumber(1.2, 2.4), 0.6),
				Color = Color3.fromRGB(190, 235, 255),
				Material = Enum.Material.Ice,
				Transparency = 0.1,
				CFrame = CFrame.new(
					pos + Vector3.new(rng:NextNumber(-1.5, 1.5), rng:NextNumber(1, 9), rng:NextNumber(-1.5, 1.5))
				) * CFrame.Angles(rng:NextNumber(0, 6), rng:NextNumber(0, 6), 0),
			})
			local out = Vector3.new(rng:NextNumber(-1, 1), 0, rng:NextNumber(-1, 1)).Unit * rng:NextNumber(6, 11)
			TweenService:Create(sh, TweenInfo.new(0.55, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
				CFrame = sh.CFrame + out + Vector3.new(0, rng:NextNumber(-2, 2), 0),
				Transparency = 1,
			}):Play()
			Debris:AddItem(sh, 0.6)
		end
		for _, mp in pairs(pieces) do
			mp:Destroy()
		end
		TweenService:Create(frost, TweenInfo.new(1.2), { Transparency = 1 }):Play()
		Debris:AddItem(frost, 1.25)
	end
	-- (the old icicle, if the Claude Design meshes aren't in the place)
	function H.IciclesOld(stage, pos, warn)
		task.wait(warn - 0.35)
		local ice = meshOf("Icicle", 11)
		local tip
		if ice then
			ice.Name = "Icicle"
			ice.CFrame = CFrame.new(pos + Vector3.new(0, 70, 0)) * CFrame.Angles(0, math.rad(45), 0)
		else
			ice = part({
				Name = "Icicle",
				Size = Vector3.new(2.6, 9, 2.6),
				Color = Color3.fromRGB(190, 235, 255),
				Material = Enum.Material.Ice,
				Transparency = 0.15,
				CFrame = CFrame.new(pos + Vector3.new(0, 70, 0)) * CFrame.Angles(0, math.rad(45), 0),
			})
			tip = part({
				Name = "IcicleTip",
				Size = Vector3.new(1.4, 3, 1.4),
				Color = Color3.fromRGB(220, 245, 255),
				Material = Enum.Material.Ice,
				CFrame = ice.CFrame * CFrame.new(0, -6, 0),
			})
		end
		TweenService:Create(
			ice,
			TweenInfo.new(0.35, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
			{ CFrame = CFrame.new(pos + Vector3.new(0, 5, 0)) * CFrame.Angles(0, math.rad(45), 0) }
		):Play()
		if tip then
			TweenService:Create(
				tip,
				TweenInfo.new(0.35, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
				{ CFrame = CFrame.new(pos + Vector3.new(0, -1, 0)) * CFrame.Angles(0, math.rad(45), 0) }
			):Play()
		end
		task.wait(0.35)
		ice:Destroy()
		if tip then
			tip:Destroy()
		end
		burst(pos, Color3.fromRGB(200, 240, 255), 10, 1)
		stageSound(stage, "IcicleCrack")
		hitNear(pos, 6.5, "Icicles", stage)
	end

	-- LIGHTNING: a yellow ring, then a bolt
	function H.Lightning(stage, target)
		local pos = target or randomPoint(stage)
		local warn = 1.1
		warnCircle(pos, 7, Color3.fromRGB(255, 230, 60), warn)
		-- (owner: "10000x cooler") the bolt comes OUT of the Thunderhead when it's chasing (it charges up: crackling
		-- arcs dance round the warning circle first), else out of the sky
		local charge = {}
		task.spawn(function()
			local t0 = os.clock()
			while os.clock() - t0 < warn do
				local a = rng:NextNumber(0, math.pi * 2)
				local p1 = pos + Vector3.new(math.cos(a) * 6.5, 0.4, math.sin(a) * 6.5)
				local p2 = p1 + Vector3.new(rng:NextNumber(-2, 2), rng:NextNumber(1, 3), rng:NextNumber(-2, 2))
				local arc = part({
					Name = "ChargeArc",
					Size = Vector3.new(0.2, 0.2, (p2 - p1).Magnitude),
					Color = Color3.fromRGB(120, 240, 255),
					Material = Enum.Material.Neon,
					CFrame = CFrame.lookAt((p1 + p2) / 2, p2),
				})
				table.insert(charge, arc)
				Debris:AddItem(arc, 0.12)
				task.wait(0.06)
			end
		end)
		task.wait(warn)
		local top = launchFrom(stage, pos) or (pos + Vector3.new(rng:NextNumber(-10, 10), 130, rng:NextNumber(-10, 10)))
		local segs = {}
		-- a jagged bolt: a white-hot core inside a thick yellow glow, with forks branching off
		local function zap(from, to, n, thick, jag)
			local last = from
			local pts = {}
			for i = 1, n do
				local a = i / n
				local p = from:Lerp(to, a)
					+ (i < n and Vector3.new(rng:NextNumber(-jag, jag), 0, rng:NextNumber(-jag, jag)) or Vector3.zero)
				local len = (p - last).Magnitude
				local cf = CFrame.lookAt((p + last) / 2, p)
				table.insert(
					segs,
					part({
						Name = "Bolt",
						Size = Vector3.new(thick, thick, len + thick * 0.5),
						Color = Color3.fromRGB(255, 236, 150), -- (owner: "thunder strikes are too bright" - was near-white)
						Material = Enum.Material.Neon,
						CFrame = cf,
					})
				)
				table.insert(
					segs,
					part({
						Name = "BoltGlow",
						Size = Vector3.new(thick * 2.6, thick * 2.6, len + thick),
						Color = Color3.fromRGB(255, 200, 50),
						Material = Enum.Material.Neon,
						Transparency = 0.8,
						CFrame = cf,
					})
				)
				table.insert(pts, p)
				last = p
			end
			return pts
		end
		local main = zap(top, pos, 9, 1.3, 6)
		for _, k in ipairs({ 3, 5 }) do
			local from = main[k]
			if from then
				zap(
					from,
					from + Vector3.new(rng:NextNumber(-22, 22), -rng:NextNumber(18, 30), rng:NextNumber(-22, 22)),
					4,
					0.6,
					3
				)
			end
		end
		local flash = part({
			Shape = Enum.PartType.Ball,
			Size = Vector3.new(7, 7, 7),
			Color = Color3.fromRGB(255, 230, 150),
			Material = Enum.Material.Neon,
			Transparency = 0.7,
			CFrame = CFrame.new(pos),
		})
		local light = Instance.new("PointLight")
		light.Color, light.Brightness, light.Range = Color3.fromRGB(255, 225, 140), 2.5, 24
		light.Parent = flash
		-- scorch mark left on the ground for a moment
		local scorch = part({
			Name = "Scorch",
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(0.15, 8, 8),
			Color = Color3.fromRGB(30, 28, 34),
			Transparency = 0.25,
			CFrame = CFrame.new(pos + Vector3.new(0, 0.1, 0)) * CFrame.Angles(0, 0, math.pi / 2),
		})
		TweenService:Create(scorch, TweenInfo.new(2.5), { Transparency = 1 }):Play()
		Debris:AddItem(scorch, 2.6)
		stageSound(stage, "Thunder")
		hitNear(pos, 7.5, "Lightning", stage)
		task.wait(0.18)
		for _, s in ipairs(segs) do
			s:Destroy()
		end
		TweenService:Create(flash, TweenInfo.new(0.3), { Transparency = 1, Size = Vector3.new(16, 16, 16) }):Play()
		Debris:AddItem(flash, 0.35)
	end

	-- BOULDER: a red lane appears, then a big rock rolls down it toward the hub
	function H.Boulder(stage, target)
		-- (owner: "what are the red lines doing in meadow its useless" - it used to roll the length of the
		-- stage, the same way you run, under a stage-long red stripe. Now it tumbles ACROSS the path in front
		-- of you, from one side to the other, under a short red strip: wait or slip past behind it.)
		local z = target and math.clamp(target.Z + rng:NextNumber(-6, 6), stage.Z1 + 6, Config.SafeZoneZ - 8)
			or rng:NextNumber(stage.Z1 + 8, math.min(stage.Z0, Config.SafeZoneZ) - 10)
		local dir = rng:NextNumber() < 0.5 and 1 or -1
		local r = 4.5
		local x0, x1 = -dir * (HW + r), dir * (HW + r)
		local lane = part({
			Name = "Warning",
			Size = Vector3.new(HW * 2, 0.2, 12), -- (as wide as the ball actually hits: 2 x (4.5 + 1.5))
			Color = Color3.fromRGB(255, 60, 50),
			Material = Enum.Material.Neon,
			Transparency = 0.6,
			CFrame = CFrame.new(0, 0.15, z),
		})
		stageSound(stage, "Rumble")
		task.wait(1.2)
		local ball = meshOf("Boulder", r * 2.1)
		if ball then
			ball.Name = "Boulder"
		else
			ball = part({
				Name = "Boulder",
				Shape = Enum.PartType.Ball,
				Size = Vector3.new(r * 2, r * 2, r * 2),
				Color = Color3.fromRGB(130, 120, 110),
				Material = Enum.Material.Slate,
			})
		end
		ball.CFrame = CFrame.new(x0, r, z)
		local speed = math.max(45, stage.ChaseSpeed * 1.6)
		local x, ang = x0, 0
		while (x1 - x) * dir > 0 and ball.Parent do
			local dt = task.wait()
			x += dir * speed * dt
			ang += speed * dt / r
			ball.CFrame = CFrame.new(x, r, z) * CFrame.Angles(0, 0, -dir * ang)
			hitNear(ball.Position - Vector3.new(0, r - 1, 0), r + 1.5, "Boulder", stage)
		end
		lane:Destroy()
		burst(ball.Position, Color3.fromRGB(130, 120, 110), 8, 1.6)
		ball:Destroy()
	end

	-- TORNADO: a dust swirl warns where it forms, then it wanders (or chases)
	-- (Desert: the Sand Tornado's own faceless mini twisters - Claude Design SHMeshes Strike_Desert. The funnel turns
	-- slowly and sways, the swirl of sand bands + junk whirls fast round it - both round the funnel's own up-axis)
	local TWISTER = {
		Funnel = Vector3.new(0.719, 9.55, 0),
		Swirl = Vector3.new(0.707, 9.69, -0.545),
		GlowSwirl = Vector3.new(-1.166, 9.2, -1.131),
	}
	local TWISTER_SCALE = 1.3
	local function makeTornado(pos, stage)
		local m = Instance.new("Model")
		m.Name = "Tornado"
		local twGroup = stage and ({ Desert = "Strike_Desert", Storm = "Strike_Storm" })[stage.Key] -- (same shape)
		if twGroup then
			local ps = {}
			for name in pairs(TWISTER) do
				local mp = SHMeshes.get(twGroup, name)
				if mp then
					mp.Size = mp.Size * TWISTER_SCALE
					mp.Parent = m
					ps[name] = mp
				end
			end
			if ps.Funnel and ps.Swirl then
				own(m)
				m.Parent = folder
				local list = {}
				for _, mp in pairs(ps) do
					table.insert(list, mp)
				end
				local function placeIt(p, t)
					local base = CFrame.new(p) * CFrame.Angles(math.sin(t * 1.3) * 0.06, 0, math.cos(t * 1.1) * 0.06)
					for name, mp in pairs(ps) do
						local turn = name == "Funnel" and t * 2 or t * 7
						mp.CFrame = base * CFrame.Angles(0, turn, 0) * CFrame.new(TWISTER[name] * TWISTER_SCALE)
					end
				end
				placeIt(pos, 0)
				return m, list, placeIt
			end
			m:ClearAllChildren()
		end
		local funnel = meshOf((stage and stage.Key == "Desert") and "TornadoSand" or "TornadoStorm", 34)
		if funnel then
			funnel.Parent = m
			own(m)
			m.Parent = folder
			local h = funnel.Size.Y
			local function placeIt(p, t)
				funnel.CFrame = CFrame.new(p + Vector3.new(0, h / 2, 0))
					* CFrame.Angles(math.sin(t * 1.3) * 0.08, t * 9, math.cos(t * 1.1) * 0.08)
			end
			placeIt(pos, 0)
			return m, { funnel }, placeIt
		end
		local rings = {}
		for i = 1, 6 do
			local w = 4 + i * 2.6
			table.insert(
				rings,
				part({
					Name = "Funnel",
					Shape = Enum.PartType.Cylinder,
					Size = Vector3.new(6, w, w),
					Color = Color3.fromRGB(170, 160, 145):Lerp(Color3.fromRGB(95, 92, 90), i / 6),
					Material = Enum.Material.SmoothPlastic,
					Transparency = 0.12 + i * 0.05,
					Parent = m,
				})
			)
		end
		own(m)
		m.Parent = folder
		local function placeIt(p, t)
			for k, ring in ipairs(rings) do
				local wob = Vector3.new(math.sin(t * 6 + k) * k * 0.5, 0, math.cos(t * 5 + k) * k * 0.5)
				ring.CFrame = CFrame.new(p + wob + Vector3.new(0, 3 + (k - 1) * 5.5, 0))
					* CFrame.Angles(0, t * 9 + k, math.pi / 2)
			end
		end
		return m, rings, placeIt
	end
	-- huntPlr (raids): it appears near them and follows them for a few seconds, slow enough to outrun
	-- (owner, 2026-10-21: "it looks busy" - up to 6 big twisters at once on the Desert. At most MAX_TWISTERS of the
	-- wandering ones per stage at a time; past that the strike is a sand burst there instead (Desert) or skipped)
	local MAX_TWISTERS = 3
	local twisters = {} -- [stage key] = how many are out
	function H.Tornado(stage, target, chasePlr, huntPlr, fastHunt)
		local capped = not chasePlr and not huntPlr
		if capped then
			if (twisters[stage.Key] or 0) >= MAX_TWISTERS then
				if stage.Key == "Desert" then
					return H.SandBurst(stage, target)
				end
				return
			end
			twisters[stage.Key] = (twisters[stage.Key] or 0) + 1
		end
		local ok, err = pcall(H.TornadoRun, stage, target, chasePlr, huntPlr, fastHunt)
		if capped then
			twisters[stage.Key] -= 1
		end
		if not ok then
			warn("[Hazards] tornado: " .. tostring(err))
		end
	end
	function H.TornadoRun(stage, target, chasePlr, huntPlr, fastHunt)
		-- (a raid boss's tornado forms off to your SIDE, not between you and the boss you're hitting)
		local side = (rng:NextNumber() < 0.5 and -1 or 1) * rng:NextNumber(16, 24)
		local pos = target
				and (huntPlr and not fastHunt and (target + Vector3.new(side, 0, rng:NextNumber(-6, 6))) or huntPlr and (target + Vector3.new(
					rng:NextNumber(-14, 14),
					0,
					-rng:NextNumber(14, 22)
				)) or (target + Vector3.new(rng:NextNumber(-25, 25), 0, -rng:NextNumber(30, 45))))
			or randomPoint(stage)
		pos = Vector3.new(
			math.clamp(pos.X, -HW + 8, HW - 8),
			0,
			math.clamp(pos.Z, stage.Z1 + 8, stage.Z0 + (chasePlr and 400 or -8))
		)
		warnCircle(pos, 9, Color3.fromRGB(230, 200, 140), 1.6)
		if not chasePlr and not huntPlr then
			launchOrb(stage, pos, 1.6, Color3.fromRGB(215, 175, 110), 3, Enum.Material.Sand)
		end
		task.wait(1.6)
		local m, rings, placeIt = makeTornado(pos, stage)
		stageSound(stage, "Tornado")
		local life = chasePlr and 9 or (huntPlr and fastHunt) and 5 or huntPlr and 3.5 or rng:NextNumber(10, 16)
		-- (a hunting tornado follows at 80% of the stage's pace: it visibly chases you, but at the recommended
		-- speed you outrun it)
		-- (a chase's aimed tornado - fastHunt - follows at 80% of the stage's pace: it visibly chases you, but at
		-- the recommended speed you outrun it. A RAID boss's tornado stays slow (16): owner "the tornados block
		-- the boss, i can't even hit him" - the fast ones had leaked into raids)
		local speed = chasePlr and (stage.ChaseSpeed * 0.95)
			or (huntPlr and fastHunt) and math.max(16, Config.ChaseWalk(stage, 1) * 0.8)
			or huntPlr and 16
			or 12
		local goal = randomPoint(stage)
		local t0 = os.clock()
		local spin = 0
		while os.clock() - t0 < life do
			local dt = task.wait()
			if chasePlr then
				local r = rootOf(chasePlr)
				if not r or r.Position.Z > Config.SafeZoneZ or not (Ctx.isChased and Ctx.isChased(chasePlr)) then
					break
				end
				goal = Vector3.new(r.Position.X, 0, r.Position.Z)
			elseif huntPlr then
				local r = rootOf(huntPlr)
				if not r or r.Position.Z > Config.SafeZoneZ then
					break -- (they made it out: it fizzles)
				end
				goal = Vector3.new(r.Position.X, 0, r.Position.Z)
			elseif (goal - pos).Magnitude < 4 then
				goal = randomPoint(stage)
			end
			local to = (goal - pos) * Vector3.new(1, 0, 1)
			if to.Magnitude > 0.1 then
				pos += to.Unit * math.min(to.Magnitude, speed * dt)
			end
			spin += dt
			placeIt(pos, spin)
			hitNear(pos, 7, "Tornado", stage)
		end
		for _, ring in ipairs(rings) do
			TweenService:Create(ring, TweenInfo.new(0.5), { Transparency = 1 }):Play()
		end
		Debris:AddItem(m, 0.6)
	end

	-- SANDSTORM: "Wind!" warning, then a strong gust pushes everyone sideways
	function H.Sandstorm(stage)
		local dir = Vector3.new(rng:NextNumber() < 0.5 and -1 or 1, 0, rng:NextNumber(-0.3, 0.3)).Unit
		local list = API.playersInStage(stage, 10)
		for _, plr in ipairs(list) do
			Ctx.notify(plr, "🌬️ Sandstorm coming! Hold on!", "hint")
			FxEvent:FireClient(plr, "Sound", "Wind")
		end
		task.wait(2)
		for _, plr in ipairs(API.playersInStage(stage, 10)) do
			if not bystander(plr, stage) then
				plr:SetAttribute(
					"ACGrace",
					math.max(plr:GetAttribute("ACGrace") or 0, workspace:GetServerTimeNow() + 4.5)
				) -- (anti-cheat: a game force)
				FxEvent:FireClient(plr, "Wind", dir * 28, 3.5)
			end
		end
	end

	-- BLACK HOLE: a purple swirl grows, then pulls everyone close toward it
	function H.BlackHole(stage, target, chasePlr)
		local pos = target and (target + Vector3.new(rng:NextNumber(-20, 20), 0, -35)) or randomPoint(stage)
		pos = Vector3.new(math.clamp(pos.X, -HW + 10, HW - 10), 0, pos.Z)
		-- (owner: "10000x cooler") the Devourer SPITS OUT a little black hole of its own (Claude Design SHMeshes
		-- Hole_Cosmic: a dark sphere, a photon ring, a blazing accretion disk) that grows, wanders and sucks you in
		local hole = shModel("Hole_Cosmic", { Hole = Vector3.new(0, 0, 0), GlowHole = Vector3.new(0, 0, 0) }, 1.9)
		if hole then
			launchOrb(stage, pos + Vector3.new(0, 7.5, 0), 1.0, Color3.fromRGB(150, 70, 255), 2.6, Enum.Material.Neon)
			task.wait(1.0)
			stageSound(stage, "Void")
			local g0 = os.clock()
			while os.clock() - g0 < 1.2 do
				hole.place(
					CFrame.new(pos + Vector3.new(0, 7.5, 0)) * CFrame.Angles(0, (os.clock() - g0) * 2, 0),
					(os.clock() - g0) / 1.2
				)
				task.wait()
			end
			local life = chasePlr and 9 or 10
			local t0 = os.clock()
			local lastPull = 0
			while os.clock() - t0 < life do
				local dt = task.wait()
				if chasePlr then
					local r = rootOf(chasePlr)
					if not r or r.Position.Z > Config.SafeZoneZ or not (Ctx.isChased and Ctx.isChased(chasePlr)) then
						break
					end
					local to = (Vector3.new(r.Position.X, 0, r.Position.Z) - pos)
					if to.Magnitude > 0.1 then
						pos += to.Unit * math.min(to.Magnitude, stage.ChaseSpeed * 0.9 * dt)
					end
				else
					pos += Vector3.new(math.sin(os.clock()) * 4 * dt, 0, 3 * dt)
				end
				hole.place(CFrame.new(pos + Vector3.new(0, 7.5, 0)) * CFrame.Angles(0, (os.clock() - t0) * 2.5, 0), 1)
				if os.clock() - lastPull > 0.5 then
					lastPull = os.clock()
					for _, plr in ipairs(API.playersInStage(stage, 30)) do
						local r = rootOf(plr)
						if r and (r.Position - pos).Magnitude < 45 then
							plr:SetAttribute(
								"ACGrace",
								math.max(plr:GetAttribute("ACGrace") or 0, workspace:GetServerTimeNow() + 1.5)
							)
							if not bystander(plr, stage) then
								FxEvent:FireClient(plr, "Pull", pos, 0.6, 22)
							end
						end
					end
				end
				hitNear(pos, 7.5, "BlackHole", stage)
			end
			local e0 = os.clock()
			while os.clock() - e0 < 0.4 do
				hole.place(CFrame.new(pos + Vector3.new(0, 7.5, 0)), 1 - (os.clock() - e0) / 0.4 * 0.95)
				task.wait()
			end
			hole.destroy()
			burst(pos + Vector3.new(0, 7.5, 0), Color3.fromRGB(255, 176, 74), 10, 0.8)
			return
		end
		local core = meshOf("BlackHole", 22)
		local full = Vector3.new(10, 10, 10)
		if core then
			core.Name = "BlackHole"
			full = core.Size
			core.Size = full * 0.05
			core.CFrame = CFrame.new(pos + Vector3.new(0, 6, 0))
		else
			core = part({
				Name = "BlackHole",
				Shape = Enum.PartType.Ball,
				Size = Vector3.new(1, 1, 1),
				Color = Color3.fromRGB(10, 0, 20),
				Material = Enum.Material.SmoothPlastic,
				CFrame = CFrame.new(pos + Vector3.new(0, 6, 0)),
			})
		end
		local halo = part({
			Name = "BlackHoleRing",
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(0.4, 2, 2),
			Color = Color3.fromRGB(170, 90, 255),
			Material = Enum.Material.Neon,
			Transparency = 0.3,
			CFrame = CFrame.new(pos + Vector3.new(0, 6, 0)) * CFrame.Angles(0, 0, math.pi / 2),
		})
		-- 25% bigger than the other disasters, like the Cosmic guardian
		TweenService:Create(core, TweenInfo.new(2.2), { Size = full }):Play()
		TweenService:Create(halo, TweenInfo.new(2.2), { Size = Vector3.new(0.5, 20, 20) }):Play()
		stageSound(stage, "Void")
		task.wait(2.2)
		local life = chasePlr and 9 or 10
		local t0 = os.clock()
		local spin = 0
		local lastPull = 0
		while os.clock() - t0 < life do
			local dt = task.wait()
			if chasePlr then
				local r = rootOf(chasePlr)
				if not r or r.Position.Z > Config.SafeZoneZ or not (Ctx.isChased and Ctx.isChased(chasePlr)) then
					break
				end
				local to = (Vector3.new(r.Position.X, 0, r.Position.Z) - pos)
				if to.Magnitude > 0.1 then
					pos += to.Unit * math.min(to.Magnitude, stage.ChaseSpeed * 0.9 * dt)
				end
			else
				pos += Vector3.new(math.sin(os.clock()) * 4 * dt, 0, 3 * dt)
			end
			spin += dt * 3
			core.CFrame = CFrame.new(pos + Vector3.new(0, 7.5, 0)) * CFrame.Angles(0.25, spin * 2, 0)
			halo.CFrame = CFrame.new(pos + Vector3.new(0, 7.5, 0)) * CFrame.Angles(spin, 0, math.pi / 2)
			if os.clock() - lastPull > 0.5 then
				lastPull = os.clock()
				for _, plr in ipairs(API.playersInStage(stage, 30)) do
					local r = rootOf(plr)
					if r and (r.Position - pos).Magnitude < 45 then
						plr:SetAttribute(
							"ACGrace",
							math.max(plr:GetAttribute("ACGrace") or 0, workspace:GetServerTimeNow() + 1.5)
						) -- (anti-cheat: a game force)
						if not bystander(plr, stage) then
							FxEvent:FireClient(plr, "Pull", pos, 0.6, 22)
						end
					end
				end
			end
			hitNear(pos, 7.5, "BlackHole", stage)
		end
		TweenService:Create(core, TweenInfo.new(0.5), { Size = Vector3.new(0.5, 0.5, 0.5) }):Play()
		TweenService:Create(halo, TweenInfo.new(0.5), { Size = Vector3.new(0.4, 0.5, 0.5), Transparency = 1 }):Play()
		Debris:AddItem(core, 0.6)
		Debris:AddItem(halo, 0.6)
	end

	-- VOID RIFT (Cosmic's own strike, owner: "isn't cosmic's disaster black hole, why meteors"): a purple
	-- circle, then a small black hole tears open right there, sucks in for a moment and collapses.
	-- Same warning time and reach as a meteor, so the stage plays the same - it just looks like space.
	function H.VoidRift(stage, target)
		local pos = target or randomPoint(stage)
		local warn = math.max(0.9, 1.6 - stage.Index * 0.1)
		warnCircle(pos, 8, Color3.fromRGB(170, 90, 255), warn)
		launchOrb(stage, pos, warn - 0.25, Color3.fromRGB(150, 70, 255), 2.4, Enum.Material.Neon) -- (spat by the Devourer)
		-- (owner: "10000x cooler") a jagged TEAR in space rips open (Claude Design SHMeshes Rift_Cosmic), stars inside
		local rift =
			shModel("Rift_Cosmic", { Rift = Vector3.new(-0.06, 4.1, 0), GlowRift = Vector3.new(0, 4.1, 0) }, 1.35)
		if rift then
			task.wait(warn - 0.25)
			local cf = CFrame.new(pos) * CFrame.Angles(0, rng:NextNumber(0, math.pi * 2), 0)
			local t0 = os.clock()
			while os.clock() - t0 < 0.22 do -- it TEARS open (wide + tall from a slit)
				local u = (os.clock() - t0) / 0.22
				rift.place(cf, 0.1 + 0.9 * u, 0.4 + 0.6 * math.sqrt(u))
				task.wait()
			end
			rift.place(cf, 1)
			stageSound(stage, "Void")
			hitNear(pos, 8.5, "VoidRift", stage)
			burst(pos + Vector3.new(0, 3, 0), Color3.fromRGB(200, 120, 255), 10, 0.8)
			local h0 = os.clock()
			while os.clock() - h0 < 0.7 do -- it crackles
				rift.place(
					cf * CFrame.Angles(0, math.sin((os.clock() - h0) * 40) * 0.04, 0),
					1 + math.sin((os.clock() - h0) * 30) * 0.05,
					1
				)
				task.wait()
			end
			local c0 = os.clock()
			while os.clock() - c0 < 0.18 do -- and SNAPS shut
				rift.place(cf, 1 - (os.clock() - c0) / 0.18 * 0.95, 1)
				task.wait()
			end
			rift.destroy()
			burst(pos + Vector3.new(0, 3, 0), Color3.fromRGB(255, 90, 216), 6, 0.6)
			return
		end
		task.wait(warn - 0.25)
		local core = meshOf("BlackHole", 9)
		local full = Vector3.new(6, 6, 6)
		if core then
			core.Name = "VoidRift"
			full = core.Size
		else
			core = part({
				Name = "VoidRift",
				Shape = Enum.PartType.Ball,
				Size = full,
				Color = Color3.fromRGB(10, 0, 20),
				Material = Enum.Material.SmoothPlastic,
			})
		end
		core.Size = full * 0.05
		core.CFrame = CFrame.new(pos + Vector3.new(0, 3.5, 0))
		local halo = part({
			Name = "VoidRiftRing",
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(0.3, 1, 1),
			Color = Color3.fromRGB(170, 90, 255),
			Material = Enum.Material.Neon,
			Transparency = 0.2,
			CFrame = CFrame.new(pos + Vector3.new(0, 3.5, 0)) * CFrame.Angles(0, 0, math.pi / 2),
		})
		TweenService:Create(core, TweenInfo.new(0.25, Enum.EasingStyle.Back), { Size = full }):Play()
		TweenService:Create(halo, TweenInfo.new(0.25), { Size = Vector3.new(0.3, 17, 17) }):Play()
		task.wait(0.25)
		stageSound(stage, "Void")
		hitNear(pos, 8.5, "VoidRift", stage)
		local t0 = os.clock()
		while os.clock() - t0 < 0.7 and core.Parent do
			task.wait()
			local k = (os.clock() - t0) * 9
			core.CFrame = CFrame.new(pos + Vector3.new(0, 3.5, 0)) * CFrame.Angles(0.3, k, 0)
			halo.CFrame = CFrame.new(pos + Vector3.new(0, 3.5, 0)) * CFrame.Angles(k, 0, math.pi / 2)
		end
		burst(pos, Color3.fromRGB(170, 90, 255), 8, 1.2)
		TweenService:Create(core, TweenInfo.new(0.2), { Size = full * 0.05 }):Play()
		TweenService:Create(halo, TweenInfo.new(0.2), { Size = Vector3.new(0.3, 0.5, 0.5), Transparency = 1 }):Play()
		Debris:AddItem(core, 0.25)
		Debris:AddItem(halo, 0.25)
	end

	-- LAVA CRACK: the ground glows dark red in a strip, then splits open into lava for a few
	-- seconds (blocks the straight way home: run around it)
	function H.LavaCrack(stage, target)
		local pos = target or randomPoint(stage)
		local w, d = rng:NextNumber(16, 28), rng:NextNumber(3.2, 4.6)
		local cf = CFrame.new(math.clamp(pos.X, -HW + 6, HW - 6), 0.12, pos.Z)
			* CFrame.Angles(0, rng:NextNumber(-0.5, 0.5), 0)
		local warn = part({
			Name = "Warning",
			Size = Vector3.new(w, 0.2, d),
			Color = Color3.fromRGB(130, 20, 10),
			Material = Enum.Material.Neon,
			Transparency = 0.5,
			CFrame = cf,
		})
		stageSound(stage, "LavaBurst")
		launchOrb(stage, cf.Position, 1.3, Color3.fromRGB(255, 110, 25), 2.4, Enum.Material.Neon)
		task.wait(1.3)
		warn:Destroy()
		local lava = part({
			Name = "LavaCrack",
			Size = Vector3.new(w, 0.5, d),
			Color = Color3.fromRGB(255, 105, 20),
			Material = Enum.Material.Neon,
			CFrame = cf,
		})
		local fire = Instance.new("Fire")
		fire.Size, fire.Heat, fire.Color, fire.SecondaryColor =
			5, 8, Color3.fromRGB(255, 150, 40), Color3.fromRGB(255, 60, 20)
		fire.Parent = lava
		burst(cf.Position, Color3.fromRGB(255, 120, 40), 6, 1.2)
		-- (owner: strikes "1000x better looking") the ground SPLITS: jagged slabs of dark rock heave up along both
		-- edges of the lava, tipped back away from it, and lava bubbles swell + pop in it while it's open
		local lips = {}
		for side = -1, 1, 2 do
			local n = math.max(3, math.floor(w / 3))
			for k = 0, n - 1 do
				local x = -w / 2 + (k + 0.5) * (w / n)
				local h = rng:NextNumber(0.9, 1.8)
				local slab = part({
					Name = "LavaLip",
					Size = Vector3.new(w / n * 0.95, 0.1, 1.2),
					Color = k % 2 == 0 and Color3.fromRGB(45, 32, 30) or Color3.fromRGB(62, 46, 42),
					Material = Enum.Material.Slate,
					CFrame = cf
						* CFrame.new(x, 0, side * (d / 2 + 0.55))
						* CFrame.Angles(side * -0.45, 0, rng:NextNumber(-0.15, 0.15)),
				})
				TweenService:Create(slab, TweenInfo.new(0.25, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {
					Size = Vector3.new(w / n * 0.95, h, 1.2),
					CFrame = slab.CFrame * CFrame.new(0, h / 2, 0),
				}):Play()
				table.insert(lips, slab)
			end
		end
		local bubbling = true
		task.spawn(function()
			while bubbling do
				local b = part({
					Name = "LavaBubble",
					Shape = Enum.PartType.Ball,
					Size = Vector3.one * 0.4,
					Color = Color3.fromRGB(255, 150, 40),
					Material = Enum.Material.Neon,
					CFrame = cf * CFrame.new(rng:NextNumber(-w / 2 + 1, w / 2 - 1), 0.3, rng:NextNumber(-d / 3, d / 3)),
				})
				local sz = rng:NextNumber(1.2, 2.2)
				TweenService:Create(b, TweenInfo.new(0.5), { Size = Vector3.one * sz }):Play()
				task.delay(0.5, function()
					burst(b.Position - Vector3.new(0, 1, 0), Color3.fromRGB(255, 120, 30), 3, 0.4)
					b:Destroy()
				end)
				task.wait(rng:NextNumber(0.2, 0.4))
			end
		end)
		local t0 = os.clock()
		while os.clock() - t0 < 5 do
			task.wait(0.1)
			for _, plr in ipairs(API.playersInStage(stage, 4)) do
				local r = rootOf(plr)
				if r then
					local lp = cf:PointToObjectSpace(r.Position)
					if math.abs(lp.X) < w / 2 + 1 and math.abs(lp.Z) < d / 2 + 1 and lp.Y < 6 then
						hitPlayer(plr, r.Position - cf.LookVector * 4, "Meteor", stage)
					end
				end
			end
		end
		fire.Enabled = false
		bubbling = false
		TweenService:Create(lava, TweenInfo.new(0.6), { Transparency = 1, Color = Color3.fromRGB(60, 30, 25) }):Play()
		Debris:AddItem(lava, 0.7)
		for _, slab in ipairs(lips) do -- (the rock settles back down)
			TweenService:Create(slab, TweenInfo.new(0.6), {
				CFrame = slab.CFrame - Vector3.new(0, slab.Size.Y / 2, 0),
				Transparency = 1,
			}):Play()
			Debris:AddItem(slab, 0.65)
		end
	end

	-- ACID RAIN (Jungle): a green circle, then a burst of acid drops splashes down and leaves a
	-- bubbling puddle that burns for a couple of seconds
	function H.AcidRain(stage, target)
		local pos = target or randomPoint(stage)
		warnCircle(pos, 7, Color3.fromRGB(120, 255, 60), 1.1)
		-- (owner: "10000x cooler") the Toxic Flytrap SPITS a big glob of acid at you, if it's out
		local from = launchFrom(stage, pos)
		if from then
			local glob = part({
				Name = "AcidGlob",
				Shape = Enum.PartType.Ball,
				Size = Vector3.new(2.6, 2.6, 2.6),
				Color = Color3.fromRGB(150, 255, 60),
				Material = Enum.Material.Neon,
				CFrame = CFrame.new(from),
			})
			local a0, a1 = Instance.new("Attachment"), Instance.new("Attachment")
			a0.Position, a1.Position = Vector3.new(0, 0.8, 0), Vector3.new(0, -0.8, 0)
			a0.Parent, a1.Parent = glob, glob
			local tr = Instance.new("Trail")
			tr.Attachment0, tr.Attachment1 = a0, a1
			tr.Color = ColorSequence.new(Color3.fromRGB(180, 255, 80))
			tr.Transparency = NumberSequence.new(0.2, 1)
			tr.Lifetime = 0.35
			tr.FaceCamera = true
			tr.Parent = glob
			lob(from, pos + Vector3.new(0, 1, 0), 1.1, glob, nil, 2)
		else
			task.wait(0.75)
		end
		for _ = 1, from and 0 or 9 do
			local off = Vector3.new(rng:NextNumber(-5, 5), 0, rng:NextNumber(-5, 5))
			local drop = part({
				Name = "AcidDrop",
				Size = Vector3.new(0.7, 2.4, 0.7),
				Color = Color3.fromRGB(150, 255, 60),
				Material = Enum.Material.Neon,
				CFrame = CFrame.new(pos + off + Vector3.new(0, 60, 0)),
			})
			TweenService:Create(drop, TweenInfo.new(0.35, Enum.EasingStyle.Quad, Enum.EasingDirection.In), {
				CFrame = CFrame.new(pos + off + Vector3.new(0, 1, 0)),
			}):Play()
			Debris:AddItem(drop, 0.37)
		end
		if not from then
			task.wait(0.35)
		end
		burst(pos, Color3.fromRGB(140, 255, 70), 14, 0.9)
		stageSound(stage, "AcidHiss")
		hitNear(pos, 7.5, "AcidRain", stage)
		local puddle = part({
			Name = "AcidPuddle",
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(0.3, 12, 12),
			Color = Color3.fromRGB(120, 230, 50),
			Material = Enum.Material.Neon,
			Transparency = 0.35,
			CFrame = CFrame.new(pos + Vector3.new(0, 0.15, 0)) * CFrame.Angles(0, 0, math.pi / 2),
		})
		local bub = Instance.new("ParticleEmitter")
		bub.Texture = "rbxasset://textures/particles/sparkles_main.dds"
		bub.Color = ColorSequence.new(Color3.fromRGB(190, 255, 120))
		bub.Rate, bub.Lifetime, bub.Speed = 18, NumberRange.new(0.5, 0.9), NumberRange.new(2, 4)
		bub.Size = NumberSequence.new(0.6, 0)
		bub.Parent = puddle
		-- big acid bubbles swelling + popping in it, puffs of green steam rising
		local t0 = os.clock()
		local nextBub = 0
		while os.clock() - t0 < 2.5 do
			task.wait(0.2)
			hitNear(pos, 5.5, "AcidRain", stage)
			if os.clock() > nextBub then
				nextBub = os.clock() + 0.25
				local a, d = rng:NextNumber(0, math.pi * 2), rng:NextNumber(0, 4.5)
				local b = part({
					Name = "AcidBubble",
					Shape = Enum.PartType.Ball,
					Size = Vector3.one * 0.4,
					Color = Color3.fromRGB(190, 255, 110),
					Material = Enum.Material.Neon,
					Transparency = 0.2,
					CFrame = CFrame.new(pos + Vector3.new(math.cos(a) * d, 0.4, math.sin(a) * d)),
				})
				TweenService:Create(b, TweenInfo.new(0.4), { Size = Vector3.one * rng:NextNumber(1, 1.8) }):Play()
				task.delay(0.4, function()
					local puff = part({
						Name = "AcidSteam",
						Shape = Enum.PartType.Ball,
						Size = Vector3.one * 1.2,
						Color = Color3.fromRGB(170, 230, 120),
						Material = Enum.Material.SmoothPlastic,
						Transparency = 0.5,
						CFrame = b.CFrame,
					})
					b:Destroy()
					TweenService:Create(
						puff,
						TweenInfo.new(0.9),
						{ Size = Vector3.one * 3, Transparency = 1, CFrame = puff.CFrame + Vector3.new(0, 4, 0) }
					):Play()
					Debris:AddItem(puff, 0.95)
				end)
			end
		end
		bub.Enabled = false
		TweenService:Create(puddle, TweenInfo.new(0.5), { Transparency = 1 }):Play()
		Debris:AddItem(puddle, 0.55)
	end

	local SHROOM = { Shroom = Vector3.new(0, 3.38, 0), GlowShroom = Vector3.new(-0.298, 3.86, -0.368) } -- (design centres, x/z flipped)
	-- SPORE CLOUD (Jungle): a toxic mushroom pushes up, swells, then bursts into a poison cloud
	function H.SporeCloud(stage, target)
		local pos = target or randomPoint(stage)
		warnCircle(pos, 8, Color3.fromRGB(190, 90, 255), 1.3)
		launchOrb(stage, pos, 0.6, Color3.fromRGB(200, 255, 90), 1.4, Enum.Material.Neon) -- (a spore pod from the Flytrap)
		-- (owner: "10000x cooler") a big poisonous mushroom bursts up out of the ground (Claude Design SHMeshes
		-- Shroom_Jungle), swells - and POPS into the spore cloud
		local shroom = shModel("Shroom_Jungle", SHROOM, 1.0)
		if shroom then
			local cf = CFrame.new(pos) * CFrame.Angles(0, rng:NextNumber(0, 6.28), 0)
			local t1 = os.clock()
			while os.clock() - t1 < 1.2 do
				local u = (os.clock() - t1) / 1.2
				local e = 1 - (1 - u) ^ 3
				shroom.place(cf, 0.2 + 0.8 * e + (u > 0.8 and math.sin((u - 0.8) * 60) * 0.06 or 0), 0.1 + 0.9 * e)
				task.wait()
			end
			shroom.place(cf, 1.25, 1.1) -- (swollen, about to pop)
			task.wait(0.1)
			shroom.destroy()
			burst(pos + Vector3.new(0, 4, 0), Color3.fromRGB(170, 70, 230), 12, 1)
		end
		local stem = part({
			Name = "Spore",
			Size = Vector3.new(1.6, 0.2, 1.6),
			Color = Color3.fromRGB(230, 220, 200),
			CFrame = CFrame.new(pos),
		})
		local cap = part({
			Name = "Spore",
			Shape = Enum.PartType.Ball,
			Size = Vector3.new(1, 1, 1),
			Color = Color3.fromRGB(170, 70, 230),
			Material = Enum.Material.SmoothPlastic,
			CFrame = CFrame.new(pos),
		})
		if shroom then
			stem.Transparency, cap.Transparency = 1, 1
		end
		TweenService:Create(
			stem,
			TweenInfo.new(1.2),
			{ Size = Vector3.new(1.6, 4, 1.6), CFrame = CFrame.new(pos + Vector3.new(0, 2, 0)) }
		):Play()
		TweenService:Create(
			cap,
			TweenInfo.new(1.2),
			{ Size = Vector3.new(6, 3.4, 6), CFrame = CFrame.new(pos + Vector3.new(0, 4.4, 0)) }
		):Play()
		task.wait(shroom and 0 or 1.3)
		stem:Destroy()
		cap:Destroy()
		local cloud = part({
			Name = "SporeCloud",
			Shape = Enum.PartType.Ball,
			Size = Vector3.new(4, 4, 4),
			Color = Color3.fromRGB(150, 210, 80),
			Material = Enum.Material.SmoothPlastic,
			Transparency = 0.45,
			CFrame = CFrame.new(pos + Vector3.new(0, 3, 0)),
		})
		local smoke = Instance.new("ParticleEmitter")
		smoke.Texture = "rbxasset://textures/particles/smoke_main.dds"
		smoke.Color = ColorSequence.new(Color3.fromRGB(160, 230, 80), Color3.fromRGB(170, 90, 230))
		smoke.Rate, smoke.Lifetime, smoke.Speed = 25, NumberRange.new(1, 1.8), NumberRange.new(1, 3)
		smoke.Size = NumberSequence.new(4, 9)
		smoke.Transparency = NumberSequence.new(0.5, 1)
		smoke.SpreadAngle = Vector2.new(180, 180)
		smoke.Parent = cloud
		TweenService:Create(cloud, TweenInfo.new(0.4), { Size = Vector3.new(17, 13, 17) }):Play()
		stageSound(stage, "SporePuff")
		local t0 = os.clock()
		while os.clock() - t0 < 4 do
			task.wait(0.2)
			hitNear(pos, 8, "SporeCloud", stage)
		end
		smoke.Enabled = false
		TweenService:Create(cloud, TweenInfo.new(0.8), { Transparency = 1, Size = Vector3.new(22, 16, 22) }):Play()
		Debris:AddItem(cloud, 1.5)
	end

	-- TSUNAMI (Abyss): a band across the lane flashes, then a wall of water sweeps across it from one
	-- side to the other. Get out of the band (forward or back) before it comes through!
	function H.Tsunami(stage, target)
		local pos = target or randomPoint(stage)
		-- (owner 2026-10-24: "the tsunami strikes are un escapable" - the band was 22 deep with a 0.9 s warning, centred
		-- on where you were heading: ~12 studs to run in under a second. Now 14 deep, 1.4 s, and it only catches you
		-- INSIDE the band)
		local depth = 14
		local band = part({
			Name = "Warning",
			Size = Vector3.new(HW * 2, 0.2, depth),
			Color = Color3.fromRGB(60, 160, 255),
			Material = Enum.Material.Neon,
			Transparency = 0.6,
			CFrame = CFrame.new(0, 0.15, pos.Z),
		})
		stageSound(stage, "WaveCrash")
		launchOrb(stage, Vector3.new(0, 1, pos.Z), 0.9, Color3.fromRGB(110, 230, 255), 2.6, Enum.Material.Neon) -- (the Living Tsunami flings it)
		task.wait(1.4) -- (was 0.9: unescapable)
		band:Destroy()
		local dir = rng:NextNumber() < 0.5 and -1 or 1
		-- THE WAVE: a curling wall of water (a body + a curl folding over the top + a foamy crest) with the
		-- Kraken's tentacles thrashing up out of it. Everything is built round (0, 0, 0) and moved as one.
		local pieces = {} -- { part, offset CFrame }
		-- (each piece starts where the wave starts - built at (0, 0, 0) and only moved by the loop below, they stood at
		-- the map's origin = the hub's safe line meanwhile: owner "whenever theres a LIVE disaster it spawns here")
		local start = CFrame.new(-dir * HW, 0, pos.Z)
		local function piece(props, off)
			props.CFrame = start * off
			local q = part(props)
			table.insert(pieces, { q, off })
			return q
		end
		local WATER, WATER2, DEEP =
			Color3.fromRGB(40, 150, 235), Color3.fromRGB(80, 190, 250), Color3.fromRGB(20, 90, 170)
		piece({
			Name = "Tsunami",
			Size = Vector3.new(9, 10, depth),
			Color = DEEP,
			Material = Enum.Material.Glass,
			Transparency = 0.15,
		}, CFrame.new(-dir * 1, 5, 0))
		for k = 0, 5 do -- the curl: slabs rotating up and over toward where it's going
			local a = math.rad(k * 32)
			local r = 6
			piece(
				{
					Name = "Tsunami",
					Size = Vector3.new(4.2, 2.6, depth),
					Color = k % 2 == 0 and WATER or WATER2,
					Material = Enum.Material.Glass,
					Transparency = 0.2,
				},
				CFrame.new(
					-dir * 1 + dir * math.sin(a) * r * 0.9,
					10 + (1 - math.cos(a)) * r * 0.5 + math.sin(a) * 2,
					0
				) * CFrame.Angles(0, 0, -dir * a)
			)
		end
		for k = 0, 6 do -- foam along the crest
			piece({
				Name = "Tsunami",
				Shape = Enum.PartType.Ball,
				Size = Vector3.new(3.4, 3.4, 3.4),
				Color = Color3.fromRGB(240, 250, 255),
				Material = Enum.Material.SmoothPlastic,
			}, CFrame.new(dir * 4.5, 15.5 + (k % 2) * 0.8, -depth / 2 + 1.5 + k * (depth - 3) / 6))
		end
		-- kraken tentacles bursting out of the wave (each a chain of balls getting thinner, curling over)
		local KR, KR2, SU = Color3.fromRGB(150, 40, 80), Color3.fromRGB(115, 28, 62), Color3.fromRGB(255, 200, 210)
		local tents = {}
		for t = 1, 3 do
			local z = -depth / 2 + depth * (t - 0.5) / 3
			local segs = {}
			for k = 0, 8 do
				local d = 3.6 - k * 0.3
				segs[k] = piece({
					Name = "Tsunami",
					Shape = Enum.PartType.Ball,
					Size = Vector3.new(d, d, d),
					Color = k % 2 == 0 and KR or KR2,
					Material = Enum.Material.SmoothPlastic,
				}, CFrame.new())
			end
			table.insert(tents, { Z = z, Segs = segs, Phase = t * 1.7 })
		end
		local sucker = {}
		for t = 1, #tents do -- a pink sucker stripe on each tentacle
			for k = 1, 7, 2 do
				sucker[#sucker + 1] = {
					tents[t],
					k,
					piece({
						Name = "Tsunami",
						Shape = Enum.PartType.Ball,
						Size = Vector3.new(1.3, 1.3, 1.3),
						Color = SU,
						Material = Enum.Material.SmoothPlastic,
					}, CFrame.new()),
				}
			end
		end
		local foamTop = pieces[#pieces - #sucker - #tents * 9][1]
		local spray = Instance.new("ParticleEmitter")
		spray.Texture = "rbxasset://textures/particles/smoke_main.dds"
		spray.Color = ColorSequence.new(Color3.fromRGB(220, 245, 255))
		spray.Rate, spray.Lifetime, spray.Speed = 60, NumberRange.new(0.5, 0.9), NumberRange.new(6, 14)
		spray.Size = NumberSequence.new(2.5, 6)
		spray.Transparency = NumberSequence.new(0.3, 1)
		spray.Parent = foamTop
		local function tentPose(tn, now)
			-- rises out of the wave and whips over the top toward where it's going
			local pts = {}
			for k = 0, 8 do
				local u = k / 8
				local wav = math.sin(now * 5 + tn.Phase + u * 4) * 1.4 * u
				local up = 8 + u * 24
				local over = dir * (u * u * 11)
				pts[k] = Vector3.new(-dir * 2 + over + wav * 0.4, up - u * u * 7, tn.Z + wav)
			end
			return pts
		end
		local x, speed = -dir * HW, 160 -- (was 85: ~2.4 s to cross the lane, now ~1.2 s)
		while math.abs(x) <= HW + 1 do
			local dt = task.wait()
			x += dir * speed * dt
			local base = CFrame.new(x, 0, pos.Z)
			local now = os.clock()
			local parts, cfs = {}, {}
			for _, tn in ipairs(tents) do
				local pts = tentPose(tn, now)
				for k = 0, 8 do
					tn.Segs[k].CFrame = base * CFrame.new(pts[k])
				end
				tn.Pts = pts
			end
			for _, sk in ipairs(sucker) do
				local tn, k, q = sk[1], sk[2], sk[3]
				q.CFrame = base * CFrame.new(tn.Pts[k] + Vector3.new(-dir * 0.9, -0.3, 0))
			end
			for _, pc in ipairs(pieces) do
				local q = pc[1]
				if q.Shape ~= Enum.PartType.Ball or q.Color == Color3.fromRGB(240, 250, 255) then
					table.insert(parts, q)
					table.insert(cfs, base * pc[2])
				end
			end
			workspace:BulkMoveTo(parts, cfs, Enum.BulkMoveMode.FireCFrameChanged)
			local only = ownerNow() -- (a chase's wave only hits its own runner)
			for _, plr in ipairs(Players:GetPlayers()) do
				local r = (only == nil or plr == only) and rootOf(plr)
				if
					r
					and r.Position.Z < Config.SafeZoneZ
					and math.abs(r.Position.Z - pos.Z) < depth / 2 - 0.5
					and math.abs(r.Position.X - x) < 5
				then
					hitPlayer(plr, Vector3.new(x - dir * 6, 0, r.Position.Z), "Tsunami", stage)
				end
			end
		end
		for _, pc in ipairs(pieces) do
			pc[1]:Destroy()
		end
	end

	-- WHIRLPOOL (Abyss): the floor turns into a swirling pool that drags everyone near it in
	local POOL = { Pool = Vector3.new(0, 1.7, 0), GlowPool = Vector3.new(-1.916, 0.643, 0.032) } -- (design centres, x/z flipped)
	function H.Whirlpool(stage, target)
		local pos = target or randomPoint(stage)
		warnCircle(pos, 12, Color3.fromRGB(60, 200, 255), 1.4)
		launchOrb(stage, pos, 1.4, Color3.fromRGB(110, 230, 255), 2.4, Enum.Material.Neon) -- (flung by the Living Tsunami)
		task.wait(1.4)
		-- (owner: "10000x cooler") a MAELSTROM opens (Claude Design SHMeshes Pool_Abyss): stepped rings of water
		-- spiralling down into a glowing eye, foam, a shark fin + wreckage circling - it spins up, then drains away
		local pool = shModel("Pool_Abyss", POOL, 1.0)
		local rings = {}
		for i = 1, pool and 0 or 3 do
			table.insert(
				rings,
				part({
					Name = "Whirlpool",
					Shape = Enum.PartType.Cylinder,
					Size = Vector3.new(0.3 + i * 0.05, 26 - i * 6, 26 - i * 6),
					Color = Color3.fromRGB(30, 90 + i * 40, 200 + i * 15),
					Material = i == 3 and Enum.Material.Neon or Enum.Material.Glass,
					Transparency = 0.25,
					CFrame = CFrame.new(pos + Vector3.new(0, 0.2 + i * 0.05, 0)) * CFrame.Angles(0, 0, math.pi / 2),
				})
			)
		end
		stageSound(stage, "WaveCrash")
		local t0, lastPull = os.clock(), 0
		local spinA = 0
		while os.clock() - t0 < 5 do
			local dt = task.wait()
			for i, r in ipairs(rings) do
				r.CFrame = r.CFrame * CFrame.Angles(dt * (2 + i * 1.5), 0, 0)
			end
			if pool then
				local age = os.clock() - t0
				spinA += dt * (1.5 + math.min(age, 1) * 2.5)
				local k = math.min(age / 0.4, 1) * (age > 4.5 and math.max(0, (5 - age) / 0.5) or 1)
				pool.place(CFrame.new(pos) * CFrame.Angles(0, spinA, 0), math.max(k, 0.05), math.max(k, 0.05))
			end
			if os.clock() - lastPull > 0.5 then
				lastPull = os.clock()
				for _, plr in ipairs(API.playersInStage(stage, 30)) do
					local r = rootOf(plr)
					if r and (r.Position - pos).Magnitude < 28 then
						plr:SetAttribute(
							"ACGrace",
							math.max(plr:GetAttribute("ACGrace") or 0, workspace:GetServerTimeNow() + 1.5)
						) -- (anti-cheat: a game force)
						if not bystander(plr, stage) then
							FxEvent:FireClient(plr, "Pull", pos, 0.6, 20)
						end
					end
				end
			end
			hitNear(pos, 4.5, "Whirlpool", stage)
		end
		if pool then
			pool.destroy()
		end
		for _, r in ipairs(rings) do
			TweenService:Create(r, TweenInfo.new(0.5), { Transparency = 1 }):Play()
			Debris:AddItem(r, 0.55)
		end
	end

	-- ICE PATCH (Frozen): a sheet of ice freezes over the floor for a while; step on it and you SLIDE
	-- (ClientFX keeps your momentum while Humanoid.FloorMaterial is Ice). Owner: "1000x better looking" - the frost
	-- now CREEPS out from the middle, a crust of ice crystals rises round its edge (Claude Design SHMeshes Rim_Frozen,
	-- stretched to the patch), frost sparkles glint on it, and at the end it cracks and melts away.
	local RIM = { Rim = Vector3.new(-0.035, 1.302, 0), GlowRim = Vector3.new(0.195, 0.6, -0.213) }
	local RIM_HALF = Vector3.new(10, 1, 8) -- (the rim model's half-size in design: x 10, z 8)
	function H.IcePatch(stage, target)
		local pos = target or randomPoint(stage)
		warnCircle(pos, 9, Color3.fromRGB(170, 230, 255), 0.9)
		launchOrb(stage, pos, 0.9, Color3.fromRGB(190, 240, 255), 2.2, Enum.Material.Neon)
		task.wait(0.9)
		local sx, sz = rng:NextNumber(16, 24), rng:NextNumber(12, 20)
		local turn = CFrame.Angles(0, rng:NextNumber(0, math.pi), 0)
		local ice = part({
			Name = "IcePatch",
			Size = Vector3.new(1, 0.3, 1),
			Color = Color3.fromRGB(190, 235, 255),
			Material = Enum.Material.Ice,
			Transparency = 0.15,
			Reflectance = 0.15,
			CanCollide = true,
			CFrame = CFrame.new(pos + Vector3.new(0, 0.12, 0)) * turn,
		})
		ice.CanQuery = true
		stageSound(stage, "IcicleCrack")
		-- the frost creeps out from the middle (0.4 s)
		TweenService:Create(ice, TweenInfo.new(0.4, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
			Size = Vector3.new(sx, 0.3, sz),
		}):Play()
		-- the crystal crust rises round the edge
		local rim = {}
		local scale = Vector3.new(sx / 2 / RIM_HALF.X, 1, sz / 2 / RIM_HALF.Z)
		for name, off in pairs(RIM) do
			local mp = SHMeshes.get("Rim_Frozen", name)
			if mp then
				local full = mp.Size * scale
				mp.Size = Vector3.new(full.X, 0.05, full.Z)
				local cf = CFrame.new(pos) * turn * CFrame.new(off * scale)
				mp.CFrame = cf - Vector3.new(0, off.Y, 0)
				own(mp)
				mp.Parent = folder
				TweenService:Create(mp, TweenInfo.new(0.45, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {
					Size = full,
					CFrame = cf,
				}):Play()
				table.insert(rim, mp)
			end
		end
		task.wait(7)
		-- it cracks, then melts away
		local cracks = {}
		for i = 1, 5 do
			local ang = i / 5 * math.pi * 2 + rng:NextNumber(-0.3, 0.3)
			local len = math.min(sx, sz) * rng:NextNumber(0.25, 0.4)
			table.insert(
				cracks,
				part({
					Name = "IceCrack",
					Size = Vector3.new(0.3, 0.05, len),
					Color = Color3.fromRGB(90, 140, 180),
					Material = Enum.Material.SmoothPlastic,
					CFrame = CFrame.new(pos + Vector3.new(0, 0.3, 0))
						* CFrame.Angles(0, ang, 0)
						* CFrame.new(0, 0, -len / 2),
				})
			)
		end
		stageSound(stage, "GlassSmash")
		task.wait(0.25)
		for _, x in ipairs(cracks) do
			TweenService:Create(x, TweenInfo.new(0.8), { Transparency = 1 }):Play()
			Debris:AddItem(x, 0.85)
		end
		for _, mp in ipairs(rim) do
			TweenService:Create(mp, TweenInfo.new(0.8), {
				Size = Vector3.new(mp.Size.X, 0.05, mp.Size.Z),
				CFrame = mp.CFrame - Vector3.new(0, mp.Size.Y / 2, 0),
			}):Play()
			Debris:AddItem(mp, 0.85)
		end
		TweenService:Create(ice, TweenInfo.new(0.8), { Transparency = 1 }):Play()
		task.wait(0.8)
		ice:Destroy()
	end

	-- GUMBALL (Candy): a lane lights up, then a giant shiny gumball rolls down it AT you - from the hub side, into the
	-- stage (owner: "gum gobbler disaster strike is also shooting backwards?" - it rolled from 70 studs behind you
	-- toward the hub at chase speed, so a runner heading home just left it behind). Sidestep out of the lane!
	function H.Gumball(stage, target)
		local x = target and math.clamp(target.X + rng:NextNumber(-4, 4), -HW + 6, HW - 6)
			or rng:NextNumber(-HW + 8, HW - 8)
		local startZ = math.min(target and target.Z + 55 or stage.Z0, Config.SafeZoneZ - 20)
		local endZ = math.max(target and target.Z - 60 or stage.Z1 + 5, stage.Z1 + 5)
		local lane = part({
			Name = "Warning",
			Size = Vector3.new(12, 0.2, math.abs(endZ - startZ)), -- (as wide as the gumball hits)
			Color = Color3.fromRGB(255, 120, 200),
			Material = Enum.Material.Neon,
			Transparency = 0.6,
			CFrame = CFrame.new(x, 0.15, (startZ + endZ) / 2),
		})
		stageSound(stage, "CandyBounce")
		launchOrb(
			stage,
			Vector3.new(x, 2, startZ),
			1.3,
			Color3.fromHSV(rng:NextNumber(), 0.7, 1),
			3,
			Enum.Material.SmoothPlastic
		) -- (the Gumball Gobbler dispenses it)
		task.wait(1.3)
		lane:Destroy()
		local r = 4.5
		local ball = part({
			Name = "Gumball",
			Shape = Enum.PartType.Ball,
			Size = Vector3.new(r * 2, r * 2, r * 2),
			Color = Color3.fromHSV(rng:NextNumber(), 0.7, 1),
			Material = Enum.Material.SmoothPlastic,
			Reflectance = 0.25,
			CFrame = CFrame.new(x, r, startZ),
		})
		local shine = part({
			Name = "Gumball",
			Shape = Enum.PartType.Ball,
			Size = Vector3.new(2, 2, 2),
			Color = Color3.new(1, 1, 1),
			Material = Enum.Material.Neon,
			Transparency = 0.3,
		})
		-- (owner: "10000x cooler") candy SWIRL stripes wrapped round it (they roll with it)
		local stripes = {}
		for i = 1, 3 do
			table.insert(
				stripes,
				part({
					Name = "Gumball",
					Shape = Enum.PartType.Cylinder,
					Size = Vector3.new(0.8, r * 2.08, r * 2.08),
					Color = Color3.new(1, 1, 1),
					Material = Enum.Material.SmoothPlastic,
				})
			)
		end
		local speed, z, ang = stage.ChaseSpeed + 10, startZ, 0
		while z > endZ do
			local dt = task.wait()
			z -= speed * dt
			ang += speed * dt / r
			ball.CFrame = CFrame.new(x, r, z) * CFrame.Angles(ang, 0, 0)
			for i, st in ipairs(stripes) do
				st.CFrame = ball.CFrame * CFrame.Angles(0, i * math.pi / 3, 0) * CFrame.Angles(0, 0, 0)
			end
			shine.CFrame = CFrame.new(x - r * 0.45, r * 1.6, z - r * 0.3)
			hitNear(ball.Position - Vector3.new(0, r - 1, 0), r + 1.5, "Gumball", stage)
		end
		burst(ball.Position, ball.Color, 10, 1.4)
		ball:Destroy()
		shine:Destroy()
		for _, st in ipairs(stripes) do
			st:Destroy()
		end
	end

	-- CARAMEL (Candy): a sticky pool spreads out; anyone in it slows to a crawl
	-- [plr] = how many pools hold them right now (overlapping pools mustn't un-slow each other)
	local stuckIn = {}
	local function unstick(plr)
		stuckIn[plr] = (stuckIn[plr] or 1) - 1
		if stuckIn[plr] <= 0 then
			stuckIn[plr] = nil
			if plr.Parent and Ctx.applyStats then
				Ctx.applyStats(plr)
			end
		end
	end
	Players.PlayerRemoving:Connect(function(plr)
		stuckIn[plr] = nil
	end)
	function H.Caramel(stage, target, honey)
		local pos = target or randomPoint(stage)
		warnCircle(pos, 9, honey and Color3.fromRGB(255, 200, 40) or Color3.fromRGB(230, 150, 60), 1.2)
		local GOLD, AMBER = Color3.fromRGB(255, 186, 30), Color3.fromRGB(235, 140, 20)
		local honeyFrom = launchFrom(stage, pos) -- (the Queen Bee's honey / the Gumball Gobbler's caramel)
		if honeyFrom then
			-- the queen LOBS a big glob of honey at you (it lands as the warning runs out)
			local glob = part({
				Name = "HoneyGlob",
				Shape = Enum.PartType.Ball,
				Size = Vector3.new(3.4, 3.4, 3.4),
				Color = honey and GOLD or Color3.fromRGB(200, 120, 40),
				Material = Enum.Material.Glass,
				Transparency = 0.1,
				Reflectance = 0.2,
				CFrame = CFrame.new(honeyFrom),
			})
			lob(honeyFrom, pos + Vector3.new(0, 1, 0), 1.2, glob, nil, 3)
		elseif honey then
			-- (owner: strikes "1000x better looking") a big glob of honey drops out of the sky, stretching as it falls
			local glob = part({
				Name = "HoneyGlob",
				Shape = Enum.PartType.Ball,
				Size = Vector3.new(4, 4, 4),
				Color = GOLD,
				Material = Enum.Material.Glass,
				Transparency = 0.1,
				Reflectance = 0.2,
				CFrame = CFrame.new(pos + Vector3.new(0, 60, 0)),
			})
			local tail = part({
				Name = "HoneyGlob",
				Size = Vector3.new(1.6, 6, 1.6),
				Color = AMBER,
				Material = Enum.Material.Glass,
				Transparency = 0.2,
				CFrame = glob.CFrame + Vector3.new(0, 4, 0),
			})
			local g0 = os.clock()
			while os.clock() - g0 < 1.2 do
				local u = (os.clock() - g0) / 1.2
				local y = 60 - 58 * u * u
				glob.CFrame = CFrame.new(pos + Vector3.new(0, y, 0))
				glob.Size = Vector3.new(4 - u * 0.6, 4 + u * 1.6, 4 - u * 0.6)
				tail.Size = Vector3.new(1.6, 2 + u * 7, 1.6)
				tail.CFrame = CFrame.new(pos + Vector3.new(0, y + 2 + tail.Size.Y / 2, 0))
				task.wait()
			end
			glob:Destroy()
			tail:Destroy()
		else
			task.wait(1.2)
		end
		local extras = {}
		if honey then
			stageSound(stage, "EggTap") -- (a soft gooey thud - the water splash sounded wrong)
			-- SPLAT: blobs of honey round the rim (a lumpy puddle, not a perfect disc), a crown of droplets flying out,
			-- and bubbles that swell and pop while it sits there
			for i = 1, 9 do
				local a = i / 9 * math.pi * 2 + rng:NextNumber(-0.2, 0.2)
				local d = rng:NextNumber(7.2, 9.2)
				local r = rng:NextNumber(2.2, 3.6)
				local blob = part({
					Name = "HoneyBlob",
					Shape = Enum.PartType.Cylinder,
					Size = Vector3.new(0.45, 0.5, 0.5),
					Color = i % 2 == 0 and GOLD or AMBER,
					Material = Enum.Material.SmoothPlastic,
					Reflectance = 0.2,
					CFrame = CFrame.new(pos + Vector3.new(math.cos(a) * d, 0.22, math.sin(a) * d))
						* CFrame.Angles(0, 0, math.pi / 2),
				})
				TweenService:Create(blob, TweenInfo.new(0.25, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {
					Size = Vector3.new(0.45, r * 2, r * 2),
				}):Play()
				table.insert(extras, blob)
			end
			for _ = 1, 12 do
				local a = rng:NextNumber(0, math.pi * 2)
				local drop = part({
					Name = "HoneyDrop",
					Shape = Enum.PartType.Ball,
					Size = Vector3.one * rng:NextNumber(0.7, 1.4),
					Color = GOLD,
					Material = Enum.Material.Glass,
					Transparency = 0.1,
					CFrame = CFrame.new(pos + Vector3.new(0, 1, 0)),
				})
				local out = pos + Vector3.new(math.cos(a), 0, math.sin(a)) * rng:NextNumber(8, 13)
				local up = rng:NextNumber(4, 8)
				task.spawn(function()
					local d0 = os.clock()
					while os.clock() - d0 < 0.5 and drop.Parent do
						local u = (os.clock() - d0) / 0.5
						drop.CFrame = CFrame.new(
							(pos + Vector3.new(0, 1, 0)):Lerp(out, u) + Vector3.new(0, up * 4 * u * (1 - u), 0)
						)
						task.wait()
					end
					-- landed: a little honey spot
					drop.Shape = Enum.PartType.Cylinder
					drop.Size = Vector3.new(0.3, 1.6, 1.6)
					drop.CFrame = CFrame.new(out + Vector3.new(0, 0.2, 0)) * CFrame.Angles(0, 0, math.pi / 2)
				end)
				table.insert(extras, drop)
			end
			task.spawn(function()
				local b0 = os.clock()
				while os.clock() - b0 < 4.4 do
					local a, d = rng:NextNumber(0, math.pi * 2), rng:NextNumber(0, 7)
					local bub = part({
						Name = "HoneyBubble",
						Shape = Enum.PartType.Ball,
						Size = Vector3.one * 0.3,
						Color = Color3.fromRGB(255, 220, 110),
						Material = Enum.Material.Glass,
						Transparency = 0.25,
						CFrame = CFrame.new(pos + Vector3.new(math.cos(a) * d, 0.4, math.sin(a) * d)),
					})
					local sz = rng:NextNumber(1, 2)
					TweenService:Create(bub, TweenInfo.new(0.6), { Size = Vector3.one * sz }):Play()
					task.delay(0.6, function()
						burst(bub.Position - Vector3.new(0, 1, 0), GOLD, 3, 0.35) -- (pop)
						bub:Destroy()
					end)
					task.wait(rng:NextNumber(0.25, 0.5))
				end
			end)
		end
		local pool = part({
			Name = "Caramel",
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(0.4, 18, 18),
			Color = honey and GOLD or Color3.fromRGB(200, 120, 40),
			Material = Enum.Material.SmoothPlastic,
			Reflectance = honey and 0.22 or 0.15,
			CFrame = CFrame.new(pos + Vector3.new(0, 0.2, 0)) * CFrame.Angles(0, 0, math.pi / 2),
		})
		local t0 = os.clock()
		local mine = {} -- players THIS pool slowed
		while os.clock() - t0 < 5 and pool.Parent do -- (the storm's cleanup removed it: everyone's let go below)
			task.wait(0.15)
			for _, plr in ipairs(Players:GetPlayers()) do
				local r = rootOf(plr)
				local hum = plr.Character and plr.Character:FindFirstChildOfClass("Humanoid")
				local chase = frontOf and frontOf[plr]
				if r and hum then
					local inside = (r.Position * Vector3.new(1, 0, 1) - pos * Vector3.new(1, 0, 1)).Magnitude < 9
						and r.Position.Y < 8
						and not (chase and chase.Stage ~= stage.Key) -- (only your own chase's stage)
						and not plr:GetAttribute("SummonFrozen")
						and not bystander(plr, stage)
					if inside and not mine[plr] then
						mine[plr] = true
						stuckIn[plr] = (stuckIn[plr] or 0) + 1
						if stuckIn[plr] == 1 then
							hum.WalkSpeed = hum.WalkSpeed * 0.45
						end
					elseif not inside and mine[plr] then
						mine[plr] = nil
						unstick(plr)
					end
				end
			end
		end
		for plr in pairs(mine) do
			unstick(plr)
		end
		TweenService:Create(pool, TweenInfo.new(0.6), { Transparency = 1 }):Play()
		Debris:AddItem(pool, 0.65)
		for _, x in ipairs(extras) do
			if x.Parent then
				TweenService:Create(x, TweenInfo.new(0.6), { Transparency = 1 }):Play()
				Debris:AddItem(x, 0.65)
			end
		end
	end

	caramelFn = H.Caramel
	-- HONEY (Meadow's bee swarm): a splat of sticky honey that slows you (the caramel pool, in gold)
	function H.Honey(stage, target)
		return H.Caramel(stage, target, true)
	end
	honeyFn = H.Honey

	-- STINGER DIVE (Meadow's bee swarm - owner: "every disaster strike ... 1000x better looking"): a red circle and
	-- the bee's shadow growing in it, then a big Claude Design worker bee (SHMeshes Strike_Meadow, stall-recipe
	-- baked) swoops in on a curve with a golden trail, flips its stinger down and STABS the ground: a shockwave ring,
	-- pollen, cracks - it wiggles its stinger free and buzzes off up and away. (Part-built bee if the meshes aren't
	-- in the place.)
	local BEE_GLOW_OFF = Vector3.new(0, 1.559, 5.135) -- (the eyes / antenna tips, from the body's centre: front = +Z - the meshes load turned half round)
	local function strikeBee()
		local bee = Instance.new("Model")
		bee.Name = "Bee"
		local body = SHMeshes.get("Strike_Meadow", "Body")
		if body then
			body:SetAttribute("Off", Vector3.zero)
			body.Parent = bee
			local glow = SHMeshes.get("Strike_Meadow", "GlowBody")
			if glow then
				glow.Material = Enum.Material.Neon
				glow:SetAttribute("Off", BEE_GLOW_OFF)
				glow.Parent = bee
			end
			return bee, body
		end
		-- the fallback: a striped body, a dark head with red eyes, a stinger, two wings (front = +Z)
		local function bp(size, off, color, mat)
			local q = Instance.new("Part")
			q.Anchored, q.CanCollide, q.CanQuery, q.CanTouch = true, false, false, false
			q.Size = size
			q.Color = color
			q.Material = mat or Enum.Material.SmoothPlastic
			q:SetAttribute("Off", off)
			q.Parent = bee
			return q
		end
		local Y, B = Color3.fromRGB(255, 200, 60), Color3.fromRGB(28, 22, 18)
		local main = bp(Vector3.new(3, 3, 1.2), Vector3.new(0, 0, -0.8), Y)
		bp(Vector3.new(3.1, 3.1, 0.9), Vector3.new(0, 0, -1.8), B)
		bp(Vector3.new(2.6, 2.6, 1), Vector3.new(0, 0, -2.7), Y)
		bp(Vector3.new(2.8, 2.8, 2), Vector3.new(0, 0.3, 0.9), B)
		bp(Vector3.new(0.9, 1, 0.2), Vector3.new(-0.7, 0.6, 1.95), Color3.fromRGB(255, 60, 40), Enum.Material.Neon)
		bp(Vector3.new(0.9, 1, 0.2), Vector3.new(0.7, 0.6, 1.95), Color3.fromRGB(255, 60, 40), Enum.Material.Neon)
		bp(Vector3.new(0.5, 0.5, 2.2), Vector3.new(0, -0.2, -4.2), Color3.fromRGB(40, 40, 40))
		bp(Vector3.new(3.4, 0.15, 2), Vector3.new(-2.2, 1.9, -0.3), Color3.fromRGB(215, 240, 255), Enum.Material.Glass)
		bp(Vector3.new(3.4, 0.15, 2), Vector3.new(2.2, 1.9, -0.3), Color3.fromRGB(215, 240, 255), Enum.Material.Glass)
		return bee, main
	end
	local function placeBee(bee, cf)
		for _, c in ipairs(bee:GetChildren()) do
			if c:IsA("BasePart") then
				c.CFrame = cf * CFrame.new(c:GetAttribute("Off") or Vector3.zero)
			end
		end
	end
	function H.StingerDive(stage, target)
		local pos = target or randomPoint(stage)
		local R = 6
		local WARN = 1.1
		warnCircle(pos, R, Color3.fromRGB(255, 50, 40), WARN)
		stageSound(stage, "BeeDive")
		-- its shadow on the ground, growing as it comes
		local shadow = part({
			Name = "BeeShadow",
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(0.1, 1, 1),
			Color = Color3.fromRGB(20, 14, 10),
			Material = Enum.Material.SmoothPlastic,
			Transparency = 0.75,
			CFrame = CFrame.new(pos + Vector3.new(0, 0.32, 0)) * CFrame.Angles(0, 0, math.pi / 2),
		})
		TweenService:Create(shadow, TweenInfo.new(WARN, Enum.EasingStyle.Quad, Enum.EasingDirection.In), {
			Size = Vector3.new(0.1, 7, 7),
			Transparency = 0.4,
		}):Play()
		local bee, main = strikeBee()
		own(bee)
		bee.Parent = folder
		-- a golden streak behind it
		local a0, a1 = Instance.new("Attachment"), Instance.new("Attachment")
		a0.Position, a1.Position = Vector3.new(0, 0.9, 0), Vector3.new(0, -0.9, 0)
		a0.Parent, a1.Parent = main, main
		local trail = Instance.new("Trail")
		trail.Attachment0, trail.Attachment1 = a0, a1
		trail.Color = ColorSequence.new(Color3.fromRGB(255, 225, 90), Color3.fromRGB(255, 160, 30))
		trail.Transparency = NumberSequence.new(0.3, 1)
		trail.LightEmission = 0.6
		trail.Lifetime = 0.35
		trail.FaceCamera = true
		trail.Parent = main
		-- the swoop: from high up off to one side, a curve (quadratic bezier) that comes round onto the circle
		local side = rng:NextNumber() < 0.5 and -1 or 1
		local p0 = pos + Vector3.new(side * rng:NextNumber(26, 36), rng:NextNumber(45, 55), -rng:NextNumber(10, 25))
		local p1 = pos + Vector3.new(-side * 18, 26, rng:NextNumber(-12, 12))
		local qf = launchFrom(stage, pos) -- (sent out by the Queen Bee, if she's out)
		if qf then
			p0 = qf
			p1 = (qf + pos) / 2 + Vector3.new(side * 8, 14 + (qf - pos).Magnitude * 0.15, 0)
		end
		local p2 = pos + Vector3.new(0, 5.2, 0)
		local function at(u)
			local q = 1 - u
			return p0 * (q * q) + p1 * (2 * q * u) + p2 * (u * u)
		end
		local t0 = os.clock()
		local stingDown = CFrame.Angles(-math.pi / 2, 0, 0) -- (front up, the stinger (-Z) pointing at the ground)
		while os.clock() - t0 < WARN and bee.Parent do
			local u = math.clamp((os.clock() - t0) / WARN, 0, 1)
			local e = u * u * (3 - 2 * u)
			local p = at(e)
			local dir = at(math.min(1, e + 0.03)) - p
			local fly = dir.Magnitude > 0.01 and CFrame.lookAt(p, p - dir) or CFrame.new(p) -- (front +Z leads)
			-- the last stretch: it flips over, stinger first
			local flip = math.clamp((u - 0.78) / 0.22, 0, 1)
			local cf = fly:Lerp(CFrame.new(p) * stingDown, flip * flip)
			local wob = CFrame.Angles(math.sin(os.clock() * 37) * 0.07, 0, math.sin(os.clock() * 29) * 0.1)
			placeBee(bee, cf * wob)
			task.wait()
		end
		shadow:Destroy()
		-- STING: it stabs the ground
		placeBee(bee, CFrame.new(pos + Vector3.new(0, 4.4, 0)) * stingDown)
		stageSound(stage, "EggTap")
		burst(pos + Vector3.new(0, 0.5, 0), Color3.fromRGB(255, 215, 80), 16, 0.9)
		burst(pos, Color3.fromRGB(120, 95, 60), 6, 1.2) -- (a little dirt)
		hitNear(pos, R + 0.5, "StingerDive", stage)
		-- a golden shockwave ring rolling out, and cracks where it struck
		local ring = part({
			Name = "StingRing",
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(0.3, 2, 2),
			Color = Color3.fromRGB(255, 220, 90),
			Material = Enum.Material.Neon,
			Transparency = 0.15,
			CFrame = CFrame.new(pos + Vector3.new(0, 0.35, 0)) * CFrame.Angles(0, 0, math.pi / 2),
		})
		TweenService:Create(ring, TweenInfo.new(0.45, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
			Size = Vector3.new(0.1, R * 2.6, R * 2.6),
			Transparency = 1,
		}):Play()
		Debris:AddItem(ring, 0.5)
		local cracks = {}
		for i = 1, 5 do
			local ang = i / 5 * math.pi * 2 + rng:NextNumber(-0.3, 0.3)
			local len = rng:NextNumber(2.2, 3.6)
			table.insert(
				cracks,
				part({
					Name = "StingCrack",
					Size = Vector3.new(0.35, 0.08, len),
					Color = Color3.fromRGB(45, 35, 25),
					Material = Enum.Material.SmoothPlastic,
					CFrame = CFrame.new(pos + Vector3.new(0, 0.3, 0))
						* CFrame.Angles(0, ang, 0)
						* CFrame.new(0, 0, -len / 2 - 0.4),
				})
			)
		end
		-- stuck for a moment, wiggling its stinger free
		local w0 = os.clock()
		while os.clock() - w0 < 0.45 and bee.Parent do
			local k = os.clock() - w0
			placeBee(
				bee,
				CFrame.new(pos + Vector3.new(0, 4.4 + k * 0.6, 0))
					* stingDown
					* CFrame.Angles(0, math.sin(k * 40) * 0.12, math.sin(k * 33) * 0.1)
			)
			task.wait()
		end
		-- and off it buzzes, up and away
		local from = pos + Vector3.new(0, 4.7, 0)
		local away = pos + Vector3.new(-side * 30, 40, rng:NextNumber(-20, 20))
		local dir = (away - from).Unit
		local f0 = os.clock()
		while os.clock() - f0 < 0.7 and bee.Parent do
			local u = (os.clock() - f0) / 0.7
			placeBee(
				bee,
				CFrame.new(from:Lerp(away, u * u))
					* stingDown:Lerp(CFrame.lookAt(Vector3.zero, -dir), math.min(1, u * 3))
			)
			task.wait()
		end
		bee:Destroy()
		for _, c in ipairs(cracks) do
			TweenService:Create(c, TweenInfo.new(0.8), { Transparency = 1 }):Play()
			Debris:AddItem(c, 0.85)
		end
	end

	-- CRYSTAL SPIKES (Crystal): a ring of crystal spears bursts up out of the floor
	local CLUSTER = { Cluster = Vector3.new(0, 0.4, 0), GlowCluster = Vector3.new(0.209, 4.797, 0.39) } -- (design centres, x/z flipped - from the bake)
	function H.CrystalSpikes(stage, target)
		local pos = target or randomPoint(stage)
		warnCircle(pos, 7, Color3.fromRGB(120, 240, 255), 1.1)
		launchOrb(stage, pos, 1.1, Color3.fromRGB(255, 154, 232), 2.2, Enum.Material.Neon) -- (a shard flung by the Living Geode)
		task.wait(1.1)
		-- (owner: "10000x cooler") a CLUSTER of big gem crystals bursts up out of the floor (Claude Design SHMeshes
		-- Cluster_Crystal: tall hexagonal prisms + tipped-up floor chunks), then shatters
		local cl = shModel("Cluster_Crystal", CLUSTER, 1.0)
		if cl then
			local cf = CFrame.new(pos) * CFrame.Angles(0, rng:NextNumber(0, 6.28), 0)
			local t1 = os.clock()
			while os.clock() - t1 < 0.15 do
				local u = (os.clock() - t1) / 0.15
				cl.place(cf, 0.6 + 0.4 * u, 0.1 + 0.95 * u)
				task.wait()
			end
			cl.place(cf, 1, 1)
			stageSound(stage, "GlassSmash")
			task.wait(0.1)
			hitNear(pos, 6.5, "CrystalSpikes", stage)
			task.wait(1.4)
			cl.destroy()
			for _ = 1, 3 do
				burst(pos + Vector3.new(0, 3, 0), Color3.fromHSV(0.5 + rng:NextNumber() * 0.4, 0.45, 1), 5, 0.8)
			end
			return
		end
		local spikes = {}
		for i = 1, 7 do
			local a = i / 7 * math.pi * 2
			local off = i == 7 and Vector3.zero or Vector3.new(math.cos(a) * 3.6, 0, math.sin(a) * 3.6)
			local h = rng:NextNumber(6, 11)
			local sp = part({
				Name = "CrystalSpike",
				Size = Vector3.new(1.8, h, 1.8),
				Color = Color3.fromHSV(0.5 + rng:NextNumber() * 0.25, 0.45, 1),
				Material = Enum.Material.Glass,
				Transparency = 0.15,
				CFrame = CFrame.new(pos + off + Vector3.new(0, -h / 2, 0))
					* CFrame.Angles(off.Z * 0.06, rng:NextNumber(0, 3), -off.X * 0.06),
			})
			TweenService:Create(sp, TweenInfo.new(0.15, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {
				CFrame = sp.CFrame + Vector3.new(0, h * 0.9, 0),
			}):Play()
			table.insert(spikes, sp)
		end
		stageSound(stage, "GlassSmash")
		task.wait(0.1)
		hitNear(pos, 6.5, "CrystalSpikes", stage)
		task.wait(1.4)
		for _, sp in ipairs(spikes) do
			burst(sp.Position, sp.Color, 3, 0.8)
			sp:Destroy()
		end
	end

	-- strikes that cover the whole width at once (no side to dodge to): never dropped where a runner is going
	local FULL_WIDTH = { PrismBeam = true }
	-- PRISM BEAM (Crystal): a band across the lane flashes, then a rainbow laser blasts along it
	function H.PrismBeam(stage, target)
		local pos = target or randomPoint(stage)
		local band = part({
			Name = "Warning",
			Size = Vector3.new(HW * 2, 0.2, 6),
			Color = Color3.fromRGB(255, 120, 255),
			Material = Enum.Material.Neon,
			Transparency = 0.6,
			CFrame = CFrame.new(0, 0.15, pos.Z),
		})
		launchOrb(stage, Vector3.new(0, 2, pos.Z), 1.2, Color3.fromRGB(255, 154, 232), 2.6, Enum.Material.Neon) -- (the Living Geode fires the beam)
		task.wait(1.2)
		band:Destroy()
		local beams = {}
		for i = 0, 2 do
			table.insert(
				beams,
				part({
					Name = "PrismBeam",
					Size = Vector3.new(HW * 2, 1.2, 1.4),
					Color = Color3.fromHSV(i / 3, 0.8, 1),
					Material = Enum.Material.Neon,
					CFrame = CFrame.new(0, 2 + i * 1.3, pos.Z + (i - 1) * 1.3),
				})
			)
		end
		stageSound(stage, "PrismZap")
		local t0 = os.clock()
		while os.clock() - t0 < 0.6 do
			task.wait(0.05)
			for _, plr in ipairs(Players:GetPlayers()) do
				local r = rootOf(plr)
				if r and r.Position.Z < Config.SafeZoneZ and math.abs(r.Position.Z - pos.Z) < 3.5 then
					hitPlayer(plr, Vector3.new(r.Position.X, 0, pos.Z - 6), "PrismBeam", stage)
				end
			end
		end
		for _, b in ipairs(beams) do
			TweenService:Create(b, TweenInfo.new(0.3), { Transparency = 1, Size = b.Size * Vector3.new(1, 0.2, 0.2) })
				:Play()
			Debris:AddItem(b, 0.35)
		end
	end

	-- ACID GEYSER (Wasteland): the ground hisses, then a column of radioactive acid blasts up
	local BARREL = { Barrel = Vector3.new(-0.005, 1.96, 0), GlowBarrel = Vector3.new(-0.9, 1.208, 1.4) } -- (design centres, x/z flipped - from the bake)
	function H.AcidGeyser(stage, target)
		local pos = target or randomPoint(stage)
		warnCircle(pos, 6, Color3.fromRGB(170, 255, 60), 1.2)
		-- (owner: "10000x cooler") the Sludge Monster HURLS a leaking radioactive barrel (Claude Design SHMeshes
		-- Barrel_Wasteland) - it slams into the ground and the acid geyser bursts out of it
		local from = launchFrom(stage, pos)
		local brl = from and shModel("Barrel_Wasteland", BARREL, 1.4) or nil
		if brl then
			local mid = (from + pos) / 2 + Vector3.new(0, 10 + (from - pos).Magnitude * 0.25, 0)
			local t1 = os.clock()
			while os.clock() - t1 < 1.2 do
				local u = (os.clock() - t1) / 1.2
				local q = 1 - u
				local p2 = from * (q * q) + mid * (2 * q * u) + pos * (u * u)
				brl.place(CFrame.new(p2) * CFrame.Angles(u * 9, u * 5, 0), 1)
				task.wait()
			end
			brl.place(CFrame.new(pos) * CFrame.Angles(0, rng:NextNumber(0, 6.28), 0.15), 1) -- (it lands upright-ish)
			burst(pos, Color3.fromRGB(150, 110, 60), 6, 1)
			task.delay(2.6, function()
				brl.destroy()
			end)
		else
			task.wait(1.2)
		end
		local col = part({
			Name = "Geyser",
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(1, 8, 8),
			Color = Color3.fromRGB(150, 255, 50),
			Material = Enum.Material.Neon,
			Transparency = 0.2,
			CFrame = CFrame.new(pos + Vector3.new(0, 0.5, 0)) * CFrame.Angles(0, 0, math.pi / 2),
		})
		local spray = Instance.new("ParticleEmitter")
		spray.Texture = "rbxasset://textures/particles/smoke_main.dds"
		spray.Color = ColorSequence.new(Color3.fromRGB(180, 255, 90))
		spray.Rate, spray.Lifetime, spray.Speed = 40, NumberRange.new(0.6, 1), NumberRange.new(20, 30)
		spray.Size = NumberSequence.new(3, 6)
		spray.Transparency = NumberSequence.new(0.3, 1)
		spray.EmissionDirection = Enum.NormalId.Right
		spray.Parent = col
		TweenService:Create(col, TweenInfo.new(0.25, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
			Size = Vector3.new(40, 8, 8),
			CFrame = CFrame.new(pos + Vector3.new(0, 20, 0)) * CFrame.Angles(0, 0, math.pi / 2),
		}):Play()
		stageSound(stage, "GeyserBlast")
		local t0 = os.clock()
		local launched = {} -- (once per geyser, like every other hit's cooldown)
		local since = os.clock()
		while os.clock() - t0 < 1.5 do
			task.wait(0.1)
			local checkFrom = since
			since = os.clock()
			for _, plr in ipairs(Players:GetPlayers()) do
				local r = rootOf(plr)
				local mine = frontOf and frontOf[plr]
				if
					r
					and not launched[plr]
					and not (mine and mine.Stage ~= stage.Key) -- only YOUR chase's disaster can hit you
					and not bystander(plr, stage)
					and not plr:GetAttribute("SummonFrozen")
					and os.clock() - (plr:GetAttribute("FreedAt") or -99) > 1.2
					and r.Position.Z < Config.SafeZoneZ
					and passedNear(plr, pos, 5.5, checkFrom) -- (swept: ran through it since the last check)
				then
					launched[plr] = true
					local handled = Ctx.onHit and Ctx.onHit(plr, "AcidGeyser", pos, stage)
					if not handled then
						API.knock(plr, pos, 20, 90) -- launched sky-high
					end
				end
			end
		end
		spray.Enabled = false
		TweenService:Create(col, TweenInfo.new(0.4), { Transparency = 1 }):Play()
		Debris:AddItem(col, 0.45)
	end

	-- RAD ZONE (Wasteland): a glowing radiation dome hangs over the ground for a while
	function H.RadZone(stage, target)
		local pos = target or randomPoint(stage)
		warnCircle(pos, 11, Color3.fromRGB(230, 255, 60), 1.3)
		launchOrb(stage, pos, 1.3, Color3.fromRGB(200, 255, 60), 3, Enum.Material.Neon) -- (a blob of sludge flung out of it)
		task.wait(1.3)
		local dome = part({
			Name = "RadZone",
			Shape = Enum.PartType.Ball,
			Size = Vector3.new(22, 22, 22),
			Color = Color3.fromRGB(200, 255, 60),
			Material = Enum.Material.ForceField,
			CFrame = CFrame.new(pos),
		})
		local ring = part({
			Name = "RadZone",
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(0.3, 22, 22),
			Color = Color3.fromRGB(255, 220, 40),
			Material = Enum.Material.Neon,
			Transparency = 0.4,
			CFrame = CFrame.new(pos + Vector3.new(0, 0.2, 0)) * CFrame.Angles(0, 0, math.pi / 2),
		})
		local t0 = os.clock()
		local since = os.clock()
		while os.clock() - t0 < 5 do
			task.wait(0.25)
			hitNear(pos, 10, "RadZone", stage, since) -- (swept: through the dome since the last check counts)
			since = os.clock()
		end
		dome:Destroy()
		TweenService:Create(ring, TweenInfo.new(0.5), { Transparency = 1 }):Play()
		Debris:AddItem(ring, 0.55)
	end

	-- SHADOW HANDS (Shadow): dark claws burst up out of the floor and snatch at you
	-- (owner: "10000x cooler") the ECLIPSE flings a bolt of shadow into the floor and a huge clawed SHADOW HAND
	-- (Claude Design SHMeshes Claw_Shadow) bursts up out of a glowing crack there, snatches + sinks back down
	local CLAW = { Claw = Vector3.new(0, 3.795, 0), GlowClaw = Vector3.new(-0.019, 3.863, 0.212) } -- (design centres, x/z flipped)
	function H.ShadowHands(stage, target)
		local pos = target or randomPoint(stage)
		warnCircle(pos, 6.5, Color3.fromRGB(170, 60, 255), 1.0)
		local from = launchFrom(stage, pos)
		launchOrb(stage, pos, 0.85, Color3.fromRGB(150, 50, 255), 2.2, Enum.Material.Neon, from)
		local claw = shModel("Claw_Shadow", CLAW, 1.3)
		if claw then
			task.wait(1.0)
			-- (the palm opens toward whoever it's grabbing at: it faces back toward where the bolt came from)
			local look = from and Vector3.new(from.X, pos.Y, from.Z) or (pos + Vector3.new(0, 0, -1))
			if (look - pos).Magnitude < 0.1 then
				look = pos + Vector3.new(0, 0, -1)
			end
			local cf = CFrame.lookAt(pos, look)
			local t0 = os.clock()
			while os.clock() - t0 < 0.14 do -- it BURSTS up out of the floor
				local u = (os.clock() - t0) / 0.14
				claw.place(cf, 0.6 + 0.4 * u, 0.05 + 0.95 * u)
				task.wait()
			end
			claw.place(cf, 1, 1.08)
			stageSound(stage, "Shadow")
			hitNear(pos, 5.5, "ShadowHands", stage)
			burst(pos + Vector3.new(0, 1, 0), Color3.fromRGB(170, 60, 255), 8, 0.6)
			local h0 = os.clock()
			while os.clock() - h0 < 0.7 do -- it clenches + flexes
				local w = os.clock() - h0
				claw.place(
					cf * CFrame.Angles(math.sin(w * 18) * 0.05, 0, math.sin(w * 11) * 0.06),
					1,
					1 + math.sin(w * 14) * 0.04
				)
				task.wait()
			end
			local s0 = os.clock()
			while os.clock() - s0 < 0.3 do -- and sinks back down into the dark
				claw.place(cf, 1, 1 - (os.clock() - s0) / 0.3 * 0.95)
				task.wait()
			end
			claw.destroy()
			return
		end
		task.wait(1.0)
		local parts = {}
		for i = 1, 5 do
			local a = i / 5 * math.pi * 2
			local base = pos + Vector3.new(math.cos(a) * 3.5, 0, math.sin(a) * 3.5)
			local face = CFrame.lookAt(base, pos) * CFrame.Angles(math.rad(-25), 0, 0)
			local arm = part({
				Name = "ShadowHand",
				Size = Vector3.new(1.6, 6, 1.6),
				Color = Color3.fromRGB(20, 10, 30),
				CFrame = face * CFrame.new(0, -3, 0),
			})
			table.insert(parts, arm)
			for f = -1, 1 do
				table.insert(
					parts,
					part({
						Name = "ShadowHand",
						Size = Vector3.new(0.4, 2.2, 0.4),
						Color = Color3.fromRGB(160, 50, 255),
						Material = Enum.Material.Neon,
						CFrame = face * CFrame.new(f * 0.55, 0.9, 0) * CFrame.Angles(math.rad(30), 0, 0),
					})
				)
			end
		end
		for _, p in ipairs(parts) do
			local goal = p.CFrame + Vector3.new(0, 4.5, 0)
			p.CFrame = p.CFrame - Vector3.new(0, 3, 0)
			TweenService:Create(p, TweenInfo.new(0.15, Enum.EasingStyle.Back), { CFrame = goal }):Play()
		end
		stageSound(stage, "Shadow")
		task.wait(0.12)
		hitNear(pos, 5.5, "ShadowHands", stage)
		task.wait(0.8)
		for _, p in ipairs(parts) do
			TweenService:Create(p, TweenInfo.new(0.3), { Transparency = 1, CFrame = p.CFrame - Vector3.new(0, 5, 0) })
				:Play()
			Debris:AddItem(p, 0.35)
		end
	end

	-- DARK ORB (Shadow): a pulsing orb of darkness drifts after the nearest player for a few seconds
	function H.DarkOrb(stage, target)
		local ground = target or randomPoint(stage)
		-- (everything warns first: a purple ring where it will appear)
		warnCircle(Vector3.new(ground.X, 0, ground.Z), 5, Color3.fromRGB(170, 70, 255), 0.9)
		launchOrb(stage, ground + Vector3.new(0, 3.4, 0), 0.8, Color3.fromRGB(110, 30, 200), 2.6) -- (spat by the Eclipse)
		task.wait(0.9)
		local pos = ground + Vector3.new(0, 4, 0)
		local orb = part({
			Name = "DarkOrb",
			Shape = Enum.PartType.Ball,
			Size = Vector3.new(5, 5, 5),
			Color = Color3.fromRGB(10, 0, 20),
			CFrame = CFrame.new(pos),
		})
		local core = part({
			Name = "DarkOrb",
			Shape = Enum.PartType.Ball,
			Size = Vector3.new(2.4, 2.4, 2.4),
			Color = Color3.fromRGB(190, 70, 255),
			Material = Enum.Material.Neon,
			CFrame = CFrame.new(pos),
		})
		local trail = Instance.new("ParticleEmitter")
		trail.Texture = "rbxasset://textures/particles/smoke_main.dds"
		trail.Color = ColorSequence.new(Color3.fromRGB(80, 20, 120))
		trail.Rate, trail.Lifetime, trail.Speed = 25, NumberRange.new(0.6, 1), NumberRange.new(0, 1)
		trail.Size = NumberSequence.new(3, 0)
		trail.Transparency = NumberSequence.new(0.3, 1)
		trail.Parent = orb
		stageSound(stage, "Shadow")
		local t0 = os.clock()
		while os.clock() - t0 < 5 do
			local dt = task.wait()
			local best, bd = nil, 60
			for _, plr in ipairs(Players:GetPlayers()) do
				local r = rootOf(plr)
				-- (it only drifts after someone it can hurt: never trails a bystander round the stage)
				if
					r
					and r.Position.Z < Config.SafeZoneZ
					and not plr:GetAttribute("SummonFrozen")
					and not bystander(plr, stage)
				then
					local d = (r.Position - pos).Magnitude
					if d < bd then
						best, bd = r, d
					end
				end
			end
			if best then
				local to = (best.Position - pos)
				pos += to.Unit * math.min(to.Magnitude, 24 * dt)
			end
			local pulse = 1 + math.sin(os.clock() * 8) * 0.1
			orb.CFrame, core.CFrame = CFrame.new(pos), CFrame.new(pos)
			orb.Size = Vector3.new(5, 5, 5) * pulse
			hitNear(pos - Vector3.new(0, 3, 0), 4, "DarkOrb", stage)
		end
		trail.Enabled = false
		TweenService:Create(orb, TweenInfo.new(0.4), { Transparency = 1, Size = Vector3.new(9, 9, 9) }):Play()
		core:Destroy()
		Debris:AddItem(orb, 0.45)
	end

	API.Kinds = H
	-- Studio only: ServerStorage.SH_Hazard:Invoke(kind, stageKey, pos?) = fire one disaster strike now
	if game:GetService("RunService"):IsStudio() then
		local hook = Instance.new("BindableFunction")
		hook.Name = "SH_Hazard"
		hook.OnInvoke = function(kind, stageKey, pos)
			local st = Config.StageIndex[stageKey]
			if not (H[kind] and st) then
				return false
			end
			spawnStrike(H[kind], st, pos)
			return true
		end
		hook.Parent = game:GetService("ServerStorage")
	end

	-- ===================== STAGE STORMS =====================
	-- Steal an egg (or it's the stage's forecast) and the WHOLE stage goes off: its disaster hits all
	-- over (every strike warns first), and some strikes are aimed where carriers are running. Faster
	-- runners spend less time in it. It calms down once nobody in the stage is carrying an egg.
	--   Ambient = random strikes all over (one every Gap s), Aim = one at each carrier every AimEvery s,
	--   Extra = a big one every ExtraEvery s, Gust = a sandstorm gust every Gust s
	local STORM = {
		-- (owner: the bee swarm - stinger dives + honey)
		Meadow = {
			Name = "🐝 BEE SWARM!",
			Ambient = { "StingerDive" },
			Gap = 1.4,
			Aim = "StingerDive",
			AimEvery = 2.4,
			Extra = "Honey",
			ExtraEvery = 5,
		},
		Desert = {
			Name = "🌪️ SAND TORNADO!",
			Ambient = { "SandBurst", "SandBurst", "Tornado" },
			Gap = 1.2,
			Gust = 7,
			Aim = "SandBurst",
			AimEvery = 2,
			Extra = "Tornado", -- (a tornado every few seconds; the aimed strikes are sand bursts now)
			ExtraEvery = 6,
		},
		Frozen = {
			Name = "🌨️ BLIZZARD SPIRIT!",
			Ambient = { "Icicles", "Icicles", "Icicles", "IcePatch" },
			Gap = 0.4,
			Aim = "Icicles",
			AimEvery = 1.3,
		},
		Volcano = {
			Name = "☄️ LIVING METEOR!",
			Ambient = { "Meteor", "Meteor", "LavaCrack" },
			Gap = 0.5,
			Aim = "Meteor",
			AimEvery = 1.4,
		},
		Storm = {
			Name = "⛈️ THUNDERHEAD!",
			Ambient = { "Lightning" },
			Gap = 0.35,
			Aim = "Lightning",
			AimEvery = 1.2,
			Extra = "Tornado",
			ExtraEvery = 9,
		},
		Jungle = {
			Name = "🌱 TOXIC FLYTRAP!",
			Ambient = { "AcidRain", "AcidRain", "SporeCloud" },
			Gap = 0.4,
			Aim = "AcidRain",
			AimEvery = 1.2,
		},
		Abyss = {
			Name = "🌊 TSUNAMI!",
			Ambient = { "Tsunami", "Whirlpool", "Tsunami" },
			Gap = 1.5,
			Aim = "Tsunami",
			AimEvery = 1.7,
		},
		Candy = {
			Name = "🍬 GUMBALL GOBBLER!",
			Ambient = { "Gumball", "Caramel", "Gumball" },
			Gap = 0.9,
			Aim = "Gumball",
			AimEvery = 2,
		},
		Crystal = {
			Name = "🔮 LIVING GEODE!",
			Ambient = { "CrystalSpikes", "CrystalSpikes", "PrismBeam" },
			Gap = 0.4,
			Aim = "CrystalSpikes",
			AimEvery = 1.1,
		},
		Wasteland = {
			Name = "☢️ SLUDGE MONSTER!",
			Ambient = { "AcidGeyser", "AcidGeyser", "RadZone" },
			Gap = 0.45,
			Aim = "AcidGeyser",
			AimEvery = 1.1,
		},
		Shadow = {
			Name = "🌑 ECLIPSE!",
			Ambient = { "ShadowHands", "ShadowHands", "DarkOrb" },
			Gap = 0.45,
			Aim = "ShadowHands",
			AimEvery = 1.25,
			Extra = "DarkOrb",
			ExtraEvery = 6,
		},
		Cosmic = {
			Name = "🕳️ THE DEVOURER!",
			Ambient = { "VoidRift" },
			Gap = 0.7,
			Aim = "VoidRift",
			AimEvery = 1.5,
			Extra = "BlackHole",
			ExtraEvery = 11,
		},
	}
	-- (a tornado forms ~35 studs back from its target, so aiming it 1.6 s ahead drops it in your path)
	local LEAD = {
		Meteor = 1.25,
		VoidRift = 1.25,
		SandBurst = 1.25,
		Lightning = 1.0,
		Icicles = 1.1,
		Boulder = 1.3,
		StingerDive = 1.1,
		Honey = 1.2,
		Tornado = 1.6,
		AcidRain = 1.1,
		Tsunami = 1.0,
		Gumball = 1.3, -- (aimed at where you'll be when it starts rolling: it comes at you from in front)
		CrystalSpikes = 1.1,
		AcidGeyser = 1.15,
		ShadowHands = 1.0,
	}
	-- WHEN A STRIKE ACTUALLY GOES OFF after its warning appears (the real waits in each H.* above). Strikes are aimed
	-- at where the runner will be THEN, from their real run speed: at late-stage speeds (~200 studs/s) a strike aimed
	-- a little short goes off just after you've run past it (owner: "it shows up but it activates after i walk past")
	local function impactTime(kind, stage)
		local scaled = math.max(0.9, 1.6 - stage.Index * 0.1) -- (Meteor / SandBurst / VoidRift warn shorter later on)
		local T = {
			Meteor = scaled,
			SandBurst = scaled,
			VoidRift = scaled,
			Icicles = 1.25,
			Lightning = 1.1,
			AcidRain = 1.1,
			SporeCloud = 1.3,
			Whirlpool = 1.4,
			IcePatch = 0.9,
			Caramel = 1.2,
			CrystalSpikes = 1.1,
			AcidGeyser = 1.2,
			RadZone = 1.3,
			ShadowHands = 1.0,
			DarkOrb = 0.9,
			Tsunami = 1.4,
			Gumball = 1.3,
		}
		return T[kind] or LEAD[kind] or 1.1
	end
	-- how fast a runner is REALLY heading home: the server's physics velocity lags behind a fast client, so when
	-- they're running home it trusts their run speed (WalkSpeed) instead
	local function homeSpeed(r)
		local hum = r.Parent and r.Parent:FindFirstChildOfClass("Humanoid")
		local ws = hum and hum.WalkSpeed or 0
		local vz = r.AssemblyLinearVelocity.Z
		if vz > ws * 0.3 then
			return math.max(vz, ws * 0.95)
		end
		return math.max(0, vz)
	end
	-- the point a strike of this kind should land on to meet the runner (a hair ahead: it goes off as you arrive)
	local function meetPoint(r, kind, stage, extra)
		-- (+ LAUNCH_LEAD: strikes now fly OUT of the chasing disaster - its lunge + the flight land them ~0.55 s later
		-- than the old drop from the sky; owner: "shooting their disaster strikes behind me so its not even keeping up")
		local t = (landTime[kind] or (impactTime(kind, stage) + 0.6)) + (extra or 0.1)
		-- (+ the runner's lag: the server sees where they were a ping ago, and they're already further on)
		local plr = Players:GetPlayerFromCharacter(r.Parent)
		local ok, ping = pcall(function()
			return plr and plr:GetNetworkPing() or 0
		end)
		t += math.clamp((ok and ping or 0) + 0.05, 0.05, 0.45)
		local v = r.AssemblyLinearVelocity
		return Vector3.new(r.Position.X + v.X * t * 0.5, 0, r.Position.Z + homeSpeed(r) * t)
	end
	local storming = {}
	-- THE WAVE: steal an egg and the disaster erupts out of that nest and rolls after you toward the
	-- safe zone at the stage's chase pace (Config.ChaseWalk: just under its recommended run speed).
	-- Strikes land along the wave; if it reaches you, you're caught. Faster than recommended = you
	-- pull away; slower = it swallows you. [plr] = { Z = the wave's front, T0, Stage }
	frontOf = {}
	local WAVE_HEAD_START = 16 -- studs behind you when the summon lets you go
	local WAVE_LEASH = 40 -- studs: the wave is never further behind a runner than this (fast players must dodge)
	local WAVE_REACT = 0.35 -- seconds before it starts rolling (time to react)
	function API.frontOf(plr)
		local f = frontOf[plr]
		return f and f.Z or nil
	end
	local function carrying(plr)
		return Ctx.isCarrying ~= nil and Ctx.isCarrying(plr)
	end
	-- HEAT (the run loop): every egg in your sack after the first makes your disaster angrier - more strikes, aimed
	-- ones sooner, and they come for you even if you're fast. Capped (lower in a live forecast storm).
	local function heatOf(plr, stage)
		local n = plr:GetAttribute("CarryCount") or 0
		local h = math.min(1 + (Config.HeatPerEgg or 0.15) * math.max(0, n - 1), Config.HeatMax or 1.5)
		if stage and workspace:GetAttribute("Forecast") == stage.Key then
			h = math.min(h, Config.HeatMaxStorm or 1.25)
		end
		return h
	end
	local function chased(stage)
		local list = {}
		for _, plr in ipairs(Players:GetPlayers()) do
			local r = rootOf(plr)
			local f = frontOf[plr]
			if r and carrying(plr) and r.Position.Z < Config.SafeZoneZ then
				local inStage = r.Position.Z <= stage.Z0 + 4 and r.Position.Z >= stage.Z1 - 4
				-- a new chase belongs to the stage the egg came from (a dropped deep-stage egg grabbed
				-- near home still brings ITS wave), else to the stage you're standing in
				local from = Ctx.carryStageKey and Ctx.carryStageKey(plr)
				local ours = if from then from == stage.Key else inStage
				if (f and f.Stage == stage.Key) or (ours and not f) then
					table.insert(list, plr)
				end
			end
		end
		return list
	end
	function API.stormActive(stage)
		if workspace:GetAttribute("Resetting") then
			return false
		end
		if workspace:GetAttribute("Forecast") == stage.Key then
			return true
		end
		return #chased(stage) > 0
	end
	function API.isStorming(stage)
		return storming[stage.Key] == true
	end
	function API.storm(stage)
		-- (2026-10-24: checkpoints are GONE - eggs only bank at home - so it chases you all the way to the safe line,
		-- through the shallower stages too; owner: "the disaster strikes only are being shot at their own stage")
		local home = Config.SafeZoneZ
		-- strikes keep this far out from the safe line (owner: "theres a shadow hand in the ground????? at hub" - since
		-- the chase runs all the way home, the last strikes landed on the doorstep, which looks like the hub)
		local STRIKE_CLEAR = 20
		if storming[stage.Key] then
			return
		end
		storming[stage.Key] = true
		local cfg = STORM[stage.Key] or STORM.Meadow
		workspace:SetAttribute("Storm_" .. stage.Key, true)
		task.spawn(function()
			-- (an error must not leave this stage "storming" forever: it could never storm again)
			local okStorm, errStorm = pcall(function()
				-- (the carrier already gets the big RUN!! banner. Nobody else is told to run: someone else's chase can't
				-- touch them - owner: "make sure other people aren't affected by disaster strikes during a run". A
				-- forecast or raid is different: that's everyone's disaster.)
				if workspace:GetAttribute("Forecast") == stage.Key then
					for _, plr in ipairs(API.playersInStage(stage, 40)) do
						if not carrying(plr) then
							Ctx.notify(plr, cfg.Name .. " Get back to the safe zone!", "warn")
						end
					end
				end
				-- later stages hit a bit harder, up to stage 7 (after that the stage's own disaster is the step up)
				local mult = 1 + 0.06 * math.min(stage.Index - 1, 6)
				local key = stage.Key
				local now0 = os.clock()
				local nextAmb, nextExtra, nextGust = now0, now0 + (cfg.ExtraEvery or 0) * 0.4, now0 + 2
				local nextAim = {}
				local calm = 0
				while true do
					local dt = task.wait(0.05)
					local now = os.clock()
					-- move every carrier's wave; it catches whoever it reaches
					local waves = {}
					local hunted = chased(stage)
					for plr, f in pairs(frontOf) do
						if f.Stage == key and not table.find(hunted, plr) then
							frontOf[plr] = nil -- home safe / dropped it / caught
						end
					end
					for _, plr in ipairs(hunted) do
						local r = rootOf(plr)
						if r then
							local f = frontOf[plr]
							if not f or f.Stage ~= key then
								-- it bursts out of the nest you just robbed
								-- (same head start as after a summon: ~0.6 s of the wave's pace)
								local head = math.max(WAVE_HEAD_START, Config.ChaseWalk(stage, 1) * 0.8) -- (0.8 s of pace: room for reaction time + phone lag)
								f = {
									Z = r.Position.Z - head,
									T0 = now + WAVE_REACT,
									Stage = key,
									StartZ = r.Position.Z,
								}
								frontOf[plr] = f
								burst(Vector3.new(r.Position.X, 0, f.Z), Color3.fromRGB(120, 110, 100), 10, 1.6)
							end
							if plr:GetAttribute("SummonFrozen") then
								-- you're frozen watching the summon: the wave waits at the nest, a short
								-- head start behind you, and starts rolling when you're free to run
								-- head start: ~0.6 s of the wave's pace (16 studs in Meadow, much more in fast stages)
								local head = math.max(WAVE_HEAD_START, Config.ChaseWalk(stage, 1) * 0.8) -- (0.8 s of pace: room for reaction time + phone lag)
								f.Z = math.min(f.Z, r.Position.Z - head)
								f.T0 = now + WAVE_REACT
							else
								local carry = (Ctx.carrySlow and Ctx.carrySlow[plr]) or 1
								-- 92% of the chase pace: room to sidestep strikes at the recommended speed
								local speed = Config.ChaseWalk(stage, carry) * 0.92
								-- ...and it never falls far behind a FAST runner: it runs just under YOUR speed, and
								-- if it's more than WAVE_LEASH studs back it surges to close the gap. Too slow for the
								-- stage = caught; faster = it stays on your heels and you dodge its strikes.
								local hum = r.Parent and r.Parent:FindFirstChildOfClass("Humanoid")
								local mine = hum and hum.WalkSpeed or 0
								-- BELOW the stage's recommended Speed: no holding back - full pace +15%, so an
								-- under-speed thief is caught in a couple of seconds (not just short of home)
								local need = Config.WalkSpeedFor(stage.Speed) * carry
								-- (judged on your SPEED number, not your walk speed: walk speed grows so slowly that
								-- 9K speed in the 10K Frozen stage walks 99% as fast and used to count as "fast enough")
								local spd = Ctx.effSpeed and Ctx.effSpeed(plr) or plr:GetAttribute("Speed") or 0
								-- (only your Speed vs the sign: being slowed by caramel / a puddle isn't "too slow for the
								-- stage" - that sent the x1.5 wave after a 100M runner in the 100M Candy)
								-- (a heavy egg needs more: Config.EggSpeedNeeded - the heaviest egg you carry counts)
								local under = spd < Config.EggSpeedNeeded(stage, plr:GetAttribute("CarryEggF"))
								if under then
									-- it catches you at Config.CatchPoint of the way home: 810 in the 900 Desert near the
									-- end (~88%), halfway down to the last stage's sign halfway, at it right away. It
									-- paces itself to close the gap exactly there (stop or slow down and it's sooner).
									local startZ = f.StartZ or r.Position.Z
									-- (+0.04: the catch fires a couple of studs before the front reaches you, and dodging
									-- costs a little progress - measured ~4% early on every stage without it)
									local aim = math.min(Config.CatchPoint(stage, spd) + 0.04, 0.97)
									local zc = startZ + aim * (home - startZ)
									local left = zc - r.Position.Z
									local gapNow = math.max(0, r.Position.Z - f.Z)
									-- (planned on how fast you're ACTUALLY getting home, smoothed - dodging, strikes
									-- and boosts change it - so the catch lands at the right point of the run)
									local vz = math.max(0, r.AssemblyLinearVelocity.Z)
									f.V = f.V and (f.V + (vz - f.V) * math.min(1, dt * 2.5)) or mine
									local v = math.max(f.V, mine * 0.3, 1)
									if left > 1 then
										-- (no stage-pace floor: that alone caught far-under runners too early)
										speed = v + gapNow / math.max(left / v, 0.25)
									else
										speed = math.max(speed, mine * 1.6)
									end
								end
								-- OUTGROWN the stage (your Speed reached the next stage's sign): the disaster runs at its OWN
								-- stage's pace, like a real storm - you pull away (just past the next sign: slowly; 600B
								-- in the 170K Storm: gone in a second). (owner: "how is the storm behind me at 600
								-- billion speed, that should be impossible" - it used to run at 85% of YOUR pace)
								local fast = not under and Config.OutgrewStage(stage, spd)
								local back = r.Position.Z - f.Z
								if under then
									-- (paced above: no leash, no floor - it arrives on schedule)
								elseif fast then
									-- (it keeps pace with how fast you're really getting home, MINUS the pull-away:
									-- 30 studs/s per ladder step past +1 - the same on every stage)
									local vz = math.max(0, r.AssemblyLinearVelocity.Z)
									f.V = f.V and (f.V + (vz - f.V) * math.min(1, dt * 2.5)) or mine
									speed = math.max(0, f.V - Config.PullAway(stage, spd))
								else
									-- at the recommended speed: just under your pace, with room to dodge its strikes
									-- (0.95 caught a 5B runner in the Wasteland at 96% home after 72 dodges)
									speed = math.max(speed, mine * 0.9)
									-- (the leash: never more than ~0.4 s of YOUR run behind - 0.6 s was 120+ studs in the
									-- late stages, "all the way in the back")
									if back > math.max(WAVE_LEASH, mine * 0.4) then
										speed = math.max(speed, mine * 1.2)
									end
								end
								speed *= math.clamp((now - f.T0) / 0.6, 0, 1)
								-- the wave never rolls PAST you: it stops at you (and catches you once it can).
								-- WAY over the stage's speed + running home (owner: "have it chase you though"): it still
								-- roars right behind you, but can't close the last few studs - a stumble or a meteor
								-- knock no longer means caught (64.5M speed got caught in the 40K Volcano). Stop or turn
								-- back and it gets you; its strikes still have to be dodged.
								local homeward = r.AssemblyLinearVelocity.Z > mine * 0.5
								-- AT the sign (or between the signs) it stays BEHIND you while you keep heading home -
								-- dodging slows you (a 10K runner in the 10K Frozen, sidestepping icicles all the way,
								-- was caught at 89%). Stop, or turn back, and it gets you.
								local onSign = not under and not fast
								-- (a sidestep to dodge isn't "stopping": heading home within the last 0.8 s counts - 235
								-- dodges on the long Shadow run home dropped the gap and it caught a 50B runner at 96%)
								if r.AssemblyLinearVelocity.Z > mine * 0.3 then
									f.LastHome = now
								end
								local heading = now - (f.LastHome or now) < 0.8
								local gap = (fast and homeward) and 12 or (onSign and heading) and 14 or 1
								f.Z = math.min(f.Z + speed * dt, home - 2, r.Position.Z - gap)
								-- (no catching on the doorstep: a foot from the safe line still counts as home)
								if f.Z >= r.Position.Z - 2 and r.Position.Z < home - 3 then
									hitPlayer(plr, Vector3.new(r.Position.X, 0, f.Z - 4), "Wave", stage) -- (named, so a wave catch is told apart from a strike)
								end
								table.insert(waves, f)
							end
						end
					end
					if API.stormActive(stage) then
						calm = 0
					else
						calm += dt
						if calm > 0.3 then
							break
						end
					end
					if held(stage) and workspace:GetAttribute("Forecast") ~= stage.Key then
						-- (the guardian is still summoning: strikes wait for its disaster to come out)
						nextAmb = math.max(nextAmb, now + 0.2)
						nextExtra = math.max(nextExtra, now + 0.2)
						nextGust = math.max(nextGust, now + 0.2)
						nextAim = {}
					end
					if now >= nextAmb then
						local kind = cfg.Ambient[rng:NextInteger(1, #cfg.Ambient)]
						if #waves > 0 then
							-- strikes land AROUND THE RUNNER - where they'll be when it hits (owner: "the disaster
							-- strike should not be in the back"; they used to pile up at the wave, 40-100 studs behind)
							local hot = 1
							for _, hp in ipairs(hunted) do
								hot = math.max(hot, heatOf(hp, stage))
							end
							nextAmb = now + cfg.Gap * 0.7 / mult / hot * rng:NextNumber(0.7, 1.3)
							local f = waves[rng:NextInteger(1, #waves)]
							local z = math.clamp(f.Z + rng:NextNumber(-24, 6), stage.Z1 + 6, home - STRIKE_CLEAR)
							local huntedPlr = #hunted > 0 and hunted[rng:NextInteger(1, #hunted)]
							local who = huntedPlr and rootOf(huntedPlr)
							-- (even for a runner who has outgrown the stage - they used to stay back with the disaster;
							-- owner, twice: "the disaster strike still happens behind me")
							-- (a beam across the WHOLE path at once can't be sidestepped: aimed where you'll be, it
							-- caught everyone - owner: "crystal is unbeatable ... i had 3 billion". It fires back at
							-- the disaster instead, so it only gets you if you're slow or you stop.)
							if FULL_WIDTH[kind] then
								who = nil
							end
							local x = rng:NextNumber(-HW + 6, HW - 6)
							if who then
								-- lead by how long THIS strike takes to land (its LEAD), not a flat 0.3-1 s: a Meltdown
								-- geyser erupts 1.2 s after its warning, so at Wasteland speed (~200 studs/s) the old
								-- lead dropped it 60-180 studs BEHIND you (owner: "meltdown ... happening behind him")
								local want = meetPoint(who, kind, stage, rng:NextNumber(0.02, 0.25)).Z
									+ rng:NextNumber(-6, 10)
								-- (past the safe line = you'll be home: it falls back at the disaster instead of being
								-- squeezed onto the doorstep, where they piled up)
								local nearHome = want > home - STRIKE_CLEAR
								if nearHome then
									want = f.Z + rng:NextNumber(-24, 6)
								end
								z = math.clamp(want, stage.Z1 + 6, home - STRIKE_CLEAR)
								-- ...but beside your running lane, not in it: these come every ~0.2 s with no aim, and
								-- landing ON you they caught a 3M runner in the 3M Jungle. (The AIMED strikes - one a
								-- second or so - are the ones that come at you, warned.)
								local lane = 11
								if not nearHome and math.abs(x - who.Position.X) < lane then
									local side = (who.Position.X <= 0) and 1 or -1
									x = math.clamp(
										who.Position.X + side * rng:NextNumber(lane, lane + 18),
										-HW + 6,
										HW - 6
									)
								end
							end
							spawnStrikeFor(huntedPlr or nil, H[kind], stage, Vector3.new(x, 0, z))
						else
							-- (a forecast with nobody carrying: the whole stage, ~3x as busy as a chase, and half
							-- the strikes land near someone who's out there so a LIVE disaster is actually felt)
							nextAmb = now + cfg.Gap * 0.35 / mult * rng:NextNumber(0.7, 1.3)
							local here = API.playersInStage(stage, 0)
							local who = #here > 0 and rng:NextNumber() < 0.5 and rootOf(here[rng:NextInteger(1, #here)])
							if who then
								local near = Vector3.new(
									math.clamp(who.Position.X + rng:NextNumber(-30, 30), -HW + 6, HW - 6),
									0,
									math.clamp(
										who.Position.Z + rng:NextNumber(-40, 10),
										stage.Z1 + 6,
										home - STRIKE_CLEAR
									)
								)
								spawnStrike(H[kind], stage, near)
							else
								spawnStrike(H[kind], stage)
							end
						end
					end
					if cfg.Extra and now >= nextExtra then
						nextExtra = now + cfg.ExtraEvery
						spawnStrike(H[cfg.Extra], stage)
					end
					if cfg.Gust and now >= nextGust then
						nextGust = now + cfg.Gust
						task.spawn(H.Sandstorm, stage)
					end
					if cfg.Aim then
						for _, plr in ipairs(hunted) do
							local r = rootOf(plr)
							local f = frontOf[plr]
							-- aimed strikes only while the wave is close behind you (it's hunting you) - or when your sack is
							-- HOT (2+ eggs): then they come for you however far ahead you are
							local hot = heatOf(plr, stage)
							if
								r
								and carrying(plr)
								and not plr:GetAttribute("SummonFrozen")
								-- (aimed strikes keep coming however far ahead of the wave you are - owner: "the disaster
								-- strike still happens behind me")
							then
								if not nextAim[plr] then
									nextAim[plr] = now + 1 -- a moment to start running
								elseif now >= nextAim[plr] then
									nextAim[plr] = now + cfg.AimEvery / mult / hot
									local vel = r.AssemblyLinearVelocity * Vector3.new(1, 0, 1)
									local t = cfg.Aim == "Tornado"
											and Vector3.new(r.Position.X, 0, r.Position.Z) + vel * (LEAD[cfg.Aim] or 1)
										or meetPoint(r, cfg.Aim, stage)
									-- (you'll be home by the time it lands: no strike squeezed onto the doorstep instead -
									-- they piled up there and caught sign-speed runners at 90-97% of the way home)
									if t.Z <= home - STRIKE_CLEAR then
										t = Vector3.new(math.clamp(t.X, -HW + 3, HW - 3), 0, t.Z)
										-- (aimed tornadoes HUNT you - owner: "why isn't the tornados following me")
										spawnStrikeFor(
											plr,
											H[cfg.Aim],
											stage,
											t,
											nil,
											cfg.Aim == "Tornado" and plr or nil,
											true
										)
									end
								end
							end
						end
					end
				end
			end)
			if not okStorm then
				warn("[Hazards] storm " .. stage.Key .. ": " .. tostring(errStorm))
			end
			storming[stage.Key] = nil
			workspace:SetAttribute("Storm_" .. stage.Key, nil)
			cancelStrikes(stage)
			-- (owner: "after u get caught the disasters fully stop"): clear what's still lying in this stage -
			-- puddles, cracks, clouds, and strikes already in the air - for a few seconds, unless it storms again
			-- (this stage, plus the stretch you ran home through - its strikes land there too - unless THAT
			-- stage has its own storm going)
			local function inStage(c)
				local pos = (c:IsA("BasePart") and c.Position) or (c:IsA("Model") and c:GetPivot().Position)
				if not pos or pos.Z < stage.Z1 - 2 or pos.Z > home + 2 then
					return false
				end
				for _, o in ipairs(Config.Stages) do
					if o ~= stage and storming[o.Key] and o.Z0 and pos.Z <= o.Z0 + 2 and pos.Z >= o.Z1 - 2 then
						return false
					end
				end
				return true
			end
			for _ = 1, 16 do
				if storming[stage.Key] then
					break
				end
				for _, c in ipairs(folder:GetChildren()) do
					if inStage(c) then
						c:Destroy()
					end
				end
				task.wait(0.25)
			end
		end)
	end

	-- aim one of this stage's disasters at a player (the chase)
	function API.attack(stage, plr)
		local r = rootOf(plr)
		if not r then
			return
		end
		local kind = stage.Disasters[1]
		if kind == "Sandstorm" then
			kind = "Tornado"
		end
		local fn = H[kind]
		if not fn then
			return
		end
		-- aim a little ahead of where they're running
		local target = kind == "Tornado" and Vector3.new(r.Position.X, 0, r.Position.Z) or meetPoint(r, kind, stage)
		target = Vector3.new(math.clamp(target.X, -HW + 3, HW - 3), 0, target.Z)
		spawnStrike(fn, stage, target, plr)
		return kind
	end

	-- ===================== THE CHASER =====================
	-- Disasters only happen when someone grabs an egg. Then that stage's
	-- disaster appears behind them, a big red "!" pops up over it, and after
	-- a short wind-up it chases them until they cross the SAFE ZONE line.
	-- Ground chasers (boulder, tornado, black hole) catch you by touching you;
	-- sky chasers (meteor storm, blizzard, thundercloud) fly after you and
	-- drop their attacks (with warning circles) where you're running.
	local SKY = { Meteor = true, Icicles = true, Lightning = true }
	local SKY_LOOK = {
		Meteor = { Color3.fromRGB(70, 40, 35), Color3.fromRGB(255, 110, 40) },
		Icicles = { Color3.fromRGB(215, 235, 250), Color3.fromRGB(150, 210, 255) },
		Lightning = { Color3.fromRGB(70, 74, 92), Color3.fromRGB(255, 240, 120) },
	}
	local ATTACK_EVERY = { Icicles = 1.15, Meteor = 1.35, Lightning = 1.2 }

	local function alertGui(adornee, offset)
		local bb = Instance.new("BillboardGui")
		bb.Name = "SpottedAlert"
		bb.Size = UDim2.fromOffset(0, 0)
		bb.StudsOffsetWorldSpace = offset
		bb.AlwaysOnTop = true
		bb.LightInfluence = 0
		bb.MaxDistance = 400
		bb.Adornee = adornee
		local l = Instance.new("TextLabel")
		l.Size = UDim2.fromScale(1, 1)
		l.BackgroundTransparency = 1
		l.Font = Enum.Font.FredokaOne
		l.TextScaled = true
		l.Text = "!"
		l.TextColor3 = Color3.fromRGB(255, 45, 45)
		local st = Instance.new("UIStroke")
		st.Thickness = 5
		st.Color = Color3.new(1, 1, 1)
		st.Parent = l
		l.Parent = bb
		bb.Parent = adornee
		TweenService:Create(
			bb,
			TweenInfo.new(0.35, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
			{ Size = UDim2.fromOffset(90, 110) }
		):Play()
		return bb
	end

	local function makeBoulder()
		local m = Instance.new("Model")
		m.Name = "ChaserBoulder"
		local r = 5.5
		local core = part({
			Name = "Core",
			Shape = Enum.PartType.Ball,
			Size = Vector3.new(r * 2, r * 2, r * 2),
			Color = Color3.fromRGB(128, 118, 108),
			Material = Enum.Material.Slate,
			Parent = m,
			CastShadow = true,
		})
		local bits = {}
		for k = 1, 7 do
			local dir = Vector3.new(rng:NextNumber(-1, 1), rng:NextNumber(-1, 1), rng:NextNumber(-1, 1)).Unit
			local s = rng:NextNumber(2.4, 3.6)
			table.insert(bits, {
				part({
					Name = "Chunk",
					Size = Vector3.new(s, s * 0.8, s),
					Color = Color3.fromRGB(100, 92, 84),
					Material = Enum.Material.Slate,
					Parent = m,
				}),
				CFrame.new(dir * (r - 0.6)) * CFrame.Angles(rng:NextNumber(0, 6), rng:NextNumber(0, 6), 0),
			})
		end
		m.PrimaryPart = core
		own(m)
		m.Parent = folder
		return m,
			core,
			r,
			function(cf)
				core.CFrame = cf
				for _, b in ipairs(bits) do
					b[1].CFrame = cf * b[2]
				end
			end
	end

	local function makeCloud(kind)
		local look = SKY_LOOK[kind]
		local m = Instance.new("Model")
		m.Name = "Chaser" .. kind
		local puffs = {}
		for k = 1, 9 do
			local s = rng:NextNumber(9, 15)
			local off = Vector3.new(rng:NextNumber(-11, 11), rng:NextNumber(-2, 3), rng:NextNumber(-8, 8))
			table.insert(puffs, {
				part({
					Name = "Puff",
					Shape = Enum.PartType.Ball,
					Size = Vector3.new(s, s * 0.8, s),
					Color = look[1],
					Material = Enum.Material.SmoothPlastic,
					Parent = m,
				}),
				off,
			})
		end
		local glow = part({
			Name = "Glow",
			Shape = Enum.PartType.Ball,
			Size = Vector3.new(10, 6, 10),
			Color = look[2],
			Material = Enum.Material.Neon,
			Transparency = 0.35,
			Parent = m,
		})
		table.insert(puffs, { glow, Vector3.new(0, -3.5, 0) })
		if kind == "Meteor" then
			local f = Instance.new("Fire")
			f.Size, f.Heat, f.Color, f.SecondaryColor = 14, 4, Color3.fromRGB(255, 140, 40), Color3.fromRGB(255, 60, 20)
			f.Parent = glow
		elseif kind == "Icicles" then
			local pe = Instance.new("ParticleEmitter")
			pe.Texture = "rbxasset://textures/particles/sparkles_main.dds"
			pe.Color = ColorSequence.new(Color3.new(1, 1, 1))
			pe.Size = NumberSequence.new(0.6)
			pe.Rate = 30
			pe.Lifetime = NumberRange.new(1.5)
			pe.Speed = NumberRange.new(10)
			pe.EmissionDirection = Enum.NormalId.Bottom
			pe.SpreadAngle = Vector2.new(30, 30)
			pe.Parent = glow
		end
		m.PrimaryPart = glow
		own(m)
		m.Parent = folder
		return m,
			glow,
			function(pos, t)
				for k, p in ipairs(puffs) do
					local bob = Vector3.new(0, math.sin(t * 1.7 + k) * 0.8, 0)
					p[1].CFrame = CFrame.new(pos + p[2] + bob)
				end
			end
	end

	function API.chase(stage, plr, fromPos)
		local kind = stage.Disasters[1]
		if kind == "Sandstorm" then
			kind = "Tornado"
		end
		local handle = { Alive = true }
		function handle.Stop()
			handle.Alive = false
		end
		local r0 = rootOf(plr)
		if not r0 then
			return handle
		end
		-- appear behind the player (deeper in the stage)
		local start = Vector3.new(
			math.clamp(fromPos.X + rng:NextNumber(-8, 8), -HW + 8, HW - 8),
			0,
			math.max(stage.Z1 + 6, fromPos.Z - 28)
		)
		local walk = Config.WalkSpeedFor(stage.Speed)
		task.spawn(function()
			local pos = start
			local model, anchorPart, radius, place, spin
			local sky = SKY[kind]
			local height = sky and 34 or 0
			if kind == "Boulder" then
				local m, core, r, pl = makeBoulder()
				model, anchorPart, radius, place = m, core, r, pl
				place(CFrame.new(pos + Vector3.new(0, r, 0)))
			elseif kind == "Tornado" then
				local m, rings, placeIt = makeTornado(pos, stage)
				model, radius = m, 7
				anchorPart = rings[3] or rings[1]
				place = placeIt
				place(pos, 0)
			elseif kind == "BlackHole" then
				local m = Instance.new("Model")
				m.Name = "ChaserBlackHole"
				local core = part({
					Name = "BlackHole",
					Shape = Enum.PartType.Ball,
					Size = Vector3.new(11.25, 11.25, 11.25), -- 25% bigger, like the Cosmic guardian
					Color = Color3.fromRGB(10, 0, 20),
					Material = Enum.Material.SmoothPlastic,
					Parent = m,
				})
				local halo = part({
					Name = "Ring",
					Shape = Enum.PartType.Cylinder,
					Size = Vector3.new(0.6, 22.5, 22.5),
					Color = Color3.fromRGB(170, 90, 255),
					Material = Enum.Material.Neon,
					Transparency = 0.3,
					Parent = m,
				})
				own(m)
				m.Parent = folder
				model, anchorPart, radius = m, core, 8.1
				place = function(p, t)
					core.CFrame = CFrame.new(p + Vector3.new(0, 8.75, 0))
					halo.CFrame = CFrame.new(p + Vector3.new(0, 8.75, 0)) * CFrame.Angles(t * 2, 0, math.pi / 2)
				end
				place(pos, 0)
			else
				local m, glow, pl = makeCloud(kind)
				model, anchorPart, place = m, glow, function(p, t)
					pl(p + Vector3.new(0, height, 0), t)
				end
				place(pos, 0)
			end
			-- SPOTTED! the "!" pops up and the disaster winds up
			FxEvent:FireClient(plr, "Sound", "Announce")
			FxEvent:FireClient(plr, "Spotted", anchorPart, sky and 10 or (radius or 6) + 4)
			stageSound(
				stage,
				kind == "Meteor" and "Fire"
					or kind == "Lightning" and "Thunder"
					or kind == "Icicles" and "Wind"
					or kind == "Tornado" and "Tornado"
					or kind == "BlackHole" and "Void"
					or "Rumble"
			)
			local t0 = os.clock()
			while os.clock() - t0 < 1.9 and handle.Alive do
				local t = os.clock() - t0
				local shake = Vector3.new(math.sin(t * 40) * 0.5, 0, math.cos(t * 37) * 0.5)
				if kind == "Boulder" then
					place(CFrame.new(pos + shake + Vector3.new(0, radius, 0)))
				else
					place(pos + shake, t)
				end
				task.wait()
			end
			-- the chase
			local ang, nextAttack, tStart = 0, os.clock() + 0.3, os.clock()
			while handle.Alive do
				local dt = task.wait()
				local r = rootOf(plr)
				if not r or not plr.Parent or r.Position.Z > Config.SafeZoneZ then
					break
				end
				local goal = Vector3.new(r.Position.X, 0, r.Position.Z)
				local to = goal - pos
				local dist = to.Magnitude
				-- ramps up over a few seconds; a bit faster when far behind (stays tense)
				local ramp = math.clamp((os.clock() - tStart) / 5, 0, 1)
				local speed = walk * (0.8 + 0.15 * ramp) * (dist > 70 and 1.35 or 1) * (sky and 1.15 or 1)
				if sky then
					-- stay slightly behind the player, overhead
					goal = goal + Vector3.new(0, 0, 14)
					to = goal - pos
				end
				if to.Magnitude > 0.1 then
					local step = to.Unit * math.min(to.Magnitude, speed * dt)
					pos += step
					ang -= step.Magnitude / (radius or 5)
				end
				local t = os.clock() - tStart
				if kind == "Boulder" then
					local dir = to.Magnitude > 0.1 and to.Unit or Vector3.new(0, 0, 1)
					local axis = dir:Cross(Vector3.yAxis)
					place(
						CFrame.new(pos + Vector3.new(0, radius, 0))
							* CFrame.fromAxisAngle(axis.Magnitude > 0 and axis.Unit or Vector3.xAxis, -ang)
					)
				else
					place(pos, t)
				end
				if sky then
					if os.clock() >= nextAttack then
						nextAttack = os.clock() + ATTACK_EVERY[kind] / (1 + 0.08 * (stage.Index - 1))
						local target = meetPoint(r, kind, stage)
						target = Vector3.new(
							math.clamp(target.X, -HW + 3, HW - 3),
							0,
							math.min(target.Z, Config.SafeZoneZ - 4)
						)
						spawnStrike(H[kind], stage, target)
					end
				else
					if kind == "BlackHole" and dist < 45 and math.floor(t * 2) ~= math.floor((t - dt) * 2) then
						plr:SetAttribute(
							"ACGrace",
							math.max(plr:GetAttribute("ACGrace") or 0, workspace:GetServerTimeNow() + 1.5)
						) -- (anti-cheat: a game force)
						if not bystander(plr, stage) then
							FxEvent:FireClient(plr, "Pull", pos, 0.6, 18)
						end
					end
					hitNear(pos, (radius or 6) + 1.5, kind, stage)
				end
			end
			-- gone: shrink and fade away
			if model then
				for _, p in ipairs(model:GetDescendants()) do
					if p:IsA("BasePart") then
						TweenService:Create(p, TweenInfo.new(0.6), { Transparency = 1 }):Play()
					end
				end
				Debris:AddItem(model, 0.7)
			end
		end)
		return handle
	end

	-- forget players who leave (a wave or a hit timer would otherwise keep them in memory)
	Players.PlayerRemoving:Connect(function(plr)
		frontOf[plr] = nil
		lastHit[plr] = nil
	end)

	return API
end
