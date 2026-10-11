--!nocheck
-- NEST RING (Edit mode): 5 nests in a ring round each stage's guardian (first one towards the hub), the guardian
-- moved inward just enough that the ring fits between the walls, and the speed sign on the guardian's left
-- (seen from the hub), facing the hub, its post joined behind the board. Old nests + signs are backed up
-- once to ServerStorage.Backup_Nests_v7. Safe to run again.
local C = require(game.ReplicatedStorage.Config)
local SS = game.ServerStorage
local bk = SS:FindFirstChild("Backup_Nests_v7") or Instance.new("Folder")
bk.Name = "Backup_Nests_v7"
bk.Parent = SS
local G = game.ReplicatedStorage.V17Assets.Guardians
local EDGE = C.PathHalfWidth - 6
local out = {}
for _, s in ipairs(C.Stages) do
	local sf = workspace.Stages[s.Key]
	local folder = sf.Nests
	if not bk:FindFirstChild(s.Key) then
		local c = folder:Clone()
		c.Name = s.Key
		c.Parent = bk
		local sg = sf:FindFirstChild("SpeedSign")
		if sg then
			sg:Clone().Parent = c
		end
	end
	local home = sf:GetAttribute("GuardianPos") or Vector3.new(0, 0, s.Z0 - s.Length * 0.6)
	local r = (G[s.Key]:GetAttribute("Radius") or 10) + 7
	home = Vector3.new(math.clamp(home.X, -EDGE + r + 2, EDGE - r - 2), home.Y, home.Z)
	sf:SetAttribute("GuardianPos", home)
	local nests = folder:GetChildren()
	table.sort(nests, function(a, b)
		return a.Name < b.Name
	end)
	while #nests < 5 do
		local n = nests[1]:Clone()
		n.Name = "Nest" .. (#nests + 1)
		n:SetAttribute("Id", s.Key .. "_Nest" .. (#nests + 1))
		for _, d in ipairs(n:GetDescendants()) do
			if d.Name == "PromptPoint" or d.Name == "NestEgg" then
				d:Destroy()
			end
		end
		n.Parent = folder
		table.insert(nests, n)
	end
	for i, n in ipairs(nests) do
		local a = math.rad(90 + (i - 1) * 72)
		local p = n:GetPivot()
		n:PivotTo(CFrame.new(home.X + math.cos(a) * r, p.Position.Y, home.Z + math.sin(a) * r) * (p - p.Position))
	end
	local sign = sf:FindFirstChild("SpeedSign")
	if sign then
		local sx, sz = home.X - r - 9, home.Z
		if sx < -EDGE then
			sx, sz = -EDGE, home.Z + r * 0.8 + 6
		end
		local y = sign:GetPivot().Position.Y
		sign:PivotTo(CFrame.lookAt(Vector3.new(sx, y, sz), Vector3.new(sx, y, sz + 1)))
		local b, p = sign.Board, sign.Post
		local ground = p.Position.Y - p.Size.Y / 2
		local top = b.Position.Y - b.Size.Y / 2 + b.Size.Y * 0.6
		p.Size = Vector3.new(p.Size.X, top - ground, p.Size.Z)
		p.CFrame = (b.CFrame - b.Position)
			+ Vector3.new(b.Position.X, (top + ground) / 2, b.Position.Z)
			- b.CFrame.LookVector * (b.Size.Z / 2 + p.Size.Z / 2 - 0.15)
	end
	table.insert(out, string.format("%s: guardian x %.0f, ring r %.0f", s.Key, home.X, r))
end
return table.concat(out, "\n")
