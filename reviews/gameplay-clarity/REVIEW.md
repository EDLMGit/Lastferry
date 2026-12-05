# Gameplay clarity on the original playtest

[Download the browser candidate](last-ferry-gameplay-clarity.zip) · [File hashes](build.json) · [Game source](https://github.com/EDLMGit/Lastferry/commit/204cf5a3303adaecd92138ce90c6dd9f63a84f68) · [Draft PR #1](https://github.com/EDLMGit/Lastferry/pull/1)

Unzip the download, serve its directory with `python -m http.server 8000`, and open `http://localhost:8000`. A new local origin starts its own captain. The original private Site remains on version 32 pending review. No skiff code, reward tiers or saves from PR #2 were imported.

## Look before tapping

The untouched version 32 opening shows Moss on the ferry at Stone. In portrait its largest action invites the transfer, while the two rabbits and their landing are beyond the right edge. In short landscape the rabbits are visible at the far right, below the flood warning. Bellwater’s portrait warning names an offscreen Low Pier. We reproduced those views at turn zero from the original production runtime before changing the interface.

The candidate opens on the cove with a rescue count, the ferry’s crew, waiting neighbors and Harbor marked as home. Its action area offers Sail, Passengers and Wait together. Select a passage to see the required depth against its water. Select Passengers to see the effect of a transfer at this berth. Reading the map, trying an alternative and opening the forecast are free. Only the named action advances the turn.

[Compare Holding Pier in short landscape](comparisons/holding-pier-landscape.png) · [Compare Bellwater in portrait](comparisons/bellwater-portrait.png). Each pair shows both full frames at their original viewport size.

| Untouched opening | Portrait, 390 × 844 | Short landscape, 780 × 320 |
| --- | --- | --- |
| Holding Pier | [Before](before/portrait/holding-pier.png) · [Candidate](after/portrait/holding-pier.png) | [Before](before/landscape/holding-pier.png) · [Candidate](after/landscape/holding-pier.png) |
| Bellwater | [Before](before/portrait/bellwater.png) · [Candidate](after/portrait/bellwater.png) | [Before](before/landscape/bellwater.png) · [Candidate](after/landscape/bellwater.png) |
| Wide Berth | [Before](before/portrait/wide-berth.png) · [Candidate](after/portrait/wide-berth.png) | [Before](before/landscape/wide-berth.png) · [Candidate](after/landscape/wide-berth.png) |
| Lantern Reach | [Before](before/portrait/lantern-reach.png) · [Candidate](after/portrait/lantern-reach.png) | [Before](before/landscape/lantern-reach.png) · [Candidate](after/landscape/lantern-reach.png) |
| Far Shore | [Before](before/portrait/far-shore.png) · [Candidate](after/portrait/far-shore.png) | [Before](before/landscape/far-shore.png) · [Candidate](after/landscape/far-shore.png) |

These are complete browser viewports at the stated CSS dimensions. Each JSON alongside a frame identifies the browser, viewport and loaded script. For reproducible chapter openings, the test supplies a valid preceding Journey checkpoint and taps Continue. It never advances an in-cove action to stage an opening.

## Play through the decisions

* **Wide Berth and Far Shore.** [The loaded deck, a selected passage and Rush Landing’s boarding limit](DECISIONS.md). With Thistle aboard, the ferry can arrive at Rush. Boarding Rowan there would need depth four in water three. Leaving Thistle ashore remains available.
* **Lantern Reach.** [Normal-speed film with game audio](later/wait-bridge-tide.mp4) · [Complete rescue and accepted continuation](later/README.md). Watch Wait and Undo, then the crossing to Signal Quay, its bridge operation and the first tide change. In the rest of the run a losing pickup was undone. All four neighbors reached Harbor and the captain accepted the onward Journey.
* **Home, arrival and earned replay.** [Watch the last sail, delivery and acceptance of *Another bell*](journey/holding-home-to-another-bell.mp4) · [Native frames and saved records](journey/README.md). The saved captain’s Home puts the destination beside Continue. The result names the rescued neighbors, shows this trip’s three lamp positions and distinguishes an earlier best. The log describes Moss’s optional request and returns to the saved story.

At small sizes a place name can be omitted from the water when it would cover a passenger or share another target. For example, on Lantern Reach in portrait the helm names Wick Landing. Map and the waiting count identify the neighbors there. Zooming or explicitly locating a landing is a player choice. There is no automatic sailing camera or forced first-use tutorial.

## What changed during play review

The first overview brought the waiting groups onscreen, but in portrait the two early threatened landings still lost their names beside a buoy. In the final openings, a thin line connects Rabbit Pier to “Pip and Rue waiting” and Low Pier to “Tansy and Lark waiting”. Both buoy labels and their touch targets stay clear. Where a label would cover a passenger or intercept another stop, Map lists the ferry, home and occupied landings. An earlier build opened Map without its roster. This was caught during play and fixed before handoff.

Fast taps also exposed a real input problem. On Chromium, tapping Passengers and then Board nearby could give the second click a double-click count. The old guard discarded it even though the captain had chosen a different control. The corrected guard distinguishes the receiving control and retains the protection against repeat commitments. [Input regression and measurements](DECISIONS.md).

## Repeat the checks

Use Node 24, run `npm ci` and `npm run build`, then serve `dist` with `npm run preview -- --port 4173`. In another PowerShell window at the repository root, run the following against that production preview. Set `PLAYWRIGHT_BROWSERS_PATH` to an installed Playwright browser directory if necessary.

```powershell
$env:CLARITY_ALL = '1'
node node_modules/@playwright/test/cli.js test -c tests/gameplay-clarity.config.ts
```

Film and screenshot output are opt-in. The [Journey notes](journey/README.md), [later rescue](later/README.md) and [decision checks](DECISIONS.md) identify their inputs. Use an empty output directory when making a new capture.

## Separate iPhone sound investigation

[Read the diagnosis and handset listening procedure](audio/README.md). In a [native Mobile Safari run on the iPhone 16 Simulator](ios/README.md), the captain deliberately turned Sound on, rescued Holding Pier, quit Safari and reopened Bellwater. This run used the preceding candidate, before the final map-label change. On the exact download, Chromium measured music at the game’s master output. Two unloads under slow rendering missed the short wooden transfer sound. It played with Reduced Motion. This narrower finding does not explain the original report of silence. Physical speaker output and Silent Mode remain unverified. Audio routing is unchanged.

## Scope and acceptance

The release is a static Vite production build of the original game. Rules, scoring, saves, chapter order and the limited earned replay flow are preserved. [Original feedback](../first-rescue-clarity/FEEDBACK.md) · [Assignment](../../NEXT_TASK_GAMEPLAY_CLARITY.md).

| Check | Observed outcome |
| --- | --- |
| Production build | TypeScript check and Vite build passed. All 13 ZIP members match the production output by SHA-256. |
| Unit regressions | All 807 tests in 71 files passed in one run after browser capture finished. In an earlier concurrent run, one Wide Berth geometry test timed out while the phone viewports were rendering. [Final verification record](verification.json) |
| Every chapter | 12 untouched openings at each phone size and Holding Pier at 1440 × 900. On each, the passage preview and the Map menu stayed free and left the camera matrices unchanged. [Portrait](after/portrait/) · [Landscape](after/landscape/) · [Desktop](after/desktop/holding-pier.png) |
| Saved Journey and replay | Fresh log had no launch buttons. Closing the result left the first rescue unaccepted. Final Undo, redelivery, cold reload, earned replay and onward Bellwater turn zero passed at both phone sizes. |
| Later rescue | Wait, the bridge, the real losing pickup, tide Undo, final redelivery and acceptance into Far Shore turn zero passed. |
| Rendering and audio environment | The two ordinary-speed films are touch Chromium 156 on Windows using SwiftShader and the game’s Web Audio mix. Repeated display frames retain real time. The longest gap between captured frames in the later clip is 4.33 seconds. |
| Inventory and reference design | All 83 existing asset families validated. The independent design checker passed 32 assertions. These checks do not substitute for the played rescues. |

For human review, open Holding Pier without touching the map. Identify the ferry, its crew, the waiting neighbors, home and the upcoming change. Then try Bellwater or a later cove without narration. The recordings demonstrate operation and recovery. Whether someone new can form their own plan is still a playtest question.
