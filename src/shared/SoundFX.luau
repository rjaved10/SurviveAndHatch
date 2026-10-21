-- =====================================================================
--  SOUND FX  (ReplicatedStorage > SoundFX)  - used by the client scripts
--  * every sound name has a small pool of reused Sound objects
--  * the same sound can't restart within a short gap (no stacking when
--    kids spam a button), and only a few copies can play at once
--  * looping ambience is shared per name and always fades out + stops
-- =====================================================================
local SoundService = game:GetService("SoundService")
local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage:WaitForChild("Config"))

local SoundFX = {}
SoundFX.SfxOn = true
SoundFX.MusicOn = true

local function group(name)
	local g = SoundService:FindFirstChild(name)
	if g and g:IsA("SoundGroup") then
		return g
	end
	g = Instance.new("SoundGroup")
	g.Name = name
	g.Volume = 1
	g.Parent = SoundService
	return g
end
local sfxGroup = group("SFX")
local musicGroup = group("Music")

-- balanced volumes (Config has a few that are far too loud next to the UI clicks)
local VOLUME = {
	Click = 0.45,
	Hover = 0.12,
	Coins = 0.45,
	Countdown = 0.55,
	EggTap = 0.5,
	EggCrack = 0.5,
	Error = 0.35,
	Explosion = 0.7,
	Thunder = 0.7,
	Rumble = 0.6,
	Crumble = 0.6,
	Tornado = 0.6,
	Water = 0.55,
	Splash = 0.6,
	Rain = 0.45,
	Wind = 0.5,
	Fire = 0.5,
	Void = 0.5,
	Reveal = 0.5,
	RevealRare = 0.55,
	Survive = 0.55,
	Announce = 0.5,
	LobbyMusic = 0.3,
	LobbyMusic2 = 0.3,
	StageMusic = 0.22,
	ChaseMusic = 0.32,
	RoundMusic = 0.25,
}
-- minimum seconds before the same sound may start again
local GAP = {
	Click = 0.08,
	Hover = 0.12,
	Coins = 0.3,
	Error = 0.3,
	Countdown = 0.25,
	EggTap = 0.12,
	HatchTap = 0.08,
	EggCrack = 0.3,
	Reveal = 0.5,
	RevealRare = 0.5,
	Survive = 1,
	Announce = 1,
	Death = 0.5,
	Explosion = 0.15,
	Thunder = 0.2,
	Splash = 0.2,
}
local DEFAULT_GAP = 0.15
-- how many copies of one sound may overlap
local MAX_COPIES =
	{ Click = 2, Hover = 1, Coins = 2, Error = 1, Announce = 1, Survive = 1, Reveal = 1, RevealRare = 1, Death = 1 }
local DEFAULT_COPIES = 3
-- music-length stings: cut them off (with a fade) so they never pile up
-- (some library clips are far longer than they sound: an 11 s thunderclap, a 10 s rock burst...
-- cut them so they don't keep going after you've run home)
local MAX_LENGTH = {
	Reveal = 4,
	RevealRare = 5,
	Survive = 5,
	Announce = 4,
	Coins = 2.5,
	Thunder = 3,
	Crumble = 3.5,
	EggCrack = 2.5,
	HatchFanfare4 = 4,
	GuardianNotice = 3,
	BeeSwarm = 3,
	BeeDive = 1.4,
	-- (boss fight: long library clips cut to a punch)
	BossStep = 0.9,
	BossSlam = 2.6,
	MeteorFall = 1.3,
	ChargeRush = 1.6,
	Rumble = 3,
	LavaBurst = 2.5,
	GeyserBlast = 2.2,
	Fire = 2.5,
}

local function def(name)
	return Config.Sounds and Config.Sounds[name]
end

local function make(name, grp)
	local d = def(name)
	if not d or not d.Id or d.Id == "" or d.Id == "rbxassetid://0" then
		return nil
	end
	local s = Instance.new("Sound")
	s.Name = name
	s.SoundId = d.Id
	s.Volume = VOLUME[name] or d.Volume or 0.5
	s.PlaybackSpeed = d.Speed or 1
	s.SoundGroup = grp
	s.Parent = SoundService
	return s
end

local pools = {} -- name -> {Sound}
local lastPlay = {} -- name -> os.clock()
local stopToken = {} -- Sound -> number (cancels pending cut-offs)
local fadeOf = {} -- Sound -> its running cut-off fade tween

function SoundFX.Play(name, pitch)
	if not SoundFX.SfxOn or type(name) ~= "string" then
		return
	end
	local now = os.clock()
	if lastPlay[name] and now - lastPlay[name] < (GAP[name] or DEFAULT_GAP) then
		return
	end
	local pool = pools[name]
	if not pool then
		pool = {}
		pools[name] = pool
	end
	-- reuse a free copy, else make one (up to the cap), else restart the oldest
	local s, oldest, oldestT = nil, nil, math.huge
	for _, c in ipairs(pool) do
		if not c.IsPlaying then
			s = c
			break
		end
		local t = c:GetAttribute("Started") or 0
		if t < oldestT then
			oldest, oldestT = c, t
		end
	end
	if not s then
		if #pool < (MAX_COPIES[name] or DEFAULT_COPIES) then
			s = make(name, sfxGroup)
			if not s then
				return
			end
			table.insert(pool, s)
		else
			s = oldest
			s:Stop()
		end
	end
	if not s then
		return
	end
	lastPlay[name] = now
	local d = def(name)
	if fadeOf[s] then
		fadeOf[s]:Cancel() -- (a copy reused mid fade-out would otherwise play silently)
		fadeOf[s] = nil
	end
	s.Volume = VOLUME[name] or (d and d.Volume) or 0.5
	s.PlaybackSpeed = ((d and d.Speed) or 1) * (pitch or 1)
	s.TimePosition = 0
	s:SetAttribute("Started", now)
	s:Play()
	local maxLen = MAX_LENGTH[name]
	if maxLen then
		local token = (stopToken[s] or 0) + 1
		stopToken[s] = token
		task.delay(maxLen, function()
			if stopToken[s] ~= token or not s.IsPlaying then
				return
			end
			local base = s.Volume
			local tw = TweenService:Create(s, TweenInfo.new(0.4), { Volume = 0 })
			fadeOf[s] = tw
			tw:Play()
			tw.Completed:Wait()
			if fadeOf[s] == tw then
				fadeOf[s] = nil
			end
			if stopToken[s] == token then
				s:Stop()
				s.Volume = base
			end
		end)
	end
end

-- looping ambience (rain, wind...). One shared Sound per name; every
-- Loop() call must be matched by StopLoop(). Returns the Sound.
local loops = {} -- name -> {Sound = s, Refs = n}
local loopOf = {} -- Sound -> name

function SoundFX.Loop(name)
	local L = loops[name]
	if L and L.Sound.Parent then
		L.Refs += 1
		return L.Sound
	end
	local s = make(name, sfxGroup)
	if not s then
		return nil
	end
	s.Looped = true
	local target = s.Volume
	s.Volume = 0
	s:Play()
	TweenService:Create(s, TweenInfo.new(1.5), { Volume = target }):Play()
	loops[name] = { Sound = s, Refs = 1 }
	loopOf[s] = name
	return s
end

local function fadeOut(s, t)
	if not s or not s.Parent then
		return
	end
	local tw = TweenService:Create(s, TweenInfo.new(t or 1.5), { Volume = 0 })
	tw:Play()
	tw.Completed:Connect(function()
		s:Stop()
		s:Destroy()
	end)
	-- safety: never leave a looping sound behind
	task.delay((t or 1.5) + 0.5, function()
		if s.Parent then
			s:Stop()
			s:Destroy()
		end
	end)
end

function SoundFX.StopLoop(s)
	if not s then
		return
	end
	local name = loopOf[s]
	local L = name and loops[name]
	if L and L.Sound == s then
		L.Refs -= 1
		if L.Refs > 0 then
			return
		end
		loops[name] = nil
	end
	loopOf[s] = nil
	fadeOut(s)
end

-- stop every ambience loop (round / disaster over)
-- stop every playing copy of these one-shot sounds right now (names = a set: {Thunder = true, ...})
function SoundFX.StopNamed(names)
	for name in pairs(names) do
		for _, s in ipairs(pools[name] or {}) do
			if s.IsPlaying then
				stopToken[s] = (stopToken[s] or 0) + 1
				s:Stop()
			end
		end
	end
end

function SoundFX.StopAllLoops()
	for name, L in pairs(loops) do
		loops[name] = nil
		loopOf[L.Sound] = nil
		fadeOut(L.Sound, 1)
	end
end

-- music: crossfades between tracks. A list of names = a playlist that
-- plays the tracks one after another (and starts over).
local currentMusic, currentName = nil, nil
local playlistToken = 0
-- fadeTime: how long the new track takes to fade in; outTime (optional): how fast the old one fades out
function SoundFX.Music(name, fadeTime, outTime)
	local key = type(name) == "table" and table.concat(name, "+") or name
	if key == currentName then
		return
	end
	currentName = key
	playlistToken += 1
	if currentMusic then
		fadeOut(currentMusic, outTime or fadeTime or 1.5)
		currentMusic = nil
	end
	if type(name) == "table" then
		local my, i = playlistToken, 0
		local function nextTrack()
			if my ~= playlistToken then
				return
			end
			i = i % #name + 1
			local s = make(name[i], musicGroup)
			if not s then
				return
			end
			currentMusic = s
			local target = s.Volume
			s.Volume = 0
			s:Play()
			TweenService:Create(s, TweenInfo.new(fadeTime or 2), { Volume = target }):Play()
			s.Ended:Connect(function()
				if my ~= playlistToken then
					return
				end
				s:Destroy()
				nextTrack()
			end)
		end
		nextTrack()
		return
	end
	if name then
		currentMusic = make(name, musicGroup)
		if currentMusic then
			currentMusic.Looped = true
			local target = currentMusic.Volume
			currentMusic.Volume = 0
			currentMusic:Play()
			TweenService:Create(currentMusic, TweenInfo.new(fadeTime or 2), { Volume = target }):Play()
		end
	end
end

function SoundFX.SetMusic(on)
	SoundFX.MusicOn = on
	musicGroup.Volume = on and 1 or 0
end

function SoundFX.SetSfx(on)
	SoundFX.SfxOn = on
	sfxGroup.Volume = on and 1 or 0
end

return SoundFX
