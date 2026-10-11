-- Keeps everyone inside Workspace.MapBounds (the hub + the stage corridor).
-- Wander/glitch/fling outside it and you're put back at the nearest spot inside.
local Players = game:GetService("Players")
local bounds = workspace:WaitForChild("MapBounds")
local MARGIN = 4

local function inside(box, p)
	local h = box.Size / 2
	local d = p - box.Position
	return math.abs(d.X) <= h.X and math.abs(d.Y) <= h.Y and math.abs(d.Z) <= h.Z
end

local function nearestInside(p)
	local best, bd
	for _, box in ipairs(bounds:GetChildren()) do
		if box:IsA("BasePart") then
			local h = box.Size / 2 - Vector3.new(MARGIN, 0, MARGIN)
			local c = box.Position
			local q = Vector3.new(math.clamp(p.X, c.X - h.X, c.X + h.X), 0, math.clamp(p.Z, c.Z - h.Z, c.Z + h.Z))
			local d = (q - Vector3.new(p.X, 0, p.Z)).Magnitude
			if not bd or d < bd then
				best, bd = q, d
			end
		end
	end
	return best
end

local params = RaycastParams.new()
params.FilterType = Enum.RaycastFilterType.Exclude

while true do
	task.wait(0.5)
	for _, plr in ipairs(Players:GetPlayers()) do
		local char = plr.Character
		local root = char and char:FindFirstChild("HumanoidRootPart")
		if root and not root.Anchored then
			local p = root.Position
			local ok = false
			for _, box in ipairs(bounds:GetChildren()) do
				if box:IsA("BasePart") and inside(box, p) then
					ok = true
					break
				end
			end
			if not ok then
				local q = nearestInside(p)
				if q then
					params.FilterDescendantsInstances = { char, bounds }
					local hit = workspace:Raycast(q + Vector3.new(0, 150, 0), Vector3.new(0, -300, 0), params)
					local y = hit and hit.Position.Y or 0
					root.AssemblyLinearVelocity = Vector3.zero
					local acP = game:GetService("Players"):GetPlayerFromCharacter(char)
					if acP then
						acP:SetAttribute("ACGrace", workspace:GetServerTimeNow() + 3)
					end -- (anti-cheat: the game moved them)
					char:PivotTo(CFrame.new(q.X, y + 4, q.Z) * (root.CFrame - root.Position))
				end
			end
		end
	end
end
