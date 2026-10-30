-- =====================================================================
--  SURVIVE & HATCH! v17 - CLIENT FX  (StarterPlayer > StarterPlayerScripts > ClientFX)
--  Pets in the pens, weather, camera shake, disaster forces on your own
--  character, music.
-- =====================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")
local CollectionService = game:GetService("CollectionService")
local SoundService = game:GetService("SoundService")

local player = Players.LocalPlayer
local hubIsQuiet -- (defined with the music below)
local flungUntil = 0 -- set while a disaster flings you back to the safe zone
local Config = require(ReplicatedStorage:WaitForChild("Config"))
local MutSkin = require(ReplicatedStorage:WaitForChild("MutSkin"))
local PetModels = require(ReplicatedStorage:WaitForChild("PetModels"))
local SoundFX = require(ReplicatedStorage:WaitForChild("SoundFX"))
local Remotes = ReplicatedStorage:WaitForChild("Remotes")
local FxEvent = Remotes:WaitForChild("Fx") :: RemoteEvent
local GameState = ReplicatedStorage:WaitForChild("GameState")
local camera = workspace.CurrentCamera

-- =====================================================================
-- Pet helpers
-- =====================================================================
local petFolder = Instance.new("Folder")
petFolder.Name = "ClientPets"
petFolder.Parent = workspace

local function addAura(model, def)
	if not Config.RarityAtLeast(def.Rarity, "Legendary") then
		return
	end
	local root = model.PrimaryPart
	local p = Instance.new("ParticleEmitter")
	p.Texture = "rbxasset://textures/particles/sparkles_main.dds"
	p.Color = ColorSequence.new(Config.RarityColors[def.Rarity])
	p.LightEmission = 1
	p.Rate = Config.RarityAtLeast(def.Rarity, "Mythic") and 10 or 5
	p.Lifetime = NumberRange.new(0.6, 1.2)
	p.Speed = NumberRange.new(1, 2)
	p.SpreadAngle = Vector2.new(180, 180)
	p.Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.5), NumberSequenceKeypoint.new(1, 0) })
	p.Parent = root
	local l = Instance.new("PointLight")
	l.Color = def.C2
	l.Range = 8
	l.Brightness = 1.5
	l.Parent = root
end

-- (pets no longer follow players around: they live and work in your pen)

-- =====================================================================
-- =====================================================================
-- Weather
-- =====================================================================
local weatherPart = Instance.new("Part")
weatherPart.Name = "WeatherEmitter"
weatherPart.Anchored = true
weatherPart.CanCollide = false
weatherPart.CanQuery = false
weatherPart.CanTouch = false
weatherPart.Transparency = 1
weatherPart.Size = Vector3.new(120, 1, 120)
weatherPart.Parent = workspace

local emitter = Instance.new("ParticleEmitter")
emitter.Enabled = false
emitter.Parent = weatherPart
local emitter2 = Instance.new("ParticleEmitter")
emitter2.Enabled = false
emitter2.Parent = weatherPart

local WEATHER = {
	Rain = {
		Texture = "rbxasset://textures/particles/SquareParticle.png",
		Color = Color3.fromRGB(170, 200, 255),
		Rate = 900,
		Speed = 120,
		Size = 0.12,
		Squash = 3,
		Life = 1.2,
		Transparency = 0.4,
		Sound = "Rain",
	},
	Acid = {
		Texture = "rbxasset://textures/particles/SquareParticle.png",
		Color = Color3.fromRGB(150, 255, 70),
		Rate = 800,
		Speed = 110,
		Size = 0.14,
		Squash = 3,
		Life = 1.2,
		Transparency = 0.3,
		Sound = "Rain",
		Light = 0.6,
	},
	Snow = {
		Texture = "rbxasset://textures/particles/forcefield_glow_main.dds",
		Color = Color3.fromRGB(255, 255, 255),
		Rate = 900,
		Speed = 25,
		Size = 1.3,
		Life = 4,
		Transparency = 0.1,
		Sound = "Wind",
		Drift = Vector3.new(15, 0, 6),
	},
	Sand = {
		Texture = "rbxasset://textures/particles/smoke_main.dds",
		Color = Color3.fromRGB(225, 185, 125),
		Rate = 320,
		Speed = 22,
		Size = 7,
		Life = 3.5,
		Transparency = 0.45,
		Sound = "Wind",
		Drift = Vector3.new(70, -5, 25),
		Second = {
			Texture = "rbxasset://textures/particles/SquareParticle.png",
			Color = Color3.fromRGB(200, 160, 100),
			Rate = 600,
			Speed = 40,
			Size = 0.15,
			Squash = 2,
			Life = 2,
			Transparency = 0.2,
		},
	},
	Dust = {
		Texture = "rbxasset://textures/particles/smoke_main.dds",
		Color = Color3.fromRGB(190, 160, 120),
		Rate = 90,
		Speed = 12,
		Size = 7,
		Life = 4,
		Transparency = 0.6,
	},
	Ash = {
		Texture = "rbxasset://textures/particles/fire_sparks_main.dds",
		Color = Color3.fromRGB(255, 140, 60),
		Rate = 160,
		Speed = 12,
		Size = 0.5,
		Life = 4,
		Transparency = 0.1,
		Light = 1,
		Sound = "Fire",
		Second = {
			Texture = "rbxasset://textures/particles/smoke_main.dds",
			Color = Color3.fromRGB(70, 60, 60),
			Rate = 30,
			Speed = 8,
			Size = 10,
			Life = 5,
			Transparency = 0.6,
		},
	},
	Void = {
		Texture = "rbxasset://textures/particles/sparkles_main.dds",
		Color = Color3.fromRGB(180, 120, 255),
		Rate = 160,
		Speed = 8,
		Size = 0.8,
		Life = 5,
		Transparency = 0.2,
		Light = 1,
	},
}

-- each weather also tints your screen so the storm really feels there
local TINTS = {
	Rain = { TintColor = Color3.fromRGB(215, 225, 245), Brightness = 0, Contrast = 0.05, Saturation = -0.2 },
	Acid = { TintColor = Color3.fromRGB(185, 255, 150), Brightness = -0.05, Contrast = 0.05, Saturation = -0.1 },
	Snow = { TintColor = Color3.fromRGB(225, 238, 255), Brightness = 0.06, Contrast = -0.05, Saturation = -0.35 },
	Sand = { TintColor = Color3.fromRGB(255, 205, 140), Brightness = -0.02, Contrast = -0.12, Saturation = -0.3 },
	Dust = { TintColor = Color3.fromRGB(245, 225, 190), Brightness = 0, Contrast = -0.05, Saturation = -0.15 },
	Ash = { TintColor = Color3.fromRGB(255, 165, 120), Brightness = -0.06, Contrast = 0.1, Saturation = -0.1 },
	Void = { TintColor = Color3.fromRGB(215, 190, 255), Brightness = -0.02, Contrast = 0.12, Saturation = -0.2 },
}
local NO_TINT = { TintColor = Color3.new(1, 1, 1), Brightness = 0, Contrast = 0, Saturation = 0 }
local tint = Instance.new("ColorCorrectionEffect")
tint.Name = "WeatherTint"
tint.Parent = camera

-- phones and tablets get fewer weather particles (keeps the frame rate up)
local UIS_ = game:GetService("UserInputService")
local PARTICLE_QUALITY = (UIS_.TouchEnabled and not UIS_.KeyboardEnabled) and 0.4 or 1
local function configure(e, w)
	e.Texture = w.Texture
	e.Color = ColorSequence.new(w.Color)
	e.Rate = w.Rate * PARTICLE_QUALITY
	e.Speed = NumberRange.new(w.Speed * 0.8, w.Speed * 1.2)
	e.Lifetime = NumberRange.new(w.Life * 0.8, w.Life)
	e.Size = NumberSequence.new(w.Size)
	e.Squash = NumberSequence.new(w.Squash or 0)
	e.Transparency = NumberSequence.new(w.Transparency)
	e.LightEmission = w.Light or 0
	e.EmissionDirection = Enum.NormalId.Bottom
	e.Orientation = w.Squash and Enum.ParticleOrientation.VelocityParallel or Enum.ParticleOrientation.FacingCamera
	e.Acceleration = w.Drift or Vector3.zero
	e.SpreadAngle = Vector2.new(5, 5)
	e.Enabled = true
end

local weatherSound = nil
local currentWeather = "None"
local function setWeather(kind)
	if kind == currentWeather then
		return
	end
	currentWeather = kind
	emitter.Enabled = false
	emitter2.Enabled = false
	if weatherSound then
		SoundFX.StopLoop(weatherSound)
		weatherSound = nil
	end
	TweenService:Create(tint, TweenInfo.new(2.5), TINTS[kind] or NO_TINT):Play()
	local w = WEATHER[kind]
	if not w then
		return
	end
	configure(emitter, w)
	if w.Second then
		configure(emitter2, w.Second)
	end
	if player:GetAttribute("LowGraphics") then
		emitter.Rate = w.Rate * 0.25
		emitter2.Rate = emitter2.Rate * 0.25
	end
	if w.Sound then
		weatherSound = SoundFX.Loop(w.Sound)
	end
end

RunService.RenderStepped:Connect(function()
	if currentWeather ~= "None" then
		weatherPart.CFrame = CFrame.new(camera.CFrame.Position + Vector3.new(0, 28, 0))
	end
end)

-- =====================================================================
-- Camera shake & flash
-- =====================================================================
local shakeUntil, shakePower = 0, 0
RunService:BindToRenderStep("SFE_Shake", Enum.RenderPriority.Camera.Value + 1, function()
	local now = os.clock()
	if now < shakeUntil then
		local fade = math.clamp((shakeUntil - now) / 0.6, 0, 1)
		local p = shakePower * fade
		local x = math.noise(now * 18, 0.3) * p
		local y = math.noise(now * 18, 7.1) * p
		local z = math.noise(now * 18, 13.7) * p * 0.5
		camera.CFrame = camera.CFrame * CFrame.Angles(math.rad(x * 2), math.rad(y * 2), math.rad(z * 2))
			+ Vector3.new(0, y * 0.3, 0)
	end
end)

local flashGui = Instance.new("ScreenGui")
flashGui.Name = "Flash"
flashGui.IgnoreGuiInset = true
flashGui.DisplayOrder = 50
flashGui.ResetOnSpawn = false
flashGui.Parent = player:WaitForChild("PlayerGui")
local flash = Instance.new("Frame")
flash.Size = UDim2.fromScale(1, 1)
flash.BackgroundTransparency = 1
flash.BorderSizePixel = 0
flash.Parent = flashGui

local timedPushes = {} -- wind gusts / black hole pulls sent by the server
local AMBIENT = { Rain = true, Wind = true, Tornado = true, Fire = true, Water = true, Void = true, Rumble = true }
-- leaving a game / the round ending stops every looping disaster sound
local function stopAmbience()
	setWeather("None")
	SoundFX.StopAllLoops()
end
-- caught / dead: cut every disaster sound right away, and ignore new disaster sounds for a moment
local quietUntil = 0
local DISASTER_SFX = {
	Thunder = true,
	Rumble = true,
	Crumble = true,
	Tornado = true,
	Wind = true,
	Rain = true,
	Fire = true,
	Water = true,
	Void = true,
	Explosion = true,
	Splash = true,
	EggCrack = true, -- (the "rock burst" when a guardian/disaster pops - 10 s long)
	IcicleCrack = true,
	AcidHiss = true,
	GeyserBlast = true,
	SporePuff = true,
	WaveCrash = true,
	GlassSmash = true,
	PrismZap = true,
	CandyBounce = true,
	LavaBurst = true,
	Shadow = true,
	SandBlast = true,
	Alert = true, -- (a guardian's "!")
	GuardianNotice = true, -- (its alert sting)
}
local function hush(seconds)
	quietUntil = os.clock() + seconds
	SoundFX.StopAllLoops()
end
player:GetAttributeChangedSignal("CaughtAt"):Connect(function()
	hush(3)
end)
-- survived (the chase ended: you made it back to the safe zone): the disaster's sounds stop too
player:GetAttributeChangedSignal("Chased"):Connect(function()
	if player:GetAttribute("Chased") ~= true then
		hush(3)
	end
end)
local function watchDeath(char)
	local hum = char:WaitForChild("Humanoid", 10)
	if hum then
		hum.Died:Connect(function()
			hush(4)
		end)
	end
end
player.CharacterAdded:Connect(watchDeath)
if player.Character then
	task.spawn(watchDeath, player.Character)
end
player:GetAttributeChangedSignal("Match"):Connect(function()
	if not player:GetAttribute("Match") then
		stopAmbience()
	end
end)
GameState:GetAttributeChangedSignal("Phase"):Connect(function()
	local ph = GameState:GetAttribute("Phase")
	if ph == "Results" or ph == "Lobby" or ph == "Intermission" then
		stopAmbience()
	end
end)

-- no health bar: nobody takes damage here (AlwaysFullHealth on the server)
task.spawn(function()
	for _ = 1, 10 do
		if
			pcall(function()
				game:GetService("StarterGui"):SetCoreGuiEnabled(Enum.CoreGuiType.Health, false)
			end)
		then
			break
		end
		task.wait(1)
	end
end)

-- SUMMON FREEZE: while a guardian summons your disaster you stand still (server sets SummonFrozen)
-- (v3) no more anchoring: an anchored root fights the Humanoid and snaps when released, which made
-- movement glitch after every summon. Instead the move controls switch off, speed/jump go to 0 and
-- turning stops, then everything is handed back exactly as it was.
local frozenSaved = nil
local function getControls()
	local ok, controls = pcall(function()
		return require(player:WaitForChild("PlayerScripts"):WaitForChild("PlayerModule")):GetControls()
	end)
	return ok and controls or nil
end
local function applySummonFreeze()
	local char = player.Character
	local root = char and char:FindFirstChild("HumanoidRootPart")
	local hum = char and char:FindFirstChildOfClass("Humanoid")
	if not (root and hum) then
		return
	end
	root.Anchored = false -- older builds anchored here; make sure it is never left anchored
	local on = player:GetAttribute("SummonFrozen") == true
	local controls = getControls()
	if on then
		if not frozenSaved then
			frozenSaved = {
				Walk = hum.WalkSpeed,
				Jump = hum.UseJumpPower and hum.JumpPower or hum.JumpHeight,
				UseJP = hum.UseJumpPower,
				Rotate = hum.AutoRotate,
			}
		end
		if controls then
			controls:Disable()
		end
		hum:Move(Vector3.zero)
		hum.WalkSpeed = 0
		if hum.UseJumpPower then
			hum.JumpPower = 0
		else
			hum.JumpHeight = 0
		end
		hum.AutoRotate = false
		root.AssemblyLinearVelocity = Vector3.new(0, math.min(root.AssemblyLinearVelocity.Y, 0), 0)
	elseif frozenSaved then
		local sv = frozenSaved
		frozenSaved = nil
		-- the server may have changed WalkSpeed meanwhile (speed upgrades): only restore it if it is still 0
		if hum.WalkSpeed == 0 then
			hum.WalkSpeed = sv.Walk
		end
		if sv.UseJP then
			hum.JumpPower = sv.Jump
		else
			hum.JumpHeight = sv.Jump
		end
		hum.AutoRotate = sv.Rotate
		if controls then
			controls:Enable()
		end
	end
end
player:GetAttributeChangedSignal("SummonFrozen"):Connect(applySummonFreeze)
player.CharacterAdded:Connect(function(char)
	char:WaitForChild("HumanoidRootPart", 5)
	frozenSaved = nil
	local c = getControls()
	if c then
		c:Enable()
	end
	applySummonFreeze()
end)

-- =====================================================================
-- SPAWN CAMERA: the server moves you to your treadmill facing the stages right after you spawn;
-- put the camera behind you so you look down the stages too (not back at the pens)
-- =====================================================================
local function cameraBehind(char)
	local root = char:WaitForChild("HumanoidRootPart", 10)
	if not root then
		return
	end
	local start = root.Position
	local t0 = os.clock()
	-- wait for the server's move (or give up after 2 s)
	while (root.Position - start).Magnitude < 1 and os.clock() - t0 < 2 do
		task.wait(0.05)
	end
	task.wait(0.05)
	local look = root.CFrame.LookVector * Vector3.new(1, 0, 1)
	if look.Magnitude < 0.1 then
		return
	end
	look = look.Unit
	camera.CFrame = CFrame.lookAt(root.Position - look * 14 + Vector3.new(0, 7, 0), root.Position + look * 12)
end
player.CharacterAdded:Connect(cameraBehind)
if player.Character then
	task.spawn(cameraBehind, player.Character)
end

-- =====================================================================
-- UPGRADE SIGNS (pen board + treadmill screen) are clicked, not E-pressed:
-- hover = glowing outline, click / tap = the sign presses in and springs back (only on your screen)
-- =====================================================================
do
	local UIS = game:GetService("UserInputService")
	local SIGNS = { TreadSign = true, UpgradeBoard = true, UnlockSign = true }
	-- (no hover outline any more: the green price button pulses when you can afford it, see ClientUI)
	local busy = {}
	local function press(part)
		if busy[part] then
			return
		end
		busy[part] = true
		SoundFX.Play("Click")
		-- the sign stays put; its green price button squishes (ClientUI reads this, on your screen only)
		part:SetAttribute("PressedAt", os.clock())
		task.wait(0.15)
		busy[part] = nil
	end
	UIS.InputBegan:Connect(function(input, gp)
		if gp then
			return
		end
		local t = input.UserInputType
		if t ~= Enum.UserInputType.MouseButton1 and t ~= Enum.UserInputType.Touch then
			return
		end
		-- what did the click / tap land on?
		local ray = camera:ViewportPointToRay(input.Position.X, input.Position.Y)
		local rp = RaycastParams.new()
		rp.FilterType = Enum.RaycastFilterType.Exclude
		rp.FilterDescendantsInstances = { player.Character :: Instance }
		local hit = workspace:Raycast(ray.Origin, ray.Direction * 60, rp)
		local part = hit and hit.Instance
		if part and SIGNS[part.Name] and part:FindFirstChildOfClass("ClickDetector") then
			task.spawn(press, part)
		end
	end)
	-- HOVER: the sign under your mouse is marked Hovered (on your screen only) - its price button grows (ClientUI)
	local hovered
	UIS.InputChanged:Connect(function(input)
		if input.UserInputType ~= Enum.UserInputType.MouseMovement then
			return
		end
		local ray = camera:ViewportPointToRay(input.Position.X, input.Position.Y)
		local rp = RaycastParams.new()
		rp.FilterType = Enum.RaycastFilterType.Exclude
		rp.FilterDescendantsInstances = { player.Character :: Instance }
		local hit = workspace:Raycast(ray.Origin, ray.Direction * 60, rp)
		local part = hit and hit.Instance
		local now = (part and SIGNS[part.Name] and part:FindFirstChildOfClass("ClickDetector")) and part or nil
		if now ~= hovered then
			if hovered and hovered.Parent then
				hovered:SetAttribute("Hovered", nil)
			end
			hovered = now
			if now then
				now:SetAttribute("Hovered", true)
				SoundFX.Play("Hover")
			end
		end
	end)
end

-- =====================================================================
-- EGG PLACE + EGG HATCH (in the world, everyone nearby sees them)
--   EggPlace: the egg flies from your hands to the spot, lands with a squash + dust puff
--   EggHatch: the egg wobbles harder and harder, glows its pet's rarity colour, cracks,
--             the shell bursts into pieces and the pet pops out with its name over it
-- Built from blocks (built-in sparkle + smoke textures) as bursts: Enabled = false, :Emit(n)
-- =====================================================================
local EggVisual = require(ReplicatedStorage:WaitForChild("EggVisual"))
local fxFolder = Instance.new("Folder")
fxFolder.Name = "EggFX"
fxFolder.Parent = workspace
local SPARKLE = "rbxasset://textures/particles/sparkles_main.dds"
local SMOKE = "rbxasset://textures/particles/smoke_main.dds"

-- one-shot burst at a point: blocks = { {Texture, Color, Count, Size, Life, Speed, Spread, Light, Accel} }
local function burstAt(pos: Vector3, blocks)
	local holder = Instance.new("Part")
	holder.Name = "Burst"
	holder.Anchored, holder.CanCollide, holder.CanQuery, holder.CanTouch = true, false, false, false
	holder.Transparency = 1
	holder.Size = Vector3.new(0.2, 0.2, 0.2)
	holder.CFrame = CFrame.new(pos)
	holder.Parent = fxFolder
	local longest = 0
	for _, bl in ipairs(blocks) do
		local e = Instance.new("ParticleEmitter")
		e.Enabled = false
		e.Texture = bl.Texture
		e.Color = ColorSequence.new(bl.Color)
		e.LightEmission = bl.Light or 0
		e.Lifetime = NumberRange.new(bl.Life * 0.7, bl.Life)
		e.Speed = NumberRange.new(bl.Speed * 0.6, bl.Speed)
		e.SpreadAngle = bl.Spread or Vector2.new(180, 180)
		e.Acceleration = bl.Accel or Vector3.zero
		e.Drag = bl.Drag or 0
		e.Rotation = NumberRange.new(0, 360)
		e.RotSpeed = NumberRange.new(-120, 120)
		-- grow a little, then shrink to nothing (no end pop)
		e.Size = NumberSequence.new({
			NumberSequenceKeypoint.new(0, bl.Size * 0.6),
			NumberSequenceKeypoint.new(0.3, bl.Size),
			NumberSequenceKeypoint.new(1, 0),
		})
		e.Transparency = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 0.1),
			NumberSequenceKeypoint.new(0.7, 0.3),
			NumberSequenceKeypoint.new(1, 1),
		})
		e:SetAttribute("Block", bl.Block or "Burst")
		e:SetAttribute("EmitCount", bl.Count)
		e.Parent = holder
		e:Emit(bl.Count)
		longest = math.max(longest, bl.Life)
	end
	task.delay(longest + 0.2, function()
		holder:Destroy()
	end)
end

local function near(pos: Vector3)
	return (camera.CFrame.Position - pos).Magnitude < 220
end

-- one frame of animation time (0 while paused: set workspace attribute EggFXPause on the client to
-- freeze the place / hatch animations for a phase check)
local function fxDt(): number
	local dt = RunService.RenderStepped:Wait()
	return workspace:GetAttribute("EggFXPause") and 0 or dt
end

local function eggPlace(model: Model?, from: Vector3?)
	if not model then
		return
	end
	local t0 = os.clock()
	while not model.Parent and os.clock() - t0 < 1 do
		task.wait()
	end
	if not model.Parent or not near(model:GetPivot().Position) then
		return
	end
	local final = model:GetPivot()
	local scale0 = model:GetScale()
	from = from or (final.Position + Vector3.new(0, 5, 0))
	-- 1) fly from the hands to the spot in an arc, tumbling forward
	local FLY = 0.38
	local el = 0
	while el < FLY do
		local a = el / FLY
		if not model.Parent then
			return
		end
		local p = from:Lerp(final.Position, a) + Vector3.new(0, 3 * math.sin(a * math.pi), 0)
		model:PivotTo(CFrame.new(p) * final.Rotation * CFrame.Angles(-a * math.pi * 2, 0, 0))
		el += fxDt()
	end
	-- 2) land: dust puff + a few sparkles, then squash, bounce and wobble to rest
	local owner = model:GetAttribute("Owner") or (model.Parent and model.Parent:GetAttribute("Owner"))
	if owner == nil or owner == player.UserId then -- (other players' eggs land silently)
		SoundFX.Play("EggTap", 0.9)
	end
	burstAt(final.Position + Vector3.new(0, 0.3, 0), {
		{
			Block = "Smoke",
			Texture = SMOKE,
			Color = Color3.fromRGB(235, 205, 160),
			Count = 10,
			Size = 1.6,
			Life = 0.55,
			Speed = 7,
			Spread = Vector2.new(5, 180),
			Drag = 5,
		},
		{
			Block = "Spark",
			Texture = SPARKLE,
			Color = Color3.fromRGB(255, 250, 200),
			Count = 6,
			Size = 0.9,
			Life = 0.5,
			Speed = 6,
			Light = 1,
			Accel = Vector3.new(0, -10, 0),
		},
	})
	local LAND = 0.55
	el = 0
	while el < LAND do
		local a = el / LAND
		if not model.Parent then
			return
		end
		local decay = 1 - a
		local hop = math.abs(math.sin(a * math.pi * 2)) * 0.7 * decay * decay
		local tilt = math.sin(a * 22) * 0.22 * decay
		model:PivotTo(final * CFrame.new(0, hop, 0) * CFrame.Angles(0, 0, tilt))
		pcall(function()
			model:ScaleTo(scale0 * (1 - math.sin(a * math.pi * 3) * 0.14 * decay))
		end)
		el += fxDt()
	end
	if model.Parent then
		pcall(function()
			model:ScaleTo(scale0)
		end)
		model:PivotTo(final)
	end
end

local function hatchLabel(parent: Instance, text: string, size: number, color: Color3, y: number)
	local l = Instance.new("TextLabel")
	l.BackgroundTransparency = 1
	l.Size = UDim2.new(1, 0, 0, size + 6)
	l.Position = UDim2.fromOffset(0, y)
	l.FontFace = Font.new("rbxasset://fonts/families/FredokaOne.json")
	l.TextSize = size
	l.TextColor3 = color
	l.Text = text
	local st = Instance.new("UIStroke")
	st.Thickness = math.max(2, size * 0.1)
	st.Parent = l
	l.Parent = parent
	return l
end

-- ONE pet sizer for the pen AND the hatch reveal (owner: "the preview came out very big but when i got it it was
-- small it should match"): scale the built model to the real height its KG + rarity ask for (models aren't all built
-- the same height - a rhino is ~7 studs at scale 1), then, if its body would reach past 55% of the pen's narrow side,
-- squeeze it SOFTLY to fit (a heavier giant always stays a bit bigger). Returns the scale multiplier and its reach.
local function fitPet(m: Model, def, kg: number, area: BasePart?): (number, number)
	local mult = 1
	local _, ext = m:GetBoundingBox()
	if ext.Y > 0.1 then
		local k = Config.PetHeight(kg, def.Rarity) / ext.Y
		pcall(function()
			m:ScaleTo(m:GetScale() * k)
		end)
		mult *= k
	end
	-- (how far its body reaches out sideways, whichever way it faces)
	local pv = m:GetPivot()
	local reach = 0
	for _, part in ipairs(m:GetDescendants()) do
		local nm = part.Name
		if
			part:IsA("BasePart")
			and part.Transparency < 1
			and nm ~= "Aura"
			and string.sub(nm, 1, 4) ~= "Glow"
			and nm ~= "StudGlow"
		then
			local cf, h = pv:ToObjectSpace(part.CFrame), part.Size / 2
			for _, sx in ipairs({ -1, 1 }) do
				for _, sz in ipairs({ -1, 1 }) do
					local w = cf * Vector3.new(h.X * sx, 0, h.Z * sz)
					reach = math.max(reach, Vector2.new(w.X, w.Z).Magnitude)
				end
			end
		end
	end
	if area then
		-- GIANT PETS (88-wide pens): past 55% of the pen's narrow side from its centre = shrunk just enough to fit
		-- (45% squashed 10M and 60M kg giants to the same size; ^0.75 keeps most of a giant's size - owner, "make pet
		-- size more dont top it out" - and the biggest hang a few studs over the fence, like long tails do)
		local cap = 0.55 * math.min(area.Size.X, area.Size.Z)
		if reach > cap then
			local k = cap * (reach / cap) ^ 0.75 / reach
			pcall(function()
				m:ScaleTo(m:GetScale() * k)
			end)
			mult *= k
			reach *= k
		end
	end
	return mult, reach
end
-- your own pen's roam area (the reveal sizes a hatched pet the way your pen will)
local function myPenArea(): BasePart?
	local hub = workspace:FindFirstChild("Hub")
	local pens = hub and hub:FindFirstChild("Pens")
	for _, pen in ipairs(pens and pens:GetChildren() or {}) do
		if pen:GetAttribute("Owner") == player.UserId then
			local a = pen:FindFirstChild("RoamArea", true)
			return a and a:IsA("BasePart") and a or nil
		end
	end
	return nil
end

local function eggHatch(info)
	if type(info) ~= "table" or typeof(info.CF) ~= "CFrame" then
		return
	end
	local cf: CFrame = info.CF
	if not near(cf.Position) then
		return
	end
	local def = Config.GetPetDef(info.Pet)
	-- (owner: "when hatching pets the pet is white like the color isn't loading fast enough": its textures were only
	-- fetched when the pet popped out - fetch them NOW, during the ~2 s of wobble + crack, so it comes out in colour)
	task.spawn(function()
		local p3 = ReplicatedStorage:FindFirstChild("V17Assets")
		p3 = p3 and p3:FindFirstChild("Pets3D")
		local tmpl = p3 and info.Pet and p3:FindFirstChild("Pet_" .. string.gsub(info.Pet, " ", ""))
		if tmpl then
			pcall(function()
				game:GetService("ContentProvider"):PreloadAsync(tmpl:GetDescendants())
			end)
		end
	end)
	local rar = def and def.Rarity or "Common"
	local rc = Config.RarityColors[rar] or Color3.new(1, 1, 1)
	local best = Config.RarityOrder[rar] or 1
	local base, spots = EggVisual.Colors(info.Egg)
	local mine = info.Owner == player.UserId
	-- the egg (the server already removed its own copy)
	local egg = EggVisual.Build(info.Egg, info.Size or "Small")
	if info.Scale then
		pcall(function()
			egg:ScaleTo(info.Scale)
		end)
	end
	egg:PivotTo(cf)
	egg.Parent = fxFolder
	local glowPart = egg.PrimaryPart or egg:FindFirstChildWhichIsA("BasePart", true)
	local light = Instance.new("PointLight")
	light.Color = rc
	light.Range = 10
	light.Brightness = 0
	light.Parent = glowPart
	local scale0 = egg:GetScale()
	-- 1) wobble: faster and harder, light builds up in the pet's rarity colour
	local SHAKE = 1.5
	local el, taps = 0, 0
	while el < SHAKE do
		local t = el
		local k = t / SHAKE
		local amp = 0.05 + k * k * 0.38
		egg:PivotTo(
			cf
				* CFrame.new(0, math.abs(math.sin(t * 7)) * k * 0.3, 0)
				* CFrame.Angles(0, 0, math.sin(t * (10 + k * 24)) * amp)
		)
		light.Brightness = k * 3
		if t > taps * (0.4 - k * 0.22) then
			taps += 1
			if mine then
				SoundFX.Play("HatchTap", 0.9 + math.min(taps, 12) * 0.05) -- (each knock a little higher: it builds)
			end
		end
		el += fxDt()
	end
	-- 2) crack: a violent shiver and swell (only the egg's owner hears its hatch sounds)
	if mine then
		SoundFX.Play("HatchCrack")
	end
	el = 0
	while el < 0.25 do
		local a = el / 0.25
		egg:PivotTo(cf * CFrame.Angles(math.random() * 0.16 - 0.08, 0, math.random() * 0.3 - 0.15))
		pcall(function()
			egg:ScaleTo(scale0 * (1 + a * 0.2))
		end)
		el += fxDt()
	end
	-- 3) break: the shell bursts into pieces, a flash in the rarity colour
	local ecf, ext = egg:GetBoundingBox()
	egg:Destroy()
	local centre = ecf.Position
	local rng = Random.new()
	local shards = {}
	for i = 1, 12 do
		local sh = Instance.new("Part")
		sh.Name = "Shell"
		local w = ext.X * rng:NextNumber(0.18, 0.3)
		sh.Size = Vector3.new(w, w * rng:NextNumber(0.25, 0.45), w * rng:NextNumber(0.7, 1))
		sh.Color = (i % 3 == 0) and spots or base
		sh.Material = Enum.Material.SmoothPlastic
		sh.CanQuery, sh.CanTouch = false, false
		sh.CanCollide = true
		sh.Massless = true
		local dir = Vector3.new(rng:NextNumber(-1, 1), 0, rng:NextNumber(-1, 1)).Unit
		sh.CFrame = CFrame.new(centre + dir * ext.X * 0.3 + Vector3.new(0, rng:NextNumber(-0.3, 0.6) * ext.Y, 0))
			* CFrame.Angles(rng:NextNumber(0, 6), rng:NextNumber(0, 6), rng:NextNumber(0, 6))
		sh.Parent = fxFolder
		sh.AssemblyLinearVelocity = dir * rng:NextNumber(10, 18) + Vector3.new(0, rng:NextNumber(16, 26), 0)
		sh.AssemblyAngularVelocity =
			Vector3.new(rng:NextNumber(-12, 12), rng:NextNumber(-12, 12), rng:NextNumber(-12, 12))
		table.insert(shards, sh)
	end
	task.delay(1.1, function()
		for f = 1, 10 do
			for _, sh in ipairs(shards) do
				sh.Transparency = f / 10
			end
			task.wait(0.04)
		end
		for _, sh in ipairs(shards) do
			sh:Destroy()
		end
	end)
	burstAt(centre, {
		{
			Block = "Burst",
			Texture = SPARKLE,
			Color = Color3.new(1, 1, 1),
			Count = 1,
			Size = ext.Y * 2.6,
			Life = 0.3,
			Speed = 0,
			Light = 1,
		},
		{
			Block = "Spark",
			Texture = SPARKLE,
			Color = rc,
			Count = best >= 4 and 40 or 24,
			Size = 1.1,
			Life = 0.8,
			Speed = 16,
			Light = 1,
			Drag = 3,
			Accel = Vector3.new(0, -12, 0),
		},
		{
			Block = "Smoke",
			Texture = SMOKE,
			Color = base:Lerp(Color3.new(1, 1, 1), 0.5),
			Count = 8,
			Size = 2.4,
			Life = 0.6,
			Speed = 6,
			Drag = 4,
		},
	})
	if mine then
		-- POP, then the jingle grows with the rarity: chime / arpeggio / fanfare / choir + boom
		SoundFX.Play("HatchPop")
		local tier = best >= 7 and 4 or best >= 5 and 3 or best >= 3 and 2 or 1
		task.delay(0.12, function()
			SoundFX.Play("HatchFanfare" .. tier)
		end)
	end
	if not def then
		return
	end
	-- 4) the pet pops out: grows from nothing with an overshoot, hops up and spins once, then bobs
	local kg = tonumber(info.Info and info.Info.KG) or 1
	local full = Config.PetDisplayScale(kg, rar)
	local pet = PetModels.Build(def, full)
	full *= (fitPet(pet, def, kg, myPenArea())) -- (the same size it'll be in your pen)
	for _, d in ipairs(pet:GetDescendants()) do
		if d:IsA("BasePart") then
			d.Anchored, d.CanCollide, d.CanQuery, d.CanTouch = true, false, false, false
		end
	end
	local pcf, psize = pet:GetBoundingBox()
	local footOffset = pet:GetPivot().Position.Y - (pcf.Position.Y - psize.Y / 2)
	local ground = cf.Position.Y
	local face =
		CFrame.lookAt(cf.Position, Vector3.new(camera.CFrame.Position.X, cf.Position.Y, camera.CFrame.Position.Z))
	local function petAt(lift: number, yaw: number)
		pet:PivotTo(
			CFrame.new(cf.Position.X, ground + footOffset + lift, cf.Position.Z)
				* face.Rotation
				* CFrame.Angles(0, yaw, 0)
		)
	end
	pcall(function()
		pet:ScaleTo(full * 0.05)
	end)
	footOffset *= 0.05
	petAt(0, 0)
	pet.Parent = fxFolder
	if def.Kind == "Dragon" then
		addAura(pet, def)
	end
	-- name + rarity over its head (your own pet also shows its weight and cash)
	local bb = Instance.new("BillboardGui")
	bb.Size = UDim2.fromOffset(240, mine and 92 or 64)
	-- it sits inside the pet, so pet:ScaleTo scales this offset too: set it for the current (tiny) size
	bb.StudsOffsetWorldSpace = Vector3.new(0, (psize.Y * 0.75 + 2) * 0.05, 0) -- (Root is mid-body)
	bb.LightInfluence = 0
	bb.MaxDistance = 120 * 0.05 -- scaled up with the pet too
	bb.Adornee = pet.PrimaryPart or pet:FindFirstChildWhichIsA("BasePart", true)
	local mut = info.Info and info.Info.Mut
	local mi = mut and mut ~= "" and Config.MutInfo(mut) or nil
	hatchLabel(bb, (mi and (mi.Name .. " ") or "") .. def.Name, 28, Color3.new(1, 1, 1), 0)
	hatchLabel(bb, string.upper(rar), 22, rc, 32)
	if mine then
		hatchLabel(
			bb,
			(info.Info.Gender == "F" and "♀ " or "♂ ")
				.. string.format("%.1f", kg)
				.. " kg  •  $"
				.. Config.Format(Config.PetIncomeKG(def, 1, mut, kg, info.Info.Power))
				.. "/s",
			18,
			rc:Lerp(Color3.new(1, 1, 1), 0.4),
			60
		)
	end
	local bbScale = Instance.new("UIScale")
	bbScale.Scale = 0
	bbScale.Parent = bb
	bb.Parent = bb.Adornee -- (a BillboardGui only draws inside a part or PlayerGui, not a folder)
	TweenService:Create(bbScale, TweenInfo.new(0.35, Enum.EasingStyle.Back), { Scale = 1 }):Play()
	local POP, HOLD = 0.55, best >= 4 and 2.6 or 1.9
	el = 0
	local curScale = 0.05
	while el < POP + HOLD do
		local t = el
		local want, lift, yaw
		if t < POP then
			local g = t / POP
			want = math.max(0.05, g * (1 + math.sin(g * math.pi) * 0.25))
			lift = math.sin(g * math.pi) * 3
			yaw = g * math.pi * 2
		else
			local h = t - POP
			want = 1
			lift = math.abs(math.sin(h * 3)) * 0.4
			yaw = math.sin(h * 1.8) * 0.4
		end
		if math.abs(want - curScale) > 1e-3 then
			pcall(function()
				pet:ScaleTo(full * want)
			end)
			footOffset *= want / curScale
			curScale = want
		end
		petAt(lift, yaw)
		el += fxDt()
	end
	-- 5) it shrinks away (it walks into your pen with the other pets right after)
	TweenService:Create(bbScale, TweenInfo.new(0.2), { Scale = 0 }):Play()
	el = 0
	while el < 0.25 do
		local a = 1 - el / 0.25
		local want = math.max(0.05, a)
		pcall(function()
			pet:ScaleTo(full * want)
		end)
		footOffset *= want / curScale
		curScale = want
		petAt(0, 0)
		el += fxDt()
	end
	pet:Destroy()
	bb:Destroy()
end

-- after the server places you (joining / respawning at your pen): camera straight behind you
FxEvent.OnClientEvent:Connect(function(kind)
	if kind ~= "CamBehind" then
		return
	end
	local cam = workspace.CurrentCamera
	local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
	if not root or player:GetAttribute("SpottedCam") then
		return
	end
	local dist = math.clamp((cam.CFrame.Position - cam.Focus.Position).Magnitude, 10, 20)
	local look = root.CFrame.LookVector
	local eye = root.Position - look * dist + Vector3.new(0, dist * 0.45, 0)
	cam.CFrame = CFrame.lookAt(eye, root.Position + Vector3.new(0, 1.5, 0))
end)

-- BAT SWING (GameServer > Bat): someone swung their bat - this screen draws it. The right arm winds back,
-- sweeps flat across the front and follows through; the bat tilts flat in the hand for the hit.
-- (the arm is turned on top of the animation every frame: the new avatar joints can't be posed by the server)
do
	-- per swing style: seconds, shoulder turn (degrees x, y, z), weapon tilt in the hand (degrees), hip twist
	-- (shoulder: +x raises the arm, -y swings it out to the right, +y across to the left)
	local STYLES = {
		Bat = { -- a flat sweep across the front
			{ 0, Vector3.zero, 0, 0 },
			{ 0.12, Vector3.new(25, -80, 0), 35, -25 }, -- wind up: back over the shoulder
			{ 0.23, Vector3.new(10, 65, 0), 85, 30 }, -- SWING: flat across the front
			{ 0.32, Vector3.new(0, 110, -10), 95, 40 }, -- follow through
			{ 0.52, Vector3.zero, 0, 0 }, -- back to holding it
		},
		Chop = { -- hammer / axe: raised high over the head, slammed straight down
			{ 0, Vector3.zero, 0, 0 },
			{ 0.2, Vector3.new(100, -10, 0), -5, -10 }, -- arm straight up, the head back over your head
			{ 0.32, Vector3.new(-40, 12, 0), 60, 12 }, -- SLAM down in front
			{ 0.44, Vector3.new(-45, 14, 0), 66, 12 }, -- (a beat at the bottom: it's heavy)
			{ 0.62, Vector3.zero, 0, 0 },
		},
		Slash = { -- sword: a quick diagonal cut, high right to low left
			{ 0, Vector3.zero, 0, 0 },
			{ 0.1, Vector3.new(85, -55, 0), 15, -20 }, -- raised up and out to the right
			{ 0.2, Vector3.new(-20, 60, 0), 75, 25 }, -- CUT across and down
			{ 0.28, Vector3.new(-28, 78, 0), 82, 28 }, -- follow through
			{ 0.46, Vector3.zero, 0, 0 },
		},
		Reap = { -- scythe: wound far back, then one huge wide sweep all the way round
			{ 0, Vector3.zero, 0, 0 },
			{ 0.2, Vector3.new(15, -120, 0), 70, -45 }, -- far back behind you
			{ 0.42, Vector3.new(5, 115, 0), 100, 50 }, -- SWEEP
			{ 0.52, Vector3.new(0, 135, 0), 105, 55 }, -- carried on round
			{ 0.74, Vector3.zero, 0, 0 },
		},
		-- WEAPON SPECIALS (boss fights, every 4th swing - Config.WeaponSpecials): each weapon's own move.
		-- (times line up with Config.WeaponSpecials Dur / HitAt: the hit lands on the big frame)
		Sp_Bat = { -- HOME RUN: wound way back, a beat, then the biggest swing of your life
			{ 0, Vector3.zero, 0, 0 },
			{ 0.3, Vector3.new(30, -120, 0), 40, -60 },
			{ 0.44, Vector3.new(34, -128, 0), 42, -64 }, -- (the held breath)
			{ 0.55, Vector3.new(15, 90, 0), 90, 55 }, -- CRACK
			{ 0.72, Vector3.new(10, 145, -15), 100, 72 },
			{ 0.95, Vector3.zero, 0, 0 },
		},
		Sp_NailBat = { -- NAIL FRENZY: three wild back-and-forth whacks
			{ 0, Vector3.zero, 0, 0 },
			{ 0.1, Vector3.new(25, -70, 0), 35, -22 },
			{ 0.2, Vector3.new(10, 62, 0), 85, 26 },
			{ 0.32, Vector3.new(30, -62, 0), 40, -22 },
			{ 0.44, Vector3.new(10, 62, 0), 85, 26 },
			{ 0.56, Vector3.new(30, -62, 0), 40, -22 },
			{ 0.68, Vector3.new(10, 70, 0), 88, 30 },
			{ 0.95, Vector3.zero, 0, 0 },
		},
		Sp_SteelBat = { -- STEEL SLAM: straight up over your head, then smashed down like a hammer
			{ 0, Vector3.zero, 0, 0 },
			{ 0.3, Vector3.new(140, -5, 0), -20, -6 },
			{ 0.44, Vector3.new(148, -5, 0), -28, -6 },
			{ 0.55, Vector3.new(-50, 10, 0), 70, 10 },
			{ 0.76, Vector3.new(-52, 10, 0), 72, 10 },
			{ 1.0, Vector3.zero, 0, 0 },
		},
		Sp_IceHammer = { -- DEEP FREEZE: a big round-the-side wind-up into an overhead ground-shaking slam
			{ 0, Vector3.zero, 0, 0 },
			{ 0.25, Vector3.new(60, -95, 0), 20, -70 },
			{ 0.47, Vector3.new(155, 0, 0), -32, 0 },
			{ 0.65, Vector3.new(-55, 10, 0), 75, 15 },
			{ 0.88, Vector3.new(-56, 10, 0), 76, 15 },
			{ 1.1, Vector3.zero, 0, 0 },
		},
		Sp_LavaSword = { -- MAGMA SPIN: two huge whirling sweeps, the whole body twisting with them
			{ 0, Vector3.zero, 0, 0 },
			{ 0.15, Vector3.new(80, -100, 0), 20, -80 },
			{ 0.3, Vector3.new(20, 100, 0), 80, 85 },
			{ 0.45, Vector3.new(15, -95, 0), 70, -85 },
			{ 0.62, Vector3.new(15, 112, 0), 80, 88 },
			{ 0.95, Vector3.zero, 0, 0 },
		},
		Sp_StormAxe = { -- THUNDER STRIKE: the axe raised to the sky to call the lightning ... then slammed down
			{ 0, Vector3.zero, 0, 0 },
			{ 0.3, Vector3.new(172, 0, 0), -10, 0 },
			{ 0.56, Vector3.new(175, 0, 0), -12, 0 },
			{ 0.7, Vector3.new(-45, 12, 0), 65, 12 },
			{ 0.92, Vector3.new(-48, 12, 0), 68, 12 },
			{ 1.15, Vector3.zero, 0, 0 },
		},
		Sp_CosmicBlade = { -- STAR BEAM: drawn back, then thrust straight out - the beam fires off the tip
			{ 0, Vector3.zero, 0, 0 },
			{ 0.2, Vector3.new(30, -40, 0), 60, -30 },
			{ 0.33, Vector3.new(30, -46, 0), 60, -34 },
			{ 0.42, Vector3.new(90, 8, 0), 90, 22 },
			{ 0.66, Vector3.new(90, 8, 0), 90, 22 },
			{ 0.9, Vector3.zero, 0, 0 },
		},
		Sp_VoidScythe = { -- VOID REAPER: held high, then the widest double sweep - out and all the way round
			{ 0, Vector3.zero, 0, 0 },
			{ 0.3, Vector3.new(150, -30, 0), 40, -30 },
			{ 0.56, Vector3.new(15, -132, 0), 70, -78 },
			{ 0.85, Vector3.new(5, 125, 0), 100, 78 },
			{ 1.02, Vector3.new(0, 150, 0), 105, 88 },
			{ 1.35, Vector3.zero, 0, 0 },
		},
		Drink = { -- potion (GameServer > Potions): bottle up to the mouth, tipped back, glug, back down
			{ 0, Vector3.zero, 0, 0 },
			-- (ON TOP of the tool-hold pose, which already holds the arm out in front: a small lift brings the
			-- hand in front of the chin, the bottle tips so its neck points at the mouth. A big lift went
			-- through the head)
			{ 0.3, Vector3.new(20, 30, 0), -50, 0 }, -- bottle up in front of the chin
			{ 0.5, Vector3.new(25, 32, 0), -80, 0 }, -- at the mouth, tipped in
			{ 0.95, Vector3.new(25, 32, 0), -80, 0 }, -- (glug)
			{ 1.25, Vector3.zero, 0, 0 },
		},
	}
	local live = {} -- [character] = stop()
	local function poseAt(keys, t)
		for i = 1, #keys - 1 do
			local k0, k1 = keys[i], keys[i + 1]
			if t <= k1[1] then
				local u = (t - k0[1]) / (k1[1] - k0[1])
				u = u * u * (3 - 2 * u) -- (smooth in + out)
				return k0[2]:Lerp(k1[2], u), k0[3] + (k1[3] - k0[3]) * u, k0[4] + (k1[4] - k0[4]) * u
			end
		end
		return nil
	end
	FxEvent.OnClientEvent:Connect(function(kind, who, style)
		if kind ~= "BatSwing" or typeof(who) ~= "Instance" then
			return
		end
		local keys = STYLES[style or "Bat"] or STYLES.Bat
		local char = who.Character
		local joint = char
			and (char:FindFirstChild("RightShoulder", true) or char:FindFirstChild("Right Shoulder", true))
		if not joint or not (joint:IsA("Motor6D") or joint:IsA("AnimationConstraint")) then
			return
		end
		if live[char] then
			live[char]()
		end
		local waist = char:FindFirstChild("Waist", true)
		waist = waist and (waist:IsA("Motor6D") or waist:IsA("AnimationConstraint")) and waist or nil
		local grip = char:FindFirstChild("RightGrip", true)
		grip = grip and grip:IsA("JointInstance") and grip or nil
		local baseC1 = grip and grip.C1
		local t0 = os.clock()
		local conn
		local tool = char:FindFirstChild("Bat")
		local trail = tool and tool:FindFirstChild("SwingTrail", true)
		if trail then
			trail.Enabled = true -- (the coloured streak: only while swinging)
		end
		local function stop()
			conn:Disconnect()
			if trail and trail.Parent then
				trail.Enabled = false
			end
			if grip and grip.Parent then
				grip.C1 = baseC1
			end
			live[char] = nil
		end
		conn = RunService.PreSimulation:Connect(function()
			local el = os.clock() - t0
			local freeze = RunService:IsStudio() and who:GetAttribute("SH_SwingFreeze") -- (Studio: hold one moment)
			if type(freeze) == "number" then
				el = freeze
			end
			local arm, tilt, twist = poseAt(keys, el)
			if not arm or not joint.Parent then
				stop()
				return
			end
			joint.Transform = CFrame.Angles(math.rad(arm.X), math.rad(arm.Y), math.rad(arm.Z)) * joint.Transform
			if waist and waist.Parent then
				waist.Transform = CFrame.Angles(0, math.rad(twist), 0) * waist.Transform
			end
			if grip and grip.Parent then
				grip.C1 = baseC1 * CFrame.Angles(math.rad(tilt), 0, 0)
				-- DRINK: the bottle is placed by the HEAD, not the hand - it glides to just in front of the mouth,
				-- tipped so its neck points in (tilting it round the hand pushed it through / behind the head)
				local head = style == "Drink" and char:FindFirstChild("Head")
				local hand = grip.Part0
				if head and hand then
					local amt = math.clamp(-tilt / 80, 0, 1) -- (how far into the drink: 0 = held, 1 = drinking)
					local held = hand.CFrame * grip.C0 * baseC1:Inverse()
					local tip = head.CFrame * Vector3.new(0, -0.3, -0.75) -- the mouth, just in front of the face
					-- (past flat: the bottom higher than the neck, like really drinking)
					local tipped = head.CFrame.Rotation * CFrame.Angles(math.rad(95 + 45 * amt), 0, 0)
					local mouth = CFrame.new(tip - tipped.UpVector * 1.45) * tipped -- (the neck tip is ~1.45 up)
					local want = held:Lerp(mouth, amt)
					grip.C1 = want:Inverse() * (hand.CFrame * grip.C0)
				end
			end
		end)
		live[char] = stop
	end)
end

-- LOW GRAPHICS (Settings > ⚡ Low Graphics, or the box under the menu): for weak phones / laptops.
-- Shadows + post effects + clouds off, every particle effect at a quarter (new ones too), no light shadows.
-- Turning it off puts everything back exactly as it was.
do
	local Lighting = game:GetService("Lighting")
	local saved = {} -- [instance] = { prop = original value }
	local function set(inst, prop, value)
		saved[inst] = saved[inst] or {}
		if saved[inst][prop] == nil then
			saved[inst][prop] = inst[prop]
		end
		inst[prop] = value
	end
	local function lowOne(d)
		if d:IsA("ParticleEmitter") then
			set(d, "Rate", (saved[d] and saved[d].Rate or d.Rate) * 0.25)
		elseif d:IsA("Light") then
			set(d, "Shadows", false)
		end
	end
	local addConn
	local function apply(on)
		if on then
			set(Lighting, "GlobalShadows", false)
			for _, e in ipairs(Lighting:GetChildren()) do
				if e:IsA("PostEffect") then
					set(e, "Enabled", false)
				end
			end
			local clouds = workspace.Terrain:FindFirstChildOfClass("Clouds")
			if clouds then
				set(clouds, "Enabled", false)
			end
			for _, d in ipairs(workspace:GetDescendants()) do
				lowOne(d)
			end
			addConn = addConn
				or workspace.DescendantAdded:Connect(function(d)
					task.defer(lowOne, d) -- (after its own script has set it up)
				end)
		else
			if addConn then
				addConn:Disconnect()
				addConn = nil
			end
			for inst, props in pairs(saved) do
				if inst.Parent then
					for prop, v in pairs(props) do
						pcall(function()
							inst[prop] = v
						end)
					end
				end
			end
			saved = {}
		end
	end
	local was = false
	local function check()
		local on = player:GetAttribute("LowGraphics") == true
		if on ~= was then
			was = on
			apply(on)
		end
	end
	player:GetAttributeChangedSignal("LowGraphics"):Connect(check)
	check()
end

-- TREADMILL LOOKS: download every level's mesh + texture in the background when you join, so a level-up
-- shows the new machine in full colour straight away (it used to flash plain grey while its texture loaded)
task.spawn(function()
	local ok, Looks = pcall(require, ReplicatedStorage:WaitForChild("TreadmillLooks", 30))
	if not ok or type(Looks) ~= "table" then
		return
	end
	local list = {}
	for _, L in pairs(Looks) do
		-- (a SpecialMesh, not the bare id string: a string is fetched as an IMAGE - "Asset type does not match
		-- requested type" for every mesh in the output - and the mesh wasn't actually preloaded)
		local sm = Instance.new("SpecialMesh")
		sm.MeshType = Enum.MeshType.FileMesh
		sm.MeshId = L.MeshId or ""
		sm.TextureId = L.TextureID or ""
		table.insert(list, sm)
	end
	task.wait(5) -- (after the important stuff on screen has loaded)
	pcall(function()
		game:GetService("ContentProvider"):PreloadAsync(list)
	end)
end)

-- PRELOAD THE 3D MODELS (owner: "why is it not loading same with the pets like its not pre loaded"): Roblox only
-- downloads a mesh / texture the first time it's drawn, so pets, eggs and the disaster emergence sites popped in
-- blank. Fetch them in the background, most-needed first - eggs + emergence sites right away (small, seen all the
-- time), then the pets in the pens round you and your stage's egg, then everything else in small batches (phones:
-- never one huge download)
task.spawn(function()
	local CP = game:GetService("ContentProvider")
	local assets = ReplicatedStorage:WaitForChild("V17Assets", 30)
	if not assets then
		return
	end
	local done = {}
	local function load(list)
		local todo = {}
		for _, inst in ipairs(list) do
			if inst and not done[inst] then
				done[inst] = true
				table.insert(todo, inst)
			end
		end
		if #todo > 0 then
			pcall(function()
				CP:PreloadAsync(todo)
			end)
		end
	end
	task.wait(3) -- (after the first screen has loaded)
	for _, folder in ipairs({ "Eggs3D", "EmergeSites" }) do
		local f = assets:FindFirstChild(folder)
		if f then
			load(f:GetChildren())
		end
	end
	local p3 = assets:WaitForChild("Pets3D", 30)
	if not p3 then
		return
	end
	local function petModel(name)
		return p3:FindFirstChild("Pet_" .. string.gsub(name, " ", ""))
	end
	-- the pets you can see in the pens
	local near = {}
	local pens = workspace:FindFirstChild("PenPets")
	if pens then
		for _, m in ipairs(pens:GetDescendants()) do
			if m:IsA("Model") and m:FindFirstChild("Body") then
				table.insert(near, petModel(m.Name))
			end
		end
	end
	load(near)
	-- the pets of the egg in the stage you're standing in (and the next one)
	local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
	local st = root and Config.StageAt and Config.StageAt(root.Position.Z)
	local eggPets = {}
	for _, s in ipairs(Config.Stages) do
		if not st or s.Index == st.Index or s.Index == st.Index + 1 then
			local egg = Config.Eggs[s.Egg]
			for _, def in ipairs(egg and egg.Pets or {}) do
				table.insert(eggPets, petModel(def.Name))
			end
		end
	end
	load(eggPets)
	-- everything else, a few at a time
	local rest = p3:GetChildren()
	for i = 1, #rest, 6 do
		local batch = {}
		for k = i, math.min(i + 5, #rest) do
			table.insert(batch, rest[k])
		end
		load(batch)
		task.wait(0.4)
	end
end)

-- TAP YOUR EGG (GameServer > PenEggs): the egg wiggles and "-2s" pops out, so you can see each tap worked
local eggWiggles = setmetatable({}, { __mode = "k" })
FxEvent.OnClientEvent:Connect(function(kind, model, cut)
	if kind ~= "EggTapFx" or typeof(model) ~= "Instance" or not model.Parent then
		return
	end
	local egg = model:FindFirstChild("Egg")
	local anchor = model:FindFirstChild("EggAnchor")
	if egg and egg:IsA("Model") then
		-- (fast taps used to grab the egg's pose MID-wiggle as its rest pose, so it tipped further each tap
		-- until it sank into the floor: one wiggle per egg, from its true rest pose; a new tap restarts it)
		local w = eggWiggles[egg]
		if w then
			w.T0 = os.clock()
		else
			w = { Base = egg:GetPivot(), T0 = os.clock() }
			eggWiggles[egg] = w
			local conn
			conn = RunService.RenderStepped:Connect(function()
				local k = (os.clock() - w.T0) / 0.25
				if k >= 1 or not egg.Parent then
					conn:Disconnect()
					eggWiggles[egg] = nil
					if egg.Parent then
						egg:PivotTo(w.Base)
					end
					return
				end
				egg:PivotTo(w.Base * CFrame.Angles(0, 0, math.sin(k * math.pi * 4) * 0.18 * (1 - k)))
			end)
		end
	end
	if anchor and anchor:IsA("BasePart") then
		local bb = Instance.new("BillboardGui")
		bb.Size = UDim2.fromOffset(110, 46)
		bb.AlwaysOnTop = true
		bb.LightInfluence = 0
		bb.StudsOffsetWorldSpace = Vector3.new(math.random(-10, 10) / 10, anchor.Size.Y / 2, 0)
		bb.Adornee = anchor
		local l = Instance.new("TextLabel")
		l.Size = UDim2.fromScale(1, 1)
		l.BackgroundTransparency = 1
		l.Font = Enum.Font.FredokaOne
		l.TextScaled = true
		l.Text = "-" .. tostring(cut or 2) .. "s ⚡"
		l.TextColor3 = Color3.fromRGB(255, 225, 70)
		local st = Instance.new("UIStroke")
		st.Thickness = 3
		st.Parent = l
		l.Parent = bb
		bb.Parent = anchor
		local ti = TweenInfo.new(0.8, Enum.EasingStyle.Quad, Enum.EasingDirection.Out)
		TweenService:Create(bb, ti, { StudsOffsetWorldSpace = bb.StudsOffsetWorldSpace + Vector3.new(0, 3, 0) }):Play()
		TweenService:Create(l, ti, { TextTransparency = 1 }):Play()
		TweenService:Create(st, ti, { Transparency = 1 }):Play()
		game:GetService("Debris"):AddItem(bb, 0.85)
	end
end)

-- DEATH CAM (GameServer > Raids): a raid boss was beaten - the camera swoops in close, slowly circles it
-- while it dies, then glides back behind you and hands control back
do
	local busy = false
	FxEvent.OnClientEvent:Connect(function(kind, center, size, dur)
		if kind ~= "DeathCam" or busy or typeof(center) ~= "Vector3" then
			return
		end
		busy = true
		local cam = workspace.CurrentCamera
		local fromCF = cam.CFrame
		local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		-- start on the side of the boss you were looking from
		local flat = (fromCF.Position - center) * Vector3.new(1, 0, 1)
		local a0 = flat.Magnitude > 0.1 and math.atan2(flat.X, flat.Z) or 0
		local dist = math.clamp(size * 1.25, 18, 260)
		local function shot(a, k)
			local p = center + Vector3.new(math.sin(a) * dist, size * 0.18 + dist * 0.12, math.cos(a) * dist)
			return CFrame.lookAt(p, center + Vector3.new(0, size * 0.05 * k, 0))
		end
		cam.CameraType = Enum.CameraType.Scriptable
		local t0 = os.clock()
		local IN, OUT = 0.6, 0.6
		local conn
		conn = RunService.RenderStepped:Connect(function()
			local t = os.clock() - t0
			local a = a0 + t * 0.18 -- (a slow orbit)
			if t < IN then -- swoop in
				local u = t / IN
				u = u * u * (3 - 2 * u)
				cam.CFrame = fromCF:Lerp(shot(a, 1), u)
			elseif t < dur then
				cam.CFrame = shot(a, 1)
			elseif t < dur + OUT then -- glide back behind you
				local u = (t - dur) / OUT
				u = u * u * (3 - 2 * u)
				local r = player.Character and player.Character:FindFirstChild("HumanoidRootPart") or root
				local back = r
						and CFrame.lookAt(
							r.Position - r.CFrame.LookVector * 14 + Vector3.new(0, 6, 0),
							r.Position + Vector3.new(0, 1.5, 0)
						)
					or fromCF
				cam.CFrame = shot(a, 1):Lerp(back, u)
			else
				conn:Disconnect()
				cam.CameraType = Enum.CameraType.Custom
				busy = false
			end
		end)
	end)
end

-- A LIVE DISASTER (Forecast) in the stage you're standing in: the ground trembles, the sky darkens and the
-- stage's disaster rumbles, so it feels like a disaster and not just a label on the HUD
do
	local cc = Instance.new("ColorCorrectionEffect")
	cc.Name = "ForecastLive"
	cc.Parent = game:GetService("Lighting")
	local loopS
	local mix = 0
	RunService.RenderStepped:Connect(function(dt)
		local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		local live = GameState:GetAttribute("Forecast")
		local st = root and root.Position.Z < Config.SafeZoneZ and Config.StageAt(root.Position.Z)
		local inIt = live ~= nil and st and st.Key == live and not GameState:GetAttribute("Night")
		mix = math.clamp(mix + (inIt and dt or -dt) / 1.2, 0, 1)
		cc.Brightness = -0.06 * mix
		cc.Contrast = 0.12 * mix
		cc.Saturation = -0.1 * mix
		cc.TintColor = Color3.new(1, 1, 1):Lerp(Color3.fromRGB(255, 225, 205), mix)
		if inIt then
			-- a low constant tremble (stronger hits still come from the strikes themselves)
			if os.clock() >= shakeUntil or shakePower < 0.25 then
				shakePower = math.max(shakePower, 0.25)
				shakeUntil = os.clock() + 0.3
			end
			if not loopS then
				loopS = SoundFX.Loop("Rumble")
			end
		elseif loopS then
			SoundFX.StopLoop(loopS)
			loopS = nil
		end
	end)
end

-- =====================================================================
-- THE SLAP (owner: "a custom kill animation when u get caught like the guardian slaps u and u fly"):
-- the disaster that chases you (the stage you robbed) rises out of the ground behind you, winds up and SWATS you toward home -
-- a "SLAP!" burst, a slap sound, a shake - then the server's throw ("Fling" / "Ragdoll") takes you flying.
-- Everyone nearby sees it. SLAP_HIT matches Carry's (the throw starts on the hit).
-- =====================================================================
local SLAP_HIT = 0.55
local function slapBurst(root)
	local bb = Instance.new("BillboardGui")
	bb.Size = UDim2.fromScale(9, 4.5)
	bb.StudsOffsetWorldSpace = Vector3.new(0, 4, 0)
	bb.AlwaysOnTop = true
	bb.LightInfluence = 0
	bb.MaxDistance = 160
	local t = Instance.new("TextLabel")
	t.Size = UDim2.fromScale(1, 1)
	t.BackgroundTransparency = 1
	t.Font = Enum.Font.LuckiestGuy
	t.TextScaled = true
	t.Text = "SLAP!"
	t.TextColor3 = Color3.fromRGB(255, 226, 60)
	t.Rotation = math.random(-14, 14)
	local st = Instance.new("UIStroke")
	st.Thickness = 4
	st.Color = Color3.fromRGB(150, 20, 20)
	st.Parent = t
	local sc = Instance.new("UIScale")
	sc.Scale = 0.3
	sc.Parent = t
	t.Parent = bb
	bb.Adornee = root
	bb.Parent = root
	TweenService:Create(sc, TweenInfo.new(0.18, Enum.EasingStyle.Back, Enum.EasingDirection.Out), { Scale = 1.15 })
		:Play()
	task.delay(0.55, function()
		TweenService:Create(t, TweenInfo.new(0.4), { TextTransparency = 1, Position = UDim2.fromScale(0, -0.4) }):Play()
		TweenService:Create(st, TweenInfo.new(0.4), { Transparency = 1 }):Play()
	end)
	game:GetService("Debris"):AddItem(bb, 1.2)
	-- an impact ring of white sparks
	local a = Instance.new("Attachment")
	a.Parent = root
	local pe = Instance.new("ParticleEmitter")
	pe.Texture = "rbxasset://textures/particles/sparkles_main.dds"
	pe.Color = ColorSequence.new(Color3.fromRGB(255, 255, 255), Color3.fromRGB(255, 220, 90))
	pe.Size = NumberSequence.new(1.2, 0)
	pe.Lifetime = NumberRange.new(0.25, 0.45)
	pe.Speed = NumberRange.new(30, 45)
	pe.SpreadAngle = Vector2.new(180, 180)
	pe.LightEmission = 1
	pe.Rate = 0
	pe.Parent = a
	pe:Emit(28)
	game:GetService("Debris"):AddItem(a, 1)
end
-- disasters WITHOUT hands of their own grow one out of their side to slap you (owner: "a hand should grow out and
-- slap" ... "for ones that dont have hands"), in their own colour. Desert (sand arms), Frozen (yeti fists) and
-- Shadow (the reaper's arms) already have hands: they swat with the whole body.
local SLAP_HAND = {
	Meadow = Color3.fromRGB(120, 122, 128),
	Volcano = Color3.fromRGB(255, 120, 40), -- (lava orange: dark red vanished in the Volcano fog)
	Storm = Color3.fromRGB(70, 74, 98),
	Cosmic = Color3.fromRGB(110, 50, 190),
	Jungle = Color3.fromRGB(80, 196, 60),
	Abyss = Color3.fromRGB(232, 66, 112),
	Candy = Color3.fromRGB(244, 112, 170),
	Crystal = Color3.fromRGB(150, 214, 255),
	Wasteland = Color3.fromRGB(146, 212, 54),
}
-- a chunky cartoon hand (palm, 4 fingers, thumb, cuff) + the arm it grows on. Built in "palm space": X across the
-- palm, Y along the fingers, Z out of the palm. place(A, dir, len, s) poses it each frame (s = hand size).
local function buildSlapHand(color)
	local m = Instance.new("Model")
	m.Name = "SlapHand"
	local dark = color:Lerp(Color3.new(0, 0, 0), 0.3)
	local bits = {}
	local function bit(size, off, col)
		local p = Instance.new("Part")
		p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.CastShadow = true, false, false, false, true
		p.Material = Enum.Material.SmoothPlastic
		p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
		p.Color = col
		p.Size = size
		p.Parent = m
		table.insert(bits, { p = p, size = size, off = off })
		return p
	end
	bit(Vector3.new(2.2, 2.2, 0.8), CFrame.identity, color) -- palm
	for i, x in ipairs({ -0.8, -0.27, 0.27, 0.8 }) do
		local len = (i == 2 or i == 3) and 1.7 or 1.45
		bit(Vector3.new(0.52, len, 0.62), CFrame.new(x, 1.1 + len / 2 - 0.1, 0), color)
	end
	bit(Vector3.new(0.56, 1.25, 0.62), CFrame.new(1.3, 0.15, 0) * CFrame.Angles(0, 0, -0.65), color) -- thumb
	bit(Vector3.new(1.9, 0.55, 1.05), CFrame.new(0, -1.25, 0), dark) -- cuff
	local arm = Instance.new("Part")
	arm.Anchored, arm.CanCollide, arm.CanQuery, arm.CanTouch = true, false, false, false
	arm.Material = Enum.Material.SmoothPlastic
	arm.Color = color
	arm.Parent = m
	local function place(A, dir, n, len, s)
		local show = s > 0.05
		local x = n:Cross(dir)
		if x.Magnitude < 1e-3 then
			x = Vector3.new(1, 0, 0)
		end
		local palm = CFrame.fromMatrix(A + dir * len, x.Unit, dir)
		for _, b in ipairs(bits) do
			b.p.Size = b.size * math.max(s, 0.05)
			b.p.CFrame = palm * CFrame.new(b.off.Position * s) * b.off.Rotation
			b.p.Transparency = show and 0 or 1
		end
		local armLen = math.max(len - 1.4 * s, 0.05)
		arm.Size = Vector3.new(0.9 * s + 0.05, 0.9 * s + 0.05, armLen)
		arm.CFrame = CFrame.lookAt(A + dir * armLen / 2, A + dir * armLen)
		arm.Transparency = show and 0 or 1
	end
	return m, place
end
-- (load every disaster's meshes now: a slap's clone appeared invisible the first time its meshes were fetched)
task.spawn(function()
	local assets = ReplicatedStorage:WaitForChild("V17Assets", 60)
	local dis = assets and assets:WaitForChild("Disasters", 30)
	if dis then
		pcall(function()
			game:GetService("ContentProvider"):PreloadAsync(dis:GetDescendants())
		end)
	end
end)
local function playSlap(victim, stageKey)
	local char = victim and victim.Character
	local root = char and char:FindFirstChild("HumanoidRootPart")
	local cam = workspace.CurrentCamera
	if not root or (cam and (cam.CFrame.Position - root.Position).Magnitude > 220) then
		return
	end
	local mine = victim == player
	local assets = ReplicatedStorage:FindFirstChild("V17Assets")
	-- (owner: "not the guardian the disaster guardian one that chases u": the stage's chasing disaster)
	local dis = assets and assets:FindFirstChild("Disasters")
	local tmpl = dis and dis:FindFirstChild(tostring(stageKey))
	if not tmpl then
		tmpl = assets and assets:FindFirstChild("Guardians") and assets.Guardians:FindFirstChild(tostring(stageKey))
	end
	local g = tmpl and tmpl:Clone()
	local start = root.Position
	-- you freeze for the wind-up (your own character only: the server throws you on the hit)
	if mine then
		root.AssemblyLinearVelocity = Vector3.zero
		root.Anchored = true
		task.delay(SLAP_HIT, function()
			root.Anchored = false
		end)
	end
	if g then
		for _, d in ipairs(g:GetDescendants()) do
			if d:IsA("BasePart") then
				d.Anchored, d.CanCollide, d.CanQuery, d.CanTouch = true, false, false, false
			elseif d:IsA("Script") or d:IsA("LocalScript") then
				d:Destroy()
			end
		end
		-- a big, readable size whatever the guardian (11 studs tall), standing behind you (the side the chase came
		-- from: deeper in the stages, -Z), facing you
		-- (owner: "when the reaper catches me it turns into its small size" - it was shrunk to 13 studs: the disaster
		-- that slaps you is now the SAME SIZE as the one that chased you - its template's real size)
		local k = 1
		local bcf, ext2 = g:GetBoundingBox()
		local back = math.max(ext2.X, ext2.Z) / 2 + 2.5
		local ground = start.Y - 3
		-- (disasters pivot at their base, guardians in their middle: stand its BOTTOM on the ground)
		local lift = g:GetPivot().Position.Y - (bcf.Position.Y - ext2.Y / 2)
		local spot = Vector3.new(start.X, ground + lift, start.Z - back)
		local face = CFrame.lookAt(spot, Vector3.new(start.X, spot.Y, start.Z))
		-- (guardian templates face +Z of their pivot: turn the look so the front is toward you)
		local FRONT = CFrame.Angles(0, math.pi, 0)
		g:PivotTo(face * FRONT * CFrame.new(0, -ext2.Y, 0))
		g.Parent = workspace
		-- (owner: "for the reaper the slap animation should be it swinging its scythe and slap": a disaster with a
		-- Scythe limb swings it round its hand - raised up + back on the wind-up, CHOPPED down + across into you)
		local scythe = {}
		do
			local piv = g:GetPivot()
			for _, p in ipairs(g:GetDescendants()) do
				if p:IsA("BasePart") and p:GetAttribute("Limb") == "Scythe" then
					local rel = piv:ToObjectSpace(p.CFrame)
					local j = p:GetAttribute("Joint") or Vector3.zero
					table.insert(scythe, { p = p, rel = rel, jm = rel * CFrame.new(j * k) })
				end
			end
		end
		-- the grown hand (disasters without hands): it comes out of the disaster's side toward you
		local handColor = SLAP_HAND[tostring(stageKey)]
		local hand, placeHand, A, dirHit, sideV, L, eHit
		if handColor then
			hand, placeHand = buildSlapHand(handColor)
			hand.Parent = workspace
			local up = Vector3.yAxis
			local fwd = ((start - spot) * Vector3.new(1, 0, 1)).Unit
			sideV = fwd:Cross(up) -- (the hand comes out of this side and swings across)
			A = spot + up * (ext2.Y * 0.55 - lift) + sideV * (ext2.X * 0.32) + fwd * (back * 0.35)
			local to = start - A
			L = to.Magnitude
			dirHit = (to * Vector3.new(1, 0, 1)).Unit
			eHit = math.asin(math.clamp(to.Unit.Y, -1, 1))
		end
		local function swingDir(theta, e)
			local h = dirHit * math.cos(theta) + sideV * math.sin(theta)
			return (h * math.cos(e) + Vector3.yAxis * math.sin(e)).Unit, h
		end
		local t0 = os.clock()
		local hit = false
		local conn
		-- (Studio only: the SlapFreezeAt attribute on you holds the animation at that moment - for screenshots)
		local freezeAt = RunService:IsStudio() and player:GetAttribute("SlapFreezeAt")
		conn = RunService.RenderStepped:Connect(function()
			local t = os.clock() - t0
			if freezeAt then
				t = math.min(t, freezeAt)
			end
			local rise = math.clamp(t / 0.2, 0, 1) -- pops up out of the ground
			local yaw, lean, lunge = 0, 0, 0
			if t < 0.2 then
				yaw = 0
			elseif t < SLAP_HIT - 0.12 then -- wind up: twist away, lean back
				local u = (t - 0.2) / (SLAP_HIT - 0.32)
				yaw, lean = -0.9 * u, -0.25 * u
			elseif t < SLAP_HIT + 0.08 then -- THE SWING
				local u = (t - (SLAP_HIT - 0.12)) / 0.2
				yaw, lean, lunge = -0.9 + 1.9 * u, -0.25 + 0.5 * u, 3 * u
			else -- follow-through, then sink away
				yaw, lean, lunge = 1.0, 0.25, 3
			end
			local sink = math.clamp((t - 1.1) / 0.35, 0, 1)
			local y = (-1 + (1 - (1 - rise) ^ 3)) * ext2.Y - sink * ext2.Y
			if hand then
				yaw = yaw * 0.3 -- (the hand does the slapping: the body just leans into it)
			end
			g:PivotTo(face * CFrame.new(0, y, -lunge) * CFrame.Angles(lean, yaw, 0) * FRONT)
			if #scythe > 0 then
				local ax, ay = 0, 0
				if t < 0.2 then
					ax, ay = 0, 0
				elseif t < SLAP_HIT - 0.12 then -- raised up + back over its shoulder
					local u = (t - 0.2) / (SLAP_HIT - 0.32)
					u = u * u * (3 - 2 * u)
					ax, ay = -0.6 * u, 0.3 * u
				elseif t < SLAP_HIT + 0.08 then -- THE CHOP: down + across, fast
					local u = ((t - (SLAP_HIT - 0.12)) / 0.2) ^ 1.5
					ax, ay = -0.6 + 1.95 * u, 0.3 - 0.7 * u
				else
					ax, ay = 1.35, -0.4
				end
				local piv = g:GetPivot()
				for _, sc in ipairs(scythe) do
					sc.p.CFrame = piv * sc.jm * CFrame.Angles(ax, ay, 0) * sc.jm:Inverse() * sc.rel
				end
			end
			if hand then
				-- grow out (0.12-0.32 s), wind up out to the side and up, pull back, SWING across into you, follow
				-- through, then shrink back in as the disaster sinks away
				local grow = math.clamp((t - 0.12) / 0.2, 0, 1)
				grow = 1 + 2.7 * (grow - 1) ^ 3 + 1.7 * (grow - 1) ^ 2 -- (ease out, a little overshoot)
				grow = grow * (1 - math.clamp((t - 1.0) / 0.25, 0, 1))
				-- (reach: held in close and high for the wind-up, shooting out to full length on the swing)
				local theta, e, reach
				if t < 0.36 then
					theta, e, reach = 1.9, 0.75, 0.5
				elseif t < SLAP_HIT - 0.12 then
					local u = (t - 0.36) / (SLAP_HIT - 0.48)
					theta, e, reach = 1.9 + 0.4 * u, 0.75 + 0.1 * u, 0.5 - 0.08 * u
				elseif t < SLAP_HIT then
					local u = ((t - (SLAP_HIT - 0.12)) / 0.12) ^ 2 -- (speeds up into the hit)
					theta, e, reach = 2.3 * (1 - u), 0.85 + (eHit - 0.85) * u, 0.42 + 0.58 * u
				else
					local u = math.clamp((t - SLAP_HIT) / 0.15, 0, 1)
					theta, e, reach = -0.45 * u, eHit - 0.1 * u, 1
				end
				local dir, h = swingDir(theta, e)
				-- the palm faces where it's swinging (toward smaller theta)
				local n = dirHit * math.sin(theta) - sideV * math.cos(theta)
				n = (n - dir * n:Dot(dir))
				n = n.Magnitude > 1e-3 and n.Unit or h
				local s = 1.9 * math.max(grow, 0)
				placeHand(A + Vector3.new(0, y, 0), dir, n, L * reach * math.clamp(grow, 0, 1.15), s)
			end
			if not hit and t >= SLAP_HIT then
				hit = true
				slapBurst(root)
				if mine then
					SoundFX.Play("Slap")
					shakePower = 2.2
					shakeUntil = os.clock() + 0.4
				elseif cam and (cam.CFrame.Position - root.Position).Magnitude < 90 then
					SoundFX.Play("Slap")
				end
			end
			if t > 1.5 or (freezeAt and os.clock() - t0 > 25) then
				conn:Disconnect()
				g:Destroy()
				if hand then
					hand:Destroy()
				end
			end
		end)
	else
		task.wait(SLAP_HIT)
		slapBurst(root)
		if mine then
			SoundFX.Play("Slap")
		end
	end
end

FxEvent.OnClientEvent:Connect(function(kind, a, b, c, d)
	if kind == "EggPlace" then
		task.spawn(eggPlace, a, b)
		return
	elseif kind == "EggHatch" then
		task.spawn(eggHatch, a)
		return
	end
	if kind == "Mood" or kind == "MoodReset" then
		-- each game's sky and fog only change on its own players' screens
		local Lighting = game:GetService("Lighting")
		local info = TweenInfo.new(c or 3, Enum.EasingStyle.Sine)
		local atm = Lighting:FindFirstChildOfClass("Atmosphere")
		if a and atm then
			TweenService:Create(atm, info, a):Play()
		end
		if b then
			TweenService:Create(Lighting, info, b):Play()
		end
		return
	end
	if kind == "Weather" then
		setWeather(a)
	elseif kind == "Shake" then
		local power = a
		if typeof(c) == "Vector3" then
			local d = (camera.CFrame.Position - c).Magnitude
			power = power * math.clamp(1 - d / 120, 0, 1)
		end
		if power > 0.02 then
			shakePower = math.max(power * 1.5, os.clock() < shakeUntil and shakePower or 0)
			shakeUntil = math.max(shakeUntil, os.clock() + b)
		end
	elseif kind == "Flash" then
		flash.BackgroundColor3 = a or Color3.new(1, 1, 1)
		flash.BackgroundTransparency = 0.35
		TweenService:Create(flash, TweenInfo.new(0.4), { BackgroundTransparency = 1 }):Play()
	elseif kind == "Sound" then
		if DISASTER_SFX[a] then
			if os.clock() < quietUntil or os.clock() < flungUntil then
				return
			end
			-- safe zone / hub: no disaster sounds at all (thunder etc. belongs out in the stages)
			local r = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
			if not r or r.Position.Z > Config.SafeZoneZ - 2 then
				return
			end
		end
		if AMBIENT[a] then
			-- a distant-sounding clue: fade in, then fade out
			local snd = SoundFX.Loop(a)
			if snd then
				task.delay(6, function()
					SoundFX.StopLoop(snd)
				end)
			end
		else
			SoundFX.Play(a) -- one-shots (coins etc.) - throttled, never looped
		end
	elseif kind == "Stop" then
		shakeUntil = 0
	elseif kind == "GuardianBang" then
		-- the guardian NOTICES you: a big red "!" pops up right over its face (a = its root,
		-- b = studs above the root, c = how long it stays)
		local target = typeof(a) == "Instance" and a or nil
		if target and (camera.CFrame.Position - target.Position).Magnitude < 260 then
			local bb = Instance.new("BillboardGui")
			bb.Name = "GuardianBang"
			bb.Adornee = target
			bb.AlwaysOnTop = true
			bb.LightInfluence = 0
			bb.Size = UDim2.fromScale(0, 0)
			-- sit right on top of its head: measure only the parts you can SEE (not hidden faces / helpers)
			local top, low = nil, nil
			local model = target:FindFirstAncestorWhichIsA("Model")
			-- (a stage whose nest guardian is drawn as a rig - BossClient NestGuardians - measures the rig: the old
			-- model is only hidden in your game, so its parts still read as solid)
			local stageF = model and model.Parent
			local ng = workspace:FindFirstChild("NestGuardians")
			local rig = ng and stageF and ng:FindFirstChild("NestGuardian_" .. stageF.Name)
			if rig then
				for _, p in ipairs(rig:GetDescendants()) do
					if p:IsA("BasePart") and p.Name ~= "Root" then
						local h = p.Position.Y + p.Size.Y / 2
						top = top and math.max(top, h) or h
						local l2 = p.Position.Y - p.Size.Y / 2
						low = low and math.min(low, l2) or l2
					end
				end
			elseif model then
				for _, p in ipairs(model:GetDescendants()) do
					if p:IsA("BasePart") and p.Transparency < 0.9 then
						local h = p.Position.Y + p.Size.Y / 2
						top = top and math.max(top, h) or h
						local l2 = p.Position.Y - p.Size.Y / 2
						low = low and math.min(low, l2) or l2
					end
				end
			end
			local gH = (top and low) and (top - low) or (tonumber(d) or 18)
			local sz = math.clamp(gH * 0.28, 5, 22) -- bigger "!" over bigger guardians
			local above = top and (top - target.Position.Y) or (tonumber(b) or 8)
			bb.StudsOffsetWorldSpace = Vector3.new(0, above + sz * 0.55, 0)
			local l = Instance.new("TextLabel")
			l.Size = UDim2.fromScale(1, 1)
			l.BackgroundTransparency = 1
			l.Font = Enum.Font.FredokaOne
			l.TextScaled = true
			l.Text = "!"
			l.TextColor3 = Color3.fromRGB(255, 40, 40)
			local st = Instance.new("UIStroke")
			st.Thickness = 5
			st.Color = Color3.new(1, 1, 1)
			st.Parent = l
			l.Parent = bb
			bb.Parent = player:FindFirstChildOfClass("PlayerGui")
			-- pops in big (sized in studs so it sits over the face at any distance), jiggles, pops out
			TweenService
				:Create(bb, TweenInfo.new(0.3, Enum.EasingStyle.Back), { Size = UDim2.fromScale(sz * 0.77, sz) })
				:Play()
			task.delay(0.3, function()
				for i = 1, 3 do
					if not bb.Parent then
						return
					end
					l.Rotation = (i % 2 == 0) and 8 or -8
					task.wait(0.07)
				end
				l.Rotation = 0
			end)
			task.delay(tonumber(c) or 1.3, function()
				local t = TweenService:Create(bb, TweenInfo.new(0.2), { Size = UDim2.fromScale(0, 0) })
				t:Play()
				t.Completed:Wait()
				bb:Destroy()
			end)
		end
	elseif kind == "Spotted" then
		-- SPOTTED! (owner: "zoom in on the guardian, then when he points switch to the disaster going up off the
		-- ground, and the chase starts") two shots: 1) close on the guardian while it wakes, notices you and points
		-- (until c.Release), 2) cut to the spot in the middle of the stage (d) while the disaster climbs out of the
		-- ground (c.Emerge), 3) back to you as the chase starts. (c may be a plain number: one shot on the guardian)
		local target = typeof(a) == "Instance" and a or nil
		local spot = typeof(d) == "Vector3" and d or nil
		local releaseIn = type(c) == "table" and c.Release or tonumber(c) or 1.15
		local cutIn = type(c) == "table" and c.Cut or releaseIn -- (the cut comes on the point, before it's out)
		local emerge = type(c) == "table" and c.Emerge or 0
		local cam = workspace.CurrentCamera
		local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		if target and root and cam then
			task.spawn(function()
				local startCF = cam.CFrame
				local size = b or 6
				local RS = game:GetService("RunService")
				-- shot 1: the guardian's face, 3/4, from the side it's pointing toward (so we see the point)
				local function guardianShot()
					local tp = target.Position
					local fwd = spot and ((spot - tp) * Vector3.new(1, 0, 1))
						or ((root.Position - tp) * Vector3.new(1, 0, 1))
					fwd = fwd.Magnitude > 0.1 and fwd.Unit or Vector3.new(0, 0, 1)
					local side = Vector3.new(-fwd.Z, 0, fwd.X)
					if side.Z < 0 then
						side = -side
					end
					local dir = (fwd * 0.85 + side * 0.55).Unit
					local back, up = math.max(22, size * 1.3), math.max(7, size * 0.3)
					local look = tp + Vector3.new(0, size * 0.5, 0)
					return CFrame.lookAt(look + dir * back + Vector3.new(0, up, 0), look)
				end
				-- shot 2: low on the ground by the spot, looking at the disaster climbing out
				local function disasterShot()
					local fwd = (root.Position - spot) * Vector3.new(1, 0, 1)
					fwd = fwd.Magnitude > 0.1 and fwd.Unit or Vector3.new(0, 0, 1)
					local look = spot + Vector3.new(0, size * 0.25, 0)
					return CFrame.lookAt(
						look + fwd * math.max(26, size * 1.6) + Vector3.new(0, math.max(5, size * 0.2), 0),
						look
					)
				end
				-- shot 0 (owner: "some angles where i cant even see the guardian jaw drop and eye pop"): while it does
				-- its cartoon take, straight in FRONT of its face, close - the nest rig's own head, the way it faces
				local model = target:FindFirstAncestorWhichIsA("Model")
				local stageF = model and model.Parent
				local ng = workspace:FindFirstChild("NestGuardians")
				local rig = ng and stageF and ng:FindFirstChild("NestGuardian_" .. stageF.Name)
				local head = rig and rig:FindFirstChild("Head")
				local function faceShot()
					local f = model:GetAttribute("GFace") or Vector3.new(0, 0, 1)
					f = Vector3.new(f.X, 0, f.Z)
					f = f.Magnitude > 0.01 and f.Unit or Vector3.new(0, 0, 1)
					local hp = head.Position
					return CFrame.lookAt(hp + f * math.max(13, size * 0.75) + Vector3.new(0, size * 0.06, 0), hp)
				end
				local function inTake()
					local st = model and model:GetAttribute("GState")
					return st == "Sleep" or st == "Notice"
				end
				cam.CameraType = Enum.CameraType.Scriptable
				player:SetAttribute("SpottedCam", true)
				local t1 = os.clock()
				if head and inTake() then
					TweenService:Create(cam, TweenInfo.new(0.2, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
						CFrame = faceShot(),
					}):Play()
					task.wait(0.2)
					while os.clock() - t1 < 3 and inTake() and head.Parent do
						cam.CFrame = cam.CFrame:Lerp(faceShot(), 0.35)
						RS.RenderStepped:Wait()
					end
				end
				TweenService:Create(cam, TweenInfo.new(0.3, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
					CFrame = guardianShot(),
				}):Play()
				shakeUntil = math.max(shakeUntil, os.clock() + 0.6)
				task.wait(0.3)
				while os.clock() - t1 < (spot and cutIn or releaseIn) and target.Parent do
					cam.CFrame = cam.CFrame:Lerp(guardianShot(), 0.2)
					RS.RenderStepped:Wait()
				end
				if spot and emerge > 0 then
					-- hard cut to the empty ground... a beat... then it bursts out
					cam.CFrame = disasterShot()
					local t2 = os.clock()
					local wait2 = math.max(0, releaseIn - cutIn) + emerge
					task.delay(math.max(0, releaseIn - cutIn), function()
						shakeUntil = math.max(shakeUntil, os.clock() + emerge)
					end)
					while os.clock() - t2 < wait2 do
						cam.CFrame = cam.CFrame:Lerp(disasterShot(), 0.15)
						RS.RenderStepped:Wait()
					end
				end
				local r2 = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
				local backCF = r2 and CFrame.lookAt(r2.Position + (startCF.Position - root.Position), r2.Position)
					or startCF
				local tw2 = TweenService:Create(
					cam,
					TweenInfo.new(0.3, Enum.EasingStyle.Quad, Enum.EasingDirection.In),
					{ CFrame = backCF }
				)
				tw2:Play()
				tw2.Completed:Wait()
				cam.CameraType = Enum.CameraType.Custom
				player:SetAttribute("SpottedCam", nil)
			end)
		end
	elseif kind == "Knock" then
		-- a disaster hit you: fly back a bit, wobble, get up
		local char = player.Character
		local root = char and char:FindFirstChild("HumanoidRootPart")
		local hum = char and char:FindFirstChildOfClass("Humanoid")
		if root and hum then
			hum:ChangeState(Enum.HumanoidStateType.FallingDown)
			root.AssemblyLinearVelocity = a
			root.AssemblyAngularVelocity = Vector3.new(math.random(-6, 6), math.random(-4, 4), math.random(-6, 6))
			shakePower = 1.2
			shakeUntil = os.clock() + 0.4
			task.delay(b or 0.9, function()
				if hum.Parent then
					hum:ChangeState(Enum.HumanoidStateType.GettingUp)
				end
			end)
		end
	elseif kind == "SecretEgg" then
		-- a SECRET EGG spawned: say it in the chat too (the banner can be missed)
		pcall(function()
			local TCS = game:GetService("TextChatService")
			local ch = TCS:FindFirstChild("TextChannels") and TCS.TextChannels:FindFirstChild("RBXSystem")
			if ch then
				ch:DisplaySystemMessage(
					'<font color="#FFD54A"><b>🥚✨ '
						.. tostring(
							c or ("A SECRET EGG spawned in the " .. tostring(b or a) .. " stage! Steal it and survive!")
						)
						.. "</b></font>"
				)
			end
		end)
	elseif kind == "Ragdoll" then
		-- CAUGHT! you go limp, tumble to the ground right where you were, then get back up
		local char = player.Character
		local root = char and char:FindFirstChild("HumanoidRootPart")
		local hum = char and char:FindFirstChildOfClass("Humanoid")
		if root and hum then
			-- (a newer, longer ragdoll - a boss KO right after its hit - wins: the earlier one mustn't stand you up)
			local untilT = math.max(char:GetAttribute("RagdollUntil") or 0, os.clock() + (b or 2))
			char:SetAttribute("RagdollUntil", untilT)
			hum.PlatformStand = true
			hum:ChangeState(Enum.HumanoidStateType.Physics)
			root.AssemblyLinearVelocity = a
			local spin = c and 0.3 or 1 -- (a bat hit: a small tumble, so the knockback is always ~5-6 studs)
			root.AssemblyAngularVelocity = Vector3.new(math.random(-9, 9), math.random(-5, 5), math.random(-9, 9))
				* spin
			if c then -- (a bat hit: pushed along until 5.5 studs from where you were hit, then stopped: always ~5-6)
				local start = root.Position
				local flat = a * Vector3.new(1, 0, 1)
				local dir = flat.Magnitude > 0.1 and flat.Unit or Vector3.zero
				local push = math.max(flat.Magnitude, 12)
				local stopAt = os.clock() + (b or 2)
				local hb
				hb = RunService.Heartbeat:Connect(function()
					if os.clock() > stopAt or not root.Parent then
						hb:Disconnect()
						return
					end
					if ((root.Position - start) * Vector3.new(1, 0, 1)).Magnitude < 5 then
						local v = root.AssemblyLinearVelocity
						root.AssemblyLinearVelocity = dir * push + Vector3.new(0, v.Y, 0)
					else
						for _, bp in ipairs(char:GetDescendants()) do
							if bp:IsA("BasePart") then
								local v = bp.AssemblyLinearVelocity
								bp.AssemblyLinearVelocity = Vector3.new(0, math.min(v.Y, 0), 0)
							end
						end
						hb:Disconnect()
					end
				end)
			end
			shakePower = 1.5
			shakeUntil = os.clock() + 0.45
			if not c then -- (c = quiet: a bat hit has its own thump instead of the "oof")
				SoundFX.Play("Death")
			end
			task.delay(b or 2, function()
				if hum.Parent and os.clock() >= (char:GetAttribute("RagdollUntil") or 0) - 0.05 then
					hum.PlatformStand = false
					hum:ChangeState(Enum.HumanoidStateType.GettingUp)
					-- stand up the right way round
					local p = root.Position
					local look = root.CFrame.LookVector * Vector3.new(1, 0, 1)
					if look.Magnitude < 0.1 then
						look = Vector3.new(0, 0, 1)
					end
					root.CFrame = CFrame.lookAt(p + Vector3.new(0, 2, 0), p + Vector3.new(0, 2, 0) + look.Unit)
				end
			end)
		end
	elseif kind == "Slap" then
		task.spawn(playSlap, a, b)
	elseif kind == "Fling" then
		-- CAUGHT! a big spinning arc through the air, back 2 stages (or home)
		local char = player.Character
		local root = char and char:FindFirstChild("HumanoidRootPart")
		local hum = char and char:FindFirstChildOfClass("Humanoid")
		if root and hum then
			local start, land, dur = root.Position, a, b or 2
			flungUntil = os.clock() + dur + 0.5 -- no stage sounds flipping by while you fly
			if land.Z >= Config.SafeZoneZ then -- (flung all the way home: straight to the hub's music)
				if hubIsQuiet() then
					SoundFX.Music(nil, 1)
				else
					SoundFX.Music({ "LobbyMusic", "LobbyMusic2" })
				end
			end
			-- a bigger throw goes higher (thrown back 2 stages from deep in = a huge arc)
			local peak = math.clamp((land - start).Magnitude * 0.3, 25, 140)
			local t0 = os.clock()
			hum.PlatformStand = true
			SoundFX.Play("Tornado")
			SoundFX.Play("Death") -- (the one "oof" of being caught: the slap's hit sends you flying)
			local conn
			conn = RunService.Heartbeat:Connect(function()
				local t = math.clamp((os.clock() - t0) / dur, 0, 1)
				local p = start:Lerp(land, t) + Vector3.new(0, math.sin(t * math.pi) * peak, 0)
				root.AssemblyLinearVelocity = Vector3.zero
				root.CFrame = CFrame.new(p) * CFrame.Angles(t * 14, t * 6, t * 3)
				if t >= 1 then
					conn:Disconnect()
					root.CFrame = CFrame.lookAt(land, land + Vector3.new(0, 0, 1))
					hum.PlatformStand = false
					hum:ChangeState(Enum.HumanoidStateType.GettingUp)
					shakePower = 1.5
					shakeUntil = os.clock() + 0.35
				end
			end)
		end
	elseif kind == "Wind" then
		timedPushes[#timedPushes + 1] = { Accel = a, Until = os.clock() + (b or 3) }
	elseif kind == "Pull" then
		timedPushes[#timedPushes + 1] = { PullTo = a, Until = os.clock() + (b or 0.6), Strength = c or 20 }
	end
end)

-- =====================================================================
-- Disaster forces on YOUR character (wind, tornado, black hole, waves)
-- =====================================================================
local force, attach = nil, nil
local function setupCharacter(char)
	local root = char:WaitForChild("HumanoidRootPart", 10)
	if not root then
		return
	end
	attach = Instance.new("Attachment")
	attach.Name = "HazardAttachment"
	attach.Parent = root
	force = Instance.new("VectorForce")
	force.Name = "HazardForce"
	force.Attachment0 = attach
	force.RelativeTo = Enum.ActuatorRelativeTo.World
	force.ApplyAtCenterOfMass = true
	force.Force = Vector3.zero
	force.Parent = root
end
player.CharacterAdded:Connect(setupCharacter)
if player.Character then
	task.spawn(setupCharacter, player.Character)
end

RunService.Heartbeat:Connect(function(dt)
	local char = player.Character
	local root = char and char:FindFirstChild("HumanoidRootPart") :: BasePart?
	if not root or not force or force.Parent ~= root then
		return
	end
	local accel = Vector3.zero
	local pos = root.Position
	for _, h in ipairs(CollectionService:GetTagged("Hazard")) do
		if h:IsA("BasePart") and h:IsDescendantOf(workspace) then
			local kind = h:GetAttribute("Kind")
			if kind == "Wind" then
				local dir = h:GetAttribute("Dir") or Vector3.zero
				local maxY = h:GetAttribute("MaxY")
				if not maxY or pos.Y < maxY then -- MaxY: only pushes you below this height (flood currents)
					accel += dir * (h:GetAttribute("Strength") or 0)
				end
			elseif kind == "Vortex" then
				local rel = pos - h.Position
				local flat = Vector3.new(rel.X, 0, rel.Z)
				local d = flat.Magnitude
				local radius = h:GetAttribute("Radius") or 30
				if d < radius and d > 0.1 then
					local k = 1 - d / radius
					local inward = -flat.Unit
					local tangent = Vector3.new(-flat.Unit.Z, 0, flat.Unit.X)
					accel += inward * 140 * k + tangent * 260 * k + Vector3.new(0, 300 * k, 0)
				end
			elseif kind == "Pull" then
				local rel = h.Position - pos
				local d = rel.Magnitude
				local radius = h:GetAttribute("Radius") or 200
				if d < radius and d > 0.1 then
					local s = h:GetAttribute("Strength") or 0
					accel += rel.Unit * s * (0.35 + 0.65 * (1 - d / radius))
				end
			elseif kind == "Push" then
				local rel = h.CFrame:PointToObjectSpace(pos)
				local size = h.Size
				if math.abs(rel.X) < size.X / 2 and math.abs(rel.Z) < size.Z / 2 + 2 and rel.Y < size.Y / 2 then
					local dir = h:GetAttribute("Dir") or Vector3.zero
					accel += dir * (h:GetAttribute("Strength") or 0) + Vector3.new(0, 60, 0)
				end
			end
		end
	end
	local now = os.clock()
	for i = #timedPushes, 1, -1 do
		local t = timedPushes[i]
		if now > t.Until then
			table.remove(timedPushes, i)
		elseif t.Accel then
			accel += t.Accel * 4
		elseif t.PullTo then
			local rel = (t.PullTo - pos) * Vector3.new(1, 0, 1)
			if rel.Magnitude > 1 then
				accel += rel.Unit * t.Strength * 4
			end
		end
	end
	force.Force = accel * root.AssemblyMass
end)

-- =====================================================================
-- Carrying an egg (or holding an egg / pet from the hotbar): arms hugging it in
-- front (drawn on every screen for every player)
-- =====================================================================
do
	local function joints(char)
		local list = {}
		local ru, lu = char:FindFirstChild("RightUpperArm"), char:FindFirstChild("LeftUpperArm")
		if ru and lu then
			local r, l = ru:FindFirstChild("RightShoulder"), lu:FindFirstChild("LeftShoulder")
			-- hug: upper arms forward and a little in, elbows bent so the hands wrap round the egg
			if r then
				table.insert(list, { r, CFrame.Angles(math.rad(62), math.rad(-18), math.rad(-8)) })
			end
			if l then
				table.insert(list, { l, CFrame.Angles(math.rad(62), math.rad(18), math.rad(8)) })
			end
			local re, le = char:FindFirstChild("RightLowerArm"), char:FindFirstChild("LeftLowerArm")
			if re and re:FindFirstChild("RightElbow") then
				table.insert(list, { re.RightElbow, CFrame.Angles(math.rad(38), 0, 0) })
			end
			if le and le:FindFirstChild("LeftElbow") then
				table.insert(list, { le.LeftElbow, CFrame.Angles(math.rad(38), 0, 0) })
			end
			local rw, lw = char:FindFirstChild("RightHand"), char:FindFirstChild("LeftHand")
			if rw and rw:FindFirstChild("RightWrist") then
				table.insert(list, { rw.RightWrist, CFrame.Angles(0, 0, math.rad(25)) })
			end
			if lw and lw:FindFirstChild("LeftWrist") then
				table.insert(list, { lw.LeftWrist, CFrame.Angles(0, 0, math.rad(-25)) })
			end
		else
			local torso = char:FindFirstChild("Torso")
			if torso then
				local r, l = torso:FindFirstChild("Right Shoulder"), torso:FindFirstChild("Left Shoulder")
				if r then
					table.insert(list, { r, CFrame.Angles(0, 0, math.rad(80)) })
				end
				if l then
					table.insert(list, { l, CFrame.Angles(0, 0, math.rad(-80)) })
				end
			end
		end
		return list
	end
	-- runs after the Animator each frame (PreSimulation), so the pose replaces the arm swing
	RunService.PreSimulation:Connect(function()
		for _, plr in ipairs(Players:GetPlayers()) do
			local char = plr.Character
			if
				char
				and (
					(plr:GetAttribute("CarryCount") or 0) > 0
					or plr:GetAttribute("Holding") ~= nil
					or char:FindFirstChild("HeldPet") ~= nil -- (a pet picked in the hotbar: arms up holding it)
				)
			then
				for _, j in ipairs(joints(char)) do
					pcall(function()
						j[1].Transform = j[2]
					end)
				end
			end
		end
	end)
end

-- server-made world sounds follow the SFX setting
workspace.DescendantAdded:Connect(function(d)
	if d:IsA("Sound") then
		local group = SoundService:FindFirstChild("SFX")
		if group and group:IsA("SoundGroup") then
			d.SoundGroup = group
		end
	end
end)

-- =====================================================================
-- Music follows the game phase
-- =====================================================================
-- hub = happy, each stage = its own track, a disaster chasing you = chase music
-- the hub goes quiet from late dusk (when the crickets start) until morning
hubIsQuiet = function()
	if GameState:GetAttribute("Night") == true then
		return true
	end
	local server = workspace:GetServerTimeNow()
	local dayLen = GameState:GetAttribute("DayLength") or Config.DayLength
	local left = (GameState:GetAttribute("DayEnds") or server) - server
	return left / dayLen < 0.03
end
-- PRELOAD every treadmill look and pen theme kit (mesh + texture): an upgrade swaps them in instantly instead of
-- the new one being invisible for a moment while it downloads (owner: "it should instantly switch and be there")
task.spawn(function()
	local ids = {}
	local okL, Looks = pcall(require, ReplicatedStorage:WaitForChild("TreadmillLooks", 30))
	if okL and type(Looks) == "table" then
		for _, L in ipairs(Looks) do
			local sm = Instance.new("SpecialMesh") -- (as a mesh: see the other treadmill preload)
			sm.MeshType = Enum.MeshType.FileMesh
			sm.MeshId = L.MeshId or ""
			sm.TextureId = L.TextureID or ""
			table.insert(ids, sm)
		end
	end
	local assets = ReplicatedStorage:WaitForChild("V17Assets", 30)
	for _, folder in ipairs({ "PenKits", "TreadKits" }) do
		local kits = assets and assets:FindFirstChild(folder)
		for _, d in ipairs(kits and kits:GetDescendants() or {}) do
			if d:IsA("MeshPart") then
				table.insert(ids, d) -- (preloading the part itself fetches its mesh + texture)
			end
		end
	end
	pcall(function()
		game:GetService("ContentProvider"):PreloadAsync(ids)
	end)
end)

-- load the sounds that must land on cue in the background (a first play otherwise starts ~0.3 s late)
task.spawn(function()
	local list = {}
	for _, name in ipairs({
		"GuardianNotice",
		"Alert",
		"Countdown",
		"Announce",
		"Death",
		"Survive",
		"HatchTap",
		"HatchCrack",
		"HatchPop",
		"HatchFanfare1",
		"HatchFanfare2",
		"HatchFanfare3",
		"HatchFanfare4",
	}) do
		local d = Config.Sounds[name]
		if d and d.Id then
			local snd = Instance.new("Sound") -- (as a Sound: a bare id string is fetched as an image)
			snd.SoundId = d.Id
			table.insert(list, snd)
		end
	end
	pcall(function()
		game:GetService("ContentProvider"):PreloadAsync(list)
	end)
end)

-- the Eternal / Cosmic rarity words shimmer (their gradient slides across, back and forth)
RunService.RenderStepped:Connect(function()
	local t = os.clock()
	for _, g in ipairs(CollectionService:GetTagged("RarityShimmer")) do
		if g.Rotation == 90 then -- (a top/bottom split - Secret, Legendary: it slides up and down)
			g.Offset = Vector2.new(0, math.sin(t * 1.6) * 0.25)
		else
			g.Offset = Vector2.new(math.sin(t * 1.6) * 0.45, 0)
		end
	end
	-- OMEGA: a glitch burst every so often - the word jumps sideways and flickers for a few frames
	local burst = (t % 1.7) < 0.12
	for _, l in ipairs(CollectionService:GetTagged("RarityGlitch")) do
		local home = l:GetAttribute("Home")
		if typeof(home) == "UDim2" then
			l.Position = burst and (home + UDim2.fromOffset(math.random(-6, 6), math.random(-2, 2))) or home
			l.TextTransparency = (burst and math.random() < 0.35) and 0.6 or 0
		end
	end
end)

local wasInStage = false
local function updateMusic()
	if os.clock() < flungUntil then
		return -- being flung home over the stages: keep what's playing until you land
	end
	if player:GetAttribute("Chased") then
		SoundFX.Music("ChaseMusic", 0.4)
		return
	end
	-- in a raid (you joined it and you're still standing): battle music
	if (player:GetAttribute("RaidHP") or 0) > 0 then
		local r = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		if r and r.Position.Z < Config.SafeZoneZ then
			-- this boss's own battle track (Config.Sounds.RaidMusic<Stage>), else the chase music
			local raidKey = GameState:GetAttribute("Raid")
			local track = raidKey and ("RaidMusic" .. tostring(raidKey))
			SoundFX.Music((track and Config.Sounds[track]) and track or "ChaseMusic", 0.4)
			wasInStage = true
			return
		end
	end
	local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
	if root and root.Position.Z < Config.SafeZoneZ then
		-- the stage you're in plays its own track (falls back to the general stage music)
		local st = Config.StageAt(root.Position.Z)
		local key = st and ("Music" .. st.Key)
		SoundFX.Music((key and Config.Sounds[key]) and key or "StageMusic")
		wasInStage = true
		return
	end
	-- back in the safe zone from a stage: the stage's track cuts out fast (it used to linger ~4 s),
	-- and so does every disaster sound still ringing out (thunder, rock bursts, wind...)
	local out = wasInStage and 0.6 or nil
	if wasInStage then
		SoundFX.StopAllLoops()
		SoundFX.StopNamed(DISASTER_SFX)
	end
	wasInStage = false
	if hubIsQuiet() then
		SoundFX.Music(nil, 3, out) -- night at the hub: the music fades out, only the crickets
	else
		SoundFX.Music({ "LobbyMusic", "LobbyMusic2" }, out and 2 or 4, out) -- morning: fades back in
	end
end
player:GetAttributeChangedSignal("Chased"):Connect(updateMusic)
task.spawn(function()
	while true do
		updateMusic()
		task.wait(0.25) -- (quick to notice you crossed the safe line)
	end
end)

-- =====================================================================
-- SHADOW CROWS: a flock of black crows circling and gliding over the Shadow stage
-- (your screen only, built from blocks, only while you're near Shadow). Their caws come from them.
-- =====================================================================
local shadowCrowPos -- (BIOME AMBIENCE below plays the Shadow caws from a crow)
do
	local shadow
	for _, st in ipairs(Config.Stages) do
		if st.Key == "Shadow" then
			shadow = st
		end
	end
	local BLACK, DARK, BEAK, EYE =
		Color3.fromRGB(18, 16, 22), Color3.fromRGB(34, 30, 42), Color3.fromRGB(60, 56, 64), Color3.fromRGB(190, 90, 255)
	local folder, crows = nil, {}
	local function part(model, size, color, shape)
		local p = Instance.new("Part")
		p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.CastShadow = true, false, false, false, false
		p.Size, p.Color, p.Material = size, color, Enum.Material.SmoothPlastic
		if shape then
			local m = Instance.new("SpecialMesh")
			m.MeshType = shape
			m.Parent = p
		end
		p.Parent = model
		return p
	end
	local function makeCrow(s)
		local m = Instance.new("Model")
		m.Name = "Crow"
		local c = {
			Model = m,
			body = part(m, Vector3.new(1.3, 1.1, 2.6) * s, BLACK, Enum.MeshType.Sphere),
			head = part(m, Vector3.new(1, 1, 1) * s, BLACK, Enum.MeshType.Sphere),
			beak = part(m, Vector3.new(0.3, 0.3, 0.8) * s, BEAK),
			eyeL = part(m, Vector3.new(0.18, 0.18, 0.18) * s, EYE),
			eyeR = part(m, Vector3.new(0.18, 0.18, 0.18) * s, EYE),
			tail = part(m, Vector3.new(1, 0.15, 1.2) * s, DARK),
			wingL = part(m, Vector3.new(2.8, 0.15, 1.3) * s, DARK),
			wingR = part(m, Vector3.new(2.8, 0.15, 1.3) * s, DARK),
			tipL = part(m, Vector3.new(1.6, 0.12, 0.9) * s, BLACK),
			tipR = part(m, Vector3.new(1.6, 0.12, 0.9) * s, BLACK),
			s = s,
		}
		c.eyeL.Material, c.eyeR.Material = Enum.Material.Neon, Enum.Material.Neon
		c.parts = { c.body, c.head, c.beak, c.eyeL, c.eyeR, c.tail, c.wingL, c.wingR, c.tipL, c.tipR }
		return c
	end
	local function spawnFlock()
		folder = Instance.new("Folder")
		folder.Name = "ShadowCrows"
		local zMid, zLen = (shadow.Z0 + shadow.Z1) / 2, math.abs(shadow.Z1 - shadow.Z0)
		for i = 1, 8 do
			local c = makeCrow(1.2 + math.random() * 0.5)
			-- each one circles its own spot over the stage (some low over the graves, some high)
			c.centre = Vector3.new(math.random(-50, 50), 0, zMid + (math.random() - 0.5) * zLen * 0.85)
			c.r = 14 + math.random() * 22
			c.h = 24 + math.random() * 26
			c.a = math.random() * math.pi * 2
			c.speed = (0.35 + math.random() * 0.25) * (math.random() < 0.5 and -1 or 1)
			c.phase = math.random() * 10
			c.Model.Parent = folder
			table.insert(crows, c)
		end
		folder.Parent = workspace
	end
	local function removeFlock()
		if folder then
			folder:Destroy()
		end
		folder, crows = nil, {}
	end
	local function wingCF(base, side, s, angle)
		-- the wing hinges at the body's side, the tip hinges at the wing's end (bends further)
		local hinge = base * CFrame.new(side * 0.55 * s, 0.2 * s, 0) * CFrame.Angles(0, 0, side * angle)
		local wing = hinge * CFrame.new(side * 1.4 * s, 0, 0)
		local tip = hinge
			* CFrame.new(side * 2.8 * s, 0, 0)
			* CFrame.Angles(0, 0, side * angle * 0.6)
			* CFrame.new(side * 0.8 * s, 0, 0.15 * s)
		return wing, tip
	end
	local parts, cfs = {}, {}
	RunService.RenderStepped:Connect(function(dt)
		local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		local near = shadow and root and root.Position.Z < shadow.Z0 + 80 and root.Position.Z > shadow.Z1 - 40
		if near and not folder then
			spawnFlock()
		elseif not near and folder then
			removeFlock()
		end
		if not folder then
			return
		end
		local t = os.clock()
		table.clear(parts)
		table.clear(cfs)
		for _, c in ipairs(crows) do
			c.a += c.speed * dt
			local pos = c.centre
				+ Vector3.new(math.cos(c.a) * c.r, c.h + math.sin(t * 0.6 + c.phase) * 3, math.sin(c.a) * c.r)
			local tangent = Vector3.new(-math.sin(c.a), 0, math.cos(c.a)) * math.sign(c.speed)
			local bank = -math.sign(c.speed) * math.rad(18)
			local base = CFrame.lookAt(pos, pos + tangent) * CFrame.Angles(0, 0, bank)
			-- flap for a few beats, then glide with the wings held up in a V
			local cycle = (t + c.phase) % 5
			local angle = cycle < 2 and math.sin((t + c.phase) * 9) * math.rad(40) or math.rad(12)
			local s = c.s
			local wl, tl = wingCF(base, -1, s, angle)
			local wr, tr = wingCF(base, 1, s, angle)
			local head = base * CFrame.new(0, 0.3 * s, -1.5 * s)
			local list = {
				base,
				head,
				head * CFrame.new(0, -0.1 * s, -0.75 * s),
				head * CFrame.new(-0.3 * s, 0.15 * s, -0.35 * s),
				head * CFrame.new(0.3 * s, 0.15 * s, -0.35 * s),
				base * CFrame.new(0, 0.05 * s, 1.6 * s) * CFrame.Angles(math.rad(-8), 0, 0),
				wl,
				wr,
				tl,
				tr,
			}
			for i, p in ipairs(c.parts) do
				table.insert(parts, p)
				table.insert(cfs, list[i])
			end
		end
		workspace:BulkMoveTo(parts, cfs, Enum.BulkMoveMode.FireCFrameChanged)
	end)
	-- the Shadow caws come from a crow overhead (BIOME AMBIENCE asks for one)
	shadowCrowPos = function()
		if #crows == 0 then
			return nil
		end
		return crows[math.random(#crows)].body.Position
	end
end

-- =====================================================================
-- RAINBOW SECRET EGGS: their aura + ring cycle through every colour (parts tagged RainbowCycle)
-- =====================================================================
-- STORM EGGS: their little lightning bolt flickers on and off
task.spawn(function()
	while true do
		for _, p in ipairs(CollectionService:GetTagged("StormBolt")) do
			if p:IsA("BasePart") then
				p.Transparency = math.random() < 0.35 and 0 or 1
			end
		end
		task.wait(0.09 + math.random() * 0.12)
	end
end)
RunService.RenderStepped:Connect(function()
	local t = os.clock() * 0.35
	for _, p in ipairs(CollectionService:GetTagged("RainbowCycle")) do
		if p:IsA("BasePart") then
			p.Color = Color3.fromHSV((t + (p:GetAttribute("HueOffset") or 0)) % 1, 0.8, 1)
		end
	end
end)

-- =====================================================================
-- SPEED POTION: whoever has one on gets a glowing streak behind them while they run (everyone sees it)
-- =====================================================================
do
	local function setStreak(plr, on)
		local root = plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
		if not root then
			return
		end
		local tr = root:FindFirstChild("SpeedPotionTrail")
		if on and not tr then
			local a0 = Instance.new("Attachment")
			a0.Name = "SpeedTrailTop"
			a0.Position = Vector3.new(0, 1.6, 0.4)
			a0.Parent = root
			local a1 = Instance.new("Attachment")
			a1.Name = "SpeedTrailBottom"
			a1.Position = Vector3.new(0, -2.2, 0.4)
			a1.Parent = root
			tr = Instance.new("Trail")
			tr.Name = "SpeedPotionTrail"
			tr.Attachment0, tr.Attachment1 = a0, a1
			tr.Color = ColorSequence.new(Color3.fromRGB(120, 230, 255), Color3.fromRGB(60, 120, 255))
			tr.Transparency =
				NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.1), NumberSequenceKeypoint.new(1, 1) })
			tr.Lifetime = 0.55
			tr.MinLength = 0.1
			tr.LightEmission = 1
			tr.FaceCamera = true
			tr.Parent = root
			local e = Instance.new("ParticleEmitter") -- blue sparks flicking off you
			e.Name = "SpeedTrailSparks"
			e.Texture = "rbxasset://textures/particles/sparkles_main.dds"
			e.Color = ColorSequence.new(Color3.fromRGB(140, 220, 255))
			e.LightEmission = 1
			e.Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.6), NumberSequenceKeypoint.new(1, 0) })
			e.Lifetime = NumberRange.new(0.3, 0.5)
			e.Rate = 18
			e.Speed = NumberRange.new(1, 3)
			e.SpreadAngle = Vector2.new(180, 180)
			e.Parent = a0
		elseif not on and tr then
			tr:Destroy()
			for _, n in ipairs({ "SpeedTrailTop", "SpeedTrailBottom" }) do
				local a = root:FindFirstChild(n)
				if a then
					a:Destroy()
				end
			end
		end
	end
	task.spawn(function()
		while true do
			for _, plr in ipairs(Players:GetPlayers()) do
				setStreak(plr, plr:GetAttribute("SpeedPotion") == true)
			end
			task.wait(0.5)
		end
	end)
end

-- =====================================================================
-- BIOME AMBIENCE: each stage sounds like that place (Config.Biome)
-- a quiet looping bed under the stage track + one-shots (ravens, wolves, bubbles...)
-- from a random spot around you. Never in the safe zone; cut when you leave.
-- =====================================================================
do
	local sfxGroup = SoundService:FindFirstChild("SFX")
	local bed, bedKey = nil, nil
	local spots = {} -- playing one-shots (stopped when you leave the stage)
	local nextSpot = 0
	local function fade(s, t)
		if not s or not s.Parent then
			return
		end
		local tw = TweenService:Create(s, TweenInfo.new(t), { Volume = 0 })
		tw.Completed:Connect(function()
			s:Destroy()
		end)
		tw:Play()
		task.delay(t + 0.3, function()
			if s.Parent then
				s:Destroy()
			end
		end)
	end
	local function newSound(d, parent)
		local s = Instance.new("Sound")
		s.SoundId = d.Id
		s.Volume = d.Volume or 0.4
		s.PlaybackSpeed = (d.Speed or 1) * (0.92 + math.random() * 0.16)
		s.SoundGroup = sfxGroup
		s.Parent = parent
		return s
	end
	local function setBed(key)
		if key == bedKey then
			return
		end
		bedKey = key
		if bed then
			fade(bed, 0.6)
			bed = nil
		end
		local b = key and Config.Biome[key]
		if b and b.Bed then
			bed = newSound(b.Bed, SoundService)
			bed.PlaybackSpeed = b.Bed.Speed or 1
			bed.Looped = true
			local target = bed.Volume
			bed.Volume = 0
			bed:Play()
			TweenService:Create(bed, TweenInfo.new(2), { Volume = target }):Play()
		end
	end
	local function clearSpots()
		for s in pairs(spots) do
			fade(s, 0.4)
		end
		table.clear(spots)
	end
	local function playSpot(b, root)
		local d = b.Spots[math.random(#b.Spots)]
		local a = math.random() * math.pi * 2
		local r = 25 + math.random() * 35
		local at = Instance.new("Attachment")
		at.WorldPosition = root.Position + Vector3.new(math.cos(a) * r, 4 + math.random() * 10, math.sin(a) * r)
		local crow = b == Config.Biome.Shadow and shadowCrowPos and shadowCrowPos()
		if crow then
			at.WorldPosition = crow -- the caw comes from a crow you can see
		end
		at.Parent = workspace.Terrain
		local s = newSound(d, at)
		s.RollOffMode = Enum.RollOffMode.InverseTapered
		s.RollOffMinDistance = 40
		s.RollOffMaxDistance = 200
		spots[s] = true
		s:Play()
		local len = d.Len or 12
		task.delay(len, function()
			if spots[s] then
				spots[s] = nil
				fade(s, 0.8)
			end
		end)
		s.Destroying:Connect(function()
			spots[s] = nil
			task.defer(function() -- (not mid-destroy: its parent can't be pulled out from under it)
				at:Destroy()
			end)
		end)
		s.Ended:Connect(function()
			spots[s] = nil
			s:Destroy()
		end)
	end
	task.spawn(function()
		while true do
			task.wait(0.3)
			local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
			local key = nil
			if root and root.Position.Z < Config.SafeZoneZ and os.clock() >= flungUntil then
				local st = Config.StageAt(root.Position.Z)
				key = st and Config.Biome[st.Key] and st.Key or nil
			end
			if key ~= bedKey then
				clearSpots()
				local b = key and Config.Biome[key]
				nextSpot = os.clock() + (b and b.Every[1] * 0.4 or 0) -- the first one comes a bit sooner
			end
			setBed(key)
			local b = key and Config.Biome[key]
			if b and b.Spots and #b.Spots > 0 and os.clock() >= nextSpot then
				playSpot(b, root)
				nextSpot = os.clock() + b.Every[1] + math.random() * (b.Every[2] - b.Every[1])
			end
		end
	end)
end

-- while your character is still loading, show a nice view of the lobby
-- (otherwise the camera sits wherever Roblox starts it - often inside a wall)
task.spawn(function()
	local plr = game:GetService("Players").LocalPlayer
	local cam = workspace.CurrentCamera
	if plr.Character and plr.Character:FindFirstChild("HumanoidRootPart") then
		return
	end
	cam.CameraType = Enum.CameraType.Scriptable
	cam.CFrame = CFrame.lookAt(Vector3.new(0, 70, 190), Vector3.new(0, 6, 20))
	local char = plr.Character or plr.CharacterAdded:Wait()
	local hum = char:WaitForChild("Humanoid", 10)
	cam.CameraType = Enum.CameraType.Custom
	if hum then
		cam.CameraSubject = hum
	end
end)

-- =====================================================================
-- Pets living in the pens. The server only lists them on each pen
-- ("Name:Level:Income,..."); every player's screen draws them and lets
-- them wander around, with a name tag and their cash per second.
-- =====================================================================
task.spawn(function()
	local pens = workspace:WaitForChild("Hub"):WaitForChild("Pens")
	local holder = Instance.new("Folder")
	holder.Name = "PenPets"
	holder.Parent = workspace
	-- hover a pet (mouse) or tap it (phone) to see its KG
	do
		local UIS = game:GetService("UserInputService")
		local params = RaycastParams.new()
		params.FilterType = Enum.RaycastFilterType.Include
		params.FilterDescendantsInstances = { holder }
		local shown, tapUntil = nil, 0
		local function petAt(p, isScreen)
			local cam = workspace.CurrentCamera
			local ray = isScreen and cam:ScreenPointToRay(p.X, p.Y) or cam:ViewportPointToRay(p.X, p.Y)
			local hit = workspace:Raycast(ray.Origin, ray.Direction * 400, params)
			local m = hit and hit.Instance
			while m and m.Parent ~= holder do
				m = m.Parent
			end
			return m
		end
		local function show(m)
			if shown == m then
				return
			end
			if shown and shown.Parent then
				local t = shown:FindFirstChild("KGTag")
				if t then
					t.Enabled = false
				end
			end
			shown = m
			if m then
				local t = m:FindFirstChild("KGTag")
				if t then
					t.Enabled = true
					-- (it pops in)
					local pop = t:FindFirstChild("Pop")
					if pop then
						pop.Scale = 0.4
						TweenService:Create(pop, TweenInfo.new(0.22, Enum.EasingStyle.Back), { Scale = 1 }):Play()
					end
				end
			end
		end
		RunService.RenderStepped:Connect(function()
			if UIS.TouchEnabled and not UIS.MouseEnabled then
				if os.clock() > tapUntil then
					show(nil)
				end
				return
			end
			show(petAt(UIS:GetMouseLocation()))
		end)
		UIS.TouchTapInWorld:Connect(function(pos, processed)
			if processed then
				return
			end
			local m = petAt(pos, true)
			if m then
				tapUntil = os.clock() + 3
			end
			show(m)
		end)
	end
	local states = {}
	local rng = Random.new()
	local bubble, firePuff

	local function groundPoint(area, inset)
		local half = area.Size / 2
		-- (owner 2026-10-28: "all of them are just clutered together" - giants were kept to the middle 40% of the pen;
		-- now every pet may roam at least 75% of it, a giant's tail / wings hanging over the fence is fine)
		local ix = math.min(inset or 0, half.X * 0.25)
		local iz = math.min(inset or 0, half.Z * 0.25)
		return (area.CFrame * CFrame.new(
			rng:NextNumber(-half.X + ix, half.X - ix),
			-half.Y,
			rng:NextNumber(-half.Z + iz, half.Z - iz)
		)).Position
	end
	-- keep a pet's whole body inside its pen (big pets used to wander with half their body through the wall)
	local function keepInside(p)
		local area = p.Area
		if not area or not area.Parent then
			return
		end
		local half = area.Size / 2
		local r = p.Radius or 0
		local lp = area.CFrame:PointToObjectSpace(p.Pos)
		local ix, iz = math.min(r, half.X * 0.25), math.min(r, half.Z * 0.25) -- (always 75% of the pen to roam)
		local x = math.clamp(lp.X, -half.X + ix, half.X - ix)
		local z = math.clamp(lp.Z, -half.Z + iz, half.Z - iz)
		-- room left before its body touches a wall (tricks that move it - zoomies, swoops - stay inside this)
		p.Slack = math.max(0, math.min(half.X - ix - math.abs(x), half.Z - iz - math.abs(z)))
		if x ~= lp.X or z ~= lp.Z then
			p.Pos = area.CFrame:PointToWorldSpace(Vector3.new(x, lp.Y, z))
			return true -- (it was pushed back: its target is out of reach)
		end
		return false
	end

	-- the next place to wander to: of a few random spots, prefer one roughly AHEAD (animals rarely do U-turns)
	-- the real floor under a pen's roam area (the area's bottom sits a little below the floor's top surface)
	local floorLift = {}
	local function liftOf(area)
		local v = floorLift[area]
		if v == nil then
			local rp = RaycastParams.new()
			rp.FilterType = Enum.RaycastFilterType.Exclude
			local skip = { area }
			local pp = workspace:FindFirstChild("PenPets")
			if pp then
				table.insert(skip, pp)
			end
			for _, plr in ipairs(Players:GetPlayers()) do
				if plr.Character then
					table.insert(skip, plr.Character)
				end
			end
			rp.FilterDescendantsInstances = skip
			local bottom = area.Position.Y - area.Size.Y / 2
			local hit =
				workspace:Raycast(area.Position + Vector3.new(0, area.Size.Y / 2 + 3, 0), Vector3.new(0, -30, 0), rp)
			v = hit and math.clamp(hit.Position.Y - bottom, -1, 2) or 0
			floorLift[area] = v
		end
		return v
	end

	local function nextTarget(p)
		local best, bestScore = nil, -math.huge
		for _ = 1, 8 do
			local q = groundPoint(p.Area, p.Radius)
			local d = Vector3.new(q.X - p.Pos.X, 0, q.Z - p.Pos.Z)
			if d.Magnitude > 2 then
				local score = p.Dir:Dot(d.Unit) + rng:NextNumber(0, 0.8)
				-- never pick a spot another pet is standing on or heading to (they'd bump and get stuck)
				for _, o in ipairs(p.Mates or {}) do
					if o ~= p then
						local room = ((p.CollideR or p.Radius or 2) + (o.CollideR or o.Radius or 2)) * 0.8
						for _, at in ipairs({ o.Pos, o.Target }) do
							if at then
								local gap = Vector2.new(q.X - at.X, q.Z - at.Z).Magnitude
								if gap < room then
									score -= 4 * (1 - gap / room) + 1
								end
							end
						end
					end
				end
				if score > bestScore then
					best, bestScore = q, score
				end
			end
		end
		return best or groundPoint(p.Area, p.Radius)
	end

	local tagScales = setmetatable({}, { __mode = "k" })
	RunService.RenderStepped:Connect(function()
		local cam = workspace.CurrentCamera
		local cp = cam and cam.CFrame.Position
		-- (a billboard's size is in screen pixels: on a phone - ~400 px tall - the tags covered half the screen, owner
		-- 2026-10-29 "this is how mobile looks". They scale with the screen height too: full size at 1080 px)
		local screen = cam and math.clamp(cam.ViewportSize.Y / 1080, 0.45, 1) or 1
		for bb, holder in pairs(tagScales) do
			local a = bb.Adornee
			if not bb.Parent or not a then
				tagScales[bb] = nil
			elseif bb.Enabled and cp then
				local k = math.clamp(26 / math.max((a.Position - cp).Magnitude, 1), 0.35, 1) * screen
				local us = holder:FindFirstChildOfClass("UIScale")
				if us and math.abs(us.Scale - k) > 0.01 then
					us.Scale = k
				end
			end
		end
	end)
	local function tag(model, def, income, scale, mi, kg, gender, lockSt)
		local bb = Instance.new("BillboardGui")
		local big = math.clamp(scale / 4, 0.8, 1.1) -- labels stay readable, never huge
		-- (the top rarities get a bigger tag - the reference's Secret tag is huge)
		big *= Config.RarityAtLeast(def.Rarity, "Secret") and 1.45 or Config.RarityAtLeast(def.Rarity, "Cosmic") and 1.3 or Config.RarityAtLeast(
			def.Rarity,
			"Mythic"
		) and 1.15 or 1
		-- (owner: "make the upper part look more like this ... i like the bold, like the cash and rarity"): the RARITY in
		-- big chunky letters in its colour (light -> dark gradient), the pet's name small, the CASH big + bold green,
		-- every line with a thick dark outline
		big *= 1.6 -- (the reference's tags are BIG)
		-- (twice as tall, the lines in the TOP half: the billboard's centre = the tag's BOTTOM edge, pinned just over the
		-- pet's head - owner "make sure it stays up above the pet look its inside": centred, a tall tag sank into the pet
		-- from further away, since its size is in screen pixels)
		bb.Size = UDim2.fromOffset(200 * big, 2 * 86 * big)
		local cf, ext = model:GetBoundingBox()
		local top = (cf.Position.Y + ext.Y / 2) - model.PrimaryPart.Position.Y
		-- (owner, a giant pet: "big pet speed and kg u cant even see"): on a HUGE pet the tag sat on its far-away top -
		-- off the screen and past the 75-stud cut-off. Now it stops at head height and draws over the pet, and the
		-- cut-off grows with the pet
		local huge = top > 14
		bb.StudsOffsetWorldSpace = Vector3.new(0, huge and 14 or (top + 0.4), 0)
		bb.AlwaysOnTop = huge
		bb.MaxDistance = math.max(75, ext.Magnitude * 2.5)
		bb.LightInfluence = 0
		bb.Name = "PetTag" -- (⚙️ Settings > Pet labels switches these)
		bb.Enabled = player:GetAttribute("Set_PetTags") ~= false
		bb.Adornee = model.PrimaryPart
		-- (owner 2026-10-29: "make them smaller its visually hurting like im far away right now and i see all these
		-- labels": the size is in screen pixels, so a tag 60 studs off was as big as one at your feet. The lines sit in
		-- a holder that shrinks with distance - full size up close, down to 35% far off - see the tag-scale loop)
		local holder = Instance.new("Frame")
		holder.Name = "Lines"
		holder.BackgroundTransparency = 1
		holder.Size = UDim2.fromScale(1, 0.5) -- (the lines fill the top half)
		holder.AnchorPoint = Vector2.new(0.5, 1)
		holder.Position = UDim2.fromScale(0.5, 0.5) -- (its bottom edge = the billboard's centre = just over the head)
		Instance.new("UIScale").Parent = holder
		holder.Parent = bb
		tagScales[bb] = holder
		local function line(text, y, h, color, strokeColor, thick)
			local l = Instance.new("TextLabel")
			l.BackgroundTransparency = 1
			l.Size = UDim2.new(1, 0, 0, h * big)
			l.Position = UDim2.fromOffset(0, y * big)
			l.Text = text
			l.TextScaled = true
			l.FontFace = Font.new("rbxasset://fonts/families/FredokaOne.json", Enum.FontWeight.Bold)
			l.TextColor3 = Color3.new(1, 1, 1)
			local g = Instance.new("UIGradient")
			g.Rotation = 90
			g.Color = ColorSequence.new(color:Lerp(Color3.new(1, 1, 1), 0.35), color:Lerp(Color3.new(0, 0, 0), 0.15))
			g.Parent = l
			local st = Instance.new("UIStroke")
			st.Thickness = thick * big
			st.Color = strokeColor
			st.LineJoinMode = Enum.LineJoinMode.Round
			st.Parent = l
			l.Parent = holder
		end
		local rcol = mi and mi.Color or Config.RarityColors[def.Rarity] or Color3.new(1, 1, 1)
		line(
			mi and (mi.Icon .. " " .. mi.Name .. " " .. def.Rarity) or def.Rarity,
			0,
			30,
			rcol,
			rcol:Lerp(Color3.fromRGB(10, 8, 16), 0.8),
			3
		)
		line(def.Name, 30, 18, Color3.new(1, 1, 1), Color3.fromRGB(20, 18, 28), 2)
		if lockSt then -- (locked since a rebirth: where it needs you to get, in gold, instead of its cash)
			line("🔒 Reach " .. lockSt.Name, 50, 32, Color3.fromRGB(255, 214, 80), Color3.fromRGB(60, 40, 6), 3.5)
		else
			line(
				"$" .. Config.Format(income) .. "/s",
				50,
				32,
				Color3.fromRGB(110, 255, 90),
				Color3.fromRGB(14, 60, 10),
				3.5
			)
		end
		-- KG + gender: only pops up when you hover (or tap) the pet - a clean pill IN THE MIDDLE of the pet (owner:
		-- "make the kg ui better and in the middle of the pet", "keep it simple but just better"): a gender badge and
		-- the KG in heavy type, ink outline, gradient + soft shadow, pops in
		local kb = Instance.new("BillboardGui")
		kb.Name = "KGTag"
		kb.Size = UDim2.fromOffset(170, 52)
		kb.AlwaysOnTop = true
		kb.LightInfluence = 0
		kb.Enabled = false
		kb.Adornee = model.PrimaryPart -- (the root sits in the middle of the pet's body)
		do
			local INK = Color3.fromRGB(20, 21, 28)
			local female = gender == "F"
			local accent = female and Color3.fromRGB(255, 120, 190) or Color3.fromRGB(80, 165, 255)
			local function stroke(parent, px, border)
				local st = Instance.new("UIStroke")
				st.Color = INK
				st.Thickness = px
				st.ApplyStrokeMode = border and Enum.ApplyStrokeMode.Border or Enum.ApplyStrokeMode.Contextual
				st.Parent = parent
			end
			local function shade(parent, dark)
				local g = Instance.new("UIGradient")
				g.Rotation = 90
				g.Color = ColorSequence.new(Color3.new(1, 1, 1), Color3.fromRGB(dark, dark, dark + 10))
				g.Parent = parent
			end
			local pop = Instance.new("UIScale")
			pop.Name = "Pop" -- (pops in when shown)
			pop.Parent = kb
			local sh = Instance.new("Frame")
			sh.Name = "Shadow"
			sh.Size = UDim2.new(1, -6, 1, -8)
			sh.Position = UDim2.fromOffset(3, 7)
			sh.BackgroundColor3 = Color3.fromRGB(14, 16, 34)
			sh.BackgroundTransparency = 0.3
			sh.BorderSizePixel = 0
			Instance.new("UICorner", sh).CornerRadius = UDim.new(1, 0)
			sh.Parent = kb
			local pill = Instance.new("Frame")
			pill.Name = "Pill"
			pill.Size = UDim2.new(1, -6, 1, -8)
			pill.Position = UDim2.fromOffset(3, 3)
			pill.BackgroundColor3 = Color3.fromRGB(44, 44, 58)
			pill.BorderSizePixel = 0
			Instance.new("UICorner", pill).CornerRadius = UDim.new(1, 0)
			stroke(pill, 3, true)
			shade(pill, 185)
			pill.Parent = kb
			-- gender badge
			local badge = Instance.new("Frame")
			badge.Name = "Gender"
			badge.AnchorPoint = Vector2.new(0, 0.5)
			badge.Size = UDim2.fromOffset(32, 32)
			badge.Position = UDim2.new(0, 5, 0.5, 0)
			badge.BackgroundColor3 = accent
			badge.BorderSizePixel = 0
			Instance.new("UICorner", badge).CornerRadius = UDim.new(1, 0)
			stroke(badge, 2, true)
			shade(badge, 200)
			badge.Parent = pill
			local g = Instance.new("TextLabel")
			g.BackgroundTransparency = 1
			g.Size = UDim2.fromScale(0.8, 0.8)
			g.Position = UDim2.fromScale(0.1, 0.06)
			g.FontFace = Font.new("rbxasset://fonts/families/GothamSSm.json", Enum.FontWeight.Heavy)
			g.TextScaled = true
			g.TextColor3 = Color3.new(1, 1, 1)
			g.Text = female and "♀" or "♂"
			stroke(g, 1.5)
			g.Parent = badge
			-- the KG, big
			local kl = Instance.new("TextLabel")
			kl.Name = "KG"
			kl.BackgroundTransparency = 1
			kl.Size = UDim2.new(1, -52, 1, -12)
			kl.Position = UDim2.fromOffset(42, 6)
			kl.FontFace = Font.new("rbxasset://fonts/families/GothamSSm.json", Enum.FontWeight.Heavy)
			kl.TextScaled = true
			kl.TextColor3 = Color3.new(1, 1, 1)
			kl.Text = Config.Format(kg or 1) .. " KG"
			stroke(kl, 2.5)
			local kg2 = Instance.new("UIGradient")
			kg2.Rotation = 90
			kg2.Color = ColorSequence.new(Color3.new(1, 1, 1), Color3.fromRGB(255, 226, 120))
			kg2.Parent = kl
			kl.Parent = pill
		end
		kb.Parent = model
		model:SetAttribute("IsPet", true)
		-- invisible box so the mouse / a tap can find the pet
		local hb = Instance.new("Part")
		hb.Name = "HoverBox"
		hb.Size = ext
		hb.CFrame = cf
		hb.Transparency = 1
		hb.Anchored, hb.CanCollide, hb.CanTouch, hb.CanQuery = true, false, false, true
		hb.Parent = model
		-- THE SPECIAL NAME TAGS: the rarity word wears its rarity's gradient (Config.RarityGradient). Secret is
		-- white over grey with a heavy black outline, Eternal shimmers teal -> pink -> purple
		local first = holder:FindFirstChildOfClass("TextLabel")
		local grad = Config.RarityGradient[def.Rarity]
		if first and not mi and grad then
			first.TextColor3 = Color3.new(1, 1, 1)
			-- (owner: "why isn't the secret animated": line() already put a plain gradient on the word, and a label with
			-- two UIGradients only draws one - the plain one won, so the rarity sweep never showed)
			for _, old in ipairs(first:GetChildren()) do
				if old:IsA("UIGradient") then
					old:Destroy()
				end
			end
			local g = Instance.new("UIGradient")
			if def.Rarity == "Secret" then -- (a hard split: the top half white, the bottom grey)
				g.Color = ColorSequence.new({
					ColorSequenceKeypoint.new(0, grad[1]),
					ColorSequenceKeypoint.new(0.52, grad[2]),
					ColorSequenceKeypoint.new(0.53, grad[3]),
					ColorSequenceKeypoint.new(1, grad[3]),
				})
				g.Rotation = 90
				local st = first:FindFirstChildOfClass("UIStroke")
				if st then
					st.Thickness = 3
				end
			else
				local kps = {}
				for i, col in ipairs(grad) do
					table.insert(kps, ColorSequenceKeypoint.new((i - 1) / (#grad - 1), col))
				end
				g.Color = ColorSequence.new(kps)
				g.Rotation = #grad > 2 and 0 or 90
			end
			-- (owner, a reference game's pet tags: "the cosmic is like animated" / "same with inferno its animated" -
			-- every rarity from Legendary up moves; Secret's white/grey split slides up and down)
			if
				def.Rarity == "Legendary"
				or def.Rarity == "Mythic"
				or def.Rarity == "Eternal"
				or def.Rarity == "Cosmic"
				or def.Rarity == "Omega"
				or def.Rarity == "Secret"
			then
				g:SetAttribute("Shimmer", true)
				CollectionService:AddTag(g, "RarityShimmer")
			end
			if def.Rarity == "Omega" then -- OMEGA: the word glitches (jumps and flickers now and then)
				first:SetAttribute("Home", first.Position)
				CollectionService:AddTag(first, "RarityGlitch")
			end
			g.Parent = first
		end
		bb.Parent = model
	end

	-- SHOWPIECE PETS (Pets3D model with OwnAnim, e.g. the Tempest Tri-Wyrm from tools/claude_design): the pen pet IS
	-- the hub showcase model, moved by the showcase's own animation (WyrmAnim) instead of the generic pet code.
	-- It stands its ground like the showcase (no roaming, no aura, no fire puffs, glows left as built).
	-- Joints come from each part's OwnJoint attribute (point in the part's space / its size).
	-- CLAUDE DESIGN PETS (tools/claude_design): moved by their OWN code, the same as their board - the idle sway,
	-- the walk cycle, each part round its design joint, and their tricks. Design units -> studs: U (from the Body).
	local function setupDesign(ent, m, rootCF)
		local body = m:FindFirstChild("Body")
		local U = body.Size.Y / (m:GetAttribute("BodyDesignH") or body.Size.Y)
		local rootD = m:GetAttribute("RootDesign")
		local D = { U = U, Parts = {} }
		local mn, mx = Vector3.new(math.huge, math.huge, math.huge), -Vector3.new(math.huge, math.huge, math.huge)
		for _, b in ipairs(ent.Body) do
			local part = b.Part
			local key = part.Name
			if string.sub(key, 1, 4) == "Glow" and m:FindFirstChild(string.sub(key, 5)) then
				key = string.sub(key, 5) -- (a glow rides on its part)
			end
			local owner = m:FindFirstChild(key)
			local mt = owner and owner:GetAttribute("MType")
			local e = { Part = part, Base = b.Base, Key = key }
			if mt then
				e.Type = mt
				e.Pivot = (owner:GetAttribute("DJoint") - rootD) * U
				e.Ph = owner:GetAttribute("MPh") or 0
				e.Sd = owner:GetAttribute("MSd") or 1
				e.Ax = (owner:GetAttribute("MAx") or Vector3.xAxis).Unit
				e.A = owner:GetAttribute("MA") or 0
				e.Sp = owner:GetAttribute("MSp") or 1
				e.Spin = owner:GetAttribute("MSpin") or 0
			end
			table.insert(D.Parts, e)
			if part.Material ~= Enum.Material.Neon then
				local h = part.Size / 2
				for _, sx in ipairs({ -1, 1 }) do
					for _, sy in ipairs({ -1, 1 }) do
						for _, sz in ipairs({ -1, 1 }) do
							local w = b.Base * Vector3.new(h.X * sx, h.Y * sy, h.Z * sz)
							mn, mx = mn:Min(w), mx:Max(w)
						end
					end
				end
			end
		end
		ent.Design = D
		-- a FLYER hovers: its lowest resting point is well above the floor (moths, birds, jellies, ghosts)
		D.Flyer = (mn.Y + rootD.Y * U) > 0.6 * U
		ent.FootOff = rootD.Y * U -- (design y = 0 is the floor: feet ON the ground, never floating)
		-- ITS VFX (pet_lib.js fx(): the same numbers as its board): particles + lights, sized to the pet
		local fxJson = m:GetAttribute("FX")
		if fxJson and fxJson ~= "[]" then
			local ok, list = pcall(function()
				return game:GetService("HttpService"):JSONDecode(fxJson)
			end)
			if ok and type(list) == "table" then
				local TEX = {
					spark = "rbxasset://textures/particles/sparkles_main.dds",
					fire = "rbxasset://textures/particles/fire_main.dds",
					smoke = "rbxasset://textures/particles/smoke_main.dds",
				}
				local function col(h)
					return Color3.fromRGB(math.floor(h / 65536) % 256, math.floor(h / 256) % 256, h % 256)
				end
				for i, f in ipairs(list) do
					if i > 6 then
						break -- (phones: never more than 6 effects on one pet)
					end
					local part = (f.part ~= "body" and (m:FindFirstChild(f.part) or m:FindFirstChild("Glow" .. f.part)))
						or body
					local holder = part
					if not f.onPart then
						local at = Instance.new("Attachment")
						at.Name = "FX_" .. f.preset
						local world = rootCF * ((Vector3.new(f.pos[1], f.pos[2], f.pos[3]) - rootD) * U)
						at.Position = part.CFrame:PointToObjectSpace(world)
						at.Parent = part
						holder = at
					end
					local e = Instance.new("ParticleEmitter")
					e.Name = "FX_" .. f.preset
					e.Texture = TEX[f.tex] or TEX.spark
					e.Color = ColorSequence.new(col(f.color), col(f.color2 or f.color))
					local a0 = f.alpha and f.alpha[1] or 0
					e.Transparency = NumberSequence.new({
						NumberSequenceKeypoint.new(0, a0),
						NumberSequenceKeypoint.new(1, 1),
					})
					e.Size = NumberSequence.new(math.max(f.size[1] * U, 0.01), math.max(f.size[2] * U, 0))
					e.Lifetime = NumberRange.new(f.life[1], f.life[2])
					e.Rate = f.rate
					e.Speed = NumberRange.new(f.speed[1] * U, f.speed[2] * U)
					e.SpreadAngle = Vector2.new(f.spread or 0, f.spread or 0)
					e.Acceleration = Vector3.new(f.accel[1], f.accel[2], f.accel[3]) * U
					e.LightEmission = f.tex == "smoke" and 0 or 1
					e.Rotation = NumberRange.new(0, 360)
					e.RotSpeed = NumberRange.new(-90, 90)
					if f.onPart then
						e.Shape = Enum.ParticleEmitterShape.Box
						e.ShapeStyle = Enum.ParticleEmitterShapeStyle.Surface
					end
					e.Parent = holder
					if f.light and holder:IsA("Attachment") then
						local l = Instance.new("PointLight")
						l.Color = col(f.color)
						l.Range = f.light * U
						l.Brightness = 1.6
						l.Parent = holder
					end
				end
			end
		end
		ent.RestMin, ent.RestMax = mn, mx
		ent.DesignHC = (mn.Y + mx.Y) / 2
		local ownActs = m:GetAttribute("OwnActs")
		if ownActs then
			local ok, list = pcall(function()
				return game:GetService("HttpService"):JSONDecode(ownActs)
			end)
			if ok and type(list) == "table" and #list > 0 then
				ent.OwnActs = list
				ent.DesignU = U
			end
		end
	end
	local function setupOwn(ent, m, rootCF)
		local body = m:FindFirstChild("Body")
		ent.Own = {}
		-- (1 design unit, as on the Claude Design page; a rebuilt model - the block Tri-Wyrm - says what its Body's height
		-- is in the ORIGINAL design's units: OwnBodyH)
		ent.OwnU = body and body.Size.Y / (m:GetAttribute("OwnBodyH") or 8.184) or ent.Scale
		ent.OwnGlows = {}
		local mn = math.huge
		for _, b in ipairs(ent.Body) do
			local part, nm = b.Part, b.Part.Name
			local grp, i, sd = "Body", 0, 0
			local h = string.match(nm, "^G?l?o?w?Head(%d)$")
			if h then
				grp, i = "Head", tonumber(h)
			elseif string.match(nm, "Wing[NP]$") then
				grp, sd = "Wing", string.sub(nm, -1) == "N" and -1 or 1
			elseif string.match(nm, "Tail$") then
				grp = "Tail"
			end
			local rel = part:GetAttribute("OwnJoint")
			table.insert(ent.Own, {
				Part = part,
				Base = b.Base,
				Grp = grp,
				I = i,
				Sd = sd,
				Joint = rel and (b.Base * (rel * part.Size)) or Vector3.zero,
			})
			if part.Material == Enum.Material.Neon then
				table.insert(ent.OwnGlows, { Part = part, Col = part.Color })
			elseif part.Transparency < 1 then
				local half = part.Size / 2
				for _, sx in ipairs({ -1, 1 }) do
					for _, sy in ipairs({ -1, 1 }) do
						for _, sz in ipairs({ -1, 1 }) do
							mn = math.min(mn, (b.Base * Vector3.new(half.X * sx, half.Y * sy, half.Z * sz)).Y)
						end
					end
				end
			end
		end
		if mn < math.huge then
			ent.FootOff = -mn
		end
		-- (owner: "fly around" - it roams the pen like every pet, taking off to fly and landing to do its tricks)
		ent.OwnNext = os.clock() + 3
	end
	local OWN_ACTS = { Roar = 3.0, WingBeat = 3.6, TriSnap = 2.0, TailLash = 2.0, Look = 3.2 }
	local OWN_NAMES = { "Roar", "WingBeat", "TriSnap", "TailLash", "Look" }
	local function ownEase(k)
		k = math.clamp(k, 0, 1)
		return k * k * (3 - 2 * k)
	end
	local function ownBump(t, a, b)
		if t < a or t > b then
			return 0
		end
		return math.sin((t - a) / (b - a) * math.pi)
	end
	local function ownRing(p, rootCF, color, size, time)
		local u = p.OwnU / 1.5 -- (showcase ring sizes are for S = 1.5)
		local r = Instance.new("Part")
		r.Shape = Enum.PartType.Cylinder
		r.Size = Vector3.new(0.3, 4 * u, 4 * u)
		r.CFrame = CFrame.new(rootCF.Position - Vector3.new(0, p.FootOff - 0.3, 0)) * CFrame.Angles(0, 0, math.pi / 2)
		r.Material, r.Color, r.Transparency = Enum.Material.Neon, color, 0.15
		r.Anchored, r.CanCollide, r.CanQuery, r.CanTouch, r.CastShadow = true, false, false, false, false
		r.Parent = p.Model
		TweenService:Create(r, TweenInfo.new(time, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
			Size = Vector3.new(0.1, size * u, size * u),
			Transparency = 1,
		}):Play()
		task.delay(time + 0.1, r.Destroy, r)
	end
	local function animateOwn(p, rootCF, now)
		local U = p.OwnU
		local t = now + p.Seed
		-- FLYING: lifts off while it travels, lands when it stops (tricks only start on the ground)
		local dt = math.clamp(now - (p.OwnLastT or now), 0, 0.1)
		p.OwnLastT = now
		local moved = p.OwnLastPos and Vector2.new(rootCF.X - p.OwnLastPos.X, rootCF.Z - p.OwnLastPos.Z).Magnitude or 0
		p.OwnLastPos = rootCF.Position
		local flying = dt > 0 and moved < 3 and moved / dt > 0.5
		p.OwnFlyW = (p.OwnFlyW or 0)
			+ ((flying and 1 or 0) - (p.OwnFlyW or 0)) * math.clamp(dt * (flying and 2.5 or 1.2), 0, 1)
		local fw = p.OwnFlyW
		if not p.OwnAct and now >= p.OwnNext and fw > 0.05 then
			p.OwnNext = now + 1 -- (wait till it lands)
		end
		if not p.OwnAct and now >= p.OwnNext then
			local n
			repeat
				n = OWN_NAMES[rng:NextInteger(1, #OWN_NAMES)]
			until n ~= p.OwnLast
			p.OwnAct, p.OwnT0, p.OwnLast, p.OwnFired = n, now, n, {}
		end
		local act = p.OwnAct
		local at = act and (now - p.OwnT0) or 0
		if act and at > OWN_ACTS[act] then
			act, p.OwnAct = nil, nil
			p.OwnNext = now + 4 + rng:NextNumber(0, 3)
		end
		-- where YOU are, in its own space (the heads keep glancing at you)
		local me = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		local meL = me and (me.Position - rootCF.Position).Magnitude < 80 and rootCF:PointToObjectSpace(me.Position)
		local function look(j)
			if not meL then
				return 0
			end
			local v = meL - j
			return math.clamp(math.atan2(-v.X, -v.Z), -0.7, 0.7)
		end
		-- (breathing only ever RISES: a breath down sank its feet into the floor)
		local breathe = (0.5 + 0.5 * math.sin(t * 1.4)) * 0.12 * U
		local ease = fw * fw * (3 - 2 * fw)
		local lift, flare = ease * (2.6 + 0.3 * math.sin(t * 3.2)) * U, 0
		if act == "Roar" then
			flare = ownBump(at, 0.6, 2.6)
			if at > 0.65 and not p.OwnFired.ring then
				p.OwnFired.ring = true
				ownRing(p, rootCF, Color3.fromRGB(255, 240, 140), 60, 1.2)
			end
		elseif act == "WingBeat" then
			lift = ownBump(at, 0.2, 3.2) * 2.4 * U
			if at > 3.15 and not p.OwnFired.land then
				p.OwnFired.land = true
				ownRing(p, rootCF, Color3.fromRGB(255, 227, 77), 34, 0.8)
			end
		elseif act == "TailLash" then
			flare = ownBump(at, 0.3, 1.8) * 0.6
		end
		local G = rootCF * CFrame.new(0, breathe + lift, 0) * CFrame.Angles(-0.1 * ease, 0, 0)
		local parts, cfs = { p.Model.PrimaryPart }, { rootCF }
		for _, o in ipairs(p.Own) do
			local rot
			if o.Grp == "Wing" then
				local flap, sweep = 0.22 * math.sin(t * 2.2), 0
				if act == "Roar" then
					local k = at < 0.6 and -ownEase(at / 0.6) * 0.4 or ownBump(at, 0.6, 2.8) * 0.55
					flap = k + 0.25 * math.sin(t * 9) * ownBump(at, 0.7, 2.6)
					sweep = -ownBump(at, 0.6, 2.8) * 0.35
				elseif act == "WingBeat" then
					flap = 0.75 * math.sin(at * 2.6) * ownBump(at, 0, 3.6) + 0.1
				end
				-- in the air: big steady beats (about one a second)
				flap = flap * (1 - ease) + (0.15 + 0.6 * math.sin(t * 6.5)) * ease
				local yawCF = CFrame.new(o.Joint) * CFrame.Angles(0, o.Sd * 0.35, 0)
				rot = yawCF * CFrame.Angles(0, o.Sd * sweep, o.Sd * flap) * yawCF:Inverse()
			elseif o.Grp == "Head" then
				local ph, i = (o.I - 1) * 2.1, o.I
				local pitch = 0.07 * math.sin(t * 1.7 + ph * 0.7)
				local roll = 0.1 * math.sin(t * 1.3 + ph)
				local yaw = look(o.Joint) * 0.5 + 0.12 * math.sin(t * 0.6 + ph)
				if act == "Roar" then
					local back = at < 0.6 and ownEase(at / 0.6) or 0
					local thrust = ownBump(at, 0.6, 2.8)
					pitch = pitch + back * 0.45 - thrust * 0.55 + math.sin(t * 30) * 0.02 * thrust
					roll = roll + (i - 2) * 0.25 * thrust
				elseif act == "TriSnap" then
					local s = (i - 1) * 0.45
					pitch = pitch - ownBump(at, s, s + 0.45) * 0.7 + ownBump(at, s - 0.2, s) * 0.25
				elseif act == "Look" then
					local dirs = { 0.8, -0.3, -0.8 }
					local k = ownEase(at / 0.5) * (1 - ownEase((at - 1.8) / 0.4))
					yaw = yaw * (1 - k) + dirs[i] * k
					if at > 2.2 then
						yaw = look(o.Joint)
						pitch = pitch - 0.15
					end
				end
				rot = CFrame.new(o.Joint)
					* CFrame.Angles(0, yaw, 0)
					* CFrame.Angles(pitch, 0, roll)
					* CFrame.new(-o.Joint)
			elseif o.Grp == "Tail" then
				local tyaw, tpitch = 0.18 * math.sin(t * 1.6), 0
				if act == "TailLash" then
					tyaw = 0.75 * math.sin(at * 9) * ownBump(at, 0, 2.0)
				elseif act == "WingBeat" then
					tpitch = -ownBump(at, 0.2, 3.2) * 0.35
				end
				rot = CFrame.new(o.Joint) * CFrame.Angles(tpitch, tyaw, 0) * CFrame.new(-o.Joint)
			end
			parts[#parts + 1] = o.Part
			cfs[#cfs + 1] = rot and (G * rot * o.Base) or (G * o.Base)
		end
		-- glow: a steady pulse, flaring white-hot on the roar
		local pulse = 0.85 + 0.15 * math.sin(t * 6)
		for _, g in ipairs(p.OwnGlows) do
			local c = g.Col:Lerp(Color3.new(1, 1, 0.92), flare * 0.8)
			g.Part.Color = Color3.new(c.R * pulse, c.G * pulse, c.B * pulse)
		end
		workspace:BulkMoveTo(parts, cfs, Enum.BulkMoveMode.FireCFrameChanged)
	end
	local function rebuild(pen)
		local st = states[pen] or { Pets = {} }
		states[pen] = st
		-- (LOW graphics: other players' pets are drawn lighter - no glow parts, sparkles or lights; yours stay full)
		local lite = player:GetAttribute("LowGraphics") == true and pen:GetAttribute("Owner") ~= player.UserId
		local sig = (pen:GetAttribute("PetList") or "")
			.. "|"
			.. tostring(pen:GetAttribute("SizeZ") or pen:GetAttribute("Size"))
			.. (lite and "|lite" or "")
		if st.Sig == sig then
			return
		end
		for _, p in ipairs(st.Pets) do
			p.Model:Destroy()
		end
		st.Pets = {}
		local area = pen:FindFirstChild("RoamArea", true)
		local list = pen:GetAttribute("PetList") or ""
		if not area then
			st.Sig = nil -- (its ground hasn't loaded yet: try again when it does)
			return
		end
		st.Sig = sig
		if list == "" then
			return
		end
		local _, commas = string.gsub(list, ",", ",")
		local nPets = commas + 1 -- (a crowded pen shows each giant a bit smaller, so they fit side by side)
		for entry in string.gmatch(list, "[^,]+") do
			local name, lvl, inc, mut, kgS, gender = string.match(entry, "^(.-):(%d+):(%d+):(%a*):([%d%.]+):(%a):?%d*$")
			if not name then
				name, lvl, inc, mut = string.match(entry, "^(.-):(%d+):(%d+):?(%a*)$")
			end
			local def = name and Config.GetPetDef(name)
			if def then
				local kg = tonumber(kgS) or 1
				-- KG + rarity decide the size: big pets tower over the pen
				local scale = Config.PetDisplayScale(kg, def.Rarity)
				local m = PetModels.Build(def, scale)
				m:SetAttribute("PenName", pen.Name) -- (⚙️ Settings > Other players' pets: hides the ones not in your pen)
				m:SetAttribute("PetName", def.Name) -- (a pet waking up after a rebirth sparkles - ClientUI PetWoke)
				if lite then
					for _, d in ipairs(m:GetDescendants()) do
						if d:IsA("ParticleEmitter") or d:IsA("Light") or d:IsA("Trail") or d:IsA("Beam") then
							d:Destroy()
						elseif d:IsA("BasePart") and string.sub(d.Name, 1, 4) == "Glow" then
							d.Transparency = 1
						end
					end
				end
				-- real height for its KG + rarity, giants squeezed softly to fit the pen (fitPet - the hatch reveal
				-- uses the same sizer, so what pops out of the egg is what walks in your pen)
				local fitMult, petReach = fitPet(m, def, kg, area)
				scale *= fitMult
				-- how it moves follows its actual body (Pets3D models carry an "Anim" tag: Crab, Frog, Shark...)
				local kind = m:GetAttribute("Anim") or def.Kind
				local pos = groundPoint(area, petReach) -- (a spot its whole body fits)
				m:PivotTo(CFrame.new(pos + Vector3.new(0, 1.0 * scale, 0)))
				if def.Kind == "Dragon" and not m:GetAttribute("OwnAnim") then -- (a showpiece pet keeps its own look)
					addAura(m, def)
				end
				-- mutations change how the pet looks
				local mutInfo = Config.MutInfo(mut)
				mut = mutInfo and mutInfo.Top or ""
				local mi = mutInfo
				local rainbowParts = nil
				if mi then
					local skip = {
						EyeWhite = true,
						Pupil = true,
						Shine = true,
						Blush = true,
						Nostril = true,
						Root = true,
						Glow = true,
						StudGlow = true,
					}
					rainbowParts = mut == "Rainbow" and {} or nil
					for _, part in ipairs(m:GetDescendants()) do
						if Config.MutationLooks ~= false and part:IsA("BasePart") and not skip[part.Name] then
							if mut == "Golden" then
								part.Color = part.Color:Lerp(Color3.fromRGB(255, 200, 50), 0.65)
								part.Reflectance = 0.25
							elseif mut == "Void" then
								part.Color = part.Color:Lerp(Color3.fromRGB(35, 10, 60), 0.7)
							elseif rainbowParts then
								table.insert(rainbowParts, part)
							end
						end
					end
					-- Blender pets wear a recoloured skin for Golden / Void / Rainbow (ReplicatedStorage.PetSkins)
					local skins = game:GetService("ReplicatedStorage"):FindFirstChild("PetSkins")
					-- the skin for this exact MIX of mutations (e.g. GoldenVoid), else the strongest one
					local petKey = "Pet_" .. string.gsub(def.Name, " ", "") .. "_"
					local skin = Config.MutationLooks ~= false
						and skins
						and (
							skins:GetAttribute(petKey .. Config.MutKey(mutInfo.List))
							or skins:GetAttribute(petKey .. mut)
						)
					if skin then
						for _, mp in ipairs(m:GetDescendants()) do
							-- (Glow / StudGlow / Glow<Part> are Neon meshes, never skinned)
							if mp:IsA("MeshPart") and string.sub(mp.Name, 1, 4) ~= "Glow" and mp.Name ~= "StudGlow" then
								mp.TextureID = skin
								if string.find(Config.MutKey(mutInfo.List), "Golden", 1, true) then
									mp.Reflectance = 0.18
								end
							end
						end
					end
					-- BLOCK-BUILT pets (SurfaceAppearance): their own texture recoloured - real gold / a starry void / rainbow
					-- bands (MutSkin; owner: "void and rainbow skins should be unique ... same with gold it just looks off")
					-- (no mutation textures for this pet yet: it keeps the old coloured look below)
					local saPet = Config.MutSkinsOn and MutSkin.supports(m) and MutSkin.apply(m, mut) > 0
					if (skin and mut ~= "Rainbow") or (saPet and mut == "Golden") then
						-- the skin says it all (sparkles below still play)
					elseif (Config.MutationLooks ~= false or saPet) and m:FindFirstChildWhichIsA("MeshPart", true) then
						local hl = Instance.new("Highlight")
						hl.FillColor = mut == "Golden" and Color3.fromRGB(255, 200, 50)
							or mut == "Void" and Color3.fromRGB(70, 20, 120)
							or Color3.fromRGB(255, 120, 220)
						-- (a block-built pet with no mutation texture for it yet - owner 2026-10-30 "why are they all white": a
						-- strong gold fill + the bloom blew it out to white. A light tint over its own texture until its
						-- skins are made - tools/claude_design/mut_skins.py)
						local saNoSkin = not saPet and MutSkin.supports(m)
						hl.FillTransparency = saPet and 1
							or skin and 0.82
							or saNoSkin and 0.8
							or (mut == "Void" and 0.45 or 0.6) -- over a rainbow skin it's just a shimmer
						hl.OutlineColor = (saPet and mut == "Void") and Color3.fromRGB(190, 90, 255) or mi.Color
						hl.OutlineTransparency = 0.2
						hl.DepthMode = Enum.HighlightDepthMode.Occluded
						hl.Parent = m
						if mut == "Rainbow" then
							rainbowParts = nil
							m:SetAttribute("RainbowHL", true)
						end
					end
					local sp = Instance.new("ParticleEmitter")
					sp.Enabled = true
					sp.Texture = "rbxasset://textures/particles/sparkles_main.dds"
					sp.Color = ColorSequence.new(mi.Color)
					sp.LightEmission = 1
					sp.Rate = 6
					sp.Lifetime = NumberRange.new(0.6, 1.1)
					sp.Speed = NumberRange.new(1, 2)
					sp.SpreadAngle = Vector2.new(180, 180)
					sp.Size = NumberSequence.new(0.5, 0)
					sp.Parent = m.PrimaryPart
					if saPet then
						local ext = m:GetExtentsSize()
						if mut == "Golden" then -- glints: bright little stars flashing over the gold
							sp.Rate, sp.Size = 10, NumberSequence.new(0.35, 0)
							sp.Speed = NumberRange.new(0, 0.3)
							sp.Lifetime = NumberRange.new(0.25, 0.5)
							sp.Color = ColorSequence.new(Color3.fromRGB(255, 245, 190))
							sp.ShapeStyle = Enum.ParticleEmitterShapeStyle.Surface
						elseif mut == "Void" then -- dark wisps drifting up off it + a few violet motes
							local wisp = Instance.new("ParticleEmitter")
							wisp.Texture = "rbxasset://textures/particles/smoke_main.dds"
							wisp.Color = ColorSequence.new(Color3.fromRGB(40, 10, 70), Color3.fromRGB(110, 40, 180))
							wisp.LightEmission = 0.15
							wisp.Rate = 7
							wisp.Lifetime = NumberRange.new(1, 1.6)
							wisp.Speed = NumberRange.new(0.6, 1.4)
							wisp.Acceleration = Vector3.new(0, 1.2, 0)
							wisp.Size = NumberSequence.new(math.max(0.6, ext.Y * 0.25), 0)
							wisp.Transparency = NumberSequence.new(0.35, 1)
							wisp.SpreadAngle = Vector2.new(25, 25)
							wisp.Parent = m.PrimaryPart
							sp.Color = ColorSequence.new(Color3.fromRGB(200, 120, 255))
						else -- rainbow sparkles
							sp.Color = ColorSequence.new({
								ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 80, 80)),
								ColorSequenceKeypoint.new(0.33, Color3.fromRGB(255, 220, 60)),
								ColorSequenceKeypoint.new(0.66, Color3.fromRGB(80, 220, 120)),
								ColorSequenceKeypoint.new(1, Color3.fromRGB(90, 140, 255)),
							})
							sp.Rate = 9
						end
						-- (over the whole pet: the HoverBox is its size - the root is a tiny point)
						local box = m:FindFirstChild("HoverBox")
						if box then
							sp.Shape = Enum.ParticleEmitterShape.Box
							sp.Parent = box
							for _, e in ipairs(m.PrimaryPart:GetChildren()) do
								if e:IsA("ParticleEmitter") and e ~= sp and e.Texture:find("smoke") then
									e.Shape = Enum.ParticleEmitterShape.Box
									e.Parent = box
								end
							end
						end
					end
					-- stacked mutations: each extra one adds its own coloured sparkles, and 2+ get a glowing outline
					if mutInfo.Count > 1 then
						for _, k in ipairs(mutInfo.List) do
							local s2 = sp:Clone()
							s2.Color = ColorSequence.new(Config.Mutations[k].Color)
							s2.Rate = 5
							s2.Size = NumberSequence.new(0.7, 0)
							s2.Parent = m.PrimaryPart
						end
						local ol = Instance.new("Highlight")
						ol.Name = "StackGlow"
						ol.FillTransparency = 1
						ol.OutlineColor = Config.Mutations[mutInfo.List[1]].Color
						ol.OutlineTransparency = 0
						ol.DepthMode = Enum.HighlightDepthMode.Occluded
						ol.Parent = m
						if mutInfo.Count >= 3 then
							-- ALL THREE: crazy: a rainbow glow that cycles colours, and a storm of sparkles
							ol.FillTransparency = 0.82
							m:SetAttribute("Crazy", true)
							for _, d in ipairs(m.PrimaryPart:GetChildren()) do
								if d:IsA("ParticleEmitter") then
									d.Rate *= 2.5
								end
							end
							local burst = sp:Clone()
							burst.Color = ColorSequence.new({
								ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 80, 80)),
								ColorSequenceKeypoint.new(0.33, Color3.fromRGB(255, 220, 60)),
								ColorSequenceKeypoint.new(0.66, Color3.fromRGB(80, 220, 255)),
								ColorSequenceKeypoint.new(1, Color3.fromRGB(200, 90, 255)),
							})
							burst.Rate = 18
							burst.Speed = NumberRange.new(3, 6)
							burst.Size = NumberSequence.new(0.9, 0)
							burst.Parent = m.PrimaryPart
						end
					end
				end
				-- LOCKED since its owner's rebirth (a stage they haven't reached again - Config.PetLockStage): the pet
				-- looks asleep - dark grey and a little see-through, no sparkles - and its tag says where to get to
				-- (owner: "should we hide the pets when rebirth locked" -> no, show them locked). Reaching the stage
				-- redraws the pen (its PetList changes) and it wakes up in full colour
				local ownerPlr = Players:GetPlayerByUserId(pen:GetAttribute("Owner") or 0)
				local lockSt = ownerPlr
					and Config.PetLockStage(
						def,
						ownerPlr:GetAttribute("Rebirths"),
						ownerPlr:GetAttribute("AreaMax") or 1
					)
				if lockSt then
					for _, d in ipairs(m:GetDescendants()) do
						if d:IsA("BasePart") and d.Transparency < 1 then
							d.Color = d.Color:Lerp(Color3.fromRGB(70, 72, 82), 0.75)
							d.Material = Enum.Material.SmoothPlastic
							d.Transparency = math.max(d.Transparency, 0.3)
							if d:IsA("MeshPart") then
								d.TextureID = ""
							end
						elseif d:IsA("ParticleEmitter") or d:IsA("Light") or d:IsA("Trail") or d:IsA("Beam") then
							d.Enabled = false
						end
					end
				end
				m.Parent = holder
				tag(m, def, tonumber(inc) or 0, scale, mi, kg, gender, lockSt)
				-- limbs that move on their own (legs, paws, feet, wings, tails)
				local rootCF = m:GetPivot()
				local limbs, body, waddle = {}, {}, false
				for _, part in ipairs(m:GetDescendants()) do
					if part:IsA("BasePart") and part ~= m.PrimaryPart then
						local base = rootCF:ToObjectSpace(part.CFrame)
						local kind = part:GetAttribute("Anim")
						if kind then
							if kind == "Step" then
								waddle = true
							end
							table.insert(limbs, {
								Part = part,
								Base = base,
								Kind = kind,
								Pivot = part:GetAttribute("Pivot") or Vector3.zero,
								Phase = part:GetAttribute("Phase") or 1,
							})
						else
							table.insert(body, { Part = part, Base = base })
						end
					end
				end
				local legless = true
				for _, l in ipairs(limbs) do
					if l.Kind == "Swing" or l.Kind == "Step" then
						legless = false
					end
				end
				table.insert(st.Pets, {
					Model = m,
					Pos = pos,
					Target = groundPoint(area, petReach),
					Wait = rng:NextNumber(0, 2),
					Scale = scale,
					Income = tonumber(inc) or 0,
					NextPop = os.clock() + rng:NextNumber(1, 4),
					Area = area,
					Dir = Vector3.new(0, 0, -1),
					Limbs = limbs,
					Body = body,
					Waddle = waddle,
					Legless = legless,
					Cycle = rng:NextNumber(0, 6),
					Amp = 0,
					Speed = (
						(kind == "Bunny" or kind == "Rat") and 5.5
						or kind == "Dragon" and 4.4
						or (kind == "Titan" or kind == "Seal") and 2.8
						or (kind == "Slime" or kind == "Penguin" or kind == "Bear" or kind == "Octopus") and 3.4
						or (kind == "Crab" or kind == "Scorpion") and 4.8
						or 4.2
					),
					Seed = rng:NextNumber(0, 10),
					Rainbow = rainbowParts,
					Crazy = m:GetAttribute("Crazy") and m:FindFirstChild("StackGlow") or nil,
					Kind = kind,
					NextBubble = os.clock() + rng:NextNumber(4, 14),
					NextAct = os.clock() + rng:NextNumber(3, 9),
					Act = nil,
					ActUntil = 0,
					NextPuff = os.clock() + rng:NextNumber(3, 8),
				})
				local ent = st.Pets[#st.Pets]
				ent.Mates = st.Pets
				ent.Radius = petReach -- (keeps its whole body off the pen walls)
				-- how close OTHER PETS may come: its BODY, not its wings / tail / orbiting rings (owner: "pets colide and
				-- get stuck and cant move" - the full outline made pets bump from far apart and lock in a crowded pen)
				do
					local b = m:FindFirstChild("Body")
					ent.CollideR = b and b:IsA("BasePart") and math.min(petReach, math.max(b.Size.X, b.Size.Z) * 0.5)
						or petReach
					-- the wall margin: mostly its body - a long tail / wings may hang over the fence a little (owner: "big
					-- raptors dont move": its full reach left it a tiny patch in the middle of the pen to stand in)
					ent.Radius = math.max(ent.CollideR, petReach * 0.55)
				end
				-- glowing details ON the body (Neon meshes from tools/blender_pet_glow.py, in Pets3D):
				-- Glow = the stage's disaster design (always lit); StudGlow = studs that light up in the
				-- mutation colours (one colour, or the mix fading between them, or rainbow for all three)
				local glow, studGlow = m:FindFirstChild("Glow"), m:FindFirstChild("StudGlow")
				ent.Glow = glow
				if studGlow then
					studGlow.Transparency = mi and 0 or 1
					if mi then
						local cols = {}
						for _, k in ipairs(mi.List) do
							table.insert(
								cols,
								k == "Golden" and Color3.fromRGB(255, 205, 50)
									or k == "Void" and Color3.fromRGB(165, 60, 255)
									or Color3.fromRGB(255, 90, 200)
							)
						end
						ent.StudGlow, ent.StudCols = studGlow, cols
						ent.StudRainbow = mi.Count >= 3 or (mi.Count == 1 and mi.List[1] == "Rainbow")
						studGlow.Color = cols[1]
					end
				end
				local body = m:FindFirstChild("Body")
				if m:GetAttribute("OwnAnim") then
					setupOwn(ent, m, rootCF)
				elseif m:GetAttribute("RootDesign") and body then
					setupDesign(ent, m, rootCF)
				elseif body and body:IsA("MeshPart") then
					ent.Mesh, ent.MeshSize, ent.Egg = body, body.Size, def.Egg
					ent.Follow = {}
					for _, b in ipairs(ent.Body) do
						if b.Part.Name == "Glow" or b.Part.Name == "StudGlow" then
							b.Follow = true
							table.insert(ent.Follow, b.Part)
						end
					end
					ent.Tempo = rng:NextNumber(0.85, 1.15) -- every pet has its own rhythm
					ent.Glitch = string.find(def.Name, "Glitch") ~= nil
					ent.Wings = {}
					ent.Legs = {}
					for i = #ent.Body, 1, -1 do
						local b = ent.Body[i]
						local nm = b.Part.Name
						if b.Part:IsA("MeshPart") and string.sub(nm, 1, 3) == "Leg" then
							-- LegFN / LegFP / LegBN / LegBP (or LegN / LegP for two-legged pets)
							local fb, side = string.match(nm, "^Leg([FB]?)([NP])")
							local phase = (side == "N") and 1 or -1
							-- (a cartoon pace: front + back on one side move together, so the feet never clash)
							local piv = Vector3.new(b.Base.X, b.Base.Y + b.Part.Size.Y * 0.42, b.Base.Z) -- the hip / shoulder
							table.insert(ent.Legs, {
								Part = b.Part,
								Key = nm,
								Base = b.Base,
								Pivot = piv,
								Phase = phase,
								Front = fb ~= "B",
							})
							table.remove(ent.Body, i)
						elseif b.Part:IsA("MeshPart") and string.sub(nm, 1, 4) == "Wing" then
							local side = b.Base.X >= 0 and 1 or -1
							local piv = Vector3.new(b.Base.X - side * b.Part.Size.X * 0.45, b.Base.Y, b.Base.Z)
							table.insert(
								ent.Wings,
								{ Part = b.Part, Key = nm, Base = b.Base, Side = side, Pivot = piv }
							)
							table.remove(ent.Body, i)
						end
					end
					-- SEPARATE BODY PARTS (tools/mythic_models.py -> apply_dragons_v8.luau): a part with its own
					-- joint (Head, Tail, tentacles, scythe, halo, aura ...) sways / spins round it on its own
					ent.Moves = {}
					for i = #ent.Body, 1, -1 do
						local b = ent.Body[i]
						local axis = b.Part:GetAttribute("MAxis")
						if axis and b.Part:IsA("MeshPart") then
							local rel = b.Part:GetAttribute("JointRel") or Vector3.zero
							table.insert(ent.Moves, {
								Part = b.Part,
								Key = b.Part.Name,
								Base = b.Base,
								Pivot = (b.Base * CFrame.new(rel * b.Part.Size)).Position,
								Axis = axis.Unit,
								Amp = b.Part:GetAttribute("MAmp") or 0,
								Speed = b.Part:GetAttribute("MSpeed") or 1,
								Phase = b.Part:GetAttribute("MPhase") or 0,
								Walk = b.Part:GetAttribute("MWalk") or 0,
								Spin = b.Part:GetAttribute("MSpin") or 0,
							})
							table.remove(ent.Body, i)
						end
					end
					-- its resting box (root space): tricks may tip / roll it, but never below the floor it stands on
					local mn = Vector3.new(math.huge, math.huge, math.huge)
					local mx = -mn
					for _, part in ipairs(m:GetChildren()) do
						local nm = part.Name
						if
							part:IsA("MeshPart")
							and string.sub(nm, 1, 4) ~= "Glow"
							and nm ~= "StudGlow"
							and nm ~= "Aura"
						then
							local base, h = rootCF:ToObjectSpace(part.CFrame), part.Size / 2
							for _, sx in ipairs({ -1, 1 }) do
								for _, sy in ipairs({ -1, 1 }) do
									for _, sz in ipairs({ -1, 1 }) do
										local w = base * Vector3.new(h.X * sx, h.Y * sy, h.Z * sz)
										mn, mx = mn:Min(w), mx:Max(w)
									end
								end
							end
						end
					end
					if mn.X < math.huge then
						ent.RestMin, ent.RestMax = mn, mx
						ent.FootOff = -mn.Y -- (root height above its lowest point)
					end
					-- the glow riding on a wing / leg (GlowWingN, GlowLegFP ...) moves with that wing / leg
					for i = #ent.Body, 1, -1 do
						local b = ent.Body[i]
						local nm = b.Part.Name
						if string.sub(nm, 1, 4) == "Glow" and #nm > 4 then
							local owner = string.sub(nm, 5)
							for _, list in ipairs({ ent.Legs, ent.Wings, ent.Moves }) do
								for _, o in ipairs(list) do
									if o.Part.Name == owner then
										local cp = table.clone(o)
										cp.Part, cp.Base = b.Part, b.Base
										table.insert(list, cp)
										table.remove(ent.Body, i)
										break
									end
								end
								if ent.Body[i] ~= b then
									break
								end
							end
						end
					end
					local ownActs = m:GetAttribute("OwnActs")
					if ownActs then
						local ok, list = pcall(function()
							return game:GetService("HttpService"):JSONDecode(ownActs)
						end)
						if ok and type(list) == "table" and #list > 0 then
							ent.OwnActs = list
							ent.DesignU = body.Size.Y / (m:GetAttribute("BodyDesignH") or body.Size.Y)
						end
					end
					if
						def.Kind == "Bird"
						and (string.find(def.Name, "Phoenix") or string.find(def.Name, "Thunderbird"))
					then
						ent.Kind = "Phoenix"
					end
				end
			end
		end
	end

	local function watch(pen)
		pen:GetAttributeChangedSignal("PetList"):Connect(function()
			rebuild(pen)
		end)
		pen:GetAttributeChangedSignal("Size"):Connect(function()
			task.defer(rebuild, pen)
		end)
		-- an upgrade only changes the depth (SizeZ) and rebuilds the pen's ground ("Built")
		pen:GetAttributeChangedSignal("SizeZ"):Connect(function()
			task.delay(0.3, rebuild, pen)
		end)
		pen.DescendantAdded:Connect(function(d)
			if d.Name == "RoamArea" then
				local st = states[pen]
				if st then
					st.Sig = nil
				end
				task.defer(rebuild, pen)
			end
		end)
		rebuild(pen)
	end
	for _, pen in ipairs(pens:GetChildren()) do
		watch(pen)
	end
	pens.ChildAdded:Connect(watch)
	-- (Low / High graphics picked on the loading screen: redraw the other pens' pets)
	player:GetAttributeChangedSignal("LowGraphics"):Connect(function()
		for _, pen in ipairs(pens:GetChildren()) do
			task.defer(rebuild, pen)
		end
	end)

	-- floating "+$12" over pets in YOUR pen
	local function pop(p)
		local bb = Instance.new("BillboardGui")
		-- (sized in STUDS, like a sign: a fixed pixel size shrank far away until the black outline swamped the
		-- green and the "+$8" looked dark)
		bb.Size = UDim2.fromScale(5, 1.7)
		bb.StudsOffsetWorldSpace = Vector3.new(0, 4.4 * p.Scale, 0)
		bb.Adornee = p.Model.PrimaryPart
		bb.LightInfluence = 0
		bb.MaxDistance = 80
		local l = Instance.new("TextLabel")
		l.BackgroundTransparency = 1
		l.Size = UDim2.fromScale(1, 1)
		l.Text = "+$" .. Config.Format(p.Income)
		l.TextScaled = true
		l.Font = Enum.Font.FredokaOne
		l.TextColor3 = Color3.fromRGB(120, 255, 140)
		local st = Instance.new("UIStroke")
		st.Thickness = 1.5
		st.Parent = l
		l.Parent = bb
		bb.Parent = p.Model
		TweenService:Create(bb, TweenInfo.new(1.2), { StudsOffsetWorldSpace = Vector3.new(0, 7 * p.Scale, 0) }):Play()
		TweenService:Create(l, TweenInfo.new(1.2), { TextTransparency = 1 }):Play()
		TweenService:Create(st, TweenInfo.new(1.2), { Transparency = 1 }):Play()
		task.delay(1.3, function()
			bb:Destroy()
		end)
	end

	-- emoji speech bubble over a pet for a couple of seconds
	local PET_BUBBLES = false -- (owner 2026-10-18: "the little reactions remove them")
	function bubble(p, emoji)
		if not PET_BUBBLES then
			return
		end
		local bb = Instance.new("BillboardGui")
		bb.Size = UDim2.fromOffset(46, 46)
		local _, ext = p.Model:GetBoundingBox()
		bb.StudsOffsetWorldSpace = Vector3.new(ext.X * 0.3, ext.Y * 0.5 + 0.3, 0)
		bb.Adornee = p.Model.PrimaryPart
		bb.LightInfluence = 0
		bb.MaxDistance = 90
		local f = Instance.new("Frame")
		f.Size = UDim2.fromScale(1, 1)
		f.BackgroundColor3 = Color3.new(1, 1, 1)
		local c = Instance.new("UICorner")
		c.CornerRadius = UDim.new(0.5, 0)
		c.Parent = f
		local l = Instance.new("TextLabel")
		l.Size = UDim2.fromScale(0.8, 0.8)
		l.Position = UDim2.fromScale(0.1, 0.1)
		l.BackgroundTransparency = 1
		l.TextScaled = true
		l.Text = emoji
		l.Parent = f
		f.Parent = bb
		bb.Parent = p.Model
		local sc = Instance.new("UIScale")
		sc.Scale = 0
		sc.Parent = f
		TweenService:Create(sc, TweenInfo.new(0.25, Enum.EasingStyle.Back), { Scale = 1 }):Play()
		task.delay(2.2, function()
			TweenService:Create(sc, TweenInfo.new(0.2), { Scale = 0 }):Play()
			task.wait(0.22)
			bb:Destroy()
		end)
	end
	-- a dragon's little fire puff from its snout
	function firePuff(p)
		local root = p.Model.PrimaryPart
		if not root then
			return
		end
		local a = Instance.new("Attachment")
		a.Position = Vector3.new(0, 1.6 * p.Scale, -2.2 * p.Scale)
		a.Parent = root
		local pe = Instance.new("ParticleEmitter")
		pe.Texture = "rbxasset://textures/particles/fire_main.dds"
		pe.Color = ColorSequence.new(Color3.fromRGB(255, 200, 60), Color3.fromRGB(255, 70, 20))
		pe.Size = NumberSequence.new(0.6 * p.Scale, 0)
		pe.Lifetime = NumberRange.new(0.35, 0.6)
		pe.Speed = NumberRange.new(8, 12)
		pe.EmissionDirection = Enum.NormalId.Front
		pe.SpreadAngle = Vector2.new(15, 15)
		pe.Rate = 60
		pe.Parent = a
		task.delay(0.5, function()
			pe.Enabled = false
		end)
		task.delay(1.4, function()
			a:Destroy()
		end)
	end

	-- =====================================================================
	-- Blender pets are ONE mesh each, so every kind of animal gets its own
	-- body language: gait (squash & stretch, hops, waddles, flight, banking)
	-- plus idle tricks it does now and then. Element pets puff their element.
	-- =====================================================================
	local TAU = math.pi * 2
	local TURN_RATE = {}
	local function backPivot(sc, a) -- tilt around the back feet (rearing up)
		local pv = Vector3.new(0, -sc, 0.7 * sc)
		return CFrame.new(pv) * CFrame.Angles(a, 0, 0) * CFrame.new(-pv)
	end
	-- gait(c, amp, t, sc) -> offset, squashY, squashXZ   (c = walk cycle, amp = 0 idle .. 1 walking)
	local GAITS = {}
	GAITS.Dog = function(c, amp, t, sc) -- happy trot, constant wiggle
		local h = math.abs(math.sin(c))
		return CFrame.new(0, h * 0.35 * sc * amp, 0) * CFrame.Angles(
			math.sin(c * 2) * 0.08 * amp,
			math.sin(t * 9) * 0.05,
			0
		),
			1 - 0.08 * amp * (1 - h) ^ 3,
			1
	end
	GAITS.Cat = function(c, amp, t, sc) -- low smooth prowl
		return CFrame.new(0, (-0.08 + math.abs(math.sin(c)) * 0.05) * sc * amp, 0) * CFrame.Angles(
			0,
			math.sin(c) * 0.07 * amp,
			math.sin(c) * 0.05 * amp + math.sin(t * 1.3) * 0.02
		),
			1 - 0.05 * amp,
			1 + 0.04 * amp
	end
	GAITS.Fox = function(c, amp, t, sc) -- springy bounding trot
		local h = math.abs(math.sin(c))
		return CFrame.new(0, h * 0.45 * sc * amp, 0) * CFrame.Angles(
			-math.cos(c * 2) * 0.1 * amp,
			math.sin(t * 6) * 0.03,
			0
		),
			1 + (h - 0.5) * 0.1 * amp,
			1
	end
	GAITS.Wolf = function(c, amp, t, sc) -- long rocking lope
		return CFrame.new(0, math.abs(math.sin(c)) * 0.3 * sc * amp, 0) * CFrame.Angles(math.sin(c) * 0.14 * amp, 0, 0),
			1 + math.sin(c) * 0.04 * amp,
			1
	end
	GAITS.Bear = function(c, amp, t, sc) -- heavy lumber, stomps squash
		local h = math.abs(math.sin(c))
		local stomp = amp * (1 - h) ^ 4
		return CFrame.new(0, h * 0.12 * sc * amp, 0) * CFrame.Angles(
			0,
			0,
			math.sin(c) * 0.13 * amp + math.sin(t * 0.8) * 0.03
		),
			1 - 0.09 * stomp,
			1 + 0.05 * stomp
	end
	GAITS.Bunny = function(c, amp, t, sc) -- big hops, squash on landing
		local h = math.abs(math.sin(c * 0.9))
		return CFrame.new(0, h * 1.1 * sc * amp, 0) * CFrame.Angles(0.12 * amp * (h - 0.5), 0, 0),
			1 + amp * (0.12 * h - 0.2 * (1 - h) ^ 4),
			1 + amp * 0.1 * (1 - h) ^ 4
	end
	GAITS.Slime = function(c, amp, t, sc) -- always jiggling, boing boing
		local j = math.sin(t * 5) * 0.05
		local h = math.abs(math.sin(c * 1.1))
		return CFrame.new(0, h * 0.8 * sc * amp, 0),
			1 + j + amp * (0.18 * h - 0.3 * (1 - h) ^ 4),
			1 - j * 0.6 + amp * (0.2 * (1 - h) ^ 4 - 0.06 * h)
	end
	GAITS.Penguin = function(c, amp, t, sc) -- side-to-side waddle
		return CFrame.new(0, math.abs(math.sin(c)) * 0.06 * sc * amp, 0) * CFrame.Angles(
			0,
			math.sin(c) * 0.1 * amp,
			math.sin(c) * 0.24 * amp + math.sin(t * 1.5) * 0.03
		),
			1,
			1
	end
	GAITS.Owl = function(c, amp, t, sc) -- little hops, curious head tilts
		return CFrame.new(0, math.abs(math.sin(c * 1.3)) * 0.4 * sc * amp, 0) * CFrame.Angles(
			math.sin(t * 2) * 0.04,
			0,
			math.sin(t * 1.1) * 0.06
		),
			1,
			1
	end
	GAITS.Bird = function(c, amp, t, sc) -- fluttery hop-flights
		return CFrame.new(0, (0.25 * amp + math.abs(math.sin(c * 1.4)) * 0.5 * amp + math.sin(t * 14) * 0.03) * sc, 0)
			* CFrame.Angles(-0.12 * amp, 0, 0),
			1 + math.sin(t * 14) * 0.025,
			1
	end
	GAITS.Pegasus = function(c, amp, t, sc) -- the Storm Pegasus: a proud prance (below), wings always going
		return GAITS.Unicorn(c, amp, t, sc)
	end
	GAITS.Unicorn = function(c, amp, t, sc) -- proud prance
		local h = math.abs(math.sin(c))
		return CFrame.new(0, h * 0.35 * sc * amp, 0) * CFrame.Angles(
			math.sin(c * 2) * 0.1 * amp + math.sin(t * 1.2) * 0.02,
			0,
			0
		),
			1 + (h - 0.5) * 0.06 * amp,
			1
	end
	GAITS.Dragon = function(c, amp, t, sc) -- a heavy, proud stomp on the ground (it takes off for its tricks)
		local h = math.abs(math.sin(c))
		local stomp = amp * (1 - h) ^ 4
		return CFrame.new(0, h * 0.14 * sc * amp, 0) * CFrame.Angles(
			math.sin(t * 1.1) * 0.03,
			math.sin(c) * 0.06 * amp,
			math.sin(c) * 0.07 * amp
		),
			1 - 0.05 * stomp + math.sin(t * 1.6) * 0.012,
			1 + 0.03 * stomp
	end
	-- the new bodies (Pets3D "Anim" tag)
	GAITS.Rat = function(c, amp, t, sc) -- quick little scurry, nose twitching
		return CFrame.new(0, math.abs(math.sin(c * 1.6)) * 0.12 * sc * amp, 0) * CFrame.Angles(
			math.sin(t * 22) * 0.015,
			math.sin(c * 1.6) * 0.06 * amp,
			0
		),
			1,
			1
	end
	GAITS.Monkey = function(c, amp, t, sc) -- bouncy knuckle-gallop
		local h = math.abs(math.sin(c))
		return CFrame.new(0, h * 0.5 * sc * amp, 0) * CFrame.Angles(
			-math.cos(c * 2) * 0.16 * amp,
			0,
			math.sin(t * 1.4) * 0.04
		),
			1 + (h - 0.5) * 0.08 * amp,
			1
	end
	GAITS.Frog = function(c, amp, t, sc) -- big froggy leaps: crouch, stretch out in the air, splat
		local ph = (c * 0.16) % 1
		local air = ph < 0.55 and math.sin(ph / 0.55 * math.pi) or 0
		local land = ph >= 0.55 and math.max(0, 1 - (ph - 0.55) * 6) or 0
		return CFrame.new(0, air * 1.4 * sc * amp, 0) * CFrame.Angles(-air * 0.35 * amp + math.sin(t * 2) * 0.02, 0, 0),
			1 + amp * (0.22 * air - 0.22 * land),
			1 + amp * 0.18 * land
	end
	GAITS.Crab = function(c, amp, t, sc) -- scuttles SIDEWAYS (its body turns across the way it walks)
		local side = 1.4 * math.clamp(amp * 1.6, 0, 1)
		return CFrame.Angles(0, side, 0)
			* CFrame.new(0, math.abs(math.sin(c * 2.2)) * 0.08 * sc * amp, 0)
			* CFrame.Angles(0, 0, math.sin(c * 2.2) * 0.08 * amp),
			1,
			1
	end
	GAITS.Scorpion = function(c, amp, t, sc) -- low, fast scuttle, tail held high and twitching
		return CFrame.new(0, math.abs(math.sin(c * 2)) * 0.05 * sc * amp, 0) * CFrame.Angles(
			math.sin(t * 3) * 0.03,
			math.sin(c * 2) * 0.05 * amp,
			math.sin(c * 2) * 0.04 * amp
		),
			1,
			1
	end
	GAITS.Axolotl = function(c, amp, t, sc) -- wiggly side-to-side waddle
		return CFrame.Angles(0, math.sin(c) * 0.22 * amp + math.sin(t * 1.5) * 0.05, math.sin(c) * 0.05 * amp),
			1 + math.sin(t * 2.4) * 0.02,
			1
	end
	GAITS.Seal = function(c, amp, t, sc) -- flop-flop: rocks forward and squashes with each scoot
		local h = math.abs(math.sin(c * 0.9))
		return CFrame.new(0, h * 0.25 * sc * amp, 0) * CFrame.Angles(-math.sin(c * 0.9) * 0.18 * amp, 0, 0),
			1 - 0.12 * amp * (1 - h) ^ 3,
			1 + 0.08 * amp * (1 - h) ^ 3
	end
	GAITS.Titan = function(c, amp, t, sc) -- slow, heavy stomps that shake it
		local h = math.abs(math.sin(c * 0.8))
		local stomp = amp * (1 - h) ^ 6
		return CFrame.new(0, h * 0.18 * sc * amp, 0) * CFrame.Angles(
			0,
			0,
			math.sin(c * 0.8) * 0.1 * amp + math.sin(t * 0.7) * 0.02
		),
			1 - 0.1 * stomp,
			1 + 0.06 * stomp
	end
	GAITS.Shark = function(c, amp, t, sc) -- swims through the air: tail sweeps side to side, gentle bob
		return CFrame.new(0, (1.1 + math.sin(t * 1.3) * 0.18) * sc, 0) * CFrame.Angles(
			math.sin(t * 1.3) * 0.05,
			math.sin(t * 2.2 + c * 0.9) * (0.12 + 0.1 * amp), -- (no t * (.. amp ..): that jumped as amp changed)
			math.sin(t * 1.1) * 0.06
		),
			1,
			1
	end
	GAITS.Octopus = function(c, amp, t, sc) -- floats, pulsing like it is swimming
		local pulse = math.sin(t * 2.6)
		return CFrame.new(0, (0.9 + pulse * 0.25) * sc, 0) * CFrame.Angles(
			-0.1 * amp + math.sin(t * 1.2) * 0.05,
			0,
			math.sin(t * 0.9) * 0.06
		),
			1 - pulse * 0.08,
			1 + pulse * 0.06
	end
	GAITS.Serpent = function(c, amp, t, sc) -- the Leviathan glides along undulating
		return CFrame.new(0, (1.2 + math.sin(t * 1.6) * 0.25) * sc, 0) * CFrame.Angles(
			math.sin(t * 1.6) * 0.1,
			math.sin(t * 2.0) * 0.18,
			math.sin(t * 2.0 + 1) * 0.12
		),
			1,
			1
	end
	GAITS.Cobra = function(c, amp, t, sc) -- the new mythic cobra: stays coiled on the ground, sways + slithers
		return CFrame.new(0, 0, 0) * CFrame.Angles(0, math.sin(c * 0.8) * 0.12 * amp, math.sin(t * 0.9) * 0.03),
			1 + math.sin(t * 1.4) * 0.02,
			1
	end
	GAITS.Kraken = function(c, amp, t, sc) -- stands on its tentacles, its dome pulsing as it creeps
		local pulse = math.sin(t * 2.2)
		return CFrame.new(0, math.abs(math.sin(c * 0.9)) * 0.25 * sc * amp, 0) * CFrame.Angles(
			-0.06 * amp,
			0,
			math.sin(t * 0.8) * 0.04
		),
			1 + pulse * 0.05,
			1 - pulse * 0.03
	end
	GAITS.Ghost = function(c, amp, t, sc) -- the reaper drifts above the ground, rising and sinking slowly
		return CFrame.new(0, (0.8 + math.sin(t * 1.3) * 0.3) * sc, 0) * CFrame.Angles(
			-0.12 * amp + math.sin(t * 0.7) * 0.04,
			0,
			math.sin(t * 0.9) * 0.05
		),
			1,
			1
	end
	GAITS.Bat = function(c, amp, t, sc) -- flutters about erratically
		return CFrame.new(
			math.noise(t * 1.5, 1) * 0.4 * sc,
			(1.6 + math.sin(t * 7) * 0.12 + math.noise(t, 2) * 0.4) * sc,
			0
		) * CFrame.Angles(-0.1 * amp, 0, math.noise(t * 2, 3) * 0.3),
			1,
			1
	end
	GAITS.Phoenix = function(c, amp, t, sc) -- soaring glide, higher and calmer
		return CFrame.new(0, (1.5 + math.sin(t * 1.4) * 0.25) * sc, 0) * CFrame.Angles(
			-math.cos(t * 1.4) * 0.08 - 0.15 * amp,
			0,
			0
		),
			1 + math.sin(t * 3) * 0.025,
			1
	end
	-- idle tricks: f(t 0..1, e = ease in/out bump, sc) -> offset, squashY, squashXZ
	local ACTF = {}
	ACTF.Sit = function(t, e, sc)
		return CFrame.new(0, -0.25 * sc * e, 0.15 * sc * e) * CFrame.Angles(0.35 * e, 0, 0), 1 - 0.08 * e, 1 + 0.04 * e
	end
	ACTF.Shake = function(t, e, sc)
		return CFrame.Angles(0, 0, math.sin(t * TAU * 7) * 0.25 * e), 1, 1
	end
	ACTF.Zoomies = function(t, e, sc)
		return CFrame.Angles(0, t * TAU * 2, 0) * CFrame.new(
			0,
			math.abs(math.sin(t * TAU * 4)) * 0.3 * sc,
			-1.2 * sc * e
		) * CFrame.Angles(0, 0, 0.25 * e),
			1,
			1
	end
	ACTF.Stretch = function(t, e, sc)
		return CFrame.new(0, -0.15 * sc * e, 0) * CFrame.Angles(-0.2 * e, 0, 0), 1 - 0.12 * e, 1 + 0.12 * e
	end
	ACTF.Groom = function(t, e, sc)
		return CFrame.Angles(0.25 * e + math.sin(t * TAU * 5) * 0.08 * e, 0, 0.3 * e), 1, 1
	end
	ACTF.Pounce = function(t, e, sc)
		if t < 0.4 then
			local k = math.sin(t / 0.4 * math.pi / 2)
			return CFrame.new(0, -0.1 * sc * k, 0), 1 - 0.15 * k, 1 + 0.08 * k
		end
		local k = (t - 0.4) / 0.6
		return CFrame.new(0, math.sin(k * math.pi) * 1.1 * sc, 0) * CFrame.Angles(0.4 - k * 0.8, 0, 0),
			1 + 0.1 * math.sin(k * math.pi),
			1
	end
	ACTF.MousePounce = function(t, e, sc)
		if t < 0.3 then
			local k = math.sin(t / 0.3 * math.pi / 2)
			return CFrame.new(0, -0.12 * sc * k, 0), 1 - 0.18 * k, 1 + 0.08 * k
		end
		local k = (t - 0.3) / 0.7
		return CFrame.new(0, math.sin(k * math.pi) * 2.2 * sc, 0) * CFrame.Angles(0.6 - k * 1.6, 0, 0),
			1 + 0.12 * math.sin(k * math.pi),
			1
	end
	ACTF.TailChase = function(t, e, sc)
		return CFrame.new(0, math.abs(math.sin(t * TAU * 3)) * 0.25 * sc, 0) * CFrame.Angles(0, t * TAU * 2, 0.2 * e),
			1,
			1
	end
	ACTF.Howl = function(t, e, sc)
		return backPivot(sc, 0.55 * e), 1 + 0.1 * e, 1
	end
	ACTF.StandUp = function(t, e, sc)
		return backPivot(sc, 1.1 * e) * CFrame.new(0, 0.2 * sc * e, 0) * CFrame.Angles(
			0,
			0,
			math.sin(t * TAU * 6) * 0.05 * e
		),
			1 + 0.05 * e,
			1
	end
	ACTF.Binky = function(t, e, sc)
		return CFrame.new(0, e * 1.8 * sc, 0) * CFrame.Angles(0, t * TAU, math.sin(t * TAU) * 0.4), 1 + 0.15 * e, 1
	end
	ACTF.Twitch = function(t, e, sc)
		return CFrame.Angles(0.1 * e, 0, 0), 1 + math.sin(t * TAU * 8) * 0.03 * e, 1
	end
	ACTF.Melt = function(t, e, sc)
		local sy
		if t < 0.7 then
			sy = 1 - 0.55 * math.sin(t / 0.7 * math.pi / 2)
		else
			local k = (t - 0.7) / 0.3
			sy = 0.45 + 0.55 * k + math.sin(k * math.pi) * 0.25
		end
		local y = t > 0.7 and math.sin((t - 0.7) / 0.3 * math.pi) * 0.9 * sc or 0
		return CFrame.new(0, y, 0), sy, 1 / math.sqrt(math.max(sy, 0.3))
	end
	ACTF.BigBounce = function(t, e, sc)
		local b = math.abs(math.sin(t * math.pi * 3))
		return CFrame.new(0, b * 1.4 * sc * (1 - t * 0.4), 0), 1 - 0.3 * (1 - b) ^ 4 + 0.15 * b, 1 + 0.2 * (1 - b) ^ 4
	end
	ACTF.Slide = function(t, e, sc)
		return CFrame.new(0, -0.3 * sc * e, 0) * CFrame.Angles(-1.2 * e, math.sin(t * TAU * 3) * 0.1 * e, 0), 1, 1
	end
	ACTF.Shiver = function(t, e, sc)
		return CFrame.Angles(0, 0, math.sin(t * TAU * 12) * 0.12 * e), 1 - 0.05 * e, 1
	end
	ACTF.HeadTurn = function(t, e, sc)
		return CFrame.Angles(0, 1.4 * math.sin(t * math.pi) ^ 0.4, 0), 1, 1
	end
	ACTF.FlyUp = function(t, e, sc)
		return CFrame.new(0, e * 3 * sc + math.sin(t * TAU * 6) * 0.1 * sc, 0) * CFrame.Angles(
			0,
			0,
			math.sin(t * TAU * 2) * 0.15
		),
			1,
			1
	end
	ACTF.Loop = function(t, e, sc)
		return CFrame.new(0, e * 3 * sc, 0)
			* CFrame.Angles(0, t * TAU, 0)
			* CFrame.new(2.2 * sc * e, 0, 0)
			* CFrame.Angles(0, 0, -0.4 * e),
			1,
			1
	end
	ACTF.Peck = function(t, e, sc)
		return CFrame.Angles(-0.5 * math.abs(math.sin(t * TAU * 2)), 0, 0), 1, 1
	end
	ACTF.Rear = function(t, e, sc)
		return backPivot(sc, 0.9 * e), 1 + 0.05 * e, 1
	end
	ACTF.Prance = function(t, e, sc)
		return CFrame.new(0, math.abs(math.sin(t * TAU * 2)) * 0.8 * sc, 0) * CFrame.Angles(
			math.sin(t * TAU * 4) * 0.15,
			0,
			0
		),
			1,
			1
	end
	ACTF.BarrelRoll = function(t, e, sc)
		return CFrame.new(0, e * sc, 0) * CFrame.Angles(0, 0, t * TAU), 1, 1
	end
	ACTF.Roar = function(t, e, sc)
		return CFrame.Angles(0.45 * e, 0, 0), 1 + 0.12 * e, 1
	end
	ACTF.Swoop = function(t, e, sc)
		return CFrame.new(0, -e * 1.0 * sc, -e * 1.5 * sc) * CFrame.Angles(-math.sin(t * TAU) * 0.4, 0, 0), 1, 1
	end
	ACTF.Snap = function(t, e, sc) -- crab: rears up and snaps its claws
		return CFrame.new(0, e * 0.4 * sc, 0) * CFrame.Angles(-0.3 * e, 0, math.sin(t * TAU * 4) * 0.12 * e), 1, 1
	end
	ACTF.Flip = function(t, e, sc) -- frog: a big backflip
		return CFrame.new(0, e * 2.4 * sc, 0) * CFrame.Angles(t * TAU, 0, 0), 1 + 0.15 * e, 1
	end
	ACTF.Slam = function(t, e, sc) -- titan: rises up, then SLAMS down
		local up = t < 0.6 and math.sin(t / 0.6 * math.pi * 0.5) or math.max(0, 1 - (t - 0.6) * 5)
		local hit = t >= 0.6 and math.max(0, 1 - (t - 0.6) * 3) or 0
		return CFrame.new(0, up * 1.2 * sc, 0) * CFrame.Angles(-0.25 * up, 0, 0), 1 - 0.18 * hit, 1 + 0.12 * hit
	end
	ACTF.Dive = function(t, e, sc) -- shark: dives down and bursts back up
		return CFrame.new(0, -math.sin(t * TAU) * 0.8 * sc, 0) * CFrame.Angles(math.cos(t * TAU) * 0.5, 0, 0), 1, 1
	end
	ACTF.Squish = function(t, e, sc) -- octopus: squeezes, then puffs up
		local s = math.sin(t * TAU * 2)
		return CFrame.new(0, -0.2 * e * sc, 0), 1 - 0.25 * s * e, 1 + 0.2 * s * e
	end
	ACTF.Sting = function(t, e, sc) -- scorpion: lunges forward with a sting
		return CFrame.new(0, 0, -e * 0.9 * sc) * CFrame.Angles(0.25 * e, 0, 0), 1, 1
	end
	ACTF.Coil = function(t, e, sc) -- leviathan: corkscrews round
		return CFrame.new(0, e * 1.0 * sc, 0) * CFrame.Angles(0, t * TAU, math.sin(t * TAU) * 0.4), 1, 1
	end
	ACTF.Swing = function(t, e, sc) -- monkey: swings round on an invisible vine
		return CFrame.new(math.sin(t * TAU) * 0.8 * sc, e * 1.3 * sc, 0) * CFrame.Angles(0, 0, -math.sin(t * TAU) * 0.6),
			1,
			1
	end
	local MESH_ACTS = {
		Dog = { { "Sit", 1.8 }, { "Shake", 1.0 }, { "Zoomies", 1.4 } },
		Cat = { { "Stretch", 1.8 }, { "Groom", 1.6 }, { "Pounce", 1.0 } },
		Fox = { { "MousePounce", 1.3 }, { "TailChase", 1.5 } },
		Wolf = { { "Howl", 2.0 }, { "Shake", 1.0 } },
		Bear = { { "StandUp", 2.0 }, { "Sit", 1.8 } },
		Bunny = { { "Binky", 0.9 }, { "Twitch", 1.2 } },
		Slime = { { "Melt", 1.8 }, { "BigBounce", 1.5 } },
		Penguin = { { "Slide", 1.8 }, { "Shiver", 1.0 } },
		Owl = { { "HeadTurn", 1.6 }, { "FlyUp", 2.0 } },
		Bird = { { "FlyUp", 1.6 }, { "Peck", 1.0 } },
		Unicorn = { { "Rear", 1.6 }, { "Prance", 1.4 } },
		Dragon = { { "BarrelRoll", 1.4 }, { "Roar", 1.6 }, { "Swoop", 1.8 }, { "FlyUp", 2.0 } },
		Phoenix = { { "Loop", 2.0 }, { "BarrelRoll", 1.4 }, { "Swoop", 1.8 } },
		Rat = { { "Twitch", 1.2 }, { "Zoomies", 1.4 } },
		Monkey = { { "Swing", 1.6 }, { "Binky", 0.9 } },
		Frog = { { "Flip", 1.2 }, { "BigBounce", 1.5 } },
		Crab = { { "Snap", 1.4 }, { "Shake", 1.0 } },
		Scorpion = { { "Sting", 1.0 }, { "Shake", 1.0 } },
		Axolotl = { { "Binky", 0.9 }, { "Shiver", 1.0 } },
		Seal = { { "Slide", 1.8 }, { "Shiver", 1.0 } },
		Titan = { { "Slam", 1.6 }, { "Roar", 1.6 } },
		Shark = { { "Dive", 1.6 }, { "BarrelRoll", 1.4 } },
		Octopus = { { "Squish", 1.4 }, { "FlyUp", 1.6 } },
		Serpent = { { "Coil", 2.0 }, { "Roar", 1.6 } },
		Bat = { { "Loop", 1.6 }, { "BarrelRoll", 1.2 } },
		Ghost = { { "FlyUp", 2.0 }, { "Loop", 2.0 } }, -- (the new mythics: tools/mythic_models.py)
		Pegasus = { { "Rear", 1.6 }, { "FlyUp", 2.0 }, { "Prance", 1.4 } },
		Cobra = { { "Coil", 2.0 }, { "Roar", 1.6 } },
		Kraken = { { "Squish", 1.4 }, { "BigBounce", 1.5 } },
	}
	local ACT_EMOJI = {
		Howl = "🌙",
		StandUp = "💢",
		Groom = "💕",
		Twitch = "❤️",
		Shiver = "❄️",
		HeadTurn = "❓",
		Peck = "🎵",
		Melt = "💧",
		Zoomies = "💨",
		Binky = "✨",
		Snap = "🦀",
		Flip = "✨",
		Slam = "💥",
		Squish = "💧",
		Swing = "🍌",
	}
	local SPARK = "rbxasset://textures/particles/sparkles_main.dds"
	local ELEMENT = {
		Volcano = { "rbxasset://textures/particles/fire_main.dds", Color3.fromRGB(255, 140, 40) },
		Frozen = { SPARK, Color3.fromRGB(190, 235, 255) },
		Storm = { SPARK, Color3.fromRGB(255, 240, 90) },
		Thunderstorm = { SPARK, Color3.fromRGB(120, 200, 255) },
		Cosmic = { SPARK, Color3.fromRGB(190, 140, 255) },
		Jungle = { SPARK, Color3.fromRGB(150, 255, 90) },
		Abyss = { SPARK, Color3.fromRGB(90, 220, 255) },
		Wasteland = { SPARK, Color3.fromRGB(170, 255, 60) },
		Shadow = { SPARK, Color3.fromRGB(190, 70, 255) },
		Candy = { SPARK, Color3.fromRGB(255, 150, 210) },
		Crystal = { SPARK, Color3.fromRGB(140, 255, 240) },
		Secret = { SPARK, Color3.fromRGB(255, 70, 90) },
	}
	local function elementBurst(p)
		local el, root = ELEMENT[p.Egg or ""], p.Model.PrimaryPart
		if not el or not root then
			return
		end
		local pe = Instance.new("ParticleEmitter")
		pe.Texture = el[1]
		pe.Color = ColorSequence.new(el[2])
		pe.LightEmission = 1
		pe.Size = NumberSequence.new(math.min(0.5 * p.Scale, 3), 0)
		pe.Lifetime = NumberRange.new(0.5, 0.9)
		pe.Speed = NumberRange.new(2 * p.Scale, 4 * p.Scale)
		pe.SpreadAngle = Vector2.new(180, 180)
		pe.Rate = 0
		pe.Parent = root
		pe:Emit(14)
		task.delay(1.2, function()
			pe:Destroy()
		end)
	end
	local function startMeshAct(p, now)
		local list = MESH_ACTS[p.Kind] or MESH_ACTS.Dog
		local a = list[rng:NextInteger(1, #list)]
		p.Act, p.ActLen, p.ActUntil = a[1], a[2], now + a[2]
		p.Wait = math.max(p.Wait, a[2] + 0.2)
		if ACT_EMOJI[a[1]] then
			bubble(p, ACT_EMOJI[a[1]])
		end
		if a[1] == "Roar" and not (p.Moves and p.Moves[1]) then -- (the new mythics never breathe fire)
			firePuff(p)
		end
		elementBurst(p)
	end
	-- (pets that bank hard into turns like flyers; dragons now walk on the ground, so they only lean a little)
	local FLYERS = { Phoenix = true, Bird = true, Bat = true, Shark = true, Serpent = true }
	-- how fast each kind can turn (radians per second): small quick animals snap round, big flyers swing wide
	TURN_RATE = TURN_RATE and TURN_RATE or {}
	for k, v in pairs({
		Dog = 3.2,
		Cat = 3.0,
		Fox = 3.4,
		Wolf = 2.6,
		Bear = 1.8,
		Bunny = 3.6,
		Slime = 2.4,
		Penguin = 2.0,
		Owl = 2.6,
		Bird = 3.0,
		Unicorn = 2.4,
		Pegasus = 2.4,
		Dragon = 1.6,
		Phoenix = 1.6,
		Rat = 4.0,
		Monkey = 3.2,
		Frog = 2.4,
		Crab = 3.0,
		Scorpion = 3.4,
		Axolotl = 2.6,
		Seal = 1.8,
		Titan = 1.2,
		Shark = 1.8,
		Octopus = 2.0,
		Serpent = 1.4,
		Bat = 3.6,
	}) do
		TURN_RATE[k] = v
	end
	-- wings: {beats per second-ish, flap size, resting lift}
	local FLAP = {
		Dragon = { 5, 0.45, 0.12 },
		Phoenix = { 4.2, 0.5, 0.15 },
		Bird = { 16, 0.6, 0.05 },
		Owl = { 14, 0.55, 0 },
		Unicorn = { 3, 0.25, 0.06 },
		Pegasus = { 2.4, 0.6, 0.12 }, -- (big slow beats, even standing still)
		Bat = { 18, 0.7, 0.1 },
	}
	local BUSY = {
		FlyUp = true,
		Loop = true,
		BarrelRoll = true,
		Swoop = true,
		Roar = true,
		Prance = true,
		Rear = true,
		HeadTurn = false,
	}
	local function wingAngle(p, now, amp)
		local f = FLAP[p.Kind] or FLAP.Unicorn
		local t = (now + p.Seed) * p.Tempo
		local busy = p.Act and now < p.ActUntil and BUSY[p.Act]
		local power = (p.Kind == "Phoenix" or p.Kind == "Bat") and 1
			or p.Kind == "Dragon" and 0.18 + amp * 0.12
			or p.Kind == "Pegasus" and 0.45 + amp * 0.55
			or amp
		if busy then
			power = 1.3
		end
		if power < 0.05 then -- folded at rest, with a little ruffle now and then
			return f[3] + math.max(0, math.sin(t * 0.7)) ^ 8 * 0.35 * math.sin(t * 20)
		end
		-- quick down-stroke, slower up-stroke (from a phase that adds up: t * speed jumped when a trick sped it up)
		local dtw = math.clamp(now - (p.WingT or now), 0, 0.1)
		p.WingT = now
		p.WingBeat = (p.WingBeat or t * f[1]) + dtw * p.Tempo * f[1] * (busy and 1.4 or 1)
		local s = math.sin(p.WingBeat)
		return f[3] + (s > 0 and s or s * 0.7) * f[2] * power
	end
	-- how each kind's legs move: stride size, or "hop" (both legs together, tucked in the air)
	local LEGS = {
		Dog = 0.65,
		Cat = 0.45,
		Fox = 0.6,
		Wolf = 0.72,
		Bear = 0.4,
		Unicorn = 0.75,
		Pegasus = 0.8,
		Dragon = 0.42,
		Penguin = 0.3,
		Rat = 0.7,
		Monkey = 0.6,
		Axolotl = 0.5,
		Titan = 0.38,
		Bunny = "hop",
		Bird = "hop",
		Owl = "hop",
		Phoenix = 0.25,
	}
	local function legAngle(p, l, c, amp)
		if p.Kind == "Dragon" and p.Act and os.clock() < p.ActUntil and BUSY[p.Act] then
			-- folded up against the belly in flight: hind legs swept back flat, front legs folded under the chest
			return (l.Front and -1.15 or -1.45) + math.sin(os.clock() * 2.5 + p.Seed + (l.Front and 0 or 1)) * 0.04
		end
		local g = LEGS[p.Kind] or 0.55
		if g == "hop" then
			return -math.abs(math.sin(c * (p.Kind == "Bunny" and 0.9 or 1.3))) * 0.65 * amp * (l.Front and 0.7 or 1)
		end
		local a = math.sin(c) * g * amp * l.Phase
		if (p.Kind == "Unicorn" or p.Kind == "Pegasus") and a > 0 then
			a *= 1.4
		end -- high-stepping prance
		return a
	end
	-- glowing details (theme glow + mutation stud glow) + the all-three glow cycling (both animation paths)
	local function mutExtras(p, rootCF, now, parts, cfs)
		if p.Glow then
			local g = p.Glow
			if g:GetAttribute("Theme") == "Lightning" then -- crackles: mostly on, quick flickers
				g.Transparency = math.noise(now * 9, p.Seed) > 0.35 and 0.55 or 0
			else
				g.Transparency = 0.2 + 0.2 * math.sin(now * 2.2 + p.Seed)
			end
		end
		if p.StudGlow then
			local cols = p.StudCols
			if p.StudRainbow then
				p.StudGlow.Color = Color3.fromHSV((now * 0.35 + p.Seed) % 1, 0.75, 1)
			elseif #cols > 1 then
				local u = (now * 0.5 + p.Seed) % #cols
				local i = math.floor(u)
				p.StudGlow.Color = cols[i + 1]:Lerp(cols[(i + 1) % #cols + 1], u - i)
			end
		end
		if p.Crazy then -- all three mutations: the glow cycles through the rainbow
			local c = Color3.fromHSV((now * 0.6) % 1, 0.9, 1)
			p.Crazy.OutlineColor, p.Crazy.FillColor = c, c
		end
	end
	-- A CLAUDE DESIGN PET'S OWN TRICK: tracks of curves (bump / hold / wave / ramp) turning the body or one part
	-- round its joint, exactly as on its board (tools/claude_design/pet_lib.js: act / actEnv)
	local function ownActEnv(tr, t)
		local t0, t1 = tr.t0 or 0, tr.t1 or 1e9
		local u = (t - t0) / (t1 - t0)
		if u < 0 or u > 1 then
			return 0
		end
		local function ss(x)
			x = math.clamp(x, 0, 1)
			return x * x * (3 - 2 * x)
		end
		if tr.c == "bump" then
			return math.sin(math.pi * u)
		elseif tr.c == "ramp" then
			return ss(u)
		end
		local hold = ss(u / 0.2) * ss((1 - u) / 0.2)
		if tr.c == "wave" then
			-- (shakes capped at 4 per second, faster ones smaller: a 12/s shudder flickered frame to frame -
			-- owner: "check every pet for broken animations and jitters they have to be perfect". Same on the board.)
			local f = tr.f or 1
			return hold * math.sqrt(math.min(1, 4 / f)) * math.sin(2 * math.pi * math.min(f, 4) * (t - t0))
		end
		return hold
	end
	local function ownActPose(p, now)
		local a = p.OAct
		local at = now - p.OActT0
		if at > a.dur then
			p.OAct = nil
			return nil
		end
		local rots, lift, bodyRot = {}, 0, CFrame.identity
		local U = p.DesignU or 1
		for _, tr in ipairs(a.tracks) do
			local v = (tr.a or 0) * ownActEnv(tr, at)
			if tr.k == "lift" and tr.p ~= "body" then
				-- one part rises on its own (a halo, a floating gem): a lift folded into that part's turn
				rots[tr.p] = CFrame.new(0, v * U, 0) * (rots[tr.p] or CFrame.identity)
			elseif tr.k == "lift" then
				lift += v
			elseif v ~= 0 then
				local r = CFrame.fromAxisAngle(Vector3.new(tr.ax[1], tr.ax[2], tr.ax[3]).Unit, v)
				if tr.p == "body" then
					bodyRot = bodyRot * r
				else
					rots[tr.p] = (rots[tr.p] or CFrame.identity) * r
				end
			end
		end
		return lift * U, bodyRot, rots
	end
	local NOROT = {}
	-- the board's own motion, in studs (make_board.py tick): the body breathes + bobs as it walks, legs swing,
	-- wing / shell halves lift, swinging parts sway, and its own trick plays on top
	local function animateDesign(p, rootCF, now)
		local D = p.Design
		local U = D.U
		local t = now + p.Seed
		-- steps follow the ground it actually covers (turning on the spot / nudged off a wall = no walking in place):
		-- one full stride every ~1.6x its hip height
		local dt = math.clamp(now - (p.LastT or now), 0, 0.1)
		local pos = rootCF.Position
		-- (only ground covered FORWARD, the way it faces: being shoved sideways by a crowded pen isn't walking -
		-- owner: "now its just walking in place")
		local look = rootCF.LookVector
		local dist = p.DLastPos and math.max(0, (pos.X - p.DLastPos.X) * look.X + (pos.Z - p.DLastPos.Z) * look.Z) or 0
		if dist > 3 then
			dist = 0 -- (a teleport / pen rebuild, not a step)
		end
		p.DLastPos = pos
		local spd = dt > 0 and dist / dt or 0
		local want = math.clamp(spd / math.max(0.5, p.Speed * 0.45), 0, 1)
		p.DW = (p.DW or 0) + (want - (p.DW or 0)) * math.clamp(dt * 8, 0, 1)
		local w = p.DW
		-- (owner: "the legs aren't moving naturally - shouldn't they swing when walking": one stride per 1.6x hip
		-- height was so long that a big pet ambling round its pen took a step every 2-4 s and looked like it glided)
		local stride = math.max(0.3, (p.FootOff or 1) * 0.8)
		local wt = (p.WalkT or 0) + dist / stride * math.pi * 2
		p.WalkT, p.LastT = wt, now
		local lift, bodyRot, rots = 0, CFrame.identity, NOROT
		if p.OAct then
			local l, r, rr = ownActPose(p, now)
			if l then
				lift, bodyRot, rots = l, r, rr
			end
		end
		local bob = (math.abs(math.sin(wt * 6 / 7)) * 0.08 * w + math.sin(t * 1.6) * 0.03) * U
		local hc = p.DesignHC
		local cf = rootCF * CFrame.new(0, hc + lift + bob, 0) * bodyRot * CFrame.new(0, -hc, 0)
		-- NEVER INTO THE FLOOR (owner: "stuck there going through the floor some of them"): whatever a trick does -
		-- tips, rolls, crouches, dives, burrows - the lowest corner of its resting box stays on or above the floor.
		-- (Checked every frame: it used to run only for tips/rolls, so 35 tricks that LOWER the body sank pets in.)
		-- Flyers / floaters may dive right down to the floor, but not through it.
		do
			local floor = -(p.FootOff or 0)
			local o = rootCF:ToObjectSpace(cf)
			local a, b = p.RestMin, p.RestMax
			local low = math.huge
			for _, x in ipairs({ a.X, b.X }) do
				for _, y in ipairs({ a.Y, b.Y }) do
					for _, z in ipairs({ a.Z, b.Z }) do
						low = math.min(low, (o * Vector3.new(x, y, z)).Y)
					end
				end
			end
			if low < floor then
				cf = rootCF * CFrame.new(0, floor - low, 0) * o
			end
		end
		p.WingPh = (p.WingPh or p.Seed or 0) + dt * 2.4 * (1 + w)
		local parts, cfs = { p.Model.PrimaryPart }, { rootCF }
		for _, e in ipairs(D.Parts) do
			local rot
			if e.Type == "leg" then
				rot = CFrame.Angles(math.sin(wt + e.Ph * math.pi / 2) * 0.6 * w, 0, 0)
			elseif e.Type == "wing" then
				-- FLYERS really flap (owner: "the wings on this moth are like glitching its not flapping" - a 0.06 rad
				-- drift read as a twitch); walkers with folded wings just breathe them. Same as the board.
				-- (walkers breathe them a little faster while walking - from a phase that ADDS UP each frame:
				-- sin(t * 2.4 * (1 + w)) with t in the thousands jumped wildly every frame w changed - the wing
				-- glow "jitter" on walking winged pets, 8-12 reversals a second)
				local flap = D.Flyer and (0.18 + 0.42 * math.sin(t * 7.5 + e.Ph))
					or (0.06 + 0.08 * math.sin(p.WingPh + e.Ph))
				rot = CFrame.Angles(0, 0, -e.Sd * flap)
			elseif e.Type == "move" then
				rot = CFrame.fromAxisAngle(e.Ax, math.sin(t * e.Sp + e.Ph) * e.A + t * e.Spin)
			end
			local extra = rots[e.Key]
			if extra then
				rot = (rot or CFrame.identity) * extra
			end
			parts[#parts + 1] = e.Part
			if rot and e.Pivot then
				cfs[#cfs + 1] = cf * CFrame.new(e.Pivot) * rot * CFrame.new(-e.Pivot) * e.Base
			else
				cfs[#cfs + 1] = cf * e.Base
			end
		end
		-- ...and no swinging leg / head / tail dips through the floor either: if any (not wings, not glow) does, the
		-- whole pet rises by that much this frame
		local floorY = rootCF.Position.Y - (p.FootOff or 0)
		local low = math.huge
		for i = 2, #parts do
			local e = D.Parts[i - 1]
			-- (not legs: swinging from the hip only LIFTS a foot, but its box's corner dips a little and nudged the
			-- whole pet up and down every step - owner: "why is it like jittering")
			if e.Type ~= "wing" and e.Type ~= "leg" and e.Part.Material ~= Enum.Material.Neon then
				local c, h = cfs[i], e.Part.Size / 2
				-- (the box's lowest corner, from its up-axis: cheap, and exact for an unrotated part)
				local y = c.Position.Y
					- math.abs(c.RightVector.Y) * h.X
					- math.abs(c.UpVector.Y) * h.Y
					- math.abs(c.LookVector.Y) * h.Z
				low = math.min(low, y)
			end
		end
		-- (smoothed: rises at once, settles back gently - never a frame-to-frame twitch)
		local need = math.max(0, floorY - low)
		p.FloorLift = need >= (p.FloorLift or 0) and need
			or (p.FloorLift or 0) + (need - (p.FloorLift or 0)) * math.clamp(dt * 6, 0, 1)
		if p.FloorLift > 0.02 then
			local up = CFrame.new(0, p.FloorLift, 0)
			for i = 1, #cfs do
				cfs[i] = up * cfs[i]
			end
		end
		workspace:BulkMoveTo(parts, cfs, Enum.BulkMoveMode.FireCFrameChanged)
	end
	local function animateMesh(p, rootCF, now)
		local sc, amp, c = p.Scale, p.Amp, p.Cycle
		local t = now + p.Seed * p.Tempo
		local dtl = math.clamp(now - (p.LastT or now), 0, 0.1)
		p.LastT = now
		-- lean into turns (flyers bank hard, walkers a little)
		local turn = p.TurnRate or 0
		p.TurnRate = (p.TurnRate or 0) * 0.9
		p.Bank = (p.Bank or 0) + (math.clamp(-turn, -1.6, 1.6) - (p.Bank or 0)) * math.clamp(dtl * 2.5, 0, 1)
		local off, sy, sxz = (GAITS[p.Kind] or GAITS.Dog)(c, amp, t * p.Tempo, sc)
		local cf = rootCF * CFrame.Angles(0, 0, p.Bank * (FLYERS[p.Kind] and 0.35 or 0.08)) * off
		if p.Act and now < p.ActUntil and ACTF[p.Act] then
			local tt = math.clamp(1 - (p.ActUntil - now) / p.ActLen, 0, 1)
			local o2, sy2, sxz2 = ACTF[p.Act](tt, math.sin(tt * math.pi), sc)
			cf = cf * o2
			sy *= sy2
			sxz *= sxz2
		end
		local oRots = NOROT
		if p.OAct then
			local oLift, oRot, rots = ownActPose(p, now)
			if oLift then
				local hc = p.RestMin and (p.RestMin.Y + p.RestMax.Y) / 2 or 0
				cf = cf * CFrame.new(0, hc + oLift, 0) * oRot * CFrame.new(0, -hc, 0)
				oRots = rots
			end
		end
		-- never into the ground: if a trick / lean tips a corner of its resting box below the floor, lift it
		if p.RestMin then
			local o = rootCF:ToObjectSpace(cf)
			local a, b = p.RestMin, p.RestMax
			local low = math.huge
			for _, x in ipairs({ a.X, b.X }) do
				for _, y in ipairs({ a.Y, b.Y }) do
					for _, z in ipairs({ a.Z, b.Z }) do
						low = math.min(low, (o * Vector3.new(x, y, z)).Y)
					end
				end
			end
			if low < a.Y then
				cf = rootCF * CFrame.new(0, a.Y - low, 0) * o
			end
		end
		-- ...and never through a wall: a trick that moves it (zoomies, swoops, loops) stays within its room
		if p.Slack then
			local o = rootCF:ToObjectSpace(cf)
			local d = Vector2.new(o.X, o.Z).Magnitude
			if d > p.Slack then
				local k = p.Slack / d
				cf = rootCF * CFrame.new(o.X * k, o.Y, o.Z * k) * o.Rotation
			end
		end
		sy *= 1 + math.sin(t * 2.4) * 0.015 -- breathing
		if p.Glitch and math.noise(now * 3, p.Seed) > 0.42 then -- glitchy pets skip frames
			cf = cf * CFrame.new(math.noise(now * 40, 1) * 0.6 * sc, 0, math.noise(now * 40, 2) * 0.6 * sc)
		end
		local mesh = p.Mesh
		local want = Vector3.new(p.MeshSize.X * sxz, p.MeshSize.Y * sy, p.MeshSize.Z * sxz)
		if (mesh.Size - want).Magnitude > 0.002 * sc then
			mesh.Size = want
			for _, f in ipairs(p.Follow) do
				f.Size = want
			end
		end
		local parts, cfs = {}, {}
		for _, b in ipairs(p.Body) do
			parts[#parts + 1] = b.Part
			if b.Part == mesh or b.Follow then -- squash around the feet so it never sinks into the floor
				cfs[#cfs + 1] = cf * CFrame.new(0, (b.Base.Y + sc) * (sy - 1), 0) * b.Base
			else
				cfs[#cfs + 1] = cf * b.Base
			end
		end
		if p.Legs and p.Legs[1] then
			for _, l in ipairs(p.Legs) do
				local a = legAngle(p, l, c, amp)
				parts[#parts + 1] = l.Part
				cfs[#cfs + 1] = cf
					* CFrame.new(0, (l.Pivot.Y + sc) * (sy - 1), 0)
					* CFrame.new(l.Pivot)
					* CFrame.Angles(a, 0, 0)
					* (oRots[l.Key] or CFrame.identity)
					* CFrame.new(-l.Pivot)
					* l.Base
			end
		end
		if p.Wings and p.Wings[1] then
			local a = wingAngle(p, now, amp)
			for _, w in ipairs(p.Wings) do
				parts[#parts + 1] = w.Part
				cfs[#cfs + 1] = cf
					* CFrame.new(0, (w.Pivot.Y + sc) * (sy - 1), 0)
					* CFrame.new(w.Pivot)
					* CFrame.Angles(0, 0, a * w.Side)
					* (oRots[w.Key] or CFrame.identity)
					* CFrame.new(-w.Pivot)
					* w.Base
			end
		end
		if p.Moves and p.Moves[1] then
			for _, mv in ipairs(p.Moves) do
				local a = math.sin(t * mv.Speed + mv.Phase) * mv.Amp
					+ math.sin(c + mv.Phase) * mv.Walk * amp
					+ t * mv.Spin
				parts[#parts + 1] = mv.Part
				cfs[#cfs + 1] = cf
					* CFrame.new(0, (mv.Pivot.Y + sc) * (sy - 1), 0)
					* CFrame.new(mv.Pivot)
					* CFrame.fromAxisAngle(mv.Axis, a)
					* (oRots[mv.Key] or CFrame.identity)
					* CFrame.new(-mv.Pivot)
					* mv.Base
			end
		end
		mutExtras(p, rootCF, now, parts, cfs)
		parts[#parts + 1] = p.Model.PrimaryPart
		cfs[#cfs + 1] = rootCF
		workspace:BulkMoveTo(parts, cfs, Enum.BulkMoveMode.FireCFrameChanged)
	end

	-- one walk cycle: legs swing in diagonal pairs, feet step, wings flap, tails wag.
	-- the body stays level (just a tiny bob), so the pets WALK instead of bouncing.
	local function animate(p, rootCF, now)
		if p.Own then
			return animateOwn(p, rootCF, now)
		end
		if p.Design then
			return animateDesign(p, rootCF, now)
		end
		if p.Mesh then
			return animateMesh(p, rootCF, now)
		end
		local c, amp, sc = p.Cycle, p.Amp, p.Scale
		local k = p.Kind
		local acting = p.Act and now < p.ActUntil
		-- flap / wag phases ADD UP each frame (now * (6 + amp * 10) with now in the thousands jumped every frame
		-- the pet sped up or slowed down: the wing / tail "jitter")
		local dtA = math.clamp(now - (p.LimbT or now), 0, 0.1)
		p.LimbT = now
		p.FlapPh = (p.FlapPh or p.Seed or 0) + dtA * (6 + amp * 10)
		p.WagPh = (p.WagPh or p.Seed or 0) + dtA * (4 + amp * 6)
		-- every kind moves its own way
		if k == "Dragon" then
			rootCF = rootCF * CFrame.new(0, (2.2 + math.sin(now * 2 + p.Seed) * 0.35) * sc * 0.5, 0) -- flies
			amp = math.max(amp, 0.7)
		elseif k == "Bunny" then
			rootCF = rootCF * CFrame.new(0, math.abs(math.sin(c * 0.9)) * 0.9 * sc * amp, 0) -- hop hop
		elseif k == "Slime" then
			rootCF = rootCF
				* CFrame.new(0, math.abs(math.sin(c * 1.1)) * 0.7 * sc * math.max(amp, 0.25), 0)
				* CFrame.Angles(math.sin(c * 2.2) * 0.08, 0, 0) -- boing
		elseif k == "Bird" or k == "Owl" then
			rootCF = rootCF * CFrame.new(0, math.abs(math.sin(c * 1.3)) * 0.45 * sc * amp, 0) -- little hops
		elseif k == "Unicorn" then
			rootCF = rootCF
				* CFrame.new(0, math.abs(math.sin(c)) * 0.25 * sc * amp, 0)
				* CFrame.Angles(math.sin(c) * 0.06 * amp, 0, 0) -- prance
		elseif k == "Cat" then
			rootCF = rootCF * CFrame.new(0, -0.12 * sc * amp, 0) -- low prowl
		elseif k == "Penguin" or k == "Bear" then
			rootCF = rootCF * CFrame.Angles(0, 0, math.sin(c) * 0.14 * math.max(amp, 0.15)) -- waddle
		end
		-- idle acts (when standing still)
		if acting then
			local t = math.clamp(1 - (p.ActUntil - now) / 1.6, 0, 1)
			local e = math.sin(t * math.pi)
			if p.Act == "Sit" then
				rootCF = rootCF * CFrame.new(0, -0.25 * sc * e, 0.2 * sc * e) * CFrame.Angles(0.35 * e, 0, 0)
			elseif p.Act == "Pounce" then
				rootCF = rootCF
					* CFrame.new(0, math.sin(t * math.pi) * 1.2 * sc, -t * 0.8 * sc)
					* CFrame.Angles(-0.3 * e, 0, 0)
			elseif p.Act == "Stretch" then
				rootCF = rootCF * CFrame.Angles(-0.25 * e, 0, 0)
			elseif p.Act == "Spin" then
				rootCF = rootCF * CFrame.Angles(0, t * math.pi * 2, 0)
			end
		end
		local bodyCF
		if p.Legless then
			bodyCF = rootCF * CFrame.new(0, math.abs(math.sin(c)) * 0.12 * sc * amp, 0)
		else
			local bob = math.abs(math.sin(c)) * 0.07 * sc * amp
			local roll = p.Waddle and math.sin(c) * 0.12 * amp or 0
			bodyCF = rootCF * CFrame.new(0, bob, 0) * CFrame.Angles(0, 0, roll)
		end
		local parts, cfs = {}, {}
		for _, b in ipairs(p.Body) do
			table.insert(parts, b.Part)
			table.insert(cfs, bodyCF * b.Base)
		end
		for _, l in ipairs(p.Limbs) do
			local off
			if l.Kind == "Swing" then
				-- the leg turns at the hip; the foot that's on the ground stays down
				local a = math.sin(c) * 0.6 * amp * l.Phase
				off = CFrame.new(l.Pivot) * CFrame.Angles(a, 0, 0) * CFrame.new(-l.Pivot) * l.Base
				table.insert(cfs, rootCF * off)
			elseif l.Kind == "Step" then
				local s = math.sin(c) * l.Phase
				off = CFrame.new(0, math.max(0, s) * 0.22 * sc * amp, -s * 0.28 * sc * amp) * l.Base
				table.insert(cfs, rootCF * off)
			elseif l.Kind == "Flap" then
				local a = math.sin(p.FlapPh) * (0.15 + 0.3 * amp) * l.Phase
				off = CFrame.new(l.Pivot) * CFrame.Angles(0, 0, a) * CFrame.new(-l.Pivot) * l.Base
				table.insert(cfs, bodyCF * off)
			elseif l.Kind == "Head" then
				-- looks around; a wolf howls at the sky
				local yaw = math.sin(now * 0.7 + p.Seed) * 0.3
				local pitch = math.sin(now * 1.1 + p.Seed * 2) * 0.06
				if acting and p.Act == "Howl" then
					pitch = -0.6 * math.sin(math.clamp(1 - (p.ActUntil - now) / 1.6, 0, 1) * math.pi)
				end
				off = CFrame.new(l.Pivot) * CFrame.Angles(pitch, yaw, 0) * CFrame.new(-l.Pivot) * l.Base
				table.insert(cfs, bodyCF * off)
			else -- Wag
				local a = math.sin(p.WagPh) * 0.35
				off = CFrame.new(l.Pivot) * CFrame.Angles(0, a, 0) * CFrame.new(-l.Pivot) * l.Base
				table.insert(cfs, bodyCF * off)
			end
			table.insert(parts, l.Part)
		end
		table.insert(parts, p.Model.PrimaryPart)
		table.insert(cfs, rootCF)
		mutExtras(p, rootCF, now, parts, cfs)
		if p.Rainbow and math.floor(now * 20) % 3 == 0 then
			for i, part in ipairs(p.Rainbow) do
				part.Color = Color3.fromHSV((now * 0.25 + i * 0.04) % 1, 0.55, 1)
			end
		end
		workspace:BulkMoveTo(parts, cfs, Enum.BulkMoveMode.FireCFrameChanged)
	end

	RunService.Heartbeat:Connect(function(dt)
		local camPos = camera.CFrame.Position
		local now = os.clock()
		for pen, st in pairs(states) do
			local mine = pen:GetAttribute("Owner") == player.UserId
			-- big pets don't stand inside each other: overlapping pets drift apart (still kept in the pen)
			local list = st.Pets
			for i = 1, #list do
				local a = list[i]
				for j = i + 1, #list do
					local b = list[j]
					local d = Vector3.new(a.Pos.X - b.Pos.X, 0, a.Pos.Z - b.Pos.Z)
					local want = ((a.CollideR or a.Radius or 2) + (b.CollideR or b.Radius or 2)) * 0.75
					local dist = d.Magnitude
					if dist < want then
						local dir = dist > 0.05 and d / dist or Vector3.new(math.cos(i), 0, math.sin(i))
						local push = dir * math.min((want - dist) * 0.5, 14 * dt)
						a.Pos += push
						b.Pos -= push
						keepInside(a)
						keepInside(b)
					end
				end
			end
			for _, p in ipairs(st.Pets) do
				if (p.Pos - camPos).Magnitude < 260 then
					local to = p.Target - p.Pos
					local flat = Vector3.new(to.X, 0, to.Z)
					local moving = false
					if p.Wait > 0 then
						p.Wait -= dt
					elseif flat.Magnitude < 0.6 or (flat.Magnitude < 3 and p.Dir:Dot(flat.Unit) < 0.85) then -- close enough: stop instead of shuffling sideways
						p.Wait = rng:NextNumber(1, 3.5)
						p.Target = nextTarget(p)
						p.AngVel = 0
					else
						-- natural turning: the body turns at a steady rate (big pets and flyers turn wider),
						-- the pet walks the way it FACES so it curves round instead of sliding sideways,
						-- and it slows right down for sharp turns
						local want = flat.Unit
						-- another pet in the way: walk AROUND it (steer to the side away from it) instead of
						-- bumping into it and being shoved
						local steer = Vector3.zero
						for _, q in ipairs(st.Pets) do
							if q ~= p then
								local d = Vector3.new(q.Pos.X - p.Pos.X, 0, q.Pos.Z - p.Pos.Z)
								local dist = d.Magnitude
								local room = ((p.CollideR or p.Radius or 2) + (q.CollideR or q.Radius or 2)) * 0.75
								if dist > 0.05 and dist < room + 3 then
									local ahead = (d / dist):Dot(want)
									if ahead > 0.1 then
										local side = Vector3.new(-want.Z, 0, want.X)
										if side:Dot(d) > 0 then
											side = -side
										end
										steer += side * ahead * math.clamp((room + 3 - dist) / 3, 0, 1.5)
									end
								end
							end
						end
						if steer.Magnitude > 0.01 then
							want = (want + steer * 1.4).Unit
						end
						local cur = math.atan2(p.Dir.X, p.Dir.Z)
						local goal = math.atan2(want.X, want.Z)
						local diff = (goal - cur + math.pi) % (math.pi * 2) - math.pi
						local rate = (TURN_RATE[p.Kind] or 2.6) / math.clamp(p.Scale ^ 0.3, 1, 2)
						-- the turn eases in and out: it speeds up into the turn, slows as it lines up (no robotic
						-- constant spin), and keeps walking round in an arc instead of pivoting on the spot
						local wantVel = math.clamp(diff * 2.2, -rate, rate)
						p.AngVel = (p.AngVel or 0) + (wantVel - (p.AngVel or 0)) * math.clamp(dt * 4, 0, 1)
						local step = p.AngVel * dt
						cur += step
						p.Dir = Vector3.new(math.sin(cur), 0, math.cos(cur))
						local facing = math.max(0, p.Dir:Dot(want))
						-- (out in the open it curves round; close to a wall it turns on the spot first, so a big pet
						-- doesn't keep bumping the wall while it turns)
						local spd = p.Speed
							* (((p.Slack or 99) > 3) and (0.4 + 0.6 * facing) or (0.05 + 0.95 * facing ^ 3))
						local dirMove = p.Dir
						p.Pos += dirMove * math.min(flat.Magnitude, spd * dt)
						p.TurnRate = step / math.max(dt, 1e-3)
						-- pushed back off the wall = its target is too close to the wall for its size: walking on
						-- the spot forever. Stop and pick a new place it can reach.
						if keepInside(p) then
							p.Target = nextTarget(p)
							p.Wait = rng:NextNumber(0.5, 1.5)
						end
						moving = true
						-- blocked (another pet in the way, a wall): no real progress for ~1s = give up on that spot
						local left = Vector2.new(p.Target.X - p.Pos.X, p.Target.Z - p.Pos.Z).Magnitude
						if p.BestFor ~= p.Target or left < p.BestLeft - 0.4 then
							p.BestFor, p.BestLeft, p.StuckT = p.Target, left, 0
						else
							p.StuckT = (p.StuckT or 0) + dt
							if p.StuckT > 1.0 then
								p.Target = nextTarget(p)
								p.Wait = rng:NextNumber(0.3, 1.0)
								p.BestFor, p.StuckT = nil, 0
							end
						end
					end
					if not moving then
						keepInside(p) -- (standing still too: e.g. the pen just got smaller around it)
					end
					-- legs speed up / slow down smoothly instead of snapping
					p.Amp += ((moving and 1 or 0) - p.Amp) * math.clamp(dt * 6, 0, 1)
					if p.Amp > 0.02 then
						p.Cycle += dt * p.Speed * 2.4 / math.max(0.6, p.Scale)
					end
					-- stand ON the floor: its own lowest resting point (FootOff) on the real floor top
					local at = p.Pos + Vector3.new(0, (p.FootOff or 1.0 * p.Scale) + liftOf(p.Area), 0)
					animate(p, CFrame.lookAt(at, at + p.Dir), now)
					if mine and now >= p.NextPop then
						p.NextPop = now + 4
						pop(p)
					end
					-- pick an idle act now and then while standing still
					if not moving and now >= p.NextAct then
						p.NextAct = now + rng:NextNumber(6, 14)
						if p.OwnActs then
							local a = p.OwnActs[rng:NextInteger(1, #p.OwnActs)]
							p.OAct, p.OActT0 = a, now
							p.Wait = math.max(p.Wait, a.dur + 0.3)
						elseif p.Mesh then
							startMeshAct(p, now)
						else
							local acts = {
								Dog = "Sit",
								Wolf = "Howl",
								Fox = "Pounce",
								Cat = "Stretch",
								Bunny = "Spin",
								Slime = "Spin",
								Bird = "Spin",
								Owl = "Spin",
							}
							if acts[p.Kind] then
								p.Act, p.ActUntil = acts[p.Kind], now + 1.6
								p.Wait = math.max(p.Wait, 1.8)
								if p.Act == "Howl" then
									bubble(p, "🌙")
								end
							end
						end
					end
					if now >= p.NextBubble then
						p.NextBubble = now + rng:NextNumber(9, 22)
						local list = { "😃", "❤️", "😊", "✨", "😋", "🎵", "😴", "🥰" }
						bubble(p, list[rng:NextInteger(1, #list)])
					end
					if p.Kind == "Dragon" and not p.Own and now >= p.NextPuff then
						p.NextPuff = now + rng:NextNumber(5, 9)
						firePuff(p)
					end
				end
			end
		end
	end)
end)

-- =====================================================================
-- =====================================================================
-- SLEEPING GUARDIANS BREATHE: a deep, quiet beast breath every few seconds from each sleeping guardian
-- (3D: you only hear it close by; stops the moment it wakes)
-- =====================================================================
task.spawn(function()
	local stages = workspace:WaitForChild("Stages", 30)
	if not stages then
		return
	end
	local breaths = {}
	local function attach(g)
		local root = g.PrimaryPart or g:FindFirstChild("Root")
		if not root or breaths[g] then
			return
		end
		-- a real snore, looped (only the snoring part: the recording ends in a wake-up snort)
		local s = Instance.new("Sound")
		s.Name = "SleepBreath"
		s.SoundId = "rbxassetid://9113587042" -- Breath Snoring 3 (Pro Sound Effects)
		s.PlaybackRegionsEnabled = true
		s.PlaybackRegion = NumberRange.new(0, 12)
		s.LoopRegion = NumberRange.new(0, 12)
		s.Looped = true
		s.Volume = 4.5
		s.PlaybackSpeed = 0.78 + math.random() * 0.06 -- deeper = bigger guardian, each a bit different
		s.RollOffMode = Enum.RollOffMode.LinearSquare -- loud round the nests, gone before the next stage
		s.RollOffMinDistance = 25
		s.RollOffMaxDistance = 65
		s.Parent = root
		breaths[g] = s
		local function upd()
			-- (no snoring while YOU are running from a disaster: the run scene stays tense)
			local asleep = g:GetAttribute("Asleep") ~= false and SoundFX.SfxOn and not player:GetAttribute("Chased")
			-- only when you're IN this guardian's stage, near its eggs (never from the hub or another stage)
			local me = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
			local st = me and me.Position.Z < Config.SafeZoneZ and Config.StageAt(me.Position.Z)
			local near = (st and st.Key == g.Parent.Name and (me.Position - root.Position).Magnitude < 55) == true
			asleep = asleep and near
			if asleep and not s.IsPlaying then
				s.TimePosition = math.random() * 10 -- not all in sync
				s:Play()
			elseif not asleep and s.IsPlaying then
				s:Stop()
			end
		end
		g:GetAttributeChangedSignal("Asleep"):Connect(upd)
		player:GetAttributeChangedSignal("Chased"):Connect(upd)
		task.spawn(function()
			while g.Parent do
				upd()
				task.wait(1)
			end
			breaths[g] = nil
		end)
	end
	while true do
		for _, sf in ipairs(stages:GetChildren()) do
			local g = sf:FindFirstChild("Guardian")
			if g and g:IsA("Model") then
				attach(g)
			end
		end
		task.wait(3)
	end
end)

-- =====================================================================
-- SLEEPING GUARDIANS: blue "Z z z" float up from every guardian that's asleep
-- =====================================================================
task.spawn(function()
	local stages = workspace:WaitForChild("Stages", 30)
	if not stages then
		return
	end
	local function puff(g)
		local root = g.PrimaryPart
		if not root then
			return
		end
		local h = (g:GetAttribute("Height") or 12)
		local bb = Instance.new("BillboardGui")
		bb.Name = "Zzz"
		bb.Size = UDim2.fromOffset(52, 52) -- (bigger snoring Zs - owner picked "more personality while sleeping")
		bb.StudsOffsetWorldSpace = Vector3.new(math.random(-10, 10) / 10, h + 0.5, 0)
		bb.LightInfluence = 0
		bb.MaxDistance = 160
		local l = Instance.new("TextLabel")
		l.Size = UDim2.fromScale(1, 1)
		l.BackgroundTransparency = 1
		l.Font = Enum.Font.FredokaOne
		l.TextScaled = true
		l.Text = "Z"
		l.TextColor3 = Color3.fromRGB(70, 190, 255)
		local st = Instance.new("UIStroke")
		st.Thickness = 3
		st.Color = Color3.fromRGB(255, 255, 255)
		st.Parent = l
		l.Parent = bb
		bb.Parent = root
		local drift = Vector3.new(math.random(10, 25) / 10, 5, 0)
		TweenService:Create(
			bb,
			TweenInfo.new(2.4, Enum.EasingStyle.Sine),
			{ StudsOffsetWorldSpace = bb.StudsOffsetWorldSpace + drift, Size = UDim2.fromOffset(110, 110) }
		):Play()
		TweenService
			:Create(l, TweenInfo.new(2.4, Enum.EasingStyle.Quad, Enum.EasingDirection.In), { TextTransparency = 1 })
			:Play()
		TweenService
			:Create(st, TweenInfo.new(2.4, Enum.EasingStyle.Quad, Enum.EasingDirection.In), { Transparency = 1 })
			:Play()
		task.delay(2.5, function()
			bb:Destroy()
		end)
	end
	while true do
		task.wait(0.9)
		local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		for _, sf in ipairs(stages:GetChildren()) do
			local g = sf:FindFirstChild("Guardian")
			if
				g
				and g:GetAttribute("Asleep")
				and g.PrimaryPart
				and root
				and (g.PrimaryPart.Position - root.Position).Magnitude < 200
			then
				puff(g)
			end
		end
	end
end)

-- =====================================================================
-- STAGE WEATHER: walk into a stage and its particles fall around you (your screen only)
--   Storm = rain streaks, Volcano = little red embers drifting down
-- =====================================================================
do
	local SPARK = "rbxasset://textures/particles/sparkles_main.dds"
	local sky = Instance.new("Part")
	sky.Name = "StageWeather"
	sky.Size = Vector3.new(110, 1, 110)
	sky.Transparency = 1
	sky.Anchored, sky.CanCollide, sky.CanQuery, sky.CanTouch = true, false, false, false
	sky.Parent = workspace
	local function emitter(props)
		local e = Instance.new("ParticleEmitter")
		e.Texture = SPARK
		e.EmissionDirection = Enum.NormalId.Bottom
		e.Enabled = false
		e.LightInfluence = 0
		for k, v in pairs(props) do
			(e :: any)[k] = v
		end
		e.Parent = sky
		return e
	end
	local WEATHER = {
		Storm = emitter({
			Name = "Rain",
			Texture = "rbxassetid://107181572552725", -- a thin white streak (drawn for this)
			Color = ColorSequence.new(Color3.fromRGB(200, 220, 255)),
			LightEmission = 0.3,
			Transparency = NumberSequence.new(0.25),
			Size = NumberSequence.new(3.2),
			Orientation = Enum.ParticleOrientation.FacingCameraWorldUp, -- streaks stay upright
			Speed = NumberRange.new(90, 120),
			Lifetime = NumberRange.new(0.5, 0.65),
			Rate = 900,
			SpreadAngle = Vector2.new(4, 4),
			Acceleration = Vector3.new(6, 0, 0), -- a little wind
		}),
		Frozen = emitter({
			Name = "Snow",
			Color = ColorSequence.new(Color3.new(1, 1, 1)),
			LightEmission = 0.2,
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1),
				NumberSequenceKeypoint.new(0.1, 0.05),
				NumberSequenceKeypoint.new(0.85, 0.1),
				NumberSequenceKeypoint.new(1, 1),
			}),
			Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.45), NumberSequenceKeypoint.new(1, 0.3) }),
			Speed = NumberRange.new(5, 9),
			Lifetime = NumberRange.new(5, 7),
			Rate = 380,
			SpreadAngle = Vector2.new(30, 30),
			Acceleration = Vector3.new(2, -1, 0), -- drifting gently sideways
			RotSpeed = NumberRange.new(-60, 60),
			Rotation = NumberRange.new(0, 360),
		}),
		Volcano = emitter({
			Name = "Embers",
			Color = ColorSequence.new({
				ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 220, 90)),
				ColorSequenceKeypoint.new(0.5, Color3.fromRGB(255, 90, 30)),
				ColorSequenceKeypoint.new(1, Color3.fromRGB(200, 30, 20)),
			}),
			LightEmission = 1,
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1),
				NumberSequenceKeypoint.new(0.1, 0.1),
				NumberSequenceKeypoint.new(0.8, 0.2),
				NumberSequenceKeypoint.new(1, 1),
			}),
			Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.7), NumberSequenceKeypoint.new(1, 0.2) }),
			Speed = NumberRange.new(6, 12),
			Lifetime = NumberRange.new(4, 6),
			Rate = 420,
			SpreadAngle = Vector2.new(35, 35),
			Acceleration = Vector3.new(0, -1.5, 0),
			RotSpeed = NumberRange.new(-90, 90),
			Rotation = NumberRange.new(0, 360),
		}),
		-- the other biomes: something in the air that says where you are (light rates: phones first)
		Meadow = emitter({
			Name = "Pollen",
			Color = ColorSequence.new(Color3.fromRGB(250, 246, 214)), -- (pale: owner kept seeing "yellow little dots")
			LightEmission = 0,
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1),
				NumberSequenceKeypoint.new(0.2, 0.2),
				NumberSequenceKeypoint.new(0.8, 0.3),
				NumberSequenceKeypoint.new(1, 1),
			}),
			Size = NumberSequence.new(0.16),
			Speed = NumberRange.new(1, 3),
			Lifetime = NumberRange.new(2.5, 4), -- (short: it never drifts into the next stage)
			Rate = 35,
			SpreadAngle = Vector2.new(80, 80),
			Acceleration = Vector3.new(1.2, 0.4, 0.6), -- floating on a breeze
			Drag = 0.4,
		}),
		Desert = emitter({
			Name = "Sand",
			Texture = "rbxasset://textures/particles/smoke_main.dds",
			Color = ColorSequence.new(Color3.fromRGB(230, 195, 130)),
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1),
				NumberSequenceKeypoint.new(0.3, 0.75),
				NumberSequenceKeypoint.new(1, 1),
			}),
			Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 3), NumberSequenceKeypoint.new(1, 7) }),
			Speed = NumberRange.new(2, 4),
			Lifetime = NumberRange.new(3, 4.5),
			Rate = 40,
			SpreadAngle = Vector2.new(60, 60),
			Acceleration = Vector3.new(18, 0, 3), -- gusts blowing sand across the dunes
		}),
		Cosmic = emitter({
			Name = "StarDust",
			Color = ColorSequence.new({
				ColorSequenceKeypoint.new(0, Color3.fromRGB(180, 200, 255)),
				ColorSequenceKeypoint.new(1, Color3.fromRGB(230, 160, 255)),
			}),
			LightEmission = 1,
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1),
				NumberSequenceKeypoint.new(0.3, 0),
				NumberSequenceKeypoint.new(0.6, 0.6),
				NumberSequenceKeypoint.new(0.8, 0),
				NumberSequenceKeypoint.new(1, 1),
			}), -- twinkle
			Size = NumberSequence.new(0.35),
			Speed = NumberRange.new(0.5, 2),
			Lifetime = NumberRange.new(5, 8),
			Rate = 150,
			SpreadAngle = Vector2.new(90, 90),
			Acceleration = Vector3.new(0, 0.3, 0), -- floating, no gravity
		}),
		Jungle = emitter({
			Name = "Fireflies",
			Color = ColorSequence.new(Color3.fromRGB(200, 255, 90)),
			LightEmission = 1,
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1),
				NumberSequenceKeypoint.new(0.25, 0),
				NumberSequenceKeypoint.new(0.5, 0.8),
				NumberSequenceKeypoint.new(0.75, 0),
				NumberSequenceKeypoint.new(1, 1),
			}), -- blinking
			Size = NumberSequence.new(0.4),
			Speed = NumberRange.new(1, 2.5),
			Lifetime = NumberRange.new(5, 8),
			Rate = 70,
			SpreadAngle = Vector2.new(90, 90),
			Acceleration = Vector3.new(0.5, 0.2, -0.5),
			Drag = 0.6,
		}),
		Abyss = emitter({
			Name = "Bubbles",
			EmissionDirection = Enum.NormalId.Top,
			Color = ColorSequence.new(Color3.fromRGB(170, 230, 255)),
			LightEmission = 0.4,
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1),
				NumberSequenceKeypoint.new(0.15, 0.1),
				NumberSequenceKeypoint.new(0.9, 0.25),
				NumberSequenceKeypoint.new(1, 1),
			}),
			Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.25), NumberSequenceKeypoint.new(1, 0.6) }),
			Speed = NumberRange.new(3, 6),
			Lifetime = NumberRange.new(4, 6),
			Rate = 160,
			SpreadAngle = Vector2.new(25, 25),
			Acceleration = Vector3.new(0, 2, 0), -- rising up to the surface
		}),
		Candy = emitter({
			Name = "Sprinkles",
			Color = ColorSequence.new({
				ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 120, 200)),
				ColorSequenceKeypoint.new(0.33, Color3.fromRGB(120, 220, 255)),
				ColorSequenceKeypoint.new(0.66, Color3.fromRGB(255, 240, 120)),
				ColorSequenceKeypoint.new(1, Color3.fromRGB(160, 255, 160)),
			}),
			LightEmission = 0.5,
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1),
				NumberSequenceKeypoint.new(0.1, 0),
				NumberSequenceKeypoint.new(0.85, 0),
				NumberSequenceKeypoint.new(1, 1),
			}),
			Size = NumberSequence.new(0.4),
			Speed = NumberRange.new(4, 7),
			Lifetime = NumberRange.new(4, 6),
			Rate = 160,
			SpreadAngle = Vector2.new(30, 30),
			RotSpeed = NumberRange.new(-180, 180),
			Rotation = NumberRange.new(0, 360),
		}),
		Crystal = emitter({
			Name = "Glitter",
			Color = ColorSequence.new({
				ColorSequenceKeypoint.new(0, Color3.fromRGB(150, 255, 255)),
				ColorSequenceKeypoint.new(1, Color3.fromRGB(220, 160, 255)),
			}),
			LightEmission = 1,
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1),
				NumberSequenceKeypoint.new(0.2, 0),
				NumberSequenceKeypoint.new(0.4, 0.7),
				NumberSequenceKeypoint.new(0.6, 0),
				NumberSequenceKeypoint.new(1, 1),
			}),
			Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.5), NumberSequenceKeypoint.new(1, 0.15) }),
			Speed = NumberRange.new(1, 3),
			Lifetime = NumberRange.new(4, 6),
			Rate = 160,
			SpreadAngle = Vector2.new(60, 60),
			RotSpeed = NumberRange.new(-120, 120),
			Rotation = NumberRange.new(0, 360),
		}),
		Wasteland = emitter({
			Name = "ToxicAsh",
			Color = ColorSequence.new({
				ColorSequenceKeypoint.new(0, Color3.fromRGB(170, 255, 90)),
				ColorSequenceKeypoint.new(1, Color3.fromRGB(110, 120, 90)),
			}),
			LightEmission = 0.5,
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1),
				NumberSequenceKeypoint.new(0.15, 0.2),
				NumberSequenceKeypoint.new(0.85, 0.3),
				NumberSequenceKeypoint.new(1, 1),
			}),
			Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.4), NumberSequenceKeypoint.new(1, 0.25) }),
			Speed = NumberRange.new(3, 6),
			Lifetime = NumberRange.new(5, 7),
			Rate = 220,
			SpreadAngle = Vector2.new(40, 40),
			Acceleration = Vector3.new(3, -0.5, 1), -- ash drifting in a dirty wind
			RotSpeed = NumberRange.new(-60, 60),
			Rotation = NumberRange.new(0, 360),
		}),
		Shadow = emitter({
			Name = "Wisps",
			Texture = "rbxasset://textures/particles/smoke_main.dds",
			EmissionDirection = Enum.NormalId.Top,
			Color = ColorSequence.new({
				ColorSequenceKeypoint.new(0, Color3.fromRGB(150, 70, 230)),
				ColorSequenceKeypoint.new(1, Color3.fromRGB(40, 10, 70)),
			}),
			LightEmission = 0.6,
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1),
				NumberSequenceKeypoint.new(0.3, 0.7),
				NumberSequenceKeypoint.new(1, 1),
			}),
			Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 1.5), NumberSequenceKeypoint.new(1, 5) }),
			Speed = NumberRange.new(1, 3),
			Lifetime = NumberRange.new(4, 6),
			Rate = 45,
			SpreadAngle = Vector2.new(40, 40),
			RotSpeed = NumberRange.new(-30, 30),
			Rotation = NumberRange.new(0, 360),
		}),
	}
	-- how high above you each one starts (rain from high up, bubbles and wisps from your feet)
	local HEIGHT = { Storm = 45, Abyss = -3, Shadow = -3, Desert = 4, Meadow = 6, Jungle = 6, Cosmic = 10 }
	local current = nil
	RunService.RenderStepped:Connect(function()
		local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		local st = root and root.Position.Z < Config.SafeZoneZ and Config.StageAt(root.Position.Z)
		local key = st and st.Key
		if os.clock() < flungUntil then
			key = nil -- flying home: no weather
		end
		if key ~= current then
			for k, e in pairs(WEATHER) do
				e.Enabled = k == key
				if k ~= key then
					-- (the old stage's particles go NOW: they ride along with you for 6-9 s, and a fast runner
					-- carried the Meadow pollen "all the way to frozen" - owner)
					e:Clear()
				end
			end
			current = key
		end
		if current and root then
			-- the cloud of particles follows you, a little ahead of where you're looking
			local ahead = camera.CFrame.LookVector * Vector3.new(1, 0, 1) * 20
			sky.CFrame = CFrame.new(root.Position + ahead + Vector3.new(0, HEIGHT[current] or 24, 0))
		end
	end)
end

-- =====================================================================
-- SKY: day -> golden hour -> sunset (orange, pink, purple) -> night (deep blue) -> sunrise, following the
-- SERVER clock (everyone sees the same sky), plus the stage looks (Volcano red, Storm grey) on top.
-- One Atmosphere + one colour grade drive it all, so the two never fight.
-- =====================================================================
do
	local Lighting = game:GetService("Lighting")
	for _, old in ipairs(Lighting:GetChildren()) do
		if old:IsA("Atmosphere") then
			old:Destroy() -- one atmosphere only (Roblox uses just one)
		end
	end
	local atm = Instance.new("Atmosphere")
	atm.Name = "SkyAtmosphere"
	atm.Parent = Lighting
	local grade = Instance.new("ColorCorrectionEffect")
	grade.Name = "SkyGrade"
	grade.Parent = Lighting
	-- real volumetric clouds drifting across the sky (they catch the sunrise / sunset light by themselves);
	-- each biome blends its own sky in below (storm clouds, pink candy clouds, a clear cosmic sky...)
	local clouds = workspace.Terrain:FindFirstChildOfClass("Clouds") or Instance.new("Clouds")
	clouds.Parent = workspace.Terrain
	local CLOUD_BASE = { 0.55, 0.62, Color3.new(1, 1, 1) } -- cover, density, colour (the hub)
	local CLOUDS = { -- per stage key: { cover, density, colour }
		Meadow = { 0.5, 0.6, Color3.new(1, 1, 1) },
		Desert = { 0.22, 0.4, Color3.fromRGB(255, 248, 235) },
		DesertStorm = { 0.45, 0.45, Color3.fromRGB(235, 205, 150) },
		Frozen = { 0.78, 0.6, Color3.fromRGB(235, 242, 255) },
		Volcano = { 0.72, 0.65, Color3.fromRGB(110, 85, 80) },
		Storm = { 0.95, 0.9, Color3.fromRGB(105, 110, 128) },
		Cosmic = { 0, 0, Color3.new(1, 1, 1) },
		Jungle = { 0.66, 0.7, Color3.new(1, 1, 1) },
		Abyss = { 0.35, 0.5, Color3.fromRGB(190, 225, 255) },
		Candy = { 0.62, 0.72, Color3.fromRGB(255, 205, 235) },
		Crystal = { 0.42, 0.5, Color3.fromRGB(210, 230, 255) },
		Wasteland = { 0.72, 0.62, Color3.fromRGB(175, 185, 120) },
		Shadow = { 0.85, 0.75, Color3.fromRGB(70, 50, 100) },
	}
	local C = Color3.fromRGB
	-- keyframes along the day (p: 0 = morning, 1 = the night timer runs out)
	-- (owner 2026-10-25, a reference game: "theres smthn about this game i think its the lighing and clouds" -> "Bright
	-- all day": the whole day is a bright cartoon MIDDAY - Roblox's blue sky, puffy white clouds, no haze, soft
	-- shadows. Only the night reset goes dark. Was morning -> golden hour -> sunset -> dusk, in a misty photo sky.)
	local MIDDAY = {
		Clock = 14,
		Bright = 2.4,
		Top = C(255, 250, 240),
		Out = C(150, 155, 175),
		Atm = { 0.22, 0, 0, 0, C(190, 215, 255), C(150, 185, 235) },
		Tint = C(255, 255, 255),
	}
	local KEYS = {
		table.clone(MIDDAY),
		table.clone(MIDDAY),
	}
	KEYS[1].p, KEYS[2].p = 0, 1
	local NIGHT = {
		Clock = 20.6,
		Bright = 1,
		Top = C(120, 140, 220),
		Out = C(85, 95, 150),
		Atm = { 0.42, 0.2, 1.4, 0, C(70, 80, 130), C(25, 30, 70) },
		Tint = C(185, 195, 255),
	}
	local function lerpKey(a, b, t)
		local function L(x, y)
			return typeof(x) == "Color3" and x:Lerp(y, t) or x + (y - x) * t
		end
		local atmL = {}
		for i = 1, 6 do
			atmL[i] = L(a.Atm[i], b.Atm[i])
		end
		return {
			Clock = L(a.Clock, b.Clock),
			Bright = L(a.Bright, b.Bright),
			Top = L(a.Top, b.Top),
			Out = L(a.Out, b.Out),
			Atm = atmL,
			Tint = L(a.Tint, b.Tint),
		}
	end
	local function dayLook(p)
		for i = 1, #KEYS - 1 do
			local a, b = KEYS[i], KEYS[i + 1]
			if p <= b.p then
				return lerpKey(a, b, math.clamp((p - a.p) / (b.p - a.p), 0, 1))
			end
		end
		return KEYS[#KEYS]
	end
	-- the stage looks sit on top of whatever the sky is doing
	local STAGE = {
		-- meadow: a warm, clear spring morning
		Meadow = { -- (the bright midday look, a touch warmer)
			Atm = { 0.22, 0, 0.1, 0, C(195, 220, 255), C(160, 195, 240) },
			Tint = C(255, 252, 245),
			Sat = 0.04,
		},
		-- desert: hot, bleached heat haze
		Desert = {
			Atm = { 0.42, 0.35, 2.4, 0.6, C(255, 225, 170), C(220, 160, 90) },
			Tint = C(255, 240, 215),
			Sat = 0.05,
		},
		-- frozen: cold blue mist
		Frozen = {
			Atm = { 0.5, 0.45, 2.4, 0.2, C(210, 230, 255), C(150, 180, 230) },
			Tint = C(225, 238, 255),
			Sat = -0.12,
		},
		-- cosmic: a deep violet starry night
		Cosmic = {
			Atm = { 0.55, 0.5, 2.6, 0.3, C(90, 70, 170), C(25, 15, 60) },
			Tint = C(200, 190, 255),
			Sat = 0.1,
			Exp = -0.5,
		},
		-- (owner 2026-10-21: "the volcano red is wayy to red" - was a thick bright-red fog + a pink-red screen tint;
		-- now a warm smoky haze: still hot, but things keep their own colours)
		Volcano = {
			Atm = { 0.4, 0.45, 1.8, 0.25, C(205, 140, 105), C(125, 70, 45) },
			Tint = C(255, 228, 210),
			Sat = 0,
			Exp = -0.12,
		},
		Storm = {
			Atm = { 0.6, 0.7, 3.5, 0, C(90, 98, 118), C(40, 44, 58) },
			Tint = C(175, 185, 210),
			Sat = -0.3,
			Exp = -0.3,
		},
		-- a sandstorm (only while the Desert's storm is on) - owner: "the desert is so like foggy" in a run: was a
		-- near white-out (density 0.82, haze 5); now a dusty gold haze you can still see the way home through
		DesertStorm = {
			Atm = { 0.42, 0.2, 1.8, 0, C(230, 200, 150), C(180, 140, 90) },
			Tint = C(255, 238, 210),
			Sat = -0.05,
		},
		-- steamy green jungle haze
		Jungle = { Atm = { 0.5, 0.5, 2.6, 0, C(120, 170, 90), C(50, 90, 40) }, Tint = C(215, 245, 200), Sat = 0.12 },
		-- deep under the sea: blue murk
		Abyss = {
			Atm = { 0.62, 0.55, 3, 0, C(40, 110, 170), C(10, 40, 80) },
			Tint = C(170, 210, 255),
			Sat = -0.05,
			Exp = -0.35,
		},
		-- candy land: sweet pink glow
		Candy = { Atm = { 0.4, 0.4, 2, 0.2, C(255, 190, 230), C(255, 140, 200) }, Tint = C(255, 230, 245), Sat = 0.2 },
		-- crystal caverns: icy cyan shimmer
		Crystal = {
			Atm = { 0.45, 0.5, 2.2, 0.4, C(170, 240, 255), C(120, 160, 255) },
			Tint = C(220, 245, 255),
			Sat = 0.15,
		},
		-- wasteland: sickly yellow-green haze
		Wasteland = { Atm = { 0.6, 0.5, 3.5, 0, C(180, 200, 90), C(90, 90, 40) }, Tint = C(235, 240, 190), Sat = -0.15 },
		-- the shadow realm: dark purple dusk - spooky, but you can see the path and the boss
		-- (owner: "lighting here is way too dark u cant even see the boss" - was exposure -0.9 + 3.5 haze)
		Shadow = {
			Atm = { 0.42, 0.35, 1.6, 0, C(120, 80, 170), C(45, 25, 80) },
			Tint = C(215, 200, 245),
			Sat = -0.05,
			Exp = -0.2,
		},
	}
	local stageMix, wasNight, nightMix = {}, false, 0
	local baseExposure = Lighting.ExposureCompensation
	local baseAmbient, shadowLit = Lighting.Ambient, false
	local last = os.clock()
	RunService.Heartbeat:Connect(function()
		local now = os.clock()
		local dt = math.min(now - last, 0.1)
		last = now
		local server = workspace:GetServerTimeNow()
		local night = GameState:GetAttribute("Night") == true
		local dayLen = GameState:GetAttribute("DayLength") or Config.DayLength
		local left = (GameState:GetAttribute("DayEnds") or server) - server
		local p = math.clamp(1 - left / dayLen, 0, 1)
		if wasNight and not night then
			Lighting.ClockTime = 6.6 -- sunrise: jump the clock forward instead of spinning backwards
		end
		wasNight = night
		-- night fades in / out over ~2 seconds
		nightMix = math.clamp(nightMix + (night and dt or -dt) / 2, 0, 1)
		local look = lerpKey(dayLook(night and 1 or p), NIGHT, nightMix)
		-- which stage you're in (fades over ~1.5 s)
		local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		local st = root and root.Position.Z < Config.SafeZoneZ and Config.StageAt(root.Position.Z)
		local key = st and STAGE[st.Key] and st.Key or nil
		-- the Desert's sandstorm thickens the air until you can barely see (while that storm is on)
		if st and st.Key == "Desert" and workspace:GetAttribute("Storm_Desert") then
			key = "DesertStorm"
		end
		if now < flungUntil then
			key = nil
		end
		for k in pairs(STAGE) do
			stageMix[k] = math.clamp((stageMix[k] or 0) + (k == key and dt or -dt) / 1.5, 0, 1)
		end
		local atmV, tint, sat, expo = look.Atm, look.Tint, 0.1 * (1 - nightMix), 0 -- (+10% colour by day)
		for k, s in pairs(STAGE) do
			local m = stageMix[k]
			if m > 0 then
				local mixed = {}
				for i = 1, 6 do
					local x, y = atmV[i], s.Atm[i]
					mixed[i] = typeof(x) == "Color3" and x:Lerp(y, m) or x + (y - x) * m
				end
				atmV, tint, sat, expo = mixed, tint:Lerp(s.Tint, m), sat + s.Sat * m, expo + (s.Exp or 0) * m
			end
		end
		-- smooth: ease the clock toward its target so it never jumps
		local clock = Lighting.ClockTime
		local d = look.Clock - clock
		if math.abs(d) > 12 then
			d -= math.sign(d) * 24
		end
		Lighting.ClockTime = (clock + d * math.min(1, dt * 2)) % 24
		Lighting.Brightness = look.Bright
		Lighting.ColorShift_Top = look.Top
		Lighting.OutdoorAmbient = look.Out
		atm.Density, atm.Offset, atm.Haze, atm.Glare, atm.Color, atm.Decay =
			atmV[1], atmV[2], atmV[3], atmV[4], atmV[5], atmV[6]
		local cc, cd, ccol = CLOUD_BASE[1], CLOUD_BASE[2], CLOUD_BASE[3]
		for k, m in pairs(stageMix) do
			local c = CLOUDS[k]
			if c and m > 0 then
				cc, cd, ccol = cc + (c[1] - cc) * m, cd + (c[2] - cd) * m, ccol:Lerp(c[3], m)
			end
		end
		clouds.Cover, clouds.Density, clouds.Color = cc, cd, ccol
		grade.TintColor, grade.Saturation = tint, sat
		-- darker realms (Shadow, Cosmic, the deep Abyss) dim the whole view, sky included
		Lighting.ExposureCompensation = baseExposure + expo
		-- THE SHADOW KING's FIGHT (owner: "this lighting needs some work" - full night made it a dark blue mush): a
		-- night sky with stars over the void, but the ARENA well lit in a cool violet-white, no blue cast, no haze
		if player:GetAttribute("InBoss") == "Shadow" then
			Lighting.ClockTime = 0
			-- (owner 2026-10-29: "still too dark" - a lot more ambient + exposure; the colour comes from the stage
			-- lights round the arena, BossClient voidSky)
			Lighting.Brightness = 2.3
			Lighting.OutdoorAmbient = Color3.fromRGB(165, 155, 195)
			Lighting.Ambient = Color3.fromRGB(105, 95, 135)
			Lighting.ColorShift_Top = Color3.fromRGB(235, 220, 255)
			Lighting.ExposureCompensation = math.max(baseExposure, 0) + 0.05 -- (owner: "shadow stage is still bright")
			atm.Density, atm.Haze, atm.Glare = 0.18, 0, 0
			-- (the void's colour never sits still: violet -> magenta -> crimson -> back, ~24 s round)
			local u = (os.clock() / 24) % 1
			local V, M, K = Color3.fromRGB(120, 70, 200), Color3.fromRGB(200, 60, 170), Color3.fromRGB(170, 40, 80)
			atm.Color = u < 1 / 3 and V:Lerp(M, u * 3) or u < 2 / 3 and M:Lerp(K, u * 3 - 1) or K:Lerp(V, u * 3 - 2)
			atm.Density = 0.2
			grade.TintColor, grade.Saturation = Color3.fromRGB(245, 238, 255), 0.08
			shadowLit = true
		elseif shadowLit then
			shadowLit = false
			Lighting.Ambient = baseAmbient
		end
	end)
end

-- =====================================================================
-- THUNDERSTORM (Storm stage only): every few seconds a lightning bolt cracks down in the distance,
-- the sky flashes white and the thunder rolls. Only you see / hear it, only while you're in Storm.
-- =====================================================================
do
	local Lighting = game:GetService("Lighting")
	local flash = Instance.new("ColorCorrectionEffect")
	flash.Name = "ThunderFlash"
	flash.Parent = Lighting
	local function bolt(top: Vector3, bottom: Vector3)
		-- a jagged neon bolt from the clouds to the wall tops, made of a few segments
		local model = Instance.new("Model")
		model.Name = "LightningBolt"
		local pts = { top }
		local n = 7
		for i = 1, n - 1 do
			local p = top:Lerp(bottom, i / n)
			table.insert(pts, p + Vector3.new(math.random(-6, 6), 0, math.random(-6, 6)))
		end
		table.insert(pts, bottom)
		for i = 1, #pts - 1 do
			local a, b = pts[i], pts[i + 1]
			local seg = Instance.new("Part")
			seg.Anchored, seg.CanCollide, seg.CanQuery, seg.CanTouch, seg.CastShadow = true, false, false, false, false
			seg.Material = Enum.Material.Neon
			seg.Color = Color3.fromRGB(220, 235, 255)
			seg.Size = Vector3.new(0.8, 0.8, (b - a).Magnitude)
			seg.CFrame = CFrame.lookAt((a + b) / 2, b)
			seg.Parent = model
		end
		local light = Instance.new("PointLight")
		light.Brightness, light.Range, light.Color = 6, 60, Color3.fromRGB(200, 220, 255)
		light.Parent = model:FindFirstChildWhichIsA("BasePart")
		model.Parent = workspace
		task.delay(0.25, function()
			model:Destroy()
		end)
	end
	task.spawn(function()
		while true do
			task.wait(math.random(50, 110) / 10) -- every 5 - 11 seconds
			local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
			local st = root and root.Position.Z < Config.SafeZoneZ and Config.StageAt(root.Position.Z)
			if st and st.Key == "Storm" and os.clock() >= flungUntil then
				-- strike somewhere ahead of you, out on the wall tops or above them
				local side = math.random() < 0.5 and -1 or 1
				local x = side * math.random(Config.PathHalfWidth, Config.PathHalfWidth + 40)
				local z = math.clamp(root.Position.Z - math.random(20, 90), st.Z1 + 10, st.Z0 - 10)
				bolt(Vector3.new(x + math.random(-10, 10), 140, z), Vector3.new(x, 30, z))
				flash.Brightness, flash.Contrast = 0.45, 0.2
				TweenService:Create(flash, TweenInfo.new(0.5, Enum.EasingStyle.Quad), { Brightness = 0, Contrast = 0 })
					:Play()
				-- the thunder rolls in a moment after the flash
				task.delay(math.random(2, 8) / 10, function()
					-- (skip it if you got flung / left the Storm in the meantime)
					local r2 = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
					local st2 = r2 and r2.Position.Z < Config.SafeZoneZ and Config.StageAt(r2.Position.Z)
					if st2 and st2.Key == "Storm" and os.clock() >= flungUntil then
						SoundFX.Play("Thunder")
					end
				end)
			end
		end
	end)
end

-- =====================================================================
-- NIGHT CRICKETS: grasshoppers / crickets chirp from dusk through the night, fading in and out
-- =====================================================================
do
	local crickets = Instance.new("Sound")
	crickets.Name = "NightCrickets"
	crickets.SoundId = "rbxassetid://1844574589" -- Grillen/Zikaden (crickets & cicadas, APM)
	crickets.Looped = true
	crickets.Volume = 0
	crickets.Parent = game:GetService("SoundService")
	local MAX = 0.6
	local vol = 0
	RunService.Heartbeat:Connect(function(dt)
		local server = workspace:GetServerTimeNow()
		local night = GameState:GetAttribute("Night") == true
		local dayLen = GameState:GetAttribute("DayLength") or Config.DayLength
		local left = (GameState:GetAttribute("DayEnds") or server) - server
		local p = math.clamp(1 - left / dayLen, 0, 1)
		-- in from late dusk (last ~4% of the day), full at night
		local want = (night and 1 or math.clamp((p - 0.96) / 0.04, 0, 1)) * MAX
		if not SoundFX.SfxOn then
			want = 0
		end
		vol += (want - vol) * math.min(1, dt * 0.8)
		crickets.Volume = vol
		if vol > 0.01 and not crickets.IsPlaying then
			crickets:Play()
		elseif vol <= 0.01 and crickets.IsPlaying then
			crickets:Stop()
		end
	end)
end

-- ICE (Frozen ice patches): on Ice you keep sliding the way you were going; steering only slowly bends it
do
	local slide = nil
	RunService.Heartbeat:Connect(function(dt)
		local char = player.Character
		local hum = char and char:FindFirstChildOfClass("Humanoid")
		local root = char and char:FindFirstChild("HumanoidRootPart")
		if not (hum and root) then
			return
		end
		local v = root.AssemblyLinearVelocity
		-- (only in a chase - carrying an egg - or a Frozen forecast: someone else's chase can't touch you)
		local inChase = (player:GetAttribute("CarryCount") or 0) > 0 or workspace:GetAttribute("Forecast") == "Frozen"
		if hum.FloorMaterial == Enum.Material.Ice and inChase then
			local flat = Vector3.new(v.X, 0, v.Z)
			if not slide or flat.Magnitude > slide.Magnitude + 1 then
				slide = flat -- (stepping on, or knocked faster: carry that speed)
			elseif hum.MoveDirection.Magnitude > 0.1 then
				-- steering on ice only slowly bends your slide toward where you want to go
				local want = hum.MoveDirection * hum.WalkSpeed
				slide = slide:Lerp(want, math.clamp(dt * 1.5, 0, 1))
			else
				-- let go: you keep gliding, slowing down only a little (no braking on ice)
				slide = slide * math.max(0, 1 - dt * 0.6)
			end
			root.AssemblyLinearVelocity = Vector3.new(slide.X, v.Y, slide.Z)
		else
			slide = nil
		end
	end)
end

-- =====================================================================
-- EGG WEIGHT CARDS (GameServer/Nests buildKGCard): the Speed chip under each nest egg's kg turns GREEN with a tick
-- when YOUR Speed can carry it home, RED when it can't (each player sees it for their own Speed)
-- =====================================================================
do
	local OK_COL, NO_COL = Color3.fromRGB(70, 220, 60), Color3.fromRGB(235, 40, 40)
	local function paint(bb)
		local chip = bb:FindFirstChild("Need")
		local label = chip and chip:FindFirstChild("Label")
		local need = bb:GetAttribute("Need")
		if not label or not need then
			return
		end
		local mine = tonumber(player:GetAttribute("Speed")) or 0
		local ok = mine >= need
		chip.BackgroundColor3 = ok and OK_COL or NO_COL
		label.Text = (ok and "✔ ⚡ " or "⚡ ")
			.. Config.Format(Config.ShowSpeed(need, player:GetAttribute("Rebirths")))
	end
	local function paintAll()
		for _, bb in ipairs(CollectionService:GetTagged("EggKGTag")) do
			paint(bb)
		end
	end
	player:GetAttributeChangedSignal("Rebirths"):Connect(paintAll)
	CollectionService:GetInstanceAddedSignal("EggKGTag"):Connect(function(bb)
		task.defer(paint, bb)
	end)
	player:GetAttributeChangedSignal("Speed"):Connect(paintAll)
	task.spawn(paintAll)
end

-- YOUR GIANT EGG OVERHEAD (GameServer Carry: a giant pet egg rides over your head at full nest size, ~45 studs):
-- the camera sat inside it and the whole screen was egg - the strikes' warning circles couldn't be seen, so every
-- giant egg run home ended in a strike hit (owner: 31.3Qa Speed "always caught" with a 2.8K KG Shadow egg).
-- On YOUR screen it's see-through; everyone else still sees the full trophy.
do
	local GIANT_EGG_SEE_THROUGH = 0.8
	RunService:BindToRenderStep("SH_OwnGiantEgg", Enum.RenderPriority.Camera.Value + 2, function()
		local char = player.Character
		if not char then
			return
		end
		for _, m in ipairs(char:GetChildren()) do
			if (m.Name == "CarriedEgg" or m.Name == "HeldEgg") and m:GetAttribute("Overhead") then
				-- (every frame: the default camera's TransparencyController also writes this on character parts)
				for _, d in ipairs(m:GetDescendants()) do
					if d:IsA("BasePart") or d:IsA("Decal") then
						d.LocalTransparencyModifier = GIANT_EGG_SEE_THROUGH
					end
				end
			end
		end
	end)
end

-- ⚙️ SETTINGS (ClientUI Settings window): PET LABELS on / off, and OTHER PLAYERS' PETS shown / hidden (a hidden pet
-- is see-through for you only - LocalTransparencyModifier - with its tag, effects and lights off)
task.spawn(function()
	local hiddenSet = {}
	while true do
		local tagsOn = player:GetAttribute("Set_PetTags") ~= false
		local showOthers = player:GetAttribute("Set_OtherPets") ~= false
		local mine = "Pen" .. tostring(player:GetAttribute("Pen"))
		local f = workspace:FindFirstChild("PenPets")
		for _, m in ipairs(f and f:GetChildren() or {}) do
			local hide = not showOthers and m:GetAttribute("PenName") ~= nil and m:GetAttribute("PenName") ~= mine
			if hide ~= (hiddenSet[m] == true) then
				hiddenSet[m] = hide or nil
				for _, d in ipairs(m:GetDescendants()) do
					if d:IsA("BasePart") then
						d.LocalTransparencyModifier = hide and 1 or 0
					elseif d:IsA("ParticleEmitter") or d:IsA("Light") or d:IsA("Trail") or d:IsA("Beam") then
						d.Enabled = not hide
					end
				end
			end
			for _, d in ipairs(m:GetDescendants()) do
				if d:IsA("BillboardGui") and d.Name == "PetTag" then
					d.Enabled = tagsOn and not hide
					-- (owner: "make it so ur able to see the rarity from anywhere like in ur pen": YOUR pets' tags draw
					-- over everything - big pets in front used to cover them - and from across the pen; other pens'
					-- tags stay normal, so the screen isn't a wall of labels)
					local own = m:GetAttribute("PenName") == mine
					d.AlwaysOnTop = own
					d.MaxDistance = own and 220 or 75
				end
			end
		end
		for m in pairs(hiddenSet) do
			if not m.Parent then
				hiddenSet[m] = nil
			end
		end
		task.wait(0.5)
	end
end)

-- OTHER RUNNERS' STRIKES (owner: "when ur in a run u can['t] see other people disaster strikes but when ur not in a run
-- u can see it"): a chase's strike parts carry "StrikeFor" = the runner's UserId (GameServer Hazards). While YOU are on
-- a run (carrying eggs), everyone else's strikes are hidden on your screen - effects, lights, sounds and all - so you
-- never mistake them for yours (they can't hit you either). Off a run you see everything.
task.spawn(function()
	local hz = workspace:WaitForChild("Hazards", 60)
	if not hz then
		return
	end
	local me = player.UserId
	local hidden = {} -- [instance] = true while hidden
	local function setHidden(inst, hide)
		if inst:IsA("BasePart") or inst:IsA("Decal") then
			inst.LocalTransparencyModifier = hide and 1 or 0
		elseif inst:IsA("ParticleEmitter") or inst:IsA("Beam") or inst:IsA("Trail") or inst:IsA("Light") then
			if hide then
				if inst.Enabled then
					inst:SetAttribute("SH_WasOn", true)
					inst.Enabled = false
				end
			elseif inst:GetAttribute("SH_WasOn") then
				inst.Enabled = true
				inst:SetAttribute("SH_WasOn", nil)
			end
		elseif inst:IsA("Sound") then
			if hide then
				inst:SetAttribute("SH_Vol", inst:GetAttribute("SH_Vol") or inst.Volume)
				inst.Volume = 0
			elseif inst:GetAttribute("SH_Vol") then
				inst.Volume = inst:GetAttribute("SH_Vol")
				inst:SetAttribute("SH_Vol", nil)
			end
		elseif inst:IsA("BillboardGui") or inst:IsA("SurfaceGui") then
			inst.Enabled = not hide
		end
	end
	local function ownerOf(inst)
		local a = inst
		while a and a ~= hz do
			local o = a:GetAttribute("StrikeFor")
			if o then
				return o
			end
			a = a.Parent
		end
		return nil
	end
	local function inRun()
		return (tonumber(player:GetAttribute("CarryCount")) or 0) > 0 or player:GetAttribute("Chased") == true
	end
	local function apply(inst)
		local o = ownerOf(inst)
		local hide = o ~= nil and o ~= me and inRun()
		if hide ~= (hidden[inst] == true) then
			hidden[inst] = hide or nil
			setHidden(inst, hide)
		end
	end
	hz.DescendantAdded:Connect(function(d)
		task.defer(apply, d) -- (after the server's script has set it up)
	end)
	while true do
		task.wait(0.25)
		local run = inRun()
		for _, d in ipairs(hz:GetDescendants()) do
			if run or hidden[d] then
				apply(d)
			end
		end
		for d in pairs(hidden) do
			if not d.Parent then
				hidden[d] = nil
			end
		end
	end
end)
