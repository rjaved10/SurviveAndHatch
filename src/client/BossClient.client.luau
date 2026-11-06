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
local SHMeshes = require(ReplicatedStorage:WaitForChild("SHMeshes"))
local okGates, GateData = pcall(require, ReplicatedStorage:WaitForChild("GateData", 10))
if not okGates or type(GateData) ~= "table" then
	GateData = {}
end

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
	local light = Instance.new("PointLight")
	light.Color, light.Range, light.Brightness = color, radius * 3, 6
	light.Parent = s
	tween(s, 0.35, { Size = Vector3.one * radius * 2, Transparency = 1 })
	Debris:AddItem(s, 0.4)
	burst(pos, color, 26, 60, 2.4, "rbxasset://textures/particles/fire_main.dds")
end

-- the Venom Serpent's poison greens
local TOXIC = Color3.fromRGB(110, 255, 70)
local TOXIC_HI = Color3.fromRGB(210, 255, 120)
local VENOM_DARK = Color3.fromRGB(30, 90, 25)
-- the Crystal Golem's purple + cyan, the Shadow King's void violet
local CRYSTAL = Color3.fromRGB(170, 110, 255)
local CRYSTAL2 = Color3.fromRGB(120, 240, 255)
local VOID = Color3.fromRGB(150, 70, 240)
local VOID_HI = Color3.fromRGB(220, 160, 255)
local VOID_BLACK = Color3.fromRGB(14, 6, 24)
-- SOUND: several layered at once ({ name, pitch } ...) - a big hit is a stack of sounds, not one
local function sfx(...)
	for _, e in ipairs({ ... }) do
		if type(e) == "table" then
			SoundFX.Play(e[1], e[2])
		else
			SoundFX.Play(e)
		end
	end
end
-- camera shake (added on top of the camera each frame)
local shakeUntil, shakePow = 0, 0
local function shake(pow, dur)
	if player:GetAttribute("Set_Shake") == false then
		return -- (⚙️ Settings > Camera shake: off)
	end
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
-- ===== THE RAGE BAR HUD (owner 2026-10-28: "ui 100% needs an upgrade the fight ui boss" - picked sample B of the
-- mock-ups, mockups/boss_hud): the boss's name in huge chunky letters with its icon, a wide SLANTED health bar in
-- hot red/orange diagonal stripes (cut into thirds, P1 / P2 / P3 markers under the cuts - lit gold as each phase is
-- reached), a damage number popping off the bar's end, a red hourglass TIMER pill, fighters as dark-red chips
-- (avatar dot, name, damage dealt) and YOUR health as a big slanted segmented green bar. Every piece: a shadow 5 px
-- below (darker + a touch blue), a top gloss strip, one thick ink outline.
local INK_R = Color3.fromRGB(42, 10, 16)
local INK_G = Color3.fromRGB(10, 42, 16)
local LUCKY = Enum.Font.LuckiestGuy
local function inkLabel(props, ink, thick)
	local t = label(props)
	t.Font = props.Font or LUCKY
	local s = t:FindFirstChildOfClass("UIStroke")
	s.Color = ink or INK_R
	s.Thickness = thick or 3
	return t
end
-- a rage bar: shadow + track (ink outline) + fill (gradient, optional diagonal stripes, a gloss strip)
local function rageBar(parent, size, pos, anchor, fillA, fillB, stripes)
	local holder =
		new("Frame", { Size = size, Position = pos, AnchorPoint = anchor, BackgroundTransparency = 1, Parent = parent })
	new("Frame", { -- shadow
		Size = UDim2.fromScale(1, 1),
		Position = UDim2.fromOffset(0, 6),
		BackgroundColor3 = Color3.fromRGB(16, 4, 10),
		Parent = holder,
	}, { corner(6) })
	local back = new("Frame", {
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = Color3.fromRGB(36, 10, 20),
		ClipsDescendants = true,
		Parent = holder,
	}, { corner(6), new("UIStroke", { Color = INK_R, Thickness = 4, ApplyStrokeMode = Enum.ApplyStrokeMode.Border }) })
	local fill = new(
		"Frame",
		{ Size = UDim2.fromScale(1, 1), BackgroundColor3 = Color3.new(1, 1, 1), BorderSizePixel = 0, Parent = back },
		{
			new("UIGradient", { Color = ColorSequence.new(fillA, fillB), Rotation = 90 }),
		}
	)
	if stripes then -- diagonal stripes over the fill (thin slanted bars, clipped to the fill)
		fill.ClipsDescendants = true
		for i = 0, 34 do
			new("Frame", {
				Size = UDim2.fromOffset(14, 90),
				AnchorPoint = Vector2.new(0.5, 0.5),
				Position = UDim2.new(0, i * 30, 0.5, 0),
				Rotation = 35,
				BackgroundColor3 = Color3.fromRGB(255, 150, 70),
				BackgroundTransparency = 0.35,
				BorderSizePixel = 0,
				ZIndex = 2,
				Parent = fill,
			})
		end
	end
	new("Frame", { -- gloss
		Size = UDim2.new(1, -8, 0, 7),
		Position = UDim2.fromOffset(4, 3),
		BackgroundColor3 = Color3.new(1, 1, 1),
		BackgroundTransparency = 0.55,
		BorderSizePixel = 0,
		ZIndex = 3,
		Parent = fill,
	}, { corner(3) })
	return holder, back, fill
end
local top = new("Frame", {
	Size = UDim2.fromOffset(860, 132),
	AnchorPoint = Vector2.new(0.5, 0),
	Position = UDim2.new(0.5, 0, 0, 8),
	BackgroundTransparency = 1,
	Parent = root,
})
local bossName = inkLabel({
	Size = UDim2.fromOffset(700, 52),
	AnchorPoint = Vector2.new(0.5, 0),
	Position = UDim2.new(0.5, 0, 0, 0),
	Text = "",
	Parent = top,
}, INK_R, 5)
new(
	"UIGradient",
	{ Color = ColorSequence.new(Color3.new(1, 1, 1), Color3.fromRGB(255, 205, 215)), Rotation = 90, Parent = bossName }
)
local _, hpBack, hpFill = rageBar(
	top,
	UDim2.fromOffset(820, 40),
	UDim2.new(0.5, 0, 0, 58),
	Vector2.new(0.5, 0),
	Color3.fromRGB(255, 90, 90),
	Color3.fromRGB(230, 40, 60),
	true
)
local phaseMarks = {}
for i, p in ipairs({ 1 / 3, 2 / 3, 1 }) do
	if p < 1 then
		new("Frame", { -- the cut between phases
			Size = UDim2.fromOffset(6, 48),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.new(p, 0, 0.5, 0),
			Rotation = 14,
			BackgroundColor3 = INK_R,
			BorderSizePixel = 0,
			ZIndex = 6,
			Parent = hpBack,
		})
	end
	phaseMarks[i] = inkLabel({
		Size = UDim2.fromOffset(70, 26),
		AnchorPoint = Vector2.new(0.5, 0),
		-- (owner 2026-10-29 "phases are flipped": the bar drains right -> left, so P1 = the right third, P3 the left)
		Position = UDim2.new(0, 20 + (820 - 40) * (1 - (i - 1) / 3 - 1 / 6), 0, 104),
		Text = "▲ P" .. i,
		TextColor3 = Color3.fromRGB(150, 140, 150),
		Parent = top,
	}, INK_R, 3)
end
local hpPct = inkLabel({
	Size = UDim2.fromOffset(80, 26),
	AnchorPoint = Vector2.new(1, 0.5),
	Position = UDim2.new(1, -14, 0.5, 0),
	Text = "100%",
	ZIndex = 7,
	Parent = hpBack,
}, INK_R, 3)
-- (kept for the old code paths: the phase text now drives the P1 / P2 / P3 markers)
local phaseChip = new("Frame", { Size = UDim2.fromOffset(0, 0), BackgroundTransparency = 1, Parent = top })
local phaseText =
	new("TextLabel", { -- (only drives the P1/P2/P3 marks - owner: "theres little phase things in the screen": hidden)
		Size = UDim2.fromOffset(0, 0),
		BackgroundTransparency = 1,
		TextTransparency = 1,
		Visible = false,
		Text = "",
		Parent = phaseChip,
	})
phaseText:GetPropertyChangedSignal("Text"):Connect(function()
	local n = tonumber(string.match(phaseText.Text, "(%d)")) or 1
	for i, m in ipairs(phaseMarks) do
		m.TextColor3 = i <= n and Color3.fromRGB(255, 214, 60) or Color3.fromRGB(150, 140, 150)
	end
end)
-- the damage number that pops off the bar's end
local barDmg = inkLabel({
	Size = UDim2.fromOffset(180, 46),
	AnchorPoint = Vector2.new(0.5, 0.5),
	Position = UDim2.new(1, -80, 0, 120),
	Rotation = -6,
	Text = "",
	TextTransparency = 1,
	Parent = top,
}, Color3.fromRGB(122, 10, 42), 5)
barDmg:FindFirstChildOfClass("UIStroke").Transparency = 1
local barDmgN, barDmgT = 0, 0
local function barDamage(n)
	local now = os.clock()
	barDmgN = (now - barDmgT < 1.2) and barDmgN + n or n -- (quick hits add up)
	barDmgT = now
	barDmg.Text = "-"
		.. (barDmgN >= 1000 and string.format("%.1fK", barDmgN / 1000) or tostring(math.floor(barDmgN)))
		.. "!"
	barDmg.TextTransparency = 0
	barDmg:FindFirstChildOfClass("UIStroke").Transparency = 0
	barDmg.Size = UDim2.fromOffset(240, 60)
	tween(barDmg, 0.2, { Size = UDim2.fromOffset(180, 46) }, Enum.EasingStyle.Back)
	task.delay(1.1, function()
		if os.clock() - barDmgT >= 1.05 then
			tween(barDmg, 0.3, { TextTransparency = 1 })
			tween(barDmg:FindFirstChildOfClass("UIStroke"), 0.3, { Transparency = 1 })
		end
	end)
end
-- the TIMER: a red pill with an hourglass
-- (owner 2026-10-29: Roblox's chat covered the fighters top-left -> "i wanted the timer on the right below the
-- leaderboard like above the growing eggs icon basically and the player fight ones above shop": the timer sits on
-- the right edge just over where the Egg / Pets buttons are, the fighters on the left just over the Shop button -
-- measured off the normal HUD each frame (see placeSides), so they line up on every screen)
local timer = new("Frame", {
	Size = UDim2.fromOffset(150, 50),
	AnchorPoint = Vector2.new(1, 1),
	Position = UDim2.new(1, -12, 0, 300),
	BackgroundTransparency = 1,
	Parent = gui,
})
new("Frame", {
	Size = UDim2.fromScale(1, 1),
	Position = UDim2.fromOffset(0, 5),
	BackgroundColor3 = Color3.fromRGB(64, 4, 14),
	Parent = timer,
}, { corner() })
local timerFace = new(
	"Frame",
	{ Size = UDim2.fromScale(1, 1), BackgroundColor3 = Color3.new(1, 1, 1), Parent = timer },
	{
		corner(),
		new(
			"UIGradient",
			{ Color = ColorSequence.new(Color3.fromRGB(255, 106, 90), Color3.fromRGB(176, 16, 42)), Rotation = 90 }
		),
		new("UIStroke", { Color = INK_R, Thickness = 4, ApplyStrokeMode = Enum.ApplyStrokeMode.Border }),
	}
)
new("Frame", {
	Size = UDim2.new(1, -24, 0, 7),
	Position = UDim2.fromOffset(12, 5),
	BackgroundColor3 = Color3.new(1, 1, 1),
	BackgroundTransparency = 0.55,
	Parent = timerFace,
}, { corner() })
label({ Size = UDim2.fromOffset(40, 40), Position = UDim2.fromOffset(10, 9), Text = "⏳", Parent = timerFace }):FindFirstChildOfClass(
	"UIStroke"
).Enabled =
	false
local timerText = inkLabel(
	{ Size = UDim2.new(1, -64, 1, -14), Position = UDim2.fromOffset(54, 7), Text = "2:30", Parent = timerFace },
	INK_R,
	4
)
-- FIGHTERS: chips down the left
local fighters = new("Frame", {
	Size = UDim2.fromOffset(250, 240),
	AnchorPoint = Vector2.new(0, 1),
	Position = UDim2.fromOffset(12, 300),
	BackgroundTransparency = 1,
	Parent = gui,
})
local fighterRows = new("Frame", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Parent = fighters }, {
	new("UIListLayout", {
		VerticalAlignment = Enum.VerticalAlignment.Bottom, -- (stacks up from just over the Shop button)
		Padding = UDim.new(0, 8),
	}),
	new("UIScale", { Scale = 0.85 }),
})
task.spawn(function() -- placeSides
	while true do
		task.wait(0.25)
		local hud = player.PlayerGui:FindFirstChild("HUD4")
		hud = hud and hud.Enabled and hud -- (measured while the HUD shows: it's hidden in a fight - the last spot stays)
		local menu = hud and hud:FindFirstChild("Menu", true)
		local rb = hud and hud:FindFirstChild("RightButtons", true)
		local px = math.max(scaleUI.Scale, 0.01)
		local top = gui.AbsolutePosition.Y
		if rb and rb.AbsoluteSize.Y > 0 then
			timer.Position = UDim2.new(1, -12, 0, math.floor((rb.AbsolutePosition.Y - top - 10) / px))
		end
		if menu and menu.AbsoluteSize.Y > 0 then
			fighters.Position = UDim2.fromOffset(12, math.floor((menu.AbsolutePosition.Y - top - 8) / px))
		end
	end
end)
-- YOUR HEALTH: a big slanted segmented green bar, bottom left
local myHP = new("Frame", {
	Size = UDim2.fromOffset(420, 100),
	AnchorPoint = Vector2.new(0, 1),
	Position = UDim2.new(0, 16, 1, -96),
	BackgroundTransparency = 1,
	Parent = gui,
})
label({ Size = UDim2.fromOffset(38, 38), Position = UDim2.fromOffset(2, 0), Text = "❤️", Parent = myHP }):FindFirstChildOfClass(
	"UIStroke"
).Enabled =
	false
local myText = inkLabel({
	Size = UDim2.fromOffset(140, 38),
	Position = UDim2.fromOffset(46, 0),
	Text = "100",
	TextXAlignment = Enum.TextXAlignment.Left,
	Parent = myHP,
}, INK_G, 4)
local _, myBack, myFill = rageBar(
	myHP,
	UDim2.fromOffset(400, 46),
	UDim2.fromOffset(0, 44),
	Vector2.zero,
	Color3.fromRGB(150, 255, 110),
	Color3.fromRGB(60, 200, 60),
	false
)
myBack:FindFirstChildOfClass("UIStroke").Color = INK_G
for i = 1, 9 do -- the segments
	new("Frame", {
		Size = UDim2.fromOffset(4, 46),
		Position = UDim2.new(i / 10, -2, 0, 0),
		BackgroundColor3 = Color3.fromRGB(30, 120, 40),
		BackgroundTransparency = 0.3,
		BorderSizePixel = 0,
		ZIndex = 4,
		Parent = myBack,
	})
end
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
-- DAMAGE NUMBERS (owner: "we need to get better like damage things" - picked the punchy numbers): chunky numbers
-- popping out of the boss where you hit it, a thick dark outline, a quick overshoot pop and a little tilt; a CRIT is
-- bigger, orange, with a small "CRIT" tag over it. (No big words or screen flashes over the fight any more.)
local function popNumber(pos, text, color, big)
	local a = fxPart({ Size = Vector3.one, CFrame = CFrame.new(pos), Transparency = 1 })
	local bb = new("BillboardGui", {
		Size = UDim2.fromScale(big and 7 or 4.6, big and 3.6 or 2),
		AlwaysOnTop = true,
		LightInfluence = 0,
		Adornee = a,
		Parent = a,
	})
	local holder = new(
		"Frame",
		{ Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Rotation = math.random(-12, 12), Parent = bb }
	)
	local t = label({
		Size = UDim2.fromScale(1, big and 0.66 or 1),
		Position = UDim2.fromScale(0, big and 0.34 or 0),
		Font = Enum.Font.LuckiestGuy,
		Text = text,
		TextColor3 = big and Color3.fromRGB(255, 140, 40) or color,
		Parent = holder,
	})
	local st = t:FindFirstChildOfClass("UIStroke")
	st.Thickness, st.Color = 3.5, Color3.fromRGB(42, 10, 16)
	local tag
	if big then
		tag = label({
			Size = UDim2.fromScale(0.6, 0.34),
			Position = UDim2.fromScale(0.2, 0),
			Font = Enum.Font.LuckiestGuy,
			Text = "CRIT",
			TextColor3 = Color3.fromRGB(255, 226, 60),
			Parent = holder,
		})
		local s2 = tag:FindFirstChildOfClass("UIStroke")
		s2.Thickness, s2.Color = 3, Color3.fromRGB(42, 10, 16)
	end
	local sc = new("UIScale", { Scale = 1.7, Parent = holder })
	tween(sc, 0.16, { Scale = 1 }, Enum.EasingStyle.Back)
	tween(a, 0.8, { CFrame = CFrame.new(pos + Vector3.new(math.random(-3, 3), 5, math.random(-3, 3))) })
	task.delay(0.5, function()
		for _, l in ipairs({ t, tag }) do
			if l then
				tween(l, 0.3, { TextTransparency = 1 })
				tween(l:FindFirstChildOfClass("UIStroke"), 0.3, { Transparency = 1 })
			end
		end
	end)
	Debris:AddItem(a, 0.9)
end

-- ---------------------------------------------------------------- the boss rig (its guardian, big)
local Fight -- the fight on screen: { Key, Center, Boss = rig, Anim, ... }
local arenaOff, cine -- (set further down)
local setAnimLater -- (= setAnim, further down: the attacks above use it)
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
local function warnRing(center, radius, color, life, fillColor)
	local d = disc(center, radius, color or Color3.fromRGB(255, 50, 30), 0.65)
	local edge = disc(center + Vector3.new(0, 0.02, 0), radius, color or Color3.fromRGB(255, 60, 30), 0.15, 0.25)
	edge.Size = Vector3.new(0.25, radius * 2, radius * 2)
	-- the edge "fills in" toward the hit
	local fill = disc(center + Vector3.new(0, 0.04, 0), 0.5, fillColor or Color3.fromRGB(255, 120, 60), 0.35)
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
		sfx({ "BeastGroan", 0.9 })
		task.delay(math.max(0, data.Wind - 0.25), function()
			sfx({ "BossWhoosh", 0.8 })
		end)
	end,
	Hit = function(data)
		local c = (data.Origin or Fight.Center) + Vector3.new(0, 0.6, 0)
		shake(2.6, 0.5)
		screenFlash(Color3.fromRGB(255, 200, 150), 0.3)
		sfx("Explosion", { "BossSlam", 0.8 }, "Rumble")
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
		-- flames riding the wave out
		for i = 1, 18 do
			local a = i / 18 * math.pi * 2
			local dir = Vector3.new(math.cos(a), 0, math.sin(a))
			local f = fxPart({ Size = Vector3.one, CFrame = CFrame.new(c + dir * 6), Transparency = 1 })
			local fire = Instance.new("Fire")
			fire.Size, fire.Heat, fire.Color, fire.SecondaryColor =
				9, 14, Color3.fromRGB(255, 120, 30), Color3.fromRGB(255, 230, 120)
			fire.Parent = f
			tween(f, 0.75, { CFrame = CFrame.new(c + dir * (BF.ArenaRadius + 4)) }, Enum.EasingStyle.Linear)
			Debris:AddItem(f, 0.9)
		end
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
				if i == 1 then
					sfx({ "MeteorFall", 1.2 })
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
		sfx("Explosion", { "LavaBurst", 0.9 }, { "Crumble", 1.3 })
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
		sfx({ "BeastGroan", 1.15 }, { "Sizzle", 0.8 })
	end,
	Hit = function(data)
		shake(1.4, 0.4)
		sfx({ "BossWhoosh", 0.6 }, "Fire", { "GeyserBlast", 0.7 })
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
			sfx({ "Rumble", 0.8 }, { "BossStep", 0.7 })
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
		sfx("Explosion", { "GeyserBlast", 0.6 }, { "LavaBurst", 0.8 }, { "Rumble", 1.2 })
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
		task.delay(math.max(0, data.Wind - 0.3), function()
			sfx("ChargeRush", { "BeastGroan", 1.3 })
		end)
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
		sfx("Rumble", { "BossSlam", 1.2 })
	end,
}

-- ---------------------------------------------------------------- THE ARENA (owner: "make it 100000x cooler")
-- a rock island in a sea of bubbling lava: cracked glowing floor, a jagged rim, rock spires all round, volcanoes on
-- the horizon blasting eruption columns, embers falling, smoke rising - and a dark red storm grade while you fight
local grade = Instance.new("ColorCorrectionEffect")
grade.Name = "BossGrade"
grade.Enabled = false
grade.Parent = Lighting
local bloom = Instance.new("BloomEffect")
bloom.Name = "BossBloom"
bloom.Enabled = false
bloom.Intensity, bloom.Size, bloom.Threshold = 0.8, 32, 0.9
bloom.Parent = Lighting
local function emitter(parent, props)
	local pe = Instance.new("ParticleEmitter")
	for k, v in pairs(props) do
		(pe :: any)[k] = v
	end
	pe.Parent = parent
	return pe
end
local FIRE_TEX = "rbxasset://textures/particles/fire_main.dds"
local SMOKE_TEX = "rbxasset://textures/particles/smoke_main.dds"
local SPARK_TEX = "rbxasset://textures/particles/sparkles_main.dds"
-- THE VENOM SERPENT's ARENA: a jungle island in a toxic swamp - a mossy rocky rim draped in vines, glowing mushrooms,
-- glowing roots across the floor, giant jungle trees standing in the green swamp water all round, spores + fireflies
-- drifting, a toxic mist - and a green grade while you fight. (arenaTick works on it as on the lava: the swamp glow
-- pulses, the roots pulse, bubbles pop in the swamp, the "volcanoes" are spore bursts off the giant trees)
local function buildSwampArena(F)
	local c = F.Center
	local Rr = BF.ArenaRadius
	local tox = F.Cfg.Color
	local rock = Color3.fromRGB(62, 72, 58)
	local rock2 = Color3.fromRGB(84, 94, 74)
	local moss = Color3.fromRGB(58, 120, 44)
	local moss2 = Color3.fromRGB(40, 92, 34)
	local bark = Color3.fromRGB(78, 56, 38)
	local folder = Instance.new("Folder")
	folder.Name = "Arena"
	local rng = Random.new(11)
	local function part(props)
		props.Parent = folder
		props.Material = props.Material or Enum.Material.Slate
		return fxPart(props)
	end
	local function mushroom(base, s, glowCol)
		part({
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(1.6 * s, 0.5 * s, 0.5 * s),
			CFrame = CFrame.new(base + Vector3.new(0, 0.8 * s, 0)) * CFrame.Angles(0, 0, math.pi / 2),
			Color = Color3.fromRGB(220, 230, 200),
			Material = Enum.Material.SmoothPlastic,
		})
		local cap = part({
			Shape = Enum.PartType.Ball,
			Size = Vector3.new(2.2 * s, 1.1 * s, 2.2 * s),
			CFrame = CFrame.new(base + Vector3.new(0, 1.7 * s, 0)),
			Color = glowCol,
			Material = Enum.Material.Neon,
			Transparency = 0.1,
		})
		local l = Instance.new("PointLight")
		l.Color, l.Range, l.Brightness = glowCol, 6 * s, 1.5
		l.Parent = cap
		return cap
	end
	-- the island: a thick slab of mossy rock, its underside breaking into boulders dripping into the swamp
	part({
		Shape = Enum.PartType.Cylinder,
		Size = Vector3.new(10, (Rr + 6) * 2, (Rr + 6) * 2),
		CFrame = CFrame.new(c - Vector3.new(0, 4.95, 0)) * CFrame.Angles(0, 0, math.pi / 2),
		Color = rock,
	})
	for i = 1, 14 do
		local a = i / 14 * math.pi * 2
		local s = rng:NextNumber(14, 24)
		part({
			Size = Vector3.new(s, s * 0.8, s),
			CFrame = CFrame.new(c + Vector3.new(math.cos(a) * (Rr - 6), -12, math.sin(a) * (Rr - 6)))
				* CFrame.Angles(rng:NextNumber(0, 1), a, rng:NextNumber(0, 1)),
			Color = i % 2 == 0 and rock2 or moss2,
			Material = i % 2 == 0 and Enum.Material.Slate or Enum.Material.Grass,
		})
	end
	-- moss patches over the floor (flat, just over the server's floor) + glowing roots that pulse (the "cracks")
	-- (owner: "see some overlapping" - the patches never touch each other, each a hair higher than the last, all
	-- clear of the floor's top)
	local placed = {}
	for _ = 1, 200 do
		if #placed >= 18 then
			break
		end
		local a, d = rng:NextNumber(0, math.pi * 2), rng:NextNumber(0, Rr - 6)
		local r = rng:NextNumber(4, 9)
		local q = Vector3.new(math.cos(a) * d, 0, math.sin(a) * d)
		local free = d + r < Rr + 2
		for _, o in ipairs(placed) do
			if (q - o[1]).Magnitude < r + o[2] + 1 then
				free = false
				break
			end
		end
		if free then
			table.insert(placed, { q, r })
			local m = part({
				Shape = Enum.PartType.Cylinder,
				Size = Vector3.new(0.05, r * 2, r * 2),
				CFrame = CFrame.new(c + q + Vector3.new(0, 0.04 + #placed * 0.004, 0))
					* CFrame.Angles(0, 0, math.pi / 2),
				Color = #placed % 2 == 0 and moss or moss2,
				Material = Enum.Material.Grass,
			})
			m.CastShadow = false
		end
	end
	F.Cracks = {}
	for _ = 1, 16 do
		local a = rng:NextNumber(0, math.pi * 2)
		local d0 = rng:NextNumber(8, Rr - 18)
		local L = rng:NextNumber(10, 22)
		local dir = Vector3.new(math.cos(a), 0, math.sin(a))
		local from = c + dir * d0 + Vector3.new(0, 0.2 + #F.Cracks * 0.006, 0) -- (over the moss; each its own height)
		local turn = CFrame.Angles(0, rng:NextNumber(-0.6, 0.6), 0)
		local cr = part({
			Size = Vector3.new(rng:NextNumber(0.4, 0.9), 0.18, L),
			CFrame = CFrame.lookAt(from, from + dir) * turn * CFrame.new(0, 0, -L / 2),
			Color = tox,
			Material = Enum.Material.Neon,
		})
		table.insert(F.Cracks, cr)
	end
	-- a few glowing mushroom clumps on the floor near the edge (not in the way: they're only looks)
	for i = 1, 10 do
		local a = i / 10 * math.pi * 2 + rng:NextNumber(-0.2, 0.2)
		local d = rng:NextNumber(Rr - 10, Rr - 3)
		local base = c + Vector3.new(math.cos(a) * d, 0, math.sin(a) * d)
		for k = 1, 3 do
			mushroom(
				base + Vector3.new(rng:NextNumber(-2, 2), 0, rng:NextNumber(-2, 2)),
				rng:NextNumber(0.6, 1.2) * (k == 1 and 1.4 or 1),
				k % 2 == 0 and Color3.fromRGB(170, 90, 255) or tox
			)
		end
	end
	-- the mossy rim: tilted rock teeth, moss caps on top, vines hanging down the outside, mushrooms in the gaps
	for i = 1, 44 do
		local a = i / 44 * math.pi * 2 + rng:NextNumber(-0.04, 0.04)
		local h = rng:NextNumber(4, 11)
		local w = rng:NextNumber(5, 9)
		local p = c + Vector3.new(math.cos(a) * (Rr + 4), h / 2 - 1, math.sin(a) * (Rr + 4))
		local cf = CFrame.lookAt(p, Vector3.new(c.X, p.Y, c.Z))
			* CFrame.Angles(rng:NextNumber(-0.35, 0.1), rng:NextNumber(-0.4, 0.4), rng:NextNumber(-0.25, 0.25))
		part({ Size = Vector3.new(w, h, w * 0.8), CFrame = cf, Color = i % 3 == 0 and rock2 or rock })
		part({
			Size = Vector3.new(w * 1.05, 0.9, w * 0.85),
			CFrame = cf * CFrame.new(0, h / 2, 0),
			Color = i % 2 == 0 and moss or moss2,
			Material = Enum.Material.Grass,
		})
		if i % 3 == 0 then
			-- a vine: a sagging chain of leafy segments down the outside of the rim into the swamp
			local top = c + Vector3.new(math.cos(a) * (Rr + 7), h - 1, math.sin(a) * (Rr + 7))
			local len = h + 10
			local vine = part({
				Shape = Enum.PartType.Cylinder,
				Size = Vector3.new(len, 0.6, 0.6),
				CFrame = CFrame.new(top - Vector3.new(0, len / 2, 0))
					* CFrame.Angles(0, 0, math.pi / 2)
					* CFrame.Angles(rng:NextNumber(-0.15, 0.15), 0, 0),
				Color = Color3.fromRGB(46, 100, 36),
				Material = Enum.Material.LeafyGrass,
			})
			vine.CastShadow = false
			for k = 1, 3 do
				part({
					Size = Vector3.new(1.6, 0.2, 1),
					CFrame = CFrame.new(top - Vector3.new(0, k * len / 4, 0)) * CFrame.Angles(0.4, k * 1.3, 0.3),
					Color = moss,
					Material = Enum.Material.LeafyGrass,
				})
			end
		end
		if i % 5 == 0 then
			mushroom(
				c + Vector3.new(math.cos(a) * (Rr + 2), h - 0.5, math.sin(a) * (Rr + 2)),
				rng:NextNumber(0.8, 1.3),
				i % 2 == 0 and tox or Color3.fromRGB(170, 90, 255)
			)
		end
	end
	-- the toxic swamp all round (it heaves slowly) + a glow layer on top + lily pads / floating logs
	F.Lava = part({
		Size = Vector3.new(1400, 2, 1400),
		CFrame = CFrame.new(c - Vector3.new(0, 14, 0)),
		Color = Color3.fromRGB(34, 64, 28),
		Material = Enum.Material.Mud,
	})
	F.LavaGlow = part({
		Size = Vector3.new(1400, 0.2, 1400),
		CFrame = CFrame.new(c - Vector3.new(0, 12.8, 0)),
		Color = tox,
		Material = Enum.Material.Neon,
		Transparency = 0.9, -- (a faint toxic sheen: any stronger and the bloom turned the whole swamp neon green)
	})
	F.GlowBase = 0.88
	local glow = Instance.new("PointLight")
	glow.Color, glow.Range, glow.Brightness = tox, 60, 1.5
	glow.Parent = F.LavaGlow
	for i = 1, 26 do
		local a, d = rng:NextNumber(0, math.pi * 2), rng:NextNumber(Rr + 14, 150)
		local p = c + Vector3.new(math.cos(a) * d, -12.6, math.sin(a) * d)
		if i % 4 == 0 then
			part({
				Shape = Enum.PartType.Cylinder,
				Size = Vector3.new(rng:NextNumber(10, 18), 2.2, 2.2),
				CFrame = CFrame.new(p) * CFrame.Angles(0, rng:NextNumber(0, 3), 0),
				Color = bark,
				Material = Enum.Material.Wood,
			})
		else
			part({
				Shape = Enum.PartType.Cylinder,
				Size = Vector3.new(0.3, rng:NextNumber(3, 6), rng:NextNumber(3, 6)),
				CFrame = CFrame.new(p) * CFrame.Angles(0, 0, math.pi / 2),
				Color = i % 3 == 0 and moss2 or moss,
				Material = Enum.Material.LeafyGrass,
			})
		end
	end
	-- giant jungle trees standing in the swamp round the island: twisted trunks, roots, a huge canopy, hanging vines
	F.Volcanoes = {} -- (spore bursts off the canopies - "the volcanoes" of this arena)
	for i = 1, 12 do
		local a = i / 12 * math.pi * 2 + rng:NextNumber(-0.2, 0.2)
		local d = rng:NextNumber(115, 175)
		local h = rng:NextNumber(70, 130)
		local base = c + Vector3.new(math.cos(a) * d, -14, math.sin(a) * d)
		local w = rng:NextNumber(9, 15)
		local y, lvl = 0, 0
		while y < h do -- (stacked, narrowing, twisting trunk blocks)
			local s = w * (1 - y / h * 0.5)
			local seg = s * 1.6
			part({
				Size = Vector3.new(s, seg, s),
				CFrame = CFrame.new(base + Vector3.new(0, y + seg / 2, 0))
					* CFrame.Angles(0, lvl * 0.45, rng:NextNumber(-0.06, 0.06)),
				Color = lvl % 2 == 0 and bark or Color3.fromRGB(64, 46, 32),
				Material = Enum.Material.Wood,
			})
			y += seg * 0.85
			lvl += 1
		end
		for k = 1, 4 do -- roots arching into the water
			local ra = k / 4 * math.pi * 2
			part({
				Size = Vector3.new(w * 0.35, w * 0.35, w * 1.6),
				CFrame = CFrame.new(base + Vector3.new(math.cos(ra) * w * 0.7, w * 0.3, math.sin(ra) * w * 0.7))
					* CFrame.Angles(0, -ra + math.pi / 2, 0)
					* CFrame.Angles(0.5, 0, 0),
				Color = bark,
				Material = Enum.Material.Wood,
			})
		end
		local crown = base + Vector3.new(0, h, 0)
		for k = 1, 5 do
			local ka = k / 5 * math.pi * 2
			local cs = rng:NextNumber(26, 40)
			part({
				Shape = Enum.PartType.Ball,
				Size = Vector3.new(cs, cs * 0.55, cs),
				CFrame = CFrame.new(crown + Vector3.new(math.cos(ka) * 12, rng:NextNumber(-4, 6), math.sin(ka) * 12)),
				Color = k % 2 == 0 and moss or moss2,
				Material = Enum.Material.LeafyGrass,
			})
		end
		for k = 1, 4 do -- vines hanging off the canopy
			local ka = rng:NextNumber(0, math.pi * 2)
			local len = rng:NextNumber(20, 45)
			local top = crown + Vector3.new(math.cos(ka) * 18, -6, math.sin(ka) * 18)
			local v = part({
				Shape = Enum.PartType.Cylinder,
				Size = Vector3.new(len, 0.8, 0.8),
				CFrame = CFrame.new(top - Vector3.new(0, len / 2, 0)) * CFrame.Angles(0, 0, math.pi / 2),
				Color = Color3.fromRGB(46, 100, 36),
				Material = Enum.Material.LeafyGrass,
			})
			v.CastShadow = false
		end
		if i % 3 == 0 then
			local spores = emitter(
				part({
					Size = Vector3.new(30, 1, 30),
					CFrame = CFrame.new(crown + Vector3.new(0, 8, 0)),
					Transparency = 1,
					Material = Enum.Material.SmoothPlastic,
				}),
				{
					Texture = SMOKE_TEX,
					Rate = 0,
					Lifetime = NumberRange.new(2, 3.5),
					Speed = NumberRange.new(20, 40),
					Size = NumberSequence.new(8, 22),
					Color = ColorSequence.new(TOXIC_HI, tox),
					Transparency = NumberSequence.new(0.35, 1),
					LightEmission = 0.6,
					SpreadAngle = Vector2.new(35, 35),
					Acceleration = Vector3.new(0, -6, 0),
				}
			)
			table.insert(F.Volcanoes, spores)
		end
	end
	-- spores + fireflies drifting over the whole arena, toxic mist curling up off the swamp
	local sky = part({
		Size = Vector3.new(Rr * 3, 1, Rr * 3),
		CFrame = CFrame.new(c + Vector3.new(0, 40, 0)),
		Transparency = 1,
		Material = Enum.Material.SmoothPlastic,
	})
	emitter(sky, {
		Texture = SPARK_TEX,
		Rate = 30,
		Lifetime = NumberRange.new(6, 9),
		Speed = NumberRange.new(1, 4),
		Size = NumberSequence.new(0.5, 0.15),
		Color = ColorSequence.new(TOXIC_HI, tox),
		LightEmission = 1,
		EmissionDirection = Enum.NormalId.Bottom,
		SpreadAngle = Vector2.new(60, 60),
		Acceleration = Vector3.new(1, -0.5, 1),
	})
	local sea = part({
		Size = Vector3.new(500, 1, 500),
		CFrame = CFrame.new(c - Vector3.new(0, 12, 0)),
		Transparency = 1,
		Material = Enum.Material.SmoothPlastic,
	})
	emitter(sea, {
		Texture = SMOKE_TEX,
		Rate = 14,
		Lifetime = NumberRange.new(4, 7),
		Speed = NumberRange.new(4, 9),
		Size = NumberSequence.new(10, 30),
		Color = ColorSequence.new(Color3.fromRGB(110, 170, 90)),
		Transparency = NumberSequence.new(0.55, 1),
		EmissionDirection = Enum.NormalId.Top,
	})
	folder.Parent = fxFolder
	F.ArenaFolder = folder
	-- the toxic grade
	grade.TintColor = Color3.fromRGB(220, 255, 215)
	grade.Contrast, grade.Saturation, grade.Brightness = 0.15, 0.15, -0.03
	grade.Enabled = true
	bloom.Enabled = true
end
-- THE CRYSTAL GOLEM's ARENA: a platform deep in a crystal cave - dark navy stone veined with glowing cyan, a jagged rim
-- grown over with crystal clusters, 8 tall glowing crystal PILLARS round it (phase 3 they fire shards - BossFights
-- Pillars), a dark still cave sea all round, huge stalagmites + stalactites, a cave roof, sparkles drifting
local function buildCrystalArena(F)
	local c = F.Center
	local Rr = BF.ArenaRadius
	local rock = Color3.fromRGB(34, 36, 62)
	local rock2 = Color3.fromRGB(48, 52, 86)
	local folder = Instance.new("Folder")
	folder.Name = "Arena"
	local rng = Random.new(5)
	local function part(props)
		props.Parent = folder
		props.Material = props.Material or Enum.Material.Slate
		return fxPart(props)
	end
	local function cluster(base, s, col)
		for k = 1, 4 do
			local h = s * rng:NextNumber(1.2, 2.6)
			local w = s * rng:NextNumber(0.35, 0.6)
			part({
				Size = Vector3.new(w, h, w),
				CFrame = CFrame.new(base)
					* CFrame.Angles(rng:NextNumber(-0.5, 0.5), k * 1.6, rng:NextNumber(-0.5, 0.5))
					* CFrame.new(0, h / 2, 0),
				Color = (k % 2 == 0) and col or CRYSTAL2,
				Material = Enum.Material.Glass,
				Transparency = 0.1,
			})
		end
	end
	part({
		Shape = Enum.PartType.Cylinder,
		Size = Vector3.new(10, (Rr + 6) * 2, (Rr + 6) * 2),
		CFrame = CFrame.new(c - Vector3.new(0, 4.95, 0)) * CFrame.Angles(0, 0, math.pi / 2),
		Color = rock,
	})
	for i = 1, 14 do
		local a = i / 14 * math.pi * 2
		local s = rng:NextNumber(14, 24)
		part({
			Size = Vector3.new(s, s * 0.8, s),
			CFrame = CFrame.new(c + Vector3.new(math.cos(a) * (Rr - 6), -12, math.sin(a) * (Rr - 6)))
				* CFrame.Angles(rng:NextNumber(0, 1), a, rng:NextNumber(0, 1)),
			Color = rock2,
		})
	end
	-- glowing cyan veins across the floor (they pulse)
	F.Cracks = {}
	for _ = 1, 18 do
		local a = rng:NextNumber(0, math.pi * 2)
		local d0 = rng:NextNumber(8, Rr - 16)
		local L = rng:NextNumber(10, 22)
		local dir = Vector3.new(math.cos(a), 0, math.sin(a))
		local from = c + dir * d0 + Vector3.new(0, 0.1 + #F.Cracks * 0.006, 0) -- (each vein its own height)
		table.insert(
			F.Cracks,
			part({
				Size = Vector3.new(rng:NextNumber(0.4, 0.9), 0.15, L),
				CFrame = CFrame.lookAt(from, from + dir)
					* CFrame.Angles(0, rng:NextNumber(-0.5, 0.5), 0)
					* CFrame.new(0, 0, -L / 2),
				Color = CRYSTAL2,
				Material = Enum.Material.Neon,
			})
		)
	end
	-- the rim: dark rock teeth with crystal clusters bursting out of them
	for i = 1, 44 do
		local a = i / 44 * math.pi * 2 + rng:NextNumber(-0.04, 0.04)
		local h = rng:NextNumber(4, 10)
		local w = rng:NextNumber(5, 9)
		local p = c + Vector3.new(math.cos(a) * (Rr + 4), h / 2 - 1, math.sin(a) * (Rr + 4))
		part({
			Size = Vector3.new(w, h, w * 0.8),
			CFrame = CFrame.lookAt(p, Vector3.new(c.X, p.Y, c.Z))
				* CFrame.Angles(rng:NextNumber(-0.35, 0.1), rng:NextNumber(-0.4, 0.4), rng:NextNumber(-0.25, 0.25)),
			Color = i % 3 == 0 and rock2 or rock,
		})
		if i % 3 == 0 then
			cluster(
				c + Vector3.new(math.cos(a) * (Rr + 5), h - 1.5, math.sin(a) * (Rr + 5)),
				rng:NextNumber(1.5, 2.6),
				CRYSTAL
			)
		end
	end
	-- THE PILLARS: 8 tall glowing crystals round the rim (where BossFights fires the phase-3 shards from: R + 8, 26 up)
	F.Volcanoes = {}
	for i = 1, 8 do
		local a = (i / 8) * math.pi * 2
		local base = c + Vector3.new(math.cos(a) * (Rr + 8), -2, math.sin(a) * (Rr + 8))
		part({
			Size = Vector3.new(7, 6, 7),
			CFrame = CFrame.new(base + Vector3.new(0, 1, 0)) * CFrame.Angles(0, a, 0),
			Color = rock2,
		})
		local pil = part({
			Size = Vector3.new(4.5, 26, 4.5),
			CFrame = CFrame.new(base + Vector3.new(0, 15, 0)) * CFrame.Angles(0, a + 0.4, 0.05),
			Color = i % 2 == 0 and CRYSTAL or CRYSTAL2,
			Material = Enum.Material.Glass,
			Transparency = 0.1,
		})
		local tip = part({
			Size = Vector3.new(3, 3, 3),
			CFrame = CFrame.new(base + Vector3.new(0, 28, 0)) * CFrame.Angles(0.6, a, 0.6),
			Color = Color3.new(1, 1, 1),
			Material = Enum.Material.Neon,
		})
		local l = Instance.new("PointLight")
		l.Color, l.Range, l.Brightness = i % 2 == 0 and CRYSTAL or CRYSTAL2, 30, 2
		l.Parent = tip
		local _ = pil
		table.insert(
			F.Volcanoes,
			emitter(tip, {
				Texture = SPARK_TEX,
				Rate = 0,
				Lifetime = NumberRange.new(0.6, 1.2),
				Speed = NumberRange.new(10, 26),
				Size = NumberSequence.new(1.6, 0),
				Color = ColorSequence.new(Color3.new(1, 1, 1), CRYSTAL2),
				LightEmission = 1,
				SpreadAngle = Vector2.new(180, 180),
			})
		)
	end
	-- the cave sea: dark still water with a faint violet glow (bubbles pop in it - arenaTick)
	F.Lava = part({
		Size = Vector3.new(1400, 2, 1400),
		CFrame = CFrame.new(c - Vector3.new(0, 14, 0)),
		Color = Color3.fromRGB(14, 16, 34),
		Material = Enum.Material.SmoothPlastic, -- (dark still water: Glass mirrored the bright sky)
	})
	F.LavaGlow = part({
		Size = Vector3.new(1400, 0.2, 1400),
		CFrame = CFrame.new(c - Vector3.new(0, 12.8, 0)),
		Color = CRYSTAL,
		Material = Enum.Material.Neon,
		Transparency = 0.86,
	})
	F.GlowBase = 0.86
	-- stalagmites rising out of the sea (crystal-topped) + stalactites hanging from the cave roof
	for i = 1, 14 do
		local a = i / 14 * math.pi * 2 + rng:NextNumber(-0.2, 0.2)
		local d = rng:NextNumber(110, 180)
		local h = rng:NextNumber(40, 110)
		local base = c + Vector3.new(math.cos(a) * d, -14, math.sin(a) * d)
		local w = rng:NextNumber(14, 24)
		local y, lvl = 0, 0
		while y < h do
			local s = w * (1 - y / h * 0.85)
			local seg = s * 1.3
			part({
				Size = Vector3.new(s, seg, s),
				CFrame = CFrame.new(base + Vector3.new(0, y + seg / 2, 0)) * CFrame.Angles(0, lvl * 0.6, 0),
				Color = lvl % 2 == 0 and rock or rock2,
			})
			y += seg * 0.85
			lvl += 1
		end
		cluster(
			base + Vector3.new(0, h * 0.6, 0),
			rng:NextNumber(3, 6),
			i % 2 == 0 and CRYSTAL or Color3.fromRGB(255, 154, 232)
		)
		local top = c + Vector3.new(math.cos(a + 0.2) * d * 0.9, 150, math.sin(a + 0.2) * d * 0.9)
		local sh = rng:NextNumber(30, 70)
		part({
			Size = Vector3.new(w * 0.7, sh, w * 0.7),
			CFrame = CFrame.new(top - Vector3.new(0, sh / 2, 0)) * CFrame.Angles(0, i, 0),
			Color = rock,
		})
	end
	part({
		Size = Vector3.new(1400, 8, 1400),
		CFrame = CFrame.new(c + Vector3.new(0, 154, 0)),
		Color = Color3.fromRGB(16, 16, 30),
	})
	local sky = part({
		Size = Vector3.new(Rr * 3, 1, Rr * 3),
		CFrame = CFrame.new(c + Vector3.new(0, 50, 0)),
		Transparency = 1,
		Material = Enum.Material.SmoothPlastic,
	})
	emitter(sky, {
		Texture = SPARK_TEX,
		Rate = 30,
		Lifetime = NumberRange.new(5, 8),
		Speed = NumberRange.new(2, 6),
		Size = NumberSequence.new(0.6, 0.1),
		Color = ColorSequence.new(CRYSTAL2, CRYSTAL),
		LightEmission = 1,
		EmissionDirection = Enum.NormalId.Bottom,
		SpreadAngle = Vector2.new(30, 30),
	})
	folder.Parent = fxFolder
	F.ArenaFolder = folder
	grade.TintColor = Color3.fromRGB(220, 215, 255)
	grade.Contrast, grade.Saturation, grade.Brightness = 0.18, 0.15, -0.04
	grade.Enabled = true
	bloom.Enabled = true
end

-- THE SHADOW KING's ARENA: a void platform floating in space - black stone carved with glowing violet runes, its edge
-- crumbling into floating shards, a RING OF FLOATING CROWNS turning slowly round it, purple fog, distant broken islands,
-- stars - and a deep violet grade
local function buildVoidArena(F)
	local c = F.Center
	local Rr = BF.ArenaRadius
	local rock = Color3.fromRGB(22, 16, 34)
	local rock2 = Color3.fromRGB(36, 28, 54)
	local gold = Color3.fromRGB(220, 172, 60)
	local folder = Instance.new("Folder")
	folder.Name = "Arena"
	local rng = Random.new(13)
	local function part(props)
		props.Parent = folder
		props.Material = props.Material or Enum.Material.Basalt
		return fxPart(props)
	end
	part({
		Shape = Enum.PartType.Cylinder,
		Size = Vector3.new(8, (Rr + 6) * 2, (Rr + 6) * 2),
		CFrame = CFrame.new(c - Vector3.new(0, 3.95, 0)) * CFrame.Angles(0, 0, math.pi / 2),
		Color = rock,
	})
	-- the underside: an upside-down mountain of rock breaking up into the void
	for k = 1, 5 do
		local r = (Rr + 4) * (1 - k * 0.17)
		part({
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(10, r * 2, r * 2),
			CFrame = CFrame.new(c - Vector3.new(0, 8 + k * 9, 0)) * CFrame.Angles(0, k, math.pi / 2),
			Color = k % 2 == 0 and rock or rock2,
		})
	end
	-- runes: a glowing violet circle + spokes carved in the floor (they pulse)
	F.Cracks = {}
	for _, r in ipairs({ 18, 40 }) do
		local n = math.floor(r * 0.9)
		for i = 1, n do
			local a = i / n * math.pi * 2
			local p = c + Vector3.new(math.cos(a) * r, 0.12, math.sin(a) * r)
			table.insert(
				F.Cracks,
				part({
					Size = Vector3.new(0.6, 0.15, r * 2 * math.pi / n * 0.7),
					CFrame = CFrame.lookAt(p, Vector3.new(c.X, p.Y, c.Z)) * CFrame.Angles(0, math.pi / 2, 0),
					Color = VOID,
					Material = Enum.Material.Neon,
				})
			)
		end
	end
	for i = 1, 8 do
		local a = i / 8 * math.pi * 2
		local dir = Vector3.new(math.cos(a), 0, math.sin(a))
		table.insert(
			F.Cracks,
			part({
				Size = Vector3.new(0.6, 0.15, 22),
				CFrame = CFrame.lookAt(c + dir * 29 + Vector3.new(0, 0.17, 0), c + dir * 40 + Vector3.new(0, 0.17, 0)),
				Color = VOID_HI,
				Material = Enum.Material.Neon,
			})
		)
	end
	-- the edge: broken stone teeth, shards floating off it
	for i = 1, 40 do
		local a = i / 40 * math.pi * 2 + rng:NextNumber(-0.04, 0.04)
		local h = rng:NextNumber(2, 7)
		local w = rng:NextNumber(5, 9)
		local p = c + Vector3.new(math.cos(a) * (Rr + 4), h / 2 - 1, math.sin(a) * (Rr + 4))
		part({
			Size = Vector3.new(w, h, w * 0.8),
			CFrame = CFrame.lookAt(p, Vector3.new(c.X, p.Y, c.Z))
				* CFrame.Angles(rng:NextNumber(-0.3, 0.1), rng:NextNumber(-0.4, 0.4), 0),
			Color = i % 3 == 0 and rock2 or rock,
		})
		if i % 2 == 0 then
			local s = rng:NextNumber(2, 5)
			part({
				Size = Vector3.new(s, s, s),
				CFrame = CFrame.new(
					c
						+ Vector3.new(
							math.cos(a) * (Rr + rng:NextNumber(10, 22)),
							rng:NextNumber(-10, 12),
							math.sin(a) * (Rr + rng:NextNumber(10, 22))
						)
				) * CFrame.Angles(rng:NextNumber(0, 3), rng:NextNumber(0, 3), 0),
				Color = rock2,
			})
		end
	end
	-- THE RING OF FLOATING CROWNS (they turn slowly round the arena - arenaTick)
	F.Crowns = {}
	for i = 1, 10 do
		local m = Instance.new("Model")
		local band = part({
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(2.4, 7, 7),
			CFrame = CFrame.Angles(0, 0, math.pi / 2),
			Color = gold,
			Material = Enum.Material.Metal,
		})
		band.Parent = m
		for k = 1, 6 do
			local a = k / 6 * math.pi * 2
			local prong = part({
				Size = Vector3.new(1, 3, 1),
				CFrame = CFrame.new(math.cos(a) * 3.1, 2.4, math.sin(a) * 3.1) * CFrame.Angles(0, -a, 0),
				Color = gold,
				Material = Enum.Material.Metal,
			})
			prong.Parent = m
			local gem = part({
				Shape = Enum.PartType.Ball,
				Size = Vector3.one * 1.1,
				CFrame = CFrame.new(math.cos(a) * 3.1, 4.1, math.sin(a) * 3.1),
				Color = VOID_HI,
				Material = Enum.Material.Neon,
			})
			gem.Parent = m
		end
		m.PrimaryPart = band
		m.Parent = folder
		table.insert(F.Crowns, { Model = m, A = i / 10 * math.pi * 2, Y = rng:NextNumber(10, 22) })
	end
	-- distant broken islands, a far-off planet, stars, purple fog
	for i = 1, 9 do
		local a = i / 9 * math.pi * 2 + rng:NextNumber(-0.3, 0.3)
		local d = rng:NextNumber(160, 300)
		local s = rng:NextNumber(14, 40)
		local p = c + Vector3.new(math.cos(a) * d, rng:NextNumber(-60, 40), math.sin(a) * d)
		part({ Size = Vector3.new(s, s * 0.5, s), CFrame = CFrame.new(p) * CFrame.Angles(0, a, 0.1), Color = rock2 })
		part({
			Size = Vector3.new(s * 0.6, s * 0.7, s * 0.6),
			CFrame = CFrame.new(p - Vector3.new(0, s * 0.5, 0)) * CFrame.Angles(0, a + 0.7, 0),
			Color = rock,
		})
	end
	local planet = part({
		Shape = Enum.PartType.Ball,
		Size = Vector3.one * 160,
		CFrame = CFrame.new(c + Vector3.new(-380, 140, -420)),
		Color = Color3.fromRGB(90, 40, 150),
		Material = Enum.Material.SmoothPlastic,
	})
	local _ = planet
	F.Volcanoes = {}
	local fog = part({
		Size = Vector3.new(600, 1, 600),
		CFrame = CFrame.new(c - Vector3.new(0, 40, 0)),
		Transparency = 1,
		Material = Enum.Material.SmoothPlastic,
	})
	table.insert(
		F.Volcanoes,
		emitter(fog, {
			Texture = SMOKE_TEX,
			Rate = 16,
			Lifetime = NumberRange.new(5, 9),
			Speed = NumberRange.new(6, 14),
			Size = NumberSequence.new(20, 50),
			Color = ColorSequence.new(Color3.fromRGB(120, 60, 200), Color3.fromRGB(40, 10, 70)),
			Transparency = NumberSequence.new(0.5, 1),
			LightEmission = 0.4,
			EmissionDirection = Enum.NormalId.Top,
		})
	)
	local stars = part({
		Size = Vector3.new(700, 1, 700),
		CFrame = CFrame.new(c + Vector3.new(0, 200, 0)),
		Transparency = 1,
		Material = Enum.Material.SmoothPlastic,
	})
	emitter(stars, {
		Texture = SPARK_TEX,
		Rate = 40,
		Lifetime = NumberRange.new(8, 12),
		Speed = NumberRange.new(0.5, 2),
		Size = NumberSequence.new(1.2, 0.4),
		Color = ColorSequence.new(Color3.new(1, 1, 1), VOID_HI),
		LightEmission = 1,
		EmissionDirection = Enum.NormalId.Bottom,
	})
	folder.Parent = fxFolder
	F.ArenaFolder = folder
	grade.TintColor = Color3.fromRGB(225, 205, 255)
	grade.Contrast, grade.Saturation, grade.Brightness = 0.22, 0.12, -0.06 -- (-0.08 too dark, 0.04 too bright)
	grade.Enabled = true
	bloom.Enabled = true
end
local ARENAS = {} -- [bossKey] = its own arena builder (the Volcano: the lava island below)
ARENAS.Jungle = buildSwampArena
ARENAS.Crystal = buildCrystalArena
ARENAS.Shadow = buildVoidArena
-- THE BLOCK-BUILT ARENAS (owner-approved 2026-10-28: tools/claude_design/arenas/make_arenas.py -> SHMeshTemplates.
-- Arena_<Key> Body + GlowBody, piece centres in ArenaData): the stud-style arena replaces the drawn scenery round the
-- fight - the drawn arena's own parts are hidden on your screen (their effects - volcano bursts, sparks - keep playing). The server's floor + wall are untouched; the meshes never collide.
local ArenaData = require(ReplicatedStorage:WaitForChild("ArenaData"))
local function meshArena(F)
	local data = ArenaData[F.Key]
	local folder = F.ArenaFolder or fxFolder:FindFirstChild("Arena")
	if not data or not folder then
		return
	end
	local pieces = {}
	for piece in pairs(data) do
		local mp = SHMeshes.get("Arena_" .. F.Key, piece)
		if not mp then
			return -- (not installed in this place yet: keep the drawn arena)
		end
		pieces[piece] = mp
	end
	-- (all of it, the pulsing floor cracks too - the block arena has its own; two rune circles showed on the Shadow floor)
	for _, p in ipairs(folder:GetDescendants()) do
		if p:IsA("BasePart") then
			p.LocalTransparencyModifier = 1
		end
	end
	-- (the meshes load turned half round, like the gates; an arena is turned back so the design's -Z side - the Shadow
	-- King's throne - lies BEYOND the boss, away from where the fighters spawn at +Z)
	local base = CFrame.new(F.Center) * CFrame.Angles(0, math.pi, 0)
	for piece, mp in pairs(pieces) do
		local c = data[piece]
		mp.Anchored, mp.CanCollide, mp.CanQuery, mp.CanTouch = true, false, false, false
		mp.CFrame = base * CFrame.new(-c.X, c.Y, -c.Z)
		mp.Parent = folder
	end
end
local function buildArena(F)
	if ARENAS[F.Key] then
		return ARENAS[F.Key](F)
	end
	local b = F.Cfg
	local c = F.Center
	local Rr = BF.ArenaRadius
	local lava = b.Color
	local rock = Color3.fromRGB(46, 32, 28)
	local rock2 = Color3.fromRGB(70, 48, 40)
	local folder = Instance.new("Folder")
	folder.Name = "Arena"
	local rng = Random.new(7)
	local function part(props)
		props.Parent = folder
		props.Material = props.Material or Enum.Material.Basalt
		return fxPart(props)
	end
	-- the island: a thick slab of dark rock, its underside breaking into boulders
	part({
		Shape = Enum.PartType.Cylinder,
		Size = Vector3.new(10, (Rr + 6) * 2, (Rr + 6) * 2),
		CFrame = CFrame.new(c - Vector3.new(0, 4.95, 0)) * CFrame.Angles(0, 0, math.pi / 2),
		Color = rock,
	})
	for i = 1, 14 do
		local a = i / 14 * math.pi * 2
		local s = rng:NextNumber(14, 24)
		part({
			Size = Vector3.new(s, s * 0.8, s),
			CFrame = CFrame.new(c + Vector3.new(math.cos(a) * (Rr - 6), -12, math.sin(a) * (Rr - 6)))
				* CFrame.Angles(rng:NextNumber(0, 1), a, rng:NextNumber(0, 1)),
			Color = rock2,
		})
	end
	-- glowing cracks across the floor (they pulse)
	F.Cracks = {}
	for i = 1, 16 do
		local a = rng:NextNumber(0, math.pi * 2)
		local d0 = rng:NextNumber(8, Rr - 18)
		local L = rng:NextNumber(10, 22)
		local dir = Vector3.new(math.cos(a), 0, math.sin(a))
		local from = c + dir * d0 + Vector3.new(0, 0.12, 0)
		local turn = CFrame.Angles(0, rng:NextNumber(-0.5, 0.5), 0)
		local cr = part({
			Size = Vector3.new(rng:NextNumber(0.5, 1.1), 0.15, L),
			CFrame = CFrame.lookAt(from, from + dir) * turn * CFrame.new(0, 0, -L / 2),
			Color = lava,
			Material = Enum.Material.Neon,
		})
		table.insert(F.Cracks, cr)
	end
	-- the jagged rim: tilted rock teeth of every size
	for i = 1, 44 do
		local a = i / 44 * math.pi * 2 + rng:NextNumber(-0.04, 0.04)
		local h = rng:NextNumber(4, 11)
		local w = rng:NextNumber(5, 9)
		local p = c + Vector3.new(math.cos(a) * (Rr + 4), h / 2 - 1, math.sin(a) * (Rr + 4))
		part({
			Size = Vector3.new(w, h, w * 0.8),
			CFrame = CFrame.lookAt(p, Vector3.new(c.X, p.Y, c.Z))
				* CFrame.Angles(rng:NextNumber(-0.35, 0.1), rng:NextNumber(-0.4, 0.4), rng:NextNumber(-0.25, 0.25)),
			Color = i % 3 == 0 and rock2 or rock,
		})
		if i % 4 == 0 then
			-- a lava drip down the outside of the rim
			part({
				Size = Vector3.new(1.2, h + 6, 1.2),
				CFrame = CFrame.new(c + Vector3.new(math.cos(a) * (Rr + 7.5), h / 2 - 4, math.sin(a) * (Rr + 7.5))),
				Color = lava,
				Material = Enum.Material.Neon,
			})
		end
	end
	-- the lava sea all round (it heaves slowly) + a glow layer on top
	F.Lava = part({
		Size = Vector3.new(1400, 2, 1400),
		CFrame = CFrame.new(c - Vector3.new(0, 14, 0)),
		Color = lava:Lerp(Color3.fromRGB(120, 30, 10), 0.35),
		Material = Enum.Material.CrackedLava,
	})
	F.LavaGlow = part({
		Size = Vector3.new(1400, 0.2, 1400),
		CFrame = CFrame.new(c - Vector3.new(0, 12.8, 0)),
		Color = lava,
		Material = Enum.Material.Neon,
		Transparency = 0.75,
	})
	local heat = Instance.new("PointLight")
	heat.Color, heat.Range, heat.Brightness = lava, 60, 2
	heat.Parent = F.LavaGlow
	-- rock spires round the island, streaked with lava
	for i = 1, 12 do
		local a = i / 12 * math.pi * 2 + rng:NextNumber(-0.2, 0.2)
		local d = rng:NextNumber(110, 170)
		local h = rng:NextNumber(50, 130)
		local base = c + Vector3.new(math.cos(a) * d, -14, math.sin(a) * d)
		local w = rng:NextNumber(14, 22)
		local y = 0
		local lvl = 0
		while y < h do -- (stacked, narrowing, twisting blocks)
			local s = w * (1 - y / h * 0.75)
			local seg = s * 1.4
			part({
				Size = Vector3.new(s, seg, s),
				CFrame = CFrame.new(base + Vector3.new(0, y + seg / 2, 0))
					* CFrame.Angles(0, lvl * 0.5, rng:NextNumber(-0.08, 0.08)),
				Color = lvl % 2 == 0 and rock or rock2,
			})
			y += seg * 0.85
			lvl += 1
		end
		part({
			Size = Vector3.new(1.5, h * 0.7, 1.5),
			CFrame = CFrame.new(base + Vector3.new(w * 0.4, h * 0.35, 0)),
			Color = lava,
			Material = Enum.Material.Neon,
		})
	end
	-- volcanoes on the horizon, smoking, now and then blasting a column of fire into the sky
	F.Volcanoes = {}
	for i = 1, 4 do
		local a = i / 4 * math.pi * 2 + 0.6
		local base = c + Vector3.new(math.cos(a) * 330, -14, math.sin(a) * 330)
		local H = rng:NextNumber(150, 220)
		local steps = 8
		for k = 0, steps - 1 do
			local s = 220 * (1 - k / steps) + 30
			part({
				Shape = Enum.PartType.Cylinder,
				Size = Vector3.new(H / steps + 1, s, s),
				CFrame = CFrame.new(base + Vector3.new(0, k * H / steps + H / steps / 2, 0))
					* CFrame.Angles(0, 0, math.pi / 2),
				Color = k % 2 == 0 and rock or rock2,
			})
		end
		local top = part({
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(2, 40, 40),
			CFrame = CFrame.new(base + Vector3.new(0, H + 1, 0)) * CFrame.Angles(0, 0, math.pi / 2),
			Color = lava,
			Material = Enum.Material.Neon,
		})
		emitter(top, {
			Texture = SMOKE_TEX,
			Rate = 6,
			Lifetime = NumberRange.new(6, 9),
			Speed = NumberRange.new(20, 30),
			Size = NumberSequence.new(20, 60),
			Color = ColorSequence.new(Color3.fromRGB(60, 50, 50)),
			Transparency = NumberSequence.new(0.3, 1),
			SpreadAngle = Vector2.new(15, 15),
			EmissionDirection = Enum.NormalId.Right,
		})
		local erupt = emitter(top, {
			Texture = FIRE_TEX,
			Rate = 0,
			Lifetime = NumberRange.new(1.5, 2.5),
			Speed = NumberRange.new(80, 130),
			Size = NumberSequence.new(18, 4),
			Color = ColorSequence.new(Color3.fromRGB(255, 220, 90), lava),
			LightEmission = 1,
			SpreadAngle = Vector2.new(12, 12),
			Acceleration = Vector3.new(0, -40, 0),
			EmissionDirection = Enum.NormalId.Right,
		})
		table.insert(F.Volcanoes, erupt)
	end
	-- embers drifting down over the whole arena, smoke curling up off the lava
	local sky = part({
		Size = Vector3.new(Rr * 3, 1, Rr * 3),
		CFrame = CFrame.new(c + Vector3.new(0, 60, 0)),
		Transparency = 1,
		Material = Enum.Material.SmoothPlastic,
	})
	emitter(sky, {
		Texture = SPARK_TEX,
		Rate = 40,
		Lifetime = NumberRange.new(5, 8),
		Speed = NumberRange.new(4, 9),
		Size = NumberSequence.new(0.6, 0.1),
		Color = ColorSequence.new(Color3.fromRGB(255, 200, 90), lava),
		LightEmission = 1,
		EmissionDirection = Enum.NormalId.Bottom,
		SpreadAngle = Vector2.new(30, 30),
		Acceleration = Vector3.new(2, 0, 1),
	})
	local sea = part({
		Size = Vector3.new(500, 1, 500),
		CFrame = CFrame.new(c - Vector3.new(0, 12, 0)),
		Transparency = 1,
		Material = Enum.Material.SmoothPlastic,
	})
	emitter(sea, {
		Texture = SMOKE_TEX,
		Rate = 12,
		Lifetime = NumberRange.new(4, 7),
		Speed = NumberRange.new(6, 12),
		Size = NumberSequence.new(8, 26),
		Color = ColorSequence.new(Color3.fromRGB(90, 60, 50)),
		Transparency = NumberSequence.new(0.5, 1),
		EmissionDirection = Enum.NormalId.Top,
	})
	folder.Parent = fxFolder
	F.ArenaFolder = folder
	-- the storm grade
	grade.TintColor = Color3.fromRGB(255, 222, 200)
	grade.Contrast, grade.Saturation, grade.Brightness = 0.18, 0.2, -0.03
	grade.Enabled = true
	bloom.Enabled = true
end
function arenaOff()
	grade.Enabled = false
	bloom.Enabled = false
end
-- every frame: the lava heaves, the cracks pulse, now and then a volcano erupts or a lava bubble pops
-- THE FINAL BOSS's SKY (owner: "the atmosphere should look crazy since its the last boss"): everything here is far
-- above / below / outside the fight - a giant swirling VOID VORTEX under the arena, AURORA ribbons rippling across the
-- sky, void embers rising out of the abyss, SHOOTING STARS, and giant LIGHTNING cracking in the distance (a flash +
-- thunder). The sky's colour itself cycles violet -> magenta -> crimson (ClientFX, the Shadow fight lighting).
local function voidSky(F)
	local folder = F.ArenaFolder or fxFolder
	local c = F.Center
	local VIO, MAG, CRIM, CYAN =
		Color3.fromRGB(150, 60, 255),
		Color3.fromRGB(255, 50, 200),
		Color3.fromRGB(255, 40, 80),
		Color3.fromRGB(60, 220, 255)
	-- (owner 2026-10-29: "lighting is still too dark in shadow doesn't feel cool"): STAGE LIGHTS - a ring of big
	-- coloured lights round the arena (violet / magenta / cyan, slowly pulsing) + a bright white key light over the
	-- middle, so the floor, the walls and the King all catch colour instead of sinking into the night
	do
		local rig = Instance.new("Model")
		rig.Name = "VoidStageLights"
		local cols = { VIO, CYAN, MAG, VIO, CYAN, MAG, VIO, CYAN }
		local lights = {}
		for i, col in ipairs(cols) do
			local a = (i - 1) / #cols * math.pi * 2
			local p = fxPart({
				Parent = rig,
				Size = Vector3.one,
				Transparency = 1,
				CFrame = CFrame.new(c + Vector3.new(math.cos(a) * 52, 22, math.sin(a) * 52)),
			})
			local l = Instance.new("PointLight")
			l.Color, l.Range, l.Brightness, l.Shadows = col, 60, 3, false
			l.Parent = p
			table.insert(lights, l)
		end
		local key = fxPart({
			Parent = rig,
			Size = Vector3.one,
			Transparency = 1,
			CFrame = CFrame.new(c + Vector3.new(0, 45, 0)),
		})
		local kl = Instance.new("PointLight")
		kl.Color, kl.Range, kl.Brightness, kl.Shadows = Color3.fromRGB(240, 230, 255), 60, 1.2, false
		kl.Parent = key
		rig.Parent = folder
		task.spawn(function()
			while rig.Parent do
				local t = os.clock()
				for i, l in ipairs(lights) do
					l.Brightness = 1.0 + 0.5 * math.sin(t * 1.6 + i * 0.8) -- (owner: "now way too bright")
				end
				task.wait(0.05)
			end
		end)
	end
	-- the VORTEX: rings + spiral arms of glowing blocks deep below, the whole thing turning
	local vortex = Instance.new("Model")
	vortex.Name = "VoidVortex"
	local core = fxPart({
		Parent = vortex,
		Shape = Enum.PartType.Cylinder,
		Size = Vector3.new(2, 120, 120),
		CFrame = CFrame.new(c + Vector3.new(0, -260, 0)) * CFrame.Angles(0, 0, math.pi / 2),
		Color = Color3.fromRGB(8, 0, 16),
		Material = Enum.Material.SmoothPlastic,
	})
	for i, r in ipairs({ 90, 150, 220, 300 }) do
		local seg = 40 + i * 12
		for k = 0, seg - 1 do
			local a = k / seg * math.pi * 2
			if k % 3 ~= 0 then
				fxPart({
					Parent = vortex,
					Size = Vector3.new(2 * math.pi * r / seg * 0.8, 3, 5),
					CFrame = CFrame.new(c + Vector3.new(math.cos(a) * r, -230 + i * 18, math.sin(a) * r))
						* CFrame.Angles(0, -a + math.pi / 2, 0),
					Color = i % 2 == 0 and MAG or VIO,
					Transparency = 0.15,
				})
			end
		end
	end
	for arm = 0, 3 do
		for k = 0, 26 do
			local a = arm * math.pi / 2 + k * 0.22
			local r = 60 + k * 9
			fxPart({
				Parent = vortex,
				Size = Vector3.one * (7 - k * 0.15),
				CFrame = CFrame.new(c + Vector3.new(math.cos(a) * r, -215 + k * 1.5, math.sin(a) * r))
					* CFrame.Angles(0.4, a, 0.3),
				Color = k % 3 == 0 and CYAN or (arm % 2 == 0 and VIO or MAG),
				Transparency = 0.1,
			})
		end
	end
	vortex.PrimaryPart = core
	vortex.Parent = folder
	local vortexBase = vortex:GetPivot()
	-- AURORA: wide glowing ribbons (beams) high over the void, rippling
	local sky = fxPart({
		Parent = folder,
		Size = Vector3.one,
		CFrame = CFrame.new(c + Vector3.new(0, 170, 0)),
		Transparency = 1,
	})
	local auroras = {}
	for i = 1, 5 do
		local z = -260 + i * 95
		local a0 = Instance.new("Attachment")
		a0.Position = Vector3.new(-420, i % 2 * 30, z)
		a0.Parent = sky
		local a1 = Instance.new("Attachment")
		a1.Position = Vector3.new(420, (i + 1) % 2 * 30, z + 60)
		a1.Parent = sky
		local b = Instance.new("Beam")
		b.Attachment0, b.Attachment1 = a0, a1
		b.Segments = 40
		b.Width0, b.Width1 = 70, 110
		b.FaceCamera = false
		b.LightEmission = 1
		b.LightInfluence = 0
		b.Color = ColorSequence.new({
			ColorSequenceKeypoint.new(0, i % 2 == 0 and VIO or CYAN),
			ColorSequenceKeypoint.new(0.5, MAG),
			ColorSequenceKeypoint.new(1, i % 2 == 0 and CYAN or VIO),
		})
		b.Transparency = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 1),
			NumberSequenceKeypoint.new(0.2, 0.45),
			NumberSequenceKeypoint.new(0.8, 0.45),
			NumberSequenceKeypoint.new(1, 1),
		})
		b.Parent = sky
		table.insert(auroras, { Beam = b, Phase = i * 1.3 })
	end
	-- EMBERS rising out of the abyss all round the arena + SHOOTING STARS streaking across the sky
	local ember = fxPart({
		Parent = folder,
		Size = Vector3.new(520, 1, 520),
		CFrame = CFrame.new(c + Vector3.new(0, -70, 0)),
		Transparency = 1,
	})
	local pe = Instance.new("ParticleEmitter")
	pe.Texture = SPARK_TEX
	pe.Color = ColorSequence.new(VIO, MAG)
	pe.LightEmission = 1
	pe.Rate = 70
	pe.Lifetime = NumberRange.new(6, 9)
	pe.Speed = NumberRange.new(10, 22)
	pe.EmissionDirection = Enum.NormalId.Top
	pe.SpreadAngle = Vector2.new(12, 12)
	pe.Size = NumberSequence.new({
		NumberSequenceKeypoint.new(0, 0),
		NumberSequenceKeypoint.new(0.2, 2.6),
		NumberSequenceKeypoint.new(1, 0),
	})
	pe.Transparency = NumberSequence.new(0.1, 1)
	pe.Parent = ember
	local starSrc = fxPart({
		Parent = folder,
		Size = Vector3.new(700, 1, 700),
		CFrame = CFrame.new(c + Vector3.new(0, 230, 0)),
		Transparency = 1,
	})
	local st = Instance.new("ParticleEmitter")
	st.Texture = SPARK_TEX
	st.Color = ColorSequence.new(Color3.new(1, 1, 1), CYAN)
	st.LightEmission = 1
	st.Rate = 4
	st.Lifetime = NumberRange.new(1.4, 2)
	st.Speed = NumberRange.new(180, 260)
	st.EmissionDirection = Enum.NormalId.Right
	st.SpreadAngle = Vector2.new(10, 25)
	st.Orientation = Enum.ParticleOrientation.VelocityParallel
	st.Squash = NumberSequence.new(-2.5)
	st.Size = NumberSequence.new(4, 0)
	st.Parent = starSrc
	-- the tick: the vortex turns, the auroras ripple, lightning now and then
	local nextBolt = 0
	F.SkyTick = function(tsec)
		vortex:PivotTo(CFrame.new(vortexBase.Position) * CFrame.Angles(0, tsec * 0.25, 0) * vortexBase.Rotation)
		for _, au in ipairs(auroras) do
			au.Beam.CurveSize0 = 90 * math.sin(tsec * 0.6 + au.Phase)
			au.Beam.CurveSize1 = -90 * math.cos(tsec * 0.45 + au.Phase)
		end
		if tsec > nextBolt then
			nextBolt = tsec + math.random(25, 50) / 10
			local a, d = math.random() * math.pi * 2, math.random(240, 420)
			local p = c + Vector3.new(math.cos(a) * d, 240, math.sin(a) * d)
			local col = ({ VIO, MAG, CYAN, Color3.new(1, 1, 1) })[math.random(1, 4)]
			for _ = 1, 9 do -- a jagged bolt from the sky down into the void
				local q = p + Vector3.new(math.random(-30, 30), -math.random(35, 55), math.random(-30, 30))
				local seg = fxPart({
					Parent = folder,
					Size = Vector3.new(3, 3, (q - p).Magnitude),
					CFrame = CFrame.lookAt((p + q) / 2, q),
					Color = col,
				})
				tween(seg, 0.4, { Transparency = 1 })
				Debris:AddItem(seg, 0.45)
				p = q
			end
			screenFlash(col, 0.18)
			sfx({ "Thunder", 0.5 })
		end
	end
end
local function arenaTick(F, tsec)
	if F.SkyTick then
		F.SkyTick(tsec)
	end
	if F.Lava then
		F.LavaGlow.Transparency = (F.GlowBase or 0.7) + 0.12 * math.sin(tsec * 1.7) * (F.GlowBase and 0.4 or 1)
	end
	if F.Cracks then
		local k = 0.5 + 0.5 * math.sin(tsec * 3)
		for i, cr in ipairs(F.Cracks) do
			cr.Transparency = 0.15 + 0.35 * ((k + i * 0.13) % 1)
		end
	end
	if F.Volcanoes and tsec > (F.NextErupt or 0) then
		F.NextErupt = tsec + math.random(3, 7)
		local v = F.Volcanoes[math.random(1, #F.Volcanoes)]
		v:Emit(60)
	end
	if F.Crowns then -- (the Shadow King's ring of floating crowns turns slowly)
		for _, cr in ipairs(F.Crowns) do
			local a = cr.A + tsec * 0.12
			local r = BF.ArenaRadius + 18
			cr.Model:PivotTo(
				CFrame.new(
					F.Center + Vector3.new(math.cos(a) * r, cr.Y + math.sin(tsec + cr.A * 3) * 1.5, math.sin(a) * r)
				) * CFrame.Angles(0.25 * math.sin(tsec * 0.7 + cr.A), tsec * 0.6, 0.25)
			)
		end
	end
	if F.Lava and tsec > (F.NextBubble or 0) then
		F.NextBubble = tsec + 0.35
		local a, d = math.random() * math.pi * 2, math.random(BF.ArenaRadius + 14, 200)
		local p = F.Center + Vector3.new(math.cos(a) * d, -12.6, math.sin(a) * d)
		local bub =
			fxPart({ Shape = Enum.PartType.Ball, Size = Vector3.one * 2, CFrame = CFrame.new(p), Color = F.Cfg.Color })
		tween(bub, 0.6, { Size = Vector3.one * math.random(5, 9), Transparency = 0.2 })
		task.delay(0.6, function()
			tween(bub, 0.15, { Size = Vector3.one * 11, Transparency = 1 })
		end)
		Debris:AddItem(bub, 0.8)
	end
end

-- ---------------------------------------------------------------- CINEMATIC CAMERA
-- shots: a list of { t = seconds, from = CFrame-producing function(rig) } played over `dur`; the camera goes back to
-- normal after. Used for the intro, the phase roars and the death.
local function cinematic(dur, shot)
	local cam = workspace.CurrentCamera
	cine = { T0 = os.clock(), Dur = dur, Shot = shot, Type = cam.CameraType, FOV = cam.FieldOfView }
	cam.CameraType = Enum.CameraType.Scriptable
end
RunService:BindToRenderStep("BossCine", Enum.RenderPriority.Camera.Value + 1, function()
	if not cine then
		return
	end
	local cam = workspace.CurrentCamera
	local t = os.clock() - cine.T0
	if t >= cine.Dur or not Fight or not Fight.Rig then
		cam.CameraType = Enum.CameraType.Custom
		cam.FieldOfView = cine.FOV
		cine = nil
		return
	end
	local cf, fov = cine.Shot(t, Fight.Rig)
	cam.CFrame = cf
	cam.FieldOfView = fov or 70
end)
local function headOf(rig)
	return rig.HeadPos or (rig.Root.Position + Vector3.new(0, rig.Height * 0.8, 0))
end
local function frontOf(rig)
	local lv = rig.Root.CFrame.LookVector
	return Vector3.new(lv.X, 0, lv.Z).Unit * -1 -- (its front is +Z: the root looks "backwards")
end

-- ---------------------------------------------------------------- HIT FEEL: combo counter
local combo = label({ -- (small, bottom left under your health bar: "x4 COMBO")
	Size = UDim2.fromOffset(200, 34),
	AnchorPoint = Vector2.new(0, 1),
	Position = UDim2.new(0, 22, 1, -62),
	TextXAlignment = Enum.TextXAlignment.Left,
	Font = Enum.Font.LuckiestGuy,
	Text = "",
	TextColor3 = Color3.fromRGB(255, 226, 60),
	Visible = false,
	Parent = root,
})
combo:FindFirstChildOfClass("UIStroke").Thickness = 3
combo.Parent = gui
local comboScale = new("UIScale", { Parent = combo })
local comboN, comboAt = 0, 0
local function onMyHit(crit)
	if os.clock() - comboAt > 2 then
		comboN = 0
	end
	comboN += 1
	comboAt = os.clock()
	if comboN >= 2 then
		combo.Visible = true
		combo.Text = "x" .. comboN .. " COMBO"
		combo.TextColor3 = crit and Color3.fromRGB(255, 120, 60) or Color3.fromRGB(255, 226, 60)
		comboScale.Scale = 1.5
		tween(comboScale, 0.18, { Scale = 1 }, Enum.EasingStyle.Back)
		local n = comboN
		task.delay(2, function()
			if comboN == n then
				combo.Visible = false
			end
		end)
	end
	-- a camera kick (field of view punch)
	local cam = workspace.CurrentCamera
	if not cine then
		local base = cam.FieldOfView
		cam.FieldOfView = base + (crit and 6 or 3)
		tween(cam, 0.15, { FieldOfView = base })
	end
end

-- ---------------------------------------------------------------- LEAP SLAM
ATTACK.LeapSlam = {
	-- crouch, LAUNCH sky-high, hang there over its target, then crash down
	Pose = function(t, wind)
		local P = {}
		if t < 0.4 then
			local k = ease(t / 0.4)
			P.ArmN = CFrame.Angles(R(40) * k, 0, R(-20) * k)
			P.ArmP = CFrame.Angles(R(40) * k, 0, R(20) * k)
			P.LegN = CFrame.Angles(R(-40) * k, 0, 0)
			P.LegP = CFrame.Angles(R(-40) * k, 0, 0)
			return P, R(25) * k, -3 * k
		elseif t < wind then
			P.ArmN = CFrame.Angles(R(-170), 0, R(-25))
			P.ArmP = CFrame.Angles(R(-170), 0, R(25))
			P.LegN = CFrame.Angles(R(-25), 0, 0)
			P.LegP = CFrame.Angles(R(15), 0, 0)
			P.Tail = CFrame.Angles(R(-40), 0, 0)
			return P, -R(10), 0
		end
		P.ArmN = CFrame.Angles(R(-60), 0, R(-40))
		P.ArmP = CFrame.Angles(R(-60), 0, R(40))
		P.LegN = CFrame.Angles(R(-30), 0, 0)
		P.LegP = CFrame.Angles(R(-30), 0, 0)
		return P, R(20), -2.5
	end,
	-- where it is: launching from its spot, up in an arc, down on the target
	Pos = function(t, wind, data)
		local from, to = data.Origin, data.Land
		if t < 0.4 then
			return from
		end
		local u = math.clamp((t - 0.4) / (wind - 0.4), 0, 1)
		local p = from:Lerp(to, ease(u))
		local h = 4 * u * (1 - u) * 90 -- (a 90-stud-high arc)
		return p + Vector3.new(0, h, 0)
	end,
	Face = function(data)
		local d = (data.Land - data.Origin) * Vector3.new(1, 0, 1)
		return d.Magnitude > 0.5 and d.Unit or Fight.Face
	end,
	Warn = function(data)
		SoundFX.Play("BossRoar")
		-- its shadow grows where it'll land (dark, with a pulsing red ring) - get out!
		local c = data.Land + Vector3.new(0, 0.2, 0)
		local sh = disc(c, 2, Color3.fromRGB(10, 6, 6), 0.3)
		sh.Material = Enum.Material.SmoothPlastic
		tween(
			sh,
			data.Wind,
			{ Size = Vector3.new(0.2, data.Radius * 2, data.Radius * 2), Transparency = 0.15 },
			Enum.EasingStyle.Quad,
			Enum.EasingDirection.In
		)
		local ring = disc(c + Vector3.new(0, 0.05, 0), data.Radius, Color3.fromRGB(255, 50, 30), 0.3, 0.3)
		task.spawn(function()
			local t0 = os.clock()
			while os.clock() - t0 < data.Wind and ring.Parent do
				ring.Transparency = 0.2 + 0.5 * (0.5 + 0.5 * math.sin((os.clock() - t0) * 18))
				task.wait()
			end
		end)
		Debris:AddItem(sh, data.Wind + 0.05)
		Debris:AddItem(ring, data.Wind + 0.05)
		popNumber(c + Vector3.new(0, 5, 0), "RUN!", Color3.fromRGB(255, 255, 255), true)
		task.delay(0.38, function()
			sfx({ "BossWhoosh", 0.35 }, { "BossStep", 0.6 })
		end)
		task.delay(math.max(0, data.Wind - 0.7), function()
			sfx({ "MeteorFall", 0.8 })
		end)
		-- launch dust
		burst(data.Origin + Vector3.new(0, 1, 0), Color3.fromRGB(120, 90, 70), 30, 40, 4, SMOKE_TEX)
		shake(0.8, 0.3)
	end,
	Hit = function(data)
		local c = data.Land + Vector3.new(0, 1, 0)
		Fight.Pos = data.Land
		shake(3.5, 0.7)
		screenFlash(Color3.fromRGB(255, 190, 140), 0.5)
		sfx("Explosion", { "BossSlam", 0.65 }, { "Rumble", 0.8 }, { "Thunder", 0.6 })
		boom(c, Fight.Cfg.Color, data.Radius + 6)
		-- the crater: a dark ring of broken rock + a glowing rim that cools
		local crater = disc(c - Vector3.new(0, 0.85, 0), data.Radius, Color3.fromRGB(30, 18, 14), 0, 0.25)
		crater.Material = Enum.Material.Basalt
		local rim = disc(c - Vector3.new(0, 0.8, 0), data.Radius + 1, Fight.Cfg.Color, 0.1, 0.22)
		tween(rim, 3, { Transparency = 1 })
		tween(crater, 3.5, { Transparency = 1 })
		Debris:AddItem(crater, 3.6)
		Debris:AddItem(rim, 3.1)
		-- a ring of dust rolling out + rocks everywhere
		local dust = fxPart({
			Shape = Enum.PartType.Cylinder,
			Size = Vector3.new(4, 6, 6),
			CFrame = CFrame.new(c) * CFrame.Angles(0, 0, math.pi / 2),
			Color = Color3.fromRGB(140, 110, 90),
			Material = Enum.Material.SmoothPlastic,
			Transparency = 0.4,
		})
		tween(dust, 0.6, { Size = Vector3.new(1, data.Radius * 4, data.Radius * 4), Transparency = 1 })
		Debris:AddItem(dust, 0.65)
		for _ = 1, 16 do
			local a = math.random() * math.pi * 2
			local rock = fxPart({
				Size = Vector3.one * (1 + math.random() * 2.5),
				CFrame = CFrame.new(c),
				Color = Color3.fromRGB(70, 45, 35),
				Material = Enum.Material.Basalt,
			})
			local d = math.random(10, 26)
			tween(rock, 0.55, {
				CFrame = CFrame.new(c + Vector3.new(math.cos(a) * d, math.random(8, 20), math.sin(a) * d))
					* CFrame.Angles(3, 2, 1),
			})
			task.delay(0.55, function()
				tween(
					rock,
					0.45,
					{ CFrame = rock.CFrame - Vector3.new(0, 22, 0), Transparency = 1 },
					Enum.EasingStyle.Quad,
					Enum.EasingDirection.In
				)
			end)
			Debris:AddItem(rock, 1.1)
		end
	end,
}

-- ---------------------------------------------------------------- THE VENOM SERPENT's attacks (poison green)
local function noPose()
	return {}, 0, 0
end
-- a green warning circle (warnRing with a toxic fill)
local function toxicRing(center, radius, life)
	warnRing(center, radius, Color3.fromRGB(70, 200, 50), life, TOXIC_HI)
end
-- a glob of venom flying in an arc from a to b over dur seconds
local function venomGlob(a, b, dur, size)
	local g = fxPart({
		Shape = Enum.PartType.Ball,
		Size = Vector3.one * (size or 2.4),
		CFrame = CFrame.new(a),
		Color = TOXIC,
	})
	local trail = fxPart({ Size = Vector3.new(1, 1, 1), CFrame = CFrame.new(a), Transparency = 1 })
	emitter(trail, {
		Texture = SPARK_TEX,
		Rate = 60,
		Lifetime = NumberRange.new(0.25, 0.45),
		Speed = NumberRange.new(1, 3),
		Size = NumberSequence.new(1.2, 0),
		Color = ColorSequence.new(TOXIC_HI, TOXIC),
		LightEmission = 1,
	})
	local t0 = os.clock()
	local h = math.max(14, (b - a).Magnitude * 0.25)
	local conn
	conn = RunService.RenderStepped:Connect(function()
		local u = math.clamp((os.clock() - t0) / dur, 0, 1)
		local p = a:Lerp(b, u) + Vector3.new(0, 4 * u * (1 - u) * h, 0)
		g.CFrame = CFrame.new(p)
		trail.CFrame = CFrame.new(p)
		if u >= 1 or not g.Parent then
			conn:Disconnect()
			g:Destroy()
			trail:Destroy()
		end
	end)
end

-- FANG STRIKE: it rears back, then LUNGES along a lane at its target and on past them - sidestep out of the lane
ATTACK.FangStrike = {
	Pose = noPose,
	Pos = function(t, wind, data)
		if t < wind then
			return data.From
		end
		local u = math.clamp((t - wind) / (data.Dash or 0.3), 0, 1)
		return data.From:Lerp(data.To, 1 - (1 - u) * (1 - u))
	end,
	Face = function(data)
		return data.Dir
	end,
	Warn = function(data)
		local from = data.From + Vector3.new(0, 0.18, 0)
		local to = data.To + Vector3.new(0, 0.18, 0)
		local len = (to - from).Magnitude + 10
		local mid = from + data.Dir * (len / 2 - 4)
		-- the lane: dark venom-green with bright edges, an arrow of light racing down it toward the hit
		local lane = fxPart({
			Size = Vector3.new(data.Width, 0.2, len),
			CFrame = CFrame.lookAt(mid, mid + data.Dir),
			Color = Color3.fromRGB(60, 160, 40),
			Transparency = 0.7,
		})
		tween(lane, data.Wind, { Transparency = 0.35, Color = TOXIC }, Enum.EasingStyle.Linear)
		for _, sd in ipairs({ -1, 1 }) do
			local edge = fxPart({
				Size = Vector3.new(0.5, 0.25, len),
				CFrame = CFrame.lookAt(mid, mid + data.Dir) * CFrame.new(sd * data.Width / 2, 0.02, 0),
				Color = TOXIC_HI,
				Transparency = 0.15,
			})
			Debris:AddItem(edge, data.Wind + 0.35)
		end
		local fill = fxPart({
			Size = Vector3.new(data.Width * 0.6, 0.22, 0.5),
			CFrame = CFrame.lookAt(from, from + data.Dir),
			Color = TOXIC_HI,
			Transparency = 0.3,
		})
		tween(fill, data.Wind, {
			Size = Vector3.new(data.Width * 0.6, 0.22, len),
			CFrame = CFrame.lookAt(mid + Vector3.new(0, 0.03, 0), mid + data.Dir),
		}, Enum.EasingStyle.Linear)
		Debris:AddItem(lane, data.Wind + 0.35)
		Debris:AddItem(fill, data.Wind + 0.05)
		popNumber(mid + Vector3.new(0, 5, 0), "SIDESTEP!", Color3.fromRGB(255, 255, 255), true)
		sfx({ "SnakeHiss", 0.8 }, { "BeastGroan", 1.2 })
		task.delay(math.max(0, data.Wind - 0.3), function()
			sfx({ "BossWhoosh", 0.7 }, { "SnakeHiss", 1.1 })
		end)
	end,
	Hit = function(data)
		shake(1.8, 0.4)
		sfx({ "BossSlam", 0.9 }, { "Crumble", 1.2 }, "Rumble")
		-- dust + torn-up moss spraying out behind it as it slides down the lane
		local dash = data.Dash or 0.3
		for i = 0, 6 do
			task.delay(dash * i / 6, function()
				if not Fight then
					return
				end
				local p = data.From:Lerp(data.To, i / 6) + Vector3.new(0, 0.8, 0)
				burst(p, Color3.fromRGB(90, 120, 60), 8, 22, 2.6, SMOKE_TEX)
				burst(p, TOXIC, 5, 18, 1.2)
			end)
		end
		task.delay(dash, function()
			if not Fight then
				return
			end
			local c = data.To + Vector3.new(0, 1, 0)
			shake(1.2, 0.3)
			burst(c, TOXIC, 24, 40, 1.8)
			local splat = disc(data.To + Vector3.new(0, 0.2, 0), 5, TOXIC, 0.2, 0.2)
			tween(splat, 1.5, { Transparency = 1, Size = Vector3.new(0.2, 12, 12) })
			Debris:AddItem(splat, 1.6)
		end)
		Fight.Pos = data.To
	end,
}

-- POISON SPIT: it gathers venom, then spits glowing globs that splash into POOLS - they stay ~4 s, get out of them
ATTACK.PoisonSpit = {
	Pose = noPose,
	Warn = function(data)
		sfx({ "SnakeHiss", 0.75 }, { "Bubbles", 0.8 })
		shake(0.4, data.Wind)
		local fall = math.min(0.6, data.Wind)
		for i, s in ipairs(data.Spots) do
			local c = Fight.Center + s + Vector3.new(0, 0.15 + i * 0.02, 0) -- (overlapping circles: each its own height)
			toxicRing(c, data.Radius, data.Wind)
			task.delay(data.Wind - fall + (i % 3) * 0.03, function()
				if not Fight then
					return
				end
				if i == 1 then
					sfx({ "AcidHiss", 1.1 }, { "BossWhoosh", 1.3 })
				end
				local head = (Fight.Rig and Fight.Rig.HeadPos)
					or ((data.Origin or Fight.Center) + Vector3.new(0, 30, 0))
				venomGlob(head, c, fall, 2.6)
			end)
		end
	end,
	Hit = function(data)
		shake(1.2, 0.3)
		sfx({ "Splash", 0.9 }, { "AcidHiss", 0.9 }, { "Sizzle", 1.1 })
		local linger = data.Linger or 4
		for i, s in ipairs(data.Spots) do
			-- (each pool a step higher than the last: two that overlap never flicker into each other)
			local c = Fight.Center + s + Vector3.new(0, 0.24 + i * 0.03, 0)
			burst(c + Vector3.new(0, 1, 0), TOXIC, 20, 36, 1.8)
			-- the pool: a glowing puddle, a darker rim, bubbles popping out of it, then it soaks away
			local pool = disc(c, data.Radius, TOXIC, 0.3, 0.22)
			local rim = disc(c - Vector3.new(0, 0.03, 0), data.Radius + 0.8, VENOM_DARK, 0.15, 0.2)
			rim.Material = Enum.Material.SmoothPlastic
			pool.Size = Vector3.new(0.22, 2, 2)
			tween(pool, 0.18, { Size = Vector3.new(0.22, data.Radius * 2, data.Radius * 2) }, Enum.EasingStyle.Back)
			local light = Instance.new("PointLight")
			light.Color, light.Range, light.Brightness = TOXIC, data.Radius * 2.2, 2
			light.Parent = pool
			emitter(pool, {
				Texture = SPARK_TEX,
				Rate = 18,
				Lifetime = NumberRange.new(0.5, 1),
				Speed = NumberRange.new(3, 7),
				Size = NumberSequence.new(0.9, 0),
				Color = ColorSequence.new(TOXIC_HI, TOXIC),
				LightEmission = 1,
				EmissionDirection = Enum.NormalId.Right, -- (the disc is turned on its side: +X = up)
				SpreadAngle = Vector2.new(25, 25),
			})
			emitter(pool, {
				Texture = SMOKE_TEX,
				Rate = 4,
				Lifetime = NumberRange.new(1.2, 2),
				Speed = NumberRange.new(2, 4),
				Size = NumberSequence.new(3, 7),
				Color = ColorSequence.new(Color3.fromRGB(120, 220, 90)),
				Transparency = NumberSequence.new(0.6, 1),
				EmissionDirection = Enum.NormalId.Right,
			})
			task.spawn(function()
				local t0 = os.clock()
				while os.clock() - t0 < linger and pool.Parent do
					pool.Transparency = 0.3 + 0.15 * math.sin((os.clock() - t0) * 6)
					task.wait(0.05)
				end
				if pool.Parent then
					tween(pool, 0.4, { Transparency = 1, Size = Vector3.new(0.22, 1, 1) })
					tween(rim, 0.4, { Transparency = 1 })
				end
			end)
			Debris:AddItem(pool, linger + 0.5)
			Debris:AddItem(rim, linger + 0.5)
		end
	end,
}

-- THE EDGE FLOOD (phase 2+, BossFights edgeFlood): a band of poison swamp water floods in over the arena's outer edge -
-- it flashes first ("GET TO THE MIDDLE!"), rises, bubbles while it lasts, then drains away
-- (style "Void": the Shadow King's shrinking arena - the void eating the edge, for good)
local function edgeFlood(inner, t0, t1, style)
	if not Fight then
		return
	end
	local void = style == "Void"
	local COL, COL_HI = void and Color3.fromRGB(95, 30, 170) or TOXIC, void and VOID_HI or TOXIC_HI
	local c = Fight.Center
	local outer = BF.ArenaRadius + 8
	local w = outer - inner
	local n = 40
	local segs = {}
	local seg = (outer * 2 * math.pi) / n + 0.8
	for i = 1, n do
		local a = i / n * math.pi * 2
		local mid = (inner + outer) / 2
		local p = c + Vector3.new(math.cos(a) * mid, 0.2, math.sin(a) * mid)
		local s = fxPart({
			Size = Vector3.new(w, 0.3, seg),
			CFrame = CFrame.lookAt(p, Vector3.new(c.X, p.Y, c.Z)) * CFrame.Angles(0, math.pi / 2, 0),
			Color = COL,
			Transparency = 0.75,
		})
		if i % 5 == 0 then
			emitter(s, {
				Texture = SPARK_TEX,
				Rate = 10,
				Lifetime = NumberRange.new(0.6, 1.1),
				Speed = NumberRange.new(3, 6),
				Size = NumberSequence.new(1.1, 0),
				Color = ColorSequence.new(COL_HI, COL),
				LightEmission = 1,
				EmissionDirection = Enum.NormalId.Top,
				Enabled = false,
			})
		end
		table.insert(segs, s)
		-- the inner edge glows bright: the line not to cross
		local ep = c + Vector3.new(math.cos(a) * inner, 0.25, math.sin(a) * inner)
		local edge = fxPart({
			Size = Vector3.new(0.7, 0.35, (inner * 2 * math.pi) / n + 0.4),
			CFrame = CFrame.lookAt(ep, Vector3.new(c.X, ep.Y, c.Z)) * CFrame.Angles(0, math.pi / 2, 0),
			Color = COL_HI,
			Transparency = 0.2,
		})
		table.insert(segs, edge)
	end
	if void then
		bigCard("THE VOID IS EATING THE ARENA — GET TO THE MIDDLE!", VOID_HI, 2)
		sfx({ "Shadow", 0.6 }, { "Rumble", 0.7 }, { "Crumble", 0.7 })
	else
		bigCard("☠ POISON FLOOD — GET TO THE MIDDLE!", TOXIC, 1.6)
		sfx({ "Splash", 0.6 }, { "Bubbles", 0.7 }, { "SnakeHiss", 0.8 })
	end
	task.spawn(function()
		while Fight and now() < t1 do
			local tt = now()
			for _, s in ipairs(segs) do
				if not s.Parent then
					return
				end
				if tt < t0 then
					s.Transparency = 0.45 + 0.35 * (0.5 + 0.5 * math.sin(tt * 18)) -- (flashing: get out!)
				else
					s.Transparency = 0.25 + 0.08 * math.sin(tt * 3 + s.Position.X * 0.1)
					s.Material = Enum.Material.Neon
					local pe = s:FindFirstChildOfClass("ParticleEmitter")
					if pe then
						pe.Enabled = true
					end
				end
			end
			task.wait(0.05)
		end
		for _, s in ipairs(segs) do
			if s.Parent then
				tween(s, 0.6, { Transparency = 1 })
				Debris:AddItem(s, 0.7)
			end
		end
	end)
end

-- ---------------------------------------------------------------- THE CRYSTAL GOLEM's attacks (purple + cyan)
-- a crystal spike: a tall glowing shard standing out of the floor (tilted a little), grows up then shatters
local function spike(pos, h, w, col, life)
	local s = fxPart({
		Size = Vector3.new(w, 0.2, w),
		CFrame = CFrame.new(pos)
			* CFrame.Angles(math.random() * 0.4 - 0.2, math.random() * 3, math.random() * 0.4 - 0.2),
		Color = col,
		Material = Enum.Material.Glass,
		Transparency = 0.15,
	})
	local top = s.CFrame * CFrame.new(0, h / 2, 0)
	tween(s, 0.12, { Size = Vector3.new(w, h, w), CFrame = top }, Enum.EasingStyle.Back)
	task.delay(life or 0.6, function()
		if s.Parent then
			burst(s.Position, col, 6, 26, 1.2)
			tween(s, 0.25, { Size = Vector3.new(w * 0.3, h * 0.2, w * 0.3), Transparency = 1 })
		end
	end)
	Debris:AddItem(s, (life or 0.6) + 0.3)
	return s
end
-- PRISM LASER: its chest gem charges (a fan on the floor shows where the beam will sweep, the bright ray = where it
-- starts)... then a BEAM fires and sweeps slowly round - run round ahead of it. Phase 2: two beams, back to back.
local function laserAngle(data)
	local u = math.clamp((now() - (data.T0 or now()) - data.Wind) / data.Sweep, 0, 1)
	return data.Start + data.Sign * data.Arc * u
end
ATTACK.PrismLaser = {
	Pose = noPose,
	Hold = function(data)
		return data.Sweep + 0.3
	end,
	Face = function(data)
		local a = laserAngle(data)
		return Vector3.new(math.cos(a), 0, math.sin(a))
	end,
	Warn = function(data)
		local c = (data.Origin or Fight.Center) + Vector3.new(0, 0.18, 0)
		for b = 0, data.Beams - 1 do
			for i = 0, 14 do
				local a = data.Start + b * math.pi + data.Sign * data.Arc * (i / 14)
				local dir = Vector3.new(math.cos(a), 0, math.sin(a))
				local ray = fxPart({
					Size = Vector3.new(i == 0 and 2.4 or 1.2, 0.2, data.Length),
					CFrame = CFrame.lookAt(c + dir * data.Length / 2, c + dir * data.Length),
					Color = i == 0 and CRYSTAL2 or CRYSTAL,
					Transparency = i == 0 and 0.2 or 0.82,
				})
				Debris:AddItem(ray, data.Wind + 0.05)
			end
		end
		-- the chest gem charging: a ball of light swelling on its chest
		local rig = Fight.Rig
		if rig then
			local orb = fxPart({
				Shape = Enum.PartType.Ball,
				Size = Vector3.one,
				CFrame = CFrame.new(rig.Root.Position + Vector3.new(0, rig.Height * 0.55, 0)),
				Color = CRYSTAL2,
			})
			local l = Instance.new("PointLight")
			l.Color, l.Range, l.Brightness = CRYSTAL2, 30, 4
			l.Parent = orb
			tween(orb, data.Wind, { Size = Vector3.one * 7 }, Enum.EasingStyle.Quad, Enum.EasingDirection.In)
			Debris:AddItem(orb, data.Wind + 0.05)
		end
		popNumber(c + Vector3.new(0, 5, 0), "RUN ROUND IT!", Color3.fromRGB(255, 255, 255), true)
		sfx({ "PrismZap", 0.6 }, { "BeastGroan", 1.1 })
		task.delay(math.max(0, data.Wind - 0.4), function()
			sfx({ "PrismZap", 0.9 })
		end)
	end,
	Hit = function(data)
		shake(1.2, 0.3)
		screenFlash(Color3.fromRGB(220, 240, 255), 0.3)
		sfx({ "PrismZap", 1 }, { "Zap", 0.8 }, { "BossWhoosh", 0.5 })
		local beams = {}
		for b = 1, data.Beams do
			local core =
				fxPart({ Shape = Enum.PartType.Cylinder, Size = Vector3.new(1, 3, 3), Color = Color3.new(1, 1, 1) })
			local glow = fxPart({
				Shape = Enum.PartType.Cylinder,
				Size = Vector3.new(1, data.Width, data.Width),
				Color = CRYSTAL2,
				Transparency = 0.45,
			})
			local scorch = fxPart({ Size = Vector3.one, Transparency = 1 })
			emitter(scorch, {
				Texture = SPARK_TEX,
				Rate = 80,
				Lifetime = NumberRange.new(0.2, 0.5),
				Speed = NumberRange.new(10, 24),
				Size = NumberSequence.new(1.4, 0),
				Color = ColorSequence.new(Color3.new(1, 1, 1), CRYSTAL),
				LightEmission = 1,
				SpreadAngle = Vector2.new(70, 70),
			})
			beams[b] = { core, glow, scorch }
		end
		local t0 = os.clock()
		local conn
		conn = RunService.RenderStepped:Connect(function()
			if not Fight or os.clock() - t0 > data.Sweep + 0.1 then
				conn:Disconnect()
				for _, b in ipairs(beams) do
					for _, p in ipairs(b) do
						p:Destroy()
					end
				end
				return
			end
			local a = laserAngle(data)
			local o = (Fight.CurPos or data.Origin or Fight.Center) + Vector3.new(0, 3.5, 0)
			for b, parts in ipairs(beams) do
				local dir = Vector3.new(math.cos(a + (b - 1) * math.pi), 0, math.sin(a + (b - 1) * math.pi))
				local from = o + dir * 4
				local to = o + dir * data.Length
				local mid = (from + to) / 2
				local len = (to - from).Magnitude
				local cf = CFrame.lookAt(mid, to) * CFrame.Angles(0, math.pi / 2, 0)
				local wob = 1 + 0.15 * math.sin(os.clock() * 40)
				parts[1].Size = Vector3.new(len, 1.6 * wob, 1.6 * wob)
				parts[1].CFrame = cf
				parts[2].Size = Vector3.new(len, data.Width * wob, data.Width * wob)
				parts[2].CFrame = cf
				parts[3].CFrame = CFrame.new(to - Vector3.new(0, 3, 0))
			end
		end)
	end,
}
-- (phase 3) THE PILLARS fire: a shard flies from a pillar top into a glowing circle at someone's feet
local function pillarShots(shots, landAt, radius)
	if not Fight then
		return
	end
	local warn = math.max(0.1, landAt - now())
	sfx({ "PrismZap", 1.3 })
	for i, sh in ipairs(shots) do
		local spot = Fight.Center + sh.Spot + Vector3.new(0, 0.15, 0)
		warnRing(spot, radius, CRYSTAL, warn, CRYSTAL2)
		local fly = math.min(0.5, warn)
		task.delay(warn - fly, function()
			if not Fight then
				return
			end
			local shard = fxPart({
				Size = Vector3.new(1.6, 1.6, 6),
				CFrame = CFrame.lookAt(sh.From, spot),
				Color = CRYSTAL2,
				Material = Enum.Material.Neon,
			})
			tween(shard, fly, { CFrame = CFrame.lookAt(spot, spot + (spot - sh.From).Unit) }, Enum.EasingStyle.Linear)
			Debris:AddItem(shard, fly + 0.02)
			task.delay(fly, function()
				if i == 1 then
					sfx({ "GlassSmash", 1.2 })
				end
				burst(spot + Vector3.new(0, 1, 0), CRYSTAL2, 16, 36, 1.6)
				spike(spot, 5, 1.8, CRYSTAL, 0.9)
			end)
		end)
	end
end

-- ---------------------------------------------------------------- THE SHADOW KING's attacks (void purple + black)
-- a shadow hand: a black palm + 4 long fingers with glowing violet edges, rising out of the floor and clutching
local function shadowHand(c, size)
	local m = Instance.new("Model")
	local parts = {}
	local function piece(sz, off, col, mat)
		local p = fxPart({ Size = sz, Color = col, Material = mat or Enum.Material.SmoothPlastic, Parent = m })
		table.insert(parts, { p, off })
		return p
	end
	piece(Vector3.new(size * 0.9, size * 0.9, size * 0.35), CFrame.new(0, size * 0.45, 0), VOID_BLACK)
	for k = -1.5, 1.5 do
		piece(
			Vector3.new(size * 0.18, size * 0.9, size * 0.2),
			CFrame.new(k * size * 0.22, size * 1.3, 0) * CFrame.Angles(-0.3, 0, k * 0.1),
			VOID_BLACK
		)
		piece(
			Vector3.new(size * 0.1, size * 0.25, size * 0.24),
			CFrame.new(k * size * 0.22, size * 1.75, -0.1),
			VOID,
			Enum.Material.Neon
		)
	end
	m.Parent = fxFolder
	local t0 = os.clock()
	local face = math.random() * math.pi * 2
	local conn
	conn = RunService.RenderStepped:Connect(function()
		local t = os.clock() - t0
		if t > 1.1 or not m.Parent then
			conn:Disconnect()
			m:Destroy()
			return
		end
		-- up out of the floor fast, the fingers curling shut, then sinking back
		local up = t < 0.15 and easeOutBack(t / 0.15) or (t < 0.7 and 1 or 1 - ease((t - 0.7) / 0.4))
		local curl = math.clamp((t - 0.1) / 0.3, 0, 1)
		local base = CFrame.new(c + Vector3.new(0, -size * 2 + size * 2 * up, 0)) * CFrame.Angles(0, face, 0)
		for i, x in ipairs(parts) do
			local off = x[2]
			if i > 1 then
				off = off * CFrame.Angles(-1.2 * curl, 0, 0)
			end
			x[1].CFrame = base * off
		end
	end)
end
-- DARKNESS: the light dies - only a little glow round you - and it strikes out of the dark where people stand (each
-- strike's violet circle glows first: move!)
local darkCC = Instance.new("ColorCorrectionEffect")
darkCC.Name = "BossDark"
darkCC.Enabled = false
darkCC.Parent = Lighting
local darkVig = new("ImageLabel", {
	Size = UDim2.fromScale(1.6, 1.6),
	AnchorPoint = Vector2.new(0.5, 0.5),
	Position = UDim2.fromScale(0.5, 0.5),
	BackgroundTransparency = 1,
	Image = "rbxassetid://1526405635",
	ImageColor3 = Color3.new(0, 0, 0),
	ImageTransparency = 1,
	ZIndex = 0,
	Parent = gui,
})
local function darkness(on, secs)
	if on then
		darkCC.Enabled = true
		darkCC.Brightness, darkCC.Contrast, darkCC.Saturation = 0, 0, 0
		darkCC.TintColor = Color3.new(1, 1, 1)
		tween(darkCC, secs or 0.8, {
			Brightness = -0.32,
			Contrast = 0.45,
			Saturation = -0.55,
			TintColor = Color3.fromRGB(150, 120, 200),
		})
		tween(darkVig, secs or 0.8, { ImageTransparency = 0, Size = UDim2.fromScale(1.05, 1.05) })
		local me = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		if me and not me:FindFirstChild("BossDarkLight") then
			local l = Instance.new("PointLight")
			l.Name = "BossDarkLight"
			l.Color, l.Range, l.Brightness = Color3.fromRGB(200, 170, 255), 18, 3
			l.Parent = me
		end
	else
		tween(darkCC, 0.6, { Brightness = 0, Contrast = 0, Saturation = 0, TintColor = Color3.new(1, 1, 1) })
		tween(darkVig, 0.6, { ImageTransparency = 1, Size = UDim2.fromScale(1.6, 1.6) })
		task.delay(0.65, function()
			if darkVig.ImageTransparency > 0.99 then
				darkCC.Enabled = false
			end
		end)
		for _, plr in ipairs({ player }) do
			local me = plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
			local l = me and me:FindFirstChild("BossDarkLight")
			if l then
				l:Destroy()
			end
		end
	end
end
ATTACK.Darkness = {
	Pose = noPose,
	Hold = function(data)
		return data.Dur + data.Warn
	end,
	Warn = function(data)
		sfx({ "Shadow", 0.6 }, { "BossRoar", 0.6 })
		popNumber((data.Origin or Fight.Center) + Vector3.new(0, 6, 0), "WATCH THE GLOW!", VOID_HI, true)
		darkness(true, data.Wind)
		local total = data.Wind + data.Dur + data.Warn + 0.2
		task.delay(total, function()
			darkness(false)
		end)
	end,
	Hit = function()
		shake(0.8, 0.3)
		sfx({ "Shadow", 0.5 })
	end,
}
local function darkStrike(spot, landAt, radius)
	if not Fight then
		return
	end
	local c = Fight.Center + spot + Vector3.new(0, 0.2, 0)
	local warn = math.max(0.05, landAt - now())
	warnRing(c, radius, VOID, warn, VOID_HI)
	local glow = fxPart({ Size = Vector3.one, CFrame = CFrame.new(c + Vector3.new(0, 1, 0)), Transparency = 1 })
	local l = Instance.new("PointLight")
	l.Color, l.Range, l.Brightness = VOID_HI, radius * 2.5, 0
	l.Parent = glow
	tween(l, warn, { Brightness = 5 })
	Debris:AddItem(glow, warn + 0.3)
	-- its EYES open in the dark over the spot: the strike's coming there
	for _, sd in ipairs({ -1, 1 }) do
		local eye = fxPart({
			Size = Vector3.new(1.6, 0.6, 0.3),
			CFrame = CFrame.new(c + Vector3.new(sd * 1.3, 7, 0)) * CFrame.Angles(0, 0, sd * 0.25),
			Color = Color3.fromRGB(255, 80, 240),
			Transparency = 1,
		})
		tween(eye, math.min(0.25, warn), { Transparency = 0 })
		Debris:AddItem(eye, warn + 0.05)
	end
	sfx({ "SnakeHiss", 1.4 })
	task.delay(warn, function()
		if not Fight then
			return
		end
		sfx({ "Shadow", 1.2 }, { "BossSlam", 1.3 })
		shake(1, 0.2)
		-- three claw slashes across the spot
		for k = -1, 1 do
			local slash = fxPart({
				Size = Vector3.new(0.6, 0.6, radius * 2.4),
				CFrame = CFrame.new(c + Vector3.new(k * 1.6, 2.5, 0)) * CFrame.Angles(0.5, 0.6, 0),
				Color = VOID_HI,
			})
			tween(slash, 0.3, { Transparency = 1, Size = Vector3.new(0.1, 0.1, radius * 2.8) })
			Debris:AddItem(slash, 0.35)
		end
		burst(c + Vector3.new(0, 2, 0), VOID, 18, 36, 2, SMOKE_TEX)
	end)
end
-- CROWN BLADES: it flings spinning crown blades that orbit OUT from it (and each clone) in a spiral - dodge between
local function blade()
	local b = fxPart({
		Shape = Enum.PartType.Cylinder,
		Size = Vector3.new(0.4, 6, 6),
		Color = Color3.fromRGB(230, 180, 60),
		Material = Enum.Material.Metal,
	})
	local edge =
		fxPart({ Shape = Enum.PartType.Cylinder, Size = Vector3.new(0.3, 7, 7), Color = VOID_HI, Transparency = 0.3 })
	return { b, edge }
end
ATTACK.CrownBlades = {
	Pose = noPose,
	Hold = function(data)
		return data.Dur
	end,
	Warn = function(data)
		popNumber((data.Origin or Fight.Center) + Vector3.new(0, 6, 0), "DODGE!", Color3.fromRGB(255, 255, 255), true)
		sfx({ "BossWhoosh", 1.2 }, { "Shadow", 0.9 })
		for _, o in ipairs(data.Origins) do
			local c = o + Vector3.new(0, 0.15, 0)
			warnRing(c, 7, VOID, data.Wind, VOID_HI)
		end
	end,
	Hit = function(data)
		sfx({ "BossWhoosh", 0.9 }, { "Zap", 0.7 })
		local list = {}
		for o, origin in ipairs(data.Origins) do
			local n = o == 1 and data.Blades or data.CloneBlades
			for i = 1, n do
				table.insert(list, { O = o, I = i, N = n, Origin = origin, Parts = blade() })
			end
		end
		local t0 = os.clock()
		local conn
		conn = RunService.RenderStepped:Connect(function()
			local t = os.clock() - t0
			if not Fight or t > data.Dur + 0.1 then
				conn:Disconnect()
				for _, x in ipairs(list) do
					x.Parts[1]:Destroy()
					x.Parts[2]:Destroy()
				end
				return
			end
			local rad = 6 + data.Speed * t
			for _, x in ipairs(list) do
				local a = data.A0 + x.O + (x.I / x.N) * math.pi * 2 + data.Spin * t
				local p = x.Origin + Vector3.new(math.cos(a) * rad, 3, math.sin(a) * rad)
				local cf = CFrame.new(p) * CFrame.Angles(0, t * 20, 0) * CFrame.Angles(0, 0, math.pi / 2)
				x.Parts[1].CFrame = cf
				x.Parts[2].CFrame = cf
			end
		end)
	end,
}
-- VOID SLAM: it melts into the floor, rises in the MIDDLE of the arena (its clones at spots of their own) and SLAMS -
-- run out of the circles. Then it's exhausted: the hit window.
ATTACK.VoidSlam = {
	Pose = noPose,
	Pos = function(t, _wind, data)
		return t < 0.35 and data.Origin or data.Land
	end,
	Warn = function(data)
		sfx({ "Shadow", 0.7 }, { "BossRoar", 0.75 })
		burst((data.Origin or Fight.Center) + Vector3.new(0, 3, 0), VOID, 30, 30, 5, SMOKE_TEX)
		local function circle(c, r)
			c = c + Vector3.new(0, 0.15, 0)
			warnRing(c, r, VOID, data.Wind, VOID_HI)
			local pool = disc(c + Vector3.new(0, 0.06, 0), 2, VOID_BLACK, 0.3, 0.25)
			pool.Material = Enum.Material.SmoothPlastic
			tween(
				pool,
				data.Wind,
				{ Size = Vector3.new(0.25, r * 2, r * 2) },
				Enum.EasingStyle.Quad,
				Enum.EasingDirection.In
			)
			Debris:AddItem(pool, data.Wind + 0.05)
		end
		circle(data.Land, data.Radius)
		for _, c in ipairs(data.Clones or {}) do
			circle(c, data.CloneRadius)
		end
		-- THE PULL: for the last data.Pull s a vortex in the middle drags everyone in - run OUTWARD against it
		task.delay(math.max(0, data.Wind - (data.Pull or 0)), function()
			if not Fight or not data.Pull then
				return
			end
			popNumber(
				data.Land + Vector3.new(0, 6, data.Radius * 0.7),
				"RUN OUTWARD!",
				Color3.fromRGB(255, 255, 255),
				true
			)
			sfx({ "Wind", 0.7 }, { "Shadow", 0.6 })
			local vortex = disc(data.Land + Vector3.new(0, 0.5, 0), 6, VOID_BLACK, 0.1, 0.3)
			vortex.Material = Enum.Material.SmoothPlastic
			emitter(vortex, {
				Texture = SPARK_TEX,
				Rate = 120,
				Lifetime = NumberRange.new(0.6, 0.9),
				Speed = NumberRange.new(-60, -40), -- (pulled IN toward the middle)
				Size = NumberSequence.new(1.4, 0.2),
				Color = ColorSequence.new(VOID_HI, VOID),
				LightEmission = 1,
				SpreadAngle = Vector2.new(180, 0),
				EmissionDirection = Enum.NormalId.Top,
			})
			Debris:AddItem(vortex, data.Pull + 0.1)
			local t0 = os.clock()
			local conn
			conn = RunService.RenderStepped:Connect(function(dt)
				if not Fight or os.clock() - t0 > data.Pull then
					conn:Disconnect()
					return
				end
				vortex.CFrame = CFrame.new(vortex.Position) * CFrame.Angles(os.clock() * 4, 0, math.pi / 2)
				local me = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
				if me then
					local v = (data.Land - me.Position) * Vector3.new(1, 0, 1)
					if v.Magnitude > 2 and v.Magnitude < BF.ArenaRadius + 10 then
						me.CFrame += v.Unit * math.min(v.Magnitude, data.PullSpeed * dt)
					end
				end
			end)
		end)
		task.delay(0.35, function()
			if Fight then
				burst(data.Land + Vector3.new(0, 3, 0), VOID, 30, 30, 5, SMOKE_TEX)
				if data.Clones then
					Fight.Clones = data.Clones
				end
			end
		end)
	end,
	Hit = function(data)
		Fight.Pos = data.Land
		shake(3.2, 0.7)
		screenFlash(Color3.fromRGB(210, 170, 255), 0.45)
		sfx("Explosion", { "BossSlam", 0.6 }, { "Shadow", 0.7 }, { "Thunder", 0.7 })
		local function slam(c, r)
			c = c + Vector3.new(0, 1, 0)
			boom(c, VOID, r * 0.7)
			local ring = fxPart({
				Shape = Enum.PartType.Cylinder,
				Size = Vector3.new(2, 6, 6),
				CFrame = CFrame.new(c) * CFrame.Angles(0, 0, math.pi / 2),
				Color = VOID_HI,
				Transparency = 0.3,
			})
			tween(ring, 0.5, { Size = Vector3.new(0.5, r * 2.4, r * 2.4), Transparency = 1 })
			Debris:AddItem(ring, 0.55)
			local crater = disc(c - Vector3.new(0, 0.82, 0), r, VOID_BLACK, 0.1, 0.22)
			tween(crater, 3, { Transparency = 1 })
			Debris:AddItem(crater, 3.1)
		end
		slam(data.Land, data.Radius)
		for _, c in ipairs(data.Clones or {}) do
			slam(c, data.CloneRadius)
		end
	end,
}

-- ---------------------------------------------------------------- TRAPS (Constrict / Crystal Prison - BossFights)
-- a ring of wall pieces round each trap: it rises for the last data.Live s of the wind-up, shrinks R0 -> R1 (the
-- Serpent's body), a GAP stays open (glowing arrows) till GapClose s before the hit, then the crush / the shatter
local function trapRings(data, makePiece, gapColor, life)
	local t0 = data.T0 or now()
	local tA, tB = t0 + data.Wind - data.Live, t0 + data.Wind
	local rings = {}
	for _, tr in ipairs(data.Traps) do
		local n = math.max(14, math.floor(tr.R0 * 1.6))
		local pieces = {}
		for i = 1, n do
			pieces[i] = makePiece(i)
		end
		-- the gap: two glowing posts + an arrow on the floor pointing out
		local c = Fight.Center + tr.C
		local gd = Vector3.new(math.cos(tr.Gap), 0, math.sin(tr.Gap))
		local arrow = fxPart({
			Size = Vector3.new(3, 0.25, 6),
			CFrame = CFrame.lookAt(
				c + gd * tr.R0 + Vector3.new(0, 0.3, 0),
				c + gd * (tr.R0 + 10) + Vector3.new(0, 0.3, 0)
			),
			Color = gapColor,
			Transparency = 1,
		})
		table.insert(rings, { Tr = tr, N = n, Pieces = pieces, Arrow = arrow })
		popNumber(c + Vector3.new(0, 6, 0), "GET OUT THROUGH THE GAP!", Color3.fromRGB(255, 255, 255), true)
	end
	local conn
	conn = RunService.RenderStepped:Connect(function()
		local tt = now()
		if not Fight or tt > tB + (life or 0.4) then
			conn:Disconnect()
			for _, rg in ipairs(rings) do
				for _, pc in ipairs(rg.Pieces) do
					pc:Destroy()
				end
				rg.Arrow:Destroy()
			end
			return
		end
		local rise = math.clamp((tt - tA) / 0.35, 0, 1)
		local u = math.clamp((tt - tA) / math.max(tB - tA, 0.01), 0, 1)
		local gapOpen = tt < tB - data.GapClose
		for _, rg in ipairs(rings) do
			local tr = rg.Tr
			local r = tr.R0 + (tr.R1 - tr.R0) * u
			local c = Fight.Center + tr.C
			for i, pc in ipairs(rg.Pieces) do
				local a = tr.Gap + (i - 0.5) / rg.N * math.pi * 2
				local da = (a - tr.Gap + math.pi) % (math.pi * 2) - math.pi
				local hide = gapOpen and math.abs(da) < data.GapW / 2
				local p = c + Vector3.new(math.cos(a) * r, 0, math.sin(a) * r)
				pc.CFrame = CFrame.lookAt(p, Vector3.new(c.X, p.Y, c.Z))
					* CFrame.new(0, (pc.Size.Y / 2) * rise - pc.Size.Y * (1 - rise) * 0.5, 0)
				pc.Transparency = (hide or tt < tA) and 1 or (pc:GetAttribute("Tr") or 0)
			end
			rg.Arrow.Transparency = (gapOpen and tt >= tA) and (0.2 + 0.3 * math.sin(tt * 14)) or 1
			local gd = Vector3.new(math.cos(tr.Gap), 0, math.sin(tr.Gap))
			rg.Arrow.CFrame =
				CFrame.lookAt(c + gd * (r + 2) + Vector3.new(0, 0.35, 0), c + gd * (r + 12) + Vector3.new(0, 0.35, 0))
		end
	end)
end

-- BURROW: it dives into the floor... a bulge of churned earth TRACKS someone (keep moving!), stops, glows - then the
-- Serpent BURSTS up out of it
ATTACK.Burrow = {
	Pose = noPose,
	Hold = function(data)
		return data.Follow + data.Lock + 1
	end,
	Pos = function(t, wind, data)
		if t < wind + 0.1 then
			return data.Origin
		end
		local tp = Fight.TrackPos and Fight.TrackPos[1]
		local p = tp and Vector3.new(tp.X, Fight.Center.Y, tp.Z) or data.Origin
		return p - Vector3.new(0, (Fight.Rig and Fight.Rig.Height or 40) + 20, 0) -- (hidden under the island)
	end,
	Warn = function(data)
		sfx({ "SnakeHiss", 0.8 }, { "BossWhoosh", 0.6 })
		popNumber(
			(data.Origin or Fight.Center) + Vector3.new(0, 6, 0),
			"KEEP MOVING!",
			Color3.fromRGB(255, 255, 255),
			true
		)
	end,
	Hit = function(data)
		shake(1.4, 0.4)
		sfx({ "Crumble", 0.8 }, "Rumble")
		local c = (data.Origin or Fight.Center) + Vector3.new(0, 1, 0)
		burst(c, Color3.fromRGB(90, 70, 50), 30, 40, 4, SMOKE_TEX)
		-- the bulge: a mound of earth + moss shoving along under the floor, throwing up dirt
		local mound = fxPart({
			Shape = Enum.PartType.Ball,
			Size = Vector3.new(12, 5, 12),
			CFrame = CFrame.new(c),
			Color = Color3.fromRGB(70, 90, 50),
			Material = Enum.Material.Grass,
		})
		local shadow = disc(c, 7, Color3.fromRGB(20, 30, 14), 0.35, 0.2)
		shadow.Material = Enum.Material.SmoothPlastic
		emitter(mound, {
			Texture = SMOKE_TEX,
			Rate = 30,
			Lifetime = NumberRange.new(0.5, 1),
			Speed = NumberRange.new(6, 12),
			Size = NumberSequence.new(3, 6),
			Color = ColorSequence.new(Color3.fromRGB(110, 90, 60)),
			Transparency = NumberSequence.new(0.3, 1),
			SpreadAngle = Vector2.new(50, 50),
		})
		Fight.Mound = { Mound = mound, Shadow = shadow }
		local rumbleAt = 0
		local conn
		conn = RunService.RenderStepped:Connect(function(dt)
			if not Fight or not mound.Parent then
				conn:Disconnect()
				return
			end
			local tp = Fight.TrackPos and Fight.TrackPos[1]
			if tp then
				local goal = Vector3.new(tp.X, Fight.Center.Y + 0.6, tp.Z)
				local p = mound.Position:Lerp(goal, math.min(1, dt * 10))
				mound.CFrame = CFrame.new(p) * CFrame.Angles(0, os.clock() * 3, 0)
				shadow.CFrame = CFrame.new(p - Vector3.new(0, 0.35, 0)) * CFrame.Angles(0, 0, math.pi / 2)
			end
			if os.clock() > rumbleAt then
				rumbleAt = os.clock() + 0.45
				shake(0.3, 0.2)
				sfx({ "BossStep", 0.6 })
			end
		end)
	end,
	OnLock = function(spots, landAt, radius)
		local sp = spots[1]
		local c = Vector3.new(sp.X, Fight.Center.Y + 0.15, sp.Z)
		local warn = math.max(0.05, landAt - now())
		toxicRing(c, radius, warn)
		sfx({ "SnakeHiss", 1.2 }, { "Rumble", 1.1 })
		task.delay(warn, function()
			if not Fight then
				return
			end
			if Fight.Mound then
				Fight.Mound.Mound:Destroy()
				Fight.Mound.Shadow:Destroy()
				Fight.Mound = nil
			end
			Fight.TrackPos = nil
			Fight.Pos = Vector3.new(sp.X, Fight.Center.Y, sp.Z)
			setAnimLater("Attack", { Key = "Emerge", Wind = 0.05, Origin = Fight.Pos }, now())
			shake(2.8, 0.5)
			screenFlash(Color3.fromRGB(200, 255, 180), 0.35)
			sfx("Explosion", { "BossSlam", 0.8 }, { "Crumble", 0.9 }, { "SnakeHiss", 0.7 })
			boom(c + Vector3.new(0, 2, 0), TOXIC, radius + 3)
			for _ = 1, 14 do
				local a = math.random() * math.pi * 2
				local rock = fxPart({
					Size = Vector3.one * (1.2 + math.random() * 2),
					CFrame = CFrame.new(c),
					Color = Color3.fromRGB(70, 90, 55),
					Material = Enum.Material.Slate,
				})
				local d = math.random(8, 18)
				tween(rock, 0.5, {
					CFrame = CFrame.new(c + Vector3.new(math.cos(a) * d, math.random(8, 18), math.sin(a) * d))
						* CFrame.Angles(3, 2, 1),
				})
				task.delay(0.5, function()
					tween(
						rock,
						0.4,
						{ CFrame = rock.CFrame - Vector3.new(0, 20, 0), Transparency = 1 },
						Enum.EasingStyle.Quad,
						Enum.EasingDirection.In
					)
				end)
				Debris:AddItem(rock, 1)
			end
		end)
	end,
}
-- (it bursts up out of the floor: its own rig animation, from where the bulge stopped)
ATTACK.Emerge = {
	Pose = noPose,
	Hold = function()
		return 1.3
	end,
	Pos = function(_t, _wind, data)
		return data.Origin
	end,
	Warn = function() end,
	Hit = function() end,
}

-- CONSTRICT: its body forms a ring round someone and SQUEEZES in - get out through the gap before it closes. Then it's
-- dizzy (the hit window).
ATTACK.Constrict = {
	Pose = noPose,
	Warn = function(data)
		sfx({ "SnakeHiss", 0.6 }, { "Rumble", 0.7 })
		for _, tr in ipairs(data.Traps) do
			toxicRing(Fight.Center + tr.C + Vector3.new(0, 0.15, 0), tr.R0, data.Wind - data.Live)
		end
		local k = 0
		trapRings(data, function()
			k += 1
			local pc = fxPart({
				Shape = Enum.PartType.Ball,
				Size = Vector3.new(4.6, 4.6, 4.6),
				Color = k % 3 == 0 and Color3.fromRGB(242, 200, 74) or Color3.fromRGB(31, 138, 76),
				Material = Enum.Material.SmoothPlastic,
				Transparency = 1,
			})
			pc:SetAttribute("Tr", 0)
			return pc
		end, TOXIC_HI, 0.35)
		task.delay(math.max(0, data.Wind - data.Live), function()
			sfx({ "SnakeHiss", 0.9 }, { "Crumble", 0.6 })
		end)
	end,
	Hit = function(data)
		shake(2.6, 0.5)
		screenFlash(Color3.fromRGB(190, 255, 170), 0.35)
		sfx({ "BossSlam", 0.8 }, { "Crumble", 0.7 }, { "SnakeHiss", 0.6 })
		for _, tr in ipairs(data.Traps) do
			local c = Fight.Center + tr.C + Vector3.new(0, 2, 0)
			boom(c, TOXIC, tr.R1 + 4)
			burst(c, Color3.fromRGB(242, 200, 74), 20, 40, 2)
		end
	end,
}

-- ---------------------------------------------------------------- the Crystal Golem's new moves
-- CRYSTAL PRISON: crystal walls burst up round you in a cage with ONE gap - get out before it seals and shatters
ATTACK.CrystalPrison = {
	Pose = noPose,
	Warn = function(data)
		sfx({ "PrismZap", 0.7 }, { "IcicleCrack", 0.8 })
		for _, tr in ipairs(data.Traps) do
			warnRing(Fight.Center + tr.C + Vector3.new(0, 0.15, 0), tr.R0, CRYSTAL, data.Wind - data.Live, CRYSTAL2)
		end
		local k = 0
		trapRings(data, function()
			k += 1
			local pc = fxPart({
				Size = Vector3.new(3.4, 10, 1.4),
				Color = k % 2 == 0 and CRYSTAL or CRYSTAL2,
				Material = Enum.Material.Glass,
				Transparency = 1,
			})
			pc:SetAttribute("Tr", 0.15)
			return pc
		end, Color3.new(1, 1, 1), 0.05)
		task.delay(math.max(0, data.Wind - data.Live), function()
			sfx({ "GlassSmash", 0.7 }, { "IcicleCrack", 1 })
		end)
		task.delay(math.max(0, data.Wind - data.GapClose), function()
			sfx({ "IcicleCrack", 1.3 })
		end)
	end,
	Hit = function(data)
		shake(1.8, 0.4)
		sfx({ "GlassSmash", 1 }, { "GlassShatter", 0.9 })
		for _, tr in ipairs(data.Traps) do
			local c = Fight.Center + tr.C
			for i = 1, 12 do
				local a = i / 12 * math.pi * 2
				local p = c + Vector3.new(math.cos(a) * tr.R0, 3, math.sin(a) * tr.R0)
				burst(p, i % 2 == 0 and CRYSTAL or CRYSTAL2, 6, 30, 1.4)
				local sh = fxPart({
					Size = Vector3.new(1, 1.6, 0.6),
					CFrame = CFrame.new(p),
					Color = CRYSTAL2,
					Material = Enum.Material.Glass,
				})
				tween(sh, 0.6, {
					CFrame = CFrame.new(p + Vector3.new(math.cos(a) * 8, math.random(2, 8), math.sin(a) * 8))
						* CFrame.Angles(2, 3, 1),
					Transparency = 1,
				})
				Debris:AddItem(sh, 0.65)
			end
		end
	end,
}
-- MIRROR SHARDS: it gathers shards round its fists... flings them out - they fly and BOUNCE off the arena's edge
ATTACK.MirrorShards = {
	Pose = noPose,
	Hold = function(data)
		return math.min(1.2, data.Life)
	end,
	Warn = function(data)
		sfx({ "PrismZap", 0.8 }, { "BeastGroan", 1.1 })
		local o = Fight.Center + data.Shots[1].P + Vector3.new(0, 0.2, 0)
		for _, sh in ipairs(data.Shots) do
			-- a short glowing line where each shard will set off
			local ln = fxPart({
				Size = Vector3.new(1.2, 0.2, 18),
				CFrame = CFrame.lookAt(o + sh.D * 13, o + sh.D * 30),
				Color = CRYSTAL2,
				Transparency = 0.35,
			})
			Debris:AddItem(ln, data.Wind + 0.05)
		end
		popNumber(o + Vector3.new(0, 6, 0), "WEAVE THROUGH!", Color3.fromRGB(255, 255, 255), true)
	end,
	Hit = function(data)
		shake(1, 0.3)
		sfx({ "GlassSmash", 1.2 }, { "BossWhoosh", 1 })
		local shards = {}
		for i, sh in ipairs(data.Shots) do
			local s = fxPart({
				Size = Vector3.new(1.8, 1.8, 4.5),
				Color = i % 2 == 0 and CRYSTAL or CRYSTAL2,
				Material = Enum.Material.Neon,
			})
			local tr = fxPart({ Size = Vector3.one, Transparency = 1 })
			emitter(tr, {
				Texture = SPARK_TEX,
				Rate = 40,
				Lifetime = NumberRange.new(0.2, 0.4),
				Speed = NumberRange.new(0, 2),
				Size = NumberSequence.new(1.2, 0),
				Color = ColorSequence.new(Color3.new(1, 1, 1), CRYSTAL2),
				LightEmission = 1,
			})
			shards[i] = { s, tr, sh, nil }
		end
		local t0 = os.clock()
		local conn
		conn = RunService.RenderStepped:Connect(function()
			local t = os.clock() - t0
			if not Fight or t > data.Life then
				conn:Disconnect()
				for _, x in ipairs(shards) do
					burst(x[1].Position, CRYSTAL2, 6, 20, 1)
					x[1]:Destroy()
					x[2]:Destroy()
				end
				return
			end
			for _, x in ipairs(shards) do
				local q = Fight.Center
					+ Config.BossBounce(x[3].P, x[3].D, data.Speed * t, data.R)
					+ Vector3.new(0, 3, 0)
				local ahead = Fight.Center
					+ Config.BossBounce(x[3].P, x[3].D, data.Speed * t + 0.5, data.R)
					+ Vector3.new(0, 3, 0)
				if (ahead - q).Magnitude > 0.01 then
					x[1].CFrame = CFrame.lookAt(q, ahead) * CFrame.Angles(0, 0, t * 12)
				end
				x[2].CFrame = CFrame.new(q)
				-- a ping when it bounces
				local dirNow = (ahead - q).Unit
				if x[4] and x[4]:Dot(dirNow) < 0.5 then
					burst(q, CRYSTAL2, 8, 20, 1.2)
					sfx({ "IcicleCrack", 1.4 + math.random() * 0.3 })
				end
				x[4] = dirNow
			end
		end)
	end,
}
-- CRYSTAL TREMOR: the floor lights up as tiles - red ones are about to shatter, WHITE ones are safe: get on one!
ATTACK.CrystalTremor = {
	Pose = noPose,
	Warn = function(data)
		SoundFX.Play("BossRoar")
		sfx({ "Rumble", 0.7 }, { "PrismZap", 0.6 })
		popNumber(Fight.Center + Vector3.new(0, 8, 0), "STAND ON A WHITE TILE!", Color3.fromRGB(255, 255, 255), true)
		local T = data.Tile
		local safeSet = {}
		for _, q in ipairs(data.Safe) do
			safeSet[math.floor(q.X / T + 0.5) .. "," .. math.floor(q.Z / T + 0.5)] = true
		end
		local m = math.floor((BF.ArenaRadius - T / 2) / T)
		local red, white = {}, {}
		for i = -m, m do
			for j = -m, m do
				local q = Vector3.new(i * T, 0, j * T)
				if q.Magnitude <= BF.ArenaRadius - T / 2 then
					local safe = safeSet[i .. "," .. j]
					local tile = fxPart({
						Size = Vector3.new(T - 0.8, 0.22, T - 0.8),
						CFrame = CFrame.new(Fight.Center + q + Vector3.new(0, safe and 0.32 or 0.3, 0)),
						Color = safe and Color3.new(1, 1, 1) or Color3.fromRGB(255, 60, 90),
						Transparency = 1,
					})
					table.insert(safe and white or red, tile)
				end
			end
		end
		Fight.Tiles = { Red = red, White = white }
		local t0 = os.clock()
		task.spawn(function()
			while os.clock() - t0 < data.Wind and Fight do
				local u = (os.clock() - t0) / data.Wind
				local pulse = 0.5 + 0.5 * math.sin(os.clock() * (8 + 14 * u))
				for _, p in ipairs(red) do
					p.Transparency = 0.75 - 0.35 * u - 0.15 * pulse
				end
				for _, p in ipairs(white) do
					p.Transparency = 0.15
				end
				task.wait()
			end
		end)
	end,
	Hit = function()
		shake(3, 0.6)
		screenFlash(Color3.fromRGB(255, 200, 220), 0.4)
		sfx("Explosion", { "GlassSmash", 0.7 }, { "GlassShatter", 0.8 }, { "BossSlam", 0.7 })
		local tiles = Fight.Tiles
		Fight.Tiles = nil
		if not tiles then
			return
		end
		for i, p in ipairs(tiles.Red) do
			if i % 3 == 0 then
				burst(p.Position + Vector3.new(0, 1, 0), Color3.fromRGB(255, 120, 160), 5, 26, 1.4)
			end
			p.Material = Enum.Material.Glass
			tween(p, 0.6, { Transparency = 1, CFrame = p.CFrame - Vector3.new(0, 1.5, 0) })
			Debris:AddItem(p, 0.65)
		end
		for _, p in ipairs(tiles.White) do
			tween(p, 1.2, { Transparency = 1 })
			Debris:AddItem(p, 1.25)
		end
	end,
}

-- ---------------------------------------------------------------- the Shadow King's hands (trackers)
-- SHADOW HANDS: a hand's shadow pools under each of you and FOLLOWS you... stops... and the hand grabs up out of it
ATTACK.ShadowHands = {
	Pose = noPose,
	Hold = function(data)
		return data.Follow + data.Lock
	end,
	Warn = function(data)
		sfx({ "Shadow", 0.8 }, { "BeastGroan", 0.8 })
		popNumber((data.Origin or Fight.Center) + Vector3.new(0, 6, 0), "KEEP MOVING!", VOID_HI, true)
	end,
	Hit = function(data)
		sfx({ "Shadow", 1 })
		Fight.HandPools = {}
		local conn
		conn = RunService.RenderStepped:Connect(function(dt)
			if not Fight or not Fight.HandPools then
				conn:Disconnect()
				return
			end
			for i, tp in ipairs(Fight.TrackPos or {}) do
				local pool = Fight.HandPools[i]
				if not pool then
					pool = disc(Vector3.new(tp.X, Fight.Center.Y + 0.4, tp.Z), data.Radius, VOID_BLACK, 0.15, 0.25)
					pool.Material = Enum.Material.SmoothPlastic
					local rim = disc(pool.Position, data.Radius + 0.6, VOID, 0.3, 0.2)
					rim.Parent = pool
					Fight.HandPools[i] = pool
				end
				local goal = Vector3.new(tp.X, Fight.Center.Y + 0.4, tp.Z)
				local p = pool.Position:Lerp(goal, math.min(1, dt * 10))
				pool.CFrame = CFrame.new(p) * CFrame.Angles(0, 0, math.pi / 2)
				local rim = pool:FindFirstChildOfClass("Part")
				if rim then
					rim.CFrame = pool.CFrame * CFrame.new(-0.03, 0, 0)
				end
			end
		end)
	end,
	OnLock = function(spots, landAt, radius)
		local warn = math.max(0.05, landAt - now())
		sfx({ "SnakeHiss", 1.3 }, { "Shadow", 1.2 })
		for _, sp in ipairs(spots) do
			warnRing(Vector3.new(sp.X, Fight.Center.Y + 0.6, sp.Z), radius, VOID, warn, VOID_HI)
		end
		task.delay(warn, function()
			if not Fight then
				return
			end
			for _, pool in ipairs(Fight.HandPools or {}) do
				tween(pool, 0.6, { Transparency = 1 })
				Debris:AddItem(pool, 0.65)
			end
			Fight.HandPools, Fight.TrackPos = nil, nil
			shake(1.6, 0.35)
			sfx({ "Shadow", 1.1 }, { "BossSlam", 1.1 }, { "Crumble", 0.8 })
			for _, sp in ipairs(spots) do
				local c = Vector3.new(sp.X, Fight.Center.Y, sp.Z)
				shadowHand(c, radius * 0.9)
				burst(c + Vector3.new(0, 2, 0), VOID, 14, 30, 2, SMOKE_TEX)
			end
		end)
	end,
}
-- ---------------------------------------------------------------- THE SKELETON RIG (owner: "proper rig + real animations")
-- A boss made in tools/claude_design/bosses: one mesh per bone (BossFights builds them in ReplicatedStorage.BossRigs)
-- driven by the keyframes in BossRigData - the very animations the boss board plays. Each frame: pick the animation
-- (attack / walk / idle / stunned / roar / death), crossfade from the last pose, add a flinch when it's hit and turn its
-- neck toward you, then forward-kinematics through the 21 bones.
local okRig, RigData = pcall(require, ReplicatedStorage:WaitForChild("BossRigData", 20))
if not okRig then
	RigData = {}
end
local function skEase(e, u)
	u = math.clamp(u, 0, 1)
	if e == "l" then
		return u
	elseif e == "o" then
		return 1 - (1 - u) ^ 3
	elseif e == "i" then
		return u ^ 3
	elseif e == "b" then
		local c = 1.9
		return 1 + (c + 1) * (u - 1) ^ 3 + c * (u - 1) ^ 2
	end
	return u * u * (3 - 2 * u)
end
local function lerpKey(k0, k1, u)
	local out = {}
	for n, v in pairs(k0.B) do
		local w = k1.B[n] or { 0, 0, 0 }
		out[n] = Vector3.new(v[1] + (w[1] - v[1]) * u, v[2] + (w[2] - v[2]) * u, v[3] + (w[3] - v[3]) * u)
	end
	for n, w in pairs(k1.B) do
		if not k0.B[n] then
			out[n] = Vector3.new(w[1] * u, w[2] * u, w[3] * u)
		end
	end
	return out, k0.Y + (k1.Y - k0.Y) * u, k0.F + (k1.F - k0.F) * u
end
-- the pose of an animation at time t (seconds): bones (degrees), lift, forward
local function animPose(a, t)
	local keys = a.Keys
	if a.Loop then
		t = t % a.Dur
	else
		t = math.clamp(t, 0, a.Dur)
	end
	local i = 1
	while i < #keys and keys[i + 1].T <= t do
		i += 1
	end
	local k0 = keys[i]
	if i == #keys then
		if a.Loop then
			local span = a.Dur - k0.T
			return lerpKey(k0, keys[1], span > 0 and skEase(keys[1].E, (t - k0.T) / span) or 0)
		end
		return lerpKey(k0, k0, 0)
	end
	local k1 = keys[i + 1]
	return lerpKey(k0, k1, skEase(k1.E, (t - k0.T) / math.max(k1.T - k0.T, 1e-3)))
end
local function buildSkeleton(key, scaleOverride)
	local rd = RigData[key]
	local rigs = ReplicatedStorage:FindFirstChild("BossRigs") or ReplicatedStorage:WaitForChild("BossRigs", 5)
	local src = rigs and rigs:FindFirstChild(key)
	if not rd or not src or #src:GetChildren() < #rd.Parts * 0.8 then
		return nil
	end
	local m = src:Clone()
	local s = scaleOverride or (Config.Bosses[key] and Config.Bosses[key].Scale) or 1.7
	local bonePos = {}
	for _, b in ipairs(rd.Bones) do
		bonePos[b.Name] = b.Pos
	end
	local parts = {}
	for _, spec in ipairs(rd.Parts) do
		local p = m:FindFirstChild(spec.Name)
		if p then
			p.Size = spec.Size * s
			-- (the meshes load turned half round: their rest pose in the boss's own space)
			local rest = CFrame.new(spec.Centre) * CFrame.Angles(0, math.pi, 0)
			if spec.Bone == "Lids" or spec.Bone == "Gasp" then
				p.Transparency = 1 -- (closed eyes / the shocked mouth: only shown at the nest - see below)
			end
			table.insert(
				parts,
				{ Part = p, Bone = spec.Bone, Size = p.Size, Rel = CFrame.new(bonePos[spec.Bone]):Inverse() * rest }
			)
		end
	end
	local rootPart = Instance.new("Part")
	rootPart.Name = "Root"
	rootPart.Size = Vector3.one
	rootPart.Transparency = 1
	rootPart.Anchored, rootPart.CanCollide, rootPart.CanQuery, rootPart.CanTouch = true, false, false, false
	rootPart.Parent = m
	local hl = Instance.new("Highlight")
	hl.FillColor = Color3.new(1, 1, 1)
	hl.FillTransparency = 1
	hl.OutlineTransparency = 1
	hl.DepthMode = Enum.HighlightDepthMode.Occluded
	hl.Parent = m
	m.Parent = fxFolder
	return {
		Model = m,
		Root = rootPart,
		Parts = parts,
		Height = rd.Height * s,
		Lift = 0,
		Highlight = hl,
		Skeleton = rd,
		S = s,
		BonePos = bonePos,
	}
end
-- forward kinematics: every bone's frame in the boss's own space, then each mesh placed in the world
local function poseSkeleton(rig, pos, face, bones, y, f)
	local rd, s, bp = rig.Skeleton, rig.S, rig.BonePos
	local place = CFrame.lookAt(pos, pos + face) -- (the boss faces -Z in its own space = the look direction)
	local W = {}
	local D = math.pi / 180
	for _, b in ipairs(rd.Bones) do
		local a = bones[b.Name]
		local rot = a and CFrame.Angles(a.X * D, a.Y * D, a.Z * D) or CFrame.identity
		if b.Parent then
			W[b.Name] = W[b.Parent] * CFrame.new(b.Pos - bp[b.Parent]) * rot
		else
			W[b.Name] = CFrame.new(0, y, -f) * CFrame.new(b.Pos) * rot
		end
	end
	local list, cfs = {}, {}
	for _, x in ipairs(rig.Parts) do
		local d = W[x.Bone] * x.Rel
		table.insert(list, x.Part)
		table.insert(cfs, place * CFrame.new(d.Position * s) * d.Rotation)
	end
	workspace:BulkMoveTo(list, cfs, Enum.BulkMoveMode.FireCFrameChanged)
	rig.Root.CFrame = place * CFrame.Angles(0, math.pi, 0) -- (the old rigs' convention: LookVector = backwards)
	rig.HeadPos = place * ((W.Head and W.Head.Position or Vector3.new(0, rd.Height * 0.8, 0)) * s)
end
-- which animation, and how far into it, from what the fight is doing
local function skeletonFrame(F, rig, an, kind, t, pos, face, moving, stunned, dt, tsec)
	local rd = rig.Skeleton
	local name, at, speed = "Idle", tsec, 1
	local intro = 0
	if kind == "Intro" then
		if t < 1.2 then
			name, at = "Idle", tsec
			intro = -rd.Height * (1 - ease(t / 1.2))
		else
			name, at = "Roar", t - 1.2
		end
	elseif kind == "Attack" and an.Data and rd.Anims[an.Data.Key] then
		local a = rd.Anims[an.Data.Key]
		-- (timed so the blow lands exactly when the server says it does)
		speed = (a.Hit and an.Data.Wind and an.Data.Wind > 0) and (a.Hit / an.Data.Wind) or 1
		name, at = an.Data.Key, t * speed
		if at > a.Dur and stunned then
			name, at = "Stunned", tsec
		end
	elseif stunned then
		name, at = "Stunned", tsec
	elseif kind == "Phase" then
		name, at = "Roar", t
	elseif kind == "Dead" then
		name, at = "Death", t
	elseif kind == "Laugh" then
		name, at = "Laugh", tsec
	elseif moving then
		name = "Walk"
		F.WalkT = (F.WalkT or 0) + dt * 1.1
		at = F.WalkT
	end
	local a = rd.Anims[name] or rd.Anims.Idle
	local bones, y, f = animPose(a, at)
	-- crossfade: a new animation blends in from wherever the last one left it
	local ck = name .. (kind == "Attack" and tostring(an.T0) or "")
	if F.SkName ~= ck then
		F.SkFrom = F.SkLast
		F.SkFromT = tsec
		F.SkName = ck
	end
	if F.SkFrom then
		local k = math.clamp((tsec - F.SkFromT) / 0.2, 0, 1)
		k = k * k * (3 - 2 * k)
		if k < 1 then
			local fb = F.SkFrom
			local out = {}
			for n, v in pairs(bones) do
				out[n] = (fb.Bones[n] or Vector3.zero):Lerp(v, k)
			end
			for n, v in pairs(fb.Bones) do
				if not bones[n] then
					out[n] = v:Lerp(Vector3.zero, k)
				end
			end
			bones = out
			y = fb.Y + (y - fb.Y) * k
			f = fb.F + (f - fb.F) * k
		end
	end
	F.SkLast = { Bones = bones, Y = y, F = f }
	-- a bat hit: the flinch is layered on top of whatever it's doing
	local final = table.clone(bones)
	if F.FlinchAt and rd.Anims.Flinch then
		local u = tsec - F.FlinchAt
		if u < rd.Anims.Flinch.Dur then
			local fb = animPose(rd.Anims.Flinch, u)
			local amt = F.FlinchBig and 1.4 or 0.8
			for n, v in pairs(fb) do
				final[n] = (final[n] or Vector3.zero) + v * amt
			end
		end
	end
	-- it watches you: the neck turns toward you while it walks or stands
	if (name == "Idle" or name == "Walk") and kind ~= "Dead" then
		local me = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		if me then
			local want = (me.Position - pos) * Vector3.new(1, 0, 1)
			if want.Magnitude > 1 then
				local fwd = face.Magnitude > 0.01 and face.Unit or Vector3.new(0, 0, 1)
				local ang = math.deg(math.atan2(fwd:Cross(want.Unit).Y, fwd:Dot(want.Unit)))
				F.NeckYaw = (F.NeckYaw or 0) + (math.clamp(ang, -35, 35) - (F.NeckYaw or 0)) * math.min(1, dt * 4)
				final.Neck = (final.Neck or Vector3.zero) + Vector3.new(0, F.NeckYaw * 0.6, 0)
				final.Head = (final.Head or Vector3.zero) + Vector3.new(0, F.NeckYaw * 0.4, 0)
			end
		end
	end
	poseSkeleton(rig, pos, face, final, y + intro, f)
	F.SkFinal = { Bones = final, Y = y + intro, F = f }
end

-- ---------------------------------------------------------------- the fight on screen
local Anim = { Kind = "Idle", T0 = 0 }
local function setAnim(kind, data, t0)
	Anim = { Kind = kind, Data = data, T0 = t0 or now() }
end
setAnimLater = setAnim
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
		-- (a rage-bar chip: dark red pill, avatar dot, name, the damage dealt in gold)
		local _ = top1
		local row = new("Frame", { Size = UDim2.fromOffset(250, 46), BackgroundTransparency = 1, Parent = fighterRows })
		new("Frame", {
			Size = UDim2.fromScale(1, 1),
			Position = UDim2.fromOffset(0, 5),
			BackgroundColor3 = Color3.fromRGB(20, 4, 10),
			Parent = row,
		}, { corner() })
		local face = new(
			"Frame",
			{ Size = UDim2.fromScale(1, 1), BackgroundColor3 = Color3.new(1, 1, 1), Parent = row },
			{
				corner(),
				new(
					"UIGradient",
					{ Color = ColorSequence.new(Color3.fromRGB(78, 22, 44), Color3.fromRGB(42, 10, 24)), Rotation = 90 }
				),
				new("UIStroke", { Color = INK_R, Thickness = 3, ApplyStrokeMode = Enum.ApplyStrokeMode.Border }),
			}
		)
		local col = f.UserId == player.UserId and Color3.fromRGB(255, 200, 60) or Color3.fromRGB(120, 200, 255)
		new("Frame", {
			Size = UDim2.fromOffset(34, 34),
			Position = UDim2.fromOffset(6, 6),
			BackgroundColor3 = f.KO and Color3.fromRGB(110, 110, 120) or col,
			Parent = face,
		}, { corner(), new("UIStroke", { Color = INK_R, Thickness = 3 }) })
		label({
			Size = UDim2.fromOffset(130, 24),
			Position = UDim2.fromOffset(48, 11),
			Text = (f.KO and "💫 " or "") .. (f.UserId == player.UserId and "You" or f.Name),
			TextXAlignment = Enum.TextXAlignment.Left,
			Parent = face,
		})
		inkLabel({
			Size = UDim2.fromOffset(76, 26),
			AnchorPoint = Vector2.new(1, 0),
			Position = UDim2.new(1, -12, 0, 10),
			Text = f.Dmg >= 1000 and string.format("%.1fK", f.Dmg / 1000) or tostring(math.floor(f.Dmg)),
			TextColor3 = Color3.fromRGB(255, 214, 60),
			TextXAlignment = Enum.TextXAlignment.Right,
			Parent = face,
		}, INK_R, 3)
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
-- THE FINAL VICTORY (the Shadow King): a golden crown floats down onto YOUR head, confetti, "THE NEW KING"
local function crownMoment()
	local char = player.Character
	local head = char and char:FindFirstChild("Head")
	if not head then
		return
	end
	local gold = Color3.fromRGB(255, 205, 70)
	local parts = {}
	local band = Instance.new("Part")
	band.Shape = Enum.PartType.Cylinder
	band.Size = Vector3.new(0.7, 2.2, 2.2)
	table.insert(parts, { band, CFrame.Angles(0, 0, math.pi / 2) })
	for k = 1, 5 do
		local a = k / 5 * math.pi * 2
		local prong = Instance.new("Part")
		prong.Size = Vector3.new(0.35, 0.9, 0.35)
		table.insert(parts, { prong, CFrame.new(math.cos(a) * 0.95, 0.75, math.sin(a) * 0.95) })
		local gem = Instance.new("Part")
		gem.Shape = Enum.PartType.Ball
		gem.Size = Vector3.one * 0.4
		gem.Color, gem.Material = VOID_HI, Enum.Material.Neon
		table.insert(parts, { gem, CFrame.new(math.cos(a) * 0.95, 1.3, math.sin(a) * 0.95) })
	end
	for _, x in ipairs(parts) do
		local p = x[1]
		p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.CastShadow = true, false, false, false, false
		if p.Material ~= Enum.Material.Neon then
			p.Color, p.Material = gold, Enum.Material.Metal
		end
		p.Parent = workspace
	end
	bigCard("👑 YOU ARE THE NEW SHADOW KING!", gold, 4)
	SoundFX.Play("Victory")
	sfx({ "Reward", 0.9 }, { "ConfettiPop", 1 })
	local t0 = os.clock()
	local conn
	conn = RunService.RenderStepped:Connect(function()
		local t = os.clock() - t0
		if t > 7 or not head.Parent then
			conn:Disconnect()
			for _, x in ipairs(parts) do
				x[1]:Destroy()
			end
			return
		end
		local drop = 14 * (1 - ease(t / 1.6))
		local base = head.CFrame * CFrame.new(0, 1.1 + drop, 0) * CFrame.Angles(0, t * (t < 1.6 and 4 or 0.5), 0)
		for _, x in ipairs(parts) do
			x[1].CFrame = base * x[2]
			if t > 6.4 then
				x[1].Transparency = (t - 6.4) / 0.6
			end
		end
	end)
	task.delay(1.6, function()
		for i = 1, 6 do
			task.delay(i * 0.15, function()
				if head.Parent then
					burst(
						head.Position + Vector3.new(math.random(-6, 6), 4, math.random(-6, 6)),
						Color3.fromHSV(math.random(), 0.8, 1),
						30,
						40,
						1.4
					)
				end
			end)
		end
		sfx({ "ConfettiPop", 1.1 }, { "Reward", 1.2 })
	end)
end
-- THE FIGHT CAMERA (owner: "the zoom in when fighting u cant even see its face fully"): pulled back + raised by the
-- boss's real height so the whole boss - its face too - is on screen with you; you can zoom further out but not in
-- past ~60% of it. Everything is put back after the fight.
local camSaved
local function fightCamera(height)
	local hum = player.Character and player.Character:FindFirstChildOfClass("Humanoid")
	if height then
		local d = math.clamp(height * 0.85, 22, 60)
		camSaved = camSaved
			or {
				Min = player.CameraMinZoomDistance,
				Max = player.CameraMaxZoomDistance,
				Off = hum and hum.CameraOffset or Vector3.zero,
			}
		player.CameraMaxZoomDistance = math.max(camSaved.Max, d * 2.5)
		player.CameraMinZoomDistance = d -- (snaps the zoom out to d...)
		task.delay(0.6, function()
			if camSaved then
				player.CameraMinZoomDistance = d * 0.6 -- (...then lets you come a little closer)
			end
		end)
		if hum then
			hum.CameraOffset = Vector3.new(0, height * 0.2, 0)
		end
	elseif camSaved then
		player.CameraMinZoomDistance = camSaved.Min
		player.CameraMaxZoomDistance = camSaved.Max
		if hum then
			hum.CameraOffset = camSaved.Off
		end
		camSaved = nil
	end
end
local function stopFight()
	normalHUD(true)
	darkness(false)
	fightCamera(nil)
	if arenaOff then
		arenaOff()
	end
	if cine then
		workspace.CurrentCamera.CameraType = Enum.CameraType.Custom
		workspace.CurrentCamera.FieldOfView = cine.FOV
		cine = nil
	end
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
-- (owner 2026-10-29 "ui didn't turn off": sent back to the hub but the fight screen stayed up. The server's InBoss
-- is the truth: out of the fight for 1.5 s - and not on the results screen, which closes itself - closes it)
task.spawn(function()
	local outSince = nil
	while true do
		task.wait(0.5)
		if Fight and not Fight.Ended and player:GetAttribute("InBoss") == nil then
			outSince = outSince or os.clock()
			if os.clock() - outSince > 1.5 then
				outSince = nil
				stopFight()
				SoundFX.Music(nil, 1)
			end
		else
			outSince = nil
		end
	end
end)

-- each boss's voice: its rise out of the floor + its roar (the Volcano's: the dinosaur's)
local VOICE = {
	Volcano = { Rise = { "Rumble", { "LavaBurst", 0.7 } }, Roar = { "BossRoar", { "DinoRoar", 0.7 } } },
	Jungle = { Rise = { "Rumble", { "Splash", 0.7 } }, Roar = { { "SnakeHiss", 0.7 }, { "BossRoar", 1.15 } } },
	Crystal = { Rise = { "Rumble", { "GlassSmash", 0.6 } }, Roar = { "BossRoar", { "GlassShatter", 0.8 } } },
	Shadow = { Rise = { "Rumble", { "Shadow", 0.8 } }, Roar = { { "BossRoar", 0.7 }, { "Shadow", 1 } } },
}
local function voice(key, what, ...)
	local v = (VOICE[key] or VOICE.Volcano)[what]
	local list = table.clone(v)
	for _, e in ipairs({ ... }) do
		table.insert(list, e)
	end
	sfx(table.unpack(list))
end
local function startFight(key, center, st, t0)
	stopFight()
	local b = Config.Bosses[key]
	-- (a longer intro - the Shadow King's: the camera pans round the void first, then it rises)
	local extra = math.max(0, (b.Intro or 3.2) - 3.2)
	local rig = buildSkeleton(key) or buildRig(key)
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
	fightCamera(rig and rig.Height or 36)
	bossName.Text = b.Icon .. " " .. string.upper(b.Name)
	myFill.Size = UDim2.fromScale(1, 1)
	myText.Text = tostring(BF.PlayerHP)
	showState(st)
	setAnim("Intro", nil, t0 + extra)
	SoundFX.Music("RaidMusic" .. key, 1)
	buildArena(Fight)
	meshArena(Fight)
	if key == "Shadow" then
		voidSky(Fight)
	end
	-- THE INTRO: low shot as it rises out of the lava -> close on its face as it roars -> back to you
	if rig and now() - t0 < 1 then
		cinematic(3.1 + extra, function(t, rg)
			if t < extra then
				-- the pan: a slow sweep round the arena from high up, closing in
				local u = t / extra
				local a = 0.8 + u * 1.6
				local d = 150 - 60 * u
				return CFrame.lookAt(
					center + Vector3.new(math.cos(a) * d, 50 - 30 * u, math.sin(a) * d),
					center + Vector3.new(0, 8, 0)
				),
					70
			end
			t -= extra
			local front = frontOf(rg)
			local mid = rg.Root.Position + Vector3.new(0, rg.Height * 0.45, 0)
			local me = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
			if t < 1.3 then
				local u = t / 1.3
				local camPos = mid + front * (40 - 8 * u) + Vector3.new(6, -rg.Height * 0.35, 0)
				return CFrame.lookAt(camPos, mid + Vector3.new(0, rg.Height * 0.2, 0)), 70
			elseif t < 2.6 then
				local u = (t - 1.3) / 1.3
				local head = headOf(rg)
				local side = front:Cross(Vector3.yAxis)
				local camPos = head + front * (18 - 4 * u) + side * (6 - 10 * u) + Vector3.new(0, -2, 0)
				return CFrame.lookAt(camPos, head), 55 - 8 * u
			end
			local u = ease((t - 2.6) / 0.5)
			local head = headOf(rg)
			local a = CFrame.lookAt(head + front * 14 + Vector3.new(0, -2, 0), head)
			local bpos = me and (me.Position - (mid - me.Position).Unit * 14 + Vector3.new(0, 7, 0)) or a.Position
			local bcf = CFrame.lookAt(bpos, mid)
			return a:Lerp(bcf, u), 47 + 23 * u
		end)
	end
	if b.Final then
		task.delay(0.4, function()
			if Fight and Fight.Key == key then
				bigCard("THE FINAL BOSS", Color3.fromRGB(255, 226, 60), 1.6)
				sfx({ "Shadow", 0.6 }, { "Thunder", 0.6 })
			end
		end)
	end
	task.delay(extra, function()
		if Fight and Fight.Key == key then
			voice(key, "Rise")
		end
	end)
	task.delay(1.2 + extra, function()
		if Fight and Fight.Key == key then
			voice(key, "Roar")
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
		timerText.Text = string.format("%d:%02d", math.floor(left / 60), math.floor(left % 60))
	end
	-- stun banner
	local stunned = now() < F.StunUntil
	stunBanner.Visible = stunned
	stunBack.Visible = stunned
	if stunned then
		stunFill.Size = UDim2.fromScale((F.StunUntil - now()) / math.max(F.StunLen or 3, 0.1), 1)
		stunScale.Scale = 1 + 0.04 * math.sin(tsec * 12)
	end
	arenaTick(F, tsec)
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
		if A.Pos then
			pos = A.Pos(t, wind, Anim.Data)
		end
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
		if t > wind + (A.Hold and A.Hold(Anim.Data) or 0.6) and not stunned then -- (a long move: held till it ends)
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
		rig.Highlight.FillTransparency = math.clamp(1 - t / (rig.Skeleton and 2.3 or 1.4), 0, 1)
		if t > (rig.Skeleton and 2.3 or 1.4) and not Anim.Popped then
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
			sfx("Explosion", { "BossSlam", 0.6 }, { "Thunder", 0.7 }, { "GlassShatter", 0.7 })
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
		local headTop = (rig.HeadPos and rig.HeadPos + Vector3.new(0, 5, 0))
			or (rig.Root.Position + Vector3.new(0, rig.Height * 0.95, 0))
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
				sfx({ "BossStep", 0.85 + math.random() * 0.25 })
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
	-- hit by a bat: it flinches back, twisting away
	if F.FlinchAt then
		local u = (tsec - F.FlinchAt) / 0.25
		if u < 1 then
			local k = math.sin(u * math.pi) * (1 - u * 0.5)
			lean -= R(F.FlinchBig and 10 or 5) * k
			twist += R(F.FlinchBig and 8 or 4) * k * (F.FlinchSide or 1)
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
	if rig.Skeleton then
		skeletonFrame(
			F,
			rig,
			Anim,
			kind,
			t,
			pos,
			face.Magnitude > 0.01 and face.Unit or Vector3.new(0, 0, 1),
			moving,
			stunned,
			dt,
			tsec
		)
	else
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
	end
	-- THE SHADOW CLONES (phase 2+): dark see-through copies of it doing exactly what it does, each at its own spot
	-- (only the real one takes damage - BossFights - but their blades + slams hurt)
	if F.Clones and rig.Skeleton and F.SkFinal then
		F.CloneRigs = F.CloneRigs or {}
		for i, cp in ipairs(F.Clones) do
			local cr = F.CloneRigs[i]
			if not cr then
				cr = buildSkeleton(F.Key)
				if cr then
					for _, x in ipairs(cr.Parts) do
						x.Part.Transparency = math.max(x.Part.Transparency, 0.62) -- (clearly ghostly: "clones look nearly solid")
						if x.Bone == "Lids" or x.Bone == "Gasp" then
							x.Part.Transparency = 1
						end
					end
					cr.Highlight.FillColor = Color3.fromRGB(40, 0, 70)
					cr.Highlight.FillTransparency = 0.8
					cr.Highlight.OutlineColor = VOID_HI
					cr.Highlight.OutlineTransparency = 0.2
					burst(cp + Vector3.new(0, 6, 0), VOID, 30, 30, 5, SMOKE_TEX)
				end
				F.CloneRigs[i] = cr
			end
			if cr then
				local tgt = me and me.Position or F.Center
				local fw = (tgt - cp) * Vector3.new(1, 0, 1)
				fw = fw.Magnitude > 0.5 and fw.Unit or Vector3.new(0, 0, 1)
				poseSkeleton(cr, cp, fw, F.SkFinal.Bones, F.SkFinal.Y, F.SkFinal.F)
			end
		end
	end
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
	elseif kind == "Reward" then -- (a rematch win's cash, after the VICTORY card)
		task.delay(3.4, function()
			bigCard("💰 +$" .. Config.Format(a) .. " REMATCH BONUS!", Color3.fromRGB(120, 255, 110), 2.4)
			SoundFX.Play("Coins")
		end)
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
		data.T0 = b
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
		sfx("BossBoing", { "Reward", 0.9 })
		task.delay(0.5, function()
			sfx({ "BossBoing", 0.75 })
		end)
		local _ = stunScale
	elseif kind == "Combo" then
		-- a SWORD COMBO landed (every 3rd quick hit, Config.SwingStyles.Slash): a small pop + a spark burst
		if a == player.UserId then
			local rg = Fight.Rig
			local at = rg and (rg.Root.Position + Vector3.new(0, rg.Height * 0.7, 0)) or Fight.Center
			popNumber(at, "COMBO!", Color3.fromRGB(255, 180, 60), false)
			burst(at, Color3.fromRGB(255, 200, 90), 14, 40, 1.2)
		end
	elseif kind == "Special" then
		-- a WEAPON SPECIAL landed (BossFights.batHit, every 4th swing): its name pops up big + its own effect on
		-- the boss (a = the player's UserId, b = the weapon key, c = the move's name)
		local who = Players:GetPlayerByUserId(a)
		local mine = a == player.UserId
		local COL = {
			Bat = Color3.fromRGB(255, 214, 70),
			NailBat = Color3.fromRGB(230, 70, 60),
			SteelBat = Color3.fromRGB(150, 200, 255),
			IceHammer = Color3.fromRGB(140, 230, 255),
			LavaSword = Color3.fromRGB(255, 110, 30),
			StormAxe = Color3.fromRGB(255, 240, 90),
			CosmicBlade = Color3.fromRGB(190, 120, 255),
			VoidScythe = Color3.fromRGB(150, 60, 255),
		}
		local col = COL[b] or Color3.fromRGB(255, 226, 60)
		if mine then -- (the move's name pops over the boss like a damage number - no giant word + screen flash)
			local rg = Fight.Rig
			local at = rg and (rg.Root.Position + Vector3.new(0, rg.Height * 0.85, 0)) or Fight.Center
			popNumber(at, tostring(c or "SPECIAL!"), col, false)
			shake(0.6, 0.25)
		end
		local rig = Fight.Rig
		local center = rig and rig.Root.Position or Fight.Center
		local h = rig and rig.Height or 12
		local mid = center + Vector3.new(0, h * 0.45, 0)
		local floor = Vector3.new(center.X, Fight.Center.Y + 0.3, center.Z)
		local wr = who and who.Character and who.Character:FindFirstChild("HumanoidRootPart")
		sfx({ "Explosion", 1.1 }, { "BossSlam", 1.2 })
		if b == "Bat" then -- HOME RUN: a golden crack + stars (smaller: it filled the screen up close)
			boom(mid, col, h * 0.3)
			burst(mid, Color3.new(1, 1, 1), 40, 80, 2.6)
		elseif b == "NailBat" then -- NAIL FRENZY: three rapid red bursts
			for i = 0, 2 do
				task.delay(i * 0.12, function()
					burst(
						mid + Vector3.new(math.random(-4, 4), math.random(-3, 3), math.random(-4, 4)),
						col,
						18,
						50,
						1.6
					)
				end)
			end
		elseif b == "SteelBat" then -- STEEL SLAM: a ground ring + dizzy stars
			local ring = disc(floor, 4, col, 0.3, 0.4)
			tween(ring, 0.5, { Size = Vector3.new(0.4, h * 3, h * 3), Transparency = 1 })
			Debris:AddItem(ring, 0.55)
			boom(mid, col, h * 0.35)
		elseif b == "IceHammer" or b == "VoidScythe" then -- FROZEN: it's locked in a block of ice / void crystal
			local ice = fxPart({
				Size = Vector3.new(h * 0.9, h * 1.15, h * 0.9),
				CFrame = CFrame.new(center + Vector3.new(0, h * 0.55, 0)),
				Color = col,
				Material = b == "IceHammer" and Enum.Material.Ice or Enum.Material.Glass,
				Transparency = 1,
			})
			tween(ice, 0.25, { Transparency = 0.45 })
			local hold = b == "IceHammer" and 2.5 or 1.2
			task.delay(hold, function()
				tween(ice, 0.3, { Transparency = 1 })
				burst(ice.Position, col, 30, 50, 2)
			end)
			Debris:AddItem(ice, hold + 0.4)
			local ring = disc(floor, 4, col, 0.2, 0.4)
			tween(ring, 0.6, { Size = Vector3.new(0.4, h * 4, h * 4), Transparency = 1 })
			Debris:AddItem(ring, 0.65)
			if b == "VoidScythe" then -- (a void rift opening under it first)
				local rift = disc(floor, h * 1.4, Color3.fromRGB(20, 0, 40), 0.1, 0.3)
				tween(
					rift,
					1.2,
					{ Size = Vector3.new(0.3, 0.5, 0.5), Transparency = 1 },
					Enum.EasingStyle.Quad,
					Enum.EasingDirection.In
				)
				Debris:AddItem(rift, 1.25)
			end
			burst(mid, col, 36, 60, 2.2)
		elseif b == "LavaSword" then -- MAGMA SPIN: a ring of fire + it burns (embers for the burn ticks)
			local ring = disc(floor, 5, col, 0.2, 0.5)
			tween(ring, 0.5, { Size = Vector3.new(0.5, h * 2.6, h * 2.6), Transparency = 1 })
			Debris:AddItem(ring, 0.55)
			for i = 0, 4 do
				task.delay(i * 0.5, function()
					burst(
						mid + Vector3.new(math.random(-3, 3), math.random(-3, 3), math.random(-3, 3)),
						col,
						16,
						30,
						1.8,
						"rbxasset://textures/particles/fire_main.dds"
					)
				end)
			end
		elseif b == "StormAxe" then -- THUNDER STRIKE: lightning bolts crash down on it
			for i = 0, 3 do
				task.delay(i * 0.22, function()
					local top = mid + Vector3.new(math.random(-6, 6), 70, math.random(-6, 6))
					local len = (top - mid).Magnitude
					local bolt = fxPart({
						Size = Vector3.new(0.9, 0.9, len),
						CFrame = CFrame.lookAt((top + mid) / 2, mid),
						Color = col,
					})
					tween(bolt, 0.25, { Transparency = 1, Size = Vector3.new(0.1, 0.1, len) })
					Debris:AddItem(bolt, 0.3)
					boom(mid, col, h * 0.25)
				end)
			end
		elseif b == "CosmicBlade" then -- STAR BEAM: a beam of starlight from your blade into it
			local from = wr and wr.Position + Vector3.new(0, 1.5, 0) or mid + Vector3.new(0, 0, 20)
			local len = (mid - from).Magnitude
			local beam = fxPart({
				Shape = Enum.PartType.Cylinder,
				Size = Vector3.new(len, 2.4, 2.4),
				CFrame = CFrame.lookAt((from + mid) / 2, mid) * CFrame.Angles(0, math.pi / 2, 0),
				Color = col,
			})
			tween(beam, 0.4, { Size = Vector3.new(len, 0.2, 0.2), Transparency = 1 })
			Debris:AddItem(beam, 0.45)
			boom(mid, col, h * 0.4)
			burst(mid, Color3.new(1, 1, 1), 30, 60, 1.8)
		end
	elseif kind == "BossHit" then
		local mine = a == player.UserId
		-- (damage numbers stay over the boss only - owner: "keep the damage on the boss")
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
			shake(c and 0.9 or 0.4, 0.15)
			onMyHit(c)
			if c then
				sfx({ "Explosion", 1.3 }, { "BossSlam", 1.4 }) -- (owner: no slap sound on boss hits)
			else
				sfx({ "EggCrack", 0.9 + math.random() * 0.2 })
			end
		end
		-- sparks + a flash where the bat lands, it flinches
		local who = Players:GetPlayerByUserId(a)
		local wr = who and who.Character and who.Character:FindFirstChild("HumanoidRootPart")
		if Fight.Rig and wr then
			local mid = Fight.Rig.Root.Position
				+ Vector3.new(0, math.min(Fight.Rig.Height * 0.4, wr.Position.Y - Fight.Center.Y + 3), 0)
			local toMe = (wr.Position - mid) * Vector3.new(1, 0, 1)
			local hitAt = mid + (toMe.Magnitude > 0.1 and toMe.Unit or Vector3.zero) * 6
			burst(
				hitAt,
				c and Color3.fromRGB(255, 200, 60) or Color3.fromRGB(255, 255, 255),
				c and 26 or 12,
				c and 50 or 30,
				c and 2.2 or 1.2
			)
			local fl = fxPart({
				Shape = Enum.PartType.Ball,
				Size = Vector3.one * (c and 6 or 3),
				CFrame = CFrame.new(hitAt),
				Color = Color3.fromRGB(255, 250, 220),
			})
			tween(fl, 0.12, { Size = Vector3.one * (c and 10 or 5), Transparency = 1 })
			Debris:AddItem(fl, 0.15)
			Fight.FlinchAt = os.clock()
			Fight.FlinchBig = c
			Fight.FlinchSide = math.random() < 0.5 and -1 or 1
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
	elseif kind == "Heal" then -- (a gear charm: HP back on a hit)
		Fight.MyHP = a
		tween(myFill, 0.2, { Size = UDim2.fromScale(math.clamp(a / BF.PlayerHP, 0, 1), 1) })
		myText.Text = tostring(math.max(0, math.floor(a)))
	elseif kind == "Flood" then
		edgeFlood(a, b, c, d)
	elseif kind == "Strike" then
		darkStrike(a, b, c)
	elseif kind == "Track" then
		Fight.TrackPos = a -- (the trackers - the Serpent's bulge, the shadow hands - where they are now)
	elseif kind == "TrackLock" then
		Fight.TrackPos = a
		local A = Anim.Data and ATTACK[Anim.Data.Key]
		if A and A.OnLock then
			A.OnLock(a, b, c)
		end
	elseif kind == "Pillars" then
		pillarShots(a, b, c)
	elseif kind == "Clones" then
		Fight.Clones = a
	elseif kind == "KO" then
		bigCard("KNOCKED OUT!", Color3.fromRGB(255, 90, 90), 2)
	elseif kind == "Left" then -- (knocked out / reset: you're out of the fight - close it on your screen)
		stopFight()
		SoundFX.Music(nil, 1)
	elseif kind == "Phase" then
		setAnim("Phase", nil, b)
		if Fight.Key == "Volcano" then
			sfx("BossRoar", { "DinoRoar", 0.75 }, { "Thunder", 0.8 })
		else
			voice(Fight.Key, "Roar", { "Thunder", 0.8 })
		end
		shake(2.2, 1.6)
		screenFlash(Fight.Cfg.Color, 0.5)
		bigCard(a == 3 and "PHASE 3 — IT'S FURIOUS!" or ("PHASE " .. a .. "!"), Fight.Cfg.Color, 1.8)
		-- close on its face as it roars, pushing in
		cinematic(2.1, function(t, rg)
			local head = headOf(rg)
			local front = frontOf(rg)
			local u = t / 2.1
			local side = front:Cross(Vector3.yAxis)
			return CFrame.lookAt(head + front * (22 - 8 * u) + side * 5 + Vector3.new(0, -3, 0), head), 60 - 18 * u
		end)
		-- the lava answers: every volcano erupts
		for _, v in ipairs(Fight.Volcanoes or {}) do
			v:Emit(90)
		end
		if a == 3 and Fight.Cfg.Disaster and not disasterRig then
			disasterRig = disasterModel(Fight.Key)
		end
	elseif kind == "End" then
		Fight.StunUntil = 0
		Fight.Ended = true
		if a then
			setAnim("Dead")
			-- (its clones melt away)
			for _, cr in ipairs(Fight.CloneRigs or {}) do
				if cr then
					burst(cr.Root.Position + Vector3.new(0, 6, 0), VOID, 30, 30, 5, SMOKE_TEX)
					cr.Model:Destroy()
				end
			end
			Fight.Clones, Fight.CloneRigs = nil, nil
			if Fight.Cfg.Final then
				task.delay(3.4, crownMoment)
			end
			sfx({ "BossRoar", 0.6 }, { "Rumble", 0.7 })
			-- slow orbit round it as it shakes apart and explodes
			cinematic(3.6, function(t, rg)
				local mid = rg.Root.Position + Vector3.new(0, rg.Height * 0.45, 0)
				local ang = t * 0.9
				local d = 44 + t * 6
				return CFrame.lookAt(mid + Vector3.new(math.cos(ang) * d, 10 + t * 3, math.sin(ang) * d), mid), 60
			end)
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

-- ---------------------------------------------------------------- THE BOSS DOORS (owner: "giant sealed boss door")
-- Across the end of the stage: a huge carved volcanic door between two towers, the boss's face sculpted on it (glowing
-- eyes under an angry brow, a jaw of teeth, the crest of plates), lava chains crossed over it, flaming braziers, its
-- name over the top. Sealed for YOU until you beat the boss (then it CRUMBLES - and stays a rubble arch until your next
-- rebirth). Walking up to it, it rumbles. In front: the summoning circle (step in to fight) with a countdown.
local doors = {} -- [key] = { Model, Open, Wall, Gate, Label }
local function doorPart(parent, size, cf, color, mat, glow)
	local p = Instance.new("Part")
	p.Anchored, p.CanQuery, p.CanTouch = true, false, false
	p.CanCollide = true
	p.Size = size
	p.CFrame = cf
	p.Color = color
	p.Material = glow and Enum.Material.Neon or (mat or Enum.Material.Basalt)
	p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
	p.Parent = parent
	return p
end
-- the shrines' floating tops: a slow spin + a gentle bob (+-0.4 studs)
shrineFloats = {}
RunService.RenderStepped:Connect(function()
	local t = os.clock()
	for g, f in pairs(shrineFloats) do
		if not g.Parent or not f.Parts[1].Part.Parent then
			shrineFloats[g] = nil
		else
			local cf = f.Base * CFrame.new(0, math.sin(t * 1.6) * 0.4, 0) * CFrame.Angles(0, t * 0.7, 0)
			for _, p in ipairs(f.Parts) do
				p.Part.CFrame = cf * p.Rel
			end
		end
	end
end)
local function buildDoor(gate)
	local key = gate:GetAttribute("Boss")
	local b = Config.Bosses[key]
	local gz = gate:GetAttribute("GateZ")
	if not b or not gz then
		return nil
	end
	local HALF = Config.PathHalfWidth or 100
	local lava = b.Color
	local rock, rock2, rock3 = Color3.fromRGB(38, 26, 22), Color3.fromRGB(56, 38, 32), Color3.fromRGB(26, 18, 16)
	local m = Instance.new("Model")
	m.Name = "BossDoor_" .. key
	local door = Instance.new("Model") -- (the part that crumbles)
	door.Name = "Door"
	door.Parent = m
	local fixed = Instance.new("Model") -- (the towers + the broken arch that stay)
	fixed.Name = "Frame"
	fixed.Parent = m
	-- THE BLOCK-BUILT GATES (owner-approved 2026-10-25, tools/claude_design/bosses/Arch_<Key>.js): Body + GlowBody = the
	-- frame (stays), Door + GlowDoor = the door (crumbles once you've beaten it). Templates: SHMeshTemplates.Gate_<Key>;
	-- without them, the old part-built door below.
	-- (owner 2026-10-28: "this gate should be replaced by the arch, all the gates": no separate gate - the stage's own
	-- entrance ARCH is the gate; a glowing SEAL in the boss's colour fills its opening + its name over it)
	-- (owner, next day: "i would remove the arches, replace em with the gates" - the block gates are back, standing
	-- where the arch was; BossFights removes that stage's arch)
	local ARCH = false
	local gd = GateData[key]
	local meshes = {}
	-- (any number of pieces: golem-style gates are cut into chunks - BodyC6x9, DoorC5x2 ... - each its own texture,
	-- tools/claude_design/split_obj.py; a piece whose name starts Door / GlowDoor is part of the door that crumbles)
	local function isDoor(piece)
		return string.sub(piece, 1, 4) == "Door" or string.sub(piece, 1, 8) == "GlowDoor"
	end
	local hasDoor, hasFrame, gateTop = false, false, 0
	if gd and not ARCH then
		for piece in pairs(gd) do
			local mp = SHMeshes.get("Gate_" .. key, piece)
			if mp then
				meshes[piece] = mp
				if isDoor(piece) then
					hasDoor = true
				else
					hasFrame = true
					gateTop = math.max(gateTop, gd[piece].Y + mp.Size.Y / 2)
				end
			end
		end
	end
	local meshed = hasDoor and hasFrame
	local W = HALF * 2 - 52 -- (the door's width + height: the rubble when it opens)
	local H = 66
	if not meshed and not ARCH then
		-- the two towers: stacked, stepped rock with lava seams, a brazier on top
		for _, sd in ipairs({ -1, 1 }) do
			local x = sd * (HALF - 13)
			for i = 0, 4 do
				local w = 26 - i * 2.5
				doorPart(
					fixed,
					Vector3.new(w, 16, w),
					CFrame.new(x, 8 + i * 15.5, gz) * CFrame.Angles(0, i * 0.12 * sd, 0),
					i % 2 == 0 and rock or rock2
				)
			end
			doorPart(fixed, Vector3.new(1.2, 60, 1.2), CFrame.new(x - sd * 12.6, 32, gz - 10), lava, nil, true)
			doorPart(fixed, Vector3.new(1.2, 44, 1.2), CFrame.new(x + sd * 8, 26, gz - 12.5), lava, nil, true)
			local br = doorPart(fixed, Vector3.new(18, 4, 18), CFrame.new(x, 82, gz), rock3)
			local fire = Instance.new("Fire")
			fire.Size, fire.Heat, fire.Color, fire.SecondaryColor = 22, 25, lava, Color3.fromRGB(255, 220, 110)
			fire.Parent = br
			local l = Instance.new("PointLight")
			l.Color, l.Range, l.Brightness = lava, 50, 3
			l.Parent = br
			-- horns on the towers
			local horn = doorPart(
				fixed,
				Vector3.new(5, 22, 5),
				CFrame.new(x + sd * 9, 88, gz) * CFrame.Angles(0, 0, -sd * 0.5),
				Color3.fromRGB(200, 50, 30)
			)
			horn.CanCollide = false
		end
		-- the lintel over the door
		doorPart(fixed, Vector3.new(HALF * 2 - 20, 12, 22), CFrame.new(0, 74, gz), rock2)
		doorPart(fixed, Vector3.new(HALF * 2 - 24, 2, 23), CFrame.new(0, 67.5, gz), lava, nil, true)
		-- THE DOOR: two great slabs meeting in the middle, the boss's face carved across them
		for _, sd in ipairs({ -1, 1 }) do
			doorPart(door, Vector3.new(W / 2, H, 7), CFrame.new(sd * W / 4, H / 2, gz), rock)
			-- carved frame + studs (rivets) round each slab
			doorPart(door, Vector3.new(W / 2 - 6, H - 8, 1), CFrame.new(sd * W / 4, H / 2, gz - 3.8), rock2)
			for i = 0, 5 do
				local y = 6 + i * 11
				doorPart(
					door,
					Vector3.new(2.4, 2.4, 1.6),
					CFrame.new(sd * (W / 2 - 4), y, gz - 4),
					Color3.fromRGB(120, 60, 30)
				)
			end
		end
		doorPart(door, Vector3.new(1.5, H, 8), CFrame.new(0, H / 2, gz), lava, nil, true) -- (the glowing seam)
		-- lava chains crossed over the door
		for _, sd in ipairs({ -1, 1 }) do
			for i = 0, 13 do
				local u = i / 13
				local x = sd * (-W / 2 + 4 + u * (W - 8))
				local y = 62 - u * 52
				local link = doorPart(
					door,
					Vector3.new(3.5, 2, 1.2),
					CFrame.new(x, y, gz - 6) * CFrame.Angles(0, 0, sd * -0.7 + (i % 2) * 1.57),
					i % 2 == 0 and lava or Color3.fromRGB(90, 40, 25),
					nil,
					i % 2 == 0
				)
				link.CanCollide = false
			end
		end
	end
	-- its name over the door
	local signY = ARCH and 84 or meshed and (gateTop + 12) or 96 -- (over the top of the gate)
	local sign = doorPart(fixed, Vector3.new(1, 1, 1), CFrame.new(0, signY, gz - 6), rock)
	sign.Transparency, sign.CanCollide = 1, false
	local bb = Instance.new("BillboardGui")
	bb.Size = UDim2.fromScale(80, 16)
	bb.MaxDistance = 700
	bb.LightInfluence = 0
	bb.Parent = sign
	local t = Instance.new("TextLabel")
	t.Size = UDim2.fromScale(1, 0.62)
	t.BackgroundTransparency = 1
	t.Font = Enum.Font.LuckiestGuy
	t.TextScaled = true
	t.TextColor3 = Color3.fromRGB(255, 200, 70)
	t.Text = b.Icon .. " " .. string.upper(b.Name)
	local st = Instance.new("UIStroke")
	st.Thickness = 6
	st.Color = Color3.fromRGB(70, 15, 5)
	st.Parent = t
	t.Parent = bb
	local sub = t:Clone()
	sub.Size = UDim2.fromScale(1, 0.32)
	sub.Position = UDim2.fromScale(0, 0.66)
	sub.TextColor3 = Color3.new(1, 1, 1)
	sub.Text = (b.Final and "FINAL BOSS · beat it to reach the " or "BOSS · beat it to reach the ")
		.. ((Config.StageIndex[b.Gate] or {}).Name or b.Gate)
	sub.Parent = bb
	-- (built facing deeper into the stage: turn the door + frame round so the face looks at you as you walk up)
	local turn = CFrame.new(0, 0, gz) * CFrame.Angles(0, math.pi, 0) * CFrame.new(0, 0, -gz)
	for _, p in ipairs(m:GetDescendants()) do
		if p:IsA("BasePart") then
			p.CFrame = turn * p.CFrame
		end
	end
	local doorFront = gz + 6.5 -- (the front of the door: the head sculpture sits clear in front of it)
	if meshed then
		-- (the meshes load turned half round: the design's front (-Z) faces the player walking up from the hub)
		local F0 = CFrame.new(0, 0, gz)
		doorFront = gz
		for piece, mp in pairs(meshes) do
			local c = gd[piece]
			if isDoor(piece) then
				doorFront = math.max(doorFront, gz - c.Z + mp.Size.Z / 2)
			end
			mp.Anchored, mp.CanCollide, mp.CanQuery, mp.CanTouch = true, false, false, false
			mp.CFrame = F0 * CFrame.new(-c.X, c.Y, -c.Z)
			mp.Parent = isDoor(piece) and door or fixed
		end
	end
	-- ANTI-CLIMB (owner: "make sure theres no spacing for people to just climb over the gate or go into a crevis"): the
	-- gate's own pieces don't collide - ONE invisible wall, the full path width + past the side walls and 300 tall, is
	-- the seal (solid for you until you beat it; Pass Borders lets you through; BossFights pushes you back anyway)
	do
		local seal = Instance.new("Part")
		seal.Name = "SealWall"
		seal.Size = Vector3.new(230, 300, 4)
		seal.CFrame = CFrame.new(0, 150, gz)
		seal.Anchored, seal.CanCollide, seal.CanQuery, seal.CanTouch = true, true, false, false
		seal.Transparency = 1
		seal.Parent = fixed
	end
	-- THE ARCH SEAL: a see-through glowing sheet across the arch's opening (~176 wide), banded, in the boss's colour -
	-- the "Door": it shatters + fades when you've beaten it (setOpen)
	if ARCH then
		local sheet = doorPart(door, Vector3.new(176, 62, 1), CFrame.new(0, 31, gz), lava, nil, true)
		sheet.Transparency = 0.72 -- (see the stage through it)
		sheet.CanCollide = false
		for i = 1, 5 do
			local band = doorPart(door, Vector3.new(176, 1.2, 1.4), CFrame.new(0, i * 11, gz), lava, nil, true)
			band.Transparency = 0.15
			band.CanCollide = false
		end
	end
	-- THE FACE (owner: "that does not look like the dinosaur face"): the boss's REAL head - the same meshes as the
	-- rigged boss - as a giant sculpture bursting out of the door, jaws open, roaring at you (not on the arch seal)
	local rd = not ARCH and RigData[key] or nil
	local rigs = ReplicatedStorage:FindFirstChild("BossRigs") or ReplicatedStorage:WaitForChild("BossRigs", 30)
	local src = rigs and rigs:FindFirstChild(key)
	if rd and src then
		local bp = {}
		for _, bn in ipairs(rd.Bones) do
			bp[bn.Name] = bn.Pos
		end
		local function faceBone(bn)
			-- (the head's pieces: the cobra's hood + every boss's eyes too, past the dinosaur's)
			return bn == "Head" or bn == "Jaw" or bn == "Neck" or (key ~= "Volcano" and (bn == "Hood" or bn == "Eyes"))
		end
		-- (owner: "overlap in the middle" - a deep head would poke back through the door: it's sized so it's at most
		-- ~16 studs deep, then pushed out until its back sits clear in front of the door's front face)
		local z0, z1 = math.huge, -math.huge
		for _, spec in ipairs(rd.Parts) do
			if faceBone(spec.Bone) then
				z0 = math.min(z0, spec.Centre.Z - spec.Size.Z / 2)
				z1 = math.max(z1, spec.Centre.Z + spec.Size.Z / 2)
			end
		end
		local S = math.min(4.4, 16 / math.max(z1 - z0, 0.1))
		local pivot = bp.Head or Vector3.new(0, 17.5, -9)
		local jawOpen = bp.Jaw and (CFrame.new(bp.Jaw) * CFrame.Angles(math.rad(-34), 0, 0) * CFrame.new(-bp.Jaw))
			or CFrame.identity
		-- (faces the player: the dinosaur's front is -Z, the hub is +Z)
		local mount = CFrame.new(0, 30, gz + 3.5) * CFrame.Angles(math.rad(-8), math.pi, 0)
		local headParts = {}
		for _, spec in ipairs(rd.Parts) do
			if faceBone(spec.Bone) then
				local p = src:FindFirstChild(spec.Name)
				if p then
					local c = p:Clone()
					c.Anchored, c.CanCollide, c.CanQuery, c.CanTouch = true, false, false, false
					c.Size = spec.Size * S
					local rest = CFrame.new(spec.Centre) * CFrame.Angles(0, math.pi, 0)
					if spec.Bone == "Jaw" then
						rest = jawOpen * rest
					end
					local rel = CFrame.new(-pivot) * rest
					c.CFrame = mount * CFrame.new(rel.Position * S) * rel.Rotation
					c.Parent = door
					table.insert(headParts, c)
				end
			end
		end
		local backZ = math.huge
		for _, c in ipairs(headParts) do
			local h = c.Size / 2
			for _, sx in ipairs({ -1, 1 }) do
				for _, sy in ipairs({ -1, 1 }) do
					for _, sz in ipairs({ -1, 1 }) do
						backZ = math.min(backZ, c.CFrame:PointToWorldSpace(Vector3.new(sx * h.X, sy * h.Y, sz * h.Z)).Z)
					end
				end
			end
		end
		local push = math.max(0, doorFront + 1 - backZ)
		for _, c in ipairs(headParts) do
			c.CFrame += Vector3.new(0, 0, push)
		end
		mount += Vector3.new(0, 0, push)
		-- the lava glowing in its throat
		local l = Instance.new("PointLight")
		l.Color, l.Range, l.Brightness = lava, 40, 4
		local core = doorPart(door, Vector3.one, mount * CFrame.new(0, -4, -14), lava, nil, true)
		core.Transparency, core.CanCollide = 1, false
		l.Parent = core
		local breath = Instance.new("ParticleEmitter")
		breath.Texture = "rbxasset://textures/particles/fire_main.dds"
		breath.Color = ColorSequence.new(Color3.fromRGB(255, 220, 110), lava)
		breath.Size = NumberSequence.new(4, 1)
		breath.Lifetime = NumberRange.new(0.5, 0.9)
		breath.Speed = NumberRange.new(4, 8)
		breath.Rate = 14
		breath.LightEmission = 1
		breath.Parent = core
	end
	-- the summoning circle (the server's part) gets runes, a glow and a countdown
	local circle = gate:FindFirstChild("Circle")
	local label, weapon
	local shrineBB, shrineSub
	-- (the shrine + its sign in one model: in the middle till you've beaten the boss, then off to the side - the
	-- server's SideX - for rematches; placeShrine moves it)
	local shrineModel = Instance.new("Model")
	shrineModel.Name = "ShrineModel"
	shrineModel.Parent = m
	-- THE SHRINE (owner: "make the shrines 10x better looking"): the boss's block-built shrine on the spot the old pad
	-- was (SHMeshTemplates.Shrine_<Key>, centres in ShrineData) - front toward the hub; its Float pieces (the crystal /
	-- crown on top) spin + bob (shrineSpin below). Inside the gate's Frame, so it goes when the boss is beaten.
	if circle then
		local okSD, ShrineData = pcall(require, ReplicatedStorage:WaitForChild("ShrineData", 10))
		local sd = okSD and type(ShrineData) == "table" and ShrineData[key]
		if sd then
			local base = CFrame.new(circle.Position.X, 0, circle.Position.Z)
			local floats = {}
			for piece, c in pairs(sd) do
				local mp = SHMeshes.get("Shrine_" .. key, piece)
				if mp then
					mp.Anchored, mp.CanCollide, mp.CanQuery, mp.CanTouch = true, false, false, false
					mp.CFrame = base * CFrame.new(-c.X, c.Y, -c.Z)
					mp.Parent = shrineModel -- (not the frame: the frame fades once beaten, the shrine stays for REMATCHES)
					if string.find(piece, "Float", 1, true) then
						table.insert(floats, { Part = mp, Rel = base:ToObjectSpace(mp.CFrame) })
					end
				end
			end
			if #floats > 0 then
				shrineFloats[gate] = { Base = base, Parts = floats }
			end
		end
	end
	if circle then
		-- (owner 2026-10-29: "remove this little pad the old pad" - the dais, its rim, runes + fire are gone: the SHRINE
		-- stands there now; only the sign over it stays)
		-- (owner: "why is the stand here in the ground" - hung off the rim, a cylinder turned on its side, its "14 up"
		-- turned with it and laid the sign along the floor: it hangs from its own upright anchor over the circle now)
		local anchor = doorPart(m, Vector3.one, CFrame.new(circle.Position + Vector3.new(0, 24, 0)), lava) -- (low over the circle, toward you: at 14 up it sat in the door's carved mouth - owner: "the text is in the mouth")
		anchor.Transparency, anchor.CanCollide = 1, false
		local lbb = Instance.new("BillboardGui")
		lbb.Size = UDim2.fromScale(22, 4)
		lbb.AlwaysOnTop = true
		lbb.MaxDistance = 200
		lbb.LightInfluence = 0
		lbb.Parent = anchor
		-- (owner: "overlapping going on here" - an always-on-top sign over the shrine sat on top of the player: the
		-- FIGHT prompt + the lobby card say it all now)
		lbb.Enabled = false
		task.defer(function()
			lbb.Parent = nil -- (kept off the world entirely: the hide-the-shrine pass would switch it back on)
		end)
		label = Instance.new("TextLabel")
		label.Size = UDim2.fromScale(1, 1)
		label.BackgroundTransparency = 1
		label.Font = Enum.Font.LuckiestGuy
		label.TextScaled = true
		label.TextColor3 = Color3.new(1, 1, 1)
		label.Text = "⚔ PRESS FIGHT AT THE SHRINE"
		local ls = Instance.new("UIStroke")
		ls.Thickness = 4
		ls.Color = Color3.fromRGB(70, 15, 5)
		ls.Parent = label
		label.Parent = lbb
		-- THE WEAPON CHECK (owner: "u need more powerful weapons"): the weapon it wants + how strong YOURS is
		local wbb = Instance.new("BillboardGui")
		wbb.Size = UDim2.fromScale(30, 2.4)
		wbb.StudsOffsetWorldSpace = Vector3.new(0, -3, 0)
		wbb.AlwaysOnTop = true
		wbb.MaxDistance = 200
		wbb.LightInfluence = 0
		wbb.Parent = anchor
		weapon = Instance.new("TextLabel")
		weapon.Size = UDim2.fromScale(1, 1)
		weapon.BackgroundTransparency = 1
		weapon.Font = Enum.Font.FredokaOne
		weapon.TextScaled = true
		weapon.TextColor3 = Color3.new(1, 1, 1)
		weapon.Text = ""
		local ws = Instance.new("UIStroke")
		ws.Thickness = 3
		ws.Color = Color3.fromRGB(20, 14, 10)
		ws.Parent = weapon
		weapon.Parent = wbb
		task.defer(function()
			wbb.Parent = nil -- (the weapon check lives on the lobby card now)
		end)
		-- THE SHRINE SIGN (owner 2026-10-29: "put like a fight again for a reward ontop of the shrine" ... "in this
		-- style" = the gate's name sign): the boss's name in gold, a white line under it - what it wants (speed +
		-- weapon) before you've beaten it, FIGHT AGAIN FOR A REWARD after. In m, so it stays when the gate goes.
		local sAnchor = doorPart(shrineModel, Vector3.one, CFrame.new(circle.Position + Vector3.new(0, 19, 0)), lava)
		sAnchor.Transparency, sAnchor.CanCollide = 1, false
		shrineBB = bb:Clone()
		shrineBB.Size = UDim2.fromScale(30, 6)
		shrineBB.MaxDistance = 160
		shrineBB.Parent = sAnchor
		for _, l in ipairs(shrineBB:GetChildren()) do
			if l:IsA("TextLabel") and l.Position.Y.Scale > 0.5 then
				shrineSub = l -- (the white line under the name)
			end
		end
	end
	m.Parent = workspace
	return {
		Model = m,
		Door = door,
		Fixed = fixed,
		Gate = gate,
		Label = label,
		Weapon = weapon,
		ShrineBB = shrineBB,
		ShrineSub = shrineSub,
		ShrineModel = shrineModel,
		ShrineX = circle and circle.Position.X or 0,
		Sub = sub,
		Circle = circle,
		Key = key,
		GZ = gz,
		W = W,
		H = H,
	}
end
-- open (no animation): the door gone, rubble piled at the sides, the lintel cracked
local function setOpen(d, animate)
	if d.Open then
		return
	end
	d.Open = true
	local seal = d.Fixed:FindFirstChild("SealWall")
	if seal then
		seal:Destroy()
	end
	local parts = {}
	for _, p in ipairs(d.Door:GetDescendants()) do
		if p:IsA("BasePart") then
			table.insert(parts, p)
		end
	end
	if animate then
		-- THE CRUMBLE: it shudders, cracks glow, then the whole door bursts into falling blocks
		SoundFX.Play("Rumble")
		shake(1.2, 1.4)
		for _, p in ipairs(parts) do
			p.CanCollide = false
			tween(p, 1.2, { CFrame = p.CFrame * CFrame.new(math.random(-3, 3) * 0.1, 0, 0) }, Enum.EasingStyle.Elastic)
		end
		task.delay(1.2, function()
			SoundFX.Play("Explosion")
			SoundFX.Play("Crumble")
			shake(2.5, 0.8)
			for _, p in ipairs(parts) do
				local dir = Vector3.new(p.Position.X * 0.05 + math.random(-10, 10) * 0.1, 0, -math.random(3, 10) * 0.1)
				tween(p, 0.9, {
					CFrame = p.CFrame * CFrame.Angles(math.random() * 2, math.random() * 2, 0)
						+ dir * 22
						+ Vector3.new(0, -p.Position.Y + p.Size.Y * 0.3, 0),
					Transparency = 1,
				}, Enum.EasingStyle.Quad, Enum.EasingDirection.In)
			end
			burst(
				Vector3.new(0, 30, d.GZ),
				Color3.fromRGB(150, 110, 90),
				60,
				60,
				8,
				"rbxasset://textures/particles/smoke_main.dds"
			)
			task.delay(1, function()
				d.Door:Destroy()
			end)
		end)
	else
		d.Door:Destroy()
	end
	-- (owner: "look at the overlap" - the frame left standing sat on top of the next stage's portal arch: the WHOLE
	-- gate goes once beaten, like the speed gates; it fades out after the door has crumbled)
	local frame = d.Fixed
	local function dropFrame()
		for _, p in ipairs(frame:GetDescendants()) do
			if p:IsA("BasePart") then
				p.CanCollide = false
				if animate then
					tween(p, 1.2, { Transparency = 1 })
				end
			end
		end
		task.delay(animate and 1.3 or 0, function()
			frame:Destroy()
		end)
	end
	if animate then
		task.delay(2.3, dropFrame)
	else
		dropFrame()
	end
	if d.Sub then
		d.Sub.Text = "✔ DEFEATED - the way on is open!"
		d.Sub.TextColor3 = Color3.fromRGB(140, 255, 120)
	end
end
local function refreshDoors()
	local gates = workspace:FindFirstChild("BossGates")
	if not gates then
		return
	end
	for _, g in ipairs(gates:GetChildren()) do
		local key = g:GetAttribute("Boss")
		local d = doors[key]
		if not d then
			d = buildDoor(g)
			doors[key] = d
		end
		if d and player:GetAttribute("Boss_" .. tostring(key)) == true then
			local near = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
			-- (just won, still up in the arena: the door waits till you're back down in front of it, then CRUMBLES
			-- while you watch - refreshDoors runs again when InBoss clears)
			if d.Open or not (player:GetAttribute("InBoss") or (near and near.Position.Y > 400)) then
				setOpen(d, near and math.abs(near.Position.Z - d.GZ) < 300)
			end
		elseif d and d.Open then
			-- (a rebirth sealed it again: rebuild)
			d.Model:Destroy()
			doors[key] = buildDoor(g)
		end
		-- (owner: "this platform should not show cause i beat the boss": the summoning circle + its dais / runes /
		-- fire / countdown vanish for you once you've beaten that boss - back again after a rebirth)
		do
			-- (2026-10-29 REMATCHES: beaten, the shrine + its FIGHT prompt + sign stay - only the old pad went)
			local beat = false
			local circle = g:FindFirstChild("Circle")
			local dd0 = doors[key]
			if circle and dd0 and dd0.Model and dd0.HidCircle ~= beat then
				dd0.HidCircle = beat
				local function hide(inst)
					if inst:IsA("BasePart") then
						inst.LocalTransparencyModifier = beat and 1 or 0
						-- (hidden = not there: you don't trip over the invisible dais either)
						if inst:GetAttribute("PadSolid") == nil then
							inst:SetAttribute("PadSolid", inst.CanCollide)
						end
						inst.CanCollide = inst:GetAttribute("PadSolid") and not beat
					elseif
						inst:IsA("ParticleEmitter")
						or inst:IsA("Light")
						or inst:IsA("Beam")
						or inst:IsA("BillboardGui")
						or inst:IsA("SurfaceGui")
					then
						inst.Enabled = not beat
					end
				end
				hide(circle)
				-- (the shrine's FIGHT prompt too: beaten = no prompt)
				local sh = g:FindFirstChild("Shrine")
				local fp = sh and sh:FindFirstChild("FightPrompt")
				if fp then
					fp.Enabled = not beat
				end
				for _, x in ipairs(circle:GetDescendants()) do
					hide(x)
				end
				local c = circle.Position
				for _, x in ipairs(dd0.Model:GetDescendants()) do
					local part = x:IsA("BasePart") and x or x:FindFirstAncestorWhichIsA("BasePart")
					if part and ((part.Position - c) * Vector3.new(1, 0, 1)).Magnitude < 16 then
						hide(x)
					end
				end
			end
		end
		-- (admin "Pass Borders" - owner: "add a way for me to bypass these borders": the sealed door lets you through)
		local dd = doors[key]
		if dd and dd.Model then
			local pass = player:GetAttribute("PassBorders") == true
			for _, p in ipairs(dd.Model:GetDescendants()) do
				if p:IsA("BasePart") then
					if p:GetAttribute("WasSolid") == nil then
						p:SetAttribute("WasSolid", p.CanCollide)
					end
					-- (a hidden pad piece stays walk-through - see the circle hiding above)
					p.CanCollide = p:GetAttribute("WasSolid")
						and not pass
						and not (dd.HidCircle and p:GetAttribute("PadSolid") ~= nil)
				end
			end
		end
	end
end
task.spawn(function()
	workspace:WaitForChild("BossGates", 60)
	task.wait(1)
	refreshDoors()
end)
player.AttributeChanged:Connect(function(name)
	if string.sub(name, 1, 5) == "Boss_" or name == "PassBorders" then
		refreshDoors()
	elseif name == "InBoss" and not player:GetAttribute("InBoss") then
		-- (back down from a won fight: the camera turns to the gate, then it crumbles in front of you)
		task.delay(0.6, function()
			local r = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
			for key, d in pairs(doors) do
				if r and d and not d.Open and player:GetAttribute("Boss_" .. tostring(key)) == true then
					local gate = Vector3.new(0, 18, d.GZ)
					if (r.Position - gate).Magnitude < 160 then
						local cam = workspace.CurrentCamera
						cam.CFrame = CFrame.lookAt(r.Position + Vector3.new(0, 9, 22), gate)
					end
				end
			end
			task.wait(0.6)
			refreshDoors()
		end)
	end
end)
-- your weapon (the tool you carry / hold: Bat.luau tags it WeaponKey)
local function myWeaponKey()
	for _, where in ipairs({ player.Character, player:FindFirstChildOfClass("Backpack") }) do
		if where then
			for _, t in ipairs(where:GetChildren()) do
				if t:IsA("Tool") and t:GetAttribute("WeaponKey") then
					return t:GetAttribute("WeaponKey")
				end
			end
		end
	end
	return "Bat"
end
-- the countdown on the circle, and the door rumbling as you walk up
RunService.Heartbeat:Connect(function()
	local me = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
	for _, d in pairs(doors) do
		if d.Label and d.Circle then
			local at = d.Circle:GetAttribute("StartsAt")
			local left = at and (at - workspace:GetServerTimeNow())
			local again = player:GetAttribute("Boss_" .. tostring(d.Key)) == true
			local wait = again and math.max(0, (player:GetAttribute("Rematch_" .. tostring(d.Key)) or 0) - os.time())
				or 0
			-- (owner: "no dont put that little cooldown notification just put like a fight again for a reward ontop of
			-- the shrine": beaten -> the sign says FIGHT AGAIN FOR A REWARD when it's ready; while it's resting the
			-- sign + the FIGHT prompt just aren't there - no countdown)
			-- (owner: "put 10 min cooldown on top for people so they know": the sign stays up and counts down)
			local resting = again and wait > 0
			if d.ShrineSub then
				if resting then
					d.ShrineSub.Text = string.format("FIGHT AGAIN IN %d:%02d", wait // 60, wait % 60)
				elseif again then
					d.ShrineSub.Text = "FIGHT AGAIN FOR A REWARD! (EVERY "
						.. math.floor(Config.BossRematch.Cooldown / 60)
						.. " MIN)"
				else
					local st = Config.StageIndex[d.Key]
					local rec = Config.BossWeaponCheck(d.Key, myWeaponKey())
					d.ShrineSub.Text = "RECOMMENDED: 👟 "
						.. Config.Format(Config.ShowSpeed((st and st.Speed) or 0, player:GetAttribute("Rebirths")))
						.. " SPEED"
						.. (rec and (" · " .. string.upper(rec.Name)) or "")
				end
			end
			-- the shrine: middle till beaten, then to the side (SideX) - each side has its own prompt
			local want = again and (d.Gate:GetAttribute("SideX") or d.ShrineX)
				or (d.Circle and d.Circle.Position.X or 0)
			if d.ShrineModel and d.ShrineModel.Parent and math.abs(want - d.ShrineX) > 0.1 then
				local delta = Vector3.new(want - d.ShrineX, 0, 0)
				d.ShrineModel:PivotTo(d.ShrineModel:GetPivot() + delta)
				local fl = shrineFloats[d.Gate]
				if fl then
					fl.Base += delta
				end
				d.ShrineX = want
			end
			local sh = d.Gate and d.Gate:FindFirstChild("Shrine")
			local fp = sh and sh:FindFirstChild("FightPrompt")
			if fp then
				fp.Enabled = not again
			end
			local sh2 = d.Gate and d.Gate:FindFirstChild("ShrineSide")
			local fp2 = sh2 and sh2:FindFirstChild("FightPromptSide")
			if fp2 then
				fp2.Enabled = again and not resting
			end
			d.Label.Text = (left and left > 0) and ("⚔ FIGHT IN " .. math.ceil(left) .. "!")
				or (again and "⚔ FIGHT AGAIN FOR A REWARD!")
				or "⚔ PRESS FIGHT AT THE SHRINE"
		end
		if d.Weapon and os.clock() > (d.WeaponAt or 0) then
			d.WeaponAt = os.clock() + 0.5
			local rec, mine, pct = Config.BossWeaponCheck(d.Key, myWeaponKey())
			if rec and mine then
				local strong = pct >= 100
				-- (owner: "make sure it shows that u need recommended speed": the stage's speed too - under it your
				-- hits are weaker, BossFights speedMult)
				local st = Config.StageIndex[d.Key]
				local need = (st and st.Speed) or 0
				local mySpeed = tonumber(player:GetAttribute("Speed")) or 0
				local fast = mySpeed >= need
				local r = player:GetAttribute("Rebirths")
				d.Weapon.Text = "⚔️ "
					.. rec.Name
					.. " ("
					.. pct
					.. "%)"
					.. (strong and " ✔" or "")
					.. "   👟 "
					.. Config.Format(Config.ShowSpeed(need, r))
					.. " speed"
					.. (fast and " ✔" or " ✖ weaker hits")
				d.Weapon.TextColor3 = (strong and fast) and Color3.fromRGB(140, 255, 120)
					or (pct >= 70 and fast) and Color3.fromRGB(255, 220, 90)
					or Color3.fromRGB(255, 120, 100)
			end
		end
		if me and not d.Open then
			local dz = math.abs(me.Position.Z - d.GZ)
			local near = dz < 90
			if near and not d.Rumbled then
				d.Rumbled = true
				SoundFX.Play("Rumble")
				shake(0.5, 1.2)
			elseif dz > 160 then
				d.Rumbled = nil
			end
		end
	end
end)

-- ---------------------------------------------------------------- THE NEST GUARDIANS (owner: "use the new one")
-- A stage whose boss has a rig (BossRigData) gets the same rigged dinosaur at its nests too: the server's old guardian
-- keeps running the game (sleep / notice / summon / watch, where it stands, which way it faces - GState / GPos /
-- GFace attributes) but is hidden in your game, and the rig is drawn in its place at normal size, animated:
-- Sleep = curled up breathing, Notice = it jolts awake, Summon = it ROARS then points its disaster at you,
-- Watch = standing, tracking you.
local nest = {} -- [stageKey] = { Rig, Model, Hidden }
local nestFolder = Instance.new("Folder")
nestFolder.Name = "NestGuardians" -- (not in BossFX: that's cleared when a fight ends)
nestFolder.Parent = workspace
-- each nest guardian drawn at the SAME HEIGHT as the old part-built guardian it replaced (owner: "make sure all the new
-- guardians have the same size as before") = old Awake model height / the rig's design height (measured 2026-10-22)
local NEST_SCALE = {
	Meadow = 17 / 27.0,
	Desert = 12 / 14.8,
	Frozen = 19 / 23.0,
	Volcano = 23 / 23.5,
	Storm = 21 / 28.7,
	Cosmic = 29 / 26.2,
	Jungle = 19 / 23.4,
	Abyss = 38 / 25.6,
	Candy = 47 / 25.7,
	Crystal = 44 / 25.8, -- (the old golem, rebuilt: CrystalGolemClassic)
	Wasteland = 61 / 18.8,
	Shadow = 146 / 25.1,
}
-- (owner: "move the shadow guardian a little up its too back its inside of a wall" - the rebuilt king's cape, halo +
-- ring of orbs reach ~51 studs behind him and the stage's back wall is 21 behind his spot: drawn forward, out of it)
local NEST_SHIFT = { Shadow = Vector3.new(0, 0, 36) }
local function hideOld(model)
	for _, d in ipairs(model:GetDescendants()) do
		if d:IsA("BasePart") then
			d.LocalTransparencyModifier = 1
		elseif d:IsA("Decal") or d:IsA("Texture") then
			d.Transparency = 1
		end
	end
end
RunService.RenderStepped:Connect(function(dt)
	local stages = workspace:FindFirstChild("Stages")
	if not stages or not ReplicatedStorage:FindFirstChild("BossRigs") then
		return
	end
	local cam = workspace.CurrentCamera
	local now = workspace:GetServerTimeNow()
	local tsec = os.clock()
	for key, rd in pairs(RigData) do
		local sf = stages:FindFirstChild(key)
		local g = sf and sf:FindFirstChild("Guardian")
		local N = nest[key]
		if g and g:GetAttribute("GPos") then
			-- (rebuilt if it's gone - a fight's end used to clear it away with the fight's effects)
			if not N or N.Model ~= g or not (N.Rig and N.Rig.Model.Parent) then
				if N and N.Rig then
					N.Rig.Model:Destroy()
				end
				local rig = buildSkeleton(key, NEST_SCALE[key] or 1)
				if rig then
					rig.Model.Name = "NestGuardian_" .. key
					rig.Model.Parent = nestFolder
					N = { Rig = rig, Model = g }
					nest[key] = N
					hideOld(g)
					g.DescendantAdded:Connect(function(d)
						if d:IsA("BasePart") then
							d.LocalTransparencyModifier = 1
						end
					end)
				end
			end
			if N and N.Rig then
				local pos = g:GetAttribute("GPos")
				-- far away: don't bother animating (it's still drawn where it last stood) - but it's always posed at
				-- least once, or its pieces sat where they were made: in the middle of the hub (owner: "what is this")
				if (cam.CFrame.Position - pos).Magnitude < 600 or not N.Posed then
					N.Posed = true
					local face = g:GetAttribute("GFace") or Vector3.new(0, 0, 1)
					face = Vector3.new(face.X, 0, face.Z)
					face = face.Magnitude > 0.01 and face.Unit or Vector3.new(0, 0, 1)
					pos += NEST_SHIFT[key] or Vector3.zero
					local st, at = g:GetAttribute("GState") or "Sleep", now - (g:GetAttribute("GStateAt") or now)
					local name, t = "Idle", tsec
					if st == "Sleep" then
						name, t = "Sleep", tsec
					elseif st == "Notice" then
						name, t = "Wake", at
					elseif st == "Summon" then
						if at < 2.3 then
							name, t = "Roar", at
						else
							name, t = "Charge", math.min(at - 2.3, 1)
						end
					end
					local a = rd.Anims[name] or rd.Anims.Idle
					local bones, y, f = animPose(a, t)
					-- crossfade between states
					if N.Name ~= name then
						N.From, N.FromT, N.Name = N.Last, tsec, name
					end
					if N.From then
						local k = math.clamp((tsec - N.FromT) / 0.3, 0, 1)
						if k < 1 then
							local out = {}
							for n, v in pairs(bones) do
								out[n] = (N.From.B[n] or Vector3.zero):Lerp(v, k)
							end
							for n, v in pairs(N.From.B) do
								if not bones[n] then
									out[n] = v:Lerp(Vector3.zero, k)
								end
							end
							bones = out
							y = N.From.Y + (y - N.From.Y) * k
						end
					end
					N.Last = { B = bones, Y = y }
					-- awake: its head follows you
					if st ~= "Sleep" then
						local me = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
						if me then
							local want = (me.Position - pos) * Vector3.new(1, 0, 1)
							if want.Magnitude > 1 then
								local ang = math.deg(math.atan2(face:Cross(want.Unit).Y, face:Dot(want.Unit)))
								N.Yaw = (N.Yaw or 0) + (math.clamp(ang, -40, 40) - (N.Yaw or 0)) * math.min(1, dt * 4)
								bones = table.clone(bones)
								bones.Neck = (bones.Neck or Vector3.zero) + Vector3.new(0, N.Yaw * 0.6, 0)
								bones.Head = (bones.Head or Vector3.zero) + Vector3.new(0, N.Yaw * 0.4, 0)
							end
						end
					end
					-- (the take: the jaw DROPS wide open too, on the ones with a jaw - the yeti, the dinosaur)
					if N.HasJaw == nil then
						N.HasJaw = false
						for _, b in ipairs(rd.Bones) do
							if b.Name == "Jaw" then
								N.HasJaw = true
							end
						end
						-- (which way its jaw opens: the sign of its widest roar - the dinosaur's is negative, the yeti's positive)
						N.JawSign = 1
						local best = 0
						for _, kf in ipairs((rd.Anims.Roar or {}).Keys or {}) do
							local j = kf.B and kf.B.Jaw
							if j and math.abs(j[1]) > best then
								best = math.abs(j[1])
								N.JawSign = j[1] < 0 and -1 or 1
							end
						end
					end
					if st == "Notice" and N.HasJaw then
						bones = table.clone(bones)
						bones.Jaw = (bones.Jaw or Vector3.zero)
							+ Vector3.new(math.min(at / 0.08, 1) * 40 * N.JawSign, 0, 0)
					end
					poseSkeleton(N.Rig, pos, face, bones, y, f)
					-- asleep = eyes SHUT (owner: "shouldn't the eyes be closed hes sleeping"): the Lids piece shows,
					-- the open Eyes hide (also for the first moment of waking up, before they snap open)
					local shut = name == "Sleep" -- (open the moment it notices you: the pop below needs to be seen)
					if N.Shut ~= shut then
						N.Shut = shut
						for _, x in ipairs(N.Rig.Parts) do
							if x.Bone == "Lids" then
								x.Part.Transparency = shut and 0 or 1
							elseif x.Bone == "Eyes" then
								x.Part.Transparency = shut and 1 or 0
							end
						end
					end
					-- (owner: "ones without jaws their expression should change") the GASP: a shocked open mouth shows
					-- over its usual one for the take, gone as the eyes snap back in
					local gasp = st == "Notice"
					if N.Gasp ~= gasp then
						N.Gasp = gasp
						for _, x in ipairs(N.Rig.Parts) do
							if x.Bone == "Gasp" then
								x.Part.Transparency = gasp and 0 or 1
							end
						end
					end
					-- NOTICED YOU: its eyes POP out (owner: "what about the notice animation like when the eyes pop
					-- out") - the old guardian's springy bulge (Guardians PopK), bigger, on a rig with an Eyes piece
					-- (owner: "u cant see the noticing eyes pop thing" - the notice only lasts ~0.5 s, so the eyes now SHOOT
					-- out big at once, wobble, and stay bulged on through the start of its roar, easing back after 1 s)
					local pop = 1
					if st == "Notice" then
						pop = 1 + 1.4 * (1 - math.exp(-at * 14)) + 0.5 * math.exp(-at * 5) * math.sin(at * 24)
						N.PopHeld = pop
					elseif st == "Summon" and N.PopHeld then
						-- (owner: "keeps the eyes popping while doing it") the take ends: the eyes SNAP back in, fast,
						-- before the roar gets going
						local k = math.clamp(at / 0.12, 0, 1)
						pop = N.PopHeld + (1 - N.PopHeld) * k
						if k >= 1 then
							N.PopHeld = nil
						end
					else
						N.PopHeld = nil
					end
					-- the cartoon TAKE (owner: "something like this tom and jerry"): its EYEBALLS bulge out of its head.
					-- (owner, the golem's take: "still dont like how it looks" - "the popped eyes": its flat glowing eye
					-- piece flying off the face looked like stickers) - now real cartoon eyeballs: round and white, a big
					-- black pupil + a shine, swelling out of each socket while its own eyes hide, then snapping back in
					if pop ~= 1 or N.Popped then
						N.Popped = pop ~= 1
						local k = pop - 1 -- (0 .. ~1.4)
						local scale = (N.Rig.S or 1)
						if N.Popped and not N.Balls then
							-- one eyeball per eye: a wide eye piece = a pair, a squarish one = a single (cyclops) eye
							N.Balls = {}
							for _, x in ipairs(N.Rig.Parts) do
								if x.Bone == "Eyes" and string.sub(x.Part.Name, 1, 4) == "Glow" then
									local sz = x.Size
									local pair = sz.X > sz.Y * 1.6
									local d = math.max(pair and sz.X * 0.42 or sz.X * 0.9, sz.Y * 1.4)
									for _, ex in ipairs(pair and { -sz.X * 0.3, sz.X * 0.3 } or { 0 }) do
										local function ball(name, dia, color, mat)
											local b = Instance.new("Part")
											b.Name = name
											b.Shape = Enum.PartType.Ball
											b.Size = Vector3.one * dia
											b.Color = color
											b.Material = mat or Enum.Material.SmoothPlastic
											b.Anchored, b.CanCollide, b.CanQuery, b.CanTouch, b.CastShadow =
												true, false, false, false, false
											b.Parent = N.Rig.Model
											return b
										end
										table.insert(N.Balls, {
											Src = x,
											X = ex,
											D = d,
											White = ball("EyeWhite", d, Color3.fromRGB(255, 255, 255)),
											Pupil = ball("EyePupil", d * 0.5, Color3.fromRGB(15, 12, 20)),
											Shine = ball(
												"EyeShine",
												d * 0.17,
												Color3.fromRGB(255, 255, 255),
												Enum.Material.Neon
											),
										})
									end
								end
							end
						end
						for _, x in ipairs(N.Rig.Parts) do
							if x.Bone == "Eyes" and string.sub(x.Part.Name, 1, 4) == "Glow" then
								x.Part.Transparency = N.Popped and 1 or 0 -- (its own eyes hide while the eyeballs are out)
							end
						end
						if N.Balls then
							if N.Popped then
								local t = os.clock()
								for i, e in ipairs(N.Balls) do
									local base = e.Src.Part.CFrame -- (+Z = out of its face)
									local d = e.D * (0.8 + k * 0.85) -- (they SWELL as they come out - ~2x at the peak)
									local wob = math.sin(t * 30 + i) * 0.06 * k
									local c = base
										* CFrame.new(e.X * (1 + k * 0.3), k * 0.2 * scale, d * 0.25 + k * 1.3 * scale)
									e.White.Size = Vector3.one * d
									e.White.CFrame = c * CFrame.Angles(wob, wob, 0)
									e.Pupil.Size = Vector3.one * d * 0.5
									e.Pupil.CFrame = c * CFrame.new(0, 0, d * 0.32)
									e.Shine.Size = Vector3.one * d * 0.17
									e.Shine.CFrame = c * CFrame.new(-d * 0.12, d * 0.13, d * 0.47)
								end
							else
								for _, e in ipairs(N.Balls) do
									e.White:Destroy()
									e.Pupil:Destroy()
									e.Shine:Destroy()
								end
								N.Balls = nil
							end
						end
					end
				end
			end
		end
	end
end)

-- ---------------------------------------------------------------- SLEEPY GUARDIANS (owner: "how can i change it up" ->
-- "easy and straight foward no extra steps" -> personality, no new rules): while a nest guardian sleeps (its big blue Zs are
-- ClientFX's - owner: "the ZZZZ stack up" with a 2nd set here), it MUMBLES in its sleep (a little speech bubble), and when you
-- creep close it CRACKS AN EYE open for a moment ... then dozes off again. Looks only - nothing about the steal changes.
do
	local MUMBLES = {
		"mmm... eggs...",
		"5 more minutes...",
		"*snort*",
		"nobody touch my eggs... zzz",
		"mmh... so comfy...",
		"*grumble grumble*",
		"who's there... zzz",
		"*SNOOOORE*",
	}
	local state = {}
	local function bubble(text, size)
		local bb = Instance.new("BillboardGui")
		bb.Size = UDim2.fromOffset(size.X, size.Y)
		bb.LightInfluence = 0
		bb.MaxDistance = 160
		local f = Instance.new("Frame")
		f.Size = UDim2.fromScale(1, 1)
		f.BackgroundColor3 = Color3.new(1, 1, 1)
		f.BackgroundTransparency = 0.05
		local c = Instance.new("UICorner")
		c.CornerRadius = UDim.new(0.5, 0)
		c.Parent = f
		local st = Instance.new("UIStroke")
		st.Thickness = 2.5
		st.Color = Color3.fromRGB(30, 26, 40)
		st.ApplyStrokeMode = Enum.ApplyStrokeMode.Border
		st.Parent = f
		local l = Instance.new("TextLabel")
		l.Size = UDim2.new(1, -12, 1, -6)
		l.Position = UDim2.fromOffset(6, 3)
		l.BackgroundTransparency = 1
		l.FontFace = Font.new("rbxasset://fonts/families/FredokaOne.json", Enum.FontWeight.Bold)
		l.TextScaled = true
		l.TextColor3 = Color3.fromRGB(40, 34, 56)
		l.Text = text
		l.Parent = f
		f.Parent = bb
		local sc = Instance.new("UIScale")
		sc.Parent = f
		return bb, sc, f, l
	end
	RunService.Heartbeat:Connect(function()
		local stages = workspace:FindFirstChild("Stages")
		local ng = workspace:FindFirstChild("NestGuardians")
		if not stages or not ng then
			return
		end
		local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		local t = os.clock()
		for key in pairs(RigData) do
			local sf = stages:FindFirstChild(key)
			local g = sf and sf:FindFirstChild("Guardian")
			local rig = ng:FindFirstChild("NestGuardian_" .. key)
			local head = rig and rig:FindFirstChild("Head")
			local s = state[key]
			local asleep = g and g:GetAttribute("GState") == "Sleep" and head ~= nil
			local near = asleep and root and (root.Position - head.Position).Magnitude < 260
			if not near then
				if s then
					s.Anchor:Destroy()
					state[key] = nil
				end
			else
				if not s then
					local anchor = Instance.new("Part")
					anchor.Name = "SleepyFX_" .. key
					anchor.Size = Vector3.one
					anchor.Transparency = 1
					anchor.Anchored, anchor.CanCollide, anchor.CanQuery, anchor.CanTouch = true, false, false, false
					anchor.Parent = workspace
					local mb, msc, mf, ml = bubble("", Vector2.new(190, 40))
					mb.StudsOffsetWorldSpace = Vector3.new(0, 4, 0)
					mf.Visible = false
					mb.Parent = anchor
					s = {
						Anchor = anchor,
						MF = mf,
						MS = msc,
						ML = ml,
						NextMumble = t + math.random(3, 8),
						PeekCD = 0,
					}
					state[key] = s
				end
				local h = head.Size.Y
				s.Anchor.CFrame = CFrame.new(head.Position + Vector3.new(0, h * 0.9 + 2, 0))
				-- sleep-talk now and then
				if t >= s.NextMumble then
					s.NextMumble = t + math.random(7, 14)
					s.ML.Text = MUMBLES[math.random(1, #MUMBLES)]
					s.MF.Visible = true
					s.MS.Scale = 0.6
					TweenService:Create(s.MS, TweenInfo.new(0.3, Enum.EasingStyle.Back), { Scale = 1 }):Play()
					local my = s.NextMumble
					task.delay(2.6, function()
						if state[key] == s and s.NextMumble == my then
							s.MF.Visible = false
						end
					end)
				end
				-- creep close: it cracks an eye open for a moment, then dozes off again
				local close = (root.Position - head.Position).Magnitude < h * 3 + 18
				if close and t >= s.PeekCD then
					s.PeekCD = t + math.random(5, 9)
					local lids, eyes = {}, {}
					for _, p in ipairs(rig:GetChildren()) do
						if p:IsA("BasePart") then
							if p.Name == "Lids" then
								table.insert(lids, p)
							elseif p.Name == "Eyes" or p.Name == "GlowEyes" then
								table.insert(eyes, p)
							end
						end
					end
					if #lids > 0 then
						for _, p in ipairs(lids) do
							p.Transparency = 1
						end
						for _, p in ipairs(eyes) do
							p.Transparency = 0
						end
						task.delay(0.6, function()
							if g:GetAttribute("GState") == "Sleep" then
								for _, p in ipairs(lids) do
									p.Transparency = 0
								end
								for _, p in ipairs(eyes) do
									p.Transparency = 1
								end
							end
						end)
					end
				end
			end
		end
	end)
end

(function() -- (its own function: the script is at the 200-local limit)
	-- ===== THE BOSS LOBBY (owner 2026-10-29: "a new way to start a boss fight" + "make sure it matches the ui already so
	-- it doesn't look off"): press FIGHT at the shrine -> a LOBBY CARD in the game's own window style (UIKit: grey studded
	-- body, a title bar in the boss's colour, inset panels, depth-stack buttons, one outline rule) - the boss's photo, the
	-- recommended weapon next to yours, who's in + who's READY, READY / LEAVE and a countdown. Players who've unlocked
	-- that stage get a JOIN invite card. At the start: the gate rumbles, the screen fades, and you drop into the arena.
	local UIKit = require(ReplicatedStorage:WaitForChild("UIKit"))
	local lobbyGui = Instance.new("ScreenGui")
	lobbyGui.Name = "BossLobby"
	lobbyGui.ResetOnSpawn = false
	lobbyGui.IgnoreGuiInset = true
	lobbyGui.DisplayOrder = 30
	lobbyGui.Parent = player:WaitForChild("PlayerGui")
	local lobbyScale = Instance.new("UIScale")
	lobbyScale.Parent = lobbyGui
	local function lobbyRescale()
		local v = workspace.CurrentCamera.ViewportSize
		lobbyScale.Scale = math.clamp(math.min(v.X / 1280, v.Y / 720), 0.6, 1.15)
	end
	lobbyRescale()
	workspace.CurrentCamera:GetPropertyChangedSignal("ViewportSize"):Connect(lobbyRescale)
	local K = UIKit
	local function bossPhoto(key)
		local icons = Config.GuardianIcons or {}
		return icons["Boss_" .. key] or icons[key]
	end
	-- the card
	local card = K.new("Frame", {
		Name = "LobbyCard",
		Size = UDim2.fromOffset(640, 400),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.5),
		BackgroundColor3 = K.BODY,
		Visible = false,
		Parent = lobbyGui,
	}, { K.corner(K.RADIUS + 2), K.border(K.INK, 4) })
	K.studs(card, 0.9, 22)
	local cardScale = K.new("UIScale", { Parent = card })
	local cardTop = K.new("Frame", { Size = UDim2.new(1, 0, 0, 64), BackgroundTransparency = 1, Parent = card })
	local cardBar, cardTitle = K.titleBar(cardTop, "BOSS", Color3.fromRGB(196, 40, 70), 64)
	K.new("Frame", {
		Size = UDim2.new(1, 0, 0, 4),
		Position = UDim2.fromOffset(0, 64),
		BackgroundColor3 = K.INK,
		BorderSizePixel = 0,
		Parent = card,
	})
	K.new("Frame", {
		Name = "Inset",
		Size = UDim2.new(1, -20, 1, -82),
		Position = UDim2.fromOffset(10, 74),
		BackgroundColor3 = K.INSET,
		BackgroundTransparency = 0.15,
		Parent = card,
	}, { K.corner(), K.border(K.INK, 2) })
	-- the boss's photo in a framed tile
	local photoTile = K.new("Frame", {
		Size = UDim2.fromOffset(190, 190),
		Position = UDim2.fromOffset(24, 88),
		BackgroundColor3 = Color3.fromRGB(70, 30, 90),
		Parent = card,
	}, { K.corner(), K.border(K.INK, 3), K.grad(Color3.fromRGB(110, 50, 140), Color3.fromRGB(40, 16, 60)) })
	local photo = K.new(
		"ImageLabel",
		{ Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, ScaleType = Enum.ScaleType.Fit, Parent = photoTile }
	)
	local photoEmoji = K.text({
		Size = UDim2.fromScale(0.6, 0.6),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.5),
		Text = "",
		Parent = photoTile,
	})
	-- weapon panel
	local weapPanel = K.new("Frame", {
		Size = UDim2.fromOffset(384, 74),
		Position = UDim2.fromOffset(232, 88),
		BackgroundColor3 = K.INSET,
		Parent = card,
	}, { K.corner(), K.border(K.INK, 2) })
	local weapRec = K.text({
		Size = UDim2.new(1, -20, 0, 26),
		Position = UDim2.fromOffset(10, 8),
		TextXAlignment = Enum.TextXAlignment.Left,
		Text = "",
		Parent = weapPanel,
	})
	local weapMine = K.text({
		Size = UDim2.new(1, -20, 0, 26),
		Position = UDim2.fromOffset(10, 40),
		TextXAlignment = Enum.TextXAlignment.Left,
		Text = "",
		Parent = weapPanel,
	})
	-- fighters list
	local fList = K.new("Frame", {
		Size = UDim2.fromOffset(384, 108),
		Position = UDim2.fromOffset(232, 172),
		BackgroundTransparency = 1,
		Parent = card,
	}, {
		K.new("UIListLayout", { Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	-- the buttons + countdown
	local readyBtn, leaveBtn
	local lobbyKey = nil
	readyBtn = K.button({
		Name = "Ready",
		Size = UDim2.fromOffset(330, 70),
		Position = UDim2.fromOffset(24, 304),
		Color = K.GREEN,
		Text = "READY!",
		Parent = card,
		OnClick = function()
			if lobbyKey then
				BossEvent:FireServer("Ready", lobbyKey)
			end
		end,
	})
	leaveBtn = K.button({
		Name = "Leave",
		Size = UDim2.fromOffset(140, 70),
		Position = UDim2.fromOffset(366, 304),
		Color = Color3.fromRGB(150, 152, 160),
		Text = "LEAVE",
		Parent = card,
		OnClick = function()
			if lobbyKey then
				BossEvent:FireServer("Leave", lobbyKey)
			end
		end,
	})
	local countTile = K.new("Frame", {
		Size = UDim2.fromOffset(92, 70),
		Position = UDim2.fromOffset(522, 304),
		BackgroundColor3 = K.RED,
		Parent = card,
	}, { K.corner(), K.border(K.INK, 3), K.grad(Color3.fromRGB(255, 80, 70), Color3.fromRGB(180, 14, 20)) })
	local countText = K.text({
		Size = UDim2.new(1, -12, 0.8, 0),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.5),
		Text = "15",
		Parent = countTile,
	})
	local lobbyEnds = 0
	local function openCard(on)
		if on == card.Visible then
			return
		end
		card.Visible = on
		if on then
			cardScale.Scale = 0.55
			TweenService:Create(cardScale, TweenInfo.new(0.32, Enum.EasingStyle.Back), { Scale = 1 }):Play()
			SoundFX.Play("WindowOpen")
		end
	end
	-- (owner 2026-10-29: "when i loaded in the boss fight everything was white and not loaded": the arena's textures
	-- only loaded behind the game. Now that boss's arena + rig start downloading the moment its lobby card / JOIN
	-- invite shows - 15 s ahead - and the fade stays black until they're in, at most 8 s)
	local ready = {}
	local function preloadBoss(key)
		if ready[key] ~= nil then
			return
		end
		ready[key] = false
		task.spawn(function()
			local list = {}
			local tmpl = ReplicatedStorage:FindFirstChild("SHMeshTemplates")
			local rigs = ReplicatedStorage:FindFirstChild("BossRigs")
			for _, root in ipairs({
				tmpl and tmpl:FindFirstChild("Arena_" .. key),
				rigs and rigs:FindFirstChild(key),
			}) do
				for _, d in ipairs(root and root:GetDescendants() or {}) do
					if d:IsA("MeshPart") or d:IsA("SurfaceAppearance") or d:IsA("Decal") or d:IsA("Texture") then
						table.insert(list, d)
					end
				end
			end
			pcall(function()
				game:GetService("ContentProvider"):PreloadAsync(list)
			end)
			ready[key] = true
		end)
	end
	-- (owner 2026-10-29: "the boss fight area is like invisible we wait like 5 seconds 10 seconds and then it
	-- loads": the lobby's 15 s wasn't enough on a slow connection. Its arena starts downloading as soon as you're
	-- near that gate - long before you press FIGHT)
	task.spawn(function()
		while true do
			task.wait(1)
			local r = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
			local gates = workspace:FindFirstChild("BossGates")
			if r and gates then
				for _, g in ipairs(gates:GetChildren()) do
					local gz = g:GetAttribute("GateZ")
					if gz and math.abs(r.Position.Z - gz) < 250 then
						preloadBoss(g:GetAttribute("Boss") or g.Name)
					end
				end
			end
		end
	end)
	local function showLobby(key, list, startAt)
		local b = Config.Bosses[key]
		if not b then
			return
		end
		if player:GetAttribute("InBoss") or ((startAt or 0) > 0 and workspace:GetServerTimeNow() > startAt + 1) then
			return -- (already in the fight / the lobby's over: no card)
		end
		lobbyKey = key
		preloadBoss(key)
		lobbyEnds = startAt or 0
		cardTitle.Text = string.upper(b.Name)
		cardBar.BackgroundColor3 = b.Color or cardBar.BackgroundColor3
		local ph = bossPhoto(key)
		photo.Image = ph or ""
		photoEmoji.Text = ph and "" or (b.Icon or "⚔")
		local rec, mine, pct = Config.BossWeaponCheck(key, myWeaponKey())
		weapRec.Text = rec and ("⚔️ Recommended: " .. rec.Name) or ""
		weapMine.Text = mine and ("🗡️ Yours: " .. mine.Name .. " (" .. pct .. "%)") or ""
		weapMine.TextColor3 = (pct or 0) >= 100 and K.AMOUNT_GREEN
			or (pct or 0) >= 70 and K.GOLD
			or Color3.fromRGB(255, 120, 100)
		for _, c in ipairs(fList:GetChildren()) do
			if c:IsA("Frame") then
				c:Destroy()
			end
		end
		local meReady = false
		for i, f in ipairs(list or {}) do
			if i > 3 then
				break
			end
			local row = K.new(
				"Frame",
				{ Size = UDim2.new(1, 0, 0, 32), BackgroundColor3 = K.INSET, LayoutOrder = i, Parent = fList },
				{ K.corner(), K.border(K.INK, 2) }
			)
			K.new("Frame", {
				Size = UDim2.fromOffset(22, 22),
				Position = UDim2.fromOffset(6, 5),
				BackgroundColor3 = f.UserId == player.UserId and K.GOLD or K.SKY,
				Parent = row,
			}, { K.corner(11), K.border(K.INK, 2) })
			K.text({
				Size = UDim2.new(1, -150, 0, 22),
				Position = UDim2.fromOffset(36, 5),
				TextXAlignment = Enum.TextXAlignment.Left,
				Text = f.UserId == player.UserId and "You" or f.Name,
				Parent = row,
			})
			local st = K.text({
				Size = UDim2.fromOffset(100, 22),
				AnchorPoint = Vector2.new(1, 0),
				Position = UDim2.new(1, -10, 0, 5),
				TextXAlignment = Enum.TextXAlignment.Right,
				Text = f.Ready and "✔ READY" or "...",
				Parent = row,
			})
			st.TextColor3 = f.Ready and K.AMOUNT_GREEN or Color3.fromRGB(170, 170, 180)
			if f.UserId == player.UserId then
				meReady = f.Ready
			end
		end
		readyBtn.Label.Text = meReady and "✔ READY" or "READY!"
		openCard(true)
	end
	-- the invite (top right, the same window look, smaller)
	local invite = K.new("Frame", {
		Name = "BossInvite",
		Size = UDim2.fromOffset(400, 112),
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(1, -16, 0, 150),
		BackgroundColor3 = K.BODY,
		Visible = false,
		Parent = lobbyGui,
	}, { K.corner(K.RADIUS + 2), K.border(K.INK, 3) })
	K.studs(invite, 0.9, 22)
	-- (owner 2026-10-29: "move the join boss thing under the leaderboard above the growing eggs hud": its bottom sits
	-- just over the right-edge buttons - the Egg button, or the ⚙️ over it on phones - measured off the HUD)
	invite.AnchorPoint = Vector2.new(1, 1)
	task.spawn(function()
		while invite.Parent do
			local hud = player.PlayerGui:FindFirstChild("HUD4")
			local over = hud and (hud:FindFirstChild("SettingsSlot", true) or hud:FindFirstChild("RightButtons", true))
			if hud and hud.Enabled and over and over.AbsoluteSize.Y > 0 then
				local px = math.max(lobbyScale.Scale, 0.01)
				local y = (over.AbsolutePosition.Y - lobbyGui.AbsolutePosition.Y - 10) / px
				invite.Position = UDim2.new(1, -16, 0, math.floor(math.max(y, invite.Size.Y.Offset + 60)))
			end
			task.wait(0.5)
		end
	end)
	local invPhoto = K.new("Frame", {
		Size = UDim2.fromOffset(88, 88),
		Position = UDim2.fromOffset(12, 12),
		BackgroundColor3 = Color3.fromRGB(70, 30, 90),
		Parent = invite,
	}, {
		K.corner(),
		K.border(K.INK, 2),
		K.grad(Color3.fromRGB(110, 50, 140), Color3.fromRGB(40, 16, 60)),
	})
	local invImg = K.new(
		"ImageLabel",
		{ Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, ScaleType = Enum.ScaleType.Fit, Parent = invPhoto }
	)
	local invText = K.text({
		Size = UDim2.new(1, -124, 0, 46),
		Position = UDim2.fromOffset(112, 8),
		TextXAlignment = Enum.TextXAlignment.Left,
		TextWrapped = true,
		Text = "",
		Parent = invite,
	})
	local inviteKey, inviteEnds = nil, 0
	K.button({
		Name = "Join",
		Size = UDim2.fromOffset(150, 42),
		Position = UDim2.fromOffset(112, 60),
		Color = K.GREEN,
		Text = "JOIN!",
		Parent = invite,
		OnClick = function()
			if inviteKey then
				BossEvent:FireServer("Join", inviteKey)
			end
			invite.Visible = false
		end,
	})
	K.button({
		Name = "Dismiss",
		Size = UDim2.fromOffset(42, 42),
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(1, -12, 0, 60),
		Color = K.RED,
		Text = "X",
		Radius = 4,
		Parent = invite,
		OnClick = function()
			invite.Visible = false
		end,
	})
	-- the countdowns
	RunService.Heartbeat:Connect(function()
		local t = workspace:GetServerTimeNow()
		if card.Visible then
			countText.Text = tostring(math.max(0, math.ceil(lobbyEnds - t)))
			-- (never left hanging at 0, and never up once you're IN a fight - owner 2026-10-29, live: "boss ui stuck on
			-- screen again ... i pressed join and ... it straight up just put me in the game")
			if (lobbyEnds > 0 and t > lobbyEnds + 4) or player:GetAttribute("InBoss") then
				openCard(false)
				lobbyKey = nil
			end
		end
		if invite.Visible and player:GetAttribute("InBoss") then
			invite.Visible = false
		end
		if invite.Visible and t > inviteEnds then
			invite.Visible = false
		end
	end)
	-- the fade into the arena
	local fadeFrame = K.new("Frame", {
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = Color3.new(0, 0, 0),
		BackgroundTransparency = 1,
		ZIndex = 50,
		Parent = lobbyGui,
	})
	BossEvent.OnClientEvent:Connect(function(kind, a, b, c)
		if kind == "Lobby" then
			invite.Visible = false
			showLobby(a, b, c)
		elseif kind == "LobbyClosed" then
			if lobbyKey == a then
				openCard(false)
				lobbyKey = nil
			end
		elseif kind == "Start" then -- (you're in: no lobby card or invite left up)
			openCard(false)
			lobbyKey = nil
			invite.Visible = false
			-- (a late JOIN skips the lobby's head start: black till the arena's in, at most 10 s)
			preloadBoss(a)
			if ready[a] == false then
				fadeFrame.BackgroundTransparency = 0
				task.spawn(function()
					local w0 = os.clock()
					while ready[a] == false and os.clock() - w0 < 10 do
						task.wait(0.1)
					end
					TweenService:Create(fadeFrame, TweenInfo.new(0.7), { BackgroundTransparency = 1 }):Play()
				end)
			end
		elseif kind == "InviteClosed" then
			if inviteKey == a then
				invite.Visible = false
			end
		elseif kind == "Invite" then
			local bc = Config.Bosses[a]
			if not bc or card.Visible then
				return
			end
			inviteKey, inviteEnds = a, (c or 0) -- (gone at the start: no late joins)
			invImg.Image = bossPhoto(a) or ""
			invText.Text = tostring(b) .. " is fighting the " .. bc.Name .. "!"
			invite.Visible = true
			SoundFX.Play("Notify")
			preloadBoss(a)
		elseif kind == "Rumble" then
			openCard(false)
			shake(1.6, 1.3)
			sfx("Rumble", { "BossRoar", 0.6 })
			TweenService:Create(fadeFrame, TweenInfo.new(1.1), { BackgroundTransparency = 0 }):Play()
			local key = a or lobbyKey
			if key then
				preloadBoss(key)
			end
			task.delay(1.6, function()
				local w0 = os.clock()
				while key and ready[key] == false and os.clock() - w0 < 10 do
					task.wait(0.1)
				end
				TweenService:Create(fadeFrame, TweenInfo.new(0.7), { BackgroundTransparency = 1 }):Play()
			end)
		end
	end)
end)()
