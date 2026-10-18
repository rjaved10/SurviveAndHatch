-- =====================================================================
--  RAID JUICE  (GameServer > RaidJuice) - what makes hitting the raid boss fun (owner: raids were "boring to
--  fight"; Figma mockup "Raid HUD - fighting" / "Raid HUD - SUPER ready"):
--   * WEAK SPOT: a glowing pink crystal sits on the boss's side at bat height and hops to a new spot every
--     WEAK_MOVE seconds (and right after it's hit). A bat hit next to it does x WEAK_MULT damage.
--   * TEAM SUPER: every hit fills a server-wide meter (SUPER_FILL of the boss's health fills it). Full = a
--     SUPER_WINDOW-second SUPER SMASH! window: every raider who taps joins, then ONE giant combined hit lands.
--  Raids calls: J.start(r), J.tick(r), J.onHit(r, plr, root, dmg) -> dmg, kind, J.stop().
--  GameState (for the HUD): RaidSuper (0..1 meter), RaidSuperEnds (server time, while the window is open),
--  RaidSuperTaps / RaidRaiders (taps so far / raiders who could tap)
-- =====================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage:WaitForChild("Config"))

local WEAK_MULT = 3
local WEAK_MOVE = 5 -- seconds on one spot
local WEAK_REACH = 10 -- studs (flat) from you to the crystal for a weak-spot hit
local SUPER_FILL = 0.1 -- this share of the boss's health, dealt by the team, fills the meter
local SUPER_WINDOW = 5 -- seconds to tap SUPER SMASH
local SUPER_EACH = 25 -- each tapper's share of the smash = this many of their bat hits...
local SUPER_MIN = 0.04 -- ...but at least this share of the boss's health each
local SUPER_CAP = 0.3 -- and the whole smash never more than this share of the boss's health
local PINK = Color3.fromRGB(255, 80, 216)

return function(Ctx, deps)
	-- deps = { canFight(plr) -> bool, powerOf(plr) -> number, addDamage(plr, dmg) }
	local J = {}
	local GameState = Ctx.GameState
	local rng = Random.new()
	local SuperEvent = Ctx.remote("RemoteEvent", "RaidSuper")
	local live -- the raid we're juicing
	local spot -- the crystal model

	local function serverNow()
		return workspace:GetServerTimeNow()
	end

	local function buildSpot(scale)
		local m = Instance.new("Model")
		m.Name = "RaidWeakSpot"
		local gem = Instance.new("Part")
		gem.Name = "Gem"
		gem.Size = Vector3.new(2.4, 3.6, 2.4) * scale
		gem.Material = Enum.Material.Neon
		gem.Color = PINK
		gem.Anchored, gem.CanCollide, gem.CanQuery, gem.CanTouch = true, false, false, false
		gem.CastShadow = false
		local mesh = Instance.new("SpecialMesh")
		mesh.MeshType = Enum.MeshType.Sphere -- (stretched tall: a crystal drop)
		mesh.Parent = gem
		gem.Parent = m
		local ring = Instance.new("Part")
		ring.Name = "Ring"
		ring.Shape = Enum.PartType.Cylinder
		ring.Size = Vector3.new(0.3, 6 * scale, 6 * scale)
		ring.Material = Enum.Material.Neon
		ring.Color = PINK
		ring.Transparency = 0.55
		ring.Anchored, ring.CanCollide, ring.CanQuery, ring.CanTouch = true, false, false, false
		ring.CastShadow = false
		ring.Parent = m
		local light = Instance.new("PointLight")
		light.Color, light.Range, light.Brightness = PINK, 14 * scale, 4
		light.Parent = gem
		local sp = Instance.new("ParticleEmitter")
		sp.Texture = "rbxasset://textures/particles/sparkles_main.dds"
		sp.Color = ColorSequence.new(Color3.fromRGB(255, 220, 250), PINK)
		sp.Size = NumberSequence.new(0.6 * scale, 0)
		sp.Lifetime = NumberRange.new(0.4, 0.8)
		sp.Rate = 18
		sp.Speed = NumberRange.new(3, 6)
		sp.SpreadAngle = Vector2.new(180, 180)
		sp.LightEmission = 1
		sp.Parent = gem
		local hl = Instance.new("Highlight")
		hl.FillColor, hl.FillTransparency = PINK, 0.4
		hl.OutlineColor, hl.OutlineTransparency = Color3.new(1, 1, 1), 0
		hl.DepthMode = Enum.HighlightDepthMode.AlwaysOnTop -- (you can always find it)
		hl.Parent = m
		local bb = Instance.new("BillboardGui")
		bb.Size = UDim2.fromOffset(90, 34)
		bb.StudsOffsetWorldSpace = Vector3.new(0, 3.4 * scale, 0)
		bb.AlwaysOnTop = true
		bb.LightInfluence = 0
		local l = Instance.new("TextLabel")
		l.Size = UDim2.fromScale(1, 1)
		l.BackgroundColor3 = Color3.fromRGB(216, 31, 176)
		l.Text = "x" .. WEAK_MULT
		l.TextColor3 = Color3.new(1, 1, 1)
		l.FontFace = Font.new("rbxasset://fonts/families/Montserrat.json", Enum.FontWeight.Heavy, Enum.FontStyle.Italic)
		l.TextScaled = true
		local c = Instance.new("UICorner")
		c.CornerRadius = UDim.new(1, 0)
		c.Parent = l
		local st = Instance.new("UIStroke")
		st.Thickness = 3
		st.Color = Color3.fromRGB(20, 14, 32)
		st.ApplyStrokeMode = Enum.ApplyStrokeMode.Border
		st.Parent = l
		l.Parent = bb
		bb.Parent = gem
		m.PrimaryPart = gem
		return m
	end

	-- a new place on the boss's side facing the raiders (+Z), at bat height
	local function moveSpot(r)
		if not spot or not r.Boss or not r.Boss.Parent then
			return
		end
		local bcf, ext = r.Boss:GetBoundingBox()
		local rad = math.max(ext.X, ext.Z) / 2
		local old = r.WeakAng
		local a
		repeat
			a = math.rad(rng:NextNumber(-100, 100))
		until not old or math.abs(a - old) > math.rad(35)
		r.WeakAng = a
		local dir = Vector3.new(math.sin(a), 0, math.cos(a))
		local bottom = bcf.Position.Y - ext.Y / 2
		-- ON its body (owner: "the critical hit isn't even on the bosses body" - the bounding box reaches past the
		-- body to its arms): a ray from outside in toward its middle, at bat height first, then a little higher;
		-- the crystal sits where the ray meets the boss
		-- (the boss's parts have CanQuery off, so workspace:Raycast can't see them: the ray is tested against
		-- each visible part's own box instead)
		local parts = {}
		for _, p in ipairs(r.Boss:GetDescendants()) do
			if p:IsA("BasePart") and p.Transparency < 0.8 and p.Size.Magnitude > 1.5 then
				table.insert(parts, p)
			end
		end
		local function cast(from, to)
			local best, bestPart
			local d = to - from
			for _, p in ipairs(parts) do
				local o = p.CFrame:PointToObjectSpace(from)
				local v = p.CFrame:VectorToObjectSpace(d)
				local h = p.Size / 2
				local t0, t1 = 0, 1
				local ok = true
				for _, ax in ipairs({ "X", "Y", "Z" }) do
					local oa, va, ha = o[ax], v[ax], h[ax]
					if math.abs(va) < 1e-6 then
						if math.abs(oa) > ha then
							ok = false
							break
						end
					else
						local a1, a2 = (-ha - oa) / va, (ha - oa) / va
						if a1 > a2 then
							a1, a2 = a2, a1
						end
						t0, t1 = math.max(t0, a1), math.min(t1, a2)
						if t0 > t1 then
							ok = false
							break
						end
					end
				end
				if ok and (not best or t0 < best) then
					best, bestPart = t0, p
				end
			end
			return best and (from + d * best) or nil, bestPart
		end
		local pos, onPart
		for _, h in ipairs({ 0.18, 0.28, 0.4, 0.55 }) do
			local y = bottom + math.max(2.5, ext.Y * h)
			local from = Vector3.new(bcf.Position.X, y, bcf.Position.Z) + dir * (rad + 20)
			local hit, part = cast(from, Vector3.new(bcf.Position.X, y, bcf.Position.Z))
			if hit then
				pos, onPart = hit + dir * 0.6, part -- (just proud of its skin)
				break
			end
		end
		-- pinned to that body part, so it turns + moves with the boss (it faces raiders and animates)
		r.WeakPart = onPart
		r.WeakLocal = onPart and onPart.CFrame:PointToObjectSpace(pos) or nil
		r.WeakLocalDir = onPart and onPart.CFrame:VectorToObjectSpace(dir) or nil
		-- (no body there: the old box spot, pulled in to half way)
		r.WeakPos = pos
			or Vector3.new(
				bcf.Position.X + dir.X * rad * 0.5,
				bottom + math.clamp(ext.Y * 0.22, 3, 7),
				bcf.Position.Z + dir.Z * rad * 0.5
			)
		r.WeakUntil = os.clock() + WEAK_MOVE
		r.WeakFace = dir
	end

	function J.start(r)
		J.stop()
		live = r
		r.Super, r.SuperTaps, r.SuperUntil = 0, nil, nil
		local _, ext = r.Boss:GetBoundingBox()
		spot = buildSpot(math.clamp(math.max(ext.X, ext.Z) / 22, 1, 3))
		spot.Parent = workspace
		moveSpot(r)
		GameState:SetAttribute("RaidSuper", 0)
		GameState:SetAttribute("RaidSuperEnds", nil)
	end

	function J.stop()
		live = nil
		if spot then
			spot:Destroy()
			spot = nil
		end
		GameState:SetAttribute("RaidSuper", nil)
		GameState:SetAttribute("RaidSuperEnds", nil)
		GameState:SetAttribute("RaidSuperTaps", nil)
		GameState:SetAttribute("RaidRaiders", nil)
	end

	local function raidersNow()
		local n = 0
		for _, plr in ipairs(Players:GetPlayers()) do
			if deps.canFight(plr) then
				n += 1
			end
		end
		return n
	end

	-- the window closes: one giant combined hit from everyone who tapped
	local function smash(r)
		local taps = r.SuperTaps or {}
		r.SuperTaps, r.SuperUntil = nil, nil
		local list = {}
		for plr in pairs(taps) do
			if plr.Parent then
				table.insert(list, plr)
			end
		end
		local total = 0
		local shares = {}
		for _, plr in ipairs(list) do
			local d = math.max(deps.powerOf(plr) * SUPER_EACH, r.Max * SUPER_MIN)
			shares[plr] = d
			total += d
		end
		local cap = r.Max * SUPER_CAP
		local k = total > cap and cap / total or 1
		local dealt = 0
		for plr, d in pairs(shares) do
			local hit = math.max(1, math.floor(d * k))
			deps.addDamage(plr, hit)
			dealt += hit
		end
		r.Super = 0
		GameState:SetAttribute("RaidSuper", 0)
		GameState:SetAttribute("RaidSuperEnds", nil)
		GameState:SetAttribute("RaidSuperTaps", nil)
		Ctx.FxEvent:FireAllClients("RaidSuperHit", dealt, #list, r.Pos)
		Ctx.FxEvent:FireAllClients("Shake", 1.4, 0.9, r.Pos)
	end

	function J.tick(r)
		if r ~= live or not spot then
			return
		end
		local t = os.clock()
		if t >= (r.WeakUntil or 0) then
			moveSpot(r)
		end
		if r.WeakPart and r.WeakPart.Parent and r.WeakLocal then
			r.WeakPos = r.WeakPart.CFrame:PointToWorldSpace(r.WeakLocal)
			r.WeakFace = r.WeakPart.CFrame:VectorToWorldSpace(r.WeakLocalDir)
		end
		if r.WeakPos then
			local bob = math.sin(t * 3) * 0.4
			local cf = CFrame.new(r.WeakPos + Vector3.new(0, bob, 0)) * CFrame.Angles(0, t * 2, 0)
			spot.Gem.CFrame = cf
			spot.Ring.CFrame = CFrame.lookAt(r.WeakPos, r.WeakPos + r.WeakFace) * CFrame.Angles(0, math.pi / 2, t * 1.5)
		end
		if r.SuperUntil then
			GameState:SetAttribute("RaidRaiders", raidersNow())
			if t >= r.SuperUntil then
				smash(r)
			end
		end
	end

	-- a bat hit landed for dmg: returns the (maybe bigger) damage and what kind of hit it was
	function J.onHit(r, plr, root, dmg)
		if r ~= live then
			return dmg, "hit"
		end
		local kind = "hit"
		if r.WeakPos then
			local flat = ((root.Position - r.WeakPos) * Vector3.new(1, 0, 1)).Magnitude
			if flat <= WEAK_REACH and math.abs(root.Position.Y - r.WeakPos.Y) < 14 then
				dmg *= WEAK_MULT
				kind = "weak"
				moveSpot(r) -- (it hops away: chase it)
			end
		end
		-- the team meter (not while a SUPER SMASH window is open)
		if not r.SuperUntil then
			r.Super = math.min(1, (r.Super or 0) + dmg / math.max(1, r.Max * SUPER_FILL))
			GameState:SetAttribute("RaidSuper", math.floor(r.Super * 100) / 100)
			if r.Super >= 1 then
				r.SuperUntil = os.clock() + SUPER_WINDOW
				r.SuperTaps = {}
				GameState:SetAttribute("RaidSuperEnds", serverNow() + SUPER_WINDOW)
				GameState:SetAttribute("RaidSuperTaps", 0)
				GameState:SetAttribute("RaidRaiders", raidersNow())
			end
		end
		return dmg, kind
	end

	SuperEvent.OnServerEvent:Connect(function(plr)
		local r = live
		if not r or not r.SuperUntil or not r.SuperTaps or r.SuperTaps[plr] or not deps.canFight(plr) then
			return
		end
		r.SuperTaps[plr] = true
		local n = 0
		for _ in pairs(r.SuperTaps) do
			n += 1
		end
		GameState:SetAttribute("RaidSuperTaps", n)
		Ctx.FxEvent:FireClient(plr, "RaidSuperTapped")
	end)

	return J
end
