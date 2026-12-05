# Lantern Reach through to Far Shore

[Watch the ordinary-speed crossing excerpt with the game’s sound](wait-bridge-tide.mp4) · [Capture information](media.json) · [Complete action and checkpoint record](run.json)

The images and film use the [handoff source at 204cf5a](https://github.com/EDLMGit/Lastferry/commit/204cf5a3303adaecd92138ce90c6dd9f63a84f68). The excerpt lasts 43.367 seconds. All 293 delivered compositor frames were decoded in time order. It retains capture stalls on the Windows host. The longest interval is 4.333 seconds, while the ferry is moored at Wick and Undo restores the action spent waiting.

The captain starts at Home with the nine preceding chapters complete and Lantern Reach saved at turn zero. The test supplies that valid starting record once. From **Continue** onward it uses the visible buttons, passage choices, passenger lists and Undo. An independent production reducer computes the turn, tide, current stop and outcome expected at each step. The game runs its ordinary production bundle with the developer game API absent.

| Moment | What changed |
| --- | --- |
| [Wick Landing, before selecting anything](lantern-opening.png) | Four neighbors need to reach Harbor. Flax is aboard. The winch at Signal Quay will flood in three actions. |
| [Wait preview](wait-preview.png) | Reading the consequence leaves the turn at zero. Committing uses an action. Undo restores the opening. |
| [Passage selected](signal-passage.png) · [Winch selected](bridge-preview.png) | Flax's ferry needs depth two to reach Signal. At the quay **Open bridge** is a separate one-action choice. Sailing on to Harbor raises the tide on turn three. Undo restores Signal at tide zero with the bridge already open. Sailing again reproduces the rise. |
| [Boarding at Wick](wrong-pickup.png) · [Lantern Steps floods](loss-at-lantern-steps.png) | Taking both rabbits on seven uses time needed for Sorbus. The captain still reaches the Steps on eight, but Sorbus is stranded. Two Undos restore the turn-six decision. The captain then rescues Sorbus first and returns for the rabbits. |
| [Arrival before acceptance](unaccepted-arrival.png) · [Far Shore turn zero](far-shore-continuation.png) | All four named figures appear together. This late cove has no lantern rating. Terminal Undo restores the ferry before the final delivery. After redelivery, **Continue to Far Shore** accepts Lantern Reach, opens **Across Far Reach** and takes the captain into the next saved cove. |

The untouched [before portrait](../before/portrait/lantern-reach.png) and [before landscape](../before/landscape/lantern-reach.png) show the previous control hierarchy. The new comparison and footage come from touch-enabled Chromium with a 390 × 844 CSS viewport and a device pixel ratio of one. No browser chrome or physical handset is simulated in this recording. It uses normal game timing and the original master mix. The [iPhone speaker diagnosis](../audio/README.md) is a separate check.

## Reproduce

Serve the release bundle on loopback. Run the [production interaction test](../../../tests/e2e/gameplay-clarity-lantern.spec.ts) in Chromium with the environment variables below. Use a fresh evidence folder when repeating a capture.

```powershell
$env:LAST_FERRY_PRODUCTION_PORT='4173'
$env:CLARITY_LATER_DIR='.cache/lantern-review'
$env:CLARITY_LATER_RECORD='1'
$env:LAST_FERRY_REVIEW_DIR='.cache/lantern-review'
npx.cmd playwright test tests/e2e/gameplay-clarity-lantern.spec.ts
node reviews/gameplay-clarity/later/encode.mjs .cache/lantern-review
```
