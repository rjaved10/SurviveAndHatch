-- =====================================================================
--  BAT: every player gets a wooden bat. Out in the stages, swing it at someone who's carrying an
--  egg: they get knocked over and their egg is YOURS (the stage's guardian chases you now).
--  * only egg carriers can be hit (no bonking people for fun), and only out in the stages
--  * after a hit the victim is safe from bats for a few seconds (no hit-lock)
--  * the client (ClientUI) has the Bat button + Q key; Roblox's own backpack bar is off
-- =====================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage:WaitForChild("Config"))

local COOLDOWN = 0.55 -- seconds between swings (the swing animation is ~0.5 s)
local REACH = 8 -- studs from you to them
local IMMUNE = 4 -- seconds a victim can't be hit again
local SWING_SFX = "rbxassetid://114339845055217" -- a hard swing whoosh (pitch varies a little per swing)
local HIT_SFX = "rbxassetid://9113502506" -- Body Hits 8 (ProSoundEffects): a wooden plank thumping a body

return function(Ctx)
	local API = {}
	local lastSwing = {}
	local immuneUntil = {}

	local function rootOf(plr)
		return plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
	end
	local function inStage(root)
		return root.Position.Z < Config.SafeZoneZ
	end

	-- the bat: a wooden grip with red tape + a fat barrel, held like a sword (points along +Z)
	local function part(props)
		local p = Instance.new("Part")
		p.CanCollide, p.CanTouch, p.CanQuery, p.Massless = false, false, false, true
		p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
		for k, v in pairs(props) do
			(p :: any)[k] = v
		end
		return p
	end
	local template = Instance.new("Tool")
	template.Name = "Bat"
	template.ToolTip = "Hit an egg carrier to steal their egg!"
	template.CanBeDropped = false
	template.GripPos = Vector3.new(0, 0, -1.5)
	template.GripForward = Vector3.new(-1, 0, 0)
	template.GripRight = Vector3.new(0, 1, 0)
	template.GripUp = Vector3.new(0, 0, 1)
	local handle = part({
		Name = "Handle",
		Size = Vector3.new(0.5, 0.5, 4.8),
		Transparency = 1,
		Parent = template,
	})
	-- the bat MESH (tools/blender_bat.py: a lathe-turned cartoon bat, painted texture; 3,024 triangles).
	-- Upright in the file (knob at -Y): turned to run along +Z, the grip tape lands in the hand at z = -1.5.
	local BAT_MESH = "rbxassetid://136311314924613"
	local BAT_TEX = "rbxassetid://106804881238016"
	local okMesh, mesh = pcall(function()
		return game:GetService("AssetService"):CreateMeshPartAsync(BAT_MESH)
	end)
	if okMesh and mesh then
		mesh.Name = "BatMesh"
		mesh.TextureID = BAT_TEX
		mesh.Size = Vector3.new(0.88, 4.8, 0.88)
		mesh.CanCollide, mesh.CanTouch, mesh.CanQuery, mesh.Massless = false, false, false, true
		mesh.CFrame = CFrame.Angles(math.rad(90), 0, 0)
		mesh.Parent = template
		local w = Instance.new("WeldConstraint")
		w.Part0, w.Part1 = handle, mesh
		w.Parent = mesh
	else
		warn("[Bat] the bat mesh didn't load - using the block bat:", mesh)
		-- a real baseball bat: knob, taped grip, a long smooth taper, a fat barrel with a rounded end
		-- (cylinders run along X: turned to run along Z; z = -1.5 is in your hand, the barrel is at +Z)
		local along = CFrame.Angles(0, math.rad(90), 0)
		local WOOD = Color3.fromRGB(214, 160, 98)
		local DARK = Color3.fromRGB(150, 96, 52)
		local TAPE = Color3.fromRGB(35, 35, 40)
		local RED = Color3.fromRGB(200, 40, 40)
		local function seg(name, z0, z1, dia, color, mat)
			return { name, Enum.PartType.Cylinder, Vector3.new(z1 - z0, dia, dia), (z0 + z1) / 2, color, mat }
		end
		local bits = {
			{ "Knob", Enum.PartType.Cylinder, Vector3.new(0.16, 0.62, 0.62), -2.32, DARK, Enum.Material.Wood },
			seg("Handle1", -2.26, -0.55, 0.32, WOOD, Enum.Material.Wood),
			seg("Tape", -2.2, -0.95, 0.37, TAPE, Enum.Material.Fabric),
			seg("TapeEnd", -1.0, -0.9, 0.39, RED, Enum.Material.Fabric),
		}
		-- the taper: 8 short rings, each a bit fatter (handle 0.34 -> barrel 0.84)
		for k = 0, 7 do
			local z0 = -0.6 + k * 0.17
			table.insert(bits, seg("Taper" .. k, z0, z0 + 0.19, 0.34 + (k + 1) * 0.0625, WOOD, Enum.Material.Wood))
		end
		table.insert(bits, seg("Barrel", 0.75, 2.05, 0.84, WOOD, Enum.Material.Wood))
		table.insert(bits, seg("Stripe", 1.1, 1.22, 0.86, RED, Enum.Material.SmoothPlastic))
		table.insert(bits, { "End", Enum.PartType.Ball, Vector3.new(0.84, 0.84, 0.84), 2.05, WOOD, Enum.Material.Wood })
		for _, b in ipairs(bits) do
			local p = part({
				Name = b[1],
				Shape = b[2],
				Size = b[3],
				Color = b[5],
				Material = b[6],
				CFrame = CFrame.new(0, 0, b[4]) * along,
				Parent = template,
			})
			local w = Instance.new("WeldConstraint")
			w.Part0, w.Part1 = handle, p
			w.Parent = p
		end
	end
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

	-- THE SWING is drawn by every client (ClientFX "BatSwing"): the new avatar joints can't be posed
	-- from the server, so each screen turns the arm + tilts the bat for a moment itself
	local function swing(plr, tool)
		local t = os.clock()
		if lastSwing[plr] and t - lastSwing[plr] < COOLDOWN then
			return
		end
		lastSwing[plr] = t
		Ctx.FxEvent:FireAllClients("BatSwing", plr)
		local h = tool:FindFirstChild("Handle")
		if h then
			sound(SWING_SFX, h, 0.95 + math.random() * 0.15, 0.8)
		end
		task.wait(0.2) -- (the hit lands when the bat comes round)
		local me = rootOf(plr)
		if not me or not inStage(me) or workspace:GetAttribute("Resetting") then
			return
		end
		-- a RAID boss next to you: the swing hits it (GameServer > Raids)
		if Ctx.Raids and Ctx.Raids.batHit and Ctx.Raids.batHit(plr) then
			sound(HIT_SFX, me, 0.8, 0.8)
			return
		end
		-- the closest egg carrier in front of you
		local best, bd = nil, REACH
		for _, other in ipairs(Players:GetPlayers()) do
			local r = other ~= plr and rootOf(other)
			if r and inStage(r) and (immuneUntil[other] or 0) < t and Ctx.Carry.isCarrying(other) then
				local off = (r.Position - me.Position) * Vector3.new(1, 0, 1)
				local d = off.Magnitude
				local hum = other.Character:FindFirstChildOfClass("Humanoid")
				local facing = d < 2.5 or me.CFrame.LookVector:Dot(off.Unit) > 0.2
				if d < bd and facing and math.abs(r.Position.Y - me.Position.Y) < 8 and hum and hum.Health > 0 then
					best, bd = other, d
				end
			end
		end
		if not best then
			return
		end
		local vr = rootOf(best)
		immuneUntil[best] = t + IMMUNE
		local ok, got = Ctx.Carry.batSteal(plr, best)
		if not ok then
			return
		end
		sound(HIT_SFX, vr, 1, 1)
		-- knocked over, away from the hitter
		local away = ((vr.Position - me.Position) * Vector3.new(1, 0, 1))
		away = away.Magnitude > 0.1 and away.Unit or me.CFrame.LookVector
		best:SetAttribute("ACGrace", math.max(best:GetAttribute("ACGrace") or 0, workspace:GetServerTimeNow() + 3))
		Ctx.FxEvent:FireClient(best, "Ragdoll", away * 18 + Vector3.new(0, 16, 0), 1.6, true) -- (~5-6 studs: ClientFX keeps it there)
		Ctx.notify(best, "💥 " .. plr.DisplayName .. " hit you with a bat and stole your egg!", "warn")
		if got > 0 then
			Ctx.notify(plr, "🏏 BONK! You stole " .. best.DisplayName .. "'s egg - RUN HOME!", "good")
		else
			Ctx.notify(plr, "🏏 BONK! Their egg fell - your hands are full!", "hint")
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
		local tool = template:Clone()
		tool.Activated:Connect(function()
			swing(plr, tool)
		end)
		tool.Parent = bp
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
