--!nocheck
-- APPLY ROUND GUARDIANS (Edit mode): the Blender-modelled studded guardians (ServerStorage.ModelInbox.g_<stage>)
-- become ReplicatedStorage.V17Assets.Guardians.<Stage> = Root + Sleep (mesh + sleeping face) + Awake (mesh +
-- angry face). The face is separate block parts on the front (+Z) of the head, placed by raycasting onto the mesh.
-- _G.SH_GUARD_ROUND = { yaw = <deg turn so the modelled front faces +Z>, [stage] = { tex = {c, n}, faceY = 0..1,
--   faceW = 0..1 (of height), light = bool, H = height in studs } }
local RS, SS = game:GetService("ReplicatedStorage"), game:GetService("ServerStorage")
local CFG = _G.SH_GUARD_ROUND
local folder = RS.V17Assets.Guardians
local inbox = SS.ModelInbox

local BLACK, WHITE, RED = Color3.fromRGB(25, 25, 32), Color3.new(1, 1, 1), Color3.fromRGB(255, 40, 40)
local function faceParts(parent, mood, c, zf, w, light)
	local ink = light and Color3.fromRGB(240, 240, 255) or BLACK
	local e = w * 0.22
	local dx = w * 0.24
	local function bar(x, y, sx, sy, rot, color, mat)
		local p = Instance.new("Part")
		p.Name = "Face"
		p.Size = Vector3.new(sx, sy, 0.25)
		p.CFrame = CFrame.new(c.X + x, c.Y + y, zf) * CFrame.Angles(0, 0, math.rad(rot or 0))
		p.Color = color
		p.Material = mat or Enum.Material.SmoothPlastic
		p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.CastShadow = true, false, false, false, false
		p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
		local cn = Instance.new("SpecialMesh") -- rounded ends: cylinder-ish bars read softer on a round body
		cn.MeshType = Enum.MeshType.Brick
		cn.Parent = p
		p.Parent = parent
	end
	if mood == "notice" then
		-- shocked: big round white eyes with tiny pupils, raised brows, a small open "o" mouth
		for _, s in ipairs({ -1, 1 }) do
			bar(s * dx, 0, e * 1.15, e * 1.25, 0, WHITE)
			bar(s * dx, -e * 0.05, e * 0.3, e * 0.3, 0, BLACK)
			bar(s * dx, e * 1.0, e * 1.0, e * 0.22, s * -12, ink)
		end
		bar(0, -e * 1.25, e * 0.55, e * 0.65, 0, ink)
	elseif mood == "sleep" then
		for _, s in ipairs({ -1, 1 }) do
			bar(s * dx - e * 0.22, 0, e * 0.55, e * 0.16, -18, ink)
			bar(s * dx + e * 0.22, 0, e * 0.55, e * 0.16, 18, ink)
		end
		bar(0, -e * 1.0, e * 0.5, e * 0.16, 0, ink)
	else
		for _, s in ipairs({ -1, 1 }) do
			bar(s * dx, 0, e, e * 1.1, 0, WHITE)
			bar(s * dx - s * e * 0.12, -e * 0.08, e * 0.45, e * 0.5, 0, RED, Enum.Material.Neon)
			bar(s * dx, e * 0.78, e * 1.25, e * 0.26, s * 20, ink)
		end
		bar(0, -e * 1.15, e * 2.2, e * 0.6, 0, ink)
		for i = -2, 2 do
			bar(i * e * 0.4, -e * 0.95, e * 0.24, e * 0.24, 0, WHITE)
		end
	end
end

local out = {}
for stage, c in pairs(CFG) do
	if type(c) ~= "table" then
		continue
	end
	local src = inbox:FindFirstChild("g_" .. string.lower(stage))
	local mp0 = src and src:FindFirstChildWhichIsA("MeshPart", true)
	if not mp0 then
		table.insert(out, stage .. ": no mesh")
		continue
	end
	local m = Instance.new("Model")
	m.Name = stage
	local root = Instance.new("Part")
	root.Name = "Root"
	root.Size = Vector3.new(1, 1, 1)
	root.Transparency = 1
	root.Anchored, root.CanCollide, root.CanQuery, root.CanTouch = true, false, false, false
	root.CFrame = CFrame.new()
	root.Parent = m
	-- the mesh, scaled to H studs tall, front turned to +Z, standing on y = 0
	local mesh = mp0:Clone()
	for _, ch in ipairs(mesh:GetChildren()) do
		ch:Destroy()
	end
	local sa = Instance.new("SurfaceAppearance")
	sa.ColorMap, sa.NormalMap = c.tex[1], c.tex[2]
	sa.Parent = mesh
	local yaw = math.rad(CFG.yaw or 0)
	local sy = c.H / mesh.Size.Y
	mesh.Size = mesh.Size * sy
	mesh.CFrame = CFrame.new(0, mesh.Size.Y / 2, 0) * CFrame.Angles(0, yaw, 0)
	mesh.Anchored, mesh.CanCollide, mesh.CanTouch = true, false, false
	mesh.CanQuery = false
	-- the front surface at face height, measured in Blender (faceFront = distance from the centre, in heights)
	local fy = c.faceY * c.H
	local zf = c.faceFront * c.H + 0.12
	local w = c.faceW * c.H
	for _, mood in ipairs({ "sleep", "notice", "awake" }) do
		local sub = Instance.new("Model")
		sub.Name = mood == "sleep" and "Sleep" or mood == "notice" and "Notice" or "Awake"
		local b = mesh:Clone()
		b.Parent = sub
		faceParts(sub, mood, Vector3.new(0, fy, 0), zf, w, c.light)
		sub.Parent = m
	end
	m.PrimaryPart = root
	m:SetAttribute("Height", c.H)
	m:SetAttribute("Radius", math.min(math.max(mesh.Size.X, mesh.Size.Z) / 2, 11))
	m:SetAttribute("HandBuilt", true)
	m:SetAttribute("Round", true)
	local old = folder:FindFirstChild(stage)
	if old then
		old:Destroy()
	end
	m.Parent = folder
	table.insert(
		out,
		string.format("%s: size %s, face at y=%.1f z=%.1f", stage, tostring(mesh.Size), c.faceY * c.H, zf)
	)
end
table.sort(out)
return table.concat(out, "\n")
