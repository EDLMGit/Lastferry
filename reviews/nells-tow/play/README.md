# Nell’s tow on the phone

[Sail with the skiff and leave it at High Mooring](high-mooring.mp4) · [Tow into Harbor, accept Nell’s keepsake and return to Wide Berth](harbor-to-wide-berth.mp4)

The captain starts at twelve lanterns using the accepted mastery and Wide Berth checkpoint from the [previous browser playthrough](../../lantern-rewards/play/ten-to-twelve.json). The original Harbor record comes from the [v0.1.6 captain with Rue’s and Moss’s pages](../../lantern-rewards/play/returning-captain.json). Only these starting records were supplied. Opening the letter, choosing an action, sailing, Undo and accepting the result all use the production interface.

| What to watch | Captured view |
| --- | --- |
| The empty skiff and line at Driftwood Yard | [Portrait](attached-portrait.jpg) · [Short landscape](attached-landscape.jpg) |
| The skiff tied up and the ferry free to leave | [Portrait](high-mooring-portrait.jpg) · [Short landscape](high-mooring-landscape.jpg) · [After the ferry leaves](skiff-left-at-mooring.jpg) |
| The loaded tow reaches Harbor | [Before either delivery](harbor-arrival.jpg) · [Result before acceptance](unaccepted-keepsake.jpg) · [Accepted page after reload](accepted-log.jpg) |
| The captain resumes the saved chapter | [Wide Berth at the start of the crossing](accepted-wide-berth.jpg) |

## What the two routes cost

The staged route uses the low-water interval to move the skiff to High Mooring. Fern and Oat board on action seven as the first rise resolves. The loaded ferry collects the skiff on the way back. Harbor needs two separate actions, one for the rabbits and one for the skiff. The job takes thirteen actions. [Observed controls, tide and saved records](staged.json)

Rabbits first gets the passengers aboard sooner, but the laden ferry has to wait three turns before it can return through Shallow Bend. The Yard pickup works on action eleven because collecting the line resolves before the second rise. This route takes fourteen actions. The captain can secure the skiff first at Harbor and bring the rabbits home afterward. [Observed rabbit-first passage and return](rabbit-first.json)

A captain can also take the tow early and leave it back at the Yard. This still gives them time to reach the rabbits, collect the skiff on the second rise and finish in fourteen. Taking the skiff directly back to Harbor on action four instead loses the rabbits when Reed Landing floods. [Early loss, recovery and failed-save retry](recovery.json) · [Eligibility and restarted Journey](gates.json) · [Production rule search](../production-witnesses.json)

## Playback and reproduction

The uncut excerpts use the real browser clock, the ordinary ferry-following camera and the production game’s audible Web Audio mix. Real-time Chromium compositor frames are encoded at 24 fps with their original intervals. The capture mirrors the native speaker connection to an audio recorder. It leaves the game’s controls, mixer, animation speed and camera unchanged. Still images retain the complete viewport at device scale factor 2.

The runs use Windows Chromium touch emulation with SwiftShader. Portrait is 390 × 844 CSS pixels and short landscape is 780 × 320. They do not establish physical-device performance. Both films are 780 × 320 square-pixel H.264 with AAC runtime sound. The 21.71-second High Mooring film and the 24.29-second return film each match their recording clock within one frame. [Production bundle and browser identity](build.json) · [Film probes, audio levels and SHA-256](media.json)

To repeat the checks with the normal Playwright configuration, install the locked dependencies and Chromium, set `LAST_FERRY_REVIEW_DIR` to `.cache/tow-test-report`, then run `npm run test:e2e -- tests/e2e/nells-tow.spec.ts`. For capture, put FFmpeg and ffprobe on PATH and set `NELL_TOW_PLAY_DIR` to an empty review directory. The test only creates media when this variable is supplied.
