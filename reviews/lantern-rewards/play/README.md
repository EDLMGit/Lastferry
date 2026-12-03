# Lantern reward playthroughs

The phone runs used the production build in Chromium touch emulation with a device scale factor of 2. Each bow comparison starts at Stone Pier with Moss aboard, the tide at zero and the regular ferry-following camera. The silent clips preserve the elapsed time between captured browser frames. The recorder checks each JPEG against the current viewport after rotation and verifies the MP4 dimensions and square pixels with FFprobe. [Browser and production bundle hashes](build.json)

| Phone viewport | Before the gift | First sail with the fitted lantern |
| --- | --- | --- |
| 390 × 844 portrait | [Moored](390x844-before.jpg) · [Sail](390x844-before-sail.mp4) | [Moored](390x844-fitted.jpg) · [Sail](390x844-fitted-sail.mp4) |
| 780 × 320 landscape | [Moored](780x320-before.jpg) · [Sail](780x320-before-sail.mp4) | [Moored](780x320-fitted.jpg) · [Accept Moss’s invitation and sail](780x320-fitted-sail.mp4) |

The matching crops below show the lamp beside Moss. Each uses source pixels (883, 354) through (1151, 507) from the full landscape screenshot above.

![The same ferry and Moss at Stone Pier, with the original bare bow on the left and Rue’s brass running light on the right.](bow-detail.jpg)

The fresh captain finished Holding Pier in nine actions. Opening Details, closing the result and undoing the delivery left the accepted mastery record empty. Reloading showed 0/24. A second nine-action rescue earned 3/3. Accepting Moss’s invitation fitted the lamp for the replay and preserved the pending Bellwater scene. [First rescue and accepted checkpoint](first-rescue.json) · [Harbor log at three](three-accepted.jpg)

A prepared v0.1.6 profile supplied four accepted Journey bests totaling ten. Holding Pier contributed one. The profile also held a separate First Crossing best. Selecting the suggested Holding Pier revisit and finishing in nine actions raised the Journey total by two. The arrival button opened Nell’s letter immediately. The captain read it again after reload using the keyboard with reduced motion enabled. A subsequent ten-action rescue earned 1/3 and preserved the accepted 3/3. After New journey, the log still showed 12/24 and the letter while the new story had zero rescued coves. [Starting log](ten-sealed.jpg) · [Final delivery and letter](ten-to-twelve-letter.mp4) · [Letter at 12/24](nell-letter-open.jpg) · [Current rescue and previous best](lower-trip-previous-best.jpg) · [Actions, saves and accessibility tree](ten-to-twelve.json)

A separate fresh captain finished Holding Pier while the browser rejected mastery writes. That tab showed 3/24 and the saving notice. A second tab read 0/24 from storage. Once writes succeeded again, revisiting the log persisted the best and a reload showed 3/24. [Save notice](save-unavailable.jpg) · [Storage observations](save-retry.json)

The original Android v0.1.6 playtest also supplied an actual captain’s three saved records. On that captain’s first prototype visit the Harbor log showed 3/24 and Moss’s earned page. Continue opened Bellwater at turn zero with the lamp fitted. All three original records remained byte-for-byte identical. [Recorded profile and resume check](returning-captain.json)

## Repeat the phone run

Install the locked dependencies and Chromium. Run the focused Playwright suite from the repository root. Setting the film output directory enables H.264 recording and requires both FFmpeg and FFprobe on the command path. The default test run checks the same controls without saving films.

```powershell
npm ci
$env:PLAYWRIGHT_BROWSERS_PATH = Join-Path (Get-Location) '.cache/ms-playwright'
npx playwright install chromium
$env:LAST_FERRY_REVIEW_DIR = '.cache/lantern-e2e'
$env:LANTERN_REWARDS_PLAY_DIR = '.cache/lantern-play-review'
npm run test:e2e -- tests/e2e/lantern-rewards.spec.ts --workers=1
```
