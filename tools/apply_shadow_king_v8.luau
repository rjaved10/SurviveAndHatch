--!nocheck
-- SHADOW KING v8 (Edit mode): swaps the Shadow guardian's Body mesh (tools/shadow_king_v8.py) into Sleep /
-- Notice / Awake of the template (ReplicatedStorage.V17Assets.Guardians.Shadow) AND the copy standing in the
-- stage (workspace.Stages.Shadow.Guardian). Same height, same ground line, same spot; the eye (Face) parts
-- move onto the new face, so the sleep / notice / awake animations, the "!" and raids all keep working.
-- The template is backed up once to ServerStorage.Backup_Guardian_Shadow_v7.
local RS, SS = game:GetService("ReplicatedStorage"), game:GetService("ServerStorage")
local IS = game:GetService("InsertService")
local MODEL, TEX = 112637456617297, "rbxassetid://113003939003006"
-- the kit's bounding box (Blender bake) + eye spots, kit space (front = -Z)
local KIT_CENTER = Vector3.new(-0.511, 14.433, 1.011)
local KIT_SIZE = Vector3.new(25.756, 30.310, 17.951)
local KIT_EYES = { Vector3.new(-0.95, 21.6, -2.45), Vector3.new(0.95, 21.6, -2.45) }

local tpl = RS.V17Assets.Guardians.Shadow
if not SS:FindFirstChild("Backup_Guardian_Shadow_v7") then
	local b = tpl:Clone()
	b.Name = "Backup_Guardian_Shadow_v7"
	b.Parent = SS
end
local src
for _ = 1, 4 do
	local ok, res = pcall(function()
		return IS:LoadAsset(MODEL)
	end)
	if ok then
		src = res
		break
	end
	task.wait(1)
end
local mesh = src and src:FindFirstChildWhichIsA("MeshPart", true)
if not mesh then
	return "load failed"
end

local out = {}
local function swap(g)
	for _, stateName in ipairs({ "Sleep", "Notice", "Awake" }) do
		local state = g:FindFirstChild(stateName)
		local old = state and state:FindFirstChild("Body")
		if not old then
			table.insert(out, g:GetFullName() .. "." .. stateName .. ": no Body")
			continue
		end
		local k = old.Size.Y / KIT_SIZE.Y
		local rot = old.CFrame - old.Position
		local bottom = old.Position.Y - old.Size.Y / 2
		local new = mesh:Clone()
		for _, ch in ipairs(new:GetChildren()) do
			ch:Destroy()
		end
		new.Name = "Body"
		new.Size = mesh.Size * (old.Size.Y / mesh.Size.Y)
		new.CFrame = CFrame.new(old.Position.X, bottom + new.Size.Y / 2, old.Position.Z) * rot
		new.TextureID = TEX
		new.Color = Color3.new(1, 1, 1)
		new.Material = Enum.Material.SmoothPlastic
		new.Anchored, new.CanCollide, new.CanQuery, new.CanTouch =
			old.Anchored, old.CanCollide, old.CanQuery, old.CanTouch
		new.CastShadow, new.Transparency = old.CastShadow, old.Transparency
		for a, v in pairs(old:GetAttributes()) do
			new:SetAttribute(a, v)
		end
		-- where the new eyes are: kit offset from its box centre, scaled, turned to face +Z
		local function eyeWorld(e)
			local rel = (e - KIT_CENTER) * k
			return new.CFrame:PointToWorldSpace(Vector3.new(-rel.X, rel.Y, -rel.Z))
		end
		-- each side's eye parts move together, by the move of that side's biggest (socket) part
		local faces = {}
		for _, f in ipairs(state:GetChildren()) do
			if f.Name == "Face" and f:IsA("BasePart") then
				table.insert(faces, f)
			end
		end
		local midX = 0
		for _, f in ipairs(faces) do
			midX += f.Position.X / #faces
		end
		for side = -1, 1, 2 do
			local ref, best = nil, -1
			for _, f in ipairs(faces) do
				if (f.Position.X - midX) * side > 0 and f.Size.X * f.Size.Y > best then
					ref, best = f, f.Size.X * f.Size.Y
				end
			end
			if ref then
				-- (+X in the template is the guardian's left when it faces +Z)
				local target = eyeWorld(side > 0 and KIT_EYES[1] or KIT_EYES[2])
				local move = target - ref.Position
				for _, f in ipairs(faces) do
					if (f.Position.X - midX) * side > 0 then
						f.CFrame = f.CFrame + move
					end
				end
			end
		end
		new.Parent = state
		old:Destroy()
		table.insert(out, string.format("%s.%s: body %s", g:GetFullName(), stateName, tostring(new.Size)))
	end
	g:SetAttribute("Version", 8)
end
swap(tpl)
local inStage = workspace.Stages.Shadow:FindFirstChild("Guardian")
if inStage then
	swap(inStage)
end
src:Destroy()
return table.concat(out, "\n")
