-- =====================================================================
--  GUARDIANS + DISASTERS  (GameServer > Guardians)  v5
--  A guardian sleeps in front of every stage's eggs (Z z z...).
--  Steal an egg: POOF - its face turns evil, a red "!" pops up and your
--  camera stays on it while it SUMMONS the stage's disaster (a glowing
--  circle, it rises up spinning, then SLAMS the ground). The disaster -
--  Living Boulder, Sandstorm, Blizzard, Meteor, Tornado or Black Hole -
--  bursts out and chases you. Too slow? It catches you: you get flung
--  back and drop the egg. When nobody is left to chase, the disaster
--  fizzles out and the guardian falls back asleep.
--
--  Templates (ReplicatedStorage.V17Assets):
--    Guardians.<Stage>  Root + "Sleep" model (sleepy face) + "Awake" model (evil face)
--    Disasters.<Stage>  Root + parts; parts named "Spin" whirl around while
--                       the face keeps looking at you
--  (no Disasters template yet = the guardian's own model is used instead)
-- =====================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local EggVisual = require(ReplicatedStorage:WaitForChild("EggVisual")) -- (EggVisual.DesignFX: an emergence site's fx)
local ServerStorage = game:GetService("ServerStorage")
local TweenService = game:GetService("TweenService")
local Config = require(ReplicatedStorage:WaitForChild("Config"))

local THROW_HAZARDS = false -- the old extra attacks while chasing (boulders, icicles, meteors...)
local CHASE_PACE = 0.88 -- disaster speed vs the stage's recommended run speed
-- a stage you've OUTGROWN: its disaster still chases at 90% of your walk speed (x 0.6 = how the chase step moves it)
local OUTGROWN_FOLLOW = 0.9 / 0.6
-- (owner: "wakes up, notices u, zoom in, it points to the middle of the stage and in 0.2 seconds a disaster comes
-- out of the ground and chases u") - no long dance any more: it raises its arms to point (0.25 s), 0.2 s later
-- the disaster bursts out of the ground
-- (then: "it notices u, then wait a little, then point, switch camera - nothing there - then it comes out of the
-- ground") after it notices you it glares POINT_DELAY, raises its arms to point (POINT_RAISE); the camera cuts to the
-- empty middle of the stage, and EMPTY_BEAT later the disaster bursts out of the ground there
local POINT_DELAY = 0 -- (owner: "right after the notice should be the arm point") no glare pause
local POINT_RAISE = 1.2 -- (owner: "the point is too fast") ~0.7 s real to raise the arms
local CUT_AT = POINT_DELAY + POINT_RAISE -- (owner: "as soon as he does the arm point it should switch") cut when the arm is up
local EMPTY_BEAT = 0.7
local RELEASE_AT = CUT_AT + EMPTY_BEAT
local WAKE_TIME = 1.65 -- stirs (0.25) -> notices you, "!" (1.4: the cartoon TAKE holds ~0.8 s real - owner: "it does
-- the other animation too quick") -> straight into the point (no get-up hop any more)
-- (was 2.0 s, the same for every guardian - owner: "they're still doing this first animation which looks the same")
-- the whole wake-up + summon plays this much faster than the times above (quick and punchy)
local SPEED = 1.7
local EMERGE_TIME = 0.7 -- (owner) the disaster climbs up out of the ground this long...
local HOLD_TIME = EMERGE_TIME + 0.15 -- ...then it chases
-- (owner: "the guardian should be pointing the whole time until the disaster starts chasing") it holds the point
-- through the climb-out (HOLD_TIME, real seconds) until the chase starts
local SUMMON_TIME = RELEASE_AT + HOLD_TIME * SPEED
local GRACE_TIME = 0.6 -- ...and can't catch anyone for this long after that
local MAX_FREEZE = 7 -- safety net: a thief is never kept frozen longer than this
local JOIN_WINDOW = 0.8 -- a 2nd thief joins the running summon if it's at least this long before the slam
local POOL_MAX = 8 -- disasters per stage (one per thief)

-- each guardian's summoning dance:
--   Hop/HopHeight = the surprised jump, Rise/Height = rising up while it spins Spins times,
--   Wobble/WobbleSpeed = tilt while dancing, Jitter = buzz, Stretch/Squash = squash & stretch into the SLAM
local DANCE = {
	Meadow = {
		Hop = 0.45,
		HopHeight = 3,
		Rise = 1.4,
		Height = 3,
		Spins = 1.5,
		Wobble = 0.18,
		WobbleSpeed = 9,
		Jitter = 0.25,
		Stretch = 0.1,
		Squash = 0.45,
	}, -- heavy golem stomp
	Desert = {
		Hop = 0.35,
		HopHeight = 3,
		Rise = 1.5,
		Height = 4,
		Spins = 5,
		Wobble = 0.08,
		WobbleSpeed = 12,
		Jitter = 0.1,
		Stretch = 0.25,
		Squash = 0.3,
	}, -- whirling dervish
	Frozen = {
		Hop = 0.5,
		HopHeight = 2,
		Rise = 1.35,
		Height = 6,
		Spins = 2,
		Wobble = 0.12,
		WobbleSpeed = 4,
		Jitter = 0.05,
		Stretch = 0.12,
		Squash = 0.35,
	}, -- slow icy float
	Volcano = {
		Hop = 0.4,
		HopHeight = 4,
		Rise = 1.45,
		Height = 7,
		Spins = 3,
		Wobble = 0.1,
		WobbleSpeed = 16,
		Jitter = 0.35,
		Stretch = 0.18,
		Squash = 0.5,
	}, -- erupts upward, shaking
	Storm = {
		Hop = 0.3,
		HopHeight = 3,
		Rise = 1.55,
		Height = 5,
		Spins = 7,
		Wobble = 0.15,
		WobbleSpeed = 7,
		Jitter = 0.15,
		Stretch = 0.15,
		Squash = 0.35,
	}, -- crackling spin
	Cosmic = {
		Hop = 0.45,
		HopHeight = 2,
		Rise = 1.4,
		Height = 5,
		Spins = 3,
		Wobble = 0.25,
		WobbleSpeed = 3,
		Jitter = 0.02,
		Stretch = 0.08,
		Squash = 0.25,
	}, -- eerie drifting orbit
	Jungle = {
		Hop = 0.4,
		HopHeight = 3,
		Rise = 1.4,
		Height = 5,
		Spins = 2,
		Wobble = 0.2,
		WobbleSpeed = 6,
		Jitter = 0.08,
		Stretch = 0.2,
		Squash = 0.4,
	}, -- serpent coil
	Abyss = {
		Hop = 0.35,
		HopHeight = 2,
		Rise = 1.5,
		Height = 6,
		Spins = 1,
		Wobble = 0.22,
		WobbleSpeed = 2.5,
		Jitter = 0.04,
		Stretch = 0.12,
		Squash = 0.35,
	}, -- kraken heave
	Candy = {
		Hop = 0.5,
		HopHeight = 4,
		Rise = 1.4,
		Height = 4,
		Spins = 3,
		Wobble = 0.15,
		WobbleSpeed = 10,
		Jitter = 0.1,
		Stretch = 0.3,
		Squash = 0.5,
	}, -- bouncy gingerbread
	Crystal = {
		Hop = 0.4,
		HopHeight = 2,
		Rise = 1.5,
		Height = 5,
		Spins = 4,
		Wobble = 0.05,
		WobbleSpeed = 14,
		Jitter = 0.2,
		Stretch = 0.1,
		Squash = 0.3,
	}, -- humming crystal spin
	Wasteland = {
		Hop = 0.45,
		HopHeight = 3,
		Rise = 1.4,
		Height = 5,
		Spins = 2,
		Wobble = 0.2,
		WobbleSpeed = 12,
		Jitter = 0.4,
		Stretch = 0.2,
		Squash = 0.45,
	}, -- twitching mutant
	Shadow = {
		Hop = 0.3,
		HopHeight = 2,
		Rise = 1.6,
		Height = 8,
		Spins = 2,
		Wobble = 0.1,
		WobbleSpeed = 3,
		Jitter = 0.02,
		Stretch = 0.15,
		Squash = 0.3,
	}, -- the king rises
}
-- CUSTOM SUMMONS: each creature summons its own way (the golem keeps the DANCE above).
-- f(t) for t = 0 .. SUMMON_TIME (release = RELEASE_AT) -> lift, scaleY, scaleXZ, extra rotation.
-- Rotation is local: +X angle = nose DOWN, -X = nose UP; Y = turn; Z = roll.
local function ease(k)
	return 1 - (1 - math.clamp(k, 0, 1)) ^ 3
end
-- each guardian's OWN summon dance for its limbs (owner: "different summon animations, why are they all the
-- same" - every guardian used to pump its fists in the same stomp). f(t) for the dance time t (0 .. SUMMON_TIME,
-- the disaster bursts out at RELEASE_AT) -> { limb = CFrame }. Limbs: ArmN/ArmP (-X = raise forward/up,
-- Z = out to the side: ArmN -Z, ArmP +Z), LegN/LegP (-X = lift), Head (-X = look up, Y = turn), Tail (Y = swing),
-- TentN/TentP (Z = curl out).
local SR = math.rad
local function slam(t) -- 0 before the release, 1 on the slam, easing back after
	if t < RELEASE_AT then
		return 0
	end
	return math.max(0, 1 - (t - RELEASE_AT) / 0.4)
end
local function windup(t, from) -- 0 .. 1 from `from` up to the release
	return math.clamp((t - from) / (RELEASE_AT - from), 0, 1)
end
local SUMMON_POSE = {
	-- golem: alternating ground-pounds, then both fists high overhead... SLAM
	Meadow = function(t)
		local w, s = windup(t, 1.5), slam(t)
		local a = t < 1.5 and math.max(0, math.sin(t * 7)) or 0
		local b = t < 1.5 and math.max(0, -math.sin(t * 7)) or 0
		return {
			ArmN = CFrame.Angles(SR(-140) * a - SR(165) * w + SR(60) * s, 0, SR(-10)),
			ArmP = CFrame.Angles(SR(-140) * b - SR(165) * w + SR(60) * s, 0, SR(10)),
			LegN = CFrame.Angles(SR(-25) * b, 0, 0),
			LegP = CFrame.Angles(SR(-25) * a, 0, 0),
			Head = CFrame.Angles(SR(-15) * w + SR(20) * s, 0, 0),
		}
	end,
	-- scorpion: claws snap open and shut, tail curls up over its head, legs skitter... STAB
	Desert = function(t)
		local snap = math.sin(t * 16)
		local w, s = windup(t, 1.4), slam(t)
		return {
			ArmN = CFrame.Angles(SR(-30) - SR(30) * w, SR(25) * snap, SR(-20)),
			ArmP = CFrame.Angles(SR(-30) - SR(30) * w, -SR(25) * snap, SR(20)),
			LegN = CFrame.Angles(SR(14) * math.sin(t * 22), 0, 0),
			LegP = CFrame.Angles(SR(14) * math.sin(t * 22 + 2), 0, 0),
			Tail = CFrame.Angles(SR(-50) * math.min(1, t / 0.8) - SR(25) * w + SR(70) * s, SR(10) * math.sin(t * 9), 0),
		}
	end,
	-- yeti: drums its chest left-right, throws its head back to roar, arms high... double-fist SLAM
	Frozen = function(t)
		local drum = t < 1.5 and math.sin(t * 14) or 0
		local w, s = windup(t, 1.5), slam(t)
		return {
			ArmN = CFrame.Angles(SR(-70) - SR(100) * w + SR(80) * s, 0, SR(35) * math.max(0, drum) + SR(-15) * w),
			ArmP = CFrame.Angles(SR(-70) - SR(100) * w + SR(80) * s, 0, SR(-35) * math.max(0, -drum) + SR(15) * w),
			Head = CFrame.Angles(SR(-35) * w + SR(20) * s, 0, SR(6) * drum),
			LegN = CFrame.Angles(SR(-10) * w, 0, 0),
			LegP = CFrame.Angles(SR(-10) * w, 0, 0),
		}
	end,
	-- fire komodo: crouches low, tail thrashing, then rears its head up SHAKING like an eruption
	Volcano = function(t)
		local w, s = windup(t, 1.0), slam(t)
		local quake = math.sin(t * 50) * SR(4) * w
		return {
			LegN = CFrame.Angles(SR(25) * (1 - w) + SR(-20) * w, 0, 0),
			LegP = CFrame.Angles(SR(25) * (1 - w) + SR(-20) * w, 0, 0),
			ArmN = CFrame.Angles(SR(20) * math.sin(t * 9), 0, SR(-15)),
			ArmP = CFrame.Angles(SR(-20) * math.sin(t * 9), 0, SR(15)),
			Tail = CFrame.Angles(0, SR(45) * math.sin(t * 8), 0),
			Head = CFrame.Angles(SR(-40) * w + quake + SR(30) * s, quake, 0),
		}
	end,
	-- thundercloud: arms flung WIDE, crackling, head thrown back to the sky
	Storm = function(t)
		local w, s = windup(t, 0.3), slam(t)
		local crack = (math.sin(t * 37) * math.sin(t * 23)) * SR(10)
		return {
			ArmN = CFrame.Angles(SR(-40) * w + crack, 0, SR(-85) * w + SR(60) * s),
			ArmP = CFrame.Angles(SR(-40) * w - crack, 0, SR(85) * w - SR(60) * s),
			Head = CFrame.Angles(SR(-30) * w + SR(25) * s, SR(8) * math.sin(t * 5), 0),
		}
	end,
	-- void horror: tentacles unfurl wide and writhe faster and faster... then SNAP in
	Cosmic = function(t)
		local w, s = windup(t, 0), slam(t)
		local wr = math.sin(t * (4 + t * 5))
		return {
			TentN = CFrame.Angles(SR(15) * wr, 0, SR(-60) * w + SR(20) * wr + SR(75) * s),
			TentP = CFrame.Angles(-SR(15) * wr, 0, SR(60) * w - SR(20) * wr - SR(75) * s),
		}
	end,
	-- venom serpent: hypnotic sway, tail rattling... then the head STRIKES forward
	Jungle = function(t)
		local w, s = windup(t, 1.6), slam(t)
		local sway = t < 1.6 and math.sin(t * 4) or 0
		return {
			Head = CFrame.Angles(SR(-25) * w + SR(55) * s, SR(35) * sway, SR(10) * sway),
			Tail = CFrame.Angles(SR(-25), SR(12) * math.sin(t * 40), 0),
		}
	end,
	-- kraken: tentacles rise up high like a wave, arms beckoning you in
	Abyss = function(t)
		local w, s = windup(t, 0.4), slam(t)
		local wave = math.sin(t * 3)
		return {
			TentN = CFrame.Angles(SR(-45) * w + SR(10) * wave + SR(55) * s, 0, SR(-25) * w),
			TentP = CFrame.Angles(SR(-45) * w - SR(10) * wave + SR(55) * s, 0, SR(25) * w),
			ArmN = CFrame.Angles(SR(-60) + SR(40) * math.sin(t * 6), 0, SR(-20)),
			ArmP = CFrame.Angles(SR(-60) + SR(40) * math.sin(t * 6 + 1.5), 0, SR(20)),
		}
	end,
	-- gingerbread: a silly kick-dance, arms flailing up and down
	Candy = function(t)
		local k = math.sin(t * 10)
		local s = slam(t)
		return {
			LegN = CFrame.Angles(SR(-45) * math.max(0, k), 0, 0),
			LegP = CFrame.Angles(SR(-45) * math.max(0, -k), 0, 0),
			ArmN = CFrame.Angles(SR(-120) * (0.5 + 0.5 * math.sin(t * 12)), 0, SR(-30)),
			ArmP = CFrame.Angles(SR(-120) * (0.5 - 0.5 * math.sin(t * 12)), 0, SR(30)),
			Head = CFrame.Angles(SR(10) * s, 0, SR(15) * math.sin(t * 10)),
		}
	end,
	-- crystal golem: arms rise SLOWLY overhead while it hums, head tilted up... SMASH
	Crystal = function(t)
		local w, s = windup(t, 0), slam(t)
		local buzz = math.sin(t * 70) * SR(2)
		return {
			ArmN = CFrame.Angles(SR(-175) * w + SR(110) * s + buzz, 0, SR(-10)),
			ArmP = CFrame.Angles(SR(-175) * w + SR(110) * s - buzz, 0, SR(10)),
			Head = CFrame.Angles(SR(-25) * w + SR(30) * s + buzz, 0, 0),
			LegN = CFrame.Angles(buzz, 0, 0),
			LegP = CFrame.Angles(-buzz, 0, 0),
		}
	end,
	-- mutant: twitchy, jerky spasms - every limb on its own broken beat
	Wasteland = function(t)
		local function jerk(seed)
			return math.sin(math.floor(t * 9 + seed) * 12.9898) -- (steps, not smooth: a twitch)
		end
		local s = slam(t)
		return {
			ArmN = CFrame.Angles(SR(-60) + SR(50) * jerk(1), SR(20) * jerk(2), SR(-20)),
			ArmP = CFrame.Angles(SR(-30) + SR(60) * jerk(3), SR(20) * jerk(4), SR(20)),
			Head = CFrame.Angles(SR(20) * jerk(5) + SR(20) * s, SR(35) * jerk(6), SR(20) * jerk(7)),
			LegN = CFrame.Angles(SR(-15) * math.max(0, jerk(8)), 0, 0),
			LegP = CFrame.Angles(SR(-15) * math.max(0, jerk(9)), 0, 0),
		}
	end,
	-- reaper: arms spread like casting a spell, the scythe arm raised high overhead... SWING
	Shadow = function(t)
		local w, s = windup(t, 0.2), slam(t)
		return {
			ArmN = CFrame.Angles(SR(-160) * w + SR(150) * s, 0, SR(-20) * w),
			ArmP = CFrame.Angles(SR(-70) * w, 0, SR(70) * w + SR(5) * math.sin(t * 6)),
			Head = CFrame.Angles(SR(25) * (1 - w) - SR(20) * w + SR(15) * s, 0, 0),
		}
	end,
}

local MOTION = {
	-- scorpion: rears up, tail whipping faster and faster, then STABS forward as the sand bursts out
	Desert = function(t)
		if t < 1.6 then
			local k = ease(t / 0.6)
			local whip = math.sin(t * (10 + t * 10)) * 0.14 * k
			return 0.8 * k, 1 + 0.05 * k, 1, CFrame.Angles(-0.35 * k, whip, whip * 0.5)
		elseif t < RELEASE_AT then
			local k = (t - 1.6) / (RELEASE_AT - 1.6)
			return 0.8 + k * 0.6, 1.08, 0.96, CFrame.Angles(-0.35 - 0.15 * k + math.sin(t * 60) * 0.03, 0, 0)
		end
		local k = math.min(1, (t - RELEASE_AT) / 0.35)
		return 0, 1 - 0.25 * (1 - k), 1 + 0.15 * (1 - k), CFrame.Angles(0.3 * (1 - k), 0, 0)
	end,
	-- yeti: pounds its chest left-right, rears up tall, then SLAMS down with both fists
	Frozen = function(t)
		if t < 1.5 then
			local beat = math.abs(math.sin(t * 9))
			return beat * 0.7, 1 + 0.05 * math.sin(t * 18), 1, CFrame.Angles(0, 0, math.sin(t * 9) * 0.1)
		elseif t < RELEASE_AT then
			local k = ease((t - 1.5) / (RELEASE_AT - 1.5))
			return 2.6 * k, 1 + 0.2 * k, 1 - 0.08 * k, CFrame.Angles(-0.15 * k, 0, 0)
		end
		local k = math.min(1, (t - RELEASE_AT) / 0.4)
		return 0, 1 - 0.35 * (1 - k), 1 + 0.25 * (1 - k), CFrame.identity
	end,
	-- fire komodo: crouches and lashes side to side, then rears its head up SHAKING like an eruption
	Volcano = function(t)
		if t < 1.0 then
			local k = ease(t / 0.4)
			return 0, 1 - 0.15 * k, 1 + 0.05 * k, CFrame.Angles(0, math.sin(t * 7) * 0.18 * k, 0)
		elseif t < RELEASE_AT then
			local k = ease((t - 1.0) / (RELEASE_AT - 1.0))
			local quake = math.sin(t * 55) * 0.05 * k
			return 1.4 * k, 1 + 0.1 * k, 1, CFrame.Angles(-0.45 * k + quake, quake, quake)
		end
		local k = math.min(1, (t - RELEASE_AT) / 0.35)
		return 0, 1 - 0.2 * (1 - k), 1 + 0.12 * (1 - k), CFrame.Angles(0.15 * (1 - k), 0, 0)
	end,
	-- thundercloud: churns and SWELLS bigger, crackling as it rises, then bursts
	Storm = function(t)
		if t < RELEASE_AT then
			local k = ease(t / RELEASE_AT)
			local crackle = (math.random() - 0.5) * 0.12 * k
			return 3 * k + crackle * 4,
				1 + 0.3 * k,
				1 + 0.35 * k + crackle,
				CFrame.Angles(0, t * 1.5, math.sin(t * 6) * 0.06)
		end
		local k = math.min(1, (t - RELEASE_AT) / 0.4)
		return 3 * (1 - k), 1.3 - 0.45 * math.sin(k * math.pi) - 0.3 * k, 1.35 - 0.35 * k, CFrame.identity
	end,
	-- void horror: spins and is sucked in on itself like a black hole, rising... then BLASTS back out
	Cosmic = function(t)
		if t < RELEASE_AT then
			local k = ease(t / RELEASE_AT)
			return 4 * k, 1 - 0.4 * k, 1 - 0.4 * k, CFrame.Angles(0, k * k * math.pi * 4, math.sin(t * 3) * 0.1)
		end
		local k = math.min(1, (t - RELEASE_AT) / 0.4)
		local burst = math.sin(k * math.pi) * 0.35
		return 4 * (1 - k), 0.6 + 0.4 * k + burst, 0.6 + 0.4 * k + burst, CFrame.identity
	end,
	-- venom serpent: coils down tight, sways hypnotically side to side, then STRIKES at you, fangs first
	Jungle = function(t)
		if t < 1.4 then
			local k = ease(t / 0.4)
			return 0, 1 - 0.25 * k, 1 + 0.1 * k, CFrame.Angles(0, math.sin(t * 5) * 0.5 * k, math.sin(t * 5) * 0.12 * k)
		elseif t < RELEASE_AT then
			local k = ease((t - 1.4) / (RELEASE_AT - 1.4))
			return 2.5 * k, 1 + 0.35 * k, 0.95, CFrame.Angles(-0.4 * k, 0, 0)
		end
		local k = math.min(1, (t - RELEASE_AT) / 0.3)
		return 2.5 * (1 - k), 1.35 - 0.35 * k, 0.95 + 0.05 * k, CFrame.Angles(-0.4 + 0.9 * math.sin(k * math.pi), 0, 0)
	end,
	-- kraken: sinks down into the deep, tentacles churning... then RISES out like a tidal wave
	Abyss = function(t)
		if t < 1.3 then
			local k = ease(t / 1.3)
			return -3 * k, 1 - 0.2 * k, 1 + 0.15 * k, CFrame.Angles(0, t * 2, math.sin(t * 8) * 0.06)
		elseif t < RELEASE_AT then
			local k = ease((t - 1.3) / (RELEASE_AT - 1.3))
			return -3 + 9 * k, 0.8 + 0.5 * k, 1.15 - 0.15 * k, CFrame.Angles(-0.25 * k, 0, 0)
		end
		local k = math.min(1, (t - RELEASE_AT) / 0.4)
		return 6 * (1 - k), 1.3 - 0.3 * k, 1, CFrame.Angles(-0.25 + 0.45 * math.sin(k * math.pi), 0, 0)
	end,
	-- gingerbread titan: angry hops on the spot, faster and faster, then a huge BELLY-FLOP
	Candy = function(t)
		if t < 1.6 then
			local hop = math.abs(math.sin(t * (6 + t * 4)))
			return hop * 2.5, 1 + hop * 0.1, 1 - hop * 0.05, CFrame.Angles(0, 0, math.sin(t * 10) * 0.1)
		elseif t < RELEASE_AT then
			local k = (t - 1.6) / (RELEASE_AT - 1.6)
			return 7 * math.sin(k * math.pi * 0.9), 1.1, 0.95, CFrame.Angles(0.5 * k, 0, 0)
		end
		local k = math.min(1, (t - RELEASE_AT) / 0.4)
		return 0, 0.7 + 0.3 * k, 1.25 - 0.25 * k, CFrame.Angles(0.9 * (1 - k), 0, 0)
	end,
	-- crystal golem: its crystals hum and it shivers, glowing... then it RAISES both fists and smashes
	Crystal = function(t)
		if t < 1.5 then
			local k = ease(t / 0.3)
			local buzz = math.sin(t * 70) * 0.04 * k
			return 0.5 * k, 1 + buzz, 1 - buzz, CFrame.Angles(buzz, 0, buzz)
		elseif t < RELEASE_AT then
			local k = ease((t - 1.5) / (RELEASE_AT - 1.5))
			return 3 * k, 1 + 0.2 * k, 1, CFrame.Angles(-0.3 * k, 0, 0)
		end
		local k = math.min(1, (t - RELEASE_AT) / 0.35)
		return 3 * (1 - k),
			1.2 - 0.45 * math.sin(k * math.pi),
			1 + 0.2 * math.sin(k * math.pi),
			CFrame.Angles(-0.3 + 0.6 * math.sin(k * math.pi), 0, 0)
	end,
	-- mutant beast: twitches and convulses as it MUTATES (swelling lopsided), then ROARS forward
	Wasteland = function(t)
		if t < RELEASE_AT then
			local k = ease(t / RELEASE_AT)
			local tw = math.noise(t * 6, 3) * 0.25 * (0.3 + k)
			return math.abs(math.noise(t * 4, 9)) * 2,
				1 + 0.25 * k + tw * 0.4,
				1 + 0.2 * k - tw * 0.3,
				CFrame.Angles(tw, tw * 0.6, -tw)
		end
		local k = math.min(1, (t - RELEASE_AT) / 0.4)
		return 0, 1.25 - 0.25 * k, 1.2 - 0.2 * k, CFrame.Angles(0.35 * math.sin(k * math.pi), 0, 0)
	end,
	-- shadow king: rises slowly into the sky, arms out, the whole world darkening... then STAMPS down
	Shadow = function(t)
		if t < RELEASE_AT - 0.25 then
			local k = ease(t / (RELEASE_AT - 0.25))
			return 8 * k, 1 + 0.08 * k, 1 + 0.06 * k, CFrame.Angles(-0.15 * k, 0, math.sin(t * 2) * 0.04)
		elseif t < RELEASE_AT then
			local k = (t - (RELEASE_AT - 0.25)) / 0.25
			return 8 * (1 - k * k), 1.08, 1.06, CFrame.Angles(-0.15 + 0.3 * k, 0, 0)
		end
		local k = math.min(1, (t - RELEASE_AT) / 0.4)
		return 0, 1 - 0.15 * math.sin(k * math.pi), 1 + 0.1 * math.sin(k * math.pi), CFrame.Angles(0.15 * (1 - k), 0, 0)
	end,
}
local ATTACK_EVERY = { Boulder = 3.4, Tornado = 6.5, Icicles = 1.7, Meteor = 1.9, Lightning = 1.7, BlackHole = 7.5 }
local SUMMON_SOUND = {
	Meadow = "BeeSwarm",
	Desert = "Wind",
	Frozen = "Wind",
	Volcano = "Explosion",
	Storm = "Thunder",
	Cosmic = "Void",
	Jungle = "Wind",
	Abyss = "Void",
	Candy = "Crumble",
	Crystal = "EggCrack",
	Wasteland = "Explosion",
	Shadow = "Void",
}

-- spinning disaster parts: axis + speed (radians / second)
local SPIN = {
	Meadow = { "Y", 2.6 }, -- (the bee swarm: the workers orbit the queen)
	Desert = { "Y", 7 },
	Frozen = { "Y", 1.6 },
	Volcano = { "Y", 2.5 }, -- (the Living Meteor: rocks + embers orbiting it)
	Storm = { "Y", 2.4 }, -- (the Thunderhead: its ring of little storm clouds orbits it)
	Cosmic = { "Y", 2.2 },
	Jungle = { "Y", 3 },
	Abyss = { "Y", 4.5 },
	Candy = { "X", 4 },
	Crystal = { "Y", 3.5 },
	Wasteland = { "Y", 5 },
	Shadow = { "Y", 1.8 },
}
-- disasters that fly: how high they hover
local FLOAT = { Frozen = 4, Volcano = 5, Cosmic = 3, Abyss = 2, Crystal = 2, Shadow = 4 }
-- guardians that float while asleep (the storm cloud and the alien)
local G_FLOAT = { Storm = 3, Cosmic = 1, Abyss = 1, Shadow = 2 }

-- how each DISASTER moves while chasing. Returns: lift, squash Y, squash XZ, extra rotation, speed multiplier, landed (thud)
local STYLE = {}

-- MEADOW bee swarm: hovers along buzzing (a fast jitter + a slow bob), nose down, and every few seconds lunges
function STYLE.Meadow(e, t)
	e.CurP = 0
	local lunge = (t % 4) > 3.3
	return 1.5 + math.sin(t * 2.4) * 1.2 + math.sin(t * 31) * 0.12,
		1 + math.sin(t * 9) * 0.03,
		1,
		CFrame.Angles(-0.12 + (lunge and -0.15 or 0), math.sin(t * 1.3) * 0.08, math.sin(t * 2.1) * 0.1),
		lunge and 1.6 or 1,
		false
end

-- DESERT sand tornado: a spinning twister that sways and suddenly lurches at you
function STYLE.Desert(e, t)
	e.CurP = 0
	local surge = (t % 4) > 3.2
	return math.abs(math.sin(t * 5)) * 0.4,
		1 + math.sin(t * 6) * 0.04,
		1 - math.sin(t * 6) * 0.03,
		CFrame.Angles(-0.14 + math.sin(t * 2.3) * 0.06, 0, math.sin(t * 3.1) * 0.1),
		surge and 1.7 or 1,
		false
end

-- FROZEN blizzard: drifts through the air, puffing up as it blows
function STYLE.Frozen(e, t)
	e.CurP = 0
	local s = math.sin(t * 3) * 0.07
	return FLOAT.Frozen + math.sin(t * 2) * 1.2,
		1 + s,
		1 - s * 0.5,
		CFrame.Angles(-0.18, 0, math.sin(t * 1.7) * 0.12),
		1,
		false
end

-- VOLCANO meteor: flies at you nose-down and dive-bombs every few seconds
function STYLE.Volcano(e, t)
	e.CurP = 0
	local p = t % 3.5
	local dive = p > 2.8 and math.sin((p - 2.8) / 0.7 * math.pi) or 0
	return FLOAT.Volcano + math.sin(t * 3) * 0.8 - dive * 4.5,
		1,
		1,
		CFrame.Angles(-0.3 - dive * 0.4, 0, math.sin(t * 2.5) * 0.08),
		1 + dive * 0.8,
		false
end

-- STORM tornado: whirls, wobbles and leans into the chase
function STYLE.Storm(e, t)
	e.CurP = 0
	return math.abs(math.sin(t * 4)) * 0.3,
		1 + math.sin(t * 7) * 0.03,
		1,
		CFrame.Angles(-0.16 + math.sin(t * 1.9) * 0.07, 0, math.sin(t * 2.7) * 0.12),
		(t % 5 > 4.1) and 1.6 or 1,
		false
end

-- COSMIC black hole: hovers and pulses, swallowing the light around it
function STYLE.Cosmic(e, t)
	e.CurP = 0
	local j = math.sin(t * 5) * 0.08
	return FLOAT.Cosmic + math.sin(t * 2.5) * 0.9, 1 + j, 1 + j, CFrame.Angles(0, 0, math.sin(t * 1.3) * 0.15), 1, false
end

-- JUNGLE spore beast: slithers at you in an S, rearing up to strike every few seconds
function STYLE.Jungle(e, t)
	e.CurP = 0
	local p = t % 3
	local strike = p > 2.4 and math.sin((p - 2.4) / 0.6 * math.pi) or 0
	return strike * 2,
		1 + strike * 0.15,
		1,
		CFrame.Angles(-strike * 0.3, math.sin(t * 3) * 0.3, math.sin(t * 3) * 0.08),
		1 + strike * 0.7,
		false
end

-- ABYSS tsunami: surges in swells, rising and crashing as it rolls forward
function STYLE.Abyss(e, t)
	e.CurP = 0
	local sw = math.sin(t * 2.4)
	return FLOAT.Abyss + sw * 1.5,
		1 + sw * 0.08,
		1 - sw * 0.04,
		CFrame.Angles(-0.1 + sw * 0.1, 0, 0),
		1 + math.max(0, sw) * 0.5,
		false
end

-- CANDY sugar storm: a giant gumball rolls and bounces after you
function STYLE.Candy(e, t)
	local p = (t * 2.6) % 1
	e.CurP = p
	return math.sin(p * math.pi) * 1.4, p < 0.1 and 0.85 or 1, p < 0.1 and 1.1 or 1, CFrame.identity, 1, p < e.LastP
end

-- CRYSTAL quake: a hovering crystal cluster that hums and jerks forward in bursts
function STYLE.Crystal(e, t)
	e.CurP = 0
	local p = t % 2.5
	local dash = p > 2 and math.sin((p - 2) / 0.5 * math.pi) or 0
	return FLOAT.Crystal + math.sin(t * 4) * 0.6, 1, 1, CFrame.Angles(0, 0, math.sin(t * 9) * 0.04), 1 + dash, false
end

-- WASTELAND meltdown: a lurching mutant blob, twitching and surging
function STYLE.Wasteland(e, t)
	e.CurP = 0
	local tw = (math.noise(t * 3, 1) or 0) * 0.15
	return math.abs(math.sin(t * 3)) * 0.8,
		1 + tw,
		1 - tw * 0.5,
		CFrame.Angles(tw, 0, tw),
		(t % 4 > 3.3) and 1.7 or 1,
		false
end

-- SHADOW eclipse: floats silently, cloak rippling, then swoops
function STYLE.Shadow(e, t)
	e.CurP = 0
	local p = t % 4
	local swoop = p > 3.2 and math.sin((p - 3.2) / 0.8 * math.pi) or 0
	return FLOAT.Shadow + math.sin(t * 1.6) * 1.2 - swoop * 2.5,
		1 + math.sin(t * 2) * 0.05,
		1,
		CFrame.Angles(-0.15 - swoop * 0.3, 0, math.sin(t * 1.3) * 0.08),
		1 + swoop * 0.8,
		false
end

-- a sleeping guardian breathes slowly
local function sleepStyle(g, t)
	local b = math.sin(t * 1.6)
	local f = G_FLOAT[g.Key]
	return f and (f + math.sin(t * 1.2) * 0.5) or 0, 1 + b * 0.035, 1 - b * 0.015, CFrame.identity
end

return function(Ctx)
	local API = {}
	local FxEvent, Hazards = Ctx.FxEvent, Ctx.Hazards
	local G, D = {}, {} -- [stageKey] = guardian / its disaster
	local assets = ReplicatedStorage:WaitForChild("V17Assets")
	local gTemplates = assets:WaitForChild("Guardians")
	local dTemplates = assets:FindFirstChild("Disasters")
	local SHMeshes = require(ReplicatedStorage:WaitForChild("SHMeshes"))
	-- NEW DISASTERS made with tools/claude_design (baked meshes, built here at start - nothing in the place file):
	-- they replace that stage's old template. Meadow = the BEE SWARM (owner: "giant bee swarm" - its ring of workers
	-- is the Spin part, orbiting the queen). Pieces: design size + centre (studs, front -Z in design).
	local NEW_DISASTERS = {
		Meadow = { -- the BEE SWARM: the smug QUEEN BEE (her wings buzz: WingN / WingP) + her ring of workers orbiting her (Spin)
			Height = 14.974,
			Radius = 8,
			Parts = {
				{
					Name = "Body",
					Mesh = "rbxassetid://73328091147388",
					Tex = "rbxassetid://136574615225951",
					Size = Vector3.new(7.266, 9.527, 17.984),
					Centre = Vector3.new(0, 10.163, 2.019),
				},
				{
					Name = "BodyGlow",
					Mesh = "rbxassetid://82304646713697",
					Tex = "rbxassetid://137410239667923",
					Size = Vector3.new(6.58, 7.51, 18.56),
					Centre = Vector3.new(0, 10.635, 1.94),
					Glow = true,
				},
				{
					Name = "WingL",
					Mesh = "rbxassetid://81167562313947",
					Tex = "rbxassetid://127478960508055",
					Size = Vector3.new(5.797, 2.611, 5.152),
					Centre = Vector3.new(-4.583, 12.957, 0.97),
					Limb = "WingN",
					Joint = Vector3.new(-2.683, -1.357, 1.37),
				},
				{
					Name = "WingR",
					Mesh = "rbxassetid://111395045735106",
					Tex = "rbxassetid://133133648551276",
					Size = Vector3.new(5.797, 2.611, 5.152),
					Centre = Vector3.new(4.583, 12.957, 0.97),
					Limb = "WingP",
					Joint = Vector3.new(2.683, -1.357, 1.37),
				},
				{
					Name = "Spin",
					Mesh = "rbxassetid://70774517931673",
					Tex = "rbxassetid://96754081410509",
					Size = Vector3.new(32.41, 7.224, 32.794),
					Centre = Vector3.new(-0.192, 9.001, 0.384),
				},
				{
					Name = "SpinGlow",
					Mesh = "rbxassetid://87720453479350",
					Tex = "rbxassetid://135874607320544",
					Size = Vector3.new(29.013, 6.066, 29.156),
					Centre = Vector3.new(-0.071, 9.807, 0.143),
					Glow = true,
				},
			},
		},
		Desert = { -- the SAND TORNADO (owner: "its a tornado"): a twisting sand funnel with a crazed face, its swirl of sand bands + junk whirling round it (Spin)
			Height = 19.1,
			Radius = 8,
			Parts = {
				{
					Name = "Body",
					Mesh = "rbxassetid://101571864830292",
					Tex = "rbxassetid://85524897005003",
					Size = Vector3.new(14.427, 19.1, 14.043),
					Centre = Vector3.new(-0.719, 9.55, 0),
				},
				{
					Name = "Spin",
					Mesh = "rbxassetid://108041983520979",
					Tex = "rbxassetid://127916125674502",
					Size = Vector3.new(20.831, 17.18, 17.433),
					Centre = Vector3.new(-0.707, 9.69, 0.545),
				},
				{
					Name = "SpinGlow",
					Mesh = "rbxassetid://103474391985763",
					Tex = "rbxassetid://130797915571903",
					Size = Vector3.new(13.703, 14.9, 15.987),
					Centre = Vector3.new(1.166, 9.2, 1.131),
					Glow = true,
				},
			},
		},
		Frozen = { -- the BLIZZARD SPIRIT: an eerie hooded wraith of ice + snow, its storm of clouds, shards, snowballs + snowflakes whirling round it (Spin)
			Height = 24.345,
			Radius = 8,
			Parts = {
				{
					Name = "Body",
					Mesh = "rbxassetid://90235174675569",
					Tex = "rbxassetid://83391440667690",
					Size = Vector3.new(14.977, 20.8, 13.259),
					Centre = Vector3.new(0, 13.9, -1.112),
				},
				{
					Name = "BodyGlow",
					Mesh = "rbxassetid://130416499540475",
					Tex = "rbxassetid://79347521416634",
					Size = Vector3.new(2.7, 7.72, 2.35),
					Centre = Vector3.new(0, 15.59, -3.675),
					Glow = true,
				},
				{
					Name = "Spin",
					Mesh = "rbxassetid://91272407701870",
					Tex = "rbxassetid://118009589985019",
					Size = Vector3.new(22.385, 11.463, 23.406),
					Centre = Vector3.new(-0.082, 10.468, -0.078),
				},
				{
					Name = "SpinGlow",
					Mesh = "rbxassetid://133678410244178",
					Tex = "rbxassetid://103182646830584",
					Size = Vector3.new(19.101, 8, 18.281),
					Centre = Vector3.new(0, 8.5, 0),
					Glow = true,
				},
			},
		},
		Volcano = { -- the LIVING METEOR (renamed - it is a meteor): a raging basalt boulder with lava cracks, horns + a tail of fire, molten rocks + embers orbiting it (Spin)
			Height = 19.855,
			Radius = 8,
			Parts = {
				{
					Name = "Body",
					Mesh = "rbxassetid://95437610212035",
					Tex = "rbxassetid://131268022371099",
					Size = Vector3.new(17.6, 13.19, 11.385),
					Centre = Vector3.new(0, 10.422, -0.107),
				},
				{
					Name = "BodyGlow",
					Mesh = "rbxassetid://109525624225491",
					Tex = "rbxassetid://113000141917759",
					Size = Vector3.new(11.24, 15.079, 18.825),
					Centre = Vector3.new(-0.022, 11.805, 4.013),
					Glow = true,
				},
				{
					Name = "Spin",
					Mesh = "rbxassetid://95145490611024",
					Tex = "rbxassetid://89825267590120",
					Size = Vector3.new(17.942, 7.446, 18.193),
					Centre = Vector3.new(0, 9, 0),
				},
				{
					Name = "SpinGlow",
					Mesh = "rbxassetid://127280923788581",
					Tex = "rbxassetid://125721567337168",
					Size = Vector3.new(16.941, 10.56, 17.449),
					Centre = Vector3.new(0, 9, -0.086),
					Glow = true,
				},
			},
		},
		Storm = { -- the THUNDERHEAD: a living storm cloud with an anvil top + a cackling maniac face, bolts hanging out of its belly, its ring of little storm clouds orbiting it (Spin)
			Height = 19.8,
			Radius = 8,
			Parts = {
				{
					Name = "Body",
					Mesh = "rbxassetid://116058409295645",
					Tex = "rbxassetid://85624212910704",
					Size = Vector3.new(21.6, 13.2, 21.4),
					Centre = Vector3.new(0, 13.2, 0.4),
				},
				{
					Name = "BodyGlow",
					Mesh = "rbxassetid://96447741544609",
					Tex = "rbxassetid://112609747927411",
					Size = Vector3.new(12.629, 15.561, 12.825),
					Centre = Vector3.new(-0.185, 8.891, -0.915),
					Glow = true,
				},
				{
					Name = "Spin",
					Mesh = "rbxassetid://80879013381232",
					Tex = "rbxassetid://72348296325343",
					Size = Vector3.new(28.8, 4.7, 25.553),
					Centre = Vector3.new(0, 14.15, 0),
				},
				{
					Name = "SpinGlow",
					Mesh = "rbxassetid://110844705573630",
					Tex = "rbxassetid://107629488486361",
					Size = Vector3.new(26.88, 10.285, 22.531),
					Centre = Vector3.new(0, 12.107, 0),
					Glow = true,
				},
			},
		},
		Cosmic = { -- THE DEVOURER: a living black hole with a greedy, hungry face + a blazing accretion disk, debris being sucked in round it (Spin)
			Height = 19.006,
			Radius = 8,
			Parts = {
				{
					Name = "Body",
					Mesh = "rbxassetid://78256728601368",
					Tex = "rbxassetid://101656182003375",
					Size = Vector3.new(10.8, 10.8, 11.966),
					Centre = Vector3.new(0, 12, -0.583),
				},
				{
					Name = "BodyGlow",
					Mesh = "rbxassetid://73352140726569",
					Tex = "rbxassetid://91327089411762",
					Size = Vector3.new(21.295, 12.373, 17.331),
					Centre = Vector3.new(0, 12, 0),
					Glow = true,
				},
				{
					Name = "Spin",
					Mesh = "rbxassetid://79307011318745",
					Tex = "rbxassetid://127268650739252",
					Size = Vector3.new(27.681, 6.801, 22.679),
					Centre = Vector3.new(-0.075, 12.157, -0.16),
				},
				{
					Name = "SpinGlow",
					Mesh = "rbxassetid://94514241430745",
					Tex = "rbxassetid://83739443924356",
					Size = Vector3.new(27.578, 5.055, 26.546),
					Centre = Vector3.new(0.152, 12, -0.897),
					Glow = true,
				},
			},
		},
		Jungle = { -- the TOXIC FLYTRAP (it was ACID RAIN - renamed, a creature): an uprooted giant carnivorous plant, gaping jaws + derpy googly eyes, flies buzzing round it (Spin)
			Height = 18.428,
			Radius = 8,
			Parts = {
				{
					Name = "Body",
					Mesh = "rbxassetid://140407695765635",
					Tex = "rbxassetid://80323436661205",
					Size = Vector3.new(13.8, 18.324, 13.163),
					Centre = Vector3.new(0, 9.266, -0.531),
				},
				{
					Name = "BodyGlow",
					Mesh = "rbxassetid://128771614367413",
					Tex = "rbxassetid://103124336541094",
					Size = Vector3.new(12.1, 4.82, 6.58),
					Centre = Vector3.new(0, 10.79, -3.59),
					Glow = true,
				},
				{
					Name = "Spin",
					Mesh = "rbxassetid://136667403294500",
					Tex = "rbxassetid://81281702874974",
					Size = Vector3.new(20.568, 5.214, 20.2),
					Centre = Vector3.new(0, 9.057, 0),
				},
				{
					Name = "SpinGlow",
					Mesh = "rbxassetid://117331064233752",
					Tex = "rbxassetid://88514911525564",
					Size = Vector3.new(17.666, 8.6, 17.666),
					Centre = Vector3.new(0, 10, 0),
					Glow = true,
				},
			},
		},
		Abyss = { -- the LIVING TSUNAMI: a breaking wave with a wild, joyful face riding its own curl, fish + a shark in it, bubbles + fish swirling round it (Spin)
			Height = 19.9,
			Radius = 8,
			Parts = {
				{
					Name = "Body",
					Mesh = "rbxassetid://136102410549401",
					Tex = "rbxassetid://91675633346643",
					Size = Vector3.new(18.78, 18.6, 15.685),
					Centre = Vector3.new(-0.01, 8.8, -0.658),
				},
				{
					Name = "BodyGlow",
					Mesh = "rbxassetid://126282394792453",
					Tex = "rbxassetid://127505356673680",
					Size = Vector3.new(13.979, 17.16, 4.891),
					Centre = Vector3.new(0.011, 11.32, -4.054),
					Glow = true,
				},
				{
					Name = "Spin",
					Mesh = "rbxassetid://89698454445498",
					Tex = "rbxassetid://119039419859539",
					Size = Vector3.new(18.663, 7, 16.963),
					Centre = Vector3.new(0.3, 9, 0.05),
				},
				{
					Name = "SpinGlow",
					Mesh = "rbxassetid://125122646899852",
					Tex = "rbxassetid://122999861919383",
					Size = Vector3.new(24.7, 11.5, 24.2),
					Centre = Vector3.new(0.25, 8.5, 0),
					Glow = true,
				},
			},
		},
		Candy = { -- the GUMBALL GOBBLER (it was SUGAR STORM - renamed, a creature): a living gumball machine with a gumball-packed head, boggling eyes + a gumball-tooth grin, sweets orbiting it (Spin)
			Height = 18.2,
			Radius = 8,
			Parts = {
				{
					Name = "Body",
					Mesh = "rbxassetid://100990258666127",
					Tex = "rbxassetid://131769787794047",
					Size = Vector3.new(9.55, 18.2, 9.2),
					Centre = Vector3.new(0.175, 9.1, 0),
				},
				{
					Name = "BodyGlow",
					Mesh = "rbxassetid://128351553760903",
					Tex = "rbxassetid://134996809182879",
					Size = Vector3.new(2.66, 0.36, 0.36),
					Centre = Vector3.new(0, 13.75, -3.62),
					Glow = true,
				},
				{
					Name = "Spin",
					Mesh = "rbxassetid://133962774241496",
					Tex = "rbxassetid://98484270400314",
					Size = Vector3.new(23.9, 11.9, 22.4),
					Centre = Vector3.new(0, 8.5, 0),
				},
			},
		},
		Crystal = { -- the LIVING GEODE (it was CRYSTAL QUAKE - renamed, a creature): a rolling geode cracked open, a crystal cave inside + a nervous face, crystal shards orbiting it (Spin)
			Height = 16.956,
			Radius = 8,
			Parts = {
				{
					Name = "Body",
					Mesh = "rbxassetid://123956265674675",
					Tex = "rbxassetid://93310108444881",
					Size = Vector3.new(15.509, 15.734, 15.058),
					Centre = Vector3.new(0.025, 8, 0.359),
				},
				{
					Name = "BodyGlow",
					Mesh = "rbxassetid://130833168581792",
					Tex = "rbxassetid://127172902257537",
					Size = Vector3.new(14.886, 15.499, 15.618),
					Centre = Vector3.new(0.539, 8.975, 0.579),
					Glow = true,
				},
				{
					Name = "SpinGlow",
					Mesh = "rbxassetid://94565125614759",
					Tex = "rbxassetid://81915215984390",
					Size = Vector3.new(22.226, 10.3, 22.956),
					Centre = Vector3.new(0.346, 8, 0.174),
					Glow = true,
				},
			},
		},
		Wasteland = { -- the SLUDGE MONSTER (it was MELTDOWN - renamed, a creature): a towering heap of toxic goo full of junk, five goggling eyes + a drooling mouth, goo + junk orbiting it (Spin)
			Height = 16.492,
			Radius = 8,
			Parts = {
				{
					Name = "Body",
					Mesh = "rbxassetid://131731220156159",
					Tex = "rbxassetid://82388241483534",
					Size = Vector3.new(17.6, 17.024, 17.6),
					Centre = Vector3.new(0, 7.912, 0),
				},
				{
					Name = "BodyGlow",
					Mesh = "rbxassetid://132006999298329",
					Tex = "rbxassetid://77027946575161",
					Size = Vector3.new(12.25, 12.3, 9.913),
					Centre = Vector3.new(0.225, 8.3, -1.057),
					Glow = true,
				},
				{
					Name = "Spin",
					Mesh = "rbxassetid://72530041859033",
					Tex = "rbxassetid://85043195382345",
					Size = Vector3.new(23.571, 8.395, 23.493),
					Centre = Vector3.new(-0.215, 7.384, 0.088),
				},
				{
					Name = "SpinGlow",
					Mesh = "rbxassetid://127391873105818",
					Tex = "rbxassetid://136751438925780",
					Size = Vector3.new(17.577, 12.8, 17.577),
					Centre = Vector3.new(0, 8.1, 0),
					Glow = true,
				},
			},
		},
		Shadow = { -- the REAPER (the old Eclipse reaper rebuilt, same size - owner: "same size same everything make it 10000x cooler"): hooded skeleton, glowing pink eyes + soul-fire, open ribcage + violet heart, a SCYTHE it swings when it slaps you (Scythe limb), jagged wings, orbs + skulls + ghost hands orbiting (Spin)
			Height = 59.962,
			Radius = 8,
			Parts = {
				{
					Name = "Body",
					Mesh = "rbxassetid://105003868097046",
					Tex = "rbxassetid://110215651684531",
					Size = Vector3.new(29.328, 46.454, 18.794),
					Centre = Vector3.new(0, 20.687, 0.587),
				},
				{
					Name = "BodyGlow",
					Mesh = "rbxassetid://111485683242790",
					Tex = "rbxassetid://133738137945258",
					Size = Vector3.new(31.399, 42.201, 18.753),
					Centre = Vector3.new(0, 22.682, 1.303),
					Glow = true,
				},
				{
					Name = "Scythe",
					Mesh = "rbxassetid://111431395235634",
					Tex = "rbxassetid://102526561260367",
					Size = Vector3.new(10.03, 55.066, 2.183),
					Centre = Vector3.new(4.981, 32.429, -6.191),
					Limb = "Scythe",
					Joint = Vector3.new(-3.995, -6.725, -0.071),
				},
				{
					Name = "ScytheGlow",
					Mesh = "rbxassetid://133100926712820",
					Tex = "rbxassetid://103755901103514",
					Size = Vector3.new(7.713, 15.268, 0.857),
					Centre = Vector3.new(4.007, 52.145, -6.12),
					Glow = true,
					Limb = "Scythe",
					Joint = Vector3.new(-4.969, -26.441, 0),
				},
				{
					Name = "Spin",
					Mesh = "rbxassetid://100131398176500",
					Tex = "rbxassetid://98449253060524",
					Size = Vector3.new(35.546, 9.996, 36.949),
					Centre = Vector3.new(-1.6, 18.36, 0.161),
				},
				{
					Name = "SpinGlow",
					Mesh = "rbxassetid://82554395134149",
					Tex = "rbxassetid://86230851353770",
					Size = Vector3.new(47.617, 20.094, 47.005),
					Centre = Vector3.new(0, 15.453, 0),
					Glow = true,
				},
			},
		},
	}
	if dTemplates then
		local AssetService = game:GetService("AssetService")
		for key, spec in pairs(NEW_DISASTERS) do
			local m = Instance.new("Model")
			m.Name = key
			local rootP = Instance.new("Part")
			rootP.Name = "Root"
			rootP.Size = Vector3.one
			rootP.Transparency = 1
			rootP.Anchored, rootP.CanCollide = true, false
			rootP.CFrame = CFrame.new()
			rootP.Parent = m
			m.PrimaryPart = rootP
			local left, okAll = #spec.Parts, true
			for _, ps in ipairs(spec.Parts) do
				task.spawn(function()
					local tmpl = SHMeshes.get("Dis_" .. key, ps.Name)
					local ok, mp = true, tmpl
					if not tmpl then
						ok, mp = pcall(function()
							return AssetService:CreateMeshPartAsync(Content.fromUri(ps.Mesh))
						end)
					end
					if ok and mp then
						mp.Name = ps.Name
						mp.TextureID = ps.Tex
						mp.Size = ps.Size
						mp.Color = Color3.new(1, 1, 1)
						mp.Material = ps.Glow and Enum.Material.Neon or Enum.Material.SmoothPlastic
						-- (the game's disasters face +Z: the design's -Z front, turned round - the meshes load turned half
						-- round already, so only each piece's spot is mirrored. Checked in game 2026-10-22: adding another
						-- half turn made the queen bee lead with her stinger)
						mp.CFrame = CFrame.new(-ps.Centre.X, ps.Centre.Y, -ps.Centre.Z)
						if ps.Name == "SpinGlow" then
							mp:SetAttribute("Spin", true)
						end
						if ps.Name == "Spin" or ps.Name == "SpinGlow" then
							mp:SetAttribute("SpinAxis", true)
						end
						if ps.Limb then -- (the queen's wings: they buzz - limbPose WingN / WingP)
							mp:SetAttribute("Limb", ps.Limb)
							mp:SetAttribute("Joint", ps.Joint)
						end
						if ps.Name == "Body" and key == "Meadow" then
							-- the swarm's own buzz, heard from where it is (only while it's out: offstage = silent)
							local buzz = Instance.new("Sound")
							buzz.Name = "Buzz"
							buzz.SoundId = "rbxassetid://9112883318"
							buzz.Volume = 0.8
							buzz.Looped = true
							buzz.RollOffMaxDistance = 140
							buzz.RollOffMinDistance = 12
							buzz.Playing = false -- (only while it chases - see place(): parked by the hub it buzzed in the safe zone)
							buzz.Parent = mp
						end
						mp.Parent = m
					else
						okAll = false
					end
					left -= 1
				end)
			end
			local t0 = os.clock()
			while left > 0 and os.clock() - t0 < 15 do
				task.wait(0.05)
			end
			if okAll then
				m:SetAttribute("Height", spec.Height)
				m:SetAttribute("Radius", spec.Radius)
				local old = dTemplates:FindFirstChild(key)
				if old then
					old.Name = key .. "_Old"
				end
				m.Parent = dTemplates
			else
				warn("[Guardians] new disaster " .. key .. " didn't load - keeping the old one")
			end
		end
	end
	local offstage = Instance.new("Folder")
	offstage.Name = "DisastersOffstage"
	offstage.Parent = ServerStorage

	local function rootOf(plr)
		return plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
	end

	local function emitter(parent, props)
		local pe = Instance.new("ParticleEmitter")
		pe.Enabled = false
		for k, v in pairs(props) do
			pe[k] = v
		end
		pe.Parent = parent
		return pe
	end

	-- the visible parts of a model, with where they sit on the root
	local function collect(e, model)
		local list = {}
		for _, p in ipairs(model:GetDescendants()) do
			if p:IsA("BasePart") and p ~= e.Root then
				p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch = true, false, false, false
				-- LIMBS (v9 guardians): a part tagged Limb = "Head" / "ArmN" / "LegP" / "Tail"... turns round its
				-- joint (attribute Joint, in the part's own space) - see limbPose
				local limb = p:GetAttribute("Limb")
				local jl = p:GetAttribute("Joint")
				local rel = e.Root.CFrame:ToObjectSpace(p.CFrame)
				table.insert(list, {
					Part = p,
					Size = p.Size,
					Rel = rel,
					Limb = limb,
					Joint = (limb and typeof(jl) == "Vector3") and (rel * jl) or nil,
					Tr = p.Transparency,
					Spin = string.sub(p.Name, 1, 4) == "Spin" or p:GetAttribute("Spin") == true,
					-- (Claude Design disasters: their Spin pieces whirl round the disaster's own up-axis, not round
					-- each piece's middle - those sit off-centre, so they wobbled and the glows drifted off the bands)
					SpinAxis = p:GetAttribute("SpinAxis") == true,
					Pop = p:GetAttribute("Pop") == true,
				})
			end
		end
		return list
	end

	-- which face shows: asleep, "notice" (shocked, only if the template has a Notice model) or awake (angry)
	local function showFace(e, awake, notice)
		if notice and not e.Notice then
			e.NoticeAt = os.clock() -- (limbPose: the shock starts now)
		end
		e.Awake = awake
		e.Notice = notice and e.NoticeParts ~= nil or nil
		local show = e.Notice and e.NoticeParts or (awake and e.AwakeParts or e.SleepParts)
		for _, list in ipairs({ e.SleepParts, e.AwakeParts, e.NoticeParts or {} }) do
			if list ~= show then
				for _, x in ipairs(list) do
					x.Part.Transparency = 1
				end
			end
		end
		for _, x in ipairs(show) do
			x.Part.Transparency = x.Tr
		end
		-- lights only on the face that shows (a hidden part's light still shines, and hidden parts are
		-- parked where the template was built - right by the hub)
		for _, list in ipairs({ e.SleepParts, e.AwakeParts, e.NoticeParts or {} }) do
			for _, x in ipairs(list) do
				for _, l in ipairs(x.Part:GetChildren()) do
					if l:IsA("Light") then
						l.Enabled = list == show
					end
				end
			end
		end
		e.Model:SetAttribute("Asleep", not awake)
	end

	-- guardian / disaster sounds go to players out in that stage, not the whole server
	-- (everyone in the safe zone used to hear every guardian waking up)
	local function stageSound(stage, name)
		if Hazards and Hazards.stageSound and stage then
			Hazards.stageSound(stage, name)
		end
	end

	local function poof(e, n)
		e.Fx.Poof:Emit(n or 40)
		stageSound(e.Stage, "EggCrack")
	end

	-- how far behind you a chasing disaster stalks (+ its radius): close enough to be clearly hunting you, too far to
	-- touch you (the catch is the wave's)
	local STALK_GAP = 22
	-- the LIMB POSE: how each body part turns this frame, from how fast the guardian is moving
	-- (walking: legs step, arms swing the other way; standing: it breathes, arms sway, head looks round;
	-- asleep: head droops). Raids / attacks can add e.PoseExtra[limb] = CFrame on top.
	local function limbPose(e, pos, dtp)
		local now = os.clock()
		local spd = 0
		if e.LastPos and dtp > 0 then
			spd = ((pos - e.LastPos) * Vector3.new(1, 0, 1)).Magnitude / dtp
		end
		e.LastPos = pos
		e.Spd = (e.Spd or 0) + (math.min(spd, 120) - (e.Spd or 0)) * 0.2 -- (smoothed)
		local walk = math.clamp(e.Spd / 12, 0, 1)
		e.Step = (e.Step or 0) + dtp * (2 + math.min(e.Spd, 80) * 0.25)
		local sw = math.sin(e.Step)
		local P = {}
		local R = math.rad
		if e.Notice then
			-- NOTICED YOU: its head jerks up (eyes pop + the "!") - its arms stay DOWN (owner: "it does it twice,
			-- when it notices and after": the old notice pose raised an arm, which looked like a first point)
			local k = math.clamp((now - (e.NoticeAt or now)) / 0.2, 0, 1)
			P.Head = CFrame.Angles(R(-14) * k, 0, 0)
		elseif e.SummonAt and SUMMON_POSE[e.Key] and (now - e.SummonAt) * SPEED < SUMMON_TIME then
			-- SUMMONING: this guardian's own dance (SUMMON_POSE) starts it off, then (owner: "the guardian should
			-- point to the middle where the disaster is with his hands") both arms swing forward and POINT at the
			-- spot in front of it where the disaster bursts out, and holds it
			local t = (now - e.SummonAt) * SPEED
			P = {}
			local pk = math.clamp((t - POINT_DELAY) / POINT_RAISE, 0, 1)
			pk = pk * pk * (3 - 2 * pk)
			-- (owner: "it's doing it twice" - no second jab on the release: one point, held)
			local point = R(-78) -- forward, a little down toward the ground in front
			local POINT = {
				-- (owner: one hand - "it's the other hand": ArmP points, ArmN hangs at its side)
				ArmP = CFrame.Angles(point, 0, R(4)),
				ArmN = CFrame.Angles(R(-4), 0, R(-6)),
				TentN = CFrame.Angles(point, 0, R(-10)),
				TentP = CFrame.Angles(point, 0, R(10)),
				Head = CFrame.Angles(R(8), 0, 0), -- looking at the spot
			}
			for limb, cf in pairs(POINT) do -- (a limb this creature doesn't have is simply never used)
				P[limb] = (P[limb] or CFrame.identity):Lerp(cf, pk)
			end
		elseif e.Awake and walk < 0.3 then
			-- AWAKE + standing (owner: "the little dance should be removed"): no stomp-dance, it stands and glares
			P.ArmN = CFrame.Angles(R(-6) - R(3) * math.sin(now * 1.7), 0, R(-6))
			P.ArmP = CFrame.Angles(R(-6) - R(3) * math.sin(now * 1.7), 0, R(6))
			P.Head = CFrame.Angles(R(3) * math.sin(now * 1.7), 0, 0)
		else
			-- walking (legs stride, arms swing the other way) or breathing at rest
			local legA = R(28) * walk * sw
			local armA = R(30) * walk * sw + R(4) * math.sin(now * 1.7) * (1 - walk)
			P.LegN = CFrame.Angles(legA, 0, 0)
			P.LegP = CFrame.Angles(-legA, 0, 0)
			P.ArmN = CFrame.Angles(-armA, 0, R(-3) * math.sin(now * 1.3))
			P.ArmP = CFrame.Angles(armA, 0, R(3) * math.sin(now * 1.3))
			if e.Awake then
				P.Head = CFrame.Angles(
					R(5) * math.sin(now * 2.1) - R(6) * walk * math.abs(sw),
					R(8) * math.sin(now * 0.9),
					0
				)
			else
				P.Head = CFrame.Angles(R(10) + R(3) * math.sin(now * 1.6), 0, 0) -- (dozing: chin down)
			end
		end
		P.Tail = P.Tail or CFrame.Angles(0, R(18) * math.sin(now * (e.Awake and 5 or 2.4)), 0)
		-- tentacles (Void Horror, Kraken): each side writhes on its own beat, wilder when it's awake
		local tw = e.Awake and 1.8 or 1
		P.TentN = P.TentN or CFrame.Angles(R(6) * tw * math.sin(now * 2.2), 0, R(9) * tw * math.sin(now * 1.7))
		P.TentP = P.TentP
			or CFrame.Angles(R(6) * tw * math.sin(now * 2.2 + 1.6), 0, -R(9) * tw * math.sin(now * 1.7 + 1.1))
		-- wings (the Meadow queen bee): a fast buzz, always (WingN = the wing on +X, flapping up = +Z turn)
		local flap = R(32) * math.sin(now * 45)
		P.WingN = P.WingN or CFrame.Angles(0, 0, flap)
		P.WingP = P.WingP or CFrame.Angles(0, 0, -flap)
		for k, cf in pairs(e.PoseExtra or {}) do
			P[k] = (P[k] or CFrame.identity) * cf
		end
		return P
	end

	-- move + squash: pos on the ground, face = look direction, Spin parts keep whirling
	local function place(e, pos, face, lift, sy, sxz, rot)
		face = face or e.Face
		e.Face = face
		-- (a disaster's own buzz / hum plays only while it's out chasing)
		if e.IsDisaster and e.Model then
			if e.Buzz == nil then
				local b = e.Model:FindFirstChild("Buzz", true)
				e.Buzz = b or false
			end
			if e.Buzz then
				local on = e.State == "Chase"
				if e.Buzz.Playing ~= on then
					e.Buzz.Playing = on
				end
			end
		end
		-- (what it's doing, for players' games that draw a rigged model over it - BossClient's nest guardians)
		if not e.IsDisaster and e.Model then
			local st = e.Notice and "Notice" or e.State or "Sleep"
			if e.Model:GetAttribute("GState") ~= st then
				e.Model:SetAttribute("GState", st)
				e.Model:SetAttribute("GStateAt", workspace:GetServerTimeNow())
			end
			e.Model:SetAttribute("GFace", face)
			e.Model:SetAttribute("GPos", pos)
		end
		local yaw = math.atan2(-face.X, -face.Z) + math.pi -- model front is +Z
		-- LAUNCHING a strike (API.launcher): a quick rear-back then a lunge forward, and a pulse
		if e.CastAt then
			local k = (os.clock() - e.CastAt) / 0.45
			if k < 1 then
				local lean = k < 0.35 and -(k / 0.35) * 0.35 or -0.35 + ((k - 0.35) / 0.65) * 0.75
				lean = lean * (1 - k)
				rot = (rot or CFrame.identity) * CFrame.Angles(lean, 0, 0)
				local pulse = 1 + math.sin(k * math.pi) * 0.12
				sy = (sy or 1) * pulse
				sxz = (sxz or 1) * pulse
			else
				e.CastAt = nil
			end
		end
		local rootCF = CFrame.new(pos + Vector3.new(0, lift or 0, 0))
			* CFrame.Angles(0, yaw, 0)
			* (rot or CFrame.identity)
		e.Root.CFrame = rootCF
		local list = (e.Notice and e.NoticeParts) or (e.Awake and e.AwakeParts or e.SleepParts)
		local now = os.clock()
		local dtp = math.clamp(now - (e.LastPlace or now), 0, 0.1)
		e.LastPlace = now
		local sp = e.IsDisaster and SPIN[e.Key]
		if sp then
			e.SpinA = ((e.SpinA or 0) + dtp * sp[2]) % (math.pi * 2)
		end
		local spinRot = sp and (sp[1] == "X" and CFrame.Angles(e.SpinA, 0, 0) or CFrame.Angles(0, e.SpinA, 0))
			or CFrame.identity
		local parts, cfs = {}, {}
		local scale = Vector3.new(sxz or 1, sy or 1, sxz or 1)
		local pose = e.HasLimbs and limbPose(e, pos, dtp) or nil
		for _, x in ipairs(list) do
			local rel = x.Rel
			local turn = pose and x.Limb and pose[x.Limb]
			if turn then -- (this limb turns round its joint)
				rel = CFrame.new(x.Joint) * turn * CFrame.new(-x.Joint) * rel
			end
			local p = rel.Position * scale
			table.insert(parts, x.Part)
			if x.Spin and x.SpinAxis then
				table.insert(cfs, rootCF * spinRot * CFrame.new(p) * (rel - rel.Position))
			elseif x.Spin then
				table.insert(cfs, rootCF * CFrame.new(p) * spinRot * (rel - rel.Position))
			else
				table.insert(cfs, rootCF * (CFrame.new(p) * (rel - rel.Position)))
			end
			if x.Pop and e.Notice then
				-- shocked eyes bulge out of the face (grow + push forward)
				local k = e.PopK or 1
				x.Part.Size = x.Size * scale * k
				cfs[#cfs] = cfs[#cfs] * CFrame.new(0, 0, (k - 1) * 1.6)
			elseif e.LastScale ~= scale or x.Popped then
				x.Part.Size = x.Size * scale
			end
			x.Popped = x.Pop and e.Notice or nil
		end
		e.LastScale = scale
		workspace:BulkMoveTo(parts, cfs, Enum.BulkMoveMode.FireCFrameChanged)
	end

	local function build(tmpl, st, name)
		local m = tmpl:Clone()
		m.Name = name
		m:SetAttribute("Stage", st.Key)
		local root = m.PrimaryPart or m:FindFirstChild("Root")
		local e = {
			Key = st.Key,
			Stage = st,
			Model = m,
			Root = root,
			Radius = tmpl:GetAttribute("Radius") or 7,
			Height = tmpl:GetAttribute("Height") or 12,
			Face = Vector3.new(0, 0, 1),
			LastP = 0,
			Fx = {},
			Trail = {},
		}
		root.CFrame = CFrame.new()
		m:PivotTo(CFrame.new())
		local sleepM, awakeM = m:FindFirstChild("Sleep"), m:FindFirstChild("Awake")
		if sleepM and awakeM then
			e.SleepParts = collect(e, sleepM)
			e.AwakeParts = collect(e, awakeM)
			local noticeM = m:FindFirstChild("Notice")
			e.NoticeParts = noticeM and collect(e, noticeM) or nil
		else
			e.SleepParts = collect(e, m)
			e.AwakeParts = e.SleepParts
		end
		for _, x in ipairs(e.AwakeParts) do
			if x.Limb then
				e.HasLimbs = true -- (a v9 guardian: its limbs move - see limbPose)
				break
			end
		end
		e.Fx.Poof = emitter(root, {
			Texture = "rbxasset://textures/particles/smoke_main.dds",
			Color = ColorSequence.new(Color3.fromRGB(235, 235, 245)),
			Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 3), NumberSequenceKeypoint.new(1, 7) }),
			Transparency = NumberSequence.new(0.2, 1),
			Lifetime = NumberRange.new(0.6, 1),
			Speed = NumberRange.new(10, 18),
			SpreadAngle = Vector2.new(180, 180),
			Rate = 0,
		})
		e.Fx.Dust = emitter(root, {
			Texture = "rbxasset://textures/particles/smoke_main.dds",
			Color = ColorSequence.new(
				st.Key == "Frozen" and Color3.fromRGB(245, 250, 255)
					or st.Key == "Desert" and Color3.fromRGB(235, 205, 140)
					or Color3.fromRGB(170, 150, 120)
			),
			Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, 1.5), NumberSequenceKeypoint.new(1, 4.5) }),
			Transparency = NumberSequence.new(0.35, 1),
			Lifetime = NumberRange.new(0.5, 0.9),
			Speed = NumberRange.new(6, 12),
			SpreadAngle = Vector2.new(80, 10),
			EmissionDirection = Enum.NormalId.Top,
			Rate = 0,
		})
		return e
	end

	-- each disaster's own trail of particles
	local function addTrails(d, root)
		local k = d.Key
		if k == "Volcano" then
			d.Trail.Fire = emitter(root, {
				Texture = "rbxasset://textures/particles/fire_main.dds",
				Color = ColorSequence.new(Color3.fromRGB(255, 170, 60), Color3.fromRGB(255, 70, 20)),
				LightEmission = 0.8,
				Size = NumberSequence.new(4, 0.5),
				Lifetime = NumberRange.new(0.5, 0.9),
				Speed = NumberRange.new(4, 8),
				Rate = 45,
				SpreadAngle = Vector2.new(30, 30),
				EmissionDirection = Enum.NormalId.Back,
			})
			d.Trail.Smoke = emitter(root, {
				Texture = "rbxasset://textures/particles/smoke_main.dds",
				Color = ColorSequence.new(Color3.fromRGB(70, 60, 60)),
				Size = NumberSequence.new(3, 9),
				Transparency = NumberSequence.new(0.4, 1),
				Lifetime = NumberRange.new(1.2, 2),
				Speed = NumberRange.new(4, 7),
				Rate = 10,
				EmissionDirection = Enum.NormalId.Back,
			})
		elseif k == "Desert" then
			d.Trail.Sand = emitter(root, {
				Texture = "rbxasset://textures/particles/smoke_main.dds",
				Color = ColorSequence.new(Color3.fromRGB(235, 205, 140), Color3.fromRGB(200, 160, 100)),
				Size = NumberSequence.new(3, 9),
				Transparency = NumberSequence.new(0.35, 1),
				Lifetime = NumberRange.new(0.8, 1.4),
				Speed = NumberRange.new(10, 18),
				Rate = 26,
				SpreadAngle = Vector2.new(180, 20),
				RotSpeed = NumberRange.new(-120, 120),
			})
		elseif k == "Frozen" then
			d.Trail.Snow = emitter(root, {
				Texture = "rbxasset://textures/particles/sparkles_main.dds",
				Color = ColorSequence.new(Color3.fromRGB(255, 255, 255), Color3.fromRGB(190, 230, 255)),
				LightEmission = 0.4,
				Size = NumberSequence.new(0.9, 0.2),
				Lifetime = NumberRange.new(1, 1.6),
				Speed = NumberRange.new(8, 14),
				Rate = 70,
				SpreadAngle = Vector2.new(180, 180),
				Acceleration = Vector3.new(0, -12, 0),
			})
		elseif k == "Meadow" then
			d.Trail.Dust = emitter(root, {
				Texture = "rbxasset://textures/particles/smoke_main.dds",
				Color = ColorSequence.new(Color3.fromRGB(190, 165, 125)),
				Size = NumberSequence.new(2, 6),
				Transparency = NumberSequence.new(0.4, 1),
				Lifetime = NumberRange.new(0.6, 1.1),
				Speed = NumberRange.new(3, 6),
				Rate = 14,
				EmissionDirection = Enum.NormalId.Back,
			})
		elseif k == "Storm" then
			d.Trail.Rain = emitter(root, {
				Texture = "rbxasset://textures/particles/sparkles_main.dds",
				Color = ColorSequence.new(Color3.fromRGB(140, 190, 255)),
				Size = NumberSequence.new(0.5),
				Lifetime = NumberRange.new(0.5, 0.8),
				Speed = NumberRange.new(25, 30),
				Rate = 60,
				EmissionDirection = Enum.NormalId.Bottom,
				SpreadAngle = Vector2.new(15, 15),
			})
			d.Trail.Debris = emitter(root, {
				Texture = "rbxasset://textures/particles/smoke_main.dds",
				Color = ColorSequence.new(Color3.fromRGB(110, 115, 140)),
				Size = NumberSequence.new(3, 8),
				Transparency = NumberSequence.new(0.4, 1),
				Lifetime = NumberRange.new(0.8, 1.3),
				Speed = NumberRange.new(8, 14),
				Rate = 20,
				SpreadAngle = Vector2.new(180, 15),
				RotSpeed = NumberRange.new(-200, 200),
			})
		elseif k == "Cosmic" then
			d.Trail.Sparkle = emitter(root, {
				Texture = "rbxasset://textures/particles/sparkles_main.dds",
				Color = ColorSequence.new(Color3.fromRGB(150, 255, 230), Color3.fromRGB(200, 120, 255)),
				LightEmission = 1,
				Size = NumberSequence.new(1.2, 0),
				Lifetime = NumberRange.new(0.8, 1.4),
				Speed = NumberRange.new(-8, -4),
				Rate = 35,
				SpreadAngle = Vector2.new(180, 180),
			})
		end
	end

	-- the glowing summoning circle under a guardian
	local function makeCircle(g, sf)
		local c = Instance.new("Part")
		c.Name = "SummonCircle"
		c.Shape = Enum.PartType.Cylinder
		c.Material = Enum.Material.Neon
		c.Color = g.Stage.Top or Color3.fromRGB(255, 80, 80)
		c.Transparency = 1
		c.Anchored, c.CanCollide, c.CanQuery, c.CanTouch = true, false, false, false
		c.Size = Vector3.new(0.3, 1, 1)
		c.CastShadow = false
		c.Parent = sf
		local light = Instance.new("PointLight")
		light.Color = c.Color
		light.Range = 30
		light.Brightness = 0
		light.Parent = c
		g.Circle, g.CircleLight = c, light
		g.Fx.Magic = emitter(c, {
			Texture = "rbxasset://textures/particles/sparkles_main.dds",
			Color = ColorSequence.new(c.Color, Color3.new(1, 1, 1)),
			LightEmission = 1,
			Size = NumberSequence.new(1.4, 0),
			Lifetime = NumberRange.new(0.6, 1.2),
			Speed = NumberRange.new(10, 20),
			Rate = 90,
			SpreadAngle = Vector2.new(10, 180),
			EmissionDirection = Enum.NormalId.Right,
		})
	end

	local function sleep(g)
		g.State = "Sleep"
		g.Face = g.HomeFace or Vector3.new(0, 0, 1) -- stage folder attr GuardianFace (map remake)
		if g.Awake then
			poof(g)
		end
		showFace(g, false)
	end

	local function hideDisaster(d)
		d.State = "Off"
		d.Target = nil
		for _, f in pairs(d.Trail) do
			f.Enabled = false
		end
		d.Model.Parent = offstage
		if d.Buzz then
			d.Buzz.Playing = false
		end
	end

	-- its thief is gone / safe / caught: the disaster fizzles out (and goes back in the pool)
	local function vanish(d)
		if d.State ~= "Chase" then
			return
		end
		d.State = "Vanish"
		d.Target = nil
		for _, f in pairs(d.Trail) do
			f.Enabled = false
		end
		poof(d, 50)
		task.spawn(function()
			local t0 = os.clock()
			while os.clock() - t0 < 0.5 and d.State == "Vanish" do
				local k = 1 - (os.clock() - t0) / 0.5
				place(d, d.Pos, nil, 0, math.max(0.05, k), math.max(0.05, k * 1.2), CFrame.Angles(0, (1 - k) * 6, 0))
				task.wait()
			end
			if d.State == "Vanish" then
				hideDisaster(d)
			end
		end)
	end

	-- ---------------------------------------------------------------
	-- thieves stand still (anchored on their own screen, see ClientFX)
	-- while the guardian summons; MAX_FREEZE is a safety net
	-- ---------------------------------------------------------------
	local frozenTok = {}
	local function freeze(plr, on)
		if on then
			local tok = {}
			frozenTok[plr] = tok
			plr:SetAttribute("SummonFrozen", true)
			task.delay(MAX_FREEZE, function()
				if frozenTok[plr] == tok and plr.Parent then
					frozenTok[plr] = nil
					plr:SetAttribute("FreedAt", os.clock())
					plr:SetAttribute("SummonFrozen", nil)
				end
			end)
		else
			frozenTok[plr] = nil
			if plr.Parent then
				if plr:GetAttribute("SummonFrozen") then
					plr:SetAttribute("FreedAt", os.clock()) -- Hazards: a moment to react before anything can hit you
				end
				plr:SetAttribute("SummonFrozen", nil)
			end
		end
	end

	-- ---------------------------------------------------------------
	-- disaster pool: every thief gets their own disaster
	-- ---------------------------------------------------------------
	local Pools, dTemplateFor = {}, {}
	local function getDisaster(st)
		local pool = Pools[st.Key]
		for _, d in ipairs(pool) do
			if d.State == "Off" then
				return d
			end
		end
		if #pool >= POOL_MAX then
			-- everyone's busy: reuse the one that's been chasing longest
			local oldest
			for _, d in ipairs(pool) do
				if not oldest or (d.ChaseStart or 0) < (oldest.ChaseStart or 0) then
					oldest = d
				end
			end
			hideDisaster(oldest)
			return oldest
		end
		local d = build(dTemplateFor[st.Key], st, "Disaster")
		d.IsDisaster = true
		d.Kind = st.Disasters[1] == "Sandstorm" and "Tornado" or st.Disasters[1]
		addTrails(d, d.Root)
		showFace(d, true)
		hideDisaster(d)
		table.insert(pool, d)
		return d
	end

	-- SLAM: a disaster bursts out in front of its guardian (behind the thief),
	-- then it holds still for HOLD_TIME and can't catch anyone for GRACE_TIME more
	local function spawnSpot(g, plr, dRadius)
		local r = plr and rootOf(plr)
		local from = r and r.Position or g.Home
		local st = g.Stage
		-- (owner: "why is it spawning infront shouldn't it be spawned behind" - the fixed spot up the stage was AHEAD
		-- of a thief stealing deep in it, on their way out): it climbs out BEHIND you - deeper into the stage than
		-- you are, in your lane - and then stalks you out
		local back = math.min(st.Z0, st.Z1) + dRadius + 8 -- (not into the stage's back wall)
		local z = math.max(from.Z - dRadius - 34, back)
		local hw = Config.PathHalfWidth - dRadius - 6
		local x = math.clamp(from.X, -hw, hw)
		if from.Z - z < dRadius + 14 then -- (no room behind you - a nest by the back wall: it climbs out beside you)
			x = math.clamp(from.X + (from.X > 0 and -1 or 1) * (dRadius + 22), -hw, hw)
		end
		return Vector3.new(x, 0, math.min(z, Config.SafeZoneZ - dRadius - 10))
	end

	local function releaseFor(g, plr)
		if Hazards and Hazards.hold then
			Hazards.hold(g.Stage, false) -- its disaster is out: the stage's sounds and strikes start now
		end
		local d = getDisaster(g.Stage)
		local now = os.clock()
		d.Pos = spawnSpot(g, plr, d.Radius)
		d.Face = Vector3.new(0, 0, 1)
		d.Target = plr
		d.HoldUntil = now + HOLD_TIME
		d.GraceUntil = d.HoldUntil + GRACE_TIME
		d.State = "Chase"
		d.ChaseStart = d.HoldUntil -- its run style starts when it starts moving
		if Hazards and Hazards.storm then
			Hazards.storm(d.Stage) -- and the whole stage goes off
		end
		d.GrowStart = now
		d.NextAttack = d.GraceUntil
		d.LastP = 0
		d.Model.Parent = g.Folder
		showFace(d, true)
		d.Fx.Dust:Emit(40)
		-- (owner: "custom ground disaster guardian designs - what the disasters come out of ... use claude design"):
		-- the stage's own EMERGENCE SITE (V17Assets.EmergeSites.Site_<Stage>, tools/claude_design/sites) bursts up out
		-- of the ground round the spot as the disaster climbs out of it, then sinks away once the chase is on.
		-- (a stage without one still gets the plain glowing crack below)
		local siteTpl = ReplicatedStorage:FindFirstChild("V17Assets")
			and ReplicatedStorage.V17Assets:FindFirstChild("EmergeSites")
			and ReplicatedStorage.V17Assets.EmergeSites:FindFirstChild("Site_" .. d.Stage.Key)
		if siteTpl then
			local site = siteTpl:Clone()
			local _, ext = site:GetBoundingBox()
			-- as wide as the disaster plus a rim: it reads as the hole it came out of
			pcall(function()
				site:ScaleTo(site:GetScale() * (d.Radius * 2.8) / math.max(ext.X, ext.Z, 0.1))
			end)
			local _, ext2 = site:GetBoundingBox()
			local ground = CFrame.new(d.Pos.X, d.Pos.Y + 0.05, d.Pos.Z) -- (d.Pos is on the ground: the old crack sat there)
			for _, p in ipairs(site:GetDescendants()) do
				if p:IsA("BasePart") then
					p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch = true, false, false, false
				end
			end
			site:PivotTo(ground * CFrame.new(0, -ext2.Y, 0))
			site.Name = "EmergeSite"
			site.Parent = g.Folder
			pcall(EggVisual.DesignFX, site)
			-- burst up out of the ground (fast), hold while it climbs out, then sink back down
			task.spawn(function()
				local t0 = os.clock()
				while site.Parent and os.clock() - t0 < 0.22 do
					local k = (os.clock() - t0) / 0.22
					k = 1 - (1 - k) * (1 - k)
					site:PivotTo(ground * CFrame.new(0, -ext2.Y * (1 - k), 0))
					task.wait()
				end
				site:PivotTo(ground)
				task.wait(HOLD_TIME + 0.6)
				for _, e in ipairs(site:GetDescendants()) do
					if e:IsA("ParticleEmitter") then
						e.Enabled = false
					end
				end
				local t1 = os.clock()
				while site.Parent and os.clock() - t1 < 0.9 do
					site:PivotTo(ground * CFrame.new(0, -ext2.Y * ((os.clock() - t1) / 0.9), 0))
					task.wait()
				end
				site:Destroy()
			end)
		end
		-- (owner: "the disaster comes from the ground and climbs up") a glowing crack splits the ground where it
		-- climbs out (fades once it's up)
		if not siteTpl then
			local crack = Instance.new("Part")
			crack.Name = "EmergeCrack"
			crack.Shape = Enum.PartType.Cylinder
			crack.Size = Vector3.new(0.2, d.Radius * 2.4, d.Radius * 2.4)
			crack.CFrame = CFrame.new(d.Pos + Vector3.new(0, 0.12, 0)) * CFrame.Angles(0, 0, math.pi / 2)
			crack.Color = Color3.fromRGB(25, 18, 14)
			crack.Material = Enum.Material.Slate
			crack.Anchored, crack.CanCollide, crack.CanQuery, crack.CanTouch, crack.CastShadow =
				true, false, false, false, false
			local glow = crack:Clone()
			glow.Size = Vector3.new(0.25, d.Radius * 1.5, d.Radius * 1.5)
			glow.Color = Color3.fromRGB(255, 120, 40)
			glow.Material = Enum.Material.Neon
			glow.Parent = crack
			crack.Parent = g.Folder
			task.delay(HOLD_TIME + 0.4, function()
				for _, x in ipairs({ crack, glow }) do
					TweenService:Create(x, TweenInfo.new(0.8), { Transparency = 1 }):Play()
				end
				task.wait(0.9)
				crack:Destroy()
			end)
		end
		for _, f in pairs(d.Trail) do
			f.Enabled = true
		end
		FxEvent:FireAllClients("Shake", 1, 0.5, d.Pos)
		-- only players near it and out in the stages hear the summon (not the safe zone / hub)
		for _, other in ipairs(Players:GetPlayers()) do
			local orr = rootOf(other)
			if orr and (orr.Position - d.Pos).Magnitude < 160 and orr.Position.Z < Config.SafeZoneZ then
				FxEvent:FireClient(other, "Sound", SUMMON_SOUND[g.Key] or "Thunder")
			end
		end
	end

	local function stillThief(plr)
		local r = plr.Parent and rootOf(plr)
		return r and r.Position.Z < Config.SafeZoneZ and (not Ctx.isCarrying or Ctx.isCarrying(plr))
	end

	-- the summoning dance (per stage, see DANCE), then SLAM: one disaster per pending thief
	local summon
	summon = function(g)
		local wasAsleep = g.State == "Sleep"
		g.State = "Summon"
		local wake = wasAsleep and WAKE_TIME or 0
		local t0 = os.clock()
		g.ReleaseTime = t0 + (wake + RELEASE_AT) / SPEED
		g.SummonEnd = t0 + (wake + SUMMON_TIME) / SPEED
		if not wasAsleep then
			poof(g)
			showFace(g, true)
		end
		local face = Vector3.new(0, 0, 1)
		local lookAtThief = nil
		for plr in pairs(g.Pending) do
			-- it faces the spot in the middle of the stage where its disaster will climb out (it points at it);
			-- the thief's camera zooms in on the guardian + that spot until the disaster is out of the ground
			local spot = spawnSpot(g, plr, 8)
			-- (two shots: the guardian until its disaster comes out, then the disaster climbing out of the ground)
			FxEvent:FireClient(
				plr,
				"Spotted",
				g.Root,
				g.Height + 3,
				{ Cut = (wake + CUT_AT) / SPEED, Release = (wake + RELEASE_AT) / SPEED, Emerge = EMERGE_TIME },
				spot
			)
			local f = (spot - g.Home) * Vector3.new(1, 0, 1)
			if f.Magnitude > 0.1 then
				face = f.Unit
			end
			-- (owner: "when it notices me it doesn't look at me") it looks at YOU while it notices you, then turns
			-- to the spot as it points
			local r = rootOf(plr)
			local fp = r and (r.Position - g.Home) * Vector3.new(1, 0, 1)
			if fp and fp.Magnitude > 0.1 then
				lookAtThief = fp.Unit
			end
		end
		local my = {}
		g.Token = my
		task.spawn(function()
			local okS, errS = pcall(function()
				local base = G_FLOAT[g.Key] or 0
				local released = false
				FxEvent:FireAllClients("Shake", 0.5, 0.3, g.Home)
				stageSound(g.Stage, "Rumble")
				-- the alert plays the INSTANT you're spotted (not after it stirs) - EVERY time, also when the guardian
				-- was still awake from the last chase (owner: "the spotted music is only on meadow" - back-to-back
				-- runs in one stage never got it, the guardian hadn't gone back to sleep yet)
				stageSound(g.Stage, "Alert")
				-- WAKING UP (only when it was asleep):
				--  1) stirs in its sleep (a shiver that gets stronger)
				--  2) NOTICES you: eyes open while still low to the ground, it turns to look right at you, a "!" pops
				--     up over its face (everyone sees it) and it glares for a moment
				--  3) gets up: rises to full height with a little overshoot, then the summoning dance starts
				local fromFace = g.Face or face
				local STIR, NOTICE = 0.25, 1.4 -- (WAKE_TIME = STIR + NOTICE)
				local lowSy, lowSxz = 1, 1 -- (it stays standing: just the eyes pop + the alert)
				local noticed = false
				while (os.clock() - t0) * SPEED < wake and g.Token == my do
					local t = (os.clock() - t0) * SPEED
					if t < STIR then
						local k = t / STIR
						local lift0, sy0, sxz0 = sleepStyle(g, os.clock())
						local shiver = CFrame.Angles(0, 0, math.sin(os.clock() * 40) * 0.05 * k)
						place(g, g.Home, fromFace, lift0, sy0 + k * 0.06, sxz0, shiver)
					elseif t < STIR + NOTICE then
						if not noticed then
							noticed = true
							poof(g)
							showFace(g, true, true)
							-- the "!" sits right on top of its head (measured from the real model, any size)
							local bcf, bext = g.Model:GetBoundingBox()
							local top = bcf.Position.Y + bext.Y / 2 - g.Root.Position.Y
							FxEvent:FireAllClients("GuardianBang", g.Root, top, 1.6, bext.Y)
						end
						-- eyes POP: shoot out big with a springy wobble, then settle a bit bulged
						local pt = t - STIR
						g.PopK = 1 + 0.45 * (1 - math.exp(-pt * 9)) + 0.35 * math.exp(-pt * 4) * math.sin(pt * 22)
						local k = math.clamp((t - STIR) / 0.25, 0, 1) -- snap the head round - to look right at you
						local tf = lookAtThief or face
						local f2 = fromFace:Lerp(tf, k)
						f2 = f2.Magnitude > 0.01 and f2.Unit or tf
						local bob = math.abs(math.sin((t - STIR) * 9)) * 0.25 * (1 - k)
						place(g, g.Home, f2, (G_FLOAT[g.Key] or 0) + bob, lowSy, lowSxz, CFrame.identity)
					else
						if g.Notice then
							showFace(g, true) -- getting up: the shock turns to anger
						end
						place(g, g.Home, face, G_FLOAT[g.Key] or 0, 1, 1, CFrame.identity) -- (no hop any more: it just stands)
					end
					task.wait()
				end
				-- (a server hitch can skip the "gets up" frames: make sure the angry face is the one showing)
				if g.Token == my and g.Notice then
					showFace(g, true)
				end
				fromFace = (wasAsleep and lookAtThief) or fromFace -- (it was looking at you)
				g.Fx.Magic.Enabled = true
				g.SummonAt = os.clock() -- (limbPose: its own SUMMON_POSE dance starts now)
				while (os.clock() - t0) * SPEED < wake + SUMMON_TIME and g.Token == my do
					local t = (os.clock() - t0) * SPEED - wake
					-- it turns to look right at you in the first moments after waking
					local turnK = math.clamp((t - POINT_DELAY) / POINT_RAISE, 0, 1) -- turns to the spot as the arm rises
					turnK = turnK * turnK * (3 - 2 * turnK)
					local lookF = fromFace:Lerp(face, turnK)
					lookF = lookF.Magnitude > 0.01 and lookF.Unit or face
					-- (no dance any more) it stands tall and leans into the point, a jolt on the release
					local lean = math.clamp((t - POINT_DELAY) / POINT_RAISE, 0, 1)
					-- (one smooth point, no jolt on the release)
					local lift, sy, sxz = 0, 1 + 0.04 * lean, 1
					local rot = CFrame.Angles(math.rad(6) * lean, 0, 0)
					-- the glowing circle grows and turns under it
					local grow = math.min(1, t / RELEASE_AT)
					local dia = 6 + grow * (g.Radius * 2.6)
					g.Circle.Size = Vector3.new(0.3, dia, dia)
					g.Circle.CFrame = CFrame.new(g.Home + Vector3.new(0, 0.2, 0))
						* CFrame.Angles(0, t * 3, 0)
						* CFrame.Angles(0, 0, math.pi / 2)
					g.Circle.Transparency = t < RELEASE_AT and (0.6 - grow * 0.35 + math.sin(t * 18) * 0.08)
						or math.min(1, 0.25 + (t - RELEASE_AT) * 2.5)
					g.CircleLight.Brightness = t < RELEASE_AT and grow * 4 or 0
					if t >= RELEASE_AT then
						g.Fx.Magic.Enabled = false
					end
					if not released and t >= RELEASE_AT then
						released = true
						for plr in pairs(g.Pending) do
							if stillThief(plr) then
								releaseFor(g, plr)
							end
							freeze(plr, false)
						end
						table.clear(g.Pending)
					end
					place(g, g.Home, lookF, base + lift, sy, sxz, rot)
					task.wait()
				end
				g.Circle.Transparency = 1
				g.CircleLight.Brightness = 0
				g.Fx.Magic.Enabled = false
				if g.Token ~= my then
					return
				end
				if not released then
					for plr in pairs(g.Pending) do
						if stillThief(plr) then
							releaseFor(g, plr)
						end
						freeze(plr, false)
					end
					table.clear(g.Pending)
				end
				-- thieves who came in too late for this summon get the next one
				local nextUp = false
				for _, plr in ipairs(g.Queue) do
					if stillThief(plr) then
						g.Pending[plr] = true
						nextUp = true
					else
						freeze(plr, false)
					end
				end
				table.clear(g.Queue)
				if nextUp then
					summon(g)
				else
					g.State = "Watch"
				end
			end)
			if not okS then
				-- (an error mid-summon mustn't leave the guardian stuck in "Summon" with thieves frozen)
				warn("[Guardians] summon " .. tostring(g.Key) .. ": " .. tostring(errS))
				for plr in pairs(g.Pending) do
					freeze(plr, false)
				end
				for _, plr in ipairs(g.Queue) do
					freeze(plr, false)
				end
				table.clear(g.Pending)
				table.clear(g.Queue)
				if g.Token == my then
					g.State = "Watch"
				end
			end
		end)
	end

	for _, st in ipairs(Config.Stages) do
		local sf = workspace:WaitForChild("Stages"):FindFirstChild(st.Key)
		local gT = gTemplates:FindFirstChild(st.Key)
		if sf and gT then
			local g = build(gT, st, "Guardian")
			g.Home = sf:GetAttribute("GuardianPos") or Vector3.new(0, 0, st.Z0 - st.Length * 0.6)
			local hf = sf:GetAttribute("GuardianFace")
			if typeof(hf) == "Vector3" and hf.Magnitude > 0.01 then
				g.HomeFace = (hf * Vector3.new(1, 0, 1)).Unit
			end
			g.Pos = g.Home
			g.Folder = sf
			g.State = "Sleep"
			g.Queue, g.Pending = {}, {}
			makeCircle(g, sf)
			g.Model.Parent = sf
			local dT = dTemplates and dTemplates:FindFirstChild(st.Key)
			if not dT then
				-- placeholder until the Blender disaster is imported: a dark swirling orb
				dT = Instance.new("Model")
				local rt = Instance.new("Part")
				rt.Name, rt.Size, rt.Transparency, rt.Anchored = "Root", Vector3.new(1, 1, 1), 1, true
				rt.Parent = dT
				local ball = Instance.new("Part")
				ball.Name, ball.Shape, ball.Size = "Spin", Enum.PartType.Ball, Vector3.new(14, 14, 14)
				ball.Material, ball.Color, ball.Transparency =
					Enum.Material.Neon, st.Top or Color3.fromRGB(120, 120, 140), 0.35
				ball.CFrame = CFrame.new(0, 8, 0)
				ball.Parent = dT
				dT.PrimaryPart = rt
				dT:SetAttribute("Radius", 7)
				dT:SetAttribute("Height", 15)
			end
			dTemplateFor[st.Key] = dT
			Pools[st.Key] = {}
			getDisaster(st) -- one ready to go
			G[st.Key] = g
			sleep(g)
			place(g, g.Home, nil, sleepStyle(g, 0))
		end
	end
	API.Guardians = G
	API.Disasters = Pools

	-- someone took an egg from this stage: wake up and summon!
	function API.wake(stage, plr)
		local g = G[stage.Key]
		local handle = {}
		function handle.Stop()
			API.release(plr)
		end
		if not g then
			return handle
		end
		-- (owner: "it's doing it twice") already being summoned for / chased in this stage? another egg keeps
		-- that chase going - no second notice-point-cut all over again
		if g.Pending[plr] or table.find(g.Queue, plr) then
			return handle
		end
		for _, d in ipairs(Pools[stage.Key] or {}) do
			if d.State == "Chase" and d.Target == plr then
				return handle
			end
		end
		API.release(plr) -- one chase per thief
		if Hazards and Hazards.storm then
			Hazards.storm(stage) -- the wave erupts from this nest right away (the summon plays meanwhile)
		end
		if not g.Model.Parent then
			-- the guardian is away fighting as a RAID boss: no summon dance to watch (and nothing to see),
			-- so no freeze - its disaster comes straight out
			releaseFor(g, plr)
			return handle
		end
		FxEvent:FireClient(plr, "Sound", "Announce")
		if Hazards and Hazards.hold then
			Hazards.hold(stage, true) -- (no disaster sounds or strikes until the disaster guardian is out)
		end
		freeze(plr, true)
		local now = os.clock()
		if g.State == "Summon" then
			if (g.ReleaseTime or 0) - now > JOIN_WINDOW then
				-- still early in the dance: this summon brings your disaster too
				g.Pending[plr] = true
				FxEvent:FireClient(plr, "Spotted", g.Root, g.Height + 3, {
					Cut = g.ReleaseTime - now - EMPTY_BEAT / SPEED,
					Release = g.ReleaseTime - now,
					Emerge = EMERGE_TIME,
				}, spawnSpot(g, plr, 8))
			else
				-- too late for this one: you're next in line
				table.insert(g.Queue, plr)
				FxEvent:FireClient(
					plr,
					"Spotted",
					g.Root,
					g.Height + 3,
					math.max(0.6, g.SummonEnd - now) + RELEASE_AT / SPEED + 0.35
				)
			end
		else
			g.Pending[plr] = true
			summon(g)
		end
		return handle
	end

	-- THE DISASTER LAUNCHES THE STRIKES (owner: "the disaster guardian should chase u and launch disasters at u"):
	-- the chasing disaster in this stage nearest to where a strike is going does its launch move, and the strike
	-- flies out of it - returns the spot it comes from (its front, 60% up), or nil (none out: strikes come from the sky)
	function API.launcher(stage, target)
		local best, bd
		for _, d in ipairs(Pools[stage.Key] or {}) do
			if d.State == "Chase" and d.Root and d.Root.Parent then
				local dist = target and (d.Root.Position - target).Magnitude or 0
				if not best or dist < bd then
					best, bd = d, dist
				end
			end
		end
		if not best then
			return nil
		end
		best.CastAt = os.clock()
		local h = (best.Height or 12) * 0.6
		local fwd = best.Face or Vector3.zAxis
		return best.Root.Position + Vector3.new(0, h, 0) + Vector3.new(fwd.X, 0, fwd.Z) * 3
	end

	function API.release(plr)
		for _, pool in pairs(Pools) do
			for _, d in ipairs(pool) do
				if d.Target == plr then
					vanish(d)
				end
			end
		end
		for _, g in pairs(G) do
			g.Pending[plr] = nil
			local i = table.find(g.Queue, plr)
			if i then
				table.remove(g.Queue, i)
			end
		end
		freeze(plr, false)
	end

	local lastCatch = {}
	-- PEEK-A-BOO (owner: "the guardian sleeping is like the same as steal an egg" -> "lets try ur recommendation"): an
	-- asleep guardian STIRS (a warning - GPeek "Stir", 0.9 s), then OPENS ITS EYES (GPeek "Look") for a moment. Anyone
	-- in its stage who is MOVING while it looks is SPOTTED: carrying an egg = it wakes on you right now; empty-handed
	-- = it shoos you back to the stage's start. Freeze and it doesn't see you. Later stages peek more often + longer.
	local STIR, MOVE_SPEED = 0.9, 4
	local function peekGap(st)
		local k = math.clamp(((st.Index or 1) - 1) / 11, 0, 1)
		return 7.5 - 4.8 * k + math.random() * 2.0 -- (Meadow ~7.5-9.5 s .. Shadow ~2.7-4.7 s)
	end
	local function peekLook(st)
		return 1.3 + 0.6 * math.clamp(((st.Index or 1) - 1) / 11, 0, 1)
	end
	local function setPeek(g, v)
		if g.Model and g.Model:GetAttribute("GPeek") ~= v then
			g.Model:SetAttribute("GPeek", v)
			g.Model:SetAttribute("GPeekAt", workspace:GetServerTimeNow())
		end
	end
	-- someone grabbed an egg from this guardian's nests: it stirs + peeks almost at once (the steal is the loud bit)
	function API.alert(stage)
		local g = stage and G[stage.Key]
		if g and g.State == "Sleep" and not g.PeekPhase then
			g.PeekAt = math.min(g.PeekAt or math.huge, os.clock() + 0.7)
		end
	end
	local function carrierIn(st)
		for _, plr in ipairs(Players:GetPlayers()) do
			local r = plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
			if r and r.Position.Z <= st.Z0 and r.Position.Z >= st.Z1 and Ctx.isCarrying and Ctx.isCarrying(plr) then
				return true
			end
		end
		return false
	end
	local function peekTick(g, now)
		local st = g.Stage
		if g.State ~= "Sleep" then
			g.PeekPhase, g.PeekAt = nil, nil
			setPeek(g, nil)
			return
		end
		if not g.PeekAt then
			g.PeekAt = now + peekGap(st)
		end
		if not g.PeekPhase and now >= g.PeekAt then
			g.PeekPhase, g.PeekPhaseAt, g.Seen = "Stir", now, {}
			setPeek(g, "Stir")
		elseif g.PeekPhase == "Stir" and now - g.PeekPhaseAt >= STIR then
			g.PeekPhase, g.PeekPhaseAt = "Look", now
			setPeek(g, "Look")
		elseif g.PeekPhase == "Look" then
			if now - g.PeekPhaseAt >= peekLook(st) then
				g.PeekPhase = nil
				-- (while someone sneaks off with one of its eggs it peeks twice as often)
				g.PeekAt = now + peekGap(st) * (carrierIn(st) and 0.5 or 1)
				setPeek(g, nil)
				return
			end
			for _, plr in ipairs(Players:GetPlayers()) do
				local r = plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
				local inStage = r and r.Position.Z <= st.Z0 and r.Position.Z >= st.Z1
				if
					inStage
					and not g.Seen[plr]
					and not plr:GetAttribute("God")
					and (tonumber(plr:GetAttribute("Tutorial")) or 99) >= 99 -- (new players learn first)
					and (r.AssemblyLinearVelocity * Vector3.new(1, 0, 1)).Magnitude > MOVE_SPEED
				then
					g.Seen[plr] = true
					FxEvent:FireClient(plr, "PeekSpotted", st.Key)
					if Ctx.Carry and Ctx.Carry.spotted and Ctx.Carry.spotted(plr) then
						-- (carrying: Carry wakes it on you)
					else
						plr:SetAttribute("ACGrace", workspace:GetServerTimeNow() + 2)
						plr.Character:PivotTo(
							CFrame.lookAt(
								Vector3.new(r.Position.X, r.Position.Y + 1, st.Z0 - 8),
								Vector3.new(r.Position.X, r.Position.Y + 1, st.Z0 - 60)
							)
						)
					end
				end
			end
		end
	end
	task.spawn(function()
		while true do
			local dt = task.wait()
			local now = os.clock()
			local resetting = workspace:GetAttribute("Resetting")
			for key, g in pairs(G) do
				-- (one guardian erroring mustn't stop every guardian and chase for the rest of the server)
				local ok, err = pcall(function()
					local pool = Pools[key]
					if resetting and (g.State ~= "Sleep" or g.Token) then
						g.Token = nil
						g.Circle.Transparency = 1
						g.Fx.Magic.Enabled = false
						for plr in pairs(g.Pending) do
							freeze(plr, false)
						end
						for _, plr in ipairs(g.Queue) do
							freeze(plr, false)
						end
						table.clear(g.Pending)
						table.clear(g.Queue)
						for _, d in ipairs(pool) do
							hideDisaster(d)
						end
						sleep(g)
					end
					-- the disasters: each chases its own thief
					local nearest, nd = nil, nil
					local anyOut = false
					for _, d in ipairs(pool) do
						if d.State ~= "Off" then
							anyOut = true
						end
						if d.State == "Chase" then
							local plr = d.Target
							local r = plr and plr.Parent and rootOf(plr)
							if not r or r.Position.Z >= Config.SafeZoneZ then
								vanish(d)
							else
								local to = Vector3.new(r.Position.X, 0, r.Position.Z) - d.Pos
								local dist = to.Magnitude
								local gk = math.clamp((now - (d.GrowStart or 0)) / 0.45, 0, 1)
								local grow = 0.25 + 0.75 * (1 - (1 - gk) ^ 3) + math.sin(gk * math.pi) * 0.12
								local look = (dist > 0.1) and to.Unit or nil
								if now < (d.HoldUntil or 0) then
									-- EMERGE (owner: "the disaster comes from the ground and climbs up and chases u"):
									-- it starts buried, hauls itself up out of the ground leaning forward with dirt
									-- spraying, straightens up, then glares at you a moment before it moves
									local ek = math.clamp((now - (d.GrowStart or now)) / EMERGE_TIME, 0, 1)
									local e = 1 - (1 - ek) ^ 3
									local heave = math.abs(math.sin(ek * math.pi * 3)) * (1 - ek) * 0.6 -- pulls, pulls, out
									local lift = -(d.Height or 12) * 1.05 * (1 - e) + heave
									local lean = CFrame.Angles(
										math.rad(28) * (1 - e) * math.sin(math.min(1, ek * 1.4) * math.pi),
										0,
										0
									)
									local k = ek >= 1 and math.sin(now * 14) * 0.03 or 0
									if ek < 1 and math.random() < 0.35 then
										d.Fx.Dust:Emit(3)
									end
									place(d, d.Pos, look, lift, 1 + k, 1 - k, lean)
								else
									local t = now - (d.ChaseStart or now)
									local lift, sy, sxz, rot, mult, landed = STYLE[d.Key](d, t)
									d.LastP = d.CurP or 0
									-- CHASE_PACE x the stage's recommended run speed (no rubber-banding);
									-- surges/dives are short bursts at 40% strength
									local speed = Config.ChaseWalk(d.Stage, (Ctx.carrySlow and Ctx.carrySlow[plr]) or 1)
									speed *= (1 + ((mult or 1) - 1) * 0.4)
									-- it leads the WAVE (Hazards.frontOf): right behind you, as fast as the wave;
									-- with no wave (forecast) it storms around the stage. Touching it catches you.
									local st = d.Stage
									local fz = Hazards and Hazards.frontOf and Hazards.frontOf(plr)
									if fz then
										-- (owner: "remove the heel thing" - no more riding ~12 studs behind you: it leads the wave
										-- front everywhere, like the Meadow always did; the wave decides the catch)
										local tooFast = Config.OutgrewStage(st, plr:GetAttribute("Speed"))
										local heel = -math.huge
										local slow = fz >= r.Position.Z - 3
										if slow then
											d.Roam = Vector3.new(r.Position.X, 0, r.Position.Z)
										else
											-- STALKS YOU (owner: "its launching that but its not chasing u" -> "Stalks you
											-- closely"): it runs right behind you, STALK studs back, hunting you down while it
											-- throws its strikes - never behind the wave front, and never close enough to
											-- touch you: the wave still decides the catch
											local stalk = r.Position.Z - (STALK_GAP + d.Radius)
											local z = math.max(fz - d.Radius * 0.8, stalk)
											if heel > -math.huge then
												z = math.max(z, heel)
											end
											d.Roam = Vector3.new(r.Position.X, 0, z)
										end
										d.RoamUntil = now + 0.2
										speed *= 2 -- keeps up with the wave front
										-- ...even when you're WAY faster than the stage (owner: "the sandstorm isn't even
										-- chasing me" at 64.5M speed - it was capped at the stage's own pace)
										-- (not once you've OUTGROWN the stage: then it's left behind at its own pace)
										local hum = plr.Character and plr.Character:FindFirstChildOfClass("Humanoid")
										if not tooFast then
											speed = math.max(speed, (hum and hum.WalkSpeed or 0) * 2.2)
										else
											speed = math.max(speed, (hum and hum.WalkSpeed or 0) * OUTGROWN_FOLLOW)
										end
									elseif Config.OutgrewStage(st, plr:GetAttribute("Speed")) then
										-- OUTGROWN (owner: "it stopped following me" - it used to wander off round the stage):
										-- it keeps running at you, just a bit slower than you, so it falls behind but
										-- still chases
										d.Roam = Vector3.new(r.Position.X, 0, r.Position.Z)
										d.RoamUntil = now + 0.2
										local hum = plr.Character and plr.Character:FindFirstChildOfClass("Humanoid")
										speed = math.max(speed, (hum and hum.WalkSpeed or 0) * OUTGROWN_FOLLOW)
									elseif not d.Roam or (d.Roam - d.Pos).Magnitude < 6 or now > (d.RoamUntil or 0) then
										local hw = Config.PathHalfWidth - 10
										local zHi = math.min(st.Z0, Config.SafeZoneZ) - 14
										d.Roam = Vector3.new(
											-hw + math.random() * hw * 2,
											0,
											st.Z1 + 12 + math.random() * math.max(1, zHi - st.Z1 - 12)
										)
										d.RoamUntil = now + 3 + math.random() * 2
									end
									local rt = d.Roam - d.Pos
									if rt.Magnitude > 0.1 then
										d.Pos += rt.Unit * math.min(rt.Magnitude, speed * 0.6 * dt)
										d.Pos = Vector3.new(
											math.clamp(d.Pos.X, -Config.PathHalfWidth + 4, Config.PathHalfWidth - 4),
											0,
											math.min(d.Pos.Z, Config.SafeZoneZ - 3)
										)
									end
									-- it is never BEHIND the (invisible) wave front: the wave decides the catch, so the
									-- disaster you see has to be the thing that gets you (owner: "im not even getting caught
									-- by anything, its just booting me" - it lagged behind its speed cap while the wave hit)
									-- ...but it RUSHES up to the wave instead of teleporting there (owner: "why does the disaster
									-- teleport closer when going back to the player after triggering a run" - an emergence spot
									-- behind the wave snapped it forward in one frame)
									if fz and d.Pos.Z < fz - d.Radius * 0.8 then
										local want = math.min(fz - d.Radius * 0.8, Config.SafeZoneZ - 3)
										local rush = math.max(speed * 3, 160) * dt
										d.Pos = Vector3.new(d.Pos.X, 0, math.min(want, d.Pos.Z + rush))
									end
									place(d, d.Pos, look, lift, sy * grow, sxz * grow, rot)
									if landed then
										d.Fx.Dust:Emit(14)
										FxEvent:FireAllClients("Shake", 0.45, 0.2, d.Pos)
									end
									if d.Key == "Storm" and now > (d.NextFlash or 0) then
										d.NextFlash = now + math.random(15, 30) / 10
										-- only for players near this disaster (not the whole server / the safe zone)
										for _, other in ipairs(Players:GetPlayers()) do
											local orr = rootOf(other)
											if
												orr
												and (orr.Position - d.Pos).Magnitude < 140
												and orr.Position.Z < Config.SafeZoneZ
											then
												FxEvent:FireClient(other, "Sound", "Thunder")
											end
										end
									end
								end
								-- touch = caught: flung back, egg dropped
								if
									now > (d.GraceUntil or 0)
									and dist < math.min(d.Radius, 11) * 0.75 + 1.5 + math.max(0, d.Radius - 11) * 0.8
									and (not lastCatch[plr] or now - lastCatch[plr] > 1)
								then
									lastCatch[plr] = now
									if Ctx.onHit then
										Ctx.onHit(plr, d.Kind, d.Pos, d.Stage)
									end
								end
								-- the old extra hazard attacks are OFF (THROW_HAZARDS)
								if THROW_HAZARDS and now >= (d.NextAttack or 0) then
									d.NextAttack = now
										+ (ATTACK_EVERY[d.Kind] or 2.5) / (1 + 0.08 * (d.Stage.Index - 1))
									Hazards.attack(d.Stage, plr)
								end
								if d.State == "Chase" and (not nd or dist < nd) then
									nearest, nd = d, dist
								end
							end
						end
					end
					-- the guardian: asleep, or awake at home glaring at the nearest of its disasters
					peekTick(g, now)
					if g.State == "Sleep" then
						place(g, g.Home, nil, sleepStyle(g, now))
					elseif g.State == "Watch" then
						local look = nearest and (nearest.Pos - g.Home) * Vector3.new(1, 0, 1) or Vector3.zero
						local f = look.Magnitude > 0.5 and look.Unit or nil
						place(
							g,
							g.Home,
							f,
							(G_FLOAT[g.Key] or 0) + math.abs(math.sin(now * 5)) * 0.8,
							1 + math.sin(now * 10) * 0.03,
							1,
							CFrame.identity
						)
						if not anyOut and #g.Queue == 0 then
							sleep(g)
						end
					end
				end)
				if not ok then
					warn("[Guardians] " .. tostring(key) .. ": " .. tostring(err))
				end
			end
		end
	end)
	Players.PlayerRemoving:Connect(function(plr)
		API.release(plr)
		lastCatch[plr] = nil
		frozenTok[plr] = nil
	end)
	return API
end
