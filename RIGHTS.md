# Asset review and release policy

The release target is original game content and permitted redistribution of the listed third-party files. A match against this inventory verifies bytes. It cannot decide ownership, similarity, trademark clearance, consent or whether an image resembles a real person. “Project” is a provenance category for this build. It makes no claim of exclusive copyright in generated images.

Approved inventory SHA-256 `97a27100a3b30481e2572d4a4609435061a9a67077d7a2f00c9c3a91cc88df82`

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
