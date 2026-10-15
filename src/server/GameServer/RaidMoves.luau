-- =====================================================================
--  RAID BOSS SPECIAL MOVES  (GameServer > RaidMoves)
--  Every raid boss has its OWN signature attack on top of its disaster strikes + ground slam, so each
--  raid is dodged differently. Every move warns first (red shapes on the ground that fill up), then hits.
--    Meadow  Rock Rain         Desert  Tail Stabs       Frozen    Frost Wave (jump it!)
--    Volcano Fire Breath       Storm   Lightning Grid   Cosmic    Gravity Pull
--    Jungle  Poison Pools      Abyss   Tentacle Slam    Candy     Candy Bombs
--    Crystal Spike Trail       Wasteland Charge         Shadow    Shadow Hands + Dark Orbs (both below 50%)
--  Raids calls API.run(r, raiders, deps). deps = { hurt(plr, dmg), knock(plr, fromPos, power, up), live() }
-- =====================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local Debris = game:GetService("Debris")
local Config = require(ReplicatedStorage:WaitForChild("Config"))

local RED = Color3.fromRGB(255, 40, 40)
local BIG = function()
	return Config.RaidSlamDamage
end
local SMALL = function()
	return Config.RaidStrikeDamage
end

return function(Ctx)
	local API = {}
	local rng = Random.new()

	local function rootOf(plr)
		return plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
	end
	local function folder()
		local f = workspace:FindFirstChild("RaidMoves")
		if not f then
			f = Instance.new("Folder")
			f.Name = "RaidMoves"
			f.Parent = workspace
		end
		return f
	end
	function API.clear()
		local f = workspace:FindFirstChild("RaidMoves")
		if f then
			f:ClearAllChildren()
		end
	end
	local function part(props)
		local p = Instance.new("Part")
		p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.CastShadow = true, false, false, false, false
		p.Material = Enum.Material.Neon
		for k, v in pairs(props) do
			(p :: any)[k] = v
		end
		p.Parent = folder()
		return p
	end
	local function flat(v)
		return Vector3.new(v.X, 0, v.Z)
	end

	-- ---------------------------------------------------------------- warnings (they fill up, then it hits)
	local function warnCircle(pos, radius, secs, color)
		local ring = part({
			Name = "Warning",
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(0.2, radius * 2, radius * 2),
			CFrame = CFrame.new(pos + Vector3.new(0, 0.25, 0)) * CFrame.Angles(0, 0, math.pi / 2),
			Color = color or RED,
			Transparency = 0.65,
		})
		local fill = part({
			Name = "WarningFill",
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(0.22, 0.5, 0.5),
			CFrame = ring.CFrame,
			Color = color or RED,
			Transparency = 0.3,
		})
		TweenService
			:Create(fill, TweenInfo.new(secs, Enum.EasingStyle.Linear), { Size = ring.Size + Vector3.new(0.02, 0, 0) })
			:Play()
		Debris:AddItem(ring, secs)
		Debris:AddItem(fill, secs)
	end
	local function warnRect(from, dir, length, width, secs, color)
		local cf = CFrame.lookAt(from, from + dir) * CFrame.new(0, 0.25, -length / 2)
		local box = part({
			Name = "Warning",
			Size = Vector3.new(width, 0.2, length),
			CFrame = cf,
			Color = color or RED,
			Transparency = 0.65,
		})
		local fill = part({
			Name = "WarningFill",
			Size = Vector3.new(width, 0.22, 0.5),
			CFrame = CFrame.lookAt(from, from + dir) * CFrame.new(0, 0.26, -0.25),
			Color = color or RED,
			Transparency = 0.3,
		})
		TweenService:Create(fill, TweenInfo.new(secs, Enum.EasingStyle.Linear), {
			Size = Vector3.new(width, 0.22, length),
			CFrame = cf + Vector3.new(0, 0.01, 0),
		}):Play()
		Debris:AddItem(box, secs)
		Debris:AddItem(fill, secs)
	end
	local function boom(pos, radius, color)
		local p = part({
			Shape = Enum.PartType.Ball,
			Size = Vector3.new(2, 2, 2),
			CFrame = CFrame.new(pos + Vector3.new(0, 1, 0)),
			Color = color or Color3.fromRGB(255, 140, 60),
			Transparency = 0.2,
		})
		TweenService
			:Create(
				p,
				TweenInfo.new(0.35),
				{ Size = Vector3.new(radius * 2, radius * 2, radius * 2), Transparency = 1 }
			)
			:Play()
		Debris:AddItem(p, 0.4)
	end

	-- ---------------------------------------------------------------- who gets hit
	local function inCircle(raiders, pos, radius, hit)
		for _, plr in ipairs(raiders) do
			local r = rootOf(plr)
			if r and (flat(r.Position) - flat(pos)).Magnitude <= radius then
				hit(plr, r)
			end
		end
	end
	local function inRect(raiders, from, dir, length, width, hit)
		local d = flat(dir).Unit
		local side = Vector3.new(-d.Z, 0, d.X)
		for _, plr in ipairs(raiders) do
			local r = rootOf(plr)
			if r then
				local rel = flat(r.Position) - flat(from)
				local along, across = rel:Dot(d), math.abs(rel:Dot(side))
				if along >= -2 and along <= length and across <= width / 2 then
					hit(plr, r)
				end
			end
		end
	end
	local function ground(r)
		return r.Pos.Y
	end
	local function nearestRaider(r, raiders)
		local best, bd = nil, math.huge
		for _, plr in ipairs(raiders) do
			local root = rootOf(plr)
			if root then
				local d = (flat(root.Position) - flat(r.Pos)).Magnitude
				if d < bd then
					best, bd = root, d
				end
			end
		end
		return best
	end
	local function spots(raiders, y)
		local list = {}
		for _, plr in ipairs(raiders) do
			local root = rootOf(plr)
			if root then
				table.insert(list, Vector3.new(root.Position.X, y, root.Position.Z))
			end
		end
		return list
	end
	local function edge(r, dir) -- a point on the boss's edge facing dir
		return Vector3.new(r.Pos.X, ground(r), r.Pos.Z) + flat(dir).Unit * (r.Radius or 8) * 0.6
	end

	-- ---------------------------------------------------------------- the moves
	local MOVES = {}
	local NAMES = {
		Meadow = "💥 ROCK RAIN! Get out of the red circles!",
		Desert = "🦂 TAIL STABS! Sidestep the lines!",
		Frozen = "🧊 FROST WAVE! JUMP over the ring!",
		Volcano = "🔥 FIRE BREATH! Get out of the cone!",
		Storm = "⚡ LIGHTNING GRID! Stand in the gaps!",
		Cosmic = "🌀 GRAVITY PULL! Run AWAY from it!",
		Jungle = "☠️ POISON POOLS! Stay out of the green!",
		Abyss = "🐙 TENTACLE SLAM! Sidestep the lines!",
		Candy = "💣 CANDY BOMBS! Get away from them!",
		Crystal = "💎 SPIKE TRAIL! Keep moving!",
		Wasteland = "☢️ CHARGE! Get off the line!",
		Shadow = "👑 SHADOW HANDS! Keep moving!",
	}

	MOVES.Meadow = function(r, raiders, deps)
		local y = ground(r)
		local list = {}
		for _, p in ipairs(spots(raiders, y)) do
			table.insert(list, p)
			table.insert(list, p + Vector3.new(rng:NextNumber(-14, 14), 0, rng:NextNumber(-14, 14)))
		end
		for _, p in ipairs(list) do
			warnCircle(p, 9, 1.5)
			-- a boulder falls onto it
			local rock = part({
				Shape = Enum.PartType.Ball,
				Size = Vector3.new(7, 7, 7),
				CFrame = CFrame.new(p + Vector3.new(0, 60, 0)),
				Color = Color3.fromRGB(120, 112, 100),
				Material = Enum.Material.Slate,
			})
			TweenService:Create(rock, TweenInfo.new(1.5, Enum.EasingStyle.Quad, Enum.EasingDirection.In), {
				CFrame = CFrame.new(p + Vector3.new(0, 3.5, 0)),
			}):Play()
			Debris:AddItem(rock, 1.7)
		end
		task.wait(1.5)
		if not deps.live() then
			return
		end
		for _, p in ipairs(list) do
			boom(p, 9, Color3.fromRGB(150, 140, 120))
			inCircle(raiders, p, 9, function(plr)
				deps.hurt(plr, SMALL())
				deps.knock(plr, p, 55, 40)
			end)
		end
	end

	MOVES.Desert = function(r, raiders, deps)
		for i = 1, 3 do
			local target = raiders[rng:NextInteger(1, #raiders)]
			local root = target and rootOf(target)
			if root then
				local dir = flat(root.Position - r.Pos)
				if dir.Magnitude < 1 then
					dir = Vector3.new(0, 0, 1)
				end
				local from = edge(r, dir)
				warnRect(from, dir, 90, 7, 0.9)
				task.delay(0.9, function()
					if deps.live() then
						inRect(raiders, from, dir, 90, 7, function(plr)
							deps.hurt(plr, SMALL())
							deps.knock(plr, from, 60, 35)
						end)
					end
				end)
			end
			task.wait(0.55)
		end
		task.wait(0.5)
	end

	MOVES.Frozen = function(r, raiders, deps)
		-- an ice ring grows out of the boss: anyone on the ground where it passes gets frozen + thrown
		local y = ground(r)
		local center = Vector3.new(r.Pos.X, y, r.Pos.Z)
		local r0, r1 = (r.Radius or 8) * 0.7, 85
		warnCircle(center, r1, 1.2, Color3.fromRGB(30, 110, 255)) -- (deep blue: light blue vanished on snow)
		task.wait(1.2)
		-- a real RING (glowing ice blocks round a circle), not a disc: you can see where to jump
		local SEG = 56
		local segs = {}
		for i = 1, SEG do
			segs[i] = part({
				Name = "FrostWave",
				Size = Vector3.new(2.5, 3.5, 2),
				Color = i % 2 == 0 and Color3.fromRGB(40, 150, 255) or Color3.fromRGB(150, 220, 255),
				Transparency = 0.1,
			})
		end
		local dur = 2.2
		local hitAlready = {}
		local t0 = os.clock()
		while os.clock() - t0 < dur and deps.live() do
			local rad = r0 + (r1 - r0) * (os.clock() - t0) / dur
			for i, sg in ipairs(segs) do
				local ang = i / SEG * math.pi * 2
				sg.Size = Vector3.new(2.5, 3.5, rad * math.pi * 2 / SEG + 0.4)
				sg.CFrame = CFrame.new(center + Vector3.new(math.cos(ang) * rad, 1.75, math.sin(ang) * rad))
					* CFrame.Angles(0, -ang, 0)
			end
			for _, plr in ipairs(raiders) do
				local root = rootOf(plr)
				local hum = root and root.Parent:FindFirstChildOfClass("Humanoid")
				if root and hum and not hitAlready[plr] then
					local d = (flat(root.Position) - flat(center)).Magnitude
					local airborne = hum.FloorMaterial == Enum.Material.Air
					if math.abs(d - rad) < 3 and not airborne then
						hitAlready[plr] = true
						deps.hurt(plr, BIG())
						deps.knock(plr, center, 70, 45)
					end
				end
			end
			task.wait()
		end
		for _, sg in ipairs(segs) do
			sg:Destroy()
		end
	end

	MOVES.Volcano = function(r, raiders, deps)
		local root = nearestRaider(r, raiders)
		local dir = root and flat(root.Position - r.Pos) or Vector3.new(0, 0, 1)
		if dir.Magnitude < 1 then
			dir = Vector3.new(0, 0, 1)
		end
		dir = dir.Unit
		local from = edge(r, dir)
		local LEN, HALF = 80, math.rad(26)
		for k = -2, 2 do -- the cone, drawn as 5 fanned strips
			local a = HALF * k / 2
			local d = CFrame.Angles(0, a, 0):VectorToWorldSpace(dir)
			warnRect(from, d, LEN, 7 + math.abs(k) * 2, 1.3, Color3.fromRGB(255, 120, 30))
		end
		task.wait(1.3)
		if not deps.live() then
			return
		end
		for i = 1, 6 do -- the fire itself
			local f = part({
				Shape = Enum.PartType.Ball,
				Size = Vector3.new(6, 6, 6),
				CFrame = CFrame.new(from + Vector3.new(0, 3, 0)),
				Color = i % 2 == 0 and Color3.fromRGB(255, 200, 40) or Color3.fromRGB(255, 90, 20),
				Transparency = 0.15,
			})
			local d = CFrame.Angles(0, rng:NextNumber(-HALF, HALF), 0):VectorToWorldSpace(dir)
			TweenService:Create(f, TweenInfo.new(0.5), {
				CFrame = CFrame.new(from + d * LEN + Vector3.new(0, 3, 0)),
				Size = Vector3.new(16, 16, 16),
				Transparency = 1,
			}):Play()
			Debris:AddItem(f, 0.55)
		end
		for _, plr in ipairs(raiders) do
			local rr = rootOf(plr)
			if rr then
				local rel = flat(rr.Position) - flat(from)
				if
					rel.Magnitude <= LEN
					and (rel.Magnitude < 3 or math.acos(math.clamp(rel.Unit:Dot(dir), -1, 1)) <= HALF + 0.05)
				then
					deps.hurt(plr, BIG())
					deps.knock(plr, from, 65, 40)
				end
			end
		end
	end

	MOVES.Storm = function(r, raiders, deps)
		-- a checkerboard of strikes round the boss: the white squares, then the black ones
		local y = ground(r)
		local CELL, N = 16, 5
		local cells = { {}, {} }
		for i = -N, N do
			for j = -N, N do
				local p = Vector3.new(r.Pos.X + i * CELL, y, r.Pos.Z + j * CELL)
				if (flat(p) - flat(r.Pos)).Magnitude > (r.Radius or 8) * 0.6 then
					table.insert(cells[(i + j) % 2 + 1], p)
				end
			end
		end
		for wave = 1, 2 do
			for _, p in ipairs(cells[wave]) do
				warnCircle(p, CELL * 0.5, 1.2, Color3.fromRGB(255, 230, 60))
			end
			task.wait(1.2)
			if not deps.live() then
				return
			end
			for _, p in ipairs(cells[wave]) do
				local bolt = part({
					Size = Vector3.new(1.2, 60, 1.2),
					CFrame = CFrame.new(p + Vector3.new(0, 30, 0)),
					Color = Color3.fromRGB(255, 250, 180),
				})
				Debris:AddItem(bolt, 0.15)
				inCircle(raiders, p, CELL * 0.5, function(plr)
					deps.hurt(plr, SMALL())
					deps.knock(plr, p, 40, 50)
				end)
			end
			Ctx.FxEvent:FireAllClients("Shake", 0.3, 0.3, r.Pos)
			task.wait(0.4)
		end
	end

	MOVES.Cosmic = function(r, raiders, deps)
		-- everyone is dragged toward it, then it explodes: run away against the pull
		local center = Vector3.new(r.Pos.X, ground(r), r.Pos.Z)
		local R = (r.Radius or 8) + 26
		warnCircle(center, R, 3, Color3.fromRGB(170, 70, 255))
		local t0 = os.clock()
		while os.clock() - t0 < 3 and deps.live() do
			for _, plr in ipairs(raiders) do
				local root = rootOf(plr)
				if root then
					local away = flat(root.Position - center)
					if away.Magnitude > 2 then
						-- (knock pushes AWAY from a point: a point beyond the player pulls them in)
						deps.knock(plr, root.Position + away.Unit * 5, 22, 4)
					end
				end
			end
			task.wait(0.35)
		end
		if not deps.live() then
			return
		end
		boom(center, R, Color3.fromRGB(170, 70, 255))
		inCircle(raiders, center, R, function(plr)
			deps.hurt(plr, BIG())
			deps.knock(plr, center, 80, 50)
		end)
	end

	MOVES.Jungle = function(r, raiders, deps)
		local y = ground(r)
		local pools = {}
		for _, p in ipairs(spots(raiders, y)) do
			table.insert(pools, p)
			table.insert(pools, p + Vector3.new(rng:NextNumber(-18, 18), 0, rng:NextNumber(-18, 18)))
		end
		for _, p in ipairs(pools) do
			warnCircle(p, 10, 1.2, Color3.fromRGB(110, 255, 60))
		end
		task.wait(1.2)
		local made = {}
		for _, p in ipairs(pools) do
			table.insert(
				made,
				part({
					Name = "PoisonPool",
					Shape = Enum.PartType.Cylinder,
					Size = Vector3.new(0.3, 20, 20),
					CFrame = CFrame.new(p + Vector3.new(0, 0.3, 0)) * CFrame.Angles(0, 0, math.pi / 2),
					Color = Color3.fromRGB(90, 230, 40),
					Transparency = 0.25,
				})
			)
		end
		local t0 = os.clock()
		while os.clock() - t0 < 6 and deps.live() do
			for _, p in ipairs(pools) do
				inCircle(raiders, p, 10, function(plr)
					deps.hurt(plr, 6) -- (it burns while you stand in it)
				end)
			end
			task.wait(0.5)
		end
		for _, m in ipairs(made) do
			m:Destroy()
		end
	end

	MOVES.Abyss = function(r, raiders, deps)
		-- tentacles smash down along lines out of the boss
		local base = raiders[1] and rootOf(raiders[1])
		local dir0 = base and flat(base.Position - r.Pos) or Vector3.new(0, 0, 1)
		if dir0.Magnitude < 1 then
			dir0 = Vector3.new(0, 0, 1)
		end
		local lines = {}
		for k = 0, 3 do
			local d = CFrame.Angles(0, k * math.pi / 2 + rng:NextNumber(-0.2, 0.2), 0):VectorToWorldSpace(dir0.Unit)
			table.insert(lines, d)
			warnRect(edge(r, d), d, 95, 10, 1.4, Color3.fromRGB(60, 170, 255))
		end
		task.wait(1.4)
		if not deps.live() then
			return
		end
		for _, d in ipairs(lines) do
			local from = edge(r, d)
			local t = part({
				Size = Vector3.new(8, 4, 95),
				CFrame = CFrame.lookAt(from, from + d) * CFrame.new(0, 2, -47.5),
				Color = Color3.fromRGB(150, 60, 140),
				Material = Enum.Material.SmoothPlastic,
			})
			Debris:AddItem(t, 0.6)
			inRect(raiders, from, d, 95, 10, function(plr)
				deps.hurt(plr, BIG())
				deps.knock(plr, from, 60, 40)
			end)
		end
		Ctx.FxEvent:FireAllClients("Shake", 0.5, 0.4, r.Pos)
	end

	MOVES.Candy = function(r, raiders, deps)
		local y = ground(r)
		local bombs = {}
		for _, p in ipairs(spots(raiders, y)) do
			table.insert(bombs, p + Vector3.new(rng:NextNumber(-6, 6), 0, rng:NextNumber(-6, 6)))
			table.insert(bombs, p + Vector3.new(rng:NextNumber(-20, 20), 0, rng:NextNumber(-20, 20)))
		end
		local made = {}
		for _, p in ipairs(bombs) do
			warnCircle(p, 14, 2.2, Color3.fromRGB(255, 90, 200))
			local b = part({
				Shape = Enum.PartType.Ball,
				Size = Vector3.new(4, 4, 4),
				CFrame = CFrame.new(p + Vector3.new(0, 2, 0)),
				Color = Color3.fromRGB(255, 80, 160),
				Material = Enum.Material.SmoothPlastic,
			})
			table.insert(made, b)
		end
		for i = 1, 8 do -- they blink faster and faster
			for _, b in ipairs(made) do
				b.Material = i % 2 == 0 and Enum.Material.Neon or Enum.Material.SmoothPlastic
			end
			task.wait(0.28 - i * 0.015)
		end
		for _, b in ipairs(made) do
			b:Destroy()
		end
		if not deps.live() then
			return
		end
		for _, p in ipairs(bombs) do
			boom(p, 14, Color3.fromRGB(255, 120, 200))
			inCircle(raiders, p, 14, function(plr)
				deps.hurt(plr, SMALL())
				deps.knock(plr, p, 70, 50)
			end)
		end
	end

	MOVES.Crystal = function(r, raiders, deps)
		-- crystals keep erupting where each raider is standing: stop and you're hit
		for wave = 1, 4 do
			local list = spots(raiders, ground(r))
			for _, p in ipairs(list) do
				warnCircle(p, 7, 0.75, Color3.fromRGB(140, 220, 255))
			end
			task.wait(0.75)
			if not deps.live() then
				return
			end
			for _, p in ipairs(list) do
				local s = part({
					Size = Vector3.new(3, 12, 3),
					CFrame = CFrame.new(p + Vector3.new(0, 6, 0)) * CFrame.Angles(0, rng:NextNumber(0, 6), 0.2),
					Color = Color3.fromRGB(160, 230, 255),
					Material = Enum.Material.Glass,
					Transparency = 0.2,
				})
				Debris:AddItem(s, 1.2)
				inCircle(raiders, p, 7, function(plr)
					deps.hurt(plr, SMALL())
					deps.knock(plr, p, 35, 55)
				end)
			end
		end
	end

	MOVES.Wasteland = function(r, raiders, deps)
		-- it aims a line at someone, then RAMS down it and walks back
		local root = nearestRaider(r, raiders)
		local dir = root and flat(root.Position - r.Pos) or Vector3.new(0, 0, 1)
		if dir.Magnitude < 1 then
			dir = Vector3.new(0, 0, 1)
		end
		dir = dir.Unit
		local LEN, W = 70, (r.Radius or 8) * 1.2
		local from = Vector3.new(r.Pos.X, ground(r), r.Pos.Z)
		warnRect(from, dir, LEN + (r.Radius or 8), W, 1.4, Color3.fromRGB(150, 255, 60))
		task.wait(1.4)
		if not deps.live() then
			return
		end
		local home = r.Pos
		local t0 = os.clock()
		local hitAlready = {}
		while os.clock() - t0 < 0.6 and deps.live() do -- the charge
			local k = (os.clock() - t0) / 0.6
			r.Pos = home + dir * LEN * k
			inRect(raiders, home, dir, LEN * k + (r.Radius or 8), W, function(plr)
				if not hitAlready[plr] then
					hitAlready[plr] = true
					deps.hurt(plr, BIG())
					deps.knock(plr, r.Pos, 80, 45)
				end
			end)
			task.wait()
		end
		Ctx.FxEvent:FireAllClients("Shake", 0.5, 0.4, r.Pos)
		task.wait(0.4)
		local back = r.Pos
		t0 = os.clock()
		while os.clock() - t0 < 1.2 do -- walks back to its spot
			r.Pos = back:Lerp(home, (os.clock() - t0) / 1.2)
			task.wait()
		end
		r.Pos = home
	end

	local function shadowHands(r, raiders, deps)
		local list = spots(raiders, ground(r))
		for _, p in ipairs(list) do
			warnCircle(p, 9, 1.1, Color3.fromRGB(200, 60, 255))
		end
		task.wait(1.1)
		if not deps.live() then
			return
		end
		for _, p in ipairs(list) do
			local h = part({
				Size = Vector3.new(5, 10, 3),
				CFrame = CFrame.new(p + Vector3.new(0, 5, 0)),
				Color = Color3.fromRGB(30, 10, 40),
				Material = Enum.Material.SmoothPlastic,
			})
			Debris:AddItem(h, 0.8)
			inCircle(raiders, p, 9, function(plr)
				deps.hurt(plr, SMALL())
				deps.knock(plr, p, 30, 60)
			end)
		end
	end
	local function darkOrbs(r, raiders, deps)
		local from = Vector3.new(r.Pos.X, ground(r) + (r.Radius or 8), r.Pos.Z)
		local list = spots(raiders, ground(r))
		for _, p in ipairs(list) do
			warnCircle(p, 11, 1.4, Color3.fromRGB(255, 60, 200))
			local orb = part({
				Shape = Enum.PartType.Ball,
				Size = Vector3.new(5, 5, 5),
				CFrame = CFrame.new(from),
				Color = Color3.fromRGB(150, 40, 220),
			})
			TweenService:Create(orb, TweenInfo.new(1.4, Enum.EasingStyle.Quad, Enum.EasingDirection.In), {
				CFrame = CFrame.new(p + Vector3.new(0, 2, 0)),
			}):Play()
			Debris:AddItem(orb, 1.45)
		end
		task.wait(1.4)
		if not deps.live() then
			return
		end
		for _, p in ipairs(list) do
			boom(p, 11, Color3.fromRGB(200, 60, 255))
			inCircle(raiders, p, 11, function(plr)
				deps.hurt(plr, SMALL())
				deps.knock(plr, p, 60, 45)
			end)
		end
	end
	MOVES.Shadow = function(r, raiders, deps)
		local enraged = r.HP < r.Max * 0.5
		if enraged then -- below half: both at once
			task.spawn(darkOrbs, r, raiders, deps)
			shadowHands(r, raiders, deps)
			task.wait(0.6)
			shadowHands(r, raiders, deps)
		elseif rng:NextNumber() < 0.5 then
			shadowHands(r, raiders, deps)
			task.wait(0.4)
			shadowHands(r, raiders, deps)
		else
			darkOrbs(r, raiders, deps)
		end
	end

	-- r = the raid, raiders = the players fighting it; tells them what's coming, then does it
	function API.run(r, raiders, deps)
		local move = MOVES[r.Stage.Key] or MOVES.Meadow
		local name = NAMES[r.Stage.Key] or NAMES.Meadow
		if r.Stage.Key == "Shadow" and r.HP < r.Max * 0.5 then
			name = "👑 THE SHADOW KING IS ENRAGED! Hands AND orbs!"
		end
		for _, plr in ipairs(raiders) do
			Ctx.notify(plr, name, "hint")
		end
		local ok, err = pcall(move, r, raiders, deps)
		if not ok then
			warn("[RaidMoves] " .. r.Stage.Key .. ": " .. tostring(err))
		end
	end
	function API.name(key)
		return NAMES[key]
	end
	-- (shared with RaidKits: the same warnings, hit checks and effects)
	API.kit = {
		part = part,
		folder = folder,
		flat = flat,
		rootOf = rootOf,
		warnCircle = warnCircle,
		warnRect = warnRect,
		boom = boom,
		inCircle = inCircle,
		inRect = inRect,
		edge = edge,
		nearestRaider = nearestRaider,
		spots = spots,
		BIG = BIG,
		SMALL = SMALL,
	}

	return API
end
