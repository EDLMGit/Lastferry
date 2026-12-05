# Home, arrival and earned replay

The original phone Site gave an accepted keepsake a large card at Home. The smaller Continue button sat below it, separated from its destination. On the first arrival the illustration showed Pip, Rue and Moss, but the result did not name who came home. We reviewed the [original iPhone Home](../../ios-playtest/native/06-saved-home.jpg) and [Rue’s original arrival](../../ios-playtest/native/05-rues-lantern.jpg), then recorded the baseline through the ordinary controls before changing these screens.

The new Home groups rescued progress, the next cove and the pending story with Play or Continue. Its Harbor log entry carries the latest keepsake. The log lists each earned replay once, then shows keepsakes and optional requests. Moss’s note explains his wish, the page it earns and where the captain can resume afterward.

On arrival the lamps show what this trip earned. A returning captain can compare them with the previously accepted best before deciding whether to save. The lit button names the onward destination, with the pending story beneath it. The optional Moss offer remains available on the first arrival and in the log.

## What changed at the same viewport

[Compare saved Home and Rue’s arrival at their original viewport sizes](home-and-arrival.png).

| Moment | 390 × 844 portrait | 780 × 320 landscape |
|---|---|---|
| Before a first rescue | [Before](before/390x844/fresh-home.png) · [After](after/390x844/fresh-home.png) | [Before](before/780x320/fresh-home.png) · [After](after/780x320/fresh-home.png) |
| Fresh log with no playable revisits | [Before](before/390x844/empty-log.png) · [After](after/390x844/empty-log.png) | [Before](before/780x320/empty-log.png) · [After](after/780x320/empty-log.png) |
| Rue’s first arrival | [Before](before/390x844/rue-arrival.png) · [After](after/390x844/rue-arrival.png) | [Before](before/780x320/rue-arrival.png) · [After](after/780x320/rue-arrival.png) |
| Home after reloading the saved captain | [Before](before/390x844/saved-home.png) · [After](after/390x844/saved-home.png) | [Before](before/780x320/saved-home.png) · [After](after/780x320/saved-home.png) |
| Earned cove and request in the log | [Before](before/390x844/earned-log.png) · [After](after/390x844/earned-log.png) | [Before](before/780x320/earned-log.png) · [After](after/780x320/earned-log.png) |
| Replay with a better result than the saved best | [Before](before/390x844/revisit-arrival.png) · [After](after/390x844/revisit-arrival.png) | [Before](before/780x320/revisit-arrival.png) · [After](after/780x320/revisit-arrival.png) |

During iteration the taller lamp row pushed Undo and Details below the short landscape viewport. Putting them under the illustration made both available alongside the onward button. Opening Details preserves a touchable way back. A duplicate replay button on Rue’s page was removed after reviewing the earned log.

## Saved captain and recording

The [normal-speed landscape excerpt](holding-home-to-another-bell.mp4) starts with the loaded ferry at Stone. It follows the last sail, the final delivery, Rue’s reward and the captain accepting **Continue to Bellwater**. The first screen that opens is **Another bell**. The audio track is the game’s Web Audio mix. The [encoding receipt](media.json) identifies the streams, duration and content hash. It does not establish physical speaker output.

Each run started with an empty browser profile and entered at Home. After opening the fresh log and finding no available replays, the captain rescued Holding Pier, closed the result, undid the delivery and brought everyone home again. No best, additional completed chapter or keepsake was saved by closing the card. Accepting the result saved two lanterns and Rue’s page with Another bell pending. A reload restored that captain. Replaying Holding Pier from the log earned three lanterns with the earlier two still shown. Accepting and continuing through Another bell reached Bellwater at turn zero. [Portrait save observations](after/390x844/journey.json) · [Landscape save observations](after/780x320/journey.json).

The matched frames are uncropped browser screenshots from Chromium touch emulation on Windows at one device pixel per CSS pixel. These captures omit browser bars. The original, unchanged native iPhone simulator images above provide separate context. The matched baseline used [b0a613e](https://github.com/EDLMGit/Lastferry/commit/b0a613e385a5acdaa41aef8abfb841e69455ac7b). The after run used [204cf5a](https://github.com/EDLMGit/Lastferry/commit/204cf5a3303adaecd92138ce90c6dd9f63a84f68). Each run records the assets it actually loaded. The after landscape run used ordinary motion and an extra Undo to show the final sail. The after portrait run and both baseline runs used Reduced Motion.

The [browser test](../../../tests/e2e/gameplay-clarity-journey.spec.ts) operates the production build without a QA state hook. Serve that build with Vite preview, set `LAST_FERRY_PRODUCTION_PORT` to its port, set `CLARITY_JOURNEY_DIR` to a new evidence directory and run the test at one worker. Set `CLARITY_JOURNEY_FILM=1` for the displayed-frame and audio recording. The [encoder](encode.mjs) preserves the compositor timestamps and checks the resulting streams.
