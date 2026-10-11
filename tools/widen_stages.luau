--!nocheck
-- WIDER STAGES (Edit mode): every stage corridor goes from 140 to 140 + 2*W studs wide (W per side).
-- Walls (+ trims, caps, wall-top decor, collision walls) move out, floors / collision tiles / stage bands /
-- MapBounds / the end wall grow, and the hub wall's opening onto the stages widens to match.
-- Nests, guardians and signs stay where they are (the new room is for scenery). Runs once
-- (workspace attribute "StagesWidened"). Backs up everything it touches to ServerStorage.Backup_Widen_v1.
-- Afterwards: Config.PathHalfWidth = 70 + W, then re-run the set-piece layouts.
local W = _G.SH_WIDEN or 30
if workspace:GetAttribute("StagesWidened") then
	return "already widened by " .. tostring(workspace:GetAttribute("StagesWidened"))
end
local SS = game:GetService("ServerStorage")
local OLD = 70
local NEW = OLD + W
local out = {}

-- backup
if not SS:FindFirstChild("Backup_Widen_v1") then
	local bk = Instance.new("Folder")
	bk.Name = "Backup_Widen_v1"
	for _, area in ipairs(workspace.MapParts:GetChildren()) do
		local c = Instance.new("Folder")
		c.Name = area.Name
		for _, n in ipairs({ "BrickWalls", "Floor", "StageBand", "Decor" }) do
			local x = area:FindFirstChild(n)
			if x then
				x:Clone().Parent = c
			end
		end
		c.Parent = bk
	end
	for _, sf in ipairs(workspace.Stages:GetChildren()) do
		local g = sf:FindFirstChild("Geometry")
		if g then
			local c = g:Clone()
			c.Name = "Geometry_" .. sf.Name
			c.Parent = bk
		end
	end
	workspace.Stages.End:Clone().Parent = bk
	workspace.MapBounds:Clone().Parent = bk
	bk.Parent = SS
end

local function out_(p, dx)
	p.CFrame += Vector3.new(dx, 0, 0)
end
local function sideOf(x)
	return x < 0 and -1 or 1
end

-- 1. stage areas (MapParts.<Stage>)
for _, area in ipairs(workspace.MapParts:GetChildren()) do
	if area.Name ~= "HubMap" then
		local moved = 0
		local bw = area:FindFirstChild("BrickWalls")
		if bw then
			for _, p in ipairs(bw:GetDescendants()) do
				if p:IsA("BasePart") and math.abs(p.Position.X) < 50 then
					p.Size += Vector3.new(2 * W, 0, 0) -- a wall across the stage (the far end): wider, not shifted
				elseif p:IsA("BasePart") then
					out_(p, sideOf(p.Position.X) * W)
					moved += 1
				end
			end
		end
		-- decor at the wall foot / on the wall tops + old skyline props sitting on the caps
		for _, n in ipairs({ "Decor", "Detail" }) do
			local f = area:FindFirstChild(n)
			if f then
				for _, p in ipairs(f:GetDescendants()) do
					if p:IsA("BasePart") and math.abs(p.Position.X) >= OLD - 1 then
						out_(p, sideOf(p.Position.X) * W)
						moved += 1
					end
				end
			end
		end
		local fl = area:FindFirstChild("Floor")
		if fl then
			for _, p in ipairs(fl:GetChildren()) do
				if p:IsA("BasePart") then
					p.Size += Vector3.new(2 * W, 0, 0)
				end
			end
		end
		local band = area:FindFirstChild("StageBand")
		if band then
			band.Size += Vector3.new(2 * W, 0, 0)
		end
		table.insert(out, area.Name .. ": " .. moved .. " moved out")
	end
	task.wait()
end

-- 2. collision geometry (Stages.<Stage>.Geometry): edge floor tiles grow outward, walls move out
for _, sf in ipairs(workspace.Stages:GetChildren()) do
	local g = sf:FindFirstChild("Geometry")
	if g then
		for _, p in ipairs(g:GetDescendants()) do
			if p:IsA("BasePart") then
				local ax = math.abs(p.Position.X)
				if p.Name == "Floor" and ax + p.Size.X / 2 >= OLD - 1 then
					-- the outermost tile reaches the new wall
					local inner = ax - p.Size.X / 2
					p.Size = Vector3.new(NEW - inner, p.Size.Y, p.Size.Z)
					p.CFrame = CFrame.new(sideOf(p.Position.X) * (inner + p.Size.X / 2), p.Position.Y, p.Position.Z)
						* p.CFrame.Rotation
				elseif ax >= OLD - 1 then
					out_(p, sideOf(p.Position.X) * W)
				end
			end
		end
	end
end

-- 3. the end wall: add a column of blocks on each side, widen the top
local e = workspace.Stages.End
local add = {}
for _, p in ipairs(e:GetChildren()) do
	if p:IsA("BasePart") and p.Name == "EndWall" and math.abs(p.Position.X) > 50 then
		table.insert(add, p)
	end
end
for _, p in ipairs(add) do
	local c = p:Clone()
	c.CFrame += Vector3.new(sideOf(p.Position.X) * W, 0, 0)
	c.Size = Vector3.new(W + 2, p.Size.Y, p.Size.Z)
	c.CFrame = CFrame.new(
		sideOf(p.Position.X) * (p.Position.X * sideOf(p.Position.X) + p.Size.X / 2 + (W + 2) / 2 - 1),
		p.Position.Y,
		p.Position.Z
	)
	c.Parent = e
end
local top = e:FindFirstChild("EndTop")
if top then
	top.Size += Vector3.new(2 * W, 0, 0)
end

-- 4. MapBounds: the stage corridor boxes get wider
for _, p in ipairs(workspace.MapBounds:GetChildren()) do
	if p:IsA("BasePart") and p.Name ~= "Hub" then
		p.Size += Vector3.new(2 * W, 0, 0)
	end
end

-- 5. the hub wall facing the stages: its opening widens from +-OLD to +-NEW
local hub = workspace.MapParts.HubMap.BrickWalls
for _, p in ipairs(hub:GetChildren()) do
	if p:IsA("BasePart") and p.Position.Z < -15 and math.abs(p.Position.X) > 100 and p.Size.X < 300 then
		local s = sideOf(p.Position.X)
		local outer = math.abs(p.Position.X) + p.Size.X / 2
		local inner = math.abs(p.Position.X) - p.Size.X / 2
		if inner < NEW then
			local w = outer - NEW
			p.Size = Vector3.new(w, p.Size.Y, p.Size.Z)
			p.CFrame = CFrame.new(s * (NEW + w / 2), p.Position.Y, p.Position.Z) * p.CFrame.Rotation
		end
	end
end

workspace:SetAttribute("StagesWidened", W)
table.insert(out, "stages are now " .. 2 * NEW .. " wide (set Config.PathHalfWidth = " .. NEW .. ")")
return table.concat(out, "\n")
