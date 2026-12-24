# PRO ARENA
Serve dist/ over HTTPS as static files. No build step. Run node test.mjs on Node 24 to test matches and the local room protocol.

The browser runs the simulation at 60 fixed updates per simulated second. All three sports use five players per side. These are arcade rules. Blue attacks right and red left in side views. In the baseline and quarterback cameras the local player attacks up the screen. Movement follows the camera. Use the Controls panel for each sport. Short cup progress, match history, and settings are device-local.

In a friends match the host simulates both teams. PeerJS uses its public signaling service for direct WebRTC connections. There is no dedicated game server, relay guarantee, account system or ranked play. A six-character code is a casual invite, not strong identity verification. Use only with trusted players. Local browser tabs can connect via BroadcastChannel without signaling. Both players need access to the deployed site.

The arena uses Three.js, with a canvas fallback with pre-rendered directional running animations if WebGL 2 is unavailable. Press C or tap the camera label to smoothly switch between sport-specific, broadcast, close and wide views. The players use procedural skinned meshes with 15 bones per player, animated via two-link leg calculations and sport-specific poses. Run node scene-test.mjs to test scene construction with a mock renderer. Generated fictional sports artwork is used for the lobby. Library and font licenses are bundled under dist/assets.


## Deployment

The game is a static web application in `dist/`. The repository root redirects to the game for GitHub Pages. Enable Pages under Settings > Pages > Deploy from a branch > main > / (root).

Current public build: https://pro-arena-sports.main-1170.chatgpt.site
