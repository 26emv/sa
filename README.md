# PRO ARENA

[Play on GitHub Pages](https://26emv.github.io/sa/) · [Release plan](PLAN.md) · [Asset review and licenses](RIGHTS.md) · [Game checks](https://github.com/26emv/sa/actions/workflows/check-game.yml)

An original browser sports game with full 11-a-side soccer on a 105 × 68 metre field, optional quick five-a-side soccer, five-on-five basketball and five-per-side American football. Match clocks and officiating use simplified game rules. There are no official teams, accounts or in-game purchases.

## Play your first match

1. Open the game, select a sport and tap **Play Now**. Choose **Controls** for that sport's instructions. The gear changes difficulty, sound, match length and the soccer format.
2. On a phone, use the left stick and the action buttons. Rotate sideways for a wider view. On a computer, use WASD to move, Shift to sprint, X to pass or switch players and Space for the main action. Hold and release Space to shoot in basketball. Use C to change cameras or Esc to pause.
3. Choose **Cup** for a three-round challenge. Your display name, settings and results stay in this browser. Clearing site data erases them.

## Play with a friend

1. Both players should use the link above. Select **Play with Friends** and **Create room**.
2. Wait for **Room open**. Send the invite link or six-character code privately to a trusted friend. The friend chooses **Join room**. The host chooses the sport and soccer format. Both players should reload after a new version is published.
3. For the same computer use **Two players on one keyboard**. The second player uses arrows, Enter, slash and period.

Direct connections use PeerJS public signaling and WebRTC. Peers may see network information. Codes are casual invitations. When the host leaves the match ends. Online play continues during a pause menu. Some networks may block connections. Tabs in the same browser can also communicate locally.

## Development

The game runs from `dist/` with local libraries and fonts. No build step. The root redirects to the game and preserves invite links. Run `npm test` on Node 24. Use Actions → Game checks → Run workflow for the full suite.

The simulation targets 60 steps per second. This is separate from display frame rate. Three.js draws skinned athletes in WebGL 2, using Blender-generated distance meshes for full-size soccer and detailed geometry near the pitchside camera, with a canvas fallback using directional sprite sheets. Soccer has broadcast, pitchside, wide, end-line, tactical and player-close cameras. Broadcast views use left/right attacks. The baseline and quarterback views orient play up the screen. The public version is a playable prototype.

The new Blender turf has periodic grass geometry with multi-scale runtime variation. Stadium supporters sit in modeled seats and react in 3D. A sound-enabled match loads four reviewed CC0 field recordings locally: cheering crowd, whistle, soccer kick and running on grass. The play-by-play voice uses browser speech synthesis, not a real announcer recording. The crowd/whistle are shared across sports; other sport-specific effects remain limited. See RIGHTS.md for credits.

The full-size soccer stadium uses original canopy and ball geometry. Walking and running are derived from attributed ACCAD motion capture, integrated with the ground-contact rig. Match effects include real CC0 crowd, whistle, grass steps, soccer kicks, basketball bounce and court shoes, and football catch recordings. The narrator uses optional device speech; the game does not yet have a recorded human announcer. See [motion attribution](dist/assets/motion-notice.txt) and [recording notices](dist/assets/recordings-notice.txt).

The current visual presentation uses a lower broadcast perspective, floodlit evening arenas, detailed fictional uniforms, anatomical player topology for all sports, and animated 3D crowds across every stadium. Distant players use reduced geometry; closer players use the full Blender-derived mesh. The lower graphics mode remains available for unsupported WebGL devices.

Close soccer cameras use a world-anchored, colour-matched near turf layer; the grass follows the pitch rather than the camera. Spectators now lower their hips into the modeled seats, bend their legs and react independently, while basket courts use warmer, varied plank grain.

Basketball and gridiron use planted-foot IK during locomotion and court/ready poses. Rendered basketball dribbles meet the animated hand at the apex and the court at the bounce, and carried footballs follow the right palm. This does not change match physics or network state.
