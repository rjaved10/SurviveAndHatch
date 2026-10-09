--!nocheck
-- MAP CHECK: 10 checks, measured with raycasts against the real built map.
-- Run on the SERVER during a play test (pens/fences are built at runtime):
--   execute_luau(datamodel = Server, code = <this file>)  -> returns the report text
-- Every number is labelled with where it came from: [live] measured now, [Config]/[code] read
-- from the game, [guess] a threshold or assumption (all guesses are listed at the end).
local Players = game:GetService("Players")
local RS = game:GetService("ReplicatedStorage")
local AssetService = game:GetService("AssetService")
local Config = require(RS:WaitForChild("Config"))

local CELL = 3 -- grid step in studs
local ROOTS =
	{ workspace:FindFirstChild("MapParts"), workspace:FindFirstChild("Hub"), workspace:FindFirstChild("Stages") }
local out, guesses = {}, {}
local function line(s, ...)
	table.insert(out, string.format(s, ...))
end
local function guess(s, ...)
	table.insert(guesses, string.format(s, ...))
end
local function f1(n)
	return string.format("%.1f", n)
end
local t0 = os.clock()

-- ---------------------------------------------------------------- movement numbers
local g = workspace.Gravity
local plr = Players:GetPlayers()[1]
local char = plr and plr.Character
local hum = char and char:FindFirstChildOfClass("Humanoid")
local jpBase, jpSrc = 50, "code: GameServer.applyStats JumpPower = 50 + pet Jump perk"
local jpLive = hum and hum.UseJumpPower and hum.JumpPower or nil
-- best case: the strongest Jump perks equipped (3 slots)
local jumpPerks = {}
for _, egg in pairs(Config.Eggs) do
	for _, def in ipairs(egg.Pets) do
		if def.Perk == "Jump" then
			table.insert(jumpPerks, Config.PetStats(def, 1).PerkValue or 0)
		end
	end
end
table.sort(jumpPerks, function(a, b)
	return a > b
end)
local jpMax = jpBase + (jumpPerks[1] or 0) + (jumpPerks[2] or 0) + (jumpPerks[3] or 0)
guess(
	"best-case JumpPower = 50 + the 3 strongest Jump perks at level 1 (assumes 3 equipped, level-1 values) = %s",
	f1(jpMax)
)
local function jumpH(jp)
	return jp * jp / (2 * g)
end
local JUMP, JUMPMAX = jumpH(jpBase), jumpH(jpMax)
local walkNew, walkMax = Config.WalkSpeedFor(Config.StartSpeed), Config.MaxWalkSpeed
local charH, charW = 5, 2
if char then
	local ext = char:GetExtentsSize()
	charH, charW = ext.Y, math.min(ext.X, ext.Z)
else
	guess("no live character: character size assumed 5 x 2 studs (R15 default)")
end
local slope = hum and hum.MaxSlopeAngle or 89
line("MOVEMENT")
line("  gravity %s [live workspace.Gravity]", f1(g))
line(
	"  jump power %s -> jump height %s studs [%s]%s",
	f1(jpBase),
	f1(JUMP),
	jpSrc,
	jpLive and ("; live humanoid now " .. f1(jpLive)) or ""
)
line("  best-case jump height %s studs [guess, see list]", f1(JUMPMAX))
line(
	"  walk speed new player %s, max %s [Config.WalkSpeedFor(StartSpeed), Config.MaxWalkSpeed]",
	f1(walkNew),
	f1(walkMax)
)
line(
	"  air time per jump %ss -> jump distance %s (new) / %s (max) studs [physics from the numbers above]",
	string.format("%.2f", 2 * jpBase / g),
	f1(walkNew * 2 * jpBase / g),
	f1(walkMax * 2 * jpMax / g)
)
line(
	"  character %s tall x %s wide [%s], max slope %s deg [%s]",
	f1(charH),
	f1(charW),
	char and "live" or "guess",
	f1(slope),
	hum and "live" or "default"
)

-- ---------------------------------------------------------------- the grid (raycasts)
local exclude = { workspace:FindFirstChild("MapBounds") }
for _, p in ipairs(Players:GetPlayers()) do
	if p.Character then
		table.insert(exclude, p.Character)
	end
end
local params = RaycastParams.new()
params.FilterType = Enum.RaycastFilterType.Exclude
params.FilterDescendantsInstances = exclude
params.RespectCanCollide = true

local boxes = {}
for _, b in ipairs((workspace:FindFirstChild("MapBounds") or Instance.new("Folder")):GetChildren()) do
	if b:IsA("BasePart") then
		table.insert(boxes, b)
	end
end
local function inBounds(p)
	for _, b in ipairs(boxes) do
		local d, h = p - b.Position, b.Size / 2
		if math.abs(d.X) <= h.X and math.abs(d.Z) <= h.Z then
			return true
		end
	end
	return false
end
local cells = {} -- key -> {i, k, x, z, h, inst}
local function key(i, k)
	return i * 100000 + k
end
local nCells, nVoid = 0, 0
local top = 0
for _, b in ipairs(boxes) do
	top = math.max(top, b.Position.Y + b.Size.Y / 2)
end
for _, b in ipairs(boxes) do
	local h = b.Size / 2
	for i = math.ceil((b.Position.X - h.X) / CELL), math.floor((b.Position.X + h.X) / CELL) do
		for k = math.ceil((b.Position.Z - h.Z) / CELL), math.floor((b.Position.Z + h.Z) / CELL) do
			local kk = key(i, k)
			if not cells[kk] then
				local x, z = i * CELL, k * CELL
				local hit = workspace:Raycast(Vector3.new(x, top + 5, z), Vector3.new(0, -(top + 60), 0), params)
				if hit and hit.Normal.Y > math.cos(math.rad(slope)) then
					-- room to stand: nothing solid within the character's height above the floor
					local up =
						workspace:Raycast(hit.Position + Vector3.new(0, 0.2, 0), Vector3.new(0, charH, 0), params)
					cells[kk] =
						{ i = i, k = k, x = x, z = z, h = hit.Position.Y, inst = hit.Instance, room = up == nil }
					nCells += 1
				elseif not hit then
					nVoid += 1
				end
			end
		end
	end
end
line("GRID: %d standable cells, %d holes, %d-stud spacing [live raycasts]", nCells, nVoid, CELL)

-- can you move from cell a to neighbour b?
local function blocked(a, b)
	local y = math.max(a.h, b.h) + 2.5
	local o = Vector3.new(a.x, y, a.z)
	local hit = workspace:Raycast(o, Vector3.new(b.x - a.x, 0, b.z - a.z), params)
	return hit ~= nil and hit.Instance ~= b.inst
end
local DIRS = { { 1, 0 }, { -1, 0 }, { 0, 1 }, { 0, -1 } }
local edgeCache = {}
local function canMove(a, b, jh)
	if not b.room then
		return false
	end
	if b.h - a.h > jh - 0.2 then
		return false
	end
	local ek = tostring(a) .. tostring(b)
	local e = edgeCache[ek]
	if e == nil then
		e = not blocked(a, b)
		edgeCache[ek] = e
	end
	return e
end
local function flood(starts, jh, reverse)
	local seen, q, head = {}, {}, 1
	for _, c in ipairs(starts) do
		seen[c] = true
		table.insert(q, c)
	end
	while head <= #q do
		local a = q[head]
		head += 1
		for _, d in ipairs(DIRS) do
			local b = cells[key(a.i + d[1], a.k + d[2])]
			if b and not seen[b] then
				local okMove = if reverse then canMove(b, a, jh) else canMove(a, b, jh)
				if okMove then
					seen[b] = true
					table.insert(q, b)
				end
			end
		end
	end
	return seen
end
-- start: every pen spawn point (+ the SpawnLocation)
local starts = {}
local function cellAt(p)
	return cells[key(math.round(p.X / CELL), math.round(p.Z / CELL))]
end
for _, pen in ipairs(workspace.Hub.Pens:GetChildren()) do
	local a = pen:FindFirstChild("Anchor")
	if a then
		local fy = math.rad(pen:GetAttribute("Facing") or 0)
		local c = cellAt(a.Position + Vector3.new(-math.sin(fy), 0, -math.cos(fy)) * 6)
		if c then
			table.insert(starts, c)
		end
	end
end
local sl = workspace:FindFirstChildOfClass("SpawnLocation")
if sl and cellAt(sl.Position) then
	table.insert(starts, cellAt(sl.Position))
end
local reachNew = flood(starts, JUMP, false)
local reachMax = flood(starts, JUMPMAX, false)
local back = flood(starts, JUMPMAX, true)
local nNew, nMax = 0, 0
for _ in pairs(reachNew) do
	nNew += 1
end
for _ in pairs(reachMax) do
	nMax += 1
end
line("  reachable from spawn: %d cells (new player), %d (best-case jump) [live flood fill]", nNew, nMax)

local function where(inst)
	if not inst then
		return "?"
	end
	local p = inst
	local path = {}
	while p and p ~= workspace and #path < 3 do
		table.insert(path, 1, p.Name)
		p = p.Parent
	end
	return table.concat(path, ".")
end
local function groupCells(set, labelFn)
	local groups, order = {}, {}
	for c in pairs(set) do
		local l = labelFn(c)
		if not groups[l] then
			groups[l] = { n = 0, hmin = 1e9, hmax = -1e9, x = c.x, z = c.z }
			table.insert(order, l)
		end
		local gg = groups[l]
		gg.n += 1
		gg.hmin = math.min(gg.hmin, c.h)
		gg.hmax = math.max(gg.hmax, c.h)
	end
	table.sort(order, function(a, b)
		return groups[a].n > groups[b].n
	end)
	return groups, order
end
local FLOORS = { Floor = true, Ground = true, Grass = true, Part = true, Path = true, SafeLine = true }
local function isFloorish(inst)
	if not inst then
		return false
	end
	if inst.Position.Y + inst.Size.Y / 2 <= 1.5 then
		return true
	end -- anything ankle-high is just floor (shop decks, rugs)
	return (FLOORS[inst.Name] or (inst.Parent and inst.Parent.Name == "Floor")) and inst.Position.Y < 2
end

-- ================================================================ 1. FLOATING platforms
local mapParts = {}
for _, r in ipairs(ROOTS) do
	if r then
		for _, d in ipairs(r:GetDescendants()) do
			if d:IsA("BasePart") and d.Transparency < 0.95 then
				table.insert(mapParts, d)
			end
		end
	end
end
local op = OverlapParams.new()
op.FilterType = Enum.RaycastFilterType.Exclude
op.FilterDescendantsInstances = exclude
local floating = {}
for _, p in ipairs(mapParts) do
	local bottom = p.Position.Y - p.Size.Y / 2
	if bottom > 0.6 then
		local touching = workspace:GetPartBoundsInBox(p.CFrame, p.Size + Vector3.new(0.3, 0.3, 0.3), op)
		local model = p:FindFirstAncestorOfClass("Model")
		local supported = false
		for _, o in ipairs(touching) do
			if o ~= p and o.Transparency < 0.95 and not (model and o:IsDescendantOf(model) and model ~= workspace) then
				supported = true
				break
			end
		end
		if not supported and model then
			-- part of a model: the model as a whole must touch something outside it
			local cf, size = model:GetBoundingBox()
			for _, o in ipairs(workspace:GetPartBoundsInBox(cf, size + Vector3.new(0.3, 0.3, 0.3), op)) do
				if not o:IsDescendantOf(model) and o.Transparency < 0.95 then
					supported = true
					break
				end
			end
		end
		if not supported then
			table.insert(floating, p)
		end
	end
end
line("")
line(
	"1. FLOATING PLATFORMS: %d visible parts touching nothing [live overlap queries, %d parts scanned]",
	#floating,
	#mapParts
)
for i = 1, math.min(8, #floating) do
	local p = floating[i]
	line(
		"   - %s at (%s, %s, %s) %s above ground",
		where(p),
		f1(p.Position.X),
		f1(p.Position.Y),
		f1(p.Position.Z),
		f1(p.Position.Y - p.Size.Y / 2)
	)
end

-- ================================================================ 2. NO FOOTING tops
local narrow, narrowN = {}, 0
for _, p in ipairs(mapParts) do
	if p.CanCollide and math.abs(p.CFrame.UpVector.Y) > 0.98 then
		local w = math.min(p.Size.X, p.Size.Z)
		local topY = p.Position.Y + p.Size.Y / 2
		if w < charW and topY > 0.8 then
			local below = workspace:Raycast(
				Vector3.new(p.Position.X + p.Size.X, topY, p.Position.Z),
				Vector3.new(0, -60, 0),
				params
			)
			local ground = below and below.Position.Y or 0
			if topY - ground <= JUMPMAX and topY - ground > 0.8 then
				narrowN += 1
				local l = where(p.Parent)
				narrow[l] = (narrow[l] or 0) + 1
			end
		end
	end
end
line("")
line(
	"2. NO FOOTING TOPS: %d jumpable tops narrower than the character (%s studs) [live; width from part size]",
	narrowN,
	f1(charW)
)
for l, n in pairs(narrow) do
	line("   - %s: %d", l, n)
end

-- ================================================================ 3. UNREACHABLE high ground
local unreach = {}
for _, c in pairs(cells) do
	if c.room and not reachMax[c] then
		unreach[c] = true
	end
end
local ug, uo = groupCells(unreach, function(c)
	return where(c.inst)
end)
local almost = {}
for c in pairs(unreach) do
	for _, d in ipairs(DIRS) do
		local b = cells[key(c.i + d[1], c.k + d[2])]
		if b and reachMax[b] and c.h - b.h <= 2 * JUMPMAX then
			table.insert(almost, c)
			break
		end
	end
end
line("")
line(
	"3. UNREACHABLE HIGH GROUND: %d standable cells nobody can reach [live flood fill]",
	(function()
		local n = 0
		for _ in pairs(unreach) do
			n += 1
		end
		return n
	end)()
)
for i = 1, math.min(8, #uo) do
	local gg = ug[uo[i]]
	line("   - %s: %d cells, height %s-%s", uo[i], gg.n, f1(gg.hmin), f1(gg.hmax))
end
line("   almost-reachable (within 2x jump of a reachable cell): %d cells [guess threshold]", #almost)
guess("unreachable ground more than 2x jump height above you is treated as scenery (wall tops etc.), not a problem")

-- ================================================================ 4. SHOULDN'T REACH places
local bad = {}
for c in pairs(reachMax) do
	if not inBounds(Vector3.new(c.x, 0, c.z)) or not isFloorish(c.inst) then
		bad[c] = true
	end
end
local bg, bo = groupCells(bad, function(c)
	return where(c.inst)
end)
line("")
line("4. SHOULDN'T REACH: reachable cells that are not floor or are outside MapBounds [live]")
for i = 1, math.min(10, #bo) do
	local gg = bg[bo[i]]
	line("   - %s: %d cells, height %s-%s (e.g. %s, %s)", bo[i], gg.n, f1(gg.hmin), f1(gg.hmax), f1(gg.x), f1(gg.z))
end
if #bo == 0 then
	line("   none")
end
guess(
	"'floor' = any surface 1.5 studs high or lower, or parts named Floor/Ground/Grass/Part/Path/SafeLine or inside a Floor folder, below y=2; anything else you can stand on is listed"
)

-- ================================================================ 5. NO WAY OUT pockets
local stuck = {}
for c in pairs(reachMax) do
	if not back[c] then
		stuck[c] = true
	end
end
local sg, so = groupCells(stuck, function(c)
	return where(c.inst)
end)
local islands = {}
for _, c in pairs(cells) do
	if c.room and not reachMax[c] and c.h < 2 and inBounds(Vector3.new(c.x, 0, c.z)) then
		islands[c] = true
	end
end
local ig, io = groupCells(islands, function(c)
	return where(c.inst)
end)
line("")
line(
	"5. NO WAY OUT: %d reachable cells you can't walk back to spawn from [live reverse flood fill]",
	(function()
		local n = 0
		for _ in pairs(stuck) do
			n += 1
		end
		return n
	end)()
)
for i = 1, math.min(6, #so) do
	local gg = sg[so[i]]
	line("   - %s: %d cells (e.g. %s, %s)", so[i], gg.n, f1(gg.x), f1(gg.z))
end
line("   sealed ground pockets (floor level, never reachable): %d groups", #io)
for i = 1, math.min(6, #io) do
	local gg = ig[io[i]]
	line("   - %s: %d cells (e.g. %s, %s)", io[i], gg.n, f1(gg.x), f1(gg.z))
end

-- ================================================================ 6. SIGHT LINES
line("")
line("6. SIGHT LINES at eye height %s [live: 24 rays each, capped 300 studs]", f1(charH * 0.9))
local function sight(name, p)
	local c = cellAt(p)
	local eye = Vector3.new(p.X, (c and c.h or p.Y) + charH * 0.9, p.Z)
	local ds, open = {}, 0
	for a = 0, 23 do
		local dir = Vector3.new(math.cos(a * math.pi / 12), 0, math.sin(a * math.pi / 12))
		local hit = workspace:Raycast(eye, dir * 300, params)
		local d = hit and (hit.Position - eye).Magnitude or 300
		if not hit then
			open += 1
		end
		table.insert(ds, d)
	end
	table.sort(ds)
	local med = ds[12]
	local verdict = (open >= 12 and "TOO OPEN") or (med < 15 and "TOO CLOSED") or "ok"
	line("   - %s: median %s studs, %d/24 rays see nothing -> %s", name, f1(med), open, verdict)
end
sight("hub centre", Vector3.new(0, 0, 50))
sight("safe line", Vector3.new(0, 0, Config.SafeZoneZ + 4))
for _, sf in ipairs(workspace.Stages:GetChildren()) do
	local n = sf:FindFirstChild("Nests")
	if n and #n:GetChildren() > 0 then
		local s = Vector3.zero
		for _, m in ipairs(n:GetChildren()) do
			s += m:GetPivot().Position
		end
		local ctr = s / #n:GetChildren()
		sight(sf.Name .. " nests", ctr)
		local gp = sf:GetAttribute("GuardianPos")
		if gp then
			local eye = ctr + Vector3.new(0, charH * 0.9, 0)
			local tgt = gp + Vector3.new(0, 6, 0)
			local hit = workspace:Raycast(eye, tgt - eye, params)
			local gm = sf:FindFirstChild("Guardian")
			local seesG = (not hit) or (gm and hit.Instance:IsDescendantOf(gm))
			line(
				"     guardian visible from the nests: %s",
				seesG and "yes" or ("NO, blocked by " .. where(hit.Instance))
			)
		end
	end
end
guess(
	"sight lines: TOO OPEN = half or more of the rays see nothing within 300; TOO CLOSED = median view under 15 studs"
)

-- ================================================================ 7. OVERLAPS (parts inside parts)
local function aabb(p)
	local cf, s = p.CFrame, p.Size / 2
	local mn, mx = Vector3.new(1e9, 1e9, 1e9), Vector3.new(-1e9, -1e9, -1e9)
	for _, x in ipairs({ -1, 1 }) do
		for _, y in ipairs({ -1, 1 }) do
			for _, z in ipairs({ -1, 1 }) do
				local v = cf:PointToWorldSpace(Vector3.new(s.X * x, s.Y * y, s.Z * z))
				mn = mn:Min(v)
				mx = mx:Max(v)
			end
		end
	end
	return mn, mx
end
local inside, zfight, seenPair = {}, {}, {}
for _, p in ipairs(mapParts) do
	if p.Transparency < 0.5 then
		local pm, px = aabb(p)
		local vp = p.Size.X * p.Size.Y * p.Size.Z
		for _, o in ipairs(workspace:GetPartBoundsInBox(p.CFrame, p.Size - Vector3.new(0.05, 0.05, 0.05), op)) do
			if o ~= p and o.Transparency < 0.5 and not exclude[o] then
				local pk = p:GetDebugId() < o:GetDebugId() and (p:GetDebugId() .. o:GetDebugId())
					or (o:GetDebugId() .. p:GetDebugId())
				if not seenPair[pk] then
					seenPair[pk] = true
					local om, ox = aabb(o)
					local i = (px:Min(ox) - pm:Max(om)):Max(Vector3.zero)
					local vo = o.Size.X * o.Size.Y * o.Size.Z
					local share = (i.X * i.Y * i.Z) / math.max(1e-6, math.min(vp, vo))
					local precise = false
					if share > 0.25 then
						-- bounding boxes are rough for rotated parts: confirm with the exact shapes
						local only = OverlapParams.new()
						only.FilterType = Enum.RaycastFilterType.Include
						only.FilterDescendantsInstances = { o }
						precise = #workspace:GetPartsInPart(p, only) > 0
							and (
								math.abs(p.CFrame.UpVector.Y) > 0.999
									and math.abs(o.CFrame.UpVector.Y) > 0.999
									and math.abs(p.CFrame.LookVector.X) % 1 < 0.001
									and math.abs(o.CFrame.LookVector.X) % 1 < 0.001
								or share > 0.6
							)
					end
					if precise then
						local l = where(p.Parent) .. " / " .. where(o.Parent)
						inside[l] = (inside[l] or 0) + 1
					end
					if
						math.abs(px.Y - ox.Y) < 0.02
						and i.X * i.Z > 1
						and (p.Color ~= o.Color or p.Material ~= o.Material)
					then
						local l = where(p.Parent) .. " / " .. where(o.Parent)
						zfight[l] = (zfight[l] or 0) + 1
					end
				end
			end
		end
	end
end
line("")
line("7. OVERLAPS: part pairs sharing >25%% of the smaller part's volume [live overlap queries]")
local n7 = 0
for l, n in pairs(inside) do
	n7 += 1
	if n7 <= 10 then
		line("   - %s: %d pairs", l, n)
	end
end
if n7 == 0 then
	line("   none")
end
line("   flickering tops (same height, different look = z-fighting):")
local n7b = 0
for l, n in pairs(zfight) do
	n7b += 1
	if n7b <= 8 then
		line("   - %s: %d pairs", l, n)
	end
end
if n7b == 0 then
	line("   none")
end
guess(
	"overlap = >25%% of the smaller part's volume by bounding box AND touching for real; rotated parts only count above 60%%"
)

-- ================================================================ 8. UNEVEN rings / rows
line("")
line("8. UNEVEN RINGS / ROWS: repeated items whose spacing varies [live positions]")
local function stats(t)
	local s, s2 = 0, 0
	for _, v in ipairs(t) do
		s += v
	end
	local m = s / #t
	for _, v in ipairs(t) do
		s2 += (v - m) ^ 2
	end
	return m, math.sqrt(s2 / #t) / math.max(1e-6, m)
end
local reported = 0
local function scanGroups(parent)
	local groups = {}
	for _, c in ipairs(parent:GetChildren()) do
		if c:IsA("Model") or c:IsA("BasePart") then
			local base = c.Name:gsub("%d+$", "")
			groups[base] = groups[base] or {}
			table.insert(groups[base], c:IsA("Model") and c:GetPivot().Position or c.Position)
		end
	end
	for base, ps in pairs(groups) do
		if #ps >= 4 and #ps <= 200 then
			local ctr = Vector3.zero
			for _, p in ipairs(ps) do
				ctr += p
			end
			ctr /= #ps
			local radii = {}
			for _, p in ipairs(ps) do
				table.insert(radii, ((p - ctr) * Vector3.new(1, 0, 1)).Magnitude)
			end
			local rm, rcv = stats(radii)
			local kind, cv, mean
			if #ps >= 5 and rcv < 0.08 and rm > 1 then
				local ang = {}
				for _, p in ipairs(ps) do
					table.insert(ang, math.atan2(p.Z - ctr.Z, p.X - ctr.X))
				end
				table.sort(ang)
				local gaps = {}
				for i2 = 1, #ang do
					table.insert(gaps, ((ang[i2 % #ang + 1] - ang[i2]) % (2 * math.pi)))
				end
				mean, cv = stats(gaps)
				kind = "ring"
			else
				-- nearest-neighbour spacing (rows, grids and scatters alike)
				local nn = {}
				for i2, p in ipairs(ps) do
					local best = 1e9
					for j, q in ipairs(ps) do
						if i2 ~= j then
							best = math.min(best, ((p - q) * Vector3.new(1, 0, 1)).Magnitude)
						end
					end
					table.insert(nn, best)
				end
				mean, cv = stats(nn)
				kind = "spacing"
			end
			if cv > 0.15 and reported < 12 and mean >= (kind == "ring" and 0 or 4) then
				reported += 1
				line(
					"   - %s.%s (%d items): %s varies %d%% (mean %s)",
					where(parent),
					base,
					#ps,
					kind,
					math.floor(cv * 100),
					kind == "ring" and (f1(math.deg(mean)) .. " deg") or (f1(mean) .. " studs")
				)
			end
		end
	end
	for _, c in ipairs(parent:GetChildren()) do
		if c:IsA("Folder") or (c:IsA("Model") and #c:GetChildren() > 3) then
			scanGroups(c)
		end
	end
end
for _, r in ipairs(ROOTS) do
	if r then
		scanGroups(r)
	end
end
if reported == 0 then
	line("   none")
end
guess(
	"rows of items under 4 studs apart are ignored (detail parts); uneven = spacing (or ring angle) varies more than 15%% within a group of 4+ items with the same base name"
)

-- ================================================================ 9. SHORT FALLS vs ragdoll
local drops = {}
for c in pairs(reachMax) do
	for _, d in ipairs(DIRS) do
		local b = cells[key(c.i + d[1], c.k + d[2])]
		if b and b.room and c.h - b.h > JUMPMAX then
			table.insert(drops, { h = c.h - b.h, x = c.x, z = c.z, from = where(c.inst) })
		end
	end
end
table.sort(drops, function(a, b)
	return a.h > b.h
end)
local trap = 0
for _, d in ipairs(drops) do
	if d.h <= 2 * JUMPMAX then
		trap += 1
	end
end
line("")
line(
	"9. SHORT FALLS vs RAGDOLL: falls never ragdoll in this game [code: FallingDown only on a disaster Knock; AlwaysFullHealth = no fall damage]"
)
line("   one-way drops (can't jump back up): %d edges; %d of them look climbable (< 2x jump) [live]", #drops, trap)
-- how long do you fall? every reachable ledge, as seconds in the air
local longest = 0
for c in pairs(reachMax) do
	for _, d in ipairs(DIRS) do
		local b = cells[key(c.i + d[1], c.k + d[2])]
		if b and b.room and c.h - b.h > 0.5 then
			longest = math.max(longest, c.h - b.h)
		end
	end
end
line(
	"   longest drop anywhere a player can stand: %s studs = %ss of falling [live height; t = sqrt(2h/g)]",
	f1(longest),
	string.format("%.2f", math.sqrt(2 * longest / g))
)
for i = 1, math.min(5, #drops) do
	local d = drops[i]
	line("   - %s stud drop from %s at (%s, %s)", f1(d.h), d.from, f1(d.x), f1(d.z))
end
guess("a one-way drop under 2x jump height 'looks climbable' and traps players briefly")

-- ================================================================ 10. OPTIMISED
local total, meshes, unions, heavy, checked, unknown = 0, 0, 0, {}, 0, 0
local triCache = {}
for _, d in ipairs(workspace:GetDescendants()) do
	if d:IsA("BasePart") then
		total += 1
		if d:IsA("UnionOperation") then
			unions += 1
		end
		if d:IsA("MeshPart") then
			meshes += 1
			local id = d.MeshId
			if triCache[id] == nil then
				local okM, em = pcall(function()
					return AssetService:CreateEditableMeshAsync(Content.fromUri(id))
				end)
				if okM and em then
					local okF, faces = pcall(function()
						return #em:GetFaces()
					end)
					triCache[id] = okF and faces or false
					em:Destroy()
				else
					triCache[id] = false
				end
			end
			local tris = triCache[id]
			if tris then
				checked += 1
				if tris > 6000 then
					table.insert(heavy, { n = tris, name = where(d) })
				end
			else
				unknown += 1
			end
		end
	end
end
table.sort(heavy, function(a, b)
	return a.n > b.n
end)
line("")
line("10. OPTIMISED: %d parts in Workspace, %d MeshParts, %d unions [live]", total, meshes, unions)
line("   meshes measured %d, couldn't read %d (asset permissions) [live EditableMesh]", checked, unknown)
line(
	"   over the 6,000-triangle budget: %d   over 10,000 ('tens of thousands'): %d",
	#heavy,
	(function()
		local n = 0
		for _, h in ipairs(heavy) do
			if h.n > 10000 then
				n += 1
			end
		end
		return n
	end)()
)
for i = 1, math.min(8, #heavy) do
	line("   - %s: %d triangles", heavy[i].name, heavy[i].n)
end
guess("triangle budget 6,000 per mesh (owner's model rule); hard limit 10,000")

line("")
line("GUESSES USED IN THIS REPORT:")
for i, s in ipairs(guesses) do
	line("  %d. %s", i, s)
end
line("(map check took %ss)", string.format("%.1f", os.clock() - t0))
return table.concat(out, "\n")
