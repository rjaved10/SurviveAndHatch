# Claude Design pets -> Roblox (owner approved: "omg thats perfect", 2026-10-16)

1. Design the pet as a three.js scene in a Claude Design canvas (`TriWyrm_Model3D.dc.html`): low-poly flat
   facets, studs drawn by the `studify` shader (2.4 studs per unit), Glow = MeshBasic parts, moving parts in
   pivots (heads / wings / tail).
2. `node wyrm_export.js <Model3D.dc.html> <three.min.js r128> <outdir>` - rebuilds the same scene, writes
   wyrm.obj (one object per part, Glow<Part> for glow) + joints.json.
3. `blender -b -P wyrm_bake.py -- <outdir> <stud_tile.png>` - welds, UVs, bakes the stud look per part (1024),
   solidifies wing membranes, exports wyrm.fbx + wyrm_<Part>.png.
4. `python tools/roblox_upload.py wyrm.fbx wyrm_*.png`, then in Studio: LoadAsset, scale, TextureID per part,
   Glow* = Neon; motion script around the joints.
