-- =====================================================================
--  RAID BOSS KITS  (GameServer > RaidKits)
--  A boss with a kit fights with its OWN moveset instead of the shared strike / slam / roar loop
--  (owner: "the attacks and animations are so basic, nothing unique"):
--    * 3 signature attacks, each with its own wind-up animation (body + limbs) and a ground warning
--    * it WALKS around the fight between attacks (no more standing in one spot)
--    * PHASE 2 at half health: a transformation, a new attack, faster
--  Raids calls API.has(key), API.tick(r, raiders, t, deps) every frame, and reads r.Anim.Root / r.Anim.Pose
--  (body motion / limb pose for the current move) and r.Gait (the walk cycle).
--  deps = { hurt(plr, dmg), knock(plr, fromPos, power, up), live(), notify(plr, msg, kind), fx(...) }
-- =====================================================================
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local Debris = game:GetService("Debris")
local Config = require(ReplicatedStorage:WaitForChild("Config"))

return function(Ctx, H)
	local API = {}
	local rng = Random.new()
	local R = math.rad
	local flat, rootOf, part = H.flat, H.rootOf, H.part

	local function ease(k)
		return 1 - (1 - math.clamp(k, 0, 1)) ^ 3
	end
	local function bump(k, a, b) -- 0 outside a..b, 0 -> 1 -> 0 inside
		if k <= a or k >= b then
			return 0
		end
		return math.sin((k - a) / (b - a) * math.pi)
	end
	local function ramp(k, a, b) -- 0 before a, 1 after b
		return math.clamp((k - a) / (b - a), 0, 1)
	end

	-- ---------------------------------------------------------------- shared pieces
	local function ground(r)
		return r.Pos.Y
	end
	local function liveRaiders(r)
		local list = {}
		for _, plr in ipairs(r.KitRaiders or {}) do
			if plr.Parent and rootOf(plr) and not r.Dead[plr] then
				table.insert(list, plr)
			end
		end
		return list
	end
	local function pick(list)
		return list[rng:NextInteger(1, #list)]
	end
	-- play an animation on the boss: Root(k, t) -> lift, pitch, roll, yaw, fwd, shake; Pose(k, t) -> { limb = CFrame }
	local function anim(r, dur, root, pose)
		local speed = r.Phase2 and 0.85 or 1
		r.Anim = { Kind = "Kit", T0 = os.clock(), Dur = dur * speed, Root = root, Pose = pose }
		return dur * speed
	end
	local function hold(r, secs) -- wait, scaled faster in phase 2; false if the raid ended
		task.wait(secs * (r.Phase2 and 0.85 or 1))
		return r.KitLive()
	end
	-- NOTHING a boss does reaches into the safe zone (owner): rings fade out at the line, lanes / cracks
	-- stop short of it, nothing lands in it, and nobody standing in it can be hurt or knocked
	local SAFE = Config.SafeZoneZ
	local function inSafe(pos, margin)
		return pos.Z > SAFE - (margin or 0)
	end
	API.inSafe = inSafe
	local function clipLen(from, dir, len) -- how far a lane / crack can run before the safe line
		if dir.Z <= 0.01 then
			return len
		end
		return math.clamp((SAFE - 3 - from.Z) / dir.Z, 0, len)
	end
	local function onGround(plr)
		local root = rootOf(plr)
		local hum = root and root.Parent:FindFirstChildOfClass("Humanoid")
		return hum and hum.FloorMaterial ~= Enum.Material.Air
	end

	-- an expanding shockwave RING (glowing blocks round a circle): jump over it
	local function shockRing(r, center, r0, r1, speed, color, dmg, deps)
		local SEG = 48
		local segs = {}
		for i = 1, SEG do
			segs[i] = part({
				Name = "Shock",
				Size = Vector3.new(2.2, 2.6, 2),
				Color = i % 2 == 0 and color or color:Lerp(Color3.new(1, 1, 1), 0.35),
				Transparency = 0.05,
			})
		end
		local hitAlready = {}
		local t0 = os.clock()
		local dur = (r1 - r0) / speed
		while os.clock() - t0 < dur and r.KitLive() do
			local rad = r0 + (r1 - r0) * (os.clock() - t0) / dur
			for i, sg in ipairs(segs) do
				local ang = i / SEG * math.pi * 2
				sg.Size = Vector3.new(2.2, 2.6, rad * math.pi * 2 / SEG + 0.4)
				local at = center + Vector3.new(math.cos(ang) * rad, 1.3, math.sin(ang) * rad)
				sg.CFrame = CFrame.new(at) * CFrame.Angles(0, -ang, 0)
				sg.Transparency = inSafe(at, 1) and 1 or (0.05 + 0.6 * ((os.clock() - t0) / dur))
			end
			for _, plr in ipairs(liveRaiders(r)) do
				local root = rootOf(plr)
				if root and not hitAlready[plr] then
					local d = (flat(root.Position) - flat(center)).Magnitude
					if math.abs(d - rad) < 2.6 and onGround(plr) then
						hitAlready[plr] = true
						deps.hurt(plr, dmg)
						deps.knock(plr, center, 60, 40)
					end
				end
			end
			task.wait()
		end
		for _, sg in ipairs(segs) do
			sg:Destroy()
		end
	end

	-- a spot the boss may stand on: inside its stage, clear of the walls, well back from the safe line
	local function clampSpot(r, to)
		local hw = math.max(Config.PathHalfWidth - (r.Radius or 8) - 6, 0)
		-- (40 back from the front edge: room behind the raiders, so they aren't fighting with their backs to it)
		local zMax = math.min(r.Stage.Z0, Config.SafeZoneZ) - (r.Radius or 8) - 40
		local zMin = math.min(r.Stage.Z1 + (r.Radius or 8) + 8, zMax)
		return Vector3.new(math.clamp(to.X, -hw, hw), r.Pos.Y, math.clamp(to.Z, zMin, zMax))
	end
	API.clampSpot = clampSpot
	-- the boss WALKS to a spot (Raids moves r.Pos along r.Walk and plays r.Gait)
	local function walkTo(r, to, speed)
		local from = r.Pos
		to = clampSpot(r, to)
		local dist = (to - from).Magnitude
		if dist < 3 then
			return 0
		end
		local dur = dist / speed
		r.Walk = { From = from, To = to, T0 = os.clock(), Dur = dur }
		return dur
	end
	API.walkTo = walkTo

	-- ---------------------------------------------------------------- more shared pieces (every other boss)
	local SC = function(r) -- phase 2 runs everything a bit faster
		return r.Phase2 and 0.85 or 1
	end
	local function dirOf(r, root) -- flat direction from the boss to a player (or straight ahead)
		local d = root and flat(root.Position - r.Pos) or Vector3.new(0, 0, 1)
		return d.Magnitude > 1 and d.Unit or Vector3.new(0, 0, 1)
	end
	local function someone(r) -- a random live raider's root
		local list = liveRaiders(r)
		if #list == 0 then
			return nil
		end
		return rootOf(pick(list))
	end
	local function feet(r, root) -- a player's spot on the boss's ground
		return Vector3.new(root.Position.X, ground(r), root.Position.Z)
	end
	local function notSafe(list, margin) -- drop every spot in (or too close to) the safe zone
		local out = {}
		for _, p in ipairs(list) do
			if not inSafe(p, margin) then
				table.insert(out, p)
			end
		end
		return out
	end
	local function hitCircle(r, deps, at, rad, dmg, power, up, groundOnly)
		H.inCircle(liveRaiders(r), at, rad, function(plr)
			if not groundOnly or onGround(plr) then
				deps.hurt(plr, dmg)
				deps.knock(plr, at, power or 55, up or 40)
			end
		end)
	end
	local function hitLane(r, deps, from, dir, len, w, dmg, power, groundOnly)
		H.inRect(liveRaiders(r), from, dir, len, w, function(plr)
			if not groundOnly or onGround(plr) then
				deps.hurt(plr, dmg)
				deps.knock(plr, from, power or 60, 40)
			end
		end)
	end
	local function inCone(root, from, dir, len, half)
		local rel = flat(root.Position) - flat(from)
		if rel.Magnitude > len then
			return false
		end
		return rel.Magnitude < 3 or math.acos(math.clamp(rel.Unit:Dot(dir), -1, 1)) <= half
	end
	local function warnCone(from, dir, len, half, secs, color)
		for k = -2, 2 do
			local d = CFrame.Angles(0, half * k / 2, 0):VectorToWorldSpace(dir)
			local L = clipLen(from, d, len)
			if L > 1 then
				H.warnRect(from, d, L, 6 + math.abs(k) * 2, secs, color)
			end
		end
	end
	local function hitCone(r, deps, from, dir, len, half, dmg, power)
		for _, plr in ipairs(liveRaiders(r)) do
			local root = rootOf(plr)
			if root and inCone(root, from, dir, len, half) then
				deps.hurt(plr, dmg)
				deps.knock(plr, from, power or 60, 40)
			end
		end
	end
	-- a flash of something along a lane (a bolt wall, a tentacle, a crack) that fades out
	local function slab(from, dir, len, w, h, color, mat, life)
		if len <= 0.5 then
			return nil
		end
		local s = part({
			Size = Vector3.new(w, h, len),
			CFrame = CFrame.lookAt(from, from + dir) * CFrame.new(0, h / 2, -len / 2),
			Color = color,
			Material = mat or Enum.Material.Neon,
			Transparency = 0.1,
		})
		TweenService:Create(s, TweenInfo.new(life or 0.5), { Transparency = 1 }):Play()
		Debris:AddItem(s, life or 0.5)
		return s
	end
	-- throw something in an arc: it lands on `to` after `secs` (and is gone)
	local function lob(from, to, secs, height, props)
		local p = part(props)
		p.CFrame = CFrame.new(from)
		task.spawn(function()
			local t0 = os.clock()
			while p.Parent and os.clock() - t0 < secs do
				local k = (os.clock() - t0) / secs
				p.CFrame = CFrame.new(from:Lerp(to, k) + Vector3.new(0, math.sin(k * math.pi) * height, 0))
					* CFrame.Angles(k * 6, k * 4, 0)
				task.wait()
			end
			p:Destroy()
		end)
		return p
	end
	-- a lasting puddle that burns whoever stands in it (never in the safe zone)
	local function puddle(r, deps, at, rad, color, secs, dps)
		if inSafe(at, rad + 2) then
			return
		end
		local p = part({
			Name = "Puddle",
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(0.3, rad * 2, rad * 2),
			CFrame = CFrame.new(at + Vector3.new(0, 0.3, 0)) * CFrame.Angles(0, 0, math.pi / 2),
			Color = color,
			Transparency = 0.25,
		})
		task.spawn(function()
			local t0 = os.clock()
			while os.clock() - t0 < secs and r.KitLive() and p.Parent do
				H.inCircle(liveRaiders(r), at, rad, function(plr)
					deps.hurt(plr, dps)
				end)
				task.wait(0.5)
			end
			p:Destroy()
		end)
	end
	-- CHARGE: it runs (slides / rolls) down a line, hitting whoever it touches
	local function dash(r, deps, dir, len, speed, dmg, power)
		local dur = walkTo(r, r.Pos + dir * len, speed)
		local hitAlready = {}
		local t0 = os.clock()
		while os.clock() - t0 < dur + 0.05 and r.KitLive() do
			for _, plr in ipairs(liveRaiders(r)) do
				local root = rootOf(plr)
				if
					root
					and not hitAlready[plr]
					and (flat(root.Position) - flat(r.Pos)).Magnitude < (r.Radius or 8) * 0.8 + 3
				then
					hitAlready[plr] = true
					deps.hurt(plr, dmg)
					deps.knock(plr, r.Pos, power or 75, 45)
				end
			end
			task.wait()
		end
		r.Walk = nil
	end
	-- BLINK: it vanishes and is somewhere else (an instant walk, so everyone's RaidPos follows)
	local function blink(r, to)
		to = clampSpot(r, to)
		r.Walk = { From = to, To = to, T0 = os.clock(), Dur = 0.01 }
		return to
	end
	-- a SWEEPING beam round the boss. o = { Dir, A0, A1, Secs, Len, W, H, Color, Dmg, GroundOnly (jump it), Face }
	local function sweep(r, deps, o)
		local h = o.H or 3
		local beam = part({ Name = "Beam", Size = Vector3.new(o.W, h, 1), Color = o.Color, Transparency = 0.2 })
		local hitAlready = {}
		local t0 = os.clock()
		while os.clock() - t0 < o.Secs and r.KitLive() do
			local k = (os.clock() - t0) / o.Secs
			local d = CFrame.Angles(0, o.A0 + (o.A1 - o.A0) * k, 0):VectorToWorldSpace(o.Dir)
			local from = H.edge(r, d)
			local L = clipLen(from, d, o.Len)
			beam.Size = Vector3.new(o.W, h, math.max(L, 0.5))
			beam.CFrame = CFrame.lookAt(from, from + d) * CFrame.new(0, h / 2, -L / 2)
			beam.Transparency = L < 1 and 1 or 0.2
			if o.Face ~= false then
				r.FaceAt = r.Pos + d * 10
			end
			H.inRect(liveRaiders(r), from, d, L, o.W + 2, function(plr)
				if not hitAlready[plr] and (not o.GroundOnly or onGround(plr)) then
					hitAlready[plr] = true
					deps.hurt(plr, o.Dmg)
					deps.knock(plr, from, 55, 45)
				end
			end)
			task.wait()
		end
		beam:Destroy()
	end
	local function warnFan(r, dir, a0, a1, len, w, secs, color)
		for i = 0, 4 do
			local d = CFrame.Angles(0, a0 + (a1 - a0) * i / 4, 0):VectorToWorldSpace(dir)
			local from = H.edge(r, d)
			local L = clipLen(from, d, len)
			if L > 1 then
				H.warnRect(from, d, L, w, secs, color)
			end
		end
	end
	-- the pull toward a point (gravity, a whirlpool): knock pushes AWAY from a point, so push from beyond them
	local function pull(r, deps, center, reach, secs, strength)
		local t0 = os.clock()
		while os.clock() - t0 < secs and r.KitLive() do
			for _, plr in ipairs(liveRaiders(r)) do
				local root = rootOf(plr)
				if root then
					local away = flat(root.Position - center)
					if away.Magnitude > 3 and away.Magnitude < reach then
						deps.knock(plr, root.Position + away.Unit * 5, strength or 22, 4)
					end
				end
			end
			task.wait(0.35)
		end
	end
	-- PHASE 2 for most bosses: it rears up and roars, then glows with its colour (and everything gets faster)
	local function glow(r, color)
		local hl = Instance.new("Highlight")
		hl.Name = "Enraged"
		hl.FillColor = color
		hl.FillTransparency = 0.82
		hl.OutlineColor = color:Lerp(Color3.new(1, 1, 1), 0.3)
		hl.DepthMode = Enum.HighlightDepthMode.Occluded
		hl.Parent = r.Boss
		local core = r.Boss.PrimaryPart
		if core then
			local em = Instance.new("ParticleEmitter")
			em.Texture = "rbxasset://textures/particles/sparkles_main.dds"
			em.Color = ColorSequence.new(color:Lerp(Color3.new(1, 1, 1), 0.4), color)
			em.LightEmission = 1
			em.Rate = 30
			em.Lifetime = NumberRange.new(1, 2)
			em.Speed = NumberRange.new(4, 9)
			em.SpreadAngle = Vector2.new(180, 180)
			em.Size = NumberSequence.new(1.2, 0)
			em.Parent = core
			local l = Instance.new("PointLight")
			l.Color, l.Range, l.Brightness = color, 40, 2
			l.Parent = core
		end
	end
	local function enrage(r, deps, color, roar)
		anim(r, 2, function(k, t)
			local q = bump(k, 0, 1)
			return 2.2 * q, -0.35 * q, math.sin(t * 22) * 0.07 * q, 0, 0, 1.4 * q
		end, function(k, t)
			local q = bump(k, 0, 1)
			local sh = math.sin(t * 26) * R(8) * q
			return {
				ArmN = CFrame.Angles(R(-60) * q + sh, 0, R(-80) * q),
				ArmP = CFrame.Angles(R(-60) * q - sh, 0, R(80) * q),
				Head = CFrame.Angles(R(-40) * q, 0, 0),
				Tail = CFrame.Angles(R(-25) * q, R(35) * math.sin(t * 12) * q, 0),
				TentN = CFrame.Angles(R(-50) * q + sh, 0, R(-40) * q),
				TentP = CFrame.Angles(R(-50) * q - sh, 0, R(40) * q),
			}
		end)
		deps.fx("Shake", 1.4, 1, r.Pos)
		deps.sound(r, roar)
		task.wait(0.5)
		glow(r, color)
		task.wait(1.4)
	end
	-- a copy of the boss, small, that floats round the fight (the Thundercloud's split)
	local function miniCopy(r, scale)
		local m = r.Boss:Clone()
		for _, d in ipairs(m:GetDescendants()) do
			if
				d:IsA("LuaSourceContainer")
				or d:IsA("LayerCollector")
				or d:IsA("Humanoid")
				or d:IsA("Highlight")
				or d:IsA("Light")
			then
				d:Destroy()
			elseif d:IsA("BasePart") then
				d.Anchored, d.CanCollide, d.CanQuery, d.CanTouch = true, false, false, false
			end
		end
		pcall(function()
			m:ScaleTo(m:GetScale() * scale)
		end)
		m.Parent = H.folder()
		return m
	end

	-- =================================================================== KITS
	local KITS = {}

	-- ⛰️ STONE GOLEM (Meadow): slow and heavy. Ground-pound shockwaves, a rolling boulder, fissure stomps.
	-- Phase 2: its stone armour cracks off, it glows from inside, gets faster and calls down a rockfall.
	KITS.Meadow = {
		WalkSpeed = 9,
		Gap = { 1.6, 2.6 }, -- seconds between attacks
		Color = Color3.fromRGB(255, 150, 60),
		Phase2Text = "⛰️ The Stone Golem's armour CRACKS! It's ENRAGED!",
		Attacks = {
			{
				Name = "GroundPound",
				Text = "💥 GROUND POUND! JUMP over the shockwaves!",
				Weight = 3,
				Run = function(r, deps)
					local dur = anim(r, 1.7, function(k, t)
						local up = ease(ramp(k, 0, 0.45)) * (1 - ramp(k, 0.48, 0.56))
						local hit = ramp(k, 0.5, 0.56) * (1 - ramp(k, 0.75, 1))
						return 2.5 * up - 1 * hit, -0.25 * up + 0.3 * hit, 0, 0, 0, 1.6 * bump(k, 0.53, 0.8)
					end, function(k)
						local up = ease(ramp(k, 0, 0.45)) * (1 - ramp(k, 0.48, 0.56))
						local down = ramp(k, 0.48, 0.56) * (1 - ramp(k, 0.8, 1))
						local arm = R(-175) * up + R(25) * down
						return {
							ArmN = CFrame.Angles(arm, 0, R(-12) * up),
							ArmP = CFrame.Angles(arm, 0, R(12) * up),
							Head = CFrame.Angles(R(-20) * up + R(25) * down, 0, 0),
							LegN = CFrame.Angles(R(-12) * up, 0, 0),
							LegP = CFrame.Angles(R(-12) * up, 0, 0),
						}
					end)
					local center = Vector3.new(r.Pos.X, ground(r), r.Pos.Z)
					H.warnCircle(center, (r.Radius or 8) + 10, dur * 0.52, Color3.fromRGB(255, 140, 40))
					if not hold(r, 1.7 * 0.53) then
						return
					end
					deps.fx("Shake", 1.4, 0.6, center)
					deps.sound(r, "GolemPound")
					deps.sound(r, "Rumble")
					H.boom(center, (r.Radius or 8) + 8, Color3.fromRGB(160, 140, 110))
					local rings = r.Phase2 and 4 or 3
					for i = 1, rings do
						deps.sound(r, "GolemShock")
						task.spawn(
							shockRing,
							r,
							center,
							(r.Radius or 8) * 0.7,
							80,
							r.Phase2 and 52 or 42,
							r.Phase2 and Color3.fromRGB(255, 120, 40) or Color3.fromRGB(230, 200, 140),
							H.BIG(),
							deps
						)
						if not hold(r, 0.55) then
							return
						end
					end
					hold(r, 0.6)
				end,
			},
			{
				Name = "BoulderRoll",
				Text = "⚠️ BOULDER! Get out of the lane!",
				Weight = 3,
				Run = function(r, deps)
					local throws = r.Phase2 and 2 or 1
					for n = 1, throws do
						local raiders = liveRaiders(r)
						if #raiders == 0 then
							return
						end
						local target = rootOf(pick(raiders))
						if not target then
							return
						end
						local dir = flat(target.Position - r.Pos)
						if dir.Magnitude < 1 then
							dir = Vector3.new(0, 0, 1)
						end
						dir = dir.Unit
						if n == 2 then -- (the second one goes off at an angle)
							dir = CFrame.Angles(0, R(rng:NextNumber() < 0.5 and -22 or 22), 0):VectorToWorldSpace(dir)
						end
						r.FaceAt = r.Pos + dir * 10
						local landAt = H.edge(r, dir) + dir * 8
						local LEN, W = clipLen(landAt, dir, 95), 10
						local dur = anim(r, 1.35, function(k)
							local wind = ease(ramp(k, 0, 0.55)) * (1 - ramp(k, 0.58, 0.7))
							return 1.2 * wind,
								-0.3 * wind + 0.35 * bump(k, 0.58, 0.95),
								-0.2 * wind,
								R(-25) * wind,
								2 * bump(k, 0.58, 0.9),
								0
						end, function(k)
							local wind = ease(ramp(k, 0, 0.55)) * (1 - ramp(k, 0.58, 0.7))
							local fling = bump(k, 0.58, 0.95)
							return {
								ArmP = CFrame.Angles(R(-200) * wind + R(-60) * fling, 0, R(20)),
								ArmN = CFrame.Angles(R(-40) * wind + R(30) * fling, 0, R(-25) * wind),
								Head = CFrame.Angles(R(-10) * wind, R(15) * wind, 0),
								LegN = CFrame.Angles(R(-20) * wind, 0, 0),
							}
						end)
						H.warnRect(landAt, dir, LEN, W, dur * 0.62 + 0.45, Color3.fromRGB(255, 70, 50))
						-- the boulder appears in its raised hand while it winds up
						local ball = part({
							Name = "Boulder",
							Shape = Enum.PartType.Ball,
							Size = Vector3.new(8, 8, 8),
							Color = Color3.fromRGB(128, 118, 104),
							Material = Enum.Material.Slate,
							CFrame = CFrame.new(r.Pos + Vector3.new(0, (r.Radius or 8) * 2.2, 0)),
						})
						if not hold(r, 1.35 * 0.6) then
							ball:Destroy()
							return
						end
						-- it flies to the start of the lane...
						deps.sound(r, "BoulderThrow")
						TweenService
							:Create(ball, TweenInfo.new(0.45, Enum.EasingStyle.Quad, Enum.EasingDirection.In), {
								CFrame = CFrame.new(landAt + Vector3.new(0, 4, 0)),
							})
							:Play()
						task.wait(0.45)
						deps.fx("Shake", 0.6, 0.3, landAt)
						deps.sound(r, "GolemStomp")
						deps.sound(r, "BoulderRoll")
						-- ...and ROLLS down it
						local hitAlready = {}
						local t0 = os.clock()
						local speed = r.Phase2 and 58 or 48
						local roll = 0
						while os.clock() - t0 < LEN / speed and r.KitLive() do
							local d = (os.clock() - t0) * speed
							roll += speed * (1 / 60) / 4
							local at = landAt + dir * d
							ball.CFrame = CFrame.new(at + Vector3.new(0, 4, 0))
								* CFrame.fromAxisAngle(Vector3.new(dir.Z, 0, -dir.X), -roll)
							for _, plr in ipairs(liveRaiders(r)) do
								local root = rootOf(plr)
								if root and not hitAlready[plr] and (flat(root.Position) - flat(at)).Magnitude < 6 then
									hitAlready[plr] = true
									deps.hurt(plr, H.BIG())
									deps.knock(plr, at - dir * 4, 70, 45)
								end
							end
							task.wait()
						end
						H.boom(ball.Position, 8, Color3.fromRGB(150, 140, 120))
						deps.sound(r, "BoulderCrash")
						ball:Destroy()
						if not hold(r, 0.3) then
							return
						end
					end
					r.FaceAt = nil
					hold(r, 0.4)
				end,
			},
			{
				Name = "FissureStomps",
				Text = "👣 FISSURE STOMPS! Sidestep the cracks!",
				Weight = 2,
				Run = function(r, deps)
					local stomps = r.Phase2 and 4 or 3
					for i = 1, stomps do
						local raiders = liveRaiders(r)
						if #raiders == 0 then
							return
						end
						local target = rootOf(pick(raiders))
						if not target then
							return
						end
						local dir = flat(target.Position - r.Pos)
						dir = dir.Magnitude > 1 and dir.Unit or Vector3.new(0, 0, 1)
						r.FaceAt = r.Pos + dir * 10
						local leg = i % 2 == 0 and "LegN" or "LegP"
						local from = H.edge(r, dir)
						local LEN, W = clipLen(from, dir, 75), 7
						local dur = anim(r, 0.85, function(k)
							local up = bump(k, 0, 0.6)
							return 1.4 * up,
								-0.08 * up,
								(leg == "LegN" and -0.12 or 0.12) * up,
								0,
								0,
								1.2 * bump(k, 0.6, 0.95)
						end, function(k)
							local up = bump(k, 0, 0.6)
							local p = {
								[leg] = CFrame.Angles(R(-55) * up, 0, 0),
								Head = CFrame.Angles(R(10) * bump(k, 0.55, 0.9), 0, 0),
							}
							p.ArmN = CFrame.Angles(R(-30) * up, 0, R(-25) * up)
							p.ArmP = CFrame.Angles(R(-30) * up, 0, R(25) * up)
							return p
						end)
						H.warnRect(from, dir, LEN, W, dur * 0.62, Color3.fromRGB(255, 90, 40))
						if not hold(r, 0.85 * 0.62) then
							return
						end
						deps.fx("Shake", 0.9, 0.35, from)
						deps.sound(r, "GolemStomp")
						deps.sound(r, "RockSpikes")
						-- rock spikes burst up along the crack, front to back
						for s = 0, LEN, 7 do
							local at = from + dir * s
							local spike = part({
								Name = "Spike",
								Size = Vector3.new(3.2, 0.5, 3.2),
								CFrame = CFrame.new(at) * CFrame.Angles(0, rng:NextNumber(0, 3), 0),
								Color = Color3.fromRGB(116, 104, 92),
								Material = Enum.Material.Slate,
							})
							local h = rng:NextNumber(5, 8)
							TweenService:Create(spike, TweenInfo.new(0.12, Enum.EasingStyle.Back), {
								Size = Vector3.new(3.2, h, 3.2),
								CFrame = CFrame.new(at + Vector3.new(0, h / 2, 0)) * CFrame.Angles(
									rng:NextNumber(-0.2, 0.2),
									rng:NextNumber(0, 3),
									rng:NextNumber(-0.2, 0.2)
								),
							}):Play()
							task.delay(0.9, function()
								if spike.Parent then
									TweenService
										:Create(
											spike,
											TweenInfo.new(0.4),
											{ CFrame = spike.CFrame - Vector3.new(0, h, 0) }
										)
										:Play()
								end
							end)
							Debris:AddItem(spike, 1.4)
						end
						H.inRect(liveRaiders(r), from, dir, LEN, W, function(plr)
							deps.hurt(plr, H.SMALL())
							deps.knock(plr, from, 55, 50)
						end)
						if not hold(r, 0.85 * 0.38) then
							return
						end
					end
					r.FaceAt = nil
					hold(r, 0.5)
				end,
			},
			{
				Name = "Rockfall",
				Text = "☄️ ROCKFALL! Get out of the circles!",
				Weight = 3,
				Phase = 2,
				Run = function(r, deps)
					local dur = anim(r, 1.4, function(k, t)
						local q = bump(k, 0, 1)
						return 2 * q, -0.35 * q, math.sin(t * 16) * 0.06 * q, 0, 0, 0.9 * q
					end, function(k, t)
						local q = bump(k, 0, 1)
						local sh = math.sin(t * 20) * R(6) * q
						return {
							ArmN = CFrame.Angles(R(-160) * q + sh, 0, R(-35) * q),
							ArmP = CFrame.Angles(R(-160) * q - sh, 0, R(35) * q),
							Head = CFrame.Angles(R(-35) * q, 0, 0),
						}
					end)
					local y = ground(r)
					local list = {}
					for _, plr in ipairs(liveRaiders(r)) do
						local root = rootOf(plr)
						if root then
							local p = Vector3.new(root.Position.X, y, root.Position.Z)
							table.insert(list, p + flat(root.AssemblyLinearVelocity) * 0.8)
							table.insert(list, p + Vector3.new(rng:NextNumber(-16, 16), 0, rng:NextNumber(-16, 16)))
						end
					end
					for _ = 1, 4 do
						table.insert(
							list,
							r.Pos * Vector3.new(1, 0, 1)
								+ Vector3.new(rng:NextNumber(-40, 40), y, rng:NextNumber(-40, 40))
						)
					end
					deps.sound(r, "GolemRoar")
					hold(r, dur * 0.5)
					deps.sound(r, "Rumble")
					for i = #list, 1, -1 do
						if inSafe(list[i], 9) then
							table.remove(list, i)
						end
					end
					for _, p in ipairs(list) do
						H.warnCircle(p, 8, 1.3, Color3.fromRGB(255, 120, 40))
						local rock = part({
							Shape = Enum.PartType.Ball,
							Size = Vector3.new(6.5, 6.5, 6.5),
							CFrame = CFrame.new(p + Vector3.new(0, 70, 0)),
							Color = Color3.fromRGB(120, 110, 98),
							Material = Enum.Material.Slate,
						})
						TweenService:Create(rock, TweenInfo.new(1.3, Enum.EasingStyle.Quad, Enum.EasingDirection.In), {
							CFrame = CFrame.new(p + Vector3.new(0, 3, 0)),
						}):Play()
						Debris:AddItem(rock, 1.45)
					end
					if not hold(r, 1.3) then
						return
					end
					deps.fx("Shake", 0.8, 0.4, r.Pos)
					deps.sound(r, "RockfallHit")
					deps.sound(r, "Crumble")
					for _, p in ipairs(list) do
						H.boom(p, 8, Color3.fromRGB(150, 135, 115))
						H.inCircle(liveRaiders(r), p, 8, function(plr)
							deps.hurt(plr, H.SMALL())
							deps.knock(plr, p, 50, 40)
						end)
					end
					hold(r, 0.5)
				end,
			},
		},
		-- PHASE 2: chunks of its stone shell break off, it glows orange from the inside
		Phase2 = function(r, deps)
			anim(r, 2.2, function(k, t)
				local q = bump(k, 0, 1)
				return 3 * q, -0.4 * q, math.sin(t * 22) * 0.08 * q, 0, 0, 1.6 * q
			end, function(k, t)
				local q = bump(k, 0, 1)
				local sh = math.sin(t * 26) * R(8) * q
				return {
					ArmN = CFrame.Angles(R(-60) * q + sh, 0, R(-80) * q),
					ArmP = CFrame.Angles(R(-60) * q - sh, 0, R(80) * q),
					Head = CFrame.Angles(R(-40) * q, 0, 0),
				}
			end)
			deps.fx("Shake", 1.6, 1.2, r.Pos)
			deps.sound(r, "GolemRoar")
			task.wait(0.7)
			deps.sound(r, "ArmourShatter")
			deps.sound(r, "BoulderCrash")
			-- armour chunks fly off (copies tumble away; the originals go dark)
			local cands = {}
			for _, p in ipairs(r.Boss:GetDescendants()) do
				if
					p:IsA("BasePart")
					and p.Transparency < 0.5
					and not p:GetAttribute("Limb")
					and p.Size.Magnitude > 2
				then
					table.insert(cands, p)
				end
			end
			for _ = 1, math.min(10, #cands) do
				local p = table.remove(cands, rng:NextInteger(1, #cands))
				local c = p:Clone()
				for _, ch in ipairs(c:GetChildren()) do
					if not ch:IsA("DataModelMesh") and not ch:IsA("Texture") and not ch:IsA("Decal") then
						ch:Destroy()
					end
				end
				c.Anchored, c.CanCollide, c.CanQuery, c.CanTouch = false, false, false, false
				c.Parent = H.folder()
				local out = flat(p.Position - r.Pos)
				out = out.Magnitude > 0.1 and out.Unit or Vector3.new(0, 0, -1)
				if out.Z > -0.3 then -- (never toward the safe zone)
					out = Vector3.new(out.X, 0, -math.abs(out.Z) - 0.5).Unit
				end
				c.AssemblyLinearVelocity = out * rng:NextNumber(25, 45) + Vector3.new(0, rng:NextNumber(30, 50), 0)
				c.AssemblyAngularVelocity =
					Vector3.new(rng:NextNumber(-6, 6), rng:NextNumber(-6, 6), rng:NextNumber(-6, 6))
				Debris:AddItem(c, 3)
				p.Color = Color3.fromRGB(255, 120, 40)
				p.Material = Enum.Material.Neon
			end
			-- it glows from the inside now: a hot orange outline + embers
			local hl = Instance.new("Highlight")
			hl.Name = "Enraged"
			hl.FillColor = Color3.fromRGB(255, 110, 30)
			hl.FillTransparency = 0.82
			hl.OutlineColor = Color3.fromRGB(255, 150, 60)
			hl.DepthMode = Enum.HighlightDepthMode.Occluded
			hl.Parent = r.Boss
			local core = r.Boss.PrimaryPart
			if core then
				local em = Instance.new("ParticleEmitter")
				em.Texture = "rbxasset://textures/particles/sparkles_main.dds"
				em.Color = ColorSequence.new(Color3.fromRGB(255, 180, 60), Color3.fromRGB(255, 80, 20))
				em.LightEmission = 1
				em.Rate = 30
				em.Lifetime = NumberRange.new(1, 2)
				em.Speed = NumberRange.new(4, 9)
				em.SpreadAngle = Vector2.new(180, 180)
				em.Size = NumberSequence.new(1.2, 0)
				em.Parent = core
				local l = Instance.new("PointLight")
				l.Color, l.Range, l.Brightness = Color3.fromRGB(255, 130, 50), 40, 2
				l.Parent = core
			end
			task.wait(1.5)
		end,
	}

	-- 🦂 DESERT SCORPION: fast and snappy. Claw snaps up close, a flurry of tail stabs, and it BURROWS under you.
	KITS.Desert = {
		WalkSpeed = 13,
		Gap = { 1.3, 2.2 },
		Phase2Text = "🦂 The Desert Scorpion is ENRAGED! Faster stabs!",
		Attacks = {
			{
				Name = "ClawSnap",
				Text = "🦀 CLAW SNAP! Back off from its claws!",
				Run = function(r, deps)
					local root = someone(r)
					if not root then
						return
					end
					-- it scuttles right up to you first
					local gap = flat(root.Position - r.Pos).Magnitude - (r.Radius or 8)
					if gap > 18 then
						local d = walkTo(r, r.Pos + dirOf(r, root) * math.min(gap - 10, 34), 30)
						if not hold(r, d) then
							return
						end
						r.Walk = nil
					end
					for _ = 1, r.Phase2 and 3 or 2 do
						root = someone(r)
						if not root then
							return
						end
						local dir = dirOf(r, root)
						r.FaceAt = r.Pos + dir * 10
						local from = H.edge(r, dir)
						local LEN, HALF = clipLen(from, dir, 34), R(55)
						local dur = anim(r, 0.9, function(k)
							local open = ease(ramp(k, 0, 0.55)) * (1 - ramp(k, 0.6, 0.7))
							local snap = bump(k, 0.6, 0.95)
							return 0.4 * open, -0.1 * open + 0.15 * snap, 0, 0, -1.5 * open + 4 * snap, 0.5 * snap
						end, function(k)
							local open = ease(ramp(k, 0, 0.55)) * (1 - ramp(k, 0.6, 0.7))
							local snap = bump(k, 0.6, 0.95)
							return {
								ArmN = CFrame.Angles(R(-25) * open - R(10) * snap, R(-45) * open + R(20) * snap, 0),
								ArmP = CFrame.Angles(R(-25) * open - R(10) * snap, R(45) * open - R(20) * snap, 0),
								Tail = CFrame.Angles(R(-30) * open, 0, 0),
							}
						end)
						warnCone(from, dir, LEN, HALF, dur * 0.6, Color3.fromRGB(255, 120, 40))
						if not hold(r, 0.9 * 0.62) then
							return
						end
						deps.sound(r, "ClawSnap")
						deps.fx("Shake", 0.5, 0.25, from)
						for s = -1, 1, 2 do -- the two pincers clamp shut
							local d = CFrame.Angles(0, s * HALF * 0.6, 0):VectorToWorldSpace(dir)
							slab(from, d, LEN, 3, 2.5, Color3.fromRGB(255, 170, 80), nil, 0.35)
						end
						hitCone(r, deps, from, dir, LEN, HALF, H.SMALL(), 65)
						if not hold(r, 0.45) then
							return
						end
					end
					hold(r, 0.4)
				end,
			},
			{
				Name = "TailStab",
				Text = "🦂 TAIL STABS! Keep moving!",
				Run = function(r, deps)
					deps.sound(r, "ScorpionHiss")
					for _ = 1, r.Phase2 and 5 or 4 do
						local root = someone(r)
						if not root then
							return
						end
						-- it aims where you're GOING, a little
						local at = feet(r, root) + flat(root.AssemblyLinearVelocity) * 0.35
						if not inSafe(at, 8) then
							r.FaceAt = at
							local dur = anim(r, 0.75, function(k)
								local up = ease(ramp(k, 0, 0.6)) * (1 - ramp(k, 0.62, 0.75))
								local stab = bump(k, 0.62, 0.9)
								return 0.6 * up, 0.15 * up - 0.2 * stab, 0, 0, 0, 0.4 * stab
							end, function(k)
								local up = ease(ramp(k, 0, 0.6))
								local stab = bump(k, 0.62, 0.95)
								return {
									Tail = CFrame.Angles(R(-60) * up + R(70) * stab, R(10) * math.sin(k * 20) * up, 0),
									ArmN = CFrame.Angles(R(-15) * up, 0, 0),
									ArmP = CFrame.Angles(R(-15) * up, 0, 0),
								}
							end)
							H.warnCircle(at, 7, dur * 0.62, Color3.fromRGB(255, 60, 60))
							if not hold(r, 0.75 * 0.62) then
								return
							end
							deps.sound(r, "TailStab")
							local sting = part({ -- the stinger spears down into the sand
								Name = "Stinger",
								Size = Vector3.new(1.8, 14, 1.8),
								CFrame = CFrame.new(at + Vector3.new(0, 7, 0)) * CFrame.Angles(0.15, 0, 0),
								Color = Color3.fromRGB(70, 45, 30),
								Material = Enum.Material.SmoothPlastic,
							})
							Debris:AddItem(sting, 0.45)
							H.boom(at, 6, Color3.fromRGB(210, 180, 100))
							hitCircle(r, deps, at, 7, H.SMALL(), 45, 55)
						end
						if not hold(r, 0.15) then
							return
						end
					end
					hold(r, 0.4)
				end,
			},
			{
				Name = "Burrow",
				Text = "🕳️ BURROW! It's coming up under someone - MOVE!",
				Run = function(r, deps)
					local DIG, FOLLOW, WARN, RISE = 0.8, 2.2, 0.9, 0.6
					local total = DIG + FOLLOW + WARN + RISE
					local a, b = DIG / total, (DIG + FOLLOW + WARN) / total
					local deep = (r.Radius or 8) * 2.4 + 8
					anim(r, total, function(k)
						local down = ease(ramp(k, 0, a)) * (1 - ramp(k, b, b + 0.06))
						local pop = bump(k, b, 1)
						return -deep * down + 5 * pop, 0.3 * bump(k, 0, a), 0, 0, 0, 1.2 * bump(k, 0, a) + 1.6 * pop
					end, function(k)
						local q = bump(k, 0, a) + bump(k, b, 1)
						return {
							ArmN = CFrame.Angles(R(-60) * q, 0, R(-30) * q),
							ArmP = CFrame.Angles(R(-60) * q, 0, R(30) * q),
							Tail = CFrame.Angles(R(40) * q, 0, 0),
						}
					end)
					local sand = Color3.fromRGB(220, 190, 120)
					deps.sound(r, "BurrowDig")
					H.boom(Vector3.new(r.Pos.X, ground(r), r.Pos.Z), (r.Radius or 8) + 4, sand)
					if not hold(r, DIG) then
						return
					end
					-- underground: a mound of sand hunts someone down
					local root = someone(r)
					local spot = Vector3.new(r.Pos.X, ground(r), r.Pos.Z)
					local mound = part({
						Name = "Mound",
						Shape = Enum.PartType.Ball,
						Size = Vector3.new(12, 5, 12),
						Color = sand,
						Material = Enum.Material.Sand,
						CFrame = CFrame.new(spot),
					})
					local t0, lastDig = os.clock(), 0
					while os.clock() - t0 < FOLLOW * SC(r) and r.KitLive() do
						if not (root and root.Parent) then
							root = someone(r)
						end
						if root then
							local want = clampSpot(r, feet(r, root))
							local d = flat(want - spot)
							spot += d.Magnitude > 0.5 and d.Unit * math.min(d.Magnitude, 36 / 60) or Vector3.zero
						end
						mound.CFrame = CFrame.new(spot + Vector3.new(0, 1, 0))
						if os.clock() - lastDig > 1.8 then
							lastDig = os.clock()
							deps.sound(r, "BurrowDig")
						end
						task.wait()
					end
					blink(r, spot) -- (still underground: it's now right below the mound)
					H.warnCircle(spot, (r.Radius or 8) + 8, WARN * SC(r), Color3.fromRGB(255, 60, 40))
					if not hold(r, WARN) then
						mound:Destroy()
						return
					end
					mound:Destroy()
					deps.sound(r, "SandErupt")
					deps.sound(r, "SandBlast")
					deps.fx("Shake", 1.2, 0.5, spot)
					H.boom(spot, (r.Radius or 8) + 8, sand)
					hitCircle(r, deps, spot, (r.Radius or 8) + 8, H.BIG(), 75, 60)
					hold(r, RISE + 0.4)
				end,
			},
		},
		Phase2 = function(r, deps)
			enrage(r, deps, Color3.fromRGB(255, 120, 40), "ScorpionHiss")
		end,
	}

	-- ❄️ FROST YETI: belly slides across the ice, spits icicles, and sweeps a freezing breath you have to jump.
	KITS.Frozen = {
		WalkSpeed = 10,
		Gap = { 1.5, 2.4 },
		Phase2Text = "❄️ The Frost Yeti is ENRAGED! The ice is everywhere!",
		Attacks = {
			{
				Name = "BellySlide",
				Text = "🐧 BELLY SLIDE! Get out of its path!",
				Run = function(r, deps)
					local root = someone(r)
					if not root then
						return
					end
					local dir = dirOf(r, root)
					r.FaceAt = r.Pos + dir * 10
					local to = clampSpot(r, r.Pos + dir * 85)
					local len = flat(to - r.Pos).Magnitude
					local W = (r.Radius or 8) * 1.6
					local ice = Color3.fromRGB(40, 140, 255)
					H.warnRect(
						Vector3.new(r.Pos.X, ground(r), r.Pos.Z),
						dir,
						len + (r.Radius or 8),
						W,
						1.0 * SC(r),
						ice
					)
					anim(r, 1.0, function(k) -- crouches back... then DIVES onto its belly
						local crouch = ease(ramp(k, 0, 0.7)) * (1 - ramp(k, 0.7, 1))
						local dive = ease(ramp(k, 0.7, 1))
						return -1.5 * crouch, -0.35 * crouch + 1.35 * dive, 0, 0, -1.5 * crouch, 0
					end, function(k)
						local crouch = ease(ramp(k, 0, 0.7))
						return {
							ArmN = CFrame.Angles(R(-170) * crouch, 0, R(-10)),
							ArmP = CFrame.Angles(R(-170) * crouch, 0, R(10)),
							LegN = CFrame.Angles(R(30) * crouch, 0, 0),
							LegP = CFrame.Angles(R(30) * crouch, 0, 0),
						}
					end)
					if not hold(r, 1.0) then
						return
					end
					deps.sound(r, "IceSlide")
					anim(r, 4, function(k, t)
						return -1, 1.35, math.sin(t * 9) * 0.06, 0, 0, 0.2
					end, function()
						return {
							ArmN = CFrame.Angles(R(-170), 0, R(-10)),
							ArmP = CFrame.Angles(R(-170), 0, R(10)),
							LegN = CFrame.Angles(R(20), 0, 0),
							LegP = CFrame.Angles(R(20), 0, 0),
						}
					end)
					local start = Vector3.new(r.Pos.X, ground(r), r.Pos.Z)
					dash(r, deps, dir, len, 62, H.BIG(), 80)
					-- it leaves a glassy ice trail behind it
					slab(start, dir, len, W * 0.8, 0.4, Color3.fromRGB(190, 235, 255), Enum.Material.Ice, 2.5)
					deps.sound(r, "IcicleCrack")
					anim(r, 0.8, function(k)
						local up = ease(k)
						return -1 * (1 - up), 1.35 * (1 - up), 0, 0, 0, 0
					end, function(k)
						local q = 1 - ease(k)
						return {
							ArmN = CFrame.Angles(R(-170) * q, 0, R(-10)),
							ArmP = CFrame.Angles(R(-170) * q, 0, R(10)),
						}
					end)
					hold(r, 0.9)
				end,
			},
			{
				Name = "IcicleSpit",
				Text = "❄️ ICICLE SPIT! Dodge the falling icicles!",
				Run = function(r, deps)
					for _ = 1, r.Phase2 and 4 or 3 do
						local list = {}
						for _, plr in ipairs(liveRaiders(r)) do
							local root = rootOf(plr)
							if root then
								table.insert(list, feet(r, root) + flat(root.AssemblyLinearVelocity) * 0.6)
							end
						end
						table.insert(
							list,
							Vector3.new(r.Pos.X + rng:NextNumber(-45, 45), ground(r), r.Pos.Z + rng:NextNumber(-45, 45))
						)
						list = notSafe(list, 7)
						r.FaceAt = list[1]
						anim(r, 0.8, function(k)
							local back = ease(ramp(k, 0, 0.55)) * (1 - ramp(k, 0.55, 0.7))
							return 0.5 * back, -0.3 * back + 0.25 * bump(k, 0.55, 0.9), 0, 0, 0, 0
						end, function(k)
							local back = ease(ramp(k, 0, 0.55)) * (1 - ramp(k, 0.55, 0.7))
							local spit = bump(k, 0.55, 0.95)
							return {
								Head = CFrame.Angles(R(-35) * back + R(25) * spit, 0, 0),
								ArmN = CFrame.Angles(R(-30) * back, 0, R(-20) * back),
								ArmP = CFrame.Angles(R(-30) * back, 0, R(20) * back),
							}
						end)
						if not hold(r, 0.8 * 0.55) then
							return
						end
						deps.sound(r, "IceSpit")
						local mouth = r.Pos + Vector3.new(0, (r.Radius or 8) * 1.6, 0)
						local FLY = 0.9
						for _, p in ipairs(list) do
							H.warnCircle(p, 6, FLY, Color3.fromRGB(40, 140, 255))
							lob(mouth, p + Vector3.new(0, 2, 0), FLY, 18, {
								Name = "Icicle",
								Size = Vector3.new(1.6, 5, 1.6),
								Color = Color3.fromRGB(190, 235, 255),
								Material = Enum.Material.Ice,
								Transparency = 0.1,
							})
						end
						task.delay(FLY, function()
							if not r.KitLive() then
								return
							end
							deps.sound(r, "IcicleCrack")
							for _, p in ipairs(list) do
								H.boom(p, 6, Color3.fromRGB(170, 225, 255))
								hitCircle(r, deps, p, 6, H.SMALL(), 40, 45)
							end
						end)
						if not hold(r, 0.45) then
							return
						end
					end
					hold(r, 0.8)
				end,
			},
			{
				Name = "FrostBreath",
				Text = "🌬️ FROST BREATH! JUMP over the icy beam!",
				Run = function(r, deps)
					local root = someone(r)
					if not root then
						return
					end
					local base = dirOf(r, root)
					local a0, a1 = R(-75), R(75)
					if rng:NextNumber() < 0.5 then
						a0, a1 = a1, a0
					end
					warnFan(r, base, a0, a1, 70, 6, 1.1 * SC(r), Color3.fromRGB(40, 140, 255))
					r.FaceAt = r.Pos + CFrame.Angles(0, a0, 0):VectorToWorldSpace(base) * 10
					anim(r, 1.1 + 2.4, function(k)
						local inhale = bump(k, 0, 0.32)
						return 0.8 * inhale, -0.3 * inhale + 0.2 * ramp(k, 0.32, 0.36), 0, 0, 0, 0
					end, function(k, t)
						local inhale = bump(k, 0, 0.32)
						local blow = ramp(k, 0.32, 0.36) * (1 - ramp(k, 0.95, 1))
						return {
							Head = CFrame.Angles(R(-30) * inhale + R(20) * blow, 0, 0),
							ArmN = CFrame.Angles(R(-50) * inhale + R(math.sin(t * 9) * 6) * blow, 0, R(-40) * inhale),
							ArmP = CFrame.Angles(R(-50) * inhale - R(math.sin(t * 9) * 6) * blow, 0, R(40) * inhale),
						}
					end)
					if not hold(r, 1.1) then
						return
					end
					deps.sound(r, "FrostBreath")
					sweep(r, deps, {
						Dir = base,
						A0 = a0,
						A1 = a1,
						Secs = 2.4 * SC(r),
						Len = 70,
						W = 6,
						H = 2.5,
						Color = Color3.fromRGB(170, 225, 255),
						Dmg = H.SMALL(),
						GroundOnly = true,
					})
					r.FaceAt = nil
					hold(r, 0.4)
				end,
			},
		},
		Phase2 = function(r, deps)
			enrage(r, deps, Color3.fromRGB(80, 180, 255), "YetiRoar")
		end,
	}

	-- VOLCANO REX: a spinning tail swipe, a sweeping cone of fire, and a huge jump that lands on you.
	KITS.Volcano = {
		WalkSpeed = 11,
		Gap = { 1.4, 2.4 },
		Phase2Text = "🔥 The Volcano Rex is ENRAGED! Its scales are burning!",
		Attacks = {
			{
				Name = "TailSwipe",
				Text = "💥 TAIL SWIPE! Get away from it - or JUMP!",
				Run = function(r, deps)
					local RAD = (r.Radius or 8) + 20
					local c = Vector3.new(r.Pos.X, ground(r), r.Pos.Z)
					local dur = anim(r, 1.9, function(k)
						local wind = ease(ramp(k, 0, 0.5)) * (1 - ramp(k, 0.52, 0.85))
						local spin = ease(ramp(k, 0.52, 0.85))
						return 0.6 * bump(k, 0.5, 0.9),
							0.15 * wind,
							0,
							-0.6 * wind + math.pi * 2 * spin,
							0,
							0.5 * bump(k, 0.55, 0.85)
					end, function(k)
						local wind = ease(ramp(k, 0, 0.5)) * (1 - ramp(k, 0.52, 0.9))
						return {
							Tail = CFrame.Angles(R(-25) * wind, R(-60) * wind, 0),
							Head = CFrame.Angles(R(10) * wind, R(30) * wind, 0),
							LegN = CFrame.Angles(R(-20) * wind, 0, 0),
						}
					end)
					H.warnCircle(c, RAD, dur * 0.55, Color3.fromRGB(255, 120, 40))
					if not hold(r, 1.9 * 0.55) then
						return
					end
					deps.sound(r, "TailWhoosh")
					if not hold(r, 1.9 * 0.12) then
						return
					end
					H.boom(c, RAD, Color3.fromRGB(150, 110, 90))
					deps.fx("Shake", 0.7, 0.3, c)
					hitCircle(r, deps, c, RAD, H.BIG(), 80, 45, true) -- (jump it!)
					hold(r, 0.8)
				end,
			},
			{
				Name = "FireCone",
				Text = "🔥 FIRE BREATH! Get out of the cone!",
				Run = function(r, deps)
					local root = someone(r)
					if not root then
						return
					end
					local dir = dirOf(r, root)
					r.FaceAt = r.Pos + dir * 10
					local from = H.edge(r, dir)
					local LEN, HALF = 80, R(26)
					warnCone(from, dir, LEN, HALF, 1.3 * SC(r), Color3.fromRGB(255, 120, 30))
					anim(r, 1.3 + 1.3, function(k)
						local rear = bump(k, 0, 0.5)
						local blow = ramp(k, 0.5, 0.55) * (1 - ramp(k, 0.92, 1))
						return 0.8 * rear, -0.3 * rear + 0.2 * blow, 0, 0, 1.5 * blow, 0.3 * blow
					end, function(k, t)
						local rear = bump(k, 0, 0.5)
						local blow = ramp(k, 0.5, 0.55) * (1 - ramp(k, 0.92, 1))
						return {
							Head = CFrame.Angles(R(-40) * rear + R(15) * blow, R(5) * math.sin(t * 14) * blow, 0),
							Tail = CFrame.Angles(R(-20) * rear, R(25) * math.sin(t * 6), 0),
						}
					end)
					if not hold(r, 1.3) then
						return
					end
					deps.sound(r, "FireBreath")
					deps.sound(r, "Fire")
					local t0 = os.clock()
					local hitAlready = {}
					while os.clock() - t0 < 1.2 * SC(r) and r.KitLive() do
						local d = CFrame.Angles(0, rng:NextNumber(-HALF, HALF), 0):VectorToWorldSpace(dir)
						local L = clipLen(from, d, LEN)
						local f = part({
							Name = "Flame",
							Shape = Enum.PartType.Ball,
							Size = Vector3.new(6, 6, 6),
							CFrame = CFrame.new(from + Vector3.new(0, 3, 0)),
							Color = rng:NextNumber() < 0.5 and Color3.fromRGB(255, 200, 40)
								or Color3.fromRGB(255, 90, 20),
							Transparency = 0.15,
						})
						TweenService:Create(f, TweenInfo.new(0.5), {
							CFrame = CFrame.new(from + d * L + Vector3.new(0, 3, 0)),
							Size = Vector3.new(16, 16, 16),
							Transparency = 1,
						}):Play()
						Debris:AddItem(f, 0.55)
						for _, plr in ipairs(liveRaiders(r)) do
							local rr = rootOf(plr)
							if rr and not hitAlready[plr] and inCone(rr, from, dir, LEN, HALF + 0.05) then
								hitAlready[plr] = true
								deps.hurt(plr, H.BIG())
								deps.knock(plr, from, 65, 40)
							end
						end
						task.wait(0.08)
					end
					r.FaceAt = nil
					hold(r, 0.5)
				end,
			},
			{
				Name = "JumpStomp",
				Text = "💥 JUMP STOMP! Get out from under it!",
				Run = function(r, deps)
					local root = someone(r)
					if not root then
						return
					end
					local land = clampSpot(r, feet(r, root))
					local RAD = (r.Radius or 8) + 12
					local CROUCH, AIR, LAND = 0.7, 0.9, 0.7
					local total = CROUCH + AIR + LAND
					local a, b = CROUCH / total, (CROUCH + AIR) / total
					r.FaceAt = land
					H.warnCircle(land, RAD, (CROUCH + AIR) * SC(r), Color3.fromRGB(255, 70, 40))
					anim(r, total, function(k)
						local crouch = bump(k, 0, a + 0.02)
						local air = bump(k, a, b)
						local squash = bump(k, b, 1)
						return -1.5 * crouch + 30 * air - 1.2 * squash,
							-0.2 * crouch + 0.25 * squash,
							0,
							0,
							0,
							1.5 * squash
					end, function(k)
						local tuck = bump(k, a, b)
						return {
							LegN = CFrame.Angles(R(-40) * tuck, 0, 0),
							LegP = CFrame.Angles(R(-40) * tuck, 0, 0),
							Tail = CFrame.Angles(R(-30) * tuck, 0, 0),
							Head = CFrame.Angles(R(-20) * tuck + R(20) * bump(k, b, 1), 0, 0),
						}
					end)
					if not hold(r, CROUCH) then
						return
					end
					deps.sound(r, "TailWhoosh")
					local dist = flat(land - r.Pos).Magnitude
					walkTo(r, land, math.max(dist / (AIR * SC(r)), 1))
					if not hold(r, AIR) then
						return
					end
					r.Walk = nil
					deps.sound(r, "DinoLand")
					deps.fx("Shake", 1.5, 0.6, land)
					H.boom(land, RAD, Color3.fromRGB(150, 100, 80))
					hitCircle(r, deps, land, RAD, H.BIG(), 80, 55)
					for i = 1, r.Phase2 and 2 or 1 do
						task.spawn(shockRing, r, land, RAD, RAD + 45, 45, Color3.fromRGB(255, 110, 40), H.SMALL(), deps)
						if i < 2 and not hold(r, 0.5) then
							return
						end
					end
					r.FaceAt = nil
					hold(r, LAND + 0.4)
				end,
			},
		},
		Phase2 = function(r, deps)
			enrage(r, deps, Color3.fromRGB(255, 80, 30), "RexRoar")
		end,
	}

	-- ⛈️ THUNDERCLOUD: lightning lines, a storm of rain bolts, a thunderclap - and at half health it SPLITS.
	KITS.Storm = {
		WalkSpeed = 12,
		Gap = { 1.4, 2.3 },
		Phase2Text = "⛈️ The Thundercloud SPLITS into three!",
		Attacks = {
			{
				Name = "LightningLines",
				Text = "⚡ LIGHTNING LINES! Get off the lines!",
				Run = function(r, deps)
					local lines = {}
					for _, plr in ipairs(liveRaiders(r)) do
						table.insert(lines, dirOf(r, rootOf(plr)))
					end
					for _ = 1, r.Phase2 and 3 or 2 do
						table.insert(
							lines,
							CFrame.Angles(0, rng:NextNumber(0, math.pi * 2), 0):VectorToWorldSpace(Vector3.new(0, 0, 1))
						)
					end
					local yellow = Color3.fromRGB(255, 230, 60)
					for _, d in ipairs(lines) do
						local from = H.edge(r, d)
						H.warnRect(from, d, clipLen(from, d, 90), 7, 1.0 * SC(r), yellow)
					end
					anim(r, 1.0 + 0.5, function(k, t)
						local charge = ramp(k, 0, 0.66) * (1 - ramp(k, 0.66, 0.75))
						return 1.5 * charge, -0.2 * charge, 0, 0, 0, 0.6 * charge * (0.5 + 0.5 * math.sin(t * 40))
					end, function(k, t)
						local charge = ramp(k, 0, 0.66) * (1 - ramp(k, 0.66, 0.75))
						local sh = math.sin(t * 30) * R(6) * charge
						return {
							ArmN = CFrame.Angles(R(-160) * charge + sh, 0, R(-20)),
							ArmP = CFrame.Angles(R(-160) * charge - sh, 0, R(20)),
							Head = CFrame.Angles(R(-25) * charge, 0, 0),
						}
					end)
					if not hold(r, 1.0) then
						return
					end
					deps.sound(r, "LightningLine")
					deps.sound(r, "Thunder")
					for _, d in ipairs(lines) do
						local from = H.edge(r, d)
						local L = clipLen(from, d, 90)
						slab(from, d, L, 2, 14, Color3.fromRGB(255, 250, 190), nil, 0.25)
						hitLane(r, deps, from, d, L, 7, H.SMALL(), 50)
					end
					deps.fx("Shake", 0.5, 0.3, r.Pos)
					hold(r, 0.8)
				end,
			},
			{
				Name = "StormRain",
				Text = "🌧️ STORM RAIN! Keep moving!",
				Run = function(r, deps)
					deps.sound(r, "Rain")
					anim(r, 4.4, function(k, t)
						local q = bump(k, 0, 1)
						return 1 * q, 0, math.sin(t * 3) * 0.05 * q, 0, 0, 0.2 * q
					end, function(k, t)
						local q = bump(k, 0, 1)
						return {
							ArmN = CFrame.Angles(R(-90) * q + R(15) * math.sin(t * 5), 0, R(-50) * q),
							ArmP = CFrame.Angles(R(-90) * q - R(15) * math.sin(t * 5), 0, R(50) * q),
						}
					end)
					local t0 = os.clock()
					while os.clock() - t0 < 4 * SC(r) and r.KitLive() do
						local drops = {}
						for _, plr in ipairs(liveRaiders(r)) do
							local root = rootOf(plr)
							if root then
								table.insert(
									drops,
									feet(r, root) + Vector3.new(rng:NextNumber(-12, 12), 0, rng:NextNumber(-12, 12))
								)
							end
						end
						for _, p in ipairs(notSafe(drops, 6)) do
							H.warnCircle(p, 5, 0.7, Color3.fromRGB(80, 160, 255))
							task.delay(0.7, function()
								if not r.KitLive() then
									return
								end
								local bolt = part({
									Name = "RainBolt",
									Size = Vector3.new(0.8, 40, 0.8),
									CFrame = CFrame.new(p + Vector3.new(0, 20, 0)),
									Color = Color3.fromRGB(150, 200, 255),
								})
								Debris:AddItem(bolt, 0.12)
								deps.sound(r, "RainHit")
								hitCircle(r, deps, p, 5, math.ceil(H.SMALL() * 0.5), 30, 40)
							end)
						end
						task.wait(0.4)
					end
					hold(r, 0.9)
				end,
			},
			{
				Name = "Thunderclap",
				Text = "👏 THUNDERCLAP! Get AWAY from it!",
				Run = function(r, deps)
					local RAD = (r.Radius or 8) + 28
					local c = Vector3.new(r.Pos.X, ground(r), r.Pos.Z)
					local dur = anim(r, 1.6, function(k)
						local wide = ease(ramp(k, 0, 0.7)) * (1 - ramp(k, 0.7, 0.76))
						return 1.2 * wide, -0.2 * wide, 0, 0, 0, 2 * bump(k, 0.72, 0.95)
					end, function(k)
						local wide = ease(ramp(k, 0, 0.7)) * (1 - ramp(k, 0.7, 0.76))
						local clap = ramp(k, 0.7, 0.76) * (1 - ramp(k, 0.9, 1))
						return {
							ArmN = CFrame.Angles(R(-90), R(-80) * wide + R(30) * clap, 0),
							ArmP = CFrame.Angles(R(-90), R(80) * wide - R(30) * clap, 0),
							Head = CFrame.Angles(R(-20) * wide, 0, 0),
						}
					end)
					H.warnCircle(c, RAD, dur * 0.72, Color3.fromRGB(255, 230, 60))
					if not hold(r, 1.6 * 0.72) then
						return
					end
					deps.sound(r, "Thunderclap")
					deps.sound(r, "Thunder")
					deps.fx("Shake", 1.6, 0.5, c)
					H.boom(c, RAD, Color3.fromRGB(255, 250, 200))
					hitCircle(r, deps, c, RAD, H.BIG(), 95, 55)
					hold(r, 0.9)
				end,
			},
		},
		-- PHASE 2: two little thunderclouds split off and float round the fight, zapping people
		Phase2 = function(r, deps)
			enrage(r, deps, Color3.fromRGB(255, 230, 80), "CloudSplit")
			for n = 1, 2 do
				local m = miniCopy(r, 0.45)
				task.spawn(function()
					local ang = n * math.pi
					local nextZap = os.clock() + 1.5 + n * 0.8
					while r.KitLive() and m.Parent do
						ang += (1 / 60) * 0.6
						local at = r.Pos + Vector3.new(math.cos(ang), 0, math.sin(ang)) * ((r.Radius or 8) + 34)
						if inSafe(at, 10) then -- (never over the safe zone)
							at = Vector3.new(at.X, at.Y, SAFE - 10)
						end
						m:PivotTo(CFrame.new(at + Vector3.new(0, 18 + math.sin(os.clock() * 2 + n) * 2, 0)))
						if os.clock() > nextZap then
							nextZap = os.clock() + 2.6
							local root = someone(r)
							local p = root and feet(r, root)
							if p and not inSafe(p, 7) then
								H.warnCircle(p, 7, 1.0, Color3.fromRGB(255, 230, 60))
								task.delay(1.0, function()
									if not r.KitLive() then
										return
									end
									local bolt = part({
										Name = "Zap",
										Size = Vector3.new(1.2, 50, 1.2),
										CFrame = CFrame.new(p + Vector3.new(0, 25, 0)),
										Color = Color3.fromRGB(255, 250, 180),
									})
									Debris:AddItem(bolt, 0.15)
									deps.sound(r, "LightningLine")
									hitCircle(r, deps, p, 7, H.SMALL(), 40, 50)
								end)
							end
						end
						task.wait()
					end
					m:Destroy()
				end)
			end
		end,
	}

	-- 🌀 VOID HORROR: drags everyone in, BLINKS around the fight, and sweeps two tentacles you have to jump.
	KITS.Cosmic = {
		WalkSpeed = 10,
		Gap = { 1.4, 2.3 },
		Phase2Text = "🌀 The Void Horror is ENRAGED! Reality is tearing!",
		Attacks = {
			{
				Name = "GravityPull",
				Text = "🌀 GRAVITY PULL! Run AWAY from it!",
				Run = function(r, deps)
					local center = Vector3.new(r.Pos.X, ground(r), r.Pos.Z)
					local RAD = (r.Radius or 8) + 26
					local PULL = 3
					H.warnCircle(center, RAD, PULL * SC(r), Color3.fromRGB(170, 70, 255))
					anim(r, PULL + 0.8, function(k, t)
						local q = ramp(k, 0, 0.2) * (1 - ramp(k, 0.78, 0.85))
						return 2 * q, 0, 0, t * 3 * q, 0, 0.5 * q + 2 * bump(k, 0.78, 1)
					end, function(k, t)
						local q = ramp(k, 0, 0.2) * (1 - ramp(k, 0.78, 0.85))
						return {
							TentN = CFrame.Angles(R(-80) * q + R(10) * math.sin(t * 8), 0, R(-60) * q),
							TentP = CFrame.Angles(R(-80) * q - R(10) * math.sin(t * 8), 0, R(60) * q),
						}
					end)
					deps.sound(r, "Void")
					pull(r, deps, center, RAD + 30, PULL * SC(r), r.Phase2 and 26 or 22)
					if not r.KitLive() then
						return
					end
					deps.sound(r, "VoidBoom")
					deps.fx("Shake", 1.4, 0.5, center)
					H.boom(center, RAD, Color3.fromRGB(170, 70, 255))
					hitCircle(r, deps, center, RAD, H.BIG(), 80, 50)
					hold(r, 0.9)
				end,
			},
			{
				Name = "Blink",
				Text = "👁️ IT BLINKS! Watch where it lands!",
				Run = function(r, deps)
					for _ = 1, r.Phase2 and 3 or 2 do
						local root = someone(r)
						if not root then
							return
						end
						-- it lands right where you're standing (watch the purple circle)
						local spot = clampSpot(r, feet(r, root))
						local RAD = (r.Radius or 8) + 6
						H.warnCircle(spot, RAD, 1.1 * SC(r), Color3.fromRGB(170, 70, 255))
						anim(r, 1.1 + 0.7, function(k, t)
							local fade = ease(ramp(k, 0, 0.6))
							local back = bump(k, 0.62, 1)
							return -((r.Radius or 8) * 2 + 10) * fade * (1 - ramp(k, 0.6, 0.62)) + 3 * back,
								0,
								0,
								t * 6 * fade,
								0,
								0.8 * fade + 1.5 * back
						end, function(k)
							local q = bump(k, 0, 0.6) + bump(k, 0.62, 1)
							return {
								TentN = CFrame.Angles(R(-120) * q, 0, R(-30) * q),
								TentP = CFrame.Angles(R(-120) * q, 0, R(30) * q),
							}
						end)
						deps.sound(r, "VoidBlink")
						if not hold(r, 1.1 * 0.6) then
							return
						end
						H.boom(Vector3.new(r.Pos.X, ground(r), r.Pos.Z), (r.Radius or 8), Color3.fromRGB(120, 40, 200))
						blink(r, spot)
						if not hold(r, 1.1 * 0.4) then
							return
						end
						deps.sound(r, "VoidBoom")
						deps.fx("Shake", 1, 0.4, spot)
						H.boom(spot, RAD, Color3.fromRGB(200, 90, 255))
						hitCircle(r, deps, spot, RAD, H.BIG(), 80, 55)
						if not hold(r, 0.7) then
							return
						end
					end
					hold(r, 0.5)
				end,
			},
			{
				Name = "TentacleSweep",
				Text = "🐙 TENTACLE SWEEP! JUMP over them!",
				Run = function(r, deps)
					local root = someone(r)
					if not root then
						return
					end
					local base = dirOf(r, root)
					local turn = (rng:NextNumber() < 0.5 and 1 or -1) * R(200)
					local purple = Color3.fromRGB(150, 60, 230)
					warnFan(r, base, 0, turn, 60, 6, 1.1 * SC(r), purple)
					warnFan(r, -base, 0, turn, 60, 6, 1.1 * SC(r), purple)
					anim(r, 1.1 + 2.6, function(k, t)
						local q = ramp(k, 0, 0.3)
						return 1.2 * q, 0, 0, 0, 0, 0.3 * q * math.abs(math.sin(t * 6))
					end, function(k, t)
						local q = ramp(k, 0, 0.3) * (1 - ramp(k, 0.95, 1))
						return {
							TentN = CFrame.Angles(R(-90) * q, R(20) * math.sin(t * 4), R(-80) * q),
							TentP = CFrame.Angles(R(-90) * q, R(20) * math.sin(t * 4), R(80) * q),
						}
					end)
					if not hold(r, 1.1) then
						return
					end
					deps.sound(r, "TentacleSwoosh")
					local o = {
						Dir = base,
						A0 = 0,
						A1 = turn,
						Secs = 2.6 * SC(r),
						Len = 60,
						W = 5,
						H = 3,
						Color = purple,
						Dmg = H.SMALL(),
						GroundOnly = true,
					}
					local o2 = table.clone(o)
					o2.Dir = -base
					o2.Face = false
					task.spawn(sweep, r, deps, o2)
					sweep(r, deps, o)
					r.FaceAt = nil
					hold(r, 0.5)
				end,
			},
		},
		Phase2 = function(r, deps)
			enrage(r, deps, Color3.fromRGB(180, 80, 255), "VoidBoom")
		end,
	}

	-- 🐍 JUNGLE SERPENT: fast lunges, a coil that squeezes shut round you, and poison spit that leaves pools.
	KITS.Jungle = {
		WalkSpeed = 14,
		Gap = { 1.3, 2.2 },
		Phase2Text = "🐍 The Jungle Serpent is ENRAGED! Watch the venom!",
		Attacks = {
			{
				Name = "Lunge",
				Text = "🐍 LUNGE! Sidestep it!",
				Run = function(r, deps)
					for _ = 1, r.Phase2 and 3 or 2 do
						local root = someone(r)
						if not root then
							return
						end
						local dir = dirOf(r, root)
						r.FaceAt = r.Pos + dir * 10
						local from = H.edge(r, dir)
						local LEN, W = clipLen(from, dir, 55), 9
						local dur = anim(r, 1.0, function(k)
							local back = ease(ramp(k, 0, 0.6)) * (1 - ramp(k, 0.6, 0.68))
							local strike = bump(k, 0.6, 1)
							return 1.5 * back, -0.25 * back + 0.3 * strike, 0, 0, -4 * back + 12 * strike, 0.3 * strike
						end, function(k, t)
							local back = ease(ramp(k, 0, 0.6)) * (1 - ramp(k, 0.6, 0.68))
							local strike = bump(k, 0.6, 1)
							return {
								Head = CFrame.Angles(R(-35) * back + R(20) * strike, 0, 0),
								Tail = CFrame.Angles(0, R(40) * math.sin(t * 14) * back, 0),
							}
						end)
						H.warnRect(from, dir, LEN, W, dur * 0.6, Color3.fromRGB(110, 255, 60))
						deps.sound(r, "SerpentHiss")
						if not hold(r, 1.0 * 0.6) then
							return
						end
						deps.sound(r, "SerpentBite")
						slab(from, dir, LEN, W * 0.7, 3, Color3.fromRGB(90, 200, 60), nil, 0.3)
						hitLane(r, deps, from, dir, LEN, W, H.BIG(), 70)
						if not hold(r, 0.6) then
							return
						end
					end
					r.FaceAt = nil
					hold(r, 0.3)
				end,
			},
			{
				Name = "CoilTrap",
				Text = "➰ COIL TRAP! Get OUT before it squeezes!",
				Run = function(r, deps)
					local centers = {}
					for _, plr in ipairs(liveRaiders(r)) do
						local root = rootOf(plr)
						if root and #centers < 4 then
							table.insert(centers, feet(r, root))
						end
					end
					centers = notSafe(centers, 16)
					if #centers == 0 then
						return
					end
					anim(r, 2.4, function(k, t)
						local q = bump(k, 0, 1)
						return 0.5 * q, 0, math.sin(t * 8) * 0.1 * q, t * 2 * q, 0, 0.3 * q
					end, function(k, t)
						local q = bump(k, 0, 1)
						return {
							Tail = CFrame.Angles(R(-30) * q, R(60) * math.sin(t * 6) * q, 0),
							Head = CFrame.Angles(R(-20) * q, 0, 0),
						}
					end)
					deps.sound(r, "SerpentHiss")
					local SEG, R0, R1, SQUEEZE = 20, 13, 2.5, 1.7 * SC(r)
					local rings = {}
					for _, c in ipairs(centers) do
						local segs = {}
						for i = 1, SEG do
							segs[i] = part({
								Name = "Coil",
								Size = Vector3.new(2.6, 3.2, 2),
								Color = i % 2 == 0 and Color3.fromRGB(70, 150, 50) or Color3.fromRGB(200, 220, 70),
								Material = Enum.Material.SmoothPlastic,
							})
						end
						table.insert(rings, { C = c, Segs = segs })
					end
					local t0 = os.clock()
					while os.clock() - t0 < SQUEEZE and r.KitLive() do
						local k = (os.clock() - t0) / SQUEEZE
						local rad = R0 + (R1 - R0) * ease(k) ^ 2
						for _, ring in ipairs(rings) do
							for i, sg in ipairs(ring.Segs) do
								local ang = i / SEG * math.pi * 2 + k * 3
								sg.Size = Vector3.new(2.6, 3.2, rad * math.pi * 2 / SEG + 0.5)
								sg.CFrame = CFrame.new(
									ring.C + Vector3.new(math.cos(ang) * rad, 1.6, math.sin(ang) * rad)
								) * CFrame.Angles(0, -ang, 0)
							end
						end
						task.wait()
					end
					if r.KitLive() then
						deps.sound(r, "CoilSqueeze")
						for _, ring in ipairs(rings) do
							H.boom(ring.C, 6, Color3.fromRGB(110, 200, 60))
							hitCircle(r, deps, ring.C, R1 + 4, H.BIG(), 60, 60)
						end
					end
					for _, ring in ipairs(rings) do
						for _, sg in ipairs(ring.Segs) do
							sg:Destroy()
						end
					end
					hold(r, 0.6)
				end,
			},
			{
				Name = "PoisonSpit",
				Text = "☠️ POISON SPIT! Stay out of the green!",
				Run = function(r, deps)
					local list = {}
					for _, plr in ipairs(liveRaiders(r)) do
						local root = rootOf(plr)
						if root then
							table.insert(list, feet(r, root))
							table.insert(
								list,
								feet(r, root) + Vector3.new(rng:NextNumber(-18, 18), 0, rng:NextNumber(-18, 18))
							)
						end
					end
					list = notSafe(list, 12)
					r.FaceAt = list[1]
					anim(r, 1.0, function(k)
						local back = ease(ramp(k, 0, 0.55)) * (1 - ramp(k, 0.55, 0.65))
						return 1 * back, -0.3 * back + 0.25 * bump(k, 0.55, 0.9), 0, 0, 0, 0
					end, function(k)
						local back = ease(ramp(k, 0, 0.55)) * (1 - ramp(k, 0.55, 0.65))
						return { Head = CFrame.Angles(R(-40) * back + R(25) * bump(k, 0.55, 0.95), 0, 0) }
					end)
					if not hold(r, 1.0 * 0.55) then
						return
					end
					deps.sound(r, "Spit")
					local mouth = r.Pos + Vector3.new(0, (r.Radius or 8) * 1.2, 0)
					local FLY = 1.0
					for _, p in ipairs(list) do
						H.warnCircle(p, 10, FLY, Color3.fromRGB(110, 255, 60))
						lob(mouth, p + Vector3.new(0, 1, 0), FLY, 20, {
							Name = "Venom",
							Shape = Enum.PartType.Ball,
							Size = Vector3.new(3, 3, 3),
							Color = Color3.fromRGB(110, 230, 40),
						})
					end
					if not hold(r, FLY) then
						return
					end
					deps.sound(r, "AcidHiss")
					for _, p in ipairs(list) do
						H.boom(p, 8, Color3.fromRGB(110, 230, 40))
						puddle(r, deps, p, 10, Color3.fromRGB(90, 230, 40), 5, 6)
					end
					r.FaceAt = nil
					hold(r, 0.6)
				end,
			},
		},
		Phase2 = function(r, deps)
			enrage(r, deps, Color3.fromRGB(110, 255, 60), "SerpentHiss")
		end,
	}

	-- 🐙 ABYSS KRAKEN: tentacle slams, a spray of ink, a tentacle that GRABS you - and at half health, a whirlpool.
	KITS.Abyss = {
		WalkSpeed = 9,
		Gap = { 1.5, 2.4 },
		Phase2Text = "🌊 The Kraken churns up a WHIRLPOOL!",
		Attacks = {
			{
				Name = "TentacleSlams",
				Text = "🐙 TENTACLE SLAMS! Sidestep the lines!",
				Run = function(r, deps)
					local root = someone(r)
					local dir0 = dirOf(r, root)
					for wave = 1, r.Phase2 and 3 or 2 do
						local lines = {}
						for k = 0, 3 do
							table.insert(
								lines,
								CFrame.Angles(0, k * math.pi / 2 + (wave - 1) * math.pi / 4, 0):VectorToWorldSpace(dir0)
							)
						end
						for _, d in ipairs(lines) do
							local from = H.edge(r, d)
							H.warnRect(from, d, clipLen(from, d, 95), 10, 1.2 * SC(r), Color3.fromRGB(60, 170, 255))
						end
						anim(r, 1.2 + 0.4, function(k)
							local up = ease(ramp(k, 0, 0.7)) * (1 - ramp(k, 0.72, 0.8))
							return 1.5 * up, -0.2 * up + 0.3 * bump(k, 0.72, 1), 0, 0, 0, 1 * bump(k, 0.72, 1)
						end, function(k)
							local up = ease(ramp(k, 0, 0.7)) * (1 - ramp(k, 0.72, 0.8))
							local slam = bump(k, 0.72, 1)
							return {
								ArmN = CFrame.Angles(R(-150) * up + R(30) * slam, 0, R(-20)),
								ArmP = CFrame.Angles(R(-150) * up + R(30) * slam, 0, R(20)),
								TentN = CFrame.Angles(R(-120) * up + R(40) * slam, 0, R(-30) * up),
								TentP = CFrame.Angles(R(-120) * up + R(40) * slam, 0, R(30) * up),
							}
						end)
						if not hold(r, 1.2) then
							return
						end
						deps.sound(r, "TentacleSlam")
						deps.sound(r, "WaveCrash")
						for _, d in ipairs(lines) do
							local from = H.edge(r, d)
							local L = clipLen(from, d, 95)
							slab(from, d, L, 8, 4, Color3.fromRGB(150, 60, 140), Enum.Material.SmoothPlastic, 0.6)
							hitLane(r, deps, from, d, L, 10, H.BIG(), 60)
						end
						deps.fx("Shake", 0.6, 0.4, r.Pos)
						if not hold(r, 0.5) then
							return
						end
					end
					hold(r, 0.4)
				end,
			},
			{
				Name = "InkSpray",
				Text = "🖤 INK SPRAY! Get out of the cone!",
				Run = function(r, deps)
					local root = someone(r)
					if not root then
						return
					end
					local dir = dirOf(r, root)
					r.FaceAt = r.Pos + dir * 10
					local from = H.edge(r, dir)
					local LEN, HALF = 65, R(32)
					warnCone(from, dir, LEN, HALF, 1.1 * SC(r), Color3.fromRGB(90, 60, 140))
					anim(r, 1.1 + 0.8, function(k)
						local puff = ease(ramp(k, 0, 0.58)) * (1 - ramp(k, 0.58, 0.65))
						return 1 * puff, -0.2 * puff + 0.25 * bump(k, 0.58, 1), 0, 0, 1.5 * bump(k, 0.58, 1), 0
					end, function(k)
						local puff = ease(ramp(k, 0, 0.58))
						return {
							TentN = CFrame.Angles(R(-60) * puff, 0, R(-50) * puff),
							TentP = CFrame.Angles(R(-60) * puff, 0, R(50) * puff),
						}
					end)
					if not hold(r, 1.1) then
						return
					end
					deps.sound(r, "InkSpray")
					for _ = 1, 10 do
						local d = CFrame.Angles(0, rng:NextNumber(-HALF, HALF), 0):VectorToWorldSpace(dir)
						local L = clipLen(from, d, LEN)
						local blob = part({
							Name = "Ink",
							Shape = Enum.PartType.Ball,
							Size = Vector3.new(5, 5, 5),
							CFrame = CFrame.new(from + Vector3.new(0, 3, 0)),
							Color = Color3.fromRGB(20, 15, 30),
							Material = Enum.Material.SmoothPlastic,
						})
						TweenService:Create(blob, TweenInfo.new(0.45), {
							CFrame = CFrame.new(from + d * L + Vector3.new(0, 2, 0)),
							Size = Vector3.new(14, 14, 14),
							Transparency = 1,
						}):Play()
						Debris:AddItem(blob, 0.5)
					end
					hitCone(r, deps, from, dir, LEN, HALF, H.SMALL(), 55)
					-- it leaves inky puddles where it sprayed
					for _ = 1, 3 do
						local d = CFrame.Angles(0, rng:NextNumber(-HALF, HALF), 0):VectorToWorldSpace(dir)
						local at = from + d * clipLen(from, d, rng:NextNumber(15, LEN - 8))
						puddle(r, deps, at, 8, Color3.fromRGB(25, 18, 40), 4, 5)
					end
					r.FaceAt = nil
					hold(r, 0.6)
				end,
			},
			{
				Name = "Grab",
				Text = "✋ GRAB! Don't stand in the tentacle's line!",
				Run = function(r, deps)
					-- it reaches for whoever is FURTHEST away
					local far, fd = nil, -1
					for _, plr in ipairs(liveRaiders(r)) do
						local root = rootOf(plr)
						if root then
							local d = flat(root.Position - r.Pos).Magnitude
							if d > fd then
								far, fd = root, d
							end
						end
					end
					if not far then
						return
					end
					local dir = dirOf(r, far)
					r.FaceAt = r.Pos + dir * 10
					local from = H.edge(r, dir)
					local LEN, W = clipLen(from, dir, 100), 6
					H.warnRect(from, dir, LEN, W, 1.0 * SC(r), Color3.fromRGB(60, 170, 255))
					anim(r, 1.0 + 1.2, function(k)
						local reach = bump(k, 0.45, 0.75)
						return 0.8 * bump(k, 0, 0.45), 0.3 * reach, 0, 0, 3 * reach, 0
					end, function(k)
						local back = bump(k, 0, 0.45)
						local reach = bump(k, 0.45, 0.75)
						local slam = bump(k, 0.75, 1)
						return {
							ArmP = CFrame.Angles(R(-160) * back - R(80) * reach + R(30) * slam, 0, R(20)),
							TentN = CFrame.Angles(R(-90) * reach, 0, 0),
							TentP = CFrame.Angles(R(-90) * reach, 0, 0),
						}
					end)
					if not hold(r, 1.0) then
						return
					end
					deps.sound(r, "TentacleSwoosh")
					slab(from, dir, LEN, 4, 3, Color3.fromRGB(150, 60, 140), Enum.Material.SmoothPlastic, 0.7)
					local grabbed = {}
					H.inRect(liveRaiders(r), from, dir, LEN, W, function(plr, root)
						grabbed[plr] = true
						-- reeled in toward it...
						deps.knock(plr, root.Position + flat(root.Position - r.Pos).Unit * 5, 95, 15)
					end)
					if not hold(r, 0.6) then
						return
					end
					-- ...and SLAMMED
					local front = H.edge(r, dir)
					deps.sound(r, "TentacleSlam")
					deps.fx("Shake", 1, 0.4, front)
					H.boom(front, 12, Color3.fromRGB(80, 160, 255))
					for plr in pairs(grabbed) do
						deps.hurt(plr, H.BIG())
						local root = rootOf(plr)
						if root then
							deps.knock(plr, r.Pos, 70, 60)
						end
					end
					hitCircle(r, deps, front, 12, H.SMALL(), 50, 50)
					r.FaceAt = nil
					hold(r, 0.6)
				end,
			},
			{
				Name = "Whirlpool",
				Text = "🌊 WHIRLPOOL! Swim AGAINST the pull!",
				Phase = 2,
				Run = function(r, deps)
					local c = Vector3.new(r.Pos.X, ground(r), r.Pos.Z)
					local REACH, CORE, SECS = (r.Radius or 8) + 50, (r.Radius or 8) + 10, 4 * SC(r)
					H.warnCircle(c, CORE, 1.0, Color3.fromRGB(40, 120, 255))
					deps.sound(r, "Whirlpool")
					anim(r, 1 + SECS, function(_, t)
						return 0.5, 0, 0, t * 2.5, 0, 0.3
					end, function(_, t)
						return {
							TentN = CFrame.Angles(R(-70), R(30) * math.sin(t * 5), R(-60)),
							TentP = CFrame.Angles(R(-70), R(30) * math.sin(t * 5), R(60)),
							ArmN = CFrame.Angles(R(-40), 0, R(-70)),
							ArmP = CFrame.Angles(R(-40), 0, R(70)),
						}
					end)
					-- swirling water rings
					local SEG, segs = 30, {}
					for i = 1, SEG do
						segs[i] = part({
							Name = "Whirl",
							Size = Vector3.new(1.4, 0.6, 4),
							Color = i % 2 == 0 and Color3.fromRGB(60, 150, 255) or Color3.fromRGB(180, 230, 255),
							Transparency = 0.2,
						})
					end
					local t0 = os.clock()
					local spin = task.spawn(function()
						while r.KitLive() do
							local tt = os.clock() - t0
							for i, sg in ipairs(segs) do
								local frac = i / SEG
								local rad = CORE * 0.6 + (REACH - CORE * 0.6) * ((frac * 3 + tt * 0.4) % 1)
								local ang = frac * math.pi * 6 + tt * 2.4
								local at = c + Vector3.new(math.cos(ang) * rad, 0.5, math.sin(ang) * rad)
								sg.CFrame = CFrame.new(at) * CFrame.Angles(0, -ang, 0)
								sg.Transparency = inSafe(at, 1) and 1 or 0.2
							end
							task.wait()
						end
					end)
					if not hold(r, 1.0) then
						task.cancel(spin)
						for _, sg in ipairs(segs) do
							sg:Destroy()
						end
						return
					end
					local hurtAt = 0
					local t1 = os.clock()
					while os.clock() - t1 < SECS and r.KitLive() do
						pull(r, deps, c, REACH, 0.35, 20)
						if os.clock() - hurtAt > 0.5 then
							hurtAt = os.clock()
							H.inCircle(liveRaiders(r), c, CORE, function(plr)
								deps.hurt(plr, math.ceil(H.SMALL() * 0.4))
							end)
						end
					end
					task.cancel(spin)
					for _, sg in ipairs(segs) do
						sg:Destroy()
					end
					hold(r, 0.6)
				end,
			},
		},
		Phase2 = function(r, deps)
			enrage(r, deps, Color3.fromRGB(60, 200, 255), "WaveCrash")
		end,
	}

	-- 🍪 GINGERBREAD GIANT: bouncy belly flops, gumdrop bombs, and it curls up into a rolling candy wheel.
	KITS.Candy =
		{
			WalkSpeed = 11,
			Gap = { 1.4, 2.3 },
			Phase2Text = "🍪 The Gingerbread Giant is ENRAGED! Extra bouncy!",
			Attacks = {
				{
					Name = "BellyFlop",
					Text = "🍪 BELLY FLOP! Get out from under it!",
					Run = function(r, deps)
						for _ = 1, r.Phase2 and 3 or 2 do -- it BOUNCES from one of you to the next
							local root = someone(r)
							if not root then
								return
							end
							local land = clampSpot(r, feet(r, root))
							local RAD = (r.Radius or 8) + 9
							local CROUCH, AIR, DOWN = 0.55, 0.85, 0.7
							local total = CROUCH + AIR + DOWN
							local a, b = CROUCH / total, (CROUCH + AIR) / total
							r.FaceAt = land
							H.warnCircle(land, RAD, (CROUCH + AIR) * SC(r), Color3.fromRGB(255, 90, 200))
							anim(r, total, function(k)
								local crouch = bump(k, 0, a + 0.02)
								local air = bump(k, a, b)
								local flat2 = ramp(k, a + (b - a) * 0.5, b) * (1 - ramp(k, b + 0.12, 1))
								return -1.2 * crouch + 24 * air, 1.45 * flat2, 0, 0, 0, 1.2 * bump(k, b, b + 0.15)
							end, function(k)
								local spread = bump(k, a, 1)
								return {
									ArmN = CFrame.Angles(R(-90) * spread, 0, R(-70) * spread),
									ArmP = CFrame.Angles(R(-90) * spread, 0, R(70) * spread),
									LegN = CFrame.Angles(R(30) * spread, 0, R(-20) * spread),
									LegP = CFrame.Angles(R(30) * spread, 0, R(20) * spread),
								}
							end)
							if not hold(r, CROUCH) then
								return
							end
							deps.sound(r, "Boing")
							local dist = flat(land - r.Pos).Magnitude
							walkTo(r, land, math.max(dist / (AIR * SC(r)), 1))
							if not hold(r, AIR) then
								return
							end
							r.Walk = nil
							deps.sound(r, "Flop")
							deps.sound(r, "CookieCrunch")
							deps.fx("Shake", 1.2, 0.5, land)
							-- sprinkles fly everywhere
							for _ = 1, 10 do
								local s = part({
									Name = "Sprinkle",
									Size = Vector3.new(0.5, 0.5, 2),
									CFrame = CFrame.new(land + Vector3.new(0, 2, 0)),
									Color = Color3.fromHSV(rng:NextNumber(), 0.7, 1),
									Material = Enum.Material.SmoothPlastic,
								})
								local to = land
									+ Vector3.new(
										rng:NextNumber(-RAD, RAD),
										rng:NextNumber(4, 10),
										rng:NextNumber(-RAD, RAD)
									)
								TweenService:Create(s, TweenInfo.new(0.5), {
									CFrame = CFrame.new(to)
										* CFrame.Angles(rng:NextNumber(0, 6), rng:NextNumber(0, 6), 0),
									Transparency = 1,
								}):Play()
								Debris:AddItem(s, 0.55)
							end
							H.boom(land, RAD, Color3.fromRGB(200, 130, 70))
							hitCircle(r, deps, land, RAD, H.BIG(), 75, 60)
							if not hold(r, DOWN + 0.2) then
								return
							end
						end
						r.FaceAt = nil
						hold(r, 0.5)
					end,
				},
				{
					Name = "GumdropBombs",
					Text = "💣 GUMDROP BOMBS! Get away before they pop!",
					Run = function(r, deps)
						local list = {}
						for _, plr in ipairs(liveRaiders(r)) do
							local root = rootOf(plr)
							if root then
								table.insert(
									list,
									feet(r, root) + Vector3.new(rng:NextNumber(-6, 6), 0, rng:NextNumber(-6, 6))
								)
								table.insert(
									list,
									feet(r, root) + Vector3.new(rng:NextNumber(-20, 20), 0, rng:NextNumber(-20, 20))
								)
							end
						end
						list = notSafe(list, 15)
						anim(r, 1.0, function(k)
							local wind = ease(ramp(k, 0, 0.55)) * (1 - ramp(k, 0.55, 0.7))
							return 0.8 * wind, -0.25 * wind + 0.2 * bump(k, 0.55, 0.9), 0, 0, 0, 0
						end, function(k)
							local wind = ease(ramp(k, 0, 0.55)) * (1 - ramp(k, 0.55, 0.7))
							local toss = bump(k, 0.55, 0.95)
							return {
								ArmN = CFrame.Angles(R(-170) * wind - R(40) * toss, 0, R(-15)),
								ArmP = CFrame.Angles(R(-170) * wind - R(40) * toss, 0, R(15)),
							}
						end)
						if not hold(r, 1.0 * 0.55) then
							return
						end
						local hands = r.Pos + Vector3.new(0, (r.Radius or 8) * 1.8, 0)
						local FLY = 0.8
						local colors = {
							Color3.fromRGB(255, 80, 160),
							Color3.fromRGB(80, 220, 120),
							Color3.fromRGB(255, 200, 60),
							Color3.fromRGB(120, 160, 255),
						}
						for i, p in ipairs(list) do
							lob(hands, p + Vector3.new(0, 2, 0), FLY, 22, {
								Name = "Gumdrop",
								Shape = Enum.PartType.Ball,
								Size = Vector3.new(4, 4, 4),
								Color = colors[(i - 1) % #colors + 1],
								Material = Enum.Material.SmoothPlastic,
							})
						end
						if not hold(r, FLY) then
							return
						end
						deps.sound(r, "CandyBounce")
						local made = {}
						for i, p in ipairs(list) do
							H.warnCircle(p, 14, 2.0, Color3.fromRGB(255, 90, 200))
							table.insert(
								made,
								part({
									Name = "Gumdrop",
									Shape = Enum.PartType.Ball,
									Size = Vector3.new(4, 4, 4),
									CFrame = CFrame.new(p + Vector3.new(0, 2, 0)),
									Color = colors[(i - 1) % #colors + 1],
									Material = Enum.Material.SmoothPlastic,
								})
							)
						end
						for i = 1, 8 do -- they blink faster and faster
							for _, b in ipairs(made) do
								b.Material = i % 2 == 0 and Enum.Material.Neon or Enum.Material.SmoothPlastic
							end
							task.wait(0.27 - i * 0.015)
						end
						for _, b in ipairs(made) do
							b:Destroy()
						end
						if not r.KitLive() then
							return
						end
						deps.sound(r, "GumdropPop")
						for _, p in ipairs(list) do
							H.boom(p, 14, Color3.fromRGB(255, 120, 200))
							hitCircle(r, deps, p, 14, H.SMALL(), 70, 50)
						end
						hold(r, 0.5)
					end,
				},
				{
					Name = "CandyWheel",
					Text = "🍭 CANDY WHEEL! Get out of its path!",
					Run = function(r, deps)
						local root = someone(r)
						if not root then
							return
						end
						local dir = dirOf(r, root)
						r.FaceAt = r.Pos + dir * 10
						local to = clampSpot(r, r.Pos + dir * 90)
						local len = flat(to - r.Pos).Magnitude
						local W = (r.Radius or 8) * 1.5
						H.warnRect(
							Vector3.new(r.Pos.X, ground(r), r.Pos.Z),
							dir,
							len + (r.Radius or 8),
							W,
							1.1 * SC(r),
							Color3.fromRGB(255, 90, 200)
						)
						-- it curls up into a ball...
						anim(r, 1.1, function(k)
							local curl = ease(k)
							return 2 * curl, 0.6 * curl, 0, 0, 0, 0.2 * curl
						end, function(k)
							local curl = ease(k)
							return {
								ArmN = CFrame.Angles(R(-120) * curl, 0, R(40) * curl),
								ArmP = CFrame.Angles(R(-120) * curl, 0, R(-40) * curl),
								LegN = CFrame.Angles(R(-100) * curl, 0, 0),
								LegP = CFrame.Angles(R(-100) * curl, 0, 0),
								Head = CFrame.Angles(R(40) * curl, 0, 0),
							}
						end)
						if not hold(r, 1.1) then
							return
						end
						-- ...and ROLLS
						deps.sound(r, "CandyRoll")
						local curled = {
							ArmN = CFrame.Angles(R(-120), 0, R(40)),
							ArmP = CFrame.Angles(R(-120), 0, R(-40)),
							LegN = CFrame.Angles(R(-100), 0, 0),
							LegP = CFrame.Angles(R(-100), 0, 0),
							Head = CFrame.Angles(R(40), 0, 0),
						}
						anim(r, 4, function(_, t)
							return 2, 0.6 + t * 14, 0, 0, 0, 0.3
						end, function()
							return curled
						end)
						dash(r, deps, dir, len, 58, H.BIG(), 80)
						deps.sound(r, "Flop")
						anim(r, 0.7, function(k)
							local q = 1 - ease(k)
							return 2 * q, 0.6 * q, 0, 0, 0, 0.6 * bump(k, 0, 0.4)
						end, function(k)
							local q = 1 - ease(k)
							return {
								ArmN = CFrame.Angles(R(-120) * q, 0, R(40) * q),
								ArmP = CFrame.Angles(R(-120) * q, 0, R(-40) * q),
								LegN = CFrame.Angles(R(-100) * q, 0, 0),
								LegP = CFrame.Angles(R(-100) * q, 0, 0),
								Head = CFrame.Angles(R(40) * q, 0, 0),
							}
						end)
						r.FaceAt = nil
						hold(r, 0.9)
					end,
				},
			},
			Phase2 = function(r, deps)
				enrage(r, deps, Color3.fromRGB(255, 110, 200), "GingerRoar")
			end,
		}

	-- 💎 CRYSTAL GOLEM: spike trails that race at you, a laser that hunts you down, and crystal walls that box you in.
	KITS.Crystal = {
		WalkSpeed = 9,
		Gap = { 1.5, 2.5 },
		Phase2Text = "💎 The Crystal Golem is ENRAGED! It's blinding!",
		Attacks = {
			{
				Name = "SpikeTrail",
				Text = "💎 SPIKE TRAILS! Dodge SIDEWAYS!",
				Run = function(r, deps)
					anim(r, 1.2, function(k)
						local up = ease(ramp(k, 0, 0.55)) * (1 - ramp(k, 0.55, 0.62))
						return 1.5 * up, -0.2 * up + 0.35 * bump(k, 0.55, 1), 0, 0, 0, 1.2 * bump(k, 0.56, 0.9)
					end, function(k)
						local up = ease(ramp(k, 0, 0.55)) * (1 - ramp(k, 0.55, 0.62))
						local down = bump(k, 0.55, 1)
						return {
							ArmN = CFrame.Angles(R(-160) * up + R(40) * down, 0, R(-15)),
							ArmP = CFrame.Angles(R(-160) * up + R(40) * down, 0, R(15)),
							Head = CFrame.Angles(R(25) * down, 0, 0),
						}
					end)
					if not hold(r, 1.2 * 0.55) then
						return
					end
					deps.fx("Shake", 0.8, 0.3, r.Pos)
					deps.sound(r, "CrystalRise")
					-- one trail per raider (+1 in phase 2): it races out along the ground toward where you were
					local targets = {}
					for _, plr in ipairs(liveRaiders(r)) do
						table.insert(targets, rootOf(plr))
					end
					if r.Phase2 then
						table.insert(targets, someone(r))
					end
					for i, root in ipairs(targets) do
						local dir = dirOf(r, root)
						if i > #liveRaiders(r) then -- (the extra one goes off at an angle)
							dir = CFrame.Angles(0, R(rng:NextNumber() < 0.5 and -30 or 30), 0):VectorToWorldSpace(dir)
						end
						local from = H.edge(r, dir)
						local LEN = clipLen(from, dir, 85)
						task.spawn(function()
							for s = 0, LEN, 5 do
								if not r.KitLive() then
									return
								end
								local at = from + dir * s
								local glint = part({ -- a crack glows just ahead of each spike
									Name = "Glint",
									Size = Vector3.new(3.5, 0.2, 3.5),
									CFrame = CFrame.new(at + Vector3.new(0, 0.2, 0)),
									Color = Color3.fromRGB(160, 230, 255),
									Transparency = 0.3,
								})
								Debris:AddItem(glint, 0.3)
								task.delay(0.22, function()
									local h = rng:NextNumber(7, 11)
									local spike = part({
										Name = "Crystal",
										Size = Vector3.new(2.6, h, 2.6),
										CFrame = CFrame.new(at + Vector3.new(0, h / 2, 0)) * CFrame.Angles(
											rng:NextNumber(-0.25, 0.25),
											rng:NextNumber(0, 3),
											rng:NextNumber(-0.25, 0.25)
										),
										Color = Color3.fromRGB(150, 225, 255),
										Material = Enum.Material.Glass,
										Transparency = 0.2,
									})
									Debris:AddItem(spike, 1.2)
									hitCircle(r, deps, at, 3.5, H.SMALL(), 35, 55)
								end)
								if s % 20 == 0 then
									deps.sound(r, "GlassSmash")
								end
								task.wait(5 / 42)
							end
						end)
					end
					hold(r, 2.4)
				end,
			},
			{
				Name = "PrismLaser",
				Text = "🔷 PRISM LASER! Run - it follows you!",
				Run = function(r, deps)
					local root = someone(r)
					if not root then
						return
					end
					local aim = dirOf(r, root)
					r.FaceAt = r.Pos + aim * 10
					local from0 = H.edge(r, aim)
					H.warnRect(from0, aim, clipLen(from0, aim, 100), 5, 1.2 * SC(r), Color3.fromRGB(120, 200, 255))
					local SECS = 3 * SC(r)
					anim(r, 1.2 + SECS + 0.3, function(k, t)
						local charge = ramp(k, 0, 0.27)
						return 1 * charge, -0.15 * charge, 0, 0, 0, 0.2 * charge * math.abs(math.sin(t * 30))
					end, function(k)
						local q = ramp(k, 0, 0.27) * (1 - ramp(k, 0.95, 1))
						return {
							ArmN = CFrame.Angles(R(-80) * q, R(30) * q, 0),
							ArmP = CFrame.Angles(R(-80) * q, R(-30) * q, 0),
							Head = CFrame.Angles(R(10) * q, 0, 0),
						}
					end)
					deps.sound(r, "LaserHum")
					if not hold(r, 1.2) then
						return
					end
					deps.sound(r, "PrismZap")
					-- the beam turns toward its target, but only so fast: keep running round it
					local beam =
						part({ Name = "Laser", Size = Vector3.new(3, 3, 1), Color = Color3.fromRGB(140, 220, 255) })
					local core =
						part({ Name = "LaserCore", Size = Vector3.new(1.2, 1.2, 1), Color = Color3.new(1, 1, 1) })
					local lastHit = {}
					local t0 = os.clock()
					while os.clock() - t0 < SECS and r.KitLive() do
						root = root and root.Parent and root or someone(r)
						if root then
							local want = dirOf(r, root)
							local cur = math.atan2(aim.X, aim.Z)
							local tgt = math.atan2(want.X, want.Z)
							local diff = (tgt - cur + math.pi) % (math.pi * 2) - math.pi
							local step = math.clamp(diff, -R(r.Phase2 and 48 or 38) / 60, R(r.Phase2 and 48 or 38) / 60)
							aim = Vector3.new(math.sin(cur + step), 0, math.cos(cur + step))
						end
						r.FaceAt = r.Pos + aim * 10
						local from = H.edge(r, aim) + Vector3.new(0, 4, 0)
						local L = clipLen(from, aim, 100)
						beam.Size = Vector3.new(3, 3, math.max(L, 0.5))
						beam.CFrame = CFrame.lookAt(from, from + aim) * CFrame.new(0, 0, -L / 2)
						core.Size = Vector3.new(1.2, 1.2, math.max(L, 0.5))
						core.CFrame = beam.CFrame
						H.inRect(liveRaiders(r), from, aim, L, 5, function(plr)
							if os.clock() - (lastHit[plr] or 0) > 0.45 then
								lastHit[plr] = os.clock()
								deps.hurt(plr, math.ceil(H.SMALL() * 0.6))
								deps.knock(plr, from, 35, 25)
							end
						end)
						task.wait()
					end
					beam:Destroy()
					core:Destroy()
					r.FaceAt = nil
					hold(r, 0.5)
				end,
			},
			{
				Name = "CrystalWalls",
				Text = "💎 CRYSTAL WALLS! Find the GAP and get out!",
				Run = function(r, deps)
					local boxes = {}
					for _, plr in ipairs(liveRaiders(r)) do
						local root = rootOf(plr)
						if root and #boxes < 4 then
							table.insert(boxes, feet(r, root))
						end
					end
					boxes = notSafe(boxes, 22)
					if #boxes == 0 then
						return
					end
					anim(r, 1.0, function(k)
						local q = bump(k, 0, 1)
						return 1.2 * q, 0.25 * bump(k, 0.5, 1), 0, 0, 0, 1 * bump(k, 0.5, 0.9)
					end, function(k)
						local q = bump(k, 0, 1)
						return {
							ArmN = CFrame.Angles(R(-100) * q, 0, R(-60) * q),
							ArmP = CFrame.Angles(R(-100) * q, 0, R(60) * q),
						}
					end)
					if not hold(r, 0.5) then
						return
					end
					deps.sound(r, "CrystalRise")
					local HALF, HT, WARN = 11, 10, 2.2 * SC(r)
					local walls = {}
					for _, c in ipairs(boxes) do
						local gap = rng:NextInteger(1, 4) -- one side stays OPEN
						for side = 1, 4 do
							if side ~= gap then
								local ang = side * math.pi / 2
								local out = Vector3.new(math.cos(ang), 0, math.sin(ang))
								local w = part({
									Name = "CrystalWall",
									Size = Vector3.new(HALF * 2 + 2, 0.5, 1.6),
									CFrame = CFrame.lookAt(c + out * HALF, c + out * (HALF + 1)),
									Color = Color3.fromRGB(150, 225, 255),
									Material = Enum.Material.Glass,
									Transparency = 0.25,
								})
								w.CanCollide = true
								TweenService:Create(w, TweenInfo.new(0.25, Enum.EasingStyle.Back), {
									Size = Vector3.new(HALF * 2 + 2, HT, 1.6),
									CFrame = CFrame.lookAt(c + out * HALF, c + out * (HALF + 1))
										+ Vector3.new(0, HT / 2, 0),
								}):Play()
								table.insert(walls, w)
							end
						end
						H.warnCircle(c, HALF - 1, WARN, Color3.fromRGB(120, 200, 255))
					end
					task.wait(WARN)
					if r.KitLive() then
						deps.sound(r, "CrystalShatter")
						deps.fx("Shake", 0.8, 0.3, r.Pos)
						for _, c in ipairs(boxes) do
							H.boom(c, HALF, Color3.fromRGB(170, 235, 255))
							hitCircle(r, deps, c, HALF - 1, H.BIG(), 60, 55)
						end
					end
					for _, w in ipairs(walls) do -- the walls shatter
						w.CanCollide = false
						TweenService:Create(w, TweenInfo.new(0.35), { Transparency = 1, Size = w.Size * 1.2 }):Play()
						Debris:AddItem(w, 0.4)
					end
					hold(r, 0.6)
				end,
			},
		},
		Phase2 = function(r, deps)
			enrage(r, deps, Color3.fromRGB(130, 220, 255), "CrystalRoar")
		end,
	}

	-- ☢️ WASTELAND MUTANT: a battering-ram charge, toxic barrels, and a sludge pound that sends slime waves out.
	KITS.Wasteland = {
		WalkSpeed = 11,
		Gap = { 1.4, 2.3 },
		Phase2Text = "☢️ The Wasteland Mutant is ENRAGED! It's glowing!",
		Attacks = {
			{
				Name = "Charge",
				Text = "☢️ CHARGE! Get off the line!",
				Run = function(r, deps)
					for _ = 1, r.Phase2 and 2 or 1 do
						local root = someone(r)
						if not root then
							return
						end
						local dir = dirOf(r, root)
						r.FaceAt = r.Pos + dir * 10
						local to = clampSpot(r, r.Pos + dir * 85)
						local len = flat(to - r.Pos).Magnitude
						local W = (r.Radius or 8) * 1.3
						H.warnRect(
							Vector3.new(r.Pos.X, ground(r), r.Pos.Z),
							dir,
							len + (r.Radius or 8),
							W,
							1.3 * SC(r),
							Color3.fromRGB(150, 255, 60)
						)
						anim(r, 1.3, function(k, t)
							local low = ease(ramp(k, 0, 0.8))
							return -1 * low, 0.45 * low, 0, 0, -2 * low, 0.3 * low * math.abs(math.sin(t * 20))
						end, function(k, t)
							local low = ease(ramp(k, 0, 0.8))
							return {
								Head = CFrame.Angles(R(30) * low, 0, 0),
								ArmN = CFrame.Angles(R(30) * low, 0, R(-30) * low),
								ArmP = CFrame.Angles(R(30) * low, 0, R(30) * low),
								LegN = CFrame.Angles(R(-25) * low * math.max(0, math.sin(t * 12)), 0, 0),
							}
						end)
						deps.sound(r, "MutantRoar")
						if not hold(r, 1.3) then
							return
						end
						deps.sound(r, "MutantCharge")
						anim(r, 3, function(_, t)
							return math.abs(math.sin(t * 14)) * 1.2, 0.45, 0, 0, 0, 0.4
						end, function(_, t)
							return {
								Head = CFrame.Angles(R(30), 0, 0),
								ArmN = CFrame.Angles(R(-40) + R(40) * math.sin(t * 14), 0, R(-20)),
								ArmP = CFrame.Angles(R(-40) - R(40) * math.sin(t * 14), 0, R(20)),
							}
						end)
						dash(r, deps, dir, len, 75, H.BIG(), 85)
						deps.sound(r, "GolemStomp")
						deps.fx("Shake", 1, 0.4, r.Pos)
						H.boom(H.edge(r, dir), 10, Color3.fromRGB(150, 140, 110))
						anim(r, 0.6, function(k)
							return 0, 0.45 * (1 - ease(k)) - 0.2 * bump(k, 0, 0.5), 0, 0, 0, 0.8 * bump(k, 0, 0.4)
						end, function()
							return {}
						end)
						if not hold(r, 0.8) then
							return
						end
					end
					r.FaceAt = nil
					hold(r, 0.3)
				end,
			},
			{
				Name = "BarrelThrow",
				Text = "🛢️ TOXIC BARREL! Get away from where it lands!",
				Run = function(r, deps)
					for _ = 1, r.Phase2 and 2 or 1 do
						local root = someone(r)
						if not root then
							return
						end
						local at = feet(r, root) + flat(root.AssemblyLinearVelocity) * 0.5
						if inSafe(at, 16) then
							at = clampSpot(r, at)
						end
						r.FaceAt = at
						local hand = r.Pos + Vector3.new(0, (r.Radius or 8) * 2.1, 0)
						local barrel = part({ -- it lifts a barrel over its head
							Name = "Barrel",
							Shape = Enum.PartType.Cylinder,
							Size = Vector3.new(5, 4, 4),
							CFrame = CFrame.new(hand),
							Color = Color3.fromRGB(70, 130, 40),
							Material = Enum.Material.Metal,
						})
						anim(r, 1.2, function(k)
							local lift = ease(ramp(k, 0, 0.6)) * (1 - ramp(k, 0.6, 0.72))
							return 1 * lift, -0.3 * lift + 0.3 * bump(k, 0.6, 0.95), 0, 0, 1.5 * bump(k, 0.6, 0.9), 0
						end, function(k)
							local lift = ease(ramp(k, 0, 0.6)) * (1 - ramp(k, 0.6, 0.72))
							local toss = bump(k, 0.6, 0.95)
							return {
								ArmN = CFrame.Angles(R(-175) * lift - R(50) * toss, 0, R(-10)),
								ArmP = CFrame.Angles(R(-175) * lift - R(50) * toss, 0, R(10)),
							}
						end)
						if not hold(r, 1.2 * 0.6) then
							barrel:Destroy()
							return
						end
						barrel:Destroy()
						deps.sound(r, "BoulderThrow")
						local FLY = 1.0
						H.warnCircle(at, 13, FLY + 0.5, Color3.fromRGB(150, 255, 60))
						lob(hand, at + Vector3.new(0, 2, 0), FLY, 26, {
							Name = "Barrel",
							Shape = Enum.PartType.Cylinder,
							Size = Vector3.new(5, 4, 4),
							Color = Color3.fromRGB(70, 130, 40),
							Material = Enum.Material.Metal,
						})
						if not hold(r, FLY) then
							return
						end
						deps.sound(r, "BarrelClang")
						local landed = part({
							Name = "Barrel",
							Shape = Enum.PartType.Cylinder,
							Size = Vector3.new(5, 4, 4),
							CFrame = CFrame.new(at + Vector3.new(0, 2, 0)) * CFrame.Angles(0, rng:NextNumber(0, 3), 0),
							Color = Color3.fromRGB(110, 200, 50),
							Material = Enum.Material.Neon,
						})
						task.wait(0.5)
						landed:Destroy()
						if not r.KitLive() then
							return
						end
						deps.sound(r, "BarrelBoom")
						deps.fx("Shake", 1, 0.4, at)
						H.boom(at, 13, Color3.fromRGB(150, 255, 60))
						hitCircle(r, deps, at, 13, H.BIG(), 75, 55)
						puddle(r, deps, at, 9, Color3.fromRGB(120, 230, 40), 5, 6)
						if not hold(r, 0.4) then
							return
						end
					end
					r.FaceAt = nil
					hold(r, 0.5)
				end,
			},
			{
				Name = "SludgePound",
				Text = "☢️ SLUDGE POUND! JUMP the slime waves!",
				Run = function(r, deps)
					local center = Vector3.new(r.Pos.X, ground(r), r.Pos.Z)
					local dur = anim(r, 1.5, function(k)
						local up = ease(ramp(k, 0, 0.5)) * (1 - ramp(k, 0.5, 0.58))
						return 2 * up - 1 * bump(k, 0.55, 0.85),
							-0.25 * up + 0.35 * bump(k, 0.55, 0.9),
							0,
							0,
							0,
							1.4 * bump(k, 0.55, 0.85)
					end, function(k)
						local up = ease(ramp(k, 0, 0.5)) * (1 - ramp(k, 0.5, 0.58))
						local down = bump(k, 0.52, 1)
						return {
							ArmN = CFrame.Angles(R(-170) * up + R(30) * down, 0, R(-10)),
							ArmP = CFrame.Angles(R(-170) * up + R(30) * down, 0, R(10)),
							Head = CFrame.Angles(R(-25) * up + R(20) * down, 0, 0),
						}
					end)
					H.warnCircle(center, (r.Radius or 8) + 8, dur * 0.55, Color3.fromRGB(150, 255, 60))
					if not hold(r, 1.5 * 0.55) then
						return
					end
					deps.sound(r, "GolemPound")
					deps.sound(r, "SludgeSplash")
					deps.fx("Shake", 1.2, 0.5, center)
					H.boom(center, (r.Radius or 8) + 8, Color3.fromRGB(120, 230, 40))
					for i = 1, r.Phase2 and 3 or 2 do
						task.spawn(
							shockRing,
							r,
							center,
							(r.Radius or 8) * 0.7,
							80,
							40,
							Color3.fromRGB(130, 240, 50),
							H.SMALL(),
							deps
						)
						if i == 1 then -- sludge splashes down round it
							for _ = 1, 4 do
								local ang = rng:NextNumber(0, math.pi * 2)
								local at = center
									+ Vector3.new(math.cos(ang), 0, math.sin(ang))
										* rng:NextNumber((r.Radius or 8) + 15, 60)
								puddle(r, deps, at, 7, Color3.fromRGB(120, 230, 40), 5, 5)
							end
						end
						if not hold(r, 0.6) then
							return
						end
					end
					hold(r, 0.6)
				end,
			},
		},
		Phase2 = function(r, deps)
			enrage(r, deps, Color3.fromRGB(150, 255, 60), "MutantRoar")
		end,
	}

	-- 👑 SHADOW KING: a scythe sweep to jump, shadow hands from below, dark orbs - and at half health it
	-- summons THE REAPER, who hunts the raiders down for the rest of the fight (owner: "just do the reaper")
	local function summonReaper(r, deps)
		local tmpl = ReplicatedStorage:FindFirstChild("V17Assets")
			and ReplicatedStorage.V17Assets:FindFirstChild("Disasters")
			and ReplicatedStorage.V17Assets.Disasters:FindFirstChild("Shadow")
		if not tmpl then
			return
		end
		local m = tmpl:Clone()
		m.Name = "Reaper"
		local root = m.PrimaryPart or m:FindFirstChild("Root")
		if not root then
			m:Destroy()
			return
		end
		-- every part's place on the Root; parts named Spin whirl round (like the chase does)
		local list = {}
		for _, d in ipairs(m:GetDescendants()) do
			if d:IsA("BasePart") then
				d.Anchored, d.CanCollide, d.CanQuery, d.CanTouch = true, false, false, false
				if d ~= root then
					table.insert(list, {
						Part = d,
						Rel = root.CFrame:ToObjectSpace(d.CFrame),
						Spin = string.sub(d.Name, 1, 4) == "Spin",
					})
				end
			elseif d:IsA("LuaSourceContainer") then
				d:Destroy()
			end
		end
		local bcf, bsz = m:GetBoundingBox()
		local lift = root.Position.Y - (bcf.Position.Y - bsz.Y / 2) + 1 -- (its hem floats just off the ground)
		local hl = Instance.new("Highlight")
		hl.FillColor = Color3.fromRGB(150, 40, 220)
		hl.FillTransparency = 0.85
		hl.OutlineColor = Color3.fromRGB(220, 120, 255)
		hl.DepthMode = Enum.HighlightDepthMode.Occluded
		hl.Parent = m
		-- it rises out of the ground beside the King
		local side = rng:NextNumber() < 0.5 and -1 or 1
		local pos = clampSpot(r, r.Pos + Vector3.new(side * ((r.Radius or 8) + 30), 0, -10))
		H.warnCircle(pos, 16, 1.2, Color3.fromRGB(200, 60, 255))
		deps.sound(r, "ReaperSummon")
		local function place(cf, spinA)
			local parts, cfs = { root }, { cf }
			for _, x in ipairs(list) do
				table.insert(parts, x.Part)
				if x.Spin then
					table.insert(
						cfs,
						cf * CFrame.new(x.Rel.Position) * CFrame.Angles(0, spinA, 0) * (x.Rel - x.Rel.Position)
					)
				else
					table.insert(cfs, cf * x.Rel)
				end
			end
			workspace:BulkMoveTo(parts, cfs, Enum.BulkMoveMode.FireCFrameChanged)
		end
		place(CFrame.new(pos + Vector3.new(0, lift - bsz.Y, 0)), 0)
		m.Parent = H.folder()
		task.spawn(function()
			-- rising up
			local t0 = os.clock()
			while os.clock() - t0 < 1.2 and r.KitLive() do
				local k = ease((os.clock() - t0) / 1.2)
				place(CFrame.new(pos + Vector3.new(0, lift - bsz.Y * (1 - k), 0)), (os.clock() - t0) * 4)
				task.wait()
			end
			H.boom(pos, 16, Color3.fromRGB(120, 30, 200))
			deps.fx("Shake", 1, 0.5, pos)
			-- then it HUNTS the raiders down for the rest of the fight
			local face = Vector3.new(0, 0, 1)
			local spinA = 0
			local swingAt = os.clock() + 1.5
			local REACH = 14
			while r.KitLive() and m.Parent do
				spinA += (1 / 60) * 4
				local target = H.nearestRaider({ Pos = pos }, liveRaiders(r))
				if target then
					local d = flat(target.Position - pos)
					if d.Magnitude > REACH * 0.6 then
						pos += d.Unit * math.min(d.Magnitude - REACH * 0.6, 20 / 60)
					end
					pos = clampSpot(r, pos) -- (inside the stage, never near the safe zone)
					if d.Magnitude > 0.5 then
						face = face:Lerp(d.Unit, 0.08)
					end
					-- its scythe: a swing whenever it catches up with you
					if d.Magnitude < REACH * 1.6 and os.clock() > swingAt then
						swingAt = os.clock() + 2
						local at = Vector3.new(target.Position.X, ground(r), target.Position.Z)
						if not inSafe(at, REACH) then
							H.warnCircle(at, REACH, 0.7, Color3.fromRGB(200, 60, 255))
							task.delay(0.7, function()
								if not r.KitLive() then
									return
								end
								deps.sound(r, "ScytheSwoosh")
								H.boom(at, REACH, Color3.fromRGB(150, 40, 220))
								hitCircle(r, deps, at, REACH, H.SMALL(), 60, 45)
							end)
						end
					end
				end
				local bob = math.sin(os.clock() * 2.2) * 1.5
				local look = face.Magnitude > 0.1 and face.Unit or Vector3.new(0, 0, 1)
				place(CFrame.lookAt(pos, pos + look) + Vector3.new(0, lift + bob, 0), spinA)
				task.wait()
			end
			m:Destroy()
		end)
	end
	KITS.Shadow = {
		WalkSpeed = 8,
		Gap = { 1.5, 2.5 },
		Phase2Text = "💀 The Shadow King summons THE REAPER!",
		Attacks = {
			{
				Name = "ScytheSweep",
				Text = "🌙 SCYTHE SWEEP! JUMP over the blade!",
				Run = function(r, deps)
					local root = someone(r)
					if not root then
						return
					end
					local base = dirOf(r, root)
					local a0, a1 = R(-100), R(100)
					if rng:NextNumber() < 0.5 then
						a0, a1 = a1, a0
					end
					local LEN = 70
					warnFan(r, base, a0, a1, LEN, 6, 1.2 * SC(r), Color3.fromRGB(200, 60, 255))
					r.FaceAt = r.Pos + base * 10
					anim(r, 1.2 + 1.1, function(k)
						local wind = ease(ramp(k, 0, 0.5)) * (1 - ramp(k, 0.52, 0.6))
						return 1 * wind, -0.15 * wind + 0.2 * bump(k, 0.52, 0.95), 0, 0, 0, 0.4 * bump(k, 0.52, 0.9)
					end, function(k)
						local wind = ease(ramp(k, 0, 0.5)) * (1 - ramp(k, 0.52, 0.6))
						local swing = bump(k, 0.52, 1)
						return {
							ArmP = CFrame.Angles(R(-120) * wind - R(60) * swing, R(-60) * wind + R(90) * swing, R(20)),
							ArmN = CFrame.Angles(R(-30) * wind, 0, R(-30) * wind),
							Head = CFrame.Angles(R(-10) * wind, R(20) * wind, 0),
						}
					end)
					if not hold(r, 1.2) then
						return
					end
					deps.sound(r, "ScytheSwoosh")
					sweep(r, deps, {
						Dir = base,
						A0 = a0,
						A1 = a1,
						Secs = 1.0 * SC(r),
						Len = LEN,
						W = 5,
						H = 3,
						Color = Color3.fromRGB(120, 30, 180),
						Dmg = H.BIG(),
						GroundOnly = true,
						Face = false,
					})
					r.FaceAt = nil
					hold(r, 0.6)
				end,
			},
			{
				Name = "ShadowHands",
				Text = "✋ SHADOW HANDS! Keep moving!",
				Run = function(r, deps)
					for _ = 1, r.Phase2 and 3 or 2 do
						local list = {}
						for _, plr in ipairs(liveRaiders(r)) do
							local root = rootOf(plr)
							if root then
								table.insert(list, feet(r, root) + flat(root.AssemblyLinearVelocity) * 0.4)
							end
						end
						list = notSafe(list, 10)
						anim(r, 1.1, function(k)
							local q = bump(k, 0, 1)
							return -0.8 * q, 0.3 * q, 0, 0, 0, 0.3 * q
						end, function(k)
							local q = bump(k, 0, 1)
							return {
								ArmN = CFrame.Angles(R(40) * q, 0, R(-20) * q),
								ArmP = CFrame.Angles(R(40) * q, 0, R(20) * q),
								Head = CFrame.Angles(R(25) * q, 0, 0),
							}
						end)
						deps.sound(r, "Shadow")
						for _, p in ipairs(list) do
							H.warnCircle(p, 9, 1.1 * SC(r), Color3.fromRGB(200, 60, 255))
						end
						if not hold(r, 1.1) then
							return
						end
						deps.sound(r, "HandsGrab")
						for _, p in ipairs(list) do
							for f = -1, 1 do -- a clawed hand bursts up out of the ground
								local finger = part({
									Name = "ShadowHand",
									Size = Vector3.new(1.4, 0.5, 1.4),
									CFrame = CFrame.new(p + Vector3.new(f * 2, 0, 0)),
									Color = Color3.fromRGB(30, 10, 45),
									Material = Enum.Material.SmoothPlastic,
								})
								TweenService:Create(finger, TweenInfo.new(0.15, Enum.EasingStyle.Back), {
									Size = Vector3.new(1.4, 9 - math.abs(f) * 2, 1.4),
									CFrame = CFrame.new(p + Vector3.new(f * 2, (9 - math.abs(f) * 2) / 2, 0))
										* CFrame.Angles(0, 0, -f * 0.25),
								}):Play()
								Debris:AddItem(finger, 0.8)
							end
							hitCircle(r, deps, p, 9, H.SMALL(), 30, 60)
						end
						if not hold(r, 0.4) then
							return
						end
					end
					hold(r, 0.4)
				end,
			},
			{
				Name = "DarkOrbs",
				Text = "🔮 DARK ORBS! Get out of the circles!",
				Run = function(r, deps)
					local list = {}
					for _, plr in ipairs(liveRaiders(r)) do
						local root = rootOf(plr)
						if root then
							table.insert(list, feet(r, root))
							if r.Phase2 then
								table.insert(
									list,
									feet(r, root) + Vector3.new(rng:NextNumber(-16, 16), 0, rng:NextNumber(-16, 16))
								)
							end
						end
					end
					list = notSafe(list, 12)
					anim(r, 1.0 + 1.4, function(k)
						local q = bump(k, 0, 0.5)
						return 1.5 * q, -0.2 * q + 0.2 * bump(k, 0.42, 0.7), 0, 0, 0, 0.3 * q
					end, function(k)
						local q = bump(k, 0, 0.5)
						local push = bump(k, 0.42, 0.75)
						return {
							ArmN = CFrame.Angles(R(-150) * q - R(60) * push, 0, R(-30) * q),
							ArmP = CFrame.Angles(R(-150) * q - R(60) * push, 0, R(30) * q),
							Head = CFrame.Angles(R(-20) * q, 0, 0),
						}
					end)
					if not hold(r, 1.0) then
						return
					end
					deps.sound(r, "OrbLaunch")
					local from = Vector3.new(r.Pos.X, ground(r) + (r.Radius or 8) * 0.8, r.Pos.Z)
					local FLY = 1.4
					for _, p in ipairs(list) do
						H.warnCircle(p, 11, FLY * SC(r), Color3.fromRGB(255, 60, 200))
						lob(from, p + Vector3.new(0, 2, 0), FLY * SC(r), 30, {
							Name = "DarkOrb",
							Shape = Enum.PartType.Ball,
							Size = Vector3.new(5, 5, 5),
							Color = Color3.fromRGB(150, 40, 220),
						})
					end
					if not hold(r, FLY) then
						return
					end
					deps.sound(r, "OrbBoom")
					for _, p in ipairs(list) do
						H.boom(p, 11, Color3.fromRGB(200, 60, 255))
						hitCircle(r, deps, p, 11, H.SMALL(), 60, 45)
					end
					hold(r, 0.5)
				end,
			},
		},
		Phase2 = function(r, deps)
			enrage(r, deps, Color3.fromRGB(170, 60, 255), "Shadow")
			summonReaper(r, deps)
		end,
	}

	-- =================================================================== the brain
	function API.has(key)
		return KITS[key] ~= nil
	end
	-- (Studio test hooks)
	function API.names(key)
		local list = {}
		for _, atk in ipairs(KITS[key] and KITS[key].Attacks or {}) do
			table.insert(list, atk.Name)
		end
		return list
	end
	function API.force(r, name)
		for _, atk in ipairs(KITS[r.Stage.Key] and KITS[r.Stage.Key].Attacks or {}) do
			if atk.Name == name then
				r.KitBag = r.KitBag or {}
				r.KitBagPhase = r.Phase2
				table.insert(r.KitBag, atk)
				r.KitNext = 0
				return true
			end
		end
		return false
	end
	function API.tick(r, raiders, t, deps)
		local kit = KITS[r.Stage.Key]
		if not kit then
			return
		end
		r.KitRaiders = raiders
		r.KitLive = r.KitLive or deps.live
		if r.KitBusy or #raiders == 0 then
			return
		end
		r.KitNext = r.KitNext or (t + 2.5)
		-- PHASE 2 at half health (once)
		if not r.Phase2 and r.HP < r.Max * 0.5 and kit.Phase2 then
			r.Phase2 = true
			r.KitBusy = true
			r.Walk = nil
			for _, plr in ipairs(raiders) do
				deps.notify(plr, kit.Phase2Text, "legendary")
			end
			task.spawn(function()
				local ok, err = pcall(kit.Phase2, r, deps)
				if not ok then
					warn("[RaidKits] phase 2 " .. r.Stage.Key .. ": " .. tostring(err))
				end
				r.KitBusy = nil
				r.KitNext = os.clock() + 1
			end)
			return
		end
		if t < r.KitNext then
			-- between attacks: walk up to the fight if everyone is out of reach
			if not r.Walk then
				local near, nd = nil, math.huge
				for _, plr in ipairs(raiders) do
					local root = rootOf(plr)
					if root then
						local d = (flat(root.Position) - flat(r.Pos)).Magnitude - (r.Radius or 8)
						if d < nd then
							near, nd = root, d
						end
					end
				end
				if near and nd > 26 then
					local dir = flat(near.Position - r.Pos).Unit
					local step = math.min(nd - 14, 34)
					walkTo(r, r.Pos + dir * step, kit.WalkSpeed * (r.Phase2 and 1.35 or 1))
				end
			end
			return
		end
		-- an attack: a shuffled ROTATION - every attack it has comes up once before any repeats (a weighted
		-- roll could skip one for a whole fight), never the same one twice in a row across rounds
		local have = {}
		for _, a in ipairs(kit.Attacks) do
			if (a.Phase or 1) <= (r.Phase2 and 2 or 1) then
				table.insert(have, a)
			end
		end
		r.KitBag = r.KitBag or {}
		if #r.KitBag == 0 or r.KitBagPhase ~= r.Phase2 then
			r.KitBagPhase = r.Phase2
			r.KitBag = table.clone(have)
			for i2 = #r.KitBag, 2, -1 do
				local j2 = rng:NextInteger(1, i2)
				r.KitBag[i2], r.KitBag[j2] = r.KitBag[j2], r.KitBag[i2]
			end
			if #r.KitBag > 1 and r.KitBag[#r.KitBag].Name == r.KitLast then
				r.KitBag[1], r.KitBag[#r.KitBag] = r.KitBag[#r.KitBag], r.KitBag[1]
			end
		end
		local atk = table.remove(r.KitBag)
		r.KitLast = atk.Name
		r.KitBusy = true
		r.Walk = nil
		for _, plr in ipairs(raiders) do
			deps.notify(plr, atk.Text, "hint")
		end
		task.spawn(function()
			local ok, err = pcall(atk.Run, r, deps)
			if not ok then
				warn("[RaidKits] " .. r.Stage.Key .. " " .. atk.Name .. ": " .. tostring(err))
			end
			r.KitBusy = nil
			r.FaceAt = nil
			local gap = rng:NextNumber(kit.Gap[1], kit.Gap[2]) * (r.Phase2 and 0.65 or 1)
			r.KitNext = os.clock() + gap
		end)
	end

	return API
end
