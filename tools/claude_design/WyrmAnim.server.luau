--!nocheck
-- TEMPEST TRI-WYRM: its own animations (owner: "add its own animations"). Lives inside Workspace.TriWyrmShowcase.
-- IDLE: it breathes (the whole body rises and falls), the wings drift, each head sways on its own rhythm and keeps
--   glancing at the nearest player.
-- ACTIONS (one every ~5-8 s, never the same twice in a row):
--   ROAR       heads pull back, then all three thrust up and forward, wings flare wide and beat fast, every glow
--              flares white-hot and a lightning shockwave ring blasts out from its feet
--   WING BEAT  three huge slow flaps that lift it off the ground, then it lands with a thud ring
--   TRI-SNAP   the heads strike forward one after another: left, middle, right
--   TAIL LASH  the tail whips side to side, the lightning blade flashing
--   LOOK       the three heads look three different ways, then all snap round to stare at you
local RunService = game:GetService("RunService")
local Players = game:GetService("Players")
local TweenService = game:GetService("TweenService")
local M = script.Parent
local S, BASE = 1.5, Vector3.new(0, 0, 45)
local function J(v)
	return BASE + Vector3.new(v[1], v[2], v[3]) * S
end
local HEADS = {
	{ parts = { "Head1", "GlowHead1" }, joint = J({ -0.8, 7.1, -0.2 }), ph = 0 },
	{ parts = { "Head2", "GlowHead2" }, joint = J({ 0, 7.5, -0.3 }), ph = 2.1 },
	{ parts = { "Head3", "GlowHead3" }, joint = J({ 0.8, 7.1, -0.2 }), ph = 4.2 },
}
local WINGS = {
	{ parts = { "WingN", "GlowWingN" }, joint = J({ -1.15, 7.3, 0.75 }), sd = -1 },
	{ parts = { "WingP", "GlowWingP" }, joint = J({ 1.15, 7.3, 0.75 }), sd = 1 },
}
local TAIL = { parts = { "Tail", "GlowTail" }, joint = J({ 0, 3.4, 1.1 }) }
local BODY = { "Body", "Glow" }

local rest = {}
local function grab(list)
	local out = {}
	for _, n in ipairs(list) do
		local p = M:FindFirstChild(n)
		if p then
			rest[p] = p.CFrame
			table.insert(out, p)
		end
	end
	return out
end
for _, h in ipairs(HEADS) do
	h.p = grab(h.parts)
end
for _, w in ipairs(WINGS) do
	w.p = grab(w.parts)
end
TAIL.p = grab(TAIL.parts)
local bodyParts = grab(BODY)
local glows, glowBase = {}, Color3.fromRGB(255, 227, 77)
for _, p in ipairs(M:GetChildren()) do
	if p:IsA("BasePart") and p.Material == Enum.Material.Neon then
		table.insert(glows, p)
	end
end
local light = M:FindFirstChild("Glow") and M.Glow:FindFirstChildOfClass("PointLight")

-- a glowing shockwave ring from its feet
local function ring(color, size, time)
	local r = Instance.new("Part")
	r.Shape = Enum.PartType.Cylinder
	r.Size = Vector3.new(0.3, 4, 4)
	r.CFrame = CFrame.new(BASE + Vector3.new(0, 0.3, 0)) * CFrame.Angles(0, 0, math.pi / 2)
	r.Material, r.Color, r.Transparency = Enum.Material.Neon, color, 0.15
	r.Anchored, r.CanCollide, r.CanQuery, r.CanTouch, r.CastShadow = true, false, false, false, false
	r.Parent = M
	TweenService:Create(r, TweenInfo.new(time, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
		Size = Vector3.new(0.1, size, size),
		Transparency = 1,
	}):Play()
	task.delay(time + 0.1, function()
		r:Destroy()
	end)
end

-- ---------------------------------------------------------------- the action being played
local act, actT0, nextAct, lastName = nil, 0, os.clock() + 3, nil
local fired = {}
local function ease(k)
	k = math.clamp(k, 0, 1)
	return k * k * (3 - 2 * k)
end
local function bump(t, a, b) -- 0 -> 1 -> 0 between a and b
	if t < a or t > b then
		return 0
	end
	return math.sin((t - a) / (b - a) * math.pi)
end
local ACTIONS = {
	Roar = 3.0,
	WingBeat = 3.6,
	TriSnap = 2.0,
	TailLash = 2.0,
	Look = 3.2,
}
local NAMES = {}
for n in pairs(ACTIONS) do
	table.insert(NAMES, n)
end

local function nearestLook(joint)
	local best, bd
	for _, plr in ipairs(Players:GetPlayers()) do
		local r = plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
		if r then
			local d = (r.Position - joint).Magnitude
			if d < 80 and (not bd or d < bd) then
				best, bd = r.Position, d
			end
		end
	end
	if not best then
		return 0
	end
	local v = (best - joint) * Vector3.new(1, 0, 1)
	-- the model faces -Z: yaw = how far round toward the player (clamped: heads can't turn all the way)
	local yaw = math.atan2(-v.X, -v.Z)
	return math.clamp(yaw, -0.7, 0.7)
end

local t0 = os.clock()
RunService.Heartbeat:Connect(function()
	local now = os.clock()
	local t = now - t0
	-- pick the next action
	if not act and now >= nextAct then
		local n
		repeat
			n = NAMES[math.random(#NAMES)]
		until n ~= lastName
		act, actT0, lastName, fired = n, now, n, {}
	end
	local at = act and (now - actT0) or 0
	if act and at > ACTIONS[act] then
		act = nil
		nextAct = now + 4 + math.random() * 3
	end

	-- ---------- body: breathing + action lift
	local breathe = math.sin(t * 1.4) * 0.12 * S
	local lift = 0
	local flare = 0
	if act == "Roar" then
		flare = bump(at, 0.6, 2.6)
		if at > 0.65 and not fired.ring then
			fired.ring = true
			ring(Color3.fromRGB(255, 240, 140), 60, 1.2)
		end
	elseif act == "WingBeat" then
		lift = bump(at, 0.2, 3.2) * 2.4 * S
		if at > 3.15 and not fired.land then
			fired.land = true
			ring(Color3.fromRGB(255, 227, 77), 34, 0.8)
		end
	elseif act == "TailLash" then
		flare = bump(at, 0.3, 1.8) * 0.6
	end
	local G = CFrame.new(0, breathe + lift, 0)
	for _, p in ipairs(bodyParts) do
		p.CFrame = G * rest[p]
	end

	-- ---------- wings
	for _, w in ipairs(WINGS) do
		local flap = 0.22 * math.sin(t * 2.2) -- idle drift
		local sweep = 0
		if act == "Roar" then
			local k = at < 0.6 and -ease(at / 0.6) * 0.4 or bump(at, 0.6, 2.8) * 0.55
			flap = k + 0.25 * math.sin(t * 9) * bump(at, 0.7, 2.6) -- flared + fast beats
			sweep = -bump(at, 0.6, 2.8) * 0.35
		elseif act == "WingBeat" then
			flap = 0.75 * math.sin(at * 2.6) * bump(at, 0, 3.6) + 0.1
		end
		local yawCF = CFrame.new(w.joint) * CFrame.Angles(0, w.sd * 0.35, 0)
		local rot = yawCF * CFrame.Angles(0, w.sd * sweep, w.sd * flap) * yawCF:Inverse()
		for _, p in ipairs(w.p) do
			p.CFrame = G * rot * rest[p]
		end
	end

	-- ---------- heads
	for i, h in ipairs(HEADS) do
		local pitch = 0.07 * math.sin(t * 1.7 + h.ph * 0.7)
		local roll = 0.1 * math.sin(t * 1.3 + h.ph)
		local yaw = nearestLook(h.joint) * 0.5 + 0.12 * math.sin(t * 0.6 + h.ph)
		if act == "Roar" then
			local back = at < 0.6 and ease(at / 0.6) or 0
			local thrust = bump(at, 0.6, 2.8)
			pitch = pitch + back * 0.45 - thrust * 0.55 + math.sin(t * 30) * 0.02 * thrust
			roll = roll + (i - 2) * 0.25 * thrust -- the three heads fan out as they roar
		elseif act == "TriSnap" then
			local s = (i - 1) * 0.45
			pitch = pitch - bump(at, s, s + 0.45) * 0.7 + bump(at, s - 0.2, s) * 0.25
		elseif act == "Look" then
			local dirs = { 0.8, -0.3, -0.8 }
			local k = ease(at / 0.5) * (1 - ease((at - 1.8) / 0.4))
			yaw = yaw * (1 - k) + dirs[i] * k
			if at > 2.2 then
				yaw = nearestLook(h.joint) -- all snap round to you
				pitch = pitch - 0.15
			end
		end
		local rot = CFrame.new(h.joint)
			* CFrame.Angles(0, yaw, 0)
			* CFrame.Angles(pitch, 0, roll)
			* CFrame.new(-h.joint)
		for _, p in ipairs(h.p) do
			p.CFrame = G * rot * rest[p]
		end
	end

	-- ---------- tail
	local tyaw = 0.18 * math.sin(t * 1.6)
	local tpitch = 0
	if act == "TailLash" then
		tyaw = 0.75 * math.sin(at * 9) * bump(at, 0, 2.0)
	elseif act == "WingBeat" then
		tpitch = -bump(at, 0.2, 3.2) * 0.35 -- it hangs as it lifts
	end
	local trot = CFrame.new(TAIL.joint) * CFrame.Angles(tpitch, tyaw, 0) * CFrame.new(-TAIL.joint)
	for _, p in ipairs(TAIL.p) do
		p.CFrame = G * trot * rest[p]
	end

	-- ---------- glow: a steady pulse, flaring white-hot on the roar
	local pulse = 0.85 + 0.15 * math.sin(t * 6)
	local c = glowBase:Lerp(Color3.new(1, 1, 0.92), flare * 0.8)
	c = Color3.new(c.R * pulse, c.G * pulse, c.B * pulse)
	for _, g in ipairs(glows) do
		g.Color = c
	end
	if light then
		light.Brightness = 2 + flare * 6
		light.Range = 18 + flare * 14
	end
end)
