--!nocheck
-- Set-piece stage dressing config (tools/place_setpieces.luau). Old kit props (props_v2_cfg) + the v3
-- set-piece props (Models/Props_v3/ids.txt). Run: _G.SH_SET = _G.SH_SETCFG.<Stage>, then the place script.
local V3 = Vector3.new
local GREEN, PURPLE = Color3.fromRGB(140, 255, 80), Color3.fromRGB(190, 90, 255)
_G.SH_SETCFG = {
	Wasteland = {
		Stage = "Wasteland",
		Seed = 39,
		Props = {
			-- kit v2
			Barrels = { tex = "rbxassetid://138001454651332", size = V3(6.300, 6.000, 4.850) },
			DeadTree = { tex = "rbxassetid://116421366488104", size = V3(6.991, 13.108, 2.100) },
			Pipes = { tex = "rbxassetid://130017806917012", size = V3(3.000, 7.500, 14.100) },
			Tires = { tex = "rbxassetid://129783297858440", size = V3(6.395, 4.586, 4.404) },
			WarnSign = { tex = "rbxassetid://111889194472185", size = V3(3.704, 9.015, 3.704) },
			WreckedCar = { tex = "rbxassetid://118253967369341", size = V3(6.600, 4.562, 10.300) },
			-- set pieces v3
			Bus = { tex = "rbxassetid://132783851655386", size = V3(6.800, 8.136, 16.562) },
			CoolingTower = { tex = "rbxassetid://99973304793765", size = V3(24.298, 30.000, 18.997), smoke = true },
			MutantShrooms = { tex = "rbxassetid://123714668929257", size = V3(10.992, 8.350, 9.022), light = GREEN },
			PowerPylon = { tex = "rbxassetid://112118002110736", size = V3(15.539, 23.029, 5.728) },
			RadBillboard = { tex = "rbxassetid://72230446111820", size = V3(11.400, 16.200, 3.000) },
			ScrapHeap = { tex = "rbxassetid://129970500096104", size = V3(16.000, 12.341, 12.826) },
			ToxicPool = { tex = "rbxassetid://109772940150437", size = V3(17.475, 3.267, 17.199), light = GREEN },
		},
	},
	Shadow = {
		Stage = "Shadow",
		Seed = 46,
		Props = {
			-- kit v2
			BonePile = { tex = "rbxassetid://126307118487680", size = V3(8.216, 2.000, 5.480) },
			GothicPillar = { tex = "rbxassetid://96315604832562", size = V3(4.000, 15.848, 4.000) },
			Lantern = { tex = "rbxassetid://112993341685926", size = V3(4.400, 10.000, 2.400), light = PURPLE },
			SpikeFence = { tex = "rbxassetid://80317161553049", size = V3(11.000, 6.428, 0.700) },
			Tombstones = { tex = "rbxassetid://86624829666145", size = V3(8.439, 4.744, 3.900) },
			TwistedTree = { tex = "rbxassetid://74677398858628", size = V3(10.186, 15.443, 2.659) },
			-- set pieces v3
			AngelStatue = { tex = "rbxassetid://112048441551693", size = V3(12.080, 12.500, 5.722) },
			Candelabra = { tex = "rbxassetid://124726023639290", size = V3(5.700, 13.300, 3.000), light = PURPLE },
			FloatingShards = { tex = "rbxassetid://118335885368053", size = V3(12.000, 15.957, 12.000), light = PURPLE },
			Mausoleum = { tex = "rbxassetid://96713810167859", size = V3(14.000, 17.900, 11.300), light = PURPLE },
			RavenTree = { tex = "rbxassetid://140437968767848", size = V3(10.383, 22.437, 8.848) },
			RuinedArch = { tex = "rbxassetid://93468390867792", size = V3(15.800, 23.984, 7.420) },
			ShadowPortal = { tex = "rbxassetid://78882653861111", size = V3(12.700, 13.409, 4.000), light = PURPLE },
		},
	},
}
return "ok"
