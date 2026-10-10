--!nocheck
-- APPLY MODELS (Edit mode): puts the model-skill meshes into the game's existing templates.
-- Fill IDS below (from tools/roblox_upload.py: mesh "Model" assets; textures from Studio upload_image),
-- run with execute_luau(datamodel = Edit). Old versions go to ServerStorage.ModelBackup_<date> first.
--   booths:    Workspace.Hub.ShopModels.<SellStall|TrailsShop|PotionShop> (mesh + ground ring)
--   guardians: ReplicatedStorage.V17Assets.Guardians.<Stage>.<Sleep|Awake>.<MeshPart>
--   eggs:      ReplicatedStorage.V17Assets.Eggs3D.Egg_<Key>.<MeshPart>
--   nest:      ReplicatedStorage.V17Assets.Nest + every Workspace.Stages.*.Nests.*.Prop_Nest
-- The loaded mesh MeshParts are expected under ServerStorage.ModelInbox.<name> (insert_asset puts them there).
local IDS = _G.SH_MODEL_IDS -- { [name] = { color = "rbxassetid://..", normal = "rbxassetid://.." } }
assert(IDS, "set _G.SH_MODEL_IDS first")
local RS, SS = game:GetService("ReplicatedStorage"), game:GetService("ServerStorage")
local CHS = game:GetService("ChangeHistoryService")
local inbox = SS:WaitForChild("ModelInbox")
local A = RS.V17Assets
local bk = SS:FindFirstChild("ModelBackup") or Instance.new("Folder")
bk.Name = "ModelBackup"
bk.Parent = SS
local out = {}

local function meshFor(name)
	local m = inbox:FindFirstChild(name)
	local mp = m and (m:IsA("MeshPart") and m or m:FindFirstChildWhichIsA("MeshPart", true))
	assert(mp, "no loaded mesh for " .. name)
	local c = mp:Clone()
	for _, ch in ipairs(c:GetChildren()) do
		ch:Destroy()
	end
	local t = IDS[name]
	if t then
		local sa = Instance.new("SurfaceAppearance")
		sa.ColorMap = t.color
		sa.NormalMap = t.normal
		sa.Parent = c
	end
	c.Anchored = true
	c.CanCollide, c.CanQuery, c.CanTouch = false, false, false
	c.CastShadow = true
	return c
end
-- scale a mesh so its height is h (keeps proportions)
local function toHeight(mp, h)
	mp.Size = mp.Size * (h / mp.Size.Y)
	return mp
end
local function backup(inst, tag)
	local c = inst:Clone()
	c.Name = tag
	c.Parent = bk
end

local rec = CHS:TryBeginRecording("Apply model-skill meshes")

-- ---------------------------------------------------------------- eggs
for _, tpl in ipairs(A.Eggs3D:GetChildren()) do
	local key = tpl.Name:gsub("^Egg_", "")
	local name = "egg_" .. key
	if inbox:FindFirstChild(name) then
		local old = tpl:FindFirstChildWhichIsA("MeshPart")
		backup(tpl, tpl.Name)
		local mp = toHeight(meshFor(name), old.Size.Y)
		mp.Name = old.Name
		mp.CFrame = CFrame.new(0, mp.Size.Y / 2, 0) -- template pivot = bottom centre at the origin
		old:Destroy()
		mp.Parent = tpl
		table.insert(out, name .. " -> " .. tostring(mp.Size))
	end
end

-- ---------------------------------------------------------------- nest
if inbox:FindFirstChild("nest") then
	local tpl = A.Nest
	local old = tpl:FindFirstChildWhichIsA("MeshPart")
	backup(tpl, "Nest")
	local function fitNest(mp, ref)
		-- same footprint as the old nest (keeps eggs sitting in it), height from the new model
		local k = ref.Size.X / mp.Size.X
		mp.Size = mp.Size * k
		return mp
	end
	local mp = fitNest(meshFor("nest"), old)
	mp.Name = "Prop_Nest"
	mp.CFrame = old.CFrame * CFrame.new(0, (mp.Size.Y - old.Size.Y) / 2, 0)
	old:Destroy()
	mp.Parent = tpl
	local n = 0
	for _, st in ipairs(workspace.Stages:GetChildren()) do
		local nests = st:FindFirstChild("Nests")
		for _, nest in ipairs(nests and nests:GetChildren() or {}) do
			local o = nest:FindFirstChild("Prop_Nest")
			if o then
				local m2 = fitNest(meshFor("nest"), o)
				m2.Name = "Prop_Nest"
				m2.CFrame = o.CFrame * CFrame.new(0, (m2.Size.Y - o.Size.Y) / 2, 0)
				m2.Parent = nest
				o.Parent = bk
				-- the old loose hay/twig dressing is part of the old look
				for _, p in ipairs(nest:GetChildren()) do
					if p:IsA("BasePart") and (p.Name == "Hay" or p.Name == "Twig") then
						p.Transparency = 1
					end
				end
				n += 1
			end
		end
	end
	table.insert(out, "nest -> template + " .. n .. " stage nests")
end

-- ---------------------------------------------------------------- guardians (Sleep + Awake)
for _, tpl in ipairs(A.Guardians:GetChildren()) do
	local key = string.lower(tpl.Name)
	if inbox:FindFirstChild("guard_" .. key .. "_sleep") and inbox:FindFirstChild("guard_" .. key .. "_awake") then
		backup(tpl, "Guardian_" .. tpl.Name)
		local H = tpl:GetAttribute("Height") or 16
		-- per-mesh turn so the face points forward: _G.SH_GUARD_YAW = { base = deg, guard_x_sleep = extra deg }
		local yawT = _G.SH_GUARD_YAW or {}
		local heights = { sleep = H * 0.62, awake = H }
		local maxR = 0
		for _, pose in ipairs({ "sleep", "awake" }) do
			local folder = tpl:FindFirstChild(pose == "sleep" and "Sleep" or "Awake")
			for _, c in ipairs(folder:GetChildren()) do
				c:Destroy()
			end
			local mp = toHeight(meshFor("guard_" .. key .. "_" .. pose), heights[pose])
			mp.Name = "Guardian_" .. tpl.Name .. "_" .. (pose == "sleep" and "Sleep" or "Awake")
			local nm = "guard_" .. key .. "_" .. pose
			local yaw = math.rad((yawT.base or 180) + (yawT[nm] or 0))
			mp.CFrame = CFrame.new(0, mp.Size.Y / 2, 0) * CFrame.Angles(0, yaw, 0)
			mp.Parent = folder
			maxR = math.max(maxR, math.max(mp.Size.X, mp.Size.Z) / 2)
		end
		tpl:SetAttribute("Radius", maxR)
		tpl:SetAttribute("Height", H)
		table.insert(out, "guardian " .. tpl.Name .. " radius " .. string.format("%.1f", maxR))
	end
end

-- ---------------------------------------------------------------- booths
local BOOTHS = { booth_sell = "SellStall", booth_trails = "TrailsShop", booth_potion = "PotionShop" }
local RING = {
	PotionShop = { Color3.fromRGB(170, 90, 255), Color3.fromRGB(200, 140, 255) },
}
for name, shop in pairs(BOOTHS) do
	if inbox:FindFirstChild(name) then
		local cur = workspace.Hub.ShopModels:FindFirstChild(shop)
		local root = cur and cur.WorldPivot or workspace.Hub.Shops[shop]:GetPivot()
		local turn = (_G.SH_BOOTH_YAW or {})[name] or 0
		local mp = toHeight(meshFor(name), 14)
		mp.Name = shop .. "Mesh"
		mp.CanCollide = true
		mp.CollisionFidelity = Enum.CollisionFidelity.Hull
		mp.CFrame = root * CFrame.Angles(0, math.rad(turn), 0) * CFrame.new(0, mp.Size.Y / 2, 0)
		local new = Instance.new("Model")
		new.Name = shop
		mp.Parent = new
		if cur then
			for _, c in ipairs(cur:GetChildren()) do
				if c.Name == "RingDisc" or c.Name == "RingRim" then
					c:Clone().Parent = new
				end
			end
			cur.Parent = bk
		end
		if RING[shop] and not new:FindFirstChild("RingDisc") then
			local src = workspace.Hub.ShopModels:FindFirstChild("SellStall")
			for _, part in ipairs({ "RingDisc", "RingRim" }) do
				local r = src and src:FindFirstChild(part)
				if r then
					local c = r:Clone()
					c.Color = RING[shop][part == "RingDisc" and 1 or 2]
					local rel = src.WorldPivot:ToObjectSpace(r.CFrame)
					c.CFrame = root * rel
					local l = c:FindFirstChildOfClass("PointLight")
					if l then
						l.Color = RING[shop][2]
					end
					c.Parent = new
				end
			end
		end
		new.WorldPivot = root
		new:SetAttribute("BuiltBy", "model-3d")
		new.Parent = workspace.Hub.ShopModels
		table.insert(out, shop .. " -> " .. tostring(mp.Size))
	end
end

if rec then
	CHS:FinishRecording(rec, Enum.FinishRecordingOperation.Commit)
end
return table.concat(out, "\n")
