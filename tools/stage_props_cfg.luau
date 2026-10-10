_G.SH_ALL = {
	Desert = {
		Stage = "Desert",
		Seed = 11,
		Lane = 24,
		Props = {
			Cactus = {
				tex = { "rbxassetid://136602468896960", "rbxassetid://120696076312557" },
				size = Vector3.new(8.7, 12.0, 3.0),
			},
			DeadTree = {
				tex = { "rbxassetid://77697776030223", "rbxassetid://100835567394905" },
				size = Vector3.new(8.655, 13.974, 3.674),
			},
			SandRock = {
				tex = { "rbxassetid://115151179799572", "rbxassetid://86512423031532" },
				size = Vector3.new(6.6, 4.2, 5.05),
			},
			Bones = {
				tex = { "rbxassetid://136792277408667", "rbxassetid://130990101247639" },
				size = Vector3.new(7.14, 2.05, 3.516),
			},
			SmallCactus = {
				tex = { "rbxassetid://92462818110953", "rbxassetid://136016559818853" },
				size = Vector3.new(2.8, 3.2, 1.8),
			},
		},
		Top = { "Cactus", "DeadTree", "Cactus", "SandRock", "Cactus" },
		FloorTrees = { "Cactus", "DeadTree" },
		Floor = { "SandRock", "Bones", "SmallCactus", "SandRock" },
	},
	Frozen = {
		Stage = "Frozen",
		Seed = 23,
		Lane = 20,
		Props = {
			Pine = {
				tex = { "rbxassetid://130798262531991", "rbxassetid://78565330950999" },
				size = Vector3.new(10.0, 14.4, 10.0),
			},
			PineTall = {
				tex = { "rbxassetid://82741741347683", "rbxassetid://101188877943060" },
				size = Vector3.new(10.0, 18.48, 10.0),
			},
			IceRock = {
				tex = { "rbxassetid://97346368858850", "rbxassetid://117158489879127" },
				size = Vector3.new(5.7, 4.5, 4.7),
			},
			Crystals = {
				tex = { "rbxassetid://115960248721287", "rbxassetid://73493585763145" },
				size = Vector3.new(5.109, 5.141, 3.0),
			},
			Snowman = {
				tex = { "rbxassetid://97057465749133", "rbxassetid://120046479241169" },
				size = Vector3.new(3.6, 8.25, 3.7),
			},
		},
		Top = { "Pine", "PineTall", "Pine", "IceRock", "PineTall" },
		FloorTrees = { "Pine", "PineTall", "Snowman" },
		Floor = { "IceRock", "Crystals", "Snowman", "IceRock" },
	},
	Volcano = {
		Stage = "Volcano",
		Seed = 37,
		Lane = 26,
		Props = {
			BurntTree = {
				tex = { "rbxassetid://85762802969752", "rbxassetid://91201962146572" },
				size = Vector3.new(6.785, 12.134, 2.55),
			},
			Basalt = {
				tex = { "rbxassetid://135383699639995", "rbxassetid://121350696434583" },
				size = Vector3.new(7.3, 8.25, 3.9),
			},
			LavaRock = {
				tex = { "rbxassetid://133633586532035", "rbxassetid://119318241827531" },
				size = Vector3.new(6.5, 3.5, 5.0),
			},
			Embers = {
				tex = { "rbxassetid://134915988494523", "rbxassetid://139309707967495" },
				size = Vector3.new(4.0, 1.8, 3.0),
			},
		},
		Top = { "BurntTree", "Basalt", "BurntTree", "LavaRock" },
		FloorTrees = { "BurntTree", "Basalt" },
		Floor = { "LavaRock", "Embers", "LavaRock", "Basalt" },
	},
	Storm = {
		Stage = "Storm",
		Seed = 41,
		Lane = 22,
		Props = {
			StormTree = {
				tex = { "rbxassetid://136851709811220", "rbxassetid://138156429339898" },
				size = Vector3.new(8.31, 13.38, 2.4),
			},
			Rod = {
				tex = { "rbxassetid://108846148301693", "rbxassetid://125235906741623" },
				size = Vector3.new(3.0, 13.2, 3.0),
			},
			StormRock = {
				tex = { "rbxassetid://138856819506880", "rbxassetid://138228665559617" },
				size = Vector3.new(6.8, 4.7, 5.2),
			},
			Puddle = {
				tex = { "rbxassetid://123562164874271", "rbxassetid://85377212680859" },
				size = Vector3.new(6.0, 1.4, 4.0),
			},
		},
		Top = { "StormTree", "StormRock", "StormTree", "Rod" },
		FloorTrees = { "StormTree", "Rod" },
		Floor = { "StormRock", "Puddle", "StormRock" },
	},
	Cosmic = {
		Stage = "Cosmic",
		Seed = 53,
		Lane = 24,
		Props = {
			Crystal = {
				tex = { "rbxassetid://140209187603147", "rbxassetid://135554553687153" },
				size = Vector3.new(8.637, 10.192, 5.0),
			},
			AlienPlant = {
				tex = { "rbxassetid://126283197491709", "rbxassetid://98157646065774" },
				size = Vector3.new(5.8, 12.8, 4.0),
			},
			Asteroid = {
				tex = { "rbxassetid://84271102640596", "rbxassetid://125326736849777" },
				size = Vector3.new(6.5, 4.9, 5.2),
			},
			Shroom = {
				tex = { "rbxassetid://128075654719750", "rbxassetid://74844765903621" },
				size = Vector3.new(4.6, 4.2, 4.0),
			},
		},
		Top = { "Crystal", "AlienPlant", "Asteroid", "Crystal" },
		FloorTrees = { "AlienPlant", "Crystal" },
		Floor = { "Asteroid", "Shroom", "Crystal", "Asteroid" },
	},
}
return "ok"
