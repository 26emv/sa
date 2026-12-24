# PRO ARENA Blender environment pipeline

Render the original asset recipes on the GitHub Actions Blender asset rendering workflow. The
job installs Blender from Ubuntu's signed package repository, executes head.py and render.py in background
mode, and stores the result and Blender scenes in an artifact. No commercial graphics packs or
reference-game footage are used. The external MakeHuman base topology is CC0, downloaded
from a pinned revision and hash-checked; the game includes only the adapted head mesh. The render stage needs no paid API or GPU. The workflow is
manual on main or automatically runs for changes on the blender-visuals production branch.
Download the resulting material files, review the rendered images, record their SHA-256 in
assets.json and approve the inventory in RIGHTS.md before integrating assets into the release.
Game checks also capture desktop and touch gameplay screenshots for visual review.

The turf material uses approximately 55,000 modeled blades, a neutral light and realistic grass
colors. The repeatable tile becomes the pitch's fine albedo and bump detail while the pitch
markings remain part of the existing court canvas. The fabric render becomes the jersey's
fine bump detail. In-game dynamic lighting uses the browser renderer so the pitch and athletes
respond to camera, shadows, movement and game controls. The offline inspection image loads
posed meshes and vertex colors from the actual athlete rig and renders them in Blender Cycles.
It is a quality-review image, and does not substitute a rendered film for the interactive game.

The current update integrates the Blender-adapted head topology, individual skin colors,
varied close-fitting hair and original grass and cloth materials. The body rig remains procedural.
Next visual targets are a high-detail full body rig with anatomically correct hands, varied run/turn/tackle motions, foot planting and ball
contact, a stadium with tiered crowd LODs, and physical-device frame-rate testing. General
reference: EA's public gameplay fundamentals discussion identifies animation transitions,
ball-distance-dependent action choice and responsiveness as important. Create independent designs.
