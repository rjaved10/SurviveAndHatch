-- =====================================================================
--  SURVIVE & HATCH! - CONFIG  (ReplicatedStorage > Config)
--  Everything you might want to tweak lives here.
--  Paste your Game Pass / Developer Product IDs below (0 = not set yet).
-- =====================================================================
local Config = {}

Config.GameName = "Survive & Hatch!"

-- ---------------------------------------------------------------
-- ROBUX STORE
-- Create each one at create.roblox.com > your game > Monetization, paste its id here.
-- Set the SAME Robux price there as below (once an id is in, the shop shows Roblox's real price).
-- Store icons: UI/icon/MONETIZATION
-- ---------------------------------------------------------------

-- GAME PASSES (bought once, kept forever)
Config.GamePasses = {
	VIP = 2032670257,
	AutoCollect = 2033714261,
	FastHatch = 2034290257,
}

-- DEVELOPER PRODUCTS (can be bought again and again)
Config.Products = {
	-- cash packs (Shop > Money)
	Cash1 = 3718274519,
	Cash2 = 3718274555,
	Cash3 = 3718274589,
	Cash4 = 3718274631,
	Cash5 = 3718274660,
	Cash6 = 3718274731,
	-- speed packs (Shop > Speed)
	SpeedPack1 = 3718274785,
	SpeedPack2 = 3718274809,
	SpeedPack3 = 3718274856,
	SpeedPack4 = 3718274927,
	SpeedPack5 = 3718275063,
	SpeedPack6 = 3718275156,
	-- speed boosts (HUD pill: x2, then x4, x8 ...)
	SpeedX2 = 3718275482,
	SpeedX4 = 3718275579,
	SpeedX8 = 3718275620,
	SpeedX16 = 3718275683,
	SpeedX32 = 3718275775,
	SpeedX64 = 3718275908,
	SpeedX128 = 3718275948,
	-- quick hatch (an egg still hatching on your pen floor: "Hatch Now" instead of waiting)
	QuickHatch = 3718689127, -- Hatch Now, 50 R$ (group game)
	-- weapons (Gear Shop's purple Robux button): gives + equips it. Price = that weapon's Robux in Config.Weapons
	Weapon_NailBat = 0, -- "Weapon: Nail Bat", 29 R$
	Weapon_SteelBat = 0, -- "Weapon: Steel Bat", 79 R$
	Weapon_IceHammer = 0, -- "Weapon: Ice Hammer", 199 R$
	Weapon_LavaSword = 0, -- "Weapon: Lava Sword", 499 R$
	Weapon_StormAxe = 0, -- "Weapon: Storm Axe", 999 R$
	Weapon_CosmicBlade = 0, -- "Weapon: Cosmic Blade", 1999 R$
	Weapon_VoidScythe = 0, -- "Weapon: Void Scythe", 3499 R$
	-- trails bought with Robux (Trails Shop: the purple button; grants the trail + equips it). 0 = "coming soon"
	Trail_Sparkle = 3722297020,
	Trail_Fire = 3722297022,
	Trail_Hot = 3722297027,
	Trail_Ice = 3722297033,
	Trail_Toxic = 3722297036,
	Trail_Inferno = 3722297037,
	Trail_Rainbow = 3722297040,
	Trail_Galaxy = 3722297046,
	Trail_Legend = 3722297050,
	Trail_Reborn = 3722297052,
	Trail_Phoenix = 3722297058,
	Trail_Bubble = 3722299872,
	Trail_Candy = 3722299881,
	Trail_Lightning = 3722299888,
	Trail_Moonlight = 3722299891,
	Trail_Laser = 3722299900,
	Trail_Spooky = 3722299909,
	Trail_Money = 3722299914,
	Trail_Diamond = 3722299916,
	Trail_Void = 3722299922,
	-- (the weekly Featured egg bundles + gifts have their ids in Config.Featured.Bundles)
}

Config.QuickHatchPrice = 50 -- Robux (shown on the egg's "Hatch Now" prompt; set the SAME price on the product)

-- what each pass does + its price (Shop > Passes)
Config.PassInfo = {
	{
		Key = "VIP",
		Icon = "💎",
		Title = "VIP",
		Desc = "2x Cash forever, +2 speed and a VIP tag",
		Price = 399,
		Color = Color3.fromRGB(80, 200, 255),
	},
	{
		Key = "AutoCollect",
		Icon = "🧲",
		Title = "Auto Collect",
		Desc = "Pen cash goes straight to you",
		Price = 149,
		Color = Color3.fromRGB(90, 220, 120),
	},
	{
		Key = "FastHatch",
		Icon = "⏩",
		Title = "Faster Hatching",
		Desc = "Eggs in your pen grow 2x faster",
		Price = 249,
		Color = Color3.fromRGB(255, 120, 200),
	},
}

-- CASH PACKS grow with you: Base cash at the least, or Minutes of your pets' cash (halved 2026-10-18 - owner: "cash
-- packs give too much")
-- (Config.CashPackAmount) - so a pack is always worth buying, early or late
-- (Minutes of your income per pack - owner 2026-10-25: "the cash is wayy to much 25 for 200 billion" -> all /5)
Config.ProductInfo = {
	{ Key = "Cash1", Icon = "💵", Title = "Pocket Cash", Base = 200000, Minutes = 1, Price = 25 },
	{ Key = "Cash2", Icon = "💵", Title = "Small Cash", Base = 3.6e6, Minutes = 4.5, Price = 99 },
	{ Key = "Cash3", Icon = "💵", Title = "Big Cash", Base = 1.9e7, Minutes = 12, Price = 249 },
	{ Key = "Cash4", Icon = "💵", Title = "Mega Cash", Base = 6e7, Minutes = 30, Price = 599 },
	{ Key = "Cash5", Icon = "💵", Title = "Huge Cash", Base = 1.25e8, Minutes = 60, Price = 999 },
	{ Key = "Cash6", Icon = "💵", Title = "Insane Cash", Base = 6e8, Minutes = 240, Price = 3999 },
}
-- tidy amounts: 2 significant digits, rounded up
local function tidy(n)
	local mag = 10 ^ math.max(0, math.floor(math.log10(math.max(n, 1))) - 1)
	return math.ceil(n / mag) * mag
end
function Config.CashPackAmount(key, incomePerSec)
	for _, p in ipairs(Config.ProductInfo) do
		if p.Key == key then
			return tidy(math.max(p.Base, (tonumber(incomePerSec) or 0) * 60 * (p.Minutes or 0)))
		end
	end
	return 0
end

-- SPEED PACKS (Shop > Speed): fixed 👟 Speed per Robux pack, sized to the stage speeds
-- (Meadow 20 .. Cosmic 30K), so a pack is a real jump in what you can steal.
-- SPEED BOOSTS (HUD cyan pill): buy x2, then the pill offers x4, then x8 ... each one doubles
-- the speed you get per treadmill step. Price = Robux (set the SAME price on each product).
Config.SpeedBoosts = {
	{ Key = "SpeedX2", Mult = 2, Price = 3 },
	{ Key = "SpeedX4", Mult = 4, Price = 9 },
	{ Key = "SpeedX8", Mult = 8, Price = 29 },
	{ Key = "SpeedX16", Mult = 16, Price = 79 },
	{ Key = "SpeedX32", Mult = 32, Price = 149 },
	{ Key = "SpeedX64", Mult = 64, Price = 299 },
	{ Key = "SpeedX128", Mult = 128, Price = 499 },
}

-- speed packs GROW WITH YOU too: Speed + this share of the Speed you already have (Config.SpeedPackAmount), so
-- every pack climbs with every bit of Speed you gain (owner: "the +25K pack still shows flat +25K everything should
-- scale" - it used to be the BIGGER of the two, flat until your Speed passed it)
Config.SpeedPackInfo = {
	-- (owner 2026-10-24: "these prices need to be fair come on ... 699 for 44k thats it" - a pack used to add about
	-- your own Speed, i.e. ONE stage at best. Now each tier is a real jump: x your Speed on top (stages need ~4-7x the
	-- last one), so 79 = a boost, 249 = about a stage, 699 = about 2 stages, 1499 = 3, 1999 = 3-4, 2999 = 4+)
	{ Key = "SpeedPack1", Speed = 2000, Share = 1, Art = "shoe", Price = 79 },
	{ Key = "SpeedPack2", Speed = 10000, Share = 4, Art = "shoes2", Price = 249 },
	{ Key = "SpeedPack3", Speed = 50000, Share = 15, Art = "shoePile", Price = 699 },
	{ Key = "SpeedPack4", Speed = 250000, Share = 50, Art = "shoeMythic", Price = 1499 },
	{ Key = "SpeedPack5", Speed = 1500000, Share = 150, Art = "shoeChest", Price = 1999 },
	{ Key = "SpeedPack6", Speed = 10000000, Share = 500, Art = "vault", Price = 2999 },
}
function Config.SpeedPackAmount(key, speed)
	for _, p in ipairs(Config.SpeedPackInfo) do
		if p.Key == key then
			return tidy(p.Speed + math.max(0, tonumber(speed) or 0) * (p.Share or 0))
		end
	end
	return 0
end

Config.PremiumBonus = 1.1 -- Roblox Premium players get +10% coins
-- THE RUN (owner, 2026-10-21 - DESIGN_runs_and_bosses.md): carry up to SackSize eggs at once; walking through a
-- stage's entrance (its CHECKPOINT gate; the Meadow's is the safe line) BANKS them. Caught = unbanked eggs fly back.
Config.SackSize = 2 -- (owner 2026-10-21: start small - the Starter Satchel - and buy bigger backpacks)
-- SACK UPGRADES (the Gear Shop): +1 egg slot each, cash (old units - the money-scale block multiplies them), kept
-- through rebirths like weapons
-- each upgrade is a NEW backpack model you wear (Carry + BackpackModels), the starter is the Starter Satchel
Config.SackBaseName = "Starter Satchel"
Config.SackUpgrades = {
	{ Slots = 3, Cost = 2000, Name = "Adventure Sack" }, -- (the first few minutes)
	{ Slots = 4, Cost = 3e6, Name = "Explorer Pack" }, -- (around Frozen / Volcano)
	{ Slots = 5, Cost = 1e9, Name = "Expedition Jetpack" },
	{ Slots = 6, Cost = 1e12, Name = "Dragon Hoard" },
}
-- the GRAB WINDOW (owner: "u cant even grab 3 eggs at once the thing is gonna get u"): your first egg wakes the
-- guardian, but it only comes for you GrabWindow seconds later - rush for more eggs, or run
Config.GrabWindow = 5 -- (was 8: owner "a bit too generous")
-- each stage gets HARSHER on its own (owner: "how can i change it up" -> "easy and straight foward no extra steps"): the
-- grab window shrinks the deeper you go - Meadow 6 s .. Shadow 2 s
-- ...plus GrabPerEgg for every extra egg your bag holds (owner: "the time is too short u cant even grab 4 eggs" - a
-- flat 2-6 s didn't leave time to fill a bigger bag): a 4-egg bag gets ~11.5 s in the Meadow, ~9.5 s in Shadow
Config.GrabPerEgg = 2.5
function Config.GrabWindowFor(stage, slots)
	local n = #(Config.Stages or {})
	local i = stage and stage.Index or 1
	local k = n > 1 and (i - 1) / (n - 1) or 0
	return 4 - 2 * math.clamp(k, 0, 1) + Config.GrabPerEgg * math.max(0, (slots or 1) - 1)
end
-- HEAT: each egg after the first = +15% disaster (more strikes, aimed ones sooner, and they hunt fast runners too)
Config.HeatPerEgg = 0.15
Config.HeatMax = 1.5
Config.HeatMaxStorm = 1.25 -- (a live forecast storm is already angry: heat adds less on top)
-- BOSS GATES (DESIGN_runs_and_bosses.md "New boss fight system"; GameServer BossFights + client BossClient): at the end of
-- the stage the boss's guardian blocks the way on (Gate = the next stage) until you beat it - once per rebirth. You go
-- in through the boss gate with whoever's there; the fight is in a closed arena up in the sky over the stage.
-- Readable attacks (a wind-up + a ground marker -> dodge), phases at 66% / 33% (faster; in the last one its disaster
-- joins in), and STUN windows after its big attacks = when you and your pets do real damage. Hit it with your bat.
-- Timeline seconds are the boss's own; HP is per fighter (more fighters = more HP).
Config.BossSoloBonus = 60 -- (seconds added to a boss's Time when you fight it alone)
-- REMATCHES (owner 2026-10-29, a friend's idea: "fight the old bosses again for like a bonus"): a boss you've beaten
-- stays beaten (its gate stays open) but its shrine still lets you fight it again - once every RematchCooldown
-- seconds per boss - for a cash prize of RematchCashSecs seconds of your income. No boss egg for a rematch.
Config.BossRematch = { Cooldown = 600, CashSecs = 300 }
-- DIFFICULTY (owner: "make sure u can actually beat the boss with the recommended thing and if u dont its harder" +
-- "people have the recommended weapon but its hard for them"): every boss's HP x HPMult; each rebirth adds only
-- RebirthHP (was +25%: weapons don't grow with rebirths, so a few rebirths in even the recommended weapon lost).
-- Under the stage's recommended SPEED your hits are weaker: damage x (your speed / recommended), at least MinMult.
Config.BossBalance = { HPMult = 0.8, RebirthHP = 0.1, MinMult = 0.25 }
Config.Bosses = {
	Volcano = {
		Name = "Molten Guardian",
		Icon = "🌋",
		Gate = "Storm", -- (the stage it keeps you out of)
		-- HP (one fighter; + 70% per extra fighter, + 25% per rebirth) - tuned 2026-10-25 (owner: "u need more powerful
		-- weapons") with a sim of this fight's timing: a SOLO player with the recommended Weapon (+ 2 Epic pets) wins in
		-- ~90 s of decent play; a Nail Bat in ~130 s; the plain Bat runs out of Time (a soft wall - bring a friend)
		HP = 68000,
		Weapon = "SteelBat", -- the recommended weapon (the summoning circle shows it + how strong YOURS is)
		Scale = 1.7, -- (the guardian model, bigger - owner: "keep the boss the same size")
		Time = 150, -- seconds before it wins
		Color = Color3.fromRGB(255, 120, 40),
		-- attacks: Windup (telegraph), then the hit; Stun = seconds it's stunned after (the hit window)
		Attacks = {
			LavaSlam = { Element = "Lava", Name = "LAVA SLAM", Windup = 1.2, Damage = 30, Stun = 3.2, Phase = 1 },
			MeteorRain = {
				Element = "Lava",
				Name = "METEOR RAIN",
				Windup = 1.4,
				Damage = 25,
				Count = 7,
				Radius = 8,
				Phase = 1,
			},
			FlameSweep = {
				Element = "Lava",
				Name = "FLAME SWEEP",
				Windup = 1.0,
				Damage = 25,
				Length = 46,
				Angle = 100,
				Phase = 1,
			},
			Eruption = {
				Element = "Lava",
				Name = "ERUPTION",
				Windup = 1.3,
				Damage = 30,
				Lines = 5,
				Width = 9,
				Stun = 2.4,
				Phase = 2,
			},
			-- it jumps sky-high and crashes down on you: its shadow grows where it'll land - run!
			LeapSlam = { Name = "LEAP SLAM", Windup = 1.9, Damage = 40, Radius = 17, Stun = 2.8, Phase = 1 },
		},
		Disaster = true, -- (phase 3: the Volcano's own meteor monster rolls in and charges across the arena)
	},
	-- THE VENOM SERPENT (owner-approved design 2026-10-25): a giant king cobra on a jungle island in a toxic swamp.
	-- (owner: "dont they all do the same moves" - every boss's moves are a DIFFERENT thing to do, not the Volcano's
	-- shapes re-coloured) Fang Strike (it lunges itself down a lane - sidestep), Poison Spit (pools that stay ~4 s -
	-- area denial), Burrow (it dives in, a bulge TRACKS you - keep moving - then it bursts up where it stopped),
	-- Constrict (its body rings you and SHRINKS - get out through the closing gap; then it's dizzy = the hit window).
	-- Phase 2: the swamp floods the arena's edge. Phase 3: it spits twice as often + the Jungle's disaster charges in.
	Jungle = {
		Name = "Venom Serpent",
		Icon = "🐍",
		Gate = "Abyss",
		-- (sim, like the Volcano's: Lava Sword solo ~90 s; Steel Bat ~145 s = out of Time unless you play really well /
		-- bring a friend)
		HP = 90000,
		Weapon = "LavaSword",
		Scale = 1.7,
		Time = 120,
		Color = Color3.fromRGB(110, 255, 70), -- (toxic green)
		Attacks = {
			-- it rears back, then LUNGES along a lane at you (Length = how far past you it goes, Width = the lane)
			FangStrike = { Name = "FANG STRIKE", Windup = 1.3, Damage = 30, Width = 11, Dash = 0.3, Phase = 1 },
			-- glowing pools at everyone's feet (+ spares), they STAY Linger s and sting every 0.5 s (Tick damage)
			PoisonSpit = {
				Name = "POISON SPIT",
				Windup = 1.3,
				Damage = 15,
				Tick = 10,
				Count = 3,
				Radius = 7,
				Linger = 4,
				Phase = 1,
				Weight3 = 2, -- (phase 3: twice as likely)
			},
			-- it dives under; the bulge follows its target (Speed studs/s, for Follow s), stops (Lock s), then BURSTS up
			Burrow = {
				Name = "BURROW",
				Windup = 1.0,
				Damage = 30,
				Speed = 22,
				Follow = 2.5,
				Lock = 0.6,
				Radius = 9,
				Phase = 1,
			},
			-- its body rings a player (R0 studs) and squeezes to R1 over Squeeze s; one GAP stays open till GapClose s
			-- before the crush; touching the body or staying inside = hit. Windup includes the squeeze. Then DIZZY.
			Constrict = {
				Name = "CONSTRICT",
				Windup = 3.2,
				Squeeze = 2.2,
				GapClose = 0.5,
				Gap = 55, -- (degrees)
				R0 = 18,
				R1 = 4,
				Damage = 35,
				Stun = 3,
				Phase = 1,
			},
		},
		-- HAZARD (phase 2+): the swamp floods the arena's outer edge (Warn s of warning, then Dur s; again Every s)
		Hazard = { Kind = "Flood", Phase = 2, Width = 10, Warn = 1.5, Dur = 12, Every = 24, Tick = 10 },
		Disaster = true, -- (phase 3: the Jungle's own disaster monster charges across the arena)
	},
	-- THE CRYSTAL GOLEM (2026-10-25): a hulking stone golem with crystal fists on a crystal-cave platform. Prism Laser
	-- (a beam from its chest ROTATES slowly round - run round with it), Crystal Prison (a cage of crystal walls round you
	-- with ONE gap open ~1.5 s - get out through it), Mirror Shards (shards fired out BOUNCE off the arena edge - weave
	-- through them), Crystal Tremor (the floor lights up in tiles: stand on a WHITE one when the red ones shatter; then
	-- it's drained = the hit window). Phase 2: 2 laser beams. Phase 3: the rim's crystal pillars fire shards at you too
	-- + the Crystal's disaster charges in.
	Crystal = {
		Name = "Crystal Golem",
		Icon = "💎",
		Gate = "Wasteland",
		HP = 116000, -- (sim: Storm Axe solo ~95 s; Lava Sword ~120 s = only just, with good play; Steel Bat: no)
		Weapon = "StormAxe",
		Scale = 1.7,
		Time = 125,
		Color = Color3.fromRGB(170, 110, 255), -- (crystal purple; Color2 = the cyan glow)
		Color2 = Color3.fromRGB(120, 240, 255),
		Attacks = {
			-- Sweep = s the beam takes to sweep Arc degrees; Beams = 1 (2 from phase 2)
			PrismLaser = {
				Name = "PRISM LASER",
				Windup = 1.6,
				Damage = 25,
				Sweep = 3,
				Arc = 200,
				Length = 72,
				Width = 5,
				Phase = 1,
			},
			-- a cage (Radius) round each player (max 3): the walls rise at Windup - Live s, the gap shuts GapClose s before
			-- it shatters at the hit; touching a wall or being inside when it shatters = hit
			CrystalPrison = {
				Name = "CRYSTAL PRISON",
				Windup = 2.8,
				Live = 1.9,
				GapClose = 0.4,
				Gap = 60, -- (degrees)
				Radius = 8,
				Damage = 30,
				Phase = 1,
			},
			-- Shots (+ phase) shards fly out at Speed and bounce off the arena's edge for Life s; one hit per person
			MirrorShards = {
				Name = "MIRROR SHARDS",
				Windup = 1.0,
				Damage = 22,
				Shots = 6,
				Speed = 30,
				Life = 3.6,
				Phase = 1,
			},
			-- the floor becomes Tile-stud tiles: red ones shatter at the hit, the white (safe) ones don't. Then DRAINED.
			CrystalTremor = {
				Name = "CRYSTAL TREMOR",
				Windup = 2.8,
				Damage = 35,
				Tile = 12,
				Extra = 3,
				Stun = 3.2,
				Phase = 1,
			},
		},
		-- HAZARD (phase 3): every Every s, Shots of the rim's crystal pillars fire a shard at someone (a circle - move)
		Hazard = { Kind = "Pillars", Phase = 3, Every = 5, Warn = 1.2, Shots = 3, Radius = 6, Damage = 20, Pillars = 8 },
		Disaster = true,
	},
	-- THE SHADOW KING (2026-10-25): the FINAL boss - its gate stands at the FRONT of the Shadow stage: beat it to
	-- get into Shadow (owner 2026-10-25). The trophy fight: beat it once = you're the
	-- new king (its egg + the crown moment). Shadow Hands (a hand's shadow FOLLOWS you, stops, then grabs - keep moving,
	-- then step off it), Darkness (only a little light round you; it strikes from the dark - glowing eyes give each strike
	-- away), Crown Blades (blades orbit OUT in a spiral - move with the gaps), Void Slam (it appears in the middle and
	-- PULLS everyone in - run outward against it - then slams the middle; then it's exhausted = the hit window). Phase 2:
	-- 2 shadow CLONES (only the real one takes damage; their blades + slams hurt). Phase 3: the arena SHRINKS + the
	-- disaster charges.
	Shadow = {
		Name = "Shadow King",
		Icon = "👑",
		Final = true, -- (the last boss: its gate stands at the FRONT of Shadow - beat it to get in - owner 2026-10-25)
		Gate = "Shadow",
		HP = 208000, -- (sim: Cosmic Blade solo ~120 s; Storm Axe ~165 s = out of Time unless you play really well)
		Weapon = "VoidScythe", -- (owner 2026-10-29: "make the rec weapon the scythe for the last boss")
		Scale = 2,
		Time = 185, -- (it now locks Shadow: Storm Axe solo ~165 s has to be beatable too, not only the Cosmic Blade)
		Intro = 5.2, -- (a longer intro: the camera pans the void before it rises)
		Color = Color3.fromRGB(180, 90, 255),
		Attacks = {
			-- a hand's shadow under each player follows them (Speed) for Follow s, stops (Lock s), then the hand grabs
			ShadowHands = {
				Name = "SHADOW HANDS",
				Windup = 0.6,
				Damage = 25,
				Speed = 20,
				Follow = 1.5,
				Lock = 0.5,
				Radius = 6,
				Phase = 1,
			},
			-- the arena goes dark for Dur s; Strikes (+ phase) strikes land at people's spots, each Warn s after its glow
			Darkness = {
				Name = "DARKNESS",
				Windup = 1.0,
				Damage = 22,
				Dur = 4,
				Strikes = 4,
				Warn = 0.75,
				Radius = 7,
				Phase = 1,
			},
			-- Blades (+ phase) blades orbit out from it (Spin rad/s) at Speed studs/s - one hit each
			CrownBlades = {
				Name = "CROWN BLADES",
				Windup = 1.2,
				Damage = 25,
				Blades = 4,
				Spin = 1.6,
				Speed = 26,
				Phase = 1,
			},
			-- it appears in the middle; for the last Pull s of the wind-up everyone's dragged in (PullSpeed studs/s - run
			-- outward); then it slams Radius round the middle (its clones slam their own spots)
			VoidSlam = {
				Name = "VOID SLAM",
				Windup = 3.4,
				Pull = 2.2,
				PullSpeed = 13,
				Damage = 35,
				Radius = 20,
				CloneRadius = 13,
				Stun = 3.4,
				Phase = 1,
			},
		},
		Clones = 2, -- (phase 2+)
		-- HAZARD (phase 3): the void eats the arena's edge - all but the middle Radius studs (for good)
		Hazard = { Kind = "Shrink", Phase = 3, Radius = 42, Warn = 2, Tick = 12 },
		Disaster = true,
	},
}
-- BADGES (GameServer Badges): make each in Creator Hub (Survive & Hatch > Associated Items > Badges > Create) and paste
-- its id here - 0 = not made yet (skipped). Icons: Desktop/SurviveAndHatch/Badges/*.png
Config.Badges = {
	Welcome = 4101127552939185, -- joined the game
	Boss = {
		Volcano = 1965869049542182,
		Jungle = 445902619166141,
		Crystal = 4032476108263700,
		Shadow = 4356806233805787,
	}, -- beat the Molten Guardian / Venom Serpent / Crystal Golem / Shadow King
	Rebirth = { { 1, 86422906372332 }, { 5, 3866151597067094 }, { 10, 3232549135280518 }, { 25, 2965396640431127 } }, -- { rebirths, badge id }
}
Config.BossByGate = {}
for key, b in pairs(Config.Bosses) do
	b.Key = key
	Config.BossByGate[b.Gate] = b -- (every boss locks its gate stage - the Shadow King too: beat it to enter Shadow)
end
-- the Crystal Golem's MIRROR SHARDS: where a shard is after travelling dist from p (flat, from the arena's centre) along
-- d, bouncing off the arena's round edge (radius R) - the server's hit check and every screen use this same path
function Config.BossBounce(p, d, dist, R)
	for _ = 1, 12 do
		local b = p:Dot(d)
		local c = p:Dot(p) - R * R
		local step = -b + math.sqrt(math.max(0, b * b - c))
		if dist <= step then
			return p + d * dist
		end
		p += d * step
		local n = p.Magnitude > 0 and p.Unit or Vector3.new(1, 0, 0)
		d = (d - n * 2 * d:Dot(n)).Unit
		dist -= step
		p -= n * 0.01
	end
	return p
end
-- the WEAPON CHECK (the summoning circle): the boss's recommended weapon, yours, and how strong yours is next to it
-- (% of its Damage: 100% = strong enough). Returns recDef, yourDef, pct (nil if the boss has no Weapon)
function Config.BossWeaponCheck(bossKey, weaponKey)
	local b = Config.Bosses[bossKey]
	local byKey = Config.WeaponByKey or {}
	local rec = b and b.Weapon and byKey[b.Weapon]
	if not rec then
		return nil
	end
	local mine = byKey[weaponKey or "Bat"] or (Config.Weapons and Config.Weapons[1])
	local pct = math.floor(100 * ((mine and mine.Damage) or 1) / math.max(rec.Damage or 1, 0.01) + 0.5)
	return rec, mine, pct
end
Config.BossFight = {
	ArenaRadius = 64, -- studs (a round rock island in a lava sea)
	ArenaHeight = 1600, -- how high over its stage the arena floats
	PlayerHP = 100,
	BatHit = 100, -- damage of one bat hit (x the weapon's Damage)
	StunMult = 4, -- bat + pets hit this much harder while it's stunned
	PetHit = 40, -- one pet's hit (x its rarity step, see BossFights) - pets only attack during stun windows
	Reach = 14, -- studs from the boss's edge your bat reaches
	Walk = 30, -- everyone's walk speed in the arena (the same for all: dodging is the skill, not your Speed)
	BossWalk = 14, -- how fast the boss stomps after you between attacks (studs/s)
	JoinWindow = 8, -- (old pad flow)
	LobbyTime = 15, -- the lobby card: seconds until the fight starts (or as soon as everyone in it presses READY)
	LateJoin = 30, -- you can still join a fight this many seconds in
}
-- extra admins (Roblox user ids). The game owner (group rank 255) is always admin.
Config.AdminIds = { 369252717 } -- Axcertyy (ChaosityOnEverything 3583453329 removed - owner, 2026-10-18; rank 254 group Admins no longer get it automatically)
Config.AdminNames = {} -- (optional) usernames; user ids above are safer
-- (the old round-based game's settings - rounds, queue pads, sea islands, map voting, difficulties, diamonds, ranks -
-- were removed 2026-10-20: owner "clean leftovers"; they're in git history)
-- pen levels: a cash multiplier, luck, offline hours and the price. Pet slots DON'T grow with the pen
-- (owner: more slots only from "+1 EQUIP" in the pets window); Slots = the base every pen has
-- (balanced by a progression sim: a free player reaches Shadow in ~35 h, an upgrade every 30-90 min.
--  Treadmill steps grow ~5x a level so speed keeps up with the stage speeds - see tools/econ_sim notes)
Config.PenLevels = { -- Luck = % better odds for rare pets, Offline = hours your pets earn while you're away
	-- (the first upgrades are cheap and big so a new player FEELS them: it was +15% cash for $3,000)
	{ Slots = 3, Mult = 1, Cost = 0, Luck = 0, Offline = 2 },
	{ Slots = 3, Mult = 1.25, Cost = 4200, Luck = 0, Offline = 2 },
	{ Slots = 3, Mult = 1.4, Cost = 110000, Luck = 2, Offline = 3 },
	{ Slots = 3, Mult = 1.6, Cost = 2.9e6, Luck = 3, Offline = 3 },
	{ Slots = 3, Mult = 1.75, Cost = 3.8e7, Luck = 5, Offline = 4 },
	{ Slots = 3, Mult = 2.0, Cost = 2e8, Luck = 6, Offline = 4 },
	{ Slots = 3, Mult = 2.3, Cost = 1e9, Luck = 8, Offline = 5 },
	{ Slots = 3, Mult = 2.6, Cost = 4e9, Luck = 10, Offline = 6 },
	{ Slots = 3, Mult = 3.0, Cost = 1.5e10, Luck = 12, Offline = 7 },
	{ Slots = 3, Mult = 3.5, Cost = 5e10, Luck = 15, Offline = 8 },
	{ Slots = 3, Mult = 4.0, Cost = 1.8e11, Luck = 18, Offline = 10 },
	{ Slots = 3, Mult = 5.0, Cost = 5e11, Luck = 25, Offline = 12 },
	-- (late game: past the old max)
	{ Slots = 3, Mult = 6.0, Cost = 2e12, Luck = 28, Offline = 13 },
	{ Slots = 3, Mult = 7.5, Cost = 7.5e12, Luck = 31, Offline = 14 },
	{ Slots = 3, Mult = 9.0, Cost = 3e13, Luck = 34, Offline = 15 },
	{ Slots = 3, Mult = 11.0, Cost = 1.2e14, Luck = 37, Offline = 16 },
	{ Slots = 3, Mult = 13.5, Cost = 5e14, Luck = 40, Offline = 18 },
	{ Slots = 3, Mult = 16.0, Cost = 2e15, Luck = 45, Offline = 20 },
}
-- money a pet makes per second in your pen (better + higher level pets earn more)

Config.FriendBoost = 10 -- +% coins for every friend playing in the same server...
Config.FriendBoostMax = 4 -- ...counting up to this many friends (so +40% max)

-- ---------------------------------------------------------------
-- Disasters  (Tier decides which egg survivors win)
-- ---------------------------------------------------------------
Config.Disasters = {
	Meteor = {
		Name = "Meteor Shower",
		Icon = "☄️",
		Tier = 2,
		Color = Color3.fromRGB(255, 120, 40),
		Tip = "Watch the sky - dodge the red circles!",
		Hints = { "✨ Strange lights are streaking across the sky...", "🔭 Something big is falling from space..." },
		HintFx = { Sound = "Fire" },
	},
	Tsunami = {
		Name = "Tsunami",
		Icon = "🌊",
		Tier = 2,
		Color = Color3.fromRGB(60, 160, 255),
		Tip = "Climb the tallest building - NOW!",
		Hints = {
			"🌊 The sea is pulling away from the beach...",
			"🐟 Fish are flopping on the sand... the water is coming back BIG!",
		},
		HintFx = { Sound = "Water" },
	},
	Tornado = {
		Name = "Tornado",
		Icon = "🌪️",
		Tier = 2,
		Color = Color3.fromRGB(170, 170, 190),
		Tip = "Keep your distance from the funnel!",
		Hints = { "🌬️ The wind is picking up...", "🌀 The clouds above are starting to spin..." },
		HintFx = { Sound = "Wind", Dark = true },
	},
	Quake = {
		Name = "Earthquake",
		Icon = "💥",
		Tier = 1,
		Color = Color3.fromRGB(190, 140, 90),
		Tip = "Stay out of buildings and away from cracks!",
		Hints = { "☕ Cups are rattling on the tables...", "🐕 All the animals are running away..." },
		HintFx = { Sound = "Rumble", Shake = true },
	},
	Volcano = {
		Name = "Volcano Eruption",
		Icon = "🌋",
		Tier = 3,
		Color = Color3.fromRGB(255, 70, 30),
		Tip = "Lava is rising - get as high as you can!",
		Hints = { "♨️ The ground feels really hot...", "💨 Smoke is rising out of the sea..." },
		HintFx = { Sound = "Rumble", Shake = true },
	},
	Lightning = {
		Name = "Lightning Storm",
		Icon = "⚡",
		Tier = 2,
		Color = Color3.fromRGB(255, 235, 90),
		Tip = "Keep moving - yellow rings mean a strike!",
		Hints = { "☁️ Dark clouds are gathering...", "⚡ The air feels charged... your hair is standing up!" },
		HintFx = { Sound = "Thunder", Dark = true },
	},
	AcidRain = {
		Name = "Acid Rain",
		Icon = "☣️",
		Tier = 1,
		Color = Color3.fromRGB(140, 255, 80),
		Tip = "Get under a roof!",
		Hints = { "🧪 The clouds look... green?", "👃 It smells like chemicals out here..." },
		HintFx = { Sound = "Rain", Dark = true },
	},
	Blizzard = {
		Name = "Blizzard",
		Icon = "❄️",
		Tier = 1,
		Color = Color3.fromRGB(200, 235, 255),
		Tip = "Stay near a campfire and dodge icicles!",
		Hints = { "🥶 It's getting really, really cold...", "❄️ A few snowflakes are starting to fall..." },
		HintFx = { Sound = "Wind" },
	},
	Sandstorm = {
		Name = "Sandstorm",
		Icon = "🏜️",
		Tier = 1,
		Color = Color3.fromRGB(230, 190, 120),
		Tip = "Hold your ground - don't get blown off!",
		Hints = { "🏜️ Dust is blowing in from far away...", "😷 It's getting hard to see..." },
		HintFx = { Sound = "Wind" },
	},
	BlackHole = {
		Name = "Black Hole",
		Icon = "🕳️",
		Tier = 3,
		Color = Color3.fromRGB(150, 80, 255),
		Tip = "RUN! Don't get pulled in!",
		Hints = { "🌌 The stars are disappearing one by one...", "🧲 Everything feels... lighter?" },
		HintFx = { Sound = "Void", Dark = true },
	},
}
Config.Disasters.FlashFlood = {
	Name = "Flash Flood",
	Icon = "💧",
	Tier = 2,
	Color = Color3.fromRGB(70, 150, 230),
	Tip = "Get to high ground FAST - the current drags you!",
	Hints = {
		"🌧️ It's been raining up in the hills for days...",
		"🏞️ A loud roar is coming down the valley...",
	},
	HintFx = { Sound = "Rain", Dark = true },
}

-- ---------------------------------------------------------------
-- Eggs & pets
-- Boost  = % more coins
-- Perk   = Speed (+walk speed) / Jump (+jump power) / Health (+max HP)
--          Regen (HP healed per second in rounds) / Shield (blocks this
--          much damage every round)
-- Resist = takes less damage from one kind of disaster (see Elements)
-- ---------------------------------------------------------------
-- v17: one egg per stage (in stage order), then the limited eggs
Config.EggOrder = {
	"Meadow",
	"Desert",
	"Frozen",
	"Volcano",
	"Storm",
	"Cosmic",
	"Jungle",
	"Abyss",
	"Candy",
	"Crystal",
	"Wasteland",
	"Shadow",
	"Thunderstorm",
	"Secret",
}
Config.StageEggOrder = {
	"Meadow",
	"Desert",
	"Frozen",
	"Volcano",
	"Storm",
	"Cosmic",
	"Jungle",
	"Abyss",
	"Candy",
	"Crystal",
	"Wasteland",
	"Shadow",
}
Config.LimitedEggOrder = { "Thunderstorm" } -- (the Secret Egg is out of the game - owner 2026-10-27; its pets stay defined so old saves still load)
Config.Eggs = {
	Meadow = {
		Tier = 1,
		DisplayName = "Meadow Egg",
		Price = 1800,
		Color = Color3.fromRGB(255, 244, 214),
		Spots = Color3.fromRGB(120, 210, 110),
		Pets = {
			{
				Name = "Puppy",
				Rarity = "Common",
				Chance = 26.74,
				Boost = 15,
				Kind = "Dog",
				C1 = Color3.fromRGB(205, 150, 95),
				C2 = Color3.fromRGB(250, 230, 200),
				Perk = "Health",
				PerkValue = 5,
				Resist = "Quake",
				ResistValue = 5,
			},
			{
				Name = "Ladybug",
				Rarity = "Common",
				Chance = 26.74,
				Boost = 15,
				Kind = "Slime",
				C1 = Color3.fromRGB(220, 40, 40),
				C2 = Color3.fromRGB(30, 30, 30),
			},
			{
				Name = "Kitty",
				Rarity = "Uncommon",
				Chance = 16.04,
				Boost = 60,
				Kind = "Cat",
				C1 = Color3.fromRGB(255, 165, 80),
				C2 = Color3.fromRGB(255, 240, 220),
				Resist = "Acid",
				ResistValue = 5,
			},
			{
				Name = "Hedgehog",
				Rarity = "Uncommon",
				Chance = 16.04,
				Boost = 60,
				Kind = "Bunny",
				C1 = Color3.fromRGB(150, 110, 80),
				C2 = Color3.fromRGB(255, 245, 220),
			},
			{
				Name = "Bunny",
				Rarity = "Rare",
				Chance = 8.02,
				Boost = 300,
				Kind = "Bunny",
				C1 = Color3.fromRGB(245, 245, 250),
				C2 = Color3.fromRGB(255, 190, 210),
				Perk = "Speed",
				PerkValue = 1,
				Resist = "Quake",
				ResistValue = 6,
			},
			{
				Name = "Sprout Deer",
				Rarity = "Epic",
				Chance = 4.28,
				Boost = 1500,
				Kind = "Unicorn",
				C1 = Color3.fromRGB(200, 150, 100),
				C2 = Color3.fromRGB(255, 180, 210),
			},
			{
				Name = "Sunny Fox",
				Rarity = "Legendary",
				Chance = 1.6,
				Boost = 12000,
				Kind = "Fox",
				C1 = Color3.fromRGB(255, 200, 50),
				C2 = Color3.fromRGB(255, 250, 230),
				Perk = "Speed",
				PerkValue = 1,
				Resist = "Fire",
				ResistValue = 8,
			},
			{
				Name = "Rainbow Slime",
				Rarity = "Mythic",
				Chance = 0.535,
				Boost = 80000,
				Kind = "Slime",
				C1 = Color3.fromRGB(255, 90, 200),
				C2 = Color3.fromRGB(90, 220, 255),
				Resist = "All",
				ResistValue = 3,
			},
		},
	},
	Desert = {
		Tier = 2,
		DisplayName = "Desert Egg",
		Price = 33000,
		Color = Color3.fromRGB(240, 205, 140),
		Spots = Color3.fromRGB(200, 120, 60),
		Pets = {
			{
				Name = "Sand Bunny",
				Rarity = "Common",
				Chance = 35.71,
				Boost = 20,
				Kind = "Bunny",
				C1 = Color3.fromRGB(230, 200, 150),
				C2 = Color3.fromRGB(255, 240, 215),
				Perk = "Speed",
				PerkValue = 1,
				Resist = "Wind",
				ResistValue = 10,
			},
			{
				Name = "Cactus Slime",
				Rarity = "Uncommon",
				Chance = 21.43,
				Boost = 78,
				Kind = "Slime",
				C1 = Color3.fromRGB(90, 170, 80),
				C2 = Color3.fromRGB(255, 120, 170),
				Perk = "Health",
				PerkValue = 10,
				Resist = "Fire",
				ResistValue = 15,
			},
			{
				Name = "Scarab",
				Rarity = "Uncommon",
				Chance = 21.43,
				Boost = 78,
				Kind = "Slime",
				C1 = Color3.fromRGB(40, 170, 160),
				C2 = Color3.fromRGB(230, 180, 60),
			},
			{
				Name = "Tumble Armadillo",
				Rarity = "Rare",
				Chance = 10.71,
				Boost = 390,
				Kind = "Bear",
				C1 = Color3.fromRGB(190, 140, 90),
				C2 = Color3.fromRGB(230, 200, 150),
			},
			{
				Name = "Desert Fox",
				Rarity = "Epic",
				Chance = 5.71,
				Boost = 2000,
				Kind = "Fox",
				C1 = Color3.fromRGB(225, 160, 90),
				C2 = Color3.fromRGB(255, 235, 200),
				Perk = "Speed",
				PerkValue = 1,
				Resist = "Wind",
				ResistValue = 20,
			},
			{
				Name = "Mirage Cobra",
				Rarity = "Legendary",
				Chance = 2.14,
				Boost = 16000,
				Kind = "Cobra",
				C1 = Color3.fromRGB(240, 190, 70),
				C2 = Color3.fromRGB(60, 160, 170),
			},
			{
				Name = "Sun Hawk",
				Rarity = "Legendary",
				Chance = 2.14,
				Boost = 16000,
				Kind = "Bird",
				C1 = Color3.fromRGB(200, 120, 50),
				C2 = Color3.fromRGB(255, 215, 90),
				Perk = "Jump",
				PerkValue = 8,
				Resist = "Fire",
				ResistValue = 25,
			},
			{
				Name = "Golden Sphinx",
				Rarity = "Mythic",
				Chance = 0.714,
				Boost = 100000,
				Kind = "Cat",
				C1 = Color3.fromRGB(215, 175, 100),
				C2 = Color3.fromRGB(150, 95, 50),
				Perk = "Speed",
				PerkValue = 2,
				Resist = "All",
				ResistValue = 8,
			},
		},
	},
	Frozen = {
		Tier = 3,
		DisplayName = "Frozen Egg",
		Price = 550000,
		Color = Color3.fromRGB(215, 240, 255),
		Spots = Color3.fromRGB(110, 180, 255),
		Pets = {
			{
				Name = "Penguin",
				Rarity = "Common",
				Chance = 45.35,
				Boost = 25,
				Kind = "Penguin",
				C1 = Color3.fromRGB(40, 45, 60),
				C2 = Color3.fromRGB(245, 245, 250),
				Perk = "Health",
				PerkValue = 15,
				Resist = "Cold",
				ResistValue = 40,
			},
			{
				Name = "Frost Lemming", -- (2026-10-17: was "Snow Seal" - one per animal per egg)
				Rarity = "Uncommon",
				Chance = 27.21,
				Boost = 100,
				Kind = "Rat",
				C1 = Color3.fromRGB(240, 245, 255),
				C2 = Color3.fromRGB(170, 200, 230),
			},
			{
				Name = "Frost Owl",
				Rarity = "Rare",
				Chance = 13.61,
				Boost = 510,
				Kind = "Owl",
				C1 = Color3.fromRGB(200, 225, 245),
				C2 = Color3.fromRGB(120, 170, 230),
				Perk = "Shield",
				PerkValue = 20,
				Resist = "Cold",
				ResistValue = 30,
			},
			{
				Name = "Ice Yak",
				Rarity = "Epic",
				Chance = 7.26,
				Boost = 2500,
				Kind = "Bear",
				C1 = Color3.fromRGB(120, 150, 190),
				C2 = Color3.fromRGB(200, 235, 255),
			},
			{
				Name = "Ice Wolf",
				Rarity = "Legendary",
				Chance = 2.72,
				Boost = 20000,
				Kind = "Wolf",
				C1 = Color3.fromRGB(190, 220, 245),
				C2 = Color3.fromRGB(245, 250, 255),
				Perk = "Speed",
				PerkValue = 2,
				Resist = "Cold",
				ResistValue = 35,
			},
			{
				Name = "Mammoth",
				Rarity = "Legendary",
				Chance = 2.72,
				Boost = 20000,
				Kind = "Bear",
				C1 = Color3.fromRGB(130, 90, 60),
				C2 = Color3.fromRGB(210, 240, 255),
			},
			{
				Name = "Polar Bear",
				Rarity = "Mythic",
				Chance = 0.907,
				Boost = 140000,
				Kind = "Bear",
				C1 = Color3.fromRGB(245, 248, 255),
				C2 = Color3.fromRGB(60, 60, 70),
				Perk = "Health",
				PerkValue = 25,
				Resist = "Cold",
				ResistValue = 45,
			},
			{
				Name = "Frost Phoenix",
				Rarity = "Cosmic",
				Chance = 0.227,
				Boost = 1000000,
				Kind = "Bird",
				C1 = Color3.fromRGB(150, 210, 255),
				C2 = Color3.fromRGB(240, 250, 255),
				Perk = "Speed",
				PerkValue = 2,
				Resist = "All",
				ResistValue = 12,
			},
		},
	},
	Storm = {
		Tier = 5,
		DisplayName = "Storm Egg",
		Price = 3.8e7,
		Color = Color3.fromRGB(120, 150, 200),
		Spots = Color3.fromRGB(255, 235, 90),
		Pets = {
			{
				Name = "Breezy Hamster", -- (2026-10-17: was "Storm Pup" - one per animal per egg)
				Rarity = "Uncommon",
				Chance = 51.46,
				Boost = 170,
				Kind = "Rat",
				C1 = Color3.fromRGB(110, 120, 150),
				C2 = Color3.fromRGB(255, 235, 90),
				Perk = "Health",
				PerkValue = 20,
				Resist = "Electric",
				ResistValue = 20,
			},
			{
				Name = "Puddle Duck",
				Rarity = "Rare",
				Chance = 25.73,
				Boost = 860,
				Kind = "Bird",
				C1 = Color3.fromRGB(255, 220, 60),
				C2 = Color3.fromRGB(255, 150, 40),
			},
			{
				Name = "Rain Owl",
				Rarity = "Epic",
				Chance = 13.72,
				Boost = 4300,
				Kind = "Owl",
				C1 = Color3.fromRGB(110, 130, 170),
				C2 = Color3.fromRGB(220, 230, 245),
				Perk = "Shield",
				PerkValue = 20,
				Resist = "Water",
				ResistValue = 30,
			},
			{
				Name = "Tornado Ferret",
				Rarity = "Legendary",
				Chance = 5.15,
				Boost = 34000,
				Kind = "Fox",
				C1 = Color3.fromRGB(180, 190, 210),
				C2 = Color3.fromRGB(120, 140, 170),
			},
			{
				Name = "Storm Wolf",
				Rarity = "Mythic",
				Chance = 1.72,
				Boost = 230000,
				Kind = "Wolf",
				C1 = Color3.fromRGB(90, 100, 130),
				C2 = Color3.fromRGB(200, 210, 230),
				Perk = "Speed",
				PerkValue = 2,
				Resist = "Wind",
				ResistValue = 30,
			},
			{
				Name = "Thunder Ram",
				Rarity = "Mythic",
				Chance = 1.72,
				Boost = 230000,
				Kind = "Unicorn",
				C1 = Color3.fromRGB(90, 100, 140),
				C2 = Color3.fromRGB(255, 235, 90),
			},
			{
				Name = "Thunderbird",
				Rarity = "Cosmic",
				Chance = 0.429,
				Boost = 1700000,
				Kind = "Bird",
				C1 = Color3.fromRGB(255, 225, 60),
				C2 = Color3.fromRGB(60, 120, 255),
				Perk = "Jump",
				PerkValue = 12,
				Resist = "Electric",
				ResistValue = 50,
			},
			{
				-- (owner, 2026-10-16) the Storm egg's Secret: an original three-headed storm wyrm, designed in Claude
				-- Design (tools/claude_design) - it replaced the Storm Pegasus (old saves: Config.PetRenamed)
				Name = "Tempest Tri-Wyrm",
				Rarity = "Secret",
				Chance = 0.086,
				Boost = 17000000,
				Kind = "Dragon",
				C1 = Color3.fromRGB(42, 53, 80),
				C2 = Color3.fromRGB(255, 227, 77),
				Perk = "Speed",
				PerkValue = 2,
				Resist = "All",
				ResistValue = 12,
			},
		},
	},
	Volcano = {
		Tier = 4,
		DisplayName = "Volcano Egg",
		Price = 7.2e6,
		Color = Color3.fromRGB(70, 40, 40),
		Spots = Color3.fromRGB(255, 110, 30),
		Pets = {
			{
				Name = "Magma Slime",
				Rarity = "Uncommon",
				Chance = 45.42,
				Boost = 130,
				Kind = "Slime",
				C1 = Color3.fromRGB(255, 100, 30),
				C2 = Color3.fromRGB(255, 220, 80),
				Perk = "Regen",
				PerkValue = 1,
				Resist = "Acid",
				ResistValue = 30,
			},
			{
				Name = "Ember Salamander",
				Rarity = "Rare",
				Chance = 22.71,
				Boost = 660,
				Kind = "Fox",
				C1 = Color3.fromRGB(230, 90, 40),
				C2 = Color3.fromRGB(255, 200, 60),
			},
			{
				Name = "Fire Fox",
				Rarity = "Epic",
				Chance = 12.11,
				Boost = 3300,
				Kind = "Fox",
				C1 = Color3.fromRGB(230, 60, 30),
				C2 = Color3.fromRGB(255, 200, 90),
				Perk = "Speed",
				PerkValue = 2,
				Resist = "Fire",
				ResistValue = 35,
			},
			{
				Name = "Lava Turtle",
				Rarity = "Epic",
				Chance = 12.11,
				Boost = 3300,
				Kind = "Slime",
				C1 = Color3.fromRGB(70, 60, 60),
				C2 = Color3.fromRGB(255, 120, 30),
			},
			{
				Name = "Lava Bear",
				Rarity = "Legendary",
				Chance = 4.54,
				Boost = 26000,
				Kind = "Bear",
				C1 = Color3.fromRGB(60, 40, 40),
				C2 = Color3.fromRGB(255, 120, 30),
				Perk = "Health",
				PerkValue = 25,
				Resist = "Quake",
				ResistValue = 40,
			},
			{
				Name = "Phoenix",
				Rarity = "Mythic",
				Chance = 1.51,
				Boost = 180000,
				Kind = "Bird",
				C1 = Color3.fromRGB(255, 90, 30),
				C2 = Color3.fromRGB(255, 220, 60),
				Perk = "Regen",
				PerkValue = 1.5,
				Resist = "Fire",
				ResistValue = 35,
			},
			{
				Name = "Magma Rhino",
				Rarity = "Mythic",
				Chance = 1.51,
				Boost = 180000,
				Kind = "Bear",
				C1 = Color3.fromRGB(60, 50, 50),
				C2 = Color3.fromRGB(255, 110, 30),
			},
			{
				Name = "Inferno Dragon",
				Rarity = "Secret",
				Chance = 0.076,
				Boost = 13000000,
				Kind = "Dragon",
				C1 = Color3.fromRGB(200, 30, 20),
				C2 = Color3.fromRGB(255, 170, 40),
				Perk = "Health",
				PerkValue = 30,
				Resist = "All",
				ResistValue = 15,
			},
		},
	},
	Cosmic = {
		Tier = 6,
		DisplayName = "Cosmic Egg",
		Price = 1e8,
		Color = Color3.fromRGB(40, 20, 80),
		Spots = Color3.fromRGB(150, 220, 255),
		Pets = {
			{
				Name = "Star Bunny",
				Rarity = "Rare",
				Chance = 49.1,
				Boost = 1100,
				Kind = "Bunny",
				C1 = Color3.fromRGB(120, 80, 220),
				C2 = Color3.fromRGB(255, 240, 140),
				Perk = "Jump",
				PerkValue = 5,
				Resist = "Cold",
				ResistValue = 25,
			},
			{
				Name = "Comet Corgi",
				Rarity = "Epic",
				Chance = 26.19,
				Boost = 5600,
				Kind = "Dog",
				C1 = Color3.fromRGB(230, 150, 70),
				C2 = Color3.fromRGB(140, 200, 255),
			},
			{
				Name = "Moon Cat",
				Rarity = "Legendary",
				Chance = 9.82,
				Boost = 45000,
				Kind = "Cat",
				C1 = Color3.fromRGB(60, 60, 110),
				C2 = Color3.fromRGB(220, 230, 255),
				Perk = "Shield",
				PerkValue = 25,
				Resist = "Electric",
				ResistValue = 30,
			},
			{
				Name = "Saturn Snail",
				Rarity = "Legendary",
				Chance = 9.82,
				Boost = 45000,
				Kind = "Slime",
				C1 = Color3.fromRGB(200, 160, 110),
				C2 = Color3.fromRGB(170, 120, 255),
			},
			{
				Name = "Galaxy Unicorn",
				Rarity = "Mythic",
				Chance = 3.27,
				Boost = 300000,
				Kind = "Unicorn",
				C1 = Color3.fromRGB(150, 90, 255),
				C2 = Color3.fromRGB(110, 230, 255),
				Perk = "Speed",
				PerkValue = 2,
				Resist = "Void",
				ResistValue = 30,
			},
			{
				Name = "Black Hole Jelly",
				Rarity = "Cosmic",
				Chance = 0.818,
				Boost = 2200000,
				Kind = "Kraken",
				C1 = Color3.fromRGB(30, 20, 50),
				C2 = Color3.fromRGB(170, 100, 255),
			},
			{
				Name = "Nebula Phoenix",
				Rarity = "Cosmic",
				Chance = 0.818,
				Boost = 2200000,
				Kind = "Bird",
				C1 = Color3.fromRGB(255, 80, 200),
				C2 = Color3.fromRGB(100, 180, 255),
				Perk = "Regen",
				PerkValue = 2,
				Resist = "Water",
				ResistValue = 35,
			},
			{
				Name = "Void Dragon",
				Rarity = "Secret",
				Chance = 0.164,
				Boost = 22000000,
				Kind = "Dragon",
				C1 = Color3.fromRGB(25, 10, 45),
				C2 = Color3.fromRGB(190, 90, 255),
				Perk = "Speed",
				PerkValue = 3,
				Resist = "All",
				ResistValue = 18,
			},
		},
	},
	Jungle = {
		Tier = 7,
		DisplayName = "Jungle Egg",
		Price = 5e8,
		Color = Color3.fromRGB(40, 120, 50),
		Spots = Color3.fromRGB(190, 255, 80),
		Pets = {
			{
				Name = "Poison Frog",
				Rarity = "Rare",
				Chance = 52.99,
				Boost = 1400,
				Kind = "Slime",
				C1 = Color3.fromRGB(60, 200, 70),
				C2 = Color3.fromRGB(255, 220, 40),
				Perk = "Jump",
				PerkValue = 6,
				Resist = "Acid",
				ResistValue = 25,
			},
			{
				Name = "Leaf Chameleon",
				Rarity = "Epic",
				Chance = 28.26,
				Boost = 7200,
				Kind = "Fox",
				C1 = Color3.fromRGB(90, 200, 80),
				C2 = Color3.fromRGB(255, 200, 60),
			},
			{
				Name = "Vine Monkey",
				Rarity = "Legendary",
				Chance = 10.6,
				Boost = 58000,
				Kind = "Bear",
				C1 = Color3.fromRGB(120, 80, 50),
				C2 = Color3.fromRGB(110, 200, 70),
				Perk = "Speed",
				PerkValue = 2,
				Resist = "Acid",
				ResistValue = 30,
			},
			{
				Name = "Toucan",
				Rarity = "Mythic",
				Chance = 3.53,
				Boost = 390000,
				Kind = "Bird",
				C1 = Color3.fromRGB(30, 30, 40),
				C2 = Color3.fromRGB(255, 150, 30),
				Perk = "Regen",
				PerkValue = 2,
				Resist = "Wind",
				ResistValue = 30,
			},
			{
				Name = "Temple Tiger",
				Rarity = "Mythic",
				Chance = 3.53,
				Boost = 390000,
				Kind = "Cat",
				C1 = Color3.fromRGB(230, 140, 50),
				C2 = Color3.fromRGB(60, 180, 110),
			},
			{
				Name = "Carnivorous Plant",
				Rarity = "Cosmic",
				Chance = 0.883,
				Boost = 2900000,
				Kind = "Kraken",
				C1 = Color3.fromRGB(70, 160, 60),
				C2 = Color3.fromRGB(220, 50, 80),
			},
			{
				Name = "Shadow Basilisk", -- (2026-10-17: was "Shadow Jaguar" - one per animal per egg)
				Rarity = "Secret",
				Chance = 0.177,
				Boost = 29000000,
				Kind = "Cobra",
				C1 = Color3.fromRGB(40, 36, 30),
				C2 = Color3.fromRGB(230, 190, 60),
				Perk = "Speed",
				PerkValue = 3,
				Resist = "Acid",
				ResistValue = 35,
			},
			{
				Name = "Jade Kong",
				Rarity = "Eternal",
				Chance = 0.028,
				Boost = 240000000,
				Kind = "Bear",
				C1 = Color3.fromRGB(40, 140, 60),
				C2 = Color3.fromRGB(190, 255, 90),
				Perk = "Speed",
				PerkValue = 3,
				Resist = "All",
				ResistValue = 20,
			},
		},
	},
	Abyss = {
		Tier = 8,
		DisplayName = "Abyss Egg",
		Price = 2.5e9,
		Color = Color3.fromRGB(20, 50, 110),
		Spots = Color3.fromRGB(80, 230, 255),
		Pets = {
			{
				Name = "Snap Crab",
				Rarity = "Epic",
				Chance = 51.42,
				Boost = 9400,
				Kind = "Slime",
				C1 = Color3.fromRGB(230, 80, 60),
				C2 = Color3.fromRGB(255, 200, 170),
				Perk = "Shield",
				PerkValue = 25,
				Resist = "Water",
				ResistValue = 25,
			},
			{
				Name = "Lantern Fish",
				Rarity = "Legendary",
				Chance = 19.28,
				Boost = 75000,
				Kind = "Slime",
				C1 = Color3.fromRGB(40, 50, 90),
				C2 = Color3.fromRGB(120, 240, 255),
			},
			{
				Name = "Ice Seal",
				Rarity = "Legendary",
				Chance = 19.28,
				Boost = 75000,
				Kind = "Penguin",
				C1 = Color3.fromRGB(150, 170, 190),
				C2 = Color3.fromRGB(240, 245, 255),
				Perk = "Jump",
				PerkValue = 6,
				Resist = "Water",
				ResistValue = 30,
			},
			{
				Name = "Axolotl",
				Rarity = "Mythic",
				Chance = 6.43,
				Boost = 500000,
				Kind = "Slime",
				C1 = Color3.fromRGB(255, 160, 200),
				C2 = Color3.fromRGB(255, 90, 150),
				Perk = "Regen",
				PerkValue = 3,
				Resist = "Water",
				ResistValue = 35,
			},
			{
				Name = "Hammerhead",
				Rarity = "Cosmic",
				Chance = 1.61,
				Boost = 3800000,
				Kind = "Wolf",
				C1 = Color3.fromRGB(110, 130, 150),
				C2 = Color3.fromRGB(230, 190, 70),
			},
			{
				Name = "Abyssal Manta", -- (2026-10-17: was "Reef Shark" - one per animal per egg)
				Rarity = "Cosmic",
				Chance = 1.61,
				Boost = 3800000,
				Kind = "Shark",
				C1 = Color3.fromRGB(70, 110, 150),
				C2 = Color3.fromRGB(230, 240, 250),
				Perk = "Speed",
				PerkValue = 3,
				Resist = "Water",
				ResistValue = 35,
			},
			{
				Name = "Deep Octopus",
				Rarity = "Secret",
				Chance = 0.321,
				Boost = 38000000,
				Kind = "Slime",
				C1 = Color3.fromRGB(150, 60, 200),
				C2 = Color3.fromRGB(255, 130, 220),
				Perk = "Regen",
				PerkValue = 3,
				Resist = "Water",
				ResistValue = 40,
			},
			{
				Name = "Leviathan",
				Rarity = "Eternal",
				Chance = 0.051,
				Boost = 310000000,
				Kind = "Dragon",
				C1 = Color3.fromRGB(20, 60, 120),
				C2 = Color3.fromRGB(60, 230, 255),
				Perk = "Speed",
				PerkValue = 4,
				Resist = "All",
				ResistValue = 22,
			},
		},
	},
	Wasteland = {
		Tier = 11,
		DisplayName = "Wasteland Egg",
		Price = 6.2e11,
		Color = Color3.fromRGB(90, 96, 60),
		Spots = Color3.fromRGB(170, 255, 60),
		Pets = {
			{
				Name = "Rad Rat",
				Rarity = "Legendary",
				Chance = 64.99,
				Boost = 170000,
				Kind = "Bunny",
				C1 = Color3.fromRGB(130, 130, 120),
				C2 = Color3.fromRGB(160, 255, 70),
				Perk = "Speed",
				PerkValue = 3,
				Resist = "Acid",
				ResistValue = 35,
			},
			{
				Name = "Junk Robot Dog",
				Rarity = "Mythic",
				Chance = 21.66,
				Boost = 1100000,
				Kind = "Dog",
				C1 = Color3.fromRGB(120, 120, 110),
				C2 = Color3.fromRGB(150, 255, 60),
			},
			{
				Name = "Mutant Toad",
				Rarity = "Cosmic",
				Chance = 5.42,
				Boost = 8300000,
				Kind = "Slime",
				C1 = Color3.fromRGB(120, 170, 60),
				C2 = Color3.fromRGB(255, 150, 40),
				Perk = "Jump",
				PerkValue = 7,
				Resist = "Acid",
				ResistValue = 40,
			},
			{
				Name = "Radioactive Beetle",
				Rarity = "Cosmic",
				Chance = 5.42,
				Boost = 8300000,
				Kind = "Slime",
				C1 = Color3.fromRGB(40, 60, 30),
				C2 = Color3.fromRGB(150, 255, 60),
			},
			{
				Name = "Scrap Hound",
				Rarity = "Secret",
				Chance = 1.08,
				Boost = 83000000,
				Kind = "Dog",
				C1 = Color3.fromRGB(150, 90, 50),
				C2 = Color3.fromRGB(190, 190, 200),
				Perk = "Shield",
				PerkValue = 35,
				Resist = "Quake",
				ResistValue = 40,
			},
			{
				Name = "Mutant Behemoth", -- (2026-10-16: replaced the Toxic Hydra - old saves: Config.PetRenamed)
				Rarity = "Secret",
				Chance = 1.08,
				Boost = 83000000,
				Kind = "Titan",
				C1 = Color3.fromRGB(60, 90, 40),
				C2 = Color3.fromRGB(150, 255, 60),
			},
			{
				Name = "Glow Scorpion",
				Rarity = "Eternal",
				Chance = 0.173,
				Boost = 690000000,
				Kind = "Fox",
				C1 = Color3.fromRGB(60, 80, 40),
				C2 = Color3.fromRGB(170, 255, 60),
				Perk = "Regen",
				PerkValue = 4,
				Resist = "Acid",
				ResistValue = 45,
			},
			{
				Name = "Sludge Serpent",
				Rarity = "Eternal",
				Chance = 0.173,
				Boost = 690000000,
				Kind = "Cobra",
				C1 = Color3.fromRGB(70, 80, 70),
				C2 = Color3.fromRGB(150, 255, 60),
				Perk = "Speed",
				PerkValue = 5,
				Resist = "All",
				ResistValue = 25,
			},
		},
	},
	-- the RAID egg is never sold or found in nests: its pet only comes from Guardian Raids
	Raid = {
		Tier = 15,
		DisplayName = "Raid Reward",
		Price = 0,
		Color = Color3.fromRGB(120, 110, 100),
		Spots = Color3.fromRGB(255, 160, 40),
		Pets = {
			{
				Name = "Raid Titan",
				Rarity = "Mythic",
				Chance = 100,
				Boost = 3100000,
				Kind = "Bear",
				C1 = Color3.fromRGB(120, 110, 100),
				C2 = Color3.fromRGB(255, 160, 40),
				Perk = "Shield",
				PerkValue = 45,
				Resist = "All",
				ResistValue = 30,
			},
			{
				-- KINGSLAYER: only for the fighters who bring down the 1B Shadow King (never rolled)
				Name = "Abyss Warlord", -- (2026-10-17: the pet was "Shadow King"; the raid BOSS keeps that name)
				Rarity = "Mythic",
				Chance = 0,
				Boost = 150000,
				Kind = "Bear", -- (walks like the Raid Titan; its model is Pets3D.Pet_ShadowKing, a mini Shadow King)
				C1 = Color3.fromRGB(30, 16, 50),
				C2 = Color3.fromRGB(190, 90, 255),
				Perk = "Speed",
				PerkValue = 8,
				Resist = "All",
				ResistValue = 35,
			},
		},
	},
	Shadow = {
		Tier = 12,
		DisplayName = "Shadow Egg",
		Price = 6.2e12,
		Color = Color3.fromRGB(26, 16, 40),
		Spots = Color3.fromRGB(200, 60, 255),
		Pets = {
			{
				Name = "Shade Bat",
				Rarity = "Mythic",
				Chance = 61.82,
				Boost = 1400000,
				Kind = "Bird",
				C1 = Color3.fromRGB(50, 30, 70),
				C2 = Color3.fromRGB(190, 90, 255),
				Perk = "Jump",
				PerkValue = 7,
				Resist = "Void",
				ResistValue = 35,
			},
			{
				Name = "Ghost Lantern",
				Rarity = "Cosmic",
				Chance = 15.46,
				Boost = 11000000,
				Kind = "Ghost",
				C1 = Color3.fromRGB(60, 40, 90),
				C2 = Color3.fromRGB(190, 120, 255),
			},
			{
				Name = "Phantom Fox",
				Rarity = "Cosmic",
				Chance = 15.46,
				Boost = 11000000,
				Kind = "Fox",
				C1 = Color3.fromRGB(120, 80, 200),
				C2 = Color3.fromRGB(230, 200, 255),
				Perk = "Speed",
				PerkValue = 4,
				Resist = "Void",
				ResistValue = 40,
			},
			{
				Name = "Soul Raven",
				Rarity = "Secret",
				Chance = 3.09,
				Boost = 110000000,
				Kind = "Bird",
				C1 = Color3.fromRGB(25, 20, 35),
				C2 = Color3.fromRGB(190, 80, 255),
			},
			{
				Name = "Nightmare Wolf",
				Rarity = "Secret",
				Chance = 3.09,
				Boost = 110000000,
				Kind = "Wolf",
				C1 = Color3.fromRGB(24, 20, 30),
				C2 = Color3.fromRGB(255, 50, 60),
				Perk = "Speed",
				PerkValue = 4,
				Resist = "Void",
				ResistValue = 45,
			},
			{
				Name = "Shadow Manticore", -- (2026-10-17: was "Shadow Reaper" - one per animal per egg)
				Rarity = "Eternal",
				Chance = 0.495,
				Boost = 900000000,
				Kind = "Cat",
				C1 = Color3.fromRGB(20, 14, 30),
				C2 = Color3.fromRGB(160, 60, 255),
				Perk = "Shield",
				PerkValue = 40,
				Resist = "Void",
				ResistValue = 50,
			},
			{
				Name = "Eclipse Reaper",
				Rarity = "Eternal",
				Chance = 0.495,
				Boost = 900000000,
				Kind = "Ghost",
				C1 = Color3.fromRGB(16, 10, 24),
				C2 = Color3.fromRGB(255, 200, 60),
				Perk = "Speed",
				PerkValue = 5,
				Resist = "All",
				ResistValue = 28,
			},
			{
				Name = "The Omega",
				Rarity = "Omega",
				Chance = 0.093,
				Boost = 7200000000,
				Kind = "Dragon",
				C1 = Color3.fromRGB(15, 12, 18),
				C2 = Color3.fromRGB(255, 200, 60),
			},
		},
	},
	Candy = {
		Tier = 9,
		Limited = true,
		DisplayName = "Candy Egg",
		Price = 1.5e10,
		Color = Color3.fromRGB(255, 170, 210),
		Spots = Color3.fromRGB(120, 230, 255),
		Pets = {
			{
				Name = "Gummy Bear",
				Rarity = "Epic",
				Chance = 59.89,
				Boost = 12000,
				Kind = "Bear",
				C1 = Color3.fromRGB(255, 90, 120),
				C2 = Color3.fromRGB(255, 220, 230),
				Perk = "Health",
				PerkValue = 25,
				Resist = "Quake",
				ResistValue = 25,
			},
			{
				Name = "Cupcake Cat",
				Rarity = "Legendary",
				Chance = 22.46,
				Boost = 98000,
				Kind = "Cat",
				C1 = Color3.fromRGB(255, 190, 220),
				C2 = Color3.fromRGB(150, 90, 60),
			},
			{
				Name = "Jelly Slime",
				Rarity = "Mythic",
				Chance = 7.49,
				Boost = 650000,
				Kind = "Slime",
				C1 = Color3.fromRGB(120, 255, 160),
				C2 = Color3.fromRGB(255, 255, 140),
				Perk = "Regen",
				PerkValue = 1.5,
				Resist = "Acid",
				ResistValue = 30,
			},
			{
				Name = "Donut Dragon",
				Rarity = "Mythic",
				Chance = 7.49,
				Boost = 650000,
				Kind = "Dragon",
				C1 = Color3.fromRGB(230, 170, 100),
				C2 = Color3.fromRGB(255, 120, 200),
			},
			{
				Name = "Candy Fox",
				Rarity = "Cosmic",
				Chance = 1.87,
				Boost = 4900000,
				Kind = "Fox",
				C1 = Color3.fromRGB(255, 130, 200),
				C2 = Color3.fromRGB(255, 255, 255),
				Perk = "Speed",
				PerkValue = 2,
				Resist = "Wind",
				ResistValue = 30,
			},
			{
				Name = "Sprinkle Unicorn",
				Rarity = "Secret",
				Chance = 0.374,
				Boost = 49000000,
				Kind = "Unicorn",
				C1 = Color3.fromRGB(255, 240, 250),
				C2 = Color3.fromRGB(255, 120, 200),
				Resist = "Electric",
				ResistValue = 35,
			},
			{
				Name = "Cake Golem",
				Rarity = "Secret",
				Chance = 0.374,
				Boost = 49000000,
				Kind = "Titan",
				C1 = Color3.fromRGB(255, 230, 200),
				C2 = Color3.fromRGB(255, 110, 170),
			},
			{
				Name = "Gummy Octopus",
				Rarity = "Eternal",
				Chance = 0.06,
				Boost = 410000000,
				Kind = "Kraken",
				C1 = Color3.fromRGB(255, 150, 210),
				C2 = Color3.fromRGB(130, 220, 255),
				Perk = "Shield",
				PerkValue = 30,
				Resist = "All",
				ResistValue = 18,
			},
		},
	},
	Crystal = {
		Tier = 10,
		Limited = true,
		DisplayName = "Crystal Egg",
		Price = 1e11,
		Color = Color3.fromRGB(170, 235, 255),
		Spots = Color3.fromRGB(255, 255, 255),
		Pets = {
			{
				Name = "Crystal Penguin",
				Rarity = "Legendary",
				Chance = 53.9,
				Boost = 130000,
				Kind = "Penguin",
				C1 = Color3.fromRGB(120, 200, 255),
				C2 = Color3.fromRGB(235, 250, 255),
				Perk = "Health",
				PerkValue = 30,
				Resist = "Cold",
				ResistValue = 30,
			},
			{
				Name = "Geode Turtle",
				Rarity = "Mythic",
				Chance = 17.97,
				Boost = 850000,
				Kind = "Slime",
				C1 = Color3.fromRGB(120, 110, 130),
				C2 = Color3.fromRGB(190, 120, 255),
			},
			{
				Name = "Gem Owl",
				Rarity = "Mythic",
				Chance = 17.97,
				Boost = 850000,
				Kind = "Owl",
				C1 = Color3.fromRGB(150, 90, 255),
				C2 = Color3.fromRGB(220, 200, 255),
				Perk = "Shield",
				PerkValue = 30,
				Resist = "Water",
				ResistValue = 30,
			},
			{
				Name = "Prism Moth",
				Rarity = "Cosmic",
				Chance = 4.49,
				Boost = 6400000,
				Kind = "Bird",
				C1 = Color3.fromRGB(220, 220, 255),
				C2 = Color3.fromRGB(140, 230, 255),
			},
			{
				Name = "Diamond Wolf",
				Rarity = "Cosmic",
				Chance = 4.49,
				Boost = 6400000,
				Kind = "Wolf",
				C1 = Color3.fromRGB(190, 240, 255),
				C2 = Color3.fromRGB(90, 170, 255),
				Perk = "Speed",
				PerkValue = 2,
				Resist = "Wind",
				ResistValue = 35,
			},
			{
				Name = "Crystal Hydra",
				Rarity = "Secret",
				Chance = 0.898,
				Boost = 64000000,
				Kind = "Dragon",
				C1 = Color3.fromRGB(150, 200, 255),
				C2 = Color3.fromRGB(220, 150, 255),
			},
			{
				Name = "Prism Phoenix",
				Rarity = "Eternal",
				Chance = 0.144,
				Boost = 530000000,
				Kind = "Bird",
				C1 = Color3.fromRGB(130, 255, 240),
				C2 = Color3.fromRGB(255, 140, 255),
				Perk = "Regen",
				PerkValue = 2,
				Resist = "Fire",
				ResistValue = 35,
			},
			{
				Name = "Prism Titan",
				Rarity = "Eternal",
				Chance = 0.144,
				Boost = 530000000,
				Kind = "Titan",
				C1 = Color3.fromRGB(150, 230, 255),
				C2 = Color3.fromRGB(255, 255, 255),
				Perk = "Speed",
				PerkValue = 3,
				Resist = "All",
				ResistValue = 20,
			},
		},
	},
	Secret = {
		Tier = 9,
		Limited = true,
		DisplayName = "Secret Egg",
		Price = 0,
		Secret = true,
		Color = Color3.fromRGB(25, 25, 35),
		Spots = Color3.fromRGB(0, 255, 140),
		Pets = {
			{
				Name = "Glitch Cat",
				Rarity = "Legendary",
				Chance = 60,
				Boost = 98000,
				Kind = "Cat",
				C1 = Color3.fromRGB(20, 20, 30),
				C2 = Color3.fromRGB(0, 255, 140),
				Resist = "Electric",
				ResistValue = 35,
			},
			{
				Name = "Secret Unicorn",
				Rarity = "Mythic",
				Chance = 20,
				Boost = 650000,
				Kind = "Unicorn",
				C1 = Color3.fromRGB(40, 30, 60),
				C2 = Color3.fromRGB(0, 255, 200),
				Perk = "Speed",
				PerkValue = 3,
				Resist = "Void",
				ResistValue = 35,
			},
			{
				Name = "Omega Dragon",
				Rarity = "Mythic",
				Chance = 20,
				Boost = 650000,
				Kind = "Dragon",
				C1 = Color3.fromRGB(10, 10, 15),
				C2 = Color3.fromRGB(0, 255, 120),
				Perk = "Health",
				PerkValue = 35,
				Resist = "All",
				ResistValue = 22,
			},
		},
	},
	-- WEEKLY LIMITED (Robux only, from the Shop's Featured tab)
	Thunderstorm = {
		Tier = 10,
		Limited = true,
		Robux = true,
		DisplayName = "Thunderstorm Egg",
		Price = 0,
		Color = Color3.fromRGB(70, 80, 130),
		Spots = Color3.fromRGB(255, 230, 60),
		Pets = {
			{
				Name = "Thunder Pup",
				Rarity = "Common",
				Chance = 50,
				Boost = 160,
				Kind = "Dog",
				C1 = Color3.fromRGB(80, 90, 130),
				C2 = Color3.fromRGB(255, 230, 70),
				Perk = "Speed",
				PerkValue = 1,
			},
			{
				Name = "Static Kitty",
				Rarity = "Uncommon",
				Chance = 30,
				Boost = 640,
				Kind = "Cat",
				C1 = Color3.fromRGB(200, 210, 230),
				C2 = Color3.fromRGB(90, 160, 255),
				Perk = "Speed",
				PerkValue = 1,
			},
			{
				Name = "Cloud Bunny",
				Rarity = "Rare",
				Chance = 15,
				Boost = 3200,
				Kind = "Bunny",
				C1 = Color3.fromRGB(235, 240, 250),
				C2 = Color3.fromRGB(150, 170, 220),
				Perk = "Speed",
				PerkValue = 2,
			},
			{
				Name = "Volt Raptor", -- (2026-10-17: was "Volt Wolf" - one per animal per egg)
				Rarity = "Legendary",
				Chance = 3,
				Boost = 130000,
				Kind = "Wolf",
				C1 = Color3.fromRGB(50, 60, 100),
				C2 = Color3.fromRGB(255, 240, 90),
				Perk = "Speed",
				PerkValue = 2,
			},
			{
				Name = "Thunder Dragon",
				Rarity = "Mythic",
				Chance = 1,
				Boost = 850000,
				Kind = "Dragon",
				C1 = Color3.fromRGB(60, 70, 140),
				C2 = Color3.fromRGB(255, 225, 60),
				Perk = "Speed",
				PerkValue = 3,
			},
			{
				Name = "Tesla Mantis", -- (2026-10-17: was "Supercharged Dragon" - one per animal per egg)
				Rarity = "Mythic",
				Chance = 1,
				Boost = 850000,
				Kind = "Scorpion",
				Chase = true,
				C1 = Color3.fromRGB(255, 240, 120),
				C2 = Color3.fromRGB(80, 200, 255),
				Perk = "Speed",
				PerkValue = 4,
			},
		},
	},
}
Config.MaxEquipped = 3
Config.MaxPets = 60
Config.MaxSpeedPerk = 6
Config.MaxResist = 45 -- resistances add up, but never past this %

-- Pet levels: equipped pets earn XP when you play rounds.
-- Every level adds PetLevelBonus % to the pet's boost, perk and resist.
Config.PetMaxLevel = 10
Config.PetLevelBonus = 12
Config.PetXP = { Survive = 25, PerTier = 10, Died = 6 }
function Config.PetXPNeeded(level)
	return 40 + level * 30
end
function Config.PetScale(level)
	return 1 + ((level or 1) - 1) * Config.PetLevelBonus / 100
end

-- Pet Index: finding every pet from an egg gives a permanent coin bonus
Config.IndexBonus = 10 -- % coins per completed egg

-- What each disaster's damage counts as (for pet resistances)
Config.Elements = {
	Fire = { Icon = "🔥", Name = "Fire" },
	Water = { Icon = "💧", Name = "Water" },
	Wind = { Icon = "🌪️", Name = "Wind" },
	Quake = { Icon = "💥", Name = "Quake" },
	Electric = { Icon = "⚡", Name = "Lightning" },
	Acid = { Icon = "🧪", Name = "Acid" },
	Cold = { Icon = "❄️", Name = "Cold" },
	Void = { Icon = "🌌", Name = "Void" },
	All = { Icon = "🛡️", Name = "Everything" },
}
Config.CauseElement = {
	["a meteor"] = "Fire",
	["lava"] = "Fire",
	["a lava bomb"] = "Fire",
	["drowning"] = "Water",
	["a tsunami"] = "Water",
	["a flash flood"] = "Water",
	["a tornado"] = "Wind",
	["flying debris"] = "Wind",
	["a fissure"] = "Quake",
	["falling debris"] = "Quake",
	["lightning"] = "Electric",
	["acid rain"] = "Acid",
	["freezing"] = "Cold",
	["an icicle"] = "Cold",
	["the black hole"] = "Void",
}
Config.PerkInfo = {
	Speed = { Icon = "👟", Text = "+%s Speed" },
	Jump = { Icon = "🦘", Text = "+%s Jump" },
	Health = { Icon = "❤️", Text = "+%s Max HP" },
	Regen = { Icon = "💚", Text = "Heals %s HP/sec in rounds" },
	Shield = { Icon = "🛡️", Text = "Blocks %s damage each round" },
}

-- THE RARITY LADDER (owner's reference game: 9 rarities, each egg's 8 pets slide up it stage by stage, with
-- Secrets and Eternals in the late eggs). Compare rarities by Config.RarityOrder, never by name.
-- (+ OMEGA: the one final crazy rarity - owner. Black and gold, its tag glitches)
Config.Rarities =
	{ "Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythic", "Cosmic", "Secret", "Eternal", "Omega" }
Config.RarityOrder = {}
for i, r in ipairs(Config.Rarities) do
	Config.RarityOrder[r] = i
end
Config.RarityColors = {
	Common = Color3.fromRGB(190, 195, 205), -- grey
	Uncommon = Color3.fromRGB(90, 220, 100), -- green
	Rare = Color3.fromRGB(60, 140, 255), -- blue
	Epic = Color3.fromRGB(235, 70, 235), -- pink
	Legendary = Color3.fromRGB(255, 195, 35), -- gold
	Mythic = Color3.fromRGB(245, 50, 60), -- red
	Cosmic = Color3.fromRGB(135, 60, 235), -- deep purple
	Secret = Color3.fromRGB(240, 240, 240), -- white (on black)
	Eternal = Color3.fromRGB(90, 235, 225), -- teal (-> pink)
	Omega = Color3.fromRGB(255, 200, 50), -- gold (on black)
}
-- the special name-tag look for the rarer ones: a gradient on the rarity word (Secret: white over grey, split
-- like the reference; Eternal: teal -> pink -> purple, and it shimmers - ClientFX)
Config.RarityGradient = {
	Epic = { Color3.fromRGB(255, 140, 255), Color3.fromRGB(200, 40, 210) },
	Legendary = { Color3.fromRGB(255, 240, 120), Color3.fromRGB(255, 150, 20) },
	-- (owner: "same with inferno its animated" - a fiery red -> orange -> yellow that sweeps across the word)
	Mythic = {
		Color3.fromRGB(200, 10, 20),
		Color3.fromRGB(255, 120, 30),
		Color3.fromRGB(255, 225, 90),
		Color3.fromRGB(230, 40, 20),
	},
	Cosmic = { Color3.fromRGB(110, 140, 255), Color3.fromRGB(150, 60, 240), Color3.fromRGB(255, 90, 210) },
	Secret = { Color3.fromRGB(255, 255, 255), Color3.fromRGB(255, 255, 255), Color3.fromRGB(150, 150, 150) },
	Eternal = { Color3.fromRGB(90, 245, 230), Color3.fromRGB(255, 120, 230), Color3.fromRGB(165, 90, 255) },
	Omega = { Color3.fromRGB(255, 225, 90), Color3.fromRGB(20, 16, 20), Color3.fromRGB(255, 170, 30) },
}
-- how much a pet of each rarity earns, x its stage's base (Common): the early rarities barely change, the top
-- ones explode (a big mutated Eternal in the last stage makes ~$2B/s, like the reference)
Config.RarityIncome = {
	Common = 1,
	Uncommon = 1.6,
	Rare = 2.6,
	Epic = 4.5,
	Legendary = 8,
	Mythic = 18,
	Cosmic = 45,
	Secret = 120,
	Eternal = 350,
	Omega = 2800,
}
function Config.RarityAtLeast(rarity, than)
	return (Config.RarityOrder[rarity or ""] or 0) >= (Config.RarityOrder[than] or 99)
end

-- ---------------------------------------------------------------
-- Codes   (daily rewards were removed: nothing opened them any more)
-- ---------------------------------------------------------------
-- (daily quests were removed - owner: "remove quests from the game")

Config.Codes = { -- code = reward (case-insensitive)
	SURVIVE = { Coins = 1800 },
	EGGS = { Egg = "Meadow" },
	RELEASE = { Coins = 6300 },
	HATCH = { Coins = 3800 },
}

-- ---------------------------------------------------------------
-- Sounds (Roblox-owned / free library audio, or files built into Roblox)
-- ---------------------------------------------------------------
Config.Sounds = {
	-- Meadow's bee swarm (licensed: Pro Sound Effects)
	BeeSwarm = { Id = "rbxassetid://9112883318", Volume = 0.9 }, -- Sylph Angry: an intense angry bee swarm
	BeeDive = { Id = "rbxassetid://9113414621", Volume = 1, Speed = 1.15 }, -- a single bee buzzing in
	-- BOSS FIGHT sound design (BossClient): licensed sounds the game already uses, retuned / layered per move
	BossStep = { Id = "rbxassetid://9118577751", Volume = 0.9, Speed = 0.5 }, -- (Rock Burst, slowed: a heavy footfall)
	BossWhoosh = { Id = "rbxassetid://114339845055217", Volume = 1, Speed = 0.45 }, -- (the bat swing, slowed: a huge swing)
	BossSlam = { Id = "rbxassetid://9113220485", Volume = 1, Speed = 0.75 }, -- (Avalanche Rocky Destruction: the ground breaks)
	MeteorFall = { Id = "rbxasset://sounds/action_falling.mp3", Volume = 0.8, Speed = 1.35 }, -- (a falling whistle)
	BossBoing = { Id = "rbxassetid://9113730239", Volume = 1, Speed = 0.55 }, -- (Catch Ball, low: the dizzy stun BOING)
	ChargeRush = { Id = "rbxassetid://9113324097", Volume = 1, Speed = 1.5 }, -- (swirling wind, fast: the charge rushing past)
	-- the guardian SLAP when you get caught (ClientFX playSlap) - a free Creator Store slap sound
	Slap = { Id = "rbxassetid://140165921656547", Volume = 1 },
	-- raid boss deaths (GameServer > RaidDeaths)
	BossRoar = { Id = "rbxassetid://9113980319", Volume = 0.9 }, -- giant creature roar / groan (ProSoundEffects)
	BeastGroan = { Id = "rbxassetid://9125467848", Volume = 1 }, -- deep guttural lion rumble
	SpiderHiss = { Id = "rbxassetid://9125475729", Volume = 0.9 }, -- creature hiss / snarl
	DinoRoar = { Id = "rbxassetid://86547343520576", Volume = 0.8 },
	SnakeHiss = { Id = "rbxassetid://9066046165", Volume = 0.9 },
	GlassShatter = { Id = "rbxassetid://139826391278483", Volume = 0.7 },
	IceShatter = { Id = "rbxassetid://122218831341898", Volume = 0.9 },
	Bubbles = { Id = "rbxassetid://9125409853", Volume = 0.9 },
	Sizzle = { Id = "rbxassetid://116385812959086", Volume = 0.8 },
	SandSlide = { Id = "rbxassetid://9118771226", Volume = 0.9 },
	ConfettiPop = { Id = "rbxassetid://76586276648178", Volume = 0.7 },
	Zap = { Id = "rbxassetid://9114277757", Volume = 0.8 },
	Click = { Id = "rbxassetid://72264591133889", Volume = 0.55 }, -- ui pop (UI v3)
	ClickOld = { Id = "rbxasset://sounds/volume_slider.ogg", Volume = 0.6 },
	WindowOpen = { Id = "rbxassetid://135869563808171", Volume = 0.5 }, -- UI Popup (UI v3)
	Hover = { Id = "rbxasset://sounds/volume_slider.ogg", Volume = 0.15, Speed = 1.6 },
	Coins = { Id = "rbxassetid://5314631765", Volume = 0.5 }, -- Coins Sound SFX (was Early Bird Hit1 - owner: bad)
	Survive = { Id = "rbxassetid://1840076509", Volume = 0.6 }, -- Through the Roof (sting)
	Death = { Id = "rbxasset://sounds/oof.ogg", Volume = 0.7 },
	Announce = { Id = "rbxassetid://9047101692", Volume = 0.6 }, -- Bring The Heat Sting 2
	Alert = { Id = "rbxassetid://124940241357970", Volume = 0.8 }, -- the guardian's "!" when it spots you (the alert meme, silence trimmed off)
	GuardianNotice = { Id = "rbxassetid://3165700530", Volume = 0.8 }, -- the alert sting as it notices you ("Alert! Critical! Danger! Warning! Alarm!", synthesized by BunnyNabbit for anyone to use, 0.84 s)
	Countdown = { Id = "rbxasset://sounds/volume_slider.ogg", Volume = 0.9, Speed = 0.7 },
	EggTap = { Id = "rbxasset://sounds/action_jump_land.mp3", Volume = 0.8 },
	EggCrack = { Id = "rbxassetid://9118577751", Volume = 0.5 }, -- Rock Burst 1 (SFX)
	-- THE HATCH (owner: "hatching sound needs to be better" -> hype + rarity fanfares). Original sounds synthesised
	-- by tools/sfx_synth.py (Models/Sounds/hatch): shell taps, the crack, the pop, then a jingle by rarity tier
	HatchTap = { Id = "rbxassetid://90156548841302", Volume = 0.55 },
	HatchCrack = { Id = "rbxassetid://116150931479715", Volume = 0.6 },
	HatchPop = { Id = "rbxassetid://85079616762716", Volume = 0.55 },
	HatchFanfare1 = { Id = "rbxassetid://139507593353480", Volume = 0.5 }, -- Common / Uncommon
	HatchFanfare2 = { Id = "rbxassetid://94697639117500", Volume = 0.55 }, -- Rare / Epic
	HatchFanfare3 = { Id = "rbxassetid://70640481574683", Volume = 0.6 }, -- Legendary / Mythic
	HatchFanfare4 = { Id = "rbxassetid://139770834831262", Volume = 0.65 }, -- Cosmic and up
	Reveal = { Id = "rbxassetid://1839881844", Volume = 0.6 }, -- Spinning Around (b)
	Purchase = { Id = "rbxassetid://10066947742", Volume = 0.6 }, -- selling / buying
	Unlock = { Id = "rbxassetid://2789427964", Volume = 0.55 }, -- treadmill unlocked
	Upgrade = { Id = "rbxassetid://3406813517", Volume = 0.55 }, -- pen / treadmill level up
	RankUp = { Id = "rbxassetid://99192571692945", Volume = 0.55 }, -- new rank
	Victory = { Id = "rbxassetid://81614326929268", Volume = 0.5 }, -- raid boss beaten
	NightReset = { Id = "rbxassetid://86804428683500", Volume = 0.5 }, -- all eggs reset
	Step = { Id = "rbxassetid://140323850218372", Volume = 0.6 }, -- tutorial step done
	Notify = { Id = "rbxassetid://140515349341063", Volume = 0.45 }, -- the announcement line pops in
	RevealRare = { Id = "rbxassetid://79130903404606", Volume = 0.6 }, -- UI synth_success (was Born To Be Great - owner: too harsh)
	Reward = { Id = "rbxassetid://91735091370012", Volume = 0.6 }, -- UI synth_success (CoreKit): claims / gifts
	Error = { Id = "rbxassetid://87519554692663", Volume = 0.4 }, -- ui-simple-negative-error (was the Roblox "ouch")
	Explosion = { Id = "rbxasset://sounds/impact_explosion_03.mp3", Volume = 0.5 },
	Thunder = { Id = "rbxassetid://9116282646", Volume = 1 }, -- Lightning Strike Sharp Hissing Crack 3
	Rumble = { Id = "rbxassetid://9112775165", Volume = 1 }, -- Earthquake Rumble 1
	Crumble = { Id = "rbxassetid://9113220485", Volume = 0.8 }, -- Avalanche Rocky Destruction 1
	Rain = { Id = "rbxassetid://9112793880", Volume = 0.6 }, -- Heavy Rain 1
	Wind = { Id = "rbxassetid://9114057104", Volume = 0.3 }, -- Desert Wind Whistley Light Gusts 1
	Tornado = { Id = "rbxassetid://9113324097", Volume = 1 }, -- Basement Wind Tubular Airy Swirling 10
	Fire = { Id = "rbxassetid://9114438764", Volume = 0.8 }, -- Fire Sheet 1
	Water = { Id = "rbxassetid://9120549346", Volume = 1 }, -- Waterfall Alaska 2
	Void = { Id = "rbxassetid://9119807233", Volume = 0.8 }, -- Synth Drone Gradual Fall In Pitch 2
	Splash = { Id = "rbxasset://sounds/impact_water.mp3", Volume = 1 },
	-- every disaster strike its OWN sound (owner: "why do i hear the same disaster strike sound for every
	-- disaster" - icicles, acid rain and crystal spikes all played the 10 s Rock Burst). All Pro Sound Effects.
	IcicleCrack = { Id = "rbxassetid://122218831341898", Volume = 0.6 }, -- (the raid's ice shatter: the slow 4 s crackle "sounds weird" - owner)
	AcidHiss = { Id = "rbxassetid://9114887944", Volume = 0.6, Speed = 1.25 }, -- Pneumatic Air Hisses 1 (acid)
	GeyserBlast = { Id = "rbxassetid://9114887944", Volume = 0.8, Speed = 0.8 }, -- (deeper: a geyser)
	SporePuff = { Id = "rbxassetid://9114887944", Volume = 0.45, Speed = 0.6 }, -- (soft, low: spores)
	WaveCrash = { Id = "rbxassetid://9119479417", Volume = 0.9 }, -- Splashes Large Objects 6
	GlassSmash = { Id = "rbxassetid://9114031948", Volume = 0.45 }, -- Debris Glass 4 (crystal spikes)
	PrismZap = { Id = "rbxassetid://9116282646", Volume = 0.7, Speed = 1.6 }, -- (a thin, high zap: the prism beam)
	CandyBounce = { Id = "rbxassetid://9113730239", Volume = 0.9 }, -- Catch Ball 1 (rubbery: gumballs)
	LavaBurst = { Id = "rbxassetid://9114554766", Volume = 0.25 }, -- Gas Fire Explosion 4
	Shadow = { Id = "rbxassetid://9114170094", Volume = 0.8 }, -- Dream Weirdness (ghostly wails)
	SandBlast = { Id = "rbxassetid://9118771226", Volume = 0.6 }, -- (the raid's sand slide: a sand burst)
	LobbyMusic = { Id = "rbxassetid://1836009208", Volume = 0.3 }, -- Classic Easter (APM) - hub
	LobbyMusic2 = { Id = "rbxassetid://1839900634", Volume = 0.3 }, -- Grieg: Morning (Peer Gynt), full orchestra (APM, Juice Music) - hub (owner: the real Morning Mood, was a kalimba cover)
	StageMusic = { Id = "rbxassetid://1842374008", Volume = 0.25 }, -- Pirates' Playtime - out in the stages
	-- each stage has its own AMBIENT SOUND instead of music (ClientFX picks it from the stage you're in)
	MusicMeadow = { Id = "rbxassetid://91349582274593", Volume = 0.45 }, -- birds chirping
	MusicDesert = { Id = "rbxassetid://81404060588532", Volume = 0.35 }, -- howling desert wind
	MusicFrozen = { Id = "rbxassetid://4175285709", Volume = 0.4 }, -- blizzard
	MusicVolcano = { Id = "rbxassetid://9112823563", Volume = 0.45 }, -- lava rumble (ProSoundEffects)
	MusicStorm = { Id = "rbxassetid://138155969768405", Volume = 0.45 }, -- thunder & rain
	MusicCosmic = { Id = "rbxassetid://9112795463", Volume = 0.4 }, -- deep space hum (ProSoundEffects)
	MusicJungle = { Id = "rbxassetid://9112801967", Volume = 0.5 }, -- Jungle Ambience 2 (ProSoundEffects)
	MusicAbyss = { Id = "rbxassetid://9112795400", Volume = 0.45, Speed = 0.85 }, -- Hollow Rumble 3: deep water pressure
	MusicCandy = { Id = "rbxassetid://9043210085", Volume = 0.28 }, -- Music Box 6 (APM): a sweet music box
	MusicCrystal = { Id = "rbxassetid://9120750072", Volume = 0.4 }, -- delicate wind chimes (ProSoundEffects)
	MusicWasteland = { Id = "rbxassetid://81404060588532", Volume = 0.45, Speed = 0.8 }, -- (dry wind)
	MusicShadow = { Id = "rbxassetid://9125440141", Volume = 0.45 }, -- eerie choral whisper wind (ProSoundEffects)
	ChaseMusic = { Id = "rbxassetid://1835245299", Volume = 0.35 }, -- Fleeing the Enemy 30B - a disaster is chasing you!
	-- every RAID BOSS its own battle track (owner: "each raid should have their own boss music") - APM, licensed
	RaidMusicMeadow = { Id = "rbxassetid://1836104000", Volume = 0.4 }, -- Determined Epic Theme (golem)
	RaidMusicDesert = { Id = "rbxassetid://9040297956", Volume = 0.4 }, -- Prince Of Persia (scorpion, Arabian drums)
	RaidMusicFrozen = { Id = "rbxassetid://1846428560", Volume = 0.4 }, -- Forces Of Nature (yeti)
	RaidMusicVolcano = { Id = "rbxassetid://1838626086", Volume = 0.4 }, -- Hell Ride (komodo)
	RaidMusicStorm = { Id = "rbxassetid://9046674561", Volume = 0.4 }, -- Taiko Thunderstorm (thundercloud)
	RaidMusicCosmic = { Id = "rbxassetid://9046497002", Volume = 0.4 }, -- The Final Battle, space opera (void horror)
	RaidMusicJungle = { Id = "rbxassetid://1835248722", Volume = 0.4 }, -- Stalking the Prey (serpent)
	RaidMusicAbyss = { Id = "rbxassetid://9042642782", Volume = 0.4 }, -- Alien Nation, bestial (kraken)
	RaidMusicCandy = { Id = "rbxassetid://9038460167", Volume = 0.4 }, -- Christmas Frenzy, bells (gingerbread)
	RaidMusicCrystal = { Id = "rbxassetid://1848107874", Volume = 0.4 }, -- Fight For A Tomorrow (crystal golem)
	RaidMusicWasteland = { Id = "rbxassetid://9040004841", Volume = 0.4 }, -- Outbreak, sci-fi drums (mutant)
	RaidMusicShadow = { Id = "rbxassetid://9042642774", Volume = 0.4 }, -- Escape the Fate, monster horror (reaper)
	RoundMusic = { Id = "rbxassetid://1841012392", Volume = 0.3 }, -- Dramatic Drone 3
}

-- ---------------------------------------------------------------
-- BIOME AMBIENCE (ClientFX): walk into a stage and it sounds like that place.
--  Bed   = a second looping layer under the stage's Music<Stage> track
--  Spots = one-shots played at a random spot 25-60 studs around you
--          every Every = {min, max} seconds (Len = cut-off in seconds)
-- Never plays in the safe zone. All Pro Sound Effects (licensed) unless noted.
-- ---------------------------------------------------------------
local function snd(id, vol, len, speed)
	return { Id = "rbxassetid://" .. id, Volume = vol, Len = len, Speed = speed }
end
Config.Biome = {
	Meadow = { Every = { 10, 20 }, Spots = { snd(9112742473, 0.35, 6) } }, -- birdsong close by
	Desert = { Every = { 12, 24 }, Spots = { snd(9125598512, 0.5), snd(9125598509, 0.45) } }, -- hawk screeches
	Frozen = {
		Bed = snd(9112796414, 0.18), -- ice creaking and cracking
		Every = { 9, 18 },
		Spots = { snd(9120790529, 0.45), snd(9114858761, 0.5, 4), snd(9114858178, 0.45, 4) }, -- wolf howl, ice cracks
	},
	Volcano = { Every = { 14, 26 }, Spots = { snd(9114224675, 0.35, 5) } }, -- distant eruption rumble
	Storm = { Every = { 8, 16 }, Spots = { snd(9116282646, 0.35, 3, 0.8) } }, -- far-off thunder
	Cosmic = {
		Bed = snd(9125360984, 0.15), -- alien static crackles
		Every = { 10, 20 },
		Spots = { snd(9126095188, 0.25, 4), snd(9125635285, 0.35, nil, 0.7) }, -- telemetry beeps, star shimmer
	},
	Jungle = {
		Bed = snd(9114891426, 0.22), -- insects
		Every = { 8, 16 },
		Spots = { snd(9114891995, 0.45, 6), snd(9113175439, 0.35) }, -- jungle bird, elephant trumpet
	},
	Abyss = {
		Bed = snd(9112752570, 0.3), -- bubbles dribbling up
		Every = { 6, 12 },
		Spots = { snd(9125409840, 0.5), snd(9120347139, 0.5) }, -- bubble bursts
	},
	Candy = { Every = { 7, 14 }, Spots = { snd(9117842018, 0.4), snd(9117848644, 0.4), snd(9125635464, 0.35) } }, -- pops & sparkles
	Crystal = {
		Bed = snd(9116389552, 0.15), -- magic glow hum
		Every = { 8, 16 },
		Spots = { snd(9125635467, 0.4), snd(9125635464, 0.35) }, -- crystal chime pass-bys
	},
	Wasteland = {
		Bed = snd(9114564963, 0.12), -- geiger counter ticking
		Every = { 10, 20 },
		Spots = { snd(9116638731, 0.4), snd(9114564986, 0.3, 4) }, -- metal groans, geiger burst
	},
	Shadow = {
		Bed = snd(9112757456, 0.2), -- cicadas & crows at night
		Every = { 7, 14 },
		Spots = { snd(9118066302, 0.5), snd(9118066003, 0.5), snd(9114009761, 0.4, 4), snd(9120790529, 0.3) }, -- ravens, crows, a howl
	},
}

-- ---------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------
local SUFFIXES = { "", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc" }
function Config.Format(n)
	n = tonumber(n) or 0
	if n < 1000 then
		return tostring(math.floor(n))
	end
	local i = 1
	while n >= 1000 and i < #SUFFIXES do
		n = n / 1000
		i += 1
	end
	if n >= 100 then
		return string.format("%d%s", math.floor(n), SUFFIXES[i])
	end
	local r = math.floor(n * 10) / 10
	if r == math.floor(r) then
		return string.format("%d%s", r, SUFFIXES[i]) -- 10K, not 10.0K
	end
	return string.format("%.1f%s", r, SUFFIXES[i])
end

local petIndex = {}
for eggKey, egg in pairs(Config.Eggs) do
	for _, p in ipairs(egg.Pets) do
		p.Egg = eggKey
		petIndex[p.Name] = p
	end
end
-- the stage dragons that became their own creatures (2026-10): old saves still say the old name
Config.PetRenamed = {
	["Sand Dragon"] = "Golden Sphinx",
	["Ice Dragon"] = "Frost Phoenix",
	["Storm Dragon"] = "Tempest Tri-Wyrm",
	["Storm Pegasus"] = "Tempest Tri-Wyrm", -- (2026-10-16: the Storm egg's Secret is now the Tri-Wyrm)
	["Jungle Dragon"] = "Jade Kong",
	["Sugar Dragon"] = "Gummy Octopus",
	["Crystal Dragon"] = "Prism Titan",
	["Nuclear Dragon"] = "Sludge Serpent",
	["Eclipse Dragon"] = "Eclipse Reaper",
	["Toxic Hydra"] = "Mutant Behemoth", -- (2026-10-16: one hydra was enough)
	["Shadow King"] = "Abyss Warlord", -- (2026-10-17: the Kingslayer pet; the raid boss is still the Shadow King)
	["Reef Shark"] = "Abyssal Manta", -- (2026-10-17: no repeated animals in one egg)
	["Supercharged Dragon"] = "Tesla Mantis", -- (2026-10-17: no repeated animals in one egg)
	["Volt Wolf"] = "Volt Raptor", -- (2026-10-17: no repeated animals in one egg)
	["Storm Pup"] = "Breezy Hamster", -- (2026-10-17: no repeated animals in one egg)
	["Shadow Jaguar"] = "Shadow Basilisk", -- (2026-10-17: no repeated animals in one egg)
	["Snow Seal"] = "Frost Lemming", -- (2026-10-17: no repeated animals in one egg)
	["Shadow Reaper"] = "Shadow Manticore", -- (2026-10-17: no repeated animals in one egg)
}
function Config.GetPetDef(name)
	return petIndex[name] or petIndex[Config.PetRenamed[name] or ""]
end

-- a pet's stats at a given level (levels make every stat stronger)
function Config.PetStats(def, level)
	local s = Config.PetScale(level)
	return {
		Boost = math.max(1, math.floor(def.Boost * s * 0.05 + 0.5)),
		PerkValue = def.Perk and math.floor(def.PerkValue * s * 10 + 0.5) / 10 or 0,
		ResistValue = def.Resist and math.min(Config.MaxResist, math.floor(def.ResistValue * s + 0.5)) or 0,
	}
end

function Config.EggForTier(tier)
	tier = math.clamp(tier, 1, Config.SurvivalMaxTier or 4)
	return Config.EggOrder[tier]
end

function Config.PetIncome(def, level, mut)
	-- (rounded the way it always was, THEN x MoneyScale: exactly 30x the old incomes, so the balance is unchanged)
	return math.max(1, math.floor(def.Boost * 0.1 * (1 + ((level or 1) - 1) * 0.1) * Config.MutMult(mut) + 0.5))
		* (Config.MoneyScale or 1)
end
Config.OfflineRate = 0.5 -- pets earn half while you're away

-- mutations: rare variants that earn more. Fuse 3 of the same pet to upgrade it one step
Config.Mutations = {
	Golden = { Icon = "⭐", Name = "Golden", Mult = 2, Chance = 6, Color = Color3.fromRGB(255, 205, 50) },
	Rainbow = { Icon = "🌈", Name = "Rainbow", Mult = 3, Chance = 2, Color = Color3.fromRGB(255, 120, 220) },
	Void = { Icon = "🌌", Name = "Void", Mult = 5, Chance = 0.4, Color = Color3.fromRGB(150, 70, 255) },
}
Config.MutationOrder = { "Golden", "Rainbow", "Void" }
Config.FuseNext = { [""] = "Golden", Golden = "Rainbow", Rainbow = "Void" } -- (old single-step chain, kept for reference)

-- STACKING MUTATIONS: a pet can carry several at once. A pet's Mut is the names joined
-- in order, e.g. "Golden", "GoldenVoid", "GoldenRainbowVoid". Cash multipliers multiply:
-- Golden x2, Rainbow x3, Void x5 -> Golden+Rainbow x6, Rainbow+Void x15, all three x30.
function Config.MutList(mut)
	local list = {}
	mut = tostring(mut or "")
	for _, k in ipairs(Config.MutationOrder) do
		if string.find(mut, k, 1, true) then
			table.insert(list, k)
		end
	end
	return list
end
function Config.MutKey(list)
	return table.concat(list, "")
end
function Config.MutMult(mut)
	local m = 1
	for _, k in ipairs(Config.MutList(mut)) do
		m *= Config.Mutations[k].Mult
	end
	return m
end
function Config.MutTop(mut) -- the strongest one (decides the skin)
	local l = Config.MutList(mut)
	return l[#l] or ""
end
-- one table that reads like a single mutation: Icon "⭐🌌", Name "Golden + Void", Mult 10
function Config.MutInfo(mut)
	local l = Config.MutList(mut)
	if #l == 0 then
		return nil
	end
	local icons, names = {}, {}
	for _, k in ipairs(l) do
		table.insert(icons, Config.Mutations[k].Icon)
		table.insert(names, Config.Mutations[k].Name)
	end
	local top = Config.Mutations[l[#l]]
	return {
		Icon = table.concat(icons, ""),
		Name = table.concat(names, " + "),
		Mult = Config.MutMult(mut),
		Color = top.Color,
		Count = #l,
		Top = l[#l],
		List = l,
	}
end
-- fusing 3 of the same pet ADDS the next mutation it doesn't have yet (Golden first, then Rainbow, then Void)
function Config.FuseResult(mut)
	local l = Config.MutList(mut)
	for _, k in ipairs(Config.MutationOrder) do
		if not table.find(l, k) then
			table.insert(l, k)
			table.sort(l, function(a, b)
				return table.find(Config.MutationOrder, a) < table.find(Config.MutationOrder, b)
			end)
			return Config.MutKey(l)
		end
	end
	return nil -- already has all three
end
Config.FuseCost = { [""] = 0, Golden = 0, Rainbow = 0 } -- free: you give up 3 pets

-- potions: bought with cash, run for a while (stacking adds time)
Config.Potions = {
	-- Cost = price in $ cash
	-- (the key stays "Luck" so saved timers / quest rewards keep working; it's the Big Pet Potion now)
	Luck = {
		Icon = "🐘",
		Name = "Big Pet Potion",
		Art = "rbxassetid://100996093869380", -- (the block-built bottle's photo - tools/claude_design/potions + icon_render.py)
		Badge = "BIG",
		Desc = "Hatch BIGGER pets!",
		BigChance = 0.35, -- each hatch: this chance of a pet x2 the weight...
		HugeChance = 0.1, -- ...or this chance of a HUGE one, x4
		Minutes = 15,
		Cost = 106000,
		IncomeMinutes = 8, -- (was 8, then 3, then 0.6; 2026-10-29 owner: "3qa 51 trillion thats nothing for me" -> ~5 min tier)
		Color = Color3.fromRGB(255, 150, 60),
	},
	Cash = {
		Icon = "💵",
		Name = "Cash Potion",
		Art = "rbxassetid://132146499703584", -- (the block-built bottle's photo - tools/claude_design/potions + icon_render.py),
		Badge = "x2",
		Desc = "2x cash from everything",
		Minutes = 15,
		Cost = 133000,
		IncomeMinutes = 5, -- (was 10, then 4, then 1)
		Color = Color3.fromRGB(255, 205, 60),
	},
	Hatch = {
		Icon = "⏩",
		Name = "Quick Hatch Potion",
		Art = "rbxassetid://125835669685583", -- (the block-built bottle's photo - tools/claude_design/potions + icon_render.py),
		Badge = "x2",
		Short = "HATCH", -- (the hotbar slot's name: "QUICK HATCH" was too long to read)
		Desc = "Pen eggs hatch 2x faster",
		Minutes = 10,
		Cost = 66000,
		IncomeMinutes = 6, -- (was 5, then 2, then 0.4)
		Color = Color3.fromRGB(255, 110, 200),
	},
	Speed = {
		Icon = "👟",
		Name = "Speed Potion",
		Art = "rbxassetid://79793995990023", -- (the block-built bottle's photo - tools/claude_design/potions + icon_render.py),
		Badge = "+30%",
		Desc = "+30% run speed",
		Minutes = 10,
		Cost = 40000,
		IncomeMinutes = 4, -- (was 3, then 1, then 0.25)
		Color = Color3.fromRGB(90, 170, 255),
	},
}
Config.PotionOrder = { "Speed", "Hatch", "Luck", "Cash" }
-- a potion's price grows with you - the BIGGER of:
--   * your Speed: Cost x PotionStageMult for every stage past Meadow that your Speed lets you into
--   * your income: IncomeMinutes of your pets' cash (a Cash Potion = 4 minutes of income for 15 min of 2x)
-- (Speed counts too, so spending all your cash first doesn't make potions cheap) - rounded to a tidy number
-- (owner: "potion prices very unfair" - it was x6 a stage while income grows ~x2.6, so a Cash Potion cost 9 hours of
-- income at Meadow and thousands of hours late; now every potion = a few minutes of income at every stage)
Config.PotionStageMult = 2.6
Config.PotionMeadowMult = 0.02 -- (the Meadow floor: new players can afford a potion in a few minutes)
function Config.PotionStage(speed)
	local n = 1
	for i, st in ipairs(Config.Stages) do
		if (tonumber(speed) or 0) >= (st.Speed or 0) then
			n = i
		end
	end
	return n
end
-- (owner 2026-10-30, "what is up with the potions": right after a rebirth your income is big but your cash is new -
-- a Speed potion cost 4x what you had. A potion never costs more than this share of the cash you're holding; with a
-- big bank the income price still applies)
Config.PotionMaxCashShare = 0.25
Config.PotionMinShare = 0.1
function Config.PotionCost(key, incomePerSec, speed, cash)
	local pt = Config.Potions[key]
	if not pt then
		return 0
	end
	-- (Meadow: a brand-new player with $0 saw $1.2M-$4M potions - owner: "why are potions in the millions when
	-- i have 0 dollars and 20 speed". In the Meadow the floor is 2% of that: ~$24K-$80K)
	-- (2026-10-24, owner: "prices are STILL INSANE i have 1.3 million" - the Speed part multiplied x2.6 a stage and
	-- set the price on its own: $8.2M at 38K Speed whatever you earned. Now it's ONLY the small new-player floor;
	-- the price is IncomeMinutes of your pets' income.)
	local floorPrice = (pt.Cost or 0) * Config.PotionMeadowMult
	local full = (tonumber(incomePerSec) or 0) * 60 * (pt.IncomeMinutes or 1)
	local c = full
	if cash then
		-- (...but never under PotionMinShare of the income price: spending your cash down first mustn't make potions
		-- nearly free)
		c = math.max(math.min(full, (tonumber(cash) or 0) * Config.PotionMaxCashShare), full * Config.PotionMinShare)
	end
	c = math.max(floorPrice, c)
	c *= 1 - Config.PotionSalePct() / 100 -- (a server-wide POTION SALE running now)
	local mag = 10 ^ math.max(0, math.floor(math.log10(math.max(c, 1))) - 1) -- 2 significant digits
	return math.ceil(c / mag) * mag
end
-- POTION SALES (owner 2026-10-30): random server events - every 10-30 min 10-40% off for 45 s, every 1-3 h 50% off
-- for 30 s, and (UltraChance of the small ones) a 75% OFF. Potions.luau runs them; the sale lives on the
-- ReplicatedStorage.PotionStock folder (SalePct / SaleEnds, os.time()) so the price below is the same everywhere.
Config.PotionSales = {
	Small = { Every = { 600, 1800 }, Pct = { 10, 40 }, Dur = 45 },
	Big = { Every = { 3600, 10800 }, Pct = 50, Dur = 30 },
	UltraChance = 0.03,
	UltraPct = 75,
}
function Config.PotionSalePct()
	local f = game:GetService("ReplicatedStorage"):FindFirstChild("PotionStock")
	local ends = f and f:GetAttribute("SaleEnds")
	if ends and os.time() < ends then
		return tonumber(f:GetAttribute("SalePct")) or 0
	end
	return 0
end
-- POTION STOCK (the Potion Shop): one stock for the WHOLE server. Every Restock seconds each potion is
-- refilled with a random amount (Min..Max); when it's gone it's SOLD OUT for everyone until the restock.
-- Bought potions go to your hotbar as bottles - you drink one to start it (DrinkTime seconds).
Config.PotionStock = {
	Restock = 300, -- (5 minutes - owner 2026-10-29: "put potion down to 5 min restock")
	Speed = { Min = 2, Max = 6 },
	Hatch = { Min = 1, Max = 5 },
	Luck = { Min = 0, Max = 3 },
	Cash = { Min = 0, Max = 3 },
}
Config.PotionDrinkTime = 1.2
Config.MaxPotionsHeld = 20 -- of each kind, in your hotbar

-- trails: buy with cash, or unlock with a win streak
-- ITEM SHOP (the booth between the Fuse Machine and SELL): weapons, priced for the stage you'd buy them at
-- (econ sim: a whole run to Shadow earns ~$580M; the Void Scythe is the after-your-first-rebirth goal and
-- weapons are kept through rebirth). The Bat is free; each one up hits a
-- RAID boss harder (Damage x) and takes less of its damage (Shield %). In PvP every weapon is the same
-- (knock the egg carrier ~5 studs, steal their egg), so rich players can't bully new ones.
-- Models: tools/blender_bat.py (Bat) + tools/setpieces/Weapons.py (baked + uploaded). Upright, Grip = the
-- hand's height on the model, Center = the mesh's centre (model space), FxY = where the live effect sits.
-- SwingSfx / HitSfx: the sounds layered on a swing / a hit (wood thump, metal clang, ice, zap, magic...).
Config.Weapons = {
	{
		Key = "Bat",
		SwingSfx = { { 114339845055217, 1, 0.8 } }, -- (sound id, pitch, volume)
		HitSfx = { { 9113502506, 1, 1 } },
		Swing = "Bat",
		Name = "Bat",
		Cost = 0,
		Rarity = "Common", -- (Gear Shop card colour)
		Robux = 0, -- (Gear Shop purple button; product Config.Products.Weapon_Bat)
		Damage = 1,
		Shield = 0,
		Mesh = "rbxassetid://136311314924613",
		Tex = "rbxassetid://106804881238016",
		Size = Vector3.new(0.88, 4.8, 0.88),
		Center = Vector3.new(0, 2.4, 0),
		Grip = 0.95,
		C1 = Color3.fromRGB(214, 160, 98),
		C2 = Color3.fromRGB(120, 70, 30),
	},
	{
		Key = "NailBat",
		SwingSfx = { { 114339845055217, 0.95, 0.8 } }, -- (sound id, pitch, volume)
		HitSfx = { { 9113502506, 0.9, 1 }, { 9119072660, 1.4, 0.35 } },
		Swing = "Bat",
		Name = "Nail Bat",
		Cost = 110000,
		Rarity = "Common", -- (Gear Shop card colour)
		Robux = 29, -- (Gear Shop purple button; product Config.Products.Weapon_NailBat)
		Damage = 1.5,
		Shield = 0.05,
		Mesh = "rbxassetid://91951228496481",
		Tex = "rbxassetid://117918609931363",
		Size = Vector3.new(1.483, 5.308, 1.478),
		Center = Vector3.new(0, 2.604, 0.004),
		Grip = 1,
		C1 = Color3.fromRGB(190, 140, 90),
		C2 = Color3.fromRGB(90, 60, 40),
	},
	{
		Key = "SteelBat",
		SwingSfx = { { 114339845055217, 1.1, 0.8 } }, -- (sound id, pitch, volume)
		HitSfx = { { 9119072660, 1, 0.9 } },
		Swing = "Bat",
		Name = "Steel Bat",
		Cost = 1e7,
		Rarity = "Uncommon", -- (Gear Shop card colour)
		Robux = 79, -- (Gear Shop purple button; product Config.Products.Weapon_SteelBat)
		Damage = 2.2,
		Shield = 0.1,
		Mesh = "rbxassetid://121457808335402",
		Tex = "rbxassetid://102424285123467",
		Size = Vector3.new(0.87, 5.302, 0.885),
		Center = Vector3.new(0, 2.601, -0.008),
		Grip = 1,
		C1 = Color3.fromRGB(200, 210, 225),
		C2 = Color3.fromRGB(40, 90, 200),
	},
	{
		Key = "IceHammer",
		SwingSfx = { { 81824065440157, 0.75, 1 } }, -- (sound id, pitch, volume)
		HitSfx = { { 9125672726, 1, 0.6 }, { 122218831341898, 1, 0.9 } },
		Swing = "Chop",
		Name = "Ice Hammer",
		Cost = 1.5e8,
		Rarity = "Rare", -- (Gear Shop card colour)
		Robux = 199, -- (Gear Shop purple button; product Config.Products.Weapon_IceHammer)
		Damage = 3.2,
		Shield = 0.15,
		Mesh = "rbxassetid://99547526316471",
		Tex = "rbxassetid://89571439585595",
		Size = Vector3.new(4.836, 7.217, 1.65),
		Center = Vector3.new(0, 3.159, 0),
		Grip = 1,
		FxY = 4.75,
		Fx = "Snow",
		C1 = Color3.fromRGB(150, 225, 255),
		C2 = Color3.fromRGB(40, 110, 220),
	},
	{
		Key = "LavaSword",
		SwingSfx = { { 137628815514180, 1, 0.22 } }, -- (these sword files are mastered loud) -- (sound id, pitch, volume)
		HitSfx = { { 85312427064187, 1, 0.28 }, { 9113502506, 0.8, 0.4 } },
		Swing = "Slash",
		Name = "Lava Sword",
		Cost = 1.5e9,
		Rarity = "Epic", -- (Gear Shop card colour)
		Robux = 499, -- (Gear Shop purple button; product Config.Products.Weapon_LavaSword)
		Damage = 4.5,
		Shield = 0.2,
		Mesh = "rbxassetid://104258174942349",
		Tex = "rbxassetid://109715047823217",
		Size = Vector3.new(2.6, 6.251, 0.76),
		Center = Vector3.new(0, 2.826, 0),
		Grip = 1,
		FxY = 3.8,
		Fx = "Fire",
		C1 = Color3.fromRGB(255, 160, 40),
		C2 = Color3.fromRGB(170, 30, 20),
	},
	{
		Key = "StormAxe",
		SwingSfx = { { 81824065440157, 0.85, 1 } }, -- (sound id, pitch, volume)
		HitSfx = { { 9114277757, 1, 0.9 }, { 9125672726, 1.1, 0.5 } },
		Swing = "Chop",
		Name = "Storm Axe",
		Cost = 1e10,
		Rarity = "Legendary", -- (Gear Shop card colour)
		Robux = 999, -- (Gear Shop purple button; product Config.Products.Weapon_StormAxe)
		Damage = 6.5,
		Shield = 0.25,
		Mesh = "rbxassetid://72574741835792",
		Tex = "rbxassetid://133148554040331",
		Size = Vector3.new(3.395, 6.598, 0.7),
		Center = Vector3.new(0.581, 2.689, 0),
		Grip = 1,
		FxY = 4.55,
		Fx = "Sparks",
		C1 = Color3.fromRGB(120, 190, 255),
		C2 = Color3.fromRGB(80, 40, 150),
	},
	{
		Key = "CosmicBlade",
		SwingSfx = { { 128079790745111, 1.1, 0.22 }, { 139366885078517, 1.2, 0.18 } }, -- (loud files) -- (sound id, pitch, volume)
		HitSfx = { { 140209514807090, 1, 0.3 } },
		Swing = "Slash",
		Name = "Cosmic Blade",
		Cost = 6.2e10,
		Rarity = "Mythic", -- (Gear Shop card colour)
		Robux = 1999, -- (Gear Shop purple button; product Config.Products.Weapon_CosmicBlade)
		Damage = 9,
		Shield = 0.3,
		Mesh = "rbxassetid://82344558000767",
		Tex = "rbxassetid://139647901548986",
		Size = Vector3.new(3.696, 6.927, 0.985),
		Center = Vector3.new(0, 3.114, 0.018),
		Grip = 1,
		FxY = 4.1,
		Fx = "Stars",
		C1 = Color3.fromRGB(255, 130, 230),
		C2 = Color3.fromRGB(90, 50, 200),
	},
	{
		Key = "VoidScythe",
		SwingSfx = { { 108598690388763, 0.65, 1 }, { 140602821561280, 0.8, 0.5 } }, -- (sound id, pitch, volume)
		HitSfx = { { 140602821561280, 0.7, 0.9 }, { 9113502506, 0.7, 0.6 } },
		Swing = "Reap",
		Name = "Void Scythe",
		Cost = 5e11,
		Rarity = "Cosmic", -- (Gear Shop card colour)
		Robux = 3499, -- (Gear Shop purple button; product Config.Products.Weapon_VoidScythe)
		Damage = 16, -- (its big sweep is slow: x16 keeps it above the Cosmic Blade per second)
		Shield = 0.35,
		Mesh = "rbxassetid://138625958507482",
		Tex = "rbxassetid://94215027258138",
		Size = Vector3.new(2.961, 7.986, 0.89),
		Center = Vector3.new(1.01, 3.368, -0.085),
		Grip = 1,
		-- (owner 2026-10-29: "scythe is positioned in the arm" ... tilting it was "so weird" - "no like this" [a hammer
		-- held straight up in front of the hand]: UPRIGHT like every other weapon, just moved out in front of the hand
		-- so the long shaft clears the arm + shoulder)
		HoldForward = 0.9,
		FxY = 6.2,
		Fx = "Void",
		C1 = Color3.fromRGB(170, 90, 255),
		C2 = Color3.fromRGB(20, 10, 40),
		Rainbow = false,
	},
}
-- how each kind of weapon swings (ClientFX draws them; Bat.luau lands the hit at HitAt and waits Dur)
Config.SwingStyles = {
	-- WEAPON TYPES PLAY DIFFERENTLY in boss fights (owner plan "swords swing fast, hammers slower but harder, scythes
	-- reach further"; before this, a slower swing simply did less damage per second). Name/Tip = the Gear card's
	-- line; DmgMult = x every boss hit; Reach = extra studs; StunBonus = x on a STUNNED boss; Combo = every Every-th
	-- hit landed within Window s of the last one does x Mult. Balanced to ~the same damage per second (a Lune test).
	Bat = { Dur = 0.52, HitAt = 0.2, Name = "Bat", Tip = "All-rounder" }, -- a flat sweep across the front
	Chop = { -- overhead, slammed down (hammer, axe)
		Dur = 0.62,
		HitAt = 0.3,
		Name = "Heavy",
		Tip = "+30% hits, +25% on a stunned boss",
		DmgMult = 1.3,
		StunBonus = 1.25,
	},
	Slash = { -- a quick diagonal cut (swords)
		Dur = 0.46,
		HitAt = 0.18,
		Name = "Fast",
		Tip = "Fast swings, every 3rd hit +60%",
		DmgMult = 0.82,
		Combo = { Every = 3, Mult = 1.6, Window = 1.2 },
	},
	Reap = { -- a huge wide sweep from far behind (scythe)
		Dur = 0.74,
		HitAt = 0.38,
		Name = "Long Reach",
		Tip = "+45% hits, +8 studs reach",
		DmgMult = 1.45,
		Reach = 8,
	},
}
-- a style's average boss damage per second for a weapon of Damage 1 (outside stuns): what the balance test checks
function Config.SwingDPS(style)
	local st = Config.SwingStyles[style] or Config.SwingStyles.Bat
	local m = st.DmgMult or 1
	if st.Combo then
		m *= (st.Combo.Every - 1 + st.Combo.Mult) / st.Combo.Every
	end
	return m / st.Dur
end
-- WEAPON SPECIALS (owner: "each weapon = own move" ... "with the animations of their own move"): in a BOSS FIGHT
-- every SpecialEvery-th swing is your weapon's SPECIAL - its own animation (ClientFX STYLES "Sp_<Key>"), its own
-- effect (BossClient "Special") and its own bonus (BossFights.batHit). No button: it just happens as you hit.
--   Mult = x a normal hit; Stun = s the boss is stunned (StunMult hits); Freeze = s it's frozen solid (stunned + no
--   new attack); Dot = { Ticks, Mult } damage over time (0.5 s apart); Chain = extra lightning hits (x ChainMult);
--   Reach = extra studs of reach (a ranged special)
Config.SpecialEvery = 4
Config.WeaponSpecials = {
	Bat = { Name = "HOME RUN!", Dur = 0.95, HitAt = 0.55, Mult = 2.5 },
	NailBat = { Name = "NAIL FRENZY!", Dur = 0.95, HitAt = 0.3, Mult = 1, Dot = { Ticks = 4, Mult = 0.6 } },
	SteelBat = { Name = "STEEL SLAM!", Dur = 1.0, HitAt = 0.55, Mult = 2, Stun = 1.2 },
	IceHammer = { Name = "DEEP FREEZE!", Dur = 1.1, HitAt = 0.65, Mult = 2, Freeze = 2.5 },
	LavaSword = { Name = "MAGMA SPIN!", Dur = 0.95, HitAt = 0.45, Mult = 1.5, Dot = { Ticks = 5, Mult = 0.5 } },
	StormAxe = { Name = "THUNDER STRIKE!", Dur = 1.15, HitAt = 0.7, Mult = 1, Chain = 3, ChainMult = 0.9 },
	CosmicBlade = { Name = "STAR BEAM!", Dur = 0.9, HitAt = 0.42, Mult = 3, Reach = 30 },
	VoidScythe = { Name = "VOID REAPER!", Dur = 1.35, HitAt = 0.85, Mult = 3, Freeze = 1.2 },
}
for key, sp in pairs(Config.WeaponSpecials) do
	Config.SwingStyles["Sp_" .. key] = { Dur = sp.Dur, HitAt = sp.HitAt }
end
-- each weapon's PHOTO (its block-built model rendered + tilted, uploaded as an Image - owner 2026-10-24: "bat images
-- need to be uploaded"): the hotbar slot + the Weapon Shop show these (a live 3D view draws the baked models plain white)
Config.WeaponIcons = {
	Bat = "rbxassetid://123220220687196",
	NailBat = "rbxassetid://95801918726003",
	SteelBat = "rbxassetid://123465397922316",
	IceHammer = "rbxassetid://97469646679729",
	LavaSword = "rbxassetid://87712036588553",
	StormAxe = "rbxassetid://89266038114609",
	CosmicBlade = "rbxassetid://118575929998858",
	VoidScythe = "rbxassetid://109787234238520",
}
-- the GEAR SHOP's big card art (owner 2026-10-25 "gear shop like this"): the same render tilted with a thick dark
-- outline round the silhouette, like the reference shop (tools/weapon_card_art.py -> Models/Weapons3D/<Key>/card.png)
Config.WeaponCardArt = {
	Bat = "rbxassetid://100214825094381",
	NailBat = "rbxassetid://140059849289449",
	SteelBat = "rbxassetid://118009314075534",
	IceHammer = "rbxassetid://118471580827634",
	LavaSword = "rbxassetid://130682900838845",
	StormAxe = "rbxassetid://97640248233505",
	CosmicBlade = "rbxassetid://101901575976047",
	VoidScythe = "rbxassetid://119090775190254",
}
Config.WeaponByKey = {}
for i, w in ipairs(Config.Weapons) do
	w.Index = i
	w.Icon = Config.WeaponIcons[w.Key]
	Config.WeaponByKey[w.Key] = w
end

-- ---------------------------------------------------------------
-- GEAR (Brian's idea, owner 2026-11-05 "alr lets do it" - VOLCANO PILOT): some stage nests hold a GEAR BOX instead of
-- an egg. Carry + bank it like an egg (caught = it flies back); banked, it opens and rolls one piece of gear for one
-- of 3 slots - Weapon (the Config.Weapons you already know), Armor (less boss damage) or a Charm (a small boss-fight
-- bonus). Rarity Common 60 / Rare 28 / Epic 10 / Legendary 2 with pity; a duplicate scraps into Shards, Shards
-- upgrade a piece +1..+5. Beating the stage's boss gives a box too, + a 1% roll for its EXCLUSIVE piece.
-- Gear is kept through rebirth. No Robux boxes (earned only - no odds disclosure needed).
-- ---------------------------------------------------------------
Config.Gear = {
	Slots = { "Weapon", "Armor", "Charm" },
	SlotWeights = { Weapon = 30, Armor = 40, Charm = 30 }, -- (which slot a box rolls)
	Rarities = { { "Common", 60 }, { "Rare", 28 }, { "Epic", 10 }, { "Legendary", 2 } },
	Pity = { Epic = 25, Legendary = 60 }, -- the 25th box without an Epic+ is Epic; the 60th without a Legendary is one
	ExclusiveChance = 0.01, -- (a boss win: its exclusive piece)
	Scrap = { Common = 5, Rare = 15, Epic = 40, Legendary = 100, Exclusive = 250 }, -- shards for a duplicate
	UpgradeCost = { 20, 40, 70, 120, 200 }, -- shards for +1, +2 ... +5
	MaxPlus = 5,
	-- what +1 adds: weapon damage +6%, armor +1.5 points of damage cut, a charm's effect +10%
	PlusStep = { Weapon = 0.06, Armor = 0.015, Charm = 0.1 },
	ArmorCap = 0.5, -- (never more than half the boss's damage cut)
	-- armor's STAGE BONUS (owner plan: "Volcano armor resists the lava strikes"): an extra cut vs attacks with that
	-- Element (Config.Bosses.<Key>.Attacks.<Move>.Element); armor + resist together never pass TotalCap
	TotalCap = 0.65,
	RarityColor = {
		Common = Color3.fromRGB(190, 195, 205),
		Rare = Color3.fromRGB(60, 140, 255),
		Epic = Color3.fromRGB(235, 70, 235),
		Legendary = Color3.fromRGB(255, 195, 35),
		Exclusive = Color3.fromRGB(255, 80, 40),
	},
	-- the boxes: in which stage's nests (Chance = share of that stage's nests), and the weapon each rarity gives
	Boxes = {
		VolcanoBox = {
			Stage = "Volcano",
			Boss = "Volcano", -- (beating this boss gives one of these too)
			DisplayName = "Lava Gear Box",
			Chance = 0.25,
			Scale = 1.12, -- (x a normal egg of its stage tall: a box nest stands out)
			Color = Color3.fromRGB(70, 40, 34), -- (basalt crate)
			Spots = Color3.fromRGB(255, 120, 30), -- (glowing lava seams)
			Weapons = { Common = "NailBat", Rare = "SteelBat", Epic = "IceHammer", Legendary = "LavaSword" },
		},
	},
	-- armor + charms (weapons are Config.Weapons). Reduce = share of boss damage cut; Effect/Value = a charm's bonus:
	-- PetDmg / WeaponDmg = +x damage, Heal = HP back per hit you land, StunDmg = +x damage while the boss is stunned
	Items = {
		EmberVest = {
			Slot = "Armor",
			Rarity = "Common",
			Stage = "Volcano",
			Name = "Ember Vest",
			Reduce = 0.10,
			Resist = { Lava = 0.10 },
		},
		CinderPlate = {
			Slot = "Armor",
			Rarity = "Rare",
			Stage = "Volcano",
			Name = "Cinder Plate",
			Reduce = 0.18,
			Resist = { Lava = 0.12 },
		},
		MagmaMail = {
			Slot = "Armor",
			Rarity = "Epic",
			Stage = "Volcano",
			Name = "Magma Mail",
			Reduce = 0.26,
			Resist = { Lava = 0.15 },
		},
		InfernoArmor = {
			Slot = "Armor",
			Rarity = "Legendary",
			Stage = "Volcano",
			Name = "Inferno Armor",
			Reduce = 0.35,
			Resist = { Lava = 0.18 },
		},
		MagmaCrown = {
			Slot = "Armor",
			Rarity = "Exclusive",
			Stage = "Volcano",
			Boss = "Volcano",
			Name = "Magma Crown",
			Reduce = 0.40,
			Resist = { Lava = 0.20 },
		},
		CoalCharm = {
			Slot = "Charm",
			Rarity = "Common",
			Stage = "Volcano",
			Name = "Coal Charm",
			Effect = "PetDmg",
			Value = 0.10,
		},
		EmberCharm = {
			Slot = "Charm",
			Rarity = "Rare",
			Stage = "Volcano",
			Name = "Ember Charm",
			Effect = "WeaponDmg",
			Value = 0.15,
		},
		PhoenixFeather = {
			Slot = "Charm",
			Rarity = "Epic",
			Stage = "Volcano",
			Name = "Phoenix Feather",
			Effect = "Heal",
			Value = 3,
		},
		HeartOfMagma = {
			Slot = "Charm",
			Rarity = "Legendary",
			Stage = "Volcano",
			Name = "Heart of Magma",
			Effect = "StunDmg",
			Value = 0.25,
		},
	},
}
-- each piece's PHOTO for the Gear window (tools/claude_design armor/ + charms/ -> sa_bake -> icon_render, uploaded)
Config.Gear.Icons = {
	EmberVest = "rbxassetid://90573160552639",
	CinderPlate = "rbxassetid://106117427162885",
	MagmaMail = "rbxassetid://105122064663787",
	InfernoArmor = "rbxassetid://89708013359737",
	MagmaCrown = "rbxassetid://110539876881038",
	CoalCharm = "rbxassetid://127786838639140",
	EmberCharm = "rbxassetid://78115372097440",
	PhoenixFeather = "rbxassetid://121056709191114",
	HeartOfMagma = "rbxassetid://96562409864669",
}
for key, id in pairs(Config.Gear.Icons) do
	if Config.Gear.Items[key] then
		Config.Gear.Items[key].Icon = id
	end
end
Config.GearBoxByStage = {}
for key, b in pairs(Config.Gear.Boxes) do
	b.Key = key
	Config.GearBoxByStage[b.Stage] = b
end
function Config.isGearBox(key)
	return key ~= nil and Config.Gear.Boxes[key] ~= nil
end
-- what a gear key is: { Slot, Rarity, Name, ... } (a weapon key reads from Config.Weapons, its rarity from the boxes)
function Config.GearInfo(key)
	local it = Config.Gear.Items[key]
	if it then
		return it
	end
	local w = Config.WeaponByKey[key]
	if not w then
		return nil
	end
	local rarity = "Common"
	for _, b in pairs(Config.Gear.Boxes) do
		for r, wk in pairs(b.Weapons) do
			if wk == key then
				rarity = r
			end
		end
	end
	return { Slot = "Weapon", Rarity = rarity, Name = w.Name, Weapon = w }
end
-- a box's rarity: u in [0,1); sinceEpic / sinceLeg = boxes opened since the last Epic+ / Legendary (pity)
function Config.GearRollRarity(u, sinceEpic, sinceLeg)
	local P = Config.Gear.Pity
	if (sinceLeg or 0) + 1 >= P.Legendary then
		return "Legendary"
	end
	local total = 0
	for _, r in ipairs(Config.Gear.Rarities) do
		total += r[2]
	end
	local x = u * total
	local got = Config.Gear.Rarities[1][1]
	for _, r in ipairs(Config.Gear.Rarities) do
		if x < r[2] then
			got = r[1]
			break
		end
		x -= r[2]
	end
	if (sinceEpic or 0) + 1 >= P.Epic and (got == "Common" or got == "Rare") then
		return "Epic"
	end
	return got
end
-- one box: u1 = slot roll, u2 = rarity roll. Returns itemKey, rarity, slot
function Config.GearRollBox(boxKey, u1, u2, sinceEpic, sinceLeg)
	local box = Config.Gear.Boxes[boxKey]
	if not box then
		return nil
	end
	local G = Config.Gear
	local total = 0
	for _, s in ipairs(G.Slots) do
		total += G.SlotWeights[s]
	end
	local x, slot = u1 * total, G.Slots[#G.Slots]
	for _, s in ipairs(G.Slots) do
		if x < G.SlotWeights[s] then
			slot = s
			break
		end
		x -= G.SlotWeights[s]
	end
	local rarity = Config.GearRollRarity(u2, sinceEpic, sinceLeg)
	if slot == "Weapon" then
		return box.Weapons[rarity], rarity, slot
	end
	for key, it in pairs(G.Items) do
		if it.Slot == slot and it.Rarity == rarity and it.Stage == box.Stage and not it.Boss then
			return key, rarity, slot
		end
	end
	return box.Weapons[rarity], rarity, "Weapon" -- (no piece for that slot + rarity: its weapon instead)
end
-- shards it costs to go from +plus to +plus+1 (nil = maxed)
function Config.GearUpgradeCost(plus)
	return Config.Gear.UpgradeCost[(plus or 0) + 1]
end
function Config.GearWeaponMult(plus)
	return 1 + Config.Gear.PlusStep.Weapon * (plus or 0)
end
function Config.GearArmorReduce(key, plus)
	local it = Config.Gear.Items[key]
	if not it or it.Slot ~= "Armor" then
		return 0
	end
	return math.min(Config.Gear.ArmorCap, it.Reduce + Config.Gear.PlusStep.Armor * (plus or 0))
end
-- the armor's extra cut vs one element (0 if none)
function Config.GearResist(key, element)
	local it = Config.Gear.Items[key]
	return (it and element and it.Resist and it.Resist[element]) or 0
end
-- the whole boss-damage cut from your armor (+level) and its resist vs this attack's element, capped
function Config.GearDamageCut(key, plus, element)
	if not key or key == "" then
		return 0
	end
	return math.min(Config.Gear.TotalCap, Config.GearArmorReduce(key, plus) + Config.GearResist(key, element))
end
-- ANTI-CARRY: a boss only gives gear (its box + the exclusive roll) to players at its stage's speed
function Config.GearLootOK(need, speed)
	return (tonumber(speed) or 0) >= (tonumber(need) or 0)
end
function Config.GearCharmValue(key, plus)
	local it = Config.Gear.Items[key]
	if not it or it.Slot ~= "Charm" then
		return nil, 0
	end
	return it.Effect, it.Value * (1 + Config.Gear.PlusStep.Charm * (plus or 0))
end

Config.Trails = {
	-- Speed = extra speed while the trail is on (v17: trails are speed boosts)
	-- Robux = the price of the Trail_<Key> product; Rarity = the word under the name on its card; Image = its card photo
	-- listed in order of strength; each priced for the stage you'd buy it at (~30-60 min of that stage's income)
	{
		Key = "Sparkle",
		Robux = 19, -- R$ (Products.Trail_Sparkle: set the SAME price on the product)
		Rarity = "Common",
		Image = "rbxassetid://135109925763333", -- card photo (tools/claude_design/trails)
		Name = "Sparkle",
		Cost = 500, -- $ (owner 2026-10-24: "trails are insanly overpriced ... starting from 500" - the real price, not x MoneyScale)
		Speed = 0.05,
		C1 = Color3.fromRGB(255, 255, 255),
		C2 = Color3.fromRGB(180, 220, 255),
	},
	{
		Key = "Bubble",
		Robux = 25, -- R$ (Products.Trail_Bubble: set the SAME price on the product)
		Rarity = "Uncommon",
		Image = "rbxassetid://140126892710975", -- card photo (tools/claude_design/trails)
		Name = "Bubble",
		Cost = 2000, -- $ (owner 2026-10-25 "i think we need more trails" - the real price, not x MoneyScale)
		Speed = 0.06,
		C1 = Color3.fromRGB(200, 244, 255),
		C2 = Color3.fromRGB(90, 180, 255),
	},
	{
		Key = "Fire",
		Robux = 29, -- R$ (Products.Trail_Fire: set the SAME price on the product)
		Rarity = "Uncommon",
		Image = "rbxassetid://139883890743745", -- card photo (tools/claude_design/trails)
		Name = "Fire",
		Cost = 5000, -- $ (owner 2026-10-24: "trails are insanly overpriced ... starting from 500" - the real price, not x MoneyScale)
		Speed = 0.08,
		C1 = Color3.fromRGB(255, 220, 60),
		C2 = Color3.fromRGB(255, 60, 20),
	},
	{
		Key = "Candy",
		Robux = 39, -- R$ (Products.Trail_Candy: set the SAME price on the product)
		Rarity = "Uncommon",
		Image = "rbxassetid://102028474064145", -- card photo (tools/claude_design/trails)
		Name = "Candy",
		Cost = 20000, -- $ (owner 2026-10-25 "i think we need more trails" - the real price, not x MoneyScale)
		Speed = 0.09,
		C1 = Color3.fromRGB(255, 120, 190),
		C2 = Color3.fromRGB(255, 255, 255),
	},
	{
		Key = "Hot",
		Robux = 49, -- R$ (Products.Trail_Hot: set the SAME price on the product)
		Rarity = "Uncommon",
		Image = "rbxassetid://134163782647700", -- card photo (tools/claude_design/trails)
		Name = "Hot Streak",
		Streak = 5,
		Cost = 50000, -- $ (owner 2026-10-24: "trails are insanly overpriced ... starting from 500" - the real price, not x MoneyScale)
		Speed = 0.1,
		C1 = Color3.fromRGB(255, 170, 40),
		C2 = Color3.fromRGB(255, 40, 40),
	},
	{
		Key = "Lightning",
		Robux = 59, -- R$ (Products.Trail_Lightning: set the SAME price on the product)
		Rarity = "Rare",
		Image = "rbxassetid://72787987756968", -- card photo (tools/claude_design/trails)
		Name = "Lightning",
		Cost = 120000, -- $ (owner 2026-10-25 "i think we need more trails" - the real price, not x MoneyScale)
		Speed = 0.105,
		C1 = Color3.fromRGB(255, 240, 140),
		C2 = Color3.fromRGB(60, 100, 255),
	},
	{
		Key = "Ice",
		Robux = 79, -- R$ (Products.Trail_Ice: set the SAME price on the product)
		Rarity = "Rare",
		Image = "rbxassetid://92954331927601", -- card photo (tools/claude_design/trails)
		Name = "Ice",
		Cost = 250000, -- $ (owner 2026-10-24: "trails are insanly overpriced ... starting from 500" - the real price, not x MoneyScale)
		Speed = 0.11,
		C1 = Color3.fromRGB(200, 245, 255),
		C2 = Color3.fromRGB(60, 150, 255),
	},
	{
		Key = "Moonlight",
		Robux = 99, -- R$ (Products.Trail_Moonlight: set the SAME price on the product)
		Rarity = "Rare",
		Image = "rbxassetid://109625394676254", -- card photo (tools/claude_design/trails)
		Name = "Moonlight",
		Cost = 500000, -- $ (owner 2026-10-25 "i think we need more trails" - the real price, not x MoneyScale)
		Speed = 0.13,
		C1 = Color3.fromRGB(200, 220, 255),
		C2 = Color3.fromRGB(40, 60, 150),
	},
	{
		Key = "Toxic",
		Robux = 129, -- R$ (Products.Trail_Toxic: set the SAME price on the product)
		Rarity = "Rare",
		Image = "rbxassetid://89750620916577", -- card photo (tools/claude_design/trails)
		Name = "Toxic",
		Cost = 1000000, -- $ (owner 2026-10-24: "trails are insanly overpriced ... starting from 500" - the real price, not x MoneyScale)
		Speed = 0.15,
		C1 = Color3.fromRGB(190, 255, 80),
		C2 = Color3.fromRGB(40, 160, 40),
	},
	{
		Key = "Laser",
		Robux = 149, -- R$ (Products.Trail_Laser: set the SAME price on the product)
		Rarity = "Epic",
		Image = "rbxassetid://97760615491378", -- card photo (tools/claude_design/trails)
		Name = "Laser",
		Cost = 2500000, -- $ (owner 2026-10-25 "i think we need more trails" - the real price, not x MoneyScale)
		Speed = 0.165,
		C1 = Color3.fromRGB(255, 100, 100),
		C2 = Color3.fromRGB(200, 0, 20),
	},
	{
		Key = "Inferno",
		Robux = 199, -- R$ (Products.Trail_Inferno: set the SAME price on the product)
		Rarity = "Epic",
		Image = "rbxassetid://124804228623624", -- card photo (tools/claude_design/trails)
		Name = "Inferno",
		Streak = 10,
		Cost = 5000000, -- $ (owner 2026-10-24: "trails are insanly overpriced ... starting from 500" - the real price, not x MoneyScale)
		Speed = 0.18,
		C1 = Color3.fromRGB(255, 90, 0),
		C2 = Color3.fromRGB(80, 0, 0),
	},
	{
		Key = "Spooky",
		Robux = 249, -- R$ (Products.Trail_Spooky: set the SAME price on the product)
		Rarity = "Epic",
		Image = "rbxassetid://99634058636763", -- card photo (tools/claude_design/trails)
		Name = "Spooky",
		Cost = 12000000, -- $ (owner 2026-10-25 "i think we need more trails" - the real price, not x MoneyScale)
		Speed = 0.19,
		C1 = Color3.fromRGB(180, 90, 255),
		C2 = Color3.fromRGB(140, 255, 80),
	},
	{
		Key = "Rainbow",
		Robux = 299, -- R$ (Products.Trail_Rainbow: set the SAME price on the product)
		Rarity = "Legendary",
		Image = "rbxassetid://100356304778556", -- card photo (tools/claude_design/trails)
		Name = "Rainbow",
		Cost = 25000000, -- $ (owner 2026-10-24: "trails are insanly overpriced ... starting from 500" - the real price, not x MoneyScale)
		Speed = 0.2,
		C1 = Color3.fromRGB(255, 80, 80),
		C2 = Color3.fromRGB(80, 120, 255),
		Rainbow = true,
	},
	{
		Key = "Money",
		Robux = 349, -- R$ (Products.Trail_Money: set the SAME price on the product)
		Rarity = "Legendary",
		Image = "rbxassetid://136244288759538", -- card photo (tools/claude_design/trails)
		Name = "Money",
		Cost = 50000000, -- $ (owner 2026-10-25 "i think we need more trails" - the real price, not x MoneyScale)
		Speed = 0.25,
		C1 = Color3.fromRGB(140, 240, 100),
		C2 = Color3.fromRGB(255, 210, 50),
	},
	{
		Key = "Galaxy",
		Robux = 449, -- R$ (Products.Trail_Galaxy: set the SAME price on the product)
		Rarity = "Legendary",
		Image = "rbxassetid://139025468399577", -- card photo (tools/claude_design/trails)
		Name = "Galaxy",
		Cost = 100000000, -- $ (owner 2026-10-24: "trails are insanly overpriced ... starting from 500" - the real price, not x MoneyScale)
		Speed = 0.3,
		C1 = Color3.fromRGB(200, 120, 255),
		C2 = Color3.fromRGB(20, 10, 60),
	},
	{
		Key = "Diamond",
		Robux = 549, -- R$ (Products.Trail_Diamond: set the SAME price on the product)
		Rarity = "Mythic",
		Image = "rbxassetid://126293188546074", -- card photo (tools/claude_design/trails)
		Name = "Diamond",
		Cost = 250000000, -- $ (owner 2026-10-25 "i think we need more trails" - the real price, not x MoneyScale)
		Speed = 0.32,
		C1 = Color3.fromRGB(255, 255, 255),
		C2 = Color3.fromRGB(80, 170, 240),
	},
	{
		Key = "Legend",
		Robux = 699, -- R$ (Products.Trail_Legend: set the SAME price on the product)
		Rarity = "Mythic",
		Image = "rbxassetid://108277606779134", -- card photo (tools/claude_design/trails)
		Name = "Legend",
		Streak = 25,
		Cost = 500000000, -- $ (owner 2026-10-24: "trails are insanly overpriced ... starting from 500" - the real price, not x MoneyScale)
		Speed = 0.35,
		C1 = Color3.fromRGB(255, 240, 150),
		C2 = Color3.fromRGB(255, 160, 0),
		Rainbow = true,
	},
	{
		Key = "Void",
		Robux = 899, -- R$ (Products.Trail_Void: set the SAME price on the product)
		Rarity = "Cosmic",
		Image = "rbxassetid://91852528594202", -- card photo (tools/claude_design/trails)
		Name = "Void",
		Cost = 1000000000, -- $ (owner 2026-10-25 "i think we need more trails" - the real price, not x MoneyScale)
		Speed = 0.45,
		C1 = Color3.fromRGB(130, 40, 220),
		C2 = Color3.fromRGB(10, 5, 20),
	},
	{
		Key = "Reborn",
		Robux = 999, -- R$ (Products.Trail_Reborn: set the SAME price on the product)
		Rarity = "Cosmic",
		Image = "rbxassetid://127937048618329", -- card photo (tools/claude_design/trails)
		Name = "Reborn",
		Rebirth = 1, -- unlocked by your first rebirth (not for sale)
		Cost = 0,
		Speed = 0.12, -- (owner 2026-10-30: "1 rebirth trail is one of the best needs to be nerfed" - was 0.4, near the $1B Void trail; now about the Ice trail)
		C1 = Color3.fromRGB(190, 120, 255),
		C2 = Color3.fromRGB(255, 200, 80),
	},
	{
		Key = "Phoenix",
		Robux = 1299, -- R$ (Products.Trail_Phoenix: set the SAME price on the product)
		Rarity = "Cosmic",
		Image = "rbxassetid://99744281604627", -- card photo (tools/claude_design/trails)
		Name = "Phoenix",
		Rebirth = 5, -- unlocked by 5 rebirths
		Cost = 0,
		Speed = 0.5,
		C1 = Color3.fromRGB(255, 220, 90),
		C2 = Color3.fromRGB(255, 60, 30),
		Rainbow = true,
	},
}

-- =====================================================================
-- v17: OPEN WORLD - stages, speed, egg sizes, day/night
-- =====================================================================
-- The path out of the hub is split into stages. Deeper = rarer eggs, faster
-- disasters. Speed is a recommendation (sign turns red), never a lock.
-- studs per stage along the path (see the note in the table)
Config.StageLengths = {
	-- SHORT STAGES AGAIN (owner 2026-10-22: "lowering the stage size back down to before ... would be better" - the
	-- 2026-10-21 longer runs, Desert 375 .. Shadow 2410, reverted; tools/remap_stage_lengths.luau squeezed the map back)
	Meadow = 160,
	Desert = 180,
	Frozen = 240,
	Volcano = 270,
	Storm = 300,
	Cosmic = 330,
	Jungle = 360,
	Abyss = 480,
	Candy = 520,
	Crystal = 560,
	Wasteland = 600,
	Shadow = 640,
}
Config.PathHalfWidth = 100 -- the path is 200 studs wide (owner: wider; was 140 - tools/widen_stages.luau)
-- the global leaderboards (OrderedDataStores) live under this version: bump it to start every board
-- fresh. The old boards aren't deleted - switch back to bring them back. (v1 -> v2: owner reset, Oct 2026)
Config.BoardVersion = "v3" -- (2026-10-18 owner: "reset leaderboard" - pre-launch, empty boards; old v2 data stays untouched)
Config.SafeZoneZ = -22 -- the red SAFE ZONE line (hub side is safe)
-- the hub's Grand Portal unlocks once you REACH this stage (owner: "that should be unlockable like after stages start
-- getting long" -> Volcano, ~800 studs); then it goes to every stage you've reached (GameServer RunPortals)
Config.PortalUnlock = "Volcano"
-- each stage's guardian PHOTO (its baked block model rendered by tools/claude_design/icon_render.py): the Portal menu
-- cards (owner: "its still not loading the guardians in" - the card copied the live rig, which far stages hadn't
-- streamed in yet)
Config.GuardianIcons = {
	Meadow = "rbxassetid://75260872811490",
	Desert = "rbxassetid://135782762651448",
	Frozen = "rbxassetid://77943965314895",
	Volcano = "rbxassetid://75537294311919",
	Storm = "rbxassetid://78094502708289",
	Cosmic = "rbxassetid://138270228928533",
	Jungle = "rbxassetid://93396986810005",
	Abyss = "rbxassetid://116236015488075",
	Candy = "rbxassetid://99895661012369",
	Crystal = "rbxassetid://97760702373025",
	Wasteland = "rbxassetid://117735491809622",
	Shadow = "rbxassetid://94173708313968",
}
Config.Stages = {
	{
		Key = "Meadow",
		Name = "Meadow",
		Icon = "🌼",
		Egg = "Meadow",
		Speed = 20,
		Nests = 5,
		Floor = { Color3.fromRGB(110, 205, 70), Color3.fromRGB(96, 190, 60) },
		Wall = { Color3.fromRGB(150, 110, 70), Color3.fromRGB(132, 96, 60) },
		Top = Color3.fromRGB(90, 210, 70),
		Disasters = { "StingerDive", "Honey" },
		Giant = 0, -- egg sizes removed: every nest egg is the same
		Medium = 0,
		ChaseSpeed = 17,
	},
	{
		Key = "Desert",
		Name = "Desert",
		Icon = "🌵",
		Egg = "Desert",
		Speed = 900,
		Nests = 5,
		Floor = { Color3.fromRGB(240, 214, 150), Color3.fromRGB(228, 200, 136) },
		Wall = { Color3.fromRGB(214, 168, 96), Color3.fromRGB(196, 150, 82) },
		Top = Color3.fromRGB(240, 200, 110),
		Disasters = { "Tornado", "Sandstorm" },
		Giant = 0, -- egg sizes removed: every nest egg is the same
		Medium = 0,
		ChaseSpeed = 22,
	},
	{
		Key = "Frozen",
		Name = "Frozen",
		Icon = "❄️",
		Egg = "Frozen",
		Speed = 10000,
		Nests = 5,
		Floor = { Color3.fromRGB(235, 245, 255), Color3.fromRGB(215, 232, 250) },
		Wall = { Color3.fromRGB(160, 200, 235), Color3.fromRGB(140, 185, 225) },
		Top = Color3.fromRGB(250, 252, 255),
		Disasters = { "Icicles" },
		Giant = 0, -- egg sizes removed: every nest egg is the same
		Medium = 0,
		ChaseSpeed = 28,
	},
	{
		Key = "Volcano",
		Name = "Volcano",
		Icon = "🌋",
		Egg = "Volcano",
		Speed = 40000,
		Nests = 5,
		Floor = { Color3.fromRGB(80, 66, 64), Color3.fromRGB(68, 56, 54) },
		Wall = { Color3.fromRGB(70, 50, 48), Color3.fromRGB(56, 40, 40) },
		Top = Color3.fromRGB(255, 110, 40),
		Disasters = { "Meteor" },
		Giant = 0, -- egg sizes removed: every nest egg is the same
		Medium = 0,
		ChaseSpeed = 35,
	},
	{
		Key = "Storm",
		Name = "Storm",
		Icon = "⚡",
		Egg = "Storm",
		Speed = 170000,
		Nests = 5,
		Floor = { Color3.fromRGB(120, 128, 150), Color3.fromRGB(108, 116, 138) },
		Wall = { Color3.fromRGB(80, 88, 110), Color3.fromRGB(68, 76, 98) },
		Top = Color3.fromRGB(255, 230, 80),
		Disasters = { "Lightning", "Tornado" },
		Giant = 0, -- egg sizes removed: every nest egg is the same
		Medium = 0,
		ChaseSpeed = 43,
	},
	{
		Key = "Cosmic",
		Name = "Cosmic",
		Icon = "🌌",
		Egg = "Cosmic",
		Speed = 700000,
		Nests = 5,
		Floor = { Color3.fromRGB(60, 40, 110), Color3.fromRGB(48, 32, 92) },
		Wall = { Color3.fromRGB(40, 24, 80), Color3.fromRGB(30, 18, 64) },
		Top = Color3.fromRGB(180, 120, 255),
		Disasters = { "BlackHole", "VoidRift" },
		Giant = 0, -- egg sizes removed: every nest egg is the same
		Medium = 0,
		ChaseSpeed = 52,
	},
	{
		Key = "Jungle",
		Name = "Jungle",
		Icon = "🌿",
		Egg = "Jungle",
		Speed = 3000000,
		Nests = 5,
		Floor = { Color3.fromRGB(70, 140, 50), Color3.fromRGB(60, 124, 44) },
		Wall = { Color3.fromRGB(80, 110, 50), Color3.fromRGB(66, 94, 42) },
		Top = Color3.fromRGB(150, 230, 60),
		Disasters = { "AcidRain", "SporeCloud" },
		Giant = 0,
		Medium = 0,
		ChaseSpeed = 60,
	},
	{
		Key = "Abyss",
		Name = "Abyss",
		Icon = "🌊",
		Egg = "Abyss",
		Speed = 15000000,
		Nests = 5,
		Floor = { Color3.fromRGB(40, 70, 110), Color3.fromRGB(34, 60, 96) },
		Wall = { Color3.fromRGB(24, 44, 80), Color3.fromRGB(18, 36, 66) },
		Top = Color3.fromRGB(70, 220, 255),
		Disasters = { "Tsunami", "Whirlpool" },
		Giant = 0,
		Medium = 0,
		ChaseSpeed = 68,
	},
	{
		Key = "Candy",
		Name = "Candy",
		Icon = "🍭",
		Egg = "Candy",
		Speed = 100000000,
		Nests = 5,
		Floor = { Color3.fromRGB(255, 190, 220), Color3.fromRGB(250, 170, 210) },
		Wall = { Color3.fromRGB(240, 110, 170), Color3.fromRGB(220, 90, 150) },
		Top = Color3.fromRGB(255, 240, 120),
		Disasters = { "Gumball", "Caramel" },
		Giant = 0,
		Medium = 0,
		ChaseSpeed = 76,
	},
	{
		Key = "Crystal",
		Name = "Crystal",
		Icon = "💎",
		Egg = "Crystal",
		Speed = 700000000,
		Nests = 5,
		Floor = { Color3.fromRGB(150, 220, 240), Color3.fromRGB(130, 205, 230) },
		Wall = { Color3.fromRGB(90, 120, 200), Color3.fromRGB(76, 104, 180) },
		Top = Color3.fromRGB(180, 255, 250),
		Disasters = { "CrystalSpikes", "PrismBeam" },
		Giant = 0,
		Medium = 0,
		ChaseSpeed = 84,
	},
	{
		Key = "Wasteland",
		Name = "Wasteland",
		Icon = "☢️",
		Egg = "Wasteland",
		Speed = 5000000000,
		Nests = 5,
		Floor = { Color3.fromRGB(120, 112, 80), Color3.fromRGB(106, 98, 70) },
		Wall = { Color3.fromRGB(80, 74, 60), Color3.fromRGB(66, 62, 50) },
		Top = Color3.fromRGB(170, 255, 60),
		Disasters = { "AcidGeyser", "RadZone" },
		Giant = 0,
		Medium = 0,
		ChaseSpeed = 92,
	},
	{
		Key = "Shadow",
		Name = "Shadow",
		Icon = "👑",
		Egg = "Shadow",
		Speed = 50000000000,
		Nests = 5,
		Floor = { Color3.fromRGB(40, 30, 56), Color3.fromRGB(32, 24, 46) },
		Wall = { Color3.fromRGB(24, 16, 36), Color3.fromRGB(18, 12, 28) },
		Top = Color3.fromRGB(200, 60, 255),
		Disasters = { "ShadowHands", "DarkOrb" },
		EmergeX = 45, -- its disaster rises on the RIGHT of the path (owner: "make the location summon to the right")
		Giant = 0,
		Medium = 0,
		ChaseSpeed = 100,
	},
}
Config.StageIndex = {}
local stageZ = Config.SafeZoneZ
for i, s in ipairs(Config.Stages) do
	s.Index = i
	s.Length = Config.StageLengths[s.Key] or 240
	s.Z0 = stageZ -- near end (hub side)
	s.Z1 = s.Z0 - s.Length -- far end
	stageZ = s.Z1
	Config.StageIndex[s.Key] = s
end
-- which stage a point is in (nil = hub / safe zone)
function Config.StageAt(z)
	if z > Config.SafeZoneZ then
		return nil
	end
	for _, s in ipairs(Config.Stages) do
		if z >= s.Z1 then
			return s
		end
	end
	return Config.Stages[#Config.Stages]
end

-- Speed (the 👟 stat) -> walk speed. Grows fast at first, then slower.
Config.BaseWalkSpeed = 16
-- SLOW MODE (HUD toggle under Index): only offered once your Speed is this high; while it's on,
-- your walk speed is capped so very fast players can move around precisely
Config.SlowModeSpeed = 20000
-- FREE GIFT chest (next to the Trails shop): like + favorite + join the community -> claim once
Config.FreeGift = {
	Speed = 10000,
	GroupId = 759224582, -- Brickbound Interactive (Claim checks the player joined it)
}
Config.SlowModeWalk = 30
-- (owner 2026-10-25: "turn up the run cause ik its capped off every speed feels the same at the top" - at 210 every
-- Speed past Shadow's 50B, and every run boost on top - VIP, potions, perks - did nothing. Now you keep getting faster
-- up to 320; the DISASTERS still top out at the old 210 (ChaseMaxWalk), so the stages need no more speed than before)
Config.MaxWalkSpeed = 320
Config.ChaseMaxWalk = 210 -- the last stage recommends 50B speed (walk ~201): the chase cap sits above it
function Config.WalkSpeedFor(speed)
	speed = math.max(0, tonumber(speed) or 0)
	return math.min(Config.MaxWalkSpeed, Config.BaseWalkSpeed + 6 * math.log(1 + speed / 25, 2))
end

-- ---------------------------------------------------------------
-- Disaster chase maths (used by the chase AND the "speed needed" on nests)
-- ---------------------------------------------------------------
Config.StartSpeed = 20 -- everyone starts with this much Speed (= Meadow's recommended speed)
Config.ChasePace = 0.97 -- a disaster runs just under the stage's recommended run speed:
-- the recommended Speed is exactly what a SMALL egg needs
-- the Speed stat that gives a run speed of w
function Config.SpeedForWalk(w)
	return math.max(0, 25 * (2 ^ ((w - Config.BaseWalkSpeed) / 6) - 1))
end
-- how fast a disaster runs at someone whose egg slows them to `carry` (never faster than
-- a maxed-out runner with that egg, so every egg can be escaped)
-- "TOO FAST" for a stage, the same rule everywhere (owner: "balance this out to every stage"): your Speed has
-- reached the NEXT stage's recommended speed - you've outgrown this one. Then its disaster still chases you,
-- but you pull away from it. (The last stage uses its own step: Shadow 50B -> 500B.)
function Config.OutgrewStage(stage, speed)
	-- (ladder +1 or more: the next stage's sign; the LAST stage uses its own step - Shadow 50B -> 500B)
	return Config.SpeedLadder(stage, speed) >= 1 - 1e-9
end
-- THE SPEED LADDER (one rule for every stage - owner: "balance it so super fast = it can't catch up, super slow =
-- caught, the right speed = it's behind you"): where your Speed sits on this stage's ladder, log-scaled -
-- 0 at its sign, +1 at the next stage's sign, -1 at the previous stage's sign, and it keeps counting past those
-- (600B on the 170K Storm ~ +7). Under 0 you're caught (later the closer you are); 0..1 it's behind you, further
-- back the higher you are; past +1 you've outgrown it and pull away 30 studs/s per step (Config.PullAway).
function Config.SpeedLadder(stage, speed)
	speed = math.max(1, tonumber(speed) or 0)
	if not stage or not stage.Speed then
		return 0
	end
	local nextStage = stage.Index and Config.Stages[stage.Index + 1]
	local prevStage = stage.Index and Config.Stages[stage.Index - 1]
	if speed >= stage.Speed then
		local top = nextStage and nextStage.Speed
			or stage.Speed * (prevStage and stage.Speed / math.max(1, prevStage.Speed) or 10)
		return math.log(speed / stage.Speed) / math.log(top / stage.Speed)
	end
	local low = prevStage and prevStage.Speed or stage.Speed / 10
	if low >= stage.Speed then
		low = stage.Speed / 10
	end
	return -math.log(stage.Speed / speed) / math.log(stage.Speed / low)
end
-- outgrown (ladder past +1): how fast you leave the disaster behind, studs per second
function Config.PullAway(stage, speed)
	local x = Config.SpeedLadder(stage, speed)
	return x < 1 and 0 or math.min(200, 30 * x)
end
-- how far over a stage's sign you are, the same scale on every stage: 0 at the sign, 1 at the next stage's
-- sign (log-scaled, so "halfway" means the same everywhere). The last stage uses its own step size.
-- (owner: "the more speed u have than the recommended, the guardian disaster should go more and more back")
function Config.OverSpeed(stage, speed)
	speed = tonumber(speed) or 0
	if not stage or not stage.Speed or speed <= stage.Speed then
		return 0
	end
	local nextStage = stage.Index and Config.Stages[stage.Index + 1]
	local prevStage = stage.Index and Config.Stages[stage.Index - 1]
	local top = nextStage and nextStage.Speed
		or stage.Speed * (prevStage and stage.Speed / math.max(1, prevStage.Speed) or 10)
	return math.clamp(math.log(speed / stage.Speed) / math.log(top / stage.Speed), 0, 1)
end
-- how far UNDER a stage's sign you are: 0 at the sign, 1 at the previous stage's sign (log-scaled, same on
-- every stage). The chase uses it to decide WHERE it catches you: just under = near the end of the run home,
-- far under = right away (owner: "at 810 you would get caught at like the end, cause it's around 900").
function Config.UnderSpeed(stage, speed)
	speed = math.max(1, tonumber(speed) or 0)
	if not stage or not stage.Speed or speed >= stage.Speed then
		return 0
	end
	local prevStage = stage.Index and Config.Stages[stage.Index - 1]
	local low = prevStage and prevStage.Speed or stage.Speed / 10
	if low >= stage.Speed then
		low = stage.Speed / 10
	end
	return math.clamp(math.log(stage.Speed / speed) / math.log(stage.Speed / low), 0, 1)
end
-- where on the run home (0 = the nest, 1 = the safe line) an under-speed thief gets caught
function Config.CatchPoint(stage, speed)
	return 0.9 - 0.75 * Config.UnderSpeed(stage, speed)
end
function Config.ChaseWalk(stage, carry)
	carry = carry or 1
	return math.min(Config.WalkSpeedFor(stage.Speed) * Config.ChasePace, Config.ChaseMaxWalk * carry / 1.03)
end
-- the Speed stat you need to outrun this stage's disaster with an egg of this size
function Config.SpeedNeeded(stage, sizeKey)
	local carry = (Config.EggSizes[sizeKey] or Config.EggSizes.Small).Carry
	local w = math.min(Config.ChaseWalk(stage, carry) * 1.03 / carry, Config.ChaseMaxWalk)
	if sizeKey == "Small" or carry >= 1 then
		return stage.Speed
	end
	local s = Config.SpeedForWalk(w)
	return s < 1 and 0 or math.ceil(s / 10) * 10
end

-- Egg sizes: bigger eggs give more KG (and cash) but you carry them slower
Config.EggSizes = {
	Small = { Name = "Small", Scale = 1, KG = 1, Carry = 1, Hatch = 1, Icon = "" },
	Medium = { Name = "Medium", Scale = 1.4, KG = 2.5, Carry = 0.92, Hatch = 1.5, Icon = "⬆️" },
	Giant = { Name = "Giant", Scale = 2.1, KG = 6, Carry = 0.8, Hatch = 2.2, Icon = "🔥" },
	-- STORM EGG: only during a stage's Disaster Forecast. Heavier (you need more speed), bigger pets,
	-- and Luck / MutLuck = x2 chance of rare pets and of mutations when it hatches
	Storm = { Name = "Storm", Scale = 1.25, KG = 2, Carry = 0.9, Hatch = 1.2, Icon = "⚡", Luck = 2, MutLuck = 2 },
	-- SECRET EGG (one may appear in a stage's nest each night): twice the size, x10 the weight, heavy to carry
	Secret = { Name = "Secret", Scale = 3.6, KG = 10, Carry = 0.85, Hatch = 1, Icon = "🥚", Luck = 1.5, MutLuck = 2 },
	-- BIOME EGGS (Config.BiomeEggs): the stage's own egg in gold / rainbow / void - its pet is guaranteed
	-- that mutation. A little heavier (and slower to carry) the rarer it is.
	Golden = { Name = "Golden", Scale = 1.15, KG = 1.5, Carry = 0.96, Hatch = 1, Icon = "⭐", Mut = "Golden" },
	Rainbow = { Name = "Rainbow", Scale = 1.25, KG = 2, Carry = 0.93, Hatch = 1, Icon = "🌈", Mut = "Rainbow" },
	Void = { Name = "Void", Scale = 1.35, KG = 3, Carry = 0.9, Hatch = 1, Icon = "🌌", Mut = "Void" },
	-- SECRET PET EGG (owner: "random times after night ... a secret rarity egg spawned ... instantly hatch a secret
	-- rarity pet", "make it super BIG", "u def should wait for it to hatch"): the stage's own egg, HUGE in its nest,
	-- always a SECRET-rarity pet of that egg, hatching on the egg's normal timer. CarryShrink: how big it is in your
	-- arms (the full size hid you)
	SecretPet = {
		Name = "Secret Pet",
		Scale = 4,
		KG = 10, -- (x10 like the Secret egg: the giant egg weighs giant - owner: "that is not 163 kg")
		Carry = 0.85,
		Hatch = 1,
		Icon = "💎",
		Rarity = "Secret",
		CarryShrink = 0.4,
		Giant = true,
		Beam = Color3.fromRGB(255, 255, 255),
	},
	-- COSMIC / ETERNAL PET EGGS (owner, 2026-10-18: "add eternal and cosmic egg spawns"): the same giant egg,
	-- always a pet of that rarity (Config.GiantPetEggs picks which kind spawns)
	CosmicPet = {
		Name = "Cosmic Pet",
		Scale = 4,
		KG = 10, -- (x10 like the Secret egg: the giant egg weighs giant - owner: "that is not 163 kg")
		Carry = 0.85,
		Hatch = 1,
		Icon = "🌠",
		Rarity = "Cosmic",
		CarryShrink = 0.4,
		Giant = true,
	},
	EternalPet = {
		Name = "Eternal Pet",
		Scale = 4,
		KG = 10, -- (x10 like the Secret egg: the giant egg weighs giant - owner: "that is not 163 kg")
		Carry = 0.85,
		Hatch = 1,
		Icon = "♾️",
		Rarity = "Eternal",
		CarryShrink = 0.4,
		Giant = true,
	},
}
-- a GIANT pet egg (Secret / Cosmic / Eternal Pet): huge, one rarity only, needs the next stage's Speed
function Config.isGiantPetEgg(sizeKey)
	local s = Config.EggSizes[sizeKey or ""]
	return s ~= nil and s.Giant == true
end
-- EGG WEIGHT (owner, 2026-10-17): every nest egg rolls its own KG when it appears, so you can see how heavy it
-- is before you take it. Its weight is a x1 .. x5 multiplier on the hatched pet's KG (the pet still rolls its
-- rarity KG at hatch), most eggs are light, and a heavy egg slows you down a little while you carry it.
Config.EggKGMaxFactor = 5 -- the heaviest egg = x5 pet KG
Config.EggKGSkew = 2.6 -- higher = more light eggs (factor = 1 + 4 * u ^ skew: half the eggs under x1.7, 1 in 10 over x4)
Config.EggCarryPenalty = 0.15 -- the heaviest egg = 15% slower to carry; the lightest = no slowdown
Config.NestRespawn = 60 -- seconds until a taken nest grows a new egg (the night reset still refills every nest)
-- the lightest egg of a stage, in kg (deeper stages lay heavier eggs): Meadow 2 kg ... Shadow ~250 kg
function Config.EggKGBase(stageIndex: number): number
	return math.floor(2 * 1.55 ^ ((stageIndex or 1) - 1) * 10 + 0.5) / 10
end
-- EGG SIZES ROLLED AT SPAWN (owner 2026-10-25, like Steal an Egg: "sizes fixed at spawn" + the size-roll prompt):
-- each nest egg rolls a tier, then a size factor inside it. The factor is its weight (x pet KG -> income), how big
-- it looks (EggSizeLook), how slow it is to carry, the Speed it needs and how long it takes to hatch (EggHatchPow).
Config.EggSizeTiers = {
	{ Name = "Normal", Chance = 0.85, Min = 1, Max = 1.4 },
	{ Name = "Big", Chance = 0.12, Min = 2, Max = 3 },
	{ Name = "Huge", Chance = 0.03, Min = 4, Max = 5 },
}
Config.EggSizeLookPow = 0.7 -- how much bigger it LOOKS: x5 = ~3.1x as tall (towers over you), x2.5 = ~1.9x
Config.EggHatchPow = 0.5 -- hatch time x factor ^ this: Big ~1.4-1.7x longer, Huge ~2-2.2x (was 1.5 = Big 3-5x, Huge 8-11x: a Big Frozen egg took 45 min - owner "45 mins holy")
function Config.EggSizeLook(f: number?): number
	return math.clamp(f or 1, 1, Config.EggKGMaxFactor) ^ Config.EggSizeLookPow
end
function Config.EggSizeTier(f: number?): string
	local tier = Config.EggSizeTiers[1].Name
	for _, t in ipairs(Config.EggSizeTiers) do
		if (f or 1) >= t.Min then
			tier = t.Name
		end
	end
	return tier
end
-- one egg's weight: returns its kg and its pet-KG factor (u = a random 0..1)
function Config.RollEggKG(stageIndex: number, u: number): (number, number)
	u = math.clamp(u, 0, 0.999999)
	local acc, f = 0, 1
	for _, t in ipairs(Config.EggSizeTiers) do
		if u < acc + t.Chance or t == Config.EggSizeTiers[#Config.EggSizeTiers] then
			local v = math.clamp((u - acc) / t.Chance, 0, 1)
			f = t.Min + (t.Max - t.Min) * v
			break
		end
		acc += t.Chance
	end
	f = math.floor(f * 100 + 0.5) / 100
	return math.floor(Config.EggKGBase(stageIndex) * f * 10 + 0.5) / 10, f
end
-- the Speed you need to bring an egg of that factor home: a light egg = the stage's sign, the heaviest = a quarter
-- of the way up the speed ladder to the next stage's sign (the last stage uses its own step). Under it the wave
-- catches you near the end of the run, like being just under the sign. (The wave paces itself to stay behind
-- anyone at the sign, so walking slower alone would never make a heavy egg riskier - this does.)
Config.EggSpeedLadder = 0.25
function Config.EggSpeedNeeded(stage, factor: number?): number
	local k = math.clamp(((factor or 1) - 1) / (Config.EggKGMaxFactor - 1), 0, 1)
	-- (the MEADOW: any egg comes home at the starting 20 Speed - owner: "fix tutorial because speed is at 20 u cant
	-- grab an egg": a heavy Meadow egg needed a bit more, and a caught egg now flies back to its nest)
	if stage and stage.Index == 1 then
		k = 0
	end
	if not stage or not stage.Speed or k <= 0 then
		return stage and stage.Speed or 0
	end
	local nextStage = stage.Index and Config.Stages[stage.Index + 1]
	local prevStage = stage.Index and Config.Stages[stage.Index - 1]
	local top = nextStage and nextStage.Speed
		or stage.Speed * (prevStage and stage.Speed / math.max(1, prevStage.Speed) or 10)
	local need = stage.Speed * (top / stage.Speed) ^ (Config.EggSpeedLadder * k)
	-- (rounded to a readable number: 2 significant digits - to the NEAREST, never under the sign: rounding up made a
	-- plain 2.0 kg Meadow egg ask for 21 Speed on a 20 sign)
	local mag = 10 ^ math.max(0, math.floor(math.log10(need)) - 1)
	return math.max(stage.Speed, math.floor(need / mag + 0.5) * mag)
end
-- how tall a nest egg of that weight is, in studs - ONE scale for the whole game, whatever the egg type
-- (owner: "it should show the size of the egg ... physically", then "479 kg [Shadow] eggs look smaller than 6 kg"):
-- (Egg size tiers - Secret, biome - stay on top.)
function Config.EggHeightForKG(kg: number?): number
	-- (owner: "small eggs should be smaller": 2 kg = 3.2 studs, 9 kg = 4.0, 30 kg = 5.0, 250 kg = 7.4, 1,250 kg = 9.3)
	return 3.2 * (math.max(2, kg or 2) / 2) ^ 0.17
end
-- carry speed multiplier for an egg of that factor (1 = no slowdown)
function Config.EggCarrySlow(factor: number?): number
	local k = math.clamp(((factor or 1) - 1) / (Config.EggKGMaxFactor - 1), 0, 1)
	return 1 - Config.EggCarryPenalty * k
end
-- each night reset, EVERY stage rolls for one special egg in one of its nests (rarest checked first)
Config.BiomeEggs = { { "Void", 0.015 }, { "Rainbow", 0.05 }, { "Golden", 0.12 } }
-- (owner, 2026-10-18: "remove rainbow golden textures for now ... void too - keep everything the same"): mutated pets
-- keep their mutation, cash bonus, name tag, sparkles + glowing studs - only the recolour / skin / highlight is off
Config.MutationLooks = false
-- (owner 2026-10-25: "void and rainbow skins should be unique in their own way and same with gold" - the NEW skins:
-- each block pet's own texture as real gold / a starry void / a cycling rainbow, MutSkin + MutSkins. The old
-- recolour / flat wash above stays off)
Config.MutSkinsOn = true
Config.BiomeEggsOn = false -- (owner, 2026-10-18: "remove the golden rainbow egg pet spawns for now" - true brings them back)

-- DISASTER FORECAST (GameServer > Forecast): every ForecastEvery seconds one stage's disaster goes
-- LIVE for ForecastLength seconds (non-stop, with storm eggs); the HUD warns ForecastWarn before
Config.ForecastEvery = 15 * 60
-- GUARDIAN RAIDS (GameServer > Raids): every RaidEvery seconds a guardian wakes up huge in its stage;
-- the server has RaidLength seconds to beat it. Tap ATTACK within RaidRange studs of it.
-- (owner, 2026-10-18: "remove raids completely from the game for now" - off: none are scheduled, no "Raid in" timer,
-- no admin raid buttons. true brings them all back, with the weak spot + TEAM SUPER SMASH from GameServer > RaidJuice)
Config.RaidsOn = false
Config.RaidEvery = 30 * 60
Config.RaidLength = 3 * 60
Config.RaidWarn = 60
Config.RaidRange = 70
-- how far into its stage a raid boss stands (default 0.3 = a third of the way in); the Shadow King is huge
-- and the Shadow stage is long, so it stands further back (it left ~400 empty studs behind it)
Config.RaidArenaDepth = { Shadow = 0.55 }
-- RAID HP: everyone who joins a raid (goes into its stage near the boss / presses GO / attacks) gets
-- this much HP. The boss's strikes and slam take it away; at 0 you're defeated and out of that raid.
-- If EVERY raider is defeated, the boss wins and nobody gets anything.
Config.RaidPlayerHP = 150 -- (you fight it up close with your bat now)
Config.RaidStrikeDamage = 20 -- one of its disaster strikes
Config.RaidSlamDamage = 35 -- its ground slam
-- no free eggs for tagging along: you need at least this share of the damage to earn the raid egg
-- (lower in big groups: 0.5 / number of fighters, so an even team split still pays everyone)
Config.RaidMinShare = 0.10
-- a boss's health is never below this: about a minute for a typical player of that stage (pets, speed and
-- the weapon you'd have by then), so a raid there is a real fight - stronger players / groups win faster.
-- (above it, it still grows with everyone in the server.) The SHADOW KING is the final boss: 1 billion,
-- a whole server's fight - and its wounds stay (RaidKeepWounds): every escape leaves it weaker next time.
Config.RaidMinHP = {
	Meadow = 1.2e3,
	Desert = 6e3,
	Frozen = 27e3,
	Volcano = 52e3,
	Storm = 145e3,
	Cosmic = 270e3,
	Jungle = 670e3,
	Abyss = 1.4e6,
	Candy = 5e6,
	Crystal = 15e6,
	Wasteland = 58e6,
	Shadow = 1e9,
}
Config.RaidKeepWounds = { Shadow = true }
-- KINGSLAYER: everyone who really fought when the Shadow King falls gets the exclusive Shadow King pet
-- (once), the "KINGSLAYER" name tag and the badge (make the badge on the Creator Dashboard and put
-- its id here - 0 = no badge yet)
Config.KingslayerPet = "Abyss Warlord"
Config.KingslayerBadgeId = 0
-- joining a raid always pays a little (win or not): this many seconds of your own pets' income
Config.RaidJoinSeconds = 60 -- (owner: a starter got $3M "for trying" at 300 s - now 1 minute of your income)
-- the Shadow King gets longer: 4 players at 50B speed with Void Scythes beat it in ~2.5 min of hitting
-- (no pets needed; good pets make it ~1 min)
Config.RaidLengthFor = { Shadow = 4 * 60 }
Config.RaidBossScale = 1 -- the same size as the guardian at its nest
Config.RaidPet = "Raid Titan" -- the raid-only pet (Config.Eggs.Raid, never sold)
Config.RaidPetChance = 0.15 -- the top damage dealer's chance of getting it
Config.RaidNames = {
	Meadow = "⛰️ Stone Golem",
	Desert = "🦂 Sand Scorpion",
	Frozen = "🧊 Blizzard Yeti",
	Volcano = "🦖 Fire T-Rex",
	Storm = "⚡ Thunder Colossus",
	Cosmic = "👁️ Void Horror",
	Jungle = "🐍 Venom Serpent",
	Abyss = "🐙 Kraken",
	Candy = "🍭 Gingerbread Titan",
	Crystal = "💎 Crystal Golem",
	Wasteland = "☢️ Mutant Beast",
	Shadow = "👑 Shadow King",
}
Config.ForecastLength = 5 * 60
Config.ForecastWarn = 60
Config.ForecastNames = { -- (the forecast is named after the stage's disaster, same as its banner - Hazards cfg Name)
	Meadow = "🐝 Bee Swarm",
	Desert = "🌪️ Sand Tornado",
	Frozen = "❄️ Blizzard Spirit",
	Volcano = "☄️ Living Meteor",
	Storm = "⛈️ Thunderhead",
	Cosmic = "🕳️ The Devourer",
	Jungle = "🪴 Toxic Flytrap",
	Abyss = "🌊 Tsunami",
	Candy = "🍬 Gumball Gobbler",
	Crystal = "💎 Living Geode",
	Wasteland = "☢️ Sludge Monster",
	Shadow = "🌑 Eclipse",
}
Config.EggSizeOrder = { "Small", "Medium", "Giant" }
-- seconds to grow on your pen floor (x the size's Hatch multiplier)
Config.HatchTime = {
	Meadow = 60, -- 1 min
	Desert = 3 * 60, -- (smooth step up from Meadow's 1 min)
	Frozen = 10 * 60,
	Volcano = 15 * 60,
	Storm = 20 * 60,
	Cosmic = 30 * 60,
	Jungle = 45 * 60,
	Abyss = 60 * 60,
	Candy = 90 * 60,
	Crystal = 2 * 3600,
	Wasteland = 3 * 3600,
	Shadow = 4 * 3600,
	Thunderstorm = 5 * 60, -- (the Robux egg: you paid, no long wait)
	Secret = 45 * 60,
}
-- EGGS GROW once they're READY to hatch and you leave them in your pen (not while hatching): their KG
-- doubles every EggDoubleTime seconds of real time (offline too), and grows EggForecastBoost x faster
-- while that egg's stage has a live Disaster Forecast. The longer you wait, the bigger the pet.
Config.EggsGrowInPen = false -- (sizes fixed at spawn, like Steal an Egg - true = the old growing in the pen)
Config.EggDoubleTime = 60 * 60
Config.EggForecastBoost = 5
Config.EggOfflineGrowth = 0.5 -- while you're away eggs grow at half speed (playing beats idling)
-- eggs that can grow on your pen floor at once: 7 at pen level 1 .. 18 at level 12
function Config.PenFloorSlots(penLevel)
	return 6 + math.max(1, math.floor(tonumber(penLevel) or 1))
end
Config.TutorialHatchTime = 10 -- the tutorial's first egg doesn't make a new player wait
-- WAITING FOR EGGS: tapping your egg takes EggTapSeconds off (up to EggTapMax of its hatch time).
-- OnlineHatchSpeed (eggs hatching x faster while you play) is OFF (1): the owner removed the free x2 -
-- the Faster Hatching game pass is the 2x (and the Quick Hatch Potion still doubles the speed)
Config.OnlineHatchSpeed = 1
Config.EggTapSeconds = 2
Config.EggTapMax = 0.5 -- (owner: "tap to hatch" -> tapping speeds it up: up to half its time)
-- pet weight (KG) by rarity: random in this range, x the egg size's KG
Config.RarityKG = {
	Common = { 1, 6 },
	Uncommon = { 3, 12 },
	Rare = { 8, 30 },
	Epic = { 15, 55 },
	Legendary = { 25, 90 },
	Mythic = { 80, 300 },
	Cosmic = { 200, 800 },
	Secret = { 500, 2000 },
	Eternal = { 1500, 6000 },
	Omega = { 6000, 25000 },
}
-- pets get BIG: rarer pets are bigger, and heavier (KG) pets are bigger still.
-- A heavy mythic towers over the pen fence (pens look packed, like Steal an Egg).
Config.MaxPetScale = 9
Config.RaritySize = {
	Common = 1,
	Uncommon = 1.3,
	Rare = 1.8,
	Epic = 2.1,
	Legendary = 2.5,
	Mythic = 3.4,
	Cosmic = 4,
	Secret = 4.6,
	Eternal = 5.5,
	Omega = 6.5,
}
-- how big a pet looks in its pen: grows smoothly with KG (a 1 kg pet is ~3 studs tall,
-- 20 kg ~5, 100 kg ~7, 1000 kg ~9, never more than ~13); rarer pets are a little bigger
-- NIGHT GROWTH: an egg left sitting on your pen floor grows every night (x1.6 KG per night, up to x25)
Config.NightGrowth = 1.6
Config.NightGrowthFade = 0.85 -- each night an egg has already grown, its bonus fades: 1.6x, then 1.51x, 1.43x...
Config.MaxEggGrowth = 5000 -- (x5000 KG: a Secret-egg mythic can reach 15 million kg)
-- the heaviest pet ONE hatch can give: a max-roll Mythic x the Secret egg size x a fully grown egg
-- x a HUGE Big Pet Potion (x4) = 60 million kg. (Fusing adds 3 pets' kg together, so fused pets can go past it.)
function Config.MaxPetKG()
	local hugeX = 4
	return Config.RarityKG.Mythic[2] * Config.EggSizes.Secret.KG * Config.MaxEggGrowth * hugeX
end
-- SIZE MULTIPLIER (1x .. 100x): how many times bigger than the lightest pet of its rarity
-- (Common: 1 kg = 1x, 100 kg = 10x, 10,000 kg = 100x; Mythic: 80 kg = 1x .. 800,000 kg = 100x)
function Config.PetSizeMult(kg, rarity)
	local r = Config.RarityKG[rarity or "Common"] or Config.RarityKG.Common
	return math.clamp(math.floor(math.sqrt(math.max(0, kg or 1) / r[1]) + 0.5), 1, 100)
end
Config.RarityLook = {
	Common = 1,
	Uncommon = 1.03,
	Rare = 1.06,
	Epic = 1.1,
	Legendary = 1.15,
	Mythic = 1.22,
	Cosmic = 1.24,
	Secret = 1.27,
	Eternal = 1.3,
	Omega = 1.35,
}
-- a MYTHIC hatches already BIG (owner): never shorter than this, growing gently with its weight
-- until the weight curve takes over
-- (owner: "the mythic and legendaries actually need to look like it" - the reference's top pets tower over you)
Config.RarityMinHeight = { Legendary = 6, Mythic = 8, Cosmic = 10, Secret = 12, Eternal = 15, Omega = 20 }
-- PET SIZE LADDER (studs tall; a player is ~5). Balanced so the pen never fills with giants: (owner: 1K, 30K,
-- 50K and 59K kg pets were all too big) big sizes are saved for the real record pets.
--   1 kg ~ a small pet, 1,000 kg ~ a bit taller than you, 50,000 kg ~ 2 players, 1M kg ~ 3 players,
--   15M kg (the heaviest hatch) ~ 4.5 players. Between rungs it grows smoothly (log-linear).
Config.PetSizeLadder = {
	{ 1, 3 },
	{ 100, 5 },
	{ 1e3, 6.5 },
	{ 1e4, 8 },
	{ 1e5, 10 },
	{ 1e6, 14 },
	{ 1.5e7, 22 },
}
function Config.PetHeightStuds(kg)
	local L = Config.PetSizeLadder
	kg = math.max(0.1, kg or 1)
	local i = 1
	while i < #L - 1 and kg > L[i + 1][1] do
		i += 1
	end
	local a, b = L[i], L[i + 1]
	local t = (math.log(kg) - math.log(a[1])) / (math.log(b[1]) - math.log(a[1]))
	return math.max(1.5, a[2] + (b[2] - a[2]) * t)
end
Config.PetFullSizeKG = 10000 -- a pet reaches its biggest look (2x its rarity's lightest) at this many KG
-- GIANT PETS (owner, 2026-10-17: bigger pens + a real KG curve; "60 million and 10 million look the same")
Config.PetMaxHeight = 400 -- (only a safety limit: owner, "make pet size more dont top it out")
-- ONE SMOOTH CURVE for every KG (owner: "1k and 200 nearly look the same" / "i need a curve for every kg size"):
-- height = PetSizeBase x KG ^ PetSizePower, so every 5x more KG is ~1.38x taller at ANY weight (the old stepped
-- ladder barely grew between 100 and 10K kg). 1 kg 3.5, 10 kg 5.5, 100 kg 8.8, 1K 14, 10K 22, 100K 35, 1M 55,
-- 10M 88, 60M 126 studs - and it never tops out (big ones are squeezed sideways to fit the pen)
Config.PetSizeBase = 3.5
Config.PetSizePower = 0.2
function Config.PetHeightForKG(kg: number?): number
	return math.min(Config.PetMaxHeight, Config.PetSizeBase * math.max(0.1, kg or 1) ^ Config.PetSizePower)
end
-- RARITY SIZE BOOST (owner: a 98 kg legendary "doesn't feel like a legendary"): a multiplier, not a minimum, so a
-- heavier pet of the same rarity is always bigger. Full boost up to RarityBoostFullKG, fading out by RarityBoostEndKG
-- (giants are big enough already - and the fade is gentle enough that heavier still always means taller)
Config.RaritySizeBoost =
	{ Rare = 1.1, Epic = 1.2, Legendary = 1.3, Mythic = 1.4, Cosmic = 1.5, Secret = 1.6, Eternal = 1.7, Omega = 1.8 }
Config.RarityBoostFullKG = 1e4
Config.RarityBoostEndKG = 1e6
function Config.PetHeight(kg: number?, rarity: string?): number
	kg = math.max(0.1, kg or 1)
	local h = Config.PetHeightForKG(kg)
	local boost = Config.RaritySizeBoost[rarity or ""]
	if boost then
		local f = 1
			- math.clamp(
				math.log(kg / Config.RarityBoostFullKG) / math.log(Config.RarityBoostEndKG / Config.RarityBoostFullKG),
				0,
				1
			)
		h *= boost ^ f
	end
	return math.min(Config.PetMaxHeight, h)
end
function Config.PetDisplayScale(kg, rarity)
	return Config.PetHeight(kg, rarity) / 2.8 -- (models are built 2.8 studs tall)
end
function Config.PetDisplayScaleRaw(kg, rarity)
	kg = math.max(0.1, kg or 1)
	local h = Config.PetHeightStuds(kg) * (Config.RarityLook[rarity or "Common"] or 1) ^ 0.5
	local minH = Config.RarityMinHeight[rarity or ""]
	if minH then
		local r = Config.RarityKG[rarity] or Config.RarityKG.Mythic
		h = math.max(h, minH * (math.max(1, kg / r[1])) ^ 0.04)
	end
	return math.clamp(h / 2.8, 0.5, 70) -- models are built 2.8 studs tall
end
function Config.PetSizeScale(kg, rarity)
	local r = Config.RarityKG[rarity or "Common"] or Config.RarityKG.Common
	local t = math.clamp(((kg or r[1]) - r[1]) / math.max(1, r[2] * 6 - r[1]), 0, 1)
	local base = Config.RaritySize[rarity or "Common"] or 1
	return math.min(Config.MaxPetScale, base * (0.9 + 1.4 * math.sqrt(t)))
end

-- BIGGER PETS EARN MORE (owner: "pet size should affect income"): the size multiplier (1x .. 100x for its
-- rarity) pays x1 .. x30.7 cash - 2x size = x1.3, 10x size = x3.7, 100x size = x30.7 (was x1 .. x10.9)
function Config.KGMult(kg, rarity)
	return 0.7 + 0.3 * Config.PetSizeMult(kg, rarity)
end
-- power: a per-pet cash multiplier (Secret pets carry the strength of the stage their egg spawned in)
function Config.PetIncomeKG(def, level, mut, kg, power)
	return math.max(
		1,
		math.floor(
			Config.PetIncome(def, level, mut)
					* Config.KGMult(kg, def.Rarity)
					* (tonumber(power) and tonumber(power) * Config.SecretPowerScale or 1)
				+ 0.5
		)
	)
end
-- SECRET EGGS: every one spawns with a guaranteed mutation, and its pet is as strong as the stage it
-- spawned in (its pet earns ~1.5x the best pet of that stage's egg, before its mutation + weight bonus).
-- (it used to be "never below x1" - x1 is an endgame-strength pet, so a Meadow/Frozen secret egg gave a new
-- player a pet worth 100-800x everything else they had)
-- (2026-10-24, owner: "i somehow got a glitch cat from desert and now im speeding through the game": SecretPower was
-- worked out for a 3500-boost secret pet, but the pet boosts were later scaled ~28x - the Glitch Cat is 98000 - so
-- every stage's secret pet earned ~28x its due: a Desert Glitch Cat ~8x the Golden Sphinx (before its mutation)
-- instead of 1.5x. This puts the power back on the Glitch Cat's scale; it works on saved pets too (their Power stays)
Config.SecretPowerScale = 3500 / 98000
Config.SecretMuts = { { "Golden", 55 }, { "Rainbow", 33 }, { "Void", 12 } }
function Config.SecretPower(stage)
	local egg = stage and Config.Eggs[stage.Egg or stage.Key]
	local top = 0
	for _, p in ipairs(egg and egg.Pets or {}) do
		top = math.max(top, p.Boost or 0)
	end
	return math.max(0.01, math.floor(1.5 * top / 3500 * 100 + 0.5) / 100)
end
-- +1 EQUIP: price of the next extra pen slot
-- (the price ramp of tools/rescale_prices.py, for prices worked out in code: x1 at $100 .. x250 from $100K)
function Config.CashScale(c)
	if c <= 100 then
		return c
	end
	return c * 250 ^ math.min(1, math.log(c / 100) / math.log(1000))
end
-- +1 PET SLOT (pets panel): MaxExtraSlots on top of the pen's 3. $50K, then x3.5 each (owner: the old $2.1M / $25M /
-- $100M start was too expensive - the first slot is now ~4 minutes of a Meadow player's income)
Config.MaxExtraSlots = 20
function Config.ExtraSlotCost(n)
	n = n or 0
	local c = 50000 * 3.5 ^ n
	local mag = 10 ^ math.max(0, math.floor(math.log10(c)) - 1) -- 2 significant digits
	return math.floor(c / mag + 0.5) * mag * (Config.MoneyScale or 1) -- (rounded, THEN x MoneyScale)
end

-- TREADMILL: every step on your treadmill adds Step to your 👟 Speed.
-- Upgrade with cash (Cost).
-- every treadmill step gives this many times its level's Step (owner 2026-10-24: "speed should be eanred faster")
Config.SpeedGain = 2
Config.TreadUnlockCost = 100 -- a brand-new player buys their treadmill first (tutorial step)
-- REBIRTH: reach the Shadow stage's speed, then start over - you KEEP your pets, eggs, trails, passes,
-- diamonds, index and treadmill; your cash, speed and pen levels reset. Every rebirth is a permanent boost.
Config.Rebirth = {
	-- (2026-10-24, owner + friend: "make rebirth cheaper ... 100k" + "every rebirth the recommended speed should go up"
	-- -> "keep players playing and make it harder at the end"): the FIRST rebirth at 100K (~15 min in, between Volcano
	-- and Storm); every rebirth each stage's speed shows StageGrow x higher (see Config.ShowSpeed) and the next rebirth
	-- needs Grow x more - Grow > StageGrow, so each rebirth goes about a stage deeper, Shadow by rebirth ~10.
	-- (2026-10-29, owner: "every stage rebirth is too easy to unlock" -> each rebirth x5 (was x4); then "keep first
	-- rebirth at 100k": the first stays quick, the climb after it is steeper - tools/rebirth_sim)
	Speed = 1e5, -- the speed you need for the first rebirth (50e9 = the Shadow stage before that)
	StageGrow = 2, -- every rebirth, every stage's recommended speed (and so yours) shows x this
	CashPer = 0.5, -- +50% pet cash per rebirth
	SpeedPer = 0.25, -- +25% treadmill speed per rebirth
	-- each rebirth needs Grow x the last one's Speed (owner, 2026-10-18: "after 1 rebirth is just hella easy" - x2 made
	-- rebirths 2+ take ~3.5-7.6 h with your kept pets; x3 = ~7-12 h each, sim: scratch rebirth_sim; x5+ hits the
	-- treadmill's top level and walls at rebirth 5)
	Grow = 4, -- (in the game's own units: shown that's x8 a rebirth - StageGrow x 4; was 5)
	-- (owner: "i want the game to be fast cause ... childrens get super uninterested quick" -> the middle option: the
	-- first EarlyGrowFor rebirths only climb x EarlyGrow, so the first hours feel like before; x Grow after that)
	EarlyGrow = 3, -- (owner: "x4 x5 is a bit too much" - was 4)
	EarlyGrowFor = 5,
	EarlyRebirths = 10, -- (by then a rebirth needs the last stage, Shadow)
	LateGrow = 2.5, -- (after that: shown x5 a rebirth - owner "do 5x"; was 2 = shown x4)
	LateNeedOfShadow = 1.2, -- (late rebirths: the real need stops at 1.2x the Shadow sign - see Config.RebirthNeed)
	Rewards = { -- what a rebirth count unlocks (shown in the Rebirth window)
		{ At = 1, Text = "Reborn trail" },
		{ At = 3, Text = "Gold ♻️ name tag" },
		{ At = 5, Text = "Phoenix trail" },
		{ At = 10, Text = "Rainbow ♻️ name tag" },
	},
}
-- ===== REBIRTH v3 (owner 2026-10-30): every rebirth MULTIPLIES your treadmill speed gains - x5, x10, x13, x17, then
-- bigger steps (x22, x28, x35, x43, x52 ...: each step 1 more than the last). The stages NEVER change (no more "every
-- stage x2 harder"): the multiplier gets you back up fast, and what holds you back is a pet from each area (below)
-- plus the rebirth need, which grows FASTER than the multiplier (NeedPow) - every rebirth takes a bit longer. From
-- MultiAfter rebirths on, enough speed rebirths you several times at once.
Config.Rebirth.Mults = { 5, 10, 13, 17 }
Config.Rebirth.NeedPow = 1.35
Config.Rebirth.MultiAfter = 5
Config.Rebirth.MultiMax = 25 -- (most rebirths at once)
function Config.RebirthSpeedMult(r)
	r = math.max(0, math.floor(tonumber(r) or 0))
	local m = Config.Rebirth.Mults
	if r == 0 then
		return 1
	elseif r <= #m then
		return m[r]
	end
	local v, step = m[#m], 4
	for _ = #m + 1, r do
		step += 1
		v += step
	end
	return v
end
-- (late rebirths: the need stops at LateNeedOfShadow x Shadow's speed)
local function lateCap()
	local last = Config.Stages and Config.Stages[#Config.Stages]
	return last and last.Speed and last.Speed * (Config.Rebirth.LateNeedOfShadow or 1.2) or math.huge
end
-- the speed you need for your NEXT rebirth (r = rebirths you have now)
function Config.RebirthNeed(r)
	r = math.max(0, tonumber(r) or 0)
	return math.min(Config.Rebirth.Speed * Config.RebirthSpeedMult(r) ^ Config.Rebirth.NeedPow, lateCap())
end
-- how many rebirths this speed buys at once (1 before MultiAfter rebirths)
function Config.RebirthsAvailable(r, speed)
	r = math.max(0, tonumber(r) or 0)
	speed = tonumber(speed) or 0
	if speed < Config.RebirthNeed(r) then
		return 0
	end
	local n = 1
	if r >= Config.Rebirth.MultiAfter then
		while n < Config.Rebirth.MultiMax and speed >= Config.RebirthNeed(r + n) do
			n += 1
		end
	end
	return n
end
-- (the old "speed you see" scaling is gone with v3: every number on screen is the real one)
function Config.SpeedShowMult(_r)
	return 1
end
function Config.SpeedGainDiv(_r)
	return 1
end
function Config.ShowSpeed(v, _r)
	return tonumber(v) or 0
end
function Config.RebirthCashMult(r)
	return 1 + (tonumber(r) or 0) * Config.Rebirth.CashPer
end
-- a treadmill level's price for someone with r rebirths (owner 2026-10-30: "should u make the treadmil price go up
-- during rebirth cause it was easy for me to go up"): x the rebirth CASH bonus, so it cancels it out
function Config.TreadCost(lv, r)
	return (lv and lv.Cost or 0) * Config.RebirthCashMult(r)
end

-- Look = which machine it looks like (TreadmillLooks). The first levels are small + cheap on purpose:
-- a new player gets an upgrade about every minute (it used to be +1 -> +5 for $2,500: ~7 minutes)
-- (2026-10-24 balance pass, owner "speed should be eanred faster" + "~5 hours" to the first rebirth: steps
-- respaced from Lv9 up so each level fits the stage gap it is used for, every price x0.15 - tools/econ_sim: Shadow
-- in ~4.7 h of play, Meadow -> Storm still ~15 min)
Config.TreadLevels = {
	-- (every level its own machine - owner: "some of the treadmill levels dont have designs like 1-5". Looks 21-26
	-- are the early-level machines: Barn, Garden, Arcade, Candy, Army, Chrome - tools/setpieces/Treadmill.py)
	{ Step = 4, Cost = 0, Look = 1 }, -- Starter (wood)
	{ Step = 8, Cost = 31, Look = 21 }, -- Barn
	{ Step = 14, Cost = 180, Look = 22 }, -- Garden
	{ Step = 22, Cost = 940, Look = 2 }, -- Sport
	{ Step = 35, Cost = 3900, Look = 23 }, -- Arcade
	{ Step = 50, Cost = 14000, Look = 24 }, -- Candy
	{ Step = 80, Cost = 50000, Look = 3 }, -- Turbo (was 18 - owner: "10k to 40k is a big jump it takes a while")
	{ Step = 300, Cost = 140000, Look = 25 }, -- Army (was 25)
	{ Step = 700, Cost = 880000, Look = 26 }, -- (2026-10-24 respaced: was 150)
	{ Step = 1500, Cost = 5700000, Look = 4 }, -- (2026-10-24 respaced: was 300)
	{ Step = 6000, Cost = 27000000, Look = 5 }, -- (2026-10-24 respaced: was 1200)
	{ Step = 25000, Cost = 75000000, Look = 6 }, -- (2026-10-24 respaced: was 3000)
	{ Step = 150000, Cost = 210000000, Look = 7 }, -- (2026-10-24 respaced: was 9000)
	{ Step = 4000000, Cost = 520000000, Look = 8 }, -- (2026-10-24 respaced: was 20000)
	{ Step = 15000000, Cost = 2100000000, Look = 9 }, -- (2026-10-24 respaced: was 70000)
	{ Step = 40000000, Cost = 4200000000, Look = 10 }, -- (2026-10-24 respaced: was 220000)
	{ Step = 80000000, Cost = 7500000000, Look = 11 }, -- (2026-10-24 respaced: was 650000)
	{ Step = 150000000, Cost = 1.2e+10, Look = 12 }, -- (2026-10-24 respaced: was 1600000)
	{ Step = 300000000, Cost = 1.8e+10, Look = 13 }, -- (2026-10-24 respaced: was 3500000)
	{ Step = 600000000, Cost = 2.8e+10, Look = 14 }, -- (2026-10-24 respaced: was 7000000)
	{ Step = 1200000000, Cost = 4.2e+10, Look = 15 }, -- (2026-10-24 respaced: was 12000000)
	-- late game: the last stages (Wasteland 5B, Shadow 50B) are a real climb, not a 20-minute sprint
	{ Step = 2400000000, Cost = 1e+11, Look = 16 }, -- (2026-10-24 respaced: was 25000000)
	{ Step = 4800000000, Cost = 2.7e+11, Look = 17 }, -- (2026-10-24 respaced: was 50000000)
	{ Step = 9600000000, Cost = 6.8e+11, Look = 18 }, -- (2026-10-24 respaced: was 100000000)
	{ Step = 19200000000, Cost = 1.6e+12, Look = 19 }, -- (2026-10-24 respaced: was 200000000)
	{ Step = 38400000000, Cost = 4.2e+12, Look = 20 }, -- (2026-10-24 respaced: was 400000000)
	-- ENDGAME (owner: "are treadmills good or do we need to add more for endgame" - tools/rebirth_sim walled at
	-- rebirth 13 on the old top level): x3 a step, x4 the price, for the later rebirths (the top machine's look)
	{ Step = 1.152e+11, Cost = 1.7e+13, Look = 20 },
	{ Step = 3.456e+11, Cost = 6.7e+13, Look = 20 },
	{ Step = 1.037e+12, Cost = 2.7e+14, Look = 20 },
	{ Step = 3.11e+12, Cost = 1.1e+15, Look = 20 },
	{ Step = 9.331e+12, Cost = 4.3e+15, Look = 20 },
	{ Step = 2.799e+13, Cost = 1.7e+16, Look = 20 },
	{ Step = 8.398e+13, Cost = 6.9e+16, Look = 20 },
	{ Step = 2.519e+14, Cost = 2.8e+17, Look = 20 },
	{ Step = 7.558e+14, Cost = 1.1e+18, Look = 20 },
	{ Step = 2.267e+15, Cost = 4.4e+18, Look = 20 },
	{ Step = 6.802e+15, Cost = 1.8e+19, Look = 20 },
	{ Step = 2.041e+16, Cost = 7e+19, Look = 20 },
}
-- saves from before the cheap early levels: old level -> the new level with the same speed per step
Config.TreadLevelFromOld = { 1, 4, 8, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21 }

Config.BeltSpeed = 16 -- how fast the belt pushes you back
Config.SpeedPotionRun = 1.3 -- speed potion: +30% RUN speed (on the walk speed itself, not the Speed number)
Config.PerkSpeedPoints = 20 -- each +1 pet Speed perk = +20 speed

-- =====================================================================
-- SHOP > FEATURED: the weekly limited egg (Robux only).
-- Every week: change Egg (add it to Config.Eggs), Ends, and the 8 product ids.
-- Ends is a Unix time (UTC). 1791849600 = 13 Oct 2026 00:00 UTC.
-- =====================================================================
Config.Featured = {
	Egg = "Thunderstorm",
	Title = "⚡ THUNDERSTORM EGG",
	Ends = 1793840400, -- (Wed 4 Nov 2026, 8 pm EST: back on sale for a week - owner 2026-10-28)
	Bundles = { -- Price is only shown on the button; the real price is the product's
		{ Eggs = 1, Price = 99, Product = 3718276077, GiftProduct = 3718276123 },
		{ Eggs = 3, Price = 249, Product = 3718276166, GiftProduct = 3718276219 },
		{ Eggs = 10, Price = 799, Product = 3718276288, GiftProduct = 3718276378 },
		{ Eggs = 50, Price = 3499, Was = 4950, Product = 3718276445, GiftProduct = 3718276485 },
	},
}

-- PET INDEX: find every pet of a stage's egg -> CLAIM! cash + speed
Config.IndexRewards = {
	Meadow = { Cash = 110000, Speed = 100 },
	Desert = { Cash = 2.1e6, Speed = 300 },
	Frozen = { Cash = 3e7, Speed = 800 },
	Volcano = { Cash = 1.5e8, Speed = 2000 },
	Storm = { Cash = 7.5e8, Speed = 5000 },
	Cosmic = { Cash = 3.8e9, Speed = 12000 },
	Jungle = { Cash = 1.9e10, Speed = 30000 },
	Abyss = { Cash = 9.4e10, Speed = 80000 },
	Wasteland = { Cash = 2.2e13, Speed = 900000 },
	Shadow = { Cash = 2.2e14, Speed = 3000000 },
	Thunderstorm = { Speed = 3000 },
	Candy = { Cash = 5.6e11, Speed = 200000 }, -- (on the stage curve between Abyss and Wasteland;
	Crystal = { Cash = 3.8e12, Speed = 400000 }, --  was a tiny limited-egg reward)
	Secret = { Speed = 4000 },
}

-- LEADERBOARD: "Rarest Pet" score (rarity > mutation > weight), and back to a name
Config.PetNameList = {}
do
	for _, key in ipairs(Config.EggOrder) do
		for _, p in ipairs(Config.Eggs[key].Pets) do
			table.insert(Config.PetNameList, p.Name)
		end
	end
	-- the raid-only pet isn't in an egg in EggOrder: add it AT THE END (earlier positions are
	-- stored in saved leaderboard scores and must not move), so it doesn't show as "?"
	for _, p in ipairs(Config.Eggs.Raid and Config.Eggs.Raid.Pets or {}) do
		if not table.find(Config.PetNameList, p.Name) then
			table.insert(Config.PetNameList, p.Name)
		end
	end
end
function Config.RarestScore(pet)
	local def = Config.GetPetDef(pet.Name)
	if not def then
		return 0
	end
	local idx = table.find(Config.PetNameList, pet.Name) or 0
	local mut = table.find(Config.MutationOrder, Config.MutTop(pet.Mut)) or 0
	return (Config.RarityOrder[def.Rarity] or 1) * 1e9
		+ (def.Chase and 5e8 or 0)
		+ mut * 1e8
		+ math.min(9999, math.floor(pet.KG or 1)) * 1000
		+ idx
end
function Config.RarestName(score)
	score = math.floor(tonumber(score) or 0)
	local idx = score % 1000
	local kg = math.floor(score / 1000) % 10000
	local mut = math.floor(score / 1e8) % 5
	local name = Config.PetNameList[idx] or "?"
	local m = Config.MutationOrder[mut]
	return (m and (Config.Mutations[m].Icon .. " ") or "") .. name .. " " .. kg .. "Kg"
end

-- SELL SHOP prices
function Config.PetSellPrice(def, level, mut, kg, power)
	return Config.PetIncomeKG(def, level or 1, mut, kg, power) * 100
end
function Config.EggSellPrice(eggKey, sizeKey)
	local egg = Config.Eggs[eggKey]
	local size = Config.EggSizes[sizeKey or "Small"] or Config.EggSizes.Small
	if egg and (egg.Price or 0) <= 0 then
		return 0 -- Robux / event eggs (Thunderstorm, Secret...) can't be sold: they'd go for $10
	end
	-- (owner 2026-10-29: "make sure egg selling is balanced and not op": 10% of the shop price grows ~x5-10 a
	-- stage but the pets inside only ~x2-4 - a Shadow egg sold for 18.6T = ~65 hours of its average pet's income, so
	-- selling free nest eggs beat hatching. Now it's at most EggSellIncomeSecs of the egg's AVERAGE pet's income:
	-- early eggs are unchanged, late ones come down - hatching always pays more, selling is a quick top-up)
	local base = (egg and egg.Price or 1000) * 0.1
	local avg = egg and Config.EggAvgIncome(egg)
	if avg and avg > 0 then
		base = math.min(base, avg * Config.EggSellIncomeSecs)
	end
	return math.max(10, math.floor(base * size.KG))
end
Config.EggSellIncomeSecs = 180
local avgCache = {}
function Config.EggAvgIncome(egg) -- (the chance-weighted income/s of the pets it hatches, level 1, no mutation)
	if avgCache[egg] == nil then
		local inc, tw = 0, 0
		for _, pe in ipairs(egg.Pets or {}) do
			local ok, v = pcall(Config.PetIncomeKG, pe, 1, nil, nil, nil)
			if ok and type(v) == "number" then
				inc += v * (pe.Chance or 1)
				tw += pe.Chance or 1
			end
		end
		avgCache[egg] = tw > 0 and inc / tw or 0
	end
	return avgCache[egg]
end

-- Server-wide day/night: every night all players go home and every nest refills
Config.DayLength = 5 * 60 -- seconds of day
Config.ResetLength = 10 -- the "RESETTING EGGS..." wall stays up this long
Config.NightGrowMult = 30 -- (night: pen eggs HATCH this x faster for everyone in the server - like Steal an Egg)

-- secret egg event (also startable from the admin panel)

Config.SecretEggNightChance = 0 -- (owner 2026-10-27: "just remove secret egg from the game income is wayy to much"; was 0.25) -- each night reset: chance a SECRET EGG appears in a stage's nest (~1 in 4 nights = every ~20 min, like Steal an Egg - owner 2026-10-18; was 1%)
Config.SecretMinStage = 10 -- only Crystal / Wasteland / Shadow, like the giant Secret Pet eggs (owner 2026-10-27: "secret eggs cannot be spawning in jungle there rates per hour are crazy"; was 3)
-- SECRET PET EGG (EggSizes.SecretPet): after each night, this chance that one spawns at a random moment
-- SecretPetDelay seconds into the day, in a free nest of one of SecretPetStages - announced to the whole server
Config.SecretPetEggChance = 0.83 -- (most days a GIANT pet egg spawns - a day is 5 min: Cosmic ~10 min, Secret Pet ~20 min, Eternal ~1 h; was 1/3)
Config.SecretPetDelay = { 2.5, 2.5 } -- (owner 2026-10-24: right as the border drops - everyone races for it; was 30-240 s in)
Config.SecretPetStages = { "Crystal", "Wasteland", "Shadow" }
-- which giant egg it is (owner: rarer = less often): weights
Config.GiantPetEggs = { { "CosmicPet", 60 }, { "SecretPet", 30 }, { "EternalPet", 10 } }
function Config.rollGiantPetEgg(r) -- r: 0..1
	local sum = 0
	for _, g in ipairs(Config.GiantPetEggs) do
		sum += g[2]
	end
	local x = (r or math.random()) * sum
	for _, g in ipairs(Config.GiantPetEggs) do
		x -= g[2]
		if x <= 0 then
			return g[1]
		end
	end
	return Config.GiantPetEggs[1][1]
end
-- OFF (owner 2026-10-18: "let anyone pick it up there gonna die instantly lol"): anyone can lift a giant egg
Config.GiantEggNeedsSpeed = false
-- the Speed you'd need to pick one up when that's on (owner earlier: "u should need more speed for it to be pickable"): the NEXT stage's
-- sign - you've outgrown its stage (the last stage: its own step up, like the speed ladder - Shadow 50B -> 500B)
function Config.SecretPetSpeed(stage)
	local nextStage = stage and stage.Index and Config.Stages[stage.Index + 1]
	if nextStage then
		return nextStage.Speed
	end
	local prev = stage and stage.Index and Config.Stages[stage.Index - 1]
	return (stage and stage.Speed or 0) * (prev and stage.Speed / math.max(1, prev.Speed) or 10)
end
Config.SurvivalMaxTier = 4 -- survivors win at most a Cosmic Egg

-- MONEY SCALE (owner, 2026-10-18: "yes do it" - Steal an Egg's top pets earn BILLIONS a second; ours ~30x less):
-- every cash amount in the game x MoneyScale, incomes and prices together, so the balance is exactly the same and
-- only the numbers are bigger. Pet income (PetIncome) and the +1 slot (ExtraSlotCost) use it in their formulas;
-- every cash table is scaled once here. Robux prices are NOT cash. Saves get it once (GameServer: Money30).
Config.MoneyScale = 30
do
	local M = Config.MoneyScale
	for _, lv in ipairs(Config.PenLevels) do
		lv.Cost = (lv.Cost or 0) * M
	end
	for _, lv in ipairs(Config.TreadLevels) do
		lv.Cost = (lv.Cost or 0) * M
	end
	Config.TreadUnlockCost *= M
	for _, egg in pairs(Config.Eggs) do
		if type(egg.Price) == "number" and egg.Price > 0 then
			egg.Price *= M -- (cash; also the egg's sell price)
		end
	end
	for _, list in ipairs({ Config.Weapons }) do -- (trails: their real prices, not scaled - owner "trails are insanly overpriced")
		for _, it in pairs(list) do
			if type(it) == "table" and type(it.Cost) == "number" then
				it.Cost *= M
			end
		end
	end
	for _, pt in pairs(Config.Potions) do
		pt.Cost *= M
	end
	for _, u in ipairs(Config.SackUpgrades) do
		u.Cost *= M
	end
	for _, c in pairs(Config.Codes) do
		if type(c) == "table" and type(c.Coins) == "number" then
			c.Coins *= M
		end
	end
	for _, r in pairs(Config.IndexRewards) do
		if r.Cash then
			r.Cash *= M
		end
	end
	for _, p in ipairs(Config.ProductInfo) do
		if p.Base then
			p.Base *= M -- (a Robux cash pack's minimum amount)
		end
	end
end

-- PET LOCK AFTER A REBIRTH (a tester, Brian: "pets ... should level up to unlock the pets again when rebirthing ...
-- like its behind a locked wall where they dont generate money until they pass the stage"; owner: yes). Your pets
-- stay through a rebirth, but a pet from a stage you haven't reached again on THIS run (your Speed under that stage's
-- sign) only earns PetLockShare of its pay. Pets from limited / event eggs have no home stage and never lock.
Config.PetLockShare = 0 -- (owner 2026-10-30: "make pets fully 0 at locked" - was 0.15)
Config.PetHome = {} -- [pet name] = its stage egg key
for _, key in ipairs(Config.StageEggOrder) do
	for _, p in ipairs(Config.Eggs[key] and Config.Eggs[key].Pets or {}) do
		Config.PetHome[p.Name] = Config.PetHome[p.Name] or key
	end
end
-- PET TIERS (owner 2026-10-30): every TierSize stages are one tier - T1 Meadow-Frozen, T2 Volcano-Cosmic, T3
-- Jungle-Candy, T4 Crystal-Shadow (the boss gates start tiers 2-4). Pets are grouped by tier in your inventory.
Config.TierSize = 3
function Config.StageTier(index)
	return math.max(1, math.ceil((tonumber(index) or 1) / Config.TierSize))
end
function Config.PetTier(def) -- (nil = no home stage: a limited / event pet, never locked)
	local key = def and Config.PetHome[def.Name]
	local st = key and Config.StageIndex and Config.StageIndex[key]
	return st and Config.StageTier(st.Index) or nil
end
-- AREAS AFTER A REBIRTH (owner: "they need to have pets for each area in order to unlock ... at least one pet for
-- each area ... so if they meet the requirement, one pet and the speed, then they can progress"): with a rebirth
-- behind you, going past an area takes its speed AND a pet from that area's egg. The furthest area you can enter
-- (its stage index) - hasPetFrom(eggKey) says whether you own a pet from that area
function Config.AreaMax(rebirths, speed, hasPetFrom)
	speed = tonumber(speed) or 0
	local max = 1
	for i = 2, #Config.Stages do
		local st = Config.Stages[i]
		if speed < (st.Speed or 0) then
			break
		end
		if (tonumber(rebirths) or 0) > 0 and not hasPetFrom(Config.Stages[i - 1].Key) then
			break
		end
		max = i
	end
	return max
end
-- the stage a pet is LOCKED behind right now (nil = it's free): after a rebirth a pet's whole TIER unlocks once you
-- can enter that tier's first area again (areaMax = Config.AreaMax / the player's AreaMax attribute). Locked pets
-- earn PetLockShare (0) and can't go in the pen till then (auto-equipped when their tier opens)
function Config.PetLockStage(def, rebirths, areaMax)
	if (tonumber(rebirths) or 0) <= 0 or not def then
		return nil
	end
	local tier = Config.PetTier(def)
	if not tier then
		return nil
	end
	local first = (tier - 1) * Config.TierSize + 1
	if (tonumber(areaMax) or 1) < first then
		return Config.Stages[first]
	end
	return nil
end
-- REBIRTH WIPES YOUR ITEMS (the same tester: "while I have no money I have insane amounts of potions"; owner: "it
-- should get rid of the potions and items during rebirth"): every potion - the ones you're drinking and every bottle -
-- and the unhatched eggs in your bag are gone. (Potions are bought with cash; growing pen eggs + gear stay.)
Config.RebirthPotionKeep = 0

return Config
