--!nocheck
-- PHASE FREEZE: check a VFX burst at its start, middle and end.
-- A burst lasts under 1 second, so it can't be judged live. Fire it, wait the exact time,
-- freeze every particle (TimeScale = 0), screenshot, repeat for the next phase.
-- Edit mode:  local PF = loadstring(src)()
--   PF.measure(effect)              -> report text (burst length + per-emitter rules)
--   PF.freezeAt(effect, phase)      -> fires, waits, freezes; phase = "start" | "middle" | "end" | seconds
--   PF.release(effect)              -> unfreeze + clear
-- Emitters fire `EmitCount` particles (attribute, default 20) after `EmitDelay` seconds (attribute).
local PF = {}

local function emitters(root)
	local list = {}
	for _, d in ipairs(root:GetDescendants()) do
		if d:IsA("ParticleEmitter") then
			table.insert(list, d)
		end
	end
	if root:IsA("ParticleEmitter") then
		table.insert(list, root)
	end
	return list
end

local function seqEnd(seq)
	local k = seq.Keypoints
	return k[#k].Value
end
local function seqStart(seq)
	return seq.Keypoints[1].Value
end

-- how long the whole burst lasts: latest (delay + max lifetime)
function PF.length(root)
	local L = 0
	for _, e in ipairs(emitters(root)) do
		L = math.max(L, (e:GetAttribute("EmitDelay") or 0) + e.Lifetime.Max)
	end
	return L
end

function PF.phaseTime(root, phase)
	local L = PF.length(root)
	if type(phase) == "number" then
		return phase
	end
	return ({ start = math.min(0.05, L * 0.1), middle = L * 0.5, ["end"] = L * 0.9 })[phase] or 0
end

function PF.release(root)
	for _, e in ipairs(emitters(root)) do
		e.TimeScale = 1
		e:Clear()
	end
end

function PF.fire(root)
	for _, e in ipairs(emitters(root)) do
		local n = e:GetAttribute("EmitCount") or 20
		local delay = e:GetAttribute("EmitDelay") or 0
		if delay > 0 then
			task.delay(delay, function()
				e:Emit(n)
			end)
		else
			e:Emit(n)
		end
	end
end

function PF.freezeAt(root, phase)
	PF.release(root)
	local t = PF.phaseTime(root, phase)
	local t0 = os.clock()
	PF.fire(root)
	-- wait the exact time, then stop the clock on every particle
	while os.clock() - t0 < t do
		task.wait()
	end
	local waited = os.clock() - t0
	for _, e in ipairs(emitters(root)) do
		e.TimeScale = 0
	end
	return string.format("frozen at %.3fs (asked %.3fs, %s)", waited, t, tostring(phase))
end

-- measured rules (no eyeballing): burst under 1 s, particles fade or shrink out, nothing pops
function PF.measure(root)
	local out = {}
	local L = PF.length(root)
	table.insert(
		out,
		string.format(
			"burst length %.2fs [measured: max(EmitDelay + Lifetime.Max)] -> %s",
			L,
			L < 1 and "OK (< 1 second)" or "TOO LONG for a burst (rule: < 1 second)"
		)
	)
	for _, e in ipairs(emitters(root)) do
		local fadesOut = seqEnd(e.Transparency) >= 0.95
		local shrinks = seqEnd(e.Size) <= 0.1 * math.max(0.01, seqStart(e.Size))
		local issues = {}
		if not (fadesOut or shrinks) then
			table.insert(issues, "POPS at the end (neither fades nor shrinks to 0)")
		end
		if e.Enabled then
			table.insert(issues, "Enabled=true (a burst should only Emit)")
		end
		if e.Texture == "" then
			table.insert(issues, "no texture")
		end
		if (e:GetAttribute("EmitCount") or 20) > 200 then
			table.insert(issues, "over 200 particles (performance)")
		end
		table.insert(
			out,
			string.format(
				"  %s: %d particles, life %.2f-%.2fs, delay %.2fs, %s",
				e:GetFullName():gsub("^Workspace%.", ""),
				e:GetAttribute("EmitCount") or 20,
				e.Lifetime.Min,
				e.Lifetime.Max,
				e:GetAttribute("EmitDelay") or 0,
				#issues == 0 and "ok" or table.concat(issues, "; ")
			)
		)
	end
	local ph = {}
	for _, p in ipairs({ "start", "middle", "end" }) do
		table.insert(ph, string.format("%s %.3fs", p, PF.phaseTime(root, p)))
	end
	table.insert(out, "phases to freeze: " .. table.concat(ph, ", "))
	return table.concat(out, "\n")
end

return PF
