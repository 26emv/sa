# PRO ARENA Blender environment pipeline

Render the original asset recipes on the GitHub Actions Blender asset rendering workflow. The
job installs Blender from Ubuntu's signed package repository, executes head.py and render.py in background
mode, and stores the result and Blender scenes in an artifact. No commercial graphics packs or
reference-game footage are used. The external MakeHuman base topology is CC0, downloaded
from a pinned revision and hash-checked; the game includes only the adapted head and clothed body topology. The render stage needs no paid API or GPU. The workflow is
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
varied close-fitting hair and original grass and cloth materials. The dedicated Blender athlete body and motion workflow runs body.py to retarget the
CC0 helper garment shell plus individually modeled hands, then evaluates the live rig
using body-pose.mjs and renders those evaluated vertices in Blender Cycles. The asset
has 12,289 body vertices, in addition to the existing head. The actual game uses
smooth two-link leg IK, foot anchoring, a visual follow-through at release, original
shader-defined jersey cuffs, and shadowed stadium seating. The workflow preserves
the source audit and does not regenerate unchanged grass or fabric.
Next visual targets are more varied locomotion and contact animation, a lower-cost
stadium crowd LOD with better individual detail, and physical-device frame-rate testing. General
reference: EA's public gameplay fundamentals discussion identifies animation transitions,
ball-distance-dependent action choice and responsiveness as important. Create independent designs.

## Full-size soccer distance meshes

The Blender stadium distance meshes workflow verifies the SHA-256 of the already
approved head and clothed body, then runs lod.py. The review scene renders the
retained anatomy at two triangle budgets. The match mesh has 2,466 source vertices
and the near-terrace spectator mesh has 288. These are derived from the same CC0
source, not a new external download. The live game uses the same skeleton and
swaps in full-detail body geometry for nearby camera views; distance meshes are
used for broadcast and tactical views. A lazy high-detail cache plus frustum
culling and simplified upper-tier spectators keep full-size matches tractable.
Inspect browser-generated gameplay screenshots separately from the Blender render.


### Joint-weight-preserving reduction (2026-12-31)

The previous distance export transferred weights by global nearest coordinate,
which mislabeled vertices around overlapping relaxed hands and shorts. The new
recipe carries palette and skin vertex groups through Blender's decimation
and normalizes the strongest two joint weights. It verifies that the match
mesh introduces no joint edge absent from the original source and neither
reduced body has arm-to-leg edges. The reviewed replacement preserves the
exact geometry budgets; scene-test.mjs also measures actual posed triangle
edge stretch and the browser suite captures the problematic sideline scenario.
The Blender distance workflow runs on relevant PR changes; inspect its
preview separately from actual gameplay.
