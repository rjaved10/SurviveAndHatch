--!nocheck
-- TALLER WALLS (Edit mode): every stage + hub brick wall grows by RAISE studs (its bottom stays on the
-- ground), the cap rides up on top, and whatever sits on the wall tops (the Detail skyline props, the
-- end wall's bits) moves up with it. Runs once: each BrickWalls folder is marked "Raised".
local RAISE = _G.SH_WALL_RAISE or 10
local out = {}
local function topStuff(folder, oldTop)
	local n = 0
	for _, p in ipairs(folder:GetDescendants()) do
		if p:IsA("BasePart") and p.Position.Y - p.Size.Y / 2 >= oldTop - 1.5 then
			p.CFrame += Vector3.new(0, RAISE, 0)
			n += 1
		end
	end
	return n
end
for _, area in ipairs(workspace.MapParts:GetChildren()) do
	local bw = area:FindFirstChild("BrickWalls")
	if bw and not bw:GetAttribute("Raised") then
		local oldTop = 31
		for _, p in ipairs(bw:GetChildren()) do
			if p.Name == "Cap" then
				oldTop = p.Position.Y + p.Size.Y / 2
			end
		end
		for _, p in ipairs(bw:GetChildren()) do
			if p:IsA("BasePart") and p.Name == "Wall" then
				p.Size += Vector3.new(0, RAISE, 0)
				p.CFrame += Vector3.new(0, RAISE / 2, 0)
			elseif p:IsA("BasePart") and p.Name == "Cap" then
				p.CFrame += Vector3.new(0, RAISE, 0)
			end
		end
		bw:SetAttribute("Raised", RAISE)
		local moved = 0
		for _, f in ipairs({ "Detail", "Decor" }) do
			local d = area:FindFirstChild(f)
			if d then
				moved += topStuff(d, oldTop)
			end
		end
		table.insert(out, area.Name .. " +" .. RAISE .. " (" .. moved .. " wall-top props moved up)")
	end
	task.wait()
end
return #out > 0 and table.concat(out, "\n") or "already raised"
