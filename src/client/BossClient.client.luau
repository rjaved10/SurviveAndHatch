-- =====================================================================
--  BOSS CLIENT - the look of the boss fights (GameServer BossFights runs the fight; this draws it).
--  Owner: "i want full animations for the fight i want it to look crazy".
--   * the BOSS: its stage's guardian (a jointed v9 rig: head / arms / legs / tail) cloned big and animated here at
--     full frame rate - rises out of the lava, roars, winds up every attack, slams, sweeps, slumps dizzy when
--     STUNNED, roars into each phase, explodes into studs when beaten
--   * every attack is READABLE: a wind-up pose + its warning on the ground (a ring to jump, meteor targets, a flame
--     cone, crack lines, a charge lane), then the hit with its own effects + camera shake
--   * the HUD (Figma "Boss HUD" mock-ups): boss name + HP bar with phase marks + phase chip, timer, fighters, your HP,
--     your pets, the "STUNNED - HIT IT!" banner, damage numbers. You hit it with your bat (click), nothing else.
--   * the BOSS GATES: solid for you until you've beaten that boss this rebirth (a wall only your game has)
-- =====================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")
local Debris = game:GetService("Debris")
local Lighting = game:GetService("Lighting")
local Config = require(ReplicatedStorage:WaitForChild("Config"))
local SoundFX = require(ReplicatedStorage:WaitForChild("SoundFX"))

local player = Players.LocalPlayer
local Remotes = ReplicatedStorage:WaitForChild("Remotes")
local BossEvent = Remotes:WaitForChild("BossEvent", 60)
if not BossEvent then
	return
end
local BF = Config.BossFight
local R = math.rad
local function now()
	return workspace:GetServerTimeNow()
end
local function ease(x)
	x = math.clamp(x, 0, 1)
	return x * x * (3 - 2 * x)
end
local function easeIn(x)
	x = math.clamp(x, 0, 1)
	return x * x * x
end
local function easeOutBack(x)
	x = math.clamp(x, 0, 1)
	local c = 1.7
	return 1 + (c + 1) * (x - 1) ^ 3 + c * (x - 1) ^ 2
end

-- ---------------------------------------------------------------- little effect helpers
local fxFolder = Instance.new("Folder")
fxFolder.Name = "BossFX"
fxFolder.Parent = workspace
local function fxPart(props)
	local p = Instance.new("Part")
	p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.CastShadow = true, false, false, false, false
	p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
	p.Material = Enum.Material.Neon
	for k, v in pairs(props) do
		(p :: any)[k] = v
	end
	p.Parent = props.Parent or fxFolder
	return p
end
local function disc(center, radius, color, tr, h)
	return fxPart({
		Shape = Enum.PartType.Cylinder,
		Size = Vector3.new(h or 0.2, radius * 2, radius * 2),
		CFrame = CFrame.new(center) * CFrame.Angles(0, 0, math.pi / 2),
		Color = color,
		Transparency = tr or 0.5,
	})
end
local function tween(obj, t, props, style, dir)
	local tw = TweenService:Create(
		obj,
		TweenInfo.new(t, style or Enum.EasingStyle.Quad, dir or Enum.EasingDirection.Out),
		props
	)
	tw:Play()
	return tw
end
local function burst(pos, color, n, speed, size, tex)
	local a = fxPart({ Size = Vector3.new(1, 1, 1), CFrame = CFrame.new(pos), Transparency = 1 })
	local pe = Instance.new("ParticleEmitter")
	pe.Texture = tex or "rbxasset://textures/particles/sparkles_main.dds"
	pe.Color = ColorSequence.new(color, Color3.fromRGB(255, 240, 180))
	pe.Size = NumberSequence.new(size or 1.6, 0)
	pe.Lifetime = NumberRange.new(0.4, 0.9)
	pe.Speed = NumberRange.new((speed or 40) * 0.6, speed or 40)
	pe.SpreadAngle = Vector2.new(180, 180)
	pe.LightEmission = 1
	pe.Rate = 0
	pe.Drag = 3
	pe.Parent = a
	pe:Emit(n or 30)
	Debris:AddItem(a, 1.5)
end
local function boom(pos, color, radius)
	local s = fxPart({ Shape = Enum.PartType.Ball, Size = Vector3.one * 2, CFrame = CFrame.new(pos), Color = color })
	tween(s, 0.35, { Size = Vector3.one * radius * 2, Transparency = 1 })
	Debris:AddItem(s, 0.4)
	burst(pos, color, 26, 60, 2.4, "rbxasset://textures/particles/fire_main.dds")
end

-- camera shake (added on top of the camera each frame)
local shakeUntil, shakePow = 0, 0
local function shake(pow, dur)
	shakePow = math.max(pow, os.clock() < shakeUntil and shakePow or 0)
	shakeUntil = math.max(shakeUntil, os.clock() + dur)
end
RunService:BindToRenderStep("BossShake", Enum.RenderPriority.Camera.Value + 2, function()
	if os.clock() < shakeUntil then
		local cam = workspace.CurrentCamera
		local k = shakePow * math.clamp((shakeUntil - os.clock()) / 0.3, 0, 1)
		cam.CFrame = cam.CFrame * CFrame.Angles(R(math.random(-10, 10) / 10 * k), R(math.random(-10, 10) / 10 * k), 0)
	end
end)
local flash = Instance.new("ColorCorrectionEffect")
flash.Name = "BossFlash"
flash.Parent = Lighting
local function screenFlash(color, bright)
	flash.TintColor = color or Color3.new(1, 1, 1)
	flash.Brightness = bright or 0.4
	tween(flash, 0.5, { TintColor = Color3.new(1, 1, 1), Brightness = 0 })
end

-- ---------------------------------------------------------------- the HUD (Figma "Boss HUD" mock-ups)
local GLASS = Color3.fromRGB(10, 12, 20)
local gui = Instance.new("ScreenGui")
gui.Name = "BossHUD"
gui.ResetOnSpawn = false
gui.IgnoreGuiInset = true
gui.DisplayOrder = 20
gui.Enabled = false
gui.Parent = player:WaitForChild("PlayerGui")
local function new(class, props, kids)
	local o = Instance.new(class)
	for k, v in pairs(props) do
		if k ~= "Parent" then
			(o :: any)[k] = v
		end
	end
	for _, c in ipairs(kids or {}) do
		c.Parent = o
	end
	o.Parent = props.Parent
	return o
end
local function corner(r)
	return new("UICorner", { CornerRadius = r and UDim.new(0, r) or UDim.new(1, 0) })
end
local function glass(props)
	props.BackgroundColor3 = GLASS
	props.BackgroundTransparency = 0.45
	return new("Frame", props, { corner(14) })
end
local function label(props)
	props.BackgroundTransparency = 1
	props.Font = props.Font or Enum.Font.FredokaOne
	props.TextColor3 = props.TextColor3 or Color3.new(1, 1, 1)
	props.TextScaled = props.TextScaled ~= false
	local t = new("TextLabel", props)
	new("UIStroke", { Thickness = 2, Color = Color3.fromRGB(20, 14, 10), Parent = t })
	return t
end
local function bar(parent, props, c1, c2)
	local back = new("Frame", {
		Size = props.Size,
		Position = props.Position,
		AnchorPoint = props.AnchorPoint,
		BackgroundColor3 = Color3.new(1, 1, 1),
		BackgroundTransparency = 0.86,
		Parent = parent,
	}, { corner() })
	local fill = new("Frame", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = Color3.new(1, 1, 1), Parent = back }, {
		corner(),
		new("UIGradient", { Color = ColorSequence.new(c1, c2) }),
	})
	return back, fill
end
local scaleUI = new("UIScale", { Parent = gui })
local function rescale()
	local v = workspace.CurrentCamera.ViewportSize
	scaleUI.Scale = math.clamp(math.min(v.X / 1280, v.Y / 720), 0.55, 1.2)
end
rescale()
workspace.CurrentCamera:GetPropertyChangedSignal("ViewportSize"):Connect(rescale)
local root = new("Frame", {
	Size = UDim2.fromOffset(1280, 720),
	AnchorPoint = Vector2.new(0.5, 0.5),
	Position = UDim2.fromScale(0.5, 0.5),
	BackgroundTransparency = 1,
	Parent = gui,
})
-- (the 1280x720 design canvas, scaled to fit - except the edges, which hug the real screen)
local top = glass({
	Size = UDim2.fromOffset(620, 84),
	AnchorPoint = Vector2.new(0.5, 0),
	Position = UDim2.new(0.5, 0, 0, 14),
	Parent = root,
})
local bossName = label({
	Size = UDim2.fromOffset(460, 30),
	Position = UDim2.fromOffset(20, 8),
	TextXAlignment = Enum.TextXAlignment.Left,
	Text = "",
	Parent = top,
})
local phaseChip = new("Frame", {
	Size = UDim2.fromOffset(116, 28),
	Position = UDim2.fromOffset(490, 10),
	BackgroundColor3 = Color3.fromRGB(255, 140, 40),
	Parent = top,
}, { corner() })
local phaseText = label({
	Size = UDim2.new(1, -8, 1, -6),
	Position = UDim2.fromOffset(4, 3),
	Text = "PHASE 1 / 3",
	TextColor3 = Color3.fromRGB(40, 20, 10),
	Parent = phaseChip,
})
phaseText:FindFirstChildOfClass("UIStroke").Enabled = false
local hpBack, hpFill = bar(
	top,
	{ Size = UDim2.fromOffset(580, 22), Position = UDim2.fromOffset(20, 50) },
	Color3.fromRGB(255, 210, 80),
	Color3.fromRGB(255, 70, 40)
)
for _, p in ipairs({ 0.33, 0.66 }) do
	new("Frame", {
		Size = UDim2.fromOffset(4, 30),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.new(p, 0, 0.5, 0),
		BackgroundColor3 = Color3.new(1, 1, 1),
		ZIndex = 3,
		Parent = hpBack,
	}, { corner(2) })
end
local hpPct = label({
	Size = UDim2.fromOffset(70, 18),
	AnchorPoint = Vector2.new(1, 0.5),
	Position = UDim2.new(1, -8, 0.5, 0),
	Text = "100%",
	ZIndex = 4,
	Parent = hpBack,
})
local timer = glass({
	Size = UDim2.fromOffset(112, 40),
	AnchorPoint = Vector2.new(1, 0),
	Position = UDim2.new(1, -16, 0, 18),
	Parent = gui,
})
local timerText =
	label({ Size = UDim2.new(1, -16, 1, -10), Position = UDim2.fromOffset(8, 5), Text = "⏱ 2:30", Parent = timer })
local fighters = glass({ Size = UDim2.fromOffset(230, 150), Position = UDim2.fromOffset(16, 130), Parent = gui })
label({
	Size = UDim2.fromOffset(150, 20),
	Position = UDim2.fromOffset(14, 8),
	Text = "FIGHTERS",
	TextColor3 = Color3.fromRGB(255, 220, 120),
	TextXAlignment = Enum.TextXAlignment.Left,
	Parent = fighters,
})
local fighterRows = new("Frame", {
	Size = UDim2.new(1, -20, 1, -36),
	Position = UDim2.fromOffset(10, 32),
	BackgroundTransparency = 1,
	Parent = fighters,
}, {
	new("UIListLayout", { Padding = UDim.new(0, 6) }),
})
local myHP = glass({
	Size = UDim2.fromOffset(300, 60),
	AnchorPoint = Vector2.new(0, 1),
	Position = UDim2.new(0, 16, 1, -96),
	Parent = gui,
})
label({
	Size = UDim2.fromOffset(30, 30),
	Position = UDim2.fromOffset(12, 15),
	Text = "❤",
	TextColor3 = Color3.fromRGB(255, 80, 90),
	Parent = myHP,
})
local _, myFill = bar(
	myHP,
	{ Size = UDim2.fromOffset(200, 18), Position = UDim2.fromOffset(50, 21) },
	Color3.fromRGB(140, 240, 110),
	Color3.fromRGB(60, 190, 70)
)
local myText =
	label({ Size = UDim2.fromOffset(40, 22), Position = UDim2.fromOffset(254, 19), Text = "100", Parent = myHP })
local petsBox = glass({
	Size = UDim2.fromOffset(300, 74),
	AnchorPoint = Vector2.new(0, 1),
	Position = UDim2.new(0, 16, 1, -16),
	Parent = gui,
})
local petSlots = {}
for i = 1, 3 do
	local s = new("Frame", {
		Size = UDim2.fromOffset(84, 58),
		Position = UDim2.fromOffset(12 + (i - 1) * 94, 8),
		BackgroundColor3 = Color3.new(1, 1, 1),
		BackgroundTransparency = 0.92,
		Parent = petsBox,
	}, { corner(10) })
	local nm = label({ Size = UDim2.new(1, -8, 0, 22), Position = UDim2.fromOffset(4, 6), Text = "", Parent = s })
	local _, f = bar(
		s,
		{ Size = UDim2.new(1, -16, 0, 7), Position = UDim2.new(0, 8, 1, -14) },
		Color3.fromRGB(140, 240, 110),
		Color3.fromRGB(60, 190, 70)
	)
	local ko = label({
		Size = UDim2.new(1, 0, 0, 18),
		Position = UDim2.fromOffset(0, 28),
		Text = "",
		TextColor3 = Color3.fromRGB(255, 110, 110),
		Parent = s,
	})
	petSlots[i] = { Frame = s, Name = nm, Fill = f, KO = ko }
end
local stunBanner = label({
	Size = UDim2.fromOffset(760, 80),
	AnchorPoint = Vector2.new(0.5, 0.5),
	Position = UDim2.fromScale(0.5, 0.56),
	Font = Enum.Font.LuckiestGuy,
	Text = "STUNNED — HIT IT!",
	TextColor3 = Color3.fromRGB(255, 226, 60),
	Visible = false,
	Parent = root,
})
stunBanner:FindFirstChildOfClass("UIStroke").Thickness = 5
stunBanner:FindFirstChildOfClass("UIStroke").Color = Color3.fromRGB(140, 30, 20)
local stunScale = new("UIScale", { Parent = stunBanner })
local _, stunFill = bar(
	root,
	{ Size = UDim2.fromOffset(320, 14), AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0.56, 46) },
	Color3.fromRGB(255, 240, 120),
	Color3.fromRGB(255, 200, 40)
)
local stunBack = stunFill.Parent
stunBack.Visible = false
local bigText = label({
	Size = UDim2.fromOffset(900, 110),
	AnchorPoint = Vector2.new(0.5, 0.5),
	Position = UDim2.fromScale(0.5, 0.36),
	Font = Enum.Font.LuckiestGuy,
	Text = "",
	Visible = false,
	Parent = root,
})
bigText:FindFirstChildOfClass("UIStroke").Thickness = 6
local bigScale = new("UIScale", { Parent = bigText })
local function bigCard(text, color, dur)
	bigText.Text = text
	bigText.TextColor3 = color or Color3.fromRGB(255, 226, 60)
	bigText.Visible = true
	bigText.TextTransparency = 0
	bigScale.Scale = 0.3
	tween(bigScale, 0.35, { Scale = 1 }, Enum.EasingStyle.Back)
	task.delay(dur or 1.8, function()
		if bigText.Text == text then
			tween(bigText, 0.4, { TextTransparency = 1 })
			task.delay(0.42, function()
				if bigText.Text == text then
					bigText.Visible = false
				end
			end)
		end
	end)
end
local vignette = new("ImageLabel", {
	Size = UDim2.fromScale(1, 1),
	BackgroundTransparency = 1,
	Image = "rbxassetid://1526405635",
	ImageColor3 = Color3.fromRGB(255, 30, 30),
	ImageTransparency = 1,
	Parent = gui,
})

-- floating numbers over the boss (yours gold, your pets' green, others' white)
local function popNumber(pos, text, color, big)
	local a = fxPart({ Size = Vector3.one, CFrame = CFrame.new(pos), Transparency = 1 })
	local bb = new("BillboardGui", {
		Size = UDim2.fromScale(big and 9 or 6, big and 3.4 or 2.2),
		AlwaysOnTop = true,
		LightInfluence = 0,
		Adornee = a,
		Parent = a,
	})
	local t = label({
		Size = UDim2.fromScale(1, 1),
		Font = Enum.Font.LuckiestGuy,
		Text = text,
		TextColor3 = color,
		Parent = bb,
	})
	local sc = new("UIScale", { Scale = 0.4, Parent = t })
	tween(sc, 0.2, { Scale = 1 }, Enum.EasingStyle.Back)
	tween(a, 0.9, { CFrame = CFrame.new(pos + Vector3.new(math.random(-4, 4), 7, math.random(-4, 4))) })
	task.delay(0.55, function()
		tween(t, 0.35, { TextTransparency = 1 })
	end)
	Debris:AddItem(a, 1)
end

-- ---------------------------------------------------------------- the boss rig (its guardian, big)
local Fight -- the fight on screen: { Key, Center, Boss = rig, Anim, ... }
local function buildRig(key)
	local assets = ReplicatedStorage:FindFirstChild("V17Assets")
	local tmpl = assets and assets:FindFirstChild("Guardians") and assets.Guardians:FindFirstChild(key)
	if not tmpl then
		return nil
	end
	local b = Config.Bosses[key]
	local m = tmpl:Clone()
	for _, n in ipairs({ "Sleep", "Notice" }) do
		local x = m:FindFirstChild(n)
		if x then
			x:Destroy()
		end
	end
	local rootPart = m:FindFirstChild("Root") or m.PrimaryPart
	if not rootPart then
		return nil
	end
	m.PrimaryPart = rootPart
	pcall(function()
		m:ScaleTo(m:GetScale() * (b.Scale or 1.6))
	end)
	local list = {}
	local minY = math.huge
	for _, p in ipairs(m:GetDescendants()) do
		if p:IsA("BasePart") then
			p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch = true, false, false, false
			if p ~= rootPart then
				local rel = rootPart.CFrame:ToObjectSpace(p.CFrame)
				local jl = p:GetAttribute("Joint")
				local limb = p:GetAttribute("Limb")
				table.insert(list, {
					Part = p,
					Rel = rel,
					Limb = limb,
					Joint = (limb and typeof(jl) == "Vector3") and (rel * (jl * (b.Scale or 1.6))) or nil,
				})
				minY = math.min(minY, p.Position.Y - p.Size.Y / 2 - rootPart.Position.Y)
			end
		elseif p:IsA("Script") or p:IsA("LocalScript") then
			p:Destroy()
		end
	end
	local _, ext = m:GetBoundingBox()
	local hl = Instance.new("Highlight")
	hl.FillColor = Color3.new(1, 1, 1)
	hl.FillTransparency = 1
	hl.OutlineTransparency = 1
	hl.DepthMode = Enum.HighlightDepthMode.Occluded
	hl.Parent = m
	m.Parent = fxFolder
	return { Model = m, Root = rootPart, Parts = list, Lift = -minY, Height = ext.Y, Highlight = hl }
end
-- one frame of the boss: where it stands, how it leans, how each limb turns
local function poseRig(rig, pos, face, lean, lift, twist, P, squash, roll)
	local base = CFrame.lookAt(pos, pos + face) * CFrame.Angles(0, math.pi, 0) -- (its front is +Z)
	local rootCF = base
		* CFrame.new(0, rig.Lift + (lift or 0), 0)
		* CFrame.Angles(0, twist or 0, 0)
		* CFrame.Angles(lean or 0, 0, roll or 0)
	rig.Root.CFrame = rootCF
	local parts, cfs = {}, {}
	local sq = squash or 1
	for _, x in ipairs(rig.Parts) do
		local rel = x.Rel
		local turn = P and x.Limb and P[x.Limb]
		if turn and x.Joint then
			rel = CFrame.new(x.Joint) * turn * CFrame.new(-x.Joint) * rel
		end
		if sq ~= 1 then
			rel = CFrame.new(rel.Position * Vector3.new(1 / math.sqrt(sq), sq, 1 / math.sqrt(sq)))
				* (rel - rel.Position)
		end
		table.insert(parts, x.Part)
		table.insert(cfs, rootCF * rel)
	end
	workspace:BulkMoveTo(parts, cfs, Enum.BulkMoveMode.FireCFrameChanged)
end

-- ---------------------------------------------------------------- attack visuals (warnings + hits)
local function groundY()
	return Fight.Center.Y + 0.15
end
local function warnRing(center, radius, color, life)
	local d = disc(center, radius, color or Color3.fromRGB(255, 50, 30), 0.65)
	local edge = disc(center + Vector3.new(0, 0.02, 0), radius, color or Color3.fromRGB(255, 60, 30), 0.15, 0.25)
	edge.Size = Vector3.new(0.25, radius * 2, radius * 2)
	-- the edge "fills in" toward the hit
	local fill = disc(center + Vector3.new(0, 0.04, 0), 0.5, Color3.fromRGB(255, 120, 60), 0.35)
	tween(fill, life, { Size = Vector3.new(0.2, radius * 2, radius * 2) }, Enum.EasingStyle.Linear)
	for _, p in ipairs({ d, edge, fill }) do
		Debris:AddItem(p, life + 0.05)
	end
end
local ATTACK = {}
-- LAVA SLAM: both arms rise way up, it lifts off the ground... SLAM. A shockwave rolls out - JUMP it. Arms stuck in
-- the floor: stunned.
ATTACK.LavaSlam = {
	Pose = function(t, wind)
		local P = {}
		if t < wind then
			local k = easeOutBack(t / (wind * 0.7))
			P.ArmN = CFrame.Angles(R(-165) * k, 0, R(-20) * k)
			P.ArmP = CFrame.Angles(R(-165) * k, 0, R(20) * k)
			P.Head = CFrame.Angles(R(-20) * k, 0, 0)
			P.Tail = CFrame.Angles(R(-30) * k, 0, 0)
			return P, -R(14) * k, 3.5 * ease(t / wind)
		end
		local k = easeIn((t - wind) / 0.12)
		P.ArmN = CFrame.Angles(R(-165) + R(120) * k, 0, R(-20))
		P.ArmP = CFrame.Angles(R(-165) + R(120) * k, 0, R(20))
		P.Head = CFrame.Angles(R(-20) + R(40) * k, 0, 0)
		return P, -R(14) + R(36) * k, 3.5 * (1 - k)
	end,
	Warn = function(data)
		-- the ground under it glows; "JUMP!" (the ring that's coming)
		local c = (data.Origin or Fight.Center) + Vector3.new(0, 0.15, 0)
		warnRing(c, 10, Color3.fromRGB(255, 90, 30), data.Wind)
		popNumber((data.Origin or Fight.Center) + Vector3.new(0, 4, 18), "JUMP!", Color3.fromRGB(255, 255, 255), true)
	end,
	Hit = function(data)
		local c = (data.Origin or Fight.Center) + Vector3.new(0, 0.6, 0)
		shake(2.6, 0.5)
		screenFlash(Color3.fromRGB(255, 200, 150), 0.3)
		SoundFX.Play("Explosion")
		boom(c, Color3.fromRGB(255, 120, 40), 14)
		-- THE SHOCKWAVE: a ring of lava rolling out to the wall (the server checks the same radius)
		local ring = fxPart({
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(3, 12, 12),
			CFrame = CFrame.new(c + Vector3.new(0, 1.2, 0)) * CFrame.Angles(0, 0, math.pi / 2),
			Color = Color3.fromRGB(255, 110, 30),
			Transparency = 0.2,
		})
		local hole = fxPart({
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(3.2, 3, 3),
			CFrame = ring.CFrame,
			Color = Color3.fromRGB(40, 20, 15),
			Transparency = 0.15,
		})
		local R2 = (BF.ArenaRadius + 4) * 2
		tween(ring, 0.75, { Size = Vector3.new(3, R2 + 9, R2 + 9) }, Enum.EasingStyle.Linear)
		tween(hole, 0.75, { Size = Vector3.new(3.2, R2 - 9, R2 - 9) }, Enum.EasingStyle.Linear)
		task.delay(0.7, function()
			tween(ring, 0.2, { Transparency = 1 })
			tween(hole, 0.2, { Transparency = 1 })
		end)
		Debris:AddItem(ring, 1)
		Debris:AddItem(hole, 1)
		-- rocks flung up round the impact
		for _ = 1, 10 do
			local a = math.random() * math.pi * 2
			local rock = fxPart({
				Size = Vector3.new(2, 2, 2) * (0.6 + math.random()),
				CFrame = CFrame.new(c + Vector3.new(math.cos(a) * 8, 0, math.sin(a) * 8)),
				Color = Color3.fromRGB(70, 45, 35),
				Material = Enum.Material.Basalt,
			})
			tween(
				rock,
				0.5,
				{ CFrame = rock.CFrame * CFrame.new(math.cos(a) * 12, 10, math.sin(a) * 12) * CFrame.Angles(3, 2, 1) }
			)
			task.delay(0.5, function()
				tween(
					rock,
					0.4,
					{ CFrame = rock.CFrame * CFrame.new(0, -12, 0), Transparency = 1 },
					Enum.EasingStyle.Quad,
					Enum.EasingDirection.In
				)
			end)
			Debris:AddItem(rock, 1)
		end
	end,
}
-- METEOR RAIN: it throws its head back and roars, arms out; targets glow on the ground; meteors scream down.
ATTACK.MeteorRain = {
	Pose = function(t, wind)
		local k = easeOutBack(t / 0.5)
		local P = {
			ArmN = CFrame.Angles(R(-120) * k, 0, R(-60) * k),
			ArmP = CFrame.Angles(R(-120) * k, 0, R(60) * k),
			Head = CFrame.Angles(R(-35) * k + R(4) * math.sin(t * 30), 0, 0),
			Tail = CFrame.Angles(0, R(30) * math.sin(t * 10), 0),
		}
		return P, -R(10) * k, 1.5 * k
	end,
	Warn = function(data)
		SoundFX.Play("BossRoar")
		shake(0.6, data.Wind)
		for i, s in ipairs(data.Spots) do
			local c = Fight.Center + s + Vector3.new(0, 0.15, 0)
			warnRing(c, data.Radius, nil, data.Wind)
			-- each meteor falls from high up so it lands exactly at the hit
			local fall = math.min(0.65, data.Wind)
			task.delay(data.Wind - fall + (i % 3) * 0.02, function()
				if not Fight then
					return
				end
				local m = fxPart({
					Shape = Enum.PartType.Ball,
					Size = Vector3.one * 5,
					CFrame = CFrame.new(c + Vector3.new(30, 120, -20)),
					Color = Color3.fromRGB(255, 130, 40),
				})
				local fire = Instance.new("Fire")
				fire.Size, fire.Heat, fire.Color = 12, 18, Color3.fromRGB(255, 120, 30)
				fire.Parent = m
				local trail = fxPart({
					Size = Vector3.new(2.6, 2.6, 26),
					Color = Color3.fromRGB(255, 200, 80),
					Transparency = 0.3,
				})
				local t0 = os.clock()
				local conn
				conn = RunService.RenderStepped:Connect(function()
					local u = math.clamp((os.clock() - t0) / fall, 0, 1)
					local p = (c + Vector3.new(30, 120, -20)):Lerp(c, u * u)
					m.CFrame = CFrame.new(p)
					trail.CFrame = CFrame.lookAt(p, c) * CFrame.new(0, 0, 13 * -1 + 26)
					if u >= 1 then
						conn:Disconnect()
						m:Destroy()
						trail:Destroy()
					end
				end)
			end)
		end
	end,
	Hit = function(data)
		shake(1.8, 0.4)
		SoundFX.Play("Explosion")
		for _, s in ipairs(data.Spots) do
			local c = Fight.Center + s + Vector3.new(0, 1, 0)
			boom(c, Color3.fromRGB(255, 120, 40), data.Radius + 2)
			-- a scorch mark that cools down
			local sc = disc(c - Vector3.new(0, 0.8, 0), data.Radius * 0.8, Color3.fromRGB(255, 80, 20), 0.2)
			tween(sc, 2.5, { Color = Color3.fromRGB(40, 25, 20), Transparency = 1 })
			Debris:AddItem(sc, 2.6)
		end
	end,
}
-- FLAME SWEEP: it turns on someone, twists right back, then sweeps a wall of fire through a big cone in front.
ATTACK.FlameSweep = {
	Pose = function(t, wind)
		local P = {}
		if t < wind then
			local k = easeOutBack(t / (wind * 0.8))
			P.ArmP = CFrame.Angles(R(-90) * k, R(70) * k, 0)
			P.ArmN = CFrame.Angles(R(-30) * k, 0, R(-20) * k)
			P.Head = CFrame.Angles(R(10) * k, R(-25) * k, 0)
			return P, R(6) * k, 0, -R(55) * k
		end
		local k = ease((t - wind) / 0.25)
		P.ArmP = CFrame.Angles(R(-90), R(70) - R(150) * k, 0)
		P.ArmN = CFrame.Angles(R(-30), 0, R(-20))
		P.Head = CFrame.Angles(R(10), R(-25) + R(50) * k, 0)
		return P, R(12), 0, -R(55) + R(110) * k
	end,
	Face = function(data)
		return data.Dir
	end,
	Warn = function(data)
		-- the cone on the ground: a fan of thin red rays
		local c = (data.Origin or Fight.Center) + Vector3.new(0, 0.18, 0)
		local half = R(data.Angle / 2)
		local base = math.atan2(data.Dir.Z, data.Dir.X)
		for i = 0, 12 do
			local a = base - half + (i / 12) * half * 2
			local dir = Vector3.new(math.cos(a), 0, math.sin(a))
			local ray = fxPart({
				Size = Vector3.new(4.2, 0.2, data.Length),
				CFrame = CFrame.lookAt(c + dir * data.Length / 2, c + dir * data.Length),
				Color = Color3.fromRGB(255, 60, 30),
				Transparency = 0.6,
			})
			tween(ray, data.Wind, { Transparency = 0.3, Color = Color3.fromRGB(255, 140, 40) }, Enum.EasingStyle.Linear)
			Debris:AddItem(ray, data.Wind + 0.05)
		end
	end,
	Hit = function(data)
		shake(1.4, 0.4)
		SoundFX.Play("Fire")
		local c = (data.Origin or Fight.Center) + Vector3.new(0, 3, 0)
		local half = R(data.Angle / 2)
		local base = math.atan2(data.Dir.Z, data.Dir.X)
		for i = 0, 8 do
			local a = base - half + (i / 8) * half * 2
			local dir = Vector3.new(math.cos(a), 0, math.sin(a))
			task.delay(i * 0.025, function()
				for d = 8, data.Length, 7 do
					local f = fxPart({
						Shape = Enum.PartType.Ball,
						Size = Vector3.one * 3,
						CFrame = CFrame.new(c + dir * d),
						Color = Color3.fromRGB(255, 150 - d, 40),
						Transparency = 0.1,
					})
					tween(f, 0.45, {
						Size = Vector3.one * (5 + d * 0.12),
						Transparency = 1,
						CFrame = f.CFrame + Vector3.new(0, 4, 0),
					})
					Debris:AddItem(f, 0.5)
				end
			end)
		end
	end,
}
-- ERUPTION: it stomps, cracks race out across the floor, then lava geysers blast up out of every crack. Stunned after.
ATTACK.Eruption = {
	Pose = function(t, wind)
		local P = {}
		local s = t < wind and math.sin(t / wind * math.pi * 3) or 0
		P.LegN = CFrame.Angles(R(-40) * math.max(s, 0), 0, 0)
		P.LegP = CFrame.Angles(R(-40) * math.max(-s, 0), 0, 0)
		P.ArmN = CFrame.Angles(R(-50), 0, R(-40))
		P.ArmP = CFrame.Angles(R(-50), 0, R(40))
		P.Head = CFrame.Angles(R(15), 0, 0)
		return P, R(8), math.abs(s) * 1.2
	end,
	Warn = function(data)
		local c = (data.Origin or Fight.Center) + Vector3.new(0, 0.2, 0)
		for _, a in ipairs(data.Angles) do
			local dir = Vector3.new(math.cos(a), 0, math.sin(a))
			local crack = fxPart({
				Size = Vector3.new(data.Width * 0.35, 0.2, 1),
				CFrame = CFrame.lookAt(c, c + dir),
				Color = Color3.fromRGB(255, 120, 30),
				Transparency = 0.2,
			})
			local L = BF.ArenaRadius
			tween(
				crack,
				data.Wind * 0.8,
				{ Size = Vector3.new(data.Width * 0.35, 0.2, L), CFrame = CFrame.lookAt(c + dir * L / 2, c + dir * L) }
			)
			local zone = fxPart({
				Size = Vector3.new(data.Width, 0.15, L),
				CFrame = CFrame.lookAt(c + dir * L / 2, c + dir * L),
				Color = Color3.fromRGB(255, 50, 30),
				Transparency = 0.75,
			})
			Debris:AddItem(crack, data.Wind + 0.6)
			Debris:AddItem(zone, data.Wind + 0.05)
		end
	end,
	Hit = function(data)
		shake(2.2, 0.6)
		SoundFX.Play("Explosion")
		local c = (data.Origin or Fight.Center)
		for _, a in ipairs(data.Angles) do
			local dir = Vector3.new(math.cos(a), 0, math.sin(a))
			for d = 8, BF.ArenaRadius, 9 do
				task.delay(d / 200, function()
					local g = fxPart({
						Size = Vector3.new(data.Width * 0.8, 2, data.Width * 0.8),
						CFrame = CFrame.new(c + dir * d + Vector3.new(0, 1, 0)),
						Color = Color3.fromRGB(255, 140, 40),
					})
					tween(g, 0.18, {
						Size = Vector3.new(data.Width * 0.7, 26, data.Width * 0.7),
						CFrame = CFrame.new(c + dir * d + Vector3.new(0, 13, 0)),
					})
					task.delay(0.25, function()
						tween(g, 0.35, { Size = Vector3.new(1, 30, 1), Transparency = 1 })
					end)
					Debris:AddItem(g, 0.7)
					burst(
						c + dir * d + Vector3.new(0, 6, 0),
						Color3.fromRGB(255, 120, 40),
						6,
						30,
						1.6,
						"rbxasset://textures/particles/fire_main.dds"
					)
				end)
			end
		end
	end,
}
-- CHARGE (phase 3): its disaster - the stage's own monster - storms across the arena along a lane.
local disasterRig
local function disasterModel(key)
	local dis = ReplicatedStorage.V17Assets:FindFirstChild("Disasters")
	local t = dis and dis:FindFirstChild(key)
	if not t then
		return nil
	end
	local m = t:Clone()
	for _, d in ipairs(m:GetDescendants()) do
		if d:IsA("BasePart") then
			d.Anchored, d.CanCollide, d.CanQuery, d.CanTouch = true, false, false, false
		end
	end
	local _, ext = m:GetBoundingBox()
	pcall(function()
		m:ScaleTo(m:GetScale() * 16 / math.max(ext.Y, 1))
	end)
	m.Parent = fxFolder
	return m
end
ATTACK.Charge = {
	Pose = function(t)
		local P = { ArmP = CFrame.Angles(R(-80), 0, R(20)), Head = CFrame.Angles(R(-10), 0, 0) }
		return P, 0, 0
	end,
	Warn = function(data)
		local c = Fight.Center + data.Point + Vector3.new(0, 0.2, 0)
		local L = BF.ArenaRadius * 2.4
		local lane = fxPart({
			Size = Vector3.new(data.Width, 0.2, L),
			CFrame = CFrame.lookAt(c, c + data.Dir),
			Color = Color3.fromRGB(255, 50, 30),
			Transparency = 0.7,
		})
		tween(lane, data.Wind, { Transparency = 0.35 }, Enum.EasingStyle.Linear)
		Debris:AddItem(lane, data.Wind + 0.05)
		popNumber(c + Vector3.new(0, 4, 0), "MOVE!", Color3.fromRGB(255, 255, 255), true)
		-- it charges in from the arena's edge and out the other side
		if disasterRig then
			local from = c - data.Dir * L / 2 + Vector3.new(0, 0, 0)
			local to = c + data.Dir * L / 2
			disasterRig:PivotTo(CFrame.lookAt(from, to) * CFrame.Angles(0, math.pi, 0))
			disasterRig:SetAttribute("Charging", true)
			task.delay(data.Wind - 0.15, function()
				if not disasterRig then
					return
				end
				local t0 = os.clock()
				local conn
				conn = RunService.RenderStepped:Connect(function()
					local u = math.clamp((os.clock() - t0) / 0.5, 0, 1)
					if not disasterRig then
						conn:Disconnect()
						return
					end
					disasterRig:PivotTo(
						CFrame.lookAt(from:Lerp(to, u), to) * CFrame.Angles(0, math.pi, 0) * CFrame.Angles(u * 12, 0, 0)
					)
					if u >= 1 then
						conn:Disconnect()
						disasterRig:SetAttribute("Charging", nil)
					end
				end)
			end)
		end
	end,
	Hit = function()
		shake(1.6, 0.4)
		SoundFX.Play("Rumble")
	end,
}

-- ---------------------------------------------------------------- the fight on screen
local Anim = { Kind = "Idle", T0 = 0 }
local function setAnim(kind, data, t0)
	Anim = { Kind = kind, Data = data, T0 = t0 or now() }
end
local function myPetsUI(pets)
	petsBox.Visible = pets ~= nil and #pets > 0 -- (no pets in your pen: no empty box)
	for i, s in ipairs(petSlots) do
		local p = pets and pets[i]
		s.Frame.Visible = p ~= nil
		if p then
			local def = Config.GetPetDef and Config.GetPetDef(p.Name)
			s.Name.Text = p.Name
			local ko = p.KOUntil and p.KOUntil > now()
			s.KO.Text = ko and ("KO " .. math.ceil(p.KOUntil - now()) .. "s") or ""
			s.Fill.Parent.Visible = not ko
			s.Frame.BackgroundTransparency = ko and 0.97 or 0.9
			local _ = def
		end
	end
end
local function showState(st)
	if not Fight then
		return
	end
	Fight.State = st
	local k = math.clamp(st.HP / math.max(st.MaxHP, 1), 0, 1)
	tween(hpFill, 0.2, { Size = UDim2.fromScale(k, 1) })
	hpPct.Text = math.ceil(k * 100) .. "%"
	phaseText.Text = "PHASE " .. st.Phase .. " / 3"
	Fight.EndsAt = st.EndsAt
	for _, c in ipairs(fighterRows:GetChildren()) do
		if c:IsA("Frame") then
			c:Destroy()
		end
	end
	local top1 = math.max(1, (st.Fighters[1] and st.Fighters[1].Dmg) or 1)
	for i, f in ipairs(st.Fighters) do
		if i > 4 then
			break
		end
		local row = new("Frame", { Size = UDim2.new(1, 0, 0, 22), BackgroundTransparency = 1, Parent = fighterRows })
		local col = f.UserId == player.UserId and Color3.fromRGB(255, 200, 60) or Color3.fromRGB(120, 200, 255)
		new("Frame", {
			Size = UDim2.fromOffset(20, 20),
			BackgroundColor3 = f.KO and Color3.fromRGB(110, 110, 120) or col,
			Parent = row,
		}, { corner() })
		label({
			Size = UDim2.fromOffset(84, 18),
			Position = UDim2.fromOffset(26, 2),
			Text = f.UserId == player.UserId and "You" or f.Name,
			TextXAlignment = Enum.TextXAlignment.Left,
			Parent = row,
		})
		local _, fl = bar(row, { Size = UDim2.fromOffset(92, 10), Position = UDim2.fromOffset(114, 6) }, col, col)
		fl.Size = UDim2.fromScale(math.clamp(f.Dmg / top1, 0.02, 1), 1)
	end
end
-- the normal HUD (menu, stats, side buttons) steps aside for the fight - the hotbar (your bat) stays
local hiddenHUD = {}
local function normalHUD(show)
	local pg = player:FindFirstChild("PlayerGui")
	if not pg then
		return
	end
	if show then
		for g in pairs(hiddenHUD) do
			if g.Parent then
				g.Enabled = true
			end
		end
		table.clear(hiddenHUD)
	else
		for _, name in ipairs({ "HUD4" }) do
			local g = pg:FindFirstChild(name)
			if g and g:IsA("ScreenGui") and g.Enabled then
				g.Enabled = false
				hiddenHUD[g] = true
			end
		end
	end
end
local function stopFight()
	normalHUD(true)
	if Fight and Fight.Rig then
		Fight.Rig.Model:Destroy()
	end
	if disasterRig then
		disasterRig:Destroy()
		disasterRig = nil
	end
	Fight = nil
	gui.Enabled = false
	stunBanner.Visible = false
	stunBack.Visible = false
	fxFolder:ClearAllChildren()
end

local function startFight(key, center, st, t0)
	stopFight()
	local b = Config.Bosses[key]
	local rig = buildRig(key)
	Fight = {
		Key = key,
		Center = center,
		Cfg = b,
		Rig = rig,
		Face = Vector3.new(0, 0, 1),
		StunUntil = 0,
		MyHP = BF.PlayerHP,
	}
	gui.Enabled = true
	normalHUD(false)
	bossName.Text = b.Icon .. " " .. string.upper(b.Name)
	myFill.Size = UDim2.fromScale(1, 1)
	myText.Text = tostring(BF.PlayerHP)
	showState(st)
	setAnim("Intro", nil, t0)
	SoundFX.Music("RaidMusic" .. key, 1)
	task.delay(1.2, function()
		if Fight and Fight.Key == key then
			SoundFX.Play("BossRoar")
			shake(1.6, 1.2)
			bigCard(string.upper(b.Name), b.Color, 2)
		end
	end)
end

-- the boss's animation each frame
local stars = {}
RunService.RenderStepped:Connect(function()
	if not Fight then
		return
	end
	local F = Fight
	local rig = F.Rig
	local t = now() - Anim.T0
	local tsec = os.clock()
	-- timer
	if F.EndsAt then
		local left = math.max(0, F.EndsAt - now())
		timerText.Text = string.format("⏱ %d:%02d", math.floor(left / 60), math.floor(left % 60))
	end
	-- stun banner
	local stunned = now() < F.StunUntil
	stunBanner.Visible = stunned
	stunBack.Visible = stunned
	if stunned then
		stunFill.Size = UDim2.fromScale((F.StunUntil - now()) / math.max(F.StunLen or 3, 0.1), 1)
		stunScale.Scale = 1 + 0.04 * math.sin(tsec * 12)
	end
	if not rig then
		return
	end
	local P, lean, lift, twist, squash, roll = {}, 0, 0, 0, 1, 0
	local face = F.Face
	local kind = Anim.Kind
	local breathe = math.sin(tsec * 2.2)
	local dt = math.clamp(tsec - (F.LastT or tsec), 0, 0.1)
	F.LastT = tsec
	local me = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
	-- HIT-STOP: a couple of frozen frames when a big hit lands (it sells the weight)
	if F.HitStop and tsec < F.HitStop then
		return
	end
	-- where it stands: walking from A to B between attacks (the server's walk, same timing)
	local pos = F.Pos or F.Center
	local moving = false
	if F.Move then
		local u = math.clamp((now() - F.Move.T0) / F.Move.Dur, 0, 1)
		pos = F.Move.From:Lerp(F.Move.To, u)
		if u >= 1 then
			F.Pos = F.Move.To
			F.Move = nil
		elseif (F.Move.To - F.Move.From).Magnitude > 1 then
			moving = true
			local dir = (F.Move.To - F.Move.From) * Vector3.new(1, 0, 1)
			F.Face = F.Face:Lerp(dir.Unit, math.min(1, dt * 6))
			face = F.Face
		end
	end
	F.CurPos = pos
	local snap = 9 -- (how fast it blends to the pose it wants: quick for strikes, softer for idle)
	if kind == "Intro" then
		-- it rises out of the lava floor, then roars with its arms wide
		local u = ease(t / 1.2)
		lift = -rig.Height * (1 - u)
		local r = ease((t - 1.2) / 0.4)
		P.ArmN = CFrame.Angles(R(-110) * r, 0, R(-50) * r)
		P.ArmP = CFrame.Angles(R(-110) * r, 0, R(50) * r)
		P.Head = CFrame.Angles(R(-30) * r + R(3) * math.sin(tsec * 40) * r, 0, 0)
		P.Tail = CFrame.Angles(0, R(30) * math.sin(tsec * 8), 0)
		lean = -R(12) * r
		snap = 30
		if t > 3 then
			setAnim("Idle")
		end
	elseif kind == "Attack" and ATTACK[Anim.Data.Key] then
		local A = ATTACK[Anim.Data.Key]
		local wind = Anim.Data.Wind
		if A.Face then
			face = A.Face(Anim.Data)
			F.Face = face
		end
		P, lean, lift, twist = A.Pose(t, wind)
		lean, lift, twist = lean or 0, lift or 0, twist or 0
		-- (the wind-up trembles with effort; the strike snaps)
		if t < wind then
			roll = R(2) * math.sin(tsec * 25) * ease(t / wind)
			snap = 14
		else
			snap = 40
		end
		if not Anim.Warned then
			Anim.Warned = true
			A.Warn(Anim.Data)
		end
		if t >= wind and not Anim.Hit then
			Anim.Hit = true
			A.Hit(Anim.Data)
			F.HitStop = tsec + 0.07
			F.LandAt = tsec
		end
		if t > wind + 0.6 and not stunned then
			setAnim("Idle")
		end
	elseif kind == "Phase" then
		-- it rears up and ROARS into the next phase
		local k = easeOutBack(t / 0.4)
		P.ArmN = CFrame.Angles(R(-140) * k, 0, R(-70) * k)
		P.ArmP = CFrame.Angles(R(-140) * k, 0, R(70) * k)
		P.Head = CFrame.Angles(R(-40) * k + R(5) * math.sin(tsec * 45), 0, 0)
		P.Tail = CFrame.Angles(R(-30) * k, R(25) * math.sin(tsec * 14), 0)
		lean = -R(18) * k
		lift = 2 * k
		roll = R(3) * math.sin(tsec * 30)
		squash = 1 + 0.05 * math.sin(tsec * 30)
		snap = 25
		if t > 2.3 then
			setAnim("Idle")
		end
	elseif kind == "Dead" then
		-- shaking, glowing white... then it bursts into studs
		lean = R(4) * math.sin(tsec * 50)
		roll = R(4) * math.sin(tsec * 43)
		squash = 1 + 0.08 * t
		snap = 40
		rig.Highlight.FillTransparency = math.clamp(1 - t / 1.4, 0, 1)
		if t > 1.4 and not Anim.Popped then
			Anim.Popped = true
			local c = rig.Root.Position
			for _, x in ipairs(rig.Parts) do
				local p = x.Part
				local dir = (p.Position - c)
				dir = dir.Magnitude > 0.1 and dir.Unit or Vector3.yAxis
				tween(p, 1.1, {
					CFrame = p.CFrame * CFrame.Angles(math.random() * 6, math.random() * 6, 0)
						+ dir * 40
						+ Vector3.new(0, 18, 0),
					Transparency = 1,
				})
			end
			boom(c, F.Cfg.Color, 30)
			screenFlash(Color3.new(1, 1, 1), 0.7)
			shake(3, 0.8)
			SoundFX.Play("Explosion")
			for _ = 1, 4 do
				burst(
					c + Vector3.new(math.random(-10, 10), math.random(0, 20), math.random(-10, 10)),
					Color3.fromHSV(math.random(), 0.7, 1),
					30,
					70,
					2.4
				)
			end
		end
		if Anim.Popped then
			return
		end
	elseif kind == "Laugh" then
		-- you lost: it bounces, laughing
		lift = math.abs(math.sin(tsec * 9)) * 2
		P.Head = CFrame.Angles(R(-20) + R(8) * math.sin(tsec * 18), 0, 0)
		P.ArmN = CFrame.Angles(R(-30), 0, R(-30) + R(10) * math.sin(tsec * 18))
		P.ArmP = CFrame.Angles(R(-30), 0, R(30) - R(10) * math.sin(tsec * 18))
		snap = 20
	end
	if stunned and kind ~= "Phase" and kind ~= "Dead" then
		-- STUNNED: slumped forward, arms dangling, head lolling, swaying on its feet, stars round its head
		local k = ease((now() - (F.StunAt or now())) / 0.3)
		lean = R(24) * k + R(3) * math.sin(tsec * 2.5)
		lift = -1.5 * k
		roll = R(5) * math.sin(tsec * 1.8)
		P = {
			ArmN = CFrame.Angles(R(-60) * k + R(6) * math.sin(tsec * 2.5), 0, R(-10)),
			ArmP = CFrame.Angles(R(-60) * k + R(6) * math.sin(tsec * 2.5 + 1), 0, R(10)),
			Head = CFrame.Angles(R(25) * k, R(10) * math.sin(tsec * 1.4), R(15) * math.sin(tsec * 3)),
			Tail = CFrame.Angles(R(20), R(8) * math.sin(tsec * 2), 0),
			LegN = CFrame.Angles(R(8) * math.sin(tsec * 1.8), 0, 0),
			LegP = CFrame.Angles(-R(8) * math.sin(tsec * 1.8), 0, 0),
		}
		snap = 10
		local headTop = rig.Root.Position + Vector3.new(0, rig.Height * 0.95, 0)
		for i = 1, 3 do
			local st = stars[i]
			if not st or not st.Parent then
				st = fxPart({
					Shape = Enum.PartType.Ball,
					Size = Vector3.one * 2.2,
					Color = Color3.fromRGB(255, 240, 120),
				})
				stars[i] = st
			end
			local a = tsec * 5 + i * math.pi * 2 / 3
			st.CFrame =
				CFrame.new(headTop + Vector3.new(math.cos(a) * 6, 1 + math.sin(tsec * 4 + i) * 0.6, math.sin(a) * 6))
			st.Transparency = 0
		end
	else
		for _, st in ipairs(stars) do
			st.Transparency = 1
		end
	end
	if kind == "Idle" and not stunned then
		if moving then
			-- STOMPING toward you: legs stride, arms swing the other way, the body bobs + rocks side to side
			F.Step = (F.Step or 0) + dt * 7
			local sw = math.sin(F.Step)
			P.LegN = CFrame.Angles(R(34) * sw, 0, 0)
			P.LegP = CFrame.Angles(-R(34) * sw, 0, 0)
			P.ArmN = CFrame.Angles(-R(28) * sw - R(10), 0, R(-10))
			P.ArmP = CFrame.Angles(R(28) * sw - R(10), 0, R(10))
			P.Head = CFrame.Angles(R(6) * math.abs(sw) - R(4), 0, R(3) * sw)
			P.Tail = CFrame.Angles(0, R(25) * math.sin(F.Step * 0.5), 0)
			lift = math.abs(sw) * 1.4
			roll = R(5) * sw
			lean = R(7)
			-- a thud at each footfall
			local foot = math.floor(F.Step / math.pi)
			if foot ~= F.LastFoot then
				F.LastFoot = foot
				shake(0.25, 0.12)
				burst(
					pos + Vector3.new(0, 0.5, 0),
					Color3.fromRGB(120, 90, 70),
					6,
					12,
					1.2,
					"rbxasset://textures/particles/smoke_main.dds"
				)
			end
		else
			-- standing: breathing, shifting its weight, tail swishing
			P.ArmN = CFrame.Angles(R(-12) + R(6) * breathe, 0, R(-10) - R(3) * math.sin(tsec * 1.3))
			P.ArmP = CFrame.Angles(R(-12) + R(6) * breathe, 0, R(10) - R(3) * math.sin(tsec * 1.3))
			P.LegN = CFrame.Angles(R(3) * math.sin(tsec * 1.3), 0, 0)
			P.LegP = CFrame.Angles(-R(3) * math.sin(tsec * 1.3), 0, 0)
			P.Tail = CFrame.Angles(R(4) * breathe, R(28) * math.sin(tsec * 2.6), 0)
			roll = R(3) * math.sin(tsec * 1.3)
			lean = R(3) * breathe
			lift = 0.3 * breathe
			squash = 1 + 0.02 * breathe
		end
		if me then
			local want = (me.Position - pos) * Vector3.new(1, 0, 1)
			if want.Magnitude > 1 then
				if not moving then
					F.Face = F.Face:Lerp(want.Unit, math.min(1, dt * 3))
					face = F.Face
				end
				-- the head turns to look at you on top of the body's facing
				local fwd = face.Magnitude > 0.01 and face.Unit or Vector3.new(0, 0, 1)
				local ang = math.atan2(fwd:Cross(want.Unit).Y, fwd:Dot(want.Unit))
				local headY = math.clamp(-ang, -R(40), R(40))
				P.Head = (P.Head or CFrame.identity) * CFrame.Angles(R(4) * breathe, headY, 0)
			end
		end
	end
	-- after a slam: squash down then spring back
	if F.LandAt then
		local u = (tsec - F.LandAt) / 0.35
		if u < 1 then
			squash = squash * (1 - 0.12 * math.sin(u * math.pi) * (1 - u))
		end
	end
	-- BLEND toward this pose (nothing snaps: every joint eases in - strikes fast, idle soft)
	local S = F.S or { P = {}, lean = 0, lift = 0, twist = 0, roll = 0 }
	F.S = S
	local k = 1 - math.exp(-snap * dt)
	S.lean += (lean - S.lean) * k
	S.lift += (lift - S.lift) * k
	S.twist += (twist - S.twist) * k
	S.roll += (roll - S.roll) * k
	local seen = {}
	for limb, cf in pairs(P) do
		S.P[limb] = (S.P[limb] or CFrame.identity):Lerp(cf, k)
		seen[limb] = true
	end
	for limb, cf in pairs(S.P) do
		if not seen[limb] then
			S.P[limb] = cf:Lerp(CFrame.identity, k)
		end
	end
	if kind == "Intro" then
		S.lift = lift -- (it rises exactly out of the floor)
	end
	poseRig(
		rig,
		pos,
		face.Magnitude > 0.01 and face.Unit or Vector3.new(0, 0, 1),
		S.lean,
		S.lift,
		S.twist,
		S.P,
		squash,
		S.roll
	)
	-- phase 3: its disaster prowls INSIDE the arena between charges - hovering, rocking, always facing you
	if disasterRig and not disasterRig:GetAttribute("Charging") then
		local a = tsec * 0.9
		local rr = BF.ArenaRadius - 14
		local p = F.Center + Vector3.new(math.cos(a) * rr, 4 + 1.5 * math.sin(tsec * 3), math.sin(a) * rr)
		local tgt = me and me.Position or F.Center
		disasterRig:PivotTo(
			CFrame.lookAt(p, Vector3.new(tgt.X, p.Y, tgt.Z))
				* CFrame.Angles(0, math.pi, 0)
				* CFrame.Angles(R(10) * math.sin(tsec * 6), 0, R(8) * math.sin(tsec * 4))
		)
	end
end)

BossEvent.OnClientEvent:Connect(function(kind, a, b, c, d)
	if kind == "Start" then
		startFight(a, b, c, d)
	elseif not Fight then
		return
	elseif kind == "State" then
		showState(a)
		if a.Pos and not Fight.Move and not Fight.Pos then
			Fight.Pos = a.Pos
		end
	elseif kind == "Move" then
		Fight.Move = { From = a, To = b, T0 = c, Dur = d }
	elseif kind == "Pets" then
		Fight.Pets = a
		myPetsUI(a)
	elseif kind == "Attack" then
		local data = c or {}
		data.Key = a
		if data.Origin then
			Fight.Pos = data.Origin
			Fight.Move = nil
		end
		setAnim("Attack", data, b)
		local A = Fight.Cfg.Attacks[a]
		-- the attack's name over its head (a red tag) for the wind-up
		if A then
			popNumber(
				(Fight.Rig and Fight.Rig.Root.Position or Fight.Center)
					+ Vector3.new(0, (Fight.Rig and Fight.Rig.Height or 30) + 6, 0),
				"⚠ " .. A.Name,
				Color3.fromRGB(255, 90, 70),
				true
			)
		end
	elseif kind == "Stun" then
		Fight.StunUntil = a
		Fight.StunAt = now()
		Fight.StunLen = a - now()
		SoundFX.Play("Reward")
		local _ = stunScale
	elseif kind == "BossHit" then
		local mine = a == player.UserId
		local p = Fight.Rig and (Fight.Rig.Root.Position + Vector3.new(0, Fight.Rig.Height * 0.5, 0)) or Fight.Center
		popNumber(
			p + Vector3.new(math.random(-6, 6), 0, math.random(-6, 6)),
			"-" .. tostring(b),
			mine and Color3.fromRGB(255, 226, 60) or Color3.new(1, 1, 1),
			c
		)
		if Fight.Rig then
			local hl = Fight.Rig.Highlight
			hl.FillTransparency = 0.3
			tween(hl, 0.18, { FillTransparency = 1 })
		end
		if mine then
			shake(c and 0.8 or 0.35, 0.15)
		end
	elseif kind == "PetHit" then
		if a == player.UserId and Fight.Rig then
			local p = Fight.Rig.Root.Position
				+ Vector3.new(math.random(-8, 8), Fight.Rig.Height * 0.3, math.random(-8, 8))
			popNumber(p, "-" .. tostring(b), Color3.fromRGB(140, 240, 120), false)
			burst(p, Color3.fromRGB(140, 240, 120), 8, 20, 1)
		end
	elseif kind == "Hurt" then
		Fight.MyHP = a
		tween(myFill, 0.2, { Size = UDim2.fromScale(math.clamp(a / BF.PlayerHP, 0, 1), 1) })
		myText.Text = tostring(math.max(0, math.floor(a)))
		vignette.ImageTransparency = 0.2
		tween(vignette, 0.6, { ImageTransparency = 1 })
		shake(1, 0.25)
		myPetsUI(c)
	elseif kind == "KO" then
		bigCard("KNOCKED OUT!", Color3.fromRGB(255, 90, 90), 2)
	elseif kind == "Phase" then
		setAnim("Phase", nil, b)
		SoundFX.Play("BossRoar")
		shake(2.2, 1.6)
		screenFlash(Fight.Cfg.Color, 0.5)
		bigCard(a == 3 and "PHASE 3 — IT'S FURIOUS!" or ("PHASE " .. a .. "!"), Fight.Cfg.Color, 1.8)
		if a == 3 and Fight.Cfg.Disaster and not disasterRig then
			disasterRig = disasterModel(Fight.Key)
		end
	elseif kind == "End" then
		Fight.StunUntil = 0
		if a then
			setAnim("Dead")
			task.delay(1.6, function()
				bigCard("VICTORY!", Color3.fromRGB(255, 226, 60), 4)
				SoundFX.Play("Victory")
			end)
		else
			setAnim("Laugh")
			bigCard("DEFEATED...", Color3.fromRGB(255, 90, 90), 3)
		end
		task.delay(a and 6 or 3.5, function()
			stopFight()
			SoundFX.Music(nil, 1)
		end)
	end
end)

-- ---------------------------------------------------------------- the boss gates: solid for you until you beat it
local walls = {}
local function refreshGates()
	local gates = workspace:FindFirstChild("BossGates")
	if not gates then
		return
	end
	for _, g in ipairs(gates:GetChildren()) do
		local key = g:GetAttribute("Boss")
		local open = player:GetAttribute("Boss_" .. tostring(key)) == true
		local curtain = g:FindFirstChild("Curtain")
		if curtain then
			curtain.LocalTransparencyModifier = open and 1 or 0
		end
		local w = walls[key]
		if not open and not w and curtain then
			w = Instance.new("Part")
			w.Name = "BossGateWall"
			w.Anchored, w.CanQuery, w.CanTouch, w.Transparency = true, false, false, 1
			w.Size = Vector3.new((Config.PathHalfWidth or 100) * 2, 60, 2)
			w.CFrame = CFrame.new(0, 30, g:GetAttribute("GateZ") or curtain.Position.Z)
			w.Parent = workspace
			walls[key] = w
		elseif open and w then
			w:Destroy()
			walls[key] = nil
			-- (just opened: a burst at the gate)
			if curtain and (curtain.Position - workspace.CurrentCamera.CFrame.Position).Magnitude < 300 then
				burst(curtain.Position, Color3.fromRGB(255, 220, 120), 40, 60, 3)
			end
		end
	end
end
task.spawn(function()
	workspace:WaitForChild("BossGates", 60)
	refreshGates()
end)
player.AttributeChanged:Connect(function(name)
	if string.sub(name, 1, 5) == "Boss_" then
		refreshGates()
	end
end)
