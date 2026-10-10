--!nocheck
-- GREY PROPS FIX (Edit mode): SurfaceAppearance maps only draw when the place's game owns the images, so in
-- an unlinked place (GameId 0) every baked prop/shop/treadmill/guardian showed plain grey. MeshPart.TextureID
-- has no such check (the pets use it), so each SurfaceAppearance becomes TextureID = its ColorMap, Color white.
-- The old maps stay on the part as attributes (SA_ColorMap / SA_NormalMap / SA_Alpha); run with
-- _G.SH_SA_UNDO = true to rebuild the SurfaceAppearances. Backups in ServerStorage are left alone.
local undo = _G.SH_SA_UNDO
local n = 0
for _, root in ipairs({ workspace, game:GetService("ReplicatedStorage") }) do
	for _, mp in ipairs(root:GetDescendants()) do
		if not mp:IsA("MeshPart") then
			continue
		end
		local sa = mp:FindFirstChildOfClass("SurfaceAppearance")
		if not undo and sa and sa.ColorMap ~= "" then
			mp:SetAttribute("SA_ColorMap", sa.ColorMap)
			mp:SetAttribute("SA_NormalMap", sa.NormalMap)
			mp:SetAttribute("SA_Alpha", sa.AlphaMode.Name)
			mp:SetAttribute("BaseColorWas", nil)
			mp.TextureID = sa.ColorMap
			mp.Color = Color3.new(1, 1, 1)
			sa:Destroy()
			n += 1
		elseif undo and mp:GetAttribute("SA_ColorMap") and not sa then
			local s = Instance.new("SurfaceAppearance")
			s.ColorMap = mp:GetAttribute("SA_ColorMap")
			s.NormalMap = mp:GetAttribute("SA_NormalMap") or ""
			s.AlphaMode = Enum.AlphaMode[mp:GetAttribute("SA_Alpha") or "Overlay"]
			s.Parent = mp
			mp.TextureID = ""
			mp.Color = Color3.fromRGB(163, 162, 165)
			n += 1
		end
	end
end
return (undo and "restored " or "converted ") .. n
