# Asset review and release policy

The release target is original game content and permitted redistribution of the listed third-party files. A match against this inventory verifies bytes. It cannot decide ownership, similarity, trademark clearance, consent or whether an image resembles a real person. “Project” is a provenance category for this build. It makes no claim of exclusive copyright in generated images.

Approved inventory SHA-256 `d5631d17d8c1e0703a592ce865729caae9b5eae929d9d63aa74c07699e04b949`

## Distance-mesh skinning repair (2026-12-31)

Reviewed the locally regenerated Blender 4.3.2 export and its neutral Cycles
preview. The sole changed inventory entry is `player-lod.js`, a derivative of
the exact previously approved CC0 head and body files; no new source, license,
or third-party art. Previous SHA-256 `d228000bf1ae2fa21cc400f3f3a0fc12fbd59eee601eaf3aaefee0d4452e70e1`;
reviewed replacement `5b98c0abb720f7cbf97c2dc5092e15db94c17fc9b714cea9482a93b216016184`.
Both levels retain byte-identical vertex coordinate arrays and triangle indices
(match body 1,554 vertices/3,048 triangles; crowd body 193/365; heads unchanged
in vertex and face counts). Topology-preserved vertex-group transfer replaces
global nearest-coordinate skin and palette lookup. Match rig no longer
introduces unrelated joint edges; both reduced bodies have zero arm-to-leg faces.
The final recipe reproduced the exact reviewed replacement bytes locally.
Actual skinned pose regressions and browser screenshots are required for
runtime review. Original render-only close soccer shielding and crowd seated
arm/leg pose refinements use the same assets and do not change engine state.
Physical-mobile FPS remains unverified.

## Sport-specific arena and athlete presentation (2026-12-28)

Original runtime-only tailoring of the approved anatomical meshes (basketball tank
and shorts, football shoulder yoke and padding), jersey lettering, neutral match
lighting, gradual stopped-foot recovery, and original arena club level, technical
areas, spectator seating colors and continuous stair handrails. Static architectural
boxes share instanced materials and retain their authored colors. No new asset files,
external artwork, recordings, motion clips, logos or dependencies. The asset inventory
and mobile player-detail budgets are unchanged; actual browser captures and real-device
performance review remain necessary.

## Match presentation overhaul (2026-12-28)

Original runtime-only refinements: projected fictional shirt lettering, differentiated skin/hair/textile/helmet surface response, continuous procedural protective rails bound to the existing head, more varied body builds and ready poses, deterministic original parquet/turf grading, localized contact shading, structural support columns and crowd gestures. No additional assets, recordings, dependencies, motion clips, logos or real athlete images are included. The reviewed asset inventory is unchanged. Browser captures and performance review remain required; this is not photorealistic character art.

## Close cameras and seating proportions (2026-12-28)

Original runtime camera composition, concrete treads, chair/aisle placement and spectator silhouette refinements. Uses the existing reviewed crowd geometry and materials, no new third-party assets, recordings or dependencies. Asset inventory unchanged. Browser comparison screenshots are required to review the seating and framing visually.

## Hand-relative ball and all-sport foot contact (2026-12-25)

Original runtime kinematic refinements to the existing anatomical rig: basketball and gridiron now share the contact solver with sport-specific lateral/ready/jump poses, and rendered held balls follow animated palms. Existing licensed soccer gait and recorded effects remain unchanged; no outside motion clips or sources were added. The asset inventory is unchanged. Rendered sport actions remain approximations rather than professional sports motion capture.

## Pitch and seated spectator refinement (2026-12-25)

Runtime-only original geometry and shader adjustments: curved mown grass uses the existing approved Blender turf and field-painted markings with stable world-space positioning, and the same previously reviewed CC0 crowd topology now changes between seated and standing postures. Basketball plank variation and reflection grading are authored procedural changes. No third-party file, recording or asset inventory was added or altered. Actual close-camera and basketball screenshots, shader compilation and browser checks are required before release.

## Floodlit 3D match presentation (2026-12-25)

The new game presentation uses the existing reviewed Blender-derived CC0 anatomical body and head topology across all sports, with independently modeled protective equipment, shader-tailored fictional jerseys, original stadium floodlight architecture, and instanced animated spectators. No additional external assets, copied kits, commercial logos or commercial-game footage are included. Previously reviewed grass/fabric textures are reused, and close-range grass geometry is original. The fixed inventory is unchanged. Review actual browser screenshots rather than equating a Blender preview with runtime graphics.

## Captured motion and additional recorded sports audio (2026-12-24)

[Actions run 51726149432](https://github.com/26emv/sa/actions/runs/51726149432) imported the Open Motion Project walk and run trials into Blender. The Ohio State University ACCAD Motion Lab publishes the data under CC BY 3.0. The exact archive and trial hashes, source, attribution, and modifications are documented in [motion-notice.txt](dist/assets/motion-notice.txt). The derived asset contains two 48-frame normalized gait cycles with foot, pelvis, torso and arm parameters. The ranges, cycle duration, repeat and rig contact tests were reviewed. No commercial motion clips or player likenesses are included. Soccer gait only; sport-specific actions remain original procedural animation.

The same run prepared the three additional CC0 recordings: DigPro120 basketball bounce, conradts court shoe squeak, and trevornau22fv football catch. The exact sources, original and edited digests, format, duration and levels were checked; event timing is tested, but no independent audio-engineer audition is claimed. The previous four samples are retained. All recordings and the motion data are bundled locally. Device speech still supplies the announcer.

The newly modeled stadium canopy and 32-panel soccer ball are original geometry, with no copied stadium, sponsor or commercial ball graphics.

## Stadium realism and recorded match audio (2026-12-24)

Reviewed [Actions run 51724093876](https://github.com/26emv/sa/actions/runs/51724093876): Blender rendered original periodic grass blades with uniform sky illumination and the actual tile and oblique render were inspected. Runtime grass blends rotated samples and large-scale natural variation; only the original pitch lines are used. Stadium rows, seats and aisles are independently modeled with animated Blender-derived supporters and procedural distance silhouettes. Player skin, fabric and boot response, facial variation and jersey movement are independent refinements of the previously reviewed assets.

The four effects are locally served, re-encoded public previews of documented CC0 recordings from their authors: Bansemer (music-free crowd applause), musita182 (soccer ball kick), saangosu (running on wet grass), Chaos-Kid (coach whistle). Source links, original and shipped digests and edit details are in [recordings-notice.txt](dist/assets/recordings-notice.txt). The source descriptions, public preview URLs, durations, decoded format, levels and hashes were reviewed; no claim is made that a dedicated sound engineer auditioned the mix. A missing clip is omitted rather than replaced by synthetic crowd noise. Soccer commentary is still device speech synthesis, and basketball and gridiron do not yet have sport-specific recorded hits. The regular game-file budget is 7 MiB; audio is loaded only when a sound-enabled match starts.

## Full-size soccer and distance mesh update (2026-12-24)

Reviewed [Blender Actions run 51683809204](https://github.com/26emv/sa/actions/runs/51683809204).
The distance asset is a derivative only of the previously reviewed CC0 anatomical
head and clothed player meshes; Blender verifies their exact inventory hashes,
decimates the meshes and retains the nearest source joint weights. The preview
shows the deliberately reduced detail: match LOD has 912 head and 1,554 body
vertices; crowd LOD has 95 head and 193 body vertices. These are used only at
distance. The near game camera retains the detailed mesh. Upper terrace geometry
is simplified original procedural geometry. Added no commercial-game artwork,
clubs, players or animation. Full-size field dimensions and formations are facts
about the sport. The game still uses simplified restart and officiating rules.

## Clothed body and movement update (2026-12-24)

Reviewed [Blender Actions run 51682310096](https://github.com/26emv/sa/actions/runs/51682310096)
and the actual evaluated game rig. The new body is the CC0 MakeHuman helper garment shell
and cropped anatomical hands, reshaped and retargeted to PRO ARENA's existing independent
skeleton. No unclothed torso or branded clothing is exported. The same pinned source,
hash and license notice apply. The 12,289-vertex body is deliberately budgeted for browser
rendering. The inspection render showed rough garment color boundaries and a neck seam;
the interactive model now uses height-based fabric boundaries and a blended neck.
The test also checks soccer ankle placement. The original soccer ball is resized to
approximately regulation diameter and rolls according to its movement. Crowd spectators
retain stylized 3D geometry with independent seated and cheering behavior.
This is not motion capture or live-action-quality character art.

## Blender visual update (2026-12-24)

Reviewed the material and player renders from [GitHub Actions run 51677661277](https://github.com/26emv/sa/actions/runs/51677661277).
The turf and fabric are original Blender-generated procedural assets. The face topology is
adapted from the CC0 graphical base mesh of MakeHuman at the verified upstream revision.
The source license, SHA-256 and adaptation are recorded in [head-notice.txt](dist/assets/head-notice.txt).
Only its graphical mesh is used; no MakeHuman application code, commercial-game assets,
real player scans, club logos, uniforms, or reference imagery are included in this update.
The renders contain generic grass, fabric and fictional players. The raw mesh preview showed
jagged facial color boundaries and the old hair shape was too round; runtime vertex color
interpolation and the revised scalp-hair treatment soften these issues. Full realism is not achieved.

## Baseline review

| Material | Source and decision |
| --- | --- |
| Lobby | Fictional athletes generated for this project. A football image and two sport cards were replaced after inspection found logo-like details. The new basketball and football cards are crops of the corresponding reviewed hero images. Inspect faces, balls, socks, shoes, helmets and gloves on future revisions. |
| Indoor and outdoor crowds | Generated audience textures for the game. Inspect any replacement at high resolution for banners, faces and sponsors. |
| Team images | Three fallback atlases rendered from the project athlete models. The 3D athletes, fields, uniforms, poses, balls and scoreboard are procedural. Player surnames are generic. The cup uses difficulty levels. |
| UI and sound | Project SVG paths, locally served fonts and synthesized oscillator effects. No sampled commentary, commercial songs, external photo feeds or game footage in this build. |
| Runtime code and fonts | Exact versions, npm archive hashes, file hashes, upstream paths and licenses are recorded in [assets.json](assets.json). The original license files travel with the game. |
| Testing | The locked Playwright Core package in the browser test folder is only installed by developers or Actions. Its code is excluded from the site. |

### Included license texts

- [Three.js](dist/assets/three-0.175.0.tgz.LICENSE.txt) and its included [Earcut](dist/assets/earcut-3.0.1.tgz.LICENSE.txt) triangulation code.
- [PeerJS](dist/assets/peerjs-1.5.5.tgz.LICENSE.txt) and [BinaryPack](dist/assets/peerjs-js-binarypack-2.1.0.tgz.LICENSE.txt), [EventEmitter3](dist/assets/eventemitter3-4.0.7.tgz.LICENSE.txt), [SDP](dist/assets/sdp-3.2.0.tgz.LICENSE.txt) and [WebRTC adapter](dist/assets/webrtc-adapter-9.0.1.tgz.LICENSE.txt).
- [Anton](dist/assets/fontsource-anton-5.3.1.tgz.LICENSE.txt) and [Inter](dist/assets/fontsource-variable-inter-5.3.2.tgz.LICENSE.txt).

At baseline the PeerJS source map was compared with the four embedded packages from its versioned lockfile. Three.js identifies the included Earcut version in its unminified build. Recheck nested dependencies on any vendor upgrade.

## How to approve a change

1. Work in a pull request. Identify who made each file and where it came from. For outside material, retain written evidence of permission for the intended distribution, adaptation and any commercial use. Keep private documents outside GitHub. If the source is unclear, omit the file.
2. Examine the actual content. Do not take assets, rosters, kits, badges, player scans, distinctive screens, animation clips, voice, music, commentary or code from another game. Avoid real athletes, team or league branding and confusing lookalikes. Inspect AI output with the same care. Use sports rules and observed movement as references for independent designs.
3. Record the source, permission, file digest and any notices. Keep executable game files local. Inspect code changes separately, including SVG paths and generated geometry. Update the reviewed digest here only after examining the inventory diff and documenting the decision. Never auto-approve changed hashes.
4. Require passing checks and an actual review of the changes. A person able to change both the checks and the inventory could bypass them. A keyword list will miss images, new names and obfuscated text. Obtain independent rights and name clearance before monetization, sponsorship or a wider launch.
5. If a concern arises, pause promotion, remove or replace the item, retest and verify the live copy and any mirrors. A normal commit leaves historical versions intact. Do not rewrite shared history without coordinating with the owner.

The [U.S. Copyright Office overview](https://www.copyright.gov/what-is-copyright/) explains protection and permission. Applicable law depends on the intended markets.
