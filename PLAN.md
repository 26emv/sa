# PRO ARENA release plan

[Play the game](https://26emv.github.io/sa/) · [Latest checks](https://github.com/26emv/sa/actions) · [Rights review](RIGHTS.md)

## What players should get

Open one link on a computer or phone, pick a sport and start a match without making an account. Offer quick solo matches, a short tournament and private challenges with a friend. Use original athletes, environments, graphics, audio and game presentation. Aim for believable movement, readable action and responsive controls. The game now supports full-size 11-a-side soccer and quick five-a-side matches. Its graphics and officiating are still at prototype quality. Reproducing commercial games or using their athletes, libraries of animations or artwork is outside the plan.

## What works and what still needs evidence

| Area | Built today | What would establish readiness |
| --- | --- | --- |
| Soccer | 11 per team on a 105 × 68 m pitch, 4-3-3 formation, direction-aware passes, keeper saves, loose balls, goals and simplified touchline, corner and goal-kick restarts; optional 5v5 | Playtest decisions, animations, device performance and keeper behavior. Add properly implemented offside, fouls, free kicks, penalties, throw-in animations, substitutions and officiating before claiming complete association-football rules. |
| Basketball | Five per team, timed releases, shot clock and two or three points | Check release timing, contested shots, rebounding and close camera visibility on real screens. Full officiating is absent. |
| American football | Five per side, snaps, passes, first downs, jukes, interceptions and touchdowns | Test each turnover and all four downs with two people. There is no full playbook, kicking game or 11-player formation. |
| Solo and shared keyboard | AI, three difficulty levels, two sets of keys, configurable clock and local cup | Finish full matches with both sides, verify final scores, replay, trophies and saved history after reload. |
| Friends | One host runs the match and sends snapshots. A guest sends controls. Private code or invite link. Local tabs also work. | A same-browser test cannot prove internet play. Test Wi-Fi to cellular and two home networks in both directions. Check timeouts and departures. |
| Mobile and desktop | Keyboard, touch and gamepad input, adaptive resolution, several cameras and a canvas fallback | Chrome automation exercises desktop and emulated touch. Physical iPhone, Android, Safari, Firefox and gamepad testing are separate. |
| Visuals | Blender-derived detailed and distance soccer athletes, original turf and fabric, stance anchoring, stepped stadium stands, animated 3D supporters, multi-scale turf and cloth/skin materials; procedural basketball/gridiron rigs | Measure frame delivery and inspect foot sliding, ball alignment, contact and transitions during real play. A lobby image does not represent in-game rendering. |
| Match audio | Recorded crowd, whistle, soccer kicks, grass footfalls, court bounces/squeaks and football catches; browser speech | Verify mix and timing by ear on speakers and headphones; record approved human announcer lines; verify sounds by ear. |
| Saves | Local profile, stats and cup progress | No cloud synchronization, account recovery, league, public matchmaking or ranked play. |

## Release order

1. **Protect the playable build.** Run the rights review and tests below. Keep a single canonical Pages link. Reject missing notices, unreviewed asset changes, unknown origins and broken game flows. Confirm each release matches its GitHub commit.
2. **Test people playing together.** Use two real devices on different networks. For each sport, host on each device once, join via link and via code, play to the final score, leave and recreate a room. Record browser, device, connection type, time to join and outcome. Exclude codes and IP addresses. Repeat after network changes. If a connection fails, show recovery steps and retain solo play. Before promising reliable public play, evaluate a managed signaling and relay service, access controls, operating cost and privacy.
3. **Improve movement and graphics.** First refine planted feet, weight transfer, stopping, turning and ball contact. Next improve hands, cloth, camera tracking and lighting. Add only independently created or properly licensed motion data and models. Compare short captures at normal speed and slow motion on the same device. Verify that control response stays consistent as quality changes.
4. **Pass the device tests.** For each sport, play five minutes on a midrange Android phone, an iPhone and an ordinary laptop. Include portrait, landscape, mouse, touch, keyboard, gamepad, sound toggle, reduced graphics and a second match without reloading. Initial targets are 60 fps on desktop and at least 30 fps on supported phones during play. Track slow frames, overheating, clipping and crashes. These are goals, not measured performance. Check keyboard-only navigation, focus, contrast, readable hints and reachability on small screens.
5. **Widen access after the evidence is in.** Publish a tested device list, known issues and a short privacy explanation. Review the game name and art for the target markets. Resolve any open rights concerns. Defer accounts, rankings, moderation and paid services until demand and a separate operating plan justify them.

## What GitHub does on each change

- The game runs in the player's browser. Pages hosts static files. GitHub Actions runs deterministic checks and browser scenarios. GitHub Pages cannot host a persistent live match server. A friend connection depends on peer networking.
- Use a small pull request into `main`. The `validate` job checks syntax, match rules, the local room handshake, online data validation, scene transforms and the asset policy. The game has no install step. Blender distance, turf and captured-motion assets run only when their recipes change. Recorded audio is prepared in an Actions review artifact; never auto-publish assets from external URLs. The game files have a 7 MiB budget, including the fallback images and license notices.
- For changed assets, Actions compares the shipped third-party files with pinned npm archives. For game changes it launches Chrome on the runner, tests all three sports in desktop WebGL, simulated touch WebGL and touch fallback, then checks a shared keyboard. Changes to rooms or their browser tests also exercise two isolated profiles through public signaling in same-repository pull requests. This uses one machine. A service outage can fail the test.
- Main pushes repeat inexpensive checks. A manual **Run workflow** runs the complete suite. Old runs on the same branch are canceled. No scheduled AI calls, model API keys, uploaded browser recordings or always-running workers are needed. Read the failed step first. Keep detailed logs and vendor binaries out of AI prompts unless needed.
- Pages currently publishes the root of `main`. These checks run separately from branch publication. Without a required branch rule, a direct push can still publish even if a test fails.

## One-time protection for the owner

1. After the first green run, open [Branches](https://github.com/26emv/sa/settings/branches) and choose **Add classic branch protection rule**.
2. Enter `main` as the branch name pattern. Turn on **Require a pull request before merging**. For a single owner leave **Require approvals** off so you can merge your own tested changes.
3. Turn on **Require status checks to pass before merging**, find **validate**, select it and require the branch to be up to date. Enable **Do not allow bypassing the above settings**. Leave force pushes and deletions disabled. Save the rule.
4. Confirm GitHub requires the check on the next pull request. For independent rights review, add a second trusted reviewer before making a second person's approval mandatory.

See GitHub's [branch protection guide](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/managing-a-branch-protection-rule) and [Pages sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## If a release fails

Keep the pull request open when checks fail. After a merge, check the Pages deployment for the same commit and load the public game. Test a match and invite. If a release breaks the site, use **Revert** on the merged pull request, run the checks and merge the fix. For an asset complaint remove the disputed material instead of restoring a flagged version. Record the failure and add a regression test before retrying.
