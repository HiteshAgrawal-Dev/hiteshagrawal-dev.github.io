# Blender source (hero "old flat to new home")

Same HDB living room, same camera, three states: `old` (1990s), `mid` (works in progress), `new` (Bold-style Japandi).
Furniture, props and textures: Poly Haven (CC0). Rendered with Cycles on a laptop GPU.

1. `blender -b --factory-startup --python blender-hdb-scene.py -- <assets_dir> <out.blend>`
2. For each state: `blender -b out.blend --python blender-stills.py -- <state> <state>.png 320 100`
   and the depth pass: `... -- <state> depth_<state>.exr 8 100 depth`
3. `blender -b --python depth-export.py -- <dir>` (depth EXR to .npy)
4. `python frames-comp.py <dir> seq/` makes the 96 scroll frames: a renovation wave moves from the window to the camera, old to works, then works to new.
