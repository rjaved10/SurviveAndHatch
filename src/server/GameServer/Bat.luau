-- =====================================================================
--  BAT: every player gets a weapon (the Bat by default; better ones in the Item Shop: Config.Weapons). Out in the stages, swing it at someone who's carrying an
--  egg: they get knocked over and drop it - grab it before they do!
--  * only egg carriers can be hit (no bonking people for fun), and only out in the stages
--  * after a hit the victim is safe from bats for a few seconds (no hit-lock)
--  * the client (ClientUI) has the Bat button + Q key; Roblox's own backpack bar is off
-- =====================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage:WaitForChild("Config"))

local COOLDOWN = 0.55 -- seconds between swings (the swing animation is ~0.5 s)
local REACH = 10 -- studs from you to them (checked when you click AND when the hit lands: lag + running)
local IMMUNE = 4 -- seconds a victim can't be hit again

return function(Ctx)
	local API = {}
	local lastSwing = {}
	local lastDur = {} -- (the last swing's length: a special takes longer)
	local immuneUntil = {}
	local missHint = {}

	local function rootOf(plr)
		return plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
	end
	local function inStage(root)
		return root.Position.Z < Config.SafeZoneZ
	end

	-- the player's weapon (Item Shop: Config.Weapons; the Bat is free and the default)
	local function weaponOf(plr)
		local d = Ctx.Data[plr]
		return (d and Config.WeaponByKey[d.Weapon or ""]) or Config.Weapons[1]
	end
	API.weaponOf = weaponOf

	-- ONE TOOL TEMPLATE PER WEAPON: an invisible Handle along +Z (held like a sword, the hand at z = -1.5)
	-- + the weapon's mesh (upright in its model: turned to run along +Z, its grip in the hand) + its live
	-- effect. A display copy of each mesh goes to ReplicatedStorage.WeaponModels for the shop's pictures.
	local display = Instance.new("Folder")
	display.Name = "WeaponModels"
	display.Parent = ReplicatedStorage
	local templates = {} -- [key] = Tool
	local FX = {
		Snow = { Color3.fromRGB(220, 245, 255), "rbxasset://textures/particles/sparkles_main.dds", 0.35 },
		Fire = { Color3.fromRGB(255, 140, 40), "rbxasset://textures/particles/fire_main.dds", 0.5 },
		Sparks = { Color3.fromRGB(140, 210, 255), "rbxasset://textures/particles/sparkles_main.dds", 0.4 },
		Stars = { Color3.fromRGB(255, 170, 240), "rbxasset://textures/particles/sparkles_main.dds", 0.4 },
		Void = { Color3.fromRGB(150, 60, 255), "rbxasset://textures/particles/smoke_main.dds", 0.6 },
	}
	local function noPhys(p)
		p.CanCollide, p.CanTouch, p.CanQuery, p.Massless = false, false, false, true
		p.Anchored = false
	end
	-- THE BLOCK-BUILT WEAPONS (owner: "also need new weapon models" -> "make them 1000x cooler"): the baked models from
	-- tools/claude_design/weapons, installed in Studio as ReplicatedStorage.V17Assets.Weapons3D.Pet_Weapon<Key> (MeshParts
	-- + SurfaceAppearance - a script can't make those, so they're templates). Sized to the weapon's Config height,
	-- upright with the bottom at y = 0 (the hand at y = Grip) - the same weapon space as the old single mesh.
	local function addTrailAndFx(w, tool, handle, toHandle, top)
		local a0 = Instance.new("Attachment")
		a0.Name = "TrailTop"
		a0.Position = (toHandle * CFrame.new(0, top - 0.3, 0)).Position
		a0.Parent = handle
		local a1 = Instance.new("Attachment")
		a1.Name = "TrailLow"
		a1.Position = (toHandle * CFrame.new(0, math.max(w.Grip + 1, top - 2.2), 0)).Position
		a1.Parent = handle
		local tr = Instance.new("Trail")
		tr.Name = "SwingTrail"
		tr.Attachment0, tr.Attachment1 = a0, a1
		tr.Color = ColorSequence.new(w.C1, w.C2)
		tr.Transparency = NumberSequence.new(0.25, 1)
		tr.Lifetime = 0.2
		tr.LightEmission = 0.6
		tr.FaceCamera = true
		tr.Enabled = false
		tr.Parent = handle
		local fx = w.Fx and FX[w.Fx]
		if fx then
			local a = Instance.new("Attachment")
			a.Name = "FxPoint"
			a.Position = (toHandle * CFrame.new(0, w.FxY or (top * 0.8), 0)).Position
			a.Parent = handle
			local pe = Instance.new("ParticleEmitter")
			pe.Color = ColorSequence.new(fx[1])
			pe.Texture = fx[2]
			pe.LightEmission = w.Fx == "Void" and 0.6 or 1
			pe.Rate = w.Fx == "Void" and 24 or 14
			pe.Lifetime = NumberRange.new(0.4, 0.8)
			pe.Speed = NumberRange.new(0.5, 2)
			pe.SpreadAngle = Vector2.new(180, 180)
			pe.Size = NumberSequence.new(fx[3], 0)
			pe.Transparency = NumberSequence.new(0.2, 1)
			pe.Parent = a
			local light = Instance.new("PointLight")
			light.Color, light.Range, light.Brightness = fx[1], w.Fx == "Void" and 14 or 8, w.Fx == "Void" and 3 or 1.2
			light.Parent = a
		end
	end
	local function buildBlock(w, tmpl)
		local src = tmpl:Clone()
		local _, ext0 = src:GetBoundingBox()
		if ext0.Y > 0 then
			src:ScaleTo(src:GetScale() * (w.Size.Y / ext0.Y))
		end
		local cf, ext = src:GetBoundingBox()
		-- weapon space: upright, the bottom at y = 0, centred on the shaft
		src:PivotTo(CFrame.new(Vector3.new(0, ext.Y / 2, 0) - cf.Position) * src:GetPivot())
		local parts = {}
		for _, p in ipairs(src:GetDescendants()) do
			if p:IsA("BasePart") and p.Transparency < 1 then
				table.insert(parts, p)
			end
		end
		-- the display copy (the shop's 3D view): anchored, in weapon space
		local dm = Instance.new("Model")
		dm.Name = w.Key
		for _, p in ipairs(parts) do
			local q = p:Clone()
			q.Anchored = true
			q.CanCollide, q.CanQuery, q.CanTouch = false, false, false
			q.Parent = dm
		end
		dm.Parent = display
		-- the tool
		local tool = Instance.new("Tool")
		tool.Name = "Bat" -- (every weapon is "Bat" to the scripts: the hotbar slot, Q, the swing)
		tool.ToolTip = w.Name
		tool.CanBeDropped = false
		tool:SetAttribute("WeaponKey", w.Key)
		tool.GripPos = Vector3.new(0, 0, -1.5)
		tool.GripForward = Vector3.new(-1, 0, 0)
		tool.GripRight = Vector3.new(0, 1, 0)
		tool.GripUp = Vector3.new(0, 0, 1)
		local handle = Instance.new("Part")
		handle.Name = "Handle"
		handle.Size = Vector3.new(0.5, 0.5, 4.8)
		handle.Transparency = 1
		noPhys(handle)
		handle.Parent = tool
		local toHandle = CFrame.new(w.HoldForward or 0, 0, -1.5) -- (Config HoldForward: studs further out in front of the hand)
			* CFrame.Angles(0, math.rad(w.HoldTilt or 0), 0) -- (tipped FORWARD at the hand: Config HoldTilt)
			* CFrame.Angles(math.rad(90), 0, 0)
			* CFrame.new(0, -w.Grip, 0)
		for _, p in ipairs(parts) do
			local q = p:Clone()
			noPhys(q)
			q.CastShadow = false
			q.CFrame = toHandle * p.CFrame
			q.Name = (q.Name:sub(1, 4) == "Glow" and "Glow" or "") .. "WeaponMesh"
			q.Parent = tool
			local wc = Instance.new("WeldConstraint")
			wc.Part0, wc.Part1 = handle, q
			wc.Parent = q
		end
		src:Destroy()
		addTrailAndFx(w, tool, handle, toHandle, ext.Y)
		return tool
	end
	local function build(w)
		local assets = ReplicatedStorage:FindFirstChild("V17Assets")
		local w3d = assets and assets:FindFirstChild("Weapons3D")
		local tmpl = w3d and w3d:FindFirstChild("Pet_Weapon" .. w.Key)
		if tmpl and tmpl:IsA("Model") then
			return buildBlock(w, tmpl)
		end
		local okMesh, mesh
		for try = 1, 4 do -- (asset downloads can fail now and then: try again)
			okMesh, mesh = pcall(function()
				return game:GetService("AssetService"):CreateMeshPartAsync(w.Mesh)
			end)
			if okMesh and mesh then
				break
			end
			task.wait(try * 1.5)
		end
		if not okMesh or not mesh then
			warn("[Bat] " .. w.Key .. " mesh didn't load:", mesh)
			return nil
		end
		mesh.Name = "WeaponMesh"
		mesh.TextureID = w.Tex
		mesh.Size = w.Size
		noPhys(mesh)
		-- the display copy: upright, its model origin at (0, 0, 0)
		local dm = Instance.new("Model")
		dm.Name = w.Key
		local dmesh = mesh:Clone()
		dmesh.Anchored = true
		dmesh.CFrame = CFrame.new(w.Center) * CFrame.Angles(0, math.pi, 0) -- (the FBX arrives turned 180)
		dmesh.Parent = dm
		dm.Parent = display
		-- the tool
		local tool = Instance.new("Tool")
		tool.Name = "Bat" -- (every weapon is "Bat" to the scripts: the hotbar slot, Q, the swing)
		tool.ToolTip = w.Name
		tool.CanBeDropped = false
		tool:SetAttribute("WeaponKey", w.Key)
		tool.GripPos = Vector3.new(0, 0, -1.5)
		tool.GripForward = Vector3.new(-1, 0, 0)
		tool.GripRight = Vector3.new(0, 1, 0)
		tool.GripUp = Vector3.new(0, 0, 1)
		local handle = Instance.new("Part")
		handle.Name = "Handle"
		handle.Size = Vector3.new(0.5, 0.5, 4.8)
		handle.Transparency = 1
		noPhys(handle)
		handle.Parent = tool
		-- weapon space (upright, grip at y = Grip) -> handle space (along +Z, grip at z = -1.5)
		local toHandle = CFrame.new(w.HoldForward or 0, 0, -1.5) -- (Config HoldForward: studs further out in front of the hand)
			* CFrame.Angles(0, math.rad(w.HoldTilt or 0), 0) -- (tipped FORWARD at the hand: Config HoldTilt)
			* CFrame.Angles(math.rad(90), 0, 0)
			* CFrame.new(0, -w.Grip, 0)
		mesh.CFrame = toHandle * CFrame.new(w.Center) * CFrame.Angles(0, math.pi, 0)
		mesh.Parent = tool
		local weld = Instance.new("WeldConstraint")
		weld.Part0, weld.Part1 = handle, mesh
		weld.Parent = mesh
		-- a SWING TRAIL down the weapon's top (ClientFX switches it on just for the swing)
		do
			local top = w.Center.Y + w.Size.Y / 2
			local a0 = Instance.new("Attachment")
			a0.Name = "TrailTop"
			a0.Position = (toHandle * CFrame.new(0, top - 0.3, 0)).Position
			a0.Parent = handle
			local a1 = Instance.new("Attachment")
			a1.Name = "TrailLow"
			a1.Position = (toHandle * CFrame.new(0, math.max(w.Grip + 1, top - 2.2), 0)).Position
			a1.Parent = handle
			local tr = Instance.new("Trail")
			tr.Name = "SwingTrail"
			tr.Attachment0, tr.Attachment1 = a0, a1
			tr.Color = ColorSequence.new(w.C1, w.C2)
			tr.Transparency = NumberSequence.new(0.25, 1)
			tr.Lifetime = 0.2
			tr.LightEmission = 0.6
			tr.FaceCamera = true
			tr.Enabled = false
			tr.Parent = handle
		end
		-- the VOID SCYTHE glows: a neon edge all along its curved blade (the same curve as
		-- tools/setpieces/Weapons.py) + a bright purple light
		if w.Key == "VoidScythe" then
			for k = 0, 15 do
				local a = math.rad(5 + k * 10)
				local x, y = math.sin(a) * 2.1, 6.0 + math.cos(a) * 2.1 * 0.55 - 0.3
				local wd = 0.8 * (1 - k / 19)
				local ang = -math.atan2(math.cos(a) * 2.1, -math.sin(a) * 2.1 * 0.55)
				local e = Instance.new("Part")
				e.Name = "GlowEdge"
				e.Material = Enum.Material.Neon
				e.Color = Color3.fromRGB(190, 110, 255)
				e.Size = Vector3.new(0.8, 0.1, 0.32)
				noPhys(e)
				e.CFrame = toHandle * CFrame.new(x, y - wd * 0.42 - 0.04, 0) * CFrame.Angles(0, 0, ang)
				e.Parent = tool
				local ew = Instance.new("WeldConstraint")
				ew.Part0, ew.Part1 = handle, e
				ew.Parent = e
			end
			local gem = Instance.new("Part") -- the gem at the top glows too
			gem.Name = "GlowGem"
			gem.Shape = Enum.PartType.Ball
			gem.Material = Enum.Material.Neon
			gem.Color = Color3.fromRGB(200, 120, 255)
			gem.Size = Vector3.new(0.46, 0.46, 0.46)
			noPhys(gem)
			gem.CFrame = toHandle * CFrame.new(0, 6.0, -0.32)
			gem.Parent = tool
			local gw = Instance.new("WeldConstraint")
			gw.Part0, gw.Part1 = handle, gem
			gw.Parent = gem
		end
		local fx = w.Fx and FX[w.Fx]
		if fx then
			local a = Instance.new("Attachment")
			a.Name = "FxPoint"
			a.Position = (toHandle * CFrame.new(0, w.FxY or 4, 0)).Position
			a.Parent = handle
			local pe = Instance.new("ParticleEmitter")
			pe.Color = ColorSequence.new(fx[1])
			pe.Texture = fx[2]
			pe.LightEmission = w.Fx == "Void" and 0 or 1
			pe.Rate = 14
			pe.Lifetime = NumberRange.new(0.4, 0.8)
			pe.Speed = NumberRange.new(0.5, 2)
			pe.SpreadAngle = Vector2.new(180, 180)
			pe.Size = NumberSequence.new(fx[3], 0)
			pe.Transparency = NumberSequence.new(0.2, 1)
			pe.Parent = a
			local light = Instance.new("PointLight")
			light.Color, light.Range, light.Brightness = fx[1], w.Fx == "Void" and 14 or 8, w.Fx == "Void" and 3 or 1.2
			if w.Fx == "Void" then -- (more of the purple glow drifting off the blade)
				pe.Rate = 24
				pe.LightEmission = 0.6
				local spark = pe:Clone()
				spark.Texture = "rbxasset://textures/particles/sparkles_main.dds"
				spark.Color = ColorSequence.new(Color3.fromRGB(210, 150, 255))
				spark.LightEmission = 1
				spark.Size = NumberSequence.new(0.3, 0)
				spark.Parent = a
			end
			light.Parent = a
		end
		return tool
	end
	local ready = false
	task.spawn(function()
		for _, w in ipairs(Config.Weapons) do
			templates[w.Key] = build(w)
		end
		ready = true
	end)
	local function sound(id, parent, speed, vol)
		local s = Instance.new("Sound")
		s.SoundId = id
		s.PlaybackSpeed = speed or 1
		s.Volume = vol or 0.7
		s.RollOffMaxDistance = 80
		s.Parent = parent
		s:Play()
		game:GetService("Debris"):AddItem(s, 3)
	end

	-- a weapon's sound set: every layer at once, the pitch nudged a little each time so it never repeats
	local function playSet(set, parent, pitch)
		for _, l in ipairs(set or {}) do
			sound(
				"rbxassetid://" .. l[1],
				parent,
				(l[2] or 1) * (pitch or 1) * (0.95 + math.random() * 0.1),
				l[3] or 0.8
			)
		end
	end

	-- THE SWING is drawn by every client (ClientFX "BatSwing"): the new avatar joints can't be posed
	-- from the server, so each screen turns the arm + tilts the bat for a moment itself
	local function swing(plr, tool)
		local t = os.clock()
		if lastSwing[plr] and t - lastSwing[plr] < COOLDOWN then
			return
		end
		local style = weaponOf(plr).Swing or "Bat"
		local st = Config.SwingStyles[style] or Config.SwingStyles.Bat
		if lastSwing[plr] and t - lastSwing[plr] < math.max(COOLDOWN, lastDur[plr] or st.Dur) then
			return
		end
		-- a boss fight: every few swings is the weapon's SPECIAL (its own animation + effect - BossFights)
		local wKey = weaponOf(plr).Key
		local sp = Ctx.BossFights and Ctx.BossFights.nextSwing and Ctx.BossFights.nextSwing(plr, wKey)
		if sp then
			style = "Sp_" .. wKey
			st = Config.SwingStyles[style]
		end
		lastSwing[plr] = t
		lastDur[plr] = st.Dur
		-- the closest egg carrier in front of you (asked when you click and again when the hit lands, so a
		-- carrier running away / a bit of lag doesn't make a clean hit miss)
		-- (owner: "hits at high speed do not work": positions reach the server a moment late, so at 100+ studs/s
		-- someone right next to you on your screen is 30+ studs off here - the reach grows with how fast you both go,
		-- ~0.3 s of travel, and a fast pass beside you counts even if they're a little behind you)
		local function flatSpeed(r)
			local v = r.AssemblyLinearVelocity
			return Vector2.new(v.X, v.Z).Magnitude
		end
		local function target(me, now)
			local best, bestD = nil, math.huge
			local mySpeed = flatSpeed(me)
			for _, other in ipairs(Players:GetPlayers()) do
				local r = other ~= plr and rootOf(other)
				-- (owner: "make it so u can smack anyone anywhere besides safe zone" - not only egg carriers)
				-- (owner 2026-10-29: "make it so u cant hit other players during a boss fight": no one in a boss fight
				-- - lobby or arena - hits or gets hit by another player)
				local inFight = Ctx.BossFights
					and Ctx.BossFights.fighterOf
					and (Ctx.BossFights.fighterOf[plr] or Ctx.BossFights.fighterOf[other])
				if r and not inFight and inStage(r) and (immuneUntil[other] or 0) < now then
					local off = (r.Position - me.Position) * Vector3.new(1, 0, 1)
					local d = off.Magnitude
					local hum = other.Character:FindFirstChildOfClass("Humanoid")
					local fast = math.max(mySpeed, flatSpeed(r))
					local reach = REACH + math.min(fast * 0.3, 45)
					local facing = d < 3 or fast > 40 or me.CFrame.LookVector:Dot(off.Unit) > 0
					if
						d < reach
						and d < bestD
						and facing
						and math.abs(r.Position.Y - me.Position.Y) < 8
						and hum
						and hum.Health > 0
					then
						best, bestD = other, d
					end
				end
			end
			return best
		end
		local me0 = rootOf(plr)
		local early = me0 and inStage(me0) and target(me0, t) or nil
		Ctx.FxEvent:FireAllClients("BatSwing", plr, style)
		local w = weaponOf(plr)
		local h = tool:FindFirstChild("Handle")
		if h then
			playSet(w.SwingSfx, h)
		end
		task.wait(st.HitAt) -- (the hit lands when the weapon comes round)
		local me = rootOf(plr)
		if not me or not inStage(me) then
			return
		end
		-- (the night's egg reset stops player-vs-player swings - but not a boss fight: it carries on through the night)
		if workspace:GetAttribute("Resetting") and not plr:GetAttribute("InBoss") then
			return
		end
		-- a BOSS next to you (a boss gate fight - GameServer BossFights): the swing hits it
		if Ctx.BossFights and Ctx.BossFights.batHit(plr, sp, wKey) then
			playSet(w.HitSfx, me, 0.85)
			return
		end
		-- a RAID boss next to you: the swing hits it (GameServer > Raids)
		if Ctx.Raids and Ctx.Raids.batHit and Ctx.Raids.batHit(plr) then
			playSet(w.HitSfx, me, 0.85)
			return
		end
		local best = target(me, t) or early
		if best then
			local br = rootOf(best)
			if not br or not inStage(br) then
				best = nil -- (they made it into the safe zone in the meantime)
			end
		end
		if not best then
			-- a miss: say why if someone was right there (once in a while, not every swing)
			for _, other in ipairs(Players:GetPlayers()) do
				local r = other ~= plr and rootOf(other)
				if r and (r.Position - me.Position).Magnitude < REACH and os.clock() > (missHint[plr] or 0) then
					missHint[plr] = os.clock() + 6
					Ctx.notify(
						plr,
						(immuneUntil[other] or 0) >= t and "They were just hit - give it a second!"
							or "Out in the stages only!",
						"hint"
					)
					break
				end
			end
			return
		end
		local vr = rootOf(best)
		immuneUntil[best] = t + IMMUNE
		-- carrying an egg: it's knocked loose; anyone else just gets smacked away
		local carrying = Ctx.Carry.isCarrying(best)
		local got = 0
		if carrying then
			local ok
			ok, got = Ctx.Carry.batSteal(plr, best)
			if not ok then
				return
			end
		end
		playSet(w.HitSfx, vr)
		-- knocked over, away from the hitter
		local away = ((vr.Position - me.Position) * Vector3.new(1, 0, 1))
		away = away.Magnitude > 0.1 and away.Unit or me.CFrame.LookVector
		best:SetAttribute("ACGrace", math.max(best:GetAttribute("ACGrace") or 0, workspace:GetServerTimeNow() + 3))
		Ctx.FxEvent:FireClient(best, "Ragdoll", away * 18 + Vector3.new(0, 16, 0), 1.6, true) -- (~5-6 studs: ClientFX keeps it there)
		Ctx.notify(
			best,
			"💥 "
				.. plr.DisplayName
				.. " hit you with a "
				.. weaponOf(plr).Name
				.. (carrying and " - your egg fell! Grab it back!" or "!"),
			"warn"
		)
		if not carrying then
			Ctx.notify(plr, "🏏 BONK! You smacked " .. best.DisplayName .. "!", "good")
		end
		if got > 0 then
			Ctx.notify(plr, "🏏 BONK! " .. best.DisplayName .. " dropped their egg - GRAB IT!", "good")
		end
	end

	local function give(plr, char)
		local bp = plr:WaitForChild("Backpack", 10)
		if not bp or char ~= plr.Character then
			return
		end
		if bp:FindFirstChild("Bat") or char:FindFirstChild("Bat") then
			return
		end
		local t0 = os.clock()
		while not ready and os.clock() - t0 < 20 do
			task.wait(0.2)
		end
		local w = weaponOf(plr)
		if not templates[w.Key] then -- (it failed to load at startup: one more go)
			templates[w.Key] = build(w)
		end
		local src = templates[w.Key] or templates.Bat
		if not src or char ~= plr.Character then
			return
		end
		local tool = src:Clone()
		tool.Activated:Connect(function()
			swing(plr, tool)
		end)
		tool.Parent = bp
	end
	-- a new weapon equipped (Item Shop): swap the tool, and keep it in your hand if it was
	function API.refresh(plr)
		local char = plr.Character
		local bp = plr:FindFirstChild("Backpack")
		local held = char and char:FindFirstChild("Bat")
		for _, where in ipairs({ char, bp }) do
			local old = where and where:FindFirstChild("Bat")
			if old then
				old:Destroy()
			end
		end
		if char then
			give(plr, char)
			local hum = char:FindFirstChildOfClass("Humanoid")
			local tool = bp and bp:FindFirstChild("Bat")
			if held and hum and tool then
				hum:EquipTool(tool)
			end
		end
	end
	local function onPlayer(plr)
		plr.CharacterAdded:Connect(function(char)
			give(plr, char)
		end)
		if plr.Character then
			task.spawn(give, plr, plr.Character)
		end
	end
	Players.PlayerAdded:Connect(onPlayer)
	for _, plr in ipairs(Players:GetPlayers()) do
		onPlayer(plr)
	end
	Players.PlayerRemoving:Connect(function(plr)
		lastSwing[plr] = nil
		immuneUntil[plr] = nil
		missHint[plr] = nil
	end)

	-- Studio only: ServerStorage.SH_TestBat:Invoke(attacker) = swing the attacker's bat
	if game:GetService("RunService"):IsStudio() then
		local hook = Instance.new("BindableFunction")
		hook.Name = "SH_TestBat"
		hook.OnInvoke = function(plr)
			local tool = (plr.Character and plr.Character:FindFirstChild("Bat")) or plr.Backpack:FindFirstChild("Bat")
			if tool then
				lastSwing[plr] = nil
				swing(plr, tool)
				return true
			end
			return false
		end
		hook.Parent = game:GetService("ServerStorage")
	end

	return API
end
