-- =====================================================================
--  RAID DEATHS (GameServer > Raids calls API.play when a raid boss is beaten): every boss dies its
--  own way. Everything is tweened (the pieces stay anchored: no loose physics parts to fling anyone).
--    Stone Golem crumbles, Sand Scorpion flips + sinks, Blizzard Yeti freezes + shatters, Fire T-Rex
--    topples + bursts into flame, Thunder Colossus is struck by lightning + breaks apart upwards, Void
--    Horror collapses into a black hole, Venom Serpent sways + dissolves in poison, Kraken sinks in
--    bubbles, Gingerbread Titan crumbles in a candy pop, Crystal Golem shatters into shards, Mutant
--    Beast melts in a toxic blast, and the Shadow King rises, cracks with light and explodes.
-- =====================================================================
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local RunService = game:GetService("RunService")
local Debris = game:GetService("Debris")
local Config = require(ReplicatedStorage:WaitForChild("Config"))

return function(Ctx)
	local API = {}
	local rng = Random.new()
	-- Studio only: workspace attribute SH_DeathSlow = 6 plays every death 6x slower (to watch / screenshot)
	local IS_STUDIO = game:GetService("RunService"):IsStudio()
	local function SLOW()
		return IS_STUDIO and (tonumber(workspace:GetAttribute("SH_DeathSlow")) or 1) or 1
	end
	local function W(t)
		task.wait((t or 0) * SLOW())
	end
	local function D(t, f, ...)
		return task.delay((t or 0) * SLOW(), f, ...)
	end

	local function partsOf(m)
		local list = {}
		for _, p in ipairs(m:GetDescendants()) do
			if p:IsA("BasePart") and p.Transparency < 1 then
				table.insert(list, p)
			end
		end
		return list
	end
	local function tw(obj, t, props, style, dir)
		local x = TweenService:Create(
			obj,
			TweenInfo.new(t * SLOW(), style or Enum.EasingStyle.Quad, dir or Enum.EasingDirection.Out),
			props
		)
		x:Play()
		return x
	end
	-- move / turn the whole model smoothly (models can't be tweened directly)
	-- move / turn / scale the whole model smoothly, frame by frame (models can't be tweened directly, and a
	-- tween on a loose value object can be thrown away mid-way - the T-Rex never fell over)
	local function ease(u, style, dir)
		if style == Enum.EasingStyle.Sine then
			return 0.5 - math.cos(u * math.pi) / 2
		end
		if style == Enum.EasingStyle.Back and dir ~= Enum.EasingDirection.In then
			local c = 1.70158
			return 1 + (c + 1) * (u - 1) ^ 3 + c * (u - 1) ^ 2
		end
		if dir == Enum.EasingDirection.In then
			return u * u
		end
		return 1 - (1 - u) * (1 - u)
	end
	local function animate(t, step, style, dir)
		local dur = t * SLOW()
		local t0 = os.clock()
		local conn
		conn = RunService.Heartbeat:Connect(function()
			local u = math.clamp((os.clock() - t0) / dur, 0, 1)
			local ok = pcall(step, ease(u, style, dir))
			if u >= 1 or not ok then
				conn:Disconnect()
			end
		end)
	end
	local function tweenPivot(m, t, goal, style, dir)
		local from = m:GetPivot()
		animate(t, function(k)
			if m.Parent then
				m:PivotTo(from:Lerp(goal, k))
			end
		end, style, dir)
	end
	local function tweenScale(m, t, to, style, dir)
		local base = m:GetScale()
		animate(t, function(k)
			if m.Parent then
				m:ScaleTo(math.max(0.01, base * (1 + (to - 1) * k)))
			end
		end, style, dir)
	end
	local function shake(m, t, amp)
		local base = m:GetPivot()
		local t0 = os.clock()
		task.spawn(function()
			local tt = t * SLOW()
			while os.clock() - t0 < tt and m.Parent do
				local k = 1 - (os.clock() - t0) / tt
				m:PivotTo(
					base
						* CFrame.new(rng:NextNumber(-amp, amp) * k, 0, rng:NextNumber(-amp, amp) * k)
						* CFrame.Angles(0, rng:NextNumber(-0.04, 0.04) * k, 0)
				)
				W(0.03)
			end
			if m.Parent then
				m:PivotTo(base)
			end
		end)
	end
	local function fade(m, t, delay)
		D(delay or 0, function()
			for _, p in ipairs(partsOf(m)) do
				tw(p, t, { Transparency = 1 })
			end
			for _, d in ipairs(m:GetDescendants()) do
				if d:IsA("Decal") or d:IsA("Texture") then
					tw(d, t, { Transparency = 1 })
				elseif d:IsA("ParticleEmitter") or d:IsA("Beam") or d:IsA("Trail") then
					d.Enabled = false
				elseif d:IsA("Light") then
					tw(d, t, { Brightness = 0 })
				end
			end
		end)
	end
	-- every piece flies out from the middle (and/or drops to the ground), spinning, then fades
	local function scatter(m, ground, power, up, t, fadeAt)
		local cf = m:GetBoundingBox()
		for _, p in ipairs(partsOf(m)) do
			local off = p.Position - cf.Position
			local dir = off.Magnitude > 0.1 and off.Unit
				or Vector3.new(rng:NextNumber(-1, 1), 0, rng:NextNumber(-1, 1)).Unit
			local goal = p.Position + dir * power * rng:NextNumber(0.5, 1.2) + Vector3.new(0, up, 0)
			if ground then
				goal = Vector3.new(goal.X, ground + p.Size.Y / 2, goal.Z)
			end
			tw(p, t * rng:NextNumber(0.8, 1.2), {
				CFrame = CFrame.new(goal)
					* CFrame.Angles(rng:NextNumber(-3, 3), rng:NextNumber(-3, 3), rng:NextNumber(-3, 3)),
			}, ground and Enum.EasingStyle.Bounce or Enum.EasingStyle.Quad)
		end
		fade(m, 1, fadeAt or t)
	end
	local function recolor(m, t, color, material)
		for _, p in ipairs(partsOf(m)) do
			tw(p, t, { Color = color })
			if material then
				D(t, function()
					p.Material = material
				end)
			end
		end
	end
	-- a one-off burst of particles at a point
	local function burst(pos, color, n, size, speed, texture, light)
		local a = Instance.new("Part")
		a.Anchored, a.CanCollide, a.CanQuery, a.CanTouch = true, false, false, false
		a.Transparency = 1
		a.Size = Vector3.new(1, 1, 1)
		a.CFrame = CFrame.new(pos)
		a.Parent = workspace
		local pe = Instance.new("ParticleEmitter")
		pe.Texture = texture or "rbxasset://textures/particles/sparkles_main.dds"
		pe.Color = ColorSequence.new(color)
		pe.Size = NumberSequence.new(size, 0)
		pe.Speed = NumberRange.new(speed * 0.5, speed)
		pe.Lifetime = NumberRange.new(0.8, 1.6)
		pe.SpreadAngle = Vector2.new(180, 180)
		pe.LightEmission = light or 0.6
		pe.Transparency = NumberSequence.new(0.1, 1)
		pe.Rate = 0
		pe.Parent = a
		pe:Emit(n)
		Debris:AddItem(a, 3)
		return a
	end
	local function flashLight(pos, color, range, t)
		local a = Instance.new("Part")
		a.Anchored, a.CanCollide, a.CanQuery, a.CanTouch = true, false, false, false
		a.Transparency = 1
		a.CFrame = CFrame.new(pos)
		a.Parent = workspace
		local l = Instance.new("PointLight")
		l.Color, l.Range, l.Brightness = color, range, 6
		l.Parent = a
		tw(l, t, { Brightness = 0 })
		Debris:AddItem(a, t * SLOW() + 0.1)
	end
	local function ring(pos, color, radius, t)
		local r = Instance.new("Part")
		r.Shape = Enum.PartType.Cylinder
		r.Anchored, r.CanCollide, r.CanQuery, r.CanTouch = true, false, false, false
		r.Material = Enum.Material.Neon
		r.Color = color
		r.Size = Vector3.new(0.4, 2, 2)
		r.CFrame = CFrame.new(pos) * CFrame.Angles(0, 0, math.rad(90))
		r.Parent = workspace
		tw(r, t, { Size = Vector3.new(0.4, radius * 2, radius * 2), Transparency = 1 })
		Debris:AddItem(r, t * SLOW() + 0.1)
	end
	local function bolt(top, bottom, color)
		local mid = (top + bottom) / 2
		local b = Instance.new("Part")
		b.Anchored, b.CanCollide, b.CanQuery, b.CanTouch = true, false, false, false
		b.Material = Enum.Material.Neon
		b.Color = color
		b.Size = Vector3.new(1.4, 1.4, (top - bottom).Magnitude)
		b.CFrame = CFrame.lookAt(mid, bottom)
		b.Parent = workspace
		tw(b, 0.35, { Transparency = 1, Size = Vector3.new(0.2, 0.2, b.Size.Z) })
		Debris:AddItem(b, 0.4)
	end
	local function sound(name, pos, pitch)
		local s = Config.Sounds[name]
		if not s then
			return
		end
		local a = Instance.new("Part")
		a.Anchored, a.CanCollide, a.CanQuery, a.CanTouch = true, false, false, false
		a.Transparency = 1
		a.CFrame = CFrame.new(pos)
		a.Parent = workspace
		local snd = Instance.new("Sound")
		snd.SoundId = s.Id
		snd.Volume = (s.Volume or 0.8) * 1.2
		snd.PlaybackSpeed = pitch or 1
		snd.RollOffMaxDistance = 400
		snd.Parent = a
		snd:Play()
		Debris:AddItem(a, 5)
	end
	local function shakeAll(pos, power, t)
		Ctx.FxEvent:FireAllClients("Shake", power, t, pos)
	end

	local DEATHS = {}
	-- STONE GOLEM: shakes, then crumbles into a pile of rocks with a dust cloud
	DEATHS.Meadow = function(m, ground, cf, size)
		shake(m, 1, 1.2)
		sound("Crumble", cf.Position)
		W(1)
		scatter(m, ground, size * 0.35, 0, 1.2, 2.5)
		burst(
			Vector3.new(cf.Position.X, ground + 3, cf.Position.Z),
			Color3.fromRGB(170, 150, 120),
			60,
			6,
			18,
			"rbxasset://textures/particles/smoke_main.dds",
			0
		)
		shakeAll(cf.Position, 0.8, 0.8)
		return 4
	end
	-- SAND SCORPION: flips onto its back, twitches, then sinks into the sand
	DEATHS.Desert = function(m, ground, cf, size)
		local p0 = m:GetPivot()
		tweenPivot(m, 0.8, p0 * CFrame.new(0, size * 0.3, 0) * CFrame.Angles(0, 0, math.pi), Enum.EasingStyle.Back)
		W(0.9)
		shake(m, 0.8, 0.6)
		W(0.8)
		tweenPivot(m, 2, m:GetPivot() - Vector3.new(0, size * 0.9, 0), Enum.EasingStyle.Quad, Enum.EasingDirection.In)
		for i = 0, 3 do
			D(i * 0.5, function()
				burst(
					Vector3.new(cf.Position.X, ground + 1, cf.Position.Z),
					Color3.fromRGB(230, 200, 130),
					25,
					4,
					14,
					"rbxasset://textures/particles/smoke_main.dds",
					0
				)
			end)
		end
		fade(m, 0.6, 1.6)
		return 2.4
	end
	-- BLIZZARD YETI: freezes solid, then shatters into ice
	DEATHS.Frozen = function(m, ground, cf, size)
		recolor(m, 1, Color3.fromRGB(170, 230, 255), Enum.Material.Ice)
		shake(m, 1.2, 0.3)
		W(1.3)
		sound("Crumble", cf.Position, 1.4)
		scatter(m, nil, size * 0.6, size * 0.15, 0.9, 0.6)
		burst(cf.Position, Color3.fromRGB(220, 245, 255), 80, 2.5, 40)
		flashLight(cf.Position, Color3.fromRGB(170, 230, 255), 60, 1)
		shakeAll(cf.Position, 0.6, 0.5)
		return 2
	end
	-- FIRE T-REX: roars, topples onto its side, then bursts into flames
	DEATHS.Volcano = function(m, ground, cf, size)
		shake(m, 0.8, 0.8)
		W(0.8)
		local p0 = m:GetPivot()
		tweenPivot(
			m,
			1.2,
			p0 * CFrame.new(size * 0.3, -size * 0.25, 0) * CFrame.Angles(0, 0, -math.rad(85)),
			Enum.EasingStyle.Quad,
			Enum.EasingDirection.In
		)
		W(1.2)
		shakeAll(cf.Position, 1, 0.6)
		sound("Explosion", cf.Position)
		recolor(m, 0.6, Color3.fromRGB(60, 20, 10))
		burst(
			Vector3.new(cf.Position.X, ground + 4, cf.Position.Z),
			Color3.fromRGB(255, 120, 30),
			90,
			6,
			30,
			"rbxasset://textures/particles/fire_main.dds",
			1
		)
		flashLight(cf.Position, Color3.fromRGB(255, 140, 40), 80, 1.5)
		fade(m, 1, 0.8)
		return 2
	end
	-- THUNDER COLOSSUS: struck by lightning three times, glows white and breaks apart upwards
	DEATHS.Storm = function(m, ground, cf, size)
		for i = 1, 3 do
			bolt(
				cf.Position + Vector3.new(rng:NextNumber(-8, 8), 160, rng:NextNumber(-8, 8)),
				cf.Position + Vector3.new(0, size * 0.3, 0),
				Color3.fromRGB(160, 220, 255)
			)
			sound("Thunder", cf.Position, 0.9 + i * 0.1)
			Ctx.FxEvent:FireAllClients("Flash", Color3.fromRGB(200, 230, 255))
			shake(m, 0.3, 0.8)
			W(0.45)
		end
		recolor(m, 0.4, Color3.fromRGB(230, 245, 255), Enum.Material.Neon)
		W(0.5)
		scatter(m, nil, size * 0.25, size * 0.9, 1.6, 0.6)
		burst(cf.Position, Color3.fromRGB(160, 220, 255), 70, 2, 35)
		return 2.4
	end
	-- VOID HORROR: spins faster and faster and collapses into a black hole, which pops
	DEATHS.Cosmic = function(m, ground, cf, size)
		local hole = Instance.new("Part")
		hole.Shape = Enum.PartType.Ball
		hole.Anchored, hole.CanCollide, hole.CanQuery, hole.CanTouch = true, false, false, false
		hole.Color = Color3.new(0, 0, 0)
		hole.Size = Vector3.new(1, 1, 1)
		hole.CFrame = CFrame.new(cf.Position)
		hole.Parent = workspace
		tw(hole, 1.5, { Size = Vector3.new(size * 0.4, size * 0.4, size * 0.4) })
		sound("Void", cf.Position)
		local t0 = os.clock()
		local p0 = m:GetPivot()
		task.spawn(function()
			while os.clock() - t0 < 1.8 * SLOW() and m.Parent do
				local k = (os.clock() - t0) / (1.8 * SLOW())
				m:PivotTo(
					CFrame.new(cf.Position:Lerp(p0.Position, 1 - k))
						* CFrame.Angles(0, k * k * 25, 0)
						* (p0 - p0.Position)
				)
				W()
			end
		end)
		tweenScale(m, 1.8, 0.02, Enum.EasingStyle.Quad, Enum.EasingDirection.In)
		W(1.9)
		tw(hole, 0.25, { Size = Vector3.new(size * 0.9, size * 0.9, size * 0.9), Transparency = 1 })
		Debris:AddItem(hole, 0.3)
		ring(cf.Position, Color3.fromRGB(160, 80, 255), size * 1.5, 0.8)
		burst(cf.Position, Color3.fromRGB(180, 100, 255), 80, 3, 45)
		Ctx.FxEvent:FireAllClients("Flash", Color3.fromRGB(150, 80, 255))
		fade(m, 0.2)
		return 1
	end
	-- VENOM SERPENT: sways, collapses forward and dissolves in a poison cloud
	DEATHS.Jungle = function(m, ground, cf, size)
		local p0 = m:GetPivot()
		for i = 1, 3 do
			tweenPivot(m, 0.3, p0 * CFrame.Angles(0, 0, (i % 2 == 0 and 1 or -1) * 0.25), Enum.EasingStyle.Sine)
			W(0.3)
		end
		tweenPivot(
			m,
			1,
			p0 * CFrame.new(0, -size * 0.3, -size * 0.2) * CFrame.Angles(-math.rad(80), 0, 0),
			Enum.EasingStyle.Quad,
			Enum.EasingDirection.In
		)
		W(1)
		shakeAll(cf.Position, 0.6, 0.4)
		recolor(m, 1.2, Color3.fromRGB(60, 90, 40))
		for i = 0, 2 do
			D(i * 0.4, function()
				burst(
					Vector3.new(cf.Position.X, ground + 3, cf.Position.Z),
					Color3.fromRGB(120, 230, 60),
					40,
					7,
					10,
					"rbxasset://textures/particles/smoke_main.dds",
					0.3
				)
			end)
		end
		fade(m, 1.2, 0.6)
		return 2
	end
	-- KRAKEN: sinks down spinning slowly in a rush of bubbles
	DEATHS.Abyss = function(m, ground, cf, size)
		sound("Splash", cf.Position, 0.7)
		local p0 = m:GetPivot()
		tweenPivot(
			m,
			2.5,
			p0 * CFrame.new(0, -size * 1.1, 0) * CFrame.Angles(0, math.pi * 1.5, 0),
			Enum.EasingStyle.Quad,
			Enum.EasingDirection.In
		)
		for i = 0, 5 do
			D(i * 0.4, function()
				burst(
					Vector3.new(
						cf.Position.X + rng:NextNumber(-5, 5),
						ground + 2,
						cf.Position.Z + rng:NextNumber(-5, 5)
					),
					Color3.fromRGB(170, 230, 255),
					30,
					2.5,
					18
				)
			end)
		end
		fade(m, 0.8, 1.8)
		return 2.8
	end
	-- GINGERBREAD TITAN: crumbles into cookie bits with a pop of candy confetti
	DEATHS.Candy = function(m, ground, cf, size)
		shake(m, 0.8, 0.8)
		W(0.8)
		sound("Crumble", cf.Position, 1.6)
		scatter(m, ground, size * 0.45, size * 0.1, 1.1, 2.2)
		for _, c in ipairs({
			Color3.fromRGB(255, 90, 160),
			Color3.fromRGB(110, 220, 255),
			Color3.fromRGB(255, 230, 80),
			Color3.fromRGB(140, 255, 120),
		}) do
			burst(cf.Position, c, 30, 1.6, 40)
		end
		shakeAll(cf.Position, 0.5, 0.4)
		return 3.3
	end
	-- CRYSTAL GOLEM: cracks with light, then shatters into glowing crystal shards
	DEATHS.Crystal = function(m, ground, cf, size)
		recolor(m, 0.8, Color3.fromRGB(170, 240, 255), Enum.Material.Glass)
		shake(m, 1, 0.5)
		flashLight(cf.Position, Color3.fromRGB(150, 230, 255), 60, 1.2)
		W(1)
		sound("Crumble", cf.Position, 1.8)
		for _, p in ipairs(partsOf(m)) do
			p.Material = Enum.Material.Neon
		end
		scatter(m, ground, size * 0.6, size * 0.2, 1, 1.8)
		burst(cf.Position, Color3.fromRGB(180, 240, 255), 90, 2, 45)
		shakeAll(cf.Position, 0.6, 0.5)
		return 3
	end
	-- MUTANT BEAST: turns toxic green, melts down and goes off in a toxic blast
	DEATHS.Wasteland = function(m, ground, cf, size)
		recolor(m, 1, Color3.fromRGB(120, 230, 50))
		shake(m, 1.4, 0.7)
		W(0.6)
		local p0 = m:GetPivot()
		tweenPivot(m, 1.6, p0 - Vector3.new(0, size * 0.6, 0), Enum.EasingStyle.Quad, Enum.EasingDirection.In)
		for i = 0, 3 do
			D(i * 0.35, function()
				burst(
					Vector3.new(cf.Position.X, ground + 3, cf.Position.Z),
					Color3.fromRGB(140, 255, 60),
					35,
					8,
					12,
					"rbxasset://textures/particles/smoke_main.dds",
					0.4
				)
			end)
		end
		W(1.4)
		sound("Explosion", cf.Position, 0.8)
		ring(Vector3.new(cf.Position.X, ground + 0.5, cf.Position.Z), Color3.fromRGB(140, 255, 60), size * 1.4, 0.9)
		Ctx.FxEvent:FireAllClients("Flash", Color3.fromRGB(160, 255, 80))
		shakeAll(cf.Position, 1, 0.7)
		fade(m, 0.6)
		return 1.2
	end
	-- SHADOW KING: rises into the air shaking, purple light cracks through it, then a huge explosion
	DEATHS.Shadow = function(m, ground, cf, size)
		sound("Void", cf.Position, 0.6)
		local p0 = m:GetPivot()
		tweenPivot(m, 2.5, p0 + Vector3.new(0, size * 0.15, 0), Enum.EasingStyle.Sine)
		shakeAll(cf.Position, 0.6, 2.6)
		for i = 1, 8 do -- purple light bursting out of it
			D(i * 0.3, function()
				local at = cf.Position
					+ Vector3.new(
						rng:NextNumber(-0.3, 0.3) * size,
						rng:NextNumber(-0.2, 0.5) * size,
						rng:NextNumber(-0.2, 0.2) * size
					)
				bolt(
					at,
					at
						+ Vector3.new(rng:NextNumber(-1, 1), rng:NextNumber(-1, 1), rng:NextNumber(-1, 1)).Unit
							* size
							* 0.5,
					Color3.fromRGB(200, 120, 255)
				)
				flashLight(at, Color3.fromRGB(190, 90, 255), 80, 0.4)
			end)
		end
		W(1.2)
		recolor(m, 1.3, Color3.fromRGB(190, 110, 255), Enum.Material.Neon)
		W(1.4)
		sound("Explosion", cf.Position, 0.6)
		sound("Thunder", cf.Position, 0.7)
		Ctx.FxEvent:FireAllClients("Flash", Color3.fromRGB(200, 130, 255))
		shakeAll(cf.Position, 2, 1.5)
		ring(Vector3.new(cf.Position.X, ground + 0.5, cf.Position.Z), Color3.fromRGB(180, 90, 255), size * 2, 1.4)
		ring(cf.Position + Vector3.new(0, size * 0.2, 0), Color3.fromRGB(230, 180, 255), size * 1.4, 1)
		scatter(m, nil, size * 0.8, size * 0.3, 1.4, 0.4)
		for _ = 1, 3 do
			burst(cf.Position + Vector3.new(0, size * 0.2, 0), Color3.fromRGB(190, 100, 255), 80, 8, 70)
		end
		flashLight(cf.Position, Color3.fromRGB(190, 100, 255), 200, 2.5)
		return 2
	end

	-- THE SOUNDS of each death, on top of the ones inside it: { seconds in, Config.Sounds name, pitch }
	-- (every boss lets out a dying roar first, then what matches how it goes down)
	local SOUNDS = {
		Meadow = { { 0, "BeastGroan", 0.7 } },
		Desert = { { 0, "SpiderHiss", 0.8 }, { 1.7, "SandSlide", 0.8 }, { 2.4, "SandSlide", 0.7 } },
		Frozen = { { 0, "BeastGroan", 1.1 }, { 1.3, "IceShatter", 0.9 }, { 1.35, "GlassShatter", 1.2 } },
		Volcano = { { 0, "DinoRoar", 0.9 }, { 2, "Fire", 1 } },
		Storm = {
			{ 0, "BossRoar", 0.85 },
			{ 0, "Zap", 1 },
			{ 0.45, "Zap", 0.9 },
			{ 0.9, "Zap", 1.1 },
			{ 1.85, "Crumble", 1.2 },
		},
		Cosmic = { { 0, "BossRoar", 1.4 }, { 1.9, "Explosion", 1.5 }, { 1.9, "GlassShatter", 0.6 } },
		Jungle = { { 0, "SnakeHiss", 0.9 }, { 1.9, "Sizzle", 0.8 }, { 2.3, "Sizzle", 0.7 } },
		Abyss = { { 0, "BossRoar", 0.6 }, { 0.3, "Bubbles", 0.9 }, { 1.5, "Bubbles", 0.75 } },
		Candy = { { 0, "BeastGroan", 1.35 }, { 0.8, "ConfettiPop", 1 }, { 0.85, "ConfettiPop", 0.8 } },
		Crystal = { { 0, "BossRoar", 1.15 }, { 1, "GlassShatter", 1 }, { 1.05, "IceShatter", 1.3 } },
		Wasteland = { { 0, "BossRoar", 0.9 }, { 0.6, "Sizzle", 0.8 }, { 1.3, "Sizzle", 0.6 } },
		Shadow = { { 0, "BossRoar", 0.5 }, { 2.6, "GlassShatter", 0.5 } },
	}
	local function playSounds(stageKey, pos)
		for _, sd in ipairs(SOUNDS[stageKey] or {}) do
			D(sd[1], sound, sd[2], pos, sd[3])
		end
	end
	-- how long each death takes (seconds), for the death cam
	API.Length = {
		Meadow = 5,
		Desert = 4.1,
		Frozen = 3.3,
		Volcano = 4,
		Storm = 4.3,
		Cosmic = 2.9,
		Jungle = 3.9,
		Abyss = 2.8,
		Candy = 4.1,
		Crystal = 4,
		Wasteland = 3.2,
		Shadow = 4.6,
	}
	-- play the boss's death; it's destroyed when the animation is over
	function API.play(stageKey, m, ground)
		local fn = DEATHS[stageKey]
		local hl = m:FindFirstChild("HitFlash")
		if hl then
			hl.FillTransparency = 0.3 -- (one last white flash)
			tw(hl, 0.6, { FillTransparency = 1, OutlineTransparency = 1 })
		end
		local cf, ext = m:GetBoundingBox()
		local size = math.max(ext.X, ext.Y, ext.Z)
		playSounds(stageKey, cf.Position)
		task.spawn(function()
			local ok, rest = pcall(fn or function()
				fade(m, 0.8)
				return 1
			end, m, ground, cf, size)
			if not ok then
				warn("[RaidDeaths] " .. tostring(stageKey) .. ": " .. tostring(rest))
			end
			W(ok and (rest or 1) + 0.5 or 1)
			if m.Parent then
				m:Destroy()
			end
		end)
	end
	return API
end
